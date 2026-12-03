# Banco Río heist: people design spec (Fable 5.2, 3 Dec 2026; draft 2, matched to Sol's sheets)

For the builder: type this as written. Where a number is given, use it; do not restyle. Sets, props, cameras and light
are Opus's (DESIGN-SETS); this file owns every body, face, hand, piece of clothing, pose, the acting, and ONE prop: the
toy pistol (section 9). Story: `STORY.md` v1b (locked). Shot numbers below are STORY's.
**The target is Sol's three painted sheets** in `/mnt/project-files/videos/old-cartoon/crime-heist-2/design/`:
`sol-talker.png`, `sol-wig.png`, `sol-teller.png` (each: a turnaround front / 3/4 / profile / back, and three panels).
They are reference only: every shape is redrawn in code, no AI image in the video. No lettering anywhere.
**Status: draft 2.** Sections 0-4, 6, 7 rewritten to the sheets, 11 (missing poses) new, 5 trimmed (four poses moved to
11), 10 updated. Sections 8 and 9 kept: only rows 1, 2, 4, 5, 5b, 6, 7, 9, 10, 12, 15, 19, 20, 21, 23, 25, 33, 34, 35
and the pistol's size line, body colour and the revolver line changed.

**Director's decisions on top of the sheets (3 Dec; they win over the sheets).**
1. TALKER: the sheet's build, suit, hair and pose language, but he must read as real danger: colder eyes (lids lowered
   a little, the smile never reaches the eyes, no friendly crinkle); the dark-brown leather gloves must read as GLOVES
   (a visible cuff edge + a seam line, darker than any skin); no hand in a pocket in any shot.
2. WIG: exactly the sheet, except that the wig sits CROOKED: rotated 6 degrees and shifted so his own black hair shows
   at ONE temple only.
3. TELLER: exactly the sheet.
4. Everyone else: restyled to the same look (proportions, eye, line, shade).
5. Shade on a face = one darker flat tone with a SOFT edge, never a hard 50/50 split. The Talker sheet's face panels
   show a hard split down the nose: not copied.
Also not copied from any sheet: the five-finger hands (Jonny's hands rule below stays).

**This file against the others.** Where FABLE-CHECK's people items (1, 2, 4-8, 13) differ from this file, this file
wins (it is later and matched to the sheets); fixes carried over are cited by item number. Where SHOT-SPEC differs on
staging, timing or camera, SHOT-SPEC wins; this file owns look, hands and faces. Five SHOT-SPEC lines the sheets
change (the director confirms; default = this file):
(a) 5b / 6: the sheet's apron has NO pocket: the hand is under the apron's side edge, the revolver goes behind the bib.
(b) 5b: the Wig's "`e.brim` with eyes inside it" = the sheet's eye band with two glints, no eyes.
(c) 12A / 19A, MISSING 1: "right ankle onto the left knee, sole to camera" = the sheet's knee over knee, no sole.
(d) 15: the sweat drop is cut (not on the sheet; `docs/rules/story.md`: no reaction symbols).
(e) 25: "phone at her left ear, right hand cupped" = the sheet: phone upright in the RIGHT hand in front of her mouth,
    the LEFT hand (the watch) cupped beside it.

**Colours are read by eye.** Every hex in the colour tables of sections 1-3 was read from the sheets by eye (this pass
had no pixel sampler). Before building, sample each named spot (9 x 9 px mean on the flat fill, away from lines and
paper grain). Where a sample differs from the table by more than 8 in any channel, the SAMPLE wins and its shade tone
is recomputed with the mix in section 0. Proportions were measured by eye too: the overlay of section 7.0 decides.

## 0. Shared rig

**Where the code goes.** New file `tools/svg2d/lib/crime-heist-rio-people.mjs` (people only; one owner per file). Copy
the PEOPLE kit of `tools/svg2d/lib/crime-villisca.mjs` unchanged and build on it; do not edit crime-villisca.mjs. Parts
to copy (find with `node tools/svg2d/apiindex.mjs tools/svg2d/lib/crime-villisca.mjs`): `idle`, `lifeE`, the head kit
(`HD`, hair, `hatF`, `eyeF`, `browF`, `mouthF`, `mousF`, `headL` / `headF` / `headBackL` / `headSideL`), the people block
(`MPP`, `simpleHand`, `arm`, `ik2`, `armS`, `fig`, `figGeo`, `W_`, `cast`, `sideFig`, `turnaround`), `glove`. Keep
`attachedArm` / `attachedNeck` from `tools/svg2d/lib/limbs.mjs` and the head-check collector (`HC`). If
`tools/svg2d/lib/crime-heist-people.mjs` (Gardner) is on main by build time, copy its `e.brim`, `gloved`, `lean`,
`e.press`, `"crop"` and `"curl"` from there instead of writing them again. Deterministic: `h2()` seeds, clip time.

**Units.** Card px as in `fig()`: feet at y 0, y up negative, `H` = floor to the SKULL crown (no hair, wig or hat),
`bw` shoulder width, head half-sizes `hw` / `hh`; head height chin to skull crown = 2.05 hh. A size in section 8 is
**head px** (chin to crown, no hat, in the 1080x1920 frame, the MINIMUM). Views: `q` 0 front, +-0.7 true 3/4 (default
for acting), `sideFig` profile, `back`.

**Proportions: three sheet builds** (replaces "every adult 6.3 heads, legs 50 %"). Heights are from the floor.
| build | sheet | H : head | hw : hh | `bw` | waist | hips | shoulder line | crotch = leg length | wrist | fingertips | knee | neck |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| slim man | Talker | 6.0 | 0.72 | 0.232 H | 0.185 H | 0.20 H | 0.79 H | 0.45 H | 0.46 H | 0.39 H | 0.24 H | 0.035 H showing, `neckK` 0.54 |
| heavy man | Wig | 5.6 | 0.77 | 0.35 H | 0.33 H | 0.31 H | 0.80 H | 0.42 H | 0.48 H | 0.36 H | 0.22 H | 0.015 H showing, `neckK` 0.92 |
| woman | Teller | 6.5 | 0.73 | 0.21 H | 0.133 H | 0.19 H | 0.805 H | 0.457 H | 0.48 H | 0.39 H | 0.25 H | 0.04 H showing, `neckK` 0.40 |
With hair they read as on the sheets: Talker 5.7 heads (hair +0.15 hh), Wig 5.2 (wig +0.22 hh), Teller 6.3 (hair
+0.08 hh). Bones: upper arm = forearm = 0.165 H (heavy 0.16 H), +-3 % in every pose. The open simple hand is 0.09 H
long x 0.05 H wide (woman 0.085 x 0.042). Every neck joins the shoulders with a trapezius curve, never a peg.

**Views and stance (FABLE-CHECK item 8, carried over).** True 3/4 (q +-0.7): far shoulder 70 % of the near one, chest
turned 35 degrees, far arm half behind the trunk, far leg overlapped 30 %, tie / lapels / badge / neckerchief knot
shifted 0.18 bw to the far side. Side view: chest depth 0.62 x the front width (Wig 0.80), waist 0.55 (Wig 0.85: a
barrel), elbow 15 degrees. A hand at the head keeps the elbow BELOW the shoulder line. Each character's stance is in
its section. Pass: the black-fills of front, 3/4 and side differ at 360 px.

**Heads are not eggs.** Talker: a long oval, widest at the cheekbones, tapering to a rounded chin 0.30 hw wide.
Wig: a block, the jaw as wide as the cheekbones, a flat chin 0.7 hw wide, corners r 0.25 hw. Teller: a soft heart,
wide cheeks, a small rounded chin 0.22 hw, a high forehead. Features above the chin, in head heights: eye line 0.50
(Teller 0.45), nose tip 0.30 (Teller 0.27), mouth 0.20 (Teller 0.17). Ears: a C with one inner curve, top at the
brow line, bottom at the nose tip.

**The sheet eye (one construction for every face that has eyes).**
- White: an oval, fill `#f6efe4`, outlined all round: upper lid line = contour weight, lower lid line = 0.5 x.
- Size: men 0.43 hw wide x 0.70 of that high; women 0.48 hw x 0.88 (the Teller alone 0.50 hw); `age: 2` 0.38 hw.
  Eye centres 0.88 hw apart: one eye-width of skin between the inner corners.
- Iris: a flat disc, diameter 0.82 x the eye's height, with a ring line (0.4 x contour, the iris colour x 0.6); pupil
  `#1a1210`, 0.5 x the iris; ONE white catch-light, r 0.2 x the iris radius, upper key side, half on the pupil. Neutral:
  the iris touches the upper lid and leaves a 6 % gap to the lower. No second highlight, gradient, lid colour or socket
  shading (v2 has a heavy lid bar and a shaded socket on eyes of about 0.30 hw: replace).
- Brows: one tapered stroke in the hair colour. Men: 1.3 x contour, 0.5 hw long, 0.20 hh above the eye centre.
  Women: 0.8 x contour, 0.45 hw long, arched, 0.24 hh above. Lashes: women only, 3 ticks of 0.06 hw at the outer corner.
- Nose: one line. Men: a hook 0.28 hh tall (bridge side, tip, one nostril tick). Women: a 0.10 hh tick at the tip.
- Mouth: one line, 0.5 hw (men) / 0.32 hw (women), a corner tick each side; a 0.12 hw lower-lip line on women at head
  300 px+. No lip colour on anyone.

**Line.** Ink `#2c1c18` (warm dark brown: never black, never purple). Contour px = 2 + 0.008 x head px in the frame:
3 px at a 120 px head, 4.5 at 300, 6 at 500 (v2: about 7.5 px, black, at 450: too heavy). Inner lines (features,
lapels, pockets, buttons, the hand's lobes) 0.7 x. Fold lines and hair strands 0.5 x, tapering to a point at the free
end; at most 6 fold lines on a garment in a full figure. One even width, round caps and joins, no swelling, no sketch
doubles. On fills darker than `#40384a`, inner lines use `#120c0e`.

**Fill and shade** (replaces `dkOf` = `mix(col, "#1a1440", 0.42)`). Flat fills, ONE shade tone per colour:
skin `mix(sk, "#4a2a1e", 0.35)`; cloth, hair and props `mix(col, "#2c1c18", 0.22)`.
- Where shade goes: (a) one form on another: chin on neck (a crescent 0.12 hh deep, on EVERY head), collar on shirt,
  jacket hem on trousers, bib on T-shirt, sleeve opening on the arm; (b) the far arm and far leg in 3/4 views; (c) a
  face's side light (`e.half`) or cap shade (`e.brim`). The sheets leave cloth almost unshaded: at most 20 % of a
  garment; when in doubt leave it flat and let the fold lines work.
- Edges: crisp on cloth; **soft on skin, always**: a band 0.08 hw wide (0.10 on `e.half`) over which the tone falls to
  nothing (a blur of that width, or 3 steps).
- A face's side shade covers 15-40 % of the face and follows the form: hairline, far side of the brow ridge, round the
  eye socket, down the FAR side of the nose (the nose stays lit), past the mouth corner to the jaw; recomputed from
  `e.turn`; no straight run over 0.2 hh; never down the nose ridge. Eyes inside it stay eyes: white
  `mix("#f6efe4", tone, 0.55)`, iris, pupil, the catch-light. (FABLE-CHECK item 4, with the sheets' warm tone.)
- No highlight shapes on skin or cloth. Highlights only on leather gloves, polished shoes, the pistol, the Talker's
  hair streaks, glasses and goggles; and, the one cloth exception, ONE shape per form on the black special forces
  and the silhouettes.
- Blush: women only, two soft ovals `#e79c8c` at 30 %, 0.34 hw wide. Men none.
- The sheets' paper grain and vignette belong to the frame grade (Opus), not to the people.

**Three light states (Opus grades the frame; these are the people-side numbers).**
| state | shots | figure colours | rim line on every figure (3 px in frame, 9 px in shots 1, 2, 9; light side) |
|---|---|---|---|
| NOON | 5-7, 10, 12-22 inside | the hex values in this file as written | none; a soft `#fff4d6` top light on hair and shoulders |
| EVENING | 23, 24 | `mix(col, "#e8843c", 0.22)` | `#ffb469` |
| NIGHT | 1, 3, 8, 9, 25-32, 37-41 | `mix(col, "#16204a", 0.45)` | police light: `#ff4a3c` on one side AND `#3c6cff` on the other, the two swapping sides every 0.42 s (hard swap, 2-frame cross); kitchen (37, 38): `#e8a860` one side only |
| FLASHBACK | 33-36 | `mix(col, "#2f6f7a", 0.38)` (cool teal), then as NIGHT rules | `#9fd6d0`; shot 35 adds the police swap through the grate |
Night never turns a person black: every dark figure keeps its rim on cap / hair, shoulder, sleeve and trouser edge.
Worked NIGHT values: Talker suit `#5a5c6e`, his skin `#88736f`, Wig apron `#8d8c94`, wig hair `#836b4b`, Planner jacket
`#3e464d`, Teller blouse `#8e8d94`, her scarf `#245464`, her skin `#8e7c7c`. Frame 0 and shots 8-9 are in the story's
hook light: red-blue through the glass although the clock says noon; use NIGHT rims but figure colours at mix 0.25.
The Talker sheet's window panel is the picture of that light on a person: the rim sits INSIDE the contour with a soft
inner edge, red on one side and blue on the other, and the skin keeps its value (no red or blue face).

**New rig parts (all opt-in; defaults keep the Villisca pictures).**
| name | what | spec in |
|---|---|---|
| hair `"slick"`, `"wig"`, `"tie"`, `"crop"`, `"curl"`, `"bob"`, `"thin"`, `"clip"` | the Talker's combed-back quiff; the crooked bowl wig WITH its eye band and glints; the Teller's low ponytail + loose strand; short; tight curls; chin bob; bald crown; twisted up in a claw clip | 1-7 |
| `hat: "ball"` (+ `back: true`), `"helmet"`, `"eod"` | ball cap (peak forward or backward); assault helmet with goggles; bomb-suit helmet | 2, 6 |
| `e.half` -1..1 | the side-light shade on a face (shade rule above): sign = side (+ far, - near), size = the tone's opacity | 1 |
| `e.brim` 0..1 | the shade under a cap peak (Planner, police): the same tone from the peak's own curve to the lower-lid line, soft over 0.12 hh, eyes inside; value = opacity. Ignored on the Wig: his band is part of hair `"wig"` | 2, 6 |
| `e.glint` 0..1 | the Wig's two glints only (1 = as the sheet, 0 = a blink). Nobody else has glints: they have eyes | 2 |
| mouths `"actor"`, `"shout"`, `"whisper"`, `"hard"` | closed stage smile; the Wig's shout; lips barely open; pressed line, corners down | 1, 3, 7 |
| `gloved: "leather" | "latex" | "work" | "tac"` on an arm | hand in glove colour + that glove's cuff (leather: edge band + thumb seam + sheen; latex: rolled ring) | 1, 2, 6 |
| `e.press` | cheek flattened on the floor (draft 1's `e.sweat` is deleted: no sweat drops anywhere) | 3 |
| `belly` 0..1 | pregnancy: a round front form on trunk and dress | 4 |
| `pose: "prone" | "side" | "sitDesk" | "aim" | "crawl" | "boat"` | sections 5 and 11 |
| `lean` deg | torso rotation about the hips (-30..45); arm lengths never change | all |
| hand poses `"gun"`, `"phone"`, `"pin"`, `"squeeze"` | section 9 and below | |

**Hands (Jonny's rule; the sheets' five-finger hands are NOT copied).** Only the rig's simple hand: one silhouette, a
clear thumb, 3 rounded lobes, no knuckles, nails or creases, in the sheet's line weight and colours. Every hand sits
on an `armS` arm (two bones, bent elbow, one continuous sleeve). New poses:
`gun` = the `grip` fist round the pistol grip, thumb on the near side, the first lobe 0.25 palm longer and laid ALONG the
frame above the trigger guard (never on the trigger; this is how calm men hold guns) · `phone` = `grip` round a handset,
thumb in front · `pin` = thumb pressing flat on a point (travel 0.12 palm, lobe flattens 10 %) · `squeeze` = `gun` with
the first lobe curled into the guard and pulling 0.18 palm. A hand doing a shot's action is 150 px wide or more.

**Acting params (every person, the whole shot).** From `idle(seed)` / `lifeE`: `blink`, eye `dart`, `breath`, slow head
`turn` + `nod`, weight `shift`, `sway` / `sway2` (hair, cloth, cords, with a lag). Per shot: `q`, `tilt`, `lean`,
`e.turn`, `e.look`, `e.lid`, `e.brow` (+ worried, - frown), `e.shock`, `e.mouth`, arm targets, hand poses, `walk`.
A pose held over 1 s gets a second key. Talking mouths follow the syllables (2-3 frames per shape), never one O held.
Two people in one frame never share an expression or a blink frame.

**Three acting families (the film's contrast).**
- ROBBERS = **still and slow.** `still: true` (breath only, a rare slow blink, no eye darts, no weight shift) except the
  Talker (below). Each move is one ease in-out of 0.5-0.9 s, no overshoot, no bounce, then stillness. Heads tilt (5-12
  degrees), they do not nod. Guns are held low and level, never waved. No comic pose, no grin with teeth, no shrug, no
  hands thrown up, no tiptoe, no double take. Gloves on in every shot.
- HOSTAGES = **alive and afraid.** Full idle; `breathP` 2.0 s, `breathK` 1.6, darts twice as often, a 2 px shoulder
  tremble at 6 Hz that comes and goes (seeded 0.6 s bursts). They flinch 0.1 s AFTER a sound, never on it.
- POLICE = **busy.** Normal idle, quick purposeful moves (0.25-0.4 s), weight forward on the front foot, heads turning
  to each other; they are the only people who run.

## 1. THE TALKER (grey suit; the face of the film)

Read sentence: "a well-dressed man who is enjoying this far too calmly, and who would use the gun". Elegant, never a
clown, never a movie mobster. **Sheet: `sol-talker.png`** (turnaround; panels: face, at the window, on the desk phone).
Follow it for build, suit, hair and stance. Do NOT take from it: the hard split face, the round friendly eyes and high
arched brows, the hand in the trouser pocket, the five-finger gloves, the handset in the right hand (his right is the
gun hand: the story has the phone in the left).

**Against v2** (`people-sheet-v2.png`, `faces-v2.png`, judged at sheet size): shoulders about 0.28 H, boxed, with
shoulder tabs -> 0.232 H, sloped, no tabs; the jacket's details checked one by one against the sheet (two buttons,
flap pockets, 2 sleeve buttons, rounded hem); hair a black cap with grey bars -> the dark-brown quiff with 4 tapered
streaks; face shade a straight purple-grey half -> the warm tone on 40 %, following the form; gloves oversized with
finger lines -> hand x 1.06 with cuff band, thumb seam, sheen; `stage` an open grin -> talking shapes.

**`HD`.** hw 47, hh 65, a long oval with a rounded chin 0.30 hw (FABLE-CHECK item 5's "jaw 1.0, flat chin, cheekbone
arc, nose-to-mouth lines" is withdrawn: the sheet's face is smooth and the sheet wins), sk `#e6b78e`, no blush, no age
lines, **no lines at the eye corners at any smile**, iris `#3a241c` (the sheet's `#4a2e22` one step darker), nose 1.1
(straight, long, a small hooked tip), no moustache, hair `style: "slick"`, seed 72100. Shaved shadow: a flat
`mix(sk, "#6b4a3a", 0.10)` area over jaw and upper lip, plus up to 30 fine dots on the jaw at heads of 300 px+.
**Eyes (director: colder than the sheet).** The sheet eye at 0.43 hw, with: default lid 0.35 (the upper lid line
straight, covering the top third of the iris; the sheet shows 0); the lower lid FLAT in every face of his kit (a real
smile lifts the lower lid: his never does); catch-light r 0.15 x the iris radius (the cast has 0.2); brows = the
sheet's thin stroke with the arch halved (rise 0.03 hh, sheet 0.07) and set 0.18 hh above the eye centre (sheet 0.22),
level. No eye darts: his gaze moves in one slow slide and then holds.
**Hair `"slick"` (sheet).** Fill `#2a1c1a`. One combed-back mass with volume: over the forehead it rises 0.15 hh above
the skull (a low quiff, highest 0.2 hw in front of the crown), the sides lie at skull + 0.04 hw and bulge 0.06 hw
above the ears. Hairline: a widow's peak 0.10 hh lower than the temple corners, temples receding 0.14 hw; a short
squared sideburn to mid-ear; ears fully visible. Nape: one clean tapered edge 0.08 hh under the ear line (back view:
a straight cut with rounded corners; no notch). Profile: forehead, quiff, crown and back as one smooth arc, the back
of the head at skull + 0.05 hw. Highlights: 4 comb streaks `#5c4138`, each a tapered stroke 0.03 hh wide, fanning back
from the peak, two either side, sliding 0.1 hw with head turns; never a solid bar. Nothing falls forward; no `sway`.
**Body, `W_`.** H 800, bw 186 (was 208), `waistK` 0.80, `neckK` 0.54, legs 0.45 H, `kind: "pants"`. Stance (sheet):
upright, spine vertical, chin level, feet 0.12 H apart with toes 15 degrees out, weight 60 / 40 on the left leg, the
right knee soft (6 degrees). He turns his HEAD to people (up to 20 degrees off the chest line), not his body.
The gun arm hangs plumb, muzzle to the floor, 0.02 H clear of the thigh (all four sheet views).
**No hand in a pocket, in any shot** (the turnaround's pocket hand is a sheet pose only). A free hand hangs (elbow
5-10 degrees), rests on the desk, holds the briefcase or handset, or touches the tie knot or a cuff with two lobes.
**Suit (sheet).** Single-breasted, two buttons `#5f5a59` (r 0.006 H) at 0.638 H and 0.562 H: the top one fastened,
the lower open, the fronts parting 0.01 H below it; notch lapels 0.045 H wide, notch at 0.74 H; flap pockets at
0.57 H (0.07 H x 0.018 H); no breast pocket, no handkerchief; 2 buttons on each sleeve's back edge; a centre back
seam, no vent; hem at 0.468 H with front corners r 0.02 H; shoulders natural, slope 12 degrees, the sleeve head one
smooth curve. Shirt: pointed collar, 0.012 H of cuff showing at each wrist, even on both. Tie 0.028 H wide, a small
tight knot, its end hidden under the fastened button. Trousers: the suit's grey, one pressed crease per leg, 0.085 H
wide at the knee, 0.075 H at the hem, one soft break on the shoe. Shoes: plain black oxfords, a 0.008 H heel, ONE long
highlight on each toe (shot 2). Fold lines: 2 pulls from the fastened button, 2 inside each elbow, 2 at each shoe break.
**Gloves (`"leather"`; the director's point: GLOVES, not dark hands).** The sheet draws a plain dark-brown hand under
the shirt cuff; add, in every view:
1. Cuff: the glove runs 0.03 H up the wrist and ends in a turned edge, a band 0.006 H wide in `#6e4634` with an ink
   line on both sides. Stack from the elbow: grey sleeve, 0.012 H white shirt cuff, the edge band, the glove.
2. Seam: ONE line `#24130d` (0.7 x contour) round the base of the thumb from the cuff edge to the web (it shows on
   back, palm and side views), plus one line along the outer edge on back views. No stitch ticks across the hand
   (they read as knuckles).
3. Sheen: ONE soft highlight shape `#6b4230` along the back of the hand or over the fist, 20 % of the glove. Skin
   never has a highlight.
4. Value: under every light state the glove fill is at least 25 % darker than the darkest skin SHADE tone in the frame
   (noon: glove 29 %, the darkest shade in the cast `#926348` 57 %).
5. Palm-side views (4, 19): a V vent 0.012 H deep in the cuff edge.
Size: the simple hand x 1.06. Pass at 360 px on stills 1, 4, 9, 19A: a stranger says "gloves", never "dark hands".
**Briefcase** (shot 5): hard black attaché `#1c1c22`, 0.20 H x 0.14 H, two brass latches `#c9a44a`, in the LEFT hand.
**Face shade (replaces draft 1's flat half shadow).** `e.half` 0.8 by default: the shade rule of section 0 on the
side away from the window: 40 % of the face, soft edge, eyes inside it. The lit side carries the mouth corner that
moves. Backlit shots (1, 9) flip it to the NEAR side (`e.half` -0.8) and the window light rims the far cheek.
**Colours.**
| part | fill | shade / marks | sample on `sol-talker.png` |
|---|---|---|---|
| skin | `#e6b78e` | `#af8667` | face panel, the lit cheek |
| hair | `#2a1c1a` | streaks `#5c4138` | face panel, top of the hair |
| suit | `#918d8b` | `#7b7472` | front view, chest beside the lapel |
| shirt | `#f1e9dc` | `#c6bcb1` | face panel, collar |
| tie | `#7d2231` | `#6b212c` | face panel |
| gloves | `#4b2b1f` | edge `#6e4634`, seam `#24130d`, sheen `#6b4230` | desk panel, the raised hand |
| shoes | `#1e1a1b` | highlight `#8d898b` | front view |
**Face kit (the same shapes at every size; the names are SHOT-SPEC's).**
| name | numbers | shots |
|---|---|---|
| `calm` (default) | lid 0.35, lower lid flat, brows level, chin down 5 degrees with the iris up 0.2 (he looks at you from under the lid), mouth `actor` at sm 0.35 | 1, 11, 33, 34 |
| mouth `actor` | the sheet's closed smile: one curve 0.52 hw wide, both corners up 0.03 hh x `sm`, ONE dimple tick at the near corner from sm 0.3, no teeth. The eyes never join in: at any `sm` the lid stays, the lower lid stays flat, the brows do not rise, the cheeks do not lift. That gap is the menace | all |
| `nod` | head tilts forward 9 degrees over 0.35 s and back over 0.5 s, eyes stay on the teller the whole time (`look` rises as the head drops), sm 0.5, lid 0.3 | 5 |
| `window smile` | sheet panel 2 with soft shade: sm 0 -> 0.9 over 0.7 s, starting at the far corner; lid 0.35 -> 0.45 (the eyes get colder as the mouth warms); chin lifts 4 degrees; the gaze drops from the cars to nothing | 9 |
| `phone` | sheet panel 3's head: tilted 10 degrees onto the handset; eyes up and away at the ceiling (`look [0.4, -0.5]`), lid 0.3, sm 0.4, one brow +0.2 | 12 |
| `stage` | brows +0.3 and level (no arch), lid 0.2, mouth talking: shapes of at most 0.10 hh opening, teeth one flat band `#f1e8da`, inside `#6e2a2a` (never v2's open grin with a tongue); chin up 6 degrees; sm 0.6 between phrases; his eyes stay on the hostages, not on his own hand | 13 |
| `bored` | lid 0.6, brow -0.1, mouth `line` flat, a slow exhale puffs the cheeks 4 % once; eyes on his own glove | 19 |
| `proud` | chin up 8 degrees, lid 0.5, sm 0.7, head turned 0.3 away as if hearing applause | 35; faces sheet (shot 29 is his VOICE only: he is not on screen there) |
**Idle (the one robber who is not `still`).** He performs: slow continuous flow, wrist-led, 1.2-1.6 s per gesture, the
gun hand always the stillest part of him. Breath 4.5 s. Blink every 5-7 s, slow (0.22 s). Tell: before he speaks he
straightens the tie knot or a cuff with two lobes (the sheet's window panel).
**Three details out of love:** the comb streaks sliding as he turns; the white cuff edge that is always exactly even
on both wrists; the pistol hand never tightening while everything around him panics.

## 2. THE WIG, THE PLANNER, the two silhouettes

**THE WIG.** Read sentence: "a heavy man dressed as a cook in a wig that is not his, and nobody dares to laugh".
**Sheet: `sol-wig.png`** (turnaround; panels: face, shout, the hand with the pistol): exactly, with ONE change: the
wig sits crooked. **Against v2:** eyes and brows show under the fringe -> the band and two glints only; the wig is a
khaki ribbed cap with a rim -> a smooth ochre bowl 2.5 hw wide; T-shirt navy -> charcoal plum; an apron pocket ->
none; stains as a row of ovals -> 5 blotches in the lower third; freckle stubble -> fine dots; tube arms -> thick,
tapered, hanging 8 degrees off the trunk.
`HD`: hw 50, hh 65, the block head of section 0, sk `#e3a672`, NO eyes and NO brows drawn (the band), nose 1.3: a
round bulb 0.36 hw wide whose lower half shows under the band, with two nostril-wing ticks; one line from each nose
wing to past the mouth corner (0.2 hh); big round ears 0.34 hh tall; hair `style: "wig"`, seed 72200.
`W_`: H 750, bw 262, waist 0.33 H, `neckK` 0.92 (bull neck: the trapezius runs straight from under the ear to the
shoulder point at 25 degrees, 2 short tendon lines), legs 0.42 H, upper arm 0.085 H thick, forearm 0.07 H, `kind:
"pants"`. Stance (sheet): square to whoever he faces, feet 0.2 H apart and parallel, both arms hanging 8 degrees off
the trunk, the pistol hanging muzzle-down in the right hand, head 6 degrees down.
- **The wig (sheet).** A smooth bowl: a dome from skull crown + 0.22 hh down to a blunt cut at the eye line in front
  (it covers forehead and brows) and to the ear-lobe line at the sides and back; 2.5 hw wide (0.25 hw past the face
  each side); the lower rim turns in 0.05 hw (a thick mop, not a brim). Flat fill `#dca94c`; the shade tone only as
  a 0.05 hh band under the rim in 3/4 and profile. 9-11 strand lines `#a87a2e` fan from a crown point 0.15 hw
  off-centre, each stopping 0.05-0.15 hh short of the edge or running into it. The cut edge: 5-7 shallow notches of
  0.02-0.04 hh. No highlight band, no rim band, no ear flaps, no separate locks.
- **Crooked (director; the same in every shot).** The whole wig is rotated 6 degrees, clockwise as the viewer sees a
  front view (the fringe 0.13 hw lower at HIS left temple than at his right), and shifted 0.06 hw toward his left.
  At his RIGHT temple (viewer's left in a front view) the wig's edge sits above the ear top and his own cropped
  black hair shows as ONE blocky tuft, 0.18 hw wide x 0.30 hh tall, squared at the bottom, between wig edge, band end
  and ear. At his LEFT temple the wig covers to the lobe: no own hair. Back and profile: own hair under the wig along
  the nape as a 0.12 hh band (as the sheet), slanted with the wig. The strand crown moves with the wig. **The band and
  the glints do not rotate: they belong to the face.** One stiff piece: it lags head turns 0.08 s and never flaps,
  bounces, slips further or falls off (also not in the shout).
- **The eye band (sheet).** One flat shape `#4d2f25` from temple to temple under the fringe: its top edge is hidden
  by the fringe; 0.36 hh high at the eye centres, the lower edge dipping to 0.42 hh under each eye and rising 0.08 hh
  over the nose bridge (a soft M, so the nose bulb pokes out below). It ends at the face contour (at the own-hair
  tuft on his right). Lower edge soft over 0.04 hh; no gradient inside. Two glints: discs `#fff8ec`, r 0.035 hw
  (never under 3 px in the frame), 0.44 hw either side of the face's centre line, 40 % down the band; in 3/4 the far
  one sits 0.3 hw from the centre at r x 0.8; profile: the band is a wedge from fringe to cheekbone with one glint.
  They are the only eye signal: no whites, lids or brows, ever. A blink = both glints off for 3 frames every 7-10 s
  (seeded). He looks at HANDS: the glints sit 0.06 hw low in the band.
- **Stubble (sheet).** Fine dots `#6b4a3a` at 60 %, r 0.0045 x head px (1 px minimum), on the upper lip, chin, jaw,
  the cheeks up to the band and 0.1 hh onto the neck; denser round mouth and chin; seeded jitter, no rows. By head
  size in the frame: 80 dots at 300 px+; 40 dots over a flat `mix(sk, "#6b4a3a", 0.10)` area at 150-300 px; under
  150 px the flat area at 0.16 and no dots.
- **Costume (sheet).** T-shirt: crew neck, short sleeves ending at 0.69 H in a 0.012 H hem band, tight on the arm.
  Apron: bib 0.5 bw wide at its top edge (0.75 H), 0.62 bw at the waist, one metal rivet `#b9b2a6` (r 0.006 H) in
  each top corner; a neck loop 0.022 H wide from the corners round the back of the neck; the waist tie a 0.014 H band
  at 0.567 H that ends at the body outline and is tied at the BACK in a small flat bow (two loops of 0.04 H, knot
  0.015 H, two ends 0.11 H and 0.09 H long x 0.02 H; 0.10 H wide in all, never v1's 0.22 H gift bow); skirt 0.72 bw
  at the waist widening to 0.78 bw, hem at 0.26 H (just under the knee), corners r 0.02 H; 5 long fold lines + 3
  short ones under the bib. **No pocket.** Trousers: straight, 0.12 H wide per leg, one crease each, 2 folds on the
  boots. Work boots: round toe, a 0.018 H lugged sole (5 notches), one dull highlight on the toe cap (shots 2, 21).
- **Stains (sheet).** 5 pale tan blotches in the lower third of the skirt (3 near his right hem corner, 2 near the
  left), each an irregular rounded blob 0.03-0.06 H across with 1-3 satellite spots of 0.005 H; two have a darker
  core; edges soft over 2 px. Old kitchen stains: never red or red-brown, no drips, no splash direction. Under red
  police light the apron goes red as ONE flat wash: add no shapes.
- **Gloves (`"latex"`).** The simple hand x 1.15; the glove ends 0.02 H above the wrist in a rolled ring (a 0.005 H
  bead), bare forearm above it; 2 wrinkle lines at the wrist when the fist closes; no sheen.
- **Colours.**
  | part | fill | shade / marks | sample on `sol-wig.png` |
  |---|---|---|---|
  | skin | `#e3a672` | `#ad7b55` | face panel, cheek under the band |
  | wig | `#dca94c` | strands `#a87a2e`, rim `#b58a41` | face panel, top of the wig |
  | eye band | `#4d2f25` | glints `#fff8ec` | face panel |
  | own hair | `#2a1f1e` | - | face panel, the temple |
  | T-shirt | `#3c3540` | lines `#120c0e` | front view, a sleeve |
  | apron | `#eee5d0` | `#c3b9a8`; stains `#cbb79c`, core `#b9a184` | front view, bib; hand panel, stains |
  | latex gloves | `#f0e8cc` | `#c5bba4` | hand panel |
  | trousers | `#6f6a6b` | `#605959` | front view |
  | boots | `#262223` | toe `#4a4546` | front view |
  | mouth (shout) | inside `#6e2a2a` | tongue `#b5605a`, teeth `#f1e8da` | shout panel |
- **Faces (the mouth, the jaw and the head carry everything).** Default (sheet panel 1): the mouth one line 0.5 hw
  wide, its middle 0.02 hh higher than its corners, a 0.2 hw lower-lip line 0.05 hh under it; jaw forward 0.03 hw;
  head 6 degrees down. **`shout` (shot 6; sheet panel 2):** in 2 frames the mouth opens to a rounded trapezoid
  0.66 hw wide x 0.46 hh tall, wider at the top; the jaw drops (the chin moves down 0.22 hh: the face gets longer,
  the head is not scaled); the upper teeth one flat band 0.08 hh high along the top edge; the tongue one rounded
  shape over the lower 40 %; no lower teeth, no spit; the nose-to-mouth lines deepen to 0.28 hh; 3 neck cords
  (ink, 0.5 x); the head pushes FORWARD 0.08 hw (not up). Band and glints do not change.
- **Hidden hand (5b) and the revolver (6), without a pocket.** 5b: his right hand is UNDER the apron skirt, entered
  from its right side edge at hip height: the edge lifted 0.03 H, the forearm in view down to the latex ring, a hard
  straight ridge 0.09 H long pressed through the cloth. 6: the Guard's revolver goes behind the bib from above.
- **Acting.** `still: true`. He walks flat-footed, slowly, shoulders level. He looks at people's HANDS, not their faces.
- **Details out of love:** the tuft of real hair at one temple; the bow's two ends of unequal length; the latex
  wrinkling in 2 creases at the wrist when the fist closes.
- **Odd, never funny, check:** no eyes, no rosy cheeks, no chef's hat, no smile; the wig the sheet's flat ochre
  (shine makes it a toy helmet; lemon or orange makes it a clown's). If a still makes a stranger smile, lower the
  head 4 degrees more and check the band covers the brows.

**THE PLANNER** (no sheet: his design stays, drawn in the sheet look on the slim-man build). Read sentence: "a quiet
working man who knows exactly where everything goes".
`HD`: hw 45, hh 62, the long oval with jaw 0.92, sk `#c89a78`, iris `#3a3026`, the sheet eye at 0.43 hw with lid 0.4,
a short dark beard (the jaw shape as one flat fill `#2a2422`, 6 strand ticks, 4 grey strokes INSIDE the beard at the
chin, never on its edge: FABLE-CHECK item 13), hair `#2a2422` `style: "crop"`, `hat: "ball"`, seed 72300.
`W_`: H 765, bw 184 (the jacket drawn at 196), `waistK` 0.84, `neckK` 0.5, `kind: "pants"`; shoulders a little
rounded (`slope` 22).
- **Cap `"ball"`.** Faded olive `#5a5f48`, six-panel crown (3 seam lines, a button on top), a curved peak 0.85 hw long
  reaching to y -0.42 hh at the centre, a blank front panel, a sweat-darkened band edge. `e.brim` 0.85: the cap shade
  of section 0, with his real eyes inside it. He is not a second Wig: no band, no glints. The cap is a child of the head.
- **Costume.** A loose zip work jacket, washed olive-grey `#5f6650` (shade `#545644`), a size big: it hangs 0.03 H off
  the shoulders, hem at the hip, open over a dark T-shirt `#33343a`, sleeves pushed to mid-forearm (2 stacked folds);
  old paint on it: 5 small dabs on the right cuff and hem (ochre `#c9973a`, cobalt `#3f6fb0`, white `#e8e4d8`). Trousers
  dusty dark canvas `#3d3b3a` with pale clay smears `#8a7a62` at the knees (the tunnel). Boots `#2a2420`.
- **Paint-stained fingers.** Gloves (`"work"`): thin grey canvas `#8f8b80` with the three lobes' tips stained, one colour
  each (ochre, cobalt, white), on in the bank (shots 10, 14, 20). In the boat (34, 35) the RIGHT glove is off and tucked
  in the jacket pocket (its stained tips stick out): the bare hand has the same three colours as soft dabs on the lobe
  tips and a cobalt smear on the thumb's side. Stains are flat dabs, never drips.
- **Faces.** Default: brow -0.15, mouth `line`. `listen` (shot 20): head tilted 8 degrees, ear toward the hole, a small
  nod when the splash comes. `work` (34): lower lip pressed, then mouth `line`. Never smiles until 35 (one corner, 0.03 hh).
- **Acting.** `still: true`; hands sure and economical; he checks each thing once by touching it (cupboard edge, cord).
- **Details out of love:** the glove tips; 0.25 hw of a flat carpenter's pencil showing above his right ear under the
  cap; clay on the knees.

**SIL1, SIL2 (the vault silhouettes; shots 10, 14, 33-36).** Flat fill `#1b1e2c`, NO inner lines except a belt line and
the bag strap, the rim line of the shot's light, ONE highlight shape `#2a2d3c` per form, glove shapes in `#2a2d3c`. No
faces, ever (33-35: balaclava rolled down, only the rim). SIL1: the heavy-man build, H 790, bw 261, hw 53 / hh 69,
shaved round head (no hair shape), bull neck: the HUSBAND of shot 39. SIL2: the slim-man build, H 740, bw 174, hw 41 /
hh 57, a knit beanie (skull + 0.12 hh, a folded brim line), long arms. Each carries an empty duffel `#2f3340` in shot
10 (hanging flat, 0.3 H long) and a full one in 33 (a round 0.22 H load on the back).

## 3. THE TELLER (our eyes)

Read sentence: "a tidy bank clerk in her thirties, and we are down on the floor with her".
**Sheet: `sol-teller.png`, exactly** (turnaround; panels: at work, on the floor, under the blazer with the phone).
**Against v2:** a wide head with a dark spike under the chin -> hw 41 / hh 56 with the tail behind the neck; sleeves
to the elbow or past it -> short sleeves ending above the elbow in a turned band; royal-blue trousers and a gold buckle -> indigo navy, a high
waistband, no belt; a small bow at the throat -> a knot with two pointed tails; near-black hair -> warm dark brown
with the temple strand from her first shot; heavy black lids -> the sheet eye; a bar across the face in `whisper` ->
the cupped hand; the sweat drop in `hold breath` -> gone.
**`HD`.** hw 41, hh 56 (was 47 / 59: on the sheet her head is small on a tall, slim body), fem, the soft heart of
section 0, sk `#f0c8a4`, blush 30 %, the sheet eye at 0.50 hw x 0.88 (the largest eyes in the film: this face must
act), iris `#4a8a80` with ring `#2c5a54`, 3 lashes, thin arched brows in the hair colour, a 0.10 hh nose tick, mouth
0.32 hw, no lip colour, hair `style: "tie"`, seed 72400. Gold ball earrings, r 0.045 hw, on both lobes (both show in
the front view; the far one is hidden from 3/4 on).
**Hair `"tie"` (sheet).** A centre part 0.05 hw toward her left; the hair drawn smoothly back over the top, +0.08 hh
above the skull, +0.06 hw at the sides above the ears; ears and earrings free; 5 strand lines fanning from the part.
Gathered low at the nape (at chin height, behind the neck) in a pale elastic 0.08 hh wide. Tail: 1.05 head heights
long (to mid shoulder blade), 0.40 hw wide at the tie, 0.5 hw at mid-length, tapering to a point with an outward
curl (a 0.12 hw hook); in profile and back views it lies down the BACK (drawn before neck and body); in the front
view it shows beside the neck on her RIGHT (viewer's left) as on the sheet. The loose strand is there from her first
shot (sheet): one wavy strand at her right temple, from the hairline in front of the ear to the jaw line (0.9 hh, 2
bends), 0.05 hw clear of the cheek, `sway2`. From shot 7: a second strand (0.7 hh) falls across the forehead and the
temple strand lies on the marble (sheet panel 2).
**Body, `W_`.** H 752, bw 158, `waistK` 0.63, hips 0.19 H, `neckK` 0.40, legs 0.457 H, `kind: "pants"`. Stance
(sheet): upright, feet 0.03 H apart, arms at the sides with elbows 5 degrees, head tilted 3 degrees.
**Costume (sheet: the bank uniform).**
- Blouse: short sleeves ending at 0.69 H (above the elbow) in a turned band of 0.015 H, a slight puff at the sleeve
  head; a pointed open collar; a placket line with 5 buttons `#d9cfb8` (r 0.004 H) from 0.74 H to the waist; tucked
  in, 2 pull folds at the waist; back view: a yoke line at 0.76 H and one centre pleat line. A blank oval name badge,
  0.035 H x 0.016 H, ink outline at 0.5 x, on her LEFT chest at 0.70 H.
- **Teal neckerchief** (her identity colour, visible in every shot she is in, also under the blazer in 25): a rolled
  band round the neck inside the collar, knotted at the FRONT, 0.2 hw toward her left, knot 0.02 H; two pointed tails
  over the placket, 0.075 H and 0.06 H long, 0.03 H wide at the middle, one fold line each. Back view: a 0.03 H point
  under the tail at the nape.
- Trousers: a HIGH waist, band top at 0.59 H, band 0.02 H with one button `#8a8a96` and 4 belt loops, NO belt; slant
  pocket lines; one front crease per leg; straight legs 0.075 H wide at the hem; hem at 0.06 H; back: two welt-pocket
  lines. Pumps: rounded toe, a 0.02 H block heel, the top of the foot bare.
- A wristwatch on the LEFT wrist: a round steel case r 0.008 H, a pale face, a brown strap.
- **Blazer** (22, 25): a notch lapel and 2 buttons; over her forearm in the sheet's profile view; on her chair back in
  5b, pulled down to the floor in 22, over her head and shoulders like a tent in 25: one draped shape, the lapel and
  both buttons readable on one side, 4 long fold lines, its inside `mix("#d6c19c", "#2c1c18", 0.45)`.
- **Phone** (25): a small silver flip phone, open, 0.5 hw wide, held upright 0.6 hh in front of her mouth. Its screen
  is the shot's key (`#bfe0ff`): a soft pool on the phone-side cheek, nose, lips and the cupped hand, edge soft over
  0.15 hw; the rest of the face keeps its NIGHT skin value.
**Colours.**
| part | fill | shade / marks | sample on `sol-teller.png` |
|---|---|---|---|
| skin | `#f0c8a4` | `#b69175`; blush `#e79c8c` | work panel, forehead |
| hair | `#4a3028` | strands `#6c4a3c`; elastic `#e5d8c0` | work panel, top of the head; profile view, the tie |
| iris | `#4a8a80` | ring `#2c5a54` | floor panel |
| blouse | `#f0e6d0` | `#c5baa8`; badge `#ece4d2` | front view, chest |
| neckerchief | `#2f7f7a` | `#2e6964`, fold lines `#1f5450` | work panel, the knot |
| trousers | `#2e2c48` | lines `#120c0e` | front view, a thigh |
| pumps | `#231f22` | - | front view |
| earrings | `#d9a53a` | - | work panel |
| watch | case `#b9b9be` | face `#f2efe6`, strap `#6b4a3a` | blazer panel |
| blazer | `#d6c19c` | `#b19d7f`; buttons `#a8906c` | profile view |
| phone | `#b8b8c0` | - | blazer panel |
**Face kit.**
| name | numbers | shots |
|---|---|---|
| `work` (default) | sheet panel 1: head down 12 degrees, eyes down on her work (upper lids 0.35, irises low, catch-lights kept), brows relaxed, a small closed smile (sm 0.3) | 5 (SHOT-SPEC: the first 0.6 s of 5b) |
| `notice` | the smile stays on the mouth 0.3 s too long while the eyes drop: `look` from his wig [0.3, -0.5] to his hands [0.2, 0.6] in 0.25 s; brow +0.3 one side; then the smile goes | 5b |
| `floor fear` | sheet panel 2: lids fully open, white all round the iris (iris 0.6 x the eye's height, pupil 0.45 x the iris), inner brow ends up 0.08 hh with one short crease between them, mouth an open oval 0.22 hw x 0.14 hh (inside `#6e2a2a`, tongue `#c7655c` over the lower half, no teeth), blush 45 %, breath fast; `e.press` 0.8 (cheek on marble, flattened 8 %) | 7 |
| `hold breath` | lips a pressed line, cheeks 6 % wider, eyes rolled UP toward the gun (`look [0, -0.9]`), lids open, the nostril tick doubled; one swallow at 0.6 s (the neck contour travels 0.02 hh). No sweat drop | 15 |
| `listen` | brow +0.3, eyes slide to the back door and hold, mouth closed, head lifts 14 degrees over 1.2 s in two stages | 22 |
| `whisper` | sheet panel 3: irises slid to the far corners toward the gap of the coat (every 0.8 s, back to the phone between), lids 0.2, inner brow ends up 0.06 hh; mouth `whisper`: lips parted 0.05 hh, the upper teeth one band, shaping syllables at 40 % width | 25 |
| `cover` | eyes shut tight (lid 1, 2 squeeze lines), shoulders up, both forearms over the head | 26 |
**Idle.** HOSTAGE family. Her breath lifts the neckerchief knot; the loose strand trembles with it. She is never still.
**Details out of love:** the strand at her temple; the watch she glances at in 22 (her wrist is beside her face); a
pen still caught in the lobes of her right hand in 7, let go in 15 (it rolls 40 px and stops).

## 4. GUARD, PREGNANT CLIENT, hostages, WIFE (restyled; no sheets)

**Restyle rule for sections 4 and 6.** Same eye, line, fill and shade as section 0. Every body is one of the three
sheet builds or a named mix of two. Faces differ by head shape, hair, brows, nose and mouth width, never by a second
eye style. `age: 2`: eyes 0.38 hw, a softer jaw, 2-3 lines at each eye. Cloth colours below stay as designed; their
shade tones come from section 0's mix. Rig numbers (replace every `HD` size and `W_` H / bw of draft 1):
| who | build | H | H : head | hw / hh | bw |
|---|---|---|---|---|---|
| Guard | heavy, softer | 770 | 5.7 | 50 / 66 | 231 |
| Pregnant client | woman | 745 | 6.5 | 41 / 56 | 153 |
| H1 | slim man, thicker | 780 | 5.9 | 47 / 64 | 210 |
| H2 | woman, old | 700 | 6.0 | 42 / 57 | 154 |
| H3 | slim man, lanky | 790 | 6.2 | 44 / 62 | 186 |
| H4 | woman | 748 | 6.4 | 42 / 57 | 161 |
| H5 | between slim and heavy | 772 | 5.8 | 48 / 65 | 216 |
| H6 | woman | 740 | 6.5 | 40 / 56 | 152 |
| Wife | woman, stronger | 748 | 6.3 | 43 / 58 | 165 |
| Negotiator | between slim and heavy | 772 | 5.8 | 48 / 65 | 216 |
| P1 | slim man | 778 | 6.1 | 45 / 62 | 195 |
| P2 | woman | 700 | 6.4 | 39 / 53 | 147 |
| P3 | heavy man | 782 | 5.6 | 52 / 68 | 258 |
| P4 | slim man | 770 | 6.0 | 45 / 63 | 189 |
| Special forces | heavy man, less wide | 790 | 5.8 | 50 / 66 | 245 |
| Bomb officer (the man inside) | slim man | 800 | 6.0 | 47 / 65 | suit 300 |
| Husband (SIL1 in colour, 39) | heavy man | 790 | 5.6 | 53 / 69 | 261 |

**GUARD (58, bank security).** `HD`: the block head softened (corners r 0.3 hw, a second chin line 0.06 hh under the
jaw), sk `#d6a480`, iris `#4a3a2c`, `age: 2`, hair `#8f8a84` `style: "thin"` (grey tufts above the ears, 4 strands over
a skin crown), round steel glasses (`specs: 1`: rims `#8a8a90` at 0.5 x contour, each lens = the eye + 20 %, no lens
fill, one glint), no moustache, seed 72500. `W_`: `waistK` 1.08 (a belly over the belt that breaks the shirt's front
outline by 0.04 H), `neckK` 0.7. Uniform, warm and NOT police blue: short-sleeved khaki shirt `#c8b58a` with blank
shoulder patches and a blank brass chest badge, brown tie `#4a3424`, brown trousers `#5a4632`, a wide black belt with
a flap holster on his RIGHT hip (section 11.8: a wooden butt shows in 5b; EMPTY with the flap open from shot 6 on),
heavy black shoes. Faces: `bored` (5b: lid 0.4, looking at the street); `gun under chin` (6: chin forced up 14
degrees, eyes wide down at the Wig, shock 0.7, mouth open 0.12 hw, glasses knocked 4 degrees askew and they stay
askew); `out` (16; on a 450 px head: inner brows +12 px, an open oval 50 x 35 px with the corners DOWN, lid 0.6,
breathing hard: he never laughs). Details: sweat patches under the arms (the shirt's shade tone, on the cloth); the
askew glasses; a wedding ring as one gold stroke.

**PREGNANT CLIENT (about 28, seven months).** `HD`: fem, the soft heart, sk `#dba884`, blush 30 %, iris `#4a3020`, hair
`#241a18` `style: "long"` loose to the shoulder blades with a white hairband, seed 72600. `W_`: `kind: "long"`,
`belly: 1`: a bulge that breaks the front outline by 0.17 H in profile and 3/4 (lit on top, the dress's shade tone
below with a crisp edge), 1.25 x the hip width in front view; the dress falls from its widest point straight down, 2
pull folds each side. Sleeveless sun dress, warm yellow `#e9c46a`, hem below the knee; flat tan sandals; a canvas
shoulder bag. Her yellow is found at once in any frame; the Wig's ochre wig never shares a frame with her (5b and 6
keep her out; 7 has no Wig). **She is never face-down:** `pose: "side"` (section 5). Faces: `floor` (7: eyes shut,
brow +0.9, lips pressed, slow deliberate breaths 3 s, one hand moving on the belly in a slow circle); `out` (17: eyes
down, brow +0.5, then up to the officer, a small open mouth breath). One hand is on the belly in every shot.

**HOSTAGES H1-H6 (never more than 6 in a frame; 23 are implied by cropping).** All on `fig`, all HOSTAGE family;
sizes from the table above.
| id | who | `HD` (head, sk, hair style + colour) | clothes (2006 summer) | on the floor | tell |
|---|---|---|---|---|---|
| H1 | businessman, 50 | long oval, softer jaw, 2 eye lines, `#e2b08c`, `"thin"` `#4a403a` | pale blue short-sleeved shirt `#a9c4dc`, loosened striped tie, grey trousers | prone, hands laced on the back of the head | his fingers tap, then he makes them stop |
| H2 | grandmother, 70 | soft heart, `age: 2`, `#ecc7a8`, `"pin"` lowBun `#cfc8c0`, specs | lilac blouse `#b7a3c9`, grey skirt, a handbag she will not let go | prone, cheek down, handbag under one arm | lips moving (praying), no sound |
| H3 | student, 20 | long oval, `#c98f6a`, `"curl"` `#1e1a1c` | red-orange football-style shirt `#c8502e` with NO crest or number, long denim shorts, trainers | prone, chin on fists, watching | looks up too often; H1 glares him down |
| H4 | office woman, 40 | soft heart, 2 smile lines, `#d9a27c`, `"bob"` `#6a3a2a`, sunglasses pushed up in the hair (no bow) | white linen shirt, capri trousers `#6f8f6a`, sandals | prone, face turned to the Teller | holds H2's wrist |
| H5 | delivery man, 35 | block, softened, `#b9825e`, `"crop"` `#1c1a1a`, stubble (the Wig's dot rule at half the count) | sweat-grey T-shirt `#8f9aa0`, cargo shorts, a courier bag | prone, arms out wide, palms flat | one sandal has come off beside him |
| H6 | teller 2, 24 | soft heart, `#f0c8aa`, `"tie"` as a HIGH ponytail `#a8743a` | the bank blouse, NO neckerchief (so she is never the Teller), a knee-length navy skirt, heeled pumps | prone, both hands over her mouth | cries silently: shoulders shake at 4 Hz |
Recipe for the crop edges: reuse H1-H6 with the shirt colour shifted (`mix(col, "#d8c8a8", 0.35)`), mirrored, and cut
by the frame or the counter so only legs, a back or an arm shows. Never two of the same id whole in one frame. Never
all heads pointing the same way: alternate head direction and stagger depth (guide A7: a row = a line-up).

**THE WIFE (about 42; shots 37, 38).** Read sentence: "a tired woman at night who has just stopped being afraid".
`HD`: fem, the soft heart with jaw 0.9 (a strong jaw), sk `#d8a684`, blush 8 %, iris `#3a2a20`, eyes 0.46 hw, 2
lashes, brows at 1.0 x contour, hair `#2a1c1a` with 4 grey streaks `style: "clip"` (twisted up at the back in a
tortoiseshell claw clip, two tapered locks 0.5 hh long along the cheeks), `age: 1` plus one line beside each mouth
corner, seed 72700. `W_`: `kind: "pants"`.
A sleeveless wine top `#7a3440`, loose grey house trousers, bare feet in slippers, a thin gold chain.
Faces: `finds` (37: brow 0, eyes moving left-right over the photo twice, then they stop; lid 0.2 -> 0.4; the mouth
closes and thins; one slow blink) and `hard` (38: mouth `hard` = a pressed line with both corners 0.02 hh DOWN, one
soft shade arc on the jaw muscle, brow -0.5 and level, lid 0.35, eyes fixed on one point past the camera; NO tears;
the catch-light grows to 0.3 x the iris radius: wet eyes, still ONE highlight). Idle: almost a robber's stillness,
but her breath is uneven (2 s, 3.5 s, 2 s).
Hands: 37: the right hand goes into the jacket pocket of a man's jacket on a chair back, brings out a photo and a
ticket (blank shapes: the photo shows a woman's head and shoulders as flat tones, no lettering on the ticket), the hand
closes round them in 0.6 s until the paper buckles in 2 creases. 38: left hand `phone` holding a cream push-button
handset with a coiled cord (it echoes the Talker's cord), right index lobe pressing keys, 7 presses, even, unhurried.
Details: dish-water hands (one tone lighter than her arms); the claw clip; the chain she touches once in 37.

**THE HUSBAND (39)** = SIL1 in daylight colour: the Wig's build without the wig: shaved head sk `#c79676`, the block
head, a white polo `#e9e6dc`, jeans, a sports bag. His face is never shown (ear and jaw only).

## 5. Floor poses (`sitDesk`, `aim`, `crawl`, `boat` are in section 11, items 1-4)

**`prone` (hostages; shots 2, 7, 13, 15, 21, 22, 26; FABLE-CHECK item 7 + the Teller sheet's floor panel).** A lying
figure is never the standing figure rotated: from a floor camera it is a low mound with the head on its side. ONE
`prone`, lying across the view or up to 35 degrees diagonal: the 3/4 head rotated 80-85 degrees (crown along the
floor, the lower cheek on the floor line and flattened 8 %, the two sheet eyes one above the other, hair and loose
strands falling to the floor), 0.5 hh of neck into the shoulders. Heights above the floor: shoulder blades 0.17 H,
waist 0.10, hips 0.14, thighs 0.09, calves 0.06; knees bent 10-20 degrees (per person), shoes 0.05 H apart. The near
forearm lies flat on the floor with the simple hand, 150 px+, palm down beside the face (sheet panel); the other arm
per the table in section 4. A contact shadow under the whole length, darkest under chest and thighs; 3 folds at the
waist. Breath = the shoulder mound rising 0.02 H at HOSTAGE rate; at least two figures in a frame blink in any 2 s.
A face is never nose-down (it reads as dead). Draft 1's head-toward-camera variant is deleted.
**`side` (the pregnant client; 7).** Lying on her left side facing the camera, knees drawn up 35 degrees (a real bend
in the dress, both feet at the hem), hip peak 0.16 H, the belly resting on the floor in front of her, the upper hand
on it, the lower arm under her head as a pillow, hair spread behind.

## 6. Police side (restyled; sizes in section 4's table)

**THE NEGOTIATOR (about 57).** Read sentence: "a tired, careful man who has done this before and does not like today".
`HD`: the long oval with a softer jaw (0.98), sk `#d9a988`, iris `#4a5560`, `age: 2` (3 lines at each eye, 2 on the
brow), hair `#a7a29c` grey `style: "side"` thinning at the temples, moustache = one flat shape `#8f8a84`, 0.6 hw wide x
0.10 hh, covering the upper lip, 5 strand strokes at 0.5 x contour (it must read at 105 px heads: a pale bar on a
tanned face), seed 72800. `W_`: `waistK` 0.98, `neckK` 0.6. White shirt `#eef0ee` with sleeves rolled above the
elbow (`roll`: 3 stacked folds), collar open, a loosened dark blue tie `#2a3a5a` pulled 0.03 H down, sweat patches
(the shirt's shade tone) under the arms and down the spine; dark grey trousers `#4a4c55`; a blank gold shield on the
belt; a wristwatch; reading glasses hanging on a cord at the chest. Field phone: an olive handset `#5b6248` with a
coiled cord, `phone` grip.
Faces: `listening` (12: brow -0.3 one side, eyes down and unfocused, free hand flat over the other ear); `it makes no
sense` (18: the handset sinks 0.25 H over 0.9 s, eyes go door to door to door across the bank (3 darts), brow +0.4,
the moustache hides a mouth that opens 0.04 hh). Idle: POLICE family but slow; he rubs the back of his neck.

**POLICE OFFICER rig `P` (shots 3, 16, 17, 19, 27, 30, 31, 39; four instances P1-P4).** Buenos Aires provincial look, no
insignia text: dark blue short-sleeved shirt `#27325a`, same trousers (inner lines `#120c0e`, no highlight shapes),
black belt with a closed holster, black boots, a dark blue ball cap (`hat: "ball"`, blank silver badge shape on the
front, peak forward, `e.brim` only 0.3: police faces are OPEN and readable, the opposite of the robbers), a blank
shoulder patch 0.12 bw wide with a light-blue edge `#8fb8e0`.
| id | `HD` | what sets him or her apart (FABLE-CHECK item 13) | used for |
|---|---|---|---|
| P1 | long oval, jaw 0.95, sk `#d2a07a`, hair `"crop"` `#2a2220`, seed 72910, young (25), clean-shaven | the plain one: cap, bare forearms | 19 (food), 27 (the pistol), 30 (cupboard) |
| P2 | soft heart, sk `#e0b090`, hair `"tie"` `#4a3020`, seed 72920 | the ponytail pulled through the back of the cap | 17 (the blanket), 31 |
| P3 | block head, sk `#b98a68`, short black beard as one flat shape, seed 72930 | NO cap: shaved head; a vest `#1a2444` with a blank `#8fb8e0` chest panel | 16 (pulls the guard in), 39 |
| P4 | long oval, jaw 0.9, sk `#e2b592`, grey sideburns, `age: 1`, seed 72940 | a grey moustache 0.5 hw; a shoulder radio with a coiled lead; a `#c8d0d8` cap band | 3, 31, 39 |

**SPECIAL FORCES rig `SF` (shot 26, three to four instances; 28 as flashlight holders at the frame edge).** All black
`#16171f`, ONE highlight shape `#3a3d4e` per form (helmet top, shoulders, pouches, knee pads) so they are not a black
blob: overall, a tactical vest with 4 blank pouches and a blank back panel, knee and elbow pads, boots, `gloved:
"tac"`, balaclava (only an eye slot: skin `#c99a7a`; from 200 px the sheet eye inside it), `hat: "helmet"`: a rounded
shell covering the skull to mid-ear (crown +0.16 hh, side +0.1 hw), a chin strap, goggles pushed up on the shell
front: lenses `#1e2430` with one 8 px glint each (never white: white reads as eyes). +-3 % per instance, seeds
73010-73040. Rifle + mounted flashlight: Opus's prop; grip = right `gun` at the pistol grip, left `grip` under the
fore-end, stock in the shoulder, both elbows down. Move: fast, low, in a line that fans out; shot 26 = three
different crouches (knees 70 / 95 / 110 degrees, lean 25 / 35 / 15), three sectors. They never point a rifle at the
lens.

**SNIPERS (3, 11, 23, 24).** The `SF` body without helmet or vest back panel: `hat: "ball"` `back: true` black, an
earpiece wire, forearms bare below rolled sleeves (skin lets them read on a dark roof). Pose `aim` (section 11.2). In
11 and 24 they are only the scope view (Opus); nothing of mine but the Talker in 11.

**BOMB OFFICER (32).** Read sentence: "a man inside a suit that weighs as much as he does". Suit olive `#5b6248`
(panels edged `#77805e`): a body 1.35 x a normal bw (bw 300 at H 800), a high rigid collar ring rising to the
ears, a chest plate with 2 blank straps, thick segmented arms and legs (3 soft segments each, no ball joints), big
mitten gloves 1.3 x, boots. `hat: "eod"`: a helmet 1.25 x head size with a curved clear visor 1.3 hw wide x 0.9 hh;
inside it the face (long oval, sk `#d9a882`, seed 73100): brow +0.5, eyes down at the hole, mouth breathing (open
0.06 hh, slow), hair stuck to the forehead in 3 wet points, and a breath-fog patch on the INSIDE of the visor that
grows and shrinks with each breath (4 s). No sweat drops. Move: 0.9 s per step, the whole body rocking side to side
4 degrees.

## 7. Sheets the builder renders for the self-check (design brief step 2)

0. **Match sheets (new, first).** Talker, Wig, Teller: the rig's turnaround at each sheet's own scale, side by side
   with the sheet AND laid over it at 50 %, for front, 3/4, profile and back. Pass: crown, chin, shoulder line, waist,
   crotch, knee and wrist each within 1.5 % of H of the sheet; the outline within 2 % of H. Then each sheet's three
   panels re-staged by the rig beside the sheet's: Talker face / window / desk phone; Wig face / shout / hand with the
   pistol; Teller work / floor / blazer. Under each pair: the sampled colours next to the built ones. The only allowed
   differences are the director's decisions (page top) and the simple hands.
1. Turnaround (front, true 3/4, profile, back) at head 180 px: Talker, Wig, Planner, Teller; front + 3/4: Guard,
   Pregnant client, Negotiator, Wife, P1-P4, SF, Bomb officer, Husband, H1-H6 standing in one row.
2. Faces at head 450 px: Talker's 8 rows of the kit (with `e.half` both signs, and at `e.turn` -0.3 / 0 / +0.3); Wig
   default + `shout` + a blink, front and 3/4, with the tuft at ONE temple; Planner cap shade with his eyes; Teller's
   7; Guard's 3; Wife `finds` + `hard`; Negotiator's 2. Check: six heads differ at 360 px.
3. Acting sheet, the film's own poses: frame 0 · shoes between heads (2) · the nod (5) · the Wig in the door, hand
   under the apron (5b) · gun under the chin (6) · Teller + pregnant client on the floor (7) · the window smile (9)
   · `sitDesk` on the phone (12) · the stage gesture (13) · gun over her head (15) · `aim` (3) · the storm (26) · the
   squeeze (27) · boats ducking (35) · the Wife on the phone (38) · the arrest (39).
4. 12 fps strips: frame 0 over 0-2.5 s; 6; 9; 13; 15; 22; 26; 27; 35; 38.
5. Black-fill test at 360x640 of shots 1, 2, 5b, 6, 10, 13, 26, 34, 35, 39: who is who, what are they doing?
6. `headcheck` on every turn and tilt in section 8 (heads on necks, wig and caps on heads, ponytail behind).
7. Glove sheet: the leather glove in `gun`, `pin`, `phone`, `grip` and open, back and palm, at 150 px and at 60 px,
   beside a bare hand of the darkest skin in the cast. Pass at 60 px: still a glove.
8. Under each sheet: three details out of love (take them from the character sections), and the pistol sheet (section 9).

## 8. Shot by shot (people only)

Left / right hand = the character's own. Faces stay below the caption band: eyes at y 780 or lower. Shots with nobody
of mine: 24 (empty window), 41 (the grate). 4, 28, 29, 40: hands or edges only. Where SHOT-SPEC (later) differs on
staging, timing or camera, SHOT-SPEC wins; the look, hands and faces here win, with the five points at the page top.

| # | who, view | pose and acting (what moves) | hands and props | face | head px |
|---|---|---|---|---|---|
| 1 | TALKER, 3/4 (q 0.5), waist up, backlit by the glass | Stands bladed (chest 35 degrees to frame right, right shoulder forward, head to the lens), pistol low at the thigh. 0.0-0.4 s: the right arm swings up in ONE arc (ease out, no bounce; the only fast move he makes in the film) and stops with the muzzle 25 degrees off the lens toward frame left, so the barrel's top and left side show. Then still: only the tie settles (0.15 s lag) and the hair streaks slide. At 1.4 s the head tilts 6 degrees | right `gun`, glove 300 px wide with its cuff band, thumb seam and sheen in frame, pistol `toy` 0.3 (section 9), muzzle face 105 px wide (FABLE-CHECK items 1-2 hold); left arm hangs, elbow 10 degrees, hand below the frame (not on the button, not in a pocket) | `calm`, `e.half` -0.8 (soft, eyes inside it); then sm 0.35 -> 0.6 while the eyes do not change | 430 |
| 2 | Floor camera. H1, H4, H5 `prone` on diagonals, heads alternating left and right (section 5); H2's back at the edge. TALKER and WIG: shoes and trouser legs only | The black polished shoes step heel-toe between the heads, 0.7 s per step, never hurrying, never touching anyone; the thick-soled boots stand still in the background. H5's hand slides 30 px away from the nearest shoe; H1 shuts his eyes as it lands by his face | hands flat on marble, contact shadows; the shoe's toe highlight | fear, each different: H1 eyes shut, H4 eyes wide on the shoe, H5 looking away | 300 (H4) |
| 3 | P4 + P3 running in from cars (profile, cropped by the whip-pan); 3 snipers on the roof, `aim`, from behind | Officers jump out, crouch-run behind doors. Snipers drop flat one after another, 0.12 s apart, rifles last; then stillness | rifles (Opus) | open, tense; snipers: no faces | 120 / 90 |
| 4 | TALKER: right forearm and hand only, from the left | The brown glove holds a folded paper flat to the wall, the thumb presses a pin home (`pin`, 0.3 s), the hand opens and withdraws slowly; the paper's lower half swings out 6 degrees and settles | grey sleeve with its 2 buttons, even white cuff, the glove's edge band, brown glove 170 px+ with the thumb seam toward the camera; paper = blank + scribble lines (Opus) | none | hand |
| 5 | TALKER walking in, 3/4 (q 0.6), full figure then waist up. TELLER behind the counter, 3/4 (q -0.6), chest up | Three unhurried steps (0.6 s each), briefcase steady in the left hand; he stops, `nod`. TELLER looks up from her work, `work` smile, a small nod back | left `grip` on the briefcase handle; right hand empty, hanging, elbow 8 degrees (never in the pocket; no gun yet) | `nod`, `e.half` 0.5 (lighter: he is still charming; the eyes already are not); Teller `work` | 260 / 220 |
| 5b | WIG, front 3/4 (q 0.4), entering behind the Talker's shoulder (Talker = a soft grey edge at frame left). TELLER close, 3/4. GUARD far right, profile | The Wig comes through the door flat-footed and stops; his right hand is under the apron and does not come out. Teller: `notice`. Guard: `bored`, has not looked yet | Wig: right hand under the apron's side edge (the edge lifted 0.03 H, a hard straight ridge 0.09 H pressed through the cloth; no pocket), left hanging, latex | Wig default: the band and two glints, the wig crooked, own hair at his right temple; Teller `notice` | 300 / 380 |
| 6 | GUARD 3/4 (q -0.5) turning; WIG profile, stepping in close on the Guard's right | Guard turns his head (0.3 s); the pistol is already under his chin when the turn ends (the Wig's arm rises in 0.25 s, the one time he is fast, then stone still). A held beat of 0.5 s. Then the Wig's LEFT hand lifts the Guard's revolver out of the holster, slow (0.7 s), glints never leaving the Guard's hands, and slides it behind the apron bib. On "Everybody on the floor!": `shout`, head forward, toward the room | Wig right `gun`, muzzle pressed INTO the soft skin under the jaw (a 6 px dent, contact shadow); left `grip` on the holstered butt (section 11.8). Guard's hands rise only to chest height, open, shaking | Guard `gun under chin`; Wig default then `shout` (sheet panel 2) | 330 |
| 7 | TELLER `prone`, close, face to camera, cheek on marble. Beyond her under the counter edge: PREGNANT CLIENT `side`; 3 pairs of shoes further back | Teller drops into frame (0.25 s, hair tail whips 0.12 s late, a second strand comes loose), lands, breath fast. Her eyes go to the shoes, then to the pregnant client; their eyes meet for 0.4 s. The client's hand circles on the belly | Teller's right hand flat on marble, pen caught in it; client's upper hand on the belly | Teller `floor fear` (sheet panel 2); client `floor` | 520 / 190 |
| 8 | From inside: backs of H1, H3 on the floor as low dark shapes at the bottom edge | Red-blue floods over them; H3 lifts his head toward the glass, H1's hand pushes it back down | H1 flat hand on H3's head | none (backs) | 160 |
| 9 | TALKER at the window, 3/4 from inside (q -0.6), chest up, police light on the near cheek | Sheet panel 2: he looks out, straightens the tie knot with two lobes of the LEFT hand (the sheet uses the other hand; his right holds the gun) (0.6 s), lowers the hand, then `window smile`. The pistol hangs at his side, half out of frame, still | left: two lobes on the knot, the cuff band and white cuff in frame; right `gun`, low | `window smile`, `e.half` -0.6 (soft), red-blue rim swapping inside the contour | 480 |
| 10 | PLANNER 3/4 back (q 0.6) leading; SIL1, SIL2 behind him, profile, walking in past the cupboard | The vault door finishes its swing; the Planner walks in first, touches the cupboard's edge with two fingers in passing (the plant) without looking at it; the silhouettes follow, bags hanging flat | Planner: work gloves, stained tips, a crowbar in the left hand low; bags | Planner: cap shade `e.brim` 0.85 with his eyes inside it; silhouettes none | 240 |
| 11 | TALKER in the scope, profile through the window, head and shoulders | He stands side-on, talking on the phone, relaxed; when the crosshair settles on his temple he turns his head toward the rooftop (0.5 s) as if he knew, and holds | left `phone` | `calm`, sm 0.4, tiny but clear: the head is a pale shape on the dark room | 200 (in scope) |
| 12 | A: TALKER `sitDesk` (section 11.1 = sheet panel 3, mirrored), 3/4. B: NEGOTIATOR outside behind a car, 3/4 (q -0.6), chest up | A: he lets it ring twice, crosses the right knee over the left, picks up with the left hand, winds the cord once round a finger while he speaks. B: the Negotiator presses the handset to his ear, covers the other ear, nods at nobody | A: left `phone` (cream bank handset, coiled cord, `sway2`), right hand flat on the pistol on the desk. B: left `phone` (olive), right over the ear | A `phone`; B `listening` | 300 / 340 |
| 13 | TALKER standing, 3/4 (q 0.5), full figure, the phone on a long cord; H1, H2, H4 on the floor in front, heads toward him | He paces two slow steps, the free RIGHT arm opening wide to the room, palm up, then turning the wrist as if presenting something; a small bow of the head on "hours". The gun is NOT in the gesturing hand: it is tucked in the waistband, grip showing. The hostages' eyes follow his hand; nobody else moves | left `phone`; right open hand, wrist-led | `stage`; hostages: wary, H2 praying | 250 / 170 |
| 14 | PLANNER: gloved hands and forearms, close; SIL2's arm holding the bag open | The crowbar tip goes into a box door's seam, one short lever (0.2 s), the door pops; the left glove pulls the drawer; contents pour into the bag; the crowbar is already at the next box. Rhythm: one box per 0.8 s, three boxes | right `grip` on the crowbar, left `grip` on the drawer lip; stained glove tips 180 px | none | hands |
| 15 | TELLER `prone`, close, 3/4 from the front; WIG: only the hanging right arm, apron edge and pistol entering from the top (= the Wig sheet's hand panel) | The pistol hangs muzzle-down 110 px above her hair, perfectly still, while she shakes. Her eyes roll up to it and come back down; she swallows once; the pen rolls. At 0.9 s the Wig's weight shifts and the gun swings 30 px nearer, then back | Wig right `gun`, latex with its rolled ring, bare forearm, 2 wrist creases, 2 apron stains in frame, pistol `toy` 0; Teller's hands flat beside her face | `hold breath` (no sweat drop) | 460 |
| 16 | GUARD front 3/4, stumbling out; P3 profile, behind a car door | Guard comes out hands up at shoulder height, blind in the light, three uneven steps; P3 reaches from cover, grips his upper arm and pulls him down behind the car (0.35 s) | Guard open hands, empty holster flap swinging; P3 `grip` on the sleeve | Guard `out`, glasses askew; P3 urgent, mouth open | 230 |
| 17 | PREGNANT CLIENT 3/4 (q 0.5), walking; P2 3/4 facing her | Slow careful steps (0.9 s each), one hand under the belly, one on top. P2 steps out, opens a grey blanket `#9aa0a8` and wraps it round her shoulders, a hand staying on her back to steer her | P2 both hands on the blanket's top edge, thumbs in front | client `out`; P2 gentle, brow +0.3 | 250 |
| 18 | NEGOTIATOR 3/4 back (q 0.7) in the foreground, then his face, 3/4 | The handset sinks; he looks along the bank front; turns to camera side. Small officers at each door beyond (P rig, 60 px heads, standing guard: Opus places them) | left `phone` sinking; right hand rubs the back of his neck | `it makes no sense` | 420 |
| 19 | A: TALKER `sitDesk`, phone at the ear. B: P1's arms and legs at the door from outside; a brown glove through the gap | A: `bored`: he studies the glove of his free hand, turns it over (cuff band, thumb seam and sheen all readable: section 11.1 `o.glove`). B: P1 sets two paper bags down, backs off two steps, hands open and away from his holster; the door opens a hand's width, the brown glove comes out low with its edge band and the white cuff behind it, hooks both bags by the handles in one unhurried move, the door shuts | A: left `phone`. B: glove `grip` on the bag handles (bags: Opus, no logos) | `bored`; P1 not seen above the chest | 320 / hands |
| 20 | PLANNER 3/4 back (q 0.6) at the open cupboard, full figure | Opens the door with the left hand, swings the full bag off his shoulder, holds it over the black for a beat, lets go. Leans on the frame, `listen`; nods once at the splash | left on the door edge; right releases the strap (`open`) | cap shade; `listen` | 250 |
| 21 | Floor camera again (as 2): H2, H6 prone in front; WIG: thick-soled boots and apron hem walking away | The boots turn and walk away from us, flat, slow, six steps, shrinking; the bow's two ends swing. H6 lifts her eyes to follow them; her shoulders stop shaking | none | H6: eyes following, brow +0.6; H2 eyes shut | 280 |
| 22 | Wide: H1-H6 prone / TELLER near the counter end, 3/4 | Nobody moves for 0.8 s (only breath). Then the TELLER lifts her head in two stages (`listen`), glances at her watch, drags the blazer down off the chair with one hand. H3 starts to rise; H1's hand stops him | Teller right hand on the blazer hem | Teller `listen`; others afraid, each different | 150 (Teller) |
| 23 | 2 snipers `aim`, 3/4 from behind, orange rim | One shifts an elbow, rolls a stiff shoulder (0.6 s), settles; his collar is dark with sweat (a patch in the shade tone). The other does not move at all | rifles | none | 140 |
| 25 | TELLER under the blazer, close, 3/4 (q 0.4), lit only by the phone (sheet panel 3) | The blazer is a tent over head and shoulders, its edge a dark arch round the frame top. The phone upright in front of her lips, her free hand cupped beside her mouth. She whispers, stops, listens to the room (eyes to the gap, 0.3 s), whispers again | RIGHT `phone` (flip phone, open, 0.6 hh in front of the mouth), LEFT hand cupped beside the mouth with the watch on its wrist, both 170 px (the hands are swapped against draft 1: the sheet) | `whisper`, key `#bfe0ff` from the screen on the phone-side cheek, nose, lips and the cupped hand; teal scarf visible | 500 |
| 26 | 3-4 SF through the windows, front 3/4, low; H1, H4, H6, TELLER on the floor in front | First SF lands in a crouch on frame 4, the others 5 frames apart, fanning left and right, flashlight beams crossing. Hostages: `cover` 0.1 s after the glass, bodies curling 10 % smaller | SF rifle grips; hostages' forearms over heads | SF none (eye slots); Teller `cover` | 200 / 180 |
| 27 | P1: hands and forearms, close, a flashlight under his arm; his face comes into the top of frame on the click | Bare right hand picks the pistol off the marble (it lifts too easily: the hand over-travels 20 px), turns it over once (screws to camera), aims at the floor, `squeeze`: the trigger wobbles, the frame flexes 8 degrees, nothing. He squeezes again, then pinches the barrel between two lobes and bends it | right `squeeze` then pinch, hand 320 px; pistol `toy` 1 (section 9) | P1: brow up, mouth opening, a breath out through the nose (not a grin) | hands / 300 |
| 28 | SF: two helmet edges and beams at the frame sides | They stop in the vault doorway; one beam climbs the open boxes and finds the paper | none | none | edge |
| 29 | A gloved SF hand at the frame edge holding the flashlight | The beam trembles 6 px (the hand, 5 Hz), steadies on the scribble lines | `tac` glove `grip` on the flashlight | none (the TALKER is voice only) | hand |
| 30 | P1 3/4 back (q 0.6), full figure, at the cupboard | Pulls the door open with the left hand (0.5 s), sees the hole, takes half a step BACK first, then leans in with the flashlight | left on the door edge, right `grip` on the flashlight beside the cap | profile edge: brow up | 230 |
| 31 | P1, P2, P4 in the tunnel mouth, front 3/4, crouched in a line, lit from below by their own beams | They freeze mid-crawl on the tick; P1's flat hand comes up (stop); all three back away without turning round, 3 slow shuffles | P1 raised flat hand; others `grip` on flashlights | shock 0.6, each different (P1 mouth shut, P2 mouth open, P4 eyes narrowed) | 260 |
| 32 | A: BOMB OFFICER, front 3/4, full figure at the hole, then seated on its edge. B: his mittens, close | A: three rocking steps, sits, lowers the legs in, visor fogging. B: both mittens lift the box, turn it; a flap falls open: nothing; the mittens stop | mittens `grip` both sides of the box, thumbs on top | A: through the visor, section 6; B: none | 300 / hands |
| 33 | SIL2, PLANNER, TALKER, SIL1 one by one, `crawl`, from above | Each slides past the camera in 0.5 s, 0.45 s apart, heels braking, clay dust. The Talker has his jacket folded inside out over the bag and his tie tucked into the shirt; hair still perfect | arms round bags | Planner and Talker: cap shade / side shade, `calm`; no smiles | 220 |
| 34 | PLANNER kneeling in the stern, profile (`sideFig`); TALKER + WIG seated in boat 1 (`boat`), SIL1 + SIL2 in boat 2 behind | The Planner braces a knee, the bare right hand takes the pull cord, ONE long pull (0.35 s, elbow back past the ribs); the motor catches; he sits, hand on the tiller. The Wig still wears the wig, still crooked | bare stained hand `grip` on the cord handle, 200 px; the glove in the pocket | Planner `work`; Wig default (band, two glints); Talker `calm` | 280 |
| 35 | Boat 1 from the front, 3/4 from above: TALKER, WIG, PLANNER; boat 2 as silhouettes behind | The grate's light bars slide over them front to back (red, blue, red). All `duck` (section 11.4); the Wig's hand flattens the wig. The light passes. The Talker lifts his head first: `proud`. The Planner: one mouth corner | Wig: left latex hand on top of the wig; Planner on the tiller | Talker `proud`; Planner corner smile; Wig default | 300 |
| 36 | SIL2, then the PLANNER's cap, at a manhole, from street level, far | The cover lifts and slides; one figure climbs out, turns, takes a bag handed up; a second head rises; the van door closes over them | `grip` on the rim; bag pass hand to hand | none (silhouettes + rim) | 110 |
| 37 | WIFE: hands close, then her face 3/4 (q 0.5), lit by the hood lamp | Section 4: hand into the pocket, photo + ticket out, read twice, the hand closes | section 4 | `finds` | hands / 440 |
| 38 | WIFE, 3/4 (q -0.5), chest up, the phone on the wall beside her | Lifts the handset, dials 7 presses, puts it to her ear, the cord swinging; she does not blink until someone answers; then she speaks (4 short mouth shapes) and the eyes never move | left `phone`, right lobe on the keys | `hard` | 460 |
| 39 | SIL1 as the HUSBAND, daylight, 3/4 back (q 0.7): now in colour (shaved head sk `#c79676`, a white polo `#e9e6dc`, jeans, a sports bag). P3 + P4 from both sides | Walking fast; P3 takes his right arm, P4 his left shoulder (0.3 s); he twists, the bag strap goes, the bag hits the pavement and splits; he goes still, head down. His face is never shown (ear and jaw only) | P3 `grip` on wrist and elbow; P4 flat hand between the shoulder blades | officers set, not angry | 240 |
| 40 | A bare police hand (P2) at the frame edge | Holds the clear bag by its top corner; it turns 5 degrees and settles | pinch of thumb + one merged lobe | none | hand |

## 9. The toy pistol (the one prop in this file)

**Shape.** A full-size service automatic, generic (no maker's marks, no lettering), drawn as in the Wig sheet's hand
panel: length 0.63 x the Talker's head height (84 card px) x height 0.43 (57 px), ONE size in every hand (FABLE-CHECK
item 6); a straight slide with 8 rear grip grooves, a fixed barrel end flush with the slide, a rounded trigger guard, a
grip angled 14 degrees with a chequered panel (a 5 x 7 dot grid), a small hammer spur, front and rear sight nubs.
Contour in the ink, inner lines `#120c0e`. Side-on whenever it is not aimed at the lens, also hanging at the thigh.
Three views built once: left side, top-front 3/4 (frame 0), from below (27). One param `toy` 0..1.
| | `toy` 0 (in a robber's hand: 6, 9, 12, 13, 15) | `toy` 0.3 (frame 0 only) | `toy` 1 (shot 27, flashlight) |
|---|---|---|---|
| body | `#3a3637`, shade `#262223` (the sheets' warm charcoal) | same | `#4d4a4c`, shade `#383536` (cheaper, greyer) |
| highlight | ONE sharp thin line `#8b94a8` along the slide top; a glint on the muzzle rim | same | a WIDE soft band `#6d727c` (plastic sheen), no sharp glint |
| seam | none | a hairline `#5a606e`, 2 px, dead centre along the top of the slide and down the front of the muzzle, catching the police light for 3 frames at 0.5 s and again at 1.9 s | a raised mould line `#7e838c` right round the whole outline's centre plane, with 2 small flash nubs |
| screws | none | ONE cross-head screw, r 0.035 hw, on the left side above the trigger | three cross-head screws (above the trigger, grip bottom, slide rear) with pale worn edges, and a round injection mark on the grip |
| muzzle | a black hole `#05060a`, r 0.11 hw | the same hole (it must still scare) | the hole is 0.03 hw deep: a flat grey plug `#4a4d55` inside it |
| from below | - | - | the grip is HOLLOW: an open bottom, 2 mm walls, 3 cross ribs, no magazine |
| behaviour | rigid, heavy: the hand never over-travels; it hangs plumb | rigid | light: lifts too fast; trigger wobbles 6 degrees sideways and springs back with no stop; frame flexes 8 degrees under a pinch and returns; pale stress mark `#9a9da4` appears at the bend |
The Guard's own pistol (6) is a real one: a darker, slimmer revolver `#1a1c22` with a wooden grip `#6a4630` (section
11.8); the Wig slides it behind the apron bib and it is never seen again. Nobody fires anything in this film.

## 10. Riskiest points (read before building)

- **Three traps in matching the sheets.** (1) Copying the Talker sheet where the director overrides it: the hard
  split face, the open friendly eyes and high brows, the pocket hand, the cuff-less dark hands. (2) Keeping v2's doll
  under the new clothes: the three builds are different bodies (6.0 / 5.6 / 6.5 heads, shoulders 0.232 / 0.35 /
  0.21 H), the heads are not eggs, the line is warm and a third thinner. Run the overlay (7.0) before any shot.
  (3) The Wig's wig: rotating the band and glints with it (they stay level with the face), showing own hair at both
  temples, or giving it ribs, a rim or shine again.
- **Frame 0.** A gun arm swung at the lens is the hardest foreshortening in the rig: build the arm as shoulder, a short
  upper-arm wedge, the glove (300 px) and the pistol in the top-front view, layered in that order (FABLE-CHECK items
  1-2), and check the black-fill reads "man aiming a pistol" at 360 px. The glove's edge band and the white cuff must
  both be in frame. The seam must be findable on a second viewing, not on the first: if a stranger says "toy" at frame
  0, cut the seam to 1.5 px and drop the screw's highlight.
- **The Talker's danger lives in two lines.** The straight upper lid over a third of the iris and the flat lower lid.
  If either follows the smile, he is the sheet's nice man again. Test frame 0 and still 24.9 at 360 px: "cold".
- **The Wig.** One step from comic in every frame. The band, the level shoulders, the slow flat walk and the latex
  gloves carry the threat; the shout pushes forward, not up. Test stills 5b, 6 and 35 on a stranger: "creepy" passes.
- **Prone hostages (2, 7, 13, 15, 21, 22, 26).** In 7 shots, at floor camera. Build and sheet `prone` and `side`
  FIRST, against the Teller sheet's floor panel. Heads on their sides, backs breathing, heads staggered: face-down and
  still reads as bodies.
- **The Talker's side shade.** With no hat it is a light effect: its edge follows brow, socket, the far side of the
  nose and the mouth corner at every `e.turn` and flips side with the key (window behind him in 1 and 9). A shade that
  stays put while the head turns, or a straight edge down the nose, is a mask.
- **The Teller's head is 5 % smaller than v2** (hh 59 -> 56) and the Wig's 8 % taller (hh 60 -> 65): re-measure the
  stills of 5b, 6, 7, 15 and 25 against their head px. The size target wins; the camera is the director's to move.
- **Black on black.** SF in 26 and the silhouettes in 10, 14, 33-36 need their one highlight shape and the rim line, or
  they merge into one blob; boats in 35 rely on the grate's light bars to show four separate heads.
- **Shot 13.** Arms open wide + hostages on the floor is one frame from "a hold-up clown". The gun stays in the
  waistband, one arm only, wrist-led, and the head bows: an actor taking a room, not a man waving.
- **Police light on skin.** The hard red-blue swap must be rims and one wash on white cloth, never a full-face tint
  (red faces read as blood or rage). Faces keep their NIGHT skin value.

## 11. Missing poses (SHOT-SPEC "MISSING APIs" 1-8, each in the sheet look)

All eight use section 0's builds, line, fill and shade, and the simple hand. Names and options are SHOT-SPEC's.

1. **`sitDesk` (Talker; 12A, 19A) = sheet panel 3, mirrored for the story.** Seated on the desk's front edge, 3/4
   (q 0.6): hips on the edge (seat contact 0.10 H wide, contact shadow), torso back 8 degrees, resting on the planted
   RIGHT hand: palm flat on the pistol on the desk (side-on, barrel away from him), elbow 5 degrees short of straight.
   Legs = the sheet's cross, knee over knee: the right thigh level across the lap and foreshortened to 0.38, the right
   shin hanging 55-60 degrees off vertical across the left shin, toe down; the left leg hangs from the edge, toe
   down, not swinging. No sole to the camera. Jacket: the lower button is already open (sheet), the fronts part 0.04 H
   over the lap, 2 pull folds at the fastened button; 3 folds at the crossing knee, 2 behind the lower one.
   `o.ankle` 0..1: the right knee lifts 0.06 H (0.5) and the thigh settles over the left knee (1), 0.5 s, ease in-out.
   `o.lift` 0..1: the LEFT hand takes the handset from the cradle to the left ear; the head tilts 10 degrees onto it
   over 0.8-1.0; the coiled cord follows (`sway2`). `o.glove` 0..1 (19A): the right hand leaves the pistol and rises
   to chest height palm up with the lobes loosely curled (the sheet's raised hand exactly), then turns over once
   (0.6-1.0): edge band, thumb seam and sheen all in view, hand 150 px+.
2. **`aim(who, o)` (snipers; 3, 23A).** Belly down behind the parapet, 3/4 from behind and above: a low wedge, never a
   standing figure tipped over. The back = a foreshortened trapezoid (shoulders 1.0 bw nearest the rifle, hips 0.8 bw,
   0.55 of the standing trunk's length); legs in a V (feet 1.3 bw apart, toes out, the lugged soles toward the camera
   as two rounded shapes); elbows planted 1.1 bw apart; left hand under the fore-end, right at the grip; cheek on the
   stock. Head = the back of a black ball cap worn peak BACKWARD (the peak a crescent over the nape), one ear, the
   earpiece wire; bare forearms with their shade crescent. Black `#16171f` + ONE highlight shape `#3a3d4e` per form
   (shoulder blades, seat, each calf) + the light state's rim. No faces. `o.drop` 0..1: from a crouch (knees 80
   degrees, torso 45) to flat in 0.3 s, ease-out, the rifle arriving 0.1 s later, then one slow breath out (shoulders
   sink 0.01 H). `o.shift` 0..1: the right elbow slides 0.03 H out, the right shoulder rolls up 0.02 H and back, 0.6 s.
3. **`crawl(who, o)` (33) + `sitEdge(who, o)` (32A).** `crawl`: a feet-first slide on the back, 3/4 from above:
   nearest the camera the boot soles and the bent knees (up 0.12 H, 0.35 bw apart), heels braking (a clay puff at each
   brake), the duffel on the chest under both crossed forearms (hands `grip` on the webbing), elbows out to the walls,
   head lifted 20 degrees to look down past the boots: the face seen from above, hair and forehead large, the sheet
   eyes looking down under lids at 0.5, the chin behind the bag. Talker: shirt sleeves, the jacket folded inside out
   over the bag (lining `#b9b4b0`), the tie tucked in between the 2nd and 3rd button, gloves ON with their edge bands,
   the quiff intact with its 4 streaks. Planner: cap and beard. SIL1 / SIL2: flat fill, highlight shape, rim.
   `o.phase` 0..1 = the slide past the camera; the knees flex 10 degrees at each of two brakes (0.3, 0.7).
   `sitEdge` (bomb officer): seated on the hole's rim, 3/4, hips on the rim, mittens planted 1.2 bw apart, torso back
   10 degrees. `o.lower` 0..1: the left leg goes in over 0-0.5, the right over 0.4-1.0, the body rocking 4 degrees
   toward the entering leg; legs are cut at the rim (it returns the rim y), never drawn below floor level.
4. **`boat(who, o)` (34, 35).** Seated low on the tube or the floorboards: knees up and 0.5 bw apart, feet flat, back
   rounded (lean 15), head pulled 0.15 hh into the shoulders, forearms on the knees or one hand on the grab rope.
   Talker: jacket back on, tie still tucked in, cuffs even. Wig: he fills the boat's width; the apron bunched over the
   thighs in 3 folds with its stains showing; wig, band and glints exactly as standing. Planner: cap.
   `o.duck` 0..1: lean 15 -> 40, head -0.5 hh, shoulders up 0.03 H; from the camera above: the quiff, the wig's top
   with its off-centre strand crown, the cap's button. `o.cord` 0..1 (Planner, `sideFig`, kneeling on the right knee
   in the stern): the bare right hand `grip` on the red handle, one pull of 0.30 H, the elbow passing 60 degrees
   behind the trunk line, shoulders turning 20 degrees, the left hand braced on the cowl; 0.35 s ease-out, 0.4 s
   back; the three stained lobe tips readable. `o.tiller`: right `grip` on the tiller, elbow 100 degrees.
   `o.wigHand`: the Wig's LEFT latex hand flat on top of the wig, lobes spread over the crown, pressing it 0.03 hh
   flatter while it is held; the wig does not straighten.
5. **`edgeArm(o)` (4, 14, 15, 19B, 27, 29, 32B, 37, 40).** A forearm + hand entering from a frame edge: always
   forearm, then cuff, then hand; 110 px or more of forearm in frame; its two contour lines taper 12 % toward the
   wrist; cut clean by the frame edge, never ending inside the frame.
   | who | shot | forearm | at the wrist | hand |
   |---|---|---|---|---|
   | Talker | 4, 19B | grey sleeve, 2 sleeve buttons | 0.012 H white cuff, the glove's edge band | leather: `pin` (4), `grip` on two bag handles (19B) |
   | Planner | 14 | jacket sleeve pushed up in 2 folds, bare forearm below | work glove cuff | `grip`, stained lobe tips |
   | SIL2 | 14 | flat `#1b1e2c` + rim | - | glove shape `#2a2d3c` |
   | Wig | 15 | BARE forearm 0.07 H thick (sheet hand panel), the apron edge with 2 stains beside it | rolled latex ring | latex `gun`, muzzle down, 2 wrist creases |
   | P1 | 27 | bare forearm, a wristwatch | - | bare `squeeze`, then a two-lobe pinch, 320 px |
   | SF | 29 | black sleeve, an elbow-pad edge, one highlight shape | tac cuff strap | `tac` `grip` on the flashlight |
   | Bomb officer | 32B | olive sleeve, 2 soft segments in frame | mitten cuff | mitten `grip`, thumbs on top |
   | Wife | 37 | bare forearm | - | bare hand, one tone lighter than the arm |
   | P2 | 40 | bare forearm, the blue sleeve edge at the frame | - | pinch of thumb + one merged lobe |
6. **`blanket(o)` (17).** Grey `#9aa0a8`, shade `#828388`, ink contour, a lighter 0.008 H band `#b4b9c0` along the top
   edge. `o.open` 0..1: held by its top edge between P2's two hands 1.1 bw apart, thumbs in front, it drops open as a
   rectangle 0.62 H wide x 0.5 H long with 3 hanging fold lines, the lower edge 0.12 s late. `o.wrap` 0..1: the top
   edge goes over her far shoulder first, then the near one; at 1 it sits as a shawl: a roll behind the neck, two
   front edges meeting above the belly (the belly still breaks the outline), 3 folds from each shoulder, hem at
   mid-thigh, P2's hand on her back with the edge under it. It never crosses her arms' contours: her hands hold the
   front edges from inside.
7. **`flashlight(o)` (27, 29, 30, 31, 32B).** A black police flashlight, 0.25 m: barrel 0.03 m thick with 3 grip
   rings, a head flaring to 0.05 m over its front 0.05 m, a lens rim ring `#8d898b`, the lens `#fff4d6` when on, ONE
   highlight line along the barrel. Held in `grip` (lobes round the barrel, thumb along it): beside the cap (30), low
   and forward (31), in the tac glove (29: the 5 Hz tremble comes from the hand), or clamped under the upper arm (27:
   the head 0.06 m in front of the armpit, swaying 3 degrees with his breath). It returns the lens point and
   direction; the cone is the sets'.
8. **`revolver(o)` + the Guard's holster (6, 16).** The one real gun, built to look different from the robbers'
   automatics at 60 px: a short service revolver 0.19 m long, `#1a1c22`, a round cylinder bulge with 2 flute lines, a
   trigger guard, a rounded wooden grip `#6a4630` with one screw dot. Holster on his RIGHT hip on the wide black belt:
   dark leather `#2a2220`, a flap with one brass stud `#c9a44a`. `full`: flap shut, the wooden butt 0.03 H above it.
   `empty`: flap open and hanging, swinging +-12 degrees at 1.2 Hz, damped, on each step; the inside `#120c0e`. In the
   Wig's left `grip`: latex lobes round the wooden butt, barrel down, carried 0.7 s, then behind the apron bib.
