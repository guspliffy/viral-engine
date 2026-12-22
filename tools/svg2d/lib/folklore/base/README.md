# Movement base

People and moves that work from every side. One 3-D skeleton (`kit/skeleton.mjs`) carries the joints; the soft-puppet look is drawn over it, and every arm is laid in front of or behind bodies and things by its real depth. Use it for people who hug, carry, give, sit or lean. Monsters are never built from it: each one keeps its own body and its own movement.

```js
import { camera, scene, resetIds } from "./lib/folklore/base/figure.mjs";
import { MOVES } from "./lib/folklore/base/moves.mjs";
import { makeKate } from "./lib/folklore/base/people/kate.mjs";
import { makeDad } from "./lib/folklore/base/people/wendigo-dad.mjs";
const dad = makeDad(), kate = makeKate(), hug = MOVES.hug({ a: dad, b: kate });       // once
resetIds(); const f = hug.at(t), cam = camera({ x, y, k: 190, yaw: -35 });            // per frame; k = px per head
svg += scene(f.people, f.solids, cam).svg;
```

| File | What is in it |
|---|---|
| `figure.mjs` | camera, body rings, `reach()` (hand to a point), `scene()` (draws everybody, sorts the arms) |
| `limbs.mjs` | the one sleeve and the one simple hand |
| `moves.mjs` | `stand`, `pot`, `give`, `table`, `hug`; options at the top of the file |
| `solids.mjs` | table, stool, pot, bowl: things with a real volume that hands can touch |
| `people/` | one file per person; colours are options |
| `cases.mjs` | the list `basecheck.mjs` runs: every new move and person gets a line here |

**Check:** `node tools/svg2d/basecheck.mjs [move ...] [--step 0.1] [--views 12]` looks at a move from 12 sides: THROUGH (arm inside a body), LAYER (no right place in the pile), MISS (hand does not reach), SLIDE (planted foot moves), FLOOR, POP (joint jumps). It must be clean. It does not see drawing faults (a cut sleeve, a notch), so also look at strips at full size, at 15 pictures a second where arms cross.

**Board with all moves:** `tools/svg2d/scenes/movement-base-board.mjs`.

**A new person:** copy the nearest file in `people/`, change proportions, head, clothes and marks; marks sit on the body by angle (0 = front, 180 = back) and ring. **A new move:** say where hands and feet touch and when; do not draw arms by hand.
