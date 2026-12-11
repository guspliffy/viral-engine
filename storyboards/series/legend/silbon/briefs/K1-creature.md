TASK K1: code El Silbón (the Whistler) once and properly: body, hat, sack, bones, face states, hands and his moves.
jonny-ok: "Fable 5.2 builds (codes) every monster itself, once and properly" (Jonny 10 Dec 11:31 Berlin, project rule)
You are the creature's designer AND its builder: you may make the drawing choices DESIGN.md leaves open.
WHY: he is the danger of the whole video. On a phone he must read at once as a too-tall, too-thin giant in a frayed llanero
straw hat whose face lives in shadow (two glints, pursed lips), with long three-fingered hands. Real danger, never cute,
Lechuza-level loving detail (straw strand by strand, shirt tatters, sack weave), clean limbs (Jonny: arms, hands, neck,
legs, feet never weird; simple clean hands). The scariest beats: frame 0 bent under the eave behind the girl, the rise
against the moon, the fingers in the door crack, the arm from the roof gap, the hand holding the last bone, the last bend.
DESIGN: storyboards/series/legend/silbon/design/DESIGN.md section 1 (his numbers, colours, layers, face states, hands,
  phone sizes) and section 3 (his moves, the table column "Silbón" and the list under it). Director overrides at the end of
  design/DESIGN-SETS.md: REACH 2.8 hh from the floor point under his shoulder; wall top 6.2 hh, gap 1.0 x 3.5 hh.
  Target art: design/ref/silbon-sheet.full.jpg (Codex sheet, Jonny's look OK 11 Dec 12:55) and design/ref/key-I1/I2/I5/I9.small.jpg.
  Known faults in the art that you FIX, not copy (Jonny's OK names them): the sheet's row-4 open hand and gap hand show 4
  fingers (he has 3 + thumb: take hands from the 3/4 view, the bone hand and the keys); his chin leaks out of the shadow in
  the gap pose (keep it in shadow except in `stare`); I2 reads as standing ON the roof (he rises from BEHIND the eave);
  I1's fingers hover instead of sliding down the rope (they slide). No drawn whistle marks (sound only, `whistle` lips show it).
  No skull among the bones.
READ: DESIGN.md (whole); the images above; tools/svg2d/lib/folklore/stock/README.md; tools/svg2d/lib/folklore/cast/hand-of-glory.mjs
  lines 1-40 (header style of a coded creature) ; tools/svg2d/lib/legend-kuchi-creature.mjs lines 1-60 (how the last creature
  sat on the stock limb code: logHead, arm/leg logs, every st key); tools/svg2d/lib/folklore/stock/man.mjs (the limb rules he
  stretches; grep -n + <= 80-line slices); docs/rules/design-guide.md lines 440-499 (Part B, glitches).
  More only as grep -n + <= 60-line slices (stock.mjs, draw.mjs, folklimbs, hold.mjs header for reach targets).
WRITE FIRST: your first own file within ~10 tool calls.
OWN (create/change only these):
  - tools/svg2d/lib/folklore/cast/silbon.mjs: him (body on the stock man's limb rules stretched to his numbers, head `long`,
    hat, shirt, trousers, sack, bones painter `bone(kind, x, y, rot, k)` + `boneKinds`, tin-plate painter is NOT yours),
    face states shadow/whistle/stare/count/gapFace (+ blink), finger poses hang/creep/pinch/grip/hover, and the moves
    eaveBend, rise, swipe, crackFingers, recoil, farWalk, gapArm, untie, layBone, sweep, hover, holdOver, setGently, gapBend,
    plus stand + idle (breath, straw lag 3 f, sack rattle). Views he needs: 3/4 (both sides), profile (both), front, back
    (shot 4 from low behind-side), far silhouette. A reach move takes a TARGET point (screen or world, like hold.mjs reachTo)
    so the shot builder puts a fingertip or a bone exactly on a set anchor (rope, crack, bone row slot, plate, flame).
  - tools/svg2d/lib/folklore/cast/silbon-proof.mjs and storyboards/series/legend/silbon/proof/creature-*.mjs (proof boards with
    a TIMELINE so the gates can read them).
  Never README.md (report its line), HANDOFF.md or NOTES.md.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K1 silbon" -- <own>; never push.
  Other builders commit in the same checkout at the same time: always commit with "-- <own paths>", never git add -A.
CONTRACT: a usage header at the top of silbon.mjs like hand-of-glory.mjs: imports, every option with default, sizes in hh,
  origin (floor point under the pelvis, and for gap moves the gap anchor point), which layer goes where (back/front split so a
  wall top or a hammock can sit between his parts), and each move as a function of time the shot builders call (e.g.
  S.eaveBend(t, { ropeAt }), S.layBone(t, i, { from, to })). Sonnet slice builders use ONLY this header, so make it complete.
  Deterministic (hashes, no Math.random, no clock). Logs his head (logHead) and arms/legs/hands through the stock limb code
  so armcheck / legcheck / facecheck see him.
MACHINE: yours for proof renders and gates (one heavy render at a time; other builders render too: keep renders small).
DONE WHEN:
- motion sheet per move (8-12 frames each) + a face-state sheet at phone size (glints >= 16 px, lip ring >= 30 px) + a hand
  sheet (all finger poses, 3 fingers + thumb) + a lineup next to the stock child (his H = 2.4 x the girl) and the stock elder:
  JPGs, long edge <= 1200, in /mnt/project-files/videos/folklore-legend/silbon/sheets/creature-*.jpg (network mount: write,
  then re-read ~10 s later).
- you looked at each sheet once next to the Codex sheet and fixed what read wrong (one pass).
- on each proof board: node tools/svg2d/limbgate.mjs <board> ; node tools/svg2d/armcheck.mjs <board> --every 0.1 ;
  node tools/svg2d/legcheck.mjs <board> --every 0.1 ; node tools/svg2d/lib/folklore/stock/proof/facecheck.mjs <board> --every 0.1
  -> 0 findings, or each one written as "intended: <why>" in your report.
OUT OF SCOPE: the girl, the grandmother, the hammock, sets, the tin plate, candle, ají, shots, sound.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 200 words + the README line for silbon.mjs.
