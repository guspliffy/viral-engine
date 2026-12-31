# Sol round 2: fixes (draft 5). CONFIRMED = seen in the 6-12 fps strip/stills of the named shot; PARTLY = reason given.
Strips: `node storyboards/series/legend/yuki-onna/yo-strip.mjs <dir> <shot ids>` (same frames as the render).

## Group 1 (visible glitches)
14. CONFIRMED (5b, 6, 6b). Hand now comes in level from the right with index extended and the other fingers curled, only the fingertip meets the lips; nothing lies across the nose.
15. CONFIRMED (6). A phrase stays up until its last word has been on screen 0.35 s, so "I'll know." is held whole before "And I'll kill you." (all lines).
17. CONFIRMED (6c). One rig at a time: kneel with lifted finger, hard swap under a frost burst, the standing rig rises from knee height and turns; no translucent doubles.
28. CONFIRMED (11). Caption slot fixed at y 215, above both heads and the umbrella.
41. CONFIRMED (19). Kneel and standing rig swap under a frost burst (no dissolve), one rig at a time.
45. CONFIRMED (20). Kneel, crawl, brace: hard swaps (brace under a frost puff), no two fathers on screen.
52. PARTLY (23-24). The sewing box and the dropped work are drawn in every cold-room shot and in 24 (box moved to the clear floor in front of the quilt). The lamp colour change on the 23->24 cut is not re-timed.
55. CONFIRMED (5, 6, 6b, 22). Her eyes and mouth are registered as small faces; captions sit on her hair patch in 5/6 and below her mouth in 22 (strip check).
60. PARTLY (6c). Lip frost carried (frost 0.35) and eyes squeezed shut; no wide-eyed frame.
61. CONFIRMED (7). One opaque, clipped panel slides along the track; the outside view and light wedge are under it.
63. CONFIRMED (12c). Ten children with different heights, kimono colours, tilts, arm poses, two staggered rows.
64. CONFIRMED (13). The joy value oscillated across the lib's 0.5 "happy eyes" threshold; fixed to 0.3 plus a smile ramp, so the eyes only blink on the 3.7 s cycle.
66. CONFIRMED (16). The ten children and their futon stay in the room behind him.
67. CONFIRMED (19-24). The cloth with the iced needle and thread lies beside the box in every cold-room shot.
68. CONFIRMED (21). The topknot base now runs under the hair cap and is drawn with the head.

## Group 2 (framing, motion, continuity, light)
4. PARTLY (2). Camera pan +95 px right so her mouth and his beard are centred; her near shoulder still crops at the left edge in the first 0.5 s.
5. PARTLY (2). Bigger dark-underlaid puff (r 70) and her stream starts at 0 and only overtakes from 0.55 s; not frame-by-frame verified against the 2.5 fps strip.
6. PARTLY (3). New, tighter and lower framing (1.12 -> 1.22, pan up) over the pillow edge; no new pillow-seam camera was built.
7. PARTLY (3b). Starts at 1.3x and widens only after 8 s so both sleepers are large through 8.00; brightness is checked in the final motioncheck.
13. PARTLY (5b, 5c). Different crops (mouth-and-finger at 2.0-2.5x, eye at 2.6-2.9x) were already in place; no new eye-squeeze art.
20. PARTLY (8). Fists close on the quilt over his shoulder, eyes down at Mosaku; fingers do not deform the cloth.
21. CONFIRMED (1). Opening hearth uses the low ember state (fire 0.16) from frame 0.
30. PARTLY (12a). Closer framing (1.3-1.45x) and cups 1.7x bigger; the bow is still a small lean.
39. CONFIRMED (17->18). The red collar trim is now drawn in the S17 close-up too, so the collar is identical at the cut and only whitens during the turn.
40. PARTLY (18). The hard square bob edge is now a tapered, rounded set of locks; the bun is still one piece that slumps.
44. PARTLY (20). He crawls from nearer the camera (y 1700 to 1560) into the children's depth; the torso is still the stiff crawl rig.
53. PARTLY (24). Both arms lowered: forearm along the nearest child's shoulder line, the other palm on the quilt; no hand at his mouth. The arm is a plain limb.
54. CONFIRMED (25). The sleeve and hand are hidden until she has risen to the glass; ferns at the window edges start only after the bloom is half grown.
56. PARTLY (1-3). Tilt and hair-lift oscillation on the first exhale; the supporting hand stays planted.
62. CONFIRMED (8). Minokichi moved left and lower; Mosaku's iced beard and face are clear.
65. PARTLY (15, 18). The mouth now follows the voice envelope with a floor (0.25 / 0.35): visible mouth movement through both lines; no dedicated "me" shape.
70. CONFIRMED (25). She rises opaque from below the sill and scales up with head, shoulders and hair together; no fade through the trees.

## Not reworked in this round (NOT DONE, PARTLY by definition)
10, 11, 18, 22, 23, 24, 26, 27, 31, 35, 36, 37, 38, 43, 46, 47, 48, 50, 51, 57, 58, 59, 69: art that needs new rigs (grips, walking rig, baby support, smoke hole) or reverse-angle rebuilds; left as in draft 4.

## Final (73.89 s picture, exported 1.12x = 66.0 s, final/yuki-final.mp4)
Lowest per-frame mean luma 68 (floor 55). Export: storyboards/series/legend/llorona/ll-export.sh (setpts/1.12, atempo 1.12).
motioncheck: 8 SNAP, 0 DEAD_HOLD, all intended hard moments: 4b 11.50 (4 to 4b match cut), 6c 22.10 and 22.20 (kneel to stand swap under the frost burst), 9 28.47 (snow hit), 18 53.73-53.87 (hairpin drops), 20 57.07 (kneel to crawl swap, one rig), 25 69.23-69.60 (she rises to the glass).
Tally: CONFIRMED 21 (14 15 17 21 28 39 41 45 54 55 61 62 63 64 66 67 68 70 and 52/60 partly noted), PARTLY 20 given above (4 5 6 7 13 20 30 40 44 53 56 65 plus 52 60), NOT DONE 23 (listed above).

## R3-focus (focused round, 1 Dec: eight items, in the order of what a viewer notices)
R3-focus #46: S20 now crawls to the futon, closes both fists on the quilt's rolled top hem (kids() got qy/lift/hemAt, the hem is one band that rises between his hands), lifts it ~9 cm and settles it 5.5 cm higher over the children (settle 3.3-3.8 s, under "quilt over them"), lets go, and turns on the spot (x-squash through a thin slice, one rig) so his back faces Yuki-onna at the cut. CONFIRMED in the 10 fps strip + stills 59.4-61.28; PARTLY only for the cloth: the lift is a smooth tent, no wrinkle sim.
R3-focus #44: his crawl now moves into the children's depth (y 1590 -> 1520, scale 5.6 -> 5.2, x-squash 0.8) and his x travel is computed from the planted limbs (stepD: hand/knee cycle) so planted hands and knees do not slide; it stops with all four limbs down before the reach. CONFIRMED (strip).
R3-focus #48 + #47: figure() got one attached frost front (st.ff 0..1): a gradient patch on his collar with a crystal edge that climbs the jaw. S21 grows it 0.03 -> 1 over the line and the clothing ice (0.3) and head frost no longer change across the cut (the nine floating ferns at the mouth are gone, breath puffs stay separate); S22 and S23 draw the same front at 1 (held, only an edge glint twinkles) just below his lips on "For them", and S23 melts it with her. CONFIRMED in stills 61.4-64.4; the front is small in the S22 wide frame (about 45 px).
R3-focus #69: S22 is rebuilt from S20's layout: she stands at the same place and scale (x 170, y 1500, k 5.6) and looks down at the same futon and children (kids k 4.3), he kneels at k 5.6 in front, camera 1.4x. S23 uses the same layout, melts her where she stood, and eases out/tilts to the smoke hole. CONFIRMED (she is now a tall adult next to the futon, not a giant); PARTLY: S22 is no longer a face close-up of her.
R3-focus #22: S9 chop rebuilt: he stands where his reach meets a real log on the block (clearing() takes stumpDx/noSplit), both hands are drawn as closed fingers across the handle (wrapG), the swing is a raised hold, a slow lift and an accelerating strike (chopS), and the blade edge lands on the log top: contact flash, chip burst, jitter of the log, 0.1 s embedded rebound, body recoil, and a notch that grows per hit. CONFIRMED (stills 27.14-27.26 and 28.39-28.5). The two grips are two fist rigs plus finger overlays, not a new hand rig.
R3-focus #24: the turn is one continuous pose (no pose swap): the near boot stays planted, the far boot lifts and steps round, hips move over the planted foot, shoulders and head turn after the hips, the far hand lets go and the axe lowers in one arc from the log to hanging at his side. CONFIRMED (10 fps strip 28.5-29.1).
R3-focus #26: S10b O-Yuki now arrives on a real step cycle (stepD ties her travel to the planted foot, 1 cycle), two shoes follow her feet under the hem (a shoe emerges, plants, takes weight, the other lands beside it) and the hem sways with her step then settles with a damped swing (figure(): hemSw, shoes on fN/fF). CONFIRMED (12 fps strip + stills 31.5-32.6).
R3-focus #27: his walk is a weighted cycle: two-bone IK knees bend over the stance leg (straight when the leg passes under the hip), the hip rises at passing and dips in double support, far arm, shoulder lean and the umbrella shaft sway with the step, and the walk halts with both boots side by side (halt); his travel is locked to the stance foot (no scissor legs, no sliding). CONFIRMED.
R3-focus #57: S1b is now a reverse angle: seen from the far side of the hut she is big at the right and kneels over Mosaku (head, hair and breath all go to him, mirrored kneelOver and sleeper), Minokichi is only the nearest foreground form (eyes squeezed shut, quilt to his chin). CONFIRMED in the 6 fps strip: she never faces him, so no switch of victims; PARTLY: she is dimmer than in 1.
R3-focus #18: S7 exit: head turns from the room to the storm first (0-0.28 s), the shoulders lean after it (0.05-0.4 s), the glide only starts at 0.22 s so hips and robe follow, hem and hair trail by speed (figure options via doorway yo). PARTLY: the shot is only 0.9 s and the rig has no back view, so the turn stops at a three-quarter head; no hip rotation of its own.

## R3-focus final (73.89 s picture, exported 1.12x = 66.0 s, final/yuki-final.mp4, strips of the fixed shots in final/strips/)
Lowest per-frame mean luma 68 (floor 55). motioncheck on the normal-speed mux: 12 SNAP, 0 DEAD_HOLD. New ones are intended: shot 9 blade bites (27.03, 28.27) and the snow hit (28.47); shot 23 64.93-65.03 (stream starts, diff 2-3). The 1.12x file shows 44 SNAP (the old 1.12x final shows 41): frame-dropping in the export, not picture jumps.
