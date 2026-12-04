# The Tokoloshe: people design spec v1 (Fable 5.2, 4 Dec 2026)

For Sol's reference sheet first, then the builder. A Zulu girl and her grandmother in a round thatched house in
rural KwaZulu-Natal, an ordinary hot night. Everyday sleeping clothes, nothing ceremonial: no beadwork costume, no
isicholo hat, no skins, no face paint, no charms, no healer's items, no bare-chested "tribal" look. Nobody here is a
witch or sent the creature (care rule). Sets, props, light = Opus; a prop named here is a NEED of the figure. Shot
numbers = STORY.md v2.

## 0. Shared rig and light
Drawn the legend.mjs way (`limb`, `headPath`, `eye`; `woman()` and `kid()` as base), painterly: flat fill + 2 hand-cut
tone patches, ink `#1a1328`, wobbling edges. 1 u = 1 cm, default true 3/4 (far shoulder 70 %). Arms `attachedArm`,
necks `attachedNeck`, a neck and collar visible in every pose, also in bed.
**Hands:** one silhouette, clear thumb, 3-4 short round lobes, no knuckles, no nails; palm one tone lighter
(`#b98a6a`). **Feet:** a big-toe lobe + one joined lobe with 3 shallow notches, sole lighter.
**Faces:** almond eye 0.16 head-width, white visible (it carries the acting at night), iris `#2a1a1a`, one glint;
brow one short tapered stroke; nose one soft stroke + a nostril dot; lips two tones `#8a4a44`, the lower lighter.
No big heads, no round eyes, no thick-lip caricature. Fear is never a smile.
**Skin at night:** every head and hand carries a 1 u rim on the light side and sits on a ground 2 steps lighter or darker.

| light state | girl lit / shade | gogo lit / shade | rim |
|---|---|---|---|
| MOON blue (6-12, 21-29) | `#5a5586` / `#322c52` | `#4f4a78` / `#2c2648` | `#9fc4e0` |
| LAMP amber (5, 13-20, 30-31) | `#b06e3c` / `#5e3640` | `#9c5f36` / `#52303a` | `#f2a84a` |
| MORNING (32-36) | `#8a5636` / `#56342e` | `#77482f` / `#4a2c2c` | `#ffe0b0` |
Base skins: girl `#7b4b30`, gogo `#6a3f2a` (two different browns). Cloth shifts the same way.

## 1. THE GIRL (about 10, hero; 138 u, head 27.6 u = 1 : 5)
**Read:** "A thin brave girl in a cream nightdress."
**Silhouette.** Lean and quick, long shins, narrow shoulders (1.3 head widths), legs 45 %, trunk 2.1 heads. A
knee-length nightdress that hangs straight and swings; bare feet.
**Face.** Round oval, wide-set eyes, short strong brows set level (they drop when she decides), a small gap between
the front teeth when she smiles (6). **Hair.** Short natural hair cropped close, 1.5 u high, a soft round hairline
with 8-10 seeded curl marks at the edge only, small ears showing.
**Clothes, pattern detail.** An old cream cotton nightdress `#efe4c8` / `#a89aa8`, short sleeves; the neck binding
and one patch pocket are cut from gogo's indigo print (`#27407f`, rings of 5 white dots `#f2ead8`, hand placed and
seeded), the pocket sewn on with 7 big red stitches `#c8382e`. The cream takes the light of the beat: blue by the
window, amber by the lamp, so she is always the lightest figure.
**Acting.** breath 0.5 u chest (1 u and fast from 11) · blink 4-5 s, NONE in 14 and 27 · right-handed: the stone is in
her RIGHT fist from 18 to 28, thumb over it · she moves first and thinks while moving · hem and collar sway 3 frames late.
**Poses.**
- *Asleep, foot off the bed (1, 7):* on her side at the bed's edge, pillow dented, one leg out from under the lifted
  blanket edge (shadow under it), shin hanging from the knee, toes 24 u below the mattress top. Foot 300 px+ in
  frame 0. Pulls the foot up from the knee (2); toes curl 1 u twice (8); in 11 only the lids and the foot move.
- *Fanning (5):* on her back, blanket kicked to the shins, one knee up, right hand a flat paddle at her neck, 3 Hz,
  6 u; 3 painted wet glints on brow and collarbone, no flying drops.
- *Sliding the brick (6):* kneeling at the bed foot, both hands on the brick's ends, thumbs on top, two tugs; carries
  it against her belly; on tiptoe sets it on the sill; face lifted, eyes shut, the gap-tooth smile.
- *Whisper (12):* up on one elbow toward gogo's bed, free hand cupped at the mouth (thumb at the cheek, lobes together),
  neck stretched, brows up in the middle, mouth small. Eyes on gogo only.
- *Lamp and blanket (13):* thumb and first lobe turn the wick wheel; both hands fling the blanket back in one arc.
- *Sees the dent (14):* head turns 60 deg and stops 10 u from it; breath held, lips a pressed line.
- *Kick (15):* two keys: knees to the chest, hands planted behind; then both heels driven out together, hem taut over the knees, teeth set.
- *Lean and snatch (18):* belly on the mattress edge, left hand on the bed frame, right arm straight down, fist
  closes on the stone; 3 wet streaks `#9fc4e0` on her wrist (water, never a wound). Hand 150 px+.
- *Leap (19):* crouch on the low corner, push off the back foot, flight with knees tucked, stone fist at her chest, hem trailing; lands knees first. NEED: gap between the beds 110 u at most.
- *Held (20, 31):* sideways in gogo's lap, head under gogo's chin, knees up, fist on her own chest, eyes down over the edge.
- *Stone to window (23):* close: lids lower to the fist, eyes cut to the window, brows drop, jaw sets. Head turn 15 deg at most.
- *Shaking gogo (26):* both hands on gogo's upper arm, 3 shakes of 3 u, mouth wide on the call.
- *Stone held up (27):* right arm high toward the window, stone between thumb and two lobes so it shows (70 px+), left arm across gogo.
- *Throw (28):* on her knees: twisted back, elbow high behind the ear; then the arm through, fingers open, body following 10 deg.
- *Window and brick (30):* yanks the brick two-handed, shoulders the shutter shut; back under the bed rail, legs
  straighten, the heel of her right palm shoves the brick in.
- *Realising (34):* morning, 3/4 close, face 60 % of frame width: eyes down on the nest 0.5 s; lids rise 2 u, white
  above the iris; lips part (20 x 10 px on a 450 px head); a look to her own bed legs; one hand grips gogo's waist
  cloth. No scream, no hands on cheeks.

## 2. GOGO (about 70; 158 u straight, stooped to 152; head 24.7 u = 1 : 6.4)
**Read:** "A solid old woman in a dark headscarf and a long rose nightdress."
**Silhouette.** Broad hips, strong forearms, shoulders rounded forward, neck 8 deg forward, weight low and sure. The
doek tied low on the forehead, knotted at the nape with two short uneven tails; a loose nightdress to the shin; bare feet.
**Face.** Soft jaw, heavy kind upper lids, lower brows touched grey, 3 fine lines at each eye corner and 2 from nose
to mouth, thinner lips. **Hair.** Under the doek; 5-6 grey marks `#b9b4b0` at the temple once it slips (16 on).
**Clothes, pattern detail.** Doek in the indigo dot print `#27407f` (the girl's pocket is the same cloth: one house,
one bolt). Nightdress faded rose `#c98a8a` / `#8a5868`, sleeves ending at mid-forearm, one small safety pin at the
collar (2 u, one glint). Morning (32-36): a plain ochre cloth `#c98f3a` tied round the waist over it.
**Acting.** breath 0.8 u, slow (0.3 Hz asleep) · blink 5 s · slow, exact, heavy; fast only in 16, 19 and 31 · she holds
the girl with her LEFT arm; the creature takes her RIGHT hand · age is in the weight and the pace, never in knuckles.
**Poses.**
- *Asleep (5-15):* on her back, turned a little to the wall, one hand on her chest over the blanket, jaw slack 1 u. Does not stir in 12.
- *Jolts awake (16):* up on both elbows in 4 frames, eyes wide, the doek slipped back 2 u.
- *Catching her (19):* sitting up, both arms out, palms up; rocks back 8 deg under the girl's weight.
- *Holding her, speaking (20):* left arm round the girl's back, her right hand closing the girl's fingers over the
  stone (big hand over small fist, 180 px+), chin down, eyes on the creature below; mouth shapes small and firm.
- *Hand over the edge (24):* the bed tips, she braces on the mattress edge, lobes hanging 6 u below it.
- *Limp (26-30):* lids drop over 5 frames, head sinks onto the girl's head, the left arm slides off, the right hand
  hangs; skin one step greyer (toward `#5f5560`), lips lose their warmth. One slow breath stays visible: asleep, not dead.
- *Gasping awake (31):* head snaps up, chest +3 u, shoulders up, eyes wide then finding the girl; colour back in
  0.5 s; both arms crush her in, cheek on her hair, eyes shut, both shaking 0.5 u at 7 Hz for 1 s.
- *Sweeping (32-33):* bent from the hips 35 deg, left hand on her thigh, right hand with a short handleless grass
  broom (NEED) reaching under the bed; the arm stops, two tugs; then both hands drag the nest out backward in 2 pulls.
- *At the nest (34):* straightens slowly, flat hand to her collar; still.

## 3. Group rules
Heights: gogo 152 stooped, the girl 138 (head top at gogo's mouth), the creature's hump 44 (gogo's knee). The girl
is always the lightest shape, gogo the warm mid-tone, the creature the dark wet one. The two never share an
expression: when the girl is afraid gogo is firm; in 26 they swap.

## SOL LINES
GIRL: A ten-year-old Zulu girl from rural KwaZulu-Natal, South Africa, slim and strong, warm deep brown skin, short
natural black hair cropped close with a soft round hairline, wide-set almond eyes, level brave brows, a small gap
between her front teeth. She wears a knee-length cream cotton nightdress with short sleeves; its neck binding and one
patch pocket are indigo cloth printed with tiny rings of white dots, the pocket sewn on with big red stitches. Bare
feet. Five heads tall, simple hands.

GOGO: A Zulu grandmother of about seventy from rural KwaZulu-Natal, South Africa, warm and strong, broad in the
hips, shoulders a little stooped, deep brown skin, kind heavy-lidded eyes, fine lines at the eyes and mouth, grey hair
at the temples. She wears an indigo headscarf (doek) printed with tiny rings of white dots, tied low with two short
tails, and a long loose faded-rose cotton nightdress with sleeves to the forearm, a small safety pin at the collar.
Bare feet. About six and a half heads tall, broad simple hands.
