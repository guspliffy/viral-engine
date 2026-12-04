# TASK T4: the Tokoloshe creature (builder, Sonnet)
Owns ONLY: tools/svg2d/lib/legend-tokoloshe-creature.mjs (TC, new) + storyboards/series/legend/tokoloshe/creature-sheets.mjs (new).
Read ONLY these design sources: CREATURE-BRIEF.md (v2, the spec), SOL-BUILD-PROMPTS-R2.md §1-§4, ref/tokoloshe-look-1-creature-r2.jpg,
-2-frame0-r2.jpg, -3-hero-r2.jpg, -4-gogo-bed-r2.jpg. The round-1 creature refs (files WITHOUT -r2) are OUT: never open them.
Structure pattern only: tools/svg2d/lib/legend-adze-creature.mjs. Colours: LK.M creature keys only (legend-tokoloshe-look.mjs).
SPEC NUMBERS WIN over Sol's drift: 3 hooked black claw lobes + thumb (never 4), hero = 55 % of frame height (1056 px), frame-0 arm
length >= 1/4 frame height (480 px+), needle teeth, jaw hinged behind the eyes, head below the shoulders, flat eel tail 36 u.
Care: a river creature, never a person and never a caricature of a person (no human face, no nose/lips/brows/chin/ears).
API: TC.body(pose, opts) -> SVG group at (x, y, scale px/u, facing, t, vis 0..1 (invisible -> visible), wet), TC.hand(...), TC.eyes(...).

1. DO: the body rig + turn sheet per CREATURE-BRIEF (silhouette, proportions, skin, rotted flank patch, three details of love).
2. DO close parts: frame-0 reaching arm + fingers from the black (1, 2), webbed hand dropping the pebble + mouth gulp (4), eyes in the
   dark (2, 7: socket 80 px+, disc 40 px+, 300 px+ apart), mouth gape far too wide (25: 520 px), claws closing on a hand (26: 264 px).
3. DO floor poses: crouched dripping, flickering into sight (16), HERO hiss (17), long fingers reaching for the stone (18), staring up
   (21), gripping + dragging a brick (22, 24).
4. DO action poses: climbing her low corner + shriek (19), jumping + slapping at a mattress edge a hand short (3, 20), climbing onto the
   bed (25), frozen, eyes following the stone (27), leaping out of the window as a hook silhouette (29).
5. DO invisible states (CREATURE-BRIEF "Invisible states"): vis 0 = only drips/wet sheen, flicker between 0 and 1 (16), fade out after
   the gulp (4); export TC.prints(path, t) wet prints (11 x 9 u, 2-3 drip dots, never a child's foot) and TC.dent(t) blanket dent.
   creature-sheets.mjs renders out/legend-tokoloshe/sheets/creature-turn.png + creature-poses.png (labelled by shot). Commit your two
   files ("Tokoloshe T4: creature"). DONE WHEN: every pose on the sheet; claws 3 + thumb in every hand; hero cell measures 55 %.
DON'T TOUCH: other libs. Deterministic: hash seeds only. Report under 20 lines.

## ROUND 2 (round 1 hit the context cap at 150k planning a 3D skeleton; nothing written)
Scope: items 1 and 2 only (+ the sheet for them). Items 3-5 go to round 3.
- BUILD 2D like legend-adze-creature.mjs: hand-drawn paths per pose and view (side + 3/4), NOT a 3D skeleton / IK / projection system.
  Copy patterns by grep -n + sed -n of the parts you need (resetIds, unique clip ids, logArm/logHand once per arm and hand); never read
  the 83 KB file whole. Sheets: copy adze/creature-sheets.mjs (chromium via require("playwright"), 360x640 cells, frame() = mood +
  build + grade + vignette + grain, labels) and edit.
- Refs ONLY via `node tools/preview.mjs <img>` (half size), never full size. Read CREATURE-BRIEF.md sections by grep -n, not whole.
- Director answer on limb lengths (round 1 found 24 u arms cannot plant on a 44 u hump): use arms ~11+15+12 u and legs 13+16 u; full
  figure k ~11 px/u (3/4 front), frame 0 k ~21 (hand 252 px, arm >= 480 px on screen), hero k fitted so reed tip to lowest web =
  1056 px. These go to the Fable check.
- Hands = fans: 3 hooked lobes + thumb + one web polygon with 2 notches. vis stages: glints < .2, dark silhouette .2-.55, colour > .55.
- M has no eye-core / tongue key: use M.teeth and mixes of M keys (no new hex).
- Write the file within your first 40k tokens; commit after each item; push: git -c push.negotiate=true push origin legend-tokoloshe.
