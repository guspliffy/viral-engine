# P2 findings (builder B-P2, 4 Dec, capped at 128k while exploring; nothing built). Read this instead of re-exploring.
Scripts here (anch.mjs, g.mjs, g2.mjs) print the view anchors, gapPx and pairInfo: run them, do not re-derive.
- Spec ranges: SHOT-SPEC.md 1-18 (D1-D7), 386-558 (shots 13-18), 589-645 (B header), 648-815 (shots 19-24). tk.mjs header = the contract.
- FRAME0 opt is `wick` ("low"|"up"), not lampWick. Pool alpha is opt `pool`. Lamp origin pre-crop (172.5, 610) at k 7, so the wheel is (226, 575) pre-crop (M5).
- A view's crop is applied inside TS.layers. People are NOT zoomed: wrap them in `scale(1080/(x1-x0)) translate(-x0 -y0)`. The spec's 13a girl x 620 is pre-crop.
- BEDTOP draws its own first dent: pass `dentN: 0` to hide it. TC.dent has no depth parameter: fake the sink with group opacity (say so).
- GAP: gapPx(-40,0,120) = (292,1521) = the girl's floor point with ground 84; gogo's floor point (788,1521). Catch pairInfo girlAt (1165,1205) rot -32,
  fist (780,788), differs from the spec's (442,913): solve the leap by pelvis path (TP.joints).
- Hold pair at (640,1800) u 7: girlAt (497,1473), fist (822,926). pairInfo err 166 for "hold" at u 6.2 (check the faces read).
- Creature look [dx,dy] is in degrees; dx +20 moves the eyes right on screen. Bisect the "jump" lift so the claw tip lands at y 1300.
- Caption splits (director OK): L12 "She turned up the lamp.|Nothing.", L13 "But none of the|footprints led away.", L15 "It hit the floor...|and spat
  out its stone.", L17 "And she grabbed|the one thing it wanted.", L18 "She jumped to gogo's bed.|The one it couldn't climb.", L19 "Hold that stone,
  child.|It will do anything|to get it back.", L21 "And started pulling|out the bricks.", L22 "One...|then another."
- Director rulings on its open questions: kick returns over 0.3 s E after contact; doek slips 10 px at the 16b jolt; wick = snap (no tween) hidden by
  the flare frame.
