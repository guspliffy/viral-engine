# Gardner heist: people design spec (Fable 5.2, 3 Dec 2026)

For the builder: type this as written. Where a number is given, use it; do not restyle. Sets, props, cameras and light
are Opus's (DESIGN-SETS); this file owns every body, face, hand, piece of clothing, pose and the acting.
Story: `STORY.md` **v2** (3 Dec; shot 19 and 34 are gone, 35b is new). Shot numbers below are STORY's.
Look: the approved Villisca v4 people (`/mnt/project-files/videos/old-cartoon/crime-villisca/design/design-sheet-v4-characters.jpg`,
`-faces.jpg`, `-acting.jpg`): soft egg heads, big clear eyes with one highlight, thin warm ink, flat fill + ONE shade tone,
1 : 6.1 heads. Only the year changes: 1990 instead of 1912.
**Status: draft 2 (3 Dec).** Sections 1-7 are rewritten to Jonny's pick on Sol's reference sheets ("Guards as is, cops
fixed"; frame 0 keeps OUR hand) and to the one Fable check of the v1 sheets (`FABLE-CHECK.md`, items F1-F10). Sections
0 and 8 changed only where an item says so; changed rows of section 8 carry a `*`. Where v1 was built to a number and
did not read, the number here is pushed: the read is the goal (guide A13).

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
A true 3/4 has the far shoulder 70 % as wide as the near one and the chest turned 30-40 degrees (v1's 3/4 was the
front view again: guide A4.3).

**Ink and shade.** `PAL.ink` (the rig's warm brown, never black), widths as the rig (`LW`). The line does NOT grow
with the card scale: 3 px in the frame for heads up to 450 px, 4 px above (F5: v1's close-ups and the frame 0 hand came
out 6-12 px and near-black, a second style next to Villisca and next to the sets). Shade = one flat tone per form,
`mix(col, "#1a1440", 0.42)` (the rig's `dkOf`), on the side away from the shot's key light.
**In a set (F5).** No figure keeps its sheet colours: every fill takes the set's MODE grade (DESIGN-SETS table: the
same grade colour at 75 % of the set's amount), then the lit side goes +18 % toward the MODE's `hot` where a pool
reaches it. Check value: the guard shirt `#cdbb93` in the basement is `#857f70` outside the bulb pool and `#c9ae82`
inside it. No fill on a figure is lighter than the centre of the pool it stands in. Night never turns a person
black: the grade darkens a figure by at most 35 %, and every dark-navy figure carries a **rim line** on its light
side: 3 px (frame px), `#7f97c8` in moon or street light, `#e8a860` in lamp light, along cap, shoulder, sleeve and
trouser edge (design guide A8). A contact shadow sits under every foot, seat and planted hand.

**New rig parts to add (all opt-in, defaults keep the Villisca pictures):**

| name | what | numbers |
|---|---|---|
| `hat: "cap8"` in `hatF` | the 8-point police cap, front / 3/4 / profile / back | section 1 |
| `e.brim` 0..1 | the cap's cast shadow on the face: clipped, curved, two skin tones (never a box) | section 1 |
| `mous: "walrus"`, `mous: "brush"` + `d.mousTilt`, `d.mousGap` | the two fake moustaches, hair shapes above the lip (v1's `"block"` and `"chev"` are deleted) | section 2 |
| hair `style: "pony"`, `"curl"`, `"crop"` | low ponytail from the nape; short tight curls; short back and sides | sections 3, 4, 1 |
| mouths `"half"`, `"gasp"`, `"pant"` | the uneasy half smile; the two fear mouths | sections 3, 5 |
| `e.tape` 0..1 | duct tape wrapped round the head over the eyes | section 5 |
| `d.older` 0..1 | GUARD about 17 years on (shot 35b) | section 3 |
| `e.sweat` 0..1 | one sweat drop running from the tape to the jaw | section 5 |
| `e.press` -1..1 | cheek flattened on a wall (sign = which side) | section 5 |
| hand poses `"press"`, `"thumb"`, `"pinch"` | the frame 0 hand seen from above; thumb smoothing or pushing; thumb + one merged lobe closing on a small thing | below |
| `gloved: true` on an arm | hand drawn in glove colour + a cuff seam | section 1 |
| `arms: "cuffed"` + `cuffTo` | wrists behind the back in handcuffs, free or round a pipe / bench leg | section 5 |
| `pose: "floor"` | seated on the floor, knees up or legs out | section 5 |

**Hands (Jonny's rule, the one exception to detail).** Only the rig's simple hand: one silhouette, a clear thumb, 3
rounded lobes, no knuckles, nails or creases. Turn OFF the "small nails on the open fingers" option. Every hand is on an
arm made by `armS` (two bones, bent elbow, one continuous sleeve, upper arm = forearm, 2 crease lines inside the
elbow; never a U-shaped hose, never a straight tube: F7). New poses, same silhouette rules:
- `press` (shot 1, Jonny: "thumb hovering over the buzzer, never a thumbs-down"; F1: v1's fist with the thumb up read
  as a thumbs-up). The hand is seen from ABOVE, its back to the camera as one broad plate (guide A2, the view that
  names a hand), the wrist toward the frame's lower right corner. Plate 1 palm-width (pw) wide and long. Three finger
  lobes on its far edge, touching for their first third, loosely curled so 0.4 pw of each shows, resting on the panel
  with a contact shadow. The thumb leaves the plate's LEFT side 0.3 pw from the wrist, 0.5 pw long, one rounded lobe
  with a soft bend, pointing to 9-10 o'clock at the button. Hover = the tip 3 cm over the button: a soft thumb shadow
  on the button, offset 14 px. Press = the tip moves 12 px, the shadow closes to 0, the lobe flattens 10 %, the button
  sinks 6 px. The thumb is never vertical in frame, never alone against empty background, never pointing down out of
  a fist. 60 % of the button and its whole bezel stay visible round the thumb.
- `thumb` (shots 11, 13, 22, 31): the `grip` fist with the thumb one rounded lobe 0.55 pw long, lying ALONG the
  thing it smooths or pushes (tape, card, cuff, eject key), always touching it. Travel 0.12 pw on a push.
- `pinch`: thumb lobe and ONE merged finger lobe meet at their tips, the other fingers folded into the palm shape.
A hand is ON its prop with the thumb on the other side of it. A hand doing a shot's action is 150 px wide or more.
A hand that enters from a frame edge brings 250-350 px of sleeve with it.

**Acting params (every person, every shot, the whole shot).** From `idle(seed)` / `lifeE`: `blink`, eye `dart`, `breath`,
slow head `turn` + `nod`, weight `shift`, `sway` / `sway2` (hair and cloth, with a lag). Per shot: `q`, `tilt`, `e.turn`,
`e.look [x, y]`, `e.lid`, `e.brow` (+ = worried, inner ends up; - = frown), `e.shock`, `e.mouth`, arm targets and hand
poses, `walk` phase, `lean`. A pose held over 1 s gets a second key (weight change, a hand move, a head move).
Talking mouths follow the line's syllables (`line` / `tight` / `pant` changing every 2-3 frames), never one O held.
Two people in one shot never share an expression or a blink frame.
**`lean` (F2: v1 drew it as a rotation in the picture plane, so a cop toppled sideways).** A bend from the hips,
-30..45 degrees, arm lengths unchanged.
- In `sideFig` (profile): a rotation of everything above the waist about the hip. This is the only view where the
  body turns in the picture.
- In front and 3/4 views toward the camera: FORESHORTENING, no rotation. Trunk height x cos(lean); the shoulders drop
  with it and come 4 % wider; the head grows 0.4 % per degree and sits lower, over the collar (the neck disappears at
  25 degrees); the cap shows 0.2 hh more of its crown top; hands are planted (ledge, knees, a shoulder). Feet and
  hips stay where they were.
- Head `tilt` is separate and never more than 12 degrees.

**Two acting families (this is the film's contrast).**
- GUARDS = **alive and nervous**: full idle; fear raises it (`breathP` 2.2 s, `breathK` 1.6, darts twice as often).
- FAKE COPS = **still**: `still: true` (the preacher's setting: breath only, a rare slow blink nobody sees under the
  brim, no weight shift, no eye darts). They move only on purpose, each move one slow ease (0.5-0.9 s, ease in-out, no
  overshoot, no bounce) and then they are still again. Never a comic pose, never a grin, never a fast gesture, never
  hands in the air. Their heads tilt (5-12 degrees) instead of nodding. Their mouths never show an inside: no teeth,
  no tongue, no red.

## 1. The fake cops: shared uniform (COP_S and COP_T)

Read sentence: "two policemen, a short wide one and a tall thin one, and something about them is wrong". They must
pass as 1990 Boston patrolmen at a glance. Jonny on Sol's sheet: clearly different men (height AND build), the taller
one's crooked moustache visible, real danger, faces in cap shadow but never a flat grey box, never comic or
grumpy-cartoony. The v1 uniform and cap read as police and stay as they are.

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
Hair under the cap: `style: "crop"`: only sideburns (to the ear's middle) and the nape show, `#3a2c28` (S), `#4a3a30` (T).
The cap moves with the head as its child (test at tilt +-12 and turn +-0.86).

**Brim shadow (`e.brim`, default 0.85): a cast shadow, never a box (F2).** v1 was a see-through grey rectangle wider
than the head with two pale ovals in it. The rules:
- **Clipped to the face.** Skin only: it never covers hair, the outer half of an ear or the background, and it is a
  child of the head: it turns, tilts and squeezes with the far cheek in a 3/4. Opaque.
- **A curved lower edge.** An arc, lowest on the nose line at y = lerp(-0.30, +0.28, brim) hh (at 0.85: the nose
  tip), rising 0.22 hh toward both cheek edges. So the lower cheeks, the nose tip (a lit wedge 0.12 hw wide while brim
  is 0.85 or less), the moustache, the mouth and the jaw are in full light: the viewer reads these men by moustache
  and chin. The arc never crosses a moustache: clamp its lowest point to 0.02 hh above the moustache's top edge.
- **Two steps of the skin's own colour.** Core `mix(sk, "#2a1c3a", 0.64)` (COP_S `#6a5158`, COP_T `#6d535a`), and
  under it an edge band 0.08 hh high of `mix(sk, "#2a1c3a", 0.30)` (COP_S `#a78273`) that follows the arc. Never grey.
- **Eyes darker than the shadow, not paler.** Each socket is a soft almond `mix(core, "#141024", 0.25)`; in it a dark
  iris disc `#1a1420`, r 0.11 hw; a thin lighter line on the lower lid (`mix(core, sk, 0.25)`). No eye white, no pale
  oval. Brows: ink strokes at 55 % opacity, level (`brow` 0): an angled frown is the grumpy cartoon.
- `e.glint` 0..1: one small cold catch-light per eye (r 0.035 hw, `#cfe0ff`, opacity = glint). Three beats only
  (shots 5, 10, 30).
- The shadow is never lighter than the cap band (guide A6). When the head tilts back (shot 1, COP_S looks up at the
  camera) it rises to brim 0.6, not further.

**Jacket and body (`W_` entries, `kind: "pants"`).** A short patrol jacket ending at the belt: one piece from the
shoulders, a knit waistband 0.03 H high (3 rib strokes), a zip line down the centre with a silver pull, a turned-down
collar with points, two chest pocket flaps with a silver button each, a silver shield badge 0.11 bw wide on the wearer's
LEFT chest (no lettering), a shoulder patch on each upper sleeve (a rounded shield, `#3a4470` with a `#c9a44a` edge, a
blank centre), epaulette straps with one button. Folds: 2 diagonal pull lines from each armpit, 2 creases inside each
elbow, the waistband pulls the cloth into a soft overhang (a 0.02 H roll shaded underneath). Trousers navy with a pressed
front crease (one fine line per leg) and a break over the shoe. Belt black, 0.022 H, silver buckle, on it from the
wearer's right: a snap pouch (the handcuff case), a short black baton ring; NO holster and no gun anywhere in the film.
Gloves (`gloved: true`): black leather, the simple hand 1.15 x normal size, a seam line where the glove meets the sleeve,
one highlight stroke along the back of the hand, one on the thumb. Gloves are on in EVERY shot, and a glove is always
on a forearm that leads to a body or to a frame edge (150 px of sleeve or more: F5, v1's gloves floated in 18).
Stance: weight on one leg, the other knee soft, the arms not the same (one thumb at the belt, or the flashlight).

**Why they look fake only on a second look (picture cues, never said).** (1) Both moustaches are one tone darker than
the sideburns. (2) COP_T's sits crooked, with one end lifted (section 2). (3) The badges carry no number plate.
Nothing else: uniforms fit, shoes shine.

**Predator posture (shots 5, 10, 14, 30).** `lean` 25-40 from the HIPS by the rules of section 0 (toward the lens it
is foreshortening), back straight, head lower than the shoulders' line would put it (`tilt` toward the victim 8-12),
chin down so the shadow covers more (brim 1.0), one hand planted (ledge, knee, the victim's shoulder), the other still.
The lean takes 0.8 s and stops; then only breath. The victim's head is always lower in frame than the cop's cap.

**Never comic (each of these was on the v1 sheets).** No open mouth; no sideways bend; no head tilt over 12 degrees;
no pointed or curled moustache ends; no angled brows; no raised open hands; the two cops' heads never touch or
overlap (80 px of air between the caps at head 250); a cop is never a small whole figure popping up at the bottom of
a frame (in 8, COP_S is forearms, gloves and a brim edge).

## 2. COP_S (the shorter one, does the talking) and COP_T (the taller one)

| | COP_S | COP_T |
|---|---|---|
| `W_` H / bw | 742 / 258 (shoulder : height 0.35). A boxer: deep chest, `waistK` 0.94, `hipK` 0.84, no belly; legs 47 % of H | 852 / 208 (0.24). Long: legs 53 % of H, `waistK` 0.80, arms 3 % longer so the glove hangs at mid-thigh |
| `HD` hw / hh | 57 / 58, jaw 1.06 (wide, square), `age: 1`, browW 1.3 | 48 / 66, jaw 0.80 (long chin), `age: 1`, browW 1.0 |
| seed | 71100 | 71200 |
| nose | 1.1, broad | 1.2, long |
| neck | `neckK` 0.60, only 0.04 H of it showing: the head sits low between the shoulders, the cap nearly on them | `neckK` 0.40, 0.075 H long, an Adam's apple bump (one shade arc); the head carried 0.03 H forward (a 4 degree stoop) |
| moustache | `"walrus"`: the rig's `full` shape (Josiah's on the Villisca sheet), 0.70 hw wide, 0.13 hh thick in the middle, the lower edge a soft M (a 0.02 hh dip under the nose), ends ROUNDED, stopping 0.03 hh below the mouth corners; 5 strand strokes a side; `#2a1e1c`; level | `"brush"`: a straight, combed-down cop moustache, 0.84 hw wide (0.08 hw past each mouth corner: never a narrow block under the nose), 0.14 hh thick, top edge following the nose base with a 0.03 hh notch at the middle, ends rounded; 6 strand strokes, one highlight stroke; `#33241e`; **crooked** |
| in the pair | front man: stands half a step ahead, hands free, talks | half a step behind and to the side, carries the flashlight, shuts doors, does the lifting |
| mouth when talking | the mouth line stays visible UNDER the moustache; only the lower lip line moves (0.02 hh) and the jaw (0.03 hh); never an inside | never talks |
| tell | tilts his head to the right before he speaks | rolls his neck once, slowly, before he works (shots 9, 17); wears a steel wristwatch on the LEFT wrist, under the glove cuff (shot 22) |

**The difference check (measure it on the turnaround, F2).** Side by side on one ground line: the cap tops are 110-115
card px apart (0.85 of a head); COP_S's shoulder line is 24 % wider although he is 13 % shorter; in black fill at
360x640 a stranger says "a short wide one and a tall thin one". With GUARD at 772 = 1.78 m they stand 1.71 m and
1.96 m (Opus re-checks the marks; COP_T's cap clears the 2.15 m door by 12 cm, which is why he ducks it in shot 2).
COP_S is shorter than the guard and twice as solid: he threatens by width and stillness, COP_T by height.

**The crooked moustache (COP_T, shot 1's "one wrong thing"; Jonny: it must be visible).** `mousTilt` 10 degrees about
the point under the nose (his left end 0.10 hh LOWER than his right), shifted 0.06 hw toward his left, and `mousGap`
1: the last 0.18 hw of the HIGH end stands off the lip: a lit skin sliver 0.03 hh between moustache and lip there,
and a 2 px (card) shadow under that end, as if it has come unstuck. The mouth line under it is LEVEL: a level mouth
under a tilted moustache reads as "stuck on", a tilted mouth reads as a smirk. Same in every shot. On the faces sheet
(head 450 px) the low end sits 30 px under the high end. On the monitor in shot 1 use 14 degrees. COP_T's lower face
is in full light whenever it is in frame: for him brim stops at 0.85 except inside a flashlight glare.
**Three details out of love, COP_S:** the shirt collar's sliver of pale blue is the only light thing on him; his tie
knot is a touch too big (a clip-on); breath lifts the chest badge so its glint slides.
**COP_T:** his cap sits 0.04 hh lower on the brow than COP_S's; the flashlight hangs from his left hand by habit even
when off; his jacket sleeves are 0.012 H short, so a ring of glove cuff always shows.

**Flashlight handling (both; the lamp and beam are Opus's).** Held in a `hold` fist round the knurled grip, thumb on
the far side, low at the hip when walking, raised beside the cap (hand at ear height, elbow out and bent 90 degrees)
when looking down at somebody. When the lens points within 25 degrees of the camera the glare covers the holder's
face: that is wanted (shots 2, 9, 30).
**Canvas rolls (F8).** On the shoulder with the hand lying over the roll, or under the arm with the forearm in FRONT
of the roll and the hand under its front end. A roll never crosses a chest with no arm round it.

## 3. GUARD (23, opens the door; the viewer's person)

Sol's guards sheet, as picked. Read sentence: "a kid in a uniform one size too big". Sympathetic in every frame:
never a sly look, never a glance over the shoulder, never narrowed eyes, never a smile that is not nervous.
v1 at the first numbers read as a slim man in a shirt that fits (F6), so the numbers below are pushed.

**`HD`.** hw 49, hh 60, jaw 0.86, sk `#efc3a2`, iris `#5f7f9a` (grey-blue, big: this face must act), blush 0.22, `kid`
0.25 (slightly bigger, lower eyes and a softer nose than the men: he reads as young), browW 0.8, hair light brown
`#8a6438`, `style: "pony"`, seed 71300. A few chin hairs: 5 short strokes under the lower lip, 30 % opacity.
**Hair `"pony"`: a LOW ponytail (the rig's three layers; Jonny: hair never in front of the neck or face wrongly).**
- face layer: a centre part, the hair swept back over the top, the hairline high at the temples; one loose strand
  0.5 hh long falls from the part to his right brow (sways, `sway2`); the ears are fully visible.
- the gather: 6-7 strand lines converge down the back of the skull to a plain dark elastic at the NAPE, 0.08 hh
  under the skull's base (v1 left the skull at mid-height: a girl's high tail).
- the tail: 1.4 hh long from the elastic, 0.40 hw wide there, tapering to a soft point 0.12 hw wide, a gentle S
  (0.06 hw off the straight line), 5-6 strand strokes and one lighter streak. Never straight-edged (v1's read as a
  board on his back in shot 8).
- by view: BACK and 3/4 back: whole, drawn over the collar and the shirt back, between the shoulder blades (v1's back
  view had no tail, only a dark V at the collar). PROFILE: whole, 0.1 hw clear of the neck, lying on the upper back.
  FRONT and 3/4 front: drawn BEFORE neck and body, only a 0.15 hw sliver beside the neck on one side, behind the
  collar. It hangs plumb when the head tilts (`e.hang`), swings with a 0.12 s lag on any fast head move, and NEVER
  lies over a shoulder to the front (except free on the floor side in shot 12, see 5).
**Face.** Default: brow +0.4, lid 0, mouth `half`. **Mouth `"half"` (F4: v1 lifted both corners, a pleased smile):**
the `line` mouth with ONE corner (his left) raised 0.045 hh and pulled 0.03 hw outward with a small cheek crease, the
OTHER corner 0.012 hh below level; lips closed, never teeth. It needs the brows (inner ends up) and a gaze that leaves
the other man's face for 0.3 s about once a second. It flickers: every 1.5-2.5 s (seeded) it drops to `line` for
0.2 s and comes back. After shot 3 he never wears it again (fear mouths, section 5).
**Body, `W_`.** H 772, bw 168 (narrow), `waistK` 0.64, `neckK` 0.36 (thin neck in a wide collar), `kind: "pants"`.
**Uniform, one size too big (this is the character).** Museum guard uniform, warm against the blue night:
pale khaki shirt `#cdbb93` (shade `#a8946c`), dark olive-brown trousers `#4d4638` (shade `#34302a`), RED tie `#8c2f2c`
(shade `#5e1f20`), belt `#2a2420`, shoes `#2a2220`, a brass oval badge on the wearer's left chest (blank), a dark
shoulder patch (blank).
- **shoulders:** the seams sit 0.10 bw OUTSIDE and 0.02 H below his real shoulders: the sleeve heads hang off him
  (2 fold strokes each) and the shirt's shoulder line is 1.2 x his own;
- **body:** the shirt is 1.18 x his trunk's width at the chest and hangs straight from the seams: one shade wedge
  each side under the armpit where the cloth stands off his ribs;
- **collar:** 1.25 x the neck's width. The NECK (skin) is visible inside it all the way down to the open top button,
  with a shade sliver 0.05 hw wide in the shirt's shade tone each side between neck and collar. Never a dark fill at
  the throat (v1: a dark triangle, a turtleneck in every close-up);
- **tie, loosened:** the top button undone (a skin notch 0.04 hw), the knot 0.14 hw wide hanging 0.03 H below it,
  the tie 4 degrees askew, its tip 0.02 H above the belt;
- **sleeves:** 1.3 x the arm's width, 3 stacked folds above the cuff, the cuff covering the hand to the base of the
  lobes: only the lobes and the thumb tip show;
- **waist:** the shirt blouses over the belt all round (overhang 0.035 H, a shade roll under it); the belt is pulled
  to its last hole and the spare end, 0.12 bw long, hangs from the buckle at 40 degrees and swings;
- **trousers and shoes:** 3 folds over the shoes, the hem on the floor at the heel; worn shoes: a pale scuff on one
  toe, the heels worn down on the outside (a 2 px slant);
- **keys:** a brass ring `#c9a44a`, 0.10 bw across, 5 keys, on a belt clip at his right hip, a child of the hip
  (swings with `sway`; never left behind when he sits, section 5). At head 180 px the ring is 30 px or more.
Silhouette check: in black fill at 360x640 he is "coat-hanger shoulders, sleeves over the hands, a thin neck".
**Hands:** bare, the simple hand, slightly small (0.95). **Stance:** weight on one leg, shoulders a little forward,
the free hand often on his own neck or tie. The nape hand (shot 3): elbow out and 20 degrees BELOW the shoulder line,
the forearm rising behind the neck, only the lobes showing past it (v1: a level straight forearm, a salute). Never a
forearm across the torso (guide A4.4).
**Years later, `d.older` 1 (shot 35b only; about 40; F9: v1 was the same boy with crumbs on his chin).** The same
man, recognisable at once by the ponytail and the eye colour: `kid` 0 (adult eyes: 12 % smaller, 0.03 hh higher, the
upper lid heavier at lid 0.35), a softer jaw line (jaw 0.92, a short second line under the chin), brows 0.03 hh
lower, 2 fine lines at each outer eye corner and one beside each mouth corner, thinner lips, the neck a little
forward; hair `#6a5038` with 5-6 grey streaks at the temples, the hairline 0.06 hh higher there, the ponytail shorter
(1.0 hh) and thinner; stubble as ONE flat tone on jaw and upper lip (`mix(sk, "#5a5058", 0.12)`) plus 8 dots, never
dashes. No tape marks, no uniform: a plain dark crew-neck jumper `#3a4050` over a grey T-shirt edge. Tired, steady,
not bitter.
**Three details out of love:** the loose strand at his brow; the spare belt end; a wristwatch with a wide leather
strap that shows only when the too-long sleeve rides up (shots 1, 6).

## 4. GUARD2, MORNING

**GUARD2 (25, rarely on nights; Sol's sheet: heavier, round face, curly hair, sleepy lids, rolled sleeves, pen,
flashlight).** `HD`: hw 55, hh 60, jaw 1.02 (round), sk `#c68f66`, iris `#4a3626`, hair `#2a2220` `style: "curl"`,
browW 1.2, blush 0.12, seed 71400. Soft double-chin line (one shade arc under the jaw).
**Hair `"curl"` (F6: v1's row of V marks read as a crown or a stitched cap).** A short cap of tight curls: the
outline is 9-10 scallops of UNEVEN size (r 0.10-0.14 hw); inside, 7 small C-shaped curl ticks at seeded places and
turns, no two on one line; one lighter sheen patch on the light side; ears visible.
**Sleepy lids.** Default lid 0.42 (the upper lid covers the top third of the iris), brows relaxed, a little higher
at the outer ends, mouth `line`. When fear comes the lids fly open (lid 0, shock 0.7): that change is his acting.
`W_`: H 778, bw 240, `waistK` 1.04, `hipK` 0.90, `neckK` 0.52: in profile the belly passes the chest line by 0.03 H.
The SAME uniform colours as GUARD but it FITS (seams on the shoulders, collar on the neck, tie up) and is tight across
the belly: 2 horizontal pull creases at the lowest shirt button; sleeves rolled TWICE to just under the elbow (2 roll
bands, the forearms bare: v1 read as short sleeves). A pen in the chest pocket (a clip and 0.03 H of barrel above the
pocket edge). The long black Maglite in the right hand, also in the turnaround.
Differs from GUARD at phone size by: width, dark curly hair, darker skin, bare forearms, no ponytail.
**Details:** the pen; a thermos-shaped bulge in the right trouser pocket; he walks heel-first, slowly.

**MORNING (shot 33 only, the next shift, about 45).** `HD`: hw 52, hh 61, jaw 0.95, sk `#e6b896`, hair `#6a625e` grey at
the temples `style: "side"`, `age: 1`, `mous` none, round wire glasses (the rig's spectacles from Mary Peckham), seed
71500. `W_`: H 785, bw 214. The guard uniform, fitting, under an open tan car coat `#b79a6a` (`coat`, `coatOpen`), a
long flashlight in the right hand, a ring of keys still in the left. He must NOT read as a thief coming back: bare
head (no cap), no gloves, no moustache, a PALE coat, and his face is lit by the bounce of his own beam within the first
6 frames. He is the only person in the film who hurries. Default mouth `line`; in the shot `gasp` (v1 smiled: F4).
His flashlight arm is an `armS` arm with the elbow bent 80 degrees (v1: a U-shaped hose, F7).
**POLICE: dropped in STORY v2** (old shot 34 is gone). Nothing to build.

## 5. Special states

**Who is where in the basement (Sol's sheet; FABLE-CHECK Q1).** GUARD sits against the low steam pipe, cuffed round
it. GUARD2 sits beside the workbench, cuffed round its front leg, legs out ALONG the bench front so every camera sees
them side-on.

**Fear mouths (F4: fear is never a smile; v1's only open mouth was the happy one).** Every guard after shot 3, and
MORNING, uses only these: `tight`, `line`, a small `o`, and
- `gasp`: an open oval, 50 x 35 px on a 450 px head (terror 70 x 55), corners level, the upper lip a flat arc, one
  dark fill `#5a2a2c` inside, an upper-teeth sliver of 6 px at most. No lower teeth, no tongue, no upturned corner.
  It lasts 0.4 s at most, then goes to `tight` or `pant` (a held O is a hole).
- `pant`: lips parted: a dark slot 30 x 10 px, the lower lip a little forward, opening and closing 3 px with the breath.
The rig's smile-open (corners up, a teeth row, a tongue) is never used on a guard after shot 3 or on MORNING.
Under tape the brows still act above the band: inner ends up 12 px on a 450 px head.

**Taped eyes, `e.tape` (shots 11-14, 16, 18, 29, 30, 33; guards only). v1's band reads well: keep it.** Grey duct
tape wound round the whole head over the eyes. A band centred on the rig's eye line, 0.46 hh high (it stops just
under the brows' lower edge and just above the nostrils), following the head's curve (in a 3/4 it squeezes with the
far cheek; in profile it runs from the nose bridge over the ear's top to the back of the skull; from behind it
crosses the hair). It is 3 wraps: three bands 0.2 hh high, each offset 0.06-0.09 hh and rotated +-3 degrees
(seeded), so the top and bottom edges are stepped. Colours: tape `#8d9098`, shade (lower third of each wrap + the
side away from the light) `#666a75`, ONE highlight stroke per wrap `#bfc3ca`, ink edge as the rig. 4-5 short diagonal
wrinkle ticks where it crosses the temple. Torn edges: a torn end with a 3-notch ragged edge stuck down at his right
temple, a second one at the back of the head, 2-3 fibre threads on each. The tape is drawn AFTER the front hair (it
flattens the hair: the hair outline dents 0.04 hw under the band) and GUARD's loose strand is caught under it with
its tip sticking out below. The nose tip and nostrils stay visible under the band (a dent in the lower edge over the
nose bridge). GUARD's ponytail leaves UNDER the band at the back, whole. Under tape the eyes do not act, so the rest
must: brows, mouth, nostrils (2 small arcs that widen 20 % on an in-breath), head tilt and turn toward sounds (a
listening head: an ear leads, chin up 5-10 degrees), shoulders, breath, sweat.
The tape is never lighter than the lit cheek and never white (check it again after the set's grade).

**Sweat, `e.sweat` 0..1 (shot 14; a first bead already in 12).** Jonny's shot and Sol's sheet ask for it; it is real
sweat that runs and leaves a track, never a floating symbol. ONE drop: a teardrop 0.11 hw wide x 0.16 hh (40 px tall
on the 14 close-up), fill `#cfe3f2`, a white dot highlight, ink 1.2. Path on GUARD's camera-side cheek: it swells out
from under the tape's lower edge at the outer eye corner (0-0.25), runs down the cheek along the face outline's
inside by 0.18 hw (0.25-0.85, ease in), hangs on the jaw (0.85-0.95), drops (0.95-1). It leaves a wet track: a 2 px
line `#f7d9c4` at 50 %. No outlined beads anywhere (F9: v1's three circles on forehead and lip read as piercings); a
damp forehead is two short highlight strokes above the tape, no ink.

**Face on the wall, `e.press` (shot 8, and GUARD2 in 9).** The figure is in profile to the wall (`sideFig`), the HEAD
turned back toward camera to a 3/4 (`e.turn` 0.55 toward camera) so the face acts: the wall-side cheek is flattened
against the wall plane (the head outline is clipped to the wall line and that cheek's curve bulges 0.06 hw along the
wall above and below the contact; the mouth corner on that side is pushed 0.04 hw toward the centre, lips slightly
parted), the nose tip 0.05 hw from the wall. A contact shadow on the wall the full height of the head. Shoulder and
chest ON the wall too, no air between (v1: 60 px of air); the body leans in 8 degrees, feet 0.25 H back from the wall
and apart (kicked wide); the trunk is 2.5 heads at most (v1: a curved tube over 3). Both arms go behind.
Fear: brow +1, shock 0.8 (white above the iris), the camera-side eye looks back toward the men behind him, mouth a
small `o` going to `tight`. (v1's face here was right: keep it.)

**Cuffed, `arms: "cuffed"`.** Both arms go BEHIND the torso (`behind: true`): elbows out to 0.6 bw from the centre and
back, wrists together at the small of the back, 0.05 H under the waist line. Front and 3/4 views: NO hand is visible
at all; the state reads from shoulders pulled back and down, elbows showing past the waist on both sides, the chest
pushed forward. Never hands at the front of the hips (v1: akimbo). Back, 3/4-back and profile views: the two hands as
loose `grip` fists, backs together, a cuff ROUND each wrist (F8: v1's were two filled discs beside the wrist,
goggles): each cuff an open ring you can see the sleeve through (outer width 25 card px, band 6 px, `#c9ced6`, shade
`#7d8594`, one glint each) with a small lock block on its outer side, the two joined by 2 chain links; the sleeve
cuffs pushed up 0.02 H by the steel. While a cuff closes (shot 8) its swing arm stands open 40 degrees and swings shut.
`cuffTo: "pipe" | "leg"`: the chain passes behind the low pipe / the workbench leg (Opus's set gives the position);
the wrists sit one each side of it and the figure cannot lean further than 0.12 H from it: when he pulls (shot 18)
the chain goes straight, the rings bite into the sleeve folds, the shoulders rock, the pipe or leg does not move.

**On the floor, `pose: "floor"` (shots 12, 14, 16, 18, 29, 30, 33; F3: in v1 nobody sat: a trunk above one tube, legs
as flat boards).** Build it in this order:
1. **The seat:** a hip block on the floor line, 1.1 x the standing hip width, its top 0.11 H above the floor, with a
   tight contact shadow directly under it. The trunk grows out of it, upright or slumped by `lean` (profile rule).
2. **Two legs, always both,** each a thigh and a shin of the standing lengths, tapered, with a knee bend and 2 crease
   lines behind the knee; trousers one continuous shape from hip to hem; a shoe with its sole on each. Legs are
   children of the hip block: test them at every `q` used.
   - GUARD, knees up: the thighs rise from the hips to knees at y -0.36 H, 0.30 H in front of the hips, drawn at 0.4
     of their length where they point at the camera; shins down to feet flat on the floor 0.42 H in front, each with
     a contact shadow; the too-long trousers ride up and show a strip of grey sock. 3/4 view (q 0.6), so the far knee
     shows 0.08 H behind the near one.
   - GUARD2, legs out: both legs straight along the floor, side-on to the camera, the near one 0.03 H lower in frame
     than the far one, feet fallen outward (toes at 30 degrees), a visible LAP: the belly rests on the thighs and the
     shirt bulges over them. Profile or 3/4 (q -0.6, facing the other way from GUARD so the two silhouettes differ).
3. **Arms `cuffed`** as above. **Keys** lie on the floor beside GUARD's hip, still on their clip.
Heads hang (`tilt` forward 10-18) except when listening. GUARD's ponytail is caught between his back and the pipe,
its end bent outward to one side.

## 6. ISABELLA (shot 37; a PAINTING of her, never a living figure)

Read sentence: "an old painted portrait of a lady in black, and she is watching". After Sargent's 1888 portrait as an
idea (full length, standing, facing us, hands joined), not a copy.
**The canvas is Opus's: 0.81 w x 1.90 h, and she fills it (F10: v1 showed her to the thighs on half the canvas, with
the set's own dark blob under her).** A full-length figure, `fig` front view (q 0), woman's proportions, `kind:
"long"`, scaled so that on the canvas (0 = bottom edge, 1 = top edge) the skirt hem is at 0.05, the joined hands at
0.47, the waist at 0.55, the head centre at 0.80 (Opus's face mark [0, 2.56, 3.99]) and the crown at 0.875. Below the
hem a dark floor band. Opus deletes the placeholder figure; nothing of hers is drawn outside the frame's opening.
- **Painted look (how it differs from living people):** NO black ink: outlines in warm umber `#4a2e22` at 60 % of the
  rig's width, and none at all between dress and background shadow (lost edges). Three values per form instead of two
  (light, mid, shade), edges of the tone shapes slightly ragged (jitter 2 px) like brush marks; 14-18 visible brush
  strokes on the dress and background (short curved strokes, 8 % lighter or darker); a craquelure of 20-30 hairline
  cracks (1 px, `#2a1c16` at 25 %) in the DARK areas only, none across the face (v1: a crack on her cheek read as a
  scar); a soft varnish glare band top-left.
- **Face: a woman of 48, not a doll (F10: v1 was a rosy girl with lash ticks and a wide smile).** `HD`: hw 47, hh 60,
  fem, jaw 0.82, sk `#ecd3bd` (pale), blush 0.08, iris `#5a6a78`, lipK 0.25, no lash ticks, eyes 10 % smaller than
  the rig's women, lid 0.3, brows level and thin, a longer nose line (0.30 hh) with one shade plane beside it, one
  soft plane under each cheekbone, hair `#6a3a26` auburn `style: "pin"` (up, a small knot high at the back, a soft
  wave at the temples). Mouth: closed, thin, corners LEVEL (the `line` mouth, sm 0). Eyes straight at the viewer:
  `look [0, 0]`, both irises centred, catch-lights on the same side. Plain, upright, sure of herself; not pretty, not
  sinister.
- **Dress.** Black `#17151c`, mid `#262330`, light `#3a3646`: short cap sleeves, a deep V neckline with a pale skin
  triangle, close at the waist, the skirt falling straight to the hem, 5-6 long fold strokes. Bare forearms.
  **Arms:** both hang in a long soft oval and the hands join LOW in front, at hip height: the simple hands, one over
  the other, thumbs hidden (elbows 0.56 bw out, so the arms make a loop, never a forearm across the body, never dark
  wrist bands).
- **Pearls.** A choker of 9 pearls with one ruby drop `#a02a34`; a double rope of pearls round the WAIST (2 x 16
  pearls, r 0.035 hw-of-head, `#f2ead8` with a white dot each) with a ruby drop at the centre front, 0.06 H ABOVE
  the hands. No bead crosses a wrist or a hand (v1: the rope lay over the joined hands and read as a chain on her
  wrists, in a film full of handcuffs). The pearls are the brightest things in the picture after the eyes.
- **Background inside the frame:** dark red-gold brocade, one large pattern ring centred behind her head like a halo
  (`#8a5a2a` on `#4a2420`), 4 pattern repeats down the canvas, no lettering.
- **Acting (a painting cannot move; the light does).** No blink, no breath. Opus's candle pool slides across her;
  the people rig answers it: `e.candle` 0..1 is a soft radial pool from the candle's side (screen left), about 1.1 hh
  high where it crosses the eyes, feathered over 0.15 hh at every edge and clipped to the canvas, +35 % luminance,
  warm (`#ffcf8a` overlay 30 %), flickering +-6 % at 7-9 Hz (seeded); the catch-lights and each pearl's dot flicker
  with it. Never a hard-edged bar (v1: a see-through stripe wider than her head). The slow push-in is the camera's.
  Her eyes must be 60 px wide or more each when the pool crosses them.

## 7. Sheets the builder renders for the self-check (design brief step 2), v2

1. Turnaround (front, true 3/4, profile, back) at head 180 px, weight on one leg: COP_S, COP_T, GUARD (the ponytail
   whole in profile and back), GUARD2 (with the Maglite), MORNING (front + 3/4 only).
2. **Line-up:** all four men on one ground line at one scale, front view, in colour and in black fill at 360x640,
   with the measured cap tops and shoulder widths written under it (the difference check of section 2).
3. Faces sheet at head 450 px, ink 3 px: COP_S and COP_T at brim 0.85 and 1.0 (+ glint), COP_T once more in 3/4 (the
   shadow clipped, the lifted moustache end); GUARD `half`, fear (`o`), taped `tight`, taped `pant` + the drop, older
   (35b); GUARD2 sleepy, shock `gasp`, taped `tight`; MORNING `gasp`; Isabella's head with the candle pool. At 360 px
   no two heads may look alike and none may smile except GUARD's `half`.
4. Acting sheet, the film's own poses, ONE pose per cell, the figure 60 % of the cell or more: the `press` hand on
   the buzzer (1) · COP_S over the ledge toward the lens, with GUARD's back (5) · GUARD on the wall, cuffs closing (8)
   · the lean to the ear (10) · both guards on the floor (12) · taped close-up (14) · GUARD2 pulling his cuff, 3/4
   back (18) · the two leaning into the lens (30) · the profile walk with the watch (22) · two silhouettes with
   rolls (32) · MORNING stopping on the stairs (33) · Isabella full length (37).
5. In-set test (with Opus's grade): GUARD and COP_S in the lobby night and in the basement, inside and outside the
   pool: the shirt against the two check values of section 0, the rim line on the navy.
6. 12 fps strips: frame 0 over 0-2.5 s; shot 8; shot 10; shot 14; shot 18's two basement cuts; shot 30.
7. Black-fill test (every figure black on mid grey, 360x640) of shots 2, 5, 8, 10, 12, 22, 30, 32, 33, 35: who is who?
8. `headcheck` on every turn and tilt used in section 8 (heads on necks; caps on heads; tape on heads; tail behind).

## 8. Shot by shot (people only)

"Head px" = chin to crown in the 1080x1920 frame, the MINIMUM. Left / right hand = the character's own. Faces and cap
tops stay below the caption band: eyes at y 780 or lower, a cap top at y 520 or lower. Shots with no person: 4, 15,
24, 25, 26, 36, 38 (and the second halves of 22 and 33: the silent desk, the empty walls) (beams, objects and light only; nothing of mine).
Rows marked `*` changed in draft 2 (FABLE-CHECK F1-F10). The guard is SEATED at the console from shot 1 until he
stands up in 7.

| # | who, view | pose and acting (what moves) | hands and props | face | size |
|---|---|---|---|---|---|
| 1* | GUARD: right forearm and hand only, from the lower RIGHT corner, seen from above (pose `press`, section 0). COP_S + COP_T on the monitor: head and shoulders, front view from 15 degrees above, grey monitor tones | Hand hovers over the buzzer, a 3 px tremble, presses at 0.4 s (the thumb tip moves 12 px, its shadow closes), holds, lifts at 1.1 s; the too-long cuff slides back and shows the watch. Monitor: COP_T (right, a head higher) stands still; COP_S (left) tilts his head back toward the lens at 1.2 s (brim 0.85 -> 0.6, no eyes), then down again; both step forward and leave by the screen's bottom edge by 2.0 s, inside the screen | GUARD right: `press`: the thumb over the buzzer, the three lobes resting on the panel beside its bezel. Cops: hands out of the monitor's crop | Cops: the shadow to the nose; lit moustaches; COP_T's crooked at 14 degrees, its lifted end lit. No guard face in this shot | Guard hand 260 px wide with 250-350 px of sleeve in frame. Monitor heads: 190 px (COP_T), 165 (COP_S); COP_T's moustache 70 px wide or more; the monitor picture 600 px wide or more |
| 2* | COP_S + COP_T: front view from a low camera, near-silhouettes with the street lamp's rim (`#e8a860`) on caps and shoulders | The door swings in; COP_S steps over the sill first (one slow step, heel first), COP_T one step behind on his left, ducking the cap 4 degrees under the frame. No hurry. Their shadows (Opus) carry the same 8-point caps | COP_T left: flashlight, off, at the hip. COP_S: hands empty, open, relaxed | none readable: faces are dark; only the cap badges glint once | COP_T 900 px tall, COP_S 785; heads 135 px+ (silhouette) |
| 3* | A: COP_T from behind (3/4 back, left foreground), his hand on the door. B (push past his shoulder): GUARD, SEATED behind the console, head and chest over the ledge, true 3/4 (q 0.6) facing the cops | COP_T pushes the door shut with a flat hand without looking at it (0.6 s), his shoulder stays in the left third as a dark shape. GUARD: presses back into the chair (it rolls back 6 cm), a swallow (neck bob 3 px at 5.0 s), his right hand goes up to the back of his own neck at 5.3 s, the loose strand sways | COP_T left glove: `palm` flat on the door edge, fingers up. GUARD right: on his nape, elbow out and 20 degrees below the shoulder line, the forearm rising behind the neck, only the lobes showing; left: `grip` on the work surface edge | GUARD: mouth `half` flickering (one corner only); brow +0.4; lid 0; eyes go COP_S -> COP_T's glove -> COP_S; one double blink | Glove 280 px wide. GUARD head 240 -> 420 px at the end of the push (30 % of frame width or more) |
| 5* | Camera behind the guard. COP_S: front view (q -0.2), over the ledge, leaning TOWARD the lens. GUARD: seated, 3/4 back, foreground, head and shoulders. COP_T: back by the door, front view, still | COP_S comes down from the hips over 0.8 s (`lean` 28 by the front rule: the trunk shortens, cap and shoulders come nearer and lower), plants both forearms on the ledge, then tilts his head 12 degrees to his right and speaks. GUARD's head pulls back 20 px and his shoulders rise 6 px as COP_S comes down; the ponytail swings once. COP_T does not move at all (breath) | COP_S: both forearms flat on the ledge 0.35 m apart, gloves `palm` down, fingers toward the guard. GUARD left: `grip` on the work surface edge, the lobes closing 8 % once. COP_T: flashlight low in the left, right hand at his side | COP_S: brim 1.0, glint 0.6 on "familiar", the lower lip moves small. GUARD: no face: the back of his head, both ears, the ponytail. COP_T: brim 0.85, the crooked moustache lit | COP_S head 240 px, GUARD's back head 300, COP_T 150 |
| 6 | GUARD: left hand and forearm, his knee, seen under the desk edge (side-on) | The fingers hang 60 px from the red button; at 11.6 s they twitch 20 px toward it and stop; the knee jiggles (4 px, 5 Hz) for the first second, then goes still | left: `open`, relaxed, the fingertips toward the button, the long cuff over the hand's heel, the watch strap showing | none | Hand 220 px wide; button to fingertip gap 60 px |
| 7 | Same framing. GUARD: hand, then legs in profile walking away past the kneehole. COP_S: legs and shoes only, beyond the desk, front view, feet apart | The hand closes to a loose fist (0.3 s), slides off the desk edge and away from the button as the knees straighten; two walking steps out of frame, trousers bunching on the shoes, keys swinging at the hip. COP_S's shoes do not move; one heel turns out 10 degrees as the guard comes round | left: `open` -> `grip`, leaves frame at 14.2 s | none | Hand 220 px; legs 700 px knee to floor zone as framed |
| 8* | GUARD: profile to the wall, head turned back 3/4 (section 5 `press`). COP_T behind him (3/4 back, cropped at the chest, inside the left third). COP_S: forearms, gloves and a brim edge only, low right | Arrives on the wall on frame 3 (the body 60 px of travel, ponytail swings forward past the shoulder line behind him and falls back 0.12 s late), cheek, chest and shoulder ON the wall; COP_T's hand holds him there; COP_S brings the second wrist behind the back and closes the cuff: the ring swings shut at 15.9 s, GUARD's shoulders jump 6 px on the click, then his breath comes fast | COP_T left glove: `palm` flat between the shoulder blades (fingers up); right holds GUARD's left elbow, `grip`. COP_S left: `grip` round GUARD's right wrist; right: `pinch` on the cuff's open swing arm, closing it. GUARD: both hands behind, loose fists, a ring round each wrist | GUARD: brow +1, shock 0.8, eye looking back, mouth `o` -> `tight`; cheek flattened. Cops: no faces (COP_T's brim and moustache at the top edge at most, brim 0.85) | GUARD head 300 px; cuffs 220 px across both rings; gloves 170 px |
| 9* | GUARD2: front view walking toward camera down the corridor, then turned to profile on the wall. COP_T: steps out of the side dark, profile | GUARD2: slow heel-first walk, flashlight swinging its glare across the lens; sees GUARD on the wall, stops mid-step (the raised foot hangs 0.15 s, then down), brows up. COP_T rolls his neck once, takes one long step, his hand lands on the shoulder and turns him to the wall in one slow quarter turn (0.5 s); the flashlight drops to arm's length, beam to the floor | GUARD2 right: `hold` on the flashlight, thumb on the far side. COP_T right glove: `palm` on GUARD2's far shoulder; left: `grip` on GUARD2's right wrist (the flashlight arm), pushing it down | GUARD2: lid 0.42 -> shock 0.7, brow +0.8, mouth `gasp` for 0.3 s, then eyes shut tight at the wall (`press` 0.6), mouth `tight`. COP_T: brim 0.85 | GUARD2 head 150 px far -> 230 at the stop; COP_T head 230 |
| 10* | Camera at the wall looking back. GUARD (left) and GUARD2 (right): heads and shoulders, 3/4, each turned 0.3 toward the other (never two front views in a row), low in frame, shoulders pulled back (cuffed). COP_S: front view, comes down between and behind their heads | COP_S's cap rises into frame between them and comes down over 0.8 s (`lean` 35, front rule); his face stops 0.3 hh higher than GUARD's and one head-width from GUARD's left ear, tilted 10 degrees toward it; a glove settles on each guard's outer shoulder. He says it barely moving. GUARD's eye slides toward him without the head turning; GUARD2 squeezes his eyes shut. After the line: 0.4 s where only the guards breathe | COP_S gloves: left on GUARD's outer shoulder, right on GUARD2's: lying ON the shoulder, `palm` down, fingers draped forward and down over its front, thumbs behind; no part of a glove above the guards' ear line | COP_S: brim 1.0, glint 1 on "robbery", lower lip only, no smile. GUARD: brow +1, shock 0.6, look hard left, mouth `tight`, lower lip pressed. GUARD2: eyes shut tight, brow +0.7, mouth `pant` (different from GUARD) | Guards' heads 300 px each; COP_S head 340 px, his cap top at y 520 or lower |
| 11 | Guard POV. COP_T: gloves only, huge, from both sides | The right glove brings the roll across the view left to right three times (0.45 s each, the roll growing in frame); the left glove holds the free end at the left edge, then smooths each stripe down with the thumb. Calm, even | right: `grip` through the tape roll's core (thumb outside); left: `pinch` on the tape end, then `thumb` smoothing | none (between passes, 4 frames of COP_T's lit moustache and brim shadow may show in the gap: crooked) | Gloves 330 px wide; tape band 260 px high per stripe |
| 12* | GUARD: `floor`, knees up, 3/4 (q 0.6), cuffed to the pipe. GUARD2: `floor`, legs out side-on, 3/4 the other way (q -0.6), cuffed to the bench leg | Both taped. GUARD: head hangs, shoulders shake on the breath, he tests the cuff once (shoulders rock, chain straightens, stops). GUARD2: breathes through the mouth, his head turns slowly toward GUARD's sound. Ponytail end bent out beside the pipe | Both `cuffed` (`cuffTo` pipe / leg): no hands in view; elbows out | GUARD: tape, mouth `tight`, nostrils working, the drop just swelling at the tape's edge. GUARD2: tape, mouth `pant` | Heads 170 px each; seated figures 520 px tall |
| 13 | COP_S: gloves only, from below-front | The left glove flips the wallet open with the thumb (0.25 s), tilts it to the light; the right brings the flashlight over it; the thumb slides the ID card half out of its window (0.5 s) and taps it once | left: `grip` under the wallet, thumb on top flipping the flap, then `thumb` on the card; right: `hold` on the flashlight | The ID card's photo: GUARD front view, neutral, ponytail side sliver, `line` mouth, flat photo colours; grey bars for text | Gloves 260 px wide; card 340 px wide; photo head 115 px |
| 14* | GUARD: close, 3/4 (q 0.35), taped, head and shoulders, on the floor. COP_S: mouth, moustache and brim edge only, at the top right by GUARD's ear | The sweat drop runs the whole shot (`e.sweat` 0 -> 1 over 1.4 s, then a second one swells). He swallows on "keep quiet"; on "a reward" the head lifts 5 degrees and turns 0.15 toward the voice, lips part. COP_S's lower lip moves small and slow, then he draws back out of frame | GUARD: `cuffed`, shoulders only. COP_S: no hands | GUARD: tape; mouth `tight` trembling (1 px, 9 Hz) -> `pant` on "reward"; nostrils flare; the caught strand quivers; skin visible at the throat. COP_S: lit chin and `walrus` moustache, the shadow's edge above | GUARD head 760 px (face 600 px wide); COP_S mouth + moustache 240 px wide; drop 40 px |
| 16 | GUARD: `floor`, 3/4, close-medium. GUARD2: behind him, soft, turning | On the smash: GUARD's head jerks UP and toward the ceiling in 3 frames (tilt -16, chin up), shoulders up 8 px, ponytail whips 0.12 s late; then a held listening pose, an ear leading, breath stopped 0.5 s. 6 dust specks land and stay on hair and shoulder | `cuffed` to the pipe: the chain straightens on the jerk | tape; mouth `o` (small) on the jerk, changing to `tight` by 0.4 s (never held as a hole) | GUARD head 360 px; GUARD2 head 150 |
| 17 | COP_T: gloves and forearms only | Rolls nothing: one slow, straight cut. The right glove draws the knife along the canvas edge (500 px of travel over 2.4 s, constant speed), the left presses the canvas flat just ahead of the blade and hops forward twice. The sleeve is short: the glove cuff ring shows | right: `hold` round the knife handle, thumb along the spine; left: `palm` flat on the canvas, fingers spread as 3 lobes | none | Gloves 240 px wide |
| 18* | Gallery: COP_T's right glove and forearm, COP_S's left glove with the flashlight at the edge, each with 150 px of forearm from a frame edge. Basement cut 1: GUARD at the pipe, `floor`, 3/4, taped, medium-close. Basement cut 2: GUARD2 at the bench leg, `floor`, 3/4 BACK (the cuffs toward camera) | Gallery: the right glove peels the cut canvas up and back off the stretcher in one long arc, in 2-3 pulls; each pull ends on a crash and a hard cut. Cut 1 (0.5 s): GUARD flinches: head ducks into the shoulders in 3 frames (shoulders up 10 px, chin down, turned 0.2 away from the sound), ponytail late, then a tremble. Cut 2 (0.6 s): GUARD2 twists hard against the cuff once (shoulders rock 14 px, the chain snaps straight, the bench leg does not move), his head swinging to profile, chin up | COP_T right: `pinch` on the canvas corner -> `grip` as it comes free. COP_S left: `hold` on the flashlight. GUARD: `cuffed` (hidden). GUARD2: `cuffed`, `cuffTo` leg: both fists visible, 8 % tighter, a ring round each wrist pressing the rolled sleeves | GUARD: tape, mouth `tight` -> `gasp` at 60 % size for 3 frames, nostrils wide. GUARD2: tape in profile, mouth `gasp` on the pull, different from GUARD | Gloves 200 px wide. GUARD head 380 px (the cut is short: big and centred). GUARD2 head 250 px, wrists + cuffs 200 px |
| 20 | COP_S: gloves only (COP_T's capped head from behind, low foreground left, optional). 1.2 s | Both gloves lift the small painting straight out of its frame (0.5 s) and tilt it 10 degrees into the beam; before it has settled, the right glove lets go and is already reaching, open, toward the next frame at the right edge (0.4 s, the same slow ease: greed without hurry) | start: both at the picture's side edges, fingers behind, thumbs in front (`grip`); end: left keeps the picture, right `open` reaching, fingers leading | none; a back-view cap only | Gloves 190 px wide; back head 300 px if used |
| 21 | A (43.3-45.5): COP_T, 3/4 back, full figure. B: COP_S's right glove, close | A: COP_T lowers the huge framed picture: arms wide, knees bending, back straight, sets its foot down and leans it on the cabinet (1.6 s), lets go one hand at a time. B: the glove comes in from the right, hovers 0.2 s, takes the tiny etching between thumb and one lobe and lifts it away | A: both `grip` on the frame's sides at shoulder height. B: `pinch` on the etching | A: back of the head, cap; no face | A: figure 700 px tall, head 115. B: glove 300 px wide, etching 120 px |
| 22* | COP_T (in front) + COP_S: profile walk (`sideFig`), left to right along the loggia, seen from the inner-wall side: dark men against the pale moonlit arch openings, rim `#7f97c8` on their courtyard side. Then a cut to the silent desk (no person) | They WALK: 1.5 steps/s, even, upright, in step half a beat apart, every foot plant on the floor line; no looking around, no crouch. COP_S carries one rolled canvas under his arm. At 48.2 s COP_T, without breaking step, lifts his left forearm (elbow bent 100 degrees, forearm level in front of the chest's lower edge, away from the body so it is clear of the torso in profile), the right glove pushes the left glove's cuff back with one thumb stroke, the cap dips 8 degrees to the watch for 0.5 s, the arm goes down, he keeps walking. COP_S never looks at him | COP_T left: `grip` fist turned so the watch (a steel disc, one cold glint as it turns) faces him; right: `thumb` at the left cuff, then back to the flashlight hanging in it (beam on the floor ahead). COP_S left: arm round the roll, the forearm in front of it, `grip` under its front end; right swings | profiles: visor line, nose tip, moustache bump, chin; no eyes (brim 1.0 for COP_S, 0.85 for COP_T). The watch glint is the brightest point on them | COP_T 710 px tall (head 113 px), COP_S 620 px. The lifted forearm + watch 150 px across, inside one pale arch opening, clear of his own jacket and of the piers |
| 23 | COP_T: gloves and forearms, close | Three screws come out (the screwdriver turns, wrist rolling); the glove stops, taps the screwdriver's shaft twice on the frame (the only impatience in the film: small, slow); the other glove closes on the eagle, twists 25 degrees and snaps it off, turns it over once in the palm | right: `hold` on the screwdriver; left: `grip` round the eagle, then `palm` up with the eagle lying in it | none | Gloves 220 px wide; eagle in the palm 160 px |
| 27 | GUARD: profile walk (`sideFig`), full figure, then a 3/4 head turn. FLASHBACK: figure colours cooled (`mix(col, "#7088b0", 0.25)`), no fear anywhere | Earlier, relaxed: a slow, slightly bouncy walk (1.4 steps/s), shoulders loose, keys swinging, ponytail swaying; headphones round his neck (a thin band + 2 foam pads, off the ears). Passing the Manet he turns his head to it (0.4 s), looks 0.6 s, turns back and walks on. Just a guard on a round | right: `hold` on the flashlight, low, beam ahead on the floor; left swings | lid 0.25 (bored), brow 0, mouth `line` with a soft end; eyes on the picture during the glance; one slow blink. NOT `half`, not furtive | Head 190 px, figure 1160 px |
| 28 | GUARD: 3/4 back from inside the hall, at the side door; his head goes to profile in the opening. FLASHBACK colours | Pushes the door open 40 degrees, leans his head and one shoulder out, looks along the street one way (0.7 s), wind lifts the strand and ponytail tip, his shoulders lift once (cold), pulls back, the door closes; a small shrug of the collar. Plain, unhurried; he never looks behind him and never at the camera | left: `grip` on the door bar, thumb under; right: flat `palm` on the door frame at chest height (bent elbow) | profile: lid 0.2, brow 0, mouth `line`; eyes forward along the street; one blink in the wind | Head 200 px, figure cropped at the knees |
| 29* | GUARD (near) + GUARD2 (behind, soft): `floor`, taped; a slow push from both guards onto GUARD's taped face, 3/4 (q 0.4), 2 s. During the night: tape ON | Nothing happens, on purpose: two men breathing out of step (GUARD `breathP` 2.4 s, GUARD2 3.1 s, mouth-breathing). When the footsteps above STOP (at about 0.8 s) GUARD's breath stops mid-in-breath and is held to the end; his head rises 6 degrees and turns 0.2, an ear leading toward the ceiling; GUARD2's head turns the other way toward the stairs. A dried sweat track on GUARD's cheek, one drop still on the jaw. The caught hair strand moves with the last out-breath, then is still | both `cuffed` (hidden); GUARD's shoulders pulled back against the pipe | GUARD: tape; mouth `pant` while breathing -> closes to `tight` when the steps stop; nostrils still; never a smile shape. GUARD2: tape, mouth `pant` | GUARD head 300 px -> 700 px at the end of the push; GUARD2 head 150 px at the start |
| 30* | Over GUARD's taped head from behind: the upper quarter of his head (tape round it, the ponytail leaving under it) in the lower right corner. COP_S (left) + COP_T (right): front view, leaning TOWARD the lens, cropped at the knees | The cops arrive as a beam first, their boots take the last two steps, they stop 0.65 m apart; then both come down from the hips over 0.9 s (`lean` 38 and 30, front rule): COP_S with his hands on his own knees, head tilted 10 degrees right, speaks. COP_T raises the flashlight beside his cap and points it down past the lens into GUARD's face; a rolled canvas under his other arm. Their heads never touch (80 px of air between the caps). GUARD's head turns away from the heat of the light (0.4 toward profile over 0.5 s: the torn tape end and his cheek come into view), shoulders up to his ears | COP_S: both gloves `palm` on his knees, elbows out. COP_T right: `hold` on the flashlight at ear height, elbow out, bent 90; left: arm round a rolled canvas (tube 0.5 bw long showing), the forearm in front of it, `grip` under it. GUARD `cuffed` | COP_S: brim 1.0, glint 0.8, lower lip only; at the end ONE mouth corner lifts 0.02 hh under the moustache for 0.4 s (not a smile shape, no teeth). COP_T: eyes lost in the glare, the crooked moustache lit under it. GUARD: the back of his head, then a taped profile: mouth `tight`, chin dimpled | Cops' heads 250 px, their cap tops at y 520 or lower; GUARD's head 300 px+ (cut by the corner) |
| 31 | COP_S: gloves only, close | The right glove presses eject with the thumb, takes the cassette as it rises and draws it out (0.7 s), exits right. The left glove takes the printout's hanging end, pulls it taut and tears it off sideways along the bar (0.3 s), folds it once in the hand | right: `thumb` on the button -> `grip` on the cassette's end, thumb on top; left: `pinch` -> `grip` on the paper | none | Gloves 240 px wide |
| 32* | COP_T + COP_S: profile walk, full silhouettes with a street-lamp rim, toward the car | They walk, they do not run (1.6 steps/s). COP_T first, two rolled canvases on his right shoulder, steadied; COP_S behind, one long roll under his left arm, looks once back at the museum over his shoulder (cap turns 0.3 s), gets in. Trunk and doors are Opus's | COP_T right: lying over the rolls on his shoulder, `grip` (elbow high, bent); left swings. COP_S left: arm round the roll, the forearm in front of it, `grip` under its front end; right: `grip` on the car door handle | silhouettes; brim line and moustache bump readable in profile, no eyes | COP_T 560 px tall, COP_S 490; heads 85 px (silhouette only, see risks) |
| 33* | From the back wall past both guards. GUARD (near, big, 3/4 back) + GUARD2 (beyond him, 3/4 back): `floor`, taped. MORNING: front 3/4 (q 0.5), coming down the basement stairs toward camera, full figure. Then a whip to the empty walls (no person) | The beam first (glare for 4 frames), then MORNING quick down the last three steps (2.6 steps/s, a hand skimming the wall); he stops dead on the bottom step, the beam drops from the lens onto GUARD and its bounce lights his own face; the keys slip from his left hand (they hang, then fall, 0.3 s); two slow steps toward them. GUARD flinches from the light first (he thinks they are back: shoulders up, face turned away 0.4, toward us), then, at the different footsteps, his head comes round toward them and his mouth falls open; GUARD2 sags sideways against the bench, chest heaving | MORNING right: `hold` on the Maglite at chest height, fist round the knurl, elbow bent 80 degrees; left: `grip` on the key ring -> `open`, the hand staying half raised. Guards `cuffed` | MORNING: shock 0.8, brow +0.9, mouth `gasp` (never a smile), glasses catching the beam's bounce as two pale arcs. GUARD: tape, `tight` -> `gasp` -> `pant`; a dried track on the cheek. GUARD2: tape, `pant` | GUARD head 350 px, GUARD2 190; MORNING head 100 px on the stairs -> 160 px after his steps (his shock is in the body: the dead stop, the keys) |
| 35* | COP_T + COP_S: front view, pure shadow figures (flat `#141a30`, a cold rim on one side, no faces, no badges) | They stand still; only jacket hems and breath move for 1 s, then even that stops as they become stone. For the dissolve: each figure's outline is the gravestone's outline's start: cap top = the stone's arched top, shoulders = the stone's shoulders, feet together = the base. COP_T's stone is the taller and narrower, COP_S's the shorter and wider | arms hang, hands `open` at the thighs, slightly away from the body (so the arms read before they merge into the stone's sides) | none | COP_T 900 px tall, COP_S 785 |
| 35b | GUARD, `d.older` 1 (about 40): close, front (q 0.15), head and shoulders, in shadow: one soft warm side light from his right (Opus), the far half of the face in a blue shade, eyes in the light | Shakes his head slowly: `e.turn` 0.15 -> -0.15 -> +0.2 -> 0.1, two slow swings in 1.8 s, the short ponytail and a temple strand following late; a breath in through the nose before the first swing; the eyes stay on one point just below the lens the whole time (the head moves round the gaze) | none in frame | lid 0.35 (tired); brow +0.3; mouth `line`, the lower lip pressing up once mid-shot; no smile, no anger, no tears; one slow blink at the end. The old `half` mouth never appears here | Head 720 px (57 % of frame width); eyes 85 px wide each and lit |
| 37* | ISABELLA: painted, front, FULL LENGTH, filling the canvas inside the frame | Section 6: the painting does not move; `e.candle` slides a warm pool up from her hands to her eyes over 1.6 s and stays there, flickering; pearl dots and catch-lights flicker with it | hands joined low, bare forearms in a loop, the pearl rope at the waist above them | eyes straight at us, lid 0.3, a thin closed mouth with level corners | Head 300 px at the end of the push; each eye 60 px wide |

## 9. Risks and notes for the director

- **Shot 1, the crooked moustache.** On a monitor inside a close-up, with a hand acting next to it, 14 degrees on a
  moustache 70 px wide is still a second-viewing detail at phone size. Jonny wants it visible: the monitor picture
  must be 600 px wide or more, the lifted end must be LIT, and the thumb must wait until 0.4 s as written.
- **The pair.** If the black-fill line-up does not say "a short wide one and a tall thin one", push the widths before
  the heights (a taller COP_T stops fitting the door); if they start to read as a comic duo, take width off COP_S
  first. Report the numbers that worked.
- **Shot 32.** Wide street, two silhouettes with a car: the figures cannot reach the guide's 640 px. They read as
  "two capped men carrying long rolls" by silhouette only; the rolls must be 300 px long and lighter than the men.
- **Shot 9.** Walk, stop, turn, wall, cuffs in 2.2 s is two shots' worth of acting: the cuffs are heard, not shown.
- **Shots 12, 29, 30 and 33** need the `floor` pose, cuffs behind a pipe and up to four heads at once; build these
  first and show them before the board (F3).
- **Shots 5, 10, 30** need the front `lean` (foreshortening). If the rig cannot do it cleanly, say so before the
  board: the fallback is a profile two-shot, never the v1 sideways bend.
- **Shot 22.** At 113 px heads the WATCH itself is a glint; the beat is "he lifts his arm and looks at it without
  slowing". It must happen inside one pale arch opening.
- **Shot 18.** Two basement cuts of about half a second each: one big clear move per cut, heads centred, or they flash by.
- **Shot 33.** A man with a flashlight on those stairs is close to shot 30's picture. Pale coat, bare head, the warm
  beam, daylight behind him and the dead stop are what keep the viewer from reading "the thieves again" (unless Jonny
  wants that half-second scare). His face is small here (100-160 px): do not rely on it.
- **Shot 35b.** "Years later" has to read without a caption: the grey streaks, the adult eyes and the stubble tone
  need a 700 px head and light on the eyes.
- **The guard is never drawn as a suspect.** Shots 27 and 28 are the only place the film could accuse him by acting;
  they are specced bored and plain on purpose. Do not add a glance, a pause at the door, or a smile.
