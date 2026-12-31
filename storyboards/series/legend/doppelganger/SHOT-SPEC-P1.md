# Shot spec, shots 1-9 (Opus helper, 22 Dec 2026; times = 1x board seconds)
Each entry's code block has RUN and been looked at in a still at several times: paste it into your slice and keep every number. The prelude (imports) and the slice list are in `SLICES.md`; helpers are in the header of `shared.mjs`.
Order in a slice: the parts `a13`, `b13` ... first, `D[13]` last, `export const shots = [{ shot: 13, draw: D[13] }]`. All times inside a block are board seconds; cues come from `x.cues`.
Not in the code and valid for every shot: blinks run by themselves (the double never blinks, except in 12); breath and weight run through `breath()`; plaits lag through `head(t, { yaw: fn })`.
**CHECK** = the frames you render and look at once. A fault you may fix alone: a gap at a joint, a hand off its point by more than 3 px, a pop between two frames. Anything else goes in your report, not into the picture.

## Shot 1 · 0.000-3.000 (3.00 s)
- **Feel:** one girl twice; cold outside, warm inside; at 0.4 s the eyes meet. Reads in 1 s.
- **Picture:** PANE, push 4 % on the two noses. Matches key-I1 in frame 0: the pair big, noses either side of the glass, wreath and parents small above Klara.
- **Move:** Klara's eyes leave the bowl 4 f before the cue and arrive on it, her head lifts 9 deg with a small overshoot, only then her brows. The double starts 4 f after her: one is a breath late, nobody must notice. 1.5 s both lean in.
- **Layers:** parents behind the table top; Klara's body, table edge + bowl (`nearTable`), then her hands; the glass line last.
- **Second watch:** no snow on the double's hair, no glint in her eye, Klara has both her glint and a shadow.
- **Not seen:** the double's feet; a second table edge that floats (it runs out of the frame on the right).
- **CHECK:** 0.0, 0.27, 0.4, 0.7, 1.7, 2.9
```js
D[1] = (t, x) => {
  const m = x.cues.eyes_meet, V = cam("PANE", t, x, { z: 1.04, at: [470, 1150] });
  return SC.scene(V, t, { die: x.die, wreath: { at: [47, 48, 80] }, pane: { clear: [[860, 1500]] }, cast: SH.paneCast(t, x, {
    klara: { head: head(t, { expr: (q) => exprs(q, "calm", [m + 0.1, "wonder", 7]), look: (q) => track(q, [-0.1, 0.8], [m - 0.13, [-0.9, 0], 4]), pitch: (q) => track(q, 9, [m - 0.03, 0, 9, 0.06]) }), st: { lean: track(t, 1.5, [m + 0.05, -0.5, 14], [1.6, 1.2, 26]) } },
    dg: { head: head(t, { expr: (q) => exprs(q, "hope", [m + 0.2, "stunned", 8], [1.7, "wonder", 12]), look: (q) => track(q, [0.6, 0.35], [m, [0.9, 0], 4]) }), st: { lean: track(t, 0, [1.5, 1.4, 24]) } } }) });
};
```

## Shot 2 · 3.000-7.100 (4.10 s)
- **Feel:** she has everything: face, chair, mama. Envy, then a sting on "mama".
- **Picture:** PANE-KLARA with cy 500 (face over the caption), push 5 %. Seen with the double's eyes: the double is NOT in this frame.
- **Move:** 3.25 eyes to us, 3.35 head -84 -> -40, 3.7 the smile grows 16 f. Mama comes from the right at w - 1.0 (w = the word "mama.", 6.424), her hand lands on the hair at w - 0.1 and strokes down for 16 f; Klara's head gives way 5 deg, eyes up to her, back to us. 6.45 the hand leaves the table: shot 3 cuts on that move.
- **Layers:** Papa behind the table; Mama's body behind Klara (z 110); Klara; Mama's arm and hand over Klara's hair (z 60). Mama's own near arm is hidden: the stroking arm is it.
- **Second watch:** Mama never looks at the window. Papa's spoon goes on.
- **Not seen:** a third arm on Mama; frost over Klara's mouth. Weight is near the cap in the pane part: add nothing.
- **CHECK:** 3.1, 3.5, 4.2, 5.8, 6.4, 6.7, 7.0
```js
D[2] = (t, x) => {
  const w = x.word("L02", "mama."), pass = lin(t, w - 1.0, 60), V = cam(view("PANE-KLARA", { cy: 500 }), t, x, { z: 1.05, at: [500, 900] });
  return SC.scene(V, t, { die: x.die, frost: 0.6, wreath: { at: [88, 60, 80] }, pane: { frost: 0.6, corner: { reach: 0.2 } }, cast: [
    tab(Pa("papa1", "tableSmall", { st: { u: 0.5 - 0.5 * Math.cos(t * 1.3 + 2) }, head: { expr: "calm" } })),
    G("klara1", "paneSit", (p) => ({ st: { lean: track(t, 0, [3.4, 2, 26], [w - 0.1, -1.5, 14]), near: { to: "palmSide", u: lin(t, 6.5, 18), grip: track(t, [p.x + 0.1 * p.k, p.y - 2.45 * p.k], [6.45, [p.x - 0.42 * p.k, p.y - 3.0 * p.k], 22]) } },
      mid: ({ body }) => SH.nearTable(body, { k: p.k }),
      head: head(t, { yaw: (q) => track(q, -84, [3.35, -40, 14, 0.05]), expr: (q) => exprs(q, "wonder", [3.7, "softSmile", 16], [w, "happy", 12]), look: (q) => track(q, [-0.8, 0], [3.25, [-0.1, 0.05], 5], [w - 0.15, [0.6, -0.5], 5], [w + 0.4, [-0.1, 0], 5]), roll: (q) => track(q, 0, [w, -5, 12], [w + 0.5, -1, 12]) }) })),
    ...(t > w - 1.05 ? strokeMama(t, V, w) : []) ] });
};
// Mama passes behind the chair and strokes Klara's hair: her body behind Klara, her arm over the hair (a second actor)
const strokeMama = (t, V, w) => { const sp = at("mama", track(t, 150, [w - 1, 66, 32], [w + 0.35, 54, 20]), 108, 200), q = DW.place(V, "klara1"), P0 = DW.place(V, sp), g = track(t, [q.x + 1.5 * q.k, q.y - 4.6 * q.k], [w - 0.5, [q.x + 0.32 * q.k, q.y - 4.36 * q.k], 12], [w, [q.x + 0.5 * q.k, q.y - 3.95 * q.k], 16]);
  return [Ma(sp, "stand", { st: { sway: 0.6 * Math.sin((t - w) * 4), lean: -3, near: { hide: true } }, head: { expr: "loving", yaw: -28, pitch: 20 } }, { z: 110 }), { spot: sp, z: 60, shadow: false, draw: (p) => handOnShoulder(g, { k: p.k * 1.12, from: [p.x - 0.5 * p.k, p.y - 4.7 * p.k], view: "front", bend: 1, colours: SH.mamaCol() }).svg }]; };
```

## Shot 3 · 7.100-8.433 (1.33 s)
- **Feel:** tender: they fit exactly.
- **Picture:** PANE-PALM, palms on the glass line x 540, y 960; both noses at the edges. Push 3 %, no drift: the contact point stays fixed.
- **Move:** the double's palm lies there already. Klara's comes up on its arc (26 f, started in shot 2) and lands ON `palm_lands`; press 5 f; then 14 f the frost on HER side melts to a clear print.
- **Second watch:** the frost at the double's palm stays whole. Nobody points at it.
- **Not seen:** any gap or overlap of the palms over 3 px, the end of the window bar (`bar: false`).
- **CHECK:** 7.13, 7.3, 7.37, 7.6, 8.0, 8.4
```js
D[3] = (t, x) => {
  const p = [540, 960], c = x.cues.palm_lands, V = cam("PANE-PALM", t, x, { z: 1.03, at: p, drift: 0 });
  return SC.scene(V, t, { die: x.die, wreath: false, pane: { frost: 1, bar: false, clear: [[760, 1180]], melt: { y: 960, h: 300, u: lin(t, c, 14) } }, cast: [
    SH.palmActor(V, { p, k: 760, t, press: seg(t, c, 5), left: { head: { expr: "wonder", look: [0.9, 0.3] } }, right: { up: lin(t, c - 26 / 30, 26), head: { expr: "softSmile", look: [-0.9, 0.3] } } })] });
};
```

## Shot 4 · 8.433-15.800 (7.37 s)
- **Feel:** the rule and its price. Which one goes?
- **Picture:** four setups. a) 8.43-10.6 PANE x 1.18: flame 1 dies between the two heads. b) 10.6-12.25 WREATH: three left, the parents eat behind it. c) 12.25-14.05 PANE x 1.75, only the two faces, no parents, no wreath: "one of you is gone". d) 14.05-15.8 WREATH x 1.85, low over the three flames; the right-most is the one that will be last (19).
- **Move:** a) Klara's eyes go up to the flame 3 f after it leans, the double's 3 f later; Klara comes back to her, the double stays with the flame. c) Klara starts to smile at 12.9 while the double looks down at the palms.
- **Second watch:** the double never says hello back: only Klara smiles.
- **Not seen:** the bench in front of the wreath (`people` list), the free chair, any flame reflected in the double's eyes. b) is the heaviest picture of the film: keep `max: 0.5`.
- **CHECK:** 8.5, 9.1, 9.4, 10.5, 10.7, 12.2, 12.3, 13.2, 14.1, 15.7
```js
const a4 = (t, x) => { const f1 = x.cues.flame1_dies, V = cam(punch("PANE", 1.18, [470, 1130], [500, 1160]), t, x, { z: 1.04, at: [500, 1100], to: 10.6 });
  return SC.scene(V, t, { die: x.die, wreath: { at: [47, 48, 80] }, pane: { clear: [[820, 1600]] }, cast: SH.paneCast(t, x, {
    klara: { head: head(t, { expr: (q) => exprs(q, "softSmile", [f1 + 0.3, "wonder", 9]), look: (q) => track(q, [-0.9, 0], [f1 + 0.1, [0.3, -0.8], 4], [f1 + 0.9, [-0.9, 0], 4]) }) },
    dg: { head: head(t, { expr: (q) => exprs(q, "wonder", [f1 + 0.35, "stunned", 8]), look: (q) => track(q, [0.9, 0], [f1 + 0.2, [0.6, -0.8], 4]) }) } }) }); };
const b4 = (t, x, z = 1.05, to = [540, 1000], p = [540, 1000], z0 = 1) => SC.scene(cam(punch("WREATH", z0, p, to), t, x, { z, at: to, from: t < 12 ? 10.6 : 14.05, to: t < 12 ? 12.25 : 15.8 }), t, { die: x.die, wreath: { lean: 1 }, room: { chair: false, people: ["mama1", "papa1", "klara1"], max: 0.5 }, cast: [
    Ma("mama1", "tableSmall", { st: { u: 0.5 - 0.5 * Math.cos(t * 1.5) }, head: { expr: "loving" } }), Pa("papa1", "tableSmall", { st: { u: 0.5 - 0.5 * Math.cos(t * 1.3 + 2) }, head: { expr: "calm" } })].map(tab) });
const c4 = (t, x) => { const V = cam(punch("PANE", 1.75, [470, 1130], [540, 1080]), t, x, { z: 1.05, at: [540, 1080], from: 12.25, to: 14.05 });
  return SC.scene(V, t, { die: x.die, wreath: false, pane: { clear: [[500, 1700]] }, cast: SH.paneCast(t, x, { far: false, klara: { head: head(t, { expr: (q) => exprs(q, "wonder", [12.9, "softSmile", 18]), look: [-0.9, 0] }) }, dg: { head: head(t, { expr: "stunned", look: (q) => track(q, [0.9, 0], [12.9, [0.85, 0.7], 5], [13.6, [0.9, 0], 5]) }) } }) }); };
D[4] = (t, x) => t < 10.6 ? a4(t, x) : t < 12.25 ? b4(t, x) : t < 14.05 ? c4(t, x) : b4(t, x, 1.06, [540, 1040], [700, 880], 1.85);
```

## Shot 5 · 15.800-19.800 (4.00 s)
- **Feel:** loud and silent at once: she hammers, inside they pour milk.
- **Picture:** KNOCK: along the wall over her shoulder, through the window to the parents. Push 4 %.
- **Move:** `hits` lands on the three `fist` cues, the body follows 1.2 deg. The shutter (north) swings out from 18.07 and bangs flat ON `shutter`, bounces twice. Klara inside smiles until 17.6, then tips her head: she sees the fist, hears nothing.
- **Hands:** fist on the pane point P (projected from [-2, 152, 128]); it never goes through the glass.
- **Second watch:** the pane does not tremble, no snow falls from the sill at the blows.
- **Not seen:** her feet, a mark on the glass, a sound line of any kind.
- **CHECK:** 16.0, 16.2, 16.3, 16.5, 17.2, 17.9, 18.4, 18.6
```js
D[5] = (t, x) => {
  const h = hits(t, x.cues.fist), s = x.cues.shutter, V = cam("KNOCK", t, x, { z: 1.04, at: [600, 800] }), P = DW.camera(V).project([-2, 152, 128]);
  return SC.scene(V, t, { die: x.die, frost: 0.34, shutter: track(t, 0.12, [s - 0.33, 0.6, 10], [s - 0.07, 0, 2], [s + 0.03, 0.22, 7], [s + 0.3, 0, 5], [s + 0.5, 0.1, 9]), out: {}, cast: [
    G(at("dg", -50, 178, -35), "knockBack", { st: { hit: h.hit, p: [P.x + 3 * h.shake, P.y], lean: 1.2 * h.hit, sway: 1.5 * breath(t, 3, 1) } }),
    tab(Ma("mama1", "pour", { st: { u: 0.5 + 0.5 * Math.sin((t - 16.6) * 1.6), milk: 0.62 }, head: { expr: "loving" } })), tab(Pa("papa1", "cutBread", { st: { u: t * 1.1 }, head: { expr: "calm" } })),
    G(at("klara", 34, 128, 190, -20), "bustFront", (p) => ({ st: { y: p.y - 3.4 * p.k }, head: head(t, { expr: (q) => exprs(q, "softSmile", [17.6, "puzzled", 10]), yaw: (q) => track(q, 0, [17.7, 14, 10]), roll: (q) => track(q, 0, [17.7, 8, 12]) }) }))] });
};
```

## Shot 6 · 19.800-24.000 (4.20 s)
- **Feel:** funny for a second, then not.
- **Picture:** a) 19.8-21.4 TABLE x 1.15: Klara from behind at the window, outside the double's face, Mama's shoulder on the left. b) 21.4-24.0 GLASS-IN: from the pane into the room, frost in the corners: Klara points straight at us.
- **Move:** a) hand to the sleeve at 20.0, two small tugs; at 20.6 Klara tips her head: the double does NOT (the line, seen). b) eyes 21.4, arm 21.45, head 21.5; tug 21.55; Mama bends to her, 22.95 her face turns to the glass in 6 f (quick through the blank cheek).
- **Hands:** Klara's pinch and Mama's sleeve share the point H. The far hand points past the lens, lower left.
- **Layers:** a) the double outside behind the glass; Mama, Klara, wreath in front. b) Klara over Mama (z 60).
- **Not seen:** Mama's face resting between yaw 110 and 150.
- **CHECK:** 20.0, 20.4, 21.0, 21.5, 21.8, 22.4, 22.95, 23.05, 23.2, 23.9
```js
const a6 = (t, x) => SC.scene(cam(punch("TABLE", 1.15, [540, 960], [560, 1000]), t, x, { z: 1.04, at: [520, 900], to: 21.4 }), t, { die: x.die, frost: 0.35, cast: [
    G(at("dg", -30, 136, 0, -14), "bustFront", (p) => ({ st: { y: p.y - 3.4 * p.k }, head: { expr: "hope" } })),
    Ma(at("mama", 66, 194, 200), "standBack", { st: { lean: track(t, 0, [20.3, 2, 12]), sway: 0.4 * breath(t, 4) } }),
    G("klara6", "back", (p) => ({ st: { lean: track(t, 0, [20.0, -3, 10, 0.1]), far: { grip: track(t, [p.x - 0.5 * p.k, p.y - 2 * p.k], [20.0, [p.x - 0.98 * p.k, p.y - 2.8 * p.k - 8 * Math.sin((t - 20.3) * 14) * (t > 20.3 && t < 20.8 ? 1 : 0)], 9]), to: "pinch", u: lin(t, 20.0, 8) } }, head: head(t, { yaw: (q) => track(q, 176, [20.75, 160, 9]), roll: (q) => track(q, 0, [20.6, 9, 12]) }) })) ] });
const b6 = (t, x) => { const V = cam("GLASS-IN", t, x, { z: 1.05, at: [500, 900], from: 21.4 }), kl = at("klara", 74, 186, 214), ma = at("mama", 92, 226, 40), pull = lin(t, 21.55, 26);
  const q = DW.place(V, kl), H = [q.x + 0.86 * q.k, q.y - (3.24 - 0.14 * Math.sin(Math.PI * pull)) * q.k];
  return SC.scene(V, t, { die: x.die, wreath: false, over: () => FR.frostCorners([[-30, -30], [1110, -30], [1110, 1950], [-30, 1950]], 1, { reach: 0.3 }), cast: [
    Ma(ma, "tugged", (p) => ({ st: { u: lin(t, 21.6, 27), point: H }, head: { ...(t > 22.95 ? { yaw: track(t, -132, [22.95, -34, 6, 0.05]), pitch: 6 } : {}), expr: exprs(t, "loving", [22.9, "peer", 12]), look: track(t, [0, 0], [23.3, [0.3, 0], 5]) } })),
    G(kl, "tug", { flip: true, st: { pull, near: { grip: H }, far: { grip: track(t, [q.x - 0.6 * q.k, q.y - 2.1 * q.k], [21.45, [q.x - 1.3 * q.k, q.y - 3.35 * q.k], 11, 0.08]) } }, head: head(t, { yaw: (z) => track(z, 30, [21.5, -14, 9, 0.05]), look: (z) => track(z, [0.8, -0.5], [21.4, [-0.1, 0.1], 4], [22.7, [0.8, -0.6], 4], [23.2, [-0.1, 0.1], 4]), expr: (z) => exprs(z, "puzzled", [22.6, "fear", 14]), talk: (z) => x.talk("L05", z) }) }, { z: 60 })] }); };
D[6] = (t, x) => t < 21.4 ? a6(t, x) : b6(t, x);
```

## Shot 7 · 24.000-25.933 (1.93 s)
- **Feel:** she sees me! ... she sees me.
- **Picture:** GLASS-NEAR: one pane holds her whole face. Push 5 %.
- **Move:** she steps in 12 f, hand flat over the brow; the eyes search, find us at 24.7; the smile dies over 16 f. 25.15 the hand drops and leaves the frame down right (to the latch), the eyes go 6 f before it.
- **Second watch:** there is no reflection of the girl in the pane.
- **Not seen:** a bar or fern over Mama's eyes or mouth; no caption here.
- **CHECK:** 24.05, 24.35, 24.7, 25.1, 25.4, 25.85
```js
D[7] = (t, x) => { const m = x.cues.mama_at_glass, V = cam("GLASS-NEAR", t, x, { z: 1.05, at: [540, 800] });
  return SC.scene(V, t, { die: x.die, frost: 0.45, wreath: false, cast: [ Ma(at("mama", track(t, 56, [24.0, 26, 12, 0.05]), 122, 180), "glassFront", { st: { u: lin(t, 25.15, 24), lean: breath(t) * 0.5 },
    head: head(t, { expr: (q) => exprs(q, "loving", [m, "peer", 8], [m + 0.45, "dread", 16]), look: (q) => track(q, [-0.5, 0.2], [m, [0.3, 0.1], 5], [m + 0.35, [0, 0.12], 5], [25.35, [0.7, 0.4], 5]), roll: (q) => track(q, -4, [m + 0.3, 2, 14]) }) })] }); };
```

## Shot 8 · 25.933-29.133 (3.20 s)
- **Feel:** relief: the door opens.
- **Picture:** a) 25.93-27.75 RUN-NEAR, the camera runs along with her left to right; the door swings in from `door_opens` in 13 f, Mama in the light. b) 27.75-29.13 DOOR-FACE x 0.8: she comes at us, arms out.
- **Move:** a) one step 0.4 s; the face goes from crying to hope at 26.3. b) she slows down (ease out), body bobs with the steps and dies out, from 28.75 her face falls: Mama is not opening her arms.
- **Second watch:** smooth snow behind her.
- **Not seen:** feet (they are under the frame line in both setups: if the hem's lower edge shows boots, lower `cy` by 30), prints, spray.
- **CHECK:** 26.0, 26.2, 26.5, 27.2, 27.7, 27.8, 28.4, 29.1
```js
const a8 = (t, x) => { const o = x.cues.door_opens, u = clamp((t - 26.1) / 1.9), y = 205 + 105 * u, V0 = view("RUN-NEAR", { C: [-330, track(t, 235, [26.1, 318, 54]), 92] });
  return SC.scene(V0, t, { die: x.die, frost: 0.7, shutter: 0.1, door: 84 * SH.seg(t, o, 13), doorSnow: 0.5, cast: [
    G(at("dg", -92, y, 78, -20), "run", { st: { phase: (t - 26.1) / 0.4, near: {}, }, head: head(t, { expr: (q) => exprs(q, "cry", [26.3, "hope", 8]), look: [0.8, -0.2], talk: (q) => x.talk("L06", q) }) }),
    Ma(at("mama", 40, 352, 180), "stand", { st: { }, head: { expr: "guard" } })] }); };
const clamp = (v) => Math.max(0, Math.min(1, v));
const b8 = (t, x) => { const u = clamp((t - 27.75) / 1.25), e = 1 - (1 - u) ** 2, bob = Math.abs(Math.sin((t - 27.75) * Math.PI / 0.4)) * (1 - e);
  return SC.scene(cam(punch("DOOR-FACE", 0.8, [540, 960], [540, 960]), t, x, { z: 1.03, from: 27.75 }), t, { die: x.die, door: 90, frost: 0.5, cast: [
    G(at("dg", -120 + 86 * e, 346, 0, -8), "stand", (p) => ({ st: { turn: 0, y: p.y - 0.08 * p.k * bob, lean: 2 * Math.sin((t - 27.75) * Math.PI / 0.4) * (1 - e), near: { at: [p.x - 0.86 * p.k, p.y - 2.6 * p.k], pose: "open" }, far: { at: [p.x + 0.86 * p.k, p.y - 2.66 * p.k], pose: "open" } }, head: head(t, { yaw: 0, expr: (q) => exprs(q, "hope", [28.75, "cry", 9]), look: [0, -0.35], talk: (q) => x.talk("L06", q) }) }))] }); };
D[8] = (t, x) => t < 27.75 ? a8(t, x) : b8(t, x);
```

## Shot 9 · 29.133-30.867 (1.73 s)
- **Feel:** shock: the same face, behind Mama's skirt.
- **Picture:** a) 29.13-29.75 DOOR-OUT x 1.35 over the double's shoulder. b) 29.75-30.87 CANDLES: the wreath big, behind it Mama and Klara on the left, the double on the right; flame 2 dies between them.
- **Move:** a) Mama recoils 15 f and throws the arm across; Klara's face slides out from behind the skirt (`peek`, 11 f); the double rocks back 6 deg and her skirt swings through. b) the flame leans AWAY from the double (`lean: -1`).
- **Layers:** a) Klara behind Mama's skirt, Mama's hand over Klara, the double in front.
- **Second watch:** Klara throws a shadow, the double none.
- **Not seen:** the double's boots.
- **CHECK:** 29.15, 29.35, 29.5, 29.7, 29.8, 30.0, 30.2, 30.8
```js
const a9 = (t, x) => SC.scene(cam(punch("DOOR-OUT", 1.35, [620, 800], [600, 820]), t, x, { z: 1.03, to: 29.75 }), t, { die: x.die, door: 98, snowIn: 0.2, cast: [
    ...SH.guardPair(t, { step: lin(t, 29.13, 15), peek: seg(t, 29.3, 11), klara: { head: head(t, { expr: "fear", look: (q) => track(q, [0.6, 0], [29.5, [-0.5, 0.1], 4]) }) }, mama: { head: head(t, { expr: (q) => exprs(q, "dread", [29.4, "guard", 10]), look: [-0.4, 0.4] }) } }),
    G(at("dg", -56, 312, 6, -8), "back", { st: { lean: track(t, -4, [29.2, 1.5, 9, 0.1]), sway: track(t, 5, [29.2, -1, 16, 0.2]) } })] });
const b9 = (t, x) => { const V = cam("CANDLES", t, x, { z: 1.04, at: [540, 900], from: 29.75 });
  return SC.scene(V, t, { die: x.die, door: 98, snowIn: 0.25, room: { chair: false }, wreath: { lean: -1 }, cast: [
    ...SH.doorFar(t, { mama: { head: { expr: "guard" } }, klara: { head: { expr: "fear" } }, dg: { head: { expr: "stunned" } } })] }); };
D[9] = (t, x) => t < 29.75 ? a9(t, x) : b9(t, x);
```
