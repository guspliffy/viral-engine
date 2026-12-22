# Doppelgänger, "not home yet": design (Opus 5.6, 21 Dec 2026, STORY v2): the two girls, people, room, mirror, light, build plan

Truth for the look = `codex/dg-sheet.png` and the keys, as corrected in section 8. hh = one stock head, k = px per hh, f = frames at 30 fps. Hexes before the mood grade. No blood, no lettering, everybody dressed.

## 1. ONE GIRL, `double` 0 | 1 (`folklore/cast/doppelganger.mjs`, coded by Opus)
Klara and the double are ONE stock person drawn twice; one flag changes only what is below, so they can never drift apart. Whoever draws a shot names the girl `klara` or `dg`, never "left" or "right".
| | klara (0) | dg (1) |
|---|---|---|
| skin | #f0cfae / #d6a886 | #dfd3cb / #b7a9b0 (a little paler, never grey) |
| eyes | brown, one warm glint | the same brown, NO glint, ever (also in the last shot) |
| snow | flakes settle on hair and shoulders when she is outside | falling flakes pass in front of or behind her, none settles |
| feet | on the floor, soft shadow, prints | soles 0.10 hh above snow or floor, no shadow, no prints. Seen only in 17; before that her feet are out of frame or behind the basket |
| palm on frost | melts a clear print, 14 f | nothing |
| fist on glass | (last shot) no sound | no sound |
| mirror | shown | never shown, until 28 |
**Clue rule:** the clues are drawn right in every shot and never pointed at before 15 (no zoom, no cut, no sound).
**Face states:** `hope`, `cry`, `stunned` (lids wide, mouth a little open, everything still for 20 f), `cold` (19: the brows go flat, the only movement is the eyes, palm -> Klara's hand), `true smile`
(22, 23, 28: closed mouth, corners to mid cheek, +55 % width; above the mouth nothing moves). The smile grows in 24 f, never on a cut. No teeth, no black eyes, no crooked neck: she is frightening because she is a calm child.
**In unison (12):** one clip, one clock, both girls; `live()` with the SAME seed for both here and only here.

## 2. PEOPLE (stock; new slots go into `stock/` with a README line and a proof board)
| who | base | new |
|---|---|---|
| Klara / dg, 9 | child `round`, face `plain`, SKIN.fair | hair `plaits2` (two plaits to the chest, straight fringe, cream ribbons; the Kuntilanak girl also wants a `plaits2`: take hers if it is on main first); garment `wooldress` = `school` cut, hem to the shin, cream collar, stitched band of hearts and pine twigs; green stockings, brown boots; palette `madderwool` #b23a34 / #7f2428 |
| Mama, ~32 | woman `oval`, face `worn` at half strength | hair `crownPlait`; garment `blouse` cut as a moss-green dress #5d7348 / #42542f with a cream scalloped apron; layer `shawl` plum #6d3a5b that can come OFF (states: worn, one hand pulls, spread in both hands, round the girl, empty) |
| Papa, ~38 | man `square`, hair `short`, face `beard` | garment `waistcoat` (dark blue #2f4168, 6 tin buttons) over a cream shirt with rolled sleeves |
| move | shots | note |
|---|---|---|
| `palmUp` + `palmMeet(a, b, p)` | 2, 3, 22-24, 28 | two palms on ONE computed point, max drift 3 px. The hero contact of the film |
| `fistOnPane` | 5, 28 | 3 blows, 9 f each, the hand stops at the pane |
| `sleeveTug` + point | 6 | reachTo Mama's sleeve |
| `holdHands` -> `lettingGo` | 18, 21 | Mama + child; fingers open one by one (4 lobes, 6 f apart), the child's hand stays up |
| `mirrorSwing` | 13, 15, 18, 26, 27 | holdBoth, the frame is 1.6 x 2.4 hh |
| `shawlSpread`, `shawlWrap` | 21, 22, 27, 28 | cloth in both hands, then round a kneeling hug (stock `embrace.mjs`, woman + child) |

## 3. THE MIRROR (`dgMirror(st)`), shared piece no. 1
A dark carved frame #4a3024 (hearts, two birds) with a slightly blue pane. Inside it the room is DRAWN AGAIN, flipped, clipped to the pane, from the same state object as the real room, with the girl list filtered:
15 = Mama + Klara + open door, no dg. 26 = we see only its wooden back. 28 = Mama with an EMPTY shawl (the shawl draws, the girl in it does not) and `klara` close behind the pane, both palms flat on it, frost round her
hands, 3 blows (the pane trembles 2 px), mouth open, nothing to hear. Never fake it with a picture: Mama's arm in the glass moves with Mama's arm.
15 must read in one look: Mama's hand on Klara's shoulder in the room AND in the glass, and beside them in the glass a clean gap of blue night at least 220 px wide.

## 4. THE SPLIT PANE (`dgPane(st)`), shared piece no. 2
Frame 0 and 2-6: the window glass seen nearly edge on, a line of light with frost ferns and one wooden bar, just left of the middle. Left of it blue snow night (#1b2a52 -> #3c5f9c), right of it candle gold (#e9a64a -> #5b3420). Both girls at the
same size, faces 30 %+ of the width, noses 60-90 px from the glass. From the front (7): four panes, frost from the corners.
**The swap (23-24)** uses the same picture without the pane: dg left in blue, Klara right in ember light, palms on the old line. The warm light runs from right to left over the hands in 20 f; frost ferns close round the right palm in 24 f.

## 5. THE HOUSE, one set `schwarzwald-stube` (`legend-doppel-stube.mjs` + bank entry; the bank has no German room)
5 x 4 m, low: honey wood panels #a86d3a / #6f4326 with carved hearts, beam ceiling, tall green tile stove #3f7a62 / #28513f (a leaf in every tile, ember door), corner bench and table by the window, plank door 2 m right of the window, mirror on the wall between stove and door.
Story props: ONE free chair at the table (Klara's), blue milk jug, bread, four bowls and three spoons, a carved wooden horse on the sill, a row of three pairs of shoes by the door, a shelf with a gap where a blue cup is missing.
Outside: snow yard, basket of logs under the window, path to a woodpile, black firs, low moon. Snow falls in every outside view.
| view | shots | what |
|---|---|---|
| `PANE` | 1-5, 23, 24 | the split, close |
| `TABLE` | 6 | from the table toward the window |
| `GLASS` | 7 | from outside, front on, Mama's face |
| `DOOR-OUT` | 8, 10, 14, 16, 20 | from the yard into the warm door |
| `DOOR-IN` | 9, 11, 12, 18, 21, 22, 25 | from the room to the open door, blue night |
| `WALL` | 13, 15, 19, 26 | mirror, stove, Papa |
| `YARD` | 17 | past her shoulder: the smooth white yard |
| `BENCH` | 27, 28 | the hug, the mirror leaning on the bench behind it |

## 6. THE CANDLES (`dgWreath(n, tDie)`), the clock
Fir wreath with four thick red candles #a8322c. Flame n dies: leans 25 deg away from her for 10 f, shrinks 6 f, smoke thread 40 f. Each death is its own light step of the whole room.
| lit | shots | room |
|---|---|---|
| 4 | 1-3 | honey gold, brightest |
| 3 | 4-8 | gold, corners violet |
| 2 | 9-15 | amber, half the room in shadow |
| 1 | 16-22 | one small pool, the open door makes the rest blue |
| 0 | 23, 24 | blue + ember red |
| match, then 1 | 25-28 | a small warm circle, dark behind |
Mean luminance 28-40 % in the first 8 s, never under 22 %.

## 7. SHARED pieces first, then shots
1 `dgMirror` (4 shots) · 2 `dgPane` + `palmMeet` (9) · 3 the `double` flag with all states (20) · 4 `dgWreath` + light steps (all) · 5 `shawl` states (6). 1-3 by Opus; 4, 5, stock slots, house and props by builders.
Biggest risks: palms that drift, plaits through the shoulders in the hug, the mirror drawn differently from the room, too many clues pointed at. Cap 700 KB svg a frame (the mirror doubles people: inside it use the plain level of detail).
Reuse: stove light and door from `sets/parts/hearth.mjs`, `door.mjs`, `storm.mjs` (snow); `embrace.mjs`; `hold.mjs`; `live()`; `talk.mjs`; `light.mjs`.

## 8. Corrections to the Codex art (the story and this file win)
1. **The double's eyes:** as in key I1: whites, brown iris, no point of light. The dark holes on the sheet are WRONG (they give her away and belong to the Black-Eyed Children). I6b has a glint in her eye: leave it out. I7b: whites clean.
2. **True smile:** sheet head 5 for the mouth, I6b for the size.
3. **I1:** the glass itself divides the faces, not the wooden post: pane line 8-12 px, one thin bar behind it. Klara is alone at the near end of ONE table, the parents at its far end. The four candles stand on that table.
4. **I4:** one wreath, not two. In the room Mama and Klara stand exactly as in the glass (hand on the shoulder, no hug). Papa's face stays in, it is good.
5. **I6b:** no snow on Klara (she is indoors). Closer: the hands and both faces fill the width, the door left, the ember glow right.
6. **I7b:** ONE shawl: round the girl, not on Mama; in the mirror it is empty in Mama's arms. In the mirror the room stands behind Klara (stove, wall), no forest. Only one candle burns.
7. Dress: cuff band as in I6b everywhere, hem band as in I1. Hands: thumb + four short lobes. Mirror: the oval carved frame with the heart is the one to build.
