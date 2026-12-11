FIX 15

Painted Skin design check (Fable, 11 Dec 2026). Targets: Codex sheet, key-I1 / I3 / I8 / I10, DESIGN.md, DESIGN-SETS.md.
hh = head height, px at 1080x1920, frames at 30 fps. Order: most visible on a phone first. set-study skipped (rebuild).
Director's notes are merged into items 5, 6, 10 and 15.

1. **Demon body is a pipe-cleaner figure** · creature-lineup, all 5 views (frame 0, shots 1-2, 28).
   Wrong: arms and legs are even tubes with a light stripe down the middle and a dot on every joint; the shift is a
   narrow column with a spiked collar; hair is a narrow curtain; chevrons are ~20 loose ticks. Codex: tapered limbs,
   wrap shift, hair mass twice the shoulder width, braids of stacked chevrons.
   Fix: upper arm 0.19 -> 0.13 at the elbow, forearm 0.15 -> 0.10 at the wrist, thigh 0.26 -> 0.17, shin 0.18 -> 0.12.
   Remove the centre stripe and joint dots; one shade band #355a3d on the rear 35 % of each limb, one light #8db07a
   0.05 on elbow, knee and 4 knuckles. Hand: palm 0.30 wide, each lobe 0.09 wide at its base (now rake tines).
   Shift: wrap V, left over right, 0.3 below the neck, crossing line down to the belt at 3.6; width 0.62 chest, 0.56
   belt, 0.95 hem; 9 hem points between 1.0 and 1.7, 3 of them #3f4d4b; 4 fold lines.
   Hair: mass 1.9 wide at hip height in the front view (now ~1.2), outer strands 8 deg out, tips pointed with 2-3
   jags (never round); chevrons only as braids: 4 locks, 10-12 chevrons each, pitch 0.11, 0.16 wide, #4a3a78.
   OWNER: legend-pskin-creature.mjs

2. **The empty skin reads as a girl's body** · creature-skin-flat rows 1-2 (frame 0), creature-shake (shot 2).
   Wrong: flat = a girl lying on the table with grey shins and shoes hanging over the edge and stiff straight arms;
   held = a living girl in a T-pose (arms 45 deg out) with a black hat (the demon's crown), green epaulettes and
   white boots over green feet; the demon's face is fully hidden though shot 2 plays her `grin`.
   Fix: no legs, feet, shoes or hands on the cloth in any state: sleeves end in flat empty cuffs 0.40 wide (cream
   inside #f4ead8 as an ellipse 0.10), the skirt ends in its band. Eyes real holes 0.16 x 0.07 showing what is behind.
   `flat`: robe laid out 1.25x wider than worn, sleeves spread 35 deg with one elbow fold, skirt 1.2 over the near
   table edge with 4 fold lines, head 3/4 face up, hair fanned 0.8 on the table.
   `held`: arms hang 10 deg from the trunk, flap +-25 deg (lag 4 f). Skin centre 0.9 hh to screen-left of the demon's
   centre line, hold points 5.6 high: her head is fully clear of the skin, 330 px+ wide, her shift and legs beside it.
   OWNER: stock/skin.mjs (cloth) · legend-pskin-creature.mjs (hold offset)

3. **Girl: mouse-ear loops, tight sleeves, no cloud borders** · stock-slots, stock-presets, stock-presets-views,
   creature-skinWipe frames 3-12 (shots 3-19).
   Wrong: the loops are two solid discs ~0.45 hh at the sides of the head (space buns); the pin floats above them;
   sleeves end mid-forearm on long bare arms; the skirt band is a 0.08 dotted line. Codex + key-I3: two thin standing
   loops on top, wide sleeves and a wide skirt, both with cream cloud borders.
   Fix: loop 0.22 wide x 0.26 high, ring 0.05 thick, a real hole (background shows), centres +-0.13 from the midline,
   base 0.04 into the crown. Pin 0.9 long, horizontal through both loop bases, #eef3ea, bead 0.05 hanging 0.12.
   Sleeves to the wrist, cuff 0.45 wide, cream cloud band 0.12 on each cuff. Skirt hem at 0.30, hem 1.5x the hip
   width, skirtBand 0.28 high with 5 cloud scrolls #f4ead8. Blush #e7a39a discs 0.12 at 60 %.
   OWNER: stock/woman.mjs (loops) · stock/presets.mjs (girl-loops) · stock/layers.mjs (hairPin)

4. **splitCorner reads as a green olive on her lip; greenWrist rim reads as a bandage** · stock-presets bottom row
   panels 2-4 (shot 5, head 620 px+), stock-presets-strike bottom row (shot 26).
   Wrong: a solid green oval 0.12 x 0.07 with a tiny dark centre sits on the lip end. The wrist rim is a straight
   cream band 0.09 thick; no nail-tips shown.
   Fix split: a wedge that continues the lip line: 0 wide at the corner, 0.10 long, 25 deg up-out, 0.05 open at 60 % of
   its length, pointed outer end; fill #1c0f1c; green #4f7f52 only as a 0.012 rim; 3 teeth #efe6d0 0.035 from the
   upper edge; 2 skin flaps 0.015 #dcb49c; the lip #b8334a runs on along the lower edge for 40 %. Shot 5: 90 px+ long,
   each tooth 28 px+.
   Fix wrist: rim 0.04 thick, 3 waves of 0.03, one curled flap 0.06; 2 nail-tips 0.10 #1e1a22 through the mitten end.
   OWNER: stock/layers.mjs

5. **Bedroom is grey boxes** (director's note) · set-bedroom + set-bedroom-states, every view; compare key-I8 / I10.
   Fix: pillows = round bolsters 55 x 18 cm, #e9dcc0 / #cdbd9c, end disc 5 cm #b8334a. Quilt = soft shape with 3 fold
   lines, 25 cm scalloped fall over the bed side, #6a4a7a / #4d3560, 9 cloud scrolls #c9a24a of 14 cm (each drawn
   once), cream turn-down 20 cm #f4ead8.
   Floor = boards 18 cm wide running to the door, 3 tones around #7a4a32 / #5f3826, seams 2 px #4a2c1e, staggered end
   joints; delete the diagonal grid lines (11, 16, 19, 25, 31, 41, 43).
   Walls: 2 landscape scrolls 45 x 120 cm (mountains in 3 tones, no writing) on rollers; one shelf 90 cm with 3
   blue-white jars 18-30 cm (#e8eef2 / #3f5f94); 3 grain lines on each post.
   Curtains: 6 fold lines each, #7a2f4a / #4a2038, tie-back rope #c9a24a with a 30 cm tassel. Valance: cloud-scallop
   band 22 cm, 7 scallops, #c9a24a line on #5a2038, replacing the zigzag teeth (25, 30, 39).
   Screen: 3 panels, frame 6 cm, lower lattice strip 25 cm (square-in-square), paper #f3e3c0 (now a blank white box).
   Mirror (43): rim ring 3 cm with 8 knobs, carved stand; wainscot line + one scroll edge behind it.
   OWNER: legend-pskin-bedroom.mjs

6. **Bedroom light: no warm safe state, lamp-out too dark, two empty views** (director's note) · set-bedroom 11, 19,
   25, 27, 34, 40; states "bed-close lamp 1", "fight lamp out", "42 candle out".
   Fix: lamp-lit = #ffc46b on wood #7a4a32 over 60 %+ of the frame (walls near #c99a6a), cool only at the door paper.
   Lamp-out: mean luminance >= 22 %; the moon through the door throws one flat cool shape on the floor, #bcd8ff at
   35 %, about 2.4 x 1.6 m with the lattice bars as shadow lines (no blur). Only the last SWISH frame of 44 may be
   near black (0.8 s).
   40 chen-below: boards + the carved bed base over 30 %+ of the frame, quilt edge hanging in at the top.
   34 brush-floor: boards + a rug corner with a cloud border + one bed leg.
   OWNER: legend-pskin-bedroom.mjs

7. **All fours: the trunk is a box** · creature-allFours frames 3-12, creature-allFours34 frames 3-8 (shot 28, I10).
   Wrong: a straight grey block with a flat square end and the belt at its very end (reads as a telescope); legs
   fold as zigzag sticks behind it; hem points gone; the face hangs inside the hair. No danger.
   Fix: trunk on 3 points: hips 2.2, mid-back 2.45, shoulders 1.7; hull 0.62 (chest) -> 0.50 (hips), rounded rump
   radius 0.25; belt 35 % in from the hips, tails hang straight down 0.6. Hem: 9 points hang 0.5-1.1 from the hip
   line, lag 4 f. Legs: thigh 50 deg forward-down, knee 0.9 high under the belly, toes locked on the floor, no joint
   above the hip line. Elbows 25 deg out, hands flat, lobes spread 20 deg.
   Head lifted 25 deg, face 3/4 to camera, chin 1.1 high, mouth clear of hair (centre gap 0.5), 150 px+ wide in shot
   28. Hair over 60 % of the back line, pooled 1.2 wide on the floor each side. Lit at most 60 f.
   OWNER: legend-pskin-creature.mjs

8. **Slide-off, pile and roll: tray, small corpse, paper towel** · creature-slideOff frames 3-12, creature-skin-flat
   piles and rolls (shots 28, 31).
   Wrong: the edge is a flat cream board 1.1 wide and the crone under it stays rigid; the pile is 0.9 x 0.15, grey,
   with a whole head in profile (a small body at her feet: breaks "cloth only"); the roll is a blank cream tube with
   a 0.2 face; no brush drop; the demon stands still for 6 frames.
   Fix: edge = garment width at that height + 0.1 per side, 3 waves of 0.03, rim 0.05 #f4ead8, shadow line 0.03.
   Under the edge from f 4: shoulders drop 0.3, sleeves hang vertical. f 14-20 pile 1.6 x 0.35, 5 folds: 55 % brown
   #6b4a34 / #523726, 15 % apron #cfc4ad, 30 % lining #f4ead8. No head volume: the face is a flat oval 0.6 x 0.45
   with 2 real eye holes, one crease across, half under a fold; bun flat.
   Brush drops f 12-22 beside the pile, one bounce of 0.3. Demon rises +0.6 hh over f 4-14, `grind`.
   Roll 0.5 x 2.2, girl side out: pink band #f0bfae 0.7, lilac band #b9a6d2 0.9, cloud border 0.15 at both ends, face
   0.45 wide with hair and loops crossing twice in 30 f, cream 3-turn spiral at the end.
   OWNER: stock/skin.mjs · legend-pskin-creature.mjs (rise, brush cue)

9. **Demon shadow has no teeth, no claws** · creature-shadow, both rows (shots 13-20, 29; key-I8).
   Wrong: girl and demon shadows are the same class of blob; spikes ~0.1; hair is one mass; hands hide in the
   outline; the girl's feet are 0.85 clubs.
   Fix demon: muzzle 0.12 forward of the brow line; mouth notch 0.22 open with 5 + 4 teeth as outline notches 0.08 x
   0.12 (20 px+ each on the door); crown spikes 0.20-0.30; 14 strands separate from the shoulder down with paper gaps
   >= 0.05 (12 px+); hands 0.3 off the thigh, lobes spread 25 deg, nail-tips in the outline; hunch 0.6. Risen (16)
   she tops the girl shadow by 0.6 hh + spikes.
   Fix girl: skirt to 0.15 above the floor, feet show at most 0.25 past the hem; loops as open rings (item 3).
   OWNER: legend-pskin-creature.mjs

10. **Lane is flat blue-grey; heap is blobs; burner is a bucket** (director's note) · set-lane, all views.
    Fix light: lantern 42 x 48 cm, #c8323c / #8f2030, gold caps #c9a24a, tassel 25 cm, lit core #ffc46b over 40 % of
    the body; nearest lantern 150 px+ wide in lane-track, 220 px+ in stall and taoist-close. Per lantern one ground
    pool 2.4 x 1.0 m in 2 flat steps (#ffc46b at 50 % and 25 %) and a wall wash radius 1.2 m #a86a4a at 30 %; 3
    shutters with a 4 px warm slit. Night mean luminance >= 22 %, pools >= 45 %. Dawn: lanterns out (#7a2f3a), sky
    #9aa4b4, mist band 1.2 m #c4c8d0 at 40 %.
    Fix heap (heap-med, madman-close, chen-close): 3 baskets 40-60 cm with a 2-tone weave #8a6a3c / #6b4f2a, one
    upturned as the madman's seat (45 cm); 2 broken jars #3f6f7a with a jagged rim + 4 shards; 14 straw strokes
    #c9a85a; 2 rags #5c6a6e / #7a4a32; each drawn once. Pad: woven mat 120 x 70 cm #9a8458, 9 frayed strands.
    Temple: bronze tripod burner #7a6a3a / #54482a, bowl 60 cm, 3 legs of 25 cm, 2 ring handles, ash mound, 3 sticks
    of 30 cm with tips #e0503a.
    OWNER: legend-pskin-lane.mjs

11. **Wang reads as a woman; Taoist and crone can only smile** · stock-slots heads, stock-presets lineup, -views.
    Wrong: Wang has the women's lashes, eyes and jaw, plus flared trumpet cuffs. Taoist and crone have closed smile
    arcs in every view (no stern, no fear); the Taoist's hair is a white cap with a bow; the crone's bun is a ball
    on a stalk.
    Fix Wang: no lashes, brows 0.05 thick and straight, jaw +8 % wide, sw +10 %; straight wide sleeve 0.50 at the
    cuff hanging 0.35 below the wrist, no flare.
    Fix Taoist: open eyes, iris 0.06, lid line; white brows 0.07 thick, inner ends 15 deg down (stern default);
    hairline + ears visible, knot 0.3 with wrap 0.08; trim band 0.10 #1e1a22 on cuffs and hem (key-I10).
    Fix crone: open eyes by default with 2 crow's-feet lines; arcs only in `warm`; bun 0.26 seated on the crown
    (overlap 0.08), no stalk.
    OWNER: stock/man.mjs · stock/elder.mjs · stock/presets.mjs

12. **Strike: seated body floats off its shoes; only the arm moves; steel sword** · stock-presets-strike rows 1-3
    (shots 27-29, 35).
    Wrong: row 2 sits 0.5 hh in the air, shoes detached on the floor (limb glitch); rows 1 and 3 keep the body as a
    post (reads as pointing); the blade is thin and grey, not the peach-wood sword of the props sheet.
    Fix seated (madman + stick, shot 35): seat on the upturned basket 1.8 hh high, thighs forward, shins down into
    the feet, foot lock.
    Fix standing: raise 8 f with trunk 8 deg back, free hand 0.4 out; down 6 f with trunk 18 deg forward, front foot
    steps 0.4, head +5 deg; hold 2 f; sleeve and beard lag 3 f.
    Sword: the props sword, #c8935a / #9a6a3c, blade 0.11 hh wide.
    OWNER: stock/presets.mjs (strike) · stock/man.mjs · stock/elder.mjs

13. **Smoke: a fade, a lettuce, a sprout** · creature-smoke, frames 2-11 (shots 29-30).
    Wrong: frames 2-3 fade the whole figure by opacity; then one 0.9 hh pale clump; the stream is a straight stalk.
    Fix: f 0-8 the silhouette breaks along 8 cuts into 9 opaque shapes (no alpha under 100 %); at f 8 the cloud is
    3.0 wide x 1.6 high, 4.5 wide by f 28. Shapes 0.5-1.1 hh, 3-4 scroll lobes and one curl each; 50 % #3f5f4f, 35 %
    #5f8a66, 15 % #8db07a on top edges only; each turns 12 deg per frame, bobs +-0.08, rolls 1.2 hh/s.
    Stream: 3 S-bends, amplitude 0.30 -> 0.05, width 0.5 -> 0.06, 2 side wisps 0.4 long, 30 f; the cloud loses one
    shape every 3 f, the last one snaps in over the final 4 f.
    OWNER: legend-pskin-creature.mjs

14. **Demon head, 3/4 and profile: stray bar, hook ear** · creature-faces bottom row, creature-faces2 all four.
    Wrong: 3/4 shows a straight vertical bar beside the cheek (3/4 R) and the temple (3/4 L) plus a stepped stray
    outline at the hairline; the far eye shrinks to a 0.05 crescent; in profile the ear is a hook loop hanging at
    the cheek, the face front is flat, the teeth are a small box; lock ends are round.
    Fix: the far-side lock ends behind the head outline or is hidden past 20 deg yaw; far eye >= 60 % of the near
    eye's width, pupil kept. Profile: brow ridge 0.05 proud, nose 0.06, jaw 0.04 forward, pointed ear 0.16 at 30 deg
    up in the lock gap, mouth line 0.30 back from the front with 5 + 4 teeth. Lock ends taper to 0 over 0.25.
    Front calm / grin / grind: pass, keep.
    OWNER: legend-pskin-creature.mjs

15. **Brush tip is maroon, not red** · props "brush" + "brush in hand" (frame 0, shots 18, 28, 31, 43).
    Wrong: the tip reads dark brown at phone size; red is the film's signal colour.
    Fix: bristle base #f4ead8 on 45 % of its length, tip #d0303c on 55 %, one highlight; tip 24 px+ in frame 0 and
    50 px+ long when the brush is the hero (220 px). All other props: good, keep (director's note).
    OWNER: legend-pskin-props.mjs

Open (default): curtains follow the keys' crimson (#7a2f4a), not "dark" from DESIGN-SETS section 2 (use #7a2f4a).
