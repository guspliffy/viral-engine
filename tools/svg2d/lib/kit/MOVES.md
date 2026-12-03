# Kit moves (PR 1)

One row per move: where it came from, the Sol items it carries, its status (SPEC.md "Harvest honesty") and its motion-sheet shots
(`tools/svg2d/scenes/kit-moves.mjs`, render `out/kit/kit-moves.mp4`, strips `out/kit/strips`). Every move is `SHEET-PENDING` until its
sheet passes Sol on the kit; only then `PROVEN (date, Sol round)`.

A note on the sources: the Sol fix lists of Bloody Mary, Crime Walls and Crime Villisca are NOT in the repo (only Perchta `SOL-R1/R2.md`
and El Coco `SOL-R1/R2(-DONE).md` are). For those three the items below are the FIX numbers the code comments cite; nothing could be
checked as CONFIRMED, so they cannot be plain HARVESTED.

| move | harvested from | Sol items carried | status | sheet shots |
|---|---|---|---|---|
| `stand` | crime-walls.mjs `person` (shoes on the floor line first, then legs, hips, torso; idle breath) | none found for Walls (list not in repo) | HARVESTED-PARTLY (source rig only, no Sol list to confirm; the 3.4 s breath, blink pulse and contra weight shift are new numbers from SPEC) | `stand-front`, `stand-side` (+ the first frames of every walk / reach / turn shot) |
| `walk` (gaits run, quiet, shut, back) | legend-mary.mjs `GAITS` + `gaitAt`, ported as it was (numbers, comments, Sol r2 fixes), L = the set's hip height | Mary Sol r1 FIX 5 / 6 / 24 and r2 FIX 4 / 5 / 7 / 16 (as cited in the code; list not in repo). Perchta FIX 6 (glide in a held mid-step pose: alternating plants; R2 says NOT FIXED R1-6) and FIX 28 (shadows creep with no stride, MINOR). El Coco FIX 9 (PARTLY: feet hidden under the hem, no visible contact) | HARVESTED-PARTLY (Perchta FIX 6 left open in R2, El Coco FIX 9 PARTLY, Mary's list absent). The run gait is ported, unit-tested and on the sheet (`walk-run-side`) | `walk-quiet-side`, `walk-quiet-side-demo`, `walk-quiet-34`, `walk-shut-34`, `walk-back-side`, `walk-run-side` |
| `sitToStand` (up / down) | crime-walls.mjs `person({ pose: "chair", seat })`: seat height drives the hips, knees forward over the feet | none found for Walls (list not in repo) | HARVESTED-PARTLY (seat idea only; the three phases, the arc and the push on the knees are new from SPEC) | `sit-up-34`, `sit-down-side` |
| `reach` / `handOver` | villisca `ik2` rule ("a reaching arm is as long as the hanging one", the arm stops short, never stretches) in `skeleton.mjs ik2`; contacts.mjs `gripTarget` / `heldProp` for the grip; no HAND_SNAP (the hand opens until the grip point is within 0.12 hand lengths) | Villisca arm items (list not in repo). Perchta FIX 4 (a bowl jumps from Leni's hands to Perchta's waist: both touch the same prop in the transfer; R2: not in the NOT FIXED list) and FIX 19 (a prop appears at its place too early) | HARVESTED-PARTLY for `reach` (Villisca list absent). `handOver` is NEW (no source function; Perchta FIX 4 is the item it answers) | `reach-side`, `reach-short-side` (the arm stops short on purpose: REACH_SHORT is expected), `handover-side` |
| `lieInBed` | legend-perchta.mjs `pillowSepp` (on his back, head rolled 30 deg and sunk) and the legend-coco.mjs quilt grip (both hands gripping the quilt edge) | Perchta FIX 13 (R1: a gap across Leni's lower face, quilt and braid stacked in front; not in the R2 NOT FIXED list, but it is a layering item of the board, not the pose). El Coco FIX 19 (FIXED: cuffed sleeves and arms run into the quilt edge) and FIX 26 (FIXED: larger quilt, cuff and shoulder breath; exhale at the lips). El Coco R2 STILL 15: PARTLY (no full lie-down move) | HARVESTED-PARTLY (El Coco R2 STILL 15 PARTLY; the peek and the head sink are new) | `bed-peek` |
| `turn` | none: new from SPEC | Mary Sol r2 FIX 6 (shoulders turn against the hips; list not in repo). El Coco FIX 5 (FIXED, but "the flip of his body at the turn is still one visible pop") | NEW (the order head, chest, hips and the two steps are new; no source function) | `turn-0-180`, `turn-0-45` |
| `layer`, `blend` | none: new | none | NEW | used by the selftest; no sheet shot |

## Where the code deviates from the spec's numbers (and why)

- The IK cap is 0.995 of the limb, which is a bend of about 11 deg, so no target can be an "8 deg" elbow or a "6 deg" knee: the moves
  floor an elbow at 14 deg and drop the pelvis until no leg is past 0.985 of its length (`fitRoot`). The selftest asserts that no move
  ever lists a limb as `short`.
- `sitToStand`: `feetZ` (0.55 hip) is capped to what the legs can reach from the seat, so the feet may sit a little nearer than 0.55 hip.
- The pose has one extra field, `twist` (chest yaw against the hips, deg): the walk's "chest yaw from yaw" and the turn's "chest follows"
  need it. `pose.yaw` is the hips' yaw.
- `turn` sets `pose.yaw` to the hips' ABSOLUTE yaw (put `at.yaw = 0`) and counter-turns planted feet in figure space, so they stay
  still in the world. The selftest compares planted feet in the world frame.
- A child's set has a real neck (shoulder 4.35, neck base 4.45, head centre 5.1); no `hidden` workaround any more.
- A resting foot's ball is 0.47 foot ahead of the pelvis (`bz0`): ball z = 0 put the ankle behind the hip, so every stand leaned with bent knees.
- `sitToStand`: seat = the set's knee height, `feetZ` default = seated hip z + 0.55 hip (the spec's 0.55 hip read as an absolute z put the shins 32 deg off vertical), dur 1.8.
- `lieInBed` sets `pose.legPole` (knees fall outward) so the knees do not tent the quilt in a side view.
- Sheet scale: walks k 110 (run 80), one figure crossing the frame; sits 140 / 90; reach, turn and stand 190 / 120. The run's wrist moves 64 px in 1/12 s at k 80 (limit 60): an expected ARM_POP in the selftest.

## Fix log (character-kit.md section 7)

One row per bug fixed in the kit, newest last: date, video, item (Sol r1 #n, a check, Fable, Jonny), what was wrong, what
changed, the guard (selftest case or sheet shot). Kit 1 sheet review fixes (3 Dec) are in the PR #465 commits.

| date | video | item | wrong | changed | guard |
|---|---|---|---|---|---|
