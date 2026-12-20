# The Yule Cat (*Jólakötturinn*) — Shot Spec P1 (Shots S01–S08)

> **Owner:** Slice `storyboards/series/legend/yule-cat/p1.mjs` (`shots` S01–S08, posted `0.0–18.5 s`).
> **Style:** Icelandic turf-and-timber `baðstofa` kitchen, Lechuza painterly standard, `1080x1920` at `30 fps`.
> **Strict Rules:** Zero `Math.random()`/wall-clock. Call `LK.resetIds(); resetIds();` ONCE at start of every `draw(t, x)`. Register `logSurface` for every floor Y used. Register `x.face(cx, cy, r)` for every visible human face (keep all human faces `y >= 740` — strictly below caption band `CAP_Y`). End every shot with `LK.grade() + LK.vignette() + LK.grain(x.shot)`.

## Shared Imports & Boilerplate (`p1.mjs`)
```js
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
// Helper: face center from stock sampleBody
const regFace = (x, person, pose, at, cam = null) => {
  const G = sampleBody(person, pose, at);
  let [cx, cy] = G.F.c, r = 0.52 * (at.k ?? 100);
  if (cam) { cx = 540 + (cx - 540 + (cam.dx ?? 0)) * (cam.sc ?? 1); cy = 960 + (cy - 960 + (cam.dy ?? 0)) * (cam.sc ?? 1); r *= (cam.sc ?? 1); }
  x.face(cx, cy, r);
  return { x: cx, y: cy, r };
};
const camWrap = (svg, sc = 1, dx = 0, dy = 0) =>
  `<g transform="translate(540,960) scale(${sc.toFixed(4)}) translate(${(-540 + dx).toFixed(1)},${(-960 + dy).toFixed(1)})">${svg}</g>`;
```
- **Standing / Sitting Stock Notes:** Sól (`child`: `H=5.0`, head at `floorY - 4.5*k`; seated hold inside `A.sit(8.0)` at `tSample = 2.4 + x.u * 0.3`). Amma (`elder`: `H=5.6`, head at `floorY - 5.1*k`). **ZERO `FOOT_SLIDE`:** Never `lerp` `at.x` on a `stand`/`reach`/`scream` clip — keep base `x` fixed and always add `+ clip.x * k` (use `walk`/`run` for travel, or `camWrap` for camera pan/tilt!). Always pass `yaw: clip.yaw`.
- **Single Breach Point Continuity (P1):** `S01–S03`: `intact` -> `S04`: `ajar` -> `S05`: `ajar` (`p < 0.65`) then `barred` -> `S06–S07`: `barred` -> `S08`: `barred` -> `cracked`. **Table:** `normal` throughout P1. **Clock:** `11:58` (`hour: 11, minute: 58`, TICK MARKS ONLY, ZERO numbers) throughout P1. **Rafters:** DRIED HERBS ONLY (zero spare wool).

---

## S01 — Cape Shrug & Instant Glass Strike (`0.0–0.8 s`, SFX, `CAP_Y: 365`)
- **Set:** `drawBadstofa("wideWindow", t, { windowState: "intact", tableState: "normal", fire: 1.0, blizzard: 1.1, seed: 101, faces })` (`floorY = 1620`, `windowRect = { x:470, y:400, w:590, h:815 }`).
- **Camera:** Subtle shock zoom `sc = lerp(1.02, 1.07, ease(p))`, `dx = lerp(0, -14, ease(p))`, impact tremor `p >= 0.42 ? Math.sin(p * 75) * 8 * (1 - p) : 0`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] })`.
- **Layer Sandwich (Back -> Front):**
  1. `set.behindWindow`
  2. **Yule Cat OUTSIDE glass (`>= 55%` frame height, `>= 220 px` travel!):** `drawYuleCatWindow({ mode: "reach", facing: -1, x: lerp(960, 725, ease(clamp((p - 0.08) / 0.72))), y: lerp(915, 835, ease(p)), scale: 1.24, reach: lerp(0.15, 0.95, ease(p)), expr: "roar", jawOpen: lerp(0.35, 0.88, ease(p)), breathPhase: t * 0.8, t, seed: 11 })` — claws scrape frosted glass (`clawScratches: true` built into `reach` mode!).
  3. `set.interiorWall` + `set.windowFrame` + `set.floorLights` + `drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 })`
  4. **Hearth Stool + Knitting + Intact Skein:** `const st = drawHearthStool(405, 1620, 1.02)` (`st.topY = 1505.8`). Draw `st.svg`. Rest Amma's unfinished knitting on right edge of stool: `drawKnitting(444, st.topY - 6, 0.56, { loops: 12, tailLen: 0.9, flat: true, rot: -12 })` + intact red yarn skein beside it: `drawYarnSkein(462, st.topY - 22, 0.52, { state: "intact" })`.
  5. **Sól seated on stool shrugging capelet off:** `const As = actor(SOL, { dir: 1 }); const s0 = play(2.4 + x.u * 0.25, As.sit(8.0));` Override `s0.pose.expr = { state: p < 0.3 ? "calm" : "fear", look: 0.85 }`; `s0.pose.head = { ...s0.pose.head, yaw: lerp(8, 22, ease(p)), nod: -6 }`. Draw `drawSol(SOL, s0.pose, { x: 358, y: 1620, k: 114, yaw: s0.yaw, on: "floor" }, { capelet: "shrug", capeletShrug: lerp(0.35, 0.98, ease(p)) })`. Register `regFace(x, SOL, s0.pose, { x: 358, y: 1620, k: 114, yaw: s0.yaw }, cam)` (head center `y ≈ 1220`).
  6. `set.foregroundTable` + `drawOilLamp(540, 310, 0.95, { anchor: "top", swayDeg: Math.sin(t * 2.2) * 3.5, flicker: t, faces })` + `set.front`.

## S02 — Fanged Grin & Colossal Shadow (`0.8–3.5 s`, L01 N, `CAP_Y: 295`)
- **Set:** `drawBadstofa("wideWindow", t, { windowState: "intact", tableState: "normal", fire: 0.95, blizzard: 0.95, seed: 102, faces })`.
- **Camera:** Slow dread creep-in `sc = lerp(1.02, 1.08, ease(p))`, `dx = lerp(0, -18, ease(p))`, `dy = lerp(0, 12, ease(p))`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] })`.
- **Layer Sandwich:**
  1. `set.behindWindow`
  2. **Yule Cat Outside Pane:** `drawYuleCatWindow({ mode: "outside", facing: -1, x: 755, y: 845, scale: 1.22, reach: 0.35, expr: "grin", jawOpen: lerp(0.18, 0.64, ease(p)), breathPhase: t * 0.55, t, seed: 12 })` + foggy breath mist pressed on exterior glass (`drawBreathMist(640, 865, { dir: -1, scale: 0.95, phase: t * 0.45, opacity: 0.52 })`).
  3. `set.interiorWall` + `set.windowFrame` + `set.floorLights` + `drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 })`.
  4. **Colossal Shadow Spilling Across Floorboards:** `drawYuleCatShadow({ x: lerp(790, 485, ease(p)), y: 1585, scale: lerp(0.85, 1.18, ease(p)), facing: -1, opacity: lerp(0.32, 0.72, ease(p)), skewX: -24, scaleY: 0.48, ribSlits: true, seed: 22 })`.
  5. **Hearth Stool + Props:** `drawHearthStool(420, 1620, 1.02)` + on stool: `drawKnitting(438, 1498, 0.56, { loops: 12, tailLen: 0.9, flat: true, rot: -12 })` + `drawYarnSkein(458, 1484, 0.52, { state: "intact" })`. **Dropped capelet** on floorboards beside stool: `drawCapelet(365, 1612, 0.78, { state: "dropped", claspOpen: true })`.
  6. **Sól standing frozen in old patched slate-blue dress (`capelet: "none"`):** `const As = actor(SOL, { dir: 1 }); const s0 = play(x.u, As.stand(3.2));` `s0.pose.expr = { state: "fear", look: 0.85 }`. `drawSol(SOL, s0.pose, { x: 315, y: 1620, k: 110, yaw: s0.yaw, on: "floor" }, { capelet: "none" })`. Register `regFace` (`y ≈ 1125`).
  7. `set.foregroundTable` + `drawOilLamp(540, 310, 0.95, { anchor: "top", swayDeg: Math.sin(t * 2.2) * 4.5, flicker: t, faces })` + `set.front`.

## S03 — Sól Stunned Reaction & 1.2 s Tilt to Dropped Wool (`3.5–6.2 s`, L02 N, `CAP_Y: 365`)
- **Two smooth camera-tilt phases (`p: 0..0.52` tight reaction `face >= 35% width`; `p: 0.52..1.0` `1.2 s` tilt down to dropped capelet + knitting + skein with amber eyes glaring behind!):**
- **Set:** `drawBadstofa("darkClose", t, { fire: 0.85, seed: 103, faces })`.
- **Camera Tilt (via `camWrap`, zero foot slide!):** `const tiltU = ease((p - 0.50) / 0.46);` `const panY = lerp(0, -680, tiltU);` Wrap entire scene inside `camWrap(sceneSvg, 1.01, 0, panY)` (pass `cam = { sc: 1.01, dx: 0, dy: panY }` to `regFace`!).
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 2900], b: [1280, 2900] })` (static world floor — camera tilts!).
- **Layer Sandwich (inside `camWrap`):**
  1. `set.back` + distant rear frosted window inset at upper-right (`x: 640, y: 490 - panY * 0.85, w: 420, h: 520` — parallax-pinned so amber eyes stay glaring through panes as camera tilts!): `drawYuleCatHead({ x: 850, y: 745 - panY * 0.85, scale: 0.92, facing: -1, expr: "darkEyes", eyeSlit: 0.14, seed: 13 })` clipped inside window rect BEFORE `drawCasementFrame(...)` (`windowState: "intact"`).
  2. **Sól Reaction Close-Up (`face width = 0.88 * 435 = 383 px >= 35%`!):** `const As = actor(SOL, { dir: 1 }); const s0 = play(x.u, As.stand(3.0));` `s0.pose.expr = { state: "fear", look: 0.45 }`. `drawSol(SOL, s0.pose, { x: 465, y: 2900, k: 435, yaw: s0.yaw, on: "floor" }, { capelet: "none", tear: 0.35 })`. Register `regFace` when `tiltU < 0.7` (at `tiltU=0`, head center `y = 2900 - 4.5*435 = 942`, strictly clear of `CAP_Y=365`!).
  3. **Lower View Revealed by Tilt (world `y` lands in frame `1050..1620` when `tiltU = 1`):**
     - Wooden hearth stool (`drawHearthStool(715, 2260, 1.55)` -> `topY = 2086`, screen `y = 1406`).
     - On stool: `drawKnitting(675, 2065, 1.32, { loops: 12, tailLen: 0.92, flat: true, rot: -10 })` + intact red skein `drawYarnSkein(795, 2048, 1.15, { state: "intact" })`.
     - On floorboards left-center: dropped crimson Nordic capelet `drawCapelet(340, 2190, 1.55, { state: "dropped", claspOpen: true })`.
  4. `set.front`.

## S04 — Casement Sash Flung Wide & Amma Yanks Sól Back (`6.2–7.5 s`, L03 G, `CAP_Y: 295`)
- **Set:** `drawBadstofa("wideWindow", t, { windowState: "ajar", tableState: "normal", fire: 0.95, blizzard: 1.35, seed: 104, faces })`.
- **Camera:** Impact punch-shake at `p: 0..0.35` (`dx = Math.sin(p * 95) * 14 * (1 - p/0.35)`), slight pull-back `sc = lerp(1.06, 1.02, ease(p))`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] })`.
- **Layer Sandwich:**
  1. `set.behindWindow` + `set.interiorWall` + `set.windowFrame` (left sash flung wide ajar, popped iron latch!) + `set.floorLights` + `drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 })`.
  2. **Hearth Stool + Knitting + Intact Skein:** `drawHearthStool(445, 1620, 1.02)` + `drawKnitting(425, 1498, 0.58, { loops: 12, tailLen: 0.9, flat: true })` + `drawYarnSkein(472, 1484, 0.54, { state: "intact" })`. Dropped capelet at `drawCapelet(330, 1612, 0.78, { state: "dropped", claspOpen: true })`.
  3. **Amma lunging & yanking Sól backward (planted steps, zero `FOOT_SLIDE`!):**
     - Amma: `const Aa = actor(AMMA, { dir: 1 }); const a0 = play(x.u * 1.1, Aa.reach(1.6));` `a0.pose.expr = { state: "scream", talk: x.talk("L03", t), look: 0.9 }`. `drawAmma(AMMA, a0.pose, { x: 265 + a0.x * 116, y: 1620, k: 116, yaw: a0.yaw, on: "floor" })`. Register `regFace` (`y ≈ 1028`).
     - Sól recoiling left off stool: `const As = actor(SOL, { dir: -1 }); const s0 = play(x.u * 1.0, As.run(1));` `s0.pose.expr = { state: "scream", look: -0.95 }`. `drawSol(SOL, s0.pose, { x: 395 + s0.x * 108, y: 1620, k: 108, yaw: s0.yaw, on: "floor" }, { capelet: "none" })`. Register `regFace` (`y ≈ 1134`).
  4. `set.foregroundTable`
  5. **Yule Cat Breaching Through Ajar Sash:** `drawYuleCatWindow({ mode: "reach", facing: -1, x: lerp(845, 675, ease(p)), y: 860, scale: 1.24, reach: lerp(0.45, 1.08, ease(p)), expr: "roar", jawOpen: 0.94, breathPhase: t * 0.9, t, seed: 14 })`.
  6. `drawOilLamp(540, 310, 0.95, { anchor: "top", swayDeg: lerp(4, -18, ease(p)), flicker: t, faces })` + `set.front` + extra blizzard burst `drawSnowBlizzard({ x: 350, y: 400, w: 720, h: 1020 }, t, { intensity: 1.1, dir: -1, seed: 44 })`.

## S05 — Hooked Claw Slashes Yarn Skein -> Crossbar Slammed Shut (`7.5–10.5 s`, L04 N, `CAP_Y: 295`)
- **Set:** `const ws = p < 0.65 ? "ajar" : "barred";` `drawBadstofa("wideWindow", t, { windowState: ws, tableState: "normal", fire: 0.95, blizzard: p < 0.65 ? 1.2 : 0.65, seed: 105, faces })`.
- **Camera:** `sc = lerp(1.03, 1.07, ease(clamp(p / 0.45)))`, crossbar slam shake at `p: 0.65..0.82` (`dx = Math.sin((p - 0.65) * 140) * 11 * (1 - (p - 0.65) / 0.17)`).
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] })`.
- **Layer Sandwich:**
  1. `set.behindWindow` + (if `ws === "barred"` draw `drawYuleCatWindow({ mode: "outside", facing: -1, x: 840, y: 870, scale: 1.15, expr: "snarl", t, seed: 15 })` behind panes!) + `set.interiorWall` + `set.windowFrame` + `set.floorLights` + `drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 })`.
  2. **Hearth Stool + Knitting (short loose frayed tail left!):** `drawHearthStool(445, 1620, 1.02)` + `drawKnitting(425, 1498, 0.60, { loops: 12, tailLen: p < 0.28 ? 0.92 : 0.60, flat: true })`. Dropped capelet at `drawCapelet(315, 1612, 0.78, { state: "dropped", claspOpen: true })`.
  3. **Slashed & Yanked Red Yarn Skein (`p: 0..0.64` ONLY — gone after crossbar slams!):**
     - `p < 0.22`: intact on stool `drawYarnSkein(472, 1484, 0.56, { state: "intact" })`.
     - `0.22 <= p < 0.36`: `drawYarnSkein(472, 1484, 0.58, { state: "slashed" })` (severed diagonally!).
     - `0.36 <= p < 0.65`: `const yU = ease((p - 0.36) / 0.29);` `drawYarnSkein(lerp(475, 985, yU), lerp(1480, 860, yU), lerp(0.58, 0.42, yU), { state: "yanked", pullProgress: yU, pullAngle: -32 })` whipping straight out into blizzard snow!
  4. **Sól sheltering left (`x=215`):** `const As = actor(SOL, { dir: 1 }); const s0 = play(x.u, As.hideFace(3.2));` `drawSol(SOL, s0.pose, { x: 215, y: 1620, k: 108, yaw: s0.yaw, on: "floor" }, { capelet: "none" })`. Register `regFace`.
  5. **Amma hobbling right (`Aa.run`) & slamming oak crossbar shut (`Aa.reach`, zero `FOOT_SLIDE`!):** `const Aa = actor(AMMA, { dir: 1 }); const a0 = play(x.u, Aa.run(1), Aa.reach(1.8));` `a0.pose.expr = { state: "stern", look: 0.9 }`. `drawAmma(AMMA, a0.pose, { x: 355 + a0.x * 116, y: 1620, k: 116, yaw: a0.yaw, on: "floor" })`. Register `regFace`.
  6. `set.foregroundTable`
  7. **Hooked Claw Swipe Across Stool (`p < 0.62`):** `const swU = p < 0.26 ? ease(p / 0.26) : 1 - ease((p - 0.26) / 0.36);` `drawYuleCatPaw({ x: lerp(940, 480, swU), y: lerp(880, 1460, swU), scale: 1.22, rot: lerp(-48, 34, swU), spread: 0.88, slash: 0.55, side: -1, wrist: true, seed: 55 })`.
  8. `drawOilLamp(540, 310, 0.95, { anchor: "top", swayDeg: Math.sin(t * 3.8) * 11, flicker: t, faces })` + `set.front`.

## S06 — VALLEY 1: Creeping Roof Paws, One Cape vs Needles (`10.5–13.7 s`, L05 N, `CAP_Y: 365`)
- **Set:** `drawBadstofa("wideWindow", t, { windowState: "barred", tableState: "normal", fire: 0.9, blizzard: 0.45, dustT: x.u * 1.15, dustAmt: 0.95, seed: 106, faces })` — empty indigo snow outside barred panes; dried herbs sifting dust from overhead roof paws!
- **Camera:** Slow hushed upward drift `sc = lerp(1.02, 1.05, ease(p))`, `dy = lerp(0, 18, ease(p))` (subtle roof-thump micro-jolt `2.5 px` at `p = 0.22, 0.56, 0.86`).
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] })`.
- **Layer Sandwich:**
  1. `set.back` + `drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 7 })`.
  2. **Hearth Stool + Unfinished Knitting (short frayed tail, NO skein!):** `drawHearthStool(468, 1620, 1.04)` + `drawKnitting(468, 1495, 0.68, { loops: 12, tailLen: 0.58, flat: true, rot: -8 })`.
  3. **Sól looking up at creaking rafters (`capelet: "none"`):** `const As = actor(SOL, { dir: 1 }); const s0 = play(x.u, As.lookUp(3.4));` `s0.pose.expr = { state: "fear", up: 0.9 }`. `drawSol(SOL, s0.pose, { x: 225, y: 1620, k: 110, yaw: s0.yaw, on: "floor" }, { capelet: "none" })`. Register `regFace`.
  4. **Amma holding small child-sized crimson capelet (`drawCapelet` `state: "held"`):** `const Aa = actor(AMMA, { dir: 1 }); const a0 = play(x.u, Aa.lookUp(3.4));` `a0.pose.expr = { state: "fear", up: 0.85 }`. Compute near hand via `sampleBody(AMMA, a0.pose, { x: 350, y: 1620, k: 118, yaw: a0.yaw })`; hang `drawCapelet(wristX + 8, wristY + 72, 0.82, { state: "held", claspOpen: true })` directly from `capeletGrips(..., { state: "held" }).topGrip` so hand grips hood cleanly! Draw Amma + held capelet. Register `regFace`.
  5. `set.foregroundTable` + `drawOilLamp(540, 310, 0.98, { anchor: "top", swayDeg: Math.sin(t * 1.9) * 7.5, flicker: t, faces })` + `set.front`.

## S07 — COMMENT MAGNET #1: Draping Capelet & Sól's Guilty Confession (`13.7–17.0 s`, L06 K, `CAP_Y: 365`)
- **Set:** `drawBadstofa("hearthClose", t, { fire: 0.9, dustT: x.u * 1.2, dustAmt: 0.78, seed: 107, faces })` (`floorY = 1685`).
- **Camera:** Intimate slow push-in `sc = lerp(1.01, 1.07, ease(p))`, subtle overhead paw micro-jolt (`3 px`) at `p = 0.25, 0.62, 0.92`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1685], b: [1280, 1685] })`.
- **Layer Sandwich:**
  1. `set.back` + `drawWallClock(685, 540, 0.92, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 7 })` + `drawHearthStool(880, 1685, 1.12)` + `drawKnitting(880, 1552, 0.78, { loops: 12, tailLen: 0.58, flat: true, rot: -10 })`.
  2. **Sól (`capelet: "draped"`, talking `L06`!):** `const As = actor(SOL, { dir: 1 }); const s0 = play(x.u, As.stand(3.5));` `s0.pose.expr = { state: "fear", talk: x.talk("L06", t), look: 0.65, up: 0.2 }`. `drawSol(SOL, s0.pose, { x: 525, y: 1685, k: 146, yaw: s0.yaw, on: "floor" }, { capelet: "draped", tear: 0.55 })`. Register `regFace` (`y ≈ 1028`).
  3. **Amma settling capelet onto Sól's shoulders:** `const Aa = actor(AMMA, { dir: -1 }); const a0 = play(x.u, Aa.reach(3.4));` `a0.pose.expr = { state: "stern", look: -0.75 }`. `drawAmma(AMMA, a0.pose, { x: 755, y: 1685, k: 152, yaw: a0.yaw, on: "floor" })`. Register `regFace` (`y ≈ 910`).
  4. `drawOilLamp(760, 190, 0.92, { anchor: "top", swayDeg: Math.sin(t * 2.1) * 6, flicker: t, faces })` + `set.front`.

## S08 — Roof-Stop Dead Hush (`0.5 s`) -> Glass Frost-Crack (`1.0 s`) (`17.0–18.5 s`, SFX, `CAP_Y: 365`)
- **Two crisp cuts inside 1.5 s:**
  - **Beat A (`p < 0.34`, `0.5 s` dead hush):** `drawBadstofa("raftersOverhead", t, { dustT: 0.1, dustAmt: lerp(0.45, 0, p / 0.34), seed: 108, faces })` + `drawOilLamp(540, 775, 1.35, { anchor: "top", swayDeg: 0, flicker: t * 0.2, faces })` — dust freezes & brass lamp hangs dead still! Slow push `sc = lerp(1.01, 1.04, p / 0.34)`.
  - **Beat B (`p >= 0.34`, `1.0 s` violent frost-crack!):** `const cU = ease((p - 0.34) / 0.66);` Tight window zoom on `drawBadstofa("wideWindow", t, { windowState: "cracked", tableState: "normal", crackProgress: cU, fire: 0.7, blizzard: 1.15, seed: 108 })` wrapped in tight framing `camWrap(..., sc = lerp(1.52, 1.66, cU), dx = -225, dy = 155)` centering casement window (`x=765, y=805`)!
  - **Layer Sandwich (Beat B):** `set.behindWindow` -> **Blazing amber eyes looming right behind cracking glass** (`drawYuleCatHead({ x: 765, y: 785, scale: 1.18, facing: -1, expr: "darkEyes", eyeSlit: lerp(0.28, 0.10, cU), seed: 18 })`) -> `set.interiorWall` + `set.windowFrame` (frost spider-webs radiating live with `crackProgress: cU`!) -> `set.foregroundTable` -> `set.front`.
