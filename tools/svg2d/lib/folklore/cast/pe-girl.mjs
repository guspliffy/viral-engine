// Pesta: THE GIRL IN EVERY SHOT (P1, 24 Dec 2026). makeRypa of base/people/pesta-girl.mjs, posed and laid into the views of legend-pe-plan.mjs, with the face of pe-girl-head.mjs.
// ============================== USAGE ==============================
//   import * as PG from "./folklore/cast/pe-girl.mjs";      per frame: PE.resetIds(); PE.mood(...) FIRST
//   const g = PG.girl("steal", { t, u: 0.4 }), b = TL.broom(g.at.broom, { t });      svg += g.back + b.svg + g.front + g.hands
//   girl(pose, st) -> { back, front, hands, all, at }       all = back + front + hands (nothing in between)
//      ORDER:  back -> the THING (broom, bundle; written behind every pose) -> front -> hands.      front / hands may be "".      A thing that is not named lies behind all of her.
//   st, for every pose (all optional):
//     t (s: breath, blinks, braids, tears) | state "home" | "wild" | "new" (default behind the pose) | dust 0..1 (default behind the pose) | view (name in PL.VIEWS) | head { x, y, k, yaw, pitch, roll }: laid over the view's numbers, so { yaw: 40 } turns only the head | dx, dy px: the whole girl moves
//     expr (pe-girl-head.mjs; a name, { from, to, u } or { name, ...}) | look [-1..1, -1..1] | talk 0..1 | cluck 0..1 | blink (left out = by itself; 0 = never) | tear 0..1
//     jerk 0..1 (how much the head moves like a bird's; default 1 in "wild" where the list says J, else 0) | jseed
//     rim { side: 1 | -1, col, a } (left out = by the mood: fire or snow light from st.light; false = none) | light 1 | -1 (from the right / left) | shake px (trembles) | drag [x, y] hh (braids and loose hair fly) | breath 0..2 | lean deg (more to us +), side deg, turn deg (body)
//     u 0..1 = the way through the pose (easing is YOURS: pass eased numbers)      broom / bundle { end: [x, y], tips: [x, y] } = where the thing is (left out = the view's numbers of the plan)      a, b [x, y] = the two grips by hand (e.g. TL.turnBroom(..).grips as { x, y })
//   at (screen px): crown chin mouth nose eyeL eyeR ear top (where a bird sits) | handL handR (grip of the SCREEN left / right hand) | tipL tipR | shL shR elL elR | hip chest k | broom / bundle { end, tips } = the thing as she holds it NOW: feed it to TL.broom / TL.bundle | + what the pose names
//
//   crouchHush   1, 33  DOOR_A DOOR_B   crouched, both hands over the mouth. u 1 = hands on the mouth, 0 = under the chin.  state home (33: "new").                     all lies IN FRONT of the broom
//   peek         2      TEETH      half a face, no hands.                                                                                                          back, then the rake's teeth
//   underTable   6      BOOK       hand 0..1: her SCREEN right hand reaches for the handle (a [x, y]), closes at 1.                                                    back, broom, hands
//   steal        9      THEFT      reach 0..1 (hands come and close round the handle), u 0..1 (the broom sinks from .from to .to), catch 0..1 (her arm shoots under the twigs).  at.broom at.catch   back, broom, front, hands
//   uncovered    12     DRAG       u 0..1 bends over the broom and presses it under her.  dust 0.8.  at.broom                                                         back, broom, hands
//   flatAbove    13     ABOVE      from straight above, on her side, drawn together, the broom under her (drawn HERE: draw no broom). Whole picture: legend-pe-above.mjs.  u 1 = breath held (default), 0 = breathes | look | strand 0 on the floor .. .7 the right tooth has taken it along .. 1 slid out, settled (hook [x, y] = where the tooth stands) | handle 0..1 how much of the white end shows behind her shoulder | head { x, y, k } (default PG.FLAT).   back
//   cheekFloor   14, 15 EYE SHADOW view: "EYE" (default) | "SHADOW"; big face on the ground, one hand before the chin.  at.floor (y of the ground).                       back
//   feetTable    5      FALL       u 0..1 the two bare feet pull themselves in under the table's edge (edge = y of it: she is cut off above).                         back
//   bedSide      17     DAWN       u 0..1 the hand strokes along the sheepskin (from, to [x, y]).  wait 0..1 head sinks.                                             after the bed.  back, hands
//   throwFire    18     FIRE       u 0 (holds the broom over the pit: at.broom) .. 0.35 (lets go) .. 1 (arms sunk).  Draw the broom only while u < 0.35.            back, broom, hands, then the pit (she is cut off at cut = 50 px under its middle)
//   trudge       19     BIRCH      from behind through deep snow. u 0..1 along PL.VIEWS.BIRCH.path (feet), steps by themselves (steps: 5); stop 0..1 stands still, headTurn deg (+ = to the screen right).  at.broom at.snow { x, y, w }   back, broom, front
//   sitBirds     20  J  ROCK       u 0..1 looks up to the bird on her head and laughs.  bird: at.top.                                                                  back
//   profileCluck 21  J  MOON       cluck.                                                                                                                             back
//   sweepOut     22     SWEEP      turn = u of TL.turnBroom (not clamped), sweep 0..1 = the ONE stroke (0 .. 0.18 swings back, 0.18 .. 0.7 the stroke to the screen left, then runs out).  at.broom at.fan [x, y] (the twigs)   back, broom, hands, then the snow wall
//   stepWait     23  J  STILL      whole figure; u 0..1 one step towards us; the broom stands in her SCREEN right hand, twigs up: at.broom.                          back, broom, hands
//   eyesTwigs    24     TWIGS      face and shoulders only.                                                                                                           back, then the twigs
//   dig          25a J  BURY       u 0 (stone up) .. 1 (stone in the hole), hole [x, y].  at.stone.  She kneels: two knees and the dress on the snow, they stand still while she hacks. Stone, lap and the shadow under her are drawn here; the bundle lies BEHIND her knees.   bundle, back, hands
//   lifted       25b    BURY       held under the arms, legs kick and arms flail by themselves (kick 0..1).  at.pits [[x, y], [x, y]] = her two sides under the arms, where his hands close.     back, HIS HANDS (PH.dad liftHands), hands (her arms hang over them)
//   getBundle    26     GIVE       u 0 (arms hang stiff) .. 1 (the bundle lies in her arms).  at.bundle                                                                back, bundle, hands
//   tableSit     28     FULL       on a stool, the bundle upright in her SCREEN right arm; pull 0..1 pulls it away from the boy, both arms round it.  at.bundle at.seat   back, bundle, hands
//   asleep       29     KNOT       in bed, arms slipped off the bundle; slip 0..1.  at.fold (y).                                                                       back, bundle, the quilt, hands (one arm lies on it)
//   wakeEmpty    30     EMPTY      u 0..1 eyes open and the arms feel the empty place (feel -1..1 = by hand).  at.fold (y): the quilt or bed covers her from there down.   back, the quilt, hands (they lie on it)
//   bigScream    32     SCREAM     both arms round the broom, twigs up; u 0..1 the cry goes through the whole body; loosen 0..1 her fingers are opened (0 .. 0.6), then the broom is gone (0.6 .. 1: arms reach after it; draw it in the mother's hands then).  at.broom (leans to the screen right of the plan's numbers, so her whole face is free)   back, broom, hands
//   stand        any    any        stands, arms hang; hold 0..1 folds both hands before the chest.                                                                      back
//   jerk(t, seed, amp), blinkAt(t, seed), GIRL_EXPR are passed on from pe-girl-head.mjs.      The broom is 3.2 hh long where the plan gives no numbers.
// ===================================================================
import * as PE from "../../legend-pe-look.mjs";
import * as PL from "../../legend-pe-plan.mjs";
import { makeRypa } from "../base/people/pesta-girl.mjs";
import "../base/moves.mjs";   // first: the base files import each other in a ring
import { scene, camera, reach, within, solved, surf, resetIds } from "../base/figure.mjs";
import { hand as handArt, arm as armArt, HANDS as SHAPE, taperLine } from "../base/limbs.mjs";
import { standing } from "../base/stand.mjs";
import { kneelTall } from "../base/moves-pair.mjs";
import { girlHead, GIRL_EXPR, blinkAt, jerk } from "./pe-girl-head.mjs";
import { curve, brush } from "./sk-inga-head.mjs";
import * as TL from "./pesta-tools.mjs";
const { turnBroom, TURN } = TL;
import { logArm, logHand } from "../../limbs.mjs";
import { add, sub, mul, dot, len, unit } from "../../kit/skeleton.mjs";
import { mv } from "../../kit/skeleton.mjs";
export { jerk, blinkAt, GIRL_EXPR };
const { lerp, clamp, uid, mix: mixC } = PE, D = Math.PI / 180, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), sdOf = (S) => (S === "L" ? 1 : -1), R1 = (v) => Math.round(v * 10) / 10;

// her fist round a handle: the mitten of the base's fist, a clear thumb along its upper edge, two soft lines = three lobes
SHAPE.peHold ??= { ...SHAPE.fist, t: [[0.1, -0.13], [0.27, -0.3], [0.44, -0.36], [0.62, -0.31]], tw: [0.115, 0.1], n: [[[0.73, -0.01], [0.63, 0.005], [0.52, 0.0]], [[0.715, 0.145], [0.62, 0.14], [0.52, 0.125]]] };

// ---------- one person per mood
const KEPT = new Map(), personOf = (state, dust = 0) => { const q = Math.round(dust * 10) / 10, key = [state, q, ...PE.moodNow().map((v) => (typeof v === "number" ? v.toFixed(2) : v))].join("|"); if (!KEPT.has(key)) { if (KEPT.size > 40) KEPT.clear(); KEPT.set(key, makeRypa({ state, dust: q })); } return KEPT.get(key); };
const ids = (svg) => { const u = uid("p") + "_"; return svg.replace(/(id="|#)mb/g, `$1${u}`); };   // the base counts its ids by itself: here they get the frame's own prefix
// smaller picture: a shape that is written more than once is written once; the straight-sided cloth marks lose their tenths
const thin = (P, e) => { if (P.length < 4) return P; const a = P[0], b = P[P.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); let m = 0, j = 0; for (let i = 1; i < P.length - 1; i++) { const d = l < 1e-6 ? Math.hypot(P[i][0] - a[0], P[i][1] - a[1]) : Math.abs((P[i][0] - a[0]) * dy - (P[i][1] - a[1]) * dx) / l; if (d > m) { m = d; j = i; } } return m <= e ? [a, b] : [...thin(P.slice(0, j + 1), e).slice(0, -1), ...thin(P.slice(j), e)]; };
const polyLine = (d, e) => d.replace(/M([^MZ]*)(Z?)/g, (m, q, z) => { const P = q.split("L").map((p) => p.trim().split(/[ ,]+/).map(Number)); if (P.some((p) => p.length !== 2 || p.some(Number.isNaN))) return m; let S = P; if (z && P.length > 6) { const h = P.length >> 1; S = [...thin(P.slice(0, h + 1), e).slice(0, -1), ...thin([...P.slice(h), P[0]], e).slice(0, -1)]; } else S = thin(P, e); let o = "", px, py; S.forEach(([x, y], i) => { x = Math.round(x * 2); y = Math.round(y * 2); o += i ? `${(x - px) / 2} ${(y - py) / 2} ` : `M${x / 2} ${y / 2}l`; px = x; py = y; }); return o.trim().replace(/ -/g, "-").replace(/(^|[ l-])0\./g, "$1.") + z; });
// a curve of many short pieces gets fewer, longer ones where the line stays the same within e px; numbers to half a pixel
const PATHS = new Map(); function curvy(d, e) {
  const had = PATHS.get(d); if (had) return had; if (/[^MLHVQCZmlhvqcz\d\s.,-]/.test(d)) return d;
  const S = []; let x = 0, y = 0, x0 = 0, y0 = 0; const N = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6 };
  for (const [, c, q] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const U = c.toUpperCase(), rel = c !== U; if (U === "Z") { S.push(["Z"]); x = x0; y = y0; continue; } const v = (q.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number), n = N[U]; if (!v.length || v.length % n) return d;
    for (let i = 0; i < v.length; i += n) { let a = v.slice(i, i + n); if (U === "H") a = [a[0] + (rel ? x : 0), y]; else if (U === "V") a = [x, a[0] + (rel ? y : 0)]; else if (rel) a = a.map((w, j) => w + (j % 2 ? y : x)); const o = U === "M" ? (i ? "L" : "M") : U === "H" || U === "V" ? "L" : U; if (o === "M") [x0, y0] = a; S.push([o, a, [x, y]]); x = a[a.length - 2]; y = a[a.length - 1]; }
  }
  const at = (p, a, t) => { const m = 1 - t; return [0, 1].map((i) => m * m * m * p[i] + 3 * m * m * t * a[i] + 3 * m * t * t * a[2 + i] + t * t * t * a[4 + i]); }, O = [];
  for (let i = 0; i < S.length; i++) {
    if (S[i][0] !== "C") { O.push(S[i]); continue; } let [, a, p] = S[i], keep = [];   // keep = points the longer piece must still pass
    while (S[i + 1]?.[0] === "C") {
      const b = S[i + 1][1], j = [a[4], a[5]], u = [j[0] - a[2], j[1] - a[3]], w = [b[0] - j[0], b[1] - j[1]], lu = Math.hypot(...u), lw = Math.hypot(...w); if (lu > 0.3 && lw > 0.3 && (u[0] * w[0] + u[1] * w[1]) / (lu * lw) < 0.93) break;
      const la = Math.hypot(a[4] - p[0], a[5] - p[1]), lb = Math.hypot(b[4] - j[0], b[5] - j[1]), r = la / (la + lb || 1); if (r < 0.02 || r > 0.98) break;
      const g = [p[0] + (a[0] - p[0]) / r, p[1] + (a[1] - p[1]) / r, b[4] + (b[2] - b[4]) / (1 - r), b[5] + (b[3] - b[5]) / (1 - r), b[4], b[5]], ks = [...keep, at(p, a, 0.5), j, at(j, b, 0.5)], L = Array.from({ length: 11 }, (_, q) => at(p, g, q / 10));
      const far = ks.some((k) => { let m = 1e9; for (let q = 0; q < 10; q++) { const A = L[q], B = L[q + 1], dx = B[0] - A[0], dy = B[1] - A[1], t = clamp(((k[0] - A[0]) * dx + (k[1] - A[1]) * dy) / (dx * dx + dy * dy || 1)); m = Math.min(m, Math.hypot(A[0] + dx * t - k[0], A[1] + dy * t - k[1])); } return m > e; }); if (far) break; a = g; keep = ks; i++;
    }
    O.push(["C", a, p]);
  }
  let o = "", px = 0, py = 0, sx = 0, sy = 0, was = ""; const num = (v, first) => { const t = String(v / 2).replace(/^(-?)0\./, "$1."); return first || t[0] === "-" ? t : " " + t; };
  for (const [c, a] of O) { if (c === "Z") { o += "Z"; px = sx; py = sy; was = ""; continue; } const r = a.map((v) => Math.round(v * 2)), l = c === "M" ? "M" : c.toLowerCase(); if (l === "l" && r[0] === px && r[1] === py) continue; o += (l === was && l !== "M" ? "" : l) + r.map((v, i) => num(l === "M" ? v : v - (i % 2 ? py : px), i === 0 && l !== was)).join(""); was = l; px = r[r.length - 2]; py = r[r.length - 1]; if (l === "M") { sx = px; sy = py; } }
  if (PATHS.size > 6000) PATHS.clear(); PATHS.set(d, o); return o;
}
function slim(out, e) {   // { back, front, hands }: the shared shapes are kept in back, which is always drawn
  const K = Object.keys(out), n = new Map(); for (const q of K) { out[q] = out[q].replace(/ d="(M[^"a-zA-KN-Y]*)"/g, (m, d) => ` d="${polyLine(d, e)}"`); out[q] = out[q].replace(/ d="([^"]{24,})"/g, (m, d) => ` d="${curvy(d, e * 0.7)}"`); for (const m of out[q].matchAll(/<path d="([^"]{70,})"/g)) n.set(m[1], (n.get(m[1]) ?? 0) + 1); }
  const id = uid("q"), name = new Map(); let i = 0, defs = ""; for (const [d, c] of n) if (c > 1) { name.set(d, `${id}_${i++}`); defs += `<path id="${name.get(d)}" d="${d}"/>`; }
  if (defs) for (const q of K) out[q] = (q === "back" ? `<defs>${defs}</defs>` : "") + out[q].replace(/<path d="([^"]{70,})"/g, (m, d) => (name.has(d) ? `<use href="#${name.get(d)}"` : m)); return out;
}
const RIM = { hearth: 0.85, cold: 0.45, valley: 0.7, day: 0.35, night: 0.75, home: 0.4, eve: 0.7, dread: 0.7 };
const rimOf = (st) => { if (st.rim === false) return null; if (st.rim) return st.rim; const [m] = PE.moodNow(), side = st.light ?? 1, warm = ["hearth", "home", "eve"].includes(m); return { side, col: warm ? (m === "home" ? PE.M.linenL : PE.M.rimW) : PE.M.rimC, a: RIM[m] * 0.8 }; };

// the plaits lie where they would lie on her standing still; they sway a little and lag behind drag
const N = 9; function plaits(st, cam) {
  const P = st.P, s = solved(st), t = st.t ?? 0; if (!P.hang) return null; const d = st.drag ?? [0, 0];
  return P.hang.map((H, h) => { const sg = Math.sign(H.root[0]), W = (v) => add(s.J.head, mv(s.Rh, mul(v, P.headSize))), nI = st.neckIn ?? 0, root = add(W(H.root), [0, -nI, 0]), y0 = P.prop.head + H.root[1] - nI, sh = P.prop.shoulder + 0.16;
    return Array.from({ length: N }, (_, i) => { const u = i / (N - 1), y = y0 - u * H.len * 0.97, phi = sg * lerp(H.phi[0], H.phi[1], clamp((sh - y) / 0.8)), at = surf(st, Math.min(y, sh), phi, H.r * 0.9).p, p = y > sh ? L2(root, at, sm(0, 1, (y0 - y) / (y0 - sh))) : at, w = Math.sin(t * 1.7 - u * 1.4 + h * 0.8) * 0.018 * u;
      return add(p, [(w + d[0] * u * u) * 1, -d[1] * u * u, 0.02 * u]); }); });
}
// ---------- a person laid into the picture: body numbers in, joints and camera out
const headOf = (st, view) => ({ yaw: 0, pitch: 0, roll: 0, ...(PL.VIEWS[st.view ?? view]?.heads?.girl ?? {}), ...(st.head ?? {}) });
function lay(st, view, b = {}) {
  const state = st.state ?? b.state ?? "home", P = personOf(state, st.dust ?? b.dust ?? 0), H = headOf(st, view), t = st.t ?? 0, sk = (st.shake ?? 0) * Math.sin(t * 58), yaw = b.yaw ?? H.yaw * 0.6, br = Math.sin(t * 1.9 + 0) * (st.breath ?? 1); H.x += (st.dx ?? 0) + sk; H.y += (st.dy ?? 0) + 0.004 * H.k * br;
  const jk = (st.jerk ?? b.jerk ?? 0) * (state === "wild" || st.jerk ? 1 : 0); let jl = [0, 0]; if (jk) { const J = jerk(t, st.jseed ?? 1, jk), J0 = jerk(t - 0.07, st.jseed ?? 1, jk); H.yaw += J.yaw; H.pitch = (H.pitch ?? 0) + J.pitch; H.roll = (H.roll ?? 0) + J.roll; jl = [clamp((J0.yaw - J.yaw) * 0.008, -0.14, 0.14), 0]; }
  const turn = ((H.yaw - yaw + 540) % 360) - 180, pose = { pitch: 0, bend: 0, side: 0, ...(b.pose ?? {}) };
  pose.bend += st.lean ?? 0; pose.side += st.side ?? 0; pose.breath = br; pose.breathAmp = b.breathAmp ?? 0.022; pose.head = { yaw: clamp(turn, -78, 78), nod: clamp((H.pitch ?? 0) * 0.9, -30, 30), tilt: H.roll * (Math.abs(yaw) > 90 ? -1 : 1), ...(b.head ?? {}) };
  const q = standing(P, { t, yaw: yaw + (st.turn ?? 0), pos: [0, 0, 0], stance: b.stance, pose, ...(b.L ? { L: b.L } : {}), ...(b.R ? { R: b.R } : {}) });
  if (b.feet) q.pose.feet = b.feet; q._s = null;
  const c0 = camera({ x: 0, y: 0, k: H.k, yaw: 0, tilt: b.tilt ?? 0.06 }), p = c0.px(solved(q).J.head), cam = { ...camera({ x: H.x - p[0], y: H.y - p[1] - (b.neckIn ?? 0) * H.k, k: H.k, yaw: 0, tilt: b.tilt ?? 0.06 }), lt: st.light ?? 1 }; q.neckIn = b.neckIn ?? 0;
  q.hd = { x: H.x, y: H.y, k: H.k, yaw: H.yaw, pitch: H.pitch, roll: H.roll }; q.rim = rimOf(st); q.light = st.light ?? 1; q.drag = st.drag; q.hdPast = st.past;
  q.face = { expr: st.expr ?? b.expr, look: st.look ?? b.look ?? [0, 0], talk: st.talk ?? 0, blink: st.blink ?? blinkAt(t, 3), ...(st.tear != null ? { tear: st.tear } : {}), ...(st.cluck != null ? { cluck: st.cluck } : {}), jerkLag: jl };
  if (b.covered) q.covered = true; q.swing = { braid: null, skirt: { o: [0, 0, 0], tw: 0, fl: 0 } };
  const k = H.k, F = { q, cam, H, k, t, st, P, state };
  F.w = ([sx, sy], z = 0) => [(sx - cam.x) / k, (cam.y - sy + z * k * cam.tilt) / k, z];                   // a screen point at depth z (hh toward us, 0 = the feet's line)
  F.px = (p3) => cam.px(p3).slice(0, 2); F.J = () => solved(q).J; F.zc = solved(q).J.chest[2];
  // a hand to a screen point; aim, palm = screen directions [right, down, toward us]; z = depth beyond the chest (hh)
  F.to = (S, p, o = {}) => { const v = ([x, y, z = 0]) => [x, -y, z], g = { p: F.w(p, F.zc + (o.z ?? 0.45)), aim: v(o.aim ?? [0, -1, 0.2]), palm: o.palm ? v(o.palm) : undefined, pose: o.pose ?? "relax", to: o.to, u: o.u, swing: o.swing ?? 28, ...(o.pole ? { pole: o.pole } : {}), side: o.side }, lay1 = () => { const w = within(q, S, g, 0.99); reach(q, S, w.p, w); if (o.elbow) { const sh = solved(q).J["shoulder" + S], E = F.w(o.elbow, sh[2] + (o.elbow[2] ?? 0)), m = L2(sh, w.p, 0.5), m3 = m.length === 3 ? m : [...m, (sh[2] + w.p[2]) / 2]; q.pose.hands[S].elbow = add(m3, mul(unit(sub(E, m3)), 3)); q._s = null; } }; lay1();   /* o.elbow = [sx, sy, dz]: the elbow is pulled to this screen point (dz hh from the shoulder toward us) */
    for (let i = 0; i < 5; i++) { const J = solved(q).J, f = unit(sub(J["wrist" + S], J["elbow" + S])), a = unit(g.aim), c = clamp(dot(a, f), -1, 1), w = Math.acos(c) / D, max = o.bend ?? 48; if (w <= max + 1) break; let side = sub(a, mul(f, c)); if (len(side) < 1e-3) side = [0, 0, 1]; g.aim = add(mul(f, Math.cos(max * D)), mul(unit(side), Math.sin(max * D))); lay1(); }   // a wrist bends, it does not break: the hand follows the forearm as far as it must
    return F; };
  F.scr = (sx) => { const J = F.J(); return (cam.px(J.shoulderL)[0] < cam.px(J.shoulderR)[0]) === (sx < 0) ? "L" : "R"; };   // which of their arms is the SCREEN left (-1) / right (1) one
  return F;
}
// the layers: any of "body", "head", "L", "R" in one picture, sorted by the base
function paint(F, sets) {
  // an arm of a later layer is drawn whole with the body (under collar and plaits) and once more, from the elbow on, in its own layer over the thing: the same line on the same place, so no seam
  const { q, cam, P } = F, late = Object.entries(sets).slice(1).flatMap(([, s]) => (s.includes("body") ? [] : s.filter((v) => v === "L" || v === "R")));/* "L*" = the whole arm, only there */ sets = { ...sets, back: [...new Set([...sets.back, ...late])] }; q.swing.braid = plaits(q, cam); resetIds(); let kept = null; const draw = () => (kept ??= P.draw(q, cam)), out = {}; 
  for (const [name, set] of Object.entries(sets)) {
    if (!set.length) { out[name] = ""; continue; } const body = set.includes("body"), head = set.includes("head"), whole = set.some((v) => v[1] === "*"), has = (S) => set.includes(S) || set.includes(S + "*"), hide = { L: !has("L"), R: !has("R") };
    const proxy = { ...P, ...(F.bare && P.arm.over && !body && !head && !whole ? { arm: { ...P.arm, over: null } } : {}), draw: () => { if (!body && !head) return { lower: "", torso: "", headBack: "", headFront: "" }; const d = draw(); return { ...d, ...(body ? (F.lap ? { lower: "", lowerRings: undefined, lowerSets: undefined } : {}) : { lower: "", torso: "", headBack: "", hairMid: "", lowerRings: d.lowerRings, lowerSets: d.lowerSets }), ...(head ? {} : { headFront: "", headBack: body ? d.headBack : "" }) }; } };
    const again = !body && !head && !whole, G = globalThis, logs = [G.__ARMLOG, G.__HANDLOG]; if (again) { G.__ARMLOG = G.__HANDLOG = null; }   // the second drawing of an arm is not a second arm
    let s = ids(scene([{ ...q, P: proxy, hide }], [], cam).svg); resetIds(); if (again) [G.__ARMLOG, G.__HANDLOG] = logs;
    if (!body && !head && !whole) { const J = solved(q).J, id = uid("f"), r = 0.3 * F.k, cap = (a, b, ra, rb) => { const an = Math.atan2(b[1] - a[1], b[0] - a[0]), A = (c, z, f) => Array.from({ length: 9 }, (_, i) => { const w = f + Math.PI * i / 8; return `${Math.round(c[0] + Math.cos(w) * z)} ${Math.round(c[1] + Math.sin(w) * z)}`; }); return "M" + [...A(b, rb, an - Math.PI / 2), ...A(a, ra, an + Math.PI / 2)].join("L") + "Z"; }; s = `<clipPath id="${id}">${set.map((S) => {
      const e = F.px(J["elbow" + S]), w = F.px(J["wrist" + S]), h = q.hands[S] ?? {}, t = F.px(add(J["wrist" + S], mul(h.aim ?? [0, -1, 0], P.handLen))), L = P.handLen * F.k, ink = 0.03 * F.k, fr = (P.arm.widths[2] + 0.012) * F.k + ink, an = Math.atan2(t[1] - w[1], t[0] - w[0]), T = ([x, y], g) => [w[0] + (Math.cos(an) * x - Math.sin(an) * y * g) * L, w[1] + (Math.sin(an) * x + Math.cos(an) * y * g) * L];
      const A = SHAPE[h.pose ?? "relax"], Z = h.to ? SHAPE[h.to] : A, th = [A.t, Z.t].flatMap((c) => [1, -1].map((g) => cap(T(c[1], g), T(c[3], g), 0.14 * L + ink, 0.12 * L + ink))), mw = (c) => Math.max(...c.m.map((v) => Math.abs(v[1]))), ml = (c) => Math.max(...c.m.map((v) => v[0])), m = Math.max(mw(A), mw(Z)) * L + ink, l = Math.max(ml(A), ml(Z)); void t;
      return [cap(L2(e, w, F.cuffOnly?.[S] ? clamp(1 - F.cuffOnly[S] / (Math.hypot(e[0] - w[0], e[1] - w[1]) || 1)) : 0.08), w, F.cuffOnly?.[S] ? fr * 0.9 : fr, fr), cap(T([0.12, 0], 1), T([Math.max(0.2, l - m / L + 0.06), 0], 1), m, m), ...th].map((d) => `<path d="${d}"/>`).join(""); }).join("")}</clipPath><g clip-path="url(#${id})">${s}</g>`; }
    out[name] = s;
  }
  slim(out, clamp(0.0036 * F.k, 0.5, 1.4)); if (!kept) draw(); const J = solved(q).J, px = (p) => cam.px(p).slice(0, 2), sl = px(J.shoulderL)[0] < px(J.shoulderR)[0] ? ["L", "R"] : ["R", "L"], hd = kept.at, grip = (S) => px(q.hands[S]?.target ?? J["wrist" + S]), tip = (S) => px(add(J["wrist" + S], mul(q.hands[S]?.aim ?? [0, -1, 0], P.handLen)));
  const at = { ...hd, handL: grip(sl[0]), handR: grip(sl[1]), tipL: tip(sl[0]), tipR: tip(sl[1]), shL: px(J.shoulderL)[0] < px(J.shoulderR)[0] ? px(J.shoulderL) : px(J.shoulderR), shR: px(J.shoulderL)[0] < px(J.shoulderR)[0] ? px(J.shoulderR) : px(J.shoulderL), elL: px(J["elbow" + sl[0]]), elR: px(J["elbow" + sl[1]]), hip: px(J.pelvis), chest: px(J.chest), k: F.k };
  return { out, at };
}
const done = (F, sets, more) => { const { out, at } = paint(F, sets), r = { back: "", front: "", hands: "", ...out }; Object.assign(at, more?.(at) ?? {}); return { ...r, all: r.back + r.front + r.hands, at }; };
// a whole arm lies in front: her head and plaits are drawn after it; two arms that cross get a layer each; everything lands in hands
const headTop = (F, sets, more) => { const { out, at } = paint(F, sets.back.includes("head") ? sets : { ...sets, top: ["head"] }), r = { back: "", front: "", ...out, hands: (out.front ?? "") + out.hands + (F.between?.(at) ?? "") + (out.top ?? "") }; r.front = ""; delete r.top; Object.assign(at, more?.(at) ?? {}); return { ...r, all: r.back + r.hands, at }; };
const FAR = { back: [], hands: ["body", "head", "L", "R"] };   // seen from behind: what he holds in front of him lies under all of him
const ALL = { back: ["body", "head", "L", "R"] }, HANDS = { back: ["body", "head"], hands: ["L", "R"] };
// where the quilt lies over somebody in bed: y = its edge below the head centre (hh), wide = how far it runs to the sides
const quiltOn = (F, y = 1.42, wide = 1.7) => { const { x, y: hy, k, roll = 0 } = F.H, r = roll * D * 0.5, P = [[-wide, 0.16], [-0.95, 0.03], [-0.5, -0.06], [0, -0.02], [0.5, -0.07], [0.95, 0.02], [wide, 0.13]]; return P.map(([u, v]) => { const a = u * k, b = (y + v) * k; return [R1(x + a * Math.cos(r) - b * Math.sin(r)), R1(hy + a * Math.sin(r) + b * Math.cos(r))]; }); };
const inBed = (F, y) => ({ quilt: quiltOn(F, y), bulge: [[R1(F.H.x), R1(F.H.y + 2.6 * F.k), R1(0.8 * F.k), R1(1.3 * F.k), 0.3]] });

// ---------- a hand alone, very big: mitten, thumb, the end of the sleeve
// ---------- bodies
const mergePose = (b, more) => ({ ...b, ...more, pose: { ...(b.pose ?? {}), ...(more.pose ?? {}) } });
const PROP = () => personOf("home").prop;
const flat = (P, x, z, pitch = 0, yaw = 12) => Object.fromEntries(["L", "R"].map((S) => [S, { ball: [sdOf(S) * x, 0, z + 0.47 * P.foot], planted: true, yaw: sdOf(S) * yaw, pitch }]));
const kneelOn = (th = 8, wide = 1.5) => { const K = kneelTall(PROP(), th, wide); return { pose: { root: K.root, legPoles: K.legPoles }, feet: K.feet }; };
const heels = (lean = 40, th = 72, wide = 1.8) => { const b = kneelOn(th, wide); return { ...b, pose: { ...b.pose, pitch: lean * 0.45, bend: lean * 0.55 } }; };   // sits on her heels, bent forward
const crouched = (lean = 34, h = 0.36) => { const P = PROP(), l = P.thigh + P.shin; return { pose: { root: [0, P.ankle + l * h, -0.13 * l], pitch: lean * 0.5, bend: lean * 0.5, legPole: [0.35, 0, 1] }, feet: flat(P, P.hw * 1.5, 0, 24) }; };
const floorSit = (lean = 12, reach_ = 0.62, sp = 1.5) => { const P = PROP(), l = P.thigh + P.shin; return { pose: { root: [0, 0.36, -reach_ * l], pitch: lean * 0.4, bend: lean * 0.6, legPole: [0.12, 0.6, 1] }, feet: flat(P, P.hw * sp, 0, 0, 8) }; };
const stoolSit = (hipY = 1.5, sp = 1.5) => { const P = PROP(); return { pose: { root: [0, hipY, 0], legPole: [0.25, 0.9, 0.7] }, feet: Object.fromEntries(["L", "R"].map((S) => [S, { ball: [sdOf(S) * P.hw * sp, 0, P.hip - P.knee + 0.4 * P.foot], planted: true, yaw: sdOf(S) * 8 }])) }; };
// ---------- the thing in her hands: a stick by its two ends
const V = PL.VIEWS, stick = (st, view, key = "broom") => { const q = st[key] ?? V[st.view ?? view]?.[key] ?? {}; return q.end ? { end: q.end, tips: q.tips } : null; };
const on = (b, u) => L2(b.end, b.tips, u), dirOf = (b) => { const d = [b.tips[0] - b.end[0], b.tips[1] - b.end[1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; };
const shift = (b, dx, dy) => ({ end: [b.end[0] + dx, b.end[1] + dy], tips: [b.tips[0] + dx, b.tips[1] + dy] });
const rnd = (b) => ({ end: b.end.map(R1), tips: b.tips.map(R1) }), xy = (p) => (Array.isArray(p) ? p : [p.x, p.y]);
// a fist round the stick: the fingers point across it (from = the side the arm comes from, -1 | 1)
const fist = (F, S, p, b, from, o = {}) => { const d = dirOf(b), n = [-d[1], d[0]], g = n[0] * -from >= 0 ? 1 : -1; return F.to(S, p, { z: 0.72, aim: [n[0] * g, n[1] * g - 0.12, 0.22], pose: "peHold", swing: 32, ...o }); };

// two knees drawn up under the dress, seen from the front: one cloth over both, stretched between them. In the same screen numbers as the head (F.H)
function kneesUp(F, nw) {
  const M = PE.M, { x, y } = F.H, k = F.k, t = F.t, C = nw ? { f: M.blue, d: M.blueD, l: M.blueL } : (() => { const c = cloths(F.st.dust ?? 0); return { f: c.f, d: c.d, l: c.l }; })(), br = Math.sin(t * 1.9) * 0.006, w = Math.max(3.4, 0.024 * k), P = ([u, v]) => [x + u * k, y + (v + br) * k], lt = F.st.light ?? 1;
  const O = [[-1.02, 2.1], [-0.96, 1.62], [-0.88, 1.22], [-0.74, 0.985], [-0.52, 0.9], [-0.32, 0.955], [-0.17, 1.12], [-0.02, 1.2], [0.13, 1.1], [0.28, 0.93], [0.5, 0.865], [0.72, 0.95], [0.87, 1.2], [0.94, 1.6], [1.0, 2.1]], sh = curve(O.map(P), [0, 14]);
  const half = (c, g) => F0(curve([[c + g * 0.02, 0.86], [c + g * 0.16, 1.02], [c + g * 0.17, 1.3], [c + g * 0.1, 1.7], [c + g * 0.12, 2.1], [c + g * 0.5, 2.1], [c + g * 0.46, 1.4], [c + g * 0.36, 1.0], [c + g * 0.2, 0.82]].map(P), [4, 5]), C.d, 0.72), lit = (c, g) => F0(curve([[c + g * 0.3, 1.12], [c + g * 0.18, 0.97], [c - g * 0.02, 0.925], [c + g * 0.02, 1.04], [c + g * 0.16, 1.2], [c + g * 0.24, 1.46]].map(P)), C.l, 0.8);
  let s = F0(curve([[-0.9, 1.06], [-0.6, 0.8], [-0.3, 0.86], [0, 1.1], [0.3, 0.8], [0.6, 0.76], [0.9, 1.04], [0.9, 1.4], [-0.9, 1.4]].map(P)), PE.E.vig, 0.3) + P2S(sh, C.f, w) + inside(sh, half(-0.52, -lt) + half(0.5, -lt) + lit(-0.52, lt) + lit(0.5, lt)
    + [[[-0.19, 1.1], [-0.1, 1.36], [-0.12, 1.7], [-0.2, 2.1]], [[0.15, 1.08], [0.08, 1.34], [0.1, 1.66], [0.18, 2.1]], [[-0.28, 1.02], [-0.02, 1.27], [0.24, 1.0]], [[-0.36, 1.2], [-0.02, 1.47], [0.34, 1.16]]].map((l, i) => brush(l.map(P), i < 2 ? [0.4, 0.07 * k, 0.05 * k, 0.03 * k] : [0.4, 0.045 * k, 0.4], C.d, 0.95)).join("")
    + [[[-0.8, 1.2], [-0.84, 1.5], [-0.8, 1.9]], [[0.79, 1.18], [0.82, 1.5], [0.78, 1.9]]].map((l) => brush(l.map(P), [0.4, w * 0.6, 0.4], INKC, 0.7)).join(""));
  const R = F.q.rim; if (R) { const L = R.side > 0 ? [[0.52, 0.885], [0.71, 0.97], [0.85, 1.21], [0.92, 1.6]] : [[-0.54, 0.92], [-0.725, 1.0], [-0.86, 1.23], [-0.94, 1.62]]; s += brush(L.map(P), [0.5, 0.03 * k, 0.026 * k, 0.5], R.col, 0.9); }
  return s;
}
// 25a: she kneels in the snow. The two knees and the torn dress round them stand still (screen numbers of BURY); only its top goes with her hips. Its upper edge lies under the sheepskin
function kneesDown(F, hip) {
  const c = F.P.colours, M = PE.M, k = F.k, w = 0.03 * k, hy = hip[1]; let hx = hip[0]; const mid = (a, b, v) => [lerp(a[0], b[0], v), lerp(a[1], b[1], v)], a = [hx - 150, hy - 60], b = [hx + 160, hy - 60], ka = [86, 1660], kb = [592, 1608];
  const hem = [[606, 1676], [566, 1668], [556, 1732], [508, 1704], [470, 1758], [432, 1716], [398, 1746], [368, 1722], [338, 1796], [292, 1758], [242, 1812], [200, 1764], [146, 1790], [118, 1740], [62, 1752]], sh = curve([a, mid(a, ka, 0.6), [ka[0] - 16, ka[1] + 6], ...hem.slice().reverse(), kb, [540, 1556], mid(b, [500, 1540], 0.5), b], [0, ...hem.map((_, i) => i + 3), hem.length + 6]);
  const L = (P, ws, col, op) => brush(P, ws, col, op), foot = curve([[92, 1650], [36, 1640], [-22, 1664], [-46, 1710], [-22, 1746], [52, 1752], [110, 1740]], []);
  let s = F0(curve([[-90, 1760], [40, 1716], [300, 1730], [560, 1660], [700, 1690], [640, 1770], [420, 1836], [120, 1846]]), PE.E.vig, 0.34);
  s += P2S(foot, mixC(M.rope, M.earthD, 0.5), w) + inside(foot, [[[-20, 1650], [4, 1700], [-6, 1750]], [[24, 1636], [44, 1690], [36, 1756]]].map((P) => L(P, [2, 0.03 * k, 2], INKC, 0.8)).join("") + F0(curve([[-60, 1722], [30, 1730], [120, 1716], [120, 1780], [-60, 1780]]), INKC, 0.35));
  s += P2S(sh, c.gown, w) + inside(sh,
    // shadow side: under the sheepskin, between the knees, the far flank, the rim on the snow
    F0(curve([[hx - 200, hy - 80], [hx + 220, hy - 80], [500, 1560], [420, 1590], [372, 1640], [300, 1600], [190, 1618], [80, 1650]]), c.gownD, 0.75) + F0(curve([[392, 1570], [352, 1640], [344, 1720], [322, 1810], [404, 1790], [414, 1720], [404, 1650]]), c.gownD, 0.95) + F0(curve([[60, 1640], [116, 1690], [130, 1800], [20, 1800]]), c.gownD, 0.8) + F0(curve([[600, 1590], [556, 1640], [548, 1690], [520, 1760], [640, 1740]]), c.gownD, 0.7)
    // the two knees push the cloth up: a lit top on each
    + F0(curve([[150, 1690], [196, 1642], [262, 1636], [312, 1672], [290, 1700], [226, 1688], [176, 1716]]), c.gownL, 0.9) + F0(curve([[420, 1640], [462, 1598], [520, 1598], [552, 1628], [520, 1650], [470, 1642], [434, 1668]]), c.gownL, 0.9)
    + [[[136, 1712], [150, 1750], [140, 1800]], [[318, 1690], [312, 1730], [326, 1790]], [[238, 1742], [246, 1772], [238, 1810]], [[486, 1690], [492, 1720], [484, 1760]]].map((P) => L(P, [1, 0.03 * k, 2], c.gownD)).join("")
    + [[[372, 1600], [356, 1660], [370, 1724]], [[132, 1700], [160, 1650], [214, 1626], [276, 1632], [326, 1668]], [[408, 1652], [440, 1606], [494, 1584], [548, 1600]]].map((P, i) => L(P, i ? [1, 0.016 * k, 0.02 * k, 0.014 * k, 1].slice(0, P.length) : [1, 0.026 * k, 3], INKC, 0.85)).join("")
    + F0(curve([[196, 1716], [236, 1706], [268, 1722], [252, 1748], [206, 1744]], [0, 1, 2, 3, 4]), M.earthD ?? c.gownD) + [[[190, 1712], [200, 1726]], [[232, 1700], [236, 1714]], [[272, 1718], [258, 1728]], [[250, 1752], [246, 1738]], [[206, 1750], [212, 1736]]].map((P) => L(P, [5, 5], c.gownL)).join(""));
  // the skirt of the sheepskin hangs from the rope over her hips and swings with them
  hx += 34; const fy = [84, 40, 96, 52, 104, 58, 92, 44, 86, 36], fur = curve([[hx - 96, hy - 176], [hx - 142, hy - 104], [hx - 170, hy - 30], ...fy.map((v, i) => [hx - 196 + i * 43, hy + v - 8]), [hx + 160, hy - 60], [hx + 118, hy - 176]], [0, ...fy.map((_, i) => i + 3), fy.length + 4]), tuft = []; for (let i = 0; i < 26; i++) { const a = PE.hash(i * 3.7 + 1), b = PE.hash(i * 1.9 + 5), X = hx - 160 + 320 * a, Y = hy - 120 + 160 * b, l = 16 + 14 * PE.hash(i + 9), q = (a - 0.5) * 14; tuft.push(brush([[X, Y], [X + q * 0.4, Y + l * 0.5], [X + q, Y + l]], [1.5, 5.5, 1], i % 4 ? c.furD ?? M.sheepD : c.furL ?? M.sheepL)); }
  s += F0(curve(fy.map((v, i) => [hx - 190 + i * 43, hy + v + 16]).concat([[hx + 150, hy - 60], [hx - 150, hy - 60]])), PE.E.vig, 0.3) + P2S(fur, c.fur ?? M.sheep, w) + inside(fur, F0(curve([[hx + 40, hy - 200], [hx + 64, hy - 40], [hx + 50, hy + 120], [hx + 240, hy + 120], [hx + 200, hy - 200]]), c.furD ?? M.sheepD, 0.45) + F0(curve([[hx - 170, hy - 200], [hx + 170, hy - 200], [hx + 150, hy - 116], [hx, hy - 104], [hx - 150, hy - 112]]), c.furD ?? M.sheepD, 0.6) + tuft.join(""));
  // snow the knees have pushed up lies on the hem
  for (const P of [[[88, 1800], [112, 1774], [150, 1796], [196, 1786], [232, 1816], [262, 1800], [290, 1822], [220, 1842], [130, 1834]], [[322, 1806], [352, 1778], [392, 1782], [424, 1750], [462, 1764], [486, 1786], [420, 1806], [360, 1820]], [[506, 1756], [534, 1726], [568, 1734], [600, 1706], [632, 1716], [596, 1748], [540, 1772]]]) { const d = curve(P); s += F0(d, M.snowL) + inside(d, F0(curve(P.map(([a, b]) => [a + 10, b + 20])), M.snowD, 0.55)); }
  const Rm = F.q.rim; if (Rm) s += L(Rm.side > 0 ? [[540, 1562], [582, 1590], [600, 1626], [600, 1664]] : [[ka[0] - 4, 1600], [ka[0] - 12, 1660], [66, 1740]], [1, 0.024 * k, 0.026 * k, 1], Rm.col, 0.9);
  return s;
}
// a field stone, broken to a point: flat faces, a light top, the side away from the light nearly dark
function fieldStone(x, y, r, rot, w) {
  const M = PE.M, co = Math.cos(rot * D), si = Math.sin(rot * D), T = (P) => P.map(([a, b]) => [x + (a * co - b * si) * r, y + (a * si + b * co) * r]), all = (P) => { const q = T(P); return "M" + q.map((p) => p.map(R1).join(" ")).join("L") + "Z"; }, g = mixC(M.stone, "#a9b0bd", 0.5), l = mixC(M.stone, "#e6ebf2", 0.78), d = mixC(M.stoneD, M.stone, 0.35), dd = mixC(M.stoneD, INKC, 0.25);
  const O = [[-0.98, -0.18], [-0.74, -0.8], [-0.22, -0.96], [0.12, -1.16], [0.66, -0.9], [1.04, -0.3], [0.8, 0.34], [0.46, 0.62], [0.16, 1.42], [-0.26, 0.86], [-0.7, 0.42]], out = all(O);
  return P2S(out, g, w * 1.05) + inside(out, F0(all([[-1.1, -0.15], [-0.74, -0.9], [-0.22, -1.1], [0.12, -1.3], [0.7, -1], [1.2, -0.3], [0.42, -0.44], [0.1, -0.24], [-0.42, -0.36]]), l) + F0(all([[1.2, -0.32], [0.42, -0.44], [0.1, -0.24], [0.26, 0.4], [0.16, 1.5], [1, 0.9]]), d) + F0(all([[0.26, 0.4], [0.16, 1.5], [0.5, 0.9], [0.9, 0.3], [0.62, 0.3]]), dd) + F0(all([[-0.72, 0.4], [-0.3, 0.34], [-0.02, 0.86], [0.16, 1.5], [-0.4, 1]]), mixC(g, d, 0.55))
    + brush(T([[-0.98, -0.18], [-0.42, -0.36], [0.1, -0.24], [0.42, -0.44], [1.02, -0.32]]), [2, w * 0.35, w * 0.45, w * 0.35, 2], INKC, 0.75) + brush(T([[0.1, -0.24], [0.26, 0.4], [0.16, 1.3]]), [w * 0.4, w * 0.4, 1], INKC, 0.65) + brush(T([[-0.6, -0.66], [-0.3, -0.72], [-0.12, -0.6], [0.1, -0.7]]), [1, w * 0.3, w * 0.25, 1], d, 0.8) + brush(T([[-0.56, 0.02], [-0.4, 0.12], [-0.34, 0.32]]), [1, w * 0.3, 1], d) + brush(T([[-0.2, 0.08], [-0.08, 0.2]]), [w * 0.3, 1], d));
}
const GIRL = {
  crouchHush(st) {   // she CROUCHES: head deep between the shoulders, both knees drawn up under the dress before her, elbows behind the knees (st.knees false = without)
    const u = st.u ?? 1, nw = V[st.view ?? "DOOR_A"] === V.DOOR_B, F = lay(st, "DOOR_A", { ...mergePose(crouched(26), {}), neckIn: 0.2, state: nw ? "new" : "home", yaw: 6, expr: "hush", breathAmp: 0.03 }), { x, y } = F.H, k = F.k, m = [x + 0.03 * k * Math.sign(F.H.yaw || 1), y + 0.36 * k + (1 - u) * 0.62 * k], A = F.scr(-1), B = F.scr(1);
    F.to(B, [m[0] + 0.1 * k, m[1] + 0.035 * k], { z: 0.62, aim: [-0.9, -0.42, 0.1], palm: [0, 0, -1], pose: "cover", swing: 30, elbow: [x + 0.62 * k, y + 1.24 * k, 0.95] }).to(A, [m[0] - 0.09 * k, m[1] - 0.01 * k], { z: 0.7, aim: [0.9, -0.44, 0.1], palm: [0, 0, -1], pose: "cover", swing: 30, elbow: [x - 0.64 * k, y + 1.22 * k, 0.95] });
    const r = done(F, { back: ["body", "head", B], front: [], hands: [B, A] }); if (st.knees === false) return r;
    const kn = kneesUp(F, nw), gap = `<path d="${PE.smoothPath([[x - 0.4 * k, y + 0.62 * k], [x + 0.4 * k, y + 0.62 * k], [x + 0.46 * k, y + 1.2 * k], [x - 0.46 * k, y + 1.2 * k]], true, 0.3)}" fill="${nw ? PE.M.blueD : cloths(F.st.dust ?? 0).d}"/>`;      // gap: dress behind the arms, so that no ground shows between arm and body
    return { ...r, back: gap + r.back, hands: r.hands + kn, all: gap + r.all + kn };
  },
  peek(st) { return done(lay(st, "TEETH", { yaw: 0, expr: "peek", covered: true, pose: { bend: 6 } }), ALL); },
  underTable(st) {
    const h = st.hand ?? 0, F = lay(st, "BOOK", { ...crouched(26), yaw: 14, expr: "peek", look: [0.6, -0.1] }), { x, y } = F.H, k = F.k, b = stick(st, "BOOK"), a = xy(st.a ?? on(b, 0.24)), A = F.scr(-1), B = F.scr(1), r = sm(0, 0.85, h), c = sm(0.72, 1, h), p0 = [x + 0.42 * k, y + 1.12 * k];
    F.to(A, [x - 0.02 * k, y + 1.12 * k], { z: 0.6, aim: [0.85, -0.45, 0.2], palm: [0, 0, -1], pose: "chest", swing: 30, elbow: [x - 0.62 * k, y + 1.62 * k, 0.4] });
    F.to(B, L2(p0, a, r), { z: lerp(0.6, 0.85, r), aim: L2([-0.6, -0.65, 0.2], [0.94, -0.3, 0.1], sm(0, 0.5, h)), palm: L2([0, 0, -1], [0.2, 0.2, -1], r), pose: "palm", to: "peHold", u: Math.max(c, 1 - sm(0, 0.35, h)), swing: 34 });
    return done(F, { back: ["body", "head"], hands: [A, B] }, () => ({ broom: rnd(b) }));
  },
  steal(st) {
    const u = clamp(st.u ?? 0), r = clamp(st.reach ?? 1), c = clamp(st.catch ?? 0), Vb = V.THEFT.broom, b = st.broom ? stick(st) : { end: L2(Vb.from.end, Vb.to.end, u), tips: [0, 1].map((i) => lerp(Vb.from.tips[i], Vb.to.tips[i], u) + (i ? -1 : 1) * 130 * Math.sin(Math.PI * u) * (i ? 0.25 : 1)) }, F = lay(st, "THEFT", { ...floorSit(30, 0.5, 2.6), yaw: 22, neckIn: 0.1, tilt: 0.16, expr: c > 0.3 ? "frozen" : "strain", look: [0.6, lerp(-0.2, 0.6, u)] }), k = F.k, A = F.scr(-1), B = F.scr(1), { x, y } = F.H;
    const pa = xy(st.a ?? on(b, lerp(0.22, 0.26, u))), pb = xy(st.b ?? on(b, lerp(0.42, 0.46, u))), g = sm(0.55, 1, r), rest = [[x - 0.05 * k, y + 1.35 * k], [x + 0.55 * k, y + 1.3 * k]], q = sm(0, 0.8, r);
    fist(F, A, L2(rest[0], pa, q), b, -1, { z: 0.8, pose: "palm", to: "peHold", u: g, swing: 30 });
    const d = dirOf(b), under = xy(st.under ?? on(b, 0.79)), n = [-d[1], d[0]], dn = n[1] > 0 ? n : [-n[0], -n[1]], cp = [under[0] + dn[0] * 0.27 * k * 0.9, under[1] + dn[1] * 0.27 * k * 0.9];
    if (c <= 0) fist(F, B, L2(rest[1], pb, q), b, 1, { z: 0.86, aim: [-0.3 - 0.4 * (1 - u), -0.62, 0.45], pose: "palm", to: "peHold", u: g, swing: 40 });
    else F.to(B, [lerp(pb[0], cp[0], c), lerp(pb[1], cp[1], c) + 0.12 * k * Math.sin(Math.PI * c)], { z: 0.7, aim: [0.96, lerp(-0.4, 0.12, c), 0.15], palm: [0, -1, 0.35], pose: "peHold", to: "palm", u: sm(0, 0.5, c), swing: 18, bend: 60 });
    return done(F, c > 0.12 ? { back: ["body", "head", B], hands: [A] } : { back: ["body", "head"], hands: [B, A] }, () => ({ broom: rnd(b), catch: cp.map(R1) }));
  },
  uncovered(st) {
    const u = clamp(st.u ?? 1), k0 = headOf(st, "DRAG"), F = lay({ ...st, dy: (st.dy ?? 0) + 0.3 * u * k0.k }, "DRAG", { ...crouched(26 + 26 * u, 0.33), yaw: 18, expr: "exposed", look: [0.35, -0.85], dust: 0.8 }), k = F.k, { x, y } = F.H, b = stick(st, "") ?? { end: [x - 1.2 * k, y + lerp(1.0, 1.3, u) * k], tips: [x + 1.75 * k, y + lerp(0.72, 1.16, u) * k] }, A = F.scr(-1), B = F.scr(1);
    fist(F, A, xy(st.a ?? on(b, 0.3)), b, -1, { z: 0.85, aim: [0.35, 0.75, 0.3], swing: 44, elbow: [x - 0.95 * k, y + 1.0 * k, 0.2] }); fist(F, B, xy(st.b ?? on(b, 0.56)), b, 1, { z: 0.85, aim: [-0.35, 0.75, 0.3], swing: 44, elbow: [x + 0.95 * k, y + 0.95 * k, 0.2] });
    return done(F, { back: ["body", "head"], hands: [A, B] }, () => ({ broom: rnd(b) }));
  },
  bedSide(st) {
    const u = clamp(st.u ?? 0), w = clamp(st.wait ?? 0), F = lay({ ...st, head: { ...(st.head ?? {}), pitch: (st.head?.pitch ?? 6) + 10 * w }, dy: (st.dy ?? 0) + 14 * w }, "DAWN", { ...kneelOn(38, 1.4), yaw: 68, expr: { from: "mama", to: "empty", u: w }, look: [0.7, 0.55], dust: 0.6, pose: { ...kneelOn(38, 1.4).pose, pitch: 7 + 3 * w, bend: 8 + 6 * w } }), k = F.k, { x, y } = F.H, A = F.scr(-1), B = F.scr(1), p = L2(xy(st.from ?? [x + 0.74 * k, y + 1.14 * k]), xy(st.to ?? [x + 1.1 * k, y + 1.1 * k]), u);
    F.to(B, [x + 0.5 * k, y + 1.12 * k], { z: -0.05, aim: [1, 0.1, 0.1], palm: [0, 1, 0], pose: "rest", swing: 20 }).to(A, [p[0], p[1] - 0.05 * k * Math.sin(Math.PI * u)], { z: 0.5, aim: [1, 0.14, 0.1], palm: [0, 1, 0.3], pose: "rest", swing: 26 });
    return done(F, { back: ["body", "head"], hands: [B, A] });
  },
  throwFire(st) {
    const u = clamp(st.u ?? 0), F = lay(st, "FIRE", { ...heels(30, 66), yaw: 0, expr: u < 0.35 ? "dare" : { from: "dare", to: "hollow", u: sm(0.5, 0.9, u) }, look: [0, 0.8], dust: 0.5 }), k = F.k, { x, y } = F.H, b = stick({ broom: st.broom }, "") ?? { end: [x - 1.05 * k, y + 1.5 * k], tips: [x + 1.6 * k, y + 1.0 * k] }, go = sm(0.3, 0.42, u), dn = sm(0.55, 1, u), A = F.scr(-1), B = F.scr(1);
    for (const [S, s, g] of [[A, -1, 0.26], [B, 1, 0.5]]) { const p = xy(st[s < 0 ? "a" : "b"] ?? on(b, g)), o = [p[0] + s * 0.16 * k * go, p[1] + 0.12 * k * go]; F.to(S, L2(o, [x + s * 0.5 * k, y + 1.62 * k], dn), { z: lerp(0.9, 0.45, dn), aim: [-s * lerp(0.2, 0.15, dn), lerp(-0.55, 0.9, Math.max(go * 0.75, dn)), 0.6], palm: [0, 0.8, 0.5], pose: "peHold", to: "palm", u: go * (1 - 0.6 * dn), swing: 34 }); }
    const r = done(F, { back: ["body", "head"], hands: [A, B] }, () => ({ broom: rnd(b) })), cp = uid("tf"); r.back = `<clipPath id="${cp}"><rect x="-2000" y="-2000" width="6000" height="${2000 + (st.cut ?? V.FIRE.pit.y + 50)}"/></clipPath><g clip-path="url(#${cp})">${r.back}</g>`; r.all = r.back + r.hands; return r;   // she kneels behind the pit: nothing of her below it
  },
  trudge(st) {
    const P = V.BIRCH.path, u = clamp(st.u ?? 0), n = st.steps ?? 5, stop = clamp(st.stop ?? 0), ph = u * n, k = st.head?.k ?? lerp(P.k0, P.k1, u), foot = L2(P.from, P.to, u), deep = st.deep ?? 0.62, wv = Math.cos(ph * Math.PI * 2), sd2 = Math.sin(ph * Math.PI), live = 1 - stop, pr = personOf("wild").prop;
    const bob = 0.05 * wv * live, legs = Object.fromEntries(["L", "R"].map((S) => { const q = (((ph / 2 + (S === "L" ? 0 : 0.5)) % 1) + 1) % 1, sw = q > 0.55 ? (q - 0.55) / 0.45 : 0, z = q > 0.55 ? lerp(-0.42, 0.42, sm(0, 1, sw)) : lerp(0.42, -0.42, q / 0.55); return [S, { ball: [sdOf(S) * pr.hw * 1.25, (0.5 * Math.sin(Math.PI * sw)) * live, z * live + 0.1], pitch: 26 * Math.sin(Math.PI * sw) * live, planted: sw <= 0, yaw: sdOf(S) * 6 }]; }));
    const hy = foot[1] + (deep - pr.head - 0.0 + bob) * k, hd = { ...(st.head ?? {}), x: st.head?.x ?? foot[0] + 0.07 * sd2 * live * k, y: st.head?.y ?? hy, k, yaw: 180 - (st.headTurn ?? 0) + (st.head?.yaw ?? 0), pitch: 0, roll: 3 * sd2 * live };
    const F = lay({ ...st, head: hd }, "BIRCH", { state: "wild", yaw: 180, expr: "walk", stance: 0.2, tilt: 0.1, pose: { pitch: 9, bend: 9, side: 5 * sd2 * live, twist: 5 * sd2 * live, roll: 4 * sd2 * live, root: [0, pr.hip - 0.09 + bob, 0] }, feet: legs, jerk: 0 }), A = F.scr(-1), B = F.scr(1), j = F.px(F.J()["shoulder" + B]), Aj = F.px(F.J()["shoulder" + A]);
    const sway = 2.5 * sd2 * live * D, a0 = -62 * D + sway, l = (st.l ?? 3.3) * k, c = [j[0] - 0.02 * k, j[1] - 0.12 * k], b = { end: [c[0] - Math.cos(a0) * l * 0.42, c[1] - Math.sin(a0) * l * 0.42], tips: [c[0] + Math.cos(a0) * l * 0.58, c[1] + Math.sin(a0) * l * 0.58] };
    F.to(B, [j[0] + 0.02 * k, j[1] + 0.5 * k], { z: -1.0, aim: [-0.5, -0.8, -0.3], pose: "peHold", swing: 30 }).to(A, [Aj[0] - 0.3 * k, Aj[1] + (1.36 + 0.05 * sd2) * k], { z: 0.1 - 0.35 * sd2 * live, aim: [-0.2, 1, 0], pose: "relax", pole: [0.7, 0, -0.7] });
    F.q.hands[B].back = true; const r = done(F, ALL), sy = foot[1], sx = foot[0], id = uid("tr"), cp = uid("tc"), w = 1.0 * k, edge = Array.from({ length: 9 }, (_, i) => `L${R1(sx + w * (1 - i / 4))} ${R1(sy + (i % 2 ? 0.05 : -0.03) * k - 0.06 * k * Math.sin(i / 8 * Math.PI))}`).join("");
    r.back = `<clipPath id="${cp}"><path d="M${R1(sx - 6 * k)} ${R1(sy - 9 * k)}H${R1(sx + 6 * k)}V${R1(sy)}${edge}L${R1(sx - 6 * k)} ${R1(sy)}Z"/></clipPath><g clip-path="url(#${cp})"><g id="${id}">${r.back}</g></g>`;
    // the lower half of the handle lies before her chest: seen from behind, her back covers it again
    const cf = uid("tf"), S0 = [c[0] - 0.2 * k, c[1] - 0.02 * k]; r.front = `<clipPath id="${cf}"><path d="M${R1(S0[0] - 3 * k)} ${R1(S0[1] + 0.02 * k)}L${R1(S0[0])} ${R1(S0[1])}L${R1(c[0] + 0.12 * k)} ${R1(c[1] + 0.05 * k)}L${R1(c[0] + 0.9 * k)} ${R1(c[1] + 0.5 * k)}V${R1(sy)}H${R1(S0[0] - 3 * k)}Z"/></clipPath><g clip-path="url(#${cf})"><g opacity=".999"><use href="#${id}"/></g></g>`;   /* .999 = one flat layer first, then the cut: no hairline */
    r.all = r.back + r.front; Object.assign(r.at, { broom: rnd(b), snow: { x: R1(sx), y: R1(sy), w: R1(0.9 * k) }, step: ph }); return r;
  },
  sitBirds(st) {
    const u = clamp(st.u ?? 1), F = lay({ ...st, head: { ...(st.head ?? {}), pitch: (st.head?.pitch ?? 0) + lerp(8, -16, u), roll: (st.head?.roll ?? 0) + 5 * u } }, "ROCK", { ...floorSit(14 - 10 * u), state: "wild", yaw: 16, expr: { from: "walk", to: "laugh", u }, look: [0.25, lerp(0.7, -1, u)], jerk: 1 - 0.6 * u, tilt: 0.2 }), k = F.k, { x, y } = F.H, J = F.J(), lift = sm(0.2, 1, u);
    for (const s of [-1, 1]) { const S = F.scr(s), kn = F.px(J["knee" + S]); if (s < 0) F.to(S, [kn[0] - 0.02 * k, kn[1] - 0.06 * k], { z: 0.8, aim: [0.3, 0.75, 0.5], palm: [0, 1, 0], pose: "rest", swing: 40 }); else F.to(S, L2([kn[0] + 0.02 * k, kn[1] - 0.06 * k], [x + 0.95 * k, y + 0.55 * k], lift), { z: 0.7, aim: L2([-0.3, 0.75, 0.5], [0.45, -0.9, 0.1], lift), palm: L2([0, 1, 0], [-0.7, 0, 0.6], lift), pose: "rest", to: "palm", u: lift, swing: 40 }); }
    return done(F, HANDS);
  },
  profileCluck(st) {
    const F = lay(st, "MOON", { state: "wild", yaw: 58, expr: "cluck", look: [0.6, 0.25], jerk: 1, covered: true, pose: { bend: 5 + 3 * (st.cluck ?? 0) } }), k = F.k, { x, y } = F.H, A = F.scr(-1), B = F.scr(1); F.to(B, [x + 0.3 * k, y + 2.5 * k], { z: 0.1, aim: [0.1, 1, 0], pose: "relax", swing: 24 }).to(A, [x - 0.06 * k, y + 2.55 * k], { z: 0.5, aim: [0.1, 1, 0.1], pose: "relax", swing: 24 });   /* the arms hang: her hands are under the frame, nothing pulls the eye from the beak */ return done(F, HANDS);
  },
  sweepOut(st) {
    const q = V.SWEEP.broom, tu = st.turn ?? 1, s = clamp(st.sweep ?? 0), l = q.l, floor = q.floorY, back = sm(0, 0.18, s), go = clamp((s - 0.18) / 0.52), hit = go * go * (3 - 2 * go), out = sm(0.7, 1, s);
    let b, gr; const T = turnBroom(tu, { ...q, hold: [0.42, 0.62] });
    if (s <= 0) { b = { ...T.pose }; gr = T.grips.map(xy); } else { const tx = q.mid[0] + 0.12 * l * back - 0.86 * l * hit - 0.06 * l * out, ty = floor - 0.012 * l - 0.05 * l * back * (1 - hit) + 0.0 - 0.07 * l * out, ex = q.mid[0] + 0.02 * l * hit, ey = ty - Math.sqrt(Math.max(0, l * l - (tx - ex) ** 2)); b = { end: [ex, ey], tips: [tx, ty], l }; gr = [on(b, 0.42), on(b, 0.62)]; }
    const F = lay({ ...st, dx: (st.dx ?? 0) - 40 * hit * (1 - 0.4 * out) }, "SWEEP", { state: "wild", yaw: lerp(12, -16, hit), expr: "happySweep", look: [lerp(0.7, -0.6, hit), 0.7], stance: 0.3, pose: { pitch: 4 + 4 * hit, bend: 7 + 6 * hit, side: lerp(4, -7, hit), twist: lerp(8, -14, hit) } }), A = F.scr(-1), B = F.scr(1), [g0, g1] = st.a ? [xy(st.a), xy(st.b)] : gr;
    const top = g0[1] < g1[1] ? g0 : g1, low = g0[1] < g1[1] ? g1 : g0, left = g0[0] < g1[0] - 60 ? g0 : g1[0] < g0[0] - 60 ? g1 : top; const other = left === g0 ? g1 : g0; void low;
    fist(F, A, left, b, -1, { z: 0.85, swing: 34 }); fist(F, B, other, b, 1, { z: 0.8, swing: 30 });
    const r = done(F, { back: ["body", "head"], hands: [B, A] }, () => ({ broom: { ...b, end: b.end.map(R1), tips: b.tips.map(R1) }, fan: b.tips.map(R1) })), cp = uid("so"); r.back = `<clipPath id="${cp}"><rect x="-2000" y="-2000" width="6000" height="${2000 + (st.cut ?? V.SWEEP.wall.yFoot)}"/></clipPath><g clip-path="url(#${cp})">${r.back}</g>`; r.all = r.back + r.hands; return r;   // she stands in the hollow behind the snow wall: nothing of her below its foot
  },
  stepWait(st) {
    const u = clamp(st.u ?? 0), H = headOf(st, "STILL"), pr = PROP(), k = H.k, F = lay({ ...st, dx: (st.dx ?? 0) - 0.06 * k * Math.sin(Math.PI * u), dy: (st.dy ?? 0) + 0.03 * k * Math.sin(Math.PI * u * 2) }, "STILL", { state: "wild", yaw: 8, expr: "wait", look: [0, 0.75], jerk: 0.6, pose: { bend: 5, pitch: 3 }, feet: { L: { ball: [pr.hw * 1.2, 0.2 * Math.sin(Math.PI * u), lerp(0, 0.55, sm(0, 1, u)) + 0.24], planted: u <= 0 || u >= 1, yaw: 9 }, R: { ball: [-pr.hw * 1.2, 0, 0.1], planted: true, yaw: -9 } } }), { x, y } = F.H, S = F.scr(1), O = F.scr(-1), l = (st.l ?? 3.3) * k, b = stick(st, "") ?? { end: [x + 0.92 * k, y + 4.42 * k], tips: [x + 1.05 * k, y + 4.42 * k - l] };
    fist(F, S, xy(st.a ?? on(b, clamp((b.end[1] - (y + 1.75 * k)) / (b.end[1] - b.tips[1]), 0.2, 0.62))), b, -1, { z: 0.5, aim: [0.75, -0.3, 0.45], swing: 30 }); F.to(O, [x - 0.78 * k, y + 2.12 * k], { z: 0.1, aim: [-0.25, 1, 0.1], pose: "relax", pole: [0.8, 0, -0.6] });
    return done(F, { back: ["body", "head", O], hands: [S] }, () => ({ broom: rnd(b) }));
  },
  eyesTwigs(st) { return done(lay(st, "TWIGS", { state: "wild", yaw: 0, expr: "understand", look: [0, 0.4], covered: true, pose: { bend: 5 } }), ALL); },
  dig(st) {
    const u = clamp(st.u ?? 1), h = xy(st.hole ?? V.BURY.hole), F = lay({ ...st, dy: (st.dy ?? 0) + 0.16 * u * 330 }, "BURY", { ...kneelOn(24, 1.6), state: "wild", yaw: 34, expr: "dig", look: [0.4, 0.9], jerk: 0.5, pose: { ...kneelOn(24, 1.6).pose, pitch: 12 + 9 * u, bend: 15 + 13 * u } }), k = F.k, { x, y } = F.H, r = 0.37 * k, up = [x + 0.5 * k, y + 1.0 * k], p = L2(up, [lerp(up[0], h[0], 0.92), h[1] - 0.28 * k], u), A = F.scr(-1), B = F.scr(1);
    F.to(B, [p[0] + 0.86 * r, p[1] + 0.06 * r], { z: 0.6, aim: [-0.62, 0.7, 0.3], palm: [-1, 0, 0], pose: "hold", swing: 40, elbow: [x + lerp(1.5, 1.7, u) * k, y + lerp(1.15, 1.3, u) * k, 0.1] }).to(A, [p[0] - 0.78 * r, p[1] - 0.02 * r], { z: 0.82, aim: [0.45, 0.8, 0.3], palm: [1, 0, 0], pose: "hold", swing: 40 });
    F.lap = true; const R = done(F, { back: ["body", "head"], hands: [B, A] }, () => ({ stone: { x: R1(p[0]), y: R1(p[1] + 0.2 * r), r: R1(r) } }));
    R.back = kneesDown(F, R.at.hip) + R.back + (st.stone === false ? "" : fieldStone(p[0], p[1] + 0.2 * r, r, -4 + 10 * u, 0.028 * k)); R.all = R.back + R.front + R.hands; return R;
  },
  lifted(st) {
    const t = st.t ?? 0, kk = clamp(st.kick ?? 1), pr = PROP(), H = { ...V.BURY.lift.girl, ...(st.head ?? {}) }, w = t * 7.5, leg = (S, f) => ({ ball: [sdOf(S) * pr.hw * 1.7, 0.24 + 0.27 * kk * (1 + Math.sin(w + f)), 0.04 + 0.14 * kk * Math.sin(w + f)], pitch: 30, planted: false, yaw: sdOf(S) * 14 }), F = lay({ ...st, head: H }, "BURY", { state: "wild", yaw: 6 + 5 * Math.sin(w * 0.5) * kk, expr: { name: "exposed", mo: 0.09 }, look: [-0.2, 0.9], jerk: 0.4, pose: { side: 4 * Math.sin(w * 0.5) * kk, pitch: -3, bend: 4 }, feet: { L: leg("L", 0), R: leg("R", 2.6) } }), k = F.k, { x, y } = F.H;
    for (const s of [-1, 1]) { const S = F.scr(s), a = Math.sin(w * 0.9 + s * 1.4) * kk; F.to(S, [x + s * (1.2 - 0.05 * a) * k, y + (1.5 + 0.22 * a) * k], { z: 0.75, aim: [s * 0.5, 0.8 + 0.3 * a, 0.3], palm: [0, 0.9, 0.2], pose: "palm", swing: 76 }); }
    const J = F.J(), cx = F.px(J.chest), side = Math.atan2(F.px(J.pelvis)[0] - cx[0], F.px(J.pelvis)[1] - cx[1]);
    return done(F, { back: ["body", "head"], hands: ["L*", "R*"] }, (at) => { const m = [(at.shL[0] + at.shR[0]) / 2, (at.shL[1] + at.shR[1]) / 2 + 0.42 * k]; return { pits: [-1, 1].map((s) => [R1(m[0] + s * 0.4 * k + 0.42 * k * Math.sin(side)), R1(m[1] + s * 0.4 * k * -Math.sin(side))]) }; });
  },
  getBundle(st) {
    const u = clamp(st.u ?? 1), F = lay(st, "GIVE", { state: "wild", yaw: 24, expr: "stiff", look: [0.35, 0.85], jerk: 0.35, pose: { bend: 3 - 3 * u, pitch: -2 * u } }), k = F.k, { x, y } = F.H, b = stick(st, "GIVE", "bundle"), A = F.scr(-1), B = F.scr(1), g = sm(0.45, 1, u);
    F.to(B, L2([x + 0.62 * k, y + 1.95 * k], xy(st.b ?? on(b, 0.56)), g), { z: lerp(0.3, 0.9, g), aim: L2([0.1, 1, 0.1], [-0.75, -0.35, 0.3], g), palm: L2([-1, 0, 0], [0, 0, -1], g), pose: "relax", to: "chest", u: g, swing: 34 }).to(A, L2([x - 0.62 * k, y + 2.0 * k], xy(st.a ?? on(b, 0.36)), g), { z: lerp(0.3, 0.95, g), aim: L2([-0.1, 1, 0.1], [0.92, -0.2, 0.15], g), palm: L2([1, 0, 0], [0, 0, -1], g), pose: "relax", to: "chest", u: g, swing: 30 });
    return done(F, { back: ["body", "head"], hands: [B, A] }, () => ({ bundle: rnd(b) }));
  },
  tableSit(st) {
    const p = clamp(st.pull ?? 0), F = lay({ ...st, side: (st.side ?? 0) - 4 * p }, "FULL", { ...stoolSit(1.5), state: "new", yaw: 10 - 14 * p, expr: { from: "shy", to: "stiff", u: p }, look: [0.4 * p, 0.2], tilt: 0.16 }), k = F.k, { x, y } = F.H, b0 = stick(st, "FULL", "bundle"), b = { end: [b0.end[0] - 0.14 * k * p, b0.end[1]], tips: [b0.tips[0] - 0.24 * k * p, b0.tips[1] + 0.02 * k * p] }, A = F.scr(-1), B = F.scr(1);
    F.to(B, xy(st.b ?? on(b, lerp(0.5, 0.56, p))), { z: 0.95, aim: [lerp(-0.8, -0.95, p), -0.35, 0.2], palm: [0, 0, -1], pose: "chest", swing: 40, elbow: [x + 0.98 * k, y + 1.75 * k, 0.4] }); const lap = [x - 0.1 * k, y + 1.86 * k]; F.to(A, L2(lap, xy(st.a ?? on(b, 0.34)), sm(0.1, 1, p)), { z: 0.85, aim: L2([0.75, 0.35, 0.4], [0.95, -0.2, 0.2], p), palm: L2([0, 0.9, -0.4], [0, 0, -1], p), pose: "rest", to: "chest", u: p, swing: 28 });
    return done(F, { back: ["body", "head"], hands: [A, B] }, (at) => ({ bundle: rnd(b), seat: [at.hip[0], R1(at.hip[1] + 0.32 * k)] }));
  },
  asleep(st) {
    const s = clamp(st.slip ?? 1), F = lay(st, "KNOT", { state: "new", yaw: 12, expr: "sleep", covered: true, neckIn: 0.12, pose: { side: 6, bend: 2 } }), k = F.k, { x, y } = F.H, b = stick(st, "KNOT", "bundle"), A = F.scr(-1), B = F.scr(1), g = xy(st.b ?? on(b, 0.5));
    F.to(A, [x + 0.12 * k, y + 1.32 * k], { z: 0.5, aim: [0.95, 0.12, 0.1], palm: [0, 0.4, -1], pose: "rest", swing: 24, elbow: [x - 0.72 * k, y + 1.55 * k, 0.3] }).to(B, L2(g, [Math.min(x + 0.72 * k, g[0] - 0.06 * k), y + 1.2 * k], s), { z: 0.7, aim: [0.9, lerp(-0.1, 0.3, s), 0.2], palm: [0, 0.6, -0.6], pose: "chest", to: "relax", u: s, swing: 40 });
    return done(F, { back: ["body", "head", A], hands: [B + "*"] }, () => ({ bundle: rnd(b), fold: V.KNOT.foldY }));
  },
  wakeEmpty(st) {
    const u = clamp(st.u ?? 1), t = st.t ?? 0, f = st.feel ?? Math.sin(t * 5.2), up = sm(0.35, 1, u), F = lay({ ...st, dy: (st.dy ?? 0) + (1 - up) * 26 }, "EMPTY", { state: "new", yaw: 6, expr: { from: { from: "sleep", to: "wake", u: sm(0, 0.45, u) }, to: "search", u: sm(0.4, 0.9, u) }, look: [lerp(0, 0.4 * f, up), 0.8 * up], covered: true, neckIn: 0.12, pose: { bend: 3 + 5 * up } }), k = F.k, { x, y } = F.H, A = F.scr(-1), B = F.scr(1);
    F.to(A, [x - lerp(0.05, 0.42 - 0.12 * f, up) * k, y + lerp(1.2, 1.24, up) * k], { z: 0.62, aim: [lerp(0.9, 0.35, up), lerp(0.1, 0.75, up), 0.4], palm: [0, 0.9, -0.4], pose: "rest", to: "palm", u: up, swing: 34 }).to(B, [x + lerp(0.3, 0.66 + 0.16 * f, up) * k, y + (1.24 + 0.03 * f * up) * k], { z: 0.62, aim: [lerp(-0.8, 0.3, up), lerp(0.2, 0.8, up), 0.4], palm: [0, 0.9, -0.4], pose: "rest", to: "palm", u: up, swing: 36 });
    return done(F, HANDS, () => ({ fold: V.EMPTY.bedEdge }));
  },
  bigScream(st) {
    const u = clamp(st.u ?? 1), t = st.t ?? 0, L = clamp(st.loosen ?? 0), op = sm(0, 0.6, L), off = sm(0.6, 1, L), tr = Math.sin(t * 46) * 0.012 * u * (1 - off), F = lay({ ...st, dx: (st.dx ?? 0) + tr * 420, dy: (st.dy ?? 0) - 0.05 * u * 420 }, "SCREAM", { state: "new", yaw: 10, expr: { from: "search", to: "birdScream", u }, look: [0.7, -0.5], tilt: 0.1, breathAmp: 0.04, pose: { pitch: -3 * u + 8 * off, bend: 5 - 7 * u + 6 * off, side: -3 * u } }), k = F.k, { x, y } = F.H, b0 = st.broom ?? { end: [V.SCREAM.broom.end[0] + 30, V.SCREAM.broom.end[1] + 90], tips: [V.SCREAM.broom.tips[0] + 200, V.SCREAM.broom.tips[1] + 100] }, b = shift(b0, tr * 380, -0.03 * k * u), A = F.scr(-1), B = F.scr(1), pa = xy(st.a ?? on(b, 0.46)), pb = xy(st.b ?? on(b, 0.61));
    F.to(B, [pb[0] + (0.1 * op + 0.62 * off) * k, pb[1] - (0.02 * op + 0.14 * off) * k], { z: 1.0, aim: L2([-0.9, -0.32, 0.25], [0.55, -0.75, 0.3], sm(0.2, 1, L)), palm: [0, 0, -1], pose: "peHold", to: "palm", u: op, swing: 40, bend: 70, elbow: [x + 1.05 * k, y + 1.7 * k, 0.4] }).to(A, [pa[0] + (0.04 * op + 0.52 * off) * k, pa[1] - 0.1 * off * k], { z: 0.95, aim: L2([0.95, -0.2, 0.2], [0.85, -0.5, 0.2], L), palm: [0, 0, -1], pose: "peHold", to: "palm", u: sm(0.15, 0.6, L), swing: 34, elbow: [x - 0.62 * k, y + 1.95 * k, 0.4] });
    return done(F, { back: ["body", "head"], hands: [B, A] }, () => ({ broom: rnd(b) }));
  },
  stand(st) { const h = clamp(st.hold ?? 0), F = lay({ view: "STILL", ...st }, "STILL", { expr: "calm", pose: { bend: 2 } }), k = F.k, { x, y } = F.H; if (h > 0) for (const s of [1, -1]) F.to(F.scr(s), L2([x + s * 0.66 * k, y + 2.1 * k], [x + s * 0.12 * k, y + (s > 0 ? 1.36 : 1.2) * k], h), { z: 0.6, aim: L2([0, 1, 0.1], [-s * 0.7, -0.6, 0.2], h), palm: [0, 0, -1], pose: "relax", to: "fist", u: h, swing: 28 }); return done(F, h > 0 ? HANDS : ALL); },
};

// ============================== drawn by hand: what the base camera cannot see ==============================
const INKC = PE.INK, P2S = (d, f, w, x = "") => `<path d="${d}" fill="${f}" stroke="${INKC}" stroke-width="${R1(w)}" stroke-linejoin="round"${x}/>`, F0 = (d, f, op = 1) => `<path d="${d}" fill="${f}"${op < 1 ? ` opacity="${op}"` : ""}/>`, inside = (d, s) => { const id = uid("g"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
const cloths = (dust) => { const M = PE.M, z = (c, a = 0.42) => mixC(c, M.ash, dust * a); return { f: z(M.dress), d: z(M.dressD), l: z(M.dressL), belt: z(M.belt), skin: { f: z(M.skin, 0.3), s: z(M.skinS, 0.3), l: z(M.skinL, 0.3) }, hair: z(M.hair, 0.56), hairS: z(M.hairS, 0.5), hairL: z(M.hairL, 0.5), li: mixC(z(M.dressD), INKC, 0.4) }; };
// her short braid along a line of points that lies on the ground
function flatBraid(L, w, k, C, n = 5) { const at = (u) => { const x = clamp(u) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)); return L2(L[i], L[i + 1], x - i); }, lw = Math.max(3, 0.022 * k); let s = ""; const e = at(0.8), t = at(1), an = Math.atan2(t[1] - e[1], t[0] - e[0]), Q = (a, b, o, g) => [o[0] + Math.cos(g) * a - Math.sin(g) * b, o[1] + Math.sin(g) * a + Math.cos(g) * b], l = Math.hypot(t[0] - e[0], t[1] - e[1]);
  s += P2S(curve([Q(0, -w * 0.4, e, an), Q(l * 0.45, -w * 0.7, e, an), Q(l * 1.1, 0.1 * w, e, an), Q(l * 0.5, w * 0.66, e, an), Q(0, w * 0.4, e, an)], [0, 2, 4]), C.hair, lw);
  for (let j = n - 1; j >= 0; j--) { const u = (j + 0.5) / n * 0.78, o = at(u), a = at(u - 0.05), b = at(u + 0.05), g = Math.atan2(b[1] - a[1], b[0] - a[0]), z = j % 2 ? 1 : -1, h = w * (1 - 0.15 * u); s += P2S(curve([[-0.8, -0.5], [0.05, -0.95], [0.85, -0.3], [0.95, 0.5], [0.2, 0.92], [-0.5, 0.4]].map(([p, q]) => Q(p * h, q * z * h, o, g))), C.hair, lw) + F0(curve([[0.8, -0.1], [0.85, 0.42], [0.2, 0.8], [-0.35, 0.36], [0.25, 0.3]].map(([p, q]) => Q(p * h, q * z * h, o, g))), C.hairS, 0.55); }
  return s + P2S(curve([Q(-w * 0.28, -w * 0.62, e, an), Q(w * 0.3, -w * 0.6, e, an), Q(w * 0.3, w * 0.6, e, an), Q(-w * 0.28, w * 0.62, e, an)]), C.belt, lw); }
const limb = (from, elbow, to, k, C, o = {}) => { const fdir = Math.atan2(to[1] - elbow[1], to[0] - elbow[0]) / D, s = o.side ?? 1, a = o.ang ?? fdir, len_ = (o.len ?? 0.44), H = handArt(o.hand ?? "rest", { x: to[0], y: to[1], ang: s > 0 ? a : a - 180, side: s, k, len: len_, skin: C.skin, fdir, to: o.to, u: o.u }), A = armArt({ from, elbow, to, k, widths: o.widths ?? [0.19, 0.19, 0.18, 0.168], cloth: { f: C.f, d: C.d, l: C.l }, cuff: 0.07, root: o.root ?? null }), own = `girl.${o.S ?? "R"}`;
  logArm({ owner: own, shoulder: from, elbow, wrist: to, k: 1, headH: k, headW: 0.8 * k, handLen: len_ * k, sleeveW: 0.38 * k, cuff: to, glove: to, side: true, midX: from[0], fore: 0.9, holding: true }); logHand({ owner: own, wrist: H.at.wrist, tip: H.at.tip, grip: H.at.grip, pose: o.hand ?? "rest", headH: k, big: true }); return { svg: H.svg + A.svg, at: H.at }; };
// a bare foot seen from above or from its sole: heel, ball, five short toes as ONE scalloped edge
const footFlat = ([x, y], ang, L, side, C, k, sole = false) => { const c = Math.cos(ang * D), s = Math.sin(ang * D), Q = ([u, v]) => [x + (c * u - s * v * side) * L, y + (s * u + c * v * side) * L], O = [[-0.02, -0.16], [0.24, -0.15], [0.52, -0.2], [0.76, -0.25], [0.9, -0.25], [1.03, -0.17], [1.0, -0.08], [1.0, 0.0], [0.955, 0.05], [0.94, 0.11], [0.89, 0.15], [0.86, 0.2], [0.74, 0.24], [0.5, 0.2], [0.26, 0.15], [0.0, 0.17], [-0.12, 0]], d = curve(O.map(Q), [6, 8, 10]), w = Math.max(3.4, 0.026 * k);
  return P2S(d, C.skin.f, w) + inside(d, F0(curve([[0.05, 0.3], [0.1, 0.06], [0.5, 0.08], [0.8, 0.13], [1.1, 0.3], [0.5, 0.5]].map(Q), [0, 4]), C.skin.s, 0.55) + (sole ? F0(curve([[0.0, -0.1], [0.16, 0], [0.02, 0.1], [-0.08, 0]].map(Q)), C.skin.l, 0.8) + F0(curve([[0.62, -0.16], [0.82, -0.12], [0.76, 0.12], [0.6, 0.1]].map(Q)), C.skin.l, 0.8) : "")) + [[1.0, -0.08], [0.955, 0.05], [0.89, 0.15]].map(([u, v]) => brush([Q([u, v]), Q([u - 0.1, v * 0.9])], [w * 0.75, 0.4], INKC)).join(""); };
// shot 13: her place in the picture (key-i4) and the way of the right tooth past her (track, v0 .. v1 in k from her head's centre; len = length of the strand it takes along)
export const FLAT = { x: 520, y: 1030, k: 158, track: 1.367, v0: -0.5, v1: 0.95, len: 1.84 };
const stickOf = (bp, t) => TL.broom(bp, { t, rim: -1, rimCol: PE.M.rimW }).handle;
const dusty = (L, P, k, M, dust) => L.map(([u, v, a, b], i) => { const c = mixC(M.ash, M.dress, 0.3), N = 13, rag = (z) => curve(Array.from({ length: N }, (_, j) => { const g = j / N * 6.283, q = z * (0.78 + 0.34 * PE.hash(j * 3.1 + i * 7.7 + u + z * 5)); return P([u + Math.cos(g) * a * 1.15 * q, v + Math.sin(g) * b * 1.15 * q]); })); return F0(rag(1), c, 0.34 * dust) + F0(rag(0.62), M.ash, 0.36 * dust) + Array.from({ length: 7 }, (_, j) => { const g = PE.hash(j * 1.7 + i * 5.3) * 6.283, q = 1.15 + 0.5 * PE.hash(j * 2.3 + i * 9.1 + 5), z = 0.012 + 0.018 * PE.hash(j * 4.1 + i * 3.7 + 9); return F0(curve([[-z, 0], [0, -z * 0.8], [z, 0.2 * z], [0.1 * z, z]].map(([x, y]) => P([u + Math.cos(g) * a * q + x, v + Math.sin(g) * b * q + y]))), M.ash, 0.6 * dust); }).join(""); }).join("");
// heel and ankle in one skin: no ring where shin and foot meet
const joint = ([x, y], a, L, l, dx, dy, k, C) => { const f = [Math.cos(a * D), Math.sin(a * D)], b = [-dx / l, -dy / l], q = (o, d, r) => [x + o[0] * d - o[1] * r, y + o[1] * d + o[0] * r]; return F0(curve([q(b, 0.2 * k, 0.07 * k), q(b, 0.2 * k, -0.07 * k), q(f, 0.17 * k, 0.062 * k), q(f, 0.19 * k, -0.062 * k)]), C.skin.f); };
const HAND = {
  // seen from straight above she lies on her side, drawn together (key-i4). Own units: u to the screen right, v down, 1 = k, 0 0 = head centre
  flatAbove(st) {
    const M = PE.M, dust = st.dust ?? 0.85, C = cloths(dust), k = st.head?.k ?? FLAT.k, hx = (st.head?.x ?? FLAT.x) + (st.dx ?? 0) + (st.shake ?? 0) * Math.sin((st.t ?? 0) * 58), hy = (st.head?.y ?? FLAT.y) + (st.dy ?? 0), t = st.t ?? 0, held = clamp(st.u ?? 1), br = Math.sin(t * 2.6) * (1 - held) * 0.03, w = Math.max(3.4, 0.026 * k), P = ([u, v]) => [hx + u * k, hy + v * k], Pb = ([u, v]) => P([u * (1 + br) - br * 0.2, v]);
    const lineU = (q) => [lerp(-0.86, 0.66, q), lerp(0.46, 1.9, q)], show = clamp(st.handle ?? 0.8), s0 = P(lineU(0.3 - 0.3 * show)), dirB = [0.726, 0.688], lB = 5.4 * k;   // the broom lies slantwise under her: the end behind her shoulder, a piece in the bend of her hip, where her lower hand holds it
    const outline = [[-0.3, 0.36], [-0.5, 0.62], [-0.64, 1.0], [-0.65, 1.4], [-0.72, 1.86], [-0.74, 2.3], [-0.5, 2.72], [-0.1, 2.9], [-0.05, 3.55], [0.2, 3.72], [0.45, 3.6], [0.6, 2.9], [0.92, 2.5], [0.9, 2.14], [0.6, 1.9], [0.62, 1.5], [0.84, 1.1], [0.8, 0.3], [0.4, -0.3], [0, -0.52], [-0.45, -0.3]];
    let s = [[0.17, -0.02, 0.2], [0.1, 0.0, 0.3], [0.045, 0.03, 0.42]].map(([a, q, op]) => F0(curve(outline.map(([u, v]) => P([u + a, v + q]))), PE.E.vig, op)).join("");
    // the white handle, cut off where she lies on it
    const e2 = P(lineU(1.03)), n2 = [-dirB[1] * 0.16 * k, dirB[0] * 0.16 * k], s1 = [s0[0] - dirB[0] * 0.2 * k, s0[1] - dirB[1] * 0.2 * k], cq = uid("g"), bp = { end: s0.map(R1), tips: [R1(s0[0] + dirB[0] * lB), R1(s0[1] + dirB[1] * lB)] };
    s += `<clipPath id="${cq}"><path d="M${[[s1, 1], [e2, 1], [e2, -1], [s1, -1]].map(([p, g]) => `${R1(p[0] + n2[0] * g)},${R1(p[1] + n2[1] * g)}`).join("L")}Z"/></clipPath><g clip-path="url(#${cq})">${brush([[s0[0] + 0.07 * k, s0[1] + 0.05 * k], [e2[0] + 0.07 * k, e2[1] + 0.05 * k]], [0.2 * k, 0.2 * k], PE.E.vig)}${stickOf(bp, t)}</g>`;
    // shins and feet: close together, one a little over the other
    for (const [kn, an, a, sd] of [[[0.74, 2.5], [0.2, 3.04], 98, 1], [[0.4, 2.52], [-0.12, 2.94], 114, 1]]) { const dx = an[0] - kn[0], dy = an[1] - kn[1], l = Math.hypot(dx, dy), nn = [-dy / l, dx / l], q = (o, r, f = 0) => P([o[0] + nn[0] * r + dx / l * f, o[1] + nn[1] * r + dy / l * f]), sh = curve([q(kn, 0.15), q(an, 0.1, -0.1), q(an, 0.1, 0.1), q(an, -0.1, 0.1), q(an, -0.1, -0.1), q(kn, -0.16)], [0, 5]);
      s += footFlat(P(an), a, 0.56 * k, sd, C, k) + P2S(sh, C.skin.f, w) + inside(sh, F0(curve([q(kn, -0.02), q(an, -0.02), q(an, -0.2, 0.1), q(kn, -0.25)], [0, 3]), C.skin.s, 0.6)) + joint(P(an), a, 0.56 * k, l, dx, dy, k, C); }
    // the hand under her, on the handle
    const lh = P(lineU(0.79)), low = limb(P([0.02, 1.2]), P([-0.12, 1.42]), [lh[0] - 0.2 * k, lh[1] - 0.05 * k], k, C, { S: "L", side: 1, ang: 14, hand: "peHold", len: 0.4 }); s += low.svg;
    // the skirt over her drawn-up knees
    const hemY = [[0.8, 2.62], [0.66, 2.66], [0.52, 2.78], [0.36, 2.71], [0.2, 2.83], [0.04, 2.75], [-0.12, 2.82], [-0.28, 2.7], [-0.46, 2.66]], sk = curve([[-0.6, 1.5], [-0.72, 1.82], [-0.77, 2.2], [-0.66, 2.5], ...hemY.slice().reverse(), [0.92, 2.42], [0.96, 2.18], [0.84, 1.94], [0.56, 1.74], [0.24, 1.62], [0.24, 1.5]].map(P), [4, 12]);
    s += P2S(sk, C.f, w) + inside(sk, F0(curve([[1, 2.2], [0.72, 2.26], [0.4, 2.32], [0.14, 2.24], [0.02, 2.4], [-0.1, 2.62], [-0.46, 2.6], [-0.6, 2.8], [0.2, 3.1], [1, 2.9]].map(P), [0, 6, 7, 8, 9]), C.d, 0.6) + F0(curve([[-0.66, 1.62], [-0.6, 1.95], [-0.68, 2.3], [-0.5, 2.24], [-0.42, 1.9], [-0.5, 1.6]].map(P)), C.l, 0.7) + F0(curve([[0.24, 1.8], [0.5, 1.98], [0.78, 2.16], [0.6, 2.16], [0.3, 2.04], [0.1, 1.9]].map(P)), C.l, 0.6)
      + [[[-0.3, 1.62], [-0.22, 1.98], [0.1, 2.18]], [[-0.42, 1.62], [-0.46, 2.1], [-0.36, 2.6]], [[-0.12, 1.62], [0.06, 1.9], [0.42, 2.14]], [[0.78, 2.3], [0.5, 2.5], [0.36, 2.84]], [[0.5, 2.36], [0.2, 2.5], [0.06, 2.86]], [[0.86, 2.44], [0.74, 2.56], [0.66, 2.76]]].map((l, i) => brush(l.map(P), [0.4, (i > 2 ? 0.045 : 0.06) * k, 0.6], C.d, 0.9)).join("") + brush([[-0.34, 1.62], [-0.28, 1.98], [0.02, 2.22]].map(P), [0.4, 0.026 * k, 0.4], C.li, 0.8) + brush([[0.8, 2.32], [0.53, 2.51], [0.4, 2.8]].map(P), [0.4, 0.022 * k, 0.4], C.li, 0.8)
      + dusty([[-0.42, 2.02, 0.2, 0.3], [0.46, 2.14, 0.24, 0.1], [0.02, 2.66, 0.2, 0.1]], P, k, M, dust));
    // back and shoulder
    const bd = curve([[-0.2, 0.34], [-0.4, 0.5], [-0.55, 0.78], [-0.65, 1.12], [-0.64, 1.42], [-0.62, 1.66], [0.26, 1.7], [0.3, 1.42], [0.34, 1.1], [0.28, 0.76], [0.12, 0.5]].map(Pb), [5, 6]);
    s += P2S(bd, C.f, w) + inside(bd, F0(curve([[0.04, 0.4], [-0.02, 0.8], [-0.12, 1.2], [-0.2, 1.7], [0.5, 1.8], [0.5, 0.5]].map(Pb), [0, 3, 4, 5]), C.d, 0.55) + F0(curve([[-0.36, 0.56], [-0.52, 0.9], [-0.58, 1.3], [-0.46, 1.3], [-0.38, 0.92], [-0.24, 0.62]].map(Pb)), C.l, 0.75) + brush([[-0.5, 1.52], [-0.28, 1.36], [-0.12, 1.14]].map(Pb), [0.5, 0.05 * k, 0.5], C.d, 0.9) + brush([[0.2, 1.56], [0.04, 1.42], [-0.02, 1.22]].map(Pb), [0.5, 0.04 * k, 0.5], C.li, 0.7) + dusty([[-0.36, 0.86, 0.14, 0.22], [-0.2, 1.3, 0.16, 0.1]], Pb, k, M, dust))
      + P2S(curve([[-0.66, 1.54], [-0.3, 1.63], [0.02, 1.65], [0.27, 1.58], [0.28, 1.72], [0, 1.79], [-0.32, 1.77], [-0.68, 1.68]].map(Pb), [0, 3, 4, 7]), C.belt, w * 0.9);
    const nk = curve([[-0.26, 0.28], [-0.32, 0.5], [-0.1, 0.62], [0.14, 0.6], [0.16, 0.36]].map(P)); s += P2S(nk, C.skin.s, w);
    // her plait lies on the floor, thrown up round her head: nobody who stands has hair like that
    const sway = 0, plait = flatBraid([[-0.32, 0.16], [-0.58, 0.1], [-0.74, -0.1], [-0.76, -0.38], [-0.62, -0.62 + sway]].map(P), 0.115 * k, k, C, 6); s += F0(curve([[-0.3, 0.3], [-0.6, 0.26], [-0.72, 0.02], [-0.66, -0.4], [-0.5, -0.7], [-0.6, -0.1], [-0.4, 0.06]].map(P)), PE.E.vig, 0.3) + plait;
    // one strand of hair in the way of the right tooth. strand 0 lies on the floor; 0 .. .7 the tooth takes it along (hook = where the tooth stands); .7 .. 1 it has slid out and settles
    const S = clamp(st.strand ?? 0), R0 = [0.16, -0.44], tug = sm(0.3, 0.7, S) * (1 - sm(0.7, 0.8, S)), hd = girlHead({ x: hx, y: hy, k, yaw: 44, pitch: 6, roll: 21 + 4 * tug + (st.head?.roll ?? 0), state: "home", dust, expr: st.expr ?? { name: "playDead", open: 1.18, mo: 0 }, look: st.look ?? [-0.12, -0.28], blink: st.blink ?? 0, talk: st.talk ?? 0, tear: st.tear, t: held > 0.5 ? 0 : t, seed: 3, light: st.light ?? -1, rim: st.rim === false ? null : st.rim });
    let hair = "", tip = null; { const hk = st.hook ? [(st.hook[0] - hx) / k, (st.hook[1] - hy) / k] : [FLAT.track, lerp(FLAT.v0, FLAT.v1, clamp(S / 0.7))], rest = [R0, [0.42, -0.66], [0.8, -0.68], [1.16, -0.56], [FLAT.track, -0.5], [1.62, -0.46], [1.88, -0.56]], out = [R0, [0.44, -0.6], [0.74, -0.52], [0.95, -0.28], [1.03, 0.02], [1.0, 0.3], [1.08, 0.5]], end = FLAT.len; let L;
      const taut = (h) => { const d = Math.hypot(h[0] - R0[0], h[1] - R0[1]), tl = Math.max(0.2, end - d), sg = 0.1 * clamp(tl / 0.5), q = clamp((h[1] - FLAT.v0) / 0.35); return [R0, [lerp(R0[0], h[0], 0.33), lerp(R0[1], h[1], 0.33) - 0.16 * (1 - q) - sg], [lerp(R0[0], h[0], 0.72), lerp(R0[1], h[1], 0.72) - 0.1 * (1 - q) + 0.02], [h[0] - 0.07, h[1] + 0.05], [h[0] + 0.1, h[1] + 0.05 - 0.02 * q], [h[0] + 0.1 + 0.36 * tl, h[1] - 0.55 * tl * q], [h[0] + 0.12 + 0.6 * tl, h[1] - 0.8 * tl * q - 0.05 * (1 - q)]]; };
      if (S <= 0) L = rest; else if (S < 0.7) { const a = sm(0, 0.08, S); L = taut(hk).map((q, i) => L2(rest[i], q, a)); } else { const a = sm(0.7, 1, S), z = taut([FLAT.track, FLAT.v1]); L = z.map((q, i) => { const p = L2(q, out[i], a); return [p[0] - 0.05 * Math.sin(a * Math.PI) * i / 6, p[1] + 0.07 * Math.sin(a * Math.PI * 2) * (1 - a) * i / 6]; }); }
      const off = (d) => L.map(([u, v], i) => P([u + d * 0.4 * (i / 6), v + d * (i === 3 || i === 4 ? 0.45 : 1)])), W0 = [0.06, 0.055, 0.05, 0.042, 0.036, 0.024, 0.004].map((v) => v * k); hair = brush(off(0.0).map(([a, b]) => [a + 5, b + 6]), W0.map((v) => v + 1), PE.E.vig, 0.4) + brush(off(0), W0.map((v) => v + w * 1.5), INKC) + brush(off(0), W0, C.hair) + brush(off(0.012), W0.map((v) => v * 0.4), C.hairS) + brush(off(-0.05), [w * 1.3, w * 1.2, w, w * 0.9, w * 0.8, w * 0.7, 0.4], INKC, 0.9) + brush(off(-0.05), [w * 0.7, w * 0.6, w * 0.5, w * 0.4, w * 0.4, w * 0.3, 0.2], C.hairL); tip = P(L[6]).map(R1); }
    // the upper arm lies bent before her face, the hand flat on the floor
    const up = limb(Pb([0.1, 0.9]), P([0.63, 1.16]), P([0.53, 0.71]), k, C, { S: "R", side: -1, ang: -126, hand: "rest", len: 0.42 });
    s += (st.noStrand ? "" : hair) + hd.front + F0(curve([[0.0, 0.7], [0.4, 1.1], [0.72, 1.26], [0.86, 0.9], [0.8, 0.4], [0.5, 0.6]].map(([u, v]) => P([u + 0.05, v + 0.05]))), PE.E.vig, 0.28) + up.svg;
    return { back: s, front: "", hands: "", all: s, at: { ...hd.at, k, broom: bp, handL: up.at.grip, handR: low.at.grip, strandTip: tip, handleEnd: s0.map(R1), hip: P([-0.72, 2.1]).map(R1), knee: P([0.92, 2.3]).map(R1), box: [...P([-0.88, -0.8]), ...P([0.95, 3.7])].map(R1) } };
  },
  cheekFloor(st) {
    const vw = st.view === "SHADOW" ? "SHADOW" : "EYE", H = headOf(st, vw), dust = st.dust ?? 0.8, C = cloths(dust), M = PE.M, t = st.t ?? 0, k = H.k, x = H.x + (st.dx ?? 0) + (st.shake ?? 0) * Math.sin(t * 58), y = H.y + (st.dy ?? 0), br = Math.sin(t * 1.9) * (st.breath ?? 0.5) * 0.02, w = Math.max(3.6, 0.021 * k), P = ([u, v]) => [x + u * k, y + v * k], fl = 0.47;
    // she lies on her side: neck and shoulder rise behind the chin, the back runs away to the screen right
    const hill = curve([[0.2, 0.52], [0.36, 0.12], [0.56, -0.2 - br], [0.86, -0.46 - br], [1.2, -0.56 - br], [1.7, -0.5 - br * 0.6], [2.4, -0.32], [3.2, -0.26], [3.3, 0.56], [1.6, 0.54]].map(P), [0, 7, 8]), nk = curve([[0.16, -0.06], [0.5, -0.24], [0.8, -0.1], [0.78, 0.36], [0.3, 0.42]].map(P));
    let s = P2S(hill, C.f, w * 1.3) + inside(hill, F0(curve([[0.2, 0.5], [0.5, 0.1], [0.9, -0.08], [1.5, -0.12], [2.4, 0.02], [3.4, 0.08], [3.4, 0.7], [0.2, 0.7]].map(P), [0, 5, 6, 7]), C.d, 0.62) + [[[1.15, -0.5], [1.22, -0.2], [1.12, 0.12]], [[1.75, -0.44], [1.9, -0.15], [1.86, 0.2]], [[2.3, -0.3], [2.5, -0.05], [2.45, 0.24]]].map((l) => brush(l.map(P), [0.5, 0.045 * k, 0.5], C.d, 0.85)).join("") + F0(curve([[0.86, -0.42], [1.2, -0.54], [1.62, -0.47], [1.4, -0.34], [1.05, -0.32]].map(P)), M.ashL, 0.5 * dust)) + P2S(nk, C.skin.s, w) + brush([[0.52, -0.2], [0.62, -0.02], [0.6, 0.2]].map(P), [w, w * 1.4, w], C.li);
    s += flatBraid([[-0.06, 0.4], [-0.3, 0.5], [-0.62, 0.52], [-0.92, 0.48]].map(P), 0.1 * k, k, C);
    const h = girlHead({ x, y, k, yaw: H.yaw, pitch: H.pitch ?? 0, roll: H.roll, state: "home", dust, expr: st.expr ?? (vw === "EYE" ? "playDead" : "empty"), look: st.look ?? (vw === "EYE" ? [0.45, -0.85] : [-0.7, -0.15]), blink: st.blink ?? (vw === "EYE" ? 0 : blinkAt(t, 3)), talk: st.talk ?? 0, tear: st.tear, t, seed: 3, drag: st.drag, light: st.light ?? 1, rim: rimOf(st) }); s += h.front;
    const A = limb(P([1.02, 0.12]), P([1.34, 0.4]), P([0.86, 0.38]), k, C, { S: "R", side: -1, ang: 184, hand: "rest", len: 0.42 }); s += A.svg;
    return { back: s, front: "", hands: "", all: s, at: { ...h.at, k, floor: R1(y + fl * k), handL: A.at.grip, handR: A.at.grip } };
  },
  feetTable(st) {
    const q = V.FALL.room, F = q.feet, u = clamp(st.u ?? 0), k = F.k, dust = st.dust ?? 0, C = cloths(dust), edge = st.edge ?? q.table.y1, x = F.x + (st.dx ?? 0), y = F.y + 0.42 * k + (st.dy ?? 0) - 0.95 * k * u, w = Math.max(3.4, 0.026 * k), t = st.t ?? 0, tw = Math.sin(t * 9) * 3 * (1 - u) * Math.exp(-((t % 1.7) * 4)), id = uid("ft"), P = ([a, b]) => [x + a * k, y + b * k];
    let s = ""; for (const g of [-1, 1]) { const a = 90 - g * 9 + g * tw - g * 7 * u; s += P2S(curve([[g * 0.24 - 0.13, -0.95], [g * 0.24 - 0.12, -0.16], [g * 0.24 + 0.12, -0.16], [g * 0.24 + 0.13, -0.95]].map(P)), C.skin.f, w) + footFlat(P([g * 0.24, -0.18 - (g > 0 ? 0.04 : 0)]), a, 0.58 * k, -g, C, k); }
    const hem = curve([[-0.86, -1.6], [-0.74, -0.62], [-0.5, -0.44], [-0.24, -0.52], [0.02, -0.4], [0.3, -0.52], [0.52, -0.43], [0.76, -0.62], [0.86, -1.6]].map(P), [0, 1, 7, 8]); s += P2S(hem, C.f, w) + inside(hem, F0(curve([[0.1, -1.6], [0.2, -0.3], [1, -0.3], [1, -1.6]].map(P), [0, 1, 2, 3]), C.d, 0.55) + brush([[-0.3, -1.4], [-0.38, -0.9], [-0.42, -0.5]].map(P), [0.4, 0.05 * k, 0.03 * k], C.d, 0.8));
    s = `<clipPath id="${id}"><rect x="${R1(x - 3 * k)}" y="${R1(edge)}" width="${R1(6 * k)}" height="${R1(4 * k)}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; return { back: s, front: "", hands: "", all: s, at: { k, footL: P([-0.24, 0.1]).map(R1), footR: P([0.24, 0.1]).map(R1), edge } };
  },
};
export const GIRL_POSES = [...Object.keys(GIRL), ...Object.keys(HAND)];
export function girl(pose, st = {}) { const f = GIRL[pose] ?? HAND[pose]; if (!f) throw new Error(`pe-girl: no pose "${pose}" (have ${GIRL_POSES.join(", ")})`); return f(st); }
void surf; void mul; void TURN; void taperLine;
