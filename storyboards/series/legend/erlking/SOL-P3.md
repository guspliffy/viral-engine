# Sol part 3 (gpt-6.2-sol xhigh, Jonny's PC, 3 Dec ~22:30 Berlin; pack tmp-sol-erlking-p3; VERDICT: FIX 28)
Sol's words: SOL-P3-answer.md. Director's DO per item (part 1's answers to the same kinds apply: head micro-motion
+ aligned head swaps, neckBend/neckUnder, no one-frame swaps, moves eased). Owner erl-p3.mjs; libs = BLOCKED question.
1 36: gallop from frame 1 (ph0 so legs are mid-stride, no held raised pose; hooves in frame from the start).
2 36: wrist frost max R 90 px in the wide; Lukas's face clear.
3 37: prying hand path eased, never above the fist (clamp y >= fist top).
4 38: Lukas's head shake (+-15 deg, 2 cycles) then turn into the coat (yaw to the father 0.4 s) while the king draws level.
5 39: neckBend + neckUnder on, neck 0.45 (as P1 item 8).
6 39: lure -> cold change under a 4-frame E.tongue with aligned rings; crown colour eased over 0.5 s, not snapped.
7 40 BLOCKING: shot starts with the king's hand 120 px off the sleeve; it seizes at 71.05 (eased 0.25 s); no face over the grip (head off frame or behind).
8 41: struggle: torso twists +-12 deg, the grabbed arm jerks 20 px at 2 beats, the king's grip follows (gripTarget).
9 42: remove the one-frame forearm fold (IK flip: fix the elbow sign).
10 43: Lukas's cheek in frame (camera +120 px toward it); the father's fingertips meet the frost; the cloak pull to the chest eased 0.4 s.
11 44: the king swells with micro-motion (tilt, ribbons, breath), head stays in frame (scale cap so the crown top >= y 80).
12 45: splashes AT each hoof strike point (from logFoot); frost forming on the stones (E.frost small, prog over 0.6 s).
13 46: the father's hat stays on his head (hat follows head anchor; no red oval: check the hat layer/colour).
14 47: horse neck swing amplitude max 15 deg, eased (no lurch).
15 48 BLOCKING: both riders on the horse (carry B) in the profile gallop.
16 48: the drag: gallop slows (gaitPhase rate x0.7) under the fog, then breaks away (x1.3) as the bands fall.
17 49: riders breathe/bob with their own phase (not one locked piece); the king's hand comes into view at the boy's eyes as written.
18 50/50b BLOCKING: the king's hand lands ON the fist (contact, hand-rest via handPose cover->rest) and rests there to the cut.
19 51: the gate opens as a gate (swing on hinges, angle eased), not a sliding/fading panel.
20 51-52: use EP.dismountMotion: 52 opens on the landing (as spec fallback) with the slide's last 0.4 s visible.
21 53: father's head moves independently (relief: head drops 6 deg, breath), Lukas's head rolls a little.
22 54/54b: Lukas talks on "Father... we're home" (mouth from the voice env), then still: mouth closed, smile 0, eyes open fixed.
23 54b: the fist in frame as the flare source (frame lower or fist raised); flare centred on it.
24 54b->55: warm farm light stays in 55 (yard lamp light on faces, M.warm a 0.5); no all-blue close-up.
25 55->56: frost continuity: the same frost (size + place) on the hood/cheek in 56.
26 56: mother's arms rise to her mouth over 0.35 s (eased).
27 57: the fist opens with giftClose close 1 -> 0 over 0.5 s (no fog swipe).
28 58 BLOCKING: the king's pale hand in frame from 104.6, fingers closing round the flower by 105.4, readable to the last frame
   (dark fog-shadow band behind, moon rim on).
Then part-3 checks, strips of the changed shots into out/legend-erlking/p3-strips-r1/, solcheck WAS/NOW proof (answer = SOL-P3-answer.md).
