# Tiktik Sol round 1: director fix list (2 Dec 2026)

Source: SOL-R1.md (26 items, 3 BLOCKING). Every item is fixed; the "how" below is decided. Times on the 1x timeline.
Final delivery speed is now **1.17x** (Jonny, 2 Dec 21:49 Berlin), not 1.05x: tk-render/tk-mix keep building at 1x; the
speed-up is applied at the final join only. Look is frozen: no restyle, only these fixes.

FIX 1  SHOT 2 (2.49-4.73)  WRONG: Lia frozen. DO: breath 1 visible; eyes dart up toward the roof at u 0.3 (0.15 s) and
  back at 1.4; one blink at u 1.0; her hand on the belly tightens (grip 0.5 -> 0.9 over u 0.6-1.1, fingers press in);
  brow up 0.3 -> 0.7. DONE WHEN: strip shows 3 distinct changes.
FIX 2  SHOT 7  WRONG: foot slides up the ladder; she is on the porch before a foot lands. DO: `T.climbLegs` steps with
  alt 0/1 alternating, one rung per 0.55 s, the stance foot locked on its rung (zero drift), root rises only while the
  moving foot is in the air; the last 0.35 s of the shot: both feet planted on the porch deck. DONE WHEN: strip.
FIX 3  SHOT 8  WRONG: pot floats. DO: the neighbour sets the pot on the bench top beside Lia (pot base on the bench
  surface, contact shadow); hands leave it after it lands. DONE WHEN: pot base on the bench in every frame after release.
FIX 4  SHOT 9  WRONG: rigid arm; fingertips touch the belly. DO: two-segment reach, elbow 140 -> 165 deg as the hand
  travels; fingertips stop 25 px (at screen scale) above the belly outline, a clear gap to the end. DONE WHEN: strip.
FIX 5  SHOT 13 (29.7)  WRONG: head snaps back -> front. DO: the glance back turns the head over 0.35 s through a 3/4
  view (rear -> q -> front-q), shoulders follow 30 % of the turn. DONE WHEN: no frame-to-frame head jump.
FIX 6  SHOTS 15b and all night bed views  WRONG: a second salt bowl on the windowsill. DO: remove the sill bowl in every
  night shot (the salt LINE on the sill stays). The only bowl is Lia's, at its world spot from shot 15 on.
FIX 7  SHOTS 16b, 30 (and 18, 19, 21)  WRONG: Ben's fist apart from the bolo. DO: the bolo handle passes through the
  fist (handle centre at the fist centre, fist drawn over the handle) whenever he holds it. DONE WHEN: strips 16b, 30.
FIX 8  SHOTS 17, 17b  WRONG: the far Tiktik looks perched next to the house. DO: put it on the far tall acacia at
  Z 60 (tree line), screen x >= 780 or <= 300 so it is clearly beyond the village huts, 40-50 px tall, dark against the
  pale moon-lit sky band with a 3 px teal rim; the house stays big in the foreground. DONE WHEN: phone sheet reads "far".
FIX 9  SHOT 23  WRONG: claws pass through the thatch, the hole grows by itself. DO: claws are drawn IN FRONT of the
  leaves they grip; each hooked leaf bends and follows the claw (leaf tip displaced by the hand's pull vector), the gap
  edge follows the spreading fingers (gap driven by grip/spread, not by time alone); hand rot +-6 deg, grip 0.3 -> 0.9.
FIX 10 SHOTS 23 -> 24 (52.24)  WRONG: the hand vanishes in the same roof view. DO: the hand stays, gripping the hole's
  LEFT edge for all of shot 24 (claws over the leaf edge, as in the held-face sheet).
FIX 11 SHOT 24  WRONG: tongue hangs from open sky. DO: in the hole, the creature's face in shadow fills the upper 60 %
  of the hole: dark head shape #1a1020 with the hair mass edges, two pinpoint yellow eyes with faint glow, the lips
  (#6a1424) and a sliver of needle teeth; the tongue comes out between the lips. Use `T.heldFace` at a matching scale
  (k so the face is ~70 % of the hole width) with a darkness overlay 0.6, or its parts. DONE WHEN: tongue root inside the mouth.
FIX 12 SHOT 24b -> 25 (55.59)  WRONG: arm jumps, bowl appears. DO: Lia's arm stays across her belly in 24b AND 25
  (same pose at the cut), the bowl is visible at its world spot in both. DONE WHEN: cut strip.
FIX 13 SHOT 25  WRONG: tongue tip touches the belly. DO: tip stops 60 px above the belly outline (screen), the drop
  hangs from the tip; small 2 px waver. DONE WHEN: gap visible in every frame.
FIX 14 SHOT 26 (BLOCKING)  WRONG: bolo leaves his fist and floats at the roof. DO: the bolo stays in Ben's fist for the
  whole shot (FIX 7 grip). Make the target reachable instead: the claw hand reaches DOWN through the gap on its long
  arm (creature forearm visible, grey, from the gap) to a wrist height of Y 2.55; Ben steps to the bed edge and swings
  up from the floor, arm extended over his head; the blade tip meets the wrist at the hit frame (0-10 px overlap),
  flecks + leaf bits as before. Arm solved by IK from shoulder to fist; no part leaves the hand. DONE WHEN: strip 26.
FIX 15 SHOT 27  DO: Lia's gasp: at u 0.3 mouth opens 0.7, eyes widen, head lifts 6 deg, her hand presses the belly
  (grip 1) by u 0.6; breath faster (rate x2) to the end.
FIX 16 SHOT 30 (65.14-67.86)  WRONG: empty pillow. DO: draw Lia lying in the bed in the wide (same lyingLia pose and
  place as shot 31), awake, eyes open.
FIX 17 SHOTS 32 -> 33 (76.87)  WRONG: amber -> blue jump. DO: drive the night grade + lamp level by the 1x time T, not
  per shot: lamp 1.0 at T 69 easing to 0.55 at T 77, grade threat 0.5 -> 0.9 over the same span, so the cut carries
  the same level on both sides.
FIX 18 SHOT 33  WRONG: the look up barely registers. DO: headTurn 0 -> 22 deg over u 0.25-0.85 (ease inOut), eyes go
  fully up at u 0.2, brow up 0.8, mouth parts 0.2; camera push 1 -> 1.08 on her face.
FIX 19 SHOT 34  WRONG: the mouth does not speak. DO: lip-sync from L20 words.json: "Shh" = lips purse (mouth width
  0.6, open 0.1) for the word; "Don't wake him" = mouth open 0.15-0.45 per syllable (peaks on the vowels), closing
  between words; teeth stay visible as a sliver. Mirror for upside-down.
FIX 20 SHOT 35 (BLOCKING)  WRONG: elbow flips. DO: one continuous arm: the elbow stays below the torso line all
  shot, solved by IK from shoulder to the bowl; start pose = shot 34's last Lia pose, the hand slides 0.25 s to the bowl
  rim and closes (grip 1) by u 0.45.
FIX 21 SHOT 36 (BLOCKING)  WRONG: grip resets, salt pops along the whole path. DO: shot 36 starts with the same grip
  on the bowl as 35's last frame; the throw: bowl rises and tips (rot 0 -> 70 deg over 0.25 s), salt leaves the bowl as
  a stream: particles are EMITTED over 0.25 s from the rim and travel along the path to the face at ~2.5 px/frame
  spread, the bowl's salt heap empties as they leave; the flash/sparkle starts only when the first grains reach the face.
FIX 22 SHOTS 37, 37b  DO: the village wakes: camera wide enough to show the 3 far huts; their windows light one by one
  (`lights` 0 -> 1, 0.35 s apart, starting at u 0.3); dogs sfx on the first light.
FIX 23 SHOT 40  WRONG: lamp flare on Lola's face. DO: move the flare/glow centre 140 px away from every face (or
  lower its strength to 0.4 inside face circles); faces keep their normal light.
FIX 24 SHOT 40b  WRONG: gliding, then a sliver at the jamb. DO: body bob 2.5 % of her height at the step rhythm of
  `T.walkLegs` (even if the legs are hidden by the wall), arms swing opposite (+-12 deg), and she exits COMPLETELY past
  the right jamb 0.25 s before the shot ends.
FIX 25 SHOTS 41 -> 41b (102.72)  WRONG: scale snaps back. DO: 41b starts at 41's end scale and continues the same push
  (one continuous push across the cut).
FIX 26 SHOT 42  WRONG: drop freezes before the cut. DO: the drop keeps falling to the last frame and fills/leaves the
  frame on the final frame (grow to 140 px and pass the bottom edge at the last frame).

After the fixes: precheck clean (or intended), strips of every fixed shot and the cut strips at 52.24, 55.59, 76.87,
81.2, 82.1, 102.72; a per-item tick list with the strip path; draft as draft2/tk-draft2.mp4 (1x). Report under 30 lines.
