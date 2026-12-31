# The Kishi: three key images in OUR style (prompt for Codex, 10 Dec 2026)

Paint THREE images with your built-in image tool, one per block, AFTER `kishi-sheet.png` exists. Each is a look
target for a 2D folklore short drawn later in code; nothing goes into the video.

How to run
- Each image portrait 9:16 (1080x1920 or the nearest tall size; say which).
- Attach and set referenced_image_paths to: (1) `style-ref-lechuza-nm.png` = STYLE, (2) `lineup-v1.png` = PEOPLE
  STYLE, (3) `kishi-sheet.png` = DESIGN of the Kishi. Put in front of each block: "Attached: image 1 = STYLE, match
  exactly; image 2 = PEOPLE STYLE of our cast; image 3 = the Kishi's DESIGN, keep him exactly."
- Put the STYLE block of `CODEX-PROMPT.md` (the same folder) in front of each block, character for character.
- Save as `kishi-key-I1.png`, `kishi-key-I6.png`, `kishi-key-I8.png`. After each, one line: what differs.
- Run again if: any text, a realistic or 3D look, gore or blood, the hyena cute or dog-like, the man a caricature,
  the night grey or near black, a frame that is mostly empty dark.

THE GIRL (I1, I6): about 18, slim, drawn like the woman in image 2; deep brown skin (#7a4a30), calm almond eyes, a
gold-ochre headwrap (#d9a441) tied at the back, a teal wrap cloth (#2f8f8a) with a pale diamond and dot band,
a white blouse, a string of red and white beads at her neck, barefoot.
THE PLACE: a rural homestead in Angola at night, 19th century: a round house of red-brown clay with a conical
thatched roof and a dark doorway, a cooking fire of three stones with a low flame, clay pots, a woven hen basket,
a stick fence, a big tree, millet beyond, a huge pale moon with a halo in a deep indigo sky with flat cloud streaks.

## I1 — frame 0
```
A close vertical frame over the Kishi's shoulder FROM BEHIND. His head and the back of his hair fill the lower
third and the left half of the frame, the collar of his wine-red tunic at the bottom edge. In his hair, at our eye
height, four locks bow apart and two slanted amber hyena eyes with pinpoint pupils look straight at US; under them
a wet glint of cream teeth. Beyond him, in the upper right, the girl faces him in warm firelight, smiling up at his
(unseen) front face, unaware; the fire glow on her face, the dark round house behind her, the moon high left.
Her whole upper body is in frame, at least a quarter of the frame height. The eyes in his hair are the brightest
thing on his side. Strange and calm, not gory.
```

## I6 — the reveal (the peak)
```
A low vertical frame FROM BEHIND the Kishi in the moonlit yard. His hair is thrown wide apart like two wings, lock
ends and brass beads flying; the full spotted-hyena face on the back of his head faces us, jaws wide open in a
laugh, as on the DESIGN sheet state 4. Beyond him, small but clear, the girl and her little sister (about 8, a
mustard tunic, braids) scream, arms up, in front of the round house's dark doorway; red and white beads scattered
in the dust at his heels. Moonlight rims the hyena fur; the cooking fire low at the right. The hyena face takes a
third of the frame height. Terrifying, real danger, no blood.
```

## I8 — the last shot
```
A vertical frame looking out through a narrow vertical crack between two planks of a wooden door: dark wood fills
the left and right thirds, warm firelight on the plank edges. Through the crack, across the moonlit yard, at the
gap in the stick fence, the Kishi stands with his BACK to the house: his hair is parted and the hyena face looks
straight at the crack, calm, eyes half closed, a small closed grin, as if it has just said goodnight. His front face
is turned away (never seen). The moon above him, millet behind. Quiet and terrible.
```

## Build notes for the board (svg2d terms)
- I1: camera k ~600 px/hh on the Kishi's head (DESIGN.md frame 0), girl at k ~260 upper right; back-face state
  "eyes" at 1.0 s, "grin" glint 1.6-2.4 s, closes by 2.6 s; hair locks sway against the smoke direction from 0.3 s.
- I6: back-face state "full open" at 52.8 s posted, camera shake 0.4 s, girls stock child + woman `scream`.
- I8: door crack = two plank shapes from DESIGN-SETS S2 door, the Kishi at k ~180 at the fence gap, state "grin"
  closed, mouth moves on "Goodnight".
