# Huapi, the Painted Skin, in OUR style: one creature sheet (prompt for Codex, 11 Dec 2026)

Codex: paint ONE design sheet with your built-in image tool. The built-in image tool IS the gpt-image-2 tool; call it
as it is, no model field. It is a design reference for a 2D animated folklore short that is drawn later in code;
nothing you paint goes into the video. Everything you need is in this file.

How to run
- One image, tall portrait 9:16 (1080x1920 or the nearest tall size; say which).
- Attach two images and set referenced_image_paths to both full paths:
  1. `D:\viral engine\kishi\codex\style-ref-lechuza-nm.png`
  2. `D:\viral engine\kishi\codex\lineup-v1.png`
- Put this line in front of the two blocks below:
  "Attached: image 1 = STYLE, match exactly; image 2 = PEOPLE STYLE: the body and face style of our cast (keep its
  drawing style and body proportions; skin, hair and clothes as described below)."
- Pass everything from the STYLE block to the end of the SHEET block character for character.
- Save as `D:\viral engine\painted-skin\codex\painted-skin-sheet.png`.
- After the image write one line: what differs from the prompt. At most two tries.

Run it again if: it looks like a painting, a photo, 3D, concept art, anime or manga rather than the attached style ·
soft airbrush shading or realistic skin · any lettering, Chinese characters, number, label, arrow, swatch, signature
or watermark · the girl or anyone reads as a caricature of a Chinese person in any way (slit or slanted line eyes,
yellow skin, buck teeth, a queue braid, a long thin moustache, a conical hat) · blood, gore, a wound, flesh, bones,
red in the mouth, tongue or gums · the empty skin looks like real flesh instead of a painted silk costume · the
demon looks cute, like a zombie, an orc or a goblin, or wears armour · hands with detailed fingers, knuckles or
nails · the night is grey, muddy or near black.

## The style block

```
STYLE (match image 1 exactly): our own 2D folklore cartoon. Flat vector shapes with clean thin dark outlines of
almost even weight; big simple readable silhouettes; flat colour with one or two hard-edged darker tone patches per
shape, no airbrush, no soft rendering, no realistic texture; simple faces: almond eyes with a dark pupil and a thin
lid line, a small nose line, a small mouth; hands as simple mitten-like shapes with a few lobes. Light as flat shapes
(a moon disc, a candle glow cut as one soft shape). Rich saturated night colours: deep indigo and violet, teal,
cold blue, warm gold and ochre accents, a hint of rose. A fine paper grain over everything. RICH IN DETAIL THROUGH
PATTERN, like the owl's feather pattern in image 1: rows of small dark spots, scalloped tufts, chevron twists on
thick locks of hair, rows of small teeth, woven bands of cloud scrolls, diamonds and dots on cloth; never through
realistic rendering. People are drawn like the cast in image 2: the same simple heads on necks, the same body
proportions, the same mitten hands. NO TEXT OR LETTERING ANYWHERE.
```

## The sheet

```
One creature model sheet of the Huapi, the Painted Skin demon of an old Chinese ghost story: a green-faced demon
with teeth like a saw who paints a beautiful girl's face on a human skin and wears it like a robe. In the style
above. Flat deep indigo-violet background, a large pale warm candle-glow shape behind the upper figures so the
black hair reads. No text.

THE DEMON (the same in every view): a tall gaunt female demon, 7 heads tall, long thin neck, narrow sloped
shoulders, long thin arms whose mitten hands hang to the knee, slightly hunched. Skin a deep jade green (#4f7f52)
with a darker hard-edged tone patch (#355a3d) and a pale sickly green on the cheekbones and knuckles (#8db07a).
Face: long and bony, sunken cheeks, a heavy brow ridge; small deep-set eyes, amber irises (#e0a63a) with a tiny dark
pupil, no whites showing, a thin dark lid line; a flat small nose; a wide lipless mouth. TEETH: when she grins, two
rows of about twenty-four sharp triangular cream teeth (#efe6d0) like a saw blade, every tooth the same size, closed
edge to edge; the mouth inside flat very dark plum (#1c0f1c), no tongue, no gums, no red. Hair (#15111c, thin sheen
lines #3d3560): very long, wild, straight and thick, to the backs of her knees, uncombed, with chevron twists on
the thick locks. She wears a ragged sleeveless shift of faded grey-teal hemp (#5d6f6c, tone #3f4d4b) to mid-shin,
the hem torn in long points, a rope belt. Bare long feet with three blunt toe lobes. Mitten hands with a clear thumb
and three lobes, each lobe ending in one short dark pointed nail-tip (#1e1a22), nothing more.

THE GIRL (her painted skin, worn): a beautiful young woman of about 18, drawn exactly like the young woman in image
2 (same head size, same simple face, same 6.4 head proportions, same mitten hands), warm light skin (#f2d6bf, tone
#dcb49c). Face: almond eyes with dark brown irises and a thin lid line, gently arched thin brows, a soft rose blush
patch on each cheek (#e7a39a), small full red lips (#b8334a). Hair (#15111c): parted in the middle, gathered in
two loops on top of the head held by one white jade pin with a small hanging bead, the rest falling straight down
her back to the waist. Clothes in the style of old China, not a costume: a pale peach-pink short jacket (#f0bfae)
crossed right over left with a cream collar band (#f4ead8) and wide sleeves to the wrist, a long pleated skirt to
the floor in soft lilac (#b9a6d2, tone #8f7cad) with a narrow embroidered hem band of cream cloud scrolls, a pale
green sash (#9cc3a2) tied at the waist. Small cloth shoes. A small blue cloth bundle (#3e5c8a) in one hand.

TOP HALF, three full figures, feet on one ground line, the same scale. Left, front view: THE GIRL standing,
modest, eyes down, the bundle in both hands; she looks lonely and lovely. Middle and largest, front view: THE
DEMON standing tall, arms hanging, grinning the saw-tooth grin, hair wild, eyes on us. Right, side view: THE DEMON
bent over a low wooden table, painting: on the table lies THE EMPTY SKIN flat like a costume laid out to dry, and
she holds a calligraphy brush in one mitten hand and is painting the red lips; a small dish of red and a dish of
black ink and a candle on the table.

MIDDLE ROW, six large heads, front view, collar and shoulders included, the same size, left to right:
1 the girl, sweet: soft smile, eyes gentle. Lovely.
2 the girl, smiling at someone she has caught watching: the same smile held a little too long, the eyes wide and
fixed, and at ONE corner of the mouth the painted skin has split a little, a short dark slit showing three
saw-teeth inside. Creepy.
3 the demon, calm: mouth closed in a thin wide line, amber eyes, hair hanging around the face.
4 the demon, the saw-tooth grin: mouth open wide from cheek to cheek, both rows of teeth, eyes narrowed. Real
danger.
5 the demon, grinding her teeth: teeth clenched edge to edge in a wide grimace, brow ridge pulled down, head low.
6 the demon half-dressed: the girl's skin pulled on only down to the nose, like a hood: the girl's painted eyes and
brows and hair on top, the green bony jaw and saw-teeth still bare below it, the skin's lower edge a soft wavy
fabric edge (no flesh).

BOTTOM ROW, four items. 1 THE EMPTY SKIN held up by its shoulders in two green mitten hands like a robe being shaken
out: a flat, soft, slightly see-through silk-like costume of the girl from head to foot, the girl's long hair still
attached at the top, her painted face with EMPTY black eye holes and a painted red mouth, the arms hanging empty and
flat, wrinkles like cloth. Not flesh, not gory: a painted costume. 2 the same skin ROLLED UP like a long scroll,
seen from the side, one end open so the painted face shows, a ribbon around it. 3 the brush, large: a calligraphy
brush with a pale green jade handle (#9cc3a2) and a fine gold band, its tip wet bright red; beside it a horse-tail
fly whisk with a short red wooden handle and long pale grey-white hair (#e2ddd2). 4 THE DEMON on all fours, side
view, low, back arched, hair dragging, saw-teeth bared, a crumpled old woman's skin lying slack behind her like a
shed coat.
```
