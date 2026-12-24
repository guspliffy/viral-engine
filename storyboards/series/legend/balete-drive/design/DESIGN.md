# Only in the mirror: design notes (23 Dec 2026, Opus). Shot numbers = the 31 rows of STORY.md v2. LOOK OK by Jonny 23 Dec 13:55 Berlin
**Pictures to match:** `google/` with `google/RESULTS.md` (what to take, what is painted wrong). Overview: `look-board.jpg`.

## The woman in the mirror (new creature, coded by Opus; no parts from any other monster)
- A strangler fig that grew through a dead girl in seven years and wears her face. MASK: bone-pale wood with grain, far too long, two halves a hand apart, the left one lower. GAP: black, crawling pale-brown roots, never empty, never flesh.
- LEFT half: his old headlight, chrome ring, ribbed glass, star crack, yellow; it throws a real beam (the only warm light on her). RIGHT half: lidless eye, pinpoint pupil. One half always in black.
- MOUTH: torn in two by the gap, root ends feel out of it. She speaks without moving it: the roots tremble. No teeth, never a grin.
- HEAD: no hair, no parting: a curtain of straight, wet, hanging air roots. Hands: one simple shape, thumb + three long root fingers that split into hairs.
- OWN MOVEMENT: she never moves while someone looks. A look away or a wiper stroke = a new, nearer place, no in-between. Only two things ever move in view: roots creep (slow, `chain()` growing at the tip) and the headlight flickers just BEFORE a step nearer.
- TWO FACES: `true` 0 = the young woman (she was about 20: wet black hair, a brown leaf, plain white dress to the knee, ONE white flat shoe, tired eyes, never angry), `true` 1 = the mask. The daughter and the end (28) see 0. In 15 the small phone picture blinks 0 -> 1 -> 0. In 28 only the hand and forearm are root.
- SHE IS ONLY IN GLASS until shot 25: mirror, side strip, cake lid (5, upside down), phone. She never crosses the frame of the glass (the painted I1 lets roots hang over it: wrong). What touches him in the mirror PRESSES IN his shirt for real (12) and the plastic seat (16).
- Side rule: in the mirror the headlight is on OUR left (as painted in I1). Keep it in every glass; in 25 (direct view) it is on the other side.

## People (movement base, new head + clothes + colours; ordinary people only)
- DRIVER ~45: round tired face, grey temples, thin moustache, light yellow short-sleeved shirt, white towel round his neck. Body to start from: `makeJiangDad` (`makeHusband` is taken by After you). Must look nothing like Sayona's father.
- DAUGHTER, 7: black bob with fringe, yellow dotted pyjamas, paper crown. Only on the phone, upper body. Body: `makeSister`.
- YOUNG WOMAN: body `makeLin`. The old driver on the radio is only a voice.
- Checked 23 Dec 14:00 Berlin against the notes of the nine other 23 Dec stories: none names these three bodies. Look again at the design wave, some have no DESIGN.md yet.
- Hands simple for everybody: one shape + thumb.

## State table (cuts)
| thing | states |
|---|---|
| towel | round his neck 1-10 · over the whole mirror 11-19 · on the dashboard from 20 |
| mirror | she: middle of the seat 1-8 (closer 9: middle, then right behind his headrest) · eye only 10 · covered 11-19 · EMPTY 20 · the two of them 31 |
| headlights | left yellow, right white 3, 18, 21 start · right one dead + dent 21-31 · both yellow in the flashback 23-24 |
| three pressed fingers in his shirt | 12, still there small in 20 |
| back door | shut 1-18 · open 19-28 · falls shut 29 |
| his door | open from 21 |
| phone | in the dash holder; call 13-17, frozen with her hand up 17-29, awake 30 |
| cake + paper crown on the FRONT passenger seat | 5-31 |
| rain | strong 1-20 · thin 21-26 · hangs in the air 27 (`rain` stop) · strong again 31 |

## Sets
1. `balete-taxi` (new; one real plan, turquoise seats under clear plastic, dark green roof): views FRONT-IN (1, 2, 12, 31: from the dash back, mirror drawn big at the top), PROFILE (6, 16), PHONE (13-17, 30), MIRROR (9, 10, 20, 24), SEAT (5), OUT (4, 7, 8, 18 through the windscreen). Structure of `sayona-car` may help, never its look, seats or colours.
2. `balete-road`: wet city road, walls, wires, huge fig trees with root curtains, flood with barrier (4), root-grown empty taxi (8).
3. `balete-tree` (18, 21, 22, 25-29): the tree as wide as a house, low camera for the shoe.
Rain, rain on glass and splashes from `folklore/elements`.

## Light
Black-green night, cold green street light, ice-green rim. Warm only: her headlight, the girl's room, the cake lid, the open taxi door. First 8 s: faces bright enough (paper 4: 25 %+ mean). 20 is the warmest frame in the taxi. 28 is soft and warm: relief just before the last blow.

## Shared pieces first (proven on a strip before any shot)
1 the creature with `true`, `near`, `beam` · 2 `glass(kind)` for mirror / lid / phone · 3 taxi view FRONT-IN as grey boxes beside I1 (shots 1 and 31 must lie exactly on each other) · 4 `pressIn` (dents in shirt and plastic) · 5 phone with two pictures · 6 headlights + the dent that crumples by itself (21).
