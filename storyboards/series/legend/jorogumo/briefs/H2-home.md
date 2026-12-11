TASK H2: the HOME additions for act 3 (shots 18-39) on the reused Kuchisake home: two new views from above and below with
ceiling boards, the views the shot spec needs, three futons, the low dinner table set, and the plan anchors for every person.
stage: design
WHY: act 3 is three nights in one small Japanese home (1970s): dinner under the pendant lamp (18-21), three futons in moon-
light (22-27), the lady on the ceiling (28: from the girl's pillow straight up), the drag to the dark corner by the door
(30-31), and the last shot from the ceiling corner down at the lamp pool (39). The set exists (set bank `kuchisake-home`,
legend-kuchi-home.mjs): you ADD, never repaint it and never change a Kuchisake file (its parity hash must stay the same).
DESIGN: design/DESIGN-SETS.md sections 1, 3 (futons, table set), 4 (MOODS: lamp gold relief, calm moon night, threat; lamp
  out -> 0.4 s near black -> moon blue; relit; last shot swings and goes out); STORY.md shots 18-39. Rules: briefs/COMMON.md.
TARGET: key-I10 (design/ref/key-I10.small.jpg) = view H-UP: from the girl's pillow straight up: ceiling boards (planks) fill
  the frame, the pendant lamp low-centre (bulb ~y 1300-1450, its cord rising to the top edge), the girl's face/fringe at the
  bottom edge (the board draws her), the creature spreads across the ceiling (F2 draws it: leave the boards readable, the
  lamp cord at least 1.2 hh from the ceiling centre point you export). key-I13 (key-I13.small.jpg) for H-HIGH's feel: the
  tatami lamp pool, kneeling father with the girl at its centre, grandma at the lamp by the tansu.
READ: briefs/COMMON.md; design/DESIGN-SETS.md; STORY.md shots 18-39; tools/svg2d/lib/legend-kuchi-home.mjs lines 1-60 (the
  USAGE header: home(c, t, o), PLACE, anchors, layer order) and more only as grep -n + <= 60-line slices;
  tools/svg2d/lib/legend-kuchi-world.mjs lines 40-110 (camera, V, VIEWS); tools/svg2d/lib/folklore/sets/bank/kuchisake.mjs
  lines 1-40 (people() projection); tools/svg2d/lib/folklore/light.mjs lines 1-40 (floorPool).
WRITE FIRST: your first own file within ~10 tool calls.
PLAN (director, decided; KH.PLACE cm: tatami floor h 35, door wall y 4400, pendant (7600, 4650, h 262), bulb h 213):
  - Night futons side by side, HEADS SOUTH, feet toward the door: father x 7470, girl x 7600, grandma x 7730; each 100 x 200
    cm, foot end y 4700, head (pillow) y 4880; mattress 8 cm, pillow 40 x 25. Quilts are drawn by the stock move futonLie
    (another builder): you draw mattress + pillow, and an empty folded quilt when o.quilts says a futon is empty.
  - Dinner (night 1): low table 90 x 60 x 33 cm at (7600, 4760) on the tatami; rice bowls, a teapot, cups, chopsticks
    (no writing on anything); kneel spots: father W (7515, 4760) facing E, grandma E (7685, 4760) facing W, girl S (7600, 4840)
    facing N; the red sandal spot on the genkan step edge (7520, 4585, h 35) (props builder draws the sandal).
  - The dark corner by the door: NE (7770, 4610) on the tatami next to the genkan: the darkest place at night 3 (o.corner
    0..1 adds a black wedge that swallows what goes in: the board clips the girl's legs at its edge: export its polygon).
  - Father's wall-sit spot (night 2): back against the W wall (7330, 4790), legs toward E.
  - Ceiling: plank boards over the whole room (the Kuchisake ceiling has none in its views: add them for H-UP / H-HIGH only,
    as an option o.boards, default off so old views hash the same). Export ceilingFace = the point above the girl's pillow
    (7600, 4860, h 262) and ceilingCorner (7330, 4420, h 255).
OWN (create only these):
  - tools/svg2d/lib/legend-joro-home.mjs: VIEWS (new view objects through KW.camera: H-UP, H-HIGH, H-TABLE (dinner, the door
    gap in the background), H-FUTONS (low across the three futons toward the door), H-CORNER (low toward the dark corner),
    H-FATHER (his futon / wall close), H-GENKAN (the step with the sandal + door gap, close)), each with people spots;
    joroHome(viewOrName, t, o) = KH.home(...) + boards + futons + table set, same layer contract as KH.home ({ back, paper,
    mid, front, light, at, cam, k }); o: futons 0|1, quilts { F, K, G: "on" | "empty" | "none" }, table 0|1, boards, corner,
    pendant, swing (shot 39: amplitude cm, the cord's pivot stays), plus every KH.home key passed through; anchors(view) ->
    every PLAN spot above in screen px with k; works with KH's existing views too (H-DOOR, H-WIDE, H-GAP, H-SHADOW, H-GIRL, H-GRAN).
  - tools/svg2d/lib/legend-joro-home-proof.mjs and storyboards/series/legend/jorogumo/proof/home-views.mjs (every view at
    warm (night 1), moon blue (night 2), lamp out, with grey stock ghosts at the spots: kneeling at the table, lying on the
    futons, standing).
CONTRACT: usage header at the top (every export, options with defaults, anchors and their plan points, layer order).
MACHINE: shared; keep renders small.
DONE WHEN:
- sheets home-views.jpg (one tile per view x 3 light states, ghosts at spots) next to key-I10 / key-I13 once; fixed what reads
  wrong. The parity guard still passes: node tools/svg2d/lib/folklore/proof/parity.mjs (kuchisake unchanged).
- printed view table: view, camera, people spots, every anchor in px; check the H-UP lamp cord vs ceilingFace distance in hh.
OUT OF SCOPE: people and their quilts (stock moves), the creature, the thread, the sandal/axe (props), the falls, sound.
REPORT: as COMMON.md + the view table.
