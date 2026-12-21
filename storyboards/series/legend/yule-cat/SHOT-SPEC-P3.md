# The Yule Cat (*Jólakötturinn*) — Shot Spec P3 (Shots S18–S25)

> **Owner:** Slice `storyboards/series/legend/yule-cat/p3.mjs` (`shots` S18–S25, posted `43.5–61.5 s`).
> **Style:** Icelandic turf-and-timber `baðstofa` kitchen, Lechuza painterly standard, `1080x1920` at `30 fps`.
> **Strict Rules:** Zero `Math.random()`/wall-clock. Call `LK.resetIds(); resetIds();` ONCE at start of every `draw(t, x)`. Register `logSurface` for every floor Y used. Register `x.face(cx, cy, r)` for every visible human face (keep human faces `y >= 740`, strictly clear of `CAP_Y`). End every shot with `LK.grade() + LK.vignette() + LK.grain(x.shot)`.

## Shared Imports & Boilerplate (`p3.mjs`)
```js
import * as LK from "../../../../tools/svg2d/lib/legend-yule-look.mjs";
import { drawBadstofa, drawSnowBlizzard, ANCHORS } from "../../../../tools/svg2d/lib/legend-yule-sets.mjs";
import {
  makeSol, makeAmma, drawSol, drawAmma, sampleBody, actor,
  drawKnitting, knittingGrips, drawWallClock, drawOilLamp, drawHearthStool, resetIds,
} from "../../../../tools/svg2d/lib/legend-yule-cast.mjs";
import { drawYuleCatWindow, drawYuleCatHead, drawYuleCatPaw, drawYuleCatStalk, drawBreathMist } from "../../../../tools/svg2d/lib/legend-yule-creature.mjs";
import { play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const { E, INK, lerp, clamp, hash } = LK;
const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
const SOL = makeSol("sol"), AMMA = makeAmma("amma");
const regFace = (x, person, pose, at, cam = null) => {
  const G = sampleBody(person, pose, at);
  let [cx, cy] = G.F.c, r = 0.52 * (at.k ?? 100);
  if (cam) { cx = 540 + (cx - 540 + (cam.dx ?? 0)) * (cam.sc ?? 1); cy = 960 + (cy - 960 + (cam.dy ?? 0)) * (cam.sc ?? 1); r *= (cam.sc ?? 1); }
  x.face(cx, cy, r);
  return { x: cx, y: cy, r };
};
const camWrap = (svg, sc = 1, dx = 0, dy = 0) =>
  `<g transform="translate(540,960) scale(${sc.toFixed(4)}) translate(${(-540 + dx).toFixed(1)},${(-960 + dy).toFixed(1)})">${svg}</g>`;
const pulseAt = (p, c, w = 0.16) => (p >= c && p <= c + w ? Math.sin(((p - c) / w) * Math.PI) : 0);
```
- **Continuity (P3):** **Clock:** `12:00` (`hour: 12, minute: 0`, TICK MARKS ONLY) with `chimePulse` on Chimes 2–10! **Window:** `shattered` (S18–S20) -> `demolished` (S21–S25). **Table:** `wedged` (S18) -> `ripped` (S19–S25). **Capelet:** Sól `clasped`, Amma `none`. **Knitting Physics:** `loops: 12` (S18) -> `11..10` (S19) -> `9 -> 6` (S20) -> `3` (S21) -> `2 -> 0` + `unravel: 0 -> 1` (S22), `tailLen` shrinking `0.58 -> 0.02`! **Rafters:** DRIED HERBS ONLY.

---

## S18 — PEAK 3: Amma Drops Onto Stool — Twelve Stitches Left! (`43.5–46.3 s`, L16 G, CHIMES 2 & 3, `CAP_Y: 365`)
- **Set:** `drawBadstofa("hearthClose", t, { fire: 0.95, seed: 118, faces })` (`floorY = 1685`).
- **Camera:** Urgent push-in `sc = lerp(1.01, 1.07, ease(p))`, subtle chime pulses at `p=0.18` (Chime 2) & `p=0.68` (Chime 3).
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1685], b: [1280, 1685] })`.
- **Layer Sandwich:**
  1. `set.back` + `drawWallClock(685, 540, 0.95, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 9, chimePulse: Math.max(pulseAt(p, 0.18), pulseAt(p, 0.68)) })`.
  2. **Hearth Stool:** `drawHearthStool(640, 1685, 1.14)`.
  3. **Sól trembling left:** `const As = actor(SOL, { dir: 1 }); const s0 = play(x.u, As.stand(3.0));` `s0.pose.expr = { state: "fear", look: 0.8 }`. `drawSol(SOL, s0.pose, { x: 355, y: 1685, k: 138, yaw: 44, on: "floor" }, { capelet: "clasped" })`. Register `regFace` (`y ≈ 1064`).
  4. **Amma seated on hearth stool knitting frantically (`L16`):** `const Aa = actor(AMMA, { dir: -1 }); const a0 = play(2.4 + x.u * 0.25, Aa.sit(8.0));` `a0.pose.expr = { state: "stern", talk: x.talk("L16", t), look: -0.4 }`; `a0.pose.head = { ...a0.pose.head, nod: 14 }`. `drawAmma(AMMA, a0.pose, { x: 645, y: 1685, k: 148, yaw: a0.yaw, on: "floor" })`. Register `regFace` (`y ≈ 1108`).
  5. **Hero Knitting Strip Locked in Amma's Hands (`12` gleaming loops!):** Sample `G = sampleBody(AMMA, a0.pose, { x: 645, y: 1685, k: 148, yaw: a0.yaw })`, anchor `kx = (G.R.P.wristL[0] + G.R.P.wristR[0]) / 2 - 22`, `ky = (G.R.P.wristL[1] + G.R.P.wristR[1]) / 2 - 12`: `drawKnitting(kx, ky, 1.15, { loops: 12, tailLen: lerp(0.58, 0.52, p), phase: x.u * 28, rot: -6 })`.
  6. `drawOilLamp(760, 190, 0.92, { anchor: "top", swayDeg: Math.sin(t * 2.8) * 6, flicker: t, faces })` + `set.front`.

## S19 — Claws Rip Wedged Table Violently Sideways (`46.3–49.4 s`, L17 N, CHIMES 4 & 5, `CAP_Y: 365`)
- **Set:** `const ts = p < 0.34 ? "wedged" : "ripped";` `drawBadstofa("wideWindow", t, { windowState: "shattered", tableState: ts, fire: 0.95, blizzard: 1.35, seed: 119, faces })` (`floorY = 1620`).
- **Camera:** Brutal rip-impact shake at `p: 0.34..0.58` (`dx = Math.sin((p - 0.34) * 140) * 16 * (1 - (p - 0.34) / 0.24)`), `sc = 1.04`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] })`.
- **Layer Sandwich:**
  1. `set.behindWindow`
  2. **Yule Cat Behind Shattered Window:** `drawYuleCatWindow({ mode: "reach", facing: -1, x: lerp(835, 735, ease(p)), y: 845, scale: 1.24, reach: lerp(0.55, 1.02, ease(p)), expr: "roar", jawOpen: 0.94, breathPhase: t * 0.9, t, seed: 29 })`.
  3. `set.interiorWall` + `set.windowFrame` + `set.floorLights` + `drawWallClock(205, 740, 1.05, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 9, chimePulse: Math.max(pulseAt(p, 0.16), pulseAt(p, 0.66)) })`.
  4. **Hearth Stool + Amma Seated Knitting Furiously + Sól Shielded Left:**
     - Stool `drawHearthStool(360, 1620, 1.02)`.
     - Sól (`x=210, y=1620, k=108, yaw: 44`, `A.scream` arms up, `capelet: "clasped"`). Register `regFace`.
     - Amma seated (`x=360, y=1620, k=114`, `play(2.4 + x.u * 0.2, Aa.sit(8.0))`, `expr: "fear"`, `drawKnitting(405, 1345, 0.72, { loops: p < 0.5 ? 11 : 10, tailLen: lerp(0.52, 0.46, p), phase: x.u * 30 })`). Register `regFace`.
  5. `set.foregroundTable` (plus flying oak wood splinters bursting right-down at `0.34 <= p <= 0.65`!).
  6. **Hooked Ripping Paws (`p < 0.48`):** `drawYuleCatPaw({ x: lerp(515, 795, ease(clamp((p - 0.15) / 0.33))), y: lerp(960, 1280, ease(p)), scale: 1.18, rot: 22, spread: 0.92, slash: 0.5, side: -1, wrist: true, seed: 61 })`.
  7. `drawOilLamp(540, 310, 0.95, { anchor: "top", swayDeg: Math.sin(t * 4.5) * 15, flicker: t, faces })` + `set.front`.

## S20 — Nine Stitches. Six. The Cut Tail Crept Closer. (`49.4–52.5 s`, L18 N, CHIMES 6 & 7, `CAP_Y: 365`)
- **Set:** `drawBadstofa("floorStalk", t, { windowState: "shattered", fire: 0.85, seed: 120, faces })`.
- **Camera:** Tight breathless tracking push `sc = lerp(1.02, 1.09, ease(p))`, `dy = lerp(-20, 25, ease(p))`.
- **Layer Sandwich:**
  1. `set.back` + `drawWallClock(265, 465, 0.82, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 9, chimePulse: Math.max(pulseAt(p, 0.15), pulseAt(p, 0.64)) })`.
  2. **Creeping Cut Frayed Red Yarn Tail Across Dark Floorboards (`y: 1740 -> 1360`!):**
     - Draw continuous taut/curling crimson strand (`stroke="${INK}" stroke-width="11"` under `stroke="${E.woolRed}" stroke-width="6"`) running from needle drop `(615, 1185)` down across floorboards to frayed cut tip at `(lerp(425, 575, ease(p)), lerp(1755, 1345, ease(p)))`, with 4 tiny splayed red frayed fiber tips dragging inch-by-inch over the plank seams!
  3. **Hero Flying Birch Knitting Needles (`loops: 9 -> 6`, `tailLen` shrinking!):**
     - `const loops = p < 0.48 ? 9 : 6;`
     - `drawKnitting(540, 1065, 2.48, { loops, tailLen: lerp(0.42, 0.24, p), phase: x.u * 36, rot: Math.sin(t * 18) * 3.5 })`.
  4. `set.front`.

## S21 — Three Left -> Oak Window Frame Explodes in Snow! (`52.5–55.5 s`, L19 N, CHIME 8, `CAP_Y: 295`)
- **Two rapid whip-cuts inside 3.0 s:**
  - **Cut A (`p < 0.34`, `1.02 s`):** `drawBadstofa("darkClose", t, { fire: 0.82, seed: 121 })` with `sc = lerp(1.03, 1.11, p / 0.34)`. Tight hero `drawKnitting(540, 1140, 2.72, { loops: 3, tailLen: lerp(0.24, 0.14, p / 0.34), phase: x.u * 38, rot: -4 })` — ONLY **3 open loops** & a dangerously short frayed red stub!
  - **Cut B (`p >= 0.34`, `1.98 s`):** `const bU = ease((p - 0.34) / 0.66);` `drawBadstofa("wideWindow", t, { windowState: "demolished", tableState: "ripped", fire: 0.95, blizzard: 1.5, seed: 121, faces })` (`floorY = 1620`), `logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] })`! Explosion shake at `p: 0.34..0.58` (`dx = Math.sin((p - 0.34) * 150) * 18 * (1 - (p - 0.34) / 0.24)`).
    - **Layer Sandwich (Cut B):** `set.behindWindow` -> `set.interiorWall` + `set.windowFrame` (demolished splintered oak stubs!) + `set.floorLights` + `drawWallClock(205, 740, 1.05, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 9, chimePulse: pulseAt(p, 0.40) })` -> Stool (`340, 1620`), Amma seated knitting (`340, 1620, k=114`), Sól flinching (`205, 1620, k=108, capelet: "clasped"`) (register `regFace` for both!) -> `set.foregroundTable` -> **Colossal Yule Cat Shouldering Through Demolished Breach:** `drawYuleCatWindow({ mode: "reach", facing: -1, x: lerp(795, 675, bU), y: 860, scale: 1.34, reach: 1.12, expr: "roar", jawOpen: 0.96, breathPhase: t, t, seed: 31 })` -> 16 flying splintered oak mullion beams & snow chunks blasting inward -> `drawOilLamp(540, 310, 0.95, { anchor: "top", swayDeg: Math.sin(t * 5.2) * 20, flicker: t, faces })` + `set.front`.

## S22 — SCARCITY PAYOFF: Two Left — Cut End Slips & Loops Unravel (`55.5–58.5 s`, L20 N, CHIME 9, `CAP_Y: 365`)
- **Set:** `drawBadstofa("floorStalk", t, { windowState: "demolished", fire: 0.72, seed: 122 })`.
- **Camera:** Heart-stopping slow push-in `sc = lerp(1.02, 1.10, ease(p))`, slow tilt downward `dy = lerp(0, -45, ease(clamp((p - 0.35) / 0.65)))`.
- **100% Real Knitting Physics:**
  1. `set.back` + `drawWallClock(265, 465, 0.82, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 8, chimePulse: pulseAt(p, 0.25) })`.
  2. **Macro Knitting Needles Dropping & Unraveling (`2 -> 1 -> 0` loops!):**
     - `const slipU = ease(clamp((p - 0.30) / 0.68));`
     - `const loops = p < 0.30 ? 2 : p < 0.46 ? 1 : 0;`
     - `const ky = lerp(1090, 1465, ease(clamp((p - 0.48) / 0.50)));` (birch needles slip & clatter onto dark floorboards!)
     - `drawKnitting(540, ky, 2.75, { loops, tailLen: lerp(0.14, 0.01, clamp(p / 0.35)), unravel: slipU, phase: p < 0.32 ? x.u * 26 : 0, rot: lerp(0, 26, slipU) })`.
  3. **Cascading Unraveled Crimson Yarn Loops Spilling Across Floorboards (`p >= 0.32`):** deterministic wavy crimson wool ribbon (`stroke="${INK}" sw=9` + `stroke="${E.woolRed}" sw=5`) pooling outward across floorboards at `y = 1480..1720` growing with `slipU`!
  4. `set.front`.

## S23 — Full Breach: Colossal Yule Cat Steps FULLY INSIDE Beneath Rafters (`58.5–61.5 s`, L21 N, `CAP_Y: 285`)
- **Set:** `drawBadstofa("interiorClimax", t, { windowState: "demolished", tableState: "ripped", fire: 0.92, blizzard: 1.25, seed: 123, faces })` (`floorY = 1645`).
- **Camera:** Heavy low-angle dread push `sc = lerp(1.01, 1.07, ease(p))`, heavy floorboard paw-impact thump (`4 px`) at `p = 0.42` & `p = 0.78`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1645], b: [1280, 1645] })`; `logSurface({ id: "floor2", a: [-200, 1675], b: [1280, 1675] })`.
- **Layer Sandwich:**
  1. `set.back` + `drawWallClock(200, 745, 1.02, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 8 })` + `drawHearthStool(355, 1615, 0.96)`.
  2. **Dropped Unraveled Knitting on Floorboards:** `drawKnitting(392, 1638, 0.55, { loops: 0, tailLen: 0.05, unravel: 1, flat: true, rot: 22 })`.
  3. **Amma sinking onto both knees left (`x=285, y=1645`):** `const Aa = actor(AMMA, { dir: 1 }); const a0 = play(lerp(0.65, 2.35, ease(p)), Aa.kneel(9.0));` `a0.pose.expr = { state: "fear", look: 0.9 }`. `drawAmma(AMMA, a0.pose, { x: 285, y: 1645, k: 118, yaw: a0.yaw, on: "floor" })`. Register `regFace` (`y ≈ 1190`).
  4. **Sól frozen center-left (`x=475, y=1675`, `capelet: "clasped"`):** `const As = actor(SOL, { dir: 1 }); const s0 = play(x.u, As.stand(3.2));` `s0.pose.expr = { state: "fear", look: 0.9 }`. `drawSol(SOL, s0.pose, { x: 475, y: 1675, k: 110, yaw: 44, on: "floor2" }, { capelet: "clasped" })`. Register `regFace` (`y ≈ 1180`).
  5. **Colossal Yule Cat Stepping FULLY INSIDE Beneath Herb Rafters:** `drawYuleCatStalk({ mode: "enter", x: lerp(940, 790, ease(p)), y: lerp(1310, 1365, ease(p)), scale: 1.32, facing: -1, expr: "snarl", jawOpen: 0.45, breathPhase: t * 0.5, t, seed: 33 })`.
  6. `set.foregroundTable` (ripped far right) + `drawOilLamp(535, 350, 0.96, { anchor: "top", swayDeg: Math.sin(t * 2.5) * 11, flicker: t, faces })` + `set.front`.

## S24 — VALLEY 3 (TOTAL MUSIC OUT): Hitchcock Silent Stalk + CHIME 10 (`61.5–63.5 s`, SFX, `CAP_Y: 365`)
- **Set:** `drawBadstofa("floorStalk", t, { windowState: "demolished", fire: 0.72, seed: 124, faces })` (`floorY = 1610`).
- **Camera:** Dead-calm razor glide left `sc = 1.04`, `dx = lerp(-12, 16, ease(p))`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1610], b: [1280, 1610] })`; `logSurface({ id: "floor2", a: [-200, 1560], b: [1280, 1560] })`.
- **Layer Sandwich:**
  1. `set.back` + `drawWallClock(265, 465, 0.85, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 7, chimePulse: pulseAt(p, 0.62) })`.
  2. **Sól frozen mid-background (`capelet: "clasped"`, beast glides right PAST her!):** `const As = actor(SOL, { dir: 1 }); const s0 = play(x.u, As.stand(2.4));` `s0.pose.expr = { state: "fear", look: -0.3 }`. `drawSol(SOL, s0.pose, { x: 565, y: 1560, k: 102, yaw: 35, on: "floor2" }, { capelet: "clasped" })`. Register `regFace`.
  3. **Amma kneeling left-foreground (`x=250, y=1610`):** `const Aa = actor(AMMA, { dir: 1 }); const a0 = play(2.6 + x.u * 0.15, Aa.kneel(9.0));` `a0.pose.expr = { state: "fear", look: 0.9 }`. `drawAmma(AMMA, a0.pose, { x: 250, y: 1610, k: 114, yaw: a0.yaw, on: "floor" })`. Register `regFace`.
  4. **Colossal Yule Cat Gliding Silently Across Groaning Floorboards:** `drawYuleCatStalk({ mode: "stalk", x: lerp(855, 675, ease(p)), y: 1320 + Math.sin(p * Math.PI * 2) * 5, scale: 1.38, facing: -1, expr: "stalk", jawOpen: 0.14, tailWag: Math.sin(t * 1.4) * 0.35, breathPhase: t * 0.3, t, seed: 34 })`.
  5. `set.front`.

## S25 — Escalating Hush: Claws Sink Into Boards Measuring Grandma's Throat (`63.5–66.1 s`, L22 N, `CAP_Y: 365`)
- **Set:** `drawBadstofa("floorStalk", t, { windowState: "demolished", fire: 0.70, seed: 125, faces })` (`floorY = 1610`).
- **Camera:** Slow suffocating creep-in `sc = lerp(1.03, 1.10, ease(p))`, `dx = lerp(0, 14, ease(p))`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1610], b: [1280, 1610] })`.
- **Layer Sandwich:**
  1. `set.back` + `drawWallClock(265, 465, 0.85, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 7 })`.
  2. **Kneeling Amma inches from claws (`x=285, y=1610, k=134`):** `const Aa = actor(AMMA, { dir: 1 }); const a0 = play(2.8 + x.u * 0.15, Aa.kneel(9.0));` `a0.pose.expr = { state: "fear", look: 0.95 }`; `a0.pose.head = { ...a0.pose.head, nod: -6 }`. `drawAmma(AMMA, a0.pose, { x: 285, y: 1610, k: 134, yaw: a0.yaw, on: "floor" })`. Register `regFace` (`y ≈ 1128`).
  3. **Massive Frost-Masked Head Locking Amber Slits Onto Amma's Throat:** `drawYuleCatHead({ x: lerp(790, 725, ease(p)), y: lerp(1035, 1085, ease(p)), scale: 1.48, facing: -1, yaw: -0.25, tilt: -6, expr: "stalk", eyeSlit: 0.12, jawOpen: 0.18, neck: true, mist: true, breathPhase: t * 0.35, seed: 35 })` + curling pale breath drifting across Amma's old dark collar (`drawBreathMist(540, 1175, { dir: -1, scale: 1.05, phase: t * 0.4, opacity: 0.68 })`).
  4. **Five Glacier-Cracked Scythe-Claws Sinking Silently Into Pine Boards (foreground right):** `drawYuleCatPaw({ x: 755, y: lerp(1465, 1545, ease(p)), scale: 1.62, rot: 14, spread: 0.85, slash: lerp(0.05, 0.38, ease(p)), side: -1, wrist: true, clawScratches: p > 0.32, seed: 65 })`.
  5. `set.front`.
