TASK F1: code the painted-skin demon once and properly, plus the skins as cloth and her four new moves.
jonny-ok: "Fable 5.2 builds (codes) every monster itself, once and properly" (Jonny 10 Dec 11:31 Berlin, project rule)
You are the creature's designer AND its builder: you may make the drawing choices DESIGN.md leaves open. Effort: medium.
WHY: she is the danger of the whole video. On a phone she must read at once as a thin green demon with saw teeth and
amber eyes who wears a beautiful girl as a costume. Frame 0 (painting lips on the flat skin), the shake-out, the skin
sliding down over her face (skinWipe) and the old-woman skin sliding off her like a coat are the four scariest beats.
Real danger, never cute, Lechuza-level loving detail (hair strand by strand with chevrons, torn hem, rope belt), clean
limbs (Jonny: arms, hands, neck, legs, feet never weird; mitten hands = thumb + 3 lobes, feet = 3 lobes). No gore ever:
the skins are cloth with a cream silk lining, the heart only a silhouette.
DESIGN: storyboards/series/legend/painted-skin/design/DESIGN.md sections 1, 2, 5, 6 (numbers, colours, states, moves,
  phone sizes, the sheet deviations to fix). Target art: design/ref/painted-skin-sheet.full.jpg (Codex sheet, Jonny's
  look OK 11 Dec 12:49) and design/ref/key-I1.small.jpg, key-I3.try1.small.jpg (the skin's lower edge as a cloth edge),
  key-I10.small.jpg. Key deviations Jonny's OK names: I1 the skin's eyes look closed -> EMPTY holes; I10 the old-woman
  skin has a loose floating head -> one connected slack shape, face on the collapsed hood; I10 she drops OUT of it.
READ: DESIGN.md sections 1, 2, 5, 6; the images above; tools/svg2d/lib/folklore/stock/README.md (incl. the "Base v2"
  part when it is there); tools/svg2d/lib/folklore/stock/woman.mjs (the contract you stretch);
  tools/svg2d/lib/legend-kuchi-creature.mjs lines 1-60 (how the last coded creature sits on the woman's contract: header,
  draw(person, pose, at, st, o), logHead); docs/rules/design-guide.md lines 440-499 (Part B, glitches).
  More only as grep -n + <= 60-line slices (stock.mjs, actions.mjs, ACTIONS.md, draw.mjs, folklimbs, stock/feet.mjs and
  stock/hold.mjs usage headers for the foot lock in allFours and hands riding the skin edge).
WRITE FIRST: your first own file within ~10 tool calls.
OWN (create/change only these):
  - tools/svg2d/lib/legend-pskin-creature.mjs: the demon (DESIGN 1 numbers on the woman's contract, own person file like
    Kuchisake), face states calm / grin / grind / grunt, hunch 0..1, hair with lag + sway, shift + belt; moves skinWipe
    (two registered figures under one clip edge; the girl figure is passed in as a stock person so the stock builder's
    preset "girl-loops" drops in), allFours (drop, crawl, lunge), smokeBurst (fx: burst + stream into a point), shadow
    (her real pose as one fill for paperShadow; also a girl-shadow helper that takes a stock person), every yaw the shots
    need (front 0, 3/4, profile both sides, back 180).
  - tools/svg2d/lib/folklore/stock/skin.mjs: NEW reusable stock prop skinCloth(person, state, u, o) per DESIGN 2 "Empty"
    (flat / held + shake / slide / pile / roll; eyes = real holes; lining cream; one skin two sides for the old woman ->
    girl lining). It takes ANY stock person (preset), so a later video can empty any stock person.
  - storyboards/series/legend/painted-skin/proof/creature-*.mjs (proof boards with a TIMELINE so the gates read them).
  Never stock/README.md (report your README line for skin.mjs), HANDOFF.md, presets.mjs, layers.mjs.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip F1" -- <own>; never push.
CONTRACT: a usage header at the top of legend-pskin-creature.mjs and skin.mjs like the Kuchisake one: imports, every st
  key with default, sizes in hh, origin (floor point under the pelvis), layer order, and each move as a pose/clip
  function of time (e.g. PS.skinWipe(u, girl), PS.allFours(t), PS.smokeBurst(t, at, to), PS.shadow(pose)). Sonnet slice
  builders will use ONLY these headers, so make them complete. Deterministic (hashes, no Math.random, no clock). Log
  heads (logHead) and arms/legs through the stock limb code so armcheck/legcheck/facecheck see her.
  Until the stock builder's presets exist (parallel), prove the skins with any existing woman / elder preset and say so.
MACHINE: shared checkout, other builders commit their own files in parallel; one heavy render at a time.
DONE WHEN:
- motion sheets (8-12 frames each): skinWipe (shot 3 timing), shake (held), slide-off -> pile (shot 28), allFours,
  smokeBurst + stream, shadow (girl + demon); a face-state sheet at phone size (head >= 330 px wide); a lineup next to the
  stock woman (demon 7.0 vs woman 6.4); JPGs, long edge <= 1200, in
  /mnt/project-files/videos/folklore-legend/painted-skin/sheets/creature-*.jpg (network mount: write, re-read ~10 s later).
- you looked at each sheet once next to the Codex sheet and fixed what read wrong (one pass).
- on each proof board: node tools/svg2d/limbgate.mjs <board> ; node tools/svg2d/armcheck.mjs <board> --every 0.1 ;
  node tools/svg2d/legcheck.mjs <board> --every 0.1 ; node tools/svg2d/lib/folklore/stock/proof/facecheck.mjs <board> --every 0.1
  -> 0 findings, or each one written as "intended: <why>" in your report.
OUT OF SCOPE: Wang, Chen, the Taoist, the madman, stock presets and layers (incl. splitCorner and greenWrist: the stock
  builder makes them), sets, other props, shots, sound.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 200 words + the README line for skin.mjs.
