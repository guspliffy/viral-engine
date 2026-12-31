# Lusca: the one design check (fresh creative head, 21 Dec 2026)
Seen: sceneA-frame0/1/2, sceneB-1/2/27, peopleA-faces, luscaB/C, seaB, boatA, against key-I1/I7/I8 and the sheet.
All px are 1080x1920, read off the small sheet cells (+-15 px). Items already in `fix/DIRECTOR-NOTES.md` are not repeated.
Good, keep: the hands, the hole from above (8B reads as an eye at once), the forest (13), the split water, the hull.

1. **Shots 24-36 are a hazy day, not night** | OWNER legend-lusca-sea (FLAT, FLAT-E, CLEAR; mood `milk`) | BLOCKING (I8) | A8
   - Wrong: mean light 47-62 % (guide max 40 %; key-I8 is 36 %). Sky #5675a0 to #78a2ba, near water #a6cdc1. The white caustic cells read as pool tiles or netting. Then 37 jumps to purple night.
   - Fix: sky #1d1f5e at the top to #3b4f96 at the horizon, 15-20 stars. Far water #245a86, middle #3f7d9e, near #6ba0ac. Pale sand #8fb9b4 only in a soft pool of about 400 px round the figures; rim #b8cfc8; hole #0d1238.
   - Swap the closed cells for flat wavy bands as in key-I8: 10-14 px thick, 25-35 % opacity, closer together toward the horizon. Add one moon-glitter column. Target mean 34-40 %.

2. **The monster is gone in 28, 29 and 30** | OWNER scene-flat | BLOCKING (I8) | A1, A7
   - Wrong: after 27 nothing holds Papa. No arm, no hand on the ankle, so "it's holding you" and the goodbye have no cause.
   - Fix: keep the same arm and grip in 28, 29 and 30, until he is taken in 31. Path in 28: out of the hole at (300, 1000) 70 px wide, S-bend by (120, 1180) 120 px, (430, 1330) 150 px, wrist at (640, 1620) 70 px, hand about 190 px round his ankle. Layer: behind the boy, in front of the far sand, 25 % water tint. Use the same route for 27 (B1).
   - 28: Papa's head turns 35 degrees to the boy and 15 down (he looks past him now). The boy leans back 20 degrees, both hands on Papa's wrist.

3. **Frame 0: the staging of key-I1 is not there** | OWNER scene-boat | BLOCKING (I1) | A7, A11
   - Wrong, beyond A1-A3: the boy looks out of the picture, not at the water. Papa is a sunk bust with no arms and no work to do. No rope can be seen between the two. The bucket is only a hoop.
   - Fix boy: chest on the rail, head pitched 25-30 degrees down, pupils on his hand, mouth closed, far forearm folded on the gunwale. His open hand hangs under the surface, fingertips at y 1010; the nearest pale fingertips at y 1150.
   - Fix Papa: 3/4 back, visible down to the belt and knife, head top about y 470, both hands on the net edge, elbows 35 degrees off the trunk.
   - Rope: boy's wrist, over the gunwale, one sag of 90 px, Papa's wrist; 16 px thick, #d9a441 with ink. Raise the bucket until 3 fish show above the rail. Slide the brown hull patch 300 px left (it reads as a hole behind the boy's legs).

4. **The rope stands in the air and breaks off** | OWNER legend-lusca-rope | BLOCKING (30, 32, 36, 37 and 8A, 10, 11B) | NEW
   - Wrong: 37, the last picture, has a stub in his hand and a second rope standing upright in the water about 190 px lower. 30: a stiff stick rises from Papa's wrist. 32: an end hovers at head height. 36: no rope in his hands. 8A, 10, 11B: a rigid diagonal from Papa's chest, like a leash.
   - Fix: a rope is one path and every end is in a fist, on a wrist, on the sand or in the hole. A free end always lies down. Slack sag = 0.2-0.25 of the length, with the spare coil on the boards.
   - 37: one taut line from both fists (549, 860), through a ring on the surface at (540, 1126), to the hole (494, 1650); 18 px thick, only the lower 250 px fading into the black. 36: both fists closed on it at chest height, line leaving the bottom edge.

5. **I7, the little light is not a light** | OWNER legend-lusca-sea (`shaft`) | BLOCKING (I7) | A1, A8
   - Wrong (the notes call 22A fine; I disagree): the subject is a brown speck of about 80 px with no glow, inside see-through brown polygons.
   - Fix: glow core #ffeab0 36 px, smooth radial halo #f0a040 at 45 %, 260 px radius, 5 stops. Boat 330 px long at the start of 22A, 90 px at the end. Rock as solid stepped ledges like key-I7: #34389a near, #23266f, #151a4e deep, a 4 px lighter top edge, no brown. A warm rim #e8a050, 4 px, on the 3-4 palms the light passes.

6. **I7, the eye opens as a brown leaf** | OWNER cast/lusca.mjs | BLOCKING (I7) | A1, A8
   - Wrong, beyond C3: in 22 the iris is lit at about #473c23 and mean light is 17 %. The black wriggling strands read as hair or cracks.
   - Fix: at open 1 the iris is #d99a2b, with a darker rim #8a5a1c and a black slit, `light` 1.0, untouched by the depth veil, 620-680 px wide; nothing else in the frame as bright. No hand over the iris. Replace the strands by 4-6 purple far arms #3a2a78 with rings, or drop them.

7. **The boy's head is too big, and he will still read as a grown woman after P1** | OWNER people (child, presets) | BLOCKING | A4.1, A6
   - Wrong: his head is wider than his father's (25: 16 against 12 px in the cell; 29B: 44 against 35). In key-I8 it is about 0.85 of Papa's. Pointed chin, orange blush ovals, dark red lips, heavy lid lines, no ears.
   - Fix: head x 0.78 (head to height about 1 : 4.8), same neck joint. Rounder jaw (0.62 of the head width at mouth height), both ears showing at eye height, no blush, lid stroke 60 % of now, mouth #8a4a44 (never #5a1a2a). Papa: drop the pale orange lip patch.

8. **Arms are straight tubes crossed over the chest, and nobody holds the oars** | OWNER people (presets, layers) | BLOCKING (8A, 10, 11B, 17, 29, 30, 36) | A4.2, A4.4
   - Wrong: a sleeve lies flat across the trunk like a sling. In 10 one hand points into the air and the oars float, so M1 (start inside the row) does not cure it.
   - Fix: far arm behind the trunk, near arm outside its edge, elbow 0.25 trunk widths clear of the ribs, soft bend, sleeve tapering 190 to 150 px on a close arm. Rowing: solve each hand TO the oar handle on every frame, both fists closed, thumb under. 10 is Papa's close shot: head at least 30 % of frame width.

9. **The seated boy: a red ball under his shirt, feet in the air** | OWNER people (child, presets: sit) | BLOCKING (14, 17-20) | A4.6
   - Wrong: the shorts foreshorten into one round red shape; both feet hang in profile above the boards.
   - Fix: two separate thighs coming forward, each 0.38 of its standing length, 0.15 head apart, hem and a skin knee on each. Shins down, both soles flat on the boards, toes to camera, a 60x18 px contact shadow each. The purple plank wedges at the bottom of 18 and 19 go behind his legs.

10. **Lying and kneeling bodies are planks** | OWNER people (presets, man, child) | BLOCKING (21, 24, 29, 30, 33B) | A4.7, A7
   - Wrong (the notes call 21 and 33B fine; I disagree): in 21 father and son read as one stiff body in two shirts, hands off the frame. 33B is a board floating on the water. In 29 and 30 Papa's thigh is a slab at the waterline, like a chair.
   - Fix prone: chest up 20 degrees, elbows bent 70-90, one knee drawn up, hips sunk to half in the water, foam where the body cuts the surface. 21: two heads at least 150 px each and 180 px apart, four hands dug into the sand inside the frame, 3 grooves behind each. 33B: both fists on the rope under his chin.
   - Fix kneel: one knee ON the sand with a shadow, the other thigh level, water at the hip, eyes on the boy. In 29 his face is `tender`: lids low, mouth closed, no fear.

11. **Arm roots end in soot, wrists wear a lavender sock** | OWNER cast/lusca.mjs | BLOCKING (I1, every arm) | A9
   - Wrong, beyond C2: scalloped grey-black clouds eat the arm bases in frame 0. A plain lavender band about half a hand long cuts the hand off from the arm (the notes call the arms at the sheet's level; not here).
   - Fix: full outline and rings down to the front lip of the hole, clipped cleanly by the sand, one smooth gradient to #1a1440 over the last 120 px. Ragged purple skin starts 0.15 hand lengths below the palm; rings and suckers run up to it. Arm #4b2a86, underside #b5669a.

12. **The lantern: polygon halo, pole twice too tall, no warm light landing** | OWNER legend-lusca-boat | BLOCKING (all boat shots) | A8
   - Wrong: the halo has corners. The pole is about 1.9x the hull's height above the water (key-I1: 0.85), so the lantern sits in the caption area and lights nobody. The boat is orange-brown in 14 and mauve in 16-20 with the same lamp burning.
   - Fix: round radial halo, 5 stops, #ffc45e at 40 % to 0, 250 px radius. Pole 0.9x that height, arm out 0.35 m to the side so no head covers it. Wood in its pool #a8683a, outside #5a3a4e; one 4 px warm rim #e8a050 on the lamp side of both people. Same rule in 4-20.

13. **Shots 16-19: the stalk is not scary yet** | OWNER scene-boat | LATER | A1, A6, A7
   - Wrong: in 17-19 the boy's mouth is an open O while he must hold his breath. In 17 the hand hides Papa's face, so his fear is lost. In 18 the hand is cupped below the rope without touching it. The hands on the rail vanish after 16. 16: heads about 110 px, half the frame bare planks.
   - Fix: `held` mouth, a pressed line, cheeks 6 % wider, whites above the iris. 17: fingers on hair and brow, one fingertip on the nose, both eyes visible. 18: hand 450 px wide, finger pads ON the rope, thumb below it. 17-19: 4-6 hands stay closed on the rail, 150 px each. 16: camera in 1.5x, two hands 300 px wide on the near transom.

14. **Shot 20: nobody rips, nobody is thrown** | OWNER scene-boat (20A), scene-flat (20B) | LATER | A4.7, A7
   - Wrong: 20A shows an open pale hand by the boy's elbow and no struggle. 20B: both walk upright through the air.
   - Fix 20A: Papa's two fists on the rope 200 px apart, trunk back 25 degrees, the pale fingers springing open with a 60 px gap to the rope, at least 400 px wide. 20B: both bodies tipped 40-55 degrees away from the boat, Papa's arm round the boy's waist, the boy's legs trailing, wrists still joined by a whipping rope, spray where they will land.

15. **Shot 2 is not a close shot** | OWNER scene-boat | LATER | A1, A3
   - Wrong: small hands low in the frame, the pale fingers stop short of the surface, the arm under water has no water over it, no fish in either still. 3B has a straight colour seam at about y 1490.
   - Fix: camera in 1.8x, waterline at y 1050. Boy's hand 260 px wide; pale hand 340 px, three fingertips 60 px through the surface, 40 px from his, with a ring each. Below the line a 35 % tint #2a5f86 and two highlights over the arm. Fish 300 px, leaping between them. 3B: fade the seam over 200 px.

One line each on the director's notes:
- 13 "fine": agreed, except that no oars are in the picture; add two blades beating through the surface, 260 px, with bubble trails.
- B5 goes for the boat too: the drops on both faces in 10, 11B and 14-20 read as tears; remove them.
- B6 is too thin for 31 (I9): the boy's fist 360 px on two of Papa's fingers, Papa's other hand lifting ONE finger at a time, 3 clear states, no crossed forearms.

DESIGN: FIX 15
