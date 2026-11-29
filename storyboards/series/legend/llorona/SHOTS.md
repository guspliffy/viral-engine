# La Llorona, "the baby monitor": shot list v4 (re-cut, 29 Nov 2026)

For the builder: code this list as written. Every picture, camera, pose, onset and caption place is decided here;
if a value does not read on a phone, change the number, never the idea, and say so in the delivery.
v1 (the first story order) is kept as `SHOTS-v1.md`; its framings are reused here by sheet panel number.

**Why v4.** Producer on rough draft 1: "quite good until second 10, but then the story gets a bit boring" and "there are
no rehooks and further curiosity gaps... I don't feel the tension". So: the setup is fast (window open at
31.36 s, crackle at 35.86 s); a foreshadow line after Mom's rules (L34); "It wasn't." (L35) snaps
the relief; María's story plays WHILE the crying is live, every memory shot followed by a 0.8-1.2 s cut back to the
present; a new present beat during the story (on the NV screen the curtain stirs and the first wet print appears at
the window, unnoticed by me, at 57.78 s); the NV head turn is now its own line (L36, close-up 1); "Then it
stopped." (L37) drops all sound for 0.5 s. From the crackle on, every shot carries a present-danger cue (sound bars
pulsing, curtain moving, prints spreading, water creeping; memory shots carry it in sound: the sob stays under the
violin) and the camera never pulls back: every move is a push-in or a follow.

- **Speed**: all times here are at 1x. The final export is sped up 1.12x after the mix (picture and sound together,
  pitch kept): final second = t / 1.12. Long cut 130.07 s -> 116.13 s at 1.12x.
- **Design**: `tools/svg2d/lib/legend-llorona.mjs` (LL, API in its header) + `tools/svg2d/lib/legend.mjs` (L). Sheet code
  to copy from: `tools/svg2d/scenes/llorona-sheet.mjs` ("sheet N" = panel N). Looks: design-sheet-v2.jpg, fixes-v2b.jpg
  (door water + dawn), frame0-v2.jpg in videos/folklore-legend/llorona/design/. New in the lib for v4: `nvScreen` takes
  `open / wet / blow / puddle / prints` overrides in any state (`{ state: "empty", blow: 0.25, prints: 1 / 6 }` = the
  curtain stirs, the first print at the window; 6 prints, so prints k/6 shows k of them) Everything else new in the lib (Sol round 1 fixes:
  wide fixed feed, `hand` state, `wade`, `localOf`, `me({ rosary })`, cradle, gait, curtain, print decal, threshold
  leak) is listed in the lib header and in the "Sol round 1" table at the end; [R n] in a row = SOL-R1.md item n.
- **Lines**: `lines.json` here (copy of out/legend-llorona/lines-v4.json). Story order = order in that file. Takes:
  out/legend-llorona/vo/<id>.wav + <id>.words.json (word times from the take start). New takes: L03, L12, L16, L34, L35,
  L36, L37, L22 (the v3-era L03 / L12 / L16 / L22 are in vo-v3old/, not used). Dropped: L04, L06, L07, L11, L13.
- **Music + sound**: `SOL-MUSIC.md` here (Sol's direction, verbatim). The last column gives each cue at its new second;
  "Cue shifts" at the end says how Sol's plan moved.
- **Rules**: 1080x1920, 30 fps. Deterministic: every value is a pure function of t (no Math.random, no clock). No
  lettering anywhere. Her face is NEVER shown (hair over it in every state, the NV close too). Every shot has a camera
  move AND a named motion onset; no shot runs over ~4 s without a new motion. Walking = `walk`/`run` = metres
  travelled, the same distance X/Z moves (no foot slide).
- **Captions**: word by word, house style (as tiger-door: 74 px, upper third), one band 170 px tall centred at "cap y";
  never over a face, over her, or over the NV picture of her. Every line is captioned, L33 too ("Ay... mis hijos...",
  italic). On a cut-back with "-" the caption of the running line continues at the band of the shot it started in.
- **Every frame**: `L.resetIds(); LL.resetIds(); LL.mood(m);` then `LL.defs()`, layers (set back, cast, set front),
  `LL.grade()` (not on NVFULL), `LL.vignette()`, exactly like the sheet's `svg()`.

Notation: `t` = video seconds (1x). `e(a, b)` = smoothstep of clamp((t - a) / (b - a)); `e(shot)` = over the whole
shot. `lin(a, b)` = clamp((t - a) / (b - a)). "A -> B" on a value = lerp(A, B, e(shot)) unless an onset is named.
Cameras are `{ x, y, z, h0, f }` (f defaults to 1300). S = in the SHORT cut. "(memory)" = a memory / legend shot.

Shared framings:
- **UNIT** (sheet 0): `LL.livingTV(LIVTV.cam.pov, t, { tree: 1, hall: 1 })`, black rect at 0.45, the six bokeh circles,
  then `LL.parentUnit(552, 830, k, { screen, on: 1, bars, rot, glow: 1, dim: 1 })`. Mood night. Push = k. The caption
  band must end above the screen top (830 - 6.035 k), so k <= 96.
- **NVFULL**: background `#050806`, then the NV picture alone, full width: `box(540 - 540 s, 960 - 724 s, 1080 s,
  1448 s, LL.nvScreen(t, o), LL.NV_W, LL.NV_H)` (the sheet's `box()`); push = s. No grade. Caption in the black bar
  above the picture (cap y 150; s <= 1.06 while a caption shows; on cut-backs the push may continue from the last
  NVFULL shot's s, never back).
- **FACE** (sheet 10/17, v4 [R20]): mood night, cam `{ x: -0.12, y: 1.22, z, h0: 760 }` (x -0.12 centres my face on both
  eyes; check me.face.x ~ 540), `LL.living(c, t, { tree: 0.55, rain: 1, monitor: 0, monitorOnArm: 0 })`, black rect 0.4,
  `LL.me(c, { ...LV.me, dir: 1, sit: 1, look: 0.2, lookY: 0.7, glow: { x: 9, y: -140, r: 26, a: 0.7 }, hands: { near:
  [20, -70], far: [30, -68] }, ... })` (a soft green bounce, NO under-light: the lib's under-shadow is now soft, but leave it
  off), front, then the unit's back ATTACHED to my near hand: `LL.unitBack(m.hand.x, m.hand.y - 10, 18, { on, power: 1,
  rot: -16 })` (k 18, not 25: one forearm, one grip). Each FACE shot starts at least as close as the last one ended.
- **Characters' hands on other characters' points**: `LL.localOf(c, charState, screenPoint)` returns the local cm target
  (used for Mom's hands on `me().rosaryGrip`, Mom's palm on `nursery().kidHead`, María's hand on the boy's hand).

## Key times (1x / at 1.12x)

| Beat | 1x | 1.12x |
|---|---|---|
| hook ends ("already in the room") | 10.11 | 9.03 |
| window opens ("opened") | 31.36 | 28.00 |
| crackle (static burst / "crackled") | 34.15 / 35.86 | 30.49 / 32.02 |
| "It wasn't." -> the curtain stirs on the screen | 42.63 | 38.07 |
| first wet print at the window (unnoticed) | 57.78 | 51.59 |
| the screen: prints lead to the crib (L18) | 72.23 - 78.18 | 64.49 - 69.80 |
| close-up 1 (head turn, glint) | 84.09 - 87.12 | 75.08 - 77.78 |
| "Then it stopped." silence | 92.45 | 82.54 |
| close-up 2 (her hand) | 108.95 | 97.28 |
| hard cut | 130.07 | 116.13 |

## Line timing (long cut, 1x)

Start = first sound of the take on the video timeline (gap 0.30-0.45 s after the previous take's last sound, longer
where a picture beat holds: before L14 the time jump, before L16 / L09 / L10 / L32 / L17 the cut-backs, before L22 the
silence). End = last sound.

| Line | Who | Start | End | Text |
|---|---|---|---|---|
| L01 (S) | N | 0.30 | 3.55 | If your baby monitor picks up crying far away... run. |
| L02 (S) | N | 3.90 | 10.11 | In Mexico, they call her La Llorona. When she sounds far away... she's already in the room. |
| L03 | N | 10.46 | 15.96 | Last Christmas, Mom left me alone with my baby brother for the first time. At the door, she said: |
| L05 (S) | M | 16.26 | 20.52 | Lock the back window. Keep Grandma's rosary on his crib. So she knows he's ours. |
| L34 (S) | N | 20.82 | 24.03 | I broke one of those rules. That's all it took. |
| L12 (S) | N | 24.33 | 33.45 | But that night it poured. The wash behind our house turned into a river. And the heater was way too hot. So I opened his window. Just a crack. |
| L14 (S) | N | 34.35 | 39.48 | At midnight, the monitor crackled. A woman. Crying. Far away. |
| L33 | L | 39.83 | 41.04 | Ay... mis hijos... |
| L15 (S) | N | 41.39 | 42.33 | Just a neighbor's TV. |
| L35 (S) | N | 42.63 | 43.31 | It wasn't. |
| L16 | N8 | 44.31 | 47.01 | Then I remembered the story Mom told me when I was little. |
| L08 | N8 | 47.36 | 51.53 | Long ago, a woman named María loved a man who left her for someone younger. |
| L09 | N | 52.63 | 57.43 | So she took their two boys to the river... and held them under. Then she walked in after them. |
| L10 | N | 58.63 | 64.11 | Now she walks the water, crying for them. And any child she finds alone... she takes. |
| L32 | M | 65.11 | 68.10 | She isn't evil, mijo. She's a mother who can't find her babies. |
| L17 (S) | M | 69.10 | 71.83 | The quieter she cries... the closer she is. |
| L18 (S) | N | 72.23 | 78.44 | I looked at the screen. Wet footprints. Bare feet. From the window... to his crib. |
| L19 (S) | N | 78.94 | 81.30 | Then something white stepped into the picture. |
| L36 (S) | N | 81.65 | 87.12 | It bent over his crib. Then it turned its head... toward the camera. Toward me. |
| L20 (S) | N | 87.52 | 88.02 | I ran. |
| L21 (S) | N | 88.32 | 91.68 | Down the hall, the crying got quieter. And quieter. |
| L37 (S) | N | 91.98 | 92.45 | Then it stopped. |
| L22 | N | 93.30 | 95.09 | Silence meant she was right there. |
| L23 (S) | N | 95.59 | 96.67 | I threw his door open. |
| L24 | N | 97.37 | 102.06 | The window was wide open. The curtain was dripping. The room smelled like the river. |
| L25 (S) | N | 102.66 | 104.80 | And he was asleep. Right where I left him. |
| L26 (S) | N | 105.70 | 111.96 | On the crib rail, a wet handprint. Long fingers. It stopped right at the rosary. |
| L27 | N | 112.96 | 116.87 | I held him till Mom got home. She didn't yell. She just hung the rosary around my neck. |
| L28 (S) | M | 117.37 | 119.60 | You opened the window. Now she's seen you. |
| L29 (S) | N | 120.80 | 124.30 | This Christmas, Mom and Dad went out again. I'm babysitting. |
| L30 | N | 124.90 | 126.74 | It's raining. The wash is running. |
| L31 (S) | N | 127.64 | 129.47 | And the monitor just went completely quiet. |

## Shots (long cut: 1x, 130.07 s; 53 shots)

| # | t | Lines | Set + camera | Cast over time | Motion onset | Cap y | S | Sound (SOL-MUSIC.md, shifted) |
|---|---|---|---|---|---|---|---|---|
| 01 | 0.00-3.73 | L01 | FRAME 0. UNIT, k 86 -> 90. screen `nvScreen(t, { state: "bend", drop: lin(0.5, 1.1) })`; bars `1.4 + 0.15 sin(7t)`; rot `-3.5 + 0.4 sin(1.3t)` | [R1] on the NV screen (the new WIDE fixed feed: sill, floor, crib; Mateo drawn 1.45x in NV): her bent over the crib, Mateo under her hair. ONE drop tracked from her longest rope to the blanket by his head | 0.50 the drop falls (lands 1.10) | 200 | S | score off; breath 0.06; water tick 0.50 on the drop; "run" exposed |
| 02 | 3.73-6.75 | L02 | NVFULL, s 1.00 -> 1.05. `nvScreen(t, { state: "tilt", u: e(4.60, 6.48), noise: 0.5 })` | [R1] her head tilts a little toward the lens (hair over the face); the tilt ends at 1 and is CARRIED into 03 | 4.60 head tilt | 150 | S | bowed E3 pp from 4.00 |
| 03 | 6.75-10.29 | L02 | UNIT, k 90 -> 95. screen `nvScreen(t, { state: "bend", tilt: 1, grip: e(9.24, 9.84) })` (head stays tilted; [R1] her hand tightens on the rail); bars `lerp(1.4, 0.3, e(7.71, 9.24))` (the cry fades = she is close: the LEDs fall); rot -3.5 -> -5.0 over 9.24-9.50 (my hand jolts) | [R1] as 01 after the drop, the head tilted as 02 ended | 7.71 the bars fall; 9.24 the hand jolts | 200 | S | Bb3 in at 8.80; both tails killed at 10.41 |
| 04 | 10.29-14.71 | L03 | mood day. cam `{ x: -0.35, y: 1.3, z: 1.2 -> 1.45, h0: 1000 }`, `LL.living(c, t, { tree: 1, day: 1, monitor: 0, monitorOnArm: 0 })` (sheet 3) | [R4] me at X -0.6 (clear of the table leg) holding Mateo on my shoulder with BOTH hands (near [12, -112] under him, far [8, -124] on his back), bouncing from the knees: crouch `0.06 + 0.05 sin(10t)` (Mateo moves with my body, never on his own). Mom in her coat (coat 1, clutch) walks behind me left -> right toward the front door: X -0.2 -> 0.9 at Z 4.6, `walk` = metres moved, look 0.4 back at us | 10.46 Mom crosses + the bounce; 12.44 she glances back at us (look 0.4 -> 0.8) | 400 |  | warm requinto p, phrase at 10.86 (shortened: one phrase, no repeat); guitarron A2/A3 at 10.46, D3/D4 at 12.44, D3/D4 at 13.90, 250 ms each; tree-light buzz 120 + 360 Hz |
| 05 | 14.71-16.11 | L03 | mood("night", "day", 0.35). `LL.frontDoor(FRONT.cam.door, t, { open: 0.85, car: 1 })` with z 0.9 -> 1.1; headlight beam (sheet 4) sweep `lerp(-0.35, 0.25, e(shot))` | [R5] Mom (coat 1) STANDING at FRONT.mom (no walk: feet planted), dir -1, back to us at first (look 0.6 = to the street); turns her head back to us: look 0.6 -> -0.6 over e(14.91, 15.41), worry 0.8 | 14.91 she turns back at the door; her near hand rises to [-20, -110] at 15.75 (the pose the point in 06 starts from) | 400 |  | requinto tail. [R5] the door leaf is drawn after its trim (lib), no triangle |
| 06 | 16.11-17.41 | L05 | `FRONT.cam.close` with z 2.0 -> 2.15, same set | [R6] Mom sheet 4 state, starting from 05's end pose (near hand [-20, -110]); point `e(16.26, 16.66)` (eased), talk 0.6 while the take sounds, worry 0.8. The whole pointing hand must sit against clear wall: if it overlaps the coat hooks (wall x 0.75-1.45), move cam x by -0.2 | 16.26 ("Lock") she points back down the hall | 330 | S | requinto pickup + C4 only at 16.06, then Mom clear |
| 07 | 17.41-20.67 | L05 | mood night. insert `NU.cam.hand` with z 3.0 -> 3.25, `LL.nursery(c, t, { open: 0, rain: 0, hand: 0, prints: 0, heater: 1, nightlight: 0.9 + 0.1 sin(5t), rosaryWarm: 1, rosaryK: 1.2 })` | [R7] a rosary INSERT (beads + medal fill the frame, Mateo only at the edge) | 18.26 the medal glint peaks; push | 400 | S | tree buzz under; the front-door latch at 20.62 kills it |
| 08 | 20.67-24.18 | L34 | FORESHADOW. same insert, push on into the rosary: cam x 0.25 -> 0.32, z 3.25 -> 3.6. The warm light dies: nightlight `1 - 0.85 e(22.16, 23.06)`, rosaryWarm stays 1 (the medal glint fades with the light) | Mateo asleep | 22.16 the warm light dies; 23.86 the medal glint goes out | 400 | S | the front-door latch at 20.62 (Mom is gone); requinto off; at 23.86 bowed E3 pp enters (Sol's 27.10 cue) |
| 09 | 24.18-26.17 | L12 | mood night. `YARD.cam.yard` with z 1.6 -> 1.9, `LL.yard(c, t, { water: 0.4, rain: lerp(0.3, 1, e(25.13, 25.53)), night: 1, windowLit: 1 })` (the back of the dark house, our window light on the wet yard) | no cast | 25.13 the rain comes down hard | 400 |  | rain up from glass-muted to full at 25.13; E3 pp |
| 10 | 26.17-28.64 | L12 | mood night. `YARD.cam.wash` with y 2.3 -> 2.15, `LL.yard(c, t, { water: lerp(0.4, 1, e(26.51, 28.33)), rain: 1, night: 1 })` (sheet 8 set, no her) | no cast; the wash fills and runs. [R9 partly] the lib camera only looks along +Z, so no down-channel view: keep the running-water streaks moving along the channel + 2 drop rings on the water at 28.13 | 26.51 the water rises | 400 |  | Sol's wash sound: one grit scrape (75 / 130 ms reflections) at 26.51, then running water; E3 out by 28.69 |
| 11 | 28.64-30.85 | L12 | mood night. heater close: cam `{ x: -1.45, y: 0.75, z: 3.1 -> 3.3, h0: 820 }` (new framing: the heater grille fills the lower third, the dark window above it), `LL.nursery(c, t, { open: 0, rain: 1, heater: 0.8 + 0.2 e(30.04, 30.44), nightlight: 1 })` | [R17] no cast; the grille and its warm glow stay in frame the whole shot (no push past it) | 30.04 the heater glow flares | 330 |  | heater fan |
| 12 | 30.85-33.90 | L12 | mood night. cam `{ x: -0.9, y: 1.2, z: 2.8 -> 2.95, h0: 960 }`, nursery as above with heater 1, rain 1, open `lerp(0, 0.08, e(31.36, 32.36))` | [R17] three-quarter close: cam x -0.9 -> -0.55 so both my hands are visible on the sash (me X -0.92, Z 4.1, away 1, view 0); hands parented to the sash: target y = the sash rail's local y (`LL.localOf` of the sash bottom screen point) each frame; hold the dark gap on "crack"; the nearest curtain hem lifts: blow `0.15 e(33.24, 33.64)` | 31.36 the sash lifts; 33.24 the hem lifts | 300 | S | mobile pickup an octave up at 32.74; at 33.24 rain low-pass 900 Hz -> 4 kHz over 250 ms |
| 13 | 33.90-36.83 | L14 | mood night. grille close [R19]: `parentUnit(540, 260, 100 -> 106, { screen: nvScreen(t, { state: "empty" }), bars, rot: -3, hand: 0 })` over the dark couch set (sheet 20): the WHOLE meter (5 bars) and the grille in frame, the feed's lower half above them; bars `0.6 + 0.25 sin(9t)`, 3.5 during the burst | no cast; one dim bar pulses with each sob | 34.15 the static burst (bars jump for 45 ms); 35.86 a second flick to 1.6 for 0.15 s | 420 | S | score off; 45 ms static burst at 34.15; faint sob bed from 34.90 (-15 dB); bowed E3 pp from 35.55 |
| 14 | 36.83-39.65 | L14 | mood night. `LV.cam.arm` with z 4.05 -> 4.2 (closer: the pulse must read), `LL.living(c, t, { tree: 1, rain: 1, monitor: 1, nvState: "empty", bars })` + a contact shadow under the unit's base (dark ellipse, 60 % of its width) | the unit on the couch arm; DANGER: bars pulse to 0.9 for 0.25 s on each sob (37.18, 37.44, 38.38), 0.5 between. [R18] at 38.38 my hand comes in and picks it up: living monitor 0 from then, draw `parentUnit` (hand 1, sleeve 1, same size) lifting 80 px up out of frame over 0.5 s | 37.18 first bar pulse; 38.38 I grab it | 400 | S | sob bed; E3 |
| 15 | 39.65-42.58 | L33 L15 | FACE, z 3.72 -> 3.80; unitBack on `0.85 + 0.15 pulse` (pulses with the sob) | [R20] relief, distinct: worry 0.9 -> 0.1, smile 0 -> 0.5, brows up, over e(41.39, 41.94); lean 0 -> 3 | 41.39 the face relaxes | 330 | S | L33 "Ay... mis hijos..." out of the speaker (band-passed, -15 dB) |
| 16 | 42.58-43.81 | L35 | HARD CUT on "It wasn't." NVFULL, s 1.00 -> 1.05: `nvScreen(t, { state: "empty", blow: 0.25 e(42.63, 43.43) })` | nobody; DANGER: the curtain stirs | 42.63 the curtain stirs | 150 | S | the sob continues (-18 dB); monitor hiss up 3 dB on the cut |
| 17 | 43.81-45.08 | L16 | FACE, z 3.80 -> 3.92 (push into my eyes); unitBack on pulsing with the sob | [R20] worry 0.1 -> 1.0, smile 0.5 -> 0, shock 0 -> 0.25 over e(44.31, 45.06) | 44.31 the relief drains | 330 |  | sob |
| 18 (memory) | 45.08-47.06 | L16 | MEMORY 1. mood memory, `LL.paint(..., 1)`, cam `{ x: 0.85, y: 1.05, z: 1.5 -> 1.58, h0: 980, f: 1150 }` (small push: both faces stay in frame), `LL.nursery(c, t, { kid: 1, open: 0, rain: 0, heater: 0, nightlight: 1, look })` (sheet 6) | [R10] Mom (soft, sit) on the bed edge, little me under the quilt; little me's eyes go from the ceiling to Mom: look -0.3 -> -0.9 over e(45.55, 45.95); Mom tilt 6 -> 10 over e(46.35, 47.01) | 45.55 little me looks at Mom; 46.35 Mom leans her head | 330 |  | VIOLIN memory theme (Sol 33.50 cue) enters at 45.23: solo violin pp, 60 BPM, phrase at 45.53; painted-river noise up |
| 19 | 47.06-48.01 | L08 | CUT-BACK 1. UNIT framing with the unit in my hand (since 14): k 64 -> 68, screen `nvScreen(t, { state: "empty" })`, the whole meter in frame | DANGER: one sob = bars 0.4 -> 1.0 -> 0.5 over the shot | 47.06 the bars pulse | - |  | violin ducks -10 dB (200 ms) under every cut-back; sob + hiss up |
| 20 (memory) | 48.01-51.58 | L08 | MEMORY 2. mood memory, `LL.paint(..., 2)`, `RIVER.cam.wide` with z 0 -> 0.3, `LL.river(c, t)` (sheet 7) | [R11] the rider + bride ride away on the far-bank path, NOT on the water: rider Z = RIVER.road (6.6) ... check: if the road reads in front of the water use Z 6.6, X 2.2 -> 4.6 over the shot (`walk` = metres moved: hooves step on the path); the bride's veil must sit against clear sky (raise cam y 1.55 -> 1.35 if it overlaps the far town); María and the boys stand watching; at 50.40 the small boy (X -0.12) looks up at María (look 0.6) | 48.01 the horse starts; 50.40 the boy looks up | 400 |  | violin |
| 21 | 51.58-52.58 | - | CUT-BACK 2. `LV.cam.couch` with z 2.0 -> 2.1, `LL.living(c, t, { tree: 1, rain: 1, monitor: 0 })` | me frozen on the couch in the monitor glow (LV.me, sit 1, look 0.9 at the unit, worry 0.8, glow `{ x: 14, y: -150, a: 0.5 }`), the unit in my near hand (`parentUnit` k 6 at `m.hand`, screen on); DANGER: its bars pulse 0.9 at the shot middle | bars pulse | - |  | violin ducked; sob |
| 22 (memory) | 52.58-54.35 | L09 | MEMORY 3. mood memory, paint 2, `RIVER.cam.wide`, x 0 -> 0.25 (follows her) | [R12] from the stance they ended 20 in: María walks away from us, Z 3.0 -> 4.2, `walk` eased in (distance = 1.2 e(shot)); the boys walk at her pace with OFFSET footfalls (boy walk = her distance + 0.17 m and + 0.33 m), back views, feet pointing into the travel; ONE shared hand contact: María's near hand target = `LL.localOf(c, mariaSt, boyHandScreen)` of the small boy's hand | 52.63 they walk | 400 |  | violin |
| 23 | 54.35-55.25 | L09 | CUT-BACK 3. FACE, z 3.80 -> 3.84 (me frozen, the glow on my face) | worry 0.8, look 0.2, lookY 0.7; DANGER: the glow (unitBack on) pulses with a sob | glow pulse | 330 |  | violin ducked; sob |
| 24 (memory) | 55.25-57.48 | L09 | MEMORY 4. mood memory, paint 2, TIGHT water insert: cam `{ x: 0.3, y: 0.9, z: 5.2 -> 5.35, h0: 700 }`, `LL.river(c, t)`; the river only (no boys, nobody under the water, ever) | [R13] max(shot start + 0.1, 54.84): three rings expand on the water at X 0.3, Z 8.6 (r 0 -> 140 px, alpha 0.6 -> 0, 1.2 s, 0.25 s apart); 56.46: María alone enters through the LEFT frame edge: X -1.2 -> 0 at Z 8.0 (`walk` = metres moved), sinking Y 0 -> -0.75 as she goes; draw her through `LL.wade(c, maria.svg, { X, Z: 8.0, Y: 0, walk, dir: 1, paint: 1 }, t)` (rippling waterline mask + step rings + wake) | 54.84 the rings; 56.46 she walks in | 400 |  | violin, low |
| 25 | 57.48-58.58 | - | CUT-BACK 4 = THE NEW BEAT. NVFULL, s 1.04 -> 1.08 (already pushed): `nvScreen(t, { state: "empty", blow: 0.25, prints: e(57.78, 58.18) / 6 })` | nobody on screen; DANGER: the curtain moves and the FIRST WET PRINT appears at the window (I don't see it: no reaction shot) | 57.78 the first print | 150 |  | violin ducked; one damp foot contact at 57.78 (-24 dB, through the speaker) |
| 26 (memory) | 58.58-61.42 | L10 | LEGEND 5. mood night, cam `{ x: -1.0, y: 1.1, z: 9.0, h0: 20, f: 2600 -> 2750 }`, `LL.yard(c, t, { water: 1, rain: 1, night: 1 })` | [R14] her walking the running water: X -1.25 -> -0.6 (`walk` = metres moved), glow 1, pose walk, drawn through `LL.wade(c, her.svg, { X, Z: YARD.her.Z, Y: -YARD.depth + 0.75, walk, dir: 1, reflect: 1 }, t)` (broken waterline, step-driven wake, the reflection in sliding bands; replaces the sheet's flipped copy) | 58.63 her walk | 330 |  | violin; rain |
| 27 | 61.42-62.47 | L10 | CUT-BACK 5. FACE, z 3.80 -> 3.86 | me frozen in the green glow, eyes on the unit (look 0.2, lookY 0.7, worry 0.8), not on the screen; DANGER: the glow (unitBack on) pulses with a sob | glow pulse | 330 |  | violin ducked |
| 28 (memory) | 62.47-64.41 | L10 | LEGEND 6. mood night, CLOSER: `YARD.cam.her` with z 9.5 -> 9.65, yard water 1, rain 1, night 1 | [R14] her (through `LL.wade`, as 26) walking X -0.55 -> -0.45; stops at 62.86 (walk freezes); at 63.87 her shoulder turns toward the camera = our house: dir stays, tilt `0.5 e(63.87, 64.77)` and lean 0 -> 6; her hair follows 0.2 s late (hairTo eases after the tilt); hair over the face | 62.86 she stops; 63.87 she turns | 330 |  | violin, F4 hold from 60.13 |
| 29 | 64.41-65.31 | L32 | CUT-BACK 6. NVFULL, s 1.08 -> 1.12: `nvScreen(t, { state: "empty", blow: 0.3, prints: 1 / 6, puddle: 0.25 e(shot) })` | DANGER: the print is still there, the puddle under the window starts to spread | puddle spreads | - |  | violin ducked; hiss |
| 30 (memory) | 65.31-68.20 | L32 | MEMORY 7. mood memory, paint 1, sheet 6 set, cam `{ x: 0.55, y: 1.1, z: 1.95 -> 2.05, h0: 960, f: 1150 }` (both faces in frame) | [R15] Mom (soft, sit) leans in (lean 0 -> 8); her open palm ANCHORED at little me's crown: near hand = `LL.localOf(c, momSt, { x: s.kidHead.x + 12 sin(3.8t), y: s.kidHead.y })` (nursery returns kidHead), sliding along his hair; little me's eyes close slowly (nursery blink 0 -> 1 over the shot) | 65.31 the stroke | 330 |  | violin F4 thinning into air; bedside room tone; river -8 dB; violin out at 68.10 |
| 31 | 68.20-69.05 | - | CUT-BACK 7. UNIT framing (unit in my hand), k 68 -> 72 | DANGER: the bars sink 1.0 -> 0.3 (the sob gets QUIETER) | 68.20 the bars sink | - |  | sob drops 6 dB over the shot |
| 32 | 69.05-72.03 | L17 | FACE, z 3.86 -> 3.98 (Mom's whisper is a voice over my face) | [R21 moved to me] worry 0.8 -> 1.0; at 70.89 the glow on my face drops (unitBack on 1 -> 0.55, glow a 0.7 -> 0.35) and a shadow slides down over my eyes (a soft black rect, blur, from y face-60 to face+20 over 0.5 s, opacity 0.35); my eyes drop to the screen (lookY 0.7 -> 0.95) | 70.89 the light drops, I look down | 330 | S | score out; Mom's rule dry; sob fades to -22 dB |
| 33 | 72.03-75.87 | L18 | UNIT, k 88 -> 94. screen `nvScreen(t, { state: "prints", prints: lerp(1 / 6, 3 / 6, e(73.80, 76.02)) })`; bars 0.4 | [R2] DANGER: dark heel-and-toe prints, one after another, on the wide feed's floor (the first one was already there) | 73.80 print 2; 75.53 print 3 | 200 | S | damp foot contacts at 73.80 and 75.53 |
| 34 | 75.87-78.69 | L18 | NVFULL, s 1.00 -> 1.06. `nvScreen(t, { state: "prints", prints: lerp(3 / 6, 1, e(76.02, 78.18)) })` | [R2] DANGER: prints 4-6 walk to the crib | 76.82 a print; 78.18 the last one | 150 | S | broken mobile 40 BPM pp: E5 76.02, E5 76.77, C5 77.52; foot contact 3 at 76.82 |
| 35 | 78.69-81.48 | L19 | NVFULL, s 1.00 -> 1.04 (same fixed feed). `nvScreen(t, { state: "step", u: e(79.93, 81.60) })` | [R2] on "white" a full shoulder enters at the window side and she walks to the crib end | 79.93 she steps in | 150 | S | bowed Bb3 fades in from 79.93; rain thins; monitor cry -28 dB |
| 36 | 81.48-83.40 | L36 | NVFULL, s 1.04 -> 1.08. `nvScreen(t, { state: "hand", u: e(81.90, 83.01) })` | [R2] she stands at the crib end; her hand comes down and PLANTS on the rail by the rosary | 81.90 the hand plants | 150 |  | Bb3 holds; a wet slap of the palm on the rail at 83.01 (-20 dB) |
| 37 | 83.40-87.37 | L36 | CLOSE-UP 1 = the PUNCH-IN on the same feed. NVFULL, s 1.00 -> 1.12. `nvScreen(t, { state: "close", u: e(84.09, 87.12) })` | [R2] her head turns to the lens; the ropes part MID-TURN and the glint appears only then (lib: gap > 0.5 at u ~0.6); hold on the hair gap + glint; hair over the face | 84.09 the head turns; ~86.49 the glint | 150 | S | Bb3 thins; HARD CUT at 87.37: everything off |
| 38 | 87.37-88.17 | L20 | HARD CUT to me. `LV.cam.couch`, living tree 1, rain 1, monitor 0 | [R22] me: sit 1 -> 0 over the first 0.3 s, a planted push-off, then run left (dir -1, `run` = metres moved, X LV.me.X -> -0.9: still IN frame at the cut); the unit stays in my near hand: `parentUnit` (k 7, screen = nvScreen close, on 1) drawn at `m.hand` every frame (never a black rectangle) | 87.37 I spring up | 400 | S | run pulse starts at 87.52 (90 ms bowed E3/Bb3 attacks) |
| 39 | 88.17-91.83 | L21 | `HALL.cam.run`, `LL.hall(c, t, { under: 1, water: 0.25 })` (sheet 11) | [R23] me back view running (lib v4 gait: planted feet, bent knees, hip bounce, no sideways lean), Z 1.6 -> 3.4 (`run` = Z - 1.6; the first stride matches 38's last), hold "monitor"; DANGER: the bars STEP down in whole bars: bars = 4, 3 at 89.94, 2 at 90.44, 1 at 91.29 | 89.94 / 91.29 the bars drop | 400 | S | pulse spacing 620 -> 340 ms; footfalls lock to it; cry -28 -> -40 dB |
| 40 | 91.83-92.87 | L37 | insert: the unit in my hand in the hall. The hall (`HALL.cam.mid`) dimmed by a black rect at 0.5, then `LL.parentUnit(552, 900, 72 -> 78, { screen: nvScreen(t, { state: "empty", noise: 1.4 }), on: 1, bars: lerp(1, 0, e(92.22, 92.37)), rot: -4, glow: 1, dim: 1 })` | DANGER: the bars drop to ZERO | 92.22 the bars die | 200 | S | on 92.45: ALL sound out (cry, hiss, pulse, rain) for 0.5 s, digital silence; then only the hiss back at -30 dB |
| 41 | 92.87-95.34 | L22 | `HALL.cam.door` with f 1500 -> 1600, `LL.hall(c, t, { under: 1, water: lerp(0.15, 0.8, e(shot)) })` (sheet 12) | [R24] DANGER: the water LEAKS from the threshold (lib v4: a thin band under the door) and spreads toward us; the gap light flickers | shot start: the leak spreads | 300 |  | hiss only |
| 42 | 95.34-97.02 | L23 | `NU.cam.door`, `LL.nursery(c, t, { open: 1, wet: 1, blow: 1, rain: 1, puddle: 1, prints: 1, hand: 1, heater: 1, nightlight: 1, hallLight: e(96.20, 96.40) })`; shake after 96.40: x += `0.012 sin(40t) exp(-(t - 96.40) / 0.12)` | [R24] the shot STARTS behind the closed door: a full-frame door slab (hall door colours, six panels: the hall's door drawing scaled to fill) hinged at the left edge, its width `1080 cos(1.4 e(96.20, 96.40))`, swinging open with the light wedge; the water's edge from 41 continues on the floor at the bottom (puddle 1). DANGER: curtain blowing in | 96.20 the door swings | 400 | S | door thud at 96.40; rain loud |
| 43 | 97.02-100.63 | L24 | `NU.cam.window` with z 2.2 -> 2.4, nursery open 1, wet 1, blow 1, rain 1, puddle 1, hand 1 | [R25] the curtain (lib v4: pinned at the rod, the hem bends) blows; drips off the hem on one clock and the puddle rings run through the whole line | first drip | 300 |  | wet curtain; rain |
| 44 | 100.63-102.36 | L24 | sheet 13: `NU.cam.wide` with z 1.0 -> 1.35, x 0.02 -> 0.08 | the room: curtain blowing, prints, puddle, Mateo asleep | push + blow | 400 |  | score off; rain |
| 45 | 102.36-105.25 | L25 | `NU.cam.crib` (lib v4: above the rail, looking down on his sleeping face) push 0.1 m in; nursery open 1, rain 1, hand 1 (the print is on the rail from the room reveal on), baby 0, `LL.baby(...)` in its crib place `{ pose: "crib", t }` inside a group rotating 0 -> -3 deg over e(103.88, 104.38) (he stirs; chest rise built in); my shadow (a soft dark `pool`) slides in from the left over the first 0.6 s | [R26] Mateo asleep, same place as in the wide; DANGER: rain light crawls on the blanket | shot start: my shadow falls on him; 103.88 he stirs | 400 | S | requinto A3/E4 at 102.94 rings 1.8 s; baby exhale at 105.00 |
| 46 | 105.25-108.85 | L26 | sheet 14: `NU.cam.hand` with z 3.0 -> 3.25, nursery open 1, wet 1, rain 1, hand 1, puddle 1, prints 1, hallLight 0.9, rosaryWarm 1, rosaryK 1.2, printRake `lin(107.18, 108.64)`, printDrop 1; pass the VIDEO t (one clock for the drops) | [R27] the print is a translucent decal with finger smears (lib v4); light rakes across it on "a wet handprint"; fingertips stop just shy of the beads | 107.18 the rake | 400 | S | bowed E3 pp from 105.70 |
| 47 | 108.85-110.39 | L26 | CLOSE-UP 2 as a brief NV RECALL of the crib encounter: the same framing as 46 drawn in IR: `LL.nursery(c, t, { ...46, nv: 1, herHand: { back: lerp(0.04, 0.12, e(108.95, 110.35)), peel: e(108.95, 109.95) } })` inside `<g filter="url(#nvf)">` with mood nv, the NV scanlines + noise over it; z 3.25 -> 3.32 | [R28] her real hand: the sleeve runs on out of frame (no detached hand), the fingertips peel off the rail one by one, then it slides back out of frame | 108.95 the peel | 400 | S | wet fingertip release at 108.95; IR hiss up for this shot only |
| 48 | 110.39-112.46 | L26 | back to colour, as 46 without herHand; cam x 0.25 -> 0.32, z 3.32 -> 3.45 (to the beads) | the print stops just shy of the beads; the medal glint peaks at 111.58 | 111.58 glint | 400 | S | two bead clicks at 111.58 / 111.81; E3 out |
| 49 | 112.46-117.12 | L27 | mood dawn. sheet 16: cam `{ x: 0.1, y: 1.1, z: 1.6 -> 1.75, h0: 900 }`, nursery as sheet 16 but [R25] open 0.15 (the sash gap carried into dawn), wet 0.6 with its sheen, prints 0.3, puddle 0.6 | [R29] me floorSit against the crib, Mateo in the crook of my near arm: hold "cradle" (lib v4), hands near [-4, -32] (under his head), far [30, -30]. [R30] Mom (coat 1, clutch 0, rosary 0) walks in from X -0.9 to -0.32 over the first 1.3 s (`walk` = metres moved, ends with both feet planted); me `rosary: e(115.00, 116.87)` (lib: the loop opens above my crown, back strand behind my head, released onto my collar at 0.8); while `m.rosaryGrip` is set Mom's hands = `LL.localOf(c, momSt, m.rosaryGrip[0 / 1])`, after it her hands drop to [30, -92]/[36, -94]. DANGER: the wet prints on the boards | shot start: Mom walks in; 115.60 the loop comes down | 300 |  | requinto C4 pluck at 115.92 |
| 50 | 117.12-120.20 | L28 | mood dawn. cam `{ x: -0.2, y: 1.5, z: 2.4 -> 2.55, h0: 820 }` (Mom's face, my head + the rosary low in frame; me rosary 1) | [R31] Mom holds EYE CONTACT with me through the whole warning (look 0.5, lookY 0.6, no blink); after 119.60 she glances to the window (look -0.8, lookY 0.3 over 0.5 s). DANGER: the curtain stirs at the window edge as she looks | 119.29 she leans 0 -> 4; 119.60 she looks at the window | 300 | S | "Now she's seen you" dry; score off at 120.20 |
| 51 | 120.20-124.60 | L29 | mood night. [R31] WIDE new-year view: `LV.cam.wide` with z -0.4 -> -0.1 (the lit tree, the couch, the unit on the arm), `LL.living(c, t, { tree: 1, rain: 0.6, monitor: 1, nvState: "empty", bars: 0.4 + 0.15 sin(3t) })` | me on the couch (LV.me, sit 1, rosary 1: the cross on my chest); [R3] at 123.76 I reach to the arm and pick the unit up: far hand -> the unit over 0.4 s, then living monitor 0 and `parentUnit` (small, hand 1) at `m.hand`, lifted to my lap. DANGER: bars flicker | 120.80 I shift (lean 0 -> 4); 123.76 I reach and pick it up | 400 | S | rain + hiss only |
| 52 | 124.60-127.19 | L30 | [R32] the NURSERY window framing: `NU.cam.window` with z 2.2 -> 2.4, `LL.nursery(c, t, { open: 0, rain: 1, heater: 0.4, nightlight: 1 })` (the wash band outside glints with rain on) | no cast; on "the wash is running" 2-3 downstream glints slide left -> right along the wash band seen through the glass (2 px `#dfeaff`, 80 px long, alpha 0.5, 0.9 s each, 0.3 s apart from 126.04). Never her | 126.04 the glints | 330 |  | rain + hiss |
| 53 | 127.19-130.07 | L31 | [R3][R20] FACE (cam x -0.12 so my face is centred), z 3.80 -> 3.92; me look 0.1, lookY 0.95 (down at the unit), rosary 1, glow `{ x: 9, y: -140, r: 26, a }` (a 0.7 -> 0.08 with the feed, no under-light); the unit's FRONT in my near hand: `LL.parentUnit(m.hand.x + 30, m.hand.y - 40, 22, { screen: nvScreen(t, { state: "empty", feed: 1 - e(129.05, 129.45) }), on: 1 - e(...), bars: lerp(0.6, 0, e(129.05, 129.20)), power: 1, rot: -10, hand: 1, sleeve: 1 })` (one attached forearm, no second grip) | worry 0.9, shock 0.1 -> 0.3 with the feed; on "quiet" the bars drop to ZERO, the feed dims to black, the green power light stays lit, HOLD through the cut | 129.05 bars to zero, feed to black; HARD CUT at 130.07 | 330 | S | rain fades 128.19-129.10; "quiet" dry; last squelch 129.82; hard cut 130.07 |

Cut-backs are 0.8-1.2 s and always follow a memory / legend shot; the running line's voice continues over them.
Close-up 1 = the NV head turn (L36), close-up 2 = her hand on the rail (L26 "Long fingers").

## SHORT cut (67.61 s at 1x = 60.36 s at 1.12x; the S lines only)

S lines: L01 L02 L05 L34 L12 L14 L15 L35 L17 L18 L19 L36 L20 L21 L37 L23 L25 L26 L28 L29 L31. Same shots, same code;
the short is a list of windows of the long timeline played back to back (window = line start - 0.15 to line end +
0.15, so gaps are 0.3 s), with these trims and holds:
- L12 starts at "So I opened his window. Just a crack." (31.00); the rain, wash and heater sentences are cut (the
  window shot already shows the rain on the glass and the heater glow).
- L36 starts at "Then it turned its head..." (83.55): "It bent over his crib." is dropped (close-up 1 stays whole).
- L18 starts at "Wet footprints" (73.80): "I looked at the screen." is dropped.
- L26 starts at "a wet handprint" (107.09): "On the crib rail," is dropped.
- Kept holds: before L14 0.2 s more (the static burst), after L35 +0.3 s (the curtain stirs), after L36 +0.1 s (the
  glint, then the hard cut), after L37 +0.45 s (the silence), after L26 / L28 +0.15 s, after L31 to the hard cut.
- Dropped with their lines: the memory intercut (L16-L32), L33, L03, L22, L24, L27, L30.
- Sound: the VO and each shot's effects come from the long timeline window; the music is NOT the long mix cut up:
  lay the cues listed for each kept shot at the shot's new time, 0.3 s crossfades at window joins.

| Short t | Shot | Long window |
|---|---|---|
| 0.00-3.70 | 01 | 0.00-3.70 |
| 3.70-6.70 | 02 | 3.75-6.75 |
| 6.70-10.21 | 03 | 6.75-10.26 |
| 10.21-11.51 | 06 | 16.11-17.41 |
| 11.51-14.77 | 07 | 17.41-20.67 |
| 14.77-18.29 | 08 | 20.67-24.18 |
| 18.29-21.04 | 12 | 30.85-33.60 |
| 21.04-23.88 | 13 | 34.00-36.83 |
| 23.88-26.67 | 14 | 36.83-39.63 |
| 26.67-27.91 | 15 | 41.24-42.48 |
| 27.91-29.09 | 16 | 42.58-43.76 |
| 29.09-32.12 | 32 | 68.95-71.98 |
| 32.12-34.34 | 33 | 73.65-75.87 |
| 34.34-37.06 | 34 | 75.87-78.59 |
| 37.06-39.73 | 35 | 78.79-81.45 |
| 39.73-43.69 | 37 | 83.40-87.37 |
| 43.69-44.50 | 38 | 87.37-88.17 |
| 44.50-48.15 | 39 | 88.17-91.83 |
| 48.15-49.37 | 40 | 91.83-93.05 |
| 49.37-50.80 | 42 | 95.39-96.82 |
| 50.80-53.24 | 45 | 102.51-104.95 |
| 53.24-55.15 | 46 | 106.94-108.85 |
| 55.15-56.68 | 47 | 108.85-110.39 |
| 56.68-58.56 | 48 | 110.39-112.26 |
| 58.56-61.24 | 50 | 117.22-119.90 |
| 61.24-65.03 | 51 | 120.65-124.45 |
| 65.03-67.61 | 53 | 127.49-130.07 |

## Cue shifts (Sol's seconds -> v4, 1x)

- 0.00-10.50 unchanged (score off to 4.00, bowed E3 from 4.00, Bb3 at 8.80; tails killed at 10.41).
- Warm requinto (Sol 11.40-27.10, 15.7 s) is now 10.46-20.62 (10.16 s): ONE phrase from
  10.86 (no repeat), guitarron downbeats on 10.46 / 12.44 / 13.90; the pickup + C4 reprise at
  16.06 (Sol 21.00); tree buzz killed by the front-door latch at 20.62 (Sol 26.70).
- Sol's wash cue (27.10-33.50: bowed E3 pp, dry wind, one grit scrape) moves under L34 + L12: E3 from 23.86,
  the grit scrape at 26.51, E3 out by 28.69; Sol's dry wind becomes rain (it pours).
- Heater fan + glass-muted rain, the window crack opening the rain (900 Hz -> 4 kHz over 250 ms) at 33.24, the
  mobile pickup at 32.74 (Sol 58.40-73.10, 67.00).
- Static burst 73.10 -> 34.15; score off to 35.55 (Sol 74.50), bowed E3 from there; sob bed from 34.90
  (Sol 73.85) at -15 dB, fading to -22 dB by 72.23; the voiced L33 take at 39.83.
- VIOLIN memory theme (Sol 33.50-58.40) moves under the intercut story: in at 45.23, F4 hold from
  60.13, thinning into air under L32, out at 68.10. It DUCKS -10 dB (200 ms ramps) on every cut-back
  (shots marked CUT-BACK), where the sob and the monitor hiss come up +4 dB. Sol's painted-river noise sits under the
  memory shots only.
- Mom's rule dry: score out from 68.10 to 79.93 (Sol "score out through 91.50").
- From L18: foot contacts (Sol 92.20 / 94.40 / 97.00) -> 73.80 / 75.53 / 76.82; broken mobile E5 E5 C5
  (Sol 92.20 / 92.95 / 93.70) -> 76.02 / 76.77 / 77.52; white enters + bowed Bb3 (Sol 99.50) ->
  79.93; Bb3 holds under L36 and is cut dead at the hard cut 87.37.
- Run pulse (Sol 102.20-110.00) -> 87.52-92.45; cry -28 -> -40 dB over L21.
- NEW (not in Sol): at 92.45 everything (pulse, cry, hiss, rain) to digital silence for 0.5 s; the hiss comes
  back alone at -30 dB at 92.95.
- Door thud -> 96.40; requinto A3/E4 (Sol 114.80) -> 102.94; baby exhale -> 105.00; bowed E3 (Sol
  121.00-125.00) -> 105.70-110.54; wet fingertip release 108.95; bead clicks 111.58 / 111.81;
  requinto C4 pluck (Sol 130.80) -> 115.92; score off (Sol 135.80) -> 120.20.
- Rain fade (Sol 144.00-144.90) -> 128.19-129.10; last squelch (Sol 145.33) -> 129.82; hard cut (Sol
  145.50) -> 130.07; Sol's digital-zero tail is dropped.
- Breath grains (Sol's two-part breath): 0.06, 34.90, 129.82.

## Sol round 1 (SOL-R1.md): where each item went

"lib" = fixed in `tools/svg2d/lib/legend-llorona.mjs` for v4 (the builder only calls it). Shot numbers are v4's.

| R | Item | v4 |
|---|---|---|
| 1 | PRIORITY frame 0: same bend, Mateo a dash, drop reads as ripple, head resets | 01-03; lib: wider fixed NV feed (`NURSERY.cam.monitor`), Mateo 1.45x in NV (`babyK`), `nvScreen` `tilt` carried into 03 + `grip` |
| 2 | PRIORITY screen sequence prints -> shoulder -> hand -> punch-in | 33-37; lib: dark rimmed heel-and-toe prints, `step` enters at the window side, new state `hand` (plants on the rail), `close` parts the ropes mid-turn before the glint (`lloronaClose` `gap`) |
| 3 | PRIORITY last shot: reach, device front + eyes, bars to zero, feed to black, LED on | 51 (the reach), 53; lib: `nvScreen` `feed` |
| 4 | table leg / rigid bob / Mom's reaction | 04 (+ the cut to 05 carries Mom's change) |
| 5 | Mom glides; triangle over the front door | 05 (Mom stands, feet planted); lib: door trim drawn before the leaf |
| 6 | elbow jump across the cut; hand on the coat rack | 05-06 |
| 7 | Mateo asleep during the warning; put-down twice | 07 (rosary insert); the put-down shot is gone with L13 |
| 8 | my walk to the fence | falls away (L06 cut; 09 has no walking cast) |
| 9 | dry wash a flat wall | 10, partly: the lib camera only looks along +Z, so no down-channel view; streaks + rings instead |
| 10 | memory bed: push crowds Mom, no glance | 18 |
| 11 | horse skims the river, bride a lump | 20 (far-bank path, veil against sky) |
| 12 | boys' matching strides, hands apart | 22 (`LL.localOf` shared hand point) |
| 13 | rings lost, María pops and sinks in place | 24; lib: `LL.wade` (waterline mask, rings, wake) |
| 14 | ruler water seam, flipped reflection, hidden turn | 26, 28; lib: `LL.wade` (`reflect` in sliding bands) |
| 15 | Mom brushes empty air | 30; lib: `nursery().kidHead` + `LL.localOf` |
| 16 | phone fleck / eye roll | falls away (L11 cut) |
| 17 | heater cut out, sash grip hidden, curtain | 11, 12 (the put-down part fell away with L13) |
| 18 | unit dark on the armrest, jumps into the grip | 14 (contact shadow, I grab it on camera), 15+ (in my hand) |
| 19 | meter off the edge, wide insert | 13, 14 |
| 20 | face on the left crop, extra hand, dark diagonal | FACE framing (15, 17, 23, 27, 32, 53); lib: the diagonal was the face-glow circle inheriting the outline stroke (fixed), the under-shadow is soft |
| 21 | Mom's warning in the same flat pose | L17 now lands on MY face (direction): 32 gets the light drop + a shadow on "closer" |
| 22 | handset a black rectangle, empty couch | 38 |
| 23 | hall run: straight legs, sliding, sideways lean, meter | 39; lib: back-view gait (planted feet, bent knees, hip bounce, no sideways lean) |
| 24 | water cutout with wings, door vanishes | 41, 42; lib: the water leaks from the threshold, no wings |
| 25 | curtains swing like boards; dawn sash shut | 43, 49; lib: curtain pinned at the rod, the hem bends, drops on one clock |
| 26 | Mateo hard to find, cut by slats | 45; lib: `NURSERY.cam.crib` above the rail |
| 27 | print: neon outline, parallel dots that reset | 44-48; lib: translucent decal with smears, `printRake`, drops on one clock, fingertips shy of the beads |
| 28 | detached hand | 47 (NV recall); lib: `herHand` sleeve runs out of frame, `peel` |
| 29 | Mateo pasted across hoodie and knees | 49; lib: `hold: "cradle"` in the crook of the arm, forearm under his head |
| 30 | beads cross my eyes early, hover, jump to the collar | 49, 50, 51, 53; lib: `me({ rosary })` loop over the crown onto the collar + `rosaryGrip` |
| 31 | Mom's eyes shut; this Christmas a repeat | 50, 51 |
| 32 | couch window replaces the nursery view | 52 |

## Unsure (decide at the animatic)

- The window opens at 31.36 s (1x) / 28.00 s (1.12x), and the crackle comes at 35.86 /
  32.02. That is later than the asked ~25 / ~30 s at 1x, because L34 (the foreshadow) and the full L12
  sentence sit before them. To gain ~2.5 s, drop L12's wash sentence (shot 10) from the long cut too.
- The heater close (11), the tight María insert (24) and the wide new-year view (51) are new framings; check them in the
  first stills.
- R9 (a camera down the concrete channel) needs a camera that can turn; the lib's cameras only look along +Z.
- Cut-back 4 (the first print, 25) is the one present beat I don't react to. If it reads too small on a phone, push s
  to 1.12 and keep the print in the upper half of the picture.
- The wider NV feed (R1/R2) also changes frame 0: she is smaller in the screen than on the approved v2 sheet, but the
  sill, floor and prints now read. Check frame 0 first.
