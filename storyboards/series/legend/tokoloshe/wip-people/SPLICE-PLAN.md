# T3a round 2 splice plan (from round-1 builder; line numbers = a fresh `cp tools/svg2d/lib/legend-adze-people.mjs` copy)
Chunks here are new code, written but never run. Splice bottom-up so line numbers hold:
- 540-590 -> girl/gogo factories + poses (write these). Keep joints, anchors, faceAt, project (591-604). In pose(): at.flip = o.flip.
- 606-624 -> stone, brick, broom props. In held: ang: fl*(rot+A.ang).
- 495-538 -> draw.js (flip-aware group, setup, drawFigureRaw, drawFigure without toneSvg).
- 425-491 -> bodies.js (girlBody, gogoBody, legCols).
- 323-373 -> heads.js (girlHead, gogoHead, dotRing, dotField, headSvg).
- 305-311 -> skin.js (skinOf).  143-147 -> light.js (lightOf).  101-115 -> rim.js (rimSvg).  1-65 -> A-header-fig.js (header + FIG).
Other edits: neckSvg drop the sister mark; armSvg drop the sister rimBox, add `wet` streaks; handOf pass mitten:true; eyesE take
extra.gap (4.4 eye offset), M.netFold -> M.girlHair; faceCommon drop blush, pass gap; mouthE `part` draws the tooth gap when E.gap;
paint: M.rimAmber -> M.amberRim, M.backEdge -> M.wallMoon.
Rig: const fl = at.flip ? -1 : 1; R.px + R.loc take fl; lookAt dx = fl*(px - at.x)/ku; free legs: if g.thighDir, K3 = H3 +
norm(thighDir)*thigh, A3 = K3 + norm(shinDir)*shin, fr(dz,dy) = A3 + footDir*dz - soleDir*dy; armTarget: if h.aim return Sh +
rot2([fl*cos a, sin a], -rot)*reach*(ua+fa+0.4*hand); logHeadOf rot gets fl.
Then poses (girl): stand (yaw 40), bare_feet, asleep_foot (k, o.eyes), fan, whisper (rot ~ -40), wick, blanket_fling, sees_dent, kick.
gogo.stand with stoop. people-sheets.mjs from adze/people-sheets.mjs: turn sheet (yaw 0/45/90/180, both, 138 u + 152 u guides) +
girl bed-pose cells -> out/legend-tokoloshe/sheets/. armcheck + handcheck; commit the lib + sheets script only.
