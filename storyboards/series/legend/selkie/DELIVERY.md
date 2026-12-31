# The Selkie's skin, "Dad hid Mom's skin.": delivery, 22 Dec 2026

WATCH: final/selkie-v2-1.08x.mp4 (88.8 s, version 2 with the usual narrator, 1080x1920, 30 fps, subtitled, posted speed 1.08x). Cover: cover/selkie-cover-9x16.jpg (Codex painted it whole:
the empty skin on the washing line between a nightgown and two socks, the title in the pattern of the fur, a child's hand holds one flipper).

## Version 2 (22 Dec 2026, Jonny: "we have no narrator here again is this on purpose? so far the narrator worked quite well")
- The usual storyteller (N, reaper-ref) reads the 14 telling lines; Inga keeps only what she says out loud (No, Mom / the counts / I need air, Mom! / Mom? / Mom... it's deep).
  Hook ("Dad hid Mom's skin."), story, ending and pictures are the same. He calls them Dad and Mom, as in the Kuntilanak.
- New clock from the new voices: 2.3 s shorter. All moves in shots 1-16 hang on their shot now, not on fixed times. New mix, new render.
- Version 1 (Inga tells it) = v1/ in the project files, commit 529deff9.

## Post pack (TikTok)
- Title: Dad hid Mom's skin
- Caption line 1: Dad hid Mom's skin. The Selkie, a legend from Scotland's Orkney islands.
- Caption line 2: Which one are you, give Mom her skin back or keep her home?
- Hashtags: #folklore #animation #selkie
- Poll: Which one are you? / I give the skin back / I keep Mom home
- Playlist: Folklore. Slot: 11:00-15:00 Berlin (evening in Southeast Asia, the channel's biggest audience).
- TikTok's "AI-generated" switch: on (the voices are synthetic).

## Yours to judge by ear (nobody has listened yet)
- The narrator (takes chosen by pitch, length and Whisper text) and Inga next to him.
- Mom's cry to the seals at 0:43 (posted time): a stretched real seal pup call, about 10 dB over the voices.
- Mom's "You'll learn, my love." twice (0:40 and 1:22), and the count that is cut off at "three" at the end.
- The drip is the clock of the film: a drop falls and is heard whenever the skin is near.

## What the one check and fix pass changed
- Film check by Claude at 4 pictures a second over the whole film (no Codex, Jonny 22 Dec): 7 points, all done: the skin's face when it comes back with
  eyes in it, Mom under water, the hide pouring out of the roof, two short moves, the hammer, the first drop.
- Night colours: hair, gown, skin and hide had turned the same lavender; they keep their own colours now.
- A second look at every arm, leg and hand the check had waved through as "meant" (after Jonny's note on Teke Teke): 18 shots repaired, among them
  Dad falling through the bed (now flat on the floor beside it), her far arm at the tub, the hammer cut by the edge, closed fists on cheeks.
- Captions break where a thought ends. Shot 4 got an inner cut (it stood 3.6 s in the first 10 s).

## Left over (named, not hidden)
- 0:14 the skin's head slides out of the roof very fast and is hard to read for a fifth of a second.
- 0:52 Inga's left fist closes in front of the dark hide, so the grip is hard to see. 1:02-1:05 Dad hammers mostly with his back to us.
- The tub seen from above is plainer than the painted picture.

## Stock
- New and reusable: girl, mother, father with simple hands, human-looking seals (cast/sk-*.mjs), the skin and the worn body (cast/selkie-*.mjs),
  sets selkie-cottage and selkie-bay (sets README). Video-only: legend-sk-scene-{a,b,bed}.mjs, board, mix.

## Cost (spend meter, get_session)
| Phase | Target | Actual |
|---|---|---|
| Story + look (own thread, before the pictures) | - | about $5.35 |
| Plan, clock, shot spec | in design | $4.6 |
| Design: 3 people, the creature, cottage, sea, music | $25 | ~$32.6 |
| Shots, coded by two designers | $35 | ~$13.5 |
| Film check + the one fix pass + the limb repairs | $23 | ~$9 |
| Render, delivery | $5 | ~$4 |
| Version 2: narrator, new clock, mix, render | - | ~$4 |
| **Build thread** | $88 | **about $69** |
| **Total** | | **about $74** |

Design over target: everything in the film is new (three people, one creature in five states, two sets).
Time: build order 20:16 -> delivery ~23:05 Berlin, with 28 minutes of usage limit in between. Version 2: 23:01 -> ~00:05 Berlin.

## Gates
- limbgate PASS (94 findings, each looked at again in the picture after the repairs), framecheck PASS (984 samples), opening check PASS, length ok. -14.3 LUFS, true peak -1.5 dB.
- 3 farm renders (the second for the repaired limbs, the third for version 2).
