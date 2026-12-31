# White foam, red foam: design notes (24 Dec 2026, Opus). Jonny has not seen a picture yet
This list wins over any painted picture. Jonny's own picks behind it: always the snake, never a man; stop on the red wave; hook "One of these four will betray him."

## THE COLOUR RULE (the whole film hangs on it)
**No red anywhere before the last wave.** No red in clothes, sashes, lips, tongue, sky, embers, wood, berries. The forked tongue is black. Lamp light is yellow, never orange-red.
Then one red: #b3121d, hard shadow #5e0a12, in the foam only, with everything else in that shot drained toward grey.

## THE SNAKE, the king of the sea (coded by Opus, once and properly; own body, own movement, nothing from the base, nothing from iz-snake or the Lusca)
He looks like the most dangerous thing in the film and is the kindest one in it. His LOOK is never softened; only what he does is gentle.
- What he is: a grass snake grown to a monster. NOT a dragon: no horns, no wings, no legs, no fins, no fangs, no slit pupils.
- Size: his head is as long as the woman is tall from hip to crown, the neck is thicker than a barrel. He never fits into a picture: a loop always leaves the frame or goes under water.
- Colour: black-green #10201c, second tone #1d3630, wet rim light ice-white or amber by set. Belly plates bone-pale with black blocks like piano keys. **Behind the jaw on each side one big pale yellow half-moon #e6cf7a with a black edge** (the real grass snake's mark): readable at phone size, it is how we know him in a second.
- Head: flat and broad, big worn plates, lips too long, the line of the mouth runs back behind the eye. EYES: as big as her palm, round, pure black, no lid, no white, one small hard light. He never blinks. The eye is a mirror (two story shots need it).
- Crown: a ring of raw amber spikes grown out through the skull plates, uneven, one broken off, with dark insects inside; old hooks, a snapped harpoon point and a rag of net grown in at its foot. Not gold, not jewellery.
- Age: a long scar without scales along the neck, barnacles in patches, weed in the grooves, keeled scales in rows with a ridge on each. Water always runs off him, in threads, also inside.
- Mouth: stays shut. He speaks with it closed: the pale throat trembles, and every water surface near him shivers in rings at each word. No lip sync. He opens it never.
- MOVEMENT (his alone): **the head stands perfectly still in the air while the body pours past underneath it.** Only when the body has arrived does the head glide to its next place, in one straight line, and stops dead. The body always follows exactly in its own track, like water in a pipe. In water you see first the foam part, then a smooth hill of water, then the crown.
- Gentle signs (the only soft ones): he lays the whole weight of his chin down slowly until her hands sink; a coil closes round the children the way one tucks in a blanket; the tongue touches a forehead once.
- After his death he is never seen. No body, no cut, no blade touching him.

## PEOPLE (movement base `lib/folklore/base`, new heads and clothes; nobody keeps an old face or old clothes)
Lithuanian farm and coast, early 1800s. Linen, wool, woven sashes with small geometric patterns, amber. Simple hands everywhere: broad palm, thumb, three lobes.
- **Egle**, about 32, mother: ash-blond heavy plait, white linen headcloth pushed back, off-white linen shirt, long sea-green checked skirt, a wide woven sash in green, black and cream, ONE string of raw amber. Strong, warm face, laughs easily. Body: `makeSelkieMom` or `makeMama` as a start.
- **Four children**, always in the order of size, so that they read as a row of four steps. All ash-blond, linen shirts to the shin, bare feet. **Each has his father's mark: a pale yellow half-moon behind each ear** (small, clear in every close-up from the side).
  - oldest boy, 11: thin, serious, dark green vest. - second boy, 9: round head, sticking-out ears, brown vest. - third boy, 7: gap in the hair over the forehead, grey vest much too big.
  - **the smallest, a girl of 5:** short white-blond plaits that stand out, a pale yellow-cream dress, always holds on to somebody's hand or skirt. HER RIGHT HAND is the story's second meter: calm until the kitchen door, after that it never stops trembling (small, fast, 6-7 a second, fingers only), in every shot where it is visible.
- **The brothers.** Twelve in the tale. Build THREE heads and bodies, the other nine are variations by copy (beard, hat, hair, height, vest) with their own seeds, further back or as shadows.
  - the eldest, about 45: broad, blond-grey beard, kind wrinkles, the friendliest smile in the film. Black vest, white shirt with wide sleeves. No villain face, ever: only what he does is wrong.
  - a young one, about 25, no beard, looks down a lot. - a heavy one with a hat.
  - Hands stay friendly and off the children. They never touch or grab a child, no rods, no threat gestures.

## SETS (structure may be reused, the design is new)
1. **The hall under the sea** (opening): the ROOF is the underside of the waves, light runs over everything in slow nets; the walls are whale ribs, wreck timber and tree trunks of raw amber glowing from inside. Floor of pale sand in ripples. No furniture except a wooden cradle and a spinning wheel far back. Dark green-black with amber light. Water drops fall UP to the roof, slowly (own small wonder, loop).
2. **The beach** (main set; three lights): wide, empty, pale Baltic sand, a low dune with bent pines on one side, a black line of old groyne posts running into the sea (depth + scale). `elements/water.mjs` `sea` + `shore`. ONE fixed low camera at the water's edge that comes back every time somebody calls: same framing, same posts.
   a) gold morning, b) blue-grey mist before dawn, c) flat white daylight, the emptiest one.
3. **The farm kitchen**: low log room, one very long table, white-washed oven, small window. On the back wall a row of TWELVE wooden hooks with TWELVE scythes, blades all to the same side: from the first second they are only farm tools. A heavy plank door.
   a) warm evening, b) night with one lamp on the table, c) sunny breakfast. Beside it a small sleeping corner: a wide straw bed under a striped blanket, moonlight.

## THE FOAM (the first meter; its own helper, one for the whole film)
- `shore()` draws foam as heaps with `cols.foam`; the film needs one foam that can change colour on a beat, from the edge inward, while it runs. White #f4f3ec. The red comes up from UNDER the white, starts between her fingers and runs outward along the edge in about 0.8 s.
- Two waves are counted in every call. Same rhythm every time: wave one breaks, runs up, slides back; a held breath; wave two. They must be two clearly separate waves.
- Close-up version needed: one hand flat in 5 cm of water, foam running round the fingers, seen from above.

## PROPS
Twelve scythes (long straight handle with one grip, blade #aab4b8, never dirty, never red; after the night they are WET: clear drops, one small puddle under each). Milk in wooden bowls with foam on it. One yellow oil lamp. Amber string. Striped blanket. Wooden spoon.

## MUST NOT
Blood, a body, a blade in anything, a child hit or held, anything that looks like more than questions in the kitchen (always all brothers sitting at the table, the question is said aloud), a dragon, a villain's grin, a man under the snake, trees at the end.
