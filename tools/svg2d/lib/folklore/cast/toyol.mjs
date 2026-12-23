// The Toyol from the front (A1, 23 Dec 2026): its HEAD at any yaw, the crouch, the big face, the counting hand. Truth: crop-head, crop-body, key-i1-v2, key-I4-v1, key-i7-mirrored. Parts: toyol-kit.mjs.
// ============================== USAGE ==============================
//   import * as T from "./toyol.mjs";   colours from TY.M: TY.resetIds(); TY.mood(...) FIRST. Screen px. k = its head's WIDTH in px (without ears). x, y = the point between its eyes at yaw 0 (the axis it turns on).
//   toyolHead(o) -> { back, front, at }     back = what hangs behind the head (ears; over the body), front = everything else; draw front right after back.
//        o = { x, y, k, yaw (+ faces screen right; -88..88, every value is drawn, snap over 4 f), pitch 0..25 (down), look: [lx, ly] -1..1 (the red point),
//              jaw 0..1 (0 = a straight slit, 1 = crop-head: chin 1.26 k under the eyes; TWO FINGERS open = .12), chinY (instead of jaw: the chin at this screen y; BED frame 0 end: 1130),
//              coins 0 | 1 | 2 (they stand between the lower needles), coinUp 0..1 (comes up from behind them), coinTip 0..1 (tips over the lip; from 1 on you draw it: at.coins), glint 0..1 (light on the coin eye and the coins),
//              cheek -1..1 (the coin bags swing), spit 0..1 (length of the thread), spitSway px, dark 0..1 (1 = ONLY the red point and the silver glint; .5 the moon finds needles and brow), t (ears hang by chain()),
//              ears 0..1 + ceil: y (stand up and bend along a roof at y), ear: false (none), yawAt: (t) => yaw (lets the ears swing after a snap), rim, lamp (kit), seed, flat: "#hex" (bare silhouette) }
//        at = { eyeL, eyeR (screen left / right), red, coinEye, mouth, lip (middle of the lower lip), chin, crown, neck (where the throat goes into the body), jaw, coins: [{ x, y, r, turn, tilt, ang }], earL, earR }
//        ITS RIGHT EYE is black with the red point = screen LEFT when it faces us; the other one is the coin, at every yaw. Never mirror a head: pass yaw.
//   jawFor(chinY, y, k) -> the jaw that puts the chin there
//   toyolFront(st) -> { back, armsBehind, head, armsFront, under, over, svg, at }     THE CROUCH (BED, TENT, WALL's hand). Order: back, armsBehind, head, armsFront, under, [the foot], over.
//        st = { x, y, k, coat 0..1, knees 0..1 | [l, r] (they rise 40 px alone; the head never moves), kneeL, kneeR [x, y] (default TP BED), footL, footR (the ankles, in shadow), ears 0..1, ceil, t, ...every head option,
//               armL, armR: { to: [x, y] (the hand's GRIP), hand: pose, u, poseTo, turn: deg the hand works toward, side, elbow -1..1 (1 = far out), behind: true (arm behind the head), size } | null, legs: false, cloth: false, string: false }
//        armL / armR = SCREEN left / right.   at = { ...head.at, shoulderL, shoulderR, handL, handR (claw().at), kneeL, kneeR, humpTop }
//   toyolFace(st) -> { back, head, svg, at }     FACE, PILLOW: head + bags + shoulders + hump, no arms, no legs; same st.
//   toyolHand(st) -> { svg, at }     HAND: st = { x, y (wrist), h (px, wrist to the tips), count 0..4 (2.4 = the third finger is .4 open), ang -90, black 0..1 (1 = against the flame), gold: { side, a } , arm: [x, y] (where the forearm leaves the frame) }
// Pure functions of their arguments; hash seeds only.
import * as TY from "../../legend-toy-look.mjs";
import * as TP from "../../legend-toy-plan.mjs";
import * as TK from "./toyol-kit.mjs";
import { logHead, logLeg } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp, mix } = TY, { path, sample, tubePts, f1, taperLine, tones, union, grown, coinDefs, crust, sm, D } = TK;
const NIGHT = "#0b0d14";
const key = (v, X, Y) => { let i = 1; while (i < X.length - 1 && v > X[i]) i++; return lerp(Y[i - 1], Y[i], clamp((v - X[i - 1]) / (X[i] - X[i - 1]))); };

// ================================================================ the head
// units: HW. x' = the outline as seen at yaw 0 / 45 / 88 facing right (near side = left); y down; z only for the nod. 14 points crown -> near side -> lip, then the far side back up.
const SK = [
  [[0, -.385], [-.02, -.39], [-.03, -.385], 0], [[-.13, -.375], [-.17, -.375], [-.17, -.37], 0], [[-.25, -.325], [-.31, -.32], [-.31, -.31], 0], [[-.335, -.262], [-.405, -.225], [-.405, -.215], .02],
  [[-.425, -.215], [-.455, -.125], [-.445, -.11], .06], [[-.487, -.115], [-.475, -.02], [-.45, -.005], .1], [[-.482, .015], [-.467, .075], [-.43, .085], .1], [[-.505, .125], [-.45, .16], [-.385, .165], .1],
  [[-.478, .212], [-.395, .235], [-.295, .232], .1], [[-.385, .258], [-.27, .278], [-.15, .282], .12], [[-.297, .335], [-.15, .345], [.04, .338], .12], [[-.25, .343], [-.09, .352], [.1, .346], .14], [[-.13, .312], [.14, .318], [.3, .32], .32],
  [[0, .3], [.297, .298], [.412, .292], .42],
  [[.13, .312], [.345, .288], [.432, .268], .34], [[.25, .343], [.366, .268], [.438, .247], .2], [[.297, .335], [.38, .246], [.438, .226], .16], [[.385, .258], [.392, .212], [.431, .197], .14], [[.478, .212], [.413, .16], [.42, .165], .1], [[.505, .125], [.425, .1], [.404, .118], .1],
  [[.482, .015], [.408, .02], [.365, .04], .1], [[.487, -.115], [.427, -.09], [.348, -.05], .1], [[.425, -.215], [.4, -.19], [.332, -.16], .06], [[.335, -.262], [.32, -.262], [.262, -.25], .02], [[.25, -.325], [.21, -.335], [.18, -.32], 0], [[.13, -.375], [.1, -.378], [.08, -.37], 0]];
const RIM0 = .328, RIM1 = 1.112, CHIN = .15;
export const jawFor = (chinY, y, k) => clamp(((chinY - y) / k - CHIN - RIM0) / (RIM1 - RIM0));
export function toyolHead(o = {}) {
  const k = o.k ?? 430, X = o.x ?? 540, Y = o.y ?? 800, yaw = clamp(o.yaw ?? 0, -89, 89), sg = yaw < 0 ? -1 : 1, ay = Math.abs(yaw), C = Math.cos(ay * D), S = Math.sin(ay * D), pt = clamp(o.pitch ?? 0, -10, 30) * D, Cp = Math.cos(pt), Sp = Math.sin(pt);
  const jaw = clamp(o.chinY !== undefined ? jawFor(o.chinY, Y, k) : o.jaw ?? 0), dk = clamp(o.dark ?? 0), glint = clamp(o.glint ?? .5), seed = o.seed ?? 1, lw = o.lw ?? TK.lwOf(k), big = clamp((k - 400) / 350), rim = o.rim === undefined ? TK.RIM : o.rim, lamp = o.lamp === undefined ? TK.LAMP : o.lamp;
  const T = tones(o), nt = (c, a = 1) => mix(c, NIGHT, dk * a), look = o.look ?? [0, 0], cheek = o.cheek ?? 0, t = o.t ?? 0;
  const P = (x, y, z = 0) => [X + sg * (x * C + z * S) * k, Y + (y * Cp + z * Sp) * k], dep = (x, z) => z * C - x * S;                       // canonical: the near side is x < 0
  const ln = (pts, w = .5, c) => taperLine(pts, lw * w, c ? { col: c } : {}), fill = (pts, c, a) => `<path d="${path(pts)}" fill="${c}"${a ? ` opacity="${a}"` : ""}/>`;
  const zf = (x, y) => .42 * (1 - (x / .54) ** 2) * (y < 0 ? 1 - .7 * (y / .4) ** 2 : 1);
  const both = (f) => [-1, 1].map((c) => f(c)).join("");                       // c = -1 near, 1 far; the side it is on for ITS face: own(c)
  const own = (c) => c * sg, on = (c, pts) => pts.map(([x, y, z]) => [c * x, y, z ?? zf(x, y)]), seen = (Q) => Q.reduce((a, p) => a + dep(p[0], p[2]), 0) / Q.length > .03;
  const L3 = (c, pts, w, col) => { const Q = on(c, pts); return seen(Q) ? ln(Q.map((p) => P(...p)), w, col) : ""; }, F3 = (c, pts, col, a) => { const Q = on(c, pts); return seen(Q) ? fill(Q.map((p) => P(...p)), col, a) : ""; };
  const skull = SK.map(([a, b, c, z]) => { const q = ay < 45 ? [lerp(a[0], b[0], ay / 45), lerp(a[1], b[1], ay / 45)] : [lerp(b[0], c[0], (ay - 45) / 43), lerp(b[1], c[1], (ay - 45) / 43)]; return [X + sg * q[0] * k, Y + (q[1] * Cp + z * Sp) * k]; });

  // ---------------- the jaw: a drawer. [front x, profile x', y]; g 0..1 = from the mouth down to the rim
  const rimV = lerp(RIM0, RIM1, jaw), op = clamp((rimV - RIM0) / .3), gy = (g) => lerp(.3, rimV, g), by = (d) => rimV + d;
  const NE = [[-.4, -.3, .2], [-.36, -.21, gy(.14)], [-.305, -.12, gy(.4)], [-.235, -.03, gy(.66)], [-.18, .05, gy(.88)], [-.148, .1, by(.03)], [-.12, .145, by(.09)], [-.085, .2, by(.14)], [0, .27, by(CHIN)]];
  const FA = [[.085, .335, by(.137)], [.12, .366, by(.09)], [.148, .38, by(.03)], [.18, .3, gy(.88)], [.235, .19, gy(.66)], [.29, .13, gy(.4)], [.33, .11, gy(.14)], [.36, .16, .2]];
  const jawO = [...NE, ...FA].map((p) => P(p[0], p[2], p[1])), HE = [[.25, .1, gy(.02)], [.215, .1, gy(.2)], [.19, .115, gy(.45)], [.165, .17, gy(.7)], [.135, .245, gy(.88)], [.08, .325, by(-.012)]];
  const hole = [...HE.map(([x, z, y]) => P(-x, y, z)), P(0, by(.004), .352), ...[...HE].reverse().map(([x, z, y]) => P(x, y, z)), P(.12, .3, .33), P(0, .29, .4), P(-.12, .3, .33)];
  const low = (a, d = 0) => [.158 * Math.sin(1.35 * a) / .9757, rimV - op * .3 * Math.abs(a) ** 2.6 + d, .35 - .2 * a * a], upp = (a, d = 0) => [.24 * Math.sin(1.35 * a) / .9757, .312 + .036 * a * a + d, .13 + .27 * Math.cos(1.45 * a)];
  const lipB = [[-.15, .19, gy(.8) - .02], [-.125, .26, gy(.9)], [-.075, .335, by(.006)], [0, .362, by(.018)], [.075, .335, by(.006)], [.125, .26, gy(.9)], [.15, .19, gy(.8) - .02]];
  const lipF = [...lipB, FA[3], FA[2], FA[1], FA[0], NE[8], NE[7], NE[6], NE[5], NE[4]].map((p) => P(p[0], p[2], p[1]));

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
  function bagP(c) { const l = lerp(.8, 1, jaw), B = [[-.12, .0], [.05, .0], [.062, .12], [.075, .25], [.082, .36], [.055, .47], [-.005, .535], [-.075, .55], [-.13, .49], [-.15, .33], [-.14, .15]], w = lerp(1, .92, S); return [B.map(([u, v]) => bagAt(c, u * w, v * l))]; }
  function bagAt(c, u, v) { const r = P(c * .37, .2, -.02), a = cheek * 9 * D * sg * -1 * Math.min(1, v * 2.2), x = own(c) * u, y = v; return [r[0] + (x * Math.cos(a) - y * Math.sin(a)) * k, r[1] + (x * Math.sin(a) + y * Math.cos(a)) * k]; }
  const bag = (c) => { const [B] = bagP(c), l = lerp(.8, 1, jaw), g = (u, v) => bagAt(c, u, v * l); let s = "";
    s += fill([g(-.15, .1), g(-.07, .12), g(-.055, .3), g(-.075, .55), g(-.16, .56)], T.s, .8) + fill([g(.0, .2), g(.05, .22), g(.06, .38), g(.02, .48), g(-.03, .4)], T.l, .55);
    s += ln([g(.0, .03), g(-.03, .15), g(-.075, .3), g(-.1, .46)], .6) + ln([g(-.05, .03), g(-.085, .15), g(-.11, .32)], .5) + ln([g(.035, .06), g(.03, .16), g(.045, .24)], .42) + ln([g(-.09, .5), g(-.05, .52), g(.0, .495)], .45);
    // coins that press through: whole edges, and one that is only a bulge
    const co = [[.035, .27, .052, 78, .66, 0], [-.03, .235, .047, 100, .7, 1], [-.012, .375, .055, 62, .78, 2]];
    s += ln([g(.012, .16), g(-.02, .125), g(-.06, .15), g(-.055, .19)], .42) + ln([g(.03, .48), g(-.01, .455), g(-.05, .47), g(-.055, .505)], .45);
    if (dk < .9) co.forEach(([u, v, r, a, sq, vv]) => { const p = g(u, v); s += grown(p[0], p[1], r * k, { ang: own(c) > 0 ? a : 180 - a, sy: sq, v: vv === 2 ? 0 : vv }); });
    return union([path(B)], { w: lw * .9, f: T.f, s: T.s, rim, rimW: lw * .7, lamp, lampW: lw * .9, lit: [lw * .3, lw * 1.6], inside: s }); };

  // ---------------- teeth
  const needle = (b, dir, len, w, i, broken, sh = 0) => { const n = [-dir[1], dir[0]], q = (u, v, c) => { const p = [b[0] + dir[0] * u * len + n[0] * v * w, b[1] + dir[1] * u * len + n[1] * v * w]; return c ? [...p, 1] : p; }, bn = (hash(i, 3) - .5) * .7;
    const out = broken ? [q(-.05, -.5), q(.45, -.5), q(.86, -.42, 1), q(1, -.12, 1), q(.84, .1, 1), q(.93, .4, 1), q(.4, .52), q(-.05, .5)] : [q(-.05, -.5), q(.3, -.52), q(.7, -.3 + bn * .5), q(1, bn, 1), q(.68, .28 + bn * .5), q(.3, .5), q(-.05, .5)], c = nt(mix(M.tooth, M.toothD, sh), .5), d2 = nt(mix(M.toothD, M.gumD, sh * .6), .8);
    let s = `<path d="${path(out)}" fill="${c}" stroke="${E.ink}" stroke-width="${f1(lw * .62)}" stroke-linejoin="round"/>` + fill([q(0, .02), q(.4, .12), q(broken ? .85 : .9, bn), q(.66, .3 + bn * .4), q(.3, .44), q(0, .42)], d2, .8) + fill([q(-.02, -.42), q(.16, -.42), q(.12, 0), q(.18, .4), q(-.02, .42)], nt(M.toothD, .8), .75);
    if (big > .3) s += ln([q(.12, -.18), q(.4, -.12), q(.66, -.06 + bn * .4)], .22, d2) + (hash(i, 9) > .55 ? ln([q(.42, -.42), q(.5, -.1), q(.46, .1), q(.56, .3)], .24) : "");
    return s; };
  // [place on the arch, length, width, broken]; the list is for ITS face from its right (screen left at yaw 0) to its left
  const UP = [[-1, .05, .022], [-.86, .075, .026], [-.7, .145, .036], [-.53, .07, .022], [-.4, .105, .03], [-.19, .105, .048, 1], [.03, .06, .02], [.15, .082, .042, 1], [.36, .1, .03], [.53, .06, .022], [.68, .16, .036], [.85, .07, .024], [.98, .045, .02]];
  const LO = [[-1, .045, .03], [-.92, .055, .032], [-.8, .075, .03], [-.64, .115, .036], [-.43, .15, .038], [-.22, .075, .03, 1], [-.05, .05, .02], [.13, .09, .032], [.33, .055, .022], [.46, .14, .038], [.66, .1, .034], [.8, .07, .03], [.92, .055, .03], [1, .045, .028]];
  const row = (R, f, dn) => R.map(([a, l, w, br], i) => { const c = a * sg, p = f(c, dn > 0 ? .006 : .018), ph = 1.35 * c, d = Math.cos(ph) * C - Math.sin(ph) * S, b = P(...p), lean = dn > 0 ? 0 : clamp(a, -1, 1) * .22; return { d, i, s: needle(b, [Math.sin(lean) * Math.max(.2, C), dn * Math.cos(lean)], l * k * (dn > 0 ? 1 : lerp(.8, 1, op)), w * k * (.45 + .55 * Math.abs(d)), i + (dn > 0 ? 0 : 40), br, clamp(.45 - d * .6)) }; }).sort((p, q) => p.d - q.d);
  const gum = (f, dn) => { const N = 17, A = [], B = []; for (let i = 0; i < N; i++) { const a = -1.04 + 2.08 * i / (N - 1); A.push(P(...f(a, dn > 0 ? -.03 : .05))); B.push(P(...f(a, dn > 0 ? .024 + .014 * (i % 2) : .004 - .014 * (i % 2)))); } const m = B.map((p, i) => [lerp(p[0], A[i][0], .28), lerp(p[1], A[i][1], .28)]);
    return `<path d="${path([...A, ...B.reverse()])}" fill="${nt(M.gum)}" stroke="${E.ink}" stroke-width="${f1(lw * .6)}"/>` + `<path d="${path(m.slice(3, -3), false)}" fill="none" stroke="${nt(mix(M.gum, E.moonRim, .35))}" stroke-width="${f1(lw * .3)}" stroke-dasharray="${f1(k * .022)} ${f1(k * .03)}" stroke-linecap="round"/>`; };

  // ---------------- coins between the needles
  const nC = Math.round(o.coins ?? 0), cu = clamp(o.coinUp ?? 1), ct = clamp(o.coinTip ?? 0), r0 = .07 * k; at.coins = [];
  for (let i = 0; i < nC; i++) { const xx = nC > 1 ? (i ? .068 : -.066) : .03, p = P(xx, rimV + .075 - .125 * cu + sm(ct) * .06, lerp(.31, .42, ct)); at.coins.push({ x: p[0], y: p[1], r: r0 * (nC > 1 ? .9 : 1), turn: lerp(.16, .42, ct) + (i ? .03 : 0), tilt: (nC > 1 ? (i ? -9 : 11) : 12) + ct * 26, ang: 0 }); }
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
  if (sl > 4 && dk < .8) teeth += TK.spit(sx[0], sx[1], sl, k * .0085, { sway: o.spitSway ?? 0 }) + (jaw > .25 ? TK.spit(s2[0], s2[1], sl * .45, k * .005, { sway: (o.spitSway ?? 0) * .6, drop: .7 }) : "");
  const q3 = (x, z, d) => P(x, by(d), z), lipIn = fill([q3(-.12, .27, .012), q3(-.06, .335, .03), q3(0, .35, .036), q3(.06, .345, .03), q3(.12, .36, .012), q3(.115, .37, .042), q3(.05, .355, .062), q3(-.05, .3, .062), q3(-.115, .2, .044)], nt(M.lip)) + ln([q3(-.13, .17, .05), q3(-.06, .28, .068), q3(.05, .345, .068), q3(.13, .375, .046)], .75) +
    fill([q3(-.07, .235, .088), q3(0, .3, .082), q3(.07, .345, .088), q3(.055, .33, .125), q3(-.05, .24, .128)], T.l, .7) + ln([q3(-.09, .2, .125), q3(-.075, .22, .1), q3(-.085, .19, .075)], .45) + ln([q3(.09, .35, .125), q3(.075, .35, .1), q3(.085, .36, .078)], .45) + ln([q3(-.03, .29, .118), q3(0, .3, .124), q3(.035, .33, .116)], .4) +
    [-.1, -.062, -.025, .018, .055, .092].map((x, i) => ln([q3(x, .345 - Math.abs(x), .02 + .004 * (i % 2)), q3(x * 1.04, .345 - Math.abs(x), .044 + .008 * (i % 3))], .36)).join("");
  const jawFront = union([path(lipF)], { w: lw, f: T.f, s: T.s, rim: null, lamp, lampW: lw * 1.2, lit: [0, 0], inside: lipIn });

  // ---------------- the skull
  let s = "";
  s += both((c) => F3(c, [[.54, -.1, .1], [.44, -.02, .12], [.43, .1, .12], [.36, .19, .14], [.24, .235, .2], [.26, .36, .12], [.4, .29, .1], [.54, .24, .1]], T.s, .9));      // under the cheekbone and the side of the face
  s += both((c) => F3(c, [[.09, -.2], [.125, -.06], [.12, .06], [.16, .16], [.115, .2], [.075, .1], [.055, -.04], [.05, -.17]], T.s, .55));                                  // the hollow between eye and muzzle
  s += fill([P(-.04, .0, .4), P(.04, .0, .4), P(.065, .08, .41), P(.12, .19, .38), P(.1, .255, .36), P(0, .262, .42), P(-.1, .255, .36), P(-.12, .19, .38), P(-.065, .08, .41)], T.l, .5);     // the flat muzzle in the lamp light
  s += both((c) => F3(c, [[.2, .255, .26], [.12, .245, .35], [.0, .238, .42], [.0, .262, .42], [.12, .272, .34], [.22, .302, .2]], T.l, .85));
  s += fill([P(-.16, -.3, .1), P(0, -.33, .1), P(.16, -.3, .1), P(.12, -.235, .22), P(0, -.215, .26), P(-.12, -.235, .22)], T.l, .28);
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
  // pores and warts: only where a big face asks for them
  if (big > .15) { let d1 = ""; for (let i = 0; i < Math.round(70 * big); i++) { const x = (hash(i, 31) - .5) * .86, y = -.3 + .54 * hash(i, 32), z = zf(x, y); if (Math.hypot(Math.abs(x) - .297, y) < .185 || dep(x * sg, z) < .08) continue; const p = P(x * sg, y, z), r = k * (.0022 + .0034 * hash(i, 33)); d1 += `M${f1(p[0] - r)} ${f1(p[1])}q${f1(r)} ${f1(r * 1.3)} ${f1(2 * r)} 0`; } s += `<path d="${d1}" fill="none" stroke="${T.s}" stroke-width="${f1(lw * .34)}" stroke-linecap="round"/>`; }

  // ---------------- the eyes
  const eye = (c) => { if (!eOn(c)) return ""; const e = eyeAt(c), w = eW(c), sd = own(c), a = (u, v, f) => { const q = [e[0] + sd * u * w * k, e[1] + v * k]; return f ? [...q, 1] : q; }, ring = (r, q = 1, du = 0, dv = 0) => [[-1, .1], [-.78, -.62], [-.12, -1], [.62, -.8], [1, -.06], [.76, .66], [.08, 1], [-.66, .74]].map(([u, v]) => a(u * r + du, v * r * q + dv)); let g = "";
    // the round mound over the eye, lit; the socket; heavy skin that hangs under it
    g += fill([a(-.13, -.135), a(-.04, -.2), a(.08, -.196), a(.165, -.12), a(.19, -.02), a(.155, -.07), a(.09, -.142), a(-.02, -.162)], T.l, .7) + fill(ring(.163, 1, 0, .012), T.s) + ln([a(-.15, -.055), a(-.09, -.135), a(.01, -.166), a(.11, -.132), a(.17, -.03)], .85) + ln([a(-.105, -.175), a(-.02, -.212), a(.075, -.205), a(.14, -.165)], .42);
    g += fill([a(-.13, .11), a(-.02, .17), a(.1, .135), a(.16, .05), a(.165, .1), a(.09, .19), a(-.03, .205), a(-.12, .15)], T.l, .55) + ln([a(-.15, .06), a(-.1, .135), a(0, .17), a(.1, .14), a(.165, .05)], .75) + ln([a(-.125, .15), a(-.05, .2), a(.05, .203), a(.13, .155), a(.17, .1)], .6) + ln([a(-.07, .235), a(.0, .245), a(.08, .225), a(.13, .19)], .45) + ln([a(.155, -.01), a(.18, .01), a(.2, .045)], .4) + ln([a(.16, .03), a(.182, .06), a(.192, .09)], .34) + ln([a(-.16, .0), a(-.178, .03), a(-.182, .075)], .4);
    if (kind(c) === "red") {
      const lid = nt(mix(M.ear, "#a04c44", .35)), bl = nt(E.black, 0), px = clamp(look[0], -1, 1) * .058 + .006 * sd, py = clamp(look[1], -1, 1) * .05 + .004, rp = [e[0] + px * w * k, e[1] + py * k]; at.red = rp;
      g += `<path d="${path([a(-.158, .058, 1), a(-.122, -.06), a(-.03, -.128), a(.075, -.115), a(.133, -.01), a(.1, .098), a(.005, .137), a(-.085, .11)])}" fill="${lid}" stroke="${E.ink}" stroke-width="${f1(lw * .8)}"/>` + `<path d="${path(ring(.12, 1.01))}" fill="${bl}" stroke="${E.ink}" stroke-width="${f1(lw * .5)}"/>`;
      g += fill([a(-.085, .055), a(-.02, .098), a(.06, .085), a(.1, .02), a(.075, .06), a(.01, .078)], mix(E.black, M.ear, .5 * (1 - dk)), .9) + fill([a(-.03, .072), a(.03, .076), a(.07, .045), a(.045, .083), a(0, .094)], mix(E.black, E.rim, .45 * (1 - dk)), .8);
      if (dk < .97) { const gl = [e[0] - .042 * w * k, e[1] - .055 * k], q = k * lerp(1, .5, dk); g += `<path d="${path([[gl[0] - .026 * q * w, gl[1] + .012 * q], [gl[0] - .012 * q * w, gl[1] - .014 * q], [gl[0] + .02 * q * w, gl[1] - .02 * q], [gl[0] + .024 * q * w, gl[1] - .003 * q], [gl[0] + .002 * q * w, gl[1] + .018 * q]])}" fill="${E.white}" opacity="${f1(1 - dk * .8)}"/><path d="${path([[gl[0] + .042 * q * w, gl[1] - .022 * q], [gl[0] + .052 * q * w, gl[1] - .028 * q], [gl[0] + .056 * q * w, gl[1] - .016 * q], [gl[0] + .046 * q * w, gl[1] - .012 * q]])}" fill="${E.white}" opacity="${f1(1 - dk * .8)}"/>`; }
      // the wet lower lid, the corner, one vein; the upper lid is slack, lower at the outside: tired, never angry
      g += ln([a(-.12, .068), a(-.06, .117), a(.02, .129), a(.09, .092)], .42, nt(mix(lid, E.glint, .55))) + fill([a(-.15, .055), a(-.128, .035), a(-.112, .058), a(-.128, .075)], nt("#a04c44")) + (big > .2 ? ln([a(.128, .03), a(.115, .05), a(.12, .07)], .28, nt("#8a3a40")) + ln([a(-.1, .098), a(-.085, .107), a(-.09, .12)], .28, nt("#8a3a40")) : "");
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
  const near = ay > 20, body = bag(1) + (near ? "" : bag(-1)) + jawBack + (near ? bag(-1) : "") + holeS + teeth + jawFront + (ct >= .5 && ct < 1 ? coinS : "") + skullS + earFront, vis = clamp((1 - dk) / .15);
  logHead({ owner: "toy", head: [X, Y], headH: k, headW: k, jaw: at.chin, neckTop: at.neck, neckBase: o.neckBase ?? at.neck, view: ay < 20 ? "front" : ay < 65 ? "three" : "side", creature: true });
  const wrap = (x) => (vis < 1 ? `<g opacity="${f1(vis)}">${x}</g>` : x);
  return { back: coinDefs() + wrap(earsBack), front: coinDefs() + wrap(body) + sign(), at };
}
