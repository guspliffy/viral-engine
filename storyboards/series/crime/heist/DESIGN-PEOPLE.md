# Gardner heist: people design spec (Fable 5.2, 3 Dec 2026)

For the builder: type this as written. Where a number is given, use it; do not restyle. Sets, props, cameras and light
are Opus's (DESIGN-SETS); this file owns every body, face, hand, piece of clothing, pose and the acting.
Story: `STORY.md` **v2** (3 Dec; shot 19 and 34 are gone, 35b is new). Shot numbers below are STORY's.
Look: the approved Villisca v4 people (`/mnt/project-files/videos/old-cartoon/crime-villisca/design/design-sheet-v4-characters.jpg`,
`-faces.jpg`, `-acting.jpg`): soft egg heads, big clear eyes with one highlight, thin warm ink, flat fill + ONE shade tone,
1 : 6.1 heads. Only the year changes: 1990 instead of 1912.
**Status: draft 1, before Sol's reference sheets.** After Jonny picks a sheet (`SOL-REFS-PEOPLE.md`), sections 1-7 are
rewritten to the picked sheet; section 0 (rig) and section 8 (shots) stay.

## 0. Shared rig

**Where the code goes.** New file `tools/svg2d/lib/crime-heist-people.mjs` (people only; Opus's sets live in their own
lib: one owner per file). Copy the PEOPLE kit of `tools/svg2d/lib/crime-villisca.mjs` unchanged and build on it; do NOT
edit crime-villisca.mjs (its film is approved). The parts to copy, by line (find again with
`node tools/svg2d/apiindex.mjs tools/svg2d/lib/crime-villisca.mjs`): `idle` + `lifeE` (243-252), the head kit `HD`, hair,
`hatF`, `eyeF`, `browF`, `mouthF`, `mousF`, `headL` / `headF` / `headBackL` / `headSideL` (254-533), the people block
`MPP`, `simpleHand`, `arm`, `ik2`, `armS`, `fig`, `figGeo`, `W_`, `cast`, `sideFig`, `turnaround` (534-960), `glove`
(1331). Keep `attachedArm` / `attachedNeck` from `tools/svg2d/lib/limbs.mjs` exactly as the Villisca rig calls them, and
keep the head-check collector (`HC`) so `headcheck` can run. Deterministic: `h2()` seeds and clip time only.

**Units.** Card px as in `fig()`: feet at y 0, y up is negative, `H` = height, `bw` = shoulder width, head half-sizes
`hw` / `hh` from `HD`. Head height chin to crown = 2.05 * hh (125 px for hh 61). A frame size in section 8 is given as
**head px** (chin to crown, without cap, in the 1080x1920 frame): card scale K = head px / (2.05 * hh). The cap adds
0.45 hh on top. Views: `q` 0 = front, +-0.7 = true 3/4 (default for every acting shot), `sideFig` = profile, `back`.

**Ink and shade.** `PAL.ink`, widths as the rig (`LW`). Shade = one flat tone per form, `mix(col, "#1a1440", 0.42)`
(the rig's `dkOf`), on the side away from the shot's key light. Night never turns a person black: Opus's grade may
darken a figure by at most 35 %, and every dark-navy figure carries a **rim line** on its light side: 3 px (frame px),
`#7f97c8` in moon or street light, `#e8a860` in lamp light, along cap, shoulder, sleeve and trouser edge (design guide A8).

**New rig parts to add (all opt-in, defaults keep the Villisca pictures):**

| name | what | numbers |
|---|---|---|
| `hat: "cap8"` in `hatF` | the 8-point police cap, front / 3/4 / profile / back | section 1 |
| `e.brim` 0..1 | cap-brim shadow on the face (ONE flat shape) | section 1 |
| `mous: "chev"`, `mous: "block"` + `d.mousTilt`, `d.mousGap` | the two fake moustaches | sections 1, 2 |
| hair `style: "pony"`, `"curl"`, `"crop"` | low ponytail; short tight curls; short back and sides | sections 3, 4, 1 |
| mouth `"half"` | the uneasy half smile | section 3 |
| `e.tape` 0..1 | duct tape wrapped round the head over the eyes | section 5 |
| `d.older` 0..1 | GUARD about 17 years on (shot 35b) | section 3 |
| `e.sweat` 0..1 | one sweat drop running from the tape to the jaw | section 5 |
| `e.press` -1..1 | cheek flattened on a wall (sign = which side) | section 5 |
| hand poses `"thumb"`, `"pinch"` | thumb press; thumb + one merged lobe closing on a small thing | below |
| `gloved: true` on an arm | hand drawn in glove colour + a cuff seam | section 1 |
| `arms: "cuffed"` + `cuffTo` | wrists behind the back in handcuffs, free or round a pipe / bench leg | section 5 |
| `pose: "floor"` | seated on the floor, knees up or legs out | section 5 |

**Hands (Jonny's rule, the one exception to detail).** Only the rig's simple hand: one silhouette, a clear thumb, 3
rounded lobes, no knuckles, nails or creases. Turn OFF the "small nails on the open fingers" option. Every hand is on an
arm made by `armS` (two bones, bent elbow, one continuous sleeve). New poses, same silhouette rules:
- `thumb`: the `grip` fist turned thumb-side to camera, the thumb one rounded lobe 0.55 palm-widths long pointing at
  the target. Press = the thumb tip travels 0.12 palm widths and the lobe flattens 10 %.
- `pinch`: thumb lobe and ONE merged finger lobe meet at their tips, the other fingers folded into the palm shape.
A hand is ON its prop with the thumb on the other side of it. A hand doing a shot's action is 150 px wide or more.

**Acting params (every person, every shot, the whole shot).** From `idle(seed)` / `lifeE`: `blink`, eye `dart`, `breath`,
slow head `turn` + `nod`, weight `shift`, `sway` / `sway2` (hair and cloth, with a lag). Per shot: `q`, `tilt`, `e.turn`,
`e.look [x, y]`, `e.lid`, `e.brow` (+ = worried, inner ends up; - = frown), `e.shock`, `e.mouth`, arm targets and hand
poses, `walk` phase, `lean` (new: torso rotation about the hips in degrees, -30..45, applied to everything above the
waist; arm lengths do not change). A pose held over 1 s gets a second key (weight change, a hand move, a head move).
Talking mouths follow the line's syllables (`open` / `line` / `tight` changing every 2-3 frames), never one O held.
Two people in one shot never share an expression or a blink frame.

**Two acting families (this is the film's contrast).**
- GUARDS = **alive and nervous**: full idle; fear raises it (`breathP` 2.2 s, `breathK` 1.6, darts twice as often).
- FAKE COPS = **still**: `still: true` (the preacher's setting: breath only, a rare slow blink nobody sees under the
  brim, no weight shift, no eye darts). They move only on purpose, each move one slow ease (0.5-0.9 s, ease in-out, no
  overshoot, no bounce) and then they are still again. Never a comic pose, never a grin, never a fast gesture, never
  hands in the air. Their heads tilt (5-12 degrees) instead of nodding.

## 1. The fake cops: shared uniform (COP_S and COP_T)

Read sentence: "two policemen, and something about them is wrong". They must pass as 1990 Boston patrolmen at a glance.

**Colours.** uniform navy `#232a46`, shade `#151a30`, rim as section 0 · shirt collar `#9fb4d2` (a 1-finger sliver at
the neck) · tie `#12141f` · cap navy `#1d2340`, cap band `#11141f`, visor `#0c0d14` with ONE soft highlight stroke
`#5a6488` · badge and buttons silver `#c9ced6`, shade `#8b93a3` · belt and gloves black leather `#17161d`, glove
highlight `#3d3f52` · shoes `#101017` · skin COP_S `#dcae8c`, COP_T `#e4b594`.

**Cap (`hat: "cap8"`), in head units, origin = skull middle.** Band: from y -0.58 hh to -0.80 hh, as wide as the head
+ 0.06 hw each side. Crown: sits on the band and overhangs it: 8 points, of which the front view shows 3 flats (corners
at x = -1.34, -0.62, +0.62, +1.34 hw; top edge y -1.38 hh at the front peak, -1.24 hh at the side corners), the top
edge a SOFT polygon (corners rounded r 0.08 hw: it must read as points, not as a round beret and not as spikes). The
crown tips forward: front peak 0.10 hh higher than the back. Visor: a crescent from the band's lower edge, 1.02 hw wide
each side, reaching down to y -0.40 hh at the centre (it covers the brows and the upper lid line in a front view).
Badge: a shield 0.36 hw wide x 0.34 hh on the crown front, silver, a darker inner oval, NO lettering, one white glint
that travels 0.1 hw when the head turns. A thin silver chin strap line above the visor. 3/4: the crown's far flats
squeeze with `e.turn` like the far cheek; profile: visor sticks out 0.75 hw in front of the brow, crown overhangs the
back of the skull by 0.2 hw; back: band + crown, short hair and neck under it (never a face part).
Hair under the cap: `style: "crop"`: only sideburns (to the ear's middle) and the nape show, `#2a2428` (S), `#3a2e26` (T).
The cap moves with the head as its child (test at tilt +-12 and turn +-0.86).

**Brim shadow (`e.brim`, default 0.85 for both; this hides the faces).** One flat shape, colour
`mix(sk, "#141a3a", 0.62)`, from the visor's lower edge down to a soft curved lower edge at y = lerp(-0.40, +0.30, brim) hh
(at 0.85: just under the nose tip), clipped to the face. Inside it: brows and eyes are drawn 25 % lighter than the shadow
only (they are barely there); NO eye whites. Below it the moustache, mouth and jaw are in full light: the viewer reads
these men by moustache and chin. `e.glint` 0..1: two small cold catch-lights (r 0.035 hw, `#cfe0ff`, opacity = glint)
where the eyes are; used on three beats only (shots 5, 10, 30). The shadow is never lighter than the cap (guide A6).
When the head tilts back (shot 1, COP_S looks up at the camera) the lower edge rises to brim 0.6, not further.

**Jacket and body (`W_` entries, `kind: "pants"`).** A short patrol jacket ending at the belt: one piece from the
shoulders, a knit waistband 0.03 H high (3 rib strokes), a zip line down the centre with a silver pull, a turned-down
collar with points, two chest pocket flaps with a silver button each, a silver shield badge 0.11 bw wide on the wearer's
LEFT chest (no lettering), a shoulder patch on each upper sleeve (a rounded shield, `#3a4470` with a `#c9a44a` edge, a
blank centre), epaulette straps with one button. Folds: 2 diagonal pull lines from each armpit, 2 creases inside each
elbow, the waistband pulls the cloth into a soft overhang (a 0.02 H roll shaded underneath). Trousers navy with a pressed
front crease (one fine line per leg) and a break over the shoe. Belt black, 0.022 H, silver buckle, on it from the
wearer's right: a snap pouch (the handcuff case), a short black baton ring; NO holster and no gun anywhere in the film.
Gloves (`gloved: true`): black leather, the simple hand 1.15 x normal size, a seam line where the glove meets the sleeve,
one highlight stroke along the back of the hand, one on the thumb. Gloves are on in EVERY shot.

**Why they look fake only on a second look (picture cues, never said).** (1) The moustaches are one tone darker than the
sideburns, with a hard, even lower edge and a waxy highlight stroke instead of the rig's hair strokes. (2) COP_T's sits
crooked (section 2). (3) The badges carry no number plate. Nothing else: uniforms fit, shoes shine.

**Predator posture (shots 5, 10, 14, 30).** Lean from the HIPS (`lean` 25-40), back straight, head lower than the
shoulders' line would put it (`tilt` toward the victim 8-12), chin down so the brim shadow covers more (brim 1.0), one
hand planted (desk, knee, the victim's shoulder), the other still. The lean takes 0.8 s and stops; then only breath.
The victim's head is always lower in frame than the cop's cap.

## 2. COP_S (the shorter one, does the talking) and COP_T (the taller one)

| | COP_S | COP_T |
|---|---|---|
| `W_` H / bw | 760 / 232 (stocky: `waistK` 0.9, `hipK` 0.8) | 835 / 216 (long: legs 52 % of H) |
| `HD` hw / hh | 55 / 60, jaw 1.0 (square), `age: 1`, browW 1.3 | 50 / 64, jaw 0.84 (long chin), `age: 1`, browW 1.0 |
| seed | 71100 | 71200 |
| nose | 1.1, broad | 1.2, long |
| moustache | `"chev"`: the rig's `full` shape, 15 % narrower, ends turned DOWN past the mouth corners by 0.06 hh; `#1c1618`; straight (`mousTilt` 0) | `"block"`: a thick straight bar, 1.5 x the `full` height, square ends; `#1a1416`; **crooked** |
| neck | `neckK` 0.56 (thick) | `neckK` 0.42, an Adam's apple bump (one shade arc) |
| in the pair | front man: stands half a step ahead, hands free, talks | half a step behind and to the side, carries the flashlight, shuts doors, does the lifting |
| mouth when talking | small: `line` / `tight` / `open` at 60 % width; the moustache hides the upper lip; the jaw moves 0.03 hh | never talks |
| tell | tilts his head to the right before he speaks | rolls his neck once, slowly, before he works (shots 9, 17); wears a steel wristwatch on the LEFT wrist, under the glove cuff (shot 22) |

**The crooked moustache (COP_T, shot 1's "one wrong thing").** `mousTilt` 9 degrees about the point under the nose
(his left end 0.09 hh LOWER than his right), shifted 0.05 hw toward his left, and `mousGap` 1: under the higher end a
2 px (card) shade sliver shows between moustache and lip, as if that end has come unstuck. Same in every shot of the
film. In shot 1 (a small grey monitor) use 12 degrees so it survives the monitor's size.
**Three details out of love, COP_S:** the shirt collar's sliver of pale blue is the only light thing on him; his tie
knot is a touch too big (a clip-on); breath lifts the chest badge so its glint slides.
**COP_T:** his cap sits 0.04 hh lower on the brow than COP_S's; the flashlight hangs from his left hand by habit even
when off; his jacket sleeves are 0.012 H short, so a ring of glove cuff always shows.

**Flashlight handling (both; the lamp and beam are Opus's).** Held in a `hold` fist, thumb on top, low at the hip when
walking, raised beside the cap (hand at ear height, elbow out and bent 90 degrees) when looking down at somebody. When
the lens points within 25 degrees of the camera the glare covers the holder's face: that is wanted (shots 2, 9, 30).

## 3. GUARD (23, opens the door; the viewer's person)

Read sentence: "a kid in a uniform that is too big for him". Sympathetic in every frame: never a sly look, never a
glance over the shoulder, never narrowed eyes, never a smile that is not nervous.

**`HD`.** hw 49, hh 60, jaw 0.86, sk `#efc3a2`, iris `#5f7f9a` (grey-blue, big: this face must act), blush 0.22, `kid`
0.25 (slightly bigger, lower eyes and a softer nose than the men: he reads as young), browW 0.8, hair `#7a5632`,
`style: "pony"`, seed 71300. A few chin hairs: 5 short strokes under the lower lip, 30 % opacity (he cannot grow a beard).
**Hair `"pony"` (the rig's three layers; Jonny: hair never in front of the neck or face wrongly).**
- face layer: a centre part, the hair swept back over the top, the hairline high at the temples; one loose strand
  0.5 hh long falls from the part to his right brow (sways, `sway2`); the ears are fully visible.
- back layer (drawn BEFORE neck and body): the gathered hair behind the skull, a tie (a plain dark elastic) at the
  nape 0.1 hh under the skull's base, then the tail: 1.5 hh long, 0.42 hw wide at the tie, tapering to a soft point,
  lying down the BACK between the shoulder blades, 5-6 strand strokes, a lighter streak. Front view: only a 0.15 hw
  sliver of the tail shows beside the neck on one side, behind the collar. Profile and back views show it whole. It hangs
  plumb when the head tilts (`e.hang`) and swings with a 0.12 s lag on any fast head move; it NEVER lies over a shoulder
  to the front (except lying free on the floor side in shot 12, see 5).
**Face.** Default: brow +0.25, lid 0.05, mouth `half`. **Mouth `"half"`:** the `line` mouth with ONE corner (his left)
raised 0.045 hh and pulled 0.03 hw outward, a small cheek crease at that corner, the other corner level; lips closed.
It flickers: every 1.5-2.5 s (seeded) it drops to `line` for 0.2 s and comes back.
**Body, `W_`.** H 772, bw 176 (narrow), `waistK` 0.66, `neckK` 0.38 (thin neck in a wide collar), `kind: "pants"`.
**Uniform (a size too big; this is the character).** Museum guard uniform, warm against the blue night:
shirt `#cdbb93` (shade `#a8946c`), trousers `#4d4638` (shade `#34302a`), tie `#5a2c2c`, belt `#2a2420`, shoes `#2a2220`
(worn, a pale scuff on one toe), a brass oval badge on the wearer's left chest (blank), a dark shoulder patch (blank).
- shoulder seams sit 0.06 bw OUTSIDE and 0.012 H below his real shoulders (the sleeve head droops: 2 fold strokes there);
- the collar stands 0.05 hw away from the neck all round (a dark gap), the tie knot hangs 0.02 H below the collar button;
- sleeves reach the thumb's base: the cuff covers the hand's heel, 3 stacked folds above the cuff;
- the shirt blouses over the belt (an overhang of 0.02 H), the belt is pulled to its last hole with 0.09 bw of spare
  end hanging; trousers bunch in 3 folds over the shoes;
- a ring of 5 keys on a belt clip at his right hip (swings with `sway`, a child of the hip).
**Hands:** bare, the simple hand, slightly small (0.95). **Stance:** weight on one leg, shoulders a little forward,
the free hand often on his own neck or tie (never across the torso as a straight forearm: guide A4.4).
**Years later, `d.older` 1 (shot 35b only; about 40).** The same man, recognisable at once by the ponytail and the
eyes: hair `#6a5038` with 5-6 grey streaks at the temples, the hairline 0.06 hh higher at the temples, the ponytail
shorter (1.0 hh) and thinner; `kid` 0 (adult eyes and nose), a softer jaw line, 2 fine lines at each outer eye corner
and one beside each mouth corner, lower brows (0.03 hh), a short greying stubble as 14-16 dots on chin and upper lip,
thinner lips, the neck a little forward. No tape marks, no uniform: a plain dark crew-neck jumper `#3a4050` over a
grey T-shirt edge. Tired, steady, not bitter.
**Three details out of love:** the loose strand at his brow; the spare belt end; a wristwatch with a wide leather
strap that shows only when the too-long sleeve rides up (shots 1, 6).

## 4. GUARD2, MORNING

**GUARD2 (25, rarely on nights).** `HD`: hw 55, hh 60, jaw 1.02 (round), sk `#d9a37c`, iris `#4a3626`, hair `#2a2220`
`style: "curl"` (a short cap of tight curls: the outline is 9-10 small scallops, 6 curl ticks inside; ears visible),
browW 1.2, blush 0.12, seed 71400. Soft double-chin line (one shade arc under the jaw). `W_`: H 778, bw 236, `waistK`
1.0, `hipK` 0.88, `neckK` 0.52. The SAME uniform colours as GUARD but it FITS (seams on the shoulders, cuffs at the
wrist) and is tight across the belly: 2 horizontal pull creases at the lowest shirt button; sleeves rolled once
(`roll`). Carries the long black flashlight in the right hand. Default face: brow 0, lid 0.3 (sleepy), mouth `line`.
Differs from GUARD at phone size by: width, dark curly hair, darker skin, rolled sleeves, no ponytail.
**Details:** a pen in the chest pocket; a thermos-shaped bulge in the right trouser pocket; he walks heel-first, slowly.

**MORNING (shot 33 only, the next shift, about 45).** `HD`: hw 52, hh 61, jaw 0.95, sk `#e6b896`, hair `#6a625e` grey at
the temples `style: "side"`, `age: 1`, `mous` none, round wire glasses (the rig's spectacles from Mary Peckham), seed
71500. `W_`: H 785, bw 214. The guard uniform, fitting, under an open tan car coat `#b79a6a` (`coat`, `coatOpen`), a
long flashlight in the right hand, a ring of keys still in the left. He must NOT read as a thief coming back: bare
head (no cap), no gloves, no moustache, a PALE coat, and his face is lit by the bounce of his own beam within the first
6 frames. He is the only person in the film who hurries.
**POLICE: dropped in STORY v2** (old shot 34 is gone). Nothing to build.

## 5. Special states

**Taped eyes, `e.tape` (shots 11-14, 16, 18, 29, 30, 33; guards only).** Grey duct tape wound round the whole head over the
eyes. A band centred on the rig's eye line, 0.46 hh high (it covers the brows and stops just above the nostrils),
following the head's curve (in a 3/4 it squeezes with the far cheek; in profile it runs from the nose bridge over the
ear's top to the back of the skull; from behind it crosses the hair). It is 3 wraps: three bands 0.2 hh high, each
offset 0.06-0.09 hh and rotated +-3 degrees (seeded), so the top and bottom edges are stepped. Colours: tape `#8d9098`,
shade (lower third of each wrap + the side away from the light) `#666a75`, ONE highlight stroke per wrap `#bfc3ca`, ink
edge as the rig. 4-5 short diagonal wrinkle ticks where it crosses the temple, a torn end with a 3-notch ragged edge
stuck down at his right temple. The tape is drawn AFTER the front hair (it flattens the hair: the hair outline dents
0.04 hw under the band) and GUARD's loose strand is caught under it with its tip sticking out below. The nose tip and
nostrils stay visible under the band (a dent in the lower edge over the nose bridge). GUARD's ponytail leaves under the
band. Under tape the eyes do not act, so the rest must: mouth, nostrils (2 small arcs that widen 20 % on an in-breath),
head tilt and turn toward sounds (a listening head: an ear leads, chin up 5-10 degrees), shoulders, breath, sweat.
The tape is never lighter than the lit cheek and never white.

**Sweat, `e.sweat` 0..1 (shot 14; a first bead already in 12).** One drop: a teardrop 0.11 hw wide x 0.16 hh, fill
`#cfe3f2`, a white dot highlight, ink 1.2. Path on GUARD's camera-side cheek: it swells out from under the tape's lower
edge at the outer eye corner (0-0.25), runs down the cheek along the face outline's inside by 0.18 hw (0.25-0.85, ease
in), hangs on the jaw (0.85-0.95), drops (0.95-1). It leaves a wet track: a 2 px line `#f7d9c4` at 50 %. Two still
beads sit on the forehead above the tape and one on the upper lip.

**Face on the wall, `e.press` (shot 8, and GUARD2 in 9).** The figure is in profile to the wall (`sideFig`), the HEAD
turned back toward camera to a 3/4 (`e.turn` 0.55 toward camera) so the face acts: the wall-side cheek is flattened
against the wall plane (the head outline is clipped to the wall line and that cheek's curve bulges 0.06 hw along the
wall above and below the contact; the mouth corner on that side is pushed 0.04 hw toward the centre, lips slightly
parted), the nose tip 0.05 hw from the wall. A contact shadow on the wall the full height of the head. Shoulder and
chest on the wall too; the body leans in 8 degrees, feet 0.25 H back from the wall and apart (kicked wide).
Fear (guide A6: never a smile): brow +1, shock 0.8 (white above the iris), the camera-side eye looks back toward the
men behind him, mouth a small `o` going to `tight`.

**Cuffed, `arms: "cuffed"`.** Both arms go BEHIND the torso (`behind: true`): elbows out to 0.6 bw from the centre and
back, wrists together at the small of the back, 0.05 H under the waist line. Front and 3/4 views: the hands are hidden;
the state reads from shoulders pulled back and down, elbows showing past the waist on both sides, the chest pushed
forward. Back, 3/4-back and profile views: the two hands as loose `grip` fists, backs together, the cuffs on the
wrists: two steel rings (outer width 0.5 hw-of-GUARD = 25 card px, band 6 px, `#c9ced6`, shade `#7d8594`, one glint
each) joined by 2 chain links; the sleeve cuffs pushed up 0.02 H by the steel. Always attached: wrist inside ring, ring
on arm. `cuffTo: "pipe" | "leg"`: the chain passes behind a vertical pipe / the workbench leg (Opus's set gives the
position); the wrists sit one each side of it and the figure cannot lean further than 0.12 H from it: when he pulls
(shot 18) the chain goes straight, the rings bite into the cuffs' sleeve folds, the shoulders rock, the pipe does not move.

**On the floor, `pose: "floor"` (shots 12, 14, 16, 18, 29, 30, 33).** Seated on the floor, back toward the pipe / bench.
Hips at y 0.11 H above the floor (the seat spreads: the hip outline 10 % wider), trunk upright or slumped by `lean`.
- GUARD: knees up: thighs rise from the hip to knees at y -0.36 H, 0.30 H in front of the hips; shins down to feet flat
  on the floor, 0.42 H in front; the too-long trousers ride up and show a strip of grey sock. 3/4 view (q 0.6).
- GUARD2: legs out straight in front, feet fallen outward (toes at 30 degrees), belly resting on the thighs; profile or
  3/4 (q -0.6, facing the other way from GUARD so the two silhouettes differ).
Contact shadows under seat and heels. Heads hang (`tilt` forward 10-18) except when listening. GUARD's ponytail is
caught between his back and the pipe, its end bent outward to one side.

## 6. ISABELLA (shot 37; a PAINTING of her, never a living figure)

Read sentence: "an old painted portrait of a lady in black, and she is watching". After Sargent's 1888 portrait as an
idea (standing, facing us, hands joined), not a copy.
**Built on the rig, then repainted:** `fig` front view (q 0), woman's proportions, H 780, bw 168, `kind: "long"`.
- **Painted look (how it differs from living people):** NO black ink: outlines in warm umber `#4a2e22` at 60 % of the
  rig's width, and none at all between dress and background shadow (lost edges). Three values per form instead of two
  (light, mid, shade), edges of the tone shapes slightly ragged (jitter 2 px) like brush marks; 14-18 visible brush
  strokes on the dress and background (short curved strokes, 8 % lighter or darker); a craquelure of 20-30 hairline
  cracks (1 px, `#2a1c16` at 25 %) mostly in the dark areas; a soft varnish glare band top-left. She stays inside Opus's
  gold frame, clipped by it.
- **Face.** `HD`: hw 47, hh 60, fem, jaw 0.82, sk `#ecd3bd` (pale), blush 0.2, iris `#5a6a78`, lipK 0.35, hair `#6a3a26`
  auburn `style: "pin"` (up, a small knot high at the back, a soft wave at the temples). Brow 0, lid 0.2, mouth: closed,
  corners level, the faintest lift (the `line` mouth, sm 0.1). Eyes straight at the viewer: `look [0, 0]`, both irises
  centred, catch-lights on the same side. She is plain, upright, sure of herself; not pretty-doll, not sinister.
- **Dress.** Black `#17151c`, mid `#262330`, light `#3a3646`: short cap sleeves, a deep V neckline with a pale skin
  triangle, close at the waist, the skirt falling straight out of frame at mid-thigh (the picture shows her to the
  thighs). Bare forearms. **Arms:** both hang in a long soft oval and the hands join LOW in front, at hip height: the
  simple hands, one over the other, thumbs hidden (elbows 0.56 bw out, so the arms make a loop, never a forearm across
  the body, never dark wrist bands).
- **Pearls.** A choker of 9 pearls with one ruby drop `#a02a34`; a double rope of pearls round the waist (2 x 16 pearls,
  r 0.035 hw-of-head, `#f2ead8` with a white dot each) with a ruby drop at the centre front. The pearls are the
  brightest things in the picture after the eyes.
- **Background inside the frame:** dark red-gold brocade, one large pattern ring centred behind her head like a halo
  (`#8a5a2a` on `#4a2420`), 4 pattern repeats, no lettering.
- **Acting (a painting cannot move; the light does).** No blink, no breath. Opus's candle light slides across her eyes;
  the people rig answers it: `e.candle` 0..1 lifts a horizontal band 0.5 hh high over the eyes by +35 % luminance, warm
  (`#ffcf8a` overlay 30 %), flickering +-6 % at 7-9 Hz (seeded); the catch-lights and each pearl's dot flicker with it.
  The slow push-in is the camera's. Her eyes must be 60 px wide or more each when the band crosses them.

## 7. Sheets the builder renders for the self-check (design brief step 2)

1. Turnaround (front, true 3/4, profile, back) at head 180 px: COP_S, COP_T, GUARD, GUARD2, MORNING (front + 3/4 only).
2. Faces sheet at head 450 px: COP_S and COP_T at brim 0.85 and 1.0 (+ glint); GUARD `half`, fear, taped, taped + sweat,
   older (35b); GUARD2 sleepy, surprised, taped; MORNING puzzled; Isabella.
3. Acting sheet, the film's own poses: thumb on the buzzer (1) · COP_S leaning on the desk (5) · GUARD on the wall,
   cuffs closing (8) · the lean to the ears (10) · both guards on the floor (12) · taped close-up (14) · GUARD2 pulling
   his cuff (18) · the two leaning over the guards (30) · the balcony walk with the watch (22) · two silhouettes with rolls (32) · MORNING on the stairs (33).
4. 12 fps strips: frame 0 over 0-2.3 s; shot 8; shot 10; shot 14; shot 18's two basement cuts; shot 30.
5. Black-fill test (every figure black on mid grey, 360x640) of shots 2, 5, 8, 10, 12, 22, 30, 32, 33, 35: who is who?
6. `headcheck` on every turn and tilt used in section 8 (heads on necks; caps on heads; tape on heads; tail behind).

## 8. Shot by shot (people only)

"Head px" = chin to crown in the 1080x1920 frame, the MINIMUM. Left / right hand = the character's own. Faces and cap
tops stay below the caption band: eyes at y 780 or lower, a cap top at y 520 or lower. Shots with no person: 4, 15,
24, 25, 26, 36, 38 (and the second halves of 22 and 33: the silent desk, the empty walls) (beams, objects and light only; nothing of mine).

| # | who, view | pose and acting (what moves) | hands and props | face | size |
|---|---|---|---|---|---|
| 1 | GUARD: right forearm and hand only, from lower right, seen from above-front. COP_S + COP_T on the monitor: front view, head and shoulders, grey monitor tones | Hand hovers over the buzzer, a 3 px tremble, presses at 0.4 s (thumb down 0.12 palm), holds, lifts at 1.1 s; the too-long cuff slides back and shows the watch. Monitor: COP_T (right, higher) stands still; COP_S (left) tilts his head back toward the lens at 1.2 s (brim 0.85 -> 0.6, no eyes), then down again | GUARD right: `thumb` on the buzzer, the other lobes curled against the desk edge. Cops: hands out of the monitor's crop | Cops: brim shadow to the nose; lit moustaches; COP_T's crooked at 12 degrees. No guard face in this shot | Guard hand 260 px wide. Monitor heads: 190 px (COP_T), 175 (COP_S), so the monitor picture is 460 px wide or more |
| 2 | COP_S + COP_T: front view from a low camera, near-silhouettes with the street lamp's rim (`#e8a860`) on caps and shoulders | The door swings in; COP_S steps over the sill first (one slow step, heel first), COP_T one step behind on his left, ducking the cap 4 degrees under the frame. No hurry. Their shadows (Opus) carry the same 8-point caps | COP_T left: flashlight, off, at the hip. COP_S: hands empty, open, relaxed | none readable: faces are dark; only the cap badges glint once | COP_T 900 px tall, COP_S 820; heads 135 px+ (silhouette) |
| 3 | A: COP_T from behind (3/4 back, left foreground), his hand on the door. B (push past his shoulder): GUARD, true 3/4 (q 0.6) facing the cops | COP_T pushes the door shut with a flat hand without looking at it (0.6 s), his shoulder stays in the left third as a dark out-of-focus shape. GUARD: weight shifts back half a step, a swallow (neck bob 3 px at 5.0 s), his right hand goes up to the back of his own neck at 5.3 s, the loose strand sways | COP_T left glove: `palm` flat on the door edge, fingers up. GUARD right: `palm` on his nape (elbow out to the side, bent); left hangs, fingers curling | GUARD: mouth `half` flickering; brow +0.4; lid 0; eyes go COP_S -> COP_T's glove -> COP_S; one double blink | Glove 280 px wide. GUARD head 240 -> 420 px at the end of the push (30 % of frame width or more) |
| 5 | COP_S: 3/4 (q -0.6), leaning on the desk from the visitor side. GUARD behind the desk, standing, 3/4 (q 0.6). COP_T: back by the door, front view, still | COP_S leans in from the hips over 0.8 s (`lean` 28), plants his forearm, then tilts his head 12 degrees to his right and speaks. GUARD leans back 6 degrees as COP_S comes down; blinks twice. COP_T does not move at all (breath) | COP_S right: forearm flat on the desk top, glove `palm` down, fingers toward the guard; left: thumb hooked in his belt. GUARD: both hands on the desk edge, `grip`, thumbs under. COP_T: flashlight low in the left, right hand at his side | COP_S: brim 1.0, glint 0.6 on "familiar", mouth talks small. GUARD: brow +0.5, mouth `half` -> `line`, eyes on the cap's shadow | COP_S head 240 px, GUARD 220, COP_T 150 |
| 6 | GUARD: left hand and forearm, his knee, seen under the desk edge (side-on) | The fingers hang 60 px from the red button; at 11.6 s they twitch 20 px toward it and stop; the knee jiggles (4 px, 5 Hz) for the first second, then goes still | left: `open`, relaxed, the fingertips toward the button, the long cuff over the hand's heel, the watch strap showing | none | Hand 220 px wide; button to fingertip gap 60 px |
| 7 | Same framing. GUARD: hand, then legs in profile walking away past the kneehole. COP_S: legs and shoes only, beyond the desk, front view, feet apart | The hand closes to a loose fist (0.3 s), slides off the desk edge and away from the button as the knees straighten; two walking steps out of frame, trousers bunching on the shoes, keys swinging at the hip. COP_S's shoes do not move; one heel turns out 10 degrees as the guard comes round | left: `open` -> `grip`, leaves frame at 14.2 s | none | Hand 220 px; legs 700 px knee to floor zone as framed |
| 8 | GUARD: profile to the wall, head turned back 3/4 (section 5 `press`). COP_T behind him (3/4 back, cropped at the chest). COP_S: arms and cap brim only, low right | Arrives on the wall on frame 3 (the body 60 px of travel, ponytail swings forward past the shoulder line behind him and falls back 0.12 s late), COP_T's hand holds him there; COP_S brings the second wrist behind the back and closes the cuff: the ring swings shut at 15.9 s, GUARD's shoulders jump 6 px on the click, then his breath comes fast | COP_T left glove: `palm` flat between the shoulder blades (fingers up); right holds GUARD's left elbow, `grip`. COP_S left: `grip` round GUARD's right wrist; right: `pinch` on the cuff's open ring, closing it. GUARD: hands behind, loose fists | GUARD: brow +1, shock 0.8, eye looking back, mouth `o` -> `tight`; cheek flattened. Cops: no faces (COP_T's brim and moustache at the top edge at most, brim 1.0) | GUARD head 300 px; cuffs 220 px across both rings; gloves 170 px |
| 9 | GUARD2: front view walking toward camera down the corridor, then turned to profile on the wall. COP_T: steps out of the side dark, profile | GUARD2: slow heel-first walk, flashlight swinging its glare across the lens; sees GUARD on the wall, stops mid-step (the raised foot hangs 0.15 s, then down), brows up. COP_T rolls his neck once, takes one long step, his hand lands on the shoulder and turns him to the wall in one slow quarter turn (0.5 s); the flashlight drops to arm's length, beam to the floor | GUARD2 right: `hold` on the flashlight, thumb on top. COP_T right glove: `palm` on GUARD2's far shoulder; left: `grip` on GUARD2's right wrist (the flashlight arm), pushing it down | GUARD2: lid 0.3 -> shock 0.7, brow +0.8, mouth `open` small, then eyes shut tight at the wall (`press` 0.6). COP_T: brim 1.0 | GUARD2 head 150 px far -> 230 at the stop; COP_T head 230 |
| 10 | Camera at the wall looking back. GUARD (left) and GUARD2 (right): heads and shoulders, front 3/4, turned to the wall = toward us, low in frame. COP_S: front view, comes down between and behind their heads | COP_S's cap rises into frame between them and leans in over 0.8 s (`lean` 35), his mouth stops beside GUARD's left ear; a hand settles on each guard's outer shoulder. He says it barely moving. GUARD's eye slides toward him without the head turning; GUARD2 squeezes his eyes shut. After the line: 0.4 s where only the guards breathe | COP_S gloves: left `palm` on GUARD's shoulder, right on GUARD2's, fingers forward over the shoulder line, thumbs behind | COP_S: brim 1.0, glint 1 on "robbery", mouth `tight`/`open` at 60 %, no smile. GUARD: brow +1, shock 0.6, look hard left, mouth `tight`, lower lip pressed. GUARD2: eyes shut, brow +0.7, mouth `open` small (different from GUARD) | Guards' heads 300 px each; COP_S head 340 px, his cap top at y 520 or lower |
| 11 | Guard POV. COP_T: gloves only, huge, from both sides | The right glove brings the roll across the view left to right three times (0.45 s each, the roll growing in frame); the left glove holds the free end at the left edge, then smooths each stripe down with the thumb. Calm, even | right: `grip` through the tape roll's core (thumb outside); left: `pinch` on the tape end, then `thumb` smoothing | none (between passes, 4 frames of COP_T's lit moustache and brim shadow may show in the gap: crooked) | Gloves 330 px wide; tape band 260 px high per stripe |
| 12 | GUARD: `floor`, knees up, 3/4 (q 0.6), cuffed to the pipe. GUARD2: `floor`, legs out, 3/4 the other way (q -0.6), cuffed to the bench leg | Both taped. GUARD: head hangs, shoulders shake on the breath, he tests the cuff once (shoulders rock, chain straightens, stops). GUARD2: breathes through the mouth, his head turns slowly toward GUARD's sound. Ponytail end bent out beside the pipe | Both `cuffed` (`cuffTo` pipe / leg): hands hidden behind; elbows out | GUARD: tape, mouth `tight`, nostrils working, one bead forming at the tape's edge. GUARD2: tape, mouth `open` small | Heads 170 px each; seated figures 520 px tall |
| 13 | COP_S: gloves only, from below-front | The left glove flips the wallet open with the thumb (0.25 s), tilts it to the light; the right brings the flashlight over it; the thumb slides the ID card half out of its window (0.5 s) and taps it once | left: `grip` under the wallet, thumb on top flipping the flap, then `thumb` on the card; right: `hold` on the flashlight | The ID card's photo: GUARD front view, neutral, ponytail side sliver, `line` mouth, flat photo colours; grey bars for text | Gloves 260 px wide; card 340 px wide; photo head 115 px |
| 14 | GUARD: close, 3/4 (q 0.35), taped, head and shoulders, on the floor. COP_S: mouth, moustache and brim edge only, at the top right by GUARD's ear | The sweat drop runs the whole shot (`e.sweat` 0 -> 1 over 1.4 s, then a second bead forms). He swallows on "keep quiet"; on "a reward" the head lifts 5 degrees and turns 0.15 toward the voice, lips part. COP_S's mouth moves small and slow, then draws back out of frame | GUARD: `cuffed`, shoulders only. COP_S: no hands | GUARD: tape; mouth `tight` trembling (1 px, 9 Hz) -> parted `open` at 30 % on "reward"; nostrils flare; the caught strand quivers. COP_S: lit chin and `chev` moustache, brim shadow above | GUARD head 760 px (60 % of frame width); COP_S mouth + moustache 240 px wide; drop 40 px |
| 16 | GUARD: `floor`, 3/4, close-medium. GUARD2: behind him, soft, turning | On the smash: GUARD's head jerks UP and toward the ceiling in 3 frames (tilt -16, chin up), shoulders up 8 px, ponytail whips 0.12 s late; then a held listening pose, an ear leading, breath stopped 0.5 s. 6 dust specks land and stay on hair and shoulder | `cuffed` to the pipe: the chain straightens on the jerk | tape; mouth `o` (small) on the jerk, changing to `tight` by 0.4 s (never held as a hole) | GUARD head 360 px; GUARD2 head 150 |
| 17 | COP_T: gloves and forearms only | Rolls nothing: one slow, straight cut. The right glove draws the knife along the canvas edge (500 px of travel over 2.4 s, constant speed), the left presses the canvas flat just ahead of the blade and hops forward twice. The sleeve is short: the glove cuff ring shows | right: `hold` round the knife handle, thumb along the spine; left: `palm` flat on the canvas, fingers spread as 3 lobes | none | Gloves 240 px wide |
| 18 | Gallery: COP_T's right glove and forearm, COP_S's left glove with the flashlight at the edge. Basement cut 1: GUARD, `floor`, 3/4, taped, medium-close. Basement cut 2: GUARD2, `floor`, 3/4 BACK (the cuffs toward camera) | Gallery: the right glove peels the cut canvas up and back off the stretcher in one long arc, in 2-3 pulls; each pull ends on a crash and a hard cut. Cut 1 (0.5 s): GUARD flinches: head ducks into the shoulders in 3 frames (shoulders up 10 px, chin down, turned 0.2 away from the sound), ponytail late, then a tremble. Cut 2 (0.6 s): GUARD2 twists hard against the cuff once (shoulders rock 14 px, the chain snaps straight, the bench leg does not move), his head swinging to profile, chin up | COP_T right: `pinch` on the canvas corner -> `grip` as it comes free. COP_S left: `hold` on the flashlight. GUARD: `cuffed` (hidden). GUARD2: `cuffed`, `cuffTo` leg: both fists visible, 8 % tighter, the rings pressing the rolled sleeves | GUARD: tape, mouth `tight` -> a small `open` gasp for 3 frames, nostrils wide. GUARD2: tape in profile, mouth `open` on the pull (teeth), different from GUARD | Gloves 200 px wide. GUARD head 380 px (the cut is short: big and centred). GUARD2 head 250 px, wrists + cuffs 200 px |
| 20 | COP_S: gloves only (COP_T's capped head from behind, low foreground left, optional). 1.2 s | Both gloves lift the small painting straight out of its frame (0.5 s) and tilt it 10 degrees into the beam; before it has settled, the right glove lets go and is already reaching, open, toward the next frame at the right edge (0.4 s, the same slow ease: greed without hurry) | start: both at the picture's side edges, fingers behind, thumbs in front (`grip`); end: left keeps the picture, right `open` reaching, fingers leading | none; a back-view cap only | Gloves 190 px wide; back head 300 px if used |
| 21 | A (43.3-45.5): COP_T, 3/4 back, full figure. B: COP_S's right glove, close | A: COP_T lowers the huge framed picture: arms wide, knees bending, back straight, sets its foot down and leans it on the cabinet (1.6 s), lets go one hand at a time. B: the glove comes in from the right, hovers 0.2 s, takes the tiny etching between thumb and one lobe and lifts it away | A: both `grip` on the frame's sides at shoulder height. B: `pinch` on the etching | A: back of the head, cap; no face | A: figure 700 px tall, head 115. B: glove 300 px wide, etching 120 px |
| 22 | COP_T (in front) + COP_S: profile walk (`sideFig`) along the courtyard balcony, seen across the courtyard through the balustrade arches, moonlit, rim `#7f97c8`. Then a cut to the silent desk (no person) | They WALK: 1.5 steps/s, even, upright, in step half a beat apart; no looking around, no crouch. COP_S carries one rolled canvas under his arm. At 48.2 s COP_T, without breaking step, lifts his left forearm (elbow bent 100 degrees, forearm level in front of the chest's lower edge, away from the body so it is clear of the torso in profile), the right glove pushes the left glove's cuff back with one thumb stroke, the cap dips 8 degrees to the watch for 0.5 s, the arm goes down, he keeps walking. COP_S never looks at him | COP_T left: `grip` fist turned so the watch (a steel disc, one cold glint as it turns) faces him; right: `thumb` at the left cuff, then back to the flashlight hanging in it (beam on the floor ahead). COP_S left: arm round the roll, `grip` under its front end; right swings | profiles: visor line, nose tip, moustache bump, chin; no eyes (brim 1.0). The watch glint is the brightest point on them | COP_T 700 px tall (head 105 px, profile silhouette with rim); COP_S 640 px. The lifted forearm + watch must be 150 px across, clear against a pale wall or moonlit arch, not against his own jacket |
| 23 | COP_T: gloves and forearms, close | Three screws come out (the screwdriver turns, wrist rolling); the glove stops, taps the screwdriver's shaft twice on the frame (the only impatience in the film: small, slow); the other glove closes on the eagle, twists 25 degrees and snaps it off, turns it over once in the palm | right: `hold` on the screwdriver; left: `grip` round the eagle, then `palm` up with the eagle lying in it | none | Gloves 220 px wide; eagle in the palm 160 px |
| 27 | GUARD: profile walk (`sideFig`), full figure, then a 3/4 head turn. FLASHBACK: figure colours cooled (`mix(col, "#7088b0", 0.25)`), no fear anywhere | Earlier, relaxed: a slow, slightly bouncy walk (1.4 steps/s), shoulders loose, keys swinging, ponytail swaying; headphones round his neck (a thin band + 2 foam pads, off the ears). Passing the Manet he turns his head to it (0.4 s), looks 0.6 s, turns back and walks on. Just a guard on a round | right: `hold` on the flashlight, low, beam ahead on the floor; left swings | lid 0.25 (bored), brow 0, mouth `line` with a soft end; eyes on the picture during the glance; one slow blink. NOT `half`, not furtive | Head 190 px, figure 1160 px |
| 28 | GUARD: 3/4 back from inside the hall, at the side door; his head goes to profile in the opening. FLASHBACK colours | Pushes the door open 40 degrees, leans his head and one shoulder out, looks along the street one way (0.7 s), wind lifts the strand and ponytail tip, his shoulders lift once (cold), pulls back, the door closes; a small shrug of the collar. Plain, unhurried; he never looks behind him and never at the camera | left: `grip` on the door bar, thumb under; right: flat `palm` on the door frame at chest height (bent elbow) | profile: lid 0.2, brow 0, mouth `line`; eyes forward along the street; one blink in the wind | Head 200 px, figure cropped at the knees |
| 29 | GUARD (near) + GUARD2 (behind, soft): `floor`, taped; a slow push from both guards onto GUARD's taped face, 3/4 (q 0.4), 2 s. During the night: tape ON | Nothing happens, on purpose: two men breathing out of step (GUARD `breathP` 2.4 s, GUARD2 3.1 s, mouth-breathing). When the footsteps above STOP (at about 0.8 s) GUARD's breath stops mid-in-breath and is held to the end; his head rises 6 degrees and turns 0.2, an ear leading toward the ceiling; GUARD2's head turns the other way toward the stairs. A dried sweat track on GUARD's cheek, one bead still on the jaw. The caught hair strand moves with the last out-breath, then is still | both `cuffed` (hidden); GUARD's shoulders pulled back against the pipe | GUARD: tape; mouth parted (`open` at 20 %) while breathing -> closes to `tight` when the steps stop; nostrils still. GUARD2: tape, mouth `open` small | GUARD head 300 px -> 700 px at the end of the push; GUARD2 head 150 px at the start |
| 30 | Low camera at the guards' level. GUARD + GUARD2: `floor`, 3/4, low in frame. COP_S (left) + COP_T (right): front 3/4, standing over them, cropped at the knees | The cops arrive as a beam first, stop, then both lean down from the hips over 0.9 s (`lean` 38 and 30): COP_S with his hands on his own knees, head tilted right, speaks. COP_T raises the flashlight beside his cap and points it down into GUARD's taped face; a rolled canvas under his other arm. GUARD turns his face away from the heat of the light (`e.turn` 0.4 over 0.5 s), shoulders up to his ears; GUARD2 holds perfectly still, mouth shut | COP_S: both gloves `palm` on his knees, elbows out. COP_T right: `hold` on the flashlight at ear height, elbow out, bent 90; left: arm round a rolled canvas (tube 0.5 bw long showing), `grip` under it. Guards `cuffed` | COP_S: brim 1.0, glint 0.8, talks small; at the end ONE mouth corner lifts 0.02 hh under the moustache for 0.4 s (not a smile shape, no teeth). COP_T: face lost in the flashlight glare. GUARD: tape, mouth `tight`, chin dimpled; GUARD2: tape, lips pressed white | Cops' heads 260 px, their cap tops at y 520 or lower; guards' heads 200 px |
| 31 | COP_S: gloves only, close | The right glove presses eject with the thumb, takes the cassette as it rises and draws it out (0.7 s), exits right. The left glove takes the printout's hanging end, pulls it taut and tears it off sideways along the bar (0.3 s), folds it once in the hand | right: `thumb` on the button -> `grip` on the cassette's end, thumb on top; left: `pinch` -> `grip` on the paper | none | Gloves 240 px wide |
| 32 | COP_T + COP_S: profile walk, full silhouettes with a street-lamp rim, toward the car | They walk, they do not run (1.6 steps/s). COP_T first, two rolled canvases on his right shoulder, steadied; COP_S behind, one long roll under his left arm, looks once back at the museum over his shoulder (cap turns 0.3 s), gets in. Trunk and doors are Opus's | COP_T right: `grip` on the rolls on his shoulder (elbow high, bent); left swings. COP_S left: arm round the roll, `grip` under its front end; right: `grip` on the car door handle | silhouettes; brim line and moustache bump readable in profile, no eyes | COP_T 560 px tall, COP_S 510; heads 85 px (silhouette only, see risks) |
| 33 | MORNING: front 3/4 (q 0.5), coming down the basement stairs toward camera, full figure then knees-up. GUARD + GUARD2: `floor`, taped, low foreground (3/4 back and profile), in his beam. Then a whip to the empty walls (no person) | The beam first (glare for 4 frames), then MORNING quick down the last three steps (2.6 steps/s, a hand skimming the wall); he stops dead on the bottom step, the beam drops from the lens onto the two men and its bounce lights his own face; the keys slip from his left hand (they hang, then fall, 0.3 s). GUARD flinches from the light first (he thinks they are back: shoulders up, face turned away 0.4), then, at the different footsteps, his head comes round toward them and his mouth falls open; GUARD2 sags sideways against the bench, chest heaving | MORNING right: `hold` on the flashlight at chest height, thumb on top; left: `grip` on the key ring -> `open`, the hand staying half raised. Guards `cuffed` | MORNING: shock 0.8, brow +0.9, mouth `open` (a real gasp, 50 % width, no tongue), glasses catching the beam's bounce as two pale arcs. GUARD: tape, `tight` -> `open`; a dried track on the cheek. GUARD2: tape, `open`, breathing | MORNING head 150 px on the stairs -> 240 px at the stop; guards' heads 200 px |
| 35 | COP_T + COP_S: front view, pure shadow figures (flat `#141a30`, a cold rim on one side, no faces, no badges) | They stand still; only jacket hems and breath move for 1 s, then even that stops as they become stone. For the dissolve: each figure's outline is the gravestone's outline's start: cap top = the stone's arched top, shoulders = the stone's shoulders, feet together = the base. COP_T's stone is the taller and narrower, COP_S's the shorter and wider | arms hang, hands `open` at the thighs, slightly away from the body (so the arms read before they merge into the stone's sides) | none | COP_T 900 px tall, COP_S 820 |
| 35b | GUARD, `d.older` 1 (about 40): close, front (q 0.15), head and shoulders, in shadow: one soft warm side light from his right (Opus), the far half of the face in a blue shade, eyes in the light | Shakes his head slowly: `e.turn` 0.15 -> -0.15 -> +0.2 -> 0.1, two slow swings in 1.8 s, the short ponytail and a temple strand following late; a breath in through the nose before the first swing; the eyes stay on one point just below the lens the whole time (the head moves round the gaze) | none in frame | lid 0.35 (tired); brow +0.3; mouth `line`, the lower lip pressing up once mid-shot; no smile, no anger, no tears; one slow blink at the end. The old `half` mouth never appears here | Head 720 px (57 % of frame width); eyes 85 px wide each and lit |
| 37 | ISABELLA: painted, front, to the thighs, inside the frame | Section 6: the painting does not move; `e.candle` slides a warm band up from her hands to her eyes over 1.6 s and stays there, flickering; pearl dots and catch-lights flicker with it | hands joined low, bare forearms in a loop | eyes straight at us, lid 0.2, closed mouth with the faintest lift | Head 300 px; each eye 60 px wide |

## 9. Risks and notes for the director

- **Shot 1, the crooked moustache.** On a monitor inside a close-up, with a hand acting next to it, 12 degrees on a
  moustache about 80 px wide is a second-viewing detail at phone size. It will not be read in 2.3 s by most viewers.
  That is fine for a cue that is never spoken, but if Jonny wants it SEEN: the monitor must fill 55 % of frame width
  and the thumb must wait until 0.4 s as written.
- **Shot 32.** Wide street, two silhouettes with a car: the figures cannot reach the guide's 640 px. They read as
  "two capped men carrying long rolls" by silhouette only; the rolls must be 300 px long and lighter than the men.
- **Shot 9.** Walk, stop, turn, wall, cuffs in 2.2 s is two shots' worth of acting: the cuffs are heard, not shown.
- **Shots 12, 29, 30 and 33** need the `floor` pose, cuffs behind a pipe and up to four heads at once; build these first.
- **Shot 22.** The watch check is a profile silhouette on a far balcony behind a balustrade: at 105 px heads the
  WATCH will not read, only "he lifts his arm and looks at it". Ask Opus for a closer balcony angle (figures 700 px or
  more) and a pale arch behind the forearm, or the beat is lost. Balusters must not cross the forearm.
- **Shot 18.** Two basement cuts of about half a second each: one big clear move per cut, heads centred, or they flash by.
- **Shot 33.** A man with a flashlight on those stairs is exactly shot 30's picture. Pale coat, bare head and his lit,
  shocked face inside 6 frames are what stop the viewer reading "the thieves again" (unless Jonny wants that half-second scare).
- **Shot 35b.** "Years later" has to read without a caption: the grey streaks and stubble need a 700 px head and light on the eyes.
- **The guard is never drawn as a suspect.** Shots 27 and 28 are the only place the film could accuse him by acting;
  they are specced bored and plain on purpose. Do not add a glance, a pause at the door, or a smile.
