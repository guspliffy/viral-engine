# He is already home: design check (D1, 24 Dec 2026, fresh eyes; fixes done in the same run)
Pictures: `proof/frames.mjs`, sheets `design-check-1..4.jpg`. BLOCKING = fixed in the owners' files or in the frame; composers copy the frame functions. LATER = the composer's to try, no part has to change.

| # | | shot | what was wrong | how it is now |
|---|---|---|---|---|
| 1 | BLOCKING, fixed | 34 | the key arm small, half behind the skull; lock not readable | plan REVEAL `cam { z .92, dx -55, dy 130 }`; boot `.9 k` (planted 1.1) comes from above, beside the head, toe on the key bow; `lockK 170`, lit planks + `R.lockLight` from u .7 (never while a body stands before the door) |
| 2 | BLOCKING, fixed | 34 | face even, a little comic (straight moustache, even lip, round eyes) | thingHead: torn edge, one eye 1.2 lower and larger, jaw pulled askew, ragged moustache, long folds, dark half `.92` |
| 3 | BLOCKING, fixed | 34 | Mother's head at the jaw, Nils hidden by the arm | Mother + Astrid kneel below the lock (k 136 / 122), arm between them and Nils, Nils's hand at the nail |
| 4 | BLOCKING, fixed | 33, 34 | sweater dots, coat too dark, trouser leg plain | LEGS dots x 1.75 apart, gain 1.3; two slits with splinters in the trouser leg |
| 5 | BLOCKING, fixed | 33 | Nils covered one of the two legs | Nils x 250 k 300, legs free at the right |
| 6 | BLOCKING, fixed | 28 | the backward boot lost behind Nils | two `VT.wrongFoot` (u 0 left, u 1 right) below the hem, Astrid x 440, Nils x 879 |
| 7 | BLOCKING, fixed | 1, 5, 10C | Mother's arm over Nils's face; hands on top of the candle | hands BEFORE `R.things`; Mother's hands before Nils |
| 8 | BLOCKING, fixed | 3, 30, 32 | Dad's and Astrid's arms tangled; Astrid with hands on hips | Dad's right arm under the table (`over: false`); `arms(as)` = her arms round him |
| 9 | BLOCKING, fixed | 7A, 12B, 30 | bodies ended in the air | legs on |
| 10 | BLOCKING, fixed | 22, 23, 30, 32 | icicles at the lips read as fangs; a grey fist in the long cuffs | icicles only at the end of the moustache; inside of the cuff is black |
| 11 | BLOCKING, fixed | 21, 24B | outside boots hidden by his; key not seen | `gap.at` between his feet, stance 3.3; key in her hand, his arm above it |
| 12 | BLOCKING, fixed | 23, 11A | Dad outside too dark, snow on his eyes; prints dim, at the edge | mood "door" + lantern light + `skip`; prints x 856, k 205, darker |
| 13 | BLOCKING, fixed | all | grain was 69 KB a frame and invisible (opacity 0) | two paths, about 9 KB, opacity .07; `lite: true` for small people |
| 14 | LATER | 19, 25 | 19: her raised hand can read as a wave; 25: his hand reads as hand on heart | 19: head 40 px nearer to the wood, hand lower (y 1100). 25: push in, hand toward the lower left, x 480 y 1560 |
| 15 | LATER | 1, 27A, 34 | 1: the light in the gap is paler than in the painting, small notch in Astrid's sleeve; 27A: Dad's face blue; 34: about .1 s over 700 KB (u .7, two heads fade) | 1: push toward the gap helps; 27A: more kitchen light on the faces; 34: accept |

Whole figures: k = `PP.fitK(who, headY, floorY)` (`stand()` in frames.mjs), never the plan's k.
Not judged: sound, and motion outside 33 / 34 (looked at in 7 and 21 steps).
