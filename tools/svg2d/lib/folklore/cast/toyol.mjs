// The Toyol from the front (A1, 23 Dec 2026): its HEAD at any yaw, the crouch, the big face, the counting hand. Truth: crop-head, crop-body, key-i1-v2, key-I4-v1, key-i7-mirrored. Parts: toyol-kit.mjs.
// ============================== USAGE ==============================
//   import * as T from "./toyol.mjs";   colours from TY.M: TY.resetIds(); TY.mood(...) FIRST. Screen px. k = its head's WIDTH in px (without ears). x, y = the point between its eyes at yaw 0 (the axis it turns on).
//   toyolHead(o) -> { back, front, at }     back = what hangs behind the head (ears; over the body), front = everything else; draw front right after back.
//        o = { x, y, k, yaw (+ faces screen right; -88..88, every value is drawn, snap over 4 f), pitch 0..25 (down), look: [lx, ly] -1..1 (the red point),
//              jaw 0..1 (0 = a straight slit, 1 = crop-head: chin 1.26 k under the eyes; TWO FINGERS open = .2, the coins show best at .2-.3; BED frame 0 .3 -> .37), chinY (instead of jaw: the chin at this screen y; BED frame 0 end: 1130),
//              coins 0 | 1 | 2 (they stand between the lower needles), coinUp 0..1 (comes up from behind them), coinTip 0..1 (tips over the lip; from 1 on you draw it: at.coins), glint 0..1 (light on the coin eye and the coins),
//              cheek -1..1 (the coin bags swing), spit 0..1 (length of the thread), spitSway px, dark 0..1 (1 = ONLY the red point and the silver glint; .5 the moon finds needles and brow), t (ears hang by chain()),
//              ears 0..1 + ceil: y (stand up and bend along a roof at y), ear: false (none), yawAt: (t) => yaw (lets the ears swing after a snap), rim, lamp (kit), seed, flat: "#hex" (bare silhouette) }
//        at = { eyeL, eyeR (screen left / right), red, coinEye, mouth, lip (middle of the lower lip), chin, crown, neck (where the throat goes into the body), jaw, coins: [{ x, y, r, turn, tilt, ang }], earL, earR }
//        ITS RIGHT EYE is black with the red point = screen LEFT when it faces us; the other one is the coin, at every yaw. Never mirror a head: pass yaw.
//   jawFor(chinY, y, k) -> the jaw that puts the chin there
//   toyolFront(st) -> { back, armsBehind, head, armsFront, under, over, svg, at }     THE CROUCH (BED, TENT, WALL's hand). Order: back, armsBehind, head, armsFront, under, [the foot], over.
//        st = { x, y, k, coat 0..1, knees 0..1 | [l, r] (they rise 40 px alone; the head never moves), kneeL, kneeR [x, y] (default TP BED), footL, footR (the ankles, in shadow), ears 0..1, ceil, t, ...every head option,
//               armL, armR: { to: [x, y] (the hand's GRIP), hand: pose, u, poseTo, turn: deg the hand works toward, side, elbow -1..1 (1 = far out), elbowAt: [x, y] (a hand held UP beside the head: put the elbow under it), behind: true (arm behind the head), size } | null, legs: false, cloth: false, string: false }
//        armL / armR = SCREEN left / right.   at = { ...head.at, shoulderL, shoulderR, handL, handR (claw().at), kneeL, kneeR, humpTop }
//   toyolFace(st) -> { back, head, svg, at }     FACE, PILLOW: head + bags + shoulders + hump, no arms, no legs; same st.
//   toyolHand(st) -> { svg, at }     HAND: st = { x, y (wrist), h (px, wrist to the tips), count 0..4 (2.4 = the third finger is .4 open), ang -90, black 0..1 (1 = against the flame), gold: { side, a } , arm: [x, y] (where the forearm leaves the frame) }
//   READY POSES (toyol-proof.mjs draws them; copy the numbers):
//     BED 0    { x: 536, y: 800, k: 430, coat: .55, chinY: 1040 -> 1130, armL: { to: [footMom0.x - 5, footMom0.y + 95], hand: "hold", turn: 8, elbow: 1 }, armR: { to: [footMom0.x + 175, footMom0.y + 125], hand: "hold", turn: 172, elbow: 1 } }
//     counts   armR: { to: [905, 715], hand: "count3", u: 0..1 (the last finger), turn: -80, elbowAt: [995, 1225], side: -1, size: 1.25 }      count1 -> count2 -> count3 = change the name when u is 1, then u from 0 again
//     LAST     { ...TP.VIEWS.BED.toyLast, coat: 1, ears: 1, ceil: TP.VIEWS.BED.beamY, jaw: .3, coins: 2, glint: .9, armL: { to: [footAdiLast.x - 12, .y + 40], hand: "hold", turn: 8, elbow: .55 }, armR: { to: [footMomLast.x + 20, .y + 55], hand: "hold", turn: 172, elbow: .55 } }
//     TENT     armL: { to: a toe, hand: "poke", turn: 55, elbow: .6 }, armR: { to: the seam, hand: "lift", turn: -125, elbow: .9 }, legs: false if the blanket hides them
//   The feet hang in the air: the set's beds / floor cover them (ankles at footL / footR). dark on toyolFront sinks all of it; bodyDark only hump, legs, chest (default .3: they recede behind the face).
// Pure functions of their arguments; hash seeds only.
import * as TY from "../../legend-toy-look.mjs";
import * as TP from "../../legend-toy-plan.mjs";
import * as TK from "./toyol-kit.mjs";
import { logArm, logHead, logLeg } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp, mix } = TY, { path, sample, tubePts, f1, taperLine, tones, union, grown, coinDefs, crust, sm, D } = TK;
const NIGHT = "#0b0d14";
const key = (v, X, Y) => { let i = 1; while (i < X.length - 1 && v > X[i]) i++; return lerp(Y[i - 1], Y[i], clamp((v - X[i - 1]) / (X[i] - X[i - 1]))); };

// ================================================================ the head
// units: HW. x' = the outline as seen at yaw 0 / 45 / 88 facing right (near side = left); y down; z only for the nod. 14 points crown -> near side -> lip, then the far side back up.
const SK = [
  [[0, -.345], [-.02, -.35], [-.03, -.348], 0], [[-.12, -.338], [-.16, -.338], [-.16, -.338], 0], [[-.225, -.298], [-.29, -.292], [-.3, -.285], 0], [[-.29, -.246, 1], [-.375, -.222], [-.4, -.2], .02],
  [[-.405, -.228], [-.445, -.135], [-.445, -.105], .06], [[-.487, -.13], [-.475, -.02], [-.45, -.005], .1], [[-.482, .01], [-.467, .075], [-.43, .085], .1], [[-.508, .125], [-.45, .16], [-.385, .165], .1],
  [[-.478, .212], [-.395, .235], [-.295, .232], .1], [[-.385, .258], [-.27, .278], [-.15, .282], .12], [[-.297, .335], [-.15, .345], [.04, .338], .12], [[-.25, .343], [-.09, .352], [.1, .346], .14], [[-.13, .312], [.14, .318], [.3, .32], .32],
  [[0, .3], [.297, .298], [.412, .292], .42],
  [[.13, .312], [.345, .288], [.432, .268], .34], [[.25, .343], [.366, .268], [.438, .247], .2], [[.297, .335], [.38, .246], [.438, .226], .16], [[.385, .258], [.392, .212], [.431, .197], .14], [[.478, .212], [.413, .16], [.42, .165], .1], [[.508, .125], [.425, .1], [.404, .118], .1],
  [[.482, .01], [.408, .02], [.365, .04], .1], [[.487, -.13], [.432, -.1], [.352, -.06], .1], [[.405, -.228], [.395, -.2], [.335, -.168], .06], [[.29, -.246, 1], [.3, -.244], [.255, -.226], .02], [[.225, -.298], [.2, -.302], [.17, -.29], 0], [[.12, -.338], [.1, -.34], [.08, -.334], 0]];
const RIM0 = .328, RIM1 = 1.112, CHIN = .15;
export const jawFor = (chinY, y, k) => clamp(((chinY - y) / k - CHIN - RIM0) / (RIM1 - RIM0));
export function toyolHead(o = {}) {
  const k = o.k ?? 430, X = o.x ?? 540, Y = o.y ?? 800, yaw = clamp(o.yaw ?? 0, -89, 89), sg = yaw < 0 ? -1 : 1, ay = Math.abs(yaw), C = Math.cos(ay * D), S = Math.sin(ay * D), pt = clamp(o.pitch ?? 0, -10, 30) * D, Cp = Math.cos(pt), Sp = Math.sin(pt);
  const jaw = clamp(o.chinY !== undefined ? jawFor(o.chinY, Y, k) : o.jaw ?? 0), dk = clamp(o.dark ?? 0), glint = clamp(o.glint ?? .5), seed = o.seed ?? 1, lw = o.lw ?? TK.lwOf(k), big = clamp((k - 400) / 350), fade = (q) => (q ? { ...q, a: (q.a ?? 1) * (1 - .8 * clamp(o.dark ?? 0)) } : q), rim = fade(o.rim === undefined ? TK.RIM : o.rim), lamp = fade(o.lamp === undefined ? { ...TK.LAMP, a: .55 } : o.lamp);
  const defs = coinDefs((o.dark ?? 0) * .9 + .06); const T0 = tones(o), T = { ...T0, l: mix(T0.f, T0.l, .62) }, X2 = mix(T0.s, NIGHT, .5), nt = (c, a = 1) => mix(c, NIGHT, dk * a), look = o.look ?? [0, 0], cheek = o.cheek ?? 0, t = o.t ?? 0;
  const P = (x, y, z = 0) => [X + sg * (x * C + z * S) * k, Y + (y * Cp + z * Sp) * k], dep = (x, z) => z * C - x * S;                       // canonical: the near side is x < 0
  const ln = (pts, w = .5, c) => taperLine(pts, lw * w, c ? { col: c } : {}), fill = (pts, c, a) => `<path d="${path(pts)}" fill="${c}"${a ? ` opacity="${a}"` : ""}/>`;
  const zf = (x, y) => .42 * (1 - (x / .54) ** 2) * (y < 0 ? 1 - .7 * (y / .4) ** 2 : 1);
  const both = (f) => [-1, 1].map((c) => f(c)).join("");                       // c = -1 near, 1 far; the side it is on for ITS face: own(c)
  const own = (c) => c * sg, on = (c, pts) => pts.map(([x, y, z]) => [c * x, y, z ?? zf(x, y)]), seen = (Q) => Q.reduce((a, p) => a + dep(p[0], p[2]), 0) / Q.length > .03;
  const L3 = (c, pts, w, col) => { const Q = on(c, pts); return seen(Q) ? ln(Q.map((p) => P(...p)), w, col) : ""; }, F3 = (c, pts, col, a) => { const Q = on(c, pts); return seen(Q) ? fill(Q.map((p) => P(...p)), col, a) : ""; };
  const skull = SK.map(([a, b, c, z]) => { const q = ay < 45 ? [lerp(a[0], b[0], ay / 45), lerp(a[1], b[1], ay / 45)] : [lerp(b[0], c[0], (ay - 45) / 43), lerp(b[1], c[1], (ay - 45) / 43)]; const v = [X + sg * q[0] * k, Y + (q[1] * Cp + z * Sp) * k]; return a[2] && ay < 12 ? [...v, 1] : v; });

  // ---------------- the jaw: a drawer. [front x, profile x', y]; g 0..1 = from the mouth down to the rim
  const rimV = lerp(RIM0, RIM1, jaw), op = clamp((rimV - RIM0) / .3), gy = (g) => lerp(.3, rimV, g), by = (d) => rimV + d;
  const oq = clamp((jaw - .22) / .5), ww = lerp(1.42, 1, clamp((jaw - .1) / .6)), NE = [[-.4, -.3, .2], [-.36, -.21, gy(.14)], [-.305, -.12, gy(.4)], [-lerp(.325, .235, oq), -.03, gy(.66)], [-lerp(.31, .18, oq), .05, gy(.88)], [-lerp(.282, .148, oq), .1, by(.03)], [-lerp(.258, .12, oq), .145, by(.095)], [-lerp(.185, .085, oq), .2, by(.14)], [0, .27, by(CHIN)]];
  const FA = [[lerp(.185, .085, oq), .295, by(.137)], [lerp(.258, .12, oq), lerp(.25, .322, oq), by(.09)], [lerp(.282, .148, oq), lerp(.15, .335, oq), by(.03)], [lerp(.31, .18, oq), lerp(.11, .27, oq), gy(.88)], [lerp(.325, .235, oq), lerp(.09, .19, oq), gy(.66)], [.29, .13, gy(.4)], [.33, .11, gy(.14)], [.36, .16, .2]];
  const jawO = [...NE, ...FA].map((p) => P(p[0], p[2], p[1])), HE = [[.25, .1, gy(.02)], [lerp(.268, .215, oq), .1, gy(.2)], [lerp(.27, .19, oq), .115, gy(.45)], [lerp(.264, .165, oq), lerp(.1, .17, oq), gy(.7)], [lerp(.225, .135, oq), lerp(.16, .245, oq), gy(lerp(.96, .88, oq))], [.08 * ww, .29, by(-.012)]];
  const hole = [...HE.map(([x, z, y]) => P(-x, y, z)), P(0, by(.004), .315), ...[...HE].reverse().map(([x, z, y]) => P(x, y, z)), P(.12, .3, .33), P(0, .29, .4), P(-.12, .3, .33)];
  const low = (a, d = 0) => [.152 * ww * Math.sin(1.35 * a) / .9757, rimV + lerp(.085, 0, clamp(jaw / .6)) - oq * .3 * Math.abs(a) ** 2.6 + d, .315 - .17 * a * a], upp = (a, d = 0) => [.24 * Math.sin(1.35 * a) / .9757, .312 + .036 * a * a + d, .13 + .27 * Math.cos(1.45 * a)];
  const w1 = lerp(1.39, 1, oq), w2 = lerp(1.5, 1, oq), lq = lerp(1, .42, oq), dr = .046 * clamp(jaw / .08) * (1 - oq), l1 = lerp(by(.0), gy(.7), oq) + dr * .8, l2 = lerp(by(.0), gy(.88), oq) + dr * .45, lipB = [[-.19 * w1, lerp(.08, .118, oq), gy(lq) + dr], [-.163 * w2, lerp(.1, .172, oq), l1], [-.133 * w2, lerp(.17, .24, oq), l2], [-.075 * ww, .3, by(lerp(-.008, .004, oq)) - dr * .15], [0, .325, by(lerp(-.012, .016, oq)) - dr * .4], [.075 * ww, .3, by(lerp(-.008, .004, oq)) - dr * .15], [.133 * w2, lerp(.17, .24, oq), l2], [.163 * w2, lerp(.1, .172, oq), l1], [.19 * w1, lerp(.08, .118, oq), gy(lq) + dr]], v3 = (p) => P(p[0], p[2], p[1]);
  const chinL = [FA[3], FA[2], FA[1], FA[0], NE[8], NE[7], NE[6], NE[5], NE[4]].map(v3), lipF = [...lipB.map(v3), ...chinL];

  const at = {}; at.crown = P(0, -.38, 0); at.chin = P(0, by(CHIN), .27); at.lip = P(0, by(.01), .362); at.mouth = P(0, (.3 + rimV) / 2, .3); at.neck = P(0, .3, -.32); at.jaw = jaw;
  const eyeAt = (c) => P(c * .297, 0, .21), kind = (c) => (own(c) < 0 ? "red" : "coin"), eN = eyeAt(-1), eF = eyeAt(1);
  at.eyeL = sg > 0 ? eN : eF; at.eyeR = sg > 0 ? eF : eN;
  const eW = (c) => (c < 0 ? key(ay, [0, 45, 88], [1, 1, .84]) : key(ay, [0, 45, 64], [1, .62, .1])), eOn = (c) => c < 0 || ay < 64;

  // ---------------- ears
  const yawAt = o.yawAt ?? (() => yaw), earX = (c, y) => { const a = Math.abs(y) * D, s2 = y < 0 ? -1 : 1; const s = c; return X + (s * .452 * Math.cos(a) - .13 * s2 * Math.sin(a)) * k; };      // s = the screen side at yaw 0
  const earOf = (s) => { if (o.ear === false) return ""; const y0 = Y - .045 * k, x = earX(s, yaw), up = clamp(o.ears ?? 0); at[s < 0 ? "earL" : "earR"] = [x, y0];
    const vel = (q) => (yawAt(q) - yawAt(q - .1)) / .1;
    return TK.ear({ ...o, x, y: y0, k, side: s, t, lw: lw * .85, len: o.earLen ?? 1.02, w: lerp(1, .8, S), up, ceil: o.ceil ?? TP.VIEWS.BED.beamY, root: (q) => [earX(s, yawAt(q)), y0], aim: (q) => 90 + s * -3 + clamp(vel(q) * .05, -28, 28) }); };
  const nearScreen = -sg, earsBack = (ay > 24 ? earOf(-nearScreen) : earOf(-1) + earOf(1)), earFront = ay > 24 ? earOf(nearScreen) : "";

  if (o.flat) { const fl = (p) => `<path d="${path(p)}" fill="${o.flat}"/>`; return { back: earsBack, front: fl(jawO) + fl(skull) + bagP(-1).map((p) => fl(p)).join("") + bagP(1).map((p) => fl(p)).join("") + earFront, at }; }

  // ---------------- the coin bags under the cheekbones
  function bagP(c) { const l = lerp(.8, 1, jaw), B = [[-.12, .0], [.05, .0], [.062, .12], [.075, .25], [.082, .36], [.055, .47], [-.005, .535], [-.075, .55], [-.13, .49], [-.15, .33], [-.14, .15]], w = lerp(.86, .94, S); return [B.map(([u, v]) => bagAt(c, u * w, v * l))]; }
  function bagAt(c, u, v) { const r = P(c * .415, .2, -.02), a = cheek * 9 * D * sg * -1 * Math.min(1, v * 2.2), x = own(c) * u, y = v; return [r[0] + (x * Math.cos(a) - y * Math.sin(a)) * k, r[1] + (x * Math.sin(a) + y * Math.cos(a)) * k]; }
  const bag = (c) => { const [B] = bagP(c), l = lerp(.8, 1, jaw), g = (u, v) => bagAt(c, u, v * l); let s = "";
    s += fill([g(-.15, .1), g(-.07, .12), g(-.055, .3), g(-.075, .55), g(-.16, .56)], T.s, .8) + fill([g(.0, .2), g(.05, .22), g(.06, .38), g(.02, .48), g(-.03, .4)], T.l, .55);
    s += ln([g(.0, .03), g(-.03, .15), g(-.075, .3), g(-.1, .46)], .6) + ln([g(-.05, .03), g(-.085, .15), g(-.11, .32)], .5) + ln([g(.035, .06), g(.03, .16), g(.045, .24)], .42) + ln([g(-.09, .5), g(-.05, .52), g(.0, .495)], .45);
    // coins that press through: whole edges, and one that is only a bulge
    const co = [[.035, .27, .052, 78, .66, 0], [-.03, .235, .047, 100, .7, 1], [-.012, .375, .055, 62, .78, 2]];
    s += ln([g(.012, .16), g(-.02, .125), g(-.06, .15), g(-.055, .19)], .42) + ln([g(.03, .48), g(-.01, .455), g(-.05, .47), g(-.055, .505)], .45);
    if (dk < .9) co.forEach(([u, v, r, a, sq, vv]) => { const p = g(u, v); s += grown(p[0], p[1], r * k, { ang: own(c) > 0 ? a : 180 - a, sy: sq, v: vv === 2 ? 0 : vv }); });
    return union([path(B)], { w: lw * .9, f: T.f, s: T.s, rim, rimW: lw * .7, lamp, lampW: lw * .9, lit: [lw * .3, lw * 1.6], inside: s }); };

  // ---------------- teeth
  const needle = (b, dir, len, w, i, broken, sh = 0) => { const n = [-dir[1], dir[0]], q = (u, v, c) => { const p = [b[0] + dir[0] * u * len + n[0] * v * w, b[1] + dir[1] * u * len + n[1] * v * w]; return c ? [...p, 1] : p; }, bn = (hash(i, 3) - .5) * .95;
    const out = broken ? [q(-.05, -.5), q(.45, -.5), q(.86, -.42, 1), q(1, -.12, 1), q(.84, .1, 1), q(.93, .4, 1), q(.4, .52), q(-.05, .5)] : [q(-.05, -.5), q(.3, -.52), q(.7, -.3 + bn * .5), q(1, bn, 1), q(.68, .28 + bn * .5), q(.3, .5), q(-.05, .5)], c = nt(mix(M.tooth, M.toothD, sh), .5), d2 = nt(mix(M.toothD, M.gumD, sh * .6), .8);
    let s = `<path d="${path(out)}" fill="${c}" stroke="${E.ink}" stroke-width="${f1(lw * .62)}" stroke-linejoin="round"/>` + fill([q(0, .02), q(.4, .12), q(broken ? .85 : .9, bn), q(.66, .3 + bn * .4), q(.3, .44), q(0, .42)], d2, .8) + fill([q(-.02, -.42), q(.16, -.42), q(.12, 0), q(.18, .4), q(-.02, .42)], nt(M.toothD, .8), .75);
    if (big > .3) s += ln([q(.12, -.18), q(.4, -.12), q(.66, -.06 + bn * .4)], .22, d2) + (hash(i, 9) > .55 ? ln([q(.42, -.42), q(.5, -.1), q(.46, .1), q(.56, .3)], .24) : "");
    return s; };
  // [place on the arch, length, width, broken]; the list is for ITS face from its right (screen left at yaw 0) to its left
  const UP = [[-1, .05, .024], [-.87, .08, .028], [-.7, .2, .042], [-.47, .1, .028], [-.18, .13, .056, 1], [.03, .05, .018], [.17, .09, .048, 1], [.41, .145, .036], [.69, .215, .043], [.87, .075, .026], [.99, .045, .022]];
  const LO = [[-1.06, .05, .045], [-1, .06, .045], [-.9, .075, .04], [-.77, .09, .037], [-.6, .13, .036], [-.41, .175, .04], [-.2, .08, .034, 1], [.12, .11, .034], [.32, .05, .02], [.46, .16, .04], [.66, .115, .035], [.79, .08, .035], [.91, .07, .04], [1, .06, .045], [1.06, .05, .045]];
  const row = (R, f, dn) => R.map(([a, l, w, br], i) => { const c = a * sg, p = f(c, dn > 0 ? .03 : .018), ph = 1.35 * c, d = Math.cos(ph) * C - Math.sin(ph) * S, b = P(...p), lean = dn > 0 ? (hash(i, 77) - .5) * .22 : clamp(a, -1, 1) * .2 + (hash(i, 78) - .5) * .12; return { d, i, s: needle(b, [Math.sin(lean) * Math.max(.2, C), dn * Math.cos(lean)], (dn > 0 ? Math.min(l, Math.max(.03, rimV - .27)) * (Math.abs(a) > .8 ? lerp(.35, 1, oq) : 1) : l) * k * (dn > 0 || Math.abs(a) < .75 ? 1 : lerp(.45, 1, oq)), w * k * (.45 + .55 * Math.abs(d)), i + (dn > 0 ? 0 : 40), br, clamp(.45 - d * .6)) }; }).sort((p, q) => p.d - q.d);
  const gum = (f, dn) => { const N = 17, A = [], B = []; for (let i = 0; i < N; i++) { const a = -1.04 + 2.08 * i / (N - 1); A.push(P(...f(a, dn > 0 ? -.03 : .05))); B.push(P(...f(a, dn > 0 ? .038 + .016 * (i % 2) : .004 - .014 * (i % 2)))); } const m = B.map((p, i) => [lerp(p[0], A[i][0], .28), lerp(p[1], A[i][1], .28)]);
    return `<path d="${path([...A, ...B.reverse()])}" fill="${nt(M.gum)}" stroke="${E.ink}" stroke-width="${f1(lw * .6)}"/>` + `<path d="${path(m.slice(3, -3), false)}" fill="none" stroke="${nt(mix(M.gum, E.moonRim, .35))}" stroke-width="${f1(lw * .3)}" stroke-dasharray="${f1(k * .022)} ${f1(k * .03)}" stroke-linecap="round"/>`; };

  // ---------------- coins between the needles
  const nC = Math.round(o.coins ?? 0), cu = clamp(o.coinUp ?? 1), ct = clamp(o.coinTip ?? 0), r0 = .07 * k; at.coins = [];
  for (let i = 0; i < nC; i++) { const xx = nC > 1 ? (i ? .068 : -.066) : -.002, p = P(xx, rimV + .068 - .13 * cu + sm(ct) * .06, lerp(.28, .4, ct)); at.coins.push({ x: p[0], y: p[1], r: r0 * (nC > 1 ? .9 : 1), turn: lerp(.16, .42, ct) + (i ? .03 : 0), tilt: (nC > 1 ? (i ? -9 : 11) : 12) + ct * 26, ang: 0 }); }
  const coinS = at.coins.map((c) => TK.coin(c.x, c.y, c.r, { turn: c.turn, tilt: c.tilt, shine: lerp(.25, 1, glint) })).join("");

  // ---------------- put the mouth together
  const jin = both((c) => { const n = c < 0, Q = n ? [[.36, -.17], [.3, -.07], [.235, .03], [.19, .1]] : [[.33, .11], [.28, .13], [.23, .18], [.19, .26]], q = (i, d, g) => P(c * (Q[i][0] - d), gy(g), Q[i][1] + (n ? d * 1.1 : 0)); let s = "";
    s += fill([q(0, .0, .05), q(1, 0, .45), q(2, 0, .75), q(3, 0, .98), q(3, .03, .95), q(2, .045, .7), q(1, .06, .4), q(0, .07, .05)], T.s, .85) + ln([q(0, .05, .08), q(1, .035, .42), q(2, .02, .72), q(3, .01, .96)], .6) + ln([q(0, .09, .1), q(1, .07, .45), q(2, .045, .78)], .5) + ln([q(0, .125, .18), q(1, .1, .55), q(2, .062, .86)], .4);
    s += fill([q(1, .05, .3), q(1, .035, .55), q(2, .03, .85), q(2, .05, .85), q(1, .07, .55)], T.l, .6); return s; });
  const jawBack = union([path(jawO)], { w: lw, f: T.f, s: T.s, rim, rimW: lw * .8, lamp, lampW: lw * 1.1, lit: [0, lw * 1.2], inside: jin });
  const hid = TY.uid("h"), wall = both((c) => { const q = (i, d) => P(c * (HE[i][0] - d), HE[i][2], HE[i][1]); return fill([q(0, 0), q(1, 0), q(2, 0), q(3, 0), q(4, 0), q(4, .02), q(3, .032), q(2, .034), q(1, .03), q(0, .02)], nt(M.gumD), .95) + ln([q(0, .035), q(1, .045), q(2, .046), q(3, .04)], .4, nt(M.gumD)) + ln([q(0, .07), q(1, .068), q(2, .06)], .28, nt(M.gumD)); });
  let deep = ""; if (jaw > .2 && dk < .5) [[-.05, .2, .05], [.045, .25, .045], [-.005, .3, .04], [.09, .17, .04], [-.095, .27, .036]].forEach(([x, u, r], i) => { const p = P(x, rimV - .02 - (.3 - u) * .4, .22); deep += grown(p[0], p[1], r * k, { ang: i * 47, sy: .5, v: i % 2 }); });     // the hoard, deep down, hardly seen
  const holeS = op > .02 || jaw > .005 ? `<clipPath id="${hid}"><path d="${path(hole)}"/></clipPath><path d="${path(hole)}" fill="${nt(M.mouthIn, .5)}" stroke="${E.ink}" stroke-width="${f1(lw * .8)}"/><g clip-path="url(#${hid})">${wall}${deep ? `<g opacity=".34">${deep}</g>` : ""}</g>` : "";
  const loT = row(LO, low, -1), upT = row(UP, upp, 1), spT = clamp(o.spit ?? 1), sx = P(upp(.36 * sg)[0], .312 + .1, upp(.36 * sg)[2]), sl = Math.min(.5, Math.max(0, (rimV - .44) * .8)) * spT * k, s2 = P(upp(-.7 * sg)[0], .34 + .14, upp(-.7 * sg)[2]);
  let teeth = jaw > .004 ? gum(upp, 1) + upT.map((q) => q.s).join("") + gum(low, -1) + loT.filter((q) => q.d < .55).map((q) => q.s).join("") + (ct < .5 ? coinS : "") + loT.filter((q) => q.d >= .55).map((q) => q.s).join("") : "";
  if (sl > .05 * k && dk < .8) teeth += TK.spit(sx[0], sx[1], sl, k * .0085, { sway: o.spitSway ?? 0 }) + (jaw > .25 ? TK.spit(s2[0], s2[1], sl * .45, k * .005, { sway: (o.spitSway ?? 0) * .6, drop: .7 }) : "");
  const q3 = (x, z, d) => P(x, by(d), z), lipIn = fill([q3(-.12, .27, .012), q3(-.06, .31, .03), q3(0, .322, .036), q3(.06, .315, .03), q3(.12, .325, .012), q3(.115, .33, .042), q3(.05, .325, .062), q3(-.05, .29, .062), q3(-.115, .2, .044)], nt(M.lip)) + ln([q3(-.13, .17, .05), q3(-.06, .28, .068), q3(.05, .315, .068), q3(.13, .33, .046)], .75) +
    fill([q3(-.07, .235, .088), q3(0, .28, .082), q3(.07, .3, .088), q3(.055, .29, .125), q3(-.05, .24, .128)], T.l, .7) + ln([q3(-.09, .2, .125), q3(-.075, .22, .1), q3(-.085, .19, .075)], .45) + ln([q3(.09, .3, .125), q3(.075, .3, .1), q3(.085, .315, .078)], .45) + ln([q3(-.03, .29, .118), q3(0, .3, .124), q3(.035, .33, .116)], .4) +
    [-.1, -.062, -.025, .018, .055, .092].map((x, i) => ln([q3(x, .318 - Math.abs(x) * .8, .02 + .004 * (i % 2)), q3(x * 1.04, .318 - Math.abs(x) * .8, .044 + .008 * (i % 3))], .36)).join("");
  const jl = lipB.map(([x, z, y], i) => P(x * (1 + (i % 8 ? .16 : 0)), y + (i % 8 ? .016 : 0), z)), jawFront = `<path d="${path([...lipB.map(v3), ...chinL.slice(1, -1)])}" fill="${T.f}"/>` + fill([...lipB.map(v3), ...jl.reverse()], nt(M.lip)) + lipIn + `<path d="${path(lipB.map(v3), false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(lw * .85)}" stroke-linecap="round"/>` + (lamp ? `<path d="${path(chinL.slice(1, -1).map((p) => [p[0], p[1] - lw * 1.5]), false)}" fill="none" stroke="${mix(T.f, lamp.col ?? E.rim, (lamp.a ?? 1) * .9)}" stroke-width="${f1(lw * .9)}" stroke-linecap="round"/>` : "");

  // ---------------- the skull
  let s = "";
  s += both((c) => F3(c, [[.54, -.1, .1], [.44, -.02, .12], [.43, .1, .12], [.36, .19, .14], [.24, .235, .2], [.26, .36, .12], [.4, .29, .1], [.54, .24, .1]], T.s, .9));      // under the cheekbone and the side of the face
  s += both((c) => F3(c, [[.09, -.2], [.125, -.06], [.12, .06], [.16, .16], [.115, .2], [.075, .1], [.055, -.04], [.05, -.17]], T.s, .55));                                  // the hollow between eye and muzzle
  s += fill([P(-.04, .0, .4), P(.04, .0, .4), P(.065, .08, .41), P(.12, .19, .38), P(.1, .255, .36), P(0, .262, .42), P(-.1, .255, .36), P(-.12, .19, .38), P(-.065, .08, .41)], T.l, .5);     // the flat muzzle in the lamp light
  s += both((c) => F3(c, [[.2, .255, .26], [.12, .245, .35], [.0, .238, .42], [.0, .262, .42], [.12, .272, .34], [.22, .302, .2]], T.l, .85));
  s += fill([P(-.16, -.3, .1), P(0, -.33, .1), P(.16, -.3, .1), P(.12, -.235, .22), P(0, -.215, .26), P(-.12, -.235, .22)], T.l, .28);
  s += both((c) => F3(c, [[.1, -.13, .28], [.135, -.03, .3], [.14, .08, .31], [.19, .165, .28], [.15, .175, .32], [.108, .08, .36], [.088, -.03, .34]], X2, .8) + F3(c, [[.54, .1, .08], [.49, .19, .09], [.4, .235, .12], [.31, .24, .16], [.3, .32, .1], [.4, .27, .1], [.54, .22, .06]], X2, .75) + F3(c, [[.27, -.262, .1], [.2, -.235, .2], [.14, -.17, .27], [.2, -.2, .22], [.28, -.225, .14], [.34, -.24, .08]], X2, .6));
  for (const c of [-1, 1]) for (let i = 0; i < 9; i++) { const y = .19 + .012 * (i % 3), x = .17 + i * .032; s += L3(c, [[x, y - .012 + .02 * hash(i, 71), .3 - x * .5], [x + .012, y + .025, .3 - x * .5], [x + .004, y + .05 + .02 * hash(i, 72), .28 - x * .5]], .3 + .2 * hash(i, 73)); }
  // slack, quiet skin: long sagging lines, no knot between the eyes
  s += ln([P(-.15, -.232, .24), P(-.07, -.205, .29), P(0, -.198, .31), P(.07, -.205, .29), P(.15, -.232, .24)], .5) + ln([P(-.11, -.178, .3), P(-.05, -.158, .34), P(.01, -.154, .35), P(.06, -.16, .34), P(.1, -.175, .3)], .42) + ln([P(-.19, -.275, .16), P(-.09, -.262, .22), P(-.02, -.258, .22)], .4) + ln([P(.05, -.27, .22), P(.12, -.272, .2), P(.2, -.29, .14)], .36);
  s += ln([P(-.038, -.02, .39), P(-.01, -.008, .4), P(.03, -.018, .39)], .36) + ln([P(-.045, .018, .4), P(0, .032, .41), P(.045, .018, .4)], .4) + ln([P(-.03, .055, .41), P(.005, .064, .42), P(.032, .054, .41)], .3);
  s += both((c) => L3(c, [[.075, -.07, .33], [.092, .02, .34], [.1, .09, .35]], .42) + L3(c, [[.13, .1, .33], [.165, .17, .3], [.215, .222, .24]], .6) + L3(c, [[.1, .13, .37], [.128, .19, .35], [.17, .232, .29]], .42) + L3(c, [[.33, .205, .2], [.4, .205, .15], [.45, .17, .1]], .5) + L3(c, [[.3, .236, .2], [.35, .245, .17], [.42, .232, .12]], .4));
  // nose: two slits
  s += both((c) => { const Q = on(c, [[.034, .108, .42], [.05, .115, .42], [.078, .158, .4], [.074, .172, .4], [.05, .148, .42]]); if (!seen(Q)) return ""; return fill([[.018, .1], [.055, .092], [.096, .152], [.09, .186], [.05, .168]].map(([x, y]) => P(c * x, y, .41)), T.s, .8) + fill(Q.map((p) => P(...p)), E.black) + L3(c, [[.026, .1, .42], [.058, .098, .42], [.092, .148, .4], [.094, .17, .39]], .5) + L3(c, [[.028, .124, .42], [.046, .152, .42], [.066, .178, .4]], .3, T.l); });
  // the edge of the lip: a pale rim with cracks, straight, its corners go down
  s += [-.215, -.18, -.145, -.105, -.07, -.03, .005, .045, .085, .12, .16, .195, .225].map((x, i) => { const z = .13 + .28 * Math.cos(Math.min(1.5, Math.abs(x) * 6)), y = .3 + .7 * x * x; return dep(x, z) > 0 ? ln([P(x, y + .002, z), P(x * .99, y - .022, z), P(x * .95, y - .035 - .035 * hash(i, 5), z)], .38 + .2 * hash(i, 6)) : ""; }).join("");
  // coins along the crown; the ones on the temples come round with the turn
  const crown = [[-.3, -.245, .1, .044, -38], [-.215, -.292, .12, .054, -24], [-.115, -.327, .13, .036, -10], [.135, -.322, .13, .05, 14], [.232, -.285, .11, .046, 30], [-.02, -.345, .1, .03, 0], [-.43, -.07, -.1, .045, -80], [-.42, .03, -.13, .05, -85], [-.4, -.17, -.12, .05, -60], [.43, -.07, -.1, .05, 80], [.42, .04, -.12, .045, 85], [.38, -.18, -.14, .052, 60], [-.33, -.25, -.18, .046, -45], [.3, -.26, -.18, .05, 45], [-.35, .1, -.24, .042, -80], [.36, .12, -.22, .04, 80], [-.36, -.02, -.24, .05, -80], [.35, -.05, -.24, .052, 80]];
  if (dk < .92) crown.forEach(([x, y, z, r, a], i) => { const cx = x * sg, d = dep(cx, z), e = clamp(d / .1); if (e <= .15) return; const p = P(cx, y, z); s += grown(p[0], p[1], r * k * lerp(.6, 1, e), { ang: sg * a * (1 - .6 * S), sy: i < 6 ? .52 : .8, v: i % 4 }); });
  if (dk < .6) [[-.4, -.165, .16, .03], [-.36, -.2, .15, .018], [.37, -.2, .15, .026], [.42, .15, .12, .034], [.45, .11, .1, .02], [-.45, .17, .1, .024], [-.4, .19, .14, .018], [.15, -.26, .2, .028], [-.3, .12, -.14, .03], [.28, .06, -.2, .034]].forEach(([x, y, z, r], i) => { const cx = x * sg; if (dep(cx, z) > .05) { const p = P(cx, y, z); s += crust(p[0], p[1], r * k, seed * 7 + i, .75); } });
  s += both((c) => Array.from({ length: 13 }, (_, i) => { const u = i / 12, b = own(c) > 0 ? 1 : .6, x0 = lerp(.33, .5, Math.sin(u * 2.6)), y0 = lerp(-.24, .235, u), l = (.045 + .05 * hash(i, 61)) * b; return L3(c, [[x0, y0, .1], [x0 - l * .55, y0 + .008 + .01 * u, .13], [x0 - l, y0 + .022, .16]], .34 + .22 * hash(i, 62)); }).join("") + [[.27, .318, .22, .27], [.285, .3, .27, .235], [.3, .315, .33, .27], [.262, .338, .2, .315]].map(([x, y, x2, y2], i) => L3(c, [[x, y, .14], [(x + x2) / 2 - .008, (y + y2) / 2, .15], [x2, y2, .17]], .5 - i * .06)).join(""));
  if (ay > 25) s += F3(-1, [[.3, -.3, -.3], [.4, -.1, -.36], [.42, .1, -.3], [.4, .24, -.16], [.36, .26, .04], [.38, .16, -.06], [.4, .02, -.16], [.36, -.16, -.2]], T.s, .85) + F3(-1, [[.42, .06, -.36], [.42, .14, -.26], [.4, .26, -.12], [.4, .3, -.2], [.4, .2, -.4]], X2, .7) + L3(-1, [[.42, -.12, -.02], [.43, .02, -.05], [.42, .14, -.01]], .55) + L3(-1, [[.42, -.06, -.08], [.43, .06, -.1], [.42, .17, -.05]], .45) + L3(-1, [[.4, -.22, -.2], [.42, -.08, -.26], [.42, .08, -.22]], .45) + L3(-1, [[.36, -.26, -.08], [.4, -.2, -.02], [.42, -.13, .02]], .4) + L3(-1, [[.42, .19, -.12], [.4, .235, -.02], [.36, .26, .08]], .5);
  // a toad's hide: blotches, and warts with a lit head
  for (let i = 0; i < 26; i++) { const h = (n) => hash(i * 5.37 + 3, n), x = (h(1) - .5) * .92, y = -.3 + .53 * h(2), z = zf(x, y), r = .012 + .022 * h(3); if (Math.hypot(Math.abs(x) - .297, y) < .2 + r || dep(x * sg, z) < .06) continue; const w = .4 + .6 * dep(x * sg, z) / .42, q = (u, v) => P(x * sg + u * r * w, y + v * r, z); s += fill([q(-1, .1), q(-.5, -.7), q(.4, -.6), q(1, 0), q(.3, .75), q(-.6, .7)], T.s, .42); if (i % 3 === 0) s += fill([q(-.35, .1), q(-.1, -.4), q(.4, -.2), q(.3, .25)], T.l) + ln([q(-.4, .2), q(.05, .45), q(.5, .15)], .34); }
  // pores and warts: only where a big face asks for them
  if (big > .15) { let d1 = ""; for (let i = 0; i < Math.round(70 * big); i++) { const x = (hash(i * 7.31 + 1, 31) - .5) * .86, y = -.28 + .5 * hash(i * 3.17 + 5, 57), z = zf(x, y); if (Math.hypot(Math.abs(x) - .297, y) < .185 || dep(x * sg, z) < .08) continue; const p = P(x * sg, y, z), r = k * (.0022 + .0034 * hash(i, 33)); d1 += `M${f1(p[0] - r)} ${f1(p[1])}q${f1(r)} ${f1(r * 1.3)} ${f1(2 * r)} 0`; } s += `<path d="${d1}" fill="none" stroke="${T.s}" stroke-width="${f1(lw * .34)}" stroke-linecap="round"/>`; }

  // ---------------- the eyes
  const eye = (c) => { if (!eOn(c)) return ""; const e = eyeAt(c), w = eW(c), sd = own(c), a = (u, v, f) => { const q = [e[0] + sd * u * w * k, e[1] + v * k]; return f ? [...q, 1] : q; }, ring = (r, q = 1, du = 0, dv = 0) => [[-1, .1], [-.78, -.62], [-.12, -1], [.62, -.8], [1, -.06], [.76, .66], [.08, 1], [-.66, .74]].map(([u, v]) => a(u * r + du, v * r * q + dv)); let g = "";
    // the round mound over the eye, lit; the socket; heavy skin that hangs under it
    g += fill([a(-.13, -.135), a(-.04, -.2), a(.08, -.196), a(.165, -.12), a(.19, -.02), a(.155, -.07), a(.09, -.142), a(-.02, -.162)], T.l, .7) + fill(ring(.178, 1, 0, .012), T.s) + fill(ring(.156, 1, 0, .006), X2) + Array.from({ length: 16 }, (_, i) => { const an = (i / 16) * 6.283 + .2, q0 = .158 + .008 * hash(i, 51), q1 = .19 + .035 * hash(i, 52), bn = .09; return Math.sin(an) < -.1 ? "" : ln([a(Math.cos(an) * q0, Math.sin(an) * q0 + .008), a(Math.cos(an + bn) * (q0 + q1) / 2, Math.sin(an + bn) * (q0 + q1) / 2 + .008), a(Math.cos(an + bn * 2.4) * q1, Math.sin(an + bn * 2.4) * q1 + .008)], .3 + .25 * hash(i, 53)); }).join("") + ln([a(-.15, -.055), a(-.09, -.135), a(.01, -.166), a(.11, -.132), a(.17, -.03)], .85) + ln([a(-.105, -.175), a(-.02, -.212), a(.075, -.205), a(.14, -.165)], .42);
    g += fill([a(-.13, .11), a(-.02, .17), a(.1, .135), a(.16, .05), a(.165, .1), a(.09, .19), a(-.03, .205), a(-.12, .15)], T.l, .55) + ln([a(-.15, .06), a(-.1, .135), a(0, .17), a(.1, .14), a(.165, .05)], .75) + ln([a(-.125, .15), a(-.05, .2), a(.05, .203), a(.13, .155), a(.17, .1)], .6) + ln([a(-.07, .235), a(.0, .245), a(.08, .225), a(.13, .19)], .45) + ln([a(.155, -.01), a(.18, .01), a(.2, .045)], .4) + ln([a(.16, .03), a(.182, .06), a(.192, .09)], .34) + ln([a(-.16, .0), a(-.178, .03), a(-.182, .075)], .4);
    if (kind(c) === "red") {
      const lid = nt(mix(M.ear, "#a04c44", .22)), bl = nt(E.black, 0), px = clamp(look[0], -1, 1) * .058 + .006 * sd, py = clamp(look[1], -1, 1) * .05 + .004, rp = [e[0] + px * w * k, e[1] + py * k]; at.red = rp;
      g += `<path d="${path([a(-.158, .058, 1), a(-.122, -.06), a(-.03, -.128), a(.075, -.115), a(.133, -.01), a(.1, .098), a(.005, .137), a(-.085, .11)])}" fill="${lid}" stroke="${E.ink}" stroke-width="${f1(lw * .8)}"/>` + `<path d="${path(ring(.12, 1.01))}" fill="${bl}" stroke="${E.ink}" stroke-width="${f1(lw * .5)}"/>`;
      g += fill([a(-.085, .055), a(-.02, .098), a(.06, .085), a(.1, .02), a(.075, .06), a(.01, .078)], mix(E.black, M.ear, .36 * (1 - dk)), .9) + fill([a(-.03, .072), a(.03, .076), a(.07, .045), a(.045, .083), a(0, .094)], mix(E.black, E.rim, .3 * (1 - dk)), .8);
      if (dk < .97) { const gl = [e[0] - .042 * w * k, e[1] - .055 * k], q = k * lerp(1, .5, dk); g += `<path d="${path([[gl[0] - .026 * q * w, gl[1] + .012 * q], [gl[0] - .012 * q * w, gl[1] - .014 * q], [gl[0] + .02 * q * w, gl[1] - .02 * q], [gl[0] + .024 * q * w, gl[1] - .003 * q], [gl[0] + .002 * q * w, gl[1] + .018 * q]])}" fill="${E.white}" opacity="${f1(1 - dk * .8)}"/><path d="${path([[gl[0] + .042 * q * w, gl[1] - .022 * q], [gl[0] + .052 * q * w, gl[1] - .028 * q], [gl[0] + .056 * q * w, gl[1] - .016 * q], [gl[0] + .046 * q * w, gl[1] - .012 * q]])}" fill="${E.white}" opacity="${f1(1 - dk * .8)}"/>`; }
      // the wet lower lid, the corner, one vein; the upper lid is slack, lower at the outside: tired, never angry
      g += ln([a(-.12, .068), a(-.06, .117), a(.02, .129), a(.09, .092)], .42, nt(mix(lid, E.glint, .55))) + fill([a(-.15, .055), a(-.128, .035), a(-.112, .058), a(-.128, .075)], nt(mix(M.gum, "#a04c44", .45))) + (big > .2 ? ln([a(.128, .03), a(.115, .05), a(.12, .07)], .28, nt("#8a3a40")) + ln([a(-.1, .098), a(-.085, .107), a(-.09, .12)], .28, nt("#8a3a40")) : "");
      g += `<path d="${path([a(-.15, .02, 1), a(-.112, -.066), a(-.03, -.107), a(.06, -.096), a(.118, -.028), a(.148, .032, 1), a(.15, -.055), a(.08, -.142), a(-.03, -.152), a(-.125, -.09)])}" fill="${T.f}" stroke="${E.ink}" stroke-width="${f1(lw * .7)}"/>` + ln([a(-.12, -.055), a(-.05, -.117), a(.04, -.122), a(.115, -.062)], .36) + ln([a(-.09, -.112), a(-.02, -.137), a(.06, -.13)], .3, T.l);
    } else {
      at.coinEye = e; g += `<path d="${path(ring(.132, 1.02))}" fill="${E.black}" stroke="${E.ink}" stroke-width="${f1(lw * .8)}"/>`;
      g += TK.coin(e[0] + sd * .004 * k, e[1] + .012 * k, .094 * k, { turn: Math.acos(clamp(w, .1, 1)) / Math.PI * .92 + .02, tilt: sd * 8, shine: glint * .9 });
      if (dk) g += `<path d="${path(ring(.106, 1, .004, .012))}" fill="${NIGHT}" opacity="${f1(dk * .8)}"/>`;
      // the skin has grown over its edge: a slack lid above, a fold with puckers below
      g += `<path d="${path([a(-.146, .02, 1), a(-.108, -.06), a(-.03, -.092), a(.055, -.08), a(.112, -.022), a(.146, .04, 1), a(.15, -.055), a(.08, -.142), a(-.03, -.152), a(-.125, -.09)])}" fill="${T.f}" stroke="${E.ink}" stroke-width="${f1(lw * .7)}"/><path d="${path([a(-.14, .035, 1), a(-.085, .092), a(-.005, .113), a(.075, .09), a(.142, .025, 1), a(.115, .11), a(.02, .155), a(-.09, .13)])}" fill="${T.f}" stroke="${E.ink}" stroke-width="${f1(lw * .7)}"/>`;
      g += [[-.1, -.075, -.115, -.105], [-.05, -.098, -.06, -.13], [.01, -.098, .015, -.135], [.07, -.082, .088, -.116], [-.07, .108, -.082, .132], [-.01, .121, -.012, .145], [.05, .112, .062, .136], [.1, .078, .118, .096]].map(([u, v, u2, v2]) => ln([a(u, v), a((u + u2) / 2 + .004, (v + v2) / 2), a(u2, v2)], .36)).join("") + ln([a(-.07, -.118), a(0, -.133), a(.07, -.112)], .26, T.l);
    } return g; };
  s += eye(1) + eye(-1);
  if (dk > .2 && dk < 1) s += both((c) => eOn(c) ? (() => { const e = eyeAt(c), w = eW(c), a = (u, v) => [e[0] + own(c) * u * w * k, e[1] + v * k]; return fill([a(-.1, -.182), a(-.02, -.215), a(.08, -.2), a(.15, -.14), a(.08, -.185), a(-.02, -.2)], mix(T.s, E.moonRim, .6 * (1 - dk) + .15), .8); })() : "");
  const skullS = union([path(skull)], { w: lw, f: T.f, s: T.s, rim, rimW: lw * 1.05, lamp, lampW: lw * .9, lit: [-(rim?.side ?? -1) * lw * .5, lw * 2], inside: s });
  // the sign: what is left in the dark
  const sign = () => { let g = ""; const c0 = own(-1) < 0 ? -1 : 1; if (eOn(c0)) { const e = eyeAt(c0), r = k * lerp(.0125, .017, dk), [x, y] = at.red ?? [e[0] + (clamp(look[0], -1, 1) * .058 - .006) * eW(c0) * k, e[1] + (clamp(look[1], -1, 1) * .05 + .004) * k]; at.red = [x, y]; g += `<path d="${path([[x - r, y + r * .1], [x - r * .2, y - r], [x + r, y - r * .25], [x + r * .6, y + r * .8], [x - r * .5, y + r * .85]])}" fill="${E.red}"/><path d="M${f1(x - r * .35)} ${f1(y - r * .3)}h${f1(r * .5)}" stroke="${E.redGlow}" stroke-width="${f1(r * .45)}" stroke-linecap="round"/>`; }
    if (eOn(-c0) && dk > .3) { const e = eyeAt(-c0), w = eW(-c0), R = .094 * k, a = clamp((dk - .3) / .5) * lerp(.35, 1, glint), l = R * lerp(.35, 1.0, glint), sx0 = e[0] - .5 * R * w, sy0 = e[1] - .45 * R; at.coinEye = e; g += `<g opacity="${f1(a)}"><path d="M${f1(e[0] - R * .92 * w)} ${f1(e[1] + .1 * R)}Q${f1(e[0] - R * .85 * w)} ${f1(e[1] - R * .8)} ${f1(e[0] + R * .1 * w)} ${f1(e[1] - R * .85)}Q${f1(e[0] - R * .55 * w)} ${f1(e[1] - R * .6)} ${f1(e[0] - R * .92 * w)} ${f1(e[1] + .1 * R)}Z" fill="${M.silver}"/><path d="M${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const an = i / 8 * 6.2832 + .2, q = i % 2 ? l * .1 : i % 4 ? l * .5 : l; return `${f1(sx0 + Math.cos(an) * q)} ${f1(sy0 + Math.sin(an) * q)}`; }).join("L")}Z" fill="${E.glint}"/></g>`; } return g; };
  if (dk >= .995) return { back: "", front: sign(), at };
  const near = ay > 20, body = (near ? bag(1) : "") + jawBack + (near ? "" : bag(1)) + bag(-1) + holeS + teeth + jawFront + (ct >= .5 && ct < 1 ? coinS : "") + skullS + earFront, vis = clamp((1 - dk) / .15);
  logHead({ owner: "toy", head: [X, Y], headH: k, headW: k, jaw: P(0, .33, -.1), neckTop: P(0, .29, -.16), neckBase: o.neckBase ?? P(0, .55, -.3), view: ay < 20 ? "front" : ay < 65 ? "three" : "side", creature: true });
  const wrap = (x) => (vis < 1 ? `<g opacity="${f1(vis)}">${x}</g>` : x);
  return { back: wrap(earsBack), front: defs + wrap(body) + sign(), at };
}

// ================================================================ the crouch
const at2 = (st) => { const k = st.k ?? 430, X = st.x ?? 536, Y = st.y ?? 800; return { k, X, Y, g: (u, v) => [X + u * k, Y + v * k] }; };
// everything behind the head: hump with its scales, spine, shoulders, ribs, legs, cloth, string
function trunk(st, legs) {
  const { k, X, Y, g } = at2(st), t = st.t ?? 0, coat = st.coat ?? .55, seed = st.seed ?? 1, lw = st.lw ?? TK.lwOf(k), rim = st.rim === undefined ? TK.RIM : st.rim, lamp = st.lamp === undefined ? { ...TK.LAMP, a: .55 } : st.lamp, base = { k, rim, lamp, dark: st.bodyDark ?? Math.max(.3, st.dark ?? 0), flat: st.flat, t }, T = tones(base), dk = clamp(base.dark ?? 0), at = {}, X2 = mix(T.s, NIGHT, .5);
  const kn = Array.isArray(st.knees) ? st.knees : [st.knees ?? 0, st.knees ?? 0], q = k / 430, ky = Math.max(330, Y - 460 * q), KL = st.kneeL ?? [Math.max(100, X - 424 * q), ky], KR = st.kneeR ?? [Math.min(980, X + 432 * q), ky];
  const kL = [KL[0], KL[1] - 40 * sm(kn[0])], kR = [KR[0], KR[1] - 40 * sm(kn[1])], FL = st.footL ?? [Math.max(150, X - .82 * k), Y + .56 * k], FR = st.footR ?? [Math.min(930, X + .84 * k), Y + .56 * k];
  let leg = "";
  if (legs) [[-1, kL, FL, "L"], [1, kR, FR, "R"]].forEach(([s, K, F, n]) => {
    const hip = g(s * .4, -.48), foot = st.feet === false || st.flat ? "" : TK.claw("rest", { ...base, x: F[0], y: F[1], ang: 90, side: -s, size: .92, joined: true, log: false, lamp: null, stub: 1.2, owner: "toyfoot." + n }).svg;
    leg += TK.limb([hip, K, F], [.2 * k, .225 * k, .13 * k], { ...base, coat, coins: 4, crust: 2, out: s < 0 ? 1 : -1, bow: [s * .035, s * -.04], seed: seed * 5 + (s > 0 ? 3 : 1), far: false, lamp: null }).svg + foot; at["knee" + n] = K; at["foot" + n] = F;
    logLeg({ owner: "toy." + n, fig: "toy", hip, knee: K, ankle: F, toe: [F[0], F[1] + .3 * k], k: 1, headH: k, creature: true, fwd: [0, 0], planted: false, pelvis: g(0, 0) });
  });
  if (st.flat) { const p = (Q) => `<path d="${path(Q)}" fill="${st.flat}"/>`; return { svg: leg + p(HUMP.map(([u, v]) => g(u, v))) + p(CHEST.map(([u, v]) => g(u, v))) + [-1, 1].map((s) => p(SHO.map(([u, v]) => g(s * u, v)))).join(""), at }; }
  // the starved chest and belly in the dark under the jaw
  const ribs = [0, 1, 2, 3, 4].map((i) => [-1, 1].map((s) => taperLine([g(s * .05, .62 + i * .1), g(s * (.2 - i * .015), .57 + i * .1), g(s * (.33 - i * .03), .66 + i * .095)], lw * .6)).join("")).join("") + [0, 1, 2].map((i) => `<path d="${path([g(-.24, .66 + i * .1), g(-.1, .615 + i * .1), g(-.12, .645 + i * .1), g(-.23, .69 + i * .1)])}" fill="${T.f}" opacity=".5"/><path d="${path([g(.24, .66 + i * .1), g(.1, .615 + i * .1), g(.12, .645 + i * .1), g(.23, .69 + i * .1)])}" fill="${T.f}" opacity=".5"/>`).join("");
  const chest = TK.hide((st.wide ? [[-.42, -.1], [-.55, .4], [-.52, 1], [-.5, 2.6], [0, 2.65], [.5, 2.6], [.52, 1], [.55, .4], [.42, -.1]] : CHEST).map(([u, v]) => g(u, v)), { ...base, dark: Math.max(dk, st.wide ? .8 : .66), rim: null, lamp: { side: 0, a: .3 }, inside: ribs });
  let cloth = "";
  if (st.cloth !== false) { const sw = Math.sin(t * .9) * .008, c = [[-.27, 1.02], [-.1, 1.06], [.1, 1.055], [.27, 1.01], [.26, 1.13], [.2 + sw, 1.27], [.17 + sw, 1.44, 1], [.12 + sw, 1.3, 1], [.075 + sw, 1.37, 1], [.05 + sw, 1.52, 1], [-.01 + sw, 1.36, 1], [-.07 + sw, 1.47, 1], [-.12 + sw, 1.29, 1], [-.17 + sw, 1.36, 1], [-.23, 1.16]].map(([u, v, h]) => (h ? [...g(u, v), 1] : g(u, v)));
    cloth = TK.batik(c, k, { ...base, dark: Math.max(dk, .3), lines: [[g(-.12, 1.07), g(-.1, 1.18), g(-.09, 1.3)], [g(.02, 1.07), g(.03, 1.2), g(.02, 1.33)], [g(.15, 1.06), g(.15, 1.16), g(.13, 1.27)]] }) + TK.batik([[-.3, .98], [-.1, 1.03], [.1, 1.025], [.3, .97], [.29, 1.06], [.1, 1.11], [-.1, 1.115], [-.29, 1.07]].map(([u, v]) => g(u, v)), k, { ...base, dark: Math.max(dk, .3) }); }
  // the hump: scales that follow it to both sides, spine knobs down the middle
  const H = HUMP.map(([u, v, c]) => (c ? [...g(u, v), 1] : g(u, v))), rows = [[-.86, .03], [-.555, .03], [-.68, .037], [-.61, .043], [-.79, .034], [-.5, .046], [-.4, .05]].sort((a, b) => a[0] - b[0]);
  const hl = []; for (const s of [-1, 1]) for (const [u, v0, v1] of [[.09, -.82, -.42], [.22, -.79, -.42], [.36, -.7, -.42], [.48, -.6, -.44]]) hl.push([g(s * u * .55, v0), g(s * u, lerp(v0, v1, .45)), g(s * u * 1.12, v1)]);
  const hump = TK.hide(H, { ...base, coat, seed: seed * 3 + 2, coinR: .05 * k, gap: 1.1, flow: (x, y) => 90 + clamp((X - x) / k, -.5, .5) * 80, cull: (x, y) => (Math.abs(x - X) < .055 * k || (y - Y) / k > -.3 ? 0 : 1 - .25 * Math.abs(x - X) / (.6 * k)), lines: hl, crust: [[...g(-.4, -.45), .035 * k], [...g(.36, -.5), .03 * k], [...g(.12, -.8), .022 * k], [...g(-.18, -.78), .02 * k], [...g(.5, -.4), .03 * k]],
    shades: [[g(-.7, -.36), g(-.4, -.46), g(-.15, -.42), g(.15, -.42), g(.4, -.46), g(.7, -.36), g(.6, -.1), g(-.6, -.1)], [g(-.045, -.83), g(-.075, -.6), g(-.06, -.4), g(.06, -.4), g(.075, -.6), g(.045, -.83)]], spine: rows.map(([v, r]) => [...g(.004 * Math.sin(v * 40), v), r * k]) });
  at.humpTop = g(0, -.86);
  // thin shoulders, scales as caps; a dark gap parts them from the head
  const sho = [-1, 1].map((s) => TK.hide(SHO.map(([u, v]) => g(s * u, v)), { ...base, coat: Math.min(1, coat + .22), seed: seed * 7 + (s > 0 ? 5 : 4), coinR: .062 * k, flow: () => 90 + s * -28, cull: (x, y) => { const u = Math.abs(x - X) / k, v = (y - Y) / k; return u < .46 ? 0 : clamp(1.25 - Math.abs(v + .12) * 1.6); }, lines: [[g(s * .4, -.36), g(s * .5, -.3), g(s * .57, -.18)], [g(s * .4, -.24), g(s * .47, -.12), g(s * .5, .04)], [g(s * .43, -.3), g(s * .52, -.2), g(s * .55, -.04)]], shades: [[g(s * .3, -.4), g(s * .44, -.3), g(s * .5, -.05), g(s * .5, .3), g(s * .3, .3)]], crust: [[...g(s * .6, .16), .03 * k]] })).join("");
  let str = "";
  if (st.string !== false && dk < .9) { const sw = Math.sin(t * 1.1) * .01, w = .03 * k, o = { dark: Math.max(dk, .22) }; str = TK.string([g(-.42, .12), g(-.36, .32), g(-.2, .5), g(0, .57), g(.2, .5), g(.36, .32), g(.42, .12)], w, o) + TK.string([g(-.33, .37), g(-.37, .47), g(-.35, .58), g(-.39 + sw, .7), g(-.37 + sw * 2, .8)], w * .92, o); }
  return { svg: leg + chest + cloth + hump + sho + str, at };
}
const HUMP = [[0, -.9, 1], [-.045, -.855, 1], [-.12, -.84], [-.27, -.785], [-.41, -.69], [-.51, -.56], [-.565, -.42], [-.6, -.25], [-.56, .1], [-.3, .3], [.3, .3], [.56, .1], [.6, -.25], [.57, -.42], [.515, -.56], [.415, -.69], [.275, -.785], [.12, -.84], [.045, -.855, 1]];
const CHEST = [[-.42, -.1], [-.46, .3], [-.38, .62], [-.29, .95], [-.31, 1.12], [-.2, 1.24], [0, 1.27], [.2, 1.24], [.31, 1.12], [.29, .95], [.38, .62], [.46, .3], [.42, -.1]];
const SHO = [[.32, -.36], [.42, -.415], [.55, -.4], [.655, -.3], [.715, -.13], [.725, .05], [.69, .2], [.6, .27], [.48, .22], [.4, .05], [.36, -.16]];
const armOf = (st, s, A, tr) => { if (!A) return null; const { k, g } = at2(st), sh = g(s * .6, -.12), dk = Math.max(.1, st.dark ?? 0), lw = TK.lwOf(k) * .85;
  const R = TK.reach({ from: sh, to: A.to, pose: A.hand ?? "open", poseTo: A.poseTo, u: A.u, bend: -s * clamp((A.to[1] - sh[1]) / (.3 * k), -1, 1) * (A.elbow ?? .8), elbow: A.elbowAt, k, ang: A.turn ?? (s < 0 ? 0 : 180), side: A.side ?? (s < 0 ? 1 : -1), size: A.size ?? 1, len: A.len ?? 1.66, coat: st.coat ?? .55, coins: 7, crust: 2, out: s < 0 ? 1 : -1, seed: (st.seed ?? 1) * 11 + (s > 0 ? 6 : 2), lw, rim: st.rim, lamp: st.lamp === undefined ? { ...TK.LAMP, a: .8 } : st.lamp, dark: dk, flat: st.flat, owner: "toy." + (s < 0 ? "L" : "R"), widths: [.27 * k, .19 * k, .115 * k], holds: A.holds, touch: A.touch });
  // the scales of the shoulder run on over the root of the arm: no seam
  let cap = ""; if (!st.flat && (st.dark ?? 0) < .9) { const u = [R.joint[0] - sh[0], R.joint[1] - sh[1]], l = Math.hypot(...u) || 1, x = [u[0] / l, u[1] / l], y = [-x[1] * s, x[0] * s], a0 = Math.atan2(x[1], x[0]) / D; [[-.02, -.1, .055, 1], [.2, .055, .046, 0], [.13, -.085, .05, 2], [.1, .035, .058, 0], [.015, .1, .055, 1], [.03, -.02, .06, 3], [-.075, .045, .06, 0], [-.1, -.07, .058, 1], [-.15, .01, .056, 0]].forEach(([p, q, r, v]) => { cap += grown(sh[0] + (x[0] * p + y[0] * q) * k, sh[1] + (x[1] * p + y[1] * q) * k, r * k, { ang: a0 - 90, sy: .84, v }); }); }
  return { ...R, arm: R.arm + cap, sh }; };
// one set of coins for the whole body; the parts come back as separate strings, the defs lead the first one that is drawn
export function toyolFront(st = {}) {
  const dk = st.dark ?? 0, [d1, tr] = TK.shareCoins(() => trunk(st, st.legs !== false), st.bodyDark ?? Math.max(.3, dk)), H = toyolHead(st), [d2, [L, R]] = TK.shareCoins(() => [armOf(st, -1, st.armL), armOf(st, 1, st.armR)], Math.max(.1, dk)), at = { ...tr.at, ...H.at }; let ab = "", af = "", under = "", over = "";
  [[L, st.armL, "L"], [R, st.armR, "R"]].forEach(([q, A, n]) => { if (!q) return; if (A.behind) ab += q.arm; else af += q.arm; under += q.hand.under; over += q.hand.over; at["shoulder" + n] = q.sh; at["elbow" + n] = q.joint; at["hand" + n] = q.hand.at; });
  const head = H.back + H.front, back = (st.flat ? "" : d1 + d2) + tr.svg;
  return { back, armsBehind: ab, head, armsFront: af, under, over, svg: back + ab + head + af + under + over, at };
}
export function toyolFace(st = {}) {
  const { k, g } = at2(st), dk = Math.max(.3, st.dark ?? 0), [d, [tr, arms]] = TK.shareCoins(() => [trunk({ ...st, cloth: false, wide: true }, false), [-1, 1].map((s) => TK.limb([g(s * .62, -.1), g(s * .83, .72), g(s * .56, 2.7)], [.27 * k, .19 * k, .13 * k], { k, coat: st.coat ?? .55, coins: 7, crust: 2, out: -s, seed: 5 + s, dark: Math.min(1, dk + .12), rim: st.rim, lamp: st.lamp, bow: [.02 * s, 0], flat: st.flat }).svg).join("")], dk), H = toyolHead(st), head = H.back + H.front, back = d + tr.svg + arms;
  return { back, head, svg: back + head, at: { ...tr.at, ...H.at } };
}
export function toyolHand(st = {}) {
  const h = st.h ?? 760, k = h / .66, c = clamp(st.count ?? 0, 0, 4), n = Math.ceil(c), bl = clamp(st.black ?? .8), gold = st.gold === null ? null : { side: 1, a: 1, col: E.rim, ...(st.gold ?? {}) }, x = st.x ?? 470, y = st.y ?? 1300, ang = st.ang ?? -90, o = { x, y, k, ang, side: st.side ?? 1, dark: bl * .8, rim: gold, lamp: null, lw: 9, owner: "toy.R" };
  const C = TK.claw("count" + n, { ...o, u: n ? c - (n - 1) : 1, fdir: ang, joined: true }), W = st.arm ?? [x - 40, y + 900], arm = TK.limb([W, [x, y]], [.15 * k, .105 * k], { ...o, coat: .7, coins: 5, crust: 2, seed: 4, out: 1, lw: 9 }).svg;
  logArm({ owner: "toy.R", shoulder: W, wrist: [x, y], elbow: null, headH: k, headW: k, side: true, creature: true, edge: true, glove: [x, y] });
  return { svg: arm + C.svg, at: C.at };
}
