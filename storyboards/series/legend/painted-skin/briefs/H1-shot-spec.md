TASK H1 (Opus helper): the Painted Skin shot spec, timing and slice plan, ready for Sonnet slice builders.
WHY: slice builders make no creative choice; every camera, staging, timing, acting and light decision for the 44 shots
comes from this spec. The last four videos went over budget because specs left gaps that came back as fix rounds:
name every contact (hand on prop, feet on floor, head in the hole), every base v2 move and every left-over.
DESIGN (locked by Jonny 11 Dec 12:49): storyboards/series/legend/painted-skin/STORY.md (44 shots, picture, sound, T),
  lines.json (20 lines), design/DESIGN.md section 4 (moves per shot, S/B/N) and section 1-2 (states, phone sizes),
  design/DESIGN-SETS.md, design/anchors-world.json (34 views, built). Voices: out/legend-painted-skin/vo/Lxx.wav +
  Lxx.words.json (measure every wav with ffprobe; durations at 1x).
READ: docs/templates/SHOT-SPEC.md, docs/templates/BRIEF.md, docs/series/folklore-paper.md sections 3, 5, 6, 7;
  the working example storyboards/series/legend/kuchisake/SLICES.md + SHOT-SPEC-P1.md first 80 lines (format and level of
  detail) and storyboards/series/legend/kuchisake/board.mjs (board core to copy) and timing.json (format);
  usage headers only (first ~60 lines) of: tools/svg2d/lib/legend-pskin-look.mjs, legend-pskin-world.mjs,
  tools/svg2d/lib/folklore/talk.mjs, folklore/light.mjs, stock/turn.mjs, stock/hold.mjs, stock/feet.mjs, stock/presets.mjs,
  stock/actions.mjs (+ ACTIONS.md names), stock/skin.mjs, legend-pskin-creature.mjs, legend-pskin-study.mjs,
  legend-pskin-lane.mjs, legend-pskin-bedroom.mjs, legend-pskin-props.mjs. The last six are being built right now by other
  agents: read what is committed; where a header is missing, write the call by the contract in briefs/F1, B, C, D and
  mark it "(contract, check header)".
WRITE: storyboards/series/legend/painted-skin/timing.json, SLICES.md, SHOT-SPEC-P1.md (shots 1-15), SHOT-SPEC-P2.md
  (16-31), SHOT-SPEC-P3.md (32-44), and one brief per slice in briefs/S-<slice>.md (from docs/templates/BRIEF.md, short:
  the shared rules live in SLICES.md, the brief names the shots, files, checks). Plus briefs/B0-board.md (board core +
  captions, copy the Kuchisake board core) and briefs/M1-mix.md (mix: Chinese orchestra from 0.0 per STORY sound column,
  brush SWISH = the legend's sound at 0.3 s and the last shots, the lines at their `at`, copy kuchi-mix.mjs).
  Never HANDOFF.md, never code.
RULES for the spec: posted length ~92-96 s (1x board ~100-104 s, posted = 1x / 1.08); first 10 s: no framing held over
  2.4 s, frame 0 moving by 0.3 s, strong images I1-I4 inside 10 s; danger visible in every shot (T column); every line
  driven through folklore/talk.mjs from its words.json; light pools under people (light.mjs), faces never under a pool
  ring; 3/4 turns via stock/turn.mjs; every prop in a hand via stock/hold.mjs holdProp / reachTo; walks via stock/feet.mjs
  (no gliding); no writing anywhere; heart and smoke never gory; no voice line cut off; captions per the paper.
  Slices of 3-5 shots each, about 10-11 slices for 44 shots (budget: fewer, fuller slices); p1a (shots 1-3) builds first.
  Each shot row: view + push, t0-t1, who (preset / creature) at which anchor with k, action + base move per beat in
  frames, props and their hand, light state, the line and its `at`, the check that proves it (armcheck, facecheck,
  contacts), left-overs from the design and how they are hidden.
COMMIT: git add <your files>; git commit -m "painted-skin: shot spec" -- <your files>; never push. Shared checkout.
DONE WHEN: all files written and committed; timing.json END and posted length printed; each shot has a view that exists in
  anchors-world.json. Report: STATUS / FILES / posted length / open questions for the director (max 5) / LEARNED, <= 150 words.
