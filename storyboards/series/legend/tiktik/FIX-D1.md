# Tiktik draft 1: director fix list (2 Dec 2026, before Jonny sees the draft)

Source: director read of draft1/stills-v1.jpg + stills at s1@0.02, s4, s22@0.8, s23@0.6, s24@0.6, s25.
Frame 0 (s1) is right: keep it. The night-1 attack (the climax of the first half) does not read: the roof-underside
views are an abstract dark teal triangle with a tiny gap, a 60 px hand and a hairline tongue. That is FIX 1.
For this round the builder also owns `tools/svg2d/lib/legend-tiktik-sets.mjs` and `legend-tiktik-people.mjs`
(the lib builder is done); every existing call keeps its output (frame 0 and the sheets are approved).

FIX 1  SHOTS 3, 4, 22, 23, 24, 24b, 29 (+ the gap in 26, 27)   (source: director stills)
WRONG: the camera sees the roof underside from far below at a steep angle: teal sky-like fill, gap ~40 px, hand ~60 px,
  tongue 2 px; nothing scary is readable on a phone.
DO: add `TS.roofClose(t, o)` (screen-space close-up, its own function, no camera maths): the thatch underside fills the
  top 70 % of the frame, drawn like the top band of held-face-v3 but big: 7-9 overlapping nipa leaf rows (each 90-120 px
  tall, scalloped tips pointing down, nipa/nipaS alternating, hash wobble), 2 bamboo rafters (60 px thick) and 1 purlin
  crossing, lit warm amber from below (lamp, #ff9a24 at 0.35 on the lowest rows) fading to dark #1a1020 at the top; the
  bottom 30 % = the top of the mosquito net (pale mesh, its tie strings going up) so the viewer knows it is above the bed.
  The gap at (540, 640): params `gap` 0..1 (0 = closed seam, 0.4 = a 170 x 55 px slit, 1 = a 460 x 320 px torn hole
  showing the night sky #0e1f4a with a teal rim #5affd0 on the torn leaf tips), `dip` 0..1 (leaves around the gap press
  down 40 px), `dust` 0..1 (14 flakes 8-14 px falling, ALSO at gap 0), `blood` 0..1 (smear on the left torn leaf, 120 px).
  Use it in: s3 (dip pulses on each TIKS entry, dust), s4 (gap 0.4, a yellow eye in the slit: iris 46 px wide, pinpoint
  pupil, faint glow 80 px), s22 (gap 0, the leaves bulge down 0 -> 40 px over the 2 s silence), s23 (`T.clawHand` scaled
  so the hand is ~380 px from wrist to claw tips, coming DOWN through the gap, claws hooking the leaf
  edges, gap 0.15 -> 1 over the shot as the hand pulls them apart; dust burst), s24 (the tongue from the gap toward the
  net: 16 px wide at the gap narrowing to 9 px, #6a1424 with a wet highlight line #ff8aa0, slight waver, a drop at the
  tip; its length grows from 0 to the frame bottom over the shot), s29 (gap 1 torn, blood 1, slow push).
  s24b and s25 stay in the room view but the tongue is drawn 10 px wide (same colours) and its tip ends 50-70 px above
  Lia's belly with the drop; in s26 and s27 the gap shows the clawHand at room scale (hand >= 140 px) so the bolo has a
  target.
DONE WHEN: a 360x640 phone sheet of s3, s4, s22, s23, s24, s29: hand, eye, tongue and torn gap each readable at a glance.
DON'T TOUCH: shot times, captions, frame 0, sound.

FIX 2  SHOT 9 (FACE_EDGE)
WRONG: 24 % of Sela's head is cut by the frame.  DO: keep the zoom, move the framing so her whole head is >= 40 px
inside the frame and her hand above the belly stays in frame (lower cy or pull back to 0.9 x).  DONE WHEN: framecheck
passes 9.

FIX 3  SHOT 26 at the swing
WRONG: the bolo and the claw hand never meet.  DO: the hand (FIX 1, room scale) hangs in the gap; the blade's tip path
crosses the wrist at the hit frame (overlap 0-10 px), 3 dark-red flecks + 6 leaf bits fly from the contact for 0.25 s;
`tk-bolo-swing` + `tk-shriek` on the hit frame.  DONE WHEN: 12 fps strip of 26 shows blade on wrist on one frame.

FIX 4  SHOT 27
WRONG: nothing whips up; the gap is empty.  DO: frames u 0-0.3 s: the hand and tongue snap UP out of the gap (ease in,
fast), then leaves and dust rain (dust 1) on Lia, she gasps (mouth open 0.6).  DONE WHEN: strip of 27.

FIX 5  SHOT 34 (held face) luminance
WRONG: mean 15.8 %, 60 % near-black after grade + vignette (approved held-face-v3 is lighter).  DO: no `TS.grade()` on 34,
vignette at half strength; keep the v3 colours; target mean >= 22 %, near-black <= 35 %.

FIX 6  SHOTS 13 and 40b: walking (the API exists now)
DO: 13: Sela walks AWAY down the path, `T.walkLegs(phase, "b")`, 2 cycles over u 0-1.3, root moves up-screen and scale
1 -> 0.82; at u 1.3 she stops, at 1.45 her head turns back over the shoulder (0.35 s), the smile drops at 1.9 (her line
"She'll come for the baby tonight"). 40b: she walks past the window outside left -> right, view "q", 1.5 cycles,
head turned toward the window, smiling. Feet planted in stance (no slide).  DONE WHEN: strips of 13 and 40b.

FIX 7  SHOTS 32a and 40: person cut by the left frame edge
DO: shift each framing so every person is fully inside (>= 30 px margin) or fully out; keep the zoom.

FIX 8  confirmations of the builder's own picks
5a: blink ONCE (lid closes u 0.45-0.55, opens by 0.65) because the story beat is "the eye blinks". Shot 33 headTurn 6 deg:
OK. Shot 21 white 0 -> 1 over u 0.1-0.6: OK. Claw poses/timings in 23/27: replaced by FIX 1 and FIX 4.

After the fixes: stills sheet v2, the phone sheet of FIX 1, strips of 13, 23, 24, 26, 27, 40b; re-render draft
(draft1 overwritten as tk-draft1b.mp4), framecheck. Report under 30 lines.
