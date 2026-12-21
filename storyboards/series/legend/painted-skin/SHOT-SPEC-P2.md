# Painted Skin: shot spec PART 2 (shots 16-31, 36.30-67.30 s at 1x) for the slice builders (spec helper H1, 11 Dec 2026)

Slices: **p2a = 16-19**, **p2b = 20-23**, **p2c = 24-27**, **p2d = 28-31**. The rules for every shot (times, camera, mood first, call
order, placing people, pop limit, depth moves, faces + mouths, caption zone, light, props, checks, hard rules) are SHOT-SPEC-P1.md
"Rules for every shot": read them first. (calc) = computed with PW.camera on the 11 Dec world: re-measure, log, tune <= 10 %.
Shadows on paper: the door (scale 1.0, k = 25.5 x 4.2 = 107 in s3-door-paper) and the screen (scale 1.15, k = 25.5 x 3.8 x 1.15 = 111 in
s3-screen) take their content through PB's paper slots (contract, check header: `door` / `screen` content = svg or callback, drawn through
paperShadow); colour PK.E.shadowPaper; the demon via `PS.shadow(her, pose, at, st, { col: PK.E.shadowPaper, op: 0.85 })`, stock people via
`PS.girlShadow(p, pose, at, { col: PK.E.shadowPaper })`, props via `PP.silhouette(kind, st)`. The feet line of a door shadow is the door
foot (calc y 1394), of a screen shadow the screen foot (calc y 1351).

```
SHOT 16  36.30-39.30 s  [p2a]  (L10 at 36.40: "Give up a meal... already in my mouth?", W off screen; meal 36.90-37.24, Already
         37.79-38.21, mouth 38.52-38.78)
STORY: the shadow comes back fast, now the demon's shape: taller, hunched, hair wild; the sweet voice turns rough.
THREAT SIGN: the demon's shadow under the whisk.
BEFORE NEXT BEAT: the shadow at its full 7.0 hh, under the whisk, grinding, 0.5 s.
WHERE: S3, PW.view("s3-door-paper", { F: creep 1340 -> 1400 }), door shut. Shadow: Ad = actor(her, { dir: 1 }), walkTo(Ad, { ...Ad.rest(0),
  x: -4.0 }, 0.3, { dur: 22 / 30 }) from 36.30 (22 f), st.hunch 0.6; x lane 0 = the whisk shadow's px x (as 13).
ACTING: 37.03 stops; on "Already" 37.79: PS.rise(her, t - 37.79, { dur: 10 / 30, from: 0.6, to: 0 }) (rises to 7.0 in 10 f, head above
  the whisk); from 38.20 st.face "grind" with st.t = t (jaw slides in the profile outline), yaw +90 (profile to screen right).
PROPS: the whisk shadow (PB), swing 0.1.
CAMERA: creep.
LIGHT/LOOK: threat .9; doorGlow; lamp low .35 inside.
SOUND: strings darken 36.30; the voice turns rough on "Already".
NOT: a mouth on the shadow moving with the line (shadow line: no mouth; only grind's jaw cycle from 38.20); the shadow gliding.
CHECK: strip 36.30 / 36.70 / 37.03 / 37.79 / 38.12 / 38.60 / 39.25: planted feet, 7.0 hh by 38.12, hair spikes + lobes in the outline.

SHOT 17  39.30-40.80 s  [p2a]  (no line)
STORY: [I7] the shadow rips the whisk apart with both claws; white horse-hairs float down past the paper.
THREAT SIGN: the rip.
BEFORE NEXT BEAT: the claws apart with the two halves, hairs falling, 0.5 s.
WHERE: as 16 (creep F 1400 -> 1440); the shadow continues from 16's end (standing, 7.0).
ACTING: both claws reachTo the whisk shadow (upper hand on the handle, lower on the hair root) 39.30-39.55 (ramp 0.25); 39.55-39.68
  (4 f) the two targets move apart 1.2 hh (handle up-left, hair down-right); held; head nod -6 (looks at it).
PROPS: from 39.55 the hook is empty: the handle half = PP.silhouette("whisk", { torn: 1 }) in the upper claw (PS.draw o.held through
  PS.shadow, or holdProp-style placement at PS.last.hands); the hair half = PP.whiskStrands(t, { n: 7, len: 40 }) in the lower claw in the
  same flat shadow colour (contract, check PP header for a silhouette of whiskStrands; else STOP and ask); 14 loose strands fall 40 f
  (39.55-40.88) from the rip point, drawn as shadow strands.
CAMERA: creep.
LIGHT/LOOK: threat .9.
SOUND: rip + drum hit 39.55.
NOT: the whisk still on the hook after 39.55; a real (lit) whisk seen through the paper.
CHECK: strip 39.30 / 39.55 / 39.68 / 40.10 / 40.75: halves in both claws, strands falling.

SHOT 18  40.80-42.40 s  [p2a]  (no line)
STORY: the door slides open: the girl stands in the moonlight, smiling, the jade brush in her hand; Chen raises the lamp.
THREAT SIGN: the girl in the doorway.
BEFORE NEXT BEAT: the girl walking toward us, brush in hand, 0.3 s.
WHERE: S3, PW.view("s3-door-paper", { F: creep 1250 -> 1300 }); PB o.door = ease((t - 40.80) / 0.40) (12 f), stays 1. Girl: feet
  [-10, 0] (S3 girlDoor; calc 540,1409, k 109), yaw 0 (front), stand; 41.90-42.40 depth walk toward us (Departure 1) from [-10, 0]
  toward [-60, 0] (k 109 -> ~118).
LOOKS: at the bed (= toward the lens, look 0).
ACTING: expr held (no blink); her near hand holds the brush at waist height (holdProp brush); 41.55-41.75 she turns the brush tip up
  (target rot +25 over 0.2 s and back: the hand lifts 0.15 hh, reachTo) on the SWISH.
PROPS: brush in her near hand (PP.holdSpec("brush", k / 25.5)), from here to 28 the brush is hers.
CAMERA: creep.
LIGHT/LOOK: threat .9; behind her the moonlit courtyard (PB open door content); moon rim on her (bodyLight multiply from behind, a .2);
  Chen raises the lamp (off frame left-below): bodyLight warm on the girl from [0, 1700], a .15 -> .35 over 41.30-41.80.
SOUND: door slide 40.80; music out 41.20; SWISH (soft) 41.60.
NOT: the whisk anywhere (torn); her face in shadow so the smile is lost (keep the warm wash).
CHECK: strip 40.80 / 41.20 / 41.60 / 41.90 / 42.35: door open by 41.20, brush in hand every frame (contactcheck).

SHOT 19  42.40-43.60 s  [p2a]  (no line)
STORY: she comes straight to the bed; Chen screams, the lamp falls and goes out.
THREAT SIGN: the girl's moon shadow sweeping over Chen and the quilt (Departure 5).
BEFORE NEXT BEAT: the room blue, Chen's scream frozen, 0.3 s.
WHERE: S3, PW.view("s3-bed-close", { F: creep 1700 -> 1760 }). Chen sitting on the bed (A.sit(60) tc 2.0 + u), feet [-420, -35] on the
  mattress (calc head 539,794, k 280), yaw 145 -> she faces the door side; her head turned to the lens side.
ACTING: Chen: expr fear until 42.55, then "scream" (expr only: k 280 is over the pop limit: no W-arms); head nod -10 (back) 42.55-42.75;
  her near hand holds the lamp dish (PP.lamp via holdProp) at chest height until 42.80: released (one frame) -> the dish falls 4 f out
  of frame bottom (straight down, turning 30 deg); flame level from L ("lamp" out at T[19] + 0.5 = 42.90).
  Girl's shadow: PS.girlShadow(girl, walk pose (walkTo, yaw -90), at on the quilt plane, { col: PK.E.shadowGround }) at 60 %, sweeping
  from frame right to left over 42.45-43.30 (the moon from the open door behind her).
PROPS: lamp dish (falls), no brush in frame.
CAMERA: creep.
LIGHT/LOOK: threat .9; lamp .35 -> out at 42.90 (warm wash on Chen off): then moon blue only (calm night palette inside the threat mood).
SOUND: scream 42.55 (library woman scream, NEW); lamp clatter 42.85.
NOT: arms thrown up (pop limit); the dish vanishing in mid-air.
CHECK: strip 42.40 / 42.55 / 42.80 / 42.90 / 43.20 / 43.55: dish in hand until 42.80, gone below frame by 42.93, room blue after 42.90.

SHOT 20  43.60-46.30 s  [p2b]  (no line)
STORY: [I8] only the moonlit paper screen beside the bed: the demon's silhouette leans over the bed; her claw goes down and comes up
  holding a beating heart.
THREAT SIGN: the silhouette.
BEFORE NEXT BEAT: the heart held up, beating twice, 0.8 s.
WHERE: S3, PW.view("s3-screen", { F: creep 1300 -> 1360 }) (calc screen 121..959 x 631..1351; the real bed's foot edge low in frame:
  bedEdge calc 540,1330, PB). On the screen: PS.shadow at scale 1.15 (k 111), feet on the screen foot line, x lane 0 = screen x 600;
  PS.stand(her, u, { yaw: 90, hunch: 1 }); the bed's top line in silhouette across the screen at mattress height (PB screen content,
  contract) with Wang's lying outline under it (a low hump only, no limbs).
ACTING: her near claw: reachTo down to the hump's chest point 43.95-44.28 (10 f, ramp 0.15), up 44.28-44.75 (14 f) to 0.6 hh above her
  head line, held to 46.30; head nod -10 (she looks at it).
PROPS: the heart = PB's heart silhouette (contract, check header; never an organ) in her claw from 44.28, scale 1.0 -> 1.18 -> 1.0
  twice per 24 f: pulse peaks at 44.75, 45.05, 45.55, 45.85.
CAMERA: creep.
LIGHT/LOOK: threat .9; lamp out; moon on the screen paper (even, no ring).
SOUND: low brass 44.30; heartbeat pairs 44.75, 45.55.
NOT: the real bodies (not drawn: they are off frame left, hidden by framing); colour inside the silhouette; red anywhere.
CHECK: strip 43.60 / 43.95 / 44.28 / 44.75 / 45.05 / 45.55 / 46.25: heart scale peaks on the beats, claw attached (one fill).

SHOT 21  46.30-47.60 s  [p2b]  (no line)
STORY: Chen relights the lamp: the door open and empty; Wang lies still, eyes open, the quilt to his chin.
THREAT SIGN: the empty open door (she is gone) and Wang's dead stare.
BEFORE NEXT BEAT: Wang's open eyes, no blink, 0.6 s.
WHERE: S3, PW.view("s3-door-out", { F: creep 940 -> 980 }); door open (o.door 1). Chen sitting on the bed edge as 11 (calc head 226,917,
  k 172, yaw 150). Wang: headInBed(t, { person: wang, x: 785, y: 1539, k: 209, dir: -1, door: -1, turn: 0, expr: { state: "calm", blink:
  0 }, cover: true }) (calc s3WangFace; if the view shows only his crown, STOP and ask).
ACTING: Chen's near hand on the lamp dish on its stand 46.30-46.60 (reachTo, "hold"), back to rest by 46.95; then her head turns to Wang
  (pose.head.yaw +30 over 47.00-47.30), expr fear.
PROPS: lamp on the stand (dish put back on the cut: left-over), level from L (relit 1 at T[21]; flare 0.3 -> 1 over 46.30-46.50).
CAMERA: creep.
LIGHT/LOOK: threat .6; lamp 1 warm again; the doorway moon-blue and empty.
SOUND: heartbeat fades outside 46.35.
NOT: Wang blinking; the whisk on the hook (torn: none).
CHECK: strip 46.30 / 46.50 / 46.95 / 47.30 / 47.55: eyes open every sample, flame up by 46.50.

SHOT 22  47.60-49.80 s  [p2b]  (L11 at 47.70: "She took his heart!", C; voice 47.70-48.88 (words.json runs to 49.49: SLICES fix))
STORY: Chen runs into the market and thrusts the torn whisk at the Taoist.
THREAT SIGN: the torn whisk (her power broke it) + "She took his heart!".
BEFORE NEXT BEAT: the torn whisk held out between them, 0.4 s.
WHERE: S2 stall, PW.view("s2-stall", { F: creep 1100 -> 1150 }). Taoist feet [-250, 360] (calc k 75), yaw -35. Chen feet [-205, 520]
  (calc 416,1472, k 118, head 768): walkTo(Ac, { ...Ac.rest(0), x: -3.0 }, 0, { dur: 0.70 }) from 47.60 (quick, from frame left).
LOOKS: Chen at the Taoist; he turns his head to her 48.00 (pose.head.yaw -25).
ACTING: Chen mouth x.talk("L11", t) (loud), else fear; her near hand holds the torn whisk (holdProp) from frame 0 and reachTo the
  hand-over point (halfway between them at his chest height) 48.40-48.80 (ramp 0.35), held. Taoist: stand, stern.
PROPS: torn whisk PP.holdSpec("whisk", k / 25.5, { torn: 1 }) in Chen's hand; 4 loose strands drift from its end (PP.whiskStrands n 4).
CAMERA: creep.
LIGHT/LOOK: threat .6; lantern pools (strings y 250 / 650), bodyLight warm .3 on both.
SOUND: pulse returns 47.60.
NOT: Chen's head over the Taoist's face.
CHECK: strip 47.60 / 48.00 / 48.40 / 48.80 / 49.75: grip (heldBy chen), faces outside 200-640 (calc 768 / 854).

SHOT 23  49.80-51.75 s  [p2b]  (L12 at 49.90: "And my whisk.", T; whisk 50.47-50.93)
STORY: [I9] he takes the torn whisk; his face goes hard; he draws the wooden sword from his back.
THREAT SIGN: the torn whisk in his hand, then the sword.
BEFORE NEXT BEAT: the sword out, held up, 0.3 s.
WHERE: S2, PW.view("s2-taoist-close", { F: creep 2300 -> 2400 }). Taoist by head target (540, 870) k 318 (calc), yaw -15.
ACTING: mouth x.talk("L12", t), stern. Near hand: holds the torn whisk from 49.80 (taken on the cut) and lifts it to look 49.80-50.30
  (reachTo 0.6 hh in front of his chest at shoulder height, ramp 0.3); at 51.00 releases it (falls out of frame bottom in 5 f). Far hand:
  reachTo the backSword hilt (over his right shoulder, from the layer's geometry) 51.00-51.35; 51.35-51.75 (12 f) draws the sword up and
  forward: from 51.35 the sword is holdProp PP sword in that hand and the backSword layer shows the empty sheath (contract, check
  layers.mjs header for the sheath-only state; else STOP and ask).
PROPS: torn whisk (until 51.00), sword (from 51.35).
CAMERA: creep.
LIGHT/LOOK: threat .6; lantern rim from behind-left.
SOUND: drum 51.10.
NOT: two swords (layer + held) in one frame; the hand crossing his face (the hilt path goes outside the head).
CHECK: strip 49.80 / 50.30 / 50.90 / 51.20 / 51.40 / 51.70: head centre >= 799, one sword per frame, grips (contactcheck).

SHOT 24  51.75-53.75 s  [p2c]  (no line)
STORY: Chen and the Taoist run back down the lantern lane.
THREAT SIGN: the sword in his hand and the dark lane they run into.
BEFORE NEXT BEAT: both small and going away, 0.3 s.
WHERE: S2 lane, PW.viewAt(t, PW.shotBeats(x.T, { g24: [950, 950 + vt * 2.0] })) (camera 300 cm north of the Taoist, looking south; vt =
  his hobble ground speed in cm/s). Depth moves away (Departure 1), yaw 180 (backs): Taoist plan [-30, 950 + vt u] (A.run = elder
  hobble, calc k ~108 incl. 1.06), Chen leads: plan [30, 990 + vc u] (woman run, vc her ground speed; calc k ~100).
ACTING: run / hobble poses in place; the Taoist's sword in his near hand (carry(A, clips, side, swordSpec)).
PROPS: sword (carry).
CAMERA: the track.
LIGHT/LOOK: threat .6; lantern pools; bodyLight from the lantern ahead (rim on their shoulders).
SOUND: pulse; running feet 52.00.
NOT: the Taoist faster than his hobble; Chen glued to him (she pulls ahead).
CHECK: strip 51.75 / 52.40 / 53.10 / 53.70: sword in hand every frame, backs only.

SHOT 25  53.75-56.40 s  [p2c]  (L13 at 53.90: "I've come to wash him, dear.", W as the old woman on screen; wash 54.56, dear 55.15-55.26)
STORY: an old woman in servant's clothes bends over Wang's chest with a cloth; she looks up at them, sweetly.
THREAT SIGN: the old woman at the dead man's chest (the demon in her second skin).
BEFORE NEXT BEAT: her sweet look up at them, held 0.5 s.
WHERE: S3, PW.view("s3-bed-med", { F: creep 1000 -> 1040 }). Crone: sits on the bed's south edge, feet [-370, 85] on the mattress h 55
  (A.sit(60) tc 2.0 + u; calc head 338,756, k 132), yaw +60 (toward his chest). Wang: headInBed at PW.anchor(v, "s3WangFace") (calc
  395,935, k 94), eyes open, no blink, quilt to the chin. (DESIGN "kneel" -> sit on the bed edge so the reach fits: elder arm 50 cm.)
LOOKS: crone at his chest; on "dear" (55.15) her head turns up to the door side (screen right; pose.head.yaw +35, nod -10 over 0.3 s), warm.
ACTING: mouth x.talk("L13", t); her near hand with the cloth: reachTo(wangChest px (calc 494,1012) + [+-0.15 hh sine 1 Hz], { t0: 53.75,
  ramp: 0.01 }) wiping until 55.10, then still on his chest.
PROPS: silk cloth PP.holdSpec("silk", k / 25.5, { drape: 0.3 }) in her near hand.
CAMERA: creep.
LIGHT/LOOK: threat .9; lamp 1 (relit): pool under the bed side, bodyLight warm .35 on her.
SOUND: (the line).
NOT: her head over Wang's face (calc 172 px clear); the brush visible (hidden in the skin until 28).
CHECK: strip 53.75 / 54.30 / 54.90 / 55.30 / 56.35: wipe contact on his chest (heldBy crone), face centre outside 200-640 (calc 756).

SHOT 26  56.40-57.90 s  [p2c]  (no line)
STORY: close: as she wipes, her sleeve slides back: the wrist under it is green with dark nail-tips. The Taoist sees it.
THREAT SIGN: the green wrist.
BEFORE NEXT BEAT: the green wrist bare, 0.6 s.
WHERE: S3, PW.view("s3-wrist", { F: creep 6500 -> 6700 }) (DESIGN: wrist 300 px+ wide -> k ~1775). The crone as in 25 (same pose and
  wipe), her `at` solved so her near wrist (hand log, k 100 probe) lands on (540, 962); body off frame.
ACTING: the wipe slows to +-0.05 hh; pose.sleeveBack = ease((t - 56.60) / 0.47) (14 f), sleeveArm = the near arm.
PROPS: silk cloth in that hand.
CAMERA: creep.
LIGHT/LOOK: threat .9; lamp warm from the north side.
SOUND: one string, sting 56.65.
NOT: a hand alone (her own arm runs out of frame); red nails (dark tips only).
CHECK: strip 56.40 / 56.60 / 56.90 / 57.10 / 57.85: cuff 0.3 up the forearm, the glove edge wavy cream, 2 nail-tips through the mitten.

SHOT 27  57.90-59.70 s  [p2c]  (L14 at 58.00: "Show your face!", T, a roar; face 58.59-58.96)
STORY: the Taoist roars and swings; the old woman's face goes white; she bolts for the window.
THREAT SIGN: the old woman rising, caught; the sword in the air.
BEFORE NEXT BEAT: her back turned to the Taoist, going for the window, 0.2 s.
WHERE: S3, PW.view("s3-fight", { cx: 400, F: creep 900 -> 930 }) (calc window 125,840, brush floor 639,1388). Crone: from the bed edge
  (sit, feet [-370, 85], calc head ~924,857 at cx 400; mattress h 55) she stands up (A.sit's up phase: play the sit clip from its hold end)
  57.90-59.10, turnTo -90 (toward the window, screen left) 59.10-59.45, hobbles (elder run) at 1.5x cadence 59.45 -> into 28. Taoist:
  feet [-280, 40] (calc 575,1479, k 130; pop limit: strike at 130 = Departure 14 risk), yaw +90 (toward her).
ACTING: Taoist mouth x.talk("L14", t) (loud), stern; A.strike() (default) from 57.90: up 1.2, wait 0.2, blow 59.30-59.50 (misses: she is
  turning away), back. Crone: skin colours to #e9e4dc over 58.60-58.80 (preset colours skin / skinS mixed, DESIGN), expr fear.
PROPS: sword (holdProp, turn: true) in his striking hand.
CAMERA: creep.
LIGHT/LOOK: threat .9; lamp warm; the south window paper pale.
SOUND: (the roar); music full 58.00.
NOT: the sword through her (the blow lands short); her rising faster than the sit clip.
CHECK: strip 57.90 / 58.60 / 59.10 / 59.40 / 59.65: face colour change 6 f, faces outside 200-640 (calc 808 / 857).

SHOT 28  59.70-62.10 s  [p2d]  (no line)
STORY: [I10] the wooden sword strikes her back: the whole old-woman skin slides off her like a coat and crumples; the brush falls from
  it; the green demon drops to all fours, grunting like a pig.
THREAT SIGN: the demon coming out of the skin.
BEFORE NEXT BEAT: the demon on all fours, grunting, the pile behind her, the brush on the floor, 0.5 s.
WHERE: as 27 (s3-fight, cx 400, creep F 930 -> 960). Crone continues from 27 (hobbling to screen left, then stopped at 60.17 where she
  is, ~[-335, 120] calc 731,863 at cx 400); Taoist at [-280, 40].
ACTING: Taoist: A.strike({ up: 0.4, wait: 0 }) from 59.70: blow 60.10-60.17 (6 f) landing on her back at 60.17 (sword tip at her
  shoulder line: contact, Departure 14), back to rest; stern.
  Slide-off: PS.slideOff(her, crone, t - 60.30, at_crone, { girl, face: "grind", pileDx: -1.3 x facing }) (t 0 = landing + 4 f): wipe
  60.30-60.63 (the demon rises out of the hunch +0.6 hh above the edge), pile settles 60.63-60.83. Then the demon: PS.allFours(her,
  t - 60.83, { dir: +1 (toward the Taoist), yaw: 90, drop: 18 / 30, steps: 0, lungeAt: Infinity }): drop 60.83-61.43 (face grind), then
  grunt (head jerks on the 10 f cycle) to 62.10; at the same feet point.
PROPS: the brush falls out of the sliding skin 60.57-60.90 (12-22 f after landing), one bounce, rests at s3BrushFloor [-300, 70, 3]
  (calc 639,1388 at cx 400), rot 70: the same rest pose shot 31 finds. The sword in his hand.
CAMERA: creep (the peak: add a 3-frame camera shake at 60.17, +-6 px, paper 7 "peak gets shake").
LIGHT/LOOK: threat .9; lamp warm; the demon lit <= 2.0 s (DESIGN risk: 60.30-62.10 = 1.8 s).
SOUND: crack + drum 60.17; brush clack 60.90; pig grunts 61.45, 61.78, 62.05.
NOT: red, wet, flesh, bones (cloth only: cream lining); a loose floating head on the skin (one connected pile, face on the hood).
CHECK: strip 59.70 / 60.17 / 60.40 / 60.63 / 60.90 / 61.43 / 62.05: blow lands 60.17, edge top to floor by 60.63, brush rest point,
  4-point foot lock (legcheck) on all fours.

SHOT 29  62.10-63.60 s  [p2d]  (no line)
STORY: on the paper screen in silhouette: she lunges, the sword swings; she bursts into thick green smoke rolling over the floor.
THREAT SIGN: her lunging silhouette.
BEFORE NEXT BEAT: the smoke rolling on the floor out from under the screen, 0.5 s.
WHERE: S3, PW.view("s3-screen", { F: creep 1360 -> 1420 }) (calc screen foot y 1351). Shadows at scale 1.15 (k 111): the demon on all
  fours at screen x 380 facing screen right; the Taoist (PS.girlShadow(tao, ...)) at screen x 800 facing left, yaw -90.
ACTING: demon: PS.allFours(her, t - 62.10 + 2.0 (already down), { lungeAt: 0.10 + 2.0, ... }) -> lunge 62.20-62.60 (hands 1.6 hh
  forward, hair streams back). Taoist shadow: A.strike({ up: 0.4, wait: 0 }) from 62.10 -> blow 62.50-62.70 meeting her head line.
  At 62.60 her silhouette leaves the paper: PS.smokeBurst(her, lungePose, t - 62.60, at_room, { st, dir: 1 }) drawn in the ROOM in front
  of the screen's foot (real flat smoke, not shadow): at_room = project([-400, -150, 0]) (in front of the screen), k = 25.5 x s there.
PROPS: sword silhouette PP.silhouette("sword", ...) at the Taoist shadow's grip.
CAMERA: creep.
LIGHT/LOOK: threat .9; lamp warm from behind the screen side (it lights the paper).
SOUND: whoosh 62.60.
NOT: blur; smoke drawn as a gradient; the real bodies in frame.
CHECK: strip 62.10 / 62.40 / 62.60 / 62.85 / 63.20 / 63.55: lunge 12 f, burst 8 f into 9 shapes, shapes rolling 1.2 hh/s.

SHOT 30  63.60-65.30 s  [p2d]  (no line)
STORY: [I11] the Taoist uncorks his gourd: the smoke streams in with a howl, the gourd jumps in his hand; cork.
THREAT SIGN: the smoke (her) fighting into the gourd.
BEFORE NEXT BEAT: corked, his hand on the gourd, 0.3 s.
WHERE: S3, PW.view("s3-gourd", { F: creep 1500 -> 1560 }). Taoist by head target (330, 620) k 246 (calc), yaw -35; his near hand holds
  the gourd at s3GourdHands (calc 540,961).
ACTING: still body (k 246: hands only). Far hand: reachTo the cork 63.60-63.65 (it is right there), pulls it: cork 0 -> 0.35 over 4 f
  (63.65-63.78) and holds it 0.35 (the far hand stays at the cork point) until 64.85, back to 0 at 64.95 (cork in). Smoke: the same
  PS.smokeBurst call as 29 continued (t - 62.60), with o.to = the gourd neck px and o.streamAt = 1.20 (stream 63.80-64.80, 0.5 -> 0.06 hh),
  its shapes entering from frame right-bottom (at_room projected in this view).
PROPS: gourd PP.holdSpec("gourd", k / 25.5, { cork, jump }) in the near hand; jump pulses 0 -> 1 -> 0 in 4 f at 63.95, 64.30, 64.65
  (+-0.12 hh by the prop).
CAMERA: creep.
LIGHT/LOOK: threat .6; lamp warm on his face and the gourd.
SOUND: cork pop 63.65; howl 63.80-64.80; cork in 64.95.
NOT: smoke left after 64.80; the cork in two places.
CHECK: strip 63.60 / 63.75 / 64.00 / 64.30 / 64.65 / 64.95 / 65.25: stream width shrinking, 3 jumps, cork in.

SHOT 31  65.30-67.30 s  [p2d]  (no line)
STORY: he rolls the skin up like a scroll, the painted eyes going round; push past it to the floor: the red-tipped brush lies there.
THREAT SIGN: the girl's painted face going round on the roll; then the brush.
BEFORE NEXT BEAT: the brush big in frame, still, 0.5 s.
WHERE: S3, camera = PW.viewAt(t, [{ t0: 65.30, t1: 66.30, view: "s3-skin-roll", shot: 31 }, { t0: 66.30, t1: 67.30, view: "s3-skin-roll",
  to: "s3-brush-floor", shot: 31 }]) (roll first, then the push; PW.PUSH 31's views). Taoist kneeling behind the roll: A.kneel(60) tc
  2.1 + u, feet [-330, 20] (calc k 206 incl. 1.06; his head is off frame top right: only his arms, sleeves and robe front show).
ACTING: both hands reachTo the roll's two ends (at the roll centre +- 1.0 hh of the skin's own k along the roll axis), following the
  roll 65.30-66.30, then still.
PROPS: skinCloth(crone, "roll", ease((t - 65.30) / 1.0), { at: s3SkinRoll px (calc 540,959), rot: 0, lining: girl }) (girl side out: her
  painted face crosses the cylinder twice; 3-turn cream spiral at the end, no ribbon). Brush PP.brush at s3BrushFloor (as 28 left it,
  rot 70; hero size in s3-brush-floor: ~24 cm x 23.2 px/cm = 557 px).
CAMERA: as WHERE (smoothstep push 66.30-67.30).
LIGHT/LOOK: threat .3; lamp warm; the brush tip red is the brightest red in frame.
SOUND: silk roll 65.30; music falls away.
NOT: a ribbon; the face on the outside skin (crone side) instead of the lining.
CHECK: strip 65.30 / 65.60 / 65.90 / 66.30 / 66.80 / 67.25: the face goes round twice, hands on the ends, brush in the same rest pose as 28.
```
