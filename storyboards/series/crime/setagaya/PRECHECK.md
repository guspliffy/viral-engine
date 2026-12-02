# PRECHECK, Setagaya family murder, FINAL (Sol r1 fixes done; 2 Dec 2026)

Run: `node tools/svg2d/precheck.mjs --scene storyboards/series/crime/setagaya/setagaya.mjs --video out/sg-draft/finish.mp4 --speed 1 --lib tools/svg2d/lib/crime-setagaya.mjs`
on the 1x old-cel-finished render (the board's TIMELINE is 1x; the posted file `final/setagaya-final.mp4`, 117.93 s, is the same picture at 1.05x). hookcheck unchanged (lines.json + SHOTS.md untouched).
Totals final: 16 findings = scalecheck 0, framecheck 0, motioncheck 16 (SNAP 8, CUT_POP 8, DEAD_HOLD 0), openingcheck 0 (PASS). Draft 2 had 14. 0 THROW lines in the three render logs.

## Final-round findings (new vs draft 2), all intended
- 39.97-40.10 SNAP S12.3: the caption swaps "He ran up" -> "the" and the climbing foot swings up in one frame (the step); no camera or object pop (checked on 30 fps frames).
- 46.90-47.03 SNAP S14: the light under the parents' door goes out on "over" (Sol #20, 0.15 s ramp, with its switch click).
- 50.43-50.47 SNAP S16: the caption swaps "So he opened" -> "their" over a big close-up (the S16 arm work of 03bf582, not part of this round).
- 71.97-72.00 SNAP S22: the front door starts to swing open (Sol #28): the panel is redrawn plain brown with a dark gap behind it.
- CUT_POP 41.30 (cut@41.47) and 47.83-47.93 (cut@48): the new knife-pieces insert (Sol #18) and the S14 -> S15 cut, the camera keeps travelling through the cut as everywhere.
- gone since draft 2: SNAP S04 6.87 / 7.43 (cups), CUT_POP 7.97, 64.80, SNAP S17 55.47 (the checks no longer trip on them in this render).

## Heads-attached check, every person shot (frames at 360 px, full size where a face is shown)
- S01a (0.0-1.14 s): hat-and-shoulders silhouette behind the frosted glass, head on the shoulders. OK
- S03 / S03.2: hat, covered face, neck into the scarf and collar, spoon hand at the chin. OK
- S06: the lit-window shape, head on shoulders. OK
- S10a: head + hat on the neck, the body bent on the fence. OK
- S10c: head turned to the sash, neck into the scarf. OK
- S12 / S12.2 / S12.3, S13, S15, S16, S17, S19, S26, S30: arms / legs only, no head in frame. n/a
- S22: Grandma in profile, head on the neck + scarf, brow clear of the wall plate (moved up). OK
- S27: both detectives, heads on necks (collar + tie). OK
- S29.2: the detective, head on the neck, hanky at the nose. OK
- S33 / S33.2: three officers, heads on necks, caps clear of each other (staggered bow, back officer moved). OK

## Draft 1 findings, what was done (2 Dec, fix list 1-7)
1. scalecheck lib 802 / 1604: scale(${n()}) -> ns(). FIXED (scalecheck 0).
2. S01a 0.77-0.85 s (two silhouettes behind the frosted glass): the frosted-glass shadow (and the blurred palm) fade out over 0.70-0.77 s while the figure card in the open gap fades in; one body per frame (checked on the 12 fps strip). FIXED. Side effect: before 0.70 s the gap shows the sky only, the shadow body is seen through the panes.
3. S04 arm (6.4-7.5 s): shoulder (off the right edge) -> elbow at 40 % along, lifted 12 % of the arm length off the straight line -> wrist; a sleeve with a bend, a lit edge stroke on the top side, a few elbow creases, the glove on the cup lid. FIXED. The bend is on screen only while the hand is at the left cups (6.4-6.9 s); later the elbow is past the right edge. Visible arm length about 1.1-1.25 x the four-cup row width.
4. S08 ink outline re-jitter: NOT REPRODUCED as outline jitter. A second-difference of 40 consecutive frames (21.5-22.8 s) has no spike before or after; the diff spikes of draft 1 (21.57, 22.03, 22.40, 22.63 s) are one-level global brightness steps of the life-layer flicker rect (8-bit alpha steps), invisible. Done anyway as asked: S08 draws with `setInkStable(true)` (new opt-in in oldcel.mjs: the ink noise knot count comes from the seed, not from the line length on screen).
5. S33 officers: 0.5 m further apart along the gate line (0.25 m was tried: caps still touched at 115.6-116.5 s). Residual: in the second piece the camera looks nearly along the line, so officer 3's cap sits against officer 2's chin / cap at 115.6-116.5 s (touching, not covering the mouth). Bow phases were already staggered by 0.3 s.
6. S35 122.07 s SNAP: traced to the counter's warm light pool (pool3 at the counter) vanishing in one frame when its edge point reached the camera near plane; pool3 now eases out over the last ~8 frames. FIXED (motioncheck: no S35 line).
7. smooth(null) throw in S33: smooth(null) returns [], shape / poly / tube return "" for a null or <2 point path (oldcel.mjs, shared). Checked with the S33 orbit flipped back (flip 1): 0 THROW. FIXED, the orbit choice no longer matters.

## intended (goes into the Sol prompt as known)
- SNAP S04 6.87 / 7.43 s: the cups appear one by one (table: "cups appear one by one").
- SNAP S19 60.13 s: the monitor wakes (screen on at 0.3 s of the shot); S25a/b/c 79.8 / 81.1 / 82.0 s: each evidence item is laid on the sheet; SNAP S17 55.47 s: a paper lands in the tub.
- CUT_POP at 7.97, 25.60, 44.70, 52.93, 59.77, 60.10, 64.80 s: the camera keeps travelling through the cut (every shot moves, no ease to rest); no object pops.
- S33 second piece 115.6-116.5 s: officer 3's cap touches officer 2's chin / cap (camera nearly along the gate line).
- S08: no outline boil found; the 1-level brightness steps are the life-layer flicker.

## scalecheck (exit 0)

```
scalecheck: 0 scale() call(s) rounded to 0.1 in 2 file(s)
```

## framecheck (exit 0)

```
note: skipped CAPTION_CARRY (the scene exports no LINES)
framecheck storyboards/series/crime/setagaya/setagaya.mjs: 1238 samples, 0 FAIL, 0 WARN -> PASS
```

## motioncheck (exit 0)

```
25.67-25.70 s  WARN CUT_POP  shot cut@25.73  1 frame before the cut at 25.73 s: diff 1.08 = 2.3 x
39.97-40.10 s  WARN SNAP  shot S12.3  diff 5.64 = 8.3 x 0.68 (median before)
41.30-41.33 s  WARN CUT_POP  shot cut@41.47  4 frames before the cut at 41.47 s: diff 1.03 = 2.6 x
44.70-44.73 s  WARN CUT_POP  shot cut@44.83  3 frames before the cut at 44.83 s: diff 0.93 = 2.9 x
46.90-47.03 s  WARN SNAP  shot S14  diff 3.12 = 9.4 x 0.33 (median before)
47.83-47.87 s  WARN CUT_POP  shot cut@48  4 frames before the cut at 48 s: diff 0.80 = 2.2 x
47.90-47.93 s  WARN CUT_POP  shot cut@48  2 frames before the cut at 48 s: diff 0.81 = 2.2 x
50.43-50.47 s  WARN SNAP  shot S16  diff 11.94 = 12.0 x 1.00 (median before)
52.93-52.97 s  WARN CUT_POP  shot cut@52.9  2 frames after the cut at 52.9 s: diff 0.88 = 3.2 x
59.77-59.83 s  WARN CUT_POP  shot cut@59.87  2 frames before the cut at 59.87 s: diff 1.64 = 3.1 x
60.10-60.13 s  WARN CUT_POP  shot cut@60.17  1 frame before the cut at 60.17 s: diff 1.07 = 2.2 x
60.13-60.17 s  WARN SNAP  shot S19  diff 24.88 = 47.2 x 0.53 (median before)
71.97-72.00 s  WARN SNAP  shot S22  diff 3.09 = 4.1 x 0.75 (median before)
79.77-79.90 s  WARN SNAP  shot S25a  diff 7.63 = 6.1 x 1.24 (median before)
81.07-81.17 s  WARN SNAP  shot S25b  diff 2.94 = 4.7 x 0.62 (median before)
81.97-82.03 s  WARN SNAP  shot S25c  diff 3.24 = 4.7 x 0.69 (median before)
motioncheck: 16 findings (8 SNAP, 0 DEAD_HOLD, 8 CUT_POP) over 123.8 s, 52 shots, 11.1 s
```

## openingcheck (exit 0)

```
shot  1   0.00- 2.10 s (posted)  ok
shot  2   2.10- 3.05 s (posted)  ok
shot  3   3.05- 4.57 s (posted)  ok
shot  4   4.57- 6.10 s (posted)  ok
shot  5   6.10- 7.52 s (posted)  ok
shot  6   7.52- 9.05 s (posted)  ok
shot  7   9.05-10.95 s (posted)  ok
openingcheck: PASS (0 flagged shot(s) in the first 10 s at 1.05x)
```
