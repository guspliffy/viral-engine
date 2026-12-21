# Skin rules (Fable gets this file with every kit design brief)

A kit character is a skin on the shared skeleton (`docs/rules/character-kit.md`, build spec `SPEC.md`). These rules come
from bugs found by Sol, the checks, Fable or Jonny; each line was added the day its bug was fixed (character-kit.md
section 7), so a new design does not repeat it. Format: rule, then [date, video, item].

## Built into the kit (the skin must not fight them)

- Draw the head centred on ctx.x, ctx.y at ctx.k px per head height, turned by ctx.yaw (0 front, 90 facing screen
  right, 180 back); the kit draws the neck and logs the head, so a skin never places a head of its own. [3 Dec, kit 1]
- Hands are the shared mitten hands (Jonny's simple-hands rule); a skin only picks the skin colour. A creature hand
  goes through `skin.hand` and must still call `logHand`. [3 Dec, kit 1]
- Garments hang on joints (ctx.J), never on fixed points, so they move with every move; a hem follows the knees.
  [3 Dec, kit 1]
- Thigh roots are hidden under the hip cover at any leg angle: the kit lays the pelvis bean over each thigh root and clips the leg by the
  torso outline near the hip. A skin must not draw its own hem, belt or bottom garment over the hip with a square edge
  or a flat leg top; its `over` hook may draw a belt line only. [3 Dec, Sol r2 #35-#48]
- The hips are ONE kit pelvis bean in the bottom garment colour (Fable 5.2, Jonny "the hips look weird"): a skin draws
  nothing at the hips wider than, or separate from, it: no hip discs, knobs, side bulges or cleft lines; belts and hems
  follow the pelvis outline. [3 Dec, Lake Bodom draft, Jonny + Fable]
- The sleeve root sits on the torso's projected shoulder point at every yaw: the kit puts the chest outline's shoulder
  points on the projected joints and starts every sleeve inside a round shoulder cap. A skin must not add shoulder pads,
  collars or epaulettes wider than that cap, and must not draw a second shoulder contour. [3 Dec, Sol r2 #38 #40]
- The waist is one mitred outline at any bend or pitch, and every elbow is a round disc with a tight bend, so a skin's
  garment hooks (`over`) hang on the joints and never on a fixed waist line. [3 Dec, Sol r2 #42 #45 #47]

## Learned from videos

The two series look different on purpose, so their design rules are kept apart; a rule that holds for both goes in
"Both".

### Both

(none yet)

### Folklore (legend look, `look: "legend"`)

- The first look (Lechuza, Night Marchers, ep01): slim bodies, longer limbs, smaller heads, almond eyes with small
  pupils, thin dark outlines, flat fills + one shade tone, bold saturated colour; never big-headed round-eyed cartoon
  kids. Use the slim proportion sets for folklore people. [1 Dec, Bloody Mary draft 1b, Jonny]

### Crime (old hand-inked cel look, `look: "oldcel"`)

(none yet: the first kit crime video adds them)
