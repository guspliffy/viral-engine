# El Silbón: shot spec PART 2 (shots 11-20, 28.90-57.20 s at 1x) for the slice builders (spec helper, 11 Dec 2026)

Slices: **p2a = shots 11-15**, **p2b = 16-20** (see SLICES.md). The rules for every shot (frame order, placing, the gap anchor, mouths, sound,
light, caption zone, FABLE items, left-overs) are SHOT-SPEC-P1.md lines 1-103: read them first. Times are 1x board seconds from timing.json.
Views changed by the FABLE fix wave (H-ROW, H-PLATE, H-LAST, H-GRAN) are used by NAME or by `SW.shotView(n)` with no over: re-measure every px
with SW.reach on the current libs. Bone counts: timing.json `bones.n_at` (the drawn row = `PR.boneRow(n, view, { age: t - tClack, highlight:
true })`, n = the last entry with time <= t); director decision D1 (SLICES.md) on why the girl's "one" is bone 4.

**The bone moves (shots 16-26).** Bone i (1-based) is laid by `S.layBone(t - (tClack - 0.50), i, { at: ga, dir, from: sackLip, to: slot, kind,
prev })` so its set frame (f 15) lands ON its clack time: start = clack - 0.50 s. `slot = SW.reach(view, PR.rowSlot(i - 1).p3)`, kind =
`PR.rowSlot(i - 1).kind`; `sackLip` = the creature sack's `lip` (S.sack({ x, y, k, open: 1 }).lip at SW.ANCHORS.sack). Chain with `prev` (the
hand flies back from the last bone in f 0-5). From `s.bone.done` the row draws that bone (n from timing.json). FABLE 7: the lower end touches
first, the upper end comes down over 6 f flat in the row's direction = the clack frame. Between bones the hand rests: `S.gapRest(t, { at, dir,
hand: <last tip>, fingers: "hang" })`.

```
SHOT 11  28.90-31.60 s  [p2a]  (L09 at 30.30, K: "It's getting quieter."; on screen, mouth)
STORY: calm beat: the whistle outside goes softer (he is coming closer); the girl, relieved, lets go; above them the back-wall thatch slowly
  bulges and nobody looks up.
THREAT SIGN: the thatch bulge (sag 0 -> 12 cm over the shot, RM.optsFor(11, u, 2.70)) + the faint dust (optsFor dust).
BEFORE NEXT BEAT: the bulge clearly lower than at u 0 (compare strip u 0 / 2.6), 0.3 s.
WHERE: S2 "H-HAMS" (no over; FABLE 8: the hammock inner ends hang on ropes). Both hammockSit as in 10A, hands held at the cut.
LOOKS: girl at grandma, then down (relief) on "quieter"; grandma at the girl. Nobody looks up.
ACTING: the girl's hand lets go: reachTo ramps out 29.40-29.80 (her hand back to the rim; STORY "lets go of the rope" = the hold of shot 10;
  DESIGN 10-12 "holds, lets go"); girl talk L09 (relieved, soft), a small smile. Grandma smiles, no ear cup yet.
CAMERA: hold, creep F 900 -> 940. LIGHT: ROOM, th .5; candle; gap dark. SOUND: whistle soft 28.95-30.35 (level soft); thatch creak 29.70.
NOT: no camera move toward the thatch (the viewer finds it); no one looks up.
CHECK: the bulge reads at phone size (>= 25 px drop at the sag centre by u 2.6); the bay is clear of ropes and cloth (left-over L4).

SHOT 12  31.60-33.40 s  [p2a]  (L10 at 32.55, G: "Quieter?"; on screen, mouth)
STORY: grandma cups her ear, hears nothing, and her smile drops: she cannot hear him.
THREAT SIGN: the whistle almost gone (sound) + the dark bay above her (H-GRAN, FABLE 8 bay ~y 700).
BEFORE NEXT BEAT: smile gone, eyes up toward the thatch's direction (look up 0.2), 0.3 s.
WHERE: S2 "H-GRAN" by NAME (FABLE 8; her face ~y 930). Grandma: the earCup is a STAND clip, never proven in the hammock: draw
  `A.earCup(3.6, { yaw: <her 3/4 yaw toward the girl> })` played from its hold (clip t 1.4 at u 0; hand at the ear from the cut), placed so her
  HEAD lands on SW.ANCHORS.granFace (her body below the frame bottom; the hammock rope + cloth edge drawn behind her shoulders). If her k > 130
  in this view, the clip is a still hold (no in / out move on screen): fine, the hand is already up.
LOOKS: at nothing (listening, eyes half down) -> 32.55 at the girl (off screen right).
ACTING: expr smile 31.60-32.40, then the smile drops over 6 f; talk L10; blink 33.0.
CAMERA: push F per view -> +6 % over the shot. LIGHT: ROOM .8; candle rim on her near cheek.
SOUND: whistle almostGone: 4 notes 31.65-32.25, then it stops (32.45).
NOT: no earCup on the girl (L6); no glow on her face. CHECK: hand at the ear (handcheck: intended contact, touch { id: "gran" }); mouth on L10.

SHOT 13  33.40-35.70 s  [p2a]  (no line)
STORY: I4: the thatch over the back wall SAGS and creaks, dust falls through the candle light; the whistle has stopped.
THREAT SIGN: the sag (12 -> 25 cm, optsFor(13)) + the dust burst.
BEFORE NEXT BEAT: dust still falling, the sag at full, 0.4 s.
WHERE: S2 SW.view("H-WIDE", { pitch: -35 }) (SW.SHOT_VIEWS 13; H-WIDE is not a FABLE-changed view). Both in their hammocks small at the frame
  bottom (hammockSit held), the bulge centre (35,-330, thatchUnder) in the upper-middle; the bay (gap) visible above the wall.
LOOKS: both look UP at 33.70 (A.lookUp is a stand clip: use pose.head nod -18 + expr "lookUp" on the held hammockSit pose, k ~47-56: small).
CAMERA: hold, slow push F 700 -> 760. LIGHT: ROOM .95; dust in the candle light only (lit motes near the flame side).
SOUND: creak 33.50, dust 33.50; silence of the whistle. CHECK: the sag reads (>= 40 px), dust visible, nothing over a face.

SHOT 14  35.70-38.10 s  [p2a]  (no line)
STORY: I5: THUD, the sack drops through the gap onto the floor between the hammocks; a long, long arm reaches down after it; in the gap the
  brim, two pale eye glints, pursed lips.
THREAT SIGN: the sack falling from frame 1, then the arm + his face in the gap.
BEFORE NEXT BEAT: the push in on the bay ends with the glints clear (>= 10 px), 0.2 s.
WHERE: S2 "H-HAMS" (no over), then FABLE 14 staging: the last 20 f (37.43-38.10) push to F 1500 centred on the bay (viewAt with to: { F: 1500,
  cx/cy so SW.ANCHORS.bayC lands at (540, 900) }, smoothstep). Him: S.gapArm(t - 35.70, { at: ga, dir, floor: SW.reach(view, SW.ANCHORS.sack),
  target: the sack's bow end px }) (f 0-9 the sack falls: THUD at f 9 = 36.00; three fingertips on the wall top f 14 / 20 / 26; the arm unfolds
  f 32-60 = 36.77-37.70); st.face "gapFace" with glints (lightTimeline brim / glints 1), lips pursed ("whistle", note 0, silent).
  Then S.gapRest with the hand on the sack's neck to the end.
LOOKS: both look down at the sack on the THUD (head nod +20 in 4 f), then the girl up at the gap at 37.40.
ACTING: girl fear expr from the thud; grandma's mouth a little open. CAMERA: hold, then the 20 f push.
LIGHT: ROOM 1 (th 1); the bay pale (gapSky) behind his brim; candle. SOUND: THUD 36.00 (+ dust puff from the sack).
NOT: no post / rope / cloth across his arm (L4); the arm never past 0.95 of its length; no 4th finger.
CHECK: glints >= 10 px after the push (FABLE 14); the sack lands between the hammocks at SW.ANCHORS.sack.

SHOT 15  38.10-40.10 s  [p2a]  (L11 at 38.25, N: "He killed his own father.")
STORY: the long fingers untie the cord; the sack sags open; pale bones show (his father's).
THREAT SIGN: his hand on the sack, filling the frame.
BEFORE NEXT BEAT: the sack open, bone ends visible at its mouth, 0.3 s.
WHERE: S2 SW.shotView(15) (H-ROW by name, F 1400 per SHOT_VIEWS; FABLE 6 camera h ~150 pitch 35-40 down: the hand enters from the top).
  Sack: the CREATURE's sack (FABLE 7: one sack) S.sack({ x, y, k, open, bow }) at SW.ANCHORS.sack. Him: S.untie(t - 38.15, { at: ga, dir,
  from: <the gapRest tip>, bowAt: the sack's bowEnd px }) (pinch at f 13, pulls 0.6 hh f 15-23 = 38.65-38.92: cord sound 38.65); then open
  0 -> 1 over 38.95-39.40 (ease), bones shift 39.20 (two bone ends slide 0.05 hh).
LOOKS: n/a (hand only; his face is above the frame). ACTING: the fingers `pinch` per FABLE 5 (one beak point).
CAMERA: hold, creep F +60. LIGHT: ROOM .9; candle from the right; the row band (moon .45) on the floor.
SOUND: cord pull 38.65, bones shift 39.20. CHECK: 3 fingers + thumb; the pinch closes ON the bow end (contactcheck / its own grip).

SHOT 16  40.10-44.60 s  [p2b]  (L12 at 40.75, N: "Now he counts his bones. All two hundred and six.")
STORY: the fingers lay the first bone on the earth floor: CLACK; the narrator says he will count all 206.
THREAT SIGN: (A) the hand + the bone; (B) the arm down from the gap between the two frozen people.
BEFORE NEXT BEAT: (B) the hand pinching bone 2 at the sack's lip, lifting (no clack yet), 0.3 s.
WHERE: (A) 40.10-42.30 SW.shotView(16) (H-ROW by name): bone 1 laid, S.layBone from 40.15, clack 40.65 (n 1). (B) 42.30-44.60 "H-HAMS":
  both in the hammocks (held hammockSit), the arm from the gap to the sack; bone 2: the hand pinches it at the lip 43.80 and lifts (layBone for
  bone 2 starts 44.50 = its clack 45.00 - 0.50; before that gapRest at the lip).
LOOKS: (B) both stare down at the bone row, nobody moves. ACTING: breath only, grandma's hand drifts toward her ear at 44.0 (no cup yet).
CAMERA: (A) hold; (B) hold, creep F +40. LIGHT: ROOM .9.
SOUND: CLACK 40.65. NOT: no skull in the sack or the row; a bone never stands on end (FABLE 7).
CHECK: (A) the clack frame = the bone flat on the floor (strip 40.55 / 40.65 / 40.75); bone >= 90 px long (FABLE 6 view).

SHOT 17  44.60-47.00 s  [p2b]  (L13 at 44.75, G: "I can't hear them, mija."; on screen, mouth)
STORY: I6: close: grandma's cupped hand at her ear, then her wet eyes on the girl: she hears no clack, and she knows what that means.
THREAT SIGN: the clacks we hear and she does not + the dark bay above her (H-GRAN).
BEFORE NEXT BEAT: wet eyes on the girl after "mija", 0.5 s.
WHERE: S2 SW.shotView(17) (H-GRAN by NAME, FABLE 8). Grandma as in shot 12 (earCup stand clip played from its hold, head on granFace); from
  46.00 the hand comes down (earCup's out phase, clip t from dur - 1.3) only if her k <= 130 here, else it stays up and the cut takes it.
LOOKS: listening (eyes down-left) -> 45.75 to the girl (off screen right), held. ACTING: expr { state: "tearful", talk: x.talk("L13", t) };
  lower-lid shine; a slow blink at 46.6.
CAMERA: push F per view -> +8 % over the shot. LIGHT: ROOM .95; candle rim on the cheek; no light shape on her face.
SOUND: CLACK 45.00 (bone 2), CLACK 46.05 (bone 3), off screen; she does not react to them.
NOT: no earCup on the girl (L6). CHECK: the tearful mouth moves on the words; facecheck 0 at k > 130.

SHOT 18  47.00-50.80 s  [p2b]  (L14 at 47.15, K: "One, two, three,"; on screen, mouth)
STORY: on the floor beside grandma's hammock the girl counts out loud for grandma, a clack on each number.
THREAT SIGN: the hand laying bones in front of her.
BEFORE NEXT BEAT: "three" + its clack (49.92), 0.4 s.
WHERE: S2 SW.view("H-HAMS", { F: 1250 }) (H-HAMS is not a FABLE-changed view; the girl's head ~(432,1078) k 138, the sack ~(622,1371), the
  bay ~(618,762): calc). The girl kneels (A.kneel held at its down frame: a still pose at k 138) at plan (-5,-350), 3/4 facing the row (north-
  east), on the floor beside grandma's hammock head; she got there on the cut (Departure 5). Grandma in her hammock behind (held hammockSit).
  Bones 4, 5, 6: layBone starts 46.65 / 47.45 / 49.42 = clacks 47.15 (One), 47.95 (two), 49.92 (three) (timing.json; the word starts).
LOOKS: the girl at each bone as it lands, then to grandma (screen left) after "three". ACTING: talk L14 (small, shaking), tearful between words.
CAMERA: hold, creep F +40. LIGHT: ROOM .9; candle rim on her near cheek.
SOUND: CLACK on each word (47.15, 47.95, 49.92).
NOT: the newest bones are in frame, never the whole row (L5); no bone through her knee.
CHECK: each clack frame within 1 f of its word start; her face outside y 200-640.

SHOT 19  50.80-53.10 s  [p2b]  (no line)
STORY: the long arm sweeps past the table; the candle's flame bends and dies; blue moonlight through the gap lights a long pale row of bones.
THREAT SIGN: the forearm passing the flame.
BEFORE NEXT BEAT: the room blue, the band of bones pale, bone 7's clack, 0.3 s.
WHERE: (move) SW.shotView(19, u') = H-TABLE -> H-WIDE with u' = ease((u - 0.75) / 1.55) (holds on H-TABLE until the flame is out, then pulls
  back to the wide). Him: S.sweep(t - 50.80, { at: ga, dir, from: <0.4 hh before the flame along the path>, to: SW.reach(view, [150, -440, 84]),
  flameAt: SW.reach(view, SW.ANCHORS.flame) }) so the forearm passes the flame at u 0.20 (= lightTimeline bend0 0.2; flame bends 6 f, dies 8 f,
  smoke 1.5 s: RM.optsFor(19, u)); then the hand returns to the sack and lays bone 7 (start 52.10, clack 52.60).
  People in H-WIDE: both still (girl kneeling at (-5,-350), grandma in her hammock).
ACTING: the girl flinches at the dark (head nod +8, 4 f) at 51.50. CAMERA: as above. LIGHT: shot 19 timeline (candle -> 0, moon line .45 -> 1).
SOUND: candle out 51.05 (a soft breath of air), CLACK 52.60.
NOT: never re-light; no glow ring around the dying flame. CHECK: the forearm passes 0.3 hh from the flame (s.flame.dist); the band pale.

SHOT 20  53.10-57.20 s  [p2b]  (L15 at 53.20, K: "a hundred and one, a hundred and two," OFF screen: no mouth)
STORY: hard cut: the row is long now; faster clacks; the girl's count is past a hundred.
THREAT SIGN: the hand laying bones fast.
BEFORE NEXT BEAT: bone 102 flat (56.26), 0.6 s of stillness, the hand back at the sack.
WHERE: S2 SW.shotView(20) (H-ROW by name, F 700 per SHOT_VIEWS): the row runs out of frame to the west (it is long: FABLE 6), the newest bones
  at the frame's east part, the hand from the top. n 98 at the cut; bones 99 / 100 / 101 / 102: clacks 53.16, 53.83, 54.50 (= "one"),
  56.26 (= "two") (layBone starts 0.50 earlier; bone 99's starts 52.66, so the shot opens mid-move: fine).
ACTING: hand only. CAMERA: hold. LIGHT: BLUE (th .8); his arm's shadow on the row along moonDir (multiply, hard).
SOUND: CLACK x4. CHECK: the drawn n matches bones.n_at at every strip frame; no bone overlaps another (FABLE 6).
```
