# Yuki-onna design brief (for the Fable 5.2 designer)

Story: storyboards/series/legend/yuki-onna/OPTIONS-v1.md (story v1 = O1 + F1 + E1). Japan, Edo-era countryside, Musashi province, winter.
Route: svg2d legend look like Sandman (tools/svg2d/lib/legend-sandman.mjs, scenes/sandman-sheet.mjs) and the shared tools/svg2d/lib/legend.mjs. New lib: tools/svg2d/lib/legend-yuki.mjs (prefix YO), sheet: tools/svg2d/scenes/yuki-sheet.mjs.

## Rules the designs must meet (Jonny, 30 Nov: "the videos lost all love to the detail")
- Impressive, lovingly detailed images: texture (straw thatch, wood grain, tatami weave, paper shoji fibres, quilt patchwork, frost ferns), light (fire orange vs moon/snow blue, lamp glow), small story props. Detail budget goes to the hero shots first.
- Characters act, not only the camera: breathing bodies, hair and sleeves moving in the draught, blinks, hands working, head turns, weight shifts. Every design exposes animation params (t-driven).
- Frame 0 (F1) moves within 0.3-0.8 s and keeps moving: the breath stream flows, frost creeps across the beard, the fire shrinks, her hair sways.
- Threat big and readable: she fills >= 1/4 of the frame in opening shots; never near-black (moonlit blue, snow glow, firelight).
- Hands at the old legend standard (legend.mjs, ep01/ep02): clear knuckles, separated fingers, natural taper, small nails, always attached to an arm. Heads always attached to neck/body, also on turns, tilts and crawls (burst-check).
- No lettering anywhere in the image.

## Designs
1. YUKI-ONNA, two states, SAME face so the twist reads:
   - snow woman: very pale blue-white skin, white kimono with faint ice pattern, long straight black hair to the floor that lifts and drifts, dark eyes, pale lips; her breath = bright white smoke stream with sparkles; frost spreads from her (params: breath 0-1, frost reach, hairLift, crawl pose, kneel-over pose, finger-on-lips pose, melt-to-mist 0-1).
   - O-Yuki the wife: same face, warm faint skin tone, hair tied up, simple indigo kimono, kind; sewing pose with needle + cloth by the lamp; laugh pose; transform param 0-1 that blends wife -> snow woman (skin whitens, kimono whitens, hair falls loose and lifts).
   - She leaves NO footprints and her breath never clouds in the cold (others' breath does).
2. MINOKICHI at 18 (woodcutter, straw raincoat mino, axe, lean) and at ~35 (same face, stubble, father); poses: sleep under quilt with eye open, shake Mosaku, chop wood, umbrella walk, sit by lamp talking, crawl + spread over the kids, frost climbing his chest, breath cloud.
3. MOSAKU, old woodcutter: white beard; sleeping; frozen (frost-white, icicles in beard, stiff fingers) with a frost param 0-1.
4. THE CHILDREN: 3-4 visible kids sleeping in a row under one patchwork futon quilt (faces readable), plus the youngest daughter grown (~18): like her mother, white kimono, no breath cloud, standing in snow at a window.
5. VILLAGE WOMEN who grew old (2 neighbours, young -> old param) for the "except O-Yuki" shot.

## Sets
- FERRYMAN'S HUT in a blizzard: tiny one-room hut, plank walls with gaps where snow ticks in, sunken hearth (irori) with dying fire, straw mats, two sleepers; door that bursts open; exterior: river ferry boat tied in snow, hut half buried. Light: fire orange low, moonlight blue through the door.
- SNOWY ROAD at dusk: farmland, bare persimmon tree, stone lantern, distant thatched farmhouses, falling snow; footprints system (his prints, none for her).
- FARMHOUSE ROOM at night: paper andon lamp (flame param that can turn blue + frost on the paper), shoji wall, tatami, sewing box, the kids' futon row, smoke hole in the roof (mist exits there), snow outside the shoji. Warm version (calm) and frozen version (frost racing over tatami param).
- SPRING / WORK: forest clearing with logs, sunlight (calm beat).
- YOUR WINDOW (last shot): modern bedroom window at night, snow outside, the grown daughter outside the glass, frost blooming on the pane.

## Hero detail shots (make these the richest)
- F1: she kneels over sleeping Mosaku, breath stream on his face, frost creeping through his beard, fire shrinking, snow ticking through the wall gaps.
- The needle: close on O-Yuki's hand, the needle and thread icing over, her eyes lifting.
- Frost racing over the tatami toward Minokichi, children asleep behind him.

## Deliverables
- tools/svg2d/lib/legend-yuki.mjs + tools/svg2d/scenes/yuki-sheet.mjs (one still per design/shot, 1080x1920).
- Rendered sheet: /mnt/project-files/videos/folklore-legend/yuki-onna/design/design-sheet-v1.jpg, plus frame0-v1.jpg (F1 at full size) and frame0-strip-v1.jpg (F1 at t = 0, 0.4, 0.8, 1.5, 2.2 s to prove motion), needle-v1.jpg.
