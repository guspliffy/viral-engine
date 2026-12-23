# Tailypo (USA, Appalachia): delivery, 23 Dec 2026

WATCH: `/mnt/project-files/videos/folklore-legend/tailypo/final/tailypo-1.08x.mp4` (102.1 s, 1080x1920, 30 fps, subtitled, posted speed 1.08x). Post text: `POST-PACK.md`.
Cover: `/mnt/project-files/videos/folklore-legend/tailypo/cover/tailypo-cover-9x16.jpg`, painted whole by Google's tool, first of two tries; moved up 50 px so the eyes stay clear of the app's text. Small flaws: the letter P lies loose, the clawed hand has one finger more than in the film.

## Gates
- limbgate PASS (127 findings, all looked at and intended), framecheck PASS (1103 samples, 0 warnings), wordcheck PASS (28 lines), opening check PASS, sound check PASS.
- precheck on the finished film: no fails, 229 notes; the ten biggest pose jumps looked at one by one, all planned moves or cuts.
- framematch (tool of PR 571): 1103 finished frames against fresh drawings, 0 off. The farm film has all 3308 frames.
- Mix: -14.0 LUFS, -1.3 dBTP at 1x (posted file -14.4 LUFS, peak -1.8 dBFS); every line 7 dB or more over the rest; 54 main effects within 23 ms of their picture.

## Changed in the one check and fix pass
- Design check: 15 points, all done. Frame check: 12 points, all done (living tail as one S, the haft, Pa on his knees, Pa's grip on the quilt, Ada stands from the first frame of 21a ...).

## Left over (named, not hidden)
- 5b the caption covers the hand on the beam; 22b the caption touches Pa's beard and left fist.
- 16a once it stands upright only one eye at a time fits the crack.
- 12b the blanket's hem doesn't lift. 21a a small neck patch at Pa's collar. 26 her hand hides the middle of the fur strip.
- Ada's sobs are left out: no clean real recording.

## For Jonny's ear (nobody has listened)
- Thump of the stump (slit drum, wood block, hand pat): soft enough, scary enough? The squeal in the jump (pig, cat fight, lion, scraped guitar).
- The low bows: do they hum? Music under "I ate it." and "He's lying!" The voice through the door (L16). "Ow!" (L27). The fiddle.

## Stock
- Used: movement base bodies for Ada and Pa, stock dog three times (four.mjs), snow and fire pieces, horror sound shelf.
- Added: `base/people/tailypo.mjs` (Ada, Pa), optional `coat.paint` hook on the stock dog, cabin set with nine views (`legend-tp-cabin.mjs`).
- Video-only: the Tailypo (monsters stay unique), scene files, board, mix.

## Improvement loop
- Test of this video: a warm lie as the hook to the ending. Verdict only after posting: 45 % left at 10 s, no drop at 38-50 s, rewatches, comments that argue about Pa.
- Movement base (#567): worked, two people from it, no new limb code for ordinary poses. Sound shelf (#563, #568): used throughout; Jonny's ear decides.
- Next fix (own small pull request): the scene files export the times of their picture hits, the mix reads them. Here the first mix guessed about ten times and they were moved by hand.

## Cost (get_session)
| Part | Target | Actual |
|---|---|---|
| Story + look (own thread) | - | not found in the hand-off |
| Build thread, at 23:16 Berlin (start of the render) | $88 | $49.74 |

The build cost was not measured per phase. Time: 13:59 to about 23:55 Berlin, with two usage limit pauses of about 7 hours together, so close to 3 hours of work.
One farm render; one of its 20 machines hung while it was being set up and was started again.
