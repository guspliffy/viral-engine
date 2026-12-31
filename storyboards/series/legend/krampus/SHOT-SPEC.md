# Krampus: SHOT SPEC for the board + rough draft (director -> builder, 3 Dec 2026)

Format: `docs/templates/SHOT-SPEC.md`. Story: `STORY.md` v2 (LOCKED: picture, words, order, tension decided there; its
"LENI:" speaker tags mean Resi). Every number below is decided. If a line is missing, two lines disagree, or a named API
does not exist, STOP and ask; never pick a look, pose, camera or beat yourself. What the libs cannot draw yet is in
**MISSING APIs** at the end (numbered), each with the fallback the rough draft uses until it lands.

## Header

**Files to create (pattern: `storyboards/series/legend/tiktik/tk.mjs` on branch `legend-tiktik`; copy the structure, not the shots):**
| file | job | copy from |
|---|---|---|
| `storyboards/series/legend/krampus/kr.mjs` | the board: voices, timeline, `shot("id", ...)` entries, captions; exports `W H FPS DUR HEAD TIMELINE parts draw probe LINE LINES` | `tk.mjs` (git show origin/legend-tiktik:...) |
| `storyboards/series/legend/krampus/kr-mix.mjs` | voices + music + sfx -> `out/legend-krampus/mix.wav` | `tk-mix.mjs` |
No per-board render/still/strip files: render with `tools/svg2d/board-render.mjs`, strips with `tools/svg2d/strips.mjs`,
stills with `tools/svg2d/render.mjs --stills` (commands in NOTES.md). Out dir `out/legend-krampus/`.
Libs (nothing else draws): `import * as K from "../../../../tools/svg2d/lib/legend-krampus-sets.mjs"` (KS),
`* as KP from ".../legend-krampus.mjs"` (people), `* as KB from ".../legend-krampus-beast.mjs"` (the creature),
`* as L from ".../legend.mjs"` (lerp, clamp, ease, tr, blinkAmt, mix), `{ align, phrases, captionSvg } from ".../captions.mjs"`.
Per frame: `K.resetIds(); KP.resetIds(); KB.resetIds()` once, first.

**Format.** 1080 x 1920, 30 fps, built on the 1x timeline; delivery `tools/svg2d/speed.mjs` 1.05x.
**Total 113.14 s at 1x = 107.75 s posted** (story estimated ~103; the real takes are longer, see NOTES).
42 story shots in 66 framings (24 second framings: 5b 6b 7b 7c 8b 10b 12b 13b 17b 18b 19b 21b 23b 24b 26b 32b 34b 35b 37b 38b 39b 42b 42c 42d), each its own `shot()` entry; first half (to 56.57 s) no framing over 2.5 s, second half none over 3.0 s (longest: 7 2.42, 23 2.56, 40 2.87).

**Voices (kr.mjs top, as tk.mjs).** VO = `out/legend-krampus/vo` (L01..L38 .wav + .words.json, tempo already x1.15).
Text from `lines.json` `lines` (captions use that text; `say` L08 is the voice spelling only). Silence trim as tk.mjs
(pauses >= 0.5 s under -55 dBFS shortened to 0.3 s) except `NOTRIM = ["L20", "L23", "L31", "L33", "L35", "L38"]`
(their pauses are the beat: "mask. / Masks", "said... / Fini", "Resi? / Come inside", the cut 36 -> 37, "end... / an
empty collar", "is... / grab it"). Trim cuts that result: L13, L17, L22, L28, L30 (one each). `ln.len` as tk.mjs
(last 1/30 s hop over rms 0.004, or the last word end). Resulting lengths: L01 1.98, L02 1.30, L03 1.58, L04 0.73,
L05 2.42, L06 2.73, L07 2.07, L08 2.37, L09 3.20, L10 3.32, L11 1.25, L12 2.47, L13 1.87, L14 1.37, L15 1.50, L16 2.30,
L17 1.73, L18 2.16, L19 1.17, L20 3.03, L21 1.70, L22 3.23, L23 2.26, L24 1.55, L25 2.54, L26 0.60, L27 1.70, L28 1.80,
L29 0.92, L30 2.73, L31 3.00, L32 1.07, L33 3.13, L34 2.59, L35 2.17, L36 2.07, L37 2.00, L38 4.30 s.
`GAP` (s after the previous line's end; L01 = s after t 0): L01 0.15, L02 0.45, L03 0.6, L04 0.8, L05 0.6, L06 0.7,
L07 0.45, L08 0.35, L09 0.8, L10 1.96, L11 0.55, L12 0.55, L13 0.8, L14 0.75, L15 0.5, L16 2.6, L17 0.5, L18 0.7,
L19 0.85, L20 0.5, L21 0.6, L22 0.5, L23 0.75, L24 0.55, L25 0.8, L26 0.7, L27 2.05, L28 0.3, L29 0.7, L30 0.7,
L31 2.28, L32 0.5, L33 1.7, L34 1.7, L35 0.6, L36 1.1, L37 0.55, L38 0.65. Minimum gap 0.3 s (L28). `DUR = L38.end + 1.35`.
Line starts (1x): L01 0.15, L02 2.58, L03 4.48, L04 6.87, L05 8.20, L06 11.32, L07 14.50, L08 16.92, L09 20.08,
L10 25.24, L11 29.12, L12 30.92, L13 34.18, L14 36.80, L15 38.67, L16 42.77, L17 45.56, L18 48.00, L19 51.00,
L20 52.67, L21 56.30, L22 58.50, L23 62.48, L24 65.29, L25 67.64, L26 70.88, L27 73.53, L28 75.53, L29 78.03,
L30 79.65, L31 84.66, L32 88.16, L33 90.93, L34 95.76, L35 98.95, L36 102.22, L37 104.84, L38 107.49.
If a computed start differs from this list by > 0.05 s, stop and report (the trim or the length did something else).
Word anchors: `WD(id, word, k)` = line start + the WRITTEN word's aligned start (as tk.mjs `wordAt`, apostrophes kept:
`you'll`, `there's`). The heard spellings ("crampus", "Rezzi", "Nicolás") never reach the screen.

**Shot anchors.** Each block's header gives the anchor expression; hang every shot on the last line that STARTED at or
before the shot's start (so tk's `ln.at - 0.12` clamp never fires); silent shots hang on the previous line.

**Board helpers (kr.mjs; no new look):**
- COPY VERBATIM from `storyboards/series/legend/krampus/combined-sheets.mjs` (the approved v3 sheets): `cl`, `reset`,
  `camX`, `camY`, `krBox`, `chainRun`, `step1`, `frame0(t)`, `RESI_RX`, `KR`, `KC`, `GAP`, `LINK_K`, `heldLayout`, `HELD`,
  `held(t)`, `flat`, `NIK`, and the bodies of `cell9`, `cell21`, `cell24`, `cell33`, `cell35`, `cell39` renamed `c9 c21 c24
  c33 c35 c39` with ONE added argument `o = {}` whose keys are merged LAST into the KB / KP / K state objects of that
  cell (`{ ...st, ...o.kr }`, `{ ...resiSt, ...o.resi }`, `{ ...setSt, ...o.set }`, `o.cam` replaces the camera). Strip
  `film()` from the copies (the board adds it once per frame). Import `CLIMB_FIT` from `./kb-sheets.mjs` as the sheet does.
- `placeBy(drawFn, st, key, [x, y], t)`: draw once at x 0, y 0, read `anchors[key]` (KP) or `screen[key]` (KB), draw
  again moved so that point lands on [x, y] (px in the group it is drawn in). Used wherever a block says "by anchor".
- `E(v) = L.ease(L.clamp(v))`; `TR = L.tr` (keys [[u, v, ease?], ...]); u = seconds since the shot's start, T = 1x time.
- `film = K.vignette(0.3) + K.grade()` on every frame (night AND morning; the sheets carry it) except 42d (black).
- Frame: `<svg ...>${K.defs()}${pic}${film}` + caption layer + `</svg>` (tk.mjs `frame()` with `K.*` in place of `TS.*`).
- Draw order inside a shot: set back -> chains on the floor -> figures far to near -> set front/banister/hands -> light pools.
- Breath: every KP figure `breathe: 1` and the KB creature `steam: 1`, all with `t: T` (continuous across cuts) unless a block says 0.
- Blinks: KP `blink: L.blinkAmt(T, [times])` with the times a block names; no other blinks.
- Light: KS sets take `threat` (block value) -> `K.mood(threat)`; KP `light` and KB `light` as each block says. The
  creature's face is always lit on ONE side (rim) and in shade on the other (KB default shade with the block's `key`).
- Faces: register a face circle `face(x, y, r)` (screen px) for every visible face, as tk.mjs, so probe/framecheck can test captions.

**Captions (spoken words only, no other lettering of ours).** `captionSvg` with `OPT = { key: KEY, keyColor: "#ffc04a",
maxFs: 74, width: 940, wrapAt: 19, reveal: true }`, `KEY = /chain|real|third|basket|asleep|collar|obeyed/i`. Centre y =
the block's `capY` (fixed per framing, in the free zone: TikTok's top bar ends at y 160, its side buttons sit x > 950,
y 900-1500, its caption bar y > 1640; so capY is 300-460 or 1300-1560). Phrase splits (`CAPS`, `|` = new phrase; lines
not listed use tk.mjs `capText`): L05 "And tonight,|it wasn't coming for Resi." · L06 "Earlier that night,|the village
Nikolaus came to visit." · L08 "And the other end is always|in Saint Nicholas's hand." · L09 "Whoever holds the
chain...|the devil obeys." · L10 "Someone broke Grandma's vase...|and lied about it." · L12 "But Resi had broken it.|And
she said nothing." · L13 "Two chains.|Two Krampuses." · L16 "Papa!|There's a third one!" · L17 "There's nobody
there.|Bed." · L18 "But the line in the snow|led to their door." · L20 "It wasn't a mask.|Masks don't breathe." · L22
"That basket is for bad children.|They never come back." · L23 "And the book had said...|Fini." · L25 "It was me!|I
broke the vase!" · L30 "She led it out into the snow.|And she held on." · L31 "Resi?|Come inside, sweetheart.|You'll
freeze." · L33 "It was waiting for one thing.|For her to let go." · L34 "In the morning,|the chain was still in her
fist." · L35 "On the other end...|an empty collar." · L38 "If nobody is...|grab it.|And never let go."
Rule CUT: a phrase is drawn only inside the framing where its first word is spoken (every `b`/`c` cut above sits on a
phrase start, so the old phrase is gone at the cut and the new one reveals word by word); a line's tail (+0.3 s) never
runs into the next shot (tk.mjs `holdEnd`). Never over a face: the caption box (tk.mjs `capBox`) misses every face circle.

**Music (Sol `SOL-MUSIC.md`, pieces M01-M13 NOT rendered yet; kr-mix plays them when they exist).** Sol's cue rows were
written on the story's posted times; the pieces are rendered to THESE 1x windows (rests stretched, never the notes):
| piece | 1x in -> out | shots | notes |
|---|---|---|---|
| M01 | 0.00 -> 10.97 | 1-5b | score silence 6.27-8.00 (shot 4), hard cut at 6.27 |
| M02 | 10.97 -> 23.58 | 6-8b | door attack at 10.97; FAMILY from 11.37, muted on beat 3; tug accent 20.03 |
| M03 | 23.58 -> 24.84 | 9 | decay inside the shot |
| M04 | 24.84 -> 36.35 | 10-13b | release before 36.35 |
| M05 | 36.35 -> 40.47 | 14-15 | dies at the stare |
| full silence | 40.47 -> 42.57 | 16 | whole mix muted |
| score silence | 42.57 -> 45.36 | 17-17b | |
| M06 | 45.36 -> 47.70 | 18-18b | |
| M07 | 47.70 -> 65.14 | 19-24b | handle contact 57.95 (shot 22), name lands 64.27 ("Fini.") |
| score silence | 65.14 -> 70.48 | 25-26b | cut every tail at 65.14 |
| M08 | 70.48 -> 75.33 | 27-29 | bells 70.48 / 70.68 / 71.08; cut mid-run exactly at 75.33 |
| score silence | 75.33 -> 79.45 | 30-31 | |
| M09 | 79.45 -> 84.36 | 32-33 | jerk accent 80.86 (32b u 0.1) |
| M10 | 84.36 -> 95.06 | 34-37b | FAMILY at 84.36, FAMILY turned at 87.96 (35), chain stroke 94.66 (37b u 0.5), then full silence 95.06-95.36 |
| M11 | 95.36 -> 98.70 | 38-38b | |
| M12 | 98.70 -> 101.72 | 39-39b | |
| M13 | 101.72 -> 107.54 | 40-42 | sting + choke on the first visible link (42 u 0.4) |
| score silence | 107.54 -> 112.14 | 42-42c | voice + chain scrape only |
| full silence | 112.14 -> 113.14 | 42d | black |
Score at 0.45 under speech, 0.7 in gaps; voices 1.0; master `loudnorm=I=-14:TP=-1.5` (tk-mix).

**SFX (library ids exist; none approved by ear: ALL behind one switch `PENDING = true` in kr-mix, Jonny judges).**
| sfx | id | 1x times (gain) |
|---|---|---|
| rusty bell | `ax-bell` | 0.05 (0.8), 3.45 (0.4), 23.70 far (0.3), 36.40 (0.6), 98.80 far (0.3) |
| chain on wood | `wa-chain` | 0.40 (0.7, the step), 4.40 / 4.85 / 5.30 / 5.75 (0.5, link pulls), 107.54 (0.8), 108.0-111.8 scrape bed (0.35) |
| hoof on wood | `step-wood` | 6.47 (0.8, hoof stops), 8.20 / 8.75 (0.5, it moves on), 80.86 (0.6) |
| frost | `yo-frost` | 6.70 -> 8.00 (0.4) |
| breath | `low-breath` | 7.75 (0.5, after "is real"), 52.75 + 54.10 (0.6, shot 21 nostril flares) |
| cowbells | `sheep-bells` | 10.97 -> 12.60 (0.8), 33.78 -> 36.35 fading (0.5 -> 0) |
| roar (costumes) | `bear-roar` | 10.97 (0.5, one short roar, len 0.8) |
| chain taut | `wa-chain` | 20.03 (0.8, Nikolaus's tug), 75.33 (1.0, the stop), 80.86 (0.9, the jerk) |
| door creak | `wood-door-creak` | 50.70 (0.6, her door), 62.08 (0.7, Fini's door), 95.40 (0.5, morning door) |
| sniff | `sniff` | 56.10 / 56.80 (0.5) |
| growl | `bear-growl` | 77.70 (0.5), 89.70 (0.5, 35b) |
| roar (creature) | `bear-roar` | 71.93 (0.9, the charge) |
| wind | `winter-wind` | 82.78 -> 95.06 bed (0.25), 98.70 -> 101.72 (0.2) |
| church bell far | `chapel-bell` | 95.50 (0.4) |
| bells + chains outside | `ax-bell` + `wa-chain` | 101.80 -> 107.40, 6 hits rising 0.2 -> 0.6 |
The echo in 35b is the voice itself: L31's "freeze." (its own word times) replayed at 89.50, gain 0.5, `aecho=0.8:0.7:180:0.5`.

**Render order of work (phase card "Board + rough draft"):** stills of each framing's first + middle frame -> fix framing
numbers ONLY where a CHECK fails -> draft render -> mix -> mux -> 12 fps strips of every shot -> precheck -> send for the
story check. At most 3 check-fix rounds.

---

## Shot blocks (times 1x; [posted = 1x / 1.05])

### 0-11 s: the hook (each shot closer, all in the house)

```
SHOT 1  0.00-2.33 s [0.00]  anchor 0  (L01 "If a Krampus walks into your house tonight...")
STORY: a horned black thing is climbing the stairs on all fours in a sleeping girl's house, its chain trailing behind it.
BEFORE NEXT BEAT: Resi's eyes open (step1 = 1 from 0.7 s) and the creature on the stairs, 1.6 s clear.
WHERE: SET 1 cutaway: frame0(T) EXACTLY (combined-sheets: KS.cutaway(K.push6(t), t, { kr: 0, resi: 0 }), KB climb on the set's slots with CLIMB_FIT, KP.resi "bed" at (160, 836) k 2.6 clipped at x 344).
LOOKS: Resi eyes open toward the door at 0.4-0.7 s, because the step on the stairs (the one onset).
ACTING: as frame0: the set's step (hoof lands + the chain slides one tread) 0.4 -> 0.7 s ease out; Resi eyeOpen = step1(T); creature steam 1.
PROPS: creature chain via the set's chainPath (plumb, down the treads, end ring flat on the ground floor = FREE end); newel cowbell; Resi's lamp.
CAMERA: K.push6(T) (6 % push over 2.4 s, ease inOut; continues to the cut). capY 300 (over the roof).
LIGHT/LOOK: cutaway threat 0.3 (the set default), KB light "hall" key [-0.9, 0.25], KP light "warm"; as frame0-full-v3.
SOUND: M01 Sting -> hold (KRAMPUS on frame 0: bell 0.00 / 0.30 / 0.90); sfx ax-bell 0.05, wa-chain 0.40.
REF: frame0-full-v3.png, frame0-strip-v3.jpg.
NOT: no title, banner or logo, no lettering but the caption; no second motion onset before 0.8 s; do not move a single frame0 number.
CHECK: frame 0 still = frame0-full-v3 (pixel diff only from the grade); strip 0-1.0 s: one onset at 0.4 s; caption box clear of Resi's face and the creature's head; mean lum >= 25 %.
```

```
SHOT 2  2.33-4.23 s [2.22]  anchor L01.end + 0.2  (L02 "...look who's holding his chain.")
STORY: Resi is awake, hiding under her blanket, staring at the light under her door.
BEFORE NEXT BEAT: her eyes over the blanket edge and the bright strip under the door in one frame, 1.0 s.
WHERE: SET 2 resiRoom view "room" as the background, camera K.frame({ x: 760, y: 1390, z: 2.4 }) (the door's bottom and its light strip across the upper right); KP.resi pose "bed2" in SCREEN px in front of it by anchor: head at (330, 1180), k 15 (head 315 px wide), faces right (flip 1), view 3q (40).
LOOKS: Resi look 0.7 (to the door, screen right), lookY 0.1, whole shot, because the light strip and the steps; blink at T 3.55.
ACTING: bed2 (both hands H3 on the blanket band, pulled up to the nose); hold 1 (breath held) from u 0; tremble 0.3; bandUp 1 -> 1.15 over u 1.2-1.5 (she pulls it higher on "chain").
PROPS: her amber blanket (KP); the door strip is the set's.
CAMERA: push the whole frame 1 -> 1.06 about (600, 1100), ease inOut over the shot. capY 420.
LIGHT/LOOK: resiRoom threat 0.5; KP light "warm" (lamp side screen left, key -1).
SOUND: M01 Hold (viola E-flat 4 + one choked bell); sfx ax-bell 3.45 (0.4).
REF: people-poses-v2 "Resi bed 2"; sets-sheet-v2 SET 2 room.
NOT: no creature or shadow under the door yet; no second blink.
CHECK: eyes and strip both inside the frame (eyes y 1100-1250, strip y 400-900); caption box clear of the face circle (r 180).
```

```
SHOT 3  4.23-6.27 s [4.03]  anchor L02.end + 0.35  (L03 "Because the one nobody holds...")
STORY: the end of the chain crawls up the stairs by itself; nobody is holding it.
BEFORE NEXT BEAT: the end ring 240 px across, on the second step, lit, 0.5 s.
WHERE: SET 3 stairsLow (K.CAM.stairsLow), no figures.
LOOKS: none.
ACTING: chainUp in 4 pulls synced to the chain strokes: TR([[0,0],[0.15,0.08],[0.45,0.08],[0.6,0.16],[0.9,0.16],[1.05,0.24],[1.35,0.24],[1.5,0.32],[2.04,0.32]], u) (each pull ease out).
PROPS: the creature chain (KB via the set's chain hook), end ring nearest and biggest.
CAMERA: hold K.CAM.stairsLow + push 1 -> 1.05 about (540, 1300) over the shot. capY 360.
LIGHT/LOOK: stairsLow threat 0.6.
SOUND: M01 Build (cello strokes D3-Eb3-Ab3); sfx wa-chain 4.40 / 4.85 / 5.30 / 5.75 (one per pull).
REF: sets-sheet-v2 SET 3 stairsLow; FABLE-CHECK item 10 (S at 35 deg, 6-8 links readable).
NOT: no hand, no figure; the chain never glides smoothly (pulls and rests); not a stack of rings.
CHECK: strip: 4 pulls at u 0, 0.45, 0.9, 1.35; ring >= 240 px at u 0; caption clear of the ring.
```

```
SHOT 4  6.27-8.00 s [5.97]  anchor L03.end + 0.2  (L04 "...is real.")
STORY: a black cloven hoof steps into the light under her door and stops; frost spreads toward us.
BEFORE NEXT BEAT: the hoof standing in the strip and frost over 300 px of floor, 0.5 s.
WHERE: SET 2 resiRoom view "gap" (K.CAM.resiGap): 90 px strip, hoof 216 px wide (KB hoofGapSvg via the hook), two leg shadows.
LOOKS: none.
ACTING: hoof 0 -> 0.5 over u 0.0-0.35 (enters from the right, ease out: stops at 6.62); shadow 1; frost 0 -> 1 over u 0.4-1.73 (linear).
PROPS: hoof (KB, cuff blades hanging into the light).
CAMERA: push 1 -> 1.08 about (540, 980), ease out over the shot. capY 1420.
LIGHT/LOOK: resiGap threat 0.7.
SOUND: score silence (hard cut at 6.27); sfx step-wood 6.47, yo-frost 6.70-8.00, low-breath 7.75.
REF: sets-sheet-v2 SET 2 gap; FABLE-CHECK item 26.
NOT: no music; the hoof never pops in (it slides in from the frame edge); no full figure.
CHECK: hoof still from u 0.35 (<= 1 px drift); frost front moves every frame u 0.4-1.73.
```

```
SHOT 5  8.00-9.07 s [7.62]  anchor L04.end + 0.4  (L05 "And tonight,")
STORY: the hoof moves on past her door.
BEFORE NEXT BEAT: the hoof leaving the strip by the left edge.
WHERE: SET 2 view "gap", same camera as the end of 4 (push value 1.08 held).
LOOKS: none.
ACTING: hoof 0.5 -> 1 over u 0.1-1.0 (ease in: it steps off), shadow 1 -> 0 over u 0.6-1.0; frost stays 1.
PROPS: hoof.
CAMERA: hold at 1.08 about (540, 980). capY 1420.
LIGHT/LOOK: resiGap threat 0.7.
SOUND: M01 Hold; sfx step-wood 8.20, 8.75.
REF: sets-sheet-v2 SET 2 gap.
NOT: no cut while the hoof is mid-pop; frost does not melt.
CHECK: no jump at the 4 -> 5 cut (same framing, hoof continuous at 0.5).
```

```
SHOT 5b  9.07-10.97 s [8.64]  anchor WD(L05, "it") - 0.12  (L05 "it wasn't coming for Resi.")
STORY: Resi's eyes follow the sound past her door, toward her little brother's room.
BEFORE NEXT BEAT: her eyes turned fully left (toward the hall, Fini's side), 0.6 s.
WHERE: as shot 2 (resiRoom room, K.frame({ x: 760, y: 1390, z: 2.4 }), Resi bed2 by anchor head (330, 1180), k 15).
LOOKS: Resi look 0.7 -> -0.9 over u 0.2-1.3 (ease inOut), because the hoof steps go past toward Fini's door; headTurn 0 -> -12 over the same span; blink at T 10.55.
ACTING: hold 1; bandUp 1.15; brow 0.6 (inner brows up).
PROPS: blanket.
CAMERA: push 1.06 -> 1.1 about (600, 1100). capY 420.
LIGHT/LOOK: resiRoom threat 0.6; KP "warm".
SOUND: M01 Hold (second door approach in the rest).
REF: people-poses-v2 "Resi bed 2".
NOT: she does not sit up; no creature.
CHECK: pupils travel every frame u 0.2-1.3; caption clear of the face circle.
```

### 11-24 s: earlier that night, the Nikolaus visit

```
SHOT 6  10.97-12.36 s [10.44]  anchor L05.end + 0.35  (L06 "Earlier that night,")
STORY: the front door bursts open and two masked Krampuses lunge in roaring; little Fini dives behind his sister.
BEFORE NEXT BEAT: both costumes inside, mid-lunge, Fini half hidden behind Resi, 0.4 s.
WHERE: SET 6 stube (K.CAM.stube, warm). costumeA by anchor collar at (420, 1080), feet y 1470, k 2.5, view 3q (faces right); costumeB in the doorway behind it, feet (200, 1440), k 2.3, view 3q (faces right); Resi feet (770, 1460), k 2.4, view 3q flip -1 (faces left); Fini feet x 640 -> 830 over u 0.1-0.6 (ease out), y 1462, k 2.4, flip -1; Papa feet (960, 1440), k 2.5, flip -1, pose stand.
LOOKS: Resi and Papa look at the costumes (look -0.8), because the roar; Fini lookY 0 at A until u 0.5, then hide 1.
ACTING: stube door 0.4 -> 1 over u 0-0.3 (MISSING 3; the cut lands mid-swing); costumeA lunge 0.3 -> 1 over u 0-0.5 then 1, bellSwing 1, tongueFlap 1; costumeB lunge 0 -> 0.8 over u 0.1-0.6, bellSwing 1; Fini pose hide, hide 0 -> 1 over u 0.3-0.6; Resi step pose (arm L behind her to shield him); Papa lean -6.
PROPS: costume cowbells, rod A (tool 1), basket B (tool 1); both chains from the collars run out of the door to the left (to Nikolaus, held: KP.chainBetween from each collar anchor to (40, 1150)).
CAMERA: hold K.CAM.stube; 3 % push about (450, 1200) over the shot. capY 380.
LIGHT/LOOK: stube threat -1 (warm) with the night lane in the door; snow 0 -> 1 over u 0-0.4; KP light "warm".
SOUND: M02 Sting -> calm (horn + viola D/A on the door, FAMILY from 11.37); sfx sheep-bells 10.97-12.60, bear-roar 10.97 (0.5).
REF: people-poses-v2 "A 6 lunge", "B 6 lunge", "Fini 6", "Resi 6"; sets-sheet-v2 SET 6 warm.
NOT: the costumes never touch a child; no real Krampus here; masks stay on (maskUp 0).
CHECK: frame 1 already mid-action (door >= 0.4, A lunge >= 0.3: a cut on action); Fini's feet on the floor line while he moves (no float).
```

```
SHOT 6b  12.36-14.35 s [11.77]  anchor WD(L06, "the") - 0.12  (L06 "the village Nikolaus came to visit.")
STORY: behind the masks, the village Nikolaus steps in with his staff and golden book.
BEFORE NEXT BEAT: Nikolaus whole in the doorway, staff planted, chains in his left fist, 0.8 s.
WHERE: SET 6 stube, K.frame({ x: 330, y: 1130, z: 1.55 }); Nikolaus pose "door" at the set slot feet (300, 1430), k 2.2, view 3q (faces right); costumeA back at feet (560, 1470), k 2.5, view 3q (faces right), its back/shoulder in the right foreground; costumeB feet (150, 1450), k 2.3 beside him, view 3q.
LOOKS: Nikolaus looks into the room at the children (look 0.6), because he has come for them.
ACTING: Nikolaus steps in: feet x 250 -> 300 over u 0-0.5 (ease out), staff planted at u 0.5; costume A lunge 1 -> 0.6 (pulled back), bellSwing 0.6.
PROPS: crozier in his right hand, golden book under the left arm, both chains from his left fist (anchors ringA/ringB, st.chainTo = the two collar anchors); all held.
CAMERA: push 1 -> 1.05 about (330, 1100) over the shot. capY 360.
LIGHT/LOOK: stube threat -1; KP light "warm".
SOUND: M02 calm (zither p).
REF: people-poses-v2 "Nik 6".
NOT: no wink yet; the chains never end in the air (fist -> collar, sagging 15 cm).
CHECK: both chain ends on a collar anchor every frame (<= 2 px); Nikolaus's feet on the sill line y 1430.
```

```
SHOT 7  14.35-16.77 s [13.67]  anchor L06.end + 0.3  (L07 "Every Krampus wears a chain.")
STORY: each costume Krampus has an iron collar with a chain.
BEFORE NEXT BEAT: both collars and both chains leaving them to the left, 0.6 s.
WHERE: SCREEN px over SET 6 stube background K.frame({ x: 600, y: 760, z: 2.6 }) (wall, Rute, coat pegs). costumeB by anchor collar at (330, 1060), k 9, view 3q (faces right); costumeA by anchor collar at (760, 940), k 9, view 3q flip -1 (faces left) (both masks fill the upper half).
LOOKS: the masks' eye holes look at each other (eyesIn 0.5), because they wait for the order.
ACTING: A shake 0.2 (restless), B bellSwing 0.3; collarRide 0 -> 2 (the collar tugs) at u 1.6-1.9.
PROPS: two chains (KP.chainBetween, links 4 x 2.6, #cfd6e4) from each collar anchor to the left frame edge at (-20, 1240) and (-20, 1300), sag 12.
CAMERA: pan the screen group x +0 -> -120 over u 0.4-2.42 (ease inOut: the camera starts to travel along the chains). capY 1460.
LIGHT/LOOK: stube threat -1; KP light "warm".
SOUND: M02 Hold (open D/A plucks); sfx wa-chain 16.12 (0.4, on "chain").
REF: people-poses-v2 "A 8", "B 11"; FABLE-CHECK item 22 (key-ring chains).
NOT: no rings stacked in a column; masks stay on.
CHECK: chain ends on the collar anchors every frame; caption box (y 1374-1546) clear of both masks.
```

```
SHOT 7b  16.77-17.79 s [15.97]  anchor L08.at - 0.15  (L08 "And the other end is always")
STORY: we follow the two chains across the room.
BEFORE NEXT BEAT: the two chains running side by side to the left edge, glinting, 0.3 s.
WHERE: SET 6 stube K.frame({ x: 330, y: 1100, z: 2.2 }) panning; the two chains as KP.chainBetween in set px from (600, 1180) and (600, 1220) to Nikolaus's fist anchor (from KP.nikolaus pose "fist" at the slot (300, 1430), k 2.2, view 3q, drawn but only its fist and sleeve in frame at the end).
LOOKS: none.
ACTING: chains sag 15 -> 12 at u 0.6 (a small tug from the fist).
PROPS: the two chains, held at both ends.
CAMERA: cam x 520 -> 330 over u 0-1.02 (ease inOut), z 2.2. capY 1460.
LIGHT/LOOK: stube threat -1.
SOUND: M02 Hold.
REF: people-poses-v2 "Nik 7".
NOT: no cut to a different scale before the fist; never a chain end in the air.
CHECK: the camera moves every frame; both chains continuous across the frame.
```

```
SHOT 7c  17.79-19.58 s [16.94]  anchor WD(L08, "in") - 0.12  (L08 "in Saint Nicholas's hand.")
STORY: both chains end in Saint Nicholas's gloved fist.
BEFORE NEXT BEAT: the fist 650 px wide, centred, both rings inside it, 1.0 s.
WHERE: SCREEN px: KP.nikolaus pose "fist", by anchor fist at (540, 1000), k = 650 / (fist width in cm, 13) = 50 (FABLE item 22: fist 650 px, y 900-1100, thumb across); background SET 6 stube K.frame({ x: 300, y: 900, z: 3.2 }).
LOOKS: none (his face out of frame).
ACTING: the fist tightens: KP tug 0 -> 0.15 at u 0.9-1.1 (the knuckles shift 10 px).
PROPS: both rings inside the fist, the chains leaving side by side to screen right (st.chainTo = [{x:1120,y:1060},{x:1120,y:1120}]).
CAMERA: push 1 -> 1.04 about (540, 1000). capY 1460.
LIGHT/LOOK: stube threat -1; KP light "warm".
SOUND: M02 Hold.
REF: FABLE-CHECK item 22 "Shot 7"; people-poses-v2 "Nik 7".
NOT: no frilly blob in a corner; simple glove hand (palm + thumb + lobes), no finger detail.
CHECK: fist width 600-700 px; fist centre y 900-1100.
```

```
SHOT 8  19.58-21.83 s [18.65]  anchor L08.end + 0.3  (L09 "Whoever holds the chain...")
STORY: a costume Krampus lunges at Fini; Nikolaus tugs once; it freezes an inch from the boy.
BEFORE NEXT BEAT: the mask frozen 10 cm from Fini's face, the chain taut, 1.0 s.
WHERE: SET 6 stube K.frame({ x: 560, y: 1150, z: 1.6 }); Fini pose rigid feet (720, 1462), k 2.4, view 3q flip -1 (faces left); costumeA pose tug, feet x 470 -> 560 over u 0-0.45 (ease in) then held, y 1468, k 2.5, view 3q (faces right); Nikolaus pose fistTug feet (300, 1430), k 2.2, view 3q (left edge, from the knees up).
LOOKS: Fini at the mask (look -0.6, eyeOpen 1.45), because it lunges at him; Nikolaus at A.
ACTING: A lunge 0 -> 1 over u 0-0.45; Nikolaus tug 0 -> 1 at u 0.45-0.55 (fist snaps back 25); A freeze 1 from u 0.55 (lunge held, a 1 cm shudder 0.2 s); Fini rigid, lipTremble 0.6 from u 0.6.
PROPS: A's chain Nikolaus fist -> A collar: sag 15 -> 0 (taut, straight) at u 0.45-0.55; B's chain slack to frame left.
CAMERA: hold; 2 % shake for 0.15 s at u 0.5 (the tug). capY 380.
LIGHT/LOOK: stube threat -1; KP light "warm".
SOUND: M02 Sting -> calm (chain stroke + horn D3 at 20.03 = u 0.45); sfx wa-chain 20.03 (0.8).
REF: people-poses-v2 "A 8", "Fini 8", "Nik 8 tug".
NOT: the mask never touches Fini (gap >= 60 px on screen); no hit, no grab.
CHECK: chain straight while taut (u 0.55-2.25); mask-to-face gap 60-90 px from u 0.55.
```

```
SHOT 8b  21.83-23.58 s [20.79]  anchor WD(L09, "the", 1) - 0.15  (L09 "the devil obeys.")
STORY: Nikolaus winks: whoever holds the chain controls the devil (the rule Resi will use).
BEFORE NEXT BEAT: the wink closed and open again, chain in his fist, 0.4 s.
WHERE: SET 6 stube K.frame({ x: 300, y: 980, z: 2.6 }); Nikolaus pose wink, feet (300, 1430), k 2.2, view 3q (faces right): head and fist in frame.
LOOKS: Nikolaus looks into the lens-right (at Fini, off screen), because he plays to the children.
ACTING: wink 0 -> 1 -> 0 over u 0.5-0.75-1.0 (on "obeys"); talk from L09's envelope; headTilt 6.
PROPS: chains in his left fist (taut toward screen right, to the frozen A).
CAMERA: push 1 -> 1.05 about (300, 980). capY 1460.
LIGHT/LOOK: stube threat -1; KP light "warm".
SOUND: M02 rest under the rule.
REF: people-poses-v2 "Nik 8 wink".
NOT: no smile on the costumes; his mouth moves only while L09 sounds.
CHECK: wink frames u 0.5-1.0 only; caption below his beard (box y >= 1370).
```

```
SHOT 9  23.58-24.84 s [22.46]  anchor L09.end + 0.3  (silent, 1.26 s = 1.2 s posted; hang on L09)
STORY: far out in the lane, between the pines, two glowing eyes and a tall horned shape; only we see it.
BEFORE NEXT BEAT: the eyes glinting, 0.6 s.
WHERE: c9(T) verbatim (SET 6 stube view "door", eyes 0, snow 0.6; KB lane FRONT silhouette flat #0e0a24 in the gap slot (700, 930), 450 px; Nikolaus's back as the flat warm silhouette in the right foreground).
LOOKS: the eyes look at the house (at us).
ACTING: eye dots opacity 0 -> 1 over u 0.1-0.3 (they light, they do not pop: ease in); eyeGlow pulse 1 -> 1.3 -> 1 over u 0.6-1.0; snow falls.
PROPS: none.
CAMERA: push 1 -> 1.08 about (700, 800), ease out. NO caption (no line).
LIGHT/LOOK: as cast-in-sets-v3 cell 9.
SOUND: M03 (one distant bell over a clipped cello Eb3); sfx ax-bell 23.70 (0.3).
REF: cast-in-sets-v3 cell 9.
NOT: nobody in the room reacts; no glow halo bigger than 9 px r; it does not move.
CHECK: shot length 1.26 s; eye dots >= 24 px apart; mean lum 30-40 %.
```

```
SHOT 10  24.84-26.81 s [23.66]  anchor L10.at - 0.4  (L10 "Someone broke Grandma's vase...")
STORY: Nikolaus opens the golden book and reads out an accusation.
BEFORE NEXT BEAT: the book open, his finger on the page, 0.5 s.
WHERE: SET 6 stube K.frame({ x: 330, y: 1080, z: 1.9 }); Nikolaus pose book, feet (330, 1430), k 2.2, view 3q (faces right); Resi (back to camera, right foreground) pose stand view 150, feet (700, 1500), k 2.7, only head and shoulders in frame.
LOOKS: Nikolaus over his glasses down at the book (lookY -0.8), then up at the children at u 1.6 (lookY -0.8 -> 0.2, 0.3 s), because the line names a liar.
ACTING: bookOpen 0 -> 1 over u 0-0.4 (ease out; page turn); point 0 -> 1 over u 0.4-0.7; talk from L10's envelope.
PROPS: golden book open (30 x 22), crozier in the crook of his arm (staffInCrook).
CAMERA: push 1 -> 1.05 about (330, 1000). capY 1460.
LIGHT/LOOK: stube threat -0.6 (the strings drop: the room a little colder); KP light "warm".
SOUND: M04 Calm (strings out, one zither D4 in a speech gap).
REF: people-poses-v2 "Nik 10".
NOT: no readable text on the page (broken scribble lines only, FABLE 22).
CHECK: book open by u 0.4; caption clear of his face and the book.
```

```
SHOT 10b  26.81-28.92 s [25.53]  anchor WD(L10, "and") - 0.12  (L10 "and lied about it.")
STORY: his finger stops on one line in the book.
BEFORE NEXT BEAT: the finger still on the line, 0.6 s.
WHERE: SCREEN px: KP.nikolaus pose book by anchor bookCentre at (540, 1060), k 24 (book 720 px wide); background stube K.frame({ x: 330, y: 1000, z: 3 }).
LOOKS: none (face out of frame top).
ACTING: point 1; the hand (H4 point) slides down the page 0 -> 60 px over u 0.2-1.0 (ease out) and stops on a line.
PROPS: golden book, gold #f2b632 / #c98a1e, page lines scribble.
CAMERA: push 1 -> 1.06 about (540, 1060). capY 380.
LIGHT/LOOK: stube threat -0.6; KP light "warm".
SOUND: M04 Calm.
REF: people-poses-v2 "Nik 10"; FABLE-CHECK item 22 (page lines).
NOT: no name or letters on the page; simple hand (palm + thumb + lobes).
CHECK: book 650-780 px wide; no text glyphs in the frame except the caption.
```

```
SHOT 11  28.92-30.67 s [27.54]  anchor L10.end + 0.35  (L11 "Everyone looked at Fini.")
STORY: everyone turns to Fini; the masked Krampus shakes its empty basket in his face; his lip trembles.
BEFORE NEXT BEAT: Fini's trembling face with the basket shaking beside it, 0.8 s.
WHERE: SET 6 stube K.frame({ x: 660, y: 1120, z: 1.7 }); Fini pose alone, feet (700, 1462), k 2.4, front; costumeB pose shake, feet (900, 1468), k 2.5, view 3q flip -1 (faces left), bend 40 (leans over him); Resi feet (520, 1462), k 2.4, view 3q (faces right), Papa feet (1000, 1440), k 2.5, flip -1 (right edge).
LOOKS: Resi, Papa, Nikolaus (off) turn to Fini: Resi headTurn 0 -> 30 over u 0-0.4, Papa look -0.6; Fini at the basket (look 0.5), because it rattles at him.
ACTING: B shake 1 (basket 3 Hz, 6 cm), tool 1 (basket B); Fini lipTremble 1, alone pose's head shiver; Resi brow 0.8.
PROPS: costume basket B (honey wicker, EMPTY).
CAMERA: push 1 -> 1.05 about (760, 1050). capY 380.
LIGHT/LOOK: stube threat -0.6; KP light "warm".
SOUND: M04 Hold (pizzicato viola F4 over cello D3).
REF: people-poses-v2 "B 11", "Fini 11".
NOT: the basket never touches Fini (gap >= 40 px); no tears yet.
CHECK: basket motion every frame; Fini's face circle clear of the caption.
```

```
SHOT 12  30.67-32.40 s [29.21]  anchor L11.end + 0.3  (L12 "But Resi had broken it.")
STORY: Resi's guilty face: she did it.
BEFORE NEXT BEAT: her eyes sliding away, lip bitten, 0.6 s.
WHERE: SCREEN px: KP.resi pose shy by anchor head at (540, 900), k 14 (head 295 px wide), view 3q (faces right); background stube K.frame({ x: 700, y: 900, z: 2.6 }) (the stove's warm tiles).
LOOKS: Resi down and away (pupDx, pupDy of the pose), then a glance toward Fini (look 0.5) at u 0.8-1.1 and back, because she knows it was her.
ACTING: shy (lip bite, blush 0.6, headNod 8); headNod 8 -> 12 over u 1.1-1.6.
PROPS: none in frame (the hand comes next).
CAMERA: push 1 -> 1.06 about (540, 900). capY 1460.
LIGHT/LOOK: stube threat -0.6; KP light "warm".
SOUND: M04 Hold (zither D4 pluck).
REF: people-poses-v2 "Resi 12 face"; people-faces-v2.
NOT: no smile; no tears.
CHECK: face 280-310 px wide; caption box below the chin.
```

```
SHOT 12b  32.40-33.78 s [30.85]  anchor WD(L12, "and") - 0.12  (L12 "And she said nothing.")
STORY: she hides her hand behind her back: a plaster on the palm (the broken vase cut her).
BEFORE NEXT BEAT: the blue-X plaster readable on the palm behind her back, 0.6 s.
WHERE: SCREEN px: KP.resi pose shyPalm by anchor handR at (560, 1120), k 16, view 150 (from behind: the hand behind her back, toward us); background stube K.frame({ x: 600, y: 1100, z: 2.6 }).
LOOKS: none (her face out of frame top).
ACTING: the hand slides behind her back: anchor handR from (700, 1000) to (560, 1120) over u 0-0.4 (ease out), then closes 10 % at u 1.0 (fingers curl).
PROPS: plaster (KP: cream pad, blue X #3f4fd8) on the palm.
CAMERA: hold. capY 380.
LIGHT/LOOK: stube threat -0.6; KP light "warm".
SOUND: M04 Hold.
REF: people-poses-v2 "Resi 12 palm".
NOT: no skin-coloured plaster; no blood; simple hand.
CHECK: plaster >= 90 px across; hand outline continuous with the sleeve (armcheck).
```

### 34-51 s: the window (the eyes come back)

```
SHOT 13  33.78-34.92 s [32.18]  anchor L12.end + 0.4  (L13 "Two chains.")
STORY: Resi wipes a circle in the frosted window and watches the visitors leave.
BEFORE NEXT BEAT: the clear circle 560 px with the procession in it, 0.4 s.
WHERE: SET 7 windowLane view "pane" (K.CAM.windowLane), ph 0 (MISSING 1); her hand + cuff via KP.cuffSvg at the set's cuff slot (300, 1470) (MISSING 10).
LOOKS: none (her hand only).
ACTING: wipe 0.3 -> 1 over u 0-0.7 (ease out; the hand circles once, MISSING 10 wipe 0 -> 1 same span), the hand leaves down-left at u 0.7-1.0.
PROPS: the procession in the circle at half size: Nikolaus between costume A and B, two bright chains (lightChain hooks) from his fist to the collars.
CAMERA: hold. capY 1560.
LIGHT/LOOK: windowLane threat 0.3.
SOUND: M04 Release (zither F#4-E4-D4); sfx sheep-bells fading from 33.78.
REF: sets-sheet-v2 SET 7 wipe.
NOT: no third figure yet; frost stays opaque outside the circle.
CHECK: circle >= 520 px by u 0.7; caption box clear of the circle (box top >= 1474).
```

```
SHOT 13b  34.92-36.35 s [33.26]  anchor WD(L13, "two", 1) - 0.12  (L13 "Two Krampuses.")
STORY: two chained costume Krampuses walk away down the lantern lane with Nikolaus.
BEFORE NEXT BEAT: both chains visibly running from his fist to the two collars, 0.5 s.
WHERE: SET 7 view "through" (the camera inside the circle), ph 0 (MISSING 1): KP costumeA / costumeB / nikolaus view "back" walking at the set's procession slots, 300 px tall (k from h), feet y 1440, x 330 / 610 / 470.
LOOKS: they look ahead down the lane (away).
ACTING: all three walk away (MISSING 7 walk phase, 0.55 s per step, back view) and shrink 1 -> 0.9 over the shot (k x 0.9, feet y 1440 -> 1410).
PROPS: Nikolaus's two chains, held, bright 7 px #cfd6e4 (KS lightChain hook = KP chainBetween).
CAMERA: hold (the walk carries the motion). capY 380.
LIGHT/LOOK: windowLane threat 0.3; KP light "snow".
SOUND: M04 Release (the last note releases before 36.35).
REF: sets-sheet-v2 SET 7 through14 (without the third).
NOT: no third shape yet; no faces (all from behind).
CHECK: two chain ends on the two collar anchors every frame; caption box clear of the figures.
```

```
SHOT 14  36.35-38.47 s [34.62]  anchor L13.end + 0.3  (L14 "And a third one behind them.")
STORY: out of the pines where the eyes were, a third, taller shape walks out, its chain dragging a groove in the snow.
BEFORE NEXT BEAT: the third one fully out of the trees, 640 px, its groove behind it, 0.6 s.
WHERE: SET 7 view "through", k3 0 -> 1, k3h 640, ph 0 (MISSING 1); the third = KB pose "lane", view "front" walking (gait phase, 0.7 s per step) at slot krampus3 (700, 1128 at k3 1), k = h / KB.measure({ pose: "lane", view: "front" }).hornTop; the procession (13b) smaller 0.9 and further away.
LOOKS: the third one looks down the lane after the procession.
ACTING: k3 0 -> 1 over u 0.1-1.6 (ease out); KB gait phase = (T - 36.35) / 0.7; trail 0 -> 1 with k3; eyeGlow 1.
PROPS: its chain (KB chain, chainTo along the groove back to the pines: the end trails on the snow = FREE).
CAMERA: hold. capY 380.
LIGHT/LOOK: windowLane threat 0.6; KB light "moon" (rim from upper right, face half in shade).
SOUND: M05 Sting (full KRAMPUS bar); sfx ax-bell 36.40 (0.6).
REF: sets-sheet-v2 SET 7 through14; creature-poses-v2 lane walk.
NOT: nobody holds its chain; not 1.9x cheat scale here (true lane scale: 640 px).
CHECK: horn top to hoof 600-680 px at u 1.6; groove 9 px wide; caption clear of its head.
```

```
SHOT 15  38.47-40.47 s [36.64]  anchor L14.end + 0.3  (L15 "Nobody was holding its chain.")
STORY: close on the chain end dragging through the snow: no hand on it.
BEFORE NEXT BEAT: the end ring sliding in its groove, empty, 0.8 s.
WHERE: SET 7 view "through", camera K.frame({ x: 700, y: 1250, z: 3.2 }) on the third one's hooves and the chain behind it (state k3 1, k3h 640); KB as 14, only hooves, cuffs and chain in frame.
LOOKS: none.
ACTING: KB gait continues (phase from T); the chain slides 7.2 cm per 0.3 s (link phase), the end ring scraping the groove.
PROPS: KB chain on the snow, end ring 16 cm (about 150 px at this zoom), FREE.
CAMERA: track x 700 -> 690 with the walk, z 3.2. capY 380.
LIGHT/LOOK: windowLane threat 0.6; KB light "moon".
SOUND: M05 Hold (Eb3-D3 against two chain strokes).
REF: creature-props-v2 (chain, ring).
NOT: no hand, no person near the chain.
CHECK: ring >= 120 px; chain motion every frame.
```

```
SHOT 16  40.47-42.57 s [38.54]  anchor L15.end + 0.3  (silent 2.10 s = 2 s posted; hang on L15)
STORY: it stops, turns its head too far round, and looks straight at her window.
BEFORE NEXT BEAT: both eye dots on us, glinting, 0.6 s.
WHERE: SET 7 view "through", k3 1, k3h 900, turn 0 -> 1 (MISSING 1 ph 0); the third = KB pose "lane", view "back", 900 px, slot krampus3.
LOOKS: it looks at the window (at us) from u 1.3, because it knows she is there.
ACTING: gait stops at u 0.2 (feet planted); headYaw 0 -> 160 over u 0.3-1.3 (ease inOut; FABLE item 8: neck swings out past the near shoulder, horns change evenly); eyeGlow 1 -> 1.6 at u 1.3-1.5.
PROPS: its chain on the snow behind it.
CAMERA: push 1 -> 1.1 about (700, 900) over the shot. NO caption.
LIGHT/LOOK: windowLane threat 0.6; KB light "moon".
SOUND: FULL SILENCE (the whole mix muted 40.47-42.57).
REF: creature-poses-v2 "lane walk, back, head 160"; creature-headturn-strip-v2.
NOT: no pop in the horns (<= 8 % horn length change per frame); no sound at all.
CHECK: 12 fps strip u 0.3-1.3: even head travel; mean lum <= 40 % (FABLE open point: through view 44 %, dim the snow 10 % here if it fails).
```

```
SHOT 17  42.57-43.78 s [40.54]  anchor L16.at - 0.2  (L16 "Papa!")
STORY: Resi jerks back from the glass and calls her father.
BEFORE NEXT BEAT: her head turned back over her shoulder, mouth open, 0.3 s.
WHERE: SET 7 view "pane" (wipe 1) as background; KP.resi pose benchJerk (from behind, view 150, kneeling on the bench below frame) by anchor head at (330, 1000), k 6.5, the circle still visible right of her head.
LOOKS: Resi from the window to Papa (off right): headTurn 25 at u 0.1, because she wants help.
ACTING: from pose bench to benchJerk over u 0-0.2 (lean 0 -> -6, eyeOpen 1.45; a cut on action); talk from L16.
PROPS: none.
CAMERA: hold. capY 380.
LIGHT/LOOK: windowLane threat 0.4; KP light "night" (rimSide 1).
SOUND: score silence (her shout dry).
REF: people-poses-v2 "Resi 17".
NOT: the third one is not in the circle any more (pane view at k3 0).
CHECK: frame 1 already moving (jerk); caption clear of her head.
```

```
SHOT 17b  43.78-45.36 s [41.70]  anchor WD(L16, "there's") - 0.15  (L16 "There's a third one!")
STORY: she grabs Papa's sleeve.
BEFORE NEXT BEAT: her pinch on his sleeve, the sleeve stretched, Papa looking down, 0.5 s.
WHERE: SET 7 view "pane" background at K.frame({ x: 640, y: 1150, z: 1.3 }); Resi benchJerk by anchor head at (300, 1050), k 6; KP.papa pose tugged, feet (820, 2050) (below frame), k 6, view 3q flip -1 (faces left).
LOOKS: Papa down at her (lookY 0.7), because she tugs him.
ACTING: Resi armL H6 to Papa's right sleeve anchor (wrR) at u 0.1-0.35; Papa sleeveTug 0 -> 1 over u 0.35-0.6.
PROPS: none.
CAMERA: hold. capY 380.
LIGHT/LOOK: windowLane threat 0.4; KP light "night".
SOUND: score silence.
REF: people-poses-v2 "Papa 17", "Resi 17".
NOT: simple pinch hand; Papa never smiles.
CHECK: her hand on his sleeve outline (<= 3 px) from u 0.35.
```

```
SHOT 18  45.36-46.63 s [43.20]  anchor L16.end + 0.3  (L17 "There's nobody there.")
STORY: Papa looks out: the lane is empty.
BEFORE NEXT BEAT: the empty lane, lanterns far off, 0.8 s.
WHERE: SET 7 view "through", empty 1 (no figures, no groove fresh: trail 1 stays).
LOOKS: none (Papa's view).
ACTING: lantern flicker only.
PROPS: none.
CAMERA: slow pan x 540 -> 600 over the shot (his eyes searching). capY 380.
LIGHT/LOOK: windowLane threat 0.3.
SOUND: M06 Calm (A7 chord).
REF: sets-sheet-v2 SET 7 empty18.
NOT: no eyes in the pines.
CHECK: camera moves every frame.
```

```
SHOT 18b  46.63-47.70 s [44.41]  anchor WD(L17, "bed") - 0.15  (L17 "Bed.")
STORY: Papa, tired, sends her to bed.
BEFORE NEXT BEAT: his hand on his head, turned to her, 0.4 s.
WHERE: SET 7 view "pane" (wipe 1) background; KP.papa pose window, by anchor head at (650, 820), k 6, front; Resi from behind, pose bench, by anchor head at (250, 1200), k 6.
LOOKS: Papa down at Resi (look -0.5, lookY 0.5), because "bed".
ACTING: Papa's hand H4 up to his head (pose window), talk from L17; Resi still.
PROPS: none.
CAMERA: hold. capY 1460.
LIGHT/LOOK: windowLane threat 0.3; KP light "night".
SOUND: M06 Calm (D chord, stops before the cut).
REF: people-poses-v2 "Papa 18".
NOT: no anger in his face (tired: brow 0, mouth rest between words).
CHECK: caption clear of both faces.
```

```
SHOT 19  47.70-49.11 s [45.43]  anchor L17.end + 0.4  (L18 "But the line in the snow")
STORY: Resi stays at the glass alone.
BEFORE NEXT BEAT: her face close to the circle, still looking out, 0.4 s.
WHERE: SET 7 view "pane" (wipe 1); KP.resi pose bench (from behind) by anchor head at (420, 1150), k 6.5.
LOOKS: Resi out through the circle and down (her head tilts down 10 deg at u 0.6-1.0), because she looks for the groove.
ACTING: bench pose; headNod 0 -> 10 over u 0.6-1.0.
PROPS: none.
CAMERA: push 1 -> 1.08 about (540, 1060) (into the circle). capY 380.
LIGHT/LOOK: windowLane threat 0.5; KP light "night".
SOUND: M07 Build (KRAMPUS on cello, upper octave viola).
REF: people-poses-v2 "Resi 13,19".
NOT: Papa gone (not in frame).
CHECK: push continuous into 19b's start (no jump).
```

```
SHOT 19b  49.11-50.65 s [46.77]  anchor WD(L18, "led") - 0.12  (L18 "led to their door.")
STORY: the dragged chain's groove curves off the lane and runs to their own front door.
BEFORE NEXT BEAT: the groove reaching the lit front step, 0.5 s.
WHERE: SET 7 view "down" (K.CAM.laneDown), trail 1.
LOOKS: none.
ACTING: none (snow flakes).
PROPS: the groove 9-12 px with a shade edge.
CAMERA: push down the groove: cam y 900 -> 1350, z 1.0 -> 1.12 over the shot (ease inOut). capY 380.
LIGHT/LOOK: windowLane down threat 0.6 (FABLE open point: 60 % luminance; dim the snow 15 % in this view only if CHECK fails).
SOUND: M07 Build (a rest as the line reaches the threshold).
REF: sets-sheet-v2 SET 7 down.
NOT: no footprints of people; no creature.
CHECK: groove end on the step inside the frame by u 1.2; mean lum <= 40 %.
```

### 51-71 s: the night (straight past her door)

```
SHOT 20  50.65-52.47 s [48.24]  anchor L18.end + 0.5  (L19 "Now it was in the hall.")
STORY: through her door crack: the real Krampus from behind in the hall, horns scraping the beam, basket on its back, loose chain behind it.
BEFORE NEXT BEAT: the whole back view with the basket and the free chain end on the runner, 0.6 s.
WHERE: SET 4 hall state "night", kr 0, ph 0, crack 0 -> 1 (MISSING 4: her door leaf near left); KB pose "stoop", view "3qB" (its back, 140), at the hall slot krampus (583, 1429), k = slot.h / 212 (horn tops at the 2.10 beam).
LOOKS: it faces down the hall (away), toward Fini's and the parents' doors.
ACTING: crack 0 -> 1 over u 0-0.5 (ease out, the door opens); KB breath (steam 1, puffAge from T); scrape 1 (dust flecks at u 0.6); ice 1.
PROPS: KB basket with the mitten, collar (not visible from behind: FABLE 7, no ring or clasp from the back), chain from under the body along the runner toward camera, end ring on the runner at set (520, 1760) = FREE.
CAMERA: hold K.CAM.hall; 4 % push about (560, 1100). capY 380.
LIGHT/LOOK: hall threat 0.6; KB light "hall" (amber night-light rim from behind it).
SOUND: M07 Hold (bass clarinet + cello D3/Eb3); sfx wood-door-creak 50.70.
REF: creature-poses-v2 "hall stoop back"; sets-sheet-v2 SET 4 night.
NOT: no face (from behind); no tongue through the body; horns touch the beam, never cut by it.
CHECK: horn tops within 4 px of the beam underside; chain end ring inside the frame; mean lum 22-40 %.
```

```
SHOT 21  52.47-54.43 s [49.97]  anchor L19.end + 0.3  (L20 "It wasn't a mask.")
STORY: its real face in profile: wet nostrils flare, breath steams, the tongue hangs and drips, one pinpoint eye.
BEFORE NEXT BEAT: one nostril flare with a steam puff, 0.5 s.
WHERE: c21(T) verbatim (hall profile close: head 430 px nose to nape, eye y 850, KB stoop side on the hall slot).
LOOKS: its eye looks ahead along the hall (look 0.2), because it is scenting.
ACTING: nostril 0.6 -> 1 -> 0.6 at u 0.25-0.45-0.7 and again 1.5-1.7-1.96 (steam puff each: puffAge from each flare); tongue 1, tongueSwing 0.3; drip falls at u 1.2; jaw 0.1.
PROPS: KB collar band with rust spots + throat ring 12 off centre (FABLE 7).
CAMERA: hold c21 camera; push 1 -> 1.04 about the eye. capY 1460.
LIGHT/LOOK: as cast-in-sets-v3 cell 21 (hall, amber rim on the snout, the far side in shade).
SOUND: M07 Hold (viola down-bows A-flat 3, E-flat 4 around the words); sfx low-breath 52.75, 54.10.
REF: cast-in-sets-v3 cell 21; creature-face-v2.
NOT: the face is never fully lit (half in shade); no mask outline.
CHECK: caption box below the jaw (no overlap with the tongue tip or eye); steam visible at each flare.
```

```
SHOT 21b  54.43-56.00 s [51.84]  anchor WD(L20, "masks") - 0.12  (L20 "Masks don't breathe.")
STORY: closer: the eye and the dripping tongue.
BEFORE NEXT BEAT: the drop leaving the tongue tip, 0.3 s.
WHERE: c21 with o.cam = its camera at z x 1.6 centred between the eye and the tongue tip.
LOOKS: the eye rolls toward the camera (look 0.2 -> 0.6) at u 0.8-1.1, because it heard something (Resi's door).
ACTING: nostril flare at u 0.3-0.6 with steam; drip falls at u 1.0; tongueSwing 0.3.
PROPS: none new.
CAMERA: push 1 -> 1.05. capY 1500.
LIGHT/LOOK: as 21.
SOUND: M07 Hold.
REF: creature-face-v2.
NOT: no glow bigger than the eye dot; tongue hangs plumb (never sideways).
CHECK: eye dot >= 12 px; caption clear of the eye.
```

```
SHOT 22  56.00-58.30 s [53.34]  anchor L20.end + 0.3  (L21 "It stopped at Fini's door.")
STORY: it sniffs along the doors and stops at Fini's (his crayon drawing on it); a claw closes on the handle.
BEFORE NEXT BEAT: the claw closed on the handle under the drawing, 0.5 s.
WHERE: SET 4 hall "night" kr 0 ph 0, K.frame({ x: 760, y: 1150, z: 1.6 }); KB pose "stoop", view "3q" (its right side, faces screen right), walking from set x 560 to 700 (gait phase from T, 0.7 s per step) over u 0-1.2, then standing at Fini's door (slot finiDoor (813, 1421)).
LOOKS: its head low along the doors (headPitch +15, headYaw +20 toward the door), because it follows the scent; at u 1.2 it stops facing the door.
ACTING: nostril pulses at u 0.3 and 0.9 (sniffs); at u 1.3-1.7 hr reaches to the handle (handR "lever", target = the handle point of Fini's door, MISSING 5) and closes.
PROPS: the hall's Fini's door with the crayon drawing (K.drawing); chain dragging behind (free).
CAMERA: track cam x 700 -> 790 over u 0-1.2 (ease out), then hold. capY 380.
LIGHT/LOOK: hall threat 0.6; KB light "hall".
SOUND: M07 Build (viola E-flat 4 on the handle contact at u 1.7 = 57.70); sfx sniff 56.10, 56.80; step-wood soft per step.
REF: creature-poses-v2 "hall stoop profile"; sets-sheet-v2 SET 4.
NOT: the hand is simple (palm + thumb + 3 lobes, one hooked claw each) and sits ON the handle (no gap, no overlap through it).
CHECK: claw contact on the handle <= 2 px from u 1.7; feet planted (no slide) after u 1.2.
```

```
SHOT 23  58.30-60.86 s [55.53]  anchor L21.end + 0.3  (L22 "That basket is for bad children.")
STORY: over its back: the old wicker basket fills the foreground, a child's mitten caught in the weave; beyond, the claw turns Fini's handle.
BEFORE NEXT BEAT: mitten readable (220 px) and the handle turned down, 0.6 s.
WHERE: SET 4 hall background K.frame({ x: 800, y: 1000, z: 2.2 }) (Fini's door + handle at right); KB.kraxeSvg in SCREEN px, foot centre at (380, 2150), k 22 (basket 1210 px tall, rim off the top-left), yaw 20, ice 1, bells 1, mitten 1; the claw on the handle = KB krampus (the shot-22 state at the door) drawn in the same K.frame so only its forearm and hand show right of the basket.
LOOKS: none (no face).
ACTING: finiHandle 0 -> 1 over u 0.5-1.3 (MISSING 5; the claw rotates with it); the basket sways 2 deg with the creature's breath (rotate about its foot, period 2.4 s); bells swing.
PROPS: kraxe (KB), mitten #d8263c 16 x 11 in the weave (about 350 px at k 22: FABLE 19 wants >= 220).
CAMERA: ONE push over 23 + 23b: screen-group scale 1 -> 1.5 about the mitten centre, ease inOut from 23's start (58.30) to 23b's end (62.08); 23 ends near 1.25. capY 1500.
LIGHT/LOOK: hall threat 0.7; KB rim amber on the basket edge facing the night-light only.
SOUND: M07 Hold (cello/viola cells under speech); no sfx.
REF: creature-props-v2 (kraxe, mitten); FABLE-CHECK item 19 (shot 23).
NOT: no child, no bones, nothing in the basket but the mitten; never a waste bin on the shoulders (two straps over the shoulders show at its top edge).
CHECK: mitten >= 220 px; caption box (y 1414-1586) clear of the mitten.
```

```
SHOT 23b  60.86-62.08 s [57.97]  anchor WD(L22, "they") - 0.12  (L22 "They never come back.")
STORY: the mitten in the weave, close.
BEFORE NEXT BEAT: the mitten centred, still, 0.4 s.
WHERE: as 23 (same drawing), the one push continues.
LOOKS: none.
ACTING: basket sway continues; frost glints on the withies (ice 1).
PROPS: kraxe + mitten.
CAMERA: the push above (ONE continuous push from 23's start: 1 -> 1.5, so the 23 -> 23b cut is on a push, no jump in scale: 23b starts at 23's end value). capY 1500.
LIGHT/LOOK: as 23.
SOUND: M07 Hold.
REF: creature-props-v2.
NOT: no text on the mitten; no snowflake on it.
CHECK: scale continuous at the cut (<= 0.5 % jump).
```

```
SHOT 24  62.08-64.07 s [59.12]  anchor L22.end + 0.35  (L23 "And the book had said...")
STORY: Fini's door creaks open: he is asleep, small; the horned shadow falls over his bed.
BEFORE NEXT BEAT: the shadow across the whole bed, Fini asleep under it, 0.6 s.
WHERE: c24(T) with o.set = { door: 0.3 -> 1 over u 0-0.6, shadow: 0 -> 1 over u 0.3-1.4 }; Fini pose bed at the set slot (250, 1150), k 3.
LOOKS: Fini asleep (eyes shut).
ACTING: Fini breath (breatheT 3.6); door and shadow as above (ease out).
PROPS: the rabbit; Fini's striped quilt.
CAMERA: push 1 -> 1.06 about (420, 1100). capY 380.
LIGHT/LOOK: finiRoom (night), the door's amber wedge.
SOUND: M07 Build (rising tremolo toward the name); sfx wood-door-creak 62.08.
REF: cast-in-sets-v3 cell 24.
NOT: no creature body in the room in this framing (only its shadow).
CHECK: Fini >= 8 % of the frame height; mean lum >= 22 %.
```

```
SHOT 24b  64.07-65.14 s [60.97]  anchor WD(L23, "fini") - 0.2  (L23 "Fini.")
STORY: a claw reaches for his blanket.
BEFORE NEXT BEAT: the claw 80 px above the quilt edge, not touching, 0.4 s.
WHERE: SET 5 finiRoom K.frame({ x: 330, y: 1120, z: 2.6 }) (Fini's head and quilt edge); KB krampus pose "stoop", view "3qL" (faces left), drawn in the same frame group with its origin at set (720, 1400), k 3.6, so only the forearm and hand enter from the right edge; hr = the quilt edge point + [0, -25 cm] (above it).
LOOKS: Fini asleep.
ACTING: hr travels from the right edge to its target over u 0-0.8 (ease out), the claws open (handR "reach") and stop.
PROPS: quilt (anchors.quiltEdge of KP.fini).
CAMERA: hold. capY 380.
LIGHT/LOOK: finiRoom; KB light "hall" from the door (rim on the arm's upper edge).
SOUND: M07 Build -> the name lands clear at 64.27.
REF: creature-poses-v2 (hand); FABLE-CHECK item 20.
NOT: the claw never touches Fini or the quilt (show the threat, never violence); no blood, no grab.
CHECK: claw-to-quilt gap 60-100 px from u 0.8; arm joins the frame edge (no cut-off floating hand).
```

```
SHOT 25  65.14-67.34 s [62.04]  anchor L23.end + 0.4  (L24 "Resi could have closed her door.")
STORY: Resi in her doorway, shaking, hand on her own door: she could shut it and be safe.
BEFORE NEXT BEAT: her hand on the door edge and her eyes on the creature at Fini's door, 0.6 s.
WHERE: SET 4 hall "night" kr 0 ph 0, crack 1 (MISSING 4: her door leaf near left); KP.resi pose door, by anchor head at (250, 860), k 9.5 (head 200 px), view 40 (faces right, into the hall), standing in the near-left foreground; KB stoop view "3qB" at Fini's door (set (760, 1425), k = hall slot k), its arm into Fini's room (hr toward his doorway).
LOOKS: Resi down the hall at it (look 0.8), because it is at Fini's door; blink at T 66.4.
ACTING: tremble 0.6; her hands H3 on the door edge (holding); breath short (breathe 1, faster: breatheT 1.6); the door leaf eases 3 cm toward closing and back (u 0.6-1.4) (MISSING 4 crack 1 -> 0.94 -> 1).
PROPS: her door (set).
CAMERA: hold; 3 % push about (300, 900). capY 1500.
LIGHT/LOOK: hall threat 0.6; KP light "hall" (amber rim on her lit side, rimSide 1).
SOUND: score silence (cut every tail at 65.14).
REF: people-poses-v2 "Resi 20,25".
NOT: she does not step yet; no music.
CHECK: her face circle and the caption apart (box top >= 1414).
```

```
SHOT 26  67.34-69.02 s [64.13]  anchor L24.end + 0.5  (L25 "It was me!")
STORY: she steps out into the hall and calls out to it.
BEFORE NEXT BEAT: Resi standing in the hall with her hand going up, 0.3 s.
WHERE: SET 4 hall "night" kr 0 ph 0, crack 1; KP.resi pose oath, view 150 (from behind 3/4), by anchor head at (300, 820), k 9, stepping from x -60 to 0 (anchor x 240 -> 300) over u 0-0.4 (a cut on action); KB as 25 at Fini's door (back to us).
LOOKS: Resi at the creature, because she confesses to it.
ACTING: armR (H4 palm) rises from her side to the oath height over u 0.2-0.8; talk from L25; tremble 0.5.
PROPS: plaster (shown in 26b).
CAMERA: hold. capY 1500.
LIGHT/LOOK: hall threat 0.6; KP light "hall".
SOUND: score silence.
REF: people-poses-v2 "Resi 26".
NOT: the creature has not turned yet.
CHECK: her feet on the runner floor line while stepping.
```

```
SHOT 26b  69.02-70.48 s [65.73]  anchor WD(L25, "i") - 0.12  (L25 "I broke the vase!")
STORY: her raised hand shows the plaster: the proof.
BEFORE NEXT BEAT: palm with the blue X held high next to her frightened face, 0.6 s.
WHERE: SCREEN px: KP.resi pose oath, front view, by anchor head at (420, 1080), k 13 (head 275 px), palm (H4) up at the left of her head; background hall K.frame({ x: 600, y: 900, z: 2.0 }) (the far hall, the creature out of frame).
LOOKS: Resi at the creature (look 0.7, past camera right).
ACTING: palm up (plasterShow 1); talk from L25; eyeOpen 1.3; tremble 0.4.
PROPS: plaster (blue X #3f4fd8).
CAMERA: push 1 -> 1.05 about (420, 1000). capY 1560.
LIGHT/LOOK: hall threat 0.7; KP light "hall".
SOUND: score silence.
REF: people-poses-v2 "Resi 26"; people-hands-v2.
NOT: simple hand; no tear.
CHECK: plaster >= 90 px; caption box clear of the face and the palm.
```

```
SHOT 27  70.48-71.93 s [67.12]  anchor L25.end + 0.3  (L26 "It turned.")
STORY: the Krampus stops; its head turns all the way round to her on a wrong neck; the claw leaves Fini's blanket.
BEFORE NEXT BEAT: the head at yaw 180 facing us, eyes on her, 0.3 s.
WHERE: SET 4 hall state "attack" kr 0 ph 0, K.frame({ x: 740, y: 1100, z: 1.8 }); KB stoop view "3qB" at Fini's door (set (760, 1425)), hump to belly fringe framing (FABLE 8).
LOOKS: it turns to Resi (at camera) by u 1.1, because she confessed.
ACTING: headYaw 0 -> 180 over u 0.05-1.1 (ease inOut; FABLE 8 numbers: horns change evenly, neck swings 22 out, throat folds 2 -> 4); hr from Fini's doorway back to hang over u 0.1-0.6; eyeGlow 1 -> 1.5 at u 1.1.
PROPS: chain on the runner (free).
CAMERA: hold. capY 1560.
LIGHT/LOOK: hall threat 1 (attack); KB light "hall" with rimCol = K.mood(1).rim (#ff4a5a, ember: MISSING 6).
SOUND: M08 Sting (bells 70.48 / 70.68 / 71.08).
REF: creature-headturn-strip-v2.
NOT: no pop between frames (<= 8 % horn length change per frame); at 180 the head 300 px nose to nape or more.
CHECK: 12 fps strip u 0-1.2: even travel; eye dots >= 12 px at yaw 180.
```

```
SHOT 28  71.93-73.33 s [68.50]  anchor L26.end + 0.45  (silent 1.40 s; hang on L26)
STORY: it comes at her down the hall on all fours, basket rattling, tongue out.
BEFORE NEXT BEAT: its head filling the upper middle, 1 m from camera, still moving.
WHERE: SET 4 hall "attack" (K.CAM.hall); KB pose "run", yaw -20 (3/4 front), from set (760, 1425) at k = slot k to (560, 1900) at k x 2.2 over the shot (ease in: it accelerates toward camera).
LOOKS: at Resi (camera).
ACTING: run gait (diagonal pairs) phase = (T - 71.93) / 0.45; jaw 0.8, tongue 1.2, tongueSwing 0.6; bells swing; steam.
PROPS: chain whipping behind (free end on the runner).
CAMERA: shake 1 % at 3 Hz. NO caption.
LIGHT/LOOK: hall threat 1; KB rimCol #ff4a5a (MISSING 6).
SOUND: M08 Build (descending spiccato, bass drum); sfx bear-roar 71.93 (0.9).
REF: creature-poses-v2 "run".
NOT: it never reaches her in this shot; no contact.
CHECK: size grows every frame; hooves touch the runner on their stance phases (no float).
```

```
SHOT 29  73.33-75.33 s [69.84]  anchor L27.at - 0.2  (L27 "Resi grabbed the end of its chain...")
STORY: Resi dives for the loose chain end on the floor and grabs it with both hands.
BEFORE NEXT BEAT: both fists closed on the chain, the ring under the lower fist, 0.4 s.
WHERE: SET 4 hall "attack" K.frame({ x: 480, y: 1500, z: 1.7 }); KP.resi pose kneelRing, feet (420, 1720), k 3.6, view 40; the chain = KB.chainSvg in set px from (1100, 1560) (off right, to the throat) along the runner to the ring at her hands (anchors.chainGrip).
LOOKS: Resi down at the ring, because she goes for it.
ACTING: dive: anchor head from (300, 1250) to the kneelRing pose position over u 0-0.35 (ease out, a cut on action); fists close (H2 holding) at u 0.5; the chain lifts 4 cm off the runner between u 0.6 and 1.0.
PROPS: KB chain + end ring (16 cm), now HELD.
CAMERA: hold; 1 % shake decaying over u 0-0.4. capY 380.
LIGHT/LOOK: hall threat 1; KP light "hall".
SOUND: M08 Build (dry chain stroke at u 0.5 = 73.83); sfx wa-chain 73.83.
REF: people-poses-v2 "Resi 29 kneel".
NOT: no creature body in frame (it is off right, coming).
CHECK: ring and fists in contact (<= 3 px) from u 0.5; the knee on the floor line.
```

```
SHOT 30  75.33-77.63 s [71.74]  anchor L27.end + 0.1  (L28 "...and pulled. Like Nikolaus did.")
STORY: she yanks; the Krampus jerks to a stop mid-lunge, its face an inch from hers (the mirror of shot 8).
BEFORE NEXT BEAT: the held moment: both faces in the lamp pool, the chain taut, 1.0 s.
WHERE: held(T) (combined-sheets: SET 4 hall "held", Resi "yank" on the left, KB run sideL with headLift solved, chain throat ring -> upper fist at LINK_K).
LOOKS: Resi at its eyes; it at her (eye lines level).
ACTING: KB x offset +260 -> -12 -> 0 px over u 0-0.25-0.45 (it arrives and is jerked back: ease out, then settle); jaw 0.8 -> 0.3 at u 0.25; Resi's yank pose from lean -10 to the pose's -20 over u 0-0.25 (she pulls); talk none (narrator).
PROPS: the chain straight and taut from u 0.25 (no sag), ring end in her fists.
CAMERA: hold; one 2 % shake at u 0.25 (the stop). capY 1540.
LIGHT/LOOK: as held-moment-v3 (hall behind darker, one warm pool between the faces); KB rimCol #ff4a5a (MISSING 6) until u 0.45, then the sheet's amber.
SOUND: score silence from 75.33 (the M08 run is cut exactly on the cut); sfx wa-chain 75.33 (1.0, the stop).
REF: held-moment-v3.png.
NOT: no contact between the faces (gap 110 px); its teeth do not touch her; no blood on the palm.
CHECK: u >= 0.45 frames = held-moment-v3 within the grade; chain end held in both fists every frame.
```

```
SHOT 31  77.63-79.45 s [73.93]  anchor L28.end + 0.3  (L29 "It obeyed.")
STORY: the two faces hold: its eyes on her, it growls but does not move.
BEFORE NEXT BEAT: its lip falling from the snarl, still, 0.6 s.
WHERE: held(T) with a camera push.
LOOKS: both hold the eye line; Resi blinks once at T 78.9.
ACTING: KB snarl 0.6 -> 0 over u 0.2-1.2 (the growl, then it gives in), steam puffs on her plaits (puffAge from u 0 and 0.9); Resi tremble 0.5, plaitBlow 0.4 at each puff.
PROPS: chain taut.
CAMERA: push 1 -> 1.08 about the pool centre (between the faces). capY 1540.
LIGHT/LOOK: as held-moment-v3.
SOUND: score silence; sfx bear-growl 77.70 (0.5).
REF: held-moment-v3.png.
NOT: no motion of its body (only face and breath).
CHECK: caption box clear of both faces; strip shows breath every 0.9 s.
```

### 79-95 s: the long night (it tests her, she nearly lets go)

```
SHOT 32  79.45-80.76 s [75.67]  anchor L29.end + 0.5  (L30 "She led it out into the snow.")
STORY: Resi backs out of the front door down the steps, chain in both fists; it follows her out on all fours.
BEFORE NEXT BEAT: Resi on the lowest step, the creature's head and horns out of the doorway, 0.3 s.
WHERE: SET 8 frontStep view "wide" ph 0, K.frame({ x: 798, y: 1180, z: 1.5 }) (the door and steps); door layers (MISSING 11: jambs in front); KP.resi pose stairs, feet from the top step (798, 1262) to the snow at (760, 1420) over the shot (MISSING 7 walk, back 1), k 1.9, view 40 (faces up the steps, toward the door); KB pose "stalk", view "front", origin in the doorway at set (798, 1250), k 1.7, coming out: origin y 1250 -> 1290 over the shot.
LOOKS: Resi at it; it at her.
ACTING: as above; KB gait phase (T - 79.45) / 0.6; horns 4 px under the lintel (it ducks: headPitch +10).
PROPS: chain from the throat ring to her stacked fists (Hc), taut (chainRun, k per end).
CAMERA: hold. capY 380.
LIGHT/LOOK: frontStep threat 0.4; KP light "snow" (amber on the door side); KB light "snow".
SOUND: M09 Hold (pizzicato cello + horn); sfx step-wood per hoof.
REF: people-poses-v2 "Resi 32"; creature-poses-v2 "stalk".
NOT: no stairs inside (we start at the front door); it never gets closer than the chain length.
CHECK: her feet land on step edges (no slide); chain end held every frame.
```

```
SHOT 32b  80.76-82.78 s [76.92]  anchor WD(L30, "and") - 0.35  (L30 "And she held on.")
STORY: it yanks once; the chain bites her plastered palm; she wraps it twice round her fist.
BEFORE NEXT BEAT: the wrapped fist (2 turns) with the blue tabs on its outline, 0.5 s.
WHERE: SCREEN px: KP.resi pose stairsClose by anchor wrR at (560, 1000), k 40 (FABLE 21: frame 75 cm wide, a link about 160 px at the chain's scale), the chain from the fist up-left out of frame; background frontStep wide K.frame({ x: 780, y: 1300, z: 4 }) (snow + step).
LOOKS: none (hand close).
ACTING: u 0.0-0.1 the chain snaps taut toward the frame edge (fist pulled 40 px left, a cut on action); u 0.1-0.3 the links press across the blue X (chainAcross 1, the palm dents 6 px); u 0.5-1.6 wrap 0 -> 2 (MISSING 9 continuous wrap; fallback: wrap 0 until u 1.0, then cut to wrap 2 on the second chain swing); u 1.6-2.0 still.
PROPS: KB chain (links 11 x 7 at k 40 x LINK_K / KR scale: 160 px per link), plaster.
CAMERA: shake 2 % at u 0.1 (decay 0.3 s). capY 380.
LIGHT/LOOK: frontStep threat 0.4; KP light "snow".
SOUND: M09 Hold (chain stroke + short D timpani + viola on the jerk at 80.86); sfx wa-chain 80.86 (0.9).
REF: people-poses-v2 "Resi 32 close"; people-hands-v2 (Hw); FABLE-CHECK item 21.
NOT: no blood, no wound, no cut skin (pressure only); simple hand.
CHECK: 3 links across the blue X at u 0.3; caption clear of the fist.
```

```
SHOT 33  82.78-84.36 s [78.84]  anchor L30.end + 0.4  (silent 1.58 s = 1.5 s posted; hang on L30)
STORY: wide: Resi on the front step in pyjamas and blanket, the Krampus crouched in the snow at the chain's end, steaming, watching; the lit house behind her.
BEFORE NEXT BEAT: the whole stand-off readable, 1.0 s.
WHERE: c33(T) verbatim (frontStep wide, crouch 3qB 570 px at (350, 1740), Resi seat flip -1 300 px on the step, chain on the snow).
LOOKS: it at her; Resi at it.
ACTING: steam puffs (puffAge), Resi capeSway 0.3 (wind), breath.
PROPS: chain throat -> her fists (held).
CAMERA: 3 % push about (560, 1400). NO caption.
LIGHT/LOOK: as cast-in-sets-v3 cell 33.
SOUND: M09 Calm (soft D/A/F# chord released within a second); sfx winter-wind bed from 82.78.
REF: cast-in-sets-v3 cell 33.
NOT: nothing moves fast; no snow on the faces.
CHECK: shot length 1.58 s; mean lum 22-40 %.
```

```
SHOT 34  84.36-86.97 s [80.35]  anchor L31.at - 0.3  (L31 "Resi? Come inside, sweetheart.")
STORY: from the dark doorway behind her, Mama's warm voice; Resi half turns toward it.
BEFORE NEXT BEAT: Resi's head turned to the door, her face soft, 0.6 s.
WHERE: SET 8 frontStep "wide" ph 0, K.frame({ x: 798, y: 1150, z: 2.0 }) (Resi on the top step, the doorway behind her filling the upper frame); KP.resi pose seat flip -1 at the set slot (798, 1262), k from c33.
LOOKS: Resi turns to the door (headTurn 0 -> 70 = pose seatLook over u 0.2-1.0, ease inOut), because Mama's voice calls; blink at T 86.3.
ACTING: brow 0 -> 0.5 (relief), mouth rest -> small o at u 1.6; fists in the lap (wrap 2) loosen at u 2.0 (MISSING 8 fistOpen 0 -> 0.2).
PROPS: chain from her fists down the steps to the left edge (held).
CAMERA: push 1 -> 1.05 about (800, 1150). capY 1560.
LIGHT/LOOK: frontStep threat 0.3; the doorway's interior dark beyond the warm spill (the set); KP light "snow".
SOUND: M10 Calm (FAMILY once on warm zither, under Mama's words).
REF: people-poses-v2 "Resi 34".
NOT: Mama is NOT shown (voice only); no figure in the doorway.
CHECK: nobody in the doorway; caption clear of her face.
```

```
SHOT 34b  86.97-87.96 s [82.83]  anchor WD(L31, "you'll") - 0.2  (L31 "You'll freeze.")
STORY: her grip opens a little.
BEFORE NEXT BEAT: a finger gap on the fist, the chain loose in it, 0.3 s.
WHERE: SCREEN px: KP.resi pose seat by anchor wrR at (540, 1100), k 34 (the fists in the lap); background frontStep wide K.frame({ x: 800, y: 1330, z: 4 }).
LOOKS: none.
ACTING: fistOpen 0.2 -> 0.4 over u 0.1-0.7 (MISSING 8; until it lands: the fist stays closed and only the chain slides, never a pose swap).
PROPS: chain wrapped twice, sliding 2 cm in the fist (KB chain phase + 0.3 link).
CAMERA: push 1 -> 1.04. capY 380.
LIGHT/LOOK: frontStep threat 0.3; KP light "snow".
SOUND: M10 Calm.
REF: people-hands-v2 (Hw).
NOT: the chain never leaves the fist.
CHECK: chain inside the fist every frame.
```

```
SHOT 35  87.96-89.43 s [83.78]  anchor L31.end + 0.3  (L32 "But Mama was asleep.")
STORY: inside, Mama is asleep in her bed, mouth shut (it was not her).
BEFORE NEXT BEAT: Mama's shut eyes and shut mouth, 0.6 s.
WHERE: SET 9 parentsRoom (K.CAM.parentsRoom) moon 1, ph 0; KP.mama pose bed at the set slot mama (450, 960), k so the head is 330 px wide (k = 330 / (2 x MAMA.rx 10.25) = 16.1).
LOOKS: none (asleep).
ACTING: Mama breath (breatheT 4.2), mouth "shut" never moves.
PROPS: Papa's mound behind; the moon stripe.
CAMERA: push 1 -> 1.04 about (450, 960). capY 1500.
LIGHT/LOOK: parentsRoom threat 0.2.
SOUND: M10 Sting (FAMILY turned starts on this cut).
REF: FABLE-CHECK item 27; people-poses-v2 "Mama 35".
NOT: her mouth never opens; no talk.
CHECK: head 310-350 px wide; eye line y >= 780; caption clear.
```

```
SHOT 35b  89.43-90.63 s [85.17]  anchor L32.end + 0.2  (silent but for the echo; hang on L32)
STORY: back in the snow, the Krampus's too-wide mouth closes on the echo of "freeze" and smiles.
BEFORE NEXT BEAT: the closed smile with the eyes on her, 0.4 s.
WHERE: c35(T) verbatim (frontStep close, crouch 3qL, 600 px nose to nape, eye line 840) with o.kr = { speak, smile } below.
LOOKS: at Resi (off left).
ACTING: speak 0.7 -> 0 over u 0.1-0.5 (on the echo of "freeze." at 89.50), smile 0 -> 1 over u 0.4-0.9; steam puff at u 0.5.
PROPS: collar + chain (held at her end, off frame).
CAMERA: push 1 -> 1.05 about the head. NO caption (the echo is not a line).
LIGHT/LOOK: as cast-in-sets-v3 cell 35 (snow, cyan rim on one side, the face's other half in shade).
SOUND: M10 Sting (dry plucks, missing eighth); the L31 "freeze." echo at 89.50 (header); sfx bear-growl 89.70.
REF: cast-in-sets-v3 cell 35; creature-poses-v2 "35: smile 1".
NOT: no Mama features on it; the mouth does not lip-sync any other word.
CHECK: mouth closed by u 0.5; smile corners back 4 by u 0.9.
```

```
SHOT 36  90.63-92.70 s [86.32]  anchor L33.at - 0.3  (L33 "It was waiting for one thing.")
STORY: Resi sees it too; she grips the chain tighter, eyes on it; it stops smiling.
BEFORE NEXT BEAT: its mouth flat again, her grip tight, 0.5 s.
WHERE: SET 8 frontStep view "reverse" ph 0 (Sol C bottom): KB crouch view "front", origin at the slot (400, 1600), k = 800 / KB.measure({ pose: "crouch", view: "front" }).basketRim height; KP.resi pose seatBack at the slot (800, 1860), 460 px tall (k from her height), seen 3/4 from behind; chain from her fists (slot fists (770, 1640)) across the snow to the throat ring (slot throat (413, 1030)).
LOOKS: it at her; Resi at it (her head turns from the door back to it: headTurn 50 -> 0 over u 0-0.4).
ACTING: Resi's fists tighten (the shoulders rise 2 cm, fistOpen 0.4 -> 0 over u 0.3-0.6, MISSING 8); KB smile 1 -> 0 over u 0.8-1.4.
PROPS: chain taut-ish (sag 8 cm), held.
CAMERA: hold; 3 % push about (450, 1100). capY 380.
LIGHT/LOOK: frontStep threat 0.6 (FABLE open point: reverse 48 % luminance; the snow 10 % dimmer in this view if the CHECK fails); KB light "snow".
SOUND: M10 Hold (inverted bar's rest, then cello D3-Eb3).
REF: creature-poses-v2 "crouch FRONT (33-37 alt)", "34: head tilt 12"; people-poses-v2 "Resi 33 reverse".
NOT: no step toward her.
CHECK: mean lum <= 40 %; its eyes at y 880-940.
```

```
SHOT 37  92.70-94.16 s [88.29]  anchor WD(L33, "for", 1) - 0.3  (L33 "For her to let go.")
STORY: hours pass: the moon sinks behind the pines; Resi's eyes droop and close.
BEFORE NEXT BEAT: her head nodded down, the moon half behind the pines, 0.4 s.
WHERE: as 36 (reverse), Resi pose seatBack -> head droop.
LOOKS: it at her, waiting; Resi's head drops.
ACTING: frontStep moon 1 -> 0.35 over the shot (linear); Resi headNod 0 -> 18 over u 0.3-1.3 (ease in, with one small jerk back up at u 0.8: 12 -> 6 -> 18); KB ear 0 -> 1 (ears forward) at u 0.9, head up 6 cm (headLift 6).
PROPS: chain, held.
CAMERA: hold. capY 380.
LIGHT/LOOK: frontStep threat 0.6, moon as above.
SOUND: M10 Hold to the stroke; score silence from u 1.3.
REF: creature-poses-v2 "37: ears forward, head up 6".
NOT: no time card, no clock (the moon carries it).
CHECK: moon moves every frame; caption clear of the moon.
```

```
SHOT 37b  94.16-95.36 s [89.68]  anchor L33.end + 0.1  (silent; hang on L33)
STORY: one finger slips; the chain slides one link.
BEFORE NEXT BEAT: one link slid, then stillness, 0.3 s.
WHERE: SCREEN px: as 34b (KP.resi seat by anchor wrR (540, 1100), k 34, background frontStep wide z 4) with the light colder (moon 0.35).
LOOKS: none.
ACTING: fistOpen 0 -> 0.6 over u 0.2-0.45 (MISSING 8: the index finger lifts); the chain slides one link (KB chainSvg phase + 1, 7.2 cm = ~240 px) over u 0.45-0.6 (ease out); then still.
PROPS: chain (one link out of the fist).
CAMERA: hold. NO caption.
LIGHT/LOOK: frontStep threat 0.6.
SOUND: M10: one dry chain stroke at u 0.5 (94.66), then score silence, then FULL SILENCE 95.06-95.36; sfx wa-chain 94.66 (0.6).
REF: people-hands-v2.
NOT: the chain end stays in her hand (2 turns minus one link); no further slip.
CHECK: exactly one link of travel; full silence on the mix 95.06-95.36.
```

### 95-113 s: the morning and YOU

```
SHOT 38  95.36-97.00 s [90.82]  anchor L33.end + 1.3 = L34.at - 0.4  (L34 "In the morning,")
STORY: pink-gold morning: Papa opens the front door; Resi asleep on the step against the post.
BEFORE NEXT BEAT: Papa in the open door looking down at her, 0.4 s.
WHERE: SET 8 frontStep view "wide" morning 1, ph 0 (door layers MISSING 11); KP.papa pose stand at the set slot papa (798, 1262), h 440 px, front, in the doorway; KP.resi pose asleepSide (against the door post), feet (700, 1290), k 1.9, view 40.
LOOKS: Papa down at Resi (lookY 0.8), because he finds her there.
ACTING: Papa steps into the doorway: feet y 1240 -> 1262 over u 0-0.5 (ease out); his eyes widen eyeOpen 1 -> 1.3 at u 0.8; Resi asleep (breath slow).
PROPS: the chain from her fist across the snow toward screen left (held, ring end in her fist).
CAMERA: push 1 -> 1.05 about (760, 1250). capY 380.
LIGHT/LOOK: frontStep MORN (morning), KP light "dawn".
SOUND: M11 Release (full FAMILY on zither); sfx chapel-bell 95.50, wood-door-creak 95.40.
REF: sets-sheet-v2 SET 8 morning; people-poses-v2 "Resi 38 against the post", "Papa 38".
NOT: no creature; no hoofprints near the door (they lead away from the collar, 39).
CHECK: mean lum (morning) any; Papa's feet on the threshold line.
```

```
SHOT 38b  97.00-98.70 s [92.38]  anchor WD(L34, "the", 1) - 0.12  (L34 "the chain was still in her fist.")
STORY: the chain is still wrapped in her fist.
BEFORE NEXT BEAT: the wrapped fist with frost on it, 0.5 s.
WHERE: SCREEN px: KP.resi pose asleepSide by anchor wrR at (540, 1050), k 30; background frontStep morning K.frame({ x: 700, y: 1320, z: 4 }).
LOOKS: none.
ACTING: breath only; frost 1 on her fringe edge in frame.
PROPS: chain wrapped once (wrap 1 + the chain leaving to the left edge).
CAMERA: push 1 -> 1.05. capY 380.
LIGHT/LOOK: MORN; KP light "dawn".
SOUND: M11 Release.
REF: people-hands-v2.
NOT: no injury shown.
CHECK: chain continuous from the fist to the frame edge.
```

```
SHOT 39  98.70-100.18 s [94.00]  anchor L34.end + 0.35  (L35 "On the other end...")
STORY: we follow the chain across the snow.
BEFORE NEXT BEAT: the camera arriving at the collar's edge.
WHERE: SET 8 frontStep view "collar" morning 1.
LOOKS: none.
ACTING: none (snow glitter).
PROPS: chain on the snow from bottom left up to the collar.
CAMERA: K.frame({ x: 420 -> 520, y: 1700 -> 1350, z: 1.7 }) over the shot (ease inOut; up along the chain). capY 380.
LIGHT/LOOK: MORN.
SOUND: M12 Sting -> hold (one distant rusty bell); sfx ax-bell 98.80 (0.3).
REF: cast-in-sets-v3 cell 39.
NOT: no figure.
CHECK: the chain inside the frame every frame; the camera moves every frame.
```

```
SHOT 39b  100.18-101.72 s [95.41]  anchor WD(L35, "an") - 0.2  (L35 "an empty collar.")
STORY: an empty rusted collar, still open; hoofprints lead away into the black pines.
BEFORE NEXT BEAT: collar + three prints leaving by the top, 0.8 s.
WHERE: c39(T) verbatim (collar view, morning): collar >= 220 px, 3 hoofprints to the top.
LOOKS: none.
ACTING: the collar's open C rocks 2 deg once (the chain settles) at u 0.3-0.8.
PROPS: KB collar open (FREE end: nothing in it), hoofprints.
CAMERA: K.frame from 39's end camera to { x: 540, y: 1100, z: 1.0 } over u 0-0.8 (ease out: the pull-back reveals the prints), then hold. capY 1560.
LIGHT/LOOK: MORN.
SOUND: M12 hold, decaying.
REF: cast-in-sets-v3 cell 39.
NOT: no creature, no blood, no snow footprints of a child.
CHECK: collar >= 220 px; prints readable at the top.
```

```
SHOT 40  101.72-104.59 s [96.88]  anchor L36.at - 0.5  (L36 "So if a Krampus comes to your door tonight...")
STORY: YOUR own front door at night from inside, light off; bells and chains outside, getting closer.
BEFORE NEXT BEAT: the peephole centred, 0.5 s.
WHERE: SET 10 yourDoor view "door" (K.CAM.yourDoor).
LOOKS: none (you).
ACTING: none in the set; the push carries the motion.
PROPS: none.
CAMERA: push 1 -> 1.25 about the peephole slot (540, 420) over the shot (ease in). capY 1300.
LIGHT/LOOK: yourDoor threat 0.15 -> 0.4 over the shot.
SOUND: M13 Build (bells, chain, pizzicato, horn answer); sfx ax-bell + wa-chain hits rising from 101.80.
REF: sets-sheet-v2 SET 10 door.
NOT: no person in the room; no hand on the door.
CHECK: push moves every frame; caption box clear of the peephole.
```

```
SHOT 41  104.59-107.14 s [99.61]  anchor L36.end + 0.3  (L37 "...look who's holding his chain.")
STORY: through your peephole: a Nikolaus on the lane holding two chains... and three Krampuses.
BEFORE NEXT BEAT: the third Krampus (the real one, biggest, centre) with its loose chain on the snow, 0.8 s.
WHERE: SET 10 view "peep" ph 0 (MISSING 2: slots per figure): KP.nikolaus pose final, view 3q, and costumeA / costumeB (chained to his fist), KB pose "lane" view "front" (the real one, 340 px) at the slots; Nikolaus's two chains held, the third chain lying free.
LOOKS: the real one looks at the peephole (at you) from u 1.4 (headYaw -> 0, eyeGlow 1.5).
ACTING: the costumes bellSwing 0.4; the real one still until its eyes light at u 1.4 (opacity ease in 0.2 s).
PROPS: Nikolaus's two chains (lightChain) held; the real one's chain free on the snow.
CAMERA: push 1 -> 1.06 about (540, 1100). capY 1560 (below the lens: box top >= 1474 keeps clear of the ring at r 497).
LIGHT/LOOK: yourDoor peep threat 0.4.
SOUND: M13 Hold (two viola D3 strokes, Eb4 in the word gap).
REF: sets-sheet-v2 SET 10 peep; creature-poses-v2 lane front.
NOT: Nikolaus holds TWO chains only; the real one's chain is held by nobody.
CHECK: 4 figures + the two chains readable at phone size; caption outside the lens ring.
```

```
SHOT 42  107.14-108.85 s [102.04]  anchor L37.end + 0.3  (L38 "If nobody is...")
STORY: a free chain end slides in under your door toward you.
BEFORE NEXT BEAT: the first links under the door strip, 0.4 s.
WHERE: SET 10 view "gap" (shot 4's framing: door bottom at Y 46 %, strip 90 px), chainIn as below.
LOOKS: none.
ACTING: chainIn 0 -> 0.45 over u 0.3-1.71 (ease in: it slides in, first link visible at u 0.4).
PROPS: KB chain via the set's chain hook (S at 35 deg, end ring nearest).
CAMERA: hold. capY 380.
LIGHT/LOOK: yourDoor gap threat 0.5.
SOUND: M13 Sting at u 0.4 (107.54): dry chain stroke + clipped viola, choked; then score silence; sfx wa-chain 107.54 (0.8) and the scrape bed.
REF: sets-sheet-v2 SET 10 gap; FABLE-CHECK item 29.
NOT: no hand, no figure under the door.
CHECK: rhymes with shot 4 (door bottom y 883 in both); chain moves every frame from u 0.3.
```

```
SHOT 42b  108.85-109.68 s [103.67]  anchor WD(L38, "grab") - 0.2  (L38 "grab it.")
STORY: the end ring slides toward you.
BEFORE NEXT BEAT: the ring big and close.
WHERE: SET 10 view "gap", K.frame({ x: 540, y: 1350, z: 1.5 }).
LOOKS: none.
ACTING: chainIn 0.45 -> 0.7 over the shot (linear).
PROPS: chain, end ring.
CAMERA: as WHERE. capY 380.
LIGHT/LOOK: yourDoor gap threat 0.5.
SOUND: score silence; chain scrape.
REF: sets-sheet-v2 SET 10 gap.
NOT: the ring never stops before 42c.
CHECK: chain motion continuous across 42 -> 42b -> 42c (no chainIn jump).
```

```
SHOT 42c  109.68-112.14 s [104.46]  anchor WD(L38, "and") - 0.12  (L38 "And never let go.")
STORY: the end ring stops in front of you: it is yours to grab.
BEFORE NEXT BEAT: (end) the ring at rest, 300 px across, lit by the strip, 0.5 s.
WHERE: SET 10 view "gap", K.frame({ x: 540, y: 1600, z: 1.9 }).
LOOKS: none.
ACTING: chainIn 0.7 -> 0.9 over u 0-1.9 (ease out: it slows), held 0.9 from u 1.9.
PROPS: chain, end ring 300 px at chainIn 0.9 (FREE).
CAMERA: push 1 -> 1.04 to the cut. capY 380.
LIGHT/LOOK: yourDoor gap threat 0.5.
SOUND: score silence; the voice dry; the scrape stops at u 1.9.
REF: sets-sheet-v2 SET 10 gap.
NOT: no end card, no text, no logo.
CHECK: caption gone by L38.end + 0.3 = 112.04 (before 42d).
```

```
SHOT 42d  112.14-113.14 s [106.80]  anchor L38.end + 0.35  (silent; hang on L38)
STORY: cut to black.
BEFORE NEXT BEAT: (end of video).
WHERE: a black frame (#000000 rect over the whole frame; no film, no vignette).
LOOKS: none. ACTING: none. PROPS: none.
CAMERA: none. NO caption.
LIGHT/LOOK: black.
SOUND: FULL SILENCE.
REF: none.
NOT: no end card, no title, no "follow" text.
CHECK: every frame black; the mix silent from 112.14.
```

## MISSING APIs (the libs do not export this yet; the lib owner adds it before the board is built; nothing here is new art: it moves or exposes what the approved sheets already draw)

| # | API wanted | lib | shots | what it must do | rough-draft fallback until it lands |
|---|---|---|---|---|---|
| 1 | `K.windowLane(cam, t, { ph: 0 })` + slots per figure | KS | 13, 13b, 14, 15, 16, 18 | `ph: 0` drops the grey procession and third-Krampus placeholders (laneWorld draws them always today); slots return feet px + height px for `nikolaus`, `costumeA`, `costumeB` (pane AND through views), `krampus3` (already), and the two lightChain end points (fist, collars) so the board draws KP / KB figures there | placeholders stay (grey) |
| 2 | `K.yourDoor(cam, t, { view: "peep", ph: 0 })` slots per figure | KS | 41 | slots for `nikolaus`, `costumeA`, `costumeB`, `krampus3` (feet px, height px after the fisheye map) and the two chain ends; the board draws the real figures flat at those points inside the lens clip | placeholders |
| 3 | `K.stube(cam, t, { door: 0..1 })` | KS | 6 | the front-door leaf swings from closed (0) to the drawn wide-open state (1); snow and wind burst in at the opening while door < 1 | door already open at frame 1 |
| 4 | `K.hall(cam, t, { crack: 0..1 })` | KS | 20, 25, 26 | Resi's own door leaf in the near-left foreground (timber, handle, amber rim on its edge): 0 = a 120 px slit (the hall seen only through it), 1 = open 560 px; returns `slots.resiLeafEdge` (px) for her hand | no leaf (plain hall) |
| 5 | `K.finiRoom` / `K.hall` Fini's door handle: `K.hall(cam, t, { finiHandle: 0..1 })` + `slots.finiHandle` | KS | 22, 23 | the handle point (px) for the claw target; the handle rotates down 40 deg at 1 | the claw on the door edge at `finiDoor` + 95 cm height, no rotation |
| 6 | `KB.krampus({ rimCol: "#ff4a5a" })` | KB | 27, 28, 30 | overrides the rim colour of the chosen `light` (one rim colour per shot), so the attack shots take `K.mood(1).rim` (ember, MOODS `ember` at threat >= 0.7) | the "hall" amber rim |
| 7 | `KP.*({ walk: { phase, stride, back } })` | KP | 13b, 14, 32 | a walk cycle for any person/costume in any view: legs alternate (0.55 s per step adult, 0.45 Resi), arms counter-swing 10 deg, body bob 1.5 cm; `back: 1` = walking backward (Resi down the steps) | feet slide (precheck will flag FEET) |
| 8 | `KP.resi({ fistOpen: 0..1 })` | KP | 34, 34b, 36, 37b | continuous opening of the chain fist(s) (H2 / Hw / Hc): 0 closed, 0.4 = fingers lifted 1.5 cm off the chain, 0.6 = index finger straight; the chain stays across the palm; no pose swap | fist stays closed (34b, 37b lose their beat) |
| 9 | `KP.resi({ wrap: 0..2 })` continuous | KP | 32b | the chain winds round the fist continuously (one turn per unit, the tabs and links rotate in), no drawing swap at 1 and 2 | wrap 0 until u 1.0, then 2 on a chain swing (a visible change, flagged) |
| 10 | `KP.cuffSvg({ x, y, k, wipe: 0..1, t })` (and wire it into the KS `cuff` hook) | KP | 13 | Resi's sleeve cuff + the simple flat hand on the glass, palm toward the pane, wiping one circle (wipe 0 -> 1 = one turn of radius 180 px) | the grey cuff placeholder |
| 11 | `K.frontStep(cam, t, { view: "wide" })` door layers: return `layers { back, door, front }` | KS | 32, 38 | the door jambs, lintel and step nosing in `front`, so a figure can stand IN the doorway (the creature coming out, Papa in the door): composite `back + figure + front` as cutaway does | figures drawn over the door frame |

Count: **11 MISSING APIs** (KS 6: 1, 2, 3, 4, 5, 11; KP 4: 7, 8, 9, 10; KB 1: 6). The board builder starts on the fallbacks
behind one switch per item, `HAVE = { lanePh, peepPh, stubeDoor, hallCrack, finiHandle, rimCol, walk, fistOpen, wrapT,
cuff, stepLayers }`, and flips each switch when the lib owner reports it landed.
