# Board findings (what the first part builders learned by reading; READ THIS instead of the libs)

Build thread 4, 4 Dec 2026. First-round builders p3a, p3b, p2b each hit the 120k hook after ~20 reads and wrote no code.
Next builders: read BOARD-CONTRACT.md, this file, your spec slice, then WRITE. Look a name up with
`node tools/svg2d/apiindex.mjs --find <name>` and read <= 40 lines around it.

## Shared
- Kit figures: `drawFigure(ch, pose, {x, y, k, yaw, owner})` (tools/svg2d/lib/kit.mjs), k = px per head height (hh); poses stand, walk, sitToStand(u, {seat, dir: "up"|"down"}, prop), reach, lieInBed. Head alone: `ch.skin.head({x,y,k,yaw,tilt,nod,expr,blink,talk,owner})` (slumpCard in scenes/malloy-mike-sheet.mjs). Place a head at a pixel target: joints() at x 0, y 0, then subtract.
- Mike: `mikeCh("A", {open, frost, hat})` A bar coat, "B" charity coat (mikeBig), "C" crushed hat + plaster + crutch (`CRUTCH.peg()` = grip point; examples scenes/malloy-mike-sheet.mjs `STOOL`, `slumpPose`, `costumeC` lines 82-88), "D" bed. Mike 3.45 hh tall. Glass in hand: `hands.X = { at, elbow, pose: "grip", glass: {w, h, fill} }`. mitten() poses relax open grip hold thumbup point pinch.
- Cast (crime-malloy-cast.mjs): tonyCh, redCh (Murphy), undertakerCh, fruitCh, insuranceCh, hersheyCh (+ mirrorCard), bucketCh, policeCh("tony"|"plain"), extraCh("E1"|"E2"|"E3").
- Props (crime-malloy-room.mjs): propWhiskey, propTumbler, propPolicy, propCards, propPoliceLantern, propTapeMeasure, ... (`PROP_INFO`).
- Open: does the board wrapper put the libs' DEPTH_DEFS in <defs>? (sheet scenes do). Check malloy.mjs.

## Bar set A (S01-S31 bar shots, S36-S40, S46-S54)
- `barSet(camFor(id), t, { light: "N"|"D"|"O"|"L", door, lantern: [x,y,z], actors: [{at, draw(ctx), sort, bias}], hide, exposure })`; ctx = {K, pos, S, k, scale, t, light, shadow(rx, rz, op)}; k = px per metre. Place a figure: floor point `proj(K, [x, 0, z])`; yaw = atan2(dot(facing, camRight), -dot(facing, camFwd)). o.hide may contain "barprops".
- Cameras: crime-malloy-barcams.mjs `camFor(id)`, `CAM_INFO`: A12b (S36), A12c (S37), A12d (S38), A12e (S39), A14 (S40), A12b46 (= spec "A12b" in S46), A1D, A1E, A1s49, A2p (S50), A9b, A7c, A11h. Spec A7 with T [2.2, 1.7, 0.0] needs a local mkCam.
- TONE (per-camera exposure) is keyed by camera object identity: a `dolly()` copy `{...K, C}` (out lib) or a new mkCam loses it -> pass `o.exposure` per shot.
- Frame 0 / S01-S02: b1Flat(t, {push}) at Sol pixels.

## Park (S31-S35)
- Cameras CAM.D1 (S32), D2 (S33), D4 (S35). `snowPark(K, t, { drawMikeAt: ({K, head, boots, hat, t}) => svg, bucket: {tip, ice} }) + snowAll(t) + breath(t, lips, {k})`.
- S34 = `parkSol(t, { push, mike: mikeLyingSol, drawBowlerGround: () => "" }) + snowAll(t) + breath(t, PARKLIPS, {k: 0.7})` (recipe: scenes/malloy-out-sheet.mjs lines 28-34).
- S33 gap: snowPark always draws its own ground bucket at [1.1, 0, 3.0]; while the bucket man holds the bucket (65.20-67.80) that makes two. DIRECTOR DECISION: draw the held bucket as a local flat helper AND cover the ground bucket with a local snow-mound patch at its projected pixels (no lib edit); report it for a lib option later.

## Street / cab (S21, S41-S45)
- S41 street(CAM.C1, t, {mike: {at, pose, sway}, cab: {at, lamps, exhaust}}); S43 street(CAM.C3, ... cab {lamps: 1, shafts: 1}); S42 cabInside(CAM.C2, t, {beam, drawMirrorEyes}); S45 street(CAM.C5, ...). Mike on the street via `o.drawMikeAt(ctx)`, hh px ~ 0.47 * ctx.k.
- S44 = the C4(t) of scenes/malloy-out-sheet.mjs with f = 54 * u / 1.5: streetSol(f, {dx, push}) + snowFall far/mid + headBeams(f).svg + drawHat + travelStreaks.
- bowlerFlat has no crush option -> local helper (S45).

## Stair / room (S55-S62)
- S55 `stair(K, t, {carry})` with `cam3("B0")`. Room: `room(K, t, {strip, lever, lean, mike, glass, hand})` with `cam3("E0".."E5")`.
- room() always draws the fixed hose and a placeholder Mike in bed; no option to hide/animate. DIRECTOR DECISION: draw the hose motion (S56/S57) and the real Mike (costume D via kit) as local overlays on top; the placeholder must be covered fully (bed blanket patch) -> report for a lib option later.
- S60-S62: `e4Flat(t, {push, lean, hand: {thumb, glass: [dx, dy], tilt}})` + `setMittenHook`; `handStrip(t)` and `e5Pose(u)` give the spec keys. Costume D keeps the hat on in bed (P3 director answer); glass in Mike's LEFT hand from S49 (plaster right arm); keep the fading breath in S60.

## Bar P1 (from builder p1b)
- `barSet(camFor("A5"), t, {light: "N", actors: [{at: [x, 0, z], draw: ({S, k, shadow}) => svg}]})` (bar lib header lines 232-247). Cameras by id: A5 A6 A4 A9 A10 A7 A1 A3 A11s20. resetIds() per frame (the board does it).
- Stair (S16): clip R.stair(R.mapCam(K), t) to R.doorwayQuad(K) as scenes/malloy-room-sheet.mjs line 13; o.lean for propGasLamp.
- Set heights in hh: mike 3.45, tony 3.7, red 4.6, undertaker 5.0, fruit 3.5, plain 3.9. True heights m: Mike 1.62, Tony 1.70, Red 1.85, Undertaker 1.92, Fruit 1.66. k_px_per_hh = (K.f3 / depth) * trueHeight_m / setHH.
- Mike's mitten glass: hands.R = {pose: "grip", glass: {w, h, fill}}, drawn at hand*k/280*1.55; w 130 h 170 ~ 0.34 hh. Seat 0.76 m, bar top 1.07 m. Slump = local copy of slumpPose (scenes/malloy-mike-sheet.mjs 100-108).
- Faces: Red grin|off|cold|freeze (cold takes look [x,y]); Undertaker "lit"; Tony glare|grim|scheme. PROP_INFO has w, h, hero, grip (propPolicy hero 520 px, propWhiskey 420, propTurpentine 260). Contacts: heldProp / gripTarget (lib/contacts.mjs), handOf(ch, pose, at, "R") in kit/body.mjs.

## Bar P2a + park S31 (from builder p2a)
- Cameras: S22 camFor("A7m"), S23 A13s23, S24 A1m, S25 A13s25, S26 A1n, S28 A2c, S29 A4L, S30 BARCAM.A12 (dolly 0.08 = {...K, C: C + f*0.08*d0}); S27 has no id: mkCam([1.6, 1.40, 0.45], [1.4, 1.30, 3.5], 900) (bar lib exports mkCam). barSet draws its own background + vignette and depth-sorts actors.
- S31: snowPark(CAM.D0, t, {drawMikeAt: ctx => svg, bucket: {tip: 0}, drawBowlerGround}); ctx {K, head, boots, hat, t}; parkMikeFlat is local to the out lib -> local helper for the falling Mike.
- Figure scale: head+hat ~ 1.32 k px (k ~ head px / 1.32). Yaw 90 faces screen right. Hands: solve hands.X.at against Jp.wristX px by finite-difference Newton. Props: translate(x y) scale(target px / PROP_INFO[name].w), anchored at the base. propTapeMeasure lies flat: the 3 cm hanging strip is a local helper. Eye lines: pose.expr = {s, look: [dx, dy]}.
- P2a S22-S31 also TO REDO (builder died reading).

## Bar P1a S01-S10 (from builder p1a; P1a also TO REDO)
- No CAP lines in S01-S10: DIRECTOR DEFAULT cap y 420 (faces stay below 640), splits L01 "Never trust|a free drink."; L02 "That's antifreeze.|Mike Malloy's friends want him dead."; L03 "They'll get him.|But not with this."; L04 "Ah!|Another one, Tony!"; L05 "And they were only|getting started."; L06 "Tony Marino's Bronx speakeasy|was going broke."; L07 "So they eyed the old drunk|on the end stool.".
- S01/S02: local wrapper over exported b1Layers(t) with a movable focus (560,985 -> 685,864 Sol px) + pour-layer lift; retract the stream with a clipPath strip x 595-630; S01 ends at push 0.0519, start S02 there (no pop). Missing in lib: Mike's sniff, nose twitch, eddy angle past frame 84 (holds from 2.8 s). S02 "glass >= 1/3 frame" vs dolly 0.16 d0 (~11 %): take the spec (scale the flat push up), report.
- barSet's first argument is the camera: barSet(camFor("A4"), T, {light: "N", actors}); actor bias ~ -0.05 for Mike to draw after his stool. Stool x -1.3, -0.4, 0.5, 1.35 (stool 4), 2.2 (end). 3D dolly = mkCam(C + frac*d0*F, T, f3).
- Seated: sitToStand(1+T, {seat: 1.55, dir: "down", t0: 0, dur: 1}, "mike"). Yaw 0 faces camera, 90 screen right, 180 back. Mike head+hat ~ 1.22 hh.
- Spec px win over projection: S03 (Mike 646,904 vs spec 560,880; Tony 821,873 vs 430,840), S08 (Tony head ~140 px vs spec ~300: explicit k at spec px), S10 (Mike 497,968 vs 760,820; Tony x 200): place men by inverse projection / screen overlays. S03 Red + Undertaker = screen-space foreground overlays after the set; Fruit Man mitten ~ (910,1520) with propApple.

## P3a status (p3a2, commit 41e0a93): S41-S45 BUILT, S46-S50 TO DO (spec SHOT-SPEC-P3.md 173-280)
- Sheet: /mnt/project-files/videos/old-cartoon/crime-malloy/board/p3a-sheet-r0.jpg. mal-still ids are lowercase (s41, s41@0.9). Captions y 330 (no CAP lines in P3), phrases from P3 section 0.
- OPEN: S41 Mike hidden behind the opaque cab window (omit street()'s mike, draw him at (720,940) k ~27 over a warm pool); Tony head 1.6x too big (k ~155); gaze slide at 81.40 not done; glove = local helper. S42 Mike lands at the right edge (C2: x 0.4 -> px 771): needs a local camera/aim for (600,1150). S43 Mike invisible (check drawMikeAt with noCabBody: true; spec head (540,860), lib gives y 924). S44, S45 look right.
- S46-S50: barSet + camFor("A12b46"|"A1D"|"A1E"|"A1s49"|"A2p"), O.dolly(K, frac, CAM_INFO[id].T), HM hh-to-metres table in malloy-p3a.mjs.
