# Banshee: SHOT SPEC for the board + rough draft (director -> builder, 3 Dec 2026)

Format: `docs/templates/SHOT-SPEC.md`. Story: `STORY.md` v1 (LOCKED; every beat kept, nothing rewritten). Design:
`DESIGN-PEOPLE.md`, `DESIGN-SETS.md`, `FABLE-CHECK.md` (F0, "Before any shot", "Director's decisions"), `FIX-DESIGN-R3.md`.
Music: `SOL-MUSIC.md`. Every number below is decided. If a line is missing, two lines disagree, or a named API does not
exist, STOP and ask; never pick a look, pose, camera or beat yourself. What the libs cannot draw yet is in **MISSING API**
at the end, each with the fallback the rough draft uses until it lands.

## Header

**Files to create (pattern `storyboards/series/legend/hidebehind/hb*.mjs`; the newest copy of that pattern is
`tk*.mjs` on `origin/legend-tiktik`; copy the structure, not the shots):**
| file | job | copy from |
|---|---|---|
| `storyboards/series/legend/banshee/bn.mjs` | the board: voices, timeline, shots, captions, `parts / draw / probe / TIMELINE / LINE / DUR` | `hb.mjs` |
| `storyboards/series/legend/banshee/bn-render.mjs` | 2 silent exports (subs / no subs), `--from --to` | `hb-render.mjs` |
| `storyboards/series/legend/banshee/bn-mix.mjs` | voices + music + sfx -> `out/legend-banshee/mix.wav` | `hb-mix.mjs` |
| `storyboards/series/legend/banshee/bn-still.mjs` | stills at times | `hb-still.mjs` |
| `storyboards/series/legend/banshee/bn-strip.mjs` | 12 fps strip per shot id | `hb-strip.mjs` |

Out dir `out/legend-banshee/` (voices already in `out/legend-banshee/vo/L01..L28.wav`). Libs: `import * as BS from
tools/svg2d/lib/legend-banshee-sets.mjs`, `import * as B from tools/svg2d/lib/legend-banshee-people.mjs`, captions from
`tools/svg2d/lib/captions.mjs`; `attachedArm` from `tools/svg2d/lib/limbs.mjs` only where a block says so. No other drawing lib.

**Format.** 1080 x 1920, 30 fps, built on the 1x timeline; delivery speeds it to 1.05x.
**Total 103.82 s at 1x = 98.88 s posted** (story estimate 95: the real voice is longer, see NOTES). 42 story shots in
59 framings (`a`/`b` = two framings of one story shot, each a separate `shot()` entry). Times below: 1x seconds;
[posted] = 1x / 1.05. u = seconds since the shot's start, T = 1x time, `E(v) = ease(clamp(v))`, `tr(keys, u)` from the libs.

**Voices (bn.mjs top, as hb.mjs).** VO = `out/legend-banshee/vo`, text from `lines.json` `lines` (captions use that text,
never the `say` spelling). NO silence trim: use the wavs as delivered (`durations.json`, x1.15 reads); their pauses are
the reading. Replace hb's GAP chain with absolute starts `AT` (1x):
L01 0.00, L02 5.30, L03 8.05, L04 10.43, L05 13.70, L06 18.55, L07 21.70, L08 23.38, L09 26.95, L10 28.25, L11 31.92,
L12 37.30, L13 43.95, L14 53.47, L15 54.77, L16 59.17, L17 61.12, L18 63.40, L19 67.17, L20 71.62, L21 75.67, L22 78.07,
L23 81.67, L24 84.47, L25 90.57, L26 92.97, L27 97.17, L28 100.17. `DUR = 103.82`.
Speech end inside each wav (silencedetect -45 dB; use for `ln.end` / caption hold, not the file length): L01 5.05, L02 2.60,
L03 2.19, L04 3.12, L05 2.75, L06 2.72, L07 1.49, L08 2.99, L09 0.78, L10 3.49, L11 3.79, L12 1.88, L13 1.81, L14 1.08,
L15 3.72, L16 1.55, L17 2.11, L18 3.58, L19 1.69, L20 1.71, L21 2.10, L22 3.35, L23 2.42, L24 3.04, L25 1.88, L26 3.92,
L27 2.38, L28 0.77. Internal pauses used as cut points (s into the wav): L01 2.73-3.05, L02 0.95-1.20, L04 1.10-1.64,
L05 0.80-1.28, L08 0.69-1.33, L11 0.36-0.56 / 1.17-1.49 / 2.68-3.01, L12 0.51-1.39, L15 0.54-1.36 / 1.91-3.01,
L18 1.03-1.62, L23 0.68-1.14, L24 1.50-1.97, L25 0.62-0.84, L26 2.07-2.26.
**`*.words.json` does NOT match the wavs** (L12 "quick" 0.94 vs audio 1.39; L15 "it" 2.54 vs 3.01; L11 "with" 3.51 vs
~3.01): re-run the word aligner on the delivered wavs before captions (NOTES open point 1); never anchor a shot on WD().

**Board helpers (in bn.mjs; no new look):**
- Frame 0 code VERBATIM from `tools/svg2d/scenes/banshee-creature-sheet.mjs` lines 36-59: `f0Pane`, `f0Her`, `f0Key`,
  `KEY`, `frame0(t, o)`. **The R3 S2 moon-side cold face key is `f0Key(w, id)` (lines 44-51) with `KEY = { lit: 0.85,
  shade: 0.9 }` (line 52); frame0() draws it inside the aperture clip right after `her.svg` (line 57).** It is reused, not
  redrawn: `KEYF(cx, cy, k, id) = f0Key({ face: { x: cx, y: cy - 20 * k / 17 }, zoom: k / 17 }, id)` with (cx, cy, k)
  = the x, y, k that `f0Her` passed to `bansheeGlass`; every glass shot (1, 2, 30, 31a, 34b, 36, 37) draws KEYF right
  after her svg, inside the same clip.
- `HER(t, w, o) = f0Her(t, w, o)` for every glass shot: it places her relative to the clear pane of whatever window the
  set drew (bbox of `w.glass`, k = 17 x paneWidth / 766). Outside shot 1 always pass `o.wail`, `o.fog`, `o.hairSpread`
  and the rest in `o.her` (press, recede, glassLight, look, lookY, headTilt, tendrils, moonRim, hairDrift, expr, tear).
- `at(c, X, Z, Y = 0) => { const p = BS.PC(c, X, Y, Z); return { x: p.x, y: p.y, k: p.s / 100 }; }`: a person's origin
  (midpoint between the soles; seated poses too) and k (px per cm).
- `cam(k, cx, cy, dx, dy, fn)` and `face(x, y, r)` from hb.mjs lines 67 and 72: every "push a -> b about (x, y)" below is
  `cam(lerp(a, b, E(u / dur)), x, y, 0, 0, ...)` unless a block gives other timing.
- Gaits (9a skip, 20a shuffle, 35a run): key A = the named pose, key B = the same pose with `W.R`<->`W.L` and
  `legs.R`<->`legs.L` swapped and every lat sign flipped; tween A -> B -> A on the step period named in the block.
- Draw order, room (night): `r.outside` -> aperture clip `<clipPath d=r.window.clip>` { HER svg + KEYF, or her hand } ->
  `r.back` -> people + props -> `r.front` -> `r.light` -> `BS.grade()` -> `BS.vignette()`. Exterior/stile/street:
  `back` -> figures -> `front` -> `light` -> `BS.vignette()`. Call order per frame: `B.resetIds(); BS.resetIds();`
  `BS.lightState(...)` (or `BS.mood(...)`) FIRST, then `BS.defs()`.
- People: every person `t: T, breathe: 1` unless the block says otherwise; `light` and `key` as the block says. A
  pose name + overrides = the pose's fields with the named keys replaced. Talking: `talk: 0.4` during the speaker's
  speech segments only. No blinks except where a block names them; the Banshee never blinks.
- Props held: `prop: { R: {...} }` as in the pose tables (GRIP rules in the people lib header). Standing tongs on the
  hearth (shots 10, 16 until taken): `B.tongs({ state: "whole", heat: 0, light: "W" })` at `r.slots.tongs`, origin
  moved up 58 cm (`y - 58 * k`) so the tips stand on the hearth stone, `rotate(6) scale(k)`. The set draws no tongs.
- Captions: hb `OPT` with `KEY = /banshee|crying|comb|silver|hand|iron|never|morning|grey|leave|window|tonight/i`;
  `capY` per block (upper third, y 200-640, never over a face: each block's capY is cleared against its faces).
  Register with `face()` every face in frame (Nora, Granny, the Banshee) for `probe()`.

**Light (DESIGN-SETS + LIGHT_STATES, nothing new):** inside `lightState("night-calm")` shots 1-16 (people `light: "W"`),
`"night-threat"` 17-35 (people `"F"`; the switch is the candle snuff frame in 17), `"relief"` 25a-25b, `"embers"` 37
(people `"E"`), `"morning"` 38-39 (people `"M"`); outside `lightState("night-threat")` (3a, 3b, 13a), stile `mood("day")`
(6-9, people `"D"`), street `mood(0)` (40-42). The Banshee: `"G"` behind glass, `"N"` outside, `"O"` in the gap
(18, 20b, 21a, 22), `"D"` day (8, 9b), `"X"` far (42; 26 is the room's own far shape). Night mean lum 22-40 % outside,
36-50 % inside (director's decision), >= 25 % in the first 8 s.

**Music + SFX plan (bn-mix.mjs, hb-mix pattern; Sol's cue table respotted to the real timeline).** Sol spotted the
STORY estimate; the three hits keep their order and their silences, at the real picture frames:
latch Sol 34.20 -> **39.60 1x [37.71]**, snap Sol 42.40 -> **48.55 1x [46.24]**, eyes slide Sol 62.40 -> **71.42 1x [68.02]**.
Pieces P01-P12 are not generated yet (NOTES open point 2): the mix places them by these in-points with clip edits.
| cue | in -> out (1x) | shots | what (Sol) |
|---|---|---|---|
| P01 | 0.00 -> 11.95 | 1-5 | dry cello G3 at frame 0; thin from 5.10; strings out at 7.95 (the nail squeal owns shot 4); chanter D5 0.30 s at **10.95** (first clear comb frame) |
| P02 | 11.95 -> 16.55 | 6-7b | harp plucks 11.95, 12.75; calm 1 figure from 13.60, last pluck gone before 16.55 |
| (none) | 16.55 -> 21.50 | 8-9b | score cut at **17.95** (head turn); FX only |
| P03 | 21.50 -> 28.15 | 10-12 | spaced cello/viola from 21.50; chanter D5 **27.78**, E-flat5 **28.155** (after "That's hers.", Sol: keep picture timing) |
| P04 | 28.15 -> 35.30 | 13a-14b | short bows ~1.2 s apart closing to ~0.5 s; clean gap before the end of "with your hand." (35.71) |
| P05 | 37.20 -> 38.40 | 16 | two dry strokes 37.20, 37.55; tails gone by 38.40 |
| MUTE | **39.18 -> 39.60** | 16 end | full silence all tracks (0.42 1x = Sol 0.40) |
| (none) | 39.60 -> 41.70 | 17 | latch click 39.60 is the hit; score out |
| P06 | 41.70 -> 47.70 | 18-20b | nails on wood first; pizzicato from 41.95; out under L13 (43.95-45.76); 4 cello pulses **45.90, 46.55, 47.12, 47.58** (first = Nora's first step) |
| MUTE | **48.08 -> 48.55** | 20b end | full silence (0.47 1x) |
| P07 | 48.55 (0.20 s) | 21a | strings stab under the snap, both transients on the grab frame |
| (none) | 48.75 -> 54.67 | 21b-24b | score out; the shriek 50.37 is the loudest event; clang 51.32 |
| P08 | 54.67 -> 56.92 | 25a | calm 2: Granny's full cell, open D4 under the first note; last bow ends 56.92 |
| P09 | 58.57 -> 69.02 | 26-29 | far keen leads at 59.05; tighten after 61.40; thin on "who was she crying for now?" (65.02); single cello A3 at **67.02** |
| (none) | 69.02 -> 70.85 | 30 | close keen + glass room tone only |
| MUTE | **70.85 -> 71.62** | 30 end, 31a | full silence; the eyes break it at 71.42, L20 enters 71.62; score and FX stay out through 31b |
| P10 | 73.42 -> 88.17 | 32-36 | cello 73.42; chanter D5-E-flat5-A4 from 74.02, last note clipped by 75.47; shared D5 at **77.92** (comb stroke 1), fiddle E5 78.295, F-sharp5 78.67, D5 79.42; no fiddle D5 after L23 (gap < 0.4); vigil cello strokes 85.30, 87.50 |
| MUTE | 88.17 -> 90.42 | 37 | silence (Sol: the mix drops to silence for the sleeping latch) |
| P11 | 92.62 -> 97.07 | 38b-39b | viola A4 at 92.62; full chanter cell, D5 on **95.07** (first frame of the grey hair); duck on "Granny's grey hair" |
| P12 | 97.07 -> 101.20 | 40-41 | pizzicato 97.10, 98.95 in step gaps; one viola bow 99.65, tail down by 101.20 |
| (none) | 101.32 -> 103.82 | 42 | score out; distant keen 101.72; **hard cut of the whole mix at 103.82**, mid-cry |
| sfx (new, Jonny approves by ear; all behind `PENDING`) | id | T (1x) |
|---|---|---|
| keen, close (Sol's FX takes) | `bs-keen-close` | 0.90 (in, -10 dB under L01, out 4.0); 60.87-63.32 circling; 69.02-70.85; 78.0 soft tail; 86.10 faint |
| keen, far | `bs-keen-far` | 5.15-7.95; 18.45-21.50; 21.50-21.90 (bridge); 28.15-29.50 and 30.60 (passes); 59.05 rising; 101.72 |
| sob / shriek | `bs-sob` / `bs-shriek` | 16.55 / 50.37 (full level) |
| nails on glass / on wood | `bs-nails-glass` / `bs-nails-wood` | 8.15, 8.75, 9.25 / 41.70-43.70 |
| knock x3 / cups rattle | `bs-knock` / `bs-cups` | 35.83, 36.11, 36.39 / 36.55 |
| coals roar / latch / creak / breath / snuff | `bs-coals` / `bs-latch` / `bs-creak` / `bs-breath` / `bs-snuff` | 38.20 / 39.60 and 58.97 / 39.90 / 40.50 / 40.80 |
| snap / clang | `bs-snap` / `bs-clang` | 48.55 / 51.32 |
| beds: wind / stream + birds / room tone / morning birds / rain | `bs-wind` `bs-day` `bs-room` `bs-dawn` `bs-rain` | 5.10-7.95 and 28.15-30.00 / 11.95-17.95 / 21.50-88.17 under all / 90.42-97.07 / 97.07-103.82 |
| chair rock / wet steps | `bs-chair` / `bs-steps` | 90.60 / each foot plant in 40, last 99.90 |
Score 0.45 under speech, gap ceiling 0.80, keen 9-12 dB under dialogue except the shriek (Sol section 5). Master as hb.

**Render order of work (playbook section 3):** build -> `node tools/svg2d/armcheck.mjs` -> first + middle still of every
shot (bn-still, contact sheet) -> the director's "Before any shot" check on the stills of shots 1, 10, 3b, 8, 20a
(people in sets, A7) -> fix numbers only where a CHECK fails -> precheck -> draft -> mix -> 12 fps strips of every shot
and of frame 0 -> story check. At most 3 check-fix rounds.

**Swipe rule:** a new framing at least every 2.62 s at 1x (= 2.50 s posted), with real action. Over it: only shot 36
(3.90 s, the time-passing shot STORY.md names). Every other framing is <= 2.60 s at 1x (2.48 posted).

---

## Shot blocks (1x; [posted])

Camera objects are `{ x, y, z, yaw, f, h0 }` for `BS.PC` (level camera, yaw about Y, h0 = screen y of the eye line);
named ones (`K..`) are listed once and reused. People: `pose` from NORA_POSES / GRANNY_POSES, `expr` from the KEYS tables.

```
SHOT 1  0.00-2.60 [0.00-2.48]  (L01 0.00 "If you hear a woman crying outside your window tonight...")
STORY: a dead-white woman's face is pressed to the window above a frightened girl in bed who does not turn round.
BEFORE NEXT BEAT: wail 0.5 and the fog ring 0.7 reached (2.2 s); Nora's eyes slid toward the window (from 1.2 s).
WHERE: frame0(T) verbatim: SET 2 flat layout (F0 numbers), her face centre (505, 830) tilted 12 deg, Nora noraBed at r.slots.nora (300, 1590).
LOOKS: her irises down on Nora (lookY -0.6) all shot, because Nora has her comb; Nora N-frozen eyes front, then look 0 -> 0.8 at 1.20-1.45 (toward the window behind her: she feels it); she never turns.
ACTING: frame0 code as is (hair spread 0.55 -> 0.75 in 0.4 s, one tear runs, wail 0 -> 0.5 from 0.4 to 2.2 s eased, fog 0 -> 0.7). Additions, the only ones: noraBed `look` tween above; `breathe` 1 -> 0 at 0.3 (breath held).
ONSET/SWIPE: hair creeps from frame 0, jaw from 0.40; new framing at the cut 2.60.
PROPS: none visible (the comb is in the fist under the pillow).
CAMERA: frame0Cam(clamp(T / 2.4)): 6 % push about (540, 960), ease inOut. capY 300 (on thatch / top lights; nothing of her above y 500).
LIGHT/LOOK: lightState("night-calm") as the frame0 code; Nora brightness(0.92) as the code; f0Key moon-side key (R3 S2).
SOUND: P01 dry cello G3 at 0.00; L01 at 0.00; bs-keen-close opens 0.90 under the VO.
REF: frame0-full-v4.jpg, frame0-wail-v4.jpg, frame0-strip-v3.jpg; STORY shot 1; F0.
NOT: no title or lettering; no change to F0 numbers; no hand on the glass (the hand is shot 4's); Nora never turns.
CHECK: still at 0.00 = frame0-full-v4; lum 36-48 %; her face the brightest, coldest area (lit side ~#dfe6ff); strip: jaw starts 0.40.
```

```
SHOT 2  2.60-5.10 [2.48-4.86]  (L01 3.05-5.05 "...someone in your house won't see the morning.")
STORY: Nora is awake and crying; behind her the face pulls back into the dark and leaves its breath on the glass.
BEFORE NEXT BEAT: the empty pane with the fog oval, its clear mouth hole and six streaks, 0.4 s clear (4.70-5.10).
WHERE: frame0(T, { push: false, her: overrides below }) inside cam(1.30 -> 1.36, 300, 1590, 30, 90): Nora's face centre lands at (330, 1680), her crown at y ~360.
LOOKS: Nora's eyes pulled to the window behind her (look 0.8), head still, because she knows it is there; the Banshee's irises stay on Nora until they go dark.
ACTING: Nora noraBed expr N-tears (state 0; state 1 = tremble mouth from u 1.2): tear wells u 0.2 and runs sideways over the bridge into the pillow by u 1.4. Her: wail tr([[0,0.5],[0.5,0.2]]), press tr([[0,1],[0.17,0]]) (5 frames, nose patch last), recede tr([[0.17,0],[1.37,1]]) eased, glassLight tr([[0.17,1],[0.9,0]]), fog 0.7, hairSpread 0.75. Room: fog 0.1 -> 0.7 at u 0.17 (the print stays), streaks 0 -> 1 over u 0.3-1.3 (the hair leaving the glass).
ONSET/SWIPE: press releases at u 0; new, closer framing (x1.30 vs x1.06).
PROPS: none.
CAMERA: as WHERE, push ease inOut over the shot. capY 260, one row (her crown 360).
LIGHT/LOOK: night-calm; f0Key inside the clip as frame0.
SOUND: P01; bs-keen-close fades out by 4.0 as she recedes.
REF: frame0-full-v4.jpg; DESIGN-PEOPLE shot 2 rows (Banshee + Nora).
NOT: no other camera angle; Nora's head does not move; her irises are the last thing to go dark.
CHECK: 12 fps strip: press -> 0 in 5 frames, the face shrinks back; last 0.4 s: fog oval + streaks, no face; caption box above y 340.
```

```
SHOT 3a  5.10-6.35 [4.86-6.05]  (L02 5.30-6.25 "In Ireland,")
STORY: outside: the cottage under the moon, one lit window, a tall grey figure at it.
BEFORE NEXT BEAT: the figure at the lit window, readable as a tall pale woman, 0.8 s.
WHERE: SET 3 exterior(C3a, T, { mist: 1, passes: 0, glow: 1, fig: 1 }); C3a = { x: 0.8, y: 1.4, z: -2, yaw: 0, f: 2000, h0: 1050 } (window 3 at (540, 1100), r.figure (540, 1295) s 175). The Banshee banshee({ state: "window", view: 160, trueSide: true, light: "N", x: r.figure.x, y: r.figure.y, k: r.figure.s / 100, W/E/hand/handTurn/HA as shot3() of banshee-creature-sheet.mjs, mist: 0.3, hairDrift: 1, t: T }).
LOOKS: her head down at the glass (she looks in at Nora); no face shows.
ACTING: hair drift with no wind; mist bands drift; no other motion (3b carries the move).
ONSET/SWIPE: drift from frame 0 + push; cut 6.35 to a new framing.
PROPS: none.
CAMERA: push 1.00 -> 1.05 about (540, 1100). capY 300.
LIGHT/LOOK: lightState("night-threat") (outside palette), moon [800, 330, 140].
SOUND: bs-wind in 5.10; bs-keen-far 5.15 under L02; P01 thinned to single strokes.
REF: sets-sheet-v2 (SET 3), creature-sheet-v2 (shot 3 cell).
NOT: no face, no second figure; the roof ridge not cut by the frame.
CHECK: still 5.7: figure >= 300 px tall, a paler patch (lit wall, mist) behind her; lum >= 25 %.
```

```
SHOT 3b  6.35-7.95 [6.05-7.57]  (L02 6.50-7.90 "they call her the Banshee.")
STORY: close on her at the window: she is real, huge, and wants in.
BEFORE NEXT BEAT: the eave hand let go and come down onto the top of the pane.
WHERE: exterior(BS.CAM.extWin, T, { mist: 1, glow: 1, figure: true }) + B.banshee with EXACTLY shot3()'s call (banshee-creature-sheet.mjs lines 68-80: x 439, y 1560, k 4.3, view 110, trueSide, state "window", light "N", W R [-15,213,29.9] L [15,60,49], E, hand R BH2 L BH9, handTurn R {yaw 180, pitch -70}, HA R -10, warmRim "#ffb061", warmSide 1, warmArms ["R"], mist 0.3) with t: T. The sheet's own wall/thatch guides are NOT copied.
LOOKS: head down at the glass (at Nora); behind profile, no face.
ACTING: u 0.30-0.70 the head slides 15 cm along the glass: posture { head: [61 + 15 * E((u - 0.3) / 0.4), 127] }; the body follows late (headLock): posture.hump x 40 + 15 * E((u - 0.5) / 0.5). u 1.00-1.55 the eave hand lets go: curl R lobes open one by one (0.1 s apart), W.R [-15,213,29.9] -> [-15,160,31] eased, hand R BH2 -> BH1 at 1.40 (flat on the pane top).
ONSET/SWIPE: hair drift from frame 0, head slide 0.30.
PROPS: none.
CAMERA: hold + drift push 1.00 -> 1.03 about (600, 900). capY 300.
LIGHT/LOOK: night-threat outside; warm rim from the lit window.
SOUND: bs-keen-far peaks in the gap after "Banshee" (7.90).
REF: creature-sheet-v2 shot 3 cell; FABLE C6; DESIGN-PEOPLE shot 3 row.
NOT: no face, no legs; the elbow stays her highest point until the hand lets go.
CHECK: ground to hump >= 640 px; 12 fps strip: head leads, body follows late; hand lands on the pane top by 1.55.
```

```
SHOT 4  7.95-10.35 [7.57-9.86]  (L03 8.05-10.24 "And Nora knew exactly why she'd come.")
STORY: from inside: her long pale hand drags down the glass, cracked nails squealing, leaving wet streaks.
BEFORE NEXT BEAT: the hand sunk below the sill; four wet streaks on the pane.
WHERE: room(K4, T, { ...lightState("night-calm"), streaks }); K4 = { x: 2, y: 1.25, z: 3.8, yaw: 90, f: 1700, h0: 800 } (pane 900 px wide, sill front y 1503). Her hand B.bansheeHand({ pose: "BH1", light: "G", press: 1, rose: true, ts: 1, fore: 30, ang: 0, k: 20, x: 520, y: wristY }) inside the aperture clip (behind the glass, before r.back so the sill covers the wrist).
LOOKS: none (no face).
ACTING: wristY 1000 at u 0; three drags with stops: +200 px (10 cm) u 0.20-0.55, +160 px u 0.80-1.10, +280 px u 1.30-1.90; arch 1 during each drag, 0 at stops; the middle lobe catches once at u 1.00 (wristY frozen 3 frames); room streaks = drag progress 0 -> 1; u 2.00-2.30 lobes curl off the glass one by one (curl R [1,1,1] staggered 0.1 s) and the hand sinks +300 px below the sill.
ONSET/SWIPE: first drag at u 0.20; new place (inside), new size.
PROPS: none.
CAMERA: K4 + push 1.00 -> 1.04 about (540, 1100). capY 300 (lobe tips never above y 460).
LIGHT/LOOK: night-calm; glass layer over her hand (reflection band, fire strokes).
SOUND: strings out at 7.95; bs-nails-glass on each drag 8.15, 8.75, 9.25.
REF: creature-sheet-v2 handGlass cell; DESIGN-PEOPLE shot 4 row; Sol ref 4.
NOT: no face, no Nora; three lobes and a thumb, never four fingers.
CHECK: hand >= 540 px (28 %), nails >= 90 px; strip 12 fps: three drags with stops, streaks follow the nails.
```

```
SHOT 5  10.35-11.95 [9.86-11.38]  (L04 10.43-11.53 "Because that afternoon...")
STORY: under the pillow Nora's fist opens: a silver comb, long white hairs in its teeth, still wet.
BEFORE NEXT BEAT: the comb lying across her open palm, white hairs clear, 0.6 s.
WHERE: MISSING API 2 (noraFist). Background: the frame-0 set only (room(frame0Cam(0), T, { ...lightState("night-calm"), face: false }) outside+back+front+light, no her, no Nora body) inside cam(3.2, 455, 1800, 85, -650): the fist slot lands at (540, 1150).
LOOKS: none.
ACTING: u 0.25-0.58 the fist turns palm up and opens, third lobe to first, thumb last; the comb across the palm, teeth toward the lobes; palmMarks 0.5; tremble 0.3; first clear frame of comb + white hairs u 0.60 (10.95); the hairs lean toward the window (silverComb reach 0.3, reachDeg -60).
ONSET/SWIPE: tremble from frame 0, open from u 0.25; insert size.
PROPS: B.silverComb({ light: "W", hairs: "white", hairLen: 30, wet: 1, glint: 0.4 }) H3 palm grip, k 30.
CAMERA: hold + push 1.00 -> 1.03 about the comb. capY 300.
LIGHT/LOOK: night-calm (candle + fire).
SOUND: chanter D5 0.30 s at 10.95, then rest.
REF: props-people-v2 (silver comb); DESIGN-PEOPLE Nora shot 5 row.
NOT: white hairs (never grey here); no Nora face.
CHECK: comb >= 330 px long side, each hair >= 9 px; white hairs on ground <= 35 % lum.
```

```
SHOT 6  11.95-13.60 [11.38-12.95]  (L04 12.07-13.55 "...she'd found it lying on a stile.")
STORY: day, grey-green mist: on the stile's top step a silver comb glints.
BEFORE NEXT BEAT: one glint sweep along the comb's back.
WHERE: BS.mood("day"); stile(BS.CAM.comb, T, { comb: 1 }); silverComb at r.slots.comb (686, 1445), k = slots.comb.s / 100 (29), rot -8.
LOOKS: none.
ACTING: glint 0 -> 1 over u 0.30-1.10; one sparkle at u 0.70; mist drifts; the white hair ends stir (reach 0.2).
ONSET/SWIPE: mist from frame 0, glint 0.30; day cut = new world.
PROPS: B.silverComb({ light: "D", hairs: "white", hairLen: 30, wet: 1, glint, sparkle }).
CAMERA: CAM.comb, push 1.00 -> 1.05 about (686, 1445). capY 300.
LIGHT/LOOK: DAY table; the comb the brightest thing.
SOUND: P02 harp 11.95, 12.75; bs-day (stream, birds) in.
REF: sets-sheet-v2 (stile), props-people-v2.
NOT: no person; no night colours.
CHECK: comb ~320 px; lum >= 35 %.
```

```
SHOT 7a  13.60-14.85 [12.95-14.14]  (L05 13.70-14.48 "Real silver,")
STORY: Nora picks it up, beaming, and turns it in the light.
BEFORE NEXT BEAT: two wrist rolls with the glint sliding.
WHERE: stile(K7a, T); K7a = { x: 1.35, y: 1.15, z: 2.45, yaw: -38.27, f: 1640, h0: 950 }; Nora at(K7a, 0.55, 3.55) (604, 2338, k 12.07) pose n7-pick (3q, day costume, light D, key -1).
LOOKS: Nora on the comb in her hand, because it is beautiful.
ACTING: cut on the lift: W.R [-9, 95, 30] -> [-9, 108, 27] u 0-0.30; prop rot 12 -> 52 -> -28 -> 12 at u 0.35 / 0.65 / 0.95 / 1.25 (wrist roll 40 deg each way twice); glint follows the roll 0.35 -> 0.9; heel up (pose legs); talk on L05.
ONSET/SWIPE: lift at frame 0.
PROPS: silverComb (pose prop, hairs white 22, glint).
CAMERA: K7a, push 1.00 -> 1.06 about (604, 793). capY 330.
LIGHT/LOOK: DAY.
SOUND: P02 calm 1 figure from 13.60; L05.
REF: people-sheet-v2 (Nora day), DESIGN-PEOPLE Nora shot 7.
NOT: no figure in the mist yet; Nora not looking at camera.
CHECK: comb in the pinch, no gap; Nora's face >= 240 px.
```

```
SHOT 7b  14.85-16.55 [14.14-15.76]  (L05 14.98-16.45 "perfect for Granny's long hair.")
STORY: it's a gift for Granny: she hugs it to her chest and looks toward home.
BEFORE NEXT BEAT: the hug held 0.4 s, eyes off toward home.
WHERE: stile(K7b, T); K7b = { x: 1.05, y: 1.2, z: 2.55, yaw: -26.57, f: 2236, h0: 1020 }; Nora at(K7b, 0.55, 3.55) (head (540, 860), k 20) pose n7-pick with overrides below.
LOOKS: u 0.6 Nora looks off toward home (headTurn -25, look -0.6), because Granny is there.
ACTING: u 0.15-0.65 both hands bring the comb to her chest: W R [-4, 100, 12], L [4, 98, 12], H R hold, L palm over it; N-beam with blush 1.2; talk on L05.
ONSET/SWIPE: hands move at u 0.15; closer framing.
PROPS: silverComb held at the chest.
CAMERA: K7b hold + drift 2 % right. capY 330.
LIGHT/LOOK: DAY.
SOUND: P02; last pluck gone before 16.55.
REF: DESIGN-PEOPLE Nora shot 7.
NOT: no danger in this frame (calm 1).
CHECK: face ~400 px; crown below y 640.
```

```
SHOT 8  16.55-18.45 [15.76-17.57]  (silent)
STORY: behind Nora, by the stream in the mist, a white-haired woman combs her hair; she stops; her head starts to turn; Nora doesn't see.
BEFORE NEXT BEAT: her head 30 deg round, the cheek not yet clear.
WHERE: stile(K8, T); K8 = { x: 0, y: 1.6, z: 1.4, yaw: 1.78, f: 3200, h0: 783 }; Nora at(K8, -0.05, 3.3) (356, ..., k 16.86, face ~330 px) pose n8-admire (light D, key -1), lower left; the lure B.bansheeDay({ ...at(K8, 0.9, 11.7) (720, 1279, k 3.1), sheet: 80, mist: 0.33, t: T }) on the stream stone.
LOOKS: Nora on the comb (admire) all shot, never round; the lure faces the stream, then turns 30 deg toward Nora.
ACTING: Nora: u 0-1.2 rubs the comb on her left sleeve three strokes (W.R lat -8 -> -2 -> -8, 0.4 s each), u 1.2-1.9 holds it up to check (n8-admire); u 1.45 a shiver: headNod -4 and back in 6 frames. Lure: rake 0 -> 1 over u 0-0.9, lift, rake again from u 1.0, stop at 0.5 by u 1.2 (4 frames ease); hairDrift 1 -> 0 at u 1.2 for 6 frames, then 1; headTurn 0 -> 30 over u 1.40-1.73 (10 frames).
ONSET/SWIPE: rake from frame 0; new framing (deep two-plane).
PROPS: silverComb in Nora's hand.
CAMERA: K8 hold, push 1.00 -> 1.04 about (720, 1000). no caption.
LIGHT/LOOK: DAY (mist white 0.45).
SOUND: bs-sob 16.55; score cut on the head turn 17.95; birds stop 17.95, stream stays.
REF: creature-sheet-v2 day lure cell; DESIGN-PEOPLE Banshee shot 8, Nora shot 8.
NOT: no face on the lure (cut before the cheek clears); Nora never looks round; no breath cloud (no API).
CHECK: lure >= 460 px tall, with hair >= 520 px wide; strip: rake, stop, 10-frame head turn.
```

```
SHOT 9a  18.45-19.75 [17.57-18.81]  (L06 18.55-21.27 "She never heard the crying start behind her.")
STORY: Nora skips off with the comb in her pocket.
BEFORE NEXT BEAT: Nora out of frame right.
WHERE: stile(K9a, T); K9a = { x: -0.3, y: 1.2, z: 0.6, yaw: 19.7, f: 1822, h0: 778 }; Nora path at(K9a, 0.5, 3.4) (420, 1530) -> at(K9a, 1.9, 2.3) (1705, exits), linear over u 0.35-1.30; view 60 (3q to screen-right), light D, key -1.
LOOKS: ahead, home; never back.
ACTING: u 0-0.35 the comb into the apron pocket (W.R [-8, 75, 8]), two pats u 0.25, 0.33 (pose n9-skip comb true); u 0.35-1.30 skip gait: key A n9-skip <-> key B, 0.5 s per skip, hip up 6 cm at mid-hop (hip [0, 2.5 + 6 * sin(pi * phase), 0]), hairSwing +-14 lagging 3 frames; N-beam.
ONSET/SWIPE: hand to pocket at frame 0.
PROPS: comb in the pocket (back shows 2 cm).
CAMERA: K9a hold. capY 300.
LIGHT/LOOK: DAY.
SOUND: bs-keen-far from 18.45 under L06 (-10 dB).
REF: DESIGN-PEOPLE Nora shot 9.
NOT: no Banshee in this frame.
CHECK: feet on the ground line at each step contact.
```

```
SHOT 9b  19.75-21.50 [18.81-20.48]  (L06 continues)
STORY: the stile is empty, then a wet white hand grips its top stone.
BEFORE NEXT BEAT: the hand over the stone, lobes tightening once.
WHERE: stile(BS.CAM.stileEmpty, T, { comb: 0 }); B.bansheeHand({ pose: "BH2", light: "D", wet: 1, ts: -1, fore: 22, sleeve: true, rose: true, ang: -6, k: 4.3, x: r.slots.hand.x, y }) at slots.hand (639, 771).
LOOKS: none.
ACTING: empty u 0-0.50; u 0.50 three nail tips over the far edge, 3 frames apart (y from +6 cm below the top line); u 0.70-1.00 lobes follow and hang 16 cm down the near face; u 1.00 thumb round the stone's end; u 1.00-1.20 wrist rises 6 cm and stops; u 1.50 lobes tighten once (curl +0.15, 6 frames).
ONSET/SWIPE: mist drift + push from frame 0; hand 0.50.
PROPS: none.
CAMERA: CAM.stileEmpty, push 1.00 -> 1.35 about slots.hand over u 0.40-1.75 (hand -> ~157 px). capY 300.
LIGHT/LOOK: DAY, the hand wet.
SOUND: bs-keen-far +2 dB; stream.
REF: DESIGN-PEOPLE Banshee shot 9; creature-sheet-v2 stile cell (lit by day here, not moon).
NOT: no figure, no face; three lobes + thumb; no water trails (no API: MISSING 9).
CHECK: hand >= 140 px by 1.2; the lobes on the stone, no gap.
```

```
SHOT 10  21.50-23.30 [20.48-22.19]  (L07 21.70-23.19 "Granny knew that sound.")
STORY: night, inside: Granny by the fire hears it; her needles stop; the iron tongs gleam on the hearth beside her.
BEFORE NEXT BEAT: needles stopped, rocking dead, eyes up.
WHERE: room(K10, T, { ...lightState("night-calm"), rock }); K10 = { x: 0.9, y: 1, z: 2, yaw: -47.35, f: 1914, h0: 998 }; Granny at(K10, -1.03, 3.3) (248, 1830, k 8.32) pose g10-knit, light W, key +1; standing tongs at r.slots.tongs (top ~(881, 1196)).
LOOKS: on the knitting, then u 0.20 G-hears (eyes up toward the window, screen-right), because the keen.
ACTING: knitting loop sin(2 pi 1.2 T) until u 0.15, frozen mid-stitch after; rock 5 * sin(2 pi T / 2.4), amplitude to 0 by u 1.4; headTurn 0 -> 10 u 0.30-0.80; tremor on until u 0.15.
ONSET/SWIPE: needles at frame 0; new place.
PROPS: knitting in her hands (pose knit), tongs standing on the hearth.
CAMERA: K10, push 1.00 -> 1.05 about (276, 956). capY 330.
LIGHT/LOOK: night-calm (fire + candle).
SOUND: P03 from 21.50; bs-keen-far tail bridges to 21.90; bs-room bed in.
REF: sets-sheet-v2 (SET 1 night-calm), people-sheet-v2 (Granny).
NOT: no Nora, no window; hands below the collarbone.
CHECK: tongs >= 220 px, both arms; plait >= 16 px; Granny's soles on the floor at the chair.
```

```
SHOT 11a  23.30-24.50 [22.19-23.33]  (L08 23.38-24.07 "Nora,")
STORY: Granny turns slowly to the bed.
BEFORE NEXT BEAT: head turned, mouth closing on "Nora".
WHERE: room(K11a, T, night-calm); K11a = { x: 0.15, y: 1.1, z: 2.4, yaw: -49.58, f: 2282, h0: 756 }; Granny at(K11a, -1.03, 3.3) (k 15.4, head (470, 834)) pose g11-turn, light W, key +1.
LOOKS: to the bed (headTurn toward screen-right), because she knows what Nora did.
ACTING: headTurn 0 -> 35 (pose value) eased u 0-1.2, twist 0 -> 20 lagging 0.2 s; knitting sinks to her lap u 0.2-1.0 (one hand stays on it); G-asks; talk on L08.
ONSET/SWIPE: turn from frame 0; close framing.
PROPS: knitting.
CAMERA: K11a, push 1.00 -> 1.04 about (470, 834). capY 330.
LIGHT/LOOK: night-calm.
SOUND: P03 cello response 23.30.
REF: DESIGN-PEOPLE Granny shot 11.
NOT: Granny never looks into the lens.
CHECK: head ~310 px (29 %); crown below y 640.
```

```
SHOT 11b  24.50-26.40 [23.33-25.14]  (L08 24.71-26.37 "did you pick something up today?")
STORY: Nora in bed, guilty: yes, she did.
BEFORE NEXT BEAT: Nora's eyes dropping from Granny.
WHERE: frame-0 set seen from Granny's place (CAM.window sits by the chair): r = room(frame0Cam(0), T, { ...lightState("night-calm"), face: false }); Nora noraBed({ x: r.slots.nora.x, y: r.slots.nora.y, k: r.slots.nora.s / 100, light: "W", expr: "N-guilty" }) with brightness(0.92) as frame0; all inside cam(1.25, 300, 1590, 60, -90) (Nora's face -> (360, 1500)).
LOOKS: Nora looks up at Granny (into the lens side: N-guilty state 0) to u 1.1, then down (state 1 fields look 0, lookY 0.8 tweened u 1.10-1.30), because she is caught.
ACTING: noraBed tilt -20 -> -6 u 0.10-0.70 (her head lifts off the pillow toward Granny); the fist stays under the pillow. DEPARTURE: design says "sits up in bed"; no sit-up pose exists (MISSING API 10), she lifts her head.
ONSET/SWIPE: head lift u 0.10.
PROPS: none visible.
CAMERA: cam 1.25 -> 1.29 over the shot. capY 330.
LIGHT/LOOK: night-calm; the window shows night, mist, moon, no face.
SOUND: P03 sparse.
REF: frame0-full-v4 (layout), DESIGN-PEOPLE Nora shot 11.
NOT: no face at the window; the comb never visible.
CHECK: the window empty; Nora's eyes read up, then down.
```

```
SHOT 12  26.40-28.15 [25.14-26.81]  (L09 26.95-27.73 "That's hers.")
STORY: Nora holds out the comb; Granny pulls her hands back from it as if it burned.
BEFORE NEXT BEAT: Granny's pointing lobe drawn back, Nora's eyes wide on the comb.
WHERE: room(K12, T, night-calm); K12 = { x: 0.75, y: 1, z: 1.75, yaw: -47.66, f: 1682, h0: 945 }; Granny at(K12, -1.03, 3.3) (502, 1658, k 7.13) view 45, key +1; Nora at(K12, -0.45, 3.0) (653, 1918, k 9.73) pose n12-hold-out + { seated: false, hip: [0, 0, 0], legs: {} } (standing at Granny's knee: decision D3), view -45 (facing Granny), key +1.
LOOKS: Nora up at Granny from under her brows (N-guilty 0), then at u 0.5 on the comb (open 1.3, lookY 0.8); Granny on the comb (burned), because she knows whose it is.
ACTING: u 0-0.25 Nora's arm out to 3/4 (W.R [-4, 80, 15] -> [-4, 86, 36]), comb flat on the palm (H3); u 0.25-0.45 Granny g11-turn -> g12-recoil (6 frames): both hands snatched to the collarbone, lean -6, chair rock -6 and stays (room rock), knitting slides off her lap and the ball rolls (knitting ball x +40 cm over u 0.5-1.2); G-burned; u 0.50 Nora's hand drops 4 cm; u 0.55 L09; u 0.90-1.40 g12-point (one lobe at the comb from 15 cm), u 1.40-1.70 draws back to g12-recoil.
ONSET/SWIPE: arm moves at frame 0.
PROPS: silverComb on Nora's palm (hairs white 22).
CAMERA: K12, push 1.00 -> 1.04 about (560, 1000). capY 300.
LIGHT/LOOK: night-calm.
SOUND: L09 first; chanter D5 27.78, E-flat5 28.155.
REF: DESIGN-PEOPLE Nora shot 12, Granny shot 12; FABLE "Before any shot" A7 item 12.
NOT: Granny's hands never beside her head (hold-up); she never touches the silver.
CHECK: hands at the collarbone, elbows to the ribs; comb within 30 cm of her chest.
```

```
SHOT 13a  28.15-30.00 [26.81-28.57]  (L10 28.25-31.74 "Take the Banshee's comb, and she comes to your window every night until she gets it back.")
STORY: outside, a grey shape glides past each window in turn, circling the house.
BEFORE NEXT BEAT: she reached window 2 with her head still locked back on window 1.
WHERE: exterior(C13, T, { mist: 1, passes: 1 + u / 1.85, glow: 1, fig: 0 }); C13 = { ...BS.CAM.ext, x: lerp(-2.0, -0.6, u / 1.85) }; banshee({ state: "glide", view: 90, trueSide: true, light: "N", x: r.figure.x, y: r.figure.y - 3 * sin(2 pi T / 2.5) * k, k: r.figure.s / 100, mist: 0.3, hairDrift: 1, W: { L: [30, 120, 0] }, t: T }).
LOOKS: headLock: her face stays on window 1's pane while the body moves on (headTurn toward the wall 0 -> 100 deg over u 0-0.9), eases forward in 6 frames (u 0.9-1.1), turns to window 2 from u 1.6. The lib's headTurn sign that turns her face to the wall: read it once on a still.
ACTING: glide 87 cm/s, no step bob, no legs; left nails trail the wall at h 120.
ONSET/SWIPE: glide from frame 0; travelling frame.
PROPS: none.
CAMERA: travelling C13. capY 300.
LIGHT/LOOK: lightState("night-threat").
SOUND: P04 from 28.15; bs-keen-far passes 28.15-29.50; bs-wind.
REF: sets-sheet-v2 (SET 3 wide); DESIGN-PEOPLE Banshee shot 13.
NOT: no walking bob, no legs; she never faces the camera.
CHECK: a window always in frame; strip: head locked while the body moves.
```

```
SHOT 13b  30.00-31.80 [28.57-30.29]  (L10 continues)
STORY: inside, her shadow crosses the walls; Granny's eyes follow it.
BEFORE NEXT BEAT: Granny's head turned across to the far wall.
WHERE: room(K12, T, { ...night-calm, lift }); Granny g11-turn at (502, 1658) as 12; Nora as 12 (n14-fist + view -45, fist at her chest). MISSING API 1 (her moon shadow sweeping the back wall screen-right -> left over u 0.2-1.4). Fallback: room lift tr([[0,0],[0.6,0.12],[1.2,0]]).
LOOKS: Granny's head follows the shadow: headTurn 35 -> -20 over u 0.20-1.40; Nora from Granny to the wall (look -0.6) u 0.6, because the shape passes.
ACTING: Granny G-hears, mouth shut (the narrator speaks); Nora N-listen 0 -> 1 at u 1.2; Nora's fist to her chest.
ONSET/SWIPE: shadow / head turn u 0.20; cut back inside.
PROPS: comb in Nora's fist.
CAMERA: K12, push 1.00 -> 1.05 about (580, 900). capY 300.
LIGHT/LOOK: night-calm.
SOUND: P04; bs-keen-far pass at 30.60, nearer.
REF: DESIGN-PEOPLE Granny shot 13, Banshee shot 13 (shadow outline).
NOT: Granny does not talk; no window in frame.
CHECK: (with MISSING 1) the shadow = the glide outline, 7-9 lock shadows.
```

```
SHOT 14a  31.80-33.35 [30.29-31.76]  (L11 31.92-33.09 "And you never,")
STORY: Granny folds Nora's fingers round the comb, touching only the backs of her fingers.
BEFORE NEXT BEAT: Nora's fist closed inside Granny's cupped hands.
WHERE: room(K14a, T, night-calm) as background; K14a = { x: -0.25, y: 1.1, z: 2.6, yaw: -39.29, f: 2416, h0: 334 }; three hands at k 34 built as noraPalms' `hand()` (people lib lines 1220-1230) with attachedArm: Nora's right from the bottom-right edge, hand at (560, 1150), pose palm -> grip; Granny's two from the left and top-left edges (her palette PAL.granny("W"), sleeves her cardigan colour from that palette), poses open -> hold.
LOOKS: none (hands insert).
ACTING: u 0-0.20 Nora's palm up with the comb; u 0.20-0.90 Granny's hands come in from either side and fold Nora's lobes over (Nora palm -> grip u 0.50-0.90), pressing only the backs of the fingers; u 0.90-1.55 the closed fist between her palms; Granny's tremor 4 Hz 0.15 cm.
ONSET/SWIPE: Granny's hands enter at u 0.20, comb trembles from frame 0 (tremble 0.3).
PROPS: silverComb on Nora's palm (hairs white 22).
CAMERA: hold + push 1.00 -> 1.05 about (560, 1150). capY 300.
LIGHT/LOOK: night-calm, fire key from screen-right.
SOUND: P04 attacks closing up.
REF: DESIGN-PEOPLE Granny shot 14; props-people-v2.
NOT: Granny's skin never touches the silver; three lobes + thumb.
CHECK: every hand attached to an arm that leaves the frame (armcheck).
```

```
SHOT 14b  33.35-35.75 [31.76-34.05]  (L11 33.41-35.71 "ever give it back with your hand.")
STORY: the rule: never give it back with your hand.
BEFORE NEXT BEAT: Nora's eyes on the closed fist.
WHERE: room(K12, T, night-calm) two-shot as 12, cam push 1.00 -> 1.12 about Granny's head (527, 909); Granny g14-lean (lean 25 out of the chair, G-warns), Nora n14-fist view -45.
LOOKS: Granny into Nora's eyes, because it is a warning; Nora on Granny, then u 1.6 (on "hand") down to the fist (N-listen 1).
ACTING: one shake of the joined hands on "ever" at u 0.10 (Granny W.R/W.L up -3 cm and back, 0.25 s); talk on L11 segments; hands stay joined.
ONSET/SWIPE: shake u 0.10; new size (push to 1.12).
PROPS: comb in Nora's fist.
CAMERA: as WHERE. capY 300 (Nora's crown ~515 at 1.12).
LIGHT/LOOK: night-calm.
SOUND: P04 clears before "with your hand" (last bow ends 35.30).
REF: DESIGN-PEOPLE Granny shot 14.
NOT: Granny not standing; no window.
CHECK: joined hands meet within 10 px (else STOP: the director sets W targets).
```

```
SHOT 15a  35.75-36.55 [34.05-34.81]  (silent)
STORY: three knocks on the glass.
BEFORE NEXT BEAT: the third tap.
WHERE: room(K15a, T, night-calm); K15a = { x: 2.2, y: 1.1, z: 3.62, yaw: 90, f: 1430, h0: 956 } (the pane's screen-right lower corner at (584, 1110)); bansheeHand({ pose: "BH8", light: "G", ts: -1, fore: 24, sleeve: true, ang: 28, k: 22, x: 700, y: 1260 }) inside the aperture clip.
LOOKS: none.
ACTING: taps at u 0.08, 0.36, 0.64: 2 frames in contact (nail at (584, 1110)), recoil 6 cm (132 px) between.
ONSET/SWIPE: first tap u 0.08.
PROPS: none.
CAMERA: K15a hold. no caption.
LIGHT/LOOK: night-calm; glass layer over the hand.
SOUND: bs-knock 35.83, 36.11, 36.39 (dry, close).
REF: DESIGN-PEOPLE Banshee shot 15 (BH8 on the glass, not a door).
NOT: no face; only the curled lobe and nail; no wet dots (no API).
CHECK: three clean contacts, 2 frames each.
```

```
SHOT 15b  36.55-37.20 [34.81-35.43]  (silent)
STORY: both jump; the cups on the dresser rattle.
BEFORE NEXT BEAT: both heads snapped to the window.
WHERE: room(K15b, T, { ...night-calm, rattle: tr([[0,1],[0.6,0]]) }); K15b = { x: 0.9, y: 1.05, z: 1.6, yaw: -33.25, f: 1496, h0: 1038 }; Granny at(K15b, -1.03, 3.3) (129, 1671, k 6.03) g14-lean + expr G-jump; Nora at(K15b, -0.45, 3.0) (257, 1860, k 7.83) n15-jump; cups at (1061, 918).
LOOKS: both to the window (screen-right), because the knock.
ACTING: cut on the jump: u 0-0.10 heads snap (Nora headTurn 0 -> 55 in 3 frames, settle 5; Granny headTurn -> 40); Nora's fist to her chest, presses into Granny's side, hairSwing 24; Granny's hands let go of Nora's fist, one hand to the chair arm (W.R -> [-14, 62, 10]).
ONSET/SWIPE: snap at frame 0.
PROPS: comb in Nora's fist.
CAMERA: K15b hold. no caption.
LIGHT/LOOK: night-calm.
SOUND: bs-cups 36.55.
REF: DESIGN-PEOPLE shot 15 rows.
NOT: no window in frame.
CHECK: cups visibly jittering 2-3 px.
```

```
SHOT 16  37.20-39.60 [35.43-37.71]  (L12 37.30-39.18 "Iron. Quick.")
STORY: Granny grabs the iron tongs and thrusts them into the fire; sparks.
BEFORE NEXT BEAT: tips in the turf, glowing; the 0.42 s mute.
WHERE: room(K16, T, { ...night-calm, fire: 1, gutter: 0 }); K16 = { x: 0.3, y: 1.05, z: 2.6, yaw: -42.7, f: 1876, h0: 849 }; Granny at(K16, -1.3, 4.0) (339, 1781, k 8.87) g16-hearth, light W, key +1; standing tongs at slots.tongs until u 0.25, then in her hand (pose prop R, heat tr([[1.0,0],[2.4,1]])).
LOOKS: on the fire; u 1.40-1.70 over her shoulder to Nora (headTurn -40) on "Quick.".
ACTING: cut on action: u 0 she is up at the hearth reaching (W.R [-5, 60, 30]); u 0.25 right hand takes the tongs by the rag; u 0.30-0.90 bends 45 deg (lean 0 -> 45), left hand braced on her knee; u 0.90-1.30 jab 20 cm into the turf (W.R fwd +20) and twist (HA.R +-20); u 1.00 sparks (MISSING API 8; fallback none) and the flames flare (fire 1); G-quick; face lit hard from below.
ONSET/SWIPE: reach at frame 0.
PROPS: tongs (whole).
CAMERA: K16, push 1.00 -> 1.06 about (560, 1150). capY 330.
LIGHT/LOOK: night-calm.
SOUND: P05 37.20, 37.55; bs-coals 38.20; MUTE 39.18-39.60.
REF: DESIGN-PEOPLE Granny shot 16.
NOT: no rise from the chair shown (cut skips it); no Nora; both tong arms visible.
CHECK: tongs >= 220 px; "Quick." fully before the mute.
```

```
SHOT 17  39.60-41.70 [37.71-39.71]  (silent)
STORY: the latch lifts BY ITSELF; the window creaks open; the candle blows out; the crying stops.
BEFORE NEXT BEAT: candle out, smoke curling, the 10 cm gap open.
WHERE: room(K17, T, st); K17 = { x: 1.6, y: 1.25, z: 3.5, yaw: 75.82, f: 1671, h0: 809 } (latch (878, 877), gap edge x ~906, candle (179, 1108)). st = lightState("night-calm") to u 1.20, lightState("night-threat") from u 1.20 (the snuff frame: the light follows its cause), plus latch tr([[0,0],[0.3,1]]), open tr([[0.3,0],[0.9,0.12]]), lean tr([[0.9,0],[1.2,1]]), candle 1 -> 0 at u 1.20, smoke tr([[1.2,0],[2.1,1]]).
LOOKS: none (no people).
ACTING: as st; her breath rolls in u 0.9-1.3 (MISSING API 6, fallback none); one lock slides 8 cm in over the sill and withdraws u 1.3-2.0 (MISSING API 5, fallback none).
ONSET/SWIPE: latch at frame 0.
PROPS: none.
CAMERA: K17, push 1.00 -> 1.05 about (878, 877). no caption.
LIGHT/LOOK: as st.
SOUND: bs-latch 39.60 (the hit after the mute); bs-creak 39.90; bs-breath 40.50; bs-snuff 40.80; no keen, no score.
REF: DESIGN-SETS window params; DESIGN-PEOPLE Banshee shot 17.
NOT: no hand on the latch; no face; casement opens inward on its left hinge.
CHECK: latch bar >= 60 px and visibly lifting; flame gone exactly at 40.80.
```

```
SHOT 18  41.70-43.70 [39.71-41.62]  (silent)
STORY: long white fingers curl in through the gap and feel along the sill toward Nora's bed.
BEFORE NEXT BEAT: the first lobe's two taps at the sill's end.
WHERE: room(K18, T, { ...lightState("night-threat"), open: 0.12 }); K18 = { x: 2.05, y: 1.55, z: 3.6, yaw: 88.24, f: 975, h0: 307 } (the sill from ~45 deg above; gap at (643, 936)); bansheeHand({ light: "O", ts: -1, sleeve: true, k: 15 }) poses below, inside the aperture + crack clip.
LOOKS: none.
ACTING: u 0.00 three nail tips round the casement edge at h 110, 3 frames apart (BH2); u 0.40 lobes curl in; u 0.70 slides down the edge to the sill, turns palm down (BH3), wrist then 12 cm forearm with sleeve strips at the gap (fore 0 -> 12); u 1.00-1.80 three reaches of 6 cm (90 px each) along the sill toward screen-left: lift per lobe 1.5 cm one after another, set the nails, drag the palm; u 1.80, 1.90 the first lobe taps twice.
ONSET/SWIPE: nails at frame 0.
PROPS: the candle stub (out, smoke tail).
CAMERA: K18, drift push 1.00 -> 1.03 toward the hand. no caption.
LIGHT/LOOK: night-threat; gap colours on her (O).
SOUND: P06: bs-nails-wood 41.70; pizzicato from 41.95.
REF: creature-sheet-v2 fingersGap cell; DESIGN-PEOPLE Banshee shot 18.
NOT: no face; low and flat; arm length never changes.
CHECK: palm >= 150 px; wrist + 12 cm forearm in frame; armcheck clean.
```

```
SHOT 19  43.70-45.90 [41.62-43.71]  (L13 43.95-45.76 "Slowly, pet.")
STORY: Granny pushes the glowing tongs into Nora's hands; they clamp the comb at the tip.
BEFORE NEXT BEAT: comb clamped at the tips, Granny's hands hovering 3 cm off.
WHERE: room(K19, T, night-threat); K19 = { x: 0.4, y: 1.15, z: 1.5, yaw: 32.39, f: 1579, h0: 820 }; Granny at(K19, 0.85, 2.5) (314, 2493, k 14.55) g19-stoop, key -1; Nora at(K19, 1.3, 2.7) (664, 2034, k 10.56) n19-tongs, key -1; both face screen-right (the window).
LOOKS: Nora on the comb at the tips; Granny on Nora's hands, then at "pet" her mouth at Nora's ear.
ACTING: u 0-0.50 Granny pushes the bow into Nora's hands, her hands slide onto the outside of Nora's fists; u 0.50-0.90 Nora's left hand holds the comb up by a scroll end (H4), Granny steers the pads onto its back; u 0.90-1.30 Nora squeezes (tongs squeeze 0 -> 1); comb now at the tips; u 1.30-1.60 Nora's left hand lets go and takes the bow; u 1.65 the weight dips her hands 4 cm; u 1.60-2.20 Granny lets go lobe by lobe, hands hover 3 cm away. Tongs heat 0.8.
ONSET/SWIPE: hand-off at frame 0.
PROPS: tongs (whole, heat 0.8, squeeze), silverComb at the tips (hairs white 22).
CAMERA: K19, push 1.00 -> 1.04. capY 280 (crowns ~550).
LIGHT/LOOK: night-threat.
SOUND: P06 drops out under L13.
REF: DESIGN-PEOPLE shot 19 rows.
NOT: nobody touches the silver; no window in frame.
CHECK: both tong arms visible; the comb clamped, not floating.
```

```
SHOT 20a  45.90-47.30 [43.71-45.05]  (silent)
STORY: Nora inches toward the window, arms out straight, the comb shaking at the tips.
BEFORE NEXT BEAT: second shuffle done, tips near the gap.
WHERE: room(K20a, T, night-threat); K20a = { x: 1.55, y: 1, z: 1, yaw: 11.83, f: 1311, h0: 1045 }; Nora from at(K20a, 1.45, 2.75) (186, 1820) to at(K20a, 1.61, 2.78) after two 8 cm shuffles, n20-inch (side, facing screen-right); Granny g20-behind at Nora + (-0.30, -0.12) (her left hand in Nora's shawl; she enters from the left edge).
LOOKS: Nora's head pulled back, turned 20 deg away; eyes on the tips; Granny on Nora.
ACTING: shuffle 1 u 0-0.50 (front foot slides 8 cm, back follows), freeze u 0.50-0.80, shuffle 2 u 0.80-1.30; comb shake 1.5 cm at 6 Hz; Granny follows each shuffle 4 frames late; both breathe together.
ONSET/SWIPE: shuffle at frame 0; profile framing, window on the far side.
PROPS: tongs (heat 0.6) + comb at the tips.
CAMERA: K20a, push 1.00 -> 1.05 about (377, 848). no caption.
LIGHT/LOOK: night-threat.
SOUND: cello pulses 45.90 (first step), 46.55.
REF: DESIGN-PEOPLE Nora shot 20, Granny shot 20; FABLE A7 item 20.
NOT: elbows never bend; no trap hand in this frame.
CHECK: both tong arms visible; Granny's hand on the shawl in frame.
```

```
SHOT 20b  47.30-48.42 [45.05-46.11]  (silent; full mute from 48.08)
STORY: the hand lies open on the sill, waiting; the comb comes to it.
BEFORE NEXT BEAT: the comb's back touching the palm (at 48.55, in 21a).
WHERE: room(K18, T, { ...night-threat, open: 0.12 }); bansheeHand({ pose: "BH4", light: "O", ts: -1, fore: 14, sleeve: true, k: 15 }) wrist at the gap's sill foot (643, 980), palm up; the tongs enter from the bottom edge: tips (with the comb) from (520, 1700) to (600, 1080) over u 0-1.12, shaking 1.5 cm at 6 Hz.
LOOKS: none.
ACTING: the hand still; u 0.60 the lobes ripple once, first to third, over 8 frames; drops from the middle nail at u 0.10 and 1.00 (if bansheeHand exposes drops; else none).
ONSET/SWIPE: tongs move at frame 0.
PROPS: tongs + comb.
CAMERA: K18 hold. no caption.
LIGHT/LOOK: night-threat, gap colours.
SOUND: pulses 47.12, 47.58; MUTE 48.08-48.55.
REF: creature-sheet-v2 openTrap cell; DESIGN-PEOPLE Banshee shot 20.
NOT: the hand does not reach; no locks (MISSING API 5).
CHECK: palm >= 150 px.
```

```
SHOT 21a  48.42-48.97 [46.11-46.64]  (silent; SNAP 48.55)
STORY: the hand snaps shut on the comb, faster than anything, and yanks.
BEFORE NEXT BEAT: the fist gone back out through the gap, casement at 20 cm.
WHERE: as 20b; bansheeHand BH4 + snap, comb { light: "W", hairs: "white", hairLen: 14 }, combRot -12.
LOOKS: none.
ACTING: u 0-0.13 nothing (4 frames), comb's back touches the palm at u 0.13; snap 0 -> 1 over u 0.13-0.23 (3 frames: lobes close over comb and both pads, thumb locks); u 0.23-0.33 the fist goes out 35 cm through the gap dragging the tongs (tips follow the fist), open 0.12 -> 0.3.
ONSET/SWIPE: snap at u 0.13.
PROPS: tongs + comb.
CAMERA: K18 + shake 6 px for 4 frames from u 0.13. no caption.
LIGHT/LOOK: as 20b.
SOUND: bs-snap + P07 stab 48.55.
REF: creature-sheet-v2 snapComb cell; DESIGN-PEOPLE Banshee shot 21.
NOT: no slow motion; the fist never opens.
CHECK: 15 fps strip of the grab: 3-frame close, no gap between pads and lobes.
```

```
SHOT 21b  48.97-50.07 [46.64-47.69]  (silent)
STORY: Nora is pulled toward the window; Granny grabs her round the waist.
BEFORE NEXT BEAT: both stumbled back two steps, still standing.
WHERE: room(K21b, T, { ...night-threat, open: 0.3 }); K21b = { x: 1, y: 1.05, z: 1.3, yaw: 31.5, f: 1309, h0: 970 }; Nora at(K21b, 2.05, 2.85) (600, 1705, k 7.0) n21-pulled; Granny at(K21b, 1.7, 2.6) (467, 1902, k 8.88) g21-strain.
LOOKS: Nora's head whipped back, eyes shut tight on the pull; Granny on the gap.
ACTING: u 0 shoulders dragged forward 6 cm, head whips back; u 0.10-0.30 body tips into one line 35 deg toward the window, heels up, toes skid 20 cm (+0.2 X); u 0.17 tongs torn out of her hands (both hands open, empty) and gone through the gap by u 0.30; Granny's arms round her waist, one hand gripping her other wrist; holds u 0.10-0.60; u 0.60-1.10 both stumble back two steps (-0.25 X).
ONSET/SWIPE: pull at frame 0.
PROPS: tongs leaving.
CAMERA: K21b + shake 8 px u 0-0.15. no caption.
LIGHT/LOOK: night-threat.
SOUND: score out.
REF: DESIGN-PEOPLE shot 21 rows; FABLE A7 item 21.
NOT: Nora never reaches the sill (stops 20 cm short).
CHECK: one clear shape round the waist; feet planted on each contact.
```

```
SHOT 22  50.07-51.12 [47.69-48.69]  (silent; shriek 50.37)
STORY: one beat: her face in the gap, jaw dropped too far, the scream.
BEFORE NEXT BEAT: gone downward in 3 frames.
WHERE: room(K22, T, { ...night-threat, open: 0.3 }); K22 = { x: 2.25, y: 1.22, z: 3.4, yaw: 74.47, f: 1925, h0: 898 }; B.bansheeHead({ view: "front", light: "O", body: true, hairLen: 70, k: 29.6, x: 461, y: 957, lookY: -0.2, look: -0.2, eyeOpen: 1.3, t: T }) clipped to r.window.crack, drawn between r.outside and r.back.
LOOKS: on Nora (into the room), unblinking.
ACTING: wail 0.5 to u 0.30, 0.5 -> 1 over u 0.30-0.47 (5 frames), then 1 - 0.05 * |sin(2 pi 8 u)| (jaw tremble); u 0.95-1.05 she drops out downward (y +600 px in 3 frames).
ONSET/SWIPE: jaw at u 0.30, face present from frame 0.
PROPS: none.
CAMERA: K22, push 1.00 -> 1.06 over u 0.30-0.50. no caption.
LIGHT/LOOK: night-threat, O (fire straight on her from below).
SOUND: bs-shriek 50.37, full level; nothing else.
REF: frame0-wail-v4.jpg, creature-sheet-v2 scream cell, Sol ref 3.
NOT: no fangs; no locks into the room (MISSING API 5).
CHECK: face ~60 % width; eyes at y >= 780; chin above y 1700.
```

```
SHOT 23  51.12-52.62 [48.69-50.11]  (silent; clang 51.32)
STORY: the tongs drop back inside and clang on the floor: the iron arms crushed flat and twisted.
BEFORE NEXT BEAT: the grooves clear, steam curling.
WHERE: room(K23, T, night-threat); K23 = { x: 1.75, y: 0.75, z: 1.85, yaw: -5.19, f: 1082, h0: 50 } (floor from ~44 deg above); B.tongs({ state: "crushed", light: "W", heat: 0, cool: tr([[0.3,0],[1.5,0.6]]), steam: true }) at at(K23, 1.75, 2.75) (638, 955) with transform rotate(-28) scale(k, 0.72 k), k = 12.1.
LOOKS: none.
ACTING: u 0-0.20 falls in from above the frame (y -400 -> rest); u 0.20 hits (2-frame bounce, 8 px); settled by u 0.35; steam u 0.40-1.50.
ONSET/SWIPE: fall at frame 0.
PROPS: crushed tongs.
CAMERA: K23, push 1.00 -> 1.08 about the grooves over u 0.30-1.50. no caption.
LIGHT/LOOK: night-threat.
SOUND: bs-clang 51.32; shriek tail gone before.
REF: props-people-v2 (crushed tongs); Sol ref (scalloped grooves).
NOT: no person, no hand.
CHECK: tongs >= 600 px long; groove >= 32 px.
```

```
SHOT 24a  52.62-53.42 [50.11-50.88]  (silent)
STORY: Nora stares at the crushed tongs.
BEFORE NEXT BEAT: her eyes stopped on the grooves.
WHERE: room(K24a, T, night-threat); K24a = { x: 1.1, y: 0.7, z: 2.1, yaw: 41.63, f: 1866, h0: 1248 }; Nora kneeling at(K24a, 1.5, 2.5) (k 33, face ~620 px at (540, 1062)) n24-kneel, key -1.
LOOKS: from the bow down to the grooves (lookY 0.3 -> 0.9 over u 0-0.8), because that was meant to be her hand.
ACTING: N-hollow 0; tremble 0.5; breath held.
ONSET/SWIPE: eyes from frame 0.
PROPS: none in frame.
CAMERA: K24a, push 1.00 -> 1.04. no caption.
LIGHT/LOOK: night-threat.
SOUND: room tone only.
REF: DESIGN-PEOPLE Nora shot 24.
NOT: she does not touch the tongs.
CHECK: face ~57 % width.
```

```
SHOT 24b  53.42-54.67 [50.88-52.07]  (L14 53.47-54.55 "That would have been her hand.")
STORY: Nora holds her own small hand over the crushed iron: it is exactly as wide.
BEFORE NEXT BEAT: the hand closed and drawn to her chest.
WHERE: room(K24b, T, night-threat); K24b = { x: 2.1, y: 0.5, z: 3.05, yaw: -128.81, f: 762, h0: 1010 } (low, behind the tongs, looking up at her: hand (556, 1324), face (527, 756), tongs (549, 1723)); Nora at(K24b, 1.5, 2.5) n24-kneel view 20 (toward the lens), key +1; crushed tongs at at(K24b, 1.68, 2.72), rotate(-10) scale(k, 0.45 k).
LOOKS: on her hand, then the grooves.
ACTING: u 0-0.40 the right hand comes up palm up, lobes half curled, stops 20 cm above the grooves; u 0.70-1.25 closes slowly and draws to her chest (W.R -> [-4, 90, 12], H grip); N-hollow 0 -> 1 at u 1.0.
ONSET/SWIPE: hand at frame 0.
PROPS: crushed tongs.
CAMERA: K24b hold. capY 290 (crown ~640).
LIGHT/LOOK: night-threat.
SOUND: L14 over room tone.
REF: DESIGN-PEOPLE Nora shot 24.
NOT: no touching the iron.
CHECK: hand and grooves >= 150 px each, within 20 cm; caption clear of her face.
```

```
SHOT 25a  54.67-56.85 [52.07-54.14]  (L15 54.77-56.68 "Then... silence.")
STORY: the open window, mist, nothing. Calm.
BEFORE NEXT BEAT: 0.4 s of the empty window after "silence."
WHERE: room(K17, T, { ...lightState("relief"), open: 0.3 + 0.01 * sin(2 pi T / 2), latch: 1, mistW: 1, candle: 0 }).
LOOKS: none.
ACTING: casement sway 1-2 cm; mist drifting through the view.
ONSET/SWIPE: sway from frame 0 + push.
PROPS: none.
CAMERA: K17, push 1.00 -> 1.06 about the gap (906, 1110). capY 300.
LIGHT/LOOK: relief (fire up, warm).
SOUND: P08 first attack 54.67 (calm 2), last bow by 56.92.
REF: DESIGN-SETS light states (relief).
NOT: no far shape, nothing in the window.
CHECK: window empty every frame.
```

```
SHOT 25b  56.85-58.57 [54.14-55.78]  (L15 57.78-58.49 "It was over.")
STORY: Granny hugs Nora; both laugh shakily.
BEFORE NEXT BEAT: the lock tucked behind Nora's ear.
WHERE: room(K25b, T, relief); K25b = { x: 0.55, y: 1.25, z: 1.65, yaw: 43.12, f: 1582, h0: 823 }; Granny at(K25b, 1.65, 2.85) (523, 2038, k 9.72) g25-hug; Nora at(K25b, 1.5, 2.65) (551, 2257, k 11.47) n25-hug (face to us on the shawl); key -1; the empty window behind them (645, 836).
LOOKS: Nora's face to camera side, eyes half shut (N-relief); Granny's cheek on Nora's hair (G-relief).
ACTING: sob-laugh: both hip y +-0.4 cm at 4 Hz u 0.40-1.00; u 1.00-1.60 Granny's right hand tucks the stuck lock behind Nora's ear (hairStuck 1 -> 0 at u 1.4).
ONSET/SWIPE: laugh shake u 0.40, hug settles from frame 0.
PROPS: none.
CAMERA: K25b, push 1.00 -> 1.04. capY 300 (crowns ~650).
LIGHT/LOOK: relief.
SOUND: P08 tail; L15.
REF: DESIGN-PEOPLE shot 25 rows.
NOT: nothing in the window yet.
CHECK: both mitten hands attached on Granny's back.
```

```
SHOT 26  58.57-60.87 [55.78-57.97]  (L16 59.17-60.72 "Then the crying started again.")
STORY: Granny shuts the window and drops the latch; over her shoulder, far across the field, a pale shape stands still in the mist.
BEFORE NEXT BEAT: the far shape seen 1 s with Granny still.
WHERE: room(K26, T, { ...lightState("night-threat"), open: tr([[0,0.3],[0.25,0]]), latch: tr([[0.3,1],[0.4,0]]), faraway: 1, far: [12, hz + 9] }) (hz = viewSvg's window-local horizon; read it, line ~562); K26 = { x: 1.35, y: 1.5, z: 2.3, yaw: 43.88, f: 1844, h0: 595 }; Granny over-shoulder foreground: at(K26, 1.95, 2.7), g26-latch (view 145), her head at screen right.
LOOKS: Granny's head turned 15 deg to the glass, then still (G-knows): she sees it.
ACTING: u 0-0.25 right hand H3 pushes the casement shut (2-frame bounce); u 0.30-0.40 thumb drops the latch; u 1.50 shoulders drop 1.5 cm on a long breath out (over 0.6 s); hand stays on the latch.
ONSET/SWIPE: push at frame 0.
PROPS: none.
CAMERA: K26, push 1.00 -> 1.05 about the far shape. capY 300.
LIGHT/LOOK: night-threat; the far shape is the room's own (220 px).
SOUND: bs-latch 58.97; bs-keen-far 59.05 rising; P09.
REF: DESIGN-SETS shot 26; DESIGN-PEOPLE Granny shot 26; director's decision (far shape 220 px).
NOT: her head never covers the far shape (>= 80 px clear).
CHECK: far shape on the palest mist band, >= 80 px from her head.
```

```
SHOT 27  60.87-63.32 [57.97-60.30]  (L17 61.12-63.23 "But she has her comb!")
STORY: the crying is all round the house now; the fire gutters; Nora protests.
BEFORE NEXT BEAT: Nora turned to Granny, palms open.
WHERE: room(K27, T, { ...night-threat, gutter: 1, lift: MISSING-1 fallback pulses at u 0.3 and 1.3 }); K27 = { x: -0.15, y: 1.1, z: 1.95, yaw: 46.2, f: 1478, h0: 945 }; Nora at(K27, 1.0, 3.3) (391, 1866, k 8.38) n27-protest; Granny at(K27, 2.0, 2.95) (1045, 1670, k 6.59) g27-pocket, back to the window, half in frame right. MISSING API 1: her lock shadows cross the walls twice (u 0.2-0.8, 1.2-1.8).
LOOKS: Nora's head whips to each wall the crying comes from (headTurn 0 -> 60 at u 0.35, -> -60 at u 0.70, 5 frames each), then to Granny (25) at u 1.0; Granny watches Nora, not the windows.
ACTING: u 0-0.30 Nora springs up from the bed's edge (seated true -> false at u 0.15, hip [0, -40, 0] -> [0, 0, 0]); hands H1 open at hip height, lean 10 toward Granny; N-protest; talk on L17. Granny's hand smooths the apron pocket; tremor fades to 0.
ONSET/SWIPE: spring at frame 0.
PROPS: none.
CAMERA: K27, push 1.00 -> 1.05. capY 330.
LIGHT/LOOK: night-threat, fire guttering.
SOUND: bs-keen-close circling (level L->R->L); P09 tightens after 61.40.
REF: DESIGN-PEOPLE shot 27 rows.
NOT: Nora never looks into the lens.
CHECK: feet planted when standing; Granny's back to the window.
```

```
SHOT 28a  63.32-64.87 [60.30-61.78]  (L18 63.40-64.43 "She had her comb.")
STORY: Nora goes quiet and looks down at her hands.
BEFORE NEXT BEAT: head bowed 25 deg, palms up at her chest.
WHERE: room(K28a, T, night-threat); K28a = { x: 0, y: 1.05, z: 1.85, yaw: 41.01, f: 1753, h0: 985 }; Nora at(K28a, 1.0, 3.0) (head (540, 755), k 11.5) n28-dread, key -1.
LOOKS: down at her palms, because she held the comb.
ACTING: u 0-0.60 hands rise to chest, palms up, 4 cm apart, elbows in; u 0.30-1.00 headNod 0 -> 25; hairSwing -10; N-protest -> N-dread at u 0.50.
ONSET/SWIPE: hands at frame 0.
PROPS: none.
CAMERA: K28a, push 1.00 -> 1.06 about her head. capY 300.
LIGHT/LOOK: night-threat.
SOUND: P09 thins.
REF: DESIGN-PEOPLE Nora shot 28.
NOT: the face stays visible (camera low).
CHECK: crown below y 600.
```

```
SHOT 28b  64.87-67.02 [61.78-63.83]  (L18 65.02-66.98 "So who was she crying for now?")
STORY: the main question lands on her face.
BEFORE NEXT BEAT: one blink, eyes still on her palms.
WHERE: room(K28b, T, night-threat); K28b = { x: 0.55, y: 1, z: 2.35, yaw: 34.7, f: 2372, h0: 1680 }; Nora at(K28b, 1.0, 3.0) (head (540, 930), k 30) n28-dread; her hands rise into the bottom edge.
LOOKS: on her palms (lookY 0.9).
ACTING: N-dread (tremble mouth); blink at u 1.20 (4 frames); hair sways (hairSwing -10 +-3, 2 s).
ONSET/SWIPE: hair from frame 0; close-up.
PROPS: none.
CAMERA: K28b, push 1.00 -> 1.05 about (540, 930). capY 300 (crown ~630).
LIGHT/LOOK: night-threat.
SOUND: P09 nearly nothing on the question.
REF: DESIGN-PEOPLE Nora shot 28 (face 60 %).
NOT: no tear yet.
CHECK: face ~60 % width.
```

```
SHOT 29  67.02-69.02 [63.83-65.73]  (L19 67.17-68.86 "Nora had held it all day long.")
STORY: close: her palms, red marks where she gripped the comb all day.
BEFORE NEXT BEAT: the tear running along the dents.
WHERE: room(K29, T, night-threat) as background (floor at her feet); K29 = { x: 1, y: 1.2, z: 3, yaw: 33.69, f: 379, h0: 160 }; B.noraPalms({ x: 540, y: 1150, k: 30, light: "F", palmMarks: 1 }).
LOOKS: none (POV).
ACTING: lobes tremble (tremble 0.3); u 1.20 one tear falls onto the right palm and runs along the dents to u 1.80.
ONSET/SWIPE: tremble from frame 0.
PROPS: none (the comb is gone).
CAMERA: hold + push 1.00 -> 1.05. capY 300.
LIGHT/LOOK: night-threat.
SOUND: cello A3 67.02, then rest.
REF: DESIGN-PEOPLE Nora shot 29.
NOT: no comb on the palms.
CHECK: palms 70 % of width; dent 16 x 38 px; the gap of the broken tooth on the right palm.
```

```
SHOT 30  69.02-71.32 [65.73-67.92]  (silent; mute from 70.85)
STORY: her face presses against the glass again, raw red eyes fixed on Nora.
BEFORE NEXT BEAT: 0.47 s dead still on her stare (the mute).
WHERE: room(K30, T, { ...night-threat, fog: 0.2 }); K30 = { x: -0.45, y: 1.75, z: 1.9, yaw: 58.22, f: 4948, h0: -42 } (glass centre (700, 641)); Nora foreground at(K30, 0.95, 2.95) (head (99, 1292), k 28.4, half cut by the left edge) n30-caught view 150, key -1; HER(T, w, { wail: 0, fog: 0.15, hairSpread: tr([[0,0.2],[2.3,1.0]]), her: { press, recede, tendrils: true, glassLight: 0.6, lookY: -0.2, look: 0.4, expr: "B-watch" } }) + KEYF.
LOOKS: hers on Nora (unblinking); Nora rigid on her.
ACTING: u 0-0.27 only two pale irises in the dark (recede 1, glassLight 0); u 0.27-1.07 recede 1 -> 0; u 1.07-1.27 press 0 -> 1 (6 frames); tears from u 1.3; u 1.83-2.30 still (hairDrift 0.3 only).
ONSET/SWIPE: irises from frame 0, approach 0.27.
PROPS: none.
CAMERA: K30, push 1.00 -> 1.06 about (700, 641) over u 0-1.83. no caption.
LIGHT/LOOK: night-threat; Nora rim-lit; f0Key on her face.
SOUND: bs-keen-close + glass tone 69.02-70.85; MUTE 70.85.
REF: DESIGN-PEOPLE Banshee shot 30; creature-sheet-v2 glass close.
NOT: no wail; no blink.
CHECK: her face the brightest area; Nora's head never covers the glass.
```

```
SHOT 31a  71.32-72.47 [67.92-69.02]  (L20 71.62-72.47 "But she wasn't looking at Nora.")
STORY: her eyes slide PAST Nora to the chair by the fire.
BEFORE NEXT BEAT: eyes arrived, head tilted 6 deg after them.
WHERE: room(K31a, T, night-threat); K31a = { x: 2.1, y: 1.2, z: 3.8, yaw: 90, f: 1875, h0: 900 } (frame 43 cm wide at the glass); HER(T, w, { wail: 0, fog: 0.15, hairSpread: 1, her: { press: 1, hairDrift: 0.3, glassLight: 0.6, look, lookY, lowerUp, headTilt } }) + KEYF.
LOOKS: look 0.6 -> 0.08, lookY -0.1 -> -0.15 over u 0.10-0.57 (14 frames, eased: from Nora to the chair, ending almost into the lens); lowerUp 0 -> 0.1; u 0.97 headTilt -12 -> -6, because Granny is the one.
ACTING: nothing else moves.
ONSET/SWIPE: eyes at u 0.10 (the hit, 71.42).
PROPS: none.
CAMERA: K31a hold. capY 290.
LIGHT/LOOK: night-threat; f0Key.
SOUND: silence; L20 at 71.62.
REF: DESIGN-PEOPLE Banshee shot 31.
NOT: no other motion; no score, no FX.
CHECK: iris >= 45 px.
```

```
SHOT 31b  72.47-73.42 [69.02-69.92]  (L20 continues to 73.33)
STORY: Nora follows her gaze to Granny.
BEFORE NEXT BEAT: Nora's head turned 45 deg to the chair.
WHERE: room(K31b, T, night-threat); K31b = { x: 2.25, y: 1.2, z: 3.3, yaw: -105.44, f: 3096, h0: 1115 }; Nora at(K31b, 0.95, 2.95) (head (560, 931), k 23) n30-caught view 10, key +1.
LOOKS: eyes first (look -> 0.9, toward the chair off screen-right) u 0-0.20, then headTurn 0 -> 45 in 12 frames (u 0.20-0.60); N-caught 1 at u 0.5.
ONSET/SWIPE: eyes at frame 0.
PROPS: none.
CAMERA: K31b hold. capY 300.
LIGHT/LOOK: night-threat.
SOUND: silence but L20.
REF: DESIGN-PEOPLE Nora shot 30-31.
NOT: no score.
CHECK: crown below y 700.
```

```
SHOT 32  73.42-75.47 [69.92-71.88]  (silent)
STORY: Granny in her chair, very calm, slowly unbinding her long grey plait.
BEFORE NEXT BEAT: unbind 0.6, the red thread on the chair arm.
WHERE: room(K10, T, { ...night-threat, gutter: 0, rock: 3 * sin(2 pi T / 3) }); Granny at(K10, -1.03, 3.3) g32-unbind, key +1.
LOOKS: down at her plait (G-calm), at peace.
ACTING: u 0-0.40 left hand lifts the plait's end; u 0.40-0.90 right hand H4 pulls the red bow open and lays the thread over the chair arm; u 0.90-2.05 both hands work up the plait, one crossing every 0.28 s; unbind 0 -> 0.6; tremor 0.
ONSET/SWIPE: hand at frame 0.
PROPS: plait, red thread.
CAMERA: K10, push 1.00 -> 1.08 about (276, 956). no caption.
LIGHT/LOOK: night-threat.
SOUND: P10 cello 73.42; chanter from 74.02; bs-keen-close -14 dB softening.
REF: DESIGN-PEOPLE Granny shot 32.
NOT: no window.
CHECK: plait >= 16 px; hands steady.
```

```
SHOT 33  75.47-77.92 [71.88-74.21]  (L21 75.67-77.77 "She's not crying for you, pet.")
STORY: Granny smiles at Nora and takes out her own old wooden comb.
BEFORE NEXT BEAT: the wooden comb in her hand, thumb in the hollow.
WHERE: room(K11a, T, night-threat); Granny at(K11a, -1.03, 3.3) g33-comb, key +1. Nora off frame (camera-right).
LOOKS: up at Nora (headTurn 30), because she is comforting her.
ACTING: u 0-0.90 unbind 0.6 -> 1; one slow head shake 8 deg each way u 0.40-1.20 (hair settles); G-smile; u 1.00-1.60 right hand into the apron pocket (W.R [-9, 54, 10]); u 1.60-2.20 draws the wooden comb out on its red thread to H5; talk on L21.
ONSET/SWIPE: unbind from frame 0.
PROPS: woodenComb (thread 10).
CAMERA: K11a, push 1.00 -> 1.04. capY 330.
LIGHT/LOOK: night-threat.
SOUND: P10's chanter note clipped by 75.47.
REF: DESIGN-PEOPLE Granny shot 33; props-people-v2.
NOT: Nora not in frame (K11a would put her head over Granny's).
CHECK: comb on its thread, attached to the hand.
```

```
SHOT 34a  77.92-79.87 [74.21-76.07]  (L22 78.07-80.26 "She's been crying for my family")
STORY: Granny combs her grey hair.
BEFORE NEXT BEAT: stroke 1 done, comb back at the temple (stroke 2 starts on the cut).
WHERE: room(K34a, T, night-threat); K34a = { x: 0.3, y: 1.05, z: 2.2, yaw: -47.51, f: 1972, h0: 820 }; Granny at(K34a, -1.03, 3.3) (440, 2021, k 11.44) g34-combing, key +1.
LOOKS: soft, inward (G-fond).
ACTING: stroke 1: W.R [-5, 104, 26] -> [-6, 60, 24] over u 0-1.40, 3-frame catch at u 0.80; u 1.40-1.90 lift with a wrist turn back to the temple; left hand holds a lock taut; headTilt 10; talk between strokes.
ONSET/SWIPE: stroke at frame 0 (= the shared D5).
PROPS: woodenComb.
CAMERA: K34a, push 1.00 -> 1.04. capY 330.
LIGHT/LOOK: night-threat.
SOUND: P10 shared D5 77.92; fiddle 78.295 / 78.67 / 79.42.
REF: DESIGN-PEOPLE Granny shot 34.
NOT: hair response to the comb not drawn (MISSING API 7).
CHECK: stroke phase at 79.87 = stroke 2 start (match cut).
```

```
SHOT 34b  79.87-81.52 [76.07-77.64]  (L22 continues to 81.42 "...for a thousand years.")
STORY: at the window the Banshee combs hers with the silver comb: the same stroke. DEPARTURE: STORY shows both in one frame; at 4 m the window is ~110 px wide from the chair (unreadable in 9:16), so it is a match cut on stroke 2.
BEFORE NEXT BEAT: her stroke at its lift.
WHERE: room(K34b, T, night-threat); K34b = { x: 1.9, y: 1.25, z: 3.8, yaw: 90, f: 1330, h0: 838 }; HER(T, w, { wail: 0.15, fog: 0.1, hairSpread: 0.6, her: { press: 0, recede: 0.35, glassLight: 0.5, headTilt: 10, look: 0.1, lookY: -0.15, expr: "B-keen" } }) + KEYF; MISSING API 7 (comb arms). Fallback: bansheeHand({ pose: "BH6", light: "G", comb: { light: "G", hairs: "white" }, combRot: 20, k: herK * 0.8 }) moved temple -> chest on Granny's stroke 2 timing (u 0-1.40, catch u 0.80, lift u 1.40-1.65), inside the clip.
LOOKS: on Granny (never on Nora again).
ACTING: stroke 2 as Granny's.
ONSET/SWIPE: stroke at frame 0.
PROPS: silver comb.
CAMERA: K34b, push 1.00 -> 1.04. capY 330.
LIGHT/LOOK: night-threat; f0Key.
SOUND: the bare lullaby bar; soft keen tail under.
REF: DESIGN-PEOPLE Banshee shot 34.
NOT: no wail; same screen side as Granny's comb.
CHECK: the stroke phases match across the cut (strip 79.6-80.2).
```

```
SHOT 35a  81.52-82.75 [77.64-78.81]  (L23 81.67-82.35 "Tonight,")
STORY: Nora runs and grabs Granny's hand.
BEFORE NEXT BEAT: Nora on her knees, both hands round Granny's.
WHERE: room(K35a, T, night-threat); K35a = { x: 0.95, y: 1.1, z: 1.6, yaw: -43.88, f: 1579, h0: 948 }; Granny at(K35a, -1.03, 3.3) (389, 1617, k 6.08) g35-hold; Nora from at(K35a, 0.7, 2.6) (enters from the right edge) to at(K35a, -0.7, 3.2) (485, 1704).
LOOKS: Nora on Granny's face; Granny on Nora.
ACTING: u 0-0.60 three running steps n35-run gait (0.2 s per step), hair and shawl streaming; u 0.60-0.80 drops onto both knees with a 10 cm skid (pose n24-kneel + expr N-no); u 0.80-1.23 her hands close round Granny's left hand (both grip) and pull it to her cheek.
ONSET/SWIPE: run at frame 0.
PROPS: wooden comb in Granny's lap.
CAMERA: K35a hold. capY 330.
LIGHT/LOOK: night-threat.
SOUND: L23.
REF: DESIGN-PEOPLE Nora shot 35.
NOT: no window.
CHECK: shins and soles drawn on the knees (A7 35-36).
```

```
SHOT 35b  82.75-84.27 [78.81-80.26]  (L23 82.81-84.09 "she came for me.")
STORY: Granny holds Nora's hands tight: she is at peace.
BEFORE NEXT BEAT: the joined hands settled on her knee.
WHERE: room(K35b, T, night-threat); K35b = { x: -0.05, y: 1, z: 2.35, yaw: -43.38, f: 1682, h0: 955 }; Granny at(K35b, -1.03, 3.3) (head (510, 893), k 12.39) g35-hold; Nora at(K35b, -0.7, 3.2) (head (716, 1113)) kneeling as 35a end.
LOOKS: Granny on Nora (G-peace); Nora on Granny (N-no 1, silent sob).
ACTING: Granny's left hand closes over both of Nora's, squeezes at u 0.20 and 0.50 (curl +0.15, 4 frames); leans 10 deg forward; u 1.35 lifts the joined hands 5 cm and settles them on her knee; talk on L23.
ONSET/SWIPE: squeeze u 0.20; lean from frame 0.
PROPS: wooden comb in her lap (a few grey hairs in its teeth).
CAMERA: K35b, push 1.00 -> 1.04 about (550, 1100). capY 330.
LIGHT/LOOK: night-threat.
SOUND: L23; no fiddle D5 (gap 0.18 s).
REF: DESIGN-PEOPLE Granny shot 35.
NOT: no tears beyond G-peace's.
CHECK: hands joined, no gap.
```

```
SHOT 36  84.27-88.17 [80.26-83.97]  (L24 84.47-85.97 "Nora held her hand all night." / 86.44-87.51 "And the Banshee waited.")
STORY: one shot, time passing: Nora on the floor holding Granny's hand, the fire burning down, the face at the window never leaving.
BEFORE NEXT BEAT: key pose (c): Nora's eyes drooping, Granny's head back, fire low, the face still there.
WHERE: room(K36, T, { ...night-threat, fire: tr([[0,0.8],[3.9,0.15]]), gutter: 0, rock: 3 * sin(2 pi T / 3) * (1 - u / 3.9) }); K36 = { x: -2.45, y: 1, z: 2.6, yaw: 73.99, f: 1308, h0: 970 }; Granny at(K36, -1.03, 3.3) (304, 1810, k 8.4) g34-combing (a) -> g36-rest (c); Nora at(K36, -0.75, 3.25) (428, 1691, k 7.2) n36-floor; the window (614, 916) with HER(T, w, { wail: 0, fog: 0.2, hairSpread: 0.6, her: { press: 0.4, recede: 0, glassLight: tr([[0,0.5],[3.9,0]]), moonRim: tr([[0,0],[3.9,1]]), look: -0.3, tear: every 4 s } }) + KEYF.
LOOKS: Nora (a) to the window, (b) to the fire, (c) eyes drooping; Granny on Nora, then eyes shut, face to the window; hers on Granny all shot.
ACTING: (a) u 0-1.30 Nora upright, N-guard; Granny combing slowly; (b) u 1.30-2.60 Nora's head on Granny's knee, shawlSlip 1; the comb in Granny's lap, her right hand strokes Nora's hair twice; (c) u 2.60-3.90 Nora N-vigil 0 -> 2, lobes uncurl 0.3; Granny g36-rest, rock dies; 0.4 s eased between keys. Granny's left hand never leaves Nora's.
ONSET/SWIPE: push + combing from frame 0. SWIPE EXCEPTION named in STORY.md (time passing, ~3.8 s): 3.90 s, motion all through.
PROPS: wooden comb.
CAMERA: K36, one slow push 1.00 -> 1.12 about (450, 1100), ease inOut over 3.90 s. capY 330.
LIGHT/LOOK: night-threat, fire 0.8 -> 0.15; people light F; her light tone fades, moon rim rises.
SOUND: P10 cello strokes 85.30, 87.50; bs-keen-close faint 86.10.
REF: DESIGN-PEOPLE shot 36 rows (all three).
NOT: no cut inside; no Banshee blink.
CHECK: the face at the window >= 90 px and visible every frame; shins and soles drawn; contact shadows.
```

```
SHOT 37  88.17-90.42 [83.97-86.11]  (silent)
STORY: Nora's eyes close; behind her the face leaves the glass... and the latch lifts by itself.
BEFORE NEXT BEAT: the latch up.
WHERE: room(K37, T, { ...lightState("embers"), latch: tr([[1.85,0],[2.25,1]]), fog: tr([[1.0,0.5],[2.25,0.2]]) }); K37 = { x: -2.2, y: 0.75, z: 3, yaw: 83.19, f: 2879, h0: 1150 }; Nora at(K37, -0.75, 3.25) (head (380, 1350), k 19.6) n37-asleep, light E, key -1; Granny at(K37, -1.03, 3.3) g36-rest (her knee foreground left, face upper left, dark); the window at (430, 882), latch (564, 895); HER (press 0.4 -> 0, glassLight 0, moonRim 1) + KEYF.
LOOKS: none awake.
ACTING: u 0-0.30 Nora's eyes close (N-asleep), head sinks 2 cm into Granny's knee; u 0.30-1.20 her face slides sideways toward the latch side and out of the pane (x + paneW), hair dragging after it; last lock gone u 1.45; pane empty u 1.45-1.85; u 1.85-2.25 latch lifts.
ONSET/SWIPE: eyes close at frame 0.
PROPS: none.
CAMERA: K37, push 1.00 -> 1.25 about the latch (564, 895) over u 1.20-2.25. no caption.
LIGHT/LOOK: embers (E); DEPARTURE: DESIGN-SETS says "silence" for 37; 36 burns the fire down, so 37 is embers (LIGHT_STATES "end of 36-37").
SOUND: silence.
REF: DESIGN-PEOPLE Banshee shot 37, Nora shot 37.
NOT: no hand on the latch.
CHECK: latch lift visible after the push (>= 50 px bar).
```

```
SHOT 38a  90.42-91.42 [86.11-87.07]  (L25 90.57-91.19 "In the morning,")
STORY: morning: Nora wakes on the floor; her hand is empty.
BEFORE NEXT BEAT: head lifting, hand closed on nothing.
WHERE: BS.lightState("morning"); room(K38a, T, { ...morning }); K38a = { x: -0.2, y: 0.6, z: 2.5, yaw: -39.87, f: 1567, h0: 690 }; MISSING API 3 (n38-wake) at at(K38a, -0.8, 3.2) (head (530, 1518)), her right hand open on the seat edge (447, 932). Fallback: noraHead({ expr: "N-wake", light: "M", k: 17 }) rotated -70 deg at (530, 1518) + one attachedArm hand (palm up, open -> grip) at (447, 932) entering from her shoulder side.
LOOKS: at her hand, then up at the chair.
ACTING: u 0-0.30 eyes open to slits (N-wake 0); u 0.30-0.60 lobes close on nothing; u 0.60-1.00 head lifts (N-wake 1); palmMarks 0.2.
ONSET/SWIPE: eyes at frame 0; new light.
PROPS: none.
CAMERA: K38a hold. capY 330.
LIGHT/LOOK: morning (MORN table), sun shaft.
SOUND: bs-dawn birds in 90.42; bs-chair 90.60.
REF: DESIGN-PEOPLE Nora shot 38.
NOT: no Granny.
CHECK: contact with the floor (no float).
```

```
SHOT 38b  91.42-92.87 [87.07-88.45]  (L25 91.41-92.45 "Granny's chair was empty.")
STORY: Granny's chair rocks, empty; her shawl folded on it.
BEFORE NEXT BEAT: the rock nearly dead.
WHERE: room(K38b, T, { ...morning, empty: true, rock: 3 * sin(2 pi T / 1.6) * (1 - u / 2), sun: 1, dust: 1 }); K38b = { x: 0.4, y: 1.05, z: 2, yaw: -45, f: 1810, h0: 800 } (seat (540, 1304)); MISSING API 4 (folded shawl + red thread). Fallback: the empty chair alone.
LOOKS: none.
ACTING: rock dying; dust in the shaft.
ONSET/SWIPE: rock from frame 0.
PROPS: (shawl + thread when MISSING 4 lands).
CAMERA: K38b, push 1.00 -> 1.05 about (540, 1304). capY 330.
LIGHT/LOOK: morning.
SOUND: viola A4 92.62.
REF: DESIGN-PEOPLE Granny shot 38; DESIGN-SETS morning.
NOT: no person.
CHECK: chair rocks on its runners, no slide.
```

```
SHOT 39a  92.87-95.07 [88.45-90.54]  (L26 92.97-95.04 "And on the windowsill lay the silver comb,")
STORY: slow push to the windowsill: the silver comb lies there.
BEFORE NEXT BEAT: the comb centred, not yet readable as grey.
WHERE: room(K39a, T, morning); K39a = { x: 1.7, y: 1.4, z: 3.75, yaw: 91.64, f: 1155, h0: 749 }; silverComb({ light: "M", hairs: "grey", hairLen: 30, glint: 0.5 }) at r.slots.comb, k = s / 100, flat on the sill (scale(k, 0.33 k), rot -8).
LOOKS: none.
ACTING: dust motes; glint slides once u 0.6-1.4.
ONSET/SWIPE: push from frame 0.
PROPS: silver comb.
CAMERA: K39a, push 1.00 -> 1.10 about the comb. capY 330.
LIGHT/LOOK: morning.
SOUND: L26.
REF: DESIGN-SETS shot 39.
NOT: no hand; the window empty.
CHECK: lum >= 50 %.
```

```
SHOT 39b  95.07-97.07 [90.54-92.45]  (L26 95.33-96.89 "full of Granny's grey hair.")
STORY: the comb is full of Granny's GREY hair: the payoff.
BEFORE NEXT BEAT: 0.5 s of the grey hair after the line.
WHERE: room(K39b, T, morning); K39b = { x: 2.45, y: 1.6, z: 3.7, yaw: 90, f: 990, h0: -595 } (comb at (540, 1100), s 3000, ~60 deg above); silverComb as 39a at k 30, scale(k, 0.87 k), same angle and size as shot 5.
LOOKS: none.
ACTING: one sparkle on the scroll u 0.40; grey hairs stir (reach 0.2).
ONSET/SWIPE: sparkle 0.40, push from frame 0.
PROPS: silver comb, grey hairs.
CAMERA: K39b, push 1.00 -> 1.03. capY 330.
LIGHT/LOOK: morning; sill top #f0e2c4.
SOUND: P11 chanter cell, D5 on 95.07.
REF: DESIGN-PEOPLE section 6 (white vs grey hairs).
NOT: never white hairs here.
CHECK: comb 330 px; grey hairs on ground >= 65 % lum.
```

```
SHOT 40  97.07-99.62 [92.45-94.88]  (L27 97.17-99.55 "So if you find a comb on your way home tonight...")
STORY: YOU: a modern street at night, wet pavement, your feet walking home under a streetlight.
BEFORE NEXT BEAT: two full strides.
WHERE: BS.mood(0); street(C40, T, { walking: true }); C40 = { x: 3.2, y: 0.5, z: 30, yaw: 180, f: 1500, h0: 1030 } (looking back down the pavement: lamp at Z 20 (660, 430), the pavement at (540, 1405)); B.feet({ x: 540, y: 1700, k: 16, step: frac(1.7 T) }).
LOOKS: POV.
ACTING: 1.7 strides/s; view bob h0 + 6 sin(2 pi 1.7 T).
ONSET/SWIPE: steps from frame 0; new world.
PROPS: none.
CAMERA: C40. capY 330.
LIGHT/LOOK: street night, sodium pool; lum >= 22 %.
SOUND: bs-rain, bs-steps; P12 pizz 97.10, 98.95.
REF: sets-sheet-v2 (SET 5).
NOT: no comb yet.
CHECK: street() at yaw 180 draws houses, lamps and reflections correctly (it runs without error; content unverified). If not: STOP and report (NOTES open point 6).
```

```
SHOT 41  99.62-101.32 [94.88-96.50]  (L28 100.17-100.94 "...leave it there.")
STORY: a silver comb with long white hair on the pavement; your feet stop.
BEFORE NEXT BEAT: feet stopped 10 cm short of the comb.
WHERE: street(BS.CAM.streetClose, T, { hair: 1, stop: 1 }); silverComb({ light: "W", hairs: "white", hairLen: 30, wet: 1, glint: 0.5 }) at r.slots.comb (540, 1500), k 30; B.feet({ pose: "stop", k: 30, x: 540, y: tr([[0,2700],[0.3,2240]]) }).
LOOKS: POV.
ACTING: u 0-0.30 feet slide in from the bottom edge and stop; u 0.40 the white hairs stir.
ONSET/SWIPE: feet at frame 0.
PROPS: silver comb.
CAMERA: hold. capY 330.
LIGHT/LOOK: street night.
SOUND: last step 99.90; P12 viola 99.65.
REF: DESIGN-SETS shot 41.
NOT: never grey hairs here.
CHECK: comb 330 px; toes ~10 cm from it.
```

```
SHOT 42  101.32-103.82 [96.50-98.88]  (silent; hard cut 103.82)
STORY: far down the street, behind you, a woman starts to cry. Cut.
BEFORE NEXT BEAT: her head 20 deg toward us at the cut.
WHERE: street(BS.CAM.street, T, { far: 1 }) (the opposite way from 40 = behind you); B.bansheeFar({ x: r.slots.far.x, y: r.slots.far.y, k: 1.07, t: T, hairDrift: tr([[0,0.6],[2.5,1]]) }) at (576, 1090), 220 px.
LOOKS: she faces us.
ACTING: still; hair drifting toward the camera; u 2.00-2.50 headTurn 0 -> 20.
ONSET/SWIPE: hair from frame 0, push.
PROPS: none.
CAMERA: CAM.street, push 1.00 -> 1.08 about (576, 1090). no caption.
LIGHT/LOOK: street night, far colours (X).
SOUND: score out; bs-keen-far 101.72 (distance-filtered); hard cut of the mix at 103.82.
REF: DESIGN-PEOPLE Banshee shot 42; director's decision (far shape 220 px).
NOT: no feet; no face detail.
CHECK: shape 220 px between two lamp pools; lum >= 22 %.
```

---

## MISSING API (lib owners; the rough draft runs on the fallback)

- **MISSING API 1** (13a, 13b, 27): her moon shadow crossing walls: the glide outline as one flat multiply shape (head ahead
  of the body, 7-9 separate lock shadows swaying out of step, the hanging three-lobe hand) laid on a wall plane (exterior
  wall, interior back/right wall, floor) with `pass` 0..1 and direction; `room(st.shadowPass)` / `exterior(st.shadowPass)`
  or `B.bansheeShadow(st)`. Fallback: room `lift` pulses (13b, 27); nothing in 13a.
- **MISSING API 2** (5): `B.noraFist(st)`: Nora's right hand under the lifted pillow corner (3 cm, shadow), wrist + 8 cm
  cuff, `open` 0-1 (third lobe to first, thumb last, turning palm up), comb across the palm (silverComb o), palmMarks,
  tremble, at 30 px/cm. Fallback: one attachedArm hand as noraPalms' `hand()` + silverComb on the palm.
- **MISSING API 3** (38a): Nora pose `n38-wake`: lying on her side on the floor against the chair's front leg, right arm up
  on the seat edge with the open empty palm, lobes closing on nothing, head lifting, left elbow bracing. Fallback in 38a.
- **MISSING API 4** (38b): the folded shawl (34 x 30 x 6, fringe over the seat's front edge, swaying with `rock`) and the red
  thread over the chair arm; the sets header says the people lib lays them, the people lib has no function. Fallback: none.
- **MISSING API 5** (17, 20b, 22): loose wet locks entering through the gap: one slides 8 cm in and withdraws (17), two lean
  toward the comb (`hairReach`, 20b), two whip into the room (22); `B.bansheeLocks({ from: gap line, n, len, reach, whip,
  k, light: "O" })`. Fallback: none.
- **MISSING API 6** (17): her cold breath rolling in at sill height: three crisp lobes `#dfe9f5` at 40 %, 20 cm in 0.5 s,
  gone by 0.9 s (room `st.breath` 0-1). Fallback: none (candle lean + snuff).
- **MISSING API 7** (34a, 34b): combing: `bansheeGlass` with `recede` draws no arms; needs `st.comb { stroke 0-1, BH6 + silver
  comb, left hand holding a lock taut at the temple }` with the lock turning to a smooth ribbon behind the comb; and
  Granny's hair answering her stroke (smooth 10 cm behind the comb, springs back). Fallback: bansheeHand BH6 moved over
  her; no hair response.
- **MISSING API 8** (16): sparks from the jab into the turf (hearth prop `st.sparks` burst 0-1). Fallback: none.
- **MISSING API 9** (9b, 15a, 18): wet marks: water trails down the stile stone and the wet patch under the palm (9b), the
  wet dot per knock (15a), the wet streak on the sill wood (18). Fallback: none.
- **MISSING API 10** (11b): Nora sitting up in the box bed (head lifts, elbow braces, torso rises, quilt slides to her lap).
  Fallback (used): noraBed head lift (tilt -20 -> -6).
