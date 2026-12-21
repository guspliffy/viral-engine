TASK K4: the El Silbón look table and world: legend-silbon-look.mjs + legend-silbon-world.mjs (plan, moon, camera, views,
light timeline, moon line), with the S2 room re-placed for the director's REACH override.
WHY: every set, prop and shot builder of this video imports these two files: one plan in cm, one camera, one mood table, so
porch, room and crack agree and his long arm can really reach what he touches. Lechuza look (painted, warm doorway / candle
against moon blue), whole frame sharp, no lettering, no radial glow, never crime code.
DESIGN: storyboards/series/legend/silbon/design/DESIGN-SETS.md sections 0, 2, 3 AND "Director overrides" at the end (they win).
READ: DESIGN-SETS.md (whole); tools/svg2d/lib/legend-kuchi-look.mjs (96 lines: the newest look table, copy its shape);
  tools/svg2d/lib/legend-kuchi-world.mjs lines 1-60 (newest world header shape); tools/svg2d/lib/legend-kishi-world.mjs lines
  1-30 + 93-190 (camera(), moonDir/moonAt, viewAt: copy, do not import video code you would have to change).
  More only as grep -n + <= 60-line slices. design/ref/key-I5.small.jpg and key-I9.small.jpg for the room's feel.
WRITE FIRST: your first own file within ~10 tool calls.
S2 LAYOUT (director, decided; units cm, x east, y south, h up; hh 25.5 cm; replaces DESIGN-SETS 1 "S2 inside" positions):
  - Back (N) wall inner face y -451, wall top (solera) h 158 (6.2 hh). Gap between wall top and thatch underside h 158..184
    (1.0 hh) along the back wall; ENTRY BAY x -10..80 (3.5 hh wide), one rafter there broken and hanging. He leans in over
    the wall top at the bay; his shoulder sits about (35, -440, h 175) when he reaches down.
  - REACH: everything he touches lies within 71 cm (2.8 hh) horizontally of the floor point under that shoulder (35, -440):
    the sack lands at (35, -405). Bone ROW = 3 short parallel lines along the back wall, y -425, -405, -385, x -30..100
    (bones laid across the line 4 cm apart: ~32 a line in shot, the count is never all on screen). Tin plate at (88, -372)
    (end of the front line), the last bone set past it at (104, -378). Export these as ANCHORS (cm) + a function to get the
    screen point of any anchor in any view.
  - Table with the candle against the back wall at the E end of the bay: top x 110..170, y -451..-411, h 72; candle on its tin
    plate at (128, -430) (his sweep passes 0.3 hh from the flame).
  - Hammocks PARALLEL to the back wall, end to end, close to it: grandma's hooks (-290, -345, h 165) and (-25, -345, h 165) on
    the W wall and a horcón post at x -25; the girl's hooks (40, -330, h 160) on a second post at x 40 and (290, -330, h 160) on
    the E wall. Low points h 50. Heads at the inner ends (grandma's head end x ~-60, the girl's x ~75), so their hands meet
    across the posts (shot 10) and grandma's shoulder is under the bay for the last shot (his fingertips reach her).
  - Door (S wall x -45..45, h 170, bar brackets h 95, ají on the inner lintel h 175), crack on the E jamb (x 50, h 70-165),
    tinaja SW, saint print E wall, hat/cuatro W wall: as DESIGN-SETS 1.
  - Re-frame every S2 view (H-DOOR, H-CRACK, C-CRACK, H-TABLE, H-HAMS, H-WIDE, H-ROW, H-PLATE, H-LAST, H-GRAN, H-FACE) for this
    layout so each still shows what DESIGN-SETS 3 says it shows; log the measured screen points like the "*" lines there.
OWN (create only these):
  - tools/svg2d/lib/legend-silbon-look.mjs: makeLook table with the MOODS rows of DESIGN-SETS 2 (relief / calm / threat columns,
    lerped by threat), the constant e-colours, LK.mood(threat), grade + vignette like Kuchisake.
  - tools/svg2d/lib/legend-silbon-world.mjs: PLAN (porch S1 as DESIGN-SETS 0-1; room S2 as above), ANCHORS, MOON {az -60, el 38},
    camera() + moonDir/moonAt copies, VIEWS (all of DESIGN-SETS 3 with the S2 re-frames), viewAt(name, o), STATE {PORCH .8, ROOM
    .4, CRACK .9, BLUE 1}, lightTimeline(shot, t) (doorGlow, candle + flicker + the shot-19 bend/die/smoke, moon line .45 -> 1,
    thatch sag 0 -> 12 -> 25 cm), moonLine(view) (the gap bays projected to the floor along moonDir as a polygon list), and
    reach(view, anchor) -> screen px.
  - tools/svg2d/lib/legend-silbon-world-proof.mjs: a board that draws, per view, a plain grey-box blockout of the plan (walls,
    gap, door, table, hammock curves, posts, row, plate, a 12-hh stick figure at his gap pose, a 5-hh child and a 6.5-hh elder
    at their spots) with anchor dots, so the set builders and Fable can see the layout works.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K4 silbon" -- <own>; never push.
  Other builders commit in the same checkout at the same time: always commit with "-- <own paths>", never git add -A.
CONTRACT: a usage header at the top of each file (every export, units, origin, options with defaults). Deterministic.
MACHINE: shared; keep renders small.
DONE WHEN:
- blockout sheet JPG (one tile per view, long edge <= 1600) at /mnt/project-files/videos/folklore-legend/silbon/sheets/world-blockout.jpg
  (network mount: write, then re-read ~10 s later); you looked at it once and fixed views that miss what they should show.
- the reach check prints: every touch anchor (sack, row lines ends, plate, last bone, flame, grandma's shoulder at H-LAST) and
  its horizontal distance from (35, -440) <= 71 cm (grandma's shoulder <= 90 cm: he bends in for it).
OUT OF SCOPE: painting the sets (porch, room, crack builders come after you and import your files), props, people, shots.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 200 words, + the measured view table.
