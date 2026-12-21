# Part 1 fix list (director, 4 Dec ~02:30 Berlin, from out/legend-changeling/p1-stills.png + B1 report)
Owner: cg-p1.mjs builder (board) unless marked LIB. Type exactly; no creative choices.
1. Captions over faces (framecheck CAPTION_FACE 3b, 4, 6, 8, 10a, 10b): in those shots set the caption top to y 170 (upper third, above the head). Shots 1a/1b stay LOW (spec).
2. Shot 2: swap the M4 fallback for the real `CC.fairyReach({from,to,k,ext,curl,t})` with the spec's from/to (fingertip positions); the grey fingers must be visible reaching to the scissors and jerking back.
3. Shot 9: the shadow hands lifting one bundle out and lowering another in must read on the wall/cradle (now the frame is a dark empty cradle): use the spec's shadow values; if the spec gives none, BLOCKED.
4. Shot 11a: the eggshell row on the hob must NOT show (shells first appear at 59 s): opts.shells false; mother at the scale the spec gives (she overflows the page now: check u vs at.cradle.k per FABLE 20).
5. Shot 10b: mother's near arm is a stub; use the pose/arm targets the spec gives (lean_cradle with head.down 1 per the people header).
6. LIB (people, after the I9/I10 rework lands): the mother's neck reads as a long stick in every pose (s4, s6, s8, s10a, s10b): neck max ~0.3 head height, head sits on the shoulders/shawl as in Sol ref 4.
7. iron-distance check not registered (B1 OPEN): register it as the API says.
