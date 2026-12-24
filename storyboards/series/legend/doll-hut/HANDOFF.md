# HANDOFF: legend-doll-hut (The doll in the hut / the Tuntschi; the Alps; recipe A, all code)

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else; `docs/series/folklore-paper.md` by section when a step needs it.
**STATUS: DELIVERED, 23 Dec 2026. Version 2 (scarier doll) 24 Dec. Film, cover, post pack and costs: `/mnt/project-files/videos/folklore-legend/doll-in-the-hut/DELIVERY.md`. The clip PR waits for "merge it".**

## Where
- Thread: T1 "Write the doll in the hut story", 23 Dec 2026. Build branch: none yet; start `doll-hut-video` from the latest `origin/main`. `voices/doll-hut` + `voices/doll-hut-b` are throwaway branches, never merge them (Jonny can delete them).
- Pictures: Google's `agy` tool on Jonny's PC (Jonny 23 Dec 12:15 Berlin: "you can create the images in with gemini the chatgpt si close to hit the weekly limit"), folder `D:\viral engine\doll-hut\google`.
- Cost of T1: ~$9.50 (measured $9.19 just before this file was finished).
- Models: Opus 5.6 designs, codes the doll and checks the sheets; Sonnet builders only build; Fable is out.

## Decisions
- 12:03 Jonny: "lets do the picks 1-4" (this is one of the four).
- 12:10 (card): hook 1 "They fed the doll. It swallowed." (card): ending 1 "Then he goes. You two stay."
- 12:15 STORY LOCK (card cmsg_01YCKTvBCTSRKePBnonvhTQZL6zG8DRUYFGBy2kTWQx2z5): "Lock it".
- 12:31 on all monsters: "i think the mosters should be more rich in detail and a bit scarier" -> doll painted again (tuntschi-monster-v3).
- 13:14 LOOK OK (card cmsg_01YCKTvBCTSRKePBnonvhTQZK4UwqRtvAAKd4hPjS3iGGs, on tuntschi-monster-v3 + key-I1-v2, I5-v2, I6-v2): "Yes, build it". Told to him with it: the spoon really goes into her mouth, half her face in shadow, she fills the room up to the beams, the boy smaller, all hands simple.
- 12:51 (all four stories): "lets leave our story as it is and see how it performs then use the learnings": no rewrite with the new storytelling lessons.
- Frame round: Claude does it itself, no Sol (on trial since 22 Dec). Pictures only with Google's tool, not Codex, until he says otherwise; two at once is fine.

## The test this video runs (say it in the ledger row)
The first and the last picture are the same picture with the roles swapped, and one sound (three knocks) carries the whole film. Goals: 3-5 s keep 90 %; 45 % left at 10 s; 10-20 s keep 80 %; no drop in the last 10 s. Agree/disagree moments: the push (~70 s), "He kept walking" (~82 s).

## Files (/mnt/project-files/videos/folklore-legend/doll-in-the-hut/)
`STORY.md` v2 (33 shots, times are estimates) · `lines.json` (26 lines, N D B M F) · `design/DESIGN.md` (doll in 4 stages, people, sets, light, shared pieces) · `design/google/` (pictures; `RESULTS.md` says what to take and what is painted wrong) · `vo/` (26 picked voice takes, final; `VOICES.md`). Not for the build: SOURCE-NOTES.md, SWIPE-REVIEW-1.md, *-v1.*.

## Reuse / new
Reuse: movement base (which three people: DESIGN.md) + its moves (`eat`, `table`, `bench`, `tiptoe`, `door`, `pull`), fire and candle from `folklore/elements`, sounds from `tools/sound/shelf.mjs` (both batches on main: cues `zither-merry`, `zither-broken`, sounds `knock-three`, `cow-moan`, `kr-cowbells`; list `docs/HORROR-SOUNDS.md`), parts of `sandman-attic` / `rawhead-room`.
New: creature `folklore/cast/tuntschi.mjs` (4 stages), heads of the two men as dolls, set `alp-hut`, set `alp-yard` with cows.

## Must hold
1. Frame 0: the lump moves down her throat by 0.4 s, big enough for a phone (150 px+). 2. TABLE has ONE camera for shots 1, 11, 16, 32. 3. Hay-fork tines only as teeth, from shot 5 on; her hands stay cloth mittens. 4. The boy's red stitches stay visible in 13 and 14.
5. His bread goes into her chest in 7 and comes out in 22: same bite, same shape. 6. Straw out of the master's trouser leg (23) is a full-screen picture. 7. The four hands (27) big; her eyes move to them before she speaks. 8. In 27 clear air between her and the boy, she is above him, never face to face.
9. Only the master's eyes are real in 33. 10. She grows with every return. 11. Nothing sexual, no skin on a roof, no blood; the men are never seen turning. 12. Knocks: always three, same rhythm, in the last shot only two. 13. Simple hands. 14. Zither waltz (`zither-merry` -> `zither-broken` on the sound shelf), no hum, no drone.
15. Cover: Codex or Google paints it whole with the title in the scene; own idea: a wooden spoon lying on the table, bitten off, with the title burnt into the table top, and the lump of a cloth throat above it.

## OPEN
- Posting: not next to The wife who never eats or La Tunda (feeding, meals).
## Next 3 steps
1. Branch `doll-hut-video` from the latest main; copy lines, voices and the four pictures in.
2. Design wave: Opus codes the doll (4 stages, one growing creature) + the heads of the men as dolls; sets `alp-hut`, `alp-yard`; new hair, face, clothes on the three base people. Shared pieces (end of DESIGN.md) proven before any shot.
3. Board, one check pass, one fix pass, draft card to Jonny with the post text (reach rules) and the cover.

## Running
- Nothing.
