# Come tomorrow: look (Opus 5.6, 23 Dec 2026, STORY v2, LOCKED)
Our folklore look (paper 4), finish of Kuntilanak / Izanami / The Unquiet Grave. SIMPLE HANDS everywhere (one shape, thumb, short lobes, no nails, no knuckles) except ONE finger. No blood, no wound.
STORY.md and this file win over every picture. hh = one stock head. Hexes before the mood grade.

## 1. THE WITCH (`folklore/cast/nale-ba-witch.mjs`, designed + coded by Opus, never from the base)
**Idea:** she has no face, only wet cloth over a skull. The cloth can take the shape of whoever she calls like. Truth = `google/witch-big-v1.jpg` (face, body, cloth), `witch-sheet-v1.jpg` (kind face, middle right). Jonny: "Yes, that's her".
| part | what |
|---|---|
| body | twice the door (H ~13 hh stretched), starved, blue-grey #5d6f7c / #34424f, spine bumps through the silk; back bends over like an umbrella handle, head hangs in front of the chest, BELOW the shoulders, tipped sideways like someone reading |
| silk | wedding sari, rotten turmeric yellow #b07a1e / #5f3d12, woven gold border #d9a83a, torn wet hem, dead marigolds #a8501c. Always dripping, also before the rain |
| face, `kind` 0..1 | 0 = `skull`: stretched cloth with folds, two black sockets with one cold white point, mouth sucked open far too deep, threads of cloth across it, half in shadow. 1 = Mom's soft face pulled out of the same cloth, eyes closed; the two black holes stay visible at the wrong place (temple, cheek) until shot 26 hides them under the hood and umbrella. Moves in 14 f like cloth pulled tight, never a morph |
| mouth | `kind`: normal talk driver. `skull`: opens without a sound, the cloth is sucked in with every breath |
| THE FINGER | right hand, pointing finger as long as her forearm, thin, slightly crooked, CHALK WHITE #f2efe6 from knuckle to worn tip, dust or white drops. Brightest thing in every picture it is in. 220 px+ in 1, 2, 17, 27. All other fingers short and simple |
| bangles | green glass #1f7a55, some cracked, both wrists. Her sound: they clink when she moves, and go away over the roof when she leaves. SILENT from shot 23 on, one clink on the finger in 27 |
| hair | long black wet ropes, `chain()`, lag 8 f |
**Moves (only hers):** she never walks upright: the finger leads, slides along wall and door, the body is pulled after it. Leaving = folds up joint by joint, backwards, up over the roof edge. In 17 the finger is dragged to the words against her will. No run, no jump at the camera, no scream with sound.

## 2. PEOPLE (movement base, new head, hair, clothes, colours; nobody walks through two legends unchanged)
| who | base | identity |
|---|---|---|
| Asha, 10 | `makeGirl` (Kuntilanak girl, 2 plaits) or `makeLuz`, builder's choice after a look at the arm lengths | dark brown skin #a9683c / #82492a, two braids with red ribbons, plain bottle-green cotton dress, bare feet |
| Ravi, 5 | `makeNilo` is Hoichi's; take `makeEmil` (sandman) | short thick black hair, white vest, khaki shorts, bare feet |
| Mom, ~32 | `makeMama` (Kuntilanak) with a sari drape instead of the sarong | clean turmeric-yellow cotton sari with thin red edge, bun, green glass bangles, cloth work bag, RED umbrella |
Check with the coordinator that the parallel builds don't use the same three. Moves: `hush`, `ears`, `door`, `pull`, `hugKneel`, `touch`, `write` (chalk), `kneel`, `bedEdge`, `feel`. NEW: ear on the door, tie the ribbon, hold the umbrella, throw herself on the bar.

## 3. SET `nale-ba-house` (new; structure may come from the bank, the look is new)
Poor small house in a Bangalore lane around 1990: clay-plastered brick wall with broken plaster, tiled roof, old dark teal wooden door #1f4a4a, high stone step, red oxide floor, ochre walls, brass oil lamp #e0ad3c, clay water pot, mat bed, calendar without writing, window with iron bars. No gods, no temple, no religious signs anywhere.
**The words:** COME above TOMORROW, big thick hand-drawn white chalk, as wide as the door, the only writing in the film. One helper `doorWords(run 0..1)`: 0 fresh, 0.15 the feet of TOMORROW run (20), 1 only COME and white streaks (28). TOMORROW is never seen between 20 and 28. In 21-26 the words are never in the picture.
**The marks:** short white strokes beside the door: 1 (6), 2 (9), 3 (17), then 5, 9, 15, 20 (18).
| view | shots | what |
|---|---|---|
| CUT | 1, 14 | the house cut open: lane left, door in the middle seen from the front, room right. SAME camera |
| WORDS | 2, 6, 17, 18, 20, 28 | front of the door, close; 28 = 2 without the finger and without TOMORROW |
| EAR | 3, 5, 8, 13 | her head at the wood, big; 8 cuts the door edge between Ravi and her |
| ROOM | 4, 9, 11, 12, 15, 16, 21-25 | room toward the door and its bar; barred window beside the bed |
| LANE | 7, 10, 12, 19 | from above, 6-8 doors with the same words |
| HUG | 26, 27 | from behind Asha: her back big, the open door behind |

## 4. LIGHT, WEATHER
Blue lane #1b2a55 against one warm orange room; the calm evening 10-12 gold; 18 clear blue moon; from 19 on teal-black with rain, the room lamp smaller with every shot; 26-27 the warmest light of the film; 28 cold. Rain, puddles, splash from `folklore/elements`. White water = one flat shape that grows under the door (23) and reaches Asha's heel (25).
Mean brightness 28-40 % in the first 8 s.

## 5. SHARED PIECES FIRST
`doorWords` · marks · the witch's face `kind` · THE FINGER (tip stays exactly on a given point) · bangles · the bar on the door · umbrella · white water · CUT camera.

## 6. SOUND
Music: bamboo flute (Mom), low strings, one small tune for the rhyme that belongs to Mom (11), then to the witch (14), a small march (18), alone and far (24), warm and full (26-27). No sitar cliché, no hum, no drone. `node tools/sound/shelf.mjs <mood> <event>` for: finger on wood, squeak on WET wood (22, the most important sound), chalk scratch, glass bangles, wet cloth pulled tight, knocks, rain on tiles, thunder, bar, lock.
Mom and the witch are the SAME voice on purpose; the witch gets a very thin wet room around it until 18, from 21 on nothing: exactly Mom.

## 7. COVER (own idea)
A child's view of the dark teal door in the rain, the title COME TOMORROW as the real chalk on it, TOMORROW already running down in white streaks, and one far too long white finger reaching in from the edge onto the C. No face. Painted whole with Google while his ChatGPT week is full.
