# The Adze: SHOT SPEC part 1 (shots 1-12, 0-33.2 s at 1x) + the SHARED BLOCK for all three parts

Helper -> director -> builders, 4 Dec 2026. Format `docs/templates/SHOT-SPEC.md`. Story = `STORY.md` v3 (LOCKED: picture,
words, order). This spec adds timing, camera numbers and builder columns only; every number is decided. A missing line,
two lines that disagree or a named API that does not exist: STOP and ask. Parts: P1 = this file (1-12), P2 =
`SHOT-SPEC-P2.md` (13-24), P3 = `SHOT-SPEC-P3.md` (25-34). Builders of P2 / P3 read this SHARED BLOCK + their own file.

## SHARED BLOCK (all parts)

**Files.** Pattern = Erlking (`git show FETCH_HEAD:storyboards/series/legend/erlking/erl.mjs` and `erl-p1.mjs`; copy the
structure, not the shots).
| file | job | owner |
|---|---|---|
| `storyboards/series/legend/adze/board.mjs` | voices, TIMELINE, `shot()` registry, the kit `K`, `HAVE`; exports `W H FPS DUR HEAD TIMELINE parts draw probe LINE LINES TL_LINES HAVE`; imports `shots` from the 3 part files | P1 builder writes it FIRST; P2/P3 only read it |
| `.../adze/board-p1.mjs` | `export function shots(K)` -> `[{ id, at: () => s, draw: (u, x) => svg }]` for 1-12 (+ 2b 3b 6b) | P1 builder |
| `.../adze/board-p2.mjs` / `board-p3.mjs` | same for 13-24 / 25-34 (+ their b framings) | P2 / P3 builder |
| `.../adze/adze-mix.mjs` + `engine/soundgen/recipes-adze.json` | voices + music + sfx -> `out/legend-adze/mix.wav` (as erl-mix.mjs) | P1 builder; P2/P3 send their SOUND rows to it |
Part files never import each other or board.mjs: every shared helper comes in `K`. `ADZE_PART=1|2|3` limits TIMELINE /
draw to that part's shots (DUR unchanged). Render `node tools/svg2d/board-render.mjs storyboards/series/legend/adze/board.mjs
out/legend-adze/draft1.mp4 out/legend-adze/draft1-nosubs.mp4 [--from s --to s]`; strips `node tools/svg2d/strips.mjs
storyboards/series/legend/adze/board.mjs out/legend-adze/draft1.mp4 out/legend-adze/strips --fps 12 [--shots 1,2]`. Out dir
`out/legend-adze/`. Delivery at the default posted speed 1.08x (`tools/svg2d/speed.mjs`, POSTED_SPEED). Full render on the farm (`tools/svg2d/farm.mjs`), not locally.

**Libs (nothing else draws).** `* as L` legend.mjs (lerp clamp ease hash tr) · `* as LK` legend-adze-look.mjs ·
`* as AS` legend-adze-sets.mjs · `* as AP` legend-adze-people.mjs · `* as AC` legend-adze-creature.mjs (all in
`tools/svg2d/lib/`). **Per frame:** `AS.resetIds(); AC.resetIds();` -> `r = K.room(view, tt, opts)` (or `AS.doorOutside` /
`AS.yard`; each calls `LK.mood` itself) -> `LK.mood(th)` again only if the block gives a th override -> `AP.resetIds()` ->
ONE `<svg>` with `LK.defs()`. **Layer order:** `r.back` · creature behind people (when the block says so) · people · held
props · creature in front (default) · `r.mid` (door/yard only) · `r.front` · `r.light` (screen) · `LK.grade()` ·
`LK.vignette()` · `LK.grain(seed)`. `x` in draw = `{ tt, d, id }` (1x time, shot length, id); u = s since shot start.
Pass `t: tt` (never u) to every lib call so breathing, smoke and pulses never restart at a cut.

**Kit `K` (board.mjs builds it, parts only call it).** `K.LN(id)` `{at,end,len,words}` · `K.WD(id, word, k=0)` abs start
of the k-th written word · `K.WE(...)` its end · `K.V[name]` the view table below · `K.room(name, tt, opts)` = `AS.room`
with `opts.view = K.V[name]` when it is an object (MISSING 1) · `K.P(r, [x,y,h])` = `r.cam.project` -> `{x,y,s}` ·
`K.stand(ch, pose, r, [x,y], yaw)` -> `AP.drawFigure(ch, pose, {x, y, u: s, yaw})` on the projected floor point ·
`K.lie(ch, pose, r, head3, soles3)` -> lying figure: at = projected soles, `u` = s at the body middle, `rot` chosen so
`AP.joints().Jp.head` lands within 15 px of the projected head (rot -90 head left / +90 head right, in between allowed) ·
`K.hold(kind, ch, pose, at, hand, st)` = the REAL prop `AS.prop(kind, grip px, k)` at `AP.joints().Jp.grip<hand>` (the
`AP.held` placeholder box only on armcheck) · `K.adze(r, plan3|px, st)` = `AC.adze` with `st.k` calibrated by
`AC.measure` so the floor-to-hump height = the block's px · `K.fly(px, st)` = `AC.fly` · `K.push(k0, k1, u, d, about)` =
`{zoom, dx, dy}` eased with `L.ease`, applied to `r` (via `c`) AND to people/creature (same transform group) · `K.HAVE`.

**Timeline.** 1x, 30 fps, 1080 x 1920. Until the voice takes land, every shot starts at the STORY.md time (the value
after "=" in each block). The takes (`out/legend-adze/vo/L01..L29.wav` + `.words.json`, tempo x1.15, COMING) RE-TIME
each shot: the start is written as an anchor (`K.LN`, `K.WD`, `K.WE`) + offset and wins once the take exists; the silent
beats are fixed lengths (shot 7 1.2 s, 17 0.8 s, 22 0.8 s, 29 2.0 s, 33 hold 3.0 s after "froze"). Action times inside a
block are u (s from the shot start) at the STORY length; when a take changes the length, scale the action times by
`d_new / d_story` except times tied to a word (written as `@word`), which follow the word. `DUR = LN(L29).end + 1.6`
(= 89.8 now). Total ~90 s at 1x, ~85.5 s posted. Silence trim as tk/erl (stretches >= 0.5 s under -55 dBFS -> 0.3 s)
except `NOTRIM = ["L04", "L07", "L13", "L28"]` (the "... For it." pause, "all... in one breath", "breathing... but",
"door... and froze").

**Framing rule.** One story shot = one `shot()` entry; a long shot gets second framings (2b, 3b, 6b ...) as their own
entries. 0-10 s: nothing still for more than 2.5 s (camera push or creature move every frame). After 10 s every
framing still has motion: a camera move OR the glow/creature moving, plus people breathing (AP poses breathe from t)
and blinking (blinks every 4-5 s from t; NO boy blink in 11 and 15, no sister blink 7-29, she is asleep).

**Look rules every shot inherits (a block names only deviations).** (a) Folklore look of Sol's refs: every colour from
`LK.M` after `LK.mood(th)` (Sol's hex only, DESIGN-SETS section 0; no hex in the board, no new colour); painterly marks
of the libs; light state per block (DESIGN-SETS 1b: LAMP = NIGHT-LOW, GLOW, FEED, TRUE, FIRE, SMOKE, TORCH, DAWN, YARD,
DOOR); mean L 22-40 % (>= 25 % in 0-8 s), pixels under 16 % <= 30 %. (b) ONE warm source per room shot (lamp OR fire OR
torch). (c) No lettering anywhere: no signs, no marks that read as letters; the SUBTITLES of the spoken lines DO stay (posting.md: one subtitled version; story.md 182-185), word-timed from vo/*.words.json via captions.mjs like erl.mjs, band y 200-640, kept off faces (K.face) (OPEN CHOICE 1, director override). (d) The child
is hurt only by ONE red mark (round, 1.2 u, `mark: 1`) and grey-cooling skin (`skinCool` <= 0.7, never white). (e) The
creature is real danger: it never smiles warmly, never looks cute, its light never reads as a lamp of safety. (f) No
human witch, no villager blamed; the ending stays inside the same night and dawn; no "you" moment, no camera address
by people. (g) Dark Adze silhouettes sit on #6E467E clay, the #2F2A6E patch, the teal door or the lamp patch, never on
thatch or a floor seam (DESIGN-SETS 3). (h) No glass highlight, no particle blur, no white flash.

**Views `K.V` (camera numbers; plan x from the W wall, y from the N wall, h height, all cm; F px; cx/cy px).**
Named lib views: `wide`, `net`, `floor`, `corner` (AS VIEWS). Custom (MISSING 1) as `{C:[x,y,h], yaw, pitch, F, cx, cy}`:
| id | shots | C | yaw | pitch | F | cx, cy | net | measured (projected now) |
|---|---|---|---|---|---|---|---|---|
| F0 | 1 | 166,156,12 | -135 | 0 | 2200 | 540,1000 | false | jar (130,120) base (540,1518), s 43 px/u, jar 560 px wide |
| D2B | 2b | 230,168,85 | -5 | 0 | 900 | 540,1000 | false | keyhole (340,155,95) at (513,919), door x 393-1066 |
| N3 | 3 | 190,120,165 | 180 | 38 | 1250 | 430,1000 | whole | boy head (863,1145) soles (91,1178); sister head (520,1501) soles off-left; jar (777,1236); hole (138,1627); s 5.8-9.7 |
| B3B | 3b, 6b | 75,48,16 | 180 | 3 | 1500 | 480,980 | false | boy head (592,1051) s 37 (face ~600 px) |
| J5 | 5 | 150,62,30 | 180 | 8 | 2300 | 540,1000 | whole | jar (45,60) base (583,1321) s 21; his R hand (409,1249); his head (876,1036) s 20; the net's E face 21 cm in front of the lens = a veil over all |
| B6 | 6, 8 | 250,55,32 | 50 | 12 | 1050 | 540,1000 | false | bowl (270,1200) s 13, coconut (453,1134), lamp (887,959) s 5.5 |
| H7 | 7, 9 | 190,150,45 | 180 | 6 | 1300 | 380,1000 | whole | hole (380,1073) s 21; sister head (966,1354), neck (799,1354) s 14 |
| K10 | 10 | 150,72,48 | 128 | 30 | 1700 | 380,1000 | false | her neck (100,120,10) ~(593,970) s 21.7; head ~(803,1040); soles off-left |
| K11 | 11 | 95,40,28 | 180 | 10 | 1300 | 860,1000 | false | boy head (755,1112) s 21 (body runs off-left), jar (45,60) base (379,1454) s 24, his R hand (152,1387) |
| X12 | 12 | 85,70,16 | 180 | 12 | 1450 | 400,1000 | false | jar (45,60) base (742,1250) s 34-38, his R hand (473,1140) s 37; his face off-right |
P2/P3 views are in their own files. CHECK each custom view's first strip for torn wall/floor polygons; report to the sets owner, never patch in the board.

**Blocking plan (cm; the libs' plan points: pot (305,40), bowl (315,100), coconut (315,120), lamp (322,238), door
E wall y 140-220, keyhole (340,155,95), net box x -2..130 / y 24..226, top h 150, hole on its E face (128.4,150,35)).**
Boy lying: head (35,45,12), soles (35,180,4), on his side facing E (the sister). Sister lying: head (100,108,10), soles
(98,212,4), on her side facing E (the hole side), back to the boy; her neck = (100,120,10). (She lies lower on the mat
than he does: her arm reaches the hole; OPEN CHOICE 2.) Jar (the plant) upright at (45,60,0) by his R hand, inside the
net. Frame-0 jar at (130,120,0) on the clay just outside the net edge (DESIGN-SETS 3 view 1).

**Holds (hands).** Boy right-handed: the jar always in the RIGHT hand, the sister always on his LEFT (DESIGN-PEOPLE).
Real props are drawn with `K.hold`; grips: jar hold (0,-9), lamp (-7,-8), torch (0,0), broom tie (0,-36), basket rim
(-14,-11) (AS USAGE).

**Creature states (AC).** Small: `AC.fly(c, {size, face "watch"|"smile"|"press", feed 0..1, wing, wings, halo, pulse,
look, drift}, tt)`; size = the box px (DESIGN-SETS 2 halo: W 47, M 90, C 220, X 440). It hangs dead still, then darts;
the glow pulses with each bell tick (`pulse` 0 -> 1 -> 0 over 0.25 s at each tick time). True shape: `AC.adze(c,
{pose, unfold, mouth, smile, feed, burn, light, ceilingY, wave, target, drag}, tt)` (P2/P3).

**Sound (adze-mix.mjs).** Music = recorded horror orchestra from the library (`orchestra-suspense` loop, `yo-turn` full
horror cue, `st-build-pulse`, `warm-resolve`) + NEW Ewe percussion in `recipes-adze.json`: `ad-bell` (one gankogui
double-bell tick, dry, close; why NEW: `find.mjs bell` gave only church/chapel bells), `ad-axatse` (gourd rattle
shake, 1.0 s), `ad-drum` (one low Ewe drum hit, 1.2 s decay). Never synth. SFX library ids (find.mjs 4 Dec):
`vl-fly` (buzz), `night-insects`, `heartbeat`, `low-breath`, `dr-breath`, `bb-cloth`, `screen-crack`, `glass-smash`,
`bb-lamp`, `dr-brush-scrape`, `sip`, `flare`, `campfire-crackle`, `torch-flame`, `tk-shriek`. NEW: `ad-slurp` (a wet
greedy slurp, 2.5 s; `sip` too small), `ad-clay-smash` (a clay oil lamp smashing on a packed earth floor, 0.8 s; none
in the library). Gains as erl-mix: score 0.45 under speech, 0.7 in gaps; voices 1.0; L05 (M) gets the echo here
(`aecho=0.8:0.6:120:0.25`); master loudnorm I=-14 TP=-1.5. "Bell tick" in a block = `ad-bell` at 0.5 gain.

**MISSING APIs** (`HAVE.<key> = false` = the fallback; flip when the owner reports it landed):
1. `view` (sets owner): `AS.room` takes `opts.view` as an object `{C, yaw, pitch, F, cx, cy}` (one line: `V = typeof
   o.view === "object" ? o.view : VIEWS[o.view]`; the net branch uses the box net for objects). Fallback: the nearest
   named view + `c.zoom` push (people scaled in the same group); stroke widths grow, so CHECK ink <= 8 px. All parts.
2. `frozen` (people owner): boy up on one elbow, R hand on the jar, free L hand 10 u off the mat shaking 1 u at 8 Hz
   (DESIGN-PEOPLE "Frozen"). Fallback: `lying_eyes` + `hands.R.px` = the jar grip px + an 8 Hz 1 u offset. P1 (11, 12).
3. `keyRibbon` (sets owner): `AS.room opts.keyRibbon {u 0..1}` = the doorOutside liquid ribbon drawn from the INSIDE
   keyhole into the room. Fallback: `AC.fly` drifting out of the keyhole px + `LK.lightBlobs(x, y, [r..], M.glow...,
   squash .35)` stretched along its path, 3 blobs trailing 0.1 s apart. P1 (2b).
4. `print` (sets owner): `AS.prop("jar", ..., { state: "fogged", print 0..1 })` the 3-lobe root print in the fog.
   Fallback: `AC.hand` silhouette, alpha .3, clipped to the glass, colour = the jar's chip colour. P2 (16).
5. `doorOpen` (sets owner): `AS.doorOutside` view "medium" with `open: 1` (the dark interior in the doorway).
   Fallback: the closed planks behind the mother, her head and shoulders cover the door centre. P3 (34).
6. `lookLamp` (people owner): boy `brace` with head turn to a px target (`head.yaw` from a `look` px). Fallback: own
   pose table from `brace` with `head: {yaw: +35}` eased 0.3 s. P2 (23).

**Checks per part (builder, own part).**
```
ADZE_PART=<n> node tools/svg2d/armcheck.mjs storyboards/series/legend/adze/board.mjs --lib tools/svg2d/lib/legend-adze-people.mjs --lib tools/svg2d/lib/legend-adze-creature.mjs --every 0.5
ADZE_PART=<n> node tools/svg2d/handcheck.mjs storyboards/series/legend/adze/board.mjs --lib tools/svg2d/lib/legend-adze-people.mjs --lib tools/svg2d/lib/legend-adze-creature.mjs --every 0.5
ADZE_PART=<n> node tools/svg2d/contactcheck.mjs storyboards/series/legend/adze/board.mjs --lib tools/svg2d/lib/legend-adze-people.mjs --every 0.25
node tools/svg2d/cutcheck.mjs storyboards/series/legend/adze/board.mjs
node tools/svg2d/precheck.mjs --scene storyboards/series/legend/adze/board.mjs --video out/legend-adze/draft1.mp4 --lib tools/svg2d/lib/legend-adze-sets.mjs --lib tools/svg2d/lib/legend-adze-people.mjs --lib tools/svg2d/lib/legend-adze-creature.mjs --lib tools/svg2d/lib/legend-adze-look.mjs
```
Report per check FAIL / WARN counts, strip paths, MISSING fallbacks used. Hand back at 120k.

**How the parts join.** Cuts are hard cuts at the TIMELINE starts (no dissolves). P1 ends on X12 (his fingers closed
on the jar, 33.2); P2 opens on 13 with the jar already rising (no repeat of the grab). P2 ends on X24 (the flame);
P3 opens on 25 with his R hand already on the lamp. State carried across parts (each part sets it, never reads it):
the fly's last position and size, `skinCool`, `mark`, lamp flame, net torn/whole, jar state. Values at each part edge
are in the first block of the next part.

## PART 1: shots 1-12 (0-33.20 s at 1x; 15 framings: 2b 3b 6b)
th = LK.mood threat (default = LK.STATE of the light). Positions are screen px at the shot start (before any push).
```
SHOT 1  0.00-3.40  (L01 "Never catch a firefly that gets into your house at night."; end = LN(L02).at-0.2)  [I1 FRAME 0]
STORY: a firefly is shut in a glass jar on a clay floor at night, and inside its light a small face presses on the glass, teeth showing: this is no bug.
THREAT SIGN: the face from frame 0: dark shield mask, pale pinpoint eyes, 9 small teeth, flat on the glass at (540,1110), the brightest thing in frame.
BEFORE NEXT BEAT: the mask pressed, mouth widened (2.2), 1.0 s clear before the cut.
WHERE: K.room("F0", tt, {light "GLOW", glow {x 540, y 1110, r 480}, net "whole", bowl false, coconut false}); jar AS.prop("jar", 540, 1518, 43, {state "clear", glow 1, grass true, cord true}) on the clay outside the net edge; fly AC.fly at the jar's fly slot (540,1110), size 440, wings .55, halo 1.1. No people (the jar is the only subject; the veil of the net's E face on the left third).
LOOKS: the face looks straight into the lens all shot (at us, as at the boy in 15; it wants out).
ACTING: 0.0-0.5 face "watch", the fly drifts from (540,1150) scale .95 to the glass (540,1110) scale 1; 0.5 face "press" (mask squashed flat, wings and legs splayed) and teeth show; tail scale 1 -> 1.05 -> .96 -> 1 at 0, .85, 2.05, 3.4; the mouth widens 2 px at 2.2; wings lean +-2 deg, antennae +-3 px (hash phase); glow `pulse` on each bell tick; net seam shifts 0 -> 4 -> 0 px.
PROPS: the jar (state clear, lid tied with the red hair-tie cord, 3 grass blades + twig inside). Nobody holds it.
CAMERA: F0, push z 1.00 -> 1.10 about (540,1110), L.ease 0-3.40 (= d .45 -> .40 m). No shake.
LIGHT/LOOK: GLOW th .1; the #C6D744 pool under the jar; mean L >= 25 %; green the only saturated light (grade 0-10.8 cold).
SOUND: ad-bell 0.00 then every 0.85 s (clock) to 3.4; vl-fly 0.00 (0.5, close, muffled = lowpass 2500: it is inside glass); orchestra-suspense 0.00 (0.35). L01 at 0.20.
REF: SOL-BUILD-PROMPTS 2 (frame 0), ref/adze-look-1*; NOTES "frame-0 face mask bigger" (glow >= 210 px, mask dark on the bright glow).
NOT: a person or face of a child; a second fly; a glass highlight; the jar moving; a cut or a dissolve before 3.40.
CHECK: still at t 0: jar y 655-1518 (53 % of height), halo >= 480 px, mask >= 110 px wide, eyes and teeth readable on a phone sheet; 12 fps strip 0-1.0: the press lands at 0.5.

SHOT 2  3.40-5.80  (L02 "In Ghana, they call it the Adze."; start = LN(L02).at-0.2)  [I2]
STORY: outside the house at night, the light slides into the keyhole like poured liquid.
THREAT SIGN: the fly at (300,880) left of the keyhole, then the ribbon of its light into the keyhole (440,900).
BEFORE NEXT BEAT: the keyhole lit from inside (keyGlow 1), the planks dark again, 0.4 s clear.
WHERE: AS.doorOutside(c, tt, {view "close", slide s, keyGlow g, glow {x gx, y 900, r 300}}); keyhole (440,900) 110 x 220 px; fly AC.fly at (gx, 880), size 220, face "watch", look = the keyhole.
LOOKS: the fly's eyes on the keyhole from 0.3 (it knows the way in).
ACTING: 0.0-0.6 dart in from x -60 to gx 300 (ease out), hang dead still 0.6-0.9; 0.9-2.0 slide 0 -> 1 (L.ease): the ribbon pours in, the fly shrinks size 220 -> 40 and fades to 0 by 1.9 at the keyhole; keyGlow 0 -> .6 (0.9-2.0) -> 1 (2.0-2.4).
PROPS: the cowrie on the lock-box nail swings 3 deg once at 1.0 (the draught).
CAMERA: push z 1.00 -> 1.12 about (440,900), L.ease 0-2.40.
LIGHT/LOOK: DOOR th .15; planks catch #A8C748 near the ribbon (lib). Mean L >= 25 %.
SOUND: ad-drum 3.40 (low drum, 0.6); orchestra-suspense (strings) on; vl-fly 3.55 (0.4) panned L -> C, cut dry at 5.35 (it is inside).
REF: DESIGN-SETS 1c; sets-out.png (door close).
NOT: a moon disc; the door opening; a face on the ribbon (only on the fly, before 0.9).
CHECK: strip 3.4-5.8: the ribbon visibly enters the keyhole in >= 6 frames; nothing still > 0.6 s.

SHOT 2b  5.80-7.60  (L02 "It comes in as a light."; start = WD(L02,it,1)-0.15)
STORY: inside the dark room the light comes out of the keyhole and gathers into a firefly.
THREAT SIGN: the glow leaving the keyhole (513,919) toward the room.
BEFORE NEXT BEAT: the fly darting off-left (toward the net), 0.3 s.
WHERE: K.room("D2B", tt, {light "GLOW", glow {x fx, y fy, r 90}, flame .45, net false}); the door's inner face x 393-1066, keyhole (513,919); the lamp is off-frame right (its warm patch on the S jamb only).
LOOKS: the fly looks left-down (the mat, the children) from 0.9.
ACTING: 0.0-0.6 the light pours out of the keyhole (MISSING 3 keyRibbon u 0 -> 1; fallback in the SHARED BLOCK); 0.6-0.8 it gathers into the fly at (440,960), size 90; 0.8-1.2 hangs dead still; 1.2-1.8 darts to (120,1180) (ease in-out), wings beat 1.
PROPS: none.
CAMERA: D2B, dx 0 -> +30 px over 1.2-1.8 (the frame lags the dart), L.ease.
LIGHT/LOOK: GLOW th .1; door planks lit #A8C748 near the fly.
SOUND: vl-fly 5.95 (0.45, close, not muffled); ad-bell 6.60.
REF: DESIGN-SETS 1a (door from inside, keyhole at 95 u).
NOT: the door open; a second light; people.
CHECK: strip: keyhole -> fly visibly one continuous light; mean L >= 25 %.

SHOT 3  7.60-9.20  (L03 "And it drinks from children"; start = LN(L03).at-0.2)
STORY: it drifts over two children asleep under a mosquito net; on "drinks" its glow blinks red once.
THREAT SIGN: the fly over the sister's neck line from 0.0.
BEFORE NEXT BEAT: the red blink and back to green, 0.4 s.
WHERE: K.room("N3", tt, {light "GLOW", glow {fly px, r 100}, net "whole"}); boy K.lie(AP.boy({light "GLOW", t}), AP.pose("boy","lying_asleep",t), r, [35,45,12], [35,180,4]) head (863,1145); sister K.lie(lying_asleep, [100,108,10], [98,212,4]) head (520,1501), on her side, back to the boy, neck toward the hole (138,1627); plant jar AS.prop at (777,1236) k 5.8, glow 0.
LOOKS: the fly at the sister's neck (it chose the smaller one); both children eyes shut.
ACTING: children breathe (boy .5 u chest 0.25 Hz, sister .6 u belly 0.2 Hz); fly AC.fly size 100, face "watch", drifts (1060,380) -> (640,820) over 0.0-1.6, slow, small figure-eight wobble 6 px; @drinks: feed 0 -> 1 -> 0 over 0.25 s (room light "FEED" while feed > .5).
PROPS: plant jar upright by his R hand (unlit).
CAMERA: N3, z 1.00 -> 1.06 about (600,1200), dy 0 -> -20, L.ease.
LIGHT/LOOK: GLOW th .1; FEED for the blink (the #F04E40 pool on the net and her shoulder); net veil <= .26 over faces.
SOUND: st-build-pulse @drinks (0.55) = the sting; vl-fly (0.4) continuous.
REF: DESIGN-SETS 3 view 3; ref/adze-look-3*.
NOT: the fly touching anyone; the net as a grid; any red mark yet.
CHECK: both faces readable (>= 120 px head); the blink is exactly 7-8 frames.

SHOT 3b  9.20-10.80  (L03 "while they sleep."; start = WD(L03,while)-0.2)
STORY: the boy is awake: his eyes open, the green light crossing his face.
THREAT SIGN: the glow's light on his face (its source off-frame right).
BEFORE NEXT BEAT: eyes wide open tracking right -> left, 0.6 s.
WHERE: K.room("B3B", tt, {light "GLOW", glow {x gx, y 700, r 220}, net false}); boy K.lie(AP.boy({light "GLOW", lampSide 1, t}), lying_eyes, r, [35,45,12], [35,180,4]): head (592,1051) s 37, face ~600 px (55-60 % of width), body off-left.
LOOKS: 0.4- the boy at the light (off-right, then crossing), because it is in the room and he knows the rule.
ACTING: 0.0-0.4 lids shut (expr shut); 0.4-0.7 lids open 0 -> 1, whites showing, brow .55; 0.7-1.6 look .5 -> -.3 (the light crossing right to left), gx 900 -> 300; NO blink; breath held (chest still) from 0.7.
PROPS: none in frame.
CAMERA: B3B, z 1.00 -> 1.05 about the face, L.ease.
LIGHT/LOOK: GLOW th .15; the green patch slides across his cheek with gx.
SOUND: vl-fly pans R -> L (0.45); ad-bell 10.20.
REF: DESIGN-PEOPLE boy "Eyes open"; people-sheets boy face.
NOT: the fly in frame; a blink; a smile.
CHECK: eyes open by 9.9; face 55-60 % wide; head inside x 80-1000.

SHOT 4  10.80-13.80  (L04 "Their mother had left palm oil by the door. For it."; start = LN(L04).at-0.2)
STORY: from his mat: the light drifts across the dark room past the water pot to the bowl of palm oil, the coconut and the low lamp by the door, left out for it.
THREAT SIGN: the fly crossing the room (top-left -> the bowl).
BEFORE NEXT BEAT: the fly hanging still over the bowl on "For it", 0.6 s.
WHERE: K.room("wide", tt, {light "LAMP", flame .45, glow {fly px, r 50}, net "whole", bowl 1, coconut "whole"}): pot (4,1341), bowl (334,1335), coconut, door centre (728,1321), lamp (1032,1331). No people (his view through the veil).
LOOKS: the fly at the bowl from 1.6 (it smells the oil).
ACTING: fly AC.fly size 50, face "watch": path (200,620) -> (90,1180) over the pot mouth (0.0-1.2) -> (334,1240) above the bowl (1.2-2.4), L.ease; hangs still 2.4-3.0 (@For); lamp flame flicker (lib t).
PROPS: bowl (oil 1), coconut whole, lamp lit .45, the cowrie string by the door.
CAMERA: wide, push z 1.00 -> 1.08 about (334,1300), L.ease 0-3.0.
LIGHT/LOOK: LAMP th -.25 (calm 1: the lamp corner warm; one warm source).
SOUND: ad-bell every 0.75 s (0.35, calm gankogui pattern); orchestra-suspense down to 0.3.
REF: DESIGN-SETS 3 view 4; sets-room.png "wide".
NOT: the mother (no flashback); the veil over the bowl at more than .26.
CHECK: pot, bowl, coconut, lamp all readable at phone size; the fly path continuous.

SHOT 5  13.80-17.20  (L05 M "If a light comes in, it takes the oil. Keep still. And never catch it."; start = LN(L05).at-0.25)
STORY: his own firefly jar lies by his hand inside the net; the light passes outside the net and lights the glass; mother's rule plays in his head.
THREAT SIGN: the fly crossing the frame in front of the veil, 0.6-2.4.
BEFORE NEXT BEAT: on "never catch it" his fingers twitch toward the jar (2 deg), the fly gone right, 0.5 s.
WHERE: K.room("J5", tt, {light "LAMP", flame .45, glow {fly px, r 220}, net "whole"}); jar AS.prop("jar", 583, 1321, 21, {state "clear", glow 0, grass, cord}); boy K.lie(lying_eyes, [35,45,12], [35,180,4]) head (876,1036) s 20, R hand px (409,1249) by the jar.
LOOKS: the boy at the light as it passes (look .4 -> -.4), then at the jar at 2.8 (@never), because the rule names it.
ACTING: fly size 220 (C), face "watch": enters right (1120,760) 0.6, passes (560,820) in front of the jar 1.4 (the jar glass catches green, glow param 0 -> .4 -> 0), exits left (-80,700) by 2.4; boy breath .5 u, one blink at 0.3; @never R fingers curl 2 deg toward the jar and stop.
PROPS: the plant jar upright, lid tied with the red cord, grass inside; his R hand open beside it.
CAMERA: J5, z 1.00 -> 1.05 about (583,1100), L.ease.
LIGHT/LOOK: LAMP th -.2 (calm); the veil over everything at .26 (we are outside the net).
SOUND: L05 (M) with echo (aecho, see SHARED); ad-bell 1 tick at @oil; vl-fly passes L -> R (0.35).
REF: DESIGN-SETS 1a details of love (1); DESIGN-PEOPLE boy palette.
NOT: the mother in frame (no flashback); the fly inside the net; the boy moving his body.
CHECK: jar >= 280 px tall, cord + grass readable; his hand beside it; strip: the green on the glass at 1.4.

SHOT 6  17.20-18.90  (L06 "It went for the oil."; start = LN(L06).at-0.2)
STORY: HOPE: it dips into the bowl and drinks the oil, as Mother said.
THREAT SIGN: the fly on the bowl rim, drinking.
BEFORE NEXT BEAT: the fly's face down in the oil, the oil level dropped a little, 0.5 s.
WHERE: K.room("B6", tt, {light "LAMP", flame .45, glow {fly px, r 140}, bowl b, coconut "whole"}); bowl (270,1200) s 13, coconut (453,1134), lamp (887,959) small, warm, back right.
LOOKS: the fly at the oil.
ACTING: fly size 140, face "watch": drops from (300,980) onto the rim (270,1150) 0.0-0.5, tilts 40 deg down, wings beat .3; drinks 0.5-1.7: bowl oil 1 -> .85 (st.oil), tail pulse with each sip (0.4 s).
PROPS: bowl, coconut whole, lamp lit .45.
CAMERA: B6, z 1.00 -> 1.04 about (300,1150).
LIGHT/LOOK: LAMP th -.3 (short warm HOPE: lamp warm + green).
SOUND: warm-resolve 0.0-1.2 (0.35, the short warm note); sip x3 (0.3) at 0.6, 1.0, 1.4.
REF: DESIGN-SETS 3 views 6, 8; SOL 4 oil hex.
NOT: the fly growing yet; the lamp hidden.
CHECK: bowl >= 400 px wide; oil gloss readable.

SHOT 6b  18.90-20.20  (L06 "Just like Mother said."; start = WD(L06,just)-0.2)
STORY: the boy breathes out: relief.
THREAT SIGN: the green light still on his face from off-right (it is still in the room).
BEFORE NEXT BEAT: his eyes half-closed in relief, 0.4 s.
WHERE: K.room("B3B", tt, {light "LAMP", glow {x 980, y 760, r 160}, net false}); boy lying_eyes, head (592,1051).
LOOKS: the boy toward the bowl (off-right), then lids drop to .6.
ACTING: 0.0-0.6 breath out: chest falls 1 u, mouth part .5, brow .55 -> .25, lids 1 -> .6; 0.6- breathes slow again; one blink at 0.9.
PROPS: none.
CAMERA: B3B, z 1.05 -> 1.07 (continues 3b's push).
LIGHT/LOOK: LAMP th -.3, warm rim from the right (lampSide 1) with a smaller green patch.
SOUND: dr-breath (out only, 0.5) 18.95.
REF: DESIGN-PEOPLE boy face.
NOT: a smile with teeth; eyes fully shut.
CHECK: breath reads on a 12 fps strip (chest + mouth).

SHOT 7  20.20-21.40  (silent 1.2 s; start = LN(L06).end+0.3)
STORY: what he does not see: his sister's small finger pokes through a hole in the net.
THREAT SIGN: the hole itself (a way in), centre frame.
BEFORE NEXT BEAT: the finger through the hole, 0.5 s clear.
WHERE: K.room("H7", tt, {light "LAMP", flame .45, net "whole", hole 1}); hole (380,1073) s 21; sister K.lie(AP.sister({light "LAMP", lampSide 1, t}), AP.pose("sister","lying_finger",t), [100,108,10], [98,212,4]) head (966,1354) on her back, R hand "point" with hands.R.px = the hole px + 4 px through; the old ochre darn a hand-span away (lib).
LOOKS: none (she sleeps); the lamp side is the camera side.
ACTING: 0.3-0.7 the finger curls 15 deg and back (asleep), the tongue tip shows; the net tents 2 u round the finger; breath .6 u belly.
PROPS: none.
CAMERA: H7, z 1.00 -> 1.06 about (380,1073).
LIGHT/LOOK: LAMP th 0 (warm from the door side, getting colder: grade 20-30 starts cold).
SOUND: bb-cloth 20.30 (0.35, the net rustle); score holds a low string only (orchestra-suspense 0.3).
REF: DESIGN-PEOPLE sister "Finger through the net"; DESIGN-SETS details (2).
NOT: the fly in frame; the boy; music swell.
CHECK: hand >= 150 px; finger tip through the hole in every frame.

SHOT 8  21.40-24.40  (L07 "But it drank it all... in one breath."; start = LN(L07).at-0.2)
STORY: TWIST: the bowl drains in one second, the coconut cracks open empty, the glow doubles in size.
THREAT SIGN: the fly over the bowl, growing.
BEFORE NEXT BEAT: empty bowl, cracked dry coconut, the fly twice as big, hanging still, 0.6 s.
WHERE: K.room("B6", tt, {light "LAMP", flame f, glow {fly px, r gr}, bowl b, coconut c}); same positions as 6.
LOOKS: the fly turns its face from the bowl to camera-left (the net) at 2.2 (@breath end).
ACTING: @all (~0.6): bowl oil .85 -> 0 in 1.0 s (L.ease), fly size 140 -> 280 and halo r 140 -> 280 over the same 1.0 s; lamp flame .45 -> .35 (the room darker); @breath: coconut "whole" -> "cracked" (one frame snap; meat dry); 2.2-3.0 fly turns (look -> (0,900)), hangs still.
PROPS: bowl, coconut, lamp.
CAMERA: B6, hold to @all, then push z 1.00 -> 1.12 about (270,1100) over 1.0 s (L.ease).
LIGHT/LOOK: GLOW th .35 (cold; green grows, warm corner shrinks).
SOUND: ad-drum @all (0.8) + st-build-pulse; vl-fly gain .5 -> .9 over 1.0 s; branch-snap @breath (0.5, the coconut).
REF: DESIGN-SETS 2 (coconut cracked, meat #D9C296).
NOT: oil splashing out; a white flash.
CHECK: strip: oil level drops across >= 25 frames; fly doubled.

SHOT 9  24.40-27.40  (L08 "And then it found the hole in the net."; start = LN(L08).at-0.2)
STORY: it turns to the net, finds the hole by her finger and slides in.
THREAT SIGN: the big fly at the hole.
BEFORE NEXT BEAT: the glow inside the net, behind the veil, 0.5 s.
WHERE: K.room("H7", tt, {light "GLOW", glow {fly px, r 300}, net "whole", hole 1}); sister lying_finger as 7 (her finger sinks back below the hole at 1.0, asleep).
LOOKS: the fly at the hole from 0.6 (@hole).
ACTING: fly size 280, face "watch": enters right (1140,760) 0.0-0.6, hangs still at (430,1000) 0.6-1.4; 1.4-2.3 squeezes through the hole: squash x .5, size 280 -> 160, net tents inward 3 u; 2.3- glow behind the veil drifting to (760,1300) (her neck) by 3.0.
PROPS: none.
CAMERA: H7 with F 1100 (wider; = z .85 of 7), push z 1.00 -> 1.08 about (380,1073).
LIGHT/LOOK: GLOW th .45 (cold).
SOUND: ad-bell every 0.5 s (faster clock); bb-cloth @hole+0.4 (0.4).
REF: DESIGN-SETS 3 view 9-10.
NOT: the finger touching the fly; the hole torn bigger.
CHECK: strip 25.8-26.8: the squeeze readable in >= 8 frames.

SHOT 10  27.40-30.40  (L09 "It landed on his sister's neck. And it glowed red."; start = LN(L09).at-0.2)  [I3]
STORY: it settles on her neck and glows red; her skin cools grey, her lips lose their warmth.
THREAT SIGN: the fly on her neck.
BEFORE NEXT BEAT: red glow on her neck, skin grey-cool, 0.6 s.
WHERE: K.room("K10", tt, {light "GLOW" -> "FEED" @red, glow {fly px, r 220}, net false}); sister K.lie(AP.sister({light, skinCool sc, mark mk, t}), AP.pose("sister","lying_cool",t), [100,108,10], [98,212,4]): neck (593,970), head (803,1040) s 21.7.
LOOKS: none (asleep); the fly's face down on the skin.
ACTING: fly size 220, face "watch", wings fold: descends (700,700) -> the neck 0.0-1.0 (@landed), lands; @red: feed 0 -> 1 over 0.4 s, then pulses .8-1 at 1.2 Hz; sc 0 -> .7 over 2.0 s from @red; mk 1 from @red+0.6 (under the fly); her head rolls back 6 deg 0.5-1.5; breath slows .6 -> .4 u.
PROPS: none.
CAMERA: K10, push z 1.00 -> 1.10 about the neck, L.ease 0-3.0.
LIGHT/LOOK: FEED from @red (#F04E40 160 px on skin); the rest drains to #2D2562.
SOUND: heartbeat @landed then every 0.8 s (0.6, wet = lowpass 900); ad-drum on each 2nd beat (0.4).
REF: DESIGN-PEOPLE sister "Pale asleep, the mark"; FIX-PEOPLE-1 lying cells.
NOT: blood, a drip, a wound, a second mark; white skin; her face distorted; the fly's teeth on skin.
CHECK: skinCool <= .7 at the end; mark hidden under the fly or <= 9 px; red the only saturated colour.

SHOT 11  30.40-31.90  (L10 "Keep still, Mother said."; start = LN(L10).at-0.2)
STORY: the boy is frozen, his shaking hand on the jar.
THREAT SIGN: the red light on his face from her neck (off-left).
BEFORE NEXT BEAT: the shaking hand on the jar, 0.5 s of silence.
WHERE: K.room("K11", tt, {light "FEED", net false}); boy (MISSING 2 frozen; fallback lying_eyes + hands.R.px = jar grip + 1 u at 8 Hz) head (755,1112) s 21, eyes wide; jar AS.prop("jar", 379, 1454, 24, {glow 0}); his R hand on it at (0,-9).
LOOKS: the boy at his sister's neck (screen-left-down), because the light is red now.
ACTING: R hand shakes 1 u at 8 Hz; brow .8, lips parted .3; breath held (no chest move); NO blink; tiny head tremble .5 deg.
PROPS: the jar under his R hand (grip pose "palm" on the body).
CAMERA: K11, z 1.00 -> 1.04 about the face.
LIGHT/LOOK: FEED th 1 from the left (lampSide -1): red rim on his face; the rest dark violet (lift on).
SOUND: all ad-bell stops at 30.40; after L10 ends: full silence 0.8 s (score out, sfx out).
REF: DESIGN-PEOPLE boy "Frozen".
NOT: a blink; the fly in frame; music under the silence.
CHECK: shake visible on 12 fps strip; hand on the jar every frame (contactcheck).

SHOT 12  31.90-33.20  (L11 "He didn't."; start = LN(L11).at-0.15)
STORY: his fingers close on the jar: he will not keep still.
THREAT SIGN: red on the glass from the left (she is still being fed on).
BEFORE NEXT BEAT: the fist closed round the jar, 0.4 s.
WHERE: K.room("X12", tt, {light "FEED", net false}); jar AS.prop("jar", 742, 1250, 36); boy R hand (473,1140) s 37, arm in from the left edge; face off-right.
LOOKS: none in frame (his eyes are on her).
ACTING: @didn't: R hand "open" -> "grip" on the jar body (0,-9) over 0.4 s; the jar tilts 3 deg toward him; shake stops at the grip.
PROPS: the jar in the R hand (grip).
CAMERA: X12, hold; 2 px push.
LIGHT/LOOK: FEED th 1, red on the glass edge.
SOUND: yo-turn @didn't (0.55): the orchestra snaps in; L11.
REF: handcheck: hand >= 150 px.
NOT: the jar lifted (that is 13); a cut before the grip lands.
CHECK: grip on the glass (contactcheck), no fingers through the glass.
```

## OPEN CHOICES (director decided; Jonny may change)
1. DIRECTOR OVERRIDE: subtitles of the spoken lines ON (posting.md, one subtitled version), erl.mjs's caption layer, band y 200-640; no other lettering.
2. The sister lies lower on the mat (head y 108) so her finger reaches the lib's net hole (y 150); no sets change.
3. Shot 3 split: the red blink lands on "drinks" over the children (3), the boy's eyes open in 3b (STORY lists eyes first).
4. Shots 21-25: they slide S feet-first; his leading foot hooks the S jamb post (not N), so his R hand lands at the lamp.
5. Frame 0 shows the jar outside the net (DESIGN-SETS view 1), a flash-forward image; the plant (5) is a second jar position.
6. Shot 34 background = the door seen from the yard (doorOutside "medium"), her face 60 % wide.
7. Added second framings 2b, 3b, 6b (P1), 30b, 31b (P3) to keep framings under 2.5 s early and to land I8 on her hand.
8. Shot 18: the light leaps from the shards on the mat out through the net (torn from then on) and unfolds at (185,125), clear of the children.
