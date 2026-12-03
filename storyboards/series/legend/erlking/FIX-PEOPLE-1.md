# FIX-PEOPLE-1 (director, 3 Dec, from people-turnaround-v1.jpg + builder 1's OPEN list)

Bar: the Krampus people (`/mnt/project-files/videos/folklore-legend/krampus/design/cast-in-sets-v3.jpg`, Resi in cell 33):
slim, cloth with folds, hands small, faces with shading. v1 reads as stick tubes with paddle hands. Spec = DESIGN-PEOPLE.md 3-5.
Files: tools/svg2d/lib/legend-erlking-people.mjs, storyboards/series/legend/erlking/ep-sheets.mjs (yours). Do NOT edit
tools/svg2d/lib/kit/* (another thread owns the kit): if a fault comes from the kit itself, write it under KIT in your report.

1. FIX Lukas's hood. WRONG: hood is solid black, a black teardrop on the back view. DO: the hood is the red coat's
   hood (DESIGN-PEOPLE 4 colours), with one shade tone, a dark inner rim round the face opening, fair hair locks
   showing at the brow as 3-4 soft curved strands (not triangles). DONE WHEN: front/3/4/back read RED at 360x640.
2. FIX the father's beard + hat. WRONG: beard is a black block with lines; hat ~1.6x too big. DO: beard per spec
   colour, shaped jaw outline with 5-7 strand marks and a lighter shade tone, mouth visible; hat brim width = 1.5x head
   width. DONE WHEN: face reads at 150 px head height.
3. FIX hand size (all three). WRONG: hands as wide as the thigh (HAND_SIZE warns). DO: hand length 0.75x the face
   (chin to hairline), width 0.5x hand length; if the kit has a hand scale, set it in the skin; else KIT note.
4. FIX arms + sleeves. WRONG: arms are straight untapered tubes, the father's read as bare white bones. DO: sleeves are
   garment over the arm with a cuff, taper to the wrist (wrist 0.6x upper arm), 2 fold marks at the elbow, rest pose
   elbows bent 10 deg; the father's shirt sleeves are covered by the cloak on the back and sides.
5. FIX the father's cloak. WRONG: a green inflated collar + an orange slab at the hips. DO: teal cloak hangs from
   both shoulders to mid-calf behind him, ochre lining shows only at the open front edges and the turned hem, 4-6
   vertical fold lines following ctx.J, the clasp at the throat; on the side view it falls behind the legs.
6. FIX the mother's lamp. DO: lamp handle in her right hand via the kit grip (computed contact, never by eye), lamp
   glow pool per DESIGN-SETS light "farm lamp".
7. FIX the poses sheet. WRONG: rider cells tiny + identical, saddle reads as a bench, face crops wrong, fist crops
   wrong. DO: one cell per mounted pose at >= 600 px figure height, each pose visibly different (as the spec lists);
   the placeholder saddle = a grey saddle shape with horn + cantle, not a bar; faces at 450 px head height centred;
   Lukas's fist at 300 px, 4 frost steps side by side.
8. FIX the father's reins arm (5 ARM_RATIO warns, upper/forearm 1.62-1.73). DO: correct the pose target so the ratio
   is the kit's; re-run armcheck.
Then: boot tops (spec), frost ferns on the fist steps. Re-render people-turnaround-v2.jpg, people-poses-v2.jpg,
people-phone-v2.jpg (keep v1). DON'T TOUCH: colours that are right (mother's apron/skirt, Lukas's trousers), the API names.
