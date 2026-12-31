# Kuchisake-onna: creature + people design (Fable, 10 Dec 2026)

Units: hh = one head height (stock unit). Frames at 30 fps. Arm points `{ o: [out, up, fwd] }`: `out` is positive
away from the body for BOTH arms. Sheet: `design/CODEX-PROMPT.md` -> `kuchisake-sheet.png`.

## 1. The woman (creature)

**Body: her own person file on the woman's contract, not a makeStock identity.** Start from the stock woman
(same head, face, mittens, limbs), change `prop`. Why: makeStock may not change a body; four of her moves are
not approved stock actions; changing the stock woman would touch every later video.

| prop | woman | her |
|---|---|---|
| H | 6.4 | 7.8 (x1.22; 1.95 m next to a 1.60 m woman, girl 1.25 m = 0.64 of her) |
| head centre / neck / shoulder | 5.9 / 5.3 / 5.14 | 7.3 / 6.58 / 6.4 |
| hip / knee / ankle | 3.2 / 1.75 / 0.26 | 4.05 / 2.2 / 0.28 |
| sw / hw | 0.56 / 0.36 | 0.54 / 0.34 |
| ua / fa / hand | 1.2 / 1.08 / 0.62 | 1.5 / 1.38 / 0.72 (fingertips 0.68 down the thigh) |
| armW / legW / neckW / foot | 0.24 / 0.34 / 0.22 / 0.85 | 0.22 / 0.30 / 0.20 / 0.90 |

Head: `oval` (w 0.78, chin 1.05), same size as the woman's: only the body is long. No hunch.

Colours: skin #f1d9c6 / #d9b9a6 · hair #15111c, shade #0d0a12, sheen #3d3560 · iris #2a1a22, eye white #f6f1e7,
lid patch #c98a8f, beauty mark under her left eye (0.03 hh) · mask #f4f2ec / #d6d0c4, weave lines #bdb6cc ·
coat #cdb68c / #a48d68 / #75634c, buttons #3a2a2a, buckle #d9a441, lining #8e2438 · stockings #2b2030 · pumps
#8e2438 / #5e1626 · lips #b8475a, slit line #3a1426, mouth inside #1c0f1c, teeth #efe6d0 · shears: blades #aeb7c4 /
#737d8e, edge #e8edf2, handles #23202b, pivot #d9a441 · candy #e8a02a, light #ffd879, edge #a8641a.
Coat is bone, not the legend's red: she is the palest thing under the lamp; the girl owns red and yellow.

- Hair: centre parting, straight fringe ending 0.06 above the brows, two curtains of 6 strands each to 4.2 hh
  (hip), blunt ends, 2 sheen lines per strand. It always hangs along gravity and lags the head by 4 f.
- Face above the mask is one band 0.26 hh high between fringe and mask: the eyes do all the acting. Eye 0.2 hh
  wide; smile = lower lid up 60 %, crescent.
- Mask (front): top edge 0.14 below the eye centres, bottom 0.06 below the chin, width 0.70 hh, corner radius
  0.05, 2 strings per side, weave grid step 0.035.
- Coat: hem at 1.1 hh (mid-shin), collar up to the jaw line, belt at 4.5 hh, 2 x 3 buttons, back vent 1.6 hh
  high with lining; hem swings 6 f after any stop.
- Shears: 1.6 hh long, blades 0.95, bows 0.42 (large) and 0.26 (small); open 55 deg, closed 0.

Face states (sheet middle row):
1. `smile`: crescent eyes, mask flat.
2. `stretch`: mask width 0.70 -> 0.78 over 12 f, lower edge bows up 0.05, 2 creases per side, grey grin line
   (#bdb6cc, 0.03 thick) from ear to ear through the gauze, cheeks push the lower lids up.
3. `grin`: mask a 0.14 band under the chin; lips 0.20 wide at 0.30 below the eye line; slit line 0.025 thick from
   each lip corner to x = +-0.37, 0.12 below the eye line.
4. `open`: gap 0.26 at the centre tapering to 0 at the ears, chin drops 0.16, 26 teeth up + 26 down, each 0.05
   long; no tongue, no gums, no red.
5. `confused`: head roll 38 deg, eyes round (lids full open, pupil 70 %), one brow +0.05, lips parted 0.04.

Phone sizes: any face-state shot has her head 330 px+ wide and each eye 110 px+; shears 220 px+ whenever they
act, 500 px in the snip close-up; a candy 70 px+ in the pick-up shot.

## 2. The people (makeStock)

**Girl, 8**: `makeStock("child", { owner: "girl", head: "round", hair: "bowl", face:
"toothgap", garment: "nightshirt", colours: { top: "#27306b", topS: "#1b214d", shoe: "#f2eff6" } })`.
The knee garment with bare shins is the nearest stock shape to a navy school dress. Add-ons the stock does not
have (each needs its proof on the board):
- Yellow school hat (#f2c21f / #c9971a): soft dome 0.5 hh high, brim 0.12 deep all round, 1.25 x head width;
  brim edge stays 0.10 above the brows so the eyes never go under it; bowl hair shows below it to the jaw.
- Red randoseru backpack (#d2243c / #a01829): 0.95 high x 0.8 wide x 0.5 deep on the back from the shoulder
  line down, flap to the bottom with one brass clasp (#d9a441), two red straps on the chest; in a run it bobs
  0.04 hh, 1 f behind the trunk.
- White sailor collar (#f4f2ec, one navy stripe) 0.3 deep on the shoulders; socks: none (bare shins stay).
- Candy cheek: a 0.12 hh bump on the screen-side cheek line, close shots only; it swaps side once in the last shot.

**Grandmother**: `makeStock("elder", { owner: "gran", head: "round", hair: "bun", face: "lines", garment:
"dress", palette: "moss", colours: { hair: "#b9b4ae", hairS: "#8f8a86", ribbon: "#3a2f45" } })`: grey bun with a
dark comb, moss house dress, cream apron (reads as a kappogi). No new slot. Moss stands off the brown wood.

## 3. Moves per beat

| beat | girl (stock) | grandmother (stock) | woman (creature only) |
|---|---|---|---|
| 0 lamp, bent | stand + blinks, candy cheek | | `bend` held, `snip` behind her back |
| "Am I pretty?" | stand | | `smile` -> `stretch` |
| run, next lamp | turn, run, stand, lookUp | | cut only: upright stand, coat hem still swinging 6 f |
| "yes", unmask | lookUp held | | `unmask`, `grin` |
| "Even like this?" | hideFace (mitten peek), back to stand | | `open`, shears arm down to 4.2 hh |
| "average" | stand | | `freeze` + `tilt` |
| chase | run; turn + reach (candies leave the open hand) | | `shadow` only, no run cycle |
| candies | run (off) | | `kneelPick` x5, count |
| home | run in, stand; then stand, back to us | walk, reach (the bar), turn, stand | |
| last shot | stand, cheek bump swaps side | stand | `doorShadow`, `snip` |

Creature moves (each on her motion sheet before use):
- `bend`: hinge at the hips 0 -> 82 deg, knees locked, back straight, neck up 60 deg so the face stays
  vertical; head centre lands at 4.5 hh = the girl's. Ankles 4.3 hh from the girl's, faces 0.6 hh apart. Near
  hair curtain hangs 0.15 behind the eye: face never covered. Free arm hangs straight down.
- Shears hand behind the back: hand on the spine 0.35 above the hip, blades up; in the bent side view they stand
  above her back line (we see them, the girl cannot).
- `snip`: 55 -> 0 deg in 3 f, hold 4 f, open in 10 f.
- `unmask`: screen-side hand to the cheek in 10 f, thumb hooks the mask top, down to under the chin in 8 f; hold.
- `tilt`: everything frozen on one frame; head rolls 38 deg in 5 f, creeps +4 deg over 45 f; hair is the only
  thing that keeps moving; one slow blink (8 f) at 30 f. Shears stay open at 55.
- `shadow`: flat #1a1730 at 80 %, her silhouette with hair and open shears, 3 x long, passes the girl's feet at
  1.6 x her run speed.
- `kneelPick`: both knees down in 15 f (the woman's kneel, faster), coat fans 1.6 hh, trunk 55 deg, hair on the
  ground, shears laid open by the knee. Per candy 24 f: pinch, lift to eye level, head tips 8 deg left / right
  alternately, into the cupped hand. After the last: freeze 20 f, head snaps up toward the house.
- `doorShadow`: on the lit paper (#f2d9a0) a shadow #2a2440 at 85 %. She is taller than the door: at first only
  coat and shoulders, the head above the frame. Over 40 f she slides down and bends until the head with its
  hanging hair enters the paper at the girl's head height; shears shadow rises beside it, open; `snip`.

Open questions (default in brackets): stock `nightshirt` carries nightwear detail that reads wrong as a dress
(default: add a child garment slot `school` on the same skirt rules) · no approved throw (default: reach + cut to
flying candies, no new action) · kimono collar for the grandmother (default: no, stock dress as is).
