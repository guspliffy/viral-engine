# S: the beach at night, the last picture before dawn
stage: design
You design AND code these yourself. Read whole: CLIP/briefs/COMMON.md, CLIP/design/DESIGN.md, STORY.md table (shots 27-35), LIB/folklore/elements/README.md. Look at ref/key-I7.jpg, key-I7-hole.jpg, key-I6.jpg (the lantern string). LIB/legend-sk-sea.mjs header = the shape of such a file (the Selkie's bay: never its look).
WHY: "Papa, come! We're home!" is the warmest second of the film and it stops in the middle. And the last picture must stay in the viewer's head: grey, calm, endless.
OWN: LIB/legend-fy-shore.mjs, LIB/legend-fy-shore-proof.mjs, and in LIB/legend-fy-plan.mjs the set anchors of SHORE, LISTEN, FIND, HOLD, LAST, HOLE.
FIRST: grey boxes of SHORE, LISTEN, LAST with ovals for the heads at FP's numbers; tune, commit within 15 minutes. Then detail.
BUILD
1. **shore(view, t, o)** -> { back, mid, front, light, at(name) }.
   SHORE (27, 28b, 29), night but warm from the left: strings of blank paper festival lanterns on bamboo poles over the beach, the village's small boats pulled up on logs (nets, floats, an oar, a child's straw hat on a stern), a path of trodden sand, steam from a pot far back, small dark people under the lanterns far away (backs, no faces, two children with a fan), wet sand that mirrors the lanterns; to the right it gets cold and black: surf, sea, fog. Their own boat has run onto the sand, half full of water. `warm` 1..0: at the turn (28) the warm light draws back to the edge of the picture, the sea's cold takes the middle. 28b: `boats(i)` = three close framings of single boats, each somebody's (a small pair of sandals, a mended sail, a painted eye-less bow charm), 0.3 s each.
   LISTEN (30): from the sea: black water flat as a table in front, the beach behind, the two in the middle; the lantern in their boat burns down and goes out (`lamp` 1..0), the festival lights far back are small; after that everything ice blue.
   FIND (31a): wet sand close, foam edge, small shells, a small wave carries a thing in and slides back (u; at.carry gives its place and angle), her toes' place.
   HOLD (33): soft close background: grey sea, fog, one far warm lantern on the left.
   LAST (34, 35): key-I7, but darker: deep blue grey, only a THIN line of light on the horizon, low heavy clouds that move, fog that eats the far rows; sea in calm rows that always moves; wet sand with her footprints and the drag mark of the boat, foam lace, the dead lantern beside her. Leave H's field of hands its place (between your `back` and `mid`): FP.VIEWS.LAST.field. st.push 0..1 = the camera goes past her to the hands (35). `wave` 0..1 = one small wave rolls through, gets to her feet, slides back.
   HOLE background (31b): dawn sky and fog behind Nami's face; for 10b a night one with lantern glow.
2. **closeSea(t, { x, y, u })** (29): the sea closes over a falling man: he sinks, water folds over from both sides, one big wave rolls to the beach, then nothing: flat.
3. **Light**: rimFrom(view), warmAt(view), o.dim.
At least 4 things out of love, named in the report.
DONE WHEN: sheets fy-shore-grey.jpg, fy-shore.jpg (all views with ovals; LAST beside key-I7 and beside its own frame at 360 px), fy-shore-motion.jpg (12 fps: warm draws back, sea closes, lamp out, wave carries, last wave). Mean luminance SHORE 26-36 %, LAST 30-42 %. A view <= 190 KB svg. A usage header: the scene writers use ONLY it. OUT OF SCOPE: people, the dead, hands, the boat at sea, shots.
