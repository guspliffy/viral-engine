# SHOT-SPEC: the Gardner heist board (SomeOnesCrime, svg2d old cartoon), v1, 3 Dec 2026

Filled from `docs/templates/SHOT-SPEC.md`. Director: the Opus shot-spec writer. Builder: Sonnet, who types this; if anything is
missing or two lines disagree, **stop and ask**. Sources, in order of authority: `STORY.md` v2 (locked), `lines.json`
(play order), the real wavs in `out/heist/vo/`, `SOL-MUSIC.md`, `DESIGN-PEOPLE.md` section 8, `DESIGN-SETS.md` SHOTS,
`FABLE-CHECK.md`, then the libs. Every number below was measured with the libs as they are on `crime-heist` (sets v2,
people v3). Times are **board seconds at voice speed (1x)**. The posted file is 1.05x (`tools/svg2d/speed.mjs` default), so
122.34 s on the board is **116.5 s posted**.

## 0. Files and what the builder may touch

| file | owner | what |
|---|---|---|
| `storyboards/series/crime/heist/heist.mjs` | board builder (new) | the board: `W H FPS DUR HEAD LINE ORDER TIMELINE OPENING parts(t) draw(t) probe(t)`; pattern `villisca/villisca.mjs` |
| `storyboards/series/crime/heist/gh-render.mjs` | board builder (new) | copy of `villisca/vl-render.mjs` (keeps `--stills shots|t1,..`, `--from/--to`, `--nocap`), board path changed |
| `storyboards/series/crime/heist/gh-mix.mjs` | board builder (new) | copy of `villisca/vl-mix.mjs` with the `M()`/`one()` tables of sections 3-4 and the `PENDING` switch |
| `storyboards/series/crime/heist/gh-make.sh` | board builder (new) | copy of `villisca/vl-make.sh`: `D=out/heist-draft`, the board, `gh-render`, `gh-mix`; 1.05x last |
| `tools/svg2d/lib/crime-heist-sets.mjs`, `crime-heist-people.mjs` | lib owner only | the board **never** edits them; it reads `HAVE` (section 6) |
| `lines.json`, `out/heist/vo/*`, `engine/soundgen/recipes-heist.json`, `assets/music/ai/gh-*`, `assets/sfx/ai/gh-*` | not the builder | read only |
| `gh-combined-sheet.mjs`, `gh-people-sheet.mjs`, `gh-sets-sheet.mjs`, every `*.md` here | not the builder | read only (copy code out of the combined sheet, never import it) |

Output dirs: renders `out/heist-draft/`, stills `out/heist-stills/`, strips `out/heist-strips/`. Nothing is committed by
the builder until the director says so.

## 1. Voice timeline (put this in heist.mjs exactly)

- `ORDER = SPEC.lines.map(l => l[0])` = **lines.json order, not sorted**: L01..L18, L20..L27, L29, L30, L31, L32, L34,
  **L28**, L35, L36, L37 (no L19, no L33). L28 plays after L34.
- `ln.len = max(last 1/30 s hop with rms > 0.004, last word end)` (as `tk.mjs`). **No silence trim** on any line: the
  pauses inside L11, L14, L18, L20, L22, L26, L32, L35, L37 are acting.
- `GAP[id]` = the silence **before** line `id`: `ln.at = prev.end + GAP[id]` (note: villisca keys GAP on the previous
  line; here it is keyed on the line itself).

```js
const GAP = { L02: .50, L03: .55, L04: .35, L05: .53, L06: .40, L07: .25, L08: .20, L09: .45, L10: .75, L11: .55, L12: .35,
  L13: .45, L14: .50, L15: .60, L16: .60, L17: .35, L18: .30, L20: 2.00, L21: .50, L22: .40, L23: .35, L24: .50, L25: .55,
  L26: .40, L27: .35, L29: 4.35, L30: .35, L31: .30, L32: .80, L34: .45, L28: .60, L35: .40, L36: .45, L37: .38 };
const A = (id) => LINE[id].at, E = (id) => LINE[id].end;
const W = (id, word, k = 0) => LINE[id].at + LINE[id].words.filter(q => nw(q[0]) === word)[k][1];  // nw = lowercase, keep [a-z0-9']; throw if missing
```

Result (must match to 0.01 s; the builder prints it and compares):

| line | at | end | line | at | end | line | at | end |
|---|---|---|---|---|---|---|---|---|
| L01 | 0.00 | 1.83 | L13 | 28.64 | 29.90 | L25 | 69.16 | 72.00 |
| L02 | 2.33 | 2.83 | L14 | 30.40 | 32.57 | L26 | 72.40 | 76.90 |
| L03 | 3.38 | 8.88 | L15 | 33.17 | 35.64 | L27 | 77.25 | 81.35 |
| L04 | 9.23 | 11.87 | L16 | 36.24 | 39.19 | L29 | 85.70 | 86.57 |
| L05 | 12.40 | 13.37 | L17 | 39.54 | 43.21 | L30 | 86.92 | 91.18 |
| L06 | 13.77 | 16.17 | L18 | 43.51 | 47.01 | L31 | 91.48 | 93.65 |
| L07 | 16.42 | 18.25 | L20 | 49.01 | 55.48 | L32 | 94.45 | 99.65 |
| L08 | 18.45 | 19.72 | L21 | 55.98 | 59.28 | L34 | 100.10 | 104.08 |
| L09 | 20.17 | 22.07 | L22 | 59.68 | 64.13 | L28 | 104.68 | 106.45 |
| L10 | 22.82 | 23.65 | L23 | 64.48 | 65.68 | L35 | 106.85 | 114.08 |
| L11 | 24.20 | 25.60 | L24 | 66.18 | 68.61 | L36 | 114.53 | 118.13 |
| L12 | 25.95 | 28.19 |  |  |  | L37 | 118.51 | 121.61 |

Word times used below (board s): half 5.84, Boston 8.03, familiar 12.79, step 17.58, here 18.02, from 19.24,
robbery 23.18, live 29.52, reward(L14) 32.26, glass 36.24, breaking 37.14, cut 41.72, knife 42.81, crash 44.88, are 45.86,
next 46.64, strange 49.76, giant 51.48, Rembrandt 51.74, tiny 53.60, stamp 55.18, time 56.54, nobody 58.50, unscrewed 60.69,
flag 61.40, eagle 63.37, strangest 64.99, Manet 67.26, never 71.03, footsteps 72.76, guard's 75.04, round 76.50,
opened 78.57, moment 80.94, comfortable 86.13, tapes 87.49, frame 89.32, desk 90.79, two 91.71, away 93.29, morning 94.66,
pipe 97.18, empty 98.94, FBI 100.53, both 102.73, dead 103.86, nothing 105.57, found 108.41, reward(L35) 109.82,
ten 111.84, million 112.03, them 113.79, Isabella 114.71, moved 117.66, empty(L37) 119.05, waiting 121.17.

**End:** the sensor blinks once at `E("L37") + 0.25` = 121.86; black from 122.04; `DUR = 122.34`.

## 2. Shot table (66 framings, 37 story shots) and board helpers

`SHOTS` in heist.mjs, each `{ id, at: <expr>, set, fn }`; `end` = next `at`. `u` = camera progress, `t` = s into the shot.

| id | at (board s) | expr | d | id | at | expr | d |
|---|---|---|---|---|---|---|---|
| 1 | 0.00 | 0 | 2.30 | 22a | 55.63 | A(L21)-.35 | 1.90 |
| 2 | 2.30 | 2.30 | 1.03 | 22b | 57.53 | W(L21,how)-.10 | 2.12 |
| 3a | 3.33 | A(L03)-.05 | 1.40 | 23a | 59.65 | A(L22)-.03 | 2.15 |
| 3b | 4.73 | 3a+1.40 | 2.12 | 23b | 61.80 | W(L22,and)+.10 | 2.50 |
| 3c | 6.85 | W(L03,disappeared)-.10 | 2.28 | 24a | 64.30 | A(L23)-.18 | 1.60 |
| 4a | 9.13 | A(L04)-.10 | 1.45 | 24b | 65.90 | 24a+1.60 | 1.59 |
| 4b | 10.58 | 4a+1.45 | 1.37 | 25 | 67.49 | W(L24,vanished)-.03 | 1.67 |
| 5 | 11.95 | A(L05)-.45 | 1.65 | 26a | 69.16 | A(L25) | 1.60 |
| 6 | 13.60 | A(L06)-.17 | 2.50 | 26b | 70.76 | 26a+1.60 | 1.49 |
| 7 | 16.10 | 6+2.50 | 2.50 | 27a | 72.25 | A(L26)-.15 | 2.35 |
| 8 | 18.60 | W(L08,stepped)+.03 | 1.50 | 27b | 74.60 | W(L26,were)+.29 | 2.45 |
| 9 | 20.10 | A(L09)-.07 | 2.25 | 28a | 77.05 | A(L27)-.20 | 2.31 |
| 10 | 22.35 | A(L10)-.47 | 1.80 | 28b | 79.36 | W(L27,door)-.20 | 2.39 |
| 11 | 24.15 | A(L11)-.05 | 1.80 | 29 | 81.75 | E(L27)+.40 | 2.20 |
| 12 | 25.95 | A(L12) | 2.41 | 30a | 83.95 | 29+2.20 | 1.20 |
| 13 | 28.36 | A(L13)-.28 | 1.94 | 30b | 85.15 | A(L29)-.55 | 1.75 |
| 14 | 30.30 | A(L14)-.10 | 2.50 | 31a | 86.90 | A(L30)-.02 | 1.24 |
| 15a | 32.80 | A(L15)-.37 | 1.50 | 31b | 88.14 | W(L30,left)-.20 | 0.86 |
| 15b | 34.30 | 15a+1.50 | 1.65 | 31c | 89.00 | W(L30,empty)-.06 | 2.45 |
| 16a | 35.95 | A(L16)-.29 | 2.48 | 32a | 91.45 | A(L31)-.03 | 1.41 |
| 16b | 38.43 | W(L16,right)-.15 | 1.11 | 32b | 92.86 | W(L31,they)-.07 | 1.54 |
| 17a | 39.54 | A(L17) | 1.91 | 33a | 94.40 | A(L32)-.05 | 2.04 |
| 17b | 41.45 | W(L17,they,1)-.06 | 1.81 | 33c | 96.44 | W(L32,taped)-.15 | 1.53 |
| 18a | 43.26 | A(L18)-.25 | 0.95 | 33b | 97.97 | W(L32,walls)-.25 | 1.93 |
| 18b | 44.21 | 18a+.95 | 0.60 | 35 | 99.90 | E(L32)+.25 | 4.65 |
| 18c | 44.81 | 18a+1.55 | 0.90 | 35b | 104.55 | A(L28)-.13 | 2.35 |
| 18d | 45.71 | 18a+2.45 | 0.65 | 36a | 106.90 | A(L35)+.05 | 2.28 |
| 18e | 46.36 | 18a+3.10 | 1.05 | 36b | 109.18 | W(L35,remember)-.10 | 1.99 |
| 20 | 47.41 | E(L18)+.40 | 1.60 | 36c | 111.17 | W(L35,today)-.10 | 1.48 |
| 21a | 49.01 | A(L20) | 1.93 | 36d | 112.65 | W(L35,for)-.10 | 1.80 |
| 21b | 50.94 | W(L20,they,1)-.05 | 2.20 | 37a | 114.45 | A(L36)-.08 | 1.53 |
| 21c | 53.14 | W(L20,took)-.15 | 2.49 | 37b | 115.98 | W(L36,nothing)-.10 | 2.35 |
|  |  |  |  | 38a | 118.33 | A(L37)-.18 | 2.15 |
|  |  |  |  | 38b | 120.48 | W(L37,there)+.25 | 1.86 (to DUR) |

Every framing is at most 2.50 s at 1x except **35 (4.65 s = 4.43 s posted)**: STORY says "one push, no cut"; it is the
only exception and is listed in Departures. `OPENING` (villisca rule): until 10.5 s no shot over 2.6 s. It passes.

### Board helpers (copy, do not invent)

- From `gh-combined-sheet.mjs`, copied **verbatim** (rename `n` to `ns` per `docs/rules/playbook.md`): `at`, `clip`, `HM`, `stand`
  (l.30-42), `LOBBY`, `BASE` (l.50), `hand1`, `feed1` (l.53-59). One change to `stand`: **when `o.headY` is given, skip the
  feet depth test** (only the head depth must be >= 0.3). Shots 10, 14, 16a, 30b, 33c need it.
- Camera move, used for every `over.cam` below: `const mv = (A, B, u) => ({ C: lerp3(A.C, B.C, u), T: lerp3(A.T, B.T, u), f3: lerp(A.f3, B.f3, u) })`.
  `u` is always `P.ease(t / d)` unless the block says otherwise. Fixed framings pass the same A and B.
- Occluder: `occl(K, boxes, svg, id)`. For each box `[a, b]` (world min and max corners), project its 8 corners (skip
  depth < 0.05), take the 2D convex hull (monotone chain), and draw all hulls **black in a `<mask>`** over a white
  1080x1920 rect; return `<mask id=..>..</mask><g mask="url(#id)">svg</g>`. A mask, not even-odd: hulls overlap. `id` is
  `occ-<shot>-<n>` (deterministic). Lobby console boxes:
  `CONSOLE = [[[-1.3,0,3.55],[1.3,1.08,3.85]], [[-1.3,0,3.85],[1.3,0.76,4.45]], [[-0.70,0.76,3.76],[-0.28,1.13,4.20]]]`
  (ledge, work surface, monitor). Use it only where a block says "occluded by CONSOLE".
- Gloved forearm from a frame edge: `gloveArm(o)`. Until `HAVE.gloveArm`: `P.arm({ edge: o.edge, at: o.at }, { x: o.wrist[0], y: o.wrist[1] },
  { pose: o.pose, handCol: "#17161d", sleeve: "#232a46", frame: 1, scale: o.handPx / 200 })` (this logs through `logArm`, so armcheck sees it).
- People grade per set: lobby `LOBBY`; basement `BASE`; Dutch Room / gallery `{ mode: "gallery" }`; courtyard
  `{ mode: "court" }`; Blue Room memory `{ mode: "memory" }`; street `{ mode: "street" }`; 33a/33c `{ mode: "morning", pool: [2.3, 1.4, 2.0, 2.5] }`.
- Draw order inside a shot: set, then people **far to near** (sort by depth), then gloves/arms, then veils, then the caption.
- Time: `P.setTime(board t)` once per frame before the set, then `P.setClock(board t)` before the people (as `cellOf`).
- Captions: copy villisca's `captions(t, y)` (`captions.mjs` align/phrases/captionSvg, phrases of at most 4 words),
  **y = 330 in every shot**. No other text, digits or logos anywhere (B12).
- Walks: `walk` phase = distance walked / 1.40 m (one cycle = two steps) so feet do not slide.

## 3. Music (SOL-MUSIC cues P01-P15, files `assets/music/ai/gh-pNN/gh-pNN-0k.ogg`)

`M(id, t0, t1, gain, fadeIn, fadeOut)` places the take at board `t0` and cuts it at `t1`. Gain 0.50 under voice (the mix
ducks as vl-mix does). Take 01 of each id unless Sol picks otherwise. Sol timed the takes to a 99.0 s posted cut; ours is
116.5 s posted, so every take whose span is longer runs out early (column "short"): **the take ends with its own taper, the
room bed underneath carries the rest** (gh-boiler in the basement, gh-rain in 35, nothing elsewhere). The re-takes Sol
should make (posted length = span / 1.05) are in NOTES.md.

| cue | t0 | t1 | take s | span s | short | sync points on the board (s) |
|---|---|---|---|---|---|---|
| P01 | 0.00 | 9.13 | 6.6 | 9.13 | 2.5 | buzzer hole 0.40; low D on the door 2.30; trumpet at the lock 4.33 |
| P02 | 9.13 | 13.60 | 4.3 | 4.47 | 0.2 | harmonic 9.13; pizz ticks under "You look familiar" 12.40 |
| P03 | 13.60 | 22.35 | 8.1 | 8.75 | 0.7 | ticks stop 13.60; warm piano as the hand leaves ~18.0; tbn + timp shove 18.60; choke on the cuff 19.55; cello rises 20.10 |
| P04 | 22.35 | 28.36 | 6.0 | 6.01 | 0 | dead before "robbery" 22.82; tape rips bare 24.15; arco 25.95 |
| P05 | 28.36 | 32.80 | 4.5 | 4.44 | 0 | wallet tap 28.56; cello 30.30; room on "reward" 32.26 |
| P06 | 32.80 | 39.54 | 4.9 | 6.74 | 1.8 | waltz q=60 hard-cut by the smash 35.95; viola tremolo after |
| P07 | 39.54 | 47.41 | 7.0 | 7.87 | 0.9 | col legno with the blade 41.45; surge + timp 43.26; accents 44.21, 45.71 |
| P08 | 47.41 | 55.63 | 6.0 | 8.22 | 2.2 | brushes 47.41; cut on "strange" 49.76; silence through the etching (53.14-55.63 is meant to be bare) |
| P09 | 55.63 | 64.30 | 7.2 | 8.67 | 1.5 | trumpet on the watch ~56.4; plucked cello 59.65; col legno on the eagle 63.37 |
| P10 | 64.30 | 72.25 | 7.4 | 7.95 | 0.6 | detuned waltz; dead cut 67.49; the printer alone from 69.16; cello after the blips |
| P11 | 72.25 | 81.75 | 6.6 | 9.50 | 2.9 | flashback; viola tremolo from 77.05 |
| P12 | 81.75 | 86.90 | 4.6 | 5.15 | 0.6 | cello cut at 83.95; trumpet after "comfortable?" 86.6 |
| P13 | 86.90 | 99.90 | 10.4 | 13.00 | 2.6 | tick out 91.45; piano on the taillights 92.86; violin tremolo 94.40; A5 harmonic on "empty" 98.94 |
| P14 | 99.90 | 106.90 | 5.4 | 7.00 | 1.6 | rain room after "dead" 103.86; F-major piano 104.55 |
| P15 | 106.90 | 122.34 | 10.0 | 15.44 | 5.4 | hole 111.84-112.50; portrait waltz 114.45; A5 118.33; full gap after "waiting"; black on the beep 121.86 |

## 4. Sound effects

`one(id, t, gain, len, k)`; ids from `recipes-heist.json` (`assets/sfx/ai/gh-*`). **PENDING** = a library sound in
`assets/sfx/ai/` that Jonny has not approved for this film: `const PENDING = true` mixes them; `false` leaves them out.

| t | id | gain | note | t | id | gain | note |
|---|---|---|---|---|---|---|---|
| 0.40 | gh-buzzer | .9 | press, held to 1.10 | 44.25 | gh-clank | .7 | 18b cuff on the pipe |
| 2.30 | ax-creak | .6 | PENDING, door | 44.85 | gh-canvas | .8 | 18c pull |
| 2.55, 2.95 | gh-wetstep | .6 | COP_S, COP_T | 45.75 | gh-clank | .8 | 18d chain snaps |
| 4.33 | cl-lock | .8 | PENDING, the lock | 55.80, 56.45, 57.10 | gh-marble | .5 | loggia steps |
| 18.25, 18.55 | gh-marble | .6 | guard steps | 60.20, 60.90, 61.50 | gh-screw | .7 | three screws |
| 18.65 | bus-thud | .7 | PENDING, the wall | 63.37 | gh-clank | .5 | eagle snap (k 2) |
| 19.55 | gh-cuffs | .9 | cuff closes | 69.16-72.25 | gh-printer | .7 | len 3.09 |
| 20.30, 20.90, 21.50 | gh-marble | .5 | GUARD2 | 72.45-74.55 | gh-marble | .45 | every 0.70 s |
| 22.20 | gh-cuffs | .8 | GUARD2 | 77.30 | ax-door | .6 | PENDING, + dr-wind .4 to 79.3 |
| 24.35, 24.85, 25.35 | gh-tape | .9 | three bands | 81.30 | ax-door | .5 | PENDING, shut |
| 26.05 on, every .90 | drip | .3 | PENDING, to 28.36 | 81.75-82.55 | hk-steps-above | .5 | PENDING, stop 82.55 |
| 25.95-28.36, 29-30.30, 81.75-86.90, 94.40-97.97 | gh-boiler | .35 | bed | 84.45, 84.85 | gh-marble | .6 | boots on the stairs |
| 28.56 | gh-wallet | .8 | flip | 87.05 | gh-vhs | .8 | eject |
| 30.50 | dr-breath | .4 | PENDING | 88.45 | gh-paper | .8 | tear |
| 35.95 | glass-smash | 1.0 | PENDING | 92.70 | gh-cardrive | .8 | |
| 41.55 | gh-knife | .8 | 17b | 94.40 | ax-bell | .5 | PENDING (morning) |
| 43.36 | gh-canvas | .8 | 18a | 94.55, 94.93, 95.31 | gh-marble | .6 | MORNING's steps |
| 99.90-104.55 | gh-rain | .5 | fade .3/.5 | 121.86 | gh-beep | .8 | the blink |

## 5. Shots

Layout of every block: the template's fields. Positions are world metres `[x, z]` on the floor (y = 0) unless 3 numbers
are given; screen points are 1080x1920 px. "head N px" = chin to crown, as `stand` logs it. Captions at y 330 always
(not repeated). Every CHECK is read on the 12 fps strip of that shot (`tools/svg2d/strips.mjs`).

```
SHOT 1  0.00-2.30 s  (L01 "Never open the door to police at night.")
STORY: a night guard's thumb hovers over the door buzzer while two police caps wait on his monitor.
BEFORE NEXT BEAT: the thumb lifted off the button, the cuff slid back (watch showing), 0.3 s clear.
WHERE: lobby (approved frame0-full-v2): GH.shot("1", t/2.3, t, { feedCard: feed1(K) }); guard's right hand = hand1(K, t), frame px.
LOOKS: none (no face of the guard); on the monitor COP_S tilts his head toward the lens at 1.2 s.
ACTING: 0.00-0.40 tremble 3 px 9 Hz; 0.40-0.52 press (motion onset); hold; 1.10-1.25 lift; 1.10-1.40 cuff slides back.
PROPS: buzzer [-0.53, 0.85, 4.30]; monitor feed card (P.feedCard) with both cops, leaving the screen's bottom by 2.0 s.
CAMERA: CAMS 1, u = t/2.3 (slow push 1500 -> 1580).
LIGHT/LOOK: lobby mode, amt 0.40, topDark 0.5; hand graded gradeSvg(.., "lobby", [800,1520,420], 0.5).
SOUND: gh-buzzer 0.40; P01 from 0.00 (hole at 0.40).
REF: frame0-full-v2.jpg, frame0-strip-v2.jpg (approved: copy, do not restyle).
NOT: no guard face; no text on the monitor; nothing new added.
CHECK: frame at 0.60 s equals frame0-full-v2.jpg (pixel diff < 2 %); the press starts between 0.30 and 0.80 s.

SHOT 2  2.30-3.33 s  (L02 "He did." at 2.33)
STORY: he opened it: two cops step in out of the wet street.
BEFORE NEXT BEAT: both men inside the sill, COP_T last.
WHERE: lobby, door open. COP_S walks [-0.05,-0.40] -> [0.05,0.60] (head 85 -> 139 px, x 517 -> 549); COP_T walks [0.35,-0.90] -> [0.40,0.20]
  (head 81 -> 129, x 386 -> 365), screen left of COP_S. Both front view, near-silhouettes. Grade LOBBY + rimC "#e8a860" rimSide -1.
  The lib CAMS 2 `marks` paths are SWAPPED for this: path 1 = COP_S (enters first), path 2 = COP_T (Departure D5).
LOOKS: both straight ahead into the lobby, at the guard (off screen).
ACTING: walk phase from distance (section 2); COP_S heel first over the sill at 0.25 s; COP_T one step behind, cap ducks 4 deg at 0.55 s.
PROPS: COP_T left hand: maglite off at the hip (GH.props.maglite, grip); COP_S hands empty, open.
CAMERA: CAMS 2, u = t/1.03 (low, the door swings 15 -> 80 deg over 0.6 s).
LIGHT/LOOK: lobby state "open", printsN 3; the street lamp rim on caps and shoulders.
SOUND: ax-creak 2.30 (PENDING); gh-wetstep 2.55, 2.95.
REF: DESIGN-PEOPLE 8 row 2; DESIGN-SETS shot 2.
NOT: no faces readable; no hurry; caps never above y 520 (tops 582 / 617 at the end).
CHECK: door motion starts by 0.3 s into the shot; both pairs of feet on the floor line every frame (no slide > 4 px between plants).

SHOT 3a  3.33-4.73 s  (L03 "In the next eighty-one minutes," from 3.38)
STORY: the taller cop pushes the street door shut behind them without looking: they are locked in.
BEFORE NEXT BEAT: the door closed at 4.33 (u 1.0 of the door ease) and the lock turned.
WHERE: lobby. COP_T back view at [0.70, 0, 0.30]: a dark back filling the left edge (head off the top-left, centre (-115,-78);
  right shoulder to x ~215). His RIGHT arm (screen right, nearer the door) reaches to the door leaf.
LOOKS: COP_T toward the guard (into the room), never at the door.
ACTING: 0.00-0.35 arm down; 0.35-0.70 arm rises to the leaf; 0.70-1.00 the glove rides the leaf point
  LP(0.85, 1.25) = [-0.5 + 0.85cos a, 1.25, 0.03 + 0.85sin a], a = door*95 deg (screen (645,695) -> (298,657)); 1.00-1.10 holds flat; 1.15 drops.
PROPS: glove pose "palm", fingers up, on the leaf (B2: the door moves only while the hand is on it from 0.70).
CAMERA: CAMS 3a (fixed).
LIGHT/LOOK: lobby state "open" -> "night" at t 1.0 (lib).
SOUND: cl-lock 4.33 (PENDING); P01 trumpet at 4.33.
REF: DESIGN-PEOPLE 8 row 3 A.
NOT: no full figure of COP_T (the camera is 0.9 m from the door: he can only be a foreground shape); no face.
CHECK: glove on the leaf edge within 6 px from 0.70 to 1.00 s; door closed by 1.00 s; COP_T's shape stays inside x < 360 except the arm.
  Departure D6: the design names his LEFT glove; it is the right (the one nearer the door).

SHOT 3b  4.73-6.85 s  (L03 "...half a billion dollars...")
STORY: the camera pushes past the cop to the young guard, seated behind his console, frightened.
BEFORE NEXT BEAT: guard head ~300 px, hand on his nape, 0.4 s held.
WHERE: lobby. GUARD seated (pose "chair") at [-0.25, 4.95], q 0.6, guard3() verbatim; end head ~302 px at (508,874).
  GUARD occluded by CONSOLE (ledge, work surface, monitor). COP_T back view at [0.00, 1.20]: head 313 px at x 96 at t 0,
  cap cut by the left edge, cap top y 648, right shoulder x 308; he leaves past the left edge by t 0.60.
LOOKS: GUARD's eyes COP_S (off right) -> COP_T's glove (0.9 s) -> COP_S (1.4 s); one double blink at 1.6 s.
ACTING: GUARD presses back (chair rolls 6 cm, x -0.25 -> -0.25, z 4.95 -> 5.01 over 0.3-0.8 s); swallow (neck bob 3 px) at 0.27 s
  (= 5.0 board); right hand up to the nape 0.57-1.0 s (arms[0] as the sheet's 3b end cell); breathP 2.2, breathK 1.6.
PROPS: GUARD left: grip on the work surface edge.
CAMERA: over.cam = mv({C:[0.62,1.70,0.10], T:[-0.20,1.55,4.85], f3:1300}, {C:[0.05,1.52,3.30], T:[-0.22,1.28,4.95], f3:2000}, ease(t/2.05)).
  Set: GH.shot("3b", u, t, { cam }).
LIGHT/LOOK: lobby night; the measured trim: add a #4a5a7a screen veil 0.10 (near-black was 15.6 % vs <= 12; measure-v2).
SOUND: P01 continues.
REF: cast-in-sets-v2 cell 3b (fixed here: the guard is SEATED and behind the console).
NOT: COP_T never drawn when his depth < 0.35 m while any part is in frame (stop drawing him once fully off the left edge).
CHECK: COP_T fully left of x 0 by 0.75 s; GUARD's legs and lap never show below the ledge line; head >= 290 px at the end.

SHOT 3c  6.85-9.13 s  (L03 "...disappeared from a Boston museum.")
STORY: the guard's view over the ledge: the two cops come to the desk; the threat is in front of him.
BEFORE NEXT BEAT: COP_S's step finished, both caps in frame, 0.5 s.
WHERE: lobby, guard POV. COP_S [0.60,1.00] -> [0.40,1.55] (one step 0.3-1.0 s), head 125 -> 161, x 331 -> 362. COP_T [-0.05,1.15],
  still, head 142-154 at x ~622. Cap tops 546-663. Both occluded by CONSOLE (ledge line y ~1160-1210 hides their legs);
  the monitor's top at the right edge.
LOOKS: both at the lens (the guard); faces in brim shadow, moustaches lit.
ACTING: COP_S one slow step (walk phase from distance), stops, chin up 4 deg at 1.4 s; COP_T breathes only.
PROPS: COP_T maglite low (grip), off.
CAMERA: over.cam = mv({C:[-0.15,1.25,4.70], T:[0.15,1.15,0.8], f3:1700}, {C:[-0.15,1.25,4.60], T:[0.15,1.15,0.8], f3:1800}, ease(t/2.28)).
LIGHT/LOOK: lobby night; LOBBY grade on the cops.
SOUND: P01 ends with its taper (take 6.6 s); no sfx.
REF: DESIGN-PEOPLE 8 row 3 (the threat kept on screen; new framing, Departure D1).
NOT: no hook-away cut; no guard hand in this frame.
CHECK: motion onset (COP_S's foot) between 0.3 and 0.8 s; eyes below y 640; no leg below the ledge line.

SHOT 4a  9.13-10.58 s  (L04 "And the strangest part still hangs on the wall today.")
STORY: today: the Storm's empty frame still hangs, a flashlight crossing it.
BEFORE NEXT BEAT: the torch pool on the empty canvas area.
WHERE: Dutch Room today, no person.
LOOKS: none.
ACTING: torch pool slides -3.4 -> -0.9 (lib CAMS 4 pools, t-driven).
PROPS: none.
CAMERA: CAMS 4, u = 0.45 * t/1.45 (only the first 45 % of the lib push).
LIGHT/LOOK: dutch state "today", stir 0.6.
SOUND: P02 from 9.13 (harmonic).
REF: DESIGN-SETS shot 4.
NOT: no plaque text; no person.
CHECK: pool moves from t 0.3 s; frame fully in shot.

SHOT 4b  10.58-11.95 s  (L04 "...on the wall today.")
STORY: close on the cut edges: shreds of canvas stir in the empty frame.
BEFORE NEXT BEAT: shreds filling the middle third.
WHERE: Dutch Room today, the frame's upper-right inner corner. No person.
LOOKS: none.
ACTING: shreds stir (stir 0.6); the torch pool continues (t passed as t + 1.45).
PROPS: none.
CAMERA: GH.shot("4", 1, t + 1.45, { cam: mv({C:[-1.35,2.15,7.75], T:[-1.05,2.55,9.0], f3:1500}, {C:[-1.32,2.17,7.95], T:[-1.05,2.55,9.0], f3:1650}, ease(t/1.37)) }).
LIGHT/LOOK: as 4a.
SOUND: P02.
REF: DESIGN-SETS shot 4 (detail).
NOT: no new art; the shreds are the lib's cutEdges.
CHECK: shreds cover >= 30 % of the middle third (y 640-1280); visible stir between frames.

SHOT 5  11.95-13.60 s  (L05 COP_S "You look familiar." 12.40)
STORY: the short cop leans over the ledge into the guard's face; the tall one waits by the door.
BEFORE NEXT BEAT: COP_S fully down on his forearms, head tilted.
WHERE: lobby. COP_S [-0.30, 3.22], q -0.2, lean 0 -> 28 over 0.0-0.8 s, then tilt -12 at 0.9 s; head ~182 -> 200 px at x 532.
  Forearms on the ledge contacts [-0.45,1.08,3.62] and [-0.10,1.08,3.62] (screen ~(700,1241) / (418,1253)), pose "palm".
  COP_T [0.35, 0.90] front, still, head 103 at x 188, whole figure in frame, feet hidden by CONSOLE (ledge line y ~1240).
  GUARD seated foreground, back view, head ~608 px at (990,1404), cut by the right edge (over his shoulder).
  Draw order: COP_T, COP_S (both occluded by CONSOLE), then GUARD (not occluded).
LOOKS: COP_S at the guard's face; COP_T at the guard; GUARD (back) at COP_S.
ACTING: COP_S comes down from the hips 0.8 s; lower lip moves on the line; glint 0.6 on "familiar" 12.79. GUARD head pulls back
  20 px and shoulders up 6 px at 0.5-0.9 s, ponytail swings once. COP_T breath only.
PROPS: COP_T maglite low left (grip). GUARD left hand grips the work surface edge (lobes close 8 % once at 0.9 s).
CAMERA: over.cam = mv({C:[0.05,1.62,5.50], T:[-0.30,1.40,3.30], f3:1600}, {C:[0.03,1.63,5.40], T:[-0.30,1.40,3.30], f3:1650}, ease(t/1.65)).
LIGHT/LOOK: lobby; LOBBY grade on all three.
SOUND: P02 ticks under the line.
REF: cast-in-sets-v2 cell 5 (fixed: COP_T fully in frame; the guard placed).
NOT: COP_T never cut by an edge; no COP_S arm passing through the ledge.
CHECK: COP_S forearms touch the ledge contacts within 6 px from 0.8 s; COP_T's cap and both shoulders inside the frame.

SHOT 6  13.60-16.10 s  (L06 "Under that desk was the only alarm button.")
STORY: under the desk, the guard's left hand hangs a finger-length from the red alarm button.
BEFORE NEXT BEAT: the twitch toward the button and the stop.
WHERE: lobby under the desk (CAMS 6). GUARD's left hand + forearm + knee (side-on), frame px as the lib draws the button.
LOOKS: none.
ACTING: knee jiggle 4 px 5 Hz for 0.0-1.0 s (onset at once), then still; fingertips 60 px from the button; at 1.95 s (15.55) twitch
  20 px toward it over 0.15 s and stop; hold.
PROPS: left hand pose "open", cuff over the heel of the hand, watch strap showing.
CAMERA: CAMS 6, u = t/2.5.
LIGHT/LOOK: amt 0.42, lift 0.34 (lib).
SOUND: P03 from 13.60 (ticks stop).
REF: DESIGN-PEOPLE 8 row 6. It is his LEFT hand (F5).
NOT: the button never moves; no press.
CHECK: fingertip-to-button gap 60 px +-5 before 1.95 s, 40 px after.

SHOT 7  16.10-18.60 s  (L07 COP_S "There's a warrant for you. Step out here.")
STORY: ordered out, the guard's hand closes and leaves the button; his legs walk out past COP_S's shoes.
BEFORE NEXT BEAT: the kneehole empty, the button untouched.
WHERE: lobby under the desk (CAMS 7, the chair rolls back 4.95 -> 5.25). GUARD hand, then legs in profile; COP_S legs and shoes beyond the desk, front.
LOOKS: none.
ACTING: hand closes to a loose fist 17.70-18.00; slides off the desk edge 18.00-18.40 (on "here" 18.02); knees straighten,
  legs step out 18.25-18.60 (two steps, trousers bunching); COP_S's shoes still, one heel turns out 10 deg at 18.3.
PROPS: keys swinging at GUARD's hip.
CAMERA: CAMS 7, u = t/2.5.
LIGHT/LOOK: lib.
SOUND: gh-marble 18.25, 18.55; P03 warm piano as the hand leaves ~18.0.
REF: DESIGN-PEOPLE 8 row 7.
NOT: no faces; the button is never pressed.
CHECK: each foot planted (no slide) while on the floor; hand never overlaps the button.

SHOT 8  18.60-20.10 s  (L08 "He stepped away from it." ends 19.72)
STORY: shoved to the wall, the guard is cuffed from behind.
BEFORE NEXT BEAT: the cuff closed (19.55) and his breath coming fast.
WHERE: lobby. MEDIUM SHOT, WAIST UP: no feet in frame, on purpose (Departure D7). GUARD [2.36, 2.30] side 1 (profile to the wall),
  head turned back 3/4, cheek pressed (e.press 1), head ~300 px. COP_T [1.95, 2.15] back view, cap cut by the top edge, inside the
  left third. **No COP_S in this shot**: COP_T does both jobs (Departure D3).
LOOKS: GUARD's eye looks back toward COP_T (look [-0.9, 0.2]).
ACTING: GUARD arrives on the wall on frame 3 (60 px travel), ponytail swings forward and falls back 0.12 s late; COP_T left palm between
  the shoulder blades (fingers up) from 0.0; right hand closes the cuff on the far wrist: swing arm shut at 19.55 (t 0.95);
  GUARD's shoulders jump 6 px on the click; mouth "o" -> "tight" at 1.0 s; breathP 1.0.
PROPS: P.cuffRings at the wrists behind (as the sheet's 8 cell), closing at 0.95 s.
CAMERA: over.cam = mv({C:[1.45,1.35,1.45], T:[2.40,1.45,2.30], f3:1200}, {C:[1.45,1.35,1.45], T:[2.32,1.38,2.30], f3:1350}, ease(t/1.5)).
LIGHT/LOOK: lobby; LOBBY grade.
SOUND: bus-thud 18.65 (PENDING); gh-cuffs 19.55; P03 tbn/timp 18.60, choke 19.55.
REF: cast-in-sets-v2 cell 8.
NOT: no third pair of arms; no feet; no violence beyond the hand on the back.
CHECK: GUARD's eyes below y 640 all shot; COP_T's palm on the back within 6 px; the cuff closes exactly at 0.95 s.

SHOT 9  20.10-22.35 s  (L09 "Then his partner came back from his round.")
STORY: the second guard walks into it, sees his partner on the wall, and is taken.
BEFORE NEXT BEAT: GUARD2 turned to the wall, cuffed.
WHERE: lobby corridor (CAMS 9 pan, cr 1). GUARD2 walks [4.2,4.5] -> [2.95,4.25] over 0.0-1.0 s, raised foot hangs 0.15 s, foot down.
  COP_T enters from the right, start [1.55,4.25] (off frame), takes GUARD2 at 1.2 s and walks him to the wall [2.36,3.25] over
  1.2-2.25 s with one quarter turn; COP_T's end mark [2.05,2.95] (far side). GUARD stays on the wall at [2.36,2.30] (profile, still).
LOOKS: GUARD2 at GUARD from 0.6 s; after the turn, eyes shut at the wall.
ACTING: GUARD2 heel-first walk, flashlight glare swinging; brows up at 1.0 s, mouth "gasp" 0.3 s; COP_T rolls his neck once at 0.9 s.
PROPS: GUARD2 right: maglite (hold), beam drops to the floor at 1.4 s; COP_T right palm on GUARD2's far shoulder, left grip on his
  right wrist from 1.2 s.
CAMERA: CAMS 9, u = ease(t/2.25).
LIGHT/LOOK: lobby corridor, dim 0.02, amt 0.52.
SOUND: gh-marble 20.30, 20.90, 21.50; gh-cuffs 22.20; P03 cello rises 20.10.
REF: DESIGN-PEOPLE 8 row 9.
NOT: no struggle; COP_T never runs.
CHECK: feet planted on every step; both COP_T hands on GUARD2 from 1.2 s (6 px).

SHOT 10  22.35-24.15 s  (L10 COP_S "This is a robbery." 22.82)
STORY: between the two guards' heads, the short cop says it, close and polite.
BEFORE NEXT BEAT: the 0.4 s after the line where only the guards breathe.
WHERE: lobby, camera behind the right wall looking back. People scaled by headY: GUARD [2.36,2.30] headY 1.66, head 268 at x 74
  (left edge); GUARD2 [2.36,3.25] headY 1.68, head 267 at x 969 (right edge); COP_S [1.90,2.72] headY 1.62, lean 0 -> 35 over
  0.0-0.8 s, head ~189 -> 215 at x 486; at the end his face is 0.3 m from GUARD's right ear (the GUARD2 side), tilted 10 deg toward it.
  The lamp at screen (900,897).
LOOKS: GUARD's eye slides toward COP_S (look hard left) at 0.9 s; GUARD2 eyes shut tight.
ACTING: COP_S's cap comes down 0.0-0.8 s (onset at once); glint 1 on "robbery" 23.18; lower lip only; gloves land on the guards'
  outer shoulders at 0.8 s (palm down, nothing above the ear line).
PROPS: none.
CAMERA: over.cam = mv({C:[3.45,2.10,2.78], T:[1.85,1.62,2.80], f3:1100}, {C:[3.45,2.10,2.78], T:[1.85,1.62,2.80], f3:1250}, ease(t/1.8)).
LIGHT/LOOK: lobby; LOBBY grade.
SOUND: P04 from 22.35 (dead into "robbery").
REF: DESIGN-PEOPLE 8 row 10.
NOT: no smile; heads never touch.
CHECK: COP_S cap top >= 520; no cinder-block line drawn across faces (if seen: MISSING 8, set HAVE.cinderCull false and add the
  wall-cheat veil of section 6).

SHOT 11  24.15-25.95 s  (L11 "They taped over their eyes...")
STORY: guard POV: gloves wrap tape across his eyes, three bands.
BEFORE NEXT BEAT: band 3 laid, the light sliver left.
WHERE: lobby, POV (GH.shot("11"), tapePOV over lobby3). The taper is COP_T: gloves only.
LOOKS: none.
ACTING: three bands at t 0.2, 0.7, 1.2 (lib); the right glove carries the roll across left -> right each time, the left thumb smooths.
PROPS: tape roll (grip through the core). Until HAVE.gloveArm the lib's floating glove gets a sleeve: gloveArm({edge:"right", at:0.85,
  wrist:[700,1560], pose:"grip", handPx:330}) drawn over it.
CAMERA: CAMS 11.
LIGHT/LOOK: lib.
SOUND: gh-tape 24.35, 24.85, 25.35; P04 bare rip at 24.15.
REF: DESIGN-PEOPLE 8 row 11.
NOT: no floating glove (B1).
CHECK: each glove has a sleeve to the frame edge on every frame.

SHOT 12  25.95-28.36 s  (L12 "and handcuffed them to pipes in the basement.")
STORY: both guards on the basement floor, taped and cuffed, apart.
BEFORE NEXT BEAT: the cuff test (shoulders rock, chain straightens).
WHERE: basement. floorG(K, {}) verbatim: GUARD at the pipe [0.35,4.55] head 187 at x 209; GUARD2 at the bench leg [1.25,4.10]
  head 192 at x 880 (equal size: the guard-scale fix).
LOOKS: GUARD2's head turns slowly toward GUARD's sound (turn -0.55 -> -0.3 over 0.5-2.0 s).
ACTING: GUARD head hangs, shoulders shake on the breath; at 1.2 s he tests the cuff (shoulders rock 0.25 s, pull 0.2 -> 0.8 -> 0.2).
PROPS: cuffs (lib, cuffTo pipe / leg).
CAMERA: over.cam = mv({C:[0.05,1.35,2.65], T:[0.80,0.72,4.33], f3:1450}, {C:[0.12,1.32,2.85], T:[0.80,0.72,4.33], f3:1500}, ease(t/2.41)).
LIGHT/LOOK: basement; BASE grade.
SOUND: drip from 26.05 (PENDING); gh-boiler bed; P04 arco 25.95.
REF: cast-in-sets-v2 cell 12.
NOT: no faces of the cops.
CHECK: both heads 180-200 px; the chain straight only during the test.

SHOT 13  28.36-30.30 s  (L13 COP_S "We know where you live." 28.64)
STORY: a glove flips open the guard's wallet: they have his ID.
BEFORE NEXT BEAT: the ID slid out and tapped once.
WHERE: insert GH.walletClose(t).
LOOKS: none.
ACTING: lib: flap open 0.2-0.6 s, ID slides 1.0-1.4 s; the thumb taps once at 1.6 s (glove y +8 px for 0.1 s, board-drawn).
PROPS: the lib glove gets a sleeve: gloveArm({edge:"bottom", at:0.72, wrist:<the lib glove's translate>, pose:"open", handPx:260}).
CAMERA: lib push 1.0 -> 1.12.
LIGHT/LOOK: lib.
SOUND: gh-wallet 28.56; P05 from 28.36.
REF: DESIGN-PEOPLE 8 row 13.
NOT: no readable text on the ID (grey bars only).
CHECK: glove with a sleeve to the edge; flap motion starts by 0.3 s.

SHOT 14  30.30-32.80 s  (L14 COP_S "Keep quiet... and in a year, you get a reward.")
STORY: the cop's mouth at the taped guard's ear promises a reward.
BEFORE NEXT BEAT: on "reward" (32.26) the guard's head lifts toward the voice.
WHERE: basement close. GUARD [0.35,4.55] as the sheet's 14 cell (q 0.35, floor, cuffed pipe, tape, sweat, damp), head ~538 -> ~600
  at x 445. COP_S [0.66,4.72] headY 0.99: head ~479 at (986,814) (mouth, moustache, brim edge; the rest off the right edge),
  >= 20 px of air to GUARD's face; draws back x 0.66 -> 0.86 over t 1.6-2.3 s, out of frame by 2.4 s. Draw COP_S before GUARD.
LOOKS: GUARD blind (tape); head turns 0.15 toward the voice on "reward".
ACTING: sweat drop runs 0.0-1.4 s, a second swells; swallow at 0.4 s ("keep quiet"); on 32.26 head lifts 5 deg, lips part
  (mouth tight -> pant); tremble 1 px 9 Hz until then. COP_S lower lip small and slow.
PROPS: none.
CAMERA: over.cam = mv({C:[0.40,0.98,3.90], T:[0.40,0.92,4.55], f3:1400}, {C:[0.40,0.97,3.98], T:[0.40,0.92,4.55], f3:1550}, ease(t/2.5)).
  Set: GH.shot("14", u, t, { cam }) (dim 0.14 kept).
LIGHT/LOOK: basement; BASE grade.
SOUND: dr-breath 30.50 (PENDING); P05 cello 30.30, room on "reward" 32.26.
REF: cast-in-sets-v2 cell 14; DESIGN-PEOPLE 8 row 14.
NOT: faces never overlap; no smile.
CHECK: >= 20 px between the two heads every frame; COP_S fully gone by 2.4 s.

SHOT 15a  32.80-34.30 s  (L15 "Down in the basement, the guards could only listen.")
STORY: up through the courtyard to the dark galleries above.
BEFORE NEXT BEAT: the upper windows in frame.
WHERE: courtyard, no person.  LOOKS: none.  ACTING: camera tilt only; the lib's living details.
PROPS: none.  CAMERA: CAMS 15a, u = ease(t/1.5).  LIGHT/LOOK: lib.  SOUND: P06 from 32.80 (waltz q=60).
REF: DESIGN-SETS 15.  NOT: no person.  CHECK: camera motion from t 0.3 s at the latest.

SHOT 15b  34.30-35.95 s  (L15 "...could only listen.")
STORY: the push lands on the gallery windows above, where they are.
BEFORE NEXT BEAT: windows centred.
WHERE: courtyard, no person.  LOOKS: none.  ACTING: push.  PROPS: none.
CAMERA: CAMS 15b, u = ease(t/1.65).  LIGHT/LOOK: lib.  SOUND: P06 waltz, cut dead by the smash at 35.95.
REF: DESIGN-SETS 15.  NOT: no person.  CHECK: a framing different from 15a (openingcheck SAME < 0.66).

SHOT 16a  35.95-38.43 s  (L16 "Glass. Breaking." 36.24, 37.14)
STORY: the smash above: the guard's head jerks up toward the ceiling, the bulb swings.
BEFORE NEXT BEAT: the held listening pose.
WHERE: basement looking up. GUARD [0.35,4.55] floor, headY 0.95 (feet test skipped): head 380 -> 407 px at (479,1509) -> (540,1685).
  GUARD2 is not in this framing (he is at the lens; he is seen in 18d).
LOOKS: GUARD's face up to the ceiling (tilt -16, chin up), ear leading.
ACTING: jerk at 36.05-36.15 (3 frames), shoulders up 8 px, ponytail 0.12 s late; mouth "o" small -> "tight" by +0.4 s; breath stops
  0.5 s; 6 dust specks land on hair and shoulder (lib dust 1).
PROPS: cuffs, chain straightens on the jerk.
CAMERA: CAMS 16, u = ease(t/2.48) (sway 1, dust 1).
LIGHT/LOOK: basement; BASE grade.
SOUND: glass-smash 35.95 (PENDING); P06 hard cut at 35.95, viola tremolo.
REF: DESIGN-PEOPLE 8 row 16.
NOT: no ceiling crack that is not in the lib.
CHECK: jerk visible between frames 36.05 and 36.15; head >= 360 px.

SHOT 16b  38.43-39.54 s  (L16 "Right above them.")
STORY: the ceiling itself: dust streams down past the swinging bulb.
BEFORE NEXT BEAT: dust mid-fall.
WHERE: basement ceiling, no person.
LOOKS: none.  ACTING: bulb swings (sway 1); dust streams screen y ~773-1196.
PROPS: none.
CAMERA: GH.shot("16", 1, t + 2.48, { cam: { C:[0.55,0.80,4.30], T:[1.30,2.45,4.0], f3:1000 } }); bulb at (540,704).
LIGHT/LOOK: basement.  SOUND: P06 tremolo.  REF: new framing (Departure D1).
NOT: no person.  CHECK: dust visible in the middle third; bulb swing visible.

SHOT 17a  39.54-41.45 s  (L17 "They didn't even take the frames.")
STORY: upstairs: the empty frame lies on the floor among glass shards.
BEFORE NEXT BEAT: the blade starts along the edge.
WHERE: Dutch Room heist, the frame on the floor x -1.9..-1.2, z 7.3..7.9. COP_T gloves + forearms only from the bottom-right edge.
LOOKS: none.
ACTING: from t 0.9 the knife tip rides [lerp(-1.85, -1.55, ease((t-0.9)/1.0)), 0.01, 7.30] (screen ~(226,983) -> (424,1004) at u 0);
  the left glove presses flat 0.12 m ahead of the tip, hops forward at 1.3 and 1.7 s.
PROPS: GH.props.knife in the right glove (hold, thumb on the spine); gloveArm({edge:"bottom", at:0.8, ...}).
CAMERA: CAMS 17a, u = ease(t/1.91).
LIGHT/LOOK: dutch heist, lift 0.07, glints.
SOUND: P07 from 39.54.
REF: DESIGN-PEOPLE 8 row 17.
NOT: no full figure; constant blade speed.
CHECK: blade tip on the edge line within 6 px every frame it moves.

SHOT 17b  41.45-43.26 s  (L17 "They cut the paintings out with a knife.")
STORY: close: the blade cuts the canvas out of its stretcher.
BEFORE NEXT BEAT: the cut 480 px long.
WHERE: Dutch Room heist, top-down on the frame's right edge (x -1.2, z 7.35 -> 7.85 runs screen (741,1183) -> (704,373)).
ACTING: tip travels (741,1150) -> (713,620) at constant speed over 0.10-1.81 s; left palm 120 px ahead, hops twice.
PROPS: knife (hold) and gloveArm({edge:"bottom", at:0.75, ...}), cuff ring of the glove showing.
CAMERA: CAMS 17b (fixed).  LIGHT/LOOK: dutch heist.
SOUND: gh-knife 41.55; P07 col legno 41.45.
REF: DESIGN-PEOPLE 8 row 17.  NOT: no blood-red anywhere; no hurry.
CHECK: the tip moves every frame from 0.10 s; cut line drawn behind the tip (board: a 4 px #1c1a28 line from the start to the tip).

SHOT 18a  43.26-44.21 s  (L18 "One forty-eight." 43.51)
STORY: gloves peel the cut Storm painting up off its stretcher.
BEFORE NEXT BEAT: the painted side showing.
WHERE: Dutch Room heist, CAMS 18a with over { canvas: 2 } (the painted Storm, so it reads as the painting).
ACTING: with HAVE.canvasLift: canvasLift = ease(t/0.95) * 0.35. Gloves at the canvas top corners (the sheet's 18 cell positions)
  follow the corners; right glove pinch -> grip at 0.5 s.
PROPS: gloveArm right ({edge:"right", at:0.35, pose:"pinch"->"grip"}), left ({edge:"left", at:0.35, pose:"hold"}), 150 px of forearm each.
CAMERA: CAMS 18a.  LIGHT/LOOK: dutch heist, dim 0.14; gloves gradeSvg "gallery" as the cell.
SOUND: gh-canvas 43.36; P07 surge + timp 43.26.
REF: cast-in-sets-v2 cell 18 (fixed: canvas 2).
NOT: no canvas motion without a glove on it (B2). Fallback without canvasLift: canvas static, the gloves only tighten (wrist +8 deg).
CHECK: the Storm's sea and boat readable at phone size (the painted billboard fills >= 50 % of the frame).

SHOT 18b  44.21-44.81 s  (L18 "With every crash,")
STORY: below, the guard flinches at the crash.
WHERE: basement CAMS 18b (hanger 1). GUARD [0.35,4.55] floor 3/4, taped, head ~380.
ACTING: duck into the shoulders in 3 frames from t 0.05, chin down, turned 0.2 away, then tremble; mouth tight -> gasp (60 %) 3 frames.
PROPS: cuffs hidden.  CAMERA: CAMS 18b.  LIGHT/LOOK: basement, lift 0.14; BASE grade.
SOUND: gh-clank 44.25; P07 accent 44.21.  REF: DESIGN-PEOPLE 8 row 18 cut 1.
NOT: no camera shake bigger than the lib's.  CHECK: flinch completes by 0.2 s; head >= 360 px.

SHOT 18c  44.81-45.71 s  (L18 "...the guards wondered..." crash 44.88)
STORY: another pull: the canvas comes free.
WHERE: Dutch Room heist CAMS 18c, over { canvas: 2 }; canvasLift = 0.35 + 0.35 * ease(t/0.9).
ACTING/PROPS: as 18a, right glove grip; left hold.  CAMERA: CAMS 18c.
SOUND: gh-canvas 44.85.  REF: as 18a.  NOT: as 18a.  CHECK: as 18a; a framing unlike 18a (SAME < 0.66).

SHOT 18d  45.71-46.36 s  (L18 "are we" 45.86)
STORY: the second guard twists hard against his cuff.
WHERE: basement CAMS 18d (rattle 1). GUARD2 [1.25,4.10] floor, 3/4 back, cuffs toward camera.
ACTING: one twist at t 0.05: shoulders rock 14 px, chain snaps straight, head swings to profile, chin up; mouth gasp.
PROPS: both fists visible, 8 % tighter, rings round the wrists.  CAMERA: CAMS 18d.  LIGHT/LOOK: BASE grade.
SOUND: gh-clank 45.75; P07 accent 45.71.  REF: DESIGN-PEOPLE 8 row 18 cut 2.
NOT: the bench leg never moves.  CHECK: chain straight within 3 frames.

SHOT 18e  46.36-47.41 s  (L18 "...next?" 46.64)
STORY: the painting lifts away off the frame.
WHERE: Dutch Room heist CAMS 18e (canvas 2 already); canvasLift = 0.70 + 0.30 * ease(t/1.05).
ACTING/PROPS: as 18a.  CAMERA: CAMS 18e.  SOUND: P07 tail.  REF: as 18a.  NOT: as 18a.
CHECK: the canvas leaves the stretcher only with both gloves on it.

SHOT 20  47.41-49.01 s  (no line: 2.0 s silence before L20)
STORY: gloves lift a small painting out of its frame and one already reaches for the next.
WHERE: Dutch Room heist CAMS 20 (lift ease(u)). Gloves only; no COP_T head (it would be 410 px with its cap at y 184).
ACTING: both grip on the picture's side edges, lift 0.0-0.5 s with the lib, tilt 10 deg; right lets go at 1.0 s and reaches open
  to the right edge by 1.4 s.
PROPS: gloveArm left ({edge:"left", at:0.6}), right ({edge:"right", at:0.6}) following the picture's side edges.
CAMERA: CAMS 20, u = ease(t/1.6).  LIGHT/LOOK: dutch heist dim 0.16, amt 0.4.
SOUND: P08 from 47.41 (brushes).  REF: DESIGN-PEOPLE 8 row 20.
NOT: no picture moving without a glove on it.  CHECK: gloves on the side edges within 6 px until 1.0 s.

SHOT 21a  49.01-50.94 s  (L20 "Then they did something strange." strange 49.76)
STORY: the tall cop struggles with a huge framed self-portrait.
BEFORE NEXT BEAT: the strain shown, nothing moved yet.
WHERE: Dutch Room heist. COP_T [3.55,6.20] back view, head ~124 -> 141, x 656; gloves on the frame's sides (z 5.635 and 6.765, y 2.0).
ACTING: shoulders strain (shY -6 px, lean 6) 0.3-1.2 s; knees bend 0.9-1.6 s.
PROPS: grip, both hands.
CAMERA: over.cam = mv(CAMS["21a"].from, {...CAMS["21a"].from, f3:1250}, ease(t/1.93)) (the start framing, push in only).
LIGHT/LOOK: dutch heist frameOff, spOff 0 (portrait still on the wall); gallery grade.
SOUND: P08 cut on "strange" 49.76.  REF: DESIGN-PEOPLE 8 row 21 A.
NOT: cut before any move of the frame.  CHECK: both gloves on the frame sides within 6 px.

SHOT 21b  50.94-53.14 s  (L20 "They left a giant Rembrandt behind...")
STORY: he leans the giant portrait against the cabinet and leaves it.
WHERE: Dutch Room heist, CAMS 21a END framing (fixed), over { spOff: 1 } (portrait leaning at the cabinet).
  COP_T ~[2.95,7.55] 3/4 back, head ~94; right glove on the frame's top corner [3.64,1.26,7.9].
ACTING: right glove releases at t 1.1 (u 0.5), arm down 1.1-1.5; head turns toward the etching 1.5-1.9 s.
PROPS: none after the release.  CAMERA: over.cam = CAMS["21a"].to.
LIGHT/LOOK: as 21a.  SOUND: P08.  REF: DESIGN-PEOPLE 8 row 21 A.
NOT: no portrait moving.  CHECK: >= 70 % of the leaning portrait visible; glove on the corner until 1.1 s.

SHOT 21c  53.14-55.63 s  (L20 "...and took a tiny one, the size of a stamp.")
STORY: a glove takes the tiny etching between thumb and finger.
WHERE: Dutch Room CAMS 21b (the etching insert).
ACTING: glove in from the right 0.2-0.7 s, hovers 0.2 s, pinches at 0.9 s, lifts away 1.2-2.0 s with HAVE.etchOff
  (etchOff = [0, 0.10*ease((t-1.2)/0.8), -0.12*ease((t-1.2)/0.8)]). Fallback: the glove pinches and holds; no lift.
PROPS: gloveArm({edge:"right", at:0.55, pose:"open"->"pinch", handPx:300}).
CAMERA: CAMS 21b, u = ease(t/2.49) (1500 -> 1800).  LIGHT/LOOK: as 21a.
SOUND: P08 silent from 53.14 (designed).  REF: DESIGN-PEOPLE 8 row 21 B.
NOT: no etching moving without the pinch.  CHECK: pinch contact within 6 px from 0.9 s.

SHOT 22a  55.63-57.53 s  (L21 "They took their time." time 56.54)
STORY: the two thieves walk calmly along the moonlit loggia; the tall one checks his watch.
BEFORE NEXT BEAT: the watch lifted inside a pale arch and lowered.
WHERE: courtyard loggia (floor y 4.8). COP_T side 1 walk at x -6.20, z 9.10 -> 7.45 (leading, nearer), head 145 at x 647, cap top 620.
  COP_S side 1 walk at x -5.80, z 10.0 -> 8.35 (0.9 m behind), head 120 at x 247, carrying the roll as the sheet's 22 cell.
  Pale openings on plane x -5.2 behind them.
LOOKS: straight ahead; COP_T's cap dips 8 deg to the watch for 0.5 s.
ACTING: 1.5 steps/s, walk phase from distance; watch lift 0.6-1.3 s: forearm level, elbow 100 deg, right thumb pushes the cuff back;
  watch at ~(774,991) inside the arch opening z 7.4-8.5; forearm + glove ~165 px.
PROPS: watch "steel" one glint at 1.0 s; COP_S roll under the left arm.
CAMERA: over.cam = mv({C:[-9.2,6.25,9.32], T:[-5.2,6.0,9.32], f3:1500}, {C:[-9.2,6.25,7.67], T:[-5.2,6.0,7.67], f3:1500}, t/1.90) (linear track).
LIGHT/LOOK: courtyard loggia, dim 0.05; court grade, rimC "#7f97c8" rimSide -1. Trim: screen veil 0.08 (mean 33.2 % vs 28-32, near-black 19.8 vs <= 15).
SOUND: gh-marble 55.80, 56.45, 57.10; P09 trumpet on the watch ~56.4.
REF: cast-in-sets-v2 cell 22 (fixed: both visible, staggered in z, COP_T in front).
NOT: no running, no looking round; COP_S never looks at him.
CHECK: both heads fully visible all shot; the watch arm >= 150 px and against a pale arch (luminance contrast >= 0.3).

SHOT 22b  57.53-59.65 s  (L21 "How did they know nobody would come?" nobody 58.50)
STORY: the guard's desk downstairs sits empty and silent.
WHERE: lobby CAMS 22b (state "empty"), no person.
ACTING: the slow lib push; the monitor feed (empty corridors) flickers.  PROPS: none.
CAMERA: CAMS 22b, u = ease(t/2.12).  LIGHT/LOOK: lobby empty.  SOUND: P09 (silent desk).
REF: DESIGN-SETS 22.  NOT: no person.  CHECK: push visible from 0.3 s.

SHOT 23a  59.65-61.80 s  (L22 "Instead they unscrewed a flag..." unscrewed 60.69)
STORY: a glove turns a screwdriver out of a flag frame's plate.
BEFORE NEXT BEAT: the driver gone, screws on the floor.
WHERE: short gallery (lib screws 2, screwsOnFloor 2, screwdriver while u < 0.5).
ACTING: right glove holds the handle (centre [1.03,1.40,5.59]), wrist rolls with the lib's turn (tw = 0.4 sin 5t); the glove leaves
  the handle and exits the right edge at t 0.85-1.05 (before u 0.5 = t 1.08, when the lib removes the driver).
PROPS: gloveArm({edge:"right", at:0.40, pose:"hold", handPx:310}).
CAMERA: over.cam = mv({C:[0.50,1.25,5.80], T:[1.17,1.30,5.60], f3:1800}, {C:[0.50,1.25,5.80], T:[1.10,0.40,5.80], f3:1700}, ease(t/2.15))
  (CAMS 23a's camera is 0.22 m from the handle: the glove would be 690 px). Driver tip (484,882), handle end (790,524) at t 0.
LIGHT/LOOK: gallery, lift 0.32.  SOUND: gh-screw 60.20, 60.90, 61.50; P09 plucked cello 59.65.
REF: DESIGN-PEOPLE 8 row 23.  NOT: the driver never turns without the glove on it.
CHECK: glove on the handle within 8 px until 0.85 s; the frame plate and the tip in shot at t 0.

SHOT 23b  61.80-64.30 s  (L22 "...and took only the little eagle on top." eagle 63.37)
STORY: the glove snaps the bronze eagle off the flagpole and turns it in the palm.
WHERE: gallery CAMS 23b (hang 1, screws 8), over { snap: P.ease((t - 1.45)/0.2) } (snap on "eagle").
ACTING: left glove closes on the eagle 0.8-1.2 s, twists 25 deg 1.45-1.65 s (snap); with HAVE.eagleOff the lib eagle is hidden from
  1.65 s and the board draws GH.props.eagle({snap:1}) in the palm (palm up, turns once 1.8-2.4 s). Fallback: the glove stays on the
  snapped eagle on the pole.
PROPS: gloveArm({edge:"right", at:0.5, pose:"grip" -> "palm", handPx:220}).
CAMERA: CAMS 23b.  LIGHT/LOOK: gallery dim 0.15.
SOUND: gh-clank (k 2) 63.37; P09 col legno 63.37.  REF: DESIGN-PEOPLE 8 row 23.
NOT: no shaft-tapping impatience bigger than 2 taps.  CHECK: snap between 1.45 and 1.65 s; glove on the eagle every frame after 1.2 s.

SHOT 24a  64.30-65.90 s  (L23 "And then the strangest one." strangest 64.99)
STORY: the Blue Room: a small Manet portrait on the wall, a motion sensor above.
WHERE: Blue Room armed; Manet 430x508 at (774,1178); sensor (165-216, 645-682). No person.
ACTING: lib push.  CAMERA: CAMS 24, u = ease(t/1.6).  LIGHT/LOOK: blue armed, dim 0.12.
SOUND: P10 from 64.30 (detuned waltz).  REF: DESIGN-SETS 24.  NOT: no person.  CHECK: sensor and Manet both in frame.

SHOT 24b  65.90-67.49 s  (L24 "Downstairs, a Manet" 67.26)
STORY: closer: the Manet, centred.
WHERE: Blue Room armed. Manet ~703x830 centred.
CAMERA: GH.shot("24", 1, t, { cam: mv({C:[0.18,1.42,4.30], T:[0.25,1.40,5.50], f3:1500}, {C:[0.18,1.42,4.45], T:[0.25,1.40,5.50], f3:1550}, ease(t/1.59)) }).
ACTING: push.  LIGHT/LOOK: as 24a.  SOUND: P10.  REF: new framing (D1).  NOT: no person.
CHECK: Manet centre within 40 px of (540,960).

SHOT 25  67.49-69.16 s  (L24 "...vanished from this room.")
STORY: hard cut to the same wall: only a pale rectangle, a hook and a wire are left; the sensor still watches.
BEFORE NEXT BEAT: the patch read for 1 s.
WHERE: Blue Room, state "gone", the 24a END framing: patch (530..1053, 905..1520), hook (787,839), sensor (72..132, 580..623).
ACTING: slow push; the hook wire sways 1 deg (lib).
CAMERA: GH.shot("25", u, t, { cam: mv({C:[0.10,1.64,3.75], T:[-0.05,1.68,5.50], f3:1500}, {C:[0.10,1.64,3.82], T:[-0.02,1.67,5.50], f3:1520}, ease(t/1.67)) }).
  Do NOT use CAMS 25's end (it cuts the patch).
LIGHT/LOOK: blue gone, dim 0.22: the patch unfaded (lighter than the wall).
SOUND: P10 dead cut 67.49.  REF: cast-in-sets-v2 cell 25 (fixed).
NOT: no person, no label.
CHECK: patch, hook, wire and sensor all inside the frame every frame; the patch/wall luminance difference >= 0.08 on the phone sheet.

SHOT 26a  69.16-70.76 s  (L25 "But the motion sensors say the thieves" )
STORY: the sensor printout scrolls: a flat line.
WHERE: insert, the board calls GH.sensorLog(T, { push: 1.0, blip1: 1320, scroll: 1 }) directly, T = board t - 69.16
  (GH.shot("26") cannot take options).
ACTING: paper scrolls 40 px/s; head carriage moves (lib).
CAMERA: push 1.0.  SOUND: gh-printer 69.16 (len 3.09); P10 printer alone.
REF: DESIGN-SETS 26.  NOT: no digits or words.  CHECK: scrolling visible from t 0.

SHOT 26b  70.76-72.25 s  (L25 "...never walked in here." never 71.03)
STORY: closer: the only blips, each with a pair of footprints.
WHERE: insert, GH.sensorLog(T, { push: 1.24 + 0.36 * P.ease((T - 1.60)/1.49), blip1: 1320, scroll: 1 }), T continuous from 69.16.
ACTING: as 26a; blips at y 1150-1500.  SOUND: P10 cello after the blips.
REF: DESIGN-SETS 26.  NOT: as 26a.  CHECK: both blips + footprints in frame at the end.

SHOT 27a  72.25-74.60 s  (L26 "The only footsteps in that room all night..." footsteps 72.76)
STORY: earlier that night: a bored guard walks his round through the Blue Room.
WHERE: Blue Room memory (CAMS 27a). GUARD side walk along the lib marks [0.9,2.6] -> [0.2,3.6] (head 80 -> 71: a wide; see risks).
ACTING: slow bouncy walk 1.4 steps/s, keys swinging, shoulders loose; the sensor blinks at t 0.4-0.58 (lib).
PROPS: maglite low in the right hand (hold), beam ahead on the floor; headphones round the neck if HAVE.headphones (else none).
CAMERA: CAMS 27a, u = ease(t/2.35).  LIGHT/LOOK: memory mode; people { mode: "memory" } (figure colours cooled).
SOUND: gh-marble 72.45 .. 74.55 every 0.70; P11 from 72.25.  REF: DESIGN-PEOPLE 8 row 27.
NOT: not furtive; no fear.  CHECK: feet planted; the blink while he is in frame.

SHOT 27b  74.60-77.05 s  (L26 "...were the guard's. On his round." guard's 75.04, round 76.50)
STORY: he glances at the Manet and walks on: just a guard on a round.
WHERE: Blue Room memory CAMS 27b. GUARD at [0.2,3.6], head 231 at x 964 (right edge, cut on purpose).
ACTING: head turns to the picture 0.4-0.8 s, looks 0.6 s, turns back 1.4-1.8 s, one slow blink at 1.0 s; sensor blink t 1.2 (lib).
PROPS: as 27a.  CAMERA: CAMS 27b.  LIGHT/LOOK: memory.  SOUND: P11.
REF: DESIGN-PEOPLE 8 row 27.  NOT: no "half" mouth.  CHECK: eyes below 640; the glance completes.

SHOT 28a  77.05-79.36 s  (L27 "Earlier that night, he had opened that same side door." opened 78.57)
STORY: the guard pushes the side door open onto the street.
WHERE: lobby memory CAMS 28a (door 0 -> 70 deg over 1.0 s). GUARD back 3/4 at [0.0,0.45], head 132.
ACTING: left grip on the door bar, pushes: the door moves only while the hand is on it (from t 0.0); head to profile 1.0-1.4 s.
PROPS: door bar.  CAMERA: CAMS 28a.  LIGHT/LOOK: memory.
SOUND: ax-door 77.30 (PENDING) + dr-wind; P11 viola tremolo 77.05.
REF: DESIGN-PEOPLE 8 row 28.  NOT: he never looks behind him.  CHECK: hand on the bar within 6 px while the door moves.

SHOT 28b  79.36-81.75 s  (L27 "Just for a moment." moment 80.94)
STORY: from the street: his head out in the cold, looking along the street, then back in.
WHERE: street memory CAMS 28b. GUARD at [0.0,0.0] profile, head 267 at (496,950), cropped at the knees.
ACTING: looks along the street 0.0-0.7 s; wind lifts the strand and the ponytail tip; shoulders lift once (cold) at 1.0 s; pulls back
  1.6-2.1 s; door closes 2.0-2.39 s with his palm on the frame.
PROPS: right palm on the door frame (bent elbow).  CAMERA: CAMS 28b.  LIGHT/LOOK: street memory, dim 0.12.
SOUND: ax-door shut 81.30 (PENDING); P11.  REF: DESIGN-PEOPLE 8 row 28.
NOT: no glance at the camera.  CHECK: one blink in the wind; the door moves only with the hand on it.

SHOT 29  81.75-83.95 s  (no line; footsteps above)
STORY: two taped men breathing; the steps above stop and the guard holds his breath.
WHERE: basement. GUARD [0.35,4.55] head 275 at x 280 -> 675 at x 540; GUARD2 [1.25,4.10] soft background RIGHT, head 182 at x 846,
  leaves the frame during the push (Departure D2: the geometry puts him right; the design says left).
  floorG(K, { g1: { q: 0.4, e: { tape:1, mouth:"pant" -> "tight" at the stop, turn: 0.4, sweat: 0.3, damp: 1 }, tilt: 6 }, g2: { e: { tape:1, mouth:"pant", turn:-0.4 } } }).
ACTING: breathing out of step (GUARD breathP 2.4, GUARD2 3.1); footsteps stop at 0.8 s (82.55): GUARD's breath stops mid in-breath
  and is held to the end, head rises 6 deg and turns 0.2 (ear to the ceiling); GUARD2's head turns toward the stairs 1.0-1.5 s.
CAMERA: over.cam = mv({C:[-0.70,0.95,3.85], T:[0.70,0.86,4.40], f3:1250}, {C:[-0.05,0.90,4.30], T:[0.35,0.86,4.55], f3:1300}, ease(t/2.2)).
LIGHT/LOOK: basement; BASE grade.
SOUND: hk-steps-above 81.75-82.55 (PENDING); gh-boiler bed; P12 from 81.75.
REF: cast-in-sets-v2 cell 29 (fixed: GUARD2 no longer at the lens).
NOT: nothing else happens; no music hit at the stop.
CHECK: GUARD2 never nearer than GUARD (head <= 190 px); GUARD head reaches >= 650 px.

SHOT 30a  83.95-85.15 s  (no line)
STORY: a beam comes down the stairs, then the cops' boots on the last steps.
WHERE: basement, camera behind the back wall. Stairs top (638,715), bottom step (409,1269). GUARD2's back of head mid-frame (665,1055).
  COP_T walks down the last two treads 0.5-1.2 s (stairs: HAVE.stairs; fallback: boots only, cropped at the knee by the frame's
  bottom-left, planting on tread tops y 0.38 and 0.19 at z 2.57 and 2.79).
ACTING: beam (lib torch) sweeps down the stairs 0.0-0.6 s; boots: heel-first plants at 0.70 and 1.05 s.
PROPS: maglite (COP_T, on).
CAMERA: over.cam = { C:[0.80,1.00,5.90], T:[1.90,1.10,2.90], f3:1150 } (fixed; behind the wall, culled by lit()).
LIGHT/LOOK: basement torch 1, glare 1.  SOUND: gh-marble 84.45, 84.85; P12 cello cut 83.95.
REF: DESIGN-PEOPLE 8 row 30 (arrival).  NOT: no full cop face here.
CHECK: each boot rests on a tread top (<= 4 px) when planted; the last step shown (B5).

SHOT 30b  85.15-86.90 s  (L29 COP_S "You guys comfortable?" 85.70)
STORY: the cops lean down over the two taped guards; the tall one shines the light in.
BEFORE NEXT BEAT: the mouth corner lifts 0.4 s after the line.
WHERE: basement, low behind the guards. GUARD back 267 px at (964,1228); GUARD2 back 206 px at (215,1178) (both readable).
  COP_S [1.05,3.45] lean 0 -> 38 (0.0-0.9 s), head ~151 -> ~175 at x 405; COP_T [0.40,3.55] lean 0 -> 30, head 168 at x 765.
  Cap tops 554-652. Draw far to near: COP_T, COP_S, GUARD2, GUARD.
LOOKS: COP_S at the guards; COP_T's light into GUARD's face.
ACTING: both come down from the hips 0.0-0.9 s; COP_S hands on his knees (palm), head tilt 10 right, speaks; one mouth corner lifts
  0.02 hh at 1.42-1.82 s. COP_T raises the flashlight beside his cap 0.5-0.9 s. GUARD turns away from the light 0.4 over 0.9-1.4 s.
PROPS: COP_T right: maglite hold at ear height; left: canvas roll under the arm (P.canvasRoll). COP_S: no prop.
CAMERA: over.cam = mv({C:[0.80,1.10,6.10], T:[0.80,1.25,3.40], f3:1400}, {C:[0.80,1.10,6.10], T:[0.80,1.25,3.40], f3:1550}, ease(t/1.75)).
LIGHT/LOOK: basement torch 1, glare 1, dim 0.09; BASE grade.
SOUND: gh-boiler bed; P12 trumpet after "comfortable?" 86.6.
REF: cast-in-sets-v2 cell 30 (fixed: heads in frame, both guards).
NOT: heads never touch (80 px between caps); no teeth.
CHECK: cap tops >= 520; both guards' heads fully inside the frame.

SHOT 31a  86.90-88.14 s  (L30 "They took the camera tapes." tapes 87.49)
STORY: a glove ejects the security tape and takes it.
WHERE: office CAMS 31a (eject ease(t/1.2)).
ACTING: thumb on eject 0.0-0.15 s; the cassette rises with the lib; grip on its end from 0.6, draws out right 0.6-1.2 s.
PROPS: gloveArm({edge:"right", at:0.6, pose:"thumb" -> "grip", handPx:240}).  CAMERA: CAMS 31a.  LIGHT/LOOK: office lift 0.18.
SOUND: gh-vhs 87.05; P13 from 86.90.  REF: DESIGN-PEOPLE 8 row 31.
NOT: the cassette never moves without the glove after 0.6 s.  CHECK: glove on the cassette within 6 px.

SHOT 31b  88.14-89.00 s  (L30 "And left the Manet's")
STORY: the other glove tears off the alarm printout.
WHERE: office CAMS 31b. With HAVE.tear: tear = ease((t-0.2)/0.3). Fallback: the glove pinches the hanging end and pulls it taut only.
PROPS: gloveArm({edge:"left", at:0.55, pose:"pinch" -> "grip", handPx:240}).  CAMERA: CAMS 31b.
SOUND: gh-paper 88.45.  REF: DESIGN-PEOPLE 8 row 31.  NOT: as 31a.  CHECK: tear done by 0.5 s.

SHOT 31c  89.00-91.45 s  (L30 "...empty frame on the security chief's desk." frame 89.32, desk 90.79)
STORY: the Manet's empty frame lies on the chief's desk as a torch passes.
WHERE: office CAMS 31c (torchPass 1), the frame at [0.7,0.745,2.95]. No person.
CAMERA: CAMS 31c, u = ease(t/2.45).  LIGHT/LOOK: dim 0.16.  SOUND: P13.
REF: DESIGN-SETS 31.  NOT: no person.  CHECK: the torch pass crosses the frame.

SHOT 32a  91.45-92.86 s  (L31 "At two forty-five," two 91.71)
STORY: the two walk to their car carrying rolled canvases.
WHERE: street CAMS 32a (hatch 1, rolls 1). COP_T [-0.9,-2.6] head 98, COP_S [-1.5,-2.6] head 84: silhouettes, street rim.
ACTING: profile walk 1.6 steps/s; COP_S looks back once at the museum 0.6-0.9 s.
PROPS: COP_T two rolls on the right shoulder; COP_S one roll under the left arm.
CAMERA: CAMS 32a.  LIGHT/LOOK: street lift 0.14; { mode: "street" }.  SOUND: P13 tick out 91.45.
REF: DESIGN-PEOPLE 8 row 32.  NOT: no running.  CHECK: feet planted.

SHOT 32b  92.86-94.40 s  (L31 "...they drove away." away 93.29)
STORY: the car pulls away; taillights.
WHERE: street CAMS 32b (go u, exhaust 1). No person visible (inside the car).
CAMERA: CAMS 32b, u = ease(t/1.54).  SOUND: gh-cardrive 92.70; P13 piano on the taillights 92.86.
REF: DESIGN-SETS 32.  NOT: no plate text.  CHECK: the car moves from t 0.

SHOT 33a  94.40-96.44 s  (L32 "In the morning, the guards were found" morning 94.66)
STORY: morning: a third guard comes down the stairs in warm daylight and stops dead.
WHERE: basement morning: over { morning:1, topDoor:1, mTorch:1 }. MORNING on the stairs: tread 5 (y 1.14, z 1.69) -> tread 2
  (y 0.57, z 2.35) at 2.6 steps/s, arriving at t 1.15, x 2.35; head ~105 at ~(431,~740). Door lit warm at (788,~700).
  GUARD2 foreground lower left, back, head 250 at (300,1689). GUARD out of frame (he is 33c).
  Feet on tread tops: tread i top y = 0.19(i+1), centre z = 2.9 - (i+0.5)*0.22 (HAVE.stairs; fallback: MORNING placed with y = tread top,
  stepping between tread centres with a 0.12 s hop, feet never below the tread top).
LOOKS: MORNING at the guards from 1.15 s.
ACTING: dead stop at 1.15 s; keys slip from the left hand 1.20-1.50 (fall to the tread); left hand stays half raised (open).
  GUARD2 sags sideways against the bench from 1.3 s, chest heaving.
PROPS: MORNING right: maglite hold at chest; left: key ring (HAVE.keyRing; fallback: an open hand, no keys).
CAMERA: over.cam = mv({C:[0.40,1.90,4.90], T:[2.10,1.60,2.30], f3:1200}, {C:[0.40,1.90,4.90], T:[2.10,1.60,2.30], f3:1300}, ease(t/2.04)).
LIGHT/LOOK: basement morning; MORNING { mode: "morning", pool: [2.3,1.4,2.0,2.5] }; guards BASE.
SOUND: ax-bell 94.40 (PENDING); gh-marble 94.55, 94.93, 95.31; P13 violin tremolo 94.40.
REF: DESIGN-PEOPLE 8 row 33 (fixed: ON the stairs; the warm top door).
NOT: no smile; no fall.
CHECK: each foot on a tread top (<= 4 px) when planted; the last step shown.

SHOT 33c  96.44-97.97 s  (L32 "...still taped to the pipe." pipe 97.18)
STORY: the guard's taped face in the warm beam: he flinches, then hears different steps and his mouth falls open.
WHERE: basement morning close: GH.shot("14", u, t, { morning:1, topDoor:1, mTorch:1, cam }), cam as shot 14 at its END framing
  ({C:[0.40,0.97,3.98], T:[0.40,0.92,4.55], f3:1550}) fixed. GUARD as shot 14 (headY 0.99 helper not needed), head ~600.
ACTING: flinch 0.0-0.2 s (shoulders up, face away 0.4); head comes round 0.6-1.0 s; mouth tight -> gasp at 1.0 -> pant at 1.3.
PROPS: none.  LIGHT/LOOK: { mode: "morning", pool: [2.3,1.4,2.0,2.5] }.  SOUND: P13.
REF: DESIGN-PEOPLE 8 row 33 (GUARD part, new framing D1).  NOT: no tears.
CHECK: eyes region (tape) below 640; flinch onset between 0.0 and 0.3 s.

SHOT 33b  97.97-99.90 s  (L32 "The walls upstairs: empty." empty 98.94)
STORY: the Dutch Room in daylight: empty frames.
WHERE: dutch morning CAMS 33b, no person. A 0.2 s whip blur on entry (0.0-0.2 s, horizontal motion-blur filter stdDeviation 30 -> 0).
CAMERA: CAMS 33b, u = ease(t/1.93).  SOUND: P13 A5 harmonic on "empty" 98.94.
REF: DESIGN-SETS 33.  NOT: no person.  CHECK: blur gone by 0.2 s.

SHOT 35  99.90-104.55 s  (L34 "The FBI says it knows who the two men were. Both are dead." both 102.73, dead 103.86)
STORY: the two shadow men stand still in the rain and become two gravestones.
WHERE: graves CAMS 35, one push (the only shot over 2.5 s: STORY "one push, no cut", Departure D4). COP_T [-0.55,3.05] (head 66 -> 103),
  COP_S [0.65,3.35] (58 -> 89): flat #141a30 shadows, cold rim one side, no faces; drawn while u < 0.7 (lib marks), faded by the lib fade.
ACTING: jacket hems and breath move 0.0-1.0 s, then still; the dissolve into the stones from u 0.18 (lib fade).
PROPS: none; arms hang, hands open.  CAMERA: CAMS 35, u = ease(t/4.65).  LIGHT/LOOK: graves lift 0.1.
SOUND: gh-rain 99.90-104.55; P14 from 99.90, rain space after "dead" 103.86.
REF: DESIGN-PEOPLE 8 row 35.  NOT: no names on the stones.
CHECK: the outlines line up with the stones at the dissolve; real motion in every second (push + rain).

SHOT 35b  104.55-106.90 s  (L28 "The guard always said he had nothing to do with it." nothing 105.57)
STORY: the guard, older now, slowly shakes his head.
WHERE: plain (CAMS 35b). The sheet's 35b cell, older 1, head 720, centre (540,980), key light from HIS RIGHT = screen LEFT:
  with HAVE.keyX: over { keyX: 180 }; people grade pool at screen (180,800) r 800 (both cases).
ACTING: breath in at 0.2 s; e.turn 0.15 -> -0.15 -> 0.2 -> 0.1 in two slow swings over 0.4-2.2 s, ponytail late; lower lip presses once
  at 1.2 s; one slow blink at 2.1 s.
CAMERA: CAMS 35b, u = ease(t/2.35).  LIGHT/LOOK: plain; fallback without keyX: the set's pool stays right, the board adds a
  #0a1020 0.35 multiply rect over x 540-1080 (the far half in shade).
SOUND: P14 F-major piano 104.55.  REF: cast-in-sets-v2 cell 35b (fixed: lit from his right).
NOT: no anger, no tears, no "half" mouth.  CHECK: the lit side of the face is screen left (mean luminance left half > right half).

SHOT 36a  106.90-109.18 s  (L35 "Not one painting has ever been found." found 108.41)
STORY: the Dutch Room today, visitors' poster beside the empty frames.
WHERE: dutch today CAMS 36a (poster 1), no person.
CAMERA: CAMS 36a, u = ease(t/2.28).  SOUND: P15 from 106.90.  REF: DESIGN-SETS 36.  NOT: no readable poster text.
CHECK: push visible from 0.3 s.

SHOT 36b  109.18-111.17 s  (L35 "Remember the reward they promised?" reward 109.82)
STORY: callback: the cop's mouth at the taped guard's ear, the promise again.
WHERE: draw shot 14 exactly (set, people, camera) at shot-14 local time t14 = 1.96 + 0.25 * (t - 0.64), i.e. 1.80 -> 2.30, a 4x slow
  replay whose "reward" head lift (shot 14 local 1.96 = board 32.26) lands on 109.82 here; P.setTime(30.30 + t14). COP_S draws back
  as in 14. No veil, no memory grade (Departure D8).
SOUND: P15.  REF: shot 14.  NOT: no new drawing.  CHECK: the frame matches shot 14 frames (same layout) and the lift lands on 109.82.

SHOT 36c  111.17-112.65 s  (L35 "Today it's ten million dollars..." ten 111.84, million 112.03)
STORY: the push to the reward poster.
WHERE: dutch today CAMS 36b (the lib's second poster push), no person.
CAMERA: CAMS 36b, u = ease(t/1.48).  SOUND: P15 hole 111.84-112.50 (full mix silence under "ten million": music only).
REF: DESIGN-SETS 36.  NOT: no digits drawn.  CHECK: the poster grows.

SHOT 36d  112.65-114.45 s  (L35 "...for whoever finds them." them 113.79)
STORY: the poster close: the empty frames' photos on it.
WHERE: dutch today over { poster: 1 }, poster ~761x1095.
CAMERA: GH.shot("36b", 1, t, { cam: mv({C:[-2.55,1.40,6.60], T:[-2.70,1.33,7.60], f3:1300}, {C:[-2.60,1.36,6.75], T:[-2.70,1.33,7.60], f3:1350}, ease(t/1.8)) }).
SOUND: P15.  REF: new framing (D1).  NOT: no lettering.  CHECK: poster >= 700 px wide, centred within 60 px.

SHOT 37a  114.45-115.98 s  (L36 "And Isabella Gardner's will says" Isabella 114.71)
STORY: Isabella's portrait in its room.
WHERE: isabella CAMS 37a; ISABELLA drawn as the sheet's 37 cell (clipped to the canvas), candle 0 -> 0.5 over the shot.
CAMERA: CAMS 37a, u = ease(t/1.53).  SOUND: P15 portrait waltz 114.45.  REF: DESIGN-PEOPLE 6.
NOT: she never moves (the painting).  CHECK: canvas fully in frame.

SHOT 37b  115.98-118.33 s  (L36 "...nothing in her museum may ever be moved." moved 117.66)
STORY: the push into her eyes; candlelight climbs to her face.
WHERE: isabella, ISABELLA as 37a, e.candle 0.5 -> 1.0 over 0.0-1.6 s.
CAMERA: over.cam = mv({C:[0.15,2.10,2.00], T:[0,2.20,4.0], f3:1400}, {C:[0.10,2.45,2.75], T:[0,2.52,4.0], f3:1500}, ease(t/2.35)).
  Head 183 -> ~315 px (1210 px per metre at the end).
LIGHT/LOOK: isabella lift 0.12, draft 1 (lib).  SOUND: P15.  REF: cast-in-sets-v2 cell 37 (fixed: head >= 300).
NOT: no living motion of the figure.  CHECK: head >= 300 px at the end; eyes below 640.

SHOT 38a  118.33-120.48 s  (L37 "So the empty frames still hang there..." empty 119.05)
STORY: the empty Storm frame today, a torch passing.
WHERE: dutch today CAMS 38, u = 0.5 * ease(t/2.15); stir 0.6, torch pass (lib pools).
SOUND: P15 A5 at 118.33.  REF: DESIGN-SETS 38.  NOT: no person.  CHECK: torch pass crosses the frame.

SHOT 38b  120.48-122.34 s  (L37 "...waiting." 121.17)
STORY: closer on the empty frame; the sensor blinks once; black.
WHERE: dutch today, GH.shot("38", 0.5 + 0.5 * ease(t/1.56), t + 2.15, { blink: (t + 120.48 >= 121.86 && t + 120.48 < 122.04) ? 1 : 0 }).
  From 122.04 a full black rect (no fade).
SOUND: gh-beep 121.86; P15 cut on the beep, full-mix gap after "waiting".
REF: DESIGN-SETS 38.  NOT: no fade-out, no end card.
CHECK: one blink (121.86-122.04), then black to DUR.
```

## 6. MISSING in the libs (the board reads `HAVE`; lib owner adds them)

```js
const HAVE = { gloveArm: !!P.gloveArm, canvasLift: false, keyX: false, stairs: false, etchOff: false, eagleOff: false,
  tear: false, cinderCull: true, headphones: false, keyRing: false };   // the lib owner flips each to true when it lands
```

| # | API (exact signature) | shots | fallback in the board until HAVE |
|---|---|---|---|
| 1 | `P.gloveArm({ edge, at, wrist:[x,y], elbow?:[x,y], pose:"open"|"grip"|"pinch"|"palm"|"hold"|"thumb", handPx, rot, who:"cop_s"|"cop_t", bar?:{d,fill} })` -> svg, calls `logArm`; plus `o.hand(x, y, rot, s)` callbacks in `GH.walletClose` and `GH.tapePOV` | 11, 13, 17a/b, 18a/c/e, 20, 21c, 23a/b, 31a/b | `P.arm` with glove colour and navy sleeve (section 2) |
| 2 | `dutch3` option `canvasLift: 0..1` (liftedCanvas centre y 0.70 -> 1.00 + band phase) | 18a, 18c, 18e | canvas static, gloves tighten only |
| 3 | `plain3` option `keyX: px` (default 900; gradient and rim mirror) | 35b | right-half shade rect |
| 4 | `P.cast` option `stairs: { rise: 0.19, run: 0.22, dir: -1 }` (walk phase plants feet on tread tops) | 30a, 33a | stepped placement, 0.12 s hop |
| 5 | `dutch3` option `etchOff: [dx, dy, dz]` | 21c | glove pinches, no lift |
| 6 | `gallery3` option `eagleOff: true` (hide the pole eagle; the board draws `GH.props.eagle({snap:1})` in the palm) | 23b | glove stays on the snapped eagle |
| 7 | `office3` option `tear: 0..1` (printout torn along the bar) | 31b | taut pull only |
| 8 | `lobby3`: cull cinder lines on walls facing away (as `lit()`) | 10 | if lines cross faces: HAVE.cinderCull = false and draw the wall-cheat veil (a #0a1020 0.5 rect over the wall area behind the heads) |
| 9 | `P.cast` option `e.headphones: 1` (band + 2 pads round the neck) | 27a, 27b | none drawn |
| 10 | `GH.props.keyRing({ drop: 0..1 })` | 33a | open hand, no keys |

## 7. Departures from the design sheets (each with its reason)

- D1 new framings 3c, 4b, 16b, 24b, 33c, 36d: the 2.5 s framing rule; each keeps the story beat of its parent shot.
- D2 shot 29: GUARD2 soft in the background RIGHT (the basement geometry leaves no left placement without the lens).
- D3 shot 8: no COP_S; COP_T holds and cuffs (a third pair of arms crowded the medium shot).
- D4 shot 35: 4.65 s single push (STORY "one push, no cut"); a fallback cut at 102.20 to the CAMS 35 end framing is the director's call only.
- D5 shot 2: the CAMS marks swapped so COP_S is in first and COP_T last (he closes the door in 3a).
- D6 shot 3a: COP_T's right glove on the door, not the left (the right is the one nearer the door).
- D7 shot 8: a medium shot, no feet, on purpose.
- D8 shot 36b: a callback that re-uses shot 14's drawing (no veil) on "Remember the reward they promised?".
- D9 shot 16a: GUARD2 left out (at the lens in this camera); he gets his own cut in 18d.
- D10 shot 33a: GUARD moved to 33c (no single framing holds MORNING on the stairs and both guards at readable size).

## 8. Board-level checks (builder runs; all must pass before the draft is sent)

1. `node -e 'import("./storyboards/series/crime/heist/heist.mjs").then(s=>console.log(s.DUR, s.TIMELINE.length, s.OPENING_OK))'` -> `122.34 66 true`; line table of section 1 matches to 0.01 s.
2. `node tools/svg2d/armcheck.mjs storyboards/series/crime/heist/heist.mjs --lib tools/svg2d/lib/crime-heist-people.mjs` and `headcheck.mjs` (same args): no FAIL.
3. `node storyboards/series/crime/heist/gh-render.mjs x --stills shots --dir out/heist-stills` -> 66 stills; contact sheet; phone sheet (270x480).
4. Draft: `bash storyboards/series/crime/heist/gh-make.sh`; then `node tools/svg2d/precheck.mjs --scene storyboards/series/crime/heist/heist.mjs --video out/heist-draft/final-1x.mp4 --lib tools/svg2d/lib/crime-heist-people.mjs` -> no FAIL.
5. Strips: `node tools/svg2d/strips.mjs storyboards/series/crime/heist/heist.mjs out/heist-draft/final-1x.mp4 out/heist-strips --fps 12`; every block's CHECK read there.
6. Report (<= 30 lines): per shot OK / OPEN (why) / ASKED; strip and sheet paths; precheck result; which HAVE switches were false.
