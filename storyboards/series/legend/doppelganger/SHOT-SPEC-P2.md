# Shot spec, shots 10-19 (Opus helper, 22 Dec 2026; times = 1x board seconds)
Each entry's code block has RUN and been looked at in a still at several times: paste it into your slice and keep every number. The prelude (imports) and the slice list are in `SLICES.md`; helpers are in the header of `shared.mjs`.
Order in a slice: the parts `a13`, `b13` ... first, `D[13]` last, `export const shots = [{ shot: 13, draw: D[13] }]`. All times inside a block are board seconds; cues come from `x.cues`.
Not in the code and valid for every shot: blinks run by themselves (the double never blinks, except in 12); breath and weight run through `breath()`; plaits lag through `head(t, { yaw: fn })`.
**CHECK** = the frames you render and look at once. A fault you may fix alone: a gap at a joint, a hand off its point by more than 3 px, a pop between two frames. Anything else goes in your report, not into the picture.

## Shot 10 · 30.867-35.967 (5.10 s)
- **Feel:** Mama protects the wrong one, we think. Argue about this.
- **Picture:** a) 30.87-33.6 DOOR-OUT x 1.75: Mama talks over the double's shoulder, Klara peeks. b) 33.6-35.97 BASKET: along the wall, the double left, the basket of logs under the window right behind her.
- **Move:** a) on "here" she looks down at Klara and back; the double's shoulders rise at 31.9. b) eyes to the basket 33.65, arm 33.7 (11 f), eyes back to the door 34.3; at 35.0 the head follows.
- **Hands:** b) near hand on the chest, far hand points at the basket; the index ends about 40 px before it.
- **Second watch:** logs full, no track leads to the basket.
- **Not seen:** a second basket; her boots (the hem is the frame line).
- **CHECK:** 30.9, 31.6, 32.5, 33.0, 33.65, 33.9, 34.6, 35.8
```js
const a10 = (t, x) => SC.scene(cam(punch("DOOR-OUT", 1.75, [660, 700], [640, 860]), t, x, { z: 1.04, to: 33.6 }), t, { die: x.die, door: 98, snowIn: 0.25, cast: [
    ...SH.guardPair(t, { step: 0.85 + 0.15 * seg(t, 31.0, 9), peek: 1, mama: { head: head(t, { expr: "guard", talk: (q) => x.talk("L07", q), look: (q) => track(q, [-0.7, 0.3], [32.45, [0.1, 0.6], 4], [33.0, [-0.7, 0.3], 4]), roll: (q) => track(q, 0, [31.6, 4, 10], [32.9, -2, 12]), yaw: (q) => track(q, -18, [32.5, -8, 9], [33.0, -22, 9]) }) },
      klara: { head: head(t, { expr: "fear", look: (q) => track(q, [-0.8, 0], [32.2, [0.5, -0.8], 4], [33.0, [-0.8, 0], 4]) }) } }),
    G(DG, "back", { st: { lean: 0.5 * breath(t), sh: track(t, 0, [31.9, 0.4, 8]) } })] });
const b10 = (t, x) => { const V = cam("BASKET", t, x, { z: 1.04, at: [420, 900], from: 33.6 });
  return SC.scene(V, t, { die: x.die, door: 98, shutter: 0.1, cast: [
    G(at("dg", -108, 334, 120, -20), "plead", (p) => ({ st: { lean: track(t, 0, [33.75, 3, 10, 0.1]), far: { grip: track(t, [p.x + 0.5 * p.k, p.y - 2 * p.k], [33.7, [p.x + 1.42 * p.k, p.y - 2.35 * p.k], 11, 0.08], [34.8, [p.x + 1.46 * p.k, p.y - 2.28 * p.k], 6]) } },
      head: head(t, { yaw: (q) => track(q, 46, [35.0, 62, 9]), look: (q) => track(q, [0.8, -0.2], [33.65, [0.5, 0.8], 4], [34.3, [0.9, -0.2], 4]), roll: (q) => track(q, 0, [34.2, 5, 10]), expr: "cry", talk: (q) => x.talk("L08", q) }) }))] }); };
D[10] = (t, x) => t < 33.6 ? a10(t, x) : b10(t, x);
```

## Shot 11 · 35.967-38.367 (2.40 s)
- **Feel:** somebody doubts. Hope.
- **Picture:** PAPA-FACE, chest up, push 5 %.
- **Move:** weight, hands and head go from Klara (screen left) to the doorstep (right) at 36.75, eyes 4 f before; 37.75 he ends between them, undecided.
- **Not seen:** the mirror behind him: it comes in 13.
- **CHECK:** 36.0, 36.6, 36.9, 37.3, 38.2
```js
D[11] = (t, x) => { const V = cam("PAPA-FACE", t, x, { z: 1.05, at: [540, 800] }), u = (q) => track(q, 0.12, [36.75, 0.86, 13, 0.06], [37.75, 0.4, 12]);
  return SC.scene(V, t, { die: x.die, door: 0, wreath: false, cast: [ Pa(at("papa", 128, 292, 178), "between", { st: { u: u(t) }, head: head(t, { yaw: (q) => -40 + 62 * u(q - 0.06), expr: "doubt", look: (q) => track(q, [-0.8, 0.5], [36.62, [0.8, 0.5], 4], [37.65, [0, 0.2], 4]), talk: (q) => x.talk("L09", q) }) }) ] }); };
```

## Shot 12 · 38.367-43.400 (5.03 s)
- **Feel:** a mother's test; then two mouths, one voice.
- **Picture:** a) 38.37-41.2 MAMA-LEAN x 1.2: she bends down INTO the lens. b) 41.2-43.4 TWINS: both busts side by side, same size, same line, the double on the blue side, Klara on the warm side.
- **Move:** a) she looks at the left girl, on "never" at the right one, then straight. b) one clock, one seed, blinks together (only here); at 42.35 both look down in the same frame.
- **Second watch:** one of the two has light in her eyes.
- **Not seen:** any difference in timing. Do not add anything to one girl alone.
- **CHECK:** 38.45, 38.9, 39.5, 41.1, 41.25, 41.8, 42.4, 42.9
```js
const a12 = (t, x) => SC.scene(cam(punch("MAMA-LEAN", 1.2, [540, 760], [540, 860]), t, x, { z: 1.03, to: 41.2 }), t, { die: x.die, wreath: false, cast: [
    Ma("mama12", "leanIn", { st: { u: lin(t, 38.4, 28) }, head: head(t, { expr: "testing", look: (q) => track(q, [-0.55, 0.1], [39.75, [0.55, 0.1], 5], [40.6, [0, 0.1], 5]), yaw: (q) => track(q, -6, [39.85, 7, 10], [40.7, 0, 10]), talk: (q) => x.talk("L10", q) }) })] });
const b12 = (t, x) => { const V = cam("TWINS", t, x, { z: 1.03, from: 41.2 });
  return SC.scene(V, t, { die: x.die, door: 90, wreath: false, cast: SH.twins(V, t, x, { both: { st: { breath: 1, lean: 0.4 * breath(t, 3.4) }, head: head(t, { yaw: 0, expr: (q) => exprs(q, "wonder", [41.3, "puzzled", 6], [42.45, "cry", 10]), look: (q) => track(q, [0, -0.3], [42.35, [0, 0.9], 5]), pitch: (q) => track(q, -2, [42.45, 12, 10]), talk: (q) => x.talk("L11", q) }) } }) }); };
D[12] = (t, x) => t < 41.2 ? a12(t, x) : b12(t, x);
```

## Shot 13 · 43.400-46.867 (3.47 s)
- **Feel:** an idea; then: why won't Klara look?
- **Picture:** a) 43.4-44.2 PAPA-FACE x 1.15. b) 44.2-45.2 WALL-OFF: from behind, he reaches up and tears the mirror off. c) 45.2-46.87 SKIRT: Klara buries her face in Mama's skirt.
- **Move:** a) brows up 43.45, eyes to the wall 43.8, head 43.95 turns out of the shot in 7 f. b) `mirror_off` 44.7 is the jerk (6 f). c) she presses in for 8 f, sobs; Mama's eyes go up from her to the double at 46.1.
- **Hands:** b) his hands follow `corners0`, taken from the mirror's own pose. The mirror hangs 26 cm higher here than in 27/28 so that it shows over his head: leave it. c) Mama's near hand on Klara's hair, Klara's fists in the cloth.
- **Not seen:** his tear pose beyond u 0.44 (then the arms leave this mirror); the double's reflection.
- **CHECK:** 43.45, 43.9, 44.15, 44.3, 44.65, 44.8, 45.1, 45.25, 45.6, 46.4
```js
const a13 = (t, x) => SC.scene(cam(punch("PAPA-FACE", 1.15, [540, 900], [540, 920]), t, x, { z: 1.02, to: 44.2 }), t, { die: x.die, door: 0, wreath: false, cast: [ Pa(at("papa", 128, 292, 178), "between", { st: { u: 0.5, sh: 0.2 * seg(t, 43.5, 6) }, head: head(t, { yaw: (q) => track(q, 4, [43.95, -70, 7]), expr: (q) => exprs(q, "doubt", [43.45, "idea", 5]), look: (q) => track(q, [0, 0.2], [43.8, [-0.9, -0.2], 3]), talk: (q) => x.talk("L12", q) }) }) ] });
const b13 = (t, x) => { const V = cam("WALL-OFF", t, x, { z: 1.03, from: 44.2, to: 45.2 }), o = x.cues.mirror_off, m0 = MI.mirrorSpin(0.14 * lin(t, o, 6)).m, m = { ...m0, at: [m0.at[0], m0.at[1], m0.at[2] + 26] }, cor = DW.mirrorPoly(V, m, DW.MIRROR.w, DW.MIRROR.h);
  return SC.scene(V, t, { die: x.die, wreath: false, mirror: { m, at: "wall" }, cast: [ Pa(at("papa", 172, 76, -90), "tear", { st: { u: Math.min(0.44, lin(t, o - 0.45, 45)), corners0: cor }, head: { talk: x.talk("L12", t), expr: "urgent" } }) ] }); };
const c13 = (t, x) => { const V = cam("SKIRT", t, x, { z: 1.04, at: [500, 900], from: 45.2 }), kl = at("klara", 60, 388, -30), ma = at("mama", 48, 360, -20), q = DW.place(V, kl), b = 1 - seg(t, 45.25, 8);
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, cast: [
    Ma(ma, "skirt", { st: { point: [q.x + 0.1 * q.k, q.y - 4.35 * q.k], sway: 0.5 * breath(t) }, head: head(t, { expr: "guard", look: (z) => track(z, [-0.6, 0.6], [46.1, [0.7, -0.2], 4]) }) }),
    G(kl, "hideIn", { st: { x: q.x + (0.22 - 0.35 * b) * q.k, lean: 3 * (1 - b) }, head: { expr: "hide" } }, { z: 60 })] }); };
D[13] = (t, x) => t < 44.2 ? a13(t, x) : t < 45.2 ? b13(t, x) : c13(t, x);
```

## Shot 14 · 46.867-49.600 (2.73 s)
- **Feel:** finally. She is sure.
- **Picture:** DOOR-FACE, push 5 % on her face.
- **Move:** one wipe over the cheek (36 f), shoulders drop 48.2, the eyes come up first, then the chin with a small overshoot.
- **Second watch:** the light patch on the snow lies behind her, no shadow falls from her into it.
- **Not seen:** a glint, not even now.
- **CHECK:** 47.0, 47.5, 48.1, 48.4, 49.0, 49.5
```js
D[14] = (t, x) => { const V = cam("DOOR-FACE", t, x, { z: 1.05, at: [540, 860] }), w = lin(t, 47.0, 36);
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, over: "", cast: [ G("dg16", "stand", { st: { turn: 0.25, wipe: w, lean: 0.5 * breath(t), sh: track(t, 0.5, [48.2, 0, 14]) }, head: head(t, { yaw: (q) => track(q, 8, [48.35, -3, 12]), pitch: (q) => track(q, 12, [48.25, -6, 14, 0.08]), expr: (q) => exprs(q, "wipe", [48.2, "hope", 12]), look: (q) => track(q, [0, 0.7], [48.1, [-0.3, -0.2], 5], [48.9, [0.1, -0.1], 5]) }) })] }); };
```

## Shot 15 · 49.600-53.067 (3.47 s)
- **Feel:** wait ... count again. The picture people send.
- **Picture:** MIRROR, push 5 % only after the stop. Truth: key-I4. The double left and Klara + Mama right, from behind; between them Papa with the mirror. In the glass Mama with her hand on Klara's shoulder and beside them a clean gap of blue night.
- **Move:** the mirror swings in from u 0.5 and stands still ON `mirror_stops` (glare runs over it). The double leans in 50.3 and back 52.2; Papa's eyes find it first: 50.7 to the double, then into the back of the mirror.
- **Layers:** mirror (`dz: -30`) over Papa's body, his fists on the rim last, then the three from behind. The three are pinned in px through `lens`: `pin` counts only for the room, the glass keeps the true reflection.
- **Second watch:** Mama's hand in the glass moves with the real one.
- **Not seen:** the double in the glass; Papa's face under the caption (CAPY 230).
- **CHECK:** 49.65, 49.8, 49.95, 50.1, 50.8, 51.5, 53.0
```js
D[15] = (t, x) => { const V = cam("MIRROR", t, x, { z: 1.05, at: [520, 900], from: 50.0 }), s = MI.mirrorSpin(lin(t, x.cues.mirror_stops - 31 / 30, 34)), cor = DW.mirrorPoly(V, s.m, DW.MIRROR.w, DW.MIRROR.h), L = SH.lens(V, "MIRROR");
  return SC.scene(V, t, { die: x.die, door: 80, snowIn: 0.2, wreath: false, mirror: { m: s.m, ...MI.GLASS15, zoom: 0.5, pan: [-8, 110], glare: s.glare, dz: -30 }, cast: [
    ...SH.familyPair(t, { pin: { klara: L(850, 2380, 290), mama: L(1070, 2400, 268) } }),
    { spot: "dg15", z: 95, draw: (p) => SC.girl({ ...p, ...L(150, 2440, 315) }, "back", { double: 1, st: { lean: track(t, 0, [50.3, 1.5, 20], [52.2, -1, 10]) } }) },
    Pa("papa15", "holdMirror", { st: { corners: cor }, head: head(t, { expr: (q) => exprs(q, "urgent", [50.6, "shock", 14]), look: (q) => track(q, [0.3, 0.6], [50.7, [-0.8, 0.3], 5], [51.7, [0.6, 0.5], 5]), pitch: 6 }) })] }); };
```

## Shot 16 · 53.067-56.067 (3.00 s)
- **Feel:** the floor goes away. She is the one.
- **Picture:** a) 53.07-54.95 DOOR-FACE x 1.15, face big, Mama's shawled shoulder in the left foreground. b) 54.95-56.07 CANDLES x 1.25: flame 3 dies, the double behind it.
- **Move:** a) nothing in her moves but the eyes. Flake 1 lands on the shawl (34 f) and stays; her eyes follow it. Flake 2 falls straight past her shoulder and out; her eyes follow that one too. b) her head turns from the family to the flame 6 f after it leans.
- **Second watch:** this is the proof, said without a word.
- **Not seen:** the lips moving: L15 is thought, not spoken.
- **CHECK:** 53.1, 53.7, 54.2, 54.6, 54.9, 55.0, 55.2, 55.45, 55.9
```js
const a16 = (t, x) => { const V = cam(punch("DOOR-FACE", 1.15, [540, 780], [600, 900]), t, x, { z: 1.05, at: [600, 900], to: 54.95 }), sl = [205, 1130];
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, cast: [
    G("dg16", "bustFront", (p) => ({ st: { y: p.y - 3.4 * p.k, lean: 0.3 * breath(t) }, head: head(t, { yaw: 0, expr: "stunned", look: (q) => track(q, [-0.1, 0.1], [53.75, [-0.7, 0.5], 5], [54.2, [0.2, 0.75], 6], [54.5, [0, 0.1], 5]) }) })),
    Ma(at("mama", 52, 377, 200), "standBack", (p) => ({ st: { sway: 0.3 * breath(t) } }))],
    over: OS.flake([[420, 330], [330, 620], [240, 900], sl], lin(t, 53.1, 34), { r: 13, settle: true, seed: 2 }) + OS.flake([[800, 260], [760, 760], [790, 1300], [770, 2000]], lin(t, 53.75, 50), { r: 13, seed: 5 }) }); };
const b16 = (t, x) => SC.scene(cam(punch("CANDLES", 1.25, [700, 950], [560, 1000]), t, x, { z: 1.05, at: [560, 1000], from: 54.95 }), t, { die: x.die, door: 98, snowIn: 0.3, room: { chair: false }, wreath: { lean: -1 }, cast: SH.doorFar(t, { mama: { head: { expr: "guard" } }, klara: { head: { expr: "fear" } }, dg: { head: head(t, { expr: "stunned", yaw: (q) => track(q, -80, [55.3, -40, 12]) }) } }) });
D[16] = (t, x) => t < 54.95 ? a16(t, x) : b16(t, x);
```

## Shot 17 · 56.067-60.167 (4.10 s)
- **Feel:** endless quiet; she never knew.
- **Picture:** a) 56.07-56.6 DOOR-FACE x 0.85: she turns away. b) 56.6-58.55 YARD: from behind, the camera rises past her shoulder over wide smooth snow, firs, moon. c) 58.55-60.17 BOOTS: hem and boots, soles a finger above the snow.
- **Move:** a) eyes 56.15, head from `turn_round` - 0.1 to 88 deg in 9 f, cut ON the move. b) she arrives in the turn, the skirt swings out over 20 f; the head searches left, right. c) hem sways, boots hang.
- **Not seen:** one print anywhere; a shadow under the boots; her head between yaw 100 and 150.
- **CHECK:** 56.1, 56.4, 56.55, 56.65, 57.0, 57.6, 58.5, 58.6, 59.5, 60.1
```js
const a17 = (t, x) => SC.scene(cam(punch("DOOR-FACE", 0.85, [540, 780], [540, 900]), t, x, { z: 1.02, to: 56.6 }), t, { die: x.die, door: 98, wreath: false, cast: [ G("dg16", "bustFront", (p) => ({ st: { y: p.y - 3.4 * p.k, turn: track(t, 0, [56.3, 1, 9]) }, head: head(t, { yaw: (q) => track(q, 0, [x.cues.turn_round - 0.1, 88, 9]), look: (q) => track(q, [0, 0.4], [56.15, [1, 0.4], 4]), expr: "stunned" }) }))] });
const b17 = (t, x) => { const V0 = SH.view("YARD"), u = seg(t, 56.6, 60), V = cam({ ...V0, C: [64 - 30 * u, 352 + 16 * u, 128 + 22 * u], pitch: 8 + 3 * u }, t, x, { z: 1.03, from: 56.6, to: 58.55 });
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, cast: [ G(at("dg", -40, 340, 178, -8), "back", { st: { lean: 0.4 * breath(t), sway: track(t, 5, [56.6, 0, 20, 0.2]) }, head: head(t, { yaw: (q) => track(q, 170, [57.0, 186, 14], [57.9, 176, 14]), pitch: (q) => track(q, 0, [57.0, 12, 14]) }) })] }); };
const c17 = (t, x) => { const V = cam("BOOTS", t, x, { z: 1.05, at: [540, 1200], from: 58.55 }), s = at("dg", -58, 352, 180, -20);
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, cast: [ { spot: s, shadow: false, draw: (p) => { const b = girlBody("hover", { x: p.x, y: p.y, k: p.k, t, colours: LD.person(girlCol(1), "out"), double: 1, sway: breath(t) }); return b.back + b.front; } }] }); };
D[17] = (t, x) => t < 56.6 ? a17(t, x) : t < 58.55 ? b17(t, x) : c17(t, x);
```

## Shot 18 · 60.167-64.467 (4.30 s)
- **Feel:** now we are afraid of her.
- **Picture:** a) 60.17-62.2 SHIELD: over the double's shoulder, Papa steps into the door behind the mirror. b) 62.2-64.47 HANDS: Mama's hand closes round Klara's.
- **Move:** a) the step takes 12 f, she rocks back 4.5 deg; he looks at her, back to Mama, at her. b) `holdHands` runs backwards (open 1 -> 0 in 22 f) and is shut ON `hands_close`, one squeeze 6 f.
- **Second watch:** a) the glass shows the empty yard where she stands.
- **Not seen:** Mama and Klara behind Papa: he covers them.
- **CHECK:** 60.2, 60.4, 61.3, 62.1, 62.25, 62.4, 62.52, 63.0, 64.4
```js
const a18 = (t, x) => { const V = cam("SHIELD", t, x, { z: 1.05, at: [600, 900], to: 62.2 }), st = seg(t, 60.2, 12), m = { at: [44 - 28 * st, 356, 100 + 3 * Math.sin(Math.PI * lin(t, 60.2, 12)) - 8], yaw: 180, tilt: 0 }, cor = DW.mirrorPoly(V, m, DW.MIRROR.w, DW.MIRROR.h);
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, mirror: { m, dz: -10 }, cast: [
    Pa(at("papa", 72 - 28 * st, 356, 180), "holdMirror", { st: { corners: cor, step: lin(t, 60.2, 14) }, head: head(t, { expr: (q) => exprs(q, "urgent", [61.2, "stern", 8]), look: (q) => track(q, [-0.7, 0.4], [61.25, [0.8, 0.2], 4], [61.8, [-0.7, 0.4], 4]), yaw: (q) => track(q, -14, [61.3, 24, 9], [61.85, -10, 9]), talk: (q) => x.talk("L17", q) }) }),
    G(at("dg", -46, 330, 6, -8), "back", { st: { lean: track(t, 1.5, [60.25, -3, 9, 0.1]), sway: track(t, 0, [60.25, 2, 12], [60.8, 0, 14]) } })] }); };
const b18 = (t, x) => { const h = x.cues.hands_close, V = cam(punch("HANDS", 1.0, [540, 960]), t, x, { z: 1.05, at: [540, 960], from: 62.2 });
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, cast: [], over: () => holdHands({ p: [520, 1000 + 6 * breath(t, 2.8)], k: 780, t, open: 1 - lin(t, h - 0.6, 22), squeeze: track(t, 0, [h + 0.1, 1, 6], [63.6, 0.6, 12]), mama: { colours: SH.mamaCol() }, girl: { colours: SH.klaraCol() } }).svg }); };
D[18] = (t, x) => t < 62.2 ? a18(t, x) : b18(t, x);
```

## Shot 19 · 64.467-68.367 (3.90 s)
- **Feel:** she counts, and understands what she could do.
- **Picture:** a) 64.47-66.0 CANDLES x 1.6: the last flame, she behind it. b) 66.0-67.35 DOOR-FACE x 0.92: her palm, then her eyes move. c) 67.35-68.37 FREE-HAND x 1.9: Klara's free hand, hanging.
- **Move:** b) the palm finishes coming up; ON `eyes_to_klara` ONLY the eyes go (4 f), the head 4 f later, the face goes flat (`cold`, 14 f). c) push 6 %: the camera wants the hand too.
- **Second watch:** there is no flame in her eyes, although it burns right before her.
- **Not seen:** c) the hand that Mama holds; any face.
- **CHECK:** 64.5, 65.5, 66.05, 66.5, 66.7, 66.9, 67.3, 67.4, 68.3
```js
const a19 = (t, x) => SC.scene(cam(punch("CANDLES", 1.6, [700, 950], [420, 1050]), t, x, { z: 1.05, at: [560, 1000], to: 66.0 }), t, { die: x.die, door: 98, snowIn: 0.3, room: { chair: false }, wreath: { lean: -1 }, cast: SH.doorFar(t, { mama: { head: { expr: "guard" } }, klara: { head: { expr: "fear" } }, dg: { head: head(t, { expr: "stunned", yaw: -38, look: [-0.4, 0.6] }) } }) });
const b19 = (t, x) => { const V = cam(punch("DOOR-FACE", 0.92, [540, 800], [540, 860]), t, x, { z: 1.05, at: [540, 860], from: 66.0, to: 67.35 }), e = x.cues.eyes_to_klara;
  return SC.scene(V, t, { die: x.die, door: 98, wreath: false, cast: [ G("dg16", "bustFront", (p) => ({ st: { y: p.y - 3.4 * p.k, ownPalm: 0.55 + 0.45 * lin(t, 66.0, 12) }, head: head(t, { yaw: (q) => track(q, 12, [e + 0.12, -8, 12]), pitch: (q) => track(q, 14, [e + 0.12, 2, 12]), look: (q) => track(q, [0.45, 0.9], [e, [-0.75, 0.35], 4]), expr: (q) => exprs(q, "stunned", [e + 0.1, "cold", 14]) }) }))] }); };
const freeHand = (z) => { const v = SH.view("FREE-HAND"), q = DW.place(v, at("klara", 82, 330, 180)); return punch(v, z, [q.x - 0.56 * q.k, q.y - 1.85 * q.k], [500, 1010]); };
const c19 = (t, x) => { const V = cam(freeHand(1.9), t, x, { z: 1.06, at: [540, 960], from: 67.35 }), kl = at("klara", 82, 330, 180), ma = at("mama", 84, 366, 180);
  return SC.scene(V, t, { die: x.die, wreath: false, cast: [ ...SH.letGoPair(V, t, { at: { mama: ma, klara: kl }, klara: { st: { sway: 0.8 * breath(t, 2.6) } } }) ] }); };
D[19] = (t, x) => t < 66 ? a19(t, x) : t < 67.35 ? b19(t, x) : c19(t, x);
```
