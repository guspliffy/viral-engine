# The Lusca: slices, shared pieces, board core, danger beats, decisions (spec helper H1, 21 Dec 2026)

Specs: SHOT-SPEC-P1.md (rules for every shot + framing px + shots 1-13), SHOT-SPEC-P2.md (14-23), SHOT-SPEC-P3.md (24-37 + departures +
risks). Times, cameras and every shared state: `timing.json` (1x board clock; END 90.60 = 2718 f = **83.9 s posted** at 1.08x, the last 0.40 s
black; 18 lines from the real wavs, no trims). Each slice file exports `shots = [{ shot: n, draw: (t, x) => svg }]`: draw returns the whole
frame body in screen px (set, creature, boat, people, light, grade, vignette, grain); the board adds the root, `LU.defs()` and captions.
**No mirror in this film:** the px in the specs are the px you draw. Import paths `../../../../tools/svg2d/lib/...`. One owner per file; a
slice never imports another slice and never changes a lib. A lib that fails in a shot = BLOCKED with the call + the numbers.

## Slices (12; build p1a first: it proves frame 0, the split water, the talk driver and the captions; then two waves of 5-6)

| slice | shots | 1x | base views (<= 2) | creature / people moves it calls | usage headers on its READ list |
|---|---|---|---|---|---|
| p1a | 1, 2 | 0.0-3.7 | SPLIT, LINE | crowd, lusca, snapAt; leanOver (boy) | cast/lusca, legend-lusca-sea, legend-lusca-boat + -rope, stock/boat-moves |
| p1b | 3, 4, 5, 6 | 3.7-11.1 | BOAT-S, BOAT-A | none of the Lusca; leanOver, sit, reachTo, strike-like chop by reachTo | sea, boat + rope, boat-moves, stock/hold |
| p1c | 8, 10 | 13.0-15.8, 18.5-22.9 | BOAT-A, HIGH | holeShadow; rowSeat | sea, boat, boat-moves, cast/lusca (holeShadow only) |
| p1d | 9, 11, 12 | 15.8-18.5, 22.9-28.3 | BOAT-A, BOAT-B | none; rowSeat, sit | sea, boat, boat-moves |
| p2a | 14, 15, 16 | 30.4-39.6 | BOAT-A | rim (hands land); stiffSit, reachTo, rope tug | cast/lusca, boat + rope, boat-moves, hold |
| p2b | 17, 18, 19 | 39.6-46.9 | BOAT-A | rim (holding), feelPath, closeOnRope; stiffSit | cast/lusca, rope, boat-moves |
| p2c | 20, 21 | 46.9-51.3 | BOAT-A, RIM | rippedOff, rim (dragging); run pose in the air, clawSand | cast/lusca, sea, boat + rope, boat-moves |
| p2d | 7, 13, 22, 23 | 11.1-13.0, 28.3-30.4, 51.3-55.3 | UNDER, SHAFT | ropeGrip, dragOff, forest, walls, eye; no people | cast/lusca, sea, boat |
| p3a | 24, 25, 26 | 55.3-61.9 | FLAT, FLAT-E | none; stand up, wade (walk), pulled back | sea, rope, boat-moves (wade recipe), stock/ACTIONS |
| p3b | 27, 28, 32, 33 | 61.9-67.1, 75.7-80.2 | FLAT, CLEAR | ankleGrip; giveArm, pullArm, clawSand | cast/lusca, sea, rope, boat-moves |
| p3c | 29, 30, 31 | 67.1-75.7 | FLAT | none on screen; kneelTo, giveArm, reachTo, hug hands | sea, rope, boat-moves, hold |
| p3d | 34, 35, 36, 37 | 80.2-90.6 | FLAT-E, SPLIT | none; kneel, reachTo with both fists, stand | sea, rope, hold, boat-moves |

p1b and p3c carry the most acting: give them to the strongest builder. Parts for `LUSCA_PART`: 1 = shots 1-13, 2 = 14-23, 3 = 24-37.

## Shared pieces (each passes on proof/shared.mjs in the range below BEFORE any slice is built; a slice calls them, never redraws them)

| # | helper (owner) | what a slice calls | range it must pass |
|---|---|---|---|
| S1 | the breath + the board kit (B0) | `x.breath` = breath(t) of the plan lib with `timing.breath`; `x.pose`, `x.mood()`, `x.wet`, `x.view` (Board core) | t = every t0 and t1 of all 50 framings; no jump of level inside a framing (max 4 cm a frame, 7.70-8.05 and 46.9-47.25 excepted) |
| S2 | `sea(view, t, o)`, `bubbles`, `pull`, `cut`, `under`, `split`, `shaft` (W2) | all 12 base views with the `over` of `timing.frames` | every row of timing.frames at p 0 and p 1; breath out, hold, in, rest; svg <= 230 KB; BOAT-A overs with C inside the hull (camera 95-150 cm over the water, no water drawn over the boat's floor) |
| S3 | `boat(cam, pose, t, o)` + lantern, oars, netHeap, bucket, fish, knife, anchorLine (B3) | `{ back, inside, front, at }` | pitch 27, 15, -36, -62, -74 (h -240); C inside the hull (F-PAPA, F-BOY, F-TWO, F-WRIST: near faces clipped, no spike lines); HIGH k 17; UNDER k 100-125; SPLIT; from the shaft (k 15-50) |
| S4 | `rope`, `wristLoop`, `between`, `coil` (B3) | modes slack, taut, trail, tug, cutEnd | k 90-530; loops on his RIGHT and Papa's LEFT wrist at yaw 35, -35, 90, 180; `between` clear of both faces in F-SWELL, F-TWO, F-FACES, F-HELD, F-KNEEL |
| S5 | the people (B4) | `preset("boy-fisher", { owner: "boy" })`, `preset("papa-fisher", { owner: "papa" })`, `wet`, `pose.knife` | k 62-270; expr wonder, fear, breath held, tearful, gentle smile, shout, talk, tender at k 220+; back view (8A, 9B, 10B, 11B, 25, 32) |
| S6 | boat moves (B5) | leanOver, rowSeat, stiffSit, clawSand + drawClaw, giveArm, pullArm, kneelTo, forearm; the written recipes for wade, stand up in water, hug hands, hold a line | rowSeat yaw 35 k 150-235 with B3's grips; stiffSit two side by side k 110-255; giveArm + pullArm k 150-215 (boy left, facing right; Papa right, facing left); kneelTo k 185 |
| S7 | `lusca`, `hand`, `crowd` (K1) | crowd at frame 0; one hero arm | frame 0: 9-12 arms, hero hand k 160-180 with fingertips at (560, 1060); k 265 in F-FINGERS |
| S8 | `rim` + `edgeGrip` (K1) with S3's near sides | hands over both gunwales, seen from inside | gunwale points of F-RING, F-FEEL, F-RIP at k 125-215; two layers: `back` before the gunwale, `front` after it |
| S9 | `feelPath`, `closeOnRope`, `rippedOff` (K1) on stiffSit heads | over Papa's hair, brow, nose; down his arm; along the rope | F-PAPAFACE k 245, F-ROPEWALK k 255-275, F-WRIST k 330-350; the hand never over the boy |
| S10 | `ropeGrip` + `dragOff`, `forest`, `ankleGrip` (K1) | hand round a line going down; palms on a hull line; hand round a leg | F-DRAG k 125 -> 60; F-FOREST k 95-110; F-ANKLE k 160-175 with the arm to (547, 161) |
| S11 | `walls`, `eye`, `holeShadow` (K1) with `shaft` (W2) | the deep | d .06 -> .9; eye 480 px at (540, 1500); shadow inside the HIGH disc at 25-35 % contrast to the black |
| S12 | insert hands | the same stock people drawn at k 330-560 with their heads out of the frame (no new hand rig); only shot 31's three opening fingers are new: `peel(u1, u2, u3)` in p3c | F-CHOP, F-KNOT, F-WRIST, F-TUGS, F-FINGERS3: thumb + mitten lobes, no gap at the wrist, sleeve edge in frame |

Order on proof/shared.mjs: S1-S4 first (nothing can start without them), then S7 (p1a), S5 + S6, then S8-S11. p3a and p3d need no Lusca hand: they
can start as soon as S1, S2, S4, S5, S6 pass.

## Board core (B0; board.mjs; copy storyboards/series/legend/jersey-devil/board.mjs and change only this)
- DIR `storyboards/series/legend/lusca`; VO = `out/legend-lusca/vo` if it exists, else `/mnt/project-files/videos/folklore-legend/lusca/vo`; look =
  `import * as LU from ".../legend-lusca-look.mjs"` (use `LU.defs()`); farm name `legend-lusca`; SLICES = ["p1a","p1b","p1c","p1d","p2a","p2b","p2c",
  "p2d","p3a","p3b","p3c","p3d"]; PARTOF(n) = n <= 13 ? 1 : n <= 23 ? 2 : 3; env `LUSCA_PART`.
- **No mirror:** drop the matrix group and store `x.face(cx, cy, r)` as given.
- `setBreath(TIM.breath)` once at import (plan lib). Before each draw: `LU.resetIds()`, the stock's `resetIds()`, then `LU.mood(...)` from `sets.mood[shot]`
  (so a slice never calls mood itself; `x.mood()` calls it again if a helper changed it).
- New on the kit x: `breath` (breath(t)); `pose` (the boat's final pose: `sets.boat` keys + breath level + bob + rowing surge, exactly as its `_about` says);
  `wet` (0..1, linear between `sets.wet` keys); `lantern` (same); `row` (oar phase 0..1 or null); `fr` (framing letter, "" if none); `f0`, `f1` (start and end of
  the framing), `p` = (t - f0) / (f1 - f0); `view` = `{ base, o: { over, dx: pose.x, dy: pose.y }, scale }` from `timing.frames` with `to` blended in by p
  (dx, dy only for BOAT-* bases); `wrap(svg)` = the `scale` group (SPLIT, HIGH, SHAFT, FLAT-E by name) or the svg unchanged. So a slice starts with
  `const S = sea(x.view.base, t, x.view.o), cam = S.cam;`.
- Mouths: ONE driver, `makeTalk({ lines: LINE, vo: VO, loud: ["L03", "L12", "L17"], trim: {} })`; `x.talk(id, t)` closes at `voEnd[id] + 0.03`. `x.word(id, i)` /
  `x.wordEnd(id, i)`: from `TIM.words` for L03, L04, L09, L17, L18 (their words.json is wrong), else words.json. **Captions take the same words**: replace the
  parsed words.json by `TIM.words[id]` before `align()`.
- Captions: Jersey's OPT (band y 200-640, y 420, reveal, keyColor "#ffc04a"), text from lines.json; KEY = /never|bite|go|breathing|breathes|anchor|down|hungry|night|first|second|third|boat|home|moving|tugs|here|me|jump|stand|foot|hold|holding|you/i;
  a caption never carries over a cut after its line ends (holdEnd as in Jersey); L10 (14 -> 15) and L01 (1 -> 2), L04 (6 -> 7), L05 (8 -> 9) run over a cut and stay.
- `cues.black` 90.20: full black, no captions, to END 90.60 (2718 f, farm END = 90.60). No sound after 90.20.
- Set-state guard: the board throws if a slice draws a `hand` with an owner "boy" as its target (rule: no Lusca hand touches the boy): K1 logs its targets if
  it can; else the check is by eye on the strips of 17-19.

## Danger beats (posted = 1x / 1.08; rule: one every ~10 s; the longest gap is 7.7 s at 16.0-23.7, filled by the flight)
0.0 I1 the crowd under his fingers (1) · 1.8 I2 fingertips beside his (2) · 4.7 the sea swells (3B) · 6.1 Papa stops dead (4) · 7.1 I3 the bow goes under (5) · 8.8 the
rope snaps, he hacks (6) · 10.3 the hand on the rope going down (7) · 13.1 the eye from above, the shadow (8B) · 16.0 the edge ahead (9B) · 22.6 "nobody ever came
home" (11B) · 24.4 it isn't coming closer (12) · 26.2 I4 the forest holds the boat (13) · 34.4 knock, knock, knock (16) · 36.7 I5 the blind hands (17) · 39.7 along the
rope (18) · 42.8 it closes (19) · 43.4 the boat stands up (20) · 45.3 I6 the claw (21) · 47.5 I7 the light sinks, 49.4 the eye (22) · 54.1 the sigh under the
relief (25) · 56.3 the rope pulls back (26) · 58.4 I8 the hand on his foot (27) · 65.6 the water starts to run (30) · 67.7 I9 the three fingers (31) · 72.0 the rope runs
out (33) · 76.6 three tugs (35) · 82.5 the last breath in (37).

## First 10 s (posted 10.0 = 10.80 1x): framings 1.9 / 1.8 / 1.4 / 1.5 / 1.0 / 1.1 / 0.8 / 1.6 s 1x (longest 1.76 s posted); all close or medium (director, 21 Dec evening: danger and
victim large and close in the opening); the first wide is HIGH, 14.1-15.8 (1.57 s posted), then in again. Frame 0 moves at f 0 (the surface is already rising, bubbles run, the crowd's fingers open).

## Decisions (open; default applied in the specs)
- D1 length 83.9 s posted, STORY says ~81: L10 needs 5.93 s (STORY gave 14 + 15 only 5.4 posted) and shot 27 shows Papa's mouth on L14 before the ankle. [accept]
- D2 shot 27: STORY puts L14 over the ankle; the speaker must be seen, so 27A = his face saying it, 27B = the reveal. [accept]
- D3 shots 14-20: both sit side by side on the MIDDLE thwart facing the stern, camera at the stern (BOAT-A), not BOAT-S as the plan lib's note says: only this side shows both
  faces, both roped wrists next to each other, hands coming over BOTH gunwales and the bow rising behind them. The boy changes his seat during 13 (under water). [accept]
- D4 shots 34-36 look EAST (FLAT-E base, camera between him and the hole): the lit window is behind his head, he does not go to it. [accept]
- D5 the RIM: the boat stands up 250 cm nearer the rim (x 680) than it was held (x 430); the cut 20A -> 20B hides it. [accept]
- D6 three NEW sounds: breath in (gulp), oar stroke, goatskin tap; the rest from the library. The breath out is layered from two library breaths. [make them once, before the mix]
- D7 shot 31's peel is the only hand drawing outside a lib. [p3c draws it; fallback in the shot]
