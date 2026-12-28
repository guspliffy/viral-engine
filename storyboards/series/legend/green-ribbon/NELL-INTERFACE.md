# Nell: what the film needs from her file (28 Dec: Astra codes her, all of her)
The shots call one function. The usage block at the top of `tools/svg2d/lib/legend-gr-nell.mjs` stays the contract, with these notes. Nothing in the shots may have to know who drew her.

## How she plugs in
- Entry file `tools/svg2d/lib/legend-gr-nell.mjs` (new content, same name), her parts in `tools/svg2d/lib/legend-gr-nell/`. Exports `nell, nellHead, nellRibbon, swing, POSES, HEAD_MODES, FACES`.
- `nell({ x, y, k, yaw, pose, handL, handR, head: { mode, face, talk, look, yaw, tilt, pitch, side, hairOver, tear, swing, x, y }, ribbon: { fray, bowSide, slack, gapLine, drop, on }, light: { from, a }, wear, roomTip, owner, step, lean, bend, t })` -> `{ back, front, hands, head, svg, handL, handR, collar, chin, eyes, miss, at }`.
- FOUR layers, because Jack, the chair or the table stand between them: `back` (what is behind him), `front` (body), `hands` (lie over his tie), `head` (may hang in front of everything).
- `k` = crown to chin in px. `head.look` is a screen point [px, py]; her eyes find it from any head position. `hands` are screen points: the hand arrives there, the arm keeps its length, the body comes closer. `miss` is null when both arrive.
- New: `flat: "#hex"` draws the same figure as one flat colour (her shadow on the wall in shot 3, her outline in shot 9 B).
- `roomTip` in degrees turns gravity for head, hair, ribbon and hem.
- `swing(track, t)` makes the late head. The hair needs the same past.
## Technical
- Same input, same picture: no Math.random, no clock, no memory between frames. Ids unique when she is drawn twice in one picture (mirror, shadow): `GR.uid()` from legend-gr-look.mjs.
- No SVG filter, no blur, no foreign fonts, no raster picture. Up to about 250 KB per picture at full size, fewer fine lines when k is small.
- The film has five lights: tv, morning, dinner, kitchen, road (`GR.mood(name)`, called before her). Her own colours are the ones of the paintings under tv; for the others multiply each by the ratio of that mood to tv of the matching colour in legend-gr-look.mjs (`M.nellSkin`, `M.cop`, `M.pink`, `M.ribbon`; look up the exact names there), or read `M` directly.
- Limb checks read `logHead, logArm, logHand, logLeg` from `tools/svg2d/lib/limbs.mjs` (see how the old file calls them). Without them nobody checks her arms.
- Green only on the ribbon. Bare feet. Wedding ring on HER left hand, one ring, gold. Simple hands: one shape, thumb, 3 or 4 short soft fingers.
## Order: what the film waits for
1. **Shots 1 to 3** (Jonny sees them first, nothing else starts before): `kneelPull` with both hands on his tie and the head at mode "side" beside his face (k1-first-v2) · head very close from the side, hair first (shot 2) · standing by the chair, seen from below, head "on", straight, tender smile, talking, right hand under her own chin, and the same as `flat` with the head hanging.
2. Heads alone, most screen time: "on" with tilt 0 to 38 and hands at her neck (4, 5, 11) · tender, smile that goes out, fear, cry with one tear that runs down in the ROOM (5, 11, 27) · "floor" with hairOver .94 -> .2, talking, tired, dead (18, 19, 28 to 34) · "ear" upside down, talking (16).
3. Whole poses, each beside its painting: 8 lunge over the table, head last (k2-table) · 12 from behind, lifts her own head off, neck open (k3-kitchen-v2) · 15 walks towards us without a head, it swings behind her hip (k4-hallway) · 16 bends over him (k5-ear-v2) · 21 no head, both arms round him from behind (k7-body) · 25, 26 soaked white wedding dress, tears the ribbon, ties the scrap round her own neck (k8-road-v2) · 27 at his tie, seen from the front over his chair, crying · 28 body leaning at the chair, one hand walks on its fingers · 33, 34 two hands from behind, no head on the collar (k9-last).
Paintings: `design/ref/` here, large ones in the project folder under design/codex/. Faults of the old body, not to repeat: TASK-NELL-3.md, B1 and B2.

## Added 28 Dec 22:00: pose "portrait" (shot 10, the wedding photo), in the same run as the wedding dress
The one moment where she is ALIVE. Painting: `design/ref/s2-cast.jpg`, right column (portrait and whole figure). `nell({ x, y, k, pose: "portrait", wear: "bride", light })`, x, y = middle of her neck, k = crown to chin, about 165 px in the film, looked at up to 330 px. She is seen from the front down to 4 k below the chin, the frame cuts her off.
- Face new: skin warm #e8b088, freckles, no violet round the eyes, large grey irises #8d93a3 with dark pupil and light point, soft brown brows, rose lips, OPEN laugh (upper teeth, cheeks up, eyes a little narrowed). Head yaw -10, tilt -6 towards Jack, who stands left of her.
- Copper hair, clean waves to the shoulders, two white flowers left and right, lace veil behind the shoulders.
- Neck BARE and unbroken: no band, no ribbon, no line, no tear. That is the point of the shot.
- Dress dry and clean, cream #e8dcc4, boat neck, long sleeves, folds as in the painting. Both hands before her hold a bouquet of white flowers without green leaves; round it a bow and TWO long ribbon ends #1f6b45, far too long, down to the lower end of the drawing and beyond.
