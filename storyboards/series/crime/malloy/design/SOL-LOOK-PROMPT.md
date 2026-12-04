# Iron Mike Malloy: look lock, five images + build prompts (prompt for Sol, 4 Dec 2026)

Sol: you paint the look lock for a 2D animated true crime short (Bronx speakeasy, winter 1933: a bar gang insures an
old drunk and tries to kill him; he survives everything). These are design references; code builders later draw the
film in SVG from your images plus your build prompts. Nothing you paint goes into the video. Everything you need is in
this folder: this file, LOOK-BRIEF.md (the look; it wins over anything you would invent) and style-ref-hk.png (OUR
crime style). Use your built-in image tool.

How to run
- Five images, portrait 9:16 (1080x1920 or the nearest tall size; say which). Save as PNG into the output folder
  given on the command line (D:\viral engine\out\sol-malloy\): malloy-1-sheet.png, malloy-2-frame0.png, malloy-3-snow.png, malloy-4-hat.png,
  malloy-5-gas.png.
- For EVERY image attach style-ref-hk.png with the line "Attached: image 1 = STYLE, match it exactly."
- Images 2-5: also attach your finished malloy-1-sheet.png with "Same Mike as malloy-1-sheet.png."
- After each image write one line: what differs from the prompt. At most two tries per image.
- Paint again if: it looks like a painting, photo, 3D render, concept art, anime or a modern flat vector rather than
  image 1; soft airbrush shading or realistic skin; slim almond-eyed people; any lettering, number, label (bottle
  labels are blank shapes or a small icon), clock numerals, sign, caption, signature or watermark; the night is grey,
  muddy or near black; Mike looks mean, ugly, scary or like a victim mask; any blood, wound, gore or a face in pain.
- Then write BUILD-PROMPTS.md into the same folder (see the end of this file).

## The style block (put it in front of every image prompt)

```
STYLE (match image 1 exactly): the old hand-inked 1930s cartoon cel look of image 1. Chunky caricature people with
big round pink-flushed heads, big noses, heavy-lidded eyes, deep brows, small sturdy bodies in coats, simple mitten
hands with a clear thumb (no knuckles, no nails, no fanned fingers); heavy dark ink outlines with a slightly wobbly
hand-drawn line; flat colour with one hard-edged darker shade shape per form; solid lit 3D-feeling places seen
through a travelling camera, with loving detail (plank grain, chalk marks, cards, snow on every branch); warm lamp
light as one soft glow shape against blue-brown night; old-film finish: warm tone, vignette, fine grain. Bronx,
winter 1933. NO TEXT OR LETTERING ANYWHERE.
```

## 1. Mike model sheet (why: every other image and the kit skin hang on this face)

```
One character model sheet of MIKE MALLOY in the style above, as LOOK-BRIEF.md "Cast". About 60, Irish, a former
firefighter, now a homeless drunk: small and round-shouldered, round pink head, big red nose, white stubble, bushy
white brows, big warm friendly eyes under heavy lids, a dented brown bowler, a patched thin long coat (two patches,
one sleeve frayed) with one old brass fire-brigade button (a plain ladder-and-flame icon, no letters), baggy
trousers, worn boots. Lovable, never mean. Layout: top row the full figure three times, same size, standing on one
ground line: front, a true three-quarter, side profile. Middle row four big heads: 1 happy-drunk (eyes squeezed,
wide grin, cheeks redder), 2 surprised delight (eyebrows up, holding out an empty glass), 3 asleep with a snore
bubble, 4 passed out (head on the bar, mouth open, calm). Bottom row: two mitten hands (open, holding a whiskey
tumbler), and his three later looks as small full figures: huge charity coat and scarf; bowler crushed flat and
taped, one arm in white plaster, one wooden crutch, grinning. Flat warm brown background with one amber glow shape.
```

## 2. Frame 0: the free drink (why: ladder I1, the hook; the weirdest picture we have and it moves)

```
One finished film frame in the style above. Inside a dim 1933 Bronx speakeasy, close at bar height. Mike sleeps
with his cheek on the plywood bar, snoring, bowler tipped. Beside his face a whiskey tumbler; a stocky barman's hand
(Tony: hairy forearm, rolled sleeve) tips a squat can with a small snowflake icon, and a thin stream of glowing
GREEN liquid pours into the glass, swirling into the amber whiskey; the green glow lights Mike's stubble from
below. Glass and face sit about 45 % down the frame, the brightest things in it. Behind, out of focus in a warm lamp
pool, three men at a card table watch over their cards (a lanky red-haired one, a tall thin pale one in black, a
plump one with an apple). Love: a chalked tab slate with tally marks, a wall clock with ticks only, a pot-belly
stove glow, a frosted window with snow. Funny-sinister, not cruel.
```
Moves in the film (say how you would stage it): the green stream starts at 0.4 s and swirls; Mike's breath stirs
his stubble and a snore bubble swells; the card riffle stops at 1.2 s; slow push-in.

## 3. Asleep in the snow (why: ladder I6, the one tender winter image and the blue-white night palette)

```
One finished film frame in the style above. A Bronx park at night in deep snow: bare trees with snow on every
fork, one bench with a snow cushion, a lamppost far off with a soft yellow halo. Mike lies asleep in a drift, big
in frame (over a third of the height), shirt open on his chest, coat spread, bowler beside him, a sloshing bucket
tipped over next to him with ice crystals spreading. His face is calm and peaceful, frost on his white stubble and
lashes, one faint breath cloud rising. Three sets of footprints walk away into the dark. Snow falling. Blue-white
snow, deep blue sky (not black), the lamp halo the only warmth. Quiet, sad, not frightening.
```

## 4. The hat in the headlights (why: ladder I8, the street set and how we show a hit without showing it)

```
One finished film frame in the style above. A snowy Bronx street at night, cobbles under slush, a crate-piled store
front and a streetlamp with flakes in its cone. A boxy 1930s taxi has just rushed past (only its tail and red tail
lights at the frame edge, speed lines in the falling snow). Mike's dented bowler spins high in the air, caught in two
long beams of headlight, the brightest thing in the picture, snowflakes sparkling in the beams. No body, no person
hit; only tyre tracks in the snow below. Eerie and almost beautiful.
```

## 5. The hose and the glass (why: ladder I10, the end; the death stays implied)

```
One finished film frame in the style above. A small rented room at night lit by one dim brass gas lamp: an iron
bed with a thin grey blanket, plank floor. Close and low by the bed edge: Mike's mitten hand hangs from the bed,
fingers loosening round his whiskey tumbler, the glass just slipping. On the floorboards a dull red-brown rubber
hose runs from a brass gas tap on the wall up toward the pillow, where Mike's head is turned away into shadow (no
face). The tap is open; the lamp flame leans. The glass and hand are the brightest things. Quiet, still, tender. No
gore, no face in agony, no people standing over him.
```

## BUILD-PROMPTS.md (write after the images)

For EACH of the five images write one section our code builders can follow without seeing your reasoning. They draw
in SVG at 1080x1920, 30 fps, keyframes as [[t, value], ...], and must use these sections of tools/svg2d/API.md
(name the functions you mean): "lib/oldcel.mjs" (ink, shape, poly, tube, eye, teeth, glint, shadowPoly, grain,
cobbleField, dashRow, ticks, layer, plane, haze, castShadow, shaft, motes, ring), "lib/oldcel3d.mjs" (mkCam, P3,
face3, line3, card, toneL), "lib/kit.mjs" (people as kit skins, look "oldcel"), "Tools (tools/svg2d/*.mjs)"
(oldcel-finish.mjs, the old-film pass), "Clip libs" (crime-hk.mjs person and *Head functions, crime-hk-rooms.mjs
pinhole-3D rooms). Per image give:
1. Layer order front to back (one line per layer: what it is, its main shapes, its 3D plane or card).
2. Shapes and proportions with numbers in px at 1080x1920 (head and eye sizes, hands, glass, props, horizon).
3. Palette as hex per part (lamp-lit and night-lit where both occur); ink line weight in px (figure outline, inner
   lines, props, far set); the one-shade-shape rule.
4. The love details with counts and spacing (tally marks, cards, planks, snow forks, flakes, cobbles).
5. What moves and how (stream, breath, snore bubble, cards, flakes, beams, spinning hat, loosening fingers, flame
   lean, camera push in mkCam terms), timing in frames, and what must never move.
6. The three things a builder most likely gets wrong, and how to avoid them.
For the sheet, add how Mike maps onto a kit oldcel skin (head, hair/stubble, garments, hat, hand states).
Keep each section under 70 lines. End the file with one line: `LOOK: 5 images, sizes <w>x<h>`.
