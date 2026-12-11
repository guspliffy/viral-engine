# Painted Skin: slices, board core, departures, open decisions (spec helper H1, 11 Dec 2026)

Specs: SHOT-SPEC-P1.md (rules for every shot + shots 1-15), SHOT-SPEC-P2.md (16-31), SHOT-SPEC-P3.md (32-44). Times: timing.json
(1x board clock; END 102.95 = **95.32 s posted**; all 20 lines measured with ffprobe 11 Dec, no trims needed). Each slice file exports
`shots = [{ shot: n, draw: (t, x) => svg }]` (Kuchisake contract: draw returns the whole frame body: set + people + creature + PK.grade /
vignette / grain; the board adds the root, PK.defs() and captions). Import paths are `../../../../tools/svg2d/lib/...`.

## Slices (3-5 shots each; one owner per file; brief = briefs/S-<slice>.md)

| slice | shots | 1x | set lib(s) | creature / skins / special |
|---|---|---|---|---|
| p1a | 1-3 | 0.00-6.45 | SD study | PS.draw kneel + brush, skinCloth flat + held, PS.skinWipe |
| p1b | 4-6 | 6.45-11.95 | SD study (4, 5), SD courtyard (6) | girl-loops head turn, splitCorner, PS.girlShadow in the window |
| p1c | 7-10 | 11.95-26.70 | PL lane (7), PL stall (8-10) | depth run (7), girl far under a lantern, whisk hand-over |
| p1d | 11-15 | 26.70-36.30 | PB bedroom | whisk on the hook, girl shadow on the door (13-14), headInBed (15) |
| p2a | 16-19 | 36.30-43.60 | PB bedroom | demon shadow + rip (16-17), door open + girl (18), scream + lamp out (19) |
| p2b | 20-23 | 43.60-51.75 | PB bedroom (20, 21), PL stall (22, 23) | heart silhouette on the screen (20), torn whisk, sword out |
| p2c | 24-27 | 51.75-59.70 | PL lane (24), PB bedroom (25-27) | depth run (24), servant-brown + greenWrist, strike 1 |
| p2d | 28-31 | 59.70-67.30 | PB bedroom | PS.slideOff + allFours (28), screen lunge + smokeBurst (29), gourd (30), skin roll + push (31) |
| p3a | 32-35 | 67.30-79.00 | PB bedroom (32, 33), PL heap dawn (34, 35) | Chen kneel + turn, run out; madman seated strike |
| p3b | 36-39 | 79.00-87.60 | PL heap / temple dawn (36-38), PB bedroom (39) | spit palm, Chen `shut` + swallow, temple walk, wipe |
| p3c | 40-44 | 87.60-102.95 | PB bedroom | glow from below (40), dawn (41), black + candle + mirror (42-44), the end |

Libs: PK = legend-pskin-look.mjs, PW = legend-pskin-world.mjs, PS = legend-pskin-creature.mjs, PP = legend-pskin-props.mjs,
SD = legend-pskin-study.mjs, PL = legend-pskin-lane.mjs, PB = legend-pskin-bedroom.mjs (SD / PL / PB were not committed when this spec was
written: their calls are written by the contract in briefs/B, C, D and marked "(contract, check header)": read the header first and use the
header's names; if the header has no way to do what a shot needs, STOP and ask). Stock: presets.mjs `preset`, layers.mjs `drawLayered` /
`headInBed`, actions.mjs `actor` / `play`, turn.mjs `turnTo`, hold.mjs `reachTo` / `holdProp` / `carry`, feet.mjs `walkTo` / `shadowX`,
skin.mjs `skinCloth` / `skinLast`, stock.mjs `resetIds`; folklore/light.mjs `floorPool` / `bodyLight` / `air` / `faceBoxes`.
No slice imports another slice or another legend's look. Build order: **p1a first** (it proves frame 0, the caption check, the talk kit,
the brush hand), then the other ten in parallel waves.

## Board core (board.mjs; brief B0: copy storyboards/series/legend/kuchisake/board.mjs and change only this)
- DIR `storyboards/series/legend/painted-skin`; VO = `out/legend-painted-skin/vo` if it exists, else
  `/mnt/project-files/videos/folklore-legend/painted-skin/vo`; LK -> PK = legend-pskin-look.mjs; farm name `legend-painted-skin`.
- Mouths from `folklore/talk.mjs`: `const TK = makeTalk({ lines: LINE, vo: VO, loud: ["L06", "L11", "L14", "L17"] })`; the kit's
  `talk(id, t)` = `TK.talkAt(id, t)`, plus `mouth(who, t)` = `TK.mouthOf(who, t)`; `word` / `wordEnd` stay as Kuchisake's (captions).
- Kit x = { u, t0, t1, shot, T, LINE, word(id, w, k), wordEnd(id, w, k), talk(id, t), mouth(who, t), face(x, y, r) }. T = { 1: t0, ..., 44: t0, END }
  (the PW.SHOT_T form: pass x.T to PW.light / PW.shotBeats, never PW.SHOT_T, which holds STORY's posted guesses).
- SLICES = ["p1a","p1b","p1c","p1d","p2a","p2b","p2c","p2d","p3a","p3b","p3c"]; PARTOF(n) = n <= 15 ? 1 : n <= 31 ? 2 : 3;
  env `PSKIN_PART=1|2|3` limits TIMELINE. A missing slice renders its shots black with the shot number.
- Captions (paper 6): Kuchisake OPT (upper third, band y 200-640, y 420, reveal), KEY = /face|skin|huapi|painted|never|watching|demon|heart|
  whisk|cannot|girl|mouth|took|wash|show|bring|madman|bear|eat|sleep/i, keyColor "#ffc04a"; never over a cut after the line ends (holdEnd as
  Kuchisake); no caption in the two black windows: BLACK = [[93.30, 93.70], [102.15, 102.95]] (the board draws them full black itself).
- Black frames: 93.30-93.70 (shot 42 opens in black on the SWISH) and 102.15-END (candle out, the last SWISHes): the board returns a black
  frame (no set, no captions); these are the only near-black frames (DESIGN-SETS 4).
- timing.json `cues` = the mix builder's list (brief M1). Claude can't hear: Jonny judges the mix.

## Danger beats (rule: danger in every shot; posted s = 1x / 1.08)
0.0 I1 the demon paints the lips (1) · 1.9 I2 the shake, grin (2) · 3.8 I3 the skin slides over the green face (3) · 6.0 her head turns to
the hole (4) · 7.8 I4 the split, saw teeth (5) · 9.0 her still silhouette in the window (6) · 13.0 the slim figure under a lantern (7) ·
16.9 "demon" (8) · 20.7 "heart" + the chest taps (9) · 21.6 I5 the whisk (10) · 25.0 the dark study window (11) · 26.9 the glowing door
(12) · 28.6 her shadow walks in (13) · 30.6 I6 hiss (14) · 32.1 the empty door glow behind the relief (15) · 33.7 the demon shadow, "my
mouth" (16) · 36.6 I7 rip (17) · 37.8 the girl in the door, brush (18) · 39.4 scream, lamp out (19) · 41.2 I8 the heart (20) · 43.0 the
empty door, Wang still (21) · 44.2 "She took his heart" (22) · 46.7 I9 sword (23) · 48.1 the lane (24) · 49.9 the old woman at his chest
(25) · 52.4 the green wrist (26) · 53.7 roar (27) · 55.4 I10 the skin slides off, all fours (28) · 57.8 smoke (29) · 59.1 I11 gourd (30) ·
60.6 the brush on the floor (31) · 62.6 Wang dead (32) · 64.1 "madman" (33) · 68.4 the madman (34) · 71.0 thwack (35) · 74.5 "Eat it" (36)
· 75.8 she swallows (37) · 77.4 the empty temple (38) · 80.6 retch (39) · 81.8 I12 the glow (40) · 84.4 Wang wakes, brush not seen yet
(41) · 86.4 SWISH in black (42) · 88.8 the brush in the mirror (43) · 92.6 I13 the brush in the dark (44). Longest gap ~4.3 s posted.

## Departures (where a header, a measured number or a hard rule beat STORY / DESIGN; each is also in its shot block)
1. Depth moves (7, 11, 18, 24, 33, 38): stock walk / run clips travel along the screen lane only. A person running or walking toward /
   away from the camera plays the clip's pose in place at a fixed yaw (0 toward, 180 away) and moves its plan point along the lane at the
   clip's own ground speed (`vg`, measured once per clip: `(play(t1, clip).x - play(t0, clip).x) / (t1 - t0)` hh/s over the out leg, x 25.5
   cm/hh); the camera of 7 / 24 tracks at that speed. Feet then slide only along the view axis (invisible in front / back view). No new move.
2. Shot 6: the stock man run is 0.8 m/s; Wang crosses ~3.6 m of courtyard in 2.2 s, so the run clip plays at 2x cadence (tc = 2u) at k 38
   (gates pass at that size). He starts mid-yard, not at the study door.
3. Shot 1: the world's s1WangHand [-12, 6, 118] is 1.4 m from s1WangHead [-24, 150, 150]: no arm reaches. Wang stands 0.55 m from the
   wall (feet [-40, 60]) and his hand reaches the paper; re-measure after the study rework (coordinator, 11 Dec: big hole ~640 x 480
   centred ~(560, 640) in s1-hole, names unchanged).
4. Shot 12 is Wang and Chen's POV of the door (the view sees only door + whisk): the dive into bed is the cut 11 -> 12; Chen turning the
   lamp low is the light change (PW.light lamp .35 from T[12]).
5. Shot 19: the girl walks out of shot 18 toward the camera; in 19 she is behind the camera: her moon shadow sweeps over Chen and the
   quilt (danger in frame), not her body.
6. Shots 25-31: Chen is not in frame (at the door, east, off frame in s3-bed-med / s3-fight / s3-screen); she returns in 32.
7. Shot 32: Chen kneels on the floor at the bed's north side (not sitting on the bed) so her face clears the caption band; view cx 400.
8. Shots 34-38: the madman sits on an upturned basket at the heap's SOUTH foot [230, 345] (DESIGN open item: sit, not lie). The world
   anchor s2MadmanHead [230, 300, 85] (lying) is not used for him; close 36 is placed by a head target.
9. Shot 33: L16's "bear it." (73.88-74.39) plays over the first 0.65 s of shot 34 (the grey market).
10. Shot 43 holds two views (s3-wang-face to 97.10, then a cut to s3-mirror; world EXTRA_SHOTS).
11. Shots 3 and 5: F / cy overrides for DESIGN's k >= 890 faces with the head below the caption band; re-measure after the study rework.
12. No voice exists for Chen's scream (19), breath out (15) and sob-laugh (41), Wang's shaky laugh (15), the madman's song (34) and laugh
    (38): library SFX in the mix (NEW, Jonny judges); on screen the mouths follow the cue (scream expr; talk 0.35 sine), not talk.mjs.
13. Shot 18 + 19: the brush stays in the girl's hand; Chen's raised lamp is the same lamp that falls in 19 (lamp level from PW.light).
14. Shot 28: strike 2 uses `A.strike({ up: 0.4, wait: 0 })` (up 0.4 s is under the 1.2 s the header proves against ARM_POP) at k 108:
    the armcheck --every 0.1 decides; if it fails, the wind-up starts 0.8 s earlier inside shot 27's strike 1 follow-through (no faster arm).

## Design fixes pending (not staging; the lib owners fix them before the slices render)
- L11 words.json is mis-aligned: the voice runs 0.00-1.18 s, the words to 1.79 s ("She" 0-1.04). talk.mjs drives Chen's mouth 0.6 s
  past the voice in shot 22 and the caption lags. Re-align L11 (tools/svg2d/read-lines.py) before p2b renders.
- Study rework (in progress): keep the view + anchor names; after it, p1a / p1b re-read PW.anchor for s1-hole, s1-from-inside, s1-close,
  s1-face-big and apply the caption rule (below) with the new numbers.
- Girl face states `sweet` / `held` (DESIGN 2) are not in the stock yet (no grep hit for smile / held in stock/): shots 4, 5, 18 need them
  (fallback below in P1 "Faces").

## Director decisions open
1. L11 re-align (above) or accept the 0.6 s mouth lag.
2. Departure 1 (depth moves in place + plan-point travel) for 7, 11, 18, 24, 33, 38: accept, or re-stage those as lateral moves.
3. Shot 12 without people (door POV): accept, or put both heads in the lower edge (headInBed from behind, unproven).
4. Chen off screen 25-31 (Departure 6): accept.
5. Posted 95.3 s (aim 92-96): accept.

## Director answers to the spec's open questions (11 Dec)
1. L11 words re-aligned by hand from the energy envelope (speech ends 1.22 s): She 0-0.24, took 0.26-0.58, his 0.58-0.76, heart 0.76-1.22.
2. Depth runs/walks (7, 11, 18, 24, 33, 38): accepted only with NO visible foot slide: scale the cycle rate so the stride matches the
   ground speed in screen space, or frame the feet out (knee-up framing) while the body moves in depth. Never a glide with feet on screen.
3. Shot 12: add the backs of Wang's and Chen's heads + shoulders at the lower edge (stock back view, headInBed / sit), both facing the
   door, so "both stare at the door" reads; the door + whisk shadow stay the subject.
4. Chen off screen 25-31: accepted.
5. 95.3 s posted: accepted.

## Lessons from p1a (built first; read before your slice)
- skinCloth "flat" dir 1: the mouth sits 3.51 k right of at.x: place the skin from its mouth, not from at.
- reachTo with t0 0 gives weight 0 on frame 0: start the ramp slightly before the shot (t0 -0.02 .. -0.25).
- A table or set piece in the set's mid layer hides reaching hands: redraw arms after the prop (PS.draw o.only "arms").
- heldProp always logs: only the real draw may call it (never in a probe/measure pass).
- Keep faces out of the caption band (y 200-640): move cy, not the caption.
- New stock values since the spec (X2 fix): Wang = head `scholar`; crone = face `crone` + hair `crownbun`, pose.expr `warm`;
  strike({ seat }) for the seated madman; pose.lag for beard / sleeve. The demon and skin.mjs just got Fable's look fix (same API).
