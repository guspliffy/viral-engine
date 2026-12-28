// The Green Ribbon: SHOTS 1-3 (the thumbnail, the climbing knot & sliding face, waking to her shadow).
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, light). HAS = [1, 2, 3].
//   x = board kit: s, d, t0, t1, talk(id, t), at(id), voEnd(id), mark(name, i), marks(name), finish.
//   All times come from timing.json through x; no board time or shot length is typed here.
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import * as RM from "./legend-gr-room.mjs";
import { nell } from "./legend-gr-nell.mjs";
import { jack } from "./legend-gr-jackbody.mjs";
import { head as jackHead } from "./legend-gr-jack2.mjs";

const { clamp, lerp, sm, r1, line, swell, fill, curve } = GR;

// Smooth bell pulse (0 -> 1 -> 0) and damped pendulum follow-through (swings out twice, smaller each time)
const bell = (u, a, pk, b) => (u <= a || u >= b ? 0 : u < pk ? sm(a, pk, u) : 1 - sm(pk, b, u));
const pendulum = (dt, freq = 1.65, decay = 2.75) => (dt <= 0 ? 0 : Math.exp(-dt * decay) * Math.sin(dt * Math.PI * 2 * freq));
const tvFlicker = (t) => 0.85 + 0.08 * Math.sin(t * 27.3 + 0.4) + 0.05 * Math.sin(t * 59.1 + 1.9) + 0.02 * Math.sin(t * 103.7);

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

// Jack's head sits on body.at.headAt with the measured k1-first-v2 calibration offset (-19, -29, roll +4)
const JACK_CAL = { dx: -19, dy: -29, dRoll: 4 };

// ---------------------------------------------------------------- SHOT 1: KEY (k1-first-v2)
function drawShot1(t, x, s, at) {
  const pulls = x.marks("pull");
  const p0 = pulls.length ? pulls[0] - x.t0 : 0.15;
  const p1 = pulls.length > 1 ? pulls[1] - x.t0 : p0 + 1.2;
  const sw0 = at("swing1");
  const sw1 = p1 + 0.33;

  const tvA = tvFlicker(t);
  const R = RM.room("chairNear", { t });
  const light = { from: R.at.tvLight.from, a: tvA };

  // Continuous, tender motion from frame 0: two slow pulls; between them the tie holds slight tension
  const pullAt = (q) => {
    const first = sm(p0 - 0.08, p0 + 0.42, q) * (1 - 0.58 * sm(p0 + 0.55, p1 - 0.06, q)) * 0.72;
    const second = sm(p1 - 0.06, p1 + 0.46, q);
    return clamp(Math.max(first, second));
  };
  const breathAt = (q) => 0.5 - 0.5 * Math.cos(q * Math.PI * 2 / 3.1);

  const handsAt = (q) => {
    const p = pullAt(q);
    const settle = 0.08 * Math.sin(q * 2.4) * sm(0, 0.25, q);
    return {
      R: [306 - 24 * p - 3 * settle, 1298 - 17 * p],
      L: [602 + 25 * p + 3 * settle, 1287 - 15 * p],
    };
  };

  const jackState = (q) => {
    const p = pullAt(q), h = handsAt(q);
    return {
      x: 560, y: 1800, k: 380, pose: "chair", wear: "shirt", mode: "tv",
      breath: breathAt(q),
      tie: { on: true, pull: p, left: h.R, right: h.L },
      light, t: x.t0 + q,
    };
  };

  const p = pullAt(s);
  const jb = jack({ ...jackState(s), past: (dt) => jackState(Math.max(0, s - dt)) });
  const jhX = jb.at.headAt[0] + JACK_CAL.dx;
  const jhY = jb.at.headAt[1] + JACK_CAL.dy;
  const jhRoll = jb.at.headRoll + JACK_CAL.dRoll + 2.2 * p;
  const jh = jackHead({
    x: jhX, y: jhY, k: 443,
    yaw: 35 - 2 * p, pitch: -15 - 5 * p, roll: jhRoll,
    mode: "tv", expr: "asleep", blink: 1, light,
  });

  // Nell: body leans first with pull; head swings out ~0.33 s later twice, smaller each time.
  // Eyes look at US for the first second, then smoothly turn to Jack (never blink).
  const lookU = sm(0.95, 1.35, s);
  const nellState = (q, withPast = false) => {
    const pq = pullAt(q), h = handsAt(q);
    const sw = pendulum(q - sw0, 1.55, 2.5) * 1.0 + pendulum(q - sw1, 1.65, 2.7) * 0.72;
    const idle = Math.sin(q * 2.2) * sm(0, 0.2, q);
    const headX = 564 + 19 * sw + 3.5 * pq;
    const headY = 817 + 7 * Math.abs(sw) - 3 * pq + 2 * idle;
    const headTilt = -49 + 8.5 * sw + 1.5 * idle;
    const look = lookU > 0.01
      ? [lerp(560, 110, lookU), lerp(815, 965, lookU)]
      : null;
    const o = {
      x: 965 + 10 * pq, y: 1822, k: 335, yaw: -12 - 3.2 * pq,
      pose: "kneelPull",
      lean: 3.8 * pq + 0.7 * idle,
      handL: { at: h.L, pose: "pull" },
      handR: { at: h.R, pose: "pull", behind: true },
      head: { mode: "side", x: headX, y: headY, yaw: 2 - 4 * lookU + 2 * sw, tilt: headTilt, look },
      light, t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // Push 1.00 -> 1.06 toward the two faces
  const cam = { s: lerp(1, 1.06, sm(0, x.d, s)), cx: 420, cy: 880, moves: true };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
    x.finish.faces = [
      { cx: jhX + 46, cy: jhY + 14, rx: 145, ry: 175, rot: jhRoll },
      { cx: nl.at.mouth[0] - 46, cy: nl.at.mouth[1] - 45, rx: 145, ry: 175, rot: -49 },
    ];
  }

  // Layer order: chair back + armrests -> Nell arm behind neck & torso -> Jack body & head -> Nell hair/head over his cheek -> Nell hands over tie -> Jack hands on armrests -> TV -> light
  const scene = R.back + R.mid + R.chairFront + nl.back + nl.front + jb.back + jb.front + jh.back + jh.front
    + nl.head + nl.hands + jb.hands + R.tv + R.light;
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 2: KNOT (close on collar, knot, throat, hands; head slides in)
function throatFolds(collarR, collarL, knot, u) {
  if (u <= 0.02) return "";
  const mx = (collarR[0] + collarL[0]) * 0.5, my = (collarR[1] + collarL[1]) * 0.5 - 12 - 14 * u;
  const o = clamp(u * 0.92);
  const a1 = curve([[mx - 44, my - 10], [mx - 12, my + 6 + 6 * u], [mx + 38, my - 6]], false);
  const a2 = curve([[mx - 34, my - 26], [mx - 4, my - 11 + 5 * u], [mx + 30, my - 22]], false);
  const hi = curve([[mx - 28, my - 17], [mx - 5, my - 4 + 4 * u], [mx + 22, my - 14]], false);
  const pinch = curve([[knot[0] - 32, knot[1] - 26], [knot[0], knot[1] - 18], [knot[0] + 34, knot[1] - 26]], false);
  return swell([[mx - 44, my - 10], [mx - 12, my + 6 + 6 * u], [mx + 38, my - 6]], 4.2, GR.M.jackSkinD, o * 0.72)
    + line(a1, GR.E.ink, 1.8, o * 0.55)
    + line(a2, GR.M.jackSkinD, 2.8, o * 0.55)
    + line(hi, GR.M.jackSkinL, 2.6, o * 0.42)
    + line(pinch, GR.E.ink, 1.6, o * 0.38);
}

function ringGlint(hx, hy, strength) {
  if (strength <= 0.03) return "";
  const x = hx - 16, y = hy + 24, r = 24 * strength, s = 5.5 * strength;
  const star = `M${r1(x)} ${r1(y - r)}Q${r1(x + s * 0.4)} ${r1(y - s * 0.4)} ${r1(x + r * 0.85)} ${r1(y)}Q${r1(x + s * 0.4)} ${r1(y + s * 0.4)} ${r1(x)} ${r1(y + r)}Q${r1(x - s * 0.4)} ${r1(y + s * 0.4)} ${r1(x - r * 0.85)} ${r1(y)}Q${r1(x - s * 0.4)} ${r1(y - s * 0.4)} ${r1(x)} ${r1(y - r)}Z`;
  return fill(star, GR.E.goldL, clamp(strength * 0.92)) + `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(4.2 * strength)}" fill="${GR.E.glint}" opacity="${r1(clamp(strength))}"/>`;
}

function drawShot2(t, x, s, at) {
  const kAt = at("knot2");
  const slAt = at("slide2");
  const tvA = tvFlicker(t);
  const R = RM.room("chairNear", { t });
  const light = { from: R.at.tvLight.from, a: tvA };

  // Knot climbs from knot2; his chest stands completely still (breath = 0)
  const knotAt = (q) => sm(kAt, kAt + 0.68, q);
  const slideAt = (q) => sm(slAt, slAt + 0.88, q);
  const pullAt = (q) => lerp(0.22, 1.0, knotAt(q));

  const handsAt = (q) => {
    const u = knotAt(q);
    return {
      R: [306 - 30 * u, 1300 - 38 * u],
      L: [576 + 32 * u, 1288 - 36 * u],
    };
  };

  const jackState = (q) => {
    const h = handsAt(q);
    return {
      x: 560, y: 1800, k: 380, pose: "chair", wear: "shirt", mode: "tv",
      breath: 0,
      tie: { on: true, pull: pullAt(q), left: h.R, right: h.L },
      light, t: x.t0 + q,
    };
  };

  const uK = knotAt(s), uSl = slideAt(s);
  const jb = jack({ ...jackState(s), past: (dt) => jackState(Math.max(0, s - dt)) });
  const jhX = jb.at.headAt[0] + JACK_CAL.dx;
  const jhY = jb.at.headAt[1] + JACK_CAL.dy;
  const jhRoll = jb.at.headRoll + JACK_CAL.dRoll + 2.6 * uK;
  const jh = jackHead({
    x: jhX, y: jhY, k: 443,
    yaw: 35 - 3 * uK, pitch: -15 - 6 * uK, roll: jhRoll,
    mode: "tv", expr: "asleep", blink: 1, light,
  });

  // Nell's sideways face slides in from the right beside his ear, hair first, stops with heavy pendulum settle, watches him
  const nellState = (q, withPast = false) => {
    const uq = knotAt(q), sq = slideAt(q), h = handsAt(q);
    const settle = pendulum(q - (slAt + 0.78), 1.5, 3.0);
    const headX = lerp(1040, 546, sq) - 14 * settle;
    const headY = lerp(1055, 1028, sq) + 5 * Math.abs(settle);
    const headTilt = lerp(-44, -52, sq) + 6.5 * settle;
    const o = {
      x: 948 + 12 * uq, y: 1822, k: 335, yaw: -12 - 3 * uq,
      pose: "kneelPull",
      lean: 3.5 + 3.5 * uq,
      handL: { at: h.L, pose: "pull" },
      handR: { at: h.R, pose: "pull", behind: true },
      head: { mode: "side", x: headX, y: headY, yaw: -4, tilt: headTilt, look: [160, 1090] },
      light, t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // Very close framing on collar, knot, throat, both hands, and incoming sideways face beside his ear (upper third clear for caption)
  const uCam = sm(0, x.d, s);
  const zoom = lerp(2.08, 2.16, uCam);
  const focusX = lerp(428, 452, uCam), focusY = lerp(1235, 1218, uCam);
  const cam = { s: zoom, cx: focusX, cy: focusY, tx: 540 - focusX, ty: 1410 - focusY, moves: true };

  // Ring catches the TV light right as the knot tightens
  const hNow = handsAt(s);
  const glint = clamp(bell(s, kAt + 0.08, kAt + 0.42, kAt + 0.95) * 0.95 + 0.25 * (tvA - 0.75) * 3);

  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
    x.finish.faces = [
      { cx: jhX + 46, cy: jhY + 14, rx: 145, ry: 175, rot: jhRoll },
      { cx: nl.at.mouth[0] - 46, cy: nl.at.mouth[1] - 45, rx: 145, ry: 175, rot: -52 },
    ];
  }

  const scene = R.back + R.mid + R.chairFront + nl.back + nl.front + jb.back + jb.front
    + throatFolds(jb.at.collarR, jb.at.collarL, jb.at.knot, uK)
    + jh.back + jh.front + nl.head + nl.hands + ringGlint(hNow.L[0], hNow.L[1], glint)
    + jb.hands + R.tv + R.light;
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 3: WAKE (from his chair up to her; shadow head hangs)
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

function drawShot3(t, x, s, at) {
  const wAt = at("wake3");
  const openU = sm(wAt, wAt + 0.1, s); // opens from black lids in 3 frames (0.10 s at 30 fps)
  const l02At = (x.at("L02") ?? x.t0 + 0.45) - x.t0;
  const tvA = tvFlicker(t);

  // Big shadow on the oxblood wall (well left of walnut doorframe at x=852): headless neck + hanging sideways head swinging freely!
  const shadowState = (q, withPast = false) => {
    const sw = Math.sin(q * 2.65 + 0.35) + 0.25 * Math.sin(q * 5.3 + 1.1);
    const o = {
      x: 495, y: 2635, k: 395, yaw: -12, pose: "stand",
      lean: 2.5 + 1.8 * sm(l02At - 0.1, l02At + 0.4, q),
      handR: { at: [465, 920], pose: "cup" },
      handL: { at: [625, 1430], pose: "open" },
      head: {
        mode: "side",
        x: 618 + 26 * sw,
        y: 830 + 10 * Math.abs(sw),
        yaw: 4,
        tilt: -54 + 16 * sw,
      },
      flat: GR.E.black,
      owner: "shadow",
      t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => shadowState(Math.max(0, q - dt), false);
    return o;
  };
  const sh = nell(shadowState(s, true));
  const R = RM.room("fromChairUp", { t, wallShadow: sh.svg });
  const light = { from: R.at.tvLight.from, a: tvA };

  // Soft TV wall-illumination pool on the oxblood wall so her hanging shadow silhouette pops cleanly on the oxblood wallpaper
  const wallClip = "M-280,108L852,345L852,2160L-280,2160Z";
  const glowId = GR.uid("wg");
  const wallLightAndShadow = GR.clip(
    wallClip,
    `<defs><radialGradient id="${glowId}" cx="58%" cy="44%" r="46%">`
    + `<stop offset="0%" stop-color="${GR.M.oxbloodL}" stop-opacity="${r1(0.58 * tvA)}"/>`
    + `<stop offset="56%" stop-color="${GR.M.oxblood}" stop-opacity="${r1(0.30 * tvA)}"/>`
    + `<stop offset="100%" stop-color="${GR.M.oxbloodD}" stop-opacity="0"/>`
    + `</radialGradient></defs>`
    + `<rect x="-280" y="108" width="1140" height="2052" fill="url(#${glowId})" style="mix-blend-mode:screen"/>`
    + `<g opacity="0.88">${sh.svg}</g>`
  );

  // Nell smiling down, head straight, right hand gently under her chin (below mouth), left hand on his chest
  const nellState = (q, withPast = false) => {
    const sb = sm(l02At - 0.12, l02At + 0.38, q);
    const shd = sm(l02At + 0.21, l02At + 0.72, q);
    const hs = pendulum(q - (l02At + 0.35), 1.4, 2.6);
    const br = Math.sin(q * 1.9);
    const nx = 285 + 5 * sb + 3 * br;
    const ny = 2645 - 6 * sb - 3 * Math.cos(q * 1.9);
    const o = {
      x: nx, y: ny, k: 342, yaw: -8 + 3 * sb,
      pose: "stand",
      lean: 3.5 + 3.5 * sb,
      handR: { at: [nx - 16 + 4 * sb, 948 - 4 * sb + 2 * br], pose: "cup" },
      handL: { at: [395 + 5 * sb, 1590 - 6 * sb], pose: "open" },
      head: {
        mode: "on",
        yaw: -5 + 4 * shd + 2.2 * hs,
        pitch: 14 + 5 * shd,
        tilt: 2.5 + 4.5 * shd + 3.8 * hs,
        look: [390, 1620],
        talk: x.talk("L02", x.t0 + q),
      },
      light, t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // Jack sitting in front of the armchair backrest in low-left foreground looking up at her (awake, tight green tie, head seated on body.at.headAt)
  const jBreath = 0.35 + 0.3 * Math.sin(s * 2.2);
  const jb = jack({
    x: 315, y: 2225, k: 380, pose: "chair", wear: "shirt", mode: "tv",
    breath: jBreath,
    tie: { on: true, pull: 0.85 },
    light, t,
  });
  const jh = jackHead({
    x: jb.at.headAt[0] + 46, y: jb.at.headAt[1] + 82, k: 428,
    yaw: 145, pitch: -6, roll: 16 + 2 * jBreath,
    mode: "tv", expr: "warm", blink: 0, light,
  });

  // Hold her 1.2 s, then a small slide right (picture translates left) so the swinging shadow comes completely free beside her
  const slideU = sm(1.2, x.d, s);
  const cam = { s: lerp(1, 1.03, slideU), cx: 540, cy: 960, tx: -85 * slideU, ty: 0, moves: slideU > 0.001 };

  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.faces = [{ cx: nl.at.mouth[0], cy: nl.at.mouth[1] - 58, rx: 145, ry: 185, rot: 4 }];
  }

  const scene = R.back + wallLightAndShadow + R.mid + nl.back + nl.front + nl.head
    + R.front + jb.back + jb.front + jh.back + jh.front + nl.hands + jb.hands + R.light;
  return wrapCam(cam, scene) + eyelids(openU);
}

// ---------------------------------------------------------------- board entry
const SHOTS = { 1: drawShot1, 2: drawShot2, 3: drawShot3 };
export const HAS = [1, 2, 3];

export function draw(shot, t, x) {
  const F = SHOTS[shot];
  if (!F) throw new Error(`legend-gr-scene-t: no picture for shot ${shot}`);
  const f0 = x.f0 ?? x.t0;
  return F(t, { ...x, f0, f1: x.f1 ?? x.t1 }, t - f0, (name, i = 0) => x.mark(name, i) - f0);
}
