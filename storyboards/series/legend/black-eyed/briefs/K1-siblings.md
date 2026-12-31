TASK K1: JUNE and SAM as stock people (new hair, garments, presets), as rich as the painted pictures.
stage: design
WHY: June (11) carries the film, her face is in 30 shots; Sam (6) in his dinosaur pyjamas is who we lose at the end: from
behind, tiny, hand in hand with the boy, the viewer must know him by his green suit and little stuffed tail.
DESIGN: C/design/DESIGN.md section 2 + 7. TARGET (look once): C/design/ref/key-I1.small.jpg (June's head, braid, jumper),
key-I5.small.jpg (both, Sam from the side), key-I4.small.jpg (both from behind), key-I9.try2.small.jpg (June front).
READ: C/briefs/COMMON.md; tools/svg2d/lib/folklore/stock/README.md; stock/presets.mjs; stock/child.mjs lines 1-70. More as grep -n +
<= 60-line slices (child.mjs hair plait / bowl, garment jacket / tunic, girlFace; stock.mjs makeStock; layers.mjs).
OWN: append-only additions in tools/svg2d/lib/folklore/stock/{child,presets,layers}.mjs + README.md lines; new
stock/proof/bek-people.mjs. If a head-size option is needed in stock.mjs / draw.mjs, make it opt-in (default draws every old
person byte for byte the same).
BUILD:
- June: hair `sideBraid` (auburn #a5502c / #7a3620 / sheen #cf7a42, side parting, swept fringe, ONE thick braid over the near shoulder to
  the chest with 5 lobes and a tie; behind the head and over the back in back views; trails via pose.plait like `plait`), freckles,
  garment `zigzagJumper` (mustard #d9a032 / #a97722, roll neck, knit columns, a red-and-cream zigzag band across the chest and upper
  arms, ribbed cuffs and hem) + blue jeans #34507e / #26395e with a seam and rolled cuffs + grey knit socks #b9b4b0. Preset `girl-june`.
- Sam: hair `tousled` (same auburn, short, messy, a tuft at the crown), round cheeks, garment `dinoSuit` (one-piece pyjamas, green #5f9a5a /
  #437341, about 14 small orange dinosaurs #e08a3c that follow the body and limbs, ribbed neck, zip, feet in the suit, a stuffed TAIL 0.55
  hh with three small orange spikes, visible from the side and behind, sways via pose.lag). Preset `boy-sam`. His head is bigger for his body
  (4.6 heads tall) than June's (5.2).
- States the faces need, checked close (k 380) and at phone size: calm, fear, wide, talk, shout, tearful, eyes shut, joy with tears (June 25), pressed-shut mouth.
- Every garment works in stand, walk, run, reach, sit, kneel, turn, scream, hideFace, embrace, all yaws.
DONE WHEN: sheet siblings.jpg (both: front, 3/4, profile, back at k 60 / 140, close-ups k 380 of June's 6 main states, Sam from behind at 120 px tall
beside a 260 px one) looked at once beside the pictures; the proof board: limbgate, armcheck, legcheck, facecheck 0 or intended;
node tools/svg2d/lib/folklore/proof/parity.mjs passes (old videos unchanged).
OUT OF SCOPE: two-person moves, blanket, breath, the black-eyed children, sets.
