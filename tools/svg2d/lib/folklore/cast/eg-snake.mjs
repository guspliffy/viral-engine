// White foam, red foam: THE SNAKE KING, the monster and the father of the film. Designer K, 24 Dec 2026. Truth: storyboards/series/legend/egle/design/DESIGN.md + SNAKE.txt.
// A grass snake grown to a monster: black green, half of him in black, wet rim; pale lips with black seams like shut teeth; black mirror eyes under a heavy brow; ONE yellow half-moon behind
// each jaw; a crown of raw amber grown through the skull. His look is never softened. His mouth never opens.
// ============================== USAGE ==============================
//   import * as K from "./folklore/cast/eg-snake.mjs";     per frame: EG.resetIds(); EG.mood(...) first. Everything is a pure function of (t, numbers), screen px 1080x1920, places from EP.VIEWS.
//   THE POSES. Each -> { back, front, at, svg }: draw p.back, then people / hands / foam, then p.front (extra parts named below). at = head points on screen as [x, y] (list under head()).
//   All take rim: { side: -1 | 1, col, a } (default: hall amber on the coils + ice on the head, beach gold; "mist" and "flat" shots: pass { side: 1, col: EG.E.rimIce, a: .9 }), look [-1..1, -1..1], tongue 0..1.
//   nest(t, { tight, down })      NEST 1. + p.head: draw p.back, the sleepers, p.front, p.head. tight 0..1 over the whole shot (ease it); down 0..1 = the head comes from above in one line and stops DEAD
//                                 (give linear time, the stop is built in; 1.2-1.5 s). at.hollow { x, y, rx, ry } shrinks with tight: children move with it. at.snout ends 90 px above the girl.
//   snout(t, { lay })             HUG 2. profile to the left. lay 0..1 = he lowers the chin 130 px. Her arms at at.snout / at.mouth / at.chin, she is drawn over p.back (she covers the tip of the snout).
//   eye(t, { mirror, flinch, dark })   EYE 3, 26. mirror = svg in screen px round EP.VIEWS.EYE.mirror (give it a full background; it is clipped to the ball, swims a little, its edge turns black).
//                                 flinch 0..1: the ball pulls back 3 %, a shiver through the plates. dark 0..1: the mirror goes out, at 1 the whole picture is black. at.hand = place for her palm beside the eye.
//   between(t, { u })             ROOF 4. from behind; u 0..1 linear: rises, slides under the keel, stops dead. Family is drawn over it.
//   orders(t, { speak })          ORDERS 5. front, reared up, belly to us. at.mouth for her finger. Put shiver(t, { speak }) over it.
//   sinks(t, { u })               LONGING 6. u 0..1 the head goes down 230 px in the dark.        dim 0..1 how far away (.22)
//   rise(t, { u })                RISE 7. u 0..1 (2.2-2.6 s, linear): .0-.3 foam parts and a hill of water, .3-.6 the crown breaks through, then head and neck.
//                                 ORDER: p.back (neck), p.clip(riders) , p.front (head), p.water. at.riders = 5 seats [x, y (top of his back), k (px per hh for that rider), ang] front to back, draw them LAST FIRST.
//   rise(t, { u, near: 1 })       CALL 11, the leap straight at us: u 0..1 in 0.8-1.1 s. p.back, p.water (spray, falls).
//   chinDown(t, { u, speak })     CHIN 8, 25. u 0..1 (1.6-2.2 s) the chin comes down to y 1560; the last tenth presses the sand. p.front = the lip of sand. at.snout for her forehead and hands.
//   says(t, { speak })            SAYS 9b. p.front = rings and foam at the water line.
//   crown(t, { u, near })         CALL 10, 24. u 0 -> 1 goes under. near 0 -> 1 the hill of water comes at us (then u stays 0). at.hill = its top.
//   speak 0..1 = is he talking now (ease 3 f in and out per word): throat trembles 11 a second, threads of water shiver, rings run. The mouth stays shut.
//   WATER: rings(t, { x, y, rx, squash, speak }) on any surface   |   shiver(t, { speak, drops: [[x, y, r]] | n, box, seed }) drops that rise through the hall, each shivers in rings
//          hill(t, { x, base, w, h, foam, run })   froth(t, { x, y, w, h })   falls(t, points, len, k)   stopDead(u) = his way to move a head
//   HIMSELF, for a new view:
//   head({ x, y (between the eyes), k (px per hh), yaw, pitch, roll, t, close: true = full detail, speak, tongue, look, drip 0..1, scars, dim 0..1 (haze, dimCol), shade 1 | -1 = his dark side on screen, light [x, y, z], rim, persp })
//      -> { back (spikes and eye behind the skull), front, svg, base + top (skull | crown, net, weed: to put a neck between them from behind), outline, under, at: { snout, chin, mouth, eyeL, eyeR, jaw, mark, crown, top, neck, neckAng, neckW, pr([x, y, z] hh) } }
//      sizes: snout tip 1.42 k in front of the eyes, chin line 0.945 k under them, crown to 2.2 k over them, jaw 1.47 k to each side.
//   body({ pts: [[x, y], ...], w: [widths in hh along it], k, t, flow (hh: raise it and the scales pour toward the end of pts, the outline stands), belly (deg round the trunk: 0 = at us, 90 = right-hand edge of the way it goes, 180 = away),
//          scar: [from, to, deg], seed, dim, drip, speak, cut: y of a water line, shadow 0..1, scale, light, rim }) -> { svg, at(u) -> { x, y, ang, hw, nx, ny } }      pieces({ pts: [[x, y, layer], ...], ... }) -> [{ z, svg }] when it crosses itself
//      A neck: body pts start at head().at.neck; draw it BEFORE head.back + head.front (from behind: head.back, head.base, body, head.top).
//   HIS WAY TO MOVE: the head never sways, it stands; the body pours (flow). Only then the head goes, one straight line, dead stop. No easing out, no overshoot, no blinking.
//   Weight: close head 75-130 KB, nest 330, orders 200, rise / leap / says 160, chin 135, eye 125, crown 100.
// ===================================================================
export { head } from "./eg-snake-head.mjs";
export { body, pieces } from "./eg-snake-body.mjs";
export { nest, snout, eye, between, orders, sinks, rise, chinDown, says, crown, rings, shiver, hill, froth, falls, stopDead } from "./eg-snake-poses.mjs";
