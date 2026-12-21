# Kuchisake build findings (LEARNED bullets from builders; the next briefs READ this, not the libs)
## K3 look + world
- Girl at y -20 in shots 1-3 and 8; at (-91,-20) in shots 1 and 5, (5780,10) in shot 16. Design px agree across views.
- A-BACK lamp px 464,738 = L4 head (7400,-130,460): lamp heads 110 out.
- Shared makeLook mood clamps negatives, so the kuchi look has its own mood().
- H-PHONE / H-GIRL / H-GRAN views are aimed placeholders (face k 12.7). A-TRACK C.x = girl.x. Shot 4 = pull A-GIRL F 1500->1100.
  SHOT_T is a placeholder (2.6 s a shot): the board passes real times. Shot 28 threat .2 -> .7 (SHOT_TH1).
- NOT reproduced: A-WALL girl head 556 (design 647); C-HANDS palm at k 16.4; A-TALL L3 head just above the frame top.
## K2 stock (girl-school, granny-kappogi; 41a4270)
- No `school` garment slot: navy nightshirt + sailor collar reads as the school dress. Old 7 presets byte-identical.
- BACK_LAYERS in layers.mjs feed drawStock o.under (hidden by the skirt). Flat layers need mask holes (armHoles / headHole).
- Head local unit 1 hh; hat brim front edge at y -0.32. Run pelvis bounce ~ +-0.15 hh.
- Stock action shots pass pop gates at k 88-95; at k 140 the pop gates fail: big people in a run = cut closer on a still pose.
- Open for the Fable check: hat reads like a hard helmet; the right cheek bump overlaps the stock's single right ear.
## K4 props (6dcfa4b, cc1cd06)
- Look exports E.pool (not E.pendantPool). Every non-sky key also has X/T/L variants.
- candyAt(i, t, st) -> { X, Y, h, rot, spin, vis, rest }; candyRest(i, st) = the pick-up point. candyScatter t = s from the throw, h0 100 cm.
- Candy at k 24 = 58 px wide: the pick-up shot needs k >= 30 for 70 px.
- Open: bag "empty" is a plain crumpled shape; handset cups read slightly like ears.
## K7 home (3149a25)
- Call order: S.back, paperShadow(pts, { S }) (ends with S.paper), people, S.front, gapSliver({ S }), S.light.
- Pendant sprite origin = the ceiling fixing (h 262). Luminance comes from shade() ambient: AMB .03 warm, +.42 x glow.
- H-DOOR: the step hides the girl's ankles. Open: H-GIRL / H-GAP stay bright (paper fills frame); blue H-WIDE/PHONE/GRAN 2-5 pts dark.
## K6 box + lane (ecc7b2a, 10b4715)
- Cull every sprite / anchor with depth < 60 (project() clamps z to 1; huge coords = 2 MB SVG).
- Box far half in `mid`, near half in `glass`; o.press puts one pane (W in P-GLASS) in glass for the face press.
- Lane moonlight = ground pools r 300/190/100 every 520 cm. o.noStreet / o.noShadow for debugging.
- P-CLOSE camera is inside the box: phone + tube behind are culled. Open: K5 lamp-cone wedges heavy in C-KNEEL / P-OUT.
## K5 street (349406a)
- The light layer paints over the whole frame: ground pools live in `back`. Cameras at y > 225 (A-SIDE, A-TRACK) stand inside the S fence line (dropped there).
- Dagashi shop on the N side. Wires hang from the lib pole's insulators at h 514. A-SHADOW has an extra L3 road wash so the shadow reads.
- Open: pole crossarm is a billboard (wrong end-on in cross-road views); dagashi + vending are squeezed billboards.
  Low luminance: A-RUN 24.9, A-TRACK 28.2, A-BACK 26.5, A-MASK 29.9; A-TALL 25.3, A-UNMASK 23.7; high A-WALL 36.9.
## K1 creature (Fable; fd9e576..d29bf61)
- actor() needs person.kind "woman": actor({ ...p, kind: "woman" }) for kind "tall".
- Kit head nod clamps at -40; a hip hinge = pose.pitch 82 + pelvis 0.55 back. Flat arms at full bone length make 1 hh elbow triangles: short bones via the log's `fore`.
- FOOT_UP is judged side-on only: the stock kneel passes at yaw 35, not 70. Sheet cells need per-cell id prefixes.
- Intended gate findings: ARM_POP on unmask (10 f + 8 f), 24 f per candy; LEG_POP/FOOT_OFF kneel 15 f (o.down slows); FOOT_UP toe-tucked kneel feet under the coat.
- Bend is side view only; unmask |yaw| <= 45. Face-state shots k >= 440. Hem swing coded (KC.hemSwing), not on a sheet.
## Fix batch (sets, after FABLE-CHECK)
- Street (3558169): o.poles = { L1: x } moves a pole (frame-0 staging: L1 pole px 960-1010). A-TALL extras (wires, moon, eave) are screen-space fakes.
  Opaque roadLit pools make A-WALL / A-BLADES the brightest views. Shot 16 A-SHADOW set-only luminance 17.4 (people + shadow add little): lift in the slice with the L3 road wash.
- Props (cc59ed2): pole / vending / dagashi take st.yaw (+ st.side); crossarm stub within 35 deg of 90. Box (3cc6ddf): BOX colours literal constants.
- Home (cb33994): warm cells 54-70 % luminance (above the 32-38 target: accepted as the relief beat, the people must still read on it).
## Slices (wave 1)
- p1c: A-BACK she7 head 524,945 (k 19); A-FRONT girl8 head 773,876, woman head 360,925. candyCheek draws only at k >= 120.
  Stock expr.look is horizontal only (no look down). out/legend-kuchisake/vo must hold words.json too (copied 13:52 UTC).
- p2a: she10 / she* anchor k = the FEET k; head k = KW.camera(view).project([x, y, 186]).s * 25.5. KC.tilt shifts the head ~0.4 hh between
  rest and settled: plant the body from one pose (TILT_REF). Talking girl: expr up:1 = iris-up look.
- Creature st.jaw showed teeth from 0.05 in every face: Fable is fixing it (lips/slit open dark without teeth in faces 1-3, 5).
- Mix (130015a): out/legend-kuchisake/mix.wav 88.05 s; quiet crickets bed under all; L02 end -> L03 start gap 0.14 s.
- p1d: KC.stand carry "low" with the default hand holds the shears in the opposite hand to KC.unmask: pass hand "L" at yaw +35.
- p2b: the stock run pose carries its own travel in root[2] (~3.15 hh): subtract root[2]*k*sin(yaw) from at.x. Blank __ARMLOG/__LEGLOG/__HANDLOG during probe draws.
