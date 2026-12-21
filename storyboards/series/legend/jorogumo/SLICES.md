# Jorōgumo: slices, rules for every shot, board core, danger beats, decisions (spec helper H1, 11 Dec 2026)

Specs: SHOT-SPEC-P1.md (shots 1-17, the falls), SHOT-SPEC-P2.md (18-29, nights 1-3), SHOT-SPEC-P3.md (30-39 + Departures). Times:
timing.json (1x board clock; END 93.45 = **86.5 s posted** at 1.08x; 20 lines from out/legend-jorogumo/vo; L12 trim 0.40; `voEnd` per take;
`shots[].cuts` = a second framing inside a shot, called A / B in the spec). Each slice file exports `shots = [{ shot: n, draw: (t, x) => svg }]`
(the Silbón contract: draw returns the whole frame body: set, people, creature, props, thread, grade / vignette / grain; the board adds root,
defs and captions). Import paths `../../../../tools/svg2d/lib/...`. One owner per file; a slice never imports another slice, never changes a lib.
A call marked **(contract, check header)** names a lib export the design wave is building now: read its usage header; if the name or an option
differs, use the header's and say so; if the thing is missing, BLOCKED with the call (never build a copy).

## Slices (10; p1a first: it proves frame 0, the shadow, the thread, the falls and the caption check; then the other 9 in waves)

| slice | shots | 1x | set + views | creature / shared pieces it calls | lib headers on its READ list (<= 3) |
|---|---|---|---|---|---|
| p1a | 1-4 | 0.00-7.65 | FW dusk: F-FRAME0, F-ANKLE, F-FACE, F-EDGE | J drawJoro dim + joroSpin; JL joroShadow (cliff); TH thread loops; lieSide; JP sandal float, axe; carry | legend-joro-falls.mjs, cast/jorogumo-legs.mjs, legend-joro-thread.mjs |
| p1b | 5-8 | 7.65-15.35 | FW dusk/violet: F-LOW, F-STUMP, F-GAP | J drawJoro face + joroSpin pull/pause; TH taut/tighten/loops/stumpLoops; lieSide sink+wake; JP axe sliding | legend-joro-falls.mjs, cast/jorogumo.mjs, legend-joro-thread.mjs |
| p1c | 9-12 | 15.35-23.85 | FW: F-STUMP, F-FACE, F-LOW, F-GAP, F-WIDE | stumpGone; embrace clutch/walk; J talk (11B), dim shape + joroHand (12); JP sandal float -> under | legend-joro-falls.mjs, stock/embrace.mjs, cast/jorogumo.mjs |
| p1d | 13-17 | 23.85-36.60 | FW dawn: F-WIDE, F-RISE, F-BANK | J joroRise / bulge / tilt / strap / joroSink; JL joroLegTip; FW swell, waterLine, rings; JP pole, axe palms/held, sandal strap | cast/jorogumo.mjs, legend-joro-falls.mjs, legend-joro-props.mjs |
| p2a | 18-21 | 36.60-47.50 | JH night 1 (lamp): H-TABLE, H-WIDE | TH creep/taut (glint, lowering); JP sandal step; kneel, reachTo | legend-joro-home.mjs, legend-joro-thread.mjs, legend-joro-props.mjs |
| p2b | 22-25 | 47.50-59.70 | JH night 2 (moon): H-FUTONS, H-GENKAN, H-FATHER | TH creep -> hook -> drag; JP sandal step -> drag; futonLie shut/look/sitUp/wallSit; JP axe lying / knees | legend-joro-home.mjs, stock/lie.mjs, legend-joro-thread.mjs |
| p2c | 26-29 | 59.70-66.75 | JH night 3 (lamp low): H-WIDE, H-HIGH, H-UP | futonLie doze/open; JL joroCeiling (open on the TWANG); lamp out | legend-joro-home.mjs, cast/jorogumo-legs.mjs, stock/lie.mjs |
| p3a | 30-33 | 66.75-76.65 | JH moon -> relit: H-WIDE, H-CORNER (+ reframe), V33 | dragFeetFirst (+ reverse); run, strike, kneel; TH taut/snap; JP axe strike, sandal onFoot wet; embrace clutch | stock/lie.mjs, legend-joro-thread.mjs, stock/embrace.mjs |
| p3b | 34-36 | 76.65-85.55 | JH relit: V34, V34B, V35, V36, V36B (H1 cameras) | embrace clutch/headUp/stroke; JP sandal onFoot wet + drop; reachTo wipe | stock/embrace.mjs, legend-joro-props.mjs, legend-joro-home.mjs |
| p3c | 37-39 | 85.55-93.45 | JH relit -> swing -> out: V37, V38, H-HIGH | J falseGirl (eyes, smile, faceUp); JL joroShadow (tatami); embrace overShoulder; lamp swing + out | cast/jorogumo.mjs, cast/jorogumo-legs.mjs, stock/embrace.mjs |

The stock ACTIONS.md table is on every brief's READ list as the action contract (not counted as a header). The Jorōgumo (cast/jorogumo*.mjs) is
coded by Fable: a slice calls it, never edits it; a move that fails in a shot = BLOCKED with the call + numbers (the director routes it to Fable).

## Rules for every shot (read once; every spec part points here)

**Times.** All times are 1x seconds on the board clock `t`; `u = t - x.t0` (shot-local). `x.T[n]` = start of shot n, `x.T.END`. Lines, cues,
lid pulses and second framings come from timing.json via `x.TIM` (`lines`, `cues`, `lids.pulse`, `shots[].cuts`) and `x.word(id, i)`: never
type a second into a slice that timing.json has. A beat inside a shot is given as `u`; frames f = u * 30.

**Imports** (a slice imports libs, never another slice): FW = legend-joro-falls.mjs (PLAN, ANCHORS, VIEWS, anchor, pool, falls, rings,
waterLine, swell); JLK = legend-joro-look.mjs (mood(threat, dawn), grade, vignette, grain, defs, resetIds) (contract, check header);
JH = legend-joro-home.mjs (VIEWS, joroHome, anchors); KH = legend-kuchi-home.mjs (PLACE, pendantFade); KW = legend-kuchi-world.mjs (camera, VIEWS);
KLK = legend-kuchi-look.mjs (mood, grade, vignette, grain, resetIds, E); J = folklore/cast/jorogumo.mjs (JORO, drawJoro, joroFace, joroSpin,
joroRise, joroSink, bulge, joroHand, falseGirl); JL = folklore/cast/jorogumo-legs.mjs (joroLeg, joroCeiling, joroShadow, joroLegTip);
JP = legend-joro-props.mjs (prop, SIZE, gripPoint); TH = legend-joro-thread.mjs (thread, ankleOf, segmentOf, stumpLoops); stock: presets.mjs
(preset), actions.mjs (actor, play), stock.mjs (resetIds, drawStock), hold.mjs (reachTo, holdProp, carry), turn.mjs (turnTo), feet.mjs (walkTo,
onSurface, shadowX), lie.mjs (lieSide, futonLie, dragFeetFirst), embrace.mjs (embrace); folklore/light.mjs (floorPool, bodyLight, air, faceBoxes).

**Cast** (identity only; no slice draws a body of its own):
- the girl, day (1-12, 18-21): `girl = preset("girl-redskirt", { owner: "girl" })`; night (22-39): `preset("girl-palenight", { owner: "girl" })`.
  BAREFOOT always; the red sandals are JP props. From shot 32 the WET sandal is on her near foot (`JP.prop("sandal", ..., { state: "onFoot",
  wet: 1 })` from her foot's own heel / ball / toe points every frame). Shots 37-39 add `J.falseGirl(girl, o)`; her face is normal until 37.
- the father: `dad = preset("man-woodcutter", { owner: "dad" })` (tenugui on; boots plain: `jikatabi` is optional, never required).
- grandma: `gran = preset("granny-kappogi", { owner: "gran" })` as is.
- the Jorōgumo: `J.drawJoro(st)` -> { back, body, front } (woman), `JL.joroCeiling` (28), `JL.joroShadow` (1, 39), `JL.joroLegTip` (17),
  `J.joroHand` (12); her voice lines move HER mouth only where she is on screen (`st.talk = x.talk(id, t)`: 11B, 15A, 16).
- Actors: `A = actor(person, { dir })` (dir +1 faces screen right). Clips only from stock/ACTIONS.md + base v2 (turnTo, reachTo, holdProp, carry,
  walkTo, onSurface) + the Jorōgumo stock moves (lieSide, futonLie, dragFeetFirst, embrace) (contract, check header).
  **`diveGrab` is CUT** (director): shot 5 = stock kneel (fast) + reachTo (Departure 1).

**Placing.** Falls: `q = FW.anchor(view, name)` -> { x, y, k } (k = stock px per hh at that point); a point off an anchor is given in plan cm
as `FW.ANCHORS.<name> + [dx, dy, dh]` and projected with `KW.camera(v).project(P)` (k = 25.5 * q.s). Home: plan cm from the H2 plan
(KH.PLACE; tatami h 35) through the view's camera, or `JH.anchors(view).<name>`. Stock k = 25.5 * s at the person's FEET (or knee/hip
contact for kneel and lying moves: the move's header says which point is `at`). Never free px for a person, never c.dx / c.dy.
**Reframe** (a cut-in or a shifted framing of a named view; exact, because cx / cy are linear in the projection):
`const reframe = (v, sc, P, px) => { const w = { ...v, F: v.F * sc }, q = KW.camera(w).project(P); return { ...w, cx: w.cx + px[0] - q.x, cy: w.cy + px[1] - q.y }; }`
(v = `FW.VIEWS[name]` or `JH.VIEWS[name] ?? KW.VIEWS[name]`; P plan cm; px the screen target). Every reframe and view object in the spec is
written out; a builder never picks one. Numbers marked (calc) were computed by H1 with KW.camera on 11 Dec; FW / JH views are being built now,
so their px are TARGETS: re-measure once, log, tune the reframe scale <= 10 %; more than that = report the px (the director answers).

**Frame call order (falls, shots 1-17; FW header 11 Dec).** `resetIds()` (stock) + `JLK.resetIds()` once per svg; `S = FW.pool(view, t,
{ dawn, threat: th, stumpGone, seed })` (pool sets JLK.mood(th, dawn) from these) -> `S.back` (sky, forest, cliff, pool water) -> the cliff
shadow (1 only) -> the woman BEHIND the falls (`D.back`, `D.body`, `D.front`) -> `S.veil` (the falls curtain, foam, spray, mist: the GAP is
its thin band) -> `S.mid` (rock shelf, chop block, path, stump) -> `floorPool` (the warm bounce on the rock under the people) -> thread back
parts -> people (+ `bodyLight` from the sun side) -> thread front parts -> props -> `FW.rings(list, t)` -> `S.front` -> `S.light` ->
`air(..., { faces: faceBoxes() })` -> `JLK.grade()` -> `JLK.vignette()` -> `JLK.grain(Math.round(t * 30))`. Bodies in the water are cut at
`FW.waterLine(view, x0, x1, t)` (its clipId): the girl's legs (5), the woman (14-17), the hand (12), the leg tip (17), the pole tip (13).
FW plan cm: origin = the F-FRAME0 camera's foot, the pool NORTH (y negative), water h 0, rock top h 30; spec points are FW.ANCHORS + offsets.
**THE WATER ALWAYS MOVES:** `FW.pool(view, t)` moves its water / veil with t, and every falls shot also calls `FW.rings(list, t)` with the ring
sources the shot names (foot, axe plop, stump, rise, sink, hand, leg tip, pole tip). A still water frame is a FIX.

**Frame call order (home, shots 18-39).** `resetIds()` + `KLK.resetIds()`; `KLK.mood(th)`; `S = JH.joroHome(view, t, { futons, quilts,
table, boards, corner, pendant, swing, glow, cord, cordLen })` -> `S.back` -> `S.paper` -> `floorPool` (the lamp pool on the tatami, centre
under the bulb (7600, 4650, 35), BEFORE people) -> props on the floor (sandal, axe lying) -> people (each + `bodyLight` from the bulb px, a
0.30, col `KLK.E.pendant`, only while the pendant is on and the face is within 500 px of the bulb) -> creature parts -> `S.mid` -> thread ->
`S.front` -> `S.light` -> `air(..., { faces: faceBoxes() })` -> `KLK.grade()` -> `KLK.vignette()` -> `KLK.grain(Math.round(t * 30))`.
Act-3 plan (H2, director): futons heads SOUTH, father x 7470 / girl 7600 / grandma 7730, foot y 4700, pillow y 4880; table (7600, 4760);
kneel spots father W (7515, 4760) facing E, grandma E (7685, 4760) facing W, girl S (7600, 4840) facing N; sandal step (7520, 4585, h 35);
dark corner NE (JH: (7800, 4600) + the wedge `S.corner` = { floor, wall } px polygons); wallSit (7330, 4790); pendant (7600, 4650, 262), bulb h 213, pull bead h 184 (cordLen 25 -> h 159 from 32 on);
door gap (7600, 4400, 1.25); ceilingFace (7600, 4860, 262); ceilingCorner (7330, 4420, 255). The END spots (H1, shots 32-39):
**FK** father kneels (embrace, one knee) at (7520, 4720), body yaw = plan 50 deg (faces SE), so the girl on his shoulder faces plan 230
(toward the NW ceiling corner of 39; ~30 deg off the V38 lens). Her head stays on his RIGHT shoulder in every END view (embrace header:
sin yaw >= 0): yaw "overShoulder" in V35 / V37 / V38, 35 in V36 and H-WIDE, 180 in H-HIGH (yawIn calc 139 / 29 / 60 / ~170); **GK** grandma kneels (both knees) at (7640, 4640), facing W (plan 180), her LEFT hand on the bead (41 cm away; reachTo step:false).

**Stock yaw in a view** (screen yaw 0 front, +90 faces screen right, 180 back): `yawIn(v, planFacing)` = the angle of the plan facing against
the camera: `atan2(dot(f, r), dot(f, toCam) / |toCam|)` with f = (cos phi, sin phi) the plan facing, c = v.yaw, r = (-sin c, cos c),
toCam = v.C - feet (plan xy); front = facing the camera; the shot blocks give the number (calc) for every person; turns between two numbers go through turnTo
(standing) or a head.yaw ramp <= 15 deg a frame with the head leading 3 f (kneeling, lying, embrace: no foot steps there).

**Mouths move with the voice (every on-screen speaker, every line).** `x.talk(id, t)` 0..1 (closed after voEnd). Stock: `pose.expr = { state:
"talk", talk: x.talk(id, t) }` while > 0.03, else the shot's expr (grandma crying: `{ state: "tearful", talk }`). The woman: `st.talk`.
On-screen lines (timing.json onScreen): L04 (11B, her), L06 (15A, her), L07 + L08 (16, her), L10 (19, grandma), L11 (20, girl), L12 (20,
father), L15 (24, grandma), L16 (27, girl), L17 (33, grandma), L18 (35, girl), L19 (36A, father), L20 (38, the false girl: Departure 9).
Narrator lines (L01 L02 L03 L05 L09 L13), L04 over 11A and L14 (through the door gap) move no mouth.

**Caption-safe zone** (band y 200-640). While a line plays every visible face centre is outside y 200-640; a head with k >= 200 has its centre
at y >= 640 + 0.5 k. Every face is reported with `x.face(cx, cy, r)`. Captions never sit over a face; the board never captions after 92.75.

**Light** (DESIGN-SETS 4; nothing new). Falls: dusk gold `JLK.mood(th, 0)` (th per shot; violet as th -> 1 in 7-9, gold returns weakly at 10);
grey dawn `JLK.mood(th, 1)` 13-17 (no sun, mist band, her kimono the only warm colour). Home: night 1 lamp (KLK th -0.5, pendant 1),
night 2 moon (th 0.9, pendant 0, glow 0.6: the cold door glow), night 3 lamp low (pendant 0.35) 26-28, out in 29 (`KH.pendantFade(t, pull)`),
moon blue 30-31, relit 32-38 (pendant 1, cordLen 25), shot 39 swing then out -> black. Pools lie on the floor UNDER people; never a light
shape over a face (`air` with faceBoxes; CHECK each shot). The thread is always the brightest thin thing; nothing brighter than the subject.

**The thread (shared, TH).** Every thread in every shot is `TH.thread(pts, mode, t, o)`; loops take their limb from `TH.ankleOf(person, pose,
side)` every frame (never a hand-set ankle spot); `o.pluckAt` = every cues.twang time inside the shot; `o.k` from the shot block (3 px wide
at k 60, 5 px at k 150+; never thicker). Loops return { back, front }: back before the limb, front after it.

**Moves.** Moving-limb clips (run, kneel down, reach, strike, walk, drag) at k <= 130; above k 130 only still poses (held kneel / embrace /
lying states, head turns, blinks, breath, expressions, talk). A yaw never jumps > 15 deg a frame without a cut. Every prop in a hand is
`holdProp` / `carry` (axe, pole, sandal by the strap) or a JP state that takes the hand's grip points (axe palms, sandal onFoot); a hand on a
fixed thing is `reachTo` (thread, cord bead, teapot, her arm, her wrists). **JP units:** `JP.prop(kind, x, y, kcm, st, t)` takes
kcm = px per CM (= stock k / 25.5), origin per kind (header); `JP.LAST` gives the drop, rings, contacts, grips, plop of the last call;
onFoot: `st.foot = JP.footPoints(person, pose, at, side)`. **Draw calls:** lying = `drawLie` / `drawFuton` / `drawDrag` (lie.mjs), the
embrace = `drawEmbrace(father, girl, s, { x, y, k })` (its order; yaw 35 / -35 / 90 / -90 / 180 / "overShoulder" (= 155)), the rest drawStock. Walks are `walkTo` (no gliding). Bodies are moved only by their
moves (lieSide slide, dragFeetFirst, walkTo, onSurface): never a hand-set slide.

**Jonny's hard rules (each checked on the strip; the shot blocks say where):**
1. Frame 0 = I1: the whole threat acting on her (shadow + thread + loops), something moves by 0.32 s 1x (push from f0, loops winding f 0-9).
2. First 10 s posted (0.00-10.80 1x): no framing over 2.4 s posted (2.59 1x): 2.55 / 2.40 / 1.40 / 1.30 / 1.80 / 1.40; I1-I3 at 0 / 2.55 / 7.65.
3. Danger visible in every shot (each block's THREAT SIGN) and a new danger beat every ~10 s posted (list below).
4. Every line through talk.mjs; no voice cut off (L11 is cut by design: Departure 8). 5. No writing, no gore, no drawn sound marks, no
glow over a face. 6. The water always moves. 7. Faces: the false girl's eyes LEVEL in her own outline (facecheck 0 on 37-39).

## Board core (B0; board.mjs; copy storyboards/series/legend/silbon/board.mjs and change only this)
- DIR `storyboards/series/legend/jorogumo`; VO = `out/legend-jorogumo/vo` if it exists, else `/mnt/project-files/videos/folklore-legend/jorogumo/vo`;
  farm name `legend-jorogumo`. TWO looks: shots 1-17 get `JLK.defs()` (legend-joro-look.mjs), 18-39 `KLK.defs()` (legend-kuchi-look.mjs), one
  per frame by shot number. SLICES = ["p1a","p1b","p1c","p1d","p2a","p2b","p2c","p3a","p3b","p3c"]; PARTOF(n) = n <= 17 ? 1 : n <= 29 ? 2 : 3;
  env `JORO_PART=1|2|3` limits TIMELINE. A missing slice renders its shots black with the shot number.
- Mouths: ONE driver: `const TK = makeTalk({ lines: LINE, vo: VO, loud: ["L17"], trim: TIM.trim })` (folklore/talk.mjs; L12 trim 0.40).
  The kit `x.talk(id, t) = (t - LINE[id].at <= TIM.voEnd[id] + 0.03) ? TK.talkAt(id, t) : 0` (closes where the voice ends: L11 is cut at 1.70
  while its words.json runs to 2.31), `x.mouth(who, t)`, `x.word(id, i)` / `x.wordEnd(id, i)`. The kit x = { u, t0, t1, shot, T, face(x, y, r),
  talk, mouth, word, wordEnd, LINE, TIM, cut (the shot's second-framing time or null) }.
- Captions: Silbón OPT (upper third, band y 200-640, y 420, reveal), text from lines.json (never words.json: it says "Jo -Rou -Gumo"; the
  caption reads "Jorōgumo"); KEY = /never|tell|jor|spider|bride|clever|axe|yours|saw|come|night|listened|sandal|lady|river|spoke|sleep|followed|ceiling|takes|woman|waterfall/i,
  keyColor "#ffc04a"; holdEnd as Silbón (never over a cut after the line ends); no caption at t >= 92.75.
- The end: from timing.json `cues.black` (92.75) a full black frame (no set, no captions) to END 93.45.
- probe(t).talks = { id: x.talk(id, t) } for timing.json `onScreen`.

## Danger beats (rule 3; posted s = 1x / 1.08; longest gap ~7.6 s posted, in the calm of act 3 night 1, carried by the thread glints)
0.0 I1 shadow + thread + loops (1) · 2.4 I2 the loops tighten, the sandal floats off (2) · 4.6 the spell pulses (3) · 7.1 I3 legs in the
water, the grab (5) · 8.8 the thread pulls back (6) · 10.0 I4 her face in the gap (7) · 11.4 slack + the stump (8) · 14.2 I5 the stump torn
into the falls (9) · 18.0 "Clever... clever." (11) · 20.4 the pale hand takes the sandal (12) · 23.5 I6 she rises bone dry (14) · 28.3 I7 the
sandal by the strap, "Or I'll come for her" (16) · 32.1 I8 the leg (17) · 33.9 the thread tip at the door gap (18) · 41.2 the thread lowers
above the lamp (21) · 44.0 I9 the sandal dragged out (22) · 47.2 her voice at the gap (23) · 56.8 the lady on the ceiling (27-28) · 61.2
lamp out, scream (29) · 61.8 I11 dragged to the corner (30) · 64.0 legs vanish, the chop (31) · 71.0 I12 the wet sandal (34) · 79.2 black
eyes (37) · 80.7 I13 "Clever... clever." (38) · 82.8 I14 the shadow's legs, the lamp out (39).

## Left-overs and their owners (each named in its shot; SHOT-SPEC-P3.md "Departures" has the full list)
L1 `diveGrab` CUT: staging shot 5 (fast kneel + reachTo) · L2 heels skid: staging 6 (lean + jerks) · L3 spot jumps on cuts 8A-8B-8C-9 and
31-32: staging (Departures 3, 9); named on Jonny's card if they read · L4 sandal state swaps (2 step -> float, 12 float -> hand, 31 dark ->
onFoot): CHECK < 6 px, else BLOCKED to P3 · L5 embrace yaws are the header's listed ones (calc vs used: H-WIDE 60/35, V36 29/35, V38 139/155,
H-HIGH 170/180): staging · L6 the false girl talks inside the held smile (38): F1 header (falseGirl o.talk) or stock talk + smile · L7 key-I13
mirrored (38): director decision D1 · L8 lie.mjs had no usage header when this spec was written: futonLie / dragFeetFirst / lieSide options
are the K2 contract names (check header) · L9 one reach at k 147 (20): fallback V20 x 0.85 · L10 H2 views by NAME (H-TABLE, H-GENKAN,
H-FATHER, H-CORNER, H-UP, H-HIGH): px are targets; off by > 10 % = report, the director answers with an `over`.

## Director decisions (DECIDED = the default in brackets unless the director answers)
- D1 shot 38 = key-I13 mirrored (grandma left-behind at the cord, father's back right): the only layout with the fixed cord and the NW ceiling
  corner of 39 [accept]. Alternative: move the pendant (a Kuchisake-home change: parity breaks) [no].
- D2 length 93.45 s 1x = 86.5 s posted [accept, no padding].
- D3 H1's thread plants: the lowering thread over the table (20-21) and the thread hanging from where she hangs over the girl's pillow (23-27)
  carry the danger in the quiet night shots [accept]. Alternative: only the door-gap tip (STORY), which leaves 23B / 24 / 26 / 27 without one.
- D4 shot 31: the thread rises from her ankle to the NE ceiling corner so the chop has a visible line (the corner wedge swallows the floor part) [accept].
- D5 sounds the library lacks are generated by M1 (falls roar, koto TWANG, thread creak/groan, tatami drag, a girl's scream, a wooden clack) [accept].
