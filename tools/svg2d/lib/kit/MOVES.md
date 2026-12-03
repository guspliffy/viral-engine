# Kit moves (PR 1 and PR 2)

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
| `kneel` (down / up, both / one knee, `lean` = kneelOver) | legend-yuki.mjs `kneelOver` (the pose idea: torso 40-55 deg, palm flat on the floor ahead of the knees, head up); the source is a hand-drawn SVG figure, no skeleton to port | Yuki Sol r1 FIX 2 (CONFIRMED: kneelOver large in the foreground), FIX 6 (CONFIRMED: planted hand with a visible wrist and sleeve), FIX 10 (PARTLY: palm flat to the floor, wrist visible; knees and feet still had no contact seed, the palm drifted slightly) | HARVESTED-PARTLY (FIX 10 PARTLY: the kit answers it with logged knees and palms that never move while planted; SHEET-PENDING) | `kneel-down-side`, `kneel-over-34` |
| `crawl` | legend-yuki.mjs `crawlPose` (the diagonal gait, knees under the hips, head up, hand reach); its numbers are 2D cm keys, the kit builds it as a 3D four-point stance | Yuki Sol r1 FIX 43 (PARTLY: kneel pose matched, first planted hand not exact), FIX 44 (PARTLY: phase tied to the distance, chest lower, "the torso still reads stiff"), r2 FIX 44 (PARTLY, still the stiff rig); r3 note: planted hands and knees computed from the stride | HARVESTED-PARTLY (FIX 44 is open: the new spine bend, roll and head bob are the answer, SHEET-PENDING) | `crawl-side`, `crawl-34` |
| `climbStairs` | crime-setagaya.mjs `climbLegs` + `leg3` (S12: two key poses, the swing foot lifts first, travels, comes down, the planted foot rolls its heel up) | Setagaya Sol r1 #2 (knee clearly bent) and #16 (each foot plants on each step, no skating past the nosings): the Setagaya Sol list is NOT in the repo, only the numbers the code comments cite | HARVESTED-PARTLY (list absent, SHEET-PENDING) | `stairs-up-side` (with a rail), `stairs-down-34` |
| `climbOver` | crime-bus.mjs `climbOut3` is a scenic set + a hand-drawn rescue card, no body rig to port | none in the repo | NOT BUILT in PR 2: the lowest priority, left out (each stage needs hands, a knee and a foot planted on a ledge with the hips on two circles at once; it would not have reached the quality of the others in one pass) | none |
| `hagWalk` | legend-perchta-hag.mjs `gaitState` (the numbers, converted from cm by hip / 104) + the foot-frame idea (`footFrame`: heel back at the lock point, pitch about it) | Perchta Sol r1 FIX 6 (a glide in a held mid-step pose; R2 says NOT FIXED), FIX 28 (shadows creep with no stride, MINOR) | HARVESTED-PARTLY (FIX 6 open in R2: the kit's feet slide back at the floor's speed, alternating plants, SHEET-PENDING) | `hag-walk-side` |
| `stumble` | none: new (on `walk`) | none | NEW | `stumble-side` |
| `fall` | none: new (ends in `crawl(0)`) | none | NEW | `fall-side` (then the crawl) |
| `recoil` | none: new (Yuki r1 FIX 41 "his recoil starts 0.35 s later" is the story beat, not a rig) | none | NEW | `recoil-34` |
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

## PR 2: where the code deviates from the spec's numbers (and why)

- `kneel`: with fixed bones the shin lies along the floor (a toe-tucked ankle is 0.54 hh up, the knee 0.12), so the knees land 1.6 hh AHEAD of the toes that stay planted, the hips travel about 2 hh forward and 2.8 hh down
  in 0.35 s, and the sit-back ends over the heels with the thigh nearly flat. At dur 1.2 the neck base moves 9 hh/s at its peak (over the headcheck limit at any readable k): the sheet runs `dur: 2.0`.
  `knees: "one"` cannot keep both balls planted AND the front foot flat (the knee is 3.5 hh from the front foot): the near foot steps back (lift, swing, plant on the toes) in phase 0.
- The pose has new optional fields (SPEC "Pose"): `roll`, `legPoles`, `contacts`, `feet.X.flat / on / kind`, `hands.X.dir`; `solve` uses `roll` and `legPoles`. A knee that has to land on a floor spot needs its pole: the leg circle has one point there.
- `crawl`: the swing foot keeps its forefoot flat (`flat`), a toe-trail at pitch 70 lifted with its knee; for the hunched sets (hag, elder) the pitch is 78 - hunch / 2 (at 78 - hunch the shoulders ride too high for the arm to reach the floor).
- `climbStairs`: defaults rise 0.5, run 0.75 as asked; the sole is 1.0 hh, so the sheet passes run 1.1. The rail hand is built from the rail's screen line (a sheet detail: the rail sits 4.0 hh over the nosings).
- `stumble`: `after = "gait"` is not built (see SPEC). The pitch (0.15 s) and the arms (0.3 s) are timed by me where the spec gives only the pitch; at k 100 the neck base is 21 % over the pop limit, the fingertip 0.2 %.
- `fall`: from stand the knees must land at the crawl's knee spots, so the left foot shuffles back 0.45 hh (0.05-0.35 s) and the topple (constant speed) is 11 hh/s at the neck: at k 65 the neck base is 17 % over the pop limit (the allowed fast moves are stumble and fall).
- `recoil`: the wrists come up over 0.5 s and come down at a constant speed in the settle (a 0.3 s ease popped over the limit); not in the spec.
- Sheet scale: kneel 120 / 150, crawl 100 / 150, stairs 110 / 120, hag 110, stumble 100, fall 65, recoil 130.

## Fix log (character-kit.md section 7)

One row per bug fixed in the kit, newest last: date, video, item (Sol r1 #n, a check, Fable, Jonny), what was wrong, what
changed, the guard (selftest case or sheet shot). Kit 1 sheet review fixes (3 Dec) are in the PR #465 commits.

| date | video | item | wrong | changed | guard |
|---|---|---|---|---|---|
| 2026-12-03 | kit sheet | director review | kneel-over-34 (47.33-47.58 s): the planting hand's fingers dipped under the floor line (the hand followed the sloping forearm), then snapped flat at the touch; the hanging-arm target of a low shoulder was also below floor + 0.1 | `kneel` lean: the wrist target never under PALM_Y; the hand direction `dir` eases from the forearm to flat over the last 0.25 s before the touch (and back over 0.25 s after the lift), fingertips clamped to stay over the floor, palm shape from half way; the touch is the first planted frame | selftest 2b: lean sampled every 1/60 s, 9 sets x down / up x dur 1.2 / 2.0: wrist >= 0.1, palm points >= 0, palm flat and no wrist jump at the touch |
| 2026-12-03 | kit sheet | director review | kneel-over-34: the far arm made a hook beside the head (elbow pole at shoulder height, wrist floating above the thigh) | far arm: wrist on top of the far thigh at 0.8 of the way to the knee (+0.22 hh), elbow pole below and behind the shoulder, hand lies along the thigh; near arm checked: its pole is outward at shoulder height, the elbow stays below the shoulder | selftest 2b: far elbow 0.3 hh below and behind the shoulder, far wrist within 0.45 hh of the thigh, past 0.6 of it |
| 2026-12-03 | kit sheet | director review | stairs-up-side: the rail line reads as cutting across the chest | the sheet draws the rail before the figure (behind the body); the holding hand is part of the figure and closes over it (checked on stills at 56.4 and 57.4 s: the rail runs behind torso and forearm, under the fist) | sheet shot stairs-up-side (order in the board: ticks, treads, rail, figure) |
| 2026-12-03 | kit sheet | director review | folklore needs slim bodies (SKIN-RULES Folklore) and the kit had only the normal sets | sets `slim`, `slimWoman`, `slimChild` (skeleton.mjs PROPS, SPEC table, widths armW 0.3 / legW 0.42 / neckW 0.28) | selftest: every move x the three sets (9 sets now); sheet shots `slim-walk-side` (3.5 s, three rows) and `slim-stand-front` (2 s); expected NECK_SHORT on slimChild (head centre - neck base = 0.55 hh) |
