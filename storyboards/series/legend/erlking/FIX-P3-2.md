# FIX-P3-2: the rest of FIX-P3-1 (director, 3 Dec). Times decide; code shot ids in brackets.

FIX 2  75.45 [code 42, father POV]
DECIDED: follow SHOT-SPEC-P3 shot 42 as written (POV, no king pixel, no father face). What was wrong: the father's
    forearm and Lukas came out as huge teal cylinders. DO: Lukas from above at 340 px/head, head (520,1200), face up
    30, screaming, readable; the father's R forearm enters from the bottom-right at most 40 % of the frame width,
    sleeve with 2 fold shades + cuff, the hand reaching to `palm` on the jaw 75.20-75.55; mane at the bottom edge.
DONE WHEN: still 75.4: a screaming boy seen from above, a father's hand coming to his face.

FIX 5  92.4 / 94.0 / 95.0 [codes 52, 53, 54]: the cradle carry
WRONG: the father holds Lukas out horizontally like a plank, arms straight.
DO: carry B as a cradle: Lukas's back on the father's L forearm, knees over the R forearm, head on the father's
    chest/shoulder, the body sagging (dead weight, `lieInBed` head roll if the lib has it, else head tilt 25 deg
    toward the chest); the father's elbows bent ~100 deg, the boy within 20 px of his chest; in 52 the horse behind
    the mother or half cut by the frame edge.
DONE WHEN: stills 92.4 / 94.0 / 95.0: a father carrying his limp child against him.

FIX 8  71.3 [code 40]: remove the lib star-snowflake from the fist's own frost fx (fx.frost off or small ferns
    only); the king's hand grips the SLEEVE above the fist (wrist + 60 px), not the fist.

Then strips of part 3 incl. the cut in from shot 35: render WITHOUT ERL_PART:
`--from 62.9 --to 105.89 --live --force "part-3 strips window, snapshot lacks assets"` (board-render; read its usage),
then tools/svg2d/strips.mjs into out/legend-erlking/p3-strips/ + p3-sheet2.png. Check another render is not
running first (one heavy render at a time; if one is, wait in <= 270 s steps).
