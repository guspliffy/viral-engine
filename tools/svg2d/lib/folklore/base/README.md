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
| `moves-gesture.mjs` | bare hands: `point`, `wave`, `call`, `hush`, `gasp`, `ears`, `shield`, `pray`, `cold`, `backAway`, `tiptoe` (`stay: true` holds the gesture) |
| `moves-work.mjs` | work and two people: `pickUp`, `knock`, `read`, `write`, `stir`, `sweep`, `dig`, `climb`, `wake`; `behind` (child behind a grown-up), `bothHands`, `bench` |
| `moves-feel.mjs` | `feel` (`mood`: fear, cry, scream, lie, relief; face, hands and shoulders on one clock), `turn` (turns round on the spot) |
| `moves-baby.mjs` | for a baby who cannot stand: `baby` (`does`: clap, reach, cry, look), `babyCrawl`, `babyHeld` (on a grown-up's arm; `walk`, `cry`, `side`) |
| `faces.mjs` | `faceAt(person, mood, t, on)` = the same acting face for any other move (give it to `o.face`), `tears()` |
| `swing.mjs`, `braid.mjs` | braid and skirt with weight. Every move of `MOVES` has it already; `o.braid: "back"` lays the braid down the back for a whole move |
| `solids.mjs` | table, stool, pot, bowl, stairs, bed, door, blanket: things with a real volume that hands can touch |
| `things.mjs` | small things for one hand: cup, spoon, candle, lantern, match, comb, knife, letter (`sheet`), pen, ladle, broom, shovel, `heap` + `clod` of earth, ladder; `flame()` |
| `skirt.mjs` | a skirt that follows the knees |
| `wardrobe.mjs` | `person(spec)`: a new person from numbers. Body shapes, dress, coat, shirt, trousers, skirt, shawl, belt, collars, V-neck, short sleeves, patterns, long loose hair |
| `garments.mjs` | ready pieces for the spec: seams, buttons, folds, patterns, plaid, jackets, straps, collars, scarf, cape, fur, the five feelings of a film head |
| `people/` | one file per film; colours and small parts are options (see below) |
| `cases.mjs` | the list `basecheck.mjs` runs: every new move and person gets a line here |

**Check:** `node tools/svg2d/basecheck.mjs [move ...] [--step 0.1] [--views 12]` looks at a move from 12 sides: THROUGH (arm inside a body), LAYER (no right place in the pile), MISS (hand does not reach), SLIDE (planted foot moves), FLOOR, POP (joint jumps). It must be clean. It works on the files as they are: while a long run goes on, edit a copy, not these files. `scene()` also returns `pieces`, into how many parts each arm was cut. It does not see drawing faults (a cut sleeve, a notch), so also look at strips at full size, at 15 pictures a second where arms cross.

**Boards with all moves:** `tools/svg2d/scenes/movement-base-board.mjs` (first five) `movement-base-board-2.mjs` (the rest), `-3` (feelings), `-4` (the first eight people), `-5` (the other people by film, turning once, and the 23 moves of `moves-gesture` + `moves-work`); `showreel.mjs` turns a list of shots into such a board.

**Two people and a child:** heads pass side by side, faces turned away from each other; never nose to nose.

## Who is there
| Person | File | Good for |
|---|---|---|
| `makeMio`, `makeTaro`, `makeMan` | `betobeto.mjs` | girl of 11 in a padded jacket and knitted scarf, boy of 6 with a tuft, thin man of 40 in a straw cape and hat (Japan, snow) |
| `makeKate`, `makeLittleTom`, `makeGran` | `kate.mjs`, `dullahan.mjs` | girl of ten, boy of six in a nightshirt, grandmother (`wear: "coat"` or `"shawl"`) |
| `makeDad` | `wendigo-dad.mjs` | father in a plaid shirt |
| `makeTom`, `makeNell` | `grave.mjs` | young man in a waistcoat, girl with a shawl |
| `makeGirl`, `makeMama` | `kuntilanak.mjs` | girl of nine and mother in blouse and sarong |
| `makeHusband` | `izanami.mjs` | man in an embroidered tunic (`vine`, `comb`, `beads` can go) |
| `makeIzanami` | `izanami.mjs` | young woman, white robe, red sash, hair to the knees (alive, never the goddess) |
| `makeJosie`, `makeBrother` | `wendigo-kids.mjs` | girl of ten in a knitted sweater, boy of seven with braces |
| `makeMika`, `makeHana`, `makeTekeGran` | `teke-teke.mjs` | two schoolgirls of thirteen (`scarf`, `coat`), grandmother in a quilted jacket (`apron`) |
| `makeSayFather`, `makeSayGirl`, `makeSayMother` | `sayona.mjs` | modern father, girl of seven in pyjamas, mother in a cardigan |
| `makeMama`, `makeAdi` | `toyol.mjs` | woman of thirty in a flowered blouse and batik sarong (`state` 0-2 = healthy, pale, grey), boy of seven in a vest and checked sarong (`bag`) |
| `makeLuz`, `makeLechuzaGran` | `lechuza.mjs` | girl of eleven in a white gown, grandmother (`shawl`) |
| `makeInga`, `makeSelkieDad`, `makeSelkieMom` | `selkie.mjs` | girl of seven, bearded father in a jumper, mother with long dark hair |
| `makeJiangGirl`, `makeJiangDad`, `makeJiangMom`, `makeWalker` | `jiangshi.mjs` | girl of nine, father in a long robe, mother, old man with a white beard (`hat`) |
| `makeMateo`, `makeNanay` | `manananggal.mjs` | man of twenty, his mother |
| `makeMina`, `makeEmil` | `sandman.mjs` | girl of eleven and boy of six in nightshirts |
| `makeAsha`, `makeRavi`, `makeMom` | `nale-ba.mjs` | Indian family around 1990: girl of ten in a green dress with braids and red ribbons, boy of five in vest and shorts, mother in a yellow sari (`bag`) |
| `makeGudrun`, `makeSister` | `dark-river.mjs` | young woman with red plaits (`coat: false` = blue dress), girl of nine |
| `makeJun`, `makeLin`, `makeLinMother` | `red-envelope.mjs` | young man in a vest, young woman, her mother |
| `makeTundaMama`, `makeTundaLuz`, `makeNilo`, `makeAbuela` | `la-tunda.mjs` | mother with a head wrap, girl of ten, boy of six in shorts, grandmother |
| `makeMiser`, `makeWife` | `two-mouths.mjs` | poor man with a topknot, wife in a kimono |
| `makeAda`, `makeTailypoPa` | `tailypo.mjs` | girl of eight in a long cream nightshirt (`wool` = grey blanket), bearded father in red and black plaid (film poses: `cast/tp-people.mjs`) |
| `makeNami`, `makeGran` | `fy-nami.mjs`, `fy-gran.mjs` | girl of eleven in a patched jacket far too big, bald old fisherman in a straw cape. Not in `cases.mjs`: 111 of 131 base moves are clean; give them no `table`, `cold`, `dig`, `climb`, `hug`, `hugKneel`, `carry`, `pull`, him no `drink`, `write`, `sweep`, `pot`, `stir`, `cut`. Their own moves (swim, bail, row, plank, waist-deep, hug in a boat ...) are in `../cast/fy-moves.mjs`, clean from the views that file lists |
| `makePeMum`, `makePeDad`, `makePeGramps`, `makePeBoy`, `makePeTot` | `pesta-home.mjs` | Norwegian farm family: rosy mother in a headcloth, bearded father (`hat: false` = indoors), bald grandfather, boy of five, girl of three |
| `makeRypa` | `pesta-girl.mjs` | girl of nine, Norwegian: `state: "home"` mustard dress, bare feet, one plait; `"wild"` torn dress, sheepskin vest, feathers in loose hair; `"new"` blue dress, two plaits (`dust` 0..1) |
| `makeNico` | `nico.mjs` | baby of ten months (`socks`); only the baby moves |
| `makeYoung`, `makeOld`, `makeRosa`, `makeRosaOld`, `makeGirl` | `hide-teeth.mjs` | Brazilian couple at 20 and at 80 (`wear`, `jacket`), girl of twelve (`wear: "night"` or `"check"`). Not in `cases.mjs`: their colours come from the film's own light at the call |
| `makeEgle`, `makeKid(0..3)`, `makeBrother(0..11)`, `makeEldest` | `eg-egle.mjs`, `eg-kids.mjs`, `eg-brothers.mjs` | young mother in a white blouse, green checked skirt and headcloth (`night: true`, bare head), three boys and a girl of five, twelve farmer brothers with hats, beards and vests (`far: true` = light). Not in `cases.mjs`; their moves for kneeling with a hand in water, a long table, a bed for five, riding: `folklore/cast/eg-moves.mjs` |

For another film change colours, clothes and head: the same person must not walk through two legends unchanged.

**A new person:** write a spec for `person()` in `wardrobe.mjs` (copy the nearest file in `people/`): proportions, head, clothes and marks; marks sit on the body by angle (0 = front, 180 = back) and ring. **Feet of your own** (bare feet under a gown): call `logFeet(who, feet)` from `lib/limbs.mjs` once per figure, else the leg check calls everybody legless and a real missing leg gets lost. **A new move:** say where hands and feet touch and when; do not draw arms by hand.

## When you add a person
- Heads come from the films' own head files. Look at the head from 8 sides first; a film often never drew the back (Tom has his in `grave.mjs`), and a thing worn on one side (comb) must stay on that side when the head turns.
- Hair that hangs: give `hang: { root, back, len, r, side }`, or a list of two for two plaits (`kuntilanak.mjs`; thick loose hair: `loose()`), and draw it with `braidArt`; it knows for each piece whether it lies in front of the body, so nothing pops when the camera walks round. Never draw hanging hair in 2D inside the head.
- A short sleeve or the end of a shawl: `arm.over`. A skirt that ends above the shins needs legs under it: `leg` with `bareLegs: true`. An open neck: `vNeck` + `throat`.
- Tables and stools fit themselves to the person (`fits`, `seatOf` in `stand.mjs`).
- Skirts, robes: `skirt` rings; the hem trails, twists and billows by itself. Loose locks: the head gets `past()` and lags behind.
- `faces`: the five moods, two states each (the face, its strongest moment). Look at them large, from 0, 40 and 85 degrees, before you go on.

- A one-piece (coat, robe): `seamArt` draws what runs on over the waist. Arms of children differ a lot (1.13 to 1.44 heads): run every move once with the new person.

## When you write a move
- `f = move.at(t)` gives `{ people, solids, track }`. `track` = where a walking person is, for the camera. `move.fast: true` = only sudden jumps count as POP, not speed. `move.locked(view)` = views (camera yaw) in which this move must not be shown.
- `reach(st, "L" | "R", point, { aim, palm, pose, swing })`: `swing` turns the elbow out. Where the arm hangs nearly straight, name the way of the elbow with `pole: [out, up, front]`, or it snaps. `within(st, S, reach)` stops a hand softly where the arm ends.
- `blendReach(st, S, from, to, u, { via, arc, aimVia })` moves a hand; `aimVia` is needed when the fingers turn right round on the way.
- A thing in one hand: `{ ...thing, by: "dad.R" }`. It is drawn directly under that hand and can never slip out. Big things (cup, pot, bowl) stay normal solids and are sorted by depth.
- An arm that hangs beside its own body is never cut (`scene()` keeps it whole, in front or behind). A leg that steps out takes the skirt along. Under a blanket only the hand comes out again.
- `st.on = bed.seat` for who sits on a bed, `bed.flat` for who lies in it; `st.covered = true` leaves out the legs under a blanket.
- `smallArm(P)` (`moves.mjs`, 0 to 1) = how short the arms are; hugs, meals and pairs come closer and lower by it. A child under a grown-up's arms: the child's arms go under.
- `move.after(st, push)` runs when the cloth has swung. Hands beside a skirt or a long coat use `after: freeHands` (`moves-ground.mjs`); a hand fixed before that ends up inside the cloth again.
- A value that follows the cloth changes in steps: take the mean of the moments around, plus their spread.
- A long handle in both hands: `long: true` (broom, shovel). A folded forearm behind the body is left out by itself.

## When you film them
- `call`: from the front, at most 15 degrees to the side, or a hand covers the mouth. `behind`: turn the camera to the child's side. `wake`: from the long sides of the bed.
