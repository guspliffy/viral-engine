# The Yule Cat (*Jólakötturinn*) — Shot Spec P2 (Shots S09–S17)

> **Owner:** Slice `storyboards/series/legend/yule-cat/p2.mjs` (`shots` S09–S17, posted `18.5–43.5 s`).
> **Style:** Icelandic turf-and-timber `baðstofa` kitchen, Lechuza painterly standard, `1080x1920` at `30 fps`.
> **Strict Rules:** Zero `Math.random()`/wall-clock. Call `LK.resetIds(); resetIds();` ONCE at start of every `draw(t, x)`. Register `logSurface` for every floor Y used. Register `x.face(cx, cy, r)` for every visible human face (keep human faces `y >= 740`, strictly clear of `CAP_Y`). End every shot with `LK.grade() + LK.vignette() + LK.grain(x.shot)`.

## Shared Imports & Boilerplate (`p2.mjs`)
```js
import * as LK from "../../../../tools/svg2d/lib/legend-yule-look.mjs";
import { drawBadstofa, drawSnowBlizzard, ANCHORS } from "../../../../tools/svg2d/lib/legend-yule-sets.mjs";
import {
  makeSol, makeAmma, drawSol, drawAmma, sampleBody, actor,
  drawCapelet, drawKnitting, drawWallClock, drawOilLamp, drawHearthStool,
  drawPatchCuffClose, resetIds,
} from "../../../../tools/svg2d/lib/legend-yule-cast.mjs";
import { drawYuleCatWindow, drawYuleCatHead, drawBreathMist } from "../../../../tools/svg2d/lib/legend-yule-creature.mjs";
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
```
- **Continuity (P2):** **Window:** `shattered` (S09–S17, narrow mullions INTACT!). **Table:** `normal` (S09–S12) -> `wedged` (S13–S17). **Capelet:** Sól `clasped` (S09–S17). **Clock:** `11:58` (S09–S14) -> `11:59` (S15–S16) -> `12:00` CHIME 1 (S17)! **Knitting:** Amma clutches unfinished strip (`loops: 12, tailLen: 0.58`) in S09–S12, sets on stool beside hearth in S14/S17.

---

## S09 — PEAK 2: Glass Explodes & Front Brass Clasp Snaps Shut (`18.5–21.5 s`, L07 N, `CAP_Y: 295`)
- **Set:** `drawBadstofa("wideWindow", t, { windowState: "shattered", tableState: "normal", fire: 1.0, blizzard: 1.35, seed: 109, faces })` (`floorY = 1620`).
- **Camera:** Shatter impact shake `p < 0.35 ? Math.sin(p * 110) * 14 * (1 - p / 0.35) : 0`, `sc = lerp(1.06, 1.02, ease(p))`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] })`.
- **Layer Sandwich:**
  1. `set.behindWindow`
  2. **Yule Cat Bursting Into Shattered Opening:** `drawYuleCatWindow({ mode: "reach", facing: -1, x: lerp(855, 720, ease(p)), y: 855, scale: 1.24, reach: lerp(0.25, 0.90, ease(p)), expr: "roar", jawOpen: 0.92, breathPhase: t * 0.9, t, seed: 19 })`.
  3. `set.interiorWall` + `set.windowFrame` (shattered panes, narrow mullions intact!) + `set.floorLights` + `drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 })` + `drawHearthStool(285, 1620, 1.02)`.
  4. **Amma snapping clasp shut & sheltering behind Sól (planted `Aa.reach`, zero `FOOT_SLIDE`!):**
     - `const Aa = actor(AMMA, { dir: 1 }); const a0 = play(x.u, Aa.reach(1.8), Aa.stand(1.6));` `a0.pose.expr = { state: "fear", look: 0.9 }`.
     - `drawAmma(AMMA, a0.pose, { x: 268 + a0.x * 116, y: 1620, k: 116, yaw: a0.yaw, on: "floor" })`. Register `regFace`.
     - Unfinished knitting clutched at Amma's left hip/hand (`drawKnitting(228, 1305, 0.56, { loops: 12, tailLen: 0.58, rot: -15 })`).
  5. **Sól braced in clasped crimson capelet:** `const As = actor(SOL, { dir: 1 }); const s0 = play(x.u, As.scream(3.2));` `s0.pose.expr = { state: "scream", look: 0.9 }`. `drawSol(SOL, s0.pose, { x: 412, y: 1620, k: 110, yaw: s0.yaw, on: "floor" }, { capelet: p < 0.22 ? "draped" : "clasped" })`. Register `regFace` (`y ≈ 1125`).
     - **Brass Clasp Click Glint (`0.22 <= p <= 0.44`):** 4-point warm gold starburst (`#fff0b0` + `E.claspBrass`, radius `26 * Math.sin(((p - 0.22) / 0.22) * Math.PI)`) at Sól's throat `(432, 1196)`!
  6. `set.foregroundTable` + **Flying Exploding Frost Glass Shards (`p < 0.55`):** 18 deterministic shard polygons radiating left-down from `(760, 780)` along `hash(i)` trajectories (`opacity: 1 - p/0.55`).
  7. `drawOilLamp(540, 310, 0.95, { anchor: "top", swayDeg: Math.sin(t * 4.2) * 14, flicker: t, faces })` + `set.front`.

## S10 — Rung 1 HERO (`key-I2-recoil.jpg`): Mullions Funnel Jaws Onto Table (`21.5–24.5 s`, L08 N, `CAP_Y: 290`)
- **Set:** `drawBadstofa("tableRecoil", t, { windowState: "shattered", tableState: "normal", fire: 1.0, blizzard: 1.25, seed: 110, faces })` (`floorY = 1690`, left skewed window `x: 54..444`, right hearth `x: 1010`).
- **Camera:** Table slam shake at `p: 0.18..0.38` (`dy = Math.sin((p - 0.18) * 120) * 10`), tense push `sc = lerp(1.01, 1.06, ease(p))`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1690], b: [1280, 1690] })`.
- **Layer Sandwich (EXACT `key-I2` depth!):**
  1. `set.behindWindow` + `set.interiorWall` + `set.windowFrame` (narrow mullions intact on left!) + `set.floorLights` + `drawWallClock(750, 690, 0.95, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 })`.
  2. **Amma sheltered right behind Sól:** `const Aa = actor(AMMA, { dir: -1 }); const a0 = play(x.u, Aa.stand(3.2));` `a0.pose.expr = { state: "fear", look: -0.9 }`. `drawAmma(AMMA, a0.pose, { x: 910, y: 1690, k: 126, yaw: -45, on: "floor" })` + knitting clutched (`drawKnitting(862, 1320, 0.58, { loops: 12, tailLen: 0.58, rot: 14 })`). Register `regFace` (`y ≈ 1047`).
  3. **Sól facing left in clasped crimson Nordic capelet:** `const As = actor(SOL, { dir: -1 }); const s0 = play(x.u, As.stand(3.2));` `s0.pose.expr = { state: "fear", look: -0.95 }`. `drawSol(SOL, s0.pose, { x: 755, y: 1690, k: 122, yaw: -50, on: "floor" }, { capelet: "clasped", capeletWind: 0.35 })`. Register `regFace` (`y ≈ 1141`).
  4. `set.foregroundTable` (massive angled foreground timber slab!).
  5. **Yule Cat Head & 5-Clawed Forepaws Slamming ONTO Timber Table (`mode: "table"`):** `drawYuleCatWindow({ mode: "table", facing: 1, x: lerp(275, 368, ease(p)), y: 975, scale: 1.16, reach: lerp(0.35, 1.02, ease(p)), expr: "snarl", jawOpen: lerp(0.45, 0.84, ease(p)), breathPhase: t * 0.85, t, seed: 20 })`.
  6. `drawOilLamp(650, 265, 0.92, { anchor: "top", swayDeg: Math.sin(t * 3.1) * 9, flicker: t, faces })` + `set.front`.

## S11 — Extreme Close-Up: Black Nose Pressed to Fresh Wool (`24.5–27.0 s`, L09 N, `CAP_Y: 290`)
- **Set:** `drawBadstofa("darkClose", t, { fire: 0.78, seed: 111, faces })`.
- **Camera:** Razor-slow suspense creep-in `sc = lerp(1.01, 1.08, ease(p))`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 2450], b: [1280, 2450] })`.
- **Layer Sandwich:**
  1. `set.back`
  2. **Sól Right Side (`k = 335`, head at `y = 942`, clasped crimson Nordic star capelet filling lower-right!):** `const As = actor(SOL, { dir: -1 }); const s0 = play(x.u, As.stand(2.8));` `s0.pose.expr = { state: "fear", look: -0.95 }`. `drawSol(SOL, s0.pose, { x: 860, y: 2450, k: 335, yaw: -52, on: "floor" }, { capelet: "clasped", tear: 0.45 })`. Register `regFace` (`cx ≈ 860, cy ≈ 942`, clear of `CAP_Y=290`!). Also overlay crisp hero woven-star shoulder detail via `drawCapelet(810, 1280, 1.95, { state: "worn", claspOpen: false, flip: true })` ONLY if needed — better: Sól's own `drawSol` at `k=335` renders crisp giant 8-point Nordic stars + brass clasp directly on her shoulder at `(720, 1180)` with zero double-garment!
  3. **Massive Frost-Masked Head Sniffing Inches From Crimson Wool:** `const snX = lerp(255, 360, ease(clamp(p / 0.65))) + Math.sin(p * 18) * 3;` `drawYuleCatHead({ x: snX, y: 1160, scale: 1.92, facing: 1, yaw: 0.35, tilt: 6, expr: "sniff", eyeSlit: lerp(0.24, 0.14, ease(p)), jawOpen: 0.0, neck: true, mist: false, seed: 21 })`.
  4. **Inhale Scent Stream (drawn gently into flared black nostrils):** 3 faint translucent cream/frost air wisps (`E.catMist`, `opacity: 0.32`) curving left from Sól's red wool `(660, 1220)` straight toward nose `(snX + 125, 1200)`.
  5. `set.front`.

## S12 — Disgusted Hiss & Violent Recoil Off Table (`27.0–29.4 s`, L10 N, `CAP_Y: 290`)
- **Set:** `drawBadstofa("tableRecoil", t, { windowState: "shattered", tableState: "normal", fire: 1.0, blizzard: 1.15, seed: 112, faces })`.
- **Camera:** Snap recoil jolt at `p: 0.25..0.55` (`sc = lerp(1.06, 1.01, ease(clamp((p - 0.22) / 0.55)))`, `dx = lerp(0, 16, ease(p))`).
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1690], b: [1280, 1690] })`.
- **Layer Sandwich:** Same depth order as S10!
  1. `set.behindWindow` + `set.interiorWall` + `set.windowFrame` + `set.floorLights` + `drawWallClock(750, 690, 0.95, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 })`.
  2. **Amma & Sól stunned in awe:** Amma (`x=910, y=1690, k=126, yaw: -45`, `expr: "fear"`, holding knitting) & Sól (`x=755, y=1690, k=122, yaw: -50`, `capelet: "clasped"`, `expr: "fear"`). Register `regFace` for both!
  3. `set.foregroundTable`
  4. **Yule Cat Recoiling Violently Backward:** `const rU = ease(clamp((p - 0.22) / 0.65));` `drawYuleCatWindow({ mode: "recoil", facing: 1, x: lerp(365, 205, rU), y: lerp(970, 885, rU), scale: 1.16, reach: lerp(0.95, 0.12, rU), expr: p < 0.24 ? "hiss" : "recoil", jawOpen: 0.84, breathPhase: t * 1.1, t, seed: 22 })` + sharp hiss mist puff (`drawBreathMist(lerp(490, 350, rU), 920, { dir: 1, scale: 0.95, phase: t * 0.9, opacity: 0.65 })`).
  5. `drawOilLamp(650, 265, 0.92, { anchor: "top", swayDeg: Math.sin(t * 2.8) * 7, flicker: t, faces })` + `set.front`.

## S13 — Jamming Heavy Timber Table Upright Across Sill (`29.4–32.0 s`, L11 N, `CAP_Y: 365`)
- **Set:** `const ts = p < 0.42 ? "normal" : "wedged";` `drawBadstofa("wideWindow", t, { windowState: "shattered", tableState: ts, fire: 0.95, blizzard: p < 0.42 ? 1.1 : 0.65, seed: 113, faces })` (`floorY = 1620`).
- **Camera:** Heavy timber slam impact shake at `p: 0.42..0.62` (`dx = Math.sin((p - 0.42) * 130) * 13 * (1 - (p - 0.42) / 0.20)`), `sc = 1.03`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] })`.
- **Layer Sandwich:**
  1. `set.behindWindow`
  2. **Yule Cat Shoved Back Outside Into Snow:** `drawYuleCatWindow({ mode: "outside", facing: -1, x: lerp(735, 925, ease(p)), y: 865, scale: 1.18, expr: "hiss", jawOpen: 0.82, t, seed: 23 })`.
  3. `set.interiorWall` + `set.windowFrame` + `set.floorLights` + `drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 })` + `drawHearthStool(265, 1620, 1.02)` + `drawKnitting(265, 1498, 0.56, { loops: 12, tailLen: 0.58, flat: true })`.
  4. `set.foregroundTable` (at `p < 0.42`, wrap `set.foregroundTable` in `<g transform="translate(550,1360) rotate(${lerp(0, -52, ease(p / 0.42))}) translate(-550,-1360)">` so table visibly heaves upright into wedged position!).
  5. **Amma & Sól Pushing Weight Against Table (planted `reach`, zero `FOOT_SLIDE`!):**
     - Amma: `const Aa = actor(AMMA, { dir: 1 }); const a0 = play(x.u, Aa.reach(2.8));` `a0.pose.expr = { state: "stern", look: 0.9 }`. `drawAmma(AMMA, a0.pose, { x: 438, y: 1620, k: 116, yaw: a0.yaw, on: "floor" })`. Register `regFace`.
     - Sól: `const As = actor(SOL, { dir: 1 }); const s0 = play(x.u, As.reach(2.8));` `s0.pose.expr = { state: "stern", look: 0.9 }`. `drawSol(SOL, s0.pose, { x: 352, y: 1620, k: 108, yaw: s0.yaw, on: "floor" }, { capelet: "clasped" })`. Register `regFace`.
  6. `drawOilLamp(540, 310, 0.95, { anchor: "top", swayDeg: Math.sin(t * 3.2) * 9, flicker: t, faces })` + `set.front`.

## S14 — VALLEY 2 Warm Relief: Golden Hearth Embrace (`32.0–34.2 s`, L12 K, `CAP_Y: 365`)
- **Set:** `drawBadstofa("hearthClose", t, { fire: 1.22, seed: 114, faces })` (`floorY = 1685` — lush golden hearthlight!).
- **Camera:** Warm gentle breath-drift `sc = lerp(1.01, 1.045, ease(p))`, `dy = lerp(0, -10, ease(p))`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1685], b: [1280, 1685] })`.
- **Layer Sandwich:**
  1. `set.back` + `drawWallClock(685, 540, 0.95, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.0) * 7 })` + `drawHearthStool(885, 1685, 1.12)` + `drawKnitting(885, 1552, 0.78, { loops: 12, tailLen: 0.58, flat: true })`.
  2. **Sól exhaling in tearful relief (`L12: "It worked!"`):** `const As = actor(SOL, { dir: 1 }); const s0 = play(x.u, As.stand(2.4));` `s0.pose.expr = { state: "talk", talk: x.talk("L12", t), look: 0.75 }`; `s0.pose.head = { ...s0.pose.head, nod: -6 }`. `drawSol(SOL, s0.pose, { x: 525, y: 1685, k: 158, yaw: 46, on: "floor" }, { capelet: "clasped", tear: 0.65 })`. Register `regFace` (`y ≈ 974`).
  3. **Amma tender warm relief (`expr: "warm"` — closed eyes!):** `const Aa = actor(AMMA, { dir: -1 }); const a0 = play(x.u, Aa.stand(2.4));` `a0.pose.expr = "warm"`; `a0.pose.head = { ...a0.pose.head, nod: 8 }`. `drawAmma(AMMA, a0.pose, { x: 705, y: 1685, k: 164, yaw: -48, on: "floor" })`. Register `regFace` (`y ≈ 849`). *(Zero hugging arm-overlap hacks — tender close leaning stance!)*
  4. `drawOilLamp(760, 210, 0.98, { anchor: "top", swayDeg: Math.sin(t * 1.4) * 2.5, flicker: t, faces })` + `set.front`.

## S15 — VALLEY 2 Ice-Cold Creep: Pale Eye Slides to Sill Crack (`34.2–37.4 s`, L13 N, `CAP_Y: 295`)
- **Set:** `drawBadstofa("sillCrack", t, { windowState: "shattered", tableState: "wedged", fire: 0.42, seed: 115, faces })` (`crackRect: y 785..1045`).
- **Camera:** Frozen stillness with eerie slow push `sc = lerp(1.01, 1.07, ease(p))`.
- **Layer Sandwich (EXACT crack peek sandwich!):**
  1. `set.behindWindow`
  2. **Yule Cat Pale Eye & Black Nose Sliding SILENTLY Into Sill Crack:** `drawYuleCatWindow({ mode: "crackPeek", x: lerp(835, 520, ease(p)), y: 902, scale: 1.18, facing: -1, expr: "stalk", jawOpen: 0.06, breathPhase: t * 0.35, t, seed: 25 })`.
  3. `set.interiorWall` + `set.windowFrame` + `set.foregroundTable` (wedged table blocks `y: 0..785`, sill & lower plank wall block `y: 1045..1920`!).
  4. **Carved Wall Clock Ticking to `11:59` (lower-left wall plank area, TICK MARKS ONLY):** `drawWallClock(205, 1485, 1.38, { hour: 11, minute: 59, pendulumDeg: Math.sin(t * 3.1) * 9 })`.
  5. `set.front` (icy polar mist creeping through sill crack!).

## S16 — Breathing Past Sól Straight at Grandma's Old Sleeve (`37.4–40.6 s`, L14 N, `CAP_Y: 295`)
- **Two crisp cuts inside 3.2 s:**
  - **Cut A (`p < 0.48`, `1.54 s`):** Tight `sillCrack` zoom (`sc = lerp(1.08, 1.20, ease(p / 0.48))`): `set.behindWindow` -> `drawYuleCatHead({ x: 525, y: 925, scale: 1.52, facing: -1, yaw: -0.22, expr: "sniff", eyeSlit: 0.16, jawOpen: 0.0, neck: false, seed: 26 })` -> `set.interiorWall + set.windowFrame + set.foregroundTable` -> subtle inward-pulled polar scent wisps (`drawBreathMist(380, 955, { dir: -1, scale: 0.9, phase: -t * 0.5, opacity: 0.52 })`) -> `set.front`.
  - **Cut B (`p >= 0.48`, `1.66 s`):** `const bU = ease((p - 0.48) / 0.52);` `drawBadstofa("darkClose", t, { fire: 0.65, seed: 116 })` wrapped in `sc = lerp(1.02, 1.10, bU)`:
    - Left foreground edge: Sól's bright crimson Nordic capelet edge (`drawCapelet(110, 1290, 1.55, { state: "worn", claspOpen: false })`, `opacity: 0.88`).
    - Center-right hero: **Amma's old patched charcoal-brown sleeve cuff** (`drawPatchCuffClose(610, 1140, 2.35, { rot: -7, shiver: x.u })`).
    - Pale polar scent mist (`drawBreathMist(lerp(240, 560, bU), 1120, { dir: 1, scale: 1.25, phase: t * 0.45, opacity: 0.62 })`) drifting COMPLETELY PAST the bright red wool straight onto Amma's grey-patched brown sleeve!

## S17 — Sól Follows Its Stare -> `0.5 s` Breath -> Midnight CHIME 1 (`40.6–43.5 s`, L15 N, `CAP_Y: 365`)
- **Two crisp cuts inside 2.9 s:**
  - **Cut A (`p < 0.56`, `1.62 s`):** `drawBadstofa("hearthClose", t, { fire: 0.85, seed: 117, faces })` (`floorY = 1685`), `logSurface({ id: "floor", a: [-200, 1685], b: [1280, 1685] })`, slow dread push `sc = lerp(1.02, 1.08, p / 0.56)`. Sól (`x=495, y=1685, k=162, yaw: 44`, `capelet: "clasped"`, `expr: { state: "fear", look: 0.95 }`, `head.nod: lerp(0, 14, ease(p / 0.56))` rigid staring down at Amma's bare cuff!) & Amma (`x=710, y=1685, k=168, yaw: -45`, `expr: { state: "fear", look: -0.6 }`). Register `regFace` for both!
  - **Cut B (`p >= 0.56`, `1.28 s` — `0.5 s` held breath `0.56..0.73` -> CHIME 1 `0.73..1.0`!):** `drawBadstofa("darkClose", t, { fire: 0.55, seed: 117 })`. Hero **carved wooden wall clock** (`TICK MARKS ONLY, ZERO NUMBERS!`):
    - `const minBefore = p < 0.73 ? lerp(0.22, 0.01, ease((p - 0.56) / 0.17)) : 0;`
    - `const chime = p >= 0.73 ? Math.sin(clamp((p - 0.73) / 0.27) * Math.PI) : 0;`
    - `drawWallClock(540, 1080, 3.15, { minutesBeforeMidnight: minBefore, pendulumDeg: Math.sin(t * 3.1) * 9, chimePulse: chime })` with subtle chime shudder `dx = chime > 0 ? Math.sin(p * 140) * 6 * chime : 0`!
