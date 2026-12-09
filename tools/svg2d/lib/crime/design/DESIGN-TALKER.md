# DESIGN-TALKER: crime look C, the LEAN base, the Talker on it, the COMPACT base (Fable, 9 Dec 2026)

Targets: `ref-C-bases.png` (the two reusable bodies, bald neutral head, four views: it wins for every BODY number) and
`ref-C-talker-teller.png` left half (it wins for the Talker's face, hair and costume). Jonny: every crime character =
a base + face, hair and costume. **Layer 1 = sections 1-3 (LEAN base, any lean man reuses it unchanged). Layer 2 =
section 4 (the Talker: only identity). Section 5 = the COMPACT base** (the Teller's body; her identity comes later).
A builder codes this line by line and ASKS where it is silent. Rules: `lib/kit/SKIN-RULES.md`.

**Replaces** the 4.6-4.9 head people of `DESIGN-PEOPLE-B.md` for look C. **Kept from B:** head frame (u right, v down,
crown -0.50, chin +0.50, in k), skull by keyed outlines lerped by fold, features at (a, v, d) with u = a cos Y + d sin Y,
nod v += d sin(nod), width shares, flat opaque tones, lights `KEY_UL` (-0.6, -0.8) and `LAMP_LOW` (+-0.5, 0.87),
6-frame blends, the never list (B 1.9). **Changed:** 7.5 heads; long narrow skull; hair as its own keyed polygon; a
drawn narrow eye (no `kitEye`: round and cream is look B); line-only nose; ONE shade tone per material (no deep tone,
hatching, fleck, accents, rim, gradient); thin even brown line; slim mitten.

**Kit asks (the kit cannot do these today; fallback in brackets):** K1 trouser taper field, 3.1 [kit taper 0.55].
K2 clean ink on every kit-drawn part: wobble 0, pressure 0, end taper 0.10 [none: it is the look]. K3 line cap in px,
2.4 [`lineW` 0.016, no cap]. K4 neck takes `skin.line` and the skin shade tone, no shade when L.y > 0.5 [accept the kit
neck]. K5 mitten width factor, 3.3 [default mitten]. Order: K2 and K3 first (they are the look), then K1, K5, K4.

## 1. LEAN base: set and silhouette
- Set `lean`: `mk(7.5, 3.9, 2.05, 0.3, 6.1, 6.30, 7.0, 0.88, 0.68, 1.4, 1.2, 0.70, 1.0, 0)` plus `armW 0.36, legW 0.62,
  neckW 0.34, torsoDepth 0.5`. Read from the base sheet: 7.5 heads, shoulders 2.2 heads wide and square, a long neck
  (0.20 from chin to neck base), hips 1.35 heads, wide straight trouser legs, wrists just under the jacket hem.
- Why not `slim`: bare-limb widths (legW 0.42 = ankle 0.23 k, armW 0.30) where a suit needs cloth widths; its hips
  (0.56) under shoulders 0.92 are a V of 0.51, the jacket hangs straighter (0.65).
- One glance: a tall, square-shouldered dark column, legs half of it and parallel. Standing: ankle centres 0.55 hh
  apart or more (hems never cross). Acting shots need k >= 150 (an eye is 25 px wide).

## 2. LEAN base: the neutral head (bald: skull + ears; the same head sits on the COMPACT base)
Y = ctx.yaw, fold = |Y| up to 90, else 180 - |Y|. Tables are for Y > 0 (facing screen right: HIS right side is near);
Y < 0 mirrors u. Details an identity ties to a body side (hair part, mouth corner, welt) are NOT mirrored.
### 2.1 Skull: 14 points clockwise from the crown, lerp by fold (135 uses the 45 key, 180 the front key)
| i | part | front | 45 | 90 |
|---|---|---|---|---|
| 0 | crown | 0, -0.50 | -0.03, -0.50 | -0.04, -0.50 |
| 1 | top front | 0.17, -0.47 | 0.16, -0.47 | 0.16, -0.47 |
| 2 | forehead | 0.30, -0.36 | 0.30, -0.35 | 0.31, -0.36 |
| 3 | brow / temple | 0.35, -0.14 | 0.34, -0.16 | 0.36, -0.15 |
| 4 | cheekbone | 0.345, 0.06 | 0.325, 0.06 | 0.33, 0.05 |
| 5 | jaw / lips | 0.29, 0.27 | 0.285, 0.27 | 0.33, 0.28 |
| 6 | chin front | 0.14, 0.46 | 0.21, 0.44 | 0.30, 0.44 |
| 7 | chin bottom | 0, 0.50 | 0.08, 0.50 | 0.17, 0.50 |
| 8 | jaw under | -0.14, 0.46 | -0.10, 0.41 | -0.03, 0.40 |
| 9 | jaw corner | -0.29, 0.27 | -0.26, 0.26 | -0.17, 0.25 |
| 10 | behind ear | -0.345, 0.06 | -0.37, 0.07 | -0.36, 0.10 |
| 11 | occiput | -0.35, -0.14 | -0.42, -0.14 | -0.45, -0.12 |
| 12 | back top | -0.30, -0.36 | -0.35, -0.36 | -0.38, -0.36 |
| 13 | top back | -0.17, -0.47 | -0.21, -0.47 | -0.22, -0.47 |
- 0.70 wide in front, 0.81 deep in profile (B: 0.82 wide). Back tuck: for |Y| > 100, points 5-9 take
  v = lerp(v, min(v, 0.24), smoothstep(100, 150, |Y|)), so no chin outline hangs over the neck from behind.
- An identity may give a jaw factor (u of points 4-9 at all keys; default 1) and nothing else on the skull.
### 2.2 Face parts: how each is drawn (an identity gives the positions and the named numbers, 4.1)
| width share at \|Y\| | 0 | 20 | 45 | 65 | 90 | 115 | 135+ |
|---|---|---|---|---|---|---|---|
| near eye + brow | 1 | 1 | 0.95 | 0.8 | 0.55 | 0 | 0 |
| far eye + brow | 1 | 0.9 | 0.6 | 0 | 0 | 0 | 0 |
| mouth | 1 | 0.95 | 0.8 | 0.6 | 0.42 | 0 | 0 |
| near ear / far ear | 0.5 / 0.5 | 0.7 / 0 | 0.85 / 0 | 0.95 / 0 | 1 / 0 | 0.85 / 0 | 0 at 160, 0.5 / 0.5 at 180 |
| near-side skin line (cheek line) | 0 | 0.3 | 1 | 1 | 1 | 0 | 0 |
- Order: skull (fill + ink), hair, face shade, ears, eyes, brows, nose, mouth, skin lines, hair strands. Eyes, brows,
  mouth and shade are clipped to the skull (brows: grown 0.015); for |Y| > 90 nose and mouth go UNDER the skull fill.
- **Ear (base):** root (a +-0.345, v 0.03, d -0.02), centre (a +-0.37, d -0.08), 0.10 x 0.20. B's D shape (flat root
  side without ink, the curve toward the projected centre), drawn over the hair, one sepia C inside.
- **Eye, w x h:** a narrow almond. From its centre: inner corner (-0.5 w, +0.13 h); upper-lid peak at 40 % from the
  inner corner, 0.58 h up; outer corner (+0.5 w, -0.10 h); lower lid lowest at 55 %, 0.42 h down. White #F4ECDD. Iris
  ONE disc r 0.55 h hanging from the lid (centre 0.13 h up, top quarter cut off), no pupil; catch light r 0.11 h on
  the light side from k 260. Upper lid: ink, the heaviest face line, thickest at its peak, tapering to both corners.
  Lower lid: NO line under k 240; a sepia line on the outer 55 % fades in from k 240 to 280. No lashes, bags, crease.
- **Brow, w x t:** a bar in the hair colour, no outline: inner end blunt, t thick, `drop` lower than the centre;
  highest point at 65 % of its length, 0.5 t up; outer end tapers to 0.35 t.
- **Nose:** a skin-fill triangle root, tip, base (+ the near wing), zero wide at front. Ink: the bridge line root ->
  mid -> tip on the FAR edge (length 0 below |Y| 8, full from 25; inner weight to 45, outer weight from 80) and the
  under-curve wing -> base -> wing with a 0.02 hook at each wing, at every yaw. The near edge has no line.
- **Mouth, w:** one ink line; a lower-lip sliver 0.45 w x 0.012 in the shade tone at v + 0.035.
- **Jaw:** the skull's own outer ink along points 5-9 over the kit neck; no extra jaw line.
### 2.3 Shade (ONE tone per material, flat, shapes unioned so nothing stacks; hair gets none)
- **Face, `KEY_UL` (upper left):** (1) B's arc c + 0.55 N, c - 0.24 L, c - 0.55 N: all skin beyond it, a thin crescent
  down the screen-right cheek and jaw; (2) a triangle on the nose's right side, mid bridge -> wing -> tip, 0.03 wide
  at the base; (3) with hair: a band 0.025 high under the hairline, centre to right temple; (4) the neck under the
  jaw (K4).
- **Face, `LAMP_LOW` (desk lamp, below, on side s):** (1) the same arc with L = (0.5 s, 0.87) and 0.10: the forehead
  and temple away from the lamp; (2) the nose shadow runs UP the far side of the bridge to the brow, 0.03 wide; (3)
  a band 0.03 high ABOVE each brow. No shade under the jaw or on the neck.
- Both: at least 60 % of the face skin and both irises stay in base tone. Night = bigger shapes, never a new tone.
- **Body:** sleeves and legs: B's strip rule, 0.30 of the tube, on the side away from L. Torso: a panel on the side
  away from L, 0.28 of its width, shoulder to hem. Each lapel or flap drops a shade edge 0.02 wide away from L.
### 2.4 Line weights (px = k x factor, then clamped), both bases
| line | factor | floor | cap | at k 176 / 320 / 560 |
|---|---|---|---|---|
| outer contour (body, skull, hair, hand) = `lineW` | 0.018 | 2.5 | 6.5 | 3.2 / 5.8 / 6.5 |
| upper eyelid | 0.020 | 2.5 | 7 | 3.5 / 6.4 / 7 |
| inner ink (lapel, collar, tie, pocket, hem, nose, mouth, buttons) | 0.011 | 2 | 4.5 | 2 / 3.5 / 4.5 |
| skin lines, fold and crease lines, hair strands, finger line | 0.009 | 2 | 3.5 | 2 / 2.9 / 3.5 |
- Ink #3A2A22 (dark brown, never black); skin lines #8C5B45. Even width, ends taper over 10 % of a line, no wobble.
- Fade by opacity from k 130 to 110: strands, skin lines, pocket flaps, welt, shoe lines, finger line.

## 3. LEAN base: the suit and the hand
Torso-front point = (x across, h height above the floor at rest), in hh, +x = HIS left. h maps onto the projected
line J.neck (6.30) -> J.chest (6.1) -> J.waist (4.6) -> J.pelvis (3.9); across on screen = (x cos Y + d sin Y) k along
that segment's normal, d = 0.25 sqrt(1 - (x / w)^2), w = 1.00 at the chest, 0.65 at the waist, 0.68 at the hip. A
point is drawn while (d / 0.0625) cos Y - (x / w^2) sin Y > 0 (it reaches the outline as that hits 0, so nothing pops)
and is clipped to `hookCtx.torso`. Back details: the same with d negative and the test reversed.
### 3.1 Kit fields and base colours (fill / shade); an identity may change the suit and shoe colours only
`skinCol` #E8B690 / #D5A07B; `top` { col suit #5A5350 / #47413F, sleeve 0.985, taper [1, 0.9, 0.82] }; `bottom` { kind
"trousers", col = the suit colour, taper [0.88, 0.84, 0.78] (K1: a straight 1930s leg, hem 0.48 k) }; `shoe` { col
#3B2B24 / #2A1E19, kind "shoe" }; `line` #3A2A22; `lineW` 0.018; look `oldcel`; `back` hook unused. Shirt #EFE4CE /
#D8CBB2, buttons #3A302D. Jacket and trousers are ONE colour, so the kit pelvis bean IS the jacket skirt: the skin adds
nothing at the hips but the hem line.
### 3.2 `over` hook, in this order
1. **Shade panel** (2.3). 2. **Shirt V:** (+-0.15, 6.25) to (0, 4.85), cream, one placket line down its centre.
3. **Identity slot:** tie or nothing (4.3), drawn here, under the collar leaves and lapels.
4. **Collar leaves** (cream, inner ink), per side: (+-0.17, 6.36), (+-0.02, 6.25), (+-0.11, 6.09), (+-0.19, 6.20).
   The collar stands 0.06 above J.neck, so the neck root is never bare.
5. **Notch lapels** (suit, inner ink), per side: (+-0.16, 6.28) neck, (+-0.20, 6.07) gorge, (+-0.34, 6.01) collar
   tip, (+-0.29, 5.95) notch, (+-0.36, 5.90) lapel point, (0, 4.85) closure.
6. **Buttons:** r 0.028 at (0, 4.85) and (0, 4.55); a closure line from (0, 4.85) to the hem. **Pocket flaps:** a
   line box 0.26 x 0.07 centred (+-0.40, 4.35).
7. **Hem:** a line 0.24 below J.pelvis along the spine, outline to outline less 0.02, sagging 0.03, a notch 0.06 x
   0.05 at the closure, a suit-shade band 0.05 high under it. Above both legs, below the arms. No garment edge (hips).
8. **Cuffs** (after each arm): the last 1.5 % of the arm (0.04 hh) in cream, inner ink edge at the sleeve end.
   **Shoes** (above each leg): a toe-cap line 30 % back from the toe and a heel line, shoe shade tone.
9. **Back view:** shirt collar strip 0.04 high at J.neck, a suit collar roll 0.07 high under it between +-0.22,
   a centre seam line from the roll to the hem, a vent 0.30 long up from the hem.
- **Folds (max 6, suit shade tone, each grows from 0 over 15 deg):** 2 trouser creases (from 0.25 below the hip to
  the hem, on the leg axis shifted 0.42 leg width x sin Y toward the front; full to |Y| 60, gone at 85, none from
  behind); 2 sleeve breaks (elbow bend > 25 deg: one line from the inner bend, 0.45 sleeve width); 2 hem breaks (a
  tick 0.5 leg width, 0.08 above the shoe), swapped for 2 knee-back folds on a leg bent over 50 deg.
- The base sheet wears the jacket OPEN with no tie. Built closed (as the Talker sheet) because open panels need a
  shirt and waistband under them; state `open` later: a shirt strip 0.24 wide from the closure to a waistband line
  at 4.42, the front edges 0.12 either side of the centre down to the hem.
### 3.3 Hand (both bases): a slim mitten, free thumb, ONE finger line (through `skin.hand`)
`mitten.mjs` as the hook (it calls `logHand` itself), all its poses, with: every local x times 0.72 (K5), `thumbSep`
on, skin and skin shade of 3.1, line as 2.4. ONE short finger separation line per hand (Jonny's spec: at most one),
skin-line sepia, in `open`, `relax` and `point` only: local x +20 before the factor, from the fingertip edge down 60
units (0.21 of the hand), tapering out; none on a fist. Why the hook and not colour only: the default bean (0.50 k on
a 0.27 k cuff) is a boxing glove at 7.5 heads; silhouette, poses, grips and the hand log stay the kit mitten.

## 4. The TALKER identity (on the LEAN base; nothing below changes the base)
### 4.1 Face: position (a, v, d) and size at front, in k
| feature | a | v | d | size and named numbers |
|---|---|---|---|---|
| eye | +-0.155 | -0.035 | 0.23 | 0.165 x 0.062, iris #3B2A22, `lid` 0.25 (share of the opening the lid closes) |
| brow | +-0.16 | -0.118 | 0.27 | 0.21 x 0.034, `drop` 0.02; gap to the eye 0.01-0.03 |
| nose root / mid bridge / tip | 0 | -0.07 / 0.05 / 0.165 | 0.33 / 0.40 / 0.47 | long and straight |
| nose base / wings | 0 / +-0.065 | 0.205 / 0.185 | 0.36 / 0.37 | - |
| mouth | 0 | 0.285 | 0.29 | 0.15 wide; HIS right corner 0.008 higher (the knowing corner) |
| cheek line (\|a\|, near side only) | 0.30 -> 0.235 | 0.04 -> 0.17 | 0.10 -> 0.19 | sepia, straight, tapered ends |
- Jaw factor 1 (the base skull is his). At 45: far eye (u 0.22..0.32) inside the contour (0.33), its inner end under
  the nose; nose tip 0.03 past the far cheek. At 90 the nose stands 0.14 past the face.
### 4.2 Hair #2F2724 (brows too; strands #4D423B): ONE closed polygon, 19 points clockwise, lerp by |Y|, five keys
| i | part | 0 | 45 | 90 | 135 | 180 |
|---|---|---|---|---|---|---|
| 0 | top | 0, -0.575 | -0.02, -0.585 | 0, -0.585 | -0.03, -0.585 | 0, -0.575 |
| 1 | quiff | 0.18, -0.555 | 0.17, -0.57 | 0.19, -0.57 | 0.16, -0.57 | 0.18, -0.555 |
| 2 | forelock | 0.31, -0.46 | 0.30, -0.475 | 0.33, -0.47 | 0.29, -0.475 | 0.31, -0.46 |
| 3 | far lobe | 0.385, -0.29 | 0.35, -0.34 | 0.335, -0.37 | 0.345, -0.36 | 0.385, -0.29 |
| 4 | far sideburn, outer | 0.36, 0.03 | 0.338, -0.22 | 0.325, -0.345 | 0.342, -0.31 | 0.385, -0.22 |
| 5 | far sideburn, inner | 0.305, 0.02 | 0.33, -0.225 | 0.32, -0.34 | 0.34, -0.29 | 0.381, -0.18 |
| 6 | far temple corner | 0.30, -0.20 | 0.318, -0.26 | 0.318, -0.335 | 0.338, -0.265 | 0.377, -0.15 |
| 7 | far forehead corner | 0.21, -0.335 | 0.295, -0.33 | 0.317, -0.33 | 0.336, -0.24 | 0.372, -0.11 |
| 8 | centre hairline | 0, -0.31 | 0.20, -0.32 | 0.315, -0.325 | 0.334, -0.22 | 0.368, -0.07 |
| 9 | near forehead corner | -0.21, -0.335 | 0.03, -0.345 | 0.25, -0.345 | 0.325, -0.205 | 0.364, -0.03 |
| 10 | near temple corner | -0.30, -0.20 | -0.13, -0.21 | 0.12, -0.21 | 0.297, -0.20 | 0.36, 0.0 |
| 11 | near sideburn, inner | -0.305, 0.02 | -0.15, 0.02 | 0.10, 0.02 | 0.286, 0.02 | 0.355, 0.04 |
| 12 | near sideburn, outer | -0.36, 0.03 | -0.235, 0.04 | 0, 0.04 | 0.235, 0.04 | 0.33, 0.10 |
| 13 | behind ear | -0.37, -0.07 | -0.29, 0.12 | -0.13, 0.13 | 0.14, 0.14 | 0.12, 0.24 |
| 14 | nape | -0.38, -0.18 | -0.38, 0.14 | -0.30, 0.19 | -0.08, 0.24 | -0.12, 0.24 |
| 15 | back low | -0.385, -0.29 | -0.445, 0.02 | -0.43, 0.06 | -0.36, 0.12 | -0.33, 0.10 |
| 16 | occiput | -0.36, -0.38 | -0.485, -0.16 | -0.51, -0.14 | -0.47, -0.14 | -0.385, -0.20 |
| 17 | back top | -0.31, -0.46 | -0.42, -0.38 | -0.44, -0.39 | -0.40, -0.38 | -0.32, -0.45 |
| 18 | top back | -0.18, -0.555 | -0.24, -0.535 | -0.25, -0.545 | -0.23, -0.54 | -0.18, -0.555 |
- Points 4-12 ARE the hairline: the face is the skull the polygon leaves free (no face window, no clip). At 135 a
  cheek sliver 0.04 wide shows; at 180 no face. Waves: before smoothing, the mid point of each of the segments 14-15,
  15-16, 16-17, 17-18, 18-0 and 0-1 moves OUT 0.022 along the outline normal (six lobes that ride the points).
- Strand lines: clipped to the polygon, each one curve through three (a, v, d) points; psi = signed Y.

| line | points (a, v, d) | length share 0 -> 1 over psi, then 1 -> 0 |
|---|---|---|
| part, HIS left (+a) | (0.17, -0.335, 0.20) (0.17, -0.47, 0.08) (0.15, -0.52, -0.05) | -170 -> -140, then 25 -> 55 |
| sweep, to his right | (0.15, -0.33, 0.22) (-0.20, -0.47, 0.10) (-0.33, -0.30, -0.05) | -70 -> -40, then 120 -> 150 |
| side wave, his right | (-0.30, -0.40, -0.20) (-0.34, -0.05, -0.28) (-0.22, 0.12, -0.34) | 15 -> 45, past 180, -150 -> -120 |
| side wave, his left | the same with +a | -15 -> -45, past 180, 150 -> 120 |
### 4.3 Costume on the base suit
- Suit and shoes: the base colours. **Tie** #8A3A2B / #6F2B21, his one accent, in the identity slot: knot a trapezoid
  0.10 wide at 6.23, 0.07 at 6.14; blade from 6.16, 0.07 wide, to 0.13 wide at 5.15, on down under the closure; a
  shade strip 0.3 of its width away from L. No placket line. **Breast welt:** HIS left, one line (0.32, 5.50) to
  (0.49, 5.54).
### 4.4 Expressions (feature changes only; every value blends over 6 frames or more)
- **neutral:** lid 0.25; brows as built; mouth line with the knowing corner; iris on the other person; blink 4 s.
- **suspicious:** lid 0.45, lower lid up 0.012; inner brow ends down 0.02 and in 0.01; HIS left brow's outer end up
  0.02; mouth 0.13 wide, corner flat; iris 0.5 of its travel toward the subject, head still; nod +5; no blink 2 s.
- **talking** (`talk` 0-1): chin points 6-8 drop 0.035 x talk, the lower-lip sliver moves with them. Mouth: closed
  line; from 0.3 an opening 0.02 high, #4A241E; from 0.7 0.05 high with a top teeth band 0.012, #EFE4CE. Width stays
  0.13-0.15. Brows up 0.01 when talk > 0.8. The upper lid and the head do not move with the words.
### 4.5 Identity lock (identical in every shot, video and role)
1. LEAN base, unchanged. 2. The quiff 0.075 over the crown, six lobes, part on HIS left. 3. Thick low brows, inner
ends down; narrow eyes, dark iris cut by the lid. 4. Long straight nose, 0.14 past the face in profile. 5. Small
mouth, HIS right corner up. 6. One cheek line, near side. 7. Dark grey suit closed on two buttons, welt on HIS left.
8. Cream collar V with the oxblood tie: the only saturated colour on him. States may add only what is held or worn
over (a hat or coat is its own design).

## 5. COMPACT base (read from `ref-C-bases.png`; head, line, shade, hand and face method as the LEAN base)
- Set `compact`: `mk(7.15, 3.65, 1.95, 0.28, 5.83, 6.07, 6.65, 0.78, 0.80, 1.2, 1.08, 0.66, 0.95, 0)` plus `armW 0.40,
  legW 0.72, neckW 0.32, torsoDepth 0.58`. Same head size (one k for both bases in a shot).
- Against LEAN: 0.35 head shorter, all of it in the legs (0.25) and the neck (0.08 from chin to neck base, was 0.20);
  the same torso run (2.2). Shoulders narrower and sloped (joints 0.78, 0.24 under the neck base; lean 0.88, 0.20).
  Hips as wide as the shoulders (0.80; lean 0.68): a soft column, no V. Arms 0.32 shorter, fuller sleeves, deeper
  chest. Ankle centres 0.55 hh apart or more.
- **High waist:** the waistband is a line 0.10 below J.waist (4.25 hh). The `over` hook fills the torso outline from
  J.pelvis up to that line in the trouser colour, clipped to `hookCtx.torso`, so it joins the pelvis bean with no
  edge at the hip (ask before building if the hip rule is read as forbidding this fill).
- **Fields (fill / shade):** `top` { col shirt #EFE4CE / #D8CBB2, sleeve 0.97, taper [1, 1.0, 0.72] }; `bottom` { kind
  "trousers", col #8C7A68 / #74644F, taper [0.88, 0.80, 0.70] (K1, hem 0.50 k) }; `shoe` { col #5A3524 / #43271B };
  skin, line and `lineW` as lean.
- **`over` hook, in order** (points as section 3, on J.neck 6.07 -> J.chest 5.83 -> J.waist 4.35 -> J.pelvis 3.65;
  w = 0.90 chest, 0.76 waist, 0.79 hip; d from 0.29): (1) shade panel; (2) the high-waist fill; (3) **vest** (#7D6B5D
  / #66564A; the colour is the identity's): the torso outline from the shoulder line to the waistband, inset 0.10 at
  each shoulder for the armhole, with a V neck (+-0.14, 6.00) to (0, 5.45) and a rib line 0.06 above its hem; (4)
  collar leaves over the V: (+-0.16, 6.13), (+-0.02, 6.02), (+-0.12, 5.86), (+-0.19, 5.96); (5) waistband: two lines
  0.07 apart; (6) cuffs: a band 0.08 hh at each sleeve end, inner ink both edges; (7) shoes as lean; (8) back: vest
  back, a centre seam on the trousers from the waistband down 0.5.
- **Folds (max 6, trouser shade):** 2 pleats (per side one line from the waistband at x +-0.30 down 0.45, leaning
  0.03 outward), 2 creases as lean, 2 hem breaks. Sleeves: no fold lines; the taper carries the fullness.
- Not on the kit: pleated trousers wider than the waist (the hips stay at waist + 0.03), a billowing sleeve outline.

## 6. Comparison checklist (built figure next to the target, same head height, same yaw)
Stills: both bases bald at Y 0, 45, 90, 180, k 176, against `ref-C-bases.png`; the Talker's head at Y 40, k 560, his
standing figure at Y 35, k 176, and seated with crossed legs, head Y 40, k 200, against `ref-C-talker-teller.png`.
1. Bases: lean 7.5 +- 0.2 heads, shoulders 2.15 +- 0.1 heads wide in front, 1.8 at 45; compact 7.15 +- 0.2, hips as
   wide as its shoulders (+- 0.1), waistband at 59 +- 2 % of the height; both heads the same size.
2. Black-filled at 64 px, the two bases are told apart at once (square column on long legs vs soft column).
3. Talker head silhouette, black-filled, laid over the target's: no contour point (quiff, occiput, nose, chin) off
   by more than 0.06 k.
4. Down his face from the crown, in % of the bare head: hairline 19, brow 38, eye 46, nose base 70, mouth 78 (+- 3).
5. Eyes at least 2.3 times wider than high, iris cut by the lid, brow gap <= 0.03 k, far eye inside the contour.
6. Line: #3A2A22, the widths of 2.4 measured in the stills; a straight sleeve edge strays under 0.5 px.
7. Tones: exactly two per material, the hexes of 3.1, 4 and 5; no gradient, grain or third tone anywhere.
8. Jacket: closure 35 % down from the crown, lapel point 0.25 k wide, 2 buttons, 2 flaps, welt on his left, cuff;
   collar V with two leaves, knot and blade; face, V and tie are his three lightest or most saturated spots.
9. Legs: lean hem 0.48 k wide (K1), one crease and one break per leg. Seated: creases follow both bent legs, no
   edge, knob or flat top at the hips. Hands: thumb free, exactly one finger line at k 200, none at k 110.
10. Phone sheet at k 150: eyes, brows, nose line and mouth read; the turn 0 -> 180 in 24 frames shows no pop.

## 7. What code on this kit cannot match, and the nearest we do
- **Painted softness** (paper grain, soft cheek and cloth shading): flat fills and one hard-edged shade tone.
  **A hand-drawn line that swells and thins:** an even line with tapered ends, capped at 6.5 px.
- **Hair and face redrawn per angle:** one keyed hair mass (six lobes, four strands) and blended skull keys; between
  15 and 30 deg the jaw is a blend, a little softer than the sheet. **Four-finger hands:** the slim mitten of 3.3.
- **Cloth that drapes:** the jacket does not hang open when seated or sweep back behind a pocket hand, and sleeves do
  not wrinkle: tubes, the one-colour pelvis, at most 6 fold lines. No padded shoulder line (the round kit cap).
- **Hand in the trouser pocket:** state `pocket`, 3/4 and side views only: wrist on the hip joint, the hand hook draws
  nothing but still logs, a fill-only suit patch 0.30 x 0.22 hh at the hem covers the sleeve end, a pocket line on it.
- **Sock, riding hem and laces on the crossed leg:** the hem stays at the shoe; a cap line and a heel line only.
- **Perspective on the crossed legs and the desk arm:** the kit projects flat; a limb keeps its width along a bone.
- **The two sheets disagree on the lean body** (legs 50 % on the Talker sheet, 45 % on the base sheet; shoulders 2.0
  vs 2.2 heads): the set sits between them, nearer the base sheet. Yaws 0, 90, 135 and 180 of the Talker's head and
  hair are my reading of his 3/4: review the turnaround before any pose work.
