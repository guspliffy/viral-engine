# Hide your teeth (Headless Mule, Brazil): delivery, 24 Dec 2026

WATCH: `/mnt/project-files/videos/folklore-legend/headless-mule/final/hide-your-teeth-1.08x.mp4` (108.0 s, 1080x1920, 30 fps, subtitled, posted speed 1.08x). Post text: `POST-PACK.md`.
Cover: `cover/headless-mule-cover-9x16.jpg` in the same project folder, painted whole by Google's tool, second try (first one: the Mule in the teeth had a horse's head, a bit much gum). Painted at 756x1344 and enlarged.

## Gates
- limbgate PASS (78 findings, all looked at and intended), framecheck PASS (0 warnings), same frame twice in any order PASS (69 frames), no broken numbers in any drawing, largest frame 626 KB.
- headcheck: 5 neck jumps, all meant (a turn, two cuts inside a shot, the swing in 20, the bridle torn off). handcheck 28 and cutcheck 12 notes: the largest looked at on the finished film, all planned moves or cuts to a new picture. motioncheck: 41 fast moves, no dead hold.
- contactcheck judged nothing: this film doesn't write its contacts into that list. Contacts were looked at by eye in the frame check.
- openingcheck FAIL on one point, left on purpose: at 5.1 s it sees two alike pictures. It is one shot, the girl awake in bed, and the firelight that races over her is the event.
- precheck in full on the finished film (with the next fix below, 2 min 17): 140 notes, no fault besides the opening note above; 9 of them are feet that point up a little in 5 shots (19, 22 the clearest).
- Render: 3500 of 3500 frames. Mix: -14.1 LUFS, -2 dBTP at 1x (posted file -14.3 LUFS, peak -1.7 dBFS); every line 6 dB or more over the rest; effects take their times from the picture.

## Changed in the one check and fix pass
- Faces rebuilt closer to the paintings (they were too old and hard), flames livelier, scar as a print across the palm.
- Frame check of the whole film by the director: 21 points, all worked in. The shadow in 11 turns into the Mule through a new path (it went through a plain column before).

## Left over (named, not hidden)
- 12: his cuff is boxy for 0.3 s. 16: his sleeves slip off as plain tubes for 3 frames; the jacket on the road is small on a phone.
- 25: old Rosa's lap is cut off by the frame. 24: the bridle twitches during the words "never told", not after them.
- 8 and 23: nobody laughs aloud, only the faces do.

## For Jonny's ear (nobody has listened)
- The crying (it must sound like ONE woman, young and old), the hooves, the guitar that stops in the middle of a note in 10, the orchestra in 17 and 20, the twitch in the chest, and the two short lines "He didn't." and "Grandma?" (cut out of longer takes).

## Stock
- Used: movement base bodies for all five people, voice base, horror sound shelf.
- Added: `base/people/hide-teeth.mjs` (the couple at 20 and at 80, the girl of twelve).
- Video-only: the Mule (`cast/hm-mule*.mjs`, `hm-bridle.mjs`; monsters stay unique), heads, places (`legend-hm-*.mjs`), scene files, board, mix, score.

## Improvement loop
- Fix on test (#577, the mix reads effect times from the picture): used here by hand before its merge, works: both scene files export their times and no effect was moved by hand.
- Test of this film: the answer is in the first line, its reason comes after 90 s. Verdict only after posting: 90 % at 3-5 s, 45 % left at 10 s, no drop in the last 10 s, and in 24 (the quietest stretch).
- Next fix: precheck runs its checks side by side (#607): 5 min 11 before, 2 min 17 after, same 140 findings; waits for "add them".

## Cost
| Part | Target | Actual |
|---|---|---|
| Story (own thread, get_session) | - | $4.68 |
| Build thread | $88 card target, 4 % = $56 | not measurable this time: get_session shows only $9.28 for the last part, the earlier parts and the helpers are gone from the machine. My estimate from the helpers' sizes: about $70 |

Together about $75 (estimate), roughly 5 % of the weekly limit: over the target of 4 %. Why: at least 11 Opus helper runs; the faces and the flames were built once from the text and again beside the paintings.
Time: 10:49 to about 15:30 Berlin, with a pause for the usage limit and 1.5 h until the look was approved (voices and timing ran meanwhile). One farm render.
