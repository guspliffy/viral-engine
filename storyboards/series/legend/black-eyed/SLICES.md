# The Black-Eyed Children: slices, rules for every shot, board core, open points (spec helper H1, 21 Dec 2026)

Specs: SHOT-SPEC-P1.md (shots 1-12), P2 (13-26), P3 (27-36). Times: timing.json (1x board clock, END 100.05 = 92.64 s posted at 1.08x).
Each slice exports `shots = [{ shot: n, draw: (t, x) => svg }]` (draw returns the whole frame body without root, defs and captions: the board adds them).
**Every camera below was rendered once with the real hall, door, closet, June, Sam and the two children:** `/mnt/project-files/videos/folklore-legend/black-eyed/sheets/h1-staging2.jpg` (55 tiles, left to right in film
order; stand-in poses, one light pass: it shows framing and sizes, not acting). The head numbers in the shots (`head x, y / k / % of width`) come from that run: your frame lands within 40 px of them, or you report it.

## Slices (13; build p1a first: it proves frame 0, the light cut, the pair, breath and captions)

| slice | shots | 1x s | set | lib headers to read (<= 4) | shared helpers |
|---|---|---|---|---|---|
| p1a | 1-3 | 0.00-8.30 | door on the chain, side + 3/4 | black-eyed, doorway, bek-door, bek-props | pushDoor, kickSnow, faceLift, tiltPair, breath |
| p1b | 4-6 | 8.30-15.60 | door on the chain -> shut | black-eyed, doorway, bek-door, bek-props | palmAir + frost, lateSmile, eyesTo, cape, kickSnow slam + bolt |
| p1c | 7-9 | 15.60-24.70 | window, phone wall, back door | siblings, bek-props, bek-door, black-eyed | clapMouth, holdTight + heads, phone, stillPair |
| p1d | 10-12 | 24.70-29.70 | window, hall | black-eyed, siblings, bek-door, bek-props | scream + handprints, holdTight, selfClap, cape |
| p2a | 13-15 | 29.70-38.10 | door inside, window out, porch | black-eyed, doorway, bek-door, bek-props | curled, pushBlanket, bundle / fall / heap, prints "one" |
| p2b | 16-18 | 38.10-45.30 | shut door -> open | doorway, siblings, bek-door, bek-props | foreheadDoor, reachChain, hangOnArm, chain fall |
| p2c | 19-21 | 45.30-56.10 | the open doorstep, then calm | doorway, black-eyed, siblings, bek-props | kneelWrap, wrap, sitStep, letGo, bootsStep, fallBackKick, warmHand, frostWay |
| p2d | 22-24 | 56.10-62.45 | phone wall, door, window | siblings, bek-props, black-eyed, bek-door | phoneCall, phone ring / handset, phoneMime |
| p2e | 25-26 | 62.45-69.10 | window, door | siblings, bek-props, black-eyed, bek-door | phoneCall reach, lateSmile, handset, bolt + chain by themselves |
| p3a | 27-28 | 69.10-74.70 | the long hall, lamps out | bek-hall, bek-door, siblings, black-eyed | lamps, moon, takeRun, takeHand / hand only, closet door |
| p3b | 29-31 | 74.70-83.50 | closet | bek-closet, doorway, black-eyed, bek-props | closetPress, closetStand / holdHand, shadow, stripes |
| p3c | 32-34 | 83.50-92.10 | closet | bek-closet, doorway, black-eyed, bek-props | closetPress ease, fingers, breathBig |
| p3d | 35-36 | 92.10-100.05 | closet slit, closet | bek-closet, black-eyed, doorway, bek-props | leadAway, lookUp36, worn blanket, prints "two" |

Every brief also carries: this file, the slice's shots, `stock/ACTIONS.md`. Look, world and hall need no header reading: the kit below wraps them (p3a drives the hall options itself, so it reads that header).

## Rules for every shot

**Times.** `t` = board clock in 1x s, `u = t - x.t0`. Lines, cues and second framings come from timing.json through `x.TIM`, `x.word(id, i)`, `x.cut`: a cue is written here as `cue.slam[0]`. Never type a second timing.json has. A dw / sib /
BE move gets ITS OWN clock: `t - (contact cue) + (the move's contact mark)`, so the contact lands on the cue frame.

**Placing.** `V(...)` = the shot's camera, written out in the shot as a BW view object ("BW view + overrides": `{ ...BW.view(name), ... }`). People: `K.put(v, who, [x, y], heading, h)` = BW.place; h = 0 inside, -8 on the porch, -34 in the yard.
A shot that writes `yaw n` overrides the screen yaw (0 faces us, + = screen right). Moves are `lerpView(a, b, smooth(u / dur))`. Never free px for a body.

**The doorstep.** x = 0 in plan. Until cue.bolt[2] (68.25) no hand, foot, hem or face of the two has x > 0. The boy's nearest stand is x -31 (toes at -14), the girl's -17 standing, -44 sitting or with the palm up.

**Frame order (K.frame does it; a slice fills the slots).**
1. `O.far` · outside people beyond the porch (x < -150) · `O.porch` · outside people on the porch, blanket heap · `O.near`
2. `S.floor` · castShadow of everybody inside · `S.back` · `O.heap` · `D.behind` · window glass, frame · `S.chart` · `D.leaf` · `S.mid` · `D.front`
3. **the light: `K.light(v, S.light, a)`: UNDER every person, and cut away from the outdoors** (door opening, window opening, or everything right of the hinge line when the front wall is cut)
4. inside people, far to near, with their props and hands · breath · `S.front` (never over a face) · grade, vignette, grain
Closet frames: hall slots 1-3, then `C.back`, `F.behind`, `C.slats`, `F.front`, `C.coats`, `BC.dark()`, June, her stripes, the shape / girl, `C.coatsFront`, breath, grade.
**Why the light rule is hard:** S.light drawn whole turns the two outside faces beige and their black eyes brown (tested); cut and under the people, the eyes are the blackest thing in the frame. `lightRoom` is inside S.back already: never add a second one, never
put a pool, air or bodyLight wash over a face. A stripe in the closet may cross a face, nothing else may.
SHOT 5A ONLY: the camera stands outside the door plane, so the two outside children are drawn LAST, after `D.front` and June (slot `outsideLast`).

**People.** `june = preset("girl-june", { owner: "june", fine: { light } })`, `sam = preset("boy-sam", { owner: "sam", fine: { light } })`. Light per mood: lamp `{ from: [-0.6, -0.7], col: LB.E.lamp, a: 0.4 }`; snow `{ from: [the door's side], col: LB.E.snowGlow, a: 0.45 }`;
dark `{ from: [0.8, -0.4], col: LB.E.snowGlow, a: 0.3 }`. June wears jumper, jeans, socks from 1 to 36, never a blanket. Sam: cape ON in 5, 7-14, off from 15 on. dw / sib already hold `live()`: never wrap twice; anybody posed by actions.mjs gets live().
**June and Sam are drawn ONLY with `drawLayered`** (`folklore/stock/layers.mjs`: the braid lies in front on her shoulder, Sam's dino tail shows); never `drawStock` (proof/staging.mjs draws them that way). June's and Sam's clothes and hair never change; Sam's tail shows whenever his back or side does. No A.run from the front or back.

**Presets and the white hand come from the kit:** `K.june(mood)`, `K.sam(mood)`; from 47.15 to the end June is `K.june(mood, { white: 1 })` (her LEFT hand frozen white; 47.20-48.60: white 0 -> 1 in steps of .25), frost ferns on top with BE.frostWay.
**Heads of June and Sam:** hold them at a screen yaw of 0-50 or 80-95 deg (either sign); 50-80 only in passing during a turn (the near eye slides to the ear there).
**The two children.** Dead still, then ONE move, both on the same frame, then dead still. No live(), no breath, no blink before 36, no added easing. Body yaw near a profile gets `headYaw` so both black eyes read. Snow 1, frost .8 everywhere except the closet 28-35 (snow 0, frost 0).
Their hands join (pairGrip) only where a shot says "hand in hand".

**Breath** (`BP.breath(mouth, dir, k, t, { start, owner })`, mouth from the move's pts): June and Sam in 1-8, 10-22, 27, 28A, 34, 36; in 29-33 June holds her breath behind her hand (nothing at all). Never for the boy or the girl. Not on the same frame for June and Sam (start offset 23 f).
`K.breathCheck()`: BP.breathLog() may only hold "june" and "sam".

**Mouths.** On-screen speakers (timing.json `onScreen`) take `x.talk(id, t)`: June and Sam `expr { state: "talk", talk }` (tearful, fear as the shot says), the children `face: "talk", talk`. Closed after voEnd. Everybody else's mouth stays shut while a line plays,
except where a shot opens it.

**Captions.** Band y 200-640, one or two lines, the default baseline block at y 420. Every shot gives `CAP y`; "none" = no line there. Report every face with `x.face(cx, cy, r)`; no face centre in the band while a line plays, no head top above the caption's lower edge + 30 px.

**Faces and hands.** Acting face 30 % of the width (k 350+) unless the shot says wide. Contact points come from the libs (`BD.door().at.leafHands`, `pts.grip`, `BE.pairGrip`): a hand is never placed by eye. A yaw never jumps more than 15 deg a frame without a cut.

**Snow always falls** in every frame that shows outside (BD.outside takes t); pass June's, Sam's and the children's head boxes as `faces`.

**Weight.** Frame under 700 KB: `BH.hall({ max: .5 })` when two people have k > 300, `max: .3` with a blanket in the frame; dressSet on the door only for `door` and `doorPanel`; girl or boy cut at the chest = `only: "bust"`.

**The held hand** is the hand the move holds (kneelWrap: June's NEAR hand). It is white with frost from 47.15 on: `K.june(mood, { white: 1 })`, `BE.frostWay(fingers -> wrist)`; grow 1 in 19-21, .5 in 22-27, 0 but still white in 28-36. It is her LEFT hand everywhere; her right hand never whitens.

## Board core (B0: `C/board.mjs` + `C/kit.mjs`; start from storyboards/series/legend/jorogumo/board.mjs)
- DIR `storyboards/series/legend/black-eyed`; VO `out/legend-black-eyed/vo`; farm name `legend-black-eyed`; ONE look (LB); env `BEK_PART=1|2|3`; a missing slice renders black with its shot number. `resetIds()` (stock) + `LB.resetIds()` + `BP.breathReset()` once per svg, then `LB.mood`.
- Mouths: one `makeTalk({ lines, vo: VO, scream: [], loud: ["L09", "L21"] })`; `x.talk(id, t)` = 0 after `voEnd[id] + .03`. Text from lines.json, times from words.json (L06 reads "Can they come..." though the take's last word is long).
- Kit `x` = { u, t0, t1, shot, T, TIM, cut, LINE, talk, word, wordEnd, face, cap(y) }.
- Captions: Jorōgumo's options; KEY = /never|yes|black-eyed|breath|theirs|say|june|smallest|gone|dead|see|stopped|blanket|eyes|hand|colder|come|mom|thank|cold|squeeze|listen|door|left/i, colour "#ffc04a". No caption at t >= cue.black.
- **End:** from `cues.black[0]` (99.48) a full black frame, nothing else, to the last frame. 100.05 s is 3001.5 frames: render 3001 frames (100.033 s), so the film ends on a whole frame.
- `kit.mjs` (tested code, copy it):

```js
// the hall light: under every person and only on the inside of the house
export function light(v, svg, a = 1) {
  const c = BW.camera(v), D = BW.PLAN.DOOR, W = BW.PLAN.WINDOW, id = LB.uid("inl");
  const p = (q) => { const z = c.poly(q, 6); return z.length > 2 ? "M" + z.map((e) => e.map((n) => n.toFixed(1)).join(",")).join("L") + "Z" : ""; };
  const d = (v.cut ?? []).includes("front") ? `M0,0H${c.project([0, D.y1, 100]).x.toFixed(1)}V1920H0Z`
    : "M0,0H1080V1920H0Z" + p([[0, D.y0, 0], [0, D.y1, 0], [0, D.y1, D.h], [0, D.y0, D.h]]) + p([[0, W.y0, W.h0], [0, W.y1, W.h0], [0, W.y1, W.h1], [0, W.y0, W.h1]]);
  return `<clipPath id="${id}"><path clip-rule="evenodd" d="${d}"/></clipPath><g clip-path="url(#${id})" opacity="${a}">${svg}</g>`;
}
// the coded girl as a body for BP.blanket (her pts use { L, R } pairs, the blanket wants sL, sR ...)
export const bekBody = (D, at, sit = false) => { const p = D.pts; return { k: at.k, hh: 23.5, yaw: at.yaw, sL: p.shoulder.L, sR: p.shoulder.R, neck: p.neck, head: p.head, pelvis: p.pelvis, floor: at.y, handL: p.hand.L, handR: p.hand.R,
  wrL: p.wrist.L, wrR: p.wrist.R, elbL: p.elbow.L, elbR: p.elbow.R, kneeL: p.knee.L, kneeR: p.knee.R, sit }; };   // draw: B.back, D.back, D.body, B.front, D.front
export const put = (v, who, at, heading, h = at[0] < 0 ? -8 : 0, yaw = null) => { const q = BW.place(v, { who, at, h, yaw: heading }); if (yaw != null) q.yaw = yaw; return q; };
```
  `K.light` strength a: .5 in the side views at the door (1, 3, 4, 6, 13, 15-17, 19-20), 1 elsewhere. `K.frame(v, t, slots)` = the frame order above; `K.closet(v, t, slots)` = the closet order.

## Where the "Must hold" list is checked
1 -> shot 1 · 2 -> 1-5 · 3 -> 4, 10, 15, 19, 20 · 4 -> 3, 34 · 5 -> 2, 5, 24, 36 · 6 -> 24 · 7 -> 28, 29, 31 · 8 -> 29-33 · 9 -> 35 · 10 -> 5, 15, 19, 36 · 11 -> 28, 35 · 12 -> 23 · 13 -> K.frame prints KB per shot, 36 ends the film · 14 -> 1, 10 (mix brief: low strings from 0.0, solo cello 13, music box 35, never hum)
· 15 -> 36 (cover, title and caption: never whose hand it is) · 16 -> the posting plan, no shot.

## Points decided by the director (21 Dec 23:20)
1. Shot 28: hard cut at 74.15 is in timing.json (`x.cut`); the black hides the first change. Shot 9: an 8-frame whip pan, no cut.
2. The held hand is June's LEFT hand in every shot (doorway.mjs `hold: "far"`, the default of kneelWrap and fallBackKick).
3. Shot 20: Sam pushes the leaf from behind it (unseen until it moves), off to 45 deg; June's feet finish it.
4. The dim shape in 29-34 is one plain dark shape (`st.flat` in black-eyed), turned away, two thirds behind the front coat, no stripes on it.
5. The sitting girl: the blanket covers her seat from the first frame (wrap u starts at .35).
6. Shot 26: the dropped receiver swings on its cord, no hand.
7. New spots, not in BW.SPOTS: girl curled (-122, 150) (the heap lies a metre from her), window boy (-16, 43, h 8) (mouth clear of the bar at h 118), girl sitting (-44, 118), boy at the step (-31, 168).
