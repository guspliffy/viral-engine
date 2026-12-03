# FIX-P2-1: part 2 board, director sheet check (3 Dec, out/legend-erlking/p2-sheet.png)

Owner: erl-p2.mjs only. Standing rule (Jonny 3 Dec): near Sol's quality, nothing imported-looking, nothing still;
close-ups carry the folklore look's detail, never a big flat shape.

FIX 1  SHOT 27 (I6, image ladder) 50.08-52.22
WRONG: the foreground trunk is a grey slab with a window-shaped light patch: reads as a tombstone or a phone box.
DO: a pollard willow trunk: crooked, wider at the base (x 40-560 at the ground, 300 px wide at y 700), bark in
    vertical furrows (8-12 dark strokes LK.ink a 0.5, 3-6 px, wavy), 3 knots, a crown of thin shoots fanning up
    from y 640 out of frame; the moon patch = light ON the bark (soft radial, no hard edge, no cutout). The daughter's
    face (ED i2, knob) sits IN the bark at ~(320,900): bark lines run round it, so the face grows out of the wood.
DONE WHEN: still 51.5: "a willow trunk whose bark has a face" at phone size; no rectangle edges.
DON'T TOUCH: headYaw / knob timings, the riders' pass.

FIX 2  SHOT 29 53.23-54.31
WRONG: the legs float under a fog band, no body.
DO: no fog band clip: the horse's chest + belly run off the TOP of the frame (raise ground so the belly line is at
    y 0-120), legs, knees and hooves in the water at y 1300-1500, foam rings round each planted hoof.
DONE WHEN: still 53.8: a horse's forelegs stepping into water, body cut by the frame top.

FIX 3  SHOT 35 at 62.50 (your OPEN)
DECIDED: keep your solution (king's head between father and Lukas, behind Lukas's layer) so Lukas's face stays
    readable; the whisper passes 70 px from his cheek on the father's side.

FIX 4  kingForm + gaitBlend
DO: use the landed APIs in part 2 regardless of K.HAVE (a local HAVE2.kingForm = true, HAVE2.gaitBlend = true):
    35 banding = `EKP.king({ form })` 1 -> 0 over 62.50-62.95 (replaces the fog-strip fallback); 25 = the gaitBlend
    canter -> gallop (EH.horse({ gait, from, blend, fromPh, d0 })) instead of the K0 switch.
DONE WHEN: 35 strip 62.4-63.0: he bands into fog crown first; 25 strip 46.8-47.8: no leg pop.

FIX 5  SHOT 23 hands
WRONG: the daughters' forearms read as white forks at k 8.
DO: at k 8 draw each hand with 4 long slender fingers curved in the cradle pose (finger width 14-18 px, knuckle
    bends), a sleeve fringe at the wrist; if the lib can't, cut the hands so only forearms + sleeves enter (hands off
    frame top).
DONE WHEN: still 41.5: soft rocking arms, nothing fork-like.

Then: part-2 checks (ERL_PART=2), strips of part 2 incl. the cuts in from 19 and into 36 (tools/svg2d/strips.mjs) into
out/legend-erlking/p2-strips/, a new p2-sheet2.png. Look at each ONCE, fix in one pass, the rest OPEN.
