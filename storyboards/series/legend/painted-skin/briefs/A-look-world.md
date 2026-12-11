TASK A (set builder A): the Painted Skin look module and world/camera module.
WHY: one look lib the Lechuza way (palette as data, mood(threat) first in every frame, Lechuza grade) and one plan with
named cameras, so every set, prop and shot builder takes its colours and views from here and nothing is placed by eye.
DESIGN: storyboards/series/legend/painted-skin/design/DESIGN-SETS.md (whole, 80 lines): sections 2 (sets), 4 (light +
  colour, MOODS), and STORY.md's shot table for which views the 44 shots need (storyboards/series/legend/painted-skin/STORY.md).
READ: DESIGN-SETS.md; STORY.md shot table only; the last video's two files as the working example:
  tools/svg2d/lib/legend-kuchi-look.mjs (96 lines) and tools/svg2d/lib/legend-kuchi-world.mjs (209 lines);
  tools/svg2d/lib/folklore/light.mjs usage header (base v2: floorPool, bodyLight, air, faceBoxes). Nothing else.
WRITE FIRST: your first own file within ~10 tool calls.
OWN: tools/svg2d/lib/legend-pskin-look.mjs, tools/svg2d/lib/legend-pskin-world.mjs,
  storyboards/series/legend/painted-skin/design/anchors-world.json. Never HANDOFF.md.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip A" -- <own>; never push.
CONTRACT:
  - look: same exports as legend-kuchi-look.mjs (mood(th), STATE, defs(), grade(), vignette(), grain(), the painterly
    marks, resetIds/uid with prefix "ps"), palette = DESIGN-SETS section 4 with explicit [relief, calm, threat] stops
    (+ a dawn grey-rose for shot 41 and the grey-before-dawn market 34-38), constant E colours (candle, lamp, lampPool,
    lantern, lanternPool, moon, doorGlow, demonGreen, demonRim, shadowPaper, shadowGround). SHOT_TH = threat per shot 1..44
    from STORY.md's T column (T5 -> .9, T4 -> .6, T3 -> .3, T2 -> -.3). Night mean luminance 22 %+ (25-40 % in shots 1-6).
  - world: PLAN in cm for S1 study + courtyard + moon gate, S2 lane + stall + rubbish heap + temple door, S3 bedroom
    (door, bed, screen, dressing table, lamp), camera(v) (copy from kuchi-world), VIEWS: one named view per shot need
    (e.g. s1-hole, s1-inside-med, s1-close, s1-from-inside, s1-courtyard-wide, s2-lane-track, s2-stall, s2-heap-dawn,
    s2-temple, s3-door-out, s3-bed-to-door, s3-screen, s3-bed-close, s3-dressing-back, s3-mirror, ...) with C/yaw/pitch/F/
    cx/cy, PUSH for the pushes STORY.md names (shot 1 slow push into the hole), viewAt(t, beats), ANCHORS (feet spots,
    table, hole, door, hook, bed head, screen, mirror, stall, heap, temple door), anchor(view, name), viewTable(),
    lightTimeline (lamp on/off/relight: shots 12 low, 19 out, 21 relit, 42 black -> candle, 44 candle out), MOON + moonAt.
    A usage header at the top of each file like kuchi's: every export, units (cm, x east, y south, h up).
MACHINE: no renders needed; node scripts only.
DONE WHEN:
- node -e import both files: viewTable() written into anchors-world.json; every view lists the shots that use it.
- mood(-1/0/.3/.9/1) returns every key; no hex colours outside the palette data. grep Math.random / Date: none.
OUT OF SCOPE: drawing any set, prop or person; shot timing (the shot spec gives times later).
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.
