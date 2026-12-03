# Sol part 1 (gpt-6.2-sol xhigh on Jonny's PC, 3 Dec ~21:10 Berlin; pack branch tmp-sol-erlking-p1; VERDICT: FIX 22)
Times on the 1x timeline. Strips: out/legend-erlking/p1-strips/. Each item: Sol's words, then the director's DO.
Owner: erl.mjs / erl-p1.mjs; puppet lib only where named (P). DONE = its strip frame named in the report.

1. BLOCKING 2.26-2.85 shot 2: the king's profile snaps into a blue toothy grin for one sample, then back.
   DO: shot 2's head change uses only head-profile -> head-lure (no head-turn middle drawing), swapped on one frame under an
   E.tongue (3 tones, a 0.85) crossing the face for 4 frames, headRot eased so the rings align.
2. VISIBLE 6.06-8.23 shot 4: Lukas holds the same small smile through "Father... who is that?".
   DO: Lukas's face: mouth open "o" speaking on the line's word onsets (EP talk/mouth from the voice env, as K.talk), brows up
   (afraid), smile 0 from 6.0; blink at 7.0.
3. VISIBLE 7.48-7.65 shot 4: the pointing hand pops out beside his cheek, then the arm jumps to a rigid right angle.
   DO: the point = a proven reach: hand rises from the cloak edge over 0.35 s (7.30-7.65), elbow 150 -> 165 deg, never 90.
4. BLOCKING 16.60-17.93 shot 9b: the king's head drifts as one rigid piece, lips held through the whisper.
   DO: during his words ("Come with me, little one") swap head-whisper <-> head-lure on each word onset (aligned rings, swap
   on one frame), + head tilt +-3 deg and a 1.5 % breath scale at 0.4 Hz; hair/ribbons keep their own sway.
5. BLOCKING 25.93-26.10 shot 13: the father's forearm snaps down, glove drops off Lukas's wrist while the child's arm stays out.
   DO: father's hand stays on the wrist (gripTarget on Lukas's wrist) and both arms move together: the pull 25.45-26.10 eased.
6. VISIBLE 26.77-28.11 shot 14: the king stays bowed as fog covers his face; the straightening + smile is hidden.
   DO: fog band below his chin only (y > face + 140 px) from 26.7; he straightens (head pitch 18 -> 0 over 0.6 s) with
   head-lure (smile) clear.
7. VISIBLE 21.38-23.55 and 29.53-30.94 shots 11, 16: the horse gallops in place beside fixed landmarks.
   DO: wire the set's parallax scroll to the gallop speed (DESIGN-SETS gallop parallax table; shot 16 speed 5.0) so road,
   flowers and trees pass at the horse's speed; in 11 the roadside flowers pass right to left.
8. VISIBLE 2.10-4.25 and 15.08-15.90 shots 2, 9: a long straight strip joins the king's head to his shoulder: cut-out look.
   DO (P + board): neckLen 0.45 of now in shots 2 and 9, the neck bends (forward-neck hook as r2), collar/hair over the joint.
9. VISIBLE 15.90-16.08 shot 9: Lukas's face pops through the middle of the cloak while the fabric holds its shape.
   DO: the gap opens over 0.3 s (cover gap 0 -> 1 eased) and the cloak edge folds back with it.
10. VISIBLE 8.28-10.70 shot 5: the fingertips hang in the air behind the cover with a gap at the end of the reach.
   DO: from 9.88 the hand-rest lies ON the mound (contact, cloth dent 1.5 u as spec); before that the hand is in front of
   the cover layer, not behind it.
11. VISIBLE 24.20-25.19 shot 12: Lukas's reaching arm rises as a thin vertical strip through the cloak; glow swallows the hand.
   DO: arm comes out from the cloak opening (draw after the cloak), normal sleeve width; glow radius 0.6 of now, hand visible.
12. VISIBLE 34.74-36.22 shot 19: hands hold one overlapping pose at the horn; the grip + the father's hand closing over it don't read.
   DO: 34.8 boy's fist on the horn; 35.3-35.7 the father's hand moves over it from the right (eased) and closes; horn cap in front
   of nothing, hands separated by 30 px before the close.
13. VISIBLE 26.18-26.35 shot 13: a straight-edged teal overlay fades across the arms.
   DO: remove that overlay; the cloak edge is a drawn shape with a curved edge, no straight-edged alpha fade.
14. VISIBLE 35.72-36.22 shot 19: the boy's white breath appears at the far cheek and sticks to the hood seam.
   DO: breath puffs from the mouth point, drift forward-up and fade over 0.6 s.
15. VISIBLE 17.93-19.91 shot 10: cape and foreground tree hide most of the gold ring.
   DO: the gold ring in front of the cape, centred in the clear sky area, 1.4x size; no tree in front of it.
16. VISIBLE 19.91-21.33 shot 10b: the gold effect reads as one taut line tethered to the hand; the wrist wrap never takes shape.
   DO: the gold wraps as 3 loose spiral ribbons round the wrist (growing over 0.8 s), no straight tether line.
17. VISIBLE 21.38-23.55 shot 11: a featureless orb rises; the petals don't read.
   DO: ED.flower k x1.6, glow a 0.5 of now, petals open and visible while it floats.
18. VISIBLE 19.91 shots 10b, 13: the same petaled shape is already on Lukas's palm before the roadside flower reaches him.
   DO: no flower on any palm before 23.6 s (10b's palm is empty: gold only).
19. VISIBLE 12.69-13.68 shot 7: the crown rides low at the far right, easy to miss.
   DO: crown + head above the treeline, upper third (y 500-640), x 760, glow on, >= 130 px tall.
20. VISIBLE 31.01-33.26 shot 17: Lukas's pale fist is exposed against his scarf above the fold meant to hide it.
   DO: the fist under the cloak fold (fold drawn after the fist), only the glow leaks at the fold edge.
21. MINOR 33.35-34.68 shot 18: the lit window reads as a floating yellow dot.
   DO: E.farWindow with a small farmhouse silhouette (roof + wall, 120 px wide, M.sky2 dark) on the far bank around it.
22. MINOR 36.35 shots 16 -> 20: the amber light pool reappears on the empty road after the cut.
   DO: shot 20 has no lantern pool (no riders there).

After the fixes: part-1 checks (ERL_PART=1), new strips of the changed shots only (2, 4, 5, 7, 9, 9b, 10, 10b, 11, 12, 13, 14,
16, 17, 18, 19, 20) into out/legend-erlking/p1-strips-r1/, and the WAS/NOW proof: tools/svg2d/solcheck.mjs (read its usage)
with storyboards/series/legend/erlking/SOL-P1-answer.md; per item PASS/OPEN.
