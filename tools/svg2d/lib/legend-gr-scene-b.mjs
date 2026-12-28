// The Green Ribbon: SHOTS 6, 7, 8 (mirror & kiss on knot, dinner table & finger tipping the room, lunge & strangle).
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, light). HAS = [6, 7, 8].
//   x = board kit: s, d, t0, t1, framing, f0, f1, talk(id, t), word(id, n), at(id), voEnd(id), mark(name, i), marks(name), finish.
//   All times come from timing.json through x; no board time or shot length is typed here.
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import * as RM from "./legend-gr-room.mjs";
import * as DN from "./legend-gr-set-dinner.mjs";
import { nell, nellHead } from "./legend-gr-nell.mjs";
import { jack } from "./legend-gr-jackbody.mjs";
import { head as jackHead } from "./legend-gr-jack2.mjs";
import { drawTieAndHead } from "./legend-gr-jack-tie.mjs";

const { clamp, lerp, sm, r1 } = GR;
const D2R = Math.PI / 180;
const seg = (s, a, b) => sm(a, b, s);
const snap = (s, a, b) => 1 - (1 - clamp((s - a) / Math.max(1e-4, b - a))) ** 3;
const pulse = (s, a, len, up = 0.06) => (s < a ? 0 : clamp((s - a) / up) * Math.exp((-Math.max(0, s - a - up) / len) * 3));
const pendulum = (dt, freq = 1.65, decay = 2.75) => (dt <= 0 ? 0 : Math.exp(-dt * decay) * Math.sin(dt * Math.PI * 2 * freq));
const shake = (s, a, px = 8, len = 0.25) => {
  if (s < a || s > a + len) return [0, 0];
  const q = clamp(1 - (s - a) / len) ** 1.5;
  return [q * px * Math.sin((s - a) * 95 + 1), q * px * 0.8 * Math.cos((s - a) * 81)];
};
const lampFlick = (t) => 1 + 0.03 * (0.6 * Math.sin(t * 17.3) + 0.4 * Math.sin(t * 31.7 + 1.1));
const n4 = (n) => n.back + n.front + n.head + n.hands;

function camTransform({ s = 1, cx = 540, cy = 960, tx = 0, ty = 0, rot = 0 } = {}) {
  const p = [];
  if (Math.abs(tx) > 0.05 || Math.abs(ty) > 0.05) p.push(`translate(${r1(tx)} ${r1(ty)})`);
  if (Math.abs(rot) > 0.005) p.push(`rotate(${r1(rot)} ${r1(cx)} ${r1(cy)})`);
  if (Math.abs(s - 1) > 0.0005) p.push(`translate(${r1(cx)} ${r1(cy)}) scale(${Math.round(s * 10000) / 10000}) translate(${r1(-cx)} ${r1(-cy)})`);
  return p.join(" ");
}
const wrapCam = (cam, inner) => {
  const tr = camTransform(cam);
  return tr ? `<g transform="${tr}">${inner}</g>` : inner;
};
const T = (cx, cy, s, g, ox = 540, oy = 960, r = 0) =>
  `<g transform="translate(${r1(ox)} ${r1(oy)}) rotate(${r1(r)}) scale(${Math.round(s * 10000) / 10000}) translate(${r1(-cx)} ${r1(-cy)})">${g}</g>`;

function remapIds(svg, tag) {
  const local = new Set([...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  if (!local.size) return svg;
  const u = GR.uid(tag);
  return svg
    .replace(/\bid="([^"]+)"/g, (m, id) => (local.has(id) ? `id="${id}${u}"` : m))
    .replace(/url\(#([^)]+)\)/g, (m, id) => (local.has(id) ? `url(#${id}${u})` : m))
    .replace(/href="#([^"]+)"/g, (m, id) => (local.has(id) ? `href="#${id}${u}"` : m));
}

function jackAll(o, h = {}) {
  const b = jack({ mode: "morning", ...o });
  const H = jackHead({
    x: b.at.headAt[0] + (h.dx ?? 0),
    y: b.at.headAt[1] + (h.dy ?? 0),
    k: o.k,
    mode: o.mode ?? "morning",
    light: -1,
    ...h,
  });
  return { b, H, svg: b.back + b.front + H.back + H.front + b.hands };
}

function setFinish(x, cam) {
  if (!x.finish) return;
  x.finish.cam = cam;
  x.finish.tv = [];
  x.finish.tvFrame = [];
  x.finish.tvLight = null;
}

// ---------------------------------------------------------------- SHOT 6A: MIRROR (morning, both knots on one height)
function draw6A(t, x, s) {
  const d = Math.max(0.2, x.f1 - x.f0);
  const lt = { from: [200, 900], a: 0.6 };
  const l05Start = Math.max(0.05, (x.at("L05") ?? x.f0 + 0.3) - x.f0);
  const l05End = Math.max(l05Start + 0.3, (x.voEnd("L05") ?? x.f0 + 1.05) - x.f0);

  // Subtle tug at his collar on L05; body leads, head follows 0.33 s late
  const tugAt = (q) => seg(q, l05Start - 0.14, l05Start + 0.22) * (1 - 0.35 * seg(q, l05End - 0.1, d));
  const breathAt = (q) => 0.5 - 0.5 * Math.cos((q * Math.PI * 2) / 2.2);

  const nellState = (q, withPast = false) => {
    const br = breathAt(q);
    const late = tugAt(Math.max(0, q - 0.33));
    const o = {
      x: 408 + 2 * br,
      y: 2428, // raised 32 px from staging so both green knots sit on the exact same height in the glass
      k: 240,
      yaw: 6 + 1.5 * tugAt(q),
      pose: "stand",
      lean: 1.2 * tugAt(q) + 0.6 * br,
      handL: null,
      handR: null,
      head: {
        mode: "on",
        yaw: 5 + 3.5 * late,
        tilt: 3 + 2.5 * late + 0.8 * Math.sin(q * 2.1),
        face: "tender",
        look: [705, 815],
      },
      light: lt,
      t: x.f0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  const tug = tugAt(s);
  const tugHead = tugAt(Math.max(0, s - 0.33));
  const brJ = breathAt(s + 0.4);
  const jackState = (q) => {
    const tg = tugAt(q), bq = breathAt(q + 0.4);
    return {
      x: 712,
      y: 1584, // lowered 24 px so his knot meets her bow on one horizontal line
      k: 270,
      mode: "morning",
      pose: "stand",
      yaw: -6 + 1.8 * tg,
      breath: bq,
      tie: { on: true, loose: 0.06 * tg },
      handR: { at: [676 - 12 * tg, 1086 + 10 * tg - 3 * bq], pose: "collar" },
      light: lt,
      t: x.f0 + q,
    };
  };
  const j = jackAll(
    { ...jackState(s), past: (dt) => jackState(Math.max(0, s - dt)) },
    {
      expr: { name: "warm", ms: lerp(0.45, -0.12, tug), kn: 0.22 * tug, bi: lerp(0.024, 0.034, tug) },
      yaw: -16 + 4 * tugHead,
      pitch: -2 + 3 * tugHead,
      roll: -1.5 * tugHead,
      look: [0.02, 0.06],
      talk: x.talk("L05", t),
    }
  );

  const R = RM.room("mirrorNear", { t, reflection: j.svg + n4(nl) });
  const cam = { s: lerp(1, 1.04, sm(0, d, s)), cx: 540, cy: 1020, moves: true };
  setFinish(x, cam);
  return wrapCam(cam, R.back + (R.light ?? ""));
}

// ---------------------------------------------------------------- SHOT 6B: KNOT (hands push knot up 30 px, head descends, lips ON knot)
function draw6B(t, x, s, at) {
  const d = Math.max(0.5, x.f1 - x.f0);
  const pAt = at("push6");
  const kAt = at("kiss6");
  const lt = { from: [200, 900], a: 0.6 };

  // Push knot up 30 px on push6 (over ~0.30 s, >= 9 frames); hold briefly then settle 6 px
  const pushU = seg(s, pAt - 0.1, pAt + 0.22) * (1 - 0.15 * seg(s, pAt + 0.45, kAt));
  const chinJump = snap(s, pAt - 0.04, pAt + 0.34);
  const br = 0.5 - 0.5 * Math.cos((s * Math.PI * 2) / 2.4);

  // Jack close-up using drawTieAndHead so tie layer is cleanly separable for knot-over-chin draw (no head detachment!)
  const jY = 2580 - 30 * pushU - 4 * br;
  const j = drawTieAndHead({
    x: 540,
    y: jY,
    k: 900,
    mode: "morning",
    pose: "stand",
    yaw: 0,
    breath: br,
    tie: { on: true, pull: 0.65 * pushU },
    expr: { name: "warm", ms: lerp(-0.08, -0.28, pushU), open: lerp(0.8, 1.08, pushU) },
    headOpts: {
      yaw: 2,
      pitch: lerp(-8, -30, chinJump),
      look: [0, lerp(0.75, 0.15, chinJump)],
    },
    light: lt,
    t,
  });
  const kx = j.at.knot[0], ky = j.at.knot[1];

  // Fade Jack's head cleanly as Nell's head descends over his neck/chin so his beard never pokes behind her hair
  const jHeadFade = 1 - seg(s, pAt + 0.42, pAt + 0.72);
  const jHeadLayer = jHeadFade > 0.01 ? `<g opacity="${r1(jHeadFade)}">${j.head}</g>` : "";

  // Nell's two hands (with forearms from bottom edge, neck hole off-screen below y=1920): grip knot, push up 30 px on push6, then lower clear as her head descends
  const nellHandsState = (q, withPast = false) => {
    const pq = seg(q, pAt - 0.1, pAt + 0.22) * (1 - 0.12 * seg(q, pAt + 0.45, kAt));
    const dq = seg(q, pAt + 0.34, kAt - 0.04);
    const bq = 0.5 - 0.5 * Math.cos((q * Math.PI * 2) / 2.4);
    const kqY = 868 - 30 * pq - 3 * bq;
    const spread = lerp(74, 60, pq) + 195 * dq;
    const hy = kqY + 8 + 790 * dq;
    const o = {
      x: 540,
      y: 5840,
      k: 680,
      yaw: 0,
      pose: "stand",
      head: "off",
      handR: { at: [kx - spread, hy], pose: "pull" },
      handL: { at: [kx + spread, hy], pose: "pull" },
      light: lt,
      t: x.f0 + q,
    };
    if (withPast) o.past = (dt) => nellHandsState(Math.max(0, q - dt), false);
    return o;
  };
  const nHands = nell(nellHandsState(s, true));

  // Nell's head descends during the L06 pause so her mouth clears the caption before "Never." and lands lips ON the green knot at kiss6
  const neverAt = Math.max(pAt + 0.55, (x.word("L06", "Never.") ?? x.f0 + kAt - 0.35) - x.f0);
  const kissY = ky - 168;
  const headState = (q) => {
    const uFast = seg(q, pAt + 0.38, neverAt - 0.02);
    const uKiss = seg(q, neverAt - 0.02, kAt);
    const settle = pendulum(q - kAt, 1.3, 4.2);
    const hy = lerp(-470, kissY - 135, uFast) + lerp(0, 135, uKiss) + 4 * settle + 2.5 * Math.sin(q * 2.1) * uKiss;
    const hx = lerp(550, 558, uKiss) + 2 * Math.sin(q * 1.6);
    return {
      x: hx,
      y: hy,
      k: 640,
      yaw: lerp(4, 0, uKiss),
      pitch: lerp(20, 30, uKiss),
      tilt: lerp(-3, -10, uKiss) + 1.4 * settle,
      look: [560, -600],
      face: { from: "tender", to: "plead", mouth: 0.48, eyes: 0.25 },
      talk: x.talk("L06", x.f0 + q) * (1 - seg(q, kAt - 0.08, kAt)),
      ribbon: "none",
      light: lt,
      t: x.f0 + q,
    };
  };
  const hNow = headState(s);
  const h = nellHead({ ...hNow, past: (dt) => headState(Math.max(0, s - dt)) });

  // Draw the green knot once more over her chin right below her lower lip so her lips sit ON TOP of the knot
  const knotFade = seg(s, kAt - 0.26, kAt - 0.02);
  let knotOverChin = "";
  if (knotFade > 0.01) {
    const clipD = `M${r1(kx - 102)},${r1(ky - 16)}Q${r1(kx)},${r1(ky - 28)} ${r1(kx + 102)},${r1(ky - 16)}V${r1(ky + 290)}H${r1(kx - 102)}Z`;
    const tieCopy = remapIds(j.tie, "k6");
    knotOverChin = `<g opacity="${r1(knotFade)}">${GR.clip(clipD, tieCopy)}</g>`;
  }

  const R = RM.room("mirrorNear", { t });
  const pushBump = -24 * pulse(s, pAt, 0.34, 0.06);
  const cam = { s: lerp(1, 1.05, sm(0, d, s)), cx: 550, cy: 740, ty: pushBump, moves: true };
  setFinish(x, cam);

  const scene = T(200, 900, 1.6, R.back)
    + j.shirt + j.collarBehind + j.opening + j.tie + j.collarFront + jHeadLayer + j.handsSvg
    + nHands.front + nHands.hands
    + h.back + h.front + knotOverChin;
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 7A: TABLE (dinner across, she turns to window, he looks down at knot)
function draw7A(t, x, s) {
  const d = Math.max(0.2, x.f1 - x.f0);
  const flick = lampFlick(t);
  const D = DN.dinner("across", { t });
  const lt = { from: D.at.bulb, a: 0.85 * flick };
  const br = 0.5 - 0.5 * Math.cos((s * Math.PI * 2) / 2.6);

  // Nell opposite (right chair): body settles first, head turns to window yaw 38 a third of a second later
  const turnBody = (q) => seg(q, 0.02, 0.62);
  const turnHead = (q) => seg(Math.max(0, q - 0.33), 0.0, 0.62);
  const nellState = (q, withPast = false) => {
    const tb = turnBody(q), th = turnHead(q);
    const bq = 0.5 - 0.5 * Math.cos((q * Math.PI * 2) / 2.6);
    const o = {
      x: 808 + 5 * tb,
      y: 1968,
      k: 202,
      yaw: lerp(-24, -14, tb),
      pose: "stand",
      lean: -1.5 * tb + 0.7 * bq,
      handL: null,
      handR: null,
      head: {
        mode: "on",
        yaw: lerp(16, 38, th),
        pitch: lerp(3, 6, th),
        tilt: lerp(-2, 3, th),
        face: "tired",
        look: [lerp(420, 1180, th), lerp(820, 740, th)],
      },
      light: lt,
      t: x.f0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // Jack front-left (left chair): looks at her, then eyes drop first, then head dips to his knot, hand lifts toward tie
  const eyeDrop = seg(s, 0.48, 0.78);
  const headDrop = seg(s, 0.68, 1.24);
  const handLift = seg(s, 0.72, d);
  const jackState = (q) => {
    const hl = seg(q, 0.72, d);
    const bq = 0.5 - 0.5 * Math.cos(((q + 0.3) * Math.PI * 2) / 2.6);
    return {
      x: 248,
      y: 1336,
      k: 215,
      mode: "dinner",
      pose: "stand",
      yaw: lerp(28, 20, seg(q, 0.5, 1.15)),
      breath: bq,
      handL: { at: [345, 1138 - 2 * bq], pose: "open" },
      handR: { at: [lerp(312, 290, hl), lerp(1136, 1028, hl)], pose: "open" },
      light: lt,
      t: x.f0 + q,
    };
  };
  const j = jackAll(
    { ...jackState(s), past: (dt) => jackState(Math.max(0, s - dt)) },
    {
      expr: { name: "warm", ms: lerp(0.08, -0.2, headDrop), kn: 0.22 * headDrop, open: lerp(0.75, 0.88, eyeDrop) },
      yaw: lerp(34, 18, headDrop),
      pitch: lerp(2, 16, headDrop),
      roll: 2.5 * headDrop,
      look: [lerp(0.82, 0.14, eyeDrop), lerp(0.06, 0.86, eyeDrop)],
      light: 1,
    }
  );

  const cam = { s: lerp(1, 1.05, sm(0, d, s)), cx: 430, cy: 960, moves: true };
  setFinish(x, cam);

  // Table hides Nell cleanly from the waist down (clip below tablecloth so standing hem/feet never show under cloth)
  const nellSeated = GR.clip("M-200,-200H1280V1450H-200Z", nl.back + nl.front + nl.head);
  const scene = D.back
    + nellSeated
    + j.b.back + j.b.front + j.H.back + j.H.front
    + D.table + j.b.hands + D.plates + D.glasses + D.front + D.light;
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 7B: FINGER (loose7 -> eyes -> slip .12 -> tip 0..12)
function draw7B(t, x, s, at) {
  const d = Math.max(0.5, x.f1 - x.f0);
  const l7 = at("loose7");
  const flick = lampFlick(t);

  // Sequence: hand comes under knot -> loose 0..0.5 -> eyes widen first -> slip 0..0.12 -> whole picture tips 0..12 (slow then faster)
  const reachU = seg(s, 0.02, Math.max(0.32, l7 - 0.12));
  const looseU = seg(s, l7 - 0.05, l7 + 0.36);
  const eyeU = seg(s, l7, l7 + 0.24);
  const slipU = seg(s, l7 + 0.18, l7 + 0.72);
  const tipRaw = clamp((s - (l7 + 0.18)) / Math.max(0.25, d - (l7 + 0.18)));
  const tip = 12 * tipRaw * tipRaw * (0.45 + 0.55 * tipRaw);

  const D = DN.dinner("near", { t, lamp: clamp(tip / 12) });
  const lt = { from: D.at.bulb, a: 0.9 * flick };
  const br = (0.5 - 0.5 * Math.cos((s * Math.PI * 2) / 2.2)) * (1 - 0.6 * eyeU);

  // Left hand (with gold ring) slides its index finger directly UNDER the green knot using pose "open" (no "collar"/"cup"!)
  const hx = lerp(668, 582, reachU) + 38 * looseU + 3 * Math.sin(s * 24) * looseU;
  const hy = lerp(1525, 1384, reachU) + 28 * looseU;

  // Keep yaw strictly >= 0 (never crossing -4 where frightened nose flips!)
  const j = drawTieAndHead({
    x: 540,
    y: 2285,
    k: 560,
    mode: "dinner",
    pose: "stand",
    yaw: 0,
    breath: br,
    slip: 0.12 * slipU,
    tie: { on: true, loose: 0.5 * looseU },
    handL: { at: [hx, hy], pose: "open" },
    expr: eyeU < 0.01
      ? { name: "warm", ms: -0.14, kn: 0.16, open: 0.82 }
      : { from: { name: "warm", ms: -0.14, kn: 0.16, open: 0.82 }, to: "frightened", u: eyeU },
    headOpts: {
      yaw: lerp(2, 6, slipU),
      pitch: lerp(-3, -10, slipU),
      look: [lerp(-0.15, -0.05, eyeU), lerp(0.86, 0.22, eyeU)],
      light: 1,
    },
    light: lt,
    t,
  });

  // Draw the green knot itself over his index fingertip once tucked under the knot so the finger visibly hooks UNDER it
  const kx = j.at.knot[0], ky = j.at.knot[1];
  const tuckOp = seg(reachU, 0.65, 1);
  let knotOverFinger = "";
  if (tuckOp > 0.01) {
    const kClip = `M${r1(kx - 48)},${r1(ky - 42)}H${r1(kx + 46)}V${r1(ky + 52)}H${r1(kx - 48)}Z`;
    knotOverFinger = `<g opacity="${r1(tuckOp)}">${GR.clip(kClip, remapIds(j.tie, "k7"))}</g>`;
  }

  // Tip the entire picture clockwise 0 -> 12 deg; gentle zoom + dark oxblood bleed keeps every corner filled
  const cam = { s: lerp(1.01, 1.07, sm(0, d, s)), cx: 540, cy: 980, rot: tip, moves: true };
  setFinish(x, cam);
  const bleed = `<rect x="-360" y="-360" width="1800" height="2640" fill="${GR.M.oxbloodD}"/>`;
  return wrapCam(cam, bleed + D.back + j.svg + knotOverFinger + D.light);
}

// ---------------------------------------------------------------- FLYING DINNER PROPS (gravity DOWN in the tipped room)
function flyPos(x0, y0, vx, vy, r0, vr, dt, tipDeg = 12, g = 1850) {
  if (dt <= 0) return { x: x0, y: y0, rot: r0 };
  const rad = tipDeg * D2R;
  const dx = -Math.sin(rad), dy = Math.cos(rad); // room-DOWN vector in SVG coords (down-left)
  const rx = Math.cos(rad), ry = Math.sin(rad);  // room-RIGHT vector
  const downDisp = vy * dt + 0.5 * g * dt * dt;
  return {
    x: x0 + rx * vx * dt + dx * downDisp,
    y: y0 + ry * vx * dt + dy * downDisp,
    rot: r0 + vr * dt,
  };
}

function drawFlyingProps8A(s, p0, p1, p2, tip = 12) {
  const dt0 = Math.max(0, s - p0), dt1 = Math.max(0, s - p1), dt2 = Math.max(0, s - p2);
  let out = "";

  // Left plate jumps up on p0, tumbles down-left in the tipped room
  const pl = flyPos(220, 825, -45, -340, -14, -105, dt0, tip, 1600);
  out += DN.plateWhole(pl.x, pl.y, 102, pl.rot);

  // Left wine glass & water splash on p0 (thrown wide to screen-left, clear of her face)
  const gl = flyPos(285, 725, -105, -520, 12, 130, dt0, tip, 1650);
  out += DN.wineGlass(gl.x, gl.y, 96, gl.rot);
  if (dt0 > 0.01) {
    const spL = flyPos(265, 645, -135, -600, 14, 48, dt0, tip, 1500);
    out += DN.waterDrops(spL.x, spL.y, 88, spL.rot);
  }

  // Fork & carrots on p0 (clear to the sides of the table)
  const fk = flyPos(315, 675, -120, -560, 18, 160, dt0, tip, 1550);
  out += DN.fork(fk.x, fk.y, 92, fk.rot);
  for (const [bx, by, vx, vy, r0, vr] of [
    [255, 795, -95, -500, 12, -210],
    [820, 745, 95, -540, -24, 190],
    [235, 875, -110, -380, 30, 150],
  ]) {
    const c = flyPos(bx, by, vx, vy, r0, vr, dt0, tip, 1750);
    out += DN.carrot(c.x, c.y, 36, c.rot);
  }

  // Right plate breaks on p1 -> broken half + 6 shards flying & falling down-left
  if (dt1 <= 0.005) {
    out += DN.plateWhole(915, 985, 104, 18);
  } else {
    const pr = flyPos(925, 980, 55, -260, 18, 85, dt1, tip, 1700);
    out += DN.plateBroken(pr.x, pr.y, 104, pr.rot);
    const shards = [
      [855, 910, -70, -490, -32, -220, 0],
      [900, 935, 30, -560, 16, 185, 1],
      [875, 970, -50, -390, -14, -160, 2],
      [940, 920, 85, -450, 44, 240, 3],
      [1015, 1010, 110, -310, -28, 195, 4],
      [980, 1055, 45, -350, 20, -175, 5],
    ];
    for (const [sx, sy, vx, vy, r0, vr, sh] of shards) {
      const sp = flyPos(sx, sy, vx, vy, r0, vr, dt1, tip, 1800);
      out += DN.shard(sp.x, sp.y, 88, sp.rot, sh);
    }
  }

  // Right wine glass & bread on p1 / p2
  const gr = flyPos(850, 1110, 65, -390, 85, 175, dt1, tip, 1750);
  out += DN.wineGlass(gr.x, gr.y, 102, gr.rot);
  const brd = flyPos(755, 1165, -30, -300, -12, -135, dt1, tip, 1850);
  out += DN.bread(brd.x, brd.y, 96, brd.rot);
  if (dt1 > 0.01) {
    const spR = flyPos(905, 1075, 95, -470, 52, 65, dt1, tip, 1600);
    out += DN.waterDrops(spR.x, spR.y, 92, spR.rot);
  }
  if (dt2 > 0.005) {
    const sh2 = flyPos(780, 890, -90, -420, -25, -240, dt2, tip, 1850);
    out += DN.shard(sh2.x, sh2.y, 84, sh2.rot, 2);
  }
  return out;
}

// ---------------------------------------------------------------- SHOT 8A: LUNGE (from front, jump 0..1, k 200..330, hands first, head last)
function draw8A(t, x, s, at) {
  const d = Math.max(0.2, x.f1 - x.f0);
  const jAt = at("jump8");
  const plMarks = x.marks("plates8").map((q) => q - x.f0);
  const p0 = plMarks[0] ?? 0.30, p1 = plMarks[1] ?? 0.42, p2 = plMarks[2] ?? 0.70;
  const tip = 12;

  const flick = lampFlick(t);
  const D = DN.dinner("over", { t, tip, props: false });
  const lt = { from: D.at.bulb, a: 0.92 * flick };

  // Smooth lunge across 8A: hands shoot forward first, body surges (k 200->330, belt 640,760->700,700), head whips last (.7..1)
  const jumpAt = (q) => clamp(0.06 * seg(q, 0, jAt) + 0.94 * seg(q, jAt, d * 0.94));
  const nellState = (q, withPast = false) => {
    const ju = jumpAt(q);
    const reach = seg(q, jAt + 0.04, d * 0.9);
    const o = {
      x: lerp(640, 700, ju),
      y: lerp(760, 700, ju),
      k: lerp(200, 330, ju),
      pose: "lunge",
      jump: ju,
      lean: lerp(0, 4, ju),
      handR: { at: [lerp(425, 255, reach), lerp(1030, 1365, reach)], pose: "open" },
      handL: { at: [lerp(565, 425, reach), lerp(1060, 1415, reach)], pose: "open" },
      head: { mode: "side", face: "tender", look: [480, 1520] },
      light: lt,
      t: x.f0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // Keep only the hanging lamp from D.front (no foreground Jack chair back in 8A!)
  const lampOnly = GR.clip("M-260,-260H1340V760H-260Z", D.front);
  const props = `<g transform="rotate(${r1(tip - 14)} 540 960)">${drawFlyingProps8A(s, p0, p1, p2, tip)}</g>`;

  const [sx0, sy0] = shake(s, p0, 8, 0.24);
  const [sx1, sy1] = shake(s, p1, 7, 0.22);
  const cam = {
    s: lerp(1.01, 1.07, sm(0, d, s)),
    cx: 540,
    cy: 960,
    tx: sx0 + sx1,
    ty: sy0 + sy1,
    moves: true,
  };
  setFinish(x, cam);

  const bleed = `<rect x="-360" y="-360" width="1800" height="2640" fill="${GR.M.oxbloodD}"/>`;
  // Flying dishes burst up from the table BEHIND Nell as she lunges over the table toward us (never blocking her face)
  const scene = bleed + D.back + D.table + props + nl.back + nl.front + nl.head + nl.hands + lampOnly + D.light;
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 8B: STRANGLE (k2-table, lean 0..9, tip 12..8, cut while pulling)
function draw8B(t, x, s, at) {
  const d = Math.max(0.5, x.f1 - x.f0);
  const gAt = at("grab8");
  const flick = lampFlick(t);

  // Two pulls: first on grab8 (lean 0->5.5, tip 12->10.2), second into the cut (lean 3.2->9, tip 10.4->8)
  const p1 = seg(s, gAt, gAt + 0.52);
  const ease = seg(s, gAt + 0.65, gAt + 1.15);
  const p2 = seg(s, gAt + 1.22, d);
  const pullU = clamp(0.62 * p1 - 0.26 * ease + 0.64 * p2);
  const leanAt = (q) => {
    const a = seg(q, gAt, gAt + 0.52), b = seg(q, gAt + 0.65, gAt + 1.15), c = seg(q, gAt + 1.22, d);
    return 9 * clamp(0.62 * a - 0.26 * b + 0.64 * c);
  };
  const tip = lerp(12, 8, clamp(0.45 * p1 - 0.05 * ease + 0.6 * p2));
  const rotDelta = tip - 14; // s8b & k2-table are staged at tip 14

  const D = DN.dinner("over", { t, tip, props: false });
  const lt = { from: D.at.bulb, a: 0.92 * flick };

  // Painted k2-table props continue falling down in the tipped room from their painted mid-air positions and settle onto the cloth
  const fdt = Math.min(s, 0.58);
  const fGlL = flyPos(322, 592, -14, 110, 34, 65, fdt, 14, 920);
  const fFk = flyPos(458, 572, 18, 95, 36, 90, fdt, 14, 980);
  const fGlR = flyPos(885, 1168, 22, 60, 138, 55, Math.min(s, 0.42), 14, 680);
  const settleProps = `<g transform="rotate(${r1(rotDelta)} 540 960)">`
    + DN.plateWhole(205 - 12 * fdt, 765 + 16 * fdt, 104, -18 - 6 * fdt)
    + DN.plateBroken(955 + 10 * fdt, 965 + 12 * fdt, 108, 22 + 8 * fdt)
    + DN.wineGlass(fGlL.x, fGlL.y, 98, fGlL.rot)
    + DN.waterDrops(372 - 24 * fdt, 496 + 150 * fdt * fdt, 86, 18 + 22 * fdt)
    + DN.fork(fFk.x, fFk.y, 92, fFk.rot)
    + DN.wineGlass(fGlR.x, fGlR.y, 105, fGlR.rot)
    + DN.waterDrops(956 + 16 * fdt, 1138 + 110 * fdt * fdt, 92, 62 + 18 * fdt)
    + DN.bread(758 - 8 * fdt, 1230 + 10 * fdt, 96, -18 - 10 * fdt)
    + DN.shard(842 - 18 * fdt, 856 + 90 * fdt, 86, -42 - 35 * fdt, 0)
    + DN.shard(892 + 12 * fdt, 900 + 85 * fdt, 92, 22 + 28 * fdt, 1)
    + DN.shard(860 - 10 * fdt, 948 + 75 * fdt, 98, -18 - 20 * fdt, 2)
    + DN.shard(930 + 20 * fdt, 872 + 95 * fdt, 72, 55 + 40 * fdt, 3)
    + DN.shard(1055 + 14 * fdt, 1042 + 65 * fdt, 78, -32 - 25 * fdt, 4)
    + DN.shard(1008 + 8 * fdt, 1096 + 55 * fdt, 86, 18 + 20 * fdt, 5)
    + DN.carrot(376 - 22 * fdt, 622 + 165 * fdt, 34, 20 + 60 * fdt)
    + DN.carrot(632 + 15 * fdt, 526 + 185 * fdt, 32, -35 - 70 * fdt)
    + DN.carrot(340 - 16 * fdt, 722 + 120 * fdt, 34, 15 + 45 * fdt)
    + `</g>`;

  // Nell staged as s8b (k2-table): lean 0..9, hands pull his knot, upside-down head talks L08, hair trails via past
  const nellState = (q, withPast = false) => {
    const lq = leanAt(q), pq = lq / 9;
    const hLate = leanAt(Math.max(0, q - 0.33)) / 9;
    const o = {
      x: 775 + 14 * pq,
      y: 790 - 10 * pq,
      k: 230,
      pose: "lunge",
      jump: 1,
      lean: lq,
      handL: { at: [322 + 12 * pq, 1310 - 12 * pq], pose: "pull" },
      handR: { at: [234 + 10 * pq, 1266 - 12 * pq], pose: "pull" },
      head: {
        mode: "side",
        face: "tender",
        tilt: 150 + 5 * hLate + 2.5 * pendulum(q - gAt - 0.33, 1.5, 2.8),
        look: [165, 1140],
        talk: x.talk("L08", x.f0 + q),
      },
      light: lt,
      t: x.f0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // Jack staged as s8b: tie tightens with each pull; subtle pivot tremor around neck makes his raised free hand shake visibly
  const handShakeDeg = 0.72 * (0.65 * Math.sin(s * 44) + 0.35 * Math.sin(s * 69 + 1.2));
  const j = drawTieAndHead({
    x: 175 + 10 * pullU,
    y: 1740 - 12 * pullU,
    k: 420,
    pose: "table",
    mode: "dinner",
    breath: 0.5 + 0.5 * Math.sin(s * 8.5),
    tie: { on: true, pull: 0.35 + 0.6 * pullU },
    expr: "frightened",
    headOpts: {
      yaw: 92 - 4 * pullU,
      pitch: -16 - 5 * pullU + 1.2 * Math.sin(s * 39),
      expr: "screaming",
      look: [0.55, -0.2],
    },
    light: lt,
    t,
  });
  const jShaken = `<g transform="rotate(${r1(handShakeDeg)} 240 1310)">${j.svg}</g>`;

  // Split D.front into chair back (behind her hands, in front of Jack) and hanging lamp (top)
  const chairBack = GR.clip("M-260,1380H720V2180H-260Z", D.front);
  const lampTop = GR.clip("M-260,-260H1340V760H-260Z", D.front);

  const [sx, sy] = shake(s, gAt, 8, 0.25);
  const cam = { s: lerp(1.02, 1.07, sm(0, d, s)), cx: 480, cy: 1020, tx: sx, ty: sy, moves: true };
  setFinish(x, { ...cam, rot: rotDelta });

  // Exact layer order: set -> her body -> her head -> him -> chair back in front of him -> her hands -> lamp & light
  const wrapTip = (inner) => `<g transform="rotate(${r1(rotDelta)} 540 960)">${inner}</g>`;
  const bleed = `<rect x="-360" y="-360" width="1800" height="2640" fill="${GR.M.oxbloodD}"/>`;
  const scene = bleed + D.back + D.table + settleProps
    + wrapTip(nl.back + nl.front + nl.head + jShaken)
    + chairBack
    + wrapTip(nl.hands)
    + lampTop + D.light;
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- board entry
const FR = { "6A": draw6A, "6B": draw6B, "7A": draw7A, "7B": draw7B, "8A": draw8A, "8B": draw8B };
export const HAS = [6, 7, 8];

export function draw(shot, t, x) {
  const key = `${shot}${x.framing ?? ""}`;
  const F = FR[key];
  if (!F) throw new Error(`legend-gr-scene-b: no picture for shot ${key}`);
  const f0 = x.f0 ?? x.t0;
  return F(t, { ...x, f0, f1: x.f1 ?? x.t1 }, t - f0, (name, i = 0) => x.mark(name, i) - f0);
}
