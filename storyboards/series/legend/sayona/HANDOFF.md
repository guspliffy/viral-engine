# HANDOFF: legend-sayona (La Sayona, "every lie makes her teeth grow"; Venezuela; recipe A, all code)

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else; `docs/series/folklore-paper.md` by section when a step needs it.
**STATUS: LOCKED by Jonny 22 Dec 2026 10:15 Berlin. All T1 files are final.**

## Where
- Thread: T1 story + look ("Write the La Sayona story"), 22 Dec 2026. Branch: none for the build; start `sayona-video` from the latest `origin/main`. `voices/sayona` is a throwaway voice branch, never merge it.
- Codex: sheet + 5 keys done. The ONE Sol frame round and the Codex cover are in T2 (max three Codex jobs at once on the PC, all threads together).
- Cost T1: about $9 (measured $8.27 before the last voice check), incl. one swipe reviewer. Targets: design 25 / board 35 / check 8 / fix 15 / delivery 5.
- Models: Fable is out. Opus 5.6 designs, codes the creature and checks the sheets. Sonnet builders only build.

## Decisions
- 22 Dec 08:43 Berlin Jonny (all five legends): "id like music to be very important and supportive of the scenes and fitting the videos to create or relieve tension also we could try slightly different approaches to each video ... still all of them should have a strong auditive and visual hook in the beginning and should include the video rules we worked out".
- 22 Dec 10:15 Berlin Jonny tapped "Lock it with hook 2" on the card "Lock the La Sayona story, look and music idea for the build?" (cmsg_01YCKTvBCTSRKePBnonvhTQZWFWVpuGwF5w2fQbghLjKPZ): the storyteller speaks first, "Every lie makes her teeth grow.", then "Are you married?"; ending 1, look and music idea as shown.
- Director after the lock: her name moved to L08 "In Venezuela, La Sayona hunts cheating husbands."; new shot 1b (her face from the front) so the first picture is not held too long; the first tooth (shot 3) grows without any voice.
- Director: the daughter on the back seat (v1 of the concept had only the two adults); no burned baby, no mother's killing; the usual storyteller is heard 6 times, in the first 20 s four times.

## The test this video runs (say it in the ledger row)
The music is the story's counter: one lie = one tooth = one instrument gone; one truth brings one back. Told almost only in dialogue. Compare viewers left at 3 s and 10 s with the other four.

## Files (/mnt/project-files/videos/folklore-legend/sayona/)
- `STORY.md` v3 = locked (35 shots, 1b is new, times = measured with the voices, posted speed; `song/timing-draft.json` = before the 1.08x); `lines.json` (26 lines, N W D G M); `vo/Lxx.wav + .words.json`.
- `song/`: `compose.mjs` (the song as notes -> four stems), `stems/*.wav`, `radio-play.py` (voices + stems + sounds -> the sound version; the real mix starts from it: gates, radio filter, gaps, orchestra), `sayona-sound-test.mp4` (locked opening; Jonny got the same mix with hook 1).
- `design/DESIGN.md`: creature in numbers, glass, people, car + views, light, shared pieces (6), corrections to the art (7). `design/look-board.jpg`.
- `design/codex/`: `sayona-sheet.png` = creature truth, `sayona-sheet.try2.png` = tooth shape only, `key-I1` (frame 0), `key-I4` ("not mine"), `key-I5` (he sees her), `key-I7` (doll in the jaw), `key-I9` (kitchen); `RESULTS.md`.
- Not for the build: HOOKS.md, SWIPE-REVIEW-1.md, STORY-v1.md.

## Reuse
Stock man, woman, child, `tall` body, `fine: true`, `live()`, `chain()` (veil, dress), talk.mjs, light.mjs, hold.mjs, pose library (hug), grass and moon from the bank if they fit, a bank kitchen re-dressed.

## New (into the library, never one-off)
Creature `folklore/cast/sayona.mjs` (true 0..1, teeth 0..5, jaw) + `sayGlass`; set `sayona-car` + bank entry (first car of the folklore library), `sayona-road`, kitchen dressing; stock: man hair `combed`, face `stubble`, garment `shirtRolled`; child hair `bunches`,
garment `pyjamaStar`; woman hair `pinned`, garment `cardigan`; moves driveSit, ringDrop, peek, mirrorTurn, wipe, climbBetween, dollPush; props doll (3 states), phone, coffee pot, ring, ashtray, radio dial (5 bars).

## Must hold
1. One lie = one long tooth = one instrument = one dial bar, always; the five teeth can be counted on a phone. 2. Until he sees her (shot 18) the bone face is ONLY in glass, and the reflection never moves like the woman. 3. Frame 0: skull and two smiles, nothing else; the voice starts at 0.35 s, the song at 0.0. The ring has its own picture.
4. The girl is hidden and silent until "Papá! Her teeth!". 5. The song is cut off exactly on the last "Nobody.", black, one creak; the first sound of the film is the full song (loop). 6. The silence after "she's not mine" stays a real silence (only tyres).
7. Simple hands everywhere, also at wheel, mirror and doll. 8. Nobody is bitten, no blood; the doll takes it. 9. The family is dignified, nobody a caricature; he is weak, not a villain. 10. No lettering on dial, phone, plates. 11. END on a whole frame; `export const HEAD` in the board. 12. svg under 700 KB a frame.
13. Orchestra only at 13, 37-42 and 58-62 s; never hum, no old PotatoBrawl sounds (warm-resolve, kenney, thud ...).
14. Cover: Codex paints it whole with the title in the scene; own idea: a huge gold wedding ring stands on the red car seat, through the ring looks her skull with five long teeth that hang into the ring like bars, the title engraved round the gold.

## Next 3 steps (T2)
1. Design wave: Opus codes `sayona.mjs` + `sayGlass`; the car in grey boxes beside keys I1, I4 and I7, then detail; builders: stock slots + moves, props. Shared strip through the gates; ONE fresh check; ONE fix batch, blocking items only.
2. Shot spec by an Opus helper from STORY.md + views + voiced times; slice builders of 2-4 shots or assembly by script (Doppelgänger way).
3. One check pass + one Sol frame round -> one fix pass -> mix -> farm -> 1.08x -> delivery (cover, post pack #folklore #animation #lasayona, ledger row, improvement loop, clip PR waits "merge it").

## Voices
Father = gunslinger-ref (the Kishi's charming voice), girl = zoe-girl-C, mother = drude-woman-3-clean, La Sayona = legend-woman-ref, storyteller = reaper-ref. All 26 lines chosen, checked (words, brightness, clean ends); Jonny has not judged them by ear yet.

## Running
- nothing. DELIVERED 22 Dec 2026 12:30 Berlin: final/sayona-1.08x-v2.mp4 (84.5 s; hug fixed 22:40), cover/sayona-cover-9x16.jpg, DELIVERY.md in the clip folder. The clip PR waits for "merge it", PR 535 (word check) for "add them".
