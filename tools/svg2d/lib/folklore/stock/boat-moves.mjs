// Folklore stock: the boat and shallows moves of the Lusca (B5, 21 Dec 2026). Child and man (any preset, drawStock / drawLayered).
//   import { leanOver, rowSeat, stiffSit, clawSand, drawClaw, digs, lyingPair, thrownPair, pullArm, giveArm, kneelTo, ripRope, fists, armOver, forearm, rowGeometry } from "./boat-moves.mjs";
//   const A = actor(person, { dir: +1 | -1 });        // dir = the way the figure FACES on screen (sign of yaw): reachTo and the near-arm rule read it
//   const s = leanOver(A, t, { k, edge: [x, y], hand: (t) => [x, y], yaw });   // -> { pose, yaw, x, at, ... }
//   svg += drawStock(person, s.pose, s.at)            // or drawLayered; s.at = { x, y, k, yaw } is already placed: never add x * k
// Every move returns the play() shape { pose, yaw, x: 0 } (so live(person, (t) => move(A, t, o), { seed, amount, idle }) wraps it) PLUS `at` (the drawStock
// arguments, placed on the screen from the point the shot gives) and its contact points in screen px. t in s from the shot's own start; k = px per hh
// (25.5 cm x cam scale, COMMON.md); every point is a screen px [x, y]; "near" = the hand the camera sees = "R" when sin(yaw) >= 0, else "L".
// A function of t as an option (grips, hand, grab, look, shake) is called with the same t you give the move. No Math.random, no clock.
//
// ---------------------------------------------------------------------------------------------------------------------------------------------------
// 1. leanOver(A, t, o)  child (works on a man too), SEATED, chest on a gunwale, chin on the folded far arm, the near arm hanging to `hand(t)`.
//    o = { k 100, yaw (A.dir x 35 | x 90: 3/4 and profile, both sides), edge [x, y] (the gunwale's top edge at his chest, the point his chest touches),
//          hand (t) -> [x, y] (REQUIRED: the near hand's grip point: trailing in the water, then pulled up by the shot's own function),
//          snatch t0 s (default: none = stays leaning): the hand is snatched back in 5 f (0.167 s) while the trunk recoils over 0.3 s,
//          sitUp true (after the snatch the trunk comes up to upright over 0.9 s, the hands go to the thighs: the pose stiffSit takes),
//          lean 48 (deg, trunk pitch), expr "calm", look (t) -> -1..1 (eyes), blinks [s, ...] }
//    The hand follows `hand(t)` by reachTo, so the snatch is as fast as your function (give it a 5 f path); the trunk's recoil is the move's own. The far
//    arm lies in front of the chest across the gunwale; the head nods onto it. Out of reach (hand farther than 0.97 of the arm from the shoulder)
//    the hand falls short: the near arm is 1.92 hh (child), so keep the water about 1.7 hh under the shoulder.
//    Returns { ..., head [x, y] (the head centre), chest [x, y] (on the edge), hand [x, y] (the grip), near, far }.
// F1b (21 Dec 2026): a state may carry `after` = svg to draw AFTER the figure AND after the oar / rope / arm it holds (closed fists, thumb under; thrownPair: his arm round the boy).
//    fists(person, state, sides ["L", "R"]) and armOver(person, state, side, from 0.3) make the same svg for any state. Draw order: figure, handle, state.after.
// 2. rowSeat(A, t, o)  MAN, seated, both hands ON the oar grips in EVERY frame (before, in and after the row), trunk swinging from the hips, head level (nod = -0.9 x pitch).
//    o = { k 100, yaw (A.dir x 90 profile | x 20..48 front 3/4: there the arms are drawn shorter, as they come toward the camera), seat [x, y] (the seat's top under the pelvis), floor (px y of the boards: the soles stand on it;
//          default a knee's height under the seat), T 40 / 30 (s a stroke), effort 0..1 (0.7: swing 12..24 deg, hands' arc 65..100 %), row [t0, t1] (s; default [0, Infinity]; before t0 he waits at the catch, after t1 the last
//          stroke runs out to the catch and he sits with his hands on the handles), grips (t) -> [[xNear, yNear], [xFar, yFar]] (px; default = rowGeometry()) }
//    The stroke starts at the catch (trunk forward 14 deg, arms out); drive 42 %, recovery 58 %. A handle out of reach: the trunk follows it, up to 16 deg.
//    Returns { ..., after (the fists), grips, oarlocks [[x, y] x2] (near, far), phase 0..1 (0 = catch), row 0..1 }
//    rowGeometry(A, o) -> (t) -> { grips, oarlocks, psi } for the board that draws the oar: oar = the line grip -> oarlock, carried on 2.4 x. live(): NOT over a rower.
// 3. stiffSit(A, t, o)  child or man, SEATED, held breath, eyes only; knees apart, soles flat, toes to the camera, elbows clear of the ribs.
//    o = { k 100, yaw, seat [x, y], floor (px y of the boards, as rowSeat), shake 0..1 | (t) -> 0..1 (a fine tremor: 0.02 hh x shake at 7.3 + 11.1 Hz; two sitters given the same function and t SHARE it),
//          look (t) -> -1..1 (the eyes: the only thing that moves, 0.33 s to cross), blinks [] (none), expr "fear", hands "knees" (fists on the knees) | "lap" }
//    No idle sway: breath 0. Wrap with live(person, (t) => stiffSit(...), { seed, amount: 0.15, idle: 0 }); never amount 0 AND shake 0 for more than 2 s.
// 4. clawSand(A, t, o)  child or man, PRONE in profile on his forearms: chest up 22-27 deg, elbows on the sand bent 60-90, one knee drawn up, hips half in the water. Hauls himself `reach` ahead, slides back `slip` (hands dragged a
//    beat later, 7 % too far, creeps up), then strains. NOT for live().
//    o = { k 88, x (pelvis x at t 0), y (the sand line), face +1 | -1 (screen direction he faces), reach 0.3 (hh, over 0.9 s), slip 25 (cm, 0.35 s, from slipAt 1.5 s), lead "far" | "near" (the hand that reaches first),
//          cut { c, n } (keep (p - c) . n < 0), expr "fear", headTurn 55 (deg from profile to the camera), look, blinks, on }
//    Returns { ..., headAt, wrist, ankleMid, hip, waterY (px: put the water's top edge here = half the hip), dig [[x, y] x2] (far, near fingertips), slid 0..1, pos (hh from the start) }.
//    Draw: drawClaw(person, s), then digs(s, { sand "#c8ad7f", shade "#a0865c", grooves }) = the sand heaped over the fingertips + 3 grooves a hand, then the water's front sheet from s.waterY down over hips and legs.
//    lyingPair(APapa, ABoy, t, o) -> { papa, boy } (two clawSand states): o = { k 150, kBoy k, x (Papa's pelvis; he reaches 4.7 hh ahead of it, 3.4 behind), y, face, gap 1.2 k (px between the heads: 180 at k 150), near 0.42 k (px the boy lies
//          lower in the picture), slip, slipAt, reach, exprPapa, exprBoy, turnPapa 48, turnBoy 60 }. Draw Papa, his digs, the boy, his digs.
//    thrownPair(APapa, ABoy, t, o) -> { papa, boy, tip, hold, land, down, lying }: off the bow in an arc, both tipped 40..55 deg, his near arm round the boy's waist, legs trailing, flat on the sand at t = air, short skid; from t = lying
//          (air + 0.66 s) it IS lyingPair at (t - lying): same x, y. o = { k 110, kBoy, from [x, y] (Papa's pelvis at the push off), to [x, y] (his pelvis x on the sand, the sand line), air 0.9 s, hop 1.1 (hh over the straight line), face,
//          boyAt [0, 0] (hh, moves the boy against him), + lyingPair's }. Draw Papa, the boy, boy.after.
// 5. pullArm(A, t, o)  child standing facing the man, BOTH hands on the man's wrist, leaning back 20 deg (lean 1), heaving, feet braced, slipping toward him by 10 cm.
//    o = { k 100, x, y (the floor point under his pelvis at rest), yaw (A.dir x 35..90, toward the man), grab (t) -> [x, y] (the near hand: forearm.at(0.72)), grab2 (t) -> [x, y] (the far hand: forearm.at(0.98) = the wrist),
//          lean 1 (0..1 | (t) ->), slip 10 (cm), slipAt s (default 1.2; 0.35 s), from 0.5 (s the hands take to arrive, from t 0), expr "fear", look }
//    Feet: planted, they SKID with the body by `slip` cm (legcheck reads a foot slide: intended). Returns { ..., after (his fists: draw after Papa AND the boy), hands [[x, y], [x, y]], slip }.
//    giveArm(A, t, o)  the MAN's half, standing: o = { k, x, y, yaw, hand (t) -> [x, y] (the held hand's grip), side (default near = "L" when he faces screen left; the far one = no arm before his body), turn 35, down 15 (deg: his head to the
//          child and down; head: false = straight on), lean deg 0, from 0.5, expr "stern" } -> { ..., forearm } where forearm = { elbow, wrist, at(u) -> [x, y] } (u 0 = elbow .. 1 = wrist). forearm(A, state, side) is exported.
//    kneelTo(A, t, o)  the MAN from standing to ONE knee ON the ground (its calf and instep lie back along the ground, the figure reaches 2.3 k behind at.x), the other thigh level, in `dur` 1.4 s, one curve (no pop), the arm at hand(t) all the way, the other hand on his thigh, head turned and tilted down to the child.
//          o = { k, x, y, yaw, hand, side, dur, t0 0, turn, down, expr "tender" } -> { ..., forearm, kneel 0..1, knee [x, y] (the knee on the ground), hip [x, y] }.
//    giveArm ends standing, kneelTo starts there.
// 6. ripRope(A, t, o)  MAN seated, two fists on the rope `gap` px apart (200 at k 200), short hard jerks: 5 f of give, 6 f snap back, 12 % too far, settle; trunk back 25 deg after the last one.
//    o = { k 200, yaw A.dir x 35, seat, floor, jerks [0.5, 1.15] (s), gap k, tilt 12 (deg the rope falls toward the side it comes from), turn 0, expr "stern", look } -> { ..., after (fists), grips [near, far], rope { at, dir } , pull 0..1 }
// ---------------------------------------------------------------------------------------------------------------------------------------------------
import { stand, sitToStand, kneel as kitKneel } from "../../kit/moves.mjs";
import { solve, torso, project, unproject, footFrame, add, sub, mul, unit, len, lerp, clamp, smooth, mv, D2R } from "../../kit/skeleton.mjs";
import { reachTo } from "./hold.mjs";
import { bridge } from "./actions.mjs";   // (pullArm's bridge from the rest stand)
import { INK, shape, smoothD, line, uid } from "./draw.mjs";
import { drawStock } from "./stock.mjs";
import { drawLayered } from "./layers.mjs";

const ELB = [0.6, -0.45, -0.3];   // ripRope: the near elbow goes out, down and back (figure frame)
const LAPPOLE = [0.75, -0.5, -0.55];   // the idle elbows of leanOver
const ease = smooth, sdOf = (S) => (S === "L" ? 1 : -1), TAU = Math.PI * 2;
const HH_CM = 25.5;
const clone = (o) => JSON.parse(JSON.stringify(o));
const nearOf = (Y) => (Math.sin(Y * D2R) >= 0 ? "R" : "L"), other = (S) => (S === "L" ? "R" : "L");
const val = (v, t) => (typeof v === "function" ? v(t) : v);
const blinkAt = (t, bl = []) => bl.reduce((m, b) => Math.max(m, clamp(1 - Math.abs(t - b) / 0.09)), 0);
const sc = (P) => (P.ua + P.fa) / 2.55;   // arm length against the adult's: the rowing geometry scales with it
// screen px -> the world hh from the figure's origin (reachTo's frame: x from the rest spot, y above the floor)
const toHH = (at, p) => [(p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
const pxOf = (at, Y, q, pivot) => { const r = project(q, at, Y, pivot); return [r[0], r[1]]; };

// ---- hands and legs by points (F1b, 21 Dec 2026)
// a screen px -> the figure point at depth cz, undoing the whole-body roll at.rot about `pivot`
function toFig(sp, at, Y, pivot, cz = 0) {
  let u = sp;
  if (at.rot) { const o = project(pivot, { ...at, rot: 0 }, Y), a = -at.rot * D2R, ca = Math.cos(a), sa = Math.sin(a), dx = sp[0] - o[0], dy = sp[1] - o[1]; u = [o[0] + dx * ca - dy * sa, o[1] + dx * sa + dy * ca]; }
  return unproject(u, { ...at, dz: 0 }, Y, cz);
}
const GRIP = { hold: 0.37, open: 0.44 };   // the mitten's grip point past the wrist, x P.hand, along the drawn forearm (draw.mjs mitten)
// An arm that comes TOWARD the camera (a rower from the front) is short on the screen; the stock's flat arm is always full length, so its elbow swung across the chest like a sling. pose.hands[S].fore 0.5..1 = the
// arm's drawn length (elbow side `elbowSide`), read by a wrapper round THIS person's fig.solve (put on once, only by lockHand): poses without `fore` are untouched, whoever draws them.
function foreArms(person) {
  if (person.fig.foreArms) return; const orig = person.fig.solve, P = person.fig.P; person.fig.foreArms = true;
  person.fig.solve = (pose, at) => {
    const R = orig(pose, at), k = at?.k ?? 100;
    for (const S of ["L", "R"]) {
      const h = pose?.hands?.[S], f = h?.fore ?? 1; if (f > 0.999) continue;
      const sh = R.P["shoulder" + S], wr = R.P["wrist" + S], L1 = P.ua * k * f, L2 = P.fa * k * f, dx = wr[0] - sh[0], dy = wr[1] - sh[1], D0 = Math.hypot(dx, dy) || 1, D = clamp(D0, Math.abs(L1 - L2) + 0.01 * k, 0.999 * (L1 + L2)), u = [dx / D0, dy / D0], a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), q = h.elbowSide * Math.sqrt(Math.max(0, L1 * L1 - a * a));
      const el = h.elAt ? [sh[0] + h.elAt[0] * k, sh[1] + h.elAt[1] * k] : [sh[0] + u[0] * a - u[1] * q, sh[1] + u[1] * a + u[0] * q], w = h.elAt ? [wr[0], wr[1]] : [sh[0] + u[0] * D, sh[1] + u[1] * D], l = Math.hypot(w[0] - el[0], w[1] - el[1]) || 1, H = P.hand * k, past = (v) => [w[0] + (w[0] - el[0]) / l * v * H, w[1] + (w[1] - el[1]) / l * v * H], own = `${person.fig.owner ?? person.owner}.${S}`;
      R.P["elbow" + S] = [el[0], el[1], R.P["elbow" + S][2]]; R.P["wrist" + S] = [w[0], w[1], wr[2]];
      const A = globalThis.__ARMLOG?.findLast?.((e) => e.owner === own), G = globalThis.__HANDLOG?.findLast?.((e) => e.owner === own);
      if (A) Object.assign(A, { elbow: el, wrist: w, cuff: w, glove: w, fore: +f.toFixed(3) }); if (G) Object.assign(G, { wrist: w, tip: past(0.74), grip: past(GRIP[h.pose] ?? 0.37) });
    }
    return R;
  };
}
// the hand's grip point ON the screen point `px`, every frame, whatever the elbow does (reachTo solves for its own elbow: a pole set afterwards moved the grip 55 px off the oar). The stock draws an arm FLAT at
// full length (folklimbs flatArm): so it is solved here in the picture plane, through the shoulder's depth.
//   o = { at, Y, pivot, pole [out, up, fwd] (figure frame; out = away from the body's middle) or bend [x, y] (a screen direction): the side the elbow goes to, pose "hold", cap 0.97, dz (hh, + = toward the camera:
//         the arm's depth, so a far arm can come before the trunk), touch, person + elbowDeg (the arm may come toward the camera: drawn as short as keeps the elbow no tighter than elbowDeg, at least 0.52) } -> how far the grip falls short (hh)
function lockHand(P, pose, S, px, o) {
  const { at, Y, pivot = pose.root } = o, k = at.k, sd = sdOf(S), T = torso(pose, P), sh3 = S === "L" ? T.sL : T.sR, pj = (q) => project(q, at, Y, pivot), sh = pj(sh3), cz = sh[2] + (o.dz ?? 0);
  if (o.elbowAt) {   // rowSeat, front + 3/4: the elbow is PLACED (hh from the shoulder on the screen), both bones as short as the view makes them; the grip stays on px
    const e = o.elbowAt(S, [(px[0] - sh[0]) / k, (px[1] - sh[1]) / k]), el = [sh[0] + e[0] * k, sh[1] + e[1] * k], g = (GRIP[o.pose ?? "hold"] ?? 0.37) * P.hand * k, l = Math.hypot(px[0] - el[0], px[1] - el[1]) || 1, B = clamp(l, g + 0.05 * k, P.fa * k + g), wr = [el[0] + (px[0] - el[0]) / l * (B - g), el[1] + (px[1] - el[1]) / l * (B - g)];
    foreArms(o.person);
    pose.hands = { ...pose.hands, [S]: { at: toFig(wr, at, Y, pivot, cz), elbow: toFig(el, at, Y, pivot, cz), pose: o.pose ?? "hold", elAt: e, fore: Math.min(0.99, Math.hypot(...e) / P.ua, (B - g) / (P.fa * k)), elbowSide: 1, ...(o.touch ? { touch: o.touch } : {}) } };
    return Math.max(0, l - B) / k;
  }
  const D1 = Math.hypot(px[0] - sh[0], px[1] - sh[1]), g = o.wrist ? 0 : (GRIP[o.pose ?? "hold"] ?? 0.37) * P.hand * k, c = Math.cos(Y * D2R), si = Math.sin(Y * D2R), q = o.pole ?? [0.45, -0.4, -0.25];
  const bd = typeof o.bend === "function" ? o.bend() : o.bend ?? [sd * q[0] * c + q[2] * si, -q[1]];
  let f = 1;
  if (o.person && o.elbowDeg) { const c1 = Math.cos(o.elbowDeg * D2R), far = (v) => { const a = P.ua * k * v, b = P.fa * k * v + g; return Math.sqrt(a * a + b * b - 2 * a * b * c1); }; let a = 0.52, b = 1; if (far(a) >= D1) f = a; else if (far(1) > D1) { for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (far(m) > D1) b = m; else a = m; } f = a; } foreArms(o.person); }
  const L1 = P.ua * k * f, L2 = P.fa * k * f, La = (o.cap ?? 0.97) * (L1 + L2);
  // the grip lies on the forearm's own line, g past the wrist: two bones, the second one fa + g long
  const B = L2 + g, dx = px[0] - sh[0], dy = px[1] - sh[1], D0 = Math.hypot(dx, dy) || 1, D = clamp(D0, Math.abs(L1 - B) + 0.05 * k, La + g), u = [dx / D0, dy / D0], nn = [-u[1], u[0]]; let side = nn[0] * bd[0] + nn[1] * bd[1] >= 0 ? 1 : -1;
  const A1 = (L1 * L1 - B * B + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - A1 * A1)); if (px[1] > sh[1] && u[1] * A1 + nn[1] * h * side < -0.1 * k) side = -side;   // never an elbow over the shoulder of a low hand (folklimbs would flip it)
  const el = [sh[0] + u[0] * A1 + nn[0] * h * side, sh[1] + u[1] * A1 + nn[1] * h * side];
  const gr = [sh[0] + u[0] * D, sh[1] + u[1] * D], wr = [el[0] + (gr[0] - el[0]) * L2 / B, el[1] + (gr[1] - el[1]) * L2 / B], short = Math.max(0, D0 - D) / k;
  const w3 = toFig(wr, at, Y, pivot, cz); let e3 = toFig(el, at, Y, pivot, cz);
  if (w3[1] < sh3[1] && e3[1] > sh3[1] - 0.2) {   // folklimbs lowers a pole that stands higher than that: give it one on the same side of the arm that is low enough
    const f = toFig([el[0] * 2 - sh[0], el[1] * 2 - sh[1]], at, Y, pivot, cz), ax = sub(w3, sh3), t1 = -1 / (ax[1] || -1e-3), on = add(sh3, mul(ax, t1)), nrm = sub(f, add(sh3, mul(ax, ((f[0] - sh3[0]) * ax[0] + (f[1] - sh3[1]) * ax[1] + (f[2] - sh3[2]) * ax[2]) / (len(ax) ** 2 || 1))));
    const flat = [nrm[0], 0, nrm[2]]; e3 = add(on, mul(unit(flat), 3));
  }
  pose.hands = { ...pose.hands, [S]: { at: w3, elbow: e3, pose: o.pose ?? "hold", ...(f < 0.999 ? { fore: f, elbowSide: side } : {}), ...(o.touch ? { touch: o.touch } : {}) } };
  return short;
}
// the legs of a sitter: soles flat on the boards `drop` hh under the seat, shins `lean` deg off upright, knees apart (`splay` deg: two separate thighs), toes turned to the camera in a front view
function sitLegs(p, P, drop, Y, splay = 16, lean = 6) {
  p.root = [p.root[0], p.root[1] + drop - P.knee, p.root[2]]; p.feet = {}; p.legPoles = {};
  const toCam = Math.cos(Y * D2R) > 0.4 ? -0.6 * (((Y + 540) % 360) - 180) : 0;
  for (const S of ["L", "R"]) {
    const sd = sdOf(S), hip = add(p.root, [sd * P.hw, 0, 0]), b = lean * D2R, kY = P.ankle + P.shin * Math.cos(b), r = clamp((kY - hip[1]) / P.thigh, -0.95, 0.95), h = P.thigh * Math.sqrt(1 - r * r), a = splay * D2R;
    const kn = [hip[0] + sd * h * Math.sin(a), hip[1] + r * P.thigh, hip[2] + h * Math.cos(a)], an = [kn[0] - sd * 0.04, P.ankle, kn[2] + P.shin * Math.sin(b)], fy = clamp(toCam + sd * 8, -45, 45) * D2R;
    p.feet[S] = { ball: [an[0] + Math.sin(fy) * 0.47 * P.foot, 0, an[2] + Math.cos(fy) * 0.47 * P.foot], pitch: 0, planted: true, yaw: fy / D2R };
    p.legPoles[S] = sub(kn, hip);
  }
  return p;
}
// how far (hh) the boards lie under the seat: o.floor = the boards' y in px (default: the stock seat, a knee's height)
const dropOf = (P, o, k, seat) => (o.floor == null ? P.knee : clamp((o.floor - seat[1]) / k, 0.7, P.knee + 0.35));

const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];
function quiet(fn) { const keep = LOGS.map((l) => globalThis[l]); LOGS.forEach((l) => { globalThis[l] = []; }); try { return fn(); } finally { LOGS.forEach((l, i) => { globalThis[l] = keep[i]; }); } }   // a layout solve writes no limb logs
// ---- closed fists over what they hold: four curled fingers over the handle, the thumb UNDER it. Draw order: figure, handle / rope, then fists(person, state).
//   fists(person, s, sides ["L", "R"]) -> svg (s = any state of this file)
export function fists(person, s, sides = ["L", "R"]) {
  const P = person.fig.P, k = s.at.k, Y = s.at.yaw, R = quiet(() => person.fig.solve(person.def.pose ? person.def.pose(s.pose, s.at) : s.pose, s.at)).P, c = person.colours, H = P.hand * k, lw = Math.max(1.5, 0.02 * k);
  let svg = "";
  for (const S of sides) {
    const e = R["elbow" + S], w = R["wrist" + S], a = Math.atan2(w[1] - e[1], w[0] - e[0]), ca = Math.cos(a), sa = Math.sin(a);
    const mx = -sdOf(S) * 0.6 * Math.cos(Y * D2R), v = -sa * mx + ca * 0.8 >= 0 ? 1 : -1;   // the thumb's side: under, and toward the body's middle
    const L = (x, y) => [w[0] + (ca * x - sa * y * v) * H, w[1] + (sa * x + ca * y * v) * H];
    const palm = [L(-0.04, -0.17), L(0.14, -0.27), L(0.4, -0.33), L(0.6, -0.3), L(0.68, -0.22), L(0.7, -0.1), L(0.71, 0.02), L(0.69, 0.13), L(0.62, 0.22), L(0.4, 0.27), L(0.14, 0.25), L(-0.04, 0.17)];
    const thumb = [L(0.1, 0.16), L(0.22, 0.1), L(0.42, 0.17), L(0.55, 0.23), L(0.58, 0.32), L(0.5, 0.38), L(0.34, 0.36), L(0.16, 0.3)];
    svg += shape(smoothD(palm, true, 0.35), palm, c.skin, c.skinS ?? c.skin, k, { w: lw, band: 0.3 });
    for (const y of [-0.17, -0.03, 0.1]) svg += line([L(0.36, y - 0.02), L(0.52, y), L(0.68, y + 0.01)], c.skinS ?? INK, Math.max(1.2, 0.022 * k));
    svg += shape(smoothD(thumb, true, 0.4), thumb, c.skin, c.skinS ?? c.skin, k, { w: lw, band: 0.3 });
  }
  return svg;
}

// one arm of a figure drawn AGAIN over what lies before it (his arm round the boy): a silent copy of him clipped to a capsule along the arm. from = where on the upper arm it starts (0 shoulder .. 1 elbow)
export function armOver(person, s, S, from = 0.3) {
  const k = s.at.k, R = quiet(() => person.fig.solve(person.def.pose ? person.def.pose(s.pose, s.at) : s.pose, s.at)).P, sh = R["shoulder" + S], el = R["elbow" + S], wr = R["wrist" + S], id = uid("ao"), f1 = (v) => v.toFixed(1);
  const l = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, H = person.fig.P.hand * k, a0 = [lerp(sh[0], el[0], from), lerp(sh[1], el[1], from)], tip = [wr[0] + (wr[0] - el[0]) / l * H * 0.8, wr[1] + (wr[1] - el[1]) / l * H * 0.8], pts = [a0, el, wr, tip], r = [0.21 * k, 0.25 * k, 0.22 * k, 0.24 * k];
  let d = "";
  pts.forEach((q, i) => {
    d += `<path d="M${f1(q[0] - r[i])},${f1(q[1])} a${f1(r[i])},${f1(r[i])} 0 1 0 ${f1(2 * r[i])},0 a${f1(r[i])},${f1(r[i])} 0 1 0 ${f1(-2 * r[i])},0 Z"/>`;
    if (i) { const b = pts[i - 1], m = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1, nx = -(q[1] - b[1]) / m, ny = (q[0] - b[0]) / m; d += `<path d="M${f1(b[0] - nx * r[i - 1])},${f1(b[1] - ny * r[i - 1])} L${f1(q[0] - nx * r[i])},${f1(q[1] - ny * r[i])} L${f1(q[0] + nx * r[i])},${f1(q[1] + ny * r[i])} L${f1(b[0] + nx * r[i - 1])},${f1(b[1] + ny * r[i - 1])} Z"/>`; }
  });
  return `<clipPath id="${id}">${d}</clipPath><g clip-path="url(#${id})">${quiet(() => (person.layers?.length ? drawLayered : drawStock)(person, s.pose, s.at))}</g>`;
}

// ---- a seated base pose: the stock sit's seat (A.sit: feet 0.15 hh nearer the seat), no sway, no breath, cloth.sit 1
function seatBase(A) {
  const P = A.P, p = sitToStand(5, { seat: P.knee, t0: 0, dur: 1, dir: "down" }, P);   // v = 0: seated
  for (const S of ["L", "R"]) if (p.feet?.[S]) p.feet[S] = { ...p.feet[S], ball: [p.feet[S].ball[0], p.feet[S].ball[1], p.feet[S].ball[2] - 0.15] };
  p.cloth = { run: 0, kneel: 0, sit: 1 }; p.sway = 0; p.breath = 0; p.expr = "calm"; p.yaw = 0;
  return p;
}
// where the figure stands so that its pelvis is over seat.x and its seat surface (knee height) is on seat.y
function seatAt(A, p, seat, k, Y, drop = A.P.knee) { const q = project(p.root, { x: 0, y: 0, k, yaw: Y }, Y); return { x: seat[0] - q[0], y: seat[1] + drop * k, k, yaw: Y }; }
// the hands resting on the thighs (A.sit's rest) and fists on the knees (stiffSit)
function handsOnLegs(P, p, kind, pole = [0.75, -0.5, -0.55]) {   // the elbows stand OUT at the sides (0.25 of the trunk's width clear of the ribs), the hands on their own thigh: nothing crosses the chest
  const J = solve(p, P).J;
  for (const S of ["L", "R"]) {
    const sd = sdOf(S), sh = J["shoulder" + S], u = kind === "knees" ? 0.8 : 0.55, up = kind === "knees" ? 0.2 : 0.17;
    const w = add(add(J["hip" + S], mul(sub(J["knee" + S], J["hip" + S]), u)), [sd * 0.06, up, 0]);
    p.hands[S] = { at: w, elbow: add(mul(add(sh, w), 0.5), [sd * pole[0], pole[1], pole[2]]), pose: kind === "knees" ? "hold" : "open" };
  }
}
const finish = (A, p, Y, at, extra = {}) => ({ pose: p, yaw: Y, x: 0, at, ...extra });
const exprWith = (p, state, look, blink) => { p.expr = { state, ...(look != null ? { look: clamp(look, -1, 1) } : {}), blink }; p.blink = blink; };

// ======================================================================================================================== 1. leanOver
export function leanOver(A, t, o = {}) {
  const P = A.P, k = o.k ?? 100, Y = o.yaw ?? 35 * A.dir, near = nearOf(Y), far = other(near), sf = sdOf(far);
  if (!o.edge || !o.hand) throw new Error("leanOver: o.edge [x, y] and o.hand (t) -> [x, y] are required");
  const snT = o.snatch ?? Infinity, rec = ease((t - snT) / 0.3), up = o.sitUp === false ? 0 : ease((t - snT - 0.25) / 0.9);   // recoil, then up
  const pitch = (o.lean ?? 48) * (1 - 0.55 * rec) * (1 - up);
  const p = seatBase(A);
  p.pitch = pitch; p.head = { ...p.head, nod: -0.3 * pitch * (1 - 0.5 * rec) + 14 * (1 - rec) * (1 - up) };   // chin down onto the arm while he leans
  p.breath = 0.5 - 0.5 * Math.cos(TAU * t / 3.4);
  exprWith(p, o.expr ?? "calm", val(o.look, t), blinkAt(t, o.blinks));
  handsOnLegs(P, p, "lap", LAPPOLE);
  // placement: the chest's front surface (0.75 up the torso) on the edge point, at the FULL lean: the pelvis then stays where the lean put it
  // through the recoil and the sit-up (the seat does not move; the trunk turns about the hips)
  const p0 = clone(p); p0.pitch = o.lean ?? 48; const T0 = torso(p0, P), Fp0 = add(add(T0.waist, mul(sub(T0.chest, T0.waist), 0.75)), mv(T0.Ru, [0, 0, 0.5 * P.torsoDepth])), q0 = project(Fp0, { x: 0, y: 0, k, yaw: Y }, Y);
  const edge = o.edge, at0 = { x: edge[0] - q0[0], y: edge[1] - q0[1], k, yaw: Y };
  // the far arm folded ON the gunwale in front of the chest, along it: elbow on the far side (within the upper arm of the far shoulder), the wrist crossing toward
  // the near side; fixed in the figure frame (the gunwale does not move); it lets go in 0.25 s with the recoil and goes back to the thigh
  const shF = far === "L" ? T0.sL : T0.sR, Eraw = add(Fp0, [sf * 0.95, 0.15, 0.1]), dE = sub(Eraw, shF), E = add(shF, mul(unit(dE), Math.min(len(dE), 0.97 * P.ua))), W = add(E, [-sf * 0.97 * P.fa, 0, 0]);
  const fold = (1 - ease((t - snT) / (5 / 30))) * (1 - up), thigh = p.hands[far];
  p.hands[far] = { at: W.map((v, i) => thigh.at[i] + (v - thigh.at[i]) * fold), elbow: E.map((v, i) => thigh.elbow[i] + (v - thigh.elbow[i]) * fold), pose: "open", ...(fold > 0.001 ? { touch: { id: A.person.owner } } : {}) };   // the chin rests on it, and the arm leaves past the face
  const st = { pose: p, Y, x: 0 };
  // the near arm hangs to the water: reachTo on the near hand, weight 1 from the start; with the sit-up it goes back to the thigh (t1)
  const hand = (tt) => toHH(at0, o.hand(tt));
  const tUp = Number.isFinite(snT) && o.sitUp !== false ? snT + 0.25 + 0.9 : Infinity;
  const s1 = reachTo(A, st, near, hand, { t, t0: -100, t1: tUp + 0.3, ramp: 0.4, step: false, lean: 0, pose: "open", reach: 0.97 });
  const pose = s1.pose;
  // the near elbow: a nearly straight hanging arm flips its elbow side (ARM_POP), so it is fixed: behind the arm while it hangs, under it as the hand is snatched up
  { const sn = ease((t - snT) / (5 / 30)), TT = torso(pose, P), sh = near === "L" ? TT.sL : TT.sR, h = pose.hands[near], w = ease((t - snT - 0.5) / 0.4);
    if (h?.at && w < 1) pose.hands[near] = { ...h, elbow: add(mul(add(sh, h.at), 0.5), mul(add(mul([0, 0, -0.45], 1 - sn), mul([0, -0.5, -0.2], sn)), 1 - w)).map((v, i) => v * 1 + 0 * i) }; }
  const J = solve(pose, P).J;
  return finish(A, pose, Y, at0, { near, far, hand: o.hand(t), chest: pxOf(at0, Y, Fp0), head: pxOf(at0, Y, J.head), edge, upright: up });
}

// ======================================================================================================================== 2. rowSeat
// the handle path: the grips ride on a circle (radius r, inboard of the oarlock) round each oarlock; psi = the oar's angle (+ = the handles forward, at the catch)
const ROW = { zO: 1.4, xO: 2.0, r: 1.7, psiC: 32, psiF: -30, yC: 0.75, yF: 1.15, pitchC: 14, drive: 0.42 };
// front + 3/4: where the elbow is on the screen, hh from the shoulder (out = away from the trunk, down): at the catch it hangs under the shoulder, through the pull it goes DOWN AND BACK along the ribs
// and stays under the armpit line. Read from the grip itself (q = its hh from the shoulder), so it follows any oar path (o.grips).
const rowElbow = (S, q) => { const out = sdOf(S), w = ease((0.9 - out * q[0]) / 0.8); return [out * lerp(0.08, 0.3, w), lerp(0.66, 0.86, w)]; };
const strokeS = (u) => (u < ROW.drive ? ease(u / ROW.drive) : 1 - ease((u - ROW.drive) / (1 - ROW.drive)));   // 0 = catch .. 1 = finish
export function rowGeometry(A, o = {}) {
  const P = A.P, k = o.k ?? 100, Y = o.yaw ?? 90 * A.dir, T = o.T ?? 40 / 30, effort = o.effort ?? 0.7, row = o.row ?? [0, Infinity], c = sc(P), near = nearOf(Y);
  const seat = o.seat ?? [540, 1000], drop = dropOf(P, o, k, seat), p = sitLegs(seatBase(A), P, drop, Y), at = seatAt(A, p, seat, k, Y, drop), R0 = p.root, ks = 0.65 + 0.35 * effort;
  const fig = (sd, s, ph) => {   // figure-space points at stroke state s (0 catch .. 1 finish)
    const psi = lerp(ROW.psiC, ROW.psiF, s) * ks, a = psi * D2R, dip = ph > ROW.drive ? 0.2 * Math.sin(Math.PI * (ph - ROW.drive) / (1 - ROW.drive)) : 0;
    return { psi, hand: [sd * (ROW.xO - ROW.r * Math.cos(a)) * c, R0[1] + (lerp(ROW.yC, ROW.yF, s) - dip) * c, R0[2] + (ROW.zO + ROW.r * Math.sin(a)) * c], lock: [sd * ROW.xO * c, R0[1] + 0.45 * c, R0[2] + ROW.zO * c] };
  };
  // strokes done at t: 0 before the row (the oars wait at the catch), after it the last stroke runs out to the next catch and stays there
  const n1 = (row[1] - row[0]) / T, left = Math.ceil(n1 + 0.35) - n1, nOf = (t) => (t <= row[0] ? 0 : t < row[1] ? (t - row[0]) / T : n1 + left * (1 - Math.exp(-(t - row[1]) / (T * left))));
  return (t) => {
    const nn = nOf(t), ph = nn - Math.floor(nn + 1e-9) > 0 ? nn - Math.floor(nn) : 0, s = strokeS(ph), a = fig(sdOf(near), s, ph), b = fig(sdOf(other(near)), s, ph);
    return { grips: [pxOf(at, Y, a.hand), pxOf(at, Y, b.hand)], oarlocks: [pxOf(at, Y, a.lock), pxOf(at, Y, b.lock)], psi: a.psi, phase: ph, s, at };
  };
}
export function rowSeat(A, t, o = {}) {
  const P = A.P, k = o.k ?? 100, Y = o.yaw ?? 90 * A.dir, T = o.T ?? 40 / 30, effort = o.effort ?? 0.7, row = o.row ?? [0, Infinity], near = nearOf(Y), far = other(near);
  const g = rowGeometry(A, { ...o, k, yaw: Y, T, effort, row })(t), at = g.at, drop = at.y / k - (o.seat ?? [540, 1000])[1] / k;
  const r = ease((t - row[0] + 0.5) / 0.5) * (1 - ease((t - row[1] - 0.3) / 1.1));   // the trunk's weight: it leans in to the catch before the first stroke, sinks back after the last
  const swing = 24 * (0.5 + 0.5 * effort), pitchRow = ROW.pitchC - swing * strokeS(g.phase), idle = 7;   // idle: a little forward over the handles
  const grips = o.grips ? o.grips(t) : g.grips, p = sitLegs(seatBase(A), P, drop, Y);
  p.breath = r * (0.5 + 0.5 * Math.cos(TAU * g.phase)) + (1 - r) * (0.5 - 0.5 * Math.cos(TAU * t / 3.4));
  exprWith(p, o.expr ?? (effort > 0.6 ? "stern" : "calm"), val(o.look, t), blinkAt(t, o.blinks ?? [1.2, 4.7]));
  // both hands ON the handles in every frame: before, in and after the row. A handle past the arm's reach: the trunk goes after it (up to 16 deg)
  let lean = 0;
  for (let i = 0; i < 2; i++) {
    p.pitch = idle + r * (pitchRow - idle) + lean; p.head = { ...p.head, nod: clamp(-0.9 * p.pitch, -40, 50) };
    const sh = [near, far].map((S, j) => lockHand(P, p, S, grips[j], { at, Y, ...(j && Math.abs(Math.sin(Y * D2R)) < 0.94 ? { bend: [-Math.sign(Math.sin(Y * D2R)) || 1, 0.15] } : { bend: [j ? 0 : -0.35 * Math.sign(Math.sin(Y * D2R)), 1] }), ...(Math.abs(Math.sin(Y * D2R)) < 0.8 ? { person: A.person, elbowAt: rowElbow } : {}), touch: { id: "oar" } }));
    if (i === 0) { lean = Math.min(16, 26 * Math.max(...sh)); if (lean < 0.05) break; }
  }
  const s = finish(A, p, Y, at, { near, far, grips, oarlocks: g.oarlocks, phase: g.phase, row: r });
  return { ...s, after: fists(A.person, s) };
}

// ======================================================================================================================== 3. stiffSit
export function stiffSit(A, t, o = {}) {
  const P = A.P, k = o.k ?? 100, Y = o.yaw ?? 35 * A.dir, sh = clamp(val(o.shake ?? 0, t));
  const seat = o.seat ?? [540, 1000], drop = dropOf(P, o, k, seat), p = sitLegs(seatBase(A), P, drop, Y), at = seatAt(A, p, seat, k, Y, drop);
  p.breath = 0;   // held: the chest does not move
  const tr = (0.6 * Math.sin(TAU * 7.3 * t) + 0.4 * Math.sin(TAU * 11.1 * t + 1.3)), tr2 = 0.6 * Math.sin(TAU * 8.9 * t + 0.7) + 0.4 * Math.sin(TAU * 5.3 * t + 2.1);
  p.root = [p.root[0] + 0.02 * sh * tr, p.root[1] + 0.012 * sh * tr2, p.root[2]];
  p.side = (p.side ?? 0) + 1.2 * sh * tr2; p.pitch = 2 + 0.8 * sh * tr;
  p.head = { ...p.head, nod: -1 + 0.8 * sh * tr2 };
  handsOnLegs(P, p, o.hands === "lap" ? "lap" : "knees");
  exprWith(p, o.expr ?? "fear", val(o.look, t) ?? 0, blinkAt(t, o.blinks));
  return finish(A, p, Y, at, { shake: sh, seat: o.seat ?? [540, 1000] });
}

// ======================================================================================================================== 4. clawSand, lyingPair, thrownPair
// one body along the ground or through the air, seen from the side. All of it is numbers that mix (mixN), so the flight runs into the lying pose without a seam.
//   q = { root [z, y] (hh: ahead of x, over the ground), pitch (the trunk forward of upright, 90 = level), bend, head { turn, nod, dy }, near / far { w [z, y] (the wrist from the shoulder, y over the ground when `ground`), up (-1 elbow low .. 1 elbow high) },
//         legN / legF { an [z, y] (the ankle from the hip; y over the ground when `ground`), out (hh to the side), pole [out, up, fwd], toe (deg) } }
const mixN = (a, b, u) => (typeof a === "number" ? lerp(a, b, u) : Array.isArray(a) ? a.map((v, i) => mixN(v, b[i], u)) : Object.fromEntries(Object.keys(a).map((key) => [key, mixN(a[key], b[key], u)])));
function flatBody(A, q, o) {
  const P = A.P, k = o.k, face = o.face, Y = 90 * face, near = nearOf(Y), at = { x: o.x, y: o.y, k, yaw: Y, ...(o.on ? { on: o.on } : {}) };
  const p = { root: [0, q.root[1], q.root[0]], pitch: q.pitch, bend: q.bend, side: 0, twist: 0, roll: 0, yaw: 0, sway: 0, breath: o.breath ?? 0, feet: {}, legPoles: {}, hands: {}, cloth: { run: 0, kneel: 0, sit: 0 }, contacts: {},
    head: { yaw: -q.head.turn * face, nod: q.head.nod, tilt: 0, dy: q.head.dy } };
  exprWith(p, o.expr ?? "fear", o.look, o.blink ?? 0);
  for (const [S, l] of [[near, q.legN], [other(near), q.legF]]) {
    const sd = sdOf(S), F = P.foot, c = Math.cos(l.toe * D2R), si = Math.sin(l.toe * D2R), an = [sd * (P.hw + l.out), l.an[1], q.root[0] + l.an[0]];
    p.feet[S] = { ball: [an[0], an[1] - (0.47 * F * si + P.ankle * c), an[2] - 0.47 * F * c + P.ankle * si], pitch: l.toe, planted: false, yaw: 180 };
    p.legPoles[S] = [sd * l.pole[0], l.pole[1], l.pole[2]];
  }
  const T = torso(p, P);
  for (const [S, a] of [[near, q.near], [other(near), q.far]]) {
    const sh = project(S === "L" ? T.sL : T.sR, at, Y), px = [sh[0] + face * a.w[0] * k, at.y - a.w[1] * k];
    const dx = px[0] - sh[0], dy = px[1] - sh[1], up = a.up >= 0 ? 1 : -1;
    lockHand(P, p, S, px, { at, Y, wrist: true, pose: a.grip > 0.5 ? "hold" : "open", bend: [-dy * -up * Math.sign(dx || 1) * 0.001, -up], touch: { id: A.person.owner } });
  }
  const R = quiet(() => A.person.fig.solve(p, at)).P, pt = (nm) => [R[nm][0], R[nm][1]], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const far = other(near);
  return { pose: p, yaw: Y, x: 0, at, near, far, face, headAt: pt("head"), wrist: { L: pt("wristL"), R: pt("wristR") }, ankle: { L: pt("ankleL"), R: pt("ankleR") }, ankleMid: mid(pt("ankleL"), pt("ankleR")), hip: pt("pelvis"), waist: pt("waist"), chest: pt("chest"), q };
}
// prone, clawing on the forearms: the numbers of clawSand at t (z = toward his face). The chest is as high as the upper arm needs with the elbow on the sand (22-27 deg), the elbows bent 60-90 deg
const CLAW = { sink: 0.48 };
function clawQ(A, t, o) {
  const P = A.P, slipAt = o.slipAt ?? 1.5, slipHH = (o.slip ?? 25) / HH_CM, reach = o.reach ?? 0.3, sc = (P.ua + P.fa) / 2.46, lead = o.lead ?? "far";
  const back = (tt) => { const u = (tt - slipAt) / 0.35; return u <= 0 ? 0 : ease(u) + (u > 1 ? 0.07 * Math.sin(Math.PI * clamp((u - 1) / 1.1)) : 0); };   // slides back, 7 % too far, creeps up again
  const pos = reach * ease(t / 0.9) - slipHH * back(t);
  // each hand in the world (hh from the start): planted while the body is hauled past it, lifted and set down ahead, then dragged back through the sand a beat after the body
  const drag = slipHH * back(t - 0.07), swing = (a, b, t0, t1) => { const u = clamp((t - t0) / (t1 - t0)); return [lerp(a, b, ease(u)), 0.22 * Math.sin(Math.PI * u) ** 2]; };
  const H1 = swing(2.1, 1.93, 0.98, 1.4), H2 = swing(1.63, 2.36, 0.08, 0.6), strain = t > slipAt + 0.4 ? 0.01 * Math.sin(TAU * 5.1 * t) : 0;
  const haul = Math.sin(Math.PI * clamp(t / 0.95)), slid = Math.sin(Math.PI * clamp((t - slipAt) / 0.7)), rootY = CLAW.sink + 0.02 * haul;
  const Hs = 0.15 + 0.92 * P.ua + 0.05 * haul - 0.07 * slid + 0.015 * Math.sin(TAU * t / 1.9), up = Math.asin(clamp((Hs - rootY) / (P.shoulder - P.hip), 0.2, 0.6)) / D2R;
  const hand = (h, y) => ({ w: [clamp(h[0] * sc - pos - drag, 1.6 * sc, 2.13 * sc), y + h[1]], up: -1, grip: 0 }), Y1 = (lead === "far" ? 0.13 : 0.27) + strain, Y2 = (lead === "far" ? 0.27 : 0.13) - strain;   // the far hand lies a little higher in the picture
  const A1 = hand(H1, Y1), A2 = hand(H2, Y2), th = P.thigh + P.shin, push = haul - 0.6 * slid;
  return { pos, slid: back(t), q: { root: [pos, rootY], pitch: 90 - up, bend: 0, head: { turn: o.headTurn ?? 55, nod: -14 + 6 * slid, dy: 0.16 },
    near: lead === "far" ? A1 : A2, far: lead === "far" ? A2 : A1,
    legN: { an: [-0.62 - 0.35 * push, 0.24], out: 0.55, pole: [0.75, -0.25, 1], toe: 8 }, legF: { an: [-0.98 * th, 0.2], out: 0.05, pole: [0.1, -0.5, 0.4], toe: 14 } } };
}
export function clawSand(A, t, o = {}) {
  const k = o.k ?? 88, face = (o.face ?? 1) > 0 ? 1 : -1, { q, pos, slid } = clawQ(A, t, o), s = flatBody(A, q, { k, face, x: o.x ?? 540, y: o.y ?? 1000, on: o.on, expr: o.expr, look: val(o.look, t), blink: blinkAt(t, o.blinks) });
  const sand = o.y ?? 1000, dig = [s.far, s.near].map((S, i) => [s.wrist[S][0] + face * 0.66 * A.P.hand * k, sand - (i ? 0.0 : 0.13) * k]);   // under the fingertips
  return { ...s, pos, slid, dig, sand, waterY: sand - q.root[1] * k, cut: o.cut ? { c: o.cut.c, n: o.cut.n } : null };
}
export function drawClaw(person, s) {
  const svg = (person.layers?.length ? drawLayered : drawStock)(person, s.pose, s.at);
  if (!s.cut) return svg;
  const id = uid("bm"), { c, n: m } = s.cut, l = Math.hypot(m[0], m[1]) || 1, u = [m[0] / l, m[1] / l], g = [-u[1], u[0]], W = 5000, pt = (a, b) => `${(c[0] + g[0] * a + u[0] * b).toFixed(1)},${(c[1] + g[1] * a + u[1] * b).toFixed(1)}`;
  return `<clipPath id="${id}"><path d="M${pt(W, 0)} L${pt(-W, 0)} L${pt(-W, -W)} L${pt(W, -W)} Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
}
// the sand the fingers are dug into: a pushed-up heap over the fingertips and three grooves on the side the hand came from. Drawn AFTER the body. o = { sand "#c8ad7f", shade "#a0865c", grooves 0..1 (default: they grow as he slides) }
export function digs(s, o = {}) {
  const k = s.at.k, f = s.face, sand = o.sand ?? "#c8ad7f", sh = o.shade ?? "#a0865c", g = clamp(o.grooves ?? 0.3 + 0.7 * s.slid), f1 = (v) => v.toFixed(1);
  return s.dig.map(([x, y], i) => {
    const X = (v) => f1(x + f * v * k), Yy = (v) => f1(y + v * k);
    const gr = [0.1, 0.17, 0.24].map((d, j) => `<path d="M${X(0.12)},${Yy(d - 0.02)} Q${X(0.35 + 0.35 * g)},${Yy(d + 0.05)} ${X(0.35 + (0.95 - 0.12 * j) * g)},${Yy(d + 0.02)}" fill="none" stroke="${sh}" stroke-width="${f1(0.045 * k)}" stroke-linecap="round"/>`).join("");
    return gr + `<path d="M${X(-0.42)},${Yy(0.12)} Q${X(-0.3)},${Yy(-0.05)} ${X(-0.12)},${Yy(-0.07 - 0.02 * i)} Q${X(0.08)},${Yy(-0.13)} ${X(0.22)},${Yy(-0.05)} Q${X(0.36)},${Yy(0.0)} ${X(0.44)},${Yy(0.12)} Q${X(0)},${Yy(0.24)} ${X(-0.42)},${Yy(0.12)} Z" fill="${sand}" stroke="${sh}" stroke-width="${f1(0.03 * k)}" stroke-linejoin="round"/>`;
  }).join("");
}
// Papa and the boy side by side; x = Papa's pelvis; the boy's head `gap` px behind Papa's, his body nearer the camera
export function lyingPair(AP, AB, t, o = {}) {
  const k = o.k ?? 150, kB = o.kBoy ?? k, face = (o.face ?? 1) > 0 ? 1 : -1, y = o.y ?? 1000, gap = o.gap ?? 1.2 * k, yB = y + (o.near ?? 0.42 * k), x = o.x ?? 540;
  const c = { face, slip: o.slip, slipAt: o.slipAt, reach: o.reach }, mk = (tt, xB) => ({ papa: clawSand(AP, tt, { ...c, k, x, y, lead: "far", expr: o.exprPapa ?? "fear", headTurn: o.turnPapa ?? 48, blinks: o.blinks, on: o.on }),
    boy: clawSand(AB, tt + 0.12, { ...c, slipAt: (o.slipAt ?? 1.5) + 0.12, k: kB, x: xB, y: yB, lead: "near", expr: o.exprBoy ?? "fear", headTurn: o.turnBoy ?? 60, blinks: o.blinks, on: o.on }) });
  const m0 = mk(-1, x), xB = x + (m0.papa.headAt[0] - face * gap - m0.boy.headAt[0]);
  return { ...mk(t, xB), xB };
}
// Papa throws himself and the boy off the bow: up and over in `air` s, both bodies tipped, his near arm round the boy's waist, then flat on the sand; from t = air + 0.66 (s.lying) it IS lyingPair at its t 0
const SETTLE = 0.66;
export function thrownPair(AP, AB, t, o = {}) {
  const k = o.k ?? 110, kB = o.kBoy ?? k, face = (o.face ?? 1) > 0 ? 1 : -1, air = o.air ?? 0.9, from = o.from ?? [300, 700], to = o.to ?? [760, 1000], hop = o.hop ?? 1.1, th = AP.P.thigh + AP.P.shin, tb = AB.P.thigh + AB.P.shin;
  const LO = { ...o, k, kBoy: kB, face, x: to[0], y: to[1] }, L0 = lyingPair(AP, AB, Math.max(0, t - air - SETTLE), LO), land = ease((t - air + 0.1) / 0.36), draw = ease((t - air + 0.06) / (SETTLE + 0.06));   // draw: the knee is drawn up and the arm comes off the boy more slowly than the body lands
  const u = clamp(t / air), tip = lerp(40, 55, ease(u)) + 0, off = 1 - ease(t / 0.22);   // off: the push off the bow, legs still bent
  const path = (P0, P1, v) => [lerp(P0[0], P1[0], v), lerp(P0[1], P1[1], v) - hop * k * 4 * v * (1 - v)];
  const pel = path(from, [to[0] - face * 0.5 * k, to[1] - CLAW.sink * k], u), skid = 0.5 * k * ease((t - air) / 0.35);   // the pelvis (px): a thrown arc, then a short skid
  const wob = Math.sin(TAU * 2.6 * t);
  // in the air: the trunk tipped, the legs behind it
  const yP = to[1], yB = to[1] + (o.near ?? 0.42 * k), hP = (yP - pel[1]) / k, bp = [pel[0] + face * 0.3 * k + (o.boyAt?.[0] ?? 0) * k, pel[1] + 0.75 * k + (o.boyAt?.[1] ?? 0) * k], hB = (yB - bp[1]) / kB;
  const leg = (P, len0, out, h, lag, dy) => { const a = (90 - tip) * D2R * 0.72, L = len0 * (P.thigh + P.shin), v = [-Math.cos(a) * L, -Math.sin(a) * L]; return { an: [v[0] + lag, h + v[1] + dy], out, pole: [0.2, -0.2, 1], toe: 30 }; };
  const qP = { root: [0, hP], pitch: tip, bend: 0, head: { turn: 30, nod: -10, dy: 0.05 }, near: { w: [0.35, hP + 0.15], up: -1, grip: 1 }, far: { w: [1.75, hP + 1.5 - 0.5 * u + 0.12 * wob], up: -1, grip: 0 },
    legN: leg(AP.P, lerp(0.985, 0.8, off), 0.05, hP, 0.05 * wob, 0.12 * wob), legF: leg(AP.P, lerp(0.93, 0.7, off), 0.05, hP, 0, -0.35 - 0.12 * wob) };
  const qB = { root: [0, hB], pitch: tip - 3, bend: 0, head: { turn: 40, nod: -6, dy: 0.05 }, near: { w: [1.25, hB + 0.55 + 0.14 * wob], up: -1, grip: 0 }, far: { w: [1.55, hB + 1.0 - 0.14 * wob], up: -1, grip: 0 },
    legN: leg(AB.P, 0.985, 0.05, hB, 0, 0.2 * wob), legF: leg(AB.P, 0.95, 0.05, hB, 0, -0.32 - 0.2 * wob) };
  const mk = (A, qa, px, y, kk, L, person) => {
    const x0 = L.at.x, qa2 = { ...qa, root: [face * (px - x0) / kk, qa.root[1]] }, q = mixN(qa2, { ...L.q, near: { ...L.q.near }, far: { ...L.q.far } }, land);
    q.near.up = q.far.up = -1; q.legN = mixN(qa.legN, L.q.legN, draw);
    return flatBody(A, q, { k: kk, face, x: x0, y, expr: person, look: 0, on: land > 0.99 ? o.on : undefined });
  };
  const papa = mk(AP, qP, pel[0] + face * skid, yP, k, L0.papa, o.exprPapa ?? "scream"), boy = mk(AB, qB, bp[0] + face * skid, yB, kB, L0.boy, o.exprBoy ?? "scream");
  // his hand on the boy's waist: the arm runs behind the boy, the hand is drawn over him
  const hold = 1 - draw;
  if (hold > 0.02) lockHand(AP.P, papa.pose, papa.near, [lerp(papa.wrist[papa.near][0], (boy.waist[0] + boy.hip[0]) / 2 + face * 0.1 * k, hold), lerp(papa.wrist[papa.near][1], (boy.waist[1] + boy.hip[1]) / 2 + 0.12 * k, hold)], { at: papa.at, Y: papa.yaw, pose: "hold", bend: [-face, 0.4], touch: { id: AB.person.owner } });
  if (hold > 0.85) boy.after = armOver(AP.person, papa, papa.near);
  return { papa, boy, tip, hold, land, lying: air + SETTLE, down: t >= air };
}

// ======================================================================================================================== 5. pullArm / giveArm / kneelTo
// the forearm in px of a state returned by giveArm / kneelTo: elbow, wrist and at(u)
export function forearm(A, s, side) {
  const J = solve(s.pose, A.P).J, Y = s.yaw, e = pxOf(s.at, Y, J["elbow" + side]), w = pxOf(s.at, Y, J["wrist" + side]);
  return { elbow: e, wrist: w, at: (u) => [lerp(e[0], w[0], u), lerp(e[1], w[1], u)], side };
}
const placeFloor = (o, k, Y) => ({ x: o.x ?? 540, y: o.y ?? 1500, k, yaw: Y, ...(o.on ? { on: o.on } : {}) });
// where a posed hand's grip is on the screen
function gripPx(A, pose, at, Y, S) {
  const R = quiet(() => A.person.fig.solve(pose, { ...at, yaw: Y })).P, e = R["elbow" + S], w = R["wrist" + S], l = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, g = (GRIP[pose.hands?.[S]?.pose ?? "open"] ?? 0.44) * A.P.hand * at.k;
  return [w[0] + (w[0] - e[0]) / l * g, w[1] + (w[1] - e[1]) / l * g];
}
// a hand on its way from where the pose has it (w 0) to the point px (w 1); w 0 leaves the pose alone
function goHand(A, pose, S, px, w, o) {
  if (w <= 0) return; const a = w < 1 ? gripPx(A, pose, o.at, o.Y, S) : px;
  lockHand(A.P, pose, S, [lerp(a[0], px[0], w), lerp(a[1], px[1], w)], { ...o, pose: w > 0.6 ? "hold" : "open" });
}
export function pullArm(A, t, o = {}) {
  const P = A.P, k = o.k ?? 100, Y = o.yaw ?? 35 * A.dir, near = nearOf(Y), far = other(near), L = clamp(val(o.lean ?? 1, t)), dirx = Math.sign(Math.sin(Y * D2R)) || 1;
  if (!o.grab) throw new Error("pullArm: o.grab (t) -> [x, y] is required");
  const slipAt = o.slipAt ?? 1.2, slipX = ((o.slip ?? 10) / HH_CM) * (ease((t - slipAt) / 0.35) + 0.1 * Math.sin(Math.PI * clamp((t - slipAt - 0.35) / 0.5)) * (t > slipAt + 0.35 ? 1 : 0)) * dirx;   // hh toward the man: the sand gives way, a little too far, he digs in again
  // braced stance, FIXED for the whole move (the feet are planted, they never change with `lean`): the front foot (toward the man) 0.45 hh ahead of the hips' rest, the
  // back foot 0.5 behind; `lean` moves the hips back and the trunk (20 deg at 1), the legs follow by IK. The first 0.6 s is a bridge from the rest stand into it (the feet step).
  const brace = (Lv) => {
    const p = clone(stand(t, { contra: A.dir, blinks: [] }, P));
    p.feet = { ...p.feet, L: { ball: [p.feet.L.ball[0], 0, 0.45], pitch: 0, planted: true, yaw: 0 }, R: { ball: [p.feet.R.ball[0], 0, -0.5], pitch: 0, planted: true, yaw: 0 } };
    p.pitch = -20 * Lv; p.side = 0; p.roll = 0; p.head = { ...p.head, nod: 7 * Lv };
    const th = P.thigh + P.shin, rz = -0.34 * Lv - 0.02;
    let ry = Infinity;
    for (const S of ["L", "R"]) { const b = p.feet[S].ball, dx = sdOf(S) * P.hw - b[0], dz = b[2] - rz, q = (0.95 * th) ** 2 - dx * dx - dz * dz; if (q > 0) ry = Math.min(ry, P.ankle + Math.sqrt(q)); }
    p.root = [0, (Number.isFinite(ry) ? ry : p.root[1]) - 0.12 * Lv, rz];
    p.legPoles = { L: [0.2, -0.3, 1], R: [-0.2, -0.3, 1] };
    p.cloth = { run: 0, kneel: 0, sit: 0 }; p.sway = 0;
    return { pose: p, Y, x: 0 };
  };
  const from = o.step === false ? 0 : 0.6, tug = 0.05 * Math.sin(TAU * 1.1 * t) * L;   // tug: he heaves, never a still
  const rest = A.rest(t), st0 = t < from ? bridge({ pose: rest.pose, Y, x: 0 }, brace(clamp(val(o.lean ?? 1, from) + tug)), t / from) : brace(clamp(L + tug - 0.05));
  const p = clone(st0.pose), at = { ...placeFloor(o, k, Y) }, g2f = o.grab2 ?? ((tt) => add2(o.grab(tt), [0, 0.3 * k])); at.x += slipX * k; at.yaw = st0.Y;
  exprWith(p, o.expr ?? "fear", val(o.look, t), blinkAt(t, o.blinks));
  const w = ease(t / (o.from ?? 0.5)), O = { at, Y: st0.Y, bend: [-dirx * 0.3, 1], touch: { id: "grab" } };
  goHand(A, p, far, g2f(t), w, O); goHand(A, p, near, o.grab(t), w, O);
  const s = { pose: p, yaw: st0.Y, x: slipX, at, near, far, hands: [o.grab(t), g2f(t)], slip: slipX };
  return { ...s, after: w > 0.6 ? fists(A.person, s, [far, near]) : "" };
}
const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
// his face goes to the child: `turn` deg off the trunk toward the side he faces, `down` deg
const faceChild = (p, Y, w, turn = 35, down = 15) => { const h = p.head ?? {}, d = Math.sign(Math.sin(Y * D2R)) || 1; p.head = { ...h, yaw: lerp(h.yaw ?? 0, clamp(turn * d, -80, 80), w), nod: lerp(h.nod ?? 0, down, w), tilt: lerp(h.tilt ?? 0, 5 * d, w) }; };

export function giveArm(A, t, o = {}) {
  const P = A.P, k = o.k ?? 100, Y = o.yaw ?? -35 * Math.abs(A.dir), side = o.side ?? nearOf(Y), at = placeFloor(o, k, Y), d = Math.sign(Math.sin(Y * D2R)) || 1;
  if (!o.hand) throw new Error("giveArm: o.hand (t) -> [x, y] is required");
  const p = clone(A.rest(t).pose), w = ease(t / (o.from ?? 0.5));
  p.yaw = 0; p.pitch = (p.pitch ?? 0) + (o.lean ?? 0) + 4 * w;
  exprWith(p, o.expr ?? "stern", val(o.look, t), blinkAt(t, o.blinks ?? [1.1, 3.6]));
  faceChild(p, Y, o.head === false ? 0 : ease((t - 0.15) / 0.6), o.turn, o.down);
  goHand(A, p, side, o.hand(t), w, { at, Y, bend: [-d * 0.5, 1], touch: { id: "give" } });
  const out = { pose: p, yaw: Y, x: 0, at, side, hand: o.hand(t) };
  return { ...out, forearm: forearm(A, out, side) };
}
export function kneelTo(A, t, o = {}) {
  const P = A.P, k = o.k ?? 100, Y = o.yaw ?? -35 * Math.abs(A.dir), near = nearOf(Y), far = other(near), side = o.side ?? near, at = placeFloor(o, k, Y), t0 = o.t0 ?? 0, dur = o.dur ?? 1.4, v = clamp((t - t0) / dur), d = Math.sign(Math.sin(Y * D2R)) || 1;
  if (!o.hand) throw new Error("kneelTo: o.hand (t) -> [x, y] is required");
  // one curve from the standing pose to the stock's one-knee kneel (the near knee ON the sand, the other thigh level): the near foot steps back first, the weight sinks after it, the knee lands, a small dip and up
  const p0 = clone(A.rest(t).pose), p1 = clone(kneelEnd(A, d)), p = clone(p0), J1 = solve(p1, P).J;
  const st = ease(v / 0.62), dn = ease((v - 0.12) / 0.8), dip = v > 0.86 ? 0.05 * Math.sin(Math.PI * clamp((v - 0.86) / 0.14 * 0.999)) : 0;
  p.yaw = 0; p.root = [lerp(p0.root[0], p1.root[0], dn), lerp(p0.root[1], p1.root[1], dn) - dip, lerp(p0.root[2], p1.root[2], ease(v / 0.75))];
  p.pitch = lerp(p0.pitch ?? 0, 4, dn) + 7 * Math.sin(Math.PI * clamp(v / 0.95)); p.side = lerp(p0.side ?? 0, 0, dn); p.roll = lerp(p0.roll ?? 0, 0, dn); p.twist = 0; p.bend = 0;
  p.feet = {}; p.legPoles = {};
  for (const S of ["L", "R"]) {
    const a = p0.feet[S], b = p1.feet[S], u = S === near ? st : ease((v - 0.5) / 0.35), m = len(sub(a.ball, b.ball)) > 0.04, lift = m ? (S === near ? 0.3 : 0.1) * Math.sin(Math.PI * u) : 0;
    p.feet[S] = { ball: [lerp(a.ball[0], b.ball[0], u), lift, lerp(a.ball[2], b.ball[2], u)], pitch: lerp(a.pitch ?? 0, b.pitch ?? 0, S === near ? ease(v / 0.9) : u), planted: S === near ? !m || u <= 0.001 : !(m && u > 0.001 && u < 0.999), flat: S !== near, yaw: lerp(a.yaw ?? 0, b.yaw ?? 0, u) };
    const po = sub(J1["knee" + S], J1["hip" + S]), q = [sdOf(S) * 0.2, -0.4, 1]; p.legPoles[S] = S === near ? q.map((x, i) => lerp(x, i === 2 ? Math.max(po[2], 0.3) : po[i], dn)) : q;
  }
  const lay = ease((v - 0.68) / 0.32); if (lay > 0) layFoot(P, p, near, J1["knee" + near], p1.feet[near], lay);   // the knee is down: the toes slide back until calf and instep lie along the sand
  p.contacts = v > 0.8 ? p1.contacts : {}; p.cloth = { run: 0, kneel: dn, sit: 0 }; p.sway = 0;
  exprWith(p, o.expr ?? "tender", val(o.look, t), blinkAt(t, o.blinks));
  faceChild(p, Y, o.head === false ? 0 : 1, o.turn, o.down);
  // the free hand: from its hang to its own thigh, the elbow out at the side
  const free = other(side), J = solve({ ...p, hands: {} }, P).J, th = project(add(add(J["hip" + free], mul(sub(J["knee" + free], J["hip" + free]), free === near ? 0.45 : 0.6)), [sdOf(free) * 0.1, 0.24, 0]), at, Y);
  goHand(A, p, free, th, ease((v - 0.15) / 0.7), { at, Y, bend: [free === near ? -d * 0.4 : -d, 0.35], touch: { id: A.person.owner } });
  if (p.hands[free]) p.hands[free].pose = "open";
  goHand(A, p, side, o.hand(t), 1, { at, Y, bend: [-d * 0.5, 1], touch: { id: "give" } });
  const out = { pose: p, yaw: Y, x: 0, at, side, near, hand: o.hand(t), kneel: dn, knee: pxOf(at, Y, J["knee" + near]), hip: pxOf(at, Y, p.root) };
  return { ...out, forearm: forearm(A, out, side) };
}
// the rear leg of the kneel: from the tucked toes (w 0) to the calf and the instep lying back along the ground (w 1); knee = its spot on the ground
const LIE = 145, LIE_Y = 0.2;   // foot pitch (180 = sole straight up), ankle height hh
function layFoot(P, p, S, knee, from, w) {
  const f = p.feet[S], b = from.ball, yk = knee[1] - LIE_Y, an = [knee[0], LIE_Y, knee[2] - Math.sqrt(Math.max(0, P.shin * P.shin - yk * yk))], o = footFrame({ ball: [0, 0, 0], pitch: LIE, planted: false, yaw: 0 }, P).ankle, to = sub(an, o);
  p.feet[S] = { ...f, ball: [lerp(b[0], to[0], w), Math.max(0, lerp(b[1], to[1], w)), lerp(b[2], to[2], w)], pitch: lerp(f.pitch ?? 0, LIE, w), planted: false, flat: false };
}
// the last frame of the stock kneel's down part, its near side = the side our camera sees
const KC = new Map();
function kneelEnd(A, d) {
  const key = A.person.owner + d; if (KC.has(key)) return KC.get(key);
  const p = kitKneel(9, { t0: 0, dur: 1.2, dir: "down", knees: "one", near: d > 0 ? "R" : "L" }, A.P); KC.set(key, p); return p;
}

// ======================================================================================================================== 6. ripRope
export function ripRope(A, t, o = {}) {
  const P = A.P, k = o.k ?? 200, Y = o.yaw ?? 35 * A.dir, near = nearOf(Y), far = other(near), d = Math.sign(Math.sin(Y * D2R)) || 1, seat = o.seat ?? [540, 1000], drop = dropOf(P, o, k, seat), js = o.jerks ?? [0.5, 1.15], gap = o.gap ?? k;
  // one jerk: he gives 6 deg forward (0.17 s), snaps back in 6 f, 15 % too far, settles; between two jerks he hangs in the rope at 16 deg and trembles. Trunk back 25 deg from the last jerk on
  const base = (tt) => { let v = 0.35 * ease((tt - js[0] + 0.55) / 0.35); js.forEach((j, i) => { const last = i === js.length - 1, u = tt - j; if (u > -0.17) v = lerp(v, i ? 0.35 : -0.12, ease((u + 0.17) / 0.17)); if (u > 0) v = lerp(i ? 0.35 : -0.12, last ? 1.12 : 0.95, ease(u / 0.2)); if (u > 0.2) v = lerp(last ? 1.12 : 0.95, last ? 1 : 0.7, ease((u - 0.2) / 0.24)); }); return v; };
  const b = base(t), hang = clamp(b * 2), tr = 0.012 * Math.sin(TAU * 8.3 * t) * hang, p = sitLegs(seatBase(A), P, drop, Y, 18, 0), at = seatAt(A, p, seat, k, Y, drop);
  p.pitch = -25 * b; p.head = { ...p.head, nod: 14 * clamp(b), yaw: (o.turn ?? 0) * d }; p.breath = 0.5 - 0.5 * Math.cos(TAU * t / 1.6);
  exprWith(p, o.expr ?? "stern", val(o.look, t), blinkAt(t, o.blinks));
  // the rope across his chest: its middle rides with the trunk and is torn in toward him; `tilt` deg = the rope's fall toward the side it comes from
  const T = torso(p, P), m = pxOf(at, Y, T.chest), late = base(t - 0.05), tilt = (o.tilt ?? 12) * D2R * d, ab = Math.abs(Math.sin(Y * D2R));
  const mid = [m[0] + d * k * (0.25 + 0.75 * ab + 0.4 * (1 - late)) + tr * k, m[1] + k * (1.0 - 0.22 * late)];
  const g = [[mid[0] - d * gap / 2 * Math.cos(tilt), mid[1] - gap / 2 * Math.sin(tilt) * d], [mid[0] + d * gap / 2 * Math.cos(tilt), mid[1] + gap / 2 * Math.sin(tilt) * d]];   // [near, far]: the near fist by the body, the far one out along the rope
  lockHand(P, p, near, g[0], { at, Y, pole: ELB, touch: { id: "rope" } });
  lockHand(P, p, far, g[1], { at, Y, bend: [-d, 0.6], touch: { id: "rope" } });
  const s = { pose: p, yaw: Y, x: 0, at, near, far, grips: g, rope: { at: mid, dir: [Math.cos(tilt) * d, Math.sin(tilt) * d] }, pull: b };
  return { ...s, after: fists(A.person, s, [far, near]) };
}
