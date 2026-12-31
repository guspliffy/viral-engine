// La Sayona: THE FATHER (~38, handsome, tired), head + bodies, and the head engine the mother shares (A2, 22 Dec 2026). Typed off crop-I1-heads (profile), crop-I4-heads (three-quarter), key-I5, I7, I9.
// ============================== USAGE ==============================
//   import { himHead, himBody, himSit, HIM_EXPR, HIM_POSES, blinkAt } from "./say-him.mjs";      SY.resetIds(); SY.mood() first
//   himHead({ x, y (head centre), k (px crown..chin, hair included), yaw, pitch, roll, expr, look: [lx, ly], talk 0..1, blink 0..1, t, seed, sweat 0..1, tear 0..1, rim: { side, col, a }, neckBase (= body.at.neck: headcheck then judges the real neck) }) -> { back, front, at }
//     yaw + = faces screen right: 0 front, 18 = crop-I4, 45, 82 = crop-I1, 130, 180 from behind; minus = mirrored; every angle between is drawn. pitch + = down (-20..25), in profile it tips the whole head.
//     roll + = tips clockwise. look: SCREEN directions, -1..1. In profile the nose tip is 0.42 hh in front of x, so the key-I1 framing is x 86, k 476.
//     expr: a name, or { from, to, u }, or { name, ...fields }: calm charm lie sweat startled fear shame plead relief love broken blank
//     talk opens the mouth (small, open, round), the corners keep the expression. blink: blinkAt(t, seed) = uneven seeded blinks. sweat: drops at the near temple, they run down with t.
//   himBody(pose, st) -> { back, front, hands, at }         see the block above himBody
//   himNeck(F, headCentre, front) = the bare neck alone (proof sheets).   himSit(pose, st, headOpts) -> { svg, h, b } = the whole man in the right order when nothing goes between (tests, wide shots)
//   draw: h.back, b.back, b.front, h.front, b.hands
// ===================================================================
import * as SY from "../../legend-say-look.mjs";
import { logHead } from "../../limbs.mjs";
import { path, sample, tubePts, tube, ink, shape, taperLine, f1, lw, arm, hand, handAt, attach, wristFor, limb } from "./say-hands.mjs";
const { M, E, clamp, lerp, mix, hash } = SY, D = Math.PI / 180;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------- the key drawings (hh; origin = head centre, crown -.5, chin .5), facing right, at these yaws
const YAWS = [0, 18, 45, 82, 130, 180];
// skin: 0 peak* 1 2 far temple 3 brow 4 bridge / far eye 5 nose tip / cheek 6 nose base* 7 upper lip 8 mouth 9 lower lip 10 chin front 11 chin 12-14 near jaw 15 under the ear 16 sideburn* 17 18 near temple* 19 20 valley*
export const HIM = {
  sex: "m",
  skin: [
    [[.09, -.335], [.2, -.29], [.285, -.22], [.315, -.07], [.32, .03], [.322, .12], [.32, .2], [.313, .265], [.296, .325], [.256, .388], [.165, .447], [0, .472], [-.165, .447], [-.256, .388], [-.303, .3], [-.317, .21], [-.322, .12], [-.318, -.07], [-.285, -.22], [-.17, -.285], [-.04, -.297]],
    [[.139, -.336], [.19, -.265], [.225, -.18], [.254, -.067], [.264, .03], [.275, .132], [.282, .205], [.279, .268], [.265, .332], [.222, .4], [.14, .453], [.015, .472], [-.125, .445], [-.216, .388], [-.274, .312], [-.303, .235], [-.314, .155], [-.323, -.087], [-.30, -.237], [-.17, -.30], [-.02, -.297]],
    [[.21, -.335], [.25, -.27], [.275, -.19], [.288, -.11], [.262, -.02], [.285, .09], [.29, .16], [.285, .225], [.275, .285], [.257, .35], [.214, .43], [.11, .476], [-.035, .452], [-.13, .395], [-.195, .322], [-.222, .245], [-.17, .12], [-.16, -.07], [-.12, -.2], [0, -.275], [.10, -.30]],
    [[.263, -.285], [.335, -.255], [.375, -.18], [.392, -.08], [.382, .025], [.432, .2], [.38, .232], [.374, .28], [.36, .31], [.366, .335], [.345, .425], [.305, .497], [.207, .489], [.123, .453], [.055, .4], [.02, .284], [.125, .063], [.135, -.017], [.178, -.09], [.236, -.18], [.255, -.24]],
    [[.30, -.24], [.33, -.2], [.355, -.14], [.365, -.06], [.352, .02], [.365, .11], [.36, .18], [.352, .24], [.345, .29], [.335, .33], [.305, .405], [.25, .455], [.19, .45], [.14, .42], [.105, .37], [.08, .26], [.19, .06], [.205, -.02], [.23, -.09], [.26, -.15], [.28, -.2]],
    [[.385, -.2], [.386, -.18], [.388, -.14], [.39, -.06], [.392, 0], [.39, .05], [.385, .08], [.38, .1], [.375, .12], [.37, .13], [.365, .14], [.36, .15], [.355, .14], [.358, .12], [.36, .1], [.362, .08], [.37, .04], [.38, -.02], [.38, -.08], [.38, -.14], [.38, -.18]]],
  cap: [
    [[-.02, -.51], [.1, -.495], [.2, -.445], [.275, -.40], [.35, -.315], [.375, -.18], [.35, .02], [.2, .1], [-.2, .15], [-.30, .12], [-.35, .02], [-.378, -.12], [-.375, -.22], [-.34, -.34], [-.26, -.43], [-.14, -.49]],
    [[0, -.508], [.09, -.475], [.157, -.41], [.232, -.385], [.293, -.318], [.315, -.2], [.30, -.05], [.1, .05], [-.2, .2], [-.335, .17], [-.435, .03], [-.476, -.11], [-.46, -.25], [-.396, -.367], [-.297, -.44], [-.143, -.498]],
    [[.03, -.508], [.15, -.485], [.225, -.435], [.285, -.405], [.335, -.335], [.345, -.25], [.30, -.17], [.05, 0], [-.15, .2], [-.265, .25], [-.38, .13], [-.46, -.05], [-.46, -.21], [-.405, -.36], [-.285, -.46], [-.13, -.505]],
    [[.014, -.5], [.09, -.49], [.152, -.462], [.27, -.475], [.385, -.42], [.432, -.31], [.385, -.205], [.2, .05], [-.03, .175], [-.155, .27], [-.325, .345], [-.422, .1], [-.475, -.12], [-.435, -.31], [-.31, -.44], [-.15, -.495]],
    [[0, -.505], [.1, -.495], [.18, -.465], [.28, -.43], [.365, -.35], [.39, -.25], [.36, -.16], [.24, .05], [.08, .2], [-.09, .29], [-.29, .315], [-.4, .08], [-.445, -.12], [-.405, -.31], [-.29, -.44], [-.15, -.49]],
    [[0, -.505], [.12, -.49], [.21, -.455], [.29, -.40], [.36, -.31], [.395, -.18], [.395, 0], [.325, .16], [.2, .3], [-.2, .3], [-.325, .16], [-.395, 0], [-.395, -.18], [-.36, -.31], [-.25, -.43], [-.13, -.49]]],
  notch: 2,
  // eyes: cx, cy, width, height, profile
  eyeN: [[-.15, -.03, .192, .105, 0], [-.157, -.036, .205, .107, 0], [-.005, -.034, .18, .104, 0], [.312, .012, .145, .112, 1], [.37, .0, .03, .08, 1], [.385, 0, .001, .001, 1]],
  eyeF: [[.15, -.03, .192, .105, 0], [.154, -.05, .182, .103, 0], [.207, -.039, .114, .098, 0], [.375, .0, .012, .06, .5], [.36, 0, .001, .001, 0], [.385, 0, .001, .001, 0]],
  nose: [[[.02, -.005], [.04, .08], [.055, .15], [.0, .183]], [[.022, -.045], [.053, .07], [.08, .15], [.036, .187]], [[.165, -.03], [.2, .07], [.247, .15], [.185, .195]], [[.35, .19], [.362, .197], [.366, .21], [.35, .218]], [[.36, .1], [.36, .12], [.36, .14], [.36, .15]], [[.385, .1], [.385, .12], [.385, .13], [.385, .14]]],
  mouth: [[0, .275, .12], [.032, .27, .122], [.135, .28, .098], [.3, .275, .07], [.345, .27, .004], [.38, .1, .001]],   // cx, cy, half width
  ear: [[-.335, .085, .034, .078], [-.348, .12, .053, .082], [-.225, .105, .067, .097], [.01, .05, .073, .12], [.13, .06, .064, .108], [.402, .05, .032, .088]],
  earF: [[.335, .085, .034, .078], [.297, .085, .032, .072], [.22, .08, .02, .056], [.1, .08, .02, .056], [-.3, .05, .028, .08], [-.402, .05, .032, .088]],
  beard: [[[-.30, .13], [-.255, .21], [-.175, .27], [-.1, .36], [0, .365], [.1, .36], [.175, .27], [.255, .21], [.30, .14]], [[-.285, .17], [-.235, .24], [-.14, .29], [-.07, .365], [.03, .37], [.12, .36], [.18, .29], [.235, .23], [.262, .185]], [[-.15, .16], [-.08, .25], [0, .30], [.05, .38], [.13, .385], [.2, .37], [.23, .31], [.262, .25], [.28, .2]], [[.11, .09], [.14, .18], [.2, .27], [.235, .36], [.29, .375], [.325, .375], [.345, .37], [.355, .35], [.362, .325]], [[.21, .1], [.23, .17], [.25, .25], [.27, .3], [.29, .32], [.31, .32], [.325, .31], [.335, .28], [.35, .24]], [[.37, .05], [.37, .06], [.37, .07], [.37, .08], [.37, .09], [.37, .1], [.37, .1], [.37, .1], [.375, .1]]],
  ribs: [   // the sheen of the combed hair: 4 points + half width
    { w: .036, k: [[[-.08, -.335], [-.17, -.365], [-.26, -.325], [-.325, -.22]], [[-.06, -.338], [-.18, -.388], [-.31, -.36], [-.40, -.27]], [[.08, -.335], [-.07, -.385], [-.23, -.35], [-.37, -.23]], [[.235, -.30], [.06, -.355], [-.106, -.31], [-.25, -.18]], [[.2, -.3], [.06, -.35], [-.1, -.3], [-.24, -.16]], [[.05, -.4], [-.08, -.3], [-.16, -.14], [-.18, .04]]] },
    { w: .02, k: [[[-.05, -.42], [-.14, -.44], [-.23, -.4], [-.3, -.31]], [[-.05, -.42], [-.16, -.45], [-.28, -.41], [-.38, -.33]], [[.05, -.42], [-.07, -.455], [-.22, -.42], [-.36, -.32]], [[.19, -.37], [.014, -.43], [-.154, -.385], [-.33, -.25]], [[.17, -.38], [0, -.43], [-.16, -.385], [-.32, -.24]], [[-.05, -.44], [-.2, -.34], [-.29, -.18], [-.31, 0]]] },
    { w: .015, k: [[[-.305, -.2], [-.33, -.15], [-.345, -.1], [-.345, -.04]], [[-.33, -.25], [-.37, -.2], [-.41, -.13], [-.42, -.05]], [[-.15, -.24], [-.24, -.21], [-.35, -.12], [-.43, .02]], [[.17, -.21], [0, -.185], [-.15, -.1], [-.27, .03]], [[.17, -.2], [.05, -.17], [-.08, -.06], [-.18, .08]], [[.1, -.3], [.04, -.2], [0, -.06], [-.01, .1]]] },
    { w: .02, k: [[[.06, -.46], [.1, -.43], [.11, -.39], [.09, -.35]], [[.0, -.465], [.04, -.435], [.045, -.39], [.02, -.34]], [[.15, -.45], [.2, -.425], [.215, -.38], [.2, -.34]], [[.24, -.44], [.33, -.395], [.362, -.32], [.35, -.26]], [[.26, -.4], [.32, -.35], [.33, -.29], [.31, -.24]], [[.2, -.4], [.28, -.28], [.31, -.14], [.3, 0]]] }],
  brow: { o: [-.098, -.058], m: [-.012, -.112], i: [.088, -.092], w: .038 }, irisR: .05, irisWarm: .55, lash: .026, lipW: .018, neck: [[0, .4], [-.03, .4], [-.08, .38], [-.09, .32], [-.03, .33], [0, .3]],
  // the skin between ear, nape and jaw: the top of the neck, it turns with the head (the body's neck goes on under it)
  nape: [[[-.17, .2], [-.19, .34], [0, .44], [.19, .34], [.17, .2]], [[-.2, .16], [-.2, .36], [-.02, .44], [.17, .36], [.17, .2]], [[-.24, .12], [-.205, .36], [-.06, .45], [.1, .41], [.12, .2]], [[-.1, .14], [-.12, .36], [-.06, .42], [.06, .43], [.17, .16]], [[-.1, .14], [-.12, .35], [-.06, .4], [.1, .4], [.22, .16]], [[-.19, .12], [-.19, .36], [0, .4], [.19, .36], [.19, .12]]],
};

// ---------- expressions: open = upper lid, low = lower lid pushed up, bi / bm / bo = brow inner / middle / outer lift (+ up), mo = mouth open, ms = smile, mw = mouth width, mr = round, teeth = a grin, lx / ly = look added, sk = one corner higher, pit = head pitch added
export const B0 = { open: 1, low: 0, bi: 0, bm: 0, bo: 0, mo: 0, ms: .15, mw: 1, mr: 0, teeth: 0, sk: 0, lx: 0, ly: 0, iris: 1, fold: 0, tear: 0, pit: 0 };
export const HIM_EXPR = {
  calm: {}, charm: { open: .84, low: .2, bi: .004, bm: .012, ms: 1, mw: 1.06, sk: .3, fold: 1 }, lie: { open: .8, low: .12, bi: .022, bm: .012, bo: -.004, ms: .78, mw: 1.1, sk: -.35, fold: .8, lx: -.75, ly: .1 },
  sweat: { open: .98, low: .1, bi: .07, bm: .012, bo: -.034, ms: .52, mw: 1.1, teeth: 1, sk: -.25, fold: .4 }, startled: { open: 1.22, low: -.1, bi: .042, bm: .05, bo: .03, ms: -.05, mo: .035, mw: .62, mr: .5, iris: .88 },
  fear: { open: 1.4, low: -.18, bi: .072, bm: .046, bo: .004, ms: -.35, mo: .105, mw: .66, mr: .55, iris: .76 }, shame: { open: .66, low: .04, bi: .04, bm: -.006, bo: -.03, ms: -.42, mw: .82, ly: .85, pit: 9 },
  plead: { open: 1.06, low: .06, bi: .07, bm: .008, bo: -.034, ms: -.2, mo: .028, mw: .78 }, relief: { open: .66, low: .1, bi: .038, bm: .006, bo: -.016, ms: .55, mo: .03, mw: .9, fold: .4 },
  love: { open: .76, low: .2, bi: .03, bm: .008, bo: -.012, ms: .72, mw: .95, fold: .5 }, broken: { open: .74, low: .16, bi: .066, bm: -.004, bo: -.04, ms: -.5, mo: .018, mw: .86, tear: .8, ly: .15 },
  blank: { open: 1.02, low: 0, bi: .012, bm: .002, bo: 0, ms: -.06, mw: .84, iris: .92 },
};
export const exOf = (T, e) => {
  if (!e) return { ...B0 }; if (typeof e === "string") { if (!T[e]) throw new Error(`say heads: no expr "${e}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[e] }; }
  if (e.from !== undefined) { const a = exOf(T, e.from), b = exOf(T, e.to), u = clamp(e.u ?? 0), r = {}; for (const q of Object.keys(B0)) r[q] = lerp(a[q], b[q], u); return r; }
  const { name, ...x } = e; return { ...exOf(T, name), ...x };
};
export function blinkAt(t, seed = 1) { for (let i = 0, at = 0.6 + hash(seed * 7.1) * 1.8; i < 60 && at < t + 0.3; i++) { const d = t - at; if (d > -0.07 && d < 0.17) return d < 0 ? 1 + d / 0.07 : d < 0.04 ? 1 : 1 - (d - 0.04) / 0.13; at += 1.9 + hash(seed * 3.3 + i * 5.7) * 3.4; } return 0; }

// ---------- the head engine: every feature is the blend of the two key drawings round this yaw
export function headRig(K, EXPR, o, dress = {}) {
  const k = o.k, w = lw(k), sg = (o.yaw ?? 0) < 0 ? -1 : 1, yaw = Math.min(180, Math.abs(((o.yaw ?? 0) + 540) % 360 - 180)), e = exOf(EXPR, o.expr), t = o.t ?? 0, seed = o.seed ?? 3;
  let i = 0; while (i < YAWS.length - 2 && yaw > YAWS[i + 1]) i++; const u = clamp((yaw - YAWS[i]) / (YAWS[i + 1] - YAWS[i])), pf = sm(48, 80, yaw), vis = 1 - sm(112, 128, yaw);
  const at2 = (A) => { const a = A[i], b = A[i + 1], m = (p, q) => Array.isArray(p) ? p.map((v, j) => m(v, q[j])) : lerp(p, q, u); return m(a, b); };
  const pit = (o.pitch ?? 0) + e.pit, back = sm(95, 170, yaw), roll = (o.roll ?? 0) + sg * pit * pf * (1 - 2 * 0) * (1 - back * 0.6), pp = pit * (1 - pf * 0.85) * (1 - back * 1.6) / 90;   // pp: how far the face slides on the ball of the head
  const ca = Math.cos(roll * D), sa = Math.sin(roll * D), T = (p) => { const x = p[0] * k * sg, y = p[1] * k; return [o.x + x * ca - y * sa, o.y + x * sa + y * ca, ...p.slice(2)]; }, TT = (L) => L.map(T), P = (L) => path(TT(L));
  const slide = (p, f = 1) => [p[0], p[1] + pp * 0.42 * f - Math.abs(pp) * 0.1 * p[1] * f, ...p.slice(2)];
  // talking: small, open, round; the jaw goes with it
  const tk = clamp(o.talk ?? 0), rn = sm(.55, .9, hash(Math.floor(t * 5.5) + seed * 3) * (1 - (t * 5.5 % 1)) + hash(Math.floor(t * 5.5) + 1 + seed * 3) * (t * 5.5 % 1)) * tk;
  const mo = Math.max(0, e.mo * (1 - tk * 0.4) + tk * (.02 + .052 * tk)), mr = Math.max(e.mr, rn), jaw = mo * .5;
  const SK = at2(K.skin).map((p, j) => { let q = [p[0], p[1]]; if (j <= 2 || j >= 18) q = slide(q, .55); else if (j >= 4 && j <= 6) q = slide(q, .8); else if (j >= 7) q = [q[0], q[1] - pp * .1 * clamp((q[1] - .1) * 3)]; if (j >= 9 && j <= 13) q[1] += jaw * [.75, 1, 1, .8, .35][j - 9]; if (j === 8 && pf) q[1] += jaw * .1; return [0, 16, 18, 20].includes(j) || (j === 6 && pf > .3) ? [...q, 1] : q; });
  const cap = at2(K.cap).map((p, j) => j === K.notch ? [...p, 1] : p), sk = { f: M.skin, s: M.skinS, l: M.skinL };
  const skinD = P(SK);
  // ---- hair + ears
  const ears = (E0, far) => { const [ex, ey, ew, eh] = E0, c = [ex, ey - pp * .22]; if (ew < .008) return ""; const pts = [[-.1, -1], [.62, -.86], [1, -.3], [.86, .28], [.42, .72], [.02, 1.02], [-.52, .72], [-.94, .06], [-.86, -.62]].map(([a, b]) => [c[0] + a * ew * (far ? -1 : 1), c[1] + b * eh]);
    const inn = [[-.3, -.5], [.2, -.62], [.52, -.2], [.42, .32]].map(([a, b]) => [c[0] + a * ew * (far ? -1 : 1), c[1] + b * eh]);
    return shape(TT(pts), far ? mix(sk.f, sk.s, .5) : sk.f, `<path d="${P(pts.map((p) => [p[0] + ew * .3, p[1] + eh * .34]))}" fill="${sk.s}" opacity=".3"/>` + (ew > .03 ? taperLine(TT(inn), w * .85, { col: E.ink, a: .3, b: .3 }) : ""), w) + (dress.ear && !far ? dress.ear(T, [c[0], c[1] + eh * 1.02], k, w) : ""); };
  const nearEar = ears(at2(K.ear), false), farEar = ears(at2(K.earF), true);
  const rib = K.ribs.map((r) => { const L = sample(TT(at2(r.k)), 4); return `<path d="${path(tubePts(L, (s) => Math.max(.4, r.w * k * Math.pow(Math.sin(Math.PI * clamp(.03 + s * .94)), .8)), { tip: false }))}" fill="${mix(M.sheen, M.hair, .15)}"/>`; }).join("");
  const capS = shape(TT(cap), M.hair, rib + (dress.capIn?.(T, at2, { yaw, k, w }) ?? ""), w);
  // ---- the face
  let f = "";
  const face = vis > .02;
  const shf = [lerp(-.052, .012, pf), lerp(-.018, -.04, pf)];
  let inside = `<path d="${P(SK.map((p) => [p[0] + shf[0], p[1] + shf[1]]))}" fill="${sk.f}"/>`;
  if (face && K.blush) { const [nb, fb] = [at2(K.eyeN), at2(K.eyeF)]; for (const [c, a] of [[nb, 1], [fb, 1 - pf]]) if (a > .1) inside += `<path d="${P([[-.8, 0], [-.3, -.6], [.4, -.6], [.85, 0], [.4, .6], [-.35, .6]].map(([a2, b]) => [c[0] + a2 * c[2] * .32 + (c === nb ? -.03 : .03) * (1 - pf), c[1] + .165 + pp * .4 + b * .045]))}" fill="${M.blush}" opacity="${f1(.34 * a * 10) / 10}"/>`; }
  const bv = 1 - sm(135, 158, yaw); if (bv > .02 && K.beard) {   // the beard: ONE soft shadow tone with a hand-cut edge, few short fine dashes on it
    const inn = sample(at2(K.beard).map((p) => [p[0], p[1] - .028 + jaw * .8 * (p[1] > .3 ? 1 : 0)]), 4), out = sample(SK.slice(6, 16).reverse().map((p) => p.slice(0, 2)), 4), get = (L, v) => { const q = clamp(v) * (L.length - 1), j = Math.min(L.length - 2, Math.floor(q)); return [lerp(L[j][0], L[j + 1][0], q - j), lerp(L[j][1], L[j + 1][1], q - j)]; };
    const [mx, my, hw] = at2(K.mouth), Bd = at2(K.beard), mY = my + pp * .4, far = (p, q) => [lerp(p[0], q[0], pf), lerp(p[1], q[1], pf)];
    const edge = [Bd[0], [lerp(Bd[0][0], Bd[1][0], .9), lerp(Bd[0][1], Bd[1][1], .75)], [mx - hw * 1.42, mY + .004], [mx - hw * 1.1, mY - .042], [mx - hw * .5, mY - .066], [mx + hw * .1, mY - .06], far([mx + hw * .6, mY - .064], [mx + hw * .8, mY - .054]), far([mx + hw * 1.1, mY - .04], [mx + hw * 1.6, mY - .05]), far([mx + hw * 1.4, mY + .004], [mx + hw * 2, mY - .05]), far(Bd[7], [mx + hw * 2.2, mY]), far(Bd[8], [mx + hw * 2.2, mY + .05])].map((p, j) => [p[0], p[1] + (hash(j * 4.7 + 2) - .5) * .012]);
    inside += `<path d="${P([...edge, ...out.filter((_, j) => j % 4 === 0).reverse().map((p) => [p[0] * 1.03, p[1] + .02])])}" fill="${M.stubble}" opacity="${f1(bv * .17 * 100) / 100}"/>`;
    let d = ""; const dash = (a, dx, dy) => { const A = T(a), B = T([a[0] + dx, a[1] + dy]); d += `M${f1(A[0])} ${f1(A[1])}L${f1(B[0])} ${f1(B[1])}`; };
    for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) { const h1 = hash(r * 31 + c * 7.3 + 1), h2 = hash(r * 17 + c * 3.1 + 5), v = (c + .35 + (r % 2) * .5 + (h1 - .5) * .36) / 12.6, a = get(out, v), b = get(inn, v), g = [.18, .42, .66, .9][r] + (h2 - .5) * .1, p = [lerp(a[0], b[0], g), lerp(a[1], b[1], g)], ln = .013 + .007 * h1; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < .03 + r * .035) continue; const sl = lerp(-.5, -.42, pf) + (v - .5) * (1 - pf) * .7; dash(p, -sl * ln, ln * -.9); }
    if (face) for (let c = 0; c < 7; c++) { const v = -.98 + c * .327, y = mY - .046 - .012 * (1 - Math.abs(v)) + .03 * Math.pow(Math.abs(v), 3) - e.ms * .012 * v * v; dash([mx + v * hw * (.95 + pf * .1) - pf * .006, y + (hash(c + 3) - .5) * .008 + pf * v * .02], v * .006 + (pf ? -.005 : 0), .014); }
    inside += `<path d="${d}" fill="none" stroke="${mix(M.skinS, M.stubble, .6)}" stroke-width="${f1(Math.max(1.1, .006 * k))}" stroke-linecap="round" opacity="${f1(bv * .85 * 10) / 10}"/>`;
  }
  f += shape(TT(SK), sk.s, inside, 0);
  // the outline: the hairline is thinner than the jaw
  const side = K.nape ? 1 - sm(24, 46, yaw) : 1; if (K.nape && side > .02) f += `<g opacity="${f1(side * 100) / 100}">${ink(path(TT(SK.slice(14, 17)), false), w, { swell: .16 })}</g>`;
  f += ink(path(TT(SK.slice(2, K.nape ? 16 : 17)), false), w, { swell: .16 }) + ink(path(TT([...SK.slice(16), SK[0], SK[1], SK[2]]), false), w * .7, { swell: 0 });
  const lk = [clamp((o.look?.[0] ?? 0) + e.lx * sg, -1, 1) * sg, clamp((o.look?.[1] ?? 0) + e.ly, -1, 1)], bl = clamp(o.blink ?? 0);
  const eyeAt = [];
  const eye = (A, far) => {
    const [cx, cy0, ew, eh, pr] = A, cy = cy0 + pp * .42, s = far ? -1 : 1; if (ew < .04 || !face) { eyeAt.push(T([cx, cy])); return ""; } eyeAt.push(T([cx, cy]));
    const alm = [[-.5, .1 - (K.wing ?? 0) * .22], [-.3, -.3], [0, -.5], [.28, -.36], [.5, .1], [.27, .33], [0, .42], [-.28, .34]], tri = [[-.55, -.18], [-.22, -.33], [.1, -.43], [.38, -.4], [.47, -.02], [.36, .52], [.08, .28], [-.24, .02]];
    const op = Math.max(0, e.open * (1 - bl)), L = alm.map((a, j) => { const x = lerp(a[0], tri[j][0], pr), y = lerp(a[1], tri[j][1], pr); return [x, y]; });
    const arch = Math.max(0, e.low - .36) * 1.7, lowY = (j) => -arch * [0, .72, 1, .72, 0][j] + L[[0, 7, 6, 5, 4][j]][1] * (1 - e.low * .8), pts = L.map(([x, y], j) => { let Y = y; if (j >= 1 && j <= 3) Y = lerp(lowY(j) - .02, y, op); else if (j >= 5) Y = y * (1 - e.low * .8) - (1 - Math.min(1, op)) * .04 - arch * (j === 6 ? 1 : .72); return [cx + x * ew * s, cy + Y * eh]; });
    const id = SY.uid("e"), dE = P(pts), ir = K.irisR * e.iris, ix = cx + (pr * .28 * ew + lk[0] * ew * lerp(.27, .12, pr) * (far ? .8 : 1)), iy = cy + lk[1] * eh * .2 + (pr ? -.004 : 0), rx = ir * lerp(far ? clamp(ew / .16, .6, 1) : 1, .72, pr), irp = (q) => P([[0, -1], [.7, -.7], [1, 0], [.7, .72], [0, 1.03], [-.72, .7], [-1, 0], [-.7, -.72]].map(([a, b]) => [ix + a * rx * q, iy + b * ir * 1.08 * q]));
    let r = "";
    if (op > .12) r = `<clipPath id="${id}"><path d="${dE}"/></clipPath><path d="${dE}" fill="${E.white}"/><g clip-path="url(#${id})"><path d="${irp(1)}" fill="${mix(E.iris, "#8a4a22", K.irisWarm ?? .28)}"/><path d="${irp(.66)}" fill="${E.ink}"/><path d="${P([[-.5, -.62], [-.1, -.72], [0, -.4], [-.35, -.25]].map(([a, b]) => [ix + a * rx, iy + b * ir]))}" fill="${E.white}"/><path d="${P([...pts.slice(0, 5), ...pts.slice(1, 4).reverse().map((p) => [p[0], p[1] + eh * .16])])}" fill="${mix(sk.s, E.ink, .3)}" opacity=".35"/></g>`;
    const up = TT(pts.slice(0, 5)), lo = TT([pts[4], pts[5], pts[6], pts[7], pts[0]]);
    r += taperLine(lo, w * .8, { a: .02, b: .02 }) + (K.wing ? `<path d="${P([[pts[0][0] + .02 * s, pts[0][1] - .004], [pts[0][0] - .028 * s * K.wing, pts[0][1] - .026 * K.wing], [pts[1][0], pts[1][1] - .012]])}" fill="${E.ink}"/>` : "") + `<path d="${path(tubePts(sample(up, 4), (v) => K.lash * k * .5 * clamp(ew / .11, .4, 1) * (.62 + .45 * Math.sin(Math.PI * clamp(v * 1.05))), {}))}" fill="${E.ink}"/>`;
    // the lid fold, a soft line of shadow over the eye
    if (op > .3 && k > 90) r += taperLine(TT(pts.slice(1, 4).map((p, j) => [p[0], p[1] - .026 - (j === 1 ? .003 : 0)])), w * .45, { col: mix(sk.s, E.ink, .15), a: .4, b: .4 });
    return r;
  };
  const brow = (A, far) => {
    const [cx, cy0, ew, , pr] = A, cy = cy0 + pp * .5, s = far ? -1 : 1, q = clamp(ew / .17, .12, 1.15), b = K.brow; if (ew < .03 || !face) return "";
    const pt = (p, dx, l) => [Math.min(SK[3][0] - .014, cx + p[0] * s * (pr > .5 ? .95 : q)), cy + p[1] - l], pts = [pt(b.o, 0, e.bo), pt([lerp(b.o[0], b.m[0], .5), lerp(b.o[1], b.m[1], .62)], 0, lerp(e.bo, e.bm, .5)), pt(b.m, 0, e.bm), pt([lerp(b.m[0], b.i[0], .55), lerp(b.m[1], b.i[1], .4)], 0, lerp(e.bm, e.bi, .5)), pt(b.i, 0, e.bi)];
    return `<path d="${path(tubePts(sample(TT(pts), 3), (v) => k * b.w / 2 * (.28 + .72 * Math.pow(Math.min(1, v * 1.35), .8)) * (far ? .94 : 1), {}))}" fill="${M.hairS}"/>`;
  };
  const mouthF = () => {
    const [mx, my0, hw0] = at2(K.mouth); if (!face || hw0 < .02) return "";
    const my = my0 + pp * .36, hw = hw0 * lerp(1, e.mw, 1 - pf * .5) * (1 - mr * .42 * (1 - pf * .7)), ms = e.ms * .036 * Math.min(1, hw0 / .115) * (1 - .3 * pf), front = mx + hw0;
    const lx = pf > .5 ? front - hw * 2 : mx - hw, rx = lerp(mx + hw, SK[8][0] - .004, pf), up = (v) => my - ms * (v < 0 ? 1 + e.sk : (1 - e.sk) * (1 - pf)) * Math.abs(v) ** 1.6 + ms * .45 * (1 - .75 * pf) * (1 - Math.abs(v)) - mo * .22 * (1 - v * v) + (pf * (v + 1) * .5 * (SK[8][1] - my)), X = (v) => lerp(lx, rx, (v + 1) / 2);
    const open = mo + e.teeth * .044, V = [-1, -.5, 0, .5, 1], U = V.map((v) => [X(v), up(v)]); let r = "";
    const dn = (v) => up(v) + open * (pf ? lerp(1 - v * v, Math.min(1, (v + 1) * .7), pf) : 1 - Math.pow(Math.abs(v), 2.4)) * 1.12;
    if (!K.lips && e.teeth > .02 && open > .006) {   // the grin: one band of teeth between lips that are closed at both corners
      const c = .8, N = 9, W2 = Array.from({ length: N }, (_, j) => -c + 2 * c * j / (N - 1)), h = (v) => Math.pow(Math.max(0, 1 - (v / c) ** 2), .48), top = W2.map((v) => [X(v), up(v)]), low = W2.map((v) => [X(v), up(v) + (open * 1.05 + .004) * h(v)]), band = e.teeth * .05 + .002;
      const teeth = path(TT([...top.map((p) => [p[0], p[1] - .01]), ...W2.map((v) => [X(v), up(v) + band * h(v)]).reverse()]));
      r += shape(TT([[...top[0], 1], ...top.slice(1, -1), [...top[N - 1], 1], ...low.slice(1, -1).reverse()]), "#4a1522", `<path d="${teeth}" fill="${E.white}"/>`, w * .7, { swell: 0 }) + taperLine(TT([-1, -.8, -.4, 0, .4, .8, 1].map((v) => [X(v), up(v)])), w * 1.05, { a: .12, b: pf > .5 ? .01 : .12 });
    } else if (open > .006) {
      const Dn = V.map((v) => [X(v), dn(v)]), poly = [[...U[0], 1], ...U.slice(1, 4), [...U[4], 1], ...(pf > .4 ? [[Dn[4][0] - .004, Dn[4][1], 1]] : []), ...Dn.slice(1, 4).reverse()];
      const inn = e.teeth > .5 && mo < .04 ? E.white : K.lips ? "#5c1a28" : "#4a1522", th = mo > .014 && e.teeth < .5 ? `<path d="${P([...U.map((p) => [p[0], p[1] - .01]), ...U.slice().reverse().map((p) => [p[0], p[1] + Math.min(.016, open * .3)])])}" fill="${E.white}"/>` : "", tg = mo > .03 ? `<path d="${P([[X(-.6), dn(0) + .02], [X(-.35), dn(0) - mo * .24], [X(.2), dn(0) - mo * .3], [X(.6), dn(0) + .02]])}" fill="${mix(M.lip, "#e07a68", .4)}"/>` : "";
      if (K.lips) r += `<path d="${P([...U.map((p, j) => [p[0], p[1] - [0, .02, .016, .02, 0][j]]), ...Dn.slice(1, 4).reverse().map((p, j) => [p[0], p[1] + [.016, .026, .016][j]])])}" fill="${K.lips()}" stroke="${mix(K.lips(), E.ink, .55)}" stroke-width="${f1(w * .4)}"/>`;
      r += shape(TT(poly), inn, tg + th, w * (K.lips ? .55 : .82), { swell: 0 });
    } else {
      if (K.lips) r += `<path d="${P([...U.map((p, j) => [p[0], p[1] - [0, .021, .015, .021, 0][j]]), ...U.slice(1, 4).reverse().map((p, j) => [p[0], p[1] + [.018, .031, .018][j]])])}" fill="${K.lips()}" stroke="${mix(K.lips(), E.ink, .55)}" stroke-width="${f1(w * .45)}"/>`;
      r += taperLine(TT(U), w * (K.lips ? .8 : 1.15), { a: .1, b: pf > .5 ? .01 : .1 });
    }
    // smile creases at the corners; the chin's short shadow under the lip
    if (e.fold > .05) { const c = U[0], a = Math.min(1, e.fold); r += taperLine(TT([[c[0] - .026, c[1] + .012], [c[0] - .034, c[1] - .016], [c[0] - .018, c[1] - .044]]), w * .7 * a, { a: .3, b: .3 }); }
    if (!K.lips && pf < .6) r += taperLine(TT([[X(-.32), dn(0) + .036], [X(0), dn(0) + .042], [X(.32), dn(0) + .036]]), w * .5, { col: mix(sk.s, E.ink, .2), a: .4, b: .4 });
    return r;
  };
  const noseF = () => { if (!face) return ""; const N = at2(K.nose).map((p) => slide(p, .95)); return taperLine(TT(N), w * lerp(.95, .6, pf), { a: .25, b: .15 }); };
  const wet = () => {
    let r = ""; const sw = clamp(o.sweat ?? (e === "x" ? 1 : 0)), [cx, cy] = at2(K.eyeN);
    if (sw > .02 && face) for (let q = 0; q < 4; q++) { const a = clamp(sw * 4 - q); if (a < .05) continue; const per = 2.6 + q * .7, ph = ((t / per + hash(q + 11)) % 1 + 1) % 1, run = sm(.35, 1, ph), sz = a * sm(0, .3, ph) * (1 - sm(.86, 1, ph)), b = [[-.115, .065], [-.07, .135], [-.09, -.2], [.0, -.215]][q], p = [cx + b[0] * (1 - pf * .4), cy + b[1] + run * (q < 2 ? .1 : .035) + pp * .3], h = .036 * sz; if (h < .004) continue; r += `<path d="${P([[p[0], p[1] - h * 1.5, 1], [p[0] + h * .55, p[1]], [p[0], p[1] + h * .72], [p[0] - h * .55, p[1]]])}" fill="${E.tear}" stroke="${mix(sk.s, E.ink, .3)}" stroke-width="${f1(w * .3)}"/>`; }
    const tr = clamp(Math.max(e.tear, o.tear ?? 0)); if (tr > .03 && face) for (const [A, far] of [[at2(K.eyeN), 0], [at2(K.eyeF), 1]]) { if (A[2] < .05) continue; const y0 = A[1] + pp * .42 + A[3] * .4, len = .13 * tr; r += `<path d="${path(tubePts(sample(TT([[A[0] + (far ? .02 : -.02), y0], [A[0] + (far ? .03 : -.03), y0 + len * .5], [A[0] + (far ? .03 : -.034), y0 + len]]), 3), (v) => k * (.005 + .009 * v * v), {}))}" fill="${E.tear}" opacity=".92"/>`; }
    return r;
  };
  let feat = noseF() + mouthF() + eye(at2(K.eyeF), true) + eye(at2(K.eyeN), false) + brow(at2(K.eyeF), true) + brow(at2(K.eyeN), false) + wet();
  if (yaw > 47 && face) { const id = SY.uid("f"); feat = `<clipPath id="${id}"><path d="${skinD}"/></clipPath><g clip-path="url(#${id})">${feat}</g>`; }   // past the profile the features slip behind the edge
  f += feat;
  let rim = ""; if (o.rim) { const L = (o.rim.side * sg > 0 ? [...cap.slice(1, 6), ...SK.slice(3, 12)] : [...cap.slice(9, 15)]).map((p) => p.slice(0, 2)), sL = (o.rim.side * sg > 0 && yaw < 125 ? SK.slice(3, 12) : L).map((p) => [p[0] - o.rim.side * sg * .014, p[1] - .004]); rim = taperLine(TT(sL), Math.max(3, .011 * k), { col: o.rim.col ?? E.rim, a: .2, b: .2, op: o.rim.a ?? .8 }); }
  const nt = at2(K.neck), jawP = SK[11], out = {
    crown: T([0, -.5]), chin: T(jawP), mouth: T([at2(K.mouth)[0], at2(K.mouth)[1] + pp * .36]), eyeL: sg > 0 ? eyeAt[1] : eyeAt[0], eyeR: sg > 0 ? eyeAt[0] : eyeAt[1], ear: T(at2(K.ear).slice(0, 2)), neckTop: T(nt), nape: T([lerp(nt[0], -.3, pf), .28]), nose: T(SK[5]), roll };
  logHead({ owner: o.owner ?? K.owner ?? "him", head: [o.x, o.y], rot: roll, headH: k, headW: .85 * k, jaw: out.neckTop, neckTop: out.neckTop, neckBase: o.neckBase ?? T([nt[0], nt[1] + .4]), k: 1, view: yaw < 60 ? "front" : yaw < 110 ? "side" : "back", hidden: true });
  const extra = dress.over?.(T, at2, { yaw, k, w, pp, sg, pf, t }) ?? "", bk = dress.back?.(T, at2, { yaw, k, w, pp, sg, pf, t }) ?? "";
  const neck = K.nape ? `<path d="${P(at2(K.nape))}" fill="${mix(sk.s, sk.f, sm(46, 58, yaw))}"/>` : "";
  return { back: bk, front: neck + farEar + capS + f + nearEar + extra + rim, at: out };
}
export const himHead = (o) => { const e = typeof o.expr === "string" ? o.expr : o.expr?.name; return headRig(HIM, HIM_EXPR, { ...o, sweat: o.sweat ?? (e === "sweat" ? .6 : 0) }); };

// ============================== THE BODY ==============================
//   himBody(pose, { x, y (the head centre AT REST, as in SP.VIEWS), k, side (1 | -1: -1 = the whole drawing mirrored), lean -1..1 (+ = screen right, 0.24 hh + 6 deg), shrug 0..1, breath 0..1 (default from t), t,
//       headAt: [dx, dy] px (the head pushed off its place: the neck follows), armL, armR, ring (true: gold band on his LEFT hand), kissMark (default true), owner })
//     -> { back, front, hands, at: { neck, headAt: { x, y, roll }, shoulderL, shoulderR, handL, handR (grip points), girl } }        put himHead at at.headAt (add its roll to the head's own)
//   armL / armR = the arm on the SCREEN left / right: { to: [x, y] px = the GRIP point (rim, ring, mirror edge, the girl's hand), pose, poseTo, u, aim, bent, side, bend, by: "wrist" } or null = not drawn.
//     Leave fields out = the pose's own. Move an arm by moving `to`: the elbow follows, the reach clamps softly. REST_ARMS(pose, st) returns the pose's own targets in px, to blend from.
//   poses
//     drive   key-I1 from behind left, head yaw 82. armR = the near arm (over the body: wheel, mirror, ring), armL = the far arm on the wheel (under the body), drawn only when you give it ({} = its own place): slide it up from [.3, .9] hh when the near hand leaves the rim. Draw the wheel BEFORE b.front.
//     front   key-I4 bust to the lap, head yaw -45..45. Both hands on the wheel: draw b.front, then the wheel, then b.hands. LEFT hand = armR.
//     cower   key-I5 / I7: same view as drive, pressed back, shoulders at his ears, the near arm up. head yaw 70, pitch -14
//     hold    shot 28: front; b.front, then the girl (her head at at.girl {x, y, k}), then b.hands = both sleeves + hands round her
//     stand   shot 30: from behind three-quarter, down past the frame, arms hanging. head yaw 120
//     back    key-I9: the same, big at the left edge, armR down to the girl's hand (to = her hand)
//     sit34   shot 34: front at the table, forearms on it. head yaw -15
//   In drive / cower / stand / back his LEFT hand is the far one (armL); shot 2 (close) = limb({ sleeve: "shirt", ring: true }) of say-hands.
export const HIM_POSES = ["drive", "front", "cower", "hold", "stand", "back", "sit34"];
const FRONT = { out: [[-.24, .50], [-.47, .69], [-.61, .85], [-.655, 1.1], [-.60, 1.5], [-.555, 2.0], [-.54, 2.8, 1], [.58, 2.8, 1], [.60, 2.0], [.645, 1.5], [.70, 1.1], [.655, .85], [.52, .69], [.28, .50]], S: [[-.475, .9], [.52, .9]], base: 2.7, neck: [.02, .8] };
const BACKV = { out: [[-.45, .47], [-.6, .6], [-.72, .77], [-.77, .98], [-.72, 1.3], [-.66, 1.75], [-.64, 2.2], [-.66, 2.52, 1], [.44, 2.52, 1], [.44, 2.1], [.46, 1.65], [.5, 1.2], [.51, .95], [.44, .76], [.3, .63], [.12, .5]], S: [[-.6, .96], [.3, .95]], base: 2.6, neck: [-.1, .62] };
// cower: the near shoulder is up at his chin (key-I5)
const COWV = { ...BACKV, out: [...BACKV.out.slice(0, 10), [.5, 1.65], [.56, 1.25], [.62, .98], [.56, .7], [.37, .5], [.12, .485]] };
const viewOf = (pose) => ["front", "hold", "sit34"].includes(pose) ? FRONT : pose === "cower" ? COWV : BACKV;
const REST = {
  drive: { armL: { from: [.12, .95], to: [.54, .6], pose: "wheel", aim: -62, side: 1, bend: 1, far: true, behind: 1, off: 1 }, armR: { to: [.84, .6], pose: "wheel", aim: -78, side: 1, bend: 1 } },
  front: { armL: { to: [-.47, 1.36], pose: "wheel", aim: -28, side: 1, bend: 1, min: .46, split: .66, swing: .6 }, armR: { to: [.44, 1.24], pose: "wheel", aim: 208, side: -1, bend: -1, min: .46, split: .66, swing: .6 } },
  cower: { armL: null, armR: { to: [.92, .66], pose: "stop", aim: -72, side: 1, bend: 1 } },
  hold: { armL: { to: [.16, 1.74], pose: "spreadBack", aim: 8, side: 1, bend: 1 }, armR: { to: [.02, 1.2], pose: "spreadBack", aim: 205, side: -1, bend: -1 } },
  stand: { armL: { to: [-.74, 2.74], pose: "relax", aim: 92, side: 1, bend: 1, far: true, behind: 1, slack: .03 }, armR: { to: [.46, 2.84], pose: "relax", aim: 84, side: 1, bend: 1, slack: .03 } },
  back: { armL: { to: [-.74, 2.74], pose: "relax", aim: 92, side: 1, bend: 1, far: true, behind: 1, slack: .03 }, armR: { to: [.58, 2.72], pose: "cup", aim: 74, side: 1, bend: 1, slack: .03 } },
  sit34: { armL: { to: [-.12, 1.92], pose: "rest", aim: 12, side: 1, bend: 1, min: .56 }, armR: { to: [.36, 2.0], pose: "rest", aim: 172, side: -1, bend: -1, min: .56 } },
};
// what every clothed body shares: the bend of the trunk, the breath, the arms
export function frameOf(st, V, extra = {}) {
  const k = st.k, m = st.side === -1 ? -1 : 1, t = st.t ?? 0, br = st.breath ?? .5 - .5 * Math.cos(t * 1.75), ln = (st.lean ?? 0) * m + (extra.lean ?? 0), sh = clamp(st.shrug ?? 0) + (extra.shrug ?? 0), up = extra.up ?? 0;
  const wt = (y) => clamp((V.base - y) / (V.base - .2)), L = (p) => { const a = wt(p[1]), sx = sm(.28, .62, Math.abs(p[0] - (V.neck[0]))) * (1 - sm(1.1, 1.7, p[1])); return [p[0] + ln * .24 * a * a, p[1] - (br * .014 + up) * a - sh * .13 * sx + Math.abs(ln) * .02 * a, ...p.slice(2)]; };
  const T = (p) => { const q = L(p); return [st.x + q[0] * k * m, st.y + q[1] * k, ...p.slice(2)]; };
  const h0 = T([0, 0]), hd = st.headAt ?? [0, 0], headAt = { x: h0[0] + hd[0], y: h0[1] + hd[1], roll: (ln - (extra.lean ?? 0)) * m * 6 + (extra.roll ?? 0) * m };
  return { k, m, T, TT: (A) => A.map(T), P: (A) => path(A.map(T)), headAt, w: lw(k), off: [-.05 * k, -.045 * k] };
}
// cloth: the shadow tone, the light tone pushed off the shadow side, what is painted on it, the ink
export const cloth = (F, A, f, s, inside = "", o = {}) => { const d = F.P(A), of = o.off ?? F.off; return shape(d, s, `<path d="${d}" transform="translate(${f1(of[0])} ${f1(of[1])})" fill="${f}"/>` + inside, o.w ?? F.w); };
export const neckOf = (F, base, half, headAt, topOff = [0, .3]) => { const k = F.k, b = F.T(base), a = [headAt.x + topOff[0] * k * F.m, headAt.y + topOff[1] * k], n = half * k, d = path([[a[0] - n * .96, a[1], 1], [lerp(a[0], b[0], .45) - n * .98, lerp(a[1], b[1], .5)], [b[0] - n * 1.3, b[1], 1], [b[0] + n * 1.3, b[1], 1], [lerp(a[0], b[0], .45) + n * .98, lerp(a[1], b[1], .5)], [a[0] + n * .96, a[1], 1]]);
  return shape(d, M.skin, `<path d="${path([[a[0] - n * 1.4, a[1] - .1 * k], [a[0] - n * 1.2, a[1] + .2 * k], [a[0] + n * .1, a[1] + .32 * k], [a[0] + n * 1.4, a[1] + .24 * k], [a[0] + n * 1.4, a[1] - .1 * k]])}" fill="${M.skinS}"/>`, 0) + ink(path([[a[0] - n * .96, a[1]], [lerp(a[0], b[0], .45) - n * .98, lerp(a[1], b[1], .5)], [b[0] - n * 1.3, b[1]]], false), F.w) + ink(path([[a[0] + n * .96, a[1]], [lerp(a[0], b[0], .45) + n * .98, lerp(a[1], b[1], .5)], [b[0] + n * 1.3, b[1]]], false), F.w); };
// his own neck: about .5 hh, front = the trapezius slopes out under the shirt; side / behind = from the nape into the collar. H = the head's centre { x, y }
export function himNeck(F, H, front = false, base = [0, 0]) {
  const { k, m, w } = F, h = ([x, y, c]) => [H.x + x * k * m, H.y + y * k, ...(c ? [c] : [])], b = ([x, y, c]) => F.T([x + base[0], y + base[1], ...(c ? [c] : [])]);
  const L = front ? [h([-.215, .2]), h([-.212, .4]), b([-.23, .52]), b([-.29, .6])] : [h([-.28, .12]), h([-.325, .32]), b([-.405, .47]), b([-.46, .62])];
  const Rr = front ? [h([.205, .2]), h([.205, .4]), b([.255, .52]), b([.32, .6])] : [h([.17, .2]), h([.1, .38]), b([.085, .54]), b([.13, .68])];
  const sh = front ? path([h([-.3, .1]), h([-.26, .44]), h([-.1, .56]), h([.08, .6]), h([.3, .5]), h([.3, .1])]) : path([h([.2, .1]), h([-.02, .3]), h([.0, .47]), h([.05, .56]), h([.2, .6])]);
  return shape(path([...L, ...Rr.slice().reverse()]), M.skin, `<path d="${sh}" fill="${M.skinS}"${front ? "" : ' opacity=".55"'}/>`, 0) + ink(path(L, false), w) + ink(path(Rr, false), w);
}
export function armsOf(F, st, V, R, o) {
  const out = {}; for (const key of ["armL", "armR"]) {
    // mirrored body: the drawing's own left arm is on the screen right
    const own = F.m < 0 ? (key === "armL" ? "armR" : "armL") : key, base = R[own], g = st[key]; if (g === null || (!g && (!base || base.off))) { out[own] = null; continue; }
    const b = base ?? {}, from = F.T(b.from ?? V.S[own === "armL" ? 0 : 1]), to = g?.to ?? F.T(b.to ?? [own === "armL" ? -.6 : .6, 2.4]), mir = F.m < 0 && b.aim !== undefined ? 180 - b.aim : b.aim, gp = g?.pose !== undefined && g.aim === undefined;
    const q = { ...b, ...(b.side ? { side: b.side * F.m, bend: b.bend * F.m } : {}), aim: gp ? undefined : mir, ...(g ?? {}) };
    if (b.swing < 1 && g?.to && g.swing === undefined) { const h = F.T(b.to); q.swing = lerp(b.swing, 1, sm(.35, .9, Math.hypot(to[0] - h[0], to[1] - h[1]) / F.k)); }   // elbow at the ribs near the wheel, free when the hand travels
    out[own] = { ...limb({ open: !(b.behind || g?.over), k: F.k, sleeve: o.sleeve, size: o.size, ring: o.ring === own, holds: q.holds, ...q, from, to, owner: `${st.owner ?? o.owner}.${key.slice(3)}` }), behind: q.behind, key };
  } return out;
}
export const REST_ARMS = (pose, st, R0 = REST, V0, X0) => { const V = V0 ?? viewOf(pose), F = frameOf(st, V, X0 ?? EXTRA[pose] ?? {}), r = {}; for (const a of ["armL", "armR"]) { const b = R0[pose]?.[a]; if (b) r[F.m < 0 ? (a === "armL" ? "armR" : "armL") : a] = { ...b, side: b.side * F.m, bend: b.bend * F.m, aim: F.m < 0 ? 180 - b.aim : b.aim, from: undefined, to: F.T(b.to) }; } return r; };
const EXTRA = { cower: { lean: -.5, shrug: 1.35, up: .2, roll: -4 }, hold: { roll: 7 } };
// the lipstick: two soft lips printed on the collar
const kiss = (F, p, ang, sc = 1) => { const c = F.T(p), a = ang * D * F.m, u = .045 * F.k * sc, d = (sx, sy, g) => { const q = ([x0, y0]) => { const x = x0 * g + sx, y = y0 * g + sy; return [c[0] + (x * Math.cos(a) - y * Math.sin(a)) * u, c[1] + (x * Math.sin(a) + y * Math.cos(a)) * u]; }; return `${path([[-1, 0, 1], [-.5, -.52], [-.15, -.56], [0, -.4], [.18, -.58], [.55, -.5], [1, 0, 1], [.4, -.1], [0, -.04], [-.4, -.1]].map(q))}${path([[-.86, .1, 1], [-.4, .06], [0, .1], [.4, .06], [.86, .1, 1], [.45, .5], [0, .62], [-.45, .5]].map(q))}`; }; return `<path d="${d(.34, .2, 1.04)}" fill="${E.kiss}" opacity=".32"/><path d="${d(0, 0, 1)}" fill="${E.kiss}" opacity=".9"/>`; };
export function himBody(pose, st) {
  if (!REST[pose]) throw new Error(`say-him: no pose "${pose}" (have ${HIM_POSES.join(", ")})`);
  const front = pose === "front" || pose === "hold" || pose === "sit34", V = viewOf(pose), F = frameOf(st, V, EXTRA[pose] ?? {}), { k, w } = F, seat = pose === "drive" || pose === "cower";
  const fold = mix(M.shirtD, E.ink, .4), A = armsOf(F, st, V, REST[pose], { sleeve: "shirt", size: "man", owner: "him", ring: st.ring ? (front ? "armR" : "armL") : null });
  const ln = (P2, wd = .6, o = {}) => taperLine(F.TT(P2), w * wd, { col: fold, a: .25, b: .4, ...o }), dark = (P2, op = 1) => `<path d="${F.P(P2)}" fill="${M.shirtD}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
  let back = "", s = "", over = "";
  if (front) {
    const c = .025, mx = (L) => L.map(([x, y, z]) => [2 * c - x, y, ...(z ? [z] : [])]);
    s += cloth(F, V.out, M.shirt, M.shirtD, dark([[-.36, .82], [-.42, 1.1], [-.4, 1.7], [-.58, 1.7], [-.7, 1.0]], .75) + dark([[.36, 1.0], [.3, 1.5], [.42, 1.95], [.7, 1.8], [.72, 1.0], [.5, .9]], .75) + dark([[-.02, 1.05], [.0, 2.8], [.09, 2.8], [.07, 1.3]], .5) +
      ln([[c + .005, 1.03], [c + .012, 1.6], [c + .01, 2.7]], .8, { a: .02, b: .1 }) + ln([[-.4, 1.35], [-.3, 1.5], [-.16, 1.58]]) + ln([[.45, 1.42], [.34, 1.58], [.2, 1.66]]) + ln([[-.34, 2.2], [-.18, 2.1], [-.04, 2.12]]) +
      [1.32, 1.72, 2.14].map((y) => shape(F.TT([[c + .05, y - .022], [c + .072, y], [c + .05, y + .022], [c + .028, y]]), M.shirtL, "", w * .45)).join(""));
    // the open collar: chest, neck, two leaves
    const Vn = [[-.26, .54], [-.15, .76], [c, 1.04, 1], [.2, .76], [.31, .54]];
    s += shape(F.TT(Vn), M.skin, `<path d="${F.P([[.0, .4], [.06, .72], [c, 1.06], [.3, .8], [.3, .4]])}" fill="${M.skinS}" opacity=".55"/>`, w * .8) + himNeck(F, F.headAt, true);
    s += `<path d="${F.P([[-.2, .68], [c, .64], [.25, .68], [.12, .84], [c, 1.0], [-.07, .84]])}" fill="${M.skin}"/>` + taperLine(F.TT([[c - .05, .8], [c - .012, .835], [c, .87]]), w * .55, { col: mix(M.skinS, E.ink, .2) });
    const leaf = [[-.235, .44, 1], [-.32, .57], [-.342, .71], [-.312, .9, 1], [-.2, .81], [-.115, .765, 1], [-.045, .9], [c, 1.055, 1], [-.11, .82], [-.2, .64]], lf = (L) => cloth(F, L, mix(M.shirt, M.shirtL, .3), M.shirtD, "", { off: [-.02 * k, -.03 * k] });
    s += lf(leaf) + lf(mx(leaf)); if (st.kissMark !== false) s += kiss(F, [.3, .715], 62);
  } else {
    if (!seat) {   // trousers, from behind three-quarter
      const pt = mix(M.hill, E.ink, .3), pd = mix(pt, E.ink, .4); s += cloth(F, [[-.64, 2.4], [-.67, 2.8], [-.62, 3.6], [-.56, 4.6, 1], [.4, 4.6, 1], [.44, 3.6], [.47, 2.8], [.43, 2.4]], pt, pd, taperLine(F.TT([[-.05, 2.95], [-.06, 3.6], [-.03, 4.5]]), w, { a: .1, b: 0 }) + `<path d="${F.P([[-.05, 3.0], [.06, 3.4], [.03, 4.6], [-.05, 4.6]])}" fill="${pd}"/>`) + taperLine(F.TT([[-.2, 2.72], [-.32, 2.78], [-.44, 2.74]]), w * .6);
    }
    s += himNeck(F, F.headAt);
    const trunk = cloth(F, V.out, M.shirt, M.shirtD, dark([[-.8, .9], [-.6, 1.15], [-.56, 1.8], [-.7, 2.6], [-.95, 2.4], [-.95, 1]], .6) + dark([[.16, 1.0], [.05, 1.5], [.12, 2.2], [.02, 2.6], [.6, 2.6], [.6, .9]], .7) +
      ln([[-.62, .82], [-.35, .93], [.0, .93], [.2, .83]], .7, { a: .05, b: .05 }) + ln([[-.2, .95], [-.21, 1.4], [-.18, 1.9]], .55) + ln([[.2, .82], [.1, 1.1], [.08, 1.4]], .8, { a: .05 }) + ln([[-.5, 1.75], [-.32, 1.9], [-.12, 1.94]]) + ln([[-.46, 2.2], [-.26, 2.32], [-.04, 2.3]]) + (seat ? "" : ln([[-.7, 2.44], [-.1, 2.47], [.5, 2.44]], .6, { a: 0, b: 0 })));
    // the folded collar: it lies round the neck and ends in a point in front
    const col = [[-.49, .415], [-.3, .465], [-.1, .495], [.07, .54], [.16, .595, 1], [.185, .67], [.205, .77, 1], [.07, .71], [-.1, .655], [-.32, .61], [-.51, .58], [-.53, .49]], cower = pose === "cower";
    const leaf = cloth(F, col, mix(M.shirt, M.shirtL, .3), M.shirtD, "", { off: [-.015 * k, -.03 * k] }) + (st.kissMark !== false ? kiss(F, cower ? [-.02, .605] : [.085, .635], 24) : "");
    s += cower ? leaf + trunk : trunk + `<path d="${F.P(col.slice(5).map(([x, y]) => [x - .01, y + .035]).concat([[-.3, .5], [0, .55]]))}" fill="${M.shirtD}" opacity=".6"/>` + leaf;
  }
  // arms: far ones under the trunk, near ones over it; in "hold" both go over the girl
  let under = "", below = ""; for (const q of ["armL", "armR"]) { const a = A[q]; if (!a) continue; below += a.below; if (a.behind) under += a.arm + a.hand.svg; else if (pose === "hold") over += a.arm + a.hand.svg; else { s += a.arm; over += a.hand.svg; } }
  if (seat) s = under + below + s; else { back = under; s = below + s; }
  const hp = (key) => { const a = Object.values(A).find((q) => q?.key === key); return a ? a.grip : null; }, sl = F.T(V.S[0]), sr = F.T(V.S[1]), g = F.T([.0, 1.3]);
  return { back, front: s, hands: over, at: { neck: F.T(V.neck), headAt: F.headAt, shoulderL: F.m > 0 ? sl : sr, shoulderR: F.m > 0 ? sr : sl, handL: hp("armL"), handR: hp("armR"), girl: { x: g[0], y: g[1], k: k * .88 } } };
}
export function himSit(pose, st, ho = {}) { const b = himBody(pose, st), h = himHead({ k: st.k, t: st.t, ...ho, neckBase: b.at.neck, x: b.at.headAt.x, y: b.at.headAt.y, roll: (ho.roll ?? 0) + b.at.headAt.roll }); return { svg: h.back + b.back + b.front + h.front + b.hands, h, b }; }
