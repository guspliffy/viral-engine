// Jack's slipping head and torn tie (B3) built directly on legend-gr-jackbody.mjs.
import { jack } from "./legend-gr-jackbody.mjs";
import { rig } from "./legend-gr-jack-parts/jack-rig.mjs";
import { colours } from "./legend-gr-jack-parts/jack-pal.mjs";
import { drawTie } from "./legend-gr-jack-parts/jack-tie.mjs";
import { head as jackHead, JACK_MOODS } from "./legend-gr-jack2.mjs";

export const TIE_PAL = {
  lit: "#1e5645",
  mid: "#154236",
  shd: "#0f3028",
  deep: "#0b241d",
  rimTv: "#a9c8f5",
  rimWarm: "#2c6c56",
  ink: "#141116",
  gapBg: "#080509",
  gapRim: "#5a1418",
  gapRimHi: "#7a2026",
};

const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const f = (n) => String(Math.round(n * 10) / 10);
const ptS = (p) => `${f(p[0])},${f(p[1])}`;
const vSub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1]];
const vMid = (a, b) => [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
const vLen = (a) => Math.hypot(a[0], a[1]) || 1;
const vNorm = (a) => { const l = vLen(a); return [a[0] / l, a[1] / l]; };
const rotPt = (p, c, rad) => {
  const dx = p[0] - c[0], dy = p[1] - c[1], ca = Math.cos(rad), sa = Math.sin(rad);
  return [c[0] + dx * ca - dy * sa, c[1] + dx * sa + dy * ca];
};

// Monotone cubic Hermite (Fritsch-Carlson) for C1 smooth curves through exact B3 knots
function pchip(knots, x) {
  const n = knots.length;
  if (x <= knots[0][0]) return knots[0][1];
  if (x >= knots[n - 1][0]) return knots[n - 1][1];
  const h = [], d = [];
  for (let i = 0; i < n - 1; i++) { h.push(knots[i + 1][0] - knots[i][0]); d.push((knots[i + 1][1] - knots[i][1]) / h[i]); }
  const m = [d[0]];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m.push(0);
    else { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m.push((w1 + w2) / (w1 / d[i - 1] + w2 / d[i])); }
  }
  m.push(d[n - 2]);
  for (let i = 0; i < n - 1; i++) {
    if (x <= knots[i + 1][0]) {
      const t = (x - knots[i][0]) / h[i], t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * knots[i][1] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * knots[i + 1][1] + (t3 - t2) * h[i] * m[i + 1];
    }
  }
  return knots[n - 1][1];
}

// Exact jaw & cheek outline from legend-gr-jack2.mjs (JACK_G.skin[0] front, skin[1] 3/4)
const SKIN0_H = [[.18, -.35], [.268, -.255], [.288, -.11], [.282, .0], [.284, .085], [.272, .185], [.256, .275], [.232, .352], [.15, .448], [.076, .506], [0, .515]];
const SKIN0 = [...SKIN0_H, ...SKIN0_H.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
const SKIN1 = [[.254, -.31], [.328, -.25], [.344, -.13], [.32, -.02], [.334, .075], [.322, .17], [.308, .265], [.292, .344], [.264, .426], [.202, .494], [.108, .518], [-.048, .472], [-.172, .37], [-.21, .165], [-.194, -.06], [-.05, -.31]];

function sampleJawCheek(yaw = 0) {
  const s = yaw < 0 ? -1 : 1, a = clamp(Math.abs(yaw) / 45);
  const raw = [];
  if (a < 0.02) {
    for (let i = 2; i <= SKIN0.length - 3; i++) raw.push(SKIN0[i]);
  } else {
    // Interpolate lower contour between front (SKIN0 indices 2..18) and 3/4 (SKIN1 indices 2..14)
    const n = 13;
    for (let i = 0; i < n; i++) {
      const p0 = SKIN0[2 + Math.round((i / (n - 1)) * 16)];
      const p1 = SKIN1[2 + i];
      raw.push([lerp(p0[0], p1[0] * s, a), lerp(p0[1], p1[1], a)]);
    }
  }
  const pts = [];
  for (let i = 0; i < raw.length - 1; i++) {
    for (let u = 0; u < 5; u++) pts.push([lerp(raw[i][0], raw[i + 1][0], u / 5), lerp(raw[i][1], raw[i + 1][1], u / 5)]);
  }
  pts.push(raw[raw.length - 1]);
  return pts;
}

const xformJaw = (pts, hx, hy, k, deg) => {
  const r = deg * Math.PI / 180, ca = Math.cos(r), sa = Math.sin(r);
  return pts.map(([x, y]) => [hx + (x * ca - y * sa) * k, hy + (x * sa + y * ca) * k]);
};

// Exact B3 rolling knots: slip -> dRoll (deg) and slip -> dx (in k)
const ROLL_KNOTS = [[0, 0], [0.2, 9], [0.4, 24], [0.6, 44], [0.8, 64], [1, 82]];
const DX_KNOTS = [[0, 0], [0.2, 0.05], [0.4, 0.14], [0.6, 0.30], [0.8, 0.46], [1, 0.58]];
const TEAR_KNOTS = [[0, 0], [0.25, 0.19], [0.6, 0.50], [0.85, 0.667], [0.95, 1], [1, 1]];

// 14 threads in u <= 0.50 (half up from lower edge, half down from upper), lengths 15..45 px at k=380,
// each with a distinct bend, every 3rd ending in a loose open curl (never rings, never a side tuft)
const THREADS = [
  { u: 0.035, side: -1, len: 34, lean: -0.24, bend: -9, curl: 0, tone: "mid" },
  { u: 0.070, side: 1, len: 26, lean: 0.16, bend: 7, curl: 0, tone: "hi" },
  { u: 0.105, side: -1, len: 43, lean: 0.08, bend: -11, curl: 1, tone: "lit" },
  { u: 0.140, side: 1, len: 19, lean: -0.20, bend: 6, curl: 0, tone: "hi" },
  { u: 0.175, side: -1, len: 29, lean: 0.22, bend: 9, curl: 0, tone: "hi" },
  { u: 0.212, side: 1, len: 41, lean: -0.10, bend: -10, curl: -1, tone: "lit" },
  { u: 0.248, side: -1, len: 16, lean: -0.14, bend: 5, curl: 0, tone: "mid" },
  { u: 0.285, side: 1, len: 45, lean: 0.18, bend: 12, curl: 0, tone: "hi" },
  { u: 0.322, side: -1, len: 31, lean: -0.22, bend: -8, curl: 1, tone: "hi" },
  { u: 0.358, side: 1, len: 22, lean: 0.12, bend: -6, curl: 0, tone: "lit" },
  { u: 0.394, side: -1, len: 38, lean: 0.17, bend: 10, curl: 0, tone: "mid" },
  { u: 0.428, side: 1, len: 36, lean: -0.16, bend: -9, curl: -1, tone: "hi" },
  { u: 0.460, side: -1, len: 24, lean: -0.08, bend: 7, curl: 0, tone: "lit" },
  { u: 0.490, side: 1, len: 17, lean: 0.23, bend: -5, curl: 0, tone: "hi" },
  { u: 0.545, side: -1, len: 28, lean: -0.18, bend: 8, curl: 1, tone: "mid" },
  { u: 0.598, side: 1, len: 23, lean: 0.15, bend: -7, curl: 0, tone: "hi" },
  { u: 0.648, side: -1, len: 19, lean: -0.12, bend: 6, curl: 0, tone: "lit" },
];
const HOLD_U = [0.54, 0.73, 0.91]; // Three unmistakable taut holding threads at torn = .95

function evalPolyY(surf, x) {
  if (x <= surf[0][0]) return surf[0][1];
  for (let i = 0; i < surf.length - 1; i++) {
    if (x <= surf[i + 1][0]) {
      const t = (x - surf[i][0]) / ((surf[i + 1][0] - surf[i][0]) || 1);
      return lerp(surf[i][1], surf[i + 1][1], t);
    }
  }
  return surf[surf.length - 1][1];
}

// Resolve body options from either B3 body call or legacy B2 collar/knot/head call
function resolveBodyOpts(o) {
  const slip = clamp(o.slip ?? 0), torn = clamp(o.torn ?? 0);
  const k = o.k ?? 380;
  const pose = o.pose ?? (o.collarL && !o.x ? "stand" : "stand");
  const mode = o.mode ?? o.headOpts?.mode ?? (pose === "lap" ? "road" : pose === "table" ? "dinner" : "tv");
  let x = o.x, y = o.y;
  if (x == null || y == null) {
    if (o.collarL && o.collarR) {
      const cm = vMid(o.collarL, o.collarR);
      x = x ?? cm[0];
      y = y ?? cm[1] + (pose === "chair" ? 540 : 655) * (k / 380);
    } else {
      x = x ?? (pose === "chair" ? 560 : 540);
      y = y ?? (pose === "chair" ? 1800 : 1200);
    }
  }
  const tight = o.tight ?? 0.5;
  const baseTie = o.tie || {};
  const pull = baseTie.pull ?? clamp((tight - 0.5) * 0.7, 0, 1);
  // Deterministic unique t-tag per (slip, torn) so SVG clipPath IDs inside jack() never collide on sheets
  const tTag = (o.t ?? 0) + Math.round(slip * 1000) * 0.13 + Math.round(torn * 1000) * 1.71;
  return {
    ...o, pose, x, y, k, mode,
    yaw: o.yaw ?? o.headOpts?.yaw ?? 0,
    wear: o.wear ?? (pose === "lap" ? "suit" : "shirt"),
    light: o.light && typeof o.light === "object" && "from" in o.light ? o.light : { a: mode === "morning" ? 0 : 1, from: [o.light?.side < 0 ? -1 : 1, 0] },
    tie: { ...baseTie, on: true, pull },
    t: tTag,
  };
}

// Build exact collar rim + left collar wing + left shoulder support geometry in screen px from body rig
function bodySurface(r) {
  const sc = (p) => r.screen(p);
  if (r.pose === "chair") {
    const neckL = sc(r.warp(235, 1160, "collar"));
    const neckM1 = sc(r.warp(312, 1122, "collar"));
    const neckM2 = sc(r.warp(392, 1138, "collar"));
    const neckR = sc(r.warp(435, 1195, "collar"));
    const wingOut = sc(r.warp(455, 1215, "collar"));
    const wingPt = sc(r.warp(470, 1288, "collar"));
    const sh1 = sc(r.warp(520, 1295, "chest"));
    const sh2 = sc(r.warp(625, 1328, "chest"));
    const sh3 = sc(r.warp(650, 1322, "chest"));
    const sh4 = sc(r.warp(690, 1345, "chest"));
    return {
      rim: [neckL, neckM1, neckM2, neckR],
      wing: [neckR, wingOut, wingPt],
      shoulder: [wingPt, sh1, sh2, sh3, sh4],
      baseSurf: [sc(r.warp(225, 1210, "collar")), neckL, neckM1, neckM2, neckR, wingOut, wingPt, sh1, sh2, sh3, sh4],
      dropIndices: [[2, 148], [3, 142], [4, 90], [5, 72]],
      dentDrop: [],
      lensRim: [sc(r.warp(244, 1152, "collar")), sc(r.warp(336, 1142, "collar")), sc(r.warp(428, 1188, "collar"))],
      holeCtr: sc(r.warp(340, 1204, "collar")),
      holeRx: 74 * (r.k / 380), holeRy: 26 * (r.k / 380), holeAng: 13,
      backFillPts: [sc(r.warp(232, 1175, "collar")), sc(r.warp(438, 1185, "collar")), sc(r.warp(460, 1286, "collar")), sc(r.warp(352, 1296, "collar"))],
      extraDX: 108 * (r.k / 380), extraDRoll: 30,
    };
  }
  if (r.pose === "stand" && !r.blendActive) {
    const neckL = sc(r.sPt(252, 272, 240, "collar"));
    const neckM = sc(r.sPt(298, 268, 0, "collar"));
    const neckR = sc(r.sPt(348, 272, 240, "collar"));
    const wingOut = sc(r.sPt(364, 300, 240, "collar"));
    const sh0 = sc(r.sPt(370, 296, 0, "torso"));
    const sh1 = sc(r.sPt(420, 318, 0, "torso"));
    const sh2 = sc(r.sPt(470, 340, 0, "torso"));
    const sh3 = sc(r.sPt(490, 370, 0, "torso"));
    return {
      rim: [neckL, neckM, neckR],
      wing: [neckR, wingOut, sc(r.sPt(348, 350, 310, "collar"))],
      shoulder: [wingOut, sh0, sh1, sh2, sh3],
      baseSurf: [sc(r.sPt(236, 302, 240, "collar")), neckL, neckM, neckR, wingOut, sh0, sh1, sh2, sh3],
      dropIndices: [[2, 92], [3, 48]],
      dentDrop: [[4, 14], [5, 16]], // smooth shoulder yield so cheek presses directly into shoulder slope at slip=1
      lensRim: [sc(r.sPt(256, 281, 240, "collar")), sc(r.sPt(298, 286, 200, "collar")), sc(r.sPt(342, 281, 240, "collar"))],
      holeCtr: sc(r.sPt(298, 294, 40, "collar")),
      holeRx: 72 * (r.k / 380), holeRy: 24 * (r.k / 380), holeAng: 0,
      backFillPts: null,
      extraDX: 0, extraDRoll: 1.2,
    };
  }
  // Ground / lap / table poses derived from rig collar & shoulder landmarks
  const cR = sc(r.at.collarR), cL = sc(r.at.collarL), shL = sc(r.at.shoulderL);
  const cm = vMid(cR, cL), kSc = r.k / 380;
  const ctR = r.collarTopR ? sc(r.collarTopR) : [cR[0], cm[1] - 42 * kSc];
  const ctL = r.collarTopL ? sc(r.collarTopL) : [cL[0], cm[1] - 42 * kSc];
  const ctM = vMid(ctR, ctL);
  const colW = Math.max(40 * kSc, vLen(vSub(ctL, ctR)));
  const shExt = [Math.max(shL[0], ctL[0] + 105 * kSc), shL[1] + 8 * kSc];
  const sh1 = vMid(ctL, shExt);
  return {
    rim: [ctR, ctM, ctL],
    wing: [ctL, cL],
    shoulder: [ctL, sh1, shExt],
    baseSurf: [ctR, ctM, ctL, sh1, shExt],
    dropIndices: [[1, 56 * kSc], [2, 34 * kSc]],
    dentDrop: [[3, 10 * kSc], [4, 12 * kSc]],
    lensRim: [ctR, ctM, ctL],
    holeCtr: vMid(ctM, cm),
    holeRx: Math.min(82 * kSc, colW * 0.44),
    holeRy: clamp(colW * 0.16, 13 * kSc, 26 * kSc),
    holeAng: Math.atan2(ctL[1] - ctR[1], ctL[0] - ctR[0]) * 180 / Math.PI,
    backFillPts: [ctR, ctL, cL, cR],
    backFillFade: true,
    isPoseRig: true,
    extraDX: 0, extraDRoll: 0,
  };
}

function activeSupport(surf, slip, kSc) {
  const smDrop = smooth(0.32, 0.74, slip);
  const smDent = smooth(0.68, 1.0, slip);
  const pts = surf.baseSurf.map((p) => [p[0], p[1]]);
  for (const [idx, dy] of surf.dropIndices) pts[idx][1] += dy * kSc * smDrop;
  for (const [idx, dy] of surf.dentDrop) pts[idx][1] += dy * kSc * smDent;
  return pts;
}

export function slipPose(o = {}) {
  const bOpts = resolveBodyOpts(o);
  const r = rig(bOpts);
  const slip = clamp(o.slip ?? 0), k = bOpts.k, kSc = k / 380;
  const h0 = r.screen(r.at.headAt);
  const r0 = o.headOpts?.roll ?? o.roll ?? r.at.headRoll;
  const surf = bodySurface(r);
  const effSurf = activeSupport(surf, slip, kSc);
  const sm = slip * slip * (3 - 2 * slip);
  const dx = pchip(DX_KNOTS, slip) * k + surf.extraDX * sm;
  const dRoll = pchip(ROLL_KNOTS, slip) + surf.extraDRoll * sm;
  const headX = h0[0] + dx;
  const headRoll = r0 + dRoll;
  const jawLocal = sampleJawCheek(bOpts.yaw);
  const jaw0 = xformJaw(jawLocal, headX, 0, k, headRoll);
  let maxPen = -1e9, touchPt = effSurf[0];
  for (const p of jaw0) {
    if (p[0] < effSurf[0][0] - 4 * kSc || p[0] > effSurf[effSurf.length - 1][0] + 4 * kSc) continue;
    const sy = evalPolyY(effSurf, p[0]);
    const pen = p[1] - sy;
    if (pen > maxPen) { maxPen = pen; touchPt = [p[0], sy]; }
  }
  const targetOv = (2.0 + 2.6 * slip) * kSc; // 2.0..4.6 px at k=380 (strictly in 0..6 px!)
  const contactY = maxPen < -1e8 ? h0[1] + slip * 0.20 * k : targetOv - maxPen;
  const headY = surf.isPoseRig ? lerp(h0[1], contactY, smooth(0, 0.40, slip)) : contactY;
  const gapPx = pchip([[0, 0], [0.2, 6], [0.4, 25], [0.5, 34], [1, 44]], slip) * kSc;
  return {
    r, bOpts, surf, effSurf, sc: kSc, k, slip, headX, headY, headRoll, dRoll,
    touchPt, gapPx, overlapPx: targetOv,
    cm: surf.holeCtr, collarR: r.screen(r.at.collarR), collarL: r.screen(r.at.collarL),
  };
}

export function measureSlipContact(o = {}) {
  const pose = slipPose(o);
  const jaw = xformJaw(sampleJawCheek(pose.bOpts.yaw), pose.headX, pose.headY, pose.k, pose.headRoll);
  let maxPen = -1e9, minAir = 1e9, touchPt = null;
  for (const p of jaw) {
    if (p[0] < pose.effSurf[0][0] - 4 * pose.sc || p[0] > pose.effSurf[pose.effSurf.length - 1][0] + 4 * pose.sc) continue;
    const sy = evalPolyY(pose.effSurf, p[0]);
    const pen = p[1] - sy;
    if (pen > maxPen) { maxPen = pen; touchPt = [p[0], sy]; }
    if (sy - p[1] < minAir) minAir = sy - p[1];
  }
  return {
    slip: pose.slip, headX: pose.headX, headY: pose.headY, headRoll: pose.headRoll,
    overlapPx: maxPen, airPx: Math.max(0, -maxPen), touchPt,
  };
}

// Parse top-level SVG elements inside body layer to cleanly separate shirt, neck, collarFront
function splitTopElements(str, idPrefix) {
  const elems = [];
  let i = 0;
  while (i < str.length) {
    if (str.startsWith("<clipPath", i)) {
      const end = str.indexOf("</g>", str.indexOf("</clipPath>", i)) + 4;
      const cid = (str.slice(i, i + 120).match(/id="([^"]+)"/)?.[1] || "").replace(idPrefix, "");
      elems.push({ clip: cid, raw: str.slice(i, end) });
      i = end;
    } else if (str[i] === "<") {
      const end = str.indexOf("/>", i) + 2;
      if (end < 2) break;
      elems.push({ clip: "", raw: str.slice(i, end) });
      i = end;
    } else i++;
  }
  return elems;
}

function splitBodyLayers(bodyRes, c, slip) {
  const unwrap = (s) => {
    const m = s.match(/^(<g[^>]*>)([\s\S]*)(<\/g>)$/);
    return m ? { open: m[1], inner: m[2], close: m[3] } : { open: "", inner: s, close: "" };
  };
  const backU = unwrap(bodyRes.back);
  const defsMatch = backU.inner.match(/^(<defs>[\s\S]*?<\/defs>)/);
  const bodyDefs = defsMatch ? defsMatch[1] : `<defs>${c.defs}</defs>`;
  const collarBehindInner = defsMatch ? backU.inner.slice(defsMatch[1].length) : backU.inner;

  const frontU = unwrap(bodyRes.front);
  const elems = splitTopElements(frontU.inner, c.id);
  const neckIdx = elems.findIndex((e) => e.clip === "cnk" || e.clip === "snk" || e.clip === "gnk" || e.clip === "lpnk" || e.clip === "tbnk");
  let shirtInner = frontU.inner, neckInner = "", collarFrontInner = "";
  if (neckIdx >= 1) {
    const neckStart = neckIdx - 1;
    const clipName = elems[neckIdx].clip;
    if (clipName === "lpnk" || clipName === "tbnk") {
      neckInner = elems.slice(neckStart, neckIdx + 1).map((e) => e.raw).join("");
      const colClip = clipName === "lpnk" ? "lpcl" : "tbcl";
      const colIdx = elems.findIndex((e) => e.clip === colClip);
      if (colIdx >= 1) {
        const colStart = colIdx - 1;
        const colEnd = clipName === "lpnk" ? Math.min(elems.length, colIdx + 3) : colIdx + 1;
        collarFrontInner = elems.slice(colStart, colEnd).map((e) => e.raw).join("");
        shirtInner = elems.slice(0, neckStart).map((e) => e.raw).join("")
          + elems.slice(neckIdx + 1, colStart).map((e) => e.raw).join("")
          + elems.slice(colEnd).map((e) => e.raw).join("");
      } else {
        shirtInner = elems.slice(0, neckStart).map((e) => e.raw).join("") + elems.slice(neckIdx + 1).map((e) => e.raw).join("");
      }
    } else {
      let colEnd = neckIdx + 1;
      if (clipName === "cnk") {
        const cwr = elems.findIndex((e, idx) => idx > neckIdx && e.clip === "cwr");
        colEnd = cwr >= 0 ? cwr + 1 : neckIdx + 9;
        // Suppress chair throat skin V (elems neckIdx+1..neckIdx+3) when slipped so zero skin shows in hole
        const colSlice = slip > 0.01 ? elems.slice(neckIdx + 4, colEnd) : elems.slice(neckIdx + 1, colEnd);
        collarFrontInner = colSlice.map((e) => e.raw).join("");
      } else if (clipName === "snk") {
        const nextClip = elems.findIndex((e, idx) => idx > neckIdx && e.clip);
        colEnd = nextClip >= 0 ? Math.min(nextClip - 1, neckIdx + 5) : Math.min(elems.length, neckIdx + 5);
        collarFrontInner = elems.slice(neckIdx + 1, colEnd).map((e) => e.raw).join("");
      } else {
        const gcr = elems.findIndex((e, idx) => idx > neckIdx && e.clip === "gcR");
        colEnd = gcr >= 0 ? gcr + 1 : neckIdx + 5;
        collarFrontInner = elems.slice(neckIdx + 1, colEnd).map((e) => e.raw).join("");
      }
      neckInner = elems.slice(neckStart, neckIdx + 1).map((e) => e.raw).join("");
      shirtInner = elems.slice(0, neckStart).map((e) => e.raw).join("") + elems.slice(colEnd).map((e) => e.raw).join("");
    }
  }
  const wrap = (inner) => (inner ? `${frontU.open}${inner}${frontU.close}` : "");
  return { bodyDefs, open: frontU.open, close: frontU.close, shirtInner, collarBehindInner, neckInner, collarFrontInner, wrap };
}

// Build ONE green front band inside collar (standing uses exact sPt; other poses draw from at.collarL, at.collarR, at.neck)
function standCollarBand(c, slip) {
  if (c.pose === "chair" || Math.abs(c.cs) < 0.25 || c.cs < -0.2) return "";
  const vis = smooth(0.02, 0.14, slip);
  if (vis <= 0.005) return "";
  if (c.pose === "stand" && !c.blendActive && typeof c.sPt === "function") {
    const p = (x, y, z = 290) => c.sPt(x, y, z, "collar");
    // Sits visibly along the inside front collar rim above the wings and funnels cleanly into the knot
    const d = `M${ptS(p(250, 286))} Q${ptS(p(298, 314, 330))} ${ptS(p(346, 286))} L${ptS(p(344, 312))} Q${ptS(p(298, 342, 340))} ${ptS(p(252, 312))} Z`;
    const crease = `M${ptS(p(256, 300))} Q${ptS(p(298, 326, 335))} ${ptS(p(340, 300))}`;
    const hi = `M${ptS(p(262, 292))} Q${ptS(p(298, 317, 332))} ${ptS(p(334, 292))}`;
    return `<g opacity="${f(vis)}">`
      + `<path d="${d}" fill="${c.tie}" stroke="${c.ink}" stroke-width="11" stroke-linejoin="round"/>`
      + `<path d="${crease}" fill="none" stroke="${c.tieDeep}" stroke-width="8" opacity="0.88"/>`
      + `<path d="${hi}" fill="none" stroke="${c.tieHi}" stroke-width="4.5" opacity="0.72"/>`
      + `</g>`;
  }
  const cR = c.at?.collarR, cL = c.at?.collarL, nk = c.at?.neck;
  if (!cR || !cL || !nk) return "";
  const cm = vMid(cR, cL);
  const span = vLen(vSub(cL, cR));
  const vUp = vSub(nk, cm), hUp = vLen(vUp), uUp = vNorm(vUp);
  const lift = Math.min(hUp * 0.44, span * 0.55);
  const th = clamp(span * 0.24, 52, 128);
  const tL = vAdd(cR, [uUp[0] * lift, uUp[1] * lift]);
  const tR = vAdd(cL, [uUp[0] * lift, uUp[1] * lift]);
  const tM = vAdd(cm, [uUp[0] * (lift * 0.22), uUp[1] * (lift * 0.22)]);
  const bL = vAdd(tL, [-uUp[0] * th, -uUp[1] * th]);
  const bR = vAdd(tR, [-uUp[0] * th, -uUp[1] * th]);
  const bM = vAdd(tM, [-uUp[0] * (th * 1.15), -uUp[1] * (th * 1.15)]);
  const mL = vMid(tL, bL), mR = vMid(tR, bR), mM = vMid(tM, bM);
  const hL = vMid(tL, mL), hR = vMid(tR, mR), hM = vMid(tM, mM);
  const d = `M${ptS(tL)} Q${ptS(tM)} ${ptS(tR)} L${ptS(bR)} Q${ptS(bM)} ${ptS(bL)} Z`;
  const crease = `M${ptS(mL)} Q${ptS(mM)} ${ptS(mR)}`;
  const hi = `M${ptS(hL)} Q${ptS(hM)} ${ptS(hR)}`;
  return `<g opacity="${f(vis)}">`
    + `<path d="${d}" fill="${c.tie}" stroke="${c.ink}" stroke-width="11" stroke-linejoin="round"/>`
    + `<path d="${crease}" fill="none" stroke="${c.tieDeep}" stroke-width="8" opacity="0.88"/>`
    + `<path d="${hi}" fill="none" stroke="${c.tieHi}" stroke-width="4.5" opacity="0.72"/>`
    + `</g>`;
}

// Build gap opening SVG (narrow lens 6px @ .2, 25px @ .4, #5a1418 3px rims -> near-black oval hole from .5 on)
function buildOpening(pose, c, neckSvg) {
  const { slip, sc, surf } = pose;
  if (slip <= 0.005) return neckSvg;
  const rimW = 3.0 * sc;
  const [nL, nM, nR] = surf.lensRim;
  const uC = vNorm(vSub(nR, nL));
  const upC = [uC[1], -uC[0]];
  const lensVis = smooth(0.01, 0.08, slip) * (1 - smooth(0.43, 0.54, slip));
  const holeVis = smooth(0.43, 0.54, slip);
  const parts = [];

  // Close the shaded inside of the collar so zero background leaks between collarBehind and collarFront (lining ONLY when slipped!)
  if (surf.backFillPts) {
    const bf = surf.backFillPts;
    const bfD = `M${ptS(bf[0])} L${ptS(bf[1])} L${ptS(bf[2])} L${ptS(bf[3])} Z`;
    const bfOp = surf.backFillFade ? ` opacity="${f(smooth(0.01, 0.08, slip))}"` : "";
    parts.push(`<path d="${bfD}" fill="${c.shirtDeep}" stroke="none"${bfOp}/>`);
  }

  // Fade out body skin neck cleanly by slip = 0.08 (ends level with top edge of collar, never a skin strip!)
  if (slip < 0.08 && neckSvg) {
    parts.push(`<g opacity="${f(1 - smooth(0.01, 0.08, slip))}">${neckSvg}</g>`);
  }

  // Phase A (0 < slip < 0.5): narrow lens open on HIS right (picture left), closed where head touches on HIS left
  if (lensVis > 0.005) {
    const hPx = pchip([[0, 0], [0.2, 6], [0.4, 25], [0.5, 32]], slip) * sc;
    const pLeft = vAdd(nL, [uC[0] * 6 * sc, uC[1] * 6 * sc]); // strictly inside neck width
    const pRight = vAdd(nR, [-uC[0] * 4 * sc, -uC[1] * 4 * sc]); // closed where head touches
    const q1 = [lerp(pLeft[0], pRight[0], 0.28), lerp(pLeft[1], pRight[1], 0.28)];
    const q2 = [lerp(pLeft[0], pRight[0], 0.66), lerp(pLeft[1], pRight[1], 0.66)];
    const topL = vAdd(pLeft, [upC[0] * hPx * 0.45, upC[1] * hPx * 0.45]);
    const top1 = vAdd(q1, [upC[0] * hPx * 0.62, upC[1] * hPx * 0.62]);
    const top2 = vAdd(q2, [upC[0] * hPx * 0.16, upC[1] * hPx * 0.16]);
    const botL = vAdd(pLeft, [-upC[0] * hPx * 0.45, -upC[1] * hPx * 0.45]);
    const bot1 = vAdd(q1, [-upC[0] * hPx * 0.62, -upC[1] * hPx * 0.62]);
    const bot2 = vAdd(q2, [-upC[0] * hPx * 0.22, -upC[1] * hPx * 0.22]);
    const upArc = `M${ptS(topL)} C${ptS(top1)} ${ptS(top2)} ${ptS(pRight)}`;
    const dnArc = `M${ptS(botL)} C${ptS(bot1)} ${ptS(bot2)} ${ptS(pRight)}`;
    const lensD = `${upArc} C${ptS(bot2)} ${ptS(bot1)} ${ptS(botL)} Q${ptS(vAdd(pLeft, [-uC[0] * 3 * sc, -uC[1] * 3 * sc]))} ${ptS(topL)} Z`;
    parts.push(
      `<g opacity="${f(lensVis)}">`,
      `<path d="${lensD}" fill="${TIE_PAL.gapBg}"/>`,
      `<path d="${upArc}" fill="none" stroke="${TIE_PAL.gapRim}" stroke-width="${f(rimW)}" stroke-linecap="round"/>`,
      `<path d="${dnArc}" fill="none" stroke="${TIE_PAL.gapRim}" stroke-width="${f(rimW)}" stroke-linecap="round"/>`,
      `</g>`
    );
  }

  // Phase B (slip >= 0.5): head has left the opening -> near-black oval hole inside collar, back of collar behind it
  if (holeVis > 0.005) {
    const { holeCtr, holeRx, holeRy, holeAng } = surf;
    const rx = holeRx * lerp(0.88, 1.0, holeVis), ry = holeRy * lerp(0.76, 1.0, holeVis);
    parts.push(
      `<g transform="translate(${f(holeCtr[0])},${f(holeCtr[1])}) rotate(${f(holeAng)})" opacity="${f(holeVis)}">`,
      `<ellipse cx="0" cy="0" rx="${f(rx)}" ry="${f(ry)}" fill="${TIE_PAL.gapBg}" stroke="${TIE_PAL.gapRim}" stroke-width="${f(rimW)}"/>`,
      `<path d="M${f(-rx * 0.84)},${f(-ry * 0.14)} Q0,${f(-ry * 0.90)} ${f(rx * 0.84)},${f(-ry * 0.14)}" fill="none" stroke="${TIE_PAL.gapRimHi}" stroke-width="${f(1.5 * sc)}" opacity="0.62"/>`,
      `</g>`
    );
  }
  return `<g data-layer="opening">${parts.join("")}</g>`;
}

// Build genuine shirt dent (6px concave clip on shoulder edge + compression folds) & curved hanging hair at slip -> 1
function buildWeightEffects(pose, c, uid, shirtOpen, shirtInner, shirtClose, bodyDefs) {
  const { slip, sc, headX, headY, headRoll, k, surf, bOpts } = pose;
  const wVis = smooth(0.72, 1.0, slip);
  const plainShirt = `<g data-layer="shirt">${bodyDefs}${shirtOpen}${shirtInner}${shirtClose}</g>`;
  if (wVis <= 0.005) return { shirtSvg: plainShirt, hairOverSvg: "" };

  // Center shirt dent directly under lower-cheek / cheek contact zone on the shoulder!
  const r = headRoll * Math.PI / 180, ca = Math.cos(r), sa = Math.sin(r);
  const hPt = (gx, gy) => [headX + (gx * ca - gy * sa) * k, headY + (gx * sa + gy * ca) * k];
  const cheekC = hPt(0.270, 0.21);
  const sh = surf.shoulder;
  const shStart = sh[0], shEnd = sh[sh.length - 1];
  const shDir = vNorm(vSub(shEnd, shStart));
  const shDn = [-shDir[1], shDir[0]];
  const loX = shStart[0] + 28 * sc, hiX = shEnd[0] - 42 * sc;
  const cx = surf.isPoseRig && loX >= hiX ? (shStart[0] + shEnd[0]) * 0.5 : clamp(cheekC[0], loX, hiX);
  const cy = evalPolyY(sh, cx);
  const dentD = 6.0 * sc * wVis; // EXACT 6 px shirt dent at slip = 1!
  const span = 56 * sc;
  const pA = [cx - shDir[0] * span, evalPolyY(sh, cx - shDir[0] * span)];
  const pB = [cx + shDir[0] * span, evalPolyY(sh, cx + shDir[0] * span)];
  const pMid = vAdd([cx, cy], [shDn[0] * dentD, shDn[1] * dentD]);

  const dentCid = `${uid}_dent`;
  const big = 4000;
  const clipPoly = `M${f(pA[0])},${f(pA[1])} Q${f(pMid[0])},${f(pMid[1])} ${f(pB[0])},${f(pB[1])} L${f(pB[0] + big)},${f(pB[1] - big)} L${f(pB[0] + big)},${f(pB[1] + big)} L${f(pA[0] - big)},${f(pA[1] + big)} L${f(pA[0] - big)},${f(pA[1] - big)} Z`;
  const foldA = `M${ptS(vAdd(pMid, [-shDir[0] * 24 * sc, shDn[1] * 4 * sc]))} Q${ptS(vAdd(pMid, [-shDir[0] * 2 * sc, shDn[1] * 16 * sc]))} ${ptS(vAdd(pMid, [shDir[0] * 32 * sc, shDn[1] * 10 * sc]))}`;
  const foldB = `M${ptS(vAdd(pMid, [-shDir[0] * 16 * sc, shDn[1] * 11 * sc]))} Q${ptS(vAdd(pMid, [shDir[0] * 6 * sc, shDn[1] * 24 * sc]))} ${ptS(vAdd(pMid, [shDir[0] * 44 * sc, shDn[1] * 24 * sc]))}`;
  const shadowC = `M${ptS(pA)} Q${ptS(pMid)} ${ptS(pB)} Q${ptS(vAdd(pMid, [shDn[0] * 14 * sc, shDn[1] * 14 * sc]))} ${ptS(pA)} Z`;

  const shirtSvg = [
    `<g data-layer="shirt">${bodyDefs}`,
    `<defs><clipPath id="${dentCid}"><path d="${clipPoly}"/></clipPath></defs>`,
    `<g clip-path="url(#${dentCid})">${shirtOpen}${shirtInner}${shirtClose}</g>`,
    `<g opacity="${f(wVis)}">`,
    `<path d="${shadowC}" fill="${c.shirtShade}" opacity="0.68"/>`,
    `<path d="${foldA}" fill="none" stroke="${c.shirtDeep}" stroke-width="${f(2.2 * sc)}" stroke-linecap="round" opacity="0.78"/>`,
    `<path d="${foldB}" fill="none" stroke="${c.shirtShade}" stroke-width="${f(1.9 * sc)}" stroke-linecap="round" opacity="0.72"/>`,
    `<path d="M${ptS(pA)} Q${ptS(pMid)} ${ptS(pB)}" fill="none" stroke="${c.ink}" stroke-width="${f(3.0 * sc)}" stroke-linecap="round"/>`,
    `</g></g>`,
  ].join("");

  // Soft, curved dark-brown hair waves draping naturally over the outer shoulder edge at slip -> 1
  const hVis = smooth(0.76, 1.0, slip);
  let hairOverSvg = "";
  if (hVis > 0.01) {
    const hPal = (JACK_MOODS[bOpts.mode === "warm" ? "morning" : bOpts.mode] ?? JACK_MOODS.tv).hair;
    const locks = [
      { gx: 0.27, gy: -0.18, dx: 16, dy: 42, sw: 14, w: 11, tone: hPal.d },
      { gx: 0.23, gy: -0.27, dx: 24, dy: 52, sw: 18, w: 13, tone: hPal.f },
      { gx: 0.17, gy: -0.34, dx: 30, dy: 46, sw: 16, w: 10, tone: hPal.f },
      { gx: 0.12, gy: -0.37, dx: 26, dy: 34, sw: 12, w: 8, tone: hPal.l },
    ];
    const lp = locks.map((lk) => {
      const root = hPt(lk.gx, lk.gy);
      const tip = [root[0] + lk.dx * sc * hVis, root[1] + lk.dy * sc * hVis];
      const w = lk.w * sc;
      const cL1 = [root[0] - w * 0.45 + lk.sw * 0.35 * sc, root[1] + lk.dy * 0.38 * sc];
      const cL2 = [tip[0] - lk.sw * 0.55 * sc, tip[1] - lk.dy * 0.24 * sc];
      const cR1 = [tip[0] - lk.sw * 0.18 * sc + w * 0.45, tip[1] - lk.dy * 0.26 * sc];
      const cR2 = [root[0] + w * 0.55 + lk.sw * 0.45 * sc, root[1] + lk.dy * 0.32 * sc];
      const d = `M${ptS([root[0] - w * 0.4, root[1]])} C${ptS(cL1)} ${ptS(cL2)} ${ptS(tip)} C${ptS(cR1)} ${ptS(cR2)} ${ptS([root[0] + w * 0.45, root[1]])} Z`;
      const strand = `M${ptS(root)} C${ptS([root[0] + lk.sw * 0.32 * sc, root[1] + lk.dy * 0.36 * sc])} ${ptS([tip[0] - lk.sw * 0.36 * sc, tip[1] - lk.dy * 0.22 * sc])} ${ptS(tip)}`;
      return `<path d="${d}" fill="${lk.tone}" stroke="${TIE_PAL.ink}" stroke-width="${f(2.0 * sc)}" stroke-linejoin="round"/>`
        + `<path d="${strand}" fill="none" stroke="${hPal.l}" stroke-width="${f(1.3 * sc)}" opacity="0.52" stroke-linecap="round"/>`;
    });
    hairOverSvg = `<g data-part="hair-hang" opacity="${f(hVis)}">${lp.join("")}</g>`;
  }
  return { shirtSvg, hairOverSvg };
}

// Tear the genuine body tie (from drawTie(c)) without copying a second tie!
function buildTornTie(rawTie, c, torn, uid, slip, openG, closeG) {
  const extraBand = standCollarBand(c, slip);
  if (torn <= 0.004 || !rawTie) {
    return { svg: `<g data-layer="tie">${openG}${extraBand}${rawTie}${closeG}</g>`, lowerXf: (p) => p };
  }
  // Split drawTie(c) into bandPart, bladePart (shadow + blade + blade clip), knotPart
  const elems = splitTopElements(rawTie, c.id);
  const bIdx = elems.findIndex((e) => e.clip === "ctb" || e.clip === "stb" || e.clip === "stbs" || e.clip === "ptb");
  if (bIdx < 1) return { svg: `<g data-layer="tie">${openG}${extraBand}${rawTie}${closeG}</g>`, lowerXf: (p) => p };
  const bladeStart = bIdx >= 2 && !elems[bIdx - 2].clip && elems[bIdx - 2].raw.includes("opacity=") ? bIdx - 2 : bIdx - 1;
  const bandPart = elems.slice(0, bladeStart).map((e) => e.raw).join("");
  const bladePart = elems.slice(bladeStart, bIdx + 1).map((e) => e.raw).join("");
  const knotPart = elems.slice(bIdx + 1).map((e) => e.raw).join("");

  // Exact tear anchor points in body local units (1000 units = k px -> 1 px at k=380 = 2.6316 units)
  const uPerPx = 1000 / 380;
  let pL, pR, bDn;
  if (c.pose === "chair") {
    const Wb = (x, y) => {
      const t = clamp((y - 1330) / 460);
      const pk = c.warp(x, y, "knot"), pc = c.warp(x, y, "chest");
      return [lerp(pk[0], pc[0], t) + c.tieSway * 0.35 * t * t, lerp(pk[1], pc[1], t) - 28 * c.pullLate * t];
    };
    pL = Wb(481, 1554); pR = Wb(561, 1546);
    bDn = vNorm(vSub(Wb(632, 1793), Wb(438, 1332)));
  } else if (c.pose === "stand" && !c.blendActive) {
    pL = c.sPt(278, 505, 382, "torso"); pR = c.sPt(312, 505, 382, "torso");
    bDn = vNorm(vSub(c.at.tieTip, c.at.knot));
  } else {
    const kPt = c.at.knot, tip = c.at.tieTip;
    bDn = vNorm(vSub(tip, kPt));
    const bRt = [bDn[1], -bDn[0]];
    const midP = vAdd(kPt, [bDn[0] * vLen(vSub(tip, kPt)) * 0.45, bDn[1] * vLen(vSub(tip, kPt)) * 0.45]);
    pL = vAdd(midP, [-bRt[0] * 92, -bRt[1] * 92]); pR = vAdd(midP, [bRt[0] * 92, bRt[1] * 92]);
  }
  const bRt = vNorm(vSub(pR, pL));
  const cf = pchip(TEAR_KNOTS, torn); // .6 -> 0.50, .85 -> 0.667, .95 -> 1.0
  // Exact B3 Point 5 kinematics: .6 = zero sag & zero kink; .85 = 6px sag & -4 deg turn; .95 = 48px gap for 3 clear taut threads
  const sagPx = torn <= 0.6 ? 0 : pchip([[0.6, 0], [0.85, 6], [0.95, 48], [1, 62]], torn);
  const turnDeg = torn <= 0.6 ? 0 : pchip([[0.6, 0], [0.85, -4], [0.95, -6.5], [1, -9]], torn);
  const sagU = sagPx * uPerPx, turnRad = turnDeg * Math.PI / 180;
  const hingeU = clamp((cf + 1) * 0.5, 0.74, 0.94);
  const pivot = [lerp(pL[0], pR[0], hingeU), lerp(pL[1], pR[1], hingeU)];
  const lowerXfLocal = (p) => {
    const rp = rotPt(p, pivot, turnRad);
    return [rp[0] + bDn[0] * sagU, rp[1] + bDn[1] * sagU];
  };
  const jag = (u) => (Math.sin(u * 27.3 + 0.8) * 2.4 + Math.cos(u * 53.1) * 1.3) * uPerPx;
  const slitOpen = (u) => (cf > 0 && u < cf ? Math.pow(1 - u / cf, 0.85) * (torn <= 0.6 ? 6.2 : torn <= 0.85 ? 5.2 : 2.0) * uPerPx : 0);

  // Build jagged upper & lower clip polygons cutting bladePart cleanly into two pieces
  const nSeg = 14, upCut = [], loCut = [];
  for (let i = 0; i <= nSeg; i++) {
    const u = (i / nSeg) * cf;
    const base = [lerp(pL[0], pR[0], u), lerp(pL[1], pR[1], u)];
    const j = jag(u), sl = slitOpen(u);
    upCut.push([base[0] + bDn[0] * (j - sl), base[1] + bDn[1] * (j - sl)]);
    loCut.push([base[0] + bDn[0] * (j + sl), base[1] + bDn[1] * (j + sl)]);
  }
  const big = 3500;
  const extL = [pL[0] - bRt[0] * big, pL[1] - bRt[1] * big];
  const extR = [pR[0] + bRt[0] * big, pR[1] + bRt[1] * big];
  const upPoly = [
    ...upCut,
    ...(cf < 0.98 ? [pR] : []),
    extR,
    [extR[0] - bDn[0] * big, extR[1] - bDn[1] * big],
    [extL[0] - bDn[0] * big, extL[1] - bDn[1] * big],
    extL,
  ];
  const loPoly = [
    ...loCut,
    ...(cf < 0.98 ? [pR] : []),
    extR,
    [extR[0] + bDn[0] * big, extR[1] + bDn[1] * big],
    [extL[0] + bDn[0] * big, extL[1] + bDn[1] * big],
    extL,
  ];
  const polyStr = (pts) => pts.map((p, i) => `${i === 0 ? "M" : "L"}${ptS(p)}`).join(" ") + " Z";
  const upCid = `${uid}_tu`, loCid = `${uid}_tl`;

  // Stretched right-third holding bridge at .6 < torn < .94 so sag + 4 deg turn never leaves a seam
  let bridgeSvg = "";
  if (cf < 0.97 && sagU > 0.5) {
    const hA = upCut[upCut.length - 1], hB = pR;
    const hC = lowerXfLocal(pR), hD = lowerXfLocal(loCut[loCut.length - 1]);
    const bD = `M${ptS(hA)} L${ptS(hB)} L${ptS(hC)} L${ptS(hD)} Z`;
    const tens = `M${ptS(vMid(hA, hB))} L${ptS(vMid(hD, hC))}`;
    bridgeSvg = `<path d="${bD}" fill="${c.tie}" stroke="none"/>`
      + `<path d="${tens}" fill="none" stroke="${c.tieDeep}" stroke-width="10" stroke-linecap="round" opacity="0.82"/>`
      + `<path d="M${ptS(hB)} L${ptS(hC)}" fill="none" stroke="${c.ink}" stroke-width="13" stroke-linecap="round"/>`;
  }

  // Crisp ink tear-lip outlines along the cut portion only (never across intact fabric!)
  const lipUpD = upCut.map((p, i) => `${i === 0 ? "M" : "L"}${ptS(p)}`).join(" ");
  const lipLoD = loCut.map((p, i) => `${i === 0 ? "M" : "L"}${ptS(lowerXfLocal(p))}`).join(" ");
  const lipsSvg = `<path d="${lipUpD}" fill="none" stroke="${c.ink}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${lipLoD}" fill="none" stroke="${c.ink}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;

  // 14 threads at .6 (half hanging from upper edge, half standing up from lower edge, 15..45px, every 3rd loose open curl)
  // Above torn=0.86 loose fringes shorten/curl gently along the ragged lips so the 3 taut threads at .95 read with 100% clarity
  const toneMap = { hi: "#3c8d73", lit: "#2f7760", mid: "#24614e", deep: c.tieDeep };
  const openRelax = smooth(0.86, 0.95, torn);
  const thSvg = [];
  for (const th of THREADS) {
    if (th.u >= cf - 0.005) continue;
    if (openRelax > 0.5 && th.u > 0.48) continue;
    const vis = clamp((cf - th.u) / 0.055);
    const base = [lerp(pL[0], pR[0], th.u), lerp(pL[1], pR[1], th.u)];
    const j = jag(th.u), sl = slitOpen(th.u);
    const isUp = th.side < 0;
    const p0 = isUp ? [base[0] + bDn[0] * (j - sl), base[1] + bDn[1] * (j - sl)] : lowerXfLocal([base[0] + bDn[0] * (j + sl), base[1] + bDn[1] * (j + sl)]);
    const dirSign = isUp ? 1 : -1; // upper hangs DOWN (+bDn), lower stands UP (-bDn)!
    const leanEff = th.lean - openRelax * 0.42;
    const dir = vNorm([bDn[0] * dirSign + bRt[0] * leanEff, bDn[1] * dirSign + bRt[1] * leanEff]);
    const perp = [dir[1], -dir[0]];
    const lenPx = lerp(th.len, Math.min(18, th.len * 0.52), openRelax);
    const L = lenPx * uPerPx * vis, bnd = th.bend * uPerPx * vis;
    const p1 = vAdd(vAdd(p0, [dir[0] * L * 0.38, dir[1] * L * 0.38]), [perp[0] * bnd, perp[1] * bnd]);
    const p2 = vAdd(vAdd(p0, [dir[0] * L * 0.72, dir[1] * L * 0.72]), [-perp[0] * bnd * 0.55, -perp[1] * bnd * 0.55]);
    const tip = vAdd(vAdd(p0, [dir[0] * L, dir[1] * L]), [perp[0] * bnd * 0.3, perp[1] * bnd * 0.3]);
    let dStr = `M${ptS(p0)} C${ptS(p1)} ${ptS(p2)} ${ptS(tip)}`;
    if (th.curl !== 0) {
      // Open loose curl (~140 deg hook, NEVER a closed ring!)
      const rC = 5.0 * uPerPx * vis, cs = th.curl;
      const ca = vAdd(vAdd(tip, [dir[0] * rC * 0.75, dir[1] * rC * 0.75]), [perp[0] * cs * rC * 0.9, perp[1] * cs * rC * 0.9]);
      const end = vAdd(vAdd(tip, [dir[0] * rC * 0.15, dir[1] * rC * 0.15]), [perp[0] * cs * rC * 1.35, perp[1] * cs * rC * 1.35]);
      dStr += ` Q${ptS(ca)} ${ptS(end)}`;
    }
    thSvg.push(
      `<path d="${dStr}" fill="none" stroke="${c.ink}" stroke-width="4.8" stroke-linecap="round"/>`,
      `<path d="${dStr}" fill="none" stroke="${toneMap[th.tone]}" stroke-width="2.9" stroke-linecap="round"/>`
    );
  }

  // Three unmistakable taut threads at torn = .95 (snapping past .965)
  const holdSnap = smooth(0.965, 1, torn);
  for (let hi = 0; hi < HOLD_U.length; hi++) {
    const hu = HOLD_U[hi];
    if (cf < hu + 0.04) continue;
    const base = [lerp(pL[0], pR[0], hu), lerp(pL[1], pR[1], hu)];
    const j = jag(hu);
    const pA = [base[0] + bDn[0] * j, base[1] + bDn[1] * j];
    const pB = lowerXfLocal(pA);
    if (holdSnap < 0.5) {
      const mid = vAdd(vMid(pA, pB), [bRt[0] * (hi - 1) * 1.4 * uPerPx, bRt[1] * (hi - 1) * 1.4 * uPerPx]);
      const dH = `M${ptS(pA)} Q${ptS(mid)} ${ptS(pB)}`;
      thSvg.push(`<path d="${dH}" fill="none" stroke="${c.ink}" stroke-width="6.4" stroke-linecap="round"/><path d="${dH}" fill="none" stroke="#3f967a" stroke-width="3.6" stroke-linecap="round"/>`);
    } else {
      const sl = 15 * uPerPx * holdSnap;
      const d1 = `M${ptS(pA)} Q${ptS(vAdd(pA, [bRt[0] * 4 * uPerPx, bDn[1] * sl * 0.6]))} ${ptS(vAdd(pA, [bDn[0] * sl, bDn[1] * sl]))}`;
      const d2 = `M${ptS(pB)} Q${ptS(vAdd(pB, [-bRt[0] * 4 * uPerPx, -bDn[1] * sl * 0.6]))} ${ptS(vAdd(pB, [-bDn[0] * sl, -bDn[1] * sl]))}`;
      thSvg.push(`<path d="${d1}" fill="none" stroke="${c.ink}" stroke-width="5.2"/><path d="${d1}" fill="none" stroke="#3f967a" stroke-width="3.0"/>`);
      thSvg.push(`<path d="${d2}" fill="none" stroke="${c.ink}" stroke-width="5.2"/><path d="${d2}" fill="none" stroke="#3f967a" stroke-width="3.0"/>`);
    }
  }

  const lowerTxf = `translate(${f(bDn[0] * sagU)},${f(bDn[1] * sagU)}) rotate(${f(turnDeg)},${f(pivot[0])},${f(pivot[1])})`;
  const svg = [
    `<g data-layer="tie">${openG}`,
    `<defs><clipPath id="${upCid}"><path d="${polyStr(upPoly)}"/></clipPath><clipPath id="${loCid}"><path d="${polyStr(loPoly)}"/></clipPath></defs>`,
    extraBand, bandPart, bridgeSvg,
    `<g transform="${lowerTxf}" clip-path="url(#${loCid})">${bladePart}</g>`,
    `<g clip-path="url(#${upCid})">${bladePart}</g>`,
    lipsSvg, `<g data-part="tie-threads">${thSvg.join("")}</g>`, knotPart,
    `${closeG}</g>`,
  ].join("");
  return { svg, lowerXf: (screenPt) => c.screen(lowerXfLocal(c.local(screenPt))) };
}

export function drawTieAndHead(o = {}) {
  const pose = slipPose(o);
  const { r, bOpts, sc, k, slip, headX, headY, headRoll, gapPx } = pose;
  const torn = clamp(o.torn ?? 0);
  const c = colours(r);
  const bodyRes = jack({ ...bOpts, tie: { ...bOpts.tie, on: false } });
  const rawTie = drawTie(c);
  const uid = `${c.id}_s${Math.round(slip * 1000)}_t${Math.round(torn * 1000)}`;

  // 1. Separate body layers cleanly into shirt, collarBehind, neck, collarFront, hands
  const sp = splitBodyLayers(bodyRes, c, slip);
  const { shirtSvg, hairOverSvg } = buildWeightEffects(pose, c, uid, sp.open, sp.shirtInner, sp.close, sp.bodyDefs);
  const collarBehind = `<g data-layer="collar-behind">${sp.wrap(sp.collarBehindInner)}</g>`;
  const opening = buildOpening(pose, c, sp.wrap(sp.neckInner));
  const tieBuilt = buildTornTie(rawTie, c, torn, uid, slip, sp.open, sp.close);
  const tie = tieBuilt.svg;
  const collarFront = `<g data-layer="collar-front">${sp.wrap(sp.collarFrontInner)}</g>`;

  // 2. Jack's finished head at exact rolling pose (+ hair hanging over shoulder edge at slip -> 1)
  const headOpts = o.headOpts || {};
  const extraHead = o.pitch != null ? { pitch: o.pitch } : (bOpts.pose === "bent" && headOpts.pitch == null ? { pitch: 25 } : {});
  const hRes = jackHead({
    mode: bOpts.mode,
    yaw: bOpts.yaw,
    expr: o.expr ?? headOpts.expr ?? (bOpts.pose === "chair" ? "asleep" : "warm"),
    ...extraHead,
    ...headOpts,
    x: headX, y: headY, k, roll: headRoll,
  });
  const head = `<g data-layer="head">${hRes.back}${hRes.front}${hairOverSvg}</g>`;
  const handsSvg = `<g data-layer="hands">${bodyRes.hands}</g>`;

  // 3. Four hand-hold points (left band, right band, knot, blade) derived from body landmarks
  const cR = bodyRes.at.collarR, cL = bodyRes.at.collarL, kn = bodyRes.at.knot, tp = bodyRes.at.tieTip;
  const bVec = vSub(tp, kn), bAng = Math.atan2(bVec[1], bVec[0]) * 180 / Math.PI;
  const cVec = vSub(cL, cR), cAng = Math.atan2(cVec[1], cVec[0]) * 180 / Math.PI;
  const hBandL = vMid(cR, kn), hBandR = vMid(cL, kn);
  const hBladeRaw = [lerp(kn[0], tp[0], 0.56), lerp(kn[1], tp[1], 0.56)];
  const hBlade = torn > 0.004 ? tieBuilt.lowerXf(hBladeRaw) : hBladeRaw;
  const mkHand = (p, angle) => ({ x: +f(p[0]), y: +f(p[1]), angle: +f(angle), pt: [+f(p[0]), +f(p[1])] });
  const hands = {
    bandL: mkHand(hBandL, cAng),
    bandR: mkHand(hBandR, cAng + 180),
    knot: mkHand(kn, bAng),
    blade: mkHand(hBlade, bAng),
  };

  // Point 6 exact drawing order: shirt, collar behind, opening, tie, collar in front, head, hands
  const parts = { shirt: shirtSvg, collarBehind, opening, tie, collarFront, head, hands: handsSvg };
  const svg = shirtSvg + collarBehind + opening + tie + collarFront + head + handsSvg;

  return {
    shirt: shirtSvg,
    collarBehind,
    opening,
    tie,
    collarFront,
    head,
    handsSvg,
    parts,
    behind: shirtSvg + collarBehind + opening,
    front: tie + collarFront + handsSvg,
    svg,
    hands,
    handPoints: hands,
    at: {
      ...bodyRes.at,
      ...hRes.at,
      head: [+f(headX), +f(headY)],
      headRoll: +f(headRoll),
      collarMid: [+f(pose.cm[0]), +f(pose.cm[1])],
      gapCenter: [+f(pose.cm[0]), +f(pose.cm[1])],
      gapPx: +f(gapPx),
      knot: [+f(kn[0]), +f(kn[1])],
      tip: [+f(tp[0]), +f(tp[1])],
    },
    miss: bodyRes.miss,
  };
}

export const tieAndHead = drawTieAndHead;
export default drawTieAndHead;
