# Character kit: build spec (director spec for the builders, 3 Dec 2026)

Design and why: `docs/rules/character-kit.md` (PR #456). This file is the HOW. A builder follows it line by line; anything
it does not say, ask instead of choosing. Code style: the svg2d libs (pure functions of t, no Math.random, no wall clock,
numbers rounded with `n()` before they go into SVG). English comments, short.

## Files

- `tools/svg2d/lib/kit.mjs`: the one import for boards: `export * from "./kit/skeleton.mjs"` etc.
- `tools/svg2d/lib/kit/skeleton.mjs`: proportion sets, bone lengths, 3D two-bone IK, `solve(pose, prop) -> joints`, projection.
- `tools/svg2d/lib/kit/body.mjs`: `drawFigure(ch, pose, at)`: draws the body from joints with the look and the skin, logs everything.
- `tools/svg2d/lib/kit/looks.mjs`: look adapters `LOOKS.legend`, `LOOKS.oldcel`.
- `tools/svg2d/lib/kit/moves.mjs`: the moves (functions of t -> pose), `layer()`, `blend()`.
- `tools/svg2d/lib/kit/skins.mjs`: `MANNEQUIN` (neutral test skin) and `DEMO` (one dressed demo pair) for the motion sheets only.
- `tools/svg2d/lib/kit/MOVES.md`: the moves list (name, harvested from, the Sol items it carries, status, sheet path).
- `tools/svg2d/scenes/kit-moves.mjs`: the motion-sheet board (TIMELINE, draw, probe).
- `tools/svg2d/kit-selftest.mjs`: the self-test.

## Units and spaces

- Figure space, unit = one head height (hh). Origin = the floor point under the pelvis at rest. +y up, +z the figure's
  forward, +x the figure's LEFT (so at yaw 0, facing the camera, +x lands on screen right).
- Placement `at = { x, y, k, yaw = 0, rot = 0, dz = 0, floor, owner }`: screen point of the figure origin, k = px per hh,
  yaw (deg; 0 = facing camera, 90 = facing screen right, 180 = back, -90 = facing screen left, 45 = 3/4 right), rot =
  whole-body roll in the screen plane about the pelvis (deg, + clockwise; 90 = lying), dz = floor-plane depth (screen px
  per hh of depth, as Mary's `dz`; 0 = pure side-on floor), floor = a contacts.mjs surface for the feet, owner = the name
  logs use ("mama").
- Projection of a figure point p = [x, y, z] (after the pose's own yaw is added to at.yaw = Y):
  `cx = x cos Y + z sin Y`, `cz = -x sin Y + z cos Y`, `sx = at.x + cx k`, `sy = at.y - y k + cz k dz`, then rot about
  the projected pelvis. depth = cz (bigger = nearer the camera). One function `project(p, at, yaw)` -> [sx, sy, depth].

## Proportion sets (skeleton.mjs `PROPS`)

Joint heights at rest, in hh. Bone lengths are FIXED per set and never change in any move (the selftest checks it).

| set | H | hip | knee | ankle | shoulder | neck base | head centre | shoulder half-w | hip half-w | upper arm | forearm | hand | foot (heel-toe) | hunch |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| adult | 7.0 | 3.6 | 1.95 | 0.28 | 5.75 | 5.9 | 6.5 | 0.95 | 0.6 | 1.35 | 1.2 | 0.75 | 1.0 | 0 |
| woman | 6.8 | 3.5 | 1.9 | 0.27 | 5.6 | 5.75 | 6.3 | 0.82 | 0.62 | 1.3 | 1.15 | 0.7 | 0.92 | 0 |
| child | 5.6 | 2.75 | 1.5 | 0.24 | 4.35 | 4.45 | 5.1 | 0.7 | 0.48 | 1.0 | 0.92 | 0.6 | 0.8 | 0 |
| elder | 6.8 | 3.5 | 1.9 | 0.27 | 5.55 | 5.7 | 6.25 | 0.88 | 0.6 | 1.3 | 1.15 | 0.72 | 0.95 | 14 |
| hag | 6.4 | 3.3 | 1.8 | 0.26 | 5.2 | 5.3 | 5.75 | 0.8 | 0.58 | 1.3 | 1.15 | 0.75 | 1.0 | 34 |
| tall | 9.5 | 5.0 | 2.7 | 0.36 | 7.9 | 8.05 | 8.75 | 1.1 | 0.7 | 1.95 | 1.75 | 1.0 | 1.3 | 0 |
| slim | 7.8 | 4.05 | 2.2 | 0.3 | 6.55 | 6.7 | 7.3 | 0.92 | 0.56 | 1.55 | 1.35 | 0.75 | 1.05 | 0 |
| slimWoman | 7.6 | 3.95 | 2.15 | 0.29 | 6.38 | 6.52 | 7.1 | 0.8 | 0.62 | 1.5 | 1.3 | 0.7 | 0.95 | 0 |
| slimChild | 6.4 | 3.2 | 1.75 | 0.26 | 5.15 | 5.28 | 5.9 | 0.72 | 0.5 | 1.2 | 1.08 | 0.62 | 0.85 | 0 |

The three `slim*` sets are the folklore people (SKIN-RULES "Folklore": slim bodies, longer limbs, smaller heads; added 3 Dec 2026, director review of the kit sheet). Their drawing widths are slimmer: `armW` 0.3, `legW` 0.42, `neckW` 0.28.

Thigh = hip - knee, shin = knee - ankle (so the leg is straight at rest). Spine: pelvis (hip height) -> waist (hip + 0.7)
-> chest (shoulder line) as two segments; hunch (deg) bends the upper segment forward at rest and pushes the head
forward. A board may pass its own set object with the same fields (a creature biped); widths for drawing (`armW` 0.36,
`legW` 0.5, `neckW` 0.32, `torsoDepth` 0.55, in hh) are fields too, with these defaults.

## Parametric bodies (9 Dec 2026, `bodyOf`; Jonny: "different body types, not just repetitions of 2-3")

`bodyOf({ base = "lean", ...fields })` (skeleton.mjs) returns a frozen prop object any `prop` accepts (same spec, same object).
Omitted field = the base's value; a given field is CLAMPED to `BODY_RANGE`, the range `node tools/svg2d/kit-bodysweep.mjs` proved
(every move of moves.mjs at yaw 0/45/90, every 4th frame, armcheck + handcheck + legcheck + the foot kinds of contactcheck: no finding
beyond 10 % over its limit that the base's same move does not have; bone-length kinds LEG_SHORT / LEG_LONG / ARM_SHORT / ARM_LONG are
reported apart). Fields: `heads` (H, head heights), `legs` (hip / H), `torso` (shoulder / H), `shoulders` (half width), `waist` (half width),
`hips` (bean width x of flush, <= 1), `arms` (x ua + fa), `hands`, `feet` (x), `chest` / `belly` (torsoDepth: the outline has one depth, so
the larger of the two is drawn; `chestDepth` / `bellyDepth` are stored for a later split), `posture` (hunch deg), `shoulderRoll` (deg, added
to hunch at 0.5), `limbs` (x armW and legW; `armW` / `legW` the widths themselves), `neck` (neckW), `neckLen`, `armSplit` (ua / fa),
`legSplit` (thigh / shin), `headSize` (the head is always 1 hh, so a bigger head = the body shrinks by 1/headSize). Joints derive from H and
the shares (head - neck >= 0.55). Presets: `lean` (= `talker`), `compact` (DESIGN-TALKER 1 and 5), six examples (tallThin, shortHeavy, broad,
stoopedOld, petite, longLegs) and the folklore bases (`folkBroad`, `folkSlim`, `folkChild`, four test presets) via `folkloreSpec`
(BASES-SPEC names -> fields; its header lists what has no kit equivalent). A new preset by name: `addBody(name, spec)`.
`node tools/svg2d/kit-bodysweep.mjs --sheet` draws the presets front / three-quarter / profile.

## Decisions of 3 Dec 2026 (director, fix round 1)

Elbow minimum bend 14 deg and `fitRoot` (the pelvis drops until no leg is past 0.985); pose field `twist` (chest yaw against the hips);
handover child + `pinch`; `peekAt`; sheet scales; dz = 0 on the sheet. A resting foot's ball is 0.47 foot AHEAD of the pelvis (the ankle
under the hip): ball z = 0 made every stand lean with bent knees. A child has a real neck (shoulder 4.35, neck base 4.45).

## Pose (moves return it; skeleton solves it)

```
{ root: [x, y, z]            // pelvis centre, figure space (rest: [0, hip, 0])
  yaw: 0,                    // added to at.yaw (a turn)
  pitch: 0, bend: 0,         // torso lean forward at the hips (deg), extra curl of the upper spine (deg); hunch adds to bend
  side: 0,                   // torso lean sideways (deg, + = to the figure's left), the weight shift
  head: { yaw: 0, tilt: 0, nod: 0 },   // relative to the chest (deg); clamp yaw to +-80, nod to -40..50
  feet: { L: { ball: [x, y, z], pitch: 0, planted: true }, R: {...} },   // pitch = heel up about the ball (deg)
  hands: { L: { at: [x, y, z], elbow: [x, y, z] | null, pose: "open", ang: null, holds, reach, touch }, R: {...} },
  breath: 0..1, blink: 0..1, expr: "calm", talk: 0..1,   // breathAmp (chest rise in hh, default 0.03), breathSh (shoulders, default = breathAmp); head.dy (the head bobs on the neck, hh, default 0)
  // optional, added in PR 2 (a move that does not use them leaves them out):
  roll: 0,                   // pelvis roll about the forward axis (deg, + = the left hip down); the shoulders roll with `side`, so a crawl rolls them opposite
  legPoles: { L, R },        // per leg: the point (offset from that hip, NOT mirrored) its knee bends toward; a knee that must land on a floor spot points at it
  contacts: { kneeL, kneeR, handL, handR },   // each { p: [x, y, z] contact point (knee: the floor point under it, joint KNEE_Y 0.12 above; palm: the palm centre, wrist PALM_Y 0.1 above and 0.35 hand behind), planted, on }; drawFigure logs them as feet (owner `${owner}.kneeL`)
}
// feet.X also takes: flat (a free foot keeps its forefoot flat: toe trail, stairs), on ("tread3": the surface the foot stands on, default at.floor), kind ("goose": a skin hook skin.foot(ctx) draws it, else the normal shoe)
// hands.X also takes: dir [x, y, z] (figure-space direction the fingers point; the hand is drawn along it, e.g. flat palms on the floor), holds ("rail")
```

Hand `at` is the WRIST target. `elbow` is a pole point the elbow bends toward (default: behind and out from the
shoulder, [side * 0.4, -1, -0.6] from it). Leg pole: the knee bends toward +z (forward), plus a little outward.
`solve(pose, prop)` -> `{ J, short }`: J = named joints in figure space (pelvis, waist, chest, neck, head, shoulderL/R,
elbowL/R, wristL/R, hipL/R, kneeL/R, ankleL/R, heelL/R, ballL/R, toeL/R), short = list of limbs whose target was out
of reach.

**IK (two bones, 3D, fixed lengths):** the Villisca rule, "a reaching arm is as long as the hanging one". If the target
is further than 0.995 (L1 + L2), the wrist / ankle stops on the line to the target at 0.995 (L1 + L2) and the limb is
listed in `short`; bones NEVER stretch or shrink. Elbow / knee on the circle, on the side of the pole (`pose.legPole`, optional, sets the knees' pole; the bed uses it so the knees fall outward). Write it once
(`ik2(A, T, L1, L2, pole)`), unit-tested in the selftest.

**Feet:** the ankle comes from the ball: heel-to-ball = 0.72 foot, ball-to-toe = 0.28 foot (Mary's lock point), ankle 0.25
foot ahead of the heel at ankle height; a planted foot with pitch keeps the ball and toe on the floor while the heel
rises about the ball.

## Drawing (body.mjs)

`drawFigure(ch, pose, at)` with `ch = { name, prop: "adult" | {...}, skin, look: "legend" | "oldcel" }` -> svg string.

1. `solve`, project every joint. Parts: far leg, far arm, torso + bottom garment, near leg, near arm, neck, head;
   "far" / "near" by depth of the limb's mid point. Sort by depth so a 3/4 or side view draws correctly; in a back view
   the head is still drawn last. A part a skin hook adds is drawn at the depth the hook names.
2. Legs: a tapered tube hip -> knee -> ankle (`look.tube`, widths legW at the hip, 0.8 at the knee, 0.55 at the ankle,
   x k), in the bottom garment colour (trousers) or the leg colour (under a skirt / robe); shoe from `shoe(view)`: side
   view = Mary's `SIDEF` profile (copy the 14 points), front = a rounded wedge, back = a heel cup; view from the foot's
   own yaw. The shoe is drawn after the leg.
3. Torso: one closed shape shoulderL -> shoulderR -> waist sides -> hip sides (widths from the set, foreshortened by
   yaw: the near half wider in 3/4, as Mary's K3 map), in the top colour. Bottom garment: `trousers` (legs in its
   colour, a crotch patch), `skirt` / `robe` (a shape from the hips to the hem height `hem` in hh, its hem points
   following the knee x positions so the legs move under it; robe = hem at ankle height).
4. Arms: ONE continuous sleeve tube shoulder -> elbow -> wrist (`look.tube`, armW at the shoulder, 0.85 at the elbow,
   0.7 at the wrist), sleeve colour to `sleeve` (1 = to the wrist, 0.55 = elbow, 0 = bare), skin colour after it. Hand:
   limbs.mjs `mittHand({ hand: wrist px, ang, scale, skin, pose, owner, headH })` with scale = hand x k / 280 and ang =
   the forearm direction (elbow -> wrist), or `hands.X.ang` when given; a `hold` pose takes `bar` like attachedArm.
5. Neck + head: limbs.mjs `attachedNeck({ base, head, rot, scale, jaw, owner, headH, headW, k: 1, view })` (it logs the
   head), then `skin.head(ctx)`. ctx = { x, y (head centre px), k, yaw (head yaw seen by the camera: at.yaw + pose.yaw +
   head.yaw), tilt, nod, expr, blink, talk, owner, look }.
6. Skin hooks (all optional): `skin.back(ctx)` (long hair, a cape behind, drawn first), `skin.over(ctx)` (collars, apron,
   belt, after the torso), `skin.head(ctx)` (head incl. hair), `skin.hand(ctx)` (replaces mittHand only for a creature;
   it must still call logHand). ctx for back / over also has J (projected joints, px) and depth.
7. Skin fields: `{ skinCol, top: { col, sleeve: 1 }, bottom: { kind: "trousers" | "skirt" | "robe", col, hem, legCol },
   shoe: { col, kind: "shoe" | "bare" | "boot" }, line }`.
   Talker options (9 Dec 2026, DESIGN-TALKER A1-A5, all default off, output unchanged without them):
   - `skin.cleanInk: true` (A2, oldcel only): every kit part (torso, limbs, pelvis, shoes, neck) gets an even outline, no wobble, no pressure, end taper 0.10; `ctx.clean` reaches `skin.hand` for `mitten({ ...c })`.
   - `skin.lineCap: [min, max]` px (A3): outer width = clamp(lineW * k, min, max) instead of max(2, lineW * k); `skin.innerW` (share of k) with `skin.innerCap` (default [2, 4.5] px) sets `look.lw`, the inner / default line.
   - `bottom.taper: [hip, knee, ankle]` (A1, trousers only): leg widths as shares of legW (default 0.88, 0.8, 0.55; the Talker 0.88, 0.82, 0.74).
   - `skin.neckInk: true` (A4): the neck stroke takes `skin.line` and its shade `skin.skinShade` (default the kit shade); `skin.neckShade` = shade patch opacity (default 0.55, 0 = none).
   - mitten options (A5, mitten.mjs header): `handW` (every local x times it), `fingerLines` (0 default; 1 = the middle line only; 2+ = three; open / relax / point, k >= 130) with `fingerCol`, `clean`; `thumbSep` was already there.
   - proportion set `talker` = `lean` (9 Dec final: 7.5 heads, hip 3.9, armW 0.36, legW 0.62, neckW 0.34, torsoDepth 0.5); `compact` 7.15 heads (see Parametric bodies).

**Logs (every draw, so every check works with no extra code):** `logArm` per arm (owner `${owner}.L` / `.R`, shoulder,
elbow, wrist in px, headH = k, handLen = hand x k, sleeveW, cuff, glove, midX, side = true when |sin yaw| > 0.85,
fore = projected / true arm length), the hand via mittHand (owner, headH, holds / reach / touch from the pose), the head
via attachedNeck(owner), each foot `logFoot({ owner: `${owner}.L`, at: ball px, planted, on: at.floor.id })` when
at.floor is given (with dz != 0, log the ball at the root's depth: sy - cz k dz, so the check compares with the floor
line). Nothing logs when the globals are not arrays (the limbs.mjs pattern), so renders are unchanged.

## Looks (looks.mjs)

`{ tube(axis, widths, fill) -> svg, shape(pts, fill) -> svg, line(pts, w, col) -> svg, ink, lw }`
- `oldcel`: oldcel.mjs `tube`, `shape`, `ink` (import them; do not copy).
- `legend`: flat fill + INK `#1a1328` stroke 2.2 px, smooth closed path (the legend.mjs `limb` style: build the outline
  from the axis normals, smooth it, one path).

## Moves (moves.mjs): `move(t, o, prop) -> pose`

Every move takes `t` in seconds from its own start and returns a full pose. `layer(base, over, w = 1)` overrides only the
fields `over` has (e.g. hands.R from reach on top of a walk), blending numbers and points by w. `blend(A, B, u)` for a
move-to-move transition (eased u over >= 0.25 s; feet that are planted in both keep A's position, so a blend cannot
slide a foot).

PR 1 moves (sources: read only the named ranges; find lines with `node tools/svg2d/apiindex.mjs --find <name>`):

1. `stand(t, o)`: idle breath (period 3.4 s, chest 0.05 hh, shoulders 0.03 hh), a pelvis sway 0.02 hh (period 5 s), blink at `o.blinks` times, weight on one leg
   (`o.contra` -1 / 1: hips 0.12 hh over the standing foot, `roll` 4 deg so the free hip drops, the free knee about 12 deg more bent than the standing one, `side` 2 deg the other way), feet planted
   0.25 hh apart (0.12 for a woman's / child's set), arms hanging with the elbows bent 8 deg and the hands at the thighs.
   Source: crime-walls.mjs `person` (the order: shoes on the floor line first, then legs, hips, torso).
2. `walk(t, o)`: PORT legend-mary.mjs `GAITS` and `gaitAt` exactly (numbers and comments, incl. the Sol r2 fixes) with
   L = the set's hip height; gaits run, quiet, shut, back. Gait forward = +z; feet balls from gaitAt's foot x, lift,
   pitch, planted; root z = gaitAt x, root y = hip + bob, `pitch` = lean, `side` from lat, chest yaw from yaw (shoulders
   against hips), arms swung by `arm` angles with `elbow` bend, hand pose `G.hand` or open. Options: gait, steps, gap,
   tune, plus `o.from` (start z). A finite walk ends with both feet planted (gaitAt does this; keep it).
3. `sitToStand(t, o)`: o = { seat (seat height hh, default the set's knee height: adult 1.95, the thighs lie flat), t0, dur = 1.8,
   dir = "up" | "down", feetZ (ball z; default the seated hip's z + 0.55 x hip: the shins stand about vertical) }. Sitting: hips on the seat ([0, seat + 0.05, -0.35 x hip]), knees forward over the feet, feet planted
   (they never move during the move). Phases of u = eased (t - t0) / dur: 0-0.35 torso pitches to 35 deg (head over the
   knees), 0.35-0.8 hips rise along an arc to over the feet, 0.8-1 the torso straightens to stand. "down" = the same
   reversed. Arms: hands to the knees from 0.2 to 0.6 (push), then hang. Source: crime-walls.mjs `person({ pose:
   "chair", seat })` (seat height drives the hips).
4. `reach(t, o)`: o = { hand: "R", target: [x, y, z] (wrist target, figure space) | grip: { px: [x, y], at } (a prop's
   grip point on screen: convert with gripTarget from contacts.mjs and the inverse projection at the shoulder's depth),
   t0, dur = 0.6, back = null (when to return), lean = 20 (max torso lean toward the target, deg), pose = "grip",
   prop }. Hand open during the way, its pose switches to `pose` only when the grip point is within 0.12 hand lengths
   of the target (no HAND_SNAP). Ease in-out; the shoulder leads by 0.08 s (pitch / side start first). Out of reach:
   lean up to `lean`, then the hand stops short (logged `reach`, contactcheck warns: that is right).
   `handOver(t, o)`: two figures, one prop: both reach to the meeting point, the prop's holder list is [A.R, B.L] for
   0.2 s, then [B.L]; A's hand opens after that. Returns { a: pose, b: pose, holder }. Use heldProp for the prop.
5. `lieInBed(t, o)`: on the back (at.rot = -90 or 90 is the board's job; the move gives the body pose in figure space):
   legs straight with knees 5 deg bent, arms on the quilt (hands at the hips), head rolled o.roll (default 30 deg) and
   sunk into the pillow; `o.peek` 0..1 curls the upper back up (bend solved per set, shoulders 0.4 hh above the lying pose, pelvis
   and waist stay on the mattress) and lifts the head (nod -30) to peek over the quilt, eased over 0.5 s. Source: legend-perchta.mjs `pillowSepp` (Perchta FIX 13) and legend-coco.mjs quilt grips (El Coco FIX
   19, 26): read those fix lines in storyboards/series/legend/perchta and el-coco SOL-R*-FIXES.md.
6. `turn(t, o)`: o = { from, to (yaw deg), t0, dur = 0.5 }: the head leads (starts 0.12 s earlier), the chest follows,
   hips last (Mary Sol r2 FIX 6: shoulders turn against the hips). Turns over 60 deg take two small steps in place
   (each foot lifts 0.06 hh and lands at the new stance); under 60 deg the feet pivot on the balls (planted).

PR 2 moves (built 3 Dec 2026, sheet shots in kit-moves.mjs; every number below is a default in `o`; all feet / knees / palms that touch a surface are logged with logFoot as `${owner}.L`, `.R`, `.kneeL`,
`.kneeR`, `.handL`, `.handR`, and a planted contact never moves while planted: the selftest checks knees and palms too, and that the joint IS at its contact):

7. `kneel(t, o)`: o = { t0, dur = 1.2, dir: "down" | "up", knees: "both" | "one", lean = 0, near = "R" }. From stand the balls of both feet stay planted. Phases of the eased progress v: 0-0.4 hips go back
   and down (pitch 20); 0.4-0.75 the near knee lowers to the floor (knee y 0.12 hh, foot onto the toes, pitch up to 70); 0.75-1 ("both") the other knee comes down and the hips settle back over the heels, torso
   upright; ("one") the far foot stays flat with the shin vertical, a proposal kneel. "up" = reversed. `lean` 0..1 (Yuki `kneelOver`): torso pitch 55, the near hand plants PALM-DOWN on the floor ahead of the
   knees (wrist 0.1 hh above it, fingers forward, contact `handR`; the hand turns flat over the last 0.25 s before the touch, never under the floor), the other hand rests on top of its thigh near the knee (elbow below and behind the shoulder), the head stays up (nod -25). Yuki FIX 2, 6, 10. DEVIATIONS (fixed bones): the shin lies along the floor, so
   the knees land 1.7 hh AHEAD of the toes and the hips travel 2 hh forward and 2.8 hh down (the move is fast: the sheet runs it at dur 2.0); "one": the near foot must step back (lift, swing, plant on the
   toes, 0-0.4) because a proposal kneel puts the knee 3.5 hh from the front foot, which stays flat as asked.
8. `crawl(t, o)`: o = { speed = 0.8, stride = 0.9, steps = Infinity, z0 = 0, ramp = 0.5 }. Hands and knees along +z; phase = distance / stride (Yuki FIX 27, 44); diagonal pairs (left hand + right knee, then
   right hand + left knee), each planted for half a cycle while the body passes over it, then lifted (hands 0.12, knees 0.06 hh) and landed ahead; the planted knee fixes the pelvis height (a fixed thigh),
   so the pelvis dips and rises over it. Torso (Yuki FIX 44): bend +-6 deg per step, pelvis `roll` and shoulder `side` +-4 deg opposite, head nod bob, pitch 78 (78 - hunch/2 for a hunched set). Feet trail on
   the toes (pitch 70, `flat`) and lift with their knee. A finite `steps` ends with all four planted; crawl(0) is the all-planted start pose.
9. `climbStairs(t, o)`: o = { rise = 0.5, run = 0.75, steps = 5, dir, T = 0.7, t0, lead = "R", rail }. One foot per tread, the swing foot lifts over the nosing (arc top = destination + 0.15) and comes down
   (Setagaya #16), pelvis rises by `rise` per step, pitch +8 up / -4 down, knee bent (#2). `rail` = { sf, at, hand }: that hand holds the rail line (pose "hold", gripTarget, `holds: "rail"`). The sheet draws
   every tread and logs it as a surface `tread0`...; feet log `on` the tread. DEVIATION: a foot is 1.0 hh long, a 0.75 tread is shorter: the sheet runs run = 1.1 so the whole sole fits.
10. `hagWalk(t, o)`: PORT of legend-perchta-hag.mjs `gaitState` (numbers in cm, x hip / 104): the shoe (L) steps in 0.0-0.3 of the cycle, the goose foot (R, `feet.R.kind = "goose"`) in 0.5-0.8 with a 26 cm
    lift, both feet slide back at the floor's speed (no glide, Perchta FIX 6; one stride per foot, FIX 28), hips down 2 cm at each contact, trunk pitch 3 deg, nod 4 deg after the slap. T = 0.8 s. Steady
    state only (no start / stop ramp: blend in and out).
11. `stumble(t, o)`: o = { t0, gait = "quiet", steps, from, foot }. A walk until t0; the swing foot drops and is planted for good from t0 + 0.05, pitch +25 in 0.15 s, arms forward and out ("open"), the other
    foot's recovery step (1.3 x the gait's step, lands t0 + 0.35), then the body settles to stand over both feet. `after: "gait"` is NOT built (the new feet are off the walk's grid): blend into a new walk.
12. `fall(t, o)`: o = { t0 = 0, dur = 1.2, from (a pose or a function of t, default stand) }. Toppling at constant speed, knees planted at 0.4 s, palms at 0.5 s, shoulders sink 0.15 hh after the plant and
    come back, ends EXACTLY in crawl(0) (the right foot stays planted, the left shuffles back), so crawl takes over with no pop.
13. `recoil(t, o)`: o = { t0 = 0, foot = "R" }. Pitch -12 and nod -15 in 0.12 s, one foot steps back 0.6 hh (lift, swing, plant), wrists up in front of the chest over 0.5 s (palm), hold 0.4 s, settle over 0.6 s.
14. `climbOver(t, o)`: NOT BUILT in PR 2 (lowest priority; see MOVES.md).

## Harvest honesty

Before porting a move, read its source video's SOL-R1-FIXES.md / SOL-R2-FIXES.md lines for that move (grep the function
name and "walk", "kneel", "crawl", "bed", "sit", "climb"). In MOVES.md give each move one of: `HARVESTED` (the source's
fix lines say CONFIRMED), `HARVESTED-PARTLY` (some fix lines PARTLY or left open: name them) or `NEW` (no source).
Every kit move is `SHEET-PENDING` until its motion sheet passes Sol on the kit; only then `PROVEN (date, Sol round)`.

## Motion-sheet board (scenes/kit-moves.mjs)

W 1080, H 1920, FPS 30. TIMELINE: one shot per move x view, 2.0 s each (walk shots 4.0 s, `walk-run-side` 2.5 s), ids like `walk-quiet-side`,
`walk-quiet-34`, `stand-front`, `sit-up-34`, `reach-side`, `handover-side`, `bed-peek`, `turn-0-180`. Each shot: a dark
plain background, a floor line (contacts.mjs `surface("floor", ...)`), the MANNEQUIN skin in the legend look at k = 190
(a full adult is 1330 px tall) and, for sit and reach, the DEMO skin in the oldcel look next to it at k = 120 (two
figures, owners `man` and `demo`). Walk shots: ONE figure (k 110, run k 80) that starts near a frame edge and crosses the frame, ticks every
0.5 hh on the floor line (`walk-quiet-side-demo` = the demo skin); quiet 8 steps, shut 5, back 5, run 4. Contact overlay on top: a small green dot on each planted foot's ball, an orange dot
on each grip point, the floor line. A 40 px label at the top with the shot id (a test sheet, not a video). Props for
reach and hand-over: a cup on a table (`restOn`), then `heldProp`. Mark every TIMELINE shot `cut: "time"` (each shot is
a new test, so cutcheck must not compare across them). `probe()` returns `{ faces: [], captions: [] }`.

## Commands (run from the repo root)

```
node tools/svg2d/kit-selftest.mjs
node tools/svg2d/armcheck.mjs tools/svg2d/scenes/kit-moves.mjs --lib tools/svg2d/lib/kit/body.mjs
node tools/svg2d/handcheck.mjs tools/svg2d/scenes/kit-moves.mjs
node tools/svg2d/headcheck.mjs tools/svg2d/scenes/kit-moves.mjs
node tools/svg2d/contactcheck.mjs tools/svg2d/scenes/kit-moves.mjs
node tools/svg2d/cutcheck.mjs tools/svg2d/scenes/kit-moves.mjs
node tools/svg2d/render.mjs tools/svg2d/scenes/kit-moves.mjs out/kit/kit-moves.mp4 --force "test sheet, no faces"
node tools/svg2d/strips.mjs tools/svg2d/scenes/kit-moves.mjs out/kit/kit-moves.mp4 out/kit/strips --fps 12
node tools/svg2d/apiindex.mjs --write     # after adding "kit" to SHARED in apiindex.mjs
```

## Selftest (kit-selftest.mjs) must check

1. ik2: lengths kept for 200 targets (inside, at, and past reach); past reach -> short, wrist on the line.
2. For every move, every set (adult, woman, child, elder, hag, tall, slim, slimWoman, slimChild), every 1/12 s over 3 s: each bone length equal to
   the set's within 0.5 %; planted feet do not move between samples (max 0.01 hh); `blend` of two moves with a foot
   planted in both keeps it still.
2b. `kneel` with lean, every 1/60 s, every set, down and up: the planting wrist never under floor + 0.1 hh, no palm point under the floor line, the palm flat and the wrist without a jump at the touch / lift; the far elbow below and behind the shoulder, the far wrist on its thigh.
3. Determinism: `draw(t)` of kit-moves twice gives the same string, and in reverse order of t.
4. kit-moves passes armcheck, handcheck, headcheck, contactcheck and cutcheck with 0 WARN (run them as functions if they
   export one, else spawn them and count WARN lines). A WARN that is right on purpose (reach-short demo) is listed by
   shot id in the selftest as expected.
