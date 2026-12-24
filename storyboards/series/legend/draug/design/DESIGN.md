# Wake the dead: design notes (24 Dec 2026, Opus 5.6). This file and STORY.md win over every picture.
Look: usual folklore look (paper 4). COLOUR RULE OF THE FILM: the sea = cold blue-green light, black kelp. The land = brown, ochre, grey wood, no glow. Two sides, readable at phone size without a word.

## The draug (coded by Opus; own body, own movement, nothing from the movement base)
- BODY: a drowned fisherman, 1.9 x Ola, twice as wide as a man: swollen tight in an old Norwegian fishing suit of greased, sewn hide (dark brown-black, thick seams, patches, split at the belly seam, sea water runs out of the split). Rope with cork floats round the waist. Huge sea boots, full: at every step water wells over the top. Sleeves pour water without stopping.
- NO HEAD: on the collar sits a wet bundle of kelp, bigger than a head, hanging heavy to the chest, strap leaves with wavy edges, brown-black with olive light, thick round stalks at the root. It drips, it never floats (Hoichi's samurai have floating hair).
- THE FACE, the worst thing: the kelp parts in the middle like a curtain, and where a face should be there is a crust of blue-black mussels, 40-60, all sizes, packed tight, following the bumps of a skull that isn't there. Shut: only a dark shiny crust. Then they ALL OPEN AT ONCE: inside each wet orange-grey flesh and one spark of blue-green light. They turn to whoever makes a sound. No eyes, no mouth, no teeth.
- STATES: 0 back, kelp closed / 1 kelp parts, shells shut / 2 a few shells open one after another, tick tick / 3 all open, light on whoever stands there / 4 all snap shut (heat, or the end).
- HANDS: broad swollen palm, thumb, three lobes (simple), grey-white like boiled fish; each lobe ends in one long broken mussel shell as a claw. A long kelp stalk (thick as an arm, root knob at the end) as a weapon.
- SEA LIGHT (moreld): blue-green sparks run through wet kelp, sleeves and footprints WHERE SOMETHING MOVES, and fade in 1 s. Standing still he is almost black. That light is the only light of the sea side.
- OWN MOVEMENT = SURF: they never run. They stand, sway back half a step like the undertow, then all roll forward three steps in one go and break. Same beat for all, 2.4 s a wave; every wave ends higher up. A thin black sheet of sea water comes and goes with their boots over the snow.
- SOUND: hundreds of shells clacking open and shut (own sound of this film), water in boots, hiss of the undertow.
- CROWD: one draug by copy with own seeds, 4 silhouettes (tall / broad / bent / one sleeve empty), at most 5 in detail, the rest = kelp heads and sea light in the surf.
- NOT: begging hands, faces in the water, towers (The ladle); floating hair (Hoichi); one light in a black hole (After you); drool, blood, bones.

## The dead of the churchyard: twelve (Opus; own figures, own movement)
- Dry, thin, long, brown like old roots; linen shrouds and Sunday clothes the colour of earth; roots have grown through sleeves and hair; earth runs out of folds and mouths. Cheeks fallen in, EYES SHUT, calm: they fight asleep. Frightening because they are so quiet.
- At the end all twelve open their eyes in the same moment: pale, dry, a dull amber, wide awake.
- THREE IN DETAIL: 1 THE CARPENTER, tallest (2 x Ola), long grey beard with roots in it, leather apron, a HAMMER in his belt (must be seen in his first shot and when he nods); 2 a woman with two long plaits down to the knees and a Sunday scarf; 3 a very old man, bent, one hand on the next one's shoulder. The other nine by copy with own seeds, mostly half hidden behind their lids.
- OWN MOVEMENT: no bending, no swinging. They rise straight up like boards, turn in one piece, and set the lids down side by side with one single thud. Shoulder to shoulder: a sea wall of wood.
- COFFIN LIDS: long six-sided, heavy planks, dark weathered grey, each a simple carved cross. THE THIRTEENTH LID: same shape, short, FRESH PALE YELLOW PINE, curls of wood shaving, no nails yet. Never to be mixed up: colour first. Its height = Ola's height to the finger.
- Fight = shadows on the white church wall + lids against kelp stalks close up; no wounds.

## People (movement base, new identity; never an old face or colours)
- OLA, 12: `person(spec)` from `makeBrother` / `makeEmil`, longer legs, child of 12 (head : height 1 : 5.6). Straw-blond hair sticking up at the back, grey knitted cap, dark blue jumper with small white dots, sheepskin vest, brown trousers, ski boots with turned-up toes.
- LIV, 5: from `makeInga`. Two short white-blond plaits, OCHRE-YELLOW knitted cap with ear flaps and cords, berry-red wool coat to the knees, mittens in every outdoor shot. She is never afraid before the shells open: polite and curious.
- GRANDMA, 75: from `makeGran`; black headscarf, dark green shawl, silver brooch. One scene.
- NEW MOVE: piggyback (Liv on Ola's back, arms round his neck, she looks BACKWARDS over her shoulder; he runs, climbs a wall, stumbles). Everything from shot "he runs" to the churchyard needs it: prove it first (shared piece). Existing: walk, run, `carry`, `call`, `candle`, `wake`, `backAway`, `shield`.
- Hands simple everywhere: palm, thumb, three lobes.

## Sets (new design each; the structure of bank sets may be reused)
- HOME: one low log room in northern Norway, Christmas Eve: brown log walls, white corner fireplace, a blue cupboard with painted flowers, table with a white cloth and candle, bowls of porridge with a melting piece of butter, STRAW spread on the floor where everybody sleeps this one night (old custom), small window with four panes and frost, view down to the boathouse. Views: TABLE (Grandma in front, Liv at the window behind), WINDOW (over Liv's shoulder down to the sea), STRAW (night + morning). Not the Dullahan cottage, not the Unquiet Grave home.
- PATH + BOATHOUSE: grey wooden boathouse on stone feet, both doors open to the black sea; nets, floats, dried fish, an upside-down rowing boat, ONE BARREL in the middle facing the sea. Beside it on the shore a HALF BOAT: a boat cut off clean in the middle, ragged brown sail (his). Views: BACK (Liv small in front, his back huge), FACE (over her shoulder), OUT (side door).
- BEACH: snow down to black surf, a row of half boats with ragged sails coming in, sea light in every wave. View LONG + LOW (boots, water over the snow).
- CHURCHYARD: small white wooden church with a pointed tower, low stone wall towards the sea, ONE row of twelve wooden crosses with little roofs, and AT THE END OF THE ROW ONE FREE PLACE between the twelfth cross and the wall: seen clearly in two shots before the end. Snow. Views: ROW (frame 0), WALL (they come over it), CHURCH WALL (shadows), END OF THE ROW (last shots). Not the Unquiet Grave yard, not Dark River.
- Weather from `folklore/elements`: light snow; `sea` + `shore` for the beach.

## Light
Home: warm candle gold. Outside at night: deep violet-blue, moon behind clouds, faint pale northern light; blue-green only from the drowned. When the twelve win, the blue-green goes out: only snow light and brown. Christmas morning in the far north: the sun doesn't come up, a pink and pale blue half light on the snow; the new lid is the brightest thing in the picture.

## The four painted pictures (design/google/, Google's tool, 24 Dec): seen by the story thread. THE LOOK to reach, with these differences
Take: the draug's bulk without a head, long kelp with sea-light sparks, sewn hide, water ropes from the sleeves; the almond arrangement of the shells is strong, but irregular and without the bright star in the middle; the arched wooden crosses with little roofs, the white church, the pink morning, both children as drawn on the cast sheet.
| picture | good | NOT |
|---|---|---|
| draug-sheet.jpg | no head, no eyes, menace | hand with four claws (three lobes + thumb), only ~20 mussels laid out like a flower with one bright spark in the middle that reads as an eye (40-60, irregular, no centre, every spark the same), clearly brown (almost black), bottom row with empty black holes and walking in a line (mussels, surf movement), black-haired girl |
| cast-sheet.jpg | Ola, Liv, Grandma are right | pale lid only half his height (exactly his height), carpenter not tall enough (2 x Ola), the dead in front of their lids (behind them), plaits only to the chest (knees), separate fingers (simple hands) |
| key-i1.jpg = shot 1 | hands from the graves, the lid that is pushed up | Ola with black hair (straw-blond, dotted jumper), the draug standing behind the wall (he climbs over it and leans over them), Liv looking sideways (back at him), no light on her cheek |
| key-i7.jpg = shots 29-31 | clothes, church, kelp, light | the lid ends at his chin (top of his head), a calm smile (dying), the grave beside the row (IN the free place at its end), the hammer flat in the snow (beside the edge) |
