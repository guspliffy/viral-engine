# Malloy shot spec, PART 1: S01-S21 (0.00-43.56 s at 1x), the free drink to the first night on the step

Director -> builder (docs/templates/SHOT-SPEC.md columns). Story LOCKED (STORY.md v2): these blocks add camera, timing
and the builder columns to the story's own shot rows; the story row's Picture / Action stays the law. Part 2 =
SHOT-SPEC-P2.md (S22-S40), Part 3 = SHOT-SPEC-P3.md (S41-S62). This header holds the rules for all three parts.

## 0. Shared rules (all parts)

**Timeline.** 1x seconds; posted = 1x / 1.08. Voice lengths measured with ffprobe on out/malloy/vo/L*.wav (x1.15;
`lengths.txt` named in NOTES does not exist). Line placement: L01 at 0.10 s, then 0.25 s between lines, except after
L05 0.50 (headlights), L09 0.50 (gas-lamp glance), L12 0.35 (door thud), L19 1.20 (SILENT snow beat), L20 0.45,
L24 0.45 (engine before the hit), L25 0.85 (incl. the 0.6 s SILENT hat beat), L28 0.35. End: 1.8 s after S62 cut-in
(clunk, roll, black). **Total 120.85 s at 1x = 111.9 s posted.**

| line | start | line | start | line | start | line | start | line | start | line | start |
|---|---|---|---|---|---|---|---|---|---|---|---|
| L01 | 0.10 | L07 | 18.06 | L13 | 43.66 | L19 | 63.64 | L25 | 83.67 | L31 | 104.07 |
| L02 | 1.85 | L08 | 21.62 | L14 | 48.40 | L20 | 69.82 | L26 | 86.85 | L32 | 108.20 |
| L03 | 5.80 | L09 | 27.40 | L15 | 50.21 | L21 | 71.93 | L27 | 90.27 | L33 | 112.86 |
| L04 | 8.68 | L10 | 32.49 | L16 | 54.03 | L22 | 74.69 | L28 | 93.98 | L34 | 116.33 |
| L05 | 11.97 | L11 | 36.62 | L17 | 55.55 | L23 | 78.13 | L29 | 95.79 | | |
| L06 | 14.66 | L12 | 40.85 | L18 | 60.22 | L24 | 80.16 | L30 | 100.78 | | |

Word times in the blocks are absolute (from L*.words.json). Every cut sits on a word gap, never inside a word.

**Modules (do not edit them from a board; ask their owner).**
- MIKE = `tools/svg2d/lib/crime-malloy-mike.mjs`: `mikeCh(costume, o)` costume A bar coat (S01-S35) | B charity coat
  (S37-S43) | C crushed hat + plaster + crutch (S47-S55) | D bed (S56-S62); `pose.expr` = calm, sleep (`bar: true`,
  `bubble`), sniff, wake, gulp, beam, sing, shiver, chew, proud, tired; `pose.talk` for L04, L23, L28; mittens
  relax | open | grip | hold | thumbup | point | pinch; glass via `hands.X = { pose: "grip", glass: {...} }`.
- BAR = `tools/svg2d/lib/crime-malloy-bar.mjs` (being built): set A + cameras A0-A13 + light states N / D / O / L +
  frame 0 flat. Exports TBD-export; intent names used here: `barSet(K, t, o)`, `b1Flat(f, o)` (Sol frame 0 layers),
  `BARCAM.A0..A13`.
- ROOM = `tools/svg2d/lib/crime-malloy-room.mjs`: props `propXxx(o)` + `PROP_INFO`, `stair(K, t, o)`, `mapCam`,
  `doorwayQuad`, `room(K, t, o)`, `e4Flat`, `handStrip(t)`, `CAMS` (B0, A9, A2L, E0-E5).
- OUT = `tools/svg2d/lib/crime-malloy-out.mjs`: `street`, `streetSol(f, o)` (S44), `cabInside`, `snowPark`,
  `parkSol(t, o)` (S34), `CAM.C0-C5 / D0-D4`, `snowFall`, `breath`, `headBeams`, `hatPath`, `drawHat`, `bucket`,
  `iceTongues`.
- CAST = `tools/svg2d/lib/crime-malloy-cast.mjs` (being built). TBD-export intent: `tonyCh`, `redCh`, `undertakerCh`,
  `fruitCh`, `agentCh`, `greenCh`, `bucketCh`, `copCh`, `extraCh(1|2|3)`, each `{ name, prop, skin, look: "oldcel" }`.

**Look.** Crime hand-inked oldcel only (design-guide "The crime look"; never the folklore painterly look). Heavy dark
ink on every shape (figure 6-7 px, inner 3, near props 4-5, far set 2). One `oldcel-finish.mjs` pass at the end. No
lettering or digits anywhere; no pain face; no impact shown. Light state per shot from DESIGN-SETS A (N / D / O / L).

**Camera words.** "push s0->s1 about (x, y)" = uniform scale of the whole composite about that screen point (Sol flat
stills and 2D shots). "dolly f0->f1" = `mkCam` eye moved by that fraction of d0 along F, lens and aim fixed
(BUILD-PROMPTS header). Ease = sine in-out unless named. A shot whose subject would hold still for 1.5 s gets a
named small action (B9); no frame range over 2.5 s without a moving subject.

**Captions.** Faces that act with the eyes and every introduced person sit below y 640 (B11).

**Cut carry-over (B3), Part 1:** Mike = costume A, hat on, glass in HIS RIGHT hand. S01-S05 Mike on stool 4
(x 1.35) beside the empty end stool with the wedge (Director's answer 4); from S07 on the END stool (x 2.2). Front
door shut, light N, all through Part 1 except S21 (outside). Gang seats: Red NW, Undertaker N, Fruit Man NE, Tony S
(or behind the bar when he pours). Bar extras E1-E3 (DESIGN-PEOPLE 8) only where a block names them.

## 1. Shots

```
SHOT 01  0.00-1.80 s  (L01 0.10 "Never trust a free drink.")                         IMG I1 HOOKING, frame 0
STORY: a bartender pours green poison into a sleeping old man's glass while three men watch.
THREAT SIGN: the can pouring (upper right) + three pairs of eyes at the card table (back, y 560-720) from frame 0.
BEFORE NEXT BEAT: green eddy in the glass and the watchers' pupils fixed on the glass, 0.6 s clear (from 1.20).
WHERE: A frame 0 = BAR `b1Flat` (TBD-export) at Sol pixels (BUILD-PROMPTS 2): glass centre (685,864) 145x160, base
  y 944; Mike bare head 310x285 asleep on the bar, nose (467,850), cheek flat on bar y 945, on stool 4; Tony = an
  upper-right card, rolled cream sleeve + gripping mitten 174x132 + can 137x147 (face off frame); Red NW, Undertaker
  N, Fruit Man NE at the card table, heads 88-120 px, table edge y 668, same lamp pool.
LOOKS: watchers look at the glass from 0.0 (pupils raised, Sol miss 3); at 1.20 the riffle stops and all three
  pupils settle on the glass. Mike: eyes shut. Tony: no face.
ACTING: Mike breathes on Sol's 48-frame loop (stubble +-1-2 px, snore bubble 36x28 at the nostrils). 0.40 green
  stream appears (ribbon keys BUILD-PROMPTS 2), eddy turns in the amber. Red's fan riffles 0.0-1.20, then stops.
  Fruit Man's apple in his left hand, still.
PROPS: `propAntifreezeCan` in Tony's `grip` (spout down, tilt 35 deg); `propTumbler` (Mike's glass, same S01-S62),
  standing on the bar, NOT in Mike's hand; `propCards` x4 per watcher; `propApple`; slate, clock, stove, kettle per Sol.
CAMERA: A0 dolly 0 -> 0.050 of d0 over 0.00-1.80 (Sol keys [[0,0],[36,0.038],[84,0.075]], played to frame 54) toward
  the glass-cheek pair. Same take continues into S02 (no cut).
LIGHT/LOOK: N; green only on ribbon, eddy, chin patch (#B9EA7F 0.7). Mean 25 %+ (A8 frame 0 rule).
SOUND: card riffle 0.0-1.20 (NEW: no card sound in library), stops dead on 1.20; slow glug from 0.40 (NEW: pour);
  `snore` low under all; bar room tone.
REF: design/sol/malloy-2-frame0.png; BUILD-PROMPTS 2 (pins, keys, three likely misses).
NOT: no Tony face, no lettering on the can (snowflake icon only), no green wash on the room.
CHECK: frame 0 strip 0-1.8 s at 12 fps vs Sol 2: glass and nose on y 850-864; stream visible by frame 12.
```

```
SHOT 02  1.80-3.50 s  (L02 1.85 "That's antifreeze." 2.34)                          same take as S01, no cut
STORY: the drink is antifreeze.
THREAT SIGN: the green poison inside the glass, centre frame.
BEFORE NEXT BEAT: glass >= 1/3 frame height with the green eddy, and Mike's nose twitch done by 3.10.
WHERE: as S01 (one continuous composite); Tony's can lifts out of frame upper right 2.40-2.90 (pour ends).
LOOKS: watchers' pupils stay on the glass (now out of frame at the edges as the push closes in).
ACTING: 2.10 eddy goes full green ring (coil angle keys continue); 2.80 Mike `sniff` (nose 1.0-1.12-1.0, 0.3 s) and
  one snore bubble swells and pops at 3.20; stubble breath continues.
PROPS: can exits in Tony's grip (grip stays closed, sleeve leaves by the top edge, B1); glass on the bar.
CAMERA: continue A0 dolly 0.050 -> 0.16 of d0, ease-in, aim shifts to the glass centre (685,864) as focus.
LIGHT/LOOK: N; glass edge #FFE0A6 the brightest thing.
SOUND: glug ends 2.40 with a drip (`drip`); sniff (NEW: small nose sniff); bubble pop (NEW, soft).
REF: as S01.
NOT: no cut between S01 and S02; Mike does not open his eyes yet.
CHECK: one take 0-3.5 s, no pop at 1.80; sniff readable at phone size.
```

```
SHOT 03  3.50-5.70 s  (L02 3.68 "Mike Malloy's friends want him dead." ends 5.40)
STORY: his "friends" at the card table want him dead (names the threat and the people).
THREAT SIGN: the stares; Tony behind the bar with the can, small, centre.
BEFORE NEXT BEAT: the undertaker's slow smile done by 4.90, Mike lit at the bar 0.6 s clear.
WHERE: set A, OTS from the card table. Red's head + left shoulder dark at frame left (x 0-330, y 820-1500, lost
  profile: cheek, one eye, nose tip); Undertaker's tall hat + shoulder at frame right (x 700-1080, y 560-1500, lost
  profile to 3/4 back); Fruit Man's hand with apple low right (x 820-1000, y 1450-1600); between them, at the bar
  far back: Mike asleep on stool 4 (head ~110 px at (560, 880)) under the bar lamp pool; Tony behind the bar at
  (430, 840), can in hand, half lit.
LOOKS: Red + Undertaker look at Mike (the line names him); Tony looks at Mike's glass.
ACTING: 3.80 both card fans lower together (0.4 s) onto the felt; 4.70 the undertaker's mouth corner lifts and his
  cheek line rises (slow smile, 0.5 s); 5.10 Red's eyes narrow 20 %. Mike breathes (bubble loop).
PROPS: cards in `hold` mittens lowering to rest ON the felt (grip a few cm above, clip-lessons); apple in Fruit Man's
  `grip`.
CAMERA: A4 (move eye back to ~z 6.2 so the Undertaker's chair clears the lens; the px targets above win), dolly
  0 -> 0.08 of d0 between the two shoulders toward Mike.
LIGHT/LOOK: N; shoulders near-black rim shapes with 3 px inner ink; Mike the warm lit point.
SOUND: cards set down on felt (`cardboard-rustle`, short); `snore` faint.
REF: Sol frame 0 faces (Red, Undertaker, Fruit Man silhouettes per DESIGN-PEOPLE 2).
NOT: no full-front gang faces (they were seen in S01); no Fruit Man face here.
CHECK: Mike reads at the bar between the shoulders on the phone sheet; smile visible in the lost profile.
FLAG: A4 as written sits inside the Undertaker's chair; builder places by the px targets and reports the eye used.
```

```
SHOT 04  5.70-8.58 s  (L03 5.80 "They'll get him." / 7.17 "But not with this.")      IMG I2 HOOKING
STORY: he wakes, grabs the poison and gulps it all down.
THREAT SIGN: Tony's hand with the drained can at the left frame edge.
BEFORE NEXT BEAT: the empty glass tipped up at his mouth, throat bobbing, by 7.70; Tony leaning back by 8.0.
WHERE: set A, behind the bar; Mike on stool 4 big: head + hands > 1/3 frame; head centre (560, 980) ~420 px,
  facing camera 3/4 right; Tony's forearm + can at left edge (x 0-220, y 900-1150), sleeve exits the left edge.
LOOKS: Mike looks at the glass (5.90, smell), then eyes shut as he drinks; Tony looks at Mike's throat.
ACTING: 5.95 `wake` (eyes snap round, brows up) on "get"; 6.40 right mitten `grip` round the glass (thumb on the far
  side, B2), head lifts off the bar (one rig, B7: cheek lifts, elbow braces); 6.90-7.90 `gulp`, glass tipped to
  90 deg, chin bob 3 px at 6 Hz; 7.95 Tony's forearm pulls back 60 px (leans back).
PROPS: glass in Mike's RIGHT `grip`, whiskey level 0.3 -> 0 over the gulp; can in Tony's `grip`, empty, upright.
CAMERA: A1 dolly 0 -> 0.18 of d0 over 5.70-6.40 (quick push, ease-out), then 0.18 -> 0.21 creep to 8.58.
LIGHT/LOOK: N; bar lamp pool on Mike's face; green tint gone from the glass as it drains.
SOUND: glass scrape on wood at 6.40 (`put-down-glass` reversed or NEW); gulps x3 at 7.0/7.3/7.6 (NEW: gulp).
REF: design/sol/malloy-1-sheet.png (wake + gulp faces).
NOT: no pain or retch face; the glass never passes in front of his eyes (glass at the mouth, tipped up).
CHECK: 10 fps strip 5.9-6.6 s: head lift is one rig, no double; glass in contact with the mitten every frame.
```

```
SHOT 05  8.58-11.87 s  (L04 M 8.68 "Ah!" / 10.47 "Another one, Tony!" ends 11.40)
STORY: the poison did nothing: he wants another (his want, the dark joke).
THREAT SIGN: Tony's hand frozen on the antifreeze can (frame left).
BEFORE NEXT BEAT: glass held out at Tony, the apple rolling, by 11.40.
WHERE: as S04 framing, Mike head (580, 960) ~380 px; card table behind Mike out of focus (z 4.5): Fruit Man at
  (880, 720) small, apple in hand; Tony's forearm + can at left edge.
LOOKS: Mike to Tony (off left, he talks to him) from 10.30; the Fruit Man stares at Mike.
ACTING: 8.70 glass slams down on the bar (contact, 4 px bounce); 8.80 `beam` + `talk` on "Ah!" (wide); 9.40 lip
  smack (talk 0 -> 0.4 -> 0, twice); 10.30 right arm extends, glass held out `o: [0.25, 0.2, 0.55]` toward frame
  left; `talk` on "Another one, Tony!"; 10.90 the Fruit Man's apple drops from his hand, bounces once on the
  felt, rolls off the table edge 11.40.
PROPS: glass empty in Mike's right `grip`; apple falls free (no hand moves it after release: it was dropped, B2);
  can in Tony's frozen `grip`.
CAMERA: A1 small push 1.00 -> 1.06 about Mike's nose.
LIGHT/LOOK: N.
SOUND: glass slam (`put-down-glass`, heavy) 8.70; apple thump on felt 11.00 (`thud-soft`), roll.
REF: Mike `beam`, `talk` shapes (mike sheet).
NOT: Tony's hand does not move (frozen); no second drink poured here.
CHECK: lip sync on "Another one, Tony!"; apple readable as red at 70 px.
```

```
SHOT 06  11.87-13.00 s  (L05 11.97 "And they were only getting started." to "getting")   IMG I3 HOOKING
STORY: the whole poison shelf: they have many more tries.
THREAT SIGN: the whole poison row, shelf > 1/3 frame.
BEFORE NEXT BEAT: Tony's fingertip ON the rat tin, recoil done, by 12.90.
WHERE: set A back wall, POISON SHELF boards y 1.40 / 1.78; row L->R: antifreeze can (being set back), turpentine
  (pine icon), horse-head liniment, rat tin; Tony's hand + cream sleeve enter from the bottom edge (forearm only).
LOOKS: no faces.
ACTING: 11.95 can set back on the shelf (contact shadow on at landing); 12.25 index `point` walks the row: hover
  each bottle 0.12 s at 15 px air gap; 12.75 tap the rat tin (fingertip touches, 3 px recoil, B2).
PROPS: `propAntifreezeCan`, `propTurpentine`, `propLiniment`, `propRatTin` at PROPS sizes; the live rat NOT yet.
CAMERA: A3 shelf track x 0.2 -> 2.2, fast (ease-in-out, 1.0 s), follows the fingertip.
LIGHT/LOOK: N; back-bar lantern warms the shelf; a glint walks across the bottles with the track.
SOUND: can set down (metal, NEW or `box-set-down` pitched up); tap on tin (`dr-keyhole-click`).
REF: DESIGN-SETS PROPS rows.
NOT: no labels with letters; Tony's face not shown.
CHECK: four pictograms named at phone size (snowflake, pine, horse head, rat).
```

```
SHOT 07  13.00-14.56 s  (L05 13.05 "started." ends 13.47; then silence)
STORY: cab headlights pass over Mike singing on his stool (plant for S43).
THREAT SIGN: headlight beams sliding across the room and over him.
BEFORE NEXT BEAT: beams fully across Mike and gone, Mike's glass raised, by 14.30.
WHERE: set A, room-to-bar; Mike on the END stool (x 2.2) at (700, 1050), seated full figure ~620 px, 3/4 left,
  facing the room; bar extras E1 (broad back, stool x -1.3) and E3 (derby, mug, stool x -0.4) small at left.
LOOKS: Mike eyes shut (`sing`), face up; extras never look at Mike.
ACTING: 13.10-14.10 two window-shaped beam patches (2x2 panes) slide L->R across floor, fascia and Mike; 13.60
  `sing` with 3 deg sway at 0.5 Hz; 13.90 glass (refilled, amber) rises to chin height (never in front of the face).
PROPS: glass in his right `grip`, level 0.3.
CAMERA: A7 dolly 0 -> 0.06 toward Mike.
LIGHT/LOOK: N + two moving patches #FFE7A0 at 45 % (source = the frosted window behind camera, B4).
SOUND: muffled car passing outside (`gh-cardrive` engine section, low-passed), Mike humming 3 notes (NEW: hum).
REF: DESIGN-SETS A7 + "What moves".
NOT: no cab shown, no line about it.
CHECK: patches keep the pane shape and fall on the walls, not floating.
```

```
SHOT 08  14.56-16.56 s  (L06 14.66 "Tony Marino's Bronx speakeasy")
STORY: the bar is broke (Tony = the owner, his motive).
THREAT SIGN: the poison shelf glinting green behind Tony (Director's answer 4: shelf, not crates).
BEFORE NEXT BEAT: one coin rolling off the bar edge, out of frame, by 16.30.
WHERE: set A behind the bar; Tony at [0.9, 0, 0.8] waist-up, 3/4 front, head (430, 820) ~300 px (introduced:
  face below y 640); cash box on the bar top at (600, 1180) 380 px; poison shelf behind him upper right.
LOOKS: Tony looks into the box (14.70), then at the last coin as it rolls (15.80).
ACTING: 14.85 both mittens tip the box toward camera (lid open, `hold` on both ends); 15.10 three coins slide out;
  15.80 one coin rolls along the bar top and off the near edge (16.30); 16.00 Tony's moustache droops 6 px (sigh).
PROPS: `propCashBox` in both `hold` mittens; 3 x `propCoin` (caller rotates for the roll); bar towel on his shoulder.
CAMERA: A7 retargeted to the box: T [0.9, 1.07, 1.4], f3 1100; push 1.00 -> 1.10 about the box.
LIGHT/LOOK: N; the coins #D4A45C catch the bar lamp.
SOUND: coins (`coins`), one coin roll + drop (`coin-jar` tail or NEW).
REF: DESIGN-PEOPLE 4 (Tony).
NOT: no money numerals; no crates in this frame.
CHECK: Tony reads as Tony (moustache, cream sleeves) at phone size.
```

```
SHOT 09  16.56-17.96 s  (L06 16.61 "was going broke.")
STORY: Tony blames the old drunk who drinks on credit.
THREAT SIGN: Tony's glare + Mike's tab slate chalked full.
BEFORE NEXT BEAT: Tony's jaw set, glare fixed on Mike, 0.5 s clear (17.40-17.90).
WHERE: set A; Tony's head in profile at frame left (x 60-460, y 780-1180), facing right; far right: Mike asleep on
  the END stool, head on the bar ~90 px at (820, 980), tab slate on the back wall above him (820, 760) 230 px.
LOOKS: Tony from the box (down) to Mike (right) at 16.80, because of the debt; Mike asleep.
ACTING: 16.80 head turn 40 deg (0.4 s, through 3/4, B7); 17.40 jaw sets (moustache flattens, brow down 0.05 hh);
  Mike breath + snore bubble.
PROPS: `propTabSlate` (9 groups of 5, full); Mike's glass by his hand.
CAMERA: A8, push 1.00 -> 1.08 about Tony's eye.
LIGHT/LOOK: N; Tony lit from the bar lamp on his far side (rim), Mike in his warm pool.
SOUND: `snore` (Mike) clear over room tone.
REF: Director's answer 2 (profile, A8, no mirror).
NOT: no back-bar mirror; Tony does not speak.
CHECK: both the glare and the full slate read in one frame.
```

```
SHOT 10  17.96-19.84 s  (L07 18.06 "So they eyed the old drunk")                     IMG I4 HOOKING
STORY: all four men turn to the old man: he is their target.
THREAT SIGN: four predators in one frame.
BEFORE NEXT BEAT: all four heads turned to the end stool, Mike's stool wobble seen, by 19.70.
WHERE: set A from the table side (A4 from [-2.0, 1.25, 6.4]); four heads in one row across y 980-1120, L->R:
  Tony (x 200, back 3/4, nearest, head ~260 px), Red (x 430), Undertaker (x 660, hat top ~y 760), Fruit Man (x 880);
  Mike lit small at the bar end between Undertaker and Fruit Man at (760, 820), head ~90 px, on the END stool.
LOOKS: each man turns to Mike in turn (the line: "eyed"); Mike asleep.
ACTING: heads turn 18.26 (Fruit Man), 18.56 (Undertaker), 18.86 (Red), 19.16 (Tony over his right shoulder, through
  profile); each 0.35 s, ease-out, eyes lead the head by 0.1 s; 19.50 Mike's stool wobbles (tilt 4 deg, back).
PROPS: cards in the men's hands, apple with the Fruit Man.
CAMERA: lateral track L->R 120 px + push 1.00 -> 1.06 about (760, 980).
LIGHT/LOOK: N; table pendant lights the four from above (hard brow shadows), Mike in the bar lamp pool.
SOUND: four small chair creaks staggered (`sit`), stool wobble knock (`thud-soft`).
REF: DESIGN-PEOPLE 2 (black-fill silhouettes must differ).
NOT: heads never turn in unison; no one speaks.
CHECK: four silhouettes distinct in black-fill; 10 fps strip shows each turn through profile.
```

```
SHOT 11  19.84-22.22 s  (L07 19.87 "the end stool." / L08 21.62 "Insure him")
STORY: they will insure him.
THREAT SIGN: the policy (seal, ribbon, no letters) beside the bare cash box.
BEFORE NEXT BEAT: Tony's finger resting on the policy seal by 22.00.
WHERE: set A table top-down (A5); felt inset fills the lower 2/3; cash box (open, empty) at (330, 1250); policy lands
  at (700, 1300) ~520 px; past the table's far edge (top of frame) the bar with Mike asleep on the end stool small
  at (820, 660), head ~80 px (kept below y 640, the caption band).
LOOKS: no faces in frame except Mike (asleep).
ACTING: 20.15 policy drops in from the top (Tony's hand, forearm from the bottom edge) and lands flat (2 px bounce,
  contact shadow on landing); 21.00-21.70 Tony's `point` finger slides from the box to the policy; 21.90 rests on
  the seal.
PROPS: `propPolicy` (12 pages, seal, ribbon); `propCashBox` coins 0; Tony's mitten.
CAMERA: A5 push 1.00 -> 1.07 about the policy.
LIGHT/LOOK: N; pendant pool on the felt.
SOUND: paper slap on felt (`cardboard-rustle`), `snore` far.
REF: DESIGN-SETS PROPS (policy).
NOT: no writing, no numbers; the policy is not signed here.
CHECK: Mike asleep readable in the same frame as the policy.
```

```
SHOT 12  22.22-24.17 s  (L08 22.26 "for over a thousand dollars.")
STORY: the payout is big (over a thousand dollars).
THREAT SIGN: the gold seal flash; Mike snoring soft in the back.
BEFORE NEXT BEAT: four faces leaning in with raised brows, 0.5 s clear (23.50-24.10).
WHERE: set A, A6 seal camera; policy fills the lower half (seal 160 px at (560, 1300)); four faces in an arc above
  it, y 700-950, L->R Red, Undertaker, Tony, Fruit Man, looking down at the seal; Mike soft far back (900, 640).
LOOKS: all four at the seal (the money) from 22.30.
ACTING: 22.40 Tony's thumb riffles the 12 pages (flip 0.4 s); 22.95 seal flash (glint 0.2 s) on "thousand"; 23.40
  eyebrows up one by one (0.08 s apart); 23.60 the four lean in 20 px.
PROPS: policy under Tony's thumb (`pinch` on the page edge); seal.
CAMERA: A6 push 1.00 -> 1.12 about the seal.
LIGHT/LOOK: N; seal #D4A45C + glint the brightest.
SOUND: page riffle (`cardboard-rustle` fast or NEW: paper riffle); no chime on the seal (keep it dry).
REF: DESIGN-SETS A6.
NOT: no dollar signs or numerals anywhere.
CHECK: four faces distinct in one arc; seal reads as a seal.
```

```
SHOT 13  24.17-25.47 s  (L08 24.33 "Drink him to death.")
STORY: the method: drink him to death.
THREAT SIGN: the whiskey bottle on the policy.
BEFORE NEXT BEAT: four hands touching the bottle, Mike rolled over, by 25.30.
WHERE: A5 top-down as S11 (same axis, closer); policy centre; bottle lands at (560, 1150) 420 px; four forearms enter
  from four frame edges; Mike far back on the end stool at (820, 660).
LOOKS: no faces.
ACTING: 24.35 bottle thuds down on the policy (3 px squash, contact shadow); 24.80 four hands reach in, touch the
  bottle (palms on the glass, B2); 25.10 Mike rolls his head on the bar (sleep, 25 deg turn), bubble pops.
PROPS: `propWhiskey({ level: 1 })`; policy under it; four mittens: Tony cream cuff, Red tan cuff, Undertaker black
  cuff, Fruit Man cream apron edge + apple in the other hand.
CAMERA: A5 push 1.07 -> 1.14 about the bottle (continues S11's push).
LIGHT/LOOK: N.
SOUND: bottle thud (`thud`); `snore` snort.
NOT: no drinking here; hands never pass through the bottle.
CHECK: the four cuffs read as the four men.
```

```
SHOT 14  25.47-27.30 s  (L08 25.57 "It had to look like an accident.")
STORY: it has to look like an accident (pays at L33).
THREAT SIGN: the gang's huddle in the foreground.
BEFORE NEXT BEAT: Mike re-wedging his stool, the gang watching, by 27.10.
WHERE: A4 OTS: the four huddled backs/lost profiles in the lower foreground (y 1100-1900); Mike on the END stool
  centre far at (620, 900) head ~100 px.
LOOKS: gang at each other 25.60 (nod), then at Mike's stool 26.30; Mike looks down at the wedge.
ACTING: 25.70 four lean in, nod twice (0.3 s each); 26.30 Mike's stool tips 12 deg toward the floor (Mike sways,
  wakes `calm`); 26.40 the undertaker's eyes widen and light (pupil glint) = "accident"; 26.80 Mike reaches down,
  pushes the paper wedge back under the leg (love detail 1), stool rights 26.95.
PROPS: `propWedge` under the end stool's +x front leg; Mike's glass in his right hand on the bar.
CAMERA: A4 dolly 0 -> 0.05.
LIGHT/LOOK: N.
SOUND: stool creak + wood knock (`sit`); no murmurs (no voices).
NOT: Mike never falls; no one helps him.
CHECK: wedge visible at the moment it goes in (phone size).
```

```
SHOT 15  27.30-30.65 s  (L09 27.40 "For free whiskey, Mike even played Red Murphy's brother.")   IMG I5 TOUCHING
STORY: Mike happily plays Red's "brother" for a free whiskey; the agent writes the policy.
THREAT SIGN: the agent's pen on the policy (frame right).
BEFORE NEXT BEAT: the toast to the agent, Red's grin still on, by 30.40.
WHERE: set A, A9 (stair doorway + gas lamp behind, left); Mike [-1.6, 0, 2.6] standing, full figure, head (440, 900)
  ~260 px, 3/4 right; Red beside him at his left (x 600), 1.85 m, head (620, 700); agent `agentCh` at right
  [-0.8, 0, 3.1], 3/4 back-left, writing on the policy against his case (900, 1150).
LOOKS: Mike at Red (27.60, hug), then at the agent (29.20, toast); Red at the agent (smile for show); agent at his
  page, then up at the pair 29.00.
ACTING: 27.60 Mike hooks his left arm through Red's right (one rig each, arms touch, B1), pulls him close (Red bends
  8 deg); 28.40 Tony's hand puts a whiskey in Mike's right hand (enters from left edge, exits); 29.20 Mike raises it
  to the agent (chest height), `beam`; Red's grin on (teeth band); agent's pen moves 29.0-30.4 (`pinch`).
PROPS: glass (Mike's, refilled) in his RIGHT `grip`; agent's pen + policy on `propBriefcase` (case under his arm).
CAMERA: A9 push 1.00 -> 1.08 about the pair (530, 820).
LIGHT/LOOK: N; the gas lamp up the stair a small brass point at upper left (seen through `doorwayQuad`).
SOUND: glass clink on the hand-over (`put-down-glass`), pen scratch (NEW).
REF: DESIGN-PEOPLE 5 (Red), 8 (insurance man).
NOT: the agent's eyes stay hidden behind round lenses; no letters on the policy.
CHECK: the hug reads as warm; Red's grin is on in every frame of this shot.
```

```
SHOT 16  30.65-32.04 s  (L09 30.79 "Murphy would collect." ends 31.80)
STORY: Murphy will collect, and he eyes the gas lamp (plant for S51 and L31-L32).
THREAT SIGN: Murphy's cold look; the gas lamp flame up the stair.
BEFORE NEXT BEAT: Murphy's eyes on the gas lamp, flame leaning, 0.5 s clear (31.50-32.00).
WHERE: A9 closer: Red's head + shoulders, 3/4 left, head (600, 980) ~380 px; behind him at upper left the doorway
  with the stair and the wall gas lamp (210, 620) (`stair` via `mapCam`, clipped to `doorwayQuad`); Mike's back at
  frame right edge, walking off waving (x 900-1080).
LOOKS: 30.75 Mike turns away waving to the bar; 31.00 Red's grin switches off; 31.30 Red's eyes to the policy (down
  right, off frame); 31.60 eyes up to the gas lamp (because "collect": the plan forms).
ACTING: grin drop = mouth to a flat line in 3 frames (switch); brows level; head turns 10 deg toward the lamp after
  the eyes (0.2 s lag).
PROPS: Red's bar towel on his shoulder; `propGasLamp({ lean })` lean 11 -> 17 deg as he looks.
CAMERA: push 1.00 -> 1.12 about Red's eyes.
LIGHT/LOOK: N; the lamp flame the warm point behind him.
SOUND: faint gas-lamp hiss as his eyes reach it (NEW: gas hiss, low, 0.4 s).
NOT: no hand gesture, no words from Red.
CHECK: the switch from grin to blank reads at phone size; the lamp is named (flame + sconce) in frame.
```

```
SHOT 17  32.04-33.79 s  (L10 32.49 "He'd been a firefighter.")
STORY: he was a firefighter; he trusts them (back turned) while Tony pours turpentine behind him.
THREAT SIGN: Tony pouring behind Mike's back (Mike can't see; the viewer does).
BEFORE NEXT BEAT: the turpentine stream into Mike's glass, in focus, 0.4 s, by 33.60.
WHERE: set A, A10 stove; Mike at [-1.9, 0, 5.2] facing the stove, 3/4 front, waist-up, head (330, 980) ~340 px,
  hands to the stove; Tony behind the bar far back at (760, 880), full figure ~260 px, at the shelf.
LOOKS: Mike at his hands / the stove (warmth); Tony at the glass he fills.
ACTING: 32.20 Mike rubs his mittens (2 rubs, 0.4 s); 32.80 right thumb on the brass fire-brigade button, rubs it
  twice (on "firefighter"), `calm` soft smile; 32.90 Tony takes the turpentine down; 33.30 pours into Mike's glass
  on the bar.
PROPS: button (Mike costume A, HIS left chest, NOT mirrored); `propTurpentine` in Tony's `grip`; Mike's glass on the
  bar at the end stool; `propKettle` steaming on the stove.
CAMERA: A10 dolly 0 -> 0.06 toward Mike; Tony stays sharp (no blur: the oldcel look has no depth of field).
LIGHT/LOOK: N; stove glow #E06A2A on Mike's face and mittens; vent glow breathes.
SOUND: kettle hiss soft, stove crackle (NEW: stove), pour (glug, short).
REF: DESIGN-PEOPLE 3 (button: ladder + flame icon).
NOT: Mike never glances back; no sad face (warm, small smile).
CHECK: the button reads (70 px) and the pour reads in the same frame.
```

```
SHOT 18  33.79-36.52 s  (L10 33.86 "Now that stool was the warmest place he had.")
STORY: the end stool is the warmest place he has (the stake); a full glass waits.
THREAT SIGN: the turpentine bottle by Tony's elbow.
BEFORE NEXT BEAT: Mike seated on the end stool cupping the glass in both hands, by 36.20.
WHERE: set A, A7 room-to-bar; Mike walks in from frame left to the END stool (700, 1060); Tony behind the bar at
  (480, 860), bottle by his elbow on the bar; E2 asleep on his arms at stool x -0.4 (small, far left).
LOOKS: Mike at the glass (34.20, sees it), then at Tony (34.90, a grateful nod); Tony at Mike, flat.
ACTING: 33.90 Mike turns from the stove (through profile) and walks 3 steps (`walk`, plants alternate, B5); 34.40
  `beam` at the glass; 35.00-35.60 climbs on the stool (foot on rung 0.3 hh, hip up, one rig); 35.70 cups the glass
  in both mittens at chest height, warm sigh (shoulders drop 6 px).
PROPS: glass (turpentine-filled, amber) on the bar, then in both `hold` mittens; `propTurpentine` by Tony's elbow.
CAMERA: A7 dolly 0 -> 0.07 toward the end stool.
LIGHT/LOOK: N; the bar lamp pool on the end stool = the warmest light in the frame (Mike's warm place).
SOUND: steps on boards (`step-concrete` soft, NEW: wood boards if any), stool creak (`sit`).
NOT: no gag here; no fast move.
CHECK: 10 fps strip 35.0-35.7: climb is one rig, feet plant on the rung.
```

```
SHOT 19a/b/c  36.52-40.75 s  (L11 "Turpentine." 36.62 / "Horse liniment." 38.12 / "Rat poison." 39.56)
STORY: night after night, three more poisons; he drinks each and is fine.
THREAT SIGN: each bottle, big, in its own cut; the rat fleeing.
BEFORE NEXT BEAT: (a) shudder done by 37.90; (b) grin by 39.30; (c) rat gone off the shelf + gulp by 40.60.
WHERE: 19a 36.52-38.02 and 19b 38.02-39.47: A1 behind bar mid, Mike on the END stool, head (560, 1000) ~380 px,
  bottle pours in from upper left (Tony's forearm + bottle); 19c 39.47-40.75: A3 at the shelf end, rat tin in
  Tony's hand at (420, 900), the live rat on the shelf at (820, 860), then an internal cut at 40.15 to A1 for
  Mike's gulp (0.6 s).
LOOKS: Mike at the glass each time; the rat at the tin (sniffs), then away.
ACTING: (a) 36.60 turpentine glug into the glass, 37.00 gulp, 37.40 `shiver` (0.4 s: eyes squeezed, hat rattles
  4 px, then `beam`); (b) 38.10 horse-head bottle pours, 38.50 gulp, 38.90 `beam` + a horse-like lip flutter (talk
  0.2 x3); (c) 39.55 Tony shakes the rat tin over the glass (3 shakes), 39.70 the rat stretches (`propRat({run})`
  0 -> 1) and bolts off the shelf edge, 40.15 cut: Mike gulps (`gulp`), 40.50 `beam`.
PROPS: `propTurpentine`, `propLiniment`, `propRatTin` each in Tony's `grip`; glass in Mike's RIGHT `grip`;
  `propRat`.
CAMERA: each cut: snap push 1.00 -> 1.10 over the first 0.4 s (ease-out), then creep.
LIGHT/LOOK: N.
SOUND: three glugs + three gulps (NEW: gulp); tin shake rattle (NEW); rat squeak + scurry (NEW).
NOT: no pain face, no gagging; the rat is not hurt.
CHECK: each of the three bottles named by its icon within 0.3 s of its word.
FLAG: 19c has one extra internal cut (shelf -> Mike gulp); director confirms 4 cuts in 4.2 s is OK.
```

```
SHOT 20  40.75-42.55 s  (L12 40.85 "Every night Mike passed out.")
STORY: every night he passes out, still alive.
THREAT SIGN: four faces looming over him.
BEFORE NEXT BEAT: the mirror fogged (alive), 0.4 s clear (42.00-42.45).
WHERE: set A floor by the end stool; Mike lying on his back on the boards, head (520, 1250) ~300 px, hat beside him;
  the four kneel/bend on the FAR side of him (toward the bar), faces in 3/4 down-view in an arc y 700-950.
LOOKS: the four at Mike's mouth / the mirror (is he dead?).
ACTING: 40.85-41.20 Mike slides off the stool (shown as the end of the slide: legs land, head settles, one rig);
  41.40 Red holds the hand mirror to Mike's mouth (`pinch` on the handle); 41.90 fog spreads on the glass
  (`propHandMirror({ fog })` 0 -> 1 in 0.3 s); 42.20 the undertaker's shoulders drop (disappointed).
PROPS: `propHandMirror` in Red's hand; Mike's glass rolled to the stool leg (empty, on its side).
CAMERA: A11 lowered so faces read: C [2.0, 1.9, 3.2] -> T [2.0, 0, 2.4] (pitch ~-67), push 1.00 -> 1.08 about the
  mirror.
LIGHT/LOOK: N; the bar lamp pool on Mike's face.
SOUND: body thump (`thud`) at 41.05, `snore` once after the fog.
NOT: no straight top-down (faces would read as hat crowns, design-guide A3); Mike's face calm (`sleep`).
CHECK: fog visible on the mirror at phone size.
FLAG: camera changed from the story's top-down to a high 3/4 down-view so the four faces read.
```

```
SHOT 21  42.55-43.56 s  (no line; door thud)
STORY: they throw him out on the snowy step for the night.
THREAT SIGN: the cold on the step; the door shutting on him.
BEFORE NEXT BEAT: door shut, warm slab gone, Mike lying on the step in falling snow, 0.4 s clear.
WHERE: set C, C0 step: `street` o.door, o.slab; Tony's front door + one snowy step at frame left-centre; Mike dragged
  out by Red (left arm) and Fruit Man (right arm), heels dragging, laid on the step (500, 1350).
LOOKS: the two men look down at him, then back inside.
ACTING: 42.60 dragged out over the threshold (feet drag, B5); 42.90 laid down, men step back inside; 43.15 door
  shuts (`street` o.door 1 -> 0 in 0.2 s, o.slab 1 -> 0 with it, B4); Mike snores, snow lands on his hat.
PROPS: hat stays on (jammed); no glass (left inside).
CAMERA: C0, hold + small push 1.00 -> 1.04.
LIGHT/LOOK: set C night; warm door slab #F2B45A on the step until the shut, then cold only.
SOUND: `door-slam` 43.15; `winter-wind` up from 43.15.
NOT: no kick, no rough throw (they drag and set him down).
CHECK: slab and door shut on the same frame.
```

## 2. Part 1 notes for the board builder

- Boredom / strongest images: I1 at frame 0, I2 at 5.7, I3 at 11.9, I4 at 18.0 (before L08's plan, the 12-25 s swipe
  zone), I5 at 27.3 (before L10's backstory). Keep these the best-built frames of Part 1.
- Hero still: S01-S02 only (BUILD-PROMPTS 2). All other Part 1 shots are set A world cameras (DESIGN-SETS A).

## 3. Open for the director (Part 1)

1. S03 camera A4 is inside the Undertaker's chair as written: builder uses the px targets and reports the eye.
2. S11 Mike placement: kept at y >= 640 (caption band); confirm the top-down still shows the bar beyond the table.
3. S19c has an internal cut (shelf -> Mike gulp): 4 cuts in 4.2 s; OK or drop the gulp and end on the rat?
4. S20 camera changed from top-down to a high 3/4 view (faces read).
5. NEW sounds needed (no library fit): card riffle, pour/glug, gulp, sniff, pen scratch, rat squeak, tin rattle,
   stove crackle, hum.
