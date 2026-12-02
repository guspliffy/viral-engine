# La Mano Peluda: FIX-LIST-R2 done in draft 5 (2 Dec 2026)

One line per item of `FIX-LIST-R2.md`. DONE / PARTLY (+ why, + what was measured). "Measured" means a number from the code or a pixel measure;
"looked" means checked by eye in the 12 fps strips (`draft5/strips/`) at full size, and the sheet at phone size. Draft 5 = 47.88 s, same as draft 4.

## 1. Heads and arms attached
- 1.1 DONE: Tomi's head is redrawn in front of the quilt in every shot (the hem no longer covers the chin) with a green collar band under it: 15 px-units (0.95 head widths) wide, 5.3 high (0.3 head). Looked: 0a, 6a, 6b, 7a-7c, 8c, 9a.
- 1.2 DONE: in 8a the Tomi head (shadow, shoulders, neck, hair) is not drawn at all. Looked: no hair sliver in 8a.
- 1.3 DONE: 6b draws nothing of his arm above the hem (it lies along his side under the quilt for the whole shot).
- 1.4 DONE: a shirt yoke (width 6.8 k, the sleeve width) runs from the collar to the sleeve root, drawn after the quilt, and the sleeve starts on it, so no quilt lies between sleeve and shirt. Looked: 7c, 8c. The overlap is the full cap, not a measured 20 %.
- 1.5 DONE: in 8c the arm folds back from the same shoulder over 0.5 s (u 0.40 to 0.93, ease-out) after the release; it ends lying along his side on top of the quilt (not over his head); 9a starts in that pose. Looked.
- 1.6 PARTLY: her neck and collar are drawn again after her near sleeve (7c, 8c, 9a, headLast). A neck wedge shows in 7c (31.7 s); in 8c at her furthest lean it is a thin strip. Not measured against 0.15 head. (9a: see 1.7.)
- 1.7 DONE (follow-up A): 9a draws the neck behind the sleeve (neckBehind), so no neck wedge sits in front of the sleeve; looked at 12 fps strip, full size and 360 px.
- 1.8 DONE (v3, coordinator's shape): neck and purple collar are behind the blanket; the top edge has a shallow soft sag, 0.55 head wide (11 k), 0.07 head deep (1.5 k), the sides blending into the hem over 0.15 head (3 k) each side (cosine, no walls), following the blanket's real top edge (highest point of the hem band or the mound). No dark outline: only a thin pale hem-edge line and a 20 % soft shadow on the collar under the edge. A thin collar sliver with a little neck above shows in 5b, 9b; in 4a, 5a and the far shot 10a the cloth covers up to the nose / the chin is below the sag, so the sag shows no collar. Looked at full-size stills and the 5b strip; head height taken as about 21 k, not measured on screen.
- 1.9 DONE: 11b/12a: curved neckline (U, 0.2 head deep), short tapered neck, the head drawn after the trunk, and two sleeves with hands along the mattress at the sides of the torso. Looked.
- 1.10 DONE: 11a neck 6.4 k high (0.35 head), top width 85 % of the bottom, the collar flares from its base to the pyjama top.

## 2. Captions
- 2.1 DONE: 0b caption at x 270 (upper left, y 260), clear of the leg and cuff. Looked.
- 2.2 DONE: 7c caption between the faces (x 600-680, y 330 or 230); framecheck: no caption over a face, the hand or a grip.
- 2.3 DONE: 6a caption left of the calf (x 270, font 61 px so the two rows fit left of the leg; the house size is 74, this one line is smaller).
- Framecheck after the moves: only the two 7b FACE_EDGE lines of draft 4 (intended hands-only insert) are left.

## 3. Opening timing and light
- 3.1 DONE: the 2a-to-2b cut is at 7.50 s (2a 2.50 s, 2b 2.50 s); the drum hits do not move.
- 3.2 DONE: the screen lift is 0.22 (0a, 0b), 0.28 (1b), 0.38 (1a), 0.40 (2a), 0.42 (2b). Measured darkest 3x3-block (120 px) mean luma at 2.5, 2.8, 3.4, 3.7, 5.5, 6.5, 7.2, 7.9, 8.0, 9.5 s: 29.7 to 33.2 (0.6 s: 29.0, 1.5 s: 31.2, 4.3 s: 32.7). Cost: the opening is flatter (lower contrast).
- 3.3 DONE (coordinator's call): 1b keeps the hand as three fingertips at the bottom frame edge, lower left (x 44/108/172), cropped so 30 px show at the start and 50 px at the end (requested 35-45 px at the middle; range slightly wider), rising 20 px over the shot, staggered 3 frames; no tip shape inside the frame on the quilt. Looked at strip 1b.
- 3.4 DONE: brow inner ends move toward the middle and down over the shot (frown 0 to 0.95), the mouth oval closes to a pressed line by 4.6 s (press 0.1 to 0.8 of the shot). New kidHead options frown, press. Looked.

## 4. The grab, the tug and the sock
- 4.1 DONE: 6a: index appears at 25.32 s (frame 0), middle +2, ring +4, little +6, thumb +8 frames, each closing over 0.16 s; each tip fades in over 0.07 s. Looked: no finger appears wrapped.
- 4.2 DONE: 7a last frame: her wrist stops 0.10 m short of his forearm along the arm (measured, about 1 palm); 7b closes the gap over 0.3 s.
- 4.3 PARTLY: 7b/7c/8c use a hand drawn by the board (new, code-drawn): thumb on the near side, finger stubs on the near side and the tips come out beyond the far edge in 3 stages over 0.4 s, sleeve visible between thumb and fingers. The hand shape is crude (round palm, tube fingers) and bigger than the old one; at 30.3-30.7 s it still reads as a flat hand pointing at the arm before it curls.
- 4.4 DONE: in 7c her hips go back 0.15 m (hipBack, knees fixed), his body comes 0.06 m toward her, his leg angle goes 16 to 8 degrees, and the leg (hand + sock) slides 0.04 m toward his bed and back on each of 2 pulses (sin^2). Looked; the 0.04 m slide is about 12 px, small.
- 4.5 DONE: PULLC focal 1400 to 1320 (6 % wider). framecheck: no FACE_EDGE in 7c.
- 4.6 PARTLY: 8a opens with the hand round the cuff (gripAnkle); the grip travels down the foot with the rolling cuff for 1.2 s, then hands over to the pinch in 0.07 of the roll (about 2 frames; a faint double image of the pinch hand shows for those frames). The pinch direction now turns continuously: no crescent snap. The sock is still a bowed crescent while it hangs.
- 4.7 DONE: the hand + sock come down 0.5 s to 0.08 s before the cut onto the tiles with a contact shadow, capped at y 1560 so it stays in frame. The fingertips are the pinch fist's, not separate fingertips.
- 4.8 PARTLY: the sock bows and swings behind the hand and the walk is 14.5 cycles/s (was 6.5); hand and sock are in the dark by 35.1 s; the last frame still shows a dim sliver of the sock's tip. Fold lines where it touches the tiles were not drawn.
- 4.9 DONE: tomiDY 0 to -0.05 m over 0.26 s ease-out from 35.55 s; the shadow under his head grows (the dip); then the pant. 9a keeps -0.05.
- 4.10 DONE: the lifted quilt edge turns with the leg (up to 0.4 x the leg angle) and the dark slit fades out (opacity 0 at rot -20). Looked: 35.5-36.3 s one continuous edge.

## 5. The ending
- 5.1 DONE: a quilt corner spreads from the knee over the foot (cover 0.3 to 0.82 of 9a), her fist follows its edge; the foot is covered at 36.9 s and stays covered at the cut.
- 5.2 DONE: 9b starts with her head and braid 0.1 m toward the aisle (+x), settling over 0.6 s ease-out.
- 5.3 DONE: one hem track: 10a slide ends at 0.45 (was 0.40), 11a starts at 0.45 and goes to 0.60, 11b starts at 0.60 and goes to 1.6; the same z in all three.
- 5.4 DONE: 11b and 12a use the frontal head (turn 0.12 sin, lookY 1) like 11a, so the eyes keep looking down and do not jump to screen right.
- 5.5 DONE: each heel has its own dent (two dark ellipses) at the heel, placed at the foot and moving with the curl; the old ovals are gone.
- 5.6 DONE: 12a: left foot draws back 0.12 m over 0.5 s from 46.3 s, right foot 3 frames later.

## 6. Small
- 6.1 DONE: 3c starts at scale 1.1 about (540, 1000), the end state of 3b; both sides of the cut use the same camera. Precheck still lists the 12.57 s CUT_POP (the intended shadow sweep).

## Left as is (not touched)
S12, S16, S17, S19, S20, S21, S22, S30, S31, S38, S39, S42, S43 as listed in `FIX-LIST-R2.md`.

## Precheck of draft 5
See `draft5/PRECHECK.md`. New WARN lines vs draft 4: 6a 25.43 SNAP (the index tip's first frames, intended), 10a 41.37 SNAP (the hem starts to slide, intended). Draft 4's intended lines are unchanged.

Follow-up windows re-rendered and spliced (crf 17): 3.8-5.0, 16.3-24.8, 36.2-40.2, 40.2-42.9 s; final 1437 frames, 47.88 s. Precheck: 12 findings (2 FAIL = 7b intended as draft 4, 10 WARN all marked intended; new vs the first draft 5 report: 5b blink before the 24.83 cut).
