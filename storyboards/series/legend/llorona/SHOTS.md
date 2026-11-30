# La Llorona, "the baby monitor": shot list v6 (Sol viral review, 29 Nov 2026)

For the builder: code this list as written. Every picture, camera, pose, onset and caption place is decided here;
if a value does not read on a phone, change the number, never the idea, and say so in the delivery.
v6 replaces v4/v5 (v1 is kept as `SHOTS-v1.md`). Source: Sol's viral review
(videos/folklore-legend/llorona/sol-viral/answer.md, sections 7-9 followed closely) + the producer-side departures
below. Sol's "#n" are draft-1 shot numbers; this list says in words what each one became.

**Why v6.** Sol: the flashback and the repeated rule stall the live scare (0:36-1:01). So: the rule is spoken first
(L01 "The quieter the crying... the closer she is."), the name by ~0:05, the setup is one family image + the rosary,
the window is open by 16.43 s posted and the cry starts at 21.47 s; the monitor plays as a chain
of discoveries (volume up, crying quieter; open-floor prints, one still filling; the sleeve; the lens turn); the run
with the cry fading; the door; then the real room: she and the baby in one frame, her finger inches from his cheek,
MY hand pulls Grandma's beads between them (the bead clicks taut), she screams IN the room and it sounds miles away,
she pours out of the window into the flood; the ending is one glance, one clue, Mom's handoff, the locked latch, and
the feed: the meter drops to zero and she stands in the exact corner where she was hidden at 0:2x.
Departures from Sol (coordinator's): L02 stays "In Mexico, they call her La Llorona." (spoken "La Yoh-roh-nah"; L32's
"mijo" is spoken "mee-ho"); L36 is "She was bent over him.
Then she looked straight into the camera."; L37 drops "I set the monitor down." (shot 16 shows it).

- **Speed**: all times here are at 1x. The final export is sped up 1.12x after the mix (picture and sound together,
  pitch kept): posted second = t / 1.12. Long 77.58 s -> 69.27 s posted; short: see its table.
- **Two cuts, two timelines.** The long and the SHORT have their own line gaps (the short is NOT the long mix cut up:
  Sol section 8, the scream gap and the silence after L37 keep their full length in both). Every value in the shot
  table is written "long [S short]" when the short differs; a value with no [S] is the same in both or long-only.
  Short = the same takes minus L15, L27, L28, L32 (their shots 09, 25, 26 are long-only; shot 03 ends at L05's end),
  and L39 is SILENT in the short (picture only: its slot is 1.20 s; no VO, no caption).
- **Design**: `tools/svg2d/lib/legend-llorona.mjs` (LL, API in its header) + `tools/svg2d/lib/legend.mjs` (L); sheet code
  `tools/svg2d/scenes/llorona-sheet.mjs`. New for v6 in the lib (header "v5/v6"): `nvScreen` states `reach` (the tight
  hook feed `NURSERY.cam.hook`) and opts `cam`, `meter`, `lurk`, `lurkEdge`, `printFill`; `NURSERY.cam.corner` (the plant
  feed); nursery opts `lurk` / `lurkEdge` (her behind the left curtain: `LURK`), `printFill`, `blanketWet`, `hallKey`,
  `rim`, `latch`, `rosaryFlare`, `herHand.lift`; the prints bow into the open floor (`PRINTS_MID`); `lloronaCrib`
  (her at the crib in any camera: grip, reach, touch, recoil, scream, drip), `reachClose` (the reach close-up),
  v6b closes `screamClose` (20), `sashClose` (05), `latchClose` (27) and `clawHand`,
  `lloronaExit` (out through the sash), `lloronaClose({ scream })`, `llorona({ scream })` (profile), `baby({ wet })`.
- **Lines**: `lines.json` here = out/legend-llorona/lines-v6.json. Takes: out/legend-llorona/vo-v6/<id>.wav +
  .words.json; L20 and L33 from out/legend-llorona/vo/. L02 and L32 are the re-reads (read-v6b.log). All times below are
  measured on these takes; if a take is replaced, re-run the timing (anchors are words, so only the numbers move).
- **Music + sound**: `SOL-MUSIC.md` for the palette; the cues for v6 are in each row's last column (Sol section 9's mix
  notes are folded in: local sounds only in the reach; the bead click is the loudest small sound; the scream is quieter
  than the click, 0.6 s with no VO and no score; rain and crib creak stay at their levels).
- **Rules**: 1080x1920, 30 fps. Deterministic. No lettering anywhere. Her face is NEVER shown: hair over it in every
  state; in the scream only a narrow pale edge of jaw through the hair and a black opening (no lips, teeth or eyes).
  Every shot has a camera move AND a named motion onset. Walking = `walk`/`run` = metres travelled.
- **Captions**: word by word, house style (74 px, one band 170 px tall centred at "cap y"); never over a face, over her,
  or over the left half of the feed in shots 08 / 28. L41 is captioned in two beats: "HER SCREAM" -> "MILES AWAY".
  L39 in the short: no caption.
- **Every frame**: `L.resetIds(); LL.resetIds(); LL.mood(m);` then `LL.defs()`, layers, `LL.grade()` (not on NVFULL),
  `LL.vignette()`.

Notation: `e(a, b)` = smoothstep of clamp((t - a) / (b - a)); `e(shot)` = over the whole shot; `lin(a, b)` = clamp((t -
a) / (b - a)). "A -> B" = lerp(A, B, e(shot)) unless an onset is named. Cameras `{ x, y, z, h0, f }` (f 1300 default).

Shared framings:
- **UNIT** (sheet 0): `LL.livingTV(LIVTV.cam.pov, t, { tree: 1, hall: 1 })`, black rect 0.45, then `LL.parentUnit(552,
  830, k, { screen, on: 1, bars, rot, glow: 1, dim: 1, hand: 1 })`. k <= 96 (the caption band ends above the screen).
- **NVFULL**: background `#050806`, the NV picture alone, full width: `box(540 - 540 s, 960 - 724 s, 1080 s, 1448 s,
  LL.nvScreen(t, o), LL.NV_W, LL.NV_H)`; push = s. No grade. Caption in the black bar above the picture (cap y 150).
- **Real nursery layers** (17, 18, 20): `const r = LL.nursery(c, t, o), h = LL.lloronaCrib(c, t, ho)`, then
  `r.back + h.back + r.front + h.front`.
- **The corner feed** (08 and 28, the rewatch pair): NVFULL with `cam: LL.NURSERY.cam.corner`, the same s, blow and
  crop in both; only `lurk`, `lurkEdge` and `meter` differ.

## Key times (long 1x / posted; short 1x / posted)

| Beat | Long | Long posted | Short | Short posted |
|---|---|---|---|---|
| rule spoken ("closer she is") | 3.50 | 3.12 | 3.50 | 3.12 |
| name ("Llorona") | 6.13 | 5.47 | 6.08 | 5.43 |
| window cracked | 18.41 | 16.43 | 15.67 | 13.99 |
| the cry ("cried") | 24.05 | 21.47 | 21.26 | 18.98 |
| plant, first glimpse (07, the unit screen) | 22.15 | 19.78 | 19.36 | 17.29 |
| THE PLANT (shot 08) | 25.27 | 22.57 | 22.44 | 20.03 |
| prints reach the crib | 33.81 | 30.19 | 27.33 | 24.40 |
| close-up 1: the lens turn | 38.31 | 34.21 | 31.73 | 28.33 |
| the crying stops (0.5 s silence) | 46.44 | 41.47 | 39.56 | 35.32 |
| the doorway: her + the baby | 47.09 | 42.05 | 40.06 | 35.77 |
| close-up 2: the reach | 50.28 | 44.89 | 43.05 | 38.44 |
| THE BEAD CATCH + click | 54.25 | 48.44 | 46.30 | 41.33 |
| the scream in the room (0.6 s) | 54.42 | 48.59 | 46.47 | 41.49 |
| "Her scream sounded miles away" | 55.12 | 49.22 | 47.17 | 42.11 |
| the latch | 73.87 | 65.96 | 59.52 | 53.14 |
| THE MATCH: meter zero, she is there | 76.05 | 67.91 | 61.60 | 55.00 |
| hard cut | 77.58 | 69.27 | 63.13 | 56.37 |

## Line timing (1x)

Start = first sound of the take; End = last sound. Gaps are set per cut.

### Long

| Line | Who | Start | End | Text |
|---|---|---|---|---|
| L01 | N | 0.30 | 3.50 | The quieter the crying... the closer she is. |
| L02 | N | 3.85 | 6.13 | In Mexico, they call her La Llorona. |
| L03 | N | 6.58 | 10.39 | Last Christmas, Mom left me alone with my baby brother. |
| L05 | M | 10.69 | 13.35 | Lock his window. Keep Grandma's rosary on his crib. |
| L32 | M | 13.75 | 15.84 | She's still looking for her boys, mijo. |
| L12 | N | 16.34 | 21.90 | His room was roasting. So I cracked his window. The wash behind our house was already flooding. |
| L14 | N | 22.50 | 25.07 | At midnight, a woman cried through the monitor. |
| L33 | L | 25.47 | 26.69 | Ay... mis hijos... |
| L15 | N | 27.49 | 30.19 | I turned the volume up. The crying got quieter. |
| L18 | N | 30.89 | 35.81 | Wet footprints. From the window to his crib. One was still filling with water. |
| L36 | N | 36.21 | 39.50 | She was bent over him. Then she looked straight into the camera. |
| L20 | N | 40.30 | 40.80 | I ran. |
| L21 | N | 41.10 | 43.67 | The closer I got, the fainter she sounded. |
| L37 | N | 43.97 | 46.44 | At his door, the crying stopped. |
| L38 | N | 47.54 | 50.03 | She was in the room. Water dripped onto his blanket. |
| L39 | N | 50.43 | 52.20 | Her fingers were inches from his face. |
| L40 | N | 52.55 | 54.17 | I pulled Grandma's beads between them. |
| L41 | N | 55.12 | 56.69 | Her scream sounded miles away. |
| L42 | N | 57.09 | 59.16 | She went out the window and into the flood. |
| L25 | N | 60.06 | 61.12 | He was still asleep. |
| L26 | N | 61.82 | 64.74 | Her handprint was still on the rail. Right up to the beads. |
| L27 | N | 65.54 | 68.43 | Mom put the rosary around my neck. |
| L28 | M | 69.03 | 70.44 | Now she knows who opened it. |
| L29 | N | 71.44 | 74.50 | Tonight, I'm babysitting again. I locked the window. |
| L31 | N | 75.10 | 76.38 | And the monitor just went quiet. |

### Short

| Line | Who | Start | End | Text |
|---|---|---|---|---|
| L01 | N | 0.30 | 3.50 | The quieter the crying... the closer she is. |
| L02 | N | 3.80 | 6.08 | In Mexico, they call her La Llorona. |
| L03 | N | 6.48 | 10.29 | Last Christmas, Mom left me alone with my baby brother. |
| L05 | M | 10.54 | 13.20 | Lock his window. Keep Grandma's rosary on his crib. |
| L12 | N | 13.60 | 19.16 | His room was roasting. So I cracked his window. The wash behind our house was already flooding. |
| L14 | N | 19.71 | 22.29 | At midnight, a woman cried through the monitor. |
| L33 | L | 22.59 | 23.80 | Ay... mis hijos... |
| L18 | N | 24.40 | 29.33 | Wet footprints. From the window to his crib. One was still filling with water. |
| L36 | N | 29.63 | 32.91 | She was bent over him. Then she looked straight into the camera. |
| L20 | N | 33.51 | 34.02 | I ran. |
| L21 | N | 34.27 | 36.84 | The closer I got, the fainter she sounded. |
| L37 | N | 37.09 | 39.56 | At his door, the crying stopped. |
| L38 | N | 40.51 | 43.00 | She was in the room. Water dripped onto his blanket. |
| L39 | N | 43.20 | 44.40 | Her fingers were inches from his face. (SILENT: picture only) |
| L40 | N | 44.60 | 46.22 | I pulled Grandma's beads between them. |
| L41 | N | 47.17 | 48.73 | Her scream sounded miles away. |
| L42 | N | 49.08 | 51.15 | She went out the window and into the flood. |
| L25 | N | 51.75 | 52.81 | He was still asleep. |
| L26 | N | 53.36 | 56.28 | Her handprint was still on the rail. Right up to the beads. |
| L29 | N | 57.08 | 60.14 | Tonight, I'm babysitting again. I locked the window. |
| L31 | N | 60.64 | 61.93 | And the monitor just went quiet. |

## Shots (28 long, 25 short; long 77.58 s = 69.27 s posted, short 63.13 s = 56.37 s posted)

"Short t" = the shot's window on the short timeline ("-" = long only). Values: "long [S short]".

| # | Long t | Short t | Lines | Set + camera | Cast + motion | Onset | Cap y | Sound |
|---|---|---|---|---|---|---|---|---|
| 01 | 0.00-6.43 | 0.00-6.33 | L01 L02 | FRAME 0. UNIT framing (grip + bezel), k 90 -> 96. screen `LL.nvScreen(t, { state: "reach", u: e(0.30, 1.68) + 0.15 e(3.85 [S 3.80], 6.13 [S 6.08]) })` (the TIGHT hook feed `NURSERY.cam.hook`: the crib and the swaddle big, Mateo 1.5x); bars `lerp(3.2, 0.6, e(0.49, 2.86))` + `0.15 sin(7t)`; rot `-3.5 + 0.4 sin(1.3t)` | she is bent over the crib (lib `lloronaCrib` in IR, hair over the face); her white arm leaves the rail and comes OVER it toward his chest, visibly moving from 0.30 s and over the rail by 1.68 s (= 1.5 s posted); it creeps on under L02 and never touches him. Drops from her ropes onto the blanket. The bars FALL while L01 says "quieter... closer" (the rule, shown) | 0.30 the arm lifts off the rail; 0.49 the bars start to fall | 200 | score off; IR hiss; one water tick at 0.50; the monitor's faint sob gets QUIETER under L01 (-24 -> -34 dB); bowed E3 pp from 3.85 [S 3.80] |
| 02 | 6.43-11.65 | 6.33-11.50 | L03 L05 | mood day. TIGHT FAMILY two-shot: cam `{ x: -0.5, y: 1.3, z: 2.0 -> 2.2, h0: 1000 }`, `LL.living(c, t, { tree: 1, day: 1, monitor: 0, monitorOnArm: 0 })` | me at X -0.6 holding Mateo on my shoulder with both hands (hold "baby"), bouncing from the knees `0.06 + 0.05 sin(10t)`; Mom in her coat (coat 1, clutch) right behind my shoulder, kisses his head (lean 8, look 0.6) on "Christmas", then turns to me on "Mom"; on 10.69 [S 10.54] she points at the hall (point e(10.69 [S 10.54], 11.09 [S 10.94]), worry 0.8, talk while L05 sounds) | 8.34 [S 8.23] Mom turns to me; 10.69 [S 10.54] she points | 330 | warm requinto p, ONE phrase from 6.88 [S 6.78]; guitarron A2 at 6.58 [S 6.48], D3 at 8.34 [S 8.23]; tree-light buzz |
| 03 | 11.65-16.19 | 11.50-13.45 | L05 L32 | mood night. ROSARY INSERT: `NU.cam.hand` with x 0.25 -> 0.30, z 3.0 -> 3.4, `LL.nursery(c, t, { open: 0, rain: 0, hand: 0, prints: 0, heater: 1, nightlight: 0.9 + 0.1 sin(5t), rosaryWarm: 1, rosaryK: 1.2 })` | the beads + medal fill the frame, Mateo asleep at the edge; long cut: under L32 the warm nightlight dies `1 - 0.85 e(14.83, 16.14)` and the medal glint goes out with it | 12.46 [S 12.31] the medal glint peaks; push | 400 | requinto pickup + C4 at 11.80 [S 11.65]; the front-door latch at 13.50 [S 13.35] (Mom is gone) kills the tree buzz; long: L32 dry, bowed E3 pp enters on 14.83 |
| 04 | 16.19-17.86 | 13.45-15.12 | L12 | mood night. HEATER CLOSE: cam `{ x: -1.45, y: 0.75, z: 3.1 -> 3.3, h0: 820 }`, nursery heater 1, rain 1, open 0, nightlight 1 (the grille glowing orange fills the lower third, the dark window above it) | no cast; the grille glows and the air shimmers over it (2 heat-wave lines rising, seeded on t) | 16.96 [S 14.22] the grille brightens 0.8 -> 1 | 400 | heater fan hum, glass-muted rain |
| 05 | 17.86-19.72 | 15.12-16.98 | L12 | mood night. SASH CLOSE (#20, v6b): `LL.sashClose(t, { lift: e(18.41 [S 15.67], 19.01 [S 16.27]), hand: e(17.86 [S 15.12], 18.16 [S 15.42]) })`, full frame; camera: the whole picture scales 1.0 -> 1.05 about (540, 1500) (slow push on the gap) | MY hand (maroon cuff, from the lower right) comes up under the lower sash's bottom rail, fingers hooked over its front edge, and pushes it up on "cracked"; through the opening gap: rain, the fence, and the dark WASH rushing past, pale flow lines racing left -> right; drops start landing on the sill | 18.41 [S 15.67] the sash rises | 400 | the window crack opens the rain (900 Hz -> 4 kHz over 250 ms) at 18.41 [S 15.67]; the wash roar enters under "flooding" |
| 06 | 19.72-22.15 | 16.98-19.36 | L12 | mood night. THE FLOOD: `YARD.cam.wash` with y 2.3 -> 2.15, `LL.yard(c, t, { water: lerp(0.6, 1, e(20.02 [S 17.29], 21.90 [S 19.16])), rain: 1, night: 1, windowLit: 1 })` | no cast; the wash brims and runs fast (streaks moving along it + drop rings); our lit window on the right edge of frame | 20.02 [S 17.29] the water rises | 400 | running water, rain |
| 07 | 22.15-25.27 | 19.36-22.44 | L14 | mood night. GRILLE CLOSE (#23 crackle): over the dark couch set (sheet 20) + black rect 0.55, `LL.parentUnit(540, 700, 84 -> 90, { screen: LL.nvScreen(t, { state: "empty", cam: NU.cam.corner, meter: bars, lurk: 0.35 }), bars, rot: -3, hand: 0 })`: the whole unit (feed, 5-bar meter, grille); bars 0.6 + 0.25 sin(9t), 3.5 during the burst | no cast; one dim bar pulses with each sob from 23.86 [S 21.07] | 22.30 [S 19.51] the static burst (bars jump for 45 ms); 24.05 [S 21.26] a flick to 1.6 | 110 | 45 ms static burst at 22.30 [S 19.51]; faint sob bed from 23.86 [S 21.07] (-15 dB); bowed E3 pp from 24.85 [S 22.06] |
| 08 | 25.27-27.34 | 22.44-24.25 | L33 | THE PLANT (rebuilt #28): NVFULL, s 1.00 -> 1.03, `LL.nvScreen(t, { state: "empty", cam: NU.cam.corner, blow: 0.22, lurk: 0.35, meter: 1.2 + 0.6 pulse })` (the corner feed: the LEFT window corner fully visible, the crib on the right, Mateo asleep) | REWATCH PLANT: `lurk: 0.35` = her, standing between the glass and the left curtain (lib `LURK`): a narrow sliver of wet hair + shoulder + sleeve past the curtain's inner edge, ~1/5 across the feed; the curtain edge next to her moves (blow 0.22). HOLD >= 1 s. Nothing points at it: no push toward it, no sound, no caption over the left half of the feed (L33's caption goes in the black bar above) | 25.47 [S 22.59] the on-screen meter pulses with the sob | 150 | L33 "Ay... mis hijos..." out of the speaker (band-passed, -15 dB); IR hiss |
| 09 | 27.34-30.74 | - | L15 | UNIT framing, k 88 -> 94, my thumb on the unit's volume key (hand 1); screen `nvScreen(t, { state: "empty", meter: bars })` | on "up" my thumb presses: the volume LEDs (bars) jump 1.2 -> 3.5; then DANGER: on "quieter" they sink 3.5 -> 0.6 although the volume is up | 28.24 the press; 29.79 the bars sink | 200 | the sob up +6 dB on "up", then fading -6 dB per second from 29.11 (the volume is up; the crying still gets quieter) |
| 10 | 30.74-34.58 | 24.25-28.10 | L18 | NVFULL, s 1.00 -> 1.06 (the wide fixed feed `NURSERY.cam.monitor`): `nvScreen(t, { state: "prints", prints: lerp(1 / 6, 1, e(32.38 [S 25.90], 33.81 [S 27.33])), printFill: e(34.24 [S 27.76], 34.64 [S 28.16]) })` | [#29] DANGER: dark heel-and-toe prints in the OPEN FLOOR (lib v6: the track bows out from the window toward us, then to the crib end); the first is already there on "Wet"; they walk to the crib on "From the window to his crib"; on "One was still filling" the newest print's wet edge creeps and a pale reflection slides across it (`printFill`) | 30.89 [S 24.40] print 1 shines; 32.38 [S 25.90] the prints walk | 150 | damp foot contacts at 30.89 [S 24.40] / 32.82 [S 26.33] / 33.48 [S 27.00]; broken mobile E5 E5 C5 from 32.38 [S 25.90] |
| 11 | 34.58-36.11 | 28.10-29.53 | L18 | NVFULL, s 1.06 -> 1.12 (push on the filling print, centred 0.35 / 0.78 of the feed) | the print still filling (printFill 1, its reflection sliding); then [#30] at 35.91 [S 29.43] her SLEEVE crosses the frame edge: `state: "step", u: lin(35.91 [S 29.43], 36.41 [S 29.83]) * 0.35` (only the sleeve + hem enter at the window side) | 35.91 [S 29.43] the sleeve crosses | 150 | a wet cloth drag at 35.91 [S 29.43]; bowed Bb3 fades in |
| 12 | 36.11-37.33 | 29.53-30.75 | L36 | NVFULL, s 1.00 -> 1.04: `nvScreen(t, { state: "bend", tilt: 0, grip: e(36.77 [S 30.18], 37.37 [S 30.78]) })` | [#31 set-up] she is bent over him at the crib end, her hand tightens on the rail; Mateo under her hair | 36.77 [S 30.18] the grip | 150 | Bb3 holds; monitor cry -30 dB |
| 13 | 37.33-39.95 | 30.75-33.36 | L36 | CLOSE-UP 1 (her, the LENS TURN #31): NVFULL, s 1.00 -> 1.12, `nvScreen(t, { state: "close", u: e(38.31 [S 31.73], 39.50 [S 32.91]) })` | her head turns to the lens; the ropes part mid-turn and the glint shows only then; HOLD just long enough to see the pivot (to 39.95 [S 33.36]) | 38.31 [S 31.73] the head turns | 150 | Bb3 thins; HARD CUT at 39.95 [S 33.36]: everything off for one frame |
| 14 | 39.95-40.90 | 33.36-34.12 | L20 | HARD CUT to me. `LV.cam.couch`, living tree 1, rain 1, monitor 0 | me: sit 1 -> 0 over 0.3 s, a planted push-off, then run left (dir -1, `run` = metres moved); the unit in my near hand (`parentUnit` k 7 at `m.hand`, screen = the close) | 39.95 [S 33.36] I spring up | 400 | run pulse starts at 40.30 [S 33.51] (90 ms bowed E3/Bb3 attacks) |
| 15 | 40.90-43.82 | 34.12-36.94 | L21 | `HALL.cam.run`, `LL.hall(c, t, { under: 1, water: 0.25 })` (sheet 11) | me back view running (planted feet, bent knees), Z 1.6 -> 3.4 (`run` = Z - 1.6), hold "monitor"; DANGER: the bars STEP down in whole bars: 4, 3 at 41.27 [S 34.44], 2 at 42.77 [S 35.94], 1 at 43.34 [S 36.51] | 41.27 [S 34.44] / 42.77 [S 35.94] the bars drop | 400 | pulse 620 -> 340 ms; footfalls lock to it; the cry -28 -> -42 dB (fainter as I get closer) |
| 16 | 43.82-47.09 | 36.94-40.06 | L37 | THE DOOR: `HALL.cam.door` with f 1500 -> 1600, `LL.hall(c, t, { under: 1, water: lerp(0.15, 0.6, e(shot)) })` + `LL.parentUnit(...)` at floor level by the threshold (k 7, rot 0, screen `nvScreen(t, { state: "empty", noise: 1.4 })`, bars `lerp(1, 0, e(46.01 [S 39.13], 46.16 [S 39.28]))`) | my near hand (hoodie cuff from the top edge) sets the unit down on the boards outside the door (43.97 [S 37.09] -> 44.72 [S 37.84]); on "stopped" its bars die to ZERO; the water leaks from under the door toward it; my hand rises to the door at 46.44 [S 39.56] and pushes: cut on the push | 43.97 [S 37.09] the unit goes down; 46.01 [S 39.13] bars to zero; 46.54 [S 39.66] my hand on the door | 300 | on 46.44 [S 39.56]: ALL sound out (cry, hiss, pulse, rain) for 0.5 s; then only rain far off |
| 17 | 47.09-48.57 | 40.06-41.54 | L38 | THE DOORWAY (natural colour, the green grade gone on the cut): `NU.cam.door` with z -0.6 -> -0.3, `LL.nursery(c, t, { open: 1, wet: 1, blow: 1, rain: 1, puddle: 1, prints: 1, heater: 1, nightlight: 0.3, hallLight: e(47.09 [S 40.06], 47.29 [S 40.26]), hallKey: 1, rim: 1, blanketWet: e(48.67 [S 41.64], 50.53 [S 43.50]) })` + `LL.lloronaCrib(c, t, { grip: 1, drip: 1 })` (room.back, h.back, room.front, h.front); a full-frame door slab swings open first: width `1080 cos(1.4 e(47.09 [S 40.06], 47.29 [S 40.26]))` | the door swings in one motion: she and Mateo TOGETHER in one frame: bent over the crib, her wet clumped ropes hanging down over the rail, drops on the blanket; ONE warm hall sliver picks out the baby and the bead loop, a cold rim from the window. Her hand braces on the rail, then starts over it at 48.67 [S 41.64] | 47.09 [S 40.06] the door swings; 48.67 [S 41.64] her hand lifts | 300 | door swish, no thud; rain (local, unmuffled); crib creak at 48.67 [S 41.64]; a close wet tick on the blanket at 49.06 [S 42.02] |
| 18 | 48.57-50.28 | 41.54-43.05 | L38 | CRIB CLOSE (her head over him): cam `{ x: 0.49, y: 1.3, z: 2.6 -> 2.8, h0: 900, f: 1400 }`, nursery as 17 + `LL.lloronaCrib(c, t, { grip: 1, drip: 1 })` | her bowed head (wet clumped ropes) over the crib, the ropes end just above the blanket; DANGER: on "dripped" a drop lands BESIDE him and the dark wet spot spreads on the blanket (`blanketWet`, drops only right of his face) | 49.06 [S 42.02] the drop lands | 300 | the wet tick on cloth; his small breath |
| 19 | 50.28-54.42 | 43.05-46.47 | L39 L40 | CLOSE-UP 2 (her, THE REACH, Sol section 9): `LL.reachClose(t, { reach: e(50.28 [S 43.05], 52.20 [S 44.40]), drip: lin(51.28 [S 43.77], 52.08 [S 44.57]), spot: e(51.88 [S 44.37], 52.60 [S 44.80]), pull: e(52.64 [S 44.69], 53.39 [S 45.43]), taut: e(53.65 [S 45.69], 54.25 [S 46.30]), click: e(54.25 [S 46.30], 54.29 [S 46.34]) - e(54.47 [S 46.52], 54.77 [S 46.82]) })` (one composition through L39 + L40; grade + vignette) | tight and low: her long fingertip (two bent joints, wet highlights, the sleeve runs out of frame) comes DOWN from the upper left, the index hooked at two joints (the other fingers folded), toward his CHEEK (his head lies turned on the mattress, one cheek up); a drop off her hanging hair lands on the blanket right of him and the cloth darkens; then MY hand (maroon cuff) comes in from the right side with Grandma's beads and pulls the strand SIDEWAYS, taut, from the rail (out left) to my fist, BETWEEN her fingertip and his cheek; at 54.25 [S 46.30] the fingertip stops on it, ONE bead catches under it, CLICKS, and the strand goes taut: fingertip, bead, cheek stacked within one finger's width (x 380-480, y 1040-1130 of 1920). Lib `REACH` holds the points. SHORT: L39 is silent (picture only, its slot 1.2 s) | 50.43 [S 43.20] the finger creeps; 52.64 [S 44.69] my hand; 54.25 [S 46.30] the catch | 300 | only local sounds: a close wet tick, his small breath, cloth; the bead CLICK dry and sharp at 54.25 [S 46.30] (the loudest small sound in the film) |
| 20 | 54.42-56.99 | 46.47-48.98 | L41 | THE SCREAM, in the room (v6b close, same axis beside the crib): `LL.screamClose(t, { jerk: e(54.42 [S 46.47], 54.50 [S 46.55]), scream: e(54.42 [S 46.47], 54.57 [S 46.62]) - 0.6 e(56.34 [S 48.38], 57.09 [S 49.13]), recoil: e(56.03 [S 48.07], 57.09 [S 49.13]) })`, full frame (the room, the window BEHIND her, the crib rail + rosary loop along the bottom are inside it); camera: the picture scales 1.0 -> 1.04 about (560, 800); grade + vignette | BACKLIT: the cold window behind her, she is a dark silhouette with a thin cold rim; her head JERKS UP and back (throat stretched, shoulders rising), water flies off the hair; the wet black clumps hanging over her face part and through the gap only a pale, stretched jaw and a TALL, irregular black mouth (narrow at the top, too long for a jaw; no eyes, no ring, no lips or teeth); one dark, rim-lit hand claws up beside her; she HOLDS there through the 0.6 s scream and "Her scream"; on "miles away" she recoils up and out of frame left | 54.42 [S 46.47] the head snaps up; 56.03 [S 48.07] she recoils away | 330 | THE SCREAM: the same voice as the monitor, sharp attack, thin distant tail, QUIETER than the bead click before it, midrange kept (one phone speaker); 0.6 s with NO VO and NO score (54.42 [S 46.47] -> 55.02 [S 47.07]); rain and crib creak stay at their levels. Captions: "HER SCREAM" -> "MILES AWAY" (two beats) |
| 21 | 56.99-58.40 | 48.98-50.39 | L42 | `NU.cam.window` with z 2.2 -> 2.5, nursery open 1, wet 1, blow 1, rain 1, puddle 1, heater 1, rim 1 + `LL.lloronaExit(c, t, u, { open: 1 })` between room.back and room.front, u = `0.35 lin(56.99 [S 48.98], 57.80 [S 49.80]) + 0.65 lin(57.80 [S 49.80], 58.60 [S 50.59])` (to the window, pour out, gone) | the white dress crosses the room and pours out through the open sash, the curtains blow in after her | 57.90 [S 49.90] she pours out | 300 | a sucking water rush through the sash on "window" |
| 22 | 58.40-59.86 | 50.39-51.55 | L42 | THE FLOOD (#15): `YARD.cam.her` with z 9.5 -> 9.7, `LL.yard(c, t, { water: 1, rain: 1, night: 1 })` + her through `LL.wade(..., { reflect: 1, walk })` sinking: Y -= 1.2 e(shot) | the white dress in the flood, her reflection broken in sliding bands; she sinks and the water closes over her (wake rings) | 58.93 [S 50.92] she sinks | 400 | far splash on "flood"; running water |
| 23 | 59.86-61.67 | 51.55-53.21 | L25 | `NU.cam.crib` (above the rail, down on his face) push 0.1 m, nursery open 1, rain 1, hand 1, blanketWet 1, hallKey 1, baby group rotating 0 -> -3 deg over e(60.82 [S 52.52], 61.32 [S 53.02]) (he stirs) | Mateo asleep; the dark wet spot beside him; my shadow slides in from the left | 60.82 [S 52.52] he stirs | 400 | requinto A3/E4 at 60.65 [S 52.34]; baby exhale at 61.32 [S 53.01] |
| 24 | 61.67-65.39 | 53.21-56.93 | L26 | PRINT INSERT (sheet 14): `NU.cam.hand` with x 0.25 -> 0.32, z 3.0 -> 3.45, nursery open 1, wet 1, rain 1, hand 1, puddle 1, prints 1, hallLight 0.9, hallKey 1, rosaryWarm 1, rosaryK 1.2, printRake `lin(61.96 [S 53.50], 63.87 [S 55.41])`, printDrop 1 | her print (darker than her hand was), light rakes across it on "handprint"; the push runs along the long fingers to the beads on "Right up to the beads"; the fingertips stop at the beads | 61.96 [S 53.50] the rake; 63.82 [S 55.36] the push | 400 | two bead clicks at 64.50 [S 56.04]; bowed E3 out |
| 25 | 65.39-68.88 | - | L27 | mood dawn. sheet 16: cam `{ x: 0.1, y: 1.1, z: 1.6 -> 1.75, h0: 900 }`, nursery dawn, open 0.15, wet 0.6, prints 0.3, puddle 0.6 | me floorSit against the crib, Mateo in the crook of my arm (hold "cradle"); Mom (coat 1, clutch 0) walks in and lowers the rosary loop over my head: me `rosary: e(66.70, 68.43)`, her hands on `m.rosaryGrip` via `LL.localOf` | 66.67 the loop comes down | 300 | requinto C4 pluck at 67.10 |
| 26 | 68.88-71.29 | - | L28 | mood dawn. cam `{ x: -0.2, y: 1.5, z: 2.4 -> 2.55, h0: 820 }` (Mom's face; my head + the rosary low in frame) | Mom holds eye contact through the line (no blink); after 70.44 she glances to the window (look -0.8 over 0.5 s); DANGER: the curtain stirs as she looks | 70.44 she looks at the window | 300 | dry; score off at 70.94 |
| 27 | 71.29-74.95 | 56.93-60.49 | L29 | mood night. THE LATCH (present, v6b close): `LL.latchClose(t, { turn: e(73.87 [S 59.52], 74.17 [S 59.82]) })`, full frame: the two meeting rails across the middle, rain on the glass above and below, the cold window light along the rails' top edges; camera: the picture scales 1.0 -> 1.05 about (470, 1000) | MY hand (maroon cuff, from the lower right) turns the brass lock's lever on "locked": the crescent swings up into its keeper (a glint as it seats); rain running down the glass behind it | 73.87 [S 59.52] the latch turns | 330 | the latch click at 74.17 [S 59.82]; rain on glass |
| 28 | 74.95-77.58 | 60.49-63.13 | L31 | THE LAST SHOT (the plant's camera, crop and corner): NVFULL, s 1.00 -> 1.03 EXACTLY as 08, `LL.nvScreen(t, { state: "empty", cam: NU.cam.corner, blow: 0.22, meter: lerp(1.0, 0, e(76.05 [S 61.60], 76.20 [S 61.75])), lurk: e(76.05 [S 61.60], 76.40 [S 61.95]) * 0.85, lurkEdge: e(76.05 [S 61.60], 76.40 [S 61.95]) })` | the feed stays LIVE (REC dot blinking, rain moving on the glass); on "quiet" the on-screen meter drops to ZERO and she is there in exactly the plant's spot, the edge of her sleeve brightened so it reads on first view; readable ~1 s, then HARD CUT | 76.05 [S 61.60] meter to zero, she appears; HARD CUT at 77.58 [S 63.13] | 150 | "quiet" dry; rain only (on the feed's speaker); hard cut 77.58 [S 63.13], no tail |

## Where Sol's review and the must-haves went

| Item | Shots | How |
|---|---|---|
| 7.1 clear the path, window by 0:19, cry ~0:20 | 02-08 | flashback gone; one family image (02), the rosary (03, L32 long only), heater -> sash -> flood (04-06); window 16.43 s, cry 21.47 s posted (long) |
| 7.2 the brother's last-second action, the impossible sound | 17-20 | the doorway shows her and the baby together (17); the reach close (19): fingertip, cheek, my hand pulls the beads between them, one bead catches + clicks taut; the scream in the room (20), "miles away" |
| 7.3 the rule before the name; rebuilt #01/#02 | 01 | one hook shot: the grip + bezel, the TIGHT feed (bigger crib + swaddle, Mateo 1.5x), her white arm moving over the rail from 0.30 s (over it by 1.68 s = 1.5 s posted); cut straight to L03 |
| 7.4 the monitor as a chain of discoveries | 07-13 | crackle (07), "Ay mis hijos" on the plant feed (08), volume up / quieter (09, long), open-floor prints + the one still filling (10-11), the sleeve crossing replaces L19 (11), bend + the lens turn held just long enough (12-13), run with the fading cry (14-15), the unit set down outside the door, the door in one motion (16-17) |
| 7.5 the last frame worth looking for twice | 08, 28 | the corner feed (`NURSERY.cam.corner`: the left window corner fully visible), her sliver behind the left curtain at ~1/5 across, held >= 1 s with the curtain edge moving; the end uses the same camera, crop and corner, the sleeve edge brightened (`lurkEdge`), REC dot + rain live, the meter to zero, ~1 s, hard cut |
| 7.6 phone clarity | 10, 11, 19 | prints moved into the open floor with a pale moving wet edge (`printFill`); the reach close keeps fingertip, bead and cheek in the middle half; check approach / contact / release at 30 fps for one-frame jumps |
| 7.7 post copy, cover, pinned comment | - | not in the picture: for the post pack (`docs/rules/posting.md`): copy "The quieter the crying, the closer she is. La Llorona, as Mom told it.", cover = the rebuilt monitor frame (01), pin "What did your abuela say it meant if La Llorona sounded far away?" |
| 8 the 58-second cut | short table | own timing; drops L15, L27, L28, L32; L39 silent; the scream gap and the post-L37 silence at full length |
| 9 the finger stops one bead short; the scream from inches sounds like miles | 17-20 | exactly as written there, see the rows |
| must: prints in the open floor | 10, 11 | lib `PRINTS_MID` |
| must: a dark wet spot on the blanket | 17-19, 23 | `blanketWet` / `reachClose({ spot })` |
| must: clumped wet hair | 17, 18, 20 | the clumped wet ropes over the rail (17, 18) and two clumped ropes hanging into the reach close (19); the separate rail clumps were cut (they read as glitches) |
| must: one warm hall light, a cold window rim | 17-20, 23, 24 | `hallKey` (one warm sliver over the baby + bead loop), `rim` (cold window edge + crib end) |
| must: two close-ups of her | 13, 19 | the lens turn; the reach |

Dropped from v4/v5: the María flashback and legend shots, the cut-backs, Mom's rule L17, L19/L22/L23/L24/L30/L34/L35,
the front-door shots, the v5 touch insert and scream close-up (the reach close and the profile scream replace them).

## Lib changes (tools/svg2d/lib/legend-llorona.mjs, header "v5/v6")

- `nvScreen`: state `reach` (hook: tight feed `NURSERY.cam.hook`, her arm over the rail via `lloronaCrib`, u 0..1);
  opts `cam` (feed camera override), `meter` 0..5 (on-screen sound meter), `lurk` / `lurkEdge` (the plant),
  `printFill`, `babyK`, `oldFeed` (draft-1 framing, unused).
- `NURSERY.cam.hook`, `NURSERY.cam.corner`; `LURK` (her spot behind the left curtain); `PRINTS_MID` (the open-floor track).
- `nursery`: `lurk`, `lurkEdge`, `printFill` (+ `printPath: "straight"` for the old track), `blanketWet`, `hallKey`, `rim`,
  `latch` (sash lock 0 open .. 1 locked; window closed), `rosaryFlare`, `rosaryKick`, `herHand.lift`, herHand without a print.
- `lloronaCrib(c, t, { nv, grip, reach, touch, recoil, scream, stick, drip, tilt, dx, lean, babyK })` -> { back, front, head, hand }.
- `reachClose(t, { reach, drip, spot, pull, taut, click, recoil })` + `REACH` (the composition's points).
- v6b/v6c (the coordinator's sheet notes): `screamClose(t, { jerk, scream, recoil })` (shot 20, v6c: backlit by the
  window, a dark rim-lit silhouette; the wet clumps over her face part on the jerk to show a pale stretched jaw and a tall
  irregular black mouth; water flies off the hair; one dark clawed hand); `clawHand({ dark })`;
  `sashClose(t, { lift, hand })` (05: my hand lifts the sash, the wash rushing through the gap); `latchClose(t, { turn })`
  (27: the brass lock big, my hand turning it, rain on the glass, cold light); `clawHand(x, y, rot, k, { bend, curl,
  point, spread })` (her hand close: two bent joints, wet highlights, placed by the index fingertip); `reachClose`
  rebuilt (19: his head turned cheek-up, her index comes DOWN, the strand runs sideways between fingertip and cheek;
  `REACH` holds the points); `baby({ headRot })`; `lloronaCrib` `stick` is now ignored (the rail clumps are gone).
- `lloronaExit(c, t, u, { open })`; `lloronaClose({ scream })`; `llorona({ scream })` (profile: jaw edge + black opening);
  `baby({ wet })`; `rosary({ flare })`; `footprint({ fill, t })`.

## Unsure (decide at the animatic)

- The hook feed: the tight framing reads at phone width in my stills; her head sits at the top edge of the feed. If
  frame 0 must keep the approved v2 tableau instead, `nvScreen` keeps `state: "bend"` and only the arm move is new.
- The plant sliver is narrow on purpose (~45 px of 1080 at s 1.0). Judge it on a 360 px phone strip: findable if you
  look, missed if you don't. Raise `lurk` 0.35 -> 0.45 if nobody finds it; never move it.
- The scream (20) shows a pale jaw and a tall black mouth through the parted hair: the most of her face the film ever
  shows (no eyes, nose, lips or teeth). Judge it at 360 px on the animatic; if the mouth reads as an eye, narrow its top
  (`screamClose` mouth points), never add a feature.
- Length: the real takes read faster than the ~80 s estimate. Long 77.58 s at 1x = 69.27 s posted (Sol: about 1:22),
  short 56.4 s posted (Sol: 0:58). The long is NOT padded with silence to reach 80 s (Sol warns against stretches
  with nothing new); the holds that need time (the plant, the lens turn, the doorway silence, the scream gap, the
  latch, the end) got it. If the long must be ~80 s, slower re-reads of L12/L18/L21/L38 are the way, not gaps.
- The plant lands later than Sol's 0:21 / 0:15.5 marks because L03/L05/L12 run longer than Sol's lines: the first
  glimpse is shot 07 (the unit's screen, lurk 0.35), the full-frame plant is shot 08 (see Key times).
