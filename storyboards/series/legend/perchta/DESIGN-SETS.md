# Frau Perchta: sets, props and light (Opus design spec, 2 Dec 2026) -> builder builds, Fable checks once

Look: folklore first look (thin INK #1a1328 outlines, flat fills + ONE shade tone, bold saturated colour; warm safe vs
cold threat; never muted grey-blue, never near-black). Night rules: docs/rules/design-guide.md A8 (mean luminance
25-40 % in the first 8 s, <= 30 % pixels under 16 %; one warm source per room; the threat dark on a PALE patch with a
3-4 px rim). Sets + props go in tools/svg2d/lib/legend-perchta-sets.mjs (people live in legend-perchta.mjs, one owner
per file). Code base to adapt, not copy blindly: tools/svg2d/lib/legend-drude.mjs bedroom(), door(), kitchen(),
farmhouse() (same region, Bavaria/Austria); restyle them to the palette below. Every wobble seeded with hash(); no
Math.random; painted light = flat hand-cut blobs in screen blend, the warm pool a soft radial with >= 4 stops.

## One object, one colour, in every shot
| Object | Colour (fill / shade) | Read at phone size |
|---|---|---|
| Bedroom door (same door in shots 1-4, 12, 19) | painted teal #3f7466 / #2c5450, a cut-out heart in the top panel, iron latch handle #2a2630 | the door is the threat's way in |
| The offering bowl (shots 8, 9, 17, 18, 19, 22) | wooden #b9733a / #8a5228, a painted cobalt rim #2f5bd0 | the SAME bowl every time: the blue rim says so |
| Leni's quilt | indigo-lavender check #3a4aa8 / #b8b0e0, shade #28307a (Fable: quilts neither red nor cream) | |
| Sepp's quilt | teal-sky check #2f8a9a / #8fd0d8, shade #1f5e6a (his red suit is the warm spot; no red/orange behind him) | his bed = the target bed |
| Perchta's straw | warm rooms #ffd23f, cold (moon) light #f4d35e, shade #c9983a (FABLE-CHECK item 14: one colour per object) | straw bits link opening, sack, pyjama stalk |
| Knife, chain, needle, straw sheaf, the foot stamps | drawn ONCE in the people lib (legend-perchta-hag.mjs); the sets lib imports them (the dagger and the ring heap are deleted). Butcher's knife without guard; oval + bar links | |
| Smoked sausage ring | #8a2e22 / #5a1a14, white string #efe6d6; an OPEN horseshoe tied end to end with the string, the fat as 6 small dots | the string on Sepp's pillow (shot 5) is this string |
| Bowl / pot / ladle | bowl 24 across x 11 high, rim band 2.2 in #2f5bd0; pot 30 across with two side handles; ladle 38 long (the sets lib owns them, the people lib imports them) | |

## Sizes fixed with Fable's people spec (DESIGN-PEOPLE.md)
Back wall ends at 185 cm (the ceiling underside starts there), the beams hang to 173, door lintel 172 cm, mattress top 55 cm (Perchta is 204 cm upright and bends).
Goose foot = her RIGHT foot; shoe = left. Foot shadows in frame 0: a LOW moon behind her (hall window) stretches them
to a fan up to 90 cm long on the boards so they reach 25 % of frame height. In shot 22 the goose prints are the
screen-left line. Print + shadow stamps: copy the shapes from DESIGN-PEOPLE.md. Kids wear their night clothes at supper
too (plants Sepp's button front). Nothing red or orange directly behind Sepp.

## Sets
**S1 BEDROOM, night (shots 1-5, 12-19).** Room plan (FABLE-CHECK item 7; cm, x from the west wall; the camera is the fourth wall on the south side; back wall 3.6 px/cm):
- Room 340 wide. North wall: prayer corner x 30-80 (crucifix, and the holy lamp on its shelf at h 150); door x 140-222 (lintel h 172); window x 232-292 with the sill at h 93, its west 26 clear of Sepp's bed so Leni can stand at it.
- Leni's bed along the fourth wall, SIDE-ON, head end west (screen-left): 170 x 85, mattress top 55, headboard 95 high, footboard 65, side board 30 high with the heart cut-out, the square pillow 60 x 60 against the headboard. In the wide it is the bottom-left ground row, at most 830 px long and 25 % of the frame's height (foreground plane 5.55 px/cm).
- Sepp's bed against the east wall (x 258-338), END-ON, head north under the window: 165 x 80, headboard 85, footboard top at h 62 (7 above the mattress, so it never hides him), pillow 50 x 40 (footboard plane 4.68 px/cm).
- Quilts are thick feather quilts with a rolled edge; the checks are a bent mesh that follows every bulge (shoulders, belly dome, knees); 3-4 fold wedges each.
- Ceiling: the back wall ends at h 185. Above it the ceiling's UNDERSIDE: boards and two beams (x 85 and 255, hanging to h 173, faces 14 wide, #3a2f55) run toward the camera and converge on the door; a herb bunch hangs from the near beam. The flat plank area is the back wall only (under 20 % of the frame).
- Holy lamp: red glass #e06a2a, pool a soft radial 250 px across (4+ stops) on the shadow wall of the prayer corner; it warms the crucifix and a faint kiss on the top of Leni's pillow and her hair. Nothing warm east of the door.
- Pale wall: two rounded hand-cut blobs in screen blend (as on the kitchen wall), densest round the window, no straight edge, no seam. Walls: moonlit #8f9bd0 in the blobs, shadow wall #44588a, floorboards #5a3a3c with seeded knots.
- Camera presets (raked stage, one frame, two planes): the wide = CAM.bedroom (z 0.82); frame 0 = z 1.22 with cam.zf 2.5 (Leni's bed enlarged about its head end); the held moment = z 1.35 with cam.zf 1.6; the director sets x, y.
Details out of love: a carved wooden horse on Sepp's sill inside, frost ferns in the window corners, a hanging nightcap on Leni's bedpost.
Shot-close sets: **S1a floor at the door** (shot 2: camera 0.9 m high, 1.1 m from the door, pitched down 40 deg; the door's bottom rail y 380-470, the moon band 40 px under it, the lit wedge #b9cdf0 to #8f9bd0 filling the floor below, the goose shadow 520 px wide (10.66 px/cm), shank bars cut into the band; straw bits, mouse hole, knot hole and button stay); **S1b latch** (shot 3, the iron latch lifts, the heart cut-out glows faint moon-blue); **S1c door gap** (shot 4: camera 1.2 m high, 0.9 m from the door's edge, level; frame 86 x 153 cm (h 55 to h 208) at 12.5 px/cm; leaf screen-left 45 % with latch and heart, gap 24 cm = 300 px, jamb right 15 %, lintel underside y 450 with the beam and ceiling above; through the gap the hall is PALE: #b9cdf0 at the floor to #8f9bd0 at h 150, near-black only above h 190, one pane patch from the hall window on its far wall; Perchta stands in it: hood peak y 537, left hand on the door's edge y 975 (150 px), knife fist y 1200, tip y 1625).

**S2 KITCHEN (Stube), evening (shots 6-11).** Warm: ochre walls #e3a25a lit / #b06a32 shade, a green tiled stove
(Kachelofen #2f8a6a / #1f5e4a) with a bench, a ring of smoked sausages hanging from a pole above it, a table with the
porridge pot, a plate with one whole fried fish, wooden spoons; a corner bench and a small crucifix corner. TRUE SCALE (item 14; table plane 5.09 px/cm, table 75 cm tall, wall plane 4.1 px/cm): stool seat 40, wall benches seat 45, the sausage ends at h 176-180 (Sepp reaches 141 from the floor and 181 from the stool, so only the stool beat touches them), a 120 cm bench on the table's far side against the wainscot #6a3a2c (the children sit behind the table, Mama stands at its screen-left end; nothing red or orange behind Sepp). The window
on the back wall: outside a magenta-violet dusk #b0408a -> #5a2a7a over snowy hills, a dark tree line #2a1d3e; the
outside windowsill takes the blue-rim bowl in shot 8. In shot 8 a line of big three-toed webbed prints runs out of
the tree line in the snow (too small here: the shot is S2b). Warm source = stove fire door #f08a30 + one oil lamp.
Details: a dried wreath, a cat-scratched bench leg, a spoon rack.

**S2b WINDOW FROM INSIDE (shot 8, the danger sign).** The open window 80 % of the frame's width, the bowl (full) on the outer sill at the bottom, lilac snow, 5 print pairs coming out of the dark tree line #2a1d3e: the nearest goose print 110 px wide, the furthest 45 px, each with a pale rim #f0d0ff.

**S3 SILL OUTSIDE (shots 8 close, 9).** Full states (dusk, night 3): the front view pushed in 1.3x on the bowl (bowl 365 px, ground snow 15 % of the frame). LICKED states (dawn, nights 3, 7, 11): the camera at the window, 1.75 m above the ground (0.8 above the sill), pitched down 55 deg: the sill's snow cap y 300-656 with the bowl centred (540, 470), rim ellipse 400 x 311, 5 lick streaks #d89a5a 12 px wide, no porridge; wall shadow strip y 656-800; ground snow y 800-1920 with the goose print 390 px wide centred (400, 1380) and the shoe print 74 x 220 centred (760, 1400), toes toward the house. Dawn: snow lit #ffd9cc, shadows #4aa0a8, long icicle shadows. Nights 7 and 11: the same frame, sill cap 9 and 15 cm thick, the pair turned -25 and +30 deg. Close on the outside sill from outside: snow cap, frost on the glass behind,
the bowl. Shot 9 is DAWN (pink-orange sky #f08a6a over teal snow #4aa0a8): the bowl licked clean (lick streaks), one
webbed goose-foot print pressed in the snow beside it. Three quick versions (night 3, 7, 11) = same framing, the snow
piling higher, a different print angle.

**S4 KITCHEN MORNING (shots 20-21).** Same kitchen, morning sun from the window, pale gold #ffe2a0 patches, window sky #bfe3ff to #eaf6ff, snow white with #a9c4ee shadows, lit wall #f2c47a, stove door dark. Sepp at the table, a full bowl he pushes away.

**S5 HOUSE OUTSIDE, night (shot 22).** The farmhouse from the snow at night: big moon, violet sky #3a2a6a with a
magenta horizon glow, black-teal mountains; one window warm; the empty blue-rim bowl on its sill; the webbed prints
lead from the sill across the snow straight to the camera: stride 70 cm along each line, the lines 36 cm apart, goose = the screen-left line, shoe = the right line, toes to the camera, the last goose print 430 px wide.

## Props (legend-perchta-sets.mjs, local cm, feet/base at 0)
porridge pot + ladle; the blue-rim bowl (states: full porridge, half, licked clean with streaks; snow on it optional);
plate + fried fish; sausage ring + single sausage with a bite out of it + its loose string; stool; straw bits
(seeded, falling, drifting along the floor); straw sack (Fable owns its shape on Perchta; the loose bits are props);
chain, knife, needle, straw sheaf (people lib; the sets lib re-exports them); holy lamp; window (4 panes, frost, opens inward on a
hinge: shot 18 Leni opens it, cold air puff, snow dust); the goose-foot print and the shoe print (snow) and the
foot SHADOW pair for the door band: ONE stamp each, defined in the people lib (goose 46 x 49 cm, shoe sole 27 x 9), imported here; as a SHADOW fill #1b1a3a, crisp, shank bar 7 wide under the door; as a SNOW PRINT no ink, pressed in (#8fa6d8 night, #b9c9e8 dawn).

## Light states (name them in code as LIGHT.<name>)
moonBed (S1 night), moonBedWindowOpen (shot 18-19: an extra cold blue wash from the open window), stoveEve (S2),
dawnSill (S3), sunMorning (S4), moonOutside (S5). Each is a palette object; people take their two colour sets from
Fable's spec (warm = stoveEve/sunMorning, cold = moon*).
