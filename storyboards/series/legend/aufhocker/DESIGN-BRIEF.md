# Aufhocker design brief (for the OPUS designer; Fable 5.2 reviews). OPUS DESIGN TRIAL: test of the design guide.

Read FIRST, in this order: docs/rules/design-brief.md (process, bar, checklist), docs/rules/design-guide.md (Part A is
your how-to; follow its order of work A0: read sentence, view, size, camera, black blocking, bodies, light, DETAIL LAST),
then the story: /mnt/project-files/videos/folklore-legend/aufhocker/options-v1.md (Story v2 table = the shots).
The guide is on trial: Jonny's test is Fable round 1 <= 7 fixes and no second round. Design so Fable finds little.

## World
Germany, Rhineland, a village near Dueren, today-ish but timeless (one phone, no other screens), deep winter, fresh snow,
midnight. Lukas (14) walks from the last bus to Oma's house by the short cut: a SUNKEN LANE (Hohlweg: a narrow lane cut
deep between steep earth banks with tree roots, snow on the rims, bare beeches arching over) past the CHURCHYARD wall
(stone wall, iron and stone crosses under snow, a Romanesque/brick church tower with a lit clock face), over a small
stone BRIDGE across a black brook, up to OMA'S HOUSE (half-timbered or brick village house, green door, warm window).
Old cast-iron street lamps along the lane (5 of them to Oma's door): each makes a warm pool on blue-white snow. This is
the one dominant light idea: amber lamp pools in blue snow night. Never near-black; snow reads bright.

Route: svg2d legend look (tools/svg2d/lib/legend.mjs, limbs.mjs). REUSE where it fits, new where needed:
- Oma: legend-drude.mjs `oma` / `omaHead` (a German grandmother already; re-dress for winter: cardigan, apron, slippers,
  grey bun) or a new one if it doesn't fit the light/size. Her house: drude `frontDoor` / `kitchen` / `farmhouse` may fit.
- Snow, footprints, breath, puffs: legend-yuki.mjs (`snow`, `footprints`, `breathStream`, `puff`).
- Lamps/glow helpers: legend-hide.mjs (`glow`, `breath`).
New lib: tools/svg2d/lib/legend-auf.mjs (prefix AU), sheet scene: tools/svg2d/scenes/auf-sheet.mjs (pattern:
tools/svg2d/scenes/hide-sheet.mjs). Render out to out/legend-auf/.

## The creature: the Aufhocker (hero design)
A back-rider. On his back it is a hunched, thin, grey, corpse-like goblin (the oldest lore calls them "back-riding
corpses"): knobbly spine, long thin arms that wrap over his shoulders and round his neck, legs clamped round his waist,
wisps of lank colourless hair, a narrow face with deep-set pale eyes and a too-wide closed grin (opens slightly to
whisper). Creepy-beautiful, never gory, never cartoon-silly. It must read at phone size as SOMETHING ON HIS BACK, clearly
separate from the backpack (different colour value, its head higher than his, arms over his chest). Simple hands
(mitten/3 lobes + thumb, grey, slightly too long). Params: grip 0-1 (arms tighten), lean (head comes over the
shoulder), grin/whisper, blink, eye look-at, breath, weight (how far it presses him down), shriek + let go (lifts off,
dissolves into snow-mist at the bell).
Views needed: shadow on the snow under the lamp (frame 0: his shadow + the second hunched shape on its shoulders);
over the shoulder from behind (hands sliding over his shoulders); profile with its face beside his ear (the name
shot + "Carry me" ECU); reflection in the black brook from above (THE held moment: grinning up, arms round his neck);
on his back as he falls to one knee, arm round his throat.

## The little dog (same creature, phase one)
A small scruffy grey-brown terrier mix, honestly cute and appealing (button eyes, wagging, one ear flopped), with ONE
wrong thing the viewer can catch: its shadow is too long/too tall. Phases: sits under the crossroads signpost; trots
after him; sits when told "Go home!"; closer + a bit bigger each time; under the lamps it grows (only the shadow on the
lane bank grows huge and shaggy, the body is half hidden in dark); the leap (shadow). End: sitting on Oma's doorstep,
wagging, its shadow on the house wall standing up taller than the door.

## People
1. LUKAS, 14: a German teen, appealing face, winter parka with fur-trimmed hood, beanie, scarf from Oma, a school
   backpack, jeans, boots, phone. Poses: walk (normal, then weighed down: knees bent lower in 5 steps), straining to
   turn his head and failing, slipping the backpack straps off, crouch + pat the dog, look back over his shoulder,
   phone at the ear bent double, look down over the bridge rail, fall to one knee, run, be pulled through a door.
2. OMA, ~75: at the open front door wrapping his scarf (warm hall light behind her), Opa's walking stick by the door;
   in her kitchen on the phone; brushing snow off his coat and freezing; at the window looking out, frightened.

## Sets (each in its light state)
- SUNKEN LANE (main set): several angles (low behind him under a lamp; side; his boots; over the shoulder ahead toward
  the lamps). Snow, banks with roots, beech arches, lamps.
- CHURCHYARD WALL + church tower clock (11:56 and 11:58 readable by the hands only, no numbers needed).
- CROSSROADS: wooden signpost (no readable lettering), bus stop shelter, the bus pulling away (red tail lights).
- BRIDGE over the black brook: rail, his look down; the water mirror (reflection system: his face + the creature).
- OMA'S HOUSE: exterior with doorstep and lit window; hall interior with the door; kitchen with the phone.
- The CREATURE's shadows on snow and on the lane bank; the DENTS: two hand-shaped dents pressed into his parka shoulders.

## Hero detail shots (richest)
- F1 frame 0: low from behind, Lukas under the lamp, his long shadow on the snow carries a second hunched shape; knees
  dip on the step; moves by 0.3-0.8 s (snowfall, breath, the shadow's head turns, his step). Threat 60-80 % readable.
- The brook reflection (the held moment worth sending).
- The ending: the little dog on the doorstep, its shadow taller than the door.

## Rules
Simple hands; heads + arms always attached (attachedArm / attachedNeck); no lettering anywhere; every character
exposes t-driven acting params; frame 0 moves; never near-black in the first 8 s; three details out of love per sheet.

## Deliverables (design brief step 2)
Sheets to /mnt/project-files/videos/folklore-legend/aufhocker/design/: design-sheet-v1.jpg (every shot of Story v2 as
a still), frame0-v1.jpg (full size) + frame0-strip-v1.jpg (0-2.5 s, 12 fps), heldmoment-v1.jpg (full size),
creature-v1.jpg (turnaround + poses incl. hands), dog-v1.jpg, people-v1.jpg (turnarounds + 3 acting poses each),
sets-v1.jpg (each light state), phone-v1.jpg (360x640 phone sheet with what a stranger would call each shot, guide A12),
SELF-CHECK.md (checklist answers, measured sizes/light values, three details out of love per sheet).
Commit on the local branch legend-aufhocker (do not push).
