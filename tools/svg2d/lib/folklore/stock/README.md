# Folklore stock cast (coded people, Fable DESIGN 9 Dec 2026)
Four bodies (child, woman, man, elder) drawn in code on folkFigure; a video makes new people by changing identity slots, never by redrawing.
```js
import { makeStock, drawStock, SLOTS, resetIds } from "./folklore/stock/stock.mjs";
import { play, walk, reach, stand } from "./folklore/stock/actions.mjs";
const ana = makeStock("woman", { owner: "ana", hair: "scarf", palette: "plum" });   // slots: SLOTS.woman
resetIds();                                                                         // once per frame
const a = play(t, ana, [stand, { dur: 1 }], [walk, { dur: 3, steps: 2 }]);          // or one action: walk(t, ana, {...})
svg += drawStock(ana, a, { x: 300 + a.x, y: 980, k: 88, yaw: a.yaw, on: "floor" }); // at.x/y = floor point under the pelvis
```
Slots per person (first = default): head, hair, face, garment, palette (SLOTS.<kind>); colours are hex or keys the video maps (o.map).
Actions: only the ones in ACTIONS.md go in a shot spec. Each returns { pose, expr, yaw, x, fold }; the board passes it to drawStock.
Proof: proof/board.mjs (all four doing every action), gates: limbgate, armcheck/legcheck --every 0.1, proof/facecheck.mjs.
