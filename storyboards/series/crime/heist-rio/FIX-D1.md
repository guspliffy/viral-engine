# FIX-D1: director's read of the stills sheets (out/heist-rio/stills-a/sheet-a.png, stills-b/sheet-b.png), before Jonny sees draft 1

Format: FIX n (shot, time) WRONG / DO / DONE WHEN / DON'T TOUCH. Libs are not yours: a lib gap = BLOCKED in the report.

## Builder A (tools/svg2d/scenes/heist-rio-a.mjs, board heist-rio.mjs)
1. (3, 3.9-6.5, the HOOK) WRONG: a grey empty top half, police cars thrown at random angles, no snipers: "300 police surrounded them" does not read. DO: camera lower and closer (street level, ~8 m from the glass front, looking past 3-4 cars parked in a curve nose-to-the-bank with bars flashing), sky band <= 20 % of frame; then a tilt up to the rooftop opposite where 2 snipers drop flat in frame (move them into the camera's view; the drop times stay). DONE WHEN: a still at 4.5 s shows >= 3 cars clearly as police cars + the bank front, and at 6.0 s >= 2 snipers >= 120 px each. DON'T TOUCH: shot 1-2 timing.
2. (8, ~19.7-22.3) WRONG: the glass shows only blur blobs, no car arrives. DO: cars visible through the glass at readable size (>= 250 px wide each) arriving one, then three (S street/hall `arrive`). DONE WHEN: 3 stills show 1, 2-3, 4+ cars.
3. (12B, ~33.4) WRONG: the negotiator holds both hands behind his head (reads as surrender). DO: right hand holds the handset at his ear, left hand flat on the car roof or on his hip. DONE WHEN: no hand above the head.
4. (14, ~39.0) WRONG: a giant pink arm crosses the frame diagonally with the crowbar. DO: the crowbar arm enters from the lower right edge at hand size <= 220 px, gloved (the Planner's glove colour), only forearm + hand visible. DONE WHEN: no limb wider than 180 px in frame.
5. (19B, 50.97-52.05, BLOCKED) DO: hold the start camera position (the one that works) and do a slow push of f3 +6 % instead of the path move. DONE WHEN: the shot draws the door + bags pulled in at every 0.1 s, no grey rect.
6. (21, ~54.8) WRONG: a purple blob fills the lower half (a hostage too close), the read is unclear. DO: camera at the spec height but pulled back so the Wig's shoes walking away are the subject (>= 300 px), hostages at floor level small in the foreground (<= 30 % of frame). DONE WHEN: shoes + vault door read on the still.
7. (23A, ~59.0) WRONG: a big brown diagonal wedge (parapet) covers the frame. DO: parapet only along the bottom 15 % edge, the sniper's rifle + head visible over it, the bank in the background.
8. (15, Teller mostly off the bottom) DO: Teller's head >= 300 px, in frame, eyes at y 780-1000.

## Builder B (tools/svg2d/scenes/heist-rio-b.mjs only)
9. (27, ~73.4) WRONG: a huge bare arm crosses diagonally over the officer. DO: the arm holding the toy gun enters from the bottom edge, <= 200 px wide, ends at the hand, the officer's face stays clear.
10. (32B, ~85.9) WRONG: the bomb officer is tiny inside the cupboard. DO: camera from inside the hole looking up at him: suit + visor >= 450 px tall, the box in his hands in the foreground (>= 300 px) when he lifts it.
11. (35, 92.6-95.2) WRONG: the Wig's head floats huge in the top-left, the boat reads as a flat panel. DO: the 3 robbers seated in a row along the boat (Talker front, Wig middle, Planner at the motor), heads at boat-tube height + 0.6 m, all fully in frame; the grate light bars slide over all three heads. DONE WHEN: 3 faces >= 120 px each, no head cut by the frame edge.
12. (39, ~108.4) WRONG: a white glare blob covers the officer's legs; his chest has a bright light-blue box. DO: remove the glare (or move it behind him), no bright patch on the chest (badge <= 40 px). DONE WHEN: the dollar bundles on the pavement read clearly (>= 6 bundles >= 60 px).
13. (33, ~87.8) WRONG: the Planner's crawl reads as a man behind a table. DO: camera from above + behind as the spec says, the slope visible, his head lifted, the bag on his chest. If the lib crawl cannot do it, BLOCKED.

Both: after fixes, armcheck + headcheck 0 FAIL; stills of every fixed shot at the listed times into out/heist-rio/fix1-a/ or fix1-b/ + a contact sheet. Max 2 self-fix rounds. Report <= 20 lines.
