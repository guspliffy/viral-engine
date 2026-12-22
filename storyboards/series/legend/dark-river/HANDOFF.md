# HANDOFF: legend-dark-river (The Deacon of Dark River; Iceland; recipe A, all code)

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else; `docs/series/folklore-paper.md` by section when a step needs it.
**STATUS: DELIVERED 22 Dec 2026** (`DELIVERY.md`, `final/`, branch `dark-river-video`). Nothing is open except Jonny's "merge it".

## Where
- Thread: T1 story + look ("Write the Dark River story"), 22 Dec 2026. Branch: none for the build; start `dark-river-video` from the latest `origin/main`. `voices/dark-river` is a throwaway voice branch, never merge it.
- Codex go: Jonny 22 Dec 08:26 Berlin (card "Pick the two love legends to write (your tap also OKs the Codex pictures)", card id cmsg_01YCKTvBCTSRKePBnonvhTQZU4EhmxEcv7yyZQZd7PeWjZ). Sheet + 4 keys done; the ONE Sol frame round and the Codex cover are in T2.
- PC: at most three Codex jobs in total at the same time, all threads together (measured + agreed with the coordinator, 22 Dec 09:30 Berlin). After Remote Control ends the folder tools may stay away: ask the coordinator for a copy.
- Build estimate told to Jonny: $100-130. Targets: design 25 / board 35 / check 8 / fix 15 / delivery 5.
- Models: Fable is out. Opus 5.6 designs, codes the creature and checks the sheets. Sonnet builders only build.

## Decisions
- 08:18 Berlin Jonny: "id like to create 2 new ones they should be creepy and include the theme love".
- 08:26 Jonny (card): "Dark River + Red Envelope" (the Red Envelope has its own thread).
- LOCK 09:20 (card cmsg_01YCKTvBCTSRKePBnonvhTQZXWEY2v2886H2faCcGBF5kx): "Lock it: hook 1, coat ending".
- 09:19 (message cmsg_01YCKTvBCTSRKePBnonvhTQZVT9zCyNacv3DwnGMVPjNZm): "i think the drowned man could look a bit more detailed and scary the rest is good". So Gudrun, the sister, Faxi, the coat, the sets and the light are OK as painted.
- 10:31 (card cmsg_01YCKTvBCTSRKePBnonvhTQZX6vyAz1T4ZsxmF6gqxapXd): "Yes, build him like this" = the drowned man version 2.

## The test this video runs (say it in the ledger row)
Love as the engine of the horror: the monster is tender from the first to the last frame. First and last picture are the same hug with the roles swapped. Goal: 45 % still watching at 10 s on TikTok. The wrong choice comes late (~60 s of ~85), an earlier small one at 18 s.

## Files (/mnt/project-files/videos/folklore-legend/dark-river/)
- `STORY.md` v2 (25 shots, times are estimates); `lines.json` (27 lines, N D G S; `say` = spoken spelling); `vo/Lxx.wav + .words.json` (the board takes its times from them).
- `design/DESIGN.md`: the deacon, Faxi, people, the red coat, sets + views, light, shared pieces (7), corrections to the art (8). `design/look-board.jpg` = all five pictures.
- `design/DEACON-V2.md` + `design/codex/v2/` = the drowned man (replaces him in every older picture; `v2/key-I1-v2.png` = frame 0, `v2/key-I2-v2.png` = shot 7, with the corrections in DEACON-V2.md). `design/codex/`: `deacon-sheet.png` = Faxi's truth only; `key-I4.png` (the grave), `key-I6.png` (the door), `key-I8.png` (last frame). Not for the build: HOOKS.md, SWIPE-REVIEW-1.md, *-v1.*.

## Reuse
Stock woman, man, child (`plait` + `nightshawl`), `life.mjs` live() + chain() (hair, mane, coat), talk.mjs, light.mjs, hold.mjs, finish.mjs, `runDeep`; walls, herbs and hearth of `legend-yule-sets.mjs`; riding contacts of `legend-erlking-people.mjs` (numbers only).

## New (into the library, never one-off)
Creature `folklore/cast/deacon.mjs`; horse `folklore/cast/faxi.mjs`; the red coat with its states; running water; sets `dark-river-ride`, `-churchyard`, `-door` + bank entries; stock hair `plaitsLong`, garment `peysa`, child palette `faxa`; the hug from behind (riding, standing, both role orders).

## Must hold
1. Frame 0 and the last frame are the same camera, moon and head places, roles swapped. 2. The skull reads at 180 px in frame 0; it is clean bone: no flesh, no blood. 3. He is truly frightening and has the biggest detail budget of the film, and he is ALWAYS tender: the smile is loving, no snarl, no lunge. He never blinks and always drips.
4. The spade is seen by 8 s, "dug for two" is heard by 28 s. 5. The far bell opens his hands (shot 9) so clearly that everybody expects the bell to help. 6. Shot 13 ends very close on his fist in the red cloth going under: the ending rests on this picture. 7. The snow lifts BEFORE the farmhouse opens (14).
8. The torn sleeve stays on her RIGHT arm (the near arm in key I1; older notes say left) from 13 to the end; the coat he brings back has one sleeve. 9. The footprints go three steps away, turn, and end at the coat: one still, clear picture. 10. The open grave with one pressed and one smooth pillow is in the last shot.
11. Simple hands, all figures, all close-ups. 12. The red coat is the only strong red. 13. "Garun" is said by him alone; everybody else says Gudrun. 14. END on a whole frame, cut on the second bell stroke. 15. svg under 700 KB a frame.
16. Music: Icelandic fiddle, low strings, langspil colour, one frame drum; never hum; the dance tune is his love theme. No old PotatoBrawl sounds (Jonny, 22 Dec, on the Doppelganger). 17. Cover: Codex paints it whole with the title in the scene; own idea: seen from above, an open grave with two snow pillows, one of them pressed, the red coat lying in it, the title cut into the snow beside it by a spade.

## Next 3 steps (T2)
1. Design wave: start with the coat, Faxi, the sets and the hug on the stock bodies. Opus codes him, the hug, the coat and Faxi; grey-box the three sets beside the keys; builders: water, grave states, bell, stock slots. Shared strip through the gates; ONE fresh check; ONE fix batch, blocking items only.
2. Shot spec from STORY.md + views + vo times; the designers code the movement, as in the Kuntilanak.
3. One check pass + one Sol frame round -> one fix pass -> mix -> farm -> 1.08x -> delivery (cover, post pack #folklore #animation #iceland or the legend tag, ledger row, improvement loop, clip PR waits "merge it"). Not back to back with Black-Eyed Children (both have a door at night).

## Voices
All 27 lines are in `vo/` (78.7 s of speech at 1.0x), measured (speech score, pitch, words read back), **not heard by anyone yet**: Jonny judges by ear in the finished video.
- D = ryn-ref (pitch 105-128 Hz), soft: L16 and L27 are dull (0.2 % of the sound above 3 kHz): lift the treble 4-6 dB in the mix. S = zoe-girl-C. L17 is a shout with some hiss: a gentle de-esser.
- Weakest reads by the score: L22, L26, L08. If one must be re-read: branch `voices/dark-river`, `voice-job.json` with at most 8 ids (11 lines on one runner ran into the 45 min limit).

## Running
- Nothing from T1.
