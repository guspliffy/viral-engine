# Director's notes on the designers' sheets (24 Dec 2026) = the one design check. Read after S0-scenes.md; where they differ, THIS wins.
Verdict: the snake is strong and dangerous, hall, farm, beach and the red wave are right, the people are warm and clean. **BLOCKING: fix these first (the composer named owns it), before you detail anything:**
1. **LAST (SC): Egle's right hand in the foam must be the open FLAT hand** (palm down, three lobes, thumb): it reads as a fist now; and the girl lands at 911, 573 instead of 800, 700. Redo this one pose (girlAt, girlYaw, the hand by `flatHand` laid over the wrist) until both hands read in one look.
2. **CALL (SC): her hand lands at 595, 1479, the plan and the foam say 705, 1560.** Bring the person there (or correct EP.VIEWS.CALL.hand AND the foam's start in the same commit). The foam must run round HER fingers. Same place for the eldest.
3. **HUG (SA): the girl covers his snout and eye.** His black eye, his jaw's half-moon AND the half-moon behind her ear must all be free and readable. Move her to the left / lower, head beside the snout tip, arms round the tip only.
4. **NEST (SA) frame 0:** measure the mean luminance (>= 25 %, dead black under 30 % of the frame). If too dark: amber light from above left on the coils' upper edges, more hall between the coils at the top. The four faces are the lightest warm spots of the picture.
5. **TABLE (SB): twelve men are 532 KB.** Far seats (k < 60) = `far: true, covered: true`, repeated bodies as <symbol>/<use>, the whole frame under 700 KB. In 13 the standing men hide the scythes: the blades must stand clear above their heads.
Then in your own scenes: RISE: the fifth rider hangs at the frame's edge, move all in. ROOF: the seam between skull and neck shows from behind: hide it with weed / crown shadow / a head of a child. The snake's own `froth` looks like clouds beside F's foam: use F.churn at every waterline and leave froth out. Mist + flat: he needs the ice rim ({ side: 1, col: EG.E.rimIce, a: .9 }) or he melts into the sea. Far snake in CALL/DUNE = between shore back and mid. WALK: the mist may be thicker behind the fourth man. HAND red: from close the edge heaps look like berries: smaller bubbles, more lace there. BED insert is bare: fold shadows, moonlight edge, a bit of straw. The oven's glow in TABLE is yellow, never orange-red. EMBRACE 14: check the arms of both on a 290 px crop.
General: two people in one picture (2, 8, 10, 14, 20, 34): no arm through a body, no hand floating beside what it holds. Rim light on shoulders and arms too, not only heads. The young brother and the eldest must be told apart at once (hat / white beard).

## STATE (true in every frame of the shot)
| shots | who | Egle wears | the girl's right hand | scythes | light |
|---|---|---|---|---|---|
| 1-2 | snake, four children in nightshirts under a yellow blanket | - | still | - | hall |
| 3-6 | snake, Egle, children (day clothes from 4 on) | blouse, green checked skirt, headcloth, amber beads | still | - | hall |
| 7-9, 10-11 | all six; a brother on the dune (9c) | the same, hem wet | still | his in the sand | gold |
| 12 | the young brother; far: snake + family | - | still | one | gold |
| 13-15 | Egle, four children, twelve brothers | the same, dry | still | twelve on twelve hooks | warm |
| 16-19 | children in long shirts, hair down; brothers in shirt sleeves | sleeps, not there | 19: not shown / behind her | on the hooks behind them | night, lamp |
| 20 | Egle + four in bed | night shirt, plait | TREMBLES from here on, always when visible | - | moon |
| 21 | nobody | - | - | none: twelve empty hooks | night, blue door |
| 22-26 | twelve brothers; snake | - | - | twelve; 26 rise only in the mirror, clean | mist |
| 27-29 | Egle, girl, eldest (white bandage, clean, no spot), young, others behind; sleeves wet to the elbow | the same as 13; 27-28 bare head, 29 ties the cloth | trembles (28 spoon) | eleven wet ones; the twelfth hook EMPTY | sun |
| 30-34 | Egle, four children; no snake, no brother | headcloth on (30 may slip back) | trembles | - | flat, then red |
The oldest boy looks guilty from 20 on too (eyes down). No blade ever touches anything; no blood on anything; the red is foam only.
