# El Silbón: slices, board core, danger beats, director decisions (spec helper, 11 Dec 2026)

Specs: SHOT-SPEC-P1.md (rules for every shot, lines 1-103, + shots 1-10), SHOT-SPEC-P2.md (11-20; the bone moves lines 9-14), SHOT-SPEC-P3.md
(21-30 + Departures). Times: timing.json (1x board clock; END 85.10 = **78.8 s posted** at 1.08x; 18 lines from out/legend-silbon/vo, no lead
trims; `voEnd` per take). Each slice file exports `shots = [{ shot: n, draw: (t, x) => svg }]` (the Kuchisake contract: draw returns the whole
frame body: set, people, creature, LK.grade / vignette / grain; the board adds root, LK.defs() and captions). Import paths
`../../../../tools/svg2d/lib/...`. One owner per file; a slice never imports another slice and never changes a lib.

## Slices (7; build p1a first: it proves frame 0, the talk driver and the caption check; then the other 6 in ONE wave)

| slice | shots | 1x | sets / libs it reads (besides SW world, LK look, the stock: presets, actions, stock, hold, turn, feet, light) | lib headers on its READ list (<= 3) |
|---|---|---|---|---|
| p1a | 1-4 | 0.00-8.75 | SP porch; S cast/silbon (eaveBend, rise, stand); stock hammock (porch chinchorro), earCup (grandma, 3) | cast/silbon.mjs, legend-silbon-porch.mjs, stock/hammock.mjs |
| p1b | 5-7 | 8.75-15.10 | SP porch (5); RM room + crack (6-7); PR props (bar, aji, candle, plate); S (stand, swipe, crackFingers) | cast/silbon.mjs, legend-silbon-room.mjs, legend-silbon-props.mjs |
| p1c | 8-10 | 15.10-28.90 | RM room + C-CRACK (8); PR (aji, candle); S (farWalk); stock hammock (9-10), hideFace, reachTo | legend-silbon-room.mjs, stock/hammock.mjs, stock/hold.mjs |
| p2a | 11-15 | 28.90-40.10 | RM room; S (gapArm, gapRest, untie, sack); stock hammock, earCup (12); PR (candle) | cast/silbon.mjs, legend-silbon-room.mjs, stock/hammock.mjs |
| p2b | 16-20 | 40.10-57.20 | RM room; S (layBone, gapRest, sweep); PR (boneRow, rowSlot, candle); stock hammock, kneel, earCup (17) | cast/silbon.mjs, legend-silbon-props.mjs, legend-silbon-room.mjs |
| p3a | 21-25 | 57.20-70.10 | RM room; S (layBone, hover, holdOver, gapRest); PR (plate, candle stub, boneRow); stock crawl, kneel, reachTo + holdProp, hammockLie | cast/silbon.mjs, legend-silbon-props.mjs, stock/hold.mjs |
| p3b | 26-30 | 70.10-85.10 | RM room; S (setGently, gapRest, gapBend); PR (plate, boneRow); stock crawl frame, kneel, hammockLie | cast/silbon.mjs, legend-silbon-props.mjs, stock/hammock.mjs |

The stock ACTIONS.md table (44 lines) is on every brief's READ list as part of the rules (it is the action contract), not counted as a header.
Silbón moves are coded by Fable (cast/silbon.mjs): a slice calls them, never edits them; a move that fails in a shot = BLOCKED with the call +
numbers (the director routes it to Fable's fix pass).

## Board core (B0; board.mjs; copy storyboards/series/legend/kuchisake/board.mjs (90 lines) and change only this)
- DIR `storyboards/series/legend/silbon`; VO = `out/legend-silbon/vo` if it exists, else `/mnt/project-files/videos/folklore-legend/silbon/vo`;
  LK = legend-silbon-look.mjs; farm name `legend-silbon`. SLICES = ["p1a","p1b","p1c","p2a","p2b","p3a","p3b"]; PARTOF(n) = n <= 10 ? 1 :
  n <= 20 ? 2 : 3; env `SILBON_PART=1|2|3` limits TIMELINE. A missing slice renders its shots black with the shot number.
- Mouths: ONE driver from base v2: `const TK = makeTalk({ lines: LINE (id -> { at, who }), vo: VO, loud: ["L05", "L06", "L18"], trim: {} })`
  (folklore/talk.mjs). The kit `x.talk(id, t) = (t - LINE[id].at <= timing.voEnd[id] + 0.03) ? TK.talkAt(id, t) : 0` (closes the mouth where the
  voice ends: L04 / L16 words.json run past it), `x.mouth(who, t)` the same over a speaker's lines, `x.word(id, i)` / `x.wordEnd(id, i)` = TK.word /
  TK.wordEnd. The kit x = { u, t0, t1, shot, T, face(x, y, r), talk, mouth, word, wordEnd, LINE, TIM (timing.json, for cues and bones) }.
- Captions: Kuchisake OPT (upper third, band y 200-640, y 420, reveal), text from lines.json (never words.json: it says "Silbun", "Maisha");
  KEY = /never|whistl|night|far|behind|silb|chili|loud|bones|last|wakes|quieter|father|hundred|two hundred|five|six|hear|over|thing/i,
  keyColor "#ffc04a"; never over a cut after the line ends (holdEnd); no caption at t >= 84.25.
- The end: from timing.json `cues.black` (84.25) a full black frame (no set, no captions) to END 85.10.
- timing.json `cues` = the sound list for the mix builder (whistle entries with their LEVEL, CLACKs, THUD, slam, bar, aji, creak, candle out,
  scrape, tiny clack, silence, black). Music 0.00 to END (arpa llanera, cuatro, soft maracas, low strings; never hum), levelled once.

## Danger beats (rule 3; posted s = 1x / 1.08; longest gap ~5.6 s)
0.0 I1 the giant bent over her, fingers on the rope (1) · 1.9 his faint answer on his lips (2) · 3.4 the brim lowers over her shoulder (3) ·
6.2 I2 the rise on the moon (4) · 8.7 the swipe (5) · 10.0 slam (6) · 11.6 I3 fingers in the crack (7) · 14.0 the loud whistle / the far
figure (8) · 19.9 the rule: "never wakes up" (10) · 27.4 the thatch bulges (11) · 29.3 the whistle dies (12) · 30.9 I4 the sag (13) · 33.3
I5 THUD + arm + glints (14) · 35.4 untie (15) · 37.6 the first CLACK (16) · 41.3 I6 "I can't hear them" (17) · 43.7 the count (18) · 47.3
candle out (19) · 49.2 101 (20) · 53.4 one clack in the dark (21) · 55.3 faint whistle, 57.4 I7 the hover (22) · 59.3 the plate set (23) ·
60.8 205 at her face (24) · 62.5 I8 the held bone (25) · 65.0-67.8 setGently (26) · 68.4 206 (27) · 70.4 the whistle again (28) · 75.6 I9
the bend over grandma (30).

## Left-overs (owners, see SHOT-SPEC-P1.md "Known left-overs")
L1 crawl transitions: staging 21-30 · L2 eave clearance: staging 1-3 (head point h 125) · L3 P-LOW: staging 4 + FABLE 13 view · L4 posts
before the bay: FABLE 8 lib fix (ropes); CHECK in 11, 13, 14, 22, 28-30 · L5 206 bones: FABLE 6 lib fix + counts staged on the newest bones ·
L6 child earCup: only grandma cups her ear · L7 FABLE staging items 1, 2, 9, 10, 12, 14 placed in shots 1, 4, 5, 14, 22, 30.
Named on Jonny's card if still visible after the fix pass: any crawl frame the gates flag; the cut-jumps of Departures 2, 5, 7.

## Director decisions open (defaults in brackets; the slices are written to the defaults)
- D1 the count: bones 1-3 fall in 16-17 (under L12 / L13: STORY's CLACK and "clack, clack"), so the girl's "one, two, three" (18) lands on
  bones 4-6; 101 / 102 / 205 / 206 are the true numbers (the row leaves frame west from n 30: nobody can count it). [accept]
  Alternative: drop the clacks of 16-17 to sound only with no new bones (STORY's sound column keeps them, the row then shows 1-3 in 18).
- D2 length 78.8 s posted (aim ~80): [accept, no padding].
- D3 if a FABLE-changed view (H-ROW / H-PLATE / H-LAST / H-GRAN / P-LOW / C-CRACK) still puts a rope, cloth or post across the bay or cuts a
  subject off frame, the builder reports the px and the director answers with an `over` (the spec gives none on those numbers on purpose).
- D4 shot 4: if the creature has no proven head turn at the end of `rise` (FABLE 9), he stays a faceless black shape and the first glints are
  in shot 14 (shot 5 keeps his head at the frame top in brim shadow: a face there would sit in the caption band). [fallback as written]
