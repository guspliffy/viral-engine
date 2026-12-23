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
| `moves.mjs` | `MOVES` = every move below; itself `stand`, `pot`, `give`, `table`, `hug`; options at the top of each file |
| `moves-ground.mjs` | `walk`, `run`, `kneel`, `crawl`, `stairs`, `fall`, `crouch`, `sitFloor`, `bedEdge` |
| `moves-pair.mjs` | `handInHand`, `hugKneel`, `hugAdults`, `touch` (shoulder, cheek), `carry`, `pull` |
| `moves-things.mjs` | `drink`, `eat`, `candle`, `lantern`, `match`, `comb`, `cut`, `door`, `blanket` |
| `moves-feel.mjs` | `feel` (`mood`: fear, cry, scream, lie, relief; face, hands and shoulders on one clock), `turn` (turns round on the spot) |
| `moves-baby.mjs` | for a baby who cannot stand: `baby` (`does`: clap, reach, cry, look), `babyCrawl`, `babyHeld` (on a grown-up's arm; `walk`, `cry`, `side`) |
| `faces.mjs` | `faceAt(person, mood, t, on)` = the same acting face for any other move (give it to `o.face`), `tears()` |
| `swing.mjs`, `braid.mjs` | braid and skirt with weight. Every move of `MOVES` has it already; `o.braid: "back"` lays the braid down the back for a whole move |
| `solids.mjs` | table, stool, pot, bowl, stairs, bed, door, blanket: things with a real volume that hands can touch |
| `things.mjs` | small things for one hand: cup, spoon, candle, lantern, match, comb, knife; `flame()` |
| `skirt.mjs` | a skirt that follows the knees |
| `wardrobe.mjs` | `person(spec)`: a new person from numbers. Body shapes, dress, coat, shirt, trousers, skirt, shawl, belt, collars, V-neck, short sleeves, patterns, long loose hair |
| `people/` | one file per film; colours and small parts are options (see below) |
| `cases.mjs` | the list `basecheck.mjs` runs: every new move and person gets a line here |

**Check:** `node tools/svg2d/basecheck.mjs [move ...] [--step 0.1] [--views 12]` looks at a move from 12 sides: THROUGH (arm inside a body), LAYER (no right place in the pile), MISS (hand does not reach), SLIDE (planted foot moves), FLOOR, POP (joint jumps). It must be clean. It works on the files as they are: while a long run goes on, edit a copy, not these files. `scene()` also returns `pieces`, into how many parts each arm was cut. It does not see drawing faults (a cut sleeve, a notch), so also look at strips at full size, at 15 pictures a second where arms cross.

**Boards with all moves:** `tools/svg2d/scenes/movement-base-board.mjs` (first five) `movement-base-board-2.mjs` (the rest), `-3` (feelings), `-4` (the eight people of 23 Dec); `showreel.mjs` turns a list of shots into such a board.

**Two people and a child:** heads pass side by side, faces turned away from each other; never nose to nose.

## Who is there
| Person | File | Good for |
|---|---|---|
| `makeKate`, `makeLittleTom`, `makeGran` | `kate.mjs`, `dullahan.mjs` | girl of ten, boy of six in a nightshirt, grandmother (`wear: "coat"` or `"shawl"`) |
| `makeDad` | `wendigo-dad.mjs` | father in a plaid shirt |
| `makeTom`, `makeNell` | `grave.mjs` | young man in a waistcoat, girl with a shawl |
| `makeGirl`, `makeMama` | `kuntilanak.mjs` | girl of nine and mother in blouse and sarong |
| `makeHusband` | `izanami.mjs` | man in an embroidered tunic (`vine`, `comb`, `beads` can go) |
| `makeNico` | `nico.mjs` | baby of ten months (`socks`); only the baby moves |

For another film change colours, clothes and head: the same person must not walk through two legends unchanged.

**A new person:** write a spec for `person()` in `wardrobe.mjs` (copy the nearest file in `people/`): proportions, head, clothes and marks; marks sit on the body by angle (0 = front, 180 = back) and ring. **A new move:** say where hands and feet touch and when; do not draw arms by hand.

## When you add a person
- Heads come from the films' own head files. Look at the head from 8 sides first; a film often never drew the back (Tom has his in `grave.mjs`), and a thing worn on one side (comb) must stay on that side when the head turns.
- Hair that hangs: give `hang: { root, back, len, r, side }`, or a list of two for two plaits (`kuntilanak.mjs`; thick loose hair: `loose()`), and draw it with `braidArt`; it knows for each piece whether it lies in front of the body, so nothing pops when the camera walks round. Never draw hanging hair in 2D inside the head.
- A short sleeve or the end of a shawl: `arm.over`. A skirt that ends above the shins needs legs under it: `leg` with `bareLegs: true`. An open neck: `vNeck` + `throat`.
- Tables and stools fit themselves to the person (`fits`, `seatOf` in `stand.mjs`).
- Skirts, robes: `skirt` rings; the hem trails, twists and billows by itself. Loose locks: the head gets `past()` and lags behind.
- `faces`: the five moods, two states each (the face, its strongest moment). Look at them large, from 0, 40 and 85 degrees, before you go on.

## When you write a move
- `f = move.at(t)` gives `{ people, solids, track }`. `track` = where a walking person is, for the camera. `move.fast: true` = only sudden jumps count as POP, not speed. `move.locked(view)` = views (camera yaw) in which this move must not be shown.
- `reach(st, "L" | "R", point, { aim, palm, pose, swing })`: `swing` turns the elbow out. Where the arm hangs nearly straight, name the way of the elbow with `pole: [out, up, front]`, or it snaps. `within(st, S, reach)` stops a hand softly where the arm ends.
- `blendReach(st, S, from, to, u, { via, arc, aimVia })` moves a hand; `aimVia` is needed when the fingers turn right round on the way.
- A thing in one hand: `{ ...thing, by: "dad.R" }`. It is drawn directly under that hand and can never slip out. Big things (cup, pot, bowl) stay normal solids and are sorted by depth.
- An arm that hangs beside its own body is never cut (`scene()` keeps it whole, in front or behind). A leg that steps out takes the skirt along. Under a blanket only the hand comes out again.
- `st.on = bed.seat` for who sits on a bed, `bed.flat` for who lies in it; `st.covered = true` leaves out the legs under a blanket.
