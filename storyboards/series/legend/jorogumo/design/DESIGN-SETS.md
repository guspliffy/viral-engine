# Jorōgumo: sets, props, light (Opus, 11 Dec 2026, STORY v1; updated at the lock)

**Shot numbers below are STORY v1.** v2 cut v1 shots 18, 27 and 35 and renumbered (act 3 starts at v2 shot 18): the
shot spec maps by beat, not by number. v2 changes for sets: grandma relights the PENDANT lamp by its cord (no hand lamp),
no thread spool, night 2 the thread drags the other sandal out through the door gap.

Recipe A, svg2d, Lechuza look; the girl, father, grandma, the Jorōgumo (woman, true form, shadow, false girl): Fable.
Units and cameras as Kuchisake (`legend-kuchi-world.mjs`: plan cm, `camera()`, `viewAt`, `moonAt`, `lampLevel`;
hh 25.5). No grass row, frame sharp, nothing brighter than the subject, no lettering, no kanji anywhere (no shrine
plaques, no signs), never crime code. 1970s rural Japan without kitsch: no torii on every hill, no cherry blossom,
no lanterns with writing; cedar, moss, wet stone, paper, tatami, worn wood.

## 1. Reuse first (set bank + shelf; build new only where the bank has none)
| from | what | shots |
|---|---|---|
| set bank `kuchisake-home` | genkan, barred shoji front door + its 2.5 cm gap (`H-GAP`), tatami room (`H-WIDE`), door glow + shadows on the paper (`H-SHADOW`), pendant lamp that goes off/on, people spots `H-GIRL`, `H-GRAN`, `H-DOOR` | 19-41 (all of act 3) |
| `legend-kuchi-world.mjs` | `camera`, `viewAt`, `moonAt`, `lampLevel` (lamp off 31, on 33, swing + off 41) | every set |
| `legend-kuchi-look.mjs` + `folklore/look.mjs` | `mood`, `grade`, vignette | MOODS re-keyed below |
| `folklore/light.mjs` | `floorPool` (lamp pool on the tatami under people), `bodyLight`, `air` | 19-41; the falls' bounce light on the girl 1-3 |
| stock `granny-kappogi`, child bob + nightshirt, talk/turn/hold/feet | grandma as is; the girl's slots | all people |
New in the home (props, not a new set): three futons with quilts and pillows (shared: 23-41), a low dinner table with
rice bowls, a pot and chopsticks (19-22), grandma's thread spool (19-22), the girl's red sandal on the genkan step (19).
New views of the reused home: `H-UP` (from the girl's pillow straight up at the ceiling boards and the lamp, shot 30)
and `H-HIGH` (from the ceiling corner down at the lamp pool, shot 41); the ceiling boards need a plank pattern.

## 2. The one new set: S1 the waterfall pool (shots 1-18)
A white waterfall (about 9 m) drops over a dark mossy cliff into a round deep pool (~12 m across); behind the falls a
shallow dark hollow in the rock, so a figure can stand behind the white curtain and be seen through a GAP in it (a
thinner band of strands at the left third: her face in 1, 7). The cliff face beside and behind the falls is wet,
pale where the low sun hits: her eight-legged SHADOW lands there (1, 7). Near bank: a flat warm rock shelf (2.2 x 1.4
m) at the water, where the girl sleeps (1-3, 5, 9-11); left of it the OLD CEDAR STUMP (90 cm across, 60 cm high,
roots into the moss; 8-9: it rips out, leaves a dark hole with torn roots, dirt and stones fly as cut-paper chunks);
behind, cedar trunks, ferns, moss, a chopping block with a log and split wood at the clearing edge (4), the path
down the slope (12). The pool: deep green going to black-teal in the middle, pale green over the shallow rock edge.
**Water always moves (Jonny's rule):** the falls = 3 layers of white/pale-teal strands that scroll down at different
speeds (seeded gaps, wobbling edges, never one flat sheet); foam at the foot = scalloped white lumps that pulse and
roll; spray = small hand-cut droplet shapes and a mist band that drifts; the pool = rings spreading from the foot of
the falls, from the girl's foot, from the axe (5) and the stump (9), light glints sliding on the surface, the
reflection wobbling. A still frame of water is a FIX.
**Dusk (1-12):** low gold sun from the left through the cedars, warm on the rock and the cliff, the pool cold
underneath; goes violet when the threat peaks (7-9), gold returns weakly at 10. **Grey dawn (13-18):** grey-rose sky,
a mist band on the pool, no sun, cold teal water; the woman's kimono is the only warm colour.
Views (people spots): `F-FRAME0` (low, 3/4 from the bank: rock lower third, falls + gap + cliff shadow above; 1),
`F-ANKLE` (close on the rock edge at water level; 2, the loops), `F-FACE` (close on the rock, the sleeper's face; 3),
`F-EDGE` (the clearing edge, chopping block, falls far; 4), `F-LOW` (low over the pool from the rock; 5, 6, 8),
`F-GAP` (close through the gap in the falls; 7, 11), `F-STUMP` (stump + rock + falls; 8-9), `F-WIDE` (the whole pool
from the path; 10, 12, 13), `F-RISE` (dawn, low across the pool from the bank; 14-17), `F-BANK` (the father on the bank;
15, 18).

## 3. Props (code; Opus spec unless marked)
- **THE THREAD (shared, Sonnet builder, proven on one strip before any slice):** silver-white line 3-5 px, a 1 px
  bright core, glints that slide along it; modes: taut (straight + slight catenary), slack (curve), loops (5 turns
  round an ankle or the stump: front arcs over the limb, back arcs behind it, from the leg's own points), creeping
  (the free end inching across tatami with a wiggle), pluck (the whole line vibrates 3 frames after a TWANG), snap
  (cut ends whip back). One function `thread(pts, mode, t, o)`, used in 1, 2, 5, 6, 8, 9, 22, 23, 25, 30, 32, 39.
- **red sandal (shared):** small girl's zori/sandal, red strap, cream sole, 70 px key detail; floating (2, 12), in
  her hand by the strap (16), on the genkan step (19), on the girl's foot wet with a drop (36, 41).
- **axe:** woodcutter's axe, worn handle, grey head with a bright edge; held, dropped into the pool (5), on her palms
  (14), pressed to his chest (18), by his futon (24-28), the chop (25, 32): holdProp + A.strike.
- long bamboo pole (13-15); futons (3) with quilts in faded indigo, rust, and the girl's pale pink; pillow; dinner
  table set; thread spool (cream, white thread); the falls' log + chopping block.
- Her spider leg breaking the water (17) and her true form on the ceiling (30): Fable's creature lib, not props.

## 4. Light + colour (one MOODS table, `mood(threat)` first in every frame)
relief: dusk gold #f2b25c on moss #4e6b3a and rock #8a7458; lamp gold #ffc46b on tatami #c9b07a and paper #f3e3c0 ·
calm night: indigo #22264a, moon #e8efff, door glow #bcd8ff · threat: violet-black #171530, her kimono gold #d9a52c
and blue-black #1d2440 kept, the thread always the brightest thin thing; rim 3-4 px pale on dark · dawn: grey-rose
#c9a8a6, mist #dfe4e6, water teal #2f5a5a. 31 lamp out -> 0.4 s near black, then moon blue (32); 33 relit; 41 lamp
swings and goes out -> black for the last TWANG (the only near-black end frame). Night mean luminance 22 %+ (25-40 %
in the first 8 s: dusk gold helps).

## 5. Builders (Sonnet, one narrow job each)
A world: plan + cameras for S1 + the two new home views, MOODS. B S1 the waterfall pool, dusk + dawn, with the moving
water as ONE helper (`falls(view, t, mood)`) proven on a 2 s strip before slices. C home props (futons, table, spool,
sandal, axe, pole) onto the prop shelf + the ceiling boards for `H-UP` / `H-HIGH`. D the thread helper (section 3).
A first, then B, C, D in one message. Each proves its piece on one contact sheet with the views of its shots.
