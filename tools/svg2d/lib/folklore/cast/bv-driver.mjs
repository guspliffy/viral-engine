// What time is it?: THE DRIVER. Something far too long, folded into a car. Designed + coded by the creative director, 24 Dec 2026 (DESIGN.md 1). Never on the base.
// Proof sheets: node tools/svg2d/lib/folklore/cast/bv-driver-proof.mjs all [--out dir]
// ORDER in the close car: car.inside, DR.face() / chin(), arm().back, hand().back, car.glass, car.body, arm().front, hand().front, falling snow.
// SIZE: face 110 KB, arm + watches + hand 150-200 KB, car 87 KB, one hand 25-35 KB.
// ============================== USAGE ==============================
//   import * as DR from "./folklore/cast/bv-driver.mjs";      BV.resetIds(); BV.mood(..) first; screen px everywhere; every function is pure in its numbers and t.
//   DR.step(u, n = 8)  -> 0..1 in n small even steps: move, stop, move, stop (HIS way of moving). Feed every 0..1 track of his through it: hand({ curl: DR.step(u) }).
//   DR.each(u, i, n = 4, lap = .35) -> the 0..1 track of finger i when u runs 0..1 over all n fingers, one after the other.
//
//   hand(o) -> { back, front, at: { wrist: [x, y], palm: [x, y], tips: [[x, y] x 5] (thumb last), ang } }
//     o.pose  "over" | "unroll" | "still" | "feel" | "tap" (= tapGlass) | "pinch" | "push" | "trail" | "reach" (spread wide, towards us) | "hang" (relaxed, for the arm of ARM / HOOK 31) : the FREE poses, one skeleton, so they blend:
//             { pose: "still", to: "feel", u: 0..1 }.
//     x, y    the wrist (screen); L = px from the wrist to the straight middle fingertip (48 cm: HOOK 250-300, GAP 420, INCAR 560, MITTEN 440, ARM 300, THROAT 330); ang = where the fingers point (deg, 0 right, 90 down); side 1 | -1 = which side the thumb is (1 = the thumb is clockwise of the fingers)
//     curl    one number or [index, middle, ring, little, thumb], each 0 straight .. 1 rolled in. Added to the pose.   tap [i0, i1, i2, i3] 0..1 = lifts that finger (INCAR, tapGlass)
//     tipAt   { f: 0..4 | "pinch", x, y } = moves the whole hand so that this fingertip (or the pinch point) lands exactly there (instead of x, y)
//     from    [x, y] = a bare forearm stub from there to the wrist, sinking into the dark (in `back`: draw it between car.inside and car.glass)   dark 0..1 how black the stub's far end is
//     broad 1 = how broad palm + finger roots are (on his arm 1.4-1.6); spread 1 = factor on the fan of the fingers; grow 1 = how much thicker the tips are (1.35: the hand comes towards us)
//     lod     0 full | 1 small (L under 120: PASS)      light [lx, ly] where the light comes from (default [-.6, -.8])      owner for the limb log ("driver")
//     Draw `back`, then `front`.  For all free poses except those with `from`, back is "".
//   hand({ pose: "over", x, y, w = 150, L = 300, curl, tap, ang = 90, side = -1, black = true }): ONLY four fingers over a glass edge. x, y = their middle ON the edge (car.at.edge), w = px from first to last finger, L = 48 cm (the longest hangs 0.8 L).
//             ang = where they point (90 down, 62 = towards somebody at the right); side -1 = the hand comes from the left, 1 = from the right; curl 0.95 = rolled up at the edge.
//             black true: they come out of the black gap (back = a patch of black, draw it between car.inside and car.glass). black: false = a round bend over the edge, for the times when something is to be seen behind them: his FACE (HOOK), INCAR, a bright sky.
//             UNROLL (1, HOOK): curl: [0, 1, 2, 3].map((i) => 0.95 * (1 - DR.step(DR.each(u, 3 - i), 5))), ang: lerp(90, 62, DR.step(u, 6)).
//   hand({ pose: "ring", x, y, rot, R, L, close: 0..1 | [4 numbers], thumb: 0..1, creep = 0 }) : closes on a wrist from above. x, y = centre of HER wrist, rot = its axis (deg), R = half its thickness; thumb + index lie left of the watch, three fingers right of it, all on the near side.
//             Draw it after HER WRIST + WATCH (`back` is empty). One by one: close: [0, 1, 2, 3].map((i) => DR.step(DR.each(u, i), 6)), thumb: DR.step(u, 6). creep = px the closed fingers have crept on. His forearm comes in from the top.
//   plain: true (free poses): no skin lines at the finger bends (close pictures).
//   hand({ pose: "edge", x, y, dir: 1 | -1, L, out: 0..1 | [4 numbers], gap }) : round a door edge at x; y = the middle finger; dir = where the fingers point; gap = px between fingers. back = palm + forearm in the dark behind the door, front = the fingers on the wood.
//             HALL, with his watches: h = hand({ pose: "edge", x, y, L: 430, dir, out, arm: true }), a = arm({ from: [-120, 640], elbow: [70, 720], wrist: h.at.wrist, w: 78, t, dark: .75 }); order a.back, a.front, h.back, DOOR, h.front.
//   hand({ pose: "lay", x, y, w = 280, ang = 38, press: 0..1 }) : ONE huge fingertip; x, y = where the pad touches the glass; press 0 = lifted 0.5 w off, 1 = lies flat.
//   shadowHand({ x, y, L, ang, side, open: 0..1 | [5], col = BV.M.wallD, a = 1 }) -> svg   the same hand, flat; opens finger by finger (TELL). Clip it to your patch of light.
//
//   arm(o) -> { back, front, at: { wrist, elbow, cuff, ang (deg: where the hand goes on), free: [x, y], dials: [{ x, y, r, kind }] from the wrist up, hand } }
//     ALWAYS spread the numbers of the plan: ...BP.VIEWS.ARM.arm | ARMBIG.arm | THROAT.arm | HOOK.arm31 (from, elbow, wrist, widths, places).
//     from [x, y] where it leaves the car / the dark, elbow [x, y] | null, wrist [x, y] (at out = 1); w = px width of the bare forearm (with w1: at the elbow), w1 = width at the wrist: the arm grows TOWARDS us, watches and hand with it
//     out 0..1 (up to 1.3): it slides out along that one bent path, a steady growth; slip 0..1 the sleeve from the wrist to above the elbow; wear "free" | "hers"; push 0..1 the watches pushed up from the free place
//     t, tick (seconds the watches run on, default t); hand: { ...hand options } = his hand on the wrist in the same call (x, y come from the arm; ang from the arm if you give none; L = its length at out 1)
//     shade { dx, dy, a = .85, y1 (lower edge of the car) } = shadow of arm + hand on the door; shoulder [x, y] = where the sleeve comes from inside, inside = 5 how far (in w); dark 0..1 the far end sinks into the black; watches: false = the bare arm
//     bridge: true = one clean line from the arm into the hand (close pictures; give the hand plain: true too); shade.y0 = the shadow starts there; full = 11 (arm widths over which the 14 watches lie), bare = .5 (the free place, in widths from the wrist), dial = .4, hers = .48 (dial radius in widths)
//     ARM 6:     { ...ARM.arm, out: DR.step(u, 12), slip: DR.step(u * 1.6 - .6, 6), t, hand: { pose: "hang", to: "reach", u: v, L: 600, broad: 1.6, grow: 1.35, ang: lerp(112, 50, v) } }, v = DR.step(u * 2 - 1, 8)
//     ARMBIG 7:  { ...ARMBIG.arm, push: 0..1, t, hand: { pose: "hang", ang: 122, L: 1350, broad: 1.6 } }; d = at.dials[0]; the two pushing fingers after it: hand({ pose: "push", L: 1150, ang: 214, side: 1, spread: .3, tipAt: { f: 1, x: d.x - d.r * .1, y: d.y + d.r * .98 } })
//     THROAT 25: { ...THROAT.arm, t, hand: { pose: "still", to: "feel", u, L: 430, ang: 16 } }
//     HOOK 31:   { ...HOOK.arm31, slip: 1, wear: "hers", t, shade: { dx: 74, dy: 34, y1: 1700 }, hand: { pose: "hang", to: "reach", u: .5, L: 330, side: -1, ang: 82, broad: 1.5 } }
//     back = the piece inside the window (between car.inside and car.glass / body), front = all the rest.
//
//   face(o) -> svg     { x, top, bottom, w = 240, open 0..1, talk 0..1 (0 shut, 0.75 = the painting), cog (notches, any number), look [lx, ly] -1..1, t, flip = 1 (1 looks to screen right, -1 left), full = px of the wholly open window (default (bottom - top) / open), dials 0..1 }
//     HOOK: { x: 388, top: 690, bottom: car.at.edge, open, full: 545, talk, cog, t }. ALWAYS give full, else the coat moves with the window. Under open 0.45 the mouth is still behind the glass: only eyes, brow and nose are free.
//     Growth is even from open 0.5 to 1 (no jump). Feed open through DR.step(u, 10-14) for his way of moving. flip mirrors him.
//     coat, knee, shoulder, hair, face. top = upper chrome edge, bottom = the glass edge (= sill at open 1). Draw it between car.inside and car.glass.
//   chin(o) -> svg     { x, y, k, up = 1100, talk = 0, cog, flip = 1, t }  the stretched skin from over the window's upper edge, at its end two lips and the chin: mouth at y + 0.21 k, tip at y + 0.45 k, up = px of skin above y (it must pass the window's upper edge). SLEEVE with open .75 (glass edge 967): y 628, k 700, up 380. Between car.inside and car.glass; clip it to the window and darken its upper third.
//   shoes(o) -> svg    { view: "front" | "back", L: x, R: x, y (floor line), w, step: [l, r] 0..1 (stepped in), snow = 1, top = y where the trousers are cut, len = px of the front shoe from the gap to its tip (2.05 w) }
//                      front (16): y = the gap's lower edge, two long tongues come out from under the door towards us; step slides them out. Draw the DOOR after them, the cupboard legs last.
//   print(o) -> svg    { x, y, len, ang = 90, side 1 | -1, squash = .5, a = 1 }   one long narrow footprint in snow
import * as BV from "../../legend-bv-look.mjs";
export { hand, shadowHand } from "./bv-driver-hand.mjs";
export { arm } from "./bv-driver-arm.mjs";
export { face, chin } from "./bv-driver-face.mjs";
export { shoes, print } from "./bv-driver-shoes.mjs";
export { step, each } from "./bv-driver-kit.mjs";
