# Red or blue? (Aka Manto, Japan): delivery, 24 Dec 2026

Clip PR: 615 (waits for "merge it").

WATCH: final/red-or-blue-1.08x.mp4 (84.0 s, 1080x1920, 30 fps, subtitled, posted speed 1.08x).
Cover: cover/red-or-blue-cover-9x16.jpg (Google painted it whole, title painted on the floor boards; the picture was moved up 78 of 1344 px so the title stays inside the profile grid; painted-original.jpg = untouched, try-1.jpg = first try, its sleeve ends in mid air).

## Post pack (TikTok)
- Title: Red or blue?
- Caption line 1: Red or blue? In Japan they say you must never answer him. The legend of Aka Manto, the Red Cloak.
- Caption line 2: Which one are you, the one who says red, the one who says blue, or the one who says nothing?
- Hashtags: #folklore #animation #akamanto
- Poll: Which one are you? / I say red / I say blue
- Playlist: Folklore. Slot: 11:00-15:00 Berlin (evening in Southeast Asia).
- Not next to Kuchisake-onna, Teke Teke or Don't take the cross.
- If someone asks: the masked man, the two colours and "say no" are the old school rumour; the one coat that is red outside and blue inside, and the ending, are ours. No year of origin (nobody knows it for certain).

## Yours to judge by ear (nobody has listened to anything yet)
- 1:12 "I don't want it!" (the last one): the weakest take, picked because it is the most urgent. A calmer, cleaner one is ready (vo/L25-spare.wav).
- 0:50 "I don't want it." (quiet, inside the cloak) and 1:03 "Thank you."
- Score and effects: thirteen times the same key clink means "he has moved"; does it read? The warm chord when he offers something.

## What the one check and fix pass changed
- Kiyo's arms at the door, her seat on the floor, her hands on the edge of the hole, her arm to the coat and both people's hands at the coat were redrawn.
- Rain on the faces looked like tears: gone, except on the caretaker's open eyes in his close-up and on hers at the end. That is the clue.
- The caretaker glides behind her without a step. She now follows the wet trail out of the door.
- The two girls: a new close picture of the empty sandals, because one picture stood longer than 2.5 s in the first ten seconds.
- Captions never hold the end of one sentence and the start of the next.

## Left over (named, not hidden)
- 0:17: her skirt goes from running to standing within one picture when she stops at the door.
- 1:02: her breath cloud passes over her hands while she takes the coat.
- 1:18: his keys rest on the empty sleeve for half a second before they fall.
- The cloth is a little flatter than in the painted pictures.

## Stock
- New and reusable: washroom with 8 views, school yard, gate, street with a lamp, buckets and wooden sandals (legend-am-room / -out / -props.mjs), two people on the movement base (people/aka-manto.mjs), a floor seat and hands that cling to an edge (legend-am-people.mjs).
- Video-only: Red Cloak (monsters stay unique), the coat, legend-am-scene-{a,b}.mjs, board, mix.

## Improvement loop
- On test, cuts inside a shot told to the checks (CUTS, merged today): worked. The farm stopped once before the render because a picture stood too long, instead of a new render afterwards. But motioncheck did not know those cuts.
- On test, purecheck before and framematch after the render: worked, 182 and 907 pictures, 0 faults.
- Next fix, pull request 616 (waits for "add them"): motioncheck reads the same cuts. On this film 21 findings became 15, the six that went were all planned cuts.
- Story test (for the next channel read): a question viewers answer, danger in the picture while it is explained. Goals: 45 % left at 10 s, no drop in the last 10 s.

## Gates
limbgate PASS (59 findings, all looked at enlarged, 0 open) · framecheck PASS, 0 warnings · purecheck PASS · framematch PASS (907 pictures, 0 broken) · opening check, sound check PASS · -14.2 LUFS, true peak -2.0 dB · one farm render, 3 of 20 parts redrawn · precheck 97 notes, no fails (final/PRECHECK.md).

## Cost (session meter)
| Part | Actual |
|---|---|
| Story, look and voices (own thread) | $11.86, measured |
| Build thread: design, 29 shots, check, fix, render, delivery | $54.82, measured 20:21 Berlin |
| **Total** | **$66.68, about 4.8 % of the week (limit 4 % = $56)** |

Why over: two design helpers were cut off by the usage limit and their work was finished by new ones, and four large Opus runs (two for the shots, two for the fixes). The first guess of $45 to $55 at delivery was too low.

Time: build order 15:38 Berlin, delivered about 19:55; about 2 h of that was a usage limit pause.
