// Folklore stock: SIBLINGS (Black-Eyed K2, 21 Dec 2026): the moves June (11) and Sam (6) do TOGETHER, as one move file. Two bodies touching is where stock figures
// glitch, so every contact here is COMPUTED from the two finished poses (after live()), never placed by eye: a hand lands ON the other body, nothing passes through it,
// both faces stay visible.
//   import { sib, drawSib, SIB, KS } from "./siblings.mjs";
//   const J = actor(preset("girl-june", { owner: "june", fine }), { dir: 1 }), S = actor(preset("boy-sam", { owner: "sam", fine }), { dir: 1 });
//   const s = sib("clapMouth", J, S, t, { at: 1.2, yaw: 35, talk: true });         // t = seconds into the move (clamped 0 .. s.dur)
//   svg += drawSib(june, sam, s, { x: 540, y: FLOOR, k: 100, cape: { t } });        // june / sam = the presets; k = June's px per head height, Sam is drawn at k * KS (23 / 28)
// A move = both bodies from the REST STAND (the stock rest stand at the move's yaw, the two already standing where the move needs them: no steps, no turnTo: turn them
// with turnTo before / after), the action, a hold that breathes, and the way back to the rest stand (o.exit false = keep the end pose for the next move). live() is
// INSIDE: both people get their idle (head, eyes, weight shift, cloth trail); the touching hands are placed AFTER live, so a pinned hand never lags and never leaves the body.
// RETURNS { J: { pose, yaw, x }, S: { pose, yaw, x }, order: ["J","S"] | ["S","J"] (draw the first one first), over: [{ who, side, from }] (limbs repainted over the other body
//   by drawSib), dur (s of the whole move), name, t, pts: { ... stage points of the move ... , screen(p, at) -> [px, py] } }.
//   x = the figure origin from the pair's middle in each person's OWN head heights (as play()): px = at.x + x * k_own. Stage unit = June's head height; stage y up from the floor.
// o (all moves): yaw (June's yaw in deg, +90 faces screen right; each move has its own default), dir (+1 | -1: -1 mirrors the move, facing screen left; default +1), exit true,
//   seed (offsets both people's idle, default 0), amount 1 (live amount), cam { x, y, k } (the drawing's at: lets a move read screen-px options), expr (override).
// MOVES (o = the move's keys, defaults in brackets; at / start times in seconds INTO the move):
//   clapMouth (shot 7)   Sam in front at the window, nose forward, talking; June right behind him. At o.at [1.2] her near hand comes round and lies ON his mouth in 5 f, Sam's eyes
//                        go wide, she pulls him back 0.2 hh (0.4 s), hold o.hold [1.0], then out 0.7. o.talk [true] (Sam's mouth moves until the clap), o.yaw [90] (35 also). Her forearm
//                        is repainted over his face (over). pts.mouth, pts.hand.
//   holdTight (8, 9, 10) June holds Sam against her side: one arm round his back, his face at her ribs, both his fists in her jumper. Views o.yaw 35 (3/4 front) | 145 (3/4 back) |
//                        180 (back) [35]. In 0.7 s, hold o.hold [2.0], out 0.7. o.heads (t) -> null | { j: yawDeg, s: yawDeg } (both heads whip to a SCREEN direction, deg,
//                        +90 = screen right; used as a head yaw relative to the figure, so give it for the view you play): 9 = three times, 6 f each, June first, Sam 3 f later:
//                        SIB.heads(times, a, b) builds it. The whole pair stays; only the heads move. pts.rib, pts.fist.
//   selfClap (11)        Sam alone (o.june [true]: June beside him looks at him, 3/4 + front): mouth opens for "OK" (o.talk), at o.at [1.0] BOTH his hands land on his mouth in 5 f
//                        (eyes over the fingers). yaw [35] | 0. pts.mouth.
//   hangOnArm (17)       June's far hand on a door point o.hand (screen px with o.cam, else stage hh [x, y]), Sam holds her other forearm with both hands and leans back with his
//                        whole weight (knees bent, heels slide 0.1 hh), she is tugged 4 deg. o.yaw [35]; o.at [0.8] the lean starts, lasts o.hold [2.4]. pts.hand, pts.fore.
//   warmHand (21)        facing each other (yaw 90 / -90), Sam holds her white hand in both of his at his mouth and breathes on it (his near hand over hers), she looks down at him.
//                        o.at [0.8] hand lifted, breaths every o.breath [1.2] s. pts.hand (frost), pts.mouth + pts.breathDeg (the breath, screen deg).
//   phoneCall (22-25)    June takes the receiver from the hook o.hook (stage / px as hand), at her ear in 12 f, face lights up; Sam beside her tugs her jumper, then his arm reaches up for the
//                        receiver 0.4 hh short. o.take [0.6], o.tug [2.2], o.reach [3.8]. pts.grip (her hand, the receiver's grip), pts.ear, pts.sam. Draw the receiver with at.props.
//   takeRun (28)         June stretches one hand back, Sam reaches, gap 0.3 hh at o.dark [2.0]; after it the hands are one (pts.join). Both walk-ready: stance only.
//   runHand              see the move header below.
// drawSib(june, sam, s, at): at = { x, y, k, on "floor", cape: undefined | { t, v [vx, vy], hold "L" | "R", cover } (Sam's blanket cape, BP.blanket "cape"),
//   props: [{ who "J" | "S", side, prop }] (holdProp specs drawn over the hand) }.
// Deterministic: no random, no clock.
import { solve, torso, add, sub, mul, unit, lerp, clamp, smooth, D2R } from "../../kit/skeleton.mjs";
import { actor } from "./actions.mjs";
import { live } from "./life.mjs";
import { drawLayered } from "./layers.mjs";
import { holdProp } from "./hold.mjs";
import * as BP from "../../legend-bek-props.mjs";

export const KS = 23 / 28;                                       // Sam's k over June's k at the same depth (BW.HH: cm per head height)
const E = smooth, clone = (o) => JSON.parse(JSON.stringify(o));
const ramp = (t, a, d) => E((t - a) / Math.max(1e-6, d));         // 0 -> 1 starting at a, taking d seconds
const wrap = (y) => ((((y % 360) + 540) % 360) - 180);
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const nearOf = (Y) => (Math.sin(Y * D2R) >= 0 ? "R" : "L");      // the arm (shoulder) nearer to the camera
const farOf = (Y) => (nearOf(Y) === "R" ? "L" : "R");
const FR = 1 / 30;

// ------------------------------------------------------------------------------------------------ frames and arms in the stage
// A frame = one finished pose seen at its yaw: torso, joints, and scr(q) = figure point -> stage [x, y] (June head heights, y up).
function frame(A, pose, Y, ox, sc) {
  const P = A.P, T = torso(pose, P), c = Math.cos(Y * D2R), s = Math.sin(Y * D2R), hs = A.person.headScale ?? 1, hd = A.person.def.heads?.[A.person.id.head] ?? { w: 0.9, chin: 0.8 };
  const scr = (q) => [ox + sc * (q[0] * c + q[2] * s), sc * q[1]];
  const dep = (q) => -q[0] * s + q[2] * c;
  const f = { A, P, pose, Y, ox, sc, T, c, s, scr, dep, hs, hd };
  // the mouth (stock faceSvg: head-local [fcx + 0.03 s, 0.3 + nod], head units, y down), the head centre and the ear side
  const h = pose.head ?? {}, yh = Y + (h.yaw ?? 0), sy = Math.sin(yh * D2R), nodY = clamp((h.nod ?? 0) / 18, -1.4, 1.2) * 0.06, tl = (h.tilt ?? 0) * D2R;
  const loc = (x, y) => { const q = [x * Math.cos(tl) - y * Math.sin(tl), x * Math.sin(tl) + y * Math.cos(tl)], hc = scr(T.head); return [hc[0] + q[0] * hs * sc, hc[1] - q[1] * hs * sc]; };
  f.headC = scr(T.head); f.head = loc; f.yawH = yh;
  f.mouth = loc(0.3 * sy * hd.w + 0.03 * sy, 0.3 + nodY);
  f.sh = (S) => scr(S === "L" ? T.sL : T.sR);
  return f;
}
// two-bone elbow in a plane: wrist offset w [x, y] (hh, y up) from the shoulder, side +1 = the elbow on the LEFT of shoulder -> wrist
function elbow2(L1, L2, w, side) {
  const l = Math.hypot(w[0], w[1]) || 1e-6, D = clamp(l, Math.abs(L1 - L2) + 1e-3, 0.995 * (L1 + L2)), u = [w[0] / l, w[1] / l], a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  return { e: [u[0] * a - u[1] * h * side, u[1] * a + u[0] * h * side], w: [u[0] * D, u[1] * D] };
}
// the side of the elbow that points along pref (a stage direction [x, y]) for a wrist offset w
const sideFor = (L1, L2, w, pref) => { const a = elbow2(L1, L2, w, 1).e, b = elbow2(L1, L2, w, -1).e; return a[0] * pref[0] + a[1] * pref[1] >= b[0] * pref[0] + b[1] * pref[1] ? 1 : -1; };
// the wrist offset that puts the HAND's centre (palm, 0.5 of the mitten along the forearm) on the offset r from the shoulder
function wristFor(P, r, side, palm) {
  let w = r;
  for (let i = 0; i < 4; i++) { const { e, w: wc } = elbow2(P.ua, P.fa, w, side), d = unit([wc[0] - e[0], wc[1] - e[1], 0]); w = [r[0] - d[0] * palm, r[1] - d[1] * palm]; }
  return w;
}
const palmOf = (P) => 0.5 * P.hand;
// a pose.hands spec from the wrist offset w (figure hh, in the picture plane through the shoulder), elbow on `side`
function armSpec(f, S, w, side, o = {}) {
  const sh = S === "L" ? f.T.sL : f.T.sR, { e, w: wc } = elbow2(f.P.ua, f.P.fa, w, side), ex = [f.c, 0, f.s];
  const at3 = (v) => add(sh, [ex[0] * v[0], v[1], ex[2] * v[0]]);
  return { at: at3(wc), elbow: at3(e), pose: o.pose ?? "open", ...(o.touch ? { touch: o.touch } : {}), ...(o.reach ? { reach: o.reach } : {}) };
}
// the wrist offset (figure hh from the shoulder) of the hand spec as it is now (rest / live), in the picture plane
const wristOf = (f, S, spec) => { const sh = S === "L" ? f.T.sL : f.T.sR, d = sub(spec.at, sh); return [d[0] * f.c + d[2] * f.s, d[1]]; };
// a hand whose centre is on the stage point tgt; r in 0..1 blends from the hand it has now (hang); the reach is capped at the arm (the hand falls short, never a locked arm)
function reach(f, S, tgt, side, o = {}) {
  const shS = f.sh(S), r = [(tgt[0] - shS[0]) / f.sc, (tgt[1] - shS[1]) / f.sc], w1 = wristFor(f.P, r, side, o.palm ?? palmOf(f.P)), cur = f.pose.hands?.[S], w0 = cur?.at ? wristOf(f, S, cur) : [0, -1.9], u = o.r ?? 1;
  const w = [lerp(w0[0], w1[0], u), lerp(w0[1], w1[1], u)];
  return armSpec(f, S, w, side, o);
}
// the pose with its hands replaced
const withHands = (st, hands) => ({ ...st, pose: { ...st.pose, hands: { ...st.pose.hands, ...hands } } });

// ------------------------------------------------------------------------------------------------ bodies (before live: no contact hands)
// b = { pitch, drop (root down, knees bend), dz (root forward in the figure, hh), dx, side, bend, twist, head: { yaw, tilt, nod }, expr, feet: { L: [dx, dz], R: [dx, dz] } (ball offsets) }
function shape(A, t, Y, b = {}) {
  const p = clone(A.rest(t).pose);
  p.pitch = (p.pitch ?? 0) + (b.pitch ?? 0); p.bend = (p.bend ?? 0) + (b.bend ?? 0); p.twist = (p.twist ?? 0) + (b.twist ?? 0); p.side = b.side ?? p.side;
  p.root = [p.root[0] + (b.dx ?? 0), p.root[1] - (b.drop ?? 0), p.root[2] + (b.dz ?? 0)];
  if (b.head) p.head = { ...p.head, yaw: (p.head?.yaw ?? 0) + (b.head.yaw ?? 0), tilt: (p.head?.tilt ?? 0) + (b.head.tilt ?? 0), nod: b.head.nod ?? p.head?.nod ?? 0 };
  if (b.expr !== undefined) p.expr = b.expr;
  if (b.feet) for (const S of ["L", "R"]) if (b.feet[S]) p.feet[S] = { ...p.feet[S], ball: [p.feet[S].ball[0] + b.feet[S][0], p.feet[S].ball[1], p.feet[S].ball[2] + b.feet[S][1]] };
  if (b.fold) p.fold = b.fold;
  return { pose: p, Y: wrap(Y), x: 0 };
}
// a talking mouth: syllables at ~5 per second with breaths between phrases (deterministic)
const talkAt = (t, seed = 0) => { const ph = Math.sin(Math.PI * t * (5.1 + 0.4 * Math.sin(t * 1.3 + seed))), gate = Math.sin(2 * Math.PI * (0.55 * t + 0.3 * seed)) > -0.35 ? 1 : 0.12; return clamp((0.12 + 0.62 * Math.abs(ph) ** 0.7) * gate, 0, 0.8); };
// head whips: heads(times, a, b) -> (t) => null | { j, s } yaws (screen deg) for the head, 6 f each, June first, Sam 3 f later
const headWhips = (times, a, b, o = {}) => (t) => {
  const d = (o.dur ?? 6) * FR, lag = (o.lag ?? 3) * FR, one = (t0) => { let w = 0; times.forEach((T, i) => { const to = i % 2 ? b : a, from = i % 2 ? a : b; if (t >= T + t0) w = lerp(from, to, ramp(t, T + t0, d)); }); return times.length && t >= times[0] + t0 ? w : null; };
  const j = one(0), s = one(lag); return j == null && s == null ? null : { j, s };
};
export const SIB = { heads: headWhips, KS };

// ------------------------------------------------------------------------------------------------ the moves
const DEF_YAW = { clapMouth: 90, holdTight: 35, selfClap: 35, hangOnArm: 35, warmHand: 90, phoneCall: -90, takeRun: 90, runHand: 90 };
const MOVES = {};

// ---- clapMouth (7)
MOVES.clapMouth = {
  place: () => ({ dx: 0, dz: 1.25, dY: 0 }),
  dur: (o) => (o.at ?? 1.2) + 5 * FR + 0.4 + (o.hold ?? 1.0) + 0.7,
  body(t, o, { J, S, Y }) {
    const at = o.at ?? 1.2, hold = o.hold ?? 1.0, tOut = at + 5 * FR + 0.4 + hold, out = ramp(t, tOut, 0.7), keep = o.exit === false ? 1 : 1 - out;
    const lean = ramp(t, 0, 0.5), clap = ramp(t, at, 5 * FR), pull = ramp(t, at + 5 * FR, 0.4);
    const sam = (9 * lean * (1 - pull) - 5 * pull) * keep, jun = (-6 * pull + 2 * lean) * keep, back = 0.2 * pull * keep;
    const talking = (o.talk ?? true) && t < at + 2 * FR;
    return {
      J: shape(J, t, Y, { pitch: jun, drop: 0.1 * pull * keep, dz: -back, head: { yaw: 0, nod: 6 - 4 * pull * keep }, expr: clap > 0.3 && keep > 0.4 ? "fear" : "calm" }),
      S: shape(S, t, Y, { pitch: sam, drop: 0.06 * pull * keep, dz: -back / KS, head: { yaw: 0, nod: 10 * lean * (1 - pull) * keep - 2 * pull * keep }, expr: clap > 0.3 && keep > 0.4 ? "wide" : talking || t < 0.2 ? { state: "talk", talk: talkAt(t, 1) * lean } : { state: "talk", talk: 0.12 * keep } }),
    };
  },
  hands(t, o, { J, S, Y }) {
    const at = o.at ?? 1.2, hold = o.hold ?? 1.0, tOut = at + 5 * FR + 0.4 + hold, clap = ramp(t, at, 5 * FR) * (o.exit === false ? 1 : 1 - ramp(t, tOut, 0.55)), n = nearOf(Y);
    const side = Math.sin(Y * D2R) >= 0 ? -1 : 1;            // her elbow hangs
    const m = S.mouth, h = reach(J, n, [m[0] - 0.02 * Math.sign(Math.sin(Y * D2R) || 1), m[1] - 0.03], side, { r: clap, touch: { id: S.A.person.owner }, pose: "open" });
    return { J: { [n]: h }, S: {}, over: clap > 0.02 ? [{ who: "J", side: n, from: "elbow" }] : [], pts: { mouth: m, hand: m, near: n }, order: ["J", "S"] };
  },
};

// ---- holdTight (8, 9, 10): June holds Sam to her side
MOVES.holdTight = {
  place: (o) => ({ dx: -0.8, dz: 0.15, dY: 90 }),            // Sam on her right (her -x), facing her
  dur: (o) => 0.7 + (o.hold ?? 2.0) + 0.7,
  body(t, o, { J, S, Y }) {
    const hold = o.hold ?? 2.0, inn = ramp(t, 0, 0.7), keep = o.exit === false ? 1 : 1 - ramp(t, 0.7 + hold, 0.7), u = inn * keep;
    const hd = typeof o.heads === "function" ? o.heads(t) : null, yJ = hd?.j ?? null, yS = hd?.s ?? null;
    // a screen-direction head turn: head yaw relative to the body (so the head's SCREEN yaw = the given deg)
    const hJ = yJ == null ? { yaw: -10 * u, nod: 10 * u } : { yaw: wrap(yJ - Y), nod: 4 }, hS = yS == null ? { yaw: 0, nod: 12 * u } : { yaw: wrap(yS - (Y + 90)), nod: 4 };
    return {
      J: shape(J, t, Y, { pitch: 8 * u, drop: 0.3 * u, head: hJ, expr: "fear" }),
      S: shape(S, t, Y + 90, { pitch: 14 * u, drop: 0.25 * u, head: hS, expr: "fear" }),
    };
  },
  hands(t, o, { J, S, Y }) {
    const hold = o.hold ?? 2.0, keep = o.exit === false ? 1 : 1 - ramp(t, 0.7 + hold, 0.55), u = ramp(t, 0.15, 0.55) * keep, owner = { J: J.A.person.owner, S: S.A.person.owner };
    // June's near arm (the one on his side: her right = nearOf for the 3/4 views) round his back; Sam's two fists in her jumper at the ribs
    const sJ = "R", sd = Math.sin(Y * D2R) >= 0 ? -1 : 1;
    const back = [lerp(S.scr(S.T.neck)[0], S.sh("L")[0], 0.5), S.scr(S.T.neck)[1] - 0.15];
    const hJ = reach(J, sJ, [S.sh(Y + 90 > 0 && false ? "L" : "L")[0] * 0 + back[0], back[1]], sd, { r: u, touch: { id: owner.S } });
    return { J: { [sJ]: hJ }, S: {}, over: u > 0.02 ? [{ who: "J", side: sJ, from: "elbow" }] : [], pts: { rib: back, fist: back }, order: ["J", "S"] };
  },
};

// ------------------------------------------------------------------------------------------------ the public functions
const FN = new WeakMap(); let FN_N = 0;
const keyOf = (name, J, S, o) => `${name}|${J.person.owner}|${S.person.owner}|` + JSON.stringify(o, (k, v) => (typeof v === "function" ? `fn${FN.get(v) ?? (FN.set(v, ++FN_N), FN_N)}` : v));
const LIVE = new Map();
export function sib(name, J, S, t, o = {}) {
  const M = MOVES[name]; if (!M) throw new Error(`siblings: unknown move ${name}; have ${Object.keys(MOVES).join(" | ")}`);
  const dir = o.dir ?? 1, Y = dir * (o.yaw ?? DEF_YAW[name]), dur = M.dur(o), tt = clamp(t, 0, dur), pl = M.place(o), c = Math.cos(Y * D2R), s = Math.sin(Y * D2R);
  const key = keyOf(name, J, S, o);
  let L = LIVE.get(key);
  if (!L) {
    if (LIVE.size > 24) LIVE.clear();
    const ctx = { J, S, Y }, sd = o.seed ?? 0;
    L = { J: live(J.person, (q) => M.body(q, o, ctx).J, { seed: 3 + sd, amount: o.amount ?? 1 }), S: live(S.person, (q) => M.body(q, o, ctx).S, { seed: 11 + sd, amount: o.amount ?? 1 }) };
    LIVE.set(key, L);
  }
  const stJ = L.J(tt), stS = L.S(tt);
  // Sam's place from June's (her frame: dx her left, dz forward) -> stage x; the pair is centred
  const sx = pl.dx * c + pl.dz * s, oxJ = -sx / 2, oxS = oxJ + sx, sdepth = -pl.dx * s + pl.dz * c;
  const fJ = frame(J, stJ.pose, stJ.yaw, oxJ, 1), fS = frame(S, stS.pose, stS.yaw, oxS, KS);
  const h = M.hands(tt, o, { J: fJ, S: fS, Y, dir, depth: sdepth });
  const outJ = { ...stJ, pose: { ...stJ.pose, hands: { ...stJ.pose.hands, ...h.J } }, x: oxJ }, outS = { ...stS, pose: { ...stS.pose, hands: { ...stS.pose.hands, ...h.S } }, x: oxS / KS };
  const px = (p, at) => [at.x + p[0] * at.k, at.y - p[1] * at.k];
  return { J: outJ, S: outS, order: h.order ?? (sdepth >= 0 ? ["J", "S"] : ["S", "J"]), over: h.over ?? [], dur, name, t: tt, Y, pts: { ...h.pts, screen: px, oxJ, oxS }, frames: { J: fJ, S: fS } };
}

// the figure drawn with its logs muted (for the repainted limb)
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];
function quietDraw(fn) { const keep = LOGS.map((n) => globalThis[n]); LOGS.forEach((n) => { if (globalThis[n]) globalThis[n] = []; }); try { return fn(); } finally { LOGS.forEach((n, i) => { globalThis[n] = keep[i]; }); } }
let OID = 0;
// one limb of a person repainted over the other body: a copy of the person clipped to a capsule round [from] -> elbow -> wrist -> mitten tip (the sleeve of the shoulder stays behind)
function overLimb(person, st, at, side, from = "elbow") {
  const P = person.fig.P, J = solve(st.pose, P).J, k = at.k, f1 = (v) => v.toFixed(1);
  const R = quietDraw(() => person.fig.solve(st.pose, { x: at.x, y: at.y, k, yaw: st.yaw })), sh = R.P["shoulder" + side], el = R.P["elbow" + side], wr = R.P["wrist" + side];
  const d = [wr[0] - el[0], wr[1] - el[1]], dl = Math.hypot(d[0], d[1]) || 1, tip = [wr[0] + d[0] / dl * P.hand * k * 0.95, wr[1] + d[1] / dl * P.hand * k * 0.95];
  const a0 = from === "shoulder" ? sh : [el[0] + (sh[0] - el[0]) * 0.25, el[1] + (sh[1] - el[1]) * 0.25], pts = [a0, el, wr, tip], r = (P.armW * 0.75 + 0.06) * k;
  let clips = "";
  for (let i = 0; i < pts.length; i++) {
    const rr = i === 3 ? 0.2 * k : r;
    clips += `<circle cx="${f1(pts[i][0])}" cy="${f1(pts[i][1])}" r="${f1(rr)}"/>`;
    if (i) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l * rr, ny = (x1 - x0) / l * rr;
      clips += `<path d="M${f1(x0 + nx)},${f1(y0 + ny)} L${f1(x1 + nx)},${f1(y1 + ny)} L${f1(x1 - nx)},${f1(y1 - ny)} L${f1(x0 - nx)},${f1(y0 - ny)} Z"/>`; }
  }
  const id = `sibo${++OID}`;
  return `<clipPath id="${id}">${clips}</clipPath><g clip-path="url(#${id})">${quietDraw(() => drawLayered(person, st.pose, at))}</g>`;
}

export function drawSib(june, sam, s, at) {
  const kJ = at.k, kS = at.k * KS, on = at.on ?? "floor";
  const atJ = { x: at.x + s.J.x * kJ, y: at.y, k: kJ, yaw: s.J.yaw, on }, atS = { x: at.x + s.S.x * kS, y: at.y, k: kS, yaw: s.S.yaw, on };
  const prop = (who, p) => { const person = who === "J" ? june : sam, st = who === "J" ? s.J : s.S, a = who === "J" ? atJ : atS; return holdProp(person, st.pose, a, p.side, p.prop).svg; };
  let cape = null;
  if (at.cape) { const a = BP.ptsOf(sam, s.S.pose, atS); cape = BP.blanket("cape", a, at.cape.t ?? s.t, { hold: at.cape.hold ?? "L", v: at.cape.v ?? [0, 0], cover: at.cape.cover }); }
  const one = (who) => {
    const person = who === "J" ? june : sam, st = who === "J" ? s.J : s.S, a = who === "J" ? atJ : atS;
    if (who === "S" && cape) return cape.back + drawLayered(person, st.pose, a) + cape.front;
    return drawLayered(person, st.pose, a);
  };
  let svg = s.order.map(one).join("");
  for (const ov of s.over) { const person = ov.who === "J" ? june : sam, st = ov.who === "J" ? s.J : s.S, a = ov.who === "J" ? atJ : atS; svg += overLimb(person, st, a, ov.side, ov.from); }
  for (const p of at.props ?? []) svg += prop(p.who, p);
  return svg;
}
export const MOVE_NAMES = Object.keys(MOVES);
