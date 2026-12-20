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
  drawYuleCatHead,
  drawYuleCatPaw,
  drawYuleCatStalk,
  drawBreathMist,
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

// Deterministic flying oak splinters for S19 table rip
function drawTableSplinters(u, seed = 190) {
  let out = "";
  for (let i = 0; i < 12; i++) {
    const sx = 540 + hash(seed + i * 7) * 280;
    const sy = 1120 + hash(seed + i * 11) * 180;
    const vx = 220 + hash(seed + i * 13) * 320;
    const vy = 80 + hash(seed + i * 17) * 260;
    const px = sx + vx * u;
    const py = sy + vy * u + 280 * u * u;
    const len = 26 + hash(seed + i * 19) * 58;
    const th = 5 + hash(seed + i * 23) * 11;
    const rot = (hash(seed + i * 29) - 0.5) * 140 + u * (i % 2 ? 210 : -190);
    const op = clamp(1.15 - u * 0.9);
    out += `<g transform="translate(${q(px)},${q(py)}) rotate(${q(rot)})" opacity="${q(op)}">` +
      `<path d="M${q(-len / 2)},${q(-th / 2)} L${q(len / 2)},${q(-th * 0.25)} L${q(len * 0.42)},${q(th / 2)} L${q(-len * 0.48)},${q(th * 0.35)} Z" fill="${i % 3 ? E.frameOak : E.tableWood}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `</g>`;
  }
  return out;
}

// Deterministic 16 flying oak mullion beams & snow chunks for S21 window breach
function drawBreachExplosion(u, seed = 210) {
  let out = "";
  for (let i = 0; i < 16; i++) {
    const isSnow = i % 3 === 0;
    const sx = 640 + (hash(seed + i * 5) - 0.4) * 340;
    const sy = 640 + hash(seed + i * 9) * 520;
    const ang = Math.PI * (0.68 + hash(seed + i * 13) * 0.55);
    const spd = 280 + hash(seed + i * 17) * 520;
    const px = sx + Math.cos(ang) * spd * u;
    const py = sy + Math.sin(ang) * spd * u * 0.72 + 240 * u * u;
    const op = clamp(1.2 - u * 0.75);
    if (isSnow) {
      const rx = 12 + hash(seed + i * 19) * 26;
      const ry = 8 + hash(seed + i * 23) * 18;
      const rot = hash(seed + i * 31) * 180 + u * 240;
      out += `<g transform="translate(${q(px)},${q(py)}) rotate(${q(rot)})" opacity="${q(op)}">` +
        `<path d="M${q(-rx)},0 Q${q(-rx * 0.4)},${q(-ry)} ${q(rx * 0.6)},${q(-ry * 0.6)} Q${q(rx)},${q(ry * 0.2)} 0,${q(ry)} Q${q(-rx * 0.7)},${q(ry * 0.6)} ${q(-rx)},0 Z" fill="${E.glassFrost}" stroke="${INK}" stroke-width="1.8"/>` +
        `</g>`;
    } else {
      const len = 48 + hash(seed + i * 19) * 110;
      const th = 9 + hash(seed + i * 23) * 18;
      const rot = (hash(seed + i * 29) - 0.5) * 160 + u * (i % 2 ? 260 : -230);
      out += `<g transform="translate(${q(px)},${q(py)}) rotate(${q(rot)})" opacity="${q(op)}">` +
        `<path d="M${q(-len / 2)},${q(-th / 2)} L${q(len / 2)},${q(-th * 0.2)} L${q(len * 0.36)},${q(th / 2)} L${q(-len * 0.44)},${q(th * 0.42)} Z" fill="${i % 2 ? E.frameOak : E.frameOakHi}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>` +
        `</g>`;
    }
  }
  return out;
}

// Continuous creeping cut frayed red yarn tail across dark floorboards (S20)
function drawCreepingYarnTail(tipX, tipY, p) {
  const x0 = 615, y0 = 1185;
  const wave = Math.sin(p * Math.PI * 3) * 28;
  const c1x = lerp(x0, tipX, 0.32) - 42 + wave * 0.5;
  const c1y = lerp(y0, tipY, 0.36);
  const c2x = lerp(x0, tipX, 0.72) + 52 - wave * 0.6;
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

// Cascading unraveled crimson yarn loops spilling across floorboards (S22)
function drawUnraveledPool(slipU, seed = 220) {
  const grow = ease(slipU);
  if (grow <= 0.01) return "";
  let out = "";
  const strands = [
    { x0: 540, y0: 1470, x1: 310, y1: 1625, cx1: 420, cy1: 1525, cx2: 410, cy2: 1675 },
    { x0: 548, y0: 1478, x1: 775, y1: 1645, cx1: 650, cy1: 1510, cx2: 670, cy2: 1705 },
    { x0: 530, y0: 1484, x1: 465, y1: 1715, cx1: 470, cy1: 1595, cx2: 610, cy2: 1650 },
    { x0: 562, y0: 1482, x1: 695, y1: 1565, cx1: 625, cy1: 1590, cx2: 745, cy2: 1515 },
  ];
  for (let i = 0; i < strands.length; i++) {
    const s = strands[i];
    const ex = lerp(s.x0, s.x1, grow);
    const ey = lerp(s.y0, s.y1, grow);
    const c1x = lerp(s.x0, s.cx1, grow) + Math.sin(seed + i * 2 + grow * 6) * 14 * grow;
    const c1y = lerp(s.y0, s.cy1, grow);
    const c2x = lerp(s.x0, s.cx2, grow) - Math.cos(seed + i * 3 + grow * 5) * 16 * grow;
    const c2y = lerp(s.y0, s.cy2, grow);
    const d = `M${q(s.x0)},${q(s.y0)} C${q(c1x)},${q(c1y)} ${q(c2x)},${q(c2y)} ${q(ex)},${q(ey)}`;
    out += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`;
    out += `<path d="${d}" fill="none" stroke="${E.woolRed}" stroke-width="5" stroke-linecap="round"/>`;
  }
  // Spilled looping curls along the floorboards (y = 1480..1720)
  for (let i = 0; i < 6; i++) {
    const appear = clamp((grow - i * 0.1) / 0.35);
    if (appear <= 0) continue;
    const lx = 365 + i * 68 + (hash(seed + i * 11) - 0.5) * 28;
    const ly = 1525 + hash(seed + i * 17) * 165;
    const r = (22 + hash(seed + i * 13) * 26) * appear;
    const d = `M${q(lx - r)},${q(ly)} C${q(lx - r * 0.8)},${q(ly - r * 1.15)} ${q(lx + r * 0.9)},${q(ly - r * 0.95)} ${q(lx + r)},${q(ly + r * 0.15)} C${q(lx + r * 0.9)},${q(ly + r * 0.85)} ${q(lx - r * 0.4)},${q(ly + r * 0.72)} ${q(lx - r * 0.65)},${q(ly + r * 0.12)}`;
    out += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/>`;
    out += `<path d="${d}" fill="none" stroke="${E.woolRed}" stroke-width="4.6" stroke-linecap="round"/>`;
  }
  return out;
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
        drawHearthStool(640, 1685, 1.14).svg +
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
      const ts = p < 0.34 ? "wedged" : "ripped";
      const shake = p >= 0.34 && p <= 0.58 ? Math.sin((p - 0.34) * 140) * 16 * (1 - (p - 0.34) / 0.24) : 0;
      const sc = 1.04;
      const cam = { sc, dx: shake, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] });

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.scream(3.2));
      s0.pose.expr = { state: "fear", look: 0.9 };
      const solAt = { x: 210, y: 1620, k: 108, yaw: 44, on: "floor" };

      const Aa = actor(AMMA, { dir: -1 });
      const a0 = play(2.4 + x.u * 0.2, Aa.sit(8.0));
      a0.pose.expr = { state: "fear", look: 0.8 };
      const ammaAt = { x: 360, y: 1620, k: 114, yaw: a0.yaw, on: "floor" };

      const faces = [faceBox(SOL, s0.pose, solAt), faceBox(AMMA, a0.pose, ammaAt)];
      const set = drawBadstofa("wideWindow", t, {
        windowState: "shattered",
        tableState: ts,
        fire: 0.95,
        blizzard: 1.35,
        seed: 119,
        faces,
      });

      regFace(x, SOL, s0.pose, solAt, cam);
      regFace(x, AMMA, a0.pose, ammaAt, cam);

      const splinters = p >= 0.34 && p <= 0.65 ? drawTableSplinters((p - 0.34) / 0.31, 191) : "";
      const ripPaw =
        p < 0.48
          ? drawYuleCatPaw({
              x: lerp(515, 795, ease(clamp((p - 0.15) / 0.33))),
              y: lerp(960, 1280, ease(p)),
              scale: 1.18,
              rot: 22,
              spread: 0.92,
              slash: 0.5,
              side: -1,
              wrist: true,
              seed: 61,
            })
          : "";

      const world =
        set.behindWindow +
        drawYuleCatWindow({
          mode: "reach",
          facing: -1,
          x: lerp(835, 735, ease(p)),
          y: 845,
          scale: 1.24,
          reach: lerp(0.55, 1.02, ease(p)),
          expr: "roar",
          jawOpen: 0.94,
          breathPhase: t * 0.9,
          t,
          seed: 29,
        }) +
        set.interiorWall +
        set.windowFrame +
        set.floorLights +
        drawWallClock(205, 740, 1.05, {
          hour: 12,
          minute: 0,
          pendulumDeg: Math.sin(t * 3.1) * 9,
          chimePulse: Math.max(pulseAt(p, 0.16), pulseAt(p, 0.66)),
        }) +
        drawHearthStool(360, 1620, 1.02).svg +
        drawSol(SOL, s0.pose, solAt, { capelet: "clasped" }) +
        drawAmma(AMMA, a0.pose, ammaAt) +
        drawKnitting(405, 1345, 0.72, {
          loops: p < 0.5 ? 11 : 10,
          tailLen: lerp(0.52, 0.46, p),
          phase: x.u * 30,
        }) +
        set.foregroundTable +
        splinters +
        ripPaw +
        drawOilLamp(540, 310, 0.95, {
          anchor: "top",
          swayDeg: Math.sin(t * 4.5) * 15,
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
      const sc = lerp(1.02, 1.09, ease(p));
      const dy = lerp(-20, 25, ease(p));
      const faces = [];
      const set = drawBadstofa("floorStalk", t, {
        windowState: "shattered",
        fire: 0.85,
        seed: 120,
        faces,
      });

      const loops = p < 0.48 ? 9 : 6;
      const tipX = lerp(425, 575, ease(p));
      const tipY = lerp(1755, 1345, ease(p));

      const world =
        set.back +
        drawWallClock(265, 465, 0.82, {
          hour: 12,
          minute: 0,
          pendulumDeg: Math.sin(t * 3.1) * 9,
          chimePulse: Math.max(pulseAt(p, 0.15), pulseAt(p, 0.64)),
        }) +
        drawCreepingYarnTail(tipX, tipY, p) +
        drawKnitting(540, 1065, 2.48, {
          loops,
          tailLen: lerp(0.42, 0.24, p),
          phase: x.u * 36,
          rot: Math.sin(t * 18) * 3.5,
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
        // Cut A: Macro 3 open loops & dangerously short frayed red stub
        const aU = p / 0.34;
        const sc = lerp(1.03, 1.11, aU);
        const set = drawBadstofa("darkClose", t, { fire: 0.82, seed: 121 });
        const world =
          set.back +
          drawKnitting(540, 1140, 2.72, {
            loops: 3,
            tailLen: lerp(0.24, 0.14, aU),
            phase: x.u * 38,
            rot: -4,
          }) +
          set.front;
        return camWrap(world, sc, 0, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
      }

      // Cut B: Oak window frame explodes in snow!
      const bU = ease((p - 0.34) / 0.66);
      const shake = p <= 0.58 ? Math.sin((p - 0.34) * 150) * 18 * (1 - (p - 0.34) / 0.24) : 0;
      const cam = { sc: 1.0, dx: shake, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] });

      const Aa = actor(AMMA, { dir: -1 });
      const a0 = play(2.4 + x.u * 0.2, Aa.sit(8.0));
      a0.pose.expr = { state: "fear", look: 0.85 };
      const ammaAt = { x: 340, y: 1620, k: 114, yaw: a0.yaw, on: "floor" };

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.scream(3.2));
      s0.pose.expr = { state: "fear", look: 0.9 };
      const solAt = { x: 162, y: 1620, k: 108, yaw: 36, on: "floor" };

      const faces = [faceBox(SOL, s0.pose, solAt), faceBox(AMMA, a0.pose, ammaAt)];
      const set = drawBadstofa("wideWindow", t, {
        windowState: "demolished",
        tableState: "ripped",
        fire: 0.95,
        blizzard: 1.5,
        seed: 121,
        faces,
      });

      regFace(x, SOL, s0.pose, solAt, cam);
      regFace(x, AMMA, a0.pose, ammaAt, cam);

      const world =
        set.behindWindow +
        set.interiorWall +
        set.windowFrame +
        set.floorLights +
        drawWallClock(205, 740, 1.05, {
          hour: 12,
          minute: 0,
          pendulumDeg: Math.sin(t * 3.1) * 9,
          chimePulse: pulseAt(p, 0.40),
        }) +
        drawHearthStool(340, 1620, 1.02).svg +
        drawSol(SOL, s0.pose, solAt, { capelet: "clasped" }) +
        drawAmma(AMMA, a0.pose, ammaAt) +
        set.foregroundTable +
        drawYuleCatWindow({
          mode: "reach",
          facing: -1,
          x: lerp(795, 675, bU),
          y: 860,
          scale: 1.34,
          reach: 1.12,
          expr: "roar",
          jawOpen: 0.96,
          breathPhase: t,
          t,
          seed: 31,
        }) +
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
      const sc = lerp(1.02, 1.10, ease(p));
      const dy = lerp(0, -45, ease(clamp((p - 0.35) / 0.65)));
      const set = drawBadstofa("floorStalk", t, {
        windowState: "demolished",
        fire: 0.72,
        seed: 122,
      });

      const slipU = ease(clamp((p - 0.30) / 0.68));
      const loops = p < 0.30 ? 2 : p < 0.46 ? 1 : 0;
      const ky = lerp(1090, 1465, ease(clamp((p - 0.48) / 0.50)));

      const world =
        set.back +
        drawWallClock(265, 465, 0.82, {
          hour: 12,
          minute: 0,
          pendulumDeg: Math.sin(t * 3.1) * 8,
          chimePulse: pulseAt(p, 0.25),
        }) +
        (p >= 0.32 ? drawUnraveledPool(slipU, 221) : "") +
        drawKnitting(540, ky, 2.75, {
          loops,
          tailLen: lerp(0.14, 0.01, clamp(p / 0.35)),
          unravel: slipU,
          phase: p < 0.32 ? x.u * 26 : 0,
          rot: lerp(0, 26, slipU),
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
      const sc = lerp(1.01, 1.07, ease(p));
      const thump = (pulseAt(p, 0.42, 0.08) + pulseAt(p, 0.78, 0.08)) * 4;
      const cam = { sc, dx: 0, dy: thump };

      logSurface({ id: "floor", a: [-200, 1645], b: [1280, 1645] });
      logSurface({ id: "floor2", a: [-200, 1675], b: [1280, 1675] });

      const Aa = actor(AMMA, { dir: 1 });
      const a0 = play(lerp(0.65, 2.35, ease(p)), Aa.kneel(9.0));
      a0.pose.expr = { state: "fear", look: 0.9 };
      const ammaAt = { x: 285, y: 1645, k: 118, yaw: a0.yaw, on: "floor" };

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(3.2));
      s0.pose.expr = { state: "fear", look: 0.9 };
      const solAt = { x: 475, y: 1675, k: 110, yaw: 44, on: "floor2" };

      const faces = [faceBox(AMMA, a0.pose, ammaAt), faceBox(SOL, s0.pose, solAt)];
      const set = drawBadstofa("interiorClimax", t, {
        windowState: "demolished",
        tableState: "ripped",
        fire: 0.92,
        blizzard: 1.25,
        seed: 123,
        faces,
      });

      regFace(x, AMMA, a0.pose, ammaAt, cam);
      regFace(x, SOL, s0.pose, solAt, cam);

      const world =
        set.back +
        drawWallClock(200, 745, 1.02, {
          hour: 12,
          minute: 0,
          pendulumDeg: Math.sin(t * 3.1) * 8,
        }) +
        drawHearthStool(355, 1615, 0.96).svg +
        drawKnitting(392, 1638, 0.55, {
          loops: 0,
          tailLen: 0.05,
          unravel: 1,
          flat: true,
          rot: 22,
        }) +
        drawAmma(AMMA, a0.pose, ammaAt) +
        drawSol(SOL, s0.pose, solAt, { capelet: "clasped" }) +
        drawYuleCatStalk({
          mode: "enter",
          x: lerp(940, 790, ease(p)),
          y: lerp(1310, 1365, ease(p)),
          scale: 1.32,
          facing: -1,
          expr: "snarl",
          jawOpen: 0.45,
          breathPhase: t * 0.5,
          t,
          seed: 33,
        }) +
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
      const sc = 1.04;
      const dx = lerp(-12, 16, ease(p));
      const cam = { sc, dx, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1610], b: [1280, 1610] });
      logSurface({ id: "floor2", a: [-200, 1560], b: [1280, 1560] });

      const As = actor(SOL, { dir: 1 });
      const s0 = play(x.u, As.stand(2.4));
      s0.pose.expr = { state: "fear", look: -0.3 };
      const solAt = { x: 565, y: 1560, k: 102, yaw: 35, on: "floor2" };

      const Aa = actor(AMMA, { dir: 1 });
      const a0 = play(2.6 + x.u * 0.15, Aa.kneel(9.0));
      a0.pose.expr = { state: "fear", look: 0.9 };
      const ammaAt = { x: 250, y: 1610, k: 114, yaw: a0.yaw, on: "floor" };

      const faces = [faceBox(SOL, s0.pose, solAt), faceBox(AMMA, a0.pose, ammaAt)];
      const set = drawBadstofa("floorStalk", t, {
        windowState: "demolished",
        fire: 0.72,
        seed: 124,
        faces,
      });

      regFace(x, SOL, s0.pose, solAt, cam);
      regFace(x, AMMA, a0.pose, ammaAt, cam);

      const world =
        set.back +
        drawWallClock(265, 465, 0.85, {
          hour: 12,
          minute: 0,
          pendulumDeg: Math.sin(t * 3.1) * 7,
          chimePulse: pulseAt(p, 0.62),
        }) +
        drawSol(SOL, s0.pose, solAt, { capelet: "clasped" }) +
        drawAmma(AMMA, a0.pose, ammaAt) +
        drawYuleCatStalk({
          mode: "stalk",
          x: lerp(855, 675, ease(p)),
          y: 1320 + Math.sin(p * Math.PI * 2) * 5,
          scale: 1.38,
          facing: -1,
          expr: "stalk",
          jawOpen: 0.14,
          tailWag: Math.sin(t * 1.4) * 0.35,
          breathPhase: t * 0.3,
          t,
          seed: 34,
        }) +
        set.front;

      return camWrap(world, sc, dx, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },

  // ------------------------------------------------------------------ S25: Escalating Hush — Claws Sink Into Boards Measuring Grandma's Throat
  {
    shot: 25,
    draw(t, x) {
      LK.resetIds();
      resetIds();
      const p = clamp(x.u / x.dur);
      const sc = lerp(1.03, 1.10, ease(p));
      const dx = lerp(0, 14, ease(p));
      const cam = { sc, dx, dy: 0 };

      logSurface({ id: "floor", a: [-200, 1610], b: [1280, 1610] });

      const Aa = actor(AMMA, { dir: 1 });
      const a0 = play(2.8 + x.u * 0.15, Aa.kneel(9.0));
      a0.pose.expr = { state: "fear", look: 0.95 };
      a0.pose.head = { ...a0.pose.head, nod: -6 };
      const ammaAt = { x: 285, y: 1610, k: 134, yaw: a0.yaw, on: "floor" };

      const faces = [faceBox(AMMA, a0.pose, ammaAt)];
      const set = drawBadstofa("floorStalk", t, {
        windowState: "demolished",
        fire: 0.70,
        seed: 125,
        faces,
      });

      regFace(x, AMMA, a0.pose, ammaAt, cam);

      const world =
        set.back +
        drawWallClock(265, 465, 0.85, {
          hour: 12,
          minute: 0,
          pendulumDeg: Math.sin(t * 3.1) * 7,
        }) +
        drawAmma(AMMA, a0.pose, ammaAt) +
        drawYuleCatHead({
          x: lerp(790, 725, ease(p)),
          y: lerp(1035, 1085, ease(p)),
          scale: 1.48,
          facing: -1,
          yaw: -0.25,
          tilt: -6,
          expr: "stalk",
          eyeSlit: 0.12,
          jawOpen: 0.18,
          neck: true,
          mist: true,
          breathPhase: t * 0.35,
          seed: 35,
        }) +
        drawBreathMist(540, 1175, {
          dir: -1,
          scale: 1.05,
          phase: t * 0.4,
          opacity: 0.68,
        }) +
        drawYuleCatPaw({
          x: 755,
          y: lerp(1465, 1545, ease(p)),
          scale: 1.62,
          rot: 14,
          spread: 0.85,
          slash: lerp(0.05, 0.38, ease(p)),
          side: -1,
          wrist: true,
          clawScratches: p > 0.32,
          seed: 65,
        }) +
        set.front;

      return camWrap(world, sc, dx, 0) + LK.grade() + LK.vignette() + LK.grain(x.shot);
    },
  },
];
