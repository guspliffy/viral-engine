# Lib notes after the design fix batch (director, 11 Dec 2026): READ before your slice; they win over the spec where they differ

- Thread (legend-joro-thread.mjs): ALWAYS pass o.hh (px per head of the figure near the thread; `ankleOf().k` is the hh to pass), else the
  glint is 9 px and there are no 2-ply ticks; F-FRAME0 line 5 px needs k 5. One glint 0.3 hh from pts[0] every 1.2 s, first at 0.15 s.
  Loops: draw back arcs, then the limb, then front arcs; taut/slack lines end at `loopHead(from, around)` so loops start with no jump; creep
  into drag = hand over to "tighten" with sag 0. segmentOf(limbs, name) takes limbsOf() output.
- Falls (legend-joro-falls.mjs): layer order back, VEIL (curtain/foam/spray/mist), mid, front, light: the woman behind the falls is drawn
  BEFORE the veil. riseAt moved closer (plan -43, -425, 0). Anchors now: F-RISE riseAt (734,1788) k102, fatherBank (300,1848) k118, poleTip
  (473,1539) | F-BANK riseAt (679,1900) k170, fatherBank (439,1400) k103, poleTip (956,1587) | F-FRAME0 (cx 560): gap (694,772), cliffShadow
  centre (313,636) area 569 x 659, girlHead (165,1529) k96, ankle (535,1706). Use FW.anchor(view, name), never typed px, where you can.
  Frames are heavy (0.6-1.2 MB svg): render stills only.
- Woman (cast/jorogumo.mjs): draw the false girl with `fg.pose()` (it shuts her own eyes first). Axe on her palms: after D.svg,
  JP.prop("axe", D.palms.mid[0], D.palms.mid[1], D.palms.kcm, { state: "palms", dir: 1, rot: D.palms.rot, yaw: D.palms.yaw }); palms only at
  yaw 0 / +-35. Sandal on her strap: use D.strap (kcm). A prop in HER hand is drawn from drawJoro().hands.<side> (grip, ang), never holdProp.
  joroHand is now 48 f. Black eyes 0.21 x 0.12 hh, level.
- Spider (cast/jorogumo-legs.mjs): HEADY 1.2 -> 0.8 (the ceiling face offset is now 0.8 k: specs that place by o.x/o.y see the face 0.4 hh
  higher: place by the face point). Ceiling: k 100, face y 740, default leg 0.77; keep the lamp cord >= 1.65 hh from her x (else she shifts
  165 px and tips crop). Shadow on the cliff: pass `within` (the leg span +-320 px exceeds the 560 px cliff); joroProfileBody returns a path
  `d` (drawn: true = old). joroLegTip: keep calling until `waterDone` (~57 f); its rings + wake are inside its svg.
- Home (legend-joro-home.mjs): pass { lamp: 1, boards: 1, lived: 1 } in EVERY act 3 view (else the lamp and ceiling differ between shots).
- Props: JP.prop takes k in px per CM. Axe handle tip -71 cm, grips unchanged. Sandal red is weak on the strap (known: lib item).
- Lie (stock/lie.mjs): lieSide returns tilt + contact gaps; the hanging top leg bends 40 deg only with x = edge - 1.3 k; foot.flat true keeps
  the ankle down. Draw quilts from futonLie (girl quilt "girl" #b8323a, cream dots).
- Stock: no "shout" expr (use the lie wake / scream); girl presets girl-redskirt (day, barefoot) / girl-palenight (night); man-woodcutter;
  granny-kappogi. Embrace only yaws 35 / -35 / overShoulder / 180 / walk (being fixed now: p1c and p3 slices start after it).
- Gates: write the scratch files in a PRIVATE subdir (siblings overwrite limb.txt / head.txt in a shared scratch).
