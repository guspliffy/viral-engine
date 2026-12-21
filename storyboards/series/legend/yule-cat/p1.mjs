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
        clawScratches: false,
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
      const shrugWave = Math.sin(p * Math.PI);
      s0.pose.expr = { state: p < 0.3 ? "calm" : "fear", look: 0.85 };
      s0.pose.pitch = (s0.pose.pitch ?? 0) + lerp(-2, 7, ease(p));
      s0.pose.head = { ...s0.pose.head, yaw: lerp(8, 22, ease(p)), nod: lerp(-3, -9, ease(p)) };
      // Subtle shoulder/hand shrug motion as she slips the itchy capelet off beside the stool
      for (const side of ["L", "R"]) {
        const h = s0.pose.hands?.[side];
        if (h?.at) {
          const lift = (side === "R" ? 0.20 : 0.14) * shrugWave;
          const back = (side === "R" ? -0.10 : -0.06) * ease(p);
          s0.pose.hands[side] = { ...h, at: [h.at[0], h.at[1] + lift, h.at[2] + back] };
        }
      }
      const solAt = { x: 358, y: fy, k: 114, yaw: s0.yaw, on: "floor" };
      s += drawSol(SOL, s0.pose, solAt, { capelet: "shrug", capeletShrug: lerp(0.10, 1.0, ease(p)) });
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
        clawScratches: false,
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

      const st = drawHearthStool(425, fy, 1.02);
      s += st.svg;
      s += drawKnitting(408, st.topY - 6, 0.56, { loops: 12, tailLen: 0.9, flat: true, rot: -12 });
      s += drawYarnSkein(450, st.topY - 22, 0.52, { state: "intact" });
      // Dropped crimson capelet ~170 px clear of Sól's boots, resting beside the stool legs
      s += drawCapelet(446, fy + 26, 0.78, { state: "dropped", claspOpen: true });

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(3.2));
      const br = Math.sin(x.u * 4.2);
      s0.pose.expr = { state: "fear", look: 0.85 };
      s0.pose.pitch = (s0.pose.pitch ?? 0) + lerp(-2, -6.5, ease(p)) + br * 1.1;
      s0.pose.head = { ...s0.pose.head, yaw: lerp(6, 16, ease(p)), nod: lerp(-3, -9, ease(p)) + br * 1.4 };
      const solAt = { x: 272, y: fy, k: 110, yaw: s0.yaw, on: "floor" };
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
      const tiltU = ease((p - 0.46) / 0.50);
      const cam = {
        sc: lerp(2.00, 1.48, tiltU),
        dx: lerp(162, 138, tiltU),
        dy: lerp(-36, -148, tiltU),
      };
      const faces = [];

      const set = drawBadstofa("wideWindow", t, {
        windowState: "intact",
        tableState: "normal",
        fire: 0.92,
        blizzard: 0.85,
        seed: 103,
        faces,
      });
      const fy = ANCHORS.wideWindow.floorY; // 1620
      logSurface({ id: "floor", a: [-200, fy], b: [1280, fy] });

      let s = "";
      s += set.behindWindow;
      // Blazing amber eyes in organic Frost-Stalker silhouette outside the frosted pane behind Sól
      s += drawYuleCatHead({
        x: 568,
        y: 922,
        scale: 0.78,
        facing: -1,
        expr: "darkEyes",
        eyeSlit: lerp(0.18, 0.12, p),
        neck: true,
        bust: true,
        seed: 13,
      });
      s += set.interiorWall + set.windowFrame + set.floorLights;
      s += drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 });

      // Grounded hearth stool at true world scale matching S01/S02 + knitting & yarn skein resting ON stool
      const st = drawHearthStool(425, fy, 1.08);
      s += st.svg;
      s += drawKnitting(406, st.topY - 6, 0.62, { loops: 12, tailLen: 0.92, flat: true, rot: -10 });
      s += drawYarnSkein(450, st.topY - 22, 0.56, { state: "intact" });
      // Dropped crimson capelet resting solidly on the floorboards beside the stool, clear of Sól's boots
      s += drawCapelet(438, fy + 28, 0.86, { state: "dropped", claspOpen: true });

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(3.0));
      const br = Math.sin(x.u * 3.6);
      s0.pose.expr = { state: "fear", look: 0.55 };
      s0.pose.pitch = (s0.pose.pitch ?? 0) + br * 0.9;
      s0.pose.head = { ...s0.pose.head, yaw: lerp(10, 4, tiltU), nod: lerp(-2, 12, tiltU) + br * 1.1 };
      const solAt = { x: 274, y: fy, k: 126, yaw: s0.yaw, on: "floor" };
      s += drawSol(SOL, s0.pose, solAt, { capelet: "none", tear: 0.35 });
      regFace(x, SOL, s0.pose, solAt, cam, faces);

      s += set.foregroundTable;
      s += drawOilLamp(540, 310, 0.95, { anchor: "top", swayDeg: Math.sin(t * 2.2) * 3.5, flicker: t, faces });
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
      s += set.behindWindow;
      // Beast's black torso/shoulders stay strictly BEHIND right window frame & wall plank; head/forepaw fill open left casement
      s += drawYuleCatWindow({
        mode: "reach",
        facing: -1,
        x: lerp(835, 735, ease(p)),
        y: 855,
        scale: 1.22,
        reach: lerp(0.38, 0.98, ease(p)),
        expr: "roar",
        jawOpen: 0.94,
        breathPhase: t * 0.9,
        clawScratches: false,
        t,
        seed: 14,
      });
      s += set.interiorWall + set.windowFrame + set.floorLights;
      // Swirling polar breath mist pouring inward through the flung-open left casement
      s += drawBreathMist(595, 845, { dir: -1, scale: 1.02, phase: t * 0.85, opacity: 0.56 });
      s += drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 });

      const st = drawHearthStool(450, fy, 1.02);
      s += st.svg;
      s += drawKnitting(430, st.topY - 6, 0.58, { loops: 12, tailLen: 0.9, flat: true });
      s += drawYarnSkein(476, st.topY - 22, 0.54, { state: "intact" });
      // Dropped crimson capelet beside stool, cleanly clear of Amma & Sól's boots
      s += drawCapelet(448, fy + 28, 0.78, { state: "dropped", claspOpen: true });

      // Sól planted ~186 px right of Amma (100% clear silhouettes), recoiling away from the roaring beast
      const As = actor(SOL, { dir: -1 });
      const s0 = play(x.u, As.stand(2.0));
      s0.pose.expr = { state: "scream", look: -0.95 };
      s0.pose.pitch = (s0.pose.pitch ?? 0) + lerp(2, 8, ease(p));
      s0.pose.head = { ...s0.pose.head, yaw: lerp(-18, -28, ease(p)), nod: -8 };
      const solAt = { x: 348, y: fy, k: 108, yaw: s0.yaw, on: "floor" };
      const Gs = sampleBody(SOL, s0.pose, solAt);
      const solSh = Gs.R.P.shoulderL[0] <= Gs.R.P.shoulderR[0] ? Gs.R.P.shoulderL : Gs.R.P.shoulderR;

      // Amma planted at x = 162, cleanly reaching angled down onto Sól's near shoulder to pull her back
      const Aa = actor(AMMA, { dir: 1 });
      const ammaBaseX = 162;
      const ammaK = 114;
      const tgtX = (solSh[0] - ammaBaseX) / ammaK;
      const tgtY = (fy - (solSh[1] + 6)) / ammaK;
      const aState = reachTo(Aa, Aa.rest(x.u), "R", () => [tgtX, tgtY], {
        t: x.u,
        t0: 0,
        t1: x.dur + 0.8,
        ramp: 0.50,
        pose: "hold",
        step: false,
        lean: 5,
      });
      aState.pose.expr = { state: "scream", talk: x.talk("L03", t), look: 0.9 };
      const ammaAt = { x: ammaBaseX + aState.x * ammaK, y: fy, k: ammaK, yaw: aState.Y, on: "floor" };

      s += drawSol(SOL, s0.pose, solAt, { capelet: "none" });
      regFace(x, SOL, s0.pose, solAt, cam, faces);
      s += drawAmma(AMMA, aState.pose, ammaAt);
      regFace(x, AMMA, aState.pose, ammaAt, cam, faces);

      s += set.foregroundTable;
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
      // Cat visibly crouched outside the right glazed pane both while reaching in and after window is barred
      s += drawYuleCatWindow({
        mode: "outside",
        facing: -1,
        x: ws === "barred" ? 840 : 882,
        y: ws === "barred" ? 870 : 855,
        scale: 1.16,
        expr: "snarl",
        clawScratches: false,
        t,
        seed: 15,
      });
      s += set.interiorWall + set.windowFrame + set.floorLights;
      s += drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 });

      const st = drawHearthStool(465, fy, 1.02);
      const knitX = 442, knitY = st.topY - 6;
      const skeinX = 488, skeinY = st.topY - 22;
      s += st.svg;
      s += drawKnitting(knitX, knitY, 0.60, { loops: 12, tailLen: p < 0.28 ? 0.92 : 0.60, flat: true });
      // Dropped crimson capelet resting beside stool legs, clear of Sól & Amma's boots
      s += drawCapelet(438, fy + 28, 0.78, { state: "dropped", claspOpen: true });

      // Single red yarn skein: intact -> slashed on stool -> whipped smoothly out open casement on taut crimson line -> gone after slam
      let ballX = skeinX, ballY = skeinY;
      if (p < 0.22) {
        s += drawYarnSkein(skeinX, skeinY, 0.56, { state: "intact" });
      } else if (p < 0.34) {
        s += drawYarnSkein(skeinX, skeinY, 0.58, { state: "slashed" });
      } else if (p < 0.65) {
        const yU = ease((p - 0.34) / 0.31);
        ballX = lerp(skeinX, 745, yU);
        ballY = lerp(skeinY, 855, yU) - Math.sin(yU * Math.PI) * 55;
        // Bold taut crimson yarn strand snapping from knitting needles on stool straight to the whipped red ball
        const midX = lerp(knitX + 26, ballX, 0.52) + 18 * (1 - yU);
        const midY = lerp(knitY - 6, ballY, 0.48) - 24 * Math.sin(yU * Math.PI);
        const strandD = `M${(knitX + 24).toFixed(1)},${(knitY - 6).toFixed(1)} Q${midX.toFixed(1)},${midY.toFixed(1)} ${ballX.toFixed(1)},${ballY.toFixed(1)}`;
        s += `<path d="${strandD}" fill="none" stroke="${INK}" stroke-width="6.4" stroke-linecap="round" opacity="0.92"/>`;
        s += `<path d="${strandD}" fill="none" stroke="${E.woolRed}" stroke-width="3.4" stroke-linecap="round"/>`;
        s += drawYarnSkein(ballX, ballY, lerp(0.58, 0.48, yU), { state: "yanked", pullProgress: yU, pullAngle: -44 });
      }

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.hideFace(3.2));
      const solAt = { x: 178, y: fy, k: 108, yaw: s0.yaw, on: "floor" };
      s += drawSol(SOL, s0.pose, solAt, { capelet: "none" });
      regFace(x, SOL, s0.pose, solAt, cam, faces);

      const Aa = actor(AMMA, { dir: 1 });
      const a0 = play(x.u, Aa.stand(1.1), Aa.reach(2.1));
      a0.pose.expr = { state: "stern", look: 0.9 };
      const ammaAt = { x: 302 + a0.x * 116, y: fy, k: 116, yaw: a0.yaw, on: "floor" };
      s += drawAmma(AMMA, a0.pose, ammaAt);
      regFace(x, AMMA, a0.pose, ammaAt, cam, faces);

      s += set.foregroundTable;

      // Reaching shaggy forearm & hooked claws cleanly anchored behind central casement mullion & top frame (ZERO floating stump!)
      if (p < 0.65) {
        const swU = p < 0.28 ? ease(p / 0.28) : 1 - ease((p - 0.28) / 0.37);
        const pawX = lerp(745, 582, swU);
        const pawY = lerp(920, 1322, swU);
        const pawRot = lerp(31, 37, swU);
        const pawClip = "s05-paw-open";
        s += `<defs><clipPath id="${pawClip}"><path d="M0,426 L758,426 L758,1215 L1080,1215 L1080,1920 L0,1920 Z"/></clipPath></defs>`;
        s += `<g clip-path="url(#${pawClip})">`;
        s += drawYuleCatPaw({
          x: pawX,
          y: pawY,
          scale: 1.12,
          rot: pawRot,
          spread: 0.88,
          slash: 0.58,
          side: -1,
          wrist: true,
          armLen: 3.0,
          armBend: 18,
          clawScratches: false,
          seed: 55,
        });
        s += `</g>`;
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
        dustT: x.u,
        dustAmt: 0.75,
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

      const st = drawHearthStool(478, fy, 1.04);
      s += st.svg;
      s += drawKnitting(478, st.topY - 6, 0.68, { loops: 12, tailLen: 0.58, flat: true, rot: -8 });

      const br = Math.sin(x.u * 2.8);
      // Offset Sól ~75 px further left of Amma so silhouettes read cleanly apart
      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.lookUp(3.4));
      s0.pose.expr = { state: "fear", up: 0.9 };
      s0.pose.pitch = (s0.pose.pitch ?? 0) + br * 1.4;
      s0.pose.head = { ...s0.pose.head, nod: lerp(-10, -18, ease(p)) + br * 2.0, yaw: lerp(8, 18, ease(p)) };
      const solAt = { x: 175, y: fy, k: 110, yaw: s0.yaw, on: "floor" };
      s += drawSol(SOL, s0.pose, solAt, { capelet: "none" });
      regFace(x, SOL, s0.pose, solAt, cam, faces);

      const Aa = actor(AMMA, { dir: 1 });
      const a0 = play(x.u, Aa.lookUp(3.4));
      a0.pose.expr = { state: "fear", up: 0.85 };
      a0.pose.pitch = (a0.pose.pitch ?? 0) + br * 1.1;
      a0.pose.head = { ...a0.pose.head, nod: lerp(-8, -16, ease(p)) + br * 1.6, yaw: lerp(6, 15, ease(p)) };
      const ammaAt = { x: 372, y: fy, k: 118, yaw: a0.yaw, on: "floor" };
      const wrist = nearWrist(AMMA, a0.pose, ammaAt);
      const cScale = 0.95;
      const gOff = capeletGrips(0, 0, cScale, { state: "held" }).topGrip;
      s += drawAmma(AMMA, a0.pose, ammaAt);
      s += drawCapelet(wrist[0] - gOff[0], wrist[1] - gOff[1], cScale, { state: "held", claspOpen: true });
      regFace(x, AMMA, a0.pose, ammaAt, cam, faces);

      s += set.foregroundTable;
      // Lamp-lit sifting roof dust motes clearly visible drifting downward under the swaying brass lamp
      for (let i = 0; i < 24; i++) {
        const u0 = LK.hash(601 + i * 17.3);
        const v0 = LK.hash(709 + i * 11.7);
        const spd = 0.22 + LK.hash(811 + i * 7.1) * 0.28;
        const dx = 310 + u0 * 440 + Math.sin(x.u * 2.1 + i * 1.4) * 14;
        const dy = 290 + (((v0 + x.u * spd) % 1) + 1) % 1 * 760;
        const r = 1.9 + LK.hash(913 + i * 5.3) * 2.6;
        const op = 0.34 + LK.hash(977 + i * 3.9) * 0.38;
        s += `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="${r.toFixed(1)}" fill="#dfd0b0" opacity="${op.toFixed(2)}"/>`;
      }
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
      const st = drawHearthStool(925, fy, 1.08);
      s += st.svg;
      s += drawKnitting(925, st.topY - 6, 0.74, { loops: 12, tailLen: 0.58, flat: true, rot: -10 });

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(3.5));
      s0.pose.expr = { state: "fear", talk: x.talk("L06", t), look: 0.65, up: 0.2 };
      const solAt = { x: 465, y: fy, k: 146, yaw: s0.yaw, on: "floor" };
      const Gs = sampleBody(SOL, s0.pose, solAt);
      const solSh = Gs.R.P.shoulderR[0] >= Gs.R.P.shoulderL[0] ? Gs.R.P.shoulderR : Gs.R.P.shoulderL;

      // Separate Amma ~85 px right of Sól; gently lower capelet onto Sól's shoulders (0..0.45), then draped (0.45..1.0)
      const Aa = actor(AMMA, { dir: -1 });
      const ammaBaseX = 785;
      const ammaK = 152;
      const dropU = ease(clamp(p / 0.45));
      const holdX = lerp(ammaBaseX - 155, solSh[0] + 16, dropU);
      const holdY = lerp(solSh[1] - 88, solSh[1] + 10, dropU);
      const tgtX = (holdX - ammaBaseX) / ammaK;
      const tgtY = (fy - holdY) / ammaK;
      const aState = reachTo(Aa, Aa.rest(x.u), "L", () => [tgtX, tgtY], {
        t: x.u,
        t0: 0,
        t1: x.dur - 0.15,
        ramp: 0.45,
        pose: "hold",
        step: false,
        lean: 5,
      });
      aState.pose.expr = { state: "stern", look: -0.75 };
      const ammaAt = { x: ammaBaseX + aState.x * ammaK, y: fy, k: ammaK, yaw: aState.Y, on: "floor" };

      const capeState = p < 0.45 ? "none" : "draped";
      s += drawSol(SOL, s0.pose, solAt, { capelet: capeState, tear: 0.55 });
      regFace(x, SOL, s0.pose, solAt, cam, faces);

      s += drawAmma(AMMA, aState.pose, ammaAt);
      regFace(x, AMMA, aState.pose, ammaAt, cam, faces);

      if (p < 0.45) {
        const Ga = sampleBody(AMMA, aState.pose, ammaAt);
        const wL = Ga.R.P.wristL;
        const cScale = lerp(1.06, 1.18, dropU);
        const gOff = capeletGrips(0, 0, cScale, { state: "held" }).topGrip;
        s += drawCapelet(wL[0] - gOff[0], wL[1] - gOff[1], cScale, { state: "held", claspOpen: true });
      }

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
        const bU = clamp(p / 0.34);
        const halt = ease(bU);
        const set = drawBadstofa("raftersOverhead", t, {
          dustT: lerp(0.18, 0.34, halt),
          dustAmt: lerp(0.75, 0.06, halt),
          seed: 108,
          faces,
        });
        const sc = lerp(1.16, 1.24, halt);
        let s = set.back;
        s += drawOilLamp(540, 775, 1.38, { anchor: "top", swayDeg: lerp(3.4, 0, halt), flicker: t * 0.15, faces });
        s += set.front;
        return camWrap(s, sc, 0, 125) + post(x.shot);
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
      const wr = ANCHORS.wideWindow.windowRect;
      const sc = lerp(1.52, 1.66, cU);
      let s = set.behindWindow;
      // Organic pointed-ear Frost-Stalker Yule Cat head & shoulders strictly behind windowFrame (eyes cleanly above muntin!)
      s += drawYuleCatHead({
        x: 765,
        y: 762,
        scale: 1.16,
        facing: -1,
        expr: "darkEyes",
        eyeSlit: lerp(0.26, 0.10, cU),
        neck: true,
        bust: true,
        seed: 18,
      });
      s += set.interiorWall + set.windowFrame;
      // Preserve the heavy timber crossbar from S05–S07 barred casement over the frost-cracking glass
      const barY = wr.y + wr.h * 0.56;
      s += `<rect x="${(wr.x - 16).toFixed(1)}" y="${(barY - 14).toFixed(1)}" width="${(wr.w + 32).toFixed(1)}" height="28" rx="4" fill="${E.rafter}" stroke="${INK}" stroke-width="3.4"/>`;
      s += `<path d="M${(wr.x - 10).toFixed(1)},${(barY - 8).toFixed(1)} L${(wr.x + wr.w + 10).toFixed(1)},${(barY - 8).toFixed(1)}" stroke="${E.rafterHi}" stroke-width="2.4" opacity="0.52"/>`;
      s += `<rect x="${(wr.x + 14).toFixed(1)}" y="${(barY - 22).toFixed(1)}" width="16" height="44" rx="2" fill="${E.ironLatch}" stroke="${INK}" stroke-width="2.6"/>`;
      s += `<rect x="${(wr.x + wr.w - 30).toFixed(1)}" y="${(barY - 22).toFixed(1)}" width="16" height="44" rx="2" fill="${E.ironLatch}" stroke="${INK}" stroke-width="2.6"/>`;
      s += set.foregroundTable + set.front;
      return camWrap(s, sc, -225, 155) + post(x.shot);
    },
  },
];
