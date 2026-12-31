TASK K5: build the Jersey Devil's set parts once as reusable bank parts: the hearth state machine, the door hardware (bar, horseshoe on its nail, gap line), and 3-4 shelf props.
stage: design
WHY: the fire is the hope of the story (fire in the chimney keeps him out) and the bucket that kills it is the twist;
the horseshoe over the door is the iron. Each is used in many shots, so each is ONE helper, built once.
DESIGN: storyboards/series/legend/jersey-devil/design/DESIGN-SETS.md section 0 (reuse: `legend-glory-sets-house.mjs` barPose()
  + its lintel horseshoe drawing + B1 bucket()), section 1 (light timeline: hearth column), section 3 items 1 and 2, section
  4 (door gap 6 cm, nail at 182 cm, stool). DESIGN.md section 4 (contacts: horseshoe on the nail points UP with 7 nail
  holes, slip drops it 6 cm + tilts 25 deg, swing; both mittens on the two branches 0.35 hh apart; bucket handle; logs).
  The room plan: rawhead-room (hearth breast E wall x 430-480, y 120-300, opening y 150-260 h 100, FIRE_AT [458, 205, 20];
  yard door S wall x 40-120 h 0-180, hinge E, y 400). Look: Lechuza flat shapes, colours from LK.M after LK.mood(threat).
READ: DESIGN-SETS.md; DESIGN.md section 4; tools/svg2d/lib/folklore/props/index.mjs lines 1-63; storyboards/series/legend/
  FINDINGS-legend.md. More only as grep -n + <= 60-line slices (legend-glory-sets-house.mjs barPose + the horseshoe block
  near line 111; legend-glory-sets.mjs bucket; legend-rawhead-sets.mjs cam(), yardDoor(), the hearth/flame code; legend-
  rawhead-look.mjs LK).
WRITE FIRST: your first own file within ~10 tool calls.
OWN: tools/svg2d/lib/folklore/sets/parts/hearth.mjs (NEW): hearth(cam, state, u, { T, seed }) drawn at the rawhead hearth
  through any camera (cam.project([x,y,h]) in plan cm): states `fire` level 0..1, `embers`, `flare` (up the flue),
  `wet` (black + steam column 2 s then wisps), `ashBurst` (grey puff 0.6 s from the opening), plus particles soot snow
  (from the flue mouth), ceiling dust (from given boards), sparks; a light value per state the room grade can use.
  tools/svg2d/lib/folklore/sets/parts/door.mjs (NEW): doorHardware(cam, { bar 0 in .. 1 out / half, bounce, jump, shoe:
  { slip 0..1, swing deg, off: bool }, bow 0..0.06, gapLight 0..1 }) on the rawhead yard door plane: two bar brackets,
  the bar 130 x 7 x 6 cm (reuse barPose's motion), the nail at the lintel centre (80, 400, 182), the horseshoe hanging
  points UP, the 6 cm gap line under the door lit by the fire; returns anchors (bar ends, horseshoe branch grips, nail,
  gap line) in screen px for hands. tools/svg2d/lib/folklore/props/jersey-devil.mjs (NEW shelf entries `jd-horseshoe`
  (hand-held, two grips 0.35 hh apart, points up), `jd-hammer`, `jd-logs` (two split logs, carry + throw), `jd-bucket`
  ONLY if B1's bucket can't be held by both hands + tipped 110 deg) + the import/list lines in props/index.mjs.
  storyboards/series/legend/jersey-devil/proof/parts.mjs (NEW proof board with a TIMELINE). Never README.md.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K5 parts" -- <own>; never push.
  Other builders commit in the same checkout at the same time: always commit with "-- <own paths>", never git add -A.
CONTRACT: usage headers at the top of each new file (every option with default, sizes in cm, origin, the anchors returned).
  K4 (another builder) adds an insert hook to the bank draw: `o.insert = (cam, T) => svg` and `s.cam(view, p)`; until it is
  committed, prove your parts with legend-rawhead-sets.mjs cam() + room() directly. Deterministic (hashes, no Math.random).
MACHINE: shared; keep renders small, one at a time.
DONE WHEN:
- sheet JPG (long edge <= 1200) /mnt/project-files/videos/folklore-legend/jersey-devil/sheets/set-parts.jpg: hearth in every
  state over time from a low hearth view, door bar in/half/out + horseshoe still/slip/swing/off + gap light from a door view,
  the props in a ghost hand (props/sheet.mjs) (network mount: write, re-read ~10 s later); you looked at it once.
- node tools/svg2d/lib/folklore/props/sheet.mjs still draws every prop; node tools/svg2d/lib/folklore/proof/parity.mjs -> all SAME.
OUT OF SCOPE: views, window, storm, shutter (K4), people, creature, the blanket (Fable), shots, sound.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words + the README lines.
