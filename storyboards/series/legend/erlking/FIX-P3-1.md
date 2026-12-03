# FIX-P3-1: part 3 board, director sheet check (3 Dec, out/legend-erlking/p3-sheet.png)

Owner: erl-p3.mjs only (frost look is fixed in the libs by another builder: E.frost / EKP.frost stars capped,
ferns denser; just keep calling them). Standing rule (Jonny 3 Dec): near Sol's quality, nothing imported-looking,
nothing still; close-ups carry the folklore look's detail, never a big flat shape.

FIX 1  SHOTS 37 (66.5) and 40 (71.3): the fist close-ups
WRONG: a pale mitten fist fills 70 % of the frame as a flat balloon with a clip-art snowflake.
DO: fist at 55 % of the current scale, centred lower (fist centre y 1250), so the cloak folds, the father's teal
    sleeve and the night behind read; mitten knit texture (short V rows a 0.35, M.mitt shade), 2 fold shades, moon
    rim; the flower glow leaks between the fingers (giftClose close 1, petals peek); frost = ferns from the king's
    tips over the knit, no single star.
DONE WHEN: stills 66.5 / 71.3: a small hand clenched round a glowing flower, frost creeping in, at phone size.

FIX 2  SHOT 42 (75.45)
WRONG: big teal cylinders and a black blob: the father's arm/cloak reads as abstract shapes.
DO: shot size back to the spec's WHERE but camera z <= 1.2: the father's head + shoulders in frame (head (700,930)
    330 px per head as written), his R forearm reaching from the bottom right to Lukas; the king's hand-grip on the
    boy's forearm at (240,1200) readable; nothing larger than 45 % of the frame width.
DONE WHEN: still 75.4: father reaches for the boy as the king grips the boy's arm, readable.

FIX 3  SHOTS 47-50 (84.1-89.1), Lukas dying in the cradle (carry B)
WRONG: Lukas's face sits upside-down in a flat red ring; reads as a mask.
DO: face up 35 deg max (not inverted): chin down-left, forehead up-right; hood keeps its tip and knit texture;
    hair fringe over the brow; frost = fern lines on the hood edge + lash ticks (people `lash`), no star on the face;
    lips paling (people cold 0.55 -> 0.95 already: keep); father's hand cups the jaw as written.
DONE WHEN: stills 84.1 / 86.8 / 89.1: a sleepy cold child's face held in his father's arm, the right way up.

FIX 4  SHOT 52 (90.75)
WRONG: a giant brown hat/shape covers 60 % of the frame; your OPEN crown off-screen.
DO: the father's hat + shoulder at the left edge max 30 % of the frame width (cam z 1.6 -> 1.25 about (500,1260));
    fog crown x 330 (7 points readable); the mother with the lamp in the yard light centre.
DONE WHEN: still 90.7: yard, lamp, mother, the father's shoulder entering from the left.

FIX 5  SHOTS 53-55 (92.4-95.0): how he carries the boy
WRONG: the father holds Lukas out horizontally like a plank, arms straight.
DO: carry B as a cradle: Lukas's back on the father's L forearm, knees over the R forearm, head on the father's
    chest/shoulder (not held out), the body sagging (dead weight, use `lieInBed` head roll); father's elbows bent,
    the boy within 20 px of his chest; the horse out of 53 (or behind the mother, half cut by the frame edge).
DONE WHEN: stills 92.4 / 94.0 / 95.0: a father carrying his limp child against him.

FIX 6  SHOT 56 (98.9)
WRONG: a giant snowflake on Lukas's face.
DO: no star on the face: frost ferns along the hood edge + cheek (180 px / 1.4 s as decided), lips #9a8fb0 via
    people `cold` 1 (if no lip hook, cold 1 already pales them; say so).

FIX 7  SHOT 58 (104.9, your OPEN): pale hand on pale fog
DO: a dark fog-shadow band (M.fogS a 0.5, 200 px tall) behind the hand's path; the hand's moon rim on; contrast hand
    vs ground >= 25 % L.

Then: part-3 checks (ERL_PART=3), strips of part 3 incl. the cut in from 35 (tools/svg2d/strips.mjs) into
out/legend-erlking/p3-strips/, a new p3-sheet2.png. Look ONCE, fix in one pass, the rest OPEN.
