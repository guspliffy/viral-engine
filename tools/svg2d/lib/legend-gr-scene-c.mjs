// The Green Ribbon: SHOTS 12-15 (kitchen lift, basket & blade mirror, chair slide to scissors, hallway walk).
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, light). HAS = [12, 13, 14, 15].
//   All times come from timing.json through x; no board time or shot length is typed here.
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import * as RM from "./legend-gr-room.mjs";
import * as KT from "./legend-gr-set-kitchen.mjs";
import * as PR from "./legend-gr-props.mjs";
import { nell, nellHead } from "./legend-gr-nell.mjs";
import { jack } from "./legend-gr-jackbody.mjs";
import { head as jackHead } from "./legend-gr-jack2.mjs";

const { clamp, lerp, sm, r1, line, swell, fill, curve, mix } = GR;
const r3 = (n) => Math.round(n * 1000) / 1000;
const n4 = (n) => n.back + n.front + n.head + n.hands;
const bell = (u, a, pk, b) => (u <= a || u >= b ? 0 : u < pk ? sm(a, pk, u) : 1 - sm(pk, b, u));
const pendulum = (dt, freq = 1.65, decay = 2.75) => (dt <= 0 ? 0 : Math.exp(-dt * decay) * Math.sin(dt * Math.PI * 2 * freq));
const tvFlicker = (t) => 0.85 + 0.08 * Math.sin(t * 27.3 + 0.4) + 0.05 * Math.sin(t * 59.1 + 1.9) + 0.02 * Math.sin(t * 103.7);
const T = (cx, cy, s, g, ox = 540, oy = 960, r = 0) =>
  `<g transform="translate(${r1(ox)} ${r1(oy)})${Math.abs(r) > 0.005 ? ` rotate(${r1(r)})` : ""} scale(${Math.round(s * 10000) / 10000}) translate(${r1(-cx)} ${r1(-cy)})">${g}</g>`;

function camTransform({ s = 1, cx = 540, cy = 960, tx = 0, ty = 0, rot = 0 } = {}) {
  const parts = [];
  if (Math.abs(tx) > 0.05 || Math.abs(ty) > 0.05) parts.push(`translate(${r1(tx)} ${r1(ty)})`);
  if (Math.abs(rot) > 0.005) parts.push(`rotate(${r1(rot)} ${r1(cx)} ${r1(cy)})`);
  if (Math.abs(s - 1) > 0.0005) parts.push(`translate(${r1(cx)} ${r1(cy)}) scale(${Math.round(s * 10000) / 10000}) translate(${r1(-cx)} ${r1(-cy)})`);
  return parts.join(" ");
}
const wrapCam = (cam, inner) => {
  const tr = camTransform(cam);
  return tr ? `<g transform="${tr}">${inner}</g>` : inner;
};

// Copied unchanged from legend-gr-scene-t.mjs: clean 10 px chair-back TV rim without dots
function cleanChairWingRim(chairBack, tvA) {
  const dottedRe = /<path\b[^>]*fill="#9cc4f2"[^>]*\/><path\b[^>]*fill="#cfe4fc"[^>]*\/><path\b[^>]*fill="#47250f"[^>]*\/><path\b[^>]*fill="#9cc4f2"[^>]*\/><path\b[^>]*fill="#9cc4f2"[^>]*\/>/;
  const spine = [
    [752, 1020], [776, 1095], [797, 1180], [803, 1220],
    [785, 1345], [765, 1450], [758, 1507], [748, 1565],
  ];
  const sample = (t) => {
    const f = clamp(t, 0, 1) * (spine.length - 1), i = Math.min(spine.length - 2, Math.floor(f)), u = f - i;
    return [lerp(spine[i][0], spine[i + 1][0], u), lerp(spine[i][1], spine[i + 1][1], u)];
  };
  const widthAt = (y) => (y < 1180
    ? lerp(2.0, 10.0, sm(1030, 1180, y))
    : y > 1450
      ? lerp(10.0, 2.0, sm(1450, 1560, y))
      : 10.0 + 0.6 * Math.sin(((y - 1180) / 270) * Math.PI));
  const outBand = [], inBand = [], outCore = [], inCore = [];
  const N = 28;
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = sample(t), pa = sample(Math.max(0, t - 0.03)), pb = sample(Math.min(1, t + 0.03));
    const tx = pb[0] - pa[0], ty = pb[1] - pa[1], L = Math.hypot(tx, ty) || 1;
    const nx = -ty / L, ny = tx / L;
    const w = widthAt(p[1]);
    outBand.push([p[0] - nx * 6, p[1] - ny * 6]);
    inBand.push([p[0] + nx * w, p[1] + ny * w]);
    outCore.push([p[0] - nx * 4, p[1] - ny * 4]);
    inCore.push([p[0] + nx * (w * 0.42), p[1] + ny * (w * 0.42)]);
  }
  const poly = (pts) => `M${pts.map(([px, py]) => `${r1(px)},${r1(py)}`).join("L")}Z`;
  const fidB = GR.uid("wrb"), fidC = GR.uid("wrc");
  const cleanRim = `<defs>`
    + `<filter id="${fidB}" x="-45%" y="-10%" width="190%" height="120%"><feGaussianBlur stdDeviation="3.0"/></filter>`
    + `<filter id="${fidC}" x="-45%" y="-10%" width="190%" height="120%"><feGaussianBlur stdDeviation="1.3"/></filter>`
    + `</defs>`
    + `<path d="${poly([...outBand, ...inBand.reverse()])}" fill="#9cc4f2" opacity="${r3(clamp(0.92 * tvA))}" filter="url(#${fidB})"/>`
    + `<path d="${poly([...outCore, ...inCore.reverse()])}" fill="#dceeff" opacity="${r3(clamp(0.54 * tvA))}" filter="url(#${fidC})"/>`;
  return dottedRe.test(chairBack) ? chairBack.replace(dottedRe, cleanRim) : chairBack;
}

// Copied unchanged from legend-gr-scene-t.mjs: soft dark eyelids
function eyelids(openU) {
  if (openU >= 0.995) return "";
  const gap = 920 * openU;
  const topY = 960 - gap, botY = 960 + gap;
  const arch = 240 * (1 - openU * 0.45) + 45;
  const top = `M-400,-400H1480V${r1(topY + 140)}L1080,${r1(topY + 95)}Q540,${r1(topY - arch)} 0,${r1(topY + 95)}L-400,${r1(topY + 140)}Z`;
  const bot = `M-400,2320H1480V${r1(botY - 140)}L1080,${r1(botY - 95)}Q540,${r1(botY + arch)} 0,${r1(botY - 95)}L-400,${r1(botY - 140)}Z`;
  const rimTop = `M0,${r1(topY + 95)}Q540,${r1(topY - arch)} 1080,${r1(topY + 95)}`;
  const rimBot = `M0,${r1(botY - 95)}Q540,${r1(botY + arch)} 1080,${r1(botY - 95)}`;
  return fill(top, GR.E.black) + fill(bot, GR.E.black)
    + line(rimTop, GR.E.black, 38, 0.52) + line(rimBot, GR.E.black, 38, 0.52);
}

const stripHandThighRim = (jbFront) => jbFront.replace(/<path d="M5\d\d(?:\.\d+)?,\d+[^"]*" fill="#a9c8f5"[^>]*\/>/, "");

// Pale + 15% towards #6f7da0 (steel) for faces reflected in the scissor blade (13 B)
function steelTint(svg) {
  const seen = new Map();
  return svg.replace(/#[0-9a-fA-F]{6}\b/g, (hex) => {
    if (!seen.has(hex)) {
      const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum < 34) {
        seen.set(hex, mix(hex, "#1a2030", 0.15));
      } else {
        const paler = mix(hex, "#e4e9f2", 0.14);
        seen.set(hex, mix(paler, "#6f7da0", 0.15));
      }
    }
    return seen.get(hex);
  });
}

// ---------------------------------------------------------------- SHOT 12: KITCHEN (k3-kitchen-v2)
function drawShot12(t, x, s, at) {
  const sLift = at("lift12");
  const sSet = at("set12");
  const moon = { from: [650, 300], a: 1 };

  // Continuous timeline across A and B so there is zero jump at the framing border
  const liftAt = (q) => {
    const up = sm(sLift, sLift + 0.78, q);
    const dn = sm(sSet - 0.08, sSet + 0.26, q);
    const bounce = bell(q, sSet + 0.24, sSet + 0.28, sSet + 0.34) * 0.045;
    return clamp(up * (1 - dn) + bounce, 0, 1);
  };
  const settleTurn = (q) => {
    const dt = q - (sSet + 0.20);
    if (dt <= 0) return 0;
    const env = sm(0, 0.04, dt) * (1 - sm(0.20, 0.34, dt));
    return 6 * Math.sin(dt * Math.PI * 2 * 3.1) * env;
  };

  // Measured 'on' head center for (537, 1687, k 205, yaw 180) matches neck opening at (537, 548)
  const HX0 = 537, HY0 = 492;
  const nellState = (q, withPast = false) => {
    const lf = liftAt(q);
    const lfLate = liftAt(Math.max(0, q - 0.14));
    const br = Math.sin(q * 1.65);
    const ant = bell(q, sLift - 0.18, sLift + 0.02, sLift + 0.26);
    const turn = settleTurn(q);

    // Her hands are already at her jaw in the first picture and feel their way to a firm hold (two small moves), then the lift
    const bx = 537 + 1.5 * Math.sin(q * 1.1);
    const feel = 0.5 * sm(0.25, 0.6, q) + 0.5 * sm(0.95, 1.3, q);
    const hLxA = lerp(424, 437, feel), hLyA = lerp(632, 590, feel);
    const hRxA = lerp(653, 640, feel), hRyA = lerp(640, 606, feel);
    const hLx = lerp(hLxA, 480, lf) + turn * 0.9;
    const hLy = lerp(hLyA, 360, lf) - 2 * br * (1 - lf * 0.5);
    const hRx = lerp(hRxA, 667, lf) + turn * 0.9;
    const hRy = lerp(hRyA, 380, lf) - 2 * br * (1 - lf * 0.5);
    const handPose = "cup";

    const hx = lerp(HX0, 580, lf) + 2 * Math.sin(q * 2.1) * lf + turn * 0.8;
    const hy = lerp(HY0, 307, lf) - 2 * br * lf;
    const hTilt = 3 * lf + 0.8 * Math.sin(q * 1.9) * lf + turn * 0.55;
    const head = lf > 0.002
      ? { mode: "held", x: hx, y: hy, yaw: 180, tilt: hTilt, roll: hTilt }
      : { mode: "on", yaw: 180, tilt: turn * 0.55 + 0.7 * ant, roll: turn * 0.55 + 0.7 * ant };

    const o = {
      x: bx,
      y: 1687,
      k: 205,
      yaw: 180,
      pose: "stand",
      lean: 1.6 * ant + 1.2 * lfLate + 0.4 * br,
      handL: { at: [hLx, hLy], pose: handPose },
      handR: { at: [hRx, hRy], pose: handPose },
      head,
      light: moon,
      t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };

  const lfNow = liftAt(s);
  const nl = nell(nellState(s, true));

  // Faint crying reflection in the dark pane, tears running down, eyes locked on us
  const refOp = clamp(lerp(0.08, 1, sm(sLift - 0.45, sLift + 0.45, s)) * (1 - 0.55 * sm(sSet + 0.05, x.d, s)));
  const tearRun = clamp((s - Math.max(0, sLift - 0.6)) / Math.max(0.5, sSet - sLift + 0.6));
  let refSvg = null;
  if (refOp > 0.01) {
    const hRef = nellHead({
      x: 778, y: 470 + 2 * Math.sin(s * 1.4), k: 158, yaw: 8,
      tilt: -1.5 + 1.5 * lfNow, face: "cry", ribbon: "none",
      look: [540, 960], tear: { eye: "L", run: tearRun }, light: moon, t,
    });
    // Clear twin running tears on both cheeks in the dark pane (readable on a phone)
    const trY = 484 + 38 * tearRun;
    const tears = tearRun > 0.04
      ? line(`M756,482Q755,${r1(482 + 19 * tearRun)} 756,${r1(trY)}`, "#cfe4ff", 2.6, 0.85)
        + `<ellipse cx="756" cy="${r1(trY)}" rx="3.1" ry="4.4" fill="#edf6ff" opacity="0.95"/>`
        + line(`M797,484Q798,${r1(484 + 19 * tearRun)} 797,${r1(trY + 2)}`, "#cfe4ff", 2.6, 0.85)
        + `<ellipse cx="797" cy="${r1(trY + 2)}" rx="3.1" ry="4.4" fill="#edf6ff" opacity="0.95"/>`
      : "";
    refSvg = `<g opacity="${r3(refOp)}">${hRef.back}${hRef.front}${tears}</g>`;
  }

  // Door edges open smoothly (push 0 -> 1) 2% more than the gentle room push
  const uShot = sm(0, x.d, s);
  const K = KT.kitchen({
    t,
    push: lerp(0.06, 1, uShot),
    reflection: refSvg,
    headGap: 0.15 * lfNow,
  });

  const cam = { s: lerp(1, 1.045, uShot), cx: 560, cy: 520, moves: true };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = null;
  }

  return wrapCam(cam, K.back + n4(nl) + K.mid + K.front + K.light);
}

// ---------------------------------------------------------------- SHOT 13: BASKET & BLADE
// Rolled shirt sleeve + bare forearm in jack('kneel') local coordinates, positioned on wrist/forearm at right frame edge
function rolledSleeveLocal(tvA) {
  const skinF = GR.M.jackSkin, skinS = GR.M.jackSkinD, rim = GR.moodRim();
  const shF = GR.M.shirt, shS = GR.M.shirtS, shL = GR.M.shirtL, ink = GR.E.ink;
  const pt = (dx, y) => [284 - 0.14 * (y - 1750) + dx, y];
  // Bare wrist continuing cleanly from back of hand (y 1742..1780) into rolled cuff
  const armD = curve([pt(-48, 1742), pt(-50, 1762), pt(-52, 1782), pt(50, 1780), pt(48, 1760), pt(46, 1742)], true);
  const armSh = curve([pt(12, 1742), pt(18, 1762), pt(22, 1781), pt(50, 1780), pt(48, 1760), pt(46, 1742)], true);
  // Rolled cotton cuff band wrapping wrist/forearm at right frame edge (y 1774..1814 -> screen x ~1034..1115)
  const cuffD = curve([pt(-60, 1776), pt(-64, 1795), pt(-58, 1814), pt(60, 1812), pt(64, 1793), pt(58, 1774)], true);
  const cuffHi = curve([pt(-56, 1778), pt(-60, 1795), pt(-54, 1811), pt(-18, 1810), pt(-20, 1794), pt(-24, 1777)], true);
  const cuffSh = curve([pt(18, 1775), pt(22, 1794), pt(20, 1812), pt(60, 1812), pt(64, 1793), pt(58, 1774)], true);
  // Crumpled shirt sleeve continuing well past right frame edge (y 1810..2050)
  const slvD = curve([pt(-58, 1810), pt(-68, 1910), pt(-76, 2050), pt(80, 2050), pt(72, 1910), pt(60, 1808)], true);
  const slvSh = curve([pt(12, 1810), pt(20, 1910), pt(28, 2050), pt(80, 2050), pt(72, 1910), pt(60, 1808)], true);
  const fold1 = curve([pt(-38, 1816), pt(-10, 1868), pt(-16, 1955)], false);
  const fold2 = curve([pt(32, 1814), pt(14, 1882), pt(38, 1970)], false);
  const fold3 = curve([pt(-56, 1795), pt(2, 1799), pt(58, 1793)], false);
  const cuffLip = curve([pt(-52, 1778), pt(0, 1782), pt(50, 1776)], false);
  const rimPts = [pt(-50, 1748), pt(-58, 1778), pt(-60, 1812), pt(-68, 1910), pt(-74, 2020)];
  return {
    wrist: fill(armD, skinF) + fill(armSh, skinS, 0.55)
      + line(curve([pt(-48, 1742), pt(-50, 1762), pt(-52, 1782)], false), ink, 3.6)
      + line(curve([pt(46, 1742), pt(48, 1760), pt(50, 1780)], false), ink, 3.6),
    cuff: fill(slvD, shF) + fill(slvSh, shS, 0.72)
      + line(fold1, shS, 5.8, 0.58) + line(fold2, shS, 4.8, 0.52)
      + line(fold1, ink, 2.0, 0.45) + line(fold2, ink, 1.8, 0.40)
      + line(slvD, ink, 4.2)
      + fill(cuffD, shF) + fill(cuffHi, shL, 0.58) + fill(cuffSh, shS, 0.70)
      + line(cuffLip, shS, 3.8, 0.45)
      + line(fold3, ink, 2.0, 0.52) + line(cuffD, ink, 4.2)
      + swell(rimPts, 6.2, rim, r3(clamp(0.82 * tvA))),
  };
}

function drawShot13A(t, x, s, at) {
  const fDur = (x.f1 ?? x.t1) - (x.f0 ?? x.t0);
  const sTake = at("take13");
  const tvA = tvFlicker(t);
  const R = RM.room("carpetLow", { t });
  const b = PR.basketNear({ x: 500, y: 1180, w: 900, t });

  // Whole hand shifted +70 px right so tip stands in the dark gap from frame 0; steady lift keeps rolled cuff in right edge
  const gripSettle = sm(0, sTake + 0.08, s);
  const liftU = sm(sTake - 0.05, fDur, s);
  const tx = lerp(924, 934, liftU) + 3 * gripSettle;
  const ty = lerp(742, 594, liftU) - 5 * gripSettle;
  const rot = lerp(-77.8, -80.2, liftU);

  const j = jack({ x: 270, y: 2214, k: 430, pose: "kneel", mode: "tv", grip: true, light: { from: [1100, 1300], a: tvA }, t });
  const defs = (j.back.match(/<defs>[\s\S]*?<\/defs>/) || [""])[0];
  const cid = GR.uid("fs");
  const slv = rolledSleeveLocal(tvA);
  const fistAndSleeve = defs
    + `<clipPath id="${cid}"><path d="M-80,1400H640V1716H440V2300H-80Z"/></clipPath>`
    + slv.wrist
    + `<g clip-path="url(#${cid})">${j.hands}</g>`
    + slv.cuff;

  // Darker carpet vignette around the basket
  const vid = GR.uid("bv");
  const darkEdges = `<defs><radialGradient id="${vid}" gradientUnits="userSpaceOnUse" cx="540" cy="1120" r="920">`
    + `<stop offset="0%" stop-color="${GR.E.black}" stop-opacity="0"/>`
    + `<stop offset="48%" stop-color="${GR.E.black}" stop-opacity="0.18"/>`
    + `<stop offset="100%" stop-color="${GR.E.black}" stop-opacity="0.72"/>`
    + `</radialGradient></defs><rect x="-200" y="-200" width="1480" height="2320" fill="url(#${vid})"/>`;

  const cam = { s: lerp(1, 1.045, sm(0, fDur, s)), cx: 640, cy: 1020, moves: true };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: [1140, 1280], a: tvA * 0.72, r: 620 };
  }

  // Layer order: carpet -> basket back (gap open) -> fist+scissors+sleeve -> basket front (rim & lace in front) -> dark edge vignette
  const handG = `<g transform="translate(${r1(tx)} ${r1(ty)}) rotate(${r1(rot)}) scale(-2.1 2.1) translate(-290 -1720)">${fistAndSleeve}</g>`;
  return wrapCam(cam, T(300, 1500, 1.6, R.back) + b.back + handG + b.front + darkEdges);
}

function bladeScratches(tvA) {
  let out = "";
  for (let i = 0; i < 24; i++) {
    const h1 = GR.hash(i * 17.3 + 2.1), h2 = GR.hash(i * 31.7 + 9.4), h3 = GR.hash(i * 53.1 + 4.7);
    const tPos = 0.08 + 0.84 * h1;
    const bx = lerp(960, 140, tPos) + (h2 - 0.5) * 320;
    const by = lerp(180, 1820, tPos) + (h3 - 0.5) * 140;
    const len = 70 + 180 * h2;
    const dx = -0.44 * len + (h3 - 0.5) * 18;
    const dy = 0.90 * len;
    const bright = i % 3 !== 0;
    out += line(`M${r1(bx)},${r1(by)}L${r1(bx + dx)},${r1(by + dy)}`,
      bright ? "#d4e0f8" : "#181d2b",
      bright ? 1.0 + 0.9 * h3 : 1.2 + 0.7 * h1,
      bright ? clamp((0.15 + 0.16 * h2) * tvA) : 0.20 + 0.10 * h3);
  }
  return out;
}

function drawShot13B(t, x, sb, bAt) {
  const fDur = (x.f1 ?? x.t1) - (x.f0 ?? x.t0);
  const tvA = tvFlicker(t);
  const lt = { from: [1100, 1300], a: tvA };

  // His head trembles 2 px; yaw stays strictly below -4 (frightened nose-side rule)
  const noticeU = sm(bAt + 0.25, bAt + 0.85, sb);
  const trAmp = lerp(1.8, 2.3, noticeU);
  const jTx = trAmp * Math.sin(t * 47.3) + 0.6 * Math.cos(t * 73.1);
  const jTy = trAmp * 0.8 * Math.cos(t * 53.7);
  const J = jackHead({
    x: 590 + jTx, y: 800 + jTy, k: 520,
    yaw: -12 - 1.6 * noticeU, pitch: -4 + 2.2 * noticeU, roll: -1.5 * noticeU + 0.5 * Math.sin(t * 23.1),
    mode: "tv", expr: "frightened", light: -1,
  });

  // Hers slides in behind him from below left on behind13, then keeps swinging in one slow arc through 39.9
  const nellRefState = (q) => {
    const uIn = sm(bAt, bAt + 0.68, q);
    const swEnv = sm(bAt + 0.30, bAt + 0.85, q);
    const ph = ((q - (bAt + 0.60)) / 0.96) * Math.PI;
    const sw = swEnv * Math.cos(ph);
    return {
      x: lerp(-120, 270, uIn) + 28 * sw,
      y: lerp(1760, 1370, uIn) + 12 * swEnv * (1 - Math.abs(Math.cos(ph))),
      k: 330, yaw: 10, tilt: 70 + 9.5 * sw,
      face: "tender", ribbon: "none", look: [540, 960], light: lt, t: (x.f0 ?? x.t0) + q,
    };
  };
  const uNell = sm(bAt - 0.02, bAt + 0.68, sb);
  const N = uNell > 0.002
    ? nellHead({ ...nellRefState(sb), past: (dt) => nellRefState(Math.max(0, sb - dt)) })
    : { back: "", front: "" };

  const cid = GR.uid("bl"), gid = GR.uid("bg"), egid = GR.uid("eg");
  const p = "M-80,1640L470,470Q700,60 1040,-30Q1090,200 960,560L330,1980L-80,1980Z";
  // Diagonal sheen band + cutting-edge gleam running steadily along the blade all the way through 39.9
  const uSweep = clamp((sb - 0.08) / Math.max(0.2, fDur - 0.08), 0, 1);
  const sx = lerp(120, 945, uSweep), sy = lerp(1880, 165, uSweep);
  const sweep = `<defs>`
    + `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${r1(sx - 125)}" y1="${r1(sy + 250)}" x2="${r1(sx + 125)}" y2="${r1(sy - 250)}">`
    + `<stop offset="0%" stop-color="#e4eeff" stop-opacity="0.000"/>`
    + `<stop offset="30%" stop-color="#dbe9ff" stop-opacity="${r3(clamp(0.14 * tvA))}"/>`
    + `<stop offset="50%" stop-color="#f2f8ff" stop-opacity="${r3(clamp(0.36 * tvA))}"/>`
    + `<stop offset="70%" stop-color="#dbe9ff" stop-opacity="${r3(clamp(0.14 * tvA))}"/>`
    + `<stop offset="100%" stop-color="#e4eeff" stop-opacity="0.000"/>`
    + `</linearGradient>`
    + `<linearGradient id="${egid}" gradientUnits="userSpaceOnUse" x1="${r1(sx - 95)}" y1="${r1(sy + 195)}" x2="${r1(sx + 95)}" y2="${r1(sy - 195)}">`
    + `<stop offset="0%" stop-color="#ffffff" stop-opacity="0.000"/>`
    + `<stop offset="50%" stop-color="#ffffff" stop-opacity="${r3(clamp(0.88 * tvA))}"/>`
    + `<stop offset="100%" stop-color="#ffffff" stop-opacity="0.000"/>`
    + `</linearGradient>`
    + `</defs>`
    + `<path d="${p}" fill="url(#${gid})"/>`
    + `<path d="M240,1980L880,560Q1000,240 1030,40L1045,40Q1040,260 915,560L290,1980Z" fill="url(#${egid})"/>`;

  const facesReflected = steelTint(N.back + N.front + J.back + J.front);
  const bladeSvg = `<rect x="-200" y="-200" width="1480" height="2320" fill="#07060b"/>`
    + `<clipPath id="${cid}"><path d="${p}"/></clipPath>`
    + `<path d="${p}" fill="#2a2c38"/>`
    + `<g clip-path="url(#${cid})">`
    + `<path d="M-80,1640L470,470Q700,60 1040,-30L560,520L-10,1760Z" fill="#3a3e4e"/>`
    + `<g opacity="0.92">${facesReflected}</g>`
    + `<path d="M240,1980L880,560Q1000,240 1030,40L1045,40Q1040,260 915,560L290,1980Z" fill="#dfe9ff" opacity="${r3(clamp(0.36 * tvA))}"/>`
    + bladeScratches(tvA) + sweep
    + `</g>`
    + `<path d="M-80,1640L470,470Q700,60 1040,-30" fill="none" stroke="#8fa0c4" stroke-width="6"/>`
    + `<path d="M1040,-30Q1090,200 960,560L330,1980" fill="none" stroke="#eef4ff" stroke-width="12"/>`;

  const cam = {
    s: lerp(1, 1.055, sm(0, fDur, sb)),
    cx: 490, cy: 1020,
    rot: 0.35 * Math.sin(sb * 2.4) + 0.15 * Math.sin(t * 19.3),
    moves: true,
  };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = null;
  }
  return wrapCam(cam, bladeSvg);
}

// ---------------------------------------------------------------- SHOT 14: WAIT (one slide down the tie to scissors)
function sweatDrop(eyeL, u) {
  if (!eyeL || u <= 0.005) return "";
  // Runs from bare temple (left of left brow/eye) smoothly down the cheek, well clear of hair and ear
  const p0 = [eyeL[0] - 46, eyeL[1] - 112];
  const p1 = [eyeL[0] - 78, eyeL[1] - 4];
  const p2 = [eyeL[0] - 34, eyeL[1] + 122];
  const v = clamp(u, 0, 1);
  const omt = 1 - v;
  const x = omt * omt * p0[0] + 2 * omt * v * p1[0] + v * v * p2[0];
  const y = omt * omt * p0[1] + 2 * omt * v * p1[1] + v * v * p2[1];
  const rx = 13.6, ry = 22.8;
  const drop = `M${r1(x)},${r1(y - ry * 1.15)}C${r1(x + rx * 0.95)},${r1(y - ry * 0.1)} ${r1(x + rx)},${r1(y + ry * 0.7)} ${r1(x)},${r1(y + ry)}C${r1(x - rx)},${r1(y + ry * 0.7)} ${r1(x - rx * 0.95)},${r1(y - ry * 0.1)} ${r1(x)},${r1(y - ry * 1.15)}Z`;
  const trail = `M${r1(p0[0])},${r1(p0[1])}Q${r1(lerp(p0[0], p1[0], v))},${r1(lerp(p0[1], p1[1], v))} ${r1(x)},${r1(y - ry * 0.65)}`;
  const trOp = r3(0.30 * sm(0.10, 0.45, v));
  return (trOp > 0.005 ? line(trail, "#d4e8ff", 2.8, trOp) : "")
    + `<ellipse cx="${r1(x - 2)}" cy="${r1(y + ry * 0.45)}" rx="${r1(rx * 0.92)}" ry="${r1(ry * 0.72)}" fill="${GR.M.jackSkinD}" opacity="0.240"/>`
    + `<path d="${drop}" fill="#d0e4fa" fill-opacity="0.920" stroke="${GR.E.ink}" stroke-width="2.6"/>`
    + `<ellipse cx="${r1(x - rx * 0.24)}" cy="${r1(y + ry * 0.10)}" rx="4.8" ry="7.8" fill="#f6fbff" opacity="0.960"/>`
    + `<circle cx="${r1(x + rx * 0.18)}" cy="${r1(y + ry * 0.56)}" r="2.2" fill="#f6fbff" opacity="0.820"/>`;
}

function lidTremble(H, t) {
  const q = 0.5 + 0.5 * Math.sin(t * 34.7) * Math.cos(t * 19.3);
  const dy = 1.4 * Math.sin(t * 41.2);
  let out = "";
  for (const pt of [H.at.eyeL, H.at.eyeR]) {
    if (!pt) continue;
    const [ex, ey] = pt;
    const d1 = `M${r1(ex - 16)},${r1(ey + dy)}Q${r1(ex)},${r1(ey + 5 + dy)} ${r1(ex + 16)},${r1(ey - 1 + dy)}`;
    const d2 = `M${r1(ex - 13)},${r1(ey - 6 - dy * 0.4)}Q${r1(ex)},${r1(ey - 3 - dy * 0.4)} ${r1(ex + 13)},${r1(ey - 6 - dy * 0.4)}`;
    out += line(d1, GR.M.jackSkinD, 1.6, 0.36 + 0.18 * q) + line(d2, GR.E.ink, 1.1, 0.18 + 0.14 * q);
  }
  return out;
}

function drawShot14(t, x, s, at) {
  const sSlide = at("slide14");
  const tvA = tvFlicker(t);
  const R = RM.room("chairNear", { t });
  const lt = { from: R.at.tvLight.from, a: tvA };

  // Chest almost too still: shallow tense breath
  const jackState = (q) => ({
    x: 560, y: 1800, k: 380, pose: "chair", mode: "tv",
    breath: 0.03 + 0.025 * Math.sin(q * 3.6),
    tie: { on: true, pull: 0.2 },
    light: lt, t: x.t0 + q,
  });
  const j = jack({ ...jackState(s), past: (dt) => jackState(Math.max(0, s - dt)) });

  // Shut a bit too hard; subtle tense brow/lid tremble without breaking sleepShut (>= .95)
  const trem = 0.5 + 0.5 * Math.sin(t * 29.4) * Math.sin(t * 17.8);
  const H = jackHead({
    x: j.at.headAt[0], y: j.at.headAt[1], k: 443,
    yaw: 30, pitch: -12, roll: -16 + 0.35 * Math.sin(t * 14.2),
    mode: "tv", expr: { name: "asleep", bi: 0.024 + 0.014 * trem, kn: 0.14 + 0.16 * trem },
    blink: 1, light: -1,
  });

  // Scissors lying fully visible on his trousers with grounded cast shadow beneath
  const sc = PR.scissors({ x: 722, y: 1812, len: 305, rot: -46, open: 0.08, flip: false, light: lt });
  const scShadow = fill(curve([[604, 1934], [662, 1868], [768, 1762], [818, 1784], [732, 1852], [622, 1940]], true), "#160d0e", 0.56);
  // TV-light glint runs cleanly along the visible blade from rivet to tip and ends with a crisp flare at the tip
  const gU = sm(sSlide + 1.15, sSlide + 1.82, s);
  const gShow = sm(sSlide + 1.10, sSlide + 1.24, s) * tvA;
  const gTailU = clamp(gU - 0.36, 0, 1);
  const gA = [lerp(sc.at.rivet[0], sc.at.tipA[0], gTailU), lerp(sc.at.rivet[1], sc.at.tipA[1], gTailU)];
  const gP = [lerp(sc.at.rivet[0], sc.at.tipA[0], gU), lerp(sc.at.rivet[1], sc.at.tipA[1], gU)];
  const tipFlare = sm(0.84, 1.0, gU);
  const starR = lerp(12, 22, tipFlare) * (1 - 0.18 * sm(sSlide + 1.86, x.d, s));
  const starW = starR * 0.24;
  const streakOp = r3(clamp(0.76 * gShow * (1 - 0.45 * tipFlare)));
  const starOp = r3(clamp(gShow * lerp(0.78, 0.98, tipFlare) * (1 - 0.22 * sm(sSlide + 1.88, x.d, s))));
  const glintSvg = gShow > 0.01
    ? (streakOp > 0.01
        ? line(`M${r1(gA[0])},${r1(gA[1])}L${r1(gP[0])},${r1(gP[1])}`, "#dff0ff", 5.2, streakOp)
          + line(`M${r1(gA[0])},${r1(gA[1])}L${r1(gP[0])},${r1(gP[1])}`, "#ffffff", 2.2, r3(clamp(streakOp * 1.15)))
        : "")
      + `<g opacity="${starOp}"><path d="M${r1(gP[0])},${r1(gP[1] - starR)}L${r1(gP[0] + starW)},${r1(gP[1] - starW)}L${r1(gP[0] + starR)},${r1(gP[1])}L${r1(gP[0] + starW)},${r1(gP[1] + starW)}L${r1(gP[0])},${r1(gP[1] + starR)}L${r1(gP[0] - starW)},${r1(gP[1] + starW)}L${r1(gP[0] - starR)},${r1(gP[1])}L${r1(gP[0] - starW)},${r1(gP[1] - starW)}Z" fill="#eef6ff"/></g>`
    : "";

  // ONE continuous 1.6 s slide down along the tie (no cut)
  const uSlide = sm(sSlide, sSlide + 1.6, s);
  const cx = lerp(330, 640, uSlide);
  const cy = lerp(1000, 1500, uSlide);
  const zoom = lerp(1.70, 1.74, sm(0, x.d, s));
  const cam = { s: zoom, cx, cy, tx: 540 - cx, ty: 960 - cy, moves: true, s0: 1.7, fx0: 330, fy0: 1000 };

  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: R.at.tvLight.from, a: tvA };
  }

  const sweatU = lerp(0.06, 1.0, sm(0, sSlide + 0.65, s));
  const scene = R.back + cleanChairWingRim(R.mid, tvA) + (R.tv ?? "") + (R.chairFront ?? "")
    + j.back + stripHandThighRim(j.front) + scShadow + sc.svg + glintSvg
    + H.back + H.front + lidTremble(H, t) + sweatDrop(H.at.eyeL, sweatU)
    + j.hands + R.light;
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 15: HALLWAY (k4-hallway)
function drawShot15(t, x, s, at) {
  const tvA = tvFlicker(t);
  const R = RM.room("hallway", { t });
  const lt = { from: R.at.tvLight.from, a: tvA };
  const steps = x.marks("step15").map((m) => m - x.t0);
  const isB = x.framing === "B";
  const dA = (isB ? x.f0 : x.f1) - x.t0;
  const dB = x.t1 - (isB ? x.f0 : x.f1);

  // Soft dark lids at top & bottom, open 60..75%, trembling
  const openU = clamp(lerp(0.62, 0.74, sm(0, x.d, s)) + 0.022 * Math.sin(t * 17.3) + 0.012 * Math.cos(t * 29.1), 0.60, 0.75);

  // Continuous late head pendulum driven 0.33 s behind each step15 mark
  const headSwingAt = (q) => {
    let sw = 0.25 * Math.sin(q * 2.1);
    for (let i = 0; i < steps.length; i++) {
      const dt = q - (steps[i] + 0.33);
      if (dt > 0) sw += (0.55 + 0.22 * i) * pendulum(dt, 1.05, 1.85);
    }
    return sw;
  };

  if (!isB) {
    // 15 A: walks upright step 0 -> 2, k 162 -> 205, no bobbing; behind-hip head peeks more each step
    const stateA = (q, withPast = false) => {
      const u = clamp(q / Math.max(0.1, dA), -0.2, 1.2);
      const k = lerp(162, 205, u);
      const bx = lerp(529, 520, u);
      const by = lerp(1307, 1458, u);
      const step = lerp(0, 2, u);
      const sw = headSwingAt(q);
      const reveal = lerp(0.42, 0.92, clamp(u, 0, 1)) + 0.20 * sw;
      const hx = bx + reveal * k;
      const hy = by - (1.76 + 0.07 * Math.abs(sw)) * k;
      const hRoll = 177 - 7 * sw;
      const o = {
        x: bx, y: by, k, yaw: 4, pose: "walk", step,
        head: { mode: "side", behind: true, x: hx, y: hy, yaw: 19, tilt: hRoll, roll: hRoll, look: [540, 960] },
        ribbon: { drop: 2.1 },
        light: lt, t: x.t0 + q,
      };
      if (withPast) o.past = (dt) => stateA(q - dt, false);
      return o;
    };
    const nl = nell(stateA(s, true));
    const cam = { s: lerp(1, 1.045, sm(0, dA, s)), cx: 540, cy: 880, moves: true };
    if (x.finish) {
      x.finish.cam = cam;
      x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
      x.finish.tvFrame = [];
      x.finish.tvLight = { from: R.at.tvLight.from, a: tvA };
    }
    const scene = R.back + n4(nl) + (R.mid ?? "") + (R.tv ?? "") + (R.chairFront ?? "") + R.light;
    return wrapCam(cam, scene) + eyelids(openU);
  }

  // 15 B: nearer, k 330 -> 380, head swings out beside her hip and back (no behind), eyes on us
  const sb = t - x.f0;
  const stateB = (q, withPast = false) => {
    const u = clamp((q - dA) / Math.max(0.1, dB), -0.2, 1.2);
    const k = lerp(330, 380, u);
    const bx = lerp(480, 445, u);
    const by = lerp(2050, 2325, u);
    const step = 2.0 + lerp(0, 2.0, u);
    const sw = headSwingAt(q);
    // Clear pendulum swing OUT beside her hip on step 2 (+0.33s), back IN, and OUT again on step 3 (+0.33s)
    const ph = clamp(u, 0, 1) * Math.PI * 2.15;
    const outK = 1.00 + 0.16 * Math.sin(ph) + 0.09 * sw;
    const hx = Math.min(892, bx + outK * k);
    const hy = by - (2.78 + 0.14 * (outK - 0.86)) * k;
    const hRoll = 176 - 14 * (outK - 0.86) - 5 * sw;
    const o = {
      x: bx, y: by, k, yaw: 4, pose: "walk", step,
      head: { mode: "side", x: hx, y: hy, yaw: 19, tilt: hRoll, roll: hRoll, look: [540, 900] },
      ribbon: { drop: 2.1 },
      light: lt, t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => stateB(q - dt, false);
    return o;
  };
  const nl = nell(stateB(s, true));
  const bgScale = lerp(1.35, 1.43, sm(0, dB, sb));
  const cam = { s: lerp(1, 1.03, sm(0, dB, sb)), cx: 540, cy: 960, moves: true };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    const tf = R.at.tvLight.from;
    x.finish.tvLight = { from: [540 + bgScale * (tf[0] - 540), 960 + bgScale * (tf[1] - 900)], a: tvA };
  }
  const allR = R.back + (R.mid ?? "") + (R.tv ?? "") + (R.chairFront ?? "");
  const scene = T(540, 900, bgScale, allR) + n4(nl) + T(540, 900, bgScale, R.light);
  return wrapCam(cam, scene) + eyelids(openU);
}

// ---------------------------------------------------------------- board entry
const SHOTS = {
  12: drawShot12,
  13: (t, x, s, at) => (x.framing === "B" ? drawShot13B(t, x, t - (x.f0 ?? x.t0), x.mark("behind13") - (x.f0 ?? x.t0)) : drawShot13A(t, x, s, at)),
  14: drawShot14,
  15: drawShot15,
};
export const HAS = [12, 13, 14, 15];

export function draw(shot, t, x) {
  const F = SHOTS[shot];
  if (!F) throw new Error(`legend-gr-scene-c: no picture for shot ${shot}`);
  return F(t, x, t - x.t0, (name, i = 0) => x.mark(name, i) - x.t0);
}
