// The Yule Cat (Jólakötturinn, Icelandic folklore) — Slice P4 (Shots S26–S33, posted 66.1–82.0 s hard cut).
// Executed strictly from SHOT-SPEC-P4.md. Deterministic math only.
import * as LK from "../../../../tools/svg2d/lib/legend-yule-look.mjs";
import { drawBadstofa } from "../../../../tools/svg2d/lib/legend-yule-sets.mjs";
import {
  makeSol, makeAmma, drawSol, drawAmma, sampleBody, actor,
  drawCapelet, drawKnitting, drawWallClock, drawOilLamp, drawHearthStool, resetIds,
} from "../../../../tools/svg2d/lib/legend-yule-cast.mjs";
import { drawYuleCatHead, drawYuleCatStalk, drawBreathMist, lastYule } from "../../../../tools/svg2d/lib/legend-yule-creature.mjs";
import { play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { turnTo } from "../../../../tools/svg2d/lib/folklore/stock/turn.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const { lerp, clamp } = LK;
const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
const SOL = makeSol("sol");
const AMMA = makeAmma("amma");

const asState = (s) => ({ pose: s.pose, Y: s.yaw ?? s.Y ?? 0, x: s.x ?? 0 });

const claspPtOf = (person, pose, at) => {
  const G = sampleBody(person, pose, at);
  return G.B.at(0.16, G.sY * 0.22);
};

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
      const p = clamp(x.u / Math.max(0.001, x.dur));
      LK.shotMood(x.shot, p);
      const glideU = ease(clamp((p - 0.34) / 0.44));
      const panY = lerp(-40, -250, glideU);
      const sc = lerp(1.18, 1.28, ease(p));
      const cam = { sc, dx: 0, dy: panY };

      logSurface({ id: "floor", a: [-200, 2085], b: [1280, 2085] });

      const As = actor(SOL, { dir: 1 });
      const sBase = play(x.u, As.stand(3.0));
      const baseAt = { x: 525, y: 2085, k: 312, yaw: sBase.yaw, on: "floor" };
      const baseClasp = claspPtOf(SOL, sBase.pose, baseAt);
      const txC = (baseClasp[0] - 525) / 312;
      const tyC = (2085 - baseClasp[1]) / 312;
      // Direct collar-clasp unfastening reach with near "R" arm (elbow tucked down inside frame, hand right on brass clasp below chin!)
      const sReach = reachTo(
        As,
        asState(sBase),
        "R",
        () => [txC + 0.08, tyC + 0.04],
        { t: x.u, t0: 0.14, t1: x.dur - 0.18, ramp: 0.42, step: false, lean: 2, pose: "open" }
      );
      sReach.pose.blink = 0;
      sReach.pose.expr = { state: p < 0.48 ? "sad" : "resolve", look: 0.32 };
      sReach.pose.head = { ...sReach.pose.head, nod: lerp(2, 10, glideU) };

      const solAt = { x: 525, y: 2085, k: 312, yaw: sReach.Y, on: "floor" };
      const faces = [facePos(SOL, sReach.pose, solAt)];
      const claspPt = claspPtOf(SOL, sReach.pose, solAt);

      const set = drawBadstofa("darkClose", t, { fire: 0.72, seed: 126, faces });
      const capeMode = p < 0.615 ? "clasped" : "unclasped";

      let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="${LK.M.wallT}"/>`;
      inner += set.back;
      inner += drawSol(SOL, sReach.pose, solAt, { capelet: capeMode, tear: 0.95 });
      if (glideU < 0.90) regFace(x, SOL, sReach.pose, solAt, cam);

      if (p >= 0.60 && p <= 0.85) {
        const gr = 26 * Math.sin(((p - 0.60) / 0.25) * Math.PI);
        inner += starGlint(claspPt[0], claspPt[1], gr);
      }
      inner += set.front;

      return camWrap(inner, sc, 0, panY) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ================================================================ S27
  // PEAK 4: Kneeling Amma Pleads as Beast Bunches to Spring (68.5–70.4 s, L23 G, CAP_Y: 235)
  {
    shot: 27,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / Math.max(0.001, x.dur));
      LK.shotMood(x.shot, p);
      const sc = lerp(1.08, 1.15, ease(p));
      const dy = -26;
      const cam = { sc, dx: 0, dy };

      logSurface({ id: "floor", a: [-200, 1650], b: [1280, 1650] });
      logSurface({ id: "floor2", a: [-200, 1680], b: [1280, 1680] });

      const Aa = actor(AMMA, { dir: 1 });
      const aBase = play(2.8 + x.u * 0.22, Aa.kneel(9.0));
      const a0 = reachTo(
        Aa,
        asState(aBase),
        "R",
        (tt) => [1.62 + Math.sin(tt * 4.2) * 0.08, 2.55 + Math.sin(tt * 3.1) * 0.06],
        { t: x.u, t0: -1.0, t1: 10, ramp: 0.45, step: false, lean: 7, pose: "open" }
      );
      a0.pose.expr = { state: "scream", talk: x.talk("L23", t), look: 0.95 };
      a0.pose.head = { ...a0.pose.head, nod: -6 };
      const ammaAt = { x: 215, y: 1650, k: 122, yaw: a0.Y, on: "floor" };

      const As = actor(SOL, { dir: -1 });
      const s0 = play(x.u, As.stand(2.4));
      s0.pose.expr = { state: "resolve", look: -0.85 };
      const solAt = { x: 475, y: 1680, k: 114, yaw: -42, on: "floor2" };

      const faces = [facePos(AMMA, a0.pose, ammaAt), facePos(SOL, s0.pose, solAt)];
      const set = drawBadstofa("interiorClimax", t, {
        windowState: "demolished", tableState: "ripped", showMoon: false,
        fire: 0.92, blizzard: 1.25, seed: 127, faces,
      });

      let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="${LK.M.wallT}"/>`;
      inner += set.back;
      inner += drawWallClock(195, 745, 1.0, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 9 });
      inner += drawHearthStool(350, 1620, 0.94).svg;
      inner += drawKnitting(388, 1644, 0.54, { loops: 0, tailLen: 0.05, unravel: 1, flat: true, rot: 22 });

      inner += drawAmma(AMMA, a0.pose, ammaAt, { capelet: "none", tear: 0.85 });
      regFace(x, AMMA, a0.pose, ammaAt, cam);

      inner += drawSol(SOL, s0.pose, solAt, { capelet: "unclasped", capeletWind: 0.55, tear: 0.85 });
      regFace(x, SOL, s0.pose, solAt, cam);

      // Real feline pre-pounce coil: front paws stay anchored while chest drops & haunches bunch tightly back!
      const crouchU = ease(p);
      inner += drawYuleCatStalk({
        mode: "crouch",
        x: lerp(866, 860, crouchU),
        y: 1392,
        scale: lerp(1.16, 1.20, crouchU),
        facing: -1,
        expr: "snarl",
        jawOpen: lerp(0.42, 0.84, crouchU),
        coil: lerp(0.08, 0.90, crouchU),
        rim: 1.05,
        tailWag: Math.sin(t * 3.4) * 0.55,
        breathPhase: t * 0.85,
        t,
        seed: 37,
      });

      inner += set.foregroundTable;
      inner += drawOilLamp(540, 385, 0.90, { anchor: "top", swayDeg: Math.sin(t * 3.2) * 11, flicker: t, faces });
      inner += set.front;

      return camWrap(inner, sc, 0, dy) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ================================================================ S28
  // COMMENT MAGNET #2 (CUT A): Sól Whips Off Her Only New Cape (70.4–72.2 s, L24 N, CAP_Y: 235)
  {
    shot: 28,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / Math.max(0.001, x.dur));
      LK.shotMood(x.shot, p);
      const sc = 1.20;
      const dx = lerp(42, 78, ease(p));
      const dy = -55;
      const cam = { sc, dx, dy };

      logSurface({ id: "floor", a: [-200, 1650], b: [1280, 1650] });
      logSurface({ id: "floor2", a: [-200, 1680], b: [1280, 1680] });

      const Aa = actor(AMMA, { dir: 1 });
      const aBase = play(3.0 + x.u * 0.18, Aa.kneel(9.0));
      const a0 = reachTo(
        Aa,
        asState(aBase),
        "R",
        (tt) => [1.55 + Math.sin(tt * 3.8) * 0.06, 2.52],
        { t: x.u, t0: -1.0, t1: 10, ramp: 0.45, step: false, lean: 7, pose: "open" }
      );
      a0.pose.expr = { state: "plea", look: 0.92 };
      const ammaAt = { x: 215, y: 1650, k: 120, yaw: a0.Y, on: "floor" };

      const As = actor(SOL, { dir: -1 });
      const sBase = play(x.u, As.stand(2.4));
      // Phase 1 (p < 0.24): grip front collar as capelet shrugs off shoulders;
      // Phase 2 (p >= 0.24): sweep "R" hand high & LEFTWARD across chest height toward kneeling Grandma!
      const s0 = reachTo(
        As,
        asState(sBase),
        "R",
        (tt) => {
          const pp = clamp(tt / Math.max(0.001, x.dur));
          if (pp < 0.24) {
            const su = ease(clamp(pp / 0.24));
            return [lerp(-0.18, -0.22, su), lerp(3.26, 3.16, su)];
          }
          const wu = ease(clamp((pp - 0.24) / 0.72));
          return [lerp(-0.22, -0.94, wu), lerp(3.16, 2.64, wu)];
        },
        { t: x.u, t0: -1.0, t1: 10, ramp: 0.45, step: false, lean: 6, pose: "open" }
      );
      s0.pose.expr = { state: "resolve", look: -0.9 };
      const solAt = { x: 480, y: 1680, k: 114, yaw: -46, on: "floor2" };

      const faces = [facePos(AMMA, a0.pose, ammaAt), facePos(SOL, s0.pose, solAt)];
      const set = drawBadstofa("interiorClimax", t, {
        windowState: "demolished", tableState: "ripped", showMoon: false,
        fire: 0.95, blizzard: 1.3, seed: 128, faces,
      });

      let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="${LK.M.wallT}"/>`;
      inner += set.back;
      inner += drawWallClock(195, 745, 1.0, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 9 });
      inner += drawHearthStool(350, 1620, 0.94).svg;
      inner += drawKnitting(388, 1644, 0.54, { loops: 0, tailLen: 0.05, unravel: 1, flat: true, rot: 22 });

      inner += drawAmma(AMMA, a0.pose, ammaAt, { capelet: "none", tear: 0.9 });
      regFace(x, AMMA, a0.pose, ammaAt, cam);

      const offCape = p >= 0.24;
      const shrugAmt = lerp(0.22, 0.98, clamp(p / 0.24));
      inner += drawSol(SOL, s0.pose, solAt, {
        capelet: offCape ? "none" : "shrug",
        capeletShrug: shrugAmt,
        capeletWind: 0.7,
        tear: 0.8,
      });
      regFace(x, SOL, s0.pose, solAt, cam);

      // Anchor flowing crimson Nordic-star capelet directly to Sól's sweeping "R" wrist, billowing LEFTWARD toward Grandma (200+ px clear of Yule Cat!)
      if (offCape) {
        const wU = ease(clamp((p - 0.24) / 0.72));
        const capeScale = lerp(0.84, 0.94, wU);
        const held = holdProp(SOL, s0.pose, solAt, "R", {
          id: "capelet",
          grip: [92, -48],
          k: capeScale,
          turn: false,
          rot0: lerp(24, -6, wU),
          draw: (cx, cy, rot) => drawCapelet(cx, cy, capeScale, {
            state: "whip",
            rot,
            flip: true,
            claspOpen: true,
          }),
        });
        inner += held.svg;
      }

      // Peak coiled spring tension -> ready to explode forward as Sól whips off her crimson capelet!
      const coil2U = ease(p);
      inner += drawYuleCatStalk({
        mode: "crouch",
        x: lerp(862, 850, coil2U),
        y: 1396,
        scale: lerp(1.18, 1.21, coil2U),
        facing: -1,
        expr: "roar",
        jawOpen: lerp(0.76, 0.96, coil2U),
        coil: lerp(0.72, 1.0, coil2U),
        rim: 1.05,
        tailWag: Math.sin(t * 4.4) * 0.68,
        breathPhase: t,
        t,
        seed: 38,
      });

      inner += set.foregroundTable;
      inner += drawOilLamp(540, 385, 0.90, { anchor: "top", swayDeg: Math.sin(t * 3.8) * 14, flicker: t, faces });
      inner += set.front;

      return camWrap(inner, sc, dx, dy) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ================================================================ S29
  // COMMENT MAGNET #2 (CUT B): Wraps Grandma & Snaps Clasp Shut — CHIME 11 (72.2–74.4 s, L25 N, CAP_Y: 235)
  {
    shot: 29,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / Math.max(0.001, x.dur));
      LK.shotMood(x.shot, p);
      const sc = lerp(1.10, 1.18, ease(p));
      const dx = lerp(22, -6, ease(p));
      const dy = -34;
      const cam = { sc, dx, dy };

      logSurface({ id: "floor", a: [-200, 1650], b: [1280, 1650] });
      logSurface({ id: "floor2", a: [-200, 1680], b: [1280, 1680] });

      const Aa = actor(AMMA, { dir: 1 });
      const aRaw = play(3.0 + x.u * 0.16, Aa.kneel(9.0));
      const aBase = reachTo(
        Aa,
        asState(aRaw),
        "R",
        () => [1.22, 2.42],
        { t: x.u, t0: -1.0, t1: 10, ramp: 0.45, step: false, lean: 4, pose: "open" }
      );
      aBase.pose.expr = { state: "fear", look: 0.95 };
      const ammaAt = { x: 252, y: 1650, k: 120, yaw: aBase.Y, on: "floor" };
      const ammaClasp = claspPtOf(AMMA, aBase.pose, ammaAt);

      const As = actor(SOL, { dir: -1 });
      const tClip = turnTo(As, As.rest(0), 35, { via: "front", dur: 0.72 });
      const sTurn = play(Math.max(0, x.u - x.dur * 0.86), tClip);
      // Reach in to snap Amma's throat clasp directly synced to CLASP_SNAP[1] at p = 0.78
      const s0 = reachTo(
        As,
        asState(sTurn),
        "R",
        () => [(ammaClasp[0] + 8 - 436) / 114, (1680 - (ammaClasp[1] + 6)) / 114],
        { t: x.u, t0: -1.0, t1: x.dur * 0.94, ramp: 0.30, step: false, lean: 7, pose: "open" }
      );
      s0.pose.expr = { state: "resolve", look: p < 0.78 ? -0.85 : 0.85 };
      const solAt = { x: 436, y: 1680, k: 114, yaw: s0.Y, on: "floor2" };

      const faces = [facePos(AMMA, aBase.pose, ammaAt), facePos(SOL, s0.pose, solAt)];
      const set = drawBadstofa("interiorClimax", t, {
        windowState: "demolished", tableState: "ripped", showMoon: false,
        fire: 0.95, blizzard: 1.35, seed: 129, faces,
      });

      let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="${LK.M.wallT}"/>`;
      inner += set.back;
      inner += drawWallClock(195, 745, 1.0, {
        hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 9, chimePulse: pulseAt(p, 0.80, 0.18),
      });
      inner += drawHearthStool(350, 1620, 0.94).svg;
      inner += drawKnitting(388, 1644, 0.54, { loops: 0, tailLen: 0.05, unravel: 1, flat: true, rot: 22 });

      inner += drawAmma(AMMA, aBase.pose, ammaAt, { capelet: p < 0.76 ? "draped" : "clasped", tear: 0.9 });
      regFace(x, AMMA, aBase.pose, ammaAt, cam);

      inner += drawSol(SOL, s0.pose, solAt, { capelet: "none", tear: 0.85 });
      regFace(x, SOL, s0.pose, solAt, cam);

      // Bright golden metallic CLICK sparkle right at Amma's front throat clasp (synced to CLASP_SNAP[1] & CHIME)
      if (p >= 0.73 && p <= 0.96) {
        const gr = 38 * Math.sin(((p - 0.73) / 0.23) * Math.PI);
        inner += starGlint(ammaClasp[0], ammaClasp[1], gr, "#ffd868");
        inner += starGlint(ammaClasp[0], ammaClasp[1], gr * 0.52, "#ffffff");
      }

      // Explosive uncoiling lunge grounded smoothly near floor height for zero vertical drop into S30
      const lU = ease(p);
      inner += drawYuleCatStalk({
        mode: "lunge",
        x: lerp(935, 855, lU),
        y: lerp(1412, 1400, lU),
        scale: 1.10,
        facing: -1,
        expr: "roar",
        jawOpen: lerp(0.78, 0.98, lU),
        pawRaise: lerp(0.28, 0.96, lU),
        lungeExt: lU,
        rim: 1.05,
        tailWag: Math.sin(t * 4.6) * 0.55,
        breathPhase: t * 1.1,
        t,
        seed: 39,
      });

      inner += set.foregroundTable;
      inner += drawOilLamp(540, 385, 0.90, { anchor: "top", swayDeg: Math.sin(t * 4.4) * 16, flicker: t, faces });
      inner += set.front;

      return camWrap(inner, sc, dx, dy) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ================================================================ S30
  // Fast Halt: Smells Amma's Fresh Wool & Jerks Violently Back (74.4–76.5 s, L26 N, CAP_Y: 290)
  {
    shot: 30,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / Math.max(0.001, x.dur));
      LK.shotMood(x.shot, p);
      const dx = (p >= 0.20 && p <= 0.44)
        ? Math.sin((p - 0.20) * 120) * 10 * (1 - (p - 0.20) / 0.24)
        : 0;
      const sc = lerp(1.11, 1.04, ease(p));
      const dy = -24;
      const cam = { sc, dx, dy };

      logSurface({ id: "floor", a: [-200, 1650], b: [1280, 1650] });
      logSurface({ id: "floor2", a: [-200, 1685], b: [1280, 1685] });

      const Aa = actor(AMMA, { dir: 1 });
      const aBase = play(3.0 + x.u * 0.16, Aa.kneel(9.0));
      const flinchU = ease(clamp((p - 0.22) / 0.45));
      const a0 = reachTo(
        Aa,
        asState(aBase),
        "R",
        () => [lerp(1.15, 1.55, flinchU), lerp(2.35, 2.65, flinchU)],
        { t: x.u, t0: -1.0, t1: 10, ramp: 0.45, step: false, lean: 4, pose: "open" }
      );
      a0.pose.expr = { state: "fear", look: 0.95 };
      a0.pose.head = { ...a0.pose.head, nod: lerp(-3, -12, flinchU) };
      const ammaAt = { x: 225, y: 1650, k: 120, yaw: a0.Y, on: "floor" };

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(2.4));
      s0.pose.expr = { state: "fear", look: 0.92 };
      const solAt = { x: 442, y: 1685, k: 112, yaw: 40, on: "floor2" };

      const faces = [facePos(AMMA, a0.pose, ammaAt), facePos(SOL, s0.pose, solAt)];
      const set = drawBadstofa("interiorClimax", t, {
        windowState: "demolished", tableState: "ripped", showMoon: false,
        fire: 0.92, blizzard: 1.2, seed: 130, faces,
      });

      let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="${LK.M.wallT}"/>`;
      inner += set.back;
      inner += drawWallClock(195, 745, 1.0, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 8 });
      inner += drawHearthStool(350, 1620, 0.94).svg;
      inner += drawKnitting(388, 1644, 0.54, { loops: 0, tailLen: 0.05, unravel: 1, flat: true, rot: 22 });

      inner += drawAmma(AMMA, a0.pose, ammaAt, { capelet: "clasped", tear: 0.9 });
      regFace(x, AMMA, a0.pose, ammaAt, cam);

      inner += drawSol(SOL, s0.pose, solAt, { capelet: "none", tear: 0.92 });
      regFace(x, SOL, s0.pose, solAt, cam);

      // Phase 1 (0..0.28): stiff-legged braking skid & forward sniff of Amma's red wool;
      // Phase 2 (0.28..1.0): violent disgusted spine arch-back & recoiling hiss-step backward (ZERO rigid ice-sliding!)
      const brakeU = ease(clamp(p / 0.20));
      const jU = ease(clamp((p - 0.28) / 0.58));
      const jawRamp = ease(clamp((p - 0.26) / 0.14));
      const catX = p < 0.28 ? lerp(832, 795, brakeU) : lerp(795, 948, jU);
      const catY = p < 0.28 ? lerp(1396, 1404, brakeU) : lerp(1404, 1420, jU);
      inner += drawYuleCatStalk({
        mode: "crouch",
        x: catX,
        y: catY,
        scale: 1.12,
        facing: -1,
        expr: p < 0.28 ? "sniff" : "recoil",
        jawOpen: lerp(0.04, 0.88, jawRamp),
        recoilSkid: p,
        rim: 1.05,
        tailWag: Math.sin(t * 4.5) * 0.58,
        breathPhase: t * 1.1,
        t,
        seed: 40,
      });
      if (p >= 0.28 && p <= 0.88) {
        inner += drawBreathMist(lastYule.mouth[0], lastYule.mouth[1], {
          dir: -1,
          scale: 0.82,
          phase: t * 1.0,
          opacity: 0.52 * Math.sin(((p - 0.28) / 0.60) * Math.PI),
        });
      }

      inner += set.foregroundTable;
      inner += drawOilLamp(540, 390, 0.90, { anchor: "top", swayDeg: Math.sin(t * 3.0) * 10, flicker: t, faces });
      inner += set.front;

      return camWrap(inner, sc, dx, dy) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ================================================================ S31
  // 0.7 s DEAD SILENCE -> Monumental CHIME TWELVE (76.5–77.2 s, SFX, CAP_Y: 365)
  {
    shot: 31,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / Math.max(0.001, x.dur));
      LK.shotMood(x.shot, p);
      const ch = p >= 0.64 ? ease((p - 0.64) / 0.18) : 0;
      const dx = p >= 0.64 ? Math.sin(p * 180) * 8 * (1 - clamp((p - 0.64) / 0.36)) : 0;
      const sc = p < 0.64 ? 1.02 : lerp(1.02, 1.09, ch);

      const set = drawBadstofa("darkClose", t, { fire: 0.45, seed: 131 });

      let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="${LK.M.wallT}"/>`;
      inner += set.back;
      inner += drawWallClock(540, 1080, 3.32, {
        hour: 12,
        minute: 0,
        pendulumDeg: p < 0.64 ? 0 : Math.sin((p - 0.64) * 28) * 8,
        chimePulse: p >= 0.64 ? Math.sin(clamp((p - 0.64) / 0.36) * Math.PI) : 0,
      });
      inner += set.front;

      return camWrap(inner, sc, dx, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ================================================================ S32
  // Lethal Snap-Turn: Amber Eyes Lock Onto Sól's Bare Shoulders (77.2–79.6 s, L27 N, CAP_Y: 240)
  {
    shot: 32,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / Math.max(0.001, x.dur));
      LK.shotMood(x.shot, p);

      if (p < 0.44) {
        const sc = lerp(1.03, 1.12, ease(p / 0.44));
        const wU = ease(clamp(p / 0.34));
        const set = drawBadstofa("darkClose", t, { fire: 0.58, seed: 132 });
        let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="${LK.M.wallT}"/>`;
        inner += set.back;
        inner += drawYuleCatHead({
          x: 555,
          y: 970 + Math.sin(t * 2.8) * 4,
          scale: 1.98,
          facing: -1,
          yaw: lerp(0.95, -0.35, wU),
          tilt: lerp(16, -6, wU),
          expr: "snarl",
          eyeSlit: lerp(0.18, 0.08, wU),
          jawOpen: lerp(0.24, 0.76, wU),
          neck: true,
          bust: true,
          mist: true,
          rim: 1.08,
          breathPhase: t * 0.9,
          seed: 42,
        });
        inner += set.front;
        return camWrap(inner, sc, 0, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
      }

      const bU = ease((p - 0.44) / 0.56);
      const sc = lerp(1.12, 1.22, bU);
      const cam = { sc, dx: 0, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1995], b: [1280, 1995] });

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(2.4));
      s0.pose.blink = 0;
      s0.pose.expr = { state: "sad", look: 0.82 };
      s0.pose.head = { ...s0.pose.head, nod: -6 };
      const solAt = { x: 515, y: 1995, k: 288, yaw: s0.yaw, on: "floor" };
      const faces = [facePos(SOL, s0.pose, solAt)];

      const set = drawBadstofa("interiorClimax", t, {
        windowState: "demolished", tableState: "ripped", showMoon: true,
        fire: 0.35, blizzard: 1.35, seed: 132, faces,
      });

      let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="${LK.M.wallT}"/>`;
      inner += set.back;
      inner += drawSol(SOL, s0.pose, solAt, { capelet: "none", tear: 1.0 });
      regFace(x, SOL, s0.pose, solAt, cam);
      inner += drawOilLamp(860, 395, 0.84, { anchor: "top", swayDeg: Math.sin(t * 2.5) * 6, flicker: t, faces });
      inner += set.front;

      return camWrap(inner, sc, 0, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ================================================================ S33
  // CLIMAX PEAK (key-I3-climax.jpg): Rearing Beneath Brass Lamp -> HARD CUT (79.6–82.0 s, L28 G, CAP_Y: 260)
  {
    shot: 33,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / Math.max(0.001, x.dur));
      LK.shotMood(x.shot, p);
      const snf = ease(clamp((p - 0.72) / 0.21));
      const sc = lerp(1.01, 1.11, ease(p));
      const dx = p >= 0.56 ? Math.sin(p * 170) * 8 * (p - 0.56) * 2 : 0;
      const cam = { sc, dx, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1660], b: [1280, 1660] });
      logSurface({ id: "floorSol", a: [-200, 1685], b: [1280, 1685] });

      // Bottom-left: kneeling Amma in clasped crimson capelet, reaching desperately right toward Sól
      const Aa = actor(AMMA, { dir: 1 });
      const aBase = play(3.0 + x.u * 0.16, Aa.kneel(9.0));
      const a0 = reachTo(
        Aa,
        asState(aBase),
        "R",
        (tt) => [1.80 + Math.sin(tt * 4.5) * 0.08, 2.58 + Math.sin(tt * 3.2) * 0.05],
        { t: x.u, t0: -1.0, t1: 10, ramp: 0.45, step: false, lean: 6, pose: "open" }
      );
      a0.pose.expr = { state: "scream", talk: x.talk("L28", t), look: 0.95 };
      a0.pose.head = { ...a0.pose.head, nod: -10 };
      const ammaAt = { x: 215, y: 1660, k: 118, yaw: a0.Y, on: "floor" };

      // Lower-center: bare-shouldered Sól looking up in frozen terror (100% unobstructed face & shoulders!)
      const As = actor(SOL, { dir: -1 });
      const s0 = play(x.u, As.stand(2.8));
      s0.pose.blink = 0;
      s0.pose.expr = { state: "fear", look: 0.85, up: 0.85 };
      s0.pose.head = { ...s0.pose.head, nod: -16 };
      const solAt = { x: 510, y: 1685, k: 115, yaw: -22, on: "floorSol" };

      const faces = [facePos(AMMA, a0.pose, ammaAt), facePos(SOL, s0.pose, solAt)];
      const set = drawBadstofa("interiorClimax", t, {
        windowState: "demolished",
        tableState: "ripped",
        showMoon: false,
        fire: lerp(0.95, 0.22, snf),
        lampGlow: snf < 0.72,
        lampChainY: 548,
        blizzard: 1.5,
        seed: 133,
        faces,
      });

      let inner = `<rect x="-240" y="-240" width="1560" height="2600" fill="${LK.M.wallT}"/>`;
      inner += set.back;
      inner += drawWallClock(195, 745, 1.0, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 10 });
      inner += drawHearthStool(350, 1625, 0.94).svg;
      inner += drawKnitting(365, 1690, 0.56, { loops: 0, tailLen: 0.05, unravel: 1, flat: true, rot: 18 });

      // Hanging brass oil lamp lowered on its forged iron chain so the rearing 5-claw sweep physically strikes & snuffs it!
      inner += drawOilLamp(535, 555, 1.08, {
        anchor: "top",
        swayDeg: lerp(6, -42, snf),
        snuffed: snf,
        flicker: t * 1.4,
        faces,
      });

      // Colossal Frost-Stalker actively rising & uncoiling onto braced digitigrade hind legs (0..0.68),
      // then seamlessly twisting upper torso & shoulder into the 5-claw lamp-snuff downward sweep right through (535, 635) (0.72..0.93)!
      const riseU = ease(clamp(p / 0.68));
      inner += drawYuleCatStalk({
        mode: snf > 0 ? "snuff" : "rear",
        x: lerp(825, 762, ease(p)),
        y: 1205,
        scale: lerp(1.14, 1.24, ease(p)),
        facing: -1,
        expr: "roar",
        jawOpen: lerp(0.76, 0.98, riseU),
        pawRaise: lerp(0.45, 1.04, riseU),
        rearRise: riseU,
        snuffProgress: snf,
        rim: 1.08,
        tailWag: Math.sin(t * 3.8) * 0.55,
        breathPhase: t * 1.1,
        t,
        seed: 43,
      });

      inner += drawAmma(AMMA, a0.pose, ammaAt, { capelet: "clasped", tear: 0.95 });
      regFace(x, AMMA, a0.pose, ammaAt, cam);

      inner += drawSol(SOL, s0.pose, solAt, { capelet: "none", tear: 1.0 });
      regFace(x, SOL, s0.pose, solAt, cam);

      inner += set.foregroundTable;
      inner += set.front;

      // Final lamp-snuff darkness swallow right into the razor hard cut (p = 0.92..1.00)
      if (p >= 0.92) {
        const sw = ease((p - 0.92) / 0.08);
        inner += `<rect x="-240" y="-240" width="1560" height="2600" fill="#000" opacity="${(sw * 0.92).toFixed(2)}"/>`;
      }

      return camWrap(inner, sc, dx, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },
];
