TASK K1: code the Jersey Devil once and properly: body, head, wings, tail, goat legs, hands, face states, his wall shadow, the knitted bundle/blanket, and his moves.
jonny-ok: Fable builds the creature ("Fable 5.2 builds (codes) every monster itself, once and properly", Jonny 10 Dec 11:31 Berlin, project rule)
stage: design
You are the creature's designer AND its builder: you may make the drawing choices DESIGN.md leaves open.
WHY: he is the danger of the whole video. On a phone he must read at once as a lean dark winged thing with a long horse
skull head, two banded horns, ember eyes, bat wings, goat legs with cloven hooves and a forked tail. Real danger, never
cute (no round eyes, no smile), Lechuza-level loving detail (mane tufts, chevrons, membrane veins and tears), clean
limbs (Jonny: arms, hands, neck, legs, feet never weird; simple clean hands: 3 claws + a thumb).
DESIGN: storyboards/series/legend/jersey-devil/design/DESIGN.md sections 1, 2, 4, 5 (all his numbers, colours, layer
  order, every-frame life, shadow + bundle, moves per shot with frames, contacts, glitch stops, fallbacks). Director
  overrides at the end of design/DESIGN-SETS.md section 4: ceiling 225 cm = 8.8 hh -> he never stands upright indoors,
  rears to 8.4 hh with horns on the beams; hearth opening 4.3 x 3.9 hh, throat 1.6 hh; window glass 4 panes in 60 x 55 cm.
  Target art (Jonny's look OK 11 Dec 19:04): design/ref/jd-sheet.full.jpg (creature sheet) and key-I1/I2/I5/I10.full.jpg.
  Faults in the art you FIX, not copy: the sheet's row-4 detail hand has no thumb and key-I5's hand on the glass has
  4 claws (he has 3 claws + thumb); key I1 shows the wings already open (the story opens them only on "devil": shot 2);
  the horseshoe on the sheet is not yours.
READ: DESIGN.md (whole); DESIGN-SETS.md section 4; the images above (1600 px); tools/svg2d/lib/folklore/stock/README.md;
  tools/svg2d/lib/folklore/cast/silbon.mjs lines 1-80 (usage header of the last coded creature: copy its header STYLE,
  how it logs limbs/heads for the gates); tools/svg2d/lib/folklore/cast/silbon-proof.mjs lines 1-40 (proof board with a
  TIMELINE); docs/rules/design-guide.md Part B (grep -n "Part B", then <= 60-line slices). More only as grep -n +
  <= 60-line slices (stock.mjs / draw.mjs limb code, limbs.mjs logArm/logHead/logLeg, legcheck.mjs for the goatLeg kind).
WRITE FIRST: your first own file within ~10 tool calls.
OWN (create/change only these):
  - tools/svg2d/lib/folklore/cast/jersey-devil.mjs: him. Views: profile both sides, 3/4 both, front, back-3/4, the
    crouched hearth pose, the bundle (s 0.22, only a hoof), `sil` silhouette. Mouth states shut/scream/cry, eye states
    glare/soft/wet/half/shut/sil, hand poses tuck/spread/tick, wings by fan keys only. Every-frame life from DESIGN 1.
    Moves as functions of time with TARGET points (screen or plan) so shot builders put a muzzle/claw/hoof exactly on a
    set anchor: riseShadow, wingsOpenShadow, hoofKick, burst+scream, wheel+chimneyUp, flueScramble (tail only),
    windowPress, doorLean (hooves + their shadows only), dropIn, stepOut, rearScream, cry, curlInLap, eyeOpen, plus
    stand / crouch / idle. Back + front split (D.back, D.front) so people and set parts go between.
  - his SHADOW projector (shared piece 5): shadow(t, move, { light:[x,y,h], wall, cam }) = the same rig flat #1a1422 at
    80 %, projected from the fire point through the bundle onto a wall plane, sheared 8 deg, hard edge, no eyes; plus
    the floor shadow for slat bands (a flat ground-projected shape the set can mask).
  - the knitted BLANKET (shared piece 4) in every state: bundle (held, hoof kicking), burst-open (one hole + 5 yarn
    loops stays), empty on the floor, held/rocked in a lap, wrapped round his long head (two horn bumps, ears out).
    Export blanket(state, u, { at, k, ... }) with its grip points for holdProp/holdBoth (two grips 0.9 hh apart).
  - tools/svg2d/lib/folklore/cast/jersey-devil-proof.mjs (motion sheets M1-M7) and storyboards/series/legend/jersey-devil/
    proof/devil-*.mjs (proof boards with a TIMELINE so the gates read them; draw each move start to end AND into the
    move that follows it in the story: burst->wheel->chimneyUp, dropIn->stepOut->rearScream->cry->curlInLap->eyeOpen).
  Never README.md (put its line in your report), HANDOFF.md or NOTES.md.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K1 devil" -- <own>; never push. Other
  builders commit in the same checkout at the same time: always commit with "-- <own paths>", never git add -A.
CONTRACT: a usage header at the top of jersey-devil.mjs like silbon.mjs: imports, every option with default, sizes in hh,
  origin (floor point under the hips; the crouch: the hearth floor point; the lap: the lap point), layer split, each move
  as D.move(t, { ...targets }). Sonnet slice builders use ONLY this header, so make it complete. Deterministic (hashes,
  no Math.random, no clock). Goat legs log kind `goatLeg` (stifle forward 0..70, hock back 0..95) so legcheck reads the
  stifle only; arms/hands/head logged through the stock limb code so armcheck / handcheck / facecheck see him.
  If legcheck has no `goatLeg` kind yet, add the smallest change to tools/svg2d/legcheck.mjs that makes it read the
  stifle only for that kind (that file is then yours too; say so in the report).
MACHINE: shared with 4 builders + a voice job: keep renders small (12 fps proofs, one at a time).
DONE WHEN:
- motion sheets M1-M7 (8-12 frames each), a face-state sheet at phone size (eye >= 26 px wide at k 130, scream teeth
  >= 8 px), a hand sheet (3 claws + thumb, all poses), a blanket-states sheet, a shadow sheet (shots 1-2 on a plain wall)
  and a lineup next to the stock girl + woman (his 9.6 hh upright, 8.4 indoors): JPGs, long edge <= 1200, in
  /mnt/project-files/videos/folklore-legend/jersey-devil/sheets/devil-*.jpg (network mount: write, re-read ~10 s later).
- you looked at each sheet once next to jd-sheet + the keys and fixed what read wrong (one pass).
- on each proof board: node tools/svg2d/slicecheck.mjs <board> --lib tools/svg2d/lib/folklore/cast/jersey-devil.mjs
  (or limbgate + armcheck/legcheck --every 0.1 + stock/proof/facecheck.mjs --every 0.1 + headcheck --fps 12) -> 0
  findings, or each one written as "intended: <why>" in your report.
- the 3 risky moves (burst, wheel+chimneyUp, curlInLap): if one cannot pass clean, build its FALLBACK from DESIGN.md
  section 2 and say which one shots must use.
OUT OF SCOPE: the girl, Mother (stock), the room, hearth fire/steam, door, window, horseshoe, shots, sound.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 200 words + the README line.
