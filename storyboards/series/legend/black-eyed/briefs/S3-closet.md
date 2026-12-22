TASK S3: the INSIDE OF THE COAT CLOSET: coats, slatted door, moon stripes that fall on people, fingers through the slats.
stage: design
WHY: the last 23 seconds play here (shots 28-36). It is nearly dark but every face must read on a phone: moonlight through the slats paints
stripes over June's face, the coats and, at the end, the red blanket and two black eyes.
TARGET: layout fixed in BW (PLAN.CLOSET, views CLOSET-IN / FACE / HAND / SLIT, greybox-views.jpg). Look once at C/design/ref/key-I9.try2.small.jpg (the truth for the staging:
coats, stripes, slats at the right) and key-I9.small.jpg (the two walking away).
DESIGN: C/design/DESIGN.md sections 3, 4, 5, 7; C/STORY.md rows 28-36. READ: C/briefs/COMMON.md; legend-bek-world.mjs (whole); legend-bek-look.mjs (whole);
legend-bek-greybox.mjs (whole); tools/svg2d/lib/folklore/light.mjs lines 1-60 (bodyLight: how a wash stays inside a figure's silhouette).
OWN: tools/svg2d/lib/legend-bek-closet.mjs, legend-bek-closet-proof.mjs, C/proof/shared-closet.mjs.
BUILD:
- `closet(view, t, o)` -> { back, slats, coatsFront, at }: closet walls (plank), a rod with hangers, 7-9 coats as rich as the picture (fur collars, fair-isle borders, toggles, plaid, quilting), two hat boxes and
  knitted things on the shelf, boots on the floor; o.press 0..1 June pushed back into the coats (coatsFront = the sleeves and hems that hang in front of her shoulders and half hide
  the girl); the slatted door as real slats (pitch, tilt from PLAN) with dark undersides and moonlit edges; o.shake 0..1 rattles them (32); o.shadow { x, w } = the small dark
  shape that stops outside (30) seen through the gaps. In CLOSET-SLIT two slats frame a clear gap at the middle of the frame (the view through it is drawn by others first).
- `stripes(maskSvg, view, t, o)` -> svg: moonlight stripes (LB.E.moon toward blue, soft hand-cut edges, about 12 deg tilt, spaced like the slats) clipped to any drawing given as a function () => svg (a person, a blanket), bending slightly
  over the body (o.bend), strength o.a, o.faces = the face box that must sit on a light stripe (it shifts the pattern so the eyes are lit); must not log limbs twice (copy bodyLight's log handling).
- `fingers(view, t, o)` -> { behind, front, at }: Sam's four small fingers push through ONE gap at the anchor right behind June's head (o.push 0..1, 32), then are covered and drawn out one after the other by a white hand
  (o.cover 0..1, o.pull 0..1, 33). Mitten-simple, stubby, skin #f3cdb0; the white hand #d3dbe6 / #97a5bd. Nothing violent: calm, slow, awful.
- `dark(o)`: the closet's base light: mean luminance >= 22 %, no near-black field over 30 % of the frame, colours stay readable (deep blue, plum, teal).
DONE WHEN: sheet closet-views.jpg (4 views empty, + stock ghosts June and girl with stripes, + fingers at push .5 / 1, cover 1, pull .5, + shake) looked at once beside key-I9.try2; the proof plays shake, fingers, press over their ranges at 12 fps;
frames <= 250 KB; printed mean luminance per view.
OUT OF SCOPE: the hall and front door seen through the slats (S1, S2), people, breath, blanket (P1).
