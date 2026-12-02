# La Mano Peluda: design review R1 (Fable, 1 Dec 2026)

Sheets reviewed: design-sheet-v1, frame0-v1, heldmoment-v1, frame0-strip-v1, hand-poses-v1, people-v1, sets-v1.
Bar: Tiger (korea-sheet), Sandman, Baba Yaga. Pixel values are at 1080x1920.

Keep: the moon stripe with bar shadows (cells 12, 24), the painted headboards, the Saltillo diamond, the striped sock,
Valeria's eyes, and the palm-to-camera rise (cell 6), the only pose that reads "hand" at once.

Where it falls below the bar: the monster reads as an animal, subjects are small inside half-empty dark frames, the beds
have no bodies in them, and the cloth is blurred where Tiger and Sandman are crisp.

1. **Hand build: frame0-v1, strip, hand-poses 0 / 1 / 5 / 11.** At phone size it is a four-legged furry animal (sloth,
   anteater), not a hand: a long low back (320 px) on thin hanging fingers, and the thumb drops straight down from
   mid-palm like a hind leg. Rebuild: palm as long as it is wide (W = 11 cm; 28 cm wrist to tip as the brief says, the
   build is 20 cm). Fingers 0.65-0.9 W long, 0.24 W thick, one bend. Thumb 0.28 W thick, rooted on the palm's side
   0.3 W from the wrist, pointing forward and out. In the walk the knuckle row is the highest point (0.9 W above the
   floor), the wrist lower.

2. **Frame 0 camera: frame0-v1.** The hand is 370 px tall (19 % of the frame; the rule is 25 % or more), side-on, and
   its stump is cut by the right edge; y 0-200 and y 1320-1920 are dead dark. Move the camera under Tomi's bed, looking
   out across the gap (still F1). The sock hangs near, top left, about 500 px tall. The hand crosses the moon stripe
   toward the camera in front-3/4, five digits fanned, the whole stump in frame with a 60 px margin, 520 px tall,
   centre at y 800-950, candle fill #c9783a on the fingers. Near floor at most 20 % of the frame. If the camera stays:
   hand whole in frame, 480 px or taller, turned 30 degrees toward the camera. Also: the dinosaur reads as a mint slug
   and is brighter than the hand (give it legs, neck and tail, darken to #4f7a66); the crayon is blurred (sharp); the
   ghost streaks at y 350-470 go.

3. **Held moment: heldmoment-v1, cells 16 / 17.** Her head sits like a ball on a straight hem (y 540-610): no neck, no
   shoulders, no body mound. The blanket is a flat flag, and the hand is a flat black shadow print with 8-10 px
   stair-steps. Fix: the hem curves round the neck; the shoulders lift the blanket 6-8 cm on each side; the braid
   starts behind the ear, not at the jaw. Finger ridges embossed: candle-side highlight #d98a4a, shadow on the far
   side, stripes bending 15-25 px over each ridge, crisp stripe edges. Shift the picture down 450 px so her eyes sit at
   y ~780, clear of the caption band (y 200-640). Cell 16: the lump is about 3x the hand's size; make it 28 cm (30 %
   of the blanket width).

4. **Bodies in bed and cloth: cells 3, 7, 8, 10, 13, 14.** Each kid is a head on a pillow above a flat rug. The cat
   lump in cell 3, the story's plant, cannot be found. Faces are 12 % of frame width. Blurred, pixel-stepped cloth sits
   next to crisp outlined heads (two styles in one frame; the house rule is a sharp frame). Fix: a body mound from
   shoulders to feet, 8-12 cm high, with a lit side and a shadow side; the cat lump a clear 35 cm dome at the foot end
   with a contact shadow; crisp stripe edges and 4-6 drawn fold lines per blanket, no blur. Camera in until the face is
   30 % of frame width or more in cells 3 and 14. Cell 10: face centred at 40 % from the top, 60 % of frame width, not
   cut by the right edge. Cell 13: Tomi's foot as a bump under the palm.

5. **The flip: cell 12.** Valeria is a flat purple kite hovering over the gap with a tube arm about 1.5x too long; the
   low camera turns the bed sides into walls. Fix: camera 1.3 m high, pitched down 20 degrees, 1.5 m from the foot end.
   Torso with shoulders and ribcage leaning 60 degrees, hips under her own blanket, left hand planted on the
   nightstand, right elbow slightly bent, hand closed on a fold of the dinosaur blanket in mid-arc over the sock. Her
   figure 45 % of frame width or more.

6. **Hand surface: hand-poses 4, 6, frame0-v1.** Thin fingers, hooked talons with white highlight lines, and pale
   rectangular plates on the undersides (a robot glove in cells 4 and 6): this is the detail the simple-hands rule
   removes. The fur is a hard cardboard edge with straight spikes (hedgehog in cell 6, a grey brush strip in cell 0).
   Fix: nail = one blunt dark cap #1a1210 over the last 20 % of the tip, overhang 0.06 W at most, no highlight line.
   Underside one tone #8a7a5e, no insets; one soft pad shadow on the palm. Fur: 12-16 overlapping curved tufts that
   break the silhouette, 3-5 strands each, 18-30 px long at frame-0 scale, flowing knuckles to wrist, shortest on the
   fingers; two browns (#3a2a22, #5a4030) plus the rim. Bandage down to #a89a80 with stains, so the fingers lead the
   eye, not the stump.

7. **Small dark hand: cells 2, 9, 11.** Cell 2 (the name line, 4-6.5 s): the hand is 20 % of frame width, brown on
   navy, on a 5 cm stick of a bed leg. Cell 11 reads as a tarantula. Cell 9: the nails are three 3 px arcs. Fix:
   cell 2 camera in until the hand is 45 % of frame width or more, the bed leg an 8 cm turned post, candle rim #e8a050
   3-4 px on the near edge. Cell 11 front-3/4, index lifted toward the camera, 40 % of frame width or more. Cell 9:
   four nail tips 28-32 px tall with moon rim #8fa6d8 at the edge of the dark slot.

8. **Too dark, half empty: cells 5, 9, 11, 23-26.** The bottom 45-60 % is flat dark (the lower half of cell 5 is a
   blank grey plate), and the palette is muddy brown-navy against Tiger's saturated night. Fix: only the under-bed
   slot stays near black (#0a0a1e); unlit floor up to #5a3a3c; moonlit whitewash #8f9bd0, shadow wall #3d426e. Frame
   so dead floor is 20 % or less. Room wide (23-26): camera 1.5 m closer, the beds across the lower 60 %; add the door
   with its light gap and the lucha mask the brief lists.

9. **Valeria's face: people 18 / 19, heldmoment-v1.** The dark blocks under her eyes read as bruises, the lips are
   near black, and a lighter stripe runs from forehead to chin. The six heads in cell 19 look alike at phone size.
   Fix: 5-7 freckle dots per cheek plus a 15 % soft shadow; lips #8a4a44; one soft candle gradient across the face.
   Fear 1.0 = inner brow ends up 12 px (head 450 px wide), white showing above the iris, mouth open 50x35 px. Hold =
   cheeks 6 % wider, lips a pressed line. Pyjama stars 2x bigger, #e8c85a.

10. **Cat: people 21, cells 7, 15.** A jointed puppet: the haunch circle and leg segments are outlined, the white
    socks are square boots, the tail is a line (house rule: one continuous skin). Fix: one silhouette with a curved
    spine, legs that taper, sock edges as a soft fur zigzag, the tail a 3 cm tapered tube, the bent ear readable at
    360 px.

11. **Hallway: cell 15.** Searchlight wedges on the wall, the door is a dark sliver, the corridor is hall-sized, the
    cat is 18 % of frame width. Fix: camera 0.35 m high, 1.2 m from the door; the door at 30 degrees filling 55 % of
    frame width, with panels, a handle and the dark gap under it; hallway 1.1 m wide; one soft lamp pool; the cat 35 %
    of frame height or more, one paw on the door.

12. **Tomi: people 20, cell 8.** He shares Valeria's rig, so he reads as a short adult (head about 1/6.4 of height).
    The turnaround reads as two socks. The raised arm is a straight stick. The hanging foot, the point of the beat, is
    not in cell 8. Fix: head 1/5 of height, legs 45 %; one foot bare; elbow bent 90 degrees on the pillow; camera from
    the foot-end side so the shin and sock hang off the mattress edge in frame.

13. **Sheets: hand-poses 22, people 18, design sheet cell 6.** Poses drawn 60 px wide cannot be judged (retreat, rest
    and feel are not reviewed). Fix: one pose per cell, the figure 60 % of cell width or more; add Valeria's body
    poses from the brief (tuck, listen, lean, lie back); keep the big head's braid off the turnaround figures; the
    dust bunny in cell 6 reads as a tissue, make it a grey wisp.

Not found: `docs/rules/design-brief.md` is not in the repo, and the v2 opening table is only in the project-files copy
of options-v1.md. Judged against DESIGN-BRIEF.md, the checklist as copied in SELF-CHECK.md, `docs/rules/story.md` and
the simple-hands rule in `docs/rules/movement.md`.

DESIGN: FIX 13
