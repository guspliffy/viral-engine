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
Her empty body sits on the carpet, slumped against the armchair, and its left hand goes for the ribbon alone. k 255, x, y = the carpet under her hips, 400,1290.
- Neck opening 365,667, 92 wide, 42 high, the skin a little higher on the right. Neckline from 262,725 over its lowest point 415,765 to 520,692; buttons 383,782 · 397,829 · 411,877; belt from 350,935 to 492,900, 32 high, tipped. Shoulders 240,740 and 535,700. The whole torso tips 6 degrees to the left of the picture and hangs: tired, no tension.
- Right arm (left in the picture), limp: sleeve to the cuff 240,985, 115 wide, forearm slim to the wrist 125,1170, hand 90,1225 open on the carpet, palm up, fingers loosely curled.
- Skirt over folded legs: from the belt to the knee at 185,1190 on the left; a long fold from 250,1090 over the thighs to 620,1230; hem on the carpet from 112,1300 waving at y 1330 to 610,1300, on the right the skirt runs on behind the arm to 865,1150. Two bare feet, one on the other, 975,1230 and 945,1255, toes to the right.
- Left arm (ring): sleeve from the shoulder at 535,700 to a big open cuff 575,930, 160 wide, we look into it. The bare forearm comes at the camera and grows: 95 wide at the cuff, 110 at 620,1130, 130 at the wrist 700,1260. One unbroken shape into the back of the hand.
- **The walking hand**, 430 wide, back of the hand 720,1330 raised like a spider, seen from the front: index finger 520,1380 to the tip 465,1575, middle finger 630,1420 to 578,1655, ring finger with the gold ring 762,1430 to 775,1612, little finger 880,1440 to 872,1580. The painting forgot the thumb: short, half behind the index finger, from 625,1285 over 545,1310 to its tip 505,1400. Each finger has one clear bend and a round tip. NO nails, no knuckle lines, no sinews: smooth and simple like all her hands.
- `handL.at` = middle of the back of the hand, 720,1330 in the painting. The hand and forearm scale with depth: full size at y 1330, .6 of it at y 1130; the arm lengthens and turns after it from the cuff. All other parts stay still, only the shoulder follows a little.
- `crawl` = steps, any number: 1 = one full round of the fingers, in the order index, middle, ring, little finger, thumb; every finger lifts, reaches 60 px forward, is set down and then stands still on the carpet while the hand moves on. The caller moves `handL.at` 60 px per round.
- `miss` 0..1: to .35 index and middle finger stretch forward as far as they can; to .7 the whole hand closes to a loose fist on nothing; to 1 it sinks flat onto the carpet, on its side, fingers half open.
- Arm and hand go into `hands`, the rest into `front`. The armchair is drawn by the film.

## What I will look at
1. The lunge must frighten: at phone size, in one glance, a headless woman flying at me with her face upside down between her arms. Force comes from the big hands and long arms in front and the small feet behind.
2. Every arm from shoulder to fingertip is one believable arm with one elbow. The foreshortened upper arm still has a round shoulder, a sleeve and folds.
3. The walking hand: each finger lifts, reaches and is set down; a finger that stands does not slide. A small animal, not a machine.
4. Care as in the present figure: folds that follow the body, soft shading, cold edge light, no flat shapes, no straight cut-off edges, also where a chair or a table will cover them.

What is wrong in the paintings: flowers and leaves on the hem (never draw them), nails, anything green other than the ribbon.

## How to work
The paintings and the present state are attached; they need no second look. Write both poses completely, then `node shoot.mjs last`: one Chrome start, `out/last-all.jpg` (paintings beside yours) and `out/last-moves.jpg` (in motion). Collect all faults, fix them in one step, take the pictures a second time, fix what is clearly wrong, `node shoot.mjs check`, stop. Not more than two rounds of pictures: afterwards we look and correct the rest ourselves. Say in five lines what is not right yet and in which picture.
