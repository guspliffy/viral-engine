# The Erlking: people and creature design spec v1 (Fable 5.2, 3 Dec 2026)

For Sol's reference sheets first (SOL-CREATURE-PROMPT.md), then the builder. v1 = silhouettes, landmarks, colours,
poses, rules; path-level numbers follow Jonny's pick of a sheet. Sets, props and light are Opus's: a moon, lantern or
camera named here is a NEED of the figure. Shot numbers = STORY.md. Look: early legend look (Lechuza, Night Marchers;
legend.mjs `woman()`): slim, long limbs, small heads, almond eyes with small pupils, thin ink `#1a1328`, flat fill +
ONE shade tone. No big heads, no round eyes, no lettering anywhere.

## 0. Shared rig, sides, light states

**Units.** 1 u = 1 cm. Origin = ground point under the figure, y DOWN, default view true 3/4 facing screen-right.
Face kit, `attachedNeck`, the `ARM(S,E,W,pose)` recipe (`attachedArm`, look 'simple') and the acting params (`breath
blink turn tilt look lookY open brow smile talk lean weight sway`) are those of `tiktik/DESIGN-PEOPLE.md` section 0,
scaled to each height. Ink 1.0 u on bodies, 0.8 u on faces.
**Sides (fixed for the film).** The father: reins in the LEFT hand, the boy in the RIGHT arm. The gift is in Lukas's
RIGHT hand; the king grabs that RIGHT forearm. The king is always on the horse's right: screen-left in every front
or 3/4-front view, trailing at screen-left in frame 0.

**Light states, people and horse** (lit / shade; one hard-edged shade shape per form).
| part (base) | LANTERN 1-20 | MOON 12-17 | DARK 21-28 (lantern out) | FARM LAMP 29-33 |
|---|---|---|---|---|
| father skin `#e2b38e` | `#e7b385` / `#8d656a` | `#ac9bac` / `#6a536f` | `#8682ae` / `#544465` | `#e8b687` / `#8d6066` |
| cloak teal `#1f6a6a` | `#477767` / `#233f5f` | `#377096` / `#213867` | `#2e619e` / `#1b305f` | `#507d6b` / `#2b3d5c` |
| lining ochre `#c9772e` | `#d38236` | `#9d7772` | `#7a6783` | `#d5873d` |
| Lukas skin `#f0cdb4` | `#f3c9a4` / `#977381` | `#b4abc2` / `#725c7e` | `#8c8ebf` / `#5a4c71` | dead `#e3e1df` / `#9aa6c8` |
| Lukas red coat `#d8402f` | `#df5537` / `#782a4c` | `#a65673` / `#5c2a59` | `#814e83` / `#492555` | `#e15c3d` / `#7a2a4a` |
| horse `#1c1a33`, shade `#100e20` | sheen `#6a4032`, rim `#f0a050` | sheen `#4a5aa8`, rim `#b9cdf0` | sheen `#3a4a9a`, rim `#bfe9ff` | sheen `#6a4636`, rim `#ffc070` |
| mother (farm only) | | | | skin `#edbf94` / `#90666e`, bodice `#c35846` / `#6a284c` |
Rim 1 u on the moon side of every outer edge: `#9fd0ff` (lantern), `#cfe6ff` (moon), `#bfe9ff` 1.2 u (dark). Lantern
`#ffb45a`, farm lamp `#ffc070`. **The king, the daughters and the flower take NO warm light in any state**; they
throw a cold rim `#bfe9ff` on anything within 40 u. Opus: keep the sky behind the riders violet (`#3a2f7a`), not teal.

## 1. THE ERLKING (250 u, head 28 u = 1 : 8.9; with crown 292-310 u)

**Read:** "A very tall pale king with a crown of bare branches and no legs: his robe is the fog."
**Silhouette.** A narrow spindle: antler-like twig crown, small long head on a neck that is too long, high stand
collar, narrow sloping shoulders, arms that are too long; below the waist no body, the mantle becomes fog tongues
streaming behind him. Never legs, feet, a shadow or a reflection.
**Landmarks (upright).** crown tips -292 (night 0) to -310 (night 1) · head top -252, centre -238, rx 9.5, ry 14, chin
-224 · neck 16 u visible (a man's is 8), two tendon strokes · collar -208, stand collar behind the head to -230 ·
shoulders -204, half-width 17 · **mist line (waist) -150** · hem floats at -20.
**Arms.** Upper 52 u, forearm 56 u, hand 30 u = 138 u (0.55 of his height; a man's is 0.44): hanging, the fingertips
are at knee height. Widths 5, 4.5, 3 u. Trumpet sleeve to mid-forearm, its edge hanging 40 u and fraying into fog; the
last 30 u of forearm bare. **A resting or reaching elbow sits ABOVE the shoulder line** (a mantis fold): the one
wrong joint, the same in every view. Arm length never changes between keys.
**Hand (long, simple).** Palm = narrow lozenge 11 x 7 u. Four finger lobes 19 / 21 / 19 / 15 u, 2.4 u at the root
tapering to a blunt 1.2 u, each with ONE soft hook bend at 60 % of its length; thumb 13 u, set low. No knuckles, nails
or creases. The last 5 u of each lobe is the shade tone (frost-bitten), echoing the crown's twigs. Fingers side by
side, tips at most 1.5 u apart, never fanned. Poses: `reach` (a blade of four, thumb under) · `offer` (palm up,
cupped, the flower 6 u above) · `grip` (24: the lobes go round the boy's forearm and overlap the thumb by 6 u, more
than a human hand can; the sleeve dents 1.5 u under each) · `cover` (28: palm on the brow, fingers down to the chin) ·
`close` (33: round the flower, the glow goes out between the lobes). A hand that acts is 150 px wide or more.
**Head.** Long narrow face; per side one cheekbone ridge stroke and one hollow shade wedge; thin straight nose (one
stroke). Eyes: almond openings 3.2 x 2.0 u, the iris fills them (white only as 0.4 u slivers at the corners), pinpoint
pupil r 0.35 u, a wet glint band across the top third. **Smile crease:** a 0.5 u line from each mouth corner 5 u back
toward the jaw hinge; sweet, it reads as a smile line; cold, it OPENS. Hair: straight, lank, to the waist, 9 tapered
locks, no wave, no curl.
**Crown.** 7 bare alder twigs growing out of the hair at brow and temples (no band), asymmetric, the tallest 40 u,
each forked once or twice. Night 0: 8 hanging catkins (4 u), 5 woody alder cones (2 u), 2 last leaves.
**`night` 0..1, the detail that changes** (0 in 1-9; 0.3 by 19; 0.5 at 21; 1 from the turn in 23): catkins drop
(8, 6, 3, 0); twigs lengthen 40 -> 58 u and take ice sheaths and 6 icicles; 3 root veins creep from each temple to the
cheekbone; the gold trim tarnishes; the skin goes to the cold palette.

**Colours, sweet.** skin `#e6eef5`, shade `#a9bfe0`, hollow `#c9b8e0` · lips `#9a6f96` · hair `#f2f6fb`, shade `#b7c6e6` ·
mantle `#dfe8f6`, shade `#8fa6d8`, lining `#3a2f7a` · gold trim 1.2 u (collar edge, cuffs, clasp) `#e8c15a` · twigs
`#4a3a44`, lit edge `#b9cdf0`, catkins `#b08a4a`, cones `#2f2430` · iris `#e9f7ff`, ring `#6fa8d8`, pupil `#0b0710`, glint
`#ffffff`, eye glow r 5 u `#bfe9ff` at 0.22 · halo r 30 u `#cfe6ff` at 0.15 round head and hand.
**Colours, cold.** skin `#b9cadb`, shade `#63799f`, hollow `#4f5f86` (sockets, under the cheekbones, between the
tendons) · lips `#3f3a5c`, mouth inside `#120a1c`, teeth `#e6edf2` · hair `#dfe6f2`, shade `#8f9fc4` · mantle `#c5d2ea`,
shade `#6f86c0` · trim `#7f8a8c` · twigs `#2f2430`, ice `#dff3ff` · iris `#f4fbff`, hard ring `#3f6fa8`, no glow, glint
only · rim `#bfe9ff` 1.2 u. Fog tongues, both states: `#e9eef5`, `#c5d2ea`, `#9db0d8`.
**Face light.** Always half in shadow: a hard-edged shade shape on the half away from the moon, split down the nose.
From 23 he is lit from BELOW by the glow in the boy's fist (chin, lower lids, under the brow, the twigs).

**Sweet (1-21, start of 23).** `smile` 0.4 closed, eyes half-lidded 0.8 and never off the boy, head tilted 12 deg as
to a small child, lips part 2 u at most when he speaks, one slow blink per shot.
**Cold (from "I'll take you", over 6 frames).** The smile drops flat; the creases open: mouth 15 u wide on a 19 u
face, lens 3 u high, never closed again; one even row of 22 small square teeth, too many, no fangs; `open` 1.25, brows
down 1.6 u, glow out, no blink. He never snarls, shouts or rages: flat, patient, certain.
**Posture.** Weight forward always. Leaning to the boy (1, 9, 21, 23, 24, 28): torso tipped 28 deg from the mist line,
neck craned out and DOWN, **head centre 2-10 u below the shoulder points** and 40 u ahead of them.
**Signature motion.** ZERO bob while horse and riders bounce 6 u at 2.5 Hz; the head locked on the boy like a hawk's;
hair, sleeves and train drift three times slower than the gallop wind, as if under water.

**The half-mist rule (why the father cannot see him).**
1. **Solid zone** (crown to mist line, arms, hands): always opaque; a see-through figure is a ghost blob (A11).
   **Mist zone** (below): 7 overlapping fog tongues, opaque at the body, fading only over their last 40 %, streaming
   300-600 u behind. The train is cut by the frame edge on purpose.
2. **The world is in front of him.** He is layered behind horse, riders, trees, reeds, door frame. Where his outline
   meets another edge, a **mist seam**: a 10 u band inside him of 3-4 fog wisps lapping 4-8 u over the other thing.
   Only his hand (1, 2, 9, 24, 28, 33) and his face (9, 21) come in front of anything.
3. **No light on him, no mark from him.** The lantern pool passes over him and he stays blue-white; no cast shadow,
   no reflection or ripple in the ford; breath, tail and branches pass through the mist zone unchanged.
4. **He leaves cold** within 40 u: the cold rim, frost ferns `#f4fbff` (6-9 px lines), the flame leaning 15 deg away.
5. Shot 5: the father's eye line goes through the king's face and focuses beyond; the king's pupils slide to the
   father for 0.3 s and back to the boy. Nothing else in him moves.
6. Shot 21: the horse's chest enters the mist zone; the solid zone parts into 5 horizontal fog bands over 0.4 s;
   only the face stays whole and passes 8 u from the boy's; the flame dies as a band crosses it; he re-forms from
   the train at screen-left in 0.5 s.

**By shot.** 1 glide + `reach`, sweet (section 8) · 2 the hand alone, 8 u from the hood, frost starting under the
tips · 3 face close-up, half behind the mist seam of a passing trunk, the smile widening 2 u · 5 rule 5 · 6 only the
train sliding along the horse's flank · 7 only the crown above the tree line, 25 % closer by the end · 9 at the boy's
ear, head below the shoulders, hand `offer` · 19 front view in the ford, arms open 20 deg, head tilted, smiling, utterly
still, the water flat round him · 21 profile, whispering, rule 6 · 23 level, sweet, then the turn · 24 `grip` · 26
gliding level, the only still thing in the cut · 28 `cover`, head tilted like a mother's, cold face · 33 the hand only,
`close`, with 60 u of bare forearm and the frayed sleeve edge (never a hand with no arm).
**Never.** Legs or feet · upright and symmetrical · warm light on him · see-through head or hands · fangs, claws,
blood, horns, a metal crown, a beard, a skull face, red or empty black eyes · curls · anger · fanned or knuckled
fingers · a friendly wave · bobbing with the horse · catkins after 21.

## 2. THE DAUGHTERS (5; 178-190 u, head 22 u = 1 : 8.6)

**Idea.** Each girl IS a pollard willow (Kopfweide: short thick trunk, knob head, a burst of whips). Her outline
before the freeze and the trunk's outline after it are the same outline: the father is right and wrong.
**Silhouette.** A leaning column with no feet (the hem ends in ground mist), a small head, hair of 14-18 straight
willow whips 60-110 u long with narrow leaves, arms 1.3 times human length (95 u), hands of a thumb and 3 long lobes
with blunt twig tips. Each leans a different 6-10 deg.
**Face.** Almost none: two almond knot-holes `#14101f` with a pinpoint glint `#dff3ff` and no white, a closed mouth
line 9 u wide on a 16 u face, one shade stroke for a nose, no brows. No smile, no blink.
**Colours (moon only).** skin `#c9d6cf`, shade `#8fa5a8` · whips `#aab58a`, shade `#6f7f6a`, leaves `#cfd8a8` · shift
`#dfe8ec`, shade `#9db0cc`, bark streaks `#5a4a52` in the folds · frozen bark `#8f8794` lit, `#6a5a5e`, shade `#40343f`,
moss `#5c6648` · rim `#cfe6ff`.
**Ring dance (15).** One turn in 12 s, gliding, hand in hand for 1.5 s; then one after another, 0.4 s apart, the arm
nearest the boy lets go and reaches for him, slowly, to full length. **All five faces stay pointed at the boy while
the bodies go round** (neck turn up to 150 deg, two spiral crease strokes, through `attachedNeck`); hair lags 0.3 s.
Seen in profile, 3/4 and back views, never a row facing camera (A7). Heads 150 px or more.
**Freeze (17, on "willows", 0.5 s).** The arms stop and become the two main limbs; a bark wipe climbs from hem to
crown in 12 frames (the fold lines stay and become furrows, the fingers 3 stub twigs, the knot-holes knots, the
mouth a bark split); all sway stops on one frame. **The turn (after the father looks away, 0.8 s):** the nearest
trunk's knob rotates 40 deg toward the boy with 3 crack strokes at the neck, the knots open to eyes with glints, the
split widens to 13 u. Nothing else moves.
**Never.** Pretty faces, lashes, lips, flowers, wings, sparkles, bare feet, gowns, smiles, five identical girls,
bright green.

## 3. THE FATHER (180 u, head 27 u = 1 : 6.7; farmer, about 38, 1790)

**Silhouette.** Broad shoulders (2.6 head widths) under a riding cloak with a shoulder cape, a low wide-brimmed felt
hat (brim tipped UP in front, eyes lit), short full beard, tall boots. Mounted: a forward-leaning triangle with the
red bundle against its chest.
**Head.** Kit eyes, iris `#3a2416`; low heavy brows; 2 lines at each eye; beard = one shape `#3a2416` with a soft
scalloped upper edge and 3 grey streaks `#8a7f86`, the mouth visible inside it; hair to the collar, tied back. Hat
`#2a2238`, band `#c9772e`. **A branch takes the hat in shot 26** (0.3 s, seen leaving); after that loose, sweat-stuck hair.
**Clothes.** Teal cloak, ochre lining, pewter clasp; the RIGHT half wraps the boy, the left half and the cape stream
back at the gallop with 0.12 s lag. Cream shirt `#eadfc8`, buff breeches `#c9b083`, boots `#2b1d22`, tops `#6a3a22`.
**Seat.** Thigh on the saddle flap 30 deg below level, foreshortened; knee bent 100 deg; heel down in the stirrup;
torso 18 deg forward at the gallop, 0 at the walk; hips follow the saddle, the head stays level.
**Carry A, shoulder (1-11, 14-21, 23-24).** Lukas upright against the right side of the chest; the wrap from his
armpits down = one mound 60 x 34 u that BREAKS the cloak outline (contour, lit rim, 3 fold wedges, A5.7); the father's
right hand 'palm' outside the wrap at the boy's back, the cloth dented.
**Carry B, cradle (12-13, 22, 25-32).** The boy across the lap, head in the crook of the right elbow, face up and 3/4
to camera, knees over the father's left thigh, mound 85 u long.
**By shot.** 1 eyes on the road, jaw set · 5 head turns 60 deg to screen-left, eyes focused beyond the king, `brow`
0.2, then the right hand pulls the cloak edge over the red hood · 11 the right hand covers the boy's wrist and tucks it
under the cloak (`grip`, 150 px+) · 13 looks down, `smile` 0.6 · 14 face forward, hears nothing · 17 a 0.4 s glance at
the willows and away · 19-20 fights the reins in the rear, then leans in and shouts (`talk` 0.8, `brow` -0.6) · 21
ducks, a glance at the dead lantern · 25 the left hand, reins looped on the thumb, flat on the boy's cheek: `brow` +1,
`open` 1.2, mouth opening; he looks to screen-left and sees fog · 26-27 hatless, shouting, eyes boy, road, boy; the
right arm jogs the bundle · 30 one boot leaving the stirrup, then both arms round the boy, face in his hair, eyes shut
hard (the swing down is not drawn: it is in the cut from 29) · 31 lifts his face 20 u, looks: 0.6 s of nothing, then
`brow` +1, the mouth pulled down and shaking, one tear line, no open-mouth wail · 32-33 forehead against the boy's,
eyes closed: he never sees the fist.
**Never.** Looking AT the king (always through), a brim shadow over the eyes, a beard or moustache as a black
block, the boy as a head on a flat cloak.

## 4. LUKAS (118 u, head 22.7 u = 1 : 5.2; about 7; never stands in the film)

**Silhouette.** A red pointed hood with a pale face in it above a cloak-wrapped mound; one bare hand.
**Head.** Kit at child scale; almond eyes, iris `#4a6a8a`; straw hair `#d9b25a`, shade `#a8823a`, 3 damp locks stuck to
the brow. **Red hooded wool coat** (hood point 9 u, cream nightshirt collar, a darned patch on the right elbow).
**A knitted mitten hangs on a string from the right cuff** (red, cream band, 8 u): the right hand is the bare one.
**Fever.** Two flush ellipses rx 3.4, ry 2 `#e0503a` at 0.5 plus a 0.25 band over the nose bridge; heavy lids (`open`
0.8 default); two glints per eye; 3 sweat beads on the brow (one runs every 3 s); dry lips `#c98a7a` parted 1 u, mouth
breathing (period 2.2 s); shiver = 1.5 u tremor at 8 Hz in 0.4 s bursts every 2 s. No dark shapes under the eyes (A6).
**`cold` 0..1** (0 to 23; 0.5 at 25; 0.8 at 28; 1 from 29): skin up to 80 % toward `#dfe6ee`, flush to 0, lips to
`#9a8fb0`, the shiver STOPS at 0.5, frost ferns on the hood edge; at 1, frost on the lashes (5 white ticks per eye).
**The fist (right hand; closed from 11 to 32).** Rounded palm, the 4 lobes curled as one scalloped band, the thumb
lobe across the front. Glow: 3 thin wedges `#ffffff` between the lobes, halo `#bfe9ff` r 9 u, cold light on the ochre
lining. `frost`: 11 = 0 (glow only) · 13 = 0.15 (rime on the lobe tips) · 22 = 0.5 (ferns 8 u past the wrist, the skin
under them `#9db0d8`) · 24 = the sleeve frosts outward from each of the king's lobes, 20 u in 1 s · 28 = 0.8 · 32 = the
hand rolls palm up by its own weight and the lobes fall open one at a time from the index over 0.6 s, the little
lobe staying half curled; the flower lies in the palm, the mitten hangs under it.
**By shot.** 1 chin on the father's shoulder, head turned back, `open` 1.2, `brow` +0.6 · 4 `open` 1.25, right arm out,
'point' at screen-left, whispering · 6 `open` 0.6, sweat, shiver · 10 'open' hand rising to the flower, `smile` 0.3 · 11
the fist · 13 `smile` 0.4, `open` 0.6, the fist on his chest · 14 only the eyes move, to the willows · 16 the LEFT hand
tugs the cloak, he points with the closed right FIST · 22 stares at the fist, `brow` +1, `open` 1.2 · 24 scream: mouth
oval 3.5 x 2.8 u, brows up, eyes wide, pulling away · 25 limp, `open` 0.5 · 27 the head lolls with each jog · 28 `open`
0.6 -> 0 over 1.2 s under the king's hand · 30-32 dead: eyes closed, mouth closed and soft, head heavy and tipped
back 20 deg, the right arm hanging out of the wrap.
**Never.** Big head or round eyes, a smile while afraid, the right hand open between 11 and 32, a lamp-warmed face
after 29 (he stays cold beside the father's warm face), wounds, open dead eyes.

## 5. THE MOTHER (164 u, head 25.6 u = 1 : 6.4; shots 29-31, farm lamp only)

**Silhouette.** A woman in a doorway holding a lamp out at shoulder height: cap, shawl, long apron.
**Look.** Kit eyes, iris `#5a4020`; dark-blond hair `#8a5a2e` drawn back under a linen cap pushed back so the hairline
shows (`#f5e5b5`, shade `#a9a0c0`), one plait over the left shoulder; madder-red laced bodice, cream shawl `#f2e6c8`
crossed on the chest, indigo skirt `#2e3a78`, cream apron, clogs.
**By shot.** 29 right hand lifts the lamp (thumb over its ring), left hand on the door frame, weight on one leg,
`brow` +0.4, `smile` 0.3 beginning · 30 one step out, the smile gone, lamp 15 u lower · 31 the lamp held out to the
boy's face, shaking 1 u; the left hand flat OVER her mouth (A7); `brow` +1, `open` 1.2.
**Never.** A drawn scream, a hand at the collar, the father's expression copied in 31.

## 6. THE HORSE (withers 160 u, head 62 u, body 165 u chest to buttock, legs 55 % of the height)

**Silhouette.** A strong farm riding horse drawn slim: deep chest, heavy arched neck, long legs, small feathered
fetlocks, long mane and tail. Blue-black: a clean dark shape with ONE sheen shape (neck crest, shoulder, croup) and
the rim. Mane and tail `#0f0d1c`, 5 strand lights `#3a3f7a`. Eye iris `#2a1d24`, white `#f3ede6`; nostril inside
`#7a2a3a`; hooves `#2b2740`, shoe glint `#b9cdf0`. Bridle `#6a3a22`, brass `#d9a441`, saddle `#5a2f1c`, **saddle blanket
red `#a3272f`**, the lantern's iron hook at the right front of the saddle.
**Gallop (12 frames = 0.4 s a stride; hoof x from the girth point G on the ground).**
| key (phase) | hind hooves | fore hooves | body |
|---|---|---|---|
| K0 gathered, airborne (0.00) | both G-10, 14 u up | both G+12, 22 u up, knees folded | highest (+6 u), back rounded, neck in |
| K1 hinds land (0.25) | planted G+5, G+20, hocks bent | reaching to G+70, off the ground | croup down 5 u, front up 4 deg |
| K2 stretched (0.50) | pushing off G-75, G-60 | planted G+55, G+75 | lowest, longest (nose to tail 300 u), neck out and down |
| K3 fores push off (0.75) | folding forward G-30, off the ground | last fore leaving G+20 | croup up 4 deg, neck coming in |
It reads at phone size because it alternates a BALL (K0) and a LINE (K2): the black-fill strip must show both. Mane,
tail and cloak lag 0.1 s; ears back; nostril flared; lantern swing +-12 deg; a 60x18 px contact shadow under each
planted hoof; from 26 fog tongues wrap the cannon bones.
**Rear (19; squat 0.1 s, up 0.25 s, held 0.7 s with two pawing strokes, down 0.3 s).** Hind hooves planted 30 u
apart, hocks bent, croup at 110 u, body pitched up 50 deg, forelegs folded 90 deg at the knee pawing in turn, neck
arched BACK, head turned away from the king, eye white showing (iris a third of the opening), ears pinned, mouth
open on the bit, mane thrown up; the father's weight goes forward onto the neck.
**Walk (12-13), stand (29).** Four-beat, 1.0 s a stride, head nods 4 u twice a stride, ears forward, a steam puff
`#dfe9f7` every 1.6 s. In the yard: one hind hoof resting on its toe, head low, flanks heaving (0.9 s), steam off the
whole back, feathers dark and wet from the ford. **26 inserts:** hooves (side, K1-K2), the white eye (head 60 % of
frame width; the king is not reflected in it), legs in fog.
**Never.** The rocking-horse pose (all four legs stretched out in the air), a brown or grey horse, a cute muzzle,
lashes, stick legs without hock and knee, pure `#000000`.

## 7. THE GIFT FLOWER (9 u across; roadside ones 7-10 u)

**Idea.** His fog in the shape of a flower: 6 petals that are miniature fog tongues (the curve family of his train)
round a point of cold light, on a thin bare alder twig with one tiny woody cone as its cup and one catkin. No leaves,
no green, no yellow centre.
**Colours.** petals `#f4fbff`, shade `#c5d2ea`, tips fading · centre `#ffffff`, halo r 12 u `#bfe9ff` at 0.35 · twig
`#4a3a44`, cone `#2f2430` · frosted: petals `#cfe6ff`, hard edge `#ffffff` 0.5 u, needles `#f4fbff`.
**States.** bud (a closed fog teardrop, 8) · opening (0.5 s, petals uncurl one by one; 12-14 along the road, each as
the horse passes) · floating (8-10: it leaves its twig and drifts up to the boy, shedding 3 mist motes) · offered (9,
above the king's cupped palm) · in the fist (11-28: only the 3 wedges of light) · frosted (32: petals hard, six-pointed
and sharp, 12 frost needles, the glow dim, on a patch of rime in the palm) · to mist (33: the petals lose their edges
from the tips, lift as 6 fog tongues, drift out through the gate) · caught (33: the long hand's `close`). As a shot's
subject it is 220 px or more with its halo. Cold light only; it never wilts, burns or twinkles like a toy.

## 8. Frame 0 (shot 1, F1): how the four compose

Read: "A tall crowned pale man with no legs glides after a galloping horse and reaches for the child on it."
Scale 3.0 px/u at t 0, pushing to 3.4 by 2.6 s about (540, 900). Ground line y 1500 (far hooves y 1470).
- **Horse:** heading screen-right and 30 deg toward camera, in stride at frame 0 (phase 0.5, K2). Rump x 430, withers
  x 690, nose x 990. Lantern on its hook at (790, 1010), warm pool r 180 px.
- **Father:** head centre (720, 795), hat top y 738; cloak and cape streaming back to x 520.
- **Lukas (carry A):** red hood centre (655, 850), face turned back to screen-left, chin on the shoulder, the bare
  right hand gripping the cloak. The hood is the warmest spot in the picture.
- **The king:** screen-left, behind the horse and clear of it, so his whole lower body shows: fog, no legs, no horse.
  t 0: waist axis x 150, hem y 1440, torso tipped 28 deg, shoulder (225, 907), head centre (336, 912) = below the
  shoulder points, crown tips to y 798, elbow folded above the shoulder, fingertips (445, 860). By 1.8 s he has GAINED:
  waist axis x 225, head (411, 912), arm unfolded, fingertips (625, 852), 10 u from the hood: the hand travels 180 px.
  Crown to hem 642 px = 33 % of the frame height. The train runs off the left edge.
- **Layers, back to front:** sky, moon · far fog · the king's train and body · the horse's tail (through the mist
  zone, with a seam) · horse · father and cloak · Lukas · the king's forearm and hand, pale on the dark teal cloak.
- **Brightest:** the king's face and hand and the moon behind his crown (asked of Opus: disc centre near (320, 800)),
  all between y 672 and y 1056 (35-55 % from the top); second, the lantern pool. Eyes below y 780, nothing of the
  figures above y 640, mean luminance 25 % or more.
- **Honest sizes:** the father's head is 81 px and Lukas's 68 px (92 and 77 after the push): too small to act. Frame 0
  reads by silhouette and colour (the turned red hood, the pale hand); the faces act from shot 2.
- **The one wrong thing:** horse and riders bounce, the king does not, and where his legs should be there is fog.

## 9. Sheets the builder renders (on `#2a2466`, no lettering in the cells)

The brief's sheets (turnaround + the film's poses per figure, phone sheet, measuring pass), plus: the king's 6 heads
at 450 px (sweet, speaking, mid-turn, cold, lit from below, profile) with the 3 crowns, his 5 hands at 300 px, one
half-mist cell (behind a horse, a trunk, the lantern pool); a 6-frame freeze strip; the fist at 4 frost steps; the 4
gallop keys as a black-fill strip at 360 px; frame 0 full size + its strip 0-2.5 s at 12 fps (the king gaining, no bob).

## Three details added out of love
1. The crown's last eight catkins fall one by one through the night; one lands on the red hood in shot 2 and frosts.
2. The gold thread on his collar, the "golden clothes" he promises, is tarnished grey by the time he takes the boy.
3. The mitten on its string swings from the cuff of the hand that reached out; in shot 32 it hangs under the open palm.

## Open questions (my default)
- Hat lost in 26 (default: yes, seen leaving; fallback: no hat in the film at all).
- The red hood may recall Red Riding Hood (default: keep; red is the one colour that stays saturated in all 4 states).
- Five daughters (default 5; three if the ring cannot keep 150 px heads).

## 10. v4 addendum (Fable, 3 Dec)

v4 shot numbers, seconds from the shot's start, 1 u = 1 cm. Sections 1-9 carry OLD numbers (DESIGN-SETS SHOT MAP,
"old" column); this section wins. Void: dead "eyes closed", "never open dead eyes", "swing down not drawn", hat lost in 26.
**Remap.** `night` 0 to 14, 0.3 at 31, 0.5 at 35, 1 from 39. `cold` 0 to 40, 0.5 at 43, 0.8 at 49, 1 from 55. `frost` 0.15
at 15, 0.5 at 36, sleeve 40, 0.8 at 50; fist closed 13-57. LANTERN 1-34 (MOON 16-27), DARK 35-50, FARM LAMP 51-58.

### 10.1 Sol's sheets: take / not
- **1 king.** Take all of it but: two tooth rows (ONE row of 22, lens 3 u), the grin (corners level), nails, round
  cold eyes with white.
- **2 frame 0.** Take the colours and the elbow above the shoulder. Not: his size and place (section 8: head (336, 912),
  crown to hem 642 px, torso 28 deg off upright), hood frost (none in 1; 3: a 12 u patch under the tips; 4: a 5 u band
  on 20 u of the edge), round eyes, tricorn, rocking-horse legs.
- **3 grab.** Take the cold face lit from below. Not: teeth, grin, round eyes, dark hair, tall hat. The grip must read
  as HIS hand: wrist + 60 u of bare forearm from screen-left, 4 lobes round the sleeve, fist 6 u beyond.
- **4 daughters.** Take hair, knot-holes, shift, no feet. Not: 5 splayed fingers (thumb + 3 lobes, side by side); frozen
  human arms and toothed smile (two 9 u limbs, 3 stub twigs, a closed split, pollard outline).

### 10.2 Missing poses (contacts named)
**A. Lukas dies awake (54-55, held to 57).** H = the word "home".
- 54 to H: `smile` 0 -> 0.35 by 0.9 s (corners up 1.2 u, lips parted 1 u), `open` 0.85, eyes on the father's, ONE blink
  at 0.4 s (his last). H: fist halo r 9 -> 40 u in 4 frames, `#ffffff`, held 6, down in 15 to r 4 u; the breath puff
  that starts on H thins for 0.8 s, none after; chest rise 0 from H+0.3 s.
- Open but dead, in order: the gaze stops following (the father rocks, the eyes keep their H angle) · small glint out
  at H+0.2 s, main glint gone by H+1.1 s; the lamp never puts one back (the father's eyes hold a warm one, `#ffc070`)
  · pupil radius x1.6 in 0.8 s · lids sag to `open` 0.7, never under 0.6 (half-shut reads asleep) · `smile` eases to
  0.25 and stays · head tips back 8 deg, then lags the father's rock by 0.15 s. No blink to 57; the father blinks 3 times.
- 55: the face stays cold in the lamp (`#e3e1df` / `#9aa6c8`; warm only as a 1 u hood rim). Lash ticks 5 -> 9 per eye,
  1.2 -> 2.5 u; a 0.4 u white line on each lower lid; a cheek fern from the lamp-side lid, 0 -> 14 u in 1.2 s; lips `#9a8fb0`.
**B. King's hand, eyes to fist (50; 1.7 s).** One acting hand (it left the forearm before 49; 4 frost bands stay on the
sleeve). 0.0 `cover`, 12 u over the brow, sinking · 0.5 stops 4 u over the open eyes, held 0.35 s · 0.85 cold smile in
8 frames (corners up 1.5 u; his mouth in the top-left corner) · 0.85-1.45 the palm slides 45 u down, 3 u clear of the
cheek · 1.45 new pose `rest`: palm on the back of the fist, 4 lobes draped over the knuckles toward the wrist, thumb
under the little-finger side, no squeeze. Lukas never looks at it: `open` 1.3, jaw tremor 1 u at 10 Hz.
**C. King's hand on the cloak (5; 2.5 s).** 0.0 `reach`, 8 u over the hood · 1.0-1.5 the father's RIGHT hand grips the
cloak edge 10 u under the hood point and pulls it 25 u up and over; the king's hand lifts 6 u to let it pass · 1.6-1.9
`rest` on the mound's top: palm flat, lobes down the side to the hidden cheek, cloth dented 1.5 u. No frost on the teal
(cold rim only). The two hands end 6 u apart and never touch.
**D. Daughters' cradle (23; 2.3 s).** 4 forearms + hands enter over the top and upper sides (elbows off frame), palms
down, 25-40 u above his head, in front of the riders, touching no one. Each swings +-9 deg, period 2.4 s slowing to
3.0, 0.2 s lag arm to arm (one wave). Lukas's head rocks +-4 deg on THEIR beat; `open` 0.8, 0.55, 0.35, 0.15, a step per
swing end (0.6, 1.2, 1.8 s). 1.0 the king's `cover` hand enters top, 40 -> 6 u over the brow by 2.3; the arms part 10 deg.
**E. Carry C, seated (16-19, 28-30).** Lukas across the saddle front, legs to the horse's RIGHT, back in the father's
right arm: his LEFT hand is the forward one, the right fist inboard on his chest, under a cloak fold.
- 17 tug: left hand `grip` on the cloak's front edge at the breastbone; tugs at 0.2 and 0.6 s, 4 u down in 0.12 s,
  back in 0.2; head back 25 deg, `open` 1.1.
- 19 horn (1.5 s; horn 9 u, cap 5 u): the father's LEFT hand (reins looped on the thumb) holds the boy's left wrist from
  above · 0-0.35 presses the palm on the cap, 4 lobes curl round the front, thumb round the back · 0.35-0.7 slides
  forward and closes over it; the boy's thumb and red cuff stay visible · 0.7 a 1 u squeeze · 0.8 `smile` 0.6 / 0.4.
  The boy's breath: `#f4fbff` at 0.85, 1.2 s, sinking (the father's 0.4, 0.6 s, rising).
**F. The father.**
- 46 cut (1.0 s): a twig crosses 0.35-0.45; on the camera-side cheekbone, 4 u under the outer eye corner, a line 9 x
  0.9 u slanting 25 deg to the ear, `#492555` (farm lamp `#7a2a4a`); a 1.4 u bead runs 6 u in 0.5 s. Head snaps 12 deg
  away in 2 frames, no hand to it. It stays, dry, to 58.
- 49 (2.5 s): carry B; the right elbow lifts the head 18 u, the RIGHT hand cups the jaw (thumb on the near cheekbone,
  4 lobes under the jaw to the far ear); reins LEFT. Faces 14 u apart, his down 30 deg, the boy's up 35, bouncing as
  ONE unit; `talk` 0.9, inner brows up 1.5 u (fear, not anger). Lukas `open` 0.2, forced to 0.7 at 1.6 s. The king's
  `cover` hand enters past the far shoulder at 1.5 s.
- 53 (1.0 s): `stand`, boy on both forearms (right under the shoulders, left under the knees); nose and mouth in the
  hair above the brow (hood back 6 u); the visible eye shut, open laugh in the beard, shoulders shake 1.5 u at 5 Hz in
  two 0.3 s bursts, one tear line; torso rocks +-5 deg, period 1.4 s.
**G. Horse (own keys; never the kit's biped `stumble`).**
- 28 slide (1.5 s): 0.3 both hinds slip 35 u forward in 0.35 s, hocks to 70 deg, croup drops 25 u (it sits), forelegs
  braced, head up 20 deg, father leans BACK 15 deg · 0.65 hinds bite, croup up 15 u · 1.0 two steps.
- 34 plunge (1.4 s): 0.0 heels in · 0.25 off the edge, K0 ball for 5 frames · 0.42 fores in to the knee (45 u) · 0.55
  hinds in; then 3 bounds of 10 frames, legs hidden below knee and hock, forehand up 12 deg, neck low.
- 36 scramble (1.4 s): fores on the bank, hinds in the water, body pitched up 25 deg; two digging strokes of 0.25 s,
  each hoof slipping 8 u; 0.6 hinds up, one slips 12 u; level at 0.9. 12-16 streams off the belly for 1 s.
- 48 stumble (1.0 s): 0-0.3 fog tongues with 4 lobes close on both hind cannons; at K2 the hinds drag 3 frames to
  G-95, croup down 10 u, nose down 20 u · 0.45 the tongues stretch to 60 u threads and snap; back on 0.4 s by 1.0.
**H. King up the leash (38; 1.9 s).** 0-0.4 a 30 u fog knot runs up the thread from the river · 0.4-1.0 he rises out of
it crown first, 5 fog bands closing into the solid zone (rule 6 reversed), tilted 35 deg along the thread, reeled in:
no stride, no bob · 1.0-1.4 level at screen-left, the lean, sweet face · 1.3 Lukas shakes his head twice (+-15 deg)
and turns 70 deg into the coat. 32: `smile` 0, mouth closed, `offer` with no flower.
**I. Lukas pries (37; 1.4 s).** Right fist knuckles up; the LEFT hand's lobe band hooks under the right lobes' tips ·
0.15-0.45 pull: the lobes move 0 u, the whole fist is dragged 2 u and springs back · 0.5-0.9 harder, shaking 1 u at
12 Hz · 0.9 it slips off 6 u · 1.0 clamps over the fist. Halo r 9 -> 14 -> 9 u once a second. The thread, from between
ring and little lobe: sag 12 u -> straight in 4 frames at 0.9, fist pulled 4 u left.

### 10.3 Kit sets, kit moves, own rigs
- **Father** `slim`: `stand` (52-57), `turn` head + chest only (5), `reach` for every hand contact above. Seat =
  `sitToStand`'s seated end pose, hips pinned to the horse's saddle point, head level. Keyed for this film: carries
  A/B/C; the slide down (52: right leg over the pommel 0.2-0.6, 100 u down the flap, lands 0.95).
- **Lukas** `slimChild`: never stands, no feet contacts, root pinned to the father's arm; `recoil` upper body (24, 41),
  `lieInBed` head roll (carry B, dead weight), `reach` (4, 12, 17, 19, 37).
- **Mother** `slimWoman`: `stand` (51), `walk` run then quiet (52-53), `reach` (lamp; 56 palm on her lips).
- **Own rigs.** KING (hand via `skin.hand` + `logHand`): zero bob beside a 6 u bounce, constant arm length, sweet to
  cold in 6 frames, banding (35), re-forming (38). DAUGHTERS x5: footless glide, heads locked on the boy, cradle,
  12-frame freeze, knob turn (27). HORSE (hock + knee): gallop ball/line, canter (16-19: 0.5 s stride), walk, rear,
  G's four, stop and heave (51).

### 10.4 Defaults
Hat on to 46; 46's branch lifts it out of the top of frame in frames 24-30; gone from 47. Dog in 51 unseen: no dog rig.
