# HANDOFF: legend-painted-skin (Huapi, The Painted Skin; recipe A, all code)

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else. The building paper
`docs/series/folklore-paper.md` (v5, main 6cec3bd) by section when a step needs it.

## Where
- Thread: T1 story + look ("Write the Painted Skin story"), 11 Dec 2026; see the last Decisions line.
- Branch: none yet. **Start `painted-skin-video` from `origin/main`** (has #505 Kuchisake: its home/world/look libs
  are reused). **If the base v2 PR (thread "Build folklore base v2") is merged, branch from main after it; if it is
  open, branch from its branch** so the talk driver, light under people, face fixes, 3/4 turn, hold + reach, foot
  lock and set bank are there (this video needs all of them, see "Base v2 moves" below).
- Sol go: Jonny gave "Go for all Codex runs" (card, 11 Dec 12:25 Berlin): includes the one Sol frame round and the
  Codex cover in T2; no new ask needed.
- Hooks: check md5 of ~/.claude/hooks + agents against main first (spend meter from #506 must show).
- Budget (Jonny): at most 4 % of his week (~$56) for the whole video, aim 2-3 %; T1 cost below; story lock ->
  delivery 3-4 h.

## Decisions
- 11 Dec 12:19 Berlin Jonny: "id like to make 2 new folklore stories / HUAPI - the painted skin a chinese folklore".
- 12:25 Jonny (card): "Go for all Codex runs" (sheet, keys, one Sol frame round, cover).
- 12:49 Jonny (card cmsg_01YCKTvBCTSRKePBnonvhTQZQCaduC4gmpC3tE9178vNF3): "Lock: hook H1, ending E1, look OK".
  Story v2 LOCKED with hook H1 (N "She paints her face every night." / "Then she puts it on.") and ending E1 (the
  brush keeps painting in the dark). LOOK OK on the Codex sheet + keys I1/I3/I8/I10.
- Director: key I3 target = `key-I3.try1.png` (the skin's lower edge as a cloth edge, reads as a costume), not the
  retry. Known key deviations to fix in code: I1 Wang is bigger than asked (keep him small, lower left, so the hole
  and the demon read); I1 the skin's eyes look closed (draw them as EMPTY holes); I10 the old-woman skin has a
  loose floating head (draw the skin as one connected slack shape, face on the collapsed hood); I10 the demon crawls
  out beside the skin (she drops out of it). The sheet's 4-5 toes with red nails -> Fable's 3-lobe feet.
- Voice note: L15 "Bring him back." was read louder than its 'quiet' tone; Jonny judges sound at the draft.

## Files (project files: /mnt/project-files/videos/folklore-legend/painted-skin/)
- `STORY.md` (v2, 44 shots, image ladder, questions); `lines.json` v2 (20 lines, 6 voices); `vo/Lxx.wav +
  Lxx.words.json` (read in T1 with `tools/svg2d/read-lines.py`, all Whisper-clean; mouths are driven from these).
- `design/DESIGN.md` (Fable: the demon in numbers on the woman's contract, the skins, people in makeStock terms,
  moves per shot marked S stock / B base v2 / N new).
- `design/DESIGN-SETS.md` (Opus: reuse table, sets S1 study / S2 market lane / S3 bedroom, props, MOODS, builders A-D).
- `design/codex/painted-skin-sheet.png` (the creature target), `key-I1/I3/I8/I10.png` (look targets),
  `keys-strip.jpg`, `RESULTS.md`. Style ref: `erlking/design/style-ref-lechuza-nm.png`.
- Not for the build: HOOKS.md, SWIPE-REVIEW-1.md, STORY-v1.md, lines-v1.json.

## Stock: grows, never one-off code (Jonny 10 Dec 13:12)
New into `tools/svg2d/lib/folklore/stock/` with a README line + proof board each (DESIGN.md section 3):
presets `girl-loops`, `servant-brown`, `scholar-blue`, `wife-pine`, `taoist-grey`, `beggar-rags`; hair `topknot`,
`loops`, `wild`; elder face `longbeard`; man garment `robe`; layers `crossCollar`, `hairPin`, `beltGourd`,
`backSword`, `rags`, `splitCorner`, `greenWrist`; woman expr `shut`; action `strike`; prop `skinCloth(person,
state)`. Delivery lists stock people used vs added. Line-up first: the Taoist on the elder body must read as a man.

## Base v2 moves this story needs
talk driver (every line, from vo/*.words.json) · light under people (lamp pools, moon door glow; faces clean) ·
face fixes (girl's held smile, Chen's shut eyes, look up at the whisk) · 3/4 turn (shot 4 head turn to the hole,
shot 44 Chen turns from the mirror) · hold + reach to a moving point (brush, whisk, torn whisk hand-over, sword,
gourd + cork, silk, the madman's palm) · foot lock (walk to the bed 19, all-fours 28) · set bank (Kuchisake home
door + paper shadows, world/camera).

## Mistakes from earlier videos that must not come back (each has its guard)
1. One narrow job per builder, reading list <= 3 files, no gates inside slice builders; the same builder continues
   its own BLOCKED item. 2. Fable 5.2 codes the demon AND the skins (`skinWipe`, `skinCloth`, `allFours`,
   `smokeBurst`), once; Opus/Sonnet never. 3. Mouths from `vo/*.words.json` via the base talk driver. 4. No bad
   close-up faces: facecheck 0 + the Sol round looks at every close. 5. Music from 0.0 (Chinese orchestra: erhu,
   guzheng, pipa, low strings, big drum; never hum); the brush SWISH is the legend's sound (0.3 s, 42-44). 6. Danger
   in every shot (STORY T column). 7. First 10 s: no framing over 2.4 s, frame 0 moving by 0.3 s. 8. Heart and smoke
   never gory: silhouette or glow only. 9. No writing anywhere (no characters on signs, charms or scrolls).
   10. Cover: Codex paints all of it incl. the title worked into the scene, own idea (Kishi v2 method).
   11. One check pass + one Sol round, one fix pass.

## Build plan (T2)
1. Design wave, ONE message, in parallel: Fable builder (claude-fable-5-2, `jonny-ok:` line) codes the demon +
   skins from the sheet + DESIGN.md with motion sheets; Sonnet STOCK builder adds the slots/presets above with one
   proof board; Sonnet set builders A first, then B, C, D (DESIGN-SETS section 5).
2. ONE Fable check of the combined sheets vs the Codex sheet and keys (`design/FABLE-CHECK.md`, max 15), ONE fix batch.
3. Shot spec by an Opus helper (`SHOT-SPEC-P1..P3.md`, ~15 shots each) from STORY.md + views + vo timings; slice
   builders of 2-4 shots, waves of up to 6 in one message.
4. ONE check pass (precheck, armcheck/legcheck --every 0.1, limbgate, facecheck, talkcheck) + ONE Sol frame round
   (faces, arms, hands, neck, legs, feet; where + how) -> ONE fix pass -> mix -> farm render -> 1.08x.
5. Delivery: Codex cover, post pack (#folklore #animation #paintedskin), ledger row, improvement-loop results,
   stock vs added people, clip PR (waits for "merge it").

## Cost of T1
$7.74 (get_session cost_usd at the lock, incl. the swipe reviewer and the Fable design agent) = ~0.55 % of
the week. Build budget left: ~$48 of the $56 cap; aim ~$20-35.

## Running
- nothing (Codex runs done, Remote Control session on the PC stopped at the lock, voices complete in vo/).

## DELIVERED 11 Dec 2026 ~17:00 Berlin
final/painted-skin-1.08x.mp4 (95.3 s) + final/DELIVERY.md + cover/painted-skin-cover.png; clip PR on branch painted-skin-video waits for "merge it".
