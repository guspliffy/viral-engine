# The Tokoloshe: SHOT SPEC (A + B joined, part 6 director, 4 Dec 2026). Board builders: read THIS block, then only your part.

## DIRECTOR DECISIONS (part 6) - these win over anything below
- D1 Timeline: shot 19 starts 51.30; total 96.20 s at 1x = 89.07 s posted at 1.08x. NO trims (all trim candidates in A and B
  are declined: times below stay exactly as written, so the three parts fit without retiming).
- D2 Shot 17 hero = the hero pose the creature lib draws for the combined hero cell (25-30 deg off front, never dead-front).
  Copy the exact TC call from combined-sheets.mjs (the hero frame function), do not use view "front".
- D3 Frame 0 (shots 1, 4b, 13a): girl + creature arm placement = combined-sheets.mjs hFrame0 AS IT IS AFTER fix round 2 item S3
  (head ~(900,680), shin vertical over the side rail x 480-540, sole y 1250-1290, claw tips 30-60 px under the toes). Those numbers
  WIN over the x/y/at numbers written in shot 1 below. Copy the code from hFrame0; do not re-solve it.
- D4 Shot 3: full jump silhouette (F1 item 9 landed: climb/jump 42-44 deg diagonal, TC.project + TC.EDGE_X). Keep it.
- D5 L24 "Gogo!" starts at 68.25 (the words.json times are an ASR miss); its caption is the one word "Gogo!" from 68.25 for 0.8 s.
- D6 MISSING M1-M6 (A) and 1-8 (B): use the listed fallbacks unless the lib now has the API (grep the lib header first).
  B-2 (girl seated on the bed edge in 32-34b): omit her as the fallback says.
- D7 Sound: the board files hold NO sound. The mix is its own file (tk-mix.mjs + tk-cues.json, pattern changeling cg-mix.mjs).
- Care in every shot: a river creature, never a person; nobody sent it; no witch; gogo + girl loved, never mocked; folklore
  painterly look only (LK + Sol colours); no lettering painted anywhere.

# The Tokoloshe: SHOT SPEC A, STORY rows 1-18 (director's helper -> builders, 4 Dec 2026)

Format: `docs/templates/SHOT-SPEC.md`. Story: `STORY.md` v2 LOCKED (picture, words and order are decided there; this
file adds only time, view, placement, camera and sound). Rows 19-36 are in `SHOT-SPEC-B.md` (second helper).
Every number below is decided. If a line is missing, two lines disagree, or a named API does not exist, STOP and ask.
What the libs cannot draw yet is in **MISSING** at the end, each with the fallback the board uses until it lands.

## Part cuts (board builders)
- **P1 = shots 1-12** (0.00-36.00 s at 1x), **P2 = 13-24**, **P3 = 25-36**. No cut moved: 12|13 lands on the
  false-hope beat (new line L12, light NIGHT/MOON -> LAMP), 24|25 lands on I9 DANGER ("It was on the bed", new line L23).
- Sub-shots (2a/2b, 4a/4b, 5a/5b, 6a/6b, 8a/8b, 12a-c, 13a/13b, 14a/14b, 16a-c) are staging only: new framings so no
  framing holds over 2.5 s in the first 10 s and every beat gets its own picture. They add no story.

## Timeline (DIRECTOR: read first)
- Times are at 1x (posted = /1.08), measured from the REAL voice files `out/legend-tokoloshe/voice/L*.wav` +
  `L*.words.json` (tempo already applied). Each line starts 0.10 s after its shot's start unless the block says otherwise.
- The real voices are longer than STORY's estimates: shot 18 ends at **51.30 s** (STORY: 46.4 s), +4.9 s. L04 alone is
  5.36 s (STORY slot 4.0 s), L05 3.20 s in a 0.6 s slot. So SHOT-SPEC-B must start shot 19 at **51.30 s**, not 46.4; the
  whole film lands near ~95 s at 1x / ~88 s posted unless the director trims holds. Trim candidates in A (0.2-0.4 s each,
  no story loss): 5a tail, 6b smile hold, 12c, 17 hold.
- Word times used below (start in the shot, from words.json): see each block's line field.

## Conventions
- Views: `TS.layers(name, opts)` (sets, FRAME0/UNDER/LEGS/MOUTH/WIDE/BUCKET/FLOOR/BEDTOP/PILLOW) and `TG.layers(name,
  opts)` (sets-gogo, GOGO/HERO/WINDOW/GAP...). Layer order per frame: `r.back` -> creature/people behind the iron ->
  `r.front` -> people/creature in front -> `r.light` -> `LK.grade()` -> `LK.vignette()` -> `LK.grain(seed)`.
  Call `LK.mood(threat)` again before TP/TC when a block overrides the threat.
- Anchors quoted below were printed from the libs on 4 Dec (`r.A`): FRAME0 mattressTop 895, hem 969, lampFlame (172,520),
  arm (228,1698); UNDER hemTop 40, rail 240-380, gapX 350-750, stacks x 130 / 970, floor 1560; LEGS mattressEdge 204,
  hem 356, legX 540, floor 1800, dropPx 200 (bricksOut 1); MOUTH railBottom 225, floor 1700, puddle (560,1520);
  WIDE girlBed (204,1047), gogoBed (744,1026), flame (201,1335), window (521,955), crate (185,1836); BUCKET bucket
  (640,1560), rim y 1028, ladle (963,1218), waterTop 1036; FLOOR lowCorner (171,1247); BEDTOP dent (273,1398), pillow
  (476,1234), lamp (150,1900), gogoHead (2700,1649) = OFF-FRAME; PILLOW pillow (565,1031), dent (280,1121), faceSpot
  (544,988); WINDOW sill (540,1000), opening (300,520)-(780,1000), floor 1840; HERO creature box (0,440)-(1080,1500).
- CAMERA = `{zoom, cx, cy}` on the 1080x1920 page (1.00 = the view as painted); E = ease in-out, lin = linear.
- Creature visibility (lore: it swallowed its stone at 4a): from 4a end to 16c it is INVISIBLE: `vis 0` = only drips;
  `vis .15` = glints only (eyes, claw tips). Never a silhouette between 4a and 16c.
- Care (every block): a river creature, never a person; nobody sent it; no witch; gogo and the girl are loved, never
  mocked; folklore painterly look only (LK + Sol colours), never the crime ink look; no lettering painted anywhere.
- Hands simple (one silhouette, thumb, 3-4 lobes); creature hands = `TC.hand` fans (3 hooked claws + thumb, web).
- SOUND ids: library ids from `node tools/sound/find.mjs`; `NEW tl-...` = nothing fits, the mix thread makes it.
  Music = recorded horror orchestra with umakhweyana bow, low male choir, ngoma drum (STORY "Music"), never synth.
  Motif `tl-motif` (NEW): one water drip + one umakhweyana bow note.

---------------------------------------------------------------------------------------------------------------------
# PART 1: shots 1-12 (0.00-36.00 at 1x; posted 0.00-33.33)

```
SHOT 1  0.00-2.30 s  (L01 at 0.10: "Never let your foot hang off the bed." foot@0.80, bed@1.63, end 1.86)
STORY: a girl sleeps with her bare foot hanging off the bed, and something wet and clawed reaches up for it from the dark.
THREAT SIGN: the frame-0 arm + hand (TC.arm0) rising from the black gap under the bed, lower left, from frame 0;
  hand 215 px, whole arm ~616 px (>= 25 % of height with the foot).
BEFORE NEXT BEAT: claw tips 1 finger's width (30 px) below her hanging toes, 0.4 s clear (1.90-2.30).
WHERE: TS FRAME0 (NIGHT, threat .45, shutter shut, lampWick low). Girl: TP.girl({light:"NIGHT"}), pose
  `asleep_foot` {k 0, curl 1}, at {x -100, y 769, u 9.3, flip true} (head right at ~(1037,784), hanging ankle at
  (209,1117)); hanging leg redrawn over the hem in clip [0,960,380,1500] (as combined-sheets hFrame0). Creature: TC.arm0
  emergence c = (128,1758) (A.arm + (-100,+60)), st {k 21, spread .5, curl .3, glint 1, vis 1, owner "tok"}.
LOOKS: the girl asleep (eyes shut, no look). The claws aim at her hanging toes the whole shot (the only target).
ACTING: girl breath (t), toes still. Arm: 0.00-0.40 only the claw tips show above the black (pts shortened, wrist at
  emergence + (40,-120)); 0.40-1.90 the arm unfolds up toward the foot (E): wrist travels to (190,1300) (>= 150 px of
  travel by 1.8 s, playbook DB A11), fingers open spread .3 -> .7, curl .3 -> .1; 1.90-2.30 the fingers flex once (curl
  .1 -> .35 -> .15) one finger's width short. Motion onset 0.40 s (rule 0.3-0.8).
PROPS: none held. School shoes at the bed foot (set, T2a item 5), spectacles + mug on the crate (set).
CAMERA: lin push {1.00, 400, 1100} -> {1.10, 330, 1150} over 0.00-2.30 (moves from frame 0, push only).
LIGHT/LOOK: NIGHT .45 (frame-0 numbers DESIGN-SETS 1b: lamp ember high-left, claw moonCut the brightest mark).
SOUND: `tl-motif` (NEW: drip + bow note) at 0.00; music `tl-m01-hook` (NEW: low strings, bow drone) from 0.00;
  `vl-drip` 0.4 at 0.45 and 1.60 (unseen wet sound in second 1).
REF: ref/tokoloshe-look-2-frame0-r2.jpg; combined-sheets hFrame0.
NOT: no gogo, no eyes yet, no full creature; the claws never touch the foot; no near-black field (moon slash breaks the
  under-bed black); no title or caption painted in.
CHECK: 12 fps strip 0-2.5 s: claws visibly moving from 0.40, >= 150 px wrist travel by 1.80; still at 2.0: claw tip
  25-40 px below the lowest toe; girl's body on the mattress (mattressTop 895), not floating.
```

```
SHOT 2a  2.30-4.00 s   2b  4.00-5.60 s   (L02 at 2.40: "In South Africa... the Tokoloshe is under it." Africa@2.83,
  Tokoloshe@4.10, under@5.04, end 5.58)
STORY: under the bed there are eyes: it is the Tokoloshe, and it is right under her.
THREAT SIGN: two small yellow eyes (TC.eyes) centre-low and the clawed hand reaching up, both in frame the whole shot.
BEFORE NEXT BEAT: 2b: her foot gone up out of frame and the empty hand closing on air, 0.3 s clear (5.30-5.60).
WHERE: TS UNDER (NIGHT, threat .45, bricksOut 0). Girl's hanging foot at the top: pose `asleep_foot` {k 0, curl 1},
  at {x -64, y -368, u 20, flip true} (puts the hanging ankle at ~(600,380), below the hem; the rest of her is above the
  frame); CHECK the shin comes down over the mattress hem, not through the rail. Creature: TC.eyes c (540,1150)
  {gap 330, disc 44, socket 88, vis 1, halo .25}; TC.hand wrist (640,900) {k 20, rot -90 (fingers up), spread .4,
  hk 1, glint 1, vis 1}. Body not drawn (deep dark behind the eyes; the moon bar crosses the floor at y ~1450).
LOOKS: 2a the eyes look up at her foot (look [0,-12] px) because that is what it wants; 2b same; the girl sleeps.
ACTING: 2a 2.30-2.70 eyes closed (blink 1), 2.70 they open (blink 1 -> 0 in 3 frames: the motion onset of the shot),
  2.70-4.00 pupils track up 12 px; the hand rises wrist y 900 -> 820 (E). 2b (cut on "Tokoloshe" 4.10 -> cut at
  4.00): 4.00-4.90 fingers stretch, spread .4 -> .8, claw tip to 30 px under her toe (measure TC.handTip vs the
  toe); 4.90-5.30 (on "under it") she pulls her foot up in her sleep: asleep_foot k 0 -> 1 (E, 0.4 s), foot exits the
  top of the frame; 5.30-5.60 the claws snap shut on air (curl .1 -> .9, 3 frames).
PROPS: none.
CAMERA: 2a {1.00, 540, 900} -> {1.08, 560, 860} lin. 2b {1.30, 620, 700} -> {1.38, 620, 660} lin (closer: toes + claws).
LIGHT/LOOK: NIGHT .45 (eyes + claw moonCut the brightest marks).
SOUND: music choir chord low `tl-m01-hook` from 2.40; `vl-drip` 0.3 at 3.20; claw snap: `grab` 0.4 at 5.30.
REF: DESIGN-SETS view UNDER; combined-sheets NIGHT cell (eyes (540,1180) + hand).
NOT: no face or body around the eyes (eyes only); eyes never on pure underBed black (halo .25 + moon bar behind);
  no touch of the foot.
CHECK: still at 4.80: toe-to-claw gap 25-40 px; still at 5.50: foot out of frame, claws shut; eyes >= 300 px apart.
```

```
SHOT 3  5.60-8.10 s   (L03 at 5.70: "That's why they put their beds on bricks." beds@7.07, bricks@7.65, end 7.91)
STORY: (THE RULE) the bed stands on two bricks per leg, and that is exactly why its hand falls short.
THREAT SIGN: the creature itself jumping at the mattress edge, a dark silhouette on the moon bars, hand slapped flat.
BEFORE NEXT BEAT: the two-brick stack full in frame under the leg with the hand sliding back down past it (7.70-8.10).
WHERE: TS LEGS (NIGHT, threat .45, bricksOut 0): leg x 540, floor 1800, mattress edge 204, hem 356; bricks 418x200 px.
  Creature: TC.body("jump", {x 760, y 1800, k 19, view "side", facing -1 (nose toward the leg), vis .5 (dark
  silhouette), wet 1, rim "moon", light 1, shadow true}); its highest claw tip must land at y 432 +-10 (= 72 u, one hand
  = 12 u short of the 84 u mattress edge); measure with TC.measure(...).hands. No people in frame.
LOOKS: its eyes look up at the mattress edge (look [0,-15]) because she is on top of it.
ACTING: 5.60-6.10 the camera drops (below); 6.10 (on "why") it springs: lift 0 -> max over 6.10-6.45 (ease-out), near
  hand slaps flat at the top (spread 1) 6.45; 6.45-6.75 hangs; 6.75-7.20 falls back to the floor (ease-in), claws
  scraping down the brick faces (claw curl .6); 7.20-8.10 crouched beside the stack, dripping, head tilted up (pose
  "crouch", look [0,-20]), breath. One jump only.
PROPS: bricks are the set (two on edge under the leg, 12 pits).
CAMERA: tilt-down: {1.00, 540, 600} -> {1.00, 540, 1100} over 5.60-6.10 (E: "drops to the bed legs"), then hold with a
  4-frame 10 px jolt down at the slap 6.45.
LIGHT/LOOK: NIGHT .45 (section 4 grade 0-7.6).
SOUND: slap `swim-splash` 0.5 at 6.45 (wet slap; stand-in) + music sting `tl-m01-hook` hit at 6.45; claw scrape
  NEW `tl-claw-brick` 0.4 at 6.80.
REF: DESIGN-SETS view LEGS ("slap: hand 190 px+").
NOT: the hand never reaches the mattress or the blanket hem (hem y 356: claw stays >= 70 px below); no second jump;
  no colour reveal (vis .5 max).
CHECK: still at 6.50: gap between claw tip and mattress edge 210-240 px; 12 fps strip 6.0-7.3: up, slap, down; the
  silhouette sits on the moon bars / puddle, never on underBed black.
```

```
SHOT 4a  8.10-10.80 s   4b  10.80-13.80 s   (L04 at 8.20: "It swallows a stone and vanishes. Whoever it reaches...
  never wakes up." stone@8.91, vanishes@9.63, whoever@10.86, reaches@11.70, never@12.04, wakes@13.02, end 13.56)
STORY: (THE STAKE) it swallows a river stone and turns invisible, and anyone it reaches never wakes up.
THREAT SIGN: 4a the head with the open needle-tooth mouth + the webbed hand + the stone, filling the frame;
  4b drops falling out of empty air and wet marks climbing toward the sleeping girl.
BEFORE NEXT BEAT: 4a: the empty space where the hand was, drops still falling, 0.4 s (10.40-10.80). 4b: her sleeping
  face with the last wet mark 1 hand from her, 0.6 s clear (13.20-13.80).
WHERE: 4a TS MOUTH (NIGHT, threat .6): TC.head c (600,1150) {k 28, yaw 22, facing -1, mouth 1 -> 0, gulp -1 -> 0..1,
  wet 1, vis 1}; TC.hand wrist (760,520) {k 25, rot 100 (fingers down-left), spread .2, curl .5, glint 1, reveal 1}
  (hand ~300 px); stone TS.prop("stone", x, y, 25, {wet 1, glint 1, state "night"}) (175 px) held in the claws, palm
  (0,-2.7). 4b TS FRAME0 (NIGHT, threat .6): girl as shot 1 but foot pulled up: `asleep_foot` {k 1, curl 1}, at {x -100,
  y 769, u 9.3, flip true}; drops: TC.body("crouch", {x 330, y 1700, k 9.3, view "side", facing 1, vis 0, wet 1}) (vis 0 =
  only its drips); climbing marks: MISSING M1 (fallback below).
LOOKS: 4a its eye looks at the stone in its hand (head yaw 22, eye toward upper right) then rolls up as it gulps;
  4b nobody looks; the marks travel toward her face (head at (1037,784)).
ACTING: 4a 8.10-8.60 the hand lowers the stone over the open mouth (wrist (760,520) -> (700,760), E); 8.91 (on
  "stone") claws open, the stone drops into the mouth (4 frames, falls 180 px); 9.05 mouth 1 -> 0 (3 frames), gulp 0 -> 1
  over 9.05-9.65 (the lump goes down the throat pouch); 9.63 (on "vanishes") hand reveal 1 -> 0 (wrist to claw tips) and
  head vis 1 -> 0 over 9.63-10.30 (E); 10.30-10.80 only drips keep falling from where it was (wet beads in empty air).
  4b 10.80-13.20 drops fall from empty air beside the bed foot (x ~330, one per 0.4 s) while wet marks appear one by
  one up the blanket hem and along the blanket toward her (every 0.45 s, 6 marks, from (330,1000) to (820,860));
  12.04 ("never") the marks stop 1 hand (~110 px) from her shoulder; 13.02 ("wakes") she breathes on, unaware.
PROPS: stone (held then swallowed). Blanket = set.
CAMERA: 4a {1.00, 640, 900} -> {1.10, 640, 960} lin (macro). 4b lin pan {1.60, 330, 1000} -> {1.45, 820, 880} over
  10.80-13.20, then hold-push {1.45 -> 1.52} to 13.80 on her face.
LIGHT/LOOK: 4a NIGHT .6 (section 4 grade 7.6 .6); 4b NIGHT .6.
SOUND: NEW `tl-gulp` (wet gulp, animal throat) 0.6 at 9.05; strings dip `tl-m01-hook` at 9.63; `vl-drip` 0.35 on every
  falling drop in 4b; music low hold under "never wakes up".
REF: DESIGN-SETS view MOUTH ("hand 300 px, mouth 380 px wide, pebble 175 px"); STORY I2.
NOT: no hand slap or bite on the girl; no visible body in 4b (vis 0); the head is a river animal (no nose, lips, brows,
  ears); the girl is never touched.
CHECK: still at 9.00: stone 170-180 px above/in the mouth, teeth row visible; 12 fps strip 9.6-10.4: the hand fades
  wrist-first; 4b still at 12.1: marks read as webbed claw marks, a clear gap to her.
```

```
SHOT 5a  13.80-16.40 s   5b  16.40-17.10 s   (L05 at 13.90: "One hot night, a girl could not sleep." night@14.86,
  girl@15.90, sleep@16.73, end 17.10)
STORY: one hot night in a round thatched room, a girl cannot sleep; gogo sleeps on her own high bed; the window is shut;
  and something has already touched the water bucket.
THREAT SIGN: (after 10 s) 5b: rings spreading in the bucket with nobody near it.
BEFORE NEXT BEAT: 5b: the second ring reaching the rim, 0.4 s (16.70-17.10).
WHERE: 5a TS WIDE (NIGHT, threat .1, shutter shut, lampWick low): girl TP.girl({light:"NIGHT"}) `fan` {t: 3 Hz hand}
  lying on her bed, soles toward the lens at the bed's foot, head at her pillow toward the window, bed centre A.girlBed
  (204,1047), u 2.8 (MISSING M2: lying seen along the bed; fallback below); gogo TP.gogo({light:"NIGHT"}) `asleep` on her
  bed around A.gogoBed (744,1026), u 2.8, same fallback. Both beds on bricks (set). 5b TS BUCKET (NIGHT, threat .3,
  rings 0 -> 1, ladle "hung"); no people, no prints yet.
LOOKS: 5a she looks up at the thatch (lookY -.6), tired, because of the heat; gogo asleep. 5b nobody.
ACTING: 5a 13.80 she turns from her back to her side (pose rot/yaw swap over 0.4 s, E), 14.40-16.40 fans her face with
  one hand at 3 Hz, kicks the blanket off one leg at 15.20; gogo breath only. 5b 16.40 first ring starts at the centre,
  rings 0 -> 1 over 16.40-17.10 (two rings), the ladle handle shivers 2 deg at 16.50.
PROPS: 5a lamp low on the crate (set), bucket at the right edge (set). 5b bucket + ladle "hung" (set).
CAMERA: 5a {1.00, 540, 1000} -> {1.06, 450, 1020} lin (slow drift toward her bed). 5b {1.10, 640, 1100} hold + 1 %
  push (it is a 0.7 s insert).
LIGHT/LOOK: NIGHT; 5a threat .1 (heat, warm lamp corner), 5b .3 (section 4: 11.6 (5) .1; the insert is the danger sign).
SOUND: `night-insects` 0.08 from 13.80 (crickets, under all of 5-12); music thins to one bow drone (calm 1); 5b
  `vl-drip` 0.4 at 16.40 (the ring's drop: something dripped into it).
REF: DESIGN-SETS views WIDE, BUCKET; Sol look-4 for the room.
NOT: no prints yet (they come at 8a); no creature drawn; nobody near the bucket; the window stays SHUT.
CHECK: 5a still at 15.0: both beds on bricks readable, girl's fanning hand >= 40 px of travel; 5b rings visible at 0.7 s.
```

```
SHOT 6a  17.10-19.30 s   6b  19.30-21.40 s   (L06 at 17.20: "So she took one brick from under her bed... to hold the
  window open." brick@17.98, bed@18.87, hold@19.83, window@20.19, open@20.43, end 20.80)
STORY: she breaks the rule for a small reason: she slides one brick out from under her bed and wedges the window open
  with it; cool moonlight pours in and she smiles.
THREAT SIGN: (after 10 s) 6a the corner of her bed dropping low, the danger she just made.
BEFORE NEXT BEAT: 6a the corner sitting low on ONE brick, 0.4 s (18.90-19.30); 6b her smile in the moon, 0.6 s (20.80-21.40).
WHERE: 6a TS LEGS (NIGHT, threat .2, bricksOut 0 -> 1 at 18.85): girl TP.girl({light:"NIGHT"}) `brick_slide` (6),
  at {x 1180, y 1800, u 19, yaw -90 (faces screen-left at the leg), o.ground 0}: only her forearms, hands and knee are in
  frame (head off the top); hands on the lower brick: hands.L px (400,1700), hands.R px (720,1700) (brick grip = hold the
  long sides, TS.prop brick header (0,-5)); the brick TP.held(..., {kind "brick", hand "R"}) once it leaves the stack.
  6b TG WINDOW (MOON, threat 0, shutter "shut" -> "open"): girl `brick_sill` (tiptoe + smile), at {x 820, y 1840, u 8,
  yaw -70 (3/4 to the window at screen-left, face readable)}; brick in her right hand, then on the sill at (480,1000).
LOOKS: 6a she looks at the brick in her hands (head nod down) because she is careful not to wake gogo; 6b she looks at
  the window/the moon (lookAt (540,700)), 20.80 she smiles out at the cool air.
ACTING: 6a 17.10-17.95 hands grip and pull: the brick slides out to screen-right 0 -> 300 px (ease-out, under "brick");
  18.85 the corner drops (bricksOut 0 -> 1, dropPx 200: the leg sits on the one remaining brick) with a 4-frame 14 px
  camera jolt; 18.90-19.30 she freezes, holding the brick, listening (no gogo reaction). 6b 19.30-19.80 she reaches up on
  tiptoe; 19.83 (on "hold") the leaves swing in (shutter "open", t 0 -> 1 over 0.4 s), she wedges the brick on the sill
  20.19-20.40; 20.43 moon pours across her (moon slot opacity .35 -> .57 over 0.3 s), her dress stirs; 20.80 smile
  (expr smile 0 -> 1, open 1).
PROPS: brick (22 x 10.5 u, held by the long sides, then lying on the sill on edge). Window leaves (set).
CAMERA: 6a {1.00, 540, 1500} hold + 3 % push; jolt at 18.85. 6b {1.00, 600, 900} -> {1.08, 620, 860} lin.
LIGHT/LOOK: 6a NIGHT .2; 6b MOON 0 (section 4: 12.2 (6) MOON 0: cool relief).
SOUND: brick scrape NEW `tl-brick-scrape-soft` 0.4 at 17.30; thump `thud` 0.6 at 18.85 + `dr-mattress-creak` 0.3;
  window `bs-creak` 0.5 at 19.83; cool air: `winter-wind` 0.08 from 20.43 (soft); crickets louder from the window.
REF: DESIGN-SETS views LEGS ("6a brick out, thump"), WINDOW ("6b wedge, moon pours, smile"); people-poses brick_slide,
  brick_sill.
NOT: no eyes or drips in 6 (the calm before; the threat sign is the dropped corner); gogo does not wake; she never looks
  under the bed.
CHECK: 6a still at 19.0: one brick left under the leg, corner visibly lower (200 px); 6b still at 21.0: brick on the sill
  between the open leaves, her face + smile >= 150 px, moon on her face.
```

```
SHOT 7  21.40-25.40 s   (L07 at 21.50: "Now one corner stood low... and her foot slid over the edge." low@22.54,
  foot@23.80, slid@24.04, edge@24.84, end 25.06)
STORY: with the corner low she falls asleep, her foot slides over the edge again, and in the low gap beside it two
  yellow eyes open; she does not see them.
THREAT SIGN: the low corner + its gap from the first frame; the eyes from 24.90.
BEFORE NEXT BEAT: eyes open next to her hanging foot, 0.5 s clear (24.90-25.40).
WHERE: TS UNDER (MOON, threat .3, bricksOut 1: the stack under the low corner has ONE brick; CHECK which stack drops
  and keep the eyes beside that one). Girl's foot as shot 2: `asleep_foot` {curl 1}, at {x -64, y -368, u 20, flip true},
  k 1 (up, out of frame) -> 0 (hanging, ankle ~(600,380)). Creature: TC.eyes c (760,1000) {gap 300, disc 40, socket 80,
  vis .15 (glints only: it is invisible), blink 1 -> 0, halo .25, look [-10,-20]}.
LOOKS: the girl asleep (eyes shut), so she misses the eyes; the eyes look up-left at her foot.
ACTING: 21.40-22.60 the hem sways and settles as she lies down above (hem cloth swing, set t); 22.54 ("low") a slow
  push to the low corner; 23.80-24.60 (on "foot slid") her foot slides down over the edge into frame: asleep_foot k 1 ->
  0 (E, 0.8 s), toes relax; 24.90 the eyes open (blink 1 -> 0 in 3 frames), pupils narrow onto the foot by 25.30.
PROPS: none (the pulled brick is on the sill).
CAMERA: lin push {1.00, 540, 700} -> {1.25, 660, 700} over 21.40-25.40.
LIGHT/LOOK: MOON .3 (section 4: 16-27 MOON .3 -> .5); the moon slot lands on the low corner (DESIGN-SETS 1b).
SOUND: one umakhweyana bow note held `tl-m02-heat` (NEW) from 22.54; crickets; `tl-motif` at 24.90 (drip + bow).
REF: DESIGN-SETS view UNDER ("7 low corner, moon"); STORY 7 (merged shot).
NOT: no hand, no body, no prints yet (eyes only, vis .15); she never wakes in this shot.
CHECK: still at 25.2: both eyes and the foot in frame, eyes within 250 px of the foot, the one-brick stack readable.
```

```
SHOT 8a  25.40-26.90 s   8b  26.90-28.00 s   (silent 2.6 s: no line)
STORY: wet footprints come out of the gap one by one, stop right under her hanging foot, then turn away to the bucket.
THREAT SIGN: the wet prints appearing out of nothing, and her foot.
BEFORE NEXT BEAT: 8a the last print stopped under her foot and her toes twitching (26.40-26.90); 8b the prints heading
  to screen-right toward the bucket, 0.3 s (27.70-28.00).
WHERE: 8a TS UNDER (MOON, threat .45, bricksOut 1), girl foot as shot 7 (k 0, hanging). Prints TC.prints({pts:
  [[560,1180,95],[600,1260,95],[565,1340,95],[605,1420,95],[590,1500,95]], k 14, squash .5, born [25.50,25.80,26.10,
  26.40,26.40]}) (heel centres; deg 95 = toward the lens). Creature otherwise vis 0. 8b TS FLOOR (MOON, threat .45,
  prints 0 in the set; prints drawn by TC.prints): pts [[230,1300,0],[380,1290,0],[530,1305,0],[680,1290,0]]
  (heading screen-right = E, toward the bucket), k 14, squash .5, born [26.95,27.20,27.45,27.70], drag true.
LOOKS: nobody looks (she sleeps). The prints' toes point at her foot (8a) then at the bucket (8b): that IS the look.
ACTING: 8a prints appear one per 0.3 s, each with a bright rim for 4 frames (born) and 2-3 drip dots; the 4th and 5th
  print land side by side under the foot (it stands there); 26.40-26.80 her toes twitch (asleep_foot k 0 -> .08 -> 0).
  8b prints appear one per 0.25 s, turning 90 deg from the gap toward screen-right.
PROPS: none.
CAMERA: 8a {1.15, 600, 1000} hold, 2 % push. 8b {1.00, 500, 1280} -> {1.06, 620, 1280} lin (follows the prints).
LIGHT/LOOK: MOON .45.
SOUND: wet pats `gh-wetstep` 0.3 on each print (one per print, pitched down -3 st: small, not a shoe); no music, only
  crickets + `vl-drip` 0.25 at 26.40.
REF: DESIGN-SETS views UNDER ("8a prints come out"), FLOOR ("8b turn to the bucket"); STORY I3.
NOT: never a child's foot shape (webbed fan + 3 claw nicks, toes out 20 deg); no line, no body; she does not wake.
CHECK: still at 26.6: 5 prints, the last two under the foot; 12 fps strip 26.9-28.0: prints appear in order, heading right.
```

```
SHOT 9  28.00-30.10 s   (L08 at 28.10: "First, it drank." it@28.92, drank@29.00, end 29.25)
STORY: the ladle lifts out of the bucket by itself, tips, and the water pours into nothing: it is drinking.
THREAT SIGN: the floating ladle and the stream that vanishes 38 u above the floor.
BEFORE NEXT BEAT: the stream cut off in the air, the ladle dripping, 0.4 s (29.70-30.10).
WHERE: TS BUCKET (MOON, threat .5, rings 1, ladle "hung" -> "pour", pour 0 -> 1). Last 2 prints arriving at the bucket
  foot: TC.prints pts [[300,1600,0],[470,1585,0]], k 19, squash .5 (already born). Creature vis 0 (only drips under the
  stream end).
LOOKS: nobody; the ladle's tip points down at where its mouth must be.
ACTING: 28.00-28.50 the ladle lifts off the rim (hung -> pour: MISSING M3 tween; fallback below), rises 120 px;
  28.50-28.90 it tips (bowl at ~(1,-50) u = y ~610, handle end (+16,-76) u, TS bucket "pour"); 28.90-29.70 the stream
  pours from the lip and ends in mid-air 38 u above the floor (y 1560 - 38 * 19 = 838, beside the bucket: the height of
  its mouth), rhythmic gulps every 0.35 s (the stream end bulges); 29.70 it stops, the ladle hangs tipped, dripping.
PROPS: bucket + ladle (set): ladle handle end (+14,-52) u when "pour" (TS header).
CAMERA: {1.00, 640, 1000} -> {1.10, 680, 860} lin (rises with the ladle; keeps bucket rim y 1028 and the stream end y 838 in frame).
LIGHT/LOOK: MOON .5.
SOUND: water glug NEW `tl-ladle-pour` (a thin stream poured from a ladle, 1 s) at 28.90; swallowing `tl-gulp` 0.4 x2 at
  29.20 and 29.55; crickets.
REF: DESIGN-SETS view BUCKET ("9 ladle pours into nothing"); STORY I4.
NOT: no hand on the ladle (invisible); the water never hits the floor; no splash.
CHECK: still at 29.3: the stream visibly ends in air, gap to the floor > 2 bucket heights; ladle never inside the bucket wall.
```

```
SHOT 10  30.10-31.90 s   (L09 at 30.20: "Then it came back for her." back@30.83, her@31.28, end 31.40)
STORY: the wet footprints come back, faster, straight to her low corner.
THREAT SIGN: the fast prints and the low corner of her bed at the left.
BEFORE NEXT BEAT: the last print at the foot of the low corner, 0.3 s (31.60-31.90).
WHERE: TS FLOOR (MOON, threat .5): low corner A.lowCorner (171,1247). TC.prints pts [[1000,1330,180],[820,1320,180],
  [640,1310,180],[460,1290,180],[290,1270,180],[200,1255,180]] (heading screen-left), k 14, squash .5, stride 34 u,
  born every 0.22 s from 30.20; the 8b prints stay (older, rim dulled).
LOOKS: nobody; the prints aim at her corner.
ACTING: prints run in at 4.5 per second; the last one lands at the corner 31.30 (on "her"), its drip dots fall 31.30-31.60.
PROPS: none.
CAMERA: lin push {1.00, 700, 1280} -> {1.22, 260, 1230} over 30.10-31.90 (chases the prints to the corner).
LIGHT/LOOK: MOON .5.
SOUND: ngoma drum pulse starts `tl-m03-pulse` (NEW: ngoma pulse, low choir) at 30.20; `gh-wetstep` 0.3 per print (faster).
REF: DESIGN-SETS view FLOOR ("10").
NOT: no body; the prints never lead away again.
CHECK: 12 fps strip 30.1-31.9: 6 prints in order, the camera ends on the low corner.
```

```
SHOT 11  31.90-33.10 s   (silent 1.2 s: no line)
STORY: the blanket at the foot of her bed dents as a small weight climbs on; her foot jerks up; her eyes open.
THREAT SIGN: the dent (TC.dent) near the lens.
BEFORE NEXT BEAT: her eyes open wide, 0.4 s (32.70-33.10).
WHERE: TS BEDTOP (MOON, threat .6, dent drawn by TC). TC.dent({x 273, y 1398, k 11, squash .55, t0 31.95, fists true,
  tail false}) (A.dent; 300-360 px). Girl TP.girl({light:"MOON"}) at the pillow: MISSING M2 (lying seen from the foot);
  fallback: `whisper` pose with expr {open 0 -> 1.2, brow .8} at {x 476, y 1810, u 6, yaw 0} (hips on the mattress at
  the pillow, legs under the blanket toward the lens; CHECK the hips sit on the mattress: seatY 87).
LOOKS: 32.70 her eyes open and look straight down the bed toward the foot end (toward the lens), because the bed moved.
ACTING: 31.95-32.30 the dent sinks (dent depth 0 -> 1, the wet patch starts spreading 2 u/s); the bed rocks 6 px;
  32.30 the blanket hump of her foot jerks up 40 px (her foot pulls up under the blanket); 32.60-32.80 her eyes snap open
  (open 0 -> 1.2), head lifts 8 px.
PROPS: blanket (set); lamp bottom-left at A.lamp (150,1900), low wick.
CAMERA: {1.00, 420, 1300} hold, then a 3 % push 32.60-33.10.
LIGHT/LOOK: MOON .6 (section 4: 27-31 (11-12) .6).
SOUND: bedspring creak `dr-mattress-creak` 0.5 at 31.95; ngoma pulse continues; crickets stop at 31.95 (silence trick).
REF: DESIGN-SETS view BEDTOP ("11"); combined-sheets none (new cell).
NOT: no body (vis 0), no eyes in the dent; the dent is a creature's haunch + two fists, never a person's shape.
CHECK: still at 32.4: dent 300-360 px, darker wet patch; still at 33.0: her open eyes readable at u 6 (face >= 60 px).
```

```
SHOT 12a  33.10-34.20 s   12b  34.20-35.20 s   12c  35.20-36.00 s   (L10 girl at 33.20: "Gogo..." end 33.51;
  L11 at 34.30: "Her gogo didn't move." didn't@35.05, move@35.50, end 35.78)
STORY: she whispers to gogo across the room; gogo does not stir; behind the girl the dent creeps up the blanket toward
  her knees (opens: why won't gogo wake?).
THREAT SIGN: the dent moving in 12a and 12c; gogo's stillness in 12b.
BEFORE NEXT BEAT: 12c the dent at her knees while she still looks away at gogo, 0.5 s (35.50-36.00).
WHERE: 12a + 12c TS BEDTOP (MOON, threat .6): girl `whisper` at {x 476, y 1810, u 6, yaw 40 (turned screen-right toward
  gogo's bed, off-frame right: A.gogoHead x 2700)}; TC.dent x,y lerp (273,1398) -> (360,1340) in 12a, (360,1340) ->
  (430,1290) in 12c (below her knees), k 11, t0 31.95 (wet patch keeps spreading), squash .55. 12b TG GOGO (state MOON,
  threat .6, bricksOut 0) crop [500,760,1080,1791] (9:16 box on gogo's head + pillow): gogo TP.gogo({light:"MOON"})
  `asleep` lying on her bed, head right at A.pillow, mattress top 1158, k 4.4 view scale (u 4.4).
LOOKS: 12a the girl looks screen-right across the room at gogo (lookAt off-frame right) because she wants help; she does
  not look at the dent. 12b gogo eyes shut. 12c the girl still looks right.
ACTING: 12a 33.20 whisper (talk .6 on "Gogo...", mouth small, brow .9 fear), she leans 6 px right; the dent creeps
  (ease-in-out). 12b gogo breathes slowly (breath t), no movement on "didn't move"; one slow exhale 34.80. 12c the girl
  whispers again silently (talk .3, 35.30-35.70), the dent creeps to her knees, the blanket over her knees dips 10 px.
PROPS: lamp low (set); gogo's spectacles + mug on the crate (set, not in these crops).
CAMERA: 12a {1.10, 450, 1320} hold + 2 %; 12b {1.00} on the crop, lin push 1.00 -> 1.06 toward gogo's face; 12c {1.00,
  440, 1300} hold (wider than 12a, so the dent and her face are both in).
LIGHT/LOOK: MOON .6; 12b the moon slot from the open window lies across gogo's blanket.
SOUND: L10 = K voice (girl whisper); music builds `tl-m03-pulse` (orchestra adds low choir under 12b); bedspring
  `dr-mattress-creak` 0.25 at 35.30.
REF: DESIGN-SETS views BEDTOP, GOGO; people-poses whisper, people-gogo asleep.
NOT: no creature body; gogo is not dead or grey here (grey 0): only deeply asleep; the girl never sees the dent in 12.
CHECK: 12a + 12c stills: girl's face + dent both in frame; 12b gogo's face >= 120 px, eyes shut, peaceful.
```

---------------------------------------------------------------------------------------------------------------------
# PART 2 (first half): shots 13-18 (36.00-51.30 at 1x; posted 33.33-47.50). Shots 19-24 of P2: SHOT-SPEC-B.md.

```
SHOT 13a  36.00-37.10 s   13b  37.10-38.70 s   (L12 at 36.10: "She turned up the lamp. Nothing." lamp@36.73,
  Nothing@37.44, end 37.72)
STORY: (FALSE HOPE) she turns up the lamp and flings the blanket back: flat, nothing; but beside her pillow, out of her
  view, a second dent sinks.
THREAT SIGN: 13b the second dent sinking beside the pillow behind her.
BEFORE NEXT BEAT: the second dent fully sunk while she stares at the empty foot end, 0.5 s (38.20-38.70).
WHERE: 13a TS FRAME0 (state LAMP, threat -.3, lampWick low -> up at 36.73) crop [0,250,540,1210] (the lamp + crate,
  high left; lamp flame A.lampFlame (172,520)): girl TP.girl({light:"LAMP", lampSide -1}) `wick` with o.R = the wick
  wheel px (lamp origin = crate top + (2.5,-60) u; wheel at 66 u from the floor: CHECK the hand lands on the wheel, never
  the glass), at {x 620, y 1500, u 9.3, yaw -60} (seated on the bed foot, only arm + shoulder + face in the crop).
  13b TS BEDTOP (LAMP, threat -.3 -> .3): girl `blanket_fling` {k 0 -> 1} at {x 476, y 1810, u 6, yaw 0}; first dent
  gone (blanket flat, the wet patch stays as a dark stain at (430,1290)); second dent TC.dent({x 600, y 1250, k 8, squash
  .55, t0 37.95, fists true}) right of the pillow on the gap side, BEHIND her line of sight.
LOOKS: 13a she looks at the wick wheel (because her hand must find it in the dark), then at the bed as the light comes up;
  13b she looks down the bed at the foot end (lookY .4, toward the lens), where the dent was, NOT at the pillow side.
ACTING: 13a 36.10-36.70 hand to the wheel; 36.73 (on "lamp") one turn: flame 4 -> 9 u over 0.3 s, lamp pool .26 -> .34,
  warm light swells over her face. 13b 37.10-37.40 she flings the blanket back (k 0 -> 1, E 0.3 s); 37.44 ("Nothing.")
  the blanket lies flat, she breathes out (shoulders drop 6 px, expr brow .8 -> .2); 37.95-38.40 the second dent sinks
  beside her pillow (depth 0 -> 1), the bed dips 4 px on that side; she does not turn.
PROPS: lamp (set, wick up from 36.73); blanket (set + pose).
CAMERA: 13a {1.00} on the crop, hold, 2 % push; 13b {1.00, 520, 1300} -> {1.06, 560, 1280} lin (drifts toward the new dent).
LIGHT/LOOK: LAMP (section 4: 31.4 (13) LAMP -.3 warm hope, sours to .3 by the second dent): threat -.3 to 37.90, -.3 ->
  .3 over 37.90-38.70.
SOUND: wick wheel click `latch-click` 0.3 at 36.73; warm chord NEW `tl-m04-hope` (short, choir + strings) at 36.80, turns
  sour (one flat bow note) at 37.95; blanket `mp-rustle` 0.4 at 37.10; bedspring `dr-mattress-creak` 0.25 at 37.95.
REF: DESIGN-SETS views FRAME0 (lamp high left), BEDTOP ("13"); people-poses wick, blanket_fling.
NOT: she never looks at the second dent here; no body, no eyes; the lamp hand never on the glass.
CHECK: 13a still at 36.9: hand on the wheel, flame bigger; 13b still at 38.5: second dent visible right of the pillow,
  her eyes on the foot end.
```

```
SHOT 14a  38.70-40.40 s   14b  40.40-41.60 s   (L13 at 38.80: "But none of the footprints led away." footprints@39.41,
  led@39.76, away@40.05, end 40.30)
STORY: (TWIST) in the lamp light the wet prints all lead to her bed and none lead away; she turns and sees the dent by
  her pillow, inches from her face.
THREAT SIGN: 14a the prints all pointing in to her bed; 14b the dent beside her face.
BEFORE NEXT BEAT: 14b her face and the dent in one frame, her eyes on it, 0.6 s (41.00-41.60).
WHERE: 14a TS FLOOR (LAMP, threat .5): the shot-8b + shot-10 prints all as drawn (rims dull, heading to A.lowCorner
  (171,1247)), no print heading out; lamp pool now warm on the floor. 14b TS PILLOW (LAMP, threat .6): girl
  `sees_dent` with her face at A.faceSpot (544,988), u 15 (CHECK with TP.faceAt: face >= 220 px wide); TC.dent({x 280,
  y 1121, k 15, squash .55, t0 37.95, fists true}) = A.dent, 264 px from her face.
LOOKS: 14a nobody (the camera reads the floor for her). 14b 40.40 she looks forward (toward the lens) then 40.70 turns her
  head to the dent (head yaw toward screen-left, lookAt (280,1121)) because the bed dipped beside her.
ACTING: 14a 38.70-40.40 slow push along the prints to her corner; 40.05 ("away") the push stops on the corner. 14b
  40.70-41.10 head turn (E, 0.4 s, eyes lead by 3 frames), 41.10 eyes widen (open 1 -> 1.3, brow 1), breath held (chest
  still); the dent's wet patch spreads 2 u/s.
PROPS: none.
CAMERA: 14a lin push {1.00, 900, 1300} -> {1.25, 250, 1250} (along the prints, low). 14b {1.00, 420, 1050} -> {1.08, 410,
  1060} lin (both in frame).
LIGHT/LOOK: LAMP: 14a .5, 14b .6 (section 4: 33.6-41 (14-16) .5 -> .7); amberRim on the wet edges.
SOUND: silence (music out at 38.70), one drip `vl-drip` 0.5 at 40.05; at 41.10 a single low bow note `tl-motif`.
REF: DESIGN-SETS views FLOOR ("14a none lead away"), PILLOW ("14b"); STORY I5; people-poses sees_dent.
NOT: no body, no eyes in the dent; no print leading away anywhere in frame.
CHECK: 14a still at 40.2: >= 8 prints, all toes toward the bed; 14b still at 41.3: face >= 220 px, dent 250-300 px from
  the face, eyes on it.
```

```
SHOT 15  41.60-43.40 s   (L14 at 41.70: "She kicked as hard as she could." kicked@41.98, hard@42.40, could@42.88, end 43.11)
STORY: she fights back: she kicks and shoves at the dent as hard as she can.
THREAT SIGN: the dent (the invisible creature) taking the kicks, close beside her.
BEFORE NEXT BEAT: the dent lifting off the mattress edge (the weight thrown off the bed), 0.3 s (43.10-43.40).
WHERE: TS BEDTOP (LAMP, threat .6): girl `kick` {k 0 (knees up) -> 1 (heels out)} at {x 476, y 1810, u 6, yaw 60 (turned
  to the gap side, screen-right)}; TC.dent({x 600, y 1250, k 8, squash .55, t0 37.95}) (the second dent, from 13b).
LOOKS: she looks at the dent the whole shot (lookAt (600,1250)), teeth set (expr brow -1 firm), because she is fighting it.
ACTING: 41.70 knees up (k 0); 41.98 ("kicked") kick 1: heels out (k 0 -> 1 in 4 frames), the dent jolts 30 px right;
  42.40 ("hard") kick 2, both hands shove too (hands px at the dent), the dent slides to the mattress edge (700,1240);
  42.88-43.40 ("could") kick 3: the dent lifts off (depth 1 -> 0 in 3 frames), the bed springs up 8 px, drops spray off
  the edge (bead drips from (720,1240)).
PROPS: blanket thrown back (set).
CAMERA: {1.00, 560, 1300} hold with a 6 px shake on each kick (3 frames each).
LIGHT/LOOK: LAMP .65.
SOUND: kicks: `thud-soft` 0.5 at 41.98, 42.40, 42.88; bedspring `dr-mattress-creak` 0.4 at 42.88; a wet hiss NEW
  `tl-hiss` 0.3 at 42.40 (the unseen thing reacts).
REF: DESIGN-SETS view BEDTOP ("15"); people-poses kick.
NOT: no body revealed yet (vis 0); she never hits anyone visible; no mockery: she is brave, not comic.
CHECK: 12 fps strip 41.6-43.4: three kicks, dent travels right and vanishes at the edge; her face readable.
```

```
SHOT 16a  43.40-44.20 s   16b  44.20-44.90 s   16c  44.90-46.70 s   (L15 at 43.50: "It hit the floor... and spat out its
  stone." hit@43.64, floor@43.92, spat@45.10, stone@45.83, end 46.18)
STORY: something heavy thuds to the floor, gogo jolts awake, a wet stone shoots out across the boards and the creature
  FLICKERS into sight, crouched and dripping.
THREAT SIGN: the thud splash (16a), the flicker reveal (16c).
BEFORE NEXT BEAT: 16c the creature solid (vis 1), crouched, dripping, head up at her bed, 0.5 s (46.20-46.70).
WHERE: 16a TS FLOOR (LAMP, threat .7): the landing spot (560,1350) on the lamp pool: TC.body("drip", {x 560, y 1380, k 11,
  view "q3", facing -1, vis 0, wet 1}) (vis 0: only drops + a wet splash ring on the floor). 16b TG GOGO (LAMP, threat .7)
  crop [500,760,1080,1791]: gogo `jolt` (16) u 4.4 (lying, head right at A.pillow). 16c TS FLOOR (LAMP, threat .7):
  TC.body("drip", {x 600, y 1420, k 11, view "q3", facing -1 (nose to screen-left, toward the stone and her low corner),
  vis 0 -> 1 (flicker below), wet 1, rim "lamp", lamp .6, light -1, shadow true}) (hump 484 px, on the lamp pool);
  stone TS.prop("stone", x, y, 14, {wet 1, glint 1, state "night"}) path (560,1360) -> (230,1265) (stops at the edge of
  her low corner A.lowCorner (171,1247): it lies there for shot 18).
LOOKS: 16a nobody; 16b gogo's eyes snap open looking up (at the noise); 16c it looks at the stone as it skitters
  (look [-20,0]), then 46.20 lifts its head up at her bed (look [-10,-20]): it wants the stone AND her.
ACTING: 16a 43.64 ("hit") a splash ring bursts on the floor (wet 1, 10 drops out 120 px), a 6-frame 16 px camera jolt.
  16b 44.20 gogo jolts (jolt pose t 0 -> 1 in 0.3 s), eyes open (open .8 -> 1.2), head lifts. 16c 45.10 ("spat") the
  stone shoots out from the empty air at (560,1360) skittering left (ease-out over 0.6 s, 2 bounces of 12 px); vis
  flicker: 45.20 .3, 45.27 0, 45.37 .6, 45.43 .2, 45.53 .8, 45.60 .4, 45.83 ("stone") 1 and stays; mouth .3 -> 0 after
  the spit (45.10-45.30); 45.83-46.70 crouched, drips falling, breath 1.4 Hz, throat pouch pulsing.
PROPS: the river stone (7 x 5.5 u; 98 x 77 px at k 14).
CAMERA: 16a {1.00, 560, 1300} hold + jolt. 16b {1.00} on the crop, hold. 16c {1.00, 520, 1300} -> {1.10, 520, 1280} lin
  (the creature + the stone + the corner in frame).
LIGHT/LOOK: LAMP .7; the reveal silhouette sits on the lamp pool (DESIGN-SETS 3: never on underBed).
SOUND: thud `thud` 0.8 at 43.64 + wet splash `swim-splash` 0.4; gogo's gasp NEW `tl-gogo-gasp-small` 0.4 at 44.25 (G
  voice, breath only, no word); stone skitter NEW `tl-stone-skitter` 0.6 at 45.10; brass hit NEW `tl-m05-reveal` at
  45.83; drips `vl-drip` 0.3.
REF: DESIGN-SETS view FLOOR ("16 thud, stone skitters, flicker: creature 480 px+"); creature-poses drip; STORY I6.
NOT: no human features (no nose, lips, brows, ears); never a person in a costume; no colour before 45.53; the stone never
  rolls out of frame.
CHECK: 12 fps strip 45.0-46.0: the flicker reads as on/off steps, not a fade; still at 46.4: creature hump >= 480 px, the
  stone at the corner >= 70 px, gogo's open eyes on the 16b still.
```

```
SHOT 17  46.70-48.90 s   (L16 at 46.80: "Now she could see it." see@47.48, it@47.74, end 47.90)
STORY: (HERO SHOT) the Tokoloshe close, lamp light on its wet hair and needle teeth, hissing at her.
THREAT SIGN: the creature itself, 55 % of the frame height.
BEFORE NEXT BEAT: the full hiss (mouth .3, gills flared, spikes up), 0.8 s (48.10-48.90).
WHERE: TG HERO (state LAMP, threat .8, shutter open, brick on the sill, wick up): TC.body("hiss", {x 540, y 1500, k 24,
  view "front" (combined-sheets hHero), persp 70, facing -1, wet 1, rim "lamp", lamp .7, light -1, mouth 0 -> .3, flare
  0 -> 1}) (1056 px = 55 %, head ~620 px wide). No girl: this is her POV (she is behind the lens).
LOOKS: it looks straight into the lens = at her (because she kicked it and has seen it), eyes fixed, pupils pinpoint.
ACTING: 46.70-47.40 head rises from the crouch toward the lens (look [0,-10] -> [0,0], lift 0 -> 3 u, E), weed + reed
  swing 4 frames late; 47.48 ("see") gills begin to flare (flare 0 -> 1 over 0.5 s), spikes lift; 47.90 mouth 0 -> .3
  (hiss, 4 frames), needle teeth full row; 48.10-48.90 holds the hiss, drips from the jaw and belly, throat pouch taut.
PROPS: none (the stone is out of frame at her corner).
CAMERA: lin push {1.00, 540, 900} -> {1.12, 540, 860} over 46.70-48.90 (toward the eyes).
LIGHT/LOOK: LAMP .8 (section 4: 41 (17) .8, amberRim on the hiss); lamp cropped at the left edge (x 0-190), window centre.
SOUND: hiss `tl-hiss` 0.7 at 47.90; choir stab NEW `tl-m05-reveal` (low male choir stab) at 47.90; drips.
REF: ref/tokoloshe-look-3-hero-r2.jpg; combined-sheets hHero; STORY I7.
NOT: (care) never a caricature of a person: no human face read in the front view (NOTES part 5: the front view can read
  as a long face with two eyes: if it still does, use view "q3" yaw 22 and say so); no tongue; no lettering.
CHECK: still at 48.5: creature height 1000-1100 px, needle teeth row readable at phone size (>= 6 px), amber rim on the
  wet hair; reads as an animal on a 360x640 phone sheet.
```

```
SHOT 18  48.90-51.30 s   (L17 at 49.00: "And she grabbed the one thing it wanted." grabbed@49.24, one@49.96, thing@50.17,
  wanted@50.56, end 50.81)
STORY: (HOPE) the stone stops under the edge of her bed; she leans off the bed and snatches it a finger's width before
  its long fingers close; they scrape her wrist.
THREAT SIGN: the creature's reaching arm and claws closing on the stone from the right.
BEFORE NEXT BEAT: her fist with the stone pulled up out of frame and the claws closed on nothing, scrape marks wet on
  her wrist as it leaves, 0.4 s (50.90-51.30).
WHERE: TS UNDER (LAMP, threat .2, bricksOut 1, stone [600, 1480, 20] = A floor 1560 region, under the low corner side).
  Girl `snatch` (18, stone in the fist), lying on her bed leaning off it, arm hanging down from the top: at {x 280, y
  -420, u 20, flip true} with hands.R px = the stone (600,1480) at 49.24 (solve with TP.joints; CHECK the shoulder sits at
  the hem line y ~60-120, head just entering the top edge); after the grab TP.held(..., {kind "stone", hand "R"}).
  Creature: TC.body("reach", {x 1250, y 1560, k 20, view "side", facing -1, vis 1, wet 1, rim "lamp", lamp .5}) (body
  mostly off the right edge; the near arm long to the floor, lobes one blade) with hands.n {w: [620,1490], world false}
  (wrist target px) so the claw tips close 1 finger's width (30 px) behind her fist.
LOOKS: she looks at the stone (lookAt (600,1480)) because she wants what it wants; it looks at the stone too (look
  [-15,10]), then at her fist as it rises.
ACTING: 48.90-49.20 her arm drops down from the top toward the stone (E), its arm shoots in from the right (ease-out
  0.3 s); 49.24 ("grabbed") her fist closes on the stone (hand pose grip); 49.30-49.70 her fist rises fast; 49.40 its
  claws snap shut (curl 0 -> 1) 30 px behind and scrape up her wrist (claw tips trail her wrist 49.40-49.60; her wrist
  gets hands.R wet 1 = 3 wet streaks); 49.70-50.80 her arm and fist leave the top of the frame, its claws drag on the
  floor, it lifts its head toward the top of the frame (look [0,-25]); 50.80-51.30 hold: claws closed on nothing.
PROPS: the river stone (held in the right fist from 49.24: TP.held kind "stone"; 140 x 110 px at u 20).
CAMERA: {1.00, 640, 1200} hold, 6 px shake at the scrape 49.40; push 1.00 -> 1.05 over 49.70-51.30.
LIGHT/LOOK: LAMP .2 -> .4 (section 4: 43.8-49 (18-20) .2 hope -> .4).
SOUND: strings rise NEW `tl-m06-hope` from 49.24; claw scrape `tl-claw-brick` 0.4 at 49.40 (on skin: drier, shorter);
  stone grab `grab` 0.4 at 49.24; a short hiss `tl-hiss` 0.5 at 49.50.
REF: DESIGN-SETS view UNDER ("18 stone, her arm down, claws"); people-poses snatch; creature-poses reach.
NOT: the claws never pierce her skin (scrape = wet streaks only, no blood); no race of hands (one action, STORY fix);
  her hand simple (one mitten silhouette with the stone, thumb clear).
CHECK: still at 49.30: fist on the stone, claw tips 25-40 px behind; 12 fps strip 49.2-49.8: grab, scrape, rise.
```

---------------------------------------------------------------------------------------------------------------------
## MISSING (libs lack it; the board uses the fallback until the lib owner adds it)

| # | name (lib) | shot(s) | what it must look like | fallback until then |
|---|---|---|---|---|
| M1 | TC `handMarks({ pts, k, born, wet })` wet claw/hand marks on cloth | 4b | small webbed hand marks (fan + 3 claw nicks) printing one by one up the blanket hem and along the blanket, wet dark 15 % | `TC.prints` with pts rotated -90 (claws up), squash 1, k 9.3, born every 0.45 s |
| M2 | TP lying pose seen along the bed (head away from the lens), girl + gogo (`lie_far` or `asleep` with a view-along option) | 5a, 11, 12a/c, 13b, 15 (girl at the pillow in BEDTOP) | lying under the blanket, head on the far pillow, foreshortened body, only head + shoulders + blanket hump | 5a: `fan` / `asleep` in a `<g transform="scale(1,.5)">` about the soles; BEDTOP: seated `whisper`/`blanket_fling`/`kick` at the pillow, legs under the blanket (set) |
| M3 | TS bucket `st.ladleLift 0..1` (tween hung -> pour) | 9 | the ladle rises off the rim and tips, one continuous move | 6-frame crossfade hung -> pour + the 0.5 s camera rise hides the switch |
| M4 | TG GOGO / TS BEDTOP: gogo's head in BEDTOP is off-frame (A.gogoHead x 2700) | 12 | STORY 12 wants the whisper across the room to gogo in one picture | split into 12a/12b/12c (BEDTOP + GOGO crop), as specified; no lib change needed if the director accepts the split |
| M5 | TS FRAME0 lamp insert: wick-wheel anchor `A.wickWheel` | 13a | the px of the lamp's wick wheel (66 u) so `wick` o.R lands on it | builder computes from the crate top + (2.5,-60) u lamp origin, CHECK on the still |
| M6 | TC.body `vis` flicker steps | 16c | hard on/off steps (not a fade) | per-frame vis values from the block (builder sets them; no lib change) |

## OPEN for the director
- D1 Timeline: shot 18 ends 51.30 s at 1x (STORY 46.4); tell SHOT-SPEC-B to start 19 at 51.30, or trim (header list).
- D2 Shot 17 front view may still read as a long face (NOTES part 5 "still off"): keep "front" or switch to "q3" yaw 22.
- D3 FRAME0 girl scale u 9.3 vs the 91.6 u bed (NOTES part 4 SCALE CONFLICT): this spec uses the combined-sheets numbers
  (x -100, y 769, u 9.3); if the Fable check changes them, shots 1, 4b, 13a follow.
- D4 Shot 3 shows the creature's full jumping silhouette at k 19 (vis .5) at 6.1-7.2 s; if the pose cells (NOTES part 5
  item 3, unwalked) look wrong, fallback = only the near arm + hand slapping (TC.hand spread 1) rising past the stack.

----------
# The Tokoloshe: SHOT SPEC B, shots 19-36 (director -> builders, 4 Dec 2026)

Format: `docs/templates/SHOT-SPEC.md`. Story: `STORY.md` v2 (LOCKED: picture, words, order are decided there; this file
adds only time, camera, placement, acting and sound). Shots 1-18 are in `SHOT-SPEC-A.md` (second helper).
Design: `DESIGN-SETS.md` (1a plan, 1b light, 1d morning, 2 sizes, 3 views), `CREATURE-BRIEF.md`, `DESIGN-PEOPLE.md`.
Every number below is decided. If a line is missing, two lines disagree, or a named API does not exist, STOP and ask;
never pick a look, pose, camera or beat yourself. What the libs cannot draw yet is in **MISSING** (end of file).

## Header (this file)

**PART CUT:** P2 = shots 13-24, this file holds **19-24 = 51.30-65.30 s at 1x (posted 47.50-60.46)**.
P3 = shots **25-36 = 65.30-96.20 s at 1x (posted 60.46-89.07)**. If SHOT-SPEC-A moves the P1/P2 cut by one shot,
the P2/P3 cut here stays at 24|25 (the brick twist 22-24 builds in one part; the climb 25 opens P3).

**Times.** 1x seconds on the board timeline (voices in `out/legend-tokoloshe/voice/L*.wav` are the 1.15-tempo takes,
used as they are). Posted = /1.08. u = seconds since the framing's start, T = 1x time, `E(v)` = smoothstep(clamp(v)),
`lin(v)` = clamp(v). Word times below = line start + the word offset from `L*.words.json`.
**START: shot 19 at 51.30** (= SHOT-SPEC-A's shot 18 end, director note 4 Dec). If SHOT-SPEC-A ends shot 18 elsewhere, shift ALL times below by the
same delta; nothing inside a shot changes.
**Length:** end 95.40 + 0.80 s black tail = **96.20 at 1x = 89.07 posted**; target ~95 at 1x: 1.2 s over (L19 3.41 s,
L27 3.88 s made 20 and 29 grow). TRIM CANDIDATES (no story cut, director picks): 29b -0.4 s (start the hand at u 1.1),
30b tail -0.4 s (tilt-up u 1.0-1.9), 33 head hold -0.3 s (pull from u 0), 36 black tail 0.8 -> 0.5 s.

| shot | framing(s) | 1x start-end | line at | view |
|---|---|---|---|---|
| 19 | - | 51.30-54.30 | L18 @51.45 | TG GAP |
| 20 | - | 54.30-57.90 | L19 @54.40 (gogo) | TG GOGO-LOW |
| 21 | - | 57.90-59.50 | L20 @58.00 | TG GOGO-LOW |
| 22 | - | 59.50-61.90 | L21 @59.60 | TG GOGO-LOW |
| 23 | - | 61.90-63.10 | silent 1.2 s | TG GOGO-X |
| 24 | - | 63.10-65.30 | L22 @63.15 | TG GOGO-LOW |
| 25 | 25a / 25b | 65.30-66.50 / 66.50-67.50 | L23 @65.40 | TG GOGO / TG GOGO-X |
| 26 | 26a / 26b | 67.50-68.40 / 68.40-69.50 | L24 @67.65 (girl) | TG GOGO-X / TG GOGO crop |
| 27 | - | 69.50-71.30 | L25 @69.55 | TG GOGO crop |
| 28 | 28a / 28b | 71.30-72.05 / 72.05-73.70 | L26 @71.35 | TG GOGO crop / TG YARD |
| 29 | 29a / 29b | 73.70-75.50 / 75.50-77.20 | L27 @73.75 | TG GAP / TG WINDOW |
| 30 | 30a / 30b | 77.20-78.60 / 78.60-80.90 | L28 @77.30 | TG WINDOW / TS LEGS |
| 31 | - | 80.90-82.50 | gogo's gasp (sfx) | TG GOGO crop |
| 32 | - | 82.50-85.10 | L29 @82.60 | TM MORNING |
| 33 | - | 85.10-87.90 | L30 @85.20 | TM NEST |
| 34 | 34a / 34b | 87.90-89.60 / 89.60-91.30 | L31 @88.00 | TM FACE-M / TM NEST |
| 35 | - | 91.30-94.10 | L32 @91.40 | TM NEST-X |
| 36 | - | 94.10-95.40 + black 95.40-96.20 | L33 @94.30 | TM NEST-X |

**Libs (no others):** `LK` legend-tokoloshe-look, `TS` -sets, `TG` -sets-gogo, `TM` -sets-morning, `TP` -people,
`TC` -creature. Per frame: `X.resetIds()`, `r = X.layers(view, opts)`, draw `r.back` -> figures behind -> `r.front` ->
figures in front -> `r.light` -> `LK.grade()` -> `LK.vignette()` -> `LK.grain(seed)`. Call `LK.mood(threat)` again
before TP / TC when the shot's threat differs from the view default. Camera = the view's `opts.crop` (9:16 box).
**GAP projection:** `TG.gapPx(X, h, Y)` with X = plan x - 172.5 (gap centre), h = height u, Y = plan y (camera at Y 265).

**Continuity through 19-36 (builders keep these, every frame):**
- The STONE is in the girl's RIGHT fist from 19 to the release in 28a: `TP.held(gi, pose, at, {kind:"stone", hand:"R"})`.
  Its glint (moonCut) is the brightest mark near her in every shot where her fist shows.
- The creature's eyes ALWAYS track the stone (it wants its stone back; STORY "invented: it chases its stone") from 19 to
  29: `TC.body(... look:[dx,dy])` aimed at the fist px. Its one motive on screen.
- Gogo's bed bricks: `bricksOut` 0 until 22 u 1.60, 1 until 24 u 1.30, then 2 to the end of the night (29, 31 too).
- Her bed: `bricksOut 1` (low corner) until 30b u 0.90, then 0. Window: open until 30a u 0.62, then 'slammed'.
- Gogo: awake 19-25, limp 26-30 (`TP.gogo({grey})` 0 -> 1 in 26, stays 1), wakes 31 (grey 1 -> 0). Her doek slip 1
  from 19 on (`slip:1`, the jolt in 16 knocked it back).
- Wet: creature `wet 1` always; every creature shot drips (`TG wet true` where the view takes it).
- Hands: mitten hands only (`pose "grip"|"hold"|"open"`); no finger acting. No lettering anywhere.
- Care: a river creature, never a person; nobody sent it, no witch, no ritual object; gogo's limp is sleep-like, never
  a death image (eyes shut, head down to her shoulder, no open eyes, no grey corpse skin: grey is capped at 1 as the lib
  defines it); nobody is mocked.

---

# PART 2 (this file's share): shots 19-24 (51.30-65.30 at 1x; posted 47.50-60.46)

```
SHOT 19  51.30-54.30 s  (L18 at 51.45: "She jumped to gogo's bed. The one it couldn't climb."; "jumped" 51.59-51.83,
         "bed" 52.39-52.62, "climb" 53.87-54.06)
STORY: she escapes across the gap to gogo's higher bed with the stone; it can climb her low bed, not gogo's.
THREAT SIGN: n/a (after 10 s); the creature is in frame the whole shot (foreground left).
BEFORE NEXT BEAT: the girl in gogo's arms (right), the creature dropped back to the floor of the gap, head up at
  them, 0.6 s clear (u 2.4-3.0).
WHERE: TG.layers("GAP", {state:"LAMP", threat:.3 -> .4 lin over the shot, bricksOut:0, shutter:"open", wet:true}).
  Girl: on her own bed, kneeling at plan (X -40, h 84, Y 120) = gapPx -> (292, 999), u = 900/145 = 6.2 px/u, facing
  right (yaw +60). Gogo: pair seat at plan (X +40, h 0, Y 120) = (788, 1521) floor point, u 6.2.
  Creature: climbing the inner rail of HER bed at plan (X -45, Y 170) -> floor point (114, 1847), k 9.5, view "back"
  (its back to us, head turned up-right), facing -1; drawn AFTER r.back (GAP front is "").
LOOKS: girl -> gogo's arms u 0-0.9 (her target), then over her shoulder down to the creature u 1.3-3.0 (it is
  climbing where she just was). Gogo -> the girl u 0-1.1 (catching her), -> the floor at the creature u 2.2-3.0 (the
  thud). Creature -> the girl's right fist (the stone) all shot, look [dx,dy] toward the fist px.
ACTING: girl TP.pose("girl","leap_crouch") u 0-0.30 (o.ground 84), "leap" u 0.30-0.95: root path from (292, 999) to
  the catch girlAt (442, 913) then into the pair, arc peak 120 px above the line (E); u 0.95 on: TP.pair("catch",
  {x:788, y:1521, u:6.2, light:"LAMP", lampSide:-1, bedY:96, slip:1, t:T}); she lands on "bed" (52.39 = u 1.09).
  Creature TC.body("climb", {x:114, y:1847, k:9.5, view:"back", facing:-1, wet:1, rim:"lamp", lamp:.6, light:-1,
  mouth 1 u 0.10-0.70 (the shriek), look at the fist}) hauls up u 0-1.6 (lift 0 -> 14 u, E); u 1.6-1.9 claws rake
  the empty mattress where she was; u 1.90-2.05 drops: switch to "crouch" view "q3" facing 1, origin (170, 1847),
  shadow true; u 2.05-3.0 "stareup" blend in (head up at gogo's bed), breath.
PROPS: stone in the girl's R fist (TP.held) every frame incl. the pair (pairInfo.fist = the fist px for the glint).
CAMERA: crop [0,0,1080,1920] -> [120,200,1020,1800] over u 0-3.0 (E): a push toward gogo's bed.
LIGHT/LOOK: LAMP (DESIGN-SETS 4: 43.8-49 hope .2 -> .4); amberRim on the creature's wet back; the lamp is behind
  the camera (S end), the window cold far centre.
SOUND: `tk-shriek` 0.9 at 51.40 (u 0.10); `sit` x2 (bedsprings) 0.7 at 52.35 (her landing) and 0.5 at 53.30 (its
  drop); `thud-soft` 0.6 at 53.32; music NEW `tl-m-hope` strings rise continuing from 18 (no library cue: the
  Tokoloshe score is recorded new, umakhweyana bow + low choir + ngoma).
REF: DESIGN-SETS 3 GAP; STORY row 19; combined-heroes.png catch pair cell.
NOT: no creature climbing gogo's bed here; the leap never crosses in front of the creature's head; no stone
  dropped; no gogo standing.
CHECK: still at u 1.09: girl in gogo's arms, stone glint visible in her fist, creature's claws on her empty
  mattress 300+ px left of her; still at u 2.8: creature on the floor, eyes up at the fist.
```

```
SHOT 20  54.30-57.90 s  (L19 gogo at 54.40: "Hold that stone, child. It will do anything to get it back.";
         "stone" 55.04-55.44, "child" 55.67-55.84, "anything" 56.73-57.08, "back" 57.57-57.79)
STORY: gogo holds her and tells her the stone is what it wants; below, it jumps and slaps, a hand short (frame-0 echo).
THREAT SIGN: n/a (after 10 s); the creature jumping fills the lower frame.
BEFORE NEXT BEAT: its last slap (u 3.0) and the claws falling away from the hem, 0.4 s clear before 21.
WHERE: TG.layers("GOGO-LOW", {state:"LAMP", threat:.4, bricksOut:0, window:true, wet:true}): bed whole in back,
  foot leg x 170, mattress top y 1128, hem y 1184, floor y 1800, k 7. Pair: TP.pair("hold", {x:640, y:1800, u:7,
  light:"LAMP", lampSide:1, bedY:96, slip:1, talk: (gogo's mouth, below), t:T}) seated mid-bed at the near edge, both
  faces toward the camera-left (if the pair draws them facing away, set flip:true; the faces must read).
  Creature in front of the bed: TC.body("jump", {x:560, y:1880, k:9, view:"q3", facing:1, wet:1, rim:"lamp",
  lamp:.5, light:1, mouth .3 on each slap}).
LOOKS: gogo -> the girl's face on "Hold that stone, child" (u 0.1-1.6), -> down over the edge at the creature on
  "It will do anything" (u 2.4-3.6, she has seen what it is). Girl -> down at the creature all shot (her fist
  pressed to her chest). Creature -> the girl's fist (pairInfo("hold").fist) on every jump.
ACTING: creature jumps 3 times: take-offs u 0.20, 1.30, 2.40; each 0.75 s (lift 0 -> peak -> 0, E up / gravity
  down), peak at +0.35 s: near hand slapped flat (spread 1) on the blanket hem side; peak claw tip
  TC.measure(...).hands min y = 1300 +-10 (hem 1184: a hand short, >= 110 px clear, never touching the mattress top);
  between jumps "crouch" 0.35 s, drips fall. Gogo: talk = the L19 envelope (talkMouth on word times); pair k (girl bend)
  .4 const; gogo's R hand closes over the girl's fist on "stone" (55.04, built into "hold").
PROPS: stone in the girl's R fist under gogo's hand (glint stays visible between gogo's fingers, 10 px min).
CAMERA: hold framing, two 6 px jolts down (0.12 s, ease-out) on the slaps at u 0.55 and 2.75 only; else locked.
LIGHT/LOOK: LAMP .4; warm on the two faces (lamp right), the creature lit from the right, its shadow on the floor.
SOUND: slaps NEW `tl-slap` (wet hand on cloth; no library fit) 0.8 at 54.85, 55.95, 57.05; `sit` creak on each
  landing 0.4; music NEW `tl-m-choir` low choir under gogo's voice; voices win (music -12 dB under L19).
REF: STORY row 20 + frame 0 (I1 echo: claws a hand short); DESIGN-SETS 3 GOGO-LOW; combined-states hold cell.
NOT: no claw touches the mattress or the hem; no gogo shouting (low firm whisper); no stone in the creature's reach;
  no witchy gesture from gogo (she holds the child, that is all).
CHECK: stills at each peak (u 0.55, 1.65, 2.75): claw tip y >= 1290, faces of both readable, stone glint visible.
```

```
SHOT 21  57.90-59.50 s  (L20 at 58.00: "Then it stopped jumping."; "stopped" 58.68-58.89, "jumping" 58.89-59.25)
STORY: calm 2: it stops, stands still and stares up at them; only breath and dripping (sets up the twist).
THREAT SIGN: n/a; the creature's stare is the whole shot.
BEFORE NEXT BEAT: its eyes up at the fist, head turning down-left toward the bed's foot leg at u 1.2-1.6 (the idea).
WHERE: same GOGO-LOW as 20 (state "LAMP", threat .5, bricksOut 0); pair "hold" same placement; creature
  TC.body("stareup", {x:560, y:1880, k:9, view:"q3", facing:1, wet:1, rim:"lamp", lamp:.5, light:1, mouth 0}).
LOOKS: creature -> the fist u 0-1.2 (still wanting it); u 1.2-1.6 the head turns down-left to the bricks under the
  foot leg (x 170, y 1760): look [-25, 18] deg, the plan arrives. Girl + gogo -> the creature (frozen, holding breath).
ACTING: creature still except breath (1.4 Hz rib + pouch), drips (each source 0.4-0.7 s), weed lag, one slow blink at
  u 0.7 (built in, 3.5 s cycle: set t so it lands at u 0.7). Pair: gogo's breath, girl k .4 -> .55 (she shrinks back).
PROPS: stone in the fist; drips form a growing puddle under the creature (TG wet true).
CAMERA: slow push crop [0,0,1080,1920] -> [80,280,1000,1916] lin over 1.6 s (toward the creature's head + the leg).
LIGHT/LOOK: LAMP .5 (DESIGN-SETS 4: 52.8 .5).
SOUND: music out at 57.90 (silence); `vl-drip` 0.6 at 58.30, 58.95; `low-breath` 0.5 from 57.90 (the creature's).
REF: STORY row 21 (calm 2, 1.6 s); CREATURE-BRIEF stareup.
NOT: no hold longer than 1.6 s; no still frame (breath + drips + push run); no jumping here.
CHECK: strip u 1.2-1.6: the head turn toward the leg reads (eyes leave the fist).
```

```
SHOT 22  59.50-61.90 s  (L21 at 59.60: "And started pulling out the bricks."; "pulling" 60.21-60.50, "bricks"
         60.90-61.16)
STORY: I8 TWIST: it grips a brick under gogo's bed and drags it out with a long scrape; the bed lurches.
THREAT SIGN: n/a; the claws on the brick are the image.
BEFORE NEXT BEAT: the corner sunk (bricksOut 1), loose brick on the floor, the pair thrown sideways, 0.5 s clear.
WHERE: TG.layers("GOGO-LOW", {state:"DARK", threat:.85, bricksOut: 0 -> 1 at u 1.60, wet:true}); pair "hold" as in
  20 with drop: 0 -> 1 at u 1.60 (the lurch; pair param `drop`). Creature at the foot leg (x 170): TC.body("grip",
  {x:370, y:1880, k:9, view:"side", facing:-1, wet:1, rim:"lamp", lamp:.4, light:1}) u 0-0.6, then "drag" same
  origin, facing -1, u 0.6-2.4. Contact by hand px (measure().hands): both hooked hands on the moving brick.
LOOKS: creature -> the brick (u 0-1.6), -> up at the fist the moment the bed drops (u 1.7-2.4: it worked). Girl +
  gogo -> down at the leg (u 0.5 on, they see what it is doing), gogo's hand flies to the rail at the lurch.
ACTING: grip u 0-0.6 (claws hook in, leans back); drag u 0.6-1.6: the brick prop slides from under the leg (170,
  1760) to the left-front, lin, with a 0.08 s stick at u 1.0 (the scrape catches); u 1.60 the brick clears: switch
  bricksOut 1 (the corner sinks 3 deg) + pair drop 1; creature stumbles back 15 u (dx) u 1.6-1.9, then crouch-ready.
PROPS: TS.prop("brick", x, y, 9, {pose:"edge"}) in the creature's hands until u 1.60, then lies flat
  ({pose:"flat"}) where it lands; it must end where GOGO-LOW bricksOut 1 paints its loose brick (builder reads that
  position from one render; if the view paints none, keep the prop).
CAMERA: hold; at u 1.60 a 10 px drop jolt (0.15 s, ease-out) + 0.25 s 4 px shake; then crop push
  [0,0,1080,1920] -> [60,107,1020,1813] u 1.9-2.4 (E).
LIGHT/LOOK: DARK .85 (room drains: walls toward underBed, only eyes, teeth, claws, stone glint bright).
SOUND: NEW `tl-brick-scrape` (brick on packed earth, 1.1 s; library only has bowl/cookie scrapes) 0.9 at 60.10;
  `thud` 0.8 at 61.10 (the bed drops) + `sit` creak 0.6; drum NEW `tl-ngoma-hit` 1.0 at 61.10.
REF: STORY I8; DESIGN-SETS 1a (brick 1 out: NW foot corner -10.5 = 3 deg); combined-states.
NOT: never a ramp; only the foot corner dips; no creature on the bed yet; no claws touching a person.
CHECK: still at u 1.0 (hands on the brick, brick half out); still at u 2.0 (3 deg dip, brick on the floor, pair
  shifted).
```

```
SHOT 23  61.90-63.10 s  (silent 1.2 s; no line)
STORY: the girl's eyes go from the stone in her fist to the open window: she has a plan (before the second brick).
THREAT SIGN: n/a; the dripping claw on the bed edge at the lower left keeps the danger in frame.
BEFORE NEXT BEAT: her eyes on the window, 0.4 s clear (u 0.8-1.2).
WHERE: TG.layers("GOGO-X", {state:"DARK", threat:.9}): blanket field across the lower 30 % (blanketTop y 1340),
  window behind at x 540 (A.window [330,580,750,1000]), lamp glow right. Girl close: TP.drawFigure(gi,
  TP.pose("girl","eyes_stone", T, {k}), {u:20, yaw:-40, owner:"girl"}), x/y solved so TP.faceAt = (830, 1000) and her
  R fist (stone) = (620, 1380): she sits at the right third, 3/4 toward screen-left, the window (330-750) left of her
  head, so her look to it reads across the frame. Creature: TC.hand({x:120, y:1500}, {k:20, rot:-80, spread:.3,
  curl:.8, vis:1, glint:1}): one hand hooked on the blanket edge at the lower left (it is still down there, gripping).
LOOKS: girl -> the stone in her fist u 0-0.5 (eyes_stone k 0), eyes + head swing to the window u 0.5-0.8 (k 0 -> 1,
  E), hold on the window u 0.8-1.2 (k 1). WHY: gogo said "it will do anything to get it back"; she sees where to send it.
ACTING: as LOOKS; her fist tightens at u 0.1 (scale 0.97, 0.1 s); breath fast (2.5 Hz chest); the claw on the
  blanket edge flexes (curl .8 -> 1) at u 0.6 (the next brick coming).
PROPS: stone in her R fist (glint up toward the lens).
CAMERA: hold with a 1.03 crop drift toward the window (lin); no cut inside.
LIGHT/LOOK: DARK .9; her face lit from the lamp right (lampSide 1), the window cold blue; the stone glint brightest.
SOUND: one bow note NEW `tl-bow` (umakhweyana) 0.7 at 61.95; `vl-drip` 0.4 at 62.60.
REF: STORY row 23 (review fix, no line); DESIGN-SETS 3 GOGO-X.
NOT: no line, no caption; no throw yet; window never shows a lit yard (sky, moon disc, reed tips only).
CHECK: still at u 0.3 (eyes on the fist) vs u 1.0 (eyes on the window): the change reads at half size.
```

```
SHOT 24  63.10-65.30 s  (L22 at 63.15: "One... then another."; "One" 63.15-63.51, "Then" 64.44-64.75, "another"
         64.75-65.08)
STORY: the second brick; the corner drops more; gogo's hand slips over the edge; long wet fingers reach for it.
THREAT SIGN: n/a; claws reaching for gogo's hand.
BEFORE NEXT BEAT: the claws one finger short of gogo's dangling hand, 0.4 s clear (u 1.8-2.2).
WHERE: TG.layers("GOGO-LOW", {state:"DARK", threat:.95, bricksOut: 1 -> 2 at u 1.30, wet:true}). Pair "hold"
  (drop 1 -> 2 at u 1.30) u 0-1.30; from u 1.30 gogo alone TP.pose("gogo","hand_edge") at the pair's gogoAt (her R
  hand over the mattress edge, palm down, open) + the girl TP.pose("girl","held") at pairInfo("hold").girlAt (o.R =
  her fist px); gogo's dangling hand at (300, 1300). Creature: "drag" u 0-1.30 at (370, 1880) k 9 facing -1 on brick
  2, then "reach" u 1.40-2.2 (near arm long up toward gogo's hand), facing -1 -> origin (470, 1880).
LOOKS: creature -> brick u 0-1.3, -> gogo's hand u 1.4-2.2 (a new way up). Gogo -> the floor/down, her eyes wide
  (expr open 1.1, brow +1), the girl -> the creature's hand.
ACTING: drag brick 2: u 0.10-1.30 (stick at u 0.36 = "One" ends: the beat lands on the word); u 1.30 bricksOut 2
  (6 deg) + camera drop; gogo grabs for the rail and her R hand slips over the edge u 1.30-1.55 (hand_edge); creature
  turns + reaches u 1.4-2.2: claw tip from (520, 1500) to (330, 1330) (E), stops 30 px short of gogo's fingertips.
PROPS: second brick prop as in 22 (dragged left-front, lands flat beside the first).
CAMERA: hold; u 1.30 a 16 px drop jolt (0.18 s) + 0.3 s 5 px shake; then push crop -> [100,180,1000,1780] (E)
  u 1.5-2.2 onto the hand gap.
LIGHT/LOOK: DARK .95 (DESIGN-SETS 4: 54-62 .85 -> 1).
SOUND: `tl-brick-scrape` 0.9 at 63.20; `tl-ngoma-hit` 1.0 at 63.51 ("One") and 64.40 (the drop); `thud` 0.9 at
  64.40; `sit` creak.
REF: STORY row 24; DESIGN-SETS 1a (brick 2: corner -21 = 6 deg, hem at that corner 67, reach 72: it can climb).
NOT: no second dropped corner; no touch yet (the touch is 26); gogo's hand is open and limp-ish, never clawing.
CHECK: still at u 2.0: claw tip 30 +-5 px from gogo's fingers; 6 deg dip; both bricks on the floor.
```

---

# PART 3: shots 25-36 (65.30-96.20 at 1x; posted 60.46-89.07)

GOGO view anchors used below (TG.layers("GOGO"), uncropped px, k 4.4): foot leg x 30 (LEFT, under the window), head
leg x 888, mattress top y 1158 (level), floor y 1580, window centre x 230 / sill y 790 (opening ~x 98-362, y 526-790),
pillow x 721-870, crate x 1010 (lamp RIGHT), A.dropPx 92 at bricksOut 2 (the foot corner; the top line runs from
y 1250 at x 30 to y 1158 at x 888). Gogo + girl are drawn between r.back and r.front; the creature after r.front (it
is ON the blanket).

```
SHOT 25  25a 65.30-66.50 s / 25b 66.50-67.50 s  (L23 at 65.40: "It was on the bed."; "bed" 66.25-66.46)
STORY: I9 DANGER: the corner hits the floor, it climbs onto gogo's bed, its mouth opens far too wide.
THREAT SIGN: n/a; the creature on the bed and then its gape fill the shot.
BEFORE NEXT BEAT: 25a the creature standing ON the blanket, facing the pair, 0.3 s; 25b the gape fully open
  (mouth 1), 0.4 s clear (u 0.6-1.0) before the cut to the hand.
WHERE: 25a TG.layers("GOGO", {state:"DARK", threat:1, bricksOut:2, crop:[70,300,980,1920] (k 5.2), wet:true}).
  Pair TP.pair("hold", {x:800, y:1580, u:4.4, light:"DARK", lampSide:1, bedY:96, slip:1, k:.7, t:T}) backed against
  the head end (gogo's seat over x 800), faces to screen-left toward the creature (flip as needed so faces read).
  Creature TC.body("bedclimb", {x:120, y:1240, k:4.4, view:"side", facing:1, wet:1, rim:"moon", light:-1, lamp:.3})
  u 0-0.55 (hands hooked on the mattress top at x ~200, near leg over the edge), then "crouch" on the blanket at
  (300, 1222) facing 1 u 0.55-1.2 (on the tilted top: tilt 6 deg via o.tilt).
  25b TG.layers("GOGO-X", {state:"DARK", threat:1}); TC.head({x:470, y:900}, {k:28, mouth: .3 -> 1, flare:1, yaw:22,
  facing:1, wet:1, eye:1, vis:1}) silhouetted on the open window (A.window [330,580,750,1000]); measured gape width
  520 +-20 px (adjust k, not the pose).
LOOKS: creature -> the girl's fist (the stone) in both framings; pair -> the creature (25a), gogo's arm across the girl.
ACTING: 25a u 0.00-0.15 the corner hits the floor (already bricksOut 2: the creature's weight finishes it, 6 px
  frame drop); bedclimb haul u 0.10-0.55 (lift E), steps on u 0.55, spikes lift. 25b mouth .3 -> 1 over u 0.1-0.6
  (E, jaw far too wide, rows of needle teeth), gills flare, throat pouch taut; hold the gape with breath u 0.6-1.0.
PROPS: stone in the girl's R fist, held to her chest (25a).
CAMERA: 25a crop push [70,300,980,1920] -> [130,410,950,1868] (E); 25b push 1.00 -> 1.08 on the jaw (lin).
LIGHT/LOOK: DARK 1 (DESIGN-SETS 4: 25-26 = 1): teeth, eyes, claws and the stone glint are the bright marks;
  the creature's silhouette sits on the moonlit window (never on underBed / thatch).
SOUND: `thud` 0.9 at 65.35 (corner hits the floor); `sit` creak 0.7 at 65.85 (it steps on); brass + choir hit NEW
  `tl-m-hit` 1.0 at 66.52 (the cut to the gape); `teeth-snap` NOT used (the jaw stays open).
REF: STORY I9; CREATURE-BRIEF gape; DESIGN-SETS 3 GOGO-X (25 insert gape 520 px).
NOT: no tongue, lips or human face read; the jaw never touches a person; no blood; no ramp.
CHECK: still 25a u 1.0 (creature on the blanket, >= 300 px long in the crop); still 25b u 0.8 (gape 520 px).
```

```
SHOT 26  26a 67.50-68.20 s / 26b 68.20-69.50 s  (L24 girl at 68.25: "Gogo!"; word times in L24.words.json are
         unusable (ASR miss), the cry is taken as 68.25-69.00; the director listens once)
STORY: STAKE PAID: its fingers close on gogo's hand; gogo's eyes shut, her head drops; the girl shakes her.
THREAT SIGN: n/a; claws on gogo's hand, then the creature beside limp gogo.
BEFORE NEXT BEAT: gogo limp (head down to her shoulder, eyes shut), the girl's cry, the claws still on the hand.
WHERE: 26a TG.layers("GOGO-X", {state:"DARK", threat:1}): gogo's R hand lying on the blanket at (560, 1450), back of
  the hand up; TC.hands({x:700, y:1330}, {k:20, view:"top", curl: .3 -> 1, spread:.5, glint:1, vis:1, lamp:.3}) from
  the upper right, claws resting on and denting her fingers, never piercing. Gogo's hand: as TC.hands draws her
  three finger lobes (see MISSING 1). 26b TG.layers("GOGO", {state:"DARK", threat:1, bricksOut:2,
  crop:[460,700,1000,1660] (k 8.8)}): gogo lying back against the head rail TP.pose("gogo","limp", T, {k}) with
  TP.gogo({light:"DARK", lampSide:1, slip:1, grey}) at {x:820, y:1580, u:4.4} (pillow x 721-870); girl
  TP.pose("girl","shake_gogo", T, {L, R}) kneeling at her left, o.L / o.R = TP.joints(gogo).Jp.shoulderR / elbowR;
  creature "crouch" k 4.4 at (560, 1205) facing 1, near hand on gogo's hand (hands target via o.hands n w).
LOOKS: 26a none (hands only). 26b girl -> gogo's face (WHY: she will not wake); creature -> the girl's fist (it uses
  gogo to get the stone); gogo eyes shut.
ACTING: 26a claws close u 0.1-0.4 (curl E); gogo's fingers go slack u 0.45-0.7 (open, flat: the stake on the hand).
  26b gogo limp k .3 -> 1 over u 0-0.35 (head drops to her shoulder, eyes shut), grey 0 -> 1 over u 0-0.6;
  girl shakes at 3 Hz u 0.15-1.3 (amplitude 6 px, the lib's o.t), mouth open (scream .8) 68.25-69.00.
PROPS: stone in the girl's R fist (she shakes with both hands; the fist stays closed on the stone, glint visible).
CAMERA: 26a hold + 1.04 push (lin); 26b hold, a 6 px shake on the girl's cry u 0.05-0.4.
LIGHT/LOOK: DARK 1; gogo's skin greys only within the lib's grey 1 (sleep-pale, never corpse).
SOUND: music drops to one high string NEW `tl-m-string` from 67.50; `dr-hair-hiss` 0.3 at 67.60 (claws on skin,
  soft); girl's cry L24.
REF: STORY row 26 (stake: "whoever it reaches never wakes up"); creature-poses shot-26 cell.
NOT: no blood, no piercing, no open dead eyes, no mouth agape on gogo; respectful: she looks deeply asleep.
CHECK: still 26a u 0.6 (claws resting on the finger lobes); still 26b u 0.9 (eyes shut, head down, girl shaking).
```

```
SHOT 27  69.50-71.30 s  (L25 at 69.55: "She held up its stone."; "held" 70.05-70.28, "stone" 70.58-70.89)
STORY: she holds up the stone; it lets go of gogo and freezes; its yellow eyes follow the stone.
THREAT SIGN: n/a; the creature's face under the raised stone.
BEFORE NEXT BEAT: the stone high (top right), its eyes locked on it, 0.5 s clear (u 1.3-1.8).
WHERE: TG.layers("GOGO", {state:"LAMP", threat:.7, bricksOut:2, crop: [440,620,900,1438] -> [440,520,900,1338]}) =
  k ~10.3 (the stone 7 u = 72 px, DESIGN-SETS 2: 27 needs >= 70). Gogo limp (k 1, grey 1) as 26b. Girl kneeling up
  beside gogo's head: TP.pose("girl","stone_up") at {x:800, y:1580, u:4.4, yaw:-40}, o.seatY 87 on the mattress,
  R fist (stone) up at (770, 640). Creature TC.body("frozen", {x:560, y:1205, k:4.4, view:"q3", facing:1, wet:1,
  rim:"lamp", lamp:.6, light:1, pupil: 0 -> .6, look toward the fist}).
LOOKS: girl -> the creature's eyes (daring it), never at the stone; creature -> the stone: head tracks up u 0.4-1.2
  as her arm rises; gogo eyes shut.
ACTING: girl arm rises u 0.10-0.75 (E; the fist arrives on "held" 70.05); creature releases gogo's hand u 0.3 (claws
  open, hand lifts 4 u), then dead still (frozen: no breath), only the pupils swell .0 -> .6 u 0.6-1.4 and drips fall.
PROPS: TP.held stone R hand, glint 1 (the brightest mark in the frame).
CAMERA: crop tilt-up as WHERE over u 0.3-1.2 (E), following her fist; hold u 1.2-1.8.
LIGHT/LOOK: LAMP .7 (DESIGN-SETS 1b: 27 = LAMP; 4: 64 .7).
SOUND: music holds one chord NEW `tl-m-hold`; `vl-drip` 0.5 at 70.50, 71.00.
REF: STORY row 27; CREATURE-BRIEF frozen (pupils swell).
NOT: the stone never near its reach (>= 150 px from its claws); no threat gesture from the girl beyond holding up.
CHECK: still u 1.5: stone >= 70 px wide, eyes + pupils aimed at it, its hand off gogo's.
```

```
SHOT 28  28a 71.30-72.05 s / 28b 72.05-73.70 s  (L26 at 71.35: "And threw it as far as she could."; "threw"
         71.61-71.87, "could" 72.57-72.76)
STORY: I10: she throws; the stone arcs out of the window, over the moonlit yard, toward the river.
THREAT SIGN: n/a; 28a the frozen creature tracking the throw at the right edge.
BEFORE NEXT BEAT: the stone small over the reeds (stoneArc t .95-1), 0.3 s, no splash.
WHERE: 28a TG.layers("GOGO", {state:"LAMP", threat:.6, bricksOut:2, crop:[60,380,620,1376]} (k 8.5)): girl stands on
  gogo's mattress TP.pose("girl","throw", T, {k, ground:96}) at {x:420, y:1205, u:4.4, yaw:-70} (facing the window
  upper left); creature "frozen" at (560, 1205) k 4.4 facing -1 (turned to the window), head tracking (look).
  28b TG.layers("YARD", {state:"YARD", threat:.3, stone: t, trail:0}); in the lit window (x 55-245, y 900-1090) her arm
  finishing: TP.drawFigure(gi, TP.pose("girl","throw",T,{k:1}), {x:150, y:1260, u:3.2, yaw:-160}) clipped to the
  opening (only the shoulder + arm show).
LOOKS: girl -> the window, then the stone's flight; creature -> the stone (head whips with it, 28a u 0.32-0.6).
ACTING: 28a throw k 0 (wind) u 0-0.30, release u 0.31 (= "threw" 71.61), follow-through k 1 u 0.31-0.75; the stone
  leaves her R hand at the release and flies straight to the window centre (230, 660), reaching it at u 0.55 (lin),
  r scales 1 -> .7. 28b stone t = lin((u - 0.05) / 1.45) (sill -> reeds), spin 2 turns, moonCut glint + 3 drops.
PROPS: the stone (TP.held until u 0.31, then a free TS.prop("stone") / the YARD stone).
CAMERA: 28a hold + 1.03 push; 28b crop pan [0,100,982,1846] -> [98,100,1080,1846] (lin) following the arc.
LIGHT/LOOK: 28a LAMP .6; 28b YARD .3 (hope), the lit window the one warm square.
SOUND: whoosh NEW `tl-whoosh` (a small stone thrown; `sand-throw` is a sand scatter, no fit) 0.9 at 71.61; night
  insects + reeds `storm-wind` -18 dB under 28b; music NEW `tl-m-hope2` rise.
REF: STORY I10; DESIGN-SETS 1c YARD; TG.stoneArc.
NOT: no splash, no stone landing seen; no creature in the yard yet; no lit yard seen from inside.
CHECK: still 28a u 0.40 (stone in the air between her hand and the window); still 28b u 0.75 (stone over the yard).
```

```
SHOT 29  29a 73.70-75.50 s / 29b 75.50-77.20 s  (L27 at 73.75: "It went after it... into the dark."; "went"
         74.20-74.46, "into" 75.44-76.46, "dark" 76.71-76.98)
STORY: it leaps after its stone through the window and is gone into the dark (no splash).
THREAT SIGN: n/a; the leap is the image; 29b the wet marks it left on the sill.
BEFORE NEXT BEAT: the empty window, wet claw marks on the sill, the girl's hand entering lower right (u 1.5-1.7).
WHERE: 29a TG.layers("GAP", {state:"MOON", threat:.6, bricksOut:2, shutter:"open", wet:true}). Creature
  TC.body("leap", {view:"side", facing:-1, wet:1, rim:"moon", light:1}) from its box centre (800, 900) k 5.4 (gogo's
  bed foot, gapPx(45,100,100)) to (540, 800) k 3.4 at the window (gapPx(0,120,2)) over u 0.15-0.70 (E-in), then into
  the opening: k 3.4 -> 2.6, drawn clipped to the window opening A.window [438,679,642,883] from u 0.70, gone at u 0.90.
  Girl on gogo's bed, kneeling, back to camera: TP.pose("girl","throw",T,{k:1}) at gapPx(40,96,150) = (853, 931),
  u 7.8, yaw 160. Gogo not in frame (her head end is behind the camera, S).
  29b TG.layers("WINDOW", {state:"MOON", threat:.6, shutter:"open", t:T}): k 8, sill (540,1000), opening
  [300,520,780,1000]; three wet claw drags + drips on the sill: TC.prints({pts:[[470,996,-90],[540,994,-90],
  [610,997,-90]], k:8, squash:.3, drag:true}, T).
LOOKS: creature -> the window / the stone beyond (it never looks back); girl -> the window.
ACTING: 29a leap as WHERE (tail streaming: the hook silhouette on the moonlit opening at u 0.55-0.75); u 0.9-1.8 the
  leaves swing in 6 deg and settle (t), drips on the sill, the girl's breath (2.5 Hz). 29b the leaves sway 3 deg,
  2 drops fall off the sill edge u 0.4 and 1.1, reed tips sway outside; u 1.50-1.70 her R hand enters from the lower
  right toward the brick on the sill (TP girl "yank_brick" k 0, only armR drawn, from (1080,1500) to (620,1000)).
PROPS: the brick wedged on the sill (WINDOW 'open' draws it).
CAMERA: 29a hold u 0-0.9, then push crop -> [180,320,900,1600] (E) u 0.9-1.8 on the empty window; 29b crop push
  [0,0,1080,1920] -> [150,300,930,1687] (lin).
LIGHT/LOOK: MOON .6 (DESIGN-SETS 4: 68.6 .6); through the window only sky, moonDisc, bush, 3 reed tips.
SOUND: rush of reeds `dry-rustle` 0.6 at 74.20 (fading 1.5 s); `vl-drip` 0.4 at 75.90, 76.60; no splash; music out to
  a held low choir NEW `tl-m-choir`.
REF: STORY row 29; DESIGN-SETS 3 GAP (hook silhouette 385 px).
NOT: no splash, no lit yard, no creature outside; it does not turn back.
CHECK: still 29a u 0.60 (hook silhouette 380-400 px across the window); strip 29b: empty window, hand at u 1.6.
```

```
SHOT 30  30a 77.20-78.60 s / 30b 78.60-80.90 s  (L28 at 77.30: "She slammed the window... and put the brick back where
         it belonged."; "slammed" 77.44-77.82, "brick" 79.13-79.37, "back" 79.37-79.65, "belonged" 79.98-80.27)
STORY: she yanks the brick out, slams the shutter, shoves the brick back under her bed; her bed rises level.
THREAT SIGN: n/a; the slammed shutter's crack of moon, the wet sill.
BEFORE NEXT BEAT: her bed corner level on two bricks, her hands leaving, 0.5 s.
WHERE: 30a TG.layers("WINDOW", {state:"MOON", threat:.4, shutter:"open" -> "slammed" at u 0.62}); girl standing on
  the floor, back to camera, TP.pose("girl","yank_brick") u 0-0.30 then "slam_shutter" u 0.30-1.40 at {x:620,
  y:1840, u:8, yaw:180}. The brick: TP.held brick (R) u 0.05-0.30, dropped to the floor u 0.30-0.45 (where the
  'slammed' view paints its floor brick). 30b TS.layers("LEGS", {state:"LAMP", threat:.3, bricksOut: 1 -> 0 at u
  0.85}): floor y 1800, leg x 540, mattress edge y 204, k 19. Girl kneels off-frame right: TP.pose("girl",
  "shove_brick", T, {ground:0}) at {x:980, y:1800, u:19, yaw:-90} so only her forearms + hands are in frame.
LOOKS: girl -> the window (30a), -> the leg and brick (30b).
ACTING: 30a yank u 0-0.30 (the brick comes off the sill), slam u 0.30-0.62: both leaves swing shut, impact on
  "slammed" end (77.82 = u 0.62), dust puff + a crack of moon; u 0.62-1.40 she leans on the shutter, shoulders heaving
  (2 Hz). 30b her L hand lifts the rail (the corner rises 30 px) u 0-0.4; her R hand shoves the brick (TS.prop("brick",
  x, 1800, 19, {pose:"edge"})) from (1000, 1800) under the leg (540) u 0.15-0.80 (E); u 0.85 bricksOut 0: the corner
  drops level onto it (thunk); u 0.9-2.3 her hands slide back out of frame right.
PROPS: one brick (the same one through 6 -> 30): yanked, dropped, shoved.
CAMERA: 30a hold, 8 px jolt at u 0.62; 30b crop [0,600,742,1920] (low on the brick) -> [0,0,1080,1920] u 1.0-2.3 (E):
  tilt up to the level mattress edge.
LIGHT/LOOK: 30a MOON .4 -> 30b LAMP .3 (DESIGN-SETS 4: 71 .3 release).
SOUND: `shutters` 1.0 at 77.78 (slam; or NEW `tl-slam` if the bang reads as opening); `thud` 0.5 at 77.60 (brick on
  the floor); NEW `tl-brick-thunk` (brick seats under the iron leg) 0.9 at 79.45; strings release NEW `tl-m-release`.
REF: STORY row 30; DESIGN-SETS 3 WINDOW (30a), LEGS (30b), 1a (low corner 73.5 -> level 84).
NOT: no smile yet; no gogo here; no creature; one dropped corner only, and it ends level.
CHECK: still 30a u 0.70 (shutter shut, crack of moon); still 30b u 1.2 (bed level on two bricks).
```

```
SHOT 31  80.90-82.50 s  (no line: gogo's gasp, sfx; the 1.6 s relief)
STORY: I11 TOUCHING: gogo gasps awake and pulls the girl in, both shaking, in the lamp light (the stake undone).
THREAT SIGN: n/a; the night's damage stays in frame: the bed tilted 6 deg, the two loose bricks below.
BEFORE NEXT BEAT: the crushed hug (k 1), 0.4 s (u 1.2-1.6).
WHERE: TG.layers("GOGO", {state:"RELIEF", threat:-.6, bricksOut:2, crop:[400,600,1000,1667]} (k 7.9)):
  TP.pair("hug", {x:800, y:1580, u:4.4, light:"RELIEF", lampSide:1, bedY:96, slip:1, k, grey, t:T}) at the head end
  (pillow x 721-870).
LOOKS: gogo -> the ceiling (gasp, u 0-0.35), -> the girl (u 0.35 on: WHY: she sees she is safe); girl -> gogo's face,
  then her face into gogo's shoulder (u 0.8).
ACTING: hug k 0 (gasp: eyes snap open, chest lifts) u 0-0.35, k 0 -> 1 u 0.35-1.2 (E); grey 1 -> 0 over u 0-0.8;
  both shake (pair t, 3 Hz, 3 px) u 0.5-1.6; gogo's hand on the back of the girl's head u 1.0.
PROPS: none (the stone is gone; the girl's R hand open now).
CAMERA: push 1.00 -> 1.06 on the two faces (lin); no shake.
LIGHT/LOOK: RELIEF -.6: lamp full, warm wins (DESIGN-SETS 1b).
SOUND: gogo's gasp NEW `tl-gogo-gasp` (record with the G voice ref; `surface-gasp` has a splash) 0.9 at 80.95; first
  warm chord + choir NEW `tl-m-warm` from 81.00.
REF: STORY I11; combined-states hug cell; DESIGN-PEOPLE gogo.
NOT: no smiling faces yet (relief + fear, wet eyes); no creature; no line.
CHECK: still u 0.2 (gogo's eyes open, gasp) and u 1.4 (hug, both faces readable at half size).
```

```
SHOT 32  82.50-85.10 s  (L29 at 82.60: "In the morning, gogo swept under the bed."; "morning" 82.98-83.26, "swept"
         83.78-84.04, "bed" 84.46-84.67)
STORY: morning light: gogo sweeps under the girl's bed; the broom snags.
THREAT SIGN: n/a; the danger sign is the snag + the wet dark streak running out from under the bed.
BEFORE NEXT BEAT: the broom stuck, gogo bent, looking under the bed, 0.4 s.
WHERE: TM.layers("MORNING", {state:"MORNING", threat:-.3 -> -.1 lin}): her bed side k 9.3 (foot post x 125, floor y
  1676, mattress top y 895), the nest under the bed (A.nest [480,1612,6]), bricks back (two), lamp low high left, sun
  patch from the left. Gogo TP.pose("gogo","sweep", T, {k, flip:true}) with TP.gogo({light:"MORNING", waist:1,
  slip:0}) at {x:880, y:1760, u:6.5} (in the gap, nearer than the bed, facing screen-left); broom TP.held(go, pose,
  at, {kind:"broom", hand:"R"}), bristles under the bed reaching the nest's right edge (~(650, 1640)).
LOOKS: gogo -> the floor under the bed (sweeping), then into the dark under it at the snag (u 1.9: what is that?).
ACTING: two sweep strokes (k 0 reach -> 1 drag) u 0-0.8 and 0.8-1.6; u 1.75 the snag: the broom stops dead at k .55,
  gogo's body jerks forward 6 px (0.1 s); u 1.9-2.6 she bends lower (pose root pitch +8 deg), a second pull, it
  resists (k .55 -> .6, 2 px tremor).
PROPS: gogo's long-handled broom (Sol nest; DESIGN-SETS open question 1 = Sol).
CAMERA: slow push crop [0,0,1080,1920] -> [80,200,1000,1836] (lin) toward the under-bed dark.
LIGHT/LOOK: MORNING -.3 -> -.1 (DESIGN-SETS 4: 76.6-82 MORNING -.3 -> .1).
SOUND: music drops out at 82.50; `broom-sweep` 0.7 from 82.55 (cut at 84.25); snag NEW `tl-snag` (bristles catching
  wet reeds) 0.8 at 84.25; morning birds -24 dB (library `storm-wind` NOT: use NEW `tl-dawn` or none).
REF: STORY row 32; DESIGN-SETS 1d; combined-states MORNING cell (gogo x 900 flip, broom rot 35).
NOT: no witch read of the broom (a plain house broom, no sweeping ritual); no creature; no lettering.
CHECK: still u 2.0: broom bristles under the bed in the dark, gogo bent looking in.
```

```
SHOT 33  85.10-87.90 s  (L30 at 85.20: "Her broom pulled out a nest of river reeds."; "nest" 86.44-86.71, "reeds"
         87.11-87.58)
STORY: she drags it out: a NEST of river reeds and mud with a hollow the shape of a small body.
THREAT SIGN: n/a; the body-shaped hollow is the threat.
BEFORE NEXT BEAT: the whole nest out in the sun patch edge, the hollow readable, 0.5 s (u 2.3-2.8).
WHERE: TM.layers("NEST", {state:"MORNING", threat:0, pull: 0 -> 1, broom:true, stoneScale:1}): low under her bed
  looking SE to the open door; rail slope, two courses of bricks left, lamp left, door far centre, nest at A.nest
  [542,1340,15]. Gogo's hem + feet in A.gogoHem (x 788-1080, to y 914): TP gogo "sweep" k 1 drawn so only the skirt
  hem and feet show. Girl's feet in A.girlFeet ((274,850)-(473,942), hem y 681): see MISSING 2.
LOOKS: none on screen (feet only); the camera looks at the hollow.
ACTING: pull 0 -> 1 over u 0.3-2.0 (E, in two tugs: 0 -> .55 by u 1.0, hold 0.2 s, -> 1 by u 2.0); loose reeds and a
  mud smear stay behind (built in); water beads tremble on the reeds.
PROPS: the nest (TM PR via the view), gogo's broom (view broom true, moves with the nest).
CAMERA: hold u 0-0.3, then push crop -> [100,356,980,1920] (E) u
  0.3-2.8.
LIGHT/LOOK: MORNING threat 0 (the sun patch .3, the hollow cold).
SOUND: wet drag NEW `tl-wet-drag` (reeds + mud on packed earth; `bag-drag` is nylon) 0.8 at 85.40 and 86.20; choir
  low NEW `tl-m-choir` from 86.44 ("nest").
REF: STORY row 33; Sol look-5 (ref/*nest*); DESIGN-SETS 1d.
NOT: no human things in the nest (E3 is NOT the ending: no ribbon, sock, button); no bones or ritual objects.
CHECK: still u 2.5: the hollow reads as a small body shape (shoulder scoop, spine, tail cut) at half size.
```

```
SHOT 34  34a 87.90-89.60 s / 34b 89.60-91.30 s  (L31 at 88.00: "It had been living under her bed... all along.";
         "bed" 89.10-89.39, "all" 90.00-90.37, "along" 90.37-90.73)
STORY: the girl's face as she understands; push on the body-shaped hollow (it was under her bed all along).
THREAT SIGN: n/a; 34b the hollow.
BEFORE NEXT BEAT: 34b the hollow filling the frame, the wet glint inside it, 0.5 s.
WHERE: 34a TM.layers("FACE-M", {state:"MORNING", threat:0}) (soft wall + open door behind, door centre (760,760)):
  girl TP.pose("girl","understands", T, {k}) with TP.girl({light:"MORNING", lampSide:-1}), u 24, yaw -30, x/y solved
  so TP.faceAt = (470, 900) (face ~60 % of the width), eyes down-left toward the nest (off-frame below left).
  34b TM.layers("NEST", {state:"MORNING", threat:.1, pull:1, broom:true}) as the end of 33.
LOOKS: girl -> the nest below (u 0-1.7): first puzzled, then she understands (WHY: she slept above it every night).
ACTING: 34a understands k 0 -> 1 over u 0.2-1.4 (E): brow 0 -> +1, lids 1 -> 1.25, mouth part .3, breath stops at
  u 1.2; her hand rises toward her mouth (built into the pose) by u 1.4. 34b nothing moves but water: drips off the
  bed slats into the hollow every 0.5 s (TM drop on the stone if exposed), reed beads glint.
PROPS: none held.
CAMERA: 34a push 1.00 -> 1.06 (lin); 34b push crop [0,0,1080,1920] -> [222,731,862,1869] (E) onto the hollow.
LIGHT/LOOK: MORNING 0 -> .1 (DESIGN-SETS 4).
SOUND: strings rise NEW `tl-m-rise` from 87.90; `vl-drip` 0.4 at 90.00, 90.70.
REF: STORY row 34; DESIGN-SETS 3 FACE-M + NEST (34b push on the hollow).
NOT: no "you" look into the lens; no tears; no gogo face (she is out of frame).
CHECK: 34a still u 0.2 vs u 1.5: the understanding reads; 34b end: hollow fills >= 60 % of the frame width.
```

```
SHOT 35  91.30-94.10 s  (L32 at 91.40: "And in the nest lay the stone she threw."; "stone" 92.46-92.79, "threw"
         93.00-93.24)
STORY: I12: close: in the hollow lies the stone she threw, water still running off it.
THREAT SIGN: n/a; the stone is the threat (it came back, so did it).
BEFORE NEXT BEAT: the stone centred, runoff moving, glint the brightest mark, 0.5 s.
WHERE: TM.layers("NEST-X", {state:"NEST", threat:.4, drop:0, t:T}): the stone 336 x 264 px at (540,1150) base centre,
  A.glint (502,944), mud rim + 18 reeds crossing, runoff to the puddle.
LOOKS: nobody (object shot); the camera finds the stone.
ACTING: runoff ribbon moves (t), glint pulses 0.8 -> 1 at 0.7 Hz, two satellite drops fall from a reed into the puddle
  at u 0.6 and 1.9 (ripples).
PROPS: the river stone (wet, the same shape and colour as in 16-28: one stone).
CAMERA: crop [0,0,1080,1920] -> [140,250,940,1672] (E) over u 0-2.8, centred on the stone (540, 961).
LIGHT/LOOK: NEST .4 (cold wet glint wins over the morning).
SOUND: drip + bow note NEW `tl-bow` 0.8 at 92.46 ("stone"); `vl-drip` 0.4 at 91.90, 93.20.
REF: STORY I12; DESIGN-SETS 3 NEST-X; Sol look-5.
NOT: no hand or creature part; no lettering; the stone must match the thrown stone (not a mushroom: T2c open 1).
CHECK: still u 2.0: stone reads as a wet river stone, glint brightest.
```

```
SHOT 36  94.10-95.40 s, black 95.40-96.20  (L33 at 94.30: "Still wet."; "Still" 94.30-94.70, "wet" 94.70-94.93)
STORY: hold on the stone; one drop falls; cut on the drop (it came back: the last twist).
THREAT SIGN: n/a; the drop is the last sign of it.
BEFORE NEXT BEAT: (end) the drop hits the puddle at u 1.25, hard cut to black at u 1.30.
WHERE: TM.layers("NEST-X", {state:"NEST", threat:.5, drop, t:T}).
LOOKS: nobody.
ACTING: drop 0 -> .2 u 0-0.45 (forms at the top of the cap), .2 -> .85 u 0.45-1.05 (runs down; at the foot on "wet"
  94.70-94.93), .85 -> 1 u 1.05-1.25 (falls, ripple from .85); cut at u 1.30.
PROPS: the stone.
CAMERA: crop [140,250,940,1672] -> [190,339,890,1583] (lin), then the hard cut.
LIGHT/LOOK: NEST .5.
SOUND: last drip NEW `tl-drip-last` (the motif drip, same take as second 1) 1.0 at 95.35 + one bow note; both ring
  over the black tail to 96.20; music out.
REF: STORY rows 35-36, ending E1; playbook ending: fast end on the payoff, a breath only.
NOT: no "you", no "tonight", no time jump, no title card, no lettering, no end text over the stone.
CHECK: strip u 0.9-1.3: the drop visible every frame, lands, black on the next frame.
```

## MISSING (libs lack it or the header does not say; never invent: the builder asks or uses the fallback)

1. **Gogo's hand close-up (26a, k 20):** TP has no standalone hand; TC.hands may draw gogo's three finger lobes (r2 OPEN
   item 4 says it drew "brown blobs"). Needed: a gogo back-of-hand at k 20 (skin, knuckles, a ring of the indigo cuff)
   under the claws. Fallback: TC.hands as is + gogo's sleeve cuff from TP clipped in.
2. **Girl seated on her bed edge, feet hanging (32, 33, 34b):** NEST has the girlFeet gap but no named seated-edge pose
   (bare_feet / asleep_foot are not "sitting up, feet over the edge"). Needed: `sit_edge` (seatY 87, shins down).
   Fallback: leave her out of 32 and 33/34b (feet gap empty); she appears in 34a only.
3. **NEST view stone toggle (33, 34b):** NEST opts have no `stone:false`; the stone (105 px at 15 px/u) would show
   before its reveal in 35. Needed: opts.stone false (PR.nest has st.stone). Fallback: keep it (director decides).
4. **TC body pose for "a slap" at a mattress hem (20):** "jump" exists (near hand slapped flat); the per-take hand
   override `hands.n.w` is the fallback; no new pose needed unless the slap does not read.
5. **Animated bed drop (22, 24, 25a):** `bricksOut` is 0|1|2 (no fraction); the corner snaps. Fallback: snap + camera
   jolt (as written). Needed only if the strip reads as a pop: a fractional bricksOut.
6. **Pair "hold" facing / lean (20-22, 24, 25a):** pairInfo has no facing yaw; `flip` is the only control. If faces do
   not read toward the creature, needs a pair yaw option. Fallback: flip.
7. **Sound:** every NEW `tl-*` cue above (score stems, slap, brick scrape/thunk, whoosh, snag, wet drag, gogo gasp,
   last drip). Library fits used: tk-shriek, sit, thud, thud-soft, vl-drip, low-breath, dr-hair-hiss, dry-rustle,
   broom-sweep, shutters.
8. **L24 "Gogo!" word times** are an ASR miss ("コーコー"): the director listens once and confirms the cry length.
