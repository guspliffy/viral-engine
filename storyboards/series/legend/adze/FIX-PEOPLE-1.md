# FIX-PEOPLE-1 (director, part 2 thread, 4 Dec ~00:20 Berlin): pose sheet fix round

Sheet judged: out/legend-adze/sheets/people-poses.png (commit e7ff1c8; jpg copy in
/mnt/project-files/videos/folklore-legend/adze/design/sheets/people-poses.jpg). Cells counted row by row, 5 per row, 1-20
(the order of `L(...)` calls in people-sheets.mjs poses()). The standing turn sheet is GOOD: do not change faces,
clothes, palettes or proportions. Pose specs: DESIGN-PEOPLE.md lines 44-51 (boy), 72-78 (sister), 98-113 (mother).

1. Lying cells 1-4 + 20 (lying_asleep, lying_eyes, lying_finger, lying_cool): they float mid-cell (y 400) and are small
   (u 2.4-3.4). DO: the body RESTS on the floor line GY (the lowest body point within 2 px of GY), u = K (3.35) for the
   boy, 3.0 for the sister, the cell framed like the shot (head end at cell x 40-60). Boy asleep = on his side facing
   right, knees a little up, one arm over the cloth (spec line 44). Sister asleep = on her side, back to the boy, a hand
   under the cheek (line 72), NOT on her back with an arm straight up.
2. Cell 3 lying_finger: the arm points straight up like a raised hand. DO: she lies on her side, the lower arm bent, one
   small index lobe poking forward-up at ~30 deg out from her chest (it pokes through a hole in the net, shot 7); the
   finger tip 10-14 u from her face.
3. Cell 5 kneel_slam: the jar sits under his knee, hands at his sides. DO: kneeling, torso over the floor in front of
   him, RIGHT hand flat on the jar's base, jar mouth down on the floor 25-35 u in front of his knees, LEFT hand sliding the
   lid under at the jar's rim, shoulders up (spec line 47). Hand 150 px+ in the shot, so F.hand on the boy +15 %.
4. Cell 6 jar_up: the jar covers his face. DO: BOTH hands on the jar, thumbs in front, at EYE height but 25-30 u in front
   of his face (arms half bent, jar fully in front of the face's x is wrong: offset it so the face is fully visible in
   3/4 and he looks AT the jar).
5. Cells 8 wrists + 9 brace: the boy is cut off at the left edge. DO: move both figures so every body part is inside the
   cell with 10 px margin (shrink u to 2.2 if needed); he sits/leans back at her head, holding her wrists, heels dug in.
6. Cells 12-13 sit_hold: reads as the boy lying on top of her. DO (spec line 51 + 76-78): he sits on his heels, she
   lies ACROSS his lap (her hips on his thighs, her head in the crook of his LEFT arm, face up toward him), his left arm
   behind her shoulders, his right hand on her knees, his cheek down toward her hair. Cell 13: her R hand flat on his
   cheek (thumb at his jaw), eyes half open.
7. Cell 14 burst: the torch is off the top of the cell. DO: torch hand at head height held out away from the body
   (arm ~45 deg up), the whole frond bundle + flame inside the cell; left hand on an (implied) jamb at shoulder height.
8. Cell 15 wrap: three figures tangled; the mother leans back. DO (spec line 106): mother ON HER KNEES behind/right of
   them, torso leaning IN, both arms round the two children (L arm round the boy's shoulders, R arm round the sister),
   forehead near the boy's head. Each arm joins its own shoulder; no arm through a body (armcheck CROSS 0 on this cell).
9. Cells 16-17 sweep: the broom stands vertical at her side, the basket hangs at her hip. DO (line 108): bent from the
   hips ~50 deg, the SHORT palm-rib hand broom (no long handle, ~35 u) in the R hand, its bristle end ON the floor angled
   toward the basket; the shallow basket held by the L hand ON the floor, its lip tilted toward the broom. k0 = pull
   (broom out at arm's length), k1 = lift (broom at the basket lip).
10. Cell 18 door: basket floats with no hand. DO: basket on her LEFT hip, L forearm under it, L hand gripping its rim;
    R hand flat on the door edge at shoulder height.
11. Cell 19 freeze: arms straight out like a scarecrow, basket floating. DO: same as cell 18 but stopped mid-step: the
    R hand still on the door edge, the basket on the L hip tipped 5 deg, the body upright and stiff, head up, chin back.
12. Hands + hair (all cells): hands are too small next to Sol's people: F.hand +15 % on all three; the boy's hair in
    profile shows bare scalp at the back: carry the cropped-hair shape (and its curl marks) round to the back of the head
    in yaw 60-90.

DONE WHEN: people-poses.png re-rendered (same path) + the jpg copied over the project-files copy; armcheck and handcheck
run on people-sheets.mjs with --lib tools/svg2d/lib/legend-adze-people.mjs: CROSS 0, HAND_SIZE 0 (other WARNs listed in
the report with the cell). Report each item 1-12 PASS or OPEN with one line.
