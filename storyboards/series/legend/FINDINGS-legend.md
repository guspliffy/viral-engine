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
- B1 sets: `room()` returns `{back, inside, leaf, front, at}`; `slitMask(c,crack,swing).wrap(svg)` masks bones + creature to the opening; `cam(view, p, over)` takes `SHOTS[n]` as `over`; `surfaces(cam)` logs floor, tread1..9, landing and returns nosing lines; crack wedge ~3 cm at F 1100-1500 from the SE; `out/` is gitignored: commit code only.
- B3 props: look.mjs ink() and n() round to 0.1, so cm-unit props use local inkc (0.01); pieces = the jug drawing clipped by PIECES polygons; props place via st = {hand+by | on+x | x,y,rot}; LAST.stub.flame = the flame's screen point.
- B5 actions: kit climbStairs (moves.mjs l.496) is tuned for rise 0.5 / run 0.75 hh, not for the steep 23.6/20 cm flight. Foot (0.68 hh child, 0.78 elder) ~ the 20 cm going: heel-clear descent needs toe-down pitch ~35 deg. drawStock logs a foot only with `at.on`, one surface per figure: on stairs leave `on` unset and call logStairFeet. limbgate reads `<board>.limb-warns.txt` for "intended" lines; facecheck = stock proof/facecheck.mjs <board> --every 0.1. stock/actions.mjs exports only bridge, play, actor.
- B2: surfaces in contacts.mjs are screen-px lines (`surface(id, a, b)`); still boards: playwright chromium page.setContent + screenshot (adze/sets-sheets.mjs); painter order: sort small solids by depth.
- Playwright stills: playwright-core with executablePath /opt/pw-browsers/chromium-1243/chrome-linux64/chrome + --no-sandbox; one page per cell (ids collide in one page), then a grid page.
- B2 furniture: hearth/dresser fronts need a forced t (frontT): lightT gives ~0 with the fire behind them; dresser needs reach 200. Cull faces with a vertex behind the camera at depth 12 (nearClip) or project() blows SVGs up to MB. Draw shawlStairs after r.leaf; bed layers: bed({layer:"back"}) -> person -> bedCover.
- B5b actions: legcheck --every 0.1 finds far more than limbgate. A stair descent needs `from: N` or logStairFeet reports FOOT_FLOAT. Chaikin corner-cutting eats nosing clearance (use a short collinear segment before each corner + one cut round + a vertical drop). Elder foot ~ the going: heel lands flush on the nosing. armTo: pose swap only at w > 0.97; elbow pole [sd*0.3, -1, -0.5]. A walk host turns front-on mid-clip and armTo pops there: host on stand, or drop the overlay with w(t) during the turn.
- B6 creature (face in legend-rawhead-creature.mjs: rawhead / facePose / mouthAt / SHAPES / L16_TIMES; head origin world (291, 74, 60)). Stairs: nosing n = (106+20n, 23.6n); window 4 = (188, 80.35). Ankle grip: Achilles at v .36 = (224.2, 151); forearm parallel to the nosing 6 cm off: W (217.9, 141.3), E (177.8, 94), S (224.2, 52.8) via window (188.5, 84.5); elbow ~91 deg (the 65-75 rule can't be met). Tugs: keep S fixed, re-solve E by IK on the side where cross(W-S, E-S) > 0; moving S pushes the arm through tread 3. frame0 at F 1100 makes the face ~250 px: the board needs an F override (face >= 480 px).
