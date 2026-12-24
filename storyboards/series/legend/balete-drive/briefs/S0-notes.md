# Director's notes on the combined design sheets (23 Dec 2026). Read after S0-scenes.md; where they differ, THIS wins
Verdict: the combined frames are very good. Frame 0 is the bar for the whole film. Keep that finish, add life.
1. PHONE frames: `world: { rain: 0.4 }` (784 KB otherwise). MIRROR `behind`: ladyHead `near: 0.6` (725 KB otherwise).
2. 22: his face was dark: `him: { headPitch: 14, rim: E.rimWarm }`.
3. OUT colour: road sky one step greener so it sits with the taxi: sky2 #22466a -> #1f4452, sky #0f2036 -> #0e2230. SA does it once in legend-bd-look.mjs as the first thing and commits.
4. 28: no hanging drop over face or hands: `world: { skip: [face box, hand box 520-740 / 1280-1520] }`. The girl's elbow at the lower edge once showed a small jump in its shading: look at it at 12 fps.
5. 26: the root fingers must not sink into the dark door: yellow rim, POV fingers y 1050 -> 980.
6. 25: more of her: REVEAL eye x 850 -> 810. 31: her arm round him must read: him y 486 -> 470.
7. FRONT_IN's yellow beam is already in `R.light`: never also draw ladyGlass().light.
8. Towel: the set draws it before `pull` and after `towel`. 21: way 0, right lamp "dead", dent linear 0..1 over x.cues.dentFrom..dentTo.
9. 17a the girl is WORRIED, not crying. 30 she is puzzled, then the smile starts.
10. Shot 1 at t = 0 is also the video's first frame on the platform: finished, bright, nothing half faded in. Shot 31 must be recognisable as the same picture within half a second.
11. Life, never still pictures: every living person breathes, blinks, sways with the car, his sweat, hanging garland and towel swing with the road, rain and wiper on BP.WIPE(t). The lady does the opposite: dead still, only roots creep.
12. Rhythm: a move starts within the first 0.2 s of a shot; no shot opens on a frozen second.
13. Two people or hands crossing (28, 31, 24, 11): look at those frames at 12 fps with `film.mjs --w 290` before you call them done.
