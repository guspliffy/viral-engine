# HANDOFF: legend-two-mouths (The wife who never eats / Futakuchi-onna; Japan; recipe A, all code)

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else; `docs/series/folklore-paper.md` (v6) by section when a step needs it.
**STATUS: LOCKED; BUILD RUNNING from 22 Dec 11:15 Berlin (branch two-mouths-video). See Running.**

## Where
- Thread: T1 story + look ("Write the wife who never eats"), 22 Dec 2026. Branch: none for the build; start `two-mouths-video` from the latest `origin/main`. `voices/two-mouths` is a throwaway voice branch, never merge it.
- Models: Fable is out. Opus 5.6 designs and codes the creature (hair, mouth, her face) and checks the sheets. Sonnet builders only build.
- Codex on the PC: at most three jobs at once over ALL threads (8 GB RAM; 22 Dec coordinator). In T2: the ONE Sol frame round and the Codex cover.
- Build guess told to Jonny: $90-120. Targets: design 25 / board 35 / check 8 / fix 15 / delivery 5.
- After a Remote Control session this thread's folder tools stayed blocked; the folder thread copied the pictures in 2 minutes (ask the coordinator).

## Decisions
- 22 Dec 08:43 Berlin Jonny (cmsg_01YCKTvBCTSRKePBnonvhTQZY2UKsbVQJMVBmx48gVxXp9): all five legends; "id like music to be very important and supportive of the scenes and fitting the videos to create or relieve tension"; slightly different approaches per video; strong auditive and visual hook; the video rules.
- This film's approach: music too cheerful, the viewer knows her secret first.
- 10:15 Jonny (card cmsg_01YCKTvBCTSRKePBnonvhTQZGyjbp3jdhpzrJk1AQRZgBx): "Lock it: hook 1, ending 1, look OK". Story v2, hook H1 ("His wife never eats. Her hair does."), ending E1 (roles swapped, "Dinner is ready.") and the look are LOCKED. He said nothing about the tune sample, so the music is judged in the draft.

## The test this video runs (say it in the ledger row)
One tune in five states tells the story; wrong notes are exact. Compare 3 s and 10 s on TikTok with the other four of this set. A hint, not proof.

## Files (/mnt/project-files/videos/folklore-legend/two-mouths/)
- `STORY.md` v2 (38 shots, music column + music table); `lines.json` (28 lines; N W B H G); `vo/Lxx.wav + .words.json` (the board takes its times from them; estimates in STORY.md give way).
- `design/DESIGN.md`: creature in numbers, strand verbs, people, places + views, props, light, music and picture, corrections to the art (7), shared pieces (8). `design/codex/`: `wife-sheet.png` = creature truth; `key-I1.png` frame 0, `key-I2.png` dinner, `key-I4.png` tub, `key-I6.png` last frame.
- `sound/tune.py` + `koto-source.wav` = the melody as notes and the koto; `sound/dinner-tune.mp3` = the sample Jonny heard.
- Not for the build: HOOKS.md, SWIPE-REVIEW-1.md, *-v1.*.

## Must hold
1. Frame 0 and the last frame are the same camera and layout, roles swapped. 2. Frame 0: chewing sound and tune from 0.0, something moves by 0.4 s, man, mouth and rice ball read on a phone. 3. The drop falls from his nose straight into the mouth on the crown of her head.
4. The mouth has no eyes: it tastes and listens. Same lick in shots 3, 15 and 29. 5. Hair burns on iris in 9, 19 and 31, before it matters in 34. 6. The money box: on the beam in 1-23, in the tub 24-28, bitten in 29, gone after that (36-38 only a heap of coins). 7. His door is bare, the neighbour's has a thick bunch.
8. The tub and the empty long board are in the picture at dinner; the tub is gone from the wall in 22. 9. The strand moves only while he looks down (11). 10. She is lovely in every shot; never a hag, no blood, no wound, no fangs; the people are dignified. 11. Hands: one shape + thumb, close-ups too.
12. Music: two real silences only (16-18, 22-23); a deep string under the merry tune from 7; the last note never comes. Chewing, knife, steps, coins and selling land on the beat (+-2 f). Never hum, never synth, no sound that marks a movement, none of the old PotatoBrawl sounds.
13. The hair never reads as snakes. 14. Plain straw mats and plaster walls, not the patterned mats of the keys. 15. svg under 700 KB a frame; END on a whole frame; board has `export const HEAD`. 16. Cover: Codex paints it whole with the title in the scene; own idea: straight down on a rice bowl, the black hair spread round it like rays,
the lips of the mouth under the bowl, the title pressed into the white rice. Title on the cover may use the name Futakuchi-onna.

## Next 3 steps (T2)
1. Design wave: Opus codes `folklore/cast/two-mouths.mjs` (strand first, then mouth, then her three smiles); grey-box the BEAM layout beside key I1 and I6; builders: stock slots + moves, room, lane, path, marsh, props. Score from `tune.py` early, so `beat(t)` exists before the board. Shared strip through the gates; ONE fresh check; ONE fix batch, blocking items only.
2. Shot spec from STORY.md + views + vo times; then the shots.
3. One check pass + one Sol frame round -> one fix pass -> mix -> farm -> 1.08x -> delivery (cover, post pack #folklore #animation #futakuchionna, ledger row, improvement loop, clip PR waits "merge it").

## Voices
- All 28 lines are in `vo/`, every word heard right by Whisper. L18 and L24 are second reads; L18 ("My money!") was still dull and got a small treble lift (+6 dB from 2.6 kHz). The mouth (B) is drude-woman-3-clean, an older and deeper voice than hers. Nobody has listened yet: put L02, L12, L18, L21 and L24 on the list of sounds Jonny should judge.

## Running
- Wave 1 (22 Dec ~11:30 Berlin): W1 wife, H1 husband + neighbour, R1 room + props, O1 outside + iris (Opus creative-directors, briefs/), M1 score + mix (builder). Times are fixed in timing.json (make-timing.py), pictures in SHOT-SPEC.md, colours in LIB/legend-tm-look.mjs.
- Next: board.mjs (copy of Kuntilanak's), one fresh design check, one fix batch, then W1 and H1 compose the shots (house / outdoors), board wires them.
