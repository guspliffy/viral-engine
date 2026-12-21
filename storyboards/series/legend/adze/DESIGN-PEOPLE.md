# The Adze: people design spec v1 (Fable 5.2, 3 Dec 2026)

For Sol's reference sheet first, then the builder. An Ewe family in a clay house near the coast (Volta Region /
southern Togo), an ordinary night. Everyday clothes, nothing ceremonial: no kente, no face paint, no beads-as-costume,
no bare-chested "tribal" look, no thatch-hut cartoon. Nobody here is the threat. Sets, props, light = Opus; a lamp
named here is a NEED of the figure. Shot numbers = STORY-v1.md.

## 0. Shared rig and light
Drawn the legend.mjs way (`limb`, `headPath`, `eye`; `woman()` and `kid()` as base): slim, small heads, almond
eyes with small pupils, thin ink `#1a1328` (1.0 u bodies, 0.8 u faces), flat fill + ONE hard shade patch, hand-cut
edges. 1 u = 1 cm, origin at the ground under the figure, default true 3/4 (far shoulder 70 %). Arms `attachedArm`,
necks `attachedNeck`. **Hands:** one silhouette, clear thumb, 3-4 short round lobes, no knuckles, no nails; the palm is
one tone lighter than the back (`#b98a6a`), shown only when a palm faces camera.
**Faces:** almond eye 0.16 head-width wide, white visible (it carries the acting on dark skin at night), dark brown iris
`#2a1a1a`, one small glint; brow = one short tapered stroke; nose = one soft stroke + a nostril dot; lips two tones,
the lower one lighter. No big heads, no round eyes, no thick-lip caricature.
**Skin at night:** never let skin sink into the wall. Every head and hand carries a 1 u rim on the light side and sits
on a ground at least 2 steps lighter or darker.

| light state | skin lit / shade | rim |
|---|---|---|
| LAMP (palm-oil, 4-5, 24-26, 31-34) | `#a8693a` / `#5e3640` | `#f0a050` |
| NIGHT indigo (6-23) | `#5b4a7e` / `#33294f` | `#8f86d8` |
| GLOW green-gold (7, 16-17, 36) | `#8f9a4a` / `#3d4a3a` | `#d8f05a` |
| FEED red (12, 36 end) | `#a34a44` / `#4a2238` | `#ff3b2a` |
| TORCH + dawn grey (31-35) | `#b5713f` / `#63394a` | `#ffc070`, dawn `#aab4d8` |
Base skins below are neutral daylight values; cloth shifts the same way (toward `#3a3a8a` at night, x0.6 value).

## 1. THE BOY (about 10, hero; 135 u, head 27 u = 1 : 5)
**Read:** "A thin boy in a big faded yellow shirt."
**Silhouette.** Lean, long shins, knobby elbows as soft bends, a shirt one size too big hanging square off narrow
shoulders (1.3 head widths), shorts to the knee, bare feet. Legs 45 %, trunk 2.1 heads.
**Palette.** skin `#7a4a2e` / shade `#4f2f2c` · hair `#1a1420` · shirt faded yellow `#e0b040` / `#9a6a3a` (the film's
one warm spot beside the lamp; he is always findable) · shorts dark teal `#1f5a5e` / `#143a48`.
**Face.** Long oval, strong brows set a little low (he worries), ears that stick out a touch, a gap in the lower
lip line when he breathes through his mouth. **Hair.** Cropped close, a clean round hairline, 8-10 tiny seeded curl
marks at the crown edge only.
**Clothes, detail of love.** A hand-me-down football-style shirt with no badge and no lettering: two thin green
sleeve stripes `#2f7a4a`, the collar stretched, one neat hand-sewn patch on the shoulder in the mother's wrapper
cloth. A cord on his wrist, plain.
**Acting.** breath 0.5 u chest (fast and 1 u when the Adze is big) · blink 4-5 s, NONE in 13 and 17 · tilt -4 deg
when listening · hands: right-handed, the jar always in the RIGHT, sister always on his LEFT.
**Poses.**
- *Asleep under the net (3):* on his side facing the sister, knees a little up, one arm over the cloth, sinks into the mat.
- *Eyes open (7):* same pose, nothing moves but the lids; green on the face, whites showing. Close-up, face 60 % wide.
- *Frozen (13):* up on one elbow, the free hand 10 u off the mat, shaking 1 u at 8 Hz.
- *Jar slam (15):* kneeling over her, right hand flat on the jar's base, left sliding the lid under, shoulders up at his ears. Hand 150 px+.
- *Jar held up (16):* both hands, thumbs in front, at eye height, arms half bent; then leans back from it (17).
- *Dragging sister (22):* behind her, both forearms under her armpits, stepping backward low, heels digging; her feet trail.
- *Throwing the lamp (26):* two keys: wind-up twisted back on the rear foot, then full arm through, front knee bent, fingers open.
- *Holding sister (30, 32):* sitting on his heels, her across his lap, left arm behind her shoulders, his cheek on her hair.
**Paste (image prompt).** A ten-year-old Ewe boy from a village in Ghana, thin, deep brown skin, close-cropped
black hair, almond eyes, slightly sticking-out ears, a serious worried face. He wears a faded yellow hand-me-down
football-style shirt one size too big, with two thin green sleeve stripes and a small sewn cloth patch on one
shoulder, dark teal knee shorts, bare feet, a plain cord on one wrist. Five heads tall, long shins, simple hands.

## 2. THE LITTLE SISTER (about 5; 106 u, head 24 u = 1 : 4.4)
**Read:** "A very small girl with two round hair puffs."
**Silhouette.** Round head with two small puffs high on the skull, short neck, a bell-shaped dress to the knee, soft
round forearms, small bare feet. Shoulders 1.2 head widths, legs 42 %.
**Palette.** skin `#85532f` / `#57332d` · hair `#1a1420`, two thread ties red `#d8402f` · dress washed sky blue
`#7fb6d8` / `#4a6aa6` (reads pale and cold in the night, so the red glow on it is loud) · **mark** `#c92a2a`.
**Face.** Rounder than the boy's, big cheeks (one soft shade patch), short brows set high, a small mouth that
hangs a little open in sleep. **Hair.** Two puffs, each a bumpy hand-cut cloud, tied with red thread; soft edge hairs
as 5-6 tiny marks at the forehead.
**Clothes, detail of love.** A sleeveless cotton dress cut from a leftover of the mother's wrapper lining: the hem
band and one pocket are the mother's print. One strap slips off the shoulder in 12-32 (it clears the neck for the mark).
**Acting.** breath 0.6 u belly, slow · asleep from 7 to 32 · when she pokes the net the tongue tip shows.
**Poses.**
- *Finger through the net (6):* on her back, one arm straight up, index lobe through a hole 3 u wide, the other three
  lobes curled as one, thumb over them; the net tents 2 u round the finger. Stars beyond. Hand 150 px+.
- *Asleep (3, 11):* on her side, back to the boy, neck toward the net and the hole, a hand under the cheek.
- *Pale asleep, the mark (12, 16):* not white: skin greys toward `#6d5a62` / `#463640` and the lips lose their warm
  tone; head rolled back, mouth open 1 u. ONE mark on the side of the neck: a round dot 1.2 u (9 px+ in a close-up)
  with a 0.5 u paler ring. No blood, no drip, no wound, no second mark.
- *Limp (22, 30):* a sleeping child's weight: head lolls to his chest, arms hang, feet trail.
- *Reaching to his face (32):* eyes half open, colour back in the skin; her whole small hand flat on his cheek,
  thumb at his jaw, the lobes not reaching his ear. Hand on face 150 px+.
**Paste.** A five-year-old Ewe girl from a village in Ghana, small and round-cheeked, warm brown skin, black hair in
two small round puffs tied with red thread, almond eyes, short high brows. She wears a simple sleeveless sky-blue
cotton dress to the knee with a hem band and one pocket of indigo-and-ochre printed cloth, one strap slipping off
her shoulder, bare feet. About four and a half heads tall, soft short arms, simple hands.

## 3. THE MOTHER (early 30s; 165 u, head 25.8 u = 1 : 6.4)
**Read:** "A tall calm woman in a headscarf and a long wrapper."
**Silhouette.** Upright long neck, a knotted headscarf with one tail, a plain blouse, a wrapper tied at the waist
falling straight to the ankle in two long folds, bare feet or flat sandals. Weight on one leg. Strong forearms.
**Palette.** skin `#6f432b` / `#462a2b` · headscarf deep red `#b5352e` / `#6a1f3a` · blouse cream `#e8dcc0` /
`#a08fa0` · wrapper indigo `#2a3f8f` / `#1b2760`, print ochre `#d89a2e` + white `#f2ead8` · sleeping cloth (same
print, faded) over the shoulders in 31-36.
**Face.** Oval, high cheekbones as one shade wedge, calm level brows, eyes a little tired, two fine lines at the
mouth corners only when she is afraid. Small plain stud earrings. **Hair.** Hidden by the headscarf (day, 4-5); at
night (31-36) the scarf is tied quickly, low, with short natural hair showing at the temple.
**Clothes, detail of love.** A wax-print wrapper: rows of small ochre fan-palm leaves with a white dot between, hand
placed and seeded, the rows bending with the folds; the hem is faded and has one careful darn. The same print
returns on the boy's patch and the girl's hem and pocket: one family, one bolt of cloth.
**Acting.** breath 0.4 u, slow · blink 5 s · everything she does in 4-5 is slow and exact (she has done it every
night); in 31 she is fast and loud; in 35-36 she does not move at all.
**Poses.**
- *Setting the oil bowl (4):* a deep squat on flat feet, wrapper tight over the knees, both hands lowering a calabash
  bowl, thumbs on the rim; the coconut already down; eyes on the door, not the bowl.
- *Finger to lips (5):* close, 3/4; index lobe upright ON the lips, other lobes curled, thumb folded; the other hand
  holds the net's edge; brows up in the middle; eyes on the boy. Face 60 % wide.
- *Bursting in (31):* in the doorway, one foot over the sill, the torch (a burning bundle of dry palm fronds) high in
  the right hand and held away from the body, left hand on the jamb, sleeping cloth sliding off one shoulder.
- *Wrapping both (32):* on her knees, both arms round the two children, her cloth over all three, her forehead on the
  boy's head; the torch lies behind her. Each arm joins its own shoulder.
- *Sweeping the ashes (33):* bent from the hips, a short hand broom of palm ribs in one hand, sweeping into a
  shallow basket held by the other; two keys (pull, lift).
- *Opening the door and freezing (34-36):* from behind, 3/4: basket on the left hip, right hand on the door edge;
  then front close-up: face lit green, eyes wide with whites all round, lips parted, NO movement but a held
  breath; the basket tips 5 deg and a little ash spills. The light on her face turns red at the cut.
**Paste.** An Ewe mother in her early thirties from a village in Ghana, tall, upright, deep brown skin, calm almond
eyes, high cheekbones, small stud earrings. A deep red knotted headscarf, a plain cream short-sleeved blouse, and an
ankle-length indigo wax-print wrapper tied at the waist, printed with rows of small ochre fan-palm leaves and white
dots, the hem faded. Bare feet. About six and a half heads tall, strong forearms, simple hands.

## 4. Group rules
Heights together: mother 165, boy 135 (her chest), sister 106 (his armpit). Sleeping order under the net, fixed:
wall · boy · sister · net hole · door side. The net is drawn as a pale veil (`#cfd6f2` at 25 %) with 6-8 seeded fold
lines, never a grid over faces. Three skins are three different browns (mother deepest, sister warmest).
