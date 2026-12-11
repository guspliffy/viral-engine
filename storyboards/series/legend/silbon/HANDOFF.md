# HANDOFF: legend-silbon (El Silbón, the Whistler; recipe A, all code)

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else. The building paper
`docs/series/folklore-paper.md` (v4) by section when a step needs it.

## Where
- Thread: T1 story + look ("Write the El Silbón story"), 11 Dec 2026, see the last Decisions line.
- Branch: none yet. Start the build branch `silbon-video` from `origin/main` (if the base v2 PR is open and not
  merged when T2 starts, branch from the base v2 branch instead and say so in the first message).
- Codex go given 11 Dec 12:25 Berlin (card, "Go for all Codex runs"): covers T2's ONE Sol frame round and the cover.
- Hooks: T2 checks md5 of ~/.claude/hooks + agents = main first (spend meter from PR #506 must show on the first spawn).
- Budget (Jonny): at most 4 % of his week (~$56), aim 2-3 %; story lock -> delivery 3-4 h. Spend meter refuses new
  agents past $44 = 4 % minus this story thread.

## Decisions
- 11 Dec 12:19 Berlin Jonny: two new folklore stories, Huapi and "El Silibon" (= El Silbón).
- Director: the child is a GIRL (~9): no approved boy voice in engine/voice/refs.json. Voices N reaper-ref,
  K drude-kid-2-clean, G drude-grandma-1-clean (all ok).
- Director: no drawn whistle marks (sound only, his `whistle` lips state shows it); no skull among the bones.
- Director: reach override in `design/DESIGN-SETS.md` (bone row along the back wall under the gap).
- 11 Dec 12:55 Berlin Jonny (card, msg cmsg_01YCKTvBCTSRKePBnonvhTQZUF3se9mL2E34uQwaJJCX4o): "Lock, hook H1, look OK":
  STORY.md v2 LOCKED with hook H1 (her 3 notes, "Never whistle at night.", his faint answer); LOOK OK on
  silbon-sheet.png + keys I1 I2 I5 I9. Known art faults the build fixes, not copies: the sheet's row-4 open hand and
  gap hand show 4 fingers (he has 3 + thumb: take hands from the 3/4 view, the bone hand and the keys); his chin
  leaks out of the shadow in the gap pose; I2 reads as standing ON the roof (he rises from behind the eave); I1's
  fingers hover instead of sliding down the rope; I9's back wall reads half outdoors (it is a whole bahareque wall
  with a gap); chilies hang only over the door in S2, never on the porch.

## Files (project files: /mnt/project-files/videos/folklore-legend/silbon/)
- `STORY.md` (v2 LOCKED, 30 shots, image ladder, questions); `lines.json` v2 (18 lines, voices). Voices NOT read yet:
  T2 reads them first with `tools/svg2d/read-lines.py` (VoxCPM2; counts as one comma phrase, clearly spoken).
- `design/DESIGN.md` (Fable: him in numbers, girl + grandma in makeStock terms, moves per shot, stock to add).
- `design/DESIGN-SETS.md` (Opus: sets S1-S3, MOODS, views, set builders, bank reuse, director overrides at the end).
- `design/codex/silbon-sheet.png` (his sheet = the creature target), `key-I1/I2/I5/I9.png` (look targets),
  `RESULTS.md` (fetched from D:\viral engine\silbon\codex\). Style ref: `erlking/design/style-ref-lechuza-nm.png`.
- Not for the build: HOOKS.md, SWIPE-REVIEW-1.md, STORY-v1.md, lines-v1.json, design/CODEX-*.md.

## What the story needs from base v2 (name the move, use it; never rebuild it in the video)
- Talk driver: every on-screen line (grandma L05-L08 L10 L13 L18, girl L02 L09 L14-L17) drives the mouth from
  `vo/Lxx.words.json`; he never talks (lips state `whistle` on his whistle cues).
- Light pools under people: warm doorway (S1), candle pool on the table (until shot 19), moon band from the gap.
- Stock face fixes: lookUp (both look up at the thatch and the gap, shots 13-14), tearful girl, grandma's smile.
- Turn with 3/4 steps: the girl's seated turn in the hammock (shot 4).
- hold(prop) + reach to a moving point: the bar into its brackets (6), the ají slap on his fingers (7), hanging the
  ají (9), hands across the hammocks (10), the tin plate pushed across the floor (22-23).
- Foot lock: the run under his arm (5), grandma's steps, the girl off the hammock to the floor.
- Set bank: Kishi door + bar + crack views, camera(), sky(); Rawhead candle + flame + single bone; HoG barPose().

## Stock (grows; never one-off video code; delivery lists stock used vs added)
- ADD (Fable's list): layer `strawHat` (on / on her back), child garment `blusa`, palette `llano`, `SKIN.warmTan`,
  presets `girl-llano` + `abuela-shawl`, exprs `whistle` + `tearful`, actions `earCup`, `crawl`, `hammockSit`,
  `hammockLie`, prop `hammock(a, b, load)`, each with a proof board + README line. Reused: hair `plait`.
- New set pieces (palm thatch, bahareque wall, chinchorro hammock, moriche palm, llanos plain, ají string, tin plate,
  206-bone row, tinaja) go into the set bank as entries, not into the video folder.

## Mistakes from earlier videos that must not come back
1. One narrow job per builder, reading list <= 3 files, no gates inside slice builders; the same builder continues
   its own BLOCKED item. 2. Fable 5.2 codes the Silbón, once (model claude-fable-5-2); Opus/Sonnet never.
3. Faces: facecheck 0 + the Sol round looks at every close. 4. Music from 0.0 to the end (arpa llanera + cuatro +
   soft maracas + low strings as an orchestra, never hum), levelled once; the WHISTLE is a real recorded human
   whistle and its loudness IS the rule (loud = far, faint = near: check every cue against STORY.md); bones CLACK
   on packed earth. 5. Danger every ~10 s (T column). 6. First 10 s: no framing over 2.0 s, frame 0 moving by 0.4 s.
7. Riskiest moves (Fable): `gapArm` + `layBone`/`holdOver`/`setGently`, `eaveBend` -> `rise`, `gapBend`; child
   `crawl` (fallback: crop shot 22 above her waist behind the bone row). Motion sheet first for each.
8. Cover: Codex paints all of it incl. the title worked into the scene, own idea. 9. One check pass + ONE Sol round
   (faces, arms, hands, neck, legs, feet; where + how), one fix pass.

## Build plan (T2)
1. Voices (read-lines.py) in parallel with the design wave, ONE message: Fable builder codes `cast/silbon.mjs` +
   motion sheets; Sonnet STOCK builder (the ADD list); Sonnet set builders per DESIGN-SETS.md.
2. ONE Fable check of the combined sheets vs the Codex sheet + keys (`design/FABLE-CHECK.md`, max 15), ONE fix batch.
3. Shot spec by an Opus helper (2-3 parts) from STORY.md + views + vo timings, then slice builders of 2-4 shots.
4. ONE check pass + ONE Sol frame round -> ONE fix pass -> mix -> farm render -> 1.08x.
5. Delivery: Codex cover, post pack (#folklore #animation #elsilbon), ledger row, improvement-loop results, stock vs
   added, clip PR (waits for "merge it").

## Cost of T1
- $11.35 measured (get_session cost_usd at lock, 11 Dec 12:56 Berlin; includes the Fable designer, the Opus
  sets helper and the swipe reviewer) = ~0.8 % of the week. Build budget left under the 4 % cap: ~$44.
DELIVERED 11 Dec 2026 ~17:40 Berlin: /mnt/project-files/videos/folklore-legend/silbon/final/el-silbon-final-1.08x.mp4; PR pending Jonny's merge it
