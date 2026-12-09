# CHECK-SETS: DESIGN-SET-B.md against Jonny's two pose sheets (Fable design check, 9 Dec 2026)

**Verdict: change before build.** Direction is right (warm mid-light, no black, blank labels, props for all six
panels). Still simpler than the sheets: (a) their sets are soft painted backdrops behind flat cel people, this makes
sets flat cel with one brown line; (b) four of six cameras miss their panel's backdrop; (c) six sizes or spots are off.

## A. Line
1. **Colour per material, not one brown:** line = the material's shade mixed 45 % toward `#3a2c26`: wood `#4a2c1f`,
   brass `#5c4627`, painted grey-green `#4b534d`, steel `#434a45`, boxes `#8a6a48`, stone edges `#a08b75`, wall
   joints `#c7b49d`, tile joints `#c3b4a2`, facade outside `#d6bea6`. `#5a4436` only as the fallback.
2. **Width follows the camera like the people's:** room objects 0.7 x the people's contour at that depth, props a
   hand touches 0.85 x, floor 1.2 px, cap 4.5 px: full figure 2.1 / 2.6 px (people 3.0), hand insert 4.5 px (people
   6.5; a fixed 2.3 px is a hairline there). Beyond 6 m 1.2 px at 0.6 opacity; outside a window 1.0 px at 0.45.
## B. Tones and palette (hexes are read by eye: sample each named area on the sheets once to confirm)
3. Big planes (wall, floor, sky, street) get ONE soft linear gradient base to shade: walls base at 1.5 m, shade at
   the ceiling and in the last 1 m before a corner; floor base under the windows, shade toward the camera. Props
   stay hard cel, and polished ones add a third LIGHT tone as a hard streak: rail top (15 % of its width), desk and
   counter top faces, one streak per baluster, shelf front edges, box lids.
4. Shelf bays: `#4a514b` behind the boxes and a 0.05 m shadow band under each board (`#3a2c26` at 0.25). Stair:
   treads base, risers shade, a 0.02 m nosing with a line under it.
5. Boxes: a lid (line 25 % down, 0.01 m overhang) and a cream label, NO tape strip (none on the sheets); a finger
   hole r 0.015 m on 1 in 3; widths 0.30 / 0.34 / 0.38 x 0.30 high, 15 % of slots empty, 1 bay in 6 holds ledgers
   or a folder stack, picked by index. No noise: keep; the sheets' faint stone speckle is a named departure.

| Role | Design | New: base / shade / light |
|---|---|---|
| Wood (rail, desk, chair, tops) | `#6e4630` / `#53331f` | `#84543a` / `#653d29` / `#a87550` (sheets: lighter, redder) |
| Painted grey-green (wainscot, counter, frames) | `#6f7768` / `#596053` | `#7b877d` / `#667167` / `#93a096` (cooler sage) |
| Steel shelving | as woodwork | `#68716b` / `#4f5751` / `#8a928a` |
| Brass | `#b08a4a` / `#8a6a35` / `#e0c48a` | `#97753f` / `#6f5430` / `#cdaa66` (antique, not gold) |
| Boxes; envelope | `#c9a77a` / `#ad8a5f`; none | keep, lid `#d8b98e`, label `#eadcc2`, hole `#6b4f38`; envelope `#f4ead6` / `#e0d3ba`, 0.22 x 0.10 m |
| Floor tile; wall | `#cdbfae`, joints `#b3a593`; `#d9c8b4` | floor `#d8cab9` / `#c9baa8`; wall keep, joints as 1 |
| Outside a window (day) | `#e9eef0` | sky `#d5e0e6`, facade `#f0dfca`, its openings `#cdd3d6` |
| Banker's lamp shade; umbrella | none; `#3a302d` / `#2a221f` | `#6d7a5e` / `#56634b` (dull); `#4a4340` / `#38312e` / `#5e5653` on alternate panels |
| Street | `#8d96a0` (also the sky) | flags `#7e8894` near to `#a2abb5` far; air `#aeb6bf`, haze `#bfc6cc`; amber windows `#f2b65c` up to `#f8dc9e`; iron `#3d4646` / `#2c3434`; leaves `#7f9482` / `#6a806f` |
## C. Light
6. Sconce and globe glass: radial `#fff6dc` to `#f8dc9c` at the rim, line `#c9a661`; halo r = 3 x the glass radius,
   0.55 to 0; wall wash r = 7 x at 0.25 in `#f3d9a6`. Day levels: sconce 1; globe 0.6 (lit glass only, no halo
   against the window); banker's lamps 0.3 (a pool r 0.35 m on the top, no halo).
7. Window light: no hard cool rectangle; a feathered wash `#fff6e6` at 0.20 (0.3 m soft edge) stretched toward the
   camera. The window is the brightest area of every interior frame.
8. Evening: multiply by `#b3b9c6` (blue-grey like the street panel, not violet `#b8b0c8`), practicals added after
   it with halo r x 1.5 and opacity x 1.3; outside turns dusk `#93a0b0`, facade `#a7adb6` with 3-4 amber panes;
   people take half the tint so faces keep their colour.
## D. Depth
9. Recede by mixing toward the air colour, not by desaturating: interior back layer 25 % toward `#f3e6d2`, outside
   a window 55 %; street middle (trees, lamp) 35 % toward `#bfc6cc`, far buildings 65 %. The facade outside keeps
   faint line detail (cornice, pilasters, 3 arched openings a storey: 12-16 lines), not a flat block.
## E. Layout (1080x1920: a full-length figure at 65 % of the height shows only 1.5 m of set width at the actor)
10. Fails now: desk mid-hall with the stair behind it (panel: wainscot wall 1 m behind, map left, window right).
   Counter across the aisle mouth, shelving behind (panel: window behind, both people in FRONT of the counter). Low
   reach at the lowest shelf (panel: second shelf; table with lamp and box under a window behind him). Stair camera
   sees no window (panel: arched window behind the upper steps). New plan:

| Thing | New value |
|---|---|
| Back-wall windows | x -1.5, 1.5, 4.5 (were -4, 0, 4); 3 x 3 panes 0.6 x 0.5 up to the springing at 2.7, a transom, a fanlight with 3 radial bars and an inner arc r 0.3; bars 0.06, frame 0.10 |
| Left wall at the stair | ashlar stone, no wainscot: blocks 0.9 x 0.45, plinth 0.5; an arched window centre z 6.0, width 1.8, sill 2.0, top 4.0; a door 0.9 x 2.05 on the back wall at the landing, x -5.75 to -4.85 |
| Stair | rail top 0.76 above the nosing line (0.9 puts the hand at the chest, the panel has it at the waist); round rail 0.065; one turned baluster 0.035 per tread; rounded first step 0.25 wider; sconce (-5.95, 2.05, 4.15), globe 0.20 |
| Desk | centre (-1.2, 0, 8.0), long side along x; chair (-2.3, 0, 8.0) facing +x, slat back, top 0.98; map 0.45 x 0.60 on the back wall at (-3.0, 1.85); banker's lamp (-0.7, 0.76, 8.25) |
| Side table (new) | (1.5, 0, 8.55), 1.1 x 0.5, top 0.74, four legs; banker's lamp at its left end, a lidded box at its right |
| Shelving | runs x 3.35-3.8 and 5.2-5.65, z 3.2-8.0, depth 0.45, aisle on window 3; SIX shelf tops 0.12, 0.54, 0.96, 1.38, 1.80, 2.22; 5 flat folders 0.35 x 0.25 x 0.02 on shelf 2 at z 6.3 |
| Counter | x -0.3 to 3.0 at z 2.2; pendant globe 0.30 on a brass rod at (1.5, 2.15, 2.4) (was y 3.2); banker's lamp (0.2, 1.05, 2.2) |
| Props | carry box 0.50 x 0.30 x 0.36, lid 0.08, label 0.16 x 0.06 (was 0.45 x 0.3 x 0.3); `umbrella.handle` = the lower end of a straight shaft, 0.68 m under the apex, a 0.08 m stub below the fist, no crook (was "just under the canopy"); dome 0.28 m |

11. Cameras: `desk` square to the back wall, sitter in profile facing +x. `counter` along +z, people at (0.9, 0, 1.5)
   and (2.15, 0, 1.5), 9 m or more away so window 2 keeps 0.55 of its size. `aisle`: kneeler (2.75, 0, 6.3) facing
   +x, camera behind the counter line; anchors `shelf.2.front` (3.35, 0.54, 6.3) and `files.low` on that shelf.
   `carry` on x 4.5 along +z. `wide`: 12 m across 1080 px leaves the hall 20 % of the frame height: show the left
   6.5 m (stair, counter, desk) on a diagonal instead.
## F. Street
12. Flagstones 0.8 x 0.5 m, no cobbles. Facade parallel to the walk 2.5 m behind it, ending at a corner onto a square:
   rusticated base to 0.9 m, arched amber windows 0.9 x 2.2, sill 1.0, every 1.9 m. Lamp 3.4 m tall, 6 m behind;
   trees at 7 and 9 m; far buildings as haze with 6-10 window dots; a leafy branch in the top 0.4 m. Rain 0.40 near /
   0.20 far, 10 deg off vertical; 8 ripple rings (`#dfe6ea`, 0.4 s each); a warm streak under each amber window.
## G. Open (default in brackets)
- Sheet close-ups blur the backdrop; story.md 5 says the whole frame is sharp. [No blur: in `hand-*` the backdrop is
  the back layer without lines at 40 % less contrast. Ask Jonny.] Three banker's lamps share the `desk` level. [Yes.]
- Stale: part 1's intro still names look B and `DESIGN-PEOPLE-B.md`; the people are `DESIGN-TALKER.md` + the sheet rig.
