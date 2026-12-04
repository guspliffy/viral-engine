# The Changeling: look lock, five images + build prompts (prompt for Sol, 3 Dec 2026)

Sol: you paint the look lock for a 2D animated folklore short ("The Changeling", Ireland, 1820s cottage). These are
design references; code builders later draw the film in SVG from your images plus your build prompts. Nothing you
paint goes into the video. Everything you need is in this folder: this file, DESIGN-BRIEF.md (the design; it wins
over anything you would invent) and style-ref-lechuza-nm.png (OUR style). Use your built-in image tool.

How to run
- Five images, portrait 9:16 (1080x1920 or the nearest tall size; say which). Save as PNG into the output folder
  given on the command line: changeling-1-sheet.png, changeling-2-frame0.png, changeling-3-jig.png,
  changeling-4-iron.png, changeling-5-step.png.
- For EVERY image attach style-ref-lechuza-nm.png with the line "Attached: image 1 = STYLE, match it exactly."
- Images 2-5: also attach your finished changeling-1-sheet.png with "Same changeling as changeling-1-sheet.png."
- After each image write one line: what differs from the prompt. At most two tries per image.
- Paint again if: it looks like a painting, photo, 3D, concept art or anime rather than the attached style; soft
  airbrush shading or realistic skin; any lettering, number, label, arrow, swatch, signature or watermark; the night
  is grey, muddy or near black; the changeling looks cute, goofy or like a cartoon villain (fangs, horns, claws).
- Then write BUILD-PROMPTS.md into the same folder (see the end of this file).

## The style block (put it in front of every image prompt)

```
STYLE (match image 1 exactly): our own 2D folklore cartoon. Flat vector shapes with clean thin dark outlines of
almost even weight; big simple readable silhouettes; flat colour with one or two hard-edged darker tone patches per
shape, no airbrush, no soft rendering, no realistic texture; simple faces: almond eyes with a dark pupil and a thin
lid line, a small nose line, a small mouth; hands as simple mitten-like shapes with a few lobes, no knuckles or
nails. Light as flat shapes (a fire glow or a moon square cut as one soft shape). Rich saturated colours: deep
indigo and blue night, warm peat-fire orange and ochre, teal, a hint of rose. A fine paper grain over everything.
RICH IN DETAIL THROUGH PATTERN, like the owl's feather pattern in image 1: lace scallops with eyelet holes, smocked
diamonds, thatch straws, limewash cracks, stone courses, turf bricks, frost ferns; never through realistic
rendering. NO TEXT OR LETTERING ANYWHERE.
```

## 1. The changeling model sheet

```
One creature model sheet of the CHANGELING from Irish folklore, in the style above, exactly as DESIGN-BRIEF.md
section A. A real infant's round body in a long linen swaddle gown (smocked yoke of three rows of diamonds,
scalloped hem, one patch sewn with red thread) and a close lace bonnet (11 scallops, each with one eyelet hole,
bow under the chin); but the face is a wrinkled very old man's: no hair, no eyebrows, small flat nose, big low
ears under the bonnet, yellow almond eyes with small pupils (the most saturated thing on the sheet), greyer skin
than any baby. Hands too long for a baby: round palm, thumb lobe and three long tapering finger lobes with one soft
bend, no knuckles or nails. Layout: one big figure sitting up in a wicker cradle by fire light (top half); along
the middle, five big heads in a row (1 sleeping innocent, 2 slow old-man grin, 3 cackling head tipped back with small
grey teeth, 4 jaw dropped far too wide, a tall dark mouth with 9 small blunt grey teeth above and below, eyes round,
5 cowering, hands in front of the face, a hard red light patch on the cheek); bottom: the same figure standing on
short bowed legs doing a jig with a tiny old set of uilleann pipes (green bag under the left elbow, chanter with
6 holes, three drones), and two hands (fingers fanned open like twigs, fingers curled). Flat deep indigo
background, half of it warmed by a flat orange fire-glow shape. Beautiful lace and stitching, real danger in the
face.
```

## 2. Frame 0 (the hook image)

```
One finished film frame in the style above. Inside a Kerry cottage at night: a wicker cradle by a low peat fire,
seen from slightly above, close (the bonnet and face fill about a third of the frame width, low in the frame,
eyes in the lower half). The changeling lies in the cradle in its lace bonnet and has turned its old-man face to
us with a slow closed-mouth grin and narrow yellow eyes. Above the cradle a pair of OPEN iron scissors hangs on a
red thread from the hood, turning. Behind, in the small deep-set window, four long thin grey fingers (no thumb)
rest on the sill in cold moonlight, a thin frost line where they touch. Orange fire light from the left on the
face and lace, blue night from the window on the right, limewashed wall with fine cracks, turf bricks by the
hearth. The face sits on the brightest patch of the picture.
```

## 3. The jig (signature image, seen through a door crack)

```
One finished film frame in the style above. Seen through the narrow gap of a slightly open plank door (the dark
door edges frame a lit vertical strip about half the frame wide): the moonlit kitchen; on the scrubbed wooden
table, among a tipped milk jug and an empty porridge pot, the changeling STANDS in its bonnet and gown on short
bowed legs, dancing a fast jig and playing the tiny pipes, hem flicking, grin fixed, yellow eyes. Cold blue
moonlight falls through the window in one flat square that the changeling stands in; the hearth is only embers.
Small detail: the dresser with blue-and-white plates, a rush-seated chair, a cat-sized shadow of the cradle.
```

## 4. The iron (the danger peak)

```
One finished film frame in the style above. The young mother (DESIGN-BRIEF.md section C: about 25, dark auburn
hair in a loose low knot, moss shawl, indigo bodice, rust petticoat, cream apron) has fallen back against the
hearth and holds the open iron scissors out in front of her, glowing RED-HOT, the one hottest colour in the
picture, lighting her face from below. The changeling has frozen mid-crawl on the floor between them, low and
flat like a lizard, its jaw still dropped far too wide with small blunt grey teeth, eyes round with pinpoint
pupils, fingers fanned. Eggshells steam in a row on the fire behind her. Hard red light patches on both faces,
deep blue shadow everywhere else. No contact, no hurt: the iron is held out, not touching.
```

## 5. The doorstep (the touching image)

```
One finished film frame in the style above. Dawn: the open cottage door, frost on the stone step and on the grass
beyond as rows of small pale fern shapes, a cold pink-and-blue sky. On the step lies the mother's REAL baby
(DESIGN-BRIEF.md section C: round, pink, one auburn curl, bare head, plain blanket with one blue stripe, round dark
eyes), reaching one short starfish hand up; the mother's hand comes down from the top of the frame and the two
hands meet. Warm fire light from the doorway behind spills over the baby. No changeling, no fairies. Tender, quiet.
```

## BUILD-PROMPTS.md (write after the images)

For EACH of the five images write one section our code builders can follow without seeing your reasoning. The
builders draw in SVG at 1080x1920 with flat paths, a dark ink outline (#1a1328 family) and per-shape tone patches,
keyframes as [[t, value], ...]. Per image give:
1. Layer order back to front (one line per layer: what it is, its main shapes).
2. Shapes and proportions with numbers in px at 1080x1920 (sizes, positions of the face, eyes, hands, key props).
3. Palette as hex per part (fire-lit and moon-lit where both occur); outline weight in px; tone-patch rule.
4. The pattern details that carry the "love" (lace scallops, smocking, thatch, frost), with counts and spacing.
5. What moves and how (the changeling's face states, fingers, crawl/jig/lunge timing in frames at 30 fps, fire
   flicker, turning scissors, push-in), and what must never move.
6. The three things a builder most likely gets wrong, and how to avoid them.
Keep each section under 70 lines. End the file with one line: `LOOK: 5 images, sizes <w>x<h>`.
