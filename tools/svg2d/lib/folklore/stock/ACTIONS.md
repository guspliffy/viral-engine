# Folklore stock cast: approved actions (actions.mjs, 9 Dec 2026; gates passed on proof/board.mjs)

`const A = actor(person, { dir: 1 | -1 })`; each action returns a clip `{ name, dur, at(t) }` that starts and ends in A's rest
stand (upright, yaw 35 x dir, x 0), so clips chain with no seam. `play(t, ...clips) -> { pose, yaw, x }`; draw with
`drawStock(person, pose, { x: restX + x * k, y: floor, k, yaw, on: "floor" })` and `logSurface({ id: "floor", ... })` once per frame.
Feet never slide: every stance change is a step (bridge), the body turns with its feet, a landing holds 0.12 s before the next lift.

| call | params (default) | persons | limits |
|---|---|---|---|
| A.stand(dur 2.4) | | all | upright rest (knees ~12), idle breath, blinks 1.1 / 3.6 s |
| A.walk(steps 2) | | all | step 0.45 leg (man 0.42); T child 22 f, adults 28 f, elder 36 f at step 0.25 + hem sway; out, step-turn, back |
| A.run(steps 2) | | child, woman, man | own arm pump (opposite the leg, elbow 95), lean 12, T child 22 f, woman 24 f, man 26 f; eases in 0.4 s; pose.cloth.run 1 |
| A.run (elder) | | elder | hobble 24 f, step 0.25, lean 14 on screen, free arm bent 100 at her side; never faster |
| A.reach(dur 2.6) | | all | screen-side arm to 0.97 of its length in the picture plane, 10 below shoulder height, open hand, head turns 15 |
| A.point(dur 3.0) | | all | screen-side arm, 20 above horizontal, head turns 25, ramp 0.75 s |
| A.turn() | | all | front -> 3/4 -> profile -> back -> front (stage 12 f, elder 18 f), feet step between stages |
| A.lookUp(dur 2.4) | | all | nod -18, torso back 4, expr lookUp (iris stays visible) |
| A.scream(dur 2.6) | | all | arms in a W via a straight arm, ramp 0.6 s, expr scream |
| A.sit(dur 4.2) | | all | seat at own knee height (A.seatW() = seat point), wrists on mid thigh, pose.cloth.sit; elder sits down in 1.5 s |
| A.kneel() | | all | man, child one knee (rise in two steps: rear foot in, then up); woman, elder both knees (1.6 s down); pose.cloth.kneel |
| A.hideFace(dur 3.8) | | all | hands up, fold layout over the face (fixed fold elbow), nod 10, near mitten peeks 0.12 |
| A.idle(dur 3, blinks) | | all | upright 3/4 stand with blinks (identity swap, line-up) |
| A.strike({ seated, up (standing 8 f, seated 1.2 s), wait 0.2, back 0.6, seat }) | seated: false; X2: standing raise 8 f with the trunk 8 deg back + free hand 0.4 out, blow 6 f with the trunk 18 deg forward + front foot steps 0.4 + head +5, pose.lag beard / sleeve trail; seat = seat height hh (madman's basket 1.8) | man, elder | screen-side hand raised overhead (arm 0.85, up 1.2 s, swinging back and up), waits 0.2 s, DOWN to forward in 6 f on an arc round the shoulder (arm 0.97, a little below horizontal), holds 2 f, back to rest in 0.6 s; hand pose "hold", expr stern, nod +6; the stick or sword is drawn by `hold.mjs holdProp` (turn: true). `{ seated: true }` = sit down, strike, stand up (hold 0.4 s before + 0.5 s after). Painted Skin K2 |

Not approved: lying (use lie.mjs), an elder's sprint or jump. A new action is added here only after it passes limbgate +
armcheck/legcheck --every 0.1 on a proof board.

## Pose library (21 Dec 2026; people with `fine: true`, any yaw; proof/pose-board.mjs + `node tools/svg2d/poses-selftest.mjs`)

Look at the pictures first: `node tools/svg2d/lib/folklore/proof/poses-sheet.mjs <out dir>`; the header of each file has the usage.

| call | file | what for |
|---|---|---|
| `toPose(A, state, name, { yaw, side, hold, expr })`, `pose(A, name)`, `held(A, name)(t)` | poses.mjs | 47 poses. Chain: the next toPose starts at `c.at(c.dur)`; `"rest"` gets up again. Speed is limited to what people do, so give `dur` only for a reason |
| standing | | handsOnHips handOnHip crossedArms handsBehind wave beckon shrug think hush coverMouth handOverMouth handsOnCheeks coverEars pray bow clutchChest hugSelf shield armsOut protect holdUp handsHeld lookBack tired handsOnKnees |
| wall, door | | leanWall pressWall listenDoor pushDoor knock peek (`wall` = hh from the pelvis) |
| low | | crouch hide (closet, under a table) hugKnees cower crossLegged sitFloor kneel kneelUp beg kneelOne pickUp allFours |
| seat | | sit sitForward sitDespair sitTable (`seat` = hh) |
| `jump(A, state, dx)` | poses.mjs | crouch, leap, land |
| `runTo`, `runPast`, `runDeep` + `road` | run.mjs | running from the side, the front, behind, into the depth; jog, run, sprint; look back, skirt held, arms out. Use these, not A.run (kept only for old boards: its arms cross the chest from the front and behind) |
| `pair(A, B, name)`, `heldPair`, `drawPair` | pairs.mjs | holdHands hug hugChild hugWaist hideBehind comfort carry; pick the yaw so that the face that matters is free |
| `together(A, B, { gait: "walk" or "run" })`, `joinHands` | pairs.mjs | hand in hand on the move |

## Base v2 moves (11 Dec 2026; each passed limbgate + armcheck/legcheck --every 0.1 + contactcheck + facecheck at 0 on its proof board)

| call | file | what it fixes | proof |
|---|---|---|---|
| turnTo(A, from, toYaw, { via: "front" \| "back", dur }) | stock/turn.mjs | turns through every 3/4 band, head leads 0.1 s, feet step; never set a yaw jump by hand (Kuchisake S07) | proof/turn-board.mjs; `yawSnap()` flags a yaw jump > 15 deg with no cut |
| reachTo(A, state, side, target(t), o) | stock/hold.mjs | the grip follows a moving point (latch, bar, handset); leans, then steps when out of reach (HoG 16, Kuchisake S08/S19/S26) | proof/hold-board.mjs |
| holdProp(person, pose, at, side, prop), carry(A, clips, side, prop) | stock/hold.mjs | a prop drawn from the hand's own grip every frame, through walk / turn / sit | proof/hold-board.mjs |
| walkTo(A, from, x1, o) | stock/feet.mjs | walks to a lane spot and stops; planted feet never slide (HoG 17b, Rawhead 4b) | proof/feet-board.mjs; draw the floor shadow at `shadowX(state)` |
| onSurface(src, offset(t), o) | stock/feet.mjs | a body carried by a moving surface (cart, deck, floorboard) moves with it, feet locked | proof/feet-board.mjs |
| stairs(A, { rise, run, n, dir }, o) | stock/feet.mjs | one step per tread, feet flat on treads, pelvis follows, optional rail hand (Rawhead 22a) | proof/feet-board.mjs |

## Life in the movement (21 Dec 2026; proof/life-board.mjs, `node tools/svg2d/life-selftest.mjs`)

| call | what it fixes | limits |
|---|---|---|
| `live(person, f, { seed, listen, pin, amount, idle })(t)` (life.mjs), f = `(t) => play(t, ...clips)` or any state function | stiff motion: eyes and head lead, trunk and free arms swing past and settle, skirt / plait / beard trail, a listener turns, nods and shifts weight | wrap every person of a shot once, outside draw(t), each with its own `seed`; feet, spot and holding / touching / resting hands never move; not for strike, lie, hammock, embrace |
| `chain(t, { root, aim, len, bend, wave })`, `follow(g, t)` (life.mjs) | a monster's back, neck, tail or tentacle that turns as one stiff bar | returns points + angles; the creature file draws on them |

## El Silbón moves (11 Dec 2026, K3; each passed limbgate on its proof board; armcheck / legcheck --every 0.1 and facecheck as noted)

| call | params (default) | persons | limits |
|---|---|---|---|
| A.earCup(dur 3.6, { yaw, side "near", behind 0.35, wristY 0.3, roll 1 }) | yaw: front 0 / 3/4 (rest 35) / profile 90 (capped 82) | all | one hand cupped behind the ear on hideFace's path (in 1.3 s, hold, out 1.3 s), mitten palm forward, head roll 8 toward the hand, lean 4, expr calm; a yaw other than the rest yaw adds a 0.45 s step in and out; proof/hammock.mjs shot earCup; child ARM_RATIO 1.34-1.38 (limit 1.33) in 5 blend samples, elder clean |
| A.crawl({ cycles 2, rim, from 0, down 1.7, up 2.0 }) | rim: true or (t, state) -> [x, y] | child only, profile only | down to hands and knees, kit crawl (20 f a cycle, 0.5 hh a cycle, trunk level 1.5 hh, feet trail back), up; skirt pools over hips + knees; the near hand straight on the rim (0.97 of its arm); ends at x = from + clip.D (1.0 for 2 cycles); proof/crawl.mjs; FOOT_BACK / FOOT_UP in the two foot-turn transitions (0.2-0.3 s) |
| hammockSit(A, H, t, o), hammockLie(A, H, t, o), drawHammock(person, H, s), hammock(a, b, load, o) | see the usage header of stock/hammock.mjs | child (seat 1.9, feet 0.5 off the floor), elder (seat 1.5, feet flat), lie: any | sits IN the cloth (pelvis on the dent), near hand on the rim, swing 3 deg as one; getting off: load 1 -> 0 in 8 f, empty swing 6 deg dying over 45 f; proof/hammock.mjs |

## Jersey Devil / Leeds moves (11 Dec 2026, K3; proof/leeds-moves.mjs; limbgate PASS with intended lines, armcheck / legcheck --every 0.1 + handcheck + contactcheck + facecheck.mjs read)

Every row below is a clip on a held sit or kneel (the stock sit / kneel are the base: feet, pelvis, cloth). Options all of them take: `down` (true: sit / kneel down first), `up` (true: get up at the end), `yaw` (rest 35 x dir; 90 x dir = profile; sit / kneel are never front-on), `expr`, `keep` (true: end in the pose, for the next clip). `down: false` / `up: false` chain clips with no stand between (`play(t, A.rockBundle(4, { up: false }), A.handToMouth(3, { seated: true, down: false }))`); a chain must keep one `yaw`. `clip.hold = [t0, t1]` = when the overlay is fully on.

| call | params (default) | persons | limits |
|---|---|---|---|
| holdBoth(A, state, at, prop, { target, near, t, t0, ramp 0.4, log, reach: { lean, step false, t1 } }) | hold.mjs; prop = holdProp's spec + `grip2: [gx, gy]` (px at prop.k 1, SCREEN: flip x for a figure facing left); target(t) = [x, y] hh, the near hand's grip | all | returns { state, pose, x, y, rot, svg, far }: draw the person with `pose`, the prop with `svg` (or before it); both grips land on the prop (near by reachTo, far by a second reachTo on grip2), both log (`id` and `id~`); a grip beyond 0.97 of the arm falls short; step false (the feet stay under the caller's x); log: false while the hands let go |
| A.rockBundle(H 4, { lean 8 }) | on a sit | all | both forearms level in front of the belly (wrists 0.28 apart, mittens "open" under the blanket), body rocks fore and aft 4 deg every 2 s (60 f), head nods 12 down; `clip.cradle(t)` = [x, y] hh of the bundle (draw the blanket there); the cradle sits at belly height, not on the lap: an upright woman cannot reach her lap with the arms |
| A.handToMouth(H 3, { side "near", seated false, dx, wristY 0.72 }) | stand, or on a sit (`seated: true`) | all | one arm of hideFace: the hand comes up the chest, the fold layout puts the mitten on the mouth (eyes clear: facecheck 0), in 1.2 s, out 0.9 s; front / 3/4 / profile standing, 3/4 + profile seated; front view crosses the midline (CROSS), profile the forearm foreshortens (ARM_RATIO), as earCup |
| A.fallBack({ lead 1.2, fall 12 f, stay 1.2, recover 0.8 }) | kneel (child one knee) | CHILD, profile only | `lead` hold (holdBoth here: `clip.marks = { kneeled, fall, down, up }`), then 12 f: hips back over the heel (thigh 12 -> 62 deg), trunk 70 deg back, head nods up 40, elbows land on the bed behind her (forearms along it), `stay`, `recover`; the knee stays planted; needs room behind her (about 3.5 hh) |
| A.openArms(H 3, { out 0.5, below 30, reach 0.85, keep }) | on a kneel | woman, child | both arms ahead in the picture (toward the side she faces, 30 deg below level, 0.85 of the arm), mittens open, torso 6 deg forward; ramps 0.6 s; the aim is set in the picture, not the body frame, so a 3/4 view keeps the arms off the camera axis |
| A.lapHold(H 4, { head: [x, y] \| (u) -> [x, y], size 1.8, neck +1 \| -1, from "open", lean 8 }) | on a kneel | woman (any) | his head's centre as a TARGET (world lane hh, y above the floor; omitted: `clip.lap()` = a point on her thighs) and its long axis `size` (hh): the near mitten goes over his neck (0.35 size toward the neck, 0.3 size up), the far mitten on his poll (0.12, 0.33), by reachTo; her head nods 22 and rolls 20 toward him, the trunk rocks 3 deg every 2 s (60 f); `from: "open"` continues openArms { keep: true }; draws no head |
| headInBed(t, { ..., arm: { to: [x, y] px, side, t0 2, up 1.2, hold 1, down 1.2, u, reach 0.95, sleeve } }) | layers.mjs | woman (blouse); child plait hair does not draw in headInBed (stock) | one arm rises from under the quilt (shoulder 0.9 hh past the chin) toward `to` and back; the elbow bends away from the head, side fixed by the final line; the hand stops at `reach` of the arm; the bump on that side is dropped; logs its arm + hand; nothing drawn at progress 0 |

| embrace(F, K, t, { phase, yaw, head, head0, travel }), drawEmbrace(father, girl, s, at) | stock/embrace.mjs (usage header there) | F = man, K = child | the father kneels (stock one-knee kneel) and holds the girl: phases kneel 1.8 s (she steps in) / clutch (hands ON her back, chin on her head, any length) / headUp 0.4 s (head rests on his shoulder) / stroke 2.9 s (2 x 18 f) / walk (he stands, she is on his hip, he walks away: BACK view, k <= 40); yaws 35 / -35 / 90 / -90 / 180 / "overShoulder" (155, close k ~150), mirrored pair, no front view; returns both poses + contact points + draw order; proof/embrace.mjs; armcheck at 0.1 s: 10 one-frame elbow flips of 60-93 px (headUp, stroke end, walk stand-up), see the proof notes |
| leanOver, rowSeat, stiffSit, ripRope, clawSand, lyingPair, thrownPair, pullArm, giveArm, kneelTo | stock/boat-moves.mjs (usage header there) | A = actor(person) | in a boat: lean over the side, row, sit stiff, rip a rope away; on the sand: crawl, lie side by side, a pair thrown through the air; standing: pull on an arm, give an arm, kneel down to a child |

## Jorōgumo lying moves (11 Dec 2026, K2; limbgate PASS, armcheck / legcheck / facecheck 0 except as noted, contactcheck 0)

| call | params (default) | persons | limits |
|---|---|---|---|
| lieSide(A, t, o), drawLie | o: dir, edge, footDx, lids fakeSleep / slit, pulses, slide, sink, wake, grabAt (see header) | child (girl) | on a rock, rolled -90; foot in water; wake sits up with shout; armcheck CROSS girl.R intended (lying arm along the body); proof/lie.mjs |
| futonLie(A, t, o), drawFuton | o: view side / above34 / feet / above, pillow, eyes shut / open / look, sitUp (14 f), wallSit, axe, doze, wall | man, child, elder | quilt drawn here; wallSit / axe / doze only side + above34; headcheck HEAD_TILT 87 deg in the feet view is intended (neck foreshortened to a few px) |
| dragFeetFirst(A, t, o), drawDrag | o: speed, reverse, reverseAt, revDur, handsAt, cut (see header) | child | prone, straight legs; claw 8 f a hand; hands carry touch for facecheck; limbgate HAND_SIZE intended (stock child fist 0.44 hh) |
