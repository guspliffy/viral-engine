# Folklore stock cast: approved actions (actions.mjs; DRAFT, gate not yet passed: see builder 4b report)

`const A = actor(person, { dir: 1 | -1 })`; each action returns a clip `{ name, dur, at(t) }` that starts and ends in A's rest
stand (yaw 35 x dir, x 0), so clips chain with no seam. `play(t, ...clips) -> { pose, yaw, x }`; draw with
`drawStock(person, pose, { x: restX + x * k, y: floor, k, yaw, on: "floor" })` and `logSurface({ id: "floor", ... })` once per frame.

| call | params (default) | persons | limits |
|---|---|---|---|
| A.stand(dur 2.4) | - | all | idle breath, blinks at 1.1 / 3.6 s |
| A.walk(steps 2) | | all | step 0.45 leg (stride 0.9 leg); T child 22 f, adults 28 f, elder 36 f at step 0.25 + hem sway 0.06; out, step-turn through the front view, back |
| A.run(steps 2) | | child, woman, man | kit run gait, T child 14 f, adults 16 f, step 0.42 leg; pose.cloth.run = 1 |
| A.run (elder) | | elder | hobble: 24 f, step 0.25, lean 14, far arm bent 100; never faster |
| A.reach(dur 2.6) | | all | near-side arm, target 0.9 (ua + fa) ahead at chest height, lean 12 |
| A.point(dur 2.6) | | all | far (screen-side) arm, 20 above horizontal, 0.97 (ua + fa), head turns 25 to it |
| A.turn() | | all | front -> 3/4 -> profile -> back -> front, stage 12 f (elder 18 f), kit turn (head leads) |
| A.lookUp(dur 2.4) | | all | nod -18, torso back 4, expr lookUp |
| A.scream(dur 2.6) | | all | nod -12, shoulders up 0.06, arms in a W (upper arm 10 out, forearm 60 up), expr scream |
| A.sit(dur 4.2) | | all | seat at own knee height (A.seatW() = seat point, world hh), wrists on mid thigh, pose.cloth.sit |
| A.kneel(dur 4.4) | | all | man, child one knee; woman, elder both (elder down in 24 f); pose.cloth.kneel; no staff |
| A.hideFace(dur 3.4) | | all | hands up, then pose.fold both arms (dx -0.1, dy rises 0.69 -> -0.06), nod 10, peek 0.12 near mitten |
| A.idle(dur 3, blinks) | | all | stand at 3/4 with blinks (identity swap) |

Not approved (DESIGN 4): elder run or jump, crossed arms, hand on hip, hands behind back, hugging, carrying, floor sit, lying, front-on sit / kneel.
