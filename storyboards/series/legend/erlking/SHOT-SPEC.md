# The Erlking: SHOT SPEC for the board + rough draft (helper -> director -> builders, 3 Dec 2026)

Format: `docs/templates/SHOT-SPEC.md`. Story: `STORY-v4.md` (LOCKED: picture, words, order, tension). This file adds
timing, camera numbers and builder columns only. Every number is decided. A missing line, two lines that disagree or a
named API that does not exist: STOP and ask. What the libs cannot do yet is in **MISSING APIs** (numbered, each with
its rough-draft fallback and a `HAVE` switch). Parts: PART 1 shots 1-19 (this helper), PART 2 shots 20-35, PART 3 36-58.

## Header

**Files (pattern: voice block + HAVE switches of `tk.mjs` on `legend-tiktik` (`git show FETCH_HEAD:storyboards/series/legend/tiktik/tk.mjs`), `shot(id, () => start, (u, x) => svg)` registry, captions and `kr-mix.mjs` of `storyboards/series/legend/krampus/`; copy structure, not shots):**
| file | job | owner |
|---|---|---|
| `storyboards/series/legend/erlking/erl.mjs` | voices, timeline, `shot()` registry, captions, the kit `K` (below), HAVE; exports `W H FPS DUR HEAD TIMELINE parts draw probe LINE LINES TL_LINES HAVE`; imports `shots` from the 3 part files | part-1 builder writes it first; others only read |
| `.../erlking/erl-p1.mjs` | `export function shots(K)` -> `[{ id, at: () => s, draw: (u, x) => svg }]` for 1-19 (+ 9b 10b) | part-1 builder |
| `.../erlking/erl-p2.mjs` / `erl-p3.mjs` | same for 20-35 / 36-58 | part-2 / part-3 builder |
| `.../erlking/erl-mix.mjs` | voices + music + sfx -> `out/legend-erlking/mix.wav` (as `kr-mix.mjs`) | part-1 builder; parts 2/3 send their sfx rows to it |
| `engine/soundgen/recipes-erlking.json` | the NEW music + sfx below (as `recipes-krampus.json`, free-time takes trimmed to the 1x windows) | part-1 builder |
Part files never import each other or erl.mjs (no cycle): all shared helpers come in `K`. `ERL_PART=1|2|3` (env) limits
TIMELINE/draw to that part's shots (DUR unchanged) so each builder checks its own part. Render
`node tools/svg2d/board-render.mjs storyboards/series/legend/erlking/erl.mjs out/legend-erlking/draft1.mp4 out/legend-erlking/draft1-nosubs.mp4 [--from s --to s]`;
strips `node tools/svg2d/strips.mjs storyboards/series/legend/erlking/erl.mjs out/legend-erlking/draft1.mp4 out/legend-erlking/strips --fps 12 [--shots 1,2]`;
stills `node tools/svg2d/render.mjs storyboards/series/legend/erlking/erl.mjs /tmp/erl.mp4 --stills 0.5,4.9 --dir out/legend-erlking/stills`.
Out dir `out/legend-erlking/`. Delivery speed `tools/svg2d/speed.mjs` 1.05x.

**Libs (nothing else draws):** `* as L` legend.mjs (lerp clamp ease n hash), `* as LK` legend-erlking-look.mjs,
`* as E` -sets.mjs, `* as EH` -horse.mjs, `* as EP` -people.mjs (father, Lukas, mother, `EP.giftHand`), `* as ED`
-daughters.mjs (daughters + `ED.flower`), `* as EKP` -puppet.mjs (THE KING, only drawer; `legend-erlking-king.mjs` is
not imported), `{ align, phrases, captionSvg }` captions.mjs. **Per frame, first:** `E.resetIds(); EH.resetIds();
EP.resetIds(); ED.resetIds(); EKP.resetIds(); LK.mood(th)` (th = the shot's LIGHT/LOOK threat; pass the same `st.threat`
to the set call, which sets the same mood); `E.defs()` after the set call.
**Layer order (every frame):** set.back · king.back · horse under/tail/back/mid · king.ribbons · father · Lukas ·
horse.front · king.arm · set.front · fog-over band (look rule b) · `E.grade()` · `E.vignette()` · caption.

**Kit `K` (erl.mjs builds it, parts only call it):** `K.LN(id)` line `{at,end,len,words}` · `K.WD(id, word, k=0)` abs
start of the WRITTEN word (as tk `wordAt`; "Lukas", "willows" though the take says "Lucas", "Willow's") · `K.WE(...)`
abs end · `K.cam(k,cx,cy,dx,dy,fn)` / `K.push(k,cx,cy,fn)` (tk) · `K.face(x,y,r)` caption keep-out · `K.riders(atF,
carry, poseF, poseL, o)` father then Lukas (`EP.rideAt`) · `K.king(o)` = `EKP.king({...LOOK_DEFAULTS, ...o, t: tt})`
returning `{back, ribbons, arm, m}` (MISSING 2 until it lands) · `K.fogOver(y0, y1, seed, a)` the band of rule b ·
`K.HAVE`. `x` in draw = `{ tt, d, id }` (1x time, shot length, id); u = s since the shot start.

**Format.** 1080 x 1920, 30 fps, built on the 1x timeline. **Total 105.89 s at 1x = 100.85 s posted** (target 90-120;
STATE said ~107; the real takes + the story's silent beats give 100.9). Story `t` column = posted estimate; the shots
follow the voices: part 1 runs 0-36.28 s at 1x (34.55 posted; story 33.4).

**Voices (erl.mjs top, as tk.mjs).** VO = `out/legend-erlking/vo` (L01..L29 .wav + .words.json, tempo x1.15 already).
Captions = `lines.json` text; `say.L18` is the voice spelling only. Silence trim as tk.mjs (stretches >= 0.5 s under
-55 dBFS between two sounds shortened to 0.3 s) except `NOTRIM = ["L02", "L13", "L25", "L28"]`: L02 "him... / and he
keeps you" (the frost blooms in that pause, shot 3); L13 "asleep... / he gets me" (he jerks awake in it); L25 "awake... /
I'm awake" (the king's hand moves from the eyes to the fist in it, shot 50); L28 "arms... / the child was dead" (the
poem's beat). Trims that result: L03, L04, L05, L09, L12, L15 (2), L19 (2), L27 (one each unless shown).
`ln.len` as tk.mjs (last 1/30 s hop over rms 0.004, or the last word end). **Measured lengths (s):** L01 2.33, L02
2.68, L03 2.02, L04 2.07, L05 3.13, L06 8.10, L07 1.01, L08 2.37, L09 2.67, L10 1.90, L11 1.67, L12 3.77, L13 4.17,
L14 3.03, L15 3.43, L16 2.38, L17 1.17, L18 0.70, L19 3.07, L20 3.67, L21 1.74, L22 2.23, L23 2.23, L24 1.83, L25 3.81,
L26 2.93, L27 1.69, L28 3.36, L29 1.13.
`GAP` (s after the previous line's end; L01 = after t 0): L01 0.2, L02 0.35, L03 0.5, L04 0.45, L05 0.6, L06 0.9,
L07 0.6, L08 0.5, L09 2.5, L10 0.5, L11 1.0, L12 0.6, L13 0.9, L14 0.6, L15 1.2, L16 0.7, L17 1.7, L18 0.4, L19 1.2,
L20 0.8, L21 0.5, L22 0.7, L23 0.5, L24 3.7, L25 0.7, L26 0.7, L27 1.5, L28 1.6, L29 1.5. Gaps >= 1.5 s: L09 = shot 15
fist insert 1.3 s + shot 16 break-out 0.65 s silent; L17 = the rear (33) 1.25 s silent; L24 = the 3-cut montage
(46-48) 3.15 s; L27 = shot 53 silent 1.05 s; L28 = "we're home" hold + fist flare 1.25 s; L29 = after "dead" 1.05 s,
the fist opens. `DUR = L29.end + 2.0` (end hold 1.9 s + tail).
**Line starts (1x):** L01 0.20, L02 2.88, L03 6.06, L04 8.53, L05 11.20, L06 15.23, L07 23.93, L08 25.44, L09 30.31,
L10 33.48, L11 36.38, L12 38.65, L13 43.32, L14 48.09, L15 52.32, L16 56.45, L17 60.53, L18 62.10, L19 64.00,
L20 67.87, L21 72.04, L22 74.48, L23 77.21, L24 83.14, L25 85.67, L26 90.18, L27 94.61, L28 97.90, L29 102.76.
If a computed start differs by > 0.05 s, stop and report. Half point 52.95 s. Caption KEY (emphasis) =
`/erlking|gift|keeps|fever|home|water|river|asleep|awake|dead/i`; caption band y 200-640, eyes of any face at y >= 780.

**Framing rule.** One story shot = one `shot()` entry; a long shot gets second framings (9b, 10b ...) as their own
entries. To 52.95 s no framing over 2.5 s unless something big moves (named in its block); after, none over 3.0 s.
Shot starts are written as anchors (`K.LN`, `K.WD`) + offsets; the number after "=" is the value they give now.
Part 1: 19 story shots in 21 framings (9b 10b), longest 5 at 2.50 s.

**Proven moves only.** A body move between poses must already exist on a motion sheet. Proven here: the horse's 10
gaits (`EH.GAITS`: stand heave walk canter gallop rear slide plunge scramble stumble), rider bob 6 u at 2.5 Hz, kit
`reach` (hand to a px target, poses open/grip/palm/point/hold), held-grip offsets of a few u with no pose change (E17
tug), puppet translation/rotation + LIFE, set effects (`E.frost`, `goldCarousel`, `roadsideFlowers`, `fistGlow`, ...).
Anything else is in MISSING.

**Music (orchestra, not hum; music from 0.0).** NEW score pieces `er-m01..er-m14` in `recipes-erlking.json` (why NEW:
the film's own ride motif + the king's lullaby; nothing in the library carries them; `find.mjs celesta` /
`strings orchestra night` gave only other films' pieces). Ensemble and motifs = `SOL-MUSIC.md` (close piano triplets
D minor q 120, 2 violins, viola, 2 cellos, horn, clarinet, timpani D3, celesta; daughters = 3-5 real treble voices
wordless "oo-ah", not a hum or drone; no synth pads). Windows (1x; anchor = value):
| id | window | cue |
|---|---|---|
| er-m01 ride | 0.00 - LN(L06).at-0.15 = 15.08 | first D3 under L01; build from 12.61 (horn short, p -> mp) |
| er-m02 lullaby | 15.08 - LN(L08).at-0.25 = 25.19 | celesta + flute F major 3/4 q 60, ride recedes to pp; F5 on the flower lift 22.40; one held A4 from 23.63 |
| er-m03 grab + gift | 25.19 - 29.46 | cello tug sting at WD(L08,hands) = 25.44; thin piano ride; celesta F5 pp at 28.16, decay |
| er-m04 hope 1 | 29.46 - LN(L11).at-0.1 = 36.28 | ride resolves to near silence by 30.9; two warm piano notes (the hope figure, Bb) at WD(L09,mother) = 31.09; cello + clarinet pp |
| er-m05 daughters | 36.28 - LN(L14).at-0.1 = 47.99 | one treble voice at 36.28, staggered from L12, swell + slow on "rock you to sleep", low build at L13 end |
| score out | 47.99 - WD(L14,stay)-0.1 = 50.08 | shot 26 freeze |
| er-m06 | 50.08 - LN(L15).at-0.1 = 52.22 | soft sting, one muted viola answer |
| er-m07 river | 52.22 - LN(L16).end+0.2 = 59.03 | descending cello + 2 horn calls; the two warm notes return at WD(L15,running); low hold on L16 |
| er-m08 rear | LN(L16).end+0.5 - LN(L17).at-0.1 = 59.33-60.43 | damped timpani D3 + cello mp on the rear (part 2 sets the frame) |
| er-m09 crash | 60.43 - LN(L18).at-0.1 = 62.00 | piano triplet rush, cellos mf |
| score out | 62.00 - LN(L19).at-0.1 = 63.90 | the whisper, the blowout |
| er-m10 cold wrist | 63.90 - LN(L20).at-0.5 = 67.37 | cello pizz + two dry viola notes pp |
| er-m11 lullaby last | 67.37 - WD(L20,and)-0.1 = 69.33 | celesta over cello D3 -> Ab3 |
| score out | 69.33 - WD(L20,i'll)-0.05 = 70.76 | cut mid-phrase |
| er-m12 cold + last gallop | 70.76 - LN(L26).at-0.1 = 90.08 | viola A4-C#5 on "I'll take you"; timpani + hard cello on the grab; cold lullaby on viola under L22; ride restarts 132 BPM at L23, 150 at the montage peak (horns + timpani); thins under L25 (no horn, no upper strings) |
| er-m13 home | 90.08 - LN(L28).at-0.1 = 97.80 | the two warm notes full, warm chord held, celesta F5 at WD(L27,home) = 96.01; cut at 97.80 |
| score out | 97.80 - LN(L28).end+0.6 = 101.86 | shots 55-56 |
| er-m14 end | 101.86 - DUR 105.89 | one low string note, cut with the picture |
Gains as kr-mix: score 0.45 under speech, 0.7 in gaps; voices 1.0; master loudnorm I=-14 TP=-1.5. "Score out" = no
music only; a full-mix silence is written in a shot's SOUND line. Missing ids are listed at the end, never an error.

**SFX.** Library (`node tools/sound/find.mjs`, 3 Dec): fog-air, storm-wind, owl-hoot, yo-frost, yo-breath, dr-breath,
wl-breath, mp-rustle, kr-breath-wet, snuff, heartbeat, branch-snap, step-grass, hooves-gallop (ai manifest), `grab`
(catalog only: `assets/sfx/catalog.json` -> `kenney/rpg/handleSmallLeather.ogg`; erl-mix reads the catalog for it).
NEW in recipes-erlking.json (STORY-v4 Sounds): er-gallop-loop (full gallop, soft forest road, close, 8 s loop; take 2 =
canter for 16-19), er-horse-walk, er-horse-rear (+ snort take), er-ford-plunge (+ small splash take), er-river (+ far
take), er-lantern-creak; music er-daughters-hum = er-m05. "Muffled" in a SOUND line = ffmpeg `lowpass=f=600`.

**Look rules every shot inherits (written once; a block names only deviations).**
- **(a) Folklore look** = design-guide "The folklore look": every colour from `LK.M` after `LK.mood(th)`, colour by the
  beat (th per shot in LIGHT/LOOK; warm amber-red = safe, ice white-cyan = threat), painterly marks of the libs, light
  states and event lights of DESIGN-SETS ("Light states", "Event lights"); mean L in the state's band, pixels under 16 %
  at most 30 %, 25 %+ mean in 0-8 s. No gradients/glow filters added by the board; no lettering anywhere.
- **(b) JONNY 3 Dec 18:48** "the images come near Sol's quality but they shouldn't look like imported images compared
  to the rest of the video and they shouldn't be still frames". Every traced puppet piece moves in every frame and is
  integrated. `K.king` LOOK_DEFAULTS (EKP option names, defaults kept): `t: tt` (the 1x clock, never u, never a
  constant, so LIFE never restarts at a cut); LIFE always on (drift x +-6 / y +-4 px at 5.3 / 4.1 s, head +-1.5 deg
  4.3 s, arms +-2, hands +-3 deg, eye glow pulse 0.12-0.22 at 3 s, a frost drop every 1.2 s); `ribbons: true` (9, sway
  4 deg 2.6 s + drift); `fog: true`; `mood: true, tint: 0.25`; `moon: [x, y]` = the set's moon px when the moon is in
  frame, else `moonDir: [-0.5, -0.87]` (moon behind-left); `grain: true` (LK.grain(7, 0.045), the sets' grain);
  `glow: false`. The board adds `K.fogOver`: one `E.fogBand` (3 tones, a 0.6) drawn over the king's lowest 25 % AND the
  set behind him, moving at its depth's parallax. Ink: the traced outline must read 3-8 px on screen like the code ink
  (CHECK on each king strip; k > 2.4 report). Daughters, flower, gift hand stay code (`ED`, `EP.giftHand`).

**KNOWN FIXES (combined sheets v3, land before / with part 1).**
```
FIX 1  SHOT 1 at 0-2.0 s   (source: combined-sheet-v3 cell 1, STATE 3 Dec) owner: legend-erlking-puppet.mjs frame0()
WRONG: frame 0 crowded on the left: the king's body leaves the left edge, riders squeeze him.
DO: riders + horse +86 px to screen-right (FABLE-SOL-FIT 25; hood (508,730) -> (594,730); muzzle may be cut 30 px);
    frame0: face centre (259,710) -> (330,720) at t 0, +20 px gain by 1.8 s kept; k 0.75 -> 0.70; tip track rebuilt on
    the new hood (40 u under -> 8 u short, 4.6 px/u); only the back hump (<= 15 % of the robe width) may pass x 0.
    Moon disc r 182 (19 % of frame height), centre = head + (115, -138) px (FABLE 27), crown + catkins cut out on it.
DONE WHEN: t 0 / 0.5 / 1.0 / 1.8: face, collar, neck ring, the whole reach arm inside x 0-1080; nothing of the figures above y 640.
DON'T TOUCH: the gallop, the 0.5 s hand onset, colours.
FIX 2  SHOT 1 at >= 2.0 s   (source: same) owner: legend-erlking-sets.mjs forest(), view side + st.f0
WRONG: the near pass-by trunk crosses the king's hand at t >= 2 s.
DO: with st.f0 no near trunk crosses x 300-760 while t < 2.4 s (shift its phase; first crossing after the 2.01 s cut); 1.5 s spacing kept.
DONE WHEN: frame0 strip 0-2.4 s at 12 fps: no trunk over the hand or the face.
DON'T TOUCH: other views, the parallax table.
FIX 3  SHOT 1 (and every king over a rider)   (source: same; FABLE-SOL-FIT 28) owner: legend-erlking-puppet.mjs king()
WRONG: no ribbons in front of the hind legs; one svg, so the arm cannot go over Lukas.
DO: king() also returns layers { back, ribbons, arm } (svg = back + ribbons + arm, sheets unchanged): ribbons = 3 of
    the 9 (indices 2, 5, 8) drawn after the horse; 2 more (1, 4) aimed along the ground under the belly (fan 5-10 deg,
    length x1.3); arm = the primary arm + hand (over Lukas, section 8 layer list).
DONE WHEN: cell 1: 3 ribbons cross in front of the hind cannons, 2 run under the belly; the hand is over the hood.
DON'T TOUCH: ribbon sway / drift timings.
FIX 4  SHOT 13 (and 57)   (source: combined-sheet-v3 cell 8, nb 54 %) owner: legend-erlking-people.mjs giftHand()
WRONG: the gift cell is too dark: 54 % of pixels under 16 %.
DO: cloak folds cloak -> mix(M.cloak, M.fogL, 0.25), cloakS -> mix(M.cloakS, M.fog, 0.2), the 50 % mix the same;
    flower halo radii 6/9/12 u -> 9/13.5/18 u (alphas 0.5/0.3/0.15); board: E.moonPatch under the palm, r 380 px.
DONE WHEN: near-black <= 30 %, mean L 24-30 % (FC) / 26-32 % (shot 13, LF); the flower is the brightest thing.
DON'T TOUCH: the hand's shape, sleeve, mitten, frost sprigs.
FIX 5  every king shot with neckLen > 0 (2, 9, 9b, 14)   (source: combined-sheet-v3) owner: legend-erlking-puppet.mjs NECK
WRONG: the neck tube is a beige plank next to the lilac face.
DO: NECK.skin "#ddc2bf" -> "#dfd7db", shade "#a791aa" -> "#a68eab" (head-lure's own tones); w0 1.15 -> 0.95, w1 0.9 -> 0.78;
    2 tone patches (LK.patches) inside; the tube sits inside the mood/tint/grain/moon-rim group with the head.
DONE WHEN: views 34 + side at k 1 and 2.2: tube hue within 10 deg and value within 6 % of the face; visible taper.
DON'T TOUCH: neck angles, head pivots.
```

**MISSING APIs** (`HAVE.<key> = false` = the fallback; flip when the owner reports it landed):
1. `headTurn` (owner puppet): a head turn by 3 drawings (head-profile -> head-turn -> head-lure, headRot eased so the
   rings align) shown on a 12 fps strip in ek-sheets. Fallback: swap on 2 frames each, each swap under an `E.tongue`
   (3 tones, a 0.85) crossing the face for 4 frames. Part 1 (2), parts 2-3 (sweet -> cold 39-40, any head change).
2. `kingLayers` (owner puppet) = FIX 3. Fallback: the whole king before the horse (ribbons behind the legs, the arm
   under Lukas's hood edge). Parts 1-3 (1, 5, 9, 9b; 23, 38, 40, 49, 50).
3. `cover` (owner people): `EP.lukas({ cover 0..1, gap 0..1 })` the cloak wrap extended 25 u up over the hood; gap =
   the face opening for peeks. Fallback: a board shape over the hood (M.cloak, one shade crescent M.cloakS, LK.ink
   3 px), top edge following the father's R grip point; peeks (9-12) = cover 0 + a cloak-edge shape round the face.
   Part 1 (5-14).
4. `giftClose` (owner people): `EP.giftHand(..., { close 0..1, out 0..1 })` fingers curl over the flower into the
   shot-15 fist (petals peek), out = slide from the cloak edge. Fallback: open palm held; at 25.45 the father's hand
   covers the fingers and the pull carries the open hand out of frame (the closed fist reads in 15). Part 1 (13),
   part 3 (57: close 1 -> 0).
5. `gaitBlend` (owner horse): `EH.horse({ gait, from, blend s })` gallop -> canter / canter -> walk -> stand.
   Fallback: switch at a K0 suspension frame (all hooves off), ground speed eased over 0.8 s. Part 1 (16), parts 2-3
   (28, 51).
6. `foldMotion` (owner people, ep-sheets motion strip): E19 fold (0-0.7 s) and C5 pull (1.0-1.5 s) as moves.
   Fallback: 19 starts on the E19 end pose and acts only the squeeze, smiles, breath; 5 = the father's R hand `grip`
   pose held, its target eased 25 u up (held-grip offset) + MISSING 3's shape. Part 1 (5, 19).
7. `kingForm` (owner puppet): `o.form 0..1` (5 fog bands close into the solid zone, crown first; reverse = banding).
   Fallback: he rises out of an `E.fogBand` that hides everything under his collar and slides down with him. Parts 2-3 (35, 38).

**Checks before strips (part builder, own part):**
```
ERL_PART=<n> node tools/svg2d/armcheck.mjs storyboards/series/legend/erlking/erl.mjs --lib tools/svg2d/lib/legend-erlking-people.mjs --lib tools/svg2d/lib/legend-erlking-daughters.mjs --every 0.5
ERL_PART=<n> node tools/svg2d/handcheck.mjs storyboards/series/legend/erlking/erl.mjs --lib tools/svg2d/lib/legend-erlking-people.mjs --lib tools/svg2d/lib/legend-erlking-daughters.mjs --every 0.5
ERL_PART=<n> node tools/svg2d/contactcheck.mjs storyboards/series/legend/erlking/erl.mjs --lib tools/svg2d/lib/legend-erlking-people.mjs --lib tools/svg2d/lib/legend-erlking-horse.mjs --every 0.25
ERL_PART=<n> node tools/svg2d/headcheck.mjs storyboards/series/legend/erlking/erl.mjs --lib tools/svg2d/lib/legend-erlking-people.mjs --fps 12
node tools/svg2d/cutcheck.mjs storyboards/series/legend/erlking/erl.mjs
node tools/svg2d/precheck.mjs --scene storyboards/series/legend/erlking/erl.mjs --video out/legend-erlking/draft1.mp4 --lib tools/svg2d/lib/legend-erlking-sets.mjs --lib tools/svg2d/lib/legend-erlking-people.mjs --lib tools/svg2d/lib/legend-erlking-horse.mjs --lib tools/svg2d/lib/legend-erlking-daughters.mjs --lib tools/svg2d/lib/legend-erlking-puppet.mjs --lib tools/svg2d/lib/legend-erlking-look.mjs
```
board-render runs framecheck (probe) itself; a FAIL stops it. Report per check: FAIL / WARN counts.

## PART 1: shots 1-19 (0-36.28 s at 1x)
Rig = `E.rig(cam, tt, { plate, speed, bob: 1, props: 1, uc })`; riders `K.riders`, carry A 1-15, C 16-19 (10.2 E).
Horse gallop 8.8 m/s 1-15. Positions are screen px after the camera at the shot's start. th = LK.mood threat.
```
SHOT 1  0.00-2.01  (L01 "In Germany, they call him the Erl-"; end = WD(L01,erlking)+0.25)  [I1]
STORY: a tall pale crowned king, no horse, glides level with the gallop and reaches for the child's hood.
THREAT SIGN: the whole king screen-left, face (330,720) brightest; his hand at the hood from 0.5 s. No banner: "Germany" is only spoken.
BEFORE NEXT BEAT: fingertips 8 u (37 px) over the hood by 1.80, held to the cut.
WHERE: E.forest view side + st.f0 = combined-sheets.mjs cell 1 layout + FIX 1-3; horse 3qf gallop (K2 at t 0); riders carry A, Lukas hood (594,730) turned back screen-left, chin on the father's shoulder, R hand gripping the cloak; king = EKP.frame0(tt) + FIX 1.
LOOKS: Lukas at the king's face all shot (he sees him); father ahead screen-right (he can't); king at the hood (he wants him).
ACTING: riders bob 6 u 2.5 Hz, king none; 0.0-0.5 hand rises out of the fog; 0.5-1.8 arm unfolds along the tip track; 1.8- hold, fingers drift (LIFE).
PROPS: saddle lantern on the hook, swing +-12 deg at the stride, pool r 180; red blanket; reins in the father's L hand.
CAMERA: tracking at the horse (gallopOffsets 8.8); z 1.00 -> 1.08 about (540,900), L.ease 0-2.01; no bob.
LIGHT/LOOK: LF, th 0.35; moon per FIX 1; mean L >= 25 %.
SOUND: er-m01 0.00; er-gallop-loop 0.00 (0.7, close); fog-air 0.00 (0.35); yo-frost 0.60 (0.25, 1.2 s, source unseen); yo-breath 1.20 (0.3).
REF: combined-sheet-v3 cell 1 + frame0-strip; design/erlking-style-3-frame0.jpg; DESIGN-PEOPLE 8; FABLE-SOL-FIT 25-28.
NOT: a cut or a second onset before 2.01; camera bob; legs under the king; any lettering.
CHECK: 12 fps strip: the hand gains every frame; face brightest in y 672-1056 (frame-0 exception to eyes >= 780: faces at y 700-730, nothing above 640); 3 ribbons before the hind legs; nb <= 30 %.

SHOT 2  2.01-4.25  (L01 "-king." + L02 "Take one gift from him"; start = WD(L01,erlking)+0.25)
STORY: his face: sweet and wrong; he turns from the road to the boy.
THREAT SIGN: the king's face fills the frame; his fingertips at the bottom-right edge (980,1700).
BEFORE NEXT BEAT: head-lure on the boy, smiling, 0.6 s clear (from 3.65).
WHERE: rig P-FOREST (speed 8.8, props 0); king K.king view 34, k 2.2, face centre (560,1010), body off bottom-left, ribbons stream left; Lukas's red hood edge x 900-1080, y 1250-1500 (EP.lukas, 300 px per head, head (1000,1380)).
LOOKS: king ahead along the road (screen-right) to 2.11, then to the boy's hood (down-right) because the name was said.
ACTING: head-profile to 2.30, head-turn 2.30-2.80, head-lure from 2.80 (MISSING 1), headRot 10 -> 20 L.ease 2.11-2.90; LIFE.
PROPS: none.
CAMERA: tracking; z 1.00 -> 1.05 about (560,1010), L.ease.
LIGHT/LOOK: LF, th 0.45; K.king glow: true (deviation: face brightest).
SOUND: yo-breath 2.60 (0.5, close); er-gallop-loop 0.5; er-m01 (viola reply ~3.2).
REF: design/erlking-style-2-faces.jpg; DESIGN-PEOPLE 9 heads (sweet, mid-turn, profile).
NOT: teeth or a grin (10.1); a pop on a head swap; a still face.
CHECK: strip 2.0-3.0: 3 drawings, no visible pop; eyes at y >= 780.

SHOT 3  4.25-5.81  (L02 "...and he keeps you."; start = WD(L02,and))  [I2]
STORY: his touch is frost: it blooms on the child's hood.
THREAT SIGN: the long white fingertips an inch from the hood; frost spreading.
BEFORE NEXT BEAT: frost at 260 px radius by 5.45, held 0.35 s.
WHERE: rig insert (plate P-FOREST, props 0); Lukas hood fills y 1000-1900 (EP.lukas, head (600,1350), 760 px per head), hood edge y 1040 under the tips; king EKP.arm({ arm reach, hand "hand-frost", k 2.0 }) shoulder off frame (-200,500), tips at (560,1000).
LOOKS: no face in frame.
ACTING: tips hold 30-50 px over the wool (never touch), the hood bobs 6 u under them; frost E.frost(560,1045, R 0 -> 260, 1.2 s from 4.25, seed 3) + EKP.frost frost2 at the tips k 1.2 rising 4.4-5.0; lukas hoodFrost 0 -> 1 (wool to #9db0d8 under the ferns).
PROPS: the hood.
CAMERA: locked tracking, z 1.0.
LIGHT/LOOK: LF + moon on frost, th 0.5; E.rings(560,1060, 160, "#cfe6ff", 0.35) on the hood; lantern off frame; frost brightest.
SOUND: yo-frost 4.30 (0.8, 1.4 s; the 0.6 s sound's source); er-gallop-loop 0.4; er-m01 hold (horn pp).
REF: DESIGN-SETS FROST SPREAD; hand-frost.svg; design/erlking-style-1-king.jpg hands row.
NOT: frost on the king; contact; talons.
CHECK: frost grows every frame 4.25-5.45; gap 30-50 px every frame.

SHOT 4  5.81-8.28  (L03 "Father... who is that?"; start = LN(L03).at-0.25)
STORY: the boy sees him and asks; frost by his cheek.
THREAT SIGN: the white fingertips at the left edge (x 0-140, y 820-980); frost on the hood edge by the cheek.
BEFORE NEXT BEAT: the point held 0.5 s (from 7.70).
WHERE: rig P-FOREST; Lukas over the father's shoulder, head (560,1060), 380 px per head, yaw -30; father's shoulder + cloak bottom-right (EP.father first, head off frame right); king EKP.arm hand "hand-reach" tips (90,900) from off left.
LOOKS: Lukas past the lens to frame-left (the king) all shot, also on "Father".
ACTING: open 1.2, brow 0.6, head tremble +-1.5 deg (fever), breath puff 0.8 Hz; 7.30-7.70 R hand out of the cloak to "point" past the lens left (reach, ease-out), held.
PROPS: hood, hoodFrost 0.4 (FABLE 10.1: 5 u band on 20 u of the edge).
CAMERA: push z 1.00 -> 1.06 about (560,1060), L.ease.
LIGHT/LOOK: LF, th 0.45; lantern pool on the father's shoulder r 220, a 0.4; cold rim on Lukas from the left.
SOUND: wl-breath 6.00 (0.6); er-gallop-loop 0.45; er-m01 pp.
REF: combined-sheet-v3 cell 3; ep-sheets F1 face.
NOT: the father's face; the king's face (only his tips).
CHECK: point reads by 7.5; tips in frame every frame.

SHOT 5  8.28-10.78  (L04 "There's no one there, Lukas. Sleep."; start = LN(L04).at-0.25)  [I3]
STORY: the father looks straight through the king and covers the boy; the king's hand rests on the cover.
THREAT SIGN: the king's pale cheek + crown, right foreground 960 px, brightest; his hand on the cloak.
BEFORE NEXT BEAT: hand-rest on the mound top, still, from 10.18.
WHERE: rig P-FOREST over the king's shoulder = combined-sheet-v3 cell 2 layout (king head centre (800,1000), body off right/bottom; father head ~(380,1150); Lukas hood ~(470,1250)).
LOOKS: 8.28-8.68 father turns head 60 deg to the king (C5 yaw -60) because the boy asked, eyes focused 40 px past the king's cheek (through him) to 10.20, then back to the road (yaw -10) 10.20-10.60 on "Sleep"; king at the hood; Lukas up at the king until covered (9.60).
ACTING: 10.2 C from 8.28: hand-reach 8 u over the hood; 9.28-9.78 father's R hand grips the cloak edge 10 u under the hood point, pulls 25 u up and over (MISSING 3, 6); the king's hand lifts 6 u to let it pass; 9.88-10.18 hand-rest on the mound, cloth dented 1.5 u. Something big moves: 2.50 s allowed.
PROPS: cloak (teal, ochre lining); lantern pool bottom-left r 200.
CAMERA: locked tracking, z 1.0.
LIGHT/LOOK: LF, th 0.5; king glow: true; father warm from the lantern, the king takes none.
SOUND: mp-rustle 9.28 (0.7, 1.0 s); er-gallop-loop 0.45; er-m01 release (piano p -> pp).
REF: combined-sheet-v3 cell 2; ep-sheets C5; DESIGN-PEOPLE 10.2 C.
NOT: the father's eyes on the king's eyes; the two hands touching (6 u apart at the end); frost on the teal.
CHECK: strip 9.2-10.3: pull, lift, settle; father's pupils >= 40 px off the king's face.

SHOT 6  10.78-12.61  (L05 "Lukas had a fever."; start = LN(L04).end+0.18)
STORY: inside the cloak a sick child; the fog gets in.
THREAT SIGN: n/a (> 10 s posted); live sign: the fog through the slit.
BEFORE NEXT BEAT: fog 1/3 of the way to his face; eyes half shut.
WHERE: rig uc 6 (UNDER THE CLOAK, slit at screen-left x 80-220, y 600-1500); Lukas face (600,1050), 420 px per head, yaw 10, tilt 12 deg on the father's chest.
LOOKS: 11.00 a glance to the slit (cold air), then lids sink, no target.
ACTING: sweat 1, flush 1; open 0.8 -> 0.45 over 11.4-12.0; shiver +-2 deg at 6 Hz 11.6-12.1; breath every 1.1 s (warm, not white); 2 E.tongue from the slit (y 1000, 1180), length 0 -> 420 px over the shot, curling toward the face.
PROPS: cloak lining.
CAMERA: hold, z 1.00 -> 1.03 about (600,1050).
LIGHT/LOOK: UC6, th 0.35 (LK.STATE.UC6); lantern slit stripe E.rings a 0.3 on the slit's right edge.
SOUND: dr-breath 10.85 (0.6); er-gallop-loop muffled 0.35; er-m01 hold.
REF: DESIGN-SETS UC; ep-sheets faces (sweat, flush).
NOT: the king's figure; warm light on the fog.
CHECK: fog moves every frame; mean L 22-26 %.

SHOT 7  12.61-13.68  (L05 "His father rode hard"; start = WD(L05,his)-0.1)
STORY: the father rides for home; above the trees the crown keeps pace.
THREAT SIGN: n/a; live sign: the twig crown above the far treeline.
BEFORE NEXT BEAT: the crown visible against the sky 0.6 s.
WHERE: E.forest view wide (horizon 1180, wayside cross passing); horse side gallop, horse + riders 960 px (story); cam {540,883,1.10} puts the hooves at y 1705, father's eyes ~795; king K.king view side, head-profile, k 0.32, crown at (260,1150), body hidden by E.fogBank band y 1230-1400 a 0.9 drawn over him.
LOOKS: father ahead screen-right; Lukas covered.
ACTING: gallop; father leans 15 deg forward; lantern swings +-12 deg 2.5 Hz, pool strobing over trunks; the crown keeps x (LIFE drift only).
PROPS: lantern, wayside cross (missing shingle, moon through it).
CAMERA: side tracking 8.8; hold.
LIGHT/LOOK: LF, th 0.3.
SOUND: er-gallop-loop 0.9; er-lantern-creak 12.70 (0.6); storm-wind 12.61 (0.4); er-m01 build (horn 12.9).
REF: DESIGN-SETS SET 1 shot 7.
NOT: the king's face or body; a camera push.
CHECK: crown readable at 360x640 phone size.

SHOT 8  13.68-15.08  (L05 "to get him home."; start = WD(L05,to))
STORY: his set face: will he get him home alive?
THREAT SIGN: n/a; live sign: the fog train along the flank, closer.
BEFORE NEXT BEAT: "home" (14.12) on the father's face.
WHERE: rig P-FOREST; father head (600,1000), 360 px per head, yaw 50, chin on the covered boy (mound (560,1250)); fog train 4 E.tongue behind his shoulder x 0-300, y 900-1300, drifting right 80 px/s.
LOOKS: father ahead on the road (home).
ACTING: brow -0.3, jaw set; 14.00 snaps the reins (hands 6 u down, 0.15 s) + spurs (torso +6 deg); hat brim wobbles at the stride.
PROPS: reins from the L hand down off frame.
CAMERA: push z 1.00 -> 1.07 about (600,1000), L.ease.
LIGHT/LOOK: LF, th 0.3; lantern warm from below-right.
SOUND: grab 14.00 (0.6); er-gallop-loop 0.8; er-m01 build.
REF: combined-sheet-v3 cell 3; ep-sheets father faces.
NOT: a look back; the king's face.
CHECK: eyes y >= 780; fog moves every frame.

SHOT 9  15.08-16.52  (L06 "Come with me, little"; start = LN(L06).at-0.15)
STORY: the king glides down out of the fog to the boy's ear.
THREAT SIGN: n/a. BEFORE NEXT BEAT: lips 40 px from the boy's ear by 15.90.
WHERE: rig P-FOREST, riders = cell 3 layout, cloak gap at the face; K.king view side (neckAngle 45, shot-9 default), head-whisper, arm hang, k 1.1: face (300,800) -> (520,920) 15.08-15.90.
LOOKS: king at the boy's ear; Lukas peeks out of the gap 15.90 toward the voice (head yaw -20, eyes up-left); father ahead.
ACTING: glide L.ease, no bob, ribbons trail up-left; 15.90- holds at the ear, tilt 12 deg; gap opens (MISSING 3).
PROPS: cloak. CAMERA: tracking, hold z 1.0.
LIGHT/LOOK: LF, th 0.45.
SOUND: yo-breath 15.10 (0.5, whisper); er-gallop-loop 0.3; er-m02 from 15.08.
REF: cell 3; head-whisper.svg; FIX 5. NOT: a stride or bob on the king; his eyes above y 780 after 15.4.
CHECK: neck tube = face colour (FIX 5); glide smooth at 12 fps.

SHOT 9b  16.52-17.93  (L06 "little one,"; start = WD(L06,little)-0.1)
STORY: the sweet whisper, lips at his ear; the boy listens.
THREAT SIGN: n/a. BEFORE NEXT BEAT: Lukas's eyes on the king, lids heavy.
WHERE: rig closer; Lukas face (640,1150), 360 px per head; king head-whisper k 1.8, face (360,950), lips 40 px from Lukas's L ear (~(470,1110)).
LOOKS: Lukas's eyes slide left to the king 16.80 without turning (the voice is sweet); king at his eyes.
ACTING: king one slow nod 4 deg on "one" 16.88 + LIFE; Lukas open 0.7, one swallow 17.3; breath steam.
PROPS: cloak edge round the face. CAMERA: push z 1.00 -> 1.04 about (500,1050).
LIGHT/LOOK: LF, th 0.5. SOUND: er-m02; er-gallop-loop 0.25.
REF: design/erlking-style-2-faces.jpg. NOT: teeth; contact. CHECK: ink 3-8 px at k 1.8.

SHOT 10  17.93-19.92  (L06 "I know such games,"; start = WD(L06,i)-0.15)
STORY: in the fog a ring of gold lights spins like a toy carousel.
THREAT SIGN: n/a. BEFORE NEXT BEAT: carousel at full spin, Lukas's eyes on it.
WHERE: E.forest view roadside, st.gold 1: goldCarousel centre (540,1150), 360x110; horse shoulder + cloak passing x 760-1080, y 900-1900; Lukas face in the gap (860,1000), 220 px per head.
LOOKS: Lukas at the lights 17.93 on (they are pretty); eyes follow the ring (look +-0.3 at 0.5 Hz).
ACTING: spin 0 -> 0.5 rev/s in 0.4 s; fog pocket breathes +-6 %.
PROPS: carousel. CAMERA: track 3/4 fwd 8.8; z 1.00 -> 1.04 toward (540,1150).
LIGHT/LOOK: LF + gold, th 0.35 (sweet, warm, wrong).
SOUND: fog-air (0.4); er-gallop-loop 0.3; er-m02.
REF: DESIGN-SETS GOLD CAROUSEL. NOT: twinkle; the king's figure. CHECK: ring turns every frame.

SHOT 10b  19.92-21.39  (L06 "golden clothes,"; start = WD(L06,golden)-0.3)
STORY: gold threads wind round the boy's RIGHT wrist like a sleeve.
THREAT SIGN: n/a. BEFORE NEXT BEAT: 4 turns closed round the wrist by 21.2.
WHERE: rig close; EP.giftHand(500,1250, k 32.2, { cloak: 1 }) palm up out of the cloak gap (the R wrist), no face (10 showed his eyes); goldCarousel(.., { wrist: giftHand wrist px, prog 0 -> 1 over 19.92-21.20 }).
LOOKS: no face in frame (scale: the hand is 700 px).
ACTING: threads drift in from upper-left and wind 4 turns; 4 glints travel along them; fingers still (MISSING 4).
PROPS: threads, cloak. CAMERA: hold, z 1.0 -> 1.03 about (500,1250).
LIGHT/LOOK: LF + gold, th 0.4; FIX 4 cloak tones.
SOUND: er-m02; er-gallop-loop 0.3.
REF: ep-sheets gift; DESIGN-SETS GOLD CAROUSEL. NOT: threads touching the father. CHECK: the spiral reads (it is the 58.6 s frost path).

SHOT 11  21.39-23.63  (L06 "flowers by the water."; start = WD(L06,flowers)-0.15)
STORY: white fog flowers open along the road; one lifts and floats up toward the boy (PLANT -> 31).
THREAT SIGN: n/a. BEFORE NEXT BEAT: the floating flower at frame top-right, 0.4 s.
WHERE: E.forest view verge, st.flowers 1: E.roadsideFlowers(1560, 3, chestX, tt), 5 open in frame 0.4-0.8 s apart; horse chest + legs x 600-1080, y 600-1500 passing; ED.flower k 12 ({ floating 1, open 1, t: tt }) lifts off its twig at (420,1500) 22.40 -> (620,900) 23.60 (curve, L.ease), shedding 3 mist motes.
LOOKS: no face in frame.
ACTING: flowers open as the chest passes; the lift at 22.40.
PROPS: alder twigs in the verge. CAMERA: track 8.8, low; push z 1.00 -> 1.06, cam.x 540 -> 600 following the flower.
LIGHT/LOOK: LF + FLOWER, th 0.45; flower halo E.flowerHalo; flower brightest.
SOUND: er-gallop-loop 0.3; er-m02 (F5 at 22.40).
REF: DESIGN-PEOPLE 7 flower states; DESIGN-SETS ROADSIDE FLOWERS. NOT: a toy twinkle; wilting. CHECK: flower >= 220 px with halo.

SHOT 12  23.63-25.19  (L07 "They're so pretty..."; start = LN(L07).at-0.3)
STORY: the boy's small right hand slides out toward the floating flower.
THREAT SIGN: n/a. BEFORE NEXT BEAT: open fingers 60 px from the flower at 25.0.
WHERE: rig P-FOREST close; Lukas face (720,1000), 300 px per head, in the gap; ED.flower k 10 floating at (380,1050); R hand reach from the cloak gap (600,1300).
LOOKS: Lukas at the flower, dreamy (open 0.75).
ACTING: 23.80-24.60 R hand reach toward (440,1080), pose hold -> open at 24.00 behind the cloak edge; mouth from the take.
PROPS: cloak, flower. CAMERA: push z 1.00 -> 1.06 about (500,1150).
LIGHT/LOOK: LF + flower, th 0.5; cold rim on the face from the flower side; flower brightest.
SOUND: mp-rustle 23.80 (0.5); er-gallop-loop 0.3; er-m02 held note.
REF: ep-sheets Lukas reach. NOT: the father's hand yet. CHECK: handcheck clean on the reach.

SHOT 13  25.19-26.70  (L08 "Hands inside, son."; start = LN(L08).at-0.25)  [I4]
STORY: the flower settles into the palm and the fingers close on it as the father's big hand grabs the WRIST and pulls the arm under the cloak, eyes on the road.
THREAT SIGN: n/a. BEFORE NEXT BEAT: the glow under the cloak edge 0.3 s (from 26.40).
WHERE: rig high angle (-55): cloak folds fill the frame; EP.giftHand(520,1200, k 32.2, { cloak: 1 }) + FIX 4; ED.flower k 12 settles in the palm; father = EP.drawFigure(father) at 872 px per head (32.3 px/u, the gift hand's scale), at (1350,2350) off frame, R hand `grip` px target = the boy's wrist.
LOOKS: no face; the grab comes without a look (lands on the wrist, not the flower).
ACTING: 25.19-25.45 flower descends 60 px, halo pulses once; 25.45 fingers close (MISSING 4) and the father's hand closes round the wrist in 4 frames; 25.60-26.30 pulls the wrist 380 px down-right under the cloak edge (ease-in); 26.30- glow through the cloth (LK.lightBlobs).
PROPS: flower, cloak. CAMERA: locked, z 1.0.
LIGHT/LOOK: FLOWER, th 0.55: nothing else over 75 %; moon patch on the hands capped #b9cdf0.
SOUND: grab 25.45 (0.9); mp-rustle 25.60 (0.7); er-gallop-loop 0.7 from 25.45; er-m03 cello tug 25.44.
REF: combined-sheet-v3 cell 8 (+FIX 4); FABLE-SOL-FIT F. NOT: the father looking; the flower dropped. CHECK: armcheck on the big arm; flower brightest.

SHOT 14  26.70-28.16  (L08 "It's only the wind."; start = WD(L08,it's)-0.15)
STORY: the father smiles down; behind him the king straightens and drifts back, smiling: he has what he wanted.
THREAT SIGN: n/a. BEFORE NEXT BEAT: the king half in the fog, still smiling, 0.3 s.
WHERE: rig P-FOREST; father head (640,1050), 300 px per head, 3/4 looking down-left at the mound (580,1350); K.king view 34 head-lure k 0.9, face (260,880) -> (200,820).
LOOKS: father down at the boy (reassuring) 26.70; king at the boy while drifting back.
ACTING: father smile 0.4 on "only the wind"; king headRot 20 -> 0, y -60, x -60 over 26.90-28.10 (L.ease), fog tongues rise over him; gust 27.00: 12 E.leaf right -> left across the frame by 27.80, father wind 1.
PROPS: hat, cloak. CAMERA: hold, z 1.0.
LIGHT/LOOK: LF, th 0.35; father warm, king cold.
SOUND: storm-wind 26.95 (0.7, 2.0 s gust); er-gallop-loop 0.6; er-m03 thin piano.
REF: cell 3; head-lure.svg. NOT: alpha fade on the king (fog covers him). CHECK: the king moves every frame.

SHOT 15  28.16-29.46  (silent; start = LN(L08).end+0.35)
STORY: under the cloak the small fist glows white and frost creeps over the knuckles: he took it.
THREAT SIGN: n/a. BEFORE NEXT BEAT: frost line 120 px long, glow pulsing.
WHERE: rig uc 15; EP.drawFigure(lukas) at 1400 px per head so the R fist (fx { fist, glow }) is 420+ px wide at (540,1050), knuckles up.
LOOKS: no face.
ACTING: E.fistGlow(540,1050, k, pulse 1 -> 0.85); 28.30 squeeze 1 u; 28.40 E.frost over the knuckles R 0 -> 120, 0.9 s.
PROPS: lining. CAMERA: locked, z 1.00 -> 1.02.
LIGHT/LOOK: UC15, th 0.9: glow only.
SOUND: er-gallop-loop muffled 0.35; yo-frost 28.45 (0.35, 0.5 s, one tick); er-m03 celesta F5 28.16.
REF: ep-sheets fist frost steps. NOT: the father; warm light. CHECK: glow + frost brightest; nb <= 30 %.

SHOT 16  29.46-30.94  (silent 0.85 + L09 "Father..."; start = LN(L08).end+1.65)
STORY: they break out onto a moonlit stretch; the horse eases; the fog waits at the treeline.
THREAT SIGN: n/a; live sign: the fog lying at the treeline, frame left.
BEFORE NEXT BEAT: canter settled, fog at the treeline visible 0.5 s.
WHERE: E.meadow view track (treeline exit set x 0-260, fog 180 px high there, horizon 1050, ground 1520); cam {540,870,1.2}: horse 3qf + riders carry C = 960 px, hooves y 1740, father's eyes ~800.
LOOKS: father ahead down the road; Lukas back at the treeline 30.20, up at his father 30.70 ("Father").
ACTING: treeline edge passes left; gallop -> canter 29.60-30.40 (MISSING 5), speed 8.8 -> 5.0; steam from the nostrils every 0.6 s; father sits up 10 deg; wind 1 -> 0.3.
PROPS: lantern pool halved r 140. CAMERA: track 3/4 fwd at the horse, hold.
LIGHT/LOOK: MM, th 0.2.
SOUND: er-gallop-loop -> canter take xfade 29.60-30.40; kr-breath-wet 29.90 (0.4); owl-hoot 30.30 (0.25); fog-air out 29.46-29.90; er-m04 resolves.
REF: DESIGN-SETS SET 3 shot 16. NOT: the king; a hard gait pop. CHECK: contactcheck hooves planted in canter.

SHOT 17  30.94-33.28  (L09 "Mother says they can't cross running water."; start = WD(L09,mother)-0.15)
STORY: Lukas has a plan; his fist stays hidden from the father by a cloak fold.
THREAT SIGN: n/a; live sign: a faint glow leak at the fold (fistGlow pulse 0.3).
BEFORE NEXT BEAT: father looking down, listening, 0.3 s.
WHERE: rig P-MEADOW, ep-sheets E17 two-shot: father head (690,880), 330 px per head; Lukas head (480,1180) via rideAt carry C; R fist on the chest under the fold.
LOOKS: Lukas up at the father (eager) all shot; father down at Lukas 31.30 (nod 14 deg), road 32.60, down again 33.00.
ACTING: E17: L hand tugs the cloak edge 4 u down in 0.12 s at 31.14 and 31.54, back in 0.2; head back 25 deg, open 1.1; whisper mouth from the take.
PROPS: cloak fold. CAMERA: push z 1.00 -> 1.06 about (590,1040), L.ease.
LIGHT/LOOK: MM, th 0.2; moon rims left, lantern on the father's chin.
SOUND: canter 0.5; fog-air 0.15; er-m04 two warm notes 31.09.
REF: ep-sheets E17. NOT: the father seeing the glow. CHECK: handcheck grip on the edge.

SHOT 18  33.28-34.74  (L10 "Then we'll cross the river."; start = LN(L10).at-0.2)
STORY: across the valley the river shines, beyond it one lit window: the river is on the road home.
THREAT SIGN: n/a. BEFORE NEXT BEAT: the window dot centred and readable 0.4 s.
WHERE: E.meadow view shoulder, st.window 1: father seen from behind-right (EP.father yaw 160) at 1100 px per head, shoulder + R forearm pointing fill x 640-1080; river band y 1180-1240; E.farWindow(430,1150).
LOOKS: father at the river; Lukas (hood at bottom-right edge) along the arm 33.60.
ACTING: 33.30-33.60 R forearm rises to point ahead-down (reach point, the boy still leans on the upper arm), held; canter bob in the shoulder; breath 34.20 rising.
PROPS: none. CAMERA: push z 1.00 -> 1.10 about (430,1150), L.ease.
LIGHT/LOOK: MM + window, th 0.15; the window the only warm thing beyond the river.
SOUND: canter 0.45; er-river far take 33.40 (0.25); er-m04 calm.
REF: DESIGN-SETS SET 3 shot 18. NOT: a second light; the king. CHECK: window dot >= 10x14 px after the push.

SHOT 19  34.74-36.28  (L10 "Hold on."; start = WD(L10,hold)-0.2; end = LN(L11).at-0.1)  [I5]
STORY: the father folds the boy's left hand round the horn and closes his big hand over it, smiling down; the boy's breath smokes too white.
THREAT SIGN: n/a; live sign: the too-white breath.
BEFORE NEXT BEAT: both smiling, hands closed on the horn, 0.5 s.
WHERE: rig P-MEADOW hornZoom 1, high angle (-35): horn cap (540,1250) 260 px; Lukas face (600,860), 320 px per head; father's lower face top-right (880,820), 380 px per head, cut by the edge; hands + face = 1280 px.
LOOKS: father down at the boy's face 35.40; Lukas up at him 35.50.
ACTING: 10.2 E19 from 34.74 (MISSING 6: fallback = end pose from 34.74): 0-0.35 the father's L hand (reins on the thumb) presses the boy's L palm on the cap, 0.35-0.70 closes over it (thumb + red cuff visible), 0.70 squeeze 1 u, 0.80 smiles 0.6 / 0.4; boy's breath #f4fbff at 35.59 and 35.94 sinking, father's 35.14, 35.34 rising.
PROPS: saddle horn (brass cap, worn top), reins. CAMERA: locked high, z 1.00 -> 1.03.
LIGHT/LOOK: MM + MOON PATCH (E.moonPatch over the hands, rings #cfe6ff -> #9fb8f0), th 0.15; all else <= 70 %; moon on the hands brightest.
SOUND: canter 0.4; grab 34.90 (0.4, soft creak); er-m04 warm (cello + clarinet pp).
REF: ep-sheets E19; DESIGN-PEOPLE 10.2 E. NOT: the fist's glow (inboard); warm light on the breath. CHECK: handcheck both hands on the cap; moon patch brightest.
```
PART 2 starts at shot 20 = LN(L11).at-0.1 = 36.28 (er-m05 from there). Part 1 ends here; nothing left open in it.
