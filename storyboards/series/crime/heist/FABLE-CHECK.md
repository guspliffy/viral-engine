# Gardner heist: Fable's one check of the combined design sheets (v1, 3 Dec 2026)

**VERDICT: FIX 15.** Five block the board: **F1, F2, F3, F4, F5.**
Count for the scoreboard: people 8 (F2-F4, F6-F10), sets 4 (F11-F14), combined 3 (F1, F5, F15).

Judged: all 12 v1 sheets in `/mnt/project-files/videos/old-cartoon/crime-heist/design/` against the Villisca bar (v4
characters / faces / acting, v2 sets), STORY v2, Jonny's pick of 3 Dec ("Guards as is, cops fixed"; frame 0 keeps OUR
hand) and the design guide. Sizes are read off the sheets (approximate), in 1080x1920 frame px. Fix numbers are targets:
build, look at 360 px, and if it does not read at the number, make it read and write the number down (A13). Cameras
are start values in DESIGN-SETS coordinates, worked out by hand: confirm each on its still and move it until the sizes hold.

**Keep (meets the bar):** the courtyard, the graves, the Manet, The Concert, the flag + eagle (23b), the wallet, the VHS
tape, the tape band on the heads, GUARD's fear face in 8, the cops' uniform and cap, MORNING's look.
**Below the bar:** people ink is 2-4x heavier and near-black, faces are plainer, and no pose has weight or contact
(Villisca: Sarah over the bed, Josiah carrying Paul). Lobby and basement are flat and day-lit next to Villisca's rooms.

---

## Blocking

### F1 · BLOCKS · combined (feed card + hand: people lib; monitor, panel, lamp, clutter, night: sets lib) · shot 1, 22b
**At phone size:** "a grey box with two eyes and a thumbs-up". (a) The feed is two dark domes with a white diamond
each: eyeballs. No cap, no face, no moustache: the wrong thing is 0 px. (b) Strip, 1.64 s: both caps are drawn BELOW
the screen, on the monitor's base. Scanline ticks stick out 20-30 px past both screen edges. (c) The thumb points
straight up out of a fist at the LEFT edge (thumbs-up), covers the buzzer so nobody sees what is pressed, forearm off
screen, outline 10-12 px black against 2 px set lines. (d) The bell lamp is a flat 170 px red disc, the most saturated
thing in frame: it reads as THE button, 400 px from the hand; its "chip" is a black arrow (a cursor). (e) Far wall is
day-lit cream and the brightest area, inside the caption band; the monitor is a blue-grey paper box whose screen is
skewed against its housing; an L-shaped bar above it reads as a tap; no lamp pool, none of the listed clutter.
Root cause of the wrong hand side and the empty desk: this camera looks toward -z, so screen right = world -x. The
spec's "lower right" props sit at world x +0.2..+0.95 (off screen left); the visible span at the panel is x -0.67..-0.23.
**Fix:**
1. Feed = the people lib's monitor card (the `frame0-people-v1` layout), not top-down domes: both men head and
   shoulders, front view from 15 degrees above, COP_T right and a head higher, COP_S left. Heads 190 / 165 px, lit
   lower faces the lightest shapes on screen after the lamp glare (`#b8c4b0`), moustaches `#1e2420`. COP_T's crook 14
   degrees with a lit gap under the high end, 70 px wide or more. (DESIGN-SETS `cctvFeed` puts the crook on the
   SHORTER man: it is the taller one's.) Sets keep the background only: wet brick, door hood edge, glare blob 90 px.
   Feed, scanlines and rolling bar clipped to the screen shape; the cops leave by the screen's bottom edge inside it.
2. Swap bell and buzzer: buzzer to world [-0.53, 0.835, 4.30] (screen ~x 640, y 1385), cream mushroom button 105 px in
   a black bezel 190 px. Bell to [-0.36, 0.845, 4.26] (screen ~x 200, y 1250), rebuilt as a LAMP: faceted red jewel
   dome 80 px in a 100 px chrome bezel, raised 0.02 m, a 6 px pale nick instead of the arrow, glow r 90 px + a red
   wash on the monitor's lower bezel when on.
3. Hand: pose `press` (DESIGN-PEOPLE section 0): the guard's RIGHT hand from the lower right corner, seen from above,
   back of the hand as one plate 260 px wide at about (850, 1500), thumb from the plate's left side pointing to 9-10
   o'clock, its tip over the button's near half (60 % of the button and the whole bezel stay visible), 250-350 px of
   khaki sleeve in frame, ink 4 px warm brown. Never vertical, never a fist with the thumb up or down.
4. Monitor: a 1990 CRT, warm grey `#9a9a94`, lit top + one shade side, dark inset bezel 30 px, screen a true rectangle
   in the housing's perspective, 2 knobs, an amber power dot. Night: nothing pale above y 640 (far wall and door
   `#3d4a72`..`#55648e`, upper quarter mean 22 % or less); the screen is the brightest area. Gooseneck moved to the
   hand side: head at [-0.72, 1.10, 4.24], its shade entering at the right edge (y 930-1130), warm pool r 250 px, 4
   stops, centred (800, 1520) on buzzer and hand. In frame, each 70 px or more: mug rim with steam lower left, logbook
   corner with the coffee ring + pen along the bottom edge, key ring on the riser, paper cup on the monitor, 2 toggles.
5. Re-measure: screen 600 px wide or more, mean 30-34 %, and a new 0-2.5 s strip (thumb travel visible, no feed part
   outside the screen in any frame).
**Tags:** A2, A8, A9, A10, A11, B1, NEW (a picture on a screen is clipped to it and shows its subject in the naming
view; a lamp may not look like a button when a hand is about to press something else).

### F2 · BLOCKS · people lib · cops in 1, 2, 5, 8-11, 14, 22, 30, 32, 35 and all three people sheets
**At phone size:** one man drawn twice (9 % height difference, same build: twins in 22 and 32). The brim shadow is a
see-through grey rectangle wider than the head (it sticks out behind the skull in the 3/4 and turns as a slab in 5 and
30) with two pale ovals: fogged goggles. COP_T's `block` moustache is a narrow black rectangle on the mouth: gaffer
tape or a censor bar, in a film about taped men (guide A6 names it: "moustache as a black block"). COP_S's is a
jet-black pointed handlebar: cartoon villain. Open red mouths with teeth in 5 and 30. `lean` is drawn as a sideways
topple (5: 45 degrees over, alone in open floor; 30: two heads touching): comic.
**Fix (numbers in DESIGN-PEOPLE 0-2, rewritten):** COP_S H 742 / bw 258 / head 57x58, no visible neck; COP_T H 852 /
bw 208 / head 48x66, long neck, 4 degree stoop: cap tops 0.85 head apart, shoulder:height 0.35 against 0.24. Brim
shadow = a cast shadow: clipped to the face, lower edge an arc (nose tip in the middle, rising 0.22 hh to the cheeks),
two opaque steps of the skin's own colour (`mix(sk, "#2a1c3a", 0.64)` core, 0.30 edge band), eyes DARKER than the
shadow, no white. Moustaches are hair above the lip, dark brown with strand strokes: COP_S `walrus` (rounded ends, no
points), COP_T `brush` (straight, 0.84 hw wide: wider than the mouth), tilted 10 degrees with one lifted end over a
LEVEL mouth line. Cops never show the inside of a mouth. A lean toward camera is foreshortening; rotation only in
profile; head tilt 12 degrees at most. Sets: re-check marks for 1.96 m and 1.71 m.
**Tags:** A6, A2 (threatening person), A14, A7, NEW (a hat's shadow is clipped, curved and skin-hued; a lean toward
camera is foreshortening, never a rotation in the picture plane).

### F3 · BLOCKS · people lib · `pose: "floor"` + `cuffed` in 12, 14, 16, 18, 29, 30, 33
**At phone size:** nobody sits. GUARD2's trunk ends in the air above one olive tube with a shoe ("a man behind a
log"). GUARD's raised legs are two flat boards (a dark board cuts the lower right corner of 14 and 29), and his
"cuffed" arms are akimbo, hands at the front of the hips. Keys float 40 px off the body. Heads in 12 are ~122 px.
**Fix (section 5, rewritten):** a hip block on the floor line with a contact shadow; BOTH legs always, each a thigh
and a shin with a knee; GUARD knees up (thighs 0.4 long), GUARD2 legs out side-on to the camera with a lap; `cuffed`
in front views = no hands at all, elbows 0.6 bw out, shoulders back. Render 12, 18d, 30 and 33 as one sheet first.
**Tags:** A4.6, B5, A4.9, A1.

### F4 · BLOCKS · people lib · faces in 3, 5, 10, 12, 18, 29, 33; faces sheet rows 2-3
**At phone size:** fear is a smile. The only open mouth is the happy one (corners up, teeth, tongue): GUARD2
"surprised" and "taped" laugh, in 10 he sings with his eyes shut, in 29 ("two men breathing", the calm before) a
blindfolded boy laughs, MORNING finds the guards smiling. GUARD's `half` lifts both corners: pleased, not uneasy.
GUARD2 "sleepy" has wide-open eyes.
**Fix (sections 3-5):** new mouths `gasp` (open oval 50x35 px on a 450 px head, corners level, no tongue, a teeth
sliver of 6 px at most, 0.4 s at most) and `pant` (a 30x10 px parted slot); the smile-open is banned on every guard
after shot 3 and on MORNING. `half` = ONE corner up 0.045 hh, the other 0.012 hh DOWN, brow +0.4. GUARD2 lid 0.42.
Re-render the faces sheet; the heads must differ at 360 px.
**Tags:** A6 (fear is never a smile), A7.

### F5 · BLOCKS · combined (+ sets lib cameras and marks) · 3b, 5, 8, 12, 18a, 22a, 30, 33a, and every shot with a person
**At phone size:** people are pasted on the sets. They keep sheet colours (cream shirts brighter than the basement
bulb pool, cops with no rim), ink is 6-12 px near-black on close-ups against 2 px set lines, and marks or cameras fail:
5 "a cop falling over in an office"; 8 cheek 60 px off the wall, one arm, two filled discs at the hip; 18a "two black
bags on a red wall, a mat on the floor"; 22a heads ~60 px, profile figures in a corridor that runs into depth; 30 "two
cops cuddling on a landing", no guards; 33a "a smiling man on the stairs", no guards.
**Fix, light:** every figure takes its set's MODE grade (same colour, 75 % of the amount), then the lit side +18 %
toward `hot` and the rim of DESIGN-PEOPLE 0. Guard shirt in the basement `#857f70` outside the pool, `#c9ae82` inside;
no fill on a figure lighter than the centre of the pool it stands in; a contact shadow under every foot, seat and
planted hand. Ink 3 px to head 450, 4 px above, warm brown.
**Fix, marks and cameras:**

| shot | must read | start values | sizes |
|---|---|---|---|
| 3b | GUARD SEATED behind the console (he is seated in 5 and 6: B3); COP_T's shoulder in the left third at the start | spec camera; chair at [-0.25, 0, 4.95] | head 240 -> 420; flat console front 20 % of frame at most |
| 5 | COP_S leans over the ledge toward the lens; GUARD's back with the ponytail in the foreground (lower RIGHT: the camera looks toward -z); COP_T at the door | spec camera; COP_S [-0.30, 0, 3.22], forearms on both spec contacts; COP_T [0.35, 0, 0.90] | COP_S head 240, GUARD 300, COP_T 150 |
| 6 | his LEFT hand (the button at x 0.00 is on his left; the sets text says right) | spec camera | hand 220 |
| 8 | cheek, chest and shoulder ON the wall; both wrists behind; two gloves on the cuffs; COP_T's glove between the shoulder blades | GUARD [2.36, 0, 2.30]; COP_T [1.95, 0, 2.15], cap and shoulder inside the left third; C [1.45, 1.35, 1.45], T ends [2.32, 1.15, 2.30] | head 300, cuffs 220, gloves 170 |
| 12 | both guards, marks as Q1 | C [0.80, 1.40, 2.75], T [0.78, 0.70, 4.40], f3 1300 | heads 170 |
| 14, 16, 18b, 29 | follow GUARD to the pipe mark (Q1) | C and T moved by (-0.80, 0, +0.25); 14 pushes on until the face fills the size (about f3 2100 at the spec's distance) | 14: face 600 px wide (spec: 400) |
| 11 | the taper is COP_T (he does the handwork in the people spec; the sets text says the shorter one) | spec camera | gloves 330, roll 430 |
| 18a/c/e | the canvas exists | 900 px, 5 bend bands, peeled up off the stretcher by COP_T's right glove at its top corner, COP_S's left glove with the torch at the edge; each glove 200 px with 150 px of forearm from a frame edge | boat 250 in 18e |
| 18d | GUARD2 at the bench leg, 3/4 back | C [0.75, 0.50, 3.45], T [1.25, 0.45, 4.10], f3 1300 | head 250, cuffs 200 |
| 22a | profile walk, dark men on the pale moonlit arches | from the inner wall side (wall not drawn): C [-9.2, 6.25, 9.0] -> [-9.2, 6.25, 9.5], T [-5.2, 6.0, 9.0] -> [-5.2, 6.0, 9.5], f3 1200; walkers x -5.9 / -6.3, z 10.5 -> 8.0 (left to right) | COP_T 710 px, head 113; forearm + watch 150 px on a pale arch |
| 30 | the upper quarter of GUARD's taped head from behind (ponytail) in the lower right corner; both cops lean into the lens; torch glare | C [0.62, 0.85, 5.30] (behind the wall plane; wall and low pipe not drawn in front), T [0.62, 1.55, 3.70], f3 1300; cops stop at [0.30, 0, 3.55] and [0.95, 0, 3.45]. If the wall cheat fails: pure guard POV, his two knees in the bottom corners | cops' heads 250, never overlapping, cap tops y 520 or lower |
| 33a | GUARD big in the lower left (3/4 back, taped), GUARD2 beyond him, MORNING coming down the stairs upper right, his warm beam landing on GUARD | from the back wall, left of GUARD, looking down past both: C [-0.55, 1.30, 4.95], T [1.60, 1.00, 3.60], f3 1500 -> 1900; MORNING stops on the bottom step [2.35, 0.19, 2.75], then two steps to [1.95, 0, 3.40] | GUARD's head 350, GUARD2's 190, MORNING's 100 -> 160 (his shock is carried by the body: he stops dead, the keys drop) |

Also: every DESIGN-SETS camera that looks toward -z (1, 5, 6, 7, 22b, 28a, 30, 33a) has left and right swapped in its
text; write screen sides from the still.
**Tags:** A8, A3, A1, A9 (one style in a frame), B1, B2, B3, B5, NEW (people take the set's grade; nothing on a figure
is lighter than the pool it stands in).

---

## Not blocking (fix before the draft)

### F6 · people lib · GUARD and GUARD2 against Sol's guards sheet · characters + faces sheets, every guard shot
**Wrong:** GUARD's uniform fits (the character is "one size too big"); the tie is neat and brown; a dark triangle
fills the throat in every close-up (turtleneck, in 14 and 29 at 300 px); no ponytail in the back view (a dark V at
the collar), it leaves the skull too high in profile, and in 8 it is a stiff brown board (a plank on his back); keys
12 px. GUARD2: curls are a row of V marks (a crown, stitches), sleeves read as short, no flashlight.
**Fix (sections 3-4, rewritten):** seams 0.10 bw out and 0.02 H down, shirt 1.18x the trunk, sleeves 1.3x the arm
with the cuff to the base of the lobes, collar 1.25x the neck with SKIN down to the open top button, red tie
`#8c2f2c` with the knot 0.03 H low and 4 degrees askew, spare belt end 0.12 bw, brass key ring 0.10 bw. Ponytail from
the nape, 1.4 hh, a tapered S, whole in back and profile views. GUARD2: 9-10 uneven scallops + 7 scattered C ticks,
sleeves rolled twice to under the elbow, Maglite in the turnaround, skin `#c68f66`.
**Tags:** A4.9, A6 (hair), A9 (patterns do not line up), A13.

### F7 · people lib · arms and trunks · 3b, 8, 10, 33
**Wrong:** 3b the nape hand is a straight horizontal forearm at shoulder height (a salute); 8 GUARD's trunk is a
curved tube over 3 heads long; 10 four open gloves raised beside the guards (a hold-up) and three men facing the lens
in a row (a selfie); 33 MORNING's torch arm is a U-shaped hose.
**Fix:** `armS` only: upper arm = forearm, a bent elbow with 2 creases, taper 190 -> 150 px on a close arm; trunk 2.5
heads at most. Nape hand: elbow out and 20 degrees BELOW the shoulder line, forearm rising behind the neck, only the
lobes showing. 10: gloves lie ON the outer shoulders, fingers draped forward and down, nothing above the guards'
ears; COP_S's face 0.3 hh higher than GUARD's and one head-width from his ear, tilted 10 degrees toward it.
**Tags:** A4.1, A4.2, A7 (hold-up, line-up).

### F8 · people lib + combined · hands on props · 8, 18a, 22, 32, 33
**Wrong:** cuffs are two filled discs (goggles) beside the wrist; canvas rolls are baguettes pushed through the
chest; MORNING's torch is a 40 px stub with no beam; the watch pose is missing from 22a.
**Fix:** cuffs = open rings (band 6 card px, see-through) with a lock block and 2 links, one ROUND each wrist, the
sleeve pushed up 0.02 H. Roll 1.2 m x 0.14, on the shoulder with the hand over it, or under the arm with the forearm
in FRONT of it; pale linen, a dark painted rim at each end, a spiral cut edge. Maglite 0.25 m, fist round the knurl,
thumb on the far side, beam starting at the lens.
**Tags:** B1, B2, A2 (prop table).

### F9 · people lib · sweat and the older guard · 12, 14, 29, 35b
**Wrong:** three outlined circles on forehead and lip read as piercings or rivets; the drop is ~20 px. Older GUARD:
dashes round the mouth read as stitches or crumbs, and he has the same kid eyes: a boy in a jumper.
**Fix:** no outlined beads (two 10 px highlight-only dabs above the tape at most); ONE drop, 40 px on a 600 px face,
with its wet track. Older: `kid` 0, softer jaw, brows 0.03 hh lower, 2 lines at each eye corner, thinner lips, the
hairline 0.06 hh higher, stubble as one flat 12 % tone on jaw and lip plus 8 dots.
Note: story.md bans reaction symbols (sweat drops); STORY 14 and Sol's picked sheet ask for sweat. Jonny's shot wins:
it is a real drop that runs and leaves a track, never a floating symbol.
**Tags:** A6 (age has its own marks), A9 (name every shape).

### F10 · people lib + combined · ISABELLA · 37
**Wrong:** a rosy doll with lash ticks and a wide smile; the candle band is a hard translucent bar wider than her
head; the card shows her to the thighs on a 0.81 x 1.90 canvas, so the set's own dark blob fills the lower half ("a
small picture stuck on a vase"); the pearl rope crosses the joined hands: chained wrists, in this film.
**Fix (section 6, rewritten):** a full-length figure filling the canvas (head centre at 0.80 of the canvas height,
hem at 0.05), about 48 years old (lid 0.3, level thin mouth, no lash ticks, a longer nose line), the candle as a
soft radial pool from the left feathered 0.15 hh and clipped to the canvas, the pearl rope at the WAIST 0.06 H above
the hands. Sets: delete the placeholder figure.
**Tags:** A4.4, A6, A9 (translucent bars), A12.

### F11 · sets lib · the empty frame, the film's anchor and last image · 4, 36, 38, 33b, art sheet
**Wrong:** inside the frame is flat maroon with a centre bar: "a gold cupboard with two doors". The cut edges are
hairlines.
**Fix:** the wall's damask continues through the frame in register (same motif and scale), 12 % darker inside, with
a 30 px soft inner shadow at top and left. No stretcher, no bar. Canvas shreds along all four inner edges, 14-30 px
wide on a 677 px frame, linen `#c8b48a` with dark painted slivers, 8-14 threads 6-9 px thick, two curls of 60-90 px
that `stir`. Read sentence: "an empty gold frame, the wallpaper shows through, torn canvas at the edges."
**Tags:** A2, A11 (held moment), A1 (lines 6-9 px), NEW (an empty frame shows the wall's pattern through it).

### F12 · sets lib · the Storm and the self-portrait · art sheet, 17-18, 36 poster
**Wrong:** the Storm is "a boat on a green hill with shark teeth" (a round olive mound, foam as seven white
triangles in a row). The self-portrait has a brown half-mask and a lemon on the chest.
**Fix:** the wave is a leaning wall of water with a concave face and a curling lip (`#2e4a4a` body, `#4a6e62` face,
5-6 streak lines along the curl); foam is an uneven scalloped band (rounded lobes 20-60 px, none triangular) with
spray dots; the boat 0.28 w, tipped 25 degrees, ON the face under the lip. Self-portrait: shadow side `#a8774e` with
one soft edge line; the chain an arc of 7 gold dots.
**Tags:** A2, A14, A9 (patterns do not line up).

### F13 · sets lib · empty or unnameable cells · 17a, 20, 22b, 23a, 25, 31a, 32a, 32b and the props sheet
**Wrong:** 23a and the screwdriver cell are EMPTY. 31a VCR = grey bands. 32a = a box, red triangles, three sticks;
32b = a red blob with two ears on 60 % flat road. 17a = a doormat with pink blobs, no shards. 20: the Concert is
hidden under a grey glare. 25, the middle's held moment: the ghost patch is invisible and cut by the edge, 60 % flat
blue. Phone = a keypad with no handset; tape strip = a ruler; canvas roll = a plank.
**Fix:** each to its naming parts at the spec's sizes. Screws at stage size (6 cm, slot, glint). VCR 760 px with
flap, tape window, green bar. Hatchback from the spec's side profile: glass, wheels in arches, 2 rectangular tail
lights with red streaks of 200-300 px, a puddle and the lamp's reflection. 40-60 shards with bright edges. 20: pool
op 0.35 at most over the painting, girl and checker floor readable. 25: patch +25 % value with a 6 px dust line on
top, hook 40 px, wire curl 9 px thick, at the Manet's exact screen place (centre y 1150, 520 px tall), moon stripe
across it. Phone with handset and coiled cord; tape strip with a silver sheen and torn ends, no ticks.
**Tags:** A2, A10, A1 (dead area), A12.

### F14 · sets lib · night hue in the lobby and the basement · 1-10, 12-18, 29, 30
**Wrong:** the lobby is pale cream at 33-37 % (an overcast afternoon: the numbers pass, the hue does not). The
basement is flat pink brick with no pool you can point at. Sol's guards sheet: cool blue with one warm lamp.
**Fix:** lobby shadow walls `#4a5a86`, lit only by the door-glass patch, the gooseneck pool and the monitor glow.
Basement brick `#3a3f66` in shadow, `#b07a58` inside a 250 px soft bulb pool that sits on the taped heads, the window
well's cold patch `#8fa6d8` from the left. Floors: drain, tide stain and pool until flat floor is 20 % or less.
**Tags:** A8, A1.

### F15 · combined · the hand-over is too thin to pass on (there is no second Fable round)
**Wrong:** the phone sheet holds 12 of about 50 framings; no held-moment still (38 at 1.8 s, 25); no black-fill pass;
no 12 fps strips of 8, 10, 14, 18b/d, 30; no measured head sizes.
**Fix, the director's confirmation of v2:** every framing at 360x640 with what a stranger calls it; a head size next
to every shot with a face; the black-fill pass on 2, 5, 8, 10, 12, 22a, 30, 32, 33, 35 (the two cops told apart in
each); strips of every pose held over 1 s; frame 0 and shot 38 full size; a line-up of all four men at one scale.
**Tags:** A12, A13.

---

## Open questions (my default applies unless Jonny or the director says otherwise)

- **Q1. Who sits at the pipe?** Sets: young guard at the bench leg, second guard at the pipe. Sol's picked sheet: the
  young guard against the steam pipe, the second guard by the workbench. **Default: Sol's sheet.** GUARD hips
  [0.35, 0, 4.55], cuffed round the low return pipe beside the red valve wheel; GUARD2 hips [1.25, 0, 4.10], back to
  the bench's front-left leg, legs along +x (side-on to every camera). In 18 the pipe hanger jumps in 18b (GUARD
  flinches), the screwdriver rattles in 18d.
- **Q2. Shot 26, PATROL.** STORY says "labelled PATROL"; the house rule says no lettering. **Default: no word**, two
  footprint pictograms of 90 px each (the v1 dots read as a heart monitor).
- **Q3. Shot 30 without GUARD2 in frame** (the marks cannot hold both guards and both cops). **Default: accept**; he
  is in 29's opening and in 33.

One line on the brief: STORY 25 says the Manet's frame "hangs empty" while 31 puts the same frame on the chief's
desk; my default is the bare wall with the ghost patch in 25 (the fact), which only works if F13's patch reads.

**NEW kinds for the guide (one line each once confirmed):** a picture on a screen · a lamp that looks like a button ·
a hat's cast shadow · a lean toward camera · people take the set's grade · an empty frame shows the wall · screen
sides for cameras that look toward -z.

DESIGN: FIX 15
