# What time is it? (the black car, Eastern Europe): delivery, 24 Dec 2026

WATCH: `/mnt/project-files/videos/folklore-legend/black-volga/final/what-time-is-it-1.08x.mp4` (87.2 s, 1080x1920, 30 fps, subtitled, posted speed 1.08x). Post text: `POST-PACK.md`.
Cover: `cover/what-time-is-it-cover-9x16.jpg` in the same project folder, painted whole by Google's tool, third picture: his arm fills the picture, three watch dials say WHAT / TIME / IS IT?. Small flaws: faint nails and finger lines on his hand.

## Gates
- limbgate PASS (38 findings, all looked at and meant), framecheck PASS (942 samples, 0 warnings), purecheck PASS (189 frames), contact, sound and opening check without a finding.
- precheck on the finished film: 89 notes, no fault; the biggest pose jumps looked at, all meant (minute hand, wheel, fast camera moves, his hand letting go).
- Render: 2826 of 2826 frames (one part drawn again: in 26 her hand jumped from the lid to the key); every second frame compared with a new drawing, none broken.
- Mix: -14 LUFS, posted file -14.3 LUFS, peak -1.7 dBFS; every line 7.5 dB or more over the rest; 24 main effects within 25 ms of their picture. Real silence in 13, 24, 25 and before the ending question.

## Changed in the one fix pass
Ten points (`fix/FRAME-CHECK.md`), all done: last picture (mouth stays open with the brass wheels, eight watches, whole hand), the man in the lift redrawn, the chin in 9 (looked like a brush), the arm in 6 hangs over the glass, closer view in 3b, her wrist in 10 and 19, father's hands in 14, wall clock and watch no longer tick on the same frame, snow at the bell. Two better voice takes (narrator lines 14 and 16).

## Left over (named, not hidden)
- 3b: the lowest quarter is plain black car door. 10: her hand hangs over the table edge. 19: Tomek's hand covers part of hers.
- 16: the shoes on the stone sit 3 dB under the music (the music has its own low blow on each shoe).

## For Jonny's ear (nobody has listened)
- The ticking in 7 (all his watches), the shoes in 16, the wheel in 24 and the silence after it, the window and his voice in 31, line 4 "Never tell him what time it is" (least clean take). Not found as real recordings and replaced by close ones: window casement, car on snow, hand-cranked window.

## Stock
- Used: movement base bodies for the family and the children; snow piece; horror sound shelf; VSCO 2 orchestra.
- Added: `base/people/black-volga.mjs` + `cast/bv-heads.mjs`, `cast/bv-people.mjs`, housing-block yard, facade and stairs (`legend-bv-yard*`, `-facade`, `-stairs`), flat with kitchen and hall (`legend-bv-home*`, `-hall`), clocks and watches from one function (`legend-bv-clock.mjs`).
- Video-only: the driver and his car (monsters stay unique), scene files, board, score, mix.

## Improvement loop
- Fix on test (#579/#575 family, the farm stops on a long picture in the first 10 s, with `CUTS`): worked, no second render; the opening check found nothing after it.
- Test of this film: a question every viewer can answer. Verdict only after posting: shares and comments per 1,000 views against Kuchisake (15.7 shares) and Huapi (2.0); 45 % left at 10 s, no drop in the last 10 s.
- Next fix: `openinghold` can be run by hand right after the timing (#610), waits for "add them".

## Cost (get_session)
| Part | Target | Actual |
|---|---|---|
| Story + look (own thread) | - | $7.83 |
| Build thread | $56 | $56.37 |

Together $64.20, about 4.6 % of the weekly limit: slightly over the target of 4 %. Most of it: four design runs, two scene writers, one mix run and two fix runs on Opus. Not measured per phase.

Time: 15:39 to about 20:00 Berlin, with one usage limit pause of about 2 h 10 min. One farm render + one part drawn again.
