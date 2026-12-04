# The Changeling — SVG build prompts

Use viewBox `0 0 1080 1920`. Coordinates are in px from top left, and boxes are `[x,y,w,h]`. Sizes and pattern counts follow DESIGN-BRIEF.md where the PNGs differ. Timings are local frame indices at 30 fps. In each `[[t,value], ...]` track, interpolate transforms between keys and hold named paths, face states, and cuts until the next listed key. Use separate flat silhouette and clipped tone paths. Keep grain fine, low contrast, and fixed in screen space. Keep the artwork free of lettering, labels, borders, and swatches.

## 1. Changeling model sheet — changeling-1-sheet.png

**Layers, back to front**

1. Deep indigo field with one broad flat orange fire cutout entering from the left.
2. Cradle rear hood and inner pad, an oval of woven wicker around the seated figure.
3. Seated changeling, gown and folded arms under the bonnet, face and hands.
4. Cradle front lip, binding wraps and basket face, covering the lowest edge of the gown.
5. Five face studies in a single row, with the cowering hands in front of the fifth chin.
6. Lower-left jig figure and pipes, with the fingers in front of the chanter.
7. Lower-right hand studies, separated vertically, open above curled.

**Geometry and color**

- Cradle `[200,184,680,704]`. Center the large face at (540,210), with head height 210, face width 248 including ears, and bonnet outer height 273 before the bow. Make a 336 px infant trunk and 252 px upper-to-wrist arm length measured along the bent arm. The pear gown can extend to y=780. Keep feet hidden. Standing legs are one head long along the bowed centerline and partly covered by the hem. Full neutral body length is 3.6 head heights.
- On the big face, put two 57 × 16 almonds on y=247 with centers x=481 and 599, 6 × 8 pupils, and a shallow thin smile on y=305. Place the flat nose low between them with two slit dots. Each low round ear is about 40 × 61.
- Face row centers x=108, 324, 540, 756, 972 at y=1025. Use 138 × 145 skulls inside 186 px caps. Jig box `[100,1220,475,640]`, pipes 207 px end to end. Hand study boxes `[678,1260,240,235]` and `[701,1550,200,170]`. A hand measures half a head from wrist to longest tip. Each of three finger lobes is 1.7 palm lengths, tapered blunt with one soft bend, plus a thumb lobe.
- Indigo #242365, fire shape #dc7136, wicker #be7c37/#714329, pad #49345c. Fire/moon skin and shadow #c9b08a/#8f7a5e and #8e9aa8/#56627a. Fire/moon eyes #ffd21f/#1a1208/#7a4a3a and #f2e23a/#0e1024/#3c4468 for iris, pupil, lid. Wrinkles #3a2a24 or #1b1f3a. Linen #f1e3c4/#c99a6a or #b9c6de/#6f7fb0, lace #fff6dc or #e6eeff, patch red thread #a8433d. Mouth/teeth/gum #4a1024/#9a9a92/#6a2a3a or #2a0f2e/#8a90a0/#4a2a4a. Bag/reed #5a7a3a/#b98a3e or #3a5a5a/#8a8a9a, rings #e4d7b6, cower cheek #b7464f.
- Ink #1a1328, 5 px on large contours and 3.5 px on studies, 2–3 px for the small repeated marks. One hard darker patch per main shape, with a second only where the fire cut crosses it. Preserve yellow as the strongest face color.

**Pattern and motion**

- Eleven scallops per full bonnet with one round eyelet apiece. Space centers 32–39 px along the main frill, eyes of the lace 7 px across. Put a four-petal mark and dot in alternating repeats between eyelets and face opening. Two bow loops and two tails. On the yoke use three rows of six 29 × 15 diamonds at 32 px horizontal pitch and 22 px row pitch. Hem scallops at 33 px pitch. One left-side repair with eight red stitch bars at 10 px pitch. Cradle weave at 26 px pitch with darker alternate courses.
- Pipe bag sits under the left elbow. Space the six chanter holes at 12 px and lay the 116, 145, and 170 px drones across the forearm. Give each drone two bone-white rings. Keep the mouth free for the fixed grin.
- Reuse one skull. Sleep uses two lid arcs and two faint under-eye lines. Grin uses three forehead lines, three crow's-foot marks per side, two nose-to-corner creases and no teeth. Cackle tips the head back and uses a wide D with spaced flat teeth. Jaw-drop uses a cavity 0.7 head heights, wider than the cheeks, with nine blunt grey teeth in each row and round eyes with pinpoint pupils. Cower uses a small downturned mouth, larger pupils, raised hands and one red cheek cut.
- Hold the sheet still. For a rig preview only, step the face with `[[0,"sleep"],[18,"grin"],[36,"cackle"],[52,"jaw-drop"],[68,"cower"]]` and interpolate the fingers between the open and curled studies. Lock ear roots, nose bridge, pupil spacing at neutral gaze, and bonnet registration to the skull.

**Three checks**

1. Keep the body round and infant-sized. Put the age in the face and the length in the finger lobes.
2. Keep the cackle and jaw-drop distinct. Save the fully round eyes and counted 9 + 9 teeth for the drop, with blunt teeth and a plain dark cavity.
3. Confine the three diamond rows to the yoke and sew the repair with fine red bars. Keep the bonnet flower rhythm subordinate to its eleven clean eyelets.

## 2. Frame 0 — changeling-2-frame0.png

**Layers, back to front**

1. Saturated indigo-blue sky inside the deep upper-right aperture, with one pale moon disc.
2. Limewash, thatch edge and timber, window reveals and sill, then thin frost on the ledge.
3. Four solid sill fingers, the only visible part of their owner.
4. Left hearth stones, low peat fire and turf stack, with the warm wall shape clipped behind the cradle.
5. Cradle hood, rear cane and bedding in a slightly overhead view.
6. Reclining figure and bonnet over the bedding, then the front wicker rim.
7. Red thread tied from the hood and open turning iron scissors.

**Geometry and color**

- Window `[719,214,287,323]` with a 38 px reveal and sill at y=510. Four moon-rimmed fingers, centers x=773, 815, 856, 897. Use visible lengths 92, 111, 121, 105 and root widths 15–19. Give each three gentle bends and a plain blunt tip. Show only fingers emerging over the sill.
- Cradle `[117,585,841,1325]`, sloped about 10° with its foot closer to camera. Place bonnet and face within a 520 px tall assembly centered at x=538, top y=815. Face width 420, eye centers (439,1150) and (625,1150), each almond 90 × 23 with a 46 px yellow iris clipped inside and a 10 px pupil. Grin is an 8 px line from x=450 to x=621 at y≈1258. Relaxed hands rest at (361,1498) and (636,1506), about 121 px wrist to tip.
- Tie a 4 px thread from (530,594) to the top loop at roughly (524,680). Scissor silhouette about 150 × 165, hinge near (516,752), open angle 37°. Leave at least 52 px from each blade tip to the bonnet throughout its turn.
- Sky #203b92, moon #d9e7d0, wall #5159a7/#343777, plaster warm cut #ac6361, floor #40396c. Fingers #8c93a6/#565c78, moon rim #cfd8ee, frost #dfe9ff. Hearth #71484e, turf #714038/#4e3033, ember #b94f2c, fire #cf6936. Cradle #bc782e/#75452e, pad #4d3a6e. Scissors #707086/#494858, steel facet #aa9eb8, thread #b7373d. Skin fire/moon #c9b08a/#8f7a5e and #8e9aa8/#56627a. Linen #f1e3c4/#c99a6a and #b9c6de/#6f7fb0, lace #fff6dc/#e6eeff, eyes #ffd21f/#1a1208 and #f2e23a/#0e1024.
- Ink #1a1328 at 6 px on character and cradle, 4 px on props, 3 px on architecture details. Wrinkles #3a2a24/#1b1f3a at 5–7 px. One hard shadow per surface plus a fire-side facet on the left cheek and cap. Keep the face in the largest bright patch and the flame low.

**Pattern and motion**

- Use eleven 40 px lace scallops with one 8 px eyelet each, alternating tiny flower and dot motifs at 25 px pitch, three chest rows of diamonds at 29 × 16 on 24 px row pitch. Wicker pairs repeat every 23 px with rim bindings every 70 px. Run 4 fine branching limewash cracks clear of the face. Stack 9 turf bricks around 56 × 28 with staggered joints. Set 13 short thatch tips about 24 px apart where the roof edge shows. Draw a 2 px frost line broken by the four contact points.
- Start with the grin already present. Turn the head the final few degrees using `[[0,-5],[11,0],[34,0]]`. Move the grin corner up 4 px by frame 11. Keep the pupils trained on camera and the lids fixed.
- Rotate the hanging group around its top loop with screen tilt `[[0,-8],[11,4],[22,9],[34,-8]]` and apparent width scale `[[0,1],[11,0.65],[22,0.86],[34,1]]`. Hold the blade angle. Keep the thread anchor fixed. Fire height scale `[[0,1],[5,0.82],[9,1.08],[14,0.9],[19,1]]`, looping. Camera scale `[[0,1],[34,1.055]]` about (538,1140).
- At frame 0 all fingers already rest on the sill. Hold the touch points for this hook. For the later sill reveal, settle the little finger first, at frames 0, 4, 8 and 12 from little to index, with a 4-frame ease per finger and frost revealed at contact. Keep the window, cradle shell and room geometry fixed.

**Three checks**

1. Put the eyes below y=960 and leave the face as the dominant bright patch. Keep the nearby embers and metal dimmer.
2. Draw and count four featureless finger silhouettes. Hide every root behind the sill and window edge.
3. Draw both loops, the pivot, and two visibly separated blades. Suspend the iron from one loop and keep it clear of the bonnet.

## 3. The jig — changeling-3-jig.png

**Layers, back to front**

1. Limewashed blue wall and thatch, with the deep window recess toward the back.
2. Dresser, plate rows, rush-seated chair and a small cradle shadow. Banked embers sit deep in the hearth.
3. Scrubbed tabletop and apron, then the flat moon square projected across the wood.
4. Tipped milk jug, flat spill and open empty porridge pot at the table edges.
5. Foot contact shadow, dancer's legs, fluttering gown, head and bonnet, bellows, pipes and hands.
6. Full-height foreground doors and jamb, with the playing area clipped to the slit.

**Geometry and color**

- Door slit x=410–896, width 486 px (45%), running the full frame. Offset it to the right as in the PNG. The table top is y=1345–1585 in the slit, the front apron y=1585–1655. Fit the moon square to a single projected quadrilateral `[[507,1355],[801,1355],[889,1551],[428,1551]]`. The table has a leg below its apron.
- Stand the 640 px figure in `[492,820,317,640]`, with the support foot at y=1460 and the second foot lifted. Head about 162 px high, bonnet about 210 px tall. Put 47 × 15 px narrow almonds with 30 px yellow iris shapes clipped by the lids near (612,946) and (682,946). Mouth is a fixed narrow closed grin, about 80 px across. Hands about 80 px long. Pipe set about 220 px, bag about 104 × 125 under the figure's left elbow. Jug 99 × 82 near (471,1510), pot mouth 91 × 44 near (837,1519).
- Door #134663/#0f3555, room #2c2b71/#232359, window recess #304d9a, thatch #ab773e, dresser #255070, plates #b9c6de/#3b649e, rush #96713b, cradle shadow #403561, table #6c4a59/#4c364e. Moon square #829ddf, jug/spill #d0c9d5, pot #82515b, ember #ab462a. Skin #8e9aa8/#56627a, eyes #f2e23a/#0e1024/#3c4468, linen #b9c6de/#6f7fb0, lace #e6eeff, repair thread #a64149, porridge marks #ddd5b9. Bag #3a5a5a, reeds #8a8a9a, rings #e6dec4.
- Ink #1a1328 at 5 px for the figure and door, 3–4 px for props and furnishings, 2 px for patterns. One hard slate-blue shade path per lit shape. Keep the fire color off the dancer and the moon square in a single fill.

**Pattern and motion**

- Show seven unobscured bonnet scallops at 21–24 px pitch with 4 px eyelets, implying the full eleven around the cap. Put three rows of small diamonds at 18 px horizontal and 13 px vertical pitch on the yoke. Add 10 hem scallops at about 20 px pitch, one repair with 6 visible red tacks, and a small flat porridge smear on the chin and yoke. Chanter has six 4 px holes 10 px apart and the three drones end in stepped lengths. Use 2 rows of dresser plates, 3 above 2, 8 rush bands at 7 px, and two staggered runs of 18 thatch strokes with 16 px pitch.
- For a 12-frame heel-toe loop, set left foot lift `[[0,0],[3,28],[6,0],[9,0],[12,0]]`, right foot lift `[[0,0],[3,0],[6,0],[9,32],[12,0]]`. Convert lift to negative y. Each planted heel stays anchored for the opposite lift. Add toe pitch `[[0,-12],[3,18],[6,-8],[9,9],[12,-12]]` in degrees, offset 6 frames on the other foot. On fast keys use a small opaque motion wedge behind the heel.
- Hem swing in degrees `[[0,0],[2,-7],[5,3],[8,8],[11,-4],[12,0]]`. Left elbow pumps, bag x-scale `[[0,1],[3,0.92],[6,1],[9,0.92],[12,1]]`. Keep chanter fingers attached. Hold the skull, bonnet bow knot and grin steady during the steps.
- After four loops, snap the head toward the door between frames 48 and 50 and hold eye contact on frames 50–55. Cut on 56 to the limp sleeping cradle pose, with the hanging arm still swinging and the pipes gone. The door slit, moon square, props, floor and furniture stay fixed until the cut.

**Three checks**

1. Clip the playing area to 486 px and keep a visible table apron and foot contact so the step reads on the table.
2. Keep the moon footprint a single square in perspective. A broad beam or warm faces will obscure the cold staging.
3. Put the speed in heels, hem and elbow. Fix the old grin and head during the loop, and keep the chanter away from the mouth.

## 4. The iron — changeling-4-iron.png

**Layers, back to front**

1. Saturated blue limewashed wall, recessed window and spare timber.
2. Hearth stones, low coals and rack, with the eggshell row over the coals and flat steam behind the mother.
3. Broad slate floor courses and contact shapes beneath both figures.
4. Mother braced against the hearth, with her near support hand on the stone and her face turned down.
5. Changeling belly low on the floor, gown dragging, far arm first and near fanned hand in front.
6. Extended sleeve, gripping hand and open iron hanging in the clear gap between the figures.
7. Red reflection paths clipped to the mother's chin and cheek, the changeling's near cheek and a small blade facet.

**Geometry and color**

- Hearth `[267,438,716,490]`. Bank the fire along y=839. Set five 52 × 36 eggshells above the embers, centered x=455, 521, 587, 653, 719 at y=795. Place mother's head in `[760,596,240,235]` and the crouched seated body down to y=1510. For a neutral standing rig she measures 6.4 heads. Wide-set 53 × 19 dark almonds on y≈752, freckles radius 2.5–3.5, low knot about 90 × 85. Support hand about 115 × 70. Extended grip centered at (653,994).
- Changeling in left foreground with belly near y=1450, elbow roots around (140,1388) and (256,1362). Put the face in `[119,1035,267,250]` under a close bonnet. Eye centers near (218,1123) and (305,1115), 33–36 px across, pupils 4 px. Mouth cavity 175 px tall by 130 px wide, wider than the lower cheeks, with nine 10 px blunt teeth per row and about 3 px gaps. Hands occupy about 170 px across with 22 px finger lobes. On a dedicated acting insert, scale to the brief's 650 px face, 34 px teeth and 7–9 px wrinkle strokes.
- Scissors project 211 px from the mother's grip, pivot near (530,992), open about 39°. Keep the closest blade tip around x=445. Maintain over 50 px of visible air from every living silhouette other than the hand at the cool handle. Red light is a hard reflected cheek shape, cropped at the silhouette.
- Wall #39458f/#292963, floor #354280/#282b62, hearth #4d4a7b/#2b2c5e, coals #a64c32, shells #e8d0a6/#a99386, steam #a189af. Mother skin #e8b890/#c08a68, tired patches #b08078, hair #6a2a1c/#3d202a, shawl #4f6a4a/#314a41, bodice #2c3a66, petticoat #a8402c, apron #e6d8b8/#a89e91. Changeling skin #8e9aa8/#56627a, eyes #f2e23a/#0e1024, linen #b9c6de/#6f7fb0, lace #e6eeff, mouth #2a0f2e, teeth #8a90a0. Iron #fb3627 with #ff6845 facet, handles #9b323d, reflected cheek #e64e47.
- Ink #1a1328 at 5–6 px for figures and scissors, 4 px on the room, 2–3 px for patterns. Give each main surface one cut shadow. Add the separate hard red patch to each face with no blur.

**Pattern and motion**

- Use 7 visible bonnet scallops at 30 px pitch with 6 px eyelets, three tight smocked rows at 20 px row pitch, and five visible red stitches on the repair. Shawl has small herringbone V pairs every 16 px and one 30 px needle with a 46 px red tail. Add 7 face freckles. Floor joints form 4 stepped stone courses, alternating about 240 and 325 px blocks. Shell rims have 3 chipped points apiece and two or three flat rising steam curls overall.
- Lead-in lunge, on its own shot clock, uses jaw drop `[[0,0],[5,1]]`, full mouth by frame 5 with eyes rounding in the same interval. Without a recoil, launch on frame 5. Body offsets `[[5,[0,0]],[9,[82,-86]],[13,[206,72]]]`, with hands leading and hem trailing 2 frames. Fan the fingers open across frames 5–8. Cut from that arc to floor level.
- Floor-level clock: low crawl x-offset toward the mother `[[0,-71],[4,-34],[8,-34],[12,0],[26,0]]`. Move only in the two 4-frame bursts with elbows out, head level and belly low. The image is the frame-12 freeze with mouth fully dropped and both hands fanned. Keep jaws, eyes and fingers still through frame 26. Then cower across frames 27–31, eyes still wide but pupils bigger, mouth small, hands rising in front of face.
- Mother's arm presents the scissors with a small rotation `[[0,8],[8,0],[31,0]]`, always open. Iron intensity changes in two solid color steps at frames 6 and 8. Steam rises about 38 px in a 16-frame cycle, replaced by a second staggered ribbon at the top. Camera eases to a 4% push by frame 12 and holds. Lock shell positions, hearth, and the post-freeze gap ahead of the blade tips.

**Three checks**

1. Make the iron the hottest color with two flat red faces on the metal and sharp underlight on the actors. Keep the shells directly over the banked fire.
2. Keep the changeling flat to the floor, with its gaze level, round pupils tiny, and 9 + 9 blunt teeth in a dark cavity.
3. Preserve a clear gap through the full move and freeze. Show the threat through the held iron and interrupted crawl.

## 5. The doorstep — changeling-5-step.png

**Layers, back to front**

1. Cold blue dawn sky, flat rose bands and one distant low hill silhouette.
2. Staggered grass blades and rows of small frost ferns, then the far edge of the stone step.
3. Stone tread, riser courses and a single warm firelight spill shape on the tread.
4. Side jambs, open plank door and the cut edge of the cottage thatch above.
5. Reclined blanket bundle, bare baby head and one small rising forearm and hand.
6. Mother's descending sleeve, wrist and hand, overlapping only at the contact point.

**Geometry and color**

- Sky sits above y=755. Open door occupies x=0–184 and jamb x=980–1080. Step tread y=970–1635, broad enough for the child to lie on it. Put the bundle in `[35,1090,930,435]`, bare round head in `[83,1100,308,300]` with a folded blanket supporting it. Maintain 1:4 head-to-length in the unwrapped baby rig. Put the one 54 × 65 auburn curl at (173,1138), two 33 px dark round eyes near (265,1247) and (340,1200), and a 44 px soft mouth line. Place one 83 px wide blue stripe across the bundle.
- Run the mother's sleeve in from near x=850 at the top edge, wrist around (680,917), then to the hand at (564,1050). Adult hand about 145 × 106, simple rounded lobes with a soft thumb, no knuckles or nails. Baby hand about 77 × 74, three short stubs, palm about 40 px and lobes 0.8 palm length. Contact at (532,1118) on the upper edge of the baby palm.
- Sky #465da6 with rose bands #c47e9e, distant hill #444d80. Grass #345e6a/#477687, frost #c8d8f6 on grass and #dfe9ff on stone. Stone #7a759d/#53537c, jamb #9b838a, door #2a777b/#235764, thatch #bd884c/#8e5c37, fire spill #e5a060. Baby #f4c4a8, cheek #ee9a8a, curl #8a3a22, eyes #20182d. Blanket #d8c8a0 with #ab9a84 shade and #4a6aa0 stripe. Mother's skin #e8b890/#c08a68 and cuff #4f6a4a/#354c38.
- Ink #1a1328 at 5 px for faces, hands and blanket, 4 px for architecture and 2–3 px for grass accents. Use one cool shadow path per major silhouette and a clipped warm facet where the spill meets skin or blanket.

**Pattern and motion**

- Use two grass frost rows of 7 clusters, staggered at 120 px pitch, and 5 shorter fans along the tread lip at 140 px pitch. Each fern has 5–7 pairs of pale tapered 8–22 px leaflets, with larger foreground clusters up to about 70 px across. Add two offset stone courses, each 5 blocks, and 2 runs of thatch tips at 20–28 px pitch. Blanket gets the one stripe and two fold contours.
- Baby's wrist rotates up using `[[0,-16],[12,-3],[18,0],[40,0]]`. Mother's hand offset relative to its contact pose follows `[[0,[24,-72]],[12,[9,-26]],[18,[0,0]],[40,[0,0]]]`. Make palm contact on 18 and settle one baby lobe by 21. Keep both hands joined while the blanket breathes below them at about 2 px amplitude.
- Let the fire spill edge drift no more than 7 px on `[[0,0],[11,7],[20,3],[34,0]]`. Camera push `[[0,1],[40,1.028]]` about (525,1160). Keep the stone, door, frost, sky, and curl's root fixed.

**Three checks**

1. Keep the child horizontal, pink and bare-headed with one curl, tiny plain dark eyes and one blue blanket stripe.
2. Make contact legible on a quiet background. Give the baby short starfish lobes and the adult a gently rounded hand that enters from above.
3. Use small pale frost stems, two cut sky colors, and one confined warm spill. Let dawn and the stone step stay cool.

LOOK: 5 images, sizes 941x1672
