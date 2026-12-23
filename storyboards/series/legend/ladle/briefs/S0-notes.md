# Director's notes on the designers' sheets (23 Dec 2026). Read after S0-scenes.md; where they differ, THIS wins.
Verdict: the drowned, the well, the tower, boat, sea, beach, inserts and faces are right and near the keys. Frame 0 is the bar for the whole film. Colours: I took Nami's jacket and the dead robes down to worn, washed blues (FY.M); do not brighten them.
1. **FRAME 0 (SA, first job):** Nami is the weak piece beside key-I1. FM.kneelLadle seen from above shows two big blue balls (knees) and thin forearms that cross her; the ring's hands lie on her. Make it the key: she sits on her heels turned three-quarter, small (head k about 165-175), ONE bare foot and the dark trousers showing under the jacket, patches readable, both sleeves and hands on the ladle in front of her chest, black hair, frightened eyes up at us; a palm's width of AIR between every dead fingertip and her (shot 1), a finger's width in 3b. If the 3D base cannot give it, draw this one pose by hand in your scene file (own curves over the key, joints overlapping, breath + eyes + sleeves moving) and keep the base for all others. The cord hand (right middle) shows half its cord.
2. **PALMS (SB: 16, 17, 18, 19b):** the hands stand upright like high fives or waving. They must ASK: tilted back 35-55 degrees, palm up, lobes slightly curled, like begging bowls (`askLow`, natural ang about -48; mixed left and right), nobody waves. Same for the father's hand in 17 after it has turned over, and for Nami's small hand beside his in 16 (it shows its cord, back of the hand or palm half to us, not a wave). Fix inside fy-inserts.mjs palms(); keep its times.
3. The field in LAST (SC) the same: tilted palms like key-I7, and in 35 the middle lane is FILLED before the camera gets there.
4. Two people in one picture (12, 27, 29, 33, 17, 30): put each finding of limbgate on a 290 px crop and look. No arm through a body, no hand floating beside what it holds, no head cut into a shoulder.
5. Rim light sits only on the heads in P's figures: in RAIL / LISTEN / WAIT give shoulders and arms a rim too where the figure sinks into the dark.
6. The fall of the father (29) reads as sinking, not falling: he must tip BACKWARDS first (12-16 frames, ladle pressed to his chest, face to her until the water is over it), then closeSea's foam. The bail cup may leave the frame for at most 4 frames.
7. The hug (12): Grandpa kneels, her crying face shows over his shoulder; `aimCam` with yaw -130 for HIS head is P's tested value.
8. Water always moves, also in stills of a face: at least glints or drops. Faces on a phone in daylight: lamp light on the face, eyes the brightest thing.
9. FP.KNOCKS / FP.SCOOPS are the contract with the mix: touch the wood / dip the cup in exactly that frame. A move that needs another time: change the number THERE and say so.
10. Voices L04, L08, L18, L22, L28 will be replaced by better takes with other lengths: hang every move on x.t0, x.t1, x.cues, x.word(), LINE.Lxx.voEnd, never on a film time, and let shot ends breathe (idle life goes on).

## STATE (true in every frame of the shot)
| shots | water in the boat (FP.WATER) | who | good ladle | old ladle | the dead | father's hand | light |
|---|---|---|---|---|---|---|---|
| 1, 3 | dry | Nami alone, kneels, dry | in her arms | under the bench, not seen | ask, never touch; 3b almost at her knees | in the ring, right middle, cord HALF hidden (1), full (3) | lamp |
| 2a, 2b | dry / under water | Nami's profile / nobody | edge of the picture | - | one face rises, all below | - | lamp / under |
| 4, 5 | dry | Nami | in her LEFT arm; 4b her right fist on the handle, HER cord | - | open hands at the edge | 5: big, cord FULL, a palm from her back; she looks the other way | lamp, sea rim |
| 6, 7 | dry | Nami kneels at the edge, knocks with the RIGHT fist (her cord) | left arm | - | 6 ask; 7 all heads to her in ONE frame | 7: behind her, closes slowly | lamp -> sea |
| 8 | - | Grandpa swims | - | - | palms turn to him as he passes, never touch | - | sea |
| 9 | dry; 9b one dark bead in the crack | Grandpa lands wet; Nami small behind | Nami | - | back off a little | - | lamp |
| 10, 11 | dry boards, thread of water nobody sees | both | Nami | 10a whole, 10a hit: NO bottom; 10c thrown; 11 held by eight dead hands | snatch the old one, busy | 11: pushed under at the right | lamp |
| 12 | thin film | both, hug | on the bench beside them (or in her hand behind his back) | with the dead | far, busy with the old ladle | - | lamp, warmest picture of the film so far |
| 13 | film -> toes | both | Nami | with the dead | - | - | lamp |
| 14 | knees | a Grandpa at the plank · b Nami bails · c nobody at the oar | b in her hands | with the dead | c far | c beside the oar: grey FIST, cord, closed | a, b lamp, c sea |
| 15 | knees | Nami; Grandpa stays at the plank (not seen) | high, full, pouring | falls into the sea in 15b | all turn at once, palms open | not to be seen | lamp -> sea -> under |
| 16-18 | 17: his chest (he sits at the plank and cannot leave) | Nami's small hand; Grandpa in 17 | her other hand, not seen | sunk | a field of asking hands | comes up out of the middle; 17 turns over; 18 closes and knocks | lamp |
| 19 | chest | Grandpa very big, wet, tears | - | - | 19b the asking hands close to fists, more and more | among them, not marked | lamp / sea |
| 20 | waist | two hands | her hand -> HIS hand | - | away | takes it, sinks with it | lamp |
| 21 | waist | Nami alone in the middle, small | gone | - | gone: flat mirror | - | dark, lamp small |
| 22 | waist | Nami | up out of the water, full, a dozen hands on it; the wall falls | - | from now on they GRAB; 22b hands on the rim press it under | - | dark -> sea |
| 23 | - | - | many grey hands on the handle, his closes | - | pull | cord FULL | sea |
| 24 | waist | Nami at the oar (looks at the arm), Grandpa's back against the plank | in his hand, one shining arc per scoop | - | press the rim under | the arm from the right | lamp |
| 25 | waist, falling | a Grandpa · b the father's arm bails · c Nami rows | b | - | hang on his arm | b | lamp |
| 26 | waist -> ankles | a father's face, mouth SHUT, pinpoints on her · c Nami | a, he bails | - | on his arm, sleeve, neck, every scoop more | a | sea / lamp |
| 27 | surf | Nami in the surf, right hand out; father kneels in the water, free hand (cord) out; ONE finger's width missing, they never touch | low in his near hand | - | not seen until 28 | cord FULL | lamp |
| 28 | surf | a father, a hundred hands · b the village's boats · c Grandpa understands, nods | he cannot lift it | - | on the ladle, his arm, his neck | his | the warmth goes out |
| 29 | surf | father presses the ladle to his chest with both arms as she did in 1, falls backwards; Nami's hand still out | on his chest | - | with him | on his chest | sea |
| 30 | surf | Nami and Grandpa side by side, still | under water | - | none | - | lantern goes out |
| 31-33 | wet sand | Nami, damp hair, dry sleeves; Grandpa 33 | NO bottom, his cord knotted round the handle | - | none; 33: after she stops, she sees them (not shown) | - | dawn |
| 34, 35 | surf | Nami from behind; Grandpa not in the picture | in her right hand, broken, his cord on it | - | the field, open, empty, all alike, NO cord anywhere in it | cannot be told | dawn |
Nami's own cord is on her RIGHT wrist in every shot.
