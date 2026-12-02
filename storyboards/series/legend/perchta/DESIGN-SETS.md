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
| Perchta's straw | #e8c25a / #b8902e | straw bits link opening, sack, pyjama stalk |
| Knife | blade #cfd8e6 with one warm glint stroke #ffd08a, handle #4a2a1c | |
| Chain | #6c6f86 links, #c9cde0 highlight | |
| Smoked sausage ring | #8a2e22 / #5a1a14, white string #efe6d6 | the string on Sepp's pillow (shot 5) is this string |

## Sizes fixed with Fable's people spec (DESIGN-PEOPLE.md)
Ceiling beams 185 cm above the floor, door lintel 172 cm, mattress top 55 cm (Perchta is 204 cm upright and bends).
Goose foot = her RIGHT foot; shoe = left. Foot shadows in frame 0: a LOW moon behind her (hall window) stretches them
to a fan up to 90 cm long on the boards so they reach 25 % of frame height. In shot 22 the goose prints are the
screen-left line. Print + shadow stamps: copy the shapes from DESIGN-PEOPLE.md. Kids wear their night clothes at supper
too (plants Sepp's button front). Nothing red or orange directly behind Sepp.

## Sets
**S1 BEDROOM, night (shots 1-5, 12-19).** A low attic room under the roof: one slanted ceiling with two dark beams
(Perchta must bend under them), timber walls. Leni's box bed foreground left (frame 0: her face big, eyes over the
quilt), the door behind her centre-right; Sepp's bed against the right wall under the small four-pane window. In the
corner a red glass holy lamp (Ewiges Licht) on a small shelf = the ONE warm source #e06a2a, pool ~250 px. Moonlight
#cfe6ff through the window lays a crisp four-pane patch across Sepp's quilt; the door's bottom gap shows a pale moon
band #b9cdf0 (a hall window beyond lights the hall) directly under the bottom rail: the goose-foot and shoe shadows are
cut into that band. Walls: the wall behind Perchta's path must be clearly LIGHTER/bluer than her dark teal dress and plum shawl: moonlit wall #8f9bd0, shadow wall #44588a, floorboards #5a3a3c with seeded knots. Details out of love: a carved
wooden horse on Sepp's sill inside, frost ferns in the window corners, a hanging nightcap on the bedpost.
Shot-close sets: **S1a floor at the door** (shot 2, camera 20 cm high: floorboards, the moon band under the door,
straw bits drifting in, the foot shadows sliding); **S1b latch** (shot 3, the iron latch lifts, the heart cut-out
glows faint moon-blue); **S1c door gap** (shot 4, hall beyond is the pale moonlit band, Perchta dark on it with a moon
rim; near-black allowed only deep in the hall corners).

**S2 KITCHEN (Stube), evening (shots 6-11).** Warm: ochre walls #e3a25a lit / #b06a32 shade, a green tiled stove
(Kachelofen #2f8a6a / #1f5e4a) with a bench, a ring of smoked sausages hanging from a pole above it, a table with the
porridge pot, a plate with one whole fried fish, wooden spoons; a corner bench and a small crucifix corner. The window
on the back wall: outside a magenta-violet dusk #b0408a -> #5a2a7a over snowy hills, a dark tree line #2a1d3e; the
outside windowsill takes the blue-rim bowl in shot 8. In shot 8 a line of big three-toed webbed prints runs out of
the tree line in the snow (small but clear, catches the light). Warm source = stove fire door #f08a30 + one oil lamp.
Details: a dried wreath, a cat-scratched bench leg, a spoon rack.

**S3 SILL OUTSIDE (shots 8 close, 9).** Close on the outside sill from outside: snow cap, frost on the glass behind,
the bowl. Shot 9 is DAWN (pink-orange sky #f08a6a over teal snow #4aa0a8): the bowl licked clean (lick streaks), one
webbed goose-foot print pressed in the snow beside it. Three quick versions (night 3, 7, 11) = same framing, the snow
piling higher, a different print angle.

**S4 KITCHEN MORNING (shots 20-21).** Same kitchen, morning sun from the window, pale gold #ffe2a0 patches, snow
glare blue-white outside. Sepp at the table, a full bowl he pushes away.

**S5 HOUSE OUTSIDE, night (shot 22).** The farmhouse from the snow at night: big moon, violet sky #3a2a6a with a
magenta horizon glow, black-teal mountains; one window warm; the empty blue-rim bowl on its sill; the webbed prints
lead from the sill across the snow straight to the camera (the last print fills the lower frame).

## Props (legend-perchta-sets.mjs, local cm, feet/base at 0)
porridge pot + ladle; the blue-rim bowl (states: full porridge, half, licked clean with streaks; snow on it optional);
plate + fried fish; sausage ring + single sausage with a bite out of it + its loose string; stool; straw bits
(seeded, falling, drifting along the floor); straw sack (Fable owns its shape on Perchta; the loose bits are props);
chain (coiled, uncoiling); knife (Fable owns the grip pose); holy lamp; window (4 panes, frost, opens inward on a
hinge: shot 18 Leni opens it, cold air puff, snow dust); goose-foot print (snow: three toes, webbing ridge) and the
foot SHADOW pair for the door band (one shoe, one webbed foot), drawn to match Fable's foot shapes exactly.

## Light states (name them in code as LIGHT.<name>)
moonBed (S1 night), moonBedWindowOpen (shot 18-19: an extra cold blue wash from the open window), stoveEve (S2),
dawnSill (S3), sunMorning (S4), moonOutside (S5). Each is a palette object; people take their two colour sets from
Fable's spec (warm = stoveEve/sunMorning, cold = moon*).
