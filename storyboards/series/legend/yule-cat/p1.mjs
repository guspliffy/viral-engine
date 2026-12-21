// The Yule Cat (Jólakötturinn, Icelandic folklore) — Slice P1 (Shots S01–S08)
// Rebuilt strictly from the filled visual-hook spec. Deterministic math only.
import * as LK from "../../../../tools/svg2d/lib/legend-yule-look.mjs";
import { drawBadstofa, drawSnowBlizzard, drawCasementFrame, ANCHORS } from "../../../../tools/svg2d/lib/legend-yule-sets.mjs";
import {
  makeSol, makeAmma, drawSol, drawAmma, sampleBody, actor, reachTo, holdProp,
  drawCapelet, capeletGrips, drawKnitting, drawYarnSkein, drawWallClock,
  drawOilLamp, drawHearthStool, resetIds,
} from "../../../../tools/svg2d/lib/legend-yule-cast.mjs";
import {
  drawYuleCatStalk, drawYuleCatWindow, drawYuleCatHead, drawYuleCatPaw,
  drawYuleCatShadow, drawBreathMist,
} from "../../../../tools/svg2d/lib/legend-yule-creature.mjs";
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
  // S01 — Exterior Roof Gut-Punch (0.00–0.77 s, NO VO, GLASS_SCRAPE @ 0.32 s)
  // =========================================================================
  {
    shot: 1,
    draw(t, x) {
      LK.resetIds(); resetIds();
      const p = clamp(x.u / Math.max(0.001, x.dur));
      LK.shotMood(x.shot, p);

      const set = drawBadstofa("exteriorRoof", t, { windowState: "intact", blizzard: 1.15, seed: 101 });
      const tremor = p >= 0.40 ? Math.sin(p * 78) * 9 * (1 - p) : 0;
      const cam = { sc: lerp(1.06, 1.22, ease(p)), dx: tremor, dy: lerp(18, -75, ease(p)) };

      let s = "";
      s += set.behindWindow;

      // Tiny warm Sól silhouette visible inside the glowing golden cottage window (painterly interior silhouette, zero rig-log collision)
      const shrugOff = lerp(0, 18, ease(p));
      s += `<defs><clipPath id="s01-win"><rect x="356" y="1216" width="368" height="298"/></clipPath></defs>`;
      s += `<g clip-path="url(#s01-win)" opacity="0.88">`;
      s += `<ellipse cx="525" cy="1378" rx="22" ry="25" fill="#4e2e1e"/>`;
      s += `<path d="M495,1404 Q525,1394 555,1404 L570,1525 L480,1525 Z" fill="#4e2e1e"/>`;
      s += `<path d="M${(488 - shrugOff * 0.4).toFixed(1)},${(1408 + shrugOff).toFixed(1)} Q525,${(1398 + shrugOff).toFixed(1)} ${(552 - shrugOff * 0.3).toFixed(1)},${(1414 + shrugOff).toFixed(1)} L${(564 - shrugOff * 0.5).toFixed(1)},${(1472 + shrugOff).toFixed(1)} L${(476 - shrugOff * 0.6).toFixed(1)},${(1468 + shrugOff).toFixed(1)} Z" fill="${E.woolRed}" opacity="0.92"/>`;
      s += `</g>`;

      s += set.interiorWall + set.windowFrame + set.floorLights;

      // Colossal house-sized Frost-Stalker Yule Cat crouched atop snowy eaves sweeping paw over glowing window
      s += drawYuleCatStalk({
        owner: "yulecatRoof",
        mode: "roofEaves",
        x: 538,
        y: 1152,
        scale: 1.38,
        facing: -1,
        expr: "roar",
        jawOpen: lerp(0.45, 0.94, ease(p)),
        pawRaise: lerp(0.18, 0.98, ease(p)),
        rim: 1.05,
        breathPhase: t * 0.9,
        t,
        seed: 11,
      });

      s += set.front;

      return camWrap(s, cam.sc, cam.dx, cam.dy) + post(x.shot);
    },
  },

  // =========================================================================
  // S02 — 75%-Screen Face-to-Face Window Portrait (0.77–4.93 s, L01 N)
  // =========================================================================
  {
    shot: 2,
    draw(t, x) {
      LK.resetIds(); resetIds();
      const p = clamp(x.u / Math.max(0.001, x.dur));
      LK.shotMood(x.shot, p);
      const faces = [];

      const set = drawBadstofa("windowFaceSplit", t, { windowState: "intact", fire: 1.1, blizzard: 1.0, seed: 102, faces });
      const cam = { sc: lerp(1.01, 1.08, ease(p)), dx: lerp(0, -10, ease(p)), dy: lerp(0, -14, ease(p)) };

      let s = "";
      s += set.behindWindow;

      // Giant Yule Cat bone-white skull mask & blazing amber eyes flanking central mullion behind Sól
      s += `<defs><clipPath id="s02-win"><rect x="42" y="176" width="733" height="1253"/></clipPath></defs>`;
      s += `<g clip-path="url(#s02-win)">`;
      s += drawYuleCatHead({
        x: 408,
        y: 635,
        scale: 2.08,
        facing: 1,
        yaw: 0.16,
        tilt: 5,
        expr: "grin",
        eyeSlit: lerp(0.24, 0.11, ease(p)),
        jawOpen: lerp(0.18, 0.72, ease(p)),
        neck: true,
        bust: true,
        mist: true,
        rim: 0.98,
        breathPhase: t * 0.55,
        seed: 12,
      });
      s += `</g>`;

      s += set.interiorWall + set.windowFrame + set.floorLights;

      const fy = 2110;
      logSurface({ id: "floor", a: [-200, fy], b: [1400, fy] });

      const st = drawHearthStool(575, 1985, 1.36);
      s += st.svg;
      s += drawCapelet(575, st.topY + 14, 1.25, { state: "dropped", claspOpen: true });

      const As = actor(SOL, { dir: -1 });
      const s0 = play(x.u, As.stand(4.5));
      const br = Math.sin(x.u * 4.0);
      s0.pose.expr = { state: "fear", look: -0.95 };
      s0.pose.head = { ...s0.pose.head, yaw: lerp(-8, -18, ease(p)), nod: lerp(-2, -8, ease(p)) + br * 1.2 };
      const solAt = { x: 825, y: fy, k: 228, yaw: -32, on: "floor" };
      s += drawSol(SOL, s0.pose, solAt, { capelet: "none", tear: 0.35 });
      regFace(x, SOL, s0.pose, solAt, cam, faces);

      s += set.front;

      return camWrap(s, cam.sc, cam.dx, cam.dy) + post(x.shot);
    },
  },

  // =========================================================================
  // S03 — Icelandic Gift Tradition -> Lurking Window Shadow (4.93–9.83 s, L02 N)
  // =========================================================================
  {
    shot: 3,
    draw(t, x) {
      LK.resetIds(); resetIds();
      const p = clamp(x.u / Math.max(0.001, x.dur));
      LK.shotMood(x.shot, p);
      const faces = [];

      const tiltU = ease(clamp((p - 0.44) / 0.48));
      const cam = { sc: lerp(1.26, 1.02, tiltU), dx: lerp(-115, 8, tiltU), dy: lerp(-105, 12, tiltU) };
      const set = drawBadstofa("windowFaceSplit", t, {
        windowState: "intact",
        fire: lerp(1.25, 0.85, tiltU),
        blizzard: lerp(0.55, 0.95, tiltU),
        seed: 103,
        faces,
      });

      let s = "";
      s += set.behindWindow;

      s += `<defs><clipPath id="s03-win"><rect x="42" y="176" width="733" height="1253"/></clipPath></defs>`;
      s += `<g clip-path="url(#s03-win)">`;
      s += drawYuleCatHead({
        x: lerp(180, 408, tiltU),
        y: 655,
        scale: 1.88,
        facing: 1,
        expr: "darkEyes",
        eyeSlit: lerp(0.24, 0.11, tiltU),
        neck: true,
        bust: true,
        rim: 0.95,
        seed: 13,
      });
      s += `</g>`;

      s += set.interiorWall + set.windowFrame + set.floorLights;

      const fy = 2040;
      logSurface({ id: "floor", a: [-200, fy], b: [1400, fy] });

      const st = drawHearthStool(755, 1960, 1.38);
      s += st.svg;
      s += drawKnitting(735, st.topY - 6, 0.86, { loops: 12, tailLen: 0.92, flat: true, rot: -10 });
      s += drawYarnSkein(795, st.topY - 26, 0.76, { state: "intact" });
      if (p >= 0.50) {
        s += drawCapelet(595, 1935, 1.22, { state: "dropped", claspOpen: true });
      }

      const turnU = ease(clamp((p - 0.46) / 0.28));
      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(5.2));
      s0.pose.expr = p < 0.50
        ? { state: "warm", look: 0.85 }
        : { state: "fear", look: -0.95, up: 0.35 };
      s0.pose.head = { ...s0.pose.head, yaw: lerp(10, -14, turnU), nod: lerp(4, -8, tiltU) };
      const solAt = { x: 565, y: fy, k: 172, yaw: lerp(36, -34, turnU), on: "floor" };
      s += drawSol(SOL, s0.pose, solAt, { capelet: "none" });
      regFace(x, SOL, s0.pose, solAt, cam, faces);

      const Aa = actor(AMMA, { dir: -1 });
      const ammaBaseX = 925;
      const ammaK = 184;
      const aState = reachTo(Aa, Aa.rest(x.u), "L", () => [-0.88, 2.95], {
        t: x.u,
        t0: -0.5,
        t1: x.dur * 0.50,
        ramp: 0.42,
        step: false,
        lean: 4,
        pose: "hold",
      });
      aState.pose.expr = p < 0.50
        ? { state: "warm", look: -0.85 }
        : { state: "fear", look: -0.95, up: 0.35 };
      aState.pose.head = { ...aState.pose.head, yaw: lerp(-4, -18, turnU), nod: lerp(6, -12, tiltU) };
      const ammaAt = { x: ammaBaseX + aState.x * ammaK, y: fy, k: ammaK, yaw: aState.Y, on: "floor" };
      s += drawAmma(AMMA, aState.pose, ammaAt);
      if (p < 0.50) {
        const wL = sampleBody(AMMA, aState.pose, ammaAt).R.P.wristL;
        const gOff = capeletGrips(0, 0, 1.15, { state: "held" }).topGrip;
        s += drawCapelet(wL[0] - gOff[0], wL[1] - gOff[1], 1.15, { state: "held", claspOpen: true });
      }
      regFace(x, AMMA, aState.pose, ammaAt, cam, faces);

      s += drawOilLamp(920, 210, 1.02, { anchor: "top", swayDeg: Math.sin(t * 2.0) * 3, flicker: t, faces }) + set.front;

      return camWrap(s, cam.sc, cam.dx, cam.dy) + post(x.shot);
    },
  },

  // =========================================================================
  // S04 — Casement Sash Flung Wide & Amma Yanks Sól Back (9.83–12.07 s, L03 G)
  // =========================================================================
  {
    shot: 4,
    draw(t, x) {
      LK.resetIds(); resetIds();
      const p = clamp(x.u / Math.max(0.001, x.dur));
      LK.shotMood(x.shot, p);
      const faces = [];

      const set = drawBadstofa("wideWindow", t, { windowState: "ajar", tableState: "normal", fire: 0.95, blizzard: 1.35, seed: 104, faces });
      const fy = ANCHORS.wideWindow.floorY; // 1620
      logSurface({ id: "floor", a: [-200, fy], b: [1350, fy] });

      const shakeX = p < 0.35 ? Math.sin(p * 95) * 14 * (1 - p / 0.35) : 0;
      const cam = { sc: lerp(1.20, 1.13, ease(p)), dx: -25 + shakeX, dy: -45 };

      let s = "";
      s += set.behindWindow;
      // Beast's black torso/shoulders stay strictly BEHIND right window frame & wall plank; head/forepaw fill open left casement
      s += `<defs><clipPath id="s04-win"><rect x="476" y="406" width="578" height="804"/></clipPath></defs>`;
      s += `<g clip-path="url(#s04-win)">`;
      s += drawYuleCatWindow({
        mode: "reach",
        facing: -1,
        x: lerp(835, 735, ease(p)),
        y: 836,
        scale: 1.22,
        reach: lerp(0.38, 0.98, ease(p)),
        expr: "roar",
        jawOpen: 0.94,
        breathPhase: t * 0.9,
        clawScratches: false,
        rim: 0.98,
        t,
        seed: 14,
      });
      s += `</g>`;
      s += set.interiorWall + set.windowFrame + set.floorLights;
      // Swirling polar breath mist pouring inward through the flung-open left casement
      s += drawBreathMist(635, 845, { dir: -1, scale: 0.88, phase: t * 0.85, opacity: 0.56 });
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
  // S05 — Hooked Claw Slashes Yarn Skein -> Crossbar Slammed Shut (12.07–15.63 s, L04 N)
  // =========================================================================
  {
    shot: 5,
    draw(t, x) {
      LK.resetIds(); resetIds();
      const p = clamp(x.u / Math.max(0.001, x.dur));
      LK.shotMood(x.shot, p);
      const ws = p < 0.65 ? "ajar" : "barred";
      const faces = [];

      const set = drawBadstofa("wideWindow", t, { windowState: ws, tableState: "normal", fire: 0.95, blizzard: p < 0.65 ? 1.2 : 0.65, seed: 105, faces });
      const fy = ANCHORS.wideWindow.floorY; // 1620
      logSurface({ id: "floor", a: [-200, fy], b: [1350, fy] });

      const slamShake = p >= 0.65 && p <= 0.82 ? Math.sin((p - 0.65) * 140) * 11 * (1 - (p - 0.65) / 0.17) : 0;
      const zoomOut = ease(clamp((p - 0.56) / 0.18));
      const cam = { sc: lerp(1.24, 1.10, zoomOut), dx: lerp(-18, 0, zoomOut) + slamShake, dy: lerp(-85, -26, zoomOut) };

      const swU = p < 0.65 ? (p < 0.28 ? ease(p / 0.28) : 1 - ease((p - 0.28) / 0.37)) : 0;
      const barU = p >= 0.65 ? ease(clamp((p - 0.65) / 0.28)) : 0;
      const pawX = lerp(655, 504, swU);
      const pawY = lerp(880, 1395, swU);
      const pawRot = lerp(26, 33, swU);

      let s = "";
      s += set.behindWindow;
      // Cat shoulder & head clipped inside window bounds; smoothly recoils behind barred pane with zero NECK_POP
      s += `<defs><clipPath id="s05-win"><rect x="476" y="406" width="578" height="804"/></clipPath></defs>`;
      s += `<g clip-path="url(#s05-win)">`;
      s += drawYuleCatWindow({
        mode: "reach",
        facing: -1,
        x: ws === "ajar" ? lerp(775, 708, swU) : lerp(775, 910, barU),
        y: ws === "ajar" ? 865 : lerp(865, 875, barU),
        scale: ws === "ajar" ? 1.22 : lerp(1.22, 1.16, barU),
        reach: ws === "ajar" ? lerp(0.35, 0.95, swU) : lerp(0.35, 0.0, barU),
        expr: "snarl",
        jawOpen: ws === "ajar" ? 0.78 : lerp(0.78, 0.48, barU),
        rim: 0.98,
        t,
        seed: 15,
      });
      s += `</g>`;
      s += set.interiorWall + set.windowFrame + set.floorLights;
      s += drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 });

      const st = drawHearthStool(465, fy, 1.02);
      const knitX = 442, knitY = st.topY - 6;
      const skeinX = 488, skeinY = st.topY - 22;
      s += st.svg;
      s += drawKnitting(knitX, knitY, 0.60, { loops: 12, tailLen: p < 0.28 ? 0.92 : 0.60, flat: true });
      // Dropped crimson capelet resting beside stool legs, clear of Sól & Amma's boots
      s += drawCapelet(438, fy + 28, 0.78, { state: "dropped", claspOpen: true });

      // Single red yarn skein on stool before claw grab at p = 0.28
      if (p < 0.22) {
        s += drawYarnSkein(skeinX, skeinY, 0.56, { state: "intact" });
      } else if (p < 0.28) {
        s += drawYarnSkein(skeinX, skeinY, 0.58, { state: "slashed" });
      }

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.hideFace(3.2));
      const solAt = { x: 248, y: fy, k: 108, yaw: s0.yaw, on: "floor" };
      s += drawSol(SOL, s0.pose, solAt, { capelet: "none" });
      regFace(x, SOL, s0.pose, solAt, cam, faces);

      const Aa = actor(AMMA, { dir: 1 });
      const aBase = play(x.u, Aa.stand(4.0));
      const aState = reachTo(Aa, { pose: aBase.pose, Y: aBase.yaw, x: aBase.x }, "R", () => [0.76, 2.96], {
        t: x.u,
        t0: 0.30,
        t1: x.dur - 0.20,
        ramp: 0.45,
        step: false,
        lean: 4,
        pose: "open",
      });
      aState.pose.expr = { state: "stern", look: 0.9 };
      const ammaAt = { x: 348 + aState.x * 116, y: fy, k: 116, yaw: aState.Y, on: "floor" };
      s += drawAmma(AMMA, aState.pose, ammaAt);
      regFace(x, AMMA, aState.pose, ammaAt, cam, faces);

      s += set.foregroundTable;

      // Reaching shaggy forearm & hooked claws emerging seamlessly from open sash shoulder down onto yarn skein
      if (p < 0.65) {
        const pullU = p >= 0.28 ? clamp((p - 0.28) / 0.37) : 0;
        const ballX = pawX - 24;
        const ballY = pawY + 68;
        if (p >= 0.28) {
          const midX = lerp(knitX + 26, ballX, 0.52) + 18 * (1 - pullU);
          const midY = lerp(knitY - 6, ballY, 0.48) - 24 * Math.sin(pullU * Math.PI);
          const strandD = `M${(knitX + 24).toFixed(1)},${(knitY - 6).toFixed(1)} Q${midX.toFixed(1)},${midY.toFixed(1)} ${ballX.toFixed(1)},${ballY.toFixed(1)}`;
          s += `<path d="${strandD}" fill="none" stroke="${INK}" stroke-width="6.4" stroke-linecap="round" opacity="0.92"/>`;
          s += `<path d="${strandD}" fill="none" stroke="${E.woolRed}" stroke-width="3.4" stroke-linecap="round"/>`;
        }
        const pawClip = "s05-paw-open";
        s += `<defs><clipPath id="${pawClip}"><path d="M476,426 L758,426 L758,1215 L1080,1215 L1080,1920 L0,1920 L0,1215 L476,1215 Z"/></clipPath></defs>`;
        s += `<g clip-path="url(#${pawClip})">`;
        s += drawYuleCatPaw({
          x: pawX,
          y: pawY,
          scale: 1.08,
          rot: pawRot,
          spread: 0.88,
          slash: 0.58,
          side: -1,
          wrist: true,
          armLen: 3.6,
          armBend: 24,
          clawScratches: false,
          rim: 0.98,
          seed: 55,
        });
        if (p >= 0.28) {
          s += drawYarnSkein(ballX, ballY, lerp(0.56, 0.48, pullU), { state: "yanked", pullProgress: pullU, pullAngle: -44 });
        }
        s += `</g>`;
      }

      s += drawOilLamp(540, 310, 0.95, { anchor: "top", swayDeg: Math.sin(t * 3.8) * 11, flicker: t, faces });
      s += set.front;

      return camWrap(s, cam.sc, cam.dx, cam.dy) + post(x.shot);
    },
  },

  // =========================================================================
  // S06 — Exterior Snowy Turf-Roof Prowl -> Scarcity Two-Shot (15.63–21.47 s, L05 N)
  // =========================================================================
  {
    shot: 6,
    draw(t, x) {
      LK.resetIds(); resetIds();
      const p = clamp(x.u / Math.max(0.001, x.dur));
      LK.shotMood(x.shot, p);
      const faces = [];

      // Cut A: Exterior Icelandic roof stalk
      if (p < 0.54) {
        const walkU = lerp(p / 0.54, ease(p / 0.54), 0.25);
        const set = drawBadstofa("exteriorRoof", t, { windowState: "barred", blizzard: 0.85, seed: 106 });
        const cam = { sc: lerp(1.03, 1.11, walkU), dx: lerp(18, -14, walkU), dy: lerp(0, -18, walkU) };

        let s = "";
        s += set.behindWindow;

        // Tiny warm Amma & Sól silhouettes looking up inside the glowing barred window (zero 2D roof-paw rig collision)
        s += `<defs><clipPath id="s06-win"><rect x="356" y="1216" width="368" height="298"/></clipPath></defs>`;
        s += `<g clip-path="url(#s06-win)" opacity="0.86">`;
        s += `<ellipse cx="465" cy="1418" rx="19" ry="21" fill="#52301e"/>`;
        s += `<path d="M440,1440 Q465,1432 490,1440 L502,1525 L428,1525 Z" fill="#52301e"/>`;
        s += `<ellipse cx="605" cy="1394" rx="22" ry="24" fill="#46281a"/>`;
        s += `<path d="M574,1418 Q605,1408 636,1418 L652,1525 L558,1525 Z" fill="#46281a"/>`;
        s += `<path d="M558,1432 Q576,1426 588,1438 L582,1488 L546,1482 Z" fill="${E.woolRed}" opacity="0.90"/>`;
        s += `</g>`;

        s += set.interiorWall + set.windowFrame + set.floorLights;

        // Colossal house-sized Frost-Stalker Yule Cat prowling across the snowy turf roof ridge
        s += drawYuleCatStalk({
          owner: "yulecatRoof",
          mode: "stalk",
          x: lerp(705, 495, walkU),
          y: 974,
          scale: 1.14,
          facing: -1,
          slopeDeg: -2,
          expr: "stalk",
          jawOpen: 0.22,
          stridePhase: 0.10 + walkU * 1.05,
          strideAmp: 1.0,
          stepReach: 48,
          stepLift: 44,
          rim: 1.05,
          tailWag: Math.sin(t * 1.8) * 0.45,
          breathPhase: t * 0.45,
          t,
          seed: 16,
        });

        s += set.front;

        return camWrap(s, cam.sc, cam.dx, cam.dy) + post(x.shot);
      }

      // Cut B: Tight interior scarcity two-shot — ONE small crimson capelet vs unfinished needles
      const bU = ease((p - 0.54) / 0.46);
      const set = drawBadstofa("wideWindow", t, {
        windowState: "barred",
        tableState: "normal",
        fire: 0.9,
        blizzard: 0.45,
        dustT: x.u,
        dustAmt: 0.78,
        seed: 106,
        faces,
      });
      const fy = ANCHORS.wideWindow.floorY; // 1620
      logSurface({ id: "floor", a: [-200, fy], b: [1350, fy] });

      const jolt = roofJolt(p, [0.58, 0.78, 0.92], 2.5);
      const cam = { sc: lerp(1.24, 1.30, bU), dx: 95, dy: -85 + jolt };

      let s = "";
      s += set.back;
      s += drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 7 });

      const st = drawHearthStool(478, fy, 1.04);
      s += st.svg;
      s += drawKnitting(478, st.topY - 6, 0.68, { loops: 12, tailLen: 0.58, flat: true, rot: -8 });

      const br = Math.sin(x.u * 2.8);
      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.lookUp(3.4));
      s0.pose.expr = { state: "fear", up: lerp(0.88, 0.35, bU), look: lerp(0.45, 0.85, bU) };
      s0.pose.pitch = (s0.pose.pitch ?? 0) + br * 1.4;
      s0.pose.head = { ...s0.pose.head, nod: lerp(-14, -4, bU) + br * 2.2, yaw: lerp(6, 18, bU) };
      const solAt = { x: 175, y: fy, k: 110, yaw: s0.yaw, on: "floor" };
      s += drawSol(SOL, s0.pose, solAt, { capelet: "none" });
      regFace(x, SOL, s0.pose, solAt, cam, faces);

      const Aa = actor(AMMA, { dir: 1 });
      const a0 = play(x.u, Aa.lookUp(3.4));
      const aState = reachTo(Aa, { pose: a0.pose, Y: a0.yaw, x: a0.x }, "R", () => [0.68, 3.08], {
        t: x.u,
        t0: -1.0,
        t1: 99,
        ramp: 0.1,
        step: false,
        lean: 2,
        pose: "hold",
      });
      aState.pose.expr = { state: bU < 0.5 ? "fear" : "sad", up: lerp(0.82, 0.25, bU), look: lerp(0.45, 0.85, bU) };
      aState.pose.pitch = (aState.pose.pitch ?? 0) + br * 1.1;
      aState.pose.head = { ...aState.pose.head, nod: lerp(-12, -2, bU) + br * 2.0, yaw: lerp(4, 18, bU) };
      const ammaAt = { x: 372 + aState.x * 118, y: fy, k: 118, yaw: aState.Y, on: "floor" };
      const wR = sampleBody(AMMA, aState.pose, ammaAt).R.P.wristR;
      const cScale = 0.92;
      const gOff = capeletGrips(0, 0, cScale, { state: "held" }).topGrip;
      s += drawAmma(AMMA, aState.pose, ammaAt);
      s += drawCapelet(wR[0] - gOff[0], wR[1] - gOff[1], cScale, { state: "held", claspOpen: true });
      regFace(x, AMMA, aState.pose, ammaAt, cam, faces);

      s += set.foregroundTable;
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
  // S07 — Warm Golden Hearth Medium-Close Two-Shot (21.47–26.07 s, L06 K)
  // =========================================================================
  {
    shot: 7,
    draw(t, x) {
      LK.resetIds(); resetIds();
      const p = clamp(x.u / Math.max(0.001, x.dur));
      LK.shotMood(x.shot, p);
      const faces = [];

      const set = drawBadstofa("hearthClose", t, { fire: 0.9, dustT: x.u * 1.2, dustAmt: 0.78, seed: 107, faces });
      const fy = ANCHORS.hearthClose.floorY; // 1685
      logSurface({ id: "floor", a: [-200, fy], b: [1350, fy] });

      const jolt = roofJolt(p, [0.25, 0.62, 0.92], 3.0);
      const cam = { sc: lerp(1.06, 1.13, ease(p)), dx: -15, dy: -35 + jolt };

      let s = "";
      s += set.back;
      s += drawWallClock(685, 540, 0.92, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 7 });
      const st = drawHearthStool(925, fy, 1.08);
      s += st.svg;
      s += drawKnitting(925, st.topY - 6, 0.74, { loops: 12, tailLen: 0.58, flat: true, rot: -10 });

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(3.5));
      const tk = x.talk("L06", t);
      s0.pose.expr = { state: tk > 0.06 ? "talk" : "sad", talk: tk, look: 0.65, up: 0.15 };
      s0.pose.head = { ...s0.pose.head, nod: -4 + Math.sin(x.u * 5.2) * 3.5, yaw: 6 + Math.cos(x.u * 3.4) * 3 };
      const solAt = { x: 445, y: fy, k: 164, yaw: s0.yaw, on: "floor" };
      const Gs = sampleBody(SOL, s0.pose, solAt);
      const solSh = Gs.R.P.shoulderR[0] >= Gs.R.P.shoulderL[0] ? Gs.R.P.shoulderR : Gs.R.P.shoulderL;

      const Aa = actor(AMMA, { dir: -1 });
      const ammaBaseX = 795;
      const ammaK = 172;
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
  // S08 — Giant Claws Halt on Snowy Eaves -> Frost Cracks on Pane (26.07–27.63 s, NO VO)
  // =========================================================================
  {
    shot: 8,
    draw(t, x) {
      LK.resetIds(); resetIds();
      const p = clamp(x.u / Math.max(0.001, x.dur));
      LK.shotMood(x.shot, p);
      const faces = [];

      // Cut A: Giant roof claws halt dead on snowy eaves above glowing window
      if (p < 0.40) {
        const bU = clamp(p / 0.40);
        const halt = ease(bU);
        const set = drawBadstofa("exteriorRoof", t, { windowState: "barred", blizzard: lerp(0.85, 0.25, halt), seed: 108 });
        let s = set.behindWindow + set.interiorWall + set.windowFrame + set.floorLights;
        s += drawYuleCatStalk({
          owner: "yulecatRoof",
          mode: "roofEaves",
          x: 585,
          y: 1152,
          scale: 1.46,
          facing: -1,
          expr: "stalk",
          jawOpen: 0.14,
          pawRaise: lerp(0.28, 0.44, halt),
          rim: 1.05,
          t,
          seed: 18,
        });
        s += set.front;
        return camWrap(s, lerp(1.66, 1.76, halt), -25, -255) + post(x.shot);
      }

      // Cut B: Spider-web frost cracks shoot across glowing pane over looming darkEyes silhouette
      const cU = ease((p - 0.40) / 0.60);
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
      let s = set.behindWindow;
      s += drawYuleCatHead({
        x: 765,
        y: 762,
        scale: 1.18,
        facing: -1,
        expr: "darkEyes",
        eyeSlit: lerp(0.26, 0.09, cU),
        neck: true,
        bust: true,
        rim: 1.0,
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
      return camWrap(s, lerp(1.56, 1.72, cU), -225, 155) + post(x.shot);
    },
  },
];
