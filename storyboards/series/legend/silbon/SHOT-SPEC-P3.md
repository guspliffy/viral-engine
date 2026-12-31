# El Silbón: shot spec PART 3 (shots 21-30, 57.20-85.10 s at 1x) for the slice builders (spec helper, 11 Dec 2026)

Slices: **p3a = shots 21-25**, **p3b = 26-30** (see SLICES.md). Rules for every shot: SHOT-SPEC-P1.md lines 1-103; the bone moves: SHOT-SPEC-P2.md
lines 9-14 (layBone start = clack - 0.50, slots from PR.rowSlot, n from timing.json `bones.n_at`). Times are 1x board seconds from timing.json.
H-PLATE and H-LAST are FABLE-changed views: by NAME or `SW.shotView(n)`, no over; re-measure every px with SW.reach.

**The girl from 21 to 30 (left-over L1, FABLE 12).** She never goes down to the floor or stands up on screen. 21: kneels (A.kneel held at its
down frame). 22-23: crawls with the plate (`A.crawl`), played ONLY inside its cycles: clip time from `DOWN` (1.7) to `DOWN + cycles * 20/30`.
24-27: the last crawl frame held (hands and knees, still pose; head + face act). 28-30: she kneels beside grandma's hammock at (-5, -350) as in
18 (the cut 27 -> 28 moves her, Departure 7). The crawl: `C = A.crawl({ cycles: 6, rim: true })`, dir -1 in H-HAMS (she travels west = screen
left; verify with two reach() points), lane along plan y -385; lane origin P0 (her pelvis at clip x 0) solved ONCE so that at the end of cycle 6
the plate centre (= `C.rim(t)` + 11 cm ahead, the plate PR.prop("plate", { state: "floor" })) sits on SW.ANCHORS.plate; plan point of lane x =
`[P0x - 25.5 * x, -385, 0]`, drawn at its SW.reach px, k = 25.5 * s there. Cycles 1-4 play in 22, 5-6 in 23. FABLE 12 fallback (the skirt fails
in the crawl proof): shot 22 crops above her waist behind the bone row (H-HAMS over { cy } only: name it in the report).

```
SHOT 21  57.20-59.40 s  [p3a]  (no line)
STORY: in the dark the girl looks at the dead candle on its tin plate, then at grandma: an idea; she slides the plate out from under the stub.
THREAT SIGN: one clack behind her (bone 103) + his arm's shadow on the wall.
BEFORE NEXT BEAT: the plate off the table in her hand, 0.2 s.
WHERE: S2 SW.view("H-TABLE", { F: 750 }) (k <= 125 for her reach: tablePlate ~(381,1010), her feet ~(620,1326) k ~110, calc). The girl kneels at
  plan (150, -385), profile facing the table (screen left). Candle: PR.prop("candle", { state: "out", smoke: 0, plate: false }) (the stub stays on
  the table at SW.ANCHORS.tablePlate); plate: PR.prop("plate", { state: "table" }) under it until 58.60, then `reachTo(A, kneelState, near,
  target = plate rimS grip, { t0: 58.40, ramp: 0.3 })` + `holdProp` (state "held") slides it off the table edge toward her 58.70-59.40.
LOOKS: 57.40 at the candle (head yaw toward the table), 58.10 to grandma (screen right, head turn 0.3 s), 58.40 back to the plate.
ACTING: expr fear -> a breath (58.20, chest up) -> set jaw (expr "calm", brows level). CAMERA: hold. LIGHT: BLUE .8 (moon band; no candle).
SOUND: CLACK 57.70 (bone 103, off frame), breath 58.20.
NOT: no relit candle, no glow on the stub; the plate never passes through the stub.
CHECK: grip on the plate rim every frame from 58.70 (contactcheck); her reach arm passes armcheck.

SHOT 22  59.40-63.60 s  [p3a]  (no line)
STORY: he starts whistling, faint, over the clacks (he is right here); the girl crawls under his arm pushing the tin plate; I7: the long hand
  stops laying and hovers right over her head, fingers spread.
THREAT SIGN: the arm from the gap in frame from u 0; the hover 62.00-63.60.
BEFORE NEXT BEAT: the hand over her head, fingers spread and flexing, she frozen under it, 0.5 s.
WHERE: S2 "H-HAMS" (no over unless the FABLE 12 crop applies). Girl: crawl cycles 1-4 (clip t 1.70 + (u - 0.10), u 0.10-2.77), then the cycle-4
  end frame held to 63.60. Grandma in her hammock (hammockLie from here on, head "right", eyes closed: she does not see). Him: bones 199 / 200 /
  201 (clacks 60.30 / 61.00 / 61.70; n 198 at the cut), then `S.hover(t - 62.00, { at: ga, dir, over: (t) => her head-top px, gapUp: 0.45 })`
  to 63.60 (tips 0.45 hh over her head and back, never overlapping her silhouette); his face in the gap: st.face "whistle", st.note =
  S.notePulse(t, the faint loop's notes from 59.50).
LOOKS: the girl at the plate, then (62.30) her eyes up without moving her head. ACTING: she freezes 62.17 (held frame), breath only.
CAMERA: hold, creep F 900 -> 960. LIGHT: BLUE 1; his arm shadow along moonDir on the floor; the hand dark on the pale row band (DESIGN-SETS 2).
SOUND: faint whistle loop from 59.50 (level faint = near); CLACKs 60.30, 61.00, 61.70.
NOT: no going-down frames (L1); the hand never touches her; no 4th finger.
CHECK: hover gap >= 0.3 hh to her silhouette in every frame; whistle lips pulse on the notes; bay clear (L4).

SHOT 23  63.60-65.40 s  [p3a]  (no line)
STORY: she sets the plate at the end of the row: if the last bone hits it, it will ring loud.
THREAT SIGN: the hand laying bones just beyond the plate.
BEFORE NEXT BEAT: the plate still on its spot, her hand lifted off it, bone 204 laid, 0.3 s.
WHERE: S2 SW.shotView(23) (H-PLATE by name, F 900 per SHOT_VIEWS; FABLE 6 camera h ~150, pitch 35-40). The girl: crawl cycles 5-6 (clip t
  continues, u 0.10-1.43), the plate lands on SW.ANCHORS.plate at 65.03; her near hand stays on the rim to the end (the clip's rim). What is on
  frame of her: whatever the view shows (her arm and head likely); never her body cut at a joint by the frame edge in a way the gates flag.
  Him: bones 202 / 203 / 204 (clacks 64.00 / 64.67 / 65.34) beyond the plate.
ACTING: plate scrape 63.70-64.30. "She backs off" is the cut (Departure 6: the crawl has no reverse).
CAMERA: hold. LIGHT: BLUE 1. SOUND: plate scrape 63.70-64.30, CLACKs.
CHECK: the plate's centre on the anchor at 65.03 (<= 4 px); no slide of her planted hand.

SHOT 24  65.40-67.50 s  [p3a]  (L16 at 65.80, K: "Two hundred and five..."; on screen, mouth; voice ends 67.01 though words.json runs to 68.15)
STORY: a bone lands an inch from her face: two hundred and five.
THREAT SIGN: the hand setting bone 205 right in front of her face.
BEFORE NEXT BEAT: her lips close after "five", eyes on the bone, 0.4 s.
WHERE: S2 "H-FACE" (not FABLE-changed; her head at plan ~(110,-388,40) -> ~(864,1185) k 236, the plate ~(585,1524), calc). The girl: the crawl
  end frame held (still pose at k 236: only head, eyes, mouth act). Bone 205: layBone start 65.15, clack 65.65 (n 205) at PR.rowSlot(204);
  if that slot is more than 160 px from her face on screen, report the px (the director may move her lane, never the bone).
ACTING: flinch on the clack (eyes shut 3 f, head back 0.05 hh), then talk L16 (scared, quiet) with expr tearful between words.
CAMERA: hold. LIGHT: BLUE 1; the moon band on the bone; her face lit from the gap side only, no shape over it.
SOUND: CLACK 65.65. CHECK: mouth closed from 67.04 (voEnd); face centre y >= 640 + 0.5 k.

SHOT 25  67.50-70.10 s  [p3a]  (no line)
STORY: I8: the hand holds the last bone over the tin plate. Stops. The whistle stops. Nothing moves.
THREAT SIGN: the hand + the bone over the plate, whole shot.
BEFORE NEXT BEAT: the stillness itself, 2.6 s; the last frame identical to the first except the flame-less dust motes.
WHERE: S2 "H-PLATE" by name (SHOT_VIEWS 25). `S.holdOver(t - 67.50, { at: ga, dir, plateAt: SW.reach(view, SW.ANCHORS.plate), kind:
  PR.rowSlot(205).kind })` (FABLE 5 pinch: one beak point; the bone's lower end 0.5 hh over the plate centre). The pick-up happened on the cut.
  The girl's fingers on the plate rim at the frame edge if the view shows them (held).
ACTING: nothing moves (breathing off); 3 dust motes drift in the moon band (the only motion, <= 2 px a frame).
CAMERA: hold (no creep). LIGHT: BLUE 1.
SOUND: the whistle stops at the cut (67.50); score silent 67.50 to the tiny clack (cues.silence).
CHECK: the bone px identical in every frame (strip 67.5 / 68.5 / 70.0); the bone's shadow on the plate.

SHOT 26  70.10-73.70 s  [p3b]  (no line)
STORY: the long fingers move the bone past the plate, slowly, and set it down on the earth: a tiny clack.
THREAT SIGN: the hand, whole shot.
BEFORE NEXT BEAT: the bone flat on the earth beside the plate, fingers opened, hand lifting, 0.3 s.
WHERE: S2 "H-PLATE" (same as 25, same plate px). `S.setGently(t - 70.20, { at: ga, dir, plateAt, side: <sign toward SW.ANCHORS.lastBone>,
  kind })` (0.7 hh sideways in 60 f, down 0.5 in 24 f, FABLE 7 flat over 12 f, no bounce, no dust; fingers open 4 f apart; dur 3.4). Bone 206
  ends at SW.ANCHORS.lastBone (n 206 from its flat frame).
CAMERA: hold. LIGHT: BLUE 1. SOUND: tiny clack at 73.20 (cues.tiny_clack): the frame the bone lies flat must be 73.20 +- 2 f; if the move
  puts it elsewhere, report that frame's time (the mix follows your number).
NOT: no bounce, no dust, the bone never touches the plate. CHECK: bone end >= 6 px from the plate rim at every frame.

SHOT 27  73.70-75.90 s  [p3b]  (L17 at 73.85, K: "Two hundred and six."; on screen, mouth)
STORY: the girl, crushed: two hundred and six.
THREAT SIGN: the last bone lying in front of her face, the hand withdrawing above.
BEFORE NEXT BEAT: wet eyes, mouth closed after "six", 0.4 s.
WHERE: S2 "H-FACE" as 24 (same pose). ACTING: expr { state: "tearful", talk: x.talk("L17", t) }; a slow blink 75.55.
CAMERA: hold, creep F +40. LIGHT: BLUE 1. SOUND: breath 73.70; L17.
CHECK: mouth moves on the words, closed from 75.52.

SHOT 28  75.90-77.50 s  [p3b]  (no line)
STORY: the faint whistle starts again, soft as if far away (he is right here).
THREAT SIGN: the dark gap with his pursed lips just readable.
WHERE: S2 "H-WIDE" (no over). The row: one pale band wall to wall (FABLE 6), n 206. The girl kneels by grandma's hammock at (-5,-350)
  (Departure 7), grandma lies in her hammock (hammockLie, head "right"), eyes open, smiling. Him: `S.gapRest(t, { at: ga, dir, hand: null,
  face: "whistle" })`, note pulse on the loop's notes; glints 0 (lightTimeline glints only 14 and 30).
CAMERA: hold, creep F 700 -> 740. LIGHT: BLUE 1. SOUND: faint whistle loop from 76.05 (level faint).
CHECK: the band reads as one row; nothing over a face.

SHOT 29  77.50-81.70 s  [p3b]  (L18 at 77.65, G: "Is it over? I can't hear a thing."; on screen, mouth, a little loud)
STORY: grandma in her hammock smiles at the girl: is it over? she can't hear a thing.
THREAT SIGN: the pale empty bay right above-behind her (FABLE 8: bay ~y 700, her face ~930); the faint whistle under.
BEFORE NEXT BEAT: her warm smile held after "thing", 0.4 s.
WHERE: S2 "H-LAST" by NAME (no over). Grandma hammockLie (FABLE 11: lies IN the cloth, head "right"), smiling, talk. The girl kneeling at
  (-5,-350) if her head is on frame (it is the reverse of 30's reaction: report if she is off frame). The bay: empty pale sky (he has ducked: draw
  nothing in it this shot).
LOOKS: grandma at the girl (eyes screen right/down). ACTING: smile + talk; on "thing" a small nod.
CAMERA: push F 1250 -> 1320 over the shot. LIGHT: BLUE .9; no shape on her face.
SOUND: L18; faint whistle under (between "over?" and "I": 78.3-79.6 two notes).
CHECK: mouth on every word, closed 78.3-79.6 gap; face y outside 200-640.

SHOT 30  81.70-85.10 s  [p3b]  (no line; black from 84.25 to END 85.10)
STORY: I9 last shot: behind and above grandma he bends down out of the gap, the brim first, long fingers opening toward her shoulder; the girl's
  mouth opens. Cut to black on the last faint note.
THREAT SIGN: the whole shot.
BEFORE NEXT BEAT: the lip ring formed and the "si" note on his lips at 84.15, black at 84.25.
WHERE: S2 SW.shotView(30, u / 2.60) (H-LAST push F 1250 -> 1700, smoothstep, then hold). Him: `S.gapBend(t - 81.80, { at: ga, dir,
  shoulderAt: SW.reach(view, SW.ANCHORS.granShoulder) })` (45 f, to 83.30; FABLE 1: hat from behind the wall top under the thatch, upper trunk
  only, brim underside to the lens, glints >= 16 px, lip ring >= 30 px at F 1700, far hand gripping the wall top, tips stop 0.35 hh from her
  shoulder). From 83.30: held (breath only), st.face "whistle", note pulse at 84.15 (the last note). Grandma: hammockLie, smiling, eyes on
  the girl (she never sees him). The girl (kneeling): expr fear, mouth opens at 83.00 (scream-shape, NO sound, no line).
CAMERA: as above. LIGHT: BLUE 1; brim + glints 1 (lightTimeline 30).
SOUND: faint whistle loop to the last note "si" 84.15-84.45; the board cuts to black at 84.25 (the note rings over black).
NOT: the hand never touches her; no hat over the thatch layer (FABLE 1); no sound mark.
CHECK: strip 81.8 / 82.1 / 82.6 / 83.0 / 83.3 / 84.2: brim first, then glints, then fingers; tips 0.35 hh from her shoulder; black frame at 84.25.
```

## Departures (where the header, a measured number or a hard rule beat STORY / DESIGN; each is also in its shot)
1. Shot 3 has two framings (hard rule 2: 2.95 s); grandma's earCup is played from its hold (hand at the ear from the cut), profile -82 (no back view).
2. Shot 5: getting off the hammock happens on the cut 4 -> 5 (no proven clip); she is on her feet at u 0, the empty hammock swings.
3. Shot 7 has two framings (the fingers close in H-CRACK, the slap in H-DOOR at k ~100: arms at k 188 fail).
4. Shots 12, 17: grandma's earCup is the stand clip with her head on the hammock anchor (no proven earCup in the hammock); hammock out of frame.
5. Shots 9 / 18: climbing into the hammocks and getting off to kneel happen on the cuts.
6. Shot 23: "backs off" is the cut (the crawl has no reverse); 24-27 hold the last crawl frame.
7. Shots 28-30: she kneels beside grandma's hammock (the cut 27 -> 28 moves her ~120 cm) so she is in H-LAST for the reaction.
8. The count (D1): she counts "one, two, three" on bones 4-6 (bones 1-3 fall in 16-17 while L12 / L13 play); 101 / 102 / 205 / 206 are true.
9. Length 85.10 s 1x = 78.8 s posted (aim ~80): no padding.
