# The room, second way: five small parts, each its own job
Start from what stands in `tools/svg2d/lib/legend-gr-room.mjs`: layout, perspective, layer order and the 14 degree bleed are good and stay. Each job OWNS one new file; the room file imports the parts at the end.
Target for all: design/ref/s3-room.jpg, the cut named below. Story facts: no green in the room, brown and orange food, the wedding photo shows Jack and red-haired Nell.
Read only: the part of legend-gr-room.mjs you replace, `tools/svg2d/lib/folklore/finish.mjs` (dressSet, lightRoom), and this text.
**The light, the same for all parts:** things keep their own warm dark colour. The television adds only a thin hard blue-white rim on edges that face it, and soft patches on the carpet. No haze, no grey or violet sheet over anything, no dust outside the beam. Far corners and doorways are nearly black (#030207).

| job | own file | cut in s3-room.jpg (x,y,w,h) | what it must become |
|---|---|---|---|
| A shell | legend-gr-room-shell.mjs | 0,0,1536,460 | oxblood wallpaper #49141e with crisp faded diamonds that sink into the dark, carved door frame, planked ceiling between heavy beams, black hallway with panelling and two faint pictures |
| B carpet | legend-gr-room-floor.mjs | 480,600,1000,424 | deep red pile, coarse in front, dense behind; the light breaks over it in soft blue-white patches, strongest at the set, no stripes, no dashes |
| C chair | legend-gr-room-chair.mjs | 190,310,560,640 | deep wing chair, umber velvet #5b2c14 with a dense gold leaf pattern that bends with every surface, piped seams, turned legs, cream crocheted lace with open holes, square pillow with red leaves, knitted blanket with red stars, folds and tassels |
| D set and mirror | legend-gr-room-tv.mjs | 1240,370,296,620 | heavy walnut set, bulging glass, hard bright snow, slatted speaker, round knobs, brass feet; and the mirror (cut 230,30,240,310): stepped carved arch, shell on top, dark old glass |
| E small things | legend-gr-room-things.mjs | 0,270,330,700 | drawers with grain and brass, carved gold frame with the wedding photo, basket of woven rows, heavy black scissors, thread; and the table (cut 850,400,360,280) with cloth in folds and two whole chairs |

**Job A also removes the haze:** in legend-gr-room.mjs three light layers lie over the whole picture (about lines 633-637, 1710-1720, 1724-1727). The room without them is the start for everybody, so A may change exactly those lines in that file, nothing else in it; C leaves the file alone. A runs before or beside C, never after B.
**Job B and the colours:** `carpetL` in legend-gr-look.mjs was made dark (#380f17) to fight that haze. Take your own constants: pile in the dark #4f1922, in the light #32111b with blue-white tips.

Steps in every job: 1 big shapes and colours, 2 pattern and drawn lines inside the shapes, 3 light on the edges. After each: picture, match.mjs on the cut, look, correct.
Before the last correction ask ONE read-only helper to compare your picture with the painting and list the ten worst faults; fix those you agree with.
Finished when match.mjs on the cut shows colour under 12 and detail over 75 %, and nothing is loose, clipped or doubled. After six tries at one step: stop and report the numbers.
