TASK K1: the Jorōgumo PEOPLE into the stock (palettes, the tenugui layer, three presets) and the stock move `embrace`.
stage: design
WHY: three people carry the human side: the girl (8) in a white blouse and red skirt by day, a pale nightshirt at night,
always barefoot; her father, a woodcutter, towel tied round his head, indigo work shirt, grey trousers, split-toe boots;
grandma = preset granny-kappogi as is. The emotional core is a father holding his daughter (10, 12, 32-39): he kneels, she is
held to his chest, her head lifts and rests on his shoulder, he strokes her hair; at the end her face on his shoulder looks
at US. A hug is the hardest pose in the stock: arms wrap round a body without passing through it, hands rest ON her back.
DESIGN: design/DESIGN.md section 3 (people table + tenugui + jikatabi numbers), 4 (rows 10, 12, 32-39), 5 (I6 towel knot
  small, not a bow). Rules: briefs/COMMON.md. Target: design/ref/key-I6.small.jpg (the father, from behind),
  key-I13.small.jpg (the embrace: fix its deviations: eyes level, sandal on her foot is the props builder's).
READ: briefs/COMMON.md; design/DESIGN.md sections 3-5; tools/svg2d/lib/folklore/stock/README.md; tools/svg2d/lib/folklore/
  stock/ACTIONS.md; tools/svg2d/lib/folklore/stock/presets.mjs. More only as grep -n + <= 60-line slices (child.mjs slots
  bob / blusa / nightshirt / face; man.mjs garments + palettes; layers.mjs tenugui-like layers (e.g. headwrap, strawHat);
  hold.mjs reachTo; feet.mjs walkTo; actions.mjs kneel).
WRITE FIRST: your first own file within ~10 tool calls.
FIRST CHECK (report what you found): the man's shirt + loose trousers garment slot name; a child plain face without the
  toothgap; the blusa neck-dot palette key. Use existing slots; add a new slot only if none fits (append-only).
OWN (append-only in shared stock files; never change an existing slot, palette or preset):
  - palettes: child `redskirt` (top #f4efe6 / #d9d2c8, neck dots #d9d2c8, skirt #d23a34 / #a3262a, hem band #a3262a, shoe =
    skin), child `palenight` (#e6e2ee / #c4c0d6, shoe = skin), man `woodcutter` (shirt #4a5f8c / #34466b, cuff #7f8fb5, sash
    #2a3350, trousers #7d7f86 / #5c5e66, boots #1f1d26); skin #f2d6bf / #dcb49c, hair #15111c, iris #2a1c1c.
  - layer `tenugui` (band 0.16 hh round the forehead #efe9da / #d6cfbd, two rows of dots #34466b r 0.02 every 0.11, small knot
    0.10 at the back, two tails 0.22 / 0.28 long 0.09 wide with 3 f lag in a run; hair above the band; NO bow; every yaw).
    `jikatabi` only if the rest is done (optional: cut first).
  - presets `girl-redskirt` (child round / bob / plain face / blusa / redskirt, barefoot), `girl-palenight` (same head /
    nightshirt / palenight, layer toes for close shots), `man-woodcutter` (man short hair / clean / shirt + trousers /
    woodcutter + tenugui).
  - NEW stock move file tools/svg2d/lib/folklore/stock/embrace.mjs: `embrace(F, K, t, o)` where F = the father's actor, K = the
    girl's; father kneels on one knee (stock kneel), the girl is held to his chest (her feet down at his knee, or lifted on his
    thigh); o.phase: "clutch" (both arms round her back, his chin on her head), "headUp" (her head lifts from his chest and
    rests on his shoulder facing past him, 12 f), "stroke" (his free hand strokes her hair 2 x 18 f), "walk" (he stands and
    walks away holding her on his hip: on walkTo, BACK view, small k <= 40 only); o.yaw: 3/4 both sides, profile, back, and
    "overShoulder" (camera behind him: his shoulder + her face over it facing us, close k ~150, for shots 37-38); returns both
    poses + contact points (his hands on her back, her cheek on his shoulder) so props and the false-girl layer can attach;
    one draw order (who is in front per yaw). Base v2 rules: feet never slide, turns via turnTo.
  - README.md lines (stock/README.md: one line per new part, append) and ACTIONS.md (one row for embrace, append).
  - proofs: tools/svg2d/lib/folklore/stock/proof/joro-people.mjs (presets lineup: front, 3/4, profile, back, run, kneel, at
    k 40 / 80 / 150, next to granny-kappogi) and stock/proof/embrace.mjs (every phase start to end AND into the next phase
    clutch -> headUp -> stroke, kneel -> clutch, clutch -> walk; every yaw incl. overShoulder; 12 fps TIMELINE).
CONTRACT: usage header at the top of embrace.mjs (params, defaults, yaws, phases, contact points, draw order).
MACHINE: shared; keep renders small.
DONE WHEN:
- sheets joro-people.jpg and embrace.jpg (phase frames per yaw, overShoulder close) — looked at once next to key-I6 / key-I13,
  fixed what reads wrong (no arm through a body, hands ON her back, his face not hidden by her hair in 3/4).
- node tools/svg2d/lib/folklore/proof/parity.mjs still passes (nothing old changed).
- both proof boards: limbgate, armcheck --every 0.1, legcheck --every 0.1, facecheck --every 0.1, contactcheck -> 0 or
  "intended: <why>".
OUT OF SCOPE: lying moves (lieSide, futonLie, dragFeetFirst: K2), the creature and the false-girl layer (F1), props, sets.
REPORT: as COMMON.md + the README / ACTIONS lines.
