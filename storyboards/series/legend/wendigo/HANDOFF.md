# HANDOFF: legend-wendigo (The Wendigo; Ojibwe, Cree and other Algonquian peoples; recipe A, all code)

A new thread reads this file + its card `docs/rules/cards/build.md`, nothing else; `docs/series/folklore-paper.md` by section when a step needs it.
**STATUS: LOCKED 22 Dec 2026 10:31 Berlin. Story v2, hook 1, ending "None", look. Build may start; no reader first (his choice).**

## Where
- Thread: T1 story + look ("Write the Wendigo story"), 22 Dec 2026. No build branch yet; start `wendigo-video` from the latest `origin/main`. `voices/wendigo` is a throwaway voice branch, never merge it.
- PC jobs: at most three Codex jobs at once over all threads; ChatGPT weekly allowance stood at 86 % used on 22 Dec (resets 26 Dec ~23:42): plan the cover and the one Sol round for that.

## Decisions
- 08:43 Jonny (cmsg_01YCKTvBCTSRKePBnonvhTQZY2UKsbVQJMVBmx48gVxXp9): "i like them all ... music to be very important and supportive of the scenes ... create or relieve tension ... slightly different approaches to each video".
- Director: a slow burn, night by night; the monster's note = first note of Dad's lullaby; no drums; the family is an ordinary Ojibwe trapper family ~1930; what the meat is stays unsaid; no blood.
- 10:31 Jonny (card cmsg_01YCKTvBCTSRKePBnonvhTQZX95hX9pSaeRZbXa9Y4tU5P): "Lock, build now without a reader". The card told him: the build starts today, about $80-110 by guess, and if the community objects later we may have to redo or drop the video.
- So nobody from an Ojibwe or Cree community has checked it: say so in DELIVERY.md, keep the care list below strictly, and never write in the caption or anywhere that the community approved it.

## The test this video runs (say it in the ledger row)
Slow burn with growing music. Compare with the other four of 22 Dec: viewers left at 3 s and 10 s, and where they leave. Gives hints, not proof (the legends differ too).

## Files (/mnt/project-files/videos/folklore-legend/wendigo/)
- `STORY.md` v2 (32 shots, music cue per shot); `lines.json` (33 lines, N K B D); `vo/` = the picked takes; `design/DESIGN.md` = creature in numbers, people, set + views, light, music pieces (section 5), shared pieces, corrections to the art (section 8).
- `design/codex/`: dad-sheet = truth for Dad; key-I1 = frame 0; key-I3, key-I6 = mood + scale; key-I7.try2 = morning light. Not for the build: HOOKS.md, SWIPE-REVIEW-1.md, *-v1.*.

## Reuse
Stock child x2 + stock man (human Dad), `fine: true`, pose library (hide under a blanket, `pair hugChild`), talk.mjs, light.mjs, life.mjs live() + chain(), finish.mjs (steam as mist, embers, castShadow). No bank set fits: ONE new set.

## New (into the library, never one-off)
Creature `folklore/cast/wendigo.mjs` (Dad at g 0-3); set `wendigo-cabin` + bank entry; stock: child hair short braids, garments mustard sweater with a `sleeve` number, wool skirt, big shirt + braces; props pot + lid + blanket, tallow candle (long / short / stump), wooden bowl with rings, lard tin, knife.

## Must hold
1. Frame 0: his face a hand's width above the bowl, back hard on the beams, moving by 0.4 s. 2. He is kind in every frame: never a snarl, claws, antlers, blood. 3. Candles 5 long / 5 short / 5 stumps / 0, no lamp anywhere. 4. Lights over the lake 2 -> 1 at 22 s -> 0 on the second candle.
5. Josie's sleeves get shorter by scene; the new mark a clear hand above the old one, nothing above it before. 6. The eye blinks BEFORE he speaks. 7. The tuba plays once (68 s). Silence at 22-26, 59-61, 92-95 s, wind too. 8. He opens his mouth himself.
9. The blue patch on his LEFT elbow, also on the giant. 10. Hands: one simple shape with a thumb, also in the close-ups. 11. Plain cloth and wood, nothing that imitates Native patterns. 12. Music: no drum, no hum, no chant. 13. END on a whole frame. 14. `export const HEAD` with the Inter font in board.mjs unless PR #525 is merged.
15. Cover: Codex paints it whole, title in the scene; own idea: the door frame fills the picture, the marks climb it, a huge grey face looks in sideways from above, and WENDIGO is cut into the wood with the same knife.

## Next 3 steps (T2)
1. Grey-box the cabin with Dad in it beside key-I1 (his size in the room is the biggest risk), then the design wave: Opus codes `wendigo.mjs`, the bent back, the finger ring, the long arm; builders: stock slots, props, counters. ONE fresh check, ONE fix batch.
2. Shot spec from STORY.md + views + vo times; the designers code the movement themselves (Kuntilanak way); composers only after the fix batch (Lusca lesson).
3. One check pass + one Sol frame round -> one fix pass -> music pieces + mix -> farm -> 1.08x -> delivery (cover, post pack #folklore #animation #wendigo, ledger row, improvement loop, clip PR waits "merge it").

## Voices
All 33 lines in `vo/`, every word heard right by Whisper. Measured clean (voiced share and DNSMOS), nobody has listened yet. New on trial: the brother = zoe-girl-E (teo-ref came out whispery), Josie = zoe-girl-C. Put L31, L25 and L26 on the list Jonny judges by ear.
The giant's lines (L22-L24, L26) stay unpitched; a double bass plays under them.

## Running
- new reads of L07 (dull), L31 (unclean) and L33 (cut at the end): T1 swaps them into `vo/` on 22 Dec before ~11:15 Berlin and then sets this line to "nothing". Everything else can start.
