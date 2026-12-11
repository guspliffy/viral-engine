# El Silbón: the ONE fix pass (director, 11 Dec 2026)

Inputs: sol/r1/answer.md (Sol FIX 16), out/legend-silbon/check/PRECHECK.md (160 findings, FAIL framecheck 9 + NO_AUDIO),
out/legend-silbon/check/limbgate.txt (26 untriaged), facecheck.txt (101 FACE_CROSS), the director's own look at the sheet.
Every item has ONE owner and ONE how. Wave A = the libs (Fable + one Opus lib-root builder, same message); wave B = the 7 slices
(one fresh builder per file, one message) once wave A is committed. No second check round: after wave B the gates run once, then render.

## Wave A1: FABLE, tools/svg2d/lib/folklore/cast/silbon.mjs (+ silbon-proof.mjs)
- F1 ARM / HAND POP inside a move: layBone (S16 40.12 elbow 110 px; S22 61.48; S23 63.62-65.27 elbow 196 px; S24 65.42 wrist 336 px),
  sweep (S19 51.94 wrist 295 px), hover. At 1/12 s an elbow or wrist moves <= 60 px, a fingertip <= 70 px at the board scale (k ~25-190 px/hh).
  Every phase change eases (no key jump). Add a blend: every gap move takes `o.from` (a pose or a { move, u } of the previous move) and eases
  from it over `o.blend` frames (default 8), so a slice that switches moves mid-shot or across a cut never jumps.
- F2 FACE_CROSS: his near upper arm crosses his own face in the gap poses (S14 38.0, S15 38.1-38.5, S16 43.4, S18 47.4, S19 50.9-52,
  S20 55.7, S22 62.4-63.6, S23 64.2/64.9) and the R upper arm in the rise (S04 6.7-6.9). How: the shoulder sits outside the face circle and
  the elbow swings out, away from the face (never across it) in every gap move; the face is never covered by his own arm.
- F3 the rise (S04): neck base pops 83 px in 1/12 s over 6.92-7.50: ease the neck with the torso.
- F4 eaveBend fingertips (Sol 13, S01): `o.tip: [x, y]` = the near hand's fingertips ON that screen point (IK), so the slice can put them on
  the W rope and slide them 0.3-0.5 hh down it over 0.8-1.5 s; the fingers curl around the rope (contact, not hovering).
- F5 whistle mouth (Sol 14, S02): face state "whistle" reads under the brim in shadow: lips a pushed-out ring with a pale lip edge, >= 30 px
  at the S02 close, the rest of the face dark. A whistle-strength param 0..1 (the purse grows on the note).
- Proof: one sheet of each changed move at 12 fps strips + armcheck/handcheck/facecheck on the proof board = 0 POPs, 0 self FACE_CROSS.

## Wave A2: ONE Opus lib-root builder (shared faults in 2+ slices)
- R1 HAMMOCKS (Sol 2 BLOCKING S09-S11; Sol 6 S17; every room shot with a hammock: 9-14, 16-18, 20-21, 28-30). Cause: each slice built
  its own hammock() from the world hooks with its own k / seat / seatX (seat near one end of a 270 cm span -> the solver over-sags; p2a
  lowered the anchors to h110; p1c sitters float, faces ~90 px off). One helper in a NEW file tools/svg2d/lib/legend-silbon-hammock.mjs:
  `roomHammock(view, who, t, o)` (who "girl" | "gran"; o.pose "sit" | "lie" | "empty"; o.yaw, o.expr, o.head nod, o.hand (rim | lap | a
  reach target for handMeet), o.swing (amp, die)). Anchors = the world hooks projected through the view; k = HH x the projected scale at
  the seat point; a sit sits at MID-span (gran x -152, girl x 155: the solver's sag stays a sling); a lie uses the full length with the head
  at PLAN.HAMMOCKS[who].head. Uses stock hammock / hammockSit / hammockLie / drawHammock unchanged. Returns
  { svg, face: { x, y, r }, pelvis, hands, H }. The pelvis is IN the dent, the near band runs in front of the lap, the cloth sags under the
  load; feet: girl dangles, gran feet flat. Proof sheet: every room view the slices use (H-WIDE pitch -35 and -20, H-HAMS, H-GRAN, H-ROW,
  H-PLATE, H-LAST, P-LOW, the S12 and S17 close-ups) with both sitters + gran lying.
  The PLAN.HAMMOCKS hook heights stay; if a view still runs a rope or cloth across the entry bay, move the rope in the world (one place).
- R2 BONES (Sol 8 BLOCKING, Sol 10, cut S25 -> S26 Sol 9): in legend-silbon-props.mjs: `boneAt(n)` = the ONE slot rule for counts 1..206
  (rank 1: 1-100 from PLAN.ROW eastX west as now; rank 2: 101-198 at plan y -380 from x 60 west; rank 3: 199-204 at x 66..42 within reach
  (as p3a built); 205 at x 106; 206 = PLAN.LASTBONE beside PLATE). `boneRow(n, view)` draws 1..n from boneAt. `boneDrop(n, u)` = the fall
  of bone n from his fingertip to its slot over 10-12 f: touchdown, one small bounce, settles FLAT on the earth (never on a tip); returns the
  pose for u 0..1. ONE `plate(view, st)` painter + moonlit look used by every shot (no blue outlined disc), and the sack drawn by one
  painter at PLAN.SACK in every room view where it is in frame.
- R3 GAP CLIP (Sol 7 S14, Sol 11 S29/S30): in legend-silbon-room.mjs `gapClip(view)` -> clipPath id (+ defs svg) of everything the room
  shows of the outside through the entry bay: his body drawn inside it never shows over solid thatch, beam or wall top. Slices wrap him in
  it whenever he is in the bay.
- Proof: one sheet (hammocks per view, the bone ranks 1/50/100/101/150/198/199-206 in H-ROW / H-PLATE / H-LAST, boneDrop strip, the
  clip on a gapArm pose) at /mnt/project-files/videos/folklore-legend/silbon/sheets/fix-lib.jpg.

## Wave B: the slices (one builder per file; each reads this file's lines for its slice + its old brief)
- p1a (1-4): Sol 13: S.eaveBend o.tip on the W rope, fingertips slide 0.3-0.5 hh down it from 0.4 s (visible). Sol 14 + FACE_EDGE S02
  2.10-3.60: reframe S02 so his whole face circle is in frame (<= 15 % out), the mouth in the lower-middle third, the purse grows on the
  note (F5); brim may cut the frame top, the face may not. Sol 15 (S03): grandma takes one walkTo step into the room 3.80-4.30 and cups
  her ear (earCup) as a clear silhouette against the lit door before the push-in. facecheck S03 gran.R upper arm over the girl's face
  4.3-4.7: stage gran so her arm clears the girl's face (gran behind and beside, not over). S03 5.47-5.57 NECK_POP + SNAP: if it is the planned
  push-in cut, log "intended: in-shot cut"; else ease. S04: F3 is Fable's; re-check after.
- p1b (5-7): Sol 1 (S05): the girl dismounts the hammock (feet to the porch 8.9-9.2), 2-3 planted steps (foot lock) to the threshold, grandma
  takes her hand at the door. FACE_EDGE S05 9.50-10.20 (f2): keep that face fully in frame or fully out. facecheck S05 silbon.L forearm over
  the girl's face 9.4-9.7: the swipe passes ABOVE her head (>= 0.3 hh clear). gran arms over the girl's face 10.0-10.7: gran pulls her by the
  hand/shoulder at chest height, never across the face. Sol 16 (S06): door starts ajar (~25 deg), slams shut over 4 f with a 2 px frame
  shake + dust at 10.95, then the bar drops. Cut S05 -> S06 gran.R open -> hold: match the hand state at the cut. S06 end: grandma's hand
  released the bar returns to her side (no held-out hand). S07 13.27 SNAP = the A/B view change: "intended: in-shot cut" if so; aji PROP_POP
  13.42 = the rip/slap: free "slap". S07 gran R arm over her own face 13.3-13.4: the reach goes below the chin line. S05 hat cut 8.75-9.35:
  ok (brim may cut the top). S07 ends with the aji string in her R fist (as the spec), handed to p1c.
- p1c (8-10): R1 roomHammock for every sitter in 9B-10 (Sol 2 BLOCKING). Sol 12: no full-frame peach wash: ONE interior grade for 8, 9,
  10; the relief of 9B is a warm spill around the candle + th -0.15 eased in over 0.5 s (and out over 0.5 s in 10A), never a snap.
  S08: grandma holds the aji string in her R fist from frame 1 (CUT_GONE 15.10). DEAD_HOLD 15.13-17.93: breath, the girl's peek
  in/out, gran's head tilt toward the whistle, candle flicker. FACE_EDGE S10 24.80-25.20 + 26.00-28.80 (f1): frame H-GRAN so each logged
  face is fully in (or log only the faces in frame). gran.R arm over the girl's face S08/S09A = intended (she shields the girl): log it.
  HAND_SIZE girl 0.44 = intended (stock child hand, design). In-shot cuts 17.93, 20.07, 24.77 = "intended: in-shot cut".
- p2a (11-15): R1 roomHammock in 11-14 (girl's rope no longer crosses the bay/brim). S13 RESTAGE: the sag must read: sag peak 40 cm
  (RM optsFor override), view H-WIDE pitch -20, F 900 -> 980, the bulge in the upper third, the bay just under it, both in their hammocks
  in the lower third with k >= 90 (faces >= 70 px), looking up; roof lattice <= 45 % of the frame; >= 20 dust motes falling 33.50-35.6,
  lit on the candle side; sag on screen >= 80 px. Sol 7 (S14): him inside R3 gapClip; the connected arm comes down through the gap.
  S14 37.47 SNAP + CUT_POP 37.43: fix with F1 blend or log as cut. HEAD_TILT lying/sitting = re-check with R1.
- p2b (16-20): R1 roomHammock 16-18 (+20 if in frame); Sol 6 (S17): gran's close-up sits in the loaded sling (cloth under and in front of
  her), no hem over air. Sol 10 (S18): bones 1-3 lie in the row before "One" (D1 decided); each count 4, 5, 6 = one boneDrop placement on
  the word's start, the new bone visible and staying in the row (rank 1 east end, R2). FACE_EDGE S18 47.00-48.00 + 48.90-50.10 (f0) and
  S19 52.30 (f1): faces fully in or fully out. S16 42.27 = in-shot cut? log or ease. S19 sweep: F1 (Fable); NECK_POP 51.82-52.57 re-check.
  Cut poses 50.80 / 53.10: his hand state matches at the cut, changes >= 4 f after. Him inside gapClip in every room shot.
- p3a (21-25): Sol 3 (S22): crawl with effort: plant the support palm, weight shifts over it, the plate advances in 3-4 short pushes. Sol 4
  BLOCKING (S23): the plate stops beside slot 206 (PLAN.LASTBONE), her fingers come off the rim (visible gap >= 8 px), her weight shifts
  back onto her knees by 64.6. Sol 5 (cut S22 -> S23): cut only once his hand is back at the sack (end S22 on the retract), or carry the
  retract into S23 from the same screen side. FACE_EDGE S22 61.50 + 63.30-63.50 (f1). FOOT_FLOAT S22/S23: feet <= 6 px (plant). FOOT_OFF
  girl crawl = intended (hands and knees carry her; legcheck counts feet only): log. DEAD_HOLD S24 + S25 (2.5 s frozen): his hover
  trembles (1-2 px, 0.5 s period), her breath + blinks, candle-stub flicker. Bones from R2 boneAt; plate from R2. Him inside gapClip.
- p3b (26-30): Sol 8 BLOCKING (S26/S27): bone 206 by R2 boneDrop: touchdown + settle flat beside the plate; S27 shows it at the same slot
  and angle. Sol 9: plate by R2 (same look as S25), sack drawn at PLAN.SACK where the view frames it. Sol 11 (S29/S30): him inside R3
  gapClip; the brim appears only through the opening, never over thatch or the beam. R1 roomHammock lie for gran 28-30. DEAD_HOLD S26: his
  fingers' slow release, her breath. FOOT_SLIDE S30 girl.L: foot lock. FOOT_OFF crawl = intended. 84.23 SNAP = the black: intended.

## Triage file
Every "intended" goes into storyboards/series/legend/silbon/board.limb-warns.txt as `intended <shot> <KIND> <owner> <why>` (each slice
builder appends only its own shots' lines with `>>`, one commit of that file per builder).

## Wave A results: the calls wave B uses (commits 0fe28141 bf0b76d1 0945ac25 libs, 980f4d45 creature)
Libs (headers updated; read the usage headers, never change a lib):
- `import * as HM from ".../legend-silbon-hammock.mjs"`: `HM.roomHammock(view, who, t, o)` -> { svg, face, pelvis, hands, H, s, k, floor, x };
  sit x: `o.x = HM.sitXFor(view, who)` (null = that sitter doesn't fit the view). Working x: H-WIDE gran -152.5 / girl 192.5; H-HAMS
  gran -117.5 / girl 132.5; H-GRAN -107.5; H-LAST gran -142.5. Girl hook moved x 20 -> 95 (it crossed the bay). Log `x.face(face.x, face.y, face.r)`.
  DECIDED: 9B (20.10-21.40) and 10A (21.40-24.80) use view H-HAMS (both fit; 10A hands via o.hand handMeet, proof cell 16), not H-WIDE F1500
  / H-HAMS F1300 (the girl doesn't fit there). Shot 28 keeps its view: gran lies, the girl kneels (no girl hammock needed in frame).
- props: `PR.boneAt(n)` -> { rank, kind, len, p3, ang }; `PR.boneRow(n, view)`; `PR.boneDrop(n, u, o)` / `PR.boneDropSvg(n, u, view, { fromScreen: tip })`
  (u 0..1 = fall, bounce, rest flat); `PR.plate(view, st)` (table: { at: SW.ANCHORS.tablePlate, state: "table" }); `PR.sack(view, st)` -> { back, front, lip }.
- room: `RM.gapClip(view)` -> { id, defs, wrap, room: { wrap } }; him: `G.wrap(D.back) + G.room.wrap(D.front)`.
Creature (Fable): pops left in the board come from slice move switches; use:
- p1a S01-03: `S.eaveBend(t, { tip: [x, y], whistle })` (tip on the W rope, slide it; whistle 0..1 on the note).
- p1b S05: `S.swipe(t - SWIPE_T, { ..., fromPose: S.stand(...) })`.
- p2b S15-18, S20 (handFor): `S.layBones(t, bones.map(b => ({ i: b.i, clack: b.clack, ...layOpts })), { at, dir, bone, rest })` replaces
  layBone + gapRest(release, "hang"). S19: `S.layBone(..., { fromPose: S.sweep(...), lead: 0.6 })` (still over the cap: stage the sweep
  smaller / slower or cut on it).
- p3a S22-24 (armFor): the same layBones, clack + 1/6; S22 at 62.0 `S.hover(t - 62, { ..., fromPose: <layBones state> })`; S24 `lead0: 0.8`.
- p3b S26 (73.2, 79 px): ease the setGently hand with fromPose from the previous state.
