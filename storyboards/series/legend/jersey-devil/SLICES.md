# The Jersey Devil: slices, shared pieces, board core, danger beats, director decisions (spec helper H1, 11 Dec 2026)

Specs: SHOT-SPEC-P1.md (rules for every shot + the FRAMINGS table + shots 1-9), SHOT-SPEC-P2.md (10-20), SHOT-SPEC-P3.md (21-29 +
Departures + risks). Times: timing.json (1x board clock; END 82.30 = 2469 f = **76.2 s posted** at 1.08x; 17 lines from
out/legend-jersey-devil/vo, no lead trims; `voEnd` + `voiced` per take; `sets` = the state of every shared set piece over time).
Each slice file exports `shots = [{ shot: n, draw: (t, x) => svg }]` (Silbón's contract: draw returns the whole frame body in RAW
screen space: set, people, creature, grade / vignette / grain; the board adds root, LK.defs(), the MIRROR group and captions).
Import paths `../../../../tools/svg2d/lib/...`. One owner per file; a slice never imports another slice and never changes a lib.

**Director decisions applied (coordinator, 11 Dec; they override DESIGN-SETS):** (1) MIRROR: the board flips every shot's picture
(`<g transform="matrix(-1 0 0 1 1080 0)">`, captions NOT flipped): every screen direction and px in the specs is FINAL (mirrored)
screen; builders draw RAW: raw x = 1080 - final x, and a figure facing final screen-left is drawn facing raw screen-right (dir
flips). (2) PILLOW at the bed's W end: Mother's head (325, 362, 36); the girl kneels on the bed's E end (440, 352, 36), nearer the
fire. (3) JD-BED and JD-WINDOW are re-framed by K4b to key-I1 / key-I5 (final px in P1 "Framings"): those two are used BY NAME, no
over. Every other framing is `cam(base, p, over)` with the over written in P1's table (numbers measured 11 Dec with the bank's own
`cam`, marked calc: re-measure on the current lib, tune <= 10 %, report the new number).

## Slices (10; build p1a first: it proves frame 0, the shadow, the talk driver and the caption check; then the other 9 in ONE wave)

| slice | shots | 1x | base views (<= 2) | creature moves / stock moves it calls | lib headers on its READ list (<= 3) |
|---|---|---|---|---|---|
| p1a | 1-2 | 0.00-6.45 | JD-BED, JD-MOTHER | riseShadow, wingsOpenShadow (shadow projector); girl kneel + holdBoth bundle; Mother headInBed | cast/jersey-devil.mjs, sets/bank/rawhead.mjs, stock/layers.mjs |
| p1b | 3, 4, 5, 11 | 6.45-11.65, 34.00-36.70 | JD-BUNDLE (F-LOWBED, F-HEADS), JD-HEARTH | hoofKick, burst, scream, wheel, chimneyUp, flueScramble; girl holdBoth -> fallBack | cast/jersey-devil.mjs, sets/parts/hearth.mjs, stock/hold.mjs |
| p1c | 6, 7, 9 | 11.65-21.20, 25.75-30.55 | JD-FLOOR (F-FLOOR), JD-BED (F-MSIT, F-TWO) | none of his; girl kneel + reachTo + holdProp blanket, turnTo; Mother sit, handToMouth, rockBundle | stock/hold.mjs, stock/turn.mjs, sets/bank/rawhead.mjs |
| p1d | 8, 10, 15 | 21.20-25.75, 30.55-34.00, 43.30-46.55 | JD-ROOM (F-MCL2, F-HEARTHTWO, F-BEDDOOR), JD-DOOR (F-DOOR) | none of his; girl on the stool: reachTo nail + hammer, holdBoth logs toss; Mother rockBundle; both headInBed (10) | sets/parts/door.mjs, props/jersey-devil.mjs, stock/hold.mjs |
| p2a | 12, 13, 14 | 36.70-43.30 | JD-WINDOW (by name), JD-ROOM (F-GBED, 13B) | windowPress (+ soft / blink / glare); Mother headInBed `arm`; girl headInBed -> kneel + reachTo shutter | cast/jersey-devil.mjs, sets/parts/storm.mjs, stock/layers.mjs |
| p2b | 16, 17, 18 | 46.55-53.30 | JD-DOOR-REV (F-REV, F-MDOOR), JD-DOOR (F-DOOR) | none of his; turnTo heads; Mother sit (tearful talk), reachTo bar; girl reachTo skirt | sets/parts/door.mjs, stock/hold.mjs, stock/turn.mjs |
| p2c | 19, 20 | 53.30-56.40 | JD-GAP, JD-DOOR (F-DOOR) | doorLean (hooves, bow, kick); girl reachTo bar, turnTo back to the door | cast/jersey-devil.mjs, sets/parts/door.mjs, stock/turn.mjs |
| p3a | 21, 22, 23 | 56.40-65.60 | JD-HEARTH (F-BUCKET, F-MDARK, by name), JD-DOOR (F-GIRLDOOR, F-DOOR) | flue sound only; Mother holdBoth bucket (lift, tip 110); girl still close, holdBoth shoe rip | sets/parts/hearth.mjs, props/jersey-devil.mjs, stock/hold.mjs |
| p3b | 24, 25 | 65.60-71.10 | JD-HEARTH (by name), JD-ROOM (F-CLX, F-CLXC) | dropIn, stepOut, rearScream; Mother kneel + openArms; girl holdBoth shoe up | cast/jersey-devil.mjs, sets/parts/hearth.mjs, stock/hold.mjs |
| p3c | 26, 27, 28, 29 | 71.10-82.30 | JD-ROOM (F-CRY, F-CLX, F-27), JD-LAP (F-LAPW, F-LAP) | cry, curlInLap, eyeOpen; Mother reachTo shoulder, lapHold; girl holdBoth -> holdProp lowered, tremble | cast/jersey-devil.mjs, stock/actions.mjs (lapHold header), stock/hold.mjs |

stock/ACTIONS.md is on every brief's READ list as the action contract (not counted as a header). His moves are coded by Fable
(`cast/jersey-devil.mjs`): a slice calls them, never edits them; a move that fails in a shot = BLOCKED with the call + numbers
(the director routes it to Fable's fix pass). p3c owns the black end (81.60-82.30 is drawn by the board, not the slice).

## Shared pieces (prove each on proof/shared.mjs BEFORE any slice; a slice calls them, never re-implements them)

| # | helper (owner) | what a slice calls | range it must pass on proof/shared.mjs |
|---|---|---|---|
| S0 | **jdRoom frame composer** (NEW: one lib helper over the bank, e.g. `sets/parts/jd-room.mjs`; director names the builder) | `R = jdRoom(view, t, { over, p, seed })` -> `{ cam, back, floor, bedBack, mid, cover, over, front, tail, hearth: h, door: d, light }`: the bank room + storm glass + shutter + furniture + **hearth part instead of RF.hearth** + door hardware + bed back / cover split, with every state read from `timing.json sets` at board time t (hearth, flash, shutter, slat, stool, bar, barBounce, barJump, shoe, doorBow, doorJump, gapLight, threat). People go between `bedBack` and `cover` (in bed) or after `cover` (floor); `over` = hearth.over (steam, sparks, soot, dust) after people; `tail` = LK.grade + vignette + grain | all 11 views + the 15 overs of P1's table; t = every shot's t0 and t1; z-cull < 40 cm; mean luminance >= 22 % every sample (25-40 % to 8.6 s) |
| S1 | hearth state machine (K5, `sets/parts/hearth.mjs`, DONE) through S0 | states fire .25-.85, embers .2-.3, flare (u 0-0.6), wet (u 0-23: column 2 s, wisps), ashBurst (u 0-0.6); sparks, soot 0.4-1, dust at 2 ceiling points | JD-HEARTH (opening ~150-175 px/hh), JD-ROOM F-HEARTHTWO / F-CLX (~100-120), F-BUCKET / F-MDARK (~155-280), JD-BED (fire at the right edge) |
| S2 | door hardware (K5, `sets/parts/door.mjs`, DONE) through S0 | bar 0 / .25 / .5 + bounce + jump, shoe off / slip / swing, bow, gapLight, anchors (barGrip, shoeL / shoeR, nail, gapMid) | JD-DOOR F-DOOR (nail ~96 px/hh), F-GIRLDOOR (~205), JD-GAP, JD-ROOM F-BEDDOOR (~55: the shoe glints) |
| S3 | window + shutter + rain + lightning + slat bands (K4, `sets/parts/storm.mjs` via the bank) through S0 | flash 3 f 0.5/1/0.5 x peak, shutter 0 -> 1 (41.47-41.60), slat .35-.40 from 41.60, moonPool; NEW anchor `shutterEdge` (screen px of the leaf's free edge at h 122, for the girl's reach in 14) | JD-BED, JD-MOTHER, JD-WINDOW (glass x 300-760), JD-ROOM overs, JD-LAP (bands on the rug) |
| S4 | the knitted blanket, all states (Fable, with the creature) | `JD.blanket(state, at, o)`: bundle 1.7 x 0.75 (k 90-330), burst (one hole + 5 yarn loops), floor (open 3.0 square, soot on it), heldGirl / cradleMother (from holdProp / rockBundle `clip.cradle`), onQuilt, onLap, wrapHead (over his poll, two horn bumps, ears out) | k 90 (JD-BED) to 330 (F-LOWBED); timing.json `sets.blanket` |
| S5 | the cast-shadow projector (Fable) + his slat-band floor shadow | `JD.wallShadow(state, cam, { from: FIRE_AT, through: bundle plan point, wall: y 400 })` (1.6 x, sheared 8 deg away from the fire, #1a1422 at 80 %, no eyes) and `JD.floorShadow(state, cam, bands)` | JD-BED (shots 1, 2B), JD-MOTHER (2A: only the edge); floor shadow in F-CLX / F-LAP 24B-29 |
| S6 | stool position (NEW bank option, asked of K4/K5) | `stool: "hearth"` (440, 295) / `"door"` (95, 360) from `sets.stool` | JD-DOOR F-DOOR, JD-ROOM F-HEARTHTWO (absent from the hearth from 21.20) |
| S7 | the people (K2 / K3, stock) | presets `girl-linen` (child, owner "girl") + `mother-mobcap` (woman, owner "mother"), drawLayered; headInBed (+ `arm`), holdBoth, rockBundle, handToMouth, fallBack, openArms, lapHold, + base v2 reachTo / holdProp / turnTo | girl k 97-330 (moving limbs only at k <= 130), Mother k 80-300 (moving limbs only at k <= 140: see P1); each pair of view + action in P1's per-shot list |
| S8 | the Devil (Fable, `cast/jersey-devil.mjs`) | the 15 moves of DESIGN 2 by name, `JD.draw(state, at, o)` -> `{ back, front }` (D.back = far wing + tail, D.front = near wing), mirror-safe `dir` | M1-M7 sheets; in shot views at his k: 173 (JD-HEARTH), 110-125 (F-CLX), 180-240 (F-HEADS, F-CLXC), 115-170 (JD-WINDOW face) |
| S9 | light on people (`folklore/light.mjs`) | fire: `bodyLight(person, pose, at, { from: R.hearth.flame px, col: LK fire, a: .3 * level })` to 59.33; cold rim #9fb0e6 from the slat bands after 59.33; `floorPool` under people (S0 `floor`), never a shape over a face | every people shot; faceBoxes check |

## Board core (B0; board.mjs; copy storyboards/series/legend/silbon/board.mjs (93 lines) and change only this)
- DIR `storyboards/series/legend/jersey-devil`; VO = `out/legend-jersey-devil/vo` if it exists, else
  `/mnt/project-files/videos/folklore-legend/jersey-devil/vo`; LK = `SETS.find((e) => e.id === "rawhead-room").look` (the bank's
  look; the board calls LK.defs()); farm name `legend-jersey-devil`. SLICES = ["p1a","p1b","p1c","p1d","p2a","p2b","p2c","p3a","p3b","p3c"];
  PARTOF(n) = n <= 11 ? 1 : n <= 21 ? 2 : 3 (by shot number, not by slice); env `JD_PART=1|2|3` limits TIMELINE. A missing slice
  renders its shots black with the shot number (UNMIRRORED number).
- **MIRROR:** every shot body goes inside `<g transform="matrix(-1 0 0 1 1080 0)">...</g>`; captions after the group, unflipped. The face
  probe `x.face(cx, cy, r)` takes RAW px; the board stores `1080 - cx` for the caption check.
- Mouths: ONE driver: `const TK = makeTalk({ lines: LINE (id -> { at, who }), vo: VO, loud: ["L11", "L15"], trim: {} })`; the kit
  `x.talk(id, t) = (t - LINE[id].at <= timing.voEnd[id] + 0.03) ? TK.talkAt(id, t) : 0`; `x.mouth(who, t)` over a speaker's lines;
  `x.word(id, i)` / `x.wordEnd(id, i)` = TK.word / TK.wordEnd, EXCEPT L08 and L16 (words.json wrong): beats on those lines use
  `x.TIM.voiced`. The kit x = { u, t0, t1, shot, T, face, talk, mouth, word, wordEnd, LINE, TIM (timing.json), fr (the shot's framing
  letter at t from `shots[].framings`, "" if none) }.
- Captions: Silbón's OPT (upper band y 200-640, y 420, reveal), text from lines.json (never words.json), KEY =
  /never|devil|thirteen|done|home|made|between|iron|fire|open|roof|window|door|cold|child|come|mama/i, keyColor "#ffc04a"; never
  over a cut after the line ends (holdEnd); no caption at t >= 81.60.
- The end: from `cues.black` (81.60) a full black frame (no set, no captions) to END 82.30 (2469 f, whole frame: farm END = 82.30).
- timing.json `cues.sfx` / `cues.music` = the mix builder's list. Music 0.00-81.60 (orchestra; never hum), levelled once.

## Danger beats (rule: one every ~10 s posted; posted = 1x / 1.08; longest gap 6.9 s at 22.2-29.1)
0.0 I1 the horned head rises out of the bundle's shadow (1) · 5.2 the wings open on "devil" (2) · 6.5 the hoof kicks out (3) · 7.7 I2
the scream in her face (4) · 10.1 I3 up through the embers, smoking (5) · 13.1 the far scream; 13.6 nearer (6-7) · 18.0 "takes whoever
stands between them" (7) · 22.2 far hooves in the pines (8) · 29.1 CLOP above the bed (10) · 32.5 I4 the flare, the fork in the flue
(11) · 34.0 I5 his face at the window (12) · 36.0 her hand rises (13) · 38.5 the shutter + the furious scream (14) · 43.1 the baby
crying at the door (16) · 47.3 the bar lifts, crying stops, the shoe slips (18) · 49.5 I6 hooves under the door (19) · 51.5 the kick
(20) · 52.5 Mother lifts the bucket (21) · 54.9 I7 the pour, the dark (22) · 58.8 hooves in the flue (23) · 60.7 I8 the drop (24) ·
64.3 I9 the scream over the iron (25) · 65.9 the newborn's cry (26) · 72.5 I10 his eye opens on the girl (29) · 75.6 the cry bends
into the scream, black.

## First 10 s (posted 10.0 = 10.80 1x): framings 2.50 / 1.75 / 2.20 / 1.05 / 0.67 / 1.68 / 1.80 s 1x (all <= 2.59 = 2.4 posted);
frame 0 moves by f 0 (push + riseShadow up 2.5 hh by f 12 = 0.40 s 1x).

## Director decisions (open; defaults in brackets, applied in the specs)
- D1 length 76.2 s posted, under STORY's ~80-88 estimate: the lines are short and the beats are cut tight. [accept, no padding]
- D2 Mother's humming (15, 28, 29) has no voice take: [the fiddle carries the lullaby, her mouth shut with a 2 % jaw hum pulse; no
  caption] or record a hummed take (VoxCPM2, legend-woman-ref) and add it as a cue.
- D3 S0 jdRoom composer is NEW (the bank's draw returns a finished frame with RF.hearth baked in): who builds it (a K-builder, ~1
  h) and where (`sets/parts/jd-room.mjs` proposed). [K5 builder, it owns hearth + door]
- D4 S6 stool option is a bank change (K4/K5). [K5 adds `stool` to the bank's storm pipeline]
- D5 shot 20: STORY's "in the back of the shot Mother lifts the bucket" cannot share a frame with the girl against the door (the
  door and the hearth are on opposite walls: any camera seeing her face has the hearth behind it). [the bucket lift is its own
  framing, 21A, BEFORE the girl opens her eyes (21B): the viewer still sees it first]
- D6 the window is ~1 m from the pillow in plan (S wall x 190-250, pillow x 325): Mother's hand "toward the glass" (13) and the
  girl's reach to the shutter (14) are SCREEN-space targets in JD-WINDOW (2D stock figures), checked on the strip, never 3D. [accept]
- D7 moving limbs at high k: the Kuchisake / Silbón rule (pop gates fail at k ~140) is applied: girl k <= 130, Mother k <= 140 for
  any moving-limb clip; closes above that are still poses (head, eyes, breath, talk, tremble). Shots that need a reach at a close
  are split (17, 27, 28). [accept]
