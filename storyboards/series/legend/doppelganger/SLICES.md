# Slices s1..s12 (Opus helper, 22 Dec 2026)
One builder per slice, one file `sN.mjs` in this folder. Read: this page, your shots in `SHOT-SPEC-P1/P2/P3.md`, the header of `shared.mjs`, then the headers named in the table. Nothing else is needed.
The code blocks of the spec run as they stand (tested at several times per shot, svg weights below). Your work: paste them, render the CHECK frames, look once, fix only what the spec's head allows, report the rest.

| file | shots | spec | extra headers to read (beside `legend-dg-scene.mjs`) | shared helpers |
|---|---|---|---|---|
| `s1.mjs` | 1, 2 | P1 | dg-girl, dg-parents, legend-dg-mirror (dgPane) | paneCast, nearTable |
| `s2.mjs` | 3, 4 | P1 | dg-girl (palmMeet), legend-dg-mirror (dgPane), legend-dg-wreath | palmActor, paneCast |
| `s3.mjs` | 5, 6 | P1 | dg-girl (knockBack, tug), dg-parents (pour, cutBread, tugged), legend-dg-frost | hits |
| `s4.mjs` | 7, 8 | P1 | dg-parents (glassFront), dg-girl (run), legend-dg-outside (win, door) | - |
| `s5.mjs` | 9, 10, 11 | P1, P2 | dg-girl (peek, plead), dg-parents (guard, between), legend-dg-wreath | guardPair, doorFar |
| `s6.mjs` | 12, 13 | P2 | dg-girl (hideIn), dg-parents (leanIn, tear, skirt), legend-dg-mirror (mirrorSpin) | twins |
| `s7.mjs` | 14, 15, 16 | P2 | dg-parents (holdMirror, back, frontHand), legend-dg-mirror (dgMirror), legend-dg-outside (flake) | familyPair, lens, doorFar |
| `s8.mjs` | 17, 18, 19 | P2 | dg-girl (hover, ownPalm), dg-parents (holdMirror, holdHands) | doorFar, letGoPair |
| `s9.mjs` | 20, 21 | P3 | dg-girl (cold, handUp), dg-parents (letGo, shout, holdHands) | letGoPair |
| `s10.mjs` | 22, 23, 24 | P3 | dg-girl (palmMeet, handUp), dg-parents (offer), legend-dg-mirror (swapLight), legend-dg-frost (frostClose) | palmActor |
| `s11.mjs` | 25, 26 | P3 | dg-parents (light, lookIn), legend-dg-mirror (back), legend-dg-wreath (matchFlame), legend-dg-outside (gust) | matchArm |
| `s12.mjs` | 27, 28 | P3 | dg-parents (hug28, kneelEmpty), legend-dg-mirror (behindGlass), legend-dg-props (candle) | hits, mamaCol |

## The prelude of every slice (paste, delete what you don't use)
```js
import * as SH from "./shared.mjs";
import * as FR from "../../../../tools/svg2d/lib/legend-dg-frost.mjs";
import * as OS from "../../../../tools/svg2d/lib/legend-dg-outside.mjs";
import { girlBody, girlCol } from "../../../../tools/svg2d/lib/folklore/cast/dg-girl.mjs";
import { girlHead } from "../../../../tools/svg2d/lib/folklore/cast/dg-heads.mjs";
import { handOnShoulder, holdHands, hug28 } from "../../../../tools/svg2d/lib/folklore/cast/dg-parents.mjs";
const { DW, LD, SC, MI, WR, DP, lin, seg, track, exprs, head, hits, breath, view, punch, cam, G, Ma, Pa, at, tab } = SH;
const D = {}, DG = at("dg", -56, 312, 6, -8);      // DG = the double in front of the door, seen from the yard (9, 10)
```
and at the end `export const shots = Object.keys(D).map((n) => ({ shot: +n, draw: D[n] }));`

## CAPY for `board.mjs` (director: paste over the empty const; every other shot stays at 420)
`const CAPY = { 1: 800, 2: 1620, 4: 800, 13: 300, 15: 230, 26: 250, 28: 1090 };`
1, 4: under the parents, over the pair's hair · 2: under Klara's chin · 13: over the mirror on the wall · 15, 26: over Papa's head · 28: between the mirror and the hug. No line runs in 3, 7, 9, 23, 24.

## Shared rules
- `shared.mjs` has one owner (the spec). A fault in it: report it, don't copy the function into your slice.
- Everything typed in px on a pushed camera goes through `SH.lens(V, "VIEW")` or comes from `DW.place(V, spot)`; plain px only for drawings that belong to no place (hands of 18 / 21, the candle of 27 / 28).
- Colour maps for direct calls: `SH.mamaCol() klaraCol() dgCol() papaCol()`. `MAMA_COL` of dg-parents has no hair colours and makes the head NaN.
- Same people, same place: guardPair 9, 10 · doorFar 9, 16, 19 · familyPair 15 · letGoPair 19, 21 · palmActor 3, 22-24. Never move one of them in one shot only.

## Weight (KB of svg, the highest frame of each shot; cap 1300)
1: 1209 · 2: 1052 · 3: 424 · 4: 1149 · 5: 1190 · 6: 701 · 7: 924 · 8: 921 · 9: 689 · 10: 738 · 11: 358 · 12: 531 · 13: 659 · 14: 524 · 15: 1048 · 16: 690 · 17: 488 · 18: 692 · 19: 739 · 20: 849 · 21: 936 · 22: 637 · 23: 556 · 24: 445 · 25: 374 · 26: 490 · 27: 531 · 28: 982
