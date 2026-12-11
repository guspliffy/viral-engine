# Jorōgumo: shot spec PART 3 (shots 30-39 + Departures, 66.75-93.45 s at 1x) for the slice builders (spec helper H1, 11 Dec 2026)

Slices: **p3a = 30-33**, **p3b = 34-36**, **p3c = 37-39** (SLICES.md). Rules for every shot: SLICES.md "Rules for every shot" (home frame order,
the act-3 plan, the END spots FK / GK, yawIn, reframe, mouths, caption zone, light, thread). Times from timing.json. View objects are H1's own
cameras (KW.camera, calc 11 Dec; people points are head / foot estimates: re-measure, tune <= 10 %, else report). The V38 family shares one
camera C [7410, 4680, 160], yaw 1.5, pitch 7.8 (west of the pair, behind the father): only F / cx / cy change.
From 32 to 39: the father kneels at FK (embrace, one knee, plan facing 20), the girl in his arms (her near foot wears the WET red sandal:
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
  G: "on" }). Calc in H-WIDE: the girl's start feet (7640, 4690) ~(700, 1090) k 55, the corner (7770, 4610) ~(870, 1047) k 42, the bead
  (647, 837). Girl (palenight): `dragFeetFirst(Ag, t, { toward: corner px, speed: 1.6 hh/s })` from her futon foot toward the corner
  (Departure 13: she turned prone in the black of 29); feet reach the wedge edge at u 2.40. The thread: `TH.thread([TH.ankleOf(girl, pose,
  "near") top, CTC], "taut", t, { k: 3 })`, CTC = (7770, 4610, 262) (the ceiling corner above the dark corner: she pulls from there, unseen),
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
  Departure 9: the cut moved the pair from the corner to FK and grandma to GK. Father + girl: `embrace(Ad, Ag, u, { phase: "clutch", yaw:
  yawIn(H-WIDE, FK, 20) })` from its kneel -> clutch start (he pulls her in over the first 0.5 s); her face into his chest.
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
