DESIGN: FIX 10
Fresh check, 21 Dec 2026 (Opus, designed nothing here). Seen: scene-A / B, pair-I6b, heads-parents, hug beside keys I1, I4, I6b, I7b. After the batch: scene-A2 / B2.jpg. 8 of the 10 BLOCKING items are fixed in the libs; **9 and 10 are numbers for the shot spec**.

| # | shots | what was wrong | the change | file | state |
|---|---|---|---|---|---|
| 1 | 14, 17, 1, 6, 23 | BLOCKING. Firs pale candy blue, whole tiers of snow, huge behind the face | navy tiers with pointed branch tips, thin caps on some shoulders, sinking into the night with distance; front row 640 -> 880 cm away and lower, a gap opposite the door, low trees under the moon (it now shows in 17) | outside, look | fixed |
| 2 | 1, 2, 23 | BLOCKING. Stove a flat green slab, no ember door. Cause: `box()` normals pointed INWARD on all four sides, so every side decal was drawn on the hidden face | normals outward; 11 cm tiles with bevel, dark joint and eight leaves; the ember door shows. The same bug had hidden the clock face, the bench hearts and side wood grain: they show now | room | fixed |
| 3 | 9-28 | BLOCKING. Low moods brown-grey and even | less violet mixed into walls and people; the light layer = one warm pool + violet-navy multiply away from it. The pool stands at the wreath, enters from the frame edge when the wreath is off frame, at the stove in mood 0, mid-frame for the match. New option `room: { lamp: [x, y, h] }` puts it at Papa's match or candle (25-28). Outdoor faces seen through the door are no longer greyed (14) | look, room | fixed |
| 4 | 8, 14, 17, 20 | BLOCKING. Light on the snow grey-beige | dense gold, normal blend, soft-cornered steps; fewer candles = shorter and redder, never paler; none under lit 0.2 | outside | fixed |
| 5 | 5, 6, 7 | BLOCKING. Frost stamped in X shapes and lying over Mama's face | per corner one long fern, some middle, some small, own angles; heavy at the bottom, thin at the window's centre, middle free | frost, outside | fixed |
| 6 | 17 | BLOCKING. Woodpile like a woven box, its snow floating | round ends of 5.6-11 cm, three tones, rings, dark gaps; the snow cap sits on the top row | outside | fixed |
| 7 | 1, 8, 14, 17 | BLOCKING. Snow nearly white behind the double's face (key I1: deep blue), see-through ovals in the yard | base bluer, three darker steps with distance; drifts are crescents, the ovals on the path are gone | outside | fixed |
| 8 | 23, 24 | BLOCKING. The notch post filled the middle of the frame with the glow floating on it | post left out when the camera stands within 90 cm; the glow has its source (stove door) and stays in the room's half | room | fixed |
| 9 | 1, 2, 4 | BLOCKING, SPEC. The candles stand in front of Mama's face in frame 0 | pass `wreath: { at: [47, 48, 80] }` in PANE and `wreath: { at: [88, 60, 80] }` in PANE-KLARA (both seen: both faces clear, ember door free). `WR.AT_PANE` is unchanged | shot spec | open |
| 10 | 7 | BLOCKING, SPEC. The window bar cuts Mama's face in half | Mama at y 122 instead of 143 (`{ who: "mama", at: [26, 122], h: 0, yaw: 180 }`): the whole face in one pane (seen) | shot spec | open |
| 11 | 11, 13 | LATER. Papa's head from behind a smooth egg | ears and combed strands | dg-heads | done |
| 12 | 2 | LATER. A frost fern lies on Klara's cheek and mouth | keep the edge ferns off her face with the pane's `clear` range | shot spec | open |

- Dot grid (director's 7): none found at full size in 14 and 17; the grain is scattered 1-2 px dots. Nothing changed.
- Weight: heavy frames unchanged or lighter (1: 1216 -> 1194 KB, 2: 1263, 15: 839). Over the +10 %: 11 (561 -> 682 KB) and 17 (327 -> 391 KB), both far under the 1300 KB cap.
- Still below the keys: 20 is dim inside (one candle); the firs carry less snow detail than key I1; the double is a cooler white in the hug than key I7b.
