# Hachishakusama: design brief (29 Nov 2026, director)

Story: STORY-v1.md next to this file (starred H1 + A1 + F1 + E1; Jonny may still change hook/ending, so build every set and pose listed here).
Route: svg2d legend, same conventions as tools/svg2d/lib/legend-drude.mjs (Opus design, latest) and Fable's
legend-sandman.mjs / legend-korea.mjs / legend-taiwan.mjs (rich sets, big close shots, warm/cool painted light, hand-made
wobble seeded with hash(), no Math.random, no clock, no lettering anywhere). Jonny: "images need to be very rich in detail
and made with love"; new characters in the hand-drawn Ghibli look, very detailed, sleeves end before the wrist,
animals real. Grown-up proportions (long limbs, almond eyes with small pupils, thin dark outlines + one shade tone).

Write: tools/svg2d/lib/legend-hachi.mjs (namespace HS; API block in the header like legend-drude.mjs) and
tools/svg2d/scenes/hachi-sheet.mjs (one still per design, t = index + 0.5). Render the sheet with
`node tools/svg2d/render.mjs tools/svg2d/scenes/hachi-sheet.mjs out/hachi/sheet.mp4 --stills 0.5,1.5,... --dir out/hachi/sheet`
and a contact sheet (ffmpeg tile) to /mnt/project-files/videos/folklore-legend/hachishakusama/design/design-sheet-v1.jpg.
LOOK at every still yourself and fix what reads badly before you stop (faces, hands, hair, scale, anything floating).

## Light and palette
Hot Japanese countryside summer by day: deep cedar greens, rice-paddy jade, sun-bleached wood, cicada haze, blue
mountains behind. Night: indigo + cold moon blue, the house's warm tatami/lantern gold. HER colour = paper white
(dress + hat) that stays bright in every grade: she is the brightest thing in any frame she is in. Sets take night 0..1.

## Cast
- KENTA (boy, ~10, Japanese): short black hair with a cowlick, sky-blue T-shirt, khaki shorts, a sunburned nose,
  insect net + green cicada cage by day; night: plain cotton pajamas (pale grey). Poses: walk with net, look up,
  shocked, sitting on the futon knees up, holding breath (cheeks in, eyes huge), pouring salt from a bowl (two hands),
  eyes squeezed shut, grown-up Kenta (~25, same cowlick, hoodie) for the last shot.
- GRANDPA (jiichan, ~75): thin, bald crown, white side hair, white stubble, round wire glasses, indigo jinbei, bad
  right knee (slight limp, hand on it), cup of green tea that can fall + break. Stern / pale / scared faces.
- GRANDMA (baachan, ~72): small, grey bun, apron over a plum kimono-style top; her hand pressing over Kenta's eyes
  (frame 0), worried face.
- UNCLES (3 grown men, simpler but not bare: work shirts, towels round necks), packed around Kenta in the van.
- HACHISHAKUSAMA: 2.4 m tall (eight feet; head clears a 2 m hedge and a door lintel), very thin, white summer dress
  to the shins, wide-brim white sun hat, long straight black hair falling past the shoulders, very long pale fingers
  with one joint too many. Her face is NEVER fully shown: brim shadow, hair, or out of frame (O1: 60-80 % of the threat).
  At most a pale chin and lips in shadow for the van window. Poses: gliding (only hat + fingers above the hedge), standing
  full height far away in the paddies, bending (head below a lintel: as a SHADOW on the shoji), walking beside the van
  (dress + arm through the window, head above the roof line), the hat alone gliding past a balcony rail.

## Shots / sets (each a function returning { svg, faces } like legend-drude.mjs, with cam presets)
1. FRAME 0 `window(t, o)`: inside the farmhouse looking out through an open sliding window (big in frame), Kenta in
   the foreground from the side/back, Grandma's hand pressed over his eyes, Grandma half in frame. Outside: a tall dark
   cedar hedge across the garden; along its top a white sun hat glides, and long pale fingers curl over the leaves.
   Subject (Kenta's face + the hand) 35-55 % from the top, brightest area = the hat. o { push, glide 0..1 (hat moves
   along the hedge), fingers 0..1, grip 0..1 (Grandma's hand pressing), night 0 }.
2. `hedge(t, o)`: day, outside in the lane, Kenta with net looking up at the hedge; the hat gliding along the top;
   Grandpa at the far end for scale (hedge taller than him). o { cam, glide, kenta st, grandpa st }.
3. `paddies(t, o)`: wide day, rice fields, farmhouse, mountains, a tiny white figure far away at full height.
4. `engawa(t, o)`: the veranda/living room, Grandpa with tea; the cup falls and breaks (fall 0..1, shards).
5. `stairs(t, o)`: narrow wooden stairs, Grandpa going down, hand on the knee (creak plant).
6. `room(t, o)`: upstairs 6-tatami room at night: futon, four small cone heaps of salt on dishes in the corners
   (blacken 0..1 per bowl), paper charms on the window (charms carry only abstract brush marks, no readable text),
   small wooden Buddha figure, one paper lantern; the shoji door to the lit hallway. o { cam (wide | futon | door |
   window | bowl), night, tap 0..1 (charms tremble, a shape presses the window paper), kenta st }.
7. `shojiShadow(t, o)`: THE MOMENT WORTH SENDING: the shoji door close, lit from the hallway behind; a shadow of a
   tall figure stands there, its head bent under the top of the frame (it has to bend to fit), hat brim visible in the
   shadow. o { bend 0..1, lean 0..1 (shadow leans toward the gap), push }.
8. `kentaClose(t, o)`: Kenta's face very close at night, held breath, moon + lantern light; o { breath, tear, eyes }.
9. `saltLine(t, o)`: his hands pour a line of salt along the bottom of the shoji; the line turns black from the door
   side (black 0..1).
10. `morning(t, o)`: dawn light, Grandpa at the open door, every bowl black.
11. `van(t, o)`: inside a small Japanese van (kei van), uncles packed shoulder to shoulder around Kenta (eyes shut),
   Grandpa next to him holding his hand; outside the side window the white dress walks along, one long pale hand on
   the glass, head above the roof (out of frame). Paddies passing (scroll 0..1).
12. `jizo(t, o)`: a stone Jizo statue with a red bib and a small roof at the village edge road; the van passing
   (o { pass 0..1 }); `jizoBroken(t, o)`: the same statue broken in the rain, head on the ground.
13. `apartment(t, o)`: city apartment at night, high floor, grown-up Kenta in bed or at his desk lit by a laptop; through
   the balcony door a white hat glides past above the balcony rail (glide 0..1). Cold city blue + one warm lamp.

Also export small helpers for the board: characters at any position/scale (kenta, grandpa, grandma, uncle, hachi
full figure) with st objects, like DR.anni/oma.
