# La Lechuza, new version: design notes for T2 (22 Dec 2026)
Text only so far: no Codex picture exists yet. Where a picture later differs from a number here, the picture Jonny OKs wins; where it differs from the story, the story wins.

## La Lechuza (Opus designs and codes her; monster of the film)
- **Bar (Jonny 22 Dec 19:04 Berlin): "the monsters should look really dangerous and close to even disturbing", detailed and scary.** She gets the biggest detail budget of the film. Never pretty, kind, cute or funny; no gore, no blood, no cut skin; scary by design, never by looking broken.
- **The wrong thing about her:** the woman's face is not hers. It sits like a borrowed skin on an owl's skull.
- **Face:** ash-white, dead smooth, blue-violet hollows, too tight; quills grow out through hairline, temples, jaw. Eyes too big, round, all black, no white, one pinpoint of light, thin lids that never blink, no brows. Mouth a line far too wide, corners in the feather ring; needle teeth, dark gums, a small black hooked beak deep inside where a tongue should be. Face half in shadow, candle from below, moon as rim.
- **Body:** owl 2.1 m, starved, predator posture: head low and forward, bony wing joints HIGHER than the head. Wet ragged layers, umber and near-black violet (#5a3a22, tone #2e1c2a), small pale spots (#c9a56a), gold (#c98a3c) only where light falls through; bald patches, broken quills, ribs and keel under the thin breast. Long scaly grey-violet legs, joints bending the wrong way, huge black claws. Neck long and thin, its skin wrings like cloth when the head turns. Feather rows may start from `tools/svg2d/lib/legend-mexico.mjs` (`lechuza`, `OWL`), never its face.
- **The disturbing detail that tells a story:** tiny knitted baby socks, faded, no two alike, and a wooden rattle, tucked into her breast feathers like a nest. Nobody ever mentions them. They swing in shot 6; Nico's red sock (shot 7) then says enough. The rattle clicks once when she moves in shot 1 and once in the last picture.
- **How she moves:** dead still, then too fast; the head arrives first and the body follows; steps like a heron, claw by claw. No idle swaying, no person's gestures.
- **States:** `cry` 0..1 (jaw drops down to the throat, tall black mouth, teeth and beak inside, eyes stay calm), `smile`, `breath` 0..1 (chest up, ring feathers on end), `cloak` 1 closed .. 0 open (each wing on its own), `turn` 0..1 (head round over the back, body still: frame 0 AND the last picture, the same drawing) with `tip` (the head goes on tipping sideways, further than a neck can), `hang` (face upside down on a long neck), `bump` L / R.
- **Her tell, always:** while she cries, chest and throat never move. From 63 s on they do. It must be readable without sound.

## Nico (second hard piece, new in the bank)
10 months, white shirt, red socks (one lost at 20 s). Views: crawling toward us and in profile, pulling up on the basket, sitting and laughing up, in arms. Head : height 1 : 4. Goes into stock/ as a baby, with a README line.

## People (stock + `fine: true`, simple hands, `live()`)
Luz = stock child: black plait with marigold ribbon, long cream nightdress with red cross-stitch border, bare feet. Grandma = stock elder: grey low bun, dark green dress (#1f5a4a), rust shawl (#a8432f), cream cord at the waist. Neighbour = a voice, a shadow and a hand.

## Places (one night, one house)
From `legend-mexico.mjs` (house, room, mesquite, clothes line, moods), through `dressSet` + `lightRoom`. New: 1. the children's room with a wide window right over a low cradle (1-5), doorway to the kitchen behind it; 2. kitchen floor and back door with the washing basket (3, 5), a draught along the floor; 3. yard between hanging sheets (6-19); 4. the lane with the neighbour's shutter (21-23).
**The way she walks:** sits in the window (front) -> outside the shut shutter -> along the wall -> back door -> yard -> roof -> yard -> over the wall -> lane. The back door opens to the yard; the front shutter to the lane.

## Shared pieces (check once, before shots are built)
cord with countable knots (1, 4, 7, 11, 12, then falling to threads) · wing cloak with bumps · blanket (full look, empty) · red sock · sheets that move · shutter with latch, used for both houses · washing basket · one golden feather.

## Light
`mood(threat)` as in the old film: orange inside, violet and moon outside, never black. Shot 16 is the only warm light outside (lamp in the open door). Shots 20-23 slide from warm to cold.

## After the pictures: LOOK OK, "Yes, exactly like this" (Jonny, 22 Dec 20:28 Berlin)
The painted La Lechuza wins over every word above: `codex/lechuza-sheet.png` + `codex/key-I8.png` (best view) are the reference, match them exactly, the smooth mask-like face included. The still head has a normal closed mouth, the smile shows teeth, also in shot 1. The beak deep in the mouth shows only in the cry (shots 8, 12-13). `codex/RESULTS.md` says picture by picture which staging the build changes (face ~22-25 % of the height in shot 1, face upside down in shot 6, wings closed with two bumps in 11-12, body turned away in 18).
