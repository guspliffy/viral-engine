# FINDINGS: folklore (legend) builders, max 8 KB. The director pastes builders' LEARNED bullets here; READ it instead of the libs.

## Stock cast (recipe A, from PR #498, 10 Dec 2026)
- limbgate alone samples too coarsely: always also run `armcheck` / `legcheck --every 0.1` on a proof board.
- contactcheck pairs planted feet by index: a stance handover with no double support reads as FOOT_SLIDE; give >= 1/12 s double support.
- folklimbs flatArm flips the elbow side when an arm passes near straight: route hands via a straight arm.
- ARM_POP is in screen px, so body speed counts (slow runs / turnarounds); a scripted strike is marked "intended: <why>".
- Bridges must turn the body with its feet and move the pelvis on its world path.
- `makeStock` accepts `colours: {}` overrides (stock.mjs l.43): costume colours need no new palette.
- Krampus `head()` (legend-krampus-beast.mjs) has wedge sockets, pinpoint eyes, jaw, speak shapes, steam; Mano `gripAnkle` (legend-mano.mjs) has back/front layering and staggered fingers.
- `folkFigure` logs arms itself; `creature: true` skips ARM_LONG; at yaw 90 it logs `side` true so CROSS is not judged.
