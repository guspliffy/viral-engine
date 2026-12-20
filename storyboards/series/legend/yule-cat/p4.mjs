// The Yule Cat (Jólakötturinn, Icelandic folklore) — Slice P4 (Shots S26–S33, posted 66.1–82.0 s hard cut).
// Executed strictly from SHOT-SPEC-P4.md. Deterministic math only.
import * as LK from "../../../../tools/svg2d/lib/legend-yule-look.mjs";
import { drawBadstofa } from "../../../../tools/svg2d/lib/legend-yule-sets.mjs";
import {
  makeSol, makeAmma, drawSol, drawAmma, sampleBody, actor,
  drawCapelet, drawKnitting, drawWallClock, drawOilLamp, drawHearthStool, resetIds,
} from "../../../../tools/svg2d/lib/legend-yule-cast.mjs";
import { drawYuleCatHead, drawYuleCatPaw, drawYuleCatStalk, drawBreathMist } from "../../../../tools/svg2d/lib/legend-yule-creature.mjs";
import { play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { turnTo } from "../../../../tools/svg2d/lib/folklore/stock/turn.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const { lerp, clamp } = LK;
const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
const SOL = makeSol("sol");
const AMMA = makeAmma("amma");

const regFace = (x, person, pose, at, cam = null) => {
  const G = sampleBody(person, pose, at);
  let cx = G.F.x, cy = G.F.y, r = 0.52 * (at.k ?? 100);
  if (cam) {
    cx = 540 + (cx - 540 + (cam.dx ?? 0)) * (cam.sc ?? 1);
    cy = 960 + (cy - 960 + (cam.dy ?? 0)) * (cam.sc ?? 1);
    r *= (cam.sc ?? 1);
  }
  x.face(cx, cy, r);
  return { x: cx, y: cy, r };
};

const camWrap = (svg, sc = 1, dx = 0, dy = 0) =>
  `<g transform="translate(540,960) scale(${sc.toFixed(4)}) translate(${(-540 + dx).toFixed(1)},${(-960 + dy).toFixed(1)})">${svg}</g>`;

const pulseAt = (p, c, w = 0.22) => (p >= c && p <= c + w ? Math.sin(((p - c) / w) * Math.PI) : 0);

const starGlint = (cx, cy, r, fill = "#fff0b0") => {
  if (r <= 0.5) return "";
  const ir = r * 0.24;
  return `<path d="M${cx},${(cy - r).toFixed(1)} L${(cx + ir).toFixed(1)},${(cy - ir).toFixed(1)} L${(cx + r).toFixed(1)},${cy} L${(cx + ir).toFixed(1)},${(cy + ir).toFixed(1)} L${cx},${(cy + r).toFixed(1)} L${(cx - ir).toFixed(1)},${(cy + ir).toFixed(1)} L${(cx - r).toFixed(1)},${cy} L${(cx - ir).toFixed(1)},${(cy - ir).toFixed(1)} Z" fill="${fill}" opacity="0.95"/>`;
};

const facePos = (person, pose, at) => {
  const G = sampleBody(person, pose, at);
  return { x: G.F.x, y: G.F.y, r: 0.52 * (at.k ?? 100) };
};

export const shots = [
  // ================================================================ S26
  // Silent Decision: Sól Pops Front Brass Clasp Open (66.1–68.5 s, SFX, CAP_Y: 365)
  {
    shot: 26,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);
      const glideU = ease(clamp((p - 0.36) / 0.44));
      const panY = lerp(0, -340, glideU);
      const sc = lerp(1.01, 1.07, ease(p));
      const cam = { sc, dx: 0, dy: panY };

      logSurface({ id: "floor", a: [-200, 2720], b: [1280, 2720] });

      const As = actor(SOL, { dir: 1 });
      const s0 = play(lerp(0.08, 0.34, ease(clamp((p - 0.08) / 0.78))), As.hideFace(3.8));
      s0.pose.expr = { state: "stern", look: 0.35 };
      s0.pose.head = { ...s0.pose.head, nod: lerp(0, 8, glideU) };
      const solAt = { x: 535, y: 2720, k: 390, yaw: s0.yaw, on: "floor" };
      const faces = [facePos(SOL, s0.pose, solAt)];

      const set = drawBadstofa("darkClose", t, { fire: 0.72, seed: 126, faces });
      const capeMode = p < 0.72 ? "clasped" : "unclasped";

      let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="#17141f"/>`;
      inner += set.back;
      inner += drawSol(SOL, s0.pose, solAt, { capelet: capeMode, tear: 0.92 });
      if (glideU < 0.85) regFace(x, SOL, s0.pose, solAt, cam);

      if (p >= 0.72 && p <= 0.92) {
        const gr = 24 * Math.sin(((p - 0.72) / 0.20) * Math.PI);
        inner += starGlint(562, 1255, gr);
      }
      inner += set.front;

      return camWrap(inner, sc, 0, panY) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ================================================================ S27
  // PEAK 4: Kneeling Amma Pleads as Beast Bunches to Spring (68.5–70.4 s, L23 G, CAP_Y: 365)
  {
    shot: 27,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);
      const sc = lerp(1.02, 1.08, ease(p));
      const cam = { sc, dx: 0, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1645], b: [1280, 1645] });
      logSurface({ id: "floor2", a: [-200, 1675], b: [1280, 1675] });

      const Aa = actor(AMMA, { dir: 1 });
      const a0 = play(2.8 + x.u * 0.2, Aa.kneel(9.0));
      a0.pose.expr = { state: "scream", talk: x.talk("L23", t), look: 0.9 };
      const ammaAt = { x: 285, y: 1645, k: 124, yaw: a0.yaw, on: "floor" };

      const As = actor(SOL, { dir: -1 });
      const s0 = play(x.u, As.stand(2.2));
      s0.pose.expr = { state: "stern", look: -0.85 };
      const solAt = { x: 485, y: 1675, k: 114, yaw: -42, on: "floor2" };

      const faces = [facePos(AMMA, a0.pose, ammaAt), facePos(SOL, s0.pose, solAt)];
      const set = drawBadstofa("interiorClimax", t, {
        windowState: "demolished", tableState: "ripped", fire: 0.92, blizzard: 1.25, seed: 127, faces,
      });

      let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="#17141f"/>`;
      inner += set.back;
      inner += drawWallClock(200, 745, 1.02, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 9 });
      inner += drawHearthStool(355, 1615, 0.96).svg;
      inner += drawKnitting(392, 1638, 0.55, { loops: 0, tailLen: 0.05, unravel: 1, flat: true, rot: 22 });

      inner += drawAmma(AMMA, a0.pose, ammaAt, { capelet: "none" });
      regFace(x, AMMA, a0.pose, ammaAt, cam);

      inner += drawSol(SOL, s0.pose, solAt, { capelet: "unclasped", capeletWind: 0.45, tear: 0.8 });
      regFace(x, SOL, s0.pose, solAt, cam);

      inner += drawYuleCatStalk({
        mode: "crouch",
        x: lerp(865, 840, ease(p)),
        y: 1385,
        scale: 1.32,
        facing: -1,
        expr: "snarl",
        jawOpen: lerp(0.42, 0.78, ease(p)),
        breathPhase: t * 0.8,
        t,
        seed: 37,
      });

      inner += set.foregroundTable;
      inner += drawOilLamp(535, 350, 0.96, { anchor: "top", swayDeg: Math.sin(t * 3.2) * 11, flicker: t, faces });
      inner += set.front;

      return camWrap(inner, sc, 0, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ================================================================ S28
  // COMMENT MAGNET #2 (CUT A): Sól Whips Off Her Only New Cape (70.4–72.2 s, L24 N, CAP_Y: 365)
  {
    shot: 28,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);
      const sc = 1.06;
      const dx = lerp(-24, 24, ease(p));
      const cam = { sc, dx, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1645], b: [1280, 1645] });
      logSurface({ id: "floor2", a: [-200, 1675], b: [1280, 1675] });

      const Aa = actor(AMMA, { dir: 1 });
      const a0 = play(3.0 + x.u * 0.15, Aa.kneel(9.0));
      a0.pose.expr = { state: "scream", look: 0.9 };
      const ammaAt = { x: 275, y: 1645, k: 122, yaw: a0.yaw, on: "floor" };

      const As = actor(SOL, { dir: -1 });
      const s0 = play(x.u * 0.72, As.run(1));
      s0.pose.expr = { state: "stern", look: -0.9 };
      const sx = 520 + s0.x * 116;
      const solAt = { x: sx, y: 1675, k: 116, yaw: s0.yaw, on: "floor2" };

      const faces = [facePos(AMMA, a0.pose, ammaAt), facePos(SOL, s0.pose, solAt)];
      const set = drawBadstofa("interiorClimax", t, {
        windowState: "demolished", tableState: "ripped", fire: 0.95, blizzard: 1.3, seed: 128, faces,
      });

      let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="#17141f"/>`;
      inner += set.back;
      inner += drawWallClock(200, 745, 1.02, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 9 });
      inner += drawHearthStool(355, 1615, 0.96).svg;
      inner += drawKnitting(392, 1638, 0.55, { loops: 0, tailLen: 0.05, unravel: 1, flat: true, rot: 22 });

      inner += drawAmma(AMMA, a0.pose, ammaAt, { capelet: "none" });
      regFace(x, AMMA, a0.pose, ammaAt, cam);

      inner += drawSol(SOL, s0.pose, solAt, { capelet: "none", tear: 0.75 });
      regFace(x, SOL, s0.pose, solAt, cam);

      const wU = ease(p);
      inner += drawCapelet(
        lerp(565, 365, wU),
        lerp(1310, 1245, Math.sin(wU * Math.PI)),
        1.48,
        { state: "whip", rot: lerp(24, -18, wU), flip: true, claspOpen: true }
      );

      inner += drawYuleCatStalk({
        mode: "crouch",
        x: lerp(885, 840, ease(p)),
        y: 1385,
        scale: 1.34,
        facing: -1,
        expr: "roar",
        jawOpen: 0.92,
        breathPhase: t,
        t,
        seed: 38,
      });

      inner += set.foregroundTable;
      inner += drawOilLamp(535, 350, 0.96, { anchor: "top", swayDeg: Math.sin(t * 3.8) * 14, flicker: t, faces });
      inner += set.front;

      return camWrap(inner, sc, dx, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ================================================================ S29
  // COMMENT MAGNET #2 (CUT B): Wraps Grandma & Snaps Clasp Shut — CHIME 11 (72.2–74.4 s, L25 N, CAP_Y: 365)
  {
    shot: 29,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);
      const sc = lerp(1.03, 1.09, ease(p));
      const dx = lerp(18, -10, ease(p));
      const cam = { sc, dx, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1645], b: [1280, 1645] });
      logSurface({ id: "floor2", a: [-200, 1680], b: [1280, 1680] });

      const Aa = actor(AMMA, { dir: 1 });
      const a0 = play(3.0 + x.u * 0.15, Aa.kneel(9.0));
      a0.pose.expr = { state: "fear", look: 0.95 };
      const ammaAt = { x: 288, y: 1645, k: 122, yaw: a0.yaw, on: "floor" };

      const As = actor(SOL, { dir: -1 });
      const tClip = turnTo(As, As.rest(0), 35, { via: "front", dur: 0.75 });
      const s0 = play(Math.max(0, x.u - 0.85), tClip);
      s0.pose.expr = { state: "stern", look: 0.85 };
      const solAt = { x: 465 + s0.x * 114, y: 1680, k: 114, yaw: s0.yaw, on: "floor2" };

      const faces = [facePos(AMMA, a0.pose, ammaAt), facePos(SOL, s0.pose, solAt)];
      const set = drawBadstofa("interiorClimax", t, {
        windowState: "demolished", tableState: "ripped", fire: 0.95, blizzard: 1.35, seed: 129, faces,
      });

      let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="#17141f"/>`;
      inner += set.back;
      inner += drawWallClock(200, 745, 1.02, {
        hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 9, chimePulse: pulseAt(p, 0.50),
      });
      inner += drawHearthStool(355, 1615, 0.96).svg;
      inner += drawKnitting(392, 1638, 0.55, { loops: 0, tailLen: 0.05, unravel: 1, flat: true, rot: 22 });

      inner += drawAmma(AMMA, a0.pose, ammaAt, { capelet: p < 0.44 ? "draped" : "clasped" });
      regFace(x, AMMA, a0.pose, ammaAt, cam);

      if (p >= 0.44 && p <= 0.66) {
        const gr = 28 * Math.sin(((p - 0.44) / 0.22) * Math.PI);
        inner += starGlint(308, 1280, gr);
      }

      inner += drawSol(SOL, s0.pose, solAt, { capelet: "none", tear: 0.85 });
      regFace(x, SOL, s0.pose, solAt, cam);

      inner += drawYuleCatStalk({
        mode: "lunge",
        x: lerp(905, 785, ease(p)),
        y: lerp(1345, 1300, ease(p)),
        scale: 1.32,
        facing: -1,
        expr: "roar",
        jawOpen: 0.96,
        pawRaise: 0.98,
        breathPhase: t * 1.1,
        t,
        seed: 39,
      });

      inner += set.foregroundTable;
      inner += drawOilLamp(535, 350, 0.96, { anchor: "top", swayDeg: Math.sin(t * 4.4) * 16, flicker: t, faces });
      inner += set.front;

      return camWrap(inner, sc, dx, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ================================================================ S30
  // Fast Halt: Smells Amma's Fresh Wool & Jerks Violently Back (74.4–76.5 s, L26 N, CAP_Y: 290)
  {
    shot: 30,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);
      const dx = (p >= 0.15 && p <= 0.38)
        ? Math.sin((p - 0.15) * 120) * 10 * (1 - (p - 0.15) / 0.23)
        : 0;
      const sc = lerp(1.07, 1.02, ease(p));
      const cam = { sc, dx, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1645], b: [1280, 1645] });
      logSurface({ id: "floor2", a: [-200, 1685], b: [1280, 1685] });

      const Aa = actor(AMMA, { dir: 1 });
      const a0 = play(3.0 + x.u * 0.15, Aa.kneel(9.0));
      a0.pose.expr = { state: "fear", look: 0.95 };
      const ammaAt = { x: 285, y: 1645, k: 122, yaw: a0.yaw, on: "floor" };

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(2.4));
      s0.pose.expr = { state: "fear", look: 0.9 };
      const solAt = { x: 525, y: 1685, k: 112, yaw: 42, on: "floor2" };

      const faces = [facePos(AMMA, a0.pose, ammaAt), facePos(SOL, s0.pose, solAt)];
      const set = drawBadstofa("interiorClimax", t, {
        windowState: "demolished", tableState: "ripped", fire: 0.92, blizzard: 1.2, seed: 130, faces,
      });

      let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="#17141f"/>`;
      inner += set.back;
      inner += drawWallClock(200, 745, 1.02, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 8 });
      inner += drawHearthStool(355, 1615, 0.96).svg;
      inner += drawKnitting(392, 1638, 0.55, { loops: 0, tailLen: 0.05, unravel: 1, flat: true, rot: 22 });

      inner += drawAmma(AMMA, a0.pose, ammaAt, { capelet: "clasped" });
      regFace(x, AMMA, a0.pose, ammaAt, cam);

      inner += drawSol(SOL, s0.pose, solAt, { capelet: "none", tear: 0.9 });
      regFace(x, SOL, s0.pose, solAt, cam);

      const jU = ease(clamp((p - 0.36) / 0.55));
      inner += drawYuleCatStalk({
        mode: "crouch",
        x: lerp(720, 845, jU),
        y: lerp(1325, 1370, jU),
        scale: 1.30,
        facing: -1,
        expr: p < 0.36 ? "sniff" : "recoil",
        jawOpen: p < 0.36 ? 0.04 : 0.84,
        pawRaise: lerp(0.8, 0.2, jU),
        breathPhase: t * 1.1,
        t,
        seed: 40,
      });
      if (p >= 0.36) {
        inner += drawBreathMist(645, 1295, { dir: -1, scale: 0.95, phase: t * 1.0, opacity: 0.65 });
      }

      inner += set.foregroundTable;
      inner += drawOilLamp(535, 350, 0.96, { anchor: "top", swayDeg: Math.sin(t * 3.0) * 10, flicker: t, faces });
      inner += set.front;

      return camWrap(inner, sc, dx, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ================================================================ S31
  // 0.7 s DEAD SILENCE -> Monumental CHIME TWELVE (76.5–77.2 s, SFX, CAP_Y: 365)
  {
    shot: 31,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);
      const ch = p >= 0.54 ? ease((p - 0.54) / 0.18) : 0;
      const dx = p >= 0.54 ? Math.sin(p * 180) * 8 * (1 - clamp((p - 0.54) / 0.46)) : 0;
      const sc = p < 0.54 ? 1.02 : lerp(1.02, 1.09, ch);

      const set = drawBadstofa("darkClose", t, { fire: 0.45, seed: 131 });

      let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="#17141f"/>`;
      inner += set.back;
      inner += drawWallClock(540, 1080, 3.25, {
        hour: 12,
        minute: 0,
        pendulumDeg: p < 0.54 ? 0 : Math.sin((p - 0.54) * 28) * 7,
        chimePulse: p >= 0.54 ? Math.sin(clamp((p - 0.54) / 0.46) * Math.PI) : 0,
      });
      inner += set.front;

      return camWrap(inner, sc, dx, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ================================================================ S32
  // Lethal Snap-Turn: Amber Eyes Lock Onto Sól's Bare Shoulders (77.2–79.6 s, L27 N, CAP_Y: 295)
  {
    shot: 32,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);

      if (p < 0.42) {
        const sc = lerp(1.02, 1.12, ease(p / 0.42));
        const wU = ease(clamp(p / 0.30));
        const set = drawBadstofa("darkClose", t, { fire: 0.58, seed: 132 });
        let inner = "";
        inner += set.back;
        inner += drawYuleCatHead({
          x: 540,
          y: 1020,
          scale: 2.02,
          facing: -1,
          yaw: lerp(-0.68, 0.32, wU),
          tilt: lerp(14, -5, wU),
          expr: "snarl",
          eyeSlit: 0.09,
          jawOpen: lerp(0.28, 0.72, wU),
          neck: true,
          mist: true,
          breathPhase: t * 0.9,
          seed: 42,
        });
        inner += set.front;
        return camWrap(inner, sc, 0, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
      }

      const bU = ease((p - 0.42) / 0.58);
      const sc = lerp(1.01, 1.09, bU);
      const cam = { sc, dx: 0, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1980], b: [1280, 1980] });

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(2.0));
      s0.pose.expr = { state: "fear", look: 0.85 };
      const solAt = { x: 540, y: 1980, k: 205, yaw: s0.yaw, on: "floor" };
      const faces = [facePos(SOL, s0.pose, solAt)];

      const set = drawBadstofa("hearthClose", t, { fire: 0.82, seed: 132, faces });

      let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="#17141f"/>`;
      inner += set.back;
      inner += drawSol(SOL, s0.pose, solAt, { capelet: "none", tear: 0.98 });
      regFace(x, SOL, s0.pose, solAt, cam);
      inner += drawOilLamp(760, 190, 0.95, { anchor: "top", swayDeg: Math.sin(t * 2.5) * 6, flicker: t, faces });
      inner += set.front;

      return camWrap(inner, sc, 0, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ================================================================ S33
  // CLIMAX PEAK (key-I3-climax.jpg): Rearing Beneath Brass Lamp -> HARD CUT (79.6–82.0 s, L28 G, CAP_Y: 270)
  {
    shot: 33,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);
      const snf = ease(clamp((p - 0.64) / 0.28));
      const sc = lerp(1.02, 1.13, ease(p));
      const dx = p >= 0.50 ? Math.sin(p * 170) * 9 * (p - 0.50) * 2 : 0;
      const cam = { sc, dx, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1645], b: [1280, 1645] });
      logSurface({ id: "floor2", a: [-200, 1695], b: [1280, 1695] });

      const Aa = actor(AMMA, { dir: 1 });
      const a0 = play(3.0 + x.u * 0.15, Aa.kneel(9.0));
      a0.pose.expr = { state: "scream", talk: x.talk("L28", t), look: 0.95 };
      a0.pose.head = { ...a0.pose.head, nod: -10 };
      const ammaAt = { x: 272, y: 1645, k: 118, yaw: a0.yaw, on: "floor" };

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u * 1.1, As.scream(2.6));
      s0.pose.expr = { state: "scream", look: 0.9, up: 0.8 };
      const solAt = { x: 518, y: 1695, k: 112, yaw: 40, on: "floor2" };

      const faces = [facePos(AMMA, a0.pose, ammaAt), facePos(SOL, s0.pose, solAt)];
      const set = drawBadstofa("interiorClimax", t, {
        windowState: "demolished",
        tableState: "ripped",
        fire: lerp(0.95, 0.25, snf),
        lampGlow: snf < 0.75,
        blizzard: 1.5,
        seed: 133,
        faces,
      });

      let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="#17141f"/>`;
      inner += set.back;
      inner += drawWallClock(200, 745, 1.02, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 10 });
      inner += drawHearthStool(355, 1615, 0.96).svg;
      inner += drawKnitting(392, 1638, 0.55, { loops: 0, tailLen: 0.05, unravel: 1, flat: true, rot: 22 });

      inner += drawAmma(AMMA, a0.pose, ammaAt, { capelet: "clasped" });
      regFace(x, AMMA, a0.pose, ammaAt, cam);

      inner += drawSol(SOL, s0.pose, solAt, { capelet: "none", tear: 1.0 });
      regFace(x, SOL, s0.pose, solAt, cam);

      inner += drawOilLamp(535, 350, 1.12, {
        anchor: "top",
        swayDeg: lerp(8, -36, ease(clamp((p - 0.48) / 0.46))),
        snuffed: snf,
        flicker: t * 1.4,
        faces,
      });

      inner += drawYuleCatStalk({
        mode: p < 0.48 ? "rear" : "snuff",
        x: lerp(855, 795, ease(p)),
        y: lerp(1335, 1280, ease(p)),
        scale: lerp(1.32, 1.48, ease(p)),
        facing: -1,
        expr: "roar",
        jawOpen: 0.98,
        pawRaise: lerp(0.55, 1.15, ease(p)),
        breathPhase: t * 1.1,
        t,
        seed: 43,
      });

      inner += set.foregroundTable;
      inner += set.front;

      if (p >= 0.84) {
        const sw = ease((p - 0.84) / 0.16);
        inner += drawYuleCatPaw({
          x: lerp(680, 490, sw),
          y: lerp(620, 960, sw),
          scale: lerp(2.1, 2.75, sw),
          rot: 48,
          spread: 0.96,
          slash: 0.65,
          side: -1,
          wrist: true,
          seed: 73,
        });
        inner += `<rect width="1080" height="1920" fill="#000" opacity="${(sw * 0.72).toFixed(2)}"/>`;
      }

      return camWrap(inner, sc, dx, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },
];
