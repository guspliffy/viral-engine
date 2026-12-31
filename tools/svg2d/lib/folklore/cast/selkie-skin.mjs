// The Selkie's skin: THE SKIN, empty, worn, open: the one monster of the film. W1, 22 Dec 2026. Typed off ref/crop-sheet-skin, crop-sheet-hood, key-I1, key-I7.
// ============================== USAGE (all a scene writer needs) ==============================
//   import { skinFace, skinHide, selkieBody, bigHand, headOn } from "./folklore/cast/selkie-skin.mjs";      per frame: SK.resetIds(); SK.mood(..) FIRST
//   skinHide and selkieBody DRAW THE HEAD THEMSELVES (st.face = any skinFace fields). skinFace alone = close-ups only (2, 3, 4, 19). Everything is screen px and a pure function of its numbers + t.
//
// MOM IN THE JAW: pass st.mom = (hood) => svg   (or { in, over }: `over` = locks that hang out over the lower lip). hood = { x, y, k, yaw, roll, clip }; the clip is applied for you.
//     mom: (h) => { const m = momHead({ x: h.x, y: h.y, k: h.k, yaw: h.yaw, roll: h.roll, expr: "radiant", hair: "hood", wet: 1, talk, t }); return m.back + m.front; }
//
// skinFace(o) -> { back, inner, front, at }      alone: back + inner + (Mom, clipped to at.hood.clip) + front, or headOn(o, mom).s
//   x y k yaw (-100..100, + = looks screen right) pitch roll (any) t        state "empty" (default sag 1, jaw .55, eyes 0) | "worn" (sag 0, jaw 0, eyes 1); each of them can be set alone
//   eyes 0..1 the lids open in the holes · blink 0..1 · look [-1..1, -1..1] · sag 0..1 the empty hide hangs out of shape · jaw 0..1 (.55 = hangs open, 1 = the hood) · sniff 0..1
//   drop 0..1 the drop on the lowest whisker, at.dropAt = its place. It hangs on the side nearer to us; dropSide -1 | 1 pins it (shot 8, where the head turns through the front)
//   behind { L, R } svg in screen px that shows IN a hole (shot 2: Dad's eye; at.holeL / holeR = the hole outlines, at.eyeL / eyeR = their middles, screen left / right)
//   neck = screen direction from the head to its neck in deg (90 = down, -90 = up; null = none: ink all round) · sway = whisker lag · light [x, y] towards the light (default [-.55, -.84]) · rim { side, col, a } · dress 0 = no limpets · wet 0 = no runs
//   at = crown chin mouth nose eyeL eyeR holeL holeR ear throat neckTop neck { x, y, ang, w } dropAt hood
//   eyes open (19):  eyes 0 -> 1 in 10 f, sag 1 -> 0 and jaw .35 -> 0 in 6-9 f from the middle of it.      jaw opens (25): 0 -> 1 in 10 f, eased. shuts (29): the same backwards.
//
// skinHide(kind, st) -> { back, front, at }      back = the hide, front = the head and what lies over it. clipY = the lower edge of the gap (nothing is drawn above it), or clip = a path
//   "hang"  st = { top: [[x, y], [x, y]] (where hands or the gap hold it), face: { x, y, k, yaw, roll, .. }, swing, turn (deg), lag, hind 0 | 1 | 2 (hind flippers), t }. Default = FRAME 0 (SP.VIEWS.BED). Slip out: move face.y down from the gap and pass clipY
//   "pour"  st = { u 0..1, body: her outline as a closed list of points, gap [x, y, w], breath 0..1, face: {..} | null, k, t }      order: back, THE GIRL, front. at.hemY = the hem
//     pour also: arms false | "near" (which flippers are drawn), armU, armV = where the near one hangs (18a: two calls, the wide one gives the back, a narrow one the front with the head)
//   "drag"  st = { from (the hand that pulls), over (the rim), to, u (each pull adds), k, t, face? }        "flap"  st = { x, y (gap edge), k, drop, swing, t }: at.dropAt
//
// selkieBody(pose, st) -> { back, front, hands, at }      st = { t, jaw, face: { eyes, blink, look, .. }, mom, breath?, headAt? { x, y, roll, yaw }, + }
//   "bed"   24, 25. back = the far arm (draw it BEFORE the bed), front = after the quilt. lower 0..1, a number or (t) => number: with a function the neck and arms come later than the head. handL = the wrist of the hand on the rail. The head rises a little as the jaw opens; jaw 0 = the pixels of frame 0
//   "nose"  20. front, then the tub, then hands (its claws over the rim); hand [x, y] | null, base = where the neck leaves the water. Turn away: headAt.yaw -80 -> 40 and move x
//   "dart"  21. u 0..1 along path [[x, y], ..] (tub -> door), k, len (hh), far = width at the end of the path (perspective): cover both ends with tub and door
//   "glide" 26. back, THE GIRL at at.armIn (child [x, y] = the middle of her back), front (the near arm round her)
//   "water" 28, 29. back, INGA, front (the arm; handL = the middle of the palm, hand { ang, pose, side }, elbow), then the sea from waterY down
// bigHand({ x, y, k, ang (the wrist's direction), wr (half its thickness in hh), u 0..1, t }) -> { back, front, at }: back, HER WRIST, front
// Weight (KB): face 85-100, hang 185, bed 200, glide 195, nose / water / pour 160, drag 60, bigHand 36.
// ==============================================================================================
export { skinFace, FACE } from "./selkie-face.mjs";
export { skinHide, headOn } from "./selkie-hide.mjs";
export { selkieBody, bigHand } from "./selkie-body.mjs";
