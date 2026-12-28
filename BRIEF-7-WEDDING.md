# Nell: the wedding dress in the rain

The last job. Nell is finished in this folder and in the film, always in her pink house dress. In two shots we see her wedding night, years earlier: soaked through on a dark road, beside her husband. Skull, face, faces, hands and line stay hers; new are dress, veil, wet hair and one pose. Without the new options every picture must look exactly as before. 1080 x 1920, seen on a phone.

Read `nell-dress.mjs` (`colours`, `blouse`, `standing`, the outline technique of `seated`), in `nell-arms.mjs` `armArt` and `lowerArm`, in `nell-hair.mjs` `strand` and `drop`, in `nell-rig.mjs` the standing part, in `nell.mjs` the layer order.

## New in the interface
- `dress: "satin"`: heavy ivory satin. For `pose: "stand"` seen from the front (yaw -30 to 30), used only from the waist up, and for the new pose `"road"`. Long tight sleeves to the wrist, no cuffs, no buttons, no collar: one wide boat neckline from shoulder to shoulder, a plain seam at the waist, no belt.
- `wet` 0..1 for dress, veil and hair, handed on to `nellHead`. 1 = soaked: the satin clings, narrow bright streaks along the folds, the hair hangs in thinner, darker, almost straight strands with pointed ends, three or four of them stuck to brow, cheek and neck. The colour stays copper, a third darker. 0 = dry as today.
- `veil: true` (on by itself with `"satin"`): short tulle, .9 k long, fixed at the back of the crown, falls behind the shoulders to both sides, see-through (one pale fill at opacity .35 to .5, brighter folds, pale edge). With `wet` it is torn at the lower edge, in points and holes, and hangs heavy. No flowers.
- `ribbon: { none: true }`: bare neck. `ribbon: { scrap: 0..1 }`: a short green ribbon round her own neck, 0 = lying loosely round it with two short ends, 1 = pulled tight in a small hard knot at the side of the hand that pulls.
- `pose: "road"`: she sits on her hip beside him on the wet road, turned to the left of the picture, bent over him.

## 1. road, `ref/12-wedding.jpg`, k 240 (the painting is 941 wide: multiply its own pixels by 1.148)
All points in pixels of the 1080 x 1920 picture. x, y = the road under her hip, 760,1660.
- Head: roll -48, eyes 560,653 and 633,580, mouth 671,667, chin 720,693. It is NOT on her neck, it lies on her own shoulder, one hand's width lower than it belongs, and she doesn't care. So behind and above her cheek the short neck stump stands free, with its dark opening seen from the side: neck from the shoulder 860,715 to the opening 800,600, 85 wide. That is the one frightening thing in a tender picture. The painting shows a normal neck: there it is wrong.
- Neckline from 662,776 over its lowest point 800,782 to 972,753. Chest turned three quarters to the left, seam at the waist from 640,1090 to 875,1086, 210 wide.
- Her left arm (ring, right in the picture): shoulder 972,753, elbow 846,1074, tight sleeve to the wrist 576,1132, hand 467,1115. Her right arm: shoulder behind the hair, elbow 605,1074, wrist 507,1034, hand 450,1040. Both hand points are free: she tears a ribbon (hands up to 330 apart), ties it, pats it flat, holds her head straight with one hand (`"cheek"`). Elbows stay below the hands, near the body.
- Skirt: from the waist over the hip 1000,1350; the knee is the outermost point on the left, 410,1430; from there the edge falls to 513,1648; hem along the road to 1079,1694 and out of the picture. Large quiet surfaces with 8 to 10 long folds that run from hip and knee together towards the hem, not pleats. Mud along the lower 130 px in uneven spots.
- Veil: from the back of the crown 479,466 down on the left to 387,776 and 421,902, on the right behind the shoulder from 984,742 to 1018,971.
- Colours in the painting: satin light #eeceb7, middle #d6af97, folds #a17c6b, deepest #473637; veil #ceb19d at half opacity, edge #f5e0c7; mud #7c5a49. In the film the scene is lit cold: make light and middle one step cooler and paler, so that satin and skin do not run together. Edge light from the car lamps behind, upper left.
- Wrong in the painting: the loose green piece on the skirt, nails.

## 2. bride, from the front
`ref/22-bride.jpg` is an older drawing: take ONLY the neckline, the shoulders and the way the veil falls from it. Face, hair and colours are ours. In the film we see her soaked, head to waist, from below, out of his arms: she smiles with wet eyes, one hand holds her head straight at the cheek, the other pulls the scrap of ribbon tight round her neck.

## What I will look at
1. Heavy wet cloth: it has weight, hangs and clings, and has folds with a direction. No paper, no plastic.
2. In `road` I must see at second glance that her head is loose, and that both are happy all the same.
3. Wet hair is still her hair: same parting, same locks, thinner and heavier.
4. Long tight sleeves: one arm, one elbow, small folds at elbow and wrist, clean end at the hand.
5. Raindrops and rain are drawn by the film, not by you. Two or three drops hanging from chin, strands and elbow are welcome.

## How to work
The paintings and the present state are attached; they need no second look. Write everything completely, then `node shoot.mjs wedding`: one Chrome start, `out/wedding-all.jpg` (paintings beside yours) and `out/wedding-moves.jpg`. Collect all faults, fix them in one step, take the pictures a second time, fix what is clearly wrong, `node shoot.mjs check`, stop. Not more than two rounds of pictures: afterwards we look and correct the rest ourselves. Say in five lines what is not right yet and in which picture.
