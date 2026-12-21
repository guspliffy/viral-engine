# Hidebehind design brief (for the Fable 5.2 designer)

Story: project files /mnt/project-files/videos/folklore-legend/hidebehind/options-v1.md (story v1 = O1 + F1 + E1 mirror).
USA, northern Wisconsin, an old log house at the edge of the pine woods, built by loggers; winter night; today-ish but
timeless (warm lamps, no screens). Eli (10) stays with Grandpa (old logger).
Route: svg2d legend look like Yuki-onna / El Coco (tools/svg2d/lib/legend-yuki.mjs, legend-coco.mjs, shared
tools/svg2d/lib/legend.mjs, limbs.mjs). REUSE what fits (kid rig, lamps, wood textures, beds, fire) - "but new designs
should also be created if needed". New lib: tools/svg2d/lib/legend-hide.mjs (prefix HB), sheet:
tools/svg2d/scenes/hide-sheet.mjs.

## Rules the designs must meet
- Jonny wants APPEALING, realistic-in-style images, no weird-looking scenes. Lovingly detailed: log walls with bark
  and chinking, wood grain on the stair treads, a worn runner on the stairs, plaid wool coats on hooks, a stag-horn or
  plain coat rack, a cast-iron stove/fireplace, frost on the window panes, black pines and snow outside.
- Light: one dominant source per shot; never near-black. Warm lamp/fire orange vs cold blue moonlight from windows.
- Characters act (breathing, blinks, head turns, hair moving in a breath, shoulders hunching). Every design exposes
  t-driven animation params.
- SIMPLE HANDS (Jonny 1 Dec, approved): clean mitten silhouettes or 3-4 short rounded lobes, clear thumb, no knuckle
  lines or nails; always attached to an arm (attachedArm look 'simple'). Heads always attached (burst-check turns).
- No lettering anywhere.

## The creature (the hero design; NEVER fully seen, that is the lore)
The Hidebehind is only ever seen in pieces, peeking from behind something: long pale grey-bark fingers (simple, 3 long
lobes + thumb, slightly too long, slow curl), part of a long thin forearm, a sliver of a narrow face with ONE large
pale eye (wet highlight, slow blink, pupil that tracks Eli), a hint of shaggy dark hair/bark texture. It must read as
creepy-beautiful, not gory, not cartoon-silly, never a beak/plague-doctor read. Params: peek 0-1 (how far it leans out),
curl 0-1, blink, eye look-at, retreat (snaps back into the dark), hiss (the sliver of mouth opens).
Peek-from-behind variants needed: behind the newel post at the bottom of the stairs; behind the banister spindles;
on a stair tread (fingers only); beside Eli's shoulder/behind his head (for the mirror); its shadow head on the wall
next to Eli's shadow ("his shadow had two heads").

## People
1. ELI, 10: tousled hair, oversized knit sweater (warm rust), pajama pants, wool socks; poses: reach up to the light
   switch, climb stairs (cycle, slow and fast), freeze with neck hairs rising, spin round fast, run, grab + uncork a clay
   jug, hug the jug walking, stand at the mirror looking into it (seen from behind with his face in the mirror).
2. GRANDPA, ~75, old logger: big, white stubble, red-black plaid flannel, suspenders, by the fire in an armchair; pose:
   bend down and set the jug on the bottom step; asleep in bed snoring (chest rise) with the jug on the floor by the bed.

## Sets
- STAIRWELL (main set, several angles): straight wooden staircase, ~13 steps, worn runner; at the bottom the front door
  with a small dark glass pane, the light switch (old round toggle) on the wall, coat hooks with plaid coats, the newel
  post; at the top a landing with a tall window to the black pines and snow (frost at the edges), Grandpa's door with a
  lamp line under it, the hall going on to an old oval mirror on the wall. Hall lamp on the landing (makes the shadows).
  Angles: F1 low angle from the top looking down; side view; over-the-shoulder up the stairs; bottom step close.
- LIVING ROOM by the fire (earlier tonight, warm, calm): stone fireplace, armchair, Grandpa, the clay jug.
- GRANDPA'S ROOM: bed, Grandpa asleep, the jug by the bed, moonlight through the window.
- THE HALL MIRROR: old oval mirror with a carved wooden frame, slightly foxed glass; reflection system: Eli's face and
  the empty hall behind him, then the one pale eye leaning out from behind his own head.
- PROP: a brown-and-cream stoneware whiskey jug with a cork (classic XX crock), a wet ring on the step where it stood.

## Hero detail shots (richest)
- F1 frame 0: low angle from the top of the stairs, Eli at the bottom reaching to click the light off; right behind his
  back long fingers curl round the newel post and the one eye peeks out beside his shoulder. Must move by 0.3-0.8 s
  (fingers curl, eye blinks, Eli's hand on the switch, lamp flicker). Threat 60-80 % shown, big and readable.
- The shadow with two heads on the log wall.
- The mirror: Eli's face, and the eye leaning out from behind his head.

## Deliverables
- tools/svg2d/lib/legend-hide.mjs + tools/svg2d/scenes/hide-sheet.mjs (one still per design/shot, 1080x1920).
- Rendered sheets to /mnt/project-files/videos/folklore-legend/hidebehind/design/: design-sheet-v1.jpg,
  frame0-v1.jpg (F1 full size), frame0-strip-v1.jpg (F1 at t = 0, 0.4, 0.8, 1.5, 2.2 s), mirror-v1.jpg, shadow-v1.jpg.
