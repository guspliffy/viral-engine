# Stock animals (23 Dec 2026): dog, cat, crow, owl, hen, rooster, chick, small birds, gull
Ordinary animals for any film, in the look of the 22 Dec folklore films (thick ink line, flat fills, one shade, one light). Monsters never come from here.
Animals are 3D skeletons in cm drawn flat, so every yaw works, a turn is a real turn, and a foot on the ground never slides.
```js
import { animal, flock } from "./folklore/stock/animals/index.mjs";
const dog = animal("dog", { look: "village", x: 200, y: 1560, k: 8, yaw: 90, script: [      // k = px per cm; x, y = the ground under it at the start
  { at: 0, do: "trot", dist: 60, enter: true }, { at: 1.3, do: "sit" }, { at: 2, do: "bark", n: 2 }, { at: 3, do: "look", yaw: 0 }] });
resetIds();                                    // once per frame, as for the people
svg += dog.svg(t);                             // with its ground shadow; dog.svg(t, { shadow: false }) on a rail, branch or in the sky
const { head } = dog.at(t);                    // screen points: four legs head, nose, mouth, top, neck; birds head, beak, top, back, feet, wing
```
- `yaw` as for the people: 0 faces us, 90 screen right, -90 left, 180 from behind. `tilt` 8 = how far the camera looks down.
- `coat: { fur: "#...", white: "#..." }` changes any colour of the look (shades and lights follow). `build: { legs, body, chest, tail, head, neck, size ... }` = multipliers. `size` = whole animal.
- `light: { from: -1 | 1, col, a }` = a rim light; `flat: "#1c1a30"` = a cut-out in one colour. `mood: "scared"`, `still: true` (no idle head moves), `seed` (two of the same never move alike), `start: "sit"` (posture at t 0).
- Standing cm: dog 62 at the head, cat 32, crow 31, raven 41, owl 38, hen 40, rooster 53, chick 14, sparrow 13, dove 28, gull 34. A person of 6.5 heads and 170 cm: k = 6.5 * person k / 170.

| kind | looks |
|---|---|
| dog | village, collie, hound, guard, terrier |
| cat | tabby, black, ginger, white (calico), grey. The Rawhead cat stays in `cat.mjs` |
| crow | crow, hooded, raven |
| owl | barn, tawny, white, horned |
| hen / rooster / chick | brown, white, black, speckled / red, white, black / yellow, brown |
| small | sparrow, robin, blackbird, dove, pigeon |
| gull | gull, young |

## Script: `{ at, do, ... }`. Postures stay until the next one, ways move it, gestures come and go on top (`dur`, `in`, `out` in seconds)
| | dog and cat | birds |
|---|---|---|
| postures | stand, sit, lie, sleep, cower, sniff, eat; dog growl; cat arch, stalk | stand, perch (toes grip), alert, sit, sleep, cower |
| ways | walk, trot, run, turn, back | walk, run, hop, turn, fly |
| gestures | look, lookUp, lookDown, tilt, ears, start, yawn, shake, tail, lash; dog wag, pant, bark, howl; cat hiss, meow | look, tilt, peck, drink, call, preen, shake, ruffle, flap, spread, start, tail |

- Ways: `dist` cm, `turn` deg (+ = to its left), `speed` 1, `dur` instead of speed, `enter: true` = already moving at the start, `exit: true` = keeps going. `keep: true` = go on in the posture (cat backs away arched).
- `look`: `yaw` = a direction in the picture (0 = at us), `deg` = from its own nose. Owl: `deg` up to 180, `slow: 0.7` = seconds for the turn.
- `fly`: `dist`, `up` (height of the place it lands on, cm), `arc` (extra height on the way), `perch: true` (grips after landing), `enter` + `from` (height it comes from), `exit` (gone), `glide` 0..1, `beat` 1. A landing at X: start x = X - dist * k * sin(yaw).
- `call` is the bird's own: crow caws with its whole body, rooster crows, owl hoots (`screech: true` = open beak), hen clucks, small birds sing, gull mews. `n` = how often.
- `flock({ kind, n, x, y, w, h, k, dir, speed, col, seed })` -> svg(t): far birds that cross the sky as cut-outs.
- Not in the base: horse = Faxi in `../../cast/faxi.mjs` (Dark River; side, whole, leap, standing), bats, goats, rats.

## Check
`node tools/svg2d/lib/folklore/stock/proof/animals-check.mjs [kind]`: every move, no browser, under a minute a kind (run kinds side by side). SLIDE, REACH, SINK, POP, NAN must be 0.
A new move or build goes into `MOVES` (index.mjs) first, then the check, then a strip looked at enlarged. Clip of all of them: `proof/animals-board.mjs`.
Files: `kit.mjs` camera, outlines, footfalls; `four.mjs` + `four-moves.mjs` dog, cat; `birds.mjs` + `bird-moves.mjs` birds; `log.mjs` leg log.
