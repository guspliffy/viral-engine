# Nell: walk, bend over him, hold him, lift her head off

Her head, hair and body are finished in this folder and are in the film. Now her body learns the poses for five more shots. Head, face, hair, dress colours and drawing style stay as they are: this job is about the bodies and arms. Same film, 1080 x 1920, seen on a phone; people who see a broken arm swipe away.

Everything you need is in `nell-rig.mjs`, `nell-arms.mjs`, `nell-dress.mjs`, `nell.mjs`. The points below are measured in the paintings, in pixels of the 1080 x 1920 picture. "Her left" is on the right of the picture when she faces us.

## New in the interface
- `pose: "walk"` with `step`: 1 = one full stride (left and right step), any number allowed.
- `pose: "bend"` with `bend` 0..1: 0 = she stands behind his chair, 1 = arched over him.
- `pose: "hug"`: she stands bent forward from the hips behind him, both arms come forward over his shoulders.
- hand pose `"grip"`: the hand closed round a wrist, `dir` = direction of the forearm she holds, thumb on one side, three or four fingers on the other. For his two wrists.
- `head.mode: "held"`: her head sits where x, y say, no ribbon to the neck, two ribbon ends about .45 k long hang from under the hair, her hands lie on the hair at both sides.
- `head.behind: true`: the hanging head goes into the layer `back`, so that skirt and arm lie over it.
- `ribbon.drop`: length of the free ribbon from collar to bow in k; without it as now. The longer it is, the slower and wider the head swings. When it hangs lower than the shoulder and freely, the head turns upside down (roll near 180) and the hair falls away from the face, as in paintings 1 and 2; between short and long it rolls over smoothly.
All old poses must look exactly as before.

## The five pictures
**1. walk, `ref/15-hallway.jpg`, k 162 (her head 150).** Neck opening 529,441, 48 wide · shoulders 447,493 and 607,493 · belt 529,633 · hem 373 to 673 at y 1067 · hands 387,840 and 653,840, hanging loose a little away from the skirt · front foot (toes) 509,1307, back foot 540,1220. Legs nearly on one line like someone on a rope, the front foot flat with toes to us, the back one on its toes. The bow stays at the front of the collar; from its knot the ribbon runs over her left shoulder and hangs straight down behind the arm, 14 px wide, to the head at 691,767. The head hangs upside down behind hip and forearm, three quarters visible, face to the left, eyes at y 840, hair down to 1093.
**2. bend, `ref/10-bending.jpg`, k 350 (the painting is 941 wide: multiply its own pixels by 1.148).** We look at her from the front while she is folded over him: a bridge. Top of the back y 115 between x 330 and 880, shoulders at the outer ends of the bridge, chest hanging towards us with the button row at x 660 from y 250 to 400, collar pointing down, black neck opening 652,513 facing us from below, 165 wide · cuffs 127,547 and 967,707 · her left elbow far out at 1053,940, her right arm down along the left edge of the picture · hands 547,1453 and 360,1453 on the knot 436,1440, thumbs towards each other. The ribbon falls straight out of the black neck opening to the bow at 665,673; the head hangs from it upside down. Skirt and legs are behind the chair: draw the skirt behind the bridge down to the ground point in `back`, dark and simple.
**3. hug, `ref/16-hug-upright.jpg`, k 300** (the room is tipped in the film; here the painting is turned upright). Neck opening 637,359 · shoulders 437,409 and 793,457, she leans to his side, the left one lower · belt 649,734, 170 wide · elbows 307,825 and 793,787 · her right hand grips his wrist at 320,1234, her left hand his other wrist at 599,1227, ring · hem at y 1500 to 1600 from 60 to 900. Collar and shoulders lie in the plane behind him, both forearms and hands go into `hands`, the rest into `front`.
**4. behind, `ref/17-two-hands.jpg`, k 190.** The same pose, straight: collar 507,547 · shoulders 360,527 and 613,527 · elbows 300,747 and 640,733 · hands 429,896 and 580,896 as fists holding the tie band, ring on her left. The skirt falls to both sides behind him, hem left at 60,1200. The painting forgot the neck: she has her stump with the black opening, as everywhere.
**5. lift, `ref/13-from-behind.jpg`, k 205 (multiply its own pixels by 1.148).** From behind: neck opening 548,548 · elbows 400,533 and 727,560, up and outwards · hands 480,360 and 667,380 on the hair · belt 548,820 · hem 349 to 731 at y 1407 · feet side by side 513,1687 and 560,1687, heels to us. The back of the dress is plain: seam lines from shoulder to belt, no buttons, no collar flap. The head from behind is hair only, 240 wide, 260 high: lift her hair up for this mode so that it ends at y 440.

What is wrong in the paintings: flowers and leaves on the hem (never draw them), hands with drawn nails, two reflected faces in the window. Upper arm about 1.3 k and forearm about 1.2 k in every pose; in the bend the arms come towards us and may look up to 15 % longer.

## What I will look at
1. Every arm from shoulder to fingertip, in all 21 pictures: grows out of the sleeve, one believable elbow, same length, the hand really holds its point.
2. The bend is the strangest and most frightening picture of the film. It must read at once at phone size: a headless woman folded over him like a bridge, her face upside down beside his.
3. The walk: weight goes from foot to foot, hips and skirt follow, a planted foot does not slide, arms swing a little against the legs, the head swings late. No jump from picture 8 to 1.
4. The bend from 0 to 1 without a break: no arm flips to the other side, no fold pops.

## How to work
The paintings and the present state are attached; they need no second look. Read only the parts of files you need. Write all five poses completely, then take the pictures: `node shoot.mjs poses` makes all of them with one Chrome start, `out/poses-all.jpg` (paintings beside yours) and `out/moves.jpg` (walk, bend and hug in motion). Look at both, collect all faults, fix them in one step, take the pictures a second time, fix what is clearly wrong, run `node shoot.mjs check`, stop. Not more than two rounds of pictures: afterwards we look and write you one exact list. Say in five lines what is not right yet and in which picture.
