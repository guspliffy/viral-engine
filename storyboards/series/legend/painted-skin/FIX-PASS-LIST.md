# Items for the ONE fix pass (collected while the board is built)
- p1a shots 1-2: use the new PS.skinHold(herAt) for the 0.9 hh skin offset (Fable X1); shot 1 elbow pop at 0.82 s (reachTo
  flip); shot 1 brush GRIP_GAP 16 px (creature hands.grip 0.70 vs logHand 0.50); shot 3 girl hairPin draws as a huge pale bar at k 900.
- p2b shot 20 (I8, image-ladder beat): the screen silhouette is tiny and reads as nothing. Match key-I8: camera so the paper
  screen fills most of the frame; the demon shadow big (her head + hunched back + hair ~ 60 % of frame height) leaning over the
  bed shape; claw goes down and comes up with a heart silhouette >= 120 px that pulses 1.0 -> 1.18 twice per 24 f.
- p2b shot 21: Wang's head reads as a severed head lying at the lower right beside the bed. He must lie IN the bed: head on the
  pillow, quilt to the chin, body under the quilt, eyes open; same bed position as shots 12/15.
- p2b shot 23: the drawn sword passes through his beard at 51.40: draw it out to the side, never across the face.
- SHARED LIB (layers.mjs hairPin): at close sizes (k >= 300) the hairPin draws as a huge pale bar across the whole head (p1a
  shot 3, p1b shots 4-5). Scale it with k like the hair loops: a slim white jade pin ~0.9 hh long through the loops, bead at one end.
- p1b shot 4: Wang reads as a small whole man standing in the hole. The story picture is WANG'S EYE IN THE HOLE: his face close
  behind the paper so the hole shows one eye + brow + part of his face (face ~1.6x the hole width), 1 stock blink.
- p1b shot 5: the split at her mouth corner is a speck (~30 px). Spec: tear >= 90 px long, 3 saw teeth >= 28 px each, green
  edge, opening over f10-24; it must read at once (image-ladder beat I4).
- p1b shot 6: Wang is ~70 px tall in an empty wide frame. Bring the camera in (Wang >= 300 px tall) so the run, the moon gate
  and the glowing study window with her still silhouette read on a phone.
- SHARED LIB (man.mjs head `scholar`): at back-3/4 yaws (~110-150) the head draws as a bald, featureless skin oval (p1c shot
  10, Wang from behind). Back and back-3/4 views must show hair (topknot + wrap, hairline at the nape), ear, no face oval.
- p1c shot 7: Wang's boots float as black blobs below him and the front-view run crosses the arms. Per the director answer:
  frame him knee-up (feet out of frame) for the depth run; arms pump at his sides, never crossed; the slim figure far behind
  must read for one moment under a lantern (>= 60 px tall, lit).
- p1c shot 8: the Taoist is hidden behind Wang. Stage Wang to the left, the Taoist at his stall to the right, both readable;
  Wang's hand clearly grabs the Taoist's sleeve.
- p1c shot 10: the whisk reads as an upside-down red tube; the hand-over must show the whisk's long pale hair swinging (I5),
  handle in the Taoist's hand, then in both of Wang's hands; whisk >= 350 px.
- Wang in bed (p2b 21, p3c 41, any other headInBed use): reads as a head next to a striped tube. Draw him lying under the quilt:
  head on the pillow, the quilt (bedroom quilt colours, folds) over a body-length lump to the chin; no striped bolster across him.
- p3c shot 40 (I12): no red glow. Story: something drops out of frame from her mouth, THUMP, then a warm RED glow pulses up onto
  her face from below (bright #ff6a4a rim under chin/cheeks, 1.0 -> 1.25 twice per 30 f, matching the heartbeat cue); her arms
  must not zig-zag: both hands press down out of the frame bottom, forearms straight and parallel.
- p3c shot 43: the mirror is small in frame; bring the camera in so the bronze mirror disc fills ~70 % of the frame width and
  Chen's reflection paints her brow with the jade brush, red tip clearly visible (>= 24 px).
- p3b shot 36: the madman's palm covers Chen's eyes and nose; keep it at mouth level (PALM_DY), never over the eyes.
- p3b shot 36: his palm goes to his NOSE (reads as nose-picking). Spit = palm to his MOUTH (below the nose), then out to her.
- p3b shot 37: the madman's arm wraps behind Chen's head to reach her mouth from her far side. Put him beside her on screen
  right, his arm in front of his own body reaching to just below her chin from the right; nothing crosses her head.
- p3b shot 39: Chen and Wang are tiny in a wide room; bring the camera in (Chen's head >= 160 px) so the crying and the choke read.
- p2d shot 28 (I10, image-ladder beat): the Taoist hides the demon. Use the PSKIN_ALT staging as the base and go further: camera
  closer, the Taoist at the left third (sword arm visible), the crone / slide-off / demon dropping to all fours in the centre-right,
  demon >= 700 px long on all fours, the skin pile and the falling brush readable; nothing overlaps her face.
- p2d shot 29: the screen silhouettes are small and the smoke reads as green lettuce heaps. Silhouettes big on the screen (her
  lunge ~ 50 % frame height); smoke = flat layered green-grey rolling shapes spreading over the floor (PS.smokeBurst, no leafy
  clumps), 9 shapes per DESIGN.
- p2d shot 30: the smoke stream is a thin green line from off frame; the cloud must be in frame left of the gourd and visibly
  shrink into it (stream 0.5 -> 0.06 wide), gourd jumps 3 times.
- p3a shot 32: Chen's head is cut by the right frame edge and Wang is not in frame. Frame Chen kneeling at the bed (whole head and
  shoulders in frame) with Wang's still face on the pillow beside her, then her turn to the Taoist.
- p3a shot 34: a big dark passer-by fills the foreground and the madman on the heap is a speck. The madman on his heap must be
  the subject (>= 450 px tall seated, centre), two or three small passers-by stepping around him, Chen arriving and kneeling.
- p1d/p2a shots 12-17: the whisk shadow sits at the paper's left edge (lib whiskDx 22) and the girl/demon stand on it, so the reach,
  the burn and the rip read weakly. Move the whisk shadow toward the door centre-left (o.whiskDx so it hangs ~35 % across the
  paper, clearly separate), whisk shadow >= 250 px; the girl stops beside it and reaches with a clear arm silhouette.
- p1d shot 15 / p2b 21 / p3c 41: Wang-in-bed (see the Wang-in-bed item) also here.
- p2a shots 16-17 (I7): the demon shadow is squeezed at the left paper edge and the rip does not read. Centre her shadow on
  the door (with the whisk moved), hunched, hair wild, both claws on the whisk shadow and tearing it apart in 4 f, 14 hair strands
  floating down past the paper over 40 f.
- p2a shot 18: the jade brush must be visible in the girl's hand (red tip, >= 150 px brush) as she stands smiling in the door.
- p2a shot 19: she walks toward the bed (3 steps toward camera, foot-locked) while Chen screams; the lamp falls and goes out on cue.
- (after L1) p2b shot 21: Wang still lies OUTSIDE the bed at the lower right (lib-root.jpg "21 board"). Place him on the bed
  (head on the pillow at the headboard, body along the bed with headInBed body:true), same bed spot as shot 15; eyes open.
- (after L1) p3c shot 41: keep the body along the bed (chin may point left), as on lib-root.jpg "41 bed-dawn".
