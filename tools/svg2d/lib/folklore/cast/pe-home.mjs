// Pesta: THE NEW HOME'S PEOPLE IN EVERY SHOT (P2, 24 Dec 2026). The people of base/people/pesta-home.mjs, posed and laid into the views of legend-pe-plan.mjs, with the faces of pe-home-heads.mjs.
// ============================== USAGE ==============================
//   import * as PH from "./folklore/cast/pe-home.mjs";      per frame: PE.resetIds(); PE.mood(...) FIRST
//   const m = PH.mum("combBehind", { t, u, talk: x.talk("mother", t) });      svg += m.back + girl.all + comb(m.at.comb) + m.hands
//   mum(pose, st) | dad(pose, st) | gramps(pose, st) | boy(pose, st) | tot(pose, st) -> { back, front, hands, all, at }       all = back + front + hands (nothing in between)
//      ORDER:  back -> the THING or the person in front (written behind every pose) -> front -> what the hand holds -> hands.      front / hands may be ""
//   st, for every pose (all optional):
//     t (s: breath, blinks, sway) | view (name in PL.VIEWS; default behind the pose) | head { x, y, k, yaw, pitch, roll }: laid over the view's numbers, so { yaw: 40 } turns only the head | dx, dy px: the whole person moves
//     expr (pe-home-heads.mjs; a name, { from, to, u } or { name, ...}) | look [-1..1, -1..1] | talk 0..1 | blink (left out = by itself; 0 = never) | tear 0..1 | hat false (dad indoors; tableSit has it off by itself)
//     rim { side: 1 | -1, col, a } (left out = the mood's light from st.light; false = none) | light 1 | -1 (from the right / left) | shake px | drag [x, y] hh (loose hair flies) | breath 0..2 | lean deg (more to us +), side deg, turn deg (body)
//     u 0..1 = the way through the pose (easing is YOURS: pass eased numbers; only sweepDoor and twoHands take the raw clock of the gesture)
//   at (screen px): crown chin mouth teeth nose eyeL eyeR ear (head) | handL handR (grip of the SCREEN left / right hand) | tipL tipR | shL shR elL elR | hip chest k | + what the pose names
//
//   MUM                      view    things
//   combBehind  28           FULL    u 0..1 = ONE stroke of the comb down the hair (0 top .. 1 out at the bottom; run it 0-1, lift back in 0.3 s), comb { x, y } (where the stroke begins; default the view's), other [x, y] (her other hand on the girl's head),
//                                    feather 0..1: the other hand pulls a feather out and holds it up beside her face (at.feather { x, y, rot }), laugh 0..1, bow 0..1 (bends round to see the girl's face).   at.comb { x, y, rot } = the hand's grip on the comb.   back, GIRL, comb, feather, hands
//   untie       29           KNOT    hair [x, y] on the girl's head, stroke 0..1 along it, knot [x, y], u 0 (hand reaches) .. 0.35 (on the knot) .. 1 (pulls the end: it opens; TL.bundle open = at.open).    back, BED + GIRL + BUNDLE, hands
//   twoHands    31           HANDS   turn = (t - t0) / TL.TURN, NOT clamped (below 0 twigs up, from 1 on stopped), stroke 0..1 (both thumbs stroke the handle once, before the turn), lift px.   back (skirt and apron as a cloth wall, hem and shoes; the floor is the set's), BROOM = TL.broom(at.broom, { t, big: true }), hands
//   takeBack    32           SCREAM  at [x, y] (the small fingers she opens), u 0..1 (opens them, one little pull after the other), hold [x, y] (her other hand on the handle above), take 0..1 (carries the broom away: at.take = [dx, dy] for the broom).    back, GIRL + BROOM, hands
//   sweepDoor   33           DOOR_B  turn as twoHands, lift 0..1 (after the stop: twigs a hand up for the stroke), sway -1..1 (weight).     back, BROOM = TL.broom(at.broom, { t }), hands
//   stand       -            SCREAM  stands free, hands before her apron.                                                                       back
//   DAD                      (behind the table: back ends at y = cut, default 880; hands and forearms end at y = edge, default 842, the table top's far edge: bowls stand ON it)
//   liftHands   25b          BURY    pits [[x, y], [x, y]] (under the girl's arms, screen left, right), dy.                                        back (arms and hands), GIRL, front (the finger tips that come round in front)
//   giveBundle  26           GIVE    brush 0..1 (one soft stroke over the bundle; run it three times, 0.9 s or more each), give 0 (still at him) .. 1 (in her arms).  at.bundle { end, tips } for TL.bundle.   back, GIRL, BUNDLE, hands
//   tableSit    28           FULL    bowl { x, y, w }, spoon 0 (in the bowl) .. 1 (mouth) (left out = by itself).  at.bowl, at.spoon { grip, bowl, rot, l }.   back, TABLE, bowl, spoon, hands
//   GRAMPS
//   tableLaugh  28           FULL    laugh 0..1, bowl { x, y, w }: shoulders shake, one hand slaps the table (slap 0..1).                            back, TABLE, bowl, hands
//   BOY
//   reachTwig   28           FULL    twig [x, y] (tip of the black twig), u 0..1 the arm goes there (0.6 s or more), miss 0..1 (it is pulled away: the empty hand closes, he looks after it).   BUNDLE, hands (all of him)
//   clap        32           SCREAM  claps by itself; beat (claps a second, 3.1), jump 0..1.                                                       back
//   danglingFeet 33          DOOR_B  two legs hang from the bench, brown wool; swing 0..2.                                                         back
//   TOT
//   tableEat    28           FULL    as dad's tableSit, chin over the table.                                                                      back, TABLE, bowl, spoon, hands
//   clap        32           SCREAM  as the boy, her own beat 3.6.                                                                                 back
//   danglingFeet 33          DOOR_B  as the boy, green hem, grey socks.                                                                             back
// HER RULE: never sly. Mother keeps both brows up and both corners of the mouth up in every shot; give her no expr of another person.
// ===================================================================
import * as PE from "../../legend-pe-look.mjs";
import * as PL from "../../legend-pe-plan.mjs";
import * as TL from "./pesta-tools.mjs";
import { makePeMum, makePeDad, makePeGramps, makePeBoy, makePeTot } from "../base/people/pesta-home.mjs";
import "../base/moves.mjs";   // first: the base files import each other in a ring
import { scene, camera, reach, within, solved, resetIds } from "../base/figure.mjs";
import { hand as handArt, arm as armArt, gripOf, taperLine, HANDS as SHAPE } from "../base/limbs.mjs";
import { standing } from "../base/stand.mjs";
import { blinkAt } from "./pe-home-heads.mjs";
import { logArm, logHand } from "../../limbs.mjs";
import { add, sub, mul, dot, len, unit, mv } from "../../kit/skeleton.mjs";
import { path, mixc as mixW } from "../base/wardrobe.mjs";
const { lerp, clamp, uid, mix: mixC } = PE, D = Math.PI / 180, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), sdOf = (S) => (S === "L" ? 1 : -1), R1 = (v) => Math.round(v * 10) / 10;

// a fist round a stick or a hem: the mitten of the base's fist, a short thumb across it (no curl), two soft lines = three lobes
SHAPE.peHold ??= { ...SHAPE.fist, t: [[0.3, -0.27], [0.38, -0.255], [0.46, -0.225], [0.53, -0.175]], tw: [0.095, 0.085], n: [[[0.73, -0.01], [0.63, 0.005], [0.52, 0.0]], [[0.715, 0.145], [0.62, 0.14], [0.52, 0.125]]] };

// ---------- one person per mood
const MAKE = { mum: makePeMum, dad: makePeDad, gramps: makePeGramps, boy: makePeBoy, tot: makePeTot }, SEED = { mum: 3, dad: 5, gramps: 7, boy: 11, tot: 13 };
const KEPT = new Map(), personOf = (who, o = {}) => { const key = [who, ...PE.moodNow().map((v) => (typeof v === "number" ? v.toFixed(2) : v)), o.hat === false ? "bare" : ""].join("|"); if (!KEPT.has(key)) { if (KEPT.size > 60) KEPT.clear(); KEPT.set(key, MAKE[who](o)); } return KEPT.get(key); };
const ids = (svg) => { const u = uid("p") + "_"; return svg.replace(/(id="|#)mb/g, `$1${u}`); };   // the base counts its ids by itself: here they get the frame's own prefix
// smaller picture: a shape that is written more than once is written once; the straight-sided cloth marks lose their tenths
const thin = (P, e) => { if (P.length < 4) return P; const a = P[0], b = P[P.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); let m = 0, j = 0; for (let i = 1; i < P.length - 1; i++) { const d = l < 1e-6 ? Math.hypot(P[i][0] - a[0], P[i][1] - a[1]) : Math.abs((P[i][0] - a[0]) * dy - (P[i][1] - a[1]) * dx) / l; if (d > m) { m = d; j = i; } } return m <= e ? [a, b] : [...thin(P.slice(0, j + 1), e).slice(0, -1), ...thin(P.slice(j), e)]; };
const polyLine = (d, e) => d.replace(/M([^MZ]*)(Z?)/g, (m, q, z) => { const P = q.split("L").map((p) => p.trim().split(/[ ,]+/).map(Number)); if (P.some((p) => p.length !== 2 || p.some(Number.isNaN))) return m; let S = P; if (z && P.length > 6) { const h = P.length >> 1; S = [...thin(P.slice(0, h + 1), e).slice(0, -1), ...thin([...P.slice(h), P[0]], e).slice(0, -1)]; } else S = thin(P, e); let o = "", px, py; S.forEach(([x, y], i) => { x = Math.round(x * 2); y = Math.round(y * 2); o += i ? `${(x - px) / 2} ${(y - py) / 2} ` : `M${x / 2} ${y / 2}l`; px = x; py = y; }); return o.trim().replace(/ -/g, "-").replace(/(^|[ l-])0\./g, "$1.") + z; });
// smoother and lighter: runs of short bows that hardly turn become one bow (error far under half a pixel)
const bow = (d, k) => d.replace(/M(-?[\d.]+)[ ,]?(-?[\d.]+)c([^A-Zabd-z]*)(Z?)/g, (m, x, y, q, z) => {
  const v = q.match(/-?(?:\d+\.?\d*|\.\d+)/g)?.map(Number); if (!v || v.length % 6 || v.length < 18) return m; const S = []; for (let i = 0; i < v.length; i += 6) S.push(v.slice(i, i + 6)); const T0 = (s) => { for (const [a, b] of [[s[0], s[1]], [s[2], s[3]], [s[4], s[5]]]) if (Math.hypot(a, b) > 0.15) return Math.atan2(b, a); return null; }, T1 = (s) => { for (const [a, b] of [[s[4] - s[2], s[5] - s[3]], [s[4] - s[0], s[5] - s[1]], [s[4], s[5]]]) if (Math.hypot(a, b) > 0.15) return Math.atan2(b, a); return null; }, turn = (a, b) => Math.abs(((b - a) / D + 900) % 360 - 180), flat = (s, a) => Math.hypot(s[4], s[5]) < 1.2 || turn(a, Math.atan2(s[5], s[4])) < 4, out = [];
  for (let i = 0; i < S.length;) { let j = i + 1, ex = S[i][4], ey = S[i][5], a0 = T0(S[i]), a1 = T1(S[i]), sum = a0 == null || a1 == null ? 0 : turn(a0, a1); while (j < S.length) { const b0 = T0(S[j]), b1 = T1(S[j]), nx = ex + S[j][4], ny = ey + S[j][5]; if (a0 == null || b0 == null || a1 == null || b1 == null) break; const t = turn(a1, b0) + turn(b0, b1); if (!flat(S[j], b0) || !flat(S[i], a0) || sum + t > 14 || turn(a1, b0) > 6 || Math.hypot(nx, ny) > 0.4 * k) break; sum += t; ex = nx; ey = ny; a1 = b1; j++; }
    if (j === i + 1) out.push(S[i]); else { const L = Math.hypot(ex, ey) / 3; out.push([Math.cos(a0) * L, Math.sin(a0) * L, ex - Math.cos(a1) * L, ey - Math.sin(a1) * L, ex, ey]); } i = j; }
  if (out.length === S.length) return m; const n = (w) => { const r = Math.round(w * 10) / 10; return (Object.is(r, -0) ? "0" : String(r)).replace(/^(-?)0\./, "$1."); }; return `M${x} ${y}c${out.map((s) => s.map(n).join(" ")).join(" ").replace(/ -/g, "-")}${z}`; });
function slim(out, e, k) {   // { back, front, hands }: the shared shapes are kept in back, which is always drawn
  const K = Object.keys(out), n = new Map(); for (const q of K) { out[q] = out[q].replace(/ d="(M[^"]*c[^"]*)"/g, (m, d) => ` d="${bow(d, k)}"`).replace(/ d="(M[^"a-zA-KN-Y]*)"/g, (m, d) => ` d="${polyLine(d, e)}"`); for (const m of out[q].matchAll(/<path d="([^"]{70,})"/g)) n.set(m[1], (n.get(m[1]) ?? 0) + 1); }
  const id = uid("q"), name = new Map(); let i = 0, defs = ""; for (const [d, c] of n) if (c > 1) { name.set(d, `${id}_${i++}`); defs += `<path id="${name.get(d)}" d="${d}"/>`; }
  if (defs) for (const q of K) out[q] = (q === "back" ? `<defs>${defs}</defs>` : "") + out[q].replace(/<path d="([^"]{70,})"/g, (m, d) => (name.has(d) ? `<use href="#${name.get(d)}"` : m)); return out;
}
const RIM = { hearth: 0.7, cold: 0.6, valley: 0.6, day: 0.35, night: 0.6, home: 0.5, eve: 0.6, dread: 0.6 };
const rimOf = (st) => { if (st.rim === false) return null; if (st.rim) return st.rim; const [m] = PE.moodNow(), side = st.light ?? 1, cold = ["cold", "valley", "day", "night"].includes(m); return { side, col: cold ? PE.M.rimC : m === "home" ? mixC(PE.M.rimW, "#ffe0a0", 0.5) : PE.M.rimW, a: RIM[m] * 0.8 }; };

// ---------- a person laid into the picture: body numbers in, joints and camera out
const headOf = (who, st, view) => ({ yaw: 0, pitch: 0, roll: 0, ...(PL.VIEWS[st.view ?? view].heads[who] ?? {}), ...(st.head ?? {}) });
function lay(who, st, view, b = {}) {
  const P = personOf(who, st.hat === false || b.hat === false ? { hat: false } : {}), H = headOf(who, st, view), t = st.t ?? 0, sk = (st.shake ?? 0) * Math.sin(t * 58), yaw = b.yaw ?? H.yaw * 0.6, br = Math.sin(t * 1.9 + SEED[who]) * (st.breath ?? 1); H.x += (st.dx ?? 0) + sk; H.y += (st.dy ?? 0) + 0.004 * H.k * br;
  const turn = ((H.yaw - yaw + 540) % 360) - 180, pose = { pitch: 0, bend: 0, side: 0, ...(b.pose ?? {}) };
  pose.bend += st.lean ?? 0; pose.side += st.side ?? 0; pose.breath = br; pose.breathAmp = b.breathAmp ?? 0.022; pose.head = { yaw: clamp(turn, -78, 78), nod: clamp((H.pitch ?? 0) * 0.9, -30, 30), tilt: H.roll * (Math.abs(yaw) > 90 ? -1 : 1), ...(b.head ?? {}) };
  const q = standing(P, { t, yaw: yaw + (st.turn ?? 0), pos: [0, 0, 0], stance: b.stance, pose, ...(b.L ? { L: b.L } : {}), ...(b.R ? { R: b.R } : {}) });
  if (b.feet) q.pose.feet = b.feet; q._s = null;
  const c0 = camera({ x: 0, y: 0, k: H.k, yaw: 0, tilt: b.tilt ?? 0.06 }), p = c0.px(solved(q).J.head), cam = { ...camera({ x: H.x - p[0], y: H.y - p[1] - (b.neckIn ?? 0) * H.k, k: H.k, yaw: 0, tilt: b.tilt ?? 0.06 }), lt: st.light ?? 1 }; q.neckIn = b.neckIn ?? 0;
  q.hd = { x: H.x, y: H.y, k: H.k, yaw: H.yaw, pitch: H.pitch, roll: H.roll }; q.rim = rimOf(st); q.light = st.light ?? 1; q.drag = st.drag;
  q.face = { expr: st.expr ?? b.expr, look: st.look ?? b.look ?? [0, 0], talk: st.talk ?? 0, blink: st.blink ?? blinkAt(t, SEED[who]), ...(st.tear != null ? { tear: st.tear } : {}), ...(st.sniff ? { sniff: st.sniff } : {}) };
  if (b.covered) q.covered = true; q.swing = { braid: null, skirt: { o: [0, 0, 0], tw: 0, fl: 0 } };
  const k = H.k, F = { q, cam, H, k, t, st, P, who };
  F.w = ([sx, sy], z = 0) => [(sx - cam.x) / k, (cam.y - sy + z * k * cam.tilt) / k, z];                   // a screen point at depth z (hh toward us, 0 = the feet's line)
  F.px = (p3) => cam.px(p3).slice(0, 2); F.J = () => solved(q).J; F.zc = solved(q).J.chest[2];
  // a hand to a screen point; aim, palm = screen directions [right, down, toward us]; z = depth beyond the chest (hh)
  F.to = (S, p, o = {}) => { const v = ([x, y, z = 0]) => [x, -y, z], g = { p: F.w(p, F.zc + (o.z ?? 0.45)), aim: v(o.aim ?? [0, -1, 0.2]), palm: o.palm ? v(o.palm) : undefined, pose: o.pose ?? "relax", to: o.to, u: o.u, swing: o.swing ?? 28, ...(o.pole ? { pole: o.pole } : {}), side: o.side }, lay1 = () => { const w = within(q, S, g, 0.99); reach(q, S, w.p, w); if (o.elbow) { const sh = solved(q).J["shoulder" + S], E = F.w(o.elbow, sh[2] + (o.elbow[2] ?? 0)), m = L2(sh, w.p, 0.5), m3 = m.length === 3 ? m : [...m, (sh[2] + w.p[2]) / 2]; q.pose.hands[S].elbow = add(m3, mul(unit(sub(E, m3)), 3)); q._s = null; } }; lay1();   /* o.elbow = [sx, sy, dz]: the elbow is pulled to this screen point (dz hh from the shoulder toward us) */
    for (let i = 0; i < 5; i++) { const J = solved(q).J, f = unit(sub(J["wrist" + S], J["elbow" + S])), a = unit(g.aim), c = clamp(dot(a, f), -1, 1), w = Math.acos(c) / D, max = o.bend ?? 48; if (w <= max + 1) break; let side = sub(a, mul(f, c)); if (len(side) < 1e-3) side = [0, 0, 1]; g.aim = add(mul(f, Math.cos(max * D)), mul(unit(side), Math.sin(max * D))); lay1(); }   // a wrist bends, it does not break: the hand follows the forearm as far as it must
    return F; };
  F.scr = (sx) => { const J = F.J(); return (cam.px(J.shoulderL)[0] < cam.px(J.shoulderR)[0]) === (sx < 0) ? "L" : "R"; };   // which of their arms is the SCREEN left (-1) / right (1) one
  return F;
}
// which side of the hand the thumb is on (the rule of base/figure.mjs armArt)
const sideOfHand = (q, S, cam, u) => { const h = q.hands[S] ?? {}, sd = sdOf(S), th = cam.dir(h.thumb ?? mv(solved(q).Ru, [-sd * 0.35, 0, 1])), v = th[0] * u[1] - th[1] * u[0]; return h.side ?? (Math.abs(v) > 0.06 ? Math.sign(v) : sd); };
// the layers: any of "body", "head", "L", "R" in one picture, sorted by the base
function paint(F, sets) {
  // an arm of a later layer is drawn whole with the body (under collar and plaits) and once more, from the elbow on, in its own layer over the thing: the same line on the same place, so no seam
  const { q, cam, P } = F, late = Object.entries(sets).slice(1).flatMap(([, s]) => (s.includes("body") ? [] : s.filter((v) => v === "L" || v === "R")));/* "L*" = the whole arm, only there */ sets = { ...sets, back: [...new Set([...sets.back, ...late])] }; resetIds(); let kept = null; const draw = () => (kept ??= P.draw(q, cam)), out = {}; 
  for (const [name, set] of Object.entries(sets)) {
    if (!set.length) { out[name] = ""; continue; } const body = set.includes("body"), head = set.includes("head"), whole = set.some((v) => v[1] === "*"), has = (S) => set.includes(S) || set.includes(S + "*"), hide = { L: !has("L"), R: !has("R") };
    const proxy = { ...P, ...(F.bare && P.arm.over && !body && !head && !whole ? { arm: { ...P.arm, over: null } } : {}), draw: () => { if (!body && !head) return { lower: "", torso: "", headBack: "", headFront: "" }; const d = draw(); return { ...d, ...(body ? (F.lap ? { lower: "", lowerRings: undefined, lowerSets: undefined } : {}) : { lower: "", torso: "", headBack: "", hairMid: "", lowerRings: d.lowerRings, lowerSets: d.lowerSets }), ...(head ? {} : { headFront: "", headBack: body ? d.headBack : "" }) }; } };
    const again = !body && !head && !whole, G = globalThis, logs = [G.__ARMLOG, G.__HANDLOG]; if (again) { G.__ARMLOG = G.__HANDLOG = null; }   // the second drawing of an arm is not a second arm
    let s = ids(scene([{ ...q, P: proxy, hide }], [], cam).svg); resetIds(); if (again) [G.__ARMLOG, G.__HANDLOG] = logs;
    if (!body && !head && !whole) { const J = solved(q).J, id = uid("f"), r = 0.3 * F.k, cap = (a, b, ra, rb) => { const an = Math.atan2(b[1] - a[1], b[0] - a[0]), A = (c, z, f) => Array.from({ length: 9 }, (_, i) => { const w = f + Math.PI * i / 8; return `${Math.round(c[0] + Math.cos(w) * z)} ${Math.round(c[1] + Math.sin(w) * z)}`; }); return "M" + [...A(b, rb, an - Math.PI / 2), ...A(a, ra, an + Math.PI / 2)].join("L") + "Z"; }; s = `<clipPath id="${id}">${set.map((S) => {
      const e = F.px(J["elbow" + S]), w = F.px(J["wrist" + S]), h = q.hands[S] ?? {}, t = F.px(add(J["wrist" + S], mul(h.aim ?? [0, -1, 0], P.handLen))), L = P.handLen * F.k, ink = 0.03 * F.k, fr = (P.arm.widths[2] + 0.012) * F.k + ink, an = Math.atan2(t[1] - w[1], t[0] - w[0]), T = ([x, y], g) => [w[0] + (Math.cos(an) * x - Math.sin(an) * y * g) * L, w[1] + (Math.sin(an) * x + Math.cos(an) * y * g) * L];
      const A = SHAPE[h.pose ?? "relax"], Z = h.to ? SHAPE[h.to] : A, g0 = sideOfHand(q, S, cam, [Math.cos(an), Math.sin(an)]), th = [A.t, Z.t].map((c) => cap(T(c[1], g0), T(c[3], g0), 0.14 * L + ink, 0.12 * L + ink)), mw = (c) => Math.max(...c.m.map((v) => Math.abs(v[1]))), ml = (c) => Math.max(...c.m.map((v) => v[0])), m = Math.max(mw(A), mw(Z)) * L + ink, l = Math.max(ml(A), ml(Z)); void t;
      return [cap(L2(e, w, F.cuffOnly?.[S] ? clamp(1 - F.cuffOnly[S] / (Math.hypot(e[0] - w[0], e[1] - w[1]) || 1)) : 0.08), w, F.cuffOnly?.[S] ? fr * 0.9 : fr, fr), cap(T([0.12, 0], 1), T([Math.max(0.2, l - m / L + 0.06), 0], 1), m, m), ...th].map((d) => `<path d="${d}"/>`).join(""); }).join("")}</clipPath><g clip-path="url(#${id})">${s}</g>`; }
    out[name] = s;
  }
  slim(out, clamp(0.003 * F.k, 0.8, 1.2), F.k); if (!kept) draw(); const J = solved(q).J, px = (p) => cam.px(p).slice(0, 2), sl = px(J.shoulderL)[0] < px(J.shoulderR)[0] ? ["L", "R"] : ["R", "L"], hd = kept.at, grip = (S) => px(q.hands[S]?.target ?? J["wrist" + S]), tip = (S) => px(add(J["wrist" + S], mul(q.hands[S]?.aim ?? [0, -1, 0], P.handLen)));
  const at = { ...hd, handL: grip(sl[0]), handR: grip(sl[1]), tipL: tip(sl[0]), tipR: tip(sl[1]), shL: px(J.shoulderL)[0] < px(J.shoulderR)[0] ? px(J.shoulderL) : px(J.shoulderR), shR: px(J.shoulderL)[0] < px(J.shoulderR)[0] ? px(J.shoulderR) : px(J.shoulderL), elL: px(J["elbow" + sl[0]]), elR: px(J["elbow" + sl[1]]), hip: px(J.pelvis), chest: px(J.chest), k: F.k };
  return { out, at };
}
const done = (F, sets, more) => { const { out, at } = paint(F, sets), r = { back: "", front: "", hands: "", ...out }; Object.assign(at, more?.(at) ?? {}); return { ...r, all: r.back + r.front + r.hands, at }; };
// a whole arm lies in front: her head and plaits are drawn after it; two arms that cross get a layer each; everything lands in hands
const headTop = (F, sets, more) => { const { out, at } = paint(F, sets.back.includes("head") ? sets : { ...sets, top: ["head"] }), r = { back: "", front: "", ...out, hands: (out.front ?? "") + out.hands + (F.between?.(at) ?? "") + (out.top ?? "") }; r.front = ""; delete r.top; Object.assign(at, more?.(at) ?? {}); return { ...r, all: r.back + r.hands, at }; };
const FAR = { back: [], hands: ["body", "head", "L", "R"] };   // seen from behind: what he holds in front of him lies under all of him
const ALL = { back: ["body", "head", "L", "R"] }, HANDS = { back: ["body", "head"], hands: ["L", "R"] };
// ---------- a hand alone, very big: mitten, thumb, the end of the sleeve
function bigHand(who, st, d) {
  const o = { ...d, ...st }, t = o.t ?? 0, sk = (o.shake ?? 0), P = personOf(who), k = o.k, len = P.handLen * (o.size ?? 1), a = o.ang, x0 = o.x + sk * Math.sin(t * 61), y0 = o.y + sk * 0.6 * Math.sin(t * 47 + 1), g = gripOf(o.hand, { to: o.to, u: o.u }), L = len * k, s = o.side ?? 1, ca = Math.cos(a * D), sa = Math.sin(a * D);
  const wr = [x0 - (g[0] * L * ca - g[1] * L * s * sa), y0 - (g[0] * L * sa + g[1] * L * s * ca)], from = o.from ?? [wr[0] - ca * 1.6 * k, wr[1] - sa * 1.6 * k], fdir = Math.atan2(wr[1] - from[1], wr[0] - from[0]) / D, m = L2(from, wr, 0.5);
  resetIds(); const H = handArt(o.hand, { x: wr[0], y: wr[1], ang: s > 0 ? a : a - 180, side: s, k, len, skin: P.skin(), fdir, to: o.to, u: o.u, lt: o.light ?? 1 }), A = P.arm, rim = rimOf(o), q = { rim }, cl = who === "dad" ? { cloth: A.cloth(), widths: A.widths, cuff: 0 } : { cloth: A.cloth(), widths: [0.18, 0.17, 0.155, 0.116], cuff: 0 };
  const S = armArt({ from, to: wr, elbow: m, k, ...cl, lt: o.light ?? 1, inside: (z) => A.inside?.({ ...z, st: q, S: "R", k }) ?? "" });
  const nt = SHAPE[o.hand], nz = o.to ? SHAPE[o.to] : nt, T = ([x, y]) => [wr[0] + (ca * x - sa * y * s) * L, wr[1] + (sa * x + ca * y * s) * L], cut = o.hand === "button" ? "" : [0, 1].map((i) => { const [p, q] = [0, 2].map((j) => L2(nt.n[i][j], nz.n[i][j], clamp(o.u ?? 0))), e = [q[0] + (q[0] - p[0]) * 1.1, q[1] + (q[1] - p[1]) * 0.9 - 0.012]; return taperLine([p, q, e].map(T), 0.017 * k, { a: 0, b: 0.8 }); }).join("");   // two long soft lines: three lobes, no nails
  let ov = ""; if (who === "mum") { const e = o.roll ?? 0.34, p = L2(from, wr, 1 - Math.min(0.9, (e + 0.55) * k / (Math.hypot(wr[0] - from[0], wr[1] - from[1]) || 1))); ov = armArt({ from, to: p, elbow: L2(from, p, 0.5), k, widths: [0.29, 0.285, 0.268, 0.262], cloth: A.over.cloth(), cuff: 0.13, lt: o.light ?? 1, inside: (z) => A.over.inside({ ...z, st: q, S: "R", k }) }).svg; }
  const own = `${who}.${o.S ?? "R"}`; logArm({ owner: own, shoulder: from, elbow: m, wrist: wr, k: 1, headH: k, headW: 0.8 * k, handLen: L, sleeveW: 0.36 * k, cuff: wr, glove: wr, side: true, midX: from[0], fore: 0.9, holding: true }); logHand({ owner: own, wrist: H.at.wrist, tip: H.at.tip, grip: H.at.grip, pose: o.hand, headH: k, big: true });
  return { under: ids(S.svg.length ? H.under : ""), svg: ids(H.svg + cut + S.svg + ov), at: { ...H.at, wrist: wr, from, dir: fdir, k } };
}
const alone = (r) => ({ back: "", front: "", hands: r.svg, all: r.svg, at: r.at });

const spoonOf = (F, S, b, mouth, sp, z = 0.75) => {   // a spoon from the bowl to the mouth in hand S
  const k = F.k, l = 0.66 * k, s = S === F.scr(-1) ? -1 : 1, in0 = [b.x + s * 0.06 * k, b.y + 0.0 * k], tip = L2(in0, mouth, sp), rot = lerp(52, 12, sp), dir = [s * Math.cos(rot * D), Math.sin(rot * D) * (sp > 0.5 ? lerp(-1, 1, sm(0.5, 0.8, sp)) : -1)], g = [tip[0] + dir[0] * l * 0.8, tip[1] + dir[1] * l * 0.8];
  F.to(S, g, { z, aim: [-s * 0.86, -0.42, 0.25], pose: "button", swing: lerp(30, 52, sp) }); return (at) => { const a = s < 0 ? at.handL : at.handR; return { bowl: b, spoon: { grip: a, bowl: tip.map(R1), rot: R1(Math.atan2(a[1] - tip[1], a[0] - tip[0]) / D), l: R1(Math.hypot(a[0] - tip[0], a[1] - tip[1]) * 1.18), u: sp } }; };
};
// drops the shapes that lie wholly under y = cut (legs behind a table, boots under the frame): lighter, same picture
const below = (s, cut) => { const top = (d) => { const m = /^M(-?[\d.]+)[ ,]?(-?[\d.]+)([^MACQSTHVL]*)$/.exec(d); if (!m || /[aqst]/.test(m[3])) return -1; let y = +m[2], lo = y; const y0 = y; for (const [, c, a] of m[3].matchAll(/([clhvzZ])([^clhvzZ]*)/g)) { const v = (a.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number); if (c === "c") for (let j = 0; j + 5 < v.length; j += 6) { lo = Math.min(lo, y + v[j + 1], y + v[j + 3], y + v[j + 5]); y += v[j + 5]; } else if (c === "l") for (let j = 1; j < v.length; j += 2) { y += v[j]; lo = Math.min(lo, y); } else if (c === "v") for (const q of v) { y += q; lo = Math.min(lo, y); } else if (c !== "h") y = y0; } return lo; };
  const dead = new Set(); s = s.replace(/<path id="([^"]+)" d="([^"]+)"\/>/g, (m, id, d) => { if (top(d) < cut + 14) return m; dead.add(id); return ""; }).replace(/<use href="#([^"]+)"[^>]*\/>/g, (m, id) => (dead.has(id) ? "" : m));
  return s.replace(/<clipPath[\s\S]*?<\/clipPath>|<path d="([^"]+)"[^>]*\/>/g, (m, d) => (d && top(d) >= cut + 14 ? "" : m)); };
const atTable = (r, st) => { const id = PE.uid("tc"), c = (s) => `<clipPath id="${id}"><path d="M-400 -400H1480V${st.cut ?? 880}H-400Z"/></clipPath><g clip-path="url(#${id})">${s}</g>`; r.back = c(below(r.back, st.cut ?? 880)); const i2 = PE.uid("tc"); r.hands = `<clipPath id="${i2}"><path d="M-400 -400H1480V${st.edge ?? 842}H-400Z"/></clipPath><g clip-path="url(#${i2})">${below(r.hands, st.edge ?? 842)}</g>`; r.all = r.back + r.front + r.hands; return r; };   // what sits behind the table ends under its top
const eatClock = (t, T, ph = 0) => { const v = (((t + ph) % T) + T) % T / T; return sm(0.1, 0.32, v) * (1 - sm(0.46, 0.72, v)); };
const seated = (hip) => ({ pose: { root: [0, hip, 0] } });

// ============================== THE MOTHER ==============================
// both hands on the broom while it turns: the screen left hand holds the lower place, the right one the upper place; so they never cross
const onBroom = (F, G, o = {}) => { const S = F.scr(-1), O = F.scr(1), fi = (a) => 34 * Math.sin(2 * (a + 90) * D); G.grips.forEach((g, i) => { const w = fi(g.ang) * D, s = i ? -1 : 1; F.to(i ? O : S, [g.x + s * (o.in ?? 0) * F.k, g.y], { z: (o.z ?? 0.7) + (i ? 0.02 : 0), aim: [s * Math.cos(w), Math.sin(w) * s, 0.22], palm: [0, 0, -1], pose: "peHold", swing: o.swing ?? 36, bend: 58, ...(o.el ? { elbow: o.el[i] } : {}) }); }); };
const MUM = {
  combBehind(st) {
    const t = st.t ?? 0, V = PL.VIEWS.FULL, u = st.u ?? 0.5 - 0.5 * Math.cos(t * 2.4), fe = st.feather ?? 0, bow = st.bow ?? 0, la = st.laugh ?? 0, H0 = headOf("mum", st, "FULL"), k0 = H0.k, c0 = { x: V.comb.x - 10, y: V.comb.y - 60, ...(st.comb ?? {}) };
    const F = lay("mum", { ...st, dx: (st.dx ?? 0) - 40 * bow, dy: (st.dy ?? 0) + 60 * bow + Math.sin(t * 21) * 3 * la, head: { ...(st.head ?? {}), pitch: (st.head?.pitch ?? H0.pitch) - 4 * la, roll: (st.head?.roll ?? H0.roll) - 10 * bow + 3 * la } }, "FULL", { yaw: -6, expr: la > 0 ? { from: "comb", to: "laugh", u: la } : "comb", look: [-0.5, 0.75], pose: { bend: 9 + 7 * bow, side: 4 * bow, twist: -5 + 6 * u } }), k = F.k, S = F.scr(-1), O = F.scr(1);
    const p = [c0.x + (28 * Math.sin(u * 2.4) + 22 * u) , c0.y + 250 * u], ot = st.other ?? [V.heads.girl.x - 112, V.heads.girl.y - 118], up = [H0.x - 0.86 * k, H0.y + 0.62 * k], q = L2(ot, up, fe); q[1] -= Math.sin(Math.PI * fe) * 0.16 * k;
    F.to(O, p, { z: 0.78, aim: [-0.82, 0.42 + 0.2 * u, 0.3], palm: [0, 0.4, -1], pose: "button", swing: 44, elbow: [H0.x + 1.16 * k, H0.y + 1.75 * k + 40 * u, 0.25] });
    F.to(S, q, { z: lerp(0.72, 0.6, fe), aim: L2([0.72, 0.5, 0.1], [0.25, -0.95, 0.15], fe), palm: [0, 0.5, -1], pose: "cover", to: "button", u: sm(0, 0.25, fe), swing: 40, elbow: [H0.x - 1.22 * k, H0.y + lerp(1.72, 1.95, fe) * k, 0.2] });
    return done(F, HANDS, (at) => ({ comb: { x: at.handR[0], y: at.handR[1], rot: R1(-24 + 16 * u) }, feather: { x: at.handL[0], y: at.handL[1], rot: R1(-14 + 6 * Math.sin(t * 3)) } })); },
  untie(st) {
    const t = st.t ?? 0, V = PL.VIEWS.KNOT, u = st.u ?? 1, s = st.stroke ?? 0.5 - 0.5 * Math.cos(t * 1.7), H = headOf("mum", st, "KNOT"), k = H.k, kn = st.knot ?? [V.knot.x, V.knot.y], h = st.hair ?? [V.heads.girl.x + 40, V.heads.girl.y - 150], on = sm(0, 0.35, u), pull = sm(0.55, 1, u);
    const F = lay("mum", st, "KNOT", { yaw: -14, expr: { from: "tender", to: "curious", u: sm(0.1, 0.5, u) }, look: [lerp(-0.85, 0.1, sm(0, 0.28, u)), 0.85], pose: { bend: 17, side: -4, twist: -4 } }), S = F.scr(-1), O = F.scr(1);
    F.to(S, [h[0] + 58 * s, h[1] + 46 * s], { z: 0.72, aim: [0.72, 0.42 + 0.3 * s, 0.1], palm: [0, 0.5, -1], pose: "cover", swing: 60, elbow: [H.x - (1.3 - 0.08 * s) * k, H.y + (0.72 + 0.05 * s) * k, 0.2] });
    const p = L2([kn[0] + 0.42 * k, kn[1] + 0.34 * k], [kn[0] + 10, kn[1] + 4], on); p[0] += 0.2 * k * pull; p[1] += 0.12 * k * pull; F.to(O, p, { z: 0.8, aim: [-0.94, lerp(-0.1, -0.22, on), 0.2], palm: [0, 0.3, -1], pose: "relax", to: "button", u: on, swing: 42, elbow: [H.x + 0.98 * k, H.y + 1.02 * k, 0.45] });
    const r = done(F, { back: ["body", "head"], front: [S], hands: [O + "*"] }, () => ({ open: sm(0.5, 1, u) })); r.hands = r.front + r.hands; r.front = ""; return r; },   // the knot arm comes over the bed whole
  twoHands(st) {
    const t = st.t ?? 0, V = PL.VIEWS.HANDS, k = V.k, G = TL.turnBroom(st.turn ?? -0.2, { ...V.broom, hold: st.hold ?? [0.28, 0.6] }), s = Math.sin(Math.PI * clamp(st.stroke ?? 0)), li = st.lift ?? 0, br = Math.sin(t * 1.9) * 5, f = (st.turn ?? -0.2), mv = clamp(f) * (1 - clamp(f)) * 4;
    const mk = (i) => { const g = G.grips[i], sd = i ? -1 : 1, fi = 30 * Math.sin(2 * (g.ang + 90) * D), y = g.y - li + (i ? -1 : 1) * 46 * s + br * 0.4, e = i ? [1015 + 20 * mv, lerp(120, 330, sm(0.2, 0.8, f)) + br] : [55 - 20 * mv, lerp(330, 130, sm(0.2, 0.8, f)) + br]; return bigHand("mum", { t, S: i ? "L" : "R", light: st.light, rim: st.rim }, { x: g.x, y, k, ang: i ? 180 + fi - 8 : fi + 8, side: i ? -1 : 1, hand: "peHold", from: [e[0] + sd * -40, e[1] - 130], size: 1.02, roll: 0.62, via: e }); };
    const A = mk(0), B = mk(1), w = clothWall(t, k, st); logBody();
    return { back: w, front: "", hands: A.svg + B.svg, all: w + A.svg + B.svg, at: { broom: { ...G.pose, end: [G.pose.end[0], G.pose.end[1] - li], tips: [G.pose.tips[0], G.pose.tips[1] - li] }, handL: A.at.grip, handR: B.at.grip, tipL: A.at.tip, tipR: B.at.tip, k } }; },
  takeBack(st) {
    const t = st.t ?? 0, u = st.u ?? 0, tk = st.take ?? 0, H = headOf("mum", st, "SCREAM"), k = H.k, f = st.at ?? [548, 1330], h = st.hold ?? [532, 1010], d = [0.66 * k * tk, 0.62 * k * tk], n = u * 3, fr = n - Math.floor(n), tug = Math.sin(Math.PI * fr) * (u > 0 && u < 1 ? 1 : 0);
    const F = lay("mum", { ...st, dy: (st.dy ?? 0) - 24 * tk + Math.sin(t * 19) * 2.5 }, "SCREAM", { yaw: -20, expr: "loveLaugh", look: [-0.7, 0.75], pose: { bend: 16 - 8 * tk, side: -3, twist: -4 + 7 * tk } }), S = F.scr(-1), O = F.scr(1);
    F.to(S, [f[0] + (10 + 26 * tug) + d[0] * 0.8, f[1] - 16 * tug + d[1] * 0.7], { z: 0.84, aim: [-0.95, -0.12, 0.2], palm: [0, 0.2, -1], pose: "button", to: "peHold", u: sm(0.05, 0.5, tk), swing: 34, elbow: [H.x - 0.12 * k, H.y + 2.75 * k, 0.45] });
    F.to(O, [h[0] + d[0], h[1] + d[1]], { z: 0.8, aim: [-1, 0.12, 0.2], palm: [0, 0, -1], pose: "peHold", swing: 40, elbow: [H.x + 0.8 * k, H.y + 1.98 * k, 0.3] });
    return headTop(F, { back: ["body", "head"], front: [S], hands: [O] }, () => ({ take: d })); },
  sweepDoor(st) {
    const t = st.t ?? 0, V = PL.VIEWS.DOOR_B, f = st.turn ?? -0.2, G = TL.turnBroom(f, { ...V.broom, hold: st.hold ?? [0.4, 0.58] }), li = 40 * (st.lift ?? 0), sw = st.sway ?? 0.5 * Math.sin(t * 0.9), dn = sm(0.1, 0.9, f), H = headOf("mum", st, "DOOR_B"), P = personOf("mum").prop, k = H.k; G.grips = G.grips.map((g) => ({ ...g, y: g.y - li }));
    const hy = (V.mumFeet - H.y) / k, root = clamp(P.hip - 0.16, 0, 9), F = lay("mum", { ...st, dx: (st.dx ?? 0) + 8 * sw, head: { ...(st.head ?? {}), roll: (st.head?.roll ?? H.roll) + 3 * sw - 3 * dn, pitch: (st.head?.pitch ?? H.pitch) + 5 * dn } }, "DOOR_B", { yaw: 6, expr: "sweepHappy", look: [0.35, 0.9], stance: 0.3, tilt: 0.1, pose: { root: [0, root, 0], pitch: 20 + 3 * dn, bend: 22 + 4 * dn, side: -2.5 * sw, twist: 5 * dn } }); void hy;
    onBroom(F, G, { z: 0.62, swing: 44 }); return done(F, HANDS, () => ({ broom: { ...G.pose, end: [G.pose.end[0], G.pose.end[1] - li], tips: [G.pose.tips[0], G.pose.tips[1] - li] } })); },
  stand(st) { const F = lay("mum", st, "SCREAM", { yaw: -16, expr: "calm", stance: 0.24, pose: { bend: 4 } }), k = F.k, h = F.px(F.J().pelvis); for (const s of [-1, 1]) F.to(F.scr(s), [h[0] + s * 0.12 * k, h[1] - 0.34 * k], { z: 0.62, aim: [-s, 0.25, 0.15], palm: [0, 0, -1], pose: "relax", swing: 34 }); return done(F, ALL); },
};
const logBody = () => {};
// 31: her skirt and apron from the waist down, very near: heavy red wool in deep folds, the linen apron, the dark border, two shoes on the floor
function clothWall(t, k, st) {
  const M = PE.M, I = PE.E.ink, w = (x, y) => [x + Math.sin(t * 1.3 + y * 0.004) * 5 * (y / 1400), y], P = (L) => L.map(([x, y, c]) => [...w(x, y), ...(c ? [c] : [])]), F = (L, c, a = 1) => `<path d="${path(P(L))}" fill="${c}"${a < 1 ? ` opacity="${a}"` : ""}/>`, ink = (L, v, c = I) => `<path d="${path(P(L), false)}" fill="none" stroke="${c}" stroke-width="${v}" stroke-linecap="round" stroke-linejoin="round"/>`, T = (L, v, c = I, a = 0.1, b = 0.75) => taperLine(P(L), v, { col: c, a, b });
  const hem = [[-60, 1395], [90, 1428], [230, 1412], [390, 1448], [560, 1432], [730, 1452], [880, 1418], [1010, 1432], [1140, 1392]], id = PE.uid("cw"), D = path(P([[-60, 60, 1], [1140, 60, 1], [1140, 1392, 1], ...hem.slice(1, -1).reverse(), [-60, 1395, 1]])), row = (a) => hem.map(([x, y]) => [x, y - a]);
  const fold = (x, x1, v, y0 = 80) => F([[x, y0, 1], [lerp(x, x1, 0.4) - v * 0.35, 520], [x1 - v * 0.6, 1000], [x1 - v * 0.75, 1470, 1], [x1 + v * 0.55, 1470, 1], [x1 + v * 0.3, 980], [lerp(x, x1, 0.4) + v * 0.12, 500]], M.redD), ridge = (x, x1, v) => F([[x, 130, 1], [lerp(x, x1, 0.45), 560], [x1, 1470, 1], [x1 + v, 1470, 1], [lerp(x, x1, 0.45) + v * 0.5, 560]], M.redL, 0.75);
  const shoe = (x, s) => { const L = [[x - 92, 1400, 1], [x - 100, 1470], [x - 74, 1512], [x, 1528], [x + 78, 1512], [x + 100, 1466], [x + 90, 1400, 1]]; void s; return `<path d="${path(L)}" fill="${M.boot}" stroke="${I}" stroke-width="13" stroke-linejoin="round"/><path d="${path([[x - 90, 1480], [x, 1504], [x + 92, 1476], [x + 74, 1512], [x, 1526], [x - 72, 1512]])}" fill="${M.bootD}"/>`; };
  let s = shoe(330, -1) + shoe(700, 1) + `<path d="${D}" fill="${M.red}"/><clipPath id="${id}"><path d="${D}"/></clipPath><g clip-path="url(#${id})">` + [[40, -40, 90], [150, 96, 70], [262, 214, 60], [820, 880, 66], [930, 1010, 84], [1030, 1120, 80]].map((a) => fold(...a)).join("") + [[96, 30, 26], [206, 158, 22], [880, 948, 26], [985, 1068, 24]].map((a) => ridge(...a)).join("");
  s += `<path d="${path(P([...row(215), ...row(130).reverse()].map(([x, y], i) => [x, y, i % 9 === 0 || i % 9 === 8 ? 1 : 0])))}" fill="${M.redB}"/><path d="${path(P([...row(86), ...row(22).reverse()].map(([x, y], i) => [x, y, i % 9 === 0 || i % 9 === 8 ? 1 : 0])))}" fill="${M.redB}"/>` + [215, 130, 86, 22].map((a) => ink(row(a), 4.5, mixC(M.redB, I, 0.5))).join("");
  s += [[[52, 90], [20, 560], [-30, 1100], [-46, 1440]], [[160, 90], [130, 520], [98, 1000], [92, 1440]], [[272, 90], [246, 560], [222, 1040], [214, 1440]], [[815, 90], [846, 560], [872, 1000], [884, 1440]], [[928, 90], [966, 540], [1000, 1020], [1012, 1440]]].map((L) => T(L, 9)).join("") + `</g>` + ink(hem, 13);
  // the apron, a hand's breadth shorter
  const ap = [[318, 40, 1], [300, 420], [282, 860], [262, 1236, 1], [400, 1262], [540, 1244], [690, 1266], [838, 1234, 1], [812, 860], [790, 420], [772, 40, 1]], ad = path(P(ap)), ia = PE.uid("ca"), af = (x, x1, v, a = 0.8) => F([[x, 60, 1], [lerp(x, x1, 0.5) - v * 0.3, 620], [x1 - v * 0.6, 1280, 1], [x1 + v * 0.5, 1280, 1], [lerp(x, x1, 0.5) + v * 0.12, 600]], M.linenD, a), al = mixC(M.linenD, I, 0.42);
  s += `<path d="${ad}" fill="${mixC(M.redD, I, 0.35)}" transform="translate(16,16)" opacity=".6"/><path d="${ad}" fill="${mixC(M.linen, M.linenL, 0.4)}"/><clipPath id="${ia}"><path d="${ad}"/></clipPath><g clip-path="url(#${ia})">` + af(372, 330, 66) + af(470, 452, 40, 0.65) + af(640, 668, 56) + af(742, 790, 62, 0.75) + F([[566, 80, 1], [560, 640], [548, 1290, 1], [590, 1290, 1], [582, 620]], M.linenL) + [[[352, 60], [336, 420], [316, 820]], [[462, 60], [456, 300], [452, 640]], [[560, 60], [558, 220], [552, 430]], [[650, 60], [660, 380], [674, 800]], [[744, 60], [762, 360], [782, 700]]].map((L) => T(L, 7, al)).join("") + ink([[262, 1206], [400, 1232], [540, 1214], [690, 1236], [838, 1204]], 4, al) + `</g><path d="${ad}" fill="none" stroke="${I}" stroke-width="12" stroke-linejoin="round"/>`;
  // the band of the apron and the shirt over it
  s += `<path d="${path(P([[-60, -40, 1], [1140, -40, 1], [1140, 66, 1], [540, 96], [-60, 66, 1]]))}" fill="${M.linen}" stroke="${I}" stroke-width="12"/>` + T([[-60, 26], [540, 56], [1140, 26]], 5, al, 0, 0); void k; void st; return s;
}

// ============================== THE FATHER ==============================
const DAD = {
  liftHands(st) {
    const V = PL.VIEWS.BURY.lift.girl, k = V.k * PL.SIZE.dad / PL.SIZE.girl, p = st.pits ?? [[V.x - 172, V.y + 392], [V.x + 172, V.y + 392]], dy = st.dy ?? 0; let back = "", front = ""; const at = { k };
    [0, 1].forEach((i) => { const s = i ? -1 : 1, H = bigHand("dad", { t: st.t, light: st.light, rim: st.rim, S: i ? "L" : "R" }, { x: p[i][0], y: p[i][1] + dy, k, ang: i ? 180 + 22 : -22, side: s, hand: "relax", from: [p[i][0] - s * 1.35 * k, p[i][1] + dy + 0.95 * k], size: 1.04 }); back += H.svg; const id = PE.uid("lf"), x = p[i][0] - s * 0.02 * k, X = x + s * 0.9 * k; front += `<clipPath id="${id}"><path d="M${R1(x)} ${R1(p[i][1] + dy - 0.5 * k)}L${R1(X)} ${R1(p[i][1] + dy - 0.5 * k)}V${R1(p[i][1] + dy + 0.6 * k)}H${R1(x)}Z"/></clipPath><g clip-path="url(#${id})">${H.svg.replace(/(id="|#)(pe\w+)/g, "$1$2f")}</g>`; at[i ? "handR" : "handL"] = H.at.grip; });
    return { back, front, hands: "", all: back + front, at }; },
  giveBundle(st) {
    const t = st.t ?? 0, V = PL.VIEWS.GIVE, g = st.give ?? 1, br = st.brush ?? 0, H = headOf("dad", st, "GIVE"), k = H.k, off = [lerp(0.34, 0, g) * k, lerp(-0.12, 0, g) * k], e = [V.bundle.end[0] + off[0], V.bundle.end[1] + off[1]], tp = [V.bundle.tips[0] + off[0], V.bundle.tips[1] + off[1]], on = (v) => L2(e, tp, v), way = sm(0, 0.3, br) * (1 - sm(0.78, 1, br));
    const F = lay("dad", { ...st, dx: (st.dx ?? 0) - 26 * g }, "GIVE", { yaw: -24, expr: "kind", look: [-0.75, 0.6], pose: { bend: 13 + 5 * g, side: -3, twist: 4 * way } }), S = F.scr(-1), O = F.scr(1), b0 = on(0.27), b1 = on(lerp(0.88, 0.5, sm(0.1, 0.9, br))), rest = on(0.66);
    F.to(S, [b0[0] + 0.02 * k, b0[1] + 0.12 * k], { z: 0.9, aim: [-0.75, 0.5, 0.35], palm: [0, -1, 0], pose: "relax", to: "peHold", u: 0.5, swing: 30, elbow: [H.x + 0.1 * k, H.y + 2.2 * k, 0.3] });
    const q = L2([rest[0] + 0.1 * k, rest[1]], [b1[0] + 0.05 * k, b1[1] - 0.05 * k - 0.05 * k * Math.sin(Math.PI * br)], way); F.to(O, q, { z: 0.98, aim: [-0.88, lerp(0.25, 0.5, way), 0.2], palm: [0, 0.5, -1], pose: "cover", swing: 38, elbow: [H.x + 0.9 * k, H.y + 2.2 * k, 0.35] });
    const M = PE.M, dk = mixW(M.coatD, "#1a1226", 0.45), fu = mixW(M.hatL, "#f0dcc0", 0.35), fur = (r) => { for (const q of ["back", "hands", "all"]) r[q] = below(r[q].replaceAll(dk, fu), 2060); return r; };   // the mouth of his sleeve is fur
    return fur(headTop(F, { back: ["body", "head"], front: [S], hands: [O] }, () => ({ bundle: { end: e.map(R1), tips: tp.map(R1) }, brushAt: q.map(R1), t }))); },
  tableSit(st) { const t = st.t ?? 0, H = headOf("dad", st, "FULL"), k = H.k, b = { x: H.x - 0.42 * k, y: 794, w: 0.62 * k, ...(st.bowl ?? {}) }, sp = st.spoon ?? eatClock(t, 2.6), F = lay("dad", { ...st, dy: (st.dy ?? 0) + 6 * sp }, "FULL", { yaw: -12, hat: false, expr: { from: "kind", to: "eat", u: sm(0.7, 1, sp) }, look: [-0.7, 0.4], pose: { bend: 10 + 3 * sp } }), S = F.scr(-1), O = F.scr(1); F.to(S, [b.x - b.w * 0.5, b.y - 0.01 * k], { z: 0.8, aim: [0.5, -0.3, 0.7], palm: [1, 0, 0], pose: "hold", swing: 30 }); const m = spoonOf(F, O, b, [H.x + 0.02 * k, H.y + 0.34 * k], sp); return atTable(done(F, HANDS, m), st); },
};
// ============================== THE GRANDFATHER ==============================
const GRAMPS = {
  tableLaugh(st) { const t = st.t ?? 0, la = st.laugh ?? 1, H = headOf("gramps", st, "FULL"), k = H.k, sl = st.slap ?? (0.5 - 0.5 * Math.cos(t * 6.4)) * la, b = { x: H.x + 0.75 * k, y: 796, w: 0.6 * k, ...(st.bowl ?? {}) }, F = lay("gramps", { ...st, dy: (st.dy ?? 0) + Math.sin(t * 17) * 2.6 * la, head: { ...(st.head ?? {}), pitch: (st.head?.pitch ?? H.pitch) - 9 * la, roll: (st.head?.roll ?? H.roll) - 5 * la } }, "FULL", { yaw: 14, expr: { from: "kind", to: "laugh", u: la }, look: [0.7, 0.3], pose: { bend: 8 - 6 * la, side: -2 * la } }), S = F.scr(-1), O = F.scr(1);
    F.to(O, [b.x - 0.06 * k - 0.24 * k, b.y - (0.06 + 0.3 * sl) * k], { z: 0.75, aim: [0.75, 0.15 - 0.5 * sl, 0.5], palm: [0, 1, 0], pose: "cover", swing: 32 }).to(S, [H.x - 0.2 * k, b.y - 0.05 * k], { z: 0.7, aim: [0.75, 0.1, 0.4], palm: [0, 1, 0], pose: "cover", swing: 30 }); return atTable(done(F, HANDS, () => ({ bowl: b })), st); },
};
// ============================== THE CHILDREN ==============================
// two small hands that meet before the chest, a little up and away again; the whole child bounces
function clapping(who, st, beat) {
  const t = (st.t ?? 0) + (who === "tot" ? 0.13 : 0), T = 1 / (st.beat ?? beat), v = ((t % T) + T) % T / T, open = Math.pow(Math.sin(Math.PI * v), 0.8), j = st.jump ?? 0.5, H = headOf(who, st, "SCREAM"), k = H.k, hop = Math.pow(Math.abs(Math.sin(Math.PI * t / T / 2)), 1.6) * 0.08 * j, P = personOf(who).prop;
  const F = lay(who, { ...st, dy: (st.dy ?? 0) - hop * k, head: { ...(st.head ?? {}), roll: (st.head?.roll ?? H.roll) + 6 * Math.sin(Math.PI * t / T), pitch: (st.head?.pitch ?? H.pitch) - 5 } }, "SCREAM", { yaw: H.yaw * 0.75, expr: "clap", look: [Math.sign(-(H.x - 540)) * 0.7, 0.1], stance: 0.2, tilt: 0.1, pose: { root: [0, P.hip - 0.05 + hop * 0.4, 0], bend: 5, side: 3 * Math.sin(Math.PI * t / T) } }), c = [H.x + 0.12 * k * Math.sign(H.yaw), H.y + (1.12 - 0.05 * open) * k];
  for (const s of [-1, 1]) F.to(F.scr(s), [c[0] + s * (0.035 + 0.3 * open) * k, c[1] + (s > 0 ? -0.03 : 0.02) * k], { z: 0.52 - (s > 0 ? 0.0 : -0.05), aim: [-s * lerp(0.34, 0.1, open), -0.92, 0.2], palm: [-s, 0, 0.1], pose: "palm", swing: 34 }); return done(F, ALL);
}
// legs that hang from a bench and swing: seen from under the table, from the knees down
function dangling(who, st) {
  const M = PE.M, I = PE.E.ink, i = who === "boy" ? 0 : 1, [x, y, k] = PL.VIEWS.DOOR_B.feet[i], t = st.t ?? 0, am = st.swing ?? 1, P = personOf(who), g = i ? 0.2 : 0.23, cl = i ? { f: M.peltL, d: M.peltD } : { f: M.h4, d: mixC(M.h4, I, 0.42) }, so = { f: M.peltL, d: M.peltD, l: M.snowL }, lw = R1(0.03 * k), at = {}; let s = "", top = "";
  [-1, 1].forEach((sd) => { const a = (sd < 0 ? Math.sin(t * 3.1 + i) : Math.sin(t * 3.1 + i + 2.3)) * 11 * am + sd * -3, r = a * D, K = [x + sd * g * k, y], L = 0.62 * k, A = [K[0] + Math.sin(r) * L, K[1] + Math.cos(r) * L], n = [Math.cos(r), -Math.sin(r)], q = (u, v) => [K[0] + Math.sin(r) * u * L + n[0] * v * k, K[1] + Math.cos(r) * u * L + n[1] * v * k], id = PE.uid("dl"), ft = a * 0.5 + (i ? -4 : 5), c = Math.cos((ft + (i ? 180 - 158 : 22)) * D), z = Math.sin((ft + (i ? 180 - 158 : 22)) * D), di = i ? -1 : 1, W = (u, v) => [A[0] + (u * c * di - v * z * di) * k, A[1] + (u * z + v * c) * k];
    const leg = path([[x + sd * g * 1.05 * k - 0.2 * k, 90, 1], [x + sd * g * 1.05 * k + 0.2 * k, 90, 1], [K[0] + 0.19 * k, y - 0.2 * k], q(0.05, 0.172), q(0.5, 0.15), [...q(0.86, 0.125), 1], [...q(0.86, -0.125), 1], q(0.5, -0.15), q(0.05, -0.172), [K[0] - 0.19 * k, y - 0.2 * k]]);
    const sock = path([[...q(0.7, -0.128), 1], [...q(0.7, 0.128), 1], q(0.9, 0.12), W(0.2, 0.05), W(0.36, 0.13), W(0.4, 0.22), W(0.3, 0.29), W(0.08, 0.29), W(-0.1, 0.27), W(-0.15, 0.16), q(0.9, -0.12)]);
    s += `<path d="${sock}" fill="${so.f}" stroke="${I}" stroke-width="${2 * lw}" stroke-linejoin="round"/><clipPath id="${id}"><path d="${sock}"/></clipPath><path d="${sock}" fill="${so.f}"/><g clip-path="url(#${id})"><path d="${path([W(-0.2, 0.2), W(0.06, 0.2), W(0.42, 0.22), W(0.4, 0.4), W(-0.2, 0.4)])}" fill="${so.d}" opacity=".75"/>${[0.78, 0.88, 0.98].map((u) => taperLine([q(u, -0.13), q(u + 0.03, 0), q(u, 0.13)], 0.018 * k, { a: 0, b: 0, col: mixC(so.d, I, 0.25) })).join("")}</g>`;
    s += `<path d="${leg}" fill="${cl.f}" stroke="${I}" stroke-width="${2 * lw}" stroke-linejoin="round"/><clipPath id="${id}l"><path d="${leg}"/></clipPath><path d="${leg}" fill="${cl.f}"/><g clip-path="url(#${id}l)"><path d="${path([[x + sd * g * k - 0.24 * k, 90], [x + sd * g * k - 0.1 * k, 90], [K[0] - 0.09 * k, y], q(0.5, -0.06), q(0.95, -0.05), q(0.95, -0.3), q(0, -0.4)])}" fill="${cl.d}" opacity=".8"/>${taperLine([q(-0.1, 0.1), q(-0.02, 0.02), q(0.03, -0.09)], 0.02 * k, { col: mixC(cl.d, I, 0.4) })}${i ? "" : taperLine([q(0.8, -0.14), q(0.82, 0), q(0.8, 0.14)], 0.016 * k, { a: 0, b: 0, col: mixC(cl.d, I, 0.4) })}</g>`; at[sd < 0 ? "footL" : "footR"] = W(0.3, 0.2).map(R1); });
  if (i) { const h = [[x - 0.52 * k, 90, 1], [x + 0.52 * k, 90, 1], [x + 0.56 * k, y - 0.36 * k], [x + 0.57 * k, y - 0.2 * k, 1], [x + 0.2 * k, y - 0.15 * k], [x - 0.2 * k, y - 0.18 * k], [x - 0.56 * k, y - 0.2 * k, 1], [x - 0.55 * k, y - 0.36 * k]], d = path(h), id = PE.uid("dh"); top = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.h2}" stroke="${I}" stroke-width="${2 * lw}" stroke-linejoin="round"/><g clip-path="url(#${id})"><path d="${d}" fill="${M.h2}"/><path d="${path([[x - 0.6 * k, y - 0.3 * k], [x, y - 0.25 * k], [x + 0.6 * k, y - 0.3 * k], [x + 0.6 * k, y - 0.22 * k], [x, y - 0.17 * k], [x - 0.6 * k, y - 0.22 * k]])}" fill="${M.h1}"/>${[-0.3, -0.02, 0.26].map((v) => taperLine([[x + v * k, 100], [x + (v + 0.02) * k, y - 0.4 * k], [x + (v - 0.01) * k, y - 0.2 * k]], 0.03 * k, { col: mixC(M.h2, I, 0.45), a: 0.5, b: 0.1 })).join("")}</g>`; }
  void P; return { back: s + top, front: "", hands: "", all: s + top, at };
}
const BOY = {
  reachTwig(st) { const t = st.t ?? 0, u = st.u ?? 1, mi = st.miss ?? 0, V = PL.VIEWS.FULL, H = headOf("boy", st, "FULL"), k = H.k, tw = st.twig ?? [V.bundle.tips[0] + 20, V.bundle.tips[1] + 6], F = lay("boy", { ...st, dx: (st.dx ?? 0) + (64 - 10 * mi) * u, dy: (st.dy ?? 0) - (84 - 40 * mi) * u, head: { ...(st.head ?? {}), pitch: (st.head?.pitch ?? H.pitch) - 8 * u + 8 * mi, roll: -7 * u } }, "FULL", { yaw: -34, expr: { from: { from: "calm", to: "reach", u }, to: "puzzled", u: mi }, look: [-0.85, lerp(-0.4, 0.1, mi)], pose: { bend: 4 + 7 * u - 4 * mi, side: 3 * u, root: [0, personOf("boy").prop.hip + 0.03 * u, 0] } }), S = F.scr(-1), O = F.scr(1), h = F.px(F.J().pelvis);
    F.to(O, [h[0] + 0.24 * k, h[1] - 0.1 * k], { z: 0.3, aim: [-0.5, 0.75, 0.2], pose: "relax", swing: 24 }); const p = L2([H.x - 0.34 * k, H.y + 1.5 * k], [tw[0] + 0.03 * k, tw[1] + 0.02 * k], u); p[0] -= 0.02 * k * mi; p[1] += 0.5 * k * mi + Math.sin(t * 7) * 0.008 * k * u; F.to(S, p, { z: lerp(0.35, -0.12, sm(0, 0.5, u)), aim: [lerp(-0.5, -0.62, u), lerp(0.55, -0.76, sm(0, 0.7, u)), 0.1], palm: [-0.3, -0.3, -1], pose: "palm", to: "peHold", u: mi, swing: 26 }); return done(F, FAR, (at) => ({ hand: at.handL })); },
  clap: (st) => clapping("boy", st, 3.1), danglingFeet: (st) => dangling("boy", st),
};
const TOT = {
  tableEat(st) { const t = st.t ?? 0, H = headOf("tot", st, "FULL"), k = H.k, b = { x: H.x + 0.04 * k, y: 800, w: 0.62 * k, ...(st.bowl ?? {}) }, sp = st.spoon ?? eatClock(t, 2.1, 0.5), F = lay("tot", { ...st, dy: (st.dy ?? 0) + 5 * sp }, "FULL", { yaw: 6, expr: { from: "calm", to: "eat", u: sm(0.6, 0.95, sp) }, look: [0.5, lerp(0.1, 0.4, sp)], pose: { bend: 8 + 4 * sp } }), S = F.scr(-1), O = F.scr(1); F.to(O, [b.x + b.w * 0.5, b.y - 0.02 * k], { z: 0.6, aim: [-0.5, -0.3, 0.7], palm: [-1, 0, 0], pose: "hold", swing: 32 }); const m = spoonOf(F, S, b, [H.x - 0.02 * k, H.y + 0.38 * k], sp, 0.66); return atTable(done(F, HANDS, m), st); },
  clap: (st) => clapping("tot", st, 3.6), danglingFeet: (st) => dangling("tot", st),
};
const call = (who, T) => (pose, st = {}) => { if (!T[pose]) throw new Error(`pe-home: ${who} has no pose "${pose}" (have ${Object.keys(T).join(", ")})`); return T[pose](st); };
export const mum = call("mum", MUM), dad = call("dad", DAD), gramps = call("gramps", GRAMPS), boy = call("boy", BOY), tot = call("tot", TOT);
export const POSES = { mum: Object.keys(MUM), dad: Object.keys(DAD), gramps: Object.keys(GRAMPS), boy: Object.keys(BOY), tot: Object.keys(TOT) };
void seated; void alone; 
