# FIX-D1: known glitches in rough draft 1 (fix before Jonny sees it)

Draft 1 = commit 954138a6, `/mnt/project-files/videos/old-cartoon/crime-heist/draft1/` (shots-draft1.jpg, PRECHECK.md).
Target = SHOT-SPEC.md. No new creative choices: where this list says "per spec", the spec wins; where the spec is
silent, the smallest change that fixes the item. Out = draft 1b.

## Blocking (check FAIL or broken frame)

1. **23a empty grey frame**: lib throw (decal null) at t 60.3-60.8 in `tools/svg2d/lib/crime-heist-sets.mjs`; fix the
   lib (guard the null decal at its source), build 23a as specced, and run without `ALLOW_THROW`.
2. **openingcheck FAIL, shot 6 "SAME as 4" (r 0.71, 8.7 s posted)**: shot 6 must read as a new image. Keep its content
   (under the desk: the panic button), change scale and light: tight on the red button and the guard's hand near it,
   button large in frame, warm desk-lamp key instead of the cool blue wall. openingcheck PASS.
3. **36b taped guard with an open laughing mouth** (fear reads as a grin, against FABLE-CHECK F4): use the gasp or
   pant fear mouth from DESIGN-PEOPLE. Check 35b (older guard close-up): mouth neutral or tight, never a smile.

## Readability (frames that don't read on a phone)

4. **3a**: almost empty dark shoulder. Per spec; the subject fills at least a third of the frame and is lit.
5. **4b**: the frame corner reads abstract. Per spec; the cut canvas edge in the frame must read at once.
6. **17b**: gloves float with no arms. Use `gloveArm` so sleeves come in from the frame edge; shards fall, not hang.
7. **21c**: too dark; lift the grade until the empty frame and the glove read.
8. **25** "this room": empty wall with nothing to look at. Per spec; if the spec has nothing, slow push to the empty
   hook and the dust mark where the picture hung.
9. **32a car**: crude box. Wheel arches, windows with the two shapes inside, lit headlights, in the lib.

## Motion (motioncheck DEAD_HOLD + armcheck WARN)

10. **DEAD_HOLD 6, 21b, 23b, 27b, 28b**: add the smallest live motion: slow camera push 3-5 %, breathing, a head or
    glove move, light flicker where the set has one.
11. **armcheck WARN 3a (drop), 9 (reach), 21a + 28a (CROSS), 23a, 31b (tear), 33a (stairs arm)**: fix each arm;
    28a grips the bar with the hand on the bar's side without crossing the body. armcheck 0 WARN, or a written reason.
12. **Not built as specced**: 28b door close; 31a cassette drawn out of the deck; shot 5 guard head at (990,1404);
    shots 6 and 7 use the lib legs and knees, not simplified ones; shot 7 at most 2.5 s (hold rule).

## Sound

13. **Library sounds**: Jonny approved all sounds (12:30 Berlin, "all sounds are good"): set `PENDING = true`.
14. **Music pieces ending early** (P01, 02, 03, 06-15; P15 by 5 s): a take that ends up to 1 s early fades out on its
    own tail; more than 1 s early, chain that piece's take 02 behind take 01 with a 0.4 s crossfade, cut at the cue
    end with a 0.6 s fade. No looping of one take.

## Done means

- `gh-make.sh` without ALLOW_THROW; precheck no FAIL; armcheck + headcheck 0 WARN (or reason per shot); lengthcheck.
- Out: `/mnt/project-files/videos/old-cartoon/crime-heist/draft1b/` heist-draft1b.mp4 (1x, AAC), shots-draft1b.jpg,
  PRECHECK.md; strips of the changed shots in out/heist-strips.
- Commit on crime-heist and push. Report: per item fixed / not fixed + why; largest context.
