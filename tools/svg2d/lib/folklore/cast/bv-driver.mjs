// What time is it?: THE DRIVER. Something far too long, folded into a car. Designed + coded by the creative director, 24 Dec 2026 (DESIGN.md 1). Never on the base.
// ============================== USAGE ==============================
//   import * as DR from "./folklore/cast/bv-driver.mjs";      BV.resetIds(); BV.mood(..) first; screen px everywhere; every function is pure in its numbers and t.
//   DR.step(u, n = 8)  -> 0..1 in n small even steps: move, stop, move, stop (HIS way of moving). Feed every 0..1 track of his through it: hand({ curl: DR.step(u) }).
//   DR.each(u, i, n = 4, lap = .35) -> the 0..1 track of finger i when u runs 0..1 over all n fingers, one after the other.
//
//   hand(o) -> { back, front, at: { wrist: [x, y], palm: [x, y], tips: [[x, y] x 5] (thumb last), ang } }
//     o.pose  "over" | "unroll" | "still" | "feel" | "tap" (= tapGlass) | "pinch" | "push" | "trail" | "hang" (relaxed, for the arm of ARM / HOOK 31) : the FREE poses, one skeleton, so they blend:
//             { pose: "still", to: "feel", u: 0..1 }.
//     x, y    the wrist (screen); L = px from the wrist to the straight middle fingertip (48 cm: HOOK 250, GAP 420, ARM 300, THROAT 330); ang = where the fingers point (deg, 0 right, 90 down); side 1 | -1 = which side the thumb is (1 = the thumb is clockwise of the fingers)
//     curl    one number or [index, middle, ring, little, thumb], each 0 straight .. 1 rolled in. Added to the pose.   tap [i0, i1, i2, i3] 0..1 = lifts that finger (INCAR, tapGlass)
//     tipAt   { f: 0..4 | "pinch", x, y } = moves the whole hand so that this fingertip (or the pinch point) lands exactly there (instead of x, y)
//     from    [x, y] = a bare forearm stub from there to the wrist, sinking into the dark (in `back`: draw it between car.inside and car.glass)   dark 0..1 how black the stub's far end is
//     lod     0 full | 1 small (L under 120: PASS)      light [lx, ly] where the light comes from (default [-.6, -.8])      owner for the limb log ("driver")
//     Draw `back`, then `front`.  For all free poses except those with `from`, back is "".
//   hand({ pose: "over", x, y, w, L, curl, tap, ang = 90 }): x, y = the middle of the four fingers ON the glass edge, w = px from first to last finger. back = the hand's back + stub inside, front = the fingers hanging outside.
//   hand({ pose: "ring", x, y, rot, R, L, close: 0..1 | [4 numbers], off: [4 numbers], thumb: 0..1 }) : closes round a wrist. x, y = centre of HER wrist, rot = its axis (deg), R = half its thickness, off = where along it the fingers lie (px; default leaves the watch free: 2 left, 2 right).
//             Order: back, HER WRIST + WATCH, front.
//   hand({ pose: "edge", x, y, dir: 1 | -1, L, out: 0..1 | [4 numbers], gap }) : round a door edge at x; y = the middle finger; dir = where the fingers point; gap = px between fingers. back = palm + forearm in the dark behind the door, front = the fingers on the wood.
//   hand({ pose: "lay", x, y, w = 280, ang = 38, press: 0..1 }) : ONE huge fingertip; x, y = where the pad touches the glass; press 0 = lifted 0.5 w off, 1 = lies flat.
//   shadowHand({ x, y, L, ang, side, open: 0..1 | [5], col = BV.M.wallD, a = 1 }) -> svg   the same hand, flat; opens finger by finger (TELL). Clip it to your patch of light.
//
//   arm(o) -> { back, front, at: { wrist, elbow, cuff, ang (deg: where the hand goes on), free: [x, y] } }
//     from [x, y] where it leaves the car / the dark, elbow [x, y] | null (straight), wrist [x, y] (all at out = 1), w = px width of the bare forearm (HOOK31 46, ARM 62, THROAT 48, ARMBIG 250)
//     out 0..1 (up to 1.3) how much has come out; slip 0..1 the sleeve from the wrist to above the elbow; wear "free" | "hers"; push 0..1 the watches pushed up from the free place
//     t, tick (seconds the watches run on, default t); hand: { ...hand options } = his hand on the wrist in the same call (x, y, ang come from the arm)
//     back = the piece inside the window (between car.inside and car.glass / body), front = all the rest.
//
//   face(o) -> svg     { x, top, bottom, w = 215, open 0..1, talk 0..1, cog (notches, any number), look [lx, ly] -1..1, t, flip = 1 (1 looks to screen right, -1 left), full = px of the wholly open window (default (bottom - top) / open), dials 0..1 }
//     coat, knee, shoulder, hair, face. top = upper chrome edge, bottom = the glass edge (= sill at open 1). Draw it between car.inside and car.glass.
//   chin(o) -> svg     { x, y, k, talk = 0, flip = 1, t }  only the long chin and the shut mouth out of the black: y - k / 2 .. y + k / 2 (SLEEVE).
//   shoes(o) -> svg    { view: "front" | "back", L: x, R: x, y (floor line), w, step: [l, r] 0..1 (stepped in), snow = 1, top = y where the trousers are cut }
//   print(o) -> svg    { x, y, len, ang = 90, side 1 | -1, squash = .5, a = 1 }   one long narrow footprint in snow
import * as BV from "../../legend-bv-look.mjs";
export { hand, shadowHand } from "./bv-driver-hand.mjs";
export { arm } from "./bv-driver-arm.mjs";
export { face, chin } from "./bv-driver-face.mjs";
export { shoes, print } from "./bv-driver-shoes.mjs";
export { step, each } from "./bv-driver-kit.mjs";
