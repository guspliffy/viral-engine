# Banco Río heist: SHOT SPEC (director -> builder, 3 Dec 2026)

Format: `docs/templates/SHOT-SPEC.md`. Story: `STORY.md` v1b (locked). Sets / light: `DESIGN-SETS.md`; people: `DESIGN-PEOPLE.md`;
fixes: `FABLE-CHECK.md` (items 1-15 and open points a-d, all taken: pistol 25 deg off the lens, shots 1-3 one dusk + police
light, the Teller leaves shot 5 and smiles in 5b, shot 35's camera in front of boat 1). Board: `tools/svg2d/scenes/heist-rio.mjs`.
Libs: PEOPLE = `tools/svg2d/lib/crime-heist-rio-people.mjs` (HR), SETS = `tools/svg2d/lib/crime-heist-rio-sets.mjs` (S).
An empty or contradicting line = BLOCKED: ask, never choose. A name in MISSING (end of file) is not in a lib yet: do not
write it into the board; build the shot without it and mark the shot OPEN in the report.

## Timeline (1x board time; posted speed x1.15 later, nothing is shortened)

Built from `out/heist-rio/vo/L*.words.json` (already at tempo x1.15): lines in `lines.json` order, each line starts 0.3 s
after the previous line's last word; picture-only shots (8, 15, 20, 22, 28) start 0.3 s after the last word and hold
the STORY time (1.8 / 1.4 / 1.6 / 2.2 / 1.6 s); the next line starts when they end. A shot starts at its line and ends
where the next shot starts. Shot 41 keeps 1.17 s after "found." (115.13).
**DUR = 116.30 s at 1x (posted at 1.15x: 101.1 s). 46 board shots (STORY's 41 + 5b + the A/B splits of 12, 19, 23, 32).**
Word times below are absolute (board seconds), from the words files; an action "on a word" starts at that word's start.

## Rules for every shot (not repeated in the blocks)

- Real motion: no stretch over 2.5 s without a new action, every shot pushes or drifts (numbers in CAMERA), every
  person breathes (HOSTAGE 2.0 s x 1.6 on hostages), blinks (lib idle) and shifts weight at least once per 2 s.
- Placement: world metres per set (y up; looking -z puts +x on screen LEFT). A figure stands with its origin (the floor
  between the feet; for `prone` / `sideLie` the floor under the neck base / head) at `S.proj(K, [x, 0, z])`, scale
  k = f3 x 0.0021 / depth (depth = `S.toCam(K, p)[2]`; HR.MPP = 0.0021 m per figure px). Head px quoted = HR.headPx(who) x k.
  Size targets ("must read") win over a position; the builder reports the measured value on the still, never moves a camera.
- Arms: only through the lib rigs (HR.cast / fig arm chains, which log to armcheck) or `limbs.mjs` attachedArm. The board
  draws no arm, hand or sleeve of its own. Heads only on bodies (attachedNeck inside the rigs); never a loose head.
- People light map (sets mode -> HR state for `HR.lit(svg, state, t, k)`): NOON, NOON_OUT, ARREST -> "noon"; HOOK -> "hook"
  (w 9 in shots 1, 2, 9); LATE, EVENING -> "evening"; DUSK, NIGHT, DESK -> "night"; VAULT_WORK, KITCHEN -> "kitchen";
  FLASHBACK -> "flashback". Faces keep their skin value: police red/blue only as rims + one wash on white cloth.
- No lettering anywhere (cars, notes, clocks, phones, labels, flags, bags). Robbers = real danger: slow, calm, faces in
  side light with eyes in it (`e.half` / `e.brim`), guns real-looking (toy 0) until shot 27. Nobody fires anything.
- Caption band y 200-640 calm (no face, hero prop or flashing light); eyes at y >= 780; hero props >= 220 px.
- Carry-over: a new shot starts from the last pose of the same person; props, doors and light keep their state; the
  police light is ONE clock (`S.policeAt` / `S.rimAt`, `HR.rimAt`) in every shot that has it.

## Hall floor plan (S1; head points in metres; bodies lie along yaw deg from +x; used by every hall shot)

| who | head (x, z) | yaw | from - to (board s) |
|---|---|---|---|
| H1 | (-0.60, 3.60) | -25 | 18.4 - 70.9 |
| H4 | (-1.30, 4.45) | +30 | 18.4 - 70.9 |
| H5 | (-0.70, 2.25) | +15 | 18.4 - 70.9 |
| H3 | (-0.10, 2.10) | -10 | 18.4 - 70.9 |
| H2 | (2.30, 5.75) | 180 (along the counter front) | 18.4 - 70.9 |
| H6 | (3.90, 6.90) | 160 (staff side past the counter end) | 18.4 - 70.9 |
| Pregnant client `sideLie` | (-2.70, 5.30) | 0 | 18.4 - 44.25 (released in 17) |
| Teller `prone` (staff side) | (-3.35, 6.85) in 7; (-3.40, 7.45) from 15 on (crept back toward the wall during the hours) | 180 | 18.4 - 70.9 |
| Guard (lying, unseen) | (-3.00, 1.40) | 0 | 18.4 - 42.3 |
Shot 2 is a flash-forward of the same floor at dusk: same plan.

## Shot spec

```
SHOT 1  0.00-2.63 s  (L01 "Never go to your bank on a Friday at noon." 0.00-2.33; Never 0.00, bank 0.92, Friday 1.51, noon 2.10)
STORY: A calm man in a grey suit points a pistol at YOU inside a bank while police lights flash behind him.
BEFORE NEXT BEAT: pistol + glove settled 25 deg off the lens from 0.70 s, muzzle face readable, >= 0.6 s clear before 2.63. Carry -> 2: the same red/blue swap phase and the two pane patches on the marble (they slide in 2).
WHERE: S1 hall (frame 0); talker at (0.30, 0, 2.30), bladed: chest 35 deg to frame right, right shoulder forward, head turned to the lens; head ~420 px (crown y 590-620, eyes y 800-840, chin ~y 1030 at 0.70 s); figure scale 1.00 -> 1.10 about (540, 1100) over 0.80-2.60.
LOOKS: talker into the lens the whole shot (he has picked YOU); calm face, iris up 0.2.
ACTING: HR.frame0Gun(max(0, t - 0.30)) = Fable FIX 2 shifted +0.30 s (rule O2: the motion onset at 0.3-0.8 s). 0.00-0.30 low ready, pistol side-on IN frame at the thigh (glove (380, 1640)), breath 4 px, the tie still; 0.30-0.70 ONE arc up to glove (400, 1300), ease-out, no frame step over 60 px; 0.80-2.60 one slow step at the lens (figure 1.00 -> 1.10, gun + glove 1.00 -> 1.30 drifting 50 px toward (540, 1100)), shoulders dip 10 px at 1.40; slow blink 1.25 (0.22 s); head tilt 6 deg from 1.70 over 0.6 s; near mouth corner up at 1.90 (sm 0.35 -> 0.6); left arm hangs, elbow 10 deg, hand below the frame.
PROPS: toy pistol (toy 0.3) inside frame0Gun: pistolYaw yaw 90 -> 25, seam catches the light at 0.80 and 2.20 (3 frames each); brown leather glove 300 px; no briefcase.
CAMERA: MCU. C (0.35, 1.56, 3.30) -> (0.35, 1.56, 3.18), T (0.30, 1.54, 0), f3 1500; push 0.00-2.63 ease in-out (sets sheet `f0`).
LIGHT/LOOK: S.hall HOOK with the sheet `f0` options (dusk 1, glassMix 0.60, gamt 0.45, cars 2, reflect, glares 1 x 1.5, panes 1, blur 8, clock 12:20); three glares 380/320/300 px at (150, 930) / (880, 860) / (960, 1260) swapping every 0.42 s; push bars mix(brass, #3c4a7a, 0.5); talker HR.lit(..., "hook", t, k, 9); frame mean 28-38 %, nothing flashes in y 200-640.
SOUND: siren winding up outside from 0.00 (the unseen threat in second 1); piano tick starts 0.00.
REF: DESIGN-SETS section 6; FABLE-CHECK items 1, 2, 3, 5; DESIGN-PEOPLE section 8 row 1, section 9 (toy 0.3); sheet `frame0-pose`.
NOT: no box gun, no second pistol drawing or cross-fade (one shape with a yaw, one arm chain); muzzle not straight at the lens; no red wash on the face; no smile before 1.90; no left forearm across the belly.
CHECK: 12 fps strip 0-2.5 s: onset in 0.30-0.80, no two neighbouring cells equal, no gun step > 60 px; black-fill at 360 px = "man aiming a pistol at me"; crown / eye numbers on the 0.70 s still.
```
```
SHOT 2  2.63-4.13 s  (L02 "Twenty-three people did." 2.63-3.83; Twenty-three 2.63, people 3.08, did 3.55)
STORY: Hostages lie face down on the marble while a robber's polished shoes walk between their heads.
BEFORE NEXT BEAT: the shoe lands beside H1's face at 3.60 and H1 shuts his eyes at 3.62; 0.5 s clear. Carry -> 3: the police phase; the step sound runs into the whip-pan.
WHERE: S1 floor at dusk (flash-forward, hall floor plan). H4 prone head (-1.30, 0, 4.45) ~290-300 px at x 425 -> 660; H1 head (-0.60, 0, 3.60) ~136 px; H5 head (-0.70, 0, 2.25) ~85 px; heads alternate left / right. Talker: shoes and trouser legs only, walking from (-0.85, 0, 2.95) to (-1.00, 0, 3.75) (k 0.9 -> 1.25). Wig: thick-soled shoes standing at (-0.20, 0, 1.50) in the back.
LOOKS: H4 eyes wide on the nearest shoe 2.63-3.60 (it comes at her face); H1 eyes on the shoe, shut at 3.62 when it lands; H5 looks away to frame right the whole shot (afraid to look).
ACTING: talker steps heel-toe, 0.7 s per step, feet land 2.90 and 3.60, never hurrying, never touching a body; the Wig's shoes stand still, weight shift 3.30; H5's hand slides 30 px away from the shoes 3.00-3.40; all three breathe (shoulder mound 0.02 H); blinks H4 3.10, H5 3.85.
PROPS: none. Contact shadow under every body and shoe; toe highlight on the polished shoe; floor reflections 12 %.
CAMERA: floor level. C (-1.50, 0.12, 5.20) -> (-1.30, 0.12, 5.20), T (-0.80, 0.00, 0) -> (-0.60, 0.00, 0), f3 900; track +x 0.2 m linear (sheet 2 with T y 0.20 -> 0.00 to lower the heads; the track is 0.2 m, not 0.4: the shot is 1.5 s).
LIGHT/LOOK: S.hall HOOK with the sheet `2` options (dusk 1, glassMix 0.60, gamt 0.62, spill, spillK 0.7, glassK 0, glares 1, glareScale 2.2, glarePos as the sheet, panes 1, paneSlide 0.5, cars 3); people "hook".
SOUND: shoe on marble 2.90, 3.60; someone sobbing from 2.70.
REF: FABLE-CHECK item 7 (prone), item 12 (marble); DESIGN-PEOPLE section 8 row 2.
NOT: no figure tipped over from standing; no face nose-down; no head-to-camera flipped variant (deleted); no flat cream floor; no shoe touching anyone.
CHECK: 12 fps strip: shoes land on the floor line with no slide; two blinks; H4 head >= 280 px in x 200-700.
```
```
SHOT 3  4.13-7.28 s  (L03 "By evening, three hundred police had them surrounded." 4.13-6.98; evening 4.65, three hundred 5.35, police 5.87, surrounded 6.67)
STORY: Hundreds of police surround the bank and snipers drop flat on the roof opposite, rifles on the glass doors.
BEFORE NEXT BEAT: three snipers flat, rifles on the parapet, the bank's glass door in the bottom third, 0.5 s of stillness with breath (6.75-7.28). Carry -> 4: hard cut dusk blue -> warm vault (flash-forward; the jump is intended).
WHERE: S2 street at DUSK. Phase A 4.13-4.63: street level at the door; P1's car drives in to CAR_LAY 0 (0, -6.5, 30 deg) (MISSING 11); P4 and P3 run in profile from their cars, heads ~120 px, cropped by the pan. Phase B from 5.13: snipers `aim` (MISSING 2) at (-4.0, 9.6, -14.4), (0, 9.6, -14.4), (3.0, 9.6, -14.4), seen from behind and above, heads ~90 px, no faces; rifles together 40 % of the frame width.
LOOKS: officers at the bank door; snipers through their scopes at the glass doors (the hostages are behind them).
ACTING: 4.20 P1's car swings in, nose dips 2 deg at 4.50; P4 jumps out 4.40, crouch-runs behind his door; 4.63-5.13 whip-pan; 5.13 land; snipers drop from a crouch to flat in 0.3 s each, starting 5.35 / 5.47 / 5.59 (0.12 s apart), each rifle arrives 0.1 s after its body; 6.10 one slow breath out (shoulders sink); 6.40 the sheets on the clothesline swing; 6.60 the middle sniper's elbow settles 4 px.
PROPS: S.sniperRifle() x 3 on bipods on the parapet; police cars from CAR_LAY (10, doors open on cars 0, 2, 4).
CAMERA: A: C (-7.0, 1.6, -8.0) -> (-6.7, 1.6, -8.0), T (0, 1.2, 0), f3 1100. Whip 4.63-5.13: yaw 150 deg, ease in-out, 6 smear frames (MISSING 12), the camera jumps to the roof inside the smear at 4.88. B: C (-3.0, 10.4, -15.2) -> (-3.0, 10.35, -15.0), T (0, 1.5, 0), f3 1100 -> 1180, ease-out 5.13-7.28 (sheet `3`).
LIGHT/LOOK: S.street DUSK, cars 10, police spill on the facade; the same dusk + police light as shots 1-2 (Fable b); snipers' rims "night".
SOUND: sirens, car doors 4.40 and 4.55, low string swell from 4.13; whip whoosh 4.63-5.13.
REF: DESIGN-SETS section 7 row 3, FABLE-CHECK item 9 (cars), DESIGN-PEOPLE section 5 `aim`.
NOT: no car pops into place, no car over another (gaps >= 0.6 m); no text or crest on cars; no sniper faces; no blank or black frame in the whip.
CHECK: 12 fps strip 4.1-5.4: smear readable, no blank frame; still 7.0: >= 6 separate car roofs countable, rifles 40 % width, glass door in the bottom third.
```
```
SHOT 4  7.28-9.56 s  (L04 "And the robbers left them a poem." 7.28-9.26; And 7.28-8.01, robbers 8.13, left 8.48, poem 9.04)
STORY: In the dark vault a gloved hand pins a folded paper to the wall: the robbers left a poem.
BEFORE NEXT BEAT: the pin home at 8.78, the hand gone by 9.30, the paper's lower half swinging 6 deg and settling by 9.50. Carry -> 5: none (flash-forward; hard cut to noon white).
WHERE: S3 vault at the cork board; the note on the brass pin at (1.65, 1.60, 4.98); the talker's right forearm + brown glove from frame left (MISSING 5 edgeArm; grey sleeve, even white cuff); glove ~170 px, note ~555 px.
LOOKS: none (no face).
ACTING: 7.35-7.70 the glove slides the folded paper 40 px up the cork (onset); 8.48-8.78 the thumb presses the pin home (`pin`, 0.3 s, on "left"); 8.80 the hand opens; 8.85-9.30 withdraws slowly out of frame left; 8.85 the paper's lower half swings out 6 deg (noteSwing) and settles by 9.50; the work lamp sways 3 deg at 0.5 Hz throughout.
PROPS: the note (one drawing for 4, 28, 29, 40: 3 lines of joined loops, fold-in-four crease, no letters); brass pushpin; S.vault with the note shown only from 8.78 as pinned (MISSING 14), before that it is in the hand.
CAMERA: C (1.95, 1.55, 4.63) -> (1.90, 1.55, 4.58), T (1.40, 1.53, 5.10), f3 1850 -> 1960 (push 6 %), ease in-out (sheet `4`, Fable item 14 scale x 1.42).
LIGHT/LOOK: VAULT_WORK; caged work lamp pool #ffc870 on the boxes; mean >= 25 % (first 8 s); glove "kitchen" rim one side.
SOUND: bandoneón motif, one note on "poem" 9.04; a dry pin click 8.78.
REF: DESIGN-PEOPLE section 8 row 4; FABLE-CHECK item 14; DESIGN-SETS S3 cork board.
NOT: no letters or numbers on the note; no face; no hand without its sleeve and cuff; no white void wall.
CHECK: still 8.6: glove >= 150 px, the pin under the thumb; armcheck: no CUFF_GAP.
```
```
SHOT 5  9.56-12.51 s  (L05 "Just after noon, a man in a grey suit walked in." 9.56-12.21; noon 10.09, man 11.03, grey suit 11.37-11.76, walked in 11.76-12.21)
STORY: At noon a polite man in a grey suit with a briefcase walks into the bank.
BEFORE NEXT BEAT: he stops at z 2.3 and nods toward frame left (the Teller, unseen) 12.00-12.35; 0.15 s clear. Carry -> 5b: his nod is answered by her nod in 5b; the front door stays open (door 1); the sun bar stays on the marble.
WHERE: S1 NOON; talker at x -0.40 walking z 0.0 (doorway) -> 2.30 toward the camera, 3/4 (q 0.6), head ~92 px in the doorway -> ~256 px at 12.0 (full figure -> waist up). The Teller is NOT in this frame (Fable c).
LOOKS: talker scans the hall like a customer (head left 10.90, right 11.40), then looks frame left at the Teller at 11.90 (she greets him).
ACTING: front door leaf opens 9.56-10.36 (door 0 -> 1, ease); talker a dark shape in the doorway against the white-hot street at 9.90; four unhurried steps, feet land 10.10, 10.70, 11.30, 11.90 (walk phase, stride 0.58 m); briefcase steady in the left hand; right hand relaxed and empty; stops 12.00; `nod` 12.00-12.35; blink 11.20; the tie lags his steps 0.15 s.
PROPS: briefcase (HR pose `nod` held) in the left `grip`; no gun anywhere.
CAMERA: C (-1.00, 1.45, 5.60) -> (-0.80, 1.45, 4.40), T (0, 1.30, 0), f3 1800 -> 2000, ease in-out 9.56-12.51 (sheet `5` start; the push takes him from full figure to waist up).
LIGHT/LOOK: NOON, clock 12:20; the open door = white-hot street + a sun bar on the marble growing with the door; dust motes in the sun bar; talker "noon", e.half 0.5 (still charming).
SOUND: street noise swells as the door opens 9.60, drops back 10.40; piano tick continues.
REF: DESIGN-PEOPLE section 8 row 5; FABLE-CHECK item 12 (door ~770 px, no slab).
NOT: no gun, no menace in the walk; no Teller in frame; no lettering on the glass or door.
CHECK: 12 fps strip: feet planted on each step (no slide); still 9.7: door >= 40 % of the height; still 12.2: head 240-270 px.
```
```
SHOT 5b  12.51-15.07 s  (L06 "Behind him... a man in a wig." 12.51-14.77; Behind him 12.51-13.34, A man 14.04, wig 14.58-14.77)
STORY: The Teller smiles back, then sees a second man in a crooked wig and a cook's apron coming in behind him.
BEFORE NEXT BEAT: the Wig stopped inside the door, head ~300 px, right hand inside the apron pocket (hard straight edge), 0.3 s held (14.77-15.07). Carry -> 6: the pocket hand comes out with the gun in 6; the Guard at the door.
WHERE: S1 NOON. Phase A 12.51-13.40: Teller standing at her station (-3.30, 0, 6.85) behind the counter, 3/4 (q -0.6) facing the door, head ~377 px. Phase B from 13.75: Wig at (-0.50, 0, 0.60) just inside the open door, front 3/4 (q 0.4), head ~317 px; Guard at (-0.65, 0, 0.10) in the door's right edge, profile, head ~300 px at frame right (head x ~850-950).
LOOKS: Teller 12.51-12.95 `work` smile at the talker (off frame by the lens, he just nodded); 13.00 her eyes go past him to the door (`notice`, brow +0.3) because the door moves again. Wig looks straight into the hall, at nobody. Guard looks out at the street, bored (lid 0.4): he has not looked yet.
ACTING: A: Teller nods back 12.55-12.85, smile fades from 13.10, eyes widen 13.20. Pan along her eye line 13.40-13.75. B: the Wig's last two flat-footed steps land 13.75 and 14.30, stops; right hand inside the apron pocket the whole time (`pocket`), shoulders level, wig crooked; 14.60 head turns 8 deg to frame left (scanning); Guard shifts weight 14.00.
PROPS: Wig: latex gloves, pocket bulge with a hard straight edge (the gun). Teller: a pen in her right hand.
CAMERA: A: C (-2.40, 1.55, 4.30), T (-3.30, 1.80, 7.00), f3 3800 -> 3900 (sheet `5b` C / T; f3 3000 -> 3800 for the Teller's 380 px). Pan 13.40-13.75 ease in-out with 3 smear frames (MISSING 12): C -> (-1.80, 1.55, 3.20), T -> (-0.50, 1.50, 0.60), f3 -> 3600. B: push f3 3600 -> 3800 13.75-15.07.
LIGHT/LOOK: NOON, door 1, white-hot street behind the Wig (he is darker than the street, fringe shadow e.brim 0.7 with eyes inside it); counter slab <= 15 % of the frame in A.
SOUND: door and street noise again at 13.70; tick.
REF: DESIGN-PEOPLE section 8 row 5b; FABLE-CHECK items 6 (wig), 12 (5b framing), open point c.
NOT: the Wig is never funny: no bounce, no wave, no grin, no gift-bow apron knot, no helmet wig; no gun in sight yet; no Talker in phase B (he has walked past; DESIGN-PEOPLE's shoulder edge is dropped).
CHECK: still 12.8: Teller head 360-400 px, eyes y >= 780; still 14.6: Wig head >= 290 px; stranger's word for 14.6 at 360 px: "creepy".
```
```
SHOT 6  15.07-18.40 s  (L07 "Then, the guns came out." 15.07-16.93; guns 16.03, came out 16.30-16.93 | L08 WIG "Everybody on the floor!" 17.23-18.10)
STORY: The man in the wig jams a pistol under the guard's chin, takes the guard's gun and shouts at everyone to get down.
BEFORE NEXT BEAT: the shout with the Wig's head pushed forward at the room, gun still under the Guard's jaw; 0.3 s after "floor" (18.10-18.40). Carry -> 7: the shout drops the Teller at the cut.
WHERE: S1 NOON, glass + white street behind. Guard at (-2.55, 0, 1.95), 3/4 (q -0.5), head ~300 -> 330 px; Wig in profile at (-2.85, 0, 2.20) on the Guard's right, heads 1.4 head widths apart, the Wig's right arm on the camera side of both bodies.
LOOKS: Guard 15.07-15.70 out at the street; 15.70 turns his head (0.3 s) toward the Wig (footsteps right beside him); from 16.05 eyes down to the gun (`gun under chin`). Wig: eyes on the Guard's hands until 17.20, then on the room (toward the lens side) for the shout.
ACTING: 15.07 Guard breathes, bored; head turn 15.70-16.00; the Wig's arm rises 15.80-16.05 (0.25 s, his one fast move) and the muzzle sits in the soft skin under the jaw at 16.05 (on "guns"), 6 px dent + contact shadow; held beat 16.05-16.55 (Guard trembles 2 px at 8 Hz, open hands rise to chest height 16.10-16.40); 16.55-17.25 the Wig's LEFT hand lifts the Guard's revolver out of the holster, slow (0.7 s), and drops it in the apron pocket 17.25; 17.23 `shout`: head forward 20 px, mouth open on "Every-", closes 18.10; Guard chin up 14 deg, mouth open 0.12 hw.
PROPS: Wig right `gun` (toy 0, side-on, 0.63 head heights, ~220 px against the pale glass); Guard's revolver + holster (MISSING 8); Guard's hands empty, open.
CAMERA: C (-3.60, 1.40, 3.40) -> (-3.45, 1.40, 3.20), T (-2.00, 1.50, 1.40), f3 2000 -> 2150 push 15.07-18.40 (sheet `6` C / T; f3 1100 -> 2000 for the Guard's 330 px). Camera shake 4 px at 6 Hz 17.23-17.60 (the peak: body + line + shake).
LIGHT/LOOK: NOON; blinds sway; both men backlit by the glass, faces in their own NOON light (no rims).
SOUND: hit at 16.05; silence 16.05-17.23; the shout 17.23; screams from 18.10.
REF: FABLE-CHECK item 6 (shot 6 staging); DESIGN-PEOPLE section 8 row 6, section 9 (revolver).
NOT: no cheek-to-cheek "whisper" staging; no phone-size pistol; no shot fired; no shout upward; no finger on the trigger.
CHECK: still 16.3: pistol >= 220 px under the jaw with the dent; black-fill = "a man holding a gun to a guard's throat"; armcheck clean on both arms.
```
```
SHOT 7  18.40-21.27 s  (L09 "Customers. Tellers. A pregnant woman." 18.40-20.97; Customers 18.40, Tellers 19.29, pregnant 20.37, woman 20.64)
STORY: The Teller drops behind the counter, cheek on the marble; under it she sees customers going down and a pregnant woman on the floor.
BEFORE NEXT BEAT: the Teller's and the client's eyes meet 20.40-20.80, the client's hand circling on her belly; 0.4 s. Carry -> 8: from the floor to the glass: the same minute.
WHERE: S1 NOON shoe level. Teller `prone` at (-3.35, 0, 6.85) on the staff side, cheek on the marble, face to the camera, head ~505 px; beyond the counter's 0.14 m shadow gap: the pregnant client `sideLie` at (-2.70, 0, 5.30), head ~110 px; three pairs of customer shoes (H1, H3, H5 legs only) at (-3.8, 0, 4.6), (-2.2, 0, 4.2), (-1.4, 0, 4.9).
LOOKS: Teller 18.70 eyes sideways to the shoes (they move), 19.80 to the client (her small cry), 20.40-20.80 eyes meet; client looks at the Teller from 20.40.
ACTING: Teller drops into frame 18.40-18.65 (hair tail 0.12 s late, one strand comes loose), lands 18.65, fast breath (2x HOSTAGE rate) to 21.27; two pairs of shoes go down to knees 18.75-19.10 (on "Customers"), the third pair turns and kneels 19.30; client's upper hand circles on the belly 19.90-21.20 (period 1.2 s).
PROPS: the Teller's pen caught under her flat right hand.
CAMERA: C (-3.40, 0.10, 7.30) -> (-3.30, 0.10, 7.15), T (-3.00, 0.08, 4.00), f3 900 -> 960, ease-out from 18.65 (sheet `7`).
LIGHT/LOOK: NOON; marble per Fable item 12 (joints 6 px in the two nearest rows, green border band in view), the counter's shadow gap across the middle; Teller "noon", floor-fear face.
SOUND: heartbeat-like pizzicato from 18.40; her body lands 18.65.
REF: DESIGN-PEOPLE section 8 row 7; FABLE-CHECK items 7, 12.
NOT: no plank body, no nose-down face, no upright head on the floor; no flat cream lower half; no Teller head under 450 px.
CHECK: 12 fps strip 18.4-19.0: the fall in 7-8 frames, no pop; still 20.6: both faces and the belly hand readable.
```
```
SHOT 8  21.27-23.07 s  (picture only, 1.8 s)
STORY: Police cars pull up outside: one, then three, then ten; red and blue flood the hall.
BEFORE NEXT BEAT: ten cars at 22.67, light at full, 0.4 s. Carry -> 9: the same police light (one clock) lands on the talker's cheek in 9.
WHERE: S1 HOOK at story noon; the glass front fills the width (transom ~y 720, foot ~y 1160). H3 head (-0.10, 0, 2.10) ~210 px at the bottom-left edge, H5 head (-0.70, 0, 2.25): their backs are low dark shapes along the bottom edge, never above y 1700.
LOOKS: H3 lifts his head toward the glass at 21.80 (the first car); H5 looks at H3.
ACTING: cars S.carsAt(t - 21.27): 1 at 21.27, 3 at 21.87, 10 at 22.67, each driving in (MISSING 11), glare growing with S.glareAt; H3 head up 21.80-22.10; H5's flat hand onto H3's head 22.30-22.55, pushes it down 22.55-22.80; both breathe fast.
PROPS: none.
CAMERA: C (-0.50, 1.20, 3.20) -> (-0.50, 1.20, 3.05), T (0, 1.50, 0), f3 850 -> 880, ease (sheet `8`).
LIGHT/LOOK: S.hall HOOK, glassMix 0.40, gamt 0.35, spill, spillK 0.8, glassK 0, glares 1 (sheet `8`). Saturated red + blue: 3 % at 0.3 s, 8 % at 0.9 s, 14 % at 1.8 s; cap 20 %; mean-luminance step <= 8 % per frame.
SOUND: sirens stacking 21.30, 21.87, 22.67; tyre screech 21.50.
REF: DESIGN-SETS section 7 row 8; FABLE-CHECK item 3; DESIGN-PEOPLE row 8 (H5 replaces H1: H1 lies behind this camera).
NOT: no full-frame flash; no car popping in; no lettering on cars.
CHECK: `heist-rio-sets-sheet.mjs --strip`-style numbers on the draft window 21.27-23.07 (mean step, red cover); 12 fps strip.
```
```
SHOT 9  23.07-25.25 s  (L11 "And the man in the suit... smiled." 23.07-24.95; suit 23.91, smiled 24.24-24.95)
STORY: The man in the suit stands at the window in the police light, straightens his tie and smiles.
BEFORE NEXT BEAT: the smile full (sm 0.9) at 24.95, held 0.3 s while the light keeps swapping. Carry -> 10: "behind him": cut from his calm face to the back room; the pistol still hangs at his side.
WHERE: S1 HOOK; talker at (1.50, 0, 0.55) facing the glass, head turned 3/4 toward the camera (q -0.6), chest up, head ~473 px.
LOOKS: out through the glass at the cars (they are the threat he ignores) until 24.20; then his eyes drop to nothing and the smile comes.
ACTING: 23.07 head turns 4 deg following a car outside (onset); 23.30-23.90 two fingers of the left hand straighten the tie knot; 24.00 the hand lowers; 24.24-24.94 `window smile` (sm 0 -> 0.9 from the far corner, lid 0.3 -> 0.45, chin up 4 deg); blink 23.60; breath 4 px.
PROPS: right `gun` (toy 0) hanging plumb at his side, half out of frame.
CAMERA: C (2.15, 1.60, 1.25) -> (2.10, 1.60, 1.18), T (1.40, 1.60, 0.20), f3 1600 -> 1720, slow push (sheet `9` T; C moved in for head 480 px).
LIGHT/LOOK: S.hall HOOK, glassMix 0.40, gamt 0.35, cars 6, spill (sheet `9`); red/blue rim on the near cheek and the slide top swapping every 0.42 s (HR.lit "hook", w 9); e.half -0.6 (the window is his key).
SOUND: music drops to one tick at 24.24.
REF: DESIGN-PEOPLE section 8 row 9, FACES talker "window smile"; FABLE-CHECK items 4, 5.
NOT: no red face wash; no teeth grin; the gun never points; no mask-edged half shadow.
CHECK: still 24.9: shadow edge follows the nose; eyes y >= 780; black-fill reads "a man smiling at a window".
```
```
SHOT 10  25.25-28.74 s  (L12 "Because behind him, the others were already in the vault." 25.25-28.44; behind him 25.69-26.31, others 26.80, vault 28.24)
STORY: In the back room the round vault door swings open and a man in a cap leads two shadowy robbers in with empty bags, past a tall cupboard.
BEFORE NEXT BEAT: the Planner's two fingers touch the cupboard's edge at 27.45-27.65 and he walks on; both silhouettes inside; 0.3 s. Carry -> 20, 30, 32A: the SAME cupboard, closed, key + tassel in its lock.
WHERE: S3 vault room NOON (tubes on); round door x 480-1050; cupboard at frame left (y 630-1460). Planner walks from (1.60, 0, 0.30) to (1.30, 0, 1.75) toward the camera, 3/4 (q 0.6), head ~86 -> ~170 px; SIL1 enters at 26.70, SIL2 at 27.20 (profile, from the corridor z < 0), bags hanging flat.
LOOKS: Planner ahead into the room at the boxes (behind the camera), never at the cupboard; silhouettes: no faces.
ACTING: round door swings 0 -> 100 deg 25.25-26.85 (ease), the round light patch lands on the terrazzo; the Planner appears in the bright opening 26.20; steps land 26.30, 26.90, 27.50, 28.10; the touch 27.45-27.65 in passing; SIL1 and SIL2 walk in, bags swinging.
PROPS: Planner: work gloves with stained tips, the crowbar low in his LEFT hand (arm override of pose `work`); SIL1, SIL2: navy duffels, `empty` state, in hand.
CAMERA: C (1.00, 1.52, 2.65) -> (1.05, 1.50, 2.45), T (2.10, 1.20, 0), f3 850 -> 900, push 25.25-28.74 (sheet `10`).
LIGHT/LOOK: S.vault NOON, door ez; corridor #f4f0e4; terrazzo, inked corners, mean 48-55 %; people "noon"; silhouettes with one highlight tone + rim.
SOUND: heavy hinge 25.30-26.85; the drill starts 28.30.
REF: DESIGN-PEOPLE section 8 row 10; FABLE-CHECK item 11; DESIGN-SETS S3.
NOT: no white void; cupboard not floating (plinth + 0.5 m contact shadow); no hole visible (cupboard 0); no note on the cork board.
CHECK: 12 fps strip: door swing smooth; the touch readable; Planner feet planted.
```
```
SHOT 11  28.74-30.69 s  (L13 "Snipers took the rooftops." 28.74-30.39; Snipers 28.74-29.55, rooftops 29.90)
STORY: A sniper's crosshair slides across the bank window and finds the talker's head.
BEFORE NEXT BEAT: crosshair on his temple at 29.94; he turns his head toward the rooftop 30.00-30.50 and holds 0.2 s. Carry -> 12A: he is not on the phone yet (the call comes in 12A).
WHERE: scope close-up; inside the ring the bank's office pane; the talker in profile behind the glass, head ~200 px, drawn through the scope's inner layer (MISSING 9).
LOOKS: talker looks out at street level (casual); 30.00 turns his head up toward the rooftop and the lens, as if he knew.
ACTING: 28.74-29.94 the view pans so the crosshair slides from the door to his temple, ease in-out (1.2 s), on top of the breath sway +-12 px at 0.25 Hz + 2 px tremble; talker breathes, blinks 29.30, head turn 30.00-30.50, holds; left hand on his hip, the gun hand below the pane's frame.
PROPS: none.
CAMERA: S.scope(t - 28.74, { mode: "NOON" }) + the view pan; whole frame scale 1.00 -> 1.04 about (540, 980).
LIGHT/LOOK: scope NOON; outside the ring the rooftop blurred at 35 % (never black); talker "noon".
SOUND: scope click 28.80; a breath 29.20.
REF: DESIGN-SETS section 4 (scope); DESIGN-PEOPLE section 8 row 11 (departure: no phone, the call comes in 12A).
NOT: no numbers, ticks or dots in the scope; no phone in his hand; no full black outside the ring.
CHECK: still 30.5: a man in the crosshair reads at 360 px.
```
```
SHOT 12A  30.69-32.90 s  (L14 "The negotiator called." 30.69-31.71; negotiator 30.93, called 31.45 | L15 TALKER "Relax." 32.01-32.41)
STORY: The bank phone rings; the man sits on the desk, crosses his legs and picks up, perfectly calm.
BEFORE NEXT BEAT: the handset at his ear and "Relax." said with the near mouth corner up, 32.41-32.90. Carry -> 12B: his voice continues over the negotiator; the cord sways on.
WHERE: S1 NOON office corner; talker `sitDesk` (MISSING 1) on the desk's front edge at (4.20, 0.76, 2.95), 3/4 (q 0.6), head ~295 px; the cream desk phone at (4.0, 0.76, 2.4).
LOOKS: 30.69-31.40 at the ringing phone, unhurried (the ring); from 31.85 eyes up and away at the ceiling (`phone` face) while he talks.
ACTING: rings at 30.75 and 31.25 (0.5 s bursts: handset rattle 2 px at 12 Hz, red lamp blinks); he lets it ring twice; 30.90-31.40 crosses the right ankle over the left knee; 31.45-31.85 the left hand lifts the handset to his ear (cord swings); "Relax." 32.01-32.41 mouth shapes; 32.40-32.80 winds the cord once round a finger; the right hand stays flat on the pistol on the desk.
PROPS: desk phone ringing until 31.45, then the handset in his `phone` hand (handset col #d8cfb4, cord) and the cradle empty (MISSING 15); pistol flat under the right palm, barrel away from him.
CAMERA: C (3.20, 1.35, 3.90) -> (3.10, 1.35, 3.75), T (4.20, 1.15, 2.60), f3 1550 -> 1650, drift (sheet `12A` direction, moved in for head 300 px).
LIGHT/LOOK: NOON; blinds behind sway; people "noon", e.half 0.8.
SOUND: ring 30.75, 31.25; pickup clack 31.85; calm bandoneón from 31.90.
REF: DESIGN-PEOPLE section 5 `sitDesk`, section 8 row 12; FACES talker "phone".
NOT: no gun in the phone hand; no hurry; never the handset twice (cradle + hand).
CHECK: still 32.3: one handset; the sit reads (hips on the edge, ankle over knee, sole toward camera).
```
```
SHOT 12B  32.90-33.95 s  (L15 TALKER "We're in no hurry." 32.90-33.65; no 33.25, hurry 33.40)
STORY: Outside, the negotiator hears the calm voice and cannot make sense of it.
BEFORE NEXT BEAT: his brow knits on "hurry" (33.40), held 0.4 s. Carry -> 13: the talker's line ends; 13 shows him performing on the phone.
WHERE: S2 NOON_OUT behind P2's car; negotiator at (-5.90, 0, -9.90), 3/4 (q -0.6), chest up, head ~340-400 px; the bank soft in the gap between cars.
LOOKS: at the bank (past the camera's right), where the voice comes from; 33.40 eyes drop, listening hard.
ACTING: 32.90 the olive handset pressed to his left ear, the right palm comes up over the other ear 32.90-33.10; nods at nobody 33.30; `it makes no sense` from 33.40 (brow -0.3 -> +0.4); breath.
PROPS: field phone handset (`phone` hand, handset col #5b6248) with its cable to the folding table.
CAMERA: C (-6.60, 1.45, -10.90) -> (-6.55, 1.45, -10.80), T (-5.90, 1.60, -9.90), f3 1600 -> 1680 (sheet `12B` direction, moved in for head 340 px).
LIGHT/LOOK: NOON_OUT, leaf dapple, blossoms falling; people "noon".
SOUND: the talker's voice continues (L15).
REF: DESIGN-PEOPLE section 8 row 12 B; FACES negotiator.
NOT: no mouth movement on the negotiator; no second handset.
CHECK: still 33.6: head >= 330 px, eyes y >= 780.
```
```
SHOT 13  33.95-37.73 s  (L16 "He'd taken acting classes." 33.95-35.32; acting 34.49, classes 34.85 | "He kept them talking for hours." 36.14-37.43; talking 36.63, hours 37.13)
STORY: The talker performs on the phone like an actor on a stage while the hostages watch from the floor.
BEFORE NEXT BEAT: a small bow of the head on "hours" 37.13-37.43, 0.3 s. Carry -> 14: from his open hand to the vault "in the back".
WHERE: S1 NOON; talker standing at (0.70, 0, 2.90), 3/4 (q 0.5), the bank phone on its long cord; head ~180 px (framing 1) -> ~120 px full figure (framing 2). Hostages from the floor plan: H3 and H5 in the lower foreground in framing 2, H1 and H4 behind him, heads toward him.
LOOKS: talker to the room over the camera's shoulder like an audience; the hostages' eyes follow his hand 34.5-35.6 and 36.2-37.4; H4 eyes shut (praying).
ACTING: steps 34.00 and 34.60; 34.49-35.30 the right arm opens wide to the room palm up (`stage`), the wrist turns at 35.00 as if presenting; 35.60 lowers; 36.14 the handset to the other ear, weight onto the other leg; 37.13 the bow; his mouth talks (open shapes) throughout (silent under the narration).
PROPS: left `phone` (cream bank handset, coiled cord to the desk off frame right); pistol tucked in the waistband, grip showing.
CAMERA: framing 1 33.95-35.90: C (-0.90, 1.45, 0.50), T (0.50, 1.20, 3.60), f3 1900 -> 1950. Framing 2 35.90-37.73 crane back and up, ease in-out: C -> (-1.00, 1.75, 0.20), T -> (0.40, 0.90, 3.60), f3 -> 1500 (the hostages enter the lower third). The sheet's over-the-counter wide (f3 800) is dropped: the talker was 32 px.
LIGHT/LOOK: NOON, fans turning; clock 2:40 where it shows; people "noon", `stage` face.
SOUND: none new; tick.
REF: DESIGN-PEOPLE section 8 row 13, section 10 (shot 13 risk).
NOT: no hold-up clown: one arm only, wrist-led, gun in the waistband, head bows; no two-arm waving.
CHECK: still 34.9: black-fill "a man presenting"; still 37.4: three hostage faces readable, eyes y >= 780.
```
```
SHOT 14  37.73-40.93 s  (L17 "In the back, box after box was cracked open." 37.73-40.63; box 38.49, box 39.36, cracked 39.94, open 40.28)
STORY: In the vault the robbers crack safe deposit box after box and pour the loot into a bag.
BEFORE NEXT BEAT: the third drawer pouring 40.30-40.70 (on "open"), the crowbar already at the next seam 40.80. Carry -> 15: the drilling's tremble reaches the picture on the hall wall in 15.
WHERE: S3 back wall boxes (VAULT_WORK); the Planner's gloved hands + forearms from the bottom right (MISSING 5, two arms), crowbar in the right; SIL2's arm holding the bag open from frame left (MISSING 5).
LOOKS: none.
ACTING: box 1 (back i 5, j 6): crowbar tip into the seam 38.29, one lever 0.2 s, pop 38.49 (on "box"); the left glove pulls the drawer 38.55-38.85 and tips it into the bag 38.85-39.20 (cash bricks, a gold watch, jewels); box 2 (i 4) pop 39.36; pour 39.70-40.00; box 3 (i 3, drawer) pop 39.94; drawer out 40.10; pour 40.30-40.70; dust trickles from the left wall throughout.
PROPS: S.crowbar (red, bare steel ends); duffel open and filling; drawers; cash bricks, gold watch (>= 70 px), jewels, pearl string; hammer drill in the mess.
CAMERA: C (0.20, 1.30, 3.90) -> (0.20, 1.27, 4.10), T (0.20, 1.10, 5.00), f3 1000 -> 1060 (sheet `14`); a 2 px shake on each pop.
LIGHT/LOOK: S.vault VAULT_WORK with the sheet `14` options (lift 0, gamt 0.7, holes, tubes 0.4, mess, messNear, dust) and pops at 38.49 / 39.36 / 39.94; lamp pool 1.6 m, lit : shadow 2 : 1; hands "kitchen". No note on the cork board (MISSING 14).
SOUND: the drill under it all; a metal pop on 38.49, 39.36, 39.94.
REF: DESIGN-PEOPLE section 8 row 14; FABLE-CHECK item 11 (shot 14).
NOT: no faces; no gloves off their sleeves; no note yet; the bottom 17 % not bare.
CHECK: 12 fps strip: each pop within 2 frames of its word; armcheck CUFF_GAP 0; glove tips ~180 px.
```
```
SHOT 15  40.93-42.33 s  (picture only, 1.4 s)
STORY: On the floor the Teller holds her breath under the Wig's hanging gun while the drilling shakes the picture on the wall.
BEFORE NEXT BEAT: the gun swings 30 px nearer at 41.83 and back by 42.20. Carry -> 16: the tremble ends at the cut; 16 is outside in the sun.
WHERE: S1 NOON staff side; Teller `prone` at (-3.40, 0, 7.45) (floor plan), 3/4 from the front, head ~450-500 px in the lower left third; the river picture on the back wall (-3.6, 1.75, 9.97) ~245 px; the Wig = only his hanging right arm, apron edge and pistol entering from the top edge (MISSING 5, root at the top edge), muzzle down 110 px above her hair.
LOOKS: Teller `hold breath`: eyes roll up to the gun 41.10-41.40 (its shadow moves on her hair), back down 41.60.
ACTING: picture trembles +-1.2 deg at 9 Hz the whole shot, dust sifts from its top; a sweat drop runs 41.00-42.00; the pen rolls 15 px at 41.30; the Teller shakes (2 px); the gun perfectly still until 41.83, then the Wig's weight shift swings it 30 px nearer, back by 42.20.
PROPS: Wig `gun` (toy 0, latex glove, 2 wrist creases); the Teller's hands flat beside her face; her pen.
CAMERA: C (-3.30, 0.32, 6.85) -> (-3.30, 0.31, 6.95), T (-3.60, 1.35, 9.97), f3 950 -> 1010 (sheet `15` set view; C moved behind her so her face and the picture share the frame).
LIGHT/LOOK: S.hall NOON with pic 1.2, dust 1, noTellerChair (sheet `15`); people "noon".
SOUND: the drill through the wall, faint; the frame rattles.
REF: DESIGN-PEOPLE section 8 row 15; FABLE-CHECK item 12 (picture).
NOT: no muzzle toward the lens; no finger on the trigger; no nose-down face.
CHECK: still 41.9: gun, her face and the picture all readable; eyes y >= 780.
```
```
SHOT 16  42.33-44.25 s  (L18 "At two, they let the guard go." 42.33-43.95; two 42.47, let 43.20, guard 43.48, go 43.70)
STORY: At two o'clock the robbers release the guard; he stumbles out blinking and police pull him behind a car.
BEFORE NEXT BEAT: P3 pulls him down behind the car 43.60-43.95; 0.3 s. Carry -> 17: same street, same sun; the bank door ajar.
WHERE: S2 NOON_OUT; P3's car hood in the near right; the bank door ajar (door 0.1) behind. Guard stumbles from (0.80, 0, -2.60) to (1.70, 0, -4.30), front 3/4, head ~95 -> ~150 px (Fable target 230: see CAMERA); P3 crouched behind his open car door at (2.40, 0, -5.40), profile, head ~240 px.
LOOKS: Guard blind in the light, squinting at nothing; 43.60 at P3 when grabbed. P3 on the Guard.
ACTING: 42.33 the Guard already two steps out of the door, hands up at shoulder height; uneven steps land 42.50, 42.95, 43.40; the empty holster flap swings; P3 reaches from cover 43.45, grips his upper arm 43.60, pulls him down behind the car 43.60-43.95 (0.35 s); P3 mouth open (urgent).
PROPS: Guard's empty holster with the flap open (MISSING 8); P3's car door 2 cm thick.
CAMERA: C (2.50, 1.20, -7.50) -> (2.45, 1.20, -7.35), T (0.80, 1.30, -1.20), f3 1900 -> 2300 push on the Guard (sheet `16` C; T and f3 changed to frame the Guard at his end mark, head ~200 px at 43.6).
LIGHT/LOOK: NOON_OUT, high sun from screen left, hard short shadows, dapple; people "noon".
SOUND: door, shouting outside 42.40; the grab 43.60.
REF: DESIGN-PEOPLE section 8 row 16; FACES guard "out".
NOT: no smile on the Guard; no glasses floating off the face; no police car text.
CHECK: still 43.6: grip on the sleeve reads; heads >= 200 px.
```
```
SHOT 17  44.25-45.68 s  (L19 "Then the pregnant woman." 44.25-45.38; pregnant 44.82, woman 45.05)
STORY: The pregnant woman walks out slowly and an officer wraps her in a blanket.
BEFORE NEXT BEAT: the blanket round her shoulders, P2's hand on her back, 45.45-45.68. Carry -> 18: the street; the negotiator watches every door.
WHERE: S2 NOON_OUT; pregnant client walking from (-0.30, 0, -1.20) to (-0.60, 0, -2.20), 3/4 (q 0.5), head ~125 -> 170 px (rises to ~250 with the push); P2 at (-1.10, 0, -2.50), 3/4 facing her, head ~205 px.
LOOKS: client on her feet / the kerb (careful); P2 on her face, gentle (brow +0.3).
ACTING: slow careful steps land 44.40 and 45.30 (0.9 s each), one hand under the belly, one on top; P2 steps out 44.60, shakes the grey blanket open 44.70-45.00, wraps it round her shoulders 45.00-45.45, keeps a hand on her back.
PROPS: blanket #9aa0a8 (MISSING 6), P2 both hands on its top edge, thumbs in front.
CAMERA: C (-1.90, 1.45, -4.60) -> (-1.85, 1.45, -4.45), T (-0.40, 1.30, -1.40), f3 1900 -> 2200 push (sheet `17` replaced: its client was 67 px).
LIGHT/LOOK: NOON_OUT, leaf dapple on her; people "noon".
SOUND: a relief chord cut short at 45.38.
REF: DESIGN-PEOPLE section 8 row 17.
NOT: no running; no blanket clipping through her arms.
CHECK: still 45.5: blanket on both shoulders, hands on its edge.
```
```
SHOT 18  45.68-49.40 s  (L20 "Every door was covered." 45.68-46.88; door 46.06, covered 46.58 | "So how did they plan to get out?" 47.54-49.10; get out 48.79-49.10)
STORY: The negotiator lowers his phone: every door has police in front of it, so how will the robbers get out?
BEFORE NEXT BEAT: his face 3/4 to camera with `it makes no sense`, rubbing his neck, on "get out?" 48.79-49.40. Carry -> 19A: inside, the talker relaxed on the same phone line.
WHERE: S2 NOON_OUT, the whole bank front; negotiator in the foreground at (-6.50, 0, -11.90), 3/4 back (q 0.7) turning to 3/4 front, head ~360-420 px; officers (P rigs, ~60 px heads) standing guard at the main door (0, -1.0) and (0.8, -1.1), the side door (7.4, -1.0) and the ATM corner (-5.2, -1.0).
LOOKS: 46.10-46.90 he looks along the bank front door by door (on "Every door was covered"); 47.54 turns toward the camera side; 47.80 eyes to nowhere, thinking.
ACTING: the handset sinks from his ear 45.70-46.20; head pans left -> right along the front 46.10-46.90; turns 47.54-48.04; `it makes no sense` from 47.80; the right hand rubs the back of his neck 48.20-48.90; officers shift weight (seeded, one every 0.8 s).
PROPS: field phone handset sinking in the left hand.
CAMERA: framing 1 45.68-47.40: C (-6.80, 1.80, -12.50) -> (-6.60, 1.80, -12.50), T (0, 2.0, 0), f3 900 (sheet `18`). Framing 2 47.40-49.40: T -> (-6.50, 1.55, -11.90), f3 900 -> 1100, ease in-out 0.6 s, then drift f3 -> 1150.
LIGHT/LOOK: NOON_OUT; people "noon".
SOUND: low string swell from 47.54.
REF: DESIGN-PEOPLE section 8 row 18; FABLE-CHECK item 9 (cars).
NOT: no officer frozen as a pin (weight shifts); no lettering anywhere.
CHECK: still 46.5: every door has an officer; still 49.0: face readable, eyes y >= 780.
```
```
SHOT 19A  49.40-50.97 s  (L21 "At four thirty," 49.40-50.36)
STORY: Four thirty: the talker, still on the phone, is bored.
BEFORE NEXT BEAT: the slow exhale that puffs his cheeks at 50.50; 0.3 s. Carry -> 19B: his free brown glove is the glove that comes out of the door in 19B.
WHERE: as 12A: talker `sitDesk` (MISSING 1) at (4.20, 0.76, 2.95), phone at the ear, head ~320 px; the clock reads 4:30 in a glass reflection.
LOOKS: at his own free gloved hand (`bored`).
ACTING: 49.60-50.40 studies the glove of his free right hand and turns it over; 50.50 slow exhale (cheeks +4 % once); the cord sways.
PROPS: left `phone` handset; pistol on the desk beside him.
CAMERA: C (3.20, 1.35, 3.90) -> (3.15, 1.35, 3.80), T (4.20, 1.15, 2.60), f3 1750 -> 1820 (sheet `19A` = 12A at a longer lens).
LIGHT/LOOK: NOON, clock 4:30 (16, 30); people "noon".
SOUND: tick.
REF: DESIGN-PEOPLE section 8 row 19 A; FACES talker "bored".
NOT: no handset on the cradle; no smile.
CHECK: still 50.5: glove + face readable.
```
```
SHOT 19B  50.97-52.05 s  (L21 "They asked for food." 50.97-51.75; food 51.51)
STORY: An officer leaves two bags of food at the door and a gloved hand pulls them inside.
BEFORE NEXT BEAT: the glove pulls the bags in 51.85-52.00 and the door shuts at 52.00. Carry -> 20: the bags vanish inside; cut to the vault.
WHERE: S2 NOON_OUT at the bank door from outside, low; P1 = legs and arms only (chest down) at (0.40, 0, -0.90); the bags at the door's foot (0.10, 0, -0.30); the door opens a hand's width (door 0 -> 0.15).
LOOKS: none above P1's chest; the glove has no face.
ACTING: 50.97-51.25 P1 sets the two bags down; backs off two steps 51.30, 51.60, hands open and away from his holster; the door opens 51.40-51.60; the brown glove comes out low 51.60 (MISSING 5, root in the door gap), hooks both bags by the handles 51.70-51.85, pulls them in 51.85-52.00; the door shuts 52.00.
PROPS: food bags (S.foodBagsD: two brown paper bags, rolled tops, a sandwich stack, a 1.5 l bottle, no labels).
CAMERA: C (1.60, 0.70, -2.20) -> (1.50, 0.68, -2.05), T (0, 0.60, 0), f3 900 -> 960 (sheet `19B`).
LIGHT/LOOK: NOON_OUT, door 0.15; people "noon".
SOUND: paper bags 51.00; one bandoneón joke note 51.75.
REF: DESIGN-PEOPLE section 8 row 19 B.
NOT: no logos on the bags; no face in the gap.
CHECK: 15 fps strip of the grab: the glove closes on the handles before they move.
```
```
SHOT 20  52.05-53.65 s  (picture only, 1.6 s)
STORY: In the vault the man in the cap opens the tall cupboard and drops a full bag into a black hole; a splash echoes far below.
BEFORE NEXT BEAT: his single nod at the splash 53.55-53.65. Carry -> 30: the cupboard door stays as he leaves it, ajar (cupboard 0.3), and 30 starts from that.
WHERE: S3 NOON; Planner 3/4 back (q 0.6) at the cupboard, at (1.95, 0, 1.35), full figure, head ~177 px, head y >= 700; the hole >= 200 px, near-black.
LOOKS: down into the hole (the bag), then listening (`listen`).
ACTING: 52.10-52.70 opens the cupboard door with the left hand (cupboard 0 -> 1, ease); 52.70-53.00 swings the full bag off his shoulder; holds it over the black 53.00-53.20; lets go 53.20 (the bag drops out of frame in 3 frames); leans on the frame, `listen`, 53.30; nods once 53.55.
PROPS: full navy duffel; the cupboard's brass key + tassel; the rope ladder's top 3 rungs going into the hole.
CAMERA: C (1.20, 1.20, 2.40) -> (1.25, 1.18, 2.25), T (2.60, 0.85, 0.85), f3 1000 -> 1060 (sheet `20` C; T y 1.0 -> 0.85 to keep his head y >= 700).
LIGHT/LOOK: S.vault NOON, cupboard ez; people "noon", brim shadow.
SOUND: the splash + echo at 53.55.
REF: DESIGN-PEOPLE section 8 row 20; FABLE-CHECK item 11 (hole).
NOT: nothing drawn below floor level; no bag falling slowly.
CHECK: still 53.2: hole >= 200 px and near-black, the bag over it.
```
```
SHOT 21  53.65-56.09 s  (L22 "Then, the footsteps went away." 53.65-55.79; footsteps 54.82, went away 55.09-55.79)
STORY: From the floor, the Wig's shoes walk away to the back and the door to the vault room clicks shut.
BEFORE NEXT BEAT: the door shut and the latch click at 56.00. Carry -> 22: silence; the hall in late light.
WHERE: S1 NOON floor camera; H2 head (2.30, 0, 5.75) in the near left foreground (large, soft edge), H6 head (3.90, 0, 6.90) ~200 px at frame right; the Wig's thick-soled shoes and apron hem walking from (3.00, 0, 6.30) through the open area past the counter end to the vault-room door (4.20, 0, 9.60), ~335 -> ~100 px.
LOOKS: H6 eyes follow the shoes 54.00-55.40 (brow +0.6); H2 eyes shut.
ACTING: the shoes turn 53.70; four flat slow steps land 53.90, 54.40, 54.90, 55.40; the apron ties swing; 55.50 through the door; the door swings shut 55.49-56.00 and the closer arm folds (closer 0 -> 1); latch 56.00 (MISSING 13: the door leaf itself); H6's shoulders stop shaking 55.60.
PROPS: none.
CAMERA: C (2.20, 0.20, 5.00) -> (2.25, 0.20, 5.15), T (4.20, 0.90, 10.0), f3 1900 -> 1980, push following the shoes (sheet `21`; door ~45 % of the height).
LIGHT/LOOK: NOON, clock 4:48; people "noon".
SOUND: footsteps fading 53.90-55.40; music out by 55.00; latch click 56.00.
REF: DESIGN-PEOPLE section 8 row 21; FABLE-CHECK item 12 (shot 21 camera).
NOT: no wig above the knees (shoes and hem only); no hostage moving except H6's eyes and breath.
CHECK: 12 fps strip: shoes planted per step; door leaf closes (not a pop).
```
```
SHOT 22  56.09-58.29 s  (picture only, 2.2 s: the calm before the storm)
STORY: Nobody moves; the clock ticks toward five; the Teller slowly lifts her head.
BEFORE NEXT BEAT: the Teller's head up, eyes on her watch, 57.90-58.29. Carry -> 23A: the light goes on reddening outside; the empty office.
WHERE: S1 LATE wide from the staff side; Teller `prone` (-3.40, 0, 7.45), 3/4, head ~105 -> 135 px; H1, H3, H4, H5 beyond the counter per the floor plan (35-50 px heads); the clock in frame at ~(290, 730), >= 150 px, 4:52.
LOOKS: Teller (`listen`): 57.00 eyes to the back door (the silence), 57.60 to her watch.
ACTING: 56.09-56.89 nobody moves (breath only); the clock's minute hand ticks once at 57.09; 56.90-57.20 the Teller lifts her head stage 1 (5 cm), 57.40-57.70 stage 2 (to her forearm); 57.60 glances at her watch; 57.80 her right hand drags the blazer down off the chair by the hem; H3 starts to rise 57.50, H1's hand stops him 57.80.
PROPS: her blazer on the swivel chair (blazerDown at 57.80); her wristwatch.
CAMERA: C (-4.60, 1.90, 9.20) -> (-4.55, 1.88, 9.05), T (-1.60, 0.85, 4.20), f3 1150 -> 1350, slow push (sheet `22` replaced: its camera stood over the Teller).
LIGHT/LOOK: S.hall LATE, clock (16, 52) ticking to 53 at 57.09, amber bars across the marble, hall panels off from here on; people "evening".
SOUND: clock tick only.
REF: DESIGN-PEOPLE section 8 row 22; FABLE-CHECK item 15 b (shot 22 full size).
NOT: no music; no one but the Teller, H3 and H1 moves; nothing in y 200-640 except the calm ceiling (the clock below 640).
CHECK: still 57.7: Teller head >= 120 px, eyes readable; clock >= 150 px; mean luminance in range.
```
```
SHOT 23A  58.29-59.84 s  (L23 "Outside, the snipers" 58.29-59.84; Outside 58.29, snipers 59.40)
STORY: Outside in the orange evening the snipers still aim at the bank.
BEFORE NEXT BEAT: one sniper settled again after his shoulder roll, 59.40-59.84. Carry -> 23B: what they aim at: the office.
WHERE: S2 EVENING, behind the snipers on the roof; two snipers `aim` (MISSING 2) at (-4.0, 9.6, -14.4) and (0, 9.6, -14.4), 3/4 from behind, heads ~140 px, orange rim.
LOOKS: through their scopes at the bank.
ACTING: the near sniper shifts an elbow and rolls a stiff shoulder 58.60-59.20, settles; a sweat line down his neck; the other does not move at all (breath only); the clothesline sheets swing.
PROPS: sniper rifles on the parapet.
CAMERA: C (-5.50, 10.30, -14.60) -> (-5.45, 10.28, -14.50), T (0, 2.0, 0), f3 900 -> 960 (sheet `23A`).
LIGHT/LOOK: S.street EVENING, long shadows, orange glass glare; people "evening" rim.
SOUND: far sirens; tick.
REF: DESIGN-PEOPLE section 8 row 23.
NOT: no faces; no rifle off the parapet.
CHECK: strip: the shoulder roll reads.
```
```
SHOT 23B  59.84-60.57 s  (L23 "kept aiming." 59.84-60.27)
STORY: Inside, the empty office: the phone rings and nobody answers.
BEFORE NEXT BEAT: one ring burst (handset rattle + lamp) 59.90-60.40. Carry -> 24: the ringing continues as sound under 24.
WHERE: S1 EVENING office corner, empty desk and chair; the phone ~300 px.
LOOKS: none (nobody).
ACTING: ring burst 59.90-60.40 (rattle 2 px at 12 Hz, red lamp blinks); the black swivel chair still turning 3 deg (someone left it).
PROPS: desk phone on its cradle (handset back; MISSING 15 inverse), pen cup, folders, the desk flag (no text).
CAMERA: C (3.00, 1.10, 3.60) -> (3.05, 1.08, 3.45), T (4.00, 0.85, 2.40), f3 1200 -> 1260 (sheet `23B`).
LIGHT/LOOK: S.hall EVENING, ring 1, orange blind stripes over the desk.
SOUND: phone ringing, unanswered, from 59.90 (continues into 24).
REF: DESIGN-SETS section 7 row 23B.
NOT: no person; no lettering on the phone.
CHECK: still 60.1: phone >= 280 px, the lamp lit.
```
```
SHOT 24  60.57-63.86 s  (L24 "For two hours... at a bank with no robbers in it." 60.57-63.56; two hours 60.94-61.74, no robbers 62.83-63.32)
STORY: The snipers keep aiming at an empty window for two hours: there are no robbers in the bank any more.
BEFORE NEXT BEAT: the empty window in blue dusk, curtain swaying, on "no robbers" 62.83-63.32, then 0.5 s. Carry -> 25: dusk blue; inside, a hostage moves.
WHERE: scope close-up on the empty office pane (nobody inside).
LOOKS: none.
ACTING: the scope's breath sway; blinds sway; the sky reflection turns orange -> blue over 3.0 s; at 62.83 the crosshair drifts once across the empty chair (view pan 40 px, MISSING 9 view) and stops.
PROPS: the empty chair and desk inside the pane.
CAMERA: S.scope(t - 60.57, { mode: "EVENING", dusk: ez((t - 60.57) / 3.0) }); whole frame scale 1.00 -> 1.06 about (540, 980) over the shot.
LIGHT/LOOK: scope EVENING -> DUSK.
SOUND: the phone's ringing from 23B fades 60.6-61.5; a sting on "no robbers" 62.83.
REF: DESIGN-SETS section 4 (scope 24).
NOT: no figure in the window; no numbers in the scope.
CHECK: stills 60.8 and 63.4: orange then blue reflection.
```
```
SHOT 25  63.86-67.55 s  (L25 "Finally, a hostage got word out: no sound for minutes." 63.86-67.25; word out 65.29-65.76, No sound 66.45, minutes 67.05)
STORY: Under her blazer, the Teller whispers into a phone: there has been no sound for minutes.
BEFORE NEXT BEAT: second whisper ends 67.25, eyes to the gap, 0.3 s. Carry -> 26: the windows burst at the next line.
WHERE: S1 DUSK; Teller `prone` at (-3.40, 0, 7.45) under the blazer (a tent over head and shoulders, its edge a dark arch round the frame top), 3/4 (q 0.4), head ~430-500 px, 0.6 m from the camera.
LOOKS: 64.70-65.80 at the phone (whispering); 65.90-66.20 eyes to the gap under the blazer (listening to the room); 66.45 back to the phone.
ACTING: `whisper` 64.70-65.80 (4 mouth shapes), stops; listens 65.90-66.30; whispers again 66.45-67.25; the blazer edge breathes with her (2 px); fast blinks 64.40, 66.30.
PROPS: silver flip phone #b8bec8 open at her ear (left `phone`, flip), the right hand cupped beside the mouth, both ~170 px.
CAMERA: C (-3.30, 0.32, 8.10) -> (-3.30, 0.31, 8.02), T (-3.40, 0.15, 7.40), f3 1200 -> 1260 (sheet `25` replaced: it looked away from her; 0.6 m from her face).
LIGHT/LOOK: S.hall DUSK (blazerDown); the key = the phone screen: an S.pool of #bfe0ff 300 x 260 px at the phone, screen 0.45; people "night"; teal scarf visible.
SOUND: whisper; tick.
REF: DESIGN-PEOPLE section 8 row 25, POSES teller `whisper` (FIX 13: no bar across the eye).
NOT: no bar or hand across her eyes; no warm light on her face (the screen is cold).
CHECK: still 65.2: face lit by the phone, eyes y >= 780; mean 22-40 %.
```
```
SHOT 26  67.55-70.88 s  (L26 "At seven, special forces smashed through the windows." 67.55-70.58; seven 67.66, special forces 68.53-69.43, smashed 69.43, windows 70.34)
STORY: At seven, special forces smash in through the windows; hostages cover their heads.
BEFORE NEXT BEAT: three SF crouched in three sectors, cones crossing, 70.40-70.88. Carry -> 27: the pistol lies on the marble where 27 finds it (at (0.4, 0, 3.4)).
WHERE: S1 DUSK, low toward the glass; hostages H3, H5 (near the glass) and H1, H4 per the floor plan, heads ~60-190 px; SF x 3 land at (-0.90, 0, 1.00), (0.60, 0, 1.10), (1.80, 0, 1.00) and advance crouched to (-1.00, 0, 3.20), (0.50, 0, 3.40), (1.70, 0, 3.10), ~550-640 px tall at the end. The Teller is NOT in this frame (she lies behind the camera, staff side).
LOOKS: SF along their flashlight cones into the hall (sectors left / centre / right); hostages' faces hidden under their arms after 69.53.
ACTING: 67.55-69.40 flashlight cones sweep outside the glass, dark shapes behind the panes (on "special forces" 68.53 they press to the glass); 69.43 the panes burst inward (shards 48, 1.2 m in 0.4 s); SF1 lands in a crouch 69.56, SF2 69.73, SF3 69.90 (knees 70 / 95 / 110 deg, lean 25 / 35 / 15 deg); hostages `cover` (prone arms "head") 69.53, bodies curl 10 % smaller; SF advance 70.0-70.88.
PROPS: SF rifles with mounted flashlights (S.rifleD; each cone starts at its lens); glass shards; the robbers' toy pistols on the marble.
CAMERA: C (0.60, 0.60, 5.50) -> (0.80, 0.60, 5.30), T (0, 1.50, 0), f3 750 -> 800 (sheet `26` C x -1.0 -> +0.6); camera shake 6 px at 8 Hz 69.43-69.80.
LIGHT/LOOK: S.hall DUSK with shards from 69.43, cars 10, spill, two cones (sheet `26`); SF lenses #1e2430 with one 8 px glint, #3a3d4e highlights; people "night".
SOUND: glass + boots + shouting + full orchestra hit at 69.43.
REF: DESIGN-PEOPLE section 8 row 26; FABLE-CHECK item 13 (SF); DESIGN-SETS glassShards.
NOT: no full-frame white flash; no three upright pins in a row; no white goggles; no queue post dead centre.
CHECK: 12 fps strip 69.3-70.0: shards, landings 5 frames apart; flash safety numbers.
```
```
SHOT 27  70.88-73.60 s  (L27 "The robbers' guns lay on the floor. Toys." 70.88-73.30; guns 71.32, floor 71.99-72.22, Toys 72.88-73.30)
STORY: An officer picks a robber's pistol off the floor and squeezes: it clicks hollow and bends. Plastic. Toys.
BEFORE NEXT BEAT: the barrel bent 8 deg with the pale stress mark, his face (brow up) in the top of frame, 73.30-73.60. Carry -> 28: the officers go to the vault.
WHERE: S1 NIGHT, looking down at the marble; the pistol at (0.40, 0, 3.40); P1's bare right hand (MISSING 5, root at the top edge) ~320 px; P1's face enters the top of frame at 72.88, eyes y >= 780.
LOOKS: P1 at the pistol; 72.88 at it, disbelief (brow up, breath out through the nose, not a grin).
ACTING: 71.32 the hand picks it up (lifts too easily: over-travels 20 px); 71.60-72.00 turns it over once (screws to camera); 72.00 aims at the floor; 72.22 `squeeze`: the trigger wobbles 6 deg, nothing; 72.60 second squeeze; 72.88-73.30 pinches the barrel between two lobes and bends it (flex 8 deg, stress mark appears); the flashlight under his arm sways its cone.
PROPS: HR.pistol toy 1 (cheaper grey, plastic sheen, three screws, hollow grip from below); P1's flashlight under the arm (MISSING 7).
CAMERA: C (0.50, 0.90, 4.00) -> (0.50, 0.95, 4.05), looking down 50 deg at T (0.40, 0, 3.40), f3 1100 -> 1180; 72.80-73.20 tilt up: T -> (0.40, 0.55, 3.30) to bring his face in.
LIGHT/LOOK: S.hall NIGHT, lift 0, gamt 0.68, cars 10, spill, cone on the marble (sheet `27`); people "night".
SOUND: hollow click 72.22 and 72.60; plastic creak 73.00.
REF: DESIGN-PEOPLE section 8 row 27, section 9 (toy 1).
NOT: not a real gun look (toy 1 only here); no grin; no face in y 200-640.
CHECK: 15 fps strip 71.2-73.4: grab, turn, squeeze, bend; armcheck.
```
```
SHOT 28  73.60-75.20 s  (picture only, 1.6 s)
STORY: In the vault, 140 boxes hang open in the flashlights, and the paper from the start is pinned on the wall.
BEFORE NEXT BEAT: a beam lands on the note (the brightest patch) at 74.90, 0.3 s. Carry -> 29: the same note, close.
WHERE: S3 NIGHT; SF = two helmet edges and beams at the frame sides (cast sf, back view, cropped by the frame edges).
LOOKS: none.
ACTING: the SF stop in the doorway 73.60; one cone climbs the open boxes 73.70-74.90 and finds the note; a pushed box door still swings on its hinge.
PROPS: 140 open doors (seeded), 5 closed; drawers hanging out; emptied drawers, pouches and the drill on the table and floor; the note >= 120 px.
CAMERA: C (1.40, 1.60, 0.90), T (0.20, 1.20, 5.00), f3 1300 -> 1700 push 73.60-75.20 ease (sheet `28`, Fable item 11).
LIGHT/LOOK: S.vault NIGHT, open 140, mess, two cones (sheet `28`); walls #34446e-#44588a, mean 26-36 %.
SOUND: silence, one bandoneón note at 74.90.
REF: FABLE-CHECK item 11 (shot 28); DESIGN-SETS section 7 row 28.
NOT: no paper-thin doors (2 cm slabs); no grey overcast light.
CHECK: still 75.0: boxes fill ~60 %, the note the brightest patch.
```
```
SHOT 29  75.20-80.52 s  (L29 TALKER reads: "In a rich man's neighbourhood," 75.20-76.59 | "with no guns and no grudges," 76.78-78.45 | "it's only money, not love." 78.73-80.22)
STORY: The poem the robbers left: "it's only money, not love."
BEFORE NEXT BEAT: the light on line 3's last squiggle at 79.91 ("love"), 0.6 s. Carry -> 30: the officers turn from the note to the cupboard.
WHERE: note close-up (frame px): the A4 page 70 % of the width, pinned on the cork; an SF gloved hand holding the flashlight at the bottom-left frame edge (MISSING 5 + 7).
LOOKS: none (the talker is voice only).
ACTING: the flashlight's hot spot reads with the voice: line 1 from 75.20 (slides left -> right along it to 76.59), line 2 from 76.78 (to 78.45), line 3 from 78.73, stopping on its last squiggle at 79.91; tremble +-6 px at 5 Hz the whole shot (MISSING 16: noteClose spot control); the paper lifts 2 px in a draught at 77.5.
PROPS: the note (rhyme = the same squiggle ending each line), brass pin.
CAMERA: S.noteClose; push = whole frame scale 1.00 -> 1.10 about (540, 900) 75.20-80.52, plus a 30 px drift down at 78.73 to favour line 3.
LIGHT/LOOK: NIGHT grade (inside noteClose); hand "night".
SOUND: the talker's voice (proud, slow); bandoneón motif full.
REF: DESIGN-SETS section 4 (the note); FABLE-CHECK item 14 (note drawing).
NOT: no letters; no face; no static frame over 2.5 s (the spot moves per line).
CHECK: 6 fps strip: the spot on line 1, 2, 3 at 75.9, 77.6, 79.9.
```
```
SHOT 30  80.52-82.82 s  (L30 "Behind a cupboard: a hole in the floor." 80.52-82.52; cupboard 81.03-81.31, hole 81.78, floor 82.28)
STORY: An officer pulls open the tall cupboard and finds a hole in the floor, a rough tunnel going down.
BEFORE NEXT BEAT: his cone inside the hole, the hot spot down the shaft, 82.30-82.82. Carry -> 31: the same cone, now in the tunnel.
WHERE: S3 NIGHT; P1 3/4 back (q 0.6) at the cupboard, at (1.75, 0, 1.60), full figure, head ~165-200 px (push); hole >= 195 px.
LOOKS: P1 at the cupboard, then down into the hole (81.40), afraid.
ACTING: 80.60-81.10 his left hand pulls the door wide (cupboard 0.3 -> 1); 81.15-81.40 sees the hole and takes half a step BACK; 81.70 leans in with the flashlight (on "hole"); the cone goes down the hole 81.80-82.50; brow up (profile edge).
PROPS: P1 right `grip` on the flashlight beside his cap (MISSING 7); the cupboard (key + tassel), the rope ladder's top rungs.
CAMERA: C (1.00, 1.55, 2.40) -> (1.10, 1.50, 2.20), T (2.70, 0.30, 0.85), f3 1100 -> 1250 (sheet `30`, f3 raised for P1).
LIGHT/LOOK: S.vault NIGHT, cupboard 1, rim (sheet `30`), cone into the hole; people "night".
SOUND: creak 80.65, echo 81.80.
REF: DESIGN-PEOPLE section 8 row 30; FABLE-CHECK item 11.
NOT: nothing drawn below the floor except the shaft's dark; the ladder never hanging in mid-air.
CHECK: still 82.3: hole >= 195 px with the hot spot inside it.
```
```
SHOT 31  82.82-85.07 s  (L31 "And in the tunnel... a bomb." 82.82-84.77; tunnel 83.36, a bomb 84.32-84.77)
STORY: In the tunnel the officers' lights find a box with wires and a clock: a bomb. They freeze and back away.
BEFORE NEXT BEAT: all three shuffling back, P1's flat hand up, 84.55-85.07. Carry -> 32A: the tunnel is evacuated; the bomb squad comes.
WHERE: S4 tunnel NIGHT; P1, P2, P4 crouched in the tunnel mouth, 3/4 back to the camera, P1 at (0.15, 0, 2.20) head ~190 px, P2 (-0.20, 0, 2.90) ~115 px, P4 behind him; the fake bomb at z 4.5, ~300 px.
LOOKS: along their cones at the box.
ACTING: 82.82 they crawl forward slowly (crouch, knees 70-95 deg), cones sweep; 83.66 a cone finds the box; 84.32 the bomb's clock ticks, they freeze; 84.55 P1's flat hand comes up (stop); 84.70-85.07 all back away without turning round (2 shuffles); dirt trickles from the roof.
PROPS: fake bomb `full` (cardboard, tape, red/blue/yellow wires, the red twin-bell clock with a moving seconds hand, rope back to the ladder); flashlights (MISSING 7).
CAMERA: C (0.10, 0.75, 1.20) -> (0.10, 0.72, 1.40), T (0, 0.30, 6.00), f3 800 -> 880 push toward the box (sheet `31`).
LIGHT/LOOK: S.tunnel NIGHT, the cones only (sheet `31` cones), clay mean >= 22 %; people "night", lit from below by their own beams.
SOUND: tick from 84.32; music cut at 84.32.
REF: DESIGN-PEOPLE section 8 row 31.
NOT: no faces toward the camera (they face the bomb); no bomb readout or numbers.
CHECK: still 84.4: box >= 280 px in a cone.
```
```
SHOT 32A  85.07-86.06 s  (L32 "It took two hours to" 85.07-86.06; two hours 85.31-85.84)
STORY: A bomb-squad officer in a heavy suit lowers himself into the hole, sweating behind his visor.
BEFORE NEXT BEAT: his legs in the hole, visor fogging, 85.80-86.06. Carry -> 32B: his mittens now hold the box.
WHERE: S3 NIGHT + floodlight; bomb officer (cast `bomb`) at (1.95, 0, 1.45) 3/4 to the hole, head ~165 px; the open cupboard.
LOOKS: down into the hole.
ACTING: 85.07-85.55 he sits on the hole's edge (one rocking settle); 85.55-86.00 lowers his legs in (clipped at the floor, MISSING 10 clip); the visor fogs with each breath (e.breath 0 -> 1 at 85.4 and 85.9).
PROPS: bomb suit, visor (eodF), mittens.
CAMERA: C (0.20, 1.45, 3.00) -> (0.40, 1.40, 2.70), T (2.70, 0.50, 0.85), f3 1700 (sheet `32A`, f3 900 -> 1700 for the officer).
LIGHT/LOOK: S.vault NIGHT, cupboard 1, fill 0.5, floodlight cone (sheet `32A`); people "night".
SOUND: breath in the suit.
REF: DESIGN-PEOPLE section 8 row 32 A.
NOT: no legs drawn through the floor (clip at the hole rim).
CHECK: still 85.9: legs cut by the rim.
```
```
SHOT 32B  86.06-87.02 s  (L32 "find out: fake." 86.06-86.72; fake 86.46-86.72)
STORY: He lifts the box and the flap falls open: it's empty cardboard. Fake.
BEFORE NEXT BEAT: the empty box open, the mittens stopped, 86.75-87.02. Carry -> 33: cut back in time to the robbers in the same tunnel (flashback).
WHERE: S4 tunnel NIGHT; the box ~420 px; two mittens from the frame bottom (MISSING 5, cast `bomb` sleeves, gloved "mitt").
LOOKS: none.
ACTING: 86.06-86.36 both mittens lift the box (thumbs on top); 86.36-86.46 turn it; 86.46-86.70 a flap falls open (flap ez): nothing inside, plain brown paper; 86.75 the mittens stop.
PROPS: fake bomb `empty`; a flashlight cone from behind the camera.
CAMERA: C (0.20, 0.60, 7.60) -> (0.15, 0.58, 7.40), T (0, 0.50, 4.50), f3 900 -> 960 (sheet `32B`).
LIGHT/LOOK: S.tunnel NIGHT, bomb "empty", flap, one cone (sheet `32B`).
SOUND: dry laugh-like pizzicato at 86.70.
REF: DESIGN-SETS section 5 (bomb empty state).
NOT: the box never floats free of the mittens.
CHECK: 15 fps strip: the flap falls on "fake".
```
```
SHOT 33  87.02-89.01 s  (L33 "They'd spent a year digging that tunnel." 87.02-88.71; year 87.68, digging 87.93, tunnel 88.45)
STORY: Flashback: earlier that afternoon the robbers slide down their own tunnel one by one with the bags.
BEFORE NEXT BEAT: the last body past the camera at 88.70, bulbs still swinging, 0.3 s. Carry -> 34: the tunnel's end opens into the drain.
WHERE: S4 tunnel FLASHBACK, bulbs on; SIL2, Planner, Talker, SIL1 slide feet first past the camera, `crawl` (MISSING 3), 3/4 from above, heads ~220 px at the closest.
LOOKS: down past their boots (toward the drain).
ACTING: each slides past in 0.5 s, 0.45 s apart: SIL2 87.10, Planner 87.55, Talker 88.00, SIL1 88.45; heels brake, clay dust puffs; the bulbs swing after each body; the Talker's jacket folded inside out over the bag, tie tucked into the shirt, hair still perfect.
PROPS: duffels held on their chests (full).
CAMERA: C (0.15, 0.80, 9.00) -> (0.15, 0.78, 8.70), T (0, 0.90, 0), f3 750 -> 800 (sheet `33`).
LIGHT/LOOK: S.tunnel FLASHBACK, bulbs, swing (sheet `33`); people "flashback".
SOUND: scraping, breath.
REF: DESIGN-PEOPLE section 5 `crawl`, section 8 row 33.
NOT: no smiles; no walking upright (1.0 m high tunnel).
CHECK: 12 fps strip: four separate bodies, none popping.
```
```
SHOT 34  89.01-92.98 s  (L34 "Into the storm drain... where two rubber boats were waiting." 89.01-92.68; storm drain 89.76-90.40, where 90.40, two rubber boats 91.43-92.25)
STORY: The tunnel opens into a huge brick storm drain where two rubber boats wait; the planner starts the motor.
BEFORE NEXT BEAT: the motor running (exhaust puff, vibration), the Planner seated with his hand on the tiller, 92.30-92.98. Carry -> 35: the boats move off; the same seats.
WHERE: S5 drain FLASHBACK; boat 1 at (-0.7, 0.75, 0.3), boat 2 at (2.5, 0.75, 0.1) (lib defaults); Planner kneeling in boat 1's stern, profile (`boat`, MISSING 4), head ~140 -> 280 px with the push; Talker + Wig seated in boat 1, SIL1 + SIL2 in boat 2.
LOOKS: Planner at the motor; the Talker ahead down the drain (calm); the Wig still in the wig.
ACTING: 89.01-90.40 wide reveal: the last robber (SIL1) steps off the plank ramp into boat 2 at 89.40, the boat dips 3 cm; 90.90 the Planner braces a knee; 91.43-91.78 ONE long pull on the cord (elbow back past the ribs, on "two rubber"); 91.80 the motor catches (exhaust puff, +-1 px vibration); 92.10 he sits; 92.30 hand on the tiller; 92.25 the boats start to move 0.2 m/s.
PROPS: outboards (cowl, red pull handle); duffels on the floorboards; yellow paddles strapped inside.
CAMERA: framing 1 89.01-90.40: C (-4.00, 1.90, -0.60) -> (-3.80, 1.85, -0.55), T (1.00, 1.00, 0.60), f3 700 (sheet `34`). 90.40-91.40 push in, ease in-out: C -> (-1.60, 1.30, -0.20), T -> (0.60, 0.95, 0.40), f3 -> 1200; then drift f3 -> 1250 to 92.98.
LIGHT/LOOK: S.drain FLASHBACK, exhaust from 91.80 (motor on), daylight shaft at x 3; people "flashback".
SOUND: water, a soft motor from 91.80, tango builds.
REF: DESIGN-PEOPLE section 8 row 34; FABLE-CHECK item 10 (drain, boat).
NOT: no wireframe brick net; no horseshoe boat or cube motor; no flat black water over 15 %.
CHECK: 15 fps strip of the pull 91.4-91.9; still 92.6: Planner head >= 250 px.
```
```
SHOT 35  92.98-96.36 s  (L35 "Under the streets, while police watched the windows." 92.98-96.06; streets 93.52, police 94.68, watched 95.07, windows 95.78)
STORY: The boats glide under a street grate; police light stripes across the robbers' faces; they duck and the light passes.
BEFORE NEXT BEAT: the Talker lifts his head first, `proud`, 95.80-96.36. Carry -> 36: they surface fourteen blocks away.
WHERE: S5/S6 grate from below (FLASHBACK); camera in front of boat 1 looking back (Fable d); boat 1 at (1.80, 0.75, 0.20): seats bow to stern = Talker, Wig, Planner (`boat`, MISSING 4), heads ~310 / 205 / 145 px; boat 2 behind as rim-lit shapes; tubes cropped by both frame edges.
LOOKS: Talker ahead past the camera (calm); the Wig up at the grate when the light comes; Planner on the tiller.
ACTING: the camera and both boats travel +x at 1.2 m/s together (walls, ripples and blossoms pass); 94.55-94.85 all four duck (`duck` 0 -> 1, within 0.3 s of each other; the Talker last and least, 0.6); the Wig's left latex hand flattens the wig; 94.68-95.58 the light bars slide bow to stern (slide 0 -> 1), tinted red / blue / red 0.3 s each; 95.70 the Talker lifts his head first, `proud` 95.80; the Planner's one mouth corner 96.00.
PROPS: motor, tiller, bags.
CAMERA: C (4.00, 1.95, 0.20), T (1.60, 1.10, 0.20), f3 2100 (sheet `35`), all + 1.2 m/s in x with the boats; push f3 2100 -> 2200. Eyes must sit at y >= 780 before the duck: if the 93.0 still shows them higher, the director moves T (report it, do not move it).
LIGHT/LOOK: S.drain with the sheet `35` options (grate, grateAt 0.8, shaftsAt [3.0, 0.8], slide = clamp((t - 94.68) / 0.9), boat1, boat2, rimBoat2), all x values + 1.2 m/s travel; bars 84 px, #fff4d0 at 0.50, crisp; the mean swings >= 6 points between 94.88, 95.23 and 95.58; people "flashback" + the bar tint as a rim.
SOUND: sirens muffled above; the motor.
REF: FABLE-CHECK item 10 (shot 35), open point d; DESIGN-PEOPLE section 8 row 35.
NOT: no camera in boat 2 looking at backs; no grey box shaft; no day-bright unchanged frame.
CHECK: 12 fps strip 94.5-95.7: light bars cross four separate heads; mean-swing numbers.
```
```
SHOT 36  96.36-99.20 s  (L36 "Fourteen blocks away, they climbed out." 96.36-98.90; blocks 96.90, away 97.16-97.58, climbed out 98.22-98.90)
STORY: Far away at a quiet corner a manhole lid lifts, the robbers climb out into a waiting van and are gone.
BEFORE NEXT BEAT: the van door slides shut over them at 98.80-99.15. Carry -> 37: gone; weeks later.
WHERE: S7 manhole corner (FLASHBACK over NOON_OUT); lid at (0, 0, 0); the white van beside it, door open toward the hole; SIL2 then the Planner's cap rising out of the hole (clipped at the rim, MISSING 10 clip), heads ~105 px.
LOOKS: SIL2 up and around the street (checking), then at the van.
ACTING: the lid lifts 0.12 m and slides 0.4 m 96.36-97.96 (lid ez over 1.6 s); the sleeping dog lifts its head 96.90; SIL2's head + shoulders rise 97.60-98.10; climbs out on "climbed out" 98.22; turns 98.35, takes a bag handed up from the hole 98.40-98.70 as the Planner's cap rises; the van door closes 98.80-99.15; the sprinkler ticks.
PROPS: bags; the lid (no text).
CAMERA: C (-2.20, 0.90, -2.60) -> (-2.00, 0.85, -2.20), T (0.50, 0.50, 0.80), f3 1500 -> 1580 (sheet `36` C / T; f3 1000 -> 1500 for 110 px heads).
LIGHT/LOOK: S.manhole, lid, dogHead, door (van) (sheet `36`); FLASHBACK finish; people "flashback" silhouettes with rim.
SOUND: manhole scrape 96.40; van door 98.80; music stops 99.15.
REF: DESIGN-PEOPLE section 8 row 36; DESIGN-SETS S7.
NOT: no faces; no logo on the van; no text on the lid.
CHECK: still 98.5: two figures + the bag pass read.
```
```
SHOT 37  99.20-103.67 s  (L37 "But weeks later, one robber's wife found out he was running off... with another woman." 99.20-103.37; But 99.20, wife 100.78, found out 100.97-101.44, running off 101.68-102.19, another woman 102.83-103.37)
STORY: Weeks later at night in her kitchen, a robber's wife finds a photo of another woman and a bus ticket in her husband's jacket.
BEFORE NEXT BEAT: her hand closes on the photo and ticket (they buckle in 2 creases) 102.83-103.43, her face hard, 0.24 s. Carry -> 38: the crumpled photo stays in her hand; she turns to the wall phone.
WHERE: S8 kitchen; the man's brown suede jacket on the chair at (-0.75, 0, 1.85) under the hood light; wife standing at (-0.40, 0, 1.40), 3/4 (q 0.5); framing 1 her hands ~300 px, framing 2 her face ~440 px.
LOOKS: at the jacket pocket (her hand finds something), then at the photo (reads it twice: 101.5 and 102.3), then up at nothing.
ACTING: 99.20-100.40 her hand goes into the jacket pocket (`finds`), pulls out the photo + ticket 100.40-100.90; holds them up 100.97 ("found out"); reads twice; 102.83-103.43 the hand closes round them (paper buckles, MISSING 17); her breath stops 103.0; the moth circles the hood lamp.
PROPS: S.photoTicket (photo 330 px wide, ticket 480 px long; no text); the mate gourd and thermos on the table.
CAMERA: framing 1 99.20-101.44: C (0.40, 1.35, 0.00), T (-0.70, 0.95, 1.90), f3 1600 -> 1680 on the hands. 101.44-102.24 tilt and dolly up to her face, ease in-out: C -> (0.10, 1.40, 0.50), T -> (-0.40, 1.45, 1.40), f3 -> 1800; drift to 103.67.
LIGHT/LOOK: S.kitchen KITCHEN (sheet `37` lift 0, gamt 0.64); hood lamp pool; people "kitchen".
SOUND: fridge hum; one string from 99.20.
REF: DESIGN-PEOPLE section 4 (Wife), section 8 row 37.
NOT: no letters on the photo or ticket; no tears; no full-face warm wash.
CHECK: still 101.0: photo + ticket readable as "a photo of a woman, a ticket"; still 103.4: eyes y >= 780.
```
```
SHOT 38  103.67-106.98 s  (L38 "So she called the police. And gave them every name." 103.67-106.68; called 103.93, police 104.31, gave 105.64, every name 106.04-106.68)
STORY: She lifts the wall phone and calls the police, her face hard, and gives them every name.
BEFORE NEXT BEAT: her four short mouth shapes, eyes unmoving, ending 106.68; 0.3 s. Carry -> 39: the names lead to the arrest.
WHERE: S8 kitchen; wife at (-0.95, 0, 1.00), 3/4 (q -0.5), chest up, head ~460 px; the cream wall phone at (-1.5, 1.5, 1.2) beside her.
LOOKS: at the keys while dialling; from 104.80 straight ahead at nothing; she does not blink until someone answers (105.40).
ACTING: 103.70-104.00 lifts the handset (left `phone`); 104.00-104.80 dials 7 presses (right lobe on the keys, 0.11 s each); handset to the ear 104.80; the cord swings (cord 1); 105.40 one blink (answered); 105.64-106.68 speaks: 4 short mouth shapes; the crumpled photo still in her right fist after dialling.
PROPS: wall phone + coiled cord (S.kitchen cord); the crumpled photo.
CAMERA: C (-0.20, 1.50, 0.75) -> (-0.25, 1.50, 0.70), T (-1.45, 1.45, 1.20), f3 1400 -> 1480 (sheet `38` direction, moved in for head 460 px).
LIGHT/LOOK: S.kitchen KITCHEN, cord swing; people "kitchen" (#e8a860 rim one side), FACES wife "hard".
SOUND: dial clicks 104.00-104.80.
REF: DESIGN-PEOPLE section 8 row 38.
NOT: no numbers on the keys; no crying.
CHECK: still 106.2: face hard, eyes y >= 780.
```
```
SHOT 39  106.98-109.85 s  (L39 "Their poem said: it's only money, not love." 106.98-109.55; poem 107.08, said 107.35, money 108.56, love 109.28)
STORY: On a sunny street police grab her husband; his bag splits and bundles of dollars spill on the pavement.
BEFORE NEXT BEAT: bundles slid to rest toward the camera, notes fluttering down, on "love" 109.28-109.85. Carry -> 40: the poem, in an evidence bag.
WHERE: S9 arrest street (ARREST); husband (cast `husband`, never his face) at (0.10, 0, 0.30), 3/4 back (q 0.7), head ~200-240 px; P3 at (-0.40, 0, 0.00) on his right arm, P4 at (0.60, 0, 0.70) on his left shoulder; the duffel lands at (0.40, 0, 0.60).
LOOKS: husband twists toward P3 (ear and jaw only), then head down; officers on him, set, not angry.
ACTING: 106.98 walking fast; P3 takes his right arm 107.08-107.38, P4 his left shoulder (0.3 s); he twists 107.40-107.70; the strap goes 107.70; the bag hits the pavement 108.10 and splits (bundles = 108.10 -> arrest o.bundles = t - 108.10); 24 bundles slide at the camera 108.10-108.70; 5 loose notes flutter down to 109.30; pigeons lift off 108.15 (MISSING 18); he goes still, head down, 108.60.
PROPS: split navy duffel (THE loot bag), dollar bundles 150-220 px, loose notes.
CAMERA: framing 1 106.98-108.11: C (-1.40, 1.30, -1.60), T (0.20, 1.10, 0.40), f3 2100 (the grab, sheet `39` moved in). 108.11-109.85 tilt down and pull back with the bundles, ease-out: T -> (0.30, 0.10, 0.40), f3 -> 1500.
LIGHT/LOOK: S.arrest ARREST, dapple; people "noon".
SOUND: bag rips 108.10, sting.
REF: DESIGN-PEOPLE section 8 row 39; DESIGN-SETS S9.
NOT: no face of the husband; no portrait; no lettering on notes or bands.
CHECK: 15 fps strip 108.0-108.8: bundles each with a contact shadow.
```
```
SHOT 40  109.85-112.82 s  (L40 "In the end... love is what caught them." 109.85-112.52; end 110.10, love 111.09, caught them 112.01-112.52)
STORY: The poem in an evidence bag: in the end, love is what caught them.
BEFORE NEXT BEAT: the bag settled after its 5 deg turn, the push still creeping, 112.52-112.82. Carry -> 41: the last image: where the money went.
WHERE: S10 evidence desk (frame px); P2's bare hand at the frame edge holding the bag by its top corner (MISSING 5, pinch).
LOOKS: none.
ACTING: the bag turns 5 deg and settles (S.evidence turn), the hand lets go at 111.09 ("love") and withdraws 111.10-111.60; the desk lamp's sheen bands slide on the bag.
PROPS: evidence bag (red tamper strip, white label with 4 blank ruled lines), the note inside.
CAMERA: S.evidence(0.74 x (t - 109.85)) so its 2.2 s push spans the whole 2.97 s shot.
LIGHT/LOOK: DESK (inside S.evidence), green-shaded desk lamp; hand "night".
SOUND: the first warm bandoneón chord on "love" 111.09 (the payoff).
REF: DESIGN-SETS S10; DESIGN-PEOPLE section 8 row 40.
NOT: no writing on the label; no face.
CHECK: still 111.0: the note 70 % of the width, scribble 6-7 px.
```
```
SHOT 41  112.82-116.30 s  (L41 "And most of the money? It was never found." 112.82-115.13; money 113.44-113.69, never found 114.59-115.13) + 1.17 s to the end
STORY: Night, a storm drain grate in an empty street: below it a faint motor and a glint of gold in the black water. The money was never found.
BEFORE NEXT BEAT: the second glint at 115.22, the V of motor wake gone, hard cut to black at 116.30.
WHERE: S11 the last grate (frame px), nobody in it.
LOOKS: none.
ACTING: S.lastGrate(t - 112.82): ripple rings, a tipa blossom slides into the grate, a drip every 0.9 s, the gold watch glint peaks at 113.92 and 115.22 (40 px), the faint motor wake crosses at 114.42; whole frame push 1.00 -> 1.06 about (540, 1000).
PROPS: the grate (7 bars, no cross bars), the gold watch under the surface.
CAMERA: frame-px close-up; push as above.
LIGHT/LOOK: NIGHT; sodium lamp pool #ffb050 over the right 45 %, the rest #1e3466, mean >= 26 %.
SOUND: motor purr, drip; cut to black at 116.30.
REF: FABLE-CHECK item 14 (shot 41); DESIGN-SETS S11.
NOT: no skyscraper read (landscape grate, kerb + gutter in the top 25 %); no text.
CHECK: still 113.9: glint visible; lengthcheck: last line ends 115.13 <= DUR - 0.3.
```

## MISSING APIs (not in the libs on 3 Dec; the lib owner builds them, the board never fakes them)

1. PEOPLE `POSES.talker.sitDesk(w)` (12A, 19A): seated on a desk edge, 3/4 (q 0.6), hips on the edge, thighs at 0.38, torso back 8 deg on the planted right hand (palm flat on the pistol, barrel away), one jacket button open, contact shadow under seat and hand; o.ankle 0..1 = the right ankle travelling onto the left knee (sole to camera), o.lift 0..1 = the left `phone` hand from the cradle to the ear (handset + cord), o.glove 0..1 = the right hand rising to look at its glove (19A).
2. PEOPLE `aim(who, o)` (3, 23A): sniper belly down behind a parapet seen 3/4 from behind and above, legs in a V (feet 1.3 bw apart), elbows planted, cheek on the stock, cap peak back, the rifle (S.sniperRifle) in both hands; o.drop 0..1 = crouch -> flat in 0.3 s with the rifle 0.1 s later; o.shift 0..1 = the elbow shift + shoulder roll; logArm for both arms.
3. PEOPLE `crawl(who, o)` (33) + `sitEdge(who, o)` (32A): crawl = feet-first slide on the back down a slope, 3/4 from above, knees bent, heels braking, elbows out, the duffel on the chest in both arms, head lifted; o.phase. sitEdge = a seated figure on a hole's rim, o.lower 0..1 lowering the legs in (returns the floor-rim y so the set can clip).
4. PEOPLE `boat(who, o)` (34, 35): seated low on the tube / floor, knees up and apart, back rounded; o.duck 0..1 (lean 0 -> 40, head -0.5 hh); o.cord 0..1 (the Planner's one pull: elbow back past the ribs, the bare right hand on the red handle); o.tiller (hand on the tiller); o.wigHand (the Wig's left hand flat on the wig).
5. PEOPLE `edgeArm(o)` (4, 14, 15, 19B, 27, 29, 32B, 37, 40): a forearm + hand entering from a frame edge, built on limbs.mjs attachedArm's root (root at an edge, logArm edge true) with the lib's own hands (`gun`, `pin`, `squeeze`, `phone`, `grip`, `hold`, `pinch`), gloves (leather, latex, work, tac, mitt), sleeve + cuff colours per cast id; o.who, o.root, o.wrist, o.elbow (optional), o.pose, o.toy / o.wob / o.flex, o.held (prop svg in the hand).
6. PEOPLE `blanket(o)` (17): the grey blanket #9aa0a8, o.open 0..1 (shaken open between two hands at its top edge) and o.wrap 0..1 (round a figure's shoulders, its edge under the hand on her back); one shade tone, 3 folds.
7. PEOPLE `flashlight(o)` (27, 29, 30, 31, 32B): a black police flashlight 0.25 m with a lens rim, held in `grip` (or under the arm), returning its lens point + direction so S.cone starts at the lens.
8. PEOPLE `revolver(o)` + Guard holster state (6, 16): the Guard's real revolver (darker, slimmer, butt #1a1c22, wooden grip #6a4630) in a holster with a flap; o.holster "full" | "empty" (flap open, swinging), and the revolver as a held prop for the Wig's left `grip`.
9. SETS `scope(t, o)` additions (11, 24): o.view [dx, dy] = the pan of the pane inside the ring (the crosshair stays centred), and o.inner = an svg layer drawn inside the clip in the pane's coordinates (behind the glass, under the blinds), for the talker in 11.
10. SETS figure insertion for every 3D set (hall, street, vault, tunnel, drain, manhole, kitchen, arrest): o.figs = [{ at: [x, y, z], svg, bias, clip }] put into the set's own depth bin, so the counter, car doors, the parapet, the cupboard, boat tubes and the van door stand in front of people; clip "hole" / "floor" / "rim" cuts a figure at the hole, the floor or the manhole rim (32A, 36).
11. SETS car arrivals (3, 8): `street(K, t, { arrive: [{ i, at }] })` and the same through the hall glass: car i drives in on an arc from off frame to its CAR_LAY spot in 0.6 s, nose dips 2 deg on braking, bar on; replaces the pop-in of carsAt.
12. SETS `whipSmear(svg, px)` (3, 5b): a horizontal motion blur filter (stdDeviation "px 0") with its defs, for the whip-pan frames; DEPTH_DEFS has round blurs only.
13. SETS `hall({ backDoor })` (21): the vault-room door leaf (x 3.7..4.7, h 2.15) swinging 0..1 (open 70 deg -> shut) together with `closer`; today the leaf is a fixed closed slab.
14. SETS `vault({ note })` (4, 14): note false = no note on the cork board (shots 10, 14, 20); 0..1 = pinned progress for 4; default true (28, 30, 32A).
15. SETS desk phone off-hook (12A, 19A, 23B): `hall({ offHook })` = the cradle without the handset (the handset is in the talker's hand); ring only when on hook.
16. SETS `noteClose(t, { spot })` (29): the flashlight hot spot position from the caller (keeps the 5 Hz tremble), instead of the fixed 0.2-1.8 s slide.
17. SETS `photoTicket({ crumple })` (37, 38): 0..1 the photo + ticket buckling in 2 creases as a hand closes on them; plus a held placement (rotation, scale) for a hand.
18. SETS `arrest({ pigeons })` (39): 5 pigeons on the pavement lifting off at a given time (seeded paths, 0.8 s, out of frame).
