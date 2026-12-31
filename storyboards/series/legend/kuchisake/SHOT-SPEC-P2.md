# Kuchisake-onna: shot spec PART 2 (shots 13-24, 26.01-61.30 s at 1x) for the slice builders (spec helper, 10 Dec 2026)

Slices: **p2a = shots 13-15**, **p2b = shots 16-18**, **p2c = shots 19-21**, **p2d = shots 22-24** (SLICES.md).
The "Rules for every shot" at the top of SHOT-SPEC-P1.md apply to every block here (times, mood first, frame call order per lib,
`at` placement and k, mouths, caption-safe zone, light, Jonny's hard rules, FABLE-CHECK staging). If anything is missing or two
lines disagree: STOP and ask. (calc) = computed with KW.camera on the plan; re-measure, log, tune <= 10 %.

**The woman's candy clock (shots 22 + 24, one function in p2d):** `pickT(t)` maps board time to the kneelPick time so candy k
enters her cupped hand at its count word. kneel start ks = 46.30 (down 0.5 s, `o.down` default); per candy 0.8 s (24 f, header).
Cup moments c1..c7 = 47.60, 48.40, 49.20, 50.19 (L16 "One", then max(word, previous + 0.8): the 0.50 / 0.79 gaps of the real take
are shorter than 24 f, so "two" and "three" lead their candy by 0.30 / 0.31 s), 57.60 ("five"), 58.63 ("six"), 61.13 ("seven"). Candy k's cycle runs over [c_k - 0.8, c_k]; between cycles the move time is frozen at the end of the last cycle
(she holds the candy in the cup, head still, hair moving). `pickT(t) = t < ks + 0.5 ? t - ks : 0.5 + 0.8 * (k - 1) + clamp(t - (c_k - 0.8), 0, 0.8)`
with k = the current or last cycle. `KC.kneelPick(her, pickT(t), { n: 9, dir: -1 })` (n 9 so no end freeze before 61.2).
FABLE-CHECK 3 STAGING: if the per-candy dip fails the limb gates, C-KNEEL (22) holds the kneel rest pose after the 0.5 s down (head
tips 8 deg left / right on each count word instead) and the pinches are shown only in C-HANDS (24). STOP and report which applies.

```
SHOT 13  26.01-28.01 s  [p2a]  (L09 at 26.20: "You're... average.", K, speech 26.24-27.84; "Your" 26.20-26.53, "AVERAGE" 26.53-27.82)
STORY: two-shot: face to face with the unmasked woman, the girl says the one thing grandma told her: "average".
THREAT SIGN: the woman bent over her, unmasked (slit grin), open shears low between them.
BEFORE NEXT BEAT: "average" said, the girl's mouth closed, 0.15 s.
WHERE: S1 street, view A-TWO (side view; mask8 513,1007, face8 648,1018, k ~138; calc). Woman: KC.bend(her, 9, { dir: 1, u: 1,
  carry: "low" }) held, yaw 90 (faces screen right), placed with KC.atForHead(..., [513, 1007 - 0.12 * 138]).
  Girl at S.at.girl8 (feet 5050,-20, px 652,1612), k = S.at.girl8.k (~143), yaw -90 (profile facing screen left), preset girlL.
  NOTE: the design puts the girl at girl8 (road) in 8, 12, 13 and at the wall (girl9) in 9: follow each shot's anchors.
LOOKS: the girl looks up into her eyes (nod -8, iris up); the woman looks at the girl (look 0).
ACTING: Girl: A.stand idle (tc = t), still pose; pose.expr = { state: "talk", talk: x.talk("L09", t) } while > 0.03, else "fear";
  head nod -8. Woman: bend held, st = { ...s.st, face: 3, mask: 1, shears: { ...s.st.shears, open: 55 } } (face 3 is her state since
  shot 11, not a beat here: no face change at k 138, FABLE 6); hair sway.
PROPS: shears (the move's, open 55; k 138 = the act limit 138, CHECK they read). Candy bag on the girl's strap ("strap", n 9).
CAMERA: hold.
LIGHT/LOOK: LAST, threat .80; L3 overhead rims both heads.
SOUND: the music STOPS at 26.01 (silence under the line).
NOT: no teeth, no slit opening (face 3 fixed); no girl limb move; no hanging free arm on the woman (FABLE 2a is a lib fix, pending).
CHECK: x.face both (k < 200): face centres ~1007 / ~1018, outside 200-640; the girl's mouth moves on both words.

SHOT 14  28.01-29.91 s  [p2a]  (L10 at 28.15: "Nobody had ever said that to her.", N, speech 28.15-29.75)
STORY: [I5] the woman freezes; her head tilts too far to one side; the shears stop half open.
THREAT SIGN: she towers in frame, head rolled 42 deg, shears half open.
BEFORE NEXT BEAT: the tilt held still (only the hair moves) 0.8 s, the slow blink done.
WHERE: S1 street, view KW.view("A-TALL", { F: 1300 }) (head 540,1021, k ~242; calc). Woman at S.at.she10 (feet 5000,-47), k = S.at.she10.k.
  DEPARTURE: she was bent in shot 13 (A-TWO anchors) and is upright here: A-TALL is a front view and the bend is side-only, so the
  rise happens in the cut (no hem swing: she is frozen).
LOOKS: at the lens (= the girl) look 0, unblinking until the slow blink.
ACTING: s = KC.tilt(her, t - 28.16, { side: -1, yaw: 0, carry: "low", open: 30 }) (roll 38 in 5 f from 28.16, creeps +4 over 45 f,
  slow blink at 30 f = 29.16, everything else frozen; yaw 0 = the proven tilt view, creature-faces KF 440); st = { ...s.st, face: 3,
  mask: 1 } (the tilt would blend to face 5: not at k 242; the confused face is shot 15's beat at k 520).
PROPS: shears in the low carry, open 30 ("half open"), never moving.
CAMERA: hold.
LIGHT/LOOK: LAST, threat .60; L3 just above frame top, hard top rim.
SOUND: one held string from 28.01 (the music returns as a single string).
NOT: no other motion than the roll, the hair and the blink; no face 4/5 at this k; shears do not snip.
CHECK: strip 28.0/28.2/28.4/29.2/29.9: roll 0 -> 38 by 28.33, 42 by 29.8; x.face head >= 640 + 121 = 761 (~1021).

SHOT 15  29.91-31.51 s  [p2a]  (L11 at 30.10: "Average...?", W, speech 30.10-30.75)
STORY: her face close, the slit grin gone slack with confusion: "Average...?"
THREAT SIGN: her unmasked tilted face fills the frame.
BEFORE NEXT BEAT: the confused face held 0.6 s after the word, the slow blink of the tilt clip not repeated.
WHERE: S1 street, view KW.view("A-UNMASK", { F: 2800, cy: 1075 }) (as shot 11: head ~540,906, k ~520 >= 513, FABLE 6). Woman as 14.
  DEPARTURE: STORY "the girl slips past behind her": this view looks up 38 deg (no ground in frame), so the slip-past is shown at the
  start of shot 16 (she runs from behind the woman).
LOOKS: at the lens, eyes round (face 5), look 0 -> 0.3 at 31.0 (her eyes slide as if the girl moved).
ACTING: s = KC.tilt(her, t - 28.16, { side: -1, yaw: 0, carry: "low", open: 30 }) (continues: same pose as the end of 14);
  st = { ...s.st, face: 5, mask: 1, jaw: 0.3 * x.talk("L11", t) } (face 5 "confused" from the cut, its lips move with the word; the slit
  does not open: no face 4 here).
PROPS: shears off frame.
CAMERA: hold.
LIGHT/LOOK: LAST, threat .50.
SOUND: (none named; the string holds).
NOT: no face 4, no teeth row; no head move except the tilt creep; the mask stays under the chin (mask 1).
CHECK: x.face head >= 900; with face 5 + mask 1 the slit stays visible (if face 5 hides it, STOP and ask); lips move on the word.

SHOT 16  31.51-33.89 s  [p2b]  (L12 at 31.65: "It only stops her for a moment.", N, speech 31.65-33.23)
STORY: low on the street: the girl runs; from behind, the woman's long shadow slides over the road and past her feet.
THREAT SIGN: the woman back-lit by L3 gliding after her; her shadow, shears raised, sweeps past the girl's feet at ~31.99 and on
  to the lens; snip, snip, closer.
BEFORE NEXT BEAT: the shadow tip at the frame bottom (past the lens), the road empty of the girl, 0.3 s.
WHERE: S1 street, view KW.view("A-SHADOW", { cy: 1230 }) (cy +270 so her head stays out of the caption band; calc).
  Girl: feet (5900, 60) at 31.51 -> (6080, -110) at 32.60 linear (she slips out from behind the woman and runs past the lens on the
  screen-right side), k = S.k(x, y) (80 -> ~125 at the frame edge), drawn while on frame (off by ~32.4).
  Woman: KC.stand(her, u, { yaw: 0, carry: "out" }) (faces the lens; shears raised out to the side, as her shadow shows them), feet
  (wx, 10), wx = 5500 + 118 * (t - 31.51) (a glide, NO walk / run cycle, DESIGN 3 "shadow only"), k = S.k(wx, 10) (~37 -> ~59);
  st.hem = 0.12 and st.lag = [0, 0.2] (coat and hair trail the glide). Her face is back-lit (dark).
LOOKS: the girl looks ahead (screen right); the woman at the girl.
ACTING: Girl: G = actor(girlL, { dir: 1 }), A.run(4), tc = t - 31.51 + 1.6 (in stride), yaw from the clip. Woman: stand idle frozen
  except hair; shears snip with the cues: open = KC.snips(t, [32.20, 32.75, 33.30]).
PROPS: the ground shadow, drawn after S.back, before the people: KC.shadow(her, u, { x: feet px, y: feet px, k }, { ang, len,
  flat: 0.9, open: KC.snips(t, [32.20, 32.75, 33.30]), dir: 1 }) where the tip = the plan point L3 + (head - L3) * 460 / (460 - 186)
  (DESIGN-SETS 2 shadow rule: L3 = (5000,-130,460), her head (wx, 10, 186)) projected: ang = screen angle feet -> tip, len = |tip -
  feet| px / (7.8 * k). The tip passes the girl's feet at ~31.99 (calc; if not, shift the woman's START x only) and the lens at ~32.8.
CAMERA: hold.
LIGHT/LOOK: LAST, threat .85; L3 behind her (the extra L3 road wash, FINDINGS K5); the shadow #1a1730 at .8 on roadLit (dark on pale).
SOUND: snip_far 32.20, 32.75, 33.30 (closer each time); the girl's feet.
NOT: no run cycle for the woman; the girl never above k 125 (stop drawing her when off frame); the shadow shears attached to the
  shadow hand (FABLE 7 lib fix pending: if detached, report).
CHECK: x.face: woman head ~707-851 and girl head ~774-852 (k < 200: outside 200-640); tip crosses the girl's feet ~31.99.

SHOT 17  33.89-37.13 s  [p2b]  (no line)
STORY: the girl in the phone box slams the glass door, puts a coin in, dials; through the glass, at the corner, the woman stands with her head still tilted, then straightens.
THREAT SIGN: the woman at the corner seen through the W glass, head tilted, from frame 0.
BEFORE NEXT BEAT: the woman upright again, staring at the box (36.40), 0.7 s.
WHERE: S2 box corner, KB.box(null, t, { view: "P-OUT", door, receiver: 0, fog: 0, light: L }) (box 466, 641-1499; calc).
  Girl INSIDE at S.at.girlInside (feet 7950,-310), k = S.at.girlInside.khh (~101), yaw 90 (profile facing screen right = the phone
  on the N wall), preset girlL. Woman BEYOND the box at feet (7410,-216) (she17, head 372,877, k ~42), yaw 0 (faces the box).
LOOKS: the girl at the phone (down at the dial); the woman at the girl.
ACTING: door: 0.6 -> 0 over 33.89-34.05 (the slam). Girl: G = actor(girlL, { dir: 1 }), A.stand to 34.50, then A.reach(2.6) tc = t - 34.50
  (the screen-side arm to the phone: coin 34.95, dial 35.40; the arm stays out), expr "fear". Woman: tilt held: s = KC.tilt(her,
  t < 36.20 ? 1.5 : Math.max(0, 0.167 - (t - 36.20)), { side: -1, yaw: 0, carry: "low" }) (rolled 42 deg; at 36.20 she snaps upright in
  5 f), st.face 3, mask 1.
PROPS: the pink phone (the box's, receiver hung: FABLE "the handset only hung or in her hand"); candy bag on the girl's strap.
CAMERA: hold.
LIGHT/LOOK: BOX, threat .60; tube 1 (box), L4 at the corner lights the woman (she stands in its pool).
SOUND: slam_box 34.05, coin 34.95, dial 35.40 (rotary).
NOT: no handset shown alone; the girl's face not covered by a mullion (h 90 / 180); the woman never walks.
CHECK: reach pops at k ~101 (gates); the woman visible through the glass every frame.

SHOT 18  37.13-39.04 s  [p2b]  (L13 at 37.25: "Grandma! She's here!", K, speech 37.25-38.88)
STORY: close, receiver at her ear, crying: "Grandma! She's here!"
THREAT SIGN: ON the shot: a far snip at 37.95, between "Grandma!" and "She's here!" (the woman is outside, unseen).
BEFORE NEXT BEAT: "here!" said, her mouth trembling closed, 0.15 s.
WHERE: S2 box, KB.box(null, t, { view: "P-CLOSE", receiver: 1, door: 0, light: L }) (camera inside the box; face 540,960 k ~459; calc).
  Girl at S.at.girlInside, k 459 (STILL pose only), yaw 35 (3/4 facing screen right), preset girlL; the receiver at her FAR ear,
  behind her head, the holding arm hidden (STAGING: no approved phone-hold action; FABLE "handset only in her hand or hung").
  The box draws the receiver in S.mid (under the girl): CHECK it sits at the far ear; if at.ear is the near ear, STOP and ask.
LOOKS: past the lens (eyes wet, look -0.3), then down.
ACTING: A.stand idle (breath x 1.6, sob), pose.expr = { state: "talk", talk: x.talk("L13", t) } while > 0.03, else "fear"; blink 38.95.
PROPS: receiver + curly cord (box lib).
CAMERA: hold.
LIGHT/LOOK: BOX, threat .60; the tube right above: cold top light, her face lit from above.
SOUND: snip_far 37.95; her breath.
NOT: no hand drawn (the receiver hand is behind the head); no handset across her face.
CHECK: x.face head ~960 >= 640 + 230 = 870; mouth on both words.
```

```
SHOT 19  39.04-42.14 s  [p2c]  (L14 at 39.20: "The candy I gave you. Throw it. All ten!", G, speech 39.22-41.93)
STORY: grandma at home in warm light at her phone, dead serious, tells her to throw the candy: all ten.
THREAT SIGN: ON the shot: a faint snip down the line at 41.98 (after "ten!"), the cue into shot 20.
BEFORE NEXT BEAT: "ten!" said, her mouth set hard, 0.2 s.
WHERE: S3 home inside, KH.home(null, t, { view: VH19, threat: -.3, pendant: 1, bar: 0 }). VH19 replaces the H-PHONE placeholder:
  { C: [7760, 4570, 128], yaw: 97.8, pitch: 1.5, F: 1437, cx: 540, cy: 960 } (calc: her head 666,884, k ~326; the phone off frame left).
  Grandmother at S.at.grandPhone (feet 7735,4680), k = S.at.grandPhone.khh, yaw -90 (profile facing screen left = east, at the phone).
LOOKS: at the wall / phone (ahead, screen left), never at the lens.
ACTING: A = actor(gran, { dir: -1 }), A.stand idle (tc = t), still; pose.expr = { state: "talk", talk: x.talk("L14", t) } while > 0.03,
  else "calm" with a hard set mouth; one slow nod (head nod +6) on "Throw it" (40.55-40.85).
PROPS: KP.prop("blackPhone", ...) at S.at.phone, receiver "ear" with `ear` set to her FAR (right) ear, so the receiver lies behind her
  head and the hand is hidden (no approved phone-hold action); the curly cord runs off frame left to the phone. KP calendar behind her.
CAMERA: hold.
LIGHT/LOOK: HOME warm, threat -.3 (the only warm shot before 25): pendant 1, pool on her shoulder side.
SOUND: snip_far 41.98 (thin, through the phone line).
NOT: no hand on the receiver drawn; no girl; nothing cold in frame.
CHECK: x.face head ~884 >= 640 + 163 = 803; profile mouth moves on every word.

SHOT 20  42.14-44.04 s  [p2c]  (L15 at 42.60: "Am I pretty?", W, speech 42.60-43.35)
STORY: [I6] the side glass: the slit grin presses against it from outside, breath fogging the pane: "Am I pretty?"
THREAT SIGN: her face on the glass fills the frame; her shears raised beside her head.
BEFORE NEXT BEAT: the SNIP on the glass (43.65) and the fog spreading, 0.3 s.
WHERE: S2 box, KB.box(null, t, { view: KW.view("P-GLASS", { F: 1750, cy: 1325 }), press: "W", fog, fogFace: "W", light: L })
  (FABLE 6 STAGING: head >= 400 px wide -> F 1750, k ~515; cy 1325 puts the head centre at ~900 for the caption; calc grin 543,1062).
  Woman OUTSIDE, drawn after S.glass: KC.stand(her, u, { yaw: 0, carry: "up" }) (front, the proven face view), placed with
  KC.atForHead so her head centre goes from (543, 860) at k 440 (20 cm back from the pane) at 42.14 to (543, 900) at k 515 (on the pane)
  at 42.40 (ease: she presses in).
LOOKS: into the box = into the lens (look 0).
ACTING: st.face 3 (grin) to 42.60; on the line st.face = 3 + clamp(1.4 * x.talk("L15", t)) (face 4 on the voice: the second and last
  face-4 line, rule 7); face 3 after 43.35 (grin held 42.14-44.04 = 57 f >= 24 f). Shears ("up" carry, beside her head): open 55,
  open = KC.snip(t - 43.55) (shut 43.55-43.65 against the glass).
PROPS: glass fog: fog = 0.2 + 0.8 * ease((t - 42.40) / 1.0) + 0.15 * x.talk("L15", t) (breath with the words), fogAt = the grin point.
CAMERA: hold.
LIGHT/LOOK: BOX, threat .95; the tube behind the lens lights her face flat and cold through the glass; reflection bands of the lib over her.
SOUND: glass_press 42.40; SNIP 43.65 (on the glass).
REF: design/ref/key-I6.small.jpg.
NOT: no teeth outside the line; the glass layer never drawn over her (she is OUTSIDE: after S.glass); no girl in frame.
CHECK: strip 42.1/42.4/42.7/43.0/43.4/43.7/44.0: press by 42.40, face 4 peaks on the voice; x.face head >= 897.

SHOT 21  44.04-46.20 s  [p2c]  (no line)
STORY: the girl cracks the door, rips the bag off her strap and throws: amber candies scatter across the street.
THREAT SIGN: the woman still at the W pane, seen through the box behind the girl; her head snaps toward the candies at 45.35.
BEFORE NEXT BEAT: candies flying past the lens and the woman's head turned, 0.3 s.
WHERE: S2 box, KB.box(null, t, { view: "P-THROW", door, light: L }) (door 580, 770-1291; calc girl feet 523,1266 k ~57).
  Girl INSIDE at S.at.girlInside, k = S.at.girlInside.khh (~57), yaw from the reach clip, dir -1 (toward the door, screen left-front).
  Woman BEYOND the box at the W pane (feet 7880,-320), k = S.k(7880,-320), KC.stand(her, u, { yaw: 0 -> -90 at 45.35 (cut-free snap
  in 4 f: draw yaw 0 before, -90 after, the hair lags), carry: "up" }).
LOOKS: the girl at the street through the crack; the woman at the girl, then at the candies (45.35).
ACTING: door 0 -> .25 (cracked) 44.30-44.60. Girl: A.reach(2.6), tc = t - 44.60 (arm out through the crack; DESIGN default: no
  approved throw = reach + the candies fly); the bag goes from the strap ("strap") to her reach hand ("hand") at 44.70 and is "empty"
  in that hand after 45.10.
PROPS: candies: KP.prop("candyScatter", ...) with st.origin = [7930, -240] (the door crack; flight only, t = s from 45.10, proj =
  world project, wet 0, lit .4), 9 candies leaving at h 100, flying toward and past the lens; their rest points in shot 22 come from the
  DEFAULT origin [7480, 20] (a cut: the flight here, the landing there). Bag: KP candyBag at the reach hand px (the stock hand log for
  owner "girl"; if no hand px is exposed, STOP and ask).
CAMERA: hold.
LIGHT/LOOK: BOX, threat .70; L4 at the corner (candies catch it: lit .4).
SOUND: throw 45.10, candies_clatter 45.25 (scatter on asphalt).
NOT: no throwing arm swing (not approved); no candy bigger than 40 px at the lens (cull depth < 60).
CHECK: reach pops (gates, k ~57); 9 candies visible 45.10-45.60; the woman's head turn readable through the glass.

SHOT 22  46.20-50.95 s  [p2d]  (L16 at 47.60: "One, two, three, four.", W whisper, words 47.60 / 48.10 / 48.89 / 50.19, end 50.68)
STORY: [I7] under the streetlight the woman drops to her knees and picks the candies up one by one, counting; the girl runs out behind her.
THREAT SIGN: the woman kneeling centre frame, shears laid open by her knee; the count.
BEFORE NEXT BEAT: candy 4 in her cup on "four", candy 5 pinched, 0.3 s.
WHERE: S1/S2 corner (KB.box, view C-KNEEL; she 579, 696-1216, k ~94; calc). Woman at S.at.kneel (feet 7450,0), k = S.at.kneel.khh,
  KC.kneelPick(her, pickT(t), { n: 9, dir: -1 }) (yaw -70: faces screen left, away from the girl). Ground candies: the move's
  `candies` (where "ground": [x + dx * k, y - dy * k]; "pinch" / "cup" through o.held) for candies 1-4, plus candies 5-9 at their
  candyRest(i) points (default origin [7480, 20]) drawn on the road.
  Girl: feet (7920, -200) at 46.60 -> (7640, 230) at 48.40 linear (runs from the box door behind the woman into the lane mouth),
  k = S.k(x, y) (<= 60), dir 1, drawn only while on frame; she never overlaps the woman's head px.
LOOKS: the woman at each candy as she lifts it to her eye (head tips 8 deg left / right, the move); the girl ahead (the lane).
ACTING: woman per pickT (P2 top): kneel down 46.30-46.80; cups 47.60 / 48.40 / 49.20 / 50.19; st.face 3, mask 1, st.jaw =
  0.3 * x.talk("L16", t) (k 94: lips only). FABLE 3 STAGING applies (see P2 top). Girl: G = actor(girlL, { dir: 1 }), A.run(6),
  tc = t - 46.60 + 1.6.
PROPS: candies KP.prop("candy", ..., { wet: 1, lit: .5 }); shears laid open by the knee (the move's st.shears.laid).
CAMERA: hold.
LIGHT/LOOK: BOX (corner), threat .60; L4 pool around her (the candies glint in it); box tube far left (224,706).
SOUND: the whispered count (L16) = a clock; taiko under it.
REF: STORY I7.
NOT: no candy in two places at once (a picked candy leaves the ground list); no girl bigger than k 60; no woman stand-up.
CHECK: strip on each word: the candy enters the cup at 47.60 / 48.40 / 49.20 / 50.19; x.face woman head ~809 (k 94: outside the band).

SHOT 23  50.95-57.50 s  [p2d]  (L17 at 51.10: "In 1979, police in Japan patrolled the streets after dark, because so many children
                                  swore they had seen her.", N, speech 51.10-57.31)
STORY: tracking behind the girl running home down the dark lane to the lit house far ahead.
THREAT SIGN: ON the shot: snip_far 54.30 behind her; she glances back at 54.40 (nothing there).
BEFORE NEXT BEAT: the lit door ahead visibly nearer, the girl at frame centre, 0.3 s.
WHERE: lane, KB.lane(null, t, { view, light: L }) with view = KW.shotBeats(x.T, { g23: [400, 2040] }) R-LANE tracking (C = [7600,
  y - 300, 120]) with F 1150 instead of 1400 (DEPARTURE, FINDINGS K2: a run at k 120 is over the pop range; k ~99; calc).
  Girl feet (7600, gy), gy = 400 -> 2040 linear (250 cm/s), back to camera (yaw 180 from the run clip), k = S.at.laneGirl.khh at her y.
LOOKS: ahead (the door); 54.40-54.67 head yaw +60 back over her shoulder, then ahead.
ACTING: G = actor(girl0, { dir: 1 }), A.run(16), tc = t - 50.95 + 1.6 (in stride), yaw 180 (her back); bag: none (thrown): preset girl0
  (cheek "off" on a back view; the candy is still in her mouth, unseen).
PROPS: none (the bag is gone).
CAMERA: tracking (C.y follows her y), no other move.
LIGHT/LOOK: LANE, threat .70, luminance 22-26 %; moonlight pools every 520 cm (FINDINGS K6); L5 tube + the lit door ahead (540, ~960).
SOUND: taiko + feet under the narrator; snip_far 54.30.
NOT: the girl never above k 110; no house door bigger than the design (door 540, 958-1032 at the default y: grows as she nears).
CHECK: run pops (gates) at k ~99; 6.06 s posted of tracking (not a held framing: the set moves).

SHOT 24  57.50-61.30 s  [p2d]  (L18 at 57.60: "...five... six... seven...", W whisper, words 57.60 / 58.63 / 61.13, speech to 62.36)
STORY: close on the woman's hands: candies into her palm, one after another.
THREAT SIGN: her pale mitten hands and the candies filling her palm; the count.
BEFORE NEXT BEAT: candy 7 in the cup on "seven" (61.13), 0.17 s.
WHERE: corner road, KB.box(null, t, { view: KW.view("C-HANDS", { F: 3120 }), light: L }) (FABLE STAGING "C-HANDS at k >= 32 px/cm so a
  candy is 70 px+": F 3120, palm at 540,915; calc). The body is NOT drawn (it is around the lens: cull < 60): two attached arms.
  Near (pinching) arm: attachedArm({ root: { edge: "top", at: 0.30 }, hand: wrist per the pick cycle, pose: "pinch", scale ~1.6,
  sleeve KC.COL.coat, skin KC.COL.skin }); far (cup) arm: attachedArm({ root: { edge: "top", at: 0.85 }, hand: (720, 700) still,
  pose: "open" palm up, sleeve / skin as above }).
LOOKS: none (hands only).
ACTING: pick cycles from pickT (P2 top): candy 5 ends in the cup at 57.60, candy 6 cycle 57.83-58.63, candy 7 cycle 60.33-61.13; within a cycle (24 f): f0-6 the
  pinch hand drops from the top to the candy on the road (its candyRest px), f6-14 lifts it up out of the frame top (to her eye),
  f14-24 comes back down over the cup and drops it in. Still between cycles (the cup hand never moves).
PROPS: KP.prop("candy", x, y, 32 px/cm, { wet: 1, lit: .6, sq: .7 }) for the road candies (from candyRest), the pinched one (at the
  pinch point) and the cup ones (5, 6, 7 lying in the palm, sq .5).
CAMERA: hold.
LIGHT/LOOK: BOX (corner), threat .80; L4 pool: warm light on the candies, the road dark around.
SOUND: the count (L18) close and dry; each candy a tiny click into the palm (57.60, 58.63, 61.13).
NOT: no hand without its arm; no third arm; no face; no candy smaller than 70 px.
CHECK: candy width >= 70 px; armcheck on the two attached arms; candies 6 / 7 in the cup at 58.63 / 61.13.
```
