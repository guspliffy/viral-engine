**STATUS 22 Dec 2026: delivered** (DELIVERY.md, cover included).

# HANDOFF: legend-la-tunda (La Tunda, "not Mom's leg"; Colombia and Ecuador, Pacific coast; recipe A, all code)

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else; `docs/series/folklore-paper.md` by section when a step needs it.
**STATUS: LOCKED 22 Dec 2026 11:41 Berlin. Story v3.** Story thread cost about $12.20 (measured 11:43). Running from T1: only the two new voice lines (below).

## Where
- Thread: T1 story + look ("Write the La Tunda story"), 22 Dec 2026. Branch: none for the build; start `la-tunda-video` from the latest `origin/main`. `voices/la-tunda` is a throwaway voice branch, never merge it.
- Jonny 22 Dec 08:43 Berlin (cmsg_01YCKTvBCTSRKePBnonvhTQZY2UKsbVQJMVBmx48gVxXp9): "i like them all ... music to be very important and supportive of the scenes ... create or relieve tension ... slightly different approaches to each video".
- Build guess $100-125. Targets: design 25 / board 35 / check 8 / fix 15 / delivery 5.
- Models: Opus 5.6 designs, codes the creature and checks the sheets; Sonnet builders only build.

## Decisions
- **VERSION 2, Jonny 22 Dec 22:58 Berlin** (after watching the film): line one becomes "That's Mom's voice, but not Mom's leg." (two "That's" in a row sounded poorly made); "the rest is good". On the card 23:04 he took "Yes, the scarier leg": the same whisk leg, black, cracked, crooked, claws and live roots (`tunda-leg.mjs` `LEG.dread = true`; false = the first look).
- **LOCK, Jonny 22 Dec 11:41 Berlin**, card cmsg_01YCKTvBCTSRKePBnonvhTQZ8mzZV4TxEEkjdNzQ2i3Lb2: "Lock, but with hook 2" (he took it over the recommended hook 1). The card said: "That's Mom's voice. That's not Mom's leg." opens it, with the wooden leg first and the hands second. The look on the same card = OK. Ending E1 stays.
- **What hook 2 changed:** only shots 1, 2, 3 (start 4.6 instead of 4.2) and 36. Shot 1 = frame 0 = the leg, camera on the ground. Shot 2 = up the skirt to the three hands (`key-I1.png`). Shot 36 = the three hands at the table, then down the skirt; the LAST FRAME = FRAME 0 (leg, foot, his sandals; kitchen floor instead of mud). So the three-hands picture is mirrored by shot 2, the last frame by shot 1.
- **Voices for it:** L01 (storyteller) and L02 (La Tunda, "Open wide, my love.") are new, three takes each, coming into `vo/`; all other 29 lines are final.
- **SOUND, Jonny 22 Dec 10:47** on the first music sketch: "i like te music but without the video its a bit nonesaying also i htink we could have more soundeffects and more horrific music that supports the vibe of the video you could also ask codex for ideas". The answer = SOUND-PLAN.md + sound-test-v2.mp4 (sent 11:40, one minute before the lock; he has not said anything about it yet).

## The test this video runs (say it in the ledger row)
Horror in full daylight; a song the viewer learns and then hears go wrong; a creature that gets better at it. Compare viewers left at 3 s and 10 s and the drop points with the other four (hints, not proof). Suggested: post it last of the five.

## Files (/mnt/project-files/videos/folklore-legend/la-tunda/)
- `STORY.md` v3 (36 shots); `lines.json` (31 lines, N K L M T); `vo/` = final voices, read `vo/VOICES.md` (takes, note times under the numbers, what to judge by ear); `design/DESIGN.md` (creature in numbers, family, 3 places, light, 7 shared pieces, corrections in 8); `design/codex/` pictures.
- **`SOUND-PLAN.md`: music and sound shot by shot, replaces STORY.md's sound column** (Jonny 22 Dec 10:47: more sound effects, more horrific music that supports the scenes); `sound/sound-test-v2.mp4` = how it should feel; `sound/film-sound.py` holds every cue.
- `sound/tune.py`, `sound/marimba/` (17 real notes), `sound/song-sample.mp3`, `sound/music-sketch.mp3` (voices + marimba + TOCK for the six music moments, made by `sound/sample.py`). Not for the build: HOOKS.md, SWIPE-REVIEW-1.md, *-v1.*, *-v2.*.

## Must hold
1. Frame 0 and the last frame: same camera, the leg, the foot, the two small sandals; shot 2 and shot 36: same camera, same three hands. 2. The third arm reads as meant: slow, big, lit, from under the shawl; Nilo's eyes go to it. 3. Her face never changes; no teeth, no anger. 4. No stump, no wound, no joke about the leg; the family is dignified.
5. Only the copy wears the ochre shawl. 6. TOCK only for her foot and a missing number. 7. The four notes are always E G D C at exact pitch; "uno... tres" leaves a real gap. 8. The narrator never says who comes out of the water. 9. The dog growls, the foam turns, the broken whisk lies on the table: seen, never explained.
10. Silence only at 8.6, 56.6, 68, 93. 11. No alabaos or other sacred songs, nobody hums. 12. Daylight in every shot, water always moves. 13. Simple mitten hands everywhere. 14. `export const HEAD` in board.mjs; END on a whole frame; svg under 700 KB a frame.
15. Cover: Codex paints it whole with the title in the scene; idea: seen from above, a cup of hot chocolate, three hands round it, a whisk standing in it that is a leg, the title drawn in the foam.

## Next 3 steps (T2)
1. Design wave: `folklore/cast/tunda.mjs` first (she is in 24 of 36 shots), grey-box frame 0 (the leg, numbers in DESIGN.md 3) and the clearing beside key I1; shared strip; ONE fresh check; ONE fix batch, blocking items only.
2. Shot spec from STORY.md + vo times; the designers code their shots themselves (PR #526 lesson). Music recipes at the same time.
3. One check pass + one Sol frame round -> one fix pass -> mix -> farm -> 1.08x -> delivery (cover, post pack #folklore #animation #latunda, ledger row, improvement loop, clip PR waits "merge it").
