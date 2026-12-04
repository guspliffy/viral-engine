# Fix round items per slice (thread 6; Sol r1 4 Dec + BOARD-OPEN-B5). Max 5 per builder, in this order.
B = BLOCKING, V = VISIBLE, M = MINOR (Sol's phone-size weight). Times are 1x seconds. Captions are DONE by the
director (malloy.mjs + lines.json, 0bc2942): do not touch caption text; only move `cap.y` if it covers a face.

## p1a-1 (S01-S03)
1. B S03 3.5-5.6: both foreground conspirators sliced off at the head inside the frame (oversized torsos, no footing). Reframe: heads in frame, Red + Undertaker faces readable, less ceiling, Tony + can bigger.
2. V S03: Mike hangs against the bar front, boots dangling beside the nearest stool -> seat him on the stool.
3. V S01-S02 0.6-3.4: green haze + puddle under Mike's open mouth, well left of the glass receiving the pour -> put the spill at the glass.
4. V S02 1.9-2.2 + 3.1-3.4: caption crosses the background men's faces and Mike's eyes -> move cap.y clear.
5. M: green stream stub near the can until 2.9 s.

## p1a-2 (S04-S07); also remove the debug exports + P1A2_BARE switch
1. B S06 11.9-13.0: hand on a sleeve that telescopes into a rigid column half the frame high, no elbow/shoulder -> a real kit arm (shoulder in or near frame) or a shorter crop.
2. B S07 13.0-14.5: Mike stands in midair beside the stool (straight legs, boots above floor, hips off the seat) -> seated on the stool, set's other stool hidden.
3. V S07 14.0-14.5: lifting arm cuts across coat + throat, glass beside the far shoulder with no grip -> glass in the near mitten at the mouth.
4. V S05 8.6-11.8: green tabletop + cropped patron float beside Mike's hat; red object rolls across the unsupported surface -> remove or ground them.
5. V S04 6.0-6.1 + S04/S05 cut: cup arm snaps head->waist; S04 ends cup low, S05 opens cup-at-mouth then lowers again -> one smooth arm move, S05 starts where S04 ends.

## p1a-3 (S08-S10)
1. B S09 16.6-17.9: Tony oversized for the room; counter and stools cut across his face and torso -> scale/camera so he stands behind the counter, face clear.
2. V S10 17.9-19.8: Mike tiny, partly behind the group (and Undertaker's hat), then a sliver at the far left -> Mike readable on the end stool; Tony fully in frame (spec x 200).
3. V S10 18.7-19.8: hard vertical seam on the right edge widens during the camera move -> cover the set edge (extend the plate or clamp the move).
4. V S10 18.0-19.8: green-capped man's leg kinks sideways, boot hangs behind him -> straight leg, foot on the floor/rung.
5. V S08 15.1-15.4: coins pop onto the counter with no hand releasing them -> a hand drops them, or they are there from the start.

## p1b-1 (S11-S14)
1. V S11-S13: Mike nearly invisible (end stool projects screen-left) -> screen overlay Mike at 820,660 (director call), readable.
2. V S14 26.5-27.3: Mike's hat + head bob above the bar corner with no neck or torso; Undertaker's top hat covers Mike (~600,900) -> body shows, hat clear of Mike.
3. V S11 20.4-22.1 + S13 24.4-25.0: policy hangs past the table edge over the chairs; bottle drops over it with no surface -> both rest on the tabletop.
4. V S12: figures clipped at y 1215; riffle arm stick-like.
5. M S13: Red's sleeve a long pole -> kit arm with elbow.

## p1b-2 (S15-S18)
1. B S18 34.1-36.5: Mike skates across the bar in 0.5 s, exits left, stool empty for the rest -> Mike enters from screen right (A7 mirrored), sits on the stool, cup in hand, stays.
2. V S15 28.6-28.8: glass appears in Mike's hand while a duplicate is on the incoming sleeve, then sleeve + duplicate fade -> one glass, handed over.
3. V S17: Tony's bottle + pour stream (sheet never checked) -> check and fix in the strip.
4. M S17 32.0-33.7: stovepipe middle ripples/changes width -> rigid pipe.
5. M S15: case drawing (scale-strip hack) -> clean if one edit.

## p1b-3 (S19a-S21)
1. B S21 42.6-43.2: Mike overlaps the two men's legs in a rigid horizontal pose, then the men ghost out as the door darkens; no release onto the snow -> men carry him (mittens on him), he drops, men stay solid.
2. V S20 40.8-42.5: the three men around Red are floating heads on flat ovals (no limbs, no floor); Red's magnifying-glass arm comes out of his chest centre over Mike's face -> kit bodies with feet; arm from the shoulder.
3. V S20 40.8-41.2: Mike slides + rotates as one rigid piece -> a slump (head, then shoulders, then down).
4. V S19a-c (37.0-37.4, 38.5-38.9, 40.2-40.6): cup + hand vanish behind the beard each sip -> cup drawn over the face at the mouth; plus Tony's pour overlay (bottle, forearm, stream) missing in 19a/b.
5. M S20->S21 42.55: hat beside Mike on the floor, then back on his head -> hat stays on (or stays off) across the cut.

## p2a-1 (S22-S24)
1. V S23 45.7-47.0: pouring sleeve ends in midair inside the frame (floating arm) -> arm from off-frame edge or from a body.
2. V S23 47.0-47.5: Mike's hand floats clear of its cuff as he takes the oyster -> hand on the cuff.
3. V S24 48.2-48.6: tossed oyster hangs at Mike's nose for frames before dropping into his mouth -> one arc into the mouth.
4. V S22 44.5-44.9: Undertaker snaps into a lean, planted shoes slide, jumps back -> eased lean, feet fixed.
5. M: tin poured inverted (150 deg); S24 shell stack reads like a white glove; pale rectangle hangs in midair at 44.6.

## p2a-2 (S25-S27)
1. V S25 49.8-52.1: both hands have gaps at the cuffs during the sandwich assembly -> hands joined to cuffs.
2. V S26/S27 52.3-53.9: Mike works his mouth over an intact sandwich that vanishes on the cut -> bitten sandwich in his hand, continuity across the cut.
3. V S27 53.9-55.3: blue-vested man reads as a miniature standing on the countertop beside Mike -> right scale/depth behind the bar.
4. V S27: Mike clipped at the bar edge.
5. M S25: sleeves plain tapered strips.

## p2a-3 (S28-S31); director call: S31 lying Mike = mikeLyingSol from the mike lib
1. B S31 62.6-63.5: Mike flattens into a thin line with detached shoes on impact, then snaps back to a full body at the cut -> real kit lying Mike, same pose as S32's opening.
2. V S31 62.3-62.5: men barely move while Mike shoots sideways into the snow (reads as unassisted fall) -> a visible swing/throw by the men.
3. V S30 60.3-61.9: Red's shoes step in place while his torso stays beside Mike -> feet still or body moves.
4. V S29 58.5-58.6: blue-vested man snaps to a back view, feet jump -> eased turn.
5. M: S30 61.6-61.9 bright blue fleck + flat oval flash over the grey coat; S28 55.4 arm pops up from below frame.

## p2b-1 (S32-S35)
1. B S33 67.8-68.2: pourer's arms stretch to over twice their length as the bucket drops, torso fixed -> arms keep length (torso leans or bucket path shorter).
2. V S33 65.2-68.2: a second bucket sits across Mike's legs while the pourer holds the first overhead -> one bucket.
3. V S32->S33 65.15: Mike's shirt wide open, then a narrow slit at the cut -> same opening.
4. V S33->S34 66.8-68.3: blue splash holds like a solid disc on his chest, then vanishes, coat dry -> splash animates out, wet dark patch stays.
5. V S35 69.6-71.6: Mike's head reads detached, floating above the snow -> neck/shoulders/collar show, head on the body.

## p2b-2 (S36-S38)
1. V S36 71.6-72.1: foreground drinker sits in midair (hips unsupported, feet dangling) -> on a chair/stool.
2. V S36->S37 72.4-73.2: door opens in the wide, jumps shut on the cut, opens again -> same door state across the cut.
3. V S37 73.2-73.3: Mike pops from a faint silhouette behind the door to full body across the threshold in one frame -> he steps through over >= 6 frames.
4. V S37->S38 74.3: Mike shrinks and snaps from dark front-facing silhouette to lit side pose -> match scale/facing across the cut.
5. V S38 74.9-75.3: boots slide apart and back while the body stays planted -> feet fixed (or a real step).

## p2b-3 (S39-S40)
1. B S40 78.2-78.6: Mike snap-spins through front, back, side poses with boots fixed -> an eased twirl (in-betweens, feet turn too) or a simple arms-out show-off without a spin.
2. V S40 77.9-80.0: both boots at stool-seat height (perched above the floor) -> boots on the floor.
3. V S40 79.8-80.0: Tony's bottle hangs angled in front of his chest, separated from his hand -> bottle in the mitten.
4. V S39: door projects at x ~290 (left of Mike), spec says behind him -> per FIX-B6 decision 1, place Mike in front of where the door renders (or move the camera); light O->N hard switch at 76.60 -> 0.3 s fade.
5. M S40 79.5-80.0: amber trail comes out of the glass base -> from the lip, or cut it.

## p3a (S41-S45, malloy-p3a.mjs)
1. V S41 80.5-81.4: cash hangs in midair, then a detached glove rises through the cab sill, takes it, vanishes -> one hand holds the cash all the way (giver's sleeve in frame, driver's arm from the window).
2. V S43 83.7-84.4: two headlamps grow behind Mike as floating discs, cab body never shows -> cab body/hood visible around the lamps.
3. V S43->S44 84.4-84.5: cut jumps from Mike upright to hat airborne + cab leaving -> last 3-4 frames of S43: impact flash/ Mike knocked (body tilts, hat lifts).
4. M S44 84.5-85.8: two light wedges sweep the sky and linger after the cab leaves -> beams go with the cab.
5. M S44/S45: S42 mirror at (405,831) not spec (560,700) -> move if one edit.

## p3a-2 (S46-S48)
1. V S47 90.2-92.1: Tony's foreground shoulder reads as two overlapping cream sleeves into one forearm -> one sleeve.
2. V S47 91.1-91.8: untouched tumbler slides toward the foreground, then vanishes while its shadow moves -> tumbler stays put; S46 glass visible (screen overlay at 700,1520, director call).
3. V S48 92.4-92.9: Mike glides doorway->bar with no stride -> stepping feet / crutch rhythm.
4. V S48 92.9-93.2: Mike's mitten pops beside his hat and back; crutch upright beside him with no grip -> mitten on the crutch.
5. V S46 89.1-89.8: briefcase man snaps profile->back and disappears; door jumps shut; sealed document shrinks in Tony's grip -> eased exit, door swings, document fixed size.

## p3a-3 (S49-S51a)
1. V S49 93.9-95.7: foreground arm spans most of the frame, stretches below the counter like a rigid pole to the tin -> shorter kit arm with elbow, tin near.
2. V S49 94.0-94.2: Mike's head jerks down and up as the crutch pops into view across the front of the bar though he is behind it -> crutch behind the bar line, no head jerk.
3. M S51a 98.9-99.5: push-in leaves a slice of Mike's face at the right edge -> stop the push earlier (spec = hat top), clock ~260 px.
4. M S50 96.9-97.1: green-capped man's chair back pops in front of his apron as he rises -> chair stays behind him.
5. BOARD S49: Mike's raised glass + hands hidden by the bar, glass too low; can oversized/too low.

## p3b-1 (S51b-S54); keep the local flipX
1. V S54 104.3-105.9: pass-out is a quick head dip then a stiff hand-to-cheek pose, torso upright -> real slump onto the bar (head, shoulders, arm down).
2. V S54 105.6-105.9: detached shoes + short trouser cuffs slide across the floor toward Mike -> whole legs (or men enter from frame edge as full figures / shadows only).
3. BOARD S53: Mike turns face to camera and is far too big -> pure back view, smaller.
4. BOARD S52: Mike small + hidden between the men -> readable.
5. M S53 102.3-102.8: silhouettes glide into place with locked heads -> small head/shoulder motion.

## p3b-2 (S55-S58)
1. V S55 106.0-108.1: overlapping figures hide Mike's body and the grip -> director call: lift the camera (or Mike) so his head, hat and slack arms show ABOVE the carriers; carriers' mittens on his arms/legs.
2. B S57 109.9-111.3: frame shows Mike's dangling glass + hose on the floor, his mouth hidden -> hose visibly at/into his mouth.
3. B S58 111.4-112.8: tap close-up has a bare outlet though the hose was attached in S56 -> hose on the tap outlet.
4. BOARD S56: bed + Mike not in the E0 frame -> in frame.
5. V S55: men's shoes cycle without planting on the stair treads -> feet on the treads.

## p3b-3 (S59-S62)
1. B S59 112.8-113.4: four pairs of disconnected trouser legs slide to the door and vanish one by one -> whole figures leaving (or shadows on the wall only).
2. V S59 112.75: tap handle jumps from turned (horizontal) back to upright across the S58->S59 cut -> stays turned.
3. V S60-S61 114.4-118.4: tumbler hangs below Mike's mitten with a gap before it falls -> in the mitten until the drop (use setMittenHook / Mike's real mitten).
4. V S61->S62 119.0-120.1: falling tumbler drops out at the cut, reappears on its side, pauses, slides with no rotation -> continuous roll.
5. V S62 119.1-120.7: gap between the hose by the bed and its blunt end in the foreground -> one continuous hose.
