# La Mano Peluda: design review R2 (Fable, 1 Dec 2026)

Sheets reviewed: design-sheet-v2, frame0-v2, heldmoment-v2, frame0-strip-v2, hand-poses-v2, people-v2, sets-v2, against
FABLE-R1.md and FABLE-R1-FIXES.md. Pixel values are at 1080x1920.

## The main question: does it read as a scary hairy HAND at phone size?

The hand DESIGN now works: on the model sheet (cells 29, 30, 31, 34, 37) and in cells 6 and 13 it is a hairy hand at
once. The SHOTS still hide it. Every view that works shows the back plate or the palm with four fingers side by side
and the bandaged wrist. Every view that fails is low and side-on or front-on, so the fingers become legs.

| Cell | Reads as |
|---|---|
| Frame 0 | No. A shaggy lump on four stilts (tarantula), brown on brown tile, hovering 60-150 px above its shadow, the stump hidden. |
| 1 | No. A small furry animal with a bandaged tail. |
| 2 | No. A furry hook, the letter F on a post. |
| 4 | No. A dark furry arm with a hoof for a thumb, the stump cut by the right edge again. |
| 11 | No. A spiky lizard lifting its head (the raised index is the head, the bristled back the ridge). |
| 13 | Yes. |

## R1 items

1. Hand build: CONFIRMED on the model sheet (thick lobes, thumb, wrist). The shots hide it, see fix 1.
2. Frame 0 camera: PARTLY. Camera, sock, dinosaur, crayon and streaks are done; the hand is 405 px tall (21 %) and
   does not read, see fixes 1 and 2.
3. Held moment: CONFIRMED. Neck, shoulders, braid, eyes at y 790, ridges under crisp stripes. The best frame in the pack.
4. Bodies in bed and cloth: PARTLY. Mounds and cells 10 and 14 are done; the cat lump in cell 3 still cannot be found
   and the dinosaur fleece has dark blotches, see fixes 5 and 6.
5. The flip: PARTLY. The camera and the reach read; the torso is still a boneless tube, see fix 7.
6. Hand surface: CONFIRMED (blunt caps, one-tone palm, tufts, dirty bandage).
7. Small dark hand: PARTLY. Sizes, post and rim are done; the cell 2 and cell 11 poses do not read and the cell 9 nails
   are too small, see fixes 3, 1 and 8.
8. Too dark, half empty: CONFIRMED. The room is a real place now.
9. Valeria's face: CONFIRMED. Six distinct heads; cell 10 is appealing.
10. Cat: CONFIRMED, one skin.
11. Hallway: CONFIRMED. The door reads as a door; one stiff foreleg, see fix 9.
12. Tomi: CONFIRMED. Proportions, bent arm, shin and sock off the edge in frame.
13. Sheets: CONFIRMED. One pose per cell is what proves the hand design.

## The designer's departures

- Fingers 0.35 W thick instead of 0.24 W: ACCEPTED. Thicker is right; my number was too thin.
- Frame 0 hand centre at y ~1000 with the near floor filled: the centre is ACCEPTED; the frame is not, because the hand
  does not read and the lost sock is brighter than the hand (fix 2).
- Cell 3 face 20 % wide to keep the lump in frame: the face size is ACCEPTED (her eyes over the hem read), but the lump
  it was traded for is not readable (fix 5).
- The door outside the wide frame, only its light showing: ACCEPTED.
- Body poses as the rotated rig (sheet only): ACCEPTED.

## Fix list (phone size only)

1. **The decisive shape fix: frame 0, cells 1, 5, 11.** Use the cell 29 silhouette in every floor shot. The camera
   sees the back of the hand as one broad plate from 30-40 degrees above, the four fingers side by side and touching
   for the first third of their length, the whole bandaged wrist in frame at one end. Stance low: palm 3-4 cm off the
   tile, fingers bent 35 degrees or less from the floor, never stilts. Back fur lies flat in the walk (bristle 0,
   tufts 30 degrees or less off the surface); the pale band along each finger becomes a 10 % soft gradient. This
   withdraws my R1 line "knuckle row highest, wrist lower" for front views. Cell 1: same view, hand 60 % of frame
   width or more, index and middle lifting toward the sock. Cell 11: camera from Valeria's mattress (0.55 m high,
   looking down 40 degrees), fingertips toward the camera, index lifted.

2. **Frame 0: frame0-v2.** Camera up to 0.40 m, the hand 0.5 m from the lens, 520 px tall or more with the wrist.
   Widen the moon stripe (now y 715-925) to y 720-1250 so the whole hand is a dark shape on pale tile. A 60x18 px
   contact shadow under each planted fingertip, and the cast shadow starts at the tips. Remove the orange ring
   (x 790-875, y 800-920) and the marble at the stump, the white oval at (578, 576), the purple dome cut by the right
   edge and the blurred band at y 30-160. Lost sock (x 0-640, y 1475-1650) 50 % darker. The hanging sock is a straight
   tube: give it a heel and a 120 degree ankle so it is a foot. The hand travels 150 px or more toward the sock in the
   first 1.8 s; in the strip it walks on the spot.

3. **Climb: cell 2 (and 32).** Back of the hand to the camera, fingers pointing UP the post with the tips hooked round
   its sides, thumb out to one side, the bandaged wrist hanging below with the loose end: the cell 31 silhouette seen
   from behind.

4. **Reach: cell 4 (and 33).** A pointing hand from the back-3/4, 30 degrees above: index out to the sock, the other
   three fingers curled as one lobe, the thumb folded over them (not hanging down), the whole wrist in frame with a
   60 px margin, candle rim #e8a050 on the top edge.

5. **Cat lump: cell 3.** The plant is a pale haze lost in the diamond pattern. Make it a 35 cm dome that breaks the
   blanket's contour at the foot end: a dark contour line, a lit rim on the candle side, a contact shadow, the Saltillo
   lines bending 30-40 px over it.

6. **Dinosaur fleece: cells 8, 13, 23-26.** The dark blotches read as stains or holes. Replace them with form shading
   along the body mound, 25 % darker than the base at most. The thin fold lines on every blanket read as stray hairs:
   make each a soft tapered shadow wedge 20-40 px wide, or remove it. Cell 8: lift the blanket edge over Tomi's knee
   with a shadow under it, so the leg comes out from under the blanket instead of lying on the drape.

7. **The flip: cell 12.** The torso is a curved tube with the stars in one row like a caterpillar, and the shoulder
   and elbow show as outlined balls. Fix: trunk 1.3 head-widths at the shoulders and 1.1 at the waist, 2.2
   head-heights long at most; joints filled with no outline; stars scattered.

8. **Nails: cell 9.** Built to my number and invisible on a phone; the number was wrong. Four filled dark caps 70 px
   tall or more, the moon rim #8fa6d8 on top, a hint of finger fur fading into the dark behind them.

9. **Small: heldmoment-v2 and cell 15.** A hard vertical seam in the chest shading at x ~535, y 1030-1230: smooth it.
   The cat's scratching foreleg is a stiff horizontal bar: bend the elbow and rest the paw on the door 10 cm above
   shoulder height.

Fixes 1-4 are the monster and block the build. Fixes 5-9 can be done inside the build without another round.

DESIGN: FIX 9
