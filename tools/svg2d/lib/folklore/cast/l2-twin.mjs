// Lock it twice (Lobizón redo): THE TWINS, one rig, one face (the old Nico), and their hands (task T, 25 Dec 2026, Opus 5.6).
// ============================== USAGE ==============================
//   import { who, fingersOut, armOut, tear, shoot } from "./folklore/cast/l2-twin.mjs";       per frame: LB.resetIds(); LB.mood(...) FIRST. Screen px everywhere.
//   const n = who("twin", null, t, "BARN", { push: u, rim });   -> { svg, back, front, at, (TWINH, FORE: hill, hillTop, arm) }     head, wear and ribbon come from L2.VIEWS + L2.STATE by themselves
//   BARN BOY (Mateo): grey poncho, ribbon by itself in BARN KEYF SWING TWINB. HOUSE BOY (Nico): white nightshirt, by itself in TWINH, FORE.    svg = back + front (key and ribbon are in it, on top)
//   o, always:  x, y, k, yaw, pitch, roll (over the view's head numbers), dx, dy px | expr, look [x, y] -1..1, talk, blink, tears 0..1 | rim { side: 1 | -1, col, a } | wind [x, y] hh, lag [x, y] hh | shake px, breath 0..2 | lean, side, turn deg
//               straw 0..1 (in his hair) | grips { L | R: [x, y] }, hands { L | R: { pose, aim, z, ... } }, held { L | R: (grip) => svg } (as in lb-boys.mjs) | wear "barn" | "house"
//               ribbon true | false | { tight 0..1, bowW (px, width of the bow), sway deg, len, roll }      stripe true (house boy only: the pale stripe, FORE)
//   expr = brave sad warm plain fear listen doubt shut crack shout hurt, or any name of nicoHead (lb-boys-heads.mjs) | { from, to, u } | { name, ...own numbers }.   fear listen doubt shut crack: mouth closed
//   at (px): crown chin mouth eyeL eyeR neckTop | handL handR wristL wristR shoulderL shoulderR | wrist { x, y, ang, w } (his LEFT one), knot | feetL feetR chest belt k.      0..1 numbers are EASED BY YOU
//   VIEW     move      numbers (0..1)
//   BARN     holdKey   push (arms further out, up on his toes). The key (250 px) is drawn: key: false = you draw it (at.key { x, y, ang, len })
//   KEYF     holdKey   take (from .42 the key is gone: draw takeHand({ take }) of lb-boys.mjs after him), nod
//   SWING    stand     sad
//   TWINB    bust      up (the wrist comes up before his chest, his eyes go down to it), smile, gaze (default follows up)
//   TWINH    bust      smile, blanket (0 low .. 1 up to his chin), gaze (default 1 - smile: he starts looking down, exactly as 6a ends).   hill = outline of the blanket, hillTop = its upper line (points)
//              THE MATCH CUT: same face, same place when up = 1 | smile = 0, the SAME t (clip time, not shot time) and the same rim.       order: pillow -> n.svg -> blanket(n.hill) -> Mama's hands
//   FORE     bed       stripe, wrist [x, y] (default 610, 1260), armAng.    { back, hill, arm }: bed + pillow -> n.back -> blanket(n.hill) -> n.arm -> Mama's hands on at.wrist / at.hand
//   FALLIN   hug       u (0 a step away .. 1 arms round her), mama [x, y] (HER head centre), expr "shout" by itself.    order: n.back -> Mama -> n.front
//   HUDDLE   huddle    lean (on Mama, default 1), up (lifts his face), hush (gives way to Mama's hand: put it on at.mouth), expr fear (default) | listen | doubt
//   CRACK    crack     beam (line of white light on his eye).  Head at x 525, not 440: his nose is at the crack       LASTK  beside  (looks up at her, mouth shut; reach 0..1 LINEAR = his hand comes up and lies on her sleeve at `to` [x, y])
//   anywhere: who("twin", "stand", t, null, { x, y, k, yaw, wear, ribbon: true })
//   CLOSE-UPS -> { svg, at }     draw the DOOR (or its lower edge) over them; they are cut at the top of the gap by themselves. Shadow on the earth is in it
//   fingersOut({ x, y (front line of the gap), w, out, feel (1 = one after the other, 0 = together), turn (1 = palm up, empty), tap 0..1 (they feel about, by itself), gapH 140, t })      GAPB, BEND. out, turn back to 0 = pulls in
//   armOut({ out, ribbon: true, turn, t })      ARM 9b. out LINEAR 0..1 in 0.25-0.4 s: the shoot and the small overshoot are inside.  x, y = the wrist (default L2.VIEWS.ARM).  at.wrist { x, y, ang, w }, at.hand      -> also back / front (front = sleeve)
//   tear({ u, turn, t })                        ARM 10. u LINEAR 0..1 in one go (about 1.9 s, never faster than 1.2): 0-.3 the other hand comes, pinches the end | .34-.6 the bow opens | .6-.79 the band slides off the wrist | .8 let go, .97 it lies.
//                                               u 0 = armOut({ out: 1, ribbon: true }); then turn 0..1 = the bare wrist turns over, no stripe. at.knot, at.pinch, at.ribbon (850, 1575: where it lies, clear of the hand)
//                                               cues: map pull -> .3, knot -> .5, drop -> .8 piecewise
// ===================================================================
import * as LB from "../../legend-lb-look.mjs";
import * as PL from "../../legend-l2-plan.mjs";
import * as BP from "../../legend-lb-plan.mjs";
import * as PR from "../../legend-lb-props.mjs";
import "../base/moves.mjs";   // first: the base files import each other in a ring
import { scene, camera, reach, within, solved, resetIds, hull } from "../base/figure.mjs";
import { hand as handArt, arm as armArt, path, taperLine, INK, HANDS as SHAPE } from "../base/limbs.mjs";
import { standing } from "../base/stand.mjs";
import { neck } from "../base/people/kate.mjs";
import { makeNico, wing, mantle, NICO_PROP } from "../base/people/lobizon-boys.mjs";
import { person as makePerson, SHAPE as BODY, ringsFor, skirtOf, throat, vNeck, mixc, onArm } from "../base/wardrobe.mjs";
import { shade, shadeLow, folds } from "../base/garments.mjs";
import { nicoHead, NICO_EXPR, BB, blinkNow } from "./lb-boys-heads.mjs";
import { lighten } from "./eg-headkit.mjs";
import { ribbon as oldRibbon } from "./lb-wolf-hand.mjs";
import { stripe } from "./l2-wolf-cloth.mjs";
import * as K from "./lb-wolf-ink.mjs";
import { logArm, logHand } from "../../limbs.mjs";
import { add, sub, mul, dot, len, unit, mv, Ry } from "../../kit/skeleton.mjs";
const { M, E, lerp, clamp, mix } = LB, D = Math.PI / 180, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, sst = (a, b, v) => sm((v - a) / (b - a)), L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), sdOf = (S) => (S === "L" ? 1 : -1), f1 = (v) => Math.round(v * 10) / 10;
const SEED = 3, wearOf = (VIEW) => (VIEW === "TWINH" || VIEW === "FORE" ? "house" : "barn");

// ============================== THE HOUSE BOY'S BODY: Nico's bones in a plain white nightshirt ==============================
// a thin light inside the ink of a ring body (as rimBody of lobizon-boys.mjs)
const rimBody = (q, X, n) => { const r = q.st.rim; if (!(r?.a > 0)) return ""; const A = [], B = [], k = q.k, m = 7; for (let i = 0; i <= m; i++) { const y = n * (0.03 + 0.94 * i / m), d = X.at(y).mid, a = X.pt(d + 88, y), b = X.pt(d - 88, y), s = (a[0] - b[0]) * r.side > 0 ? 1 : -1, e = X.pt(d + s * 90, y), w = i === 0 || i === m ? 0.004 : 0.03 + 0.008 * Math.sin(i * 2.3); A.push(e); B.push([e[0] - r.side * w * k, e[1]]); } return `<path d="${path([...A, ...B.reverse()])}" fill="${r.col}" opacity="${f1(r.a * 8) / 10}"/>`; };
const crease = (q, X, n, L, col, w = 0.7) => L.map(([a, i, b, j, z = 0]) => { const l = X.line(Array.from({ length: 7 }, (_, u) => [lerp(a, b, u / 6) + z * Math.sin(Math.PI * u / 6), n * lerp(i, j, u / 6)]), 0.08); return l ? taperLine(l, q.w * w, { a: 0.25, b: 0.75, col }) : ""; }).join("");
const slFolds = (L, col) => (q) => { const A = onArm(q, q.fore); return L.map(([a, v, b, u]) => { const p = A(a, v), m = A((a + b) / 2, (v + u) / 2 + 0.14), r = A(b, u); return p && m && r ? taperLine([p.p, m.p, r.p], q.k * 0.016, { a: 0.35, b: 0.6, col }) : ""; }).join(""); };
function makeHouse() {
  const SK = { f: M.skin, s: M.skinS, l: M.skinL }, go = { f: M.gown, d: M.gownD, s: M.gownD, l: M.gownL }, prop = { ...NICO_PROP }, li = mixc(M.gownD, INK, 0.3), V = { h0: prop.shoulder - 0.05, w: 40, pow: 0.42, skin: SK };
  return makePerson({
    id: "twin", kind: "child", prop, handLen: 0.4, headSize: 1, skin: SK, colours: { gown: M.gown }, hangOut: 0.16, neckR: 0.13, rings: ringsFor(prop, BODY.child, { w: 0.94, d: 0.96 }), waist: prop.hip + 0.3, skirtLen: 1.24, onePiece: true, faces: { calm: ["calm", "calm"] },
    top: { c: go, marks: (q) => shade(q.S, q.n, go.d, 0.4) + vNeck(q, { ...V, band: 4, c: M.gownL }) + crease(q, q.S, q.n, [[-30, 0.86, -38, 0.35, 5], [28, 0.88, 42, 0.3, -5], [-10, 0.5, -15, 0.06], [14, 0.62, 21, 0.04], [140, 0.9, 150, 0.3], [-140, 0.9, -150, 0.3]], li) + rimBody(q, q.S, q.n) },
    skirt: { rings: skirtOf([[0, 0.37, 0.31], [0.3, 0.43, 0.37], [0.7, 0.51, 0.45], [1, 0.57, 0.5]], 13), c: go, marks: (q) => shadeLow(q.Q, q.m, go.d, 0.28) + folds(q.Q, q.m, go.d, [-150, 146, 98, -100, 58, -54, 18, -20], 0.5, 0.05) + folds(q.Q, q.m, go.l, [-36, 38, 76, -78], 0.4, 0.12) + crease(q, q.Q, q.m, [[-90, 0.95, 90, 0.95]], li, 0.5) + rimBody(q, q.Q, q.m) },
    seamArt: () => "", collar: (q) => ({ front: throat(q, { ...V, w: 36 }) }),
    arm: { widths: [0.15, 0.15, 0.148, 0.138], cloth: () => go, cuff: 0.06, inside: slFolds([[0.55, -0.45, 0.95, 0], [1.05, 0.5, 1.4, 0.2], [1.45, -0.6, 1.85, -0.3]], li), foreInside: slFolds([[1.05, 0.5, 1.4, 0.2], [1.45, -0.6, 1.85, -0.3]], li) },
    foot: { w: 0.105, h: 0.125, ankle: 0.082, shaft: 0.085, up: 0.4, toes: true, col: () => ({ f: SK.f, d: SK.s }) }, bareLegs: true, legC: { f: SK.f, d: SK.s },
    head: (st, a) => nicoHead({ ...a, ...(st.face ?? {}), t: st.t ?? 0, wind: st.wind, light: st.lt, ...(st.rim ? { rim: st.rim } : {}), ...(st.hd ?? {}), owner: "twin" }),
  });
}
const KEPT = new Map(), person = (wear) => { const key = `${wear}|${M.skin}${M.poncho}${M.gown}${M.stripeT}${M.hair}`; if (!KEPT.has(key)) { if (KEPT.size > 40) KEPT.clear(); KEPT.set(key, wear === "house" ? makeHouse() : makeNico({ id: "twin" })); } return KEPT.get(key); };

// ============================== THE OLD WAY TO LAY A PERSON INTO THE PICTURE (lay, compose: copied from lb-boys.mjs, + wear, ribbon, stripe) ==============================
SHAPE.lbHold ??= { ...SHAPE.fist, t: [[0.3, -0.27], [0.38, -0.255], [0.46, -0.225], [0.53, -0.175]], tw: [0.095, 0.085], n: [[[0.73, -0.01], [0.63, 0.005], [0.52, 0.0]], [[0.715, 0.145], [0.62, 0.14], [0.52, 0.125]]] };
const LWB = (k) => (k > 300 ? Math.max(8, 0.0145 * k) : undefined);   // ink of hands near the camera
const ids = (svg) => { const u = LB.uid("p") + "_"; return svg.replace(/(id="|#)mb/g, `$1${u}`); };

// lighter files: runs of short bows become one bow wherever the line stays within tol px of the old one
const nf = (v) => { const q = Math.round(v * 10) / 10; return (Object.is(q, -0) ? "0" : String(q)).replace(/^(-?)0\./, "$1."); }, fewer = (svg, tol) => svg.replace(/ d="(M[^"]{160,})"/g, (all, d) => (/[A-LN-Yabd-z]/.test(d) ? all : ` d="${d.replace(/M(-?[\d.]+)[ ,]?(-?[\d.]+)c([^MZ]*)(Z?)/g, (m, x0, y0, q, z) => {
  const v = q.match(/-?(?:\d+\.?\d*|\.\d+)/g)?.map(Number); if (!v || v.length % 6 || v.length < 18) return m; const S = []; let x = +x0, y = +y0; for (let i = 0; i < v.length; i += 6) { const a = v.slice(i, i + 6); S.push({ p: [x, y], a: [x + a[0], y + a[1]], b: [x + a[2], y + a[3]], q: [x + a[4], y + a[5]] }); x += a[4]; y += a[5]; }
  const U = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return l < 0.12 ? null : [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, t0 = (c) => U(c.p, c.a) ?? U(c.p, c.b) ?? U(c.p, c.q), t1 = (c) => U(c.b, c.q) ?? U(c.a, c.q) ?? U(c.p, c.q), out = [];
  for (let i = 0; i < S.length;) { let best = S[i], bj = i + 1; const a = t0(S[i]); let L = Math.hypot(S[i].q[0] - S[i].p[0], S[i].q[1] - S[i].p[1]); for (let j = i + 1; a && j < S.length && j < i + 14; j++) { const e0 = t1(S[j - 1]), s1 = t0(S[j]), b = t1(S[j]); if (!e0 || !s1 || !b || e0[0] * s1[0] + e0[1] * s1[1] < 0.93 || a[0] * b[0] + a[1] * b[1] < 0.1) break; L += Math.hypot(S[j].q[0] - S[j].p[0], S[j].q[1] - S[j].p[1]); const P = S[i].p, Q = S[j].q, h = L * 0.345, A = [P[0] + a[0] * h, P[1] + a[1] * h], B = [Q[0] - b[0] * h, Q[1] - b[1] * h], C = Array.from({ length: 13 }, (_, n) => { const u = n / 12, w = 1 - u; return [0, 1].map((g) => w * w * w * P[g] + 3 * w * w * u * A[g] + 3 * w * u * u * B[g] + u * u * u * Q[g]); });
      let ok = true; for (let n = i; n < j && ok; n++) { const p = S[n].q; let d2 = 1e9; for (let g = 0; g < 12; g++) { const e = C[g], f = C[g + 1], dx = f[0] - e[0], dy = f[1] - e[1], l = dx * dx + dy * dy || 1e-9, u = clamp(((p[0] - e[0]) * dx + (p[1] - e[1]) * dy) / l); d2 = Math.min(d2, Math.hypot(p[0] - e[0] - dx * u, p[1] - e[1] - dy * u)); } ok = d2 < tol; } if (!ok) break; best = { p: P, a: A, b: B, q: Q }; bj = j + 1; } out.push(best); i = bj; }
  let cx = Math.round(+x0 * 10) / 10, cy = Math.round(+y0 * 10) / 10, r = `M${nf(cx)} ${nf(cy)}c`; for (const c of out) { const w = [c.a, c.b, c.q].map((p) => [p[0] - cx, p[1] - cy]); r += (r.endsWith("c") ? "" : " ") + w.map((p) => `${nf(p[0])} ${nf(p[1])}`).join(" "); cx = Math.round((cx + +nf(w[2][0])) * 10) / 10; cy = Math.round((cy + +nf(w[2][1])) * 10) / 10; } return r.replace(/ -/g, "-") + z; })}"`));

// ---------- a person laid into the picture: his HEAD sits on the view's numbers, everything else follows from the joints
function lay(o, t, VIEW, b = {}) {
  const wear = o.wear ?? wearOf(VIEW), name = "twin", P = person(wear), V = PL.VIEWS[VIEW] ?? { heads: {} }, h0 = V.heads.twin ?? { x: 540, y: 900, k: 200, yaw: 0 }, H = { yaw: 0, pitch: 0, roll: 0, ...h0, ...(b.head ?? {}) }, sd = SEED;
  for (const q of ["x", "y", "k", "yaw", "pitch", "roll"]) if (o[q] !== undefined) H[q] = o[q];
  const br = Math.sin(t * 1.9 + sd) * (o.breath ?? 1), sk = (o.shake ?? 0) * Math.sin(t * 58), k = H.k; H.x += (o.dx ?? 0) + (b.dx ?? 0) * k + sk; H.y += (o.dy ?? 0) + (b.dy ?? 0) * k - 0.006 * k * br; H.pitch += b.nod ?? 0; H.roll += b.tilt3 ?? 0;
  const yaw = (b.yaw ?? H.yaw) + (o.turn ?? 0), turn = ((H.yaw - yaw + 540) % 360) - 180, back = Math.abs(((yaw + 540) % 360) - 180) > 90, pose = { pitch: 0, bend: 0, side: 0, ...(b.pose ?? {}) }; pose.bend += o.lean ?? 0; pose.side += o.side ?? 0; pose.breath = br; pose.breathAmp = b.breathAmp ?? 0.02;
  pose.head = { yaw: clamp(turn, -76, 76), nod: clamp(H.pitch * 0.9, -30, 32), tilt: H.roll * (back ? -1 : 1), ...(b.neck ?? {}) };
  const q = standing(P, { t, yaw, pos: [0, 0, 0], stance: b.stance, pose, ...(b.L ? { L: b.L } : {}), ...(b.R ? { R: b.R } : {}) }); if (b.feet) q.pose.feet = b.feet; q._s = null;
  const tilt = b.tilt ?? 0.08, c0 = camera({ x: 0, y: 0, k, yaw: 0, tilt }), p = c0.px(solved(q).J.head), lt = o.light ?? o.rim?.side ?? 1, cam = { ...camera({ x: H.x - p[0], y: H.y - p[1], k, yaw: 0, tilt }), lt };
  q.hd = { x: H.x, y: H.y, k, yaw: ((H.yaw + 540) % 360) - 180, pitch: H.pitch, roll: H.roll, ...(o.straw !== undefined || b.straw !== undefined ? { straw: o.straw ?? b.straw } : {}), ...(o.tired !== undefined || b.tired !== undefined ? { tired: o.tired ?? b.tired } : {}), ...(o.lash ? { lash: o.lash } : {}), ...(o.tuft !== undefined ? { tuft: o.tuft } : {}), ...(o.seed !== undefined ? { seed: o.seed } : {}) };
  const wi = o.wind ?? [0, 0], la = o.lag ?? b.lag ?? [0, 0]; q.wind = [wi[0] * (0.75 + 0.25 * Math.sin(t * 2.3 + sd) + 0.12 * Math.sin(t * 5.7 + sd)) + la[0] * 0.6, wi[1] + la[1] * 0.6]; q.lag = la; q.rim = o.rim || undefined; q.legRim = b.legRim; q.lt = lt; q.keyCord = o.keyCord ?? b.keyCord ?? 0; q.keyHide = b.keyHide; 
  q.face = { expr: exprOf(o.expr ?? b.expr ?? "calm"), look: o.look ?? b.look ?? [0, 0], talk: Math.max(o.talk ?? 0, b.talk ?? 0), blink: o.blink ?? (b.shut ? 0 : blinkNow(t, sd)), ...(o.tears != null || b.tears != null ? { tears: o.tears ?? b.tears } : {}) }; q.swing = { braid: null, skirt: { o: [q.wind[0] * 0.5, 0, 0], tw: 0, fl: b.flare ?? 0 } };
  if (b.floor !== undefined) q.hemY = cam.px([0, 0, b.floor])[1]; const F = { q, cam, H, k, t, o, P, name, V, wear, VIEW, extra: {} }; F.zc = solved(q).J.chest[2];
  F.w = ([x, y], z = 0) => [(x - cam.x) / k, (cam.y - y + z * k * cam.tilt) / k, z]; F.px = (p3) => cam.px(p3).slice(0, 2); F.J = () => solved(q).J; F.up = (a, d) => [H.x + a * k, H.y + d * k];
  // hand S to a screen point. aim, palm, elbow (which way it points) = screen directions [right, down, toward us]; z = hh in front of (toward us) the chest
  F.to = (S, p, g = {}) => {
    const over = o.hands?.[S] ?? {}, G = { z: 0.4, pose: "relax", aim: [0, -1, 0.2], ...g, ...over }, at = o.grips?.[S] ?? p, v = ([x, y, z = 0]) => [x, -y, z], q0 = { p: F.w(at, F.zc + G.z), aim: v(G.aim), palm: G.palm ? v(G.palm) : undefined, pose: G.pose, to: G.to, u: G.u, swing: G.swing ?? 28, ...(G.pole ? { pole: G.pole } : {}), side: G.side };
    const lay1 = () => { const w = within(q, S, q0, 0.985); reach(q, S, w.p, w); if (G.elbow) { const m = mul(add(solved(q).J["shoulder" + S], w.p), 0.5); q.pose.hands[S].elbow = L2(q.pose.hands[S].elbow, mv(Ry(-(q.yaw ?? 0)), sub(add(m, mul(unit(v(G.elbow)), 3)), q.pos ?? [0, 0, 0])), G.eu ?? 1); q._s = null; } }; lay1();
    for (let i = 0; i < 5; i++) { const J = F.J(), f = unit(sub(J["wrist" + S], J["elbow" + S])), a = unit(q0.aim), c = clamp(dot(a, f), -1, 1), max = G.bend ?? 52; if (Math.acos(c) / D <= max + 1) break; let s = sub(a, mul(f, c)); if (len(s) < 1e-3) s = [0, 0, 1]; q0.aim = add(mul(f, Math.cos(max * D)), mul(unit(s), Math.sin(max * D))); lay1(); }
    if (G.touch) q.hands[S].touch = { id: G.touch }; if (o.held?.[S]) q.hands[S].held = () => o.held[S](F.px(q.hands[S].target)); else if (G.held) q.hands[S].held = () => G.held(F.px(q.hands[S].target)); (F.layer ??= {})[S] = G.layer; return F;
  };
  F.scr = (sx) => { const J = F.J(); return (cam.px(J.shoulderL)[0] < cam.px(J.shoulderR)[0]) === (sx < 0) ? "L" : "R"; };   // which of his arms is the SCREEN left (-1) / right (1) one
  return F;
}
const EMPTY = { lower: "", torso: "", headBack: "", headFront: "" };
const coarse = (svg, n) => svg.replace(/(?:<path d="M[-\d. L]+Z"\/>){3,}/g, (m) => { const Q = [...m.matchAll(/d="M([^"]+)Z"/g)].map((q) => q[1].split("L").map((p) => p.trim().split(" ").map(Number))), o = []; for (let i = 0; i < Q.length; i += n) o.push("M" + hull(Q.slice(i, i + n).flat()).map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z"); return `<path d="${o.join("")}"/>`; });
// ---------- all of him, in one order that never flickers: what lies behind, body, near arms with their cloth, head, hands before the face
function compose(F, more) {
  const { q, cam, P } = F, J = F.J(), zc = cam.z(J.chest), S2 = ["L", "R"]; resetIds(); const sk0 = P.skirt, one0 = P.onePiece, MA = P.poncho?.whole && !F.noWhole; if (MA) { P.skirt = undefined; P.onePiece = false; } else if (F.hem) P.skirt = sk0.map((v) => ({ ...v, s: v.s * F.hem })); const d = P.draw(q, cam); P.skirt = sk0; P.onePiece = one0; const B = { headBack: ids(d.headBack ?? ""), lower: ids(d.lower ?? ""), torso: ids(d.torso ?? ""), head: ids(d.headFront ?? "") }; { const n = F.k < 125 && P.poncho && false ? 3 : 1; B.lower = coarse(B.lower, n); B.torso = coarse(B.torso, n); } const A = {}, W = {}, lay_ = {};
  for (const S of S2) { resetIds(); if (P.poncho && !F.noWing?.[S]) A[S] = ""; else A[S] = ids(scene([{ ...q, hands: { ...q.hands, [S]: { ...q.hands[S], held: undefined } }, P: { ...P, draw: () => EMPTY }, hide: { L: S !== "L", R: S !== "R" } }], [], cam).svg); const zw = (cam.z(J["wrist" + S]) + cam.z(J["elbow" + S])) / 2 - zc, zs = cam.z(J["shoulder" + S]) - zc; lay_[S] = F.layer?.[S] ?? (zw < -0.08 ? "back" : "front"); W[S] = P.poncho && !F.noWing?.[S] ? { ...wing(q, S, cam, P), back: zs < -0.24 * (P.prop.sw / 0.34) } : { svg: "", back: false }; }
  const po = (L) => "M" + L.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z", held = {}; for (const S of S2) { const h = q.hands[S]; if (h?.held) { held[S] = h.held(); h.held = undefined; } }
  const own = (S) => { const h = q.hands[S] ?? {}, k = F.k, e3 = J["elbow" + S], w3 = J["wrist" + S], e = F.px(e3), w = F.px(w3), ad = cam.dir(h.aim ?? unit(add(mul(unit(sub(w3, e3)), 0.8), [0, -0.2, 0]))), al = Math.hypot(...ad), fd = Math.atan2(w[1] - e[1], w[0] - e[0]), an = al > 0.12 ? Math.atan2(ad[1], ad[0]) : fd, th = cam.dir(h.thumb ?? mv(solved(q).Ru, [-sdOf(S) * 0.35, 0, 1])), v = th[0] * Math.sin(an) - th[1] * Math.cos(an), side = h.side ?? (Math.abs(v) > 0.06 ? Math.sign(v) : sdOf(S)), curl = clamp((0.62 - al) / 0.5); return { h, k, e, w, an, fd, side, L: P.handLen * lerp(0.84, 1, clamp(al)), to: h.to ?? (curl > 0 ? "fist" : undefined), u: h.to ? h.u : curl, top: cam.z(w3) - cam.z(e3) > 0.5 * P.prop.fa }; };
  // bare arms: the skin runs on from the forearm into the hand, no line across the wrist
  const wristSkin = (S) => { const g = own(S), ws = P.arm.widths, ln = Math.hypot(g.w[0] - g.e[0], g.w[1] - g.e[1]) / g.k, b0 = Math.min(0.3 * g.L + 0.05, ln - 0.1), big = g.k > 300, r1 = (ws[3] - (big ? 0.001 : 0.013)) * g.k, r0 = (lerp(ws[3], ws[2], 0.35) - (big ? 0 : 0.013)) * g.k, C = [[g.w[0] - Math.cos(g.fd) * b0 * g.k, g.w[1] - Math.sin(g.fd) * b0 * g.k, g.fd, r0], [g.w[0], g.w[1], Math.atan2(Math.sin(g.fd) + Math.sin(g.an), Math.cos(g.fd) + Math.cos(g.an)), r1], [g.w[0] + Math.cos(g.an) * 0.1 * g.k, g.w[1] + Math.sin(g.an) * 0.1 * g.k, g.an, r1 * 0.95]]; if (r1 < 2 || b0 < 0.06) return ""; const side = (z) => C.map(([x, y, a, r]) => [x - Math.sin(a) * r * z, y + Math.cos(a) * r * z]), A2 = side(1), B2 = side(-1), edge = big ? [A2, B2].map((E) => `<path d="${path([E[0], E[1], L2(E[1], E[2], 0.35)], false)}" fill="none" stroke="${INK}" stroke-width="${f1(2 * LWB(g.k))}"/>`).join("") : ""; return edge + `<path d="${path([[...A2[0], 1], A2[1], [...A2[2], 1], [...B2[2], 1], B2[1], [...B2[0], 1]])}" fill="${P.skin().f}"/>`; };
  // what the hand holds lies over the palm and under the thumb: the thumb is drawn once more over it
  const hold = (S) => { if (!held[S]) return ""; const g = own(S), X = SHAPE[g.h.pose], Y = g.to ? SHAPE[g.to] : X, T = X.t.map((p, i) => L2(p, Y.t[i], g.to ? clamp(g.u ?? 0) : 0)).map(([a, b]) => [g.w[0] + (Math.cos(g.an) * a - Math.sin(g.an) * b * g.side) * g.L * g.k, g.w[1] + (Math.sin(g.an) * a + Math.cos(g.an) * b * g.side) * g.L * g.k]), id = LB.uid("ht"), rr = 0.12 * g.L * g.k + 0.026 * g.k;
    return held[S] + `<clipPath id="${id}">${[1.15, 1.6, 2, 2.5, 3].map((u) => { const i = Math.min(2, Math.floor(u)), c = L2(T[i], T[i + 1], u - i); return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(rr)}"/>`; }).join("")}</clipPath><g clip-path="url(#${id})"><g opacity=".999">${A[S]}</g></g>`; };
  // under a poncho only the forearm is seen: it comes out at the edge of the cloth
  const cut = (S) => { const c = W[S]; if (!c.svg) { const g = own(S); return A[S] + tieOn(F, S, g.w, g.fd, P.arm.widths[3]) + hold(S); } const g = own(S), k = g.k, x = c.x, ln = Math.hypot(g.w[0] - x[0], g.w[1] - x[1]), fd = ln > 0.05 * k ? Math.atan2(g.w[1] - x[1], g.w[0] - x[0]) : g.fd, bare = P.arm.widths[3] < 0.1, ws = P.arm.widths, lw = ws[2]; resetIds();
    const H = handArt(g.h.pose ?? "relax", { x: g.w[0], y: g.w[1], ang: g.side > 0 ? g.an / D : g.an / D - 180, side: g.side, k, w: LWB(k), len: g.L, skin: P.skin(), fdir: fd / D, to: g.to, u: g.u, lt: cam.lt }), ar = ln > 0.04 * k ? armArt({ from: x, to: g.w, elbow: L2(x, g.w, 0.5), k, lw: LWB(k), widths: [ws[1], ws[2], lerp(ws[2], ws[3], 0.5), ws[3]], cloth: P.arm.cloth(), cuff: 0, lt: cam.lt }).svg : "", T = (a, b) => [x[0] + (Math.cos(fd) * a - Math.sin(fd) * b) * k, x[1] + (Math.sin(fd) * a + Math.cos(fd) * b) * k];
    A[S] = ids(g.top ? ar + H.svg : H.svg + ar); const cl = q.wrap ? M.b1 : P.poncho.c.f, wl = q.wrap ? 0.015 : MA ? 0.05 : 0, LP = [T(-0.05 - wl * 0.6, -lw - 0.055 - wl), T(0.025, -lw * 0.6 - wl * 0.6), T(0.045, 0), T(0.025, lw * 0.6 + wl * 0.6), T(-0.05 - wl * 0.6, lw + 0.055 + wl)], lip = ln > 0.04 * k ? `<path d="${path([...LP, T(-0.13, lw + 0.03 + wl * 0.4), T(-0.15 - wl, 0), T(-0.13, -lw - 0.03 - wl * 0.4)])}" fill="${cl}"/>` + taperLine(LP, Math.max(3.5, 0.026 * k), { a: 0.25, b: 0.25 }) : "";
    logArm({ owner: `${P.id}.${S}`, shoulder: F.px(J["shoulder" + S]), elbow: g.e, wrist: g.w, k: 1, headH: k, headW: 0.8 * k, handLen: P.handLen * k, sleeveW: 2 * ws[0] * k, cuff: g.w, glove: g.w, side: false, midX: F.px(J.chest)[0], fore: 0.9, holding: !!g.h.touching }); logHand({ owner: `${P.id}.${S}`, wrist: H.at.wrist, tip: H.at.tip, grip: H.at.grip, pose: g.h.pose, headH: k, touch: g.h.touch, big: true });
    A[S] += bare ? wristSkin(S) : ""; return A[S] + lip + tieOn(F, S, g.w, fd, ws[3]) + hold(S); };
  const far = S2.slice().sort((a, b) => cam.z(J["shoulder" + a]) - cam.z(J["shoulder" + b])), pick = (l) => far.filter((S) => lay_[S] === l).map((S) => A[S] + (l === "front" || W[S].back ? "" : "")).join("");
  if (MA) { const J2 = J, ap = sst(0.2, 0.3, Math.abs(F.px(J.ankleL)[0] - F.px(J.ankleR)[0]) / F.k); d.lowerOver = false; if (ap > 0.02) for (const S of S2) {   // no line across the bare ankle
      const a = F.px(J["ankle" + S]), b = F.px(J["knee" + S]), l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, u = [(a[0] - b[0]) / l * F.k, (a[1] - b[1]) / l * F.k]; if (l > 0.25 * F.k) B.lower += `<path d="${path([[-0.16, -0.06, 1], [0.0, -0.064], [0.09, -0.068, 1], [0.09, 0.068, 1], [0.0, 0.064], [-0.16, 0.06, 1]].map(([x, y, ...r]) => [a[0] + u[0] * x - u[1] * y, a[1] + u[1] * x + u[0] * y, ...r]))}" fill="${P.skin().f}"${ap < 1 ? ` opacity="${f1(ap)}"` : ""}/>`; }
    const C = mantle(q, cam, P, F.lap ? { lap: { L: F.px(J2.kneeL), R: F.px(J2.kneeR), floor: F.lap } } : {}); for (const S of S2) W[S] = { x: C.x[S], svg: " ", back: false }; B.torso = ids(neck(q, cam, P.skin(), P.neckR)) + C.svg; if (F.lap) { B.lower = C.behind + B.lower; } }
  // the cloth of an arm lies over that arm; a far arm's cloth behind the body
  let back = B.headBack, front = ""; for (const S of far) if (lay_[S] === "back") { back += cut(S); if (W[S].svg) lay_[S] = "back"; } for (const S of far) if (W[S].back) { back += W[S].svg; if (lay_[S] === "front") { back += cut(S); lay_[S] = "done"; } } void pick;
  back += d.lowerOver ? B.torso + B.lower : B.lower + B.torso; back += F.onBody?.(F) ?? "";
  for (const S of far) if (!W[S].back) front += W[S].svg; for (const S of far) if (lay_[S] === "front") front += cut(S); front += B.head; for (const S of far) if (lay_[S] === "top") front += cut(S);
  const j = (n) => F.px(J[n]).map(f1), hd = d.at ?? {}, at = { ...hd, k: F.k, chest: j("chest"), belt: j("pelvis"), feetL: j("ball" + "L"), feetR: j("ballR") }; for (const S of S2) { at["hand" + S] = (q.hands[S]?.target ? F.px(q.hands[S].target) : F.px(J["wrist" + S])).map(f1); at["wrist" + S] = j("wrist" + S); at["elbow" + S] = j("elbow" + S); at["shoulder" + S] = j("shoulder" + S); }
  Object.assign(at, F.extra, more?.(at) ?? {}); const tol = F.k < 125 ? 0.8 : clamp(0.0022 * F.k, 0.4, 0.8); const te = F.k < 125 ? 0.8 : clamp(0.0016 * F.k, 0.3, 0.6); back = lighten(fewer(back, te), tol); front = lighten(fewer(front, te), tol); const u = LB.uid("o") + "_"; back = back.replace(/(id="|#)eg/g, `$1${u}b`); front = front.replace(/(id="|#)eg/g, `$1${u}f`); return { svg: back + front, back, front, at };
}
const feet = (P, L) => Object.fromEntries(["L", "R"].map((S, i) => [S, { ball: [L[i][0], L[i][1] ?? 0, L[i][2]], yaw: L[i][3] ?? 0, pitch: L[i][4] ?? 0, planted: !(L[i][4] || L[i][1] > 0.02), flat: false }]));
const seat = (P, o = {}) => ({ root: [0, o.y ?? 0.42, 0], pitch: o.pitch ?? 6, bend: o.bend ?? 8, legPoles: o.poles ?? { L: [1, 0.55, 0.55], R: [-1, 0.55, 0.55] } });
const crossed = (P, z = 1) => { const L = (P.prop.hip - P.prop.ankle) * z; return feet(P, [[-0.06 * L - 0.1, 0.05, 0.62 * L, -58], [0.1 * L + 0.12, 0.02, 0.8 * L, 62]]); };

// he sits with his knees up and apart, the poncho over them like a tent: F.lap = the floor (px); knee() = where a hand lies on that side's knee
const KNEES = { L: [0.75, 1, 0.5], R: [-0.75, 1, 0.5] }, lapOf = (F) => { F.lap = F.px([0, 0, 0.3])[1]; }, knee = (F, S) => { const p = F.px(F.J()["knee" + S]); return [p[0], p[1] - 0.1 * F.k]; };

// ============================== FACES ==============================
const TX = {   // his own names, on top of all names of NICO_EXPR
  brave: { ms: -0.12, mw: 0.8, open: 0.96, bi: -0.008, bo: 0.004, kn: 0.004, bl: 0.45 }, sad: { open: 0.9, low: 0.02, bi: 0.05, bo: -0.018, ms: -0.5, mw: 0.72, bl: 0.4, wet: 0.55, pit: 0.25 }, warm: { ms: 0.62, mw: 0.98, open: 0.82, low: 0.09, bi: 0.014, bl: 0.7 }, plain: { ms: 0.08, mw: 0.8, open: 0.92, bi: 0.012, bl: 0.5 },
  fear: { open: 1.24, iris: 0.82, bi: 0.056, bo: 0.004, ms: -0.4, mw: 0.62, mo: 0, bl: 0.15, wet: 0.6, pit: 0.3 }, listen: { open: 1.06, iris: 0.94, bi: 0.03, bo: 0.006, ms: -0.28, mw: 0.6, mo: 0, bl: 0.25, wet: 0.35 }, doubt: { open: 0.9, low: 0.09, bi: 0.006, bo: 0.012, kn: 0.012, ms: -0.42, mw: 0.66, mo: 0, bl: 0.3, skew: 0.7, wet: 0.3 },
  shut: { open: 1.08, bi: 0.05, bo: -0.004, ms: -0.62, mw: 0.56, mo: 0, bl: 0.3, wet: 0.8, pit: 0.35 }, crack: { open: 1.12, iris: 0.86, bi: 0.036, bo: 0, ms: -0.3, mw: 0.62, mo: 0, bl: 0.2, wet: 0.5 }, shout: { open: 1.02, low: 0.06, bi: 0.054, bo: -0.012, mo: 0.165, mw: 1.18, mr: 0.45, ms: -0.35, bl: 0.7, wet: 0.7 }, hurt: { open: 0.8, low: 0.04, bi: 0.052, bo: -0.02, ms: -0.4, mw: 0.7, mo: 0.006, bl: 0.4, wet: 0.7, pit: 0.3 },
};
function exprOf(e) { if (e == null) e = "brave"; if (typeof e === "string") { const q = TX[e] ?? NICO_EXPR[e]; if (!q) throw new Error(`l2-twin: no face "${e}" (have ${[...Object.keys(TX), ...Object.keys(NICO_EXPR)].join(", ")})`); return { ...BB, ...q }; } if ("from" in e) { const a = exprOf(e.from), b = exprOf(e.to), u = sm(e.u ?? 0); return Object.fromEntries(Object.keys(BB).map((q) => [q, lerp(a[q], b[q], u)])); } return { ...exprOf(e.name ?? "brave"), ...Object.fromEntries(Object.entries(e).filter(([q]) => q !== "name")) }; }

// ============================== THE RED RIBBON on the barn boy's LEFT wrist, the PALE STRIPE on the house boy's ==============================
const BOW = { BARN: 116, KEYF: 285, SWING: 124, TWINB: 285 };
// the old ribbon, its bow bigger than the wrist: the band fits the arm, the bow is bowW px wide and always sits upright (loops left and right, ends hang), roll = deg
export function tied({ x, y, ang = 90, w = 60, bowW = 200, side = 1, t = 0, tight = 0.25, sway = 0, len = 1.15, roll = 0, bx = 0 }) {
  const wb = Math.max(w, bowW / 1.22), b = oldRibbon({ x, y, ang, w, tight, side, bow: 0 }), o = lerp(0.34, 0.4, tight) * wb, r = oldRibbon({ x: x + (bx ?? 0) * w, y: y + 0.06 * w - o, ang: roll, w: wb, tight, side: 1, t, sway, len }); return { svg: b.band + r.svg.slice(r.band.length), at: r.at };
}
function tieOn(F, S, w, dir, hw) {
  if (S !== "L") return ""; const o = F.o, k = F.k, p = [w[0] - Math.cos(dir) * 0.045 * k, w[1] - Math.sin(dir) * 0.045 * k]; F.extra.wrist = { x: f1(p[0]), y: f1(p[1]), ang: f1(dir / D), w: f1(2 * hw * k) };
  if (F.wear === "house" && !o.ribbon) return o.stripe ? stripe({ x: p[0], y: p[1], ang: dir / D, w: 2 * hw * k }).svg : "";
  const R = o.ribbon ?? (F.VIEW in BOW); if (!R) return ""; const g = R === true ? {} : R, r = tied({ x: p[0], y: p[1], ang: dir / D, w: (2 * hw + 0.02) * k, bowW: BOW[F.VIEW] ?? 0.62 * k, t: F.t, side: F.bowSide ?? 1, sway: (F.q.lag?.[0] ?? 0) * -60 + (F.q.wind?.[0] ?? 0) * -40, ...(F.VIEW === "SWING" ? { len: 0.8 } : {}), ...g }); F.extra.knot = r.at.knot.map(f1); F.ribbonSvg = r.svg; return "";
}

// ============================== HIS MOVES ==============================
const NP = NICO_PROP, OLDK = BP.VIEWS.BARN.key, KK = BP.VIEWS.KEYF.key;
const MOVE = {
  // 1, 2: as the old Nico
  holdKey(o, t, V) {
    const u = o.push ?? 0, ta = o.take ?? 0, nod = o.nod ?? 0;
    if (V === "KEYF") { const F = lay(o, t, V, { yaw: 8, nod: 9 * Math.sin(Math.PI * nod) - 3, look: [0.45, -0.55], expr: "brave", pose: { bend: 1 } }), k = F.k, x = KK.x - 0.11 * k * sst(0.4, 1, ta), y = KK.y + 0.14 * k * sst(0.45, 1, ta), S = F.scr(-1), O = F.scr(1), key = { x: KK.x + 14, y: KK.y - 14, ang: -14, len: KK.len }; F.extra.key = key;
      F.to(S, [x - 0.27 * k, y + 0.06 * k], { z: 0.75, aim: [0.94, -0.18, 0.25], palm: [0, -0.8, 0.6], pose: "button", to: "palm", u: 0.6 * sst(0.3, 0.7, ta), swing: 34, elbow: F.up(-0.62, 1.62), side: 1 }).to(O, [x + 0.06 * k, y + 0.05 * k], { z: 0.75, aim: [-0.8, -0.35, 0.3], palm: [0, -0.8, 0.6], pose: "button", to: "palm", u: 0.6 * sst(0.3, 0.7, ta), swing: 30, elbow: F.up(0.66, 1.62) });
      F.bowSide = -1; if (o.key !== false && ta < 0.42) F.q.hands[S].held = () => PR.key(key).svg; return F; }
    const F = lay(o, t, V, { yaw: 26, dx: 0.13 * u, dy: -0.1 * u + 0.02, pose: { root: [0, NP.hip - 0.014 + 0.1 * u, 0], pitch: 7 * u, bend: 2 + 5 * u }, feet: feet(F0(), [[0.2, 0, 0.16, 12, 34 * u], [-0.19, 0, 0.02, -8, 38 * u]]), look: [0.6, -0.3], expr: "brave", nod: -7 }), k = F.k, z = k / 178, m = [F.H.x + (0.74 + 0.1 * u) * k, F.H.y + (1.08 - 0.12 * u) * k], S = F.scr(-1), O = F.scr(1), key = { x: m[0] + 0.12 * k + 23, y: m[1] - 0.05 * k, ang: -7, len: o.keyLen ?? 250 * k / 184 }; void OLDK; void z; F.extra.key = key;
    F.to(S, [m[0], m[1] + 0.08 * k], { z: 0.42, aim: [0.96, -0.1, 0.25], palm: [0.1, -0.9, 0.35], pose: "hold", swing: 12 }).to(O, [m[0] + 0.38 * k, m[1] + 0.03 * k], { z: 0.05, aim: [0.96, -0.12, -0.1], palm: [0.1, -0.9, 0.35], pose: "hold", swing: 12 });
    if (o.key !== false) F.over = () => PR.key(key).svg; return F;
  },
  // 3a: stands in the opening, looks at us, hands down
  stand(o, t, V) {
    const s = o.sad ?? 0, F = lay(o, t, V, { yaw: V === "SWING" ? -8 : undefined, nod: 5 * s, expr: { from: "brave", to: "sad", u: s }, look: [0.05, 0.02], pose: { bend: 1 + 3 * s }, feet: feet(F0(), [[0.2, 0, 0.08, 12], [-0.19, 0, 0, -10]]) }), O = F.scr(1), S = F.scr(-1);
    F.to(O, V === "SWING" ? F.up(0.33, 1.86) : F.up(0.62, 1.86), V === "SWING" ? { z: 0.6, aim: [-0.35, 0.9, 0.3], palm: [-0.2, 0.2, -1], pose: "relax", swing: 26 } : { z: 0.28, aim: [0.14, 0.96, 0.2], palm: [-0.7, 0, -0.5], pose: "relax", swing: 24, elbow: [0.9, 0.5, -0.3] }).to(S, F.up(-0.56, 1.9), { z: 0.2, aim: [-0.08, 0.97, 0.2], palm: [0.7, 0, -0.5], pose: "relax", swing: 20 }); return F;
  },
  // 6a / 6b: the bust; the head call is the same in both
  bust(o, t, V) {
    const bed = V === "TWINH", u = o.up ?? 0, sl = o.smile ?? 0, g = o.gaze ?? (bed ? 1 - sm(sl) : sm(u * 1.5)), F = lay(o, t, V, { yaw: 4, straw: bed ? undefined : 0.55, expr: { from: "plain", to: "warm", u: sl }, look: [lerp(0.06, 0.4, g), lerp(0, 0.85, g)], pose: { bend: 1 } });
    if (bed) { F.layer = { L: "none", R: "none" }; return F; }
    const L = F.scr(1), R = F.scr(-1), W = PL.VIEWS.TWINB.wrist, k = F.k, to = [W.x - 0.07 * k, W.y - 0.2 * k];
    F.to(L, L2(F.up(0.66, 2.1), to, sm(u)), { z: lerp(0.3, 0.62, sm(u)), aim: L2([0.05, 1, 0.1], [-0.34, -0.93, 0.12], sm(u)), palm: [0.1, 0, -1], pose: "relax", swing: 30, elbow: [0.75, 0.9, 0.1], layer: "front" }).to(R, F.up(-0.62, 2.1), { z: 0.2, aim: [0.05, 1, 0.1], pose: "relax", swing: 22 }); F.bowSide = 1; return F;
  },
  // 13a: in bed beside Mama; the arm lies on the blanket
  bed(o, t, V) {
    const H = PL.VIEWS[V]?.heads.twin ?? {}, g = (o.yaw ?? H.yaw ?? 50) > 0 ? 1 : -1; return lay({ ...o, roll: o.roll ?? -g * 24 }, t, V, { yaw: g * 48, tilt: 0.42, expr: "hurt", look: [0.55, 0.6], pose: { pitch: -62, bend: 4 }, neck: { yaw: 0, nod: 20 } });
  },
  // 19a: throws himself at Mama. u 0 = still a step away, 1 = arms round her
  hug(o, t, V) {
    const u = sm(o.u ?? 1), F = lay(o, t, V, { yaw: 48, dx: -1.15 * (1 - u), dy: -0.12 * Math.sin(Math.PI * u), tilt3: 5 * u, expr: "shout", look: [-0.45, -0.1], lag: [-0.1 * (1 - u), 0], pose: { root: [0, lerp(1.24, 0.98, u), 0], pitch: 14, bend: 6, legPoles: { L: [0.15, -0.6, 1], R: [-0.15, -0.6, 1] } }, feet: feet(F0(), [[0.18, 0, lerp(0.2, 0.36, u), 6, 0], [-0.2, 0.03, lerp(-0.6, -0.78, u), -6, 52]]) }), R = F.scr(-1), L = F.scr(1), m = o.mama ?? [820, 1120], k = F.k;
    F.to(R, L2(F.up(0.7, 0.75), [m[0] + 0.06 * k, m[1] + 1.32 * k], u), { z: 0.72, aim: L2([0.9, -0.35, 0.2], [0.94, 0.12, 0.05], u), palm: [0, 0, -1], pose: "relax", to: "cover", u, swing: 30, layer: "front" }).to(L, L2(F.up(0.95, 0.55), [m[0] + 0.02 * k, m[1] + 1.0 * k], u), { z: -0.3, aim: [0.95, -0.1, -0.1], palm: [0, 0, 1], pose: "relax", swing: 30, layer: "back" }); return F;
  },
  // 20b-22a: sits in the straw, knees up, leans on Mama (at the right of him)
  huddle(o, t, V) {
    const l = o.lean ?? 1, h = o.hush ?? 0, up = o.up ?? 0, F = lay(o, t, V, { yaw: 16, tilt3: 9 * l + 2 * h, dx: 0.1 * l, dy: 0.02 * l, nod: -9 * up, tilt: 0.26, straw: 0.35, expr: "fear", look: [0.05, 0.35], breathAmp: 0.026, pose: { root: [0, 0.35, 0], pitch: 2, bend: 9, legPoles: KNEES, side: 6 * l }, feet: feet(F0(), [[0.26, 0, 0.86, 12], [-0.26, 0, 0.82, -12]]) }), R = F.scr(-1), L = F.scr(1); lapOf(F); const a = knee(F, R), b = knee(F, L), k = F.k;
    F.to(R, [a[0] + 0.12 * k, a[1] + 0.04 * k], { z: 0.66, aim: [0.72, 0.6, 0.3], palm: [0, 0.6, -0.7], pose: "relax", swing: 28, layer: "front" }).to(L, [b[0] - 0.1 * k, b[1] + 0.05 * k], { z: 0.66, aim: [-0.66, 0.66, 0.3], palm: [0, 0.6, -0.7], pose: "relax", swing: 26, layer: "front" }); return F;
  },
  crack(o, t, V) { return lay(o, t, V, { yaw: 46, head: V === "CRACK" ? { x: 525 } : {}, expr: "crack", look: [0.75, 0], straw: 0.3, pose: { bend: 4 } }); },
  beside(o, t, V) { const F = lay(o, t, V, { yaw: -20, expr: "shut", look: [-0.55, -0.75], straw: 0.3, pose: { bend: 0 } }), q = clamp(o.reach ?? 0); if (q > 0) F.to(F.scr(-1), L2(F.up(-0.5, 2.3), o.to ?? F.up(-0.84, 0.72), sm(q)), { z: 0.7, aim: [-0.62, -0.75, 0.2], palm: [0.2, 0.2, -1], pose: "relax", to: "cover", u: sst(0.7, 1, q), swing: 30, elbow: [-0.5, 1, 0.4], layer: "front" }); return F; },
};
const F0 = () => person("barn"), DEFAULT = { BARN: "holdKey", KEYF: "holdKey", SWING: "stand", TWINB: "bust", TWINH: "bust", FORE: "bed", FALLIN: "hug", HUDDLE: "huddle", CRACK: "crack", LASTK: "beside" };
export const MOVES = Object.keys(MOVE), FACES = [...Object.keys(TX), ...Object.keys(NICO_EXPR)];

// ---------- 6b: his hair on the pillow, behind the head; the blanket's outline over him
const pillowHair = (F) => { const { x, y } = F.H, k = F.k, P = (a, r) => [x + Math.cos(a * D) * r * k * 1.02, y - 0.07 * k + Math.sin(a * D) * r * k], L = [[-206, 0.535, -15, 11], [-186, 0.6, -13, 12], [-163, 0.565, -12, 12], [-139, 0.605, -11, 13], [-113, 0.56, -7, 13], [-86, 0.575, 8, 13], [-60, 0.56, 11, 13], [-35, 0.605, 12, 13], [-10, 0.56, 13, 12], [13, 0.595, 14, 12], [33, 0.52, 14, 9]], q = []; for (const [a, r, b, w] of L) q.push([...P(a - w, 0.462), 1], P(a - w * 0.35 + b * 0.4, lerp(0.46, r - 0.035, 0.72)), [...P(a + b, r - 0.035), 1], P(a + w * 0.55 + b * 0.35, lerp(0.46, r, 0.5)));
  return `<path d="${path([...q, P(45, 0.4), P(90, 0.3), P(135, 0.4)])}" fill="${M.hair}" stroke="${INK}" stroke-width="${f1(0.022 * k)}" stroke-linejoin="round"/>` + L.map(([a, r, b], i) => taperLine([P(a - 3, 0.455), P(a + b * 0.3, lerp(0.46, r, 0.5)), P(a + b * 0.8, lerp(0.46, r, 0.85))], 0.0075 * k, { a: 0.4, b: 0.6, col: i % 3 ? mix(M.sheen, M.hair, 0.4) : M.sheen })).join(""); };
function hillOf(F, u) { const { x, y } = F.H, k = F.k, b = 0.008 * Math.sin(F.t * 1.9 + SEED), e = lerp(0.62, 0, sm(u)), P = (a, d, z) => [x + a * k, y + (d + e - b) * k, z], top = [P(-1.5, 1.08, 1), P(-1.06, 1.0), P(-0.78, 0.86), P(-0.5, 0.75), P(-0.24, 0.735), P(0, 0.79), P(0.24, 0.735), P(0.5, 0.75), P(0.78, 0.86), P(1.06, 1.0), P(1.5, 1.08, 1)]; return { hillTop: top, hill: path([...top, [x + 1.5 * k, 2100, 1], [x - 1.5 * k, 2100, 1]]) }; }
// ---------- 13a: his left arm in the white sleeve, lies on the blanket toward Mama
function bedArm(F) {
  const o = F.o, k = F.k, W = o.wrist ?? BP.VIEWS.FORE.wrist, w = Array.isArray(W) ? W : [W.x, W.y], from = [w[0] - 0.62 * k, w[1] - 0.44 * k], el = [w[0] - 0.36 * k, w[1] + 0.02 * k - 0.1 * k], ang = o.armAng ?? 8, wd = [0.165, 0.16, 0.15, 0.14], P = F.P; resetIds();
  const H = handArt("palm", { x: w[0], y: w[1], ang: ang - 180, side: -1, k, len: 0.44, w: LWB(k), skin: P.skin(), fdir: ang, to: "relax", u: 0.35, lt: 1 }), cuffP = [w[0] - 0.13 * k, w[1] - 0.02 * k], A = armArt({ from, to: cuffP, elbow: L2(L2(from, cuffP, 0.5), el, 0.5), k, widths: wd, cloth: P.arm.cloth(), cuff: 0.06, lt: 1 }), hw = 0.075 * k, c = Math.cos(ang * D), s = Math.sin(ang * D), T = (a, b, z) => [w[0] + c * a * k - s * b * k, w[1] + s * a * k + c * b * k, z];
  const bare = `<path d="${path([T(-0.2, -0.078, 1), T(0.1, -0.08, 1), T(0.1, 0.08, 1), T(-0.2, 0.078, 1)])}" fill="${P.skin().f}"/>` + [-1, 1].map((g) => taperLine([T(-0.2, g * 0.08), T(-0.05, g * 0.077), T(0.09, g * 0.082)], 0.026 * k, { a: 0, b: 0 })).join(""), st = o.stripe ? stripe({ x: w[0] - 0.02 * k, y: w[1], ang, w: 2 * hw }).svg : "";
  logArm({ owner: "twin.L", shoulder: from, elbow: el, wrist: w, k: 1, headH: k, headW: 0.8 * k, handLen: 0.44 * k, sleeveW: 0.33 * k, cuff: w, glove: w, side: true, midX: from[0], fore: 0.9, holding: true }); logHand({ owner: "twin.L", wrist: H.at.wrist, tip: H.at.tip, grip: H.at.grip, pose: "palm", headH: k, big: true });
  return { svg: ids(H.svg + bare + st + A.svg), wrist: w, hand: H.at.grip, ang };
}
const bedHill = (F) => { const { x, y } = F.H, k = F.k, br = 0.014 * Math.sin(F.t * 1.9 + SEED), P = (a, d, z) => [x + a * k, y + d * k, z], top = [P(0.12, 0.86, 1), P(0.3, 0.62), P(0.56, 0.5 - br), P(0.86, 0.5 - br), P(1.16, 0.56), P(1.42, 0.5), P(1.68, 0.38), P(1.9, 0.44), P(2.12, 0.66), P(2.34, 0.74), P(2.5, 0.72), P(2.64, 0.86, 1)]; return { hillTop: top, hill: path([...top, P(2.62, 1.5), P(1.5, 1.62), P(0.5, 1.62), P(0.1, 1.45)]) }; };
const clipY = (svg, y) => { const id = LB.uid("cy"); return `<clipPath id="${id}"><rect x="-900" y="-900" width="3000" height="${f1(y + 900)}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
// ---------- 23a: the line of white light that stands on his eye
function beamOn(F, r, b) { if (!(b > 0)) return ""; const k = F.k, e = F.H.yaw >= 0 ? r.at.eyeR : r.at.eyeL, x = e[0], y = e[1], a = Math.min(1, b * 1.4), h = lerp(0.3, 1, sm(b)), P = (u, v, z) => [x + u * k, y + v * k * h, z], id = LB.uid("bm");
  const out = [P(0.022, -0.215, 1), P(0.034, -0.15), P(0.03, -0.075), P(0.026, 0), P(0.034, 0.12), P(0.042, 0.24), P(0.03, 0.38, 1), P(0.014, 0.25), P(0.004, 0.12), P(-0.006, 0), P(-0.002, -0.075), P(0.01, -0.15)]; void id;
  const wide = out.map(([p, q, z]) => [x + (p - x - 0.016 * k) * 2.4 + 0.016 * k, y + (q - y) * 1.06, z]); return `<path d="${path(wide)}" fill="${E.moonRim}" opacity="${f1(3.2 * a) / 10}"/><path d="${path(out)}" fill="${E.white}" opacity="${f1(8 * a) / 10}"/>`; }

export function who(name = "twin", move = null, t = 0, VIEW = null, o = {}) {
  if (name !== "twin") throw new Error(`l2-twin: nobody called "${name}" (have twin)`); if (VIEW && !PL.VIEWS[VIEW]?.heads.twin) throw new Error(`l2-twin: no twin in view "${VIEW}" (have ${Object.keys(DEFAULT).join(", ")})`);
  const m = move ?? DEFAULT[VIEW] ?? "stand"; if (!MOVE[m]) throw new Error(`l2-twin: no move "${m}" (have ${MOVES.join(", ")})`);
  const F = MOVE[m](o, t, VIEW); if (m === "bed") F.layer = { L: "none", R: "none" }; const r = compose(F);
  if (F.over) r.front += F.over(); if (F.ribbonSvg) r.front += r.ribbon = F.ribbonSvg;
  if (VIEW === "TWINH") { r.back = pillowHair(F) + r.back; Object.assign(r, hillOf(F, o.blanket ?? 1)); }
  if (m === "bed") { const A = bedArm(F); Object.assign(r, bedHill(F)); r.back = clipY(r.back + r.front, F.H.y + 1.35 * F.k); r.front = r.arm = A.svg; Object.assign(r.at, { wrist: { x: A.wrist[0], y: A.wrist[1], ang: A.ang, w: 0.15 * F.k }, hand: { x: f1(A.hand[0]), y: f1(A.hand[1]) }, wristL: A.wrist, handL: A.hand.map(f1) }); }
  if (m === "crack") r.front += beamOn(F, r, o.beam ?? 1);
  r.svg = r.back + r.front; return r;
}

// ============================== CLOSE-UPS: his bare hands on the red earth (one shape and a thumb, no joints, no nails) ==============================
// px paths and one ink for joined parts: lb-wolf-ink.mjs
const { solid, fill, line, sample, tube, span, ease, pol, angOf } = K, kp = K.path;
const SK = () => ({ f: M.skin, s: M.skinS, l: M.skinL, p: mix(M.skinL, M.skin, 0.35) });
export const shoot = (u) => { u = clamp(u); const a = 1 - (1 - u) ** 3; return a + 0.09 * Math.sin(Math.PI * clamp((u - 0.35) / 0.65)) * (1 - u) * 2.2; };   // 0..1 out fast, a little too far, back
const clipTo = (svg, x0, y0, x1, y1) => { const id = LB.uid("cg"); return `<clipPath id="${id}"><path d="M${f1(x0)} ${f1(y0)}H${f1(x1)}V${f1(y1)}H${f1(x0)}Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };

// ---- ONE child's hand for all close-ups (25 Dec 2026, after eight viewers saw "a foot"): a narrow palm, four slim fingers clearly apart and unequal, the thumb set off low at the side
// W wrist px, ang = where it points, S px per unit (palm .86 wide, middle finger ends at 1.56); turn 0 back of the hand .. 1 palm up, round its own long axis; m = which side the thumb is on (-1 left, 1 right on a hand that points down);
// len[4] 0..1 how far each finger is stretched, lift[4] 0..1 off the ground, cup 0..1 fingers curl up toward us, th 0..1 thumb out. Finger 0 is at the left. -> { parts, shadow, tips, mid, tone }
const KF = [[-0.33, 0.8, 0.47, -21, 0.094], [-0.115, 0.87, 0.62, -7, 0.1], [0.11, 0.88, 0.69, 4, 0.103], [0.325, 0.83, 0.57, 16, 0.1]];      // root across, along, length, spread, half width: little .. index
function kidHand({ W, ang = 90, S, turn = 0, m = 1, len = [1, 1, 1, 1], lift = [0, 0, 0, 0], cup = 0, th = 1, wrist = 0.29, fan = 1, tail = 0.9 }) {
  const c = Math.cos(Math.PI * turn), s = Math.sin(Math.PI * turn), f = Math.hypot(c, 0.5 * s), ca = Math.cos(ang * D), sa = Math.sin(ang * D), sk = SK(), tone = mix(sk.f, sk.p, sm((0.25 - c) / 1.0)), low = sm((-c + 0.1) / 0.9), sd = c * m, side = sm((sd + 1) / 2);      // side 1 = the thumb at the right
  const P = (a, b, z) => [W[0] + ca * b * S + sa * a * S, W[1] + sa * b * S - ca * a * S, z], X = (a, b, z) => P(a * f, b, z), tips = [], fg = [], sh = [], wf = wrist * lerp(1, 0.84, s);
  for (let i = 0; i < 4; i++) {      // i = place from the left; which finger that is goes over with the thumb
    const A = KF[i], B = KF[3 - i], q = (j) => lerp(j === 0 || j === 3 ? -B[j] : B[j], A[j], side), l = q(2) * lerp(0.42, 1, len[i]) * (1 - 0.2 * lift[i]) * (1 - 0.16 * cup), an = q(3) * fan * D * lerp(0.6, 1, f), r = q(4), a0 = q(0) * f, b0 = q(1), sn = Math.sin(an), cs = Math.cos(an), e1 = Math.max(0.3, 1 - r / l * 0.9), G = (u, v = 0) => P(a0 + sn * u * l + v + Math.sin(Math.PI * u) * 0.03 * Math.sign(q(0)) , b0 + cs * u * l);
    const C = sample([P(a0 * 0.8, b0 - 0.3), G(0), G(0.38 * e1), G(0.72 * e1), G(e1)].map((p) => p.slice(0, 2)), 4), N = C.length - 1, w = (v) => S * r * (v < 0.4 ? 1.02 : lerp(1.02, 0.86, (v - 0.4) / 0.6)), off = (v0, v1, d, n = 6) => Array.from({ length: n }, (_, j) => { const h = lerp(v0, v1, j / (n - 1)) * N, k = Math.min(N - 1, Math.floor(h)), p = L2(C[k], C[k + 1], h - k); return pol(p, angOf(C[k], C[k + 1]) - 90, d * w(h / N)); }), end = (d) => pol(C[N], angOf(C[N - 1], C[N]), d * S * r);
    fg.push({ d: kp(tube(C, w)), f: tone, in: fill([...off(0.2, 1, -0.3), ...off(0.2, 1, -1.8).reverse()], sk.s, 0.6) + (low < 0.98 ? fill([off(0.8, 0.9, -1.4, 2)[0], off(0.86, 0.9, -0.2, 2)[0], off(0.9, 0.95, 0.5, 2)[0], off(0.84, 0.9, 1.5, 2)[0], end(2.4), pol(end(2), ang + 90, S * r * 1.6)], sk.s, 0.5 * (1 - low)) + line(off(0.36, 0.8, 0.45, 4), S * 0.045, sk.l, { a: 0.4, b: 0.4, op: 0.9 * (1 - low) }) : "") + (low > 0.02 ? fill([...off(0.72, 0.98, 0.62, 4), end(0.62), ...off(0.72, 0.98, -0.45, 4).reverse()], sk.l, 0.8 * low) : "") });
    tips.push(end(0.9)); sh.push(fill(tube(C.map(([x, y]) => [x - 0.035 * S, y + (0.045 + 0.07 * lift[i]) * S]), (v) => w(v) * 1.12), M.earthDD, 0.5 - 0.12 * lift[i]));
  }
  const pts = [P(-wf * 1.03, -tail, 1), P(-wf, -0.2 * tail), P(-wf, 0.02), X(-0.375, 0.3), X(-0.43, 0.58), X(-0.425, 0.82), X(-0.3, 0.95), X(-0.05, 1), X(0.2, 0.99), X(0.41, 0.88), X(0.43, 0.6), X(0.375, 0.3), P(wf, 0.02), P(wf, -0.2 * tail), P(wf * 1.03, -tail, 1)];
  const palm = { d: kp(pts), f: tone, in: fill([P(-0.7, -1), P(-wf * 0.4, -0.9), P(-wf * 0.45, 0), X(-0.27, 0.4), X(-0.3, 0.75), X(-0.45, 1.1), X(-0.8, 1)], sk.s, 0.6) + (low < 0.98 ? fill([X(0.02, 0.36), X(0.26, 0.46), X(0.33, 0.78), X(0.2, 0.8), X(0.1, 0.58)], sk.l, 0.6 * (1 - low)) : "") + (low > 0.02 ? fill([X(-0.24, 0.5), X(-0.02, 0.36), X(0.22, 0.46), X(0.24, 0.66), X(0.02, 0.76), X(-0.2, 0.7)], sk.s, 0.55 * low) + fill([X(-0.36, 0.84), X(0, 0.94), X(0.36, 0.85), X(0.3, 0.76), X(0, 0.84), X(-0.3, 0.76)], sk.l, 0.6 * low) : "") };
  const up = 0.16 * s, T0 = [[0.2, 0.2], [0.45, 0.36], [0.68, 0.53], [0.82, 0.7]].map(([a, b], i) => P(lerp(0.3, a, th) * sd + 0.05 * s * i * m, b - up * i * 0.4).slice(0, 2)), tC = sample(T0, 5), tw = (v) => S * lerp(0.135, 0.098, v), thumb = { d: kp(tube(tC, tw)), f: tone, in: fill([...tC.map((p) => pol(p, ang, 0.03 * S)), pol(tC.at(-1), ang, 0.4 * S), pol(tC[0], ang, 0.4 * S)], sk.s, 0.5) };
  const shadow = sh.join("") + fill(tube(tC.map(([x, y]) => [x - 0.03 * S, y + 0.05 * S]), (v) => tw(v) * 1.15), M.earthDD, 0.5 * th) + fill([X(-0.5, 0.2), X(-0.53, 0.8), X(-0.3, 1.05), X(0.3, 1.06), X(0.46, 0.9), X(0.4, 0.2)], M.earthDD, 0.5), edge = s > 0.12 ? line(tube(tC, tw).slice(4, -3), S * 0.024, INK, { a: 0.25, b: 0.25, op: clamp((s - 0.12) * 2) }) : "";
  return { parts: [palm, ...fg, thumb], palm, shadow, edge, tips, mid: P(0, 0.55).slice(0, 2), tone, P };
}

// ---- GAPB, BEND: a small hand, out from under the door toward us, flat on the ground
export function fingersOut(o = {}) {
  const w = o.w ?? 250, x = o.x ?? 300, y = o.y ?? 1475, out = clamp(o.out ?? 1), feel = o.feel ?? 1, T = sm(o.turn ?? 0), t = o.t ?? 0, gapH = o.gapH ?? 140, S = 0.76 * w, ik = Math.max(4.5, 0.021 * w); if (out <= 0.004) return { svg: "", at: { tips: [], palm: [x, y] } };
  // each finger has its own time: the little one first; they feel about, one after the other, when they are out
  const of = [0, 1, 2, 3].map((i) => sm(span(out, 0.16 * i * feel, 0.16 * i * feel + lerp(1, 0.5, feel)))), go = sm(out), tp = (o.tap ?? 0.6) * (1 - T), lift = of.map((e, i) => clamp(tp * Math.max(0, Math.sin(t * 5.2 - i * 0.95)) ** 2 + 0.5 * Math.sin(Math.PI * e) * feel));
  const ang = 90 + 5 * (1 - T) + 3.5 * tp * Math.sin(t * 1.9), W = [x + 0.06 * w, y - lerp(1.75, 0.58, go) * S - 0.03 * S * T], H = kidHand({ W, ang, S, turn: T, m: 1, len: of, lift, cup: T, th: sm(span(out, 0.4, 0.95)), wrist: 0.27 });
  // under the door it is dark: the hand sinks into the black
  const gid = LB.uid("fg"), dkY = y - gapH, dark = `<linearGradient id="${gid}" x1="0" x2="0" y1="${f1(dkY)}" y2="${f1(y - 0.02 * w)}" gradientUnits="userSpaceOnUse"><stop offset=".45" stop-color="${M.gap}"/><stop offset="1" stop-color="${M.gap}" stop-opacity="0"/></linearGradient>`, cid = LB.uid("fv"), veil = `<clipPath id="${cid}">${H.parts.map((p) => `<path d="${p.d}"/>`).join("")}</clipPath><g clip-path="url(#${cid})"><path d="M${f1(x - 1.4 * w)} ${f1(dkY)}h${f1(2.8 * w)}V${f1(y - 0.02 * w)}h${f1(-2.8 * w)}Z" fill="url(#${gid})"/></g>`;
  if (go > 0.3) logHand({ owner: "twin.R", wrist: H.P(0, 0).slice(0, 2), tip: H.tips[2], grip: [x, y], pose: "cover", headH: 2.3 * w, cover: "the door above the gap", big: true });
  return { svg: dark + clipTo(clipTo(H.shadow, x - 1.5 * w, y - 0.12 * w, x + 1.5 * w, y + 3 * w) + solid(H.parts, { w: ik }) + H.edge + veil, x - 1.5 * w, dkY + 0.42 * gapH, x + 1.5 * w, y + 3 * w), at: { tips: H.tips.map((p) => p.map(f1)), palm: H.mid.map(f1) } };
}

// ---- ARM: the forearm in the poncho sleeve, from the gap toward us
const AV = PL.VIEWS.ARM;
// a narrow sleeve, pushed up: from G to S (px), half width h0 in the gap, h at its rolled edge (never wider than the arm by more than a finger). -> { under, over }
function sleeveOut(G, S, h0, h, w, flap = 0) {
  const a = Math.atan2(S[1] - G[1], S[0] - G[0]), c = Math.cos(a), s = Math.sin(a), l = Math.hypot(S[0] - G[0], S[1] - G[1]), P = (u, v, z) => [S[0] + c * u - s * v, S[1] + s * u + c * v, z], fl = flap * 5, li = mix(M.ponchoD, INK, 0.35), B = -0.42 * h;      // v < 0 = screen right when it points down
  const body = kp([P(-l - 200, h0 * 1.04, 1), P(-l * 0.7, h0 * 1.08), P(-l * 0.4, h * 0.98), P(B, h * 1.05), P(B, -h * 1.03), P(-l * 0.42, -h * 0.96), P(-l * 0.74, -h0 * 1.06), P(-l - 200, -h0 * 1.02, 1)]);
  const roll = kp([P(B - 16, h * 1.02), P(B - 4, h * 1.14), P(-8, h * 1.12), P(6 + fl, h * 0.96), P(16 + fl, h * 0.4), P(18, -h * 0.2), P(8 - fl, -h * 0.94), P(-6, -h * 1.1), P(B - 2, -h * 1.12), P(B - 18, -h), P(B - 6, -h * 0.3), P(B - 2, h * 0.4)]);
  const ins = fill([P(-l - 210, h0 * 1.6), P(-l * 0.6, h * 0.42), P(-l * 0.3, h * 0.34), P(20, h * 0.45), P(20, h * 1.6), P(-l, h * 1.6)], M.ponchoD, 0.8) + fill([P(-l - 210, -h0 * 0.3), P(-l * 0.5, -h * 0.36), P(B - 10, -h * 0.3), P(B - 10, -h * 0.66), P(-l * 0.5, -h * 0.74), P(-l - 210, -h0 * 0.7)], M.ponchoL, 0.8) +
    [[0.3, 0.95, 0.2], [0.52, -0.9, -0.1], [0.74, 0.9, 0.05]].map(([u, v0, v1], i) => line([P(B - 14 - u * 110, v0 * h), P(B - 30 - u * 110, (v0 + v1) / 2 * h), P(B - 22 - u * 118, v1 * h)], w * (0.95 - 0.12 * i), li, { a: 0.1, b: 0.7 })).join("");
  const rin = fill([P(B - 30, h * 1.3), P(B - 10, h * 0.42), P(30, h * 0.36), P(30, h * 1.3)], M.ponchoD, 0.8) + line([P(B * 0.55, h * 0.9), P(B * 0.42, 0), P(B * 0.6, -h * 0.86)], w * 0.7, li, { a: 0.4, b: 0.4 }) + fill([P(B * 0.9, -h * 0.2), P(B * 0.8, -h * 0.8), P(B * 0.62, -h * 0.8), P(B * 0.7, -h * 0.2)], M.ponchoL, 0.8);
  return { under: "", over: solid([{ d: body, f: M.poncho, in: ins }], { w }) + solid([{ d: roll, f: M.poncho, in: rin }], { w }) };
}
// 9b: a grown man's open hand that jerks back, fingers apart, thumb up (u 0..1 LINEAR). hand and bare forearm in one; `shadow` comes from backHand() of l2-adults.mjs
export function jerkHand({ u = 0, t = 0, from = [1330, 700] } = {}) {
  const a = 1 - (1 - clamp(u)) ** 2.6, S = 300, W = [lerp(985, 1190, a), lerp(800, 560, a) + 2 * Math.sin(t * 40) * (1 - a)], ang = lerp(163, 190, a), H = kidHand({ W, ang, S, m: 1, th: 1, wrist: 0.31, fan: lerp(0.8, 1.5, a), tail: 0.1, lift: [0, 0, 0, 0].map((_, i) => 0.4 * a * (i % 2)) }), sk = SK(), h = 0.31 * S, fa = angOf(from, W), Q = (v, d) => pol(pol(W, fa, d), fa + 90, v), Fr = (v) => pol(from, fa + 90, v);
  logArm({ owner: "bruno.R", shoulder: from, elbow: null, wrist: W, k: 1, headH: 1200, handLen: 1.5 * S, edge: true }); logHand({ owner: "bruno.R", wrist: W, tip: H.tips[2], k: 1, headH: 1200, big: true, pose: "open", arm: true });
  return { svg: solid([{ d: kp([[...Fr(-1.35 * h), 1], Q(-h, -40), [...Q(-h, 10), 1], [...Q(h, 10), 1], Q(h, -40), [...Fr(1.35 * h), 1]]), f: H.tone, in: fill([Fr(-1.6 * h), Q(-1.3 * h, 20), Q(-0.4 * h, 20), Fr(-0.4 * h)], sk.s, 0.6) }, ...H.parts], { w: 8.4, rim: E.rim, rx: -0.5, ry: 0.5, rw: 0.5 }), at: { hand: H.mid } };
}
export function armOut(o = {}) {
  const out = o.raw ? o.out ?? 1 : shoot(o.out ?? 1), turn = sm(o.turn ?? 0), t = o.t ?? 0, w = 8.4, W0 = AV.arm.wrist, z = lerp(0.72, 1, clamp(out)) * (o.k ?? 1), dy = -(1 - out) * 960, br = 2.2 * Math.sin(t * 2.1), W = [(o.x ?? W0.x) + 18 * (1 - clamp(out)), (o.y ?? W0.y - 30) + dy + br * 0.4], ww = 0.76 * W0.w * z, dorE = o.doorEdge ?? AV.doorEdge, G = [W[0] - 12, dorE - 40], ang = 87 + 1.5 * Math.sin(t * 1.3), sk = SK(); if ((o.out ?? 1) <= 0.004) return { svg: "", back: "", front: "", at: { wrist: { x: W[0], y: W[1], ang, w: ww }, hand: W } };
  const feel = 0.35 * (1 - turn), H = kidHand({ W: [W[0] + 2, W[1] + 44 * z], ang, S: 262 * z, turn, m: -1, tail: 0.1, wrist: 0.97 * ww / 2 / (262 * z), cup: 0.5 * turn, lift: [0, 1, 2, 3].map((i) => feel * Math.max(0, Math.sin(t * 5 - i * 0.9)) ** 2) }), S = [W[0] - 12, W[1] - 322 * z], sl = sleeveOut(G[1] < S[1] - 60 ? G : [S[0], S[1] - 60], S, 118 * z, 112 * z, w, 0.4 * Math.sin(t * 1.7) + 1.5 * (1 - clamp(out)));
  const A = (u, v, zz) => [W[0] - 6 * u + v * ww, W[1] - u * 330 * z, zz], wn = lerp(1, 0.84, Math.sin(Math.PI * turn)), fore = { d: kp([A(1.2, -0.62, 1), A(0.7, -0.58), A(0.25, -0.515), A(0, -0.497 * wn), A(-0.26, -0.5 * wn, 1), A(-0.26, 0.5 * wn, 1), A(0, 0.497 * wn), A(0.25, 0.52), A(0.7, 0.6), A(1.2, 0.64, 1)]), f: H.tone, in: fill([A(1.2, -0.9), A(0.6, -0.3), A(0.2, -0.29), A(-0.1, -0.31 * wn), A(-0.3, -0.31 * wn), A(-0.3, -0.9)], sk.s, 0.6) + fill([A(1.2, -0.9), A(1.2, 0.9), A(0.9, 0.9), A(0.84, 0.3), A(0.8, -0.1), A(0.72, -0.6)], sk.s, 0.5) + line([A(0.4, 0.4), A(0.15, 0.36), A(-0.12, 0.37)], w * 1.2, sk.l, { a: 0.3, b: 0.3 }) }; 
  const shadow = fill([[S[0] - 150 * z, S[1] - 160], [S[0] - 156 * z, S[1] + 30], A(0.5, -0.86), A(-0.1, -0.72), A(-0.2, 0.4), A(0.4, 0.5), [S[0] + 90 * z, S[1] + 20], [S[0] + 90 * z, S[1] - 200]], M.earthDD, 0.5) + H.shadow;
  const back = clipTo(shadow, -400, o.ground ?? AV.ground, 1500, 2300) + sl.under + solid([fore, ...H.parts], { w, rim: o.rim === false ? undefined : (o.rim ?? E.rim), rx: 0.75, ry: -0.1, rw: 0.5 }) + H.edge, front = sl.over, wrist = { x: f1(W[0]), y: f1(W[1]), ang, w: f1(ww) }, dark = (() => { const g = LB.uid("ag"); return `<linearGradient id="${g}" x1="0" x2="0" y1="${dorE}" y2="${AV.gap.y1 + 40}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${M.gap}" stop-opacity=".95"/><stop offset="1" stop-color="${M.gap}" stop-opacity="0"/></linearGradient><path d="M${f1(G[0] - 330)} ${dorE}H${f1(G[0] + 330)}V${AV.gap.y1 + 40}H${f1(G[0] - 330)}Z" fill="url(#${g})"/>`; })(); void dark;
  logArm({ owner: "twin.L", shoulder: G, elbow: L2(G, W, 0.5), wrist: W, k: 1, headH: 700, headW: 560, handLen: 330 * z, sleeveW: 236 * z, cuff: W, glove: W, side: true, midX: W[0], fore: 0.9, holding: true }); logHand({ owner: "twin.L", wrist: W, tip: H.tips[1], grip: H.mid, pose: "cover", headH: 700, cover: "the door above the gap", big: true });
  const rb = o.ribbon ? (o.ribbon === true ? ribbonArt(ribState(0, W, ww, t)) : o.ribbon) : "", c = (s) => clipTo(s, -400, dorE, 1500, 2300); return { svg: c(back + rb + front), back: c(back), front: c(front), at: { wrist, hand: H.mid.map(f1), sleeve: S } };
}

// ---- the ribbon that is pulled open. ONE band of cloth all the time: A = left edge of the wrist -> knot -> end in the other hand's fingers, B = right edge -> knot -> loose end. Two loops and the knot sit on the crossing and shrink into it
const DUST = { x: 850, y: 1575 };   // where it lies: clear of the hand and its thumb
const RW = 33;   // half its width, px
function ribState(u, W, ww, t) {
  const Kx = [W[0] + 14, W[1] + 4], hw = ww / 2, rest = [Kx[0] + 196, Kx[1] + 176 + 3 * Math.sin(t * 1.9)], P1 = [Kx[0] + 270, Kx[1] + 60], P2 = [Kx[0] + 452, Kx[1] - 178], a = sm(span(u, 0.34, 0.6)), b = sm(span(u, 0.57, 0.8)), pin = L2(L2(rest, P1, a), P2, b), taut = sm(span(u, 0.34, 0.44));
  const la = 1 - sm(span(u, 0.36, 0.53)), lb = 1 - sm(span(u, 0.42, 0.6)), kn = 1 - sm(span(u, 0.5, 0.61)), dir = angOf(Kx, pin), tip = pol(pin, lerp(62, dir, taut), 46), mid = [lerp(Kx[0], pin[0], 0.5) + lerp(26, 0, taut), lerp(Kx[1], pin[1], 0.5) + lerp(-34, 12, taut) + 30 * (1 - kn) * (1 - b)];
  return { u, W, hw, K: Kx, pin, tip, mid, la, lb, kn, t, away: span(u, 0.6, 0.79), taut };
}
function stripPart(C, hw, { tail = true, back = false } = {}) {   // a flat band of cloth along C, its end cut in a swallow tail
  const S = sample(C, 5), N = S.length - 1, q = tube(S, (v) => hw * (0.9 + 0.1 * Math.sin(v * 9 + 1)), { tip: false }), a = angOf(S[N - 1], S[N]); if (tail) { const V = pol(S[N], a, -0.62 * hw); q[N] = [...pol(q[N], a, 0.42 * hw), 1]; q[N + 1] = [...pol(q[N + 1], a, 0.3 * hw), 1]; q.splice(N + 1, 0, [...V, 1]); }
  const off = (d) => S.map((p, i) => pol(p, angOf(S[Math.max(0, i - 1)], S[Math.min(N, i + 1)]) + 90, d * hw)); return { d: kp(q), f: back ? M.ribD : M.rib, in: back ? line(off(-0.3), 5, M.rib, { a: 0.3, b: 0.3 }) : fill([...off(0.35), ...off(1.4).reverse()], M.ribD) + line(off(-0.52), 6, M.ribL, { a: 0.15, b: 0.2 }) };
}
function loopPart(Kx, L, a, w) { const Q = (u, v, z) => { const r = pol(pol(Kx, a, u * L), a + 90, v * L * (Math.cos(a * D) < 0 ? -1 : 1)); return [r[0], r[1] + 0.13 * L * u * u, z]; }; return [{ d: kp([Q(0, -0.09, 1), Q(0.4, -0.31), Q(0.84, -0.36), Q(1.03, -0.08), Q(0.9, 0.24), Q(0.45, 0.2), Q(0, 0.1, 1)]), f: M.rib, in: fill([Q(0.08, 0.02, 1), Q(0.46, -0.13), Q(0.8, -0.18), Q(0.91, -0.03), Q(0.76, 0.12), Q(0.42, 0.08)], M.ribD) + line([Q(0.16, -0.2), Q(0.55, -0.285), Q(0.92, -0.23)], w * 0.8, M.ribL) + line([Q(0.05, 0.03), Q(0.26, 0.0), Q(0.46, -0.01)], w * 0.7) }]; }
function ribbonArt(s) {
  const { W, hw, K: k, kn, la, lb, away: v, t } = s, w = 7.6, y = W[1], e = hw * 1.05, LE = [W[0] - e, y - 12], RE = [W[0] + e, y - 14], dist = ease(v) * 1.0, tb = [k[0] - 96 + 4 * Math.sin(t * 1.6), k[1] + 226], bm = [k[0] - 26, k[1] + 112], parts = [];
  // how much of the way round is already pulled through: 0 loose end, .45 right half, .62 (behind the wrist) .68 left half, 1 free
  const eB = 1 - span(dist, 0, 0.42), rB = 1 - span(dist, 0.38, 0.6), lA = 1 - span(dist, 0.66, 1);
  if (rB > 0.02) { const st = L2(RE, k, 1 - 0), full = [RE, [lerp(RE[0], k[0], 0.5), y + 5], k, bm, tb]; void st; let C; if (eB > 0.02) { const Lp = sample(full, 6), n0 = 12, n = n0 + (Lp.length - 1 - n0) * eB, i = Math.min(Lp.length - 2, Math.floor(n)); C = [...Lp.slice(0, i + 1), L2(Lp[i], Lp[i + 1], Math.min(1, n - i))]; C = C.filter((p, j) => j === C.length - 1 || j % 3 === 0); } else C = [RE, L2(RE, k, 0.5 * rB), L2(RE, k, rB)]; if (C.length > 1) parts.push(stripPart(C, RW * (1 + 0.16 * kn), { tail: true })); }
  const A0 = L2(LE, k, 1 - lA), AC = lA > 0.03 ? [A0, [lerp(A0[0], k[0], 0.5), lerp(A0[1], y + 6, 0.6)], k, s.mid, s.pin, s.tip] : [L2(k, s.mid, 0.02), s.mid, s.pin, s.tip];
  const A = stripPart(AC, RW * (1 + 0.1 * kn)), ln = angOf(k, s.pin); void ln;
  let svg = parts.length ? solid(parts, { w }) : ""; svg += solid([A], { w }); if (lb > 0.03) svg += solid(loopPart(k, 232 * lb, 184, w), { w }); if (la > 0.03) svg += solid(loopPart(k, 226 * la, -5, w), { w });
  if (kn > 0.03) { const r = 40 * lerp(0.3, 1, kn), q = (a, b, z) => [k[0] + a * r, k[1] + b * r, z]; svg += solid([{ d: kp([q(-0.85, -0.8), q(0, -1), q(0.9, -0.82), q(1.06, 0), q(0.86, 0.86), q(0, 1.04), q(-0.9, 0.8), q(-1.06, 0)]), f: M.rib, in: fill([q(0.25, -1.3, 1), q(0.42, 0), q(0.15, 1.3, 1), q(1.5, 1.3, 1), q(1.5, -1.3, 1)], M.ribD) + line([q(-0.55, -0.6), q(-0.36, 0), q(-0.5, 0.55)], 6, M.ribL) }], { w }); }
  return svg;
}
// the second small hand: comes from the gap at the right, pinches the end between finger and thumb
function pinchHand(pin, G, open, back) {
  const w = 8.4, sk = SK(), d0 = angOf(G, pin), L = 268, a = d0 + 14, W = pol(pin, a + 180, L * 0.95), ca = Math.cos(a * D), sa = Math.sin(a * D), P = (u, v, z) => [W[0] + ca * u * L + sa * v * L, W[1] + sa * u * L - ca * v * L, z], ww = 178, S = L2(W, G, clamp(118 / Math.max(120, Math.hypot(W[0] - G[0], W[1] - G[1])))), fa = angOf(G, W), Q = (u, v, z) => { const c = Math.cos(fa * D), s = Math.sin(fa * D); return [W[0] + c * u - s * v, W[1] + s * u + c * v, z]; };
  const fore = { d: kp([Q(-420, -ww * 0.6, 1), Q(-120, -ww * 0.53), Q(-6, -ww * 0.48), P(0.16, 0.3, 1), P(0.16, -0.3, 1), Q(-6, ww * 0.48), Q(-120, ww * 0.53), Q(-420, ww * 0.6, 1)]), f: sk.f, in: fill([Q(-430, ww * 0.1), Q(-60, ww * 0.16), Q(60, ww * 0.1), Q(60, ww), Q(-430, ww)], sk.s, 0.55) }, op = open * 0.17;
  const hand = { d: kp([P(-0.06, 0.31, 1), P(0.2, 0.36), P(0.46, 0.4), P(0.7, 0.35), P(0.9, 0.2 + op * 0.4), P(1.05, 0.02 + op), P(1.06, -0.09 + op), P(0.97, -0.12 + op), P(0.86, -0.05 + op * 0.6), P(0.72, -0.02), P(0.55, -0.2), P(0.3, -0.3), P(-0.06, -0.31, 1)]), f: sk.f, in: fill([P(-0.1, -0.05), P(0.4, 0.02), P(0.72, 0.13), P(0.96, 0.02 + op), P(1.2, 0 + op), P(1, -0.4), P(-0.1, -0.5)], sk.s, 0.5) + line([P(0.3, 0.3), P(0.55, 0.32), P(0.8, 0.22)], w * 1.2, sk.l) }, tC = sample([P(0.24, -0.16), P(0.48, -0.36 - op * 0.3), P(0.74, -0.34 - op), P(0.93, -0.19 - op * 1.3)], 5), thumb = { d: kp(tube(tC, (v) => L * lerp(0.135, 0.098, v))), f: sk.f, in: fill([...tC.map((p) => pol(p, a - 90, -0.03 * L)), pol(tC.at(-1), a - 90, 0.4 * L), pol(tC[0], a - 90, 0.4 * L)].map((p) => p), sk.s, 0.001) };
  const sl = sleeveOut(G, [S[0], S[1]], 100, 106, w, 0.2); void back; logArm({ owner: "twin.R", shoulder: G, elbow: L2(G, W, 0.5), wrist: W, k: 1, headH: 700, headW: 560, handLen: L, sleeveW: 220, cuff: W, glove: W, side: true, midX: W[0], fore: 0.9, holding: true }); logHand({ owner: "twin.R", wrist: W, tip: pin, grip: pin, pose: "pinch", headH: 700, cover: "the door above the gap", big: true });
  const sh = fill([Q(-300, ww * 0.9), Q(-40, ww * 0.75), P(0.4, -0.5), P(0.95, -0.42), P(1.0, -0.2), P(0.4, 0), Q(-200, 0)], M.earthDD, 0.42); return { svg: clipTo(sh, -400, AV.ground, 1500, 2300) + sl.under + solid([fore, hand, thumb], { w, rim: E.rim, rx: 0.75, ry: -0.1, rw: 0.5 }) + sl.over, W };
}
export function tear(o = {}) {
  const u = clamp(o.u ?? 0), t = o.t ?? 0, A = armOut({ ...o, out: 1, ribbon: false, turn: o.turn ?? 0 }), W = [A.at.wrist.x, A.at.wrist.y], s = ribState(Math.min(u, 0.8), W, A.at.wrist.w, t), dorE = o.doorEdge ?? AV.doorEdge, G = [905, dorE - 60];
  // the fall: from the fingers down into the dust. Hanging line and lying line have the same 13 points
  let rib = "", under = ""; if (u < 0.8) rib = ribbonArt(s); else { const f = span(u, 0.8, 0.965), H = Array.from({ length: 13 }, (_, i) => { const v = i / 12, p0 = v < 0.12 ? L2(s.tip, s.pin, v / 0.12) : L2(s.pin, L2(s.mid, s.K, 1), (v - 0.12) / 0.88); if (v >= 0.12) p0[1] += 24 * Math.sin(Math.PI * (v - 0.12) / 0.88); return p0; }), g = DUST, GR = [[176, -52], [134, -22], [88, 6], [40, 10], [4, -14], [-14, -50], [-52, -62], [-80, -30], [-50, 8], [-18, 40], [-62, 62], [-118, 44], [-160, 14]].map(([a, b]) => [g.x + a, g.y + b]);
    const C = H.map((p, i) => { const q = GR[i], v = clamp(f * 1.22 - 0.22 * (1 - i / 12)), e = v * v, x = sm(v); return [lerp(p[0], q[0], x) + 34 * Math.sin(v * 7 + i * 0.5) * v * (1 - v), lerp(p[1], q[1], e)]; }), fl = sm(f); under = fill([[g.x - 206, g.y + 30], [g.x - 90, g.y + 102], [g.x + 36, g.y + 68], [g.x + 204, g.y - 10], [g.x + 150, g.y - 44], [g.x - 60, g.y - 40]], M.earthDD, 0.42 * fl); rib = solid([stripPart(C, RW)], { w: 7.6 }); }
  const inn = sm(span(u, 0, 0.3)), go = sm(span(u, 0.82, 0.99)), P0 = [880, dorE - 250], pin = L2(L2(P0, s.pin, inn), [930, dorE - 330], go), open = Math.max(1 - sm(span(u, 0.26, 0.33)), sm(span(u, 0.785, 0.82))), h = u > 0.001 && u < 0.995 ? pinchHand(pin, [lerp(905, 1000, sm(span(u, 0.4, 0.8))), dorE - 60], open).svg : "";
  void G; const c = (x) => clipTo(x, -400, dorE, 1500, 2300); return { svg: A.back + A.front.replace(/^/, "") + c(under) + c(rib + h), at: { ...A.at, knot: s.K, pinch: pin, ribbon: DUST } };
}
