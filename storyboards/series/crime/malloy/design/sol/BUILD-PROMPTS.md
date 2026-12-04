# Iron Mike Malloy SVG build prompts

Build at 1080×1920, 30 fps. Coordinates are screen pixels at the reference pose, with the origin at top left. In `[[t, value], ...]`, `t` is a zero-based frame number. Pass `t / 30` to helpers that expect seconds. Durations outside the supplied hook cues are staging choices. Keyframes hold at their endpoints. Reproject world geometry on each camera key.

Use the built-in image references for silhouettes, composition and lighting. Where a reference differs from the look brief, follow the measurements and cues below. Use the helper names from `tools/svg2d/API.md` and the skin conventions from `lib/kit/SKIN-RULES.md`. These prompts specify artwork and motion, with the repository API governing call signatures.

- Draw in `lib/oldcel.mjs` with `ink`, `shape`, `poly` and `tube`. Use `eye`, `teeth` and `glint` sparingly. Each form gets one hard-edged shade patch, made with `shadowPoly` where suitable. Keep cast shadows separate with `castShadow`. Use `layer` and `plane` to group by depth.
- Build sets with `lib/oldcel3d.mjs` using `mkCam` and `P3`, `face3` for surface planes, `line3` for seams, `card` for cel assets in depth and `toneL` for the hard side color. Use `crime-hk-rooms.mjs` as the pinhole room reference. Render people as `lib/kit.mjs` skins with `look: "oldcel"`, following `crime-hk.mjs` `person` and the matching `*Head` functions for construction and expression. Mount the cels to the set at their contact points.
- Use `haze` for the few soft light pools and `shaft` for beams. Keep grain fine with `grain` and finish with one `tools/svg2d/oldcel-finish.mjs` pass for warm bias, vignette and film weave. Tune grain once across the pass. Film weave acts on the composite. Keep ink slightly irregular, character fills opaque, and every cel free of lettering, digits, wounds and pain expressions.
- For a dolly, let `F` be the opening camera's forward unit vector and `d0` its distance to the chosen focus point. Move the `mkCam` eye by the keyed fraction of `d0` along `F` while holding lens and aim fixed. The projected contacts and vanishing lines must agree throughout the move.

## 1. Mike model sheet · malloy-1-sheet.png

**Front to back**

1. Accent cels — draw stubble cuts, teeth, glass rims, contact glints and the single snore bubble using `ink`, `teeth`, `glint` and `ring`. Mount to their parent cards.
2. Acting and hand studies — four expression cards, two mitten cards and two little glass props. Mount the passed-out pose to the top of a small bar `plane` at y=1310.
3. Full figures — three turnaround cards on the same baseline, then three size-matched costume cards on the lower baseline. Use `kit` oldcel skins and the `crime-hk.mjs` person and head construction.
4. Support — shallow boot contact shadows and the bar's thin fascia using `castShadow` and `face3`.
5. Field — flat brown `plane` and one centered soft amber `haze` shape. Fix `mkCam` with horizon outside the card layout. Use `P3`, `card` and `line3` to keep placement and bar seams square.

**Scale, palette and detail**

- Upper centers x=230, 540, 850. Crown y=75, boot soles y=690. Front bare head about 176×164, with two 43×39 eyes, 17 px heavy upper lid covers, a 65×54 nose and two 49×17 brows. At three-quarter the far eye is 34×35 and the nose overlaps that cheek. In profile use one 38×37 eye and a 42 px nose projection. Coat shoulder width 236, coat hem y=567, boot width 86, neutral mitten about 51×61.
- Expressions center around (251,870), (720,870), (251,1160), (720,1160). Use 216×195 heads and an 83×72 empty tumbler for the delight pose. For sleep use a 36×28 round bubble. For the bar rest rotate the head about 25° and flatten the cheek's bottom 20 px against the top plane.
- Lower boots align at y=1855. Costume centers x=405, 655, 900 with a 425 px height. Add 32 px at each shoulder for the charity coat and a 48 px scarf tail. Squash the taped crown to 55% of normal. Make one plaster silhouette 78×142 and a 20×290 wooden crutch. Mitten detail studies at x=150 use 120×112 silhouettes and one 43×55 clear tumbler with amber fill.
- Ink #2A1B16 at 6 px outer, 3 px inner, 4 px props, 2 px bar. Skin #E78772 / #BD6057, nose #CA503F, stubble and brow #F0DDC1, sclera #F4E3C9, pupil #38261F. Coat #754C31 / #543423, cloth patches #90806C and #916248, hat #744A33 / #4E3124 with band #3D2821, trousers #594742 / #3D302F, boots #684432 / #473027, button #D4A45C, scarf #BA843A, cast #EEE6DB. Field #724B33 with #C68C53 glow.
- Two coat patches about 60×55 with 5 short stitches each at 12 px spacing. One frayed cuff, four 6–10 px nicks. One 24 px brass button with a small ladder-and-flame pictogram. Place 9–12 stubble cuts per enlarged head, 9–15 px apart. Bar study has two seams 12 px apart and three short grain marks.
- Kit skin map — common skull, brow, eye and red nose anchors in all views. Place sparse white temple tufts below the bowler and one off-white chin mass with short stubble cuts. Attach the dented dome and short brim above the brow anchor. Bind the coat, frayed cuff, patches and button to the torso and near sleeve, trousers to each leg, boots to the feet. Use separate relaxed, open and tumbler-grip mitten silhouettes, each with a smooth fused palm and one thumb. Swap oversize coat and scarf, crushed taped hat, and cast/crutch attachments over the same base body and head. Keep the crutch grounded under the sound arm.

**Motion**

- Static reference. All study positions, body proportions, eye states, glass fill, baseline and camera distance hold `[[0, 1], [29, 1]]` at normalized scale. Use static fine grain. Disable temporal weave for this sheet.

**Three likely misses**

1. Three-quarter reads as another front view. Narrow the far eye and shoulder, let the nose occlude the cheek, and retain the same sole baseline and crown height.
2. Hands sprout digits. Use one uninterrupted bean edge and one thumb lobe in every state, including the open study.
3. Mike looks stern or weathered. Keep the brow tips rounded, the pupils low and warm, and the stubble a single graphic chin shape.

## 2. Frame 0 · The free drink · malloy-2-frame0.png

**Front to back**

1. Near bar lip and top — converging plywood `face3` planes and `line3` seams, foreground fascia cropped below frame. Local `castShadow` at glass, cheek and cuff contacts.
2. Foreground action — Tony's rolled sleeve and grip in an upper-right `card`, snowflake can rim and thin green `tube`, Mike's bar-height head and hand in a second card, and glass split into front rim, clipped liquid, and rear rim. Keep the front rim above the clipped swirl and the stream above its rim crossing.
3. Card table — tabletop `face3`, three oldcel `person` cards in the same lamp pool with restrained contrast, and a felt or wood inset with card backs, apple and hands in local depth. Use the clip `*Head` functions for the three distinct silhouettes.
4. Room fixtures — near stool, wedge, stove and kettle on floor `plane`, clock, slate and shelf on wall cards. Work the room geometry from `crime-hk-rooms.mjs` with `mkCam`, `P3` and `toneL`.
5. Room shell — brown side and back wall quads, blue-brown frosted window and exterior silhouettes behind its muntins, one warm `haze` pool and one low stove glow, each behind the relevant cel.

**Scale, palette and detail**

- Glass center (685,864), 145×160 with 10 px elliptical rim depth at its shallowest and base y=944. Mike's nose center (467,850), bare head 310×285, nose 105×88, two closed eye envelopes 69×43. Compress cheek to bar at y≈945. Cuff and mitten about 118×95, Tony's gripping mitten 174×132, can 137×147, green ribbon 9–11 px. Bar horizon y≈915. Back table edge at y≈668, heads 88–120 px high with eye envelopes 17–24 px.
- Ink #2B1B16 at 7 px figure, 3 px inner, 5 px near props, 2 px far set. Lamp #F2B45A / #C97A34, wood #5A3420 / #2E1C14, window #3A3F5C / #30344D, frost #B9C9DB, felt #425347, bricks #784332. Mike skin #E78772 / #BD6057, nose #CA503F, stubble #F0DDC1. Whiskey #BA651F / #F4B053, glass edge #FFE0A6. Green #8FE05A with a small #B9EA7F spill patch under the chin. Tony sleeve #DED0AC. Red has #AC4B2D hair, the Undertaker #DCC6AD skin and #302623 coat, Fruit Man #66593C cap and #BA4835 apple.
- Give the bar four plank seams and 12 grain strokes, roughly 80–150 px apart. Slate gets three groups of five tally strokes, with 8 px within-group spacing and 20 px between groups. Clock gets 12 `ticks` at 30° intervals and two hands. Add four pinochle backs per watcher, fanned at 9 px offsets, with two flat on the felt. Stove has four vent slots at 12 px spacing and one kettle. One 30×14 folded-paper wedge sits under the end stool leg. Three shelf vessels spaced 50–70 px apart carry snowflake, horse-head and rat pictograms only. Scatter 12 window flakes with roughly 25 px spacing.

**Motion**

- Dolly into the glass–cheek pair with `mkCam` forward fraction `[[0,0],[36,0.038],[84,0.075]]`. Hold the lens and aim. Project the bar contacts using the same camera as the set.
- The stream first appears at frame 12 (0.4 s). Key visible ribbon length `[[0,0],[11,0],[12,0.15],[15,1],[84,1]]`. Use a simple descending curve terminating at the glass's liquid surface. Reveal the clipped green eddy `[[12,0],[15,0],[20,1],[84,1]]`, with coil angle `[[20,0],[44,155],[68,330],[84,450]]` degrees. Keep the whiskey amber around the eddy. Key chin spill opacity `[[0,0],[15,0],[20,0.7],[84,0.7]]`.
- Loop breathing on 48 frames. Stubble displacement in px `[[0,0],[12,1],[24,-1],[36,-2],[48,0]]`. Bubble scale `[[0,0],[8,0.2],[24,1],[34,0.85],[39,0],[48,0]]`, anchored beside the nostrils with 5 px of drift at most.
- Riffle one far fan with angle in degrees `[[0,0],[9,9],[17,-3],[26,7],[35,2],[36,0],[84,0]]`. At frame 36 (1.2 s), the riffle stops and the watchers' pupils hold on the glass. Keep the cheek contact, glass base, slate, clock, lamps and all furniture fixed in world space.

**Three likely misses**

1. Foreground sits too low. Pin the glass center and Mike's nose near y=864 before setting the camera move.
2. Green washes out the room. Keep it on the thin ribbon, the clipped eddy and a single small chin patch. Put all broad pools in amber.
3. Witnesses flatten against Mike or look down throughout. Give them a separate depth plane, lighter ink and raised pupils at the stop.

## 3. Asleep in the snow · malloy-3-snow.png

**Front to back**

1. Near flakes and drifts — sparse `motes` on a near depth layer; hard snow caps on a sloped `plane` lap over boots and coat hem.
2. Mike and props — reclined `look: "oldcel"` kit skin and head card tilted across the slope, one breath cel, hat and bucket on separate grounded `card`s, and ice tongues made with `poly`. Keep the coat and hands legible against their contact shadows.
3. Park ground and track lanes — a `face3` snow plane, three projected `dashRow` trails, bench and trees set in depth using `P3`, `line3` and `castShadow`.
4. Far lamp and trees — warm lamp card, one soft `haze` halo, one light patch, and spare far branch cels with snow on each fork.
5. Skyline and sky — distant roof cards with muted windows against the blue backdrop. Use a simple `crime-hk-rooms.mjs` pinhole setup with `mkCam` and `toneL` for the outdoor planes and frost sides.

**Scale, palette and detail**

- Horizon y≈615. Mike runs diagonally from head center (245,1090) to boots near (840,1760), spanning about 865 px vertically. Head 300×285, shut eye shapes 64×33, nose 93×83, hands 103×91, spread coat 565 px at widest. Bare collar about 123×105. Hat at (159,1705), 248×153. Bucket near (814,1265), 189×167, with a thin pool and seven low crystalline points totaling 155×109. Bench 308×128, lamp 35×235 plus 160 px halo. Glass is absent from the park frame.
- Ink #26314D at 6 px figure, 3 px inner, 4 px props, 2 px far planes. Sky #25304F, snow #E4ECF5 / #8EA4C8, recesses #576F98, branch #4F403E / #383342, bench #725848. Lamp #FFE7A0. Mike keeps dusty pink #D98479 / #AB6261 and nose #C46155, frosted stubble #E7EDF2, coat #755341 / #574044, boot #5B4846, bucket #827E8E / #565C74, ice #BDDDF3 / #7E9FCA. Keep far windows muted blue.
- Six readable tree trunks across the three depth bands, with 24 visible fork caps, 30–130 px apparent spacing. Bench has four boards and one continuous 28 px cushion. Three staggered trails with 10 prints per trail, shrinking from about 52×25 to 12×6, with near strides around 75 px. Add 8 short frost tips at 13–20 px spacing on the stubble and three tiny lash flecks. Use about 44 flakes across depth bands, with sparse silhouettes over the face.

**Motion**

- Dolly with `mkCam` forward fraction `[[0,0],[45,0.012],[90,0.026]]` into Mike's upper chest. Keep camera angle and horizon stable. Flake layers loop every 60 frames. Key projected drift (near `[[0,[0,0]],[60,[-45,210]]]`, mid `[[0,[0,0]],[60,[-24,120]]]`, far `[[0,[0,0]],[60,[-12,65]]]`) and recycle outside the crop.
- One breath cloud at a time. Loop every 60 frames, offset from lips in px `[[0,[0,0]],[16,[10,-9]],[33,[24,-36]],[47,[40,-64]],[60,[40,-64]]]`, opacity `[[0,0],[16,0.3],[33,0.18],[47,0],[60,0]]`. Chest rise is 0–2 px over the cycle. Keep bucket, ice, prints, hat, limbs and lamp steady in world space.

**Three likely misses**

1. Winter reads grey. Keep the sky visibly blue and make the snow shade one clean #8EA4C8 shape per bank.
2. The pose reads distressed. Round the eyelids, relax the jaw and keep frost tiny. Let the crown of the head and the snow bank carry the silhouette.
3. The trails turn into a single track. Offset three separate centerlines with alternating steps and shrink each consistently into depth.

## 4. The hat in the headlights · malloy-4-hat.png

**Front to back**

1. Near snow and travel marks — bright flare flecks in `motes` and three tapered `ink` streaks near the escaping tail, each on a depth-matched layer.
2. Bowler and light — the locked Mike hat as an airborne `card`, with crown, brim underside, hard shade and one warm `glint`. Sandwich it between a low-opacity near scatter layer and two headlight `shaft`s behind it.
3. Right-edge tail — two boxy 1930s taxi rear `face3` planes, tiny red glows, bumper and cropped rear window, moving as one group. Put the round headlight origins outside the crop.
4. Street and sidewalk — projected cobbles via `cobbleField`, slush `poly` islands, two wheel grooves and curb `line3` edges on the street `plane`. Storefront and crates sit on their own quads. Add the streetlamp card and its separate down-cone.
5. Far façades and sky — winter silhouettes at low contrast. Follow `crime-hk-rooms.mjs` pinhole geometry using `mkCam`, `P3`, `card` and `toneL` for depth and side colors.

**Scale, palette and detail**

- Horizon y≈1260, vanishing area x≈940. Hat key pose near (590,440), crown 141×115, short oval brim 205×55, implied underside about 25 px deep. Beam spread near the hat 105 and 125 px, enough separation to read as two shafts. Cab tail stays in the last 110 px at its widest on screen, around y=1130–1360, rear lights 15 px. Lamp shaft starts around (451,705), 230 px wide near cobbles. Keep street empty of people, hand, eyes and glass.
- Ink #29314A at 6 px hat silhouette, 3 px crown detail, 4 px taxi and near props, 2 px far set. Sky #25304F, snow #E4ECF5 / #8EA4C8, cobbles #545D78 / #414C69, slush #778CAC, storefront #77534B / #543C42, shaded windows #5C4D54, crates #A37446 / #674932. Hat #744A33 / #4E3124, band #3D2821, highlight #FFF0B7. Beams and lamp #FFE7A0 with lower opacity on the lamp. Tail #94703B / #604733, lamps #DC4736 and hot points #F57850.
- Five crates in two stacks, each with three or four slats at 13–19 px spacing at mid-depth. About 10 exposed cobble rows, staggered, 52–88 px stone widths near camera and 12–20 px at distance. Use 11 slush islands and two converging tire channels about 260 px apart at bottom. Draw about 54 flakes total, 14 inside headlight shafts and 10 in the streetlamp cone. Three short travel streaks about 22–38 px long.

**Motion**

- Frame 0 begins with hat already airborne. Key screen targets at opening camera `[[0,[420,645]],[10,[516,473]],[21,[590,440]],[34,[681,510]],[54,[790,790]]]`. Use `P3` inverse placement on the hat's fixed depth plane or equivalent world keys. Roll angle in degrees `[[0,-30],[11,50],[21,147],[34,252],[54,339]]`, projected brim squash `[[0,0.8],[11,0.34],[21,1],[34,0.3],[54,0.76]]`. Keep crown color and dent attached to the brim.
- Tail moves out right `[[0,0],[7,49],[14,145]]` px and holds offscreen. Two shafts share a sweep in degrees `[[0,-8],[11,-3],[21,3],[34,8],[54,13]]` plus common opacity `[[0,0.55],[17,0.8],[23,0.88],[38,0.31],[54,0]]`. A flake brightens only while inside its lamp or headlight shaft. Drift near snow `[[0,[0,0]],[54,[-45,165]]]` px, with half travel at middle depth and quarter at far depth.
- Subtle `mkCam` push `[[0,0],[27,0.012],[54,0.028]]` toward hat's apex. Keep storefront, cobbles, crates, wheel grooves and streetlamp fixed in world space. Keep the headlight origins outside crop for the whole beat.

**Three likely misses**

1. The shot shows the impact. Start with a clear airborne hat and frame only the sliver of receding rear bodywork.
2. The lamp steals attention. Put the brightest small warm rim on the hat, with lower beam and lamp intensities.
3. The hat spins like a rigid decal. Key brim squash and underside with the roll. Bind the band and dent to that deformation.

## 5. The hose and the glass · malloy-5-gas.png

**Front to back**

1. Near iron post — one cropped iron `tube` on its own near plane, left of the hand. Two edge chips on its lower segment and four above.
2. Glass and hand — separate tumbler rim and fill `shape`s, one glass `glint`, and the cuff plus single-thumb mitten from Mike's oldcel kit. Use a small glass contact shadow projected on the floor plane during the drop.
3. Bed and silhouette — grey blanket `card` draped over a bed-volume `face3`, rails built using `P3` and `tube`, pillow with one flat shade, back-of-head and bowler card in shadow using the same Mike proportions.
4. Floor story prop — dull red-brown hose graphic along the receding plank `plane`, with one sweeping curve partly occluded by the bed. A small wall tap silhouette sits well back and is staged independently. Keep the emphasis on the slip and the shadowed pillow.
5. Wall and lamp — brown-grey room planes from `crime-hk-rooms.mjs`, plank joints with `line3`, brass fixture on a wall card, single `haze` pool and small leaning flame. Use `mkCam` and `toneL` for the low room view and hard-side colors.

**Scale, palette and detail**

- Floor-plane horizon y≈970, wall seam starts near y≈1010 at right. Near post x≈165, 89 px wide. Mitten center at held pose (645,1265), 205×220 with 67 px thumb lobe; cuff band 38 px. Glass center (775,1400), 123×156 with rim roll and 25–27° tilt at the reference pose. Back of head about 210×170 at (423,650), with zero facial marks. Blanket drops about 590 px near camera. Hose projects at 12–18 px across the visible floor. Tap silhouette roughly 55×48, lamp fixture roughly 125×147, flame about 22×48.
- Ink #2D241F at 7 px hand and sleeve, 3 px inner, 5 px glass and near rail, 2 px far set. Wall #4A3C34 / #382F2B, floor #6F4A33 / #4B352B, iron #53443C / #322923, blanket #827673 / #645857, pillow #9A8574 / #6E5F56, head silhouette #422C28, sleeve #754C31 / #503225, hose #713F34 / #4E302A. Brass #D9A94A / #8D693A, halo #BC873F, lit mitten #E78772 / #B66051, cuff #E2C6A7, whiskey #AE591F and glass rim glint #FFE4A5. Keep the lamp dimmer in value than the hand and glass.
- Seven floor seams with near spacing around 115 px, one 9 px dark gap, and 14 short grain dashes at roughly 65–100 px spacing. Three far headboard uprights, two visible joints on the near rail, and one 71×67 coat patch with five short stitches. Use one broad blanket fold shade and a single soft ellipse where the lamp light reaches the floor.

**Motion**

- Thumb opening in px `[[0,0],[18,0],[28,6],[34,12],[48,12]]`. Interpolate the thumb and outer mitten contour as a single silhouette. Glass offset from the held pose `[[0,[0,0]],[25,[0,0]],[30,[1,3]],[35,[4,18]],[42,[9,66]],[48,[13,124]]]` px. Tilt degrees `[[0,12],[25,12],[35,24],[48,38]]`. Clip at the cut before floor contact. Keep a single near-level whiskey surface inside the tilted glass.
- Flame tip lean in degrees `[[0,11],[13,17],[25,13],[37,20],[48,14]]`. Pin its base and hold the room light pool. `mkCam` forward fraction `[[0,0],[24,0.009],[48,0.022]]` toward the hand. Keep the back of the head, bed, fixed rail, hose and wall props still. Hold the cuff attachment and keep the hand motion in the thumb and outer contour.

**Three likely misses**

1. An expressive face appears at the pillow. Use one small back-of-head mass inside the blanket and pillow shadow.
2. The lamp or hose dominates. Keep the hose narrow and matte and reserve the strongest contrast for the cuff, mitten and glass.
3. The glass jerks like a thrown prop. Start with a tiny opening at the thumb, then ease into increasing downward displacement. Cut during the fall.

LOOK: 5 images, sizes 941x1672
