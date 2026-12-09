# Crime cast: base + identity = character (DESIGN-TALKER, look C, kit skins)
- `lean.mjs` = layer 1, the LEAN base: `LEAN_PROP` (inline until `PROPS.lean` lands), `leanSkin(id)`, `leanCh(name, id)`.
  It holds the suit, shirt V, collar, lapels, buttons, hem, cuffs, shade, folds, the slim mitten and the bald head
  (skull + ears) with the drawing code for eyes, brows, nose, mouth, hair keys. `id = {}` is the bald base.
- `talker.mjs` = layer 2, identity only: face numbers, hair polygon and strands, tie, welt, expressions. `TALKER` is a kit `ch`.
- An identity passes `{ suit, shoe, skin, jaw, hair(F), features(F, mode), slot(H), after(H), light }` to `leanSkin`; headers list the keys.
- A new person = a new `id` file on the same base (the COMPACT base, DESIGN section 5, is not built yet).
- Draw: `drawFigure(TALKER, pose, { x, y, k, yaw, owner })`; `pose.expr` neutral | amused | concerned | { from, to, u }; `pose.talk` 0..1.
- Lines: #3A2A22, outer 0.018 k (2.5-6.5 px), inner 0.011 k, fine 0.009 k; tones: two per material. Acting shots need k >= 150.
- Proof: `node tools/svg2d/scenes/crime-cast-talker.mjs <outdir>`; test: `node tools/svg2d/cast-talker-selftest.mjs`.
- Open: hair is a plain quiff (no curl art), seated crossed legs and the pocket hand are not kit poses, lapel shade edge not built.
