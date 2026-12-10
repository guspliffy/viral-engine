TASK K3 (set builder A): the Kuchisake look module and world/camera module.
WHY: one look lib the Lechuza way (palette as data, mood(threat) first in every frame, Lechuza grade) and one plan with
named cameras, so every set, prop and shot builder takes its colours and views from here and nothing is placed by eye.
DESIGN: storyboards/series/legend/kuchisake/design/DESIGN-SETS.md sections 0, 2, 3, 4-A (whole file is 119 lines).
READ: DESIGN-SETS.md (whole); tools/svg2d/lib/folklore/look.mjs (makeLook); tools/svg2d/lib/legend-adze-sets.mjs lines
  62-118 (camera(), copy verbatim); working example of the same two files for the last video:
  tools/svg2d/lib/legend-kishi-look.mjs (127 lines) and tools/svg2d/lib/legend-kishi-world.mjs lines 1-60 (header) + 93-197.
  Nothing else.
WRITE FIRST: your first own file within ~10 tool calls.
OWN: tools/svg2d/lib/legend-kuchi-look.mjs, tools/svg2d/lib/legend-kuchi-world.mjs,
  storyboards/series/legend/kuchisake/design/anchors-world.json. Never HANDOFF.md or NOTES.md.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K3" -- <own>; never push.
CONTRACT:
  - look: same exports as legend-kishi-look.mjs (M, mood(th), threat(), STATE, defs(), grade(), vignette(), grain(),
    ink, lightBlobs, the painterly marks, resetIds/uid with prefix "ku"), palette = the section 2 table with explicit
    [relief, calm, threat] stops (keys exactly as the table names them: sky0 sky1 sky2 roof plaster board block road
    roadLit pole tree red glass pink candy iwall wood tataki paper), the constant E colours (bulb, bulbPool, tube, tubePool,
    pendant, pool, afterglow, window, doorGlow, shadowGround, shadowPaper) as E. STATE = { DUSK .3, LAST .6, BOX .55,
    LANE .7, HOME -.5, BLUE .9 } and SHOT_TH = the per-shot threat of the "Shots" list (1..34).
  - world: PLAN (section 0: road A, bend, lamps L1-L5, phone box, lane B, home), camera(v) (Adze copy), VIEWS (every
    view of section 3 with C/yaw/pitch/F/cx/cy), view(name, over), PUSH (the pushes the Shots list names: 1 F 1750->2000,
    4, 26, 34 F 1300->2300), viewAt(t, beats) + cameraAt like Kishi (beats come from the board later; take
    beats as an argument), ANCHORS (the points section 3 gives px for: her feet, mask, girl face, lamps, box, door, gap...),
    anchor(view, name), viewTable(), lightTimeline per section 2 "Timeline" (levels by shot + u, L1 blink frames exact),
    MOON + moonAt. A usage header at the top of each file like Kishi's: every export, units (cm, x east, y south, h up).
MACHINE: no renders needed; node scripts only.
DONE WHEN:
- node -e import both files: viewTable() printed into anchors-world.json; each section-3 design px reproduced within
  +-10 % or the gap logged in the header as "NOT reproduced" with numbers (as Kishi did).
- mood(-1/0/.3/.9/1) returns every key; no hex colours outside the palette data.
- grep for Math.random / Date: none.
OUT OF SCOPE: drawing any set, prop or person; shot timing (the shot spec gives times later).
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.
