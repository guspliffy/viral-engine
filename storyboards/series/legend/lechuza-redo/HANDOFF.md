# HANDOFF: legend-lechuza-redo (La Lechuza, new version; northern Mexico / South Texas; recipe A, all code)

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else; `docs/series/folklore-paper.md` by section when a step needs it.
**STATUS: STORY LOCKED by Jonny 22 Dec 2026 15:10 Berlin, new hook picked by him 16:04 Berlin (STORY.md v3). LOOK OK 22 Dec 20:28 Berlin. DELIVERED 22 Dec ~23:35 Berlin: final/lechuza-redo-1.08x.mp4, cover, POST-PACK.md, DELIVERY.md (costs, left-overs).**

## Where
- Thread: T1 "Redo the La Lechuza story", 22 Dec 2026. Branch for the build: none yet; start `lechuza-redo-video` from the latest `origin/main`. `voices/lechuza-redo-a` / `-b` are throwaway voice branches, never merge them.
- Models: Fable is out. Opus 5.6 designs, codes the creature and checks the sheets. Sonnet builders only build.

## Decisions
- 22 Dec 14:58 Berlin Jonny: "We could also redo la lechuza and the SANDMAN with Our New knowldedge and fix their weak spots".
- 22 Dec 15:10 Berlin Jonny tapped "Lock: hook 1, neighbour ending" on the card "Lock the new La Lechuza story with this hook and ending?" (cmsg_01YCKTvBCTSRKePBnonvhTQZCC2ApPyXRWZGWjaJPvDBrE).
- 22 Dec 16:01-16:04 Berlin Jonny reopened the opening ("Not open with a Baby crying", "entirely New hook Not a copy of the old video") and picked "Grandma, why is the owl smiling?" (cmsg_01YCKTvBCTSRKePBnonvhTQZAv1aRn3pxnKf25SK8Henqe).
- 22 Dec 19:04 Berlin Jonny (on Teke Teke, meant for all monsters per the coordinator): "more scary and deatiled. the monsters should look really dangerous and close to even disturbing". La Lechuza rewritten for it in DESIGN.md + all six prompts (old texts: design/old-v1/).
- 22 Dec 20:28 Berlin Jonny tapped "Yes, exactly like this" on "Is this the look for La Lechuza?" (cmsg_01YCKTvBCTSRKePBnonvhTQZ9UvhEsaqUU8fLQv7pKF8uy): she is built as painted, mask-like face and all.
- 22 Dec 15:09 Berlin Jonny on pictures: "we should continue with luna on low". Coordinator: wait with painting until it is this video's turn.

## Files (/mnt/project-files/videos/folklore-legend/lechuza-redo/)
- `STORY.md` v3 = locked, 23 shots. `lines.json` 21 lines in play order (L03 is out) (N G L O OG W). `vo/` voices, `vo/VOICES.md`.
- `design/DESIGN.md` (last section first); `design/codex/`: `lechuza-sheet.png`, `key-I1/I3/I4/I6/I8.png`, `RESULTS.md` (what to take, what not).
- `sound/`: the baby's cry with and without breaths, `SOUND-PLAN.md`.
- Not for the build: HOOKS.md, SWIPE-REVIEW-1.md, STORY-v1.md, STORY-v2.md, lines-v2.json.

## Must hold
1. Frame 0: owl body turned away, her woman's face the wrong way round, smiling at us, over the cradle, Nico and Luz in the same picture; NO crying before 7.4 s. 2. Her cry has no breath until 65 s, Nico's always has; the picture shows the same (chest, bump). 3. Shot 8: wind covers the breaths, nobody can solve it early. 4. Shot 17: only Luz in the picture, Grandma's voice exactly as before; the reveal is shot 18.
5. Shot 15: the bare foot (sock lost in shot 7) proves it is the real Nico. 6. No claw ever touches a child, no blood. 7. Last picture = the drawing of frame 0 again: her body to the shutter, her face to us, the same smile, one breath, latch, cut before the cry. 8. The word "witch" and the words of the prayer are never used. 9. Simple hands. 10. Not posted next to La Tunda.
11. Cover: Codex paints it whole, own idea: the closed turquoise shutter, and the title carved into its two leaves; through the gap between them, top to bottom, a strip of her crying face.

## Next 3 steps
1. The coordinator starts T2 (one build thread) when it is this video's turn.
2. T2: La Lechuza and Nico first (Opus), shared pieces, one check, one fix batch, then shots.
3. Codex cover (item 11), only with room in his ChatGPT week (96 % on 22 Dec, resets 26 Dec 23:42).

## Running
- nothing. All 21 voices are in `vo/`; their lengths move shots 2-5 a little (times in `vo/VOICES.md`).

## Build state (thread "Build the new La Lechuza video", branch lechuza-redo-video)
- 22 Dec 22:20 Berlin: clock (make-timing.py -> timing.json), board.mjs, all 43 shots coded (s1-s3, legend-lz-scene-a/b/c), one check done (fix/DESIGN-CHECK.md, 14 items applied), two fixers on the rest (fix/DIRECTOR-NOTES.md: F1 = B1 B2, F2 = A1 A2 A4 C1-C3).
- Sound: lechuza-mix.py (needs the voices in out/lz/vo-raw = project files vo/, then make-timing.py out/lz/vo-raw out/lz/vo) -> out/lz/mix.wav.
- Done: gates, frame round, farm render + 8 patched chunks, narrator change (L08, L12, L23), mix, 1.08x, delivery. A change later: `patch-render.mjs` with run 51174696739 (chunks kept 3 days), else farm render (`node tools/svg2d/farm.mjs CLIP/board.mjs --name lechuza-redo`), mix under it, speed.mjs 1.08x, delivery (cover: design/cover-prompt.md, painted with Google's tool on his PC, D:\viral engine\lechuza-cover).
- Spend meter: start 4.72 (story ~?), board spawn 36.85, check spawn 50.25, fix spawn 53.93.
