## K1 slots
- man hair `topknot` (knot 0.3, wrap key `wrap`), `wild` (9 tufts), garment `robe`; `topKnot()` is exported from man.mjs.
- elder hair `topknot`, face `longbeard` (white brows, no blush).
- woman hair `loops`; pose.expr `shut` (key `tie` optional).
- Colours: `sash`, `lining`, `wrap`, `brow`.
## F1 skin.mjs
- `skin.mjs`: `skinCloth(person, state, u, { at, dir, lining, shake })` = any stock person as an empty cloth skin (flat on a table with lips painted in 2 strokes / held + shake / slide / pile / roll; eyes are real holes, cream silk lining, `lining` = a second person's face inside); `skinLast()` gives grips, mouth and brush-tip points. Painted Skin, 11 Dec 2026.
- man.mjs (fix pass): head `scholar` + topknot from behind: hair to the nape (0.38 sides / 0.44 middle), thin nape strip, ears;
  at yaw 90-120 the far-side hair reaches lower.
- skin.mjs (fix pass): o.eyes "holes" (default) = dark almond eye holes with a soft rim, no iris; "painted" = the worn face;
  the held skin gets loose hair falling past the shoulders.
