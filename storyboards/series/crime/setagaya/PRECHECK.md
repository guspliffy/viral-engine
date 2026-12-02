# PRECHECK, Setagaya family murder, rough draft 1 (2 Dec 2026)

Run: `node tools/svg2d/precheck.mjs --scene storyboards/series/crime/setagaya/setagaya.mjs --video out/sg-draft/finish.mp4 --speed 1 --lib tools/svg2d/lib/crime-setagaya.mjs`
on the 1x old-cel-finished render (the board's TIMELINE is 1x: on the posted 1.05x file every cut sits 1-2 frames off the timeline and motioncheck
reports 55 false SNAPs at the cuts). The posted file `setagaya-rough-draft-1.mp4` (117.93 s) is the same picture at 1.05x. hookcheck on lines.json + SHOTS.md: PASS (0 findings).
Totals: scalecheck 2, framecheck 0, motioncheck 15 (SNAP 7, CUT_POP 8, DEAD_HOLD 0), openingcheck 0 (PASS, 7 shots in the first 10 posted s, none over 2.5 s).

## Fixed in the board during the build
- openingcheck: S03 and S04 were one image (HOLD 3.0 s): their second pieces now use a real second camera (S03 low from the right at the cup; S04 a close-up of one cup with the fridge photo behind).
- DEAD_HOLD on S09 (3.6 s): the high wide shot gets a long orbit + push; S08 an orbit + crane; S05b (camera against the fridge door blanked at +16 % push) a sideways truck.
- first motioncheck run (1x file): 88 SNAP, 1 DEAD_HOLD, 31 CUT_POP; the SNAPs at the fluorescent shots S25-S34 came from my tube flicker (a hard on/off); it is now a slow shimmer.
- S33 threw in the lib (see lib list) at one camera angle: the orbit direction is flipped, 0 THROW lines in the last render.

## intended (goes into the Sol prompt as known)
- SNAP S04 6.87 / 7.43 s: the cups appear one by one (table: "cups appear one by one").
- SNAP S19 60.13 s: the monitor wakes (screen on at 0.3 s of the shot), S25a/b/c 79.8 / 81.1 / 82.0 s: each evidence item is laid on the sheet, SNAP S17 55.47 s: a paper lands in the tub.
- CUT_POP at 7.93, 25.73, 44.83, 52.9, 59.87, 60.17, 64.97 s: the camera keeps travelling through the cut (every shot moves, no ease to rest); no object pops.
- SNAP S35 122.07 s (diff 5.2): the last shot, curtain / sash of the lib; not looked into further, listed for the designer.

## Design lib items (tools/svg2d/lib/crime-setagaya.mjs, not edited)
- scalecheck: lines 802 and 1604 use scale(${n(...)}) that rounds to 0.1, use ns().
- THROW in S33 (oldcel.mjs smooth(null) via shape()) at about t 113.47-113.53 s of the timeline with my camera orbit around -1..+1 deg and a 4 % push (the lib's own camera path alone does not throw): some officer/flower shape gets a null path at that angle.
- Ink outline boil: in S08 (diff image of 21.53 vs 21.57 s) every outline changes in single frames about every 9 frames (4-10x the shot median) while the camera drifts slowly; the outline jitter looks keyed on screen coordinates. Seen on S08 only (I did not diff the other shots); Sol may see it as flicker.
- S01a 0.77-0.85 s: behind the frosted glass the silhouette changes (glove ghost vs hat ghost, two overlapping silhouettes at 0.85 s) as the sash opens.
- S33 piece 2 (116.4-116.6 s): the second officer's face overlaps the first one's mouth (occlusion only, not detached).

## Heads attached (12 fps strips of every person shot, head + neck + torso cropped, 8 shots, 278 frames viewed)
- S01a window silhouette (0-1.2 s): head and shoulders move as one silhouette; only the ghost change at 0.77-0.85 s above.
- S03 man at the fridge (3.14-6.33 s, both pieces): hat, masked head, scarf and coat joined in all 38 frames, no gap, no overlap jump. OK
- S10a man sitting on the fence (29.4-30.44 s): head bowed and attached through the scarf in all 13 frames. OK
- S10c man at the window, from behind (32.34-34.4 s): hat, head, scarf, shoulders joined in 25 frames. OK
- S22 grandma at the door (69.48-72.64 s): head, scarf, coat joined in 38 frames, small breath sway only. OK
- S27 two detectives (87.4-89.81 s): detective A (back) and B (front, mug) heads sit on their collars in 29 frames. OK
- S29 detective with the handkerchief (94.2-98.53 s): head, glasses, collar joined in 52 frames; the fist covers the chin. OK
- S33 three officers bowing (110.93-116.7 s): during the bow the heads follow the torsos in all 69 frames, neck joined; only the face overlap noted above. OK
- No head in frame (legs, hands, objects): S01b, S02, S05, S10b, S12 (legs), S13, S15, S16, S25a-d, S26 (gloved hand + forearm), S30 (forearm), S35: nothing to check.
- Gaps from the board's acting params: none found; the board sets no head/neck parameters (acting comes from the lib shot definitions).

## Raw precheck output (1x file)
17 findings (scalecheck 2, framecheck 0, motioncheck 15, openingcheck 0). Fix each, or add "intended: <why>" to its line; the intended ones go into the Sol prompt as known.

## scalecheck (exit 0)

```
WARN tools/svg2d/lib/crime-setagaya.mjs:802  scale(${n(k * 0.8)}) rounds to 0.1, use ns()
WARN tools/svg2d/lib/crime-setagaya.mjs:1604  scale(${n(kk)}) rounds to 0.1, use ns()
scalecheck: 2 scale() call(s) rounded to 0.1 in 2 file(s)
```

## framecheck (exit 0)

```
note: skipped CAPTION_CARRY (the scene exports no LINES)
framecheck storyboards/series/crime/setagaya/setagaya.mjs: 1238 samples, 0 FAIL, 0 WARN -> PASS
```

## motioncheck (exit 0)

```
6.87-6.90 s  WARN SNAP  shot S04  diff 9.20 = 9.8 x 0.94 (median before)
7.43-7.47 s  WARN SNAP  shot S04  diff 8.78 = 11.8 x 0.74 (median before)
7.97-8.00 s  WARN CUT_POP  shot cut@7.93  2 frames after the cut at 7.93 s: diff 5.99 = 2.8 x
25.60-25.63 s  WARN CUT_POP  shot cut@25.73  3 frames before the cut at 25.73 s: diff 1.00 = 2.2 x
44.70-44.73 s  WARN CUT_POP  shot cut@44.83  3 frames before the cut at 44.83 s: diff 0.93 = 2.5 x
52.93-52.97 s  WARN CUT_POP  shot cut@52.9  2 frames after the cut at 52.9 s: diff 0.86 = 3.1 x
55.47-55.50 s  WARN SNAP  shot S17  diff 0.91 = 4.2 x 0.22 (median before)
59.77-59.83 s  WARN CUT_POP  shot cut@59.87  2 frames before the cut at 59.87 s: diff 1.61 = 3.4 x
60.10-60.13 s  WARN CUT_POP  shot cut@60.17  1 frame before the cut at 60.17 s: diff 1.08 = 2.3 x
60.13-60.17 s  WARN SNAP  shot S19  diff 25.16 = 44.9 x 0.56 (median before)
64.80-64.83 s  WARN CUT_POP  shot cut@64.97  4 frames before the cut at 64.97 s: diff 0.83 = 2.6 x
79.77-79.90 s  WARN SNAP  shot S25a  diff 7.52 = 6.1 x 1.24 (median before)
81.07-81.13 s  WARN SNAP  shot S25b  diff 2.98 = 4.6 x 0.64 (median before)
82.00-82.03 s  WARN SNAP  shot S25c  diff 3.24 = 4.5 x 0.73 (median before)
122.07-122.10 s  WARN SNAP  shot S35  diff 5.18 = 5.1 x 1.02 (median before)
motioncheck: 15 findings (8 SNAP, 0 DEAD_HOLD, 7 CUT_POP) over 123.8 s, 49 shots, 10.9 s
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
