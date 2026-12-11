DESIGN: FIX 15

Fable check of the combined sheets, 11 Dec 2026 (one round). Target: `ref/silbon-sheet`, `ref/key-I1/I2/I5/I9`.
Passes as built: scale (his skull top 12.0 hh, the girl 5.1 hh = 2.35x, grandmother 6.2 hh), three fingers + thumb,
no claws, the abuela (shawl, bun, dress), the porch set (moon, thatch fringe, lime-wash, tins, gourd), a whole back
wall with a gap, chilies only inside, candle, tin plate, bar, saint print, cuatro, taburete. hh = head height;
px at 1080x1920. Owner prefix: `cast/` and `stock/` are under `tools/svg2d/lib/folklore/`, the rest under
`tools/svg2d/lib/`.

1. **`gapBend` does not read (creature-move-gapBend, f 9-50): the last shot.** A top-view hat disc sits on a grey
   block with the shirt-hem tatters under it: a hat with teeth. At f 9-14 the hat is drawn OVER the thatch band, the
   arm starts at the bay's top edge, no face shows, no hand is on the wall. Key I9 is the film's end image.
   FIX: hat enters from behind the wall top, under the thatch (layer behind thatch and wall). Draw only the upper
   trunk (shoulder to waist 7.9); the hem tatters never appear here. Head centre 6.9 -> 5.4 hh, hat tilted 60 deg so
   the brim underside faces the lens and the shadow face sits below it: two glints 16 px+ each and the lip ring
   30 px+ at H-LAST F 1700. Far hand `grip` on the wall top 0.9 hh beside the head, three fingers over the edge.
   The near arm leaves from the shoulder beside the chin; tips stop 0.35 hh from her shoulder.
   OWNER: `cast/silbon.mjs`.

2. **`eaveBend` is a folding ruler, not a crouching giant (creature-move-eaveBend, all cells; rise f 0-8): frame 0.**
   The trunk is one straight plank past horizontal, the knees barely bend, and the near arm drops in a deep V (elbow
   near 2 hh, forearm climbing back up to the rope). The sack reads as a box on his head. Only a profile is proven;
   P-YARD sees him at about yaw 30.
   FIX: knees 60 (not 35), hips 85 (not 100), waist 38 drawn as a round hump with the sack riding it (sack top
   <= 7.0 hh). Near arm folds elbow UP and BACK: elbow at 6.3-6.8 hh, 2.0-2.6 hh behind the shoulder, the forearm
   slanting down-forward to the rope, wrist bent 40 so the fingers hang along the rope; no arm part below 3.5 hh.
   Head centre stays 4.6 hh. Add an 8-cell proof at yaw 30. In `rise` keep the brim tilt between 14 and 35 deg
   down in f 26-39 (it tips far back around f 34).
   OWNER: `cast/silbon.mjs`.

3. **The hat is too small and too tidy; the body is a stiff board (creature-lineup, creature-views).** Brim 2.7 hh
   on a 12 hh body reads as a small sun hat; the sheet's brim is about 2.8x his shoulders, sagging, fringed all
   round. The crown reads as a fedora. He stands ruler-straight; the trousers (#3d3760) vanish on the night.
   FIX: brim radius 1.35 -> 1.65 (3.3 wide, still passes the 3.5 gap tilted 60); rim sags 0.18 at the edge; 16
   hanging straw tufts 0.15-0.40 long on the front half plus the 3 bites; crown 0.42 high x 0.85 wide, round top.
   Rest pose: waist 12, neck forward 15, shoulders 0.3 hh ahead of the hips. Rim line #cfe0f5 1.5 px on the lit
   side of both legs in every night shot. Front-view feet 0.5 wide with 3 toe lobes (yaw 0 reads as hooves).
   OWNER: `cast/silbon.mjs`.

4. **Goggle eyes: cute, not dangerous (creature-faces: shadow, stare, stare yaw 35).** Each glint carries a solid
   grey ring, the two rings touch: owl goggles; `stare` at 0.15 is a googly pair on a pale face. The whistle ring
   reads as a button (ring thicker than its hole).
   FIX: no ring: one disc #f4f1d0, 0.11 (`stare` 0.12), centres 0.30 apart; halo only a second disc 1.3x at 20 %.
   `stare`: the brim shadow cuts the top 30 % of both glints flat (a glare). Whistle: hole 0.10 x 0.13, lip band
   0.05, keep the 4 ticks.
   OWNER: `cast/silbon.mjs`.

5. **Hands: three weird poses, fingers too thin (creature-hands; holdOver, setGently, lineup).** `pinch` closes
   thumb and index into an open pentagon (a wire loop) over the bone; `creep` f 8-12 kicks one finger out sideways
   at 90 deg and two fingers overlap; `grip` is a lump with stubs (a growth at his collar in every standing view).
   Finger width about 0.06 hh = 3-4 px in the room wides.
   FIX: fingers 0.13 -> 0.08 wide, taper visible. `pinch`: thumb and index meet at ONE point as a beak, each joint
   <= 35, enclosed gap <= 0.2 hh, the other two fanned 25. `creep`: bend only toward the palm, drawn as a 0-35 %
   shortening plus a tip curl, base spread 8, tips never closer than 0.10. `grip`: three curled capsules over the
   cord, hand at 9.8 hh in front of the shoulder, cord drawn through it.
   OWNER: `cast/silbon.mjs`.

6. **The bone row is a heap of crumbs (props-row, H-ROW and H-PLATE, n 101-206).** 206 bones in 220 cm overlap
   into grey rubble about 75 px high; "a long pale row" and the count carry 36-70 s.
   FIX: one rank, bones parallel, each at right angles to the back wall, pitch 4 cm (0.16 hh), tilt at most +-8 deg,
   none overlapping; at most 30 in a close view, the row leaves frame west from n 30 on; in H-WIDE it runs wall to
   wall as one pale band, `boneRow(n)` still counts n. H-ROW and H-PLATE: camera h 45 -> 150, pitch 35-40 down,
   so a long bone reads 90 px+ and the hand enters from the top.
   OWNER: `legend-silbon-props.mjs` (row), `legend-silbon-world.mjs` (the two views).

7. **Bones are stood on end, and there are two bone and two sack designs (creature-move-layBone f 21-59,
   setGently f 94-104; creature-props vs props).** He sets each bone upright like a fence post; his bones are cream
   with clover ends, the row's are blue-white with a heavy navy line; his sack stands tied or open, the props sack
   lies on its side spilling.
   FIX: the lower end touches first, the upper end comes down over 6 f to lie flat in the row's direction (that is
   the clack); `setGently` the same over 12 f, no bounce. One bone painter (the props one, mood-graded #d8d4c8 /
   #c8d8e0) passed into the creature for the held bone. One sack: the creature's, tied and open; drop
   "sack open + spill".
   OWNER: `cast/silbon.mjs`; `legend-silbon-props.mjs` drops its sack.

8. **Two thick posts stand between the lens and the entry bay (set-room H-HAMS, H-ROW, H-LAST, H-GRAN;
   world-blockout H-GRAN).** About 200 px wide each, centre frame, they split grandmother from his head in shots
   29-30 and cross his arm in 14, 22, 25. The bay sits at y 926 and her face at y 1162; the top 46 % is dark roof.
   FIX: no post within 1.5 hh of the bay's edges: hang the hammocks' inner ends on ropes (2 cm) from a tie beam
   at h 180, or posts Ø 10 cm outside that zone. H-LAST and H-GRAN: tilt 10 deg down (or cy 1000 -> 770) so the
   bay sits at y 700 and her face at y 930.
   OWNER: `legend-silbon-room.mjs`, `legend-silbon-world.mjs`.

9. **Shot 4 shows his back (creature-move-stare, yaw 150, 41 f).** No glints, no chin; only the hat wobbles, so the
   `stare` state is never seen and key I2's eyes on the moon are lost at 5 s. With the moon behind the house a
   front view on the moon is not possible.
   staging: keep P-LOW and the body at yaw 150; in the last 10 f of `rise` the head and hat turn 70 deg over the near
   shoulder toward the lens (3/4 profile): one full glint 16 px+ and the chin line cut the moon. If that proof looks
   odd, leave him a faceless black shape and give the first glints to shot 5.
   OWNER: `cast/silbon.mjs` (head turn), shot spec.

10. **`swipe` has no threat (creature-move-swipe).** He stands upright and flicks a forearm at hip height; the hand
    becomes a dot.
    FIX: waist 25, shoulders drop 1.0 hh, the near arm reaches forward-down to 0.9 of its length, fingers spread 35
    then `grip` over 4 f, closing 0.5 hh behind her; she passes under the forearm at 5.6 hh+; the head follows her.
    OWNER: `cast/silbon.mjs`.

11. **Hammock: a ribbon with a sharp crease, and `hammockLie` hangs from the floor (stock-hammock rows 1-2).** The
    cloth is a thin band with a V corner under the sitter; in `hammockLie` one anchor is at floor height, so she lies
    on a slide. Key I9 is a deep cloth she lies IN.
    FIX: cloth 0.9 hh deep at the sitter (near edge 0.35 above the seat, belly 0.55 below), dent 1.4 wide x 0.25
    deep with no corner (radius 0.6+). `hammockLie`: both anchors at 6.5 hh, low point 2.0 hh, head at 25 % of the
    span where the cloth slopes 30-35 deg, body a 0.5 bump inside the cloth, one arm over the near edge.
    OWNER: `stock/hammock.mjs`.

12. **The girl reads older and sterner than the sheet (stock-llano rows 1-3, stock-llano-b).** The hat is a smooth
    bowler; the brows slant down while she whistles; the plait and its ribbon are hidden from the front; the run
    cell holds both arms straight out (a sleepwalker). The hammock, earCup and crawl proofs use the default child
    and a navy granny, so the skirt on the hammock edge and in the crawl is unproven.
    FIX: brim 1.6x head width, crown 0.30, 3 weave rings + 10 brim ticks; default and `whistle` brows level, inner
    ends +0.03; plait over the near shoulder in front and 3/4 views, ribbon bow #d9a441 0.12 at its end. Re-run the
    hammock and crawl cells as `girl-llano` / `abuela-shawl`.
    staging: shot 5 uses the stock run swing, the reach only in its last 6 f; shot 22 crops above her waist behind
    the row if the skirt fails.
    OWNER: `stock/layers.mjs` (strawHat, plait), `stock/presets.mjs` (`girl-llano` face), `stock/proof/hammock.mjs`
    and `stock/proof/crawl.mjs` (re-run in costume).

13. **P-LOW and P-RUN waste the frame (set-porch cells 3-4; world-blockout P-LOW).** P-LOW: head at y 1087, the
    top 45 % empty sky, he is 790 px. P-RUN: the lower 60 % is a flat pale yard.
    FIX: P-LOW F 1000 -> 1350, tilt up 6 deg more: head at y 700, body 1070 px, moon Ø about 350 around a 290 px
    brim. Yard: cattle path, 12 grass tufts, 2 termite mounds, the fence shadow within y 330-900.
    OWNER: `legend-silbon-world.mjs`, `legend-silbon-porch.mjs`.

14. **Phone sizes missed in two views.** Shot 8, C-CRACK: the far figure is 80 px (914-994); DESIGN asks 300 px so
    the hat reads. Shot 14, H-HAMS: the gap glints are about 5 px.
    FIX: far mark from y 4500 to about y 1150 (300 px at F 1100, brim 79 px).
    staging: shot 14 ends on a 20 f push to F 1500 on the bay, or `gapFace` draws glints at 10 px minimum.
    OWNER: `legend-silbon-world.mjs`; shot spec.

15. **Small set faults.** (a) set-room blue views: thatch leaf ends hang like teeth across the entry bay, over his
    eyes: in that bay fringe <= 0.2 hh, sky #a8c4e8 clean. (b) props row 1: the ají is wine-dark; it is the film's
    only red and the weapon: #d2243c / #a01829, stems #4f7a3a, never graded below the calm column. (c) props
    tinaja is bare: one zigzag slip band #d8b070, 0.25 high.
    OWNER: `legend-silbon-room.mjs` (a), `legend-silbon-props.mjs` (b, c).

Not items: creature-lineup shows the default child and granny instead of the llano pair (re-render when 12 is
done). The `crack`, `gapArm`, `untie`, `sweep`, `hover` and `farWalk` sheets read; they inherit items 3 and 5.
