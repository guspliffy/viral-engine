# Design check: The Red Envelope (fresh creative-director, 22 Dec 2026)
Watched as contact sheets with the sound off, then doubtful frames large and six moves at 12 fps. Times = 1x board seconds, px at 1080x1920. D1-D8 in FIX.md are not repeated (item 7 sharpens D1).
Files: LANE = legend-re-scene-lane.mjs, HUG = legend-re-scene-hug.mjs, FIRE = legend-re-scene-fire.mjs, CLOSE = folklore/cast/re-closeups.mjs.

1. **BLOCKING, shot 8 (19.7-22.4):** the whole gold ring sits on the outside of his fist, 104 px wide, with the mother looking at it from 300 px away: he looks like he shows it to her, and the reveal of shot 10B (29.5) is spent.
   FIX: LANE `S[8]`: `ringR: 0`; show only a gold sliver between two fingers (about 30 x 12 px) with one glint for 0.7 s on "ring"; turn the mother's eyes to his face for that moment, never to the fist.
2. **BLOCKING, shot 21 (55.1-57.1):** Lin's hand is healthy skin again with one paper finger, although in 18-19 the hand and arm were white paper and the sleeve red, and in 22 they are paper again.
   FIX: CLOSE `pull()`: draw the hand with the full paper state of `creep` p 1 (folded white hand) and `redSleeve` instead of `blueSleeve`; the tear stays white fibre with a dark gap of about 14 px, so it still reads on white.
3. **BLOCKING, shot 28 A/B (73.3-75.5):** in A her hand has turned to skin with a blue sleeve by 73.8, before the ring lands; in B (74.6) hand, sleeve and half her face are paper and red once more, so she is healed twice.
   FIX: CLOSE `ringSlides()`: hand paper and sleeve red until the cut; the colour comes back only in B (FIRE `ST[28]`, p .5 -> 0 as it is).
4. **BLOCKING, shot 29 (76.1-76.7):** Jun's head turns through a broken angle: a skin-coloured slot with a piece of eye and mouth opens in his back hair. For the whole shot the table lamp's glow also lies over Lin in front, so she looks brown-haired and see-through.
   FIX: FIRE `ST[29]`: start `yaw` at 235 instead of 140 (or be at 268 from frame 0) and check 12 fps for any face part inside the hair; in `FR.exit` draw the foreground Lin after `R.light`, with only a warm rim.
5. **BLOCKING, shots 30-32 (80.6-83.9):** the throw is not understood: the lamp arm is already forward at 80.8, 2.3 s later the lamp comes in from the left edge and crosses in FRONT of Lin, who already stands pressed behind Jun.
   FIX: FIRE `ST[30]`: end on the wind-up (arm back, no forward swing). `ST[32]`: Lin's head x at -150 (out of picture) until the lamp lands (+0.34), then she runs in to x 185 over +0.35-0.95; the lamp keeps its path.
6. **BLOCKING, shot 22 (57.2-59.9):** two sleeves hang straight down from the top edge like washing on a line; nobody sees whose arms they are, and Lin's sleeve is blue again (fully red in 18, 19, 23).
   FIX: CLOSE `burnBoth()`: slant the arms about 35 degrees, Mei's in from the left edge, Lin's from the right edge, hands on the table; Lin's sleeve red to the top, with her blue bodice and braid tip in the right 140 px. If time allows, cut to Lin's face (FACE, k 560, `fright`) for the last 0.7 s on "me too".
7. **BLOCKING, shot 35 (91.3-96.2), sharpens D1:** the order is broken: the ember on the cuff is the brightest thing in the first frame, so fire comes before hand and smile. "Jun?" lies across Lin's face at 92.4-92.8, and at the end she looks past his head at the ceiling, so she never sees what he is.
   FIX: FIRE `ST[35]`: `dx: lerp(170, 0, cam)` puts the cuff outside the right edge at the start, ember dim until +1.8; hold the caption back until the camera is wide (about +1.6) or set it at y 200; from "Say something" pupils on his cheek (`look` about [1, 0.25]), head back 0.12 hh, mouth a little open.
8. **VISIBLE, shot 7 (17.5-19.6):** Mei's sleeve reads as a red box or a second red envelope with a hand coming out (hard trapezoid, x 640-1080, y 1270-1680, dark opening on top), and four hands crowd one spot.
   FIX: LANE `S[7].arm`: bring the arm in from higher (`from` about [1240, 1300]) so the sleeve hangs DOWN from the wrist as in shot 1, dark opening under 40 px; mother's far hand to her heart, so the white glove lies alone on his sleeve.
9. **VISIBLE, shots 5B + 6A (10.1-14.9):** Mei is washed out: brown hair, orange dress, pale lines; beside shots 1 and 6B (black hair, deep red) she looks like another doll, exactly when we should recognise her.
   FIX: LANE `FR.shrine`: draw `m.svg` after `L.light + dim()` with a warm rim only; hair stays as dark as in 6B, dress as red as in shot 1.
10. **VISIBLE, shot 6B (14.9-17.4):** her head floats over the bowl: under the chin a bare neck stub, no shoulders, and the altar edge shows where her chest should be.
    FIX: LANE `FR.bowl`: use the bust (`MEI.bride("stand", { left/right: { pose: "none" } })`, same x 600, y 705, k 420) behind the bowl, lace cape and red dress down into the flames.
11. **VISIBLE, shot 24 (62.9-65.2):** the offered glove is the point, but it sticks out from behind the cape at the left edge, about 180 px wide, with no arm, and the veil folds over the sleeve.
    FIX: HUG `S[24]`: hand to about [330, 1230], glove 1.4 times as big, sleeve drawn in front of veil and cape so that shoulder, sleeve and glove make one line toward us.
12. **VISIBLE, shot 33A (85.9-86.6):** the last piece of the smile turns grey-olive at 86.5 and looks like a shell or an eye.
    FIX: FIRE `ST[33]`: end `burn` at about 0.94 with red lips on white paper, hold that 6 frames, then replace it with ash in 2 frames; no fading or tinting.
13. **VISIBLE, shot 32B (84.1-85.2):** the floor fire is a row of equal drops like candles along the bottom edge, and it burns in front of Jun's legs without touching him.
    FIX: FIRE `ST[32]` `fl`: no flame left of x 620 after the cut, group the rest in 2-3 clumps with different heights (90-330 px) and a shared base under Mei.
14. **VISIBLE, shot 3 (6.0-7.5):** neck and collar stick out left of his jaw (about x 490-600, y 1100-1320) and look like another hand on his cheek, right beside the lock.
    FIX: LANE `FR.street` for shot 3: move the neck 60 px to the right under the turned head, or cover the strip with Mei's sleeve and his shirt.
15. **VISIBLE, shot 11 (30.7-33.3):** the blue and white jar on the shelf stands exactly on Jun's head like a hat, in the first picture of the home.
    FIX: legend-re-home.mjs, view GAP: move that shelf 140 px to the left or leave the jar out.

**Keep as it is:** frame 0; the ring drop and the three pairs of eyes (2); the paper corner under the door (11); the unfolding behind the hug (16); "His wife" (20); half a face (23, 25); the crumpled face with the tear (27); his still back (34). Mei is creepy and touching. Hands are simple all through.

DESIGN: FIX 15
