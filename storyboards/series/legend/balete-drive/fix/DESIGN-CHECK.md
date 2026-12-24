# Design check: Only in the mirror (23 Dec 2026, fresh creative-director). Frames: `proof/combo.mjs`, sheets `combo-a-v4` `combo-b-v4` `combo-c-v4` `combo-keys-v4`
Judged beside keys I1, I5, I7, I9, I10. Level with the keys: the taxi, his face, the phone, the shoe, 9 and 10 (her best frames). DONE = changed in the lib and looked at again.

1. **28, his arm** folded back to his own shoulder and ended in a fist. DONE: `bd-driver.mjs` pose behind (forearm from the lower edge, open hand), plan HAND: driver 120/846 k 540, woman 790/575 k 210, reach 632/1392. `rootHand("give")` thicker, darker, with elbow and hair roots, split in `arm` (behind her, sleeve covers it) and `hand` (over his hand). 16-frame strip clean. A4, A4.5. BLOCKING, fixed.
2. **24, red tail-light pools beside her on the road read as blood.** DONE: `legend-bd-out.mjs` PAST_BEHIND, #ff4a34 at .75 -> amber #e8a24a at .34, half as big. NEW. BLOCKING, fixed.
3. **1, 2, 9, 15, 31, her dark half was lost** at phone size. DONE: `bd-lady-face.mjs` black .8 -> .56, ice rim 7.5 -> 11, brow / cheek / mouth edges .13-.42 -> .42-.6, eye dim .28 -> .16. A8. BLOCKING, fixed.
4. **31, the beam did not start at her eye.** DONE: `inside(... { eye: [x, y] })` in `legend-bd-taxi.mjs`, used in `frontIn({ who: "both" })`. A8. BLOCKING, fixed.
5. **1 and 31, cake and crown cut in half** by the left edge. DONE: cakeSmall 4/1812/330 -> 122/1800/226 (same in both, twin kept). A3 Edges. BLOCKING, fixed.
6. **19, he was a second big face.** DONE: plan REAR driver 1300/900 k 980: ear, jaw, neck, collar. A3. BLOCKING, fixed.
7. **6, microphone hidden** in the fist at the frame edge. DONE: plan PROFILE driver 580/960 k 620, grip .6 -> .52 k; draw it with `gripAng + 90, k: 1.7` (see `profile()`). A2. BLOCKING, fixed.
8. **14, 15, her wave was a fist at the collar.** DONE: `bd-women.mjs` behindHim: open hand beside her cheek; plan SMALL woman 368/940, PHONE woman 434/1412 (closer behind him). Empty roof of SMALL got a lamp and seam. A4.5, A3.
9. **Hanging roots read as hair.** DONE: `bd-lady.mjs` 13 -> 11 per side, thin ones 14-24 wide instead of 9-18, more knots; `cur` #4a382c. **25, 29 too dark.** DONE: curtain lifted, cold street light added (25: L27 -> L30; 29 now L25). A8.
10. **22, flat pale triangle at the left edge, royal blue puddles.** DONE: third lane mark removed, puddles mixed 45 % with road. **12, three presses read as pleats.** DONE: shorter, deeper dents. NEW.
11. **14/15 PHONE 784 KB, 9 MIRROR behind 725 KB** (limit 700). Fix: in `combo.mjs` phone() pass `world: { rain: 0.4 }`; in mirror("behind") give ladyHead `near: 0.6`. COMMON, Size. LATER.
12. **22, his face is a dark spot** (k 124). Fix in the scene: `him: { headPitch: 14, rim: E.rimWarm }`. A1. LATER.
13. **Outside is bluer than keys I7 / I10** (green-black). Fix: `legend-bd-look.mjs` road: sky2 #22466a -> #1f4452, sky #0f2036 -> #0e2230. Director's choice. A8. LATER.
14. **28, big yellow drops lie on his face and on the two hands.** Fix: `world: { skip: [face box, hand box 520-740 / 1280-1520] }`. **26, root fingers sink into the dark door:** yellow rim, `V.POV.fingers` y 1050 -> 980. B1. LATER.
15. **25, only a strip of her is seen.** Fix: plan REVEAL eye x 850 -> 810, so the lamp and the torn mouth clear the right roots; **31, her root arm round him hardly shows:** him y 486 -> 470. A1. LATER.

Not checked: limb gates, sound. Motion looked at only for 28 (give), 15 (wave), 6 (mic). Fixes 11-15 are proposals, not tried.
DESIGN: PASS (7 blocking found and fixed, 5 LATER open)
