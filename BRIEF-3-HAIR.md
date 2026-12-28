# Nell's hair, drawn like the paintings

Her head is in the film and stays: face, eyes, bow, and the way her hair swings. Only the drawing of the hair changes (`nell-hair.mjs`, `tress.mjs`, `flow.mjs`). Beside the paintings it is still simpler: too few, too wide, too smooth and too parallel locks. `ref/1-upright.jpg` and `ref/2-sideways.jpg` are the truth, `ref/14-faces.jpg` shows the same hair from the side, tilted and lying; the present state is attached. `ref/2` is the first picture of the film.

## Measured in the paintings (k = crown to chin)
- **Number:** 26 visible locks a side, in three depths: about 10 in front, 9 in the middle, 7 deep behind the neck. They lie in bundles of two to four that touch, overlap and cross; between bundles it is nearly black.
- **Width:** 0.04 to 0.08 k at the widest point, a few of 0.11 k from the parting over the temple. Today three or four broad smooth bands frame the face: they become bundles of such locks.
- **Course:** out of the parting in a high arch over the skull, then S-bends about 0.5 k long that swing out 0.06 to 0.1 k, neighbours not in step. Full width until the last quarter, then a taper that turns up in an open curl of 0.06 to 0.1 k radius. No blunt ends, no knots, no wires.
- **Inside a lock:** three to five long thin dark strokes following the bend, a darker lower edge, a lit upper edge. Outline 0.008 k, tapering.
- **Colours:** front locks #e27137 on the lit edge, #bb4f23 body, #9b3f1f lower edge; middle #8a371d; deep #6a2b1b and #401c18; gaps #211114.
- **Outline of the whole hair:** lively, upright three or four loose curls a side stand 0.1 k away from the rest.
- **Cold light** (`ref/2`): only on the outermost edge of six to eight locks on the side of the light, 0.01 to 0.02 k wide, tapering, nowhere as a filled lock.

- **Curtain:** below the face the hair is one full mass whose waves run together, in `ref/2` down to the bottom third of the picture, dark orange-brown between the locks and no background showing through; only the last quarter opens into single curls. No thin separate strings.

## Every angle
She tilts slowly from 0 to 38 degrees in the film and hangs at -49 and 188. At every roll the locks stay rooted along the whole parting, front to back, and cover the skull round the ear; none starts at a cut end, and they never gather in one point like a ponytail. From behind the parting runs down to the crown and the same narrow locks fall from it. In side view the ear shows, with two or three loose strands before it. There is no dark shape outside the locks.

More locks must not pop: a lock keeps its place in the order from picture to picture. When k is under 275, draw the front ones only with one inner stroke each. At most 300 KB per picture.

## Three small things on the body, in the same go
- `pull`, pulls at t 0.33, 0.5, 1.33, 1.5: a faint line crosses the wrist where the forearm in `back` meets the fist in `hands`. Let the two overlap by 0.05 k so that no edge shows.
- `pull` at about 1055,750: a small ragged dark piece of dress behind her right sleeve. Gone.
- Kneeling: the raised foot behind her is a stump (turn 60, 270). It is a bare foot, sole towards us, as in `ref/7-kneeling.jpg`; seen from behind (150) two soles show under the hem, not toes.

Change everything in one go, then take all sheets with one command, `node shoot.mjs heads` (for the body `nell`, `turn`, `pulls`), and run `check`. Two rounds of pictures are planned, not more: repair in the second what is still wrong and stop. Then name in one line each what is left.
