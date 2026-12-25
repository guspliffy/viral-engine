# HANDOFF: legend-unquiet-grave-redo ("Who is crying?"; The Unquiet Grave, England; recipe A, all code)
A new thread reads this file + `docs/rules/cards/build.md`; the folklore paper by section when a step needs it.
**STATUS (25 Dec 2026, evening): story v12, 82.2 s posted. It replaces the 88.3 s and the 52.4 s film of the same day (kept in the project files as final/88s/ and final/52s/). See DELIVERY.md there. The clip PR #621 waits for "merge it".** Look: the old film's people and cottage, liked by him on 22 Dec; only the new parts are designed.
## Decisions (Jonny, 25 Dec, Berlin)
14:35 "lets redo a potential flop from our list and turn it into a potential hit. this way we have everything prebuilt already and just need to change the story and some scenes" · 14:39 this film · 14:47 "Who is crying?" · 14:51 ending "The hole in his hand" · 17:18 "still we should aim for 90-120sec but still keep it interesting" · 17:20 "Hide her" (card) · 17:24 "Yes, build it" (card) · 17:29 "Yes, draw the changes" (card) · 18:28 "Cut about 6 seconds" (card: the scene under the table) · the same day: "the feeling should be that the time flies while watching", "sharable moments". On the old film (22 Dec 22:28): "i like it alot also the characters are well designed" = keep Rose, Tom, Nell and the cottage as they look.
## Files (/mnt/project-files/videos/folklore-legend/unquiet-grave-redo/)
STORY.md v12 (35 pictures, 82 s; older ones STORY-v2 to -v11; last column = what exists) · lines.json (18 lines, voice base names). Old film: ../unquiet-grave/ (DESIGN.md = Rose's three stages, sheets/, sound/). Code on main: legend-unquiet-grave (cast rose-*, ug-heads/bodies/hands/closeups, set unquiet-grave-home, score script).
## Reuse and new
- Long film: `tools/svg2d/lib/legend-ugr-hide.mjs` holds pictures 30 to 44, 14, 15, 17 (under the table, creeping hair, night with the onion); the rest is in `legend-ugr-scenes.mjs`. Shot order = the list in make-timing.py.
- Reuse: all three people, cottage bedroom + kitchen + door, tear, hole, light through holes, onion, knife, candle, the fiddle tune that loses notes. No churchyard this time.
- New: moth; Tom's chest with holes; grey Tom (starts at the lips); hand with one big hole, seen from above; the coffin second; Rose bending between Tom and Nell; the last picture (tear, hand, lips in one line). Nearly every shot is a new staging, so count on new boards, not on old shots.
- Rose: stage 2 in the bedroom, stage 3 from the kitchen on (she changes in the dark of picture 12). Holes round, uneven, never a tight pattern. No blood.
## Must hold
1. Her hand is already closing at frame 0. 2. Every drip: a hole in Rose AND Tom's hand at his chest, nobody points at it. 3. His eyes are dry in every shot. 4. Nell never looks at him or reacts before "Tom?". 5. The moth fills the picture and is clearly dead. 6. The hole in his hand is big (120 px+) and in the same place at 42 s and in the last picture. 7. Picture 17: after the match no sound for a second before the line; the chair with the band only from the word "Tom" on. 8. Last picture reads without sound: tear, hole, lips, one line from top to bottom. 9. Rose kisses cheeks only, Nell isn't hurt on screen. Tom sits or leans at the bed's edge, on top of the quilt.
## The test this video runs (ledger row)
A guessed flop with the same people and sets, retold: danger in every picture, one twist, no explaining. Goals on TikTok: 53 % left at 10 s, 60 of 100 viewers left at 20 s reach the end, shares above our average. Compare the measured cost with the old build (~71 $).
## Posting
Title and cover "Who is crying?"; #folklore #animation + one legend tag. Question for the caption: did Tom kill her by speaking to her? Not near Dark River. The old version stays unposted.
## OPEN
- Voices: all in project files vo/ (nobody has listened). A new line: make-timing.py lists what is missing as "draft".
