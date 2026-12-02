# Tiktik: people and creature design spec (Fable 5.2, 2 Dec 2026)

For the builder: type this as written. Where a number is given, use it; do not restyle. Sets, props and light are Opus's.
Look: house folklore look (legend.mjs `woman()`): slim, small heads, almond eyes, thin ink, flat fill + ONE shade tone.

## 0. Shared rig (all people)

**Units.** `u` = figure unit. Origin = midpoint between the soles, x right, y DOWN (up is negative), as in legend.mjs.
Standard adult = Lia, 166 u tall. **Reference scale K = 4 px/u (Lia = 664 px)**; all sheet cells use K = 4 unless said.
Default view = true 3/4 facing screen-RIGHT, `fx = 0.75` (house `turn`: fx 0 = front). Mirror with scale(-1,1).
**Ink** `#1a1328`, stroke 1.0 u on body outlines, 0.8 u on face lines, round joins. Shade = one flat shape on the
side away from the light (default: screen-right third of each form), no gradients inside a figure.

**Landmarks (Lia; others scale from these).**
| point | y | half-width / x |
|---|---|---|
| head top (hair) | -168 | |
| head centre Hc | -152 | head rx 10.5, ry 13 (`headPath(hx,-152,10.5,13,fx,1.0)`, hx = fx*2) |
| chin | -139 | |
| collar (neck base) C | -136 | x = fx*1.5 |
| shoulders | -133 | near (screen-left) SN x -13; far SF x +9 (far side 70 %); front view +-13 |
| bust | -120 | +-11.5 |
| waist | -100 | +-10 |
| hip joints | -84 | +-7 (hip outline +-12.5) |
| knees | -44 | near -6, far +5 |
| ankles / soles | -5 / 0 | feet 13 u long, 4.5 high, pointing right in 3/4 |
Head 26.5 u = 1 : 6.3 of height. Legs 51 %. Arm: upper 27 u, forearm 25 u, hand 10.8 u (fingertips at mid-thigh, y -70).

**Face kit (head space: origin Hc, same shapes at every size; never a second close-up style).** `ex = fx*5`.
- Eyes: house `eye(ex-4.4,-1.5, 2.6*(fx>0.3?0.85:1), 2.3, look, open, -1, iris, 0.45)` and `eye(ex+4.4,-1.5,2.6,2.3,look,open,1,iris,0.45)`.
  `lookY` (-1 up .. 1 down) shifts iris cy by lookY*0.9 u. Iris `#3a2416` unless said.
- Brows: stroke 0.8 u, `M ex-7,-6.5 Q ex-4.5,-7.6 ex-2,-6.8` and mirror. `brow` param: inner ends move by -brow*1.6 u in y
  (brow +1 = worry/fear: inner ends UP; brow -1 = fierce: inner ends DOWN 1.6 u, outer ends up 0.6 u).
- Nose: one stroke 0.8 u in the skin shade colour: `M ex+0.6,1 Q ex+2.4,4.2 ex+0.2,4.9`; front view add `M ex-1.4,5 Q ex,5.9 ex+1.4,5`.
- Mouth at (mx,my) = (ex*0.8, 8.3), half-width w = 3.2: closed = stroke 0.8 u lips colour `M mx-w,my Q mx,my+smile*2.2 mx+w,my-0.2`
  (smile -1..1); open (`talk` or `open` > 0.12) = house `talkMouth(mx,my,w,open,"#5a1f30")` plus a 0.7 u lip stroke.
  A talking mouth follows the line's syllables (open 0.15-0.7, changes every 2-3 frames); never one O held.
- Ear (only when fx > 0.3, on the side facing away): ellipse cx -9.8, cy 1.5, rx 2, ry 3.2, skin fill, one inner arc in shade.
- Cheek: ellipse rx 2.6, ry 1.5 at (ex-6.5, 4) and (ex+6.5, 4), `#e0705a` opacity 0.28. No dark under-eye shapes.
- Lips colour `#a5463f` (women), `#8a4a44` (Ben, Lola).

**Neck (always).** `attachedNeck({ base: C, head: {x:hx,y:hy}, rot: tilt, scale: 1, jaw: 11, wTop: 3.4, wBot: 4.2, skin, skinS, lw: 1 })`,
drawn before the head, base moving with the torso. Also when lying, upside down, nodding. Head group = `translate(hx,hy) rotate(tilt)`.

**Arm recipe `ARM(S, E, W, pose)` (every arm of every person).** S shoulder, E elbow, W wrist, in u.
1. Forearm + hand: inside `<g transform="scale(0.2)">` call `attachedArm({ root:{x:E.x*5,y:E.y*5}, hand:{x:W.x*5,y:W.y*5}, scale:0.18, sleeve, skin, pose, look:'simple' })`
   (the x5 space keeps the hand above the helper's 0.15 size clamp; palm = 6.3 u, wrist 6.1 u wide). Bare forearm: `sleeve = skin`.
2. Upper arm drawn AFTER it: house `limb([S,E], 8.2, col, shade)` (col = skin or sleeve cloth).
3. Elbow patch: circle at E, r 3.9 u, fill col, no stroke (removes the cap outline inside the bend; the outside stays one curve).
Bare arms must show NO cuff band at the wrist: add the guarded option `cuff: false` to `attachedArm` (default true, golden unchanged)
and pass it for every bare forearm. Poses used: open, palm, grip, point, hold. A hand is ON its prop, thumb on the other side.
**Legs:** `limb([hip, knee, ankle], 8 (thigh) -> 6.5 (shin), col, shade)` as two limbs sharing the knee point, then the foot
(a rounded wedge 13 x 4.5 u; bare feet = skin, slippers = one colour band across the toes).

**Acting params, all people (name: range, default).** `breath` 0..1 (sine, period 3.6 s awake, 4.8 s asleep: chest scaleY
+1.5 %, shoulders -0.8 u, belly +0.6 u) · `blink` (house `blinkAmt(t, times)`; give each person their own time list, 3-5 s apart,
never two people on the same frame) · `turn` fx -0.75..0.75 (0.75) · `tilt` head deg -35..35 (0) · `look` -1..1, `lookY` -1..1 ·
`open` eyes 0..1.25 (1; >1 shows white above the iris) · `brow` -1..1 (0) · `smile` -1..1 (0.15) · `talk` 0..1 (0) ·
`lean` torso deg about the hips -25..30 (0) · `weight` -1..1 (0.4: hips shift 3 u to the loaded leg, shoulders counter-tilt 2 deg,
other knee bends 4 u) · `sway` hair/cloth 0..1 (0.3: hem and hair ends swing +-1.5 u, 0.9 Hz, 0.12 s behind the body) ·
hand pose per arm. Any pose held over 1 s gets a second key (weight change or breath + a hand move).

## 1. LIA (166 u, K4 = 664 px)

**Colours.** skin `#c98a5c`, shade `#a96a44` · hair `#17111f`, sheen `#3a2f55` · duster `#f2b33d`, shade `#d18f2a`,
piping `#fff3d6` · print: petals `#fff3d6`, centres `#e2483a` · slippers `#e2483a`.
**Head.** Kit as above. Hair: cap path over the skull (house cap: from (hx-11.7,-2) over the top at y -18.5 to (hx+11.7,-2),
hairline dipping to y -6 at the centre, a side part 3 u left of centre), sheen stroke 1.6 u from (hx-6,-16) Q (hx-2,-12) (hx+4,-16).
Braid: starts BEHIND the near ear at (-9,3), lies along the neck and over the near shoulder to the front, ends at chest
(-9,-104 in body space): 7 overlapping rounded lozenges 6.5 u wide x 6 u, each rotated +-18 deg alternately, tapering to
4.5 u, a `#e2483a` tie, then a 5 u tuft of 3 strokes. Two loose strands at the far temple (1 u wide, 9 u long).
**Body, 3/4 standing (one closed dress path, then arms over it).** `M-12.5,-135 Q-6,-131 -3,-134` (near strap) `L6,-135
Q9,-133 10,-134` (far strap) `C14,-124 14,-116 16,-112` (bust) `C27,-110 27,-88 16,-78` (**belly: apex x +26 at y -98**)
`L20,-34` (front hem) `Q0,-30 -19,-34` (hem, 3 soft scallops of 1 u) `L-15,-80 Q-12,-100 -13,-120 Z`.
Shade: the strip between the back edge and a line 5 u inside it, plus a crescent under the belly from (10,-84) through
(22,-80) to (17,-78), 3 u thick. Piping 0.9 u along the neckline and armholes. Legs bare below the hem, slippers.
Front view (fx 0): silhouette +-13 at the bust, **+-16.5 at y -98**; belly = embossed dome, ellipse centre (0,-98) rx 15,
ry 14: shade crescent under it (3 u), a highlight arc on the upper light side (`#ffd77a`, 1.2 u, from 200 to 290 deg).
Side view: belly apex x +28 at y -98, back line straight, small of the back hollowed 2 u at y -96. Back view: straight
dress, the belly still shows as +2 u of width on both sides at y -98 and elbows held out 3 u.
**Print (deterministic).** Grid 7 x 7 u, odd rows offset 3.5 u, each flower jittered by (hash(i)-0.5)*2 u, clipped to the
dress: 5 petal dots r 0.75 on a ring r 1.1, centre dot r 0.6. Over the belly every flower moves away from (16,-98)
[front: (0,-98)] by 12 % * (1 - d/16)^2 of its distance d, so the rows bend over the dome.
**`belly` param** 0..1, default 1 (8 months). 0.25 in shot 24 (after the birth): apex x +17, front-view half-width 13.5.

**Lying rig (bed).** Origin = mattress top under the crown, x toward the feet, y down. Pillow 44 x 9 u (x -8..36), dented 3 u.
- On her back (frame 0, shots 2, 5, 15): head centre (13,-11), head group rotate(-72) (face up and a quarter to camera,
  fx 0.75), sunk 30 % into the pillow; braid lies forward over the near shoulder onto the blanket to (52,-19).
  Neck from base (33,-10). Blanket top outline, one path: hem curves ROUND the neck `M38,-6 Q35,-13 39,-18` then shoulders
  (46,-19), chest (56,-18), **belly dome `C66,-20 70,-36 84,-36 C98,-36 102,-20 108,-17`** (apex y -36, 2.2x the chest height,
  the highest point of the bed), thighs (118,-14), knees (130,-15), feet bump `Q158,-20 166,-12`, edge falls to (172,4).
  Dome finish: dark contour on its far side, lit rim 1 u on the light side, contact shadow where it meets the chest.
  Blanket ("kumot"): `#e8553d`, shade `#bf3d2c`, cream stripes `#f6dfae` 2.5 u wide every 12 u, running ACROSS the body and
  rising 9 u (36 px at K4) as they cross the dome; 3 fold wedges (6-10 u wide) at knee, hip and under the chest.
  Hand on belly: the near arm lies OUTSIDE the blanket: S (42,-17), E (62,-12), W (77,-31), hand 'palm' on the dome pointing
  toward the feet, centre (85,-36). Slide-on (shot 2): W travels from (66,-14) to (77,-31) in 0.9 s, ease out.
  Fingers tighten (shot 5): pose palm -> grip over 0.3 s, the blanket gains 3 short pull creases under the hand.
- On her side (shot 18): head group rotate(-90), fx 0.2 (face to camera), cheek on the pillow, near hand under the cheek.
  Top outline: shoulder (44,-30), waist dip (70,-23), hip (100,-31), knees bent: knee bump (124,-22), feet (152,-12).
  The belly lies FORWARD toward camera: embossed ellipse centre (80,-13) rx 17, ry 13 that sags 5 u over the mattress's
  front edge line (it breaks the blanket's lower outline), contour + lit rim + stripes bending 9 u. Top arm draped over it,
  hand 'palm' at (84,-21). Listening: eyes open 1.1, look up-left; the hand presses (0.3 s) when the tik stops; breath halts.
- Eyes opening (frame 0): open 0 -> 0.5 (0.40-0.60 s), a held half-open beat, -> 1.1 (0.95-1.10 s), lookY -1 (up), brow +0.6.

**Seated on the bench (day; seat top y -40).** Upper body moved down 38 u, lean -6 (back). Thighs hip (0,-46) -> knees
near (24,-44), far (20,-45); ankles (22,-5), (18,-5), feet flat. The dress bulges over thighs and knees and hangs from the
knees to y -22. Belly apex (26,-60) resting on the lap. Far hand flat on the bench behind her (W (-20,-42)), near hand
'palm' on the belly side (W (8,-58)). When Sela reaches (shot 7) her near hand slides to cover the belly front (to (20,-62),
0.4 s), shoulders lift 1.5 u, smile 0.3 held politely, eyes to Sela's hand.
**Grab and throw (shot 21), sitting up in bed, upper-body coords of the standing rig.** K1 grab (0.25 s): lean -14 toward the
sill, both wrists to the bowl rim: WN (-34,-112), WF (-28,-118), both 'hold'. K2 dip (0.12 s): elbows drop 8 u, chin down.
K3 throw (0.17 s): lean +6, EN (-18,-150), WN (-8,-176); EF (12,-152), WF (8,-178); bowl centre (0,-186) tipped 150 deg;
head tilt -24 (face up), open 1.2, brow -1, mouth open 0.6. K4 follow (0.5 s): hands 'open', arms drift 6 u, braid arrives
0.1 s late and swings past the shoulder. Arm length never changes between keys.
**Holding the newborn (shot 24).** belly 0.25. EN (-17,-108), WN (2,-100) 'palm' under the bundle; EF (14,-110), WF (6,-112)
'palm' behind its head end. Bundle centre (4,-110), rotated -28 deg (head end up at (16,-120)). Head tilt +14, lookY 1,
smile 0.7, eyes open 0.75. Sway: whole upper body rocks +-1.5 deg, 2.4 s.
**Not:** no round cartoon eyes, no belly as a ball stuck on the front (it grows out of the bust line and under-curve), never a
flat blanket, never the braid starting at the jaw, no forearm lying straight across the torso.

## 2. BEN (172 u = Lia's rig x 1.036, K4 = 688 px)

**Differences from the rig.** Shoulders SN -16, SF +11 (front +-16), waist +-10.5, hips +-10.5. Neck wTop 4, wBot 5.
**Colours.** skin `#b97a4c`, shade `#96593a` · hair `#17111f` · undershirt `#f1ece0`, shade `#cfc6b8` · shorts `#2f6f8f`,
shade `#23566f`, side stripe `#f2b33d` 1.2 u · slippers `#3a2f55`.
**Head.** Kit; jaw slightly squarer: `headPath(hx,-152,10.8,13,fx,0.96)`. Brows 1.1 u thick. Hair: short cap, hairline at
y -8, top at y -19, 5 short spikes of 2 u at the front breaking the outline, sides cut clean above the ear (ear visible).
Faint stubble: none (keep the face clean). Eyes iris `#3a2416`.
**Body.** Undershirt path: `M-16,-134 Q-9,-128 -5,-135 L7,-136 Q10,-130 11,-134 L13,-112 L12,-84 L-13,-84 L-14,-112 Z`
(deep armholes, scoop neck to y -128), shade on the right third, 2 crease strokes at the waist. Shorts from y -86 to y -52
(above the knee), each leg 10 u wide, loose 1.5 u off the thigh. Bare lean arms (ARM recipe, upper-arm width 8.6 u).
**Poses.**
- Seated on the low stool (seat top y -24; shots 10, 12-14, 17). Upper body down 56 u, lean +10. Thighs hip (0,-28) ->
  knees near (22,-40), far (15,-41) (knees ABOVE the hips: a low stool); ankles (20,-5), (13,-5), feet flat, 3/4 turned
  35 deg so the lap shows. Bolo across the thighs just behind the knees, handle end (-8,-42), tip (40,-45).
  Near arm S (-15,-77), E (-17,-52), W (-6,-45) 'hold' on the handle (bar d = 2.6 u); far arm S (11,-78), E (20,-56),
  W (24,-47) 'palm' flat on the blade's spine. Head up, look to the roof on shots 13-14 (tilt -14, lookY -1).
  Grip tightens (shot 14): the near wrist rolls 6 deg, shoulders rise 2 u, breath stops for 2 s.
- Smiling at Lia (shot 12): turn to fx -0.4 over 0.4 s, smile 0.6, open 0.8, shoulders drop 2 u on an exhale.
- Nodding off (shot 17, 3 s): tilt 0 -> +22 (1.1 s), snaps back to +8 (0.15 s), sinks to +32 (1.2 s); open 0.6 -> 0 with
  slow blinks; lean 10 -> 18; near hand 'hold' -> 'open'; the bolo rotates +14 deg about the far knee and slides (+10,+6)
  over 1.2 s, the tip dipping; it stops resting on the thigh (it does not fall). Mouth opens 0.2 on the last sink.
- Jolt awake (shot 22): in 0.08 s tilt -> -10, shoulders +5 u up, open 1.25, brow +1, both hands 'open' flung 12 u outward;
  settles over 0.3 s to tilt 0 and a grab for the handle.
- Swing (shot 16), 4 keys. K0 seated, grip. K1 (0.10 s) rising, the bolo drawn down and back: W (-22,-70), blade pointing
  back-down (200 deg). K2 (0.12 s) standing on his toes (heels up 3 u), lean -4: EN (-10,-160), WN (-4,-186), blade
  vertical, tip (-2,-246); far arm out for balance EF (22,-120), WF (34,-104) 'open'; tilt -20, mouth open 0.5, brow -1.
  K3 (0.4 s) follow-through, the blade 20 deg past vertical, heels land. On the 2 frames between K1 and K2 a smear crescent
  behind the blade: `#fff6d0`, opacity 0.5, 70 deg of arc, radius = blade tip. The undershirt hem lifts 2 u.
**Not:** no bodybuilder (lean, not broad), no knife held like a club (the blade always has its pale edge toward the target),
no sitting without thighs and lap.

## 3. LOLA (142 u, K4 = 568 px)

**Differences from the rig.** Head the same size (rx 10.5, ry 12.5); everything below the collar scaled 0.83 in y and 0.92
in x: collar y -114, Hc y -129, shoulders -111 (SN -12, SF +8), waist -84, hips -70, knees -36. Arm upper 23 u, forearm
21 u, same hand. Standing stoop: lean +8, head pushed 3 u forward. Neck wTop 3, wBot 3.8 with 2 thin crease strokes.
**Colours.** skin `#b98562`, shade `#96664a` · hair `#c9c4d6`, streaks `#eeeaf4`, shade `#8f8aa0` · blouse `#7a3f8c`,
shade `#5a2c6c`, dots `#f6dfae` · skirt `#3b2a5a`, shade `#2a1d44`, hem band `#e0a43a` · rosary beads `#7a4a2a`, cross `#5a3418`.
**Head.** Kit with: eyes h 1.9 (narrower), upper lid line 1.1 u; brows thin, grey `#8f8aa0`; cheeks slightly hollow: one
0.7 u shade stroke from (ex+6,2) to (ex+4.5,7); 2 crow's-feet strokes 1.5 u at the outer eye corner; mouth w 2.8.
Hair: parted in the middle, pulled back over the ear (ear visible), bun at the back of the crown: circle r 5.5 at
(-fx*9,-13 in head space), 5 lighter streak strokes following the pull, one bamboo hairpin 9 u through the bun.
**Body.** Blouse: loose, hip-length (to y -66), small round collar, a button line at x = fx*4 with 5 buttons r 0.6
(`#f6dfae`), sleeves to just below the elbow (upper arm and elbow in blouse colour; forearm skin; keep the helper's cuff
band here: it is the sleeve end). Dots r 0.6 on an 6 x 6 u offset grid, clipped. Skirt: straight, to y -6 (ankle), half-width
12 at the hip, 14 at the hem, hem band 3 u, 3 fold strokes; bare feet in flat slippers. Rosary: around the neck, a loop of
22 beads (r 0.8, every 2.2 u) hanging to y -86 with a 4 x 3 u cross; it swings with `sway` (0.15 s behind).
**Poses.**
- Lean in to stare (shot 8): lean +22, head forward 8 u, tilt -8 (looking up into the taller woman's eye), open 0.6,
  brow -0.5, mouth a pressed line (smile -0.2). Near hand closes round the cross: W (2,-88) 'grip'. Far hand behind her back.
  She holds 1.2 s, then the head draws back 3 u (the second key).
- Firm warning (shots 9): near arm E (-17,-78), W (-13,-102) 'point' straight UP beside her face (tip at y -120), wagging
  +-6 deg twice (on "Salt" and on "quiet"); far arm presses the salt bowl forward: E (16,-80), W (24,-74) 'hold'.
  Brow -0.6, talk on, weight forward (lean +12).
- Pouring salt (shot 10): bowl held from below in the far hand ('palm', W (20,-88)), tipped 50 deg; the near hand steadies
  the rim (W (10,-92) 'grip'). Salt: a tapering white ribbon 1.6 -> 0.4 u wide, 10 u long, `#fffaf0`, with 5 hash-placed
  grains r 0.4 beside it per frame. She side-steps 30 u along the sill in 2 s (weight -1 -> 1 -> -1), head tilt +10 watching.
- Hanging the garlic (shot 10): on tiptoe (heels up 4 u), both arms up: wrists (6,-152) and (12,-150) 'grip' on the braid's
  top loop, nail at y -158; head tilt -18; the skirt hem lifts 2 u. Settles back on her heels (0.3 s) and pats it once.
- By the cradle (shot 24): both hands folded over the cross at (4,-84), tilt +10, smile 0.5, open 0.7, weight on the far leg.
**Not:** no hunchback caricature, no hair as a helmet (streaks and the ear show), no pointing AT the camera with a fanned hand.

## 4. ALING SELA, day (162 u = Lia's rig x 0.976, K4 = 648 px)

**Colours.** skin `#c48a60`, shade `#a36a48` · hair `#241620`, sheen `#4a3048` · blouse `#e23a7a`, shade `#b8245e`,
hibiscus print `#ffd23a` with `#fff3d6` centres · skirt `#1f8a7a`, shade `#166a5e` · lips `#c0392f` (lipstick) ·
teeth `#fff8ea` · hair clip: a red hibiscus `#e2483a` with a `#ffd23a` centre · slippers `#ffd23a`.
**Head (must survive into the creature).** `headPath(hx,-152,10.8,13,fx,1.02)` (a soft heart-shaped face, slightly wider
cheeks). Brows thin and high arched: `M ex-7,-7 Q ex-4.5,-9 ex-2,-7.2`. Eyes: kit size, iris `#5a3418`, upper lid line 1.2 u
with one 1.2 u lash flick at each outer corner. **Beauty mark:** dot r 0.7 `#3a1a10` at (ex-6.6, 3.4) (under the screen-left
eye). **The smile:** half-width w = 4.8 (the kit's is 3.2), corners turned up 2 u, a single teeth band 1.6 u high between
the lips, no gaps, no gums; `smile` 1 = this; cheeks lift 0.8 u and the eyes narrow to open 0.7 ("kind eyes").
Hair: centre part, smooth cap, a neat bun r 5 low at the back of the head ((-fx*9, 2) in head space), the hibiscus clip
(5 petals r 1.4 on a ring r 1.6) above the near ear at (-7,-9). Small gold stud at the ear lobe r 0.6 `#ffd23a`.
**Body.** Blouse: fitted, short puff sleeves ending 9 u below the shoulder (upper arm in blouse colour to there, then skin),
scalloped neckline, to y -80. Hibiscus print: 5-petal flowers r 2.2 on a 9 x 9 u offset grid, jitter (hash-0.5)*2.5, clipped.
Skirt: A-line to y -30 (mid-calf), half-width 12.5 -> 18, 3 fold strokes. Bust +-12.5, waist +-11 (a little fuller than Lia).
**Poses.**
- Climbing the ladder with the soup (shot 6): both hands 'palm' on the pot's sides, EN (-14,-108), WN (8,-108); EF (16,-100),
  WF (24,-110); pot centre (16,-112) (pot about 22 u wide: Opus's prop). Legs: near foot on the next rung (knee (10,-52),
  ankle (6,-20)), far leg straight; one rung per 0.7 s, 2 rungs. She never touches the rails and the pot stays level to
  +-1 deg (too steady). Smile 1, head tilt +6, eyes on Lia.
- Bending to the belly (shot 7): lean +26, tilt +10, her RIGHT arm reaches: E (4,-112), W (26,-104) 'open', fingers together,
  stopping 6 u short of the belly (it never touches); the pot against the other hip. Smile 1, lookY 0.6: the eyes are on the
  belly, not on Lia's face. Talk on L05. The hand creeps 2 u closer during the line (second key).
- Walking away, glancing back (shot 9 insert): back 3/4 view (body turned away, bun and blouse back visible), walk cycle
  1.0 s per 2 steps, hips swaying 2 u. Head turns back over the near shoulder to profile (fx 0.75 against the body, the
  neck following through `attachedNeck`). The drop: at t0 the EYES change first (open 0.7 -> 1.0, brows flat, look straight
  at the house, no blink); 4 frames later the mouth goes from smile 1 (w 4.8, teeth) to a closed straight line (smile -0.1,
  w 3.2) over 6 frames. Cold face = the same features, nothing added. Then the head turns away.
- At the gate, waving (shot 23): front 3/4, weight on one leg, RIGHT arm raised: E (-22,-128), W (-20,-154) 'open', waving
  +-14 deg about the elbow at 1.1 Hz (a small, careful wave); on the third swing she winces: the near eye squints (open 0.4)
  for 2 frames, the smile never moves. **Bandage:** on that right hand: `#f4efe6`, shade `#cfc8ba`, covering the palm and
  the wrist, the four finger lobes and the thumb tip free; 3 overlapping diagonal band edges (0.6 u strokes in the shade
  colour), a knot with two 3 u tails at the wrist, and one soft spot `#c9785f` r 1.6, opacity 0.6, at the palm centre.
  For the push-in the hand is at least 150 px wide.
- **Which hand:** the bandaged hand is her anatomical RIGHT: the hand that reached for the belly (shot 7). At night the
  creature keeps that hand out of sight in shots 18-22 (only the left grips the roof gap).

**HERO: the eye ECU (shot 8).** Draw in a box 900 x 520 px, origin its top-left (place it so the eye is 900 px wide in frame).
- Skin field `#c48a60`; upper-lid crease: stroke 6 px `#a36a48` from (70,150) Q (430,10) (840,170). Brow: only its lower edge
  enters at the top, a 26 px dark band `#241620` from (120,34) to (760,18), tapering.
- Almond opening: `M40,290 Q380,40 860,236 Q520,470 40,290 Z`, sclera `#f3ede6`, a shade band `#d9cfc6` 40 px deep under the
  upper lid. Upper lid line 14 px ink with 3 lash flicks (40, 34, 26 px) at the outer (right) corner; lower lid 5 px `#7a4a3a`.
  Inner corner: a small pink wedge `#e59a8a` 34 px. The beauty mark sits below at (210,468), r 20.
- Iris: centre (450,255), r 170, fill `#5a3418`, outer ring 12 px `#2e1a0e`, 18 radial spokes `#7a4a22` 4 px from r 78 to
  r 150 (angles i*20 + hash(i)*8 deg), clipped by the almond (the lids cover its top 30 px and bottom 10 px).
- Pupil r 70, `#0b0710`. Highlight: a rounded rectangle 54 x 36 px (a window of sky) at (512,170), `#ffffff` opacity 0.92,
  plus a dot r 10 at (392,318), opacity 0.6.
- The right-way-up world: across the top of the iris a pale band `#9fd0e8` opacity 0.35 from y 100 to y 170 (sky), and at the
  bottom a dark band `#3a2416` opacity 0.5 from y 350 down (the porch floor). Sky on top, floor below: normal.
- **Lola's reflection, UPSIDE DOWN:** a tiny Lola, 190 px tall x 80 px wide, centred (450,258), FEET UP (feet at y 163, head
  at y 353), so her skirt hem crosses into the sky band and her head hangs toward the floor band. Shapes: skirt trapezoid
  `#3b2a5a` 60 -> 46 px wide x 86 px; blouse `#7a3f8c` 50 x 52 px with two 10 px arm strokes; head ellipse 26 x 30 px
  `#b98562`; hair cap + bun `#c9c4d6` (bun r 9, at the lowest point); a 4 px `#7a4a2a` rosary dot line. Flat fills, no ink,
  opacity 0.9, x-scale 0.88 (bulge), clipped to the iris. She is in the film's leaning pose and LEANS CLOSER with the real
  Lola: the reflection grows 190 -> 215 px over the shot.
- Acting: the pupil tightens r 70 -> 52 between 0.35 and 0.55 s after the reflection appears (caught); one lower-lid twitch
  (3 px up, 2 frames) at 0.9 s; no blink for the whole shot; the iris drifts 6 px toward Lola then holds.
**Not:** no evil eyebrows, no fangs, no green skin by day; she is the nicest-looking person in the film. The smile is too
wide by its width only. No lettering on anything.

## 5. THE TIKTIK (night)

**Colours.** skin `#8a9a78` (Sela's skin pulled to green-grey), shade `#5f7460` · hair `#1a1022`, sheen `#3a5a5e` ·
lips `#5a1f30`, teeth `#e9e4c8` · eyes: sclera `#e9e2b8`, iris `#f2c230`, pupil `#0b0710` (ratio 0.3), glint `#fff6a8` ·
wing membrane `#5a2348`, shade `#3c1535`, bones and spars `#8a3a5e`, moon rim `#9fd0e8` (1 u line on the moon side of
every outer edge) · claws `#2a1730` · blouse remnant `#8e2a5c` · tongue `#8e1228`, underside `#5c0a1e`, wet light `#ffd9d9`.
**Face = Sela's, unchanged shapes:** the same `headPath`, the same high arched brows, the same eye shapes, **the beauty
mark**, the same smile at w = 5.4 with the same single teeth band, now with two small pointed canines (triangles 1.2 u wide,
1.6 u long) at the band's ends. The hibiscus clip is still in her hair above the same ear (`#a8324a`, darker), the ear
stud still glints. Hair is LOOSE (the bun is undone), 34 u long, and always hangs by gravity in SCREEN space.
Eye glint: a soft disc r 4.5 u `#f2c230` opacity 0.22 behind each iris.

**(a) Crouched on the ridge (frame 0, shots 1, 11).** Origin O = the ridge line under the body's centre; 3/4 right.
Bounds x -38..46, y +5..-110: 84 x 115 u. **Frame 0 scale 4.7 px/u = 540 px tall (28 % of the frame), 395 px wide.**
- Feet F1 (-12,0), F2 (16,0): wedge 12 x 5 u, heel behind the ridge; 3 claws each (tapered, curved, 6 u long, 2.2 u at the
  root) hooking over the front of the ridge to y +5, one back claw 4 u. Shins up to knees KN1 (-24,-44), KN2 (26,-46)
  (5.5 -> 4 u wide), thighs back down to hips (-4,-24), (6,-24). A gargoyle squat: knees higher than hips.
- Torso from hips (0,-24) to collar C (8,-74), lean +9. At C a 10 u wide V of the blouse remnant.
- Head centre (16,-90), **tilt +24** (nodding down toward the thatch, one ear to the roof), fx 0.75, lookY 1, open 0.7,
  smile 1 closed (no teeth yet). Neck from C, wTop 3, wBot 3.8, length about 9 u.
- Hair: from the scalp straight DOWN the screen on both sides of the face to y -58, the front lock hanging clear of the
  cheek because the head tilts; 6 strand lines; the ends cut as 5 tapered points.
- **Wings folded as a cloak** (one closed path; the near wing overlaps the far one). Wrist-hook peaks P1 (-20,-106),
  P2 (34,-100), each ending in a hooked claw 5 u: they stand above the shoulders like a high collar (this is the
  silhouette: two horn points either side of a small tilted head). Path: `M-20,-106 C-30,-80 -36,-40 -36,-6 Q-28,-12 -22,-3
  Q-12,-10 -4,-2 Q8,-9 18,-3 Q26,-10 30,-3 Q38,-10 42,-5 C46,-40 42,-78 34,-100 Q28,-86 22,-80 L8,-70 Q-6,-84 -14,-88 Z`.
  Bone ridges 2.2 u from C to (-14,-84) to P1 and from C to (26,-82) to P2. Three spars (1 u, shade colour) from each peak
  to that wing's hem points. The knees push the cloak out: bumps at (-26,-44) and (28,-46), each with a 2 u shade arc under
  it. A dark slit 4 u wide from the collar to (10,-20) where the arms come out.
- Arms (long: upper 34 u, forearm 34 u, 5 u wide, hands at scale 0.22): the LEFT hand flat ('palm') on the thatch at
  (36,-1), fingers forward, listening through it; the right hand grips the ridge at (2,-2) between the feet. Each finger
  lobe and the thumb end in a HOOKED claw (see 5f), the tips sunk into the thatch.
- Light: frame 0 is confirmed (cutaway, the creature on the ridge AGAINST THE MOON, Lia below): the moon disc sits behind
  the head and both wing peaks, so the outline, the tears in the hem and the matted locks read as black shapes on the
  bright disc, and the rim line `#9fd0e8` runs on every edge that leaves the disc (dark on dark, it is not there).

**(b) HELD MOMENT: the face upside down (shot 20).** G = centre of the roof gap, screen coords, y down. Face at least
60 % of the frame width in the close-up: 31 px/u (head 650 px wide); eyes below y 780.
- Head centre G + (0,30), head group rotate(180 + swing), fx 0 (front), chin UP. Neck: `attachedNeck` base G + (0,2) (drawn
  before the front leaves, which overlap it by 4 u), 14 u visible, wTop 3, wBot 3.6, two tendon strokes in the shade colour.
- Left hand over the gap's edge at G + (-20,3): 3 lobes and the thumb curling over the leaf from above, claw caps down.
- Hair, in screen space relative to the head centre (not rotated with it), hanging from the hairline, which is now the
  lowest edge of the face: `M-11.8,4 C-13,16 -11,32 -9,54 L-5,59 L-1,52 L3,60 L7,53 L10,58 C12,32 13,16 11.8,4 Q0,13 -11.8,4 Z`,
  7 strand lines, the clip at (-8,9). It swings as a pendulum (+-2.5 deg, period 2.2 s) 0.2 s behind the head.
- Face: open 1.15 (white all round the iris), no blink for the first 1.2 s, then ONE slow blink (0.3 s); pupils on Lia;
  brows relaxed (kind); smile 1 at w 5.4 with the teeth band and canines. Tongue tip: lolls from the screen-right corner of
  the mouth and hangs DOWN the screen over the cheek, 7 u long, 2.4 -> 1.2 u wide, a wet highlight stroke, a drop forming at
  the tip (r 0 -> 1.2 u in 1.5 s). On "Shh" the tip flicks in and out (0.15 s); on "Don't wake him" the mouth moves on the
  syllables while the smile's width stays; the eyes slide to Ben and back (0.3 s each way).
- Light: the lamp from below: a warm rim `#ffb45a` 1.2 u along the lowest edges (forehead, hair ends, lower lids); shade
  on the upper side (chin, neck). Skin stays `#8a9a78`: no new palette.
- Salt hit (shots 21-22): eyes shut hard (crease strokes), mouth open 0.9 (teeth band splits), brows +1, head jerks up
  26 u in 3 frames, the hair following 2 frames late, the neck staying attached all the way into the gap.

**(c) The tongue (shots 15-16).** `tongue({ root, len, curl, wiggle, sway, hl, drip }, t)`; root = mouth point (at the gap).
- Centreline by integration, 48 samples, total length `Lc = len * 150 u` (len 0..1). Heading at arc length s:
  `theta(s) = 90deg (straight down) + sway*12deg*sin(2*PI*s/60 - 1.3*t) + curl*300deg*v^3 + wiggle*18deg*sin(9*t)*v`,
  with `v = clamp((s - (Lc - 26)) / 26)`: only the last 26 u curls, like a fern tip or a chameleon's tongue.
- Width `w(s) = lerp(3.4, 1.1, (s/Lc)^0.8)` u, a round tip. Draw: ink outline 0.8 u, fill `#8e1228`, an underside stripe
  `#5c0a1e` 0.4 w wide offset +0.28 w (right), and the wet light: a dashed line `#ffd9d9` opacity 0.75, 0.22 w wide, offset
  -0.25 w (left), dash 7 u / gap 5 u, the dash offset = `hl` (run it at 14 u/s so the shine slides down).
- Defaults: len 0, curl 0.85, wiggle 0.3, sway 0.5. Shot 15: len 0 -> 0.92 over 3.6 s (ease in-out; it PAUSES for 0.4 s at
  len 0.45), curl 0.85 -> 0.35 as it reaches (the tip uncurls toward the belly), wiggle 0.3 -> 0.7 over the last second
  (tasting). `drip`: a bead at the tip r 0 -> 1.3 u every 1.6 s, then it falls (the drop of shot 5: r 1.3 u, a `#ffd9d9` dot).
- Cut (shot 16): len 0.92 -> 0 in 0.2 s with curl 1 and one whip overshoot sideways (sway 2 for 3 frames).
- In shot 15 the tongue is at least 40 % of the frame height on screen and never thinner than 6 px at its tip.

**(d) Flying silhouette and the tumble (shots 11, 16, 22).** Origin = body centre; span 192 u.
- Body: head circle r 8 at (0,-14) with a 14 u hair streak trailing; torso teardrop to (0,26), 13 u wide; two thin legs
  trailing to (-6,48), (6,50) with claw feet. Fill `#140c1c`.
- Right wing (mirror for the left): shoulder (6,-4), elbow (38,-22), wrist (70,-12) with a hook claw to (70,-20), finger
  tips T1 (96,-4), T2 (86,22), T3 (62,34), root (6,22). Outline: shoulder, elbow, wrist, T1, `Q84,6` T2, `Q70,18` T3,
  `Q36,18` root. Arm bones and 3 spars (wrist to each tip) `#140c1c`, 2 u. **Membrane `#6a1838` at opacity 0.92: across the
  moon the light glows dark red through the skin between black spars.**
- `flap` -1..1: rotate elbow, wrist and tips about the shoulder by flap*28 deg and scale the wing's x by (1 - 0.25*|flap|);
  downstroke 0.22 s, upstroke 0.28 s; the body rises 4 u on each downstroke; legs and hair lag 0.1 s.
- Across the moon (shot 16): at least 40 % of the frame width, 2.5 flaps, banking 12 deg, one hand held to the chest.
- Tumble (shot 22): rotates 540 deg in 1.1 s, left wing flap -0.6, right +0.3 (crumpled), salt grains (hash-placed white
  dots r 0.5, 14 of them) trailing off the face, a slide down the thatch for 8 frames before it leaves the eave.

**(e) Signature motion: the tik.** Driven by the tik times from the sound (`tikVol` 1 = loud and far .. 0 = silent, above you).
- Each tik: the head bobs DOWN by `1 + 2*tikVol` deg in 2 frames and returns over 0.2 s; the throat under the jaw bumps
  out 0.8 u for 2 frames; the tongue tip flicks 1.5 u out of the lips for 3 frames; the wing hem's scallop points shiver
  +-1.2 u at 14 Hz, decaying over 0.25 s.
- As tikVol falls the body gets MORE careful, not calmer: the bob shrinks, the eyes widen (open 0.7 -> 1.1), the smile
  grows from closed to the teeth band, and it sinks: head and collar move down toward the thatch.
- Between tiks: breath 5 s (the cloak swells 1 u), the hair sways, the listening hand's lobes lift and settle one by one
  every 2.4 s. At tikVol 0: completely still for 0.5 s except the hair. That stillness is the scare.
**(f) Detail budget: REAL DANGER (producer, 2 Dec: "rich in detail and look scary like real danger").** The Tiktik gets
the most detail of the film. Everything below is still ink line + flat fill + ONE shade; detail = more drawn shapes, never
gradients, blur or noise. All placements by hash(i) with the seeds given, so they never crawl between frames.
- **Posture = a predator about to drop,** not a perched pet: weight forward over the hands, shoulder blades and wing peaks
  ABOVE the head line, the head low between them, the spine one tense arc. Nothing about it is relaxed or symmetrical.
- **Ridged spine:** in the side and back views, and in 3/4 above the collar where the cloak parts, 9 vertebra bumps along
  the back from the nape to the hips: each a rounded triangle 3 u wide x 2.2 u high breaking the outline, largest between
  the shoulder blades, each with a 0.6 u shade tick under it. Two shoulder-blade edges (strokes 0.9 u, 12 u long) at the wing roots.
- **Wing membrane, leathery:** per wing 3 main veins (0.7 u, `#8a3a5e`) running beside the spars, each with 4-5 side
  branches 4-9 u long at 35-50 deg (seed 40 + wing*10 + i); 4 crease strokes (0.6 u, shade colour) fanning from the wrist
  hook; **3 small tears per wing** on the hem: V notches 2.5-5 u deep, 1.5-3 u wide, at hem positions 0.22, 0.55, 0.81 of
  the hem length (left wing) and 0.3, 0.62, 0.9 (right), plus one hole (ellipse 2.4 x 1.4 u, showing what is behind) 9 u
  above the left hem. Hem edge 0.5 u lighter line `#7a3560` (worn). The same veins, tears and hole in the spread wing (d):
  across the moon the tears show as bright notches and the veins as black branches in the red glow.
- **Sinewy long arms and legs:** upper arm 5 u wide, forearm 5.5 u at the muscle then 3.6 u at the wrist; a knob at the
  elbow and at the wrist (the outline steps out 1 u); two tendon strokes (0.6 u, shade) along each forearm and each shin,
  three on the back of each hand running to the claw roots. Collarbones: two strokes 7 u at the collar V. Ribs: 4 short
  arcs (5 u, shade) on the flank where the cloak opens.
- **Hooked claws** (replace the blunt caps on the creature only): on each finger lobe and thumb a curved tapered claw
  5 u long, 2 u at the root, hooked through 70 deg, `#2a1730` with a 0.5 u `#9fd0e8` rim on the moon side; toes: 3 front
  claws 7 u and a rear dew claw 5 u. **Grip:** claw tips disappear INTO the thatch, 3 leaf strands are bent or snapped up
  around each foot and hand, a 2 u dark contact shadow under every claw. Hand = still ONE palm silhouette with 4 short
  lobes + thumb (the claws are the taper), never thin separate bone fingers.
- **Matted hair:** 9 clumped locks (2.5-4 u wide at the root, tapered to a point, lengths 26-36 u, seed 70 + i) instead of
  a smooth mass, 3 of them stuck together in pairs by a cross strand, 4 stray single hairs (0.5 u) leaving the outline,
  one wet lock stuck across the cheek; 2 bits of palm leaf (`#6a8a3a`, 3 u) caught in it. The hibiscus clip hangs crooked (30 deg).
- **Skin, sickly sheen:** mottling = 14 flat blotches (ellipses 2-5 u, `#75876a`, seed 90 + i) on arms, shins, neck and
  temple; a wet sheen = hard-edged highlight shapes `#c9d6a8` (opacity 0.8): a 1 u streak down each forearm and shin on
  the moon side, a 3 x 1.2 u patch on each cheekbone, the brow ridge, the collarbones and each knuckle row. 5 thin veins
  (0.5 u, `#4f5f6a`) at the temple, the neck and the back of the hands. Hollows: one shade wedge under each cheekbone and
  one above each collarbone (her day face has neither: same shapes, less flesh).
- **Eyes:** the yellow iris has a darker ring `#b8860b` 0.5 u and 8 short spokes; the pupil is a small hard dot that
  tracks its target without drifting; the upper lid cuts the iris flat on top (a fixed stare), a 0.6 u red-brown rim
  `#7a2a2a` along the lower lid. The glow disc stays. Blink almost never (see b).
- **Mouth and wet:** lips dark and thin; the teeth band `#e9e4c8` with thin division strokes (0.4 u, 9 teeth) at night
  only, the two canines 2.4 u long; gum line `#5a1f30` 0.6 u above the band when the smile is at 1. A saliva thread
  (0.4 u, `#ffd9d9`, opacity 0.7) from the upper canine to the lower lip that stretches and snaps on the first word.
  Tongue: add 5 fine ring creases (0.4 u, underside colour) over the last 26 u, a second thinner wet line on the far
  side, 3 hash-timed gloss dots r 0.5 sliding with `hl`, and a slime thread (0.4 u) from the tip to the falling drop.
- **Detail by size:** creature under 300 px tall: silhouette, peaks, tears, claws, eye glints, rim only. 300-700 px (frame 0):
  add spine, main veins, tendons, locks, sheen streaks. Over 700 px and the held moment: everything.
- **Held moment (b) additions:** the mottling and both cheekbone hollows on the face, the temple veins, the saliva
  thread, 9 matted locks hanging with the leaf bits, the wet lock stuck up the cheek against gravity (it is stuck with
  spit: the one thing in frame that does not hang), claws of the left hand through the leaf with 3 snapped strands, a
  bead of drool running the wrong way up to the forehead before it drops.
**Not:** no thin separate spider fingers (palm + 4 lobes + hooked claws), no stretched torso, no bat face or snout, no fangs
beyond the two canines, no detached head on any tilt, no glitchy shake, no wings as flat triangles (scallops, spars, veins
and tears always), never black on black, no blood or open wounds (the danger is in posture, stare, claws and wet), no
gradients, blur or noise for "texture", and not cute: no round eyes, no head-tilt of a curious pet, no smile without the teeth
band once tikVol is under 0.4.

## 6. NEWBORN (bundle 46 u long, K4 = 184 px; in shot 24 at least 220 px on its long side)

Origin = bundle centre, head end to the right. Colours: cloth `#f8eed8`, shade `#e3d2b0`, the same flower print as Lia's
duster (petals `#f2b33d`, centres `#e2483a`, grid 8 u): the swaddle is cut from her dress cloth. Skin `#d79a70`, cheek `#e0705a`.
- Swaddle: `M-22,0 C-22,-11 -6,-12 8,-10 C18,-9 24,-5 24,0 C24,6 16,10 6,10 C-8,11 -22,9 -22,0 Z`; fold line (0.8 u, shade)
  from (-4,-11) to (10,9) and a second from (2,-11) to (-14,8); the foot end slightly narrower with a tucked corner.
- Face: circle centre (15,-1) r 6.2, the cloth's hood edge an arc 1.2 u outside it on the top and back. Eyes closed: two
  arcs 2 u wide at (13,-2) and (17.5,-2); nose a 0.8 u dot-stroke; mouth a 1.4 u arc; cheek ellipses r 1.6 at opacity 0.35;
  a tuft of 3 hair strokes (2 u) at the crown. One tiny fist (a lobe r 2, skin) out of the fold at (6,-3).
- Acting: breath 2.2 s (bundle scaleY +2 %); the fist opens and closes once (0.6 s); one yawn (mouth an O r 1.2 for 0.6 s,
  eyes squeezed); the head turns 6 deg toward Lia.
**Not:** no big-eyed doll face, no stiff sausage: the folds and the fist make it a baby.

## 7. Sheets the builder renders (all on `#1b1530`, no lettering inside the cells; labels as file-side captions only)

**Sheet P1, turnaround, 3000 x 2200 px.** 4 rows (Lia, Ben, Lola, Sela) x 4 columns (front, true 3/4, side, back), each
cell 640 x 520 px, figures at K = 2.8 standing on one ground line per row, plus a 5th column 440 px wide: that person's
head at K = 9 with the neutral face. Lia's row must show the belly in all four views. Newborn at K = 5 in the corner.
**Sheet P2, poses, 3000 x 2600 px, cells 600 x 620 px, K = 3.2,** on simple grey stand-in props (bed, stool, bench, sill):
Lia x 6 (back in bed eyes opening; hand on belly; on her side listening; on the bench; throw K3; with the newborn) ·
Ben x 5 (stool with bolo; nodding, bolo sliding; swing K2; jolt; smile) · Lola x 5 (lean and stare; salt; garlic; warning;
cradle) · Sela x 4 (ladder; reach; glance back with the cold face; gate wave with the bandage).
**Sheet P3, acting faces, 2400 x 1200 px:** 6 heads each at K = 9 for Lia (calm, waking fear, listening, fierce, relief,
tender) and Sela (smile, too-wide smile, the drop frame 1 = eyes only, cold, night smile, salt hit); heads must differ at
360 px wide. Then burst strips, 6 frames each: Sela's head turn back, Ben's nod and jolt, the upside-down jerk (necks attached).
**Sheet P4, creature, 3000 x 2400 px:** (a) crouch at 4.7 px/u in front 3/4, side and back, plus its black silhouette, and one crouch at 9 px/u
(the full 5f detail: spine, veins, tears, tendons, claws in the thatch, locks, sheen);
(c) the tongue at len 0.25 / 0.5 / 0.75 / 0.92 with curl 0.85 / 0.7 / 0.5 / 0.35; (d) wings spread at flap -1 / 0 / 1 on a
moon disc, and 3 tumble frames; (e) 8 frames of one tik at tikVol 1 and 8 at tikVol 0.2; Sela's day head and the night head
side by side at K = 9 (same person test).
**Hero stills, full 1080 x 1920:** frame 0; the held moment (b); the eye ECU; the bandaged hand close-up. With each: the
measured sizes (creature height, face width, reflection height, hand width) and the 360 x 640 phone version.
**Self-check on the sheets:** fill every figure black: Lia = belly + braid, Ben = bolo + broad shoulders, Lola = small +
bun + stoop, Sela = bun + puff sleeves, Tiktik = two wing peaks + tilted head. If two read the same, stop and report.

## 8. Frame-0 strip (0-2.5 s at 12 fps = 31 frames, one row, each 216 x 384 px)

Frame 0 at t 0.00 already shows the creature at 540 px on the ridge, wings folded, head tilted down, the moon disc behind its head and wing peaks, and Lia under it in
bed, the belly dome lit, eyes closed. Required motion, none of it optional:
| t (s) | creature | Lia |
|---|---|---|
| 0.00 | still for 2 frames, the hair already swaying | asleep, breath |
| 0.12 | tik 1 (tikVol 0.9): head bob 2.8 deg, throat, tongue flick, hem shiver | |
| 0.40-0.60 | | eyes to half open |
| 0.54 | tik 2 (tikVol 0.6); it starts to sink: head and collar travel down | |
| 0.95-1.10 | | eyes fully open (1.1), look up |
| 1.00 | tik 3 (tikVol 0.35): smaller bob, eyes wider, the smile opens to the teeth | the blanket hand begins to move |
| 1.50 | tik 4 (tikVol 0.15), barely a bob | |
| 1.80 | **the head is 150 px or more lower than at t 0** (lean +9 -> +24, head centre from (16,-90) to (24,-58)) | hand on the belly |
| 2.00-2.50 | tikVol 0: dead still but for hair and one listening finger lifting | breath held, eyes up |
No frozen stretch longer than 3 frames anywhere in the strip; no colour jump; the neck attached on every frame.

## Three details added out of love
1. The beauty mark and the red hibiscus hair clip: both on the smiling neighbour at noon and on the face hanging through
   the roof at midnight, so a second viewing gives her away from her first frame.
2. In the eye close-up the sky and the porch floor reflect the right way up; only Lola hangs feet-up, her bun pointing at
   the floor, and the pupil tightens when Lola leans closer.
3. The newborn is swaddled in cloth cut from Lia's yellow flowered duster; and on the creature, one wet lock of hair stays
   stuck up its cheek while everything else hangs, and the moon shows through the tears in its wings.
