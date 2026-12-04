# Sol part 3 (gpt-6.2-sol xhigh on Jonny's PC, 4 Dec ~03:50 Berlin; pack tmp-sol-changeling-parts d9f2dce; VERDICT: FIX 17)
Draft 1 = out/legend-changeling/d1/cg-d1.mp4. Times 1x. Strips out/sol-pack/p3/. Sol's words, then the director's DO.
Owner: cg-p3.mjs. Libs: people lib = part-2 builder's (yours only ADDITIVE: new exported function / optional param, default =
old behaviour); creature lib = part-1 builder's (same: additive only). Never move shot starts outside 76.32-109.84 s, never
move voice starts (cg-mix.mjs AT), never change DUR. Care: the hot iron never touches anything living; no gore.

1. MINOR 78.74-78.82 shot 25: frown snaps to a full smirk in one frame. DO: shot 25 OPENS on a grin (part-2 item 19 ends 24b on a
   grin), the grin slowly widens into the knowing smirk over 0.6 s; no 1-frame change.
2. VISIBLE 82.15-82.57 shot 26: changeling snaps from sitting to a rigid sideways pose and slides out of the cradle. DO: crouch
   (0.2 s anticipation: it sinks, hands on the rim), then a LEAP arc out at her (body stretched, limbs trailing), eased; no slide.
3. VISIBLE 82.57-83.38 26->27: empty cradle holds, then she is already down at the hearth: her fall is skipped. DO: shot 26 ends
   on the leap toward camera/her (the cradle not left empty on screen for more than 0.15 s); 27 opens with her still falling back
   the last 0.4 s (fall eased into the hearth, hands out behind her).
4. VISIBLE 83.30-89.01 27->28b: changeling locked in one crawl pose, then pops upright with hands at its face in one frame. DO:
   crawl cycle (limbs alternate, body rolls) while it advances in 27; in 28a it stops mid-crawl, then over 0.5 s cowers back
   (sits back on its haunches, hands come up to shield the face).
5. BLOCKING 84.13-88.93 27/28a: apron flat on her lap; she takes the red-hot scissors by the hinge with a bare hand. DO: per the
   line L23 ("She wrapped her apron round her hand"): show her bunching the apron corner and wrapping it round her right hand
   (0.6 s, before ~85.6 s), then that wrapped hand (apron cloth visible round the fist, no bare fingers on the iron) pulls the
   scissors out; keep it wrapped in every later shot where she holds them (28, 29, 30).
6. VISIBLE 91.10-92.07 29a: snaps from sitting to a wide split stance and locks; lifts the scissors without a forward thrust.
   (hand-off OPEN: pop at u~0.17, seated_hob -> lunge.) DO: rise in-between (0.25 s), then a forward LUNGE: front knee bends, body
   travels ~80 px toward it, the arm thrusts the scissors forward (not up), never touching it; it recoils from the iron.
7. VISIBLE 91.60-92.07 29a: its face features blink off, a flat blank face, a detached strip of smoke. DO: the face does not blank:
   features stay while the whole body dissolves into smoke from the edges in (0.5 s), smoke continuous from the body (not a
   separate strip), shriek mouth open until gone.
8. VISIBLE 92.07-93.77 29b->30: glowing eyes already at the chimney exit on the cut; the bonnet pokes up at the bottom of the flue
   before reappearing on the floor. DO: 29b starts with the smoke + eyes LOW in the flue and rising (eyes travel up over the shot,
   exit at the end); no bonnet in the flue (the bonnet stays behind: it drops to the floor at the end of 29a as it turns to smoke,
   and is on the floor in 30, same spot).
9. MINOR 93.77-96.24 shot 30: cradle upright, no rocking; scissors held rigid. DO: cradle still rocking a little (2 deg, slowing
   to 0); her hand + the scissors tremble (1-2 px fast shake). Hand-off OPEN: bonnet spot in 30 (430,1770) is a builder guess ->
   same place it fell in 29a.
10. BLOCKING 96.24-97.91 shot 31: hangs mid-stride, feet cycle with little travel, jumps left into a front-facing stand. DO: real
   walk to the door (plantFeet, feet carry the body, stopAt at the door), then a turn in-between (3/4) to face the door; no jump.
11. VISIBLE 96.99-97.82 shot 31: pointed sleeves jut through the shawl; hands jump across shoulders/neck. DO: arms stay under
   the shawl edge (round sleeve caps), hands eased, never cross the neck; armcheck/handcheck clean.
12. MINOR 97.91-99.90 shot 31: head floats above the collar, a strip of door at the neck. DO: close the neck gap (head overlaps
   the collar >= 6 px) — if this is the people lib's standing pose, report it to the director as a people-lib bug (the part-2
   builder fixes the same gap in the changeling); you may fix it locally in cg-p3 by an offset.
13. VISIBLE 99.07-99.92 31->32: her fist fixed at the jamb while the lower door panel swings by itself; the cut shows the doorway
   already open. DO: her hand pulls the half-door open (hand on the edge, moving WITH the panel, gripTarget), panel swings 0.5 s;
   32's first frame matches the open angle.
14. VISIBLE 99.91-100.25 shot 32: the baby's hooked sleeve sticks up from its fist, then the arm snaps into place and the hand
   jumps toward her. DO: 32's first frame already has the arm joined at the shoulder, reaching up; then it reaches a little further
   (eased) and her hand meets it (contact).
15. VISIBLE 102.85-104.35 shot 33: both hands fixed, a sleeve across her eyes; the thread changes shape; the two ties and release
   never read. DO: framing on hands + scissors + thread (her eyes not covered by a sleeve), two clear tie loops (hands cross,
   pull 2x, eased), then her hands let go and the scissors swing gently.
16. VISIBLE 104.35-107.25 shot 34: fingers never move: no tapping. DO: 2-3 fingers tap the blanket in a rhythm (lift 4-6 px, land,
   every ~0.35 s, uneven), synced roughly to the hum.
17. VISIBLE 107.25-109.83 shot 35: the close-up clips the scissors at the top, only blade tips visible, the slow turn hidden. DO:
   reframe so the whole open scissors are in frame above the face (scissors top >= 80 px below the frame top), the slow turn
   visible (rotation about the thread, 0 -> 30 deg over the shot); the face stays big.

## Precheck items for part 3 (out/legend-changeling/d1/PRECHECK.md)
P1. FAIL FACE_EDGE 78.50-80.30 shot 25 (f1 24 % out) and 95.60-96.60 shot 30 (f0 29 % out): faces fully in frame.
P2. LOOK FIRST 3 (99.40 shot 31), 4 (91.17 29a), 6 (89.00 28b), 7/9/10 (shot 27), 8 (99.23 shot 31): covered by items 4, 6, 10, 13
   — look at each burst (out/legend-changeling/d1/look-first/) after the fix.
P3. Every part-3 line in PRECHECK.md (arm/hand/head/contact/cut WARNs in shots 25-35): fix or mark "intended: <why>".
