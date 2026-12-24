# Design check after fix batch F2 (23 Dec 2026). Scene builders: read this, then start from `proof/combo.mjs`
Pictures: sheets/F2-before-after-1..3.jpg. Every state is one function `STATES.X(t, o)`; its options stand in the line above it.
**Draw order, lane:** L.back, chalk, dead.back, L.mid, person, CU.frontFeet (FRONT only), dead.front, the near arm, L.front, light, L.light. **Kitchen:** R.back, people, R.table, things, R.front, R.light. **Bedroom:** R.back, the lying one or the dead, R.front, people, R.fore, R.light. Then `close()`.

| state (shot) | mood | numbers that work | trap |
|---|---|---|---|
| FRONT1 (1) | night | boy [500,860,285], feetY 1850, tilt .34; cross h 620, lean 14, fist [470,1512]; push 0..1 = cross x 1.16 | `carryCross` with hide R, then CU.armUs from `at.boy.shoulderR` and CU.frontFeet. The foot lands at .35 s |
| FRONT28 (28) | night | girl [505,930,262], feetY28 1790, skirt hem y 1712 | the hem number is for this feetY only |
| FRONT29 (29) | night | swap cross [560,1180] h 760 | age and ageTo change on the bell, never in a swap |
| OLD30A / B (30) | night, snow | grip [548,1320] / CU.oldHands | warmHands at most a .8 |
| EAR (2) | night | bone tip [486,1372] from [985,1452], cuff about [400,1700] | drop: PR.waxHang (u 0-.35 bead, .35-1 falls to `arm.at.wax`), then `land`. Never pass `drip` to the dead: that is the outlined tear |
| SIDE (3) | night | plan | - |
| SNIFF (4) | night | circle c [940,1795] rx 555 ry 122, cloth bottom 1665; run at .3 | the line is an arc on the ground LEFT of her; dropAt [390,1790] |
| EVE5, EVE6 (5, 6) | evening, to night .4 | grips [560,1215] man, [585,1255] boy | the cross changes hands in one frame: open(man) .55-.6 and close(boy) .6 on the same frame |
| WALKB (9) | night | grip = plan cross + [-60,+60] | feet are below the frame |
| SHOULDER (19) | night | girl hand "L", hand [556,1270] | from behind the arm at our left is her LEFT; the right one is hidden by her body |
| GRAB20 / 21A (20, 21) | night | girl [440,690,196,72], cross [792,880] h 380, boy [955,905,205], her hand k 236, foot plan [330,1560,600] | her base body is clipped at the waist; CU.lungeSkirt + CU.grabFoot are the lower half. Keep both arms hidden |
| HEEL (21B-D) | night to dawn | gaps 230, 110, 50 | gap = toes to the EDGE of the chalk; never add an x shift to the foot |
| DAWN (22) | dawn | plan | mud .15, more reads as shoes |
| HUGB (23) | dawn | s = seconds of the move | the pair slides back 330 px in the fall (.56-1.15 s) so both faces stay in; keep it |
| TABLE7A, 24A | morning, gold | plan | - |
| SOUPB (8) | morning | body = person with `head: false`, moves half as far as the face | the same way for SOUPI (25) |
| BED (11) | candle | earth [430,1380], girl `bare: true`, hide L, CU.chalkFist from her shoulder | without `bare` the move brings its own white bed; without hide L she has three arms |
| PULL, WINDOW (12, 13) | candle | plan | - |
| POUR (14) | candle, night .6 | chalk a0 30, dir -1 | only so the end of the line lies under her hand |
| GLASSAIR (15) | candle, night .6 | circle c [930,1790] rx 440 ry 112 | the brother is behind the cloth: not drawn |
| DOOR, ARM (27, 26) | candle / gold to drained | plan | - |

**For all**
- A hand that holds the cross is drawn by `crossIn` in the moves (thumb behind the wood, lobes in front). Pass the cross as `cross: wood()`; never lay a second hand over it.
- Use `DD.x` from combo (the dead, slimmed), not shroud.mjs directly.
- Ash skin comes from SC.skinOf only.

**Checks:** basecheck `sc fly hug`, `sc reach over`, `sc from behind`: ok. headcheck: no neck finding on a living person outside the fast hug; the NECK_GAP lines are the dead (one cloth, no necks). limbgate on 18 states, 1 s each: FAIL, 43 lines, none triaged. 24 are the hug (played 1.4 x too fast in the test), 9 more ARM_RATIO of foreshortened arms, 3 HAND_IN_FACE against the dead, 1 short arm (old brother), 6 legs and feet. Triage them on the real board.

**Still open**
- Over 700 KB with the dead as they are now: OLD30A 764, SHOULDER 717, POUR 701.
- GLASSAIR: the story lets her look past the dead at her brother (41.9); this framing has no room for him, the scene needs its own cut.
- EVE5 / 6: the brother's sack hand sits close to his cheek.
