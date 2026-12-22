TASK K3: JUNE'S own hero moves: at the chained door, the blanket through the gap, kneeling in the snow light, falling back, and the closet.
stage: design
WHY: June is in 34 of 36 shots. The moves that decide the film: she pushes a jammed door against them (1-6), pushes the blanket out at arm's length (15), kneels and wraps the girl (19), her hand is held, let go, she falls back and kicks the door
shut (20), and 23 seconds pressed into the coats, eyes shut, somebody's hand in hers (29-36).
DESIGN: C/design/DESIGN.md sections 2, 5, 7; C/STORY.md rows 1-6, 15, 16, 18-20, 26, 29-36; times C/timing.json. TARGET (look once): C/design/ref/key-I1.small.jpg (pushing), key-I5.small.jpg (kneeling, hand on hand), key-I9.try2.small.jpg (closet).
READ: C/briefs/COMMON.md (its last section: the finer finish); stock/ACTIONS.md; stock/README.md via grep; the headers (lines 1-60) of stock/hold.mjs, life.mjs, feet.mjs, turn.mjs; the usage headers of cast/black-eyed.mjs (pts, sitStep, letGo, takeHand, closetStand), legend-bek-door.mjs (hand anchors), legend-bek-props.mjs
(blanket states), legend-bek-world.mjs (views, spots). More as slices.
OWN: tools/svg2d/lib/folklore/stock/doorway.mjs, stock/proof/doorway.mjs, C/proof/bek-contact.mjs, append-only rows in stock/ACTIONS.md + README.md.
BUILD `dw(name, J, t, o)` -> { pose, yaw, x, dur, pts }; screen targets (o.hands etc.) come from the door / closet anchors; live() idle on top (hands that touch are pinned); June pants (o.pant 0..1: chest and shoulders):
- pushDoor (1-4): profile, both palms flat on the leaf at two given points, body leaning 12 deg, one foot braced back, shoves in small pulses; her head turns to the gap, then over her shoulder (5).
- kickSnow (3, 6): the near foot kicks at the floor of the gap twice (contact frames returned), then slams the leaf shut with both hands in 5 f, bolt with the far hand.
- pushBlanket (15): profile, one arm through the gap to full length holding the bundle, cheek on the leaf, face away from them; the hand opens at o.drop; arm back.
- foreheadDoor (16): forehead and one palm on the shut door, the other hand creeps to the chain; reachChain (18).
- kneelWrap (19): from standing to one knee at the threshold (never over x = 0 with a foot), both hands lay the blanket round shoulders given as points (blanket wrap u returned), then a small white hand closes on hers: her hand stays, eyes go wide, she pulls once, held.
- fallBackKick (20): the hand is free: back on her seat in 10 f, both feet up, kicks the leaf shut in 6 f (contact frame returned), sits panting.
- closetPress (29-36): back in the coats, front 3/4, own far hand over her own mouth, the other hand down holding a small hand (o.grip point), eyes SHUT 29-33; bend (31: head and shoulders toward the shape beside her, 14 deg); easeOut (34: hand falls from her mouth, eyes open, one long breath out); lookDown (36: only the eyes first, then the head, over 2.2 s, face changes from relief to nothing).
And in C/proof/bek-contact.mjs prove the contacts with the coded girl and the door: hand in hand (28, 36), the hold and letting go (19, 20), hands on the leaf (1), blanket wrap on the sitting girl.
DONE WHEN: sheet june-moves.jpg (each move 6-8 frames with door / girl / blanket where they touch) looked at once beside the pictures; the proof boards at 12 fps, each move into the next: limbgate, armcheck, legcheck, headcheck, facecheck, contactcheck: 0 or "intended".
OUT OF SCOPE: moves with Sam (K2), the girl's drawing (M1), sets, shots.
