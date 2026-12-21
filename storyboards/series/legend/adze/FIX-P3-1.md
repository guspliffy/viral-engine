# FIX-P3-1 (director, 4 Dec ~03:40 Berlin): part 3 draft fix round

Judged: out/legend-adze/p3/strips/sheet.jpg (draft p3, 25.9 s). Spec: SHOT-SPEC-P3.md. Builder owns board-p3.mjs only.

1. Shots 25-29: the two children fill 60 % of the frame in the foreground and HIDE the action (the smash, I6 drinking,
   the fire running in, I7 the burst is a small black blob behind them). DO: the children go to one side (frame-left
   third, u so the boy's height is <= 40 % of frame height, sitting against the wall), the Adze + the spilled oil in the
   centre/right, fully visible, nothing in front of its head, mouth or chest. 25: show the SMASH itself: his arm brings
   the lamp down on the floor in front of its mouth (smash_wind -> smash, lamp shards + oil splash + the wick still lit,
   0.4 s), the lamp in his hand first. 26 I6: the Adze crouched over the oil, head down, mouth in the oil, greedy (head
   bobs 2x, the oil pool shrinks). 27: the flame runs along the oil INTO its mouth, its chest lights orange from inside.
   28 I7: the body really breaks apart into the thousand sparks (AC burn pose 0 -> 1 + AC.sparks), the sparks swirl UP to
   the thatch and fill the upper half of the frame, bright (#FFC070 / #FF9827 / #E6943A), then die; the burst is the
   brightest frame of the video. 29: smoke, last sparks fall like snow, ONE green spark lands in the ash and stays lit.
   DONE WHEN: at 360x640, 26 reads "monster drinking oil", 28 reads "monster bursting into sparks", children visible
   but not covering it.
2. Shot 30b (I8, touching): the boy's own hand is on his face. DO: the SISTER's hand (her R, flat, small) on his cheek,
   thumb at his jaw, her eyes half open; the boy's hands hold her (L arm behind her shoulders, R on her knees); the
   mother kneels behind/right with her arms round both, not covering the children's faces. Use the people-sheets sit
   pair + wrap cells (people-sheets.mjs, cells 12-15) as the staging. Hand on face 150 px+.
3. Shot 32: her hand must be on the door edge (L hand, basket on the R hip): place the hand at the door leaf's edge x,
   shoulder height, as the door swings open 0 -> 60 deg.
4. Shot 33 (I9): more lights and all facing the door; use the swarm args from NOTES.md BOARD CALL NOTES (wallY 906,
   canopyY 560, avoid = the mother's rect, no `near:`); the sky band holds >= 60 lights; push in 1.00 -> 1.08.
5. Shot 34: the red pulse must be visible, not one frame then black: every glow (the fireflies in the frame edges + the
   green light on her face) turns red #F04E40 over 0.3 s on "in", holds 0.6 s, then cut to black. The bowl/basket in
   the lower frame must not cover her chin.
6. Lamp PROP_POP at the smash (contactcheck): the lamp is in his hand until the hit frame, then shards: no pop.
7. Sound rows for 25-34 (SHOT-SPEC-P3 SOUND lines): write them as a list in your report for the mixer.

DONE WHEN: ADZE_PART=3 re-rendered, strips re-made, each item PASS/OPEN one line with the strip path; armcheck CROSS
in 30b 0.
