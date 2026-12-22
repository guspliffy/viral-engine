# Shot spec, shots 20-28 (Opus helper, 22 Dec 2026; times = 1x board seconds)
Each entry's code block has RUN and been looked at in a still at several times: paste it into your slice and keep every number. The prelude (imports) and the slice list are in `SLICES.md`; helpers are in the header of `shared.mjs`.
Order in a slice: the parts `a13`, `b13` ... first, `D[13]` last, `export const shots = [{ shot: 13, draw: D[13] }]`. All times inside a block are board seconds; cues come from `x.cues`.
Not in the code and valid for every shot: blinks run by themselves (the double never blinks, except in 12); breath and weight run through `breath()`; plaits lag through `head(t, { yaw: fn })`.
**CHECK** = the frames you render and look at once. A fault you may fix alone: a gap at a joint, a hand off its point by more than 3 px, a pop between two frames. Anything else goes in your report, not into the picture.

## Shot 20 · 68.367-72.967 (4.60 s)
- **Feel:** every word is true. Poor thing ... or not?
- **Picture:** a) 68.37-70.75 DOOR-FACE x 0.72: arms round herself, she speaks. b) 70.75-72.97 FAR-DOOR: from the snow, tiny before the warm door; the camera goes BACK 5 %.
- **Move:** a) the cold face melts into tears over 12 f, eyes to Mama on "you". b) only the shiver of her shoulders; Mama's face goes from guard to torn at 71.3.
- **Second watch:** b) the wide snow before the door is untouched; her boots do not reach the step.
- **Not seen:** b) her arms (they are round her front: `hide`). The warm pool stands near Mama (`lamp`).
- **CHECK:** 68.4, 68.8, 69.5, 70.7, 70.8, 72.0, 72.9
```js
const a20 = (t, x) => { const V = cam(punch("DOOR-FACE", 0.72, [540, 800], [540, 900]), t, x, { z: 1.05, at: [540, 860], to: 70.75 });
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, cast: [ G("dg16", "cold", { st: { shiver: 0.5, lean: 0.4 * breath(t) }, head: head(t, { expr: (q) => exprs(q, "cold", [68.5, "cry", 12]), look: (q) => track(q, [0, 0.3], [69.35, [0.1, -0.35], 5]), pitch: (q) => track(q, 6, [69.4, -3, 12]), roll: (q) => track(q, 0, [69.5, 6, 14]), talk: (q) => x.talk("L19", q) }) })] }); };
const b20 = (t, x) => { const V = cam("FAR-DOOR", t, x, { z: 0.95, at: [560, 900], from: 70.75 });
  return SC.scene(V, t, { die: x.die, door: 98, shutter: 0.1, snowIn: 0.4, wreath: false, room: { lamp: [96, 352, 120] }, cast: [
    Ma(at("mama", 84, 384, 185), "stand", { st: { sway: 0.4 * breath(t, 4) }, head: { expr: exprs(t, "guard", [71.3, "torn", 20]) } }), Pa(at("papa", 130, 312, 185), "stand", { head: { expr: "stern" } }),
    G(at("dg", -40, 350, 0, -8), "back", { st: { lean: 0.5 * breath(t), sh: 0.8 + 0.12 * Math.sin(t * 38), near: { hide: true }, far: { hide: true } }, head: { pitch: 8, roll: 5 } })] }); };
D[20] = (t, x) => t < 70.75 ? a20(t, x) : b20(t, x);
```

## Shot 21 · 72.967-77.267 (4.30 s)
- **Feel:** NO! The second thing people will argue about.
- **Picture:** a) 72.97-73.5 LETGO: Mama holds Klara's hand and pulls at the shawl with the other. b) 73.5-74.7 PAPA-FACE x 1.05: he shouts. c) 74.7-75.75 LETGO again, she answers. d) 75.75-77.27 HANDS x 1.15: her fingers open one by one, her hand leaves, Klara's stays in the air.
- **Move:** the shawl sticks (`pull` stays under 0.52: it never comes free here). d) open from `fingers_open` in 26 f, away 14 f after the last finger; the child's fingers close a little on nothing.
- **Hands:** **meeting point of letGo and handUp: 1.28 hh left of Mama's floor point and 3.0 hh above it** (Mama's hh), `letGoPair` gives both hands this one point; Klara is flipped so that the held hand is on Mama's side and the free hand on ours.
- **Second watch:** a, c) Klara's free hand hangs toward the door.
- **Not seen:** the shawl off her shoulders before the cut to 22.
- **CHECK:** 73.0, 73.45, 73.6, 74.1, 74.75, 75.5, 75.8, 76.2, 76.5, 76.8, 77.1
```js
const a21 = (t, x) => { const V = cam("LETGO", t, x, { z: 1.04, at: [560, 800] }), pull = t < 74.7 ? 0.42 * lin(t, 73.05, 22) : 0.42 + 0.1 * lin(t, 75.0, 20);
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, cast: SH.letGoPair(V, t, { pull, open: 0,
    mama: { head: head(t, { expr: (q) => exprs(q, "guard", [73.1, "torn", 12]), look: (q) => track(q, [-0.3, 0.2], [73.4, [0.6, 0.5], 4], [74.85, [-0.9, 0], 4]), yaw: (q) => track(q, -20, [73.6, 10, 9], [74.95, -26, 9]), talk: (q) => x.talk("L21", q) }) },
    klara: { head: head(t, { expr: "fear", look: (q) => track(q, [0.6, -0.6], [73.8, [0.8, -0.8], 4], [75.2, [0.3, -0.9], 4]) }) } }) }); };
const b21 = (t, x) => SC.scene(cam(punch("PAPA-FACE", 1.05, [540, 900], [580, 900]), t, x, { z: 1.03, from: 73.5, to: 74.7 }), t, { die: x.die, door: 98, wreath: false, cast: [ Pa(at("papa", 140, 288, 178), "shout", { st: { u: lin(t, 73.5, 9) }, head: head(t, { expr: "shout", talk: (q) => x.talk("L20", q), yaw: (q) => track(q, -10, [73.55, -34, 6, 0.08]) }) }) ] });
const c21 = (t, x) => { const h = x.cues.fingers_open, V = cam(punch("HANDS", 1.15, [540, 960], [560, 960]), t, x, { z: 1.05, at: [540, 960], from: 75.75 });
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, cast: [], over: () => holdHands({ p: [500, 960 + 5 * breath(t, 2.8)], k: 860, t, open: lin(t, h, 26), squeeze: 1 - lin(t, 75.75, 5), away: lin(t, h + 23 / 30, 14), mama: { colours: SH.mamaCol() }, girl: { colours: SH.klaraCol() } }).svg }); };
D[21] = (t, x) => t < 73.5 ? a21(t, x) : t < 74.7 ? b21(t, x) : t < 75.75 ? a21(t, x) : c21(t, x);
```

## Shot 22 · 77.267-80.067 (2.80 s)
- **Feel:** the smile. Too wide, too calm.
- **Picture:** a) 77.27-78.95 PAST-ELBOW: Mama from behind with the shawl spread, past her elbow the double in the doorway, palm up. b) 78.95-80.07 SWAP-ROOM: the picture of shot 1 without a pane; Klara lifts hers.
- **Move:** a) eyes to Klara 77.5, the smile grows from `smile` in 24 f: only the mouth. Mama walks one step. b) Klara's palm starts 79.05 on its arc, wonder replaces fear at 79.2.
- **Second watch:** b) the same two profiles as in frame 0, on the same sides.
- **Not seen:** Mama's face; a shawl on her shoulders (`shawl: "none"`, it is in her hands).
- **CHECK:** 77.3, 77.7, 78.0, 78.5, 78.9, 79.0, 79.4, 80.0
```js
const a22 = (t, x) => { const V = cam("PAST-ELBOW", t, x, { z: 1.05, at: [600, 900], to: 78.95 }), s = x.cues.smile;
  return SC.scene(V, t, { die: x.die, door: 98, snowIn: 0.4, wreath: false, cast: [
    G(at("dg", -22, 330, 0, -8), "handUp", (p) => ({ st: { turn: 0, near: { pose: "relax", at: [p.x - 0.55 * p.k, p.y - 1.95 * p.k] }, up: 0.35 + 0.65 * lin(t, 77.35, 26) }, head: head(t, { yaw: 8, look: (q) => track(q, [-0.4, 0.1], [77.5, [0.35, 0.2], 5]), expr: (q) => ({ from: "cold", to: "trueSmile", u: seg(q, s, 24) }) }) })),
    Ma(at("mama", track(t, 96, [77.3, 70, 50]), 392, 188), "offer", { st: { u: lin(t, 77.27, 18), step: lin(t, 77.3, 50), shawl: "none" } }) ] }); };
const b22 = (t, x) => { const p = [540, 900], V = cam("SWAP-ROOM", t, x, { z: 1.03, at: p, from: 78.95 });
  return SC.scene(V, t, { die: x.die, wreath: { at: [47, 48, 80] }, pane: false, cast: [ SH.palmActor(V, { p, k: 330, t, press: 0, left: { up: 0.8 + 0.06 * lin(t, 78.95, 30), gap: 1.12, head: { expr: "trueSmile", look: [0.9, 0.1] } }, right: { colours: MI.emberLit(girlCol(0), 0.12), up: 0.75 * lin(t, 79.05, 30), gap: 1.12, head: head(t, { expr: (q) => exprs(q, "fear", [79.2, "wonder", 14]), look: (q) => track(q, [-0.9, -0.1], [79.3, [-0.8, 0.6], 5]) }) } })] }); };
D[22] = (t, x) => t < 78.95 ? a22(t, x) : b22(t, x);
```

## Shot 23 · 80.067-82.000 (1.93 s)
- **Feel:** it happens, softly.
- **Picture:** SWAP-ROOM x 1.25, k 470, palms at 540 / 980. Push 5 %, no drift.
- **Move:** touch ON `palms_meet`, press 5 f; flame 4 dies 7 f later; from `warm_runs` the warm light runs over hands, sleeves and faces from right to left in 20 f. The double smiles through all of it; Klara's face goes to fear as the light leaves her.
- **Contact:** `palmMeet` keeps its own spacing (neck 1.0 hh from the palm). Do not use the spots dg23 / klara23.
- **Second watch:** for these 20 f the girls are drawn twice; before and after once.
- **Not seen:** a hard edge in the light, drift of the palms.
- **CHECK:** 80.1, 80.17, 80.4, 80.6, 80.75, 80.95, 81.2, 81.9
```js
D[23] = (t, x) => { const p = [540, 980], c = x.cues, V = cam(punch("SWAP-ROOM", 1.25, [540, 760], [540, 800]), t, x, { z: 1.05, at: p, drift: 0 });
  return SC.scene(V, t, { die: x.die, wreath: { at: [47, 48, 80] }, pane: false, cast: [ SH.palmActor(V, { p, k: 470, t, press: seg(t, c.palms_meet, 5), lit: { u: lin(t, c.warm_runs, 20), w: 470, h: 1900 },
    left: { up: 0.86 + 0.14 * lin(t, c.palms_meet - 0.1, 4), head: { expr: "trueSmile", look: [0.9, 0.1] } }, right: { up: 0.8 + 0.2 * lin(t, c.palms_meet - 0.1, 4), head: head(t, { expr: (q) => exprs(q, "wonder", [c.warm_runs, "fear", 10]), look: (q) => track(q, [-0.9, 0.3], [c.flame4_dies + 0.1, [-0.9, 0], 4]) }) } })] }); };
```

## Shot 24 · 82.000-83.733 (1.73 s)
- **Feel:** one hand goes, one hand cannot.
- **Picture:** SWAP-ROOM x 2.0, k 900: two palms, two noses at the edges. Push 4 %.
- **Move:** the left palm, warm now, comes off ON `palm_leaves` and sinks out (20 f), her body slides back with it. The right one stays flat on nothing; from `frost_closes` ferns close round it in 24 f.
- **Layers:** noHand, noHand, frost back, hand, hand, frost front.
- **Second watch:** the frost grows only on the side of the girl who stays.
- **Not seen:** the right palm moving by even 1 px; ferns over Klara's eye.
- **CHECK:** 82.05, 82.3, 82.5, 82.7, 83.0, 83.3, 83.7
```js
D[24] = (t, x) => { const p = [540, 960], c = x.cues, V = cam(punch("SWAP-ROOM", 2.0, [540, 760], [540, 800]), t, x, { z: 1.04, at: p, drift: 0 }), F = FR.frostClose({ x: 540, y: 900, k: 640 }, "edge", lin(t, c.frost_closes, 24), { sides: [0.3, 0.6], size: 0.85 });
  return SC.scene(V, t, { die: x.die, wreath: false, pane: false, over: F.front, cast: [ SH.palmActor(V, { p, k: 900, t, press: 1 - lin(t, c.palm_leaves - 0.05, 4), mid: F.back,
    left: { colours: MI.emberLit(girlCol(1)), up: 1 - 0.75 * lin(t, c.palm_leaves, 20), x: p[0] - 900 * (1 + 0.25 * seg(t, c.palm_leaves, 22)), head: { expr: "trueSmile", look: [0.8, 0.3] } }, right: { colours: LD.person(girlCol(0), "out"), head: { expr: "fear", look: [-0.9, 0.4] } } })] }); };
```

## Shot 25 · 83.733-86.733 (3.00 s)
- **Feel:** dark. Which one?
- **Picture:** a) 83.73-84.45 PAPA-FACE: the match flares. b) 84.45-85.15 MATCH-DOOR: the empty doorstep, snow blows in, the door slams. c) 85.15-86.73 ONE-GIRL: one girl, his hand with the match from the right.
- **Move:** a) flame from `match` in 6 f, eyes up 84.12, head 84.2, shock. b) the leaf falls shut in 5 f ON `door_slams`, the picture shakes 9 px and dies out in 10 f. c) his hand comes in 14 f; SHE does not move at all: no blink, only breath.
- **Second watch:** c) no glint although the match burns before her face; no shadow at her feet line.
- **Not seen:** Papa's mouth in c (he asks off screen); a second girl.
- **CHECK:** 83.8, 84.0, 84.1, 84.4, 84.5, 84.6, 84.65, 84.8, 85.2, 85.4, 86.6
```js
const a25 = (t, x) => { const m = x.cues.match, V = cam("PAPA-FACE", t, x, { z: 1.02, to: 84.45 });
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, room: { lamp: [112, 306, 105] }, cast: [ Pa(at("papa", 126, 300, 178), "light", { st: { u: 0, flame: lin(t, m, 6) }, head: head(t, { expr: (q) => exprs(q, "shock", [84.2, "urgent", 8]), look: (q) => track(q, [-0.2, 0.8], [84.12, [0.1, -0.1], 4]), yaw: (q) => track(q, -20, [84.2, 2, 7]), pitch: (q) => track(q, 16, [84.2, 2, 8]) }) }) ] }); };
const b25 = (t, x) => { const d = x.cues.door_slams, sh = t > d ? 9 * Math.exp(-(t - d) * 9) * Math.sin((t - d) * 70) : 0, V0 = cam("MATCH-DOOR", t, x, { z: 1.03, from: 84.45, to: 85.15 });
  return SC.scene({ ...V0, cy: V0.cy + sh }, t, { die: x.die, door: 84 * (1 - lin(t, d - 5 / 30, 5) ** 2), snowIn: 0.8, gust: { u: 1 - seg(t, d, 14) }, wreath: false, room: { lamp: [150, 330, 110] }, cast: [] }); };
const c25 = (t, x) => { const V = cam("ONE-GIRL", t, x, { z: 1.05, at: [540, 800], from: 85.15 });
  return SC.scene(V, t, { die: x.die, door: 0, snowIn: 0.5, wreath: false, room: { lamp: [96, 372, 110] }, cast: [ G(at("dg", 62, 336, 0, 0), "stand", { st: { turn: 0 }, head: { yaw: 0, expr: "calm", look: [0, 0] } })],
    over: () => SH.matchArm([850 + 30 * (1 - seg(t, 85.15, 14)), 1130], { t, u: 0.2 + 0.5 * lin(t, 85.15, 48) }) }); };
D[25] = (t, x) => t < 84.45 ? a25(t, x) : t < 85.15 ? b25(t, x) : c25(t, x);
```

## Shot 26 · 86.733-89.733 (3.00 s)
- **Feel:** phew ... right?
- **Picture:** MIRROR-BACK, push 5 %. We see ONLY the wooden back.
- **Move:** Papa bends over her shoulder; 87.2 shock, 88.2 he laughs and cries (shoulders shake from 88.25). She looks down into it, a small soft smile, at 88.95 her eyes come up toward us.
- **Hands:** his far hand on her shoulder (`point`), his near hand on the frame.
- **Second watch:** she looks into the mirror like at something she has never seen.
- **Not seen:** any glass or reflection; the true smile. CAPY 250.
- **CHECK:** 86.8, 87.3, 87.8, 88.3, 89.0, 89.6
```js
D[26] = (t, x) => { const V = cam("MIRROR-BACK", t, x, { z: 1.05, at: [500, 700] }), m = DW.MIRROR_AT[26], cor = DW.mirrorPoly(V, m, DW.MIRROR.w, DW.MIRROR.h), q = DW.place(V, "dg26");
  return SC.scene(V, t, { die: x.die, wreath: false, snow: false, room: { lamp: [226, 150, 120] }, mirror: { m }, cast: [
    G("dg26", "stand", { st: { turn: 0 }, head: head(t, { yaw: 4, pitch: (z) => track(z, 16, [88.9, 4, 14]), look: (z) => track(z, [0, 0.5], [88.95, [0.1, 0.05], 5]), expr: (z) => exprs(z, "calm", [87.5, "softSmile", 24]) }) }),
    Pa("papa26", "lookIn", { st: { point: [q.x + 0.38 * q.k, q.y - 3.3 * q.k], laugh: lin(t, 88.25, 20) }, head: head(t, { expr: (z) => exprs(z, "doubt", [87.2, "shock", 6], [88.2, "reliefCry", 12]), talk: (z) => x.talk("L24", z), look: (z) => track(z, [0, 0.6], [88.3, [0.5, 0.7], 5]) }) })] }); };
```

## Shot 27 · 89.733-93.000 (3.27 s)
- **Feel:** breathe. The only calm beat.
- **Picture:** a) 89.73-90.85 CANDLE-ON: Papa lights a candle, tears in his beard. b) 90.85-93.0 BENCH, camera low: Mama on her knees, shawl and arms round the girl, candle on the bench.
- **Move:** a) match to wick at `candle_lit`, 8 f, eyes to the two at 90.45. b) they rock 1.6 deg; the girl's eyes are closed.
- **Second watch:** b) only one of the two rocks by herself; the girl just goes along.
- **Not seen:** the mirror (it is above the frame in b and "off" in both: the wall mark behind Papa is the pale patch of the nail); the girl's eyes.
- **CHECK:** 89.8, 90.1, 90.3, 90.6, 90.9, 91.5, 92.9
```js
const a27 = (t, x) => { const c = x.cues.candle_lit, V = cam("CANDLE-ON", t, x, { z: 1.03, to: 90.85 });
  return SC.scene(V, t, { die: x.die, wreath: false, mirror: "off", room: { lamp: [150, 128, 105] }, cast: [ Pa(at("papa", 150, 120, 60), "light", { st: { u: lin(t, c - 0.35, 14), flame: seg(t, c, 8) }, head: head(t, { expr: "reliefCry", look: (q) => track(q, [0, 0.8], [90.45, [0.8, 0.4], 5]) }) }) ] }); };
const hugActor = (t, V, o, d = [-0.2, -0.13, 0.9]) => ({ spot: "mama28", shadow: false, draw: (p) => hug28({ x: p.x + d[0] * p.k, y: p.y + d[1] * p.k, k: p.k * d[2], t, ...o, colours: { mama: SH.mamaCol(), girl: LD.person(girlCol(1), "in") } }).svg });
const b27 = (t, x) => { const V = cam(view("BENCH", { cy: 330 }), t, x, { z: 1.05, at: [540, 1000], from: 90.85 });
  return SC.scene(V, t, { die: x.die, wreath: false, mirror: "off", room: { lamp: [212, 40, 70] }, cast: [ hugActor(t, V, { rock: 1.6 * Math.sin((t - 90.8) * 2.6), rise: 0, turn: 0, girl: { expr: { name: "calm", open: 0.1, low: 0.5 }, blink: 0 }, mama: { talk: x.talk("L25", t) } }) ],
    over: () => DP.candle({ x: 860, y: 1000, k: 13, lit: 1, t }).svg }); };
D[27] = (t, x) => t < 90.85 ? a27(t, x) : b27(t, x);
```

## Shot 28 · 93.000-98.400 (5.40 s)
- **Feel:** the last picture IS the third line of the film: my reflection isn't doing what I do.
- **Picture:** BENCH x 1.15, one slow push of 6 % toward the glass. Above: Klara close behind the pane, behind her Mama with the EMPTY shawl. Below: the hug, the face over Mama's shoulder looks at us. Truth: key-I7b.
- **Move:** from 93.0 no sound. 93.4 the rocking stops. 93.9 the smile grows in 24 f, nothing else in that face moves again. 94.6 Klara begins to shout; three blows land ON `blows` (palms off the glass for 6 f, back in 3), the pane trembles 2 px. 97.3 Mama's head begins to turn. 98.05 black (the board does it).
- **Hands:** Klara's palms on P.palmL / P.palmR, where the ferns grow round them: they return to exactly these points.
- **Layers:** `under` = the mirror on the wall; hug and candle in front of it.
- **Second watch:** in the glass Mama rocks with her arms round nothing.
- **Not seen:** the double in the glass; a glint in her eyes; Mama's face before the black. CAPY 1090.
- **CHECK:** 93.05, 93.8, 94.3, 94.8, 95.2, 95.35, 95.6, 96.0, 96.65, 97.2, 97.6, 98.0
```js
D[28] = (t, x) => { const V = cam(punch("BENCH", 1.15, [540, 460], [540, 500]), t, x, { z: 1.06, at: [540, 640], drift: 2 }), m = DW.MIRROR_AT[28], B = hits(t, x.cues.blows, 1), last = [...x.cues.blows].reverse().find((c) => t >= c - 0.24) ?? 1e9;
  const klara = (P) => { const k = P.k, w = 1 - B.hit, X = P.x - 0.16 * k, b = girlBody("mirrorBeat", { x: X, y: P.y + 0.65 * k, k, t, beat: B.hit, colours: LD.person(girlCol(0), 0.35), near: { grip: [P.palmL[0] - 10 * w, P.palmL[1] + 26 * w] }, far: { grip: [P.palmR[0] + 10 * w, P.palmR[1] + 26 * w] } });
    const h = girlHead({ ...b.at.headAt, colours: LD.person(girlCol(0), 0.35), t, seed: 3, blink: 0, ...head(t, { expr: (q) => exprs(q, "fear", [94.6, "shout", 10]), look: (q) => track(q, [0, 0.7], [95.2, [0, 0.2], 6]), talk: (q) => 0.75 * seg(q, 94.7, 8) + 0.2 * B.hit }) }); return { under: h.back + b.back + b.front + h.front, hands: b.hands }; };
  const inside = (V2, near) => SC.scene(V2, t, { die: x.die, door: 0, wreath: false, mirror: "off", snow: false, room: { lamp: [212, 40, 70] }, cast: [], over: () => SC.mama(DW.place(V2, "mama28"), "kneelEmpty", { st: { sink: lin(t, 93, 60) }, head: { expr: "relief" } }) }, { near: near + 45 });
  const mir = () => MI.behindGlass(V, m, { ...MI.GLASS28, pan: [232 * V.F / 3335, -545 * V.F / 3335], big: 0.78, dim: 0.12, frost: { grow: 1, right: 0.4 }, person: klara, inside, t: Math.min(t, last + 0.26), t0: last - 0.24 });
  return SC.scene(V, t, { die: x.die, wreath: false, mirror: "off", room: { lamp: [212, 40, 70] }, under: mir, cast: [ hugActor(t, V, { rock: 0.6 * Math.sin((t - 90.8) * 2.2) * (1 - seg(t, 93.4, 20)), rise: seg(t, 93.9, 24), turn: lin(t, x.cues.mama_turns, 24), girl: { look: [0, 0], blink: 0 } }, [-0.25, -2.0, 0.85]) ],
    over: () => DP.candle({ x: 930, y: 1250, k: 13, lit: 1, t }).svg }); };
```
