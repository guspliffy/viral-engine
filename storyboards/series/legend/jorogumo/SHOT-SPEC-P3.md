# Jorōgumo: shot spec PART 3 (shots 30-39 + Departures, 66.75-93.45 s at 1x) for the slice builders (spec helper H1, 11 Dec 2026)

Slices: **p3a = 30-33**, **p3b = 34-36**, **p3c = 37-39** (SLICES.md). Rules for every shot: SLICES.md "Rules for every shot" (home frame order,
the act-3 plan, the END spots FK / GK, yawIn, reframe, mouths, caption zone, light, thread). Times from timing.json. View objects are H1's own
cameras (KW.camera, calc 11 Dec; people points are head / foot estimates: re-measure, tune <= 10 %, else report). The V38 family shares one
camera C [7410, 4680, 160], yaw 1.5, pitch 7.8 (west of the pair, behind the father): only F / cx / cy change.
From 32 to 39: the father kneels at FK (embrace, one knee, plan facing 50; her head on his right shoulder), the girl in his arms (her near foot wears the WET red sandal:
`JP.prop("sandal", ..., { state: "onFoot", wet: 1 })` from her foot's own points every frame), grandma kneels at GK (plan facing 180) with her
LEFT hand on the pull-cord bead (`reachTo(Agr, kneelState, "L", () => bead px, { step: false })`; KH o.cordLen 25 -> bead (7600, 4650, 159)).
The axe lies on the tatami at (7480, 4775, 35) (`JP.prop("axe", ..., { state: "lying" })`) from 32 on (he dropped it on the cut).

## Shots 30-39

```
SHOT 30  66.75-69.15 s  [p3a]  (no line; tatami drag; breath scramble)
STORY: I11: moon-blue through the shoji: the girl dragged feet first across the tatami, clawing at the mats, toward the black corner by the door;
  her father scrambles after her.
THREAT SIGN: the taut thread from her ankle up to the dark ceiling corner, the black corner swallowing the light.
BEFORE NEXT BEAT: her feet at the edge of the black wedge, his last stride, 0.15 s.
WHERE: KW.VIEWS["H-WIDE"] with JH night 3 lamp OFF (pendant 0, KLK th 0.95, glow 0.6, corner 1, futons 1, quilts { F: "empty", K: "empty",
  G: "on" }). Calc in H-WIDE: the girl's start feet (7640, 4690) ~(700, 1090) k 55, the corner (7800, 4600) ~(870, 1047) k 42, the bead
  (647, 837). Girl (palenight): `dragFeetFirst(Ag, t, { toward: corner px, speed: 1.6 hh/s })` from her futon foot toward the corner
  (Departure 13: she turned prone in the black of 29); feet reach the wedge edge at u 2.40. The thread: `TH.thread([TH.ankleOf(girl, pose,
  "near") top, CTC], "taut", t, { k: 3 })`, CTC = (7790, 4415, 262) (the NE ceiling corner above the JH dark corner) (the ceiling corner above the dark corner: she pulls from there, unseen),
  + loops on the near ankle (turns 3, wind 1). Father (Departure 9: up and holding the axe in the black): `Ad.run({ steps: 3 })` with dir +1,
  ENDING at (7690, 4680) standing at u 2.40 (the start = end - the clip's travel, calc it from the clip), the axe `carry` R.
ACTING: the girl claws (8 f a hand, the move's own), expr "scream" (no line); the father expr "fear". Moving clips at k <= 70: fine.
LIGHT: moon blue, the door glow; NO lamp; floorPool none. SOUND: tatami drag, breath, the score's low strings + taiko pulse.
NOT: no gore; nothing of the creature but the line. CHECK: the drag moves her by her move (no hand slide), feet first; the line on her ankle.

SHOT 31  69.15-71.75 s  [p3a]  (no line; axe chop + TWANG 70.25 full; drag again 70.80-71.60)
STORY: her legs, then her waist vanish into the black corner; he swings the axe down on the thread: TWANG; he pulls her back out by the arms.
THREAT SIGN: the black corner eating her body, the line rising out of it.
WHERE: two framings (cut 70.55).
  (A) 69.15-70.55 view H-CORNER (JH, corner 1): her body clipped by the corner polygon (JH exports it: clip = frame minus wedge): feet in at
      uA 0.15, waist at uA 0.50, then her drag speed -> 0 (she stops waist-deep). The line from her (hidden) ankle up to CTC leaves the wedge's
      top edge. The father: rest stand at (7690, 4680) (from 30), `Ad.strike()` STANDING from uA 0.43 (raise 8 f, wait 0.2, blow 6 f: impact at
      uA 1.10 = 70.25), the axe `holdProp(..., { turn: true })`; the chop point = the line's point at the axe head's height at impact (read the
      axe head from holdProp); at 70.25 `TH.thread(..., "snap", t, { snapAt: 70.25 })`: the upper end whips up into the dark, the lower end
      falls to the tatami (Departure 16: the line rises to the ceiling corner so the chop has a visible line). k <= 130.
  (B) 70.55-71.75 reframe(H-CORNER, sc, her hands' plan point, (540, 1200)) with sc = min(1.8, 130 / his k in H-CORNER): he kneels (Departure 9:
      on the cut), both hands `reachTo` her wrists (dragFeetFirst's hand points, t0 0.05, ramp 0.25) -> grip at uB 0.30; then `dragFeetFirst(...,
      { reverse: true, handsTo: his hand points })` pulls her 60 cm out of the dark over uB 0.35-1.10; her near foot comes OUT wearing the wet red
      sandal (onFoot, wet 1, from the frame it leaves the wedge; only if her feet are in frame).
ACTING: (A) the father expr "stern" -> "fear"; (B) the girl expr "fear", lids open, clawing stops at the grip.
CAMERA: (A) shake 10 px at 70.25 (4 f); (B) hold. LIGHT: moon blue. SOUND: chop + TWANG 70.25, drag 70.80-71.60.
NOT: no blood, no severed anything: the thread only. CHECK: strip 69.2 / 69.5 / 69.7 / 70.0 / 70.25 / 70.4 / 70.7 / 71.0 / 71.6: body
  edge follows the wedge, the impact frame is the snap frame, the hands grip (gap 0).

SHOT 32  71.75-73.55 s  [p3a]  (no line; cord click 71.85; relief string 71.90; drip from 72.60)
STORY: grandma pulls the lamp cord: light. He gathers the girl up; she presses her face into his chest. A drip starts somewhere.
THREAT SIGN: the black corner still dark beyond the lamp pool + the wet sandal on her foot (small: the plant).
WHERE: KW.VIEWS["H-WIDE"], JH relit: pull at u 0.10 (KH o.cord 0 -> 1 over 4 f), pendant 0 -> 1 over 3 f at u 0.13 (+ one 2-f flicker to
  0.6), cordLen 25, corner 0.6, KLK th -0.3. Calc: FK floor ~(544, 1134) k 61, GK ~(704, 1073) k 48, bead (647, 837), corner (870, 1047).
  Departure 9: the cut moved the pair from the corner to FK and grandma to GK. Father + girl: `embrace(Ad, Ag, u + 0.4, { phase: "kneel", yaw: 35 })`
  (yawIn(H-WIDE, FK, 50) = 60 calc; 35 keeps her head on his right shoulder; the header's kneel phase: arms open, she steps in, arms close = he gathers her), then "clutch" from its end;
  her face into his chest. drawEmbrace.
  Grandma: kneel held at GK, L hand on the bead (reachTo), the pull = the bead 4 cm down and back (her hand follows).
LIGHT: lamp pool floorPool (centre under the bulb, rx 330) under all three; bodyLight from the bulb. SOUND: cord click, relief string, drip.
CHECK: the light comes on in the frame the cord is pulled + 4 f; grandma's hand on the bead (gap 0); the sandal on the foot.

SHOT 33  73.55-76.65 s  [p3a]  (L17 at 73.70, G: "Tell me what you saw! Or it takes her!")
STORY: grandma on her knees at the lamp, crying, begging him to tell.
THREAT SIGN: the black corner behind her (calc ~(513, 1356), under her shoulder line) + her hand gripping the cord.
WHERE: V33 = { C: [7410, 4680, 160], yaw: 1.5, pitch: 7.8, F: 1680, cx: 873, cy: 1038 }: grandma's face (540, 1100) k 185, the bead
  (560, 817), the bulb (547, 309) (calc). Still pose (k 185): kneel held, L hand on the bead (reachTo held; a 2 cm tug on "takes" 76.12),
  R hand at her chest (reachTo her own chest point, touch { id: "gran" }).
ACTING: expr { state: "tearful", talk: x.talk("L17", t) }; head shakes 2 x 4 deg on "Or it takes her" (75.53-76.4).
LIGHT: lamp warm overhead; bodyLight from the bulb a .30 (the face never under the pool edge). SOUND: L17, drip.
CHECK: mouth on words, face outside y 200-640 (k 185: centre y >= 733), facecheck 0.
```

```
SHOT 34  76.65-79.05 s  [p3b]  (no line; music out 76.65-79.05; drop on the wrist 77.90)
STORY: I12: close, low, only for us: the girl's foot at the edge of his arm wears the little red sandal, wet; a drop falls onto his wrist and he
  wipes it on his trousers without looking.
THREAT SIGN: the wet sandal on her foot (the proof that this is not his daughter).
WHERE: two framings (cut 78.15).
  (A) 76.65-78.15 V34 = { C: [7430, 4650, 55], yaw: 26.6, pitch: -7, F: 1700, cx: 541, cy: 999 }: her near foot (7540, 4705, 70) at (540, 1000)
      k ~350 with the sandal (onFoot, wet 1: darker red, a glint line); faces above the frame top (calc). His near hand rests on his raised front
      knee beside her foot (`reachTo` onto his own knee-top point + 0.1 hh, held: a still pose); the drop: `JP` drop from the heel (t since
      formed: forms at uA 0.40), falls, lands on his wrist at 77.90 (uA 1.25: place it by its returned point; a tiny splash of 3 droplets
      0.1 s). Still poses only (k > 130): breath.
  (B) 78.15-79.05 V34B = { C: [7410, 4680, 160], yaw: 1.5, pitch: 7.8, F: 560, cx: 412, cy: 1077 } (k <= 130: his face ~(622, 986) k 119):
      he wipes the wrist on his thigh without looking: near hand reachTo from the knee to a thigh point 0.25 hh back over uB 0.05-0.40, back by
      uB 0.80; his head stays on hers (no head turn); her face in his chest.
LIGHT: lamp warm; the sandal's wet glint from the bulb side. SOUND: drip 77.90 (on the wrist), music out. NOT: no one looks at the foot.
CHECK: (A) the sandal sits ON the foot (strap between toes 1-2, sole under the foot) in every frame, the drop path ends on the wrist.

SHOT 35  79.05-81.85 s  [p3b]  (L18 at 79.15, K: "Papa... who is the lady?")
STORY: the girl lifts her face from his chest, small and scared, and asks.
THREAT SIGN: her face itself (normal eyes, but it came out of the dark) + the dark corner beyond grandma (frame left, calc ~(40, 1328)).
WHERE: V35 = { C: [7410, 4680, 160], yaw: 1.5, pitch: 7.8, F: 945, cx: 242, cy: 1149 }: her face rests at (560, 1020) k 265 (calc), the father's
  head (back 3/4: yawIn 139 calc ~ embrace "overShoulder" 155) ~(624, 974). `embrace(..., { phase: "headUp", yaw: "overShoulder" })` from u 0.10 (12 f): her head lifts from his chest and rests
  on his shoulder facing us (~30 deg off the lens, calc). Still pose after (k 265).
ACTING: expr { state: "fear", talk: x.talk("L18", t) } (normal eyes, NOT black); one blink at u 1.0 (in the gap after "Papa").
LIGHT: lamp warm; bodyLight from the bulb (frame left). SOUND: L18, soft koto low.
CHECK: face centre y >= 640 + 0.5 k (= 773); mouth on words; facecheck 0; no black yet.

SHOT 36  81.85-85.55 s  [p3b]  (L19 at 82.00, F: "Just a woman... I saw in the waterfall."; cut 84.50 on "waterfall")
STORY: he strokes her hair, gently, and tells her; on "waterfall" cut to grandma's face going white, her hand still on the lamp cord.
THREAT SIGN: (A) the girl's head on his shoulder with the wet sandal on her foot in frame (calc foot ~(505, 1495)); (B) grandma's horror.
WHERE: two framings (cut 84.50).
  (A) 81.85-84.50 V36 = { C: [7560, 4885, 150], yaw: -100.8, pitch: -4.6, F: 800, cx: 440, cy: 1061 }: his face (440, 1060) k ~127, 3/4 front
      (embrace yaw 35); the girl's back of head on his shoulder (stock yaw -126); grandma at the lamp ~(888, 1233) with the bead (calc).
      `embrace(..., { phase: "stroke", yaw: 35 })` (yawIn 29 calc; her head on his right shoulder, nearer the camera): the phase's own timing (2.9 s: hand leaves 0.9 s, strokes 2 x 18 f, returns 0.7 s) from uA 0. His mouth: { state: "talk", talk:
      x.talk("L19", t) }, "calm" (tender) between words.
  (B) 84.50-85.55 V36B = { C: [7410, 4680, 160], yaw: 1.5, pitch: 7.8, F: 2100, cx: 956, cy: 1103 }: grandma's face (540, 1180) k 231, her hand
      on the bead (564, 827) (calc). Still pose: expr "fear" (eyes wide), mouth open 0.25 (talk 0.25 constant, no sound); "going white"
      (Departure 14) = `bodyLight(gran, pose, at, { from: bulb px, col: "#5F6FB0", mode: "multiply", a: 0 -> 0.25 over 12 f })`.
LIGHT: lamp warm. SOUND: soft koto 81.85; L19 (his last word "waterfall" 84.52-84.92 runs over B).
CHECK: (A) his mouth on words, the stroke hand on her hair (no pass-through), face outside the band; (B) face centre y >= 756.

SHOT 37  85.55-87.15 s  [p3c]  (no line; TWANG 85.60 soft, "from everywhere")
STORY: close over his shoulder: the girl's cheek on it, facing us; her eyes are all black.
THREAT SIGN: the black eyes, from the first frame.
WHERE: V37 = { C: [7410, 4680, 160], yaw: 1.5, pitch: 7.8, F: 1085, cx: 155, cy: 1189 }: her face (520, 1040) k 304, his head (back) ~(594, 988)
  (calc). `embrace(..., { yaw: "overShoulder" })` held (the stroke over); `J.falseGirl(girl, { eyes: 1, smile: 0 })` from the first frame
  (cut in, never faded: DESIGN "black when 37 cuts in"): her OWN eye outline at her yaw, level, not enlarged, one glint, lid line kept.
ACTING: still; NO blink; breath; his hand rests on her hair. LIGHT: lamp warm from frame left (bodyLight a .25).
SOUND: TWANG 85.60 soft. NOT: no slant, no enlarged eyes, no teeth. CHECK: facecheck 0 (eyes level: outer corner <= 0.01 hh above the inner).

SHOT 38  87.15-89.45 s  [p3c]  (L20 at 87.35, W from the girl's mouth: "Clever... clever.")
STORY: I13: she smiles, too long, and says it in the woman's voice; grandma frozen at the lamp behind them.
THREAT SIGN: the black eyes + the held smile + the wet sandal + the dark corner behind grandma.
WHERE: V38 = { C: [7410, 4680, 160], yaw: 1.5, pitch: 7.8, F: 700, cx: 404, cy: 1045 }. TARGET key-I13 MIRRORED (Departure 11), calc: her face
  (639, 949) k 196 over his shoulder; the father's back 3/4 (embrace "overShoulder" as 37), head (687, 915), his knee on the tatami ~(609, 1645); grandma
  kneeling at GK, face (265, 1071) k 77, stock yaw 2, her L hand up on the bead (273, 953), the bulb (268, 741); the black corner behind her
  (254, 1178); her near foot with the wet sandal ~(511, 1398); the axe on the tatami at the frame bottom (re-measure). The girl's small floor
  shadow lies plain (joroShadow open 0, the legs come in 39).
ACTING: falseGirl eyes 1, smile 0 -> 1 over 12 f from u 0.10, then frozen (no blink); her mouth moves on the words inside the smile
  (Departure 10: pose.expr talk = x.talk("L20", t) + falseGirl smile, or falseGirl o.talk if the header has it). Grandma: frozen (no blink,
  breath 0.3). The father: still, his cheek on her hair.
LIGHT: lamp warm; floorPool under all three (rx 330); bodyLight on her face from the bulb (a .25). SOUND: L20 (close, sweet).
CHECK: face centre y >= 640 + 0.5 k (>= 738); mouth on both words; smile frozen after 12 f; facecheck 0; layout within 10 % of the calc.

SHOT 39  89.45-93.45 s  [p3c]  (no line; lamp swing creak 91.25; lamp out 92.45; black + last TWANG 92.75 (board black to END 93.45))
STORY: I14: high from the ceiling corner where she hung: the three below in the lamp pool; the girl's face on his shoulder turns UP to us and
  smiles; her small shadow on the tatami spreads eight long thin legs round his; the pendant lamp swings and goes out. Black.
THREAT SIGN: her face up at us + the 8-leg shadow.
BEFORE NEXT BEAT: the lamp dies (92.45-92.78) and the cut to black on the TWANG (92.75).
WHERE: view H-HIGH by NAME (JH: from ceilingCorner (7330, 4420, 255) down at the lamp pool; boards 1). People as 38 (FK, GK); embrace yaw 180 (yawIn ~170 calc: her head stays on his right shoulder). The girl:
  falseGirl { eyes: 1, smile: 1, faceUp: 0 -> 1 over 10 f from u 0.30 } + her head.yaw ~8 deg toward the camera (she faces plan 230, the corner is at 238);
  her floor shadow: `JL.joroShadow(<her stock floor shadow body>, "tatami", { open: 0 -> 1 over 20 f from u 1.00, flex: true, project:
  "tatami", lamp: bulb px, hh: 1.2, clip })`: the legs reach round the father's own (plain) floor shadow. The lamp: JH o.swing 12 cm from
  u 1.80 (the cord's pivot stays), the floorPool centre follows the bulb's floor point; grandma's hand follows the bead (reachTo bead(t)).
  Lamp out: pendant = KH.pendantFade(t, 92.45) (out by 92.78); the board's black frame starts at 92.75.
CAMERA: hold; push F x 1.00 -> 1.04 over u 0-2.8. LIGHT: lamp warm, swinging; shadows swing with it (the joroShadow lamp follows the bulb).
SOUND: creak 91.25, lamp out 92.45, last TWANG 92.75 (the cut on it), the score stops on it.
CHECK: strip 89.5 / 89.8 / 90.1 / 90.5 / 91.0 / 91.5 / 92.0 / 92.5 / 92.74: face up at us by 90.1, shadow legs open by 91.15 and do not
  merge with his shadow into one shape, the pool swings, frame black at 92.75.
```

## Departures (where the director, a header, a measured number or a hard rule beat STORY / DESIGN; each is also in its shot)
1. Shot 5: `diveGrab` is CUT (director): he drops to one knee at the rock edge (stock kneel at 1.5 x clip speed) and grabs her wrist with reachTo.
2. Shot 6: "heels skid" = the reachTo lean + the thread's jerks (no proven skid; no hand-set slide); he holds her wrist with L, the thread with R.
3. Shots 8-9: three framings in 8 (slack / stump / ankle); his spot jumps on the cuts 8A -> 8B -> 8C -> 9 (rock edge, stump, her feet, clear of the stump's path).
4. Shot 15: the pole lies on the bank from the cut 14 -> 15 (dropped off screen).
5. Shot 18: grandma's hand rests on the teapot (no pour: the set's teapot is not a held prop).
6. Shot 25: futon -> wall-sit happens on the cut 24 -> 25 (no proven get-up).
7. Shot 20: one reach at k 147 (his hand on her arm); fallback V20 x 0.85 if armcheck pops.
8. L11 is cut on "took-" by design (voEnd 1.70); L12 trimmed 0.40 so the voices never overlap.
9. Night 3: the father gets up and takes the axe in the black of 29 (30 opens running); the pair moves from the corner to FK and grandma to GK on
   the cut 31 -> 32; he kneels on the cut 31A -> 31B and drops the axe on the cut 31 -> 32 (it lies at (7480, 4775) from 32).
10. Shot 38: the false girl's mouth moves on L20 inside the held smile (every on-screen line moves a mouth).
11. Shot 38 = key-I13 MIRRORED (father's back right, grandma left-behind): with the cord fixed at (7600, 4650) and the H-HIGH corner at the NW,
    this is the only layout where grandma is behind the pair AND the girl faces the ceiling corner in 39.
12. Shot 19: "nods at the single sandal" = her head turn + nod, then the cut on "sandal" to the sandal on the step (19B carries the danger).
13. The girl turns from her back (futonLie) to prone (dragFeetFirst) in the black of 29.
14. Shot 36B: "face going white" = fear expr + a cold multiply bodyLight inside her silhouette (no skin recolour in the stock).
15. Shot 22: the futons are not in 22 (A = the gap, B = the genkan); they are seen in 23B.
16. Shots 30-31: the thread runs from her ankle UP to the ceiling corner above the dark corner (7790, 4415, 262) (the NE ceiling corner above the JH dark corner), so it leaves the black wedge
    and the chop has a visible line; the snap whips the upper end into the dark.
17. Shot 34 has two framings: the foot close (still poses, k ~350) and the wipe at k <= 130.
18. The ceiling thread over the girl's pillow (23-27) and the lowering thread over the table (20-21) are H1's plants (danger in the quiet shots;
    STORY names only "above the lamp" in 21): they hang where she hangs in 28.
19. Length: END 93.45 at 1x = 86.5 s posted (target ~86): no padding.
20. Shots 5, 6, 8A, 8C (director, measured after the falls fix): F-LOW / F-STUMP put the pair at k 300-550 or off frame. 5 + 8A use a slice
    camera F-GRAB = look([-140,-60,135],[30,-700,50],1050,[600,860]) {wl 1300, th .45} (father k 119, girl k ~107, stump x 202, gap in frame);
    6 = reframe(F-GRAB, 1.2, father plan point, (660,1150)) (k ~142, stump x ~78); 8B as written; 8C = reframe(F-ANKLE, 0.40, ankle, (560,1250)) (k 133).
21. Shot 15B (director): F-BANK puts her palms ~5 hh from his hands: she has glided close on the cut 15A -> 15B (root on the line fatherBank ->
    riseAt, ~80 cm from his feet, handles <= 2.2 hh from his shoulders); F-BANK reframed <= 1.15x on his chest if her face shows.
