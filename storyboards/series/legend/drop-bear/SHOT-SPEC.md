# THE DROP BEAR — 28-Shot Numeric Animation Spec (`SHOT-SPEC.md`)

- **Board:** `storyboards/series/legend/drop-bear/board.mjs` (`1080x1920`, `30 fps`, 1x clock from `timing.json`; posted `1.08x`).
- **Slices (4 parallel `ve-scene-builder` jobs):**
  - `p1.mjs` -> Shots `S01–S07` (Cold Shock, Hook, Hammock Drop & Slash, Bare Ear Reveal)
  - `p2.mjs` -> Shots `S08–S14` (Prank Mistake, Last Scrape, Passing the Guard, Roof Scrape, Fly-Screen Key)
  - `p3.mjs` -> Shots `S15–S21` (Bulging Wire, Sniff Recoil, Fragile Warmth, Clouds Part, Trees Full Key, Grandpa Exposed)
  - `p4.mjs` -> Shots `S22–S28` (Silent Overhang Ambush, Sideways Torchlight, Dry Glass, Sacrifice, Silence Sniff, Eye Lift, Highpoint Cut)

---

## 0. Mandatory Slice Contract (Copy Into Every `p1..p4.mjs`)

### Exact Imports (relative to `storyboards/series/legend/drop-bear/p*.mjs`)
```js
import * as LK from "../../../../tools/svg2d/lib/legend-dropbear-look.mjs";
import { setVerandaHammock, setSleepOutScreen, wireMesh, setYardWide, setVerandaClimax } from "../../../../tools/svg2d/lib/legend-dropbear-sets.mjs";
import * as DB from "../../../../tools/svg2d/lib/legend-dropbear-creature.mjs";
import {
  resetIds as resetCastIds, makeGirl, drawGirl, drawEarInset,
  makeGrandpa, drawGrandpa, drawBushHat, drawGrandpaSupine,
  drawJar, drawTorch, drawCricketBat, drawVerandaHammock,
} from "../../../../tools/svg2d/lib/legend-dropbear-cast.mjs";
import { ns, lerp, clamp, ease } from "../../../../tools/svg2d/lib/legend.mjs";
import { air, floorPool } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { turnTo } from "../../../../tools/svg2d/lib/folklore/stock/turn.mjs";
import { walkTo } from "../../../../tools/svg2d/lib/folklore/stock/feet.mjs";
import { sitToStand } from "../../../../tools/svg2d/lib/kit/moves.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
```

### Non-Negotiable Helpers & Rules
1. **Per-frame reset:** First line of every `drawN(t, x)` MUST call `LK.resetIds(); resetCastIds(); LK.mood(th);`.
2. **Smooth camera (NEVER 1-decimal `scale()`):**
   ```js
   const cam = (cx, cy, s, dx = 0, dy = 0, rot = 0) =>
     `translate(${(540 + dx).toFixed(2)},${(960 + dy).toFixed(2)}) rotate(${rot.toFixed(3)}) scale(${ns(s)}) translate(${(-cx).toFixed(2)},${(-cy).toFixed(2)})`;
   const toScr = (wx, wy, cx, cy, s, dx = 0, dy = 0) => [540 + dx + (wx - cx) * s, 960 + dy + (wy - cy) * s];
   ```
   Wrap all scene layers inside `<g transform="${cam(...)}">...</g>`, then append `LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036)` OUTSIDE the camera group.
3. **Face Registration & Caption Clearance:** Always register every visible character/creature face with `x.face(sx, sy, r * s)` in **screen coordinates** via `toScr(...)`! Check `board.mjs` `CAP_Y`:
   - `S01–S04`: `CAP_Y = 290` (box `y = 205..375`) -> keep all registered faces `sy - sr >= 410`.
   - `S14–S16`: `CAP_Y = 285` (box `y = 200..370`) -> keep all registered faces `sy - sr >= 410`.
   - `S20`: `CAP_Y = 490` (box `y = 405..575`) -> upper bear head `<= 385`, lower bears/people `>= 600`.
   - All other shots: `CAP_Y = 380` (box `y = 295..465`) -> keep all registered faces `sy - sr >= 490`.
4. **Planted Feet & Contacts:** Whenever drawing a standing/walking/kneeling/seated `drawGirl` or `drawGrandpa`, call `logSurface({ id: "floor", a: [0, floorY], b: [1080, floorY] })` and pass `on: "floor"` in `at`. Never float props — use `reachTo` + `holdProp` for every held torch, bat, jar, or handkerchief!
5. **Mouth Sync & Blinking:** For spoken lines by Girl (`K`: `L08, L11, L23`) or Grandpa (`G`: `L04, L06, L12`), drive expression with:
   `const exprOf = (base, id, t, x) => (id && x.talk(id, t) > 0.04 ? { state: "talk", talk: x.talk(id, t) } : base);`
6. **Zero Frozen Frames:** Every shot has continuous camera drift/push (`>= 3%` scale or `>= 18 px` pan) + subtle idle/breath/sway/leaf motion. Zero `Math.random()`.
7. **Slice Export & Self-Check:** Export `export const shots = [{ shot: N, draw: drawN }, ...];`. After building, run:
   `node tools/svg2d/slicecheck.mjs storyboards/series/legend/drop-bear/board.mjs --slice storyboards/series/legend/drop-bear/p<N>.mjs`
   and `node tools/svg2d/framecheck.mjs storyboards/series/legend/drop-bear/board.mjs`.

---

## 1. Slice `p1.mjs` — Shots `S01–S07` (Cold Shock, Hook, Drop & Bare Ear Reveal)

Shared module instances in `p1.mjs`: `const girl = makeGirl("girl"), grandpa = makeGrandpa("grandpa");`

### S01 · Cold Shock (`[I1]` Locked Key, Silent `0.87 s`, `CAP_Y = 290`)
- **Mood:** `th = lerp(0.55, 0.72, p)` (`p = clamp(u / x.dur)`).
- **Set:** `const S = setVerandaHammock(t);`
- **Camera:** Smooth tense push `cx = 540`, `cy = lerp(960, 915, ease(p))`, `s = lerp(1.00, 1.10, ease(p))`.
- **Action (`>= 220 px` vertical claw travel!):**
  - Sleeping Girl in striped hammock: `drawVerandaHammock(S.hammockA, S.hammockB, { mode: "sleeping", girl, t, k: 90, floor: 1895, seat: 2.3, sway: Math.sin(t * 1.4) * 1.6, head: "right", expr: { state: "calm", blink: 1 } })`.
  - Drop Bear hanging upside down from `S.branchAnchor = [525, 212]`:
    - `sc = lerp(0.92, 1.12, ease(p))`
    - `reachY = lerp(-45, 165, ease(p))` (`210 px` paw drop; `> 250 px` screen travel with scale + push!)
    - `armSpread = lerp(0.68, 1.08, ease(p))` (ten claws flexing wide at `CLAW_CLICK`)
    - `DB.drawHang(525, 212, sc, { face: p > 0.45 ? "snarl" : "sniff", armSpread, reachY, lookX: 0.25, lookY: 0.75, t, seed: 31 })`
- **Layering:** `S.back` -> hammock+Girl -> `DB.drawHang` -> `S.front`.
- **Faces:** `x.face(...toScr(DB.lastHang.head[0], DB.lastHang.head[1], cx, cy, s), 82 * s)` (`sy ~ 595..690`), `x.face(...toScr(655, 1400, cx, cy, s), 58 * s)`.

### S02 · Hook `L01` (`[I1]` Tight Push onto Bare Ear, `CAP_Y = 290`)
- **Line:** `L01` (`N`): *"In Australia, never sleep under a tree with bare ears."*
- **Mood:** `th = lerp(0.70, 0.76, p)`.
- **Set:** `const S = setVerandaHammock(t);`
- **Camera:** Continuous push from `S01` toward Girl's bare ear & hovering claws: `cx = lerp(555, 610, ease(p))`, `cy = lerp(1040, 1140, ease(p))`, `s = lerp(1.16, 1.32, ease(p))`.
- **Action:**
  - Hammock + sleeping Girl identical to `S01` (`sway: Math.sin(t * 1.5) * 1.8`).
  - Drop Bear locked at `S.branchAnchor = [525, 212]`, `sc = 1.12`, `reachY = lerp(165, 215, ease(p))`, `armSpread = lerp(1.06, 0.94, ease(p))`, `face: "sniff"`, `lookX: 0.35, lookY: 0.85` (nose twitching toward her bare ear!).
  - One extra drifting sickle eucalyptus leaf gliding from `(615, 1120)` down to brush her collarbone `(655, 1360)` over `p = 0..1`.
- **Faces:** Bear head via `toScr(DB.lastHang.head[0], DB.lastHang.head[1], ...)` (`sy ~ 510..565`, clear of `CAP_Y = 290`), Girl sleeping head via `toScr(655, 1400, ...)`.

### S03 · Rule `L02` (Bear Teeth -> Grandpa Behind Screen Door, `CAP_Y = 290`)
- **Line:** `L02` (`N`): *"Don't laugh it off—only bitter black paste keeps a Drop Bear from dropping."*
- **Mood:** `th = lerp(0.76, 0.62, p)`.
- **Set:** `const S = setVerandaHammock(t);`
- **Two-beat cut inside S03** (`cutAt = x.word("L02", "only")`, fallback `x.t0 + x.dur * 0.44`):
  - **Beat A (`t < cutAt`):** Tight on upside-down Drop Bear snarling above hammock: `cx = 525, cy = 760, s = lerp(1.36, 1.48, pA)`. `DB.drawHang(525, 212, 1.12, { face: "snarl", armSpread: 1.02, reachY: 195, lookX: 0.25, lookY: 0.85, t })` + sleeping hammock below. Bear head at `sy ~ 780`, well clear of `CAP_Y = 290`.
  - **Beat B (`t >= cutAt`):** Whip-cut to Grandpa behind the lit wooden screen door (`x=435, floorY=1505, k=72`): `cx = 445, cy = 1290, s = lerp(1.62, 1.74, pB)`.
    - `logSurface({ id: "floor", a: [0, 1505], b: [1080, 1505] })`.
    - Grandpa (`actor(grandpa, { dir: 1 })`, `yaw = 32`, `hat: false`, `expr: { state: "fear", look: 1 }`) reaches with R hand (`reachTo`) gripping the squat brown yellow-lid jar (`holdProp` -> `drawJar(px, py, 0.56, { state: "closed" })`).
    - Render Grandpa + jar between doorway warm glow and screen-door diamond grille overlay (`opacity: 0.45`) so he reads behind the screen!
- **Faces:** Beat A -> Bear head; Beat B -> Grandpa head `toScr(435, 1505 - 5.1 * 72, cx, cy, s)` (`sy ~ 700`).

### S04 · Scarcity Seed `L03` (Nearly Empty Jar + Torch Click, `CAP_Y = 290`)
- **Line:** `L03` (`N`): *"And tonight, this jar holds barely enough for one."*
- **Mood:** `th = lerp(0.62, 0.78, p)`.
- **Set:** `const S = setVerandaHammock(t);`
- **Camera:** Tight on Grandpa stepping into the screen doorway (`cx = 445`, `cy = lerp(1265, 1240, ease(p))`, `s = lerp(1.78, 1.96, ease(p))`).
- **Action:**
  - `logSurface({ id: "floor", a: [0, 1505], b: [1080, 1505] })`.
  - Grandpa at `{ x: 435, y: 1505, k: 78, yaw: 36, on: "floor" }`, `hat: false`, stern urgent expression (`expr: { state: "stern", look: 1 }`), leaning forward toward door.
  - Right hand holds the yellow-lid brown glass jar raised chest-high via `reachTo` + `holdProp` (`drawJar(px, py, 0.72, { state: "closed" })`, catching warm amber rim highlight).
  - Left hand holds his ribbed metal torch via `reachTo` + `holdProp` (`drawTorch(px, py, 0.56, { rot: 175, on: t >= x.CUES.TORCH_CLICK[0], beamLen: 460, beamSpread: 165 })`). At `TORCH_CLICK`, the golden beam snaps ON across the dark veranda!
- **Faces:** Grandpa head `toScr(435, 1505 - 5.1 * 78, cx, cy, s)` (`sy ~ 640`).

### S05 · Action Eruption `L04` (`[I2]` The Drop, Slashed Hammock & Bark Climb, `CAP_Y = 380`)
- **Line:** `L04` (`G`): *"Get down!"* + `1.8 s` raw physical action beat.
- **Mood:** `th = lerp(0.82, 0.92, p)`.
- **Set:** `const S = setVerandaHammock(t);`
- **Cue Sync:** `tDoor = x.CUES.DOOR_BURST[0]`, `tRip = x.CUES.HAMMOCK_RIP[0]`, `tClimb = x.CUES.BARK_SCRATCH[0]`.
- **Camera:** Wide veranda action with brief impact shake at `tRip`:
  - `shake = t >= tRip && t < tRip + 0.28 ? Math.sin((t - tRip) * 75) * 18 * (1 - (t - tRip) / 0.28) : 0`
  - `cx = lerp(495, 585, ease(p))`, `cy = lerp(1020, 960, ease(p))`, `s = lerp(1.06, 1.00, ease(p))`, `dx = shake`, `dy = shake * 0.6`.
- **Action (3 crisp continuous phases):**
  - `logSurface({ id: "floor", a: [0, 1665], b: [1080, 1665] })`.
  - **Phase 1 (`t < tRip`):** Screen door swings wide; Grandpa runs out (`walkTo` / `A.run` from `x = 435` to `x = 705`, `y = 1665, k = 88, yaw = 72, on: "floor"`, `hat: false`, `exprOf({ state: "scream", look: 1 }, "L04", t, x)`), R hand holding blazing torch aimed UP (`drawTorch` beam slashing toward branch!). At `t >= tRip - 0.25`, Girl is yanked clear onto veranda boards beside him (`x = 785, y = 1665, k = 82, yaw = -55, on: "floor"`, `expr: "fear"`). Drop Bear detaches and plummets starfish-spread: `DB.drawDrop(515, lerp(440, 1340, ease((t - tDoor) / Math.max(0.1, tRip - tDoor))), 1.06, { face: "snarl", streaks: true, t })`!
  - **Phase 2 (`tRip <= t < tClimb`):** Hammock switches instantly to `mode: "slashedEmpty"` (5 jagged parallel claw tears!), swinging violently (`sway = Math.sin((t - tRip) * 14) * 10 * Math.exp(-(t - tRip) * 2)`). Drop Bear rebounds from hammock toward the white right gum trunk: `DB.drawDrop(lerp(515, 890, p2), lerp(1360, 1280, p2), 0.94, { face: "snarl", streaks: true, t })` while Grandpa shields Girl on the left-center boards (`x = 340`, Girl `x = 240`, `k = 86`, `on: "floor"`).
  - **Phase 3 (`t >= tClimb`):** Drop Bear scrambles rapidly straight up the white right ghost-gum trunk: `DB.drawClimb(958, lerp(1320, 480, ease(p3)), 0.94, { dir: -1, scratches: true, t })` leaving 5 crisp bark gouges! Grandpa (`x = 365`) aims torch beam upward onto the climbing beast, Girl (`x = 260`) clings near doorway looking up (`A.lookUp`).
- **Faces:** Grandpa & Girl heads via `toScr(...)` (`sy >= 1060`, clear of `CAP_Y = 380`).

### S06 · Latched Door Beat `L05` (`[I2]` Shredded Hammock Through Screen, `CAP_Y = 380`)
- **Line:** `L05` (`N`): *"Five claws shredded the hammock where she slept."*
- **Mood:** `th = lerp(0.75, 0.58, p)`.
- **Set:** `const S = setVerandaHammock(t);`
- **Camera:** Medium veranda doorway framing looking out at the shredded hammock: `cx = lerp(520, 560, ease(p))`, `cy = lerp(1285, 1315, ease(p))`, `s = lerp(1.18, 1.26, ease(p))`.
- **Action:**
  - `logSurface({ id: "floor", a: [0, 1650], b: [1080, 1650] })`.
  - Foreground-left doorway silhouette frame (`#241a28`, left edge `x=0..110`) + warm golden indoor spill (`air({ x: 350, y: 1320, r: 340, col: LK.E.lampGlow, a: 0.30 })`).
  - Grandpa (`x = 285, y = 1650, k = 96, yaw = 58, on: "floor"`, `hat: false`, `expr: { state: "stern", look: 1 }`) slams wooden screen-door latch shut via `reachTo` (`R` hand hitting latch at `LATCH_SLAM`), Girl (`x = 185, y = 1650, k = 90, yaw = 52, on: "floor"`, `expr: "fear"`, `earSmear: false`) behind him staring out.
  - Across the moonlit veranda: `drawVerandaHammock(S.hammockA, S.hammockB, { mode: "slashedEmpty", t, k: 90, floor: 1895, seat: 2.3, sway: Math.sin(t * 2.2) * 4.5 })` swaying slowly with all 5 rips clearly silhouetted!
- **Faces:** Grandpa & Girl heads via `toScr(...)` (`sy ~ 1050..1180`, clear of `CAP_Y = 380`).

### S07 · Comment Magnet #1 `L06` (`[I3]` Bare Ear Reveal, `CAP_Y = 380`)
- **Line:** `L06` (`G`): *"You washed it off!"*
- **Mood:** `th = lerp(0.10, -0.15, p)` (warm golden oil lamp inside sleep-out!).
- **Set:** `const S = setSleepOutScreen(t, { push: 0 });` (empty dark night outside fly-screen!).
- **Camera:** Warm two-shot inside sleep-out: `cx = lerp(540, 520, ease(p))`, `cy = lerp(1185, 1170, ease(p))`, `s = lerp(1.10, 1.18, ease(p))`.
- **Action:**
  - `logSurface({ id: "floor", a: [0, 1780], b: [1080, 1780] })`.
  - Layering: `S.back` -> `S.mesh` -> `S.bedBack` -> Grandpa & Girl standing in foreground before bed -> subtle foreground stool/lamp glow -> clean behind-ear inset!
  - Girl at `{ x: 365, y: 1780, k: 122, yaw: 58, on: "floor" }` (`earSmear: false`, `expr: { state: "fear", look: 1 }`, `A.stand` with slight shrink-back).
  - Grandpa at `{ x: 675, y: 1780, k: 118, yaw: -62, on: "floor" }` (`hat: false`, `expr: exprOf({ state: "stern", look: -1 }, "L06", t, x)`), L hand reaching toward her shoulder/ear (`reachTo`) as he shouts `L06`!
  - Behind-ear callout inset: `<g opacity="${clamp(u / 0.25).toFixed(2)}">${drawEarInset(215, 735, 122, false)}</g>` (shows completely clean skin behind her ear — zero smear!).
- **Faces:** Girl head (`sy ~ 1015`), Grandpa head (`sy ~ 950`), both cleanly below `CAP_Y = 380`.

---

## 2. Slice `p2.mjs` — Shots `S08–S14` (Prank Mistake, Last Scrape, Passing Guard, Roof Scrape, Fly-Screen Key)

Shared module instances in `p2.mjs`: `const girl = makeGirl("girl"), grandpa = makeGrandpa("grandpa");`

### S08 · Comment Magnet #1 `L07` (`[I3]` Smeared Handkerchief & "Prank" Mistake, `CAP_Y = 380`)
- **Line:** `L07` (`N`): *"In town, kids swore Australians invented Drop Bears to prank outsiders."*
- **Mood:** `th = lerp(-0.15, 0.05, p)` (warm oil lamp turning uneasy).
- **Set:** `const S = setSleepOutScreen(t, { push: 0 });`
- **Camera:** Medium two-shot pushing subtly onto the smeared handkerchief & guilty Girl: `cx = lerp(525, 495, ease(p))`, `cy = lerp(1170, 1145, ease(p))`, `s = lerp(1.18, 1.26, ease(p))`.
- **Action:**
  - `logSurface({ id: "floor", a: [0, 1780], b: [1080, 1780] })`.
  - Girl at `{ x: 350, y: 1780, k: 122, yaw: 48, on: "floor" }` (`earSmear: false`, `expr: { state: "fear", look: 1 }`), using `A.stand` with subtle guilt nod (`head.nod = 10`) and near hand raised toward nose (`reachTo` to nose area as if wincing at the pungent paste rag).
  - Grandpa at `{ x: 685, y: 1780, k: 118, yaw: -58, on: "floor" }` (`hat: false`, `expr: { state: "stern", look: -1 }`), lifting a crumpled white handkerchief smeared dark brown-black (`#f0eadc` folded cloth polygon with `#1e130c` smudge) held cleanly in his R hand via `reachTo` + `holdProp` (`id: "hanky"`).
  - Yellow-lid jar rests on bedside stool at `S.jarSpot = [975, 1345]` (`drawJar(975, 1345, 0.72, { state: "closed" })`).
- **Faces:** Girl (`sy ~ 1005`), Grandpa (`sy ~ 935`).

### S09 · Girl's Defense `L08` (`[I3]` Tears & Pointing to Jar, `CAP_Y = 380`)
- **Line:** `L08` (`K`): *"It smelled awful—they said it wasn't real!"*
- **Mood:** `th = lerp(0.05, 0.15, p)`.
- **Set:** `const S = setSleepOutScreen(t, { push: 0 });`
- **Camera:** Tight on Girl looking up at Grandpa: `cx = lerp(420, 445, ease(p))`, `cy = lerp(1165, 1150, ease(p))`, `s = lerp(1.42, 1.54, ease(p))`.
- **Action:**
  - `logSurface({ id: "floor", a: [0, 1780], b: [1080, 1780] })`.
  - Girl at `{ x: 360, y: 1780, k: 124, yaw: 52, on: "floor" }` (`earSmear: false`), running `A.point(x.dur)` (or `reachTo` pointing weakly toward the yellow-lid jar on the stool `[975, 1345]`), head tilted up (`nod: -8`), expression `exprOf({ state: "fear", look: 1, up: -0.3 }, "L08", t, x)`. Add two tiny glistening tear highlights (`#d8ecff`, `r = 3.5`) under her eyes!
  - Grandpa partially in right foreground at `{ x: 730, y: 1780, k: 118, yaw: -64, on: "floor" }` (`hat: false`, `expr: { state: "stern", look: -1 }`).
  - Closed yellow-lid jar visible on stool `[975, 1345]` (`drawJar(975, 1345, 0.72, { state: "closed" })`).
- **Faces:** Girl (`sy ~ 1000`), Grandpa (`sy ~ 910`).

### S10 · The Last Scrape `L09` (`[I4]` Close-Up Yellow-Lid Jar, `CAP_Y = 380`)
- **Line:** `L09` (`N`): *"Grandpa scraped the last black smear from the yellow-lid jar."*
- **Mood:** `th = lerp(0.10, -0.05, p)` (intimate oil-lamp warmth with gravity).
- **Set:** `const S = setSleepOutScreen(t, { push: 0 });`
- **Camera:** Tight insert push onto the bedside stool & oil lamp: `cx = lerp(905, 920, ease(p))`, `cy = lerp(1310, 1320, ease(p))`, `s = lerp(2.15, 2.42, ease(p))`.
- **Action:**
  - `drawJar(945, 1335, 1.08, { state: "openFull" })` sitting firmly on the stool top (`y = 1395`), yellow lid detached beside it on the left.
  - At `tScrape = x.CUES.JAR_SCRAPE[0]`, overlay Grandpa's sun-dark weathered hand (`#c98f62`, ink `#15111c`) curving smoothly down from upper-left to sweep a thick finger around the inside glass rim (arc motion `u = clamp((t - tScrape + 0.35) / 0.9)`), lifting out one glossy black-brown smear (`#1b110a` droplet on fingertip) as the inside rim of the jar transitions from dark paste to clean hollow brown glass (`#523420` inner shine)!
  - Warm flickering oil lamp (`S.quiltFront` lamp at `x = 850`) casts golden highlights across the jar glass.
- **Faces:** No character face in frame (prop close-up -> `x.face` not called).

### S11 · Grandpa's Choice `L10` (`[I4]` Gives Her Every Drop, `CAP_Y = 380`)
- **Line:** `L10` (`N`): *"He rubbed every drop behind her ears."*
- **Mood:** `th = lerp(-0.05, -0.32, p)` (tender warm gold — fragile human love!).
- **Set:** `const S = setSleepOutScreen(t, { push: 0 });`
- **Camera:** Tender two-shot: `cx = lerp(525, 505, ease(p))`, `cy = lerp(1155, 1140, ease(p))`, `s = lerp(1.18, 1.26, ease(p))`.
- **Action:**
  - `logSurface({ id: "floor", a: [0, 1780], b: [1080, 1780] })`.
  - Split action cleanly at `tGive = x.t0 + x.dur * 0.48`:
    - `t < tGive`: Grandpa (`x = 650, y = 1780, k = 118, yaw = -55, on: "floor"`, `hat: false`, `earSmear: false`, `expr: { state: "calm", look: -1 }`) pauses half a beat, touches near his own bare ear with L hand, glances down toward the empty jar on stool (`drawJar(975, 1345, 0.72, { state: "tippedEmpty" })` or open empty upright), then brings his smeared R hand gently toward Girl.
    - `t >= tGive`: Grandpa leans softly forward (`reachTo` R hand behind Girl's ear `(390, 1215)`), gently smearing every drop behind her ear! Girl's `earSmear` flips `false -> true` right at `tGive + 0.15`!
  - Girl at `{ x: 375, y = 1780, k = 122, yaw = 56, on: "floor" }` (`earSmear: t >= tGive + 0.15`, `expr: { state: "calm", look: 1 }`).
  - Subtle warm halo around both (`air({ x: 520, y: 1180, r: 320, col: LK.E.lampGlow, a: 0.18 })`).
- **Faces:** Girl (`sy ~ 995`), Grandpa (`sy ~ 930`).

### S12 · Passing the Guard `L11–L12` (`[I5]` Hat, Torch & Cricket Bat, `CAP_Y = 380`)
- **Lines:** `L11` (`K`): *"What about you?"* -> `L12` (`G`): *"Got my torch and bat. Stay inside."*
- **Mood:** `th = lerp(-0.30, -0.10, p)`.
- **Set:** `const S = setSleepOutScreen(t, { push: 0 });`
- **Camera:** Medium-wide sleep-out framing: `cx = lerp(540, 565, ease(p))`, `cy = lerp(1165, 1150, ease(p))`, `s = lerp(1.04, 1.10, ease(p))`.
- **Action:**
  - `logSurface({ id: "floor", a: [0, 1790], b: [1080, 1790] })`.
  - Layering: `S.back` -> `S.mesh` -> `S.bedBack` -> Girl sitting in iron bed (`{ x: 355, y: 1790, k: 128, yaw: 28, on: "floor" }`, `earSmear: true`, `expr: exprOf({ state: "fear", look: 1 }, "L11", t, x)`, `A.stand` tucked behind quilt!) -> `S.quiltFront` + empty jar on stool (`drawJar(975, 1345, 0.72, { state: "closed" })`) -> Grandpa in right foreground!
  - Grandpa (`{ x: lerp(710, 815, ease(clamp((t - x.LINE.L12.at) / Math.max(0.4, x.dur * 0.45)))), y: 1790, k: 120, yaw: -46, on: "floor" }`, using `walkTo` for the final step right at `DOOR_CLOSE`, `hat: true`, `earSmear: false`, `expr: exprOf({ state: "calm", look: -1 }, "L12", t, x)`).
  - Grandpa holds ribbed metal torch in R hand (`reachTo` + `holdProp`, `drawTorch(..., { on: false, rot: 170 })`) and pale willow cricket bat in L hand (`reachTo` + `holdProp`, `drawCricketBat(..., { rot: -20 })`) — ZERO floating props!
- **Faces:** Girl (`sy ~ 1030`), Grandpa (`sy ~ 955`).

### S13 · Horror Silence Drop + Roof Scrape `L13` (`[I5]` Cicadas Cut Dead, `CAP_Y = 380`)
- **Line:** `L13` (`N`): *"Later that night, the cicadas cut dead."* + `2.3 s` dead silence drop -> roof scrape at `tScrape = x.CUES.ROOF_SCRAPE[0]`.
- **Mood:** `th = lerp(0.15, 0.72, ease(p))` (warmth drains into cold dread!).
- **Set:** `const S = setSleepOutScreen(t, { push: 0 });`
- **Camera:** Slow creeping push up toward the corrugated rafters & fly-screen:
  - `vib = t >= tScrape && t < tScrape + 0.75 ? Math.sin((t - tScrape) * 58) * 3.5 * (1 - (t - tScrape) / 0.75) : 0`
  - `cx = 540`, `cy = lerp(1040, 885, ease(p))`, `s = lerp(1.00, 1.08, ease(p))`, `dy = vib`.
- **Action:**
  - `logSurface({ id: "floor", a: [0, 1810], b: [1080, 1810] })`.
  - Girl tucked low in bed behind `S.quiltFront`: `{ x: 355, y: 1810, k: 128, yaw: 16, on: "floor" }`, `earSmear: true`, `expr: { state: "fear", look: 0, up: -0.75 }` (eyes darting straight UP toward the corrugated tin ceiling at `tScrape`!).
  - Empty yellow-lid jar on bedside stool (`drawJar(975, 1345, 0.72, { state: "closed" })`).
  - **At `t >= tScrape`:** 14 deterministic tiny rust & timber-dust flakes (`#9a5a3a`, `#c8b496`, `r = 2..4.5`) drift down from the corrugated ceiling rafters (`y = 215 -> 780`, seeded via `LK.hash`) onto the white mosquito net!
- **Faces:** Girl (`sy ~ 1065 -> 1225`).

### S14 · Face at the Screen `L14` (`[I6]` LOCKED KEY, `CAP_Y = 285`)
- **Line:** `L14` (`N`): *"Its flat nose crushed against the fly-screen mesh."*
- **Mood:** `th = lerp(0.75, 0.85, p)`.
- **Set:** `const pushAmt = lerp(0.28, 0.92, ease(p)); const S = setSleepOutScreen(t, { bulgeLeft: [344, 677], bulgeRight: [736, 677], bulgeNose: [540, 625], push: pushAmt });`
- **Camera:** Locked `key-I6` composition pushing slowly inward: `cx = 540`, `cy = lerp(960, 935, ease(p))`, `s = lerp(1.00, 1.09, ease(p))`.
- **Exact Layering (CRITICAL — body BEHIND mesh, 10 claws PIERCE IN FRONT!):**
  1. `S.back`
  2. `DB.drawScreenPush(540, 625, 1.14, { face: "sniff", part: "bodyBehind", t, seed: 53 })`
  3. `S.mesh` (warped grey wire grid bulging at nose + both forepaws!)
  4. `DB.drawScreenPush(540, 625, 1.14, { face: "sniff", part: "clawsThrough", t, seed: 53 })`
  5. `S.bedBack`
  6. Girl bolted upright in bed (`logSurface` at `1765`, `{ x: 365, y: 1765, k: 130, yaw: 18, on: "floor" }`, `earSmear: true`, `A.lookUp(x.dur)` with `expr: { state: "fear", look: 0.2, up: -0.8 }`)
  7. `S.quiltFront` + empty jar on stool (`drawJar(975, 1345, 0.72, { state: "closed" })`)
- **Faces:** Bear nose/face `toScr(540, 610, cx, cy, s)` (`sy ~ 610`, `r = 95 * s`, top `~505 > 370` -> clear of `CAP_Y = 285`!), Girl `toScr(365, 1185, cx, cy, s)`.

---

## 3. Slice `p3.mjs` — Shots `S15–S21` (Bulging Wire, Sniff Recoil, Warm Relief, Clouds, Trees Full, Exposed)

Shared module instances in `p3.mjs`: `const girl = makeGirl("girl"), grandpa = makeGrandpa("grandpa");`

### S15 · Claws Bulging the Mesh `L15` (`[I6]` Ten Claws Strain Wire, `CAP_Y = 285`)
- **Line:** `L15` (`N`): *"Ten claws pushed the wire till it bulged."*
- **Mood:** `th = lerp(0.84, 0.92, p)`.
- **Set:** `const pushAmt = lerp(0.88, 1.48, ease(p)); const S = setSleepOutScreen(t, { bulgeLeft: [344, 682], bulgeRight: [736, 682], bulgeNose: [540, 628], push: pushAmt });`
- **Camera:** Tight claustrophobic push onto the bulging fly-screen & piercing black claws:
  - `shud = t >= x.CUES.WIRE_BULGE[0] ? Math.sin(t * 62) * 2.4 : 0`
  - `cx = 540`, `cy = lerp(705, 675, ease(p))`, `s = lerp(1.36, 1.52, ease(p))`, `dx = shud`.
- **Layering:** Same 7-layer stack as `S14` (`S.back` -> `bodyBehind` -> `S.mesh` -> `clawsThrough` -> `S.bedBack` -> Girl's trembling head/plait at bottom of frame -> `S.quiltFront`).
  - `DB.drawScreenPush(540, 628 + Math.sin(t * 5) * 3, 1.16, { face: p > 0.65 ? "snarl" : "sniff", part: ..., t, seed: 53 })`.
- **Faces:** Bear face `toScr(540, 615, cx, cy, s)` (`sy ~ 835`, well below `CAP_Y = 285`!). Only register Girl face if inside frame (`sy < 1850`).

### S16 · Sniff & Recoil `L16` (`[I6]` 1.4 s Raw Sniff -> Violent Recoil, `CAP_Y = 285`)
- **Line:** `1.40 s` raw wet sniff beat BEFORE `L16` (`N`): *"It inhaled once—and recoiled from the smell."*
- **Mood:** `th = lerp(0.90, 0.25, ease(clamp((t - tRec) / 1.2)))` where `tRec = x.CUES.SNIFF_RECOIL[1]` (`t0 + 1.28 s`).
- **Camera:** Tight on bear face then pulling slightly back as it recoils: `cx = 540`, `cy = lerp(655, 765, ease(clamp((t - tRec) / 1.1)))`, `s = lerp(1.34, 1.12, ease(clamp((t - tRec) / 1.1)))`.
- **Action:**
  - **Phase 1 (`t < tRec`):** Bear stays pressed tight (`y = 625`, `push = 1.38 + Math.sin(u * 6) * 0.08`, `face: "sniff"`), inhaling deeply through the wire!
  - **Phase 2 (`t >= tRec`):** Instant `face: "snarl"` recoil! Bear yanks back and vanishes straight UP over the corrugated roof eave: `bearY = lerp(625, 110, ease(clamp((t - tRec) / 0.85)))`, `push = lerp(1.38, 0.0, ease(clamp((t - tRec) / 0.35)))` (wire springs flat with dampened ripple!), `scale = lerp(1.16, 0.92, ease(clamp((t - tRec) / 0.85)))`.
  - Girl sits below in bed (`{ x: 365, y: 1765, k: 130, yaw: 18, on: "floor" }`, `earSmear: true`, `expr: { state: "fear", up: -0.6 }`).
- **Faces:** Register Bear face only while `bearY > 360` (`sy > 480`, clear of `CAP_Y = 285`); Girl face when inside frame.

### S17 · Breathless Realization `L17` (`[I6]` Touches Her Smeared Ear, `CAP_Y = 380`)
- **Line:** `L17` (`N`): *"She touched her ear—that awful paste had just saved her life."*
- **Mood:** `th = lerp(0.15, -0.22, ease(p))` (warm oil-lamp relief!).
- **Set:** `const S = setSleepOutScreen(t, { push: 0 });` (empty moonlit fly-screen behind her!).
- **Camera:** Warm intimate close-up on Girl in bed: `cx = lerp(415, 405, ease(p))`, `cy = lerp(1240, 1210, ease(p))`, `s = lerp(1.34, 1.44, ease(p))`.
- **Action:**
  - `logSurface({ id: "floor", a: [0, 1765], b: [1080, 1765] })`.
  - Girl in bed behind `S.quiltFront`: `{ x: 375, y: 1765, k: 132, yaw: 42, on: "floor" }`, `earSmear: true`, running `A.earCup(x.dur, { yaw: 42 })` (hand rising tenderly behind her smeared ear!) with stunned relieved expression (`expr: { state: "calm", look: 0.2, up: -0.1 }`).
  - Empty yellow-lid jar visible on stool (`drawJar(975, 1345, 0.72, { state: "closed" })`).
- **Faces:** Girl `toScr(375, 1175, cx, cy, s)` (`sy ~ 905`, well below `CAP_Y = 380`).

### S18 · Fragile Warmth Relief `L18` (`[I7]` Grandpa Sits Watch on Veranda, `CAP_Y = 380`)
- **Line:** `L18` (`N`): *"Outside, Grandpa sat watch—for one quiet second, she felt safe."* (+ `0.55 s` warm relief hold!)
- **Mood:** `th = -0.30` (warmest acoustic-guitar human safety before the turn!).
- **Set:** `const S = setYardWide(t);`
- **Camera:** Pushed warmly onto the open timber veranda bay & Girl's fly-screen window: `cx = lerp(675, 655, ease(p))`, `cy = lerp(1285, 1275, ease(p))`, `s = lerp(1.70, 1.62, ease(p))`.
- **Action:**
  - `logSurface({ id: "floor", a: [0, 1458], b: [1080, 1458] })`.
  - **Grandpa seated on wooden veranda chair/stool at `S.chairSpot = [600, 1458]`:**
    - Draw wooden folding stool behind him (centered at `(618, 1368)`, scaled `0.48` matching `k = 50`).
    - Pose from `sitToStand(0, { dir: "up" }, grandpa.def.prop)` at `{ x: 605, y: 1458, k: 50, yaw: -34, on: "floor" }`, `hat: true`, `earSmear: false`, `expr: { state: "calm", look: 0 }`.
    - Right hand holds ribbed metal torch (`reachTo` + `holdProp`, `drawTorch(..., { on: true, beamLen: 260, beamSpread: 95 })`); Left hand holds cricket bat across lap (`reachTo` + `holdProp`, `drawCricketBat`).
    - At `p = 0.45..0.85`, Grandpa gently turns head toward Girl's window (`head.turn = lerp(0, 22, Math.sin(clamp((p - 0.45) / 0.4) * Math.PI))`, slight reassuring `head.nod = 6`)!
  - **Girl peering from behind right fly-screen bay:** `{ x: 845, y: 1440, k: 48, yaw: -48, on: "floor" }` (`earSmear: true`, `expr: { state: "calm", look: -1 }`), drawn BEFORE `S.porchFront` so she sits cleanly waist-up behind the fly-screen mesh!
  - Layering: `S.back` -> Girl + Grandpa + stool + held torch & bat -> `S.porchFront` -> `S.frontOnly`.
- **Faces:** Grandpa `toScr(605, 1265, cx, cy, s)` (`sy ~ 940`), Girl `toScr(845, 1225, cx, cy, s)` (`sy ~ 875`).

### S19 · Clouds Part Over White Trees `L19` (`[I8]` Chilling Moonlight Shift, `CAP_Y = 380`)
- **Line:** `L19` (`N`): *"Then clouds parted, and moonlight lit the tall white trees."*
- **Mood:** `th = lerp(0.25, 0.65, ease(p))` (warmth snaps cold!).
- **Set:** `const S = setYardWide(t);`
- **Camera:** High upward framing on the moon `(895, 175)` and towering white ghost-gum branches: `cx = lerp(585, 535, ease(p))`, `cy = lerp(495, 560, ease(p))`, `s = lerp(1.26, 1.10, ease(p))`.
- **Action:**
  - Overlay two dark indigo night cloud bands (`#1b1740`, `opacity: 0.88`) sliding outward left (`dx = lerp(0, -420, ease(p))`) and right (`dx = lerp(0, 390, ease(p))`) off the moon disc `(895, 175)`!
  - As clouds clear, flood the tall white trunks with increasing cold silver moonlight (`air({ x: 895, y: 175, r: 580, col: LK.E.moonHalo, a: lerp(0.08, 0.36, ease(p)) })`).
  - Subtle foreshadowing: in the last `0.45 s` (`p > 0.78`), ONE single pair of cold pinpoint eyes flickers dimly on in the upper crown: `DB.eyeGlints(385, 125, 0.9, { blink: lerp(0.95, 0.1, (p - 0.78) / 0.22), t })`.
- **Faces:** No character face in frame.

### S20 · The Trees Are Full `L20` (`[I9]` LOCKED KEY, `CAP_Y = 490`)
- **Line:** `L20` (`N`): *"Two cold eyes glinted in one crown. Then every tree."*
- **Mood:** `th = lerp(0.68, 0.82, p)`.
- **Set:** `const S = setYardWide(t);`
- **Camera:** Slow monumental pull-back revealing the full encirclement: `cx = 540`, `cy = 960`, `s = lerp(1.06, 1.00, ease(p))`.
- **Layering & Action:**
  1. `S.back`
  2. Grandpa seated watch at `S.chairSpot [600, 1458]` (`k = 50, hat: true`, torch sweeping yard) + Girl peering behind `S.girlWindow [845, 1268]` (`k = 48`) — same exact placement as `S18`!
  3. `S.porchFront`
  4. **Sequential Eye-Glint Cascade across `S.eyeGlints` (8 pairs):**
     - Pair 0 `[385, 125]` opens at `u = 0.15 s` (`blink: 0.95 -> 0`).
     - Pair 1 `[480, 100]` opens at `u = 0.55 s`.
     - Pairs 2..7 (`[965, 365]`, `[188, 505]`, `[895, 495]`, `[645, 795]`, `[940, 945]`, `[195, 818]`) cascade open rapidly from `x.word("L20", "every") - 0.3` across `0.9 s`!
  5. **Three Huge Hanging Drop Bears on `S.branches` (emerging from shadow as moonlight hits):**
     - `DB.drawHang(535, 196, 0.36, { face: "dark", sil: "#1a2234", armSpread: 0.85, reachY: 18, t, seed: 101 })` (head at `y ~ 337`, cleanly ABOVE `CAP_Y = 490` box `405..575`!)
     - `DB.drawHang(242, 622, 0.32, { face: "dark", sil: "#1a2234", armSpread: 0.82, reachY: 14, t, seed: 102 })` (head at `y ~ 747`, cleanly BELOW `CAP_Y = 490`!)
     - `DB.drawHang(920, 545, 0.32, { face: "dark", sil: "#1a2234", armSpread: 0.82, reachY: 14, t, seed: 103 })` (head at `y ~ 670`, cleanly BELOW `CAP_Y = 490`!)
  6. `S.frontOnly`
- **Faces:** Register upper bear `toScr(535, 337, cx, cy, s)` with `r = 38 * s` (`bottom = 375 < 405`), lower bears (`r = 34 * s`), Grandpa (`r = 32 * s`), Girl (`r = 30 * s`).

### S21 · Grandpa Exposed `L21` (`[I9b]` Bare Neck Unnoticed, `CAP_Y = 380`)
- **Line:** `L21` (`N`): *"It wasn't alone—and Grandpa's ears were bare."*
- **Mood:** `th = lerp(0.72, 0.82, p)`.
- **Set:** `const S = setYardWide(t);`
- **Camera:** Tight uneasy push straight onto Grandpa on the veranda, framing his exposed bare ear behind his hat brim: `cx = lerp(608, 600, ease(p))`, `cy = lerp(1285, 1265, ease(p))`, `s = lerp(2.15, 2.48, ease(p))`.
- **Action:**
  - Same seated Grandpa at `S.chairSpot [600, 1458]` (`k = 50, yaw = -52, on: "floor"`, `hat: true`, `earSmear: false`, `logSurface` at `1458`), sweeping his blazing torch beam slowly left-to-right across the dark front grass (`rot = 180 + Math.sin(t * 2.2) * 14`), totally focused on the yard while his clean pale skin behind his ear catches the warm porch lamp light!
  - Faint ominous shadow creeping along the veranda rafters directly behind his chair (`opacity: lerp(0.0, 0.42, ease(p))`).
- **Faces:** Grandpa `toScr(605, 1265, cx, cy, s)` (`sy ~ 915`, well below `CAP_Y = 380`).

---

## 4. Slice `p4.mjs` — Shots `S22–S28` (Silent Ambush, Sacrifice, Silence Sniff, Eye Lift & Highpoint Ending)

Shared module instances in `p4.mjs`: `const girl = makeGirl("girl"), grandpa = makeGrandpa("grandpa");`

### S22 · Silent Overhang Ambush `L22–L23` (`[I9b]` Three Leaves -> Thud -> "Grandpa!", `CAP_Y = 380`)
- **Lines:** `L22` (`N`): *"Three dry leaves brushed his hat from above."* + `1.70 s` ambush action beat + `L23` (`K`): *"Grandpa!"*
- **Mood:** `th = lerp(0.75, 0.92, p)`.
- **Set:** `const S = setVerandaClimax(t);`
- **Cue Sync:** `tLeaves = x.CUES.LEAVES_BRUSH[0]`, `tThud = x.CUES.AMBUSH_THUD[0]`, `tBat = x.CUES.BAT_CLATTER[0]`.
- **Camera:** Veranda boards & cream weatherboard wall, with brutal impact jolt at `tThud`:
  - `jolt = t >= tThud && t < tThud + 0.34 ? Math.sin((t - tThud) * 68) * 22 * (1 - (t - tThud) / 0.34) : 0`
  - `cx = lerp(520, 540, ease(p))`, `cy = lerp(1140, 1210, ease(p))`, `s = lerp(1.12, 1.06, ease(p))`, `dx = jolt`, `dy = jolt * 0.7`.
- **Action (2 crisp phases):**
  - **Phase 1 (`t < tThud`):**
    - `logSurface({ id: "floor", a: [0, 1560], b: [1080, 1560] })`.
    - Grandpa stands/sits facing right on the veranda (`{ x: 525, y: 1560, k: 112, yaw: 48, on: "floor" }`, `hat: true`, `earSmear: false`, holding lit metal torch in R & cricket bat in L via `reachTo` + `holdProp`).
    - Behind him across the cream weatherboard wall (`x = 20..240, y = 260..920`), a massive inverted predator shadow spreads silently downward (`<g opacity="${lerp(0.18, 0.52, ease(clamp(u / (tThud - x.t0))))}">${DB.drawHang(225, 195, 0.98, { face: "dark", sil: "#181224", armSpread: 1.05, reachY: lerp(20, 155, ease(clamp(u / (tThud - x.t0)))), t })}</g>`).
    - **Three dry sickle eucalyptus leaves** (`#8ca47c`, ink `#15111c`) drift straight down from eave (`y = 240 -> 1080`) right onto Grandpa's bush hat brim (`x = 495, 530, 560`) at `tLeaves`, triggering Grandpa to start looking upward (`head.nod = -16`, `expr: { state: "fear", up: -0.7 }`) just before impact!
  - **Phase 2 (`t >= tThud`):**
    - Instant drop impact! Grandpa collapses unconscious onto the diagonal floorboards: `drawGrandpaSupine(515, 1465, 102, { rot: -22, flip: true, earSmear: false })` (ZERO blood, ZERO wounds!).
    - Flying/skidding props settled cleanly on floorboards:
      - Bush hat arcs from `(520, 960)` to `(245, 1495)` over `0.40 s` (`drawBushHat(...)`).
      - Cricket bat clatters across floorboards from `(560, 1420)` to `(295, 1665, rot: -16)` starting at `tBat` (`drawCricketBat`).
      - Metal torch rolls sideways from `(620, 1460)` to `(925, 1650, rot: 10)` casting a long harsh golden beam (`beamLen: 640, beamSpread: 210`) left across Grandpa's body (`drawTorch`).
    - Drop Bear lands in crouched silhouette towering above Grandpa (`DB.drawCrouchOver(475, 1495, 1.02, { gaze: "down", headTurn: 0, face: "snarl", t })`).
    - Left recessed window (`x = 12..80, y = 260..640`) glows warm gold as Girl's silhouette slams her hands to the sill screaming `L23` (*"Grandpa!"*).
- **Faces:** Phase 1 Grandpa `toScr(525, 1560 - 5.1 * 112, cx, cy, s)` (`sy ~ 795`); Phase 2 Bear head `toScr(475, 1225, cx, cy, s)` (`sy ~ 980`).

### S23 · Climax — Sideways Torchlight `L24` (`[I10]` Ten Claws Beside His Head, `CAP_Y = 380`)
- **Line:** `L24` (`N`): *"She burst out—ten claws gripped the boards beside his head."*
- **Mood:** `th = 0.88`.
- **Set:** `const S = setVerandaClimax(t);`
- **Camera:** Dramatic low wide veranda framing: `cx = lerp(520, 555, ease(p))`, `cy = lerp(1195, 1215, ease(p))`, `s = lerp(1.04, 1.09, ease(p))`.
- **Action:**
  - `logSurface({ id: "floor", a: [0, 1655], b: [1080, 1655] })`.
  - **Floorboard Props (consistent across `S23–S27`):**
    - Fallen bush hat at `(245, 1495)`, cricket bat at `(295, 1665, rot: -16)`.
    - Fallen lit metal torch at `(925, 1650, rot: 10, scale: 0.96, on: true, beamLen: 660, beamSpread: 220)` casting harsh sideways golden beam left across Grandpa & Bear!
  - **Grandpa Supine:** `drawGrandpaSupine(515, 1465, 102, { rot: -22, flip: true, earSmear: false })` (eyes shut, ZERO blood, ZERO wound!).
  - **Drop Bear Crouched Over Him:** `DB.drawCrouchOver(475, 1495, 1.02, { gaze: "down", headTurn: 0, face: "snarl", t, seed: 73 })` — all 10 hooked claws gripping ONLY the timber boards on each side of Grandpa's head!
  - **Girl Bursts Out Barefoot:** Runs in swiftly from veranda doorway on right-rear (`walkTo` / `A.run` moving `x = 960 -> 815`, `y = 1655, k = 112, yaw = -68, on: "floor"`, `earSmear: true`, `expr: { state: "fear", look: -1 }`), clutching closed yellow-lid jar in R hand via `reachTo` + `holdProp` (`drawJar(..., { state: "closed" })`).
- **Faces:** Bear head (`sy ~ 980`), Girl head (`sy ~ 910`), Grandpa supine head (`sy ~ 1215`).

### S24 · Dry Glass `L25` (`[I10]` Yellow Lid Off -> Empty Jar Rolls, `CAP_Y = 380`)
- **Line:** `L25` (`N`): *"She tore off the yellow lid and scraped dry glass."*
- **Mood:** `th = 0.86`.
- **Set:** `const S = setVerandaClimax(t);`
- **Cue Sync:** `tRoll = x.CUES.JAR_ROLL[0]`.
- **Camera:** Tight on Girl kneeling beside Grandpa & the empty jar: `cx = lerp(685, 705, ease(p))`, `cy = lerp(1365, 1385, ease(p))`, `s = lerp(1.36, 1.48, ease(p))`.
- **Action:**
  - `logSurface({ id: "floor", a: [0, 1655], b: [1080, 1655] })`.
  - Grandpa supine at `(515, 1465, 102, { rot: -22, flip: true, earSmear: false })`; Drop Bear lowering head menacingly closer (`DB.drawCrouchOver(475, 1495, 1.02, { gaze: "down", headTurn: 0, face: "sniff", t, seed: 73 })`); fallen torch at `(925, 1650)` casting golden beam.
  - Girl kneels on floorboards (`actor(girl, { dir: -1 })`, `A.kneel()` settled onto one knee at `{ x: 815, y: 1655, k = 114, yaw = -68, on: "floor" }`, `earSmear: true`, `expr: { state: "fear", look: -1 }`):
    - **`t < tRoll`:** Both hands jam into the open jar (`reachTo` holding `drawJar(px, py, 0.72, { state: "tippedEmpty" })` upright-tilted with lid popped off) — despair as fingers hit dry glass!
    - **`t >= tRoll`:** Empty brown jar tips and rolls smoothly across the lit boards from `(760, 1575)` to locked `S.jarSpot = [810, 1595]` (`drawJar(lerp(760, 810, ease(clamp((t - tRoll) / 0.55))), lerp(1575, 1595, ease(clamp((t - tRoll) / 0.55))), 0.82, { state: "tippedEmpty" })`)!
- **Faces:** Girl (`sy ~ 795`), Bear head (`sy ~ 765`), Grandpa supine (`sy ~ 1105`).

### S25 · Comment Magnet #2 `L26` (`[I10]` The Impossible Sacrifice, `CAP_Y = 380`)
- **Line:** `L26` (`N`): *"So she wiped the paste off her own ears and smeared it behind his."*
- **Mood:** `th = lerp(0.84, 0.52, Math.sin(p * Math.PI))` (brief heartbreaking solo-cello glow breaking through terror!).
- **Set:** `const S = setVerandaClimax(t);`
- **Camera:** Tight emotional push onto Girl & unconscious Grandpa beneath the bear's massive snout: `cx = lerp(675, 635, ease(p))`, `cy = lerp(1345, 1330, ease(p))`, `s = lerp(1.42, 1.54, ease(p))`.
- **Action (exact causal swap of `earSmear`!):**
  - `logSurface({ id: "floor", a: [0, 1655], b: [1080, 1655] })`.
  - Tipped empty jar rests at `S.jarSpot = [810, 1595]` (`state: "tippedEmpty"`), fallen torch at `(925, 1650)`.
  - `tSwap = x.word("L26", "smeared")` (fallback `x.t0 + x.dur * 0.54`).
  - **First half (`t < tSwap`):** Girl kneeling at `{ x: 810, y: 1655, k: 114, yaw: -68, on: "floor" }` drags her near hand hard behind **her own ear** (`A.earCup` / `reachTo` behind ear), wiping off the dark black paste — her `earSmear` flips `true -> false` right at `tSwap - 0.10`! Tear streaks glisten on her freckled cheek (`expr: { state: "stern", look: -1 }`, determined courage!).
  - **Second half (`t >= tSwap`):** Girl leans bravely straight under the Drop Bear's towering snout (`reachTo` R hand extending to Grandpa's ear `(605, 1425)`), smearing the bitter black paste behind unconscious Grandpa's ear! Grandpa's `earSmear` flips `false -> true` right at `tSwap + 0.25`!
  - Drop Bear looms over them (`DB.drawCrouchOver(475, 1495, 1.02, { gaze: "down", headTurn: 0, face: "sniff", t, seed: 73 })`).
- **Faces:** Girl (`sy ~ 780`), Bear head (`sy ~ 795`), Grandpa (`sy ~ 1125`).

### S26 · Horror Silence Drop `L27` (`[I10]` 1.4 s Dead Silence + Sniff -> Pull Back, `CAP_Y = 380`)
- **Line:** `1.40 s` dead silence + heavy sniff (`tSniff = x.CUES.CLIMAX_SNIFF[0]`) BEFORE `L27` (`N`): *"The bear caught the scent—and pulled back."*
- **Mood:** `th = lerp(0.86, 0.72, ease(clamp((t - x.LINE.L27.at) / 1.0)))`.
- **Set:** `const S = setVerandaClimax(t);`
- **Camera:** Tight breathless framing on Drop Bear's shield nose & Grandpa's smeared ear: `cx = lerp(525, 515, ease(p))`, `cy = lerp(1285, 1265, ease(p))`, `s = lerp(1.54, 1.44, ease(clamp((t - x.LINE.L27.at) / 1.1)))`.
- **Action:**
  - `logSurface({ id: "floor", a: [0, 1655], b: [1080, 1655] })`.
  - Grandpa supine (`earSmear: true`, clearly visible dark smear behind his ear in torchlight!), Girl kneeling breathless at `{ x: 825, y: 1655, k: 114, yaw: -68, on: "floor" }` (`earSmear: false`, `expr: { state: "fear", look: -1 }`), empty jar at `[810, 1595]`, torch at `(925, 1650)`.
  - **Phase 1 (`t < x.LINE.L27.at`):** Bear pressed down sniffing Grandpa's smeared ear: `DB.drawCrouchOver(475, 1495, 1.02, { gaze: "down", headTurn: 0, face: "sniff", t, seed: 73 })` (subtle nostril flare at `tSniff`).
  - **Phase 2 (`t >= x.LINE.L27.at`):** Bear catches the bitter scent and pulls backward off Grandpa, freezing completely still: `bx = lerp(475, 445, ease(p2))`, `headTurn = lerp(0, 0.16, ease(p2))`, `face: "calm"`.
- **Faces:** Bear head (`sy ~ 850`), Girl (`sy ~ 795`), Grandpa (`sy ~ 1215`).

### S27 · The Eye Lift `L28` (`[I10]` LOCKED KEY `key-I10.png`, `CAP_Y = 380`)
- **Line:** `L28` (`N`): *"Then its black eyes lifted straight to her bare neck."*
- **Mood:** `th = lerp(0.85, 0.94, ease(p))`.
- **Set:** `const S = setVerandaClimax(t);`
- **Camera:** Exact `key-I10.png` wide-medium composition pushing coldly inward: `cx = lerp(540, 575, ease(p))`, `cy = lerp(1195, 1180, ease(p))`, `s = lerp(1.04, 1.14, ease(p))`.
- **Action:**
  - `logSurface({ id: "floor", a: [0, 1655], b: [1080, 1655] })`.
  - Tipped empty yellow-lid jar on boards at `S.jarSpot = [810, 1595]` (`scale: 0.85, state: "tippedEmpty"`), fallen hat `(245, 1495)`, cricket bat `(295, 1665)`, fallen lit torch `(925, 1650, rot: 10, beamLen: 660)` illuminating the Girl!
  - Unconscious Grandpa supine at `(515, 1465, 102, { rot: -22, flip: true, earSmear: true })`.
  - Girl frozen kneeling at `{ x: 825, y: 1655, k: 114, yaw: -68, on: "floor" }` (`earSmear: false` — pale clean neck glowing in the sideways torch beam!, `expr: { state: "fear", look: -1 }`).
  - **The Chilling Turn:** Smoothly across `L28` (`turnP = ease(clamp(u / Math.max(0.8, x.dur * 0.82)))`):
    `DB.drawCrouchOver(455, 1495, 1.04, { gaze: "girl", headTurn: lerp(0.16, 1.0, turnP), face: turnP > 0.72 ? "snarl" : "calm", lookX: lerp(0.15, 0.98, turnP), lookY: lerp(0.45, 0.22, turnP), t, seed: 73 })` — its heavy grey head turns slowly until those glossy all-black eyes lock dead onto HER bare neck!
- **Faces:** Bear head (`sy ~ 940`), Girl (`sy ~ 920`), Grandpa (`sy ~ 1255`).

### S28 · Highpoint Ending (`[I10]` `2.60 s` Eye-Lock & Snap -> `0.40 s` Hard Cut to Black, No Voice)
- **Line:** None (pure horror climax + `FINAL_STING` / `BRANCH_CREAK` / `CLAW_CLICK` at `u = 2.48 s`; `board.mjs` hard-cuts to pure `#000` black at `BLACK_AT = t0 + 2.60 s`!).
- **Mood:** `th = 0.96`.
- **Two-Beat Climax Cut inside `u = 0.00..2.60 s`:**
  - **Beat A (`u < 1.15 s`):** Extreme tight close-up on the Girl's wide terrified almond eyes & completely bare pale ear lit gold by the sideways torchlight (`setVerandaClimax`, `cx = 815`, `cy = lerp(1245, 1230, ease(u / 1.15))`, `s = lerp(2.28, 2.52, ease(u / 1.15))`).
    - `logSurface({ id: "floor", a: [0, 1655], b: [1080, 1655] })`.
    - Girl kneeling at `{ x: 825, y: 1655, k: 114, yaw: -68, on: "floor" }`, `earSmear: false`, `expr: { state: "scream", look: -1 }` (mouth parting in silent shock, trembling micro-breath).
    - Register Girl face via `toScr(825, 1235, cx, cy, s)`.
  - **Beat B (`1.15 s <= u < 2.60 s`):** Whip-cut extreme tight close-up straight into the Drop Bear's glossy all-black eyes & parting jaws!
    - Dark moonlit veranda vignette backdrop (`#0d0a1a` + subtle sideways golden rim glow `air({ x: 920, y: 1180, r: 620, col: LK.E.torchBeam, a: 0.24 })`).
    - `pB = clamp((u - 1.15) / 1.45)`.
    - `DB.drawHead(540, lerp(975, 925, ease(pB)), lerp(2.45, 2.95, ease(pB)), { face: u > 1.78 ? "snarl" : "calm", inverted: false, rot: Math.sin(u * 28) * (u > 2.25 ? 2.5 : 0.4), lookX: 0, lookY: 0.06, t, seed: 99 })`!
    - **Tiny pale Girl silhouette reflection glint** inside both glossy all-black eyes (`#d8ecff` pinpoint + tiny vertical lemon glint `#f3e9b8` scaling slightly as bear lunges!).
    - **At `u = 2.10..2.60 s` (final `0.50 s` lunge right into `FINAL_STING` at `2.48 s`):** Two huge dark silhouette foreground hooked claws sweep upward from bottom corners (`y = 1980 -> 1480`) flexing wide toward camera right on the branch snap + claw click -> **HARD CUT TO BLACK at `BLACK_AT`**!
    - Register Bear face `(540, 950, 140)`.

---

## 5. Quick Verification Checklist for Every `ve-scene-builder`

1. `node tools/svg2d/slicecheck.mjs storyboards/series/legend/drop-bear/board.mjs --slice storyboards/series/legend/drop-bear/p<N>.mjs` -> **0 REAL, 0 untriaged LIMB, 0 HEAD errors**.
2. `node tools/svg2d/framecheck.mjs storyboards/series/legend/drop-bear/board.mjs` -> **0 FAIL, 0 WARN -> PASS**.
3. Confirm **zero** text/labels on the jar or anywhere in the frame, **zero** blood/wounds on Grandpa, **zero** floating props, **zero** frozen shots, and **100%** deterministic rendering.
