TASK K1: code the Kuchisake-onna (the woman) once and properly: body, face states, mask, shears and her five moves.
jonny-ok: "Fable 5.2 builds (codes) every monster itself, once and properly" (Jonny 10 Dec 11:31 Berlin, project rule)
You are the creature's designer AND its builder this time: you may make the drawing choices DESIGN.md leaves open.
WHY: she is the danger of the whole video. On a phone she must read as a beautiful, too-tall woman whose mask hides
something; the unmask, the open shears and the tilt are the three scariest beats. Real danger, never cute, Lechuza-level
loving detail (hair strand by strand, coat folds, gauze weave), clean limbs (Jonny: arms, hands, neck, legs, feet never weird).
DESIGN: storyboards/series/legend/kuchisake/design/DESIGN.md sections 1 and 3 (her numbers, colours, moves, phone sizes).
  Target art: design/ref/kuchisake-sheet.full.jpg (Codex sheet, Jonny's look OK 10 Dec 13:23) and design/ref/key-I1/I4/I6/I9.small.jpg.
  Known in the keys (Jonny's OK names them): I1's bent back reads as one long sleeve, and I6 has 5 fingers: code a REAL hip
  hinge (pelvis tilts, trunk straight, legs straight) and MITTEN hands (one silhouette, clear thumb, 3-4 lobes, no nails).
READ: DESIGN.md (whole); the 5 images above; tools/svg2d/lib/folklore/stock/README.md; tools/svg2d/lib/folklore/stock/woman.mjs
  (190 lines, the body you stretch); tools/svg2d/lib/legend-kishi-creature.mjs lines 1-40 (how a coded creature sits on a
  stock body: header, draw(person, pose, at, st, o), logHead); docs/rules/design-guide.md lines 440-499 (Part B, glitches).
  More only as grep -n + <= 60-line slices (stock.mjs, actions.mjs, ACTIONS.md, draw.mjs, folklimbs).
WRITE FIRST: your first own file within ~10 tool calls.
OWN (create/change only these):
  - tools/svg2d/lib/folklore/stock/tall.mjs: NEW reusable stock body "tall woman" (the woman's contract with her prop
    numbers from DESIGN 1: H 7.8, x1.22 limbs, same head). A later video can use it for any tall woman.
  - tools/svg2d/lib/folklore/stock/stock.mjs: ONLY the lines that register the new kind "tall" (if registration is needed).
  - tools/svg2d/lib/legend-kuchi-creature.mjs: her identity, face states 1-5, mask (stretch 0..1, unmask), shears
    (open deg, snip), the moves bend / unmask / tilt / kneelPick / shadow (silhouette) / doorShadow / snip, plus upright
    stand + idle breath/hair sway, every yaw the shots need (DESIGN-SETS views: side -90/90, front 0, back 180, 3/4).
  - storyboards/series/legend/kuchisake/proof/creature-*.mjs (proof boards with a TIMELINE so the gates can read them).
  Never README.md (report its line), HANDOFF.md or NOTES.md.
COMMIT: after the first write and each item: git add <own>; git commit -m "wip K1" -- <own>; never push.
CONTRACT: a usage header at the top of legend-kuchi-creature.mjs like the Kishi one: imports, every st key with default,
  sizes in hh, origin (floor point under the pelvis), which layer goes where, and each move as a clip/pose function the
  shot builders call with a time (e.g. KC.bend(u), KC.tilt(t), KC.kneelPick(t, i)). Sonnet slice builders will use ONLY
  this header, so make it complete. Deterministic (hashes, no Math.random, no clock). Logs heads (logHead) and arms/legs
  through the stock limb code so armcheck/legcheck/facecheck see her.
MACHINE: yours for proof renders and gates (one heavy render at a time).
DONE WHEN:
- motion sheet per move (bend, unmask, tilt, kneelPick, shadow, doorShadow, snip; 8-12 frames each) + a face-state sheet
  1-5 at phone size (head >= 330 px wide, each eye >= 110 px) + mask stretch frames + a lineup next to the stock woman
  and the girl (girl head height = 0.64 of hers): JPGs, long edge <= 1200, in
  /mnt/project-files/videos/folklore-legend/kuchisake/sheets/creature-*.jpg (network mount: write, then re-read ~10 s later).
- you looked at each sheet once next to the Codex sheet and fixed what read wrong (one pass).
- on each proof board: node tools/svg2d/limbgate.mjs <board> ; node tools/svg2d/armcheck.mjs <board> --every 0.1 ;
  node tools/svg2d/legcheck.mjs <board> --every 0.1 ; node tools/svg2d/lib/folklore/stock/proof/facecheck.mjs <board> --every 0.1
  -> 0 findings, or each one written as "intended: <why>" in your report.
OUT OF SCOPE: the girl, the grandmother, sets, props other than the shears and her mask, shots, sound.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 200 words + the README line for tall.mjs.
