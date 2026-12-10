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

## Rawhead wave 1 (10 Dec 2026)
- B4 look: `import { LK, threatOf, LT, pools, lumCheck, shotAt, rhLight, RH } from "./legend-rawhead-look.mjs"` (header documents every call). LT names: candleTom, candleGran, candleFloor, granDoor, windowEve, windowMorn, eyes, fire.
- pools(LK, cam, t, flames): flames = {light, plan:[x,y,h], k?, r?, core?, squash?, seed?}; needs cam.project(P)->{x,y,s}; draws nothing at level <= 0.02 or behind camera.
- lumCheck is async (PNG path or <svg string); CLI `node tools/svg2d/lib/legend-rawhead-look.mjs <png> [shot|group]`.
- look.mjs `stops()` reads a 4-length array as [relief, calm, half, threat].
- B7 people: `legend-rawhead-people.mjs` drawPerson adds identity layers via drawStock o.over + a second fig.solve (logs truncated); Granny shawl wool = clipped arm-masked hull (elder SHAWL copy); tomPillow rolls the head 75 deg so yaw slides features screen-vertically (st.door +-1); catAt(T) follows 22.0/22.7/23.4 s beats.
