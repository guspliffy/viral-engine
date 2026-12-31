DESIGN: FIX 15

Fresh creative director, 23 Dec 2026. 11 BLOCKING, 4 LATER. The number is the priority, the groups are the owners.
Judged from the sheets plus eight frames put together from the finished parts (BED, 26, RISE, UNDER, TWO, DEAL, OVER, MORNING), beside the keys. "Tested" = I rendered the change; all other numbers are measured off the keys (x 1.4286) or read from the code, not rendered.
**Already at the bar, don't touch:** the closed face big (4a) and in profile (9a), the eyes, the ears, the ribs and legs of "stand", the head turn, Pa's face from the front and side, the cabin's wood, hearth and windows, props, the hounds.

## IT (tailypo*.mjs)
**2. BLOCKING. `tailypo.mjs` POSES.behind (frame 0) against key-I1.** Behind the head there is no back to read: `shoulder` is a closed egg with its own outline stuck on the arm, the ribs are hidden, the knees read as bat wings.
- `shoulder`: no closed ink, no orange line round it; ink only on the outer edge K(604,340) to K(622,446), fill = the tone of the arm, so it flows into the arm.
- Ribs right of the head, between K(500,330) and K(636,540): 7 clear arcs, each 0.035 hh wide, bone tone M.furL on M.furD, orange line on the outer third only. Draw them after `knees`.
- `knees`: half widths [0.24, 0.13, 0.12] -> [0.17, 0.12, 0.10], round kneecap, tufts 8 -> 3; right knee top stays at K(716,424).
- Spine: 11 combs -> 8, h 0.17 -> 0.12, smaller toward the neck.

**3. BLOCKING. `tailypo-fur.mjs` limb / needle / rim and `tailypo.mjs` cuffed (every shot with an arm) against I1, I9.** The arms look like stacked sausages: saw-tooth fur on both edges, a dark cuff like a sleeve at each wrist, the blue line in dashes, bright green "V" signs.
- Needles: at most 2 on the whole figure, none on arms and legs; the two halves open 12 deg at most, 0.26 hh long, colour #5f5a34 instead of #8a8a3e.
- Fur on limbs: smooth sinewy edge (fur 0.015 hh); clumps of 0.06-0.09 hh only within 0.25 hh of elbow, wrist and shoulder.
- Wrist: no ink across the joint; palm and forearm the same tone, forearm end 0.075 hh, hand root 0.08 hh.
- Light line: one unbroken line per limb piece, 0.018 hh, thinning at both ends (gap 0, dash 0).

**6. BLOCKING. `tailypo.mjs` itHead, ROWS + mouth against creature-ref (lower picture) and I1.** Mouth and chin are one square block: from the front it reads as an ape, not as a skull.
- ROWS half widths: y 0.38: 0.222 -> 0.195; 0.43: 0.18 -> 0.135; 0.475: 0.122 -> 0.085; 0.5: 0.07 -> 0.045. Mouth width (hw 0.226) stays.
- Take out the chin plate (patch at y 0.375-0.48, FL) and the lower-lip line; keep one short crease at y 0.40.
- Wrinkles under the eyes: 9 -> 4 per eye. No white glint in the eyes (the keys have none): only yellow and the pinpoint.

**5. BLOCKING. `tailypo-tail.mjs` tail, mode "strip" (26, 28a, 29) against key-I8.** It starts as a black box with a cut end ON the quilt and bends in facets, like a burnt sleeve. It must be a soft S that comes out from UNDER the quilt.
- Resample to at least 40 points, no bend above 12 deg per step. Fur clumps 0.35-0.5 w, leaning toward the tip on both edges; two brown-black tones and 10-14 fine hairs, no large flat blue planes.
- UNDER points: [700,660] [880,730] [890,930] [800,1140] [760,1300], w 70; the last 25 % thins to a point. The first 70 px lie under a lip of quilt (CABIN draws it, item 4).
- Shot 26: PL's strip is only 178 px long and vanishes under her hand. Use [860,1370] [770,1440] [640,1470] [520,1540] [450,1640], w 46, her hand at 35 % of it.

**8. BLOCKING. `tailypo.mjs` POSES.under against key-I8.** The fist sits below the rail and hides the end of the tail; the forearm is a dotted right angle.
- Hold at (800,1140), on the wood of the rail. The three lobes lie ACROSS the tail from the right, 45 px apart, claws pointing left; thumb behind; 150 px of tail hang free below the fist.
- Forearm: two unbroken thin lines (#6d6a80, 4 px), elbow at (880,1640), the upper arm runs out to the left and fades by x 500.
- Head: x 458, y 1470, k 380 (now 1372, 430), so both ear tips are inside the black.

**12. LATER. Three single shots, hide or patch.**
- 7 `hangOver`: the neck grows out of its mouth. End it at the back of the skull (local y -0.05, z -0.42), draw it behind the head, coming from the top right.
- 22a `jump`: frog legs and a ball for a belly. From u 0.5 on no legs at all; the body ends in black below the ribs.
- 23a `lookBack`: loose scraps at the neck; one closed neck shape, 0.17 hh half width, stump lit by the orange line.

## PEOPLE (tp-heads / base/people/tailypo / tp-people)
**7. BLOCKING. `tp-people.mjs` hugArm, quiltUp, frozen against I1, I8.** In bed her sleeves are cut off: a loose forearm lies on the quilt with no shoulder (1, 26), a stump hangs under her right fist (29).
- hugArm: the WHOLE near arm over the turned-back sheet, one shape: shoulder (320,1250), elbow (330,1400), hand on its fur at (690,1330), sleeve 110 px wide. Head roll 8 -> 14, shoulders 0.15 hh lower, no bare neck to be seen.
- quiltUp: right elbow at (560,640), drawn in `back`; in `hands` only fist + 40 px of cuff. Left: sleeve unbroken from the shoulder (300,500).
- frozen: the curl line in the fists looks like an ear; cut it to 40 % of its length.

**9. BLOCKING. `tp-heads.mjs` adaHead (cap, hairF, wisps) against I1, I8.** Her hair is a smooth helmet with a thick closed outline and four stuck-on leaves; the plaits hang from nowhere.
- Silhouette: cap half width 0.49 -> 0.45; break the outline with 7-9 soft locks (0.05-0.09 hh, bent downward) instead of the leaf spikes; one tuft at the crown.
- 10-12 thin strands from the parting to the ears (#643a2a, 0.008 hh), 3 light ones (#c8844a). Near ear visible up to yaw 30.
- Plait root right behind the ear at (+-0.36, 0.22), hidden under the hair edge; first knot 0.10 hh wide.
- Eyes: iris 0.049 -> 0.060; whites only in fear.

**10. BLOCKING. Backs of heads + her collar (5a, 5b, 19b) against I9.** Ada's back head is a basketball (`backPart` + cross lines); Pa's hair ends in a zigzag over a bare neck; her collar is a white bib.
- Ada from behind: strands run DOWN from the parting to the two plaits, no cross lines.
- `paHead`: hair down to y 0.52 hh with 5-6 uneven locks, neck visible 0.08 hh at most; the beard edge joins the sideburn. PL.RISE pa yaw 165 -> 150, so ear, cheek and beard show as in the key.
- `makeAda` collar: depth 0.17 -> 0.09, two small round flaps, one button, gap lines half as thick, tone #f3e6c4 instead of near white.

**13. LATER. 7 bowlUp:** the nightshirt ends in a flat edge at y 1850 above the floor; give her the lap, skirt and stool of lapBowl, down past y 1980. **25a kneelDogs:** Pa stands. Sit him on his heels: ground y 1640, thighs toward us, knees at x 420 and 660.

## CABIN (legend-tp-cabin.mjs)
**1. BLOCKING. `lightOver` / R.light over the creature, against I1, I9 and "coal black in every mood".** The screen veil turns it lilac grey: forehead #484553, key #2c2a37. Tested without R.light: #2a2738, and quilt and fire glow again as in the key.
- Give R.light in two parts: `glow` (the two screen lights) goes under creature, people and dogs, right after R.back and R.mid; `vig` (dark corners) stays on top. If something must stay on top: at most 0.05 opacity.
- Scene writers: the new order goes into the header.

**4. BLOCKING. `under()` + PL.VIEWS.UNDER.bedEdge against key-I8 (last picture).** The bed is squeezed into a strip: quilt about 300 px high, key about 600; so tail and hand have no room.
- PL (director): bedEdge yL 890 -> 1040, yR 1090 -> 1250. (Key: 1171 / 1393; not that low, the eyes must stay above the TikTok text.)
- Quilt: upper edge stays, lower edge `bt` + 150, nv 3 -> 4, two folds that run from her fists to the hem.
- A quilt hump at (770,680), 190 px wide; its near edge as a separate `at.tailLip`, drawn OVER the first 70 px of the tail.

**14. LATER. Colour. BED:** the quilt is blue and busy (middle tone #384071 without the veil, key #8c6031). Of the first 14 patches 9 in red, ochre, orange, at most 2 blue and 1 cream; pattern on every third patch only. Same patches in shot 26. **RISE:** left half and roof cooler, #3a2f5a multiply 30 %, so the fire on the right is the only warm place.

## DOGS + PROPS (tp-dogs / legend-tp-props)
**11. BLOCKING. Calico in frame 0, PL.VIEWS.BED.dogs.calico against I1.** With the plan's numbers the creature's forearm covers his face and he stands across the door frame. The real dog is the whole joke of frame 0. Tested: `x 150, y 806, k 4.0, yaw 12, lookYaw 20` = whole dog free in the door, bigger than in the key. Tail 20 % shorter, so it stays below y 560.

**15. LATER. `tp-dogs.mjs`.** From the front (15c, 25b, 27) white triangles stick out beside the jaw (`ruff`): tuck them in to 0.5 of their length; the hindquarters stand behind him like a grey shell: 15 % narrower, one tone darker. Mouth in "stop": a flat line, not a sad arch. 25a: h1 x 270 -> 120, h2 x 820 -> 960, both y 1560, own shadows on the snow; now both heads vanish behind Pa's.
