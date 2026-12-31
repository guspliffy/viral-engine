# Kuchisake-onna: shot spec PART 3 (shots 25-34, 61.30-88.05 s at 1x) for the slice builders (spec helper, 10 Dec 2026)

Slices: **p3a = shots 25-27**, **p3b = shots 28-30**, **p3c = shots 31-34** (SLICES.md). The "Rules for every shot" at the top of
SHOT-SPEC-P1.md apply here (times, mood first, frame call order per lib, `at` placement and k, mouths, caption-safe zone, light,
Jonny's hard rules, FABLE-CHECK staging). If anything is missing or two lines disagree: STOP and ask. (calc) = computed with
KW.camera on the plan; re-measure, log, tune <= 10 %.

**People in the home (26-34), one plan for all shots:** the girl at S.at.girl (feet 7600,4520, the sill / genkan), preset girlL
until the CLICK at 69.00, then girl (cheek "right"), from shot 32 on girl0 (cheek "off": the candy is given back). Grandmother in the
genkan at feet (7690,4520) in 26-28 and 30-34, on the tatami edge at (7660,4630, h 35) in 29 only (she stepped up to the lamp).
**The door is never drawn open** (neither KB.lane nor KH.home has a door-slide state: "Design fixes pending" in SLICES.md); the slam
is the CUT from shot 25 to 26 on "Eight".
**Her shadow on the paper (30, 33, 34) is ONE silhouette:** `KC.doorShadow(her, td, at, { clip, drop, snipAt, dir: -1 })` drawn
right after S.back, then `S.paper` (the lattice over it), then people (KH order "S.back -> shadow -> S.paper -> people"; KH.paperShadow
is NOT used, so the silhouette never changes shape between shots). `at.k` = the paper's k (S.at.paperTop.khh) x 1.02 (DESIGN-SETS 2:
d 8 cm), `clip` = the paper rect in px from S.at.paperTop / paperBot and the door x 7450 / 7750 (project with S.cam), td frozen at 0
(upright, head above the frame top: only coat and shoulders on the paper) in 30 and 33, running in 34. Colour #2a2440 at .85 (LK.E.shadowPaper).

```
SHOT 25  61.30-65.05 s  [p3a]  (L18 "seven" ends 62.16, off screen; L19 at 62.45: "Inside! Quick!", G from inside the house, unseen;
                                 "Inside." 62.45-63.42, "Quick." 64.12-64.49)
STORY: home: the girl runs out of the dark lane to the lit door; grandma calls her in.
THREAT SIGN: ON the shot: the count "...seven..." (to 62.16) still whispering behind her.
BEFORE NEXT BEAT: the girl at the sill, her hand flat on the door, on "Quick." (64.12-64.49), 0.5 s.
WHERE: lane + home front, KB.lane(null, t, { view: "H-OUT", light: L }) (door 540, 850-1390, k ~77; calc). Grandmother not seen
  (her voice is inside). Girl: feet (7600, gy), gy = 4205 at 62.50 (enters frame bottom, k ~125) -> 4380 at 63.90 (k ~80; 125 cm/s,
  an exhausted jog), back to camera (yaw 180 from the run clip); then at the sill.
LOOKS: at the door.
ACTING: G = actor(girl, { dir: 1 }), A.run(4), tc = t - 62.50 (the clip eases in 0.4 s); 63.90-64.10 she stops (A.stand); 64.10 on
  A.reach(2.6) tc = t - 64.10 (the screen-side hand to the door paper at h 90), held to the cut. Not drawn before 62.50.
PROPS: none (the bag was thrown).
CAMERA: hold.
LIGHT/LOOK: HOME-front (lane), threat .60; L5 tube off left; warm window + door glow (E.window): the girl dark against the warm paper.
SOUND: feet; "seven" (L18 tail); grandma's voice muffled through the door (the mix's call).
NOT: no door opening drawn (lib has none: see Departures); no girl above k 125 (she enters at 125 and only shrinks); no grandmother.
CHECK: run pops (gates); hand on the door paper, no gap > 6 px at 64.40.

SHOT 26  65.05-66.55 s  [p3a]  (L20 at 65.05: "Eight.", W whisper outside, word 65.05-65.45)
STORY: inside: the door has slammed on "eight"; grandma drops the bar across it.
THREAT SIGN: ON the shot: "eight" through the door; the door shakes from the slam.
BEFORE NEXT BEAT: the bar across both leaves (bar 1) by 66.10, 0.4 s.
WHERE: S3 home inside, KH.home(null, t, { view: "H-DOOR", threat: .3, pendant: 1, bar }) (front 215-865, door top 841, sill 1231; girl
  head 540,995, k ~69; grandma head 800,944; calc). Girl at S.at.girl, yaw 180 (back to camera, facing the door, just in).
  Grandmother at (7690,4520), k = S.k(7690,4520) (~66), yaw -35 (3/4 to screen left, to the bar at the leaning spot E of the door).
  DEPARTURE: KW.PUSH[26] (F 1300 -> 1700) dropped: 1.50 s shot, the bar is the move (no push).
LOOKS: both at the door.
ACTING: slam: the set's door group (S.back) shifted 6 px left -> right -> 0 over 65.05-65.15 via a translate on the door only if the
  lib exposes it; else no shake (STOP and ask: never move the whole frame). Girl: A.stand, tc = t, breath x 2 (panting), expr "fear".
  Grandmother: A.reach(2.6), tc = t - 65.20 (hand to the bar), bar = ease((t - 65.40) / 0.50) (lean 0 -> across 1 by 65.90).
PROPS: the bar (KH, o.bar), grandma's reach hand on it (the reach wrist on the bar's "hands" point; CHECK contact <= 6 px; if the
  clip cannot reach it, STOP and ask).
CAMERA: hold.
LIGHT/LOOK: HOME warm, threat .30: pendant 1 (pool on both).
SOUND: slam_door 65.05 (on the cut, with "Eight."); bar 65.90 (wood).
NOT: no open door frame; no faces (both turned away; no caption check needed).
CHECK: reach pops at k ~66; bar across by 65.90.

SHOT 27  66.55-68.71 s  [p3a]  (no line)
STORY: calm beat: warm lamp light and paper screens; the girl breathes out with relief; grandma's hand on her shoulder.
THREAT SIGN: ON the shot: one faint snip_far at 68.40 under the warm koto (DIRECTOR DECISION: STORY calls this a calm beat; rule 3
  wants danger in or on every shot: the snip at the very end keeps both; cut it if you prefer the pure calm).
BEFORE NEXT BEAT: both still, hand on her shoulder, 0.5 s.
WHERE: S3 home inside, KH.home(null, t, { view: "H-WIDE", threat: -.6, pendant: 1, bar: 1 }) (pendant 648,700; girl 553,1093 k ~40;
  grandma 680,1082 k ~38; paper door 283-677 x 822-1013; calc).
LOOKS: the girl at the floor (relief); grandma at the girl.
ACTING: Girl: A.stand, tc = t (breath x 1.5 easing to x 1 by 68.0), expr "calm", head nod +8 at 66.9 (she lets go). Grandmother:
  A.reach(2.6), dir -1, tc = t - 66.60 (her hand to the girl's near shoulder; CHECK the hand lands on the shoulder, <= 6 px; if the
  reach overshoots past her, STOP and ask).
PROPS: the bar across (bar 1).
CAMERA: hold.
LIGHT/LOOK: HOME warm, threat -.60 (relief: warm grade), luminance 32-38 %.
SOUND: warm koto (relief); snip_far 68.40 (faint, see above).
NOT: no faces turned to the lens (k ~40); no hum voice (there is no take: the hum is the koto).
CHECK: luminance band; reach contact.

SHOT 28  68.71-71.51 s  [p3b]  (L21 at 70.10: "...nine.", W whisper far outside, word 70.10-70.52, speech to 70.77)
STORY: click: the candy against her teeth. She stops, hand to her cheek. Far away, a whisper: "...nine."
THREAT SIGN: the CLICK (69.00) and the whispered "nine" (the count was not over).
BEFORE NEXT BEAT: her frozen face after "nine", eyes wide, 0.6 s.
WHERE: S3 home inside, KH.home(null, t, { view: "H-GIRL", threat: LK.shotThreat(28, u) (.2 -> .7), pendant: 1, bar: 1 }) (placeholder
  view kept: it is aimed at S.at.girl's face: head 540,857, k ~374; calc). Girl at S.at.girl, yaw 0 (faces the lens; the paper door
  behind her fills the frame, bright: FINDINGS K7). Preset girlL to 69.00, then girl (the bump swaps: the click).
LOOKS: at the lens / past it (look 0); 69.10 her eyes go wide (expr "fear"); 70.15 her eyes slide right (look 0.6: toward the door).
ACTING: still pose at k 374: A.stand idle, tc = t; the hand to the cheek: A.hideFace(3.8), tc = clamp((t - 69.10) * 0.9, 0, 0.45) (the
  hands rise to cheek height and freeze; the near mitten at the cheek), FINDINGS: k 374 is over the pop range: if the gates flag it,
  drop the hand and keep the click + eyes (STOP and report). No line from her.
PROPS: none.
CAMERA: hold.
LIGHT/LOOK: HOME, threat .20 -> .70 (LK.SHOT_TH / SHOT_TH1 slide): the warm turns cold during the shot.
SOUND: CLICK 69.00, then silence; "nine" far.
NOT: the hands never cover her eyes or mouth; no mouth move (the whisper is outside).
CHECK: x.face head 857 >= 640 + 187 = 827; bump swap at 69.00.

SHOT 29  71.51-73.67 s  [p3b]  (no line)
STORY: grandma turns the lamp off; the room goes blue; the paper door glows from the streetlight outside.
THREAT SIGN: the glowing paper is the stage; at 73.30 the edge of a tall shadow enters the left of the paper.
BEFORE NEXT BEAT: the shadow's shoulder edge on the paper's left, 0.35 s.
WHERE: S3 home inside, KH.home(null, t, { view: "H-WIDE", threat: .9, pull: x.T[29], cord, glow, bar: 1 }) (the pendant fades by the
  lib: 1 for 4 f from 71.51, then 6 f filament fade to 0 at 71.84; KW.light default pull = T[29]). glow = 1 - pendantFade(t, x.T[29])
  (the paper turns doorGlow blue as the lamp dies). cord = 1 for 71.51-71.65, then 0 (the pull cord springs back), pendant sway
  deg = 6 * exp(-(t - 71.51) / 0.5) * sin(2 PI (t - 71.51) / 0.9) if the lib passes sway (else none).
  Girl at S.at.girl (553,1093, k ~40), yaw 180 (back, facing the door). Grandmother on the tatami edge at (7660,4630, h 35)
  (727,1066, k ~47), yaw -90 (facing screen left, under the cord).
  DEPARTURE: the cord pull happens on the cut (the cord end is h ~213, above an elder's reach on the tatami): grandma's arm is
  coming DOWN from the pull at frame 0.
LOOKS: both at the door; grandma's head turns to the paper at 72.2.
ACTING: Grandmother: A.point(3.0) played backwards from its peak: tc = max(0, 1.4 - 1.6 * (t - 71.51)) (arm halfway down at the cut,
  at her side by ~72.4). Girl: A.stand, still.
PROPS: the pendant (KH), the bar across.
CAMERA: hold.
LIGHT/LOOK: BLUE, threat .90, luminance 22-28 % (the paper = the bright field; FABLE: doorGlow wins from 29 on).
SOUND: cord_pull 71.51; music out.
SHADOW: from 73.30: KC.doorShadow(her, 0, at, ...) with at.x from the paper's left edge - 0.4 hh (73.30) to the left edge + 0.6 hh
  (73.67), linear (it continues in 30).
NOT: no lit pendant after 71.84; no hand reaching the cord (it is already pulled).
CHECK: strip 71.5/71.6/71.9/72.5/73.4/73.6: light dies by 71.84; paper blue; shadow edge enters at 73.30.

SHOT 30  73.67-76.61 s  [p3b]  (L22 at 74.85: "One is missing.", W through the paper, words 74.85 / 75.74 / 76.15, speech to 76.39)
STORY: [I8] on the glowing paper a tall shadow slides along from the left and stops at the door: "One is missing."
THREAT SIGN: her shadow on the paper (coat and shoulders, the head above the door top).
BEFORE NEXT BEAT: the shadow still at the door centre after "missing.", 0.2 s.
WHERE: S3 home inside, KH.home(null, t, { view: "H-DOOR", threat: .95, pendant: 0, glow: 1, bar: 1 }) (paper 215-865 x 858-1177;
  calc). Girl at S.at.girl, yaw 180 (her head 540,995 against the paper's lower half). Grandmother at (7690,4520), yaw 180.
  Shadow: KC.doorShadow(her, 0, { x: sx, y: paper feet line, k: paper k x 1.02 }, { clip: paper rect, dir: -1 }) with sx = the x of
  plan 7380 -> 7600 (projected) over 73.67-74.67 (ease out: she slides and stops), then still. y: her feet at the paper's h 0 line
  (the head ends above the paper top: only coat + shoulders show, DESIGN-SETS 2).
LOOKS: both at the shadow (the girl's head tracks it: head yaw -20 -> 0 by 74.7).
ACTING: Girl / grandma: A.stand still; the girl breath x 1.6.
PROPS: bar across; KH.gapSliver({ S, candy: 0, glow: 1 }) (the cold light under the door).
CAMERA: hold.
LIGHT/LOOK: BLUE, threat .95.
SOUND: SNIP 74.70 (outside, as the shadow stops); the line soft and close through the paper.
REF: design/ref/key-I9.small.jpg (paper glow).
NOT: no shadow over the girl (she is in front of the paper); no mouth (shadow); no head on the paper yet.
CHECK: strip 73.7/74.2/74.7/75.5/76.5: slide ends 74.67; the shadow clipped to the paper; the lattice over it.
```

```
SHOT 31  76.61-79.61 s  [p3c]  (L23 at 76.75 (wav trimmed 0.70): "Give it back. Under the door.", G whisper, words 76.75 / 76.90 /
                                 77.02 / 77.27 ("under" 77.27-78.90) / 78.90 / 79.08-79.32, speech to 79.42)
STORY: grandma, very still, whispers the last hope: give it back, under the door.
THREAT SIGN: the glowing paper behind her, left of frame, with the shadow's shoulder still on it.
BEFORE NEXT BEAT: "door." said, her mouth closed, 0.2 s.
WHERE: S3 home inside, KH.home(null, t, { view: VH31, threat: .8, pendant: 0, glow: 1, bar: 1 }). VH31 replaces the H-GRAN placeholder:
  { C: [7560, 4640, 125], yaw: -45, pitch: 2, F: 2564, cx: 540, cy: 975 } (the girl's side, low; calc: grandma head 540,808, k ~331;
  the paper's right part at x <= 241 behind her). Grandmother at (7690,4520), k = S.k(7690,4520) (~331, STILL pose only), yaw -35
  (3/4, to the girl = just off the lens). Shadow on the paper as shot 30 (still, td 0) where it shows.
LOOKS: at the girl (look 0.3, just past the lens), unblinking.
ACTING: A.stand idle (tc = t; breath x 0.5: "very still"); pose.expr = { state: "talk", talk: x.talk("L23", t) } while > 0.03, else
  "calm" (dead serious); one blink at 79.45.
PROPS: none.
CAMERA: hold.
LIGHT/LOOK: BLUE, threat .80; the paper's cold glow rims her hair and cheek from screen left; her face low-key.
SOUND: the whisper close; one low string.
NOT: no girl in frame; the shadow never crosses her face.
CHECK: x.face head ~808 >= 640 + 166 = 806; mouth on every word (the long "under").

SHOT 32  79.61-82.85 s  [p3c]  (no line)
STORY: the girl pushes the wet candy through the gap under the door; a pale mitten outside takes it.
THREAT SIGN: the mitten fingertips in the gap (81.40) taking the candy.
BEFORE NEXT BEAT: the gap empty again, the cold sliver of light, 0.5 s.
WHERE: S3 home inside, KH.home(null, t, { view: "H-GAP", threat: .85, pendant: 0, glow: 1, bar: 1 }) (gap 540,1072, k ~397, candy
  34 px; calc). KH.gapSliver({ S, candy: cg, glow: 1 }) after S.front. The girl is NOT drawn whole (the camera is on the floor at her
  knee): her arm only, attachedArm({ root: { edge: "bottom", at: 0.45 }, hand: wrist per below, pose: "pinch", scale ~1.4, sleeve: the
  girl-school dress colour (preset colours), skin: the preset skin }) (DEPARTURE: STORY "kneels (one knee)": the kneel is implied by the
  floor-level arm; A.kneel at k ~397 is far over the pop range).
LOOKS: none.
ACTING: 79.90-80.60 the wrist comes in from the bottom to the gap (pinching the candy: KP candy wet 1 at the pinch point); 80.60-80.90
  the candy goes into the gap: cg 0 -> 1 (gapSliver draws it from here; the pinched one is hidden); 80.90-81.30 the arm withdraws
  (out of frame by 81.30). 81.40-81.65: the mitten fingertips (a pale KC.COL.skin shape clipped to the gap rect, nothing above it)
  slide into the gap at the candy's x and pull it out: cg 1 -> 0 by 81.65. 81.65-82.85 the empty gap.
PROPS: the candy (KP candy, then gapSliver's).
CAMERA: hold.
LIGHT/LOOK: BLUE, threat .85; the gap = a cold line of light (L5 outside); the floor dark (FINDINGS K7: H-GAP stays bright, accepted).
SOUND: click_wood 81.65 (the candy taken); one string held.
NOT: no whole mitten or arm outside (only the tips in the 2.5 cm gap); no girl face.
CHECK: candy >= 34 px; arm attached (armcheck); the gap empty from 81.65.

SHOT 33  82.85-85.01 s  [p3c]  (no line)
STORY: calm beat: the shadow stands still on the paper; the girl and grandma breathe.
THREAT SIGN: the shadow at the door centre (coat + shoulders), unmoving.
BEFORE NEXT BEAT: everything still, 0.6 s ("is it over?").
WHERE: S3 home inside, H-DOOR as shot 30 (threat .7), the shadow at the door centre (td 0, still). Girl at S.at.girl, yaw 180, preset
  girl0 (no candy now). Grandmother at (7690,4520), yaw 180.
LOOKS: both at the shadow.
ACTING: both A.stand idle; breath x 1.4 easing to x 1 by 84.4 (they breathe out); no other move.
PROPS: bar across; gapSliver candy 0.
CAMERA: hold.
LIGHT/LOOK: BLUE, threat .70.
SOUND: one string, held.
NOT: no shadow motion at all (td 0, x fixed) until shot 34.
CHECK: identical shadow px on every frame.

SHOT 34  85.01-88.05 s  [p3c]  (L24 at 86.45: "Am I pretty?", W behind the paper, speech 86.45-87.18; black from 87.45)
STORY: [I9] the shadow on the paper door bends down from the waist to the girl's height, scissors in silhouette: "Am I pretty?" SNIP. Black.
THREAT SIGN: the shadow bending until its head, hair hanging, faces the girl's head through the paper; the shears rise open.
BEFORE NEXT BEAT: SNIP shut at 87.35, then black at 87.45 (0.60 s of black to END 88.05, the music tail).
WHERE: S3 home inside, KH.home(null, t, { view: KW.viewAt(t, beats) (H-SHADOW + KW.PUSH[34] F 1300 -> 2300, smoothstep 85.01-87.45),
  threat: 1, pendant: 0, glow: 1, bar: 1 }) (paper 675-1351 at F 2300; girl head 540,953 -> 948, k 87 -> 154; calc).
  Girl at S.at.girl, yaw 180 (back to the lens, her head in front of the paper centre), preset girl0, STILL pose.
  Grandmother at (7690,4520), yaw 180 (out of frame right by F ~1700).
  Shadow: KC.doorShadow(her, t - 85.01, at, { clip, drop: 0.20, snipAt: 70, dir: -1 }) (40 f bend 85.01-86.34; the head with its
  hanging hair lands at 4.5 - 0.2 = 4.3 hh x 1.02 = the girl's head height; the shears rise open before the face; snip at 70 f =
  shut 87.34-87.44). at.k = the paper k x 1.02 per frame (the push changes it).
  FABLE-CHECK 7 STAGING: from 1.3 s (86.31) the clip rect's bottom is her hem line on the paper (no legs on the paper).
LOOKS: the girl at the shadow's face (still).
ACTING: the girl: A.stand idle frozen (breath x 0.3); no other move. The shadow per doorShadow.
PROPS: bar across; gapSliver candy 0.
CAMERA: push F 1300 -> 2300 (smoothstep 85.01-87.45); at 87.45 the frame goes black (a full black rect over everything, captions off).
LIGHT/LOOK: BLUE, threat 1.0; the paper the only light; the girl's head a dark silhouette against it.
SOUND: SNIP 87.35 (loud, dry), cut to black on it (black 87.45); the music tail to 88.05.
REF: design/ref/key-I9.small.jpg.
NOT: no mouth (shadow); the shadow never crosses the girl's head silhouette (it is behind the paper: drawn before S.paper and the girl);
  no fade (a hard cut to black).
CHECK: strip 85.0/85.7/86.3/86.5/87.0/87.34/87.40/87.50: bend done 86.34, head at the girl's head height, SNIP shut 87.34-87.44, black 87.45.
```
