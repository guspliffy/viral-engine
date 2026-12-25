// Lock it twice: BRUNO AND MAMA IN EVERY SHOT (designer P, 25 Dec 2026). Workshop: l2-adults-kit.mjs, big hands: l2-adults-hands.mjs (come through here).
// ============================== USAGE ==============================
//   import * as AD from "./folklore/cast/l2-adults.mjs";       per frame: LB.resetIds(); LB.mood(...) FIRST. Screen px; all 0..1 numbers are EASED BY YOU unless "runs by itself". The head sits on L2.VIEWS[VIEW].heads[name].
//   AD.who("bruno" | "mama", null, t, VIEW, o) -> { svg, back, front, at }         one person.   svg = back + front; something between body and hands: back -> thing -> front
//   AD.pair(VIEW, t, { bruno: {...}, mama: {...}, rim, + the shot's numbers }) -> { svg, at: { bruno, mama } }        MAMAKEY BRUNOC RUN YARD KEYMISS HUDDLE: ALWAYS use this one, not who() twice
//   o for everybody: x, y, k, yaw, pitch, roll (over the plan) | dx, dy px | expr, look [x, y], talk, blink, tears 0..1 | rim { side, col, a } | wind, lag [x, y] hh | shake px | lean, side, turn deg | grips { L, R: [x, y] } | hands { R: { pose, aim, z ... } } | held { R: (grip) => svg }
//   at (px): crown chin mouth nose eyeL eyeR neckTop | handL handR wristL .. elbowL .. shoulderL .. kneeL .. footL (THEIR left / right) | chest hip k | Mama: band { x, y, w, ang } while she wears it
//   expr, new:  Bruno shutTight hard sad listen hope effortOpen (+ lb-boys-heads: dread fear unwilling relief ...)      Mama grave plead run listen joy kiss (+ lb-mama-heads: tender see calmTears ...)
//   Band and torn sleeve come by themselves (band 4a-16a, torn sleeve 17-22). Views not named here go to the old who() of lb-boys / lb-mama (BARN, KEYF ...).
//   shot  call                              numbers
//   4a    pair("MAMAKEY")                   cord 0..1 LINEAR over about 1.4 s: 0 she holds the open cord, .36 over his head, .6 it falls round his neck (she lets go; her hands come down before him, never across his face), .7-.82 the key falls on his chest, 1 her hand lies on his shoulder.     at.key
//   4b    who("mama", "MAMAC")              touch (hand goes to the band), startle (LINEAR over .3 s: eyes, then head go to the door)
//   4c    pair("BRUNOC")                    cheek LINEAR (0-.45 her hand comes up, .35-1 it turns his face to her), nod LINEAR 0..1 = one nod, fist (his hand closes round the key)
//   7     who("bruno", "VIGIL")             peek (one eye opens; expr changes back to calm with it).   trembles by itself, stops with peek. VIGIL, GAPB: he sits, one leg stretched out: x 600 (7) and x 880, y 800, k 345 (8) keep dogs and fingers free
//   8     who("bruno", "GAPB")              wide (eyes open wide, hands stop, then the eyes go to the gap; LINEAR over .8 s)
//   9a    who("bruno", "BEND")              down 0..1 (comes down), expr { from: "listen", to: "hope", u } then { from: "hope", to: "hard", u }, talk, look
//   9b    backHand({ u, t })                LINEAR .35 s -> { svg (over the arm), shadow (on the earth, under the arm) }
//   11    who("bruno", "KEYCH")             press, back (one step), turn LINEAR over about .7 s (eyes, head, shoulders)
//   12    who("bruno", "DOGS")
//   6b    who("mama", "TWINH")              pull (blanket), kiss.     ORDER: bed, twin.back, blanket with its upper edge at y = at.blanket, r.back (her head), r.hands
//   13a   who("mama", "FORE")               { wrist: twin.at.wrist }, stroke 0..1 (runs by itself).   ORDER: room, r.back, twin.back, S.mid (blanket), twin.arm, r.front       13b, 14b mamaHands of lb-mama.mjs (passed on here)     14a who("mama", "LOOKS")
//   15    pair("RUN")                       grab 0..1, bruno: { run 0..1 (his way in; stands at 1) }, mama: { held: [x, y] = wrist in the claws }.  pair().mama and .bruno are single svgs: room + wolf, .mama, wolf claws, .bruno
//   16a   who("mama", "OVER")               eyes 0..1 (LINEAR: eyes, then head, to the face at the left), talk.     at.sleeve = where the claws hold
//   16b   sleeveArm({ pull, tear LINEAR over about .8 s, t })     -> under (wolf back before it, wolf front after it), over (Bruno's hand, last).   Draws the band itself until tear .34; from there give the wolf band: 1
//   17    pair("YARD")                      u 0..1 LINEAR over 17a + 17b (they grow by a fifth), stumble 0..1..0 (her free hand leaves the skirt), back 0..1..0 (he looks back once).   Runs by itself
//   18    pair("KEYMISS")                   miss LINEAR 0..1 (one scratch past the hole and back; run it twice), in, turnKey 0..2, fear (her face goes up to the eyes).    at.key, draw it OVER the box lock; the lock itself draws no key
//   19a   who("bruno", "FALLIN")            pull;  handle: [x, y].       who("mama", "FALLIN") back -> the boy -> front,  at.armsRound
//   3b 19b 22b 24   keyHand({ who, turn 0..2, x, y, k, t, stir })     hand + the key's ring in it: over the box lock (its own key: null).   The hand goes round with the key and takes hold again (.76-1 of each turn): let the bolt shoot at turn .7 / 1.7.     stir 0..1 = the finger of 24
//   20b-22a pair("HUDDLE")                  hush (hand over his mouth; mouth: twin.at.mouth), sink, joy, rise (she gets up and out at the top; at least .7 s), stay (her hand goes to his near shoulder and stays there while she rises).   sink at least .5 s.   back -> the boy -> front
// ===================================================================
import * as LB from "../../legend-lb-look.mjs";
import * as L2 from "../../legend-l2-plan.mjs";
import * as PR from "../../legend-lb-props.mjs";
import * as B from "./lb-boys.mjs";
import * as MA from "./lb-mama.mjs";
import { blanketHands } from "./l2-adults-hands.mjs";
import { MOVES } from "../base/moves.mjs";
import { surf } from "../base/figure.mjs";
import { lay, paint, paintHead, sitShade, over, clipY, feet, seat, L2p, sm, sst, sdOf, solved, path, taperLine, add, mul, person, ss } from "./l2-adults-kit.mjs";
export * from "./l2-adults-hands.mjs"; export { mamaHands } from "./lb-mama.mjs";
const { M, E, lerp, clamp, mix } = LB, TAU = Math.PI * 2, V = L2.VIEWS;
// numbers of mine that differ from the plan (screen px)
const NUM = {
  MAMAC: { mama: { k: 418 } }, BEND: { bruno: { y: 1066, x: 690, k: 385, pitch: 22 } }, TWINH: { mama: { x: 806, y: 548 } }, FALLIN: { bruno: { x: 585, yaw: -122 } },
};
const headOf = (view, name, more = {}) => ({ ...(V[view]?.heads?.[name] ?? {}), ...(NUM[view]?.[name] ?? {}), ...more });
const own = (o, n) => ({ ...o, ...(o[n] ?? {}) });
// the place on his breast where the key's ring hangs, and the two places where the cord goes round the neck
const keyRing = (F) => F.px(surf(F.q, 3.96 - 0.62, 0, 0.06).p), neckPt = (F, f) => F.px(surf(F.q, 3.98, f, 0.03).p);
const SHUT = { name: "effort", open: 0, low: 0.42, bi: -0.012, kn: 0.018, mo: 0.02, mt: 0.6, ms: -0.7, mw: 0.9 };
const one = (F, o = {}) => { const r = paint([F], o); return { back: r.svg, front: "", svg: r.svg, at: r.at[F.name] }; };

// on the ground, not squatting: one leg lies stretched out toward us, the other knee is up
const SIT = { poles: { L: [0.5, 0.5, 0.3], R: [-0.45, 1, 0.5] }, feet: [[0.92, 0.18, 2.75, 24, -58], [-0.42, 0, 1.55, -12]] };
// ================================================================== BRUNO ALONE
const BRUNO = {
  // 7: he sits on the ground, back to the door, knees up, shoulders at his ears, both fists round the key, eyes squeezed shut. peek 0..1 = one eye opens
  VIGIL(o, t) {
    const H = headOf("VIGIL", "bruno"), P = o.peek ?? 0, tr = (1 - P) * 0.006 * Math.sin(t * 31), F = lay("bruno", H, o, t, { yaw: 0, tilt: 0.32, dx: tr, fast: 3.1, shrug: 0.27, keyCord: 1, expr: SHUT, noBlink: true, roll: -3 * P, turn: -4 * P, pose: seat({ y: 0.3, pitch: -7, bend: 15, poles: SIT.poles }), feet: feet(SIT.feet) }); return sitFists(F, o, P); },
  // 8: the same, big, cut by the right edge. wide 0..1 = the eyes go wide; the hands stop trembling
  GAPB(o, t) {
    const w = o.wide ?? 0, H = headOf("GAPB", "bruno"), F = lay("bruno", H, o, t, { yaw: -14, tilt: 0.26, dx: (1 - w) * 0.004 * Math.sin(t * 29), breathAmp: 0.024 * (1 - 0.7 * w), fast: 2.6, shrug: 0.27 - 0.1 * w, keyCord: 1, noBlink: true, expr: w > 0 ? { from: "shutTight", to: "fear", u: w } : SHUT, look: [-0.75 * sst(0.45, 1, w), 0.25 * w], pose: seat({ y: 0.3, pitch: -7, bend: 13, poles: SIT.poles }), feet: feet(SIT.feet) }); return sitFists(F, o, 0); },
  // 9a: kneels, bent down to the gap, one hand on the earth, cheek near the wood
  BEND(o, t) {
    const u = o.down ?? 1, H = headOf("BEND", "bruno"), F = lay("bruno", H, o, t, { yaw: -66, tilt: 0.1, dx: 0.5 * (1 - u), dy: -0.7 * (1 - u), keyCord: 1, expr: o.expr ?? "listen", look: [-0.7, 0.55], pose: { root: [0, 1.0, 0], pitch: 60, bend: 16, legPoles: { L: [0.15, -1, 0.5], R: [-0.15, -1, 0.5] } }, feet: feet([[0.26, 0.05, -0.95, 0, 74], [-0.26, 0.05, -0.95, 0, 74]]) });
    F.to(F.scr(-1), F.up(-0.2, 1.24), { z: 0.35, aim: [-0.75, 0.6, 0.35], palm: [0, 1, 0], pose: "cover", bend: 70, elbow: [0.5, 0.2, 0.3] }).to(F.scr(1), F.up(0.85, 1.36), { z: -0.2, aim: [-0.6, 0.7, 0.3], palm: [0, 1, 0], pose: "cover", bend: 70 }); return one(F, { hide: { bruno: { [F.scr(1)]: true } } }); },
  // 11: from the front, hip up; press 0..1 both hands on the key at his chest; back 0..1 a step away from us; turn 0..1 head, then shoulders to the yard behind him
  KEYCH(o, t) {
    const p = sm(o.press ?? 1), b = sm(o.back ?? 0), u = o.turn ?? 0, hd = sst(0, 0.75, u), sh = sst(0.25, 1, u), s = lerp(1, 0.8, b), H0 = headOf("KEYCH", "bruno"), H = { ...H0, k: H0.k * s, x: 540 + (H0.x - 540) * s, y: 1130 + (H0.y - 1130) * s, yaw: lerp(H0.yaw, 97, hd), pitch: lerp(H0.pitch, 0, hd) };
    const F = lay("bruno", H, o, t, { yaw: lerp(-6, 44, sh), dy: 0.025 * Math.sin(Math.PI * b * 2), keyCord: 1, shrug: 0.07, expr: u > 0 ? { from: "holdfast", to: "dread", u: hd } : "holdfast", look: [lerp(-0.05, 0.9, sst(0, 0.3, u)), lerp(0.35, 0, hd)], pose: { bend: 5 }, lag: [0.06 * Math.sin(Math.PI * u), 0] }), r = keyRing(F), k = F.k;
    F.to("R", L2p(F.up(-0.55, 2.2), [r[0] - 0.02 * k, r[1] + 0.42 * k], p), { z: 0.56, aim: [0.78, -0.55, 0.12], palm: [0, 0, -1], pose: "chest", swing: 40 }).to("L", L2p(F.up(0.55, 2.2), [r[0] + 0.05 * k, r[1] + 0.26 * k], p), { z: 0.74, aim: [-0.82, -0.42, 0.12], palm: [0, 0, -1], pose: "cover", swing: 40 }); return one(F); },
  // 12: head and shoulder from behind at the left edge
  DOGS(o, t) { const F = lay("bruno", headOf("DOGS", "bruno"), o, t, { yaw: 158, keyCord: 1, expr: "dread", look: [0.8, 0.1], shrug: 0.05 }); return one(F); },
  // 15: from behind he runs in from the lower left, takes her hand with both of his, leans back. grab 0..1; run 0..1 = the way in
  RUN(o, t) {
    const g = o.grab ?? 0, inn = o.run ?? (g > 0 ? 1 : 0), a = sm(inn), lean = sm(g), H0 = headOf("RUN", "bruno"), H = { ...H0, x: lerp(H0.x - 330, H0.x, a) - 26 * lean, y: lerp(H0.y + 330, H0.y, a) + 26 * lean, k: lerp(H0.k * 1.18, H0.k, a) }, hand = o.hand ?? runHand(g), st = runPose("bruno", t, 1 - sst(0.8, 1, inn), o.tempo ?? 1.1), A = st.A;
    const F = lay("bruno", H, o, t, { yaw: lerp(168, 146, a), dy: -0.05 * st.bounce * A, feet: g > 0.5 || A < 0.02 ? feet([[0.3, 0, 0.32 + 0.3 * lean, 14], [-0.3, 0, -0.1, -14]]) : st.feet, tilt: 0.1, keyCord: 1, expr: g > 0.3 ? "effort" : "fear", look: [0.5, -0.3], lag: [0.04 * st.ph * A - 0.05 * lean, -0.08 * A], roll: -6 * lean, pose: { root: L2p([0, 2.46 - 0.1 - 0.12 * lean, 0], st.root, A), pitch: lerp(lerp(3, st.pitch, A), -15, lean), bend: lerp(4, 0, lean), side: -6 * lean, twist: st.twist * A } });
    const R = F.scr(1), L = F.scr(-1), sw = st.ph * A, go = sst(0.72, 1, inn), rest = (gg, S) => F.up(gg * 0.72, 1.6 - 0.26 * sw * sdOf(S));
    F.to(R, L2p(rest(1, R), hand, go), { z: lerp(0.0, -0.5, go), aim: L2p([0.1, -0.5, -0.8], [0.75, -0.55, -0.4], go), palm: [0, -0.5, -0.8], pose: "fist", to: "grip", u: go, elbow: [0.4, 1, 0.5], eu: 0.7 }).to(L, L2p(rest(-1, L), [hand[0] - 26, hand[1] + 34], go), { z: lerp(0.1, -0.7, go), aim: L2p([-0.1, -0.5, -0.8], [0.85, -0.5, -0.2], go), palm: [0, 0.5, -0.8], pose: "fist", to: "grip", u: go, elbow: [-0.1, 1, -1.1], eu: 0.9 }); return one(F); },
  // 19a: from behind he hangs with his whole weight on the door and pulls it shut. pull 0..1
  FALLIN(o, t) {
    const u = sm(o.pull ?? 0), w = 1 - u, h = o.handle ?? [V.FALLIN.lock.x + 74, V.FALLIN.lock.y - 10], tr = 0.004 * Math.sin(t * 43) * w, F = lay("bruno", headOf("FALLIN", "bruno"), o, t, { yaw: -122, tilt: 0.12, dx: 0.52 + 0.46 * w + tr, dy: 0.3 * w, roll: 10 * w, expr: "effort", look: [-0.7, 0.3], keyHide: true, pose: { root: [0, 2.46 - 0.05 - 0.36 * w, 0], pitch: -22 * w - 2, bend: 2 }, feet: feet([[0.3, 0, 0.72 * w + 0.1, 12], [-0.3, 0, 0.25 * w, -12]]) });
    F.to(F.scr(-1), h, { z: -0.35, aim: [-0.92, -0.2, -0.1], palm: [0, 0.2, 1], pose: "lbHold", elbow: [-0.3, 1, -0.7], eu: 0.9 }).to(F.scr(1), [h[0] + 26, h[1] + 62], { z: -0.55, aim: [-0.92, -0.15, 0], palm: [0, 0.2, -1], pose: "lbHold", elbow: [0, 1, -1.2], eu: 0.9 }); return one(F); },
};
const sitFists = (F, o, P) => { const t = F.t, k = F.k, still = Math.max(o.wide ?? 0, P), tr = (1 - still) * 0.012 * k * Math.sin(t * 37), r = keyRing(F), on = [r[0] + tr, r[1] + 0.3 * k]; if (P > 0) { F.q.peek = P; F.q.peekLook = o.look ?? [-0.6, 0.15]; F.q.face.expr = { ...F.q.face.expr, name: undefined }; }
  F.to("R", [on[0] - 0.05 * k, on[1] + 0.12 * k], { z: 0.72, aim: [0.86, -0.42, 0.25], palm: [0, 0, -1], pose: "lbHold", swing: 14 }).to("L", [on[0] + 0.05 * k, on[1] - 0.06 * k], { z: 0.84, aim: [-0.88, -0.36, 0.25], palm: [0, 0, -1], pose: "lbHold", swing: 14 }); const res = one(F), g = sitShade(F); res.back = g + res.back; res.svg = g + res.svg; return res; };
// the base's run on the spot, A 1 = full run
const RUNS = new Map(), runPose = (name, t, A, tempo = 1, off = 0) => { if (!RUNS.has(name)) RUNS.set(name, MOVES.run({ a: person(name, { torn: true }), dist: 60, style: "run" })); const tt = 2 + (t * tempo + off) % 4, p = RUNS.get(name).at(tt).people[0].pose; return { A, tt, feet: p.feet, root: p.root, pitch: p.pitch ?? 6, bend: p.bend ?? 6, twist: p.twist ?? 0, roll: p.roll ?? 0, bounce: Math.sin(TAU * tt / 0.35), ph: Math.sin(TAU * tt / 0.7) }; };
const runHand = (g) => L2p([446, 1030], [428, 1066], sm(g ?? 0));

// ================================================================== MAMA ALONE
const drapeCut = (r, F, o, sides, y) => { const h = over(F, sides, { from: 0.02 }); r.back = y ? clipY(r.back, y) : r.back; r.front = h; r.svg = r.back + r.front; return r; };
const MAMA = {
  // 4b: bust; touch 0..1 her right hand goes to the band; startle 0..1 her eyes shoot to the door behind her
  MAMAC(o, t) {
    const u = sm(o.touch ?? 0), s = o.startle ?? 0, F = lay("mama", headOf("MAMAC", "mama"), o, t, { band: true, short: 0.32, phi: [44, 8], yaw: -12, turn: -9 * sst(0.25, 1, s), dy: -0.012 * Math.sin(Math.PI * clamp(s * 1.4)), shrug: 0.06 * sst(0, 0.4, s), expr: s > 0 ? { from: "grave", to: "see", u: sst(0, 0.4, s) } : "grave", look: L2p([-0.15, 0.1], [-1, 0.05], sst(0, 0.25, s)), pose: { bend: 3 } });
    F.to("L", F.up(0.98, 2.5), { z: 0.3, aim: [-0.5, 0.8, 0.3], pose: "rest", swing: 34 }); const J = F.J(), a = F.px(J.shoulderL), b = F.px(J.elbowL), p = L2p(a, b, 0.7);
    F.to("R", L2p(F.up(-0.1, 2.5), [p[0] - 0.13 * F.k, p[1] + 0.13 * F.k], u), { z: lerp(0.6, 0.5, u), aim: L2p([0.8, 0.4, 0.2], [0.93, -0.3, 0.1], u), palm: [0, 0, -1], pose: "rest", to: "cover", u, swing: 24, top: true }); const r = one(F); r.front = over(F, ["R"], { from: -0.1 }); r.svg = r.back + r.front; return r; },
  // 13a: she sits on the edge of his bed, his left hand in both of hers; stroke runs by itself
  FORE(o, t) {
    const w = o.wrist ?? [V.FORE.wrist?.x ?? 610, V.FORE.wrist?.y ?? 1260], F = lay("mama", headOf("FORE", "mama"), o, t, { band: true, phi: [44, 14], yaw: -22, expr: "tender", look: [-0.35, 0.75], pose: { pitch: 6, bend: 13 } }), k = F.k, sw = Math.sin(t * 1.9) * (o.stroke ?? 1);
    F.to("R", [w[0] + (0.05 + 0.09 * sw) * k, w[1] - (0.17 - 0.02 * sw) * k], { z: 0.12, aim: [0.55, 0.75, 0.25], palm: [0.2, 0.6, -0.5], pose: "cover", swing: 46, bend: 46 }).to("L", [w[0] + 0.36 * k, w[1] + 0.17 * k], { z: 0.45, aim: [-0.7, 0.62, 0.25], palm: [-0.2, 0.6, -0.5], pose: "rest", swing: 62, bend: 56 }); return drapeCut(one(F), F, o, ["L", "R"], o.cut ?? 1330); },
  LOOKS(o, t) { return one(lay("mama", headOf("LOOKS", "mama"), o, t, { band: true, yaw: 14, expr: "see", pose: { bend: 3 } })); },
  // 15: on the threshold: she leans out toward us, her left arm is held back into the room (o.held = the wrist), the right hand reaches (o.hand)
  RUN(o, t) {
    const g = sm(o.grab ?? 0), hand = o.hand ?? runHand(o.grab), tug = 0.02 * Math.sin(t * 5.3), F = lay("mama", headOf("RUN", "mama"), o, t, { band: true, tilt: 0.12, yaw: -16, dx: -0.16 * g + tug, roll: -5 * g, expr: "plead", look: [-0.4, 0.5], phi: [44, 12], pose: { root: [0, 3.3, 0], pitch: 17 + 5 * g, bend: 8, side: 6 + 4 * g, twist: 16 }, feet: feet([[0.24, 0, -0.35, 12, 20], [-0.26, 0, 0.4, -10]]), drag: [0.12 * g, 0] });
    F.to("L", o.held ?? [768, 872], { z: -1.5, aim: [0.8, 0.1, -0.55], palm: [0, 0.9, 0.2], pose: "relax", swing: 6 }).to("R", hand, { z: 0.75, aim: [-0.75, 0.6, 0.3], palm: [0, 0.4, 0.8], pose: "palm", to: "relax", u: g, swing: 20 }); const r = one(F); r.at.held = r.at.wristL; r.at.sleeve = L2p(r.at.elbowL, r.at.wristL, 0.72); return r; },
  // 16a: near; she speaks to the face beside hers; left arm out to the right, held (at.sleeve)
  OVER(o, t) {
    const e = o.eyes ?? 1, F = lay("mama", headOf("OVER", "mama"), o, t, { band: true, short: 0.3, phi: [44, 6], yaw: 4, turn: -7 * sst(0.3, 1, e), expr: "calmTears", tears: 0.9, look: L2p([0, 0.1], [-1, -0.12], sst(0, 0.5, e)), pose: { bend: 2, side: 3 } }), k = F.k;
    F.to("L", o.grips?.L ?? F.up(1.36, 1.78), { z: 0.1, aim: [0.8, 0.45, 0.2], palm: [0, 0.9, 0.2], pose: "relax", swing: 26 }).to("R", F.up(-0.3, 2.45), { z: 0.62, aim: [0.5, -0.4, 0.2], palm: [0, 0.2, -1], pose: "rest", swing: 14 }); const r = one(F); void k; r.at.sleeve = L2p(r.at.elbowL, r.at.wristL, 0.35); return r; },
  // 6b: her head comes in from the right and kisses his forehead (kiss 0..1), two hands pull the blanket up (pull 0..1). back = body + head, hands = drawn last, over the blanket
  TWINH(o, t) {
    const u = sm(o.kiss ?? 0), p = sm(o.pull ?? 0), H = headOf("TWINH", "mama"), F = lay("mama", { ...H, x: lerp(H.x + 640, H.x, u), y: lerp(H.y - 260, H.y, u), pitch: lerp(H.pitch - 14, H.pitch, u) }, o, t, { band: true, yaw: -58, expr: { from: "tender", to: "kiss", u: sst(0.6, 1, u) }, look: [-0.5, 0.7], pose: { pitch: 34, bend: 22 } }), r = one(F, { hide: { mama: { L: true, R: true } } }), y = lerp(1560, 1330, p), h = blanketHands({ y, t }); r.hands = h.svg; r.front = h.svg; r.svg = r.back + r.front; r.at.blanket = y; return r; },
  // 19a: fallen into the straw she holds the boy, who has jumped at her. back -> the boy -> front (her two hands)
  FALLIN(o, t) {
    const F = lay("mama", headOf("FALLIN", "mama"), o, t, { torn: true, yaw: -15, tilt: 0.2, expr: "see", look: [-0.8, -0.3], roll: -4, pose: seat({ y: 0.42, pitch: -2, bend: 12, poles: { L: [0.16, 1, 0.6], R: [-0.3, 1, 0.6] } }), feet: feet([[0.24, 0, 1.2, 12], [-0.2, 0, 1.3, -8]]) }), tw = headOf("FALLIN", "twin"), a = o.around ?? [tw.x, tw.y + 1.35 * tw.k];
    F.to("R", [a[0] - 0.56 * tw.k, a[1] - 0.24 * F.k], { z: 0.45, aim: [-0.94, 0.12, 0.2], palm: [0, 0, -1], pose: "cover", swing: 30 }).to("L", [a[0] - 0.02 * F.k, a[1] + 0.22 * F.k], { z: 0.8, aim: [-0.94, 0.05, 0.2], palm: [0, 0, -1], pose: "cover", swing: 30 }); const r = one(F); r.front = over(F, ["L"], { from: 0.1 }); r.svg = r.back + r.front; r.at.armsRound = a; return r; },
  // the last third: she sits in the straw, the boy at her side. hush, joy, rise 0..1
  HUDDLE(o, t) {
    const h = sm(o.hush ?? 0), j = o.joy ?? 0, u = o.rise ?? 0, up = sm(u), H = headOf("HUDDLE", "mama"), tw = headOf("HUDDLE", "twin"), k0 = H.k, F = lay("mama", { ...H, x: lerp(H.x, H.x + 40, up), y: lerp(H.y, -420, up ** 1.25), k: lerp(k0, 430, up) }, o, t, { torn: true, tilt: 0.24, yaw: lerp(-6, 2, up), nod: -6 * j, expr: j > 0 ? { from: "listen", to: "joy", u: sm(j) } : "listen", tears: 0.9 * sst(0.25, 0.8, j), dy: -0.012 * j * Math.sin(t * 9), look: o.look ?? [0, 0.2], pose: { ...seat({ y: 0.3, pitch: -4, bend: 9, poles: { L: [0.25, 1, 0.4], R: [-0.25, 1, 0.4] } }), root: [0, lerp(0.3, 3.2, sst(0.05, 0.9, u)), lerp(0, 0.5, up)], pitch: lerp(-3, 20 * Math.sin(Math.PI * up), up) }, feet: feet([[0.24, lerp(0.12, 0, up), lerp(2.0, 1.2, up), 10, lerp(-36, 0, up)], [-0.2, lerp(0.12, 0, up), lerp(2.12, 1.28, up), -8, lerp(-36, 0, up)]]) }), k = F.k, off = sst(0, 0.3, u);
    const mouth = o.mouth ?? [tw.x + 0.09 * tw.k, tw.y + 0.36 * tw.k], far = [tw.x - 0.44 * tw.k, tw.y + 1.0 * tw.k], arm = [tw.x + 0.2 * tw.k, tw.y + 1.42 * tw.k];
    const st = sm(o.stay ?? 0), sho = [tw.x + 0.42 * tw.k, tw.y + 1.02 * tw.k];      // stay 0..1: her left hand goes to his near shoulder and stays there while she gets up
    F.to("R", L2p(far, F.up(-0.75, 2.1), Math.max(off, st)), { z: 0.7, aim: L2p([-0.92, -0.12, 0.2], [-0.2, 0.9, 0.3], off), palm: [0, 0, -1], pose: "cover", swing: 34 }).to("L", L2p(L2p(L2p(arm, [mouth[0] + 0.02 * k, mouth[1] + 0.02 * k], h), sho, st), F.up(0.7, 2.1), off * (1 - st)), { z: 0.85, aim: L2p([-0.9, 0.2, 0.2], [-0.92, -0.3, 0.15], h), palm: [0, 0, -1], pose: "cover", swing: 30 }); const r = one(F); r.front = off < 0.98 || st > 0 ? over(F, ["L"], { from: 0.22 }) : ""; r.svg = r.back + r.front; return r; },
};
// Bruno of the last third: beside her; sink 0..1 his head goes down on her shoulder
BRUNO.HUDDLE = (o, t) => { const u = sm(o.sink ?? 0) * (1 - sst(0, 0.3, o.rise ?? 0)), H = headOf("HUDDLE", "bruno"), F = lay("bruno", { ...H, x: lerp(H.x, H.x - 12, u), y: lerp(H.y, H.y + 176, u) }, o, t, { tilt: 0.24, yaw: lerp(-10, -14, u), roll: -25 * u, shrug: 0.1 * (1 - u), expr: { from: "dread", to: "relief", u }, look: [-0.3, 0.3], pose: { ...seat({ y: 0.3, pitch: -5, bend: 9, poles: { L: [0.35, 1, 0.4], R: [-0.3, 1, 0.4] } }), side: 9 * u }, feet: feet([[0.42, 0.12, 2.1, 16, -36], [-0.26, 0.12, 2.2, -10, -36]]) }), k = F.k, J = F.J(), a = F.px(J.kneeR), b = F.px(J.kneeL);
  F.to("R", [lerp(a[0], b[0], 0.42), (a[1] + b[1]) / 2 + 0.16 * k], { z: 1.1, aim: [0.9, 0.25, 0.2], palm: [0, 0, -1], pose: "rest", swing: 30 }).to("L", [lerp(a[0], b[0], 0.62), (a[1] + b[1]) / 2 + 0.06 * k], { z: 1.2, aim: [-0.9, 0.25, 0.2], palm: [0, 0, -1], pose: "cover", swing: 30 }); const body = paint([F], { noHead: true }), r = { back: body.svg, front: paintHead(F), at: body.at.bruno }; r.svg = r.back + r.front; return r; };

// ================================================================== BOTH IN ONE PICTURE
const PAIR = {
  // 4a: cord 0..1: 0 she holds the open cord between them, .35 above his head, .72 round his neck, .72-.82 the key falls on his chest, 1 her hands lie on his shoulders
  MAMAKEY(o, t) {
    const c = clamp(o.cord ?? 0), a = sst(0, 0.36, c), d = sst(0.34, 0.84, c), e = sst(0.78, 1, c), bow = sst(0.05, 0.4, c) * (1 - 0.65 * sst(0.72, 1, c)), Hb = headOf("MAMAKEY", "bruno"), Hm = headOf("MAMAKEY", "mama"), k = 240;
    const b = lay("bruno", { ...Hb, x: Hb.x + 40 * bow, y: Hb.y + 74 * bow, pitch: Hb.pitch + 16 * bow, roll: 5 * bow }, own(o, "bruno"), t, { yaw: 40, tilt: 0.08, expr: "unwilling", look: [0.6, 0.25], keyCord: c >= 0.82 ? 1 : 0, pose: { pitch: 7 * bow, bend: 4 + 14 * bow }, head: undefined }), cam = b.cam;
    const m = lay("mama", { ...Hm, y: Hm.y - 24 * a * (1 - e), x: Hm.x - 26 * a * (1 - 0.5 * e) }, own(o, "mama"), t, { cam, z: 0.05, band: true, short: 0.36, phi: [44, 10], yaw: -40, expr: "grave", look: [-0.7, -0.05], pose: { pitch: 4 * a, bend: 4 } });
    // her left hand comes round on our side of his head, the right one on the far side
    const h = b.H, n1 = neckPt(b, -52), n0 = neckPt(b, 50), P = (f, g) => [h.x + f * h.k, h.y + g * h.k], mid = [(Hb.x + Hm.x) / 2 - 10, Hb.y + 1.25 * k], aX = a * a, dO = 4 * d * (1 - d), L0 = P(0.02, -0.86), bz = (p, c, q) => L2p(L2p(p, c, d), L2p(c, q, d), d), L = L2p(bz([lerp(mid[0] - 46, L0[0], aX), lerp(mid[1] + 4, L0[1], Math.sin(a * Math.PI / 2))], P(0.86, -0.1), P(0.36, 1.05)), P(-0.06, 1.2), e), R = L2p(bz(L2p([mid[0] + 46, mid[1] - 6], P(0.44, -0.86), a), P(1.0, -0.2), P(0.5, 1.0)), P(0.42, 0.98), e), drop = sst(0, 0.55, d); void dO;
    m.to("L", L, { z: lerp(0.5, 0.62, a), aim: L2p([-0.8, -0.3, 0.1], [-0.9, -0.12, 0.05], d), palm: [0, 0.3, -1], pose: "button", to: "cover", u: e, elbow: [0.3, 1, 0.5] }).to("R", R, { z: lerp(0.4, -0.3, a), aim: L2p([-0.8, -0.3, 0.1], [-0.85, 0.1, 0], d), palm: [0, 0.3, 1], pose: "button", to: "cover", u: e, elbow: [0, 1, 0.2] });
    const r = paint([b, m], {}); let cord = ""; if (c < 0.82) { const q = r.at.mama, l = L2p(q.handL, n1, drop), z = L2p(q.handR, n0, drop), ring1 = keyRing(b), hang = [(l[0] + z[0]) / 2 + 0.52 * k * a * (1 - d) + 0.0 * k, (l[1] + z[1]) / 2 + lerp(0.75, 1.0, a) * k], fall = sst(0.7, 0.82, c), rg = L2p(L2p(hang, [ring1[0] + 0.05 * k, ring1[1] - 0.22 * k], d), ring1, fall), kk = PR.key({ x: rg[0], y: rg[1] - 0.02 * k, len: 0.62 * h.k, by: "ring", ang: 87 + 5 * Math.sin(t * 4) * (1 - fall), cord: [l, z] }); cord = kk.back + kk.front; r.at.key = { x: rg[0], y: rg[1], len: 0.62 * h.k }; } else r.at.key = { x: keyRing(b)[0], y: keyRing(b)[1], len: 0.62 * h.k };
    // the hands lie over the cord they hold
    r.svg += cord ? cord + over(m, a < 0.5 ? ["L", "R"] : ["L"], { from: 0.6 }) : ""; return r; },
  // 4c: Bruno's face over her shoulder. cheek 0..1 her hand turns his face to her; nod 0..1; fist 0..1 his hand closes round the key
  BRUNOC(o, t) {
    const u = o.cheek ?? 0, tn = sst(0.35, 1, u), up = sst(0, 0.45, u), f = sm(o.fist ?? 0), Hb = headOf("BRUNOC", "bruno"), b = lay("bruno", { ...Hb, yaw: lerp(-34, Hb.yaw, tn) }, own(o, "bruno"), t, { yaw: lerp(-4, 8, tn), nod: 11 * Math.sin(Math.PI * clamp(o.nod ?? 0)) + 5 * tn, keyCord: 1, expr: { from: "dread", to: "sad", u: tn }, look: L2p([-1, 0.12], [0.6, -0.05], sst(0.3, 0.6, u)), pose: { bend: 2 } }), k = b.k, r0 = keyRing(b);
    b.to("L", b.up(0.95, 2.4), { z: 0, aim: [0, 1, 0] }).to("R", L2p(b.up(-0.55, 2.35), [r0[0] - 0.05 * k, r0[1] + 0.33 * k], f), { z: 0.66, aim: L2p([0.4, 0.4, 0.2], [0.84, -0.42, 0.15], f), palm: [0, 0, -1], pose: "relax", to: "lbHold", u: f, swing: 30 });
    const m = lay("mama", headOf("BRUNOC", "mama"), own(o, "mama"), t, { band: true, short: 0.36, yaw: 196, expr: "grave" }), q = b.H, ch = [q.x + (0.46 + 0.03 * (1 - tn)) * q.k, q.y + 0.27 * q.k]; m.to("L", L2p([ch[0] + 0.34 * q.k, ch[1] + 0.95 * q.k], ch, up), { z: -1.05, aim: L2p([-0.15, -0.95, -0.2], [-0.42, -0.9, -0.1], up), palm: [-0.6, 0, -0.6], pose: "relax", to: "cover", u: up, elbow: [-0.42, 1, -0.3] });   // her arm is bent from the start: the hand comes up from behind her own shoulder; only the forearm is drawn, under her body (her elbow points at us: a round ball)
    const rb = paint([b]), rm = paint([m], { hide: { mama: { L: true } } }), fore = over(m, ["L"], { from: 0.85 }); rm.svg = fore + rm.svg; return { svg: rb.svg + rm.svg, bruno: rb.svg, mama: rm.svg, at: { ...rb.at, ...rm.at } }; },
  // 17: hand in hand toward us. u 0..1 = the shot (nearer), stumble 0..1 (she), back 0..1 (he looks back once)
  YARD(o, t) {
    const u = clamp(o.u ?? 0), s = lerp(1, 1.22, u), st = clamp(o.stumble ?? 0), bk = o.back ?? 0, Hb = headOf("YARD", "bruno"), Hm = headOf("YARD", "mama"), at = (H, k) => ({ ...H, x: 540 + (H.x - 540) * s, y: 930 + (H.y - 930) * s, k: H.k * s }), A = runPose("bruno", t, 1, 1.05), Q = runPose("mama", t, 1, 1.05, 0.21), sb = st * Math.sin(Math.PI * clamp(st));
    const b = lay("bruno", at(Hb), own(o, "bruno"), t, { yaw: -10 + 20 * bk, turn: 0, dy: -0.05 * A.bounce, tilt: 0.1, keyCord: 1, z: 0.35, feet: A.feet, lag: [0.05 * A.ph, -0.1], expr: "fear", look: [0, 0.1], pose: { root: A.root, pitch: A.pitch + 2, bend: A.bend, twist: A.twist, roll: A.roll }, head: bk > 0 ? { yaw: lerp(Hb.yaw, 74, sm(bk)) } : {} }), cam = b.cam;
    const m = lay("mama", at(Hm), own(o, "mama"), t, { cam, torn: true, z: -0.15, yaw: 10, dy: -0.05 * Q.bounce + 0.42 * st, dx: 0.1 * st, roll: 7 * st, feet: Q.feet, flare: 0.25, lag: [0.05 * Q.ph, -0.12], drag: [-0.12 + 0.1 * Q.ph, -0.12 * Q.bounce], expr: { from: "run", to: "see", u: st }, look: [0.1, 0.2], pose: { root: add(Q.root, [0, -0.3 * st, 0]), pitch: Q.pitch + 4 + 16 * st, bend: Q.bend + 5 * st, twist: Q.twist * 0.7 } });
    const k = cam.k, sR = b.px(b.J().shoulderR), sL = m.px(m.J().shoulderL), hd = [lerp(sR[0], sL[0], 0.5) + 4 * A.ph, Math.max(sR[1], sL[1]) + (1.02 - 0.12 * st) * k], ph = A.ph;
    m.to("L", hd, { z: 0.55, aim: [0.35, 0.8, 0.45], palm: [0.6, 0, -0.6], pose: "hold", elbow: [0.2, 0.6, -0.8], eu: 0.6 }); b.to("R", [hd[0] + 3, hd[1] + 2], { z: 0.12, aim: [-0.4, 0.85, 0.2], palm: [-0.6, 0, -0.6], pose: "grip", elbow: [-0.25, 1, -0.25], eu: 0.8 });
    b.to("L", b.up(0.82 + 0.05 * ph, 1.6 - 0.2 * ph), { z: 0.42 + 0.22 * ph, aim: [-0.25, -0.75, 0.5], pose: "fist", elbow: [0.7, 1, -0.3], eu: 0.8 });
    // her right arm swings; when she stumbles it flies out
    m.to("R", L2p(m.up(-0.8 - 0.05 * Q.ph, 1.62 + 0.2 * Q.ph), m.up(-1.3, 1.85), st), { z: 0.42 - 0.22 * Q.ph, aim: L2p([0.1, -0.5, 0.8], [-0.7, 0.5, 0.4], st), palm: [0, 0, -1], pose: "fist", to: "palm", u: st, elbow: L2p([-0.7, 1, -0.3], [-1, 0.5, 0], st), eu: 0.85 }); void sb; return paint([b, m]); },
  // 18: Bruno at the door, both hands on the shaking key; Mama pressed to his back. miss 0..1 (it scratches past), in 0..1, turnKey 0..2, fear 0..1 (her face goes round to the yard)
  KEYMISS(o, t) {
    const inn = sm(o.in ?? 0), tk = o.turnKey ?? 0, fe = sm(o.fear ?? 0), sh = 1 - inn, W = V.KEYMISS.hole, len = o.len ?? 215, miss = Math.sin(Math.PI * clamp(o.miss ?? 0)) * sh, jx = sh * 3.2 * Math.sin(t * 47), jy = sh * 4.2 * Math.sin(t * 39 + 1), tip = [W.x + lerp(34, -62, inn) + jx + 10 * miss, W.y + jy + 58 * miss], ka = -7 * sh + 13 * miss, dir = [Math.cos(ka * Math.PI / 180), Math.sin(ka * Math.PI / 180)], ring = [tip[0] + dir[0] * len * 0.84, tip[1] + dir[1] * len * 0.84], f = tk % 1, roll = Math.sin(Math.PI * clamp(f / 0.9)) * 26;
    const Hb = headOf("KEYMISS", "bruno"), Hm = headOf("KEYMISS", "mama"), b = lay("bruno", Hb, own(o, "bruno"), t, { yaw: -62, tilt: 0.08, dx: 0.004 * Math.sin(t * 33) * sh, shrug: 0.08, expr: "effortOpen", look: [-0.7, 0.6], keyHide: true, pose: { pitch: 7, bend: 7 } }), cam = b.cam;
    const m = lay("mama", { ...Hm, yaw: lerp(Hm.yaw, -58, fe), pitch: lerp(0, -13, fe), roll: -4 }, own(o, "mama"), t, { cam, torn: true, z: -0.42, yaw: -34, expr: "see", look: L2p([-0.5, 0.1], [-0.85, -0.65], fe), fast: 4, breathAmp: 0.035, pose: { bend: 4 } });
    m.to("R", [Hb.x + 0.42 * b.k, Hb.y + 1.16 * b.k], { z: 0.35, aim: [-0.75, -0.5, 0.2], palm: [0, 0, -1], pose: "cover", swing: 34 }).to("L", [Hb.x + 0.52 * b.k, Hb.y + 1.86 * b.k], { z: 0.78, aim: [-0.9, -0.1, 0.2], palm: [0, 0, -1], pose: "cover", swing: 30 });
    const N = b.scr(-1) === "L" ? ["L", "R"] : ["R", "L"], near = "L", far = "R"; void N; b.to(far, [ring[0] - 0.12 * len, ring[1] + 8], { z: 0.2, aim: [-0.92, 0.25, 0.1], palm: [0, -0.4, 0.8], pose: "button", elbow: [0.4, 1, 0.2] }).to(near, [ring[0] + 4, ring[1] - 2 + 0.0 * roll], { z: 0.45, aim: [-0.9, -0.12 + 0.3 * roll / 26, 0.15], palm: [0, 0.25, -1], pose: "lbHold", elbow: [0.45, 1, 0.5] });
    const r = paint([m, b]), id = LB.uid("kc"), kk = PR.key({ x: tip[0], y: tip[1], len, by: "tip", ang: ka + 180, flip: true }), key = `<clipPath id="${id}"><path d="M${W.x + 6} 0H1080V1920H${W.x + 6}Z"/></clipPath>` + (inn > 0 ? `<g clip-path="url(#${id})">${kk.svg}</g>` : kk.svg); r.at.key = { x: tip[0], y: tip[1], ang: ka + 180, len, ring }; r.svg += key + over(b, ["L"], { from: 0.7 }); r.keySvg = key; return r; },
};
// the last third: back (everybody but the boy) -> the boy -> front (her two hands over him)
// Bruno's body behind her, his head on top of her shoulder; when she gets up she passes in front of him
PAIR.HUDDLE = (o, t) => { const b = BRUNO.HUDDLE(own(o, "bruno"), t), m = MAMA.HUDDLE(own(o, "mama"), t), back = (o.rise ?? 0) > 0.3 ? b.svg + m.back : b.back + m.back + b.front; return { back, front: m.front, svg: back + m.front, at: { bruno: b.at, mama: m.at } }; };
PAIR.RUN = (o, t) => { const h = o.hand ?? runHand(o.grab), m = MAMA.RUN({ ...own(o, "mama"), hand: h }, t), b = BRUNO.RUN({ ...own(o, "bruno"), hand: h }, t); return { mama: m.svg, bruno: b.svg, svg: m.svg + b.svg, at: { bruno: b.at, mama: m.at } }; };

export function pair(VIEW, t = 0, o = {}) { if (!PAIR[VIEW]) throw new Error(`l2-adults pair: no view "${VIEW}" (have ${Object.keys(PAIR).join(", ")})`); return PAIR[VIEW](o, t); }
export function who(name, move, t = 0, VIEW, o = {}) {
  const T = name === "bruno" ? BRUNO : name === "mama" ? MAMA : null; if (!T) throw new Error(`l2-adults who: nobody called "${name}" (have bruno, mama)`); const v = move ?? VIEW; if (T[v]) return T[v](o, t);
  if (PAIR[v]) { const r = PAIR[v](o, t); return { svg: r[name] ?? r.svg, back: r[name] ?? r.svg, front: "", at: r.at[name] }; } return (name === "bruno" ? B : MA).who(name, move, t, VIEW, o);
}
void taperLine; void path; void solved; void mul; void E; void mix; void ss; void M;
