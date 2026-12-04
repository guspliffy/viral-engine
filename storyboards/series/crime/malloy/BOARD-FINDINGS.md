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
