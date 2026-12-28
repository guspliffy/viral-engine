# Jack's head, second pass: hair and sleeping face, one go + one round of corrections: OWN `tools/svg2d/lib/legend-gr-jack2.mjs`
**Why:** beside Nell's hair his looks like straw: flat, straight strips with torn ends, a cap round the head. In the painting it is soft, wavy, tousled hair in 30 to 40 clear locks. Everything about the FRONT face (features, mouth, stubble, all expressions, moods, every call and export) stays.
**Look at:** `design/jack/head-ruler.jpg` (left the painting, right yours, film pixels: yellow x, blue y), `design/ref/s2-cast.jpg` (front), `design/ref/k7-body.jpg`, `design/ref/k9-last.jpg`.
**Use:** `lock(c, nodes, seed, tone, edge, lit, grade)` in `tools/svg2d/lib/legend-gr-nell/tress.mjs` (lines 1 to 52 and the function): it draws one lock with thickness, outline and drawn lines inside, as in Nell's hair. Read how nell-hair.mjs calls it. Import it, don't copy it, don't change her files.
## Hair
1. Your guide points on the skull (at3) stay the base, so that it turns right from every side; every lock becomes one `lock` along 5 to 7 nodes in an S curve (sideways swing 8 to 14 % of its length), 16 to 30 px wide at k 443, thickest in the middle, thin bent tip.
2. Number: 7 locks on top from the parting to his right, 5 to his left, 8 each side down to the ear, 9 at the back to the nape. Colours: light #7a4938, middle #522d29, dark #2c1917, between the locks nearly black #1a1016. No cap outline: the outline of the head is the outline of the locks, bumpy, with 6 to 8 tips that stand out 10 to 30 px.
3. Asleep in shot 1, points in the painting: parting 205,722. Forelock from there up over 225,690 and 290,700, falls right over the temple to 345,745. A second lock from the parting down in front of the forehead: 195,760 · 213,800 · 185,870 · 173,918 (thin tip on the skin). Top of the hair 230,677. Left outline 160,700 · 100,755 · 60,790 · 25,805 (tip) · 45,850 · 60,930 · 70,1000 · 95,1060 · 130,1100 · 200,1140. Lock in front of the ear: 155,950 · 185,980 · 212,982 (tip) and 160,975 · 195,1010 · 220,1028 (tip).
4. From the front (s2-cast): parting a little left of the middle, forelock to his left, ears half free, ends curl outwards at the nape.
## Sleeping face (yaw 35, pitch -15 and beyond)
5. Lids fully shut: ONE line, bent downwards, thin at both ends, 8 at the thickest: 203,926 over 245,912 to 276,885; the other 327,861 over 358,859 to 386,850. Above it only the soft fold of the socket. Now they look like slits he peeps through.
6. Nose shorter and softer: 303,828 · 310,852 · 340,876 · 378,897 · tip down to 375,922; nostril one small tick 345,932 to 357,917. No second line under it.
7. Head further back: the chin is the furthest point at 450,1025, the jaw runs from the ear 228,1052 · 262,1083 · 330,1071 · 447,1035. Below it one sees the underside of the jaw as a dark, finely hatched wedge down to 385,1118. For that let pitch work down to -30 without a break.
8. Ear 95 wide and 62 high, lying back, middle 180,1040.
9. Outline of the jaw 5 px, never the thick black band as now.
**Sheet:** asleep beside the painting at the same size · front warm beside s2-cast · yaw -90 -45 45 90 135 180 · fear and "looks up" beside k7 and k9 · everything once at k 443 and once at k 190. `purecheck` and `headcheck`. Under 130 KB at k 443, fewer inner lines below k 220.

# HEAD-2: hair from big clumps, the ear, fear. ONE edit, one look: OWN legend-gr-jack2.mjs and its proof
Closed eyes, sleeping nose and jaw are accepted and stay. The hair was my mistake: "30 to 40 locks, 16 to 30 px wide" gives straw. The painting (s2-cast.jpg) has about 14 BIG soft clumps that one sees, each 40 to 75 px wide at k 443, with only two or three lines inside and a bent, pointed tip.
1. **Hair:** `design/jack/hair-recipe.txt` holds it, tried out: clumps as points [x, y, z, width] in head heights, put through `env.P3`, so they turn right from every side; drawn as one shape with a dark lower band, a light upper band and lines. `design/jack/hair-target.jpg` shows how it must look in the nine views. Build it in instead of HAIR_SPECS, lockPts3D and jackHair and delete what is no longer used, tress.mjs too. Then make it better where you see it: tips lie on the head, not on the brow; from behind the nape has uneven tips; the sideburn ends in the stubble.
2. **Smaller code:** the recipe gives 150 KB at k 443 and 100 KB at k 190. Edges as one smooth curve through every second point, whole numbers: at most 100 KB and 55 KB. Below k 220 one line per clump.
3. **Moods:** warm and morning hair is browner than now: middle #4a2c22, light #6f4a38, dark #22130f. tv stays. In tv light a rim #8eb0d8, 3 px, only on the outline of the clumps on the side of the light.
4. **Ear:** your new ear never appears: EAR_BLOCK_RE looks for ids like "s6", the real ones are "brs6"; the jaw shadow replacement has the same fault. Don't repair the pattern: with cast.ear near 0 the old ear disappears (cut its left-over dot at the ear too), draw the far ear right after `<!--jm-->` and the near one right after `<!--jf-->`. As in the target picture.
5. **Fear as painted** (k 443): screaming: each eye 82 wide and 56 high, iris only 22 wide (#8d8078, pupil 7) in the middle of the white; mouth 110 wide and 115 high, upper teeth one strip 18 high, tongue #b5524c below. frightened: eyes 78 by 62, iris 26, mouth 65 by 35 with upper teeth. Brows steep: inner ends 30 higher than the outer ones.
6. **Nose** in fear and looking up as short as asleep: 75 from the root to the tip, not a line of 130.
7. **Throat wedge** under the chin: draw it only when asked with `throat: true`; the body brings its own neck.
**Sheet:** the nine views of the target beside the target, screaming and frightened beside k7 and k9, once more at k 190. `purecheck`, `headcheck`.

# HEAD-3: the frightened face lives. ONE edit, one look: OWN legend-gr-jack2.mjs and its proof
Hair, ears, sizes, sleeping face are accepted and stay letter for letter.
1. **Talking in fear:** `talk` 0 to 1 opens the drawn mouth of "frightened" from 14 to 60 high (k 443), a little narrower when wide, lower lip and chin go with it; upper teeth one soft strip, no tooth-like tip. "screaming": `talk` moves its height between 85 and 120. Mouth 0 to 1 without a jump.
2. **Blink in fear:** `blink` 0 to 1 lowers the upper lid as a skin-coloured shape with its dark edge over the white; soft in between, no jump at .95.
3. **From "warm" to "frightened" / "screaming"** in between values: eyes grow, iris shrinks and gets paler, brows and mouth move evenly from 0 to 1. One set of eyes, one mouth, drawn from numbers that run between the two; not two sets that are swapped.
4. **Remove, don't hide:** the old eyes and mouth that are moved up by 2 k (brown specks two head heights above him, in "asleep" too) are not drawn at all.
5. **Shape of the eyes in fear:** now a hexagon with corners. Painted: a soft almond, upper edge a bold dark arch (7 px, thin at both ends), lower edge thin, a violet-brown shade in the socket above (#8a5a5c, .35).
6. **Nose in fear:** line from the brow stops in the middle; below it only the tip: a soft turned-up curve 36 wide with two small nostril ticks, as in k7 and k9.
7. **Blue rim lines** on the hair lie ON the outline of a clump, never loose beside it (at the right side in tv light they float).
**Sheet:** frightened talk 0, .3, .6, 1 · blink 0, .4, .7, 1 · warm to frightened 0, .25, .5, .75, 1 · beside k7 and k9 · all once at k 190. `purecheck`, `headcheck`.
