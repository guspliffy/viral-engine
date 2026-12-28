# Nell's body: one round of corrections

Her body (`nell.mjs`, `nell-rig.mjs`, `nell-dress.mjs`, `nell-arms.mjs`) is good and goes into the film. This list is everything that still has to change; attached are the present sheets (paintings beside yours, turn, reach, shadow). `BRIEF-2.md` holds the interface and who she is. Read it and the four files once, change everything in one go, then look at the sheets. Two rounds of pictures are planned, not more. What isn't in the list stays as it is: standing figure, proportions, hands on the point, the swing of the head, the planted skirt.

Points are pixels in `ref/5-kneeling-pull.jpg` (1080 x 1919), measured in the painting. "Left" and "right" are the sides of the picture.

## The first seven seconds of the film
1. **She bends over him.** In the painting her body tilts 26 degrees: neck opening 771,407 (126 wide), belt from 848,812 to 1076,780, middle 965,800. Yours is nearly upright, with the belt in the middle of the picture at 833,820. Move belt, hips and skirt to the right, so that nothing of the skirt is left of x 780, and let the chest hang forward from there. Shoulders 567,460 and 1027,493, right cuff 920,960.
2. **No hole between chest and left arm.** Above her hair (y under 650) the painting shows only dress between the collar and the left sleeve. The chest reaches under the armpit and the sleeve grows out of it.
3. **Left fist.** 165 wide, 205 high, at 253,1300. The wrist is at least three quarters as wide as the forearm, no notch, no thin neck between arm and hand.
4. **Her arm goes behind his neck.** Her husband sits in front of her. The left arm (her right) comes from behind his head, only the fist lies on his tie. New option `behind: true` in `handL` or `handR`: sleeve and forearm go into `back`, only the fist from the wrist on stays in `hands`, seamless where they meet. Set it for `handR` in `pull` and in the two pulls (`views-nell.mjs`).
5. **Threads.** At t 0.33 and 1.33 hair-thin lines float over both forearms. A lock ends in a full tip; nothing thinner than 4 px at k 335 is drawn.
6. **Dark cap round the hair.** A smooth dark red shape stands out behind the locks at the crown and at the sides. Let it end 0.03 k inside the outermost locks, in every view (`nell-hair.mjs`; the rest of the hair is a job of its own).

## Arms, every view
7. **Elbows.** The forearm ends in a round cap lying on the sleeve, like a doll's joint. It has to come out of the sleeve: cuff in front of the skin, the near rim of the cuff crossing the arm, inside of the cuff dark on the far side, no outline and no shadow arc across the end of the forearm.
8. **Hand "cup" under her chin** (`shadow`, first two pictures) is a blob. A flat palm under the jaw, three fingers side by side along it on one side, the thumb on the other, readable as black shape alone.

## Dress and legs
9. **Kneeling, seen from behind** (yaw about 100 to 260): two skirts lie half see-through over each other. One closed skirt per view: from behind it spreads over her heels, the soles show under the hem. No cross-fading anywhere, and nothing pops when she turns one degree.
10. **Kneeling from the side:** the front of the skirt is one empty area and the fold behind ends in a black spike. Four or five long folds run from belt and hip towards the knee and the hem, as in `ref/7-kneeling.jpg`; the folds behind close softly.
11. **Pleats standing:** 12 to 14 round the visible half instead of 8, their shadows narrow at the belt and wide at the hem, as in `ref/6-standing.jpg`. Blouse: two or three folds from armpit to belt on each side and a shadow under the chest. Sleeves: four short folds above the cuff.
12. **Under the hem:** a smooth dark curve of lining instead of the ragged edge. The shadow on the shins has one smooth edge, parallel to the hem.
13. **Blue light on the skirt** is one broad band like a ribbon. 5 to 9 px at k 215, broken by the pleats.
14. **From behind** the feet are round stumps: heel, ankle, Achilles tendon.
15. **Belt:** at its right end sits a square pale blue block (standing, close, from behind). The light there is a rim of 5 to 9 px like everywhere else.
16. **Shoulder seam:** the sleeve has a full black outline round the armhole and looks stuck on (turn 0, 45, 180, close). One seam line of half the width, open under the arm, with folds of cloth running across it.
17. **Feet from the side** (turn 90, 270): a second sole line below the foot. One foot, one outline.

## Movement and hanging head
18. **The pull** (`pulls`): over the two seconds shoulders and arms hardly move. At full lean the shoulders come 45 px down towards the hands and the elbows bend outwards by about 40 px; belt and knees stay, the hands stay on the points they are given.
19. The ribbon now runs stiffly across her chest. It leaves the collar at the side, lies over the shoulder and falls straight down from its edge; the head hangs below, beside the upper arm, crown at shoulder height.

Finished when all nineteen are visibly done and `node shoot.mjs check` passes. Look at `nell`, `turn`, `reach`, `pulls` and `shadow` once after the change, repair what is still wrong, and stop there. Then name in one line each what is left.
