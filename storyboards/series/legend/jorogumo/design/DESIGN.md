# Jorōgumo: creature, false girl, people (Fable, 11 Dec 2026, STORY v2)

Truth = `design/codex/jorogumo-sheet.png` as corrected in section 5. hh = one head, k = px per hh, f = frames at 30
fps, shot numbers = STORY v2 (`DESIGN-SETS.md` still counts v1). Hexes are before the mood grade (DESIGN-SETS 4 gives
the graded kimono; no second hardcoded set). No teeth, no blood, no lettering. Motion from seeded sines only.

## 1. The Jorōgumo (own person file on kind `tall`, H 7.8, like Kuchisake; actions via `actor({ ...p, kind: "woman" })`)

**Woman.** Skin #efe3dc / #d3c3c6, no blush, lips #b3262e, iris #2a1c1c, thin brows, outline #15111c; head oval.
- Hair #15111c, sheen lines #3d3560: centre parting, no fringe; one front lock each side of the face to 3.0 below
  the crown; back mass 1.9 wide at the shoulders, 2.4 at the ends, to the knee (5.7 below the crown), ending in
  EIGHT tapering points. Each lock = a 4-point chain, tip lags the root 4 / 8 / 12 f; idle sway 0.10 (T 3.2 s, 0.4 s
  phase step per lock), 0.20 after a head turn. Never spreads or darkens in water.
- Kimono: ground #e0b23c / #b8892b, dots #1a2036 r 0.018 on a 0.16 grid (drop below k 30). Bands #1a2036 with web
  lines #6f86a8 0.012 (drop below k 45), edged #6f86a8 0.02, sagging 0.12 at the centre. Skirt bands, height above
  the floor: 0-0.9, 1.9-2.5, 3.3-3.7. Hem to the floor, 1.5 x hip, no feet: she glides (hem sway 0.04), no walk
  cycle. Sleeves hang 2.6 below the wrist, 0.5 wide, bands at 0-0.45 and 0.8-1.1 from the bottom edge; pendulum +-8
  deg, 6 f behind the wrist. Collar: layer `crossCollar`, #f1e9d8.
- Obi #b3262e / #7f1a24, 0.6 high, full torso width, top 1.75 below the crown; cord #e0b23c 0.05 + knot 0.07.

**Face states** (`joro.face`; eye outline LEVEL in all three: outer corner at most 0.01 above the inner):
| state | mouth | eyes | timing |
|---|---|---|---|
| `sweet` | closed, 0.20 wide, corners up 0.02 | stock almond, lid 15 % down, blinks | default |
| `held` | closed, 0.27 wide, sharp corners up 0.035 | 1.15 x open, pupil 0.75 x | in over 10 f, then frozen, NO blink (1.6 s+) |
| `black` | as `held` | own outline filled #0b0a10, one glint #8fa6c8 r 0.012, no white, no iris | on in 2 f, never a fade |
Talk (makeTalk): a dark slot #2a1420 at most 0.05 high, no teeth, no tongue. Head tilt (shot 15): roll 10 deg, 8 f.

**Spinning hands** (`joroSpin`: spin / pull / pause): stock mittens in her skin, 1.9 below the crown, 0.5 apart,
circling hand over hand in opposite phase. Spin r 0.14, 16 f a turn; pull r 0.22, 12 f a turn, torso 6 deg back;
pause = hands stop 24 f and lift 0.10 (the slack of shot 8). Three strands 0.008 from each hand's lobes meet 0.35 in
front at `joroSpin().out` = the thread's start (strands only at k 60+).

**True form** (`joroCeiling`, shot 28; k about 130). Face 1 hh rotated 180 deg (chin up), `held` + `black`; neck
0.3. Front body: two round lobes 0.95 x 0.8, #1a2036 / #33406a, cream collar V between. Abdomen: ellipse 3.3 wide x
3.7 long, bands front to rear, convex to the rear: gold 0.55, dark 0.5, gold 0.5, dark 0.5, gold 0.5, dark 0.45,
gold 0.3, red cap 0.4 #b3262e with 5 radial lines #7f1a24. Hair: 8 locks straight toward the frame bottom, 4.2
long, sway 0.08. No arms.
- Legs: 8, hips on the lobe rims, 4 a side, 0.22 apart. ONE helper `joroLeg(hip, tip, o)`, 2-knee IK: femur 2.6,
  tibia 3.2, tarsus 3.0; width 0.26 hip, 0.18 knee 1, 0.12 knee 2, 0 tip. #15111c with an edge line #6f86a8 0.02
  along one side. Gold #e0b23c double rings (2 x 0.07, gap 0.05) at both knees, mid femur, mid tibia; one ring mid
  tarsus. Rest directions from the frame-down axis: +-35, +-75, +-110, +-150 deg; knee 1 bends 35-50, knee 2 20-30,
  same sign (an arch).
- Motion: on the TWANG the legs unfold pair by pair (knees 120 deg -> rest, 8 f, 2 f apart); body sways 0.06, T
  2.6 s, tips planted; every 0.5 s one leg lifts and re-plants 0.4 away in 10 f.

**Shadow** (`joroShadow(body, surface, o)`, shots 1, 39): one flat silhouette, hard edge. Body = any person state
(shot 1: her profile, hands raised, 2 strand lines; 39: the girl's own floor shadow). Legs = `joroLeg` as silhouette
from the shoulder blades (1.9 below the crown; child 1.2), 4 a side, segments 1.6 / 2.0 / 1.8 x the body's hh,
width 0.14 -> 0. `open` 0..1 (0 = folded inside the body shape; pairs unfold 5 f each, 3 f apart), `flex` (knees
+-12 deg, T 20 f, phase per leg), `project` (cliff: upright, 2.2 x her size; tatami: sheared away from the lamp,
1.6 x long), `clip` (sits behind a person). Colour x opacity: cliff #3a2a1c 0.55, tatami #5a3f1e 0.5.

**Leg tip** (`joroLegTip`, shot 17): tibia + tarsus at her scale, 1 m behind where she sank: up 6 f to a 70 deg
arch, hold 6 f, under along her path in 18 f, tip last; wet edge #a9d6c8; cut by the water line; one ring.
**Pale hand** (`joroHand`, shot 12): mitten + 0.6 of sleeve end, closes on the sandal, down in 20 f.

## 2. The false girl (shots 31-39; a layer over the stock girl, in the creature lib)
The SAME makeStock girl in the nightshirt, normal face until 37. `falseGirl(person, { eyes, smile })`:
- eyes: HER OWN stock eye outline at the current yaw: same width and height, axis level (0-3 deg), never enlarged,
  never raised at the outer corner; flat #0b0a10, one glint #8fa6c8 r 0.012, lid line kept. Black when 37 cuts in.
- smile: closed, 1.33 x her calm mouth width, corners up 0.03; grows over 12 f in 38, then frozen, no blink.
- 39: head turns up to camera (nod -18), smile kept; `joroShadow` on her floor shadow opens 0 -> 1 over 20 f, the
  legs reaching round the father's shadow.

## 3. People (makeStock; skin #f2d6bf / #dcb49c, hair #15111c, iris #2a1c1c)
| who | slots | NEW (README line + proof board each) |
|---|---|---|
| girl, day (1-12, 18-21) | child round / `bob` / plain face (no toothgap) / `blusa` | palette `redskirt`: top #f4efe6 / #d9d2c8, neck dots #d9d2c8, skirt #d23a34 / #a3262a, hem band #a3262a, shoe = skin |
| girl, night (22-39) | same head / `nightshirt` (+ `toes` in close shots) | palette `palenight`: #e6e2ee / #c4c0d6, shoe = skin |
| father | man, short hair, face `clean`, the stock shirt + trousers | palette `woodcutter`: shirt #4a5f8c / #34466b, cuff #7f8fb5, sash #2a3350, trousers #7d7f86 / #5c5e66, boots #1f1d26; layer `tenugui`; layer `jikatabi` (optional, cut first) |
| grandma | `preset("granny-kappogi")` as is | none |
- The girl is BAREFOOT in every shot; the sandals are props (the wet one drawn from her foot's own points in 34 and
  39). No sandal slot, no knee-skirt garment (blusa keeps its hem).
- `tenugui`: band 0.16 high round the forehead, #efe9da / #d6cfbd, two rows of dots #34466b r 0.02 every 0.11; knot
  0.10 at the back, two tails 0.22 and 0.28 long, 0.09 wide, 3 f lag in a run; hair shows above the band. No bow.
- `jikatabi`: a toe notch 0.06 + 3 clasp ticks at the heel, front and 3/4 only.

## 4. Moves per shot (S stock action, B base v2, N new; F = Fable codes it in the build thread, So = Sonnet stock builder)
| shot | move | |
|---|---|---|
| 1-3 | girl asleep on her side, foot in the water, slides 0.3; lids `fakeSleep` -> `slit` 4 f per pulse | N `lieSide` So |
| 1 | cliff shadow, flexing, hands spinning; she herself a dim shape, no face | N F |
| 4 | father runs with the axe | S run + B carry |
| 5 | flat dive on the rock, grabs her wrist; she wakes, `shout` | N `diveGrab` So |
| 6 | close: two hands on the thread, heels skid 0.3 | B reachTo |
| 7-8 | her face in the gap, `sweet`, pull mode, then pause | N F |
| 8 | he kneels, winds the slack 3 x round the stump (10 f a turn), strips the ankle loops | S kneel + B reachTo |
| 10, 32-39 | father kneeling, girl held to his chest; her head lifts, rests on his shoulder; he strokes her hair (2 x 18 f) | N `embrace` So + B |
| 11 | both look at the falls | B turnTo |
| 12 | he walks off holding her (embrace on walkTo, back view, k 40 or less); pale hand | B; N F |
| 13-15 | pole probing; freezes; nods, takes the axe | S stand + B holdProp, reachTo |
| 14 | pool bulges 8 f; she rises 3.9 behind the water line in 26 f, ease out; axe on both palms | N `joroRise` F |
| 15-16 | head tilt; sandal lifted by its strap to cheek height; `sweet` -> `held` | N F + B holdProp |
| 17 | sinks in 20 f, hair last, no splash; leg tip | N `joroSink` F |
| 18-21 | three kneel at the low table (it hides the legs); tea; his hand on her arm; all look up | S kneel, lookUp + B |
| 22-27 | heads on pillows under quilts, eyes open / shut; sit up in 14 f; axe across his knees, head drops | N `futonLie` So |
| 28 | true form unfolds on the ceiling | N F |
| 30-31 | girl prone, dragged feet first, clawing in turn (8 f a hand), hem and hair trailing; pulled back = reversed | N `dragFeetFirst` So |
| 30-31 | father: low run, drops to a kneel, chops | S run, kneel, strike |
| 32-34 | grandma pulls the cord, kneels crying; he wipes the drop on his thigh | S kneel + B reachTo |
| 37-39 | black eyes, held smile, face up, floor shadow opens | N F |
New stock moves = 5 (lying and hugging are not approved today: proof board each). Staged out on purpose: a lean-back
tug, an adult crawl, a carry walk cycle, a floor sit.

## 5. Codex deviations to fix in code
- Sheet heads 3-4, I13: black eyes tilted up about 20 deg and enlarged, reads as slanted -> level, own outline.
- Sheet: about 12 hair points -> 8; legs with 3-4 joints -> 3 segments; obi a narrow chest panel -> full width; the
  sandal in her hand a red block -> the DESIGN-SETS prop.
- I1: her face behind the falls -> dim shape, no features; thread in a slack S across the pool -> taut.
- I6: pink sky, sun disc, cherry blossom -> grey-rose dawn, no sun, no blossom; a banded leg already under the
  water -> hidden until 17; hair spread on the water -> straight through the water line; towel bow -> small knot.
- I10: ordinary eyes -> `black` + `held`; the lamp cord crosses her hair and face -> 1.2 hh apart on screen; lamp low.
- I13: sandal on the floor -> on her foot, wet; one merged shadow -> HER small shadow, legs round his; grandma's
  patterned dress and the blossom doors -> preset and set bank as they are.

## 6. Shared pieces: one lib helper each, proven on a strip BEFORE any shot is built
- So: `thread(pts, mode, t, o)`, from `joroSpin().out` to leg, stump or door-gap points (1, 2, 5-9, 18, 21, 22, 30, 31).
- So: `falls(view, t, mood)` + ONE water line / ring call for her rise, sink, hand, leg tip and the girl's legs (1-17).
- So: sandal prop: floating, by the strap, on the step, dragged, on a foot + drop (2, 12, 16, 18, 19, 22, 34, 39).
- So: axe prop (4, 5, 13-15, 23-26, 31); `embrace` (10, 12, 32-39); `futonLie` (22-27).
- F: the `joro` person with face states, hair locks, `joroSpin` (1, 7, 8, 12, 14-17); `joroLeg` (1, 17, 28, 39);
  `joroShadow` (1, 39); `falseGirl` (37-39).

## 7. Risks and open questions (default in brackets)
- Black eyes already on the ceiling face at 57.8 s, so the reveal at 76 s reads at once [yes; "no" = `held` only].
- Five new stock moves in a 3-4 h build: first to go is `diveGrab` (kneel + reachTo at the rock edge).
- Leg width at k 130 is 16-34 px: needs the edge line on the dark boards; check on the phone sheet.
- The sandal must read RED at 70 px floating side-on [ask Opus: red sole edge, cream insole only].
