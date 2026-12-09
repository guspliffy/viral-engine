# Crime sets, props and light (Opus design, 9 Dec 2026; part 1 revised to look C the same day)

Jonny picked look B, "illustrated study" (reference `ref-B-illustrated.png`, bottom row), for the crime base. People
are designed by Fable in `DESIGN-PEOPLE-B.md`; this file covers rooms, props and light: part 1 is the reusable set
language for every crime room, part 2 is the pilot room. A builder codes it without making creative choices.

## Part 1. The set language for every crime room (look C, 9 Dec rev.)

Target: Jonny's crime "Movement and grips" sheet, `ref-C-movement-grips.png` (stair rail, low reach, umbrella walk),
which replaces the dark painted look B for sets. Rooms are clean illustrations: every object has a thin warm line, two
soft flat tones, gentle light glows, and the background recedes by getting lighter and lower in contrast. People sit
on top with a slightly stronger line. Never hard black lines, never heavy darkness, never noisy texture.

1. **Values.** Mid-light overall: the frame lives in warm mid tones (stone, wood, paper), darks are soft
   browns (`#3a2c26` darkest), highlights cream (`#f6ecd8`). Mood comes from light colour and where the glow sits,
   not from black. A night scene lowers everything by about a third and cools the far planes; it is never pitch dark.
2. **Line.** Every set object has a line: `#5a4436` (warm brown, lighter than the people's `#3A2A22`), width
   0.0012 x frame height near (about 2.3 px at 1920), 0.0008 far, round caps and joins, no wobble. Objects beyond
   6 m take the line colour mixed 40 % toward their fill. Plane joins (wall to floor) get a line only where the
   reference shows a skirting or edge.
3. **Tones.** Each material: a base fill and ONE soft shade tone (cel shapes with straight or gently curved edges,
   not gradients), plus where a light hits, a soft glow (point 5). Wood shows grain as 2-3 thin lighter strokes per
   board, stone as a few faint block joints, boxes as one tape strip. No noise patterns, no hatching.
4. **Depth.** Three layers: foreground props (full contrast), the action plane (full contrast), the back (windows,
   far walls, outside: lighter by 20 %, desaturated by 30 %, line faded). Outside a window: a pale cream-blue sky and
   simple flat buildings or trees, very low contrast. Floors: soft contact shadow ellipse under every standing thing
   and person (`#3a2c26` at 0.22). Wet ground: a mirrored, blurred and faded copy of the vertical things above it.
5. **Light.** One visible warm practical per room (wall sconce, desk lamp, street lamp) with a soft round glow: a
   radial gradient halo (cream `#fff1cc` centre to transparent, radius 3-5 x the bulb) and a soft warm wash on the
   wall behind it. Window light is a pale, slightly cool rectangle wash on the floor or wall. Shade tones on the
   people and set agree with the key side. At most three light colours.
6. **Detail budget.** 6-10 hero props per room with clean detail (handles, brass fittings, mouldings, box labels as
   blank patches); everything else a shaded shape. Detail goes where the action happens (the rail, the shelf, the
   umbrella).
7. **Weather and life.** Rain as thin slanted lines (opacity 0.25, two depths, deterministic from t), soft drifting
   snow, leaves sway a little; lamps steady. Nothing flickers fast.
8. **Never:** lettering or readable text (labels are blank patches), black outlines, a heavy dark vignette, grain or
   noise, hatching, outlines thicker than the people's, saturated folklore colours.

### Palette (base; a night scene multiplies by `#b8b0c8` and lowers the back layer)

| Role | Colour |
|---|---|
| Warm practical glow | `#fff1cc` centre, wash `#f3d9a6` at 0.35 |
| Window daylight | `#e9eef0`, floor wash `#ffffff` at 0.18 |
| Stone / plaster wall | `#d9c8b4`, shade `#bfa98f`, joints `#b49c82` |
| Dark polished wood (rail, desk) | `#6e4630`, shade `#53331f`, grain `#8a5c40` |
| Grey-green woodwork / shelving | `#6f7768`, shade `#596053` |
| Cardboard boxes, files | `#c9a77a`, shade `#ad8a5f` |
| Brass | `#b08a4a`, shade `#8a6a35`, highlight `#e0c48a` |
| Floor tile / stone floor | `#cdbfae`, shade `#b3a593` |
| Rain-wet street | `#8d96a0`, reflection fade 0.35 |
| Set line | `#5a4436` |

## Part 2. The pilot sets: city records hall and rainy street, 1930s

Story use: Jonny's "Movement and grips" and "Interior poses" sheets (`ref-C-movement-grips.png`,
`ref-C-interior-poses.png`). One hall holds five of the six base actions (stair rail, low reach, desk rest, two-hand
carry, envelope handoff); the street holds the umbrella walk. Reusable for any police station, bank, archive, court or
office in later crime videos (swap the counter for a bank grille, the boxes for ledgers).

### Hall layout (world metres, y up, looking along +z then +x is screen right; floor y = 0)

Hall: x -6 to 6, z 0 to 9, ceiling 4.2. Back wall z = 9 with three tall arched windows; camera side open. Zones from
left to right so each action has its own corner and the wide shows them all.

| Thing | Where | Size and look |
|---|---|---|
| Floor | whole hall | large cream stone tiles 0.6 m (`#cdbfae`, joints `#b3a593`), soft window wash |
| Walls | back + sides | plaster `#d9c8b4` above a grey-green panelled wainscot (`#6f7768`, 1.1 m, framed panels) |
| Arched windows | back wall x -4, 0, 4, width 1.8, sill 1.2, top 3.6 | grey-green frames, 4x3 panes; outside a pale cream city facade with arched windows, flat, low contrast |
| Stair | against the left wall, x -5.9 to -4.7, rising along +z from z 4.5: 8 steps 0.17 high x 0.3 deep (top step at y 1.36, z 6.9), then a landing to the back wall | stone steps `#d9c8b4`, nosing line; a dark polished wood handrail on brass balusters on the open side (x -4.7), rail height 0.9 above each nosing; a brass wall sconce with a round glow at (-5.95, 2.4, 5.5) |
| Desk corner | left-centre (-2.2, 0, 4.5) | the Talker's desk: wood `#6e4630`, 1.4 x 0.75, top 0.76, front panel; a green banker's lamp; a framed map on the left wall; a plain wooden chair with a back at (-2.2, 0, 3.8) facing +z |
| Shelving aisle | right (2.5 to 5.5, 0, 3 to 8) | two grey-green steel shelf runs 2.6 m tall, 5 shelves (lowest 0.15 m), cardboard archive boxes `#c9a77a` with blank label patches, some bundles of papers; the aisle between them 1.4 m wide, pointing at the back window |
| Counter | across the middle-right (0.5 to 4, 0, 2.2) | grey-green panelled counter 1.05 m high, a polished wood top; a hanging globe lamp above at (2.2, 3.2, 2.2) |
| Small props | on desk, counter | files, an envelope (the handoff prop), an inkwell, a box with a lid (the carry prop, 0.45 x 0.3 x 0.3) |

### Street (umbrella walk)

A wet cobbled or flagstone pavement in front of a pale stone building with arched windows lit warm from inside; a
cast iron street lamp with a glow; two soft trees in the background; rain as part 1.7; reflections as part 1.4.
Late afternoon grey light (`#8d96a0` sky). The walker's umbrella is the prop (canopy 1.0 m, black-brown `#3a302d`,
shade `#2a221f`, eight ribs, a wooden crook handle).

### Light plan

- Hall default (day): window daylight from the back (pale washes on the floor), the stair sconce and the desk lamp
  on with soft glows, the counter globe on. Levels `o.light.day` (1), `sconce`, `desk`, `globe`.
- Hall evening: `day` 0.35, the three practicals carry the mood; back layer cooler. Never pitch dark.
- Street: `o.light.lamp` (street lamp glow), `o.light.windows` (the warm windows); rain on by default.

### Cameras (named by what they show; f3 = focal length in frame heights)

| Name | Shows |
|---|---|
| `wide` | the whole hall from the front at eye height: stair left, desk, counter, shelves right, three windows |
| `stair` | the stair from the right side, the climber full length, rail and sconce in frame (sheet: STAIR RAIL) |
| `aisle` | into the shelving aisle from its mouth, a kneeling reach at the lowest shelf (sheet: LOW REACH) |
| `desk` | the desk from the right-front, the seated person in profile-three-quarter, hand on the desk (sheet: DESK REST) |
| `carry` | down the aisle toward the camera, a walker carrying the box (sheet: TWO-HAND CARRY) |
| `counter` | side-on across the counter, two people handing an envelope over it (sheet: ENVELOPE HANDOFF) |
| `street` | side-on tracking along the pavement (sheet: UMBRELLA WALK) |
| `hand-*` | one insert per action at hand height, matching the sheets' close-ups |

The builder sets C, T and f3 by asking the camera (`aimAt`, `placeAt` in `lib/crime/cam.mjs`), never by reasoning
about pixels by hand.

### Prop contact points (for needs and needcheck)

Declared in `anchors` so shots name them and needcheck measures every frame:
- `rail(s)`: a point on the handrail top line at parameter s (0 bottom, 1 top); the hand grips over the top.
- `shelf.low.front`, `files.low`: the lowest shelf edge and the bundle the low reach pulls (grip: pinch-palm).
- `desk.top`: the desk top plane (rest: flat palm, fingers toward the far edge).
- `box.gripL`, `box.gripR`: the lower side edges of the carried box (two grips on ONE prop transform).
- `envelope.endA`, `envelope.endB`: the two short ends (pinch-fingers; both actors hold the same prop during the
  pass, then A releases).
- `umbrella.handle`: the shaft just under the canopy (grip-fingers; elbow bent, hand at chest height).
- `chair.seat` (y 0.46), `counter.top` (y 1.05).

## Part 3. What the builder makes

1. `lib/crime/look-c.mjs`: the shared set helpers from part 1 (line + two-tone fill by material, glow halo and wall
   wash, window wash, contact shadow, back-layer fade, wet reflection, rain), each taking the camera K. Deterministic.
2. `lib/crime/sets-c.mjs`: `records-hall` and `rain-street` entries in the bank interface (`BANK-BRIEF.md`: draw,
   cams, anchors, lights, opts), using look-c.mjs.
3. A style frame per camera with the Talker in it, for the design check and Jonny.
