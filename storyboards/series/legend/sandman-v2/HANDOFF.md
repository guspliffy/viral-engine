# HANDOFF: legend-sandman-v2 (The Sandman, "the fake morning"; Germany; recipe A, all code)
A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else; `docs/series/folklore-paper.md` by section when a step needs it.
**STATUS: DELIVERED 23 Dec ~00:20 Berlin, clip PR waits "merge it". State: `STATE.md` on the mount + git log of branch `sandman-v2-video`.** Story LOCKED 16:00, look OK 20:25 Berlin (tap on card cmsg_01YCKTvBCTSRKePBnonvhTQZRNAtL9UnrH18LnZxf9KRZ2).

## Where
- Thread: T1 story + look ("Redo the Sandman story"), 22 Dec 2026. Start `sandman-v2-video` from the latest `origin/main`. `voices/sandman-v2-a` to `-d` are throwaway voice branches, never merge them.
- Cost T1: about $12 up to the look card (22 Dec 20:25 Berlin), without the two painting sessions on his PC. Build guess $70-90. Targets: design 25 / board 35 / check 8 / fix 15 / delivery 5.
- Models: Opus 5.6 designs, codes the creature and checks the sheets. Sonnet builders only build.

## Decisions
- 22 Dec 14:58 Berlin Jonny: "We could also redo la lechuza and the SANDMAN with Our New knowldedge and fix their weak spots we hsd in These Videos."
- 22 Dec 16:00 Berlin Jonny tapped "Lock, but the old hook" (card cmsg_01YCKTvBCTSRKePBnonvhTQZSeoYdZaAzQSmWkMMKXCqT8): "Don't open your eyes. He takes them." first, the mother's voice right after it, birds ending.
- 22 Dec 16:05 Berlin Jonny asked if that isn't basically the old hook, saw two other versions (mother's voice first) and tapped "Keep the locked hook" (card cmsg_01YCKTvBCTSRKePBnonvhTQZEs2qg47Q9PJ5caC9mExb6B). Final. So what must be better than in the old opening is the PICTURES: him big in frame 0, moving by 0.3 s, a face at 2.3 s.
- 22 Dec 15:09 Berlin Jonny: pictures with gpt-6-luna on low. 22 Dec 15:11: Claude does the frame round before the render itself for now, no Codex/Sol frame check (trial); Codex = pictures + cover only.
- 22 Dec 19:04 Berlin Jonny (on Teke Teke, for all monsters): "could look more scary and deatiled. the monsters should look really dangerous and close to even disturbing". Sandman + owl children sharpened in DESIGN.md and all prompts before any picture was painted; the story is unchanged.
- Director after the lock: shot 1b is the first FACE (2.3 s), his mouth at her ear, so the second picture stays a face.

## The test this video runs (ledger row)
Same legend, second take: is it held better than the old one on Instagram (old: 74 % at 9 s, 61 % at 13 s, 42 % at 29 s, 31 % at the end; 7.6 shares per 1,000 plays)? First time on TikTok. Trial of story ideas 3, 4, 5, 6, 9.

## Files (/mnt/project-files/videos/folklore-legend/sandman-v2/)
`STORY.md` v3 = locked (32 shots, 90.8 s, times set from the real voices) · `lines.json` (31 lines: N storyteller, V mother's voice, M Mina, E Emil) · `vo/` = voices DONE (31), read `vo/VOICES.md` · `design/DESIGN.md` (creature, owl children, eyes, room, light, sound) · `design/codex/` (5 pictures + prompts; read `RESULTS.md`: what to take, what not to copy). Not for the build: OLD-READ.md, HOOKS.md, SWIPE-REVIEW-1.md, STORY-v1/v2.md, lines-v1/v2.json.

## New (into the library, never one-off)
Creature `folklore/cast/sandman.mjs` (fold under a ceiling, `sand` 0..1, fingertips on lashes, owl-like head turn) + 3 owl children; props: glass-marble eye (4 colours, looks), sack (closed / open / hole / from inside), lantern, wall clock with movable hands; set `sandman-room` + bank entry, NEST view. Reused: stock children, stock woman, `fine: true`, `live()`, lie poses (look at a strip first: not yet checked with the finish on).

## Must hold
1. Until 35 s Mina's and Emil's eyes are shut; ours are open. Whatever he does is always visible to us. 2. He never has a voice of his own: his mouth moves with the mother's voice (1b, 15) and with Emil's (25); in 25 Emil's own mouth is seen shut.
3. During the false morning the half moon stays in the window and the gold comes from ONE point, his lantern. 4. We SEE two brown lights fly from Emil into the sack (13) before he says "still dark". 5. Inside the sack: start on two brown eyes, go into one, then look UP; when she holds one, exactly half the picture is black.
6. The clock strikes from 25 on and doesn't stop; it covers their voices; it stops in the middle of "Mine's still in there!" and the last words fall into silence. 7. Blue eye and brown eye side by side, bright, one second (23). 8. One brown eye seen in the hole of the sack (24) and in the nest (31): same gold fleck.
9. L26 = the same recording as L02. 10. Sand hiss = he is there; none in the real morning; back on the last picture. 11. The mother's face only in 29, after "I can see the sun"; she is real. 12. No blood, no wound, taken lids are simply closed; marbles, never flesh. Emil is never in pain.
13. The Sandman must look really dangerous, close to disturbing (Jonny 22 Dec 19:04 Berlin): his gestures stay tender, his body is a nightmare (DESIGN.md). No snarl, no claws, no gore; the milk teeth show only while a borrowed voice speaks. Simple mitten hands, long. 14. No numbers or letters on the clock. 15. Post it some weeks apart from the Lechuza redo (owl beaks).
16. Cover: Codex paints it whole with the title worked into the scene; own idea: seen from inside the sack, a hundred glowing eyes look up, and the round opening shows his cracked face with the too wide smile bending over it; the title is written in golden sand running down the cloth. Check covers/INDEX.md so that no layout repeats.

## Next steps
1. Build thread from this file, `STORY.md`, `design/DESIGN.md`, `design/look-board.jpg`, `design/codex/RESULTS.md`, `vo/VOICES.md`. 2. First: copy main's `.claude/hooks` + agents over `~/.claude` (new containers may start with old ones). 3. Opus codes the Sandman and the owl children first and checks them against the pictures before any shot is built. 4. Cover in Codex only when the ChatGPT week allows it (96 % on 22 Dec, resets 26 Dec 23:42 Berlin).
