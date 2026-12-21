# Banco Río heist: sets, props and light (Opus design spec, 3 Dec 2026) -> builder builds, Fable checks once

For the builder: type this as written. Where a number is given, use it; where a camera is given, keep it and move it
only to hit the size targets in the same row (then write the new numbers in SELF-CHECK). Story: `STORY.md` v1b (locked),
shot numbers are STORY's. People, the toy pistol, the briefcase, the Teller's flip phone, the blanket colour and every
hand are Fable's (`DESIGN-PEOPLE.md`): this file places them, frames them and lights them.

**Look.** SomeOnesCrime old cartoon (the approved Villisca v4 look): thin warm ink, flat fills + ONE shade tone per
form, painted light as flat hand-cut pools in screen blend (soft radials with >= 4 stops), film finish
`tools/svg2d/oldcel-finish.mjs` on every frame. Real places at true scale, Buenos Aires summer 2006, loving detail.
**NO LETTERING ANYWHERE:** no bank name or logo, no signs, no numerals on clocks, phones, police cars, notes or labels.
**Code.** Sets, props and light go in NEW `tools/svg2d/lib/crime-heist-rio-sets.mjs` (one owner; people live in
`crime-heist-rio-people.mjs`, which imports `LIGHT`, `policeAt` and `rimAt` from here). Base: `oldcel.mjs` (ink),
`oldcel3d.mjs` (pinhole 3D: `mkCam(C, T, f3)`, metres, y up), `crime-hk-rooms.mjs` (`light`, `litPlane`, `boxL`,
`boards3`, `tiles3`, `wainscot`). COPY (never import, never edit) these Villisca helpers into the new lib:
`bin`, `slab`, `grade`, `pool3`, `softPlane`, `beam3`, `segs3`, `shell`, `casing`, `doorLeaf`, `motes`, `floorShadow`,
`shadowRect` (find with `node tools/svg2d/apiindex.mjs tools/svg2d/lib/crime-villisca.mjs`). Ink `#1c1a28` (Villisca's).
Every 3D set = `fn(K, t, o)`; close-ups = `fn(t, o)` in frame px. Deterministic: `h2()` seeds and `t` only.
**Camera convention (mkCam):** looking +z puts +x on screen RIGHT; looking -z puts +x on screen LEFT. Default f3 1500.
**Phone rules (guide A1):** caption band y 200-640 stays calm (no hero prop, no face, no flashing light in it); faces'
eyes at y >= 780; hero props >= 220 px on the long side; lines that must read 6-9 px; dead area <= 20 % (street 30 %).

## 1. One object, one colour (every shot)
| Object (shots) | fill / shade, accents | read at phone size |
|---|---|---|
| Glass front, bank (1, 3, 5-9, 16-19, 26) | aluminium frames `#a7afb8` / `#6f7782`; glass = bronze tint film: what is seen through it is `mix(view, "#5e554a", 0.45)`; the open door has NO tint | tinted panes vs the white-hot open doorway |
| Marble floor (2, 7, 15, 21, 22, 27) | cream tiles `#ebe3d3` / `#c9bfae`, veins `#b0a28c` 5-7 px, border band green marble `#2f4a3e` 0.30 m | cold, polished, reflective |
| Counter (5, 7, 13, 15, 22) | fluted dark wood `#6e4128` / `#4a2a1a`, green marble top `#3e5a4c`, brass kick rail `#d6a84a` | |
| Hanging clock (5b, 13, 22, 26) | white face `#fbf8f0`, ink hands 9 + 6 px, red seconds hand `#c8302c` 3 px, brass rim `#d6a84a` | the time-teller |
| Picture (15) | gilt frame `#d6a84a` / `#9a7230`; painting: pale river `#8ab8d0`, one white sail, green bank `#6a8a5a` | the trembling frame |
| Desk phone (12, 13, 19, 23) | cream `#e6dcc2` / `#bfb39a`, coiled cord `#6a6460` 3 m, red line lamp `#e0302a` | rings, lamp blinks |
| Tall cupboard (10, 20, 30, 32) | walnut `#5a3826` / `#3c2418`, two raised-panel doors, brass escutcheon `#d6a84a` | the SAME cupboard every time |
| Safe deposit doors (4, 10, 14, 28) | brushed steel `#b9bec6` / `#7f8590`, 2 brass keyholes `#c89a3a`, blank brass plate | rows of small doors |
| Round vault door (10, 28) | steel `#c9ccd2` / `#8a8f98`, 12 chrome bolts `#e8ecf0`, 3-spoke wheel | |
| Loot bag (10, 14, 20, 33-36, 39) | navy nylon duffel `#24324e` / `#172036`, grey side stripe `#9aa0a8`, silver zip | EVERY loot bag is this bag (39 too) |
| The note (4, 28, 29, 40) | squared notebook paper `#f4efe0`, grid `#a8c4e0` 2 px, blue ballpoint `#23308a` | 3 scribble lines |
| Police car (3, 8, 16-18, 32) | white `#f2f2ee` / `#b8bccc`, dark blue side band `#24407a`, light bar red `#e0283a` + blue `#2a5ae0` | no text, no crest |
| Field phone (12, 18) | olive case `#5b6248` / `#3d4332` (= Fable's handset), black cable reel | |
| Fake bomb (31, 32) | cardboard `#c09a64` / `#8a6a40`, grey tape `#b8bcc0`, wires red/blue/yellow, red twin-bell clock | |
| Boats (34, 35) | boat 1 grey `#3e434c` / `#272a31`; boat 2 olive `#57603f` / `#3a4128`; black rubbing strake; motor cowl `#cfd0c8` | two boats, two colours |
| Gold (14, 41) | `#e3aa3c` / `#a8762a`, glint `#fff0b0` | |
| Black water (34, 35, 41) | `#0e1c1e`, ripple lines `#3f6a70`, highlight `#cfe4e0` | water, not a hole |
| Teller's teal (people) | NOTHING teal within 300 px of her; no yellow in the hall (the Pregnant Client owns yellow) | |

## 2. Light states (code: `LIGHT.<name>`, same fields as Villisca's MODES)
| name | shots | hot / dark / amb / grade / amt / glow | key you can point at |
|---|---|---|---|
| NOON | 5, 5b, 6, 7, 10, 12-15, 19A, 20, 21 | `#fffaf0` / `#6a7392` / 0.36 / `#d4dae4` / 0.05 / `#fff6e0` | six cool ceiling panels `#f4f8ff` + the white-hot street through the open door |
| NOON_OUT | 16, 17, 18, 19B | `#fffbe6` / `#5b6a9c` / 0.40 / `#d8e2ee` / 0.04 / `#fff4d0` | high sun from the north (screen left in S2), short hard shadows, leaf dapple |
| HOOK | 1, 8, 9 | NOON with grade `#3c4a7a` amt 0.25 + `policeAt` spill | ceiling panels from above-front; red-blue through the glass (people: NIGHT rims, colours mix 0.25) |
| LATE | 22 | `#ffd08a` / `#5a4a6a` / 0.28 / `#e0b890` / 0.14 | low sun through the glass: long amber bars `#ffcf8a` across the marble to the counter |
| EVENING | 23, 24 (start) | `#ffb25a` / `#4a3a6a` / 0.24 / `#e0a070` / 0.20 / `#ffb860` | orange sun low in the west, long shadows, glass glare orange |
| DUSK | 3, 24 (end), 25, 26 | `#ffc890` / `#1e2a5e` / 0.12 / `#3c4f96` / 0.42 / `#ff9a50` | hall panels OFF from 22 on (picture choice, never said); sky `#1f2f6e` -> horizon band `#e07a3a`; police + flashlights |
| NIGHT | 27-32, 41 | `#ffd890` / `#1c3058` / 0.08 / `#34558e` / 0.52 / `#ffb35a` | flashlight cones, police spill, one warm source per set |
| VAULT_WORK | 4, 14 | `#ffc870` / `#2a2440` / 0.10 / `#4a4a78` / 0.45 / `#ffb050` | the caged work lamp (shot 14 adds the two tube lights at 40 %) |
| FLASHBACK | 33-36 | the set's own state, then: saturation -22 %, multiply `#7aa6b4` 0.18, blacks lifted to `#1a2a34`, warm caps at `#ffe6b8`, vignette 18 % | (people: FLASHBACK teal) |
| KITCHEN | 37, 38 | `#ffcf7a` / `#1e2c58` / 0.09 / `#34508a` / 0.50 / `#ffb860` | the stove-hood lamp (people: `#e8a860` rim one side) |
| ARREST | 39 | `#fff0d0` / `#5a5a80` / 0.34 / `#d8c8b0` / 0.07 | afternoon sun through plane trees, dapple |
| DESK | 40 | `#ffd894` / `#22284a` / 0.10 / `#3a4470` / 0.45 / `#ffc070` | green-shaded desk lamp |

**Police light, one clock for everybody.** `policeAt(t)` returns `{side, red, blue, amt}`. The NEAREST car's bar swaps
every 0.42 s with a 2-frame cross (exactly Fable's rim swap; `rimAt(t)` gives the people lib the same phase). Up to 9
further cars run the same 0.84 s cycle with seeded phase offsets and 30-55 % strength. Spill = soft flat blobs in
screen blend: red `#ff3340`, blue `#2f6bff`. Peak opacity: 0.45 on glass reflections, 0.30 on marble / ceiling / walls,
faces: rims only (people). `amt` 0..1 ramps with the number of cars (shot 8: 1 car at 0.0 s, 3 at 0.6, 10 at 1.4).
SAFETY (render check): frame-to-frame mean-luminance change <= 8 %, saturated red covers < 20 % of the frame in any
frame, no full-frame flash; each colour peaks 1.19 times a second (< 3 Hz).
**Flashlights** (26-32): cone = a flat wedge `#fff4d8` in screen blend 0.30, a hot ellipse at its end (0.55), 12 motes
drifting inside it; cone edges crisp (one style in a frame); hand tremble +-6 px at 5 Hz only in 29.
**Night measure (guide A8):** every NIGHT/DUSK/VAULT/KITCHEN still: mean luminance 22-40 % (25 % in the first 8 s:
shot 4!), near-black <= 30 %. Near-black `#0a0a1e` ONLY inside the hole, the open box slots and the tunnel far end.
**Fact note for the director:** sunset in Buenos Aires on 13 Jan is about 20:10, so at 7 p.m. the real sky was still
gold. DUSK compresses this (story locks "blue night" at 24-26); the hall-lights-off is a picture choice, never narrated.

## 3. Sets

### S1 BANK HALL (shots 1, 2, 5-9, 12A, 13, 15, 19A, 21, 22, 23B, 25-27)
**Plan (m).** Glass front on z 0 (x -6..6), back wall z 10, ceiling y 3.6. Looking -z = toward the street.
- **Glass front:** mullions 8 cm every 2 m, transom bar y 2.6, kick plate 0.25 m; centre double door x -0.9..0.9, h 2.4,
  brass push bars 1.2 m; a frosted dot band y 1.35-1.50 (dots 2 cm, pitch 4 cm, white 50 %). Vertical fabric blinds
  `#d8d2c0` on the panes x 2..6, half drawn, vanes 9 cm, each swaying +-6 deg (seeded phase, 0.3 Hz) in the fan's air.
- **Floor:** marble tiles 0.6 m (two creams, checker), green border band; floor reflection: everything standing on it
  mirrored at 12 % opacity, squashed 0.6, faded out over 0.5 m. Contact shadows under every foot, chair leg and body.
- **Counter:** x -5.4..2.6, z 6.0..6.65, top y 1.08; front panel fluted (groove every 6 cm) standing on brass feet with
  a 0.14 m dark shadow gap above the floor (shot 7 sees shoes through it); glass screen y 1.12-1.70 with 3 teller windows
  (arched slot at counter level, a speaking grille of 19 dots); a lift flap x 2.6..3.4 into the staff side. Staff side:
  3 stations at x -4, -1.5, 1.0: beige CRT monitor `#cfc8b8` with a blue-grey screen `#7f93b8` (no text), a stamp rack,
  a swivel chair (the Teller's at x -3.4 carries her blazer).
- **Hanging clock (the only clock):** double-faced, dia 0.60, centre (-1.0, 2.55, 6.3) on a 0.6 m brass rod from the
  ceiling, faces +z and -z; 12 tick marks, NO numerals. Time per shot: 5 12:20 · 13 2:40 · 16-17 (outside) · 19A 4:30 ·
  21 4:48 · 22 4:52 (the minute hand ticks once at 1.0 s) · 25 6:50 · 26 7:00.
- **Back wall z 10:** cream plaster `#efe4cf`, wood wainscot to 1.0 m `#8a5a3a`; the picture (0.70 x 0.50) centre
  (-3.6, 1.75), visible from the Teller on the floor; the vault-room door x 3.7..4.7, h 2.15, walnut, brass push plate,
  an overhead door-closer arm (it folds in 0.6 s and the latch "clicks" in 21); a security dome at (-5.8, 3.45, 9.8),
  red LED blinking 1 Hz.
- **Office corner (+x, by the glass):** desk x 3.6..5.0, z 2.25..2.95, top y 0.76, walnut laminate, chrome legs; on it
  the cream phone at (4.0, 0.76, 2.4), a pen cup, three blank folders, a small desk flag (light blue / white / light blue,
  a gold sun disc, no text), a black swivel chair at (4.3, 0, 3.4).
- **Waiting side (-x):** 3 chrome + black vinyl chairs along x -5.6 (z 2..3.6); water cooler at (-5.6, 0, 4.4) (blue
  bottle, a bubble rises every 4 s); rubber plant in a terracotta pot by the glass corner (-5.4, 0, 0.7); a brochure
  rack (-5.7, 0, 5.2) with blank coloured leaflets; 4 brass queue posts with a burgundy rope `#7a2030`, x -4.2..-1.0, z 4.8.
- **Ceiling:** white grid tiles 0.6 m (`#eef0ee`, grid `#c8ccd0`), 6 panel lights 1.2 x 0.6 at x {-3, 0, 3}, z {2.5, 7.5};
  two ceiling fans at (-2.6, 3.25, 3.8) and (2.6, 3.25, 3.8): 4 walnut blades, span 1.3 m, brass motor, 0.55 rev/s
  (7.2 deg per frame: never near 90 deg per frame), a faint rotating blade shadow 10 % on the marble below.
- **Moves:** fans, blinds, cooler bubble, dome LED, clock seconds hand, police spill, dust motes in the door's sun bar.
- **Details out of love:** the painting is a river with a small sailboat (it foreshadows the boats); a forgotten
  deposit slip and a ballpoint on its chain at window 2; a fingerprint smudge on the glass door at push-bar height.

### S2 THE STREET (shots 3, 12B, 16, 17, 18, 19B, 23A, 32 opt.)
**Plan (m).** Bank facade on z 0 facing the street (z < 0); looking +z, +x is screen right. Sidewalk z 0..-3 of grey
`baldosa vainilla` tiles 0.20 m (`#cfc4ae`, 9 raised dots each, grout `#a89c86`), granite kerb at z -3 (0.15 high),
asphalt street z -3..-11 (`#5a5c66`, tar patches), opposite sidewalk z -11..-14, opposite building on z -14.
- **Bank:** ground floor = the S1 glass front; upper floor y 3.6-7.0 cream render `#efe2c4` with 3 windows with
  blinds; a dark red fascia band `#8e2a2c` y 3.4-4.0 (blank); a blank stainless ATM recess at x -5.2; a steel side
  door at x 7.4 in a side passage; a parapet with a split-AC unit dripping (a drop every 1.6 s).
- **Opposite building:** 3 storeys, flat roof y 9.6, parapet to 10.5, cream-ochre `#e0c89a`; on the roof a black water
  tank on a brick plinth at (-1, 9.6, -16), a TV antenna, a clothesline with two white sheets (they swing), a satellite
  dish. Snipers (people) prone at the parapet at x -4, 0, +3.
- **Trees:** tipas (Buenos Aires street trees) at x -9 and +8 on the bank side (z -2.4), x -6, 2, 10 opposite: trunks
  0.5 m, crowns meeting over the street at y 5-12; yellow tipa blossoms scattered on pavement, car roofs and gutters;
  leaf dapple on the ground (light `#fff2c8` patches on shadow `#6a7aa0`); 4-6 leaves/blossoms falling at any time.
- **Police (final layout, shot 18):** 10 cars: P1 (0, -6.5) angled 30 deg, P2 (-4, -7), P3 (4.5, -7.5), the rest along
  x -14..14 at z -5..-9, doors open; a dark blue tactical van (8, -8); an ambulance (white, orange band) (-12, -9); a
  blank white TV van with a dish mast (-16, -10); blue-white striped tape (no text) across the street at x +-12 with a
  crowd as flat silhouettes behind it. Officers (people) in front of the main door and the side door.
- **Negotiator post:** a folding table behind P2 at (-5.5, 0.75, -9.5): the field phone, a thermos, a notepad with
  blank lines; its black cable runs across the asphalt in seeded wiggles to the bank door's foot.
- **Moves:** light bars, falling blossoms, sheets on the line, heat shimmer above the asphalt (NOON_OUT), AC drip.
- **Details out of love:** the BA trash basket on a pole at the kerb; a cat on the opposite balcony watching the police;
  blossoms stuck to a police windscreen.

### S3 VAULT ROOM (shots 4, 10, 14, 20, 28, 30, 32A)
**Plan (m).** x -3..3, z 0..5, ceiling 2.6; plaster `#d8d4c8`, terrazzo floor `#8a948c` / `#646c66`.
- **Round vault door** in the wall z 0, dia 1.9, centre (1.4, 1.05), 0.5 m thick (side face visible, guide A10: turning
  cards get thickness), hinge at x 0.45, opens OUTWARD into the corridor (0 -> 100 deg over 1.6 s, ease, in shot 10);
  through it a bright corridor `#f4f0e4` throws a ROUND patch of light onto the terrazzo.
- **Boxes, 145:** back wall z 5: 9 x 9 doors 0.30 x 0.21 (x -1.35..1.35, y 0.30..2.19); left wall x -3: 8 x 8 doors
  0.30 x 0.235 (z 1.4..3.8, y 0.30..2.18). Each door: frame 1.2 cm darker, 2 keyholes, blank plate, a small drop handle.
  States per door: `closed`, `open` (hinge angle 70-115 deg seeded, door thickness 2 cm drawn, slot `#0a0a1e` inside),
  `drawer` (steel drawer 0.55 deep slid out 0.3). Shot 14: 3 doors pop in sequence (0.8 s apart, moving left).
  Shot 28: 140 open, 5 closed, seeded. Build the closed wall as ONE pattern + only the changed doors as separate shapes.
- **Tall cupboard:** just inside the door against x +3, z 0.4..1.3, depth 0.55 (front face x 2.45, 0.1 m from the door
  opening's edge: the Planner brushes it walking in), h 2.1; doors face -x. It has NO floor panel: under it the
  hole 0.7 x 0.6 (x 2.5..2.95, z 0.5..1.2), broken terrazzo edges with a 4 cm pale raw edge, a rope ladder tied to the
  cupboard's inner rail; the hole is near-black `#0a0a1e` with one cold rim line where the flashlight hits (30).
- **Cork board** on the back wall hard right of the boxes: x 1.40..1.90, y 1.30..1.90, cork `#b98a52`, 2 blank memos
  and the note (an A4 squared page 0.21 x 0.30, pinned flat, its fold-in-four crease cross visible) on a brass pushpin
  `#d6a84a` at (1.65, 1.6). Steel viewing table at (0, 0.9, 3.0), 1.2 x 0.6. Two caged
  tube lights on the ceiling (z 1.5, 3.5). Fire extinguisher (red, blank) at (-2.8, 0, 0.4).
- **Work lamp:** caged inspection lamp, orange rubber handle, hung from a box handle at (-0.4, 1.9, 4.95); swings 3 deg
  at 0.5 Hz; its warm pool `#ffc870` (dia 1.6 m) on the back boxes.
- **Robbers' mess (14 on):** a yellow-black hammer drill with its cable, a red-painted crowbar (0.75 m, bare steel ends),
  empty box drawers on the floor, velvet jewellery pouches, one pearl string on the terrazzo (love detail), drill dust
  in a pale heap under the left wall.
- **Moves:** lamp swing, drill dust falling (14), flashlight cones (28-30), a pushed door still swinging on its hinge.
- **Details out of love:** the pearl string; a rubber band and a gold earring caught in an open slot catching the beam;
  the cupboard's brass key still in its lock with a tassel.

### S4 THE TUNNEL (shots 30 view down, 31, 32B, 33)
Local: shaft 0.7 x 0.6 down 3.0 m under the cupboard; tunnel axis +z from the shaft foot (z 0) to the drain (z 18);
floor y 0 at z 0 falling 10 deg to y -1.4 at z 8, flat after. Section 0.9 wide x 1.0 high, arched top. Earth = Buenos
Aires tosca, red-brown clay `#9a5a3a` lit / `#5a3022` shade, pick marks in seeded clusters of 4-6 short gouges; pine
props (2 posts + a header) every 1.5 m `#b88a52`; two planks on the floor as a slide; a blue corrugated air hose along
the right side; a cable on the left wall with bare bulbs every 3 m. Fake bomb at z 4.5 on the planks, a rope tied round
it back to the ladder. Light: 31, 32B NIGHT (flashlights only; the clay keeps mean >= 22 % from the cones + a cool fill
amb 0.10); 33 FLASHBACK with the bulbs ON, each bulb a warm pool 0.9 m on the clay. **Moves:** dirt trickles from the
roof (a few grains every 0.7 s), a drip, bulbs swinging after each body passes (33). **Love:** a mate gourd and a
thermos left on a prop ledge; a chalk tally on a plank (strokes only); a muddy work glove.

### S5 THE STORM DRAIN (shots 34, 35)
Local: axis x (flow toward -x at 0.3 m/s), circle centre (y 1.5, z 0), inner dia 3.0, brick `#8a4a32` / `#4a2a22`,
mortar `#6a5a4a`, courses following the barrel; black water to y 0.75 (surface 2.6 m wide); a slime line `#3a5a3a` at
the waterline, white lime drips under the crown, rusty ladder rungs in the wall. The tunnel breaks in through the wall
at (x 0, y 1.6, z +1.3): ragged hole 0.9 x 1.0, broken bricks, clay behind, a plank ramp to the water. Street grates in
the crown every 25 m: short shafts up to a grate (FLASHBACK 4:45 p.m.: white-gold daylight `#fff4d0` shafts in screen
0.30 with motes, landing as bright barred patches on the water). Boats 1 (3.0 x 1.4 m, tubes dia 0.42) and 2 (2.7 x
1.3) moored by the ramp, bow ropes to a rung; plywood transoms, 4-hp outboards (grey cowl, black leg, red pull handle),
a yellow paddle `#e0b030` strapped inside each, the bags on the floorboards. **Water reads as water:** ripple lines
moving with the flow, the shafts and the hole reflected and broken, tipa blossoms and leaves drifting, a V-wake behind
each motor; never a flat black area over 15 % of the frame. **Moves:** flow, drifting blossoms, caustic ripples on the
lower bricks, motor vibration (+-1 px, alternate frames), exhaust puffs, drips. **Love:** a flip-flop caught on a rung;
the planner's pencil on the boat tube; moss in the mortar joints by the grate shafts.

### S6 GRATE FROM BELOW (shot 35) = S5 at a grate
The grate shaft 0.6 x 0.9 m rising 1.2 m from the crown to a cast-iron grate (7 bars 4 cm, gaps 8 cm) against a white
afternoon sky with tipa leaves and the underside of a police car's bumper at one end. The bars throw crisp light bars
on the boat and the four heads (light lands, guide A8): white `#fff4d0` tinted by `policeAt` (red, blue, red) as the
boat passes, 0.9 s from bow to stern. Muffled: the police car's light bar is visible as a coloured glow at the grate edge.

### S7 THE MANHOLE CORNER (shot 36)
A quiet residential corner 14 blocks away, FLASHBACK over NOON_OUT at 4:50 p.m.: a chamfered corner house (`ochava`)
with ivy `#4a6a3a` on a cream wall, a low iron fence, a plane tree, granite cobbles `#6e6a70`. Manhole at (0, 0, 0) in
the street 1.2 m from the kerb: cast-iron lid dia 0.65 `#3a3a40`, radial + ring ribs (no text); it lifts 0.12 m and
slides 0.4 m. A plain white high-roof van (no logo) stopped beside it, sliding door open toward the hole, 1.0 m away.
**Moves:** lid, van door, leaves, a sprinkler ticking in a front garden. **Love:** a kid's bicycle on the fence; the
BA trash basket on its pole; a sleeping dog on the warm cobbles that lifts its head.

### S8 THE KITCHEN, NIGHT (shots 37, 38)
Local: x -1.5..1.5, z 0..2.6 (back wall), ceiling 2.6. White wall tiles 15 cm to 1.5 m with one blue-green band row,
pale yellow paint above `#e8d8a0` (graded to KITCHEN); back wall: stove + hood at x -1.0 (hood lamp at (-1.0, 1.6,
2.35) = the one warm source, pool 250 px on the table), sink + window x 0..1.0 (sill 1.05) showing blue night and a
neighbour's lit window across the light well. Fridge on the right wall (z 0.5..1.2), rounded 1980s, blank magnets, a
child's crayon drawing (a house shape, no letters). Formica table `#9ad0c8` with a chrome edge at (-0.2, 0.75, 1.3),
1.0 x 0.7; on it a mate gourd + bombilla, a thermos, a sugar bowl. The chair with the man's brown suede jacket `#8a5a3a`
at (-0.75, 0, 1.85) under the hood light. Wall phone (cream, blank keys, coiled cord) on the left wall at (-1.5, 1.5,
1.2) beside the door frame. Photo (10 x 15 cm, white border, a woman's head and shoulders as flat tones) + bus ticket
(long, pale green `#cfe0c0`, red stub stripe, blank blocks). **Moves:** a moth circling the hood lamp, the clock's
seconds hand, the phone cord swinging (38), net curtain breathing at the window. **Love:** the mate; the crayon drawing;
a lipstick-marked cup in the drying rack.

### S9 ARREST STREET (shot 39), S10 EVIDENCE BAG (40), S11 THE LAST GRATE (41)
- **S9 (ARREST, weeks later):** a sidewalk of the same baldosa tiles, a house wall with a green garage door, plane trees,
  parked cars. Bundles: 24 dollar bundles (note `#c4ccb0` / `#8a9a70`, inner oval `#6f8458`, paper band `#f0e6c8` or
  mustard `#d8b040`, 15.6 x 6.6 x 1.5 cm) burst from the split navy duffel at (0.4, 0, 0.6) and slide toward the camera
  (seeded, 0.6 s, each with a contact shadow), 5 loose notes flutter down over 1.2 s; pigeons lift off. No portraits.
- **S10 (DESK):** frame px close-up. A grey steel desk top, the note in a clear evidence bag (25 x 35 cm, zip line, a
  red tamper strip `#c8302c`, a white label with 4 blank ruled lines), lit by the desk lamp's warm pool; bag sheen = 2
  long soft highlight bands; behind, out of focus: a filing cabinet and a window with blue night. Slow push 1.00 -> 1.12
  over 2.2 s; the bag turns 5 deg (people: the hand). Note = 70 % of the frame width, scribble 6-7 px.
- **S11 (NIGHT, the end):** camera 0.45 m above the asphalt, 0.6 m from a kerb inlet grate (0.9 x 0.4 m, 7 bars),
  pitched down 55 deg: the grate fills the middle 60 % of the frame (bars `#2e2e34`, lit edges `#5a5a64`); one sodium
  street lamp off-frame right throws an orange pool `#ffb050` across the asphalt and the bars; the rest blue `#1e3466`.
  Below the bars, 1.2 m down: black water with slow ripple rings, a gold watch on a ledge just under the surface whose
  bracelet catches the lamp: a 4-point glint 40 px peaking at 1.1 s and 2.4 s. A tipa blossom slides into the grate; a
  drip falls from the bar underside every 0.9 s; at 1.6 s a faint V of motor wake crosses below. Cut to black.

## 4. Close-up sheets (frame px)
- **Scope (11, 24):** eyepiece ring dia 1000 centred (540, 980), ring 40 px `#141418`; OUTSIDE the ring NOT black: the
  rooftop blurred (dof14) at 35 % brightness. Crosshair 6 px ink lines, thick posts 16 px from the ring to 120 px from
  the centre, centre gap 24 px, no dots, no numbers. Inside: the bank's office pane at ~25 m, 2.4 m wide in view; breath
  sway +-12 px at 0.25 Hz + 2 px tremble. 11: NOON, the crosshair slides from the door to the Talker's temple in 1.2 s.
  24: EVENING -> DUSK over 3 s (the glass reflection goes orange to blue), the empty office, blinds swaying.
- **The note (29):** the A4 squared page, one perforated torn edge, pinned flat with its fold-in-four crease cross
  (2 px shade lines), 70 % of frame width, the brass pin at the top centre. THREE lines of ballpoint scribble (slant 13 deg, 6-7 px, word gaps,
  loops, one blot), each line ENDING in the same squiggle shape: a visual rhyme, no letters. Flashlight hot spot sliding
  onto it, trembling +-6 px at 5 Hz.
- **Photo + ticket (37 insert):** in the Wife's hand (people), photo 330 px wide, the ticket 480 px long.

## 5. Props (sets lib, local cm, base at 0)
cash bricks (10 bundles in clear film), dollar bundles, a few violet peso bundles `#9a7ab8` (local colour); gold
watches (case 3.8, link bracelet, white dial with 12 ticks); jewels (pearl strings, a ruby ring, gold chains, 4-point
glints smaller than their stones); loot duffel (70 cm; states: empty-flat, full, split); box drawer (open lid, contents
spill); crowbar; hammer drill; the note (folded, pinned, bagged); cork board + pushpin; fake bomb (40 x 30 x 25 box,
grey tape bands, 3 wires, a red twin-bell alarm clock taped on top with a moving seconds hand, rope; state `empty`:
a flap falls open, nothing inside, plain brown paper); desk phone (ringing: handset rattles 2 px at 12 Hz in 0.5 s
bursts, lamp blinks); field phone with cable reel; wall phone; food: 2 brown paper bags `#b98a58` with rolled tops,
a white wrapped sandwich stack showing, a 1.5 l bottle with a blank white label; police car (+ open doors, light bar);
tactical van; ambulance; TV van; sniper rifles (bipod, scope, black `#1e1f24`, one highlight line); SF rifle with a
mounted flashlight (the cone starts at its lens); floodlight tripod (32A, hot white `#f8fbff`); glass shards (26:
48 seeded triangles with a pale green edge `#a8d0c0` 3 px, fly 1.2 m in 0.4 s, fall, glint); manhole lid; grates;
boats + outboards; mate set; hood lamp; evidence bag. Toy pistol, briefcase, flip phone, blanket, bomb suit: PEOPLE.
**Props sheet (guide A10):** the note, the fake bomb (full + empty), the duffel (3 states), a box door (3 states), the
desk phone, the clock, boat 1 with motor, the evidence bag, each at full-frame size.

## 6. Frame 0 (shot 1, HOOK, 0-2.6 s)
Read sentence: "a calm man in a grey suit points a pistol at me in a bank; police lights behind him".
- **Camera** C (0.35, 1.56, 3.30) -> T (0.30, 1.54, 0), f3 1500; push to C z 3.18 over 2.6 s (ease). Talker stands at
  (0.30, 0, 2.30), 3/4 to camera (people: q 0.5, head 430 px, muzzle 18 deg off the lens toward frame left).
- **Composition targets (measure on the PNG):** crown y 590-620, eyes y 800-840, chin ~y 1030; glove + pistol after the
  swing centred near (390, 1120), glove 300 px; subject box (head + gun hand) y 590-1300 = 37 % of frame height, its
  centre at 49 % from the top (rule: 35-55 %, >= 25 %). The face and the pistol's top line are the BRIGHTEST and most
  contrasty things: lit skin >= 80 % value; the glass behind <= 55 % mean; police glares <= 65 % value, blurred dof8.
- **Behind him (2.3 m):** the glass door and one mullion, bronze tint, the street a warm-grey band with 2 police cars as
  soft white shapes; red-blue glares (2-3 blobs 220-360 px) swapping with `rimAt`; a faint reflection of the turning fan
  in the glass (the slow living thing); the top of the frame = ceiling panel glow, calm (caption band).
- **Moves:** the arm swing 0.0-0.4 s (people), glares swapping every 0.42 s, the push, the fan reflection. Strip 0-2.5 s
  at 12 fps on the sheet: no frozen stretch, no whole-frame flash.

## 7. Shots (camera C -> T in the set's metres, f3; "must read" = the size target that wins over the numbers)
| # | set, light | camera | move / what lives | must read |
|---|---|---|---|---|
| 1 | S1 HOOK | section 6 | section 6 | section 6 |
| 2 | S1 NOON (HOOK spill 0.3) | (-1.5, 0.12, 5.2) -> (-0.8, 0.2, 0), f3 900 | track +x 0.4 m; shoes reflected in marble; fan shadow passes | heads 300 px, shoes 200 px |
| 3 | S2 DUSK | whip from (-7, 1.6, -8) at the door, 150 deg in 0.5 s (6 smear frames), lands behind snipers (-3, 10.4, -15.2) -> (0, 1.5, 0), f3 1100 | cars swing in, snipers drop | rifles 40 % frame width; glass door bottom third |
| 4 | S3 VAULT_WORK | (2.3, 1.5, 4.2) -> (1.35, 1.45, 5.0), f3 1300 (oblique) | push 6 %; lamp sways; paper swings 6 deg | note 390 px at ~(780, 780), boxes recede over the left half; glove ~120 px (people ask 260: boxes win, Fable to confirm); mean >= 25 % |
| 5 | S1 NOON | (-1.0, 1.45, 7.2) -> (0, 1.4, 0), f3 1000 | door leaf opens, white-hot street, sun bar on the marble | door 40 % frame height |
| 5b | S1 NOON | same, f3 1400, pan to the Wig | clock face visible upper right (12:20) | Wig head 300 px |
| 6 | S1 NOON | (-3.6, 1.4, 3.4) -> (-2.0, 1.5, 1.4), f3 1100 | glass + street behind; blinds | Guard head 330 px |
| 7 | S1 NOON | (-3.4, 0.10, 7.3) -> (-3.0, 0.08, 4.0), f3 900 | the counter's shadow gap across the middle, shoes beyond | Teller head 520 px |
| 8 | S1 HOOK | (-0.5, 1.3, 5.6) -> (0, 1.5, 0), f3 750 | cars 1 -> 3 -> 10; red-blue rolls over floor and ceiling | glass full width, transom ~y 720, foot ~y 1160 |
| 9 | S1 HOOK | (2.4, 1.6, 1.9) -> (1.4, 1.6, 0.2), f3 1300 | light through the glass on his near cheek (people rims) | head 480 px |
| 10 | S3 NOON (tubes on) | (0.9, 1.55, 2.9) -> (2.1, 1.2, 0), f3 850 | round door (x 480-1050) swings out, round light patch lands; Planner walks toward camera past the cupboard | cupboard frame left y 630-1460; Planner head 110 -> 180 px (people's 240 not reachable with door + cupboard in frame) |
| 11 | scope NOON | section 4 | crosshair slide | head 200 px in scope |
| 12A | S1 NOON | (2.6, 1.3, 4.6) -> (4.2, 1.1, 2.4), f3 1000 | phone rings (rattle, lamp); blinds behind | head 300 px |
| 12B | S2 NOON_OUT | (-7.2, 1.4, -11.5) -> (-5.5, 1.5, -9.5), f3 1100 | bank soft in the gap; blossoms fall | head 340 px |
| 13 | S1 NOON | (-4.8, 2.2, 8.6) -> (1.5, 0.9, 2.5), f3 800 | over the counter; clock 2:40; fans | Talker 250 px head |
| 14 | S3 VAULT_WORK | (0.2, 1.3, 3.9) -> (0.2, 1.1, 5.0), f3 1000 | 3 pops, drawer out, pour; dust | box door 220 px; watch 70 px |
| 15 | S1 NOON | (-3.2, 0.25, 7.6) -> (-3.6, 1.75, 9.97), f3 1000 | picture trembles +-1.2 deg at 9 Hz, dust sifts from its top | frame 245 px; Teller head 460 px |
| 16 | S2 NOON_OUT | (2.5, 1.2, -7.5) -> (0, 1.2, 0), f3 1000 | P3's car hood in the near right; door opens a crack | Guard head 230 px |
| 17 | S2 NOON_OUT | (-2.8, 1.4, -5.0) -> (0, 1.2, -0.5), f3 1100 | blanket; leaf dapple on her | head 250 px |
| 18 | S2 NOON_OUT | (-6.8, 1.8, -12.5) -> (0, 2.0, 0), f3 900 | whole front, an officer at every door | doors readable, 60 px heads |
| 19A | S1 NOON | as 12A, f3 1400 | clock 4:30 in a glass reflection | |
| 19B | S2 NOON_OUT | (1.6, 0.7, -2.2) -> (0, 0.6, 0), f3 900 | bags set down, door opens a hand's width | bags 260 px |
| 20 | S3 NOON | (1.2, 1.2, 2.4) -> (2.6, 1.0, 0.85), f3 900 | cupboard opens, bag drops, the hole's rim | hole >= 200 px; Planner's head y >= 700 |
| 21 | S1 NOON | (0.4, 0.2, 7.4) -> (4.2, 0.6, 10), f3 900 | shoes away, door closer folds, latch | door 45 % height |
| 22 | S1 LATE | (-2.4, 2.3, 9.4) -> (-1.2, 1.3, 3.0), f3 1000 | clock at ~(290, 730), 186 px, 4:52, minute tick at 1.0 s; amber bars | clock >= 170 px |
| 23A | S2 EVENING | (-5.5, 10.3, -14.6) -> (0, 2, 0), f3 900 | snipers from behind, orange rim, sheets swing | |
| 23B | S1 EVENING | (3.0, 1.1, 3.6) -> (4.0, 0.85, 2.4), f3 1200 | empty desk, phone rings, orange blind stripes over it | phone 300 px |
| 24 | scope EVENING -> DUSK | section 4 | blinds sway, sky reflection turns blue | |
| 25 | S1 DUSK | (-3.2, 0.3, 7.0), 0.6 m from her face, f3 1200 | the phone screen is the key (people) | head 500 px |
| 26 | S1 DUSK | (-1.0, 0.6, 5.5) -> (0, 1.5, 0), f3 750 | panes burst inward (shards), cones sweep, police behind | SF 640 px tall |
| 27 | S1 NIGHT | (0.5, 0.9, 4.0) looking down 50 deg at (0.4, 0, 3.4), f3 1100 | flashlight on marble; pistol (people) | hand 320 px |
| 28 | S3 NIGHT | (1.4, 1.6, 0.4) -> (0.2, 1.2, 5), f3 750 -> 1300 push in 1.6 s | 140 open doors, cones climb to the note | boxes fill 60 %; note 52 -> 90 px, the brightest patch |
| 29 | note close | section 4 | trembling hot spot | 70 % width |
| 30 | S3 NIGHT | (1.0, 1.55, 2.4) -> (2.7, 0.3, 0.85), f3 900 | door opens, cone down the hole into the tunnel | hole >= 195 px, the cone's hot spot inside it |
| 31 | S4 NIGHT | (0.1, 0.75, 1.2) -> (0, 0.3, 6), f3 800 | the bomb in three cones, its clock ticking | box 300 px |
| 32A | S3 NIGHT + floodlight | (0.2, 1.45, 3.0) -> (2.7, 0.5, 0.85), f3 900 | officer at the hole; visor fog (people) | |
| 32B | S4 NIGHT | (0.2, 0.6, 7.6) -> (0, 0.5, 4.5), f3 900 | the empty box opens | box 420 px |
| 33 | S4 FLASHBACK | (0.15, 0.8, 9.0) -> (0, 0.9, 0), f3 750, from above | bulbs on, bodies slide past, bulbs swing | |
| 34 | S5 FLASHBACK | (-4.0, 1.9, -0.6) -> (1.0, 1.0, 0.6), f3 700 | barrel recedes, hole + ramp, a daylight shaft at x 3; motor starts | boats 45 % width |
| 35 | S5/S6 FLASHBACK | in boat 2: (-2.0, 1.4, 0) -> (2.0, 2.2, 0), f3 750 | grate bars slide over the boat, red/blue/red | 4 heads apart |
| 36 | S7 FLASHBACK | (-2.2, 0.9, -2.6) -> (0.5, 0.5, 0.8), f3 1000 | lid lifts and slides, van door closes | lid 190 px wide |
| 37 | S8 KITCHEN | (0.4, 1.35, 0.0) -> (-0.7, 0.95, 1.9), f3 1100 | moth, hood pool | hands 300 px |
| 38 | S8 KITCHEN | (0.3, 1.5, 0.6) -> (-1.45, 1.45, 1.2), f3 1000 | cord swings | head 460 px |
| 39 | S9 ARREST | (-2.8, 1.25, -3.6) -> (0.2, 0.7, 0.6), f3 900 | bundles slide at camera, notes flutter, pigeons | bundles 150-220 px |
| 40 | S10 DESK | section 3 | push, sheen | 70 % width |
| 41 | S11 NIGHT | section 3 | ripples, glint, petal, wake | glint 40 px, grate 60 % |

## 8. Self-check sheets the builder renders (design brief step 2, guide A12)
Each set in each of its light states with Fable's people at true scale; frame 0 and shot 22 full size; the props sheet;
the phone sheet (every shot at 360 x 640, what a stranger calls it); the measuring pass next to each hero still (sizes,
eye line, mean luminance + near-black for every DUSK/NIGHT/VAULT/KITCHEN still, dead area, edge margins); a 12 fps strip
of 0-2.5 s (frame 0), of shot 8 (police ramp: the flash safety numbers) and of shot 35 (light bars). Under each sheet
the three details out of love named above.
