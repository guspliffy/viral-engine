# Nell: the lunge over the table, and the body at the armchair

Head, hair, body, five poses and six faces are finished in this folder and are in the film. Two pictures are still missing in her pink dress. Everything she has must look exactly as before; you only add two poses. 1080 x 1920, seen on a phone.

Read in `nell-rig.mjs` the function `action`, in `nell-dress.mjs` `blouse`, `belt` and the outline technique of `seated`, in `nell-arms.mjs` `reaching` and `palm`, in `nell.mjs` `suspended` and the layer order. The points below are measured in the paintings, in pixels of the 1080 x 1920 picture (the painting files are 941 wide: multiply their own pixels by 1.148). "Her left" is the hand with the ring.

## 1. `pose: "lunge"` with `jump` 0..1, `ref/9-lunge.jpg`, k 230
She throws herself flat over the dinner table at us and her husband, belly down, arms first. x, y = the point on the table under her belt, 775,790 in the painting. The room in the painting is already tipped; draw her as painted.
- Neck opening 584,588, 80 wide, 32 high, black, looking up and towards us; the skin of the neck widens to the collar. Shoulders 455,644 and 742,644, round, strongly foreshortened: chest and collar lie behind them, buttons at 592,686 · 599,731 · 610,772.
- Belt: a short arc from 759,611 over 795,690 to 755,782. The body gets smaller towards the back.
- Skirt: from the belt up over the hips 707,541 and 822,552, to 1017,638 and 1074,667, back along the table 1034,862 · 902,851 · 759,793. Eight to ten folds that run from the belt outwards and fan open. Two bare lower legs rise out of its upper edge at 799,535 and 862,546 and cross: feet 845,483 and 937,552, soles half towards us.
- Arms: the upper arms come at us, so they are short: cuffs 328,862 and 661,908, about 115 wide, turned open towards us. Bare forearms long and slim: his collar is at the hands 239,1264 (her right) and 328,1310 (her left, ring), both fists on the knot at 236,1338. Hands as in `"pull"`.
- Ribbon straight and taut out of the black opening, 16 wide, down over the collar to the bow at 530,899. Head upside down below it, roll 150: mouth 477,983, eyes 400,1029 and 487,1073, crown 413,1127. The hair does not hang, it lies on the table and spreads round the head like rays, 190 to 830 wide, down to y 1304: 14 to 18 long wavy locks in the present style, `hair: "spread"` for the head. It lies behind both forearms.
- `jump`: 0 = she crouches behind the table edge, seen from the front, arms already stretching towards us, the head still at her neck side; .35 = in the air over the table, body long, hands in front, skirt and legs flying behind; .7 = hands at the knot, body lands, the head is only now swinging down in an arc between the arms; 1 = the painting. The hands arrive first, the head LAST. In the film this takes 5 pictures, so the poses must be big and clear, the way between them must only be free of breaks.
- `lean` (degrees, 0 to 9) at jump 1: she pulls at the knot. Shoulders and elbows draw back, the head slides a little towards him, the hands stay on their points.

## 2. `pose: "slump"` with `crawl` 0..1, `ref/21-slump.jpg`
SLUMP-POINTS

## What I will look at
1. The lunge must frighten: at phone size, in one glance, a headless woman flying at me with her face upside down between her arms. Force comes from the big hands and long arms in front and the small feet behind.
2. Every arm from shoulder to fingertip is one believable arm with one elbow. The foreshortened upper arm still has a round shoulder, a sleeve and folds.
3. The walking hand: each finger lifts, reaches and is set down; a finger that stands does not slide. A small animal, not a machine.
4. Care as in the present figure: folds that follow the body, soft shading, cold edge light, no flat shapes, no straight cut-off edges, also where a chair or a table will cover them.

What is wrong in the paintings: flowers and leaves on the hem (never draw them), nails, anything green other than the ribbon.

## How to work
The paintings and the present state are attached; they need no second look. Write both poses completely, then `node shoot.mjs last`: one Chrome start, `out/last-all.jpg` (paintings beside yours) and `out/last-moves.jpg` (in motion). Collect all faults, fix them in one step, take the pictures a second time, fix what is clearly wrong, `node shoot.mjs check`, stop. Not more than two rounds of pictures: afterwards we look and correct the rest ourselves. Say in five lines what is not right yet and in which picture.
