// The Yule Cat (Jólakötturinn, Iceland) — Slice P1 (Shots S01–S08, posted 0.0–18.5 s)
// Strictly built from SHOT-SPEC-P1.md. Deterministic math only.
import * as LK from "../../../../tools/svg2d/lib/legend-yule-look.mjs";
import { drawBadstofa, drawSnowBlizzard, drawCasementFrame, ANCHORS } from "../../../../tools/svg2d/lib/legend-yule-sets.mjs";
import {
  makeSol, makeAmma, drawSol, drawAmma, sampleBody, actor, reachTo, holdProp,
  drawCapelet, capeletGrips, drawKnitting, drawYarnSkein, drawWallClock,
  drawOilLamp, drawHearthStool, resetIds,
} from "../../../../tools/svg2d/lib/legend-yule-cast.mjs";
import { drawYuleCatWindow, drawYuleCatHead, drawYuleCatPaw, drawYuleCatShadow, drawBreathMist } from "../../../../tools/svg2d/lib/legend-yule-creature.mjs";
import { play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const { E, INK, lerp, clamp } = LK;
const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
const SOL = makeSol("sol"), AMMA = makeAmma("amma");

// Helper: face center from stock sampleBody (G.F has { x, y })
const regFace = (x, person, pose, at, cam = null, facesArr = null) => {
  const G = sampleBody(person, pose, at);
  let cx = G.F.x, cy = G.F.y, r = 0.52 * (at.k ?? 100);
  if (cam) {
    cx = 540 + (cx - 540 + (cam.dx ?? 0)) * (cam.sc ?? 1);
    cy = 960 + (cy - 960 + (cam.dy ?? 0)) * (cam.sc ?? 1);
    r *= (cam.sc ?? 1);
  }
  x.face(cx, cy, r);
  if (facesArr) facesArr.push({ x: cx, y: cy, r });
  return { x: cx, y: cy, r };
};

// Near camera-facing wrist point from stock sampleBody (higher z is nearer camera)
const nearWrist = (person, pose, at) => {
  const G = sampleBody(person, pose, at);
  const wL = G.R.P.wristL, wR = G.R.P.wristR;
  return wR[2] >= wL[2] ? wR : wL;
};

const camWrap = (svg, sc = 1, dx = 0, dy = 0) =>
  `<g transform="translate(540,960) scale(${sc.toFixed(4)}) translate(${(-540 + dx).toFixed(1)},${(-960 + dy).toFixed(1)})">${svg}</g>`;

const post = (shot) => LK.grade() + LK.vignette() + LK.grain(shot);

const roofJolt = (p, hits, amp = 2.5, win = 0.055) => {
  let dy = 0;
  for (const h of hits) {
    const d = p - h;
    if (d >= 0 && d < win) dy += Math.sin((d / win) * Math.PI) * amp;
  }
  return dy;
};

export const shots = [
  // =========================================================================
  // S01 — Cape Shrug & Instant Glass Strike (0.0–0.8 s, SFX, CAP_Y: 365)
  // =========================================================================
  {
    shot: 1,
    draw(t, x) {
      LK.resetIds(); resetIds();
      const p = clamp(x.u / x.dur);
      const faces = [];
      const set = drawBadstofa("wideWindow", t, { windowState: "intact", tableState: "normal", fire: 1.0, blizzard: 1.1, seed: 101, faces });
      const fy = ANCHORS.wideWindow.floorY; // 1620
      logSurface({ id: "floor", a: [-200, fy], b: [1280, fy] });

      const tremor = p >= 0.42 ? Math.sin(p * 75) * 8 * (1 - p) : 0;
      const cam = { sc: lerp(1.02, 1.07, ease(p)), dx: lerp(0, -14, ease(p)) + tremor, dy: 0 };

      let s = "";
      s += set.behindWindow;
      s += drawYuleCatWindow({
        mode: "reach",
        facing: -1,
        x: lerp(960, 725, ease(clamp((p - 0.08) / 0.72))),
        y: lerp(915, 835, ease(p)),
        scale: 1.24,
        reach: lerp(0.15, 0.95, ease(p)),
        expr: "roar",
        jawOpen: lerp(0.35, 0.88, ease(p)),
        breathPhase: t * 0.8,
        t,
        seed: 11,
      });
      s += set.interiorWall + set.windowFrame + set.floorLights;
      s += drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 });

      const st = drawHearthStool(405, fy, 1.02);
      s += st.svg;
      s += drawKnitting(444, st.topY - 6, 0.56, { loops: 12, tailLen: 0.9, flat: true, rot: -12 });
      s += drawYarnSkein(462, st.topY - 22, 0.52, { state: "intact" });

      const As = actor(SOL, { dir: 1 });
      const s0 = play(2.4 + x.u * 0.25, As.sit(8.0));
      s0.pose.expr = { state: p < 0.3 ? "calm" : "fear", look: 0.85 };
      s0.pose.head = { ...s0.pose.head, yaw: lerp(8, 22, ease(p)), nod: -6 };
      const solAt = { x: 358, y: fy, k: 114, yaw: s0.yaw, on: "floor" };
      s += drawSol(SOL, s0.pose, solAt, { capelet: "shrug", capeletShrug: lerp(0.35, 0.98, ease(p)) });
      regFace(x, SOL, s0.pose, solAt, cam, faces);

      s += set.foregroundTable;
      s += drawOilLamp(540, 310, 0.95, { anchor: "top", swayDeg: Math.sin(t * 2.2) * 3.5, flicker: t, faces });
      s += set.front;

      return camWrap(s, cam.sc, cam.dx, cam.dy) + post(x.shot);
    },
  },

  // =========================================================================
  // S02 — Fanged Grin & Colossal Shadow (0.8–3.5 s, L01 N, CAP_Y: 295)
  // =========================================================================
  {
    shot: 2,
    draw(t, x) {
      LK.resetIds(); resetIds();
      const p = clamp(x.u / x.dur);
      const faces = [];
      const set = drawBadstofa("wideWindow", t, { windowState: "intact", tableState: "normal", fire: 0.95, blizzard: 0.95, seed: 102, faces });
      const fy = ANCHORS.wideWindow.floorY; // 1620
      logSurface({ id: "floor", a: [-200, fy], b: [1280, fy] });

      const cam = { sc: lerp(1.02, 1.08, ease(p)), dx: lerp(0, -18, ease(p)), dy: lerp(0, 12, ease(p)) };

      let s = "";
      s += set.behindWindow;
      s += drawYuleCatWindow({
        mode: "outside",
        facing: -1,
        x: 755,
        y: 845,
        scale: 1.22,
        reach: 0.35,
        expr: "grin",
        jawOpen: lerp(0.18, 0.64, ease(p)),
        breathPhase: t * 0.55,
        t,
        seed: 12,
      });
      s += drawBreathMist(640, 865, { dir: -1, scale: 0.95, phase: t * 0.45, opacity: 0.52 });
      s += set.interiorWall + set.windowFrame + set.floorLights;
      s += drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 });

      s += drawYuleCatShadow({
        x: lerp(790, 485, ease(p)),
        y: 1585,
        scale: lerp(0.85, 1.18, ease(p)),
        facing: -1,
        opacity: lerp(0.32, 0.72, ease(p)),
        skewX: -24,
        scaleY: 0.48,
        ribSlits: true,
        seed: 22,
      });

      const st = drawHearthStool(420, fy, 1.02);
      s += st.svg;
      s += drawKnitting(438, 1498, 0.56, { loops: 12, tailLen: 0.9, flat: true, rot: -12 });
      s += drawYarnSkein(458, 1484, 0.52, { state: "intact" });
      s += drawCapelet(365, 1612, 0.78, { state: "dropped", claspOpen: true });

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(3.2));
      s0.pose.expr = { state: "fear", look: 0.85 };
      const solAt = { x: 315, y: fy, k: 110, yaw: s0.yaw, on: "floor" };
      s += drawSol(SOL, s0.pose, solAt, { capelet: "none" });
      regFace(x, SOL, s0.pose, solAt, cam, faces);

      s += set.foregroundTable;
      s += drawOilLamp(540, 310, 0.95, { anchor: "top", swayDeg: Math.sin(t * 2.2) * 4.5, flicker: t, faces });
      s += set.front;

      return camWrap(s, cam.sc, cam.dx, cam.dy) + post(x.shot);
    },
  },

  // =========================================================================
  // S03 — Sól Stunned Reaction & 1.2 s Tilt to Dropped Wool (3.5–6.2 s, L02 N, CAP_Y: 365)
  // =========================================================================
  {
    shot: 3,
    draw(t, x) {
      LK.resetIds(); resetIds();
      const p = clamp(x.u / x.dur);
      const tiltU = ease((p - 0.50) / 0.46);
      const panY = lerp(0, -680, tiltU);
      const cam = { sc: 1.01, dx: 0, dy: panY };
      const faces = [];

      const set = drawBadstofa("darkClose", t, { fire: 0.85, seed: 103, faces });
      logSurface({ id: "floor", a: [-200, 2900], b: [1280, 2900] });

      const winRect = { x: 640, y: 490 - panY * 0.85, w: 420, h: 520 };
      const clipId = `s03-win-clip`;

      let s = "";
      s += set.back;
      s += `<defs><clipPath id="${clipId}"><rect x="${winRect.x}" y="${winRect.y}" width="${winRect.w}" height="${winRect.h}"/></clipPath></defs>`;
      s += `<g clip-path="url(#${clipId})">`;
      s += `<rect x="${winRect.x}" y="${winRect.y}" width="${winRect.w}" height="${winRect.h}" fill="#0c1528"/>`;
      s += drawYuleCatHead({ x: 850, y: 745 - panY * 0.85, scale: 0.92, facing: -1, expr: "darkEyes", eyeSlit: 0.14, seed: 13 });
      s += drawSnowBlizzard(winRect, t, { intensity: 0.75, dir: -1, seed: 33 });
      s += `</g>`;
      s += drawCasementFrame(winRect, { windowState: "intact", seed: 63 });

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(3.0));
      s0.pose.expr = { state: "fear", look: 0.45 };
      const solAt = { x: 465, y: 2900, k: 435, yaw: s0.yaw, on: "floor" };
      s += drawSol(SOL, s0.pose, solAt, { capelet: "none", tear: 0.35 });
      if (tiltU < 0.7) {
        regFace(x, SOL, s0.pose, solAt, cam, faces);
      }

      // Lower view revealed by downward tilt
      const st = drawHearthStool(715, 2260, 1.55);
      s += st.svg;
      s += drawKnitting(675, 2065, 1.32, { loops: 12, tailLen: 0.92, flat: true, rot: -10 });
      s += drawYarnSkein(795, 2048, 1.15, { state: "intact" });
      s += drawCapelet(340, 2190, 1.55, { state: "dropped", claspOpen: true });

      s += set.front;

      return camWrap(s, cam.sc, cam.dx, cam.dy) + post(x.shot);
    },
  },

  // =========================================================================
  // S04 — Casement Sash Flung Wide & Amma Yanks Sól Back (6.2–7.5 s, L03 G, CAP_Y: 295)
  // =========================================================================
  {
    shot: 4,
    draw(t, x) {
      LK.resetIds(); resetIds();
      const p = clamp(x.u / x.dur);
      const faces = [];
      const set = drawBadstofa("wideWindow", t, { windowState: "ajar", tableState: "normal", fire: 0.95, blizzard: 1.35, seed: 104, faces });
      const fy = ANCHORS.wideWindow.floorY; // 1620
      logSurface({ id: "floor", a: [-200, fy], b: [1280, fy] });

      const shakeX = p < 0.35 ? Math.sin(p * 95) * 14 * (1 - p / 0.35) : 0;
      const cam = { sc: lerp(1.06, 1.02, ease(p)), dx: shakeX, dy: 0 };

      let s = "";
      s += set.behindWindow + set.interiorWall + set.windowFrame + set.floorLights;
      s += drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 });

      const st = drawHearthStool(445, fy, 1.02);
      s += st.svg;
      s += drawKnitting(425, 1498, 0.58, { loops: 12, tailLen: 0.9, flat: true });
      s += drawYarnSkein(472, 1484, 0.54, { state: "intact" });
      s += drawCapelet(330, 1612, 0.78, { state: "dropped", claspOpen: true });

      const Aa = actor(AMMA, { dir: 1 });
      const a0 = play(x.u * 1.1, Aa.reach(1.6));
      a0.pose.expr = { state: "scream", talk: x.talk("L03", t), look: 0.9 };
      const ammaAt = { x: 265 + a0.x * 116, y: fy, k: 116, yaw: a0.yaw, on: "floor" };
      s += drawAmma(AMMA, a0.pose, ammaAt);
      regFace(x, AMMA, a0.pose, ammaAt, cam, faces);

      const As = actor(SOL, { dir: -1 });
      const s0 = play(x.u * 1.0, As.run(1));
      s0.pose.expr = { state: "scream", look: -0.95 };
      const solAt = { x: 395 + s0.x * 108, y: fy, k: 108, yaw: s0.yaw, on: "floor" };
      s += drawSol(SOL, s0.pose, solAt, { capelet: "none" });
      regFace(x, SOL, s0.pose, solAt, cam, faces);

      s += set.foregroundTable;
      s += drawYuleCatWindow({
        mode: "reach",
        facing: -1,
        x: lerp(845, 675, ease(p)),
        y: 860,
        scale: 1.24,
        reach: lerp(0.45, 1.08, ease(p)),
        expr: "roar",
        jawOpen: 0.94,
        breathPhase: t * 0.9,
        t,
        seed: 14,
      });
      s += drawOilLamp(540, 310, 0.95, { anchor: "top", swayDeg: lerp(4, -18, ease(p)), flicker: t, faces });
      s += set.front;
      s += drawSnowBlizzard({ x: 350, y: 400, w: 720, h: 1020 }, t, { intensity: 1.1, dir: -1, seed: 44 });

      return camWrap(s, cam.sc, cam.dx, cam.dy) + post(x.shot);
    },
  },

  // =========================================================================
  // S05 — Hooked Claw Slashes Yarn Skein -> Crossbar Slammed Shut (7.5–10.5 s, L04 N, CAP_Y: 295)
  // =========================================================================
  {
    shot: 5,
    draw(t, x) {
      LK.resetIds(); resetIds();
      const p = clamp(x.u / x.dur);
      const ws = p < 0.65 ? "ajar" : "barred";
      const faces = [];
      const set = drawBadstofa("wideWindow", t, { windowState: ws, tableState: "normal", fire: 0.95, blizzard: p < 0.65 ? 1.2 : 0.65, seed: 105, faces });
      const fy = ANCHORS.wideWindow.floorY; // 1620
      logSurface({ id: "floor", a: [-200, fy], b: [1280, fy] });

      const slamShake = p >= 0.65 && p <= 0.82 ? Math.sin((p - 0.65) * 140) * 11 * (1 - (p - 0.65) / 0.17) : 0;
      const cam = { sc: lerp(1.03, 1.07, ease(clamp(p / 0.45))), dx: slamShake, dy: 0 };

      let s = "";
      s += set.behindWindow;
      if (ws === "barred") {
        s += drawYuleCatWindow({ mode: "outside", facing: -1, x: 840, y: 870, scale: 1.15, expr: "snarl", t, seed: 15 });
      }
      s += set.interiorWall + set.windowFrame + set.floorLights;
      s += drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 });

      const st = drawHearthStool(445, fy, 1.02);
      s += st.svg;
      s += drawKnitting(425, 1498, 0.60, { loops: 12, tailLen: p < 0.28 ? 0.92 : 0.60, flat: true });
      s += drawCapelet(315, 1612, 0.78, { state: "dropped", claspOpen: true });

      // Single red yarn skein: intact -> slashed -> yanked into blizzard snow -> gone after slam
      if (p < 0.22) {
        s += drawYarnSkein(472, 1484, 0.56, { state: "intact" });
      } else if (p < 0.36) {
        s += drawYarnSkein(472, 1484, 0.58, { state: "slashed" });
      } else if (p < 0.65) {
        const yU = ease((p - 0.36) / 0.29);
        s += drawYarnSkein(lerp(475, 985, yU), lerp(1480, 860, yU), lerp(0.58, 0.42, yU), { state: "yanked", pullProgress: yU, pullAngle: -32 });
      }

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.hideFace(3.2));
      const solAt = { x: 215, y: fy, k: 108, yaw: s0.yaw, on: "floor" };
      s += drawSol(SOL, s0.pose, solAt, { capelet: "none" });
      regFace(x, SOL, s0.pose, solAt, cam, faces);

      const Aa = actor(AMMA, { dir: 1 });
      const a0 = play(x.u, Aa.run(1), Aa.reach(1.8));
      a0.pose.expr = { state: "stern", look: 0.9 };
      const ammaAt = { x: 355 + a0.x * 116, y: fy, k: 116, yaw: a0.yaw, on: "floor" };
      s += drawAmma(AMMA, a0.pose, ammaAt);
      regFace(x, AMMA, a0.pose, ammaAt, cam, faces);

      s += set.foregroundTable;
      if (p < 0.62) {
        const swU = p < 0.28 ? clamp(p / 0.28) : clamp(1 - (p - 0.28) / 0.34);
        s += drawYuleCatPaw({
          x: lerp(905, 495, swU),
          y: lerp(960, 1445, swU),
          scale: 1.22,
          rot: lerp(-48, 34, swU),
          spread: 0.88,
          slash: 0.55,
          side: -1,
          wrist: true,
          seed: 55,
        });
      }
      s += drawOilLamp(540, 310, 0.95, { anchor: "top", swayDeg: Math.sin(t * 3.8) * 11, flicker: t, faces });
      s += set.front;

      return camWrap(s, cam.sc, cam.dx, cam.dy) + post(x.shot);
    },
  },

  // =========================================================================
  // S06 — VALLEY 1: Creeping Roof Paws, One Cape vs Needles (10.5–13.7 s, L05 N, CAP_Y: 365)
  // =========================================================================
  {
    shot: 6,
    draw(t, x) {
      LK.resetIds(); resetIds();
      const p = clamp(x.u / x.dur);
      const faces = [];
      const set = drawBadstofa("wideWindow", t, {
        windowState: "barred",
        tableState: "normal",
        fire: 0.9,
        blizzard: 0.45,
        dustT: x.u * 1.15,
        dustAmt: 0.95,
        seed: 106,
        faces,
      });
      const fy = ANCHORS.wideWindow.floorY; // 1620
      logSurface({ id: "floor", a: [-200, fy], b: [1280, fy] });

      const jolt = roofJolt(p, [0.22, 0.56, 0.86], 2.5);
      const cam = { sc: lerp(1.02, 1.05, ease(p)), dx: 0, dy: lerp(0, 18, ease(p)) + jolt };

      let s = "";
      s += set.back;
      s += drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 7 });

      const st = drawHearthStool(468, fy, 1.04);
      s += st.svg;
      s += drawKnitting(468, 1495, 0.68, { loops: 12, tailLen: 0.58, flat: true, rot: -8 });

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.lookUp(3.4));
      s0.pose.expr = { state: "fear", up: 0.9 };
      const solAt = { x: 225, y: fy, k: 110, yaw: s0.yaw, on: "floor" };
      s += drawSol(SOL, s0.pose, solAt, { capelet: "none" });
      regFace(x, SOL, s0.pose, solAt, cam, faces);

      const Aa = actor(AMMA, { dir: 1 });
      const a0 = play(x.u, Aa.lookUp(3.4));
      a0.pose.expr = { state: "fear", up: 0.85 };
      const ammaAt = { x: 350, y: fy, k: 118, yaw: a0.yaw, on: "floor" };
      const wrist = nearWrist(AMMA, a0.pose, ammaAt);
      const cScale = 0.82;
      const gOff = capeletGrips(0, 0, cScale, { state: "held" }).topGrip;
      s += drawAmma(AMMA, a0.pose, ammaAt);
      s += drawCapelet(wrist[0] - gOff[0], wrist[1] - gOff[1], cScale, { state: "held", claspOpen: true });
      regFace(x, AMMA, a0.pose, ammaAt, cam, faces);

      s += set.foregroundTable;
      s += drawOilLamp(540, 310, 0.98, { anchor: "top", swayDeg: Math.sin(t * 1.9) * 7.5, flicker: t, faces });
      s += set.front;

      return camWrap(s, cam.sc, cam.dx, cam.dy) + post(x.shot);
    },
  },

  // =========================================================================
  // S07 — COMMENT MAGNET #1: Draping Capelet & Sól's Guilty Confession (13.7–17.0 s, L06 K, CAP_Y: 365)
  // =========================================================================
  {
    shot: 7,
    draw(t, x) {
      LK.resetIds(); resetIds();
      const p = clamp(x.u / x.dur);
      const faces = [];
      const set = drawBadstofa("hearthClose", t, { fire: 0.9, dustT: x.u * 1.2, dustAmt: 0.78, seed: 107, faces });
      const fy = ANCHORS.hearthClose.floorY; // 1685
      logSurface({ id: "floor", a: [-200, fy], b: [1280, fy] });

      const jolt = roofJolt(p, [0.25, 0.62, 0.92], 3.0);
      const cam = { sc: lerp(1.01, 1.07, ease(p)), dx: 0, dy: jolt };

      let s = "";
      s += set.back;
      s += drawWallClock(685, 540, 0.92, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 7 });
      const st = drawHearthStool(880, fy, 1.12);
      s += st.svg;
      s += drawKnitting(880, 1552, 0.78, { loops: 12, tailLen: 0.58, flat: true, rot: -10 });

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(3.5));
      s0.pose.expr = { state: "fear", talk: x.talk("L06", t), look: 0.65, up: 0.2 };
      const solAt = { x: 525, y: fy, k: 146, yaw: s0.yaw, on: "floor" };
      s += drawSol(SOL, s0.pose, solAt, { capelet: "draped", tear: 0.55 });
      regFace(x, SOL, s0.pose, solAt, cam, faces);

      const Aa = actor(AMMA, { dir: -1 });
      const a0 = play(x.u, Aa.reach(3.4));
      a0.pose.expr = { state: "stern", look: -0.75 };
      const ammaAt = { x: 755, y: fy, k: 152, yaw: a0.yaw, on: "floor" };
      s += drawAmma(AMMA, a0.pose, ammaAt);
      regFace(x, AMMA, a0.pose, ammaAt, cam, faces);

      s += drawOilLamp(760, 190, 0.92, { anchor: "top", swayDeg: Math.sin(t * 2.1) * 6, flicker: t, faces });
      s += set.front;

      return camWrap(s, cam.sc, cam.dx, cam.dy) + post(x.shot);
    },
  },

  // =========================================================================
  // S08 — Roof-Stop Dead Hush (0.5 s) -> Glass Frost-Crack (1.0 s) (17.0–18.5 s, SFX, CAP_Y: 365)
  // =========================================================================
  {
    shot: 8,
    draw(t, x) {
      LK.resetIds(); resetIds();
      const p = clamp(x.u / x.dur);
      const faces = [];

      if (p < 0.34) {
        const bU = p / 0.34;
        const set = drawBadstofa("raftersOverhead", t, { dustT: 0.1, dustAmt: lerp(0.45, 0, bU), seed: 108, faces });
        const sc = lerp(1.01, 1.04, bU);
        let s = set.back;
        s += drawOilLamp(540, 775, 1.35, { anchor: "top", swayDeg: 0, flicker: t * 0.2, faces });
        s += set.front;
        return camWrap(s, sc, 0, 0) + post(x.shot);
      }

      const cU = ease((p - 0.34) / 0.66);
      const set = drawBadstofa("wideWindow", t, {
        windowState: "cracked",
        tableState: "normal",
        crackProgress: cU,
        fire: 0.7,
        blizzard: 1.15,
        seed: 108,
        faces,
      });
      const sc = lerp(1.52, 1.66, cU);
      let s = set.behindWindow;
      s += drawYuleCatHead({ x: 765, y: 785, scale: 1.18, facing: -1, expr: "darkEyes", eyeSlit: lerp(0.28, 0.10, cU), seed: 18 });
      s += set.interiorWall + set.windowFrame + set.foregroundTable + set.front;
      return camWrap(s, sc, -225, 155) + post(x.shot);
    },
  },
];
