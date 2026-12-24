# The rake or the broom (Pesta, Norway): delivery, 24 Dec 2026

WATCH: `/mnt/project-files/videos/folklore-legend/pesta/final/pesta-1.08x.mp4` (89.8 s, 1080x1920, 30 fps, subtitled, posted speed 1.08x). Post text: `POST-PACK.md`.
Cover: `cover/pesta-cover-9x16.jpg` in the same project folder, painted whole by Google's tool, second try (first one: rake teeth up). Small flaws: her hands have finger lines; the girl's broom touches the floor with its handle only.
What was settled for Jonny in the night: `CHOICES.md` in the project folder.

## Gates
- limbgate PASS (88 findings, all looked at and intended), framecheck PASS (970 samples, 0 warnings), contact and sound check PASS, purecheck PASS (194 frames).
- precheck on the finished film: 161 notes, no fault; the ten biggest pose jumps looked at frame by frame, all planned moves or the girl's bird-like head jerks.
- Opening check: two shots hold 0.2-0.3 s longer than 2.5 s (1 = 2.7 s, 3 = 2.8 s). Left on purpose: in both the picture changes completely inside the shot (the broom is turned; her head comes from the door to right before us).
- Render: 2910 of 2910 frames. Mix: -14.0 LUFS, -1.3 dBTP at 1x (posted file -14.2 LUFS, peak -1.7 dBFS); every line 7.6 dB or more over the rest; 40 main effects within 31 ms of their picture.

## Changed in the one check and fix pass
- Design: Pesta was rebuilt beside her painting before any shot (long neck, low head, half of the face black, rake teeth in the floor). Check of all designs together: 15 points, all closed.
- Frame check: 12 points, all done (red skirt behind the girl in 2, rolling eye in 8, dust in 11, bursting snow in 22, field stone and big hands in 25 ...).
- Found last: a toy horse on her hem had been rounded to a brown wedge in the last picture; repaired, and it became the next fix.

## Left over (named, not hidden)
- 8: the eye rolls, but its way is short. 4: the ash line is quiet at phone size.
- 33: the mother smiles where the painting laughs; no door light on the floor.
- 28: part of the boy's arm is hidden behind his head while he reaches.

## For Jonny's ear (nobody has listened)
- The girl's scream in 32 (a real hen's alarm call; no clean grouse recording exists on our shelf), the SWISH, the hiss of the twigs, the scrape in 13, the mother's laugh, the tune with all its voices in 27, "Mama?" (L14, the weakest voice line).

## Stock
- Used: movement base bodies for the girl, mother, father, grandfather, two children; snow, fire and smoke pieces; horror sound shelf.
- Added: `base/people/pesta-girl.mjs`, `base/people/pesta-home.mjs` (5 people), white grouse `cast/pe-grouse.mjs`, two log houses (`legend-pe-house*.mjs`), winter valley and birch forest (`legend-pe-winter*.mjs`).
- Video-only: Pesta (monsters stay unique), scene files, board, mix.

## Improvement loop
- Fix on test (#577, scene files export their picture hits): used here before the merge; 88 hits written by `make-hits.mjs`, 40 main effects within 31 ms of their picture, nothing moved by hand. Works.
- Test of this film: one gesture (the broom is turned round) carries hook, middle and ending. Verdict only after posting: 45 % left at 10 s, no drop at 44-52 s, rewatches.
- Next fix: `purecheck` (#590), waits for "add them".

## Cost (get_session)
| Part | Target | Actual |
|---|---|---|
| Story + look + voices (own thread) | - | $10.97 |
| Build thread | $88 | $74.38 at the last reading (07:10 UTC pause), about $80 with fix check, render and delivery (estimated) |

Together about $91, roughly 6-7 % of the weekly limit: over the target of 4 %. Why: 14 Opus runs; her whole body in the door was drawn twice (first by the text, then beside the painting that came later), and all six designers read the same long headers. Next time the painting of the monster is there before her body is coded.
Not measured per phase. Time: 02:03 to about 08:45 Berlin, with one usage limit pause of 3 h 25 min, so about 3 h 15 min of work. One farm render.
