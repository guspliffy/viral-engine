// The Green Ribbon: SHOTS 20-23 (finger under knot, headless rise & hug, tearing threads & tip, reflection in TV glass).
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, light). HAS = [20, 21, 22, 23].
//   x = board kit: s, d, t0, t1, framing, f0, f1, talk(id, t), at(id), voEnd(id), mark(name, i), marks(name), finish.
//   All times come from timing.json through x; no board time or shot length is typed here.
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import * as RM from "./legend-gr-room.mjs";
import * as PR from "./legend-gr-props.mjs";
import { nell } from "./legend-gr-nell.mjs";
import { jack } from "./legend-gr-jackbody.mjs";
import { head as jackHead } from "./legend-gr-jack2.mjs";
import { drawTieAndHead } from "./legend-gr-jack-tie.mjs";

const { clamp, lerp, sm, r1 } = GR;
const r3 = (n) => Math.round(n * 1000) / 1000;
const D2R = Math.PI / 180;

const tvFlicker = (t) => 0.85 + 0.08 * Math.sin(t * 27.3 + 0.4) + 0.05 * Math.sin(t * 59.1 + 1.9) + 0.02 * Math.sin(t * 103.7);
const pendulum = (dt, freq = 1.6, decay = 2.8) => (dt <= 0 ? 0 : Math.exp(-dt * decay) * Math.sin(dt * Math.PI * 2 * freq));
const shake = (s, a, px = 8, len = 0.25) => {
  if (s < a || s > a + len) return [0, 0];
  const q = clamp(1 - (s - a) / len) ** 1.5;
  return [q * px * Math.sin((s - a) * 95 + 1), q * px * 0.8 * Math.cos((s - a) * 81)];
};
const mix2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function unTip(pt, origin, deg) {
  const rad = -deg * D2R, c = Math.cos(rad), sn = Math.sin(rad);
  const dx = pt[0] - origin[0], dy = pt[1] - origin[1];
  return [origin[0] + dx * c - dy * sn, origin[1] + dx * sn + dy * c];
}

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
const T = (cx, cy, s, g, ox = 540, oy = 960, rot = 0) =>
  `<g transform="translate(${r1(ox)} ${r1(oy)}) rotate(${r1(rot)}) scale(${Math.round(s * 10000) / 10000}) translate(${r1(-cx)} ${r1(-cy)})">${g}</g>`;

// Replace dotted chair-back TV rim with one clean 10 px band + soft inner edge (from legend-gr-scene-t.mjs)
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

// CRT white dot drawn 160 px higher inside the TV glass clip so it never sits on Jack's neck
function crtDot(clipD, x, y, a) {
  if (a <= 0.01) return "";
  const idH = GR.uid("dh"), idC = GR.uid("dc");
  const defs = `<defs>`
    + `<radialGradient id="${idH}" cx="50%" cy="50%" r="50%">`
    + `<stop offset="0%" stop-color="#eaf4ff" stop-opacity="${r3(0.85 * a)}"/>`
    + `<stop offset="28%" stop-color="#9ec5f5" stop-opacity="${r3(0.45 * a)}"/>`
    + `<stop offset="100%" stop-color="#4e79c4" stop-opacity="0"/>`
    + `</radialGradient>`
    + `<radialGradient id="${idC}" cx="50%" cy="50%" r="50%">`
    + `<stop offset="0%" stop-color="#ffffff" stop-opacity="${r3(a)}"/>`
    + `<stop offset="55%" stop-color="#e3f0ff" stop-opacity="${r3(0.92 * a)}"/>`
    + `<stop offset="100%" stop-color="#9dc3f2" stop-opacity="0"/>`
    + `</radialGradient>`
    + `</defs>`;
  const glow = `<circle cx="${r1(x)}" cy="${r1(y)}" r="95" fill="url(#${idH})"/>`
    + `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="30" ry="6" fill="#d8ebff" opacity="${r3(0.55 * a)}"/>`
    + `<circle cx="${r1(x)}" cy="${r1(y)}" r="17" fill="url(#${idC})"/>`
    + `<circle cx="${r1(x)}" cy="${r1(y)}" r="7.5" fill="#ffffff" opacity="${r3(a)}"/>`;
  return defs + (clipD ? GR.clip(clipD, glow) : glow);
}

// ---------------------------------------------------------------- SHOT 20: FINGER UNDER THE KNOT
function drawShot20(t, x, s, at) {
  const cr = at("creak20");
  const dur = x.f1 - x.f0;
  const tvA = tvFlicker(t);
  const R = RM.room("fromChairUp", { t });

  const pullU = sm(cr, cr + 0.48, s);
  const lateU = sm(cr + 0.30, cr + 0.98, s); // head reacts 1/3 s after finger pulls
  const breath = 0.5 + 0.5 * Math.sin(s * 3.6 + 0.3);
  const tremor = Math.sin(s * 26) * 2.2 * sm(cr - 0.05, cr + 0.15, s) * (1 - 0.4 * sm(cr + 0.6, dur, s));
  const slipVal = 0.04 * lateU + 0.008 * pendulum(s - (cr + 0.32), 1.4, 3.2);
  const looseVal = 0.3 * pullU;

  // Knot drops as it gives; left hand (pull pose, straight wrist, ring on LEFT hand) hooks right under the green knot
  const knotX = 543 + 10 * pullU;
  const knotY = 1295 + 38 * pullU;
  const handAt = [knotX + 18 + 14 * pullU + tremor, knotY + 8 + 18 * pullU];

  const jState = (q) => {
    const pq = sm(cr, cr + 0.48, q);
    const br = 0.5 + 0.5 * Math.sin(q * 3.6 + 0.3);
    return {
      x: 540, y: 2250 + 8 * pq, k: 560, pose: "stand", mode: "tv",
      yaw: 1 + 1.5 * sm(cr + 0.28, dur, q),
      breath: br,
      lean: 1.4 * pq,
      tie: { on: true, loose: 0.3 * pq, knot: [543 + 10 * pq, 1295 + 38 * pq] },
      handL: { at: [561 + 24 * pq, 1303 + 56 * pq], pose: "pull", dir: -128 },
      light: { from: [1100, 1450], a: tvA },
      t: x.t0 + q,
    };
  };

  const j = drawTieAndHead({
    ...jState(s),
    handL: { at: handAt, pose: "pull", dir: -128 },
    slip: clamp(slipVal, 0, 0.06),
    torn: 0,
    past: (dt) => jState(Math.max(0, s - dt)),
    headOpts: {
      expr: "frightened",
      yaw: 1 + 2.2 * lateU, // strictly > -4 so nose never flips
      pitch: lerp(-6, -3.5, lateU) + 0.6 * breath,
      look: [lerp(-0.18, -0.06, lateU), lerp(0.90, 0.96, pullU)],
      light: -1,
    },
  });

  // Picture tips clockwise 0 -> 3 deg as one piece after creak20; scale >= 1.05 keeps every corner full
  const tipDeg = 3.0 * sm(cr + 0.24, dur - 0.05, s);
  const [shx, shy] = shake(s, cr + 0.05, 4.5, 0.22);
  const cam = {
    s: lerp(1.05, 1.11, sm(0, dur, s)),
    cx: 540, cy: 960,
    tx: shx, ty: shy,
    rot: tipDeg,
    moves: true,
  };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: [1100, 1450], a: tvA * 0.72 };
  }

  return wrapCam(cam, R.back + j.svg + (R.light ?? ""));
}

// ---------------------------------------------------------------- SHOT 21 A: RISE (snatch scissors + headless dress rises)
function drawShot21A(t, x, s, at) {
  const sn = at("snatch21");
  const rs = at("rise21");
  const dur = x.f1 - x.f0;
  const tvA = tvFlicker(t);
  const R = RM.room("chairNear", { t });
  const light = { from: R.at.tvLight?.from ?? [1100, 1300], a: tvA };

  // Nell rises in one slow, eerie, even move from y + 900 to y = 2050; no step, no swing, skirt follows late via past
  const riseDur = Math.max(0.9, dur - rs - 0.08);
  const riseU = (q) => clamp((q - rs) / riseDur);
  const nellState = (q, withPast = false) => {
    const u = riseU(q);
    // Very slight ease only on first/last 6% so it feels unnaturally smooth & steady
    const uEven = lerp(u, sm(0, 1, u), 0.18);
    const o = {
      x: 700, y: 2050 + 960 * (1 - uEven), k: 270, yaw: -6,
      pose: "stand", handL: null, handR: null, head: "off",
      light, t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // Jack settles onto knees (first 0.35 s) and snatches scissors up from bottom edge over 0.46 s (~14 frames)
  const settleU = sm(0, 0.38, s);
  const snatchDur = 0.46;
  const snatchU = sm(sn, sn + snatchDur, s);
  const lifting = s < sn + snatchDur - 0.01;
  const breath = 0.5 + 0.5 * Math.sin(s * 4.4);

  // Target built-in kneel gripR at (380, 1700, k=290) is [390.2, 1360.1]
  const lowGrip = [375, 1625];
  const highGrip = [390.2, 1360.1];
  const handRPos = mix2(lowGrip, highGrip, snatchU);
  // Hand changes pose on the way (open reaching -> grip closing round handles at u=0.18), never on arrival
  const handRPose = snatchU < 0.18 ? "open" : "grip";

  const jBase = {
    x: 380, y: 1700, k: 290, pose: "kneel", mode: "tv",
    grip: true, settle: settleU, breath,
    tie: { on: true, loose: 0.3 },
    light, t,
  };
  const jb = jack(lifting ? { ...jBase, handR: { at: handRPos, pose: handRPose, dir: 145 } } : jBase);

  // Scissors on floor/in hand during snatch; matches kneel built-in scissors seamlessly at snatchU -> 1
  let looseScis = "";
  if (lifting) {
    const scisPos = snatchU < 0.18 ? [lowGrip[0] + 20, lowGrip[1] + 12] : [handRPos[0] + 22, handRPos[1] - 10];
    const scisRot = lerp(14, -8, sm(0.16, 1, snatchU));
    looseScis = PR.scissors({ x: scisPos[0], y: scisPos[1], len: 210, rot: scisRot, open: lerp(0.18, 0.12, snatchU), flip: true, light }).svg;
  }

  // Head follows 1/3 s after body/snatch; yaw stays >= 0 (never crosses -4)
  const headReact = sm(sn + 0.28, sn + 0.72, s);
  const jh = jackHead({
    x: jb.at.headAt[0] + 30,
    y: jb.at.headAt[1],
    k: 290,
    yaw: lerp(1, 5, headReact),
    pitch: lerp(6, -3, headReact) - 1.2 * breath,
    roll: 8 + 1.5 * headReact,
    mode: "tv", expr: "frightened",
    look: [lerp(0.06, 0.02, headReact), lerp(0.84, 0.48, headReact)],
    light: -1,
  });

  // Room stays tipped 3 deg (continuous from Shot 20), slow push 1.05 -> 1.11
  const cam = {
    s: lerp(1.05, 1.11, sm(0, dur, s)),
    cx: 540, cy: 1020,
    rot: 3.0,
    moves: true,
  };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: R.at.tvLight.from, a: tvA };
  }

  const roomLayers = R.back + cleanChairWingRim(R.mid, tvA) + (R.tv ?? "") + (R.chairFront ?? "");
  const scene = roomLayers + nl.back + nl.front + nl.hands + jb.back + jb.front + jh.back + jh.front + looseScis + jb.hands + (R.light ?? "");
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 21 B: HUG (k7-body — arms round, fists on wrists, press down 60 px, scream)
function drawShot21B(t, x, s, at) {
  const hg = at("hug21");
  const sc = at("scream21");
  const dur = x.f1 - x.f0;
  const tvA = tvFlicker(t);
  const R = RM.room("chairNear", { t });
  const light = { from: R.at.tvLight?.from ?? [1100, 1300], a: tvA };

  // Room tips clockwise 3 -> 14 deg across the framing as one rigid piece
  const tipDeg = lerp(3, 14, sm(0, hg + 0.62, s));

  // 1) Her arms come round from both sides (0 -> hg + 0.34, ~13 frames)
  const armU = sm(0, hg + 0.34, s);
  // 2) After fists close round his wrists, his hands & body press down 60 px (hg + 0.34 -> hg + 0.84, ~15 frames)
  const pressU = sm(hg + 0.34, hg + 0.84, s);
  // 3) Scream & tremble
  const scrU = sm(sc, sc + 0.22, s);
  const headLate = sm(hg + 0.30, hg + 0.86, s);
  const tremor = Math.sin(s * 54) * 3.2 * sm(sc, sc + 0.14, s);
  const breath = 0.5 + 0.5 * Math.sin(s * 5.8);

  // Jack in k7-body kneel pose with grip: true (built-in scissors); pressed down 60 px smoothly via y + slump
  const jY = 1404 + 44 * pressU;
  const jb = jack({
    x: 350 + tremor * 0.45,
    y: jY,
    k: 285,
    pose: "kneel", mode: "tv",
    grip: true,
    slump: 0.85 * pressU,
    breath,
    tie: { on: true, loose: 0.3 },
    light, t,
  });

  // Head reacts 1/3 s after body; frightened -> screaming; yaw stays ~12 (strictly > -4)
  const jh = jackHead({
    x: jb.at.headAt[0] + 34 + tremor * 0.7,
    y: jb.at.headAt[1] + 4 + 4 * pressU,
    k: 285,
    yaw: 12,
    pitch: lerp(-6, -14, headLate),
    roll: lerp(8, 4, headLate) + 1.5 * Math.sin(s * 34) * scrU,
    mode: "tv",
    expr: scrU <= 0.01 ? "frightened" : scrU >= 0.99 ? "screaming" : { from: "frightened", to: "screaming", u: scrU },
    look: [0.1, lerp(0.2, -0.25, headLate)],
    light: -1,
  });

  // Lock Nell's fists squarely onto Jack's actual WRISTS (inverse-rotated by roomTip=14 around Nell's origin)
  const nellOrigin = [400, 1935];
  const wristRTarget = [jb.at.wristR[0] - 24, jb.at.wristR[1] + 22];
  const wristLTarget = [jb.at.wristL[0] + 6, jb.at.wristL[1] + 28];
  const nellState = (q, withPast = false) => {
    const aQ = sm(0, hg + 0.34, q);
    const pQ = sm(hg + 0.34, hg + 0.84, q);
    // Approximate wrists at time q for past follow-through
    const dyQ = 60 * (pQ - pressU);
    const rStart = [wristRTarget[0] - 145, wristRTarget[1] - 18 + dyQ];
    const lStart = [wristLTarget[0] + 145, wristLTarget[1] - 22 + dyQ];
    const rNow = mix2(rStart, [wristRTarget[0], wristRTarget[1] + dyQ], aQ);
    const lNow = mix2(lStart, [wristLTarget[0], wristLTarget[1] + dyQ], aQ);
    // Change pose on the way (aQ = 0.45), not on arrival
    const hPose = aQ < 0.45 ? "open" : "grip";
    const o = {
      x: nellOrigin[0], y: nellOrigin[1] + 12 * pQ, k: 300, yaw: 8,
      pose: "hug", roomTip: 14,
      lean: 3.5 * pQ,
      handR: { at: unTip(rNow, nellOrigin, 14), pose: hPose, dir: 150 },
      handL: { at: unTip(lNow, nellOrigin, 14), pose: hPose, dir: 200 },
      head: "off", light, t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  const [shx, shy] = shake(s, hg + 0.32, 7.5, 0.25);
  // Outer cam rotates the already-14-deg staged k7 group by (tipDeg - 14) so whole picture tips smoothly 3 -> 14 deg as ONE piece
  const cam = {
    s: lerp(1.02, 1.07, sm(0, dur, s)),
    cx: 500, cy: 980,
    tx: shx, ty: shy,
    rot: tipDeg - 14,
    moves: true,
  };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: R.at.tvLight.from, a: tvA };
  }

  const roomLayers = R.back + cleanChairWingRim(R.mid, tvA) + (R.tv ?? "") + (R.chairFront ?? "");
  const staged = T(540, 960, 1.15, roomLayers, 540, 960, 14)
    + nl.back + nl.front + jb.back + jb.front + jh.back + jh.front + jb.hands + nl.hands
    + T(540, 960, 1.15, R.light ?? "", 540, 960, 14);
  return wrapCam(cam, staged);
}

// ---------------------------------------------------------------- SHOT 22 A: THREADS (macro green silk tearing, his fist + her white hand lower-left)
function drawShot22A(t, x, s, at) {
  const tears = x.marks("tear22").map((m) => m - x.f0);
  const t0 = tears[0] ?? 0.10, t1 = tears[1] ?? 0.45, t2 = tears[2] ?? 0.80, t3 = tears[3] ?? 1.10;
  const dur = x.f1 - x.f0;
  const tvA = tvFlicker(t);
  const light = { from: [1100, 1300], a: tvA };

  // Four distinct thread-snapping beats driven strictly by tear22 marks (0 -> 0.62)
  const torn = 0.04
    + 0.13 * sm(t0, t0 + 0.18, s)
    + 0.15 * sm(t1, t1 + 0.18, s)
    + 0.15 * sm(t2, t2 + 0.18, s)
    + 0.15 * sm(t3, t3 + 0.22, s);

  // Sum micro-shakes on each tearing thread
  let shx = 0, shy = 0;
  for (const tm of [t0, t1, t2, t3]) {
    const [dx, dy] = shake(s, tm, 5.5, 0.18);
    shx += dx; shy += dy;
  }

  // PR.threads is a 900 x 620 box with rounded corners & outline: enlarge 3.48x so EVERY edge lies well outside 1080 x 1920
  const th = PR.threads({ x: 540, y: 960, w: 900, torn, t });
  const threadsBig = `<g transform="translate(${r1(555 + 14 * torn)} 945) scale(3.48) translate(-455 -960)">${th.svg}</g>`;

  // Left edge: ONLY Jack's right forearm & fist (kneel, grip: true) holding the left end of the blade,
  // and Nell's white right hand ("grip") clamped on his right wrist — center & right tearing silk stay 100% clear
  const strain = 14 * sm(t0, t3 + 0.2, s) + 3.0 * Math.sin(s * 42) * sm(t0, t0 + 0.1, s);
  const jb = jack({
    x: 160 + strain,
    y: 1520,
    k: 450,
    pose: "kneel", mode: "tv",
    grip: true,
    light, t,
  });
  const wristR22 = [jb.at.wristR[0] - 24, jb.at.wristR[1] + 22];
  // Nell far off-left so ONLY her white right forearm & gripping fist enter from the left edge onto his wrist
  const nellOrigin = [-340, 2000];
  const nlOpts = (q) => ({
    x: nellOrigin[0], y: nellOrigin[1], k: 440, yaw: 12,
    pose: "hug", roomTip: 14,
    handR: { at: unTip(wristR22, nellOrigin, 14), pose: "grip", dir: 150 },
    handL: null,
    head: "off", light, t: q,
  });
  const nl = nell({ ...nlOpts(t), past: (dt) => nlOpts(Math.max(x.t0, t - dt)) });

  // Subtle TV light shimmer over the silk
  const lid = GR.uid("tl22");
  const tvWash = `<defs><radialGradient id="${lid}" cx="88%" cy="72%" r="75%">`
    + `<stop offset="0%" stop-color="#8eb8f0" stop-opacity="${r3(0.20 * tvA)}"/>`
    + `<stop offset="100%" stop-color="#1b2a4d" stop-opacity="0"/>`
    + `</radialGradient></defs><rect x="-260" y="-260" width="1600" height="2440" fill="url(#${lid})" style="mix-blend-mode:screen"/>`;

  const cam = {
    s: lerp(1.00, 1.07, sm(0, dur, s)),
    cx: 580, cy: 940,
    tx: shx, ty: shy,
    rot: lerp(2.5, 4.0, sm(t0, dur, s)),
    moves: true,
  };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: [1100, 1300], a: tvA * 0.8 };
  }

  // Isolate Jack's right forearm & right fist on the left edge (never covering the tearing threads with torso/neck/second tie)
  const rightSleeveOnly = GR.clip("M-180,1010 L215,990 L215,1520 L-180,1520 Z", jb.front);
  const rightFistOnly = GR.clip("M-120,800 L285,800 L285,1260 L-120,1260 Z", jb.hands);
  const handsLayer = rightSleeveOnly + rightFistOnly + nl.hands;
  return wrapCam(cam, threadsBig + handsLayer + tvWash);
}

// ---------------------------------------------------------------- SHOT 22 B: TIP (whole room turns clockwise 3 -> 14 in 0.7 s, scissors slide, TV darkens, head slips)
function drawShot22B(t, x, s, at) {
  const tp = at("tip22");
  const dur = x.f1 - x.f0;
  const tvRaw = tvFlicker(t);

  // TV goes dark except the white dot near the end of 22 B
  const darkU = sm(tp + 0.40, tp + 0.76, s);
  const dotU = sm(tp + 0.60, tp + 0.86, s);
  const tvA = lerp(tvRaw, 0.22, darkU);
  const light = { from: [1100, 1300], a: tvA };

  const R = RM.room("whole", { t, snow: 1 - darkU, dot: dotU });

  // Whole-picture tip 3 -> 14 deg in 0.7 s at tip22 with a small swing past (~15.3 deg) and back to 14 deg
  const tipU = clamp((s - tp) / 0.7);
  const overSwing = 1.45 * Math.sin(clamp((s - (tp + 0.48)) / 0.42) * Math.PI) * (s > tp + 0.48 && s < tp + 0.92 ? 1 : 0);
  const tipDeg = 3 + 11 * sm(0, 1, tipU) + overSwing;

  // Jack's head slips to his left ~1/3 s after tip starts; tie is torn 0.6
  const slipU = sm(tp + 0.26, dur - 0.04, s);
  const slipVal = lerp(0.08, 0.68, slipU);
  const tremor = Math.sin(s * 42) * 2.5 * (1 - 0.5 * slipU);

  const j = drawTieAndHead({
    x: 350 + tremor * 0.4,
    y: 1404,
    k: 285,
    pose: "kneel", mode: "tv",
    slip: slipVal,
    torn: 0.6,
    slump: 0.45 + 0.35 * slipU,
    light, t,
    headOpts: {
      yaw: 12,
      pitch: -14,
      expr: "screaming",
      light: -1,
    },
  });

  // Nell behind him, wrists locked squarely onto Jack's actual wrists, skirt follows late via past
  const nellOrigin = [400, 1935];
  const wristR = [j.at.wristR[0] - 24, j.at.wristR[1] + 22];
  const wristL = [j.at.wristL[0] + 6, j.at.wristL[1] + 28];
  const nellState = (q, withPast = false) => {
    const qTip = 3 + 11 * sm(0, 1, clamp((q - tp) / 0.7));
    const o = {
      x: nellOrigin[0] + 6 * ((qTip - 14) / 11),
      y: nellOrigin[1],
      k: 300, yaw: 8,
      pose: "hug", roomTip: 14,
      lean: 2.5 * sm(tp, tp + 0.7, q),
      handR: { at: unTip(wristR, nellOrigin, 14), pose: "grip", dir: 150 },
      handL: { at: unTip(wristL, nellOrigin, 14), pose: "grip", dir: 200 },
      head: "off", light, t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // Dropped scissors fall to carpet at tip22 and slide away down-right along the slanting floor
  const dropU = sm(tp, tp + 0.26, s);
  const slideU = clamp((s - (tp + 0.22)) / 0.72) ** 1.6;
  const scisX = lerp(448, 535, dropU) + 640 * slideU;
  const scisY = lerp(1056, 1510, dropU) + 340 * slideU;
  const scisRot = lerp(-16, 26, dropU) + 42 * slideU;
  const scisSvg = PR.scissors({ x: scisX, y: scisY, len: 195, rot: scisRot, open: 0.18, flip: true, light }).svg;

  const [shx, shy] = shake(s, tp + 0.02, 6.5, 0.24);
  const cam = {
    s: lerp(1.03, 1.07, sm(0, dur, s)),
    cx: 540, cy: 960,
    tx: shx, ty: shy,
    rot: tipDeg - 14,
    moves: true,
  };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: R.at.tvLight?.from ?? [1100, 1300], a: tvA };
  }

  const roomLayers = R.back + (R.mid ?? "") + (R.tv ?? "") + (R.chairFront ?? "");
  // Keep Nell's hands cleanly above Jack (using j.svg + nl.hands)
  const people = nl.back + nl.front + j.svg + nl.hands;
  const staged = T(540, 960, 1.15, roomLayers, 540, 960, 14)
    + T(400, 1300, 0.8, people, 480, 1240)
    + scisSvg
    + T(540, 960, 1.15, R.light ?? "", 540, 960, 14);
  return wrapCam(cam, staged);
}

// ---------------------------------------------------------------- SHOT 23 A: GLASS (dark TV tipped 14, dot 160 px higher, head on shoulder, speaks L17)
function drawShot23A(t, x, s) {
  const dur = x.f1 - x.f0;
  const talkVal = x.talk("L17", t);
  const breath = 0.5 + 0.5 * Math.sin(s * 3.1);
  const shiver = Math.sin(s * 17) * 1.6;

  // Smaller than staging (k=250 at x=345, y=1480) so BOTH eyes lie comfortably inside the TV glass (x: 109..753)
  // Left hand holds torn knot (pull pose, straight wrist, ring on LEFT hand)
  const knotAt = [334 + shiver * 0.5, 1072 + 2.5 * breath];
  const j = drawTieAndHead({
    x: 345, y: 1480, k: 250,
    pose: "stand", mode: "tv",
    slip: 1,
    torn: 0.6,
    breath,
    handL: { at: knotAt, pose: "pull", dir: -145 },
    t,
    headOpts: {
      expr: "frightened",
      yaw: 2, // strictly > -4
      pitch: -4 + 1.5 * talkVal,
      talk: talkVal,
      look: [-0.08, 0.08],
      light: -1,
    },
  });

  // Pass dot: 0 to tvGlass and draw crisp white dot 160 px higher ([431, 768]) so it never lies on his neck
  const R = RM.room("tvGlass", { t, snow: 0, dot: 0, reflection: `<g opacity="0.82">${j.svg}</g>` });
  const dotPt = R.at.tv?.dot ?? [431.1, 928.4];
  const dotSvg = crtDot(R.at.tv?.clipD, dotPt[0], dotPt[1] - 160, 0.96 + 0.04 * Math.sin(t * 38));

  // Slow push 1.12 -> 1.15, tipped 14 deg clockwise (ends at exact start state of 23 B)
  const cam = {
    s: lerp(1.12, 1.15, sm(0, dur, s)),
    cx: 540, cy: 960,
    rot: 14,
    moves: true,
  };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: [dotPt[0], dotPt[1] - 160], a: 0.28, r: 420 };
  }

  const roomLayers = R.back + (R.mid ?? "") + (R.tv ?? "") + dotSvg + (R.chairFront ?? "") + (R.light ?? "");
  return wrapCam(cam, roomLayers);
}

// ---------------------------------------------------------------- SHOT 23 B: STRAIGHT (two hands set head upright, levels to 0, snow 45%, Nell sinks)
function drawShot23B(t, x, s, at) {
  const st = at("straight23");
  const cl = at("click23");
  const kn = at("kneel23");
  const dur = x.f1 - x.f0;
  const tvRaw = tvFlicker(t);

  // Seamless continuation from 23 A: starts at slip=1, tip=14, k=250, x=345, y=1480
  // 1) Hands lift to both sides of slipped head (0 -> st + 0.14 = 0.29 s, ~9 frames)
  const liftU = sm(0, st + 0.14, s);
  // 2) Hands set head upright & picture levels 14 -> 0 (st -> cl = 0.40 s, 12 frames)
  const setU = sm(st, cl, s);
  // 3) After click23, LEFT hand returns to torn knot & pulls tight (slides slightly back), RIGHT hand lowers (>= 10 frames)
  const downU = sm(cl + 0.04, cl + 0.42, s);
  const pullTight = sm(cl + 0.40, cl + 0.66, s) - 0.55 * sm(cl + 0.68, cl + 1.05, s);

  const slipVal = clamp(1 - setU + 0.04 * pendulum(s - cl, 2.2, 5.5), 0, 1);
  const tipDeg = lerp(14, 0, setU);
  const camS = lerp(1.15, 1.02, setU) + 0.03 * sm(cl, dur, s);

  // Jack position eases slightly so both eyes & Nell behind him sit comfortably inside the glass
  const jx = lerp(345, 368, setU);
  const jy = lerp(1480, 1495, setU);
  const jk = lerp(250, 268, setU);
  const breath = 0.5 + 0.5 * Math.sin(s * 3.5);

  // Approximate head center during slip -> upright so both hands cradle cheeks/temples smoothly
  const hCx = jx + 0.58 * jk * slipVal;
  const hCy = jy - lerp(2.58, 1.98, slipVal) * jk;

  // Left hand: knot (matches 23 A end) -> left jaw/cheek -> back onto torn knot (stays on knot at end, ring visible!)
  const lStart = [334, 1072];
  const lHead = [hCx + 0.30 * jk, hCy + 0.28 * jk];
  const lKnot = [jx + 6, jy - 1.66 * jk - 18 * pullTight];
  const handLPos = s < cl + 0.04 ? mix2(lStart, lHead, liftU) : mix2(lHead, lKnot, downU);
  // Change pose on the way (not on arrival): pull -> open on jaw -> pull on knot
  const handLPose = s < cl + 0.04 ? (liftU < 0.45 ? "pull" : "open") : (downU < 0.45 ? "open" : "pull");

  // Right hand: starts low below glass rim (matches natural resting arm of 23 A, zero pop!) -> right jaw/cheek -> lowers smoothly
  const rStart = [jx - 0.42 * jk, 1445];
  const rHead = [hCx - 0.30 * jk, hCy + 0.28 * jk];
  const rRest = [jx - 0.46 * jk, jy - 0.85 * jk];
  const handRPos = s < cl + 0.04 ? mix2(rStart, rHead, liftU) : mix2(rHead, rRest, downU);
  const handRPose = s < cl + 0.04 ? (liftU < 0.45 ? "limp" : "open") : (downU < 0.5 ? "open" : "limp");

  const j = drawTieAndHead({
    x: jx, y: jy, k: jk,
    pose: "stand", mode: "tv",
    slip: slipVal,
    torn: 0.6,
    breath,
    tie: { on: true, loose: 0.25 - 0.15 * pullTight },
    handL: { at: handLPos, pose: handLPose, dir: -145 },
    handR: { at: handRPos, pose: handRPose, dir: 145 },
    t,
    headOpts: {
      expr: "frightened",
      yaw: lerp(2, 1, setU), // strictly > -4
      pitch: lerp(-4, -1, setU),
      look: [lerp(-0.08, 0.18, sm(kn, dur, s)), 0.02], // eyes glance right toward her sinking behind him
      light: -1,
    },
  });

  // Snow returns at click23 (capped at 45% so reflection stays clearly readable); dot fades out at click23
  const snowU = sm(cl, cl + 0.32, s);
  const snowVal = 0.45 * snowU;
  const dotVal = 1 - sm(cl - 0.04, cl + 0.16, s);
  const tvA = lerp(0.28, tvRaw, snowU);

  // Nell stands behind him in the right half of the glass; sink passed from s=0 onward (0 -> 1 at kneel23)
  const sinkAt = (q) => sm(kn, Math.max(kn + 0.5, dur - 0.12), q);
  const nellLight = { from: [320, 1000], a: tvA };
  const nellState = (q, withPast = false) => {
    const o = {
      x: 590, y: 1410, k: 175, yaw: -8,
      pose: "stand", sink: sinkAt(q),
      handL: null, handR: null, head: "off",
      light: nellLight, t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));
  const nellOp = lerp(0.16, 0.96, snowU);

  const reflInner = `<g opacity="${r3(nellOp)}">${nl.back}${nl.front}${nl.hands}</g>${j.svg}`;
  const refl = `<g opacity="${r3(lerp(0.82, 0.98, snowU))}">${reflInner}</g>`;

  const R = RM.room("tvGlass", { t, snow: snowVal, dot: 0, reflection: refl });
  const dotPt = R.at.tv?.dot ?? [431.1, 928.4];
  const dotSvg = crtDot(R.at.tv?.clipD, dotPt[0], dotPt[1] - 160, dotVal);
  // Subtle crisp glass-reflection reinforcement above snow so Jack & sinking Nell stay unmistakably readable at 45% snow
  const crispRefl = snowU > 0.05 && R.at.tv?.clipD
    ? GR.clip(R.at.tv.clipD, `<g opacity="${r3(0.46 * snowU)}">${reflInner}</g>`)
    : "";

  const [shx, shy] = shake(s, cl, 6.5, 0.20);
  const cam = {
    s: camS,
    cx: 540, cy: 960,
    tx: shx, ty: shy,
    rot: tipDeg,
    moves: true,
  };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: R.at.tv?.light ?? [328, 1004], a: tvA * 0.85 };
  }

  const roomLayers = R.back + (R.mid ?? "") + (R.tv ?? "") + crispRefl + dotSvg + (R.chairFront ?? "") + (R.light ?? "");
  return wrapCam(cam, roomLayers);
}

// ---------------------------------------------------------------- board entry
export const HAS = [20, 21, 22, 23];

export function draw(shot, t, x) {
  const f0 = x.f0 ?? x.t0;
  const f1 = x.f1 ?? x.t1;
  const kit = { ...x, f0, f1 };
  const s = t - f0;
  const at = (name, i = 0) => x.mark(name, i) - f0;
  if (shot === 20) return drawShot20(t, kit, s, at);
  if (shot === 21) return x.framing === "B" ? drawShot21B(t, kit, s, at) : drawShot21A(t, kit, s, at);
  if (shot === 22) return x.framing === "B" ? drawShot22B(t, kit, s, at) : drawShot22A(t, kit, s, at);
  if (shot === 23) return x.framing === "B" ? drawShot23B(t, kit, s, at) : drawShot23A(t, kit, s, at);
  throw new Error(`legend-gr-scene-e: no picture for shot ${shot}`);
}
