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

# Version 2, 2 Jan 2027: the new ending

WATCH: `/mnt/project-files/videos/folklore-legend/tailypo/final/tailypo-v2-1.08x.mp4` (100.8 s). Version 1 stays beside it. Same 28 spoken lines; everything up to 82.5 s is the same picture and sound.
- 24b (the two hug, it felt like the end) is out: two eyes stay in the gap, two thumps. 25a: on "it had given" the creature rises in front of Pa and the dogs, its eye turns to the bed. 25b: Calico growls. 26: the tail moves twice before Ada speaks. 29: no black, the last thump rings out.
- Gates: limbgate PASS, framecheck PASS (the one known caption at 26 s), purecheck 3266 frames PASS, framematch 1089 frames 0 off, mix check PASS (-14.0 LUFS). Farm: `--force` for the 2.7 s picture at 9 s, unchanged from version 1.
- One fresh viewer before the render. Gemini has not listened to this cut.

# Version 3, 2 Jan 2027: the calm moment at second 4 (the one to post)

WATCH: `/mnt/project-files/videos/folklore-legend/tailypo/final/tailypo-v3-1.08x.mp4` (100.8 s). Versions 1 and 2 stay beside it.
- 3b: the creature's yellow eyes come up behind its own back and look at us while the bare stump knocks (`face` in `stump()`, legend-tp-scene-a.mjs). 4a starts at 4.6 s posted instead of 5.1; cue `hush` keeps the acting on the old clock. Words and everything after that unchanged.
- Blind score, all three in one round: v3 76.3, v2 74.5, v1 72.1 (top hit from 74; the round was a bit kind, v1 had 69 and 71 before). Still lost: feels finished too early 3.6, danger never looks gentle in the first 20 s 3.6.
- Gates: limbgate, framecheck, purecheck (218 frames), framematch (1089 frames, 0 off), mix check PASS. Gemini has not listened to this cut.
