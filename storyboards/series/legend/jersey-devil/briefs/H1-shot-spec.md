TASK H1: write the Jersey Devil shot spec for the whole film: timing.json, SLICES.md and SHOT-SPEC-P1/P2/P3.md.
WHY: Sonnet slice builders make no creative choices: every camera, timing, staging, acting and contact must be in your spec.
DESIGN: storyboards/series/legend/jersey-devil/STORY.md (LOCKED v2, 29 shots), lines.json, design/DESIGN.md (Fable: the Devil, his moves per
  shot with frames, the people, contacts, glitch stops, fallbacks), design/DESIGN-SETS.md (Opus: one set, light timeline, 11 views, staging
  marks, shared pieces, overrides). Voices are read: out/legend-jersey-devil/vo/L01..L17.wav + .words.json (1x times; posted = 1x / 1.08).
  Keys (look targets): design/ref/key-I1/I2/I5/I10.small.jpg (I10 is landscape: use it for staging only; shot 29 is a vertical close).
FORMAT: copy the structure of storyboards/series/legend/silbon/timing.json, SLICES.md, SHOT-SPEC-P1.md (read them; same contract: slices
  export `shots = [{ shot: n, draw: (t, x) => svg }]`, the board adds root/defs/captions; board core section for the B0 builder copied from
  Silbón's board.mjs). docs/templates/SHOT-SPEC.md for the columns. docs/series/folklore-paper.md sections 5 and 7 (board rules) by grep.
LIB HEADERS (names to use; read only the usage headers, first ~60 lines): tools/svg2d/lib/folklore/sets/bank/rawhead.mjs (views JD-*:
  being added now by K4, names as in DESIGN-SETS section 2), sets/parts/hearth.mjs + sets/parts/door.mjs + props/jersey-devil.mjs (DONE),
  cast/jersey-devil.mjs (Fable, in progress: use the move names of DESIGN.md section 2), stock/README.md + ACTIONS.md (K2/K3 add presets
  girl-linen, mother-mobcap and actions holdBoth, rockBundle, handToMouth, fallBack, headInBed arm, openArms, lapHold: use those names).
RULES you apply (folklore paper + Jonny): first 10 s no framing held over 2.4 s, frame 0 moving by 0.4 s; danger every ~10 s; music from 0.0;
  every line on screen has its speaker's mouth driven (talk) or is off-screen narrator; no lettering in the picture; captions upper band;
  limbs never weird: prefer staging that avoids risky contacts (DESIGN.md fallbacks named per shot); walkTo needs >= 3.6 s (shot 17 is a CUT);
  the farm END must land on a whole frame (DUR snapped down to 1/30 s); a full black frame at the end on the scream cut; total ~80-88 s posted,
  keep it if shorter (do not pad). Every shot names: view + camera move, start/end times (1x), the set state per shared piece (hearth state,
  door bar/shoe, shutter/slat/storm/flash), each person's preset, action(s) with times and targets, the Devil's move with its frame keys and
  TARGET points, contacts, light (threat, fire level), the sound cues (cues.sfx / cues.music in timing.json), the shared helper calls, and
  the risks + fallback.
SLICES: 2-4 shots each, ~8 slices, grouped so a slice uses at most 2 views; first slice = shots 1-2 (frame 0, the shadow, talk + captions).
  A "Shared pieces" section lists every helper 2+ slices use (the 5 in DESIGN-SETS section 3 + stock people per view + the Devil moves)
  so the director proves them on proof/shared.mjs BEFORE slices are built: name for each its range (states, views, k sizes).
OWN: storyboards/series/legend/jersey-devil/timing.json, SLICES.md, SHOT-SPEC-P1.md, SHOT-SPEC-P2.md, SHOT-SPEC-P3.md (~300 lines a write).
  Never code, never HANDOFF.md. COMMIT: git add <own>; git commit -m "H1 shot spec" -- <own>; never push (shared checkout).
REPORT: <= 150 words: posted length, slices table summary, the riskiest 3 shots and their fallback, open questions for the director.
