# FIX-P1-1: part 1 board, director strip check (3 Dec, contact sheet out/legend-erlking/p1-sheet.png)

Format: docs/templates/SHOT-SPEC.md fix list. Owner: erl.mjs, erl-p1.mjs only. Libs are other builders' files.
Standing rule (Jonny 3 Dec): near Sol's quality, nothing looks imported or pasted, nothing still; every close-up
carries the folklore look's detail (painterly folds, pattern, moon rim, grain), never a big flat shape.

FIX 1  HAVE switches (source: lib round 1 landed, commits 363c73d + 9abb247)
DO: HAVE.headTurn, kingLayers, cover, giftClose, foldMotion, gaitBlend = true, wired to the APIs (puppet header:
    `headTurn: u`, `king()` returns { back, ribbons, arm }, `afterFan: [-35,-50,-65]` ON in every king-over-rider
    shot (1, 5, 9, 9b); people: `EP.lukas({cover, gap})`, `EP.giftHand(x,y,k,{close,out})`, `EP.foldMotion("E19"|"C5", t)`
    spread into `EP.ride`; horse: `EH.horse({gait, from, blend, fromPh, ph0, d0})`). Read each lib header for exact use.
DONE WHEN: no teal fallback dome in 5, 9, 9b, 10-14 (14.37, 15.79, 17.22, 27.42 stills); shot 13 fist closes (giftClose).
DON'T TOUCH: timings, cameras.

FIX 2  SHOT 3 (I2, image ladder) 4.25-5.81
WRONG: the hood is a flat red balloon filling the frame; the frost is one clip-art snowflake.
DO: hood at 520 px per head (not 760), head (600,1450), so the hood's shape, the father's teal shoulder behind and
    the forest plate read; hood gets knit texture (rows of short V strokes, 14 px apart, M.hood shade, a 0.35), two
    fold shades and the moon rim on the left edge. Frost = E.frost only (fern crystals growing from the tip point,
    R 0 -> 200 px), no snowflake icon; wool under it pales (hoodFrost). The traced hand: k 1.6, tips 40 px over the wool.
DONE WHEN: still 5.0: you can name hood, wool, frost ferns and the king's fingers at phone size; no flat area > 30 % of frame.
DON'T TOUCH: timing, the hand never touches.

FIX 3  SHOT 5 (I3, image ladder) 8.28-10.78
WRONG: riders stand tiny on foot in the snow, no horse; king small in the background. Not the spec at all.
DO: build it as written: over-the-king's-shoulder = combined-sheet-v3 cell 2 layout (copy cell 2's numbers from
    combined-sheets.mjs: king head centre (800,1000) big in the right foreground, body off right/bottom; father head
    ~(380,1150) mounted (ride rig, horse withers in frame bottom-left); Lukas hood ~(470,1250)); the C5 cover pull via
    foldMotion + cover; king hand-rest on the mound from 10.18.
DONE WHEN: stills 8.5 / 9.6 / 10.4 match cell 2's layout; father mounted; king face the brightest thing.
DON'T TOUCH: looks timings.

FIX 4  SHOT 6 10.78-12.61 (under the cloak)
WRONG: a yellow arch with a white bar reads as a door or coffin; Lukas stands upright in a red buttoned dress.
DO: the frame is the cloak's inside: teal-dark lining (M.cloakS, mix 0.6 with the UC6 dark), ochre lining band only
    along the slit's edges, the slit = a dark-blue night gap (x 80-220) with fog tongues coming in; no yellow fill.
    Lukas lies tilted 12 deg on the father's chest (the father's coat front, brown, fills the right third), face +
    hood + one mittened hand at his chin; no buttons, no full body. Sweat, flush, lids sinking as written.
DONE WHEN: still 11.7: reads as "a sick child inside a cloak, fog creeping in" at phone size; mean L 22-26 %.

FIX 5  SHOT 11 21.39-23.63
WRONG: the whole horse rump + saddle with no riders.
DO: crop as written: only the horse's chest and forelegs (x 600-1080, y 600-1500) pass; no saddle in frame; or add
    the riders' legs and stirrups if the chest framing needs the saddle edge.
DONE WHEN: still 22.5: no empty saddle.

FIX 6  SHOT 18 33.28-34.74
WRONG: the father's shoulder + arm are two big abstract shapes; the window and river barely read.
DO: father from behind-right at 700 px per head (head + hat at (820,880)), shoulder, R arm pointing ahead-down, Lukas's
    hood at his chest; river band y 1180-1240 brighter (moon on water, M.moonW a 0.8); E.farWindow at (430,1150) with
    a warm glow ring r 40.
DONE WHEN: still 34.0: man pointing at a lit window across a river, readable at phone size.

FIX 7  SHOT 7 13.1 s (builder OPEN)
DO: the king's crown + head above the treeline at y 960, k so the head is >= 120 px tall, glow true; not behind the tail.
DONE WHEN: still 13.1: crown readable at phone size.

FIX 8  SHOT 12 24.4 s, SHOT 19 34.7-36.3 (builder OPEN)
DO: 12: the boy's reaching hand drawn after the cloak. 19: horn cap in front of the hands (layer order).

After the fixes: re-run the part-1 checks (header "Checks before strips", ERL_PART=1), then strips:
`tools/svg2d/strips.mjs` for part 1 incl. the cut into shot 20 (read its usage), 10-15 fps, into out/legend-erlking/p1-strips/.
Look at each strip ONCE, fix in one pass, the rest OPEN. qa/contact.mjs needs `three`: run `npm ci` once if allowed, else PIL.
