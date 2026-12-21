# Gardner heist: hand-over notes (shot spec v1, 3 Dec 2026)

Build from `SHOT-SPEC.md` (this folder). Below: files, owners, missing lib APIs, risks. Nothing is committed; the director
commits after the first draft review.

## Files, prefixes, who may touch what

- Board `heist.mjs`; scripts `gh-render.mjs`, `gh-mix.mjs`, `gh-make.sh` (copies of `../villisca/vl-*`, board path and
  `D=out/heist-draft` changed). Prefix `gh-` for scripts, sfx (`assets/sfx/ai/gh-*`) and music (`assets/music/ai/gh-p01..15`).
- Out dirs: `out/heist-draft/`, `out/heist-stills/`, `out/heist-strips/`. Voices: `out/heist/vo/<id>.wav` + `.words.json`.
- Board builder (Sonnet): creates and owns the four files above, nothing else. Copies code out of `gh-combined-sheet.mjs`;
  never imports or edits it.
- Lib owner: owns `tools/svg2d/lib/crime-heist-sets.mjs` and `crime-heist-people.mjs`; adds the MISSING items below, then flips
  `HAVE.<name>` in the board (the only board line they touch); reruns armcheck + headcheck on the combined sheet.
- Read only for everyone: `lines.json`, the wavs, `engine/soundgen/recipes-heist.json` (another thread), `STORY.md`,
  `DESIGN-*.md`, `SOL-*.md`, `FABLE-CHECK.md`, the three sheets.

## Numbers the builder must reproduce

- Play order = lines.json order (L28 after L34; no L19, L33). GAP keyed on the line itself (silence before it). No trim.
- `DUR` 122.34 s at voice speed (1x) = 116.5 s posted at the house 1.05x.
- 66 framings for 37 story shots; all <= 2.50 s except 35 (4.65 s, one push per STORY).
- Captions y 330 everywhere; eyes below y 640; cap tops at y >= 520; no lettering of ours.

## MISSING APIs (the libs do not export these yet; fallbacks + `HAVE` switch in SHOT-SPEC section 6)

1. `P.gloveArm({ edge, at, wrist:[x,y], elbow?:[x,y], pose, handPx, rot, who, bar?:{d,fill} })` -> svg, calls `logArm`; plus an
   `o.hand(x, y, rot, s)` callback in `GH.walletClose(t, o)` and `GH.tapePOV(t, o)`. Shots 11, 13, 17a/b, 18a/c/e, 20, 21c, 23a/b, 31a/b. P1.
2. `dutch3(K, t, { canvasLift: 0..1 })`: liftedCanvas centre y 0.70 -> 1.00 + fold band phase. 18a/c/e. P1.
3. `plain3(K, t, { keyX: px })`: default 900; gradient and rim mirror. 35b. P2.
4. `P.cast(who, { stairs: { rise: 0.19, run: 0.22, dir: -1 }, walk })`: feet plant on tread tops. 30a, 33a. P1.
5. `dutch3(K, t, { etchOff: [dx, dy, dz] })`: the etching leaves the wall in the glove. 21c. P2.
6. `gallery3(K, t, { eagleOff: true })`: hides the pole eagle; the board draws `GH.props.eagle({ snap: 1 })` in the palm. 23b. P2.
7. `office3(K, t, { tear: 0..1 })`: the printout tears off along the bar. 31b. P3.
8. `lobby3`: cull cinder lines on walls facing away (as `lit()`). 10, only if the stills show lines across faces.
9. `P.cast(who, { e: { headphones: 1 } })`: band + 2 pads round the neck. 27a/b. P3.
10. `GH.props.keyRing({ drop: 0..1 })`: MORNING's keys slip and fall. 33a. P3.

## Decisions taken in the spec (the builder does not reopen them)

- Fit fixes by camera and marks: 3b console occluder, COP_T off left by 0.6 s; 5 COP_T whole, feet under the ledge;
  8 medium shot, no feet; 12 equal depth; 18a/c/e `canvas: 2`; 22a staggered in z, watch in a pale arch; 25 the 24a end
  framing; 29 GUARD2 back right; 30 split into 30a (stairs arrival) and 30b (both guards' heads in); 33a MORNING on the
  stairs, GUARD in 33c; 35b key from screen left; 37b head 315 px.
- Occluders use a mask (hulls overlap). `stand()` skips the feet-depth test when `headY` is given (10, 14, 16a, 30b, 33c).
- Departures D1-D10 in SHOT-SPEC section 7.

## Risks

- Music: Sol timed the takes to a 99 s posted cut; ours is 116.5 s. Re-takes at posted length (span / 1.05): P01 8.7,
  P06 6.4, P08 7.8, P09 8.3, P11 9.0, P13 12.4, P14 6.7, P15 14.7 s. Until then those takes end early on their own taper.
- Shot 35 is 4.4 s posted (rule 2.5 s); outside the 10 s opening, so openingcheck passes; Jonny may want a cut.
- Stairs (30a, 33a): stepped fallback until MISSING 4; watch the foot plants on the strip.
- Cameras behind walls (10, 30a, 30b) rely on back-face culling; lobby cinder lines may cross faces (MISSING 8).
- Luminance trims in 3b and 22a are veils estimated from measure-v2; re-measure on the draft.
- Small heads: 27a 80 -> 71 px (a wide; design 190), 32a 98/84 (silhouettes), 33a MORNING ~105, 21b COP_T ~94. Phone sheet.
- PENDING library sounds need Jonny's yes (`PENDING = false` until then): ax-creak, cl-lock, bus-thud, drip, dr-breath,
  glass-smash, ax-door, dr-wind, hk-steps-above, ax-bell.
- 36b (the callback to 14) is the director's picture choice; Jonny may prefer the poster.
