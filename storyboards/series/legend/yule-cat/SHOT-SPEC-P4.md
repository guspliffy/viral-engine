# The Yule Cat (*Jólakötturinn*) — Shot Spec P4 (Shots S26–S33)

> **Owner:** Slice `storyboards/series/legend/yule-cat/p4.mjs` (`shots` S26–S33, posted `66.1–82.0 s` hard cut).
> **Style:** Icelandic turf-and-timber `baðstofa` kitchen, Lechuza painterly standard, `1080x1920` at `30 fps`.
> **Strict Rules:** Zero `Math.random()`/wall-clock. Call `LK.resetIds(); resetIds();` ONCE at start of every `draw(t, x)`. Register `logSurface` for every floor Y used. Register `x.face(cx, cy, r)` for every visible human face (keep human faces `y >= 740`, strictly clear of `CAP_Y`). End every shot with `LK.grade() + LK.vignette() + LK.grain(x.shot)`. **HARD CUT ON MAXIMUM HIGHPOINT AT S33 (ZERO EPILOGUE, ZERO MONSTER SOFTENING!).**

## Shared Imports & Boilerplate (`p4.mjs`)
```js
import * as LK from "../../../../tools/svg2d/lib/legend-yule-look.mjs";
import { drawBadstofa, ANCHORS } from "../../../../tools/svg2d/lib/legend-yule-sets.mjs";
import {
  makeSol, makeAmma, drawSol, drawAmma, sampleBody, actor, reachTo,
  drawCapelet, drawKnitting, drawWallClock, drawOilLamp, drawHearthStool, resetIds,
} from "../../../../tools/svg2d/lib/legend-yule-cast.mjs";
import { drawYuleCatHead, drawYuleCatPaw, drawYuleCatStalk, drawBreathMist } from "../../../../tools/svg2d/lib/legend-yule-creature.mjs";
import { play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { turnTo } from "../../../../tools/svg2d/lib/folklore/stock/turn.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const { E, INK, lerp, clamp } = LK;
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
const pulseAt = (p, c, w = 0.22) => (p >= c && p <= c + w ? Math.sin(((p - c) / w) * Math.PI) : 0);
```
- **Continuity (P4):** **Window:** `demolished` (all P4). **Table:** `ripped` (all P4). **Clock:** `12:00` (TICK MARKS ONLY) — CHIME 11 (S29), CHIME 12 (S31)! **Capelet Transfer:** S26 Sól `clasped -> unclasped` -> S27 Sól `unclasped` -> S28 Sól `none` + `drawCapelet(..., { state: "whip" })` -> S29 Amma `draped -> clasped`, Sól `none` -> S30–S33 Amma `clasped`, Sól `none` (bare patched slate-blue dress!). **Dropped Knitting:** stays unraveled on floorboards at `(392, 1638)`.

---

## S26 — Silent Decision: Sól Pops Front Brass Clasp Open (`66.1–68.5 s`, SFX, `CAP_Y: 365`)
- **Set:** `drawBadstofa("darkClose", t, { fire: 0.72, seed: 126, faces })`.
- **Camera (via `camWrap`, zero `FOOT_SLIDE`!):** Calm, devastating smooth vertical glide from tear-bright eyes down to front brass clasp (`const glideU = ease(clamp((p - 0.36) / 0.44));`, `const panY = lerp(0, -340, glideU);`, `const sc = lerp(1.01, 1.07, ease(p));` — wrap entire scene inside `camWrap(sceneSvg, sc, 0, panY)` and pass `cam = { sc, dx: 0, dy: panY }` to `regFace`!).
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 2720], b: [1280, 2720] })` (static world floor — camera glides!).
- **Layer Sandwich (inside `camWrap`):**
  1. `set.back`
  2. **Sól Close-Up (`k = 390`, tear-bright quiet resolve -> hands rising smoothly to collar clasp!):**
     - `const As = actor(SOL, { dir: 1 });` Sample early chest-lift phase of `As.hideFace(3.8)` (`const s0 = play(lerp(0.05, 0.58, ease(clamp((p - 0.25) / 0.48))), As.hideFace(3.8));`) so both mittens rise cleanly to her collar throat without clipping her face!
     - `s0.pose.expr = { state: "stern", look: 0.35 }`; `s0.pose.head = { ...s0.pose.head, nod: lerp(0, 8, glideU) }`.
     - `const capeMode = p < 0.72 ? "clasped" : "unclasped";`
     - `drawSol(SOL, s0.pose, { x: 535, y: 2720, k: 390, yaw: s0.yaw, on: "floor" }, { capelet: capeMode, tear: 0.92 })`.
     - Register `regFace` when `glideU < 0.85` (at `glideU=0`, head center `y = 2720 - 4.5*390 = 965`, well clear of `CAP_Y=365`!).
  3. **Tiny Crisp Brass Clasp Pop Glint (`0.72 <= p <= 0.92`):** crisp 4-point brass star glint (`#fff0b0`, `r = 24 * Math.sin(((p - 0.72) / 0.20) * Math.PI)`) right at front throat clasp `(562, 1255)`!
  4. `set.front`.

## S27 — PEAK 4: Kneeling Amma Pleads as Beast Bunches to Spring (`68.5–70.4 s`, L23 G, `CAP_Y: 365`)
- **Set:** `drawBadstofa("interiorClimax", t, { windowState: "demolished", tableState: "ripped", fire: 0.92, blizzard: 1.25, seed: 127, faces })` (`floorY = 1645`).
- **Camera:** Tight breathless push-in `sc = lerp(1.02, 1.08, ease(p))`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1645], b: [1280, 1645] })`; `logSurface({ id: "floor2", a: [-200, 1675], b: [1280, 1675] })`.
- **Layer Sandwich:**
  1. `set.back` + `drawWallClock(200, 745, 1.02, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 9 })` + `drawHearthStool(355, 1615, 0.96)` + `drawKnitting(392, 1638, 0.55, { loops: 0, tailLen: 0.05, unravel: 1, flat: true, rot: 22 })`.
  2. **Kneeling Amma pleading (`L23: "Don't take it off—stay back!"`):** `const Aa = actor(AMMA, { dir: 1 }); const a0 = play(2.8 + x.u * 0.2, Aa.kneel(9.0));` `a0.pose.expr = { state: "scream", talk: x.talk("L23", t), look: 0.9 }`. `drawAmma(AMMA, a0.pose, { x: 285, y: 1645, k: 124, yaw: a0.yaw, on: "floor" }, { capelet: "none" })`. Register `regFace` (`y ≈ 1198`).
  3. **Sól with unclasped red capelet slipping open:** `const As = actor(SOL, { dir: -1 }); const s0 = play(x.u, As.stand(2.2));` `s0.pose.expr = { state: "stern", look: -0.85 }`. `drawSol(SOL, s0.pose, { x: 525, y: 1675, k: 114, yaw: -42, on: "floor2" }, { capelet: "unclasped", capeletWind: 0.45, tear: 0.8 })`. Register `regFace` (`y ≈ 1162`).
  4. **Colossal Yule Cat Bunched Low to Spring:** `drawYuleCatStalk({ mode: "crouch", x: lerp(795, 765, ease(p)), y: 1385, scale: 1.32, facing: -1, expr: "snarl", jawOpen: lerp(0.42, 0.78, ease(p)), breathPhase: t * 0.8, t, seed: 37 })`.
  5. `set.foregroundTable` + `drawOilLamp(535, 350, 0.96, { anchor: "top", swayDeg: Math.sin(t * 3.2) * 11, flicker: t, faces })` + `set.front`.

## S28 — COMMENT MAGNET #2 (CUT A): Sól Whips Off Her Only New Cape (`70.4–72.2 s`, L24 N, `CAP_Y: 365`)
- **Set:** `drawBadstofa("interiorClimax", t, { windowState: "demolished", tableState: "ripped", fire: 0.95, blizzard: 1.3, seed: 128, faces })`.
- **Camera:** Razor whip-pan tracking left `sc = 1.06`, `dx = lerp(-24, 24, ease(p))`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1645], b: [1280, 1645] })`; `logSurface({ id: "floor2", a: [-200, 1675], b: [1280, 1675] })`.
- **Layer Sandwich:**
  1. `set.back` + `drawWallClock(200, 745, 1.02, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 9 })` + `drawHearthStool(355, 1615, 0.96)` + `drawKnitting(392, 1638, 0.55, { loops: 0, tailLen: 0.05, unravel: 1, flat: true, rot: 22 })`.
  2. **Kneeling Amma bracing left:** `const Aa = actor(AMMA, { dir: 1 }); const a0 = play(3.0 + x.u * 0.15, Aa.kneel(9.0));` `a0.pose.expr = { state: "scream", look: 0.9 }`. `drawAmma(AMMA, a0.pose, { x: 275, y: 1645, k: 122, yaw: a0.yaw, on: "floor" }, { capelet: "none" })`. Register `regFace`.
  3. **Sól lunging left BARE-SHOULDERED (`capelet: "none"` — old patched slate-blue dress exposed!):** `const As = actor(SOL, { dir: -1 }); const s0 = play(x.u * 1.15, As.run(1));` `s0.pose.expr = { state: "stern", look: -0.9 }`. `const sx = 540 + s0.x * 116;` `drawSol(SOL, s0.pose, { x: sx, y: 1675, k: 116, yaw: s0.yaw, on: "floor2" }, { capelet: "none", tear: 0.75 })`. Register `regFace`.
  4. **Billowing Crimson Capelet Whipping Through Mid-Air (`drawCapelet` `state: "whip"`):** `const wU = ease(p);` `drawCapelet(lerp(565, 365, wU), lerp(1310, 1245, Math.sin(wU * Math.PI)), 1.48, { state: "whip", rot: lerp(24, -18, wU), flip: true, claspOpen: true })`.
  5. **Yule Cat Coiling to Launch Right:** `drawYuleCatStalk({ mode: "crouch", x: lerp(785, 735, ease(p)), y: 1385, scale: 1.34, facing: -1, expr: "roar", jawOpen: 0.92, breathPhase: t, t, seed: 38 })`.
  6. `set.foregroundTable` + `drawOilLamp(535, 350, 0.96, { anchor: "top", swayDeg: Math.sin(t * 3.8) * 14, flicker: t, faces })` + `set.front`.

## S29 — COMMENT MAGNET #2 (CUT B): Wraps Grandma & Snaps Clasp Shut — CHIME 11 (`72.2–74.4 s`, L25 N, `CAP_Y: 365`)
- **Set:** `drawBadstofa("interiorClimax", t, { windowState: "demolished", tableState: "ripped", fire: 0.95, blizzard: 1.35, seed: 129, faces })`.
- **Camera:** Dynamic rush-in `sc = lerp(1.03, 1.09, ease(p))`, `dx = lerp(18, -10, ease(p))`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1645], b: [1280, 1645] })`; `logSurface({ id: "floor2", a: [-200, 1680], b: [1280, 1680] })`.
- **Layer Sandwich:**
  1. `set.back` + `drawWallClock(200, 745, 1.02, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 9, chimePulse: pulseAt(p, 0.50) })` + `drawHearthStool(355, 1615, 0.96)` + `drawKnitting(392, 1638, 0.55, { loops: 0, tailLen: 0.05, unravel: 1, flat: true, rot: 22 })`.
  2. **Kneeling Amma NOW WEARING CLASPED CRIMSON CAPELET (`draped -> clasped` at `p = 0.44`!):** `const Aa = actor(AMMA, { dir: 1 }); const a0 = play(3.0 + x.u * 0.15, Aa.kneel(9.0));` `a0.pose.expr = { state: "fear", look: 0.95 }`. `drawAmma(AMMA, a0.pose, { x: 288, y: 1645, k: 122, yaw: a0.yaw, on: "floor" }, { capelet: p < 0.44 ? "draped" : "clasped" })`. Register `regFace`.
     - **Front Brass Clasp Snap Glint (`0.44 <= p <= 0.66`):** warm gold 4-point starburst (`#fff0b0`, `r = 28 * Math.sin(((p - 0.44) / 0.22) * Math.PI)`) at Amma's throat `(308, 1280)`!
  3. **Bare-Shouldered Sól Stepping Clear (`capelet: "none"`, `turnTo` stepping smoothly toward beast, zero `FOOT_SLIDE`!):** `const As = actor(SOL, { dir: -1 }); const tClip = turnTo(As, As.rest(0), 35, { via: "front", dur: 0.75 }); const s0 = play(Math.max(0, x.u - 0.85), tClip);` `s0.pose.expr = { state: "stern", look: 0.85 }`. `drawSol(SOL, s0.pose, { x: 465 + s0.x * 114, y: 1680, k: 114, yaw: s0.yaw, on: "floor2" }, { capelet: "none", tear: 0.85 })`. Register `regFace`.
  4. **Colossal Yule Cat Launching Airborne From Right:** `drawYuleCatStalk({ mode: "lunge", x: lerp(855, 610, ease(p)), y: lerp(1345, 1300, ease(p)), scale: 1.36, facing: -1, expr: "roar", jawOpen: 0.96, pawRaise: 0.98, breathPhase: t * 1.1, t, seed: 39 })`.
  5. `set.foregroundTable` + `drawOilLamp(535, 350, 0.96, { anchor: "top", swayDeg: Math.sin(t * 4.4) * 16, flicker: t, faces })` + `set.front`.

## S30 — Fast Halt: Smells Amma's Fresh Wool & Jerks Violently Back (`74.4–76.5 s`, L26 N, `CAP_Y: 290`)
- **Set:** `drawBadstofa("interiorClimax", t, { windowState: "demolished", tableState: "ripped", fire: 0.92, blizzard: 1.2, seed: 130, faces })`.
- **Camera:** Skid-halt jolt at `p: 0.15..0.38` (`dx = Math.sin((p - 0.15) * 120) * 10 * (1 - (p - 0.15) / 0.23)`), `sc = lerp(1.07, 1.02, ease(p))`.
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1645], b: [1280, 1645] })`; `logSurface({ id: "floor2", a: [-200, 1685], b: [1280, 1685] })`.
- **Layer Sandwich:**
  1. `set.back` + `drawWallClock(200, 745, 1.02, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 8 })` + `drawHearthStool(355, 1615, 0.96)` + `drawKnitting(392, 1638, 0.55, { loops: 0, tailLen: 0.05, unravel: 1, flat: true, rot: 22 })`.
  2. **Kneeling Amma Protected in Clasped Crimson Capelet:** `const Aa = actor(AMMA, { dir: 1 }); const a0 = play(3.0 + x.u * 0.15, Aa.kneel(9.0));` `a0.pose.expr = { state: "fear", look: 0.95 }`. `drawAmma(AMMA, a0.pose, { x: 285, y: 1645, k: 122, yaw: a0.yaw, on: "floor" }, { capelet: "clasped" })`. Register `regFace`.
  3. **Bare-Shouldered Sól Standing Exposed Center (`capelet: "none"`):** `const As = actor(SOL, { dir: 1 }); const s0 = play(x.u, As.stand(2.4));` `s0.pose.expr = { state: "fear", look: 0.9 }`. `drawSol(SOL, s0.pose, { x: 525, y: 1685, k: 112, yaw: 42, on: "floor2" }, { capelet: "none", tear: 0.9 })`. Register `regFace`.
  4. **Yule Cat Skidding to Halt (`p < 0.36`) Then Jerking Violently Back (`p >= 0.36`):**
     - `const jU = ease(clamp((p - 0.36) / 0.55));`
     - `drawYuleCatStalk({ mode: p < 0.36 ? "lunge" : "crouch", x: lerp(555, 735, jU), y: lerp(1315, 1365, jU), scale: 1.34, facing: -1, expr: p < 0.36 ? "sniff" : "recoil", jawOpen: p < 0.36 ? 0.04 : 0.84, pawRaise: lerp(0.8, 0.2, jU), breathPhase: t * 1.1, t, seed: 40 })` + hiss mist burst (`p >= 0.36`: `drawBreathMist(520, 1295, { dir: -1, scale: 0.95, phase: t * 1.0, opacity: 0.65 })`).
  5. `set.foregroundTable` + `drawOilLamp(535, 350, 0.96, { anchor: "top", swayDeg: Math.sin(t * 3.0) * 10, flicker: t, faces })` + `set.front`.

## S31 — `0.7 s` DEAD SILENCE -> Monumental CHIME TWELVE (`76.5–77.2 s`, SFX, `CAP_Y: 365`)
- **Set:** `drawBadstofa("darkClose", t, { fire: 0.45, seed: 131 })`.
- **Camera:** Dead still (`p < 0.54`) -> monumental Chime 12 shock shudder at `p >= 0.54` (`const ch = ease((p - 0.54) / 0.18); dx = Math.sin(p * 180) * 8 * (1 - clamp((p - 0.54) / 0.46)); sc = lerp(1.02, 1.09, ch)`).
- **Layer Sandwich:**
  1. `set.back`
  2. **Hero Carved Wooden Wall Clock (`12:00`, TICK MARKS ONLY, ZERO NUMBERS!):** `drawWallClock(540, 1080, 3.25, { hour: 12, minute: 0, pendulumDeg: p < 0.54 ? 0 : Math.sin((p - 0.54) * 28) * 7, chimePulse: p >= 0.54 ? Math.sin(clamp((p - 0.54) / 0.46) * Math.PI) : 0 })`.
  3. `set.front`.

## S32 — Lethal Snap-Turn: Amber Eyes Lock Onto Sól's Bare Shoulders (`77.2–79.6 s`, L27 N, `CAP_Y: 295`)
- **Two razor cuts inside 2.4 s:**
  - **Cut A (`p < 0.42`, `1.0 s`):** `drawBadstofa("darkClose", t, { fire: 0.58, seed: 132 })`, snap-whip push `sc = lerp(1.02, 1.12, ease(p / 0.42))`:
    - `const wU = ease(clamp(p / 0.30));`
    - `drawYuleCatHead({ x: 540, y: 1020, scale: 2.02, facing: -1, yaw: lerp(-0.68, 0.32, wU), tilt: lerp(14, -5, wU), expr: "snarl", eyeSlit: 0.09, jawOpen: lerp(0.28, 0.72, wU), neck: true, mist: true, breathPhase: t * 0.9, seed: 42 })`.
  - **Cut B (`p >= 0.42`, `1.4 s`):** `const bU = ease((p - 0.42) / 0.58);` `drawBadstofa("hearthClose", t, { fire: 0.82, seed: 132, faces })`, `logSurface({ id: "floor", a: [-200, 1980], b: [1280, 1980] })`, dread push-in `sc = lerp(1.01, 1.09, bU)`.
    - **Bare-Shouldered Sól (`k = 205`, head at `y = 1057`, old patched slate-blue dress & cream collar unmistakably exposed!):** `const As = actor(SOL, { dir: 1 }); const s0 = play(x.u, As.stand(2.0));` `s0.pose.expr = { state: "fear", look: 0.85 }`. `drawSol(SOL, s0.pose, { x: 540, y: 1980, k: 205, yaw: s0.yaw, on: "floor" }, { capelet: "none", tear: 0.98 })`. Register `regFace` (`y = 1057`, strictly below `CAP_Y=295`!).
    - `drawOilLamp(760, 190, 0.95, { anchor: "top", swayDeg: Math.sin(t * 2.5) * 6, flicker: t, faces })` + `set.front`.

## S33 — CLIMAX PEAK (`key-I3-climax.jpg`): Rearing Beneath Brass Lamp -> HARD CUT (`79.6–82.0 s`, L28 G, `CAP_Y: 270`)
- **Set:** `const snf = ease(clamp((p - 0.64) / 0.28));` `drawBadstofa("interiorClimax", t, { windowState: "demolished", tableState: "ripped", fire: lerp(0.95, 0.25, snf), lampGlow: snf < 0.75, blizzard: 1.5, seed: 133, faces })` (`floorY = 1645`).
- **Camera:** Dramatic upward-surge zoom `sc = lerp(1.02, 1.13, ease(p))`, climax roar tremor at `p >= 0.50` (`dx = Math.sin(p * 170) * 9 * (p - 0.50) * 2`).
- **Surfaces:** `logSurface({ id: "floor", a: [-200, 1645], b: [1280, 1645] })`; `logSurface({ id: "floor2", a: [-200, 1695], b: [1280, 1695] })`.
- **Layer Sandwich (EXACT `key-I3-climax.jpg` peak!):**
  1. `set.back` + `drawWallClock(200, 745, 1.02, { hour: 12, minute: 0, pendulumDeg: Math.sin(t * 3.1) * 10 })` + `drawHearthStool(355, 1615, 0.96)` + `drawKnitting(392, 1638, 0.55, { loops: 0, tailLen: 0.05, unravel: 1, flat: true, rot: 22 })`.
  2. **Kneeling Amma in Clasped Crimson Capelet Screaming (`L28: "Sól—NO!"`):** `const Aa = actor(AMMA, { dir: 1 }); const a0 = play(3.0 + x.u * 0.15, Aa.kneel(9.0));` `a0.pose.expr = { state: "scream", talk: x.talk("L28", t), look: 0.95 }`; `a0.pose.head = { ...a0.pose.head, nod: -10 }`. `drawAmma(AMMA, a0.pose, { x: 272, y: 1645, k: 118, yaw: a0.yaw, on: "floor" }, { capelet: "clasped" })`. Register `regFace`.
  3. **Bare-Shouldered Sól Reeling Center (`capelet: "none"`):** `const As = actor(SOL, { dir: 1 }); const s0 = play(x.u * 1.1, As.scream(2.6));` `s0.pose.expr = { state: "scream", look: 0.9, up: 0.8 }`. `drawSol(SOL, s0.pose, { x: 518, y: 1695, k: 112, yaw: 40, on: "floor2" }, { capelet: "none", tear: 1.0 })`. Register `regFace`.
  4. **Hanging Brass Oil Lamp Snuffed by Sweeping Claws:** `drawOilLamp(535, 350, 1.12, { anchor: "top", swayDeg: lerp(8, -36, ease(clamp((p - 0.48) / 0.46))), snuffed: snf, flicker: t * 1.4, faces })`.
  5. **TOWERING Yule Cat Rearing Beneath Brass Lamp (`mode: "rear" -> "snuff"`):** `drawYuleCatStalk({ mode: p < 0.48 ? "rear" : "snuff", x: lerp(810, 720, ease(p)), y: lerp(1335, 1280, ease(p)), scale: lerp(1.36, 1.54, ease(p)), facing: -1, expr: "roar", jawOpen: 0.98, pawRaise: lerp(0.55, 1.15, ease(p)), breathPhase: t * 1.1, t, seed: 43 })`.
  6. `set.foregroundTable` + `set.front` + **Final 0.35 s Sweeping Claws Swallowing Frame Into Hard Cut (`p >= 0.84`):** `const sw = ease((p - 0.84) / 0.16);` `drawYuleCatPaw({ x: lerp(860, 440, sw), y: lerp(340, 1020, sw), scale: lerp(1.9, 3.4, sw), rot: 28, spread: 0.96, slash: 0.65, side: -1, wrist: true, seed: 73 })` + darkening veil `<rect width="1080" height="1920" fill="#000" opacity="${(sw * 0.72).toFixed(2)}"/>` -> `board.mjs` cuts hard to black at `BLACK_AT` (`0.0 s` tail)!
