# The Adze: look lock, five images + five build prompts (prompt for Sol, 3 Dec 2026)

Sol: everything you need is in this file. Use your built-in image tool (it IS the gpt-image-2 tool; call it as it
is, no model field). These are look references for a ~95 s 2D folklore short that our code builders draw later as
flat SVG shapes. Nothing you paint goes into the video: the builders copy your shapes, colours and layers.

Story in one breath (Ewe lore, Ghana/Togo, as retold): at night a firefly slips into a clay house through the keyhole.
It is the Adze. It drinks the palm oil the mother left out, then finds a hole in the mosquito net and drinks from the
little sister's neck. Her brother (about 10) traps it in a glass jar. Caught, it cracks the jar and unfolds into its
true shape, tall to the ceiling. He throws the burning palm-oil lamp: the Adze cannot help itself, drinks the
spilled oil, the fire runs into its mouth and it bursts into a thousand sparks. At dawn the mother opens the door:
the yard is full of hundreds of fireflies, all facing the house.

## How to run

- Five images, one per prompt, portrait 9:16 (1080x1920 or the nearest tall size; say which).
- For EVERY image attach style-ref-lechuza-nm.png (in this folder) with the line in front: "Attached: image 1 =
  STYLE, match it exactly." Set referenced_image_paths to its FULL path.
- Images 2-5: ALSO attach your finished adze-look-1-creature.png with "Image 2 = the Adze; keep it exactly."
- Pass the text inside each code block character for character, with the STYLE block in front. Do not rewrite it.
- Save next to this file as adze-look-1-creature.png, adze-look-2-frame0.png, adze-look-3-true-shape.png,
  adze-look-4-sparks.png, adze-look-5-yard.png.
- After each image write one line: what differs from the prompt. At most two tries per image.
- Then write the BUILD PROMPTS (section at the end) into one file, adze-build-prompts.md, next to the images.

Run an image again if: it looks like a painting, photo, 3D, concept art or anime rather than the attached style ·
soft airbrush shading, realistic skin or texture · any lettering, number, label, arrow, swatch, signature or
watermark · the night is grey, muddy or near black (the picture must stay readable on a phone) · the Adze looks cute,
goofy, human, like an old woman, a witch or a person in a costume · the people look like caricatures.

## The STYLE block (in front of every image)

```
STYLE (match image 1 exactly): our own 2D folklore cartoon. Flat vector shapes with clean thin dark outlines of
almost even weight; big simple readable silhouettes; flat colour with one or two hard-edged darker tone patches per
shape, no airbrush, no soft rendering, no realistic texture; simple faces: almond eyes with a dark pupil and a thin
lid line, a small nose line, a small mouth; hands as simple mitten-like shapes with a few lobes. Light as flat shapes
(a lamp glow cut as one soft shape, flat light pools on the floor). Rich saturated night colours: deep indigo and
cold blue, teal, the warm gold and ochre of a palm-oil lamp, the green-gold glow of the firefly, red when it feeds. A
fine paper grain over everything. RICH IN DETAIL THROUGH PATTERN, like the owl's feather pattern in image 1: rows of
small dots, scallops, woven mat lines, clay-wall finger strokes, cloth patterns; never through realistic rendering.
NO TEXT OR LETTERING ANYWHERE.
```

## Image 1: the Adze, model sheet

```
One creature model sheet in the style above. A creature of West African folklore called the Adze, shown in two forms. Small form: a firefly whose tail gives a green-gold light; inside the light is its face, a dark shield-shaped mask with two pale pinpoint eyes and a row of small teeth. True form: a huge insect-like being of dark indigo smoke, far too tall for the clay room, bent double under the ceiling. Small shield-shaped head with no nose, ears or hair, two long antennae swept back, two pinpoint glowing eyes, a mouth line that splits the whole head and drops open to the chest with needle teeth. Its chest is hollow: seven thin dark ribs like lamp bars with the green-gold firefly light burning behind them. Thin glowing cracks run down its long arms. Each hand is a simple mitten with three blunt lobes that run on as long root-like tendrils, no knuckles, no nails. Two ragged wing-cases hang from its humped back and fray into smoke; its legs fade into smoke. The light turns red when it feeds. Frightening, never cute, not human.
Layout: one big true-form figure hunched under a low beam line on the left two thirds, rim-lit against a lighter indigo wall (#2f2a6e) so the dark body reads; on the right a column: the small firefly form big (face mask clearly readable), the same firefly small, its glow red; along the bottom three heads (watching; a slow closed-mouth smile; mouth split wide open to the chest) and two hands (reaching open; tendrils scraping a clay wall). Flat deep indigo background.
```

The people (images 3-5), keep them exactly like this:
- BOY: A ten-year-old Ewe boy from a village in Ghana, thin, deep brown skin, close-cropped black hair, almond eyes, slightly sticking-out ears, a serious worried face. He wears a faded yellow hand-me-down football-style shirt one size too big, with two thin green sleeve stripes and a small sewn cloth patch on one shoulder, dark teal knee shorts, bare feet, a plain cord on one wrist. Five heads tall, long shins, simple hands.
- SISTER: A five-year-old Ewe girl from a village in Ghana, small and round-cheeked, warm brown skin, black hair in two small round puffs tied with red thread, almond eyes, short high brows. She wears a simple sleeveless sky-blue cotton dress to the knee with a hem band and one pocket of indigo-and-ochre printed cloth, one strap slipping off her shoulder, bare feet. About four and a half heads tall, soft short arms, simple hands.
- MOTHER: An Ewe mother in her early thirties from a village in Ghana, tall, upright, deep brown skin, calm almond eyes, high cheekbones, small stud earrings. A deep red knotted headscarf, a plain cream short-sleeved blouse, and an ankle-length indigo wax-print wrapper tied at the waist, printed with rows of small ochre fan-palm leaves and white dots, the hem faded. Bare feet. About six and a half heads tall, strong forearms, simple hands.
Paste the matching person line(s) into the image's prompt after the code block.

## Image 2: frame 0 (the first frame of the video, must stop a thumb)

```
One finished film frame in the style above, close and low: a glass jar with a woven-grass lid stands on a beaten clay
floor at night, big in frame (the jar fills the middle half of the picture). Inside it one firefly glows green-gold,
its glow a flat round shape that lights the inside of the glass. Inside the glow a tiny face is pressed flat against
the glass: pinpoint eyes, a mouth too wide, small sharp teeth, the Adze's face from image 2 at firefly size: a dark mask on the bright glow, about a fifth of the jar's
width, clearly readable. Behind the jar, soft and dark: the edge of a woven sleeping mat and a white mosquito net in deep indigo
shadow, a sleeping child's hand just visible. The jar is the brightest thing; a green-gold light pool on the floor
around it. Something is wrong in a quiet, ordinary room.
```

## Image 3: the true shape (signature image)

```
One finished film frame in the style above: the inside of a small clay house at night, a low ceiling of palm-rib
beams and thatch. The Adze in its true shape (image 2) unfolds from the floor up to the ceiling, hunched because the
room is too small for it, head bent under the beams, its glowing chest the brightest thing in the picture, root-like
fingers spread along the clay wall. Shards of a broken glass jar glitter on the floor at its feet. In the lower left
corner the boy crouches in front of his little sister (asleep), one arm
out to shield her, his face lit green from the creature's chest. A white mosquito net hangs torn behind them. A
palm-oil lamp burns warm gold on the floor by the door at the right, the only warm light. The creature fills 60 % of
the picture's height. Real danger.
```

## Image 4: the sparks (the peak)

```
One finished film frame in the style above, same room as image 3: the Adze crouched on the floor over a pool of
spilled palm oil, the fire from a smashed clay lamp running along the oil into its open mouth; its glowing chest
bursts from the inside into a thousand sparks, a spiral of gold, red and green-gold sparks that swirls up to the
thatch ceiling, the body coming apart into smoke shapes at the edges. In the foreground the boy holds his little
sister tight, both lit hot orange from the front, cold indigo from behind. The brightest moment of the whole film.
```

## Image 5: the yard (the final image)

```
One finished film frame in the style above: seen from just inside the open wooden door of the clay house, past the
mother's shoulder and head-wrap (back three-quarter view, a basket of ashes on her hip). Outside, the grey-blue
dawn-before-dawn over a swept earth yard, a low mud wall, a mango tree and oil palms in silhouette. Hanging still in
the air everywhere, in the tree, over the wall, over the yard: hundreds of fireflies, green-gold dots, each with the
tiny face of image 2, all facing the door. The nearest ones are big enough to see the faces. Quiet and wrong. The
fireflies are the brightest thing; their light lies faint green on the mother's cloth.
```

## The BUILD PROMPTS (write after all five images; one file, adze-build-prompts.md)

For each image write a build prompt that a code builder can follow without seeing your reasoning. Our builders draw
1080x1920 SVG by hand in JavaScript: paths and groups, a key list `tr(keys, t)` for every motion, seeded wobble via
`hash(i)` (never random), a light pool as one blurred shape with screen blend, a vignette and paper grain on top.
Per image, at most ~60 lines:
1. Layer order front to back, each layer a named group.
2. Every shape: what it is, its rough path (in words + key points in 1080x1920 pixels), fill hex, tone-patch hex,
   outline hex and width in px.
3. Proportions (creature height vs ceiling, people head:height, jar size) in pixels.
4. Pattern details that carry the richness: where, how many, size in px.
5. What moves and how in a 3-5 s shot (breath, glow pulse, drift, sparks), with rough timings.
6. NOT: what would break the look.
For image 1 also give: the firefly form at 70 px and at 220 px, the three face states, the hands, and how it unfolds
from a spark to full height over ~4 s (4-5 key shapes).
