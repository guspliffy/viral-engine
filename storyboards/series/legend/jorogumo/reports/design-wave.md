## T4 thread (done)
- legend-joro-thread.mjs; proof/shared-thread.mjs limbgate PASS (1 intended FOOT_UP stock kneel yaw 90 override), headcheck 2 HEAD_TILT on stock kneel (intended: stock pose). Sheets thread-modes/seq/ankle.jpg.
- LEARNED: leg log (hip/knee/ankle/heel/toe px) filled by person.fig.solve alone; child shin r 0.27*legW*k sits on the ankle; loops = back arcs, limb, front arcs; loopHead(from, around) = where taut/slack lines end so loops start with no jump; creep into drag = hand over to "tighten" with sag 0. segmentOf(limbs, name) takes limbsOf() output. Stock walk(7) step-turn pop ~4.4 s.
## H2 home (done)
- legend-joro-home.mjs; parity kuchisake same; joroHome("H-DOOR") byte-identical to KH.home. Sheet home-views.jpg. H-UP cord to ceilingFace 4.7 hh.
- Views: H-UP girlFace (540,1880,k331), bulb (540,1423), ceilingFace (540,429) | H-HIGH father (668,852), grandma (412,1089), lampPool (629,859) | H-TABLE father (155,1268), grandma (925,1268), girl (540,1421) | H-FUTONS F (286,1237) K (540,1237) G (794,1237), k ~50 | H-CORNER girl (499,974), father (611,1052), corner (482,947) | H-FATHER wallSit (612,1255) | H-GENKAN sandal (189,1064), gap (887,950).
- LEARNED: KH ids differ per call (pendant sprite cut by id-agnostic regex); low genkan view needs camera h >= 105. quilts "none" = no futon; wedge draws into S.mid; swing leaves the floor pool in place.
## P3 props (done)
- legend-joro-props.mjs; shelf joro-sandal/axe/pole; shared-sandal limbgate 0; axe-hold PASS (2 intended stock strike blow pops); headcheck 2 HEAD_TILT intended (stock kneel/strike). OPEN: kneeling rear-foot sandal behind skirt not judged; no pale-hand proof. Strike grip [0,-10], rot0 0.
- LEARNED: footPoints(person,pose,at,side) mimics drawStock's solve (R.P foot points [x,y,z hh]); stock child has shoes: barefoot needs blusa + llano-like palette (shoe = skin); edge-on soles need wall quads; reachTo two hands: chain states, targets < 0.97*(ua+fa) or the elbow flips; prop clip ids hashed.
## F2 spider parts (done)
- cast/jorogumo-legs.mjs: joroLeg, joroLegFK, joroCeiling, joroShadow, joroProfileBody, joroLegTip, JORO_LEGS. limbgate PASS all four boards (intended NO_ARMS, LEG_POP in timed unfolds); headcheck 0; legcheck 0 KNEE_BACK/LEG_RATIO.
- Rest tip dirs 35/64/92/120 (rear legs crossed the abdomen with DESIGN's). Shadow knees .11/.08 hh.
- SPEC NOTES: shot 28 at k 130 shows only femurs + knee 1: whole spider needs k <= 62; face y >= 700 (y 575 cuts the abdomen top). Cord rule: face centre >= 1.65 hh from cordX else C.shift. Shot 1: body = JL.joroProfileBody(t, {x, y, k}), place with at; lamp ignored on cliff. Shot 17: at [x, y]; under k 60 the leg is tiny.
- LEARNED: a drawn figure becomes a shadow body through one feColorMatrix filter.
## W1 falls (done)
- legend-joro-look.mjs, legend-joro-falls.mjs, bank jorogumo-falls (10 views). Motion PASS but F-ANKLE .12 / F-BANK .04 weak. Layer order back, veil (curtain/foam/spray/mist; the woman goes BEFORE veil), mid, front, light. No F-SINK (use F-RISE). Woman at riseAt k 45 (key scale needs riseAt 2.5 m closer).
- OPEN (builder): F-GAP strands flat; F-LOW / F-FACE rock bare; near water at F-ANKLE plain; F-WIDE patches blobby.
- Views: F-FRAME0 girlHead 145,1529 ankle 515,1706 stump 112,1208 | F-ANKLE ankle 559,1009 k331 | F-FACE girlHead 520,950 k255 | F-EDGE stump 699,1030 | F-LOW ankle 946,1367 | F-GAP gap 540,821 k89 | F-STUMP stump 612,1016 | F-WIDE riseAt 503,1076 | F-RISE father 300,1849 k118, riseAt 670,1150 | F-BANK stump 488,1203.
- LEARNED: Read caches by path (new preview name each time); look() with a screen px gives cameras fast, unproject() solves key-fixed spots; cameras near the shelf end up inside it; never smoothPath a near-clipped polygon.
## H1 spec (done)
- timing.json END 93.45 1x = 86.53 s posted; SLICES.md + SHOT-SPEC-P1..P3 + 10 slice briefs S-p1a..S-p3c + B0 + M1. 19 departures (SHOT-SPEC-P3 154-177). Director accepts D1-D5 defaults (38 = I13 mirrored; thread plants 20-21 and 23-27; 31 thread to NE ceiling corner; H2 views by name; M1 generates missing sounds).
- LEARNED: JP.prop takes k in px per cm; joroRise returns .bulge; no stock "shout" expr; embrace only listed yaws.
## K1 people + embrace (done)
- presets girl-redskirt/girl-palenight/man-woodcutter, tenugui, stock/embrace.mjs; parity pass; joro-people gates pass; embrace limbgate PASS, contactcheck 0, facecheck 834 FACE_CROSS (arms passing the other head in the hug: not triaged).
- OPEN: 10 one-frame elbow pops 60-93 px (headUp, stroke end, walk stand-up); walk dense at k 40. Her hands on his SHOULDERS (not back). New child face `plain`, man hair `short`.
- LEARNED: flatArm lays arms flat in the picture plane; a hand within 0.4 hh of its shoulder on screen flips the elbow; hands need a palm offset 0.46 hh from the wrist target; far/near arm order switches below |sin yaw| .3 (back views need torso repaint); contactcheck pairs feet by log index (mute logs of a second drawing).
## K2 lying moves (done)
- stock/lie.mjs lieSide/futonLie/dragFeetFirst; gates pass (intended triaged); parity same. Sheets lie-moves*.jpg.
- OPEN: prone legs straight (knees bend forward only); wallSit/axe/doze only in side + above34 views; caller picks sink/slide x; no hair/hem lag in the drag; feet plain; quilt end slightly pointed. Girl in proof = stand-in.
- LEARNED: lying = at.rot rolling the figure about the pelvis (rot = h-90 for heading h); legPoles is an offset from the hip, z<0.3 clamped (prone legs straight); layout solves through a quiet wrapper or the gates see internal pops; girl slit/fakeSleep/shout lids need colour keys browC + brow:"none"; a head tilt needs dy compensation or HEAD_TILT.
## B0 board core (done): board.mjs + proof/board-smoke.mjs; DUR 93.45, 39 shots black placeholders. LEARNED: cues.black is an array; `lines` = [[id, at]]; kit cut = shots[].cuts array.
## F1 woman (done)
- cast/jorogumo.mjs (+ proof). woman/faces gates 0; moves limbgate PASS (6 intended sink), armcheck 4 ARM_POP + headcheck 2 NECK_POP in rise/sink only (intended: whole figure travels 3.9 hh in 26 f). Not compared to key-I13. falseGirl returns {pose, draw, pts}. Palms = cupped hands under the axe at obi top.
- NOTE: a prop in HER hand is drawn from drawJoro().hands.<side> (grip, ang); holdProp does not know her foreshortened arms.
- LEARNED: the stock solver lays arms flat at full length; near-body hands need redrawn bones + corrected log entries.
## M1 mix r1 (done)
- jorogumo-mix.mjs; new sounds assets/sfx/ai/jg-{twang,falls,wire,stump,tatami,scream,hyoshigi,taiko,gravel}; mix-r1.wav 93.45 s, min RMS -34.3 dBFS, 16 TWANGs, -15.9 LUFS (target -14: check at final), -1.9 dBTP.
- OPEN: L01 end 2.93 -> L02 at 3.05 (gap .12 < .15): move L02 +0.03 at the final mix. Jonny must listen to the twang + scream (unheard, picked by onset/ring). loudnorm ends .05 s short (post-pad).
- LEARNED: soundgen sa3 build ~12 min; foreground wait limit 120 s.
## X7 axe + thread fix (14, 15 DONE)
- SLICE NOTES: thread() callers MUST pass o.hh (px per head of the figure; ankleOf().k is the hh to pass) else glint 9 px and no ticks; F-FRAME0 thread 5 px needs k 5. One glint 0.3 hh from pts[0] every 1.2 s, first at 0.15 s. Axe handle tip -71 cm; grips unchanged.
## X3 woman fix (6, 9 DONE; 10 axe+hand DONE, sandal OPEN)
- black eyes fill 0.21 x 0.12 hh (eye centres 0.36 apart), level, glint .02. Hair 1.05/1.4/2.4, shoulders 1.6, obi 1.0. Pale hand k 150 over 20 f close, joroHand now 48 f.
- SLICE NOTES: draw the girl with fg.pose() (it shuts her own eyes); axe on palms: JP.prop("axe", D.palms.mid[0], D.palms.mid[1], D.palms.kcm, {state:"palms", dir:1, rot:D.palms.rot, yaw:D.palms.yaw}) after D.svg; sandal on strap uses D.strap.kcm. Palms proven at yaw 0 / +-35 only.
- OPEN (leftover, owner legend-joro-props.mjs): sandal on the strap reads mostly cream at 0.8 hh (red must be >= half the area): goes to the board fix pass as a lib item.
## X2 spider fix (2, 7, 13 DONE)
- shadow: crafted profile body, legs .30/.20/.12, 652 px at k 38 x 2.2; leg span +-320 px exceeds the 560 px cliff: pass `within`. Ceiling k 100 face y 740, tips x 49-1031, legs 0.77 x DESIGN length (default `leg` .77). Leg tip k 120 arch 335 px, rings + wake inside T.svg.
- SLICE NOTES: HEADY 1.2 -> 0.8 (faceAt offset 0.8 k: specs using o.x/o.y shift the face 0.4 hh); keep the lamp cord >= 1.65 hh from her x at k 100 (else shift 165 px + cropped tips); joroProfileBody returns a path (d) (drawn:true = old); joroLegTip: keep calling until waterDone (~57 f).
## X6 home fix (8 DONE)
- planks, own lamp shade 220x110 at H-UP, `lived` option (per-view dressing list: --table), H-UP `dress` default on. Anchors unchanged. OPEN: H-FATHER only partial dressing (frame ~120 cm wide).
- SLICE NOTES: act 3 builders pass { lamp: 1, boards: 1, lived: 1 } to joroHome in EVERY view (else lamp/ceiling differ between shots).
- LEARNED: screen right is +x facing -y, -y facing -x; KH draws its pendant only at depth >= 25; shade() minLv floor keeps dark states readable.
## X4 lie fix (3, 12 DONE)
- lieSide on the rock (gaps 0-.05 hh, torso 4.6 deg), wake head+shoulders 25 deg; quilt rounded rect 2 hh, girl quilt "girl" #b8323a cream dots; axe haft on the knee mound; drag chest-on-mat. Hanging top leg bends 40 deg at rest only with x = edge - 1.3 k. OPEN: drag arms near straight; hair/hem lag crude.
- LEARNED: scratchpad shared by sibling agents (use a private subdir); flatArm: elbow may not rise over the shoulder while the wrist is lower; free feet lift the ball (ankle +.17 hh): foot.flat true removes it; rolling a yawed figure turns depth into screen vertical.
## X1 falls fix (1, 11 DONE; F-FACE/F-LOW plane + black-teal pool still plain-ish at k 250+: OPEN)
- ANCHORS: F-RISE riseAt 734,1788 k102; fatherBank 300,1848 k118; poleTip 473,1539 | F-BANK riseAt 679,1900 k170; fatherBank 439,1400 k103; poleTip 956,1587 | F-FRAME0 (cx 560) gap 694,772; cliffShadow centre 313,636 area 569x659; girlHead 165,1529 k96; ankle 535,1706. riseAt plan (-43,-425,0).
- SVG 0.6-1.2 MB a frame (~50 ms build). F-GAP hollow dark under violet. Dawn mist bands read as wedges.
- LEARNED: scatter() screen-px sampling unprojected onto a plan plane gives equal detail density at any k; scr() drops points behind the lens (bbox fallback to full frame); measure water motion inside poolMask; unproject() rounds to whole cm; F-FRAME0 s ~0.733 px/cm.
