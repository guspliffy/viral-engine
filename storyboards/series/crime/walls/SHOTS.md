# The boy in the walls, rough draft 1: shot list (Opus design, 30 Nov 2026)

SomeOnesCrime. Daniel LaPlante in the Bowen family's walls, Pepperell, Massachusetts, autumn-December 1986. Script:
lines.json (L01-L22, N narrator only). Story + music map: project files videos/old-cartoon/crime-ep05-walls/story-v1.md.
Timeline is built at voice speed; the finished video is sped up 1.15x afterwards. Hook L01 ends ~3 s posted.

## Rules for every shot
- Frame 0 strong, readable, weird: held big (>= 1/4 of the frame), never near-black (night = deep blue with a warm
  night-light pool, faces readable), one wrong thing, onset 0.3-0.8 s.
- Danger on screen in most shots: a dark knot hole / vent slit / a gap in the closet door, a crumb trail, the hatchet
  hook empty, a smear of face paint. After the turn (L09 on) every shot shows a live sign and the camera never pulls back.
- No still scenes: Rick's Clips camera (always travelling: glide, crane, orbit, push; a new framing every 2-4 s;
  foreground passing the lens: door frames, banister spindles, curtains, coats on hooks), eye height 0.4-1.4 m.
- THE MOMENT (L09-L10): the closet door swings, the painted face + his hatchet. Close-up, bigger than anything else.
  He is a 17-year-old, thin, NOT a monster: messy dark hair, a smeared white face-paint mask with dark red streaks
  under the eyes (no gore, no blood), a dirty flannel shirt, the hatchet head catching the light.
- PLANT/PAYOFF: the father's hatchet hook EMPTY on the cellar pegboard (S05d) -> the boy holds that hatchet (S10).
  Frame 0's closet gap -> the very last shot (S22) is the same gap, empty and dark.
- No lettering anywhere: TV screen = colour bars / a blurry shape, no channel numbers; the ketchup message is a red
  SMEAR with no readable letters (the words are only spoken); no house numbers, no signs, no labels on food.
- BODIES (Jonny 30 Nov: "bodies without legs, hands not on arms, a head not attached, odd hand positions"):
  every person in frame is a whole connected body: head on a neck on the torso, both legs down to feet on the floor
  (or cut cleanly by the frame edge / furniture / bed covers), every hand drawn ONLY through
  tools/svg2d/lib/limbs.mjs attachedArm() from a shoulder or a frame edge, hands sized to the arm, relaxed poses
  (no hand floating mid-air, no fingers splayed at odd angles). Prefer framings that keep hands simple (in pockets,
  holding an object, at the sides). Arms have real width (never rods/planks).
- Richer designs made with love: 1980s New England wooden colonial: clapboard, shutters, wallpaper with small
  flowers, wood panelling, braided rag rugs, a wood stove, a wall phone with a curly cord, a boxy CRT TV with rabbit
  ears on a wooden stand, plaid sofa, macrame, school photos (no faces readable), mittens on the radiator, snow later.

## Look
Old hand-inked cartoon cel in solid lit 3D sets (oldcel kit + oldcel3d + lit-room kit crime-hk-rooms.mjs), same as
The Watcher + the closet woman. Fall day = warm amber light, orange maple leaves. Night = deep blue moonlight + a warm
night-light / lamp pool (never black). December = snow, cold blue-white outside, warm yellow windows. Police search =
torch beams. Colour of danger: the wall-gap/closet-gap = deep near-black plum (as the closet woman).

## Sets + props (Opus design, one Fable review)
1. THE HOUSE outside: two-storey white clapboard colonial, dark green shutters, a steep grey roof, a brick chimney,
   front porch with a light, bare maples, a mailbox (no text), a station wagon in the drive; fall leaves (L03-L08) and
   snow at night (L12-L17). The girls' bedroom window on the 2nd floor side.
2. KITCHEN: 1980s: harvest-gold fridge with magnets (plain shapes), a toaster, a wall phone, a table with 3 chairs,
   cereal boxes (plain colour), a window over the sink, a framed photo of the mother on the wall (a soft warm
   portrait, face simple, kind), a heating vent low on the wall (dark slits, THE VENT).
3. LIVING ROOM: plaid sofa, CRT TV with rabbit ears on a wooden stand, a lamp, wood panelling, a rag rug.
4. BATHROOM: small, pastel tiles, the toilet with the seat up, a towel, a mirror (no reflections of faces needed).
5. CELLAR: stone/concrete walls, a workbench, a pegboard with outlined tools; the hatchet's painted outline with its
   hook EMPTY (plant), a furnace (dark, no glow hum), shelves of jars.
6. THE GIRLS' BEDROOM: two single beds, quilts, a blue night-light, posters as plain colour shapes, a dresser, the
   CLOSET (a tall wooden door, can open by o.closet 0..1, the dark plum gap), the wall beside the bed with a small
   knot hole / crack (can go dark = an eye behind it), a window with curtains (L12 the escape).
7. THE SPACES BETWEEN THE WALLS (cutaway, L18): the house cut open like a doll's house: narrow gaps between the
   rooms, studs, insulation, a crawl space with a nest of blankets, food wrappers, a flashlight, a stolen jacket.
   Never shows him in it; the camera tracks through the narrow gap.
8. HALLWAY + STAIRS: upstairs hall, the bedroom doors, the banister.
9. COURTHOUSE door (L19): heavy wooden doors, stone steps, a bare tree, autumn; no text.
10. THE NEXT TOWN HOUSE (L20): a quiet suburban ranch house at dusk, one lit window, then dark. Nothing else.
11. PEOPLE: THE FATHER (40s, tired kind face, short brown hair + moustache, flannel shirt / sweater, jeans); THE
   SISTERS (15 and younger ~12, unnamed: the 15-year-old long brown hair, sweatshirt; the younger with a ponytail,
   pyjamas at night); THE BOY (17, thin, messy dark hair, face paint as above, flannel shirt, the hatchet); THE
   OFFICER (1986 Massachusetts police: dark blue uniform, cap, a revolver, a torch); the MOTHER only in the photo.
12. PROPS: the hatchet (wooden handle, grey head, a little red paint on the handle as the plant mark), burnt toast,
   the boxy TV, the toilet, the knot hole, the vent, a red ketchup smear on wallpaper (no letters), cardboard boxes.
13. CAMEO: the Witness cat (tools/svg2d/channel/someonescrime/hosts.mjs cat) hidden once, on the porch roof in S03,
   one gold eye glinting.

## Shots (line -> set -> camera -> action / danger)
| # | Lines | Set | Camera | Action / danger |
|---|---|---|---|---|
| 1 | L01 | girls' bedroom, night | slow push toward the closet from beside the bed at 0.9 m | FRAME 0: the 15-year-old in bed by the blue night-light, eyes open, looking toward us; beside her the closet door ajar; in the gap a smeared white-and-red painted face, one eye, the hatchet head catching the light (70 % shown). Onset 0.4 s: the gap widens a finger |
| 2 | L02 | same -> the wall beside the bed | push past her pillow onto the wall | a knot hole in the wall goes dark (an eye behind it), then light again |
| 3 | L03 | kitchen, morning (CALM) | glide along the counter at 1.1 m | the father burns the toast, scrapes it over the sink, the two girls at the table laugh a little; the mother's framed photo on the wall; the vent low on the wall (dark slits). Cat cameo: outside through the window on the porch roof |
| 4 | L04 | kitchen -> the vent | slow push down to the vent | the vent's dark slits fill the frame; something pale moves behind them for 2 frames |
| 5 | L05 | a) living room b) kitchen fridge c) bathroom d) cellar | quick glides, one per event (~1.3 s each) | a) the TV flips channel in the empty room (colour bars -> a blurry picture), the sofa empty; b) the fridge open, a gap where food was, crumbs; c) the toilet seat up; d) PLANT: the pegboard, the hatchet's painted outline with its hook EMPTY, nobody notices |
| 6 | L06 | girls' bedroom, night | slow orbit at bed height | both girls in their beds, the younger asleep, the older's eyes open; the wall beside her head; at "knocking" plaster dust trickles from the crack beside her head |
| 7 | L07 | girls' bedroom, night (CALM/sad) | slow push | the two sisters under one quilt, whispering, a flashlight, the mother's small photo between them |
| 8 | L08 | upstairs hallway | glide behind the father | he smiles, shakes his head, switches off the hall light; behind him the girls' door; above, a ceiling hatch open a crack (danger he does not see) |
| 9 | L09 | girls' bedroom, December evening, lamp on | slow push on the closet door from behind the father's shoulder; his hand (attachedArm from his shoulder / the frame edge) on the knob | everything still; the door starts to open |
| 10 | L10 | THE MOMENT: close-up | push in, fast then slow | the door swings: the boy stands inside, painted face, holding the hatchet up at chest height (both hands on the handle, attached arms); the hatchet head catches the lamp light; on "His hatchet" a match close-up of the red-paint mark on the handle (the plant) |
| 11 | L11 | the bedroom/hall | push, the hatchet in the foreground (blurred, big, from the frame edge) | the father and both girls backing into the bedroom, hands up, the boy's silhouette in the doorway |
| 12 | L12 | a) the door b) the window, snow | a) push on the door slamming b) outside: crane down the house wall | a) the father slams the door, leans on it; b) the 15-year-old climbs out the 2nd floor window, drops into the snow, runs toward a neighbour's porch light |
| 13 | L13 | house at night, snow | push through the front door; torch beams sweep the hall, the cellar stairs, the closets | police searching, blue police-car light on the snow outside (no text) |
| 14 | L14 | the girls' bedroom closet | slow push into the EMPTY closet | the painted smear on the door frame (live sign), false relief |
| 15 | L15 | house outside, daylight, snow (CALM before the storm) | slow glide along the porch | the father and an officer at the front door with cardboard boxes, quiet, footprints in the snow |
| 16 | L16 | the hallway / living room wall | push onto the wallpaper | a red ketchup smear on the flowered wallpaper, no readable letters, a dripping streak |
| 17 | L17 | the bathroom/hall wall | push in at 1.1 m | the officer's revolver drawn (in his attached hand, from the frame edge), the wall panel pulled away, a thin arm in a flannel sleeve reaching out of the dark gap (attached, from the gap) |
| 18 | L18 | THE SPACES BETWEEN (cutaway) | track sideways through the narrow gap between two walls | studs, insulation, the nest of blankets, food wrappers, a flashlight; the rooms of the family visible through cracks |
| 19 | L19 | courthouse door, autumn | crane down the stone steps | the heavy door closing, leaves blowing |
| 20 | L20 | the next-town house at dusk | slow push from across the street | one warm window, then it goes dark; nothing else shown |
| 21 | L21 | the girls' old bedroom, empty, daylight | slow push on the wall beside the bed | the two stripped beds, the knot hole in the wall |
| 22 | L22 | the closet, as frame 0 | push into the dark gap | the closet door ajar, the dark plum gap, EMPTY; hard cut to black 0.15 s after the last word |

## Music map (orchestra, NO drones/hum)
L01 wl-hit + a knock (wl-knock) / L02 wl-dark / L03 wl-warm + toast / L04 wl-note (one low note) / L05 wl-creep, one
tick per event (tv, flush) / L06 wl-pulse + knocks / L07 wl-sad / L08 wl-warm low (release) / L09 silence + wl-breath +
wl-closet creak / L10 wl-sting then 0.4 s silence / L11-L12 wl-chase + wl-slam + wl-window + wl-snowrun, cut dead after
"ran" / L13 wl-ticks + wl-torch / L14 wl-relief / L15 quiet: wl-night outdoors, no music / L16 wl-minor / L17 wl-stabs +
wl-gun + wl-panel / L18 wl-figure / L19 wl-cold / L20 wl-note then silence / L21-L22 wl-swell, stops dead on the cut.
