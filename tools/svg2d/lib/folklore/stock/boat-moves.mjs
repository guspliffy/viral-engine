// Folklore stock: the boat and shallows moves of the Lusca (B5, 21 Dec 2026). Child and man (any preset, drawStock / drawLayered).
//   import { leanOver, rowSeat, stiffSit, clawSand, drawClaw, pullArm, giveArm, kneelTo, forearm, rowGeometry } from "./boat-moves.mjs";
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
// 2. rowSeat(A, t, o)  MAN, seated, both hands locked to the oar grips, trunk swinging from the hips, head level (nod = -0.9 x pitch).
//    o = { k 100, yaw (A.dir x 90 profile | x 25..40 front 3/4), seat [x, y] (the seat's top under the pelvis), T 40 / 30 (s a stroke), effort 0..1 (0.7: swing 12..24 deg,
//          hands' arc 65..100 %), row [t0, t1] (s: rowing from t0; stops at t1: the trunk settles over 0.8 s, the hands leave the grips over 0.5 s and go to
//          the knees; default [0, Infinity]; before t0 he sits idle, after t1 he sits idle = the pose stiffSit and sit take),
//          grips (t) -> [[xNear, yNear], [xFar, yFar]] (px; default = rowGeometry(): the handles on their arc round the oarlocks) }
//    The stroke starts at the catch (trunk forward 14 deg, arms out); drive 42 %, recovery 58 % (the trunk 24 deg x (0.5 + 0.5 effort) back at the finish).
//    Returns { ..., grips [[x, y], [x, y]] (the real grip points of the near / far hand), oarlocks [[x, y] x2] (near, far), phase 0..1 (0 = catch), row 0..1 }
//    rowGeometry(A, o) -> (t) -> { grips, oarlocks, psi } is exported for the board that draws the oar: oar = the line grip -> oarlock, carried on 2.4 x.
//    live(): NOT wrapped over a rower (the arms are locked to the oar); wrap only before t0 / after t1, amount 0.5, idle 1.
// 3. stiffSit(A, t, o)  child or man, SEATED, held breath, eyes only.
//    o = { k 100, yaw, seat [x, y], shake 0..1 | (t) -> 0..1 (a fine tremor of the whole body: 0.02 hh x shake at 7.3 + 11.1 Hz; two sitters given the same
//          shake function and the same t SHARE it), look (t) -> -1..1 (the eyes: THIS is the only thing that moves, 0.33 s to cross), blinks [] (none by default),
//          expr "fear" (state of the face), hands "knees" (fists on the knees) | "lap" }
//    No idle sway: the body is built with breath 0 and no weight shift. Wrap with live(person, (t) => stiffSit(...), { seed, amount: 0.15, idle: 0 }): amount 0.15 keeps
//    the cloth settle, idle 0 turns off the head drift, eye darts and the weight shift (the `look` option already stops the darts); never amount 0 AND shake 0 for more than 2 s.
// 4. clawSand(A, t, o)  child or man, PRONE in profile (lie.mjs dragFeetFirst, speed 0), arms ahead in turn, legs trailing, slides back then holds. NOT for live().
//    o = { k 88, x (pelvis x at t 0), y (the sand line), face +1 | -1 (screen direction he faces: +1 right), reach 0.3 (hh he gains over 0.9 s, hands scraping),
//          slip 25 (cm slid back, 0.35 s, from slipAt 1.5 s; 25.5 cm = 1 hh), slipAt 1.5, cut { c: [x, y], n: [nx, ny] } (drawDrag's half plane: the legs' water),
//          expr "fear", headTurn 55, on }
//    Returns the lie.mjs state { pose, at, ..., headAt, wrist, ankleMid } + yaw, x 0, pos (hh from the start, + = toward his face), and the draw call is drawClaw(person, s).
//    Water: draw the shallows' front sheet over the legs yourself (they trail in it), or give `cut`.
// 5. pullArm(A, t, o)  child standing facing the man, BOTH hands on the man's forearm, leaning back, feet braced, slipping toward him by 10 cm.
//    o = { k 100, x, y (the floor point under his pelvis at rest), yaw (A.dir x 35..90, toward the man), grab (t) -> [x, y] (the first (near) hand), grab2 (t) -> [x, y]
//          (the second hand; default grab + 0.3 hh along the forearm from `forearm()` or straight down), lean 0..1 (0..1 -> trunk 0..24 deg back, hips 0.35 hh back,
//          feet 0.9 hh apart), slip 10 (cm), slipAt s (default 1.2; 0.35 s), from 0.5 (s the hands take to arrive, from t 0), expr "fear", look }
//    Feet: planted, they SKID with the body by `slip` cm: legcheck reads that as a foot slide (intended: the sand gives way). Returns { ..., hands [[x, y], [x, y]], grips }.
//    giveArm(A, t, o)  the MAN's half, standing: o = { k, x, y, yaw, hand (t) -> [x, y] (his near hand's grip: the wrist end of the held arm), side (default near),
//          lean deg 0 (trunk lean toward the child, + = toward), from 0.5, expr "stern" } -> { ..., forearm } where forearm = { elbow [x, y], wrist [x, y], at(u) -> [x, y] }
//          (u 0 = elbow .. 1 = wrist): the child's `grab` = forearm.at(0.55) and grab2 = forearm.at(0.8). forearm(state) is exported.
//    kneelTo(A, t, o)  the MAN from standing to ONE knee facing the child in 1.4 s (0.25 bridge + 1.15 stock kneel), the arm at hand(t) all the way (weight 1 from t 0),
//          the other hand on its thigh. o = { k, x, y, yaw, hand, side, dur 1.4, t0 0 } -> { ..., forearm, kneel 0..1 }; before t0 he stands, after t0 + dur he stays kneeling.
//    All three start and end where the next takes over: giveArm ends standing (A.rest + the arm), kneelTo starts there.
// ---------------------------------------------------------------------------------------------------------------------------------------------------
import { stand, sitToStand, kneel as kitKneel } from "../../kit/moves.mjs";
import { solve, torso, project, unproject, add, sub, mul, unit, len, lerp, clamp, smooth, mv, D2R } from "../../kit/skeleton.mjs";
import { reachTo } from "./hold.mjs";
import { bridge } from "./actions.mjs";   // (pullArm's bridge from the rest stand)
import { dragFeetFirst, drawDrag } from "./lie.mjs";
import { INK, shape, smoothD, line } from "./draw.mjs";

const ELB = [0.6, -0.45, -0.3];   // rowSeat: the elbows' pole from the middle of the arm (hh, figure frame): out, down, back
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
// the hand's grip point ON the screen point `px`, every frame, whatever the elbow does (reachTo solves for its own elbow: a pole set afterwards moved the grip 55 px off the oar). The stock draws an arm FLAT at
// full length (folklimbs flatArm): so it is solved here in the picture plane, through the shoulder's depth.
//   o = { at, Y, pivot, pole [out, up, fwd] (figure frame; out = away from the body's middle) or bend [x, y] (a screen direction): the side the elbow goes to, pose "hold", cap 0.97, dz (hh, + = toward the camera:
//         the arm's depth, so a far arm can come before the trunk), touch } -> how far the grip falls short (hh)
function lockHand(P, pose, S, px, o) {
  const { at, Y, pivot = pose.root } = o, k = at.k, sd = sdOf(S), T = torso(pose, P), sh3 = S === "L" ? T.sL : T.sR, pj = (q) => project(q, at, Y, pivot), sh = pj(sh3), cz = sh[2] + (o.dz ?? 0);
  const L1 = P.ua * k, L2 = P.fa * k, La = (o.cap ?? 0.97) * (L1 + L2), g = (GRIP[o.pose ?? "hold"] ?? 0.37) * P.hand * k, c = Math.cos(Y * D2R), si = Math.sin(Y * D2R), q = o.pole ?? [0.45, -0.4, -0.25];
  const bd = typeof o.bend === "function" ? o.bend() : o.bend ?? [sd * q[0] * c + q[2] * si, -q[1]];
  let wp = [px[0], px[1]], el = null, wr = null, side = 0, short = 0;
  for (let i = 0; i < 14; i++) {
    const dx = wp[0] - sh[0], dy = wp[1] - sh[1], D0 = Math.hypot(dx, dy) || 1, D = clamp(D0, Math.abs(L1 - L2) + 0.12 * k, La), u = [dx / D0, dy / D0], nn = [-u[1], u[0]];
    if (!side) side = nn[0] * bd[0] + nn[1] * bd[1] >= 0 ? 1 : -1;
    const A1 = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - A1 * A1));
    el = [sh[0] + u[0] * A1 + nn[0] * h * side, sh[1] + u[1] * A1 + nn[1] * h * side]; wr = [sh[0] + u[0] * D, sh[1] + u[1] * D];
    const l = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, ex = px[0] - wr[0] - (wr[0] - el[0]) / l * g, ey = px[1] - wr[1] - (wr[1] - el[1]) / l * g;
    short = Math.hypot(ex, ey) / k; if (short < 0.002) break;
    const nx = [wp[0] + 0.8 * ex, wp[1] + 0.8 * ey], dn = Math.hypot(nx[0] - sh[0], nx[1] - sh[1]);
    wp = dn > La * 1.02 ? [sh[0] + (nx[0] - sh[0]) / dn * La * 1.02, sh[1] + (nx[1] - sh[1]) / dn * La * 1.02] : nx;
  }
  const w3 = toFig(wr, at, Y, pivot, cz); let e3 = toFig(el, at, Y, pivot, cz);
  if (w3[1] < sh3[1] && e3[1] > sh3[1] - 0.2) {   // folklimbs lowers a pole that stands higher than that: give it one on the same side of the arm that is low enough
    const f = toFig([el[0] * 2 - sh[0], el[1] * 2 - sh[1]], at, Y, pivot, cz), ax = sub(w3, sh3), t1 = -1 / (ax[1] || -1e-3), on = add(sh3, mul(ax, t1)), nrm = sub(f, add(sh3, mul(ax, ((f[0] - sh3[0]) * ax[0] + (f[1] - sh3[1]) * ax[1] + (f[2] - sh3[2]) * ax[2]) / (len(ax) ** 2 || 1))));
    const flat = [nrm[0], 0, nrm[2]]; e3 = add(on, mul(unit(flat), 3));
  }
  pose.hands = { ...pose.hands, [S]: { at: w3, elbow: e3, pose: o.pose ?? "hold", ...(o.touch ? { touch: o.touch } : {}) } };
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
    const sh = [near, far].map((S, j) => lockHand(P, p, S, grips[j], { at, Y, ...(j && Math.abs(Math.sin(Y * D2R)) < 0.94 ? { bend: [-Math.sign(Math.sin(Y * D2R)) || 1, 0.15] } : { pole: ELB }), touch: { id: "oar" } }));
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

// ======================================================================================================================== 4. clawSand
export function clawSand(A, t, o = {}) {
  const k = o.k ?? 88, face = o.face ?? 1, slipAt = o.slipAt ?? 1.5, slipHH = (o.slip ?? 25) / HH_CM, reach = o.reach ?? 0.3, x0 = o.x ?? 540;
  const posAt = (tt) => reach * ease(tt / 0.9) - slipHH * ease((tt - slipAt) / 0.35);   // hh toward his face: gains, holds, slides back, holds
  const pos = posAt(t), sgn = face > 0 ? 1 : -1;
  const s = dragFeetFirst(A, t, { k, x: x0 + sgn * pos * k, y: o.y ?? 1000, heading: face > 0 ? 180 : 0, speed: 0, view: "side", expr: o.expr ?? "fear", headTurn: o.headTurn ?? 55, cut: o.cut, on: o.on });
  const v = (posAt(t + 1 / 60) - posAt(t - 1 / 60)) * 30;   // hh/s toward his face; the hair and hem lag it
  s.vel = [sgn * v, 0];
  return { ...s, yaw: s.at.yaw, x: 0, pos };
}
export const drawClaw = (person, s) => drawDrag(person, s);

// ======================================================================================================================== 5. pullArm / giveArm / kneelTo
// the forearm in px of a state returned by giveArm / kneelTo: elbow, wrist and at(u)
export function forearm(A, s, side) {
  const J = solve(s.pose, A.P).J, Y = s.yaw, e = pxOf(s.at, Y, J["elbow" + side]), w = pxOf(s.at, Y, J["wrist" + side]);
  return { elbow: e, wrist: w, at: (u) => [lerp(e[0], w[0], u), lerp(e[1], w[1], u)], side };
}
const placeFloor = (o, k, Y) => ({ x: o.x ?? 540, y: o.y ?? 1500, k, yaw: Y, ...(o.on ? { on: o.on } : {}) });
export function pullArm(A, t, o = {}) {
  const P = A.P, k = o.k ?? 100, Y = o.yaw ?? 35 * A.dir, near = nearOf(Y), far = other(near), L = clamp(val(o.lean ?? 0.8, t)), dirx = Math.sign(Math.sin(Y * D2R)) || 1;
  if (!o.grab) throw new Error("pullArm: o.grab (t) -> [x, y] is required");
  const slipAt = o.slipAt ?? 1.2, slipX = ((o.slip ?? 10) / HH_CM) * ease((t - slipAt) / 0.35) * dirx;   // hh toward the man: the sand gives way
  // braced stance, FIXED for the whole move (the feet are planted, they never change with `lean`): the front foot (toward the man) 0.45 hh ahead of the hips' rest, the
  // back foot 0.5 behind; `lean` moves the hips back and the trunk, the legs follow by IK. The first 0.5 s is a bridge from the rest stand into it (the feet step).
  const brace = (Lv) => {
    const p = clone(stand(t, { contra: A.dir, blinks: [] }, P));
    p.feet = { ...p.feet, L: { ball: [p.feet.L.ball[0], 0, 0.45], pitch: 0, planted: true, yaw: 0 }, R: { ball: [p.feet.R.ball[0], 0, -0.5], pitch: 0, planted: true, yaw: 0 } };
    p.pitch = -24 * Lv; p.side = 0; p.roll = 0; p.head = { ...p.head, nod: 0.5 * 24 * Lv };
    const th = P.thigh + P.shin, rz = -0.3 * Lv - 0.02;
    let ry = Infinity;
    for (const S of ["L", "R"]) { const b = p.feet[S].ball, dx = sdOf(S) * P.hw - b[0], dz = b[2] - rz, q = (0.95 * th) ** 2 - dx * dx - dz * dz; if (q > 0) ry = Math.min(ry, P.ankle + Math.sqrt(q)); }
    p.root = [0, Number.isFinite(ry) ? ry : p.root[1], rz];
    p.legPoles = { L: [0.2, -0.3, 1], R: [-0.2, -0.3, 1] };
    p.cloth = { run: 0, kneel: 0, sit: 0 }; p.sway = 0;
    return { pose: p, Y, x: 0 };
  };
  const from = o.step === false ? 0 : 0.6;
  const rest = A.rest(t), st0 = t < from ? bridge({ pose: rest.pose, Y, x: 0 }, brace(clamp(val(o.lean ?? 0.8, from))), t / from) : brace(L);
  let st = { pose: clone(st0.pose), Y, x: slipX };
  exprWith(st.pose, o.expr ?? "fear", val(o.look, t), blinkAt(t, o.blinks));
  const at = placeFloor(o, k, Y), g2f = o.grab2 ?? ((tt) => add2(o.grab(tt), [0, 0.3 * k])), R = { t, t0: -100, ramp: o.from ?? 0.5, step: false, lean: 0, pose: "hold", reach: 0.97 };
  st = reachTo(A, st, near, (tt) => toHH(at, o.grab(tt)), R);
  st = reachTo(A, st, far, (tt) => toHH(at, g2f(tt)), R);
  return { pose: st.pose, yaw: Y, x: slipX, at: { ...at, x: at.x + slipX * k }, near, far, hands: [o.grab(t), g2f(t)], slip: slipX };
}
const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];

export function giveArm(A, t, o = {}) {
  const P = A.P, k = o.k ?? 100, Y = o.yaw ?? -35 * Math.abs(A.dir), side = o.side ?? nearOf(Y), at = placeFloor(o, k, Y);
  if (!o.hand) throw new Error("giveArm: o.hand (t) -> [x, y] is required");
  const st0 = A.rest(t), st = { pose: clone(st0.pose), Y, x: 0 };
  if (o.lean) st.pose.pitch = (st.pose.pitch ?? 0) + o.lean;
  exprWith(st.pose, o.expr ?? "stern", val(o.look, t), blinkAt(t, o.blinks ?? [1.1, 3.6]));
  const s1 = reachTo(A, st, side, (tt) => toHH(at, o.hand(tt)), { t, t0: 0, ramp: o.from ?? 0.5, step: false, lean: 0, pose: "hold", reach: 0.97 });
  const out = { pose: s1.pose, yaw: Y, x: 0, at, side, hand: o.hand(t) };
  return { ...out, forearm: forearm(A, out, side) };
}
export function kneelTo(A, t, o = {}) {
  const P = A.P, k = o.k ?? 100, Y = o.yaw ?? -35 * Math.abs(A.dir), side = o.side ?? nearOf(Y), at = placeFloor(o, k, Y), t0 = o.t0 ?? 0, dur = o.dur ?? 1.4, tt = Math.max(0, t - t0);
  if (!o.hand) throw new Error("kneelTo: o.hand (t) -> [x, y] is required");
  // the stock A.kneel() down part (0.45 s bridge from the rest stand + 1.2 s kit kneel = 1.65 s: feet step, the knee goes down, hands to the thighs by flatPole: no elbow flip),
  // played 1.65 / dur times as fast; after dur it holds the kneel
  const clip = kneelClip(A), v = Math.min(tt * (DOWN / dur), DOWN), q = clip.at(v);
  let st = { pose: clone(q.pose), Y: q.Y, x: q.x };
  if (o.yaw != null) st.Y = Y;
  exprWith(st.pose, o.expr ?? "stern", null, blinkAt(t, o.blinks));
  const s1 = reachTo(A, st, side, (u) => toHH(at, o.hand(u)), { t, t0: -100, ramp: 0.4, step: false, lean: 0, pose: "hold", reach: 0.97 });
  const out = { pose: s1.pose, yaw: Y, x: s1.x, at, side, hand: o.hand(t), kneel: ease(Math.max(0, v - 0.45) / 1.2) };
  return { ...out, forearm: forearm(A, out, side) };
}
const DOWN = 0.45 + 1.2, KC = new WeakMap();
const kneelClip = (A) => { let c = KC.get(A); if (!c) { c = A.kneel(); KC.set(A, c); } return c; };
