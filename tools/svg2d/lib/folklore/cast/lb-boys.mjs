// Count the brothers (Lobizón): NICO, BRUNO, PAPA AND THE BROTHERS IN EVERY SHOT (designer B1). Bodies: base/people/lobizon-boys.mjs, faces: cast/lb-boys-heads.mjs (names of expr there), places: legend-lb-plan.mjs.
// ============================== USAGE ==============================
//   import { who, bigHand, fingersUnder, palms, shake01 } from "./folklore/cast/lb-boys.mjs";       per frame: LB.resetIds(); LB.mood(...) FIRST
//   const n = who("nico", null, t, "BARN", { push: u, expr: "calm", wind: [0.05, 0] });      svg += n.svg          (null = the move that belongs to this view)
//     -> { svg, back, front, at }   svg = back + front. Something between body and hands (a wall lamp, the other boy's hand): back -> thing -> front.   at (screen px): crown chin mouth nose eyeL eyeR ear neckTop | handL handR (grips), wristL wristR, elbowL elbowR, shoulderL shoulderR (HIS left / right) | feetL feetR, belt, chest, k | + what the move names
//   o for every move: x, y, k, yaw, pitch, roll (over BP's head numbers), dx, dy px | expr, look, talk, blink, tears | rim { side, col, a } | wind [x, y] hh (hair, cloth) , lag [x, y] hh (cloth and hair that come late: about -0.5 * speed in hh per 0.2 s) | shake px | breath 0..2 | lean, side, turn deg on top of the pose | grips { L: [x, y], R: [x, y] } (hands go there) , hands { R: { pose, aim, z, swing, to, u } } | held { R: (grip) => svg } (lies under that hand's thumb) | straw, tired 0..1 | seed
//   all 0..1 numbers are EASED BY YOU. Moves that run by themselves say so.
//   NICO           view    numbers (0..1 if nothing else is said)
//   holdKey        BARN    push (arms further out, up on his toes, leans), key: false (you draw it; at.key { x, y, ang, len })
//   holdKey        KEYF    take (the key goes to Bruno and leaves with his hand: draw takeHand after him), nod, blanket: true
//   turnHands      DOORN   turn (0 palms down .. 1 backs down; palms to him), part (hands apart, he looks between), straw 0..1
//   stand          CROSS, CROSSN, anywhere     hands hang.   o.up 0..1 looks up (pitch, look)
//   kneelUp        INSHUT  rise (from sitting on his heels up on his knees, one hand out: no!), out 0..1 (the hand)
//   sit            STRAW   asleep 0..1 (sinks to Bruno's side, head down), jolt -1..1 (he is shaken), laugh 0..1 (head back, shoulders; runs by itself), lash [x, y] (snort in his hair), hold: false (his hand is not on his knee: use grips)
//   sunk           MOONF   sleeps against the wall; hand: at.hand = where Bruno's hand holds his (draw moonHand after him)
//   sleeve         SLIT    grip (his hand closes on Bruno's sleeve; draw him AFTER Bruno)
//   run            RUN     stop (0 runs .. 1 stands, held back), phase clock t runs by itself (o.tempo 1), arms out
//   beat           SHUT    fists: [beat times s] (left, right, left ...; absolute, as t)
//   ear            EAR     press, hand on the wood.      sitDoor SIT  leanTo (his head on Bruno's side), hand flat at o.grips.R
//   down           UNDER   u (comes down from above), palm on the wood BP.UNDER.palm.       wait WAIT  u (0 waits .. 1 hope gone)
//   BRUNO
//   reach          BARN    reach (the hand comes up and stops)      | lock  LOCK  lift, tug -1..1 (the lock hangs from at.lock { x, y, ang, r }), look up with o.up 0..1       | lockLow DEAD sink (hand with the lock sinks; at.lock)
//   pullDoor       INSHUT  pull (0 leans back with his weight .. 1 shut), key 0..1 (turns the key in the lock)
//   hangKey        NECK    hang (0 cord held before him .. 1 round his neck), pat (his hand on the key), at.key
//   sit            STRAW   offer (open hand toward Nico), shakeHim (hand on Nico's shoulder; at.handR), wipe (wipes his eyes), rub (rubs Nico's hair; runs by itself while > 0), wall 0..1 (pressed to the wall 17 .. 0 relief), laugh 0..1
//   listen SLIT  (body; head by yaw / look)     | run RUN stop, arm (throws the arm out in front of Nico)     | shoulder SHUT  hit (0 back .. 1 against the door)     | sitDoor SIT  round 0..1 (arm round Nico)
//   PAPA, br2..br5 far:  walkOut PATHOUT, walkIn PATHIN  lamp: true | false, stepping by itself (o.tempo; 1 = 1.06 s for two steps; o.phase), papa: onShoulder [x, y] (hand on the youngest), count 0..1 (counting finger).    at.lamp = where the lantern hangs (drawn: PR.lantern; burn)
//   CLOSE-UPS (svg only, no body)
//   takeHand({ t, take })                                                 KEYF: Bruno's hand from the right, closes round the key, pulls it out. -> { svg, at }   draw AFTER Nico with who(..., { take })
//   fingersUnder({ x, y, w, out, wave -1..1, who: "nico" | "mateo", earth 0..1, ribbon: (wrist {x, y, w, ang}) => svg })     GAP, UNDER: x, y = BP's fingers (y = the ground in front of the door), w = width of the hand.  Draw it over the gap, the DOOR (or its lower edge) after it.
//   palms({ in, shut, t, x, y })                                         PALMS: Bruno's open hand waits, Nico's comes and lies down in it, the big one closes
//   moonHand({ letGo, t }, n.at.hand)                                    MOONF: Bruno's hand on Nico's; letGo opens and pulls back to the right
//   bigHand(who, { x, y (grip), ang, k, side, pose, to, u, from: [x, y], held })     any other hand alone
// ===================================================================
import * as LB from "../../legend-lb-look.mjs";
import * as BP from "../../legend-lb-plan.mjs";
import * as PR from "../../legend-lb-props.mjs";
import "../base/moves.mjs";   // first: the base files import each other in a ring
import { MOVES } from "../base/moves.mjs";
import { walkPose } from "../base/moves-ground.mjs";
import { scene, camera, reach, within, solved, resetIds } from "../base/figure.mjs";
import { hand as handArt, arm as armArt, gripOf, path, taperLine, INK, HANDS as SHAPE } from "../base/limbs.mjs";
import { standing } from "../base/stand.mjs";
import { makeNico, makeBruno, makeMan, wing } from "../base/people/lobizon-boys.mjs";
import { blinkNow, laughBeat } from "./lb-boys-heads.mjs";
import { lighten } from "./eg-headkit.mjs";
import { logArm, logHand } from "../../limbs.mjs";
import { add, sub, mul, dot, len, unit, mv, Ry } from "../../kit/skeleton.mjs";
const { M, lerp, clamp, mix, hash } = LB, D = Math.PI / 180, TAU = Math.PI * 2, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, sst = (a, b, v) => sm((v - a) / (b - a)), L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), sdOf = (S) => (S === "L" ? 1 : -1), f1 = (v) => Math.round(v * 10) / 10;
const NAMES = ["nico", "bruno", "papa", "br2", "br3", "br4", "br5"], SEED = { nico: 3, bruno: 7, papa: 21, br2: 22, br3: 23, br4: 24, br5: 25 };
// a fist round a stick, simple: mitten, short thumb across
SHAPE.lbHold ??= { ...SHAPE.fist, t: [[0.3, -0.27], [0.38, -0.255], [0.46, -0.225], [0.53, -0.175]], tw: [0.095, 0.085], n: [[[0.73, -0.01], [0.63, 0.005], [0.52, 0.0]], [[0.715, 0.145], [0.62, 0.14], [0.52, 0.125]]] };
// ---------- one person per light (the colours of the moment)
const KEPT = new Map(), person = (name) => { const key = `${name}|${M.skin}${M.poncho}${M.linen}${M.pBrown}${M.kerch}${M.trous}`; if (!KEPT.has(key)) { if (KEPT.size > 80) KEPT.clear(); KEPT.set(key, name === "nico" ? makeNico() : name === "bruno" ? makeBruno() : makeMan(NAMES.indexOf(name) - 2)); } return KEPT.get(key); };
const ids = (svg) => { const u = LB.uid("p") + "_"; return svg.replace(/(id="|#)mb/g, `$1${u}`); };

// ---------- a person laid into the picture: his HEAD sits on the view's numbers, everything else follows from the joints
function lay(name, o, t, VIEW, b = {}) {
  const P = person(name), V = BP.VIEWS[VIEW] ?? { heads: {} }, h0 = V.heads[name] ?? { x: 540, y: 900, k: 200, yaw: 0 }, H = { yaw: 0, pitch: 0, roll: 0, ...h0, ...(b.head ?? {}) }, sd = SEED[name];
  for (const q of ["x", "y", "k", "yaw", "pitch", "roll"]) if (o[q] !== undefined) H[q] = o[q];
  const br = Math.sin(t * 1.9 + sd) * (o.breath ?? 1), sk = (o.shake ?? 0) * Math.sin(t * 58), k = H.k; H.x += (o.dx ?? 0) + (b.dx ?? 0) * k + sk; H.y += (o.dy ?? 0) + (b.dy ?? 0) * k - 0.006 * k * br; H.pitch += b.nod ?? 0; H.roll += b.tilt3 ?? 0;
  const yaw = (b.yaw ?? H.yaw) + (o.turn ?? 0), turn = ((H.yaw - yaw + 540) % 360) - 180, back = Math.abs(((yaw + 540) % 360) - 180) > 90, pose = { pitch: 0, bend: 0, side: 0, ...(b.pose ?? {}) }; pose.bend += o.lean ?? 0; pose.side += o.side ?? 0; pose.breath = br; pose.breathAmp = b.breathAmp ?? 0.02;
  pose.head = { yaw: clamp(turn, -76, 76), nod: clamp(H.pitch * 0.9, -30, 32), tilt: H.roll * (back ? -1 : 1), ...(b.neck ?? {}) };
  const q = standing(P, { t, yaw, pos: [0, 0, 0], stance: b.stance, pose, ...(b.L ? { L: b.L } : {}), ...(b.R ? { R: b.R } : {}) }); if (b.feet) q.pose.feet = b.feet; q._s = null;
  const tilt = b.tilt ?? 0.08, c0 = camera({ x: 0, y: 0, k, yaw: 0, tilt }), p = c0.px(solved(q).J.head), lt = o.light ?? o.rim?.side ?? 1, cam = { ...camera({ x: H.x - p[0], y: H.y - p[1], k, yaw: 0, tilt }), lt };
  q.hd = { x: H.x, y: H.y, k, yaw: ((H.yaw + 540) % 360) - 180, pitch: H.pitch, roll: H.roll, ...(o.straw !== undefined || b.straw !== undefined ? { straw: o.straw ?? b.straw } : {}), ...(o.tired !== undefined || b.tired !== undefined ? { tired: o.tired ?? b.tired } : {}), ...(o.lash ? { lash: o.lash } : {}), ...(o.seed !== undefined ? { seed: o.seed } : {}) };
  const wi = o.wind ?? [0, 0], la = o.lag ?? b.lag ?? [0, 0]; q.wind = [wi[0] * (0.75 + 0.25 * Math.sin(t * 2.3 + sd) + 0.12 * Math.sin(t * 5.7 + sd)) + la[0] * 0.6, wi[1] + la[1] * 0.6]; q.lag = la; q.rim = o.rim || undefined; q.lt = lt; q.keyCord = o.keyCord ?? b.keyCord ?? 0; q.keyHide = b.keyHide; q.hemY = b.hemY;
  q.face = { expr: o.expr ?? b.expr ?? "calm", look: o.look ?? b.look ?? [0, 0], talk: Math.max(o.talk ?? 0, b.talk ?? 0), blink: o.blink ?? (b.shut ? 0 : blinkNow(t, sd)), ...(o.tears != null || b.tears != null ? { tears: o.tears ?? b.tears } : {}) }; q.swing = { braid: null, skirt: { o: [q.wind[0] * 0.5, 0, 0], tw: 0, fl: 0 } };
  const F = { q, cam, H, k, t, o, P, name, V, extra: {} }; F.zc = solved(q).J.chest[2];
  F.w = ([x, y], z = 0) => [(x - cam.x) / k, (cam.y - y + z * k * cam.tilt) / k, z]; F.px = (p3) => cam.px(p3).slice(0, 2); F.J = () => solved(q).J; F.up = (a, d) => [H.x + a * k, H.y + d * k];
  // hand S to a screen point. aim, palm = screen directions [right, down, toward us]; z = hh in front of (toward us) the chest
  F.to = (S, p, g = {}) => {
    const over = o.hands?.[S] ?? {}, G = { z: 0.4, pose: "relax", aim: [0, -1, 0.2], ...g, ...over }, at = o.grips?.[S] ?? p, v = ([x, y, z = 0]) => [x, -y, z], q0 = { p: F.w(at, F.zc + G.z), aim: v(G.aim), palm: G.palm ? v(G.palm) : undefined, pose: G.pose, to: G.to, u: G.u, swing: G.swing ?? 28, ...(G.pole ? { pole: G.pole } : {}), side: G.side };
    const lay1 = () => { const w = within(q, S, q0, 0.985); reach(q, S, w.p, w); if (G.elbow) { const sh = solved(q).J["shoulder" + S], E = F.w(G.elbow, sh[2] + (G.elbow[2] ?? 0)), m = mul(add(sh, w.p), 0.5); q.pose.hands[S].elbow = add(m, mul(unit(sub(E, m)), 3)); q._s = null; } }; lay1();
    for (let i = 0; i < 5; i++) { const J = F.J(), f = unit(sub(J["wrist" + S], J["elbow" + S])), a = unit(q0.aim), c = clamp(dot(a, f), -1, 1), max = G.bend ?? 52; if (Math.acos(c) / D <= max + 1) break; let s = sub(a, mul(f, c)); if (len(s) < 1e-3) s = [0, 0, 1]; q0.aim = add(mul(f, Math.cos(max * D)), mul(unit(s), Math.sin(max * D))); lay1(); }
    if (o.held?.[S]) q.hands[S].held = () => o.held[S](F.px(q.hands[S].target)); else if (G.held) q.hands[S].held = () => G.held(F.px(q.hands[S].target)); (F.layer ??= {})[S] = G.layer; return F;
  };
  F.scr = (sx) => { const J = F.J(); return (cam.px(J.shoulderL)[0] < cam.px(J.shoulderR)[0]) === (sx < 0) ? "L" : "R"; };   // which of his arms is the SCREEN left (-1) / right (1) one
  return F;
}
const EMPTY = { lower: "", torso: "", headBack: "", headFront: "" };
// what hangs over the shoulders in 2: a thick striped blanket, open in front
function blanket(F) { const J = F.J(), k = F.k, w = Math.max(3.5, 0.024 * k), n = F.px(J.neck), L = F.px(J.shoulderL), R = F.px(J.shoulderR), a = L[0] < R[0] ? L : R, b = L[0] < R[0] ? R : L, c = M.b1, cd = M.b1d; let s = "";
  for (const [p, g] of [[a, -1], [b, 1]]) { const T = (x, y, ...r) => [p[0] + g * x * k, p[1] + y * k, ...r], q = [[n[0] + g * 0.13 * k, n[1] - 0.09 * k, 1], T(-0.02, -0.17), T(0.2, -0.08), T(0.34, 0.24), T(0.42, 0.9), T(0.47, 1.9, 1), T(-0.12, 1.95, 1), T(-0.05, 1.2), T(-0.02, 0.62), T(-0.13, 0.2), [n[0] + g * 0.16 * k, n[1] + 0.12 * k, 1]], d = path(q), id = LB.uid("bl"), bar = (y, h, col) => `<path d="${path([T(-0.4, y - 0.12, 1), T(0.1, y), T(0.6, y - 0.02, 1), T(0.6, y + h - 0.02, 1), T(0.1, y + h), T(-0.4, y + h - 0.12, 1)])}" fill="${col}"/>`; s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/><g clip-path="url(#${id})">` + bar(0.42, 0.1, M.stripe) + bar(0.58, 0.05, M.b3) + bar(1.02, 0.1, M.stripe) + bar(1.18, 0.05, M.b3) + bar(1.62, 0.1, M.stripe) + `<path d="${d}" fill="${cd}" opacity=".45" transform="translate(${f1(-0.3 * k * F.cam.lt)} ${f1(0.1 * k)})"/>` + taperLine([T(0.05, -0.05), T(0.14, 0.3), T(0.12, 0.8)], w * 0.8, { a: 0.4, b: 0.6, col: mix(cd, INK, 0.3) }) + taperLine([T(-0.02, 0.05), T(0.04, 0.5), T(0.02, 1.2)], w * 0.8, { a: 0.4, b: 0.6, col: mix(cd, INK, 0.3) }) + `</g>`; if (F.q.rim) s += taperLine([T(0.0, -0.14), T(0.19, -0.05), T(0.32, 0.25)], F.q.rim.side === g ? w * 1.5 : 0.01, { a: 0.3, b: 0.5, col: F.q.rim.col, op: F.q.rim.a }); }
  return s; }
// ---------- all of him, in one order that never flickers: what lies behind, body, near arms with their cloth, head, hands before the face
function compose(F, more) {
  const { q, cam, P } = F, J = F.J(), zc = cam.z(J.chest), S2 = ["L", "R"]; resetIds(); const d = P.draw(q, cam), B = { headBack: ids(d.headBack ?? ""), lower: ids(d.lower ?? ""), torso: ids(d.torso ?? ""), head: ids(d.headFront ?? "") }, A = {}, W = {}, lay_ = {};
  for (const S of S2) { resetIds(); A[S] = ids(scene([{ ...q, P: { ...P, draw: () => EMPTY }, hide: { L: S !== "L", R: S !== "R" } }], [], cam).svg); const zw = (cam.z(J["wrist" + S]) + cam.z(J["elbow" + S])) / 2 - zc, zs = cam.z(J["shoulder" + S]) - zc; lay_[S] = F.layer?.[S] ?? (zw < -0.08 ? "back" : "front"); W[S] = P.poncho && !F.noWing?.[S] ? { svg: wing(q, S, cam, P).svg, back: zs < -0.24 * (P.prop.sw / 0.34) } : { svg: "", back: false }; }
  const far = S2.slice().sort((a, b) => cam.z(J["shoulder" + a]) - cam.z(J["shoulder" + b])), pick = (l) => far.filter((S) => lay_[S] === l).map((S) => A[S] + (l === "front" || W[S].back ? "" : "")).join("");
  // the cloth of an arm lies over that arm; a far arm's cloth behind the body
  let back = B.headBack, front = ""; for (const S of far) if (lay_[S] === "back") back += A[S]; for (const S of far) if (W[S].back) { if (lay_[S] === "front") { back += A[S]; lay_[S] = "done"; } back += W[S].svg; } void pick;
  back += d.lowerOver ? B.torso + B.lower : B.lower + B.torso; back += F.onBody?.(F) ?? "";
  for (const S of far) { if (lay_[S] === "front") front += A[S]; if (!W[S].back) front += W[S].svg; } if (F.q.wrap) front += blanket(F); if (F.redraw) front = F.redraw(front, A, W); front += B.head; for (const S of far) if (lay_[S] === "top") front += A[S];
  const j = (n) => F.px(J[n]).map(f1), hd = d.at ?? {}, at = { ...hd, k: F.k, chest: j("chest"), belt: j("pelvis"), feetL: j("ball" + "L"), feetR: j("ballR") }; for (const S of S2) { at["hand" + S] = (q.hands[S]?.target ? F.px(q.hands[S].target) : F.px(J["wrist" + S])).map(f1); at["wrist" + S] = j("wrist" + S); at["elbow" + S] = j("elbow" + S); at["shoulder" + S] = j("shoulder" + S); }
  Object.assign(at, F.extra, more?.(at) ?? {}); const tol = clamp(0.0022 * F.k, 0.35, 0.7); back = lighten(back, tol); front = lighten(front, tol); const u = LB.uid("o") + "_"; back = back.replace(/(id="|#)eg/g, `$1${u}b`); front = front.replace(/(id="|#)eg/g, `$1${u}f`); return { svg: back + front, back, front, at };
}
const feet = (P, L) => Object.fromEntries(["L", "R"].map((S, i) => [S, { ball: [L[i][0], L[i][1] ?? 0, L[i][2]], yaw: L[i][3] ?? 0, pitch: L[i][4] ?? 0, planted: !(L[i][4] || L[i][1] > 0.02), flat: false }]));
const seat = (P, o = {}) => ({ root: [0, o.y ?? 0.42, 0], pitch: o.pitch ?? 6, bend: o.bend ?? 8, legPoles: o.poles ?? { L: [1, 0.55, 0.55], R: [-1, 0.55, 0.55] } });
const crossed = (P, z = 1) => { const L = (P.prop.hip - P.prop.ankle) * z; return feet(P, [[-0.06 * L - 0.1, 0.05, 0.62 * L, -58], [0.1 * L + 0.12, 0.02, 0.8 * L, 62]]); };

// ============================== NICO ==============================
const NICO = {
  stand: (o, t, V) => { const up = o.up ?? 0; return lay("nico", o, t, V, { nod: -18 * up, look: [0, -0.5 * up], yaw: undefined, keepHands: true }); },
  holdKey(o, t, V) {
    const u = o.push ?? 0, K = V === "KEYF", ta = o.take ?? 0, nod = o.nod ?? 0;
    if (K) { const F = lay("nico", o, t, V, { yaw: 8, nod: 9 * Math.sin(Math.PI * nod), look: [0.45, -0.55], expr: "calm", pose: { bend: 2 } }), k = F.k, kx = BP.VIEWS.KEYF.key, x = kx.x - 0.11 * k * sst(0.4, 1, ta), y = kx.y + 0.14 * k * sst(0.45, 1, ta), S = F.scr(-1), O = F.scr(1); F.q.wrap = o.blanket !== false; const key = { x: kx.x + 14, y: kx.y - 14, ang: -14, len: kx.len }; F.extra.key = key;
      F.to(S, [x - 0.27 * k, y + 0.06 * k], { z: 0.75, aim: [0.94, -0.18, 0.25], palm: [0, -0.8, 0.6], pose: "button", to: "palm", u: 0.6 * sst(0.3, 0.7, ta), swing: 34, side: 1 }).to(O, [x + 0.05 * k, y + 0.09 * k], { z: 0.75, aim: [-0.8, -0.35, 0.3], palm: [0, -0.8, 0.6], pose: "button", to: "palm", u: 0.6 * sst(0.3, 0.7, ta), swing: 30 });
      if (o.key !== false && ta < 0.42) F.q.hands[S].held = () => PR.key(key).svg; F.redraw = (s, A) => s + A[O] + A[S]; return F; }
    const F = lay("nico", o, t, V, { yaw: 46, dx: 0.2 * u, dy: -0.1 * u + 0.02, pose: { root: [0, NP.hip - 0.014 + 0.1 * u, 0.0], pitch: 7 * u, bend: 3 + 5 * u }, feet: feet(person("nico"), [[0.2, 0, 0.16, 12, 34 * u], [-0.19, 0, 0.02, -8, 38 * u]]), look: [0.6, -0.3], expr: "calm", nod: -5 }), k = F.k, kx = BP.VIEWS.BARN.key, z = k / 178, m = [F.H.x + (0.98 + 0.12 * u) * k, F.H.y + (1.0 - 0.1 * u) * k], S = F.scr(-1), O = F.scr(1), key = { x: m[0] + 0.12 * k, y: m[1] - 0.05 * k, ang: -7, len: (kx.len + 0) * z }; F.extra.key = key;
    F.to(S, [m[0] - 0.13 * k, m[1] + 0.04 * k], { z: 0.42, aim: [0.96, -0.1, 0.25], palm: [0.1, -0.9, 0.35], pose: "hold", swing: 12 }).to(O, [m[0] + 0.24 * k, m[1] + 0.0 * k], { z: 0.05, aim: [0.96, -0.12, -0.1], palm: [0.1, -0.9, 0.35], pose: "hold", swing: 12 });
    if (o.key !== false) F.q.hands[S].held = () => PR.key(key).svg; return F;
  },
  turnHands(o, t, V) {
    const u = o.turn ?? 0, p = o.part ?? 0, F = lay("nico", o, t, V, { yaw: 0, straw: 0.75, look: [0.1, 0.75], expr: "guilty", pose: { bend: 6 } }), k = F.k, hx = BP.VIEWS.DOORN.hands, c = Math.cos(Math.PI * u), y = hx.y - 0.06 * k * Math.sin(Math.PI * u);
    for (const g of [-1, 1]) { const S = F.scr(g); F.to(S, [F.H.x + g * (0.36 + 0.16 * p) * k, y + 0.02 * k * g * Math.sin(t * 1.3)], { z: 0.7, aim: [g * -0.12, -0.9, 0.32], palm: [g * 0.25 * Math.sin(Math.PI * u), 0.1, c], pose: "palm", to: "relax", u: 0.5 * Math.sin(Math.PI * u), side: undefined, swing: 26, layer: "front" }); }
    return F;
  },
  kneelUp(o, t, V) {
    const u = o.rise ?? 1, out = o.out ?? u, P = person("nico"), y = lerp(0.62, 0.86, u), F = lay("nico", o, t, V, { yaw: 50, dy: lerp(0.24, 0, u), dx: 0.12 * u, tilt: 0.1, look: [0.8, -0.35], expr: { from: "ask", to: "stare", u }, pose: { root: [0, y, 0], pitch: 8 * u, bend: lerp(8, 4, u), legPoles: { L: [0.15, -1, 0.5], R: [-0.15, -1, 0.5] } }, feet: feet(P, [[0.2, 0.05, -0.72, 0, 74], [-0.2, 0.05, -0.72, 0, 74]]) }), k = F.k, S = F.scr(1), O = F.scr(-1);
    F.to(O, L2(F.up(0.2, 1.5), F.up(0.95, 0.95), out), { z: 0.5, aim: L2([0.4, 0.9, 0.2], [0.9, -0.35, 0.2], out), palm: [0.5, 0, 0.8], pose: "relax", to: "palm", u: out, swing: 20 }).to(S, F.up(0.42, 1.55), { z: 0.0, aim: [0.4, 0.9, 0.2], pose: "relax" }); return F;
  },
  sit(o, t, V) {
    const a = o.asleep ?? 0, j = o.jolt ?? 0, la = o.laugh ?? 0, lb = la * laughBeat(t), P = person("nico"), F = lay("nico", o, t, V, { yaw: lerp(26, 34, a), dx: 0.1 * a + 0.05 * j, dy: 0.1 * a - 0.02 * lb * 2, nod: 14 * a - 15 * la + 4 * lb, tilt3: 13 * a + 5 * j - 5 * la, tilt: 0.3, shut: a > 0.5, look: [0.5, 0.2], expr: la > 0 ? { from: "understand", to: "laughOut", u: Math.min(1, la * 1.2) } : a > 0.5 ? "sleep" : "calm", talk: lb * 0.5, straw: 0.4, pose: { ...seat(P, { y: 0.36, pitch: 4 - 8 * la, bend: 8 + 6 * a - 6 * la }), side: 7 * a + 3 * j }, feet: feet(P, [[0.34, 0, 0.86, 14], [-0.2, 0, 0.74, -16]]) }), k = F.k, S = F.scr(1), O = F.scr(-1);
    F.to(O, F.up(-0.14 - 0.03 * j, 1.62 - 0.05 * lb), { z: 0.62, aim: [0.5, 0.8, 0.3], palm: [0, 0.6, -0.7], pose: "relax", swing: 30 }).to(S, F.up(0.56, 1.58 - 0.05 * lb), { z: 0.5, aim: [0.35, 0.85, 0.3], palm: [0, 0.6, -0.7], pose: "relax", swing: 26 }); return F;
  },
  sunk(o, t, V) {
    const P = person("nico"), F = lay("nico", o, t, V, { yaw: 26, tilt3: 11, tilt: 0.2, shut: true, expr: "sleep", straw: 0.4, breathAmp: 0.03, pose: { ...seat(P, { y: 0.36, pitch: -6, bend: 14 }), side: -5 }, feet: feet(P, [[0.3, 0, 0.86, 14], [-0.24, 0, 0.8, -16]]) }), S = F.scr(1), O = F.scr(-1); void O;
    F.to(S, F.up(0.92, 1.3), { z: 0.55, aim: [0.86, 0.42, 0.25], palm: [0, 0.8, -0.5], pose: "relax", swing: 24, layer: "front" }); F.extra.hand = null; return F;
  },
  sleeve(o, t, V) {
    const g = o.grip ?? 1, F = lay("nico", o, t, V, { yaw: 26, expr: "freeze", look: [0.3, -0.05], pose: { bend: 2 } }), S = F.scr(1); F.to(S, L2(F.up(0.5, 1.5), F.up(0.72, 0.98), g), { z: 0.55, aim: L2([0.2, 0.9, 0.2], [0.8, -0.5, 0.2], g), palm: [0.2, 0.3, -0.9], pose: "relax", to: "lbHold", u: g, swing: 24, layer: "top" }); return F;
  },
  run(o, t, V) { return running("nico", o, t, V, 0.3); },
  beat(o, t, V) {
    const Q = o.fists ?? [], hit = { L: 0, R: 0 }, up = { L: 0.35, R: 0.35 }; let j = 0; Q.forEach((b, i) => { const S = i % 2 ? "R" : "L", u = t - b; if (u > -0.24 && u < 0) up[S] = Math.max(up[S], 0.35 + 0.65 * sst(-0.24, -0.08, u) * (1 - sst(-0.06, 0, u) * 0.8)); if (u >= -0.03 && u < 0.2) { hit[S] = 1 - sst(0.03, 0.2, u); j = Math.max(j, hit[S]); } });
    const F = lay("nico", o, t, V, { yaw: 176, dy: 0.02 * j, dx: 0.01 * (hit.L - hit.R), expr: "scream", nod: -10, pose: { pitch: 6, bend: 2, root: [0, NP.hip + 0.05, 0] }, feet: feet(person("nico"), [[0.24, 0, 0.1, 14, 22], [-0.22, 0, -0.1, -12, 26]]), lag: [0.02 * (hit.L - hit.R), 0] }), k = F.k;
    for (const g of [-1, 1]) { const S = F.scr(g), h = up[S], z = -0.72 + 0.24 * (h - 0.35) * 1.5; F.to(S, F.up(g * (0.66 - 0.05 * h), 0.34 - 0.62 * h + 0.03 * hit[S]), { z, aim: [g * -0.12, -0.95, -0.2], palm: [0, 0, -1], pose: "fist", swing: 58, layer: "back" }); } return F;
  },
  ear(o, t, V) {
    const u = o.press ?? 1, F = lay("nico", o, t, V, { yaw: 34, dx: -0.04 * (1 - u), tilt3: 7 * u, expr: "listen", look: [-0.3, 0.1], pose: { bend: 3, side: 5 * u } }), S = F.scr(1); F.to(S, [BP.VIEWS.EAR.wood.x0 + 150, F.H.y + 0.98 * F.k], { z: 0.5, aim: [0.2, -0.96, 0.05], palm: [0.4, 0, -0.9], pose: "palm", swing: 34, layer: "top" }); return F;
  },
  sitDoor(o, t, V) {
    const u = o.leanTo ?? 1, P = person("nico"), F = lay("nico", o, t, V, { yaw: 6, tilt3: 13 * u, dx: 0.12 * u, tilt: 0.26, tired: 0.9, expr: "alone", look: [0.1, 0.1], pose: { ...seat(P, { y: 0.34, pitch: -2, bend: 5, poles: { L: [0.3, 1, 0.6], R: [-0.3, 1, 0.6] } }), side: 6 * u }, feet: feet(P, [[0.2, 0, 0.72, 8], [-0.2, 0, 0.66, -10]]) }), S = F.scr(-1), O = F.scr(1); F.to(S, F.up(-0.72, 1.98), { z: 0.2, aim: [-0.7, 0.55, 0.4], palm: [0, 0.95, 0.2], pose: "cover", swing: 20 }).to(O, F.up(0.22, 1.42), { z: 0.75, aim: [-0.5, 0.75, 0.3], palm: [0, 0.6, -0.7], pose: "relax", swing: 24 }); return F;
  },
  down(o, t, V) {
    const u = o.u ?? 1, p = BP.VIEWS.UNDER.palm, F = lay("nico", o, t, V, { yaw: -30, dy: -1.5 * (1 - u), tilt3: -10, expr: "ask", look: [-0.55, 0.9], pose: { pitch: 24, bend: 30 }, neck: { nod: 24 } }), S = F.scr(1); F.to(S, [p.x + 0.72 * F.k, p.y + (F.H.y - 700)], { z: 0.55, aim: [-0.2, -0.95, 0.05], palm: [0, 0, -1], pose: "palm", swing: 48, layer: "top" }); return F;
  },
  wait(o, t, V) {
    const u = o.u ?? 0, F = lay("nico", o, t, V, { yaw: 40, expr: { from: "wait", to: "waitGone", u }, look: [0.4, lerp(-0.75, -0.5, u)], tired: 0.7, pose: { bend: 0 } }), S = F.scr(1); F.to(S, [BP.VIEWS.WAIT.wood.x0 + 120, F.H.y + 0.95 * F.k], { z: 0.4, aim: [0.1, -0.98, 0.05], palm: [0.3, 0, -0.9], pose: "palm", swing: 34, layer: "top" }); return F;
  },
};
const NP = { hip: 1.36 }, BH = { hip: 2.46 };
// ---------- running (both): the base's run on the spot; stop blends into a stand that is held back
const RUNS = new Map(); function running(name, o, t, V, lean) {
  const P = person(name), key = name; if (!RUNS.has(key)) { const r = MOVES.run({ a: P, dist: 60, style: "run" }); RUNS.set(key, r); } const R = RUNS.get(key), s = o.stop ?? 0, tt = 2 + (t * (o.tempo ?? 1) + SEED[name] * 0.13) % 4, st = R.at(tt).people[0], p = st.pose, A = 1 - s, mixP = (a, b) => L2(a, b, s), P0 = P.prop;
  const ft = {}; for (const S of ["L", "R"]) { const f = p.feet[S], sd = sdOf(S), g = { ball: [sd * P0.hw * 1.2, 0, S === "L" ? 0.35 : -0.15] }; ft[S] = { ...f, ball: mixP(f.ball, g.ball), pitch: (f.pitch ?? 0) * A, yaw: lerp(f.yaw ?? 0, sd * 10, s), planted: s > 0.9 ? true : f.planted }; }
  const bounce = Math.sin(TAU * tt / 0.35), F = lay(name, o, t, V, { yaw: name === "nico" ? 172 : 190, dy: -0.045 * bounce * A, feet: ft, tilt: 0.1, expr: s > 0.5 ? "stare" : "calm", lag: [0.05 * Math.sin(TAU * tt / 0.7) * A, -0.1 * A - 0.05 * bounce * A], pose: { root: mixP(p.root, [0, P0.hip - 0.05, -0.02]), pitch: lerp(p.pitch ?? 6, -4, s), bend: lerp(p.bend ?? 6, name === "nico" ? 2 : -2, s), twist: (p.twist ?? 0) * A, roll: (p.roll ?? 0) * A }, neck: { nod: 0 } });
  const ph = Math.sin(TAU * tt / 0.7), k = F.k; void lean;
  for (const g of [-1, 1]) { const S = F.scr(g), sw = ph * (S === "L" ? 1 : -1) * A; F.to(S, name === "nico" ? F.up(g * (0.98 - 0.06 * sw), 1.25 - 0.16 * sw - 0.1 * s) : F.up(g * (0.86 - 0.04 * sw), 1.72 - 0.3 * sw), { z: name === "nico" ? -0.12 - 0.2 * sw : -0.1 - 0.42 * sw, aim: name === "nico" ? [g * 0.9, 0.15, -0.3] : [g * 0.1, -0.2 - 0.3 * sw, -0.9], pose: name === "nico" ? "relax" : "fist", swing: name === "nico" ? 50 : 34 }); } return F;
}
// ============================== BRUNO ==============================
const lockOf = (F, S, o, ang = 0) => { const p = F.px(F.q.hands[S].target); return { x: f1(p[0]), y: f1(p[1]), ang, S }; };
const BRUNO = {
  stand: (o, t, V) => lay("bruno", o, t, V, {}),
  reach(o, t, V) { const u = o.reach ?? 0, F = lay("bruno", o, t, V, { yaw: -128, expr: "unwilling", look: [-0.5, 0.5], pose: { bend: 3 * u, twist: -4 * u } }), S = F.scr(-1), k = F.k; F.to(S, L2(F.up(-0.66, 2.55), F.up(-0.98, 1.18), sm(u)), { z: lerp(0.1, 0.2, u), aim: L2([-0.1, 1, 0], [-0.86, -0.42, 0.1], sm(u)), palm: [-0.2, 0.75, 0.5], pose: "relax", swing: 24, layer: "front" }); void k; return F; },
  lock(o, t, V) {
    const li = o.lift ?? 1, tug = o.tug ?? 0, up = o.up ?? 0, L = BP.VIEWS.LOCK.lock, F = lay("bruno", o, t, V, { yaw: -6, nod: -18 * up, dy: 0.02 * tug, expr: "puzzled", look: [0, lerp(0.8, -0.1, up)], keyCord: 0, pose: { bend: 6 - 3 * up } }), k = F.k, S = F.scr(1), O = F.scr(-1), p = [L.x + 0.16 * k, L.y + 0.24 * k - 0.07 * k * li + 0.12 * k * tug];
    F.to(S, p, { z: 0.8, aim: [-0.9, -0.12, 0.3], palm: [0, -0.9, 0.4], pose: "palm", to: "hold", u: 0.6, swing: 34, layer: "top" }).to(O, F.up(-0.9, 2.2), { z: 0.1, aim: [0, 1, 0.1] }); F.extra.lock = { x: L.x, y: f1(L.y - 0.07 * k * li + 0.12 * k * tug), ang: 5 * tug, r: L.r }; return F;
  },
  lockLow(o, t, V) { const u = o.sink ?? 0, F = lay("bruno", o, t, V, { yaw: 172, expr: "dread" }), S = F.scr(1); F.to(S, L2(F.up(0.98, 1.55), F.up(0.84, 2.42), sm(u)), { z: lerp(0.15, 0.05, u), aim: [0.25, 0.9, 0.1], pose: "lbHold", swing: 30, layer: "front" }); F.extra.lock = { ...lockOf(F, S, o, 4), r: 0.2 * F.k }; return F; },
  pullDoor(o, t, V) {
    const u = o.pull ?? 0, ke = o.key ?? 0, w = 1 - u, L = BP.VIEWS.INSHUT.lock, F = lay("bruno", o, t, V, { yaw: -118, dx: 0.22 * w, dy: 0.1 * w, expr: u < 0.95 ? "effort" : "sure", look: [-0.6, 0.4], keyHide: true, pose: { root: [0, BH.hip - 0.02 - 0.22 * w, 0], pitch: -17 * w, bend: 3 }, feet: feet(person("bruno"), [[0.3, 0, 0.5 * w + 0.1, 12], [-0.28, 0, -0.2, -10]]) }), k = F.k, S = F.scr(-1), O = F.scr(1), h = [L.x + 0.1 * k + 0.35 * k * w, L.y];
    F.to(S, [h[0], h[1] - 0.05 * k], { z: 0.25, aim: [-0.92, -0.2, 0.05], palm: [0, 0.2, -1], pose: "lbHold", swing: 30, layer: "front" }).to(O, u < 0.9 ? [h[0] + 0.12 * k, h[1] - 0.42 * k] : L2([h[0] + 0.12 * k, h[1] - 0.42 * k], F.up(0.7, 2.3), sst(0.9, 1, u)), { z: -0.25, aim: L2([-0.92, -0.15, 0], [0, 1, 0], sst(0.9, 1, u)), pose: "lbHold", swing: 24 }); F.extra.handle = h.map(f1); F.extra.keyTurn = ke; if (ke > 0) F.q.hands[S].side = undefined; return F;
  },
  hangKey(o, t, V) {
    const h = o.hang ?? 1, p = o.pat ?? 0, N = BP.VIEWS.NECK.key, F = lay("bruno", o, t, V, { yaw: -10, nod: 10 * Math.sin(Math.PI * h), expr: "warm", look: [-0.4, 0.3], keyCord: h > 0.75 ? 1 : 0, pose: { bend: 2 } }), k = F.k, S = F.scr(1), O = F.scr(-1), a = Math.sin(Math.PI * sst(0, 0.85, h));
    if (h < 0.999) for (const g of [-1, 1]) { const H = F.scr(g); F.to(H, h < 0.5 ? L2(F.up(g * 0.42, 0.96), F.up(g * 0.52, 0.0), sst(0, 0.5, h)) : L2(F.up(g * 0.52, 0.0), F.up(g * 0.4, 0.86), sst(0.5, 1, h)), { z: 0.4 + 0.25 * a, aim: [g * -0.35, -0.9, 0.15], palm: [0, 0.2, -1], pose: "button", swing: 48, layer: "top" }); }
    else F.to(S, L2(F.up(0.42, 1.55), F.up(0.04, 1.32), sst(0, 0.4, p)), { z: 0.62 - 0.05 * Math.sin(p * TAU * 1.5), aim: [-0.88, -0.34, 0.1], palm: [0, 0, -1], pose: "cover", swing: 40, layer: "front" }).to(O, F.up(-0.9, 2.3), { z: 0.05, aim: [0, 1, 0.1] });
    if (h <= 0.75) F.redraw = (s) => s; F.cordFree = h <= 0.75; return F;
  },
  sit(o, t, V) {
    const la = o.laugh ?? 0, lb = la * laughBeat(t + 0.4), wa = o.wall ?? 0, of = o.offer ?? 0, sh = o.shakeHim ?? 0, wi = o.wipe ?? 0, ru = o.rub ?? 0, P = person("bruno"), F = lay("bruno", o, t, V, { yaw: lerp(-22, 4, wa), dy: -0.03 * lb - 0.05 * wa, dx: 0.1 * wa, nod: -8 * la + 3 * lb, tilt3: 4 * la, tilt: 0.3, keyCord: 1, talk: lb * 0.4, look: [-0.7, 0.3], expr: la > 0 ? { from: "relief", to: "laughTears", u: la } : wa > 0 ? { from: "relief", to: "fear", u: wa } : "calm", pose: seat(P, { y: 0.46, pitch: lerp(4, -4, wa), bend: lerp(9, -4, wa) }), feet: crossed(P) }), k = F.k, S = F.scr(-1), O = F.scr(1);
    let p = F.up(-0.6, 2.0), z = 0.75, aim = [-0.35, 0.85, 0.3], pose = "relax", palm = [0, 0.6, -0.7]; const go = (u, q, zz, a, pa) => { p = L2(p, q, sm(u)); z = lerp(z, zz, sm(u)); aim = L2(aim, a, sm(u)); palm = L2(palm, pa, sm(u)); };
    if (of) go(of, F.up(-0.7, 1.72), 0.95, [-0.92, -0.05, 0.3], [0, -0.9, 0.5]); if (sh) go(sh, [BP.VIEWS.STRAW.heads.nico.x + 100, BP.VIEWS.STRAW.heads.nico.y + 235], 0.55, [-0.9, -0.25, 0.1], [-0.2, 0.7, -0.6]); if (ru) go(ru, [BP.VIEWS.STRAW.heads.nico.x + 62 + 26 * Math.sin(t * 15), BP.VIEWS.STRAW.heads.nico.y - 118 + 8 * Math.cos(t * 15)], 0.6, [-0.88, 0.25, 0.1], [0, 0.9, -0.3]); if (wa) go(wa, F.up(-1.05, 1.86), 0.05, [-0.7, 0.4, 0.1], [0, 0, -1]);
    F.to(S, p, { z, aim, palm, pose: of > 0.5 || wa > 0.5 ? "palm" : pose, swing: 26, layer: sh || ru || of ? "top" : undefined }); const w0 = F.up(0.55, 2.02), w1 = F.up(0.2 - 0.12 * Math.sin(t * 7) * wi, 0.12); F.to(O, L2(L2(w0, F.up(1.0, 1.9), wa), w1, sm(wi)), { z: lerp(0.75, 0.55, wi), aim: L2([0.2, 0.9, 0.3], [-0.75, -0.6, 0.1], sm(wi)), palm: [0, 0.4, -0.8], pose: wi > 0.5 ? "cover" : "relax", swing: 30, layer: wi > 0.3 ? "top" : undefined }); return F;
  },
  listen: (o, t, V) => lay("bruno", o, t, V, { yaw: 2, expr: "freeze", keyCord: 1, look: [0, 0], pose: { bend: 1 } }),
  run(o, t, V) { const F = running("bruno", { keyCord: 1, ...o }, t, V, 0.3), a = o.arm ?? 0; if (a > 0) { const S = F.scr(-1), J = F.px(F.q.hands[S].target); F.to(S, L2(J, F.up(-1.72, 0.92), sm(a)), { z: lerp(-0.2, 0.1, a), aim: L2([-0.1, -0.2, -0.9], [-0.95, -0.12, 0.1], sm(a)), palm: [0, 0, 1], pose: "palm", swing: 60, layer: "front" }); } return F; },
  shoulder(o, t, V) {
    const u = o.hit ?? 0, F = lay("bruno", o, t, V, { yaw: -118, dx: 0.42 * (1 - u), dy: 0.03 * u, expr: "effort", keyCord: 1, lag: [0.1 * (u - 0.5), 0], pose: { root: [0, BH.hip - 0.2, 0], pitch: 9 + 8 * u, bend: 5, side: -7 * u, twist: 12 * u }, feet: feet(person("bruno"), [[0.32, 0, 0.35, 10], [-0.3, 0, -0.75, -14, 26]]) }), S = F.scr(-1), O = F.scr(1); F.to(S, F.up(-0.48, 1.9), { z: -0.1, aim: [-0.6, -0.6, 0], pose: "fist", swing: 34, layer: "back" }).to(O, F.up(0.3, 1.9), { z: 0.2, aim: [-0.8, -0.3, 0.1], pose: "fist", swing: 40, layer: "front" }); return F;
  },
  sitDoor(o, t, V) {
    const r = o.round ?? 1, P = person("bruno"), F = lay("bruno", o, t, V, { yaw: -8, tilt3: -7, tilt: 0.26, tired: 1, keyCord: 1, expr: "empty", look: [0.05, 0.1], pose: seat(P, { y: 0.42, pitch: -3, bend: 6, poles: { L: [0.5, 1, 0.6], R: [-0.5, 1, 0.6] } }), feet: feet(P, [[0.5, 0, 1.35, 12], [-0.34, 0, 1.1, -10]]) }), S = F.scr(-1), O = F.scr(1); F.to(S, L2(F.up(-0.55, 1.9), F.up(-1.58, 1.42), r), { z: 0.0, aim: [-0.3, 0.9, 0.3], palm: [0.6, 0, -0.7], pose: "relax", swing: 40, layer: r > 0.5 ? "back" : "front" }).to(O, F.up(0.5, 1.75), { z: 0.9, aim: [-0.2, 0.9, 0.3], palm: [0, 0.6, -0.7], pose: "relax", swing: 26 }); return F;
  },
};
// ============================== PAPA AND THE BROTHERS ==============================
function walking(name, o, t, V, away) {
  const P = person(name), i = NAMES.indexOf(name) - 2, T = [1.12, 1.04, 1.1, 0.98, 0.94][i] / (o.tempo ?? 1), ph = (o.phase ?? [0, 0.37, 0.62, 0.18, 0.81][i]) + t / T, W = walkPose(P, ph, { stride: [1.12, 1.2, 1.05, 1.15, 1.1][i] }), sw = Math.sin(TAU * (ph + 0.08)), lamp = o.lamp ?? (away || i !== 0);
  const F = lay(name, { ...o, lag: o.lag ?? [0.03 * sw, 0] }, t, V, { tilt: 0.14, dy: -0.02 * Math.cos(TAU * 2 * ph), expr: name === "papa" && !away ? "count" : "tired", nod: away ? 6 : 8, look: [0, 0.4], pose: { root: W.root, pitch: W.pitch, bend: W.bend + 3, roll: W.roll, twist: W.twist }, feet: W.feet, L: { fwd: 0.06 - 0.24 * sw, out: 0.12 }, R: { fwd: 0.06 + 0.24 * sw, out: 0.12 } }), k = F.k, lS = i % 2 ? "R" : "L", LS = away ? lS : lS === "L" ? "R" : "L";
  if (lamp) { const S = LS, g = Math.sign(F.px(F.J()["shoulder" + S])[0] - F.H.x) || 1; F.to(S, F.up(g * 0.92, [2.6, 2.4, 2.5, 2.2, 2.0][i] + 0.03 * sw), { z: 0.12 - 0.1 * sw, aim: [g * 0.08, 0.98, 0.1], pose: "lbHold", swing: 26, layer: "front", held: (p) => { F.extra.lamp = { x: f1(p[0]), y: f1(p[1]), ang: f1(7 * sw) }; const L = PR.lantern({ hook: [p[0], p[1]], k: 0.92 * k, burn: o.burn ?? 1, ang: 7 * sw, pool: 0, flicker: 0.4 * Math.sin(t * 9 + i * 2) }); return (L.back ?? "") + (L.front ?? ""); } }); }
  if (name === "papa" && o.onShoulder) { const S = F.scr(o.onShoulder[0] < F.H.x ? -1 : 1), g = Math.sign(o.onShoulder[0] - F.H.x); F.to(S, o.onShoulder, { z: 0.15, aim: [g * 0.9, 0.3, 0.1], palm: [0, 0.8, 0], pose: "cover", swing: 34, layer: "front" }); }
  if (name === "papa" && (o.count ?? 0) > 0) { const S = F.scr(1), c = o.count; F.to(S, L2(F.up(0.7, 2.3), F.up(0.78 + 0.1 * Math.sin(t * 5), 0.95 + 0.06 * Math.cos(t * 10)), sm(c)), { z: 0.6, aim: [0.1, -0.95, 0.2], palm: [0, 0, 1], pose: "relax", to: "pointUp", u: sm(c), swing: 36, layer: "front" }); }
  return F;
}
const MAN = { walkOut: (n) => (o, t, V) => walking(n, o, t, V, true), walkIn: (n) => (o, t, V) => walking(n, o, t, V, false) };
const DEFAULT = { nico: { BARN: "holdKey", KEYF: "holdKey", DOORN: "turnHands", CROSS: "stand", CROSSN: "stand", INSHUT: "kneelUp", STRAW: "sit", MOONF: "sunk", SLIT: "sleeve", RUN: "run", SHUT: "beat", EAR: "ear", SIT: "sitDoor", UNDER: "down", WAIT: "wait" }, bruno: { BARN: "reach", LOCK: "lock", DEAD: "lockLow", INSHUT: "pullDoor", NECK: "hangKey", STRAW: "sit", SLIT: "listen", RUN: "run", SHUT: "shoulder", SIT: "sitDoor" } };
export const MOVESOF = { nico: Object.keys(NICO), bruno: Object.keys(BRUNO), men: Object.keys(MAN) };
export function who(name, move, t = 0, VIEW, o = {}) {
  if (!NAMES.includes(name)) throw new Error(`lb-boys: nobody called "${name}" (have ${NAMES.join(", ")})`);
  const T = name === "nico" ? NICO : name === "bruno" ? BRUNO : null, m = move ?? DEFAULT[name]?.[VIEW] ?? (T ? "stand" : VIEW === "PATHIN" ? "walkIn" : "walkOut"), fn = T ? T[m] : MAN[m]?.(name); if (!fn) throw new Error(`lb-boys: ${name} has no move "${m}" (have ${(T ? Object.keys(T) : Object.keys(MAN)).join(", ")})`);
  const F = fn(o, t, VIEW), r = compose(F); if (F.cordFree) { const c = PR.key({ x: (r.at.handL[0] + r.at.handR[0]) / 2, y: Math.max(r.at.handL[1], r.at.handR[1]) + 0.62 * F.k, len: 0.46 * F.k, by: "ring", ang: 90, cord: [r.at.handL, r.at.handR].sort((a, b) => a[0] - b[0]) }); r.front = c.back + c.front + r.front; r.svg = r.back + r.front; }
  if ("hand" in F.extra) { const S = F.scr(1); r.at.hand = { x: r.at["hand" + S][0], y: r.at["hand" + S][1] }; } return r;
}

// ============================== CLOSE-UPS: a hand alone, simple: mitten and thumb ==============================
export function bigHand(name, d) {
  const o = { side: 1, pose: "relax", ang: 0, ...d }, P = person(name), k = o.k, L = P.handLen * (o.size ?? 1) * k, a = o.ang, ca = Math.cos(a * D), sa = Math.sin(a * D), s = o.side, g = gripOf(o.pose, { to: o.to, u: o.u }), wr = [o.x - (g[0] * L * ca - g[1] * L * s * sa), o.y - (g[0] * L * sa + g[1] * L * s * ca)], from = o.from ?? [wr[0] - ca * 1.7 * k, wr[1] - sa * 1.7 * k], fdir = Math.atan2(wr[1] - from[1], wr[0] - from[0]) / D, A = P.arm, rolled = A.over;
  resetIds(); const H = handArt(o.pose, { x: wr[0], y: wr[1], ang: s > 0 ? a : a - 180, side: s, k, len: L / k, skin: P.skin(), fdir, to: o.to, u: o.u, lt: o.light ?? 1, held: o.held ?? "" }), S = armArt({ from, to: wr, elbow: L2(from, wr, 0.5), k, widths: A.widths, cloth: A.cloth(), cuff: 0, lt: o.light ?? 1 });
  let ov = ""; const fl = Math.hypot(wr[0] - from[0], wr[1] - from[1]) || 1; if (rolled) { const to = L2(from, wr, clamp(1 - (o.bare ?? 0.75) * k / fl)); if (Math.hypot(to[0] - from[0], to[1] - from[1]) > 0.1 * k) { const an = fdir * D; ov = armArt({ from, to, elbow: L2(from, to, 0.5), k, widths: [0.27, 0.265, 0.25, 0.235], cloth: rolled.cloth(), cuff: 0, lt: o.light ?? 1 }).svg + rolled.hem({ k, dir: an, P: (v, e = 0) => [to[0] - Math.sin(an) * v * 0.235 * k + Math.cos(an) * e * k, to[1] + Math.cos(an) * v * 0.235 * k + Math.sin(an) * e * k] }); } }
  else if (P.poncho && o.cloth !== false) { const to = L2(from, wr, clamp(1 - (o.bare ?? 0.14) * k / fl)), an = fdir * D, T = (x, y, ...r) => [to[0] + (Math.cos(an) * x - Math.sin(an) * y) * k, to[1] + (Math.sin(an) * x + Math.cos(an) * y) * k, ...r], d = path([T(-fl / k, -0.3, 1), T(-0.3, -0.25), T(-0.02, -0.2, 1), T(0.03, -0.02), T(-0.02, 0.22), T(-0.12, 0.62, 1), T(-fl / k, 0.8, 1)]), id = LB.uid("c"), c = P.poncho.c, w = Math.max(3.5, 0.024 * k); ov = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c.f}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/><g clip-path="url(#${id})"><path d="${path([T(-0.16, -0.3), T(-0.13, -0.02), T(-0.17, 0.25), T(-0.28, 0.75), T(-0.4, 0.75), T(-0.29, 0.25), T(-0.25, -0.02), T(-0.27, -0.3)])}" fill="${M.stripeT}"/><path d="${path([T(-fl / k, 0.12), T(-0.4, 0.14), T(-0.06, 0.2), T(-0.1, 0.9), T(-fl / k, 0.9)])}" fill="${c.d}" opacity=".5"/>` + taperLine([T(-0.5, -0.1), T(-0.8, 0.05), T(-1.1, 0.02)], w * 0.8, { a: 0.4, b: 0.6, col: mix(c.d, INK, 0.3) }) + `</g>`; }
  const own = `${name}.${o.S ?? "R"}`; logArm({ owner: own, shoulder: from, elbow: L2(from, wr, 0.5), wrist: wr, k: 1, headH: k, headW: 0.8 * k, handLen: L, sleeveW: 0.36 * k, cuff: wr, glove: wr, side: true, midX: from[0], fore: 0.9, holding: true }); logHand({ owner: own, wrist: H.at.wrist, tip: H.at.tip, grip: H.at.grip, pose: o.pose, headH: k, big: true });
  return { svg: ids((o.under ?? "") + H.svg + S.svg + ov), at: { ...H.at, wrist: wr, from, dir: fdir, k } };
}
export function takeHand(o = {}) {
  const u = o.take ?? 0, K = BP.VIEWS.KEYF.key, inn = sst(0, 0.32, u), cl = sst(0.28, 0.44, u), out = sst(0.48, 1, u), k = o.k ?? 600, x = lerp(1330, K.x + 128, inn) + 620 * out, y = lerp(1640, K.y - 26, inn) + 110 * out, key = PR.key({ x: x - 114, y: y + 12, ang: -14 + 8 * out, len: K.len }).svg;
  return bigHand("bruno", { x, y, ang: 190, side: -1, k, pose: "hold", to: "lbHold", u: cl, from: [x + 1.5 * k, y + 0.55 * k], held: u >= 0.42 ? key : "", bare: 0.9 });
}
export function moonHand(o = {}, at) {
  const u = o.letGo ?? 0, op = sst(0, 0.35, u), go = sst(0.25, 1, u), k = 400, x = at.x + 26 + 420 * go, y = at.y - 6 + 70 * go; return bigHand("bruno", { x, y, ang: 186 - 8 * op, side: -1, k, pose: "lbHold", to: "relax", u: op, from: [x + 1.4 * k, y + 0.5 * k], bare: 0.8 });
}
// three finger lobes and a thumb = one small simple hand that lies palm down on the ground and comes out under a door toward us
export function fingersUnder(o = {}) {
  const w = o.w ?? 230, out = clamp(o.out ?? 1), wv = o.wave ?? 0, me = o.who === "mateo", SK = me ? { f: M.tskin, s: M.tskinS, l: M.tskinL } : { f: M.skin, s: M.skinS, l: M.skinL }, gapH = o.gapH ?? 110, L = me ? 1.12 * w : 0.82 * w, len = me ? 1.0 : 0.72, x = o.x, y0 = o.y - gapH, y = lerp(y0 - 0.55 * w, o.y + (me ? 0.1 : -0.02) * w, out), lw = Math.max(5, 0.032 * w), id = LB.uid("fu"), T = (a, b, ...r) => [x + a * w, y + b * w, ...r];
  // each lobe bends by itself: wave lifts (shortens) one after the other
  const lob = [[-0.235, 0.56, 0.115], [-0.02, 0.68, 0.12], [0.2, 0.58, 0.112]].map(([a, l, r], i) => { const q = wv * Math.sin(i * 1.1 + 0.6), b = l * len * (1 - 0.13 * Math.max(0, q)); return { a, b, r, dx: 0.075 * wv * (0.6 + 0.3 * i) + a * 0.1 }; });
  const pts = [T(-0.27, -1.2, 1), T(-0.265, -0.6), T(-0.37, -0.16)]; lob.forEach(({ a, b, r, dx }, i) => { pts.push(T(a - r + dx * 0.3, 0.12 * len + 0.06), T(a - r * 1.0 + dx * 0.8, b * 0.72), T(a - r * 0.55 + dx, b * 0.97), T(a + dx * 1.05, b * 1.03), T(a + r * 0.6 + dx, b * 0.96), T(a + r * 1.02 + dx * 0.8, b * 0.7)); if (i < 2) pts.push([...T((a + lob[i + 1].a) / 2 + 0.005, 0.24 * len + 0.02), 1]); }); pts.push(T(0.335, 0.06), T(0.34, -0.16), T(0.26, -0.6), T(0.265, -1.2, 1));
  const th = [T(0.25, -0.34, 1), T(0.4, -0.2), T(0.5 + 0.03 * wv, 0.02), T(0.545 + 0.05 * wv, 0.19 * len + 0.04), T(0.48 + 0.05 * wv, 0.27 * len + 0.05), T(0.39 + 0.03 * wv, 0.16), T(0.31, 0.05), T(0.2, -0.05, 1)], d = path(pts), dt = path(th), clay = M.earthL, cd = M.earth;
  let ins = `<path d="${d}${dt}" fill="${SK.f}" transform="translate(${f1(0.035 * w)} ${f1(-0.035 * w)})"/><path d="${path([T(-0.6, -1.3), T(0.7, -1.3), T(0.7, -0.28), T(0.2, -0.2), T(-0.6, -0.26)])}" fill="${SK.s}" opacity=".55"/>` + lob.map(({ a, b, dx }) => `<path d="${path([T(a - 0.05 + dx, b * 0.86), T(a + dx, b * 0.76), T(a + 0.05 + dx, b * 0.86), T(a + dx, b * 0.93)])}" fill="${SK.l}" opacity=".55"/>`).join("");
  if (o.earth ?? (me ? 1 : 0)) { const e = o.earth ?? 1; ins += lob.map(({ a, b, r, dx }, i) => `<path d="${path([T(a - r * 1.3 + dx, b * 0.78), T(a - r * 0.3 + dx, b * (0.68 + 0.05 * i)), T(a + r * 0.4 + dx, b * 0.8), T(a + r * 1.4 + dx, b * 0.7), T(a + r * 1.3 + dx, b * 1.2), T(a - r * 1.3 + dx, b * 1.2)])}" fill="${i % 2 ? cd : clay}" opacity="${f1(8.5 * e) / 10}"/>`).join("") + `<path d="${path([T(0.42, 0.1), T(0.5, 0.06), T(0.62, 0.12), T(0.6, 0.4), T(0.36, 0.4)])}" fill="${clay}" opacity="${f1(8.5 * e) / 10}"/>`; for (let i = 0; i < 13; i++) { const a = (hash(i * 5 + 2) - 0.5) * 0.62, b = -0.3 + 0.7 * hash(i * 9 + 4), r = (0.012 + 0.02 * hash(i * 3)) * w, [px, py] = T(a, b); ins += `<path d="${path([[px - r * 1.4, py], [px, py - r * 0.7], [px + r * 1.3, py - r * 0.1], [px + r * 0.2, py + r * 0.8]])}" fill="${i % 3 ? cd : clay}" opacity="${f1(7 * e) / 10}"/>`; } }
  const wrist = { x: T(0, 0)[0], y: T(0, -0.42)[1], w: 0.53 * w, ang: 90 }, r = o.ribbon?.(wrist) ?? "", shadow = `<path d="${d}${dt}" fill="${M.earthDD}" opacity=".45" transform="translate(${f1(-0.05 * w)} ${f1(0.06 * w)})"/>`, svg = `<clipPath id="${id}"><path d="M${f1(x - 3 * w)} ${f1(y0)}h${f1(6 * w)}v${f1(5 * w)}h${f1(-6 * w)}Z"/></clipPath><clipPath id="${id}h"><path d="${d}${dt}"/></clipPath><g clip-path="url(#${id})">${shadow}<path d="${d}${dt}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/><path d="${d}${dt}" fill="${mix(SK.f, SK.s, 0.6)}"/><g clip-path="url(#${id}h)">${ins}</g>${r}</g>`; void L;
  if (out > 0.02) logHand({ owner: `${me ? "mateo" : "nico"}.R`, wrist: T(0, -0.42), tip: T(0, 0.6 * len), grip: T(0, 0.3), pose: "cover", headH: 2.3 * w, big: true }); return { svg: out <= 0.01 ? "" : svg, at: { wrist, tips: lob.map(({ a, b, dx }) => T(a + dx, b).slice(0, 2).map(f1)) } };
}
// 14b: the big open hand waits, the small one lies down in it, the big one closes round it
export function palms(o = {}) {
  const inn = sm(o.in ?? 1), sh = clamp(o.shut ?? 0), t = o.t ?? 0, c = BP.VIEWS.PALMS.hands, X = o.x ?? c.x, Y = (o.y ?? c.y) + 5 * Math.sin(t * 1.9), k = o.k ?? 640, B = person("bruno"), L = B.handLen * k * 1.12, SK = B.skin(), w = 0.026 * k, id = LB.uid("pa"), ang = 186 * D, W0 = [X + 0.62 * L, Y + 0.12 * L], T = (a, b, ...r) => [W0[0] + (Math.cos(ang) * a + Math.sin(ang) * b) * L, W0[1] + (Math.sin(ang) * a - Math.cos(ang) * b) * L, ...r];
  // T: a = along the big hand (0 wrist .. 1 tips), b = to its thumb side (up in the picture is -b)
  const ink = (d, f, ins = "", op = 1) => { const i2 = LB.uid("pk"); return `<clipPath id="${i2}"><path d="${d}"/></clipPath><path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/><g clip-path="url(#${i2})">${ins}</g>`; void op; }, soft = (P, col, op) => `<path d="${path(P)}" fill="${col}" opacity="${op}"/>`;
  const fold = 1 - 2 * sm(sh), tipX = (v) => 0.56 + (v - 0.56) * (fold >= 0 ? lerp(0.12, 1, fold) : lerp(0.12, 0.86, -fold) * -1), fl = [[0.54, -0.31], [0.76, -0.3], [0.93, -0.235], [0.99, -0.14], [0.915, -0.095, 1], [1.04, -0.05], [1.06, 0.03], [0.93, 0.085, 1], [1.0, 0.13], [0.985, 0.21], [0.82, 0.285], [0.54, 0.29]].map(([a, b, ...r]) => T(tipX(a), b, ...r)), palm = path([T(-0.1, -0.17, 1), T(0.12, -0.21), T(0.34, -0.28), T(0.56, -0.315), T(0.63, 0), T(0.56, 0.295), T(0.3, 0.27), T(0.1, 0.19), T(-0.1, 0.17, 1)]), flap = path(fl), lines = [[0.9, -0.09, 0.72, -0.085], [0.92, 0.088, 0.72, 0.085]].map(([a, b, e, f]) => taperLine([T(tipX(a), b), T(tipX((a + e) / 2), (b + f) / 2), T(tipX(e), f)], w * 0.8, { a: 0, b: 0.6 })).join("");
  const fore = bigHand("bruno", { x: 0, y: 0, k, pose: "palm", ang: 186 }), from = [W0[0] + 1.35 * k, W0[1] + 0.42 * k]; void fore; const F2 = armArt({ from, to: T(-0.02, 0).slice(0, 2), elbow: L2(from, T(0, 0), 0.5), k, widths: [0.19, 0.17, 0.155, 0.125], cloth: { f: SK.f, d: SK.s, l: SK.l }, cuff: 0 }), sl = [from, L2(from, T(0, 0).slice(0, 2), 0.42)], an = Math.atan2(sl[1][1] - from[1], sl[1][0] - from[0]), O = B.arm.over, sleeve = armArt({ from: L2(from, sl[1], -0.6), to: sl[1], elbow: L2(from, sl[1], 0.4), k, widths: [0.3, 0.29, 0.27, 0.25], cloth: O.cloth(), cuff: 0 }).svg + O.hem({ k, dir: an, P: (v, e = 0) => [sl[1][0] - Math.sin(an) * v * 0.25 * k + Math.cos(an) * e * k, sl[1][1] + Math.cos(an) * v * 0.25 * k + Math.sin(an) * e * k] });
  const tone = mix(SK.f, SK.s, 0.35), base = ink(palm, tone, soft([T(0.0, -0.3), T(0.6, -0.34), T(0.66, -0.06), T(0.4, -0.1), T(0.05, -0.05)], SK.f, 1) + soft([T(0.5, 0.36), T(0.44, 0.12), T(0.2, 0.08), T(0.0, 0.12), T(0, 0.4)], SK.s, 0.45)), under = fold >= 0 ? ink(flap, SK.f, soft([T(0.5, 0.32), T(0.56, 0.18), T(tipX(0.9), 0.2), T(tipX(1.05), 0.3)], SK.s, 0.4)) + lines + `<path d="${path([T(0.5, -0.29), T(0.62, -0.28), T(0.63, 0), T(0.62, 0.26), T(0.5, 0.27)])}" fill="${tone}"/>` : "", over = fold < 0 ? ink(flap, mix(SK.f, SK.l, 0.15), soft([T(0.6, 0.32), T(0.55, 0.14), T(tipX(0.9), 0.2), T(tipX(1.05), 0.3)], SK.s, 0.4)) + lines : "";
  const thu = sm(sh), tC = [[0.1, -0.12], [0.27, -0.27], [0.4, -0.4], [0.52, -0.52]].map((p, i) => L2(p, [[0.1, -0.12], [0.24, -0.27], [0.39, -0.24], [0.52, -0.12]][i], thu)), tP = (() => { const C = tC.map((p) => T(...p)), n = 8, A = [], Q = []; for (let i = 0; i <= n; i++) { const u = i / n * 3, j = Math.min(2, Math.floor(u)), v = u - j, p = L2(C[j], C[j + 1], v), a = Math.atan2(C[j + 1][1] - C[j][1], C[j + 1][0] - C[j][0]), h = lerp(0.12, 0.085, i / n) * L; A.push([p[0] - Math.sin(a) * h, p[1] + Math.cos(a) * h]); Q.push([p[0] + Math.sin(a) * h, p[1] - Math.cos(a) * h]); } const e = C[3], a = Math.atan2(C[3][1] - C[2][1], C[3][0] - C[2][0]); return path([...A, [e[0] + Math.cos(a) * 0.09 * L, e[1] + Math.sin(a) * 0.09 * L], ...Q.reverse()]); })(), tid = LB.uid("th"), thumb = `<path d="${tP}" fill="${SK.f}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/><clipPath id="${tid}"><path d="${path([T(-0.05, -0.16), T(0.1, -0.2), T(0.24, -0.26), T(0.3, -0.12), T(0.22, 0.0), T(0, 0.05)])}"/></clipPath><path d="${tP}" fill="${mix(SK.f, tone, 0.6)}" stroke="${mix(SK.f, tone, 0.6)}" stroke-width="${f1(w * 2)}" clip-path="url(#${tid})"/>`;
  const kn = k * 1.02, nx = lerp(X - 640, X + 6, inn), ny = Y - 6 - 90 * Math.sin(Math.PI * inn) * (1 - inn) - 34 * (1 - inn), N = bigHand("nico", { x: nx, y: ny, ang: 6 + 10 * (1 - inn), side: 1, k: kn, pose: "relax", from: [nx - 1.35 * kn, ny + 0.3 * kn], S: "L", bare: 0.2 });
  return { svg: ids(F2.svg + sleeve) + base + under + (sh > 0.5 ? "" : thumb) + N.svg + over + (sh > 0.5 ? thumb : ""), at: { hand: [X, Y], nico: N.at } };
}
