// The Yule Cat (Jólakötturinn, Iceland) — Slice P3 (Shots S18–S25)
// Peak 3 knitting countdown (12 -> 9 -> 6 -> 3 -> 2 -> 0 + unravel), table rip, window breach, Valley 3 floorStalk.
// Strict deterministic SVG (hash() only, zero Math.random()/wall-clock).
import * as LK from "../../../../tools/svg2d/lib/legend-yule-look.mjs";
import { drawBadstofa } from "../../../../tools/svg2d/lib/legend-yule-sets.mjs";
import {
  makeSol,
  makeAmma,
  drawSol,
  drawAmma,
  sampleBody,
  actor,
  drawKnitting,
  drawWallClock,
  drawOilLamp,
  drawHearthStool,
  resetIds,
} from "../../../../tools/svg2d/lib/legend-yule-cast.mjs";
import {
  drawYuleCatWindow,
  drawYuleCatStalk,
  drawYuleCatShadow,
  drawBreathMist,
  lastYule,
} from "../../../../tools/svg2d/lib/legend-yule-creature.mjs";
import { play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const { E, INK, lerp, clamp, hash } = LK;
const q = (v) => Math.round(v * 10) / 10;
const ease = (v) => {
  const c = clamp(v);
  return c * c * (3 - 2 * c);
};
const SOL = makeSol("sol");
const AMMA = makeAmma("amma");

const regFace = (x, person, pose, at, cam = null) => {
  const G = sampleBody(person, pose, at);
  let cx = G.F.x;
  let cy = G.F.y;
  let r = 0.52 * (at.k ?? 100);
  if (cam) {
    cx = 540 + (cx - 540 + (cam.dx ?? 0)) * (cam.sc ?? 1);
    cy = 960 + (cy - 960 + (cam.dy ?? 0)) * (cam.sc ?? 1);
    r *= cam.sc ?? 1;
  }
  x.face(cx, cy, r);
  return { x: cx, y: cy, r };
};

const faceBox = (person, pose, at) => {
  const G = sampleBody(person, pose, at);
  const k = at.k ?? 100;
  return { x: G.F.x, y: G.F.y, rx: (G.F.rx ?? 0.44) * k, ry: (G.F.ry ?? 0.54) * k };
};

const camWrap = (svg, sc = 1, dx = 0, dy = 0) =>
  `<g transform="translate(540,960) scale(${sc.toFixed(4)}) translate(${(-540 + dx).toFixed(1)},${(-960 + dy).toFixed(1)})">${svg}</g>`;

const pulseAt = (p, c, w = 0.16) =>
  p >= c && p <= c + w ? Math.sin(((p - c) / w) * Math.PI) : 0;

// Computed stool contact helper: aligns stool.topY directly beneath Amma's seated pelvis/thighs, legs grounded on floorY
function stoolForAmma(G, floorY) {
  const hipX = (G.R.P.hipL[0] + G.R.P.hipR[0]) / 2;
  const hipY = (G.R.P.hipL[1] + G.R.P.hipR[1]) / 2;
  const kneeY = Math.max(G.R.P.kneeL[1], G.R.P.kneeR[1]);
  const seatTopY = Math.max(hipY + 0.18 * G.k, kneeY + 0.04 * G.k);
  const s = clamp((floorY - seatTopY) / 112, 0.82, 1.85);
  const sx = hipX + (G.sY <= 0.12 ? 0.10 * G.k : -0.10 * G.k);
  return drawHearthStool(sx, floorY, s);
}

// Deterministic flying oak splinters for S19 table rip
function drawTableSplinters(u, seed = 190) {
  let out = "";
  for (let i = 0; i < 14; i++) {
    const sx = 540 + hash(seed + i * 7) * 280;
    const sy = 1040 + hash(seed + i * 11) * 240;
    const vx = 210 + hash(seed + i * 13) * 340;
    const vy = 60 + hash(seed + i * 17) * 260;
    const px = sx + vx * u;
    const py = sy + vy * u + 290 * u * u;
    const len = 28 + hash(seed + i * 19) * 62;
    const th = 5 + hash(seed + i * 23) * 12;
    const rot = (hash(seed + i * 29) - 0.5) * 140 + u * (i % 2 ? 220 : -200);
    const op = clamp(1.15 - u * 0.85);
    out +=
      `<g transform="translate(${q(px)},${q(py)}) rotate(${q(rot)})" opacity="${q(op)}">` +
      `<path d="M${q(-len / 2)},${q(-th / 2)} L${q(len / 2)},${q(-th * 0.25)} L${q(len * 0.42)},${q(th / 2)} L${q(-len * 0.48)},${q(th * 0.35)} Z" fill="${i % 3 ? E.frameOak : E.tableWood}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `</g>`;
  }
  return out;
}

// Deterministic 18 flying oak mullion beams + billowing polar snow cloud for S21B window breach
function drawBreachExplosion(u, seed = 210) {
  let out = "";
  // Billowing cold polar snow burst surging inward from the demolished window frame
  const puffOp = clamp(Math.sin(clamp(u) * Math.PI * 0.92) * 0.88 + 0.16);
  for (let i = 0; i < 7; i++) {
    const bx = lerp(880, 470 + hash(seed + i * 37) * 420, ease(clamp(u * 1.15)));
    const by = 520 + i * 95 + (hash(seed + i * 41) - 0.5) * 70 + u * 85;
    const rx = (95 + hash(seed + i * 43) * 120) * lerp(0.45, 1.35, u);
    const ry = rx * (0.55 + hash(seed + i * 47) * 0.22);
    out += `<ellipse cx="${q(bx)}" cy="${q(by)}" rx="${q(rx)}" ry="${q(ry)}" fill="${E.glassFrost}" opacity="${q(puffOp * (0.22 + (i % 3) * 0.08))}"/>`;
  }
  for (let i = 0; i < 18; i++) {
    const isSnow = i % 3 === 0;
    const sx = 690 + (hash(seed + i * 5) - 0.25) * 300;
    const sy = 560 + hash(seed + i * 9) * 520;
    const ang = Math.PI * (0.64 + hash(seed + i * 13) * 0.42);
    const spd = 210 + hash(seed + i * 17) * 320;
    const px = Math.max(465, sx + Math.cos(ang) * spd * u);
    const py = sy + Math.sin(ang) * spd * u * 0.72 + 250 * u * u;
    const op = clamp(1.22 - u * 0.72);
    if (isSnow) {
      const rx = 14 + hash(seed + i * 19) * 28;
      const ry = 9 + hash(seed + i * 23) * 20;
      const rot = hash(seed + i * 31) * 180 + u * 240;
      out +=
        `<g transform="translate(${q(px)},${q(py)}) rotate(${q(rot)})" opacity="${q(op)}">` +
        `<path d="M${q(-rx)},0 Q${q(-rx * 0.4)},${q(-ry)} ${q(rx * 0.6)},${q(-ry * 0.6)} Q${q(rx)},${q(ry * 0.2)} 0,${q(ry)} Q${q(-rx * 0.7)},${q(ry * 0.6)} ${q(-rx)},0 Z" fill="${E.glassFrost}" stroke="${INK}" stroke-width="1.8"/>` +
        `</g>`;
    } else {
      const len = 52 + hash(seed + i * 19) * 116;
      const th = 10 + hash(seed + i * 23) * 18;
      const rot = (hash(seed + i * 29) - 0.5) * 160 + u * (i % 2 ? 270 : -240);
      out +=
        `<g transform="translate(${q(px)},${q(py)}) rotate(${q(rot)})" opacity="${q(op)}">` +
        `<path d="M${q(-len / 2)},${q(-th / 2)} L${q(len / 2)},${q(-th * 0.2)} L${q(len * 0.36)},${q(th / 2)} L${q(-len * 0.44)},${q(th * 0.42)} Z" fill="${i % 2 ? E.frameOak : E.frameOakHi}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>` +
        `</g>`;
    }
  }
  return out;
}

// Amma's dark wool seated lap & cream apron resting in lower-left foreground of knitting macro shots (S20, S21A, S22)
function drawAmmaLapMacro() {
  return (
    `<path d="M-40,1260 C120,1215 365,1235 510,1315 C595,1365 620,1525 565,1945 L-40,1945 Z" fill="#3c3638" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M-40,1300 C115,1255 320,1270 465,1345 C525,1380 540,1565 495,1945 L-40,1945 Z" fill="#ddd5c2" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>` +
    `<path d="M290,1310 Q385,1520 355,1945 M135,1295 Q210,1560 185,1945" fill="none" stroke="#b4aa96" stroke-width="4" opacity="0.65"/>`
  );
}

// Continuous creeping cut frayed red yarn tail across dark floorboards (anchored to knitting right edge in S20 & S21A)
function drawCreepingYarnTail(x0, y0, tipX, tipY, p) {
  const wave = Math.sin(p * Math.PI * 3) * 24;
  const c1x = lerp(x0, tipX, 0.34) - 36 + wave * 0.5;
  const c1y = lerp(y0, tipY, 0.36);
  const c2x = lerp(x0, tipX, 0.72) + 46 - wave * 0.55;
  const c2y = lerp(y0, tipY, 0.78);
  const d = `M${q(x0)},${q(y0)} C${q(c1x)},${q(c1y)} ${q(c2x)},${q(c2y)} ${q(tipX)},${q(tipY)}`;
  let fibers = "";
  for (const [fx, fy] of [[-12, 16], [-4, 22], [6, 20], [14, 13]]) {
    fibers += `<line x1="${q(tipX)}" y1="${q(tipY)}" x2="${q(tipX + fx)}" y2="${q(tipY + fy)}" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>`;
    fibers += `<line x1="${q(tipX)}" y1="${q(tipY)}" x2="${q(tipX + fx)}" y2="${q(tipY + fy)}" stroke="${E.woolRed}" stroke-width="2.1" stroke-linecap="round"/>`;
  }
  return (
    `<path d="${d}" fill="none" stroke="#0d090f" stroke-width="14" stroke-linecap="round" opacity="0.32" transform="translate(4,6)"/>` +
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${E.woolRed}" stroke-width="6" stroke-linecap="round"/>` +
    fibers
  );
}

export const shots = [
  // ------------------------------------------------------------------ S18: PEAK 3 — Amma Drops Onto Stool, 12 Stitches Left
  {
    shot: 18,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);
      const sc = lerp(1.01, 1.07, ease(p));
      const chimePulse = Math.max(pulseAt(p, 0.18), pulseAt(p, 0.68));
      const dx = chimePulse * Math.sin(t * 95) * 2.5;
      const cam = { sc, dx, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1685], b: [1280, 1685] });

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(3.0));
      s0.pose.expr = { state: "fear", look: 0.8 };
      const solAt = { x: 355, y: 1685, k: 138, yaw: 44, on: "floor" };

      const Aa = actor(AMMA, { dir: -1 });
      const a0 = play(2.4 + x.u * 0.25, Aa.sit(8.0));
      a0.pose.expr = { state: "stern", talk: x.talk("L16", t), look: -0.4 };
      a0.pose.head = { ...a0.pose.head, nod: 14 };
      const ammaAt = { x: 645, y: 1685, k: 148, yaw: a0.yaw, on: "floor" };

      const faces = [faceBox(SOL, s0.pose, solAt), faceBox(AMMA, a0.pose, ammaAt)];
      const set = drawBadstofa("hearthClose", t, { fire: 0.95, seed: 118, faces });

      regFace(x, SOL, s0.pose, solAt, cam);
      regFace(x, AMMA, a0.pose, ammaAt, cam);

      const G = sampleBody(AMMA, a0.pose, ammaAt);
      const stool = stoolForAmma(G, 1685);
      const kx = (G.R.P.wristL[0] + G.R.P.wristR[0]) / 2 - 22;
      const ky = (G.R.P.wristL[1] + G.R.P.wristR[1]) / 2 - 12;

      const world =
        set.back +
        drawWallClock(685, 540, 0.95, {
          hour: 12,
          minute: 0,
          pendulumDeg: Math.sin(t * 3.1) * 9,
          chimePulse,
        }) +
        stool.svg +
        drawSol(SOL, s0.pose, solAt, { capelet: "clasped" }) +
        drawAmma(AMMA, a0.pose, ammaAt) +
        drawKnitting(kx, ky, 1.15, {
          loops: 12,
          tailLen: lerp(0.58, 0.52, p),
          phase: x.u * 28,
          rot: -6,
        }) +
        drawOilLamp(760, 190, 0.92, {
          anchor: "top",
          swayDeg: Math.sin(t * 2.8) * 6,
          flicker: t,
          faces,
        }) +
        set.front;

      return camWrap(world, sc, dx, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ------------------------------------------------------------------ S19: Claws Rip Wedged Table Violently Sideways
  {
    shot: 19,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);
      const tipStart = 0.22;
      const tipEnd = 0.62;
      const ts = p < tipEnd ? "wedged" : "ripped";
      const shake =
        p >= tipStart && p <= 0.72
          ? Math.sin((p - tipStart) * 145) * 15 * (1 - (p - tipStart) / 0.50)
          : Math.sin(t * 18) * 1.4;
      const sc = lerp(1.03, 1.06, ease(p));
      const cam = { sc, dx: shake, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] });

      // Approved braced stand flinch for Sól (hands cleanly at sides, zero weird stick arms, clear of Amma's face)
      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(3.2));
      const flinchU = ease(clamp((p - 0.16) / 0.32));
      s0.pose.lean = -5 * flinchU + Math.sin(t * 18) * 0.6;
      s0.pose.expr = { state: "fear", look: 0.9 };
      s0.pose.head = { ...s0.pose.head, nod: -4 * flinchU, roll: Math.sin(t * 20) * 1.6 };
      const solAt = { x: 185, y: 1620, k: 108, yaw: 42, on: "floor" };

      const Aa = actor(AMMA, { dir: -1 });
      const a0 = play(2.4 + x.u * 0.2, Aa.sit(8.0));
      a0.pose.expr = { state: "fear", look: 0.8 };
      a0.pose.head = { ...a0.pose.head, nod: 8 + Math.sin(t * 11) * 2.2 };
      const ammaAt = { x: 372, y: 1620, k: 114, yaw: a0.yaw, on: "floor" };

      const faces = [faceBox(SOL, s0.pose, solAt), faceBox(AMMA, a0.pose, ammaAt)];
      const set = drawBadstofa("wideWindow", t, {
        windowState: "shattered",
        tableState: ts,
        showMoon: false,
        fire: 0.95,
        blizzard: 1.4,
        seed: 119,
        faces,
      });

      regFace(x, SOL, s0.pose, solAt, cam);
      regFace(x, AMMA, a0.pose, ammaAt, cam);

      const G = sampleBody(AMMA, a0.pose, ammaAt);
      const stool = stoolForAmma(G, 1620);
      const kx = (G.R.P.wristL[0] + G.R.P.wristR[0]) / 2 - 8;
      const ky = (G.R.P.wristL[1] + G.R.P.wristR[1]) / 2 - 8;

      // Smoothly animate wedged table wrenching free, tipping & crashing sideways into ripped state (ZERO teleport!)
      let tableSvg = set.foregroundTable;
      if (p < tipStart) {
        const rattle = Math.sin(t * 58) * 2.2 * clamp(p / tipStart);
        tableSvg = `<g transform="translate(${q(rattle)},0) rotate(${q(rattle * 0.45)} 760 1280)">${set.foregroundTable}</g>`;
      } else if (p < tipEnd) {
        const tipU = ease((p - tipStart) / (tipEnd - tipStart));
        const tx = lerp(0, 275, tipU);
        const ty = lerp(0, 390, tipU * tipU);
        const rot = lerp(0, 74, tipU);
        tableSvg = `<g transform="translate(${q(tx)},${q(ty)}) rotate(${q(rot)} 960 1280)">${set.foregroundTable}</g>`;
      } else if (p < tipEnd + 0.14) {
        const settleU = (p - tipEnd) / 0.14;
        const bounceY = -Math.sin(settleU * Math.PI) * 14 * (1 - settleU);
        tableSvg = `<g transform="translate(0,${q(bounceY)})">${set.foregroundTable}</g>`;
      }

      const splinters = p >= tipStart && p <= 0.78 ? drawTableSplinters((p - tipStart) / (0.78 - tipStart), 191) : "";

      // Attached Yule Cat reaching cleanly THROUGH the shattered window behind interiorWall + windowFrame (ZERO detached paw!)
      const catSvg = drawYuleCatWindow({
        mode: "reach",
        facing: -1,
        x: lerp(845, 720, ease(p)) + Math.sin(t * 5.2) * 8,
        y: 848 + Math.sin(t * 6.4) * 6,
        scale: 1.24,
        reach: lerp(0.55, 1.06, ease(p)) + Math.sin(t * 7.2) * 0.05,
        expr: "roar",
        jawOpen: 0.86 + Math.sin(t * 8.6) * 0.09,
        breathPhase: t * 1.15,
        clawScratches: false,
        t,
        seed: 29,
      });

      const world =
        set.behindWindow +
        catSvg +
        set.interiorWall +
        set.windowFrame +
        set.floorLights +
        drawWallClock(205, 740, 1.05, {
          hour: 12,
          minute: 0,
          pendulumDeg: Math.sin(t * 3.1) * 9,
          chimePulse: Math.max(pulseAt(p, 0.16), pulseAt(p, 0.66)),
        }) +
        stool.svg +
        drawSol(SOL, s0.pose, solAt, { capelet: "clasped" }) +
        drawAmma(AMMA, a0.pose, ammaAt) +
        drawKnitting(kx, ky, 0.76, {
          loops: p < 0.5 ? 11 : 10,
          tailLen: lerp(0.52, 0.45, p),
          phase: x.u * 34,
          rot: Math.sin(t * 14) * 3,
        }) +
        tableSvg +
        splinters +
        drawOilLamp(540, 310, 0.95, {
          anchor: "top",
          swayDeg: Math.sin(t * 4.8) * 16,
          flicker: t,
          faces,
        }) +
        set.front;

      return camWrap(world, sc, shake, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ------------------------------------------------------------------ S20: Nine Stitches. Six. Cut Tail Crept Closer.
  {
    shot: 20,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);
      const sc = lerp(1.01, 1.07, ease(p));
      const dy = lerp(-12, 16, ease(p));
      const faces = [];

      // Preserve shattered-window & ripped-table continuity + lurking Yule Cat silhouette outside panes!
      const set = drawBadstofa("interiorClimax", t, {
        windowState: "shattered",
        tableState: "ripped",
        showMoon: false,
        fire: 0.85,
        blizzard: 1.3,
        seed: 120,
        faces,
      });

      const loops = p < 0.48 ? 9 : 6;
      const kx = 540;
      const ky = 1095;
      // Continuous frayed cut red yarn tail seamlessly extending from knitting's right yarn drop across dark floorboards
      const feedX = p < 0.48 ? 644 : 652;
      const feedY = p < 0.48 ? 1192 : 1228;
      const tipX = lerp(755, 678, ease(p));
      const tipY = lerp(1755, 1410, ease(p));

      const world =
        set.behindWindow +
        drawYuleCatShadow({
          x: 790 + Math.sin(t * 1.9) * 14,
          y: 805 + Math.cos(t * 1.5) * 6,
          scale: 0.92,
          facing: -1,
          opacity: 0.86,
          seed: 201,
        }) +
        set.interiorWall +
        set.windowFrame +
        set.floorLights +
        drawWallClock(200, 745, 0.96, {
          hour: 12,
          minute: 0,
          pendulumDeg: Math.sin(t * 3.1) * 9,
          chimePulse: Math.max(pulseAt(p, 0.15), pulseAt(p, 0.64)),
        }) +
        set.foregroundTable +
        drawAmmaLapMacro() +
        drawCreepingYarnTail(feedX, feedY, tipX, tipY, p) +
        drawKnitting(kx, ky, 2.28, {
          hands: true,
          loops,
          tailLen: 0,
          phase: x.u * 36,
          rot: Math.sin(t * 18) * 3.0,
        }) +
        set.front;

      return camWrap(world, sc, 0, dy) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ------------------------------------------------------------------ S21: Three Left -> Oak Window Frame Explodes in Snow!
  {
    shot: 21,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);

      if (p < 0.34) {
        // Cut A: Macro 3 open loops gripped by weathered hands over apron/floorboards, shattered window + cat behind!
        const aU = ease(p / 0.34);
        const sc = lerp(1.04, 1.10, aU);
        const set = drawBadstofa("interiorClimax", t, {
          windowState: "shattered",
          tableState: "ripped",
          showMoon: false,
          fire: 0.85,
          blizzard: 1.4,
          seed: 120,
        });
        const feedX = 660;
        const feedY = 1245;
        // Seamless continuation from S20 end tip (678, 1410) creeping dangerously close to hands!
        const tipX = lerp(678, 668, aU);
        const tipY = lerp(1410, 1320, aU);

        const world =
          set.behindWindow +
          drawYuleCatShadow({
            x: 775 + Math.sin(t * 2.4) * 10,
            y: 800,
            scale: 0.96,
            facing: -1,
            opacity: 0.88,
            seed: 202,
          }) +
          set.interiorWall +
          set.windowFrame +
          set.floorLights +
          drawWallClock(200, 745, 0.96, {
            hour: 12,
            minute: 0,
            pendulumDeg: Math.sin(t * 3.1) * 9,
          }) +
          set.foregroundTable +
          drawAmmaLapMacro() +
          drawCreepingYarnTail(feedX, feedY, tipX, tipY, p + 1.0) +
          drawKnitting(540, 1105, 2.32, {
            hands: true,
            loops: 3,
            tailLen: 0,
            phase: x.u * 38,
            rot: -3,
          }) +
          set.front;
        return camWrap(world, sc, 0, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
      }

      // Cut B: Oak window frame explodes in snow! (`windowState: "demolished"`, knitting stays on Amma's lap!)
      const bU = ease((p - 0.34) / 0.66);
      const shake = p <= 0.62 ? Math.sin((p - 0.34) * 155) * 18 * (1 - (p - 0.34) / 0.28) : Math.sin(t * 20) * 1.5;
      const cam = { sc: 1.0, dx: shake, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] });

      const Aa = actor(AMMA, { dir: -1 });
      const a0 = play(2.4 + x.u * 0.2, Aa.sit(8.0));
      a0.pose.expr = { state: "fear", look: 0.85 };
      a0.pose.head = { ...a0.pose.head, nod: 6 + Math.sin(t * 12) * 2 };
      const ammaAt = { x: 350, y: 1620, k: 114, yaw: a0.yaw, on: "floor" };

      // Approved natural braced-flinch stand pose for Sól (clear of Amma's neck, zero crab arms!)
      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(3.2));
      s0.pose.lean = -7 * bU + Math.sin(t * 20) * 0.7;
      s0.pose.expr = { state: "fear", look: 0.9 };
      s0.pose.head = { ...s0.pose.head, nod: -6 * bU, roll: Math.sin(t * 22) * 1.8 };
      const solAt = { x: 165, y: 1620, k: 108, yaw: 38, on: "floor" };

      const faces = [faceBox(SOL, s0.pose, solAt), faceBox(AMMA, a0.pose, ammaAt)];
      const set = drawBadstofa("wideWindow", t, {
        windowState: "demolished",
        tableState: "ripped",
        showMoon: false,
        fire: 0.95,
        blizzard: 1.65,
        seed: 121,
        faces,
      });

      regFace(x, SOL, s0.pose, solAt, cam);
      regFace(x, AMMA, a0.pose, ammaAt, cam);

      const G = sampleBody(AMMA, a0.pose, ammaAt);
      const stool = stoolForAmma(G, 1620);
      const kx = (G.R.P.wristL[0] + G.R.P.wristR[0]) / 2 - 8;
      const ky = (G.R.P.wristL[1] + G.R.P.wristR[1]) / 2 - 8;

      const world =
        set.behindWindow +
        drawYuleCatWindow({
          mode: "reach",
          facing: -1,
          x: lerp(855, 725, bU),
          y: 855 + Math.sin(t * 7) * 5,
          scale: 1.32,
          reach: lerp(0.85, 1.15, bU),
          expr: "roar",
          jawOpen: 0.96,
          breathPhase: t * 1.1,
          clawScratches: false,
          t,
          seed: 31,
        }) +
        set.interiorWall +
        set.windowFrame +
        set.floorLights +
        drawWallClock(205, 740, 1.05, {
          hour: 12,
          minute: 0,
          pendulumDeg: Math.sin(t * 3.1) * 9,
          chimePulse: pulseAt(p, 0.40),
        }) +
        stool.svg +
        drawSol(SOL, s0.pose, solAt, { capelet: "clasped" }) +
        drawAmma(AMMA, a0.pose, ammaAt) +
        drawKnitting(kx, ky, 0.78, {
          loops: 3,
          tailLen: 0.16,
          phase: x.u * 32,
          rot: -5,
        }) +
        set.foregroundTable +
        drawBreachExplosion(bU, 211) +
        drawOilLamp(540, 310, 0.95, {
          anchor: "top",
          swayDeg: Math.sin(t * 5.2) * 20,
          flicker: t,
          faces,
        }) +
        set.front;

      return camWrap(world, 1.0, shake, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ------------------------------------------------------------------ S22: SCARCITY PAYOFF — Two Left, Cut End Slips & Loops Unravel
  {
    shot: 22,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);
      const sc = lerp(1.01, 1.08, ease(p));
      const dy = lerp(0, -32, ease(clamp((p - 0.35) / 0.65)));

      // Strict continuity: demolished window + ripped table + swirling blizzard snow (NEVER reset to intact window!)
      const set = drawBadstofa("interiorClimax", t, {
        windowState: "demolished",
        tableState: "ripped",
        showMoon: false,
        fire: 0.72,
        blizzard: 1.55,
        seed: 122,
      });

      const slipU = ease(clamp((p - 0.28) / 0.70));
      const loops = p < 0.28 ? 2 : p < 0.46 ? 1 : 0;
      const ky = lerp(1095, 1215, ease(clamp((p - 0.44) / 0.56)));

      const world =
        set.behindWindow +
        set.interiorWall +
        set.windowFrame +
        set.floorLights +
        drawWallClock(200, 745, 0.96, {
          hour: 12,
          minute: 0,
          pendulumDeg: Math.sin(t * 3.1) * 8,
          chimePulse: pulseAt(p, 0.25),
        }) +
        set.foregroundTable +
        drawAmmaLapMacro() +
        // hands: true -> weathered fingers visibly lose grip, needles tip down, ONE continuous wavy unraveling red yarn path spills to floorboards!
        drawKnitting(540, ky, 2.42, {
          hands: true,
          loops,
          tailLen: lerp(0.14, 0.01, clamp(p / 0.35)),
          unravel: slipU,
          phase: p < 0.30 ? x.u * 26 : 0,
          rot: lerp(0, 15, slipU),
        }) +
        set.front;

      return camWrap(world, sc, 0, dy) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ------------------------------------------------------------------ S23: Full Breach — Colossal Yule Cat Steps FULLY INSIDE Beneath Rafters
  {
    shot: 23,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);
      const sc = lerp(1.01, 1.06, ease(p));
      const thump = (pulseAt(p, 0.42, 0.08) + pulseAt(p, 0.78, 0.08)) * 4;
      const cam = { sc, dx: 0, dy: thump };

      logSurface({ id: "floor", a: [-200, 1650], b: [1280, 1650] });
      logSurface({ id: "floor2", a: [-200, 1675], b: [1280, 1675] });

      const Aa = actor(AMMA, { dir: 1 });
      const a0 = play(lerp(0.65, 2.35, ease(p)), Aa.kneel(9.0));
      a0.pose.expr = { state: "fear", look: 0.9 };
      const ammaAt = { x: 188, y: 1650, k: 112, yaw: a0.yaw, on: "floor" };

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(3.2));
      s0.pose.expr = { state: "fear", look: 0.9 };
      const solAt = { x: 400, y: 1675, k: 104, yaw: 42, on: "floor2" };

      const faces = [faceBox(AMMA, a0.pose, ammaAt), faceBox(SOL, s0.pose, solAt)];
      const set = drawBadstofa("interiorClimax", t, {
        windowState: "demolished",
        tableState: "ripped",
        showMoon: false,
        fire: 0.92,
        blizzard: 1.35,
        seed: 123,
        faces,
      });

      regFace(x, AMMA, a0.pose, ammaAt, cam);
      regFace(x, SOL, s0.pose, solAt, cam);

      // Colossal Frost-Stalker stepping down from demolished window sill onto pine planks (4-beat step-down + shoulder shock-settle!)
      const stepU = lerp(p, ease(p), 0.35);
      const catS23 = drawYuleCatStalk({
        mode: "enter",
        x: lerp(955, 845, stepU),
        y: lerp(1135, 1265, ease(p)),
        scale: 1.24,
        facing: -1,
        expr: "snarl",
        jawOpen: lerp(0.36, 0.56, ease(p)),
        stepDown: ease(p),
        stridePhase: 0.08 + stepU * 0.62,
        strideAmp: lerp(0.50, 0.92, clamp(p / 0.45)),
        stepReach: 44,
        stepLift: 38,
        tailWag: Math.sin(t * 2.1) * 0.42,
        breathPhase: t * 0.55,
        t,
        seed: 33,
      });

      const world =
        set.back +
        drawWallClock(200, 745, 1.02, {
          hour: 12,
          minute: 0,
          pendulumDeg: Math.sin(t * 3.1) * 8,
        }) +
        drawHearthStool(270, 1605, 0.92).svg +
        drawKnitting(305, 1642, 0.52, {
          loops: 0,
          tailLen: 0.05,
          unravel: 1,
          flat: true,
          rot: 22,
        }) +
        drawAmma(AMMA, a0.pose, ammaAt) +
        drawSol(SOL, s0.pose, solAt, { capelet: "clasped" }) +
        catS23 +
        set.foregroundTable +
        drawOilLamp(535, 350, 0.96, {
          anchor: "top",
          swayDeg: Math.sin(t * 2.5) * 11,
          flicker: t,
          faces,
        }) +
        set.front;

      return camWrap(world, sc, 0, thump) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ------------------------------------------------------------------ S24: VALLEY 3 — Hitchcock Silent Stalk + CHIME 10
  {
    shot: 24,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);
      const sc = lerp(1.02, 1.06, ease(p));
      const dx = lerp(-10, 12, ease(p));
      const cam = { sc, dx, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1660], b: [1280, 1660] });
      logSurface({ id: "floor2", a: [-200, 1560], b: [1280, 1560] });

      // Staggered cleanly: kneeling Amma far-left, standing Sól mid-background-left (100% unobstructed crimson capelet!)
      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(2.4));
      s0.pose.expr = { state: "fear", look: 0.85 };
      const solAt = { x: 350, y: 1555, k: 94, yaw: 38, on: "floor2" };

      const Aa = actor(AMMA, { dir: 1 });
      const a0 = play(2.6 + x.u * 0.15, Aa.kneel(9.0));
      a0.pose.expr = { state: "fear", look: 0.9 };
      const ammaAt = { x: 185, y: 1660, k: 112, yaw: a0.yaw, on: "floor" };

      const faces = [faceBox(SOL, s0.pose, solAt), faceBox(AMMA, a0.pose, ammaAt)];
      const set = drawBadstofa("interiorClimax", t, {
        windowState: "demolished",
        tableState: "ripped",
        showMoon: false,
        fire: 0.78,
        blizzard: 1.15,
        seed: 124,
        faces,
      });

      regFace(x, SOL, s0.pose, solAt, cam);
      regFace(x, AMMA, a0.pose, ammaAt, cam);

      // True zero-slip 4-beat diagonal panther prowl walk across floorboards (x & stridePhase coupled on walkU!)
      const walkU = lerp(p, ease(p), 0.30);
      const catSvg = drawYuleCatStalk({
        mode: "stalk",
        x: lerp(915, 775, walkU),
        y: 1368,
        scale: 1.16,
        facing: -1,
        expr: "stalk",
        jawOpen: lerp(0.18, 0.28, ease(p)),
        stridePhase: 0.12 + walkU * 0.86,
        strideAmp: 1.0,
        stepReach: 48,
        stepLift: 48,
        tailWag: Math.sin(t * 1.6) * 0.48,
        breathPhase: t * 0.4,
        t,
        seed: 34,
      });
      const breathSvg = drawBreathMist(lastYule.mouth[0], lastYule.mouth[1], {
        dir: -1,
        scale: 0.85,
        phase: t * 0.45,
        opacity: 0.72,
      });

      const world =
        set.back +
        drawWallClock(200, 745, 1.0, {
          hour: 12,
          minute: 0,
          pendulumDeg: Math.sin(t * 3.1) * 7,
          chimePulse: pulseAt(p, 0.62),
        }) +
        drawKnitting(325, 1652, 0.5, {
          loops: 0,
          tailLen: 0.04,
          unravel: 1,
          flat: true,
          rot: 20,
        }) +
        drawSol(SOL, s0.pose, solAt, { capelet: "clasped" }) +
        drawAmma(AMMA, a0.pose, ammaAt) +
        catSvg +
        breathSvg +
        set.foregroundTable +
        drawOilLamp(535, 350, 0.96, {
          anchor: "top",
          swayDeg: Math.sin(t * 1.8) * 7,
          flicker: t,
          faces,
        }) +
        set.front;

      return camWrap(world, sc, dx, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ------------------------------------------------------------------ S25: Escalating Hush — Full Crouching Predator Measuring Grandma's Throat
  {
    shot: 25,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);
      const sc = lerp(1.03, 1.09, ease(p));
      const dx = lerp(-6, 12, ease(p));
      const cam = { sc, dx, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1655], b: [1280, 1655] });

      // Animated kneeling Amma shrinking back slightly in wide-eyed terror
      const Aa = actor(AMMA, { dir: 1 });
      const shrink = ease(p);
      const a0 = play(2.5 + x.u * 0.35, Aa.kneel(9.0));
      a0.pose.lean = lerp(-1, -9, shrink);
      a0.pose.expr = { state: "fear", look: 0.95 };
      a0.pose.head = { ...a0.pose.head, nod: lerp(-3, -11, shrink), roll: Math.sin(t * 18) * 1.5 };
      const ammaAt = { x: 240, y: 1655, k: 124, yaw: a0.yaw, on: "floor" };

      const faces = [faceBox(AMMA, a0.pose, ammaAt)];
      const set = drawBadstofa("interiorClimax", t, {
        windowState: "demolished",
        tableState: "ripped",
        showMoon: false,
        fire: 0.72,
        blizzard: 1.1,
        seed: 125,
        faces,
      });

      regFace(x, AMMA, a0.pose, ammaAt, cam);

      // Full connected crouching predator deliberately lifting near foreleg & pressing 5 scythe-claws slowly into pine planks!
      const pressU = ease(p);
      const catSvg = drawYuleCatStalk({
        mode: "crouch",
        x: lerp(796, 776, pressU),
        y: 1435,
        scale: 1.15,
        facing: -1,
        expr: "stalk",
        jawOpen: lerp(0.22, 0.40, pressU),
        clawPress: pressU,
        tailWag: Math.sin(t * 1.8) * 0.44,
        breathPhase: t * 0.45,
        t,
        seed: 35,
      });
      // Pale polar breath mist anchored strictly to lastYule.mouth drifting toward Amma's old brown collar (NEVER on her forehead!)
      const breathSvg = drawBreathMist(lastYule.mouth[0], lastYule.mouth[1], {
        dir: -1,
        scale: 0.88,
        phase: t * 0.45,
        opacity: 0.74,
      });

      const world =
        set.back +
        drawWallClock(200, 745, 1.0, {
          hour: 12,
          minute: 0,
          pendulumDeg: Math.sin(t * 3.1) * 7,
        }) +
        drawKnitting(365, 1648, 0.52, {
          loops: 0,
          tailLen: 0.04,
          unravel: 1,
          flat: true,
          rot: 18,
        }) +
        drawAmma(AMMA, a0.pose, ammaAt) +
        catSvg +
        breathSvg +
        set.foregroundTable +
        drawOilLamp(535, 350, 0.96, {
          anchor: "top",
          swayDeg: Math.sin(t * 1.5) * 6,
          flicker: t,
          faces,
        }) +
        set.front;

      return camWrap(world, sc, dx, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },
];
