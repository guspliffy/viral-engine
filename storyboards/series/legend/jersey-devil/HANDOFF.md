# HANDOFF: legend-jersey-devil (The Jersey Devil / Leeds Devil; recipe A, all code)

STATUS: DELIVERED 12 Dec 2026 ~00:45 Berlin by "Build the Jersey Devil video" (DELIVERY.md; final in the mount final/). Clip PR waits for "merge it".

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else. The building paper
`docs/series/folklore-paper.md` (v5) by section when a step needs it.

## Where
- Thread: T1 story + look ("Write the Jersey Devil story"), 11 Dec 2026, written 19:05 Berlin at the lock.
- Branch: none yet. Start the build branch `jersey-devil-video` from `origin/main` (main has base v2, the set bank
  with Rawhead + Hand of Glory, the prop shelf, PR #513 cost rules and #514 slicecheck).
- Codex go: 11 Dec 18:26 Berlin, Jonny's card "Go for all Codex runs" (msg cmsg_01YCKTvBCTSRKePBnonvhTQZBRgLAz2xNqP4qUkYFU7MK8):
  covers T2's ONE Sol frame round and the cover too.
- Hooks: T2 checks md5 of ~/.claude/hooks + agents = main first.
- Budget (Jonny): at most 4 % of his week (~$56), aim 2-3 %; story lock -> delivery 3-4 h. No cap stops a step (#513);
  medium effort for slice builders, high only for Fable, lib fixers and blocking fixes; show phase costs + gate counts
  vs Painted Skin at delivery.

## Decisions
- 11 Dec 18:16 Berlin Jonny: "lets do 2 new folklore videos. one the jersey devil and the jorogumo" (sister thread does
  the Jorōgumo; never share files with it).
- Director: the child is a GIRL (~9; voice drude-kid-2-clean); Mother voice legend-woman-ref; narrator reaper-ref.
- Director: the Devil never fully stands upright indoors (ceiling 225 cm < his 9.6 hh): rears to 8.4 hh, horns on the
  beams. The horseshoe beats are done from the stool (`design/DESIGN-SETS.md` section 4).
- Director: the outside chimney shot was cut in the swipe review (no exterior set at all).
- 11 Dec 19:04 Berlin Jonny (card, msg cmsg_01YCKTvBCTSRKePBnonvhTQZCmDbYUxyupYsuhVvQTMkyB): "Lock: hook H1, ending E1,
  look OK": STORY.md v2 LOCKED with hook H1 and ending E1; LOOK OK on jd-sheet.png + keys I1 I2 I5 I10.
  Key I1 shows the wings already open at frame 0: the build follows STORY (horned head rises at 0.4 s, wings open on "devil").

## Files (project files: /mnt/project-files/videos/folklore-legend/jersey-devil/)
- `STORY.md` (v2, 29 shots, image ladder, questions, endings E1* E2 E3); `lines.json` v2 (17 lines, 84 words, voices).
  Voices NOT read yet: T2 reads them first with `tools/svg2d/read-lines.py` (VoxCPM2).
- `design/DESIGN.md` (Fable: the Devil in numbers, shadow + bundle, 15 moves per shot with motion sheets M1-M7 and
  fallbacks, the girl + Mother in makeStock terms, contacts, glitch stops).
- `design/DESIGN-SETS.md` (Opus: one reused set, light timeline, 11 views, staging marks, shared pieces, overrides).
- `design/codex/jd-sheet.png` (the creature target), `key-I1/I2/I5/I10.png` (look targets), `RESULTS.md`.
  Style ref: `erlking/design/style-ref-lechuza-nm.png`.
- Not for the build: HOOKS.md, SWIPE-REVIEW-1.md, STORY-v1.md, lines-v1.json, design/CODEX-*.md, codex/prompts/.

## Reused (draw by name, never copy video code)
- SET: bank `rawhead-room` (hearth + flame, box bed + quilt, S window, yard door, dresser, chair, stool, rug, herbs,
  the loft stairs) for ALL 29 shots, with new views on its plan (DESIGN-SETS section 2).
- `legend-glory-sets-house.mjs`: `barPose()`, the lintel horseshoe drawing, B1 `bucket()`.
- Stock: child round / plait / nightshirt / cream + `freckles6`, `nightshirtClosed`, `toes`; woman oval / blouse +
  `wool`; `headInBed()`; `tearful`; kneel, sit, run, walkTo, turnTo, reachTo, holdProp, carry, onSurface.
- Base v2: talk driver (every line), floor light pools, faces fixes, 3/4 turn, hold/reach, foot lock.
- Sound library first (`tools/sound/find.mjs`): rain, thunder, fire, hammer, hooves; the lullaby theme as a score.

## New (each into stock / bank / shelf with a proof board, never one-off video code)
- The Devil: Fable codes `cast/jersey-devil.mjs` + `cast/jersey-devil-proof.mjs` (M1-M7) itself, once (model
  claude-fable-5-2, prompt `jonny-ok: Fable builds the creature`). It includes his wall shadow and the knitted bundle.
- Stock: `SKIN.fair`, woman hair `mobCap`, face `worn`, palette `madder`, child key `hemLong` (only if the nightshirt
  stops at the knee), presets `girl-linen` + `mother-mobcap`, actions `holdBoth`, `rockBundle`, `handToMouth`,
  child `fallBack`, `headInBed` option `arm`, `openArms`, `lapHold` (proof board `proof/leeds.mjs`).
- Bank `rawhead-room` options: `shutter`, `storm` (rain + lightning + pines through the panes), `hearthState`
  (fire / embers / flare / wet + steam / ash burst / soot snow), `doorBar`, `shoe` (nail, slip, swing), 3 new views.
- Shelf: `jd-horseshoe`, `jd-hammer`, `jd-logs` (+ `jd-bucket` only if B1's can't be held).
- Sounds: the cry-into-scream (one designed sound, 4 uses), hooves on shingles, the hiss on embers.

## Shared pieces (ONE lib helper each, proven before any slice: build.md 1b)
1. Hearth state machine (shots 1, 5, 6, 8, 11, 20-24). 2. The door: bar, horseshoe slip/swing, gap line (8, 16-21, 23).
3. Window + shutter + rain + lightning + slat bands (1, 2, 12-29). 4. The knitted blanket in all states (1-6, 8, 15,
28-29; Fable's). 5. The cast-shadow projector (1-2) and his slat-band floor shadow.

## Mistakes from earlier videos that must not come back
1. One narrow job per builder, reading list <= 3 files; the same builder continues its own BLOCKED item.
2. Fable codes the Devil once; Opus/Sonnet never. 3. Faces: facecheck 0; the Sol round looks at every close.
4. Music from 0.0 (low strings, solo fiddle, the lullaby theme, timpani with thunder; never hum), levelled once.
5. Danger every ~10 s (T column). 6. First 10 s: no framing over 2.4 s, frame 0 moving by 0.4 s. 7. Riskiest moves
(Fable): `burst` (4), `wheel` + `chimneyUp` (5), `curlInLap` (28): motion sheet first, fallbacks in DESIGN.md.
8. Goat legs logged as `goatLeg` so legcheck does not read a broken knee. 9. Farm END on a whole frame (#510).
10. Codex art faults the build fixes, not copies: the sheet's horseshoe hangs points-down without nail holes (points UP,
7 holes); the sheet's detail hand has no thumb and key-I5's hand on the glass has 4 claws (he has 3 claws + thumb);
key-I10 is landscape (staging only).

## Build plan (T2)
1. Voices in parallel with ONE design wave: Fable codes the Devil + motion sheets; Sonnet stock builder (the ADD
   list); Sonnet set builder (bank options + views); shared helpers 1-5 proven on `proof/shared.mjs`.
2. ONE Fable check of the combined sheets vs `jd-sheet.png` + keys (`design/FABLE-CHECK.md`, max 15), ONE fix batch.
3. Shot spec by an Opus helper, slice builders of 2-4 shots (medium effort), `slicecheck` per item.
4. ONE check pass + ONE Sol frame round -> ONE fix pass -> mix -> farm render -> 1.08x.
5. Delivery: Codex cover (own idea, title painted into the scene), post pack (#folklore #animation #jerseydevil),
   ledger row, improvement-loop results, stock used vs added, phase costs, clip PR (waits for "merge it").

## Cost of T1
- $11.22 measured (get_session cost_usd at the lock, 11 Dec 19:05 Berlin; includes the Fable designer and the swipe
  reviewer; sets written by the thread itself) = ~0.8 % of the week. Build target under the 4 % cap: ~$45, aim ~$30.
