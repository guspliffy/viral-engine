TASK F1: code the Jorōgumo WOMAN once and properly: body, hair, kimono, face states, spinning hands, rise / sink, pale hand,
and the false girl layer. (F2, another Fable agent, codes her legs, true form on the ceiling, the 8-leg shadow and the leg
tip in tools/svg2d/lib/folklore/cast/jorogumo-legs.mjs AT THE SAME TIME: it imports your joroFace.)
jonny-ok: "Fable 5.2 builds (codes) every monster itself, once and properly" (Jonny 10 Dec 11:31 Berlin, project rule)
You are the creature's designer AND its builder: you may make the drawing choices DESIGN.md leaves open.
WHY: she is the danger of the whole video: beautiful, sweet, wrong. On a phone she must read at once as a pale woman with
very long black hair in a gold-and-black banded kimono (the jorō spider's colours), whose smile holds too long. Real danger,
never cute, never caricature (eyes LEVEL always). Scariest beats: frame 0 (only her dim shape behind the falls + spinning
hands), her face through the gap in the falls (shot 7, k ~90), rising bone DRY from the pool with his axe on her palms (14),
the sandal lifted by its strap with the held smile (16), the false girl's black eyes and too-long smile (37-39).
DESIGN: design/DESIGN.md sections 1 (Woman, Face states, Spinning hands, Pale hand), 2 (the false girl), 4 (moves column F),
  5 (Codex deviations you FIX, not copy), 6, 7. Rules: briefs/COMMON.md.
  Target art: design/ref/jorogumo-sheet.full.jpg (top row = the woman; row 3 = face states; Jonny's look OK 11 Dec 19:08),
  design/ref/key-I6.full.jpg (the rise, dawn; fix its deviations per DESIGN 5), key-I13.full.jpg (false girl; eyes LEVEL).
READ: briefs/COMMON.md; design/DESIGN.md (whole); the images above; tools/svg2d/lib/folklore/stock/README.md;
  tools/svg2d/lib/folklore/stock/tall.mjs; tools/svg2d/lib/folklore/cast/silbon.mjs lines 1-70 (the usage-header style of the
  last coded creature); tools/svg2d/lib/legend-kuchi-creature.mjs lines 1-60 (Kuchisake = a coded woman on kind `tall`:
  logHead, arm logs, st keys); tools/svg2d/lib/folklore/talk.mjs lines 1-40; docs/rules/design-guide.md lines 440-499.
  More only as grep -n + <= 60-line slices (stock.mjs, draw.mjs, woman.mjs, child.mjs girlFace, hold.mjs).
WRITE FIRST: your first own file within ~10 tool calls; write joroFace FIRST and commit it (F2 imports it).
OWN (create/change only these):
  - tools/svg2d/lib/folklore/cast/jorogumo.mjs
  - tools/svg2d/lib/folklore/cast/jorogumo-proof.mjs and storyboards/series/legend/jorogumo/proof/joro-*.mjs (proof boards
    with a TIMELINE so the gates read them).
CONTRACT (the names the shot spec is being written against RIGHT NOW: keep them; add options freely):
  - `JORO` person on kind `tall` (H 7.8) with her slots; `drawJoro(st)` -> { back, body, front } svg strings so a water line,
    the falls' gap or a door can sit between parts. st: { x, y (screen px of the floor point under the pelvis, or of the
    water-line point for rise/sink), k (px per hh), yaw (0 front .. 90 profile, +-), t, face: "sweet"|"held"|"black",
    talk 0..1, tilt (deg roll), hands: joroSpin state | holdProp pose | "palms" (axe flat on both palms) | "strap" (sandal),
    dim 0..1 (1 = only a dark shape, no features: frame 0 behind the falls), lit (light dir), threat }.
  - `joroFace(x, y, k, state, o)` -> svg (head + hair front + face) for F2's upside-down ceiling face (o.rot 180, o.hairDir).
  - `joroSpin(t, mode, o)` mode "spin" | "pull" | "pause" -> { L, R (hand points), out (the thread start point), torsoBack }.
  - `joroRise(t, o)` 0..26 f (+ 8 f bulge before) and `joroSink(t, o)` 20 f, hair last: return the st (y offset vs the water
    line, hair/sleeve lag, dry flag) + `bulge(t)` 0..1 for the falls helper's water swell. She is DRY: water streams round her,
    never on her; hair never spreads on the water.
  - `joroHand(t, o)` (shot 12): pale mitten + 0.6 hh sleeve end, closes on a point (o.at = the floating sandal) and goes down in 20 f.
  - `falseGirl(person, o)` -> the layer for the stock girl: o.eyes 0..1 (black, cut in, never faded), o.smile 0..1 (12 f
    grow, then frozen, no blink), o.faceUp 0..1 (shot 39 nod -18); her OWN eye outline at the current yaw, level, not enlarged.
  - Logs her head (logHead) and arms through the stock limb code so armcheck / facecheck see her; the water/falls clip is the
    caller's (give o.clip or return parts).
MACHINE: yours for proof renders and gates (small renders; 7 other agents share 4 cores).
DONE WHEN:
- sheets in /mnt/project-files/videos/folklore-legend/jorogumo/sheets/: joro-woman.jpg (front, 3/4 both sides, profile, back,
  dim shape, k 30 / 60 / 130), joro-faces.jpg (sweet / held / black / talk / tilt at phone size, + the false girl's face states
  on the stock girl front and 3/4, eyes level), joro-moves.jpg (spin/pull/pause, rise 0..34 f, sink, hand, strap, palms; 8-12
  frames each). You looked at each once next to the Codex sheet and keys and fixed what read wrong (one pass).
- on each proof board: limbgate, armcheck --every 0.1, facecheck --every 0.1 -> 0 findings or "intended: <why>".
OUT OF SCOPE: legs, true form, shadow, leg tip (F2); water, falls, rings (the falls builder: you only give the bulge and the
  water-line point); the thread line (thread builder: you give `out`); the sandal and axe drawings (props builder: you give the
  hand poses + grip points; use a plain placeholder shape in proofs); sets; shots; sound.
REPORT: as COMMON.md + the README line for jorogumo.mjs.
