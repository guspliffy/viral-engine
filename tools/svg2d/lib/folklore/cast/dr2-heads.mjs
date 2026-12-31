// Wake the dead: THE THREE FACES (olaHead, livHead, granHead). Hand-cut key drawings at 0, 35, 85, 130, 180 degrees, blended by yaw; caps, flaps, cords and scarf are real rings round the skull. P1, 24 Dec 2026.
// Eyes, mouth and pen grown out of nb-heads.mjs (Come tomorrow); hair, brows, face shapes, caps are new.
// ============================== USAGE ==============================
//   import { olaHead, livHead, granHead, blinkAt } from "./folklore/cast/dr2-heads.mjs";      DR.resetIds(); DR.mood(..) first, once per frame: every colour comes from DR.M
//   const h = olaHead({ x, y, k, yaw: 0, pitch: 0, roll: 0, expr: "listen", look: [.6, 0], blink: blinkAt(t, 1), talk: 0..1, t, seed, past })  -> { back, front, at }
//   DRAW: h.back, body, h.front, hands.   (the people of base/people/draug.mjs do that by themselves: give the same options as st.face / o.face of a move)
//   x, y = head centre px; k = px per hh of THIS head (crown to chin); yaw + = faces screen right (0 front, 35 3/4, 85 profile, 180 back; minus = mirrored), pitch + = looks down (-20..25), roll + = tips clockwise
//   expr: name | { from, to, u } (a blend; from / to names or objects) | { name, ...fields }   fields: see B0
//     all three     calm talk asleep
//     OLA_EXPR      listen (full mouth, chews: chew 0..1) shout runFear willI (17B) decided beg sleepless relief (laughs) proud smileDies (30, eyes to the side by themselves) | worried stare surprised thanks lookBack
//     LIV_EXPR      wave curious polite awe (puzzled) fright (only 10 to 15) wetFoot laugh (porridge round her mouth) count | back (cheek on his shoulder, looks back) brave
//     GRAN_EXPR     warn laugh | knows (25) listening worried
//   look [-1..1, -1..1] SCREEN directions; talk 0..1 opens the mouth; blink 0..1 (blinkAt(t, seed): uneven seeded blinks)
//   cap: true | false   Ola's grey knitted cap, Liv's yellow one with flaps, cords and tassels (Grandma always wears her scarf)      cord: false = no cords (they swing by past and t)
//   porridge 0..1 (Liv)   snow 0..1 flakes on cap or hair   chew 0..1 (Ola)
//   sea 0..1 + seaFrom: 1 | -1 | 0 = the blue-green light of the shells on the face, from screen right | left | in front (10).   light 1 | -1 = the lamp stands screen right | left.   rim: colour | null = thin hard edge of light on that side
//   tear 0..1: 0..0.3 it wells up, 0.3..1 it runs down.  tearSide "near" | "far" | "both"
//   past: (t) => ({ x, y, roll }) = the head earlier: strands and cords lag behind it
//   at = { crown (top of cap or hair), chin, mouth, nose, eyeL, eyeR (screen left / right), neckTop, throat, ear, forehead, cordL, cordR } screen px [x, y].   Cost at k 300: about 30 KB.
// ===================================================================
import * as DR from "../../legend-dr2-look.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = DR;
const R1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180;
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const num = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) || q === 0 ? "0" : String(q).replace(/^(-?)0\./, "$1."); };

// ---------- curves: Catmull-Rom with real corners ----------
export function curve(pts, corners = [], closed = true, ten = 1) {
  const N = pts.length, C = new Set(corners), at = (i) => pts[(i + N) % N];
  let cx = R1(pts[0][0]), cy = R1(pts[0][1]), d = `M${num(cx)} ${num(cy)}`;
  const tan = (i, side) => {
    const open = !closed && (i === 0 || i === N - 1);
    if (C.has(i) || open) { const j = i + side, q = at(j), z = at(i), n2 = at(j + side), c = [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; if (C.has((j + N) % N) || (!closed && (j <= 0 || j >= N - 1))) return c; const m = [(n2[0] - z[0]) / 2 * side, (n2[1] - z[1]) / 2 * side]; return [c[0] * 1.5 - m[0] * .5, c[1] * 1.5 - m[1] * .5]; }
    const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2];
  };
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), j = (i + 1) % N, a = tan(i, 1), b = tan(j, -1), L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, L * 1.25 / l) * ten / 3; return [v[0] * s, v[1] * s]; }, A = cap(a), B = cap(b), ex = R1(q[0]), ey = R1(q[1]);
    d += `c${num(p[0] + A[0] - cx)} ${num(p[1] + A[1] - cy)} ${num(q[0] - B[0] - cx)} ${num(q[1] - B[1] - cy)} ${num(ex - cx)} ${num(ey - cy)}`; cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
export function brush(pts, ws, col, op = 1) {   // a line whose width follows ws (px, one per point)
  const N = pts.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(0.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  return `<path d="${curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1])}" fill="${col}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
}
const fillP = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const line = (d, w, c = E.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
function blob(cx, cy, rx, ry, seed, amp = .1, N = 11) { return Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; }); }

// ---------- the key drawings (hh; origin = head centre, crown -.5, chin .5) at yaw 0, 35, 85, 130, 180 ----------
const YAWS = [0, 35, 85, 130, 180];
// skin: 0 peak* 1 forehead 2 far temple* 3 brow 4 bridge 5 nose tip 6 nose base 7 upper lip 8 mouth 9 lower lip 10 chin front 11 chin 12-14 near jaw 15 near edge 16 near temple* 17 18 near hairline
const OLA = {
  skin: [[[.0, -.348], [.143, -.274], [.314, -.132], [.359, -.024], [.376, .06], [.373, .14], [.36, .218], [.349, .289], [.329, .357], [.281, .413], [.178, .466], [.0, .503], [-.178, .466], [-.329, .357], [-.365, .183], [-.371, .02], [-.314, -.132], [-.217, -.224], [-.103, -.29]], [[.154, -.318], [.257, -.267], [.365, -.147], [.399, -.04], [.414, .05], [.416, .134], [.405, .209], [.401, .278], [.391, .347], [.357, .404], [.255, .467], [.116, .503], [-.039, .481], [-.176, .422], [-.253, .313], [-.266, .162], [-.213, .005], [-.108, -.128], [.032, -.238]], [[.27, -.35], [.338, -.28], [.382, -.166], [.392, -.054], [.374, .031], [.424, .148], [.38, .193], [.396, .253], [.38, .29], [.402, .333], [.378, .439], [.259, .493], [.139, .47], [.025, .413], [-.054, .309], [-.069, .144], [.039, -.013], [.139, -.137], [.212, -.243]], [[.36, -.21], [.382, -.185], [.402, -.13], [.408, -.07], [.4, -.01], [.418, .05], [.428, .11], [.416, .18], [.396, .245], [.371, .305], [.327, .36], [.272, .39], [.206, .395], [.154, .365], [.125, .28], [.149, .12], [.235, -.02], [.29, -.1], [.33, -.165]], [[.39, -.21], [.405, -.185], [.418, -.13], [.422, -.07], [.418, -.01], [.43, .05], [.434, .11], [.42, .17], [.4, .22], [.382, .26], [.361, .3], [.341, .3], [.33, .29], [.318, .26], [.306, .2], [.329, .1], [.36, -.02], [.375, -.1], [.385, -.165]]],
  cap: [[[.0, -.494], [.179, -.477], [.349, -.368], [.448, -.179], [.457, .033], [.392, .239], [.0, .362], [-.392, .239], [-.457, .033], [-.448, -.179], [-.349, -.368], [-.179, -.477]], [[.035, -.505], [.209, -.455], [.354, -.339], [.429, -.158], [.408, .028], [.333, .2], [.0, .342], [-.281, .343], [-.45, .224], [-.54, .003], [-.485, -.264], [-.251, -.46]], [[.03, -.505], [.189, -.47], [.322, -.374], [.396, -.209], [.33, .0], [.2, .136], [.0, .282], [-.249, .357], [-.44, .228], [-.54, -.003], [-.483, -.269], [-.25, -.46]], [[.0, -.505], [.17, -.475], [.34, -.365], [.415, -.16], [.375, .05], [.28, .241], [.1, .357], [-.2, .382], [-.42, .252], [-.517, .031], [-.48, -.25], [-.25, -.46]], [[.0, -.494], [.179, -.479], [.352, -.373], [.453, -.16], [.461, .08], [.382, .277], [.0, .378], [-.382, .277], [-.461, .08], [-.453, -.16], [-.352, -.373], [-.179, -.479]]],
  eyeN: [[-.191, .052, .224, .148, .016, .0], [-.011, .074, .218, .152, .016, .0], [.272, .065, .111, .134, .004, 1.0], [.42, .06, .06, .092, .004, 1.0], [.42, .06, .04, .092, .004, 1.0]],
  eyeF: [[.191, .052, .224, .148, .016, .0], [.303, .05, .164, .145, .014, .0], [.41, .06, .04, .092, .004, .0], [.43, .06, .02, .092, .004, .0], [.43, .06, .02, .092, .004, .0]],
  nose: [[[-.007, .091], [-.016, .141], [-.033, .197], [.023, .204]], [[.206, .1], [.227, .151], [.27, .203], [.225, .24]], [[.362, .105], [.382, .147], [.413, .187], [.382, .209]], [[.42, .1], [.42, .14], [.42, .18], [.42, .2]], [[.4, .1], [.4, .14], [.4, .18], [.4, .2]]],
  mouth: [[.0, .328, .088, .088], [.192, .35, .085, .059], [.36, .29, .076, .012], [.41, .29, .02, .0], [.41, .29, .01, .0]],
  ear: [[-.41, .141, 1.036], [-.332, .196, 1.154], [-.065, .191, 1.181], [.185, .196, 1.073], [.427, .17, .922]],
  earF: [[.41, .141, 1.036], [.36, .16, .5], [.3, .16, .3], [-.36, .17, .522], [-.427, .17, .922]],
  blush: [[-.266, .216], [-.079, .259], [.2, .229], [.36, .22], [.36, .22]],
  blushF: [[.266, .216], [.355, .229], [.395, .22], [.4, .22], [.4, .22]],
  neck: [[.0, .38], [-.05, .38], [-.085, .36], [-.04, .37], [.0, .38]],
  brow: { o: [-.124, -.108], m: [-.028, -.138], i: [.088, -.122], w: .031 }, irisR: .055, lash: .029, earR: .092, wing: .16, talk: .054, lipD: .024,
};
const LIV = {
  skin: [[[.0, -.227], [.164, -.233], [.321, -.158], [.375, -.031], [.401, .06], [.422, .14], [.433, .227], [.412, .303], [.359, .37], [.283, .418], [.181, .462], [.0, .491], [-.181, .462], [-.359, .37], [-.432, .204], [-.396, .02], [-.321, -.158], [-.245, -.2], [-.124, -.232]], [[.161, -.257], [.285, -.235], [.398, -.155], [.434, -.04], [.455, .05], [.479, .141], [.495, .222], [.476, .299], [.425, .364], [.351, .416], [.254, .464], [.113, .491], [-.051, .471], [-.187, .417], [-.289, .31], [-.298, .148], [-.234, -.017], [-.122, -.136], [.018, -.231]], [[.27, -.275], [.343, -.22], [.394, -.139], [.402, -.043], [.389, .042], [.438, .144], [.417, .197], [.435, .256], [.409, .291], [.413, .333], [.357, .428], [.262, .484], [.125, .464], [-.005, .41], [-.088, .311], [-.108, .151], [.004, -.014], [.104, -.11], [.198, -.194]], [[.36, -.21], [.382, -.185], [.402, -.13], [.408, -.07], [.4, -.01], [.418, .05], [.431, .11], [.428, .18], [.409, .245], [.376, .305], [.322, .36], [.263, .389], [.198, .394], [.151, .365], [.128, .28], [.151, .12], [.235, -.02], [.29, -.1], [.33, -.165]], [[.39, -.21], [.405, -.185], [.418, -.13], [.422, -.07], [.418, -.01], [.43, .05], [.437, .11], [.43, .17], [.413, .22], [.394, .26], [.366, .3], [.346, .3], [.336, .29], [.327, .26], [.315, .2], [.331, .1], [.36, -.02], [.375, -.1], [.385, -.165]]],
  cap: [[[.0, -.501], [.192, -.469], [.362, -.358], [.45, -.192], [.449, -.006], [.366, .193], [.0, .336], [-.366, .193], [-.449, -.006], [-.45, -.192], [-.362, -.358], [-.192, -.469]], [[.041, -.505], [.222, -.463], [.373, -.352], [.456, -.184], [.422, -.005], [.294, .2], [.0, .316], [-.268, .304], [-.45, .172], [-.54, -.036], [-.479, -.283], [-.238, -.46]], [[.03, -.505], [.202, -.47], [.332, -.381], [.412, -.222], [.33, .0], [.2, .117], [.0, .256], [-.262, .325], [-.44, .195], [-.54, -.035], [-.479, -.282], [-.25, -.46]], [[.0, -.505], [.17, -.475], [.34, -.365], [.415, -.16], [.375, .05], [.28, .228], [.1, .325], [-.2, .356], [-.42, .226], [-.521, .018], [-.48, -.25], [-.25, -.46]], [[.0, -.501], [.192, -.474], [.361, -.369], [.45, -.16], [.448, .08], [.356, .245], [.0, .345], [-.356, .245], [-.448, .08], [-.45, -.16], [-.361, -.369], [-.192, -.474]]],
  eyeN: [[-.192, .083, .233, .183, .012, .0], [.002, .101, .234, .19, .012, .0], [.276, .093, .118, .17, .012, 1.0], [.42, .082, .062, .104, .012, 1.0], [.42, .082, .041, .104, .012, 1.0]],
  eyeF: [[.192, .083, .233, .183, .012, .0], [.323, .074, .169, .182, .012, .0], [.41, .082, .041, .104, .012, .0], [.43, .082, .021, .104, .012, .0], [.43, .082, .021, .104, .012, .0]],
  nose: [[[.001, .155], [-.011, .182], [-.029, .226], [.024, .231]], [[.246, .154], [.268, .186], [.298, .217], [.255, .244]], [[.371, .129], [.391, .175], [.417, .209], [.392, .231]], [[.42, .118], [.42, .158], [.42, .198], [.42, .218]], [[.4, .118], [.4, .158], [.4, .198], [.4, .218]]],
  mouth: [[.0, .348, .079, .079], [.231, .356, .076, .052], [.369, .305, .068, .011], [.41, .298, .018, .0], [.41, .298, .009, .0]],
  ear: [[-.436, .128, 1.088], [-.342, .189, 1.232], [-.071, .178, 1.227], [.179, .189, 1.105], [.43, .17, .955]],
  earF: [[.436, .128, 1.088], [.36, .16, .5], [.3, .16, .3], [-.36, .17, .555], [-.43, .17, .955]],
  blush: [[-.288, .238], [-.092, .272], [.2, .242], [.36, .22], [.36, .22]],
  blushF: [[.288, .238], [.391, .242], [.401, .22], [.4, .22], [.4, .22]],
  neck: [[.0, .38], [-.05, .38], [-.079, .36], [-.04, .37], [.0, .38]],
  brow: { o: [-.1, -.128], m: [-.022, -.155], i: [.07, -.136], w: .02 }, irisR: .064, lash: .031, earR: .086, wing: .3, talk: .056, lipD: .022,
};
const GRAN = {
  skin: [[[.0, -.335], [.12, -.232], [.307, -.075], [.344, .012], [.347, .09], [.348, .17], [.341, .24], [.322, .3], [.296, .352], [.247, .402], [.147, .458], [.0, .505], [-.147, .458], [-.296, .352], [-.346, .2], [-.346, .07], [-.307, -.075], [-.205, -.175], [-.08, -.262]], [[.135, -.3], [.222, -.215], [.326, -.09], [.35, 0], [.349, .07], [.349, .15], [.343, .22], [.325, .28], [.299, .336], [.261, .386], [.173, .458], [.075, .504], [-.039, .466], [-.166, .386], [-.225, .27], [-.232, .1], [-.134, -.045], [-.02, -.135], [.075, -.21]], [[.285, -.33], [.34, -.245], [.37, -.14], [.383, -.035], [.365, .045], [.461, .178], [.417, .226], [.436, .285], [.419, .318], [.448, .358], [.395, .455], [.294, .5], [.191, .455], [.095, .38], [.0, .275], [-.021, .1], [.093, -.06], [.191, -.15], [.245, -.24]], [[.36, -.21], [.382, -.185], [.403, -.13], [.411, -.07], [.405, -.01], [.423, .05], [.434, .11], [.429, .18], [.411, .245], [.383, .305], [.337, .36], [.28, .39], [.211, .395], [.158, .365], [.129, .28], [.152, .12], [.238, -.02], [.291, -.1], [.33, -.165]], [[.39, -.21], [.405, -.185], [.419, -.13], [.425, -.07], [.423, -.01], [.435, .05], [.44, .11], [.432, .17], [.415, .22], [.396, .26], [.373, .3], [.352, .3], [.341, .29], [.329, .26], [.316, .2], [.333, .1], [.364, -.02], [.377, -.1], [.385, -.165]]],
  cap: [[[0, -.49], [.16, -.468], [.32, -.35], [.418, -.13], [.432, .08], [.36, .26], [0, .36], [-.36, .26], [-.432, .08], [-.418, -.13], [-.32, -.35], [-.16, -.468]], [[.03, -.495], [.18, -.43], [.31, -.31], [.372, -.12], [.36, .08], [.3, .24], [0, .34], [-.28, .33], [-.44, .2], [-.52, 0], [-.47, -.25], [-.26, -.445]], [[.03, -.5], [.18, -.465], [.31, -.37], [.375, -.2], [.33, 0], [.2, .15], [0, .28], [-.24, .33], [-.42, .2], [-.52, 0], [-.475, -.25], [-.26, -.45]], [[0, -.5], [.17, -.47], [.33, -.365], [.41, -.16], [.37, .05], [.27, .23], [.1, .34], [-.2, .37], [-.4, .24], [-.49, .02], [-.46, -.24], [-.25, -.455]], [[0, -.49], [.16, -.468], [.33, -.35], [.43, -.13], [.44, .08], [.36, .28], [0, .38], [-.36, .28], [-.44, .08], [-.43, -.13], [-.33, -.35], [-.16, -.468]]],
  eyeN: [[-.176, .052, .191, .105, -.01, 0], [-.022, .058, .18, .107, -.011, 0], [.262, .055, .092, .1, -.003, 1], [.39, .06, .054, .094, -.0, 1], [.38, .06, .036, .094, -.0, 1]],
  eyeF: [[.176, .052, .191, .105, -.01, 0], [.25, .052, .128, .102, -.008, 0], [.39, .06, .036, .085, -.0, 0], [.4, .06, .018, .094, -.0, 0], [.4, .06, .018, .094, -.0, 0]],
  nose: [[[-.02, .06], [-.016, .14], [-.037, .248], [0, .268]], [[.155, .045], [.15, .13], [.187, .234], [.122, .263]], [[.33, .1], [.362, .16], [.412, .234], [.36, .246]], [[.38, .1], [.38, .14], [.391, .202], [.38, .218]], [[.38, .1], [.38, .14], [.391, .202], [.38, .218]]],
  mouth: [[0, .358, .102, .102], [.122, .368, .1, .07], [.348, .342, .094, .015], [.38, .33, .02, 0], [.38, .33, .01, 0]],
  ear: [[-.36, .12, .92], [-.27, .165, 1.05], [-.03, .17, 1.1], [.2, .17, 1], [.39, .16, .8]],
  earF: [[.36, .12, .92], [.3, .15, .5], [.26, .16, .3], [-.3, .17, .5], [-.39, .16, .8]],
  blush: [[-.22, .21], [-.09, .22], [.19, .21], [.36, .22], [.36, .22]],
  blushF: [[.22, .21], [.268, .2], [.38, .22], [.4, .22], [.4, .22]],
  neck: [[0, .4], [-.08, .4], [-.1, .38], [-.04, .39], [0, .4]],
  brow: { o: [-.12, -.078], m: [-.03, -.118], i: [.082, -.108], w: .026 }, irisR: .044, lash: .022, earR: .084, wing: .35, talk: .05, lipD: .02,
};
const WHO = { ola: OLA, liv: LIV, gran: GRAN };
// hair tied to the skull: [root lon, root lat, tip lon, tip lat, tip radius, half width]; lon 0 = over the nose, + = screen right from the front, lat 90 = crown
const FRINGE = [[-64, 40, -72, 2, .5, .07], [-46, 50, -62, 14, .505, .09], [-24, 56, -46, 15, .515, .1], [0, 58, -22, 17, .52, .105], [22, 56, 4, 19, .52, .1], [42, 50, 28, 17, .51, .09], [58, 44, 60, 10, .505, .08]];
const TUFTS = [[10, 72, -10, 76, .53, .1], [40, 66, 26, 72, .53, .1], [-40, 66, -58, 64, .54, .11], [72, 58, 80, 56, .53, .11], [-80, 54, -90, 50, .54, .12],
  [166, 66, 150, 68, .69, .085], [-172, 64, -166, 76, .75, .08], [-150, 62, -140, 60, .67, .085], [140, 58, 124, 56, .6, .09], [-124, 56, -116, 52, .59, .11],   // the whorl that never lies down
  [-108, 28, -114, 10, .57, .12], [110, 26, 116, 8, .56, .11], [-160, 34, -166, 26, .62, .13], [166, 14, 172, 0, .58, .12], [-150, 6, -154, -12, .56, .11], [138, 2, 141, -16, .55, .1], [-118, -2, -114, -18, .53, .08], [114, -2, 110, -18, .52, .08], [180, -6, 188, -24, .54, .1]];
// what peeps out under his cap
const UNDER = [[-62, 20, -66, -10, .5, .07], [-46, 26, -50, 6, .52, .085], [-28, 27, -36, 9, .53, .085], [-12, 27, -22, 12, .53, .07], [62, 18, 66, -8, .5, .06], [-86, 8, -84, -22, .5, .05], [86, 8, 84, -22, .5, .05], [-112, 4, -118, -20, .56, .1], [112, 4, 118, -20, .56, .1], [-136, -2, -146, -22, .62, .1], [136, -2, 142, -26, .6, .1], [-160, -4, -156, -28, .66, .1], [160, -4, 168, -24, .68, .1], [180, -4, 178, -30, .62, .1]];

// ---------- expressions. open = upper lid, low = lower lid pushed up, bi / bo / ba = brow inner / outer / arch lift (+ up), mo = mouth open, ms = smile, mw = width, mr = round, my = down, hap = lids meet in an upward bow, lau = the open mouth hangs from its upper line, bl = blush, shut = lids shut, puff = full cheek, tired = rings under the eyes, lx ly = the eyes' own way (+ x = where he faces) ----------
export const B0 = { open: .92, low: 0, bi: 0, bo: 0, ba: 0, mo: 0, ms: 0.14, mw: .82, mr: 0, my: 0, press: 0, tear: 0, iris: 1, lx: 0, ly: 0, hap: 0, lau: 0, skew: 0, shut: 0, kn: 0, bl: .55, puff: 0, tired: 0 };
const COMMON = { calm: {}, talk: { ms: .05, mw: .85 }, asleep: { shut: 1, bi: .01, bo: -.004, ms: .16, mw: .6, bl: .8 } };
export const OLA_EXPR = { ...COMMON,
  listen: { open: 1.08, bi: .022, bo: .01, ms: -.02, mw: .52, press: .8, puff: 1, bl: .7 }, surprised: { open: 1.22, low: -.06, bi: .04, bo: .02, mo: .03, mw: .5, mr: .8, ms: 0, iris: .88 }, stare: { open: 1.3, low: -.1, bi: .056, bo: -.012, mo: .016, mw: .56, ms: -.2, iris: .78, bl: .2 },
  shout: { open: .98, low: .24, bi: -.02, bo: .004, kn: .018, mo: .165, mw: 1.12, mr: .35, ms: -.25, iris: .9, bl: .9 }, runFear: { open: 1.18, low: -.02, bi: .05, bo: -.02, kn: .008, mo: .062, mw: .92, mr: .2, ms: -.3, iris: .84, bl: .8 }, lookBack: { open: 1.24, low: -.06, bi: .056, bo: -.01, mo: .04, mw: .8, ms: -.3, iris: .8, bl: .6 },
  worried: { open: 1.02, low: .06, bi: .046, bo: -.02, ms: -.3, mw: .58, bl: .4 }, willI: { open: .94, low: .12, bi: .05, bo: -.026, kn: .012, mo: .01, ms: -.34, mw: .6, iris: .92, bl: .45, ly: .3 }, decided: { open: .88, low: .14, bi: -.018, bo: .006, kn: .014, ms: -.14, mw: .62, press: 1, iris: .94, bl: .6 },
  beg: { open: 1.12, low: .14, bi: .076, bo: -.034, mo: .034, mw: .78, ms: -.5, iris: .94, tear: .26, bl: .6 }, sleepless: { open: 1.06, low: .1, bi: .03, bo: -.02, ms: -.18, mw: .56, iris: .86, tired: 1, bl: .15 },
  relief: { open: .66, low: .3, bi: .044, bo: -.004, mo: .075, mw: 1.12, ms: .66, lau: 1, bl: 1, tear: .2 }, thanks: { open: .86, low: .16, bi: .03, bo: -.004, ms: .66, mw: .94, bl: .7 }, proud: { open: .9, low: .18, bi: .012, bo: .014, ms: 1.0, mw: 1.12, bl: .9 },
  smileDies: { open: 1.1, low: .02, bi: .04, bo: -.012, ms: -.12, mw: .66, mo: .012, iris: .84, lx: .8, bl: .25 } };
export const LIV_EXPR = { ...COMMON, calm: { ms: .3, open: 1 },
  wave: { open: 1.02, low: .14, bi: .03, bo: .02, ba: .012, mo: .06, mw: 1.1, ms: .7, lau: 1, bl: 1 }, curious: { open: 1.12, low: 0, bi: .03, bo: .018, ba: .01, ms: .3, mw: .6, mo: .012, bl: .8 }, polite: { open: 1.04, low: .06, bi: .03, bo: .008, ms: .72, mw: .86, bl: .9 }, brave: { open: .94, low: .1, bi: -.002, bo: .008, ms: .24, mw: .62, press: .8, bl: .8 },
  awe: { open: 1.26, low: -.06, bi: .046, bo: .024, ba: .012, mo: .034, mw: .5, mr: 1, ms: 0, iris: .96, skew: .5, bl: .6 }, fright: { open: 1.4, low: -.16, bi: .08, bo: -.018, mo: .06, mw: .66, mr: .7, ms: -.35, iris: .7, bl: .15 }, back: { open: 1.24, low: -.06, bi: .06, bo: -.01, mo: .022, mw: .56, mr: .4, ms: -.3, iris: .82, bl: .5 },
  wetFoot: { open: 1.06, low: .1, bi: .062, bo: -.026, mo: .016, mw: .56, ms: -.44, iris: .92, bl: .5 }, laugh: { open: .9, low: .26, bi: .036, bo: .02, ba: .016, mo: .1, mw: 1.24, ms: .56, lau: 1, hap: 1, shut: 1, bl: 1.1 }, count: { open: 1.02, low: .04, bi: .022, bo: .012, ba: .008, mo: .03, mw: .7, mr: .3, ms: .4, bl: .9 } };
export const GRAN_EXPR = { ...COMMON, calm: { open: .84, low: .1, ms: .3, mw: .86 }, asleep: { shut: 1, ms: .1, mw: .7 },
  warn: { open: 1.02, low: .06, bi: -.012, bo: .008, kn: .016, mo: .014, ms: -.24, mw: .78, iris: .9, bl: .35 }, laugh: { open: .7, low: .3, bi: .022, bo: .004, mo: .05, mw: 1.12, ms: .66, lau: 1, hap: .8, shut: .8, bl: .8 }, knows: { open: 1.2, low: -.02, bi: .05, bo: -.022, mo: .016, ms: -.44, mw: .66, iris: .78, bl: .1 }, listening: { open: 1.04, low: .02, bi: .024, bo: -.004, ms: -.2, mw: .6, press: .8, iris: .84, bl: .2 }, worried: { open: .98, low: .1, bi: .05, bo: -.024, ms: -.36, mw: .66, bl: .3 } };
const EXPR = { ola: OLA_EXPR, liv: LIV_EXPR, gran: GRAN_EXPR };
export function expression(who, e) {
  const T = EXPR[who], one = (q) => { if (q == null) return { ...B0, ...T.calm }; if (typeof q === "string") { if (!T[q]) throw new Error(`dr2-heads: ${who} has no expr "${q}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[q] }; } if (q.from !== undefined) return expression(who, q); return { ...B0, ...(q.name ? T[q.name] : {}), ...q }; };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q of Object.keys(B0)) o[q] = lerp(a[q], b[q], u); return o; }
  return one(e);
}
export function blinkAt(t, seed = 1) {   // one blink per 3.4 s slot, 7 f long
  const S = 3.4, i = Math.floor(t / S); let v = 0;
  for (const j of [i - 1, i]) { const t0 = (j + 0.1 + 0.75 * hash(seed * 3.1 + j * 7.7)) * S; const u = (t - t0) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); }
  return v;
}
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); const L = (p, q) => Array.isArray(p) ? p.map((v, j) => L(v, q[j])) : lerp(p, q, u); return L(T[i], T[i + 1]); };
// combed hair, both halves from the parting: far band, second band, other side (5 points each)
const COMB = [
  [[[-.03, -.455], [-.2, -.4], [-.34, -.23], [-.4, .0], [-.38, .27]], [[-.02, -.46], [-.25, -.4], [-.42, -.2], [-.48, .05], [-.35, .32]], [[-.02, -.46], [-.24, -.41], [-.42, -.22], [-.48, .04], [-.3, .33]], [[-.05, -.46], [-.24, -.39], [-.4, -.2], [-.46, .03], [-.39, .25]], [[-.04, -.45], [-.2, -.38], [-.34, -.2], [-.4, .03], [-.36, .27]]],
  [[[-.02, -.4], [-.12, -.33], [-.25, -.215], [-.335, -.06], [-.36, .12]], [[.07, -.39], [-.06, -.32], [-.23, -.185], [-.345, .0], [-.3, .28]], [[.18, -.39], [.04, -.33], [-.12, -.2], [-.27, .0], [-.24, .29]], [[.12, -.42], [-.02, -.34], [-.15, -.16], [-.22, .04], [-.24, .27]], [[-.02, -.4], [-.09, -.3], [-.18, -.12], [-.22, .06], [-.21, .3]]],
  [[[.03, -.455], [.2, -.4], [.34, -.23], [.4, .0], [.385, .24]], [[.1, -.445], [.21, -.38], [.3, -.265], [.35, -.125], [.36, .02]], [[.12, -.46], [.22, -.41], [.295, -.34], [.335, -.26], [.355, -.2]], [[.08, -.46], [.22, -.39], [.33, -.25], [.38, -.08], [.36, .1]], [[.04, -.45], [.2, -.38], [.34, -.2], [.4, .03], [.36, .27]]],
  [[[.02, -.4], [.12, -.33], [.25, -.215], [.335, -.06], [.36, .12]], [[.16, -.35], [.22, -.28], [.28, -.2], [.325, -.08], [.335, .04]], [[.26, -.4], [.29, -.36], [.32, -.31], [.34, -.27], [.35, -.24]], [[.04, -.42], [.11, -.3], [.18, -.12], [.2, .06], [.16, .3]], [[.02, -.4], [.09, -.3], [.18, -.12], [.22, .06], [.21, .3]]]];

const KNIT = { ola: { f: "capO", d: "capOD", l: "capOL" }, liv: { f: "capL", d: "capLD", l: "capLL" } };
const area = (P) => P.reduce((a, p, i) => { const q = P[(i + 1) % P.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0), poly = (P) => `M${(area(P) < 0 ? P.slice().reverse() : P).map((p) => `${num(p[0])} ${num(p[1])}`).join("L")}Z`;   // all wound the same way, so they add up
const hull = (P) => { const S = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), h = (L) => { const o = []; for (const p of L) { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (p[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (p[0] - o.at(-2)[0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; }; return [...h(S), ...h(S.slice().reverse())]; };

function head(o, who) {
  const C = WHO[who], ola = who === "ola", liv = who === "liv", gran = who === "gran", k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, X = expression(who, o.expr ?? "calm"), capOn = !gran && o.cap !== false;
  const HC = gran ? { f: M.hairG, d: M.hairGS, l: mix(M.hairG, M.white, .5) } : liv ? { f: M.hairV, d: M.hairVS, l: M.hairVL } : { f: M.hairO, d: M.hairOS, l: M.hairOL };
  let yaw = (((o.yaw ?? 0) + 540) % 360) - 180; if (yaw === -180) yaw = 180; const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = o.pitch ?? 0, roll = o.roll ?? 0;
  const cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R), front = Math.cos(a * D2R), lt = o.light ?? 1, rim = o.rim ?? null, talk = clamp(o.talk ?? 0), sea = clamp(o.sea ?? 0), seaF = o.seaFrom ?? 0;
  const jawD = talk * .02 + X.mo * .16, chew = (o.chew ?? 0) * Math.sin(t * 11), puff = X.puff * (1 + .12 * chew);
  const raw = (x, y, z) => { const yy = y + sp * z * .85; return [o.x + (x * cr - yy * sr) * k, o.y + (x * sr + yy * cr) * k]; };
  const P = ([x, y], z = 0) => raw(x * s, y, z);   // local hh -> px; z = in front of the head's axis
  const zf = (x, y) => .36 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * Math.max(0, front)) + .04, Pf = (p) => P(p, zf(p[0], p[1]));
  const S3 = (lon, lat, r) => { const q = (lon + yaw) * D2R, c = Math.cos(lat * D2R) * r; return [c * Math.sin(q) * s, -.035 - r * Math.sin(lat * D2R), c * Math.cos(q)]; };   // a point on the skull
  const cY = Math.cos(yaw * D2R), sY = Math.sin(yaw * D2R), R3 = (lon, y, rx, rz, oz = -.05) => { const l = lon * D2R, u = rx * Math.sin(l), z = rz * Math.cos(l) + oz; return [u * cY + z * sY, y, -u * sY + z * cY]; }, PR = (p) => raw(p[0], p[1], p[2]);   // rings round the skull: caps
  const mid = (rx, rz) => { const m = Math.atan2(rx * cY, rz * sY) / D2R; return m - 90; };   // the longitude that looks at us; the ring is seen from mid - 90 to mid + 90
  const K = (n2) => keyed(C[n2], a), lw = Math.max(k < 60 ? 1.6 : 3.5, .026 * k), li = lw * .55, blink = clamp(Math.max(o.blink ?? 0, X.shut));
  const lag = o.past ? clamp((o.past(t).x - o.past(t - .1).x) / k * -.6, -.09, .09) : 0, lagY = o.past ? clamp((o.past(t).y - o.past(t - .1).y) / k * -.5, -.08, .08) : 0;
  const sk = K("skin").map((p) => [...p]);
  if (a > 35 && a < 85) { const w = (a - 35) / 50, v = w ** 2.2; for (let i = 3; i < 11; i++) sk[i] = C.skin[1][i].map((q, m) => lerp(q, C.skin[2][i][m], m ? w : i === 5 || i === 7 || i === 9 ? v : lerp(v, w, .35))); }
  if (a > 127) { const v = sm(127, 141, a); for (const [i, j] of [[9, 8], [10, 8], [11, 8], [12, 8], [13, 7], [14, 6], [15, 4], [16, 2], [17, 1], [18, 0]]) sk[i] = sk[i].map((q, m) => lerp(q, sk[j][m], v)); }
  for (const [i, w] of [[9, .4], [10, .9], [11, 1], [12, .8], [13, .3]]) sk[i][1] += (jawD + .006 * chew) * w;
  if (puff > 0) { sk[13][0] -= .062 * puff; sk[14][0] -= .04 * puff; sk[12][0] -= .04 * puff; }
  const skz = [.36, .3, .16, .14, .13, .13, .13, .14, .15, .17, .22, .26, .2, .1, .0, 0, .08, .18, .27], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 2, 16]), id = uid("h"), showSkin = a < 139, at = {}, side0 = sm(0, 16, a);
  const edgeOn = (d, c, w, dy = .014, op = .85, from = lt) => `<path d="${d}M-9000,-9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${R1(-w * k * from)} ${R1(dy * k)})" fill="${c}" opacity="${R1(op * 10) / 10}"/>`;
  const rimOn = (d) => rim ? edgeOn(d, rim, .03) : "";
  const seaOn = (d, q = 1) => sea > 0 ? (seaF ? edgeOn(d, E.sea, (.2 * sea + .03) * (q < 1 ? .5 : 1), .03 * q, .5 * q, seaF) + edgeOn(d, E.seaCore, .028, .01, .85 * sea * q, seaF) : `<path d="${d}" fill="${E.sea}" opacity="${R1(sea * 3.4 * q) / 10}"/>`) : "";
  // ---- hair ----
  const sway = .006 * Math.sin(t * 1.9 + seed), cap = K("cap").map(([x, y], i) => { const g = gran ? 1.05 : capOn ? .965 : 1; return P([x * g, y * g + (gran && i > 3 && i < 9 ? .08 : 0)], i > 3 && i < 9 ? -.12 : .02); }), capD = curve(cap), cid = uid("c"), crown = K("cap")[0], peak = sk[0]; let fringe = "", back = "", over = "", hairCap = "", hat = "", hatBack = "";
  const blade = ([l0, b0, l1, b1, r1, w], i, f) => {
    const A = S3(l0, b0, f ? .47 : .4), B = S3(l1, b1, r1 + (hash(i * 3.3 + seed) - .5) * .03), z = (A[2] + B[2]) / 2; B[0] += (lag * (f ? .6 : 1) + sway) * s; B[1] += lagY * (r1 > .6 ? 1 : .4); const a1 = P(A, A[2] * .7), b2 = P(B, B[2] * .7), dx = b2[0] - a1[0], dy = b2[1] - a1[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, W = w * k * (f ? clamp(.35 + A[2] * 1.9, .1, 1) : 1), bow = (i % 2 ? .12 : -.12) * l;
    const m = [lerp(a1[0], b2[0], .52) + nx * bow, lerp(a1[1], b2[1], .52) + ny * bow];
    return { z, zr: A[2], d: curve([[a1[0] + nx * W * 1.1, a1[1] + ny * W * 1.1], [m[0] + nx * W * .72, m[1] + ny * W * .72], b2, [m[0] - nx * W * .6, m[1] - ny * W * .6], [a1[0] - nx * W * 1.1, a1[1] - ny * W * 1.1]], [0, 2, 4]), hl: [a1, m, [lerp(m[0], b2[0], .6), lerp(m[1], b2[1], .6)]], lo: [[a1[0] - nx * W * .3, a1[1] - ny * W * .3], [m[0] - nx * W * .25, m[1] - ny * W * .25], [lerp(m[0], b2[0], .7), lerp(m[1], b2[1], .7)]] };
  };
  const hs = `stroke="${E.ink}" stroke-width="${R1(lw * 1.6)}" stroke-linejoin="round"`, strokes = (b, i) => brush(b.hl, [.003, .014, .002].map((v) => v * k), HC.l) + (i % 2 ? brush(b.lo, [.002, .012, .002].map((v) => v * k), HC.d, .8) : "");
  if (ola && capOn) {   // straw that comes out under the wool
    const B = [], F = []; let hl = ""; UNDER.forEach((q, i) => { const f = q[1] > 12, b = blade(q, i + 40, f); if (b.zr > (f ? .06 : a > 100 ? .02 : .12)) { F.push(b.d); hl += strokes(b, i); } else B.push(b.d); });
    back += B.length ? `<path d="${B.join("")}" fill="${HC.d}" ${hs}/><path d="${B.join("")}" fill="${HC.d}"/>` : "";
    fringe = F.length ? `<path d="${F.join("")}" fill="${HC.f}" stroke="${E.ink}" stroke-width="${R1(li * 1.5)}" stroke-linejoin="round"/><path d="${F.join("")}" fill="${HC.f}"/>` + hl : "";
    hairCap = fillP(capD, HC.d) + (a > 90 ? line(capD, lw) : "");
  } else if (ola) {
    const tuftB = [], tuftF = [], fr = []; let hl = "", th = "";
    FRINGE.forEach((q, i) => { const b = blade(q, i, true); if (b.zr > .02) { fr.push(b.d); hl += strokes(b, i); } else tuftB.push(b.d); });
    TUFTS.forEach((q, i) => { const b = blade(q, i + 20, false), whorl = q[4] > .6 && q[1] > 50; if ((b.z > .1 && q[1] > 30 && !whorl) || (b.z > 0 && a > 100)) { tuftF.push(b.d); th += strokes(b, i); } else { tuftB.push(b.d); if (whorl) th = brush(b.hl.map(([x, y]) => [x, y]), [.003, .012, .002].map((v) => v * k), HC.l) + th; } });
    hairCap = `<clipPath id="${cid}"><path d="${capD}"/></clipPath><path d="${tuftB.join("")}${capD}" fill="${HC.f}" ${hs}/><path d="${tuftF.join("")}" fill="${HC.f}" ${hs}/><path d="${tuftB.join("")}" fill="${HC.f}"/>` + fillP(capD, HC.f) + `<g clip-path="url(#${cid})">` + edgeOn(capD, HC.d, -.07, -.02, .55) + rimOn(capD) + seaOn(capD) + `</g>` + (tuftF.length ? `<path d="${tuftF.join("")}" fill="${HC.f}"/>` : "") + th;
    for (const [l0, b0, l1, b1, c] of [[-70, 62, -100, 18, 0], [-35, 66, -80, 34, 1], [-20, 70, -48, 52, 0], [30, 68, 60, 44, 1], [70, 60, 100, 20, 0], [170, 62, 165, 10, 1], [-170, 50, -172, 0, 0], [-150, 58, -160, 14, 1], [130, 58, 128, 12, 0], [150, 50, 146, -4, 1], [-120, 50, -126, 4, 1], [110, 46, 112, 0, 0]]) { const p = [0, .33, .67, 1].map((u) => S3(lerp(l0, l1, u), lerp(b0, b1, u), .44)); if (Math.min(...p.map((q) => q[2])) > -.02) hairCap += brush(p.map((q) => P(q, q[2] * .7)), [.003, .02, .016, .003].map((v) => v * k), c ? HC.d : HC.l, .8); }
    fringe = fr.length ? `<path d="${fr.join("")}" fill="${HC.f}" stroke="${E.ink}" stroke-width="${R1(li * 1.5)}" stroke-linejoin="round"/><path d="${fr.join("")}" fill="${HC.f}"/>` + hl : "";
  } else if (liv) {   // combed from the parting into two plaits (the plaits belong to the body)
    hairCap = `<clipPath id="${cid}"><path d="${capD}"/></clipPath>` + fillP(capD, HC.f) + `<g clip-path="url(#${cid})">` + edgeOn(capD, HC.d, -.08, -.02, .5);
    if (!capOn || a > 90) { const G = COMB.map((r) => keyed(r, a)), md = (i, j, u) => G[i].map((p, q) => [lerp(p[0], G[j][q][0], u), lerp(p[1], G[j][q][1], u)]), S1 = (c, ws, col, op = 1) => brush(c.map((p) => P(p, .1)), ws.map((v) => v * k), col, op);
      hairCap += S1(md(0, 1, .3), [.004, .03, .05, .034, .005], HC.l) + S1(G[2], [.004, .024, lerp(.045, .03, side0), .024, .003], HC.l);
      [[0, 1, .12, .008], [0, 1, .5, .01], [0, 1, .78, .012], [0, 1, 1.1, .01], [0, 1, -.2, .01], [2, 3, .1, .012], [2, 3, .45, .01], [2, 3, .8, .012], [2, 3, -.25, .009]].forEach(([i, j, u, w], q) => { hairCap += S1(md(i, j, u).map(([x, y], m) => [x, y + .007 * Math.sin(q * 2 + m * 1.7)]).slice(q % 2), [.12, .8, 1, .7, .1].slice(q % 2).map((v) => v * w), HC.d, .9); });
      hairCap += line(curve([P(crown, .02), P([lerp(crown[0], peak[0], .55) + .012, lerp(crown[1], peak[1], .5)], .2), P(peak, .34)], [], false), li * 1.2, a > 95 ? HC.d : mix(M.skinS, HC.d, .3));
      if (a > 95) { const v = sm(95, 150, a); hairCap += brush([[0, -.44], [.0, -.2], [.0, .05], [0, .3]].map(([x, y]) => P([x + .16 * (1 - v), y])), [.004, .012, .012, .004].map((w) => w * k * v), mix(M.skinS, HC.d, .4)); } }
    hairCap += rimOn(capD) + seaOn(capD) + `</g>` + line(capD, lw);
    const z = 1 - sm(120, 150, a), wisp = (lon, y0, L, w, side) => { const R0 = S3(lon, 10, .43); if (R0[2] < (side > 0 ? .08 : -.1)) return ""; const sw = (lag * 1.6 + .008 * Math.sin(t * 1.9 + lon)) * s; return brush([0, .35, .7, 1].map((u) => P([R0[0] + side * s * .04 * Math.sin(u * 2.6) + sw * u * u, y0 + L * u], .1 * R0[2])), [.7, 1, .7, .1].map((v) => v * w * k * z), HC.f) + brush([.1, .4, .8].map((u) => P([R0[0] + side * s * .04 * Math.sin(u * 2.6) + sw * u * u + .006, y0 + L * u], .1 * R0[2])), [.1, .3, .05].map((v) => v * w * k * z), HC.d); };
    fringe = wisp(-50, -.2, .27, .03, -1) + wisp(52, -.2, .24, .028, 1) + (capOn ? wisp(-30, -.25, .13, .03, -1) + wisp(24, -.25, .11, .026, 1) : wisp(-14, -.32, .13, .02, -1));
  } else {   // Grandma's black scarf: laid round the head, knotted under the chin, its corner down her back
    const sf = M.scarf, sd = M.scarfD, sl = mix(M.scarf, M.shawlL, .28), CR = curve(cap), cn = P([-.02, .56], .1), tail = a > 60 ? [P([-.1, .4], -.2), P([-.2 - .12 * sm(60, 100, a) * (1 - sm(140, 180, a)), .74], -.2), P([.2 * sm(120, 180, a), .72], -.2), P([.14, .4], -.2)] : null;
    if (tail) hairCap += `<path d="${curve(tail, [1])}" fill="${sf}" ${hs}/>`;
    hairCap += `<clipPath id="${cid}"><path d="${CR}"/></clipPath>` + fillP(CR, sf) + `<g clip-path="url(#${cid})">` + edgeOn(CR, sd, -.07, -.03, .9) + edgeOn(CR, sl, .02, .02, .8);
    for (const [l0, y0, l1, y1, w, c] of [[-20, -.46, -96, .16, .02, 0], [16, -.47, 100, .14, .02, 0], [-48, -.4, -112, .26, .014, 1], [52, -.4, 112, .24, .014, 1], [-128, -.38, -126, .34, .018, 0], [136, -.36, 128, .34, .018, 0], [-162, -.34, -150, .4, .016, 1], [170, -.38, 172, .42, .02, 0], [150, -.28, 146, .4, .014, 1]]) { const p = [0, .33, .67, 1].map((u) => R3(lerp(l0, l1, u), lerp(y0, y1, u ** 1.2), .47 * Math.sqrt(Math.max(.12, 1 - (lerp(y0, y1, u) / .53) ** 2)), .5 * Math.sqrt(Math.max(.12, 1 - (lerp(y0, y1, u) / .53) ** 2)))); if (Math.min(...p.map((q) => q[2])) > -.04) hairCap += brush(p.map(PR), [.002, 1, .9, .002].map((v) => v * w * k), c ? sl : sd, .9); }
    hairCap += rimOn(CR) + `</g>` + line(CR, lw) + (tail ? fillP(curve([lerp2(tail[0], tail[3], .06), lerp2(tail[1], tail[2], .1), lerp2(tail[1], tail[2], .9), lerp2(tail[0], tail[3], .94)], [1, 2]), sf) : "");
    if (showSkin && a < 112) {   // its folded edge round the face, grey hair just showing
      const n = (i, dx = 0, dy = 0) => P([sk[i][0] + dx, sk[i][1] + dy], skz[i] + .03), z = 1 - sm(98, 112, a), E1 = [n(12, -.02, .03), n(13, -.03, .01), n(14, -.03), n(15, -.02), n(16, -.01, -.01), n(17, -.0, -.03), n(18, 0, -.03), n(0, 0, -.025), n(1, .0, -.02), n(2, .016 * front, 0)];
      const hair = [n(16, .03, .04), n(17, .02, .02), n(18, .02, .03), n(0, 0, .03), n(1, -.0, .025), n(2, -.02, .02)];
      over += brush(hair, [.02, .06, .066, .02, .05 * front, .01].map((v) => v * k * z), HC.f) + brush(hair.slice(0, 3).map(([x, y]) => [x + .004 * k, y + .012 * k]), [.002, .014, .002].map((v) => v * k * z), HC.d) + brush(hair.slice(3).map(([x, y]) => [x, y + .01 * k]), [.002, .012, .002].map((v) => v * k * z * Math.max(.1, front)), HC.d);
      over += brush(E1, [.03, .085, .09, .085, .08, .075, .07, .07, .06, .04].map((v) => v * k * z + lw * 1.2), E.ink) + brush(E1, [.03, .085, .09, .085, .08, .075, .07, .07, .06, .04].map((v) => v * k * z - lw * .2), sf) + brush(E1.slice(1).map(([x, y]) => [x + .006 * k * s, y + .008 * k]), [.002, .012, .012, .012, .014, .014, .012, .01, .002].map((v) => v * k * z), sl);
      if (a < 45) { const F1 = [n(2, .016, -.02), n(4, .03), n(6, .034), n(8, .03), n(10, .02, .04)]; over += brush(F1, [.05, .07, .07, .06, .03].map((v) => v * k * front + lw * 1.2), E.ink) + brush(F1, [.05, .07, .07, .06, .03].map((v) => v * k * front - lw * .2), sf) + brush(F1.map(([x, y]) => [x - .008 * k * s, y]), [.002, .01, .01, .01, .002].map((v) => v * k), sl); }
      const c = [n(11, -.02, .055)[0], n(11, 0, .055)[1]], sw = (lag * .8 + .01 * Math.sin(t * 1.4)) * k, T = (x, y, q = 0) => [c[0] + x * k + sw * q, c[1] + y * k], ink = (d, f) => `<path d="${d}" fill="${f}" stroke="${E.ink}" stroke-width="${R1(lw * .9)}" stroke-linejoin="round"/>`;
      if (a < 100) over += ink(curve([T(-.05, 0), T(-.13, .13, .5), T(-.16, .27, 1), T(-.05, .24, 1), T(.0, .1, .5)], [0, 2, 3]), sd) + ink(curve([T(.05, 0), T(.12, .11, .5), T(.17, .23, 1), T(.05, .25, 1), T(.0, .1, .5)], [0, 2, 3]), sf) + ink(curve([T(-.075, -.035), T(0, -.055), T(.075, -.035), T(.08, .035), T(0, .06), T(-.08, .035)]), sf) + brush([T(-.045, -.02), T(0, -.03), T(.045, -.018)], [.002, .012, .002].map((v) => v * k), sl);
    }
  }
  // ---- the knitted caps ----
  if (capOn) {
    const kc = KNIT[who], f = M[kc.f], d = M[kc.d], l = M[kc.l], RX = ola ? .478 : .484, RZ = ola ? .505 : .51, top = ola ? -.565 : -.555, fold = ola ? .15 : .135, c1 = (lon) => Math.cos(lon * D2R), ed = ola ? (lon) => -.055 - .135 * c1(lon) - .012 * Math.cos(3 * lon * D2R) : (lon) => -.035 - .18 * c1(lon), md = mid(RX, RZ), N = 24;
    const lon = (j) => md - 90 + 180 * j / N, dome = (v, L) => { const w = Math.sin(v * Math.PI / 2), r = Math.cos(v * Math.PI / 2) ** .72, y0 = ed(L) - fold * .72, slouch = ola ? .045 * v * v : 0; return R3(L, lerp(y0, top, w), RX * r, RZ * r, -.05 - slouch); }, V = [0, .14, .3, .46, .62, .78, .9, 1];
    const near = V.map((v) => Array.from({ length: N + 1 }, (_, j) => PR(dome(v, lon(j))))), full = V.slice(2).flatMap((v) => Array.from({ length: 18 }, (_, j) => PR(dome(v, j * 20)))), strips = near.slice(0, 3).map((r, i) => poly([...r, ...near[i + 1].slice().reverse()])), D = [poly(hull(full)), ...strips].join("");
    const DB = (dd, col, inside, w = lw, nudge = [.05, -.03]) => { const i = uid("k"); return `<clipPath id="${i}c"><path d="${dd}"/></clipPath><path d="${dd}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${R1(w * 2)}" stroke-linejoin="round"/><path d="${dd}" fill="${mix(col, d, .75)}"/><g clip-path="url(#${i}c)"><path d="${dd}" transform="translate(${R1(nudge[0] * k * lt)} ${R1(nudge[1] * k)})" fill="${col}"/>${inside}</g>`; };
    let rb = "", rl = ""; const step = ola ? 13 : 15, q0 = Math.ceil((md - 86) / step) * step;
    for (let L = q0; L < md + 86; L += step) { const p = V.slice(0, 7).map((v) => PR(dome(v, L))), e = Math.cos((L - md) * D2R); rb += brush(p, [.003, .013, .013, .012, .01, .007, .002].map((v) => v * k * (.45 + .55 * e)), d, .85); if (e > .3) { const p2 = V.slice(0, 7).map((v) => PR(dome(v, L + step * .42))); rl += brush(p2, [.002, .01, .014, .012, .008, .005, .001].map((v) => v * k * e), l, .7); } }
    // rows of stitches: small notches on the ribs
    let st = ""; if (k > 90) for (let L = q0; L < md + 70; L += step) for (let q = 1; q < 6; q++) { const e = Math.cos((L - md) * D2R); if (e < .35) continue; const p = PR(dome(q * .14, L + step * .5)), w = .016 * k * e, h = .012 * k; st += `M${num(p[0] - w)} ${num(p[1] - h)}L${num(p[0])} ${num(p[1] + h)}L${num(p[0] + w)} ${num(p[1] - h)}`; }
    if (st) st = `<path d="${st}" fill="none" stroke="${d}" stroke-width="${R1(.008 * k)}" opacity=".7"/>`;
    let band = ""; if (liv) { const B = (v, w, c) => brush(Array.from({ length: 13 }, (_, j) => PR(dome(v, md - 88 + 176 * j / 12))), Array(13).fill(w * k), c); band = B(.3, .062, M.cord) + B(.3, .036, f); let z = ""; for (let L = Math.ceil((md - 80) / 12) * 12; L < md + 80; L += 12) { const e = Math.cos((L - md) * D2R), p = PR(dome(.3, L)), r = .02 * k; if (e > .15) z += `M${num(p[0])} ${num(p[1] - r)}L${num(p[0] + r * e)} ${num(p[1])}L${num(p[0])} ${num(p[1] + r)}L${num(p[0] - r * e)} ${num(p[1])}Z`; } band += `<path d="${z}" fill="${d}"/>`; }
    hat += DB(D, f, rb + rl + st + band + rimOn(D) + seaOn(D, .4));
    // the turned-up edge, a soft roll
    const roll2 = [[0, 1.0], [.18, 1.045], [.5, 1.062], [.82, 1.05], [1, 1.005]], fr = roll2.map(([v, g]) => Array.from({ length: N + 1 }, (_, j) => { const L = lon(j); return PR(R3(L, ed(L) - fold * v, RX * g, RZ * g)); })), FD = poly([...fr[0], ...fr.slice(1, 4).map((r) => r[N]), ...fr[4].slice().reverse(), ...fr.slice(1, 4).reverse().map((r) => r[0])]);
    let fb = ""; const s2 = ola ? 7.5 : 9; for (let L = Math.ceil((md - 88) / s2) * s2; L < md + 88; L += s2) { const e = Math.cos((L - md) * D2R); fb += brush(roll2.map(([v, g]) => PR(R3(L, ed(L) - fold * v, RX * g, RZ * g))), [.004, .011, .012, .011, .004].map((v) => v * k * (.4 + .6 * e)), d, .8); if (e > .4) fb += brush(roll2.slice(1, 4).map(([v, g]) => PR(R3(L + s2 * .45, ed(L) - fold * v, RX * g, RZ * g))), [.003, .012, .003].map((v) => v * k * e), l, .85); }
    const flap = (g) => {   // an ear flap with its cord and tassel; it follows the cheek
      const L0 = g * 86, zc = R3(L0, .1, RX, RZ)[2], y1 = .33, rows = [[0, 38, 1.02], [.25, 37, 1.03], [.5, 33, 1.0], [.75, 25, .955], [.93, 14, .92], [1, 5, .91]], A = [], B = [], fl = clamp(lag * g * s, -.03, .05) + .02 * Math.max(0, lagY * 8); for (const [v, w, r] of rows) { const y = (L) => lerp(ed(L) - .03, y1, v), q = r + fl * v * 1.6; const lm = zc < -.1 ? (l0) => l0 : (l0) => { const dl = ((l0 - md + 540) % 360) - 180; return Math.abs(dl) > 91 ? md + Math.sign(dl) * 91 : l0; }, Z = [-1, -.6, -.2, .2, .6, 1].map((u) => { const l0 = lm(L0 + u * w); return PR(R3(l0, y(l0), RX * q, RZ * q)); }), hx = (p) => p[0] * cr + p[1] * sr; Z.sort((p1, p2) => hx(p1) - hx(p2)); A.push(Z[0]); B.push(Z[5]); }
      const D2 = curve([...A, ...B.reverse()], [0, 11]), tip = PR(R3(L0, y1, RX * (.91 + fl * 1.6), RZ * (.91 + fl * 1.6))); at[g < 0 ? "cordR" : "cordL"] = tip;
      let art = ""; for (const w of [-26, -13, 0, 13, 26]) { const p = rows.slice(0, 5).map(([v, , r], i) => { const L = L0 + w * (1 - .55 * v); return i > 3 && Math.abs(w) > 20 ? null : PR(R3(L, lerp(ed(L) - .03, y1, v), RX * r, RZ * r)); }).filter(Boolean); art += brush(p, p.map((_, i) => (.6 + .5 * Math.sin(i)) * .011 * k), d, .7); }
      art += line(curve([...A.slice(1), ...B.slice(0, -1)].map(([x, y]) => [lerp(x, (A[2][0] + B[3][0]) / 2, .13), lerp(y, (A[2][1] + B[3][1]) / 2, .1)]), [], false), .016 * k, M.cord);
      let cd = ""; if (o.cord !== false) { const len = .4, sw = (lag * 2.2 + .02 * Math.sin(t * 2.3 + g)), hang = [0, .35, .7, 1].map((u) => [tip[0] + (sw * u * u + .012 * Math.sin(u * 5 + g)) * k, tip[1] + (len * u + lagY * u * u * 1.4) * k]), e = hang[3]; cd = brush(hang, Array(4).fill(.03 * k + lw * .9), E.ink) + brush(hang, Array(4).fill(.03 * k), l) + `<path d="${curve([[e[0] - .02 * k, e[1] - .02 * k], [e[0] + .02 * k, e[1] - .02 * k], [e[0] + (.055 + sw * .4) * k, e[1] + .12 * k], [e[0] + sw * .4 * k, e[1] + .135 * k], [e[0] + (-.055 + sw * .4) * k, e[1] + .12 * k]], [2, 4])}" fill="${f}" stroke="${E.ink}" stroke-width="${R1(lw * .7)}" stroke-linejoin="round"/>` + [-.02, .015].map((x) => brush([[e[0] + x * k, e[1] + .01 * k], [e[0] + (x * 1.6 + sw * .4) * k, e[1] + .11 * k]], [.002 * k, .012 * k], d, .8)).join(""); }
      return [zc, cd + DB(D2, f, art + rimOn(D2) + seaOn(D2, .4), lw * .95, [.035, -.03])]; };
    if (liv) for (const g of [-1, 1]) { const [z, svg] = flap(g); if (z < -.1 && a < 100) hatBack += svg; else if (z < -.1 && a >= 100) back += svg; else hat += svg; }
    if (ola && a > 100) hat = fringe + hat; const foldArt = DB(FD, f, fb + rimOn(FD) + seaOn(FD, .4), lw * .95, [.04, -.03]);
    hat += foldArt; { const L = Array.from({ length: 9 }, (_, j) => { const q = lon(3 + j * 18 / 8); return PR(R3(q, ed(q) + .02, RX * .96, RZ * .96)); }); if (a < 100) hat = fillP(poly([...L, ...Array.from({ length: 9 }, (_, j) => { const q = lon(21 - j * 18 / 8); return PR(R3(q, ed(q) - .04, RX * .98, RZ * .98)); })]), mix(M.skinS, E.ink, .22), .55) + hat; }   // the shadow it throws on the brow
    if (o.snow) for (let i = 0; i < 26; i++) { const L = hash(i * 3.1 + seed) * 360, v = .1 + .8 * hash(i * 5.3 + seed), p = dome(v, L); if (p[2] < .03 && v < .8) continue; const q = PR(p); hat += `<path d="${curve(blob(q[0], q[1], (.014 + .018 * hash(i)) * k, (.01 + .01 * hash(i + 7)) * k, i, .2, 7))}" fill="${M.snowL}" opacity="${R1(o.snow * 9) / 10}"/>`; }
    crown[1] = top; crown[0] = 0;
  }
  // ---- ears ----
  const ear = (key, far) => {
    const [ex, ey, es] = K(key); if (gran || (liv && capOn)) { if (!far) at.ear = P([ex, ey], -.06); return ""; } if (far && a > 22 && a < 150) return ""; if (liv && a > 150) { if (!far) at.ear = P([ex, ey]); return ""; }
    const r = C.earR * es, d = far ? 1 : -1, q = a > 100 ? -d : d, e = [[.45, -.75], [-.1, -1.02], [-.7, -.85], [-1, -.2], [-.85, .5], [-.35, 1], [.2, .95], [.55, .4]].map(([x, y]) => P([ex - q * x * r * .95, ey + y * r], -.06));
    if (!far) at.ear = P([ex, ey], -.06); const D = curve(e);
    return fillP(D, mix(M.skin, M.blush, .22)) + fillP(curve([[-.02, -.5], [-.6, -.36], [-.56, .24], [-.16, .5], [-.3, 0]].map(([x, y]) => P([ex - q * x * r * .92, ey + y * r], -.06))), M.skinS, .8) + brush([[-.1, -.56], [-.62, -.36], [-.54, .2], [-.18, .44]].map(([x, y]) => P([ex - q * x * r * .92, ey + y * r], -.06)), [.002, .011, .01, .003].map((v) => v * k), mix(M.skinS, E.ink, .5)) + line(D, lw * .9);
  };
  const ears = ear("ear", false) + ear("earF", true);
  // ---- face ----
  let f = "", fe = "", un = ""; const eyes = [["eyeN", -1], ["eyeF", 1]], eyeAt = {};
  if (showSkin) {
    f += `<clipPath id="${id}"><path d="${skD}"/></clipPath>` + fillP(skD, M.skin) + `<g clip-path="url(#${id})">`;
    if (a < 112) { const lx = s * lt > 0 ? 1 : -1; const c0 = K(lx > 0 && a < 45 ? "blushF" : "blush"), fx = a < 60 ? lerp(.08 * lx, .2, sm(0, 35, a)) : .26; f += fillP(curve(blob(...Pf([c0[0] - lx * .012, c0[1] - .055]), .085 * k * (lx > 0 && a < 45 ? .5 + .5 * front : 1), .036 * k, seed + 2, .12)), M.skinL, .5) + (capOn || gran ? "" : fillP(curve(blob(...Pf([fx, -.155]), .12 * k * (.4 + .6 * Math.max(.2, front)), .045 * k, seed + 5, .14)), M.skinL, .42)); }
    f += tone(sk, skz, P, M.skinS, seed, side0, s * lt);
    if (a < 112) for (const [b, f0] of [["blush", 1], ["blushF", .9]]) { const p = K(b); for (const [z, op] of [[1.3, .18], [1, .18], [.7, .2]]) f += fillP(curve(blob(...Pf(p), (gran ? .07 : .092) * z * k * f0 * (b === "blushF" ? .35 + .65 * Math.max(0, front) : 1), (liv ? .074 : .064) * z * k, seed + 3 + z * 7, .05)), M.blush, X.bl * op * (gran ? .7 : 1)); }
    if (puff > 0 && a < 112) { const [bx, by] = K("blush"); f += fillP(curve(blob(...Pf([bx - .03, by + .05]), .125 * k, .11 * k, 4, .06)), M.skinL, .5 * puff) + brush([[bx - .13, by + .1], [bx - .02, by + .185], [bx + .09, by + .1], [bx + .12, by + .02]].map(Pf), [.002, .017, .014, .002].map((v) => v * k * puff), M.skinS); }
    if (ola && a < 100) for (let i = 0; i < 15; i++) { const g = i % 2 ? 1 : -1, c0 = K(g < 0 ? "blush" : "blushF"), np = K("nose"), q = Pf([lerp(c0[0], np[2][0], hash(i * 2.3) * .75), c0[1] - .03 - .05 * (hash(i * 5.1) - .3)]); f += `<circle cx="${R1(q[0])}" cy="${R1(q[1])}" r="${R1((.006 + .004 * hash(i)) * k)}" fill="${mix(M.skinS, HC.d, .4)}" opacity=".7"/>`; }   // freckles
    for (let i = 0; i < 9; i++) { const q = Pf([(hash(seed + i * 3.1) - .5) * .6 + .06 * front, hash(seed + i * 4.7) * .7 - .22]); f += `<circle cx="${R1(q[0])}" cy="${R1(q[1])}" r="${R1(.0035 * k * (1 + hash(i)))}" fill="${i % 3 ? M.skinS : M.skinL}" opacity=".3"/>`; }
    const tir = Math.max(X.tired, gran ? .9 : 0); if (tir > 0) for (const [key, sd] of eyes) if (key === "eyeN" ? a < 100 : a < 45) { const [ex, ey, w, h] = K(key); f += (gran ? "" : fillP(curve([[-.4, .55], [0, .72], [.4, .5], [.26, .98], [-.1, 1.12]].map(([u, v]) => Pf([ex + sd * u * w, ey + v * h])), [0, 2]), mix(M.skinS, M.scarf, .3), .5 * tir)) + brush([[-.46, .62], [-.1, 1.04], [.3, .92]].map(([u, v]) => Pf([ex + sd * u * w, ey + v * h])), [.002, .011, .002].map((v) => v * k * tir), M.skinS, .9); }
    if (gran) {   // a long life: folds from the nose, crow's feet, brow, chin
      const np = K("nose"), m = K("mouth"), W = (L, w = .009, op = .9) => { f += brush(L.map(Pf), L.map((_, i) => (i === 0 || i === L.length - 1 ? .001 : w) * k), mix(M.skinS, E.ink, .25), op); };
      W([[np[3][0] - .06, np[2][1] - .03], [m[0] - m[2] - .05, m[1] - .06], [m[0] - m[2] - .055, m[1] + .02]], .012); if (a < 60) W([[np[2][0] + .06 + .02 * front, np[2][1] - .03], [m[0] + m[3] + .05, m[1] - .06], [m[0] + m[3] + .045, m[1] + .02]], .011);
      if (a < 100) { const [ex, ey, w] = K("eyeN"); for (const [dy, l] of [[-.02, .05], [.012, .06], [.04, .045]]) W([[ex - w * .58, ey + dy], [ex - w * .58 - l * .5, ey + dy * 1.7], [ex - w * .58 - l, ey + dy * 2.6]], .007, .8); }
      if (a < 45) { const [ex, ey, w] = K("eyeF"); for (const [dy, l] of [[-.02, .045], [.015, .05]]) W([[ex + w * .58, ey + dy], [ex + w * .58 + l * front, ey + dy * 2.4]], .006, .8); }
      for (const [y, w, dx] of [[-.215, .15, 0], [-.18, .11, .02]]) W([[np[0][0] + dx - w, y + .012], [np[0][0] + dx, y - .006], [np[0][0] + dx + w * front, y + .01]], .008, .8);
      W([[m[0] - .05, m[1] + .1], [m[0], m[1] + .088], [m[0] + .05 * Math.max(.3, front), m[1] + .1]], .008, .7);
      for (const u of [-.6, -.2, .25, .6]) W([[m[0] + u * m[u < 0 ? 2 : 3], m[1] - .045], [m[0] + u * .9 * m[u < 0 ? 2 : 3], m[1] - .018]], .006, .6);
    }
    f += rimOn(skD) + seaOn(skD) + `</g>`;
    for (const [key, side] of eyes) {
      const e = K(key), vis = key === "eyeN" ? 1 - sm(108, 122, a) : 1 - sm(46, 56, a); eyeAt[key] = Pf(e);
      if (vis > .02) { const z = eye(e, side, C, X, { Pf, k, blink, look: [Math.max(-.95, Math.min(.95, ((o.look?.[0] ?? 0) * s) + X.lx)), Math.max(-.95, Math.min(.95, (o.look?.[1] ?? 0) + X.ly))], s, mom: gran }); if (key === "eyeN" && a < 95 || a < 16) un += z; else fe += z; }
    }
    const np = K("nose"); at.nose = Pf([np[2][0], np[2][1] - .02]); const mk = K("mouth"); if (puff > 0) mk[0] += .012 * chew * .3;
    fe += nose(np, Pf, k, a, yaw, C, false) + mouth(mk, X, talk, Pf, k, lw, C, false, s, liv);
    if (liv && o.porridge > 0 && a < 100) { const [cx, cy, wn, wf] = mk; for (const [u, dy, r] of [[-1.25, -.03, .026], [-1.35, .02, .018], [-.6, .075, .026], [.1, .085, .02], [.8, .06, .022], [1.3, -.02, .024], [-.2, -.062, .016], [.55, -.07, .014]]) { const q = Pf([cx + u * (u < 0 ? wn : wf) * X.mw, cy + dy + (dy > 0 ? X.mo * .6 : -.01)]); fe += fillP(curve(blob(q[0], q[1], r * k * 1.7 * clamp(o.porridge), r * k * 1.4 * clamp(o.porridge), u * 9 + 20, .22, 8)), M.porr) + brush([[q[0] - r * .6 * k, q[1] + r * .5 * k], [q[0], q[1] + r * .85 * k], [q[0] + r * .6 * k, q[1] + r * .5 * k]], [.001, .007, .001].map((v) => v * k), M.porrD); } }
    fe = `<g clip-path="url(#${id})">${fe}</g>` + un;
    for (const [key, side] of eyes) if (key === "eyeN" ? a < 100 : a < 52) fe += brows(K(key), side, C, X, Pf, k, Math.max(o.blink ?? 0, X.shut * .5), gran ? mix(HC.d, E.ink, .15) : mix(HC.d, E.ink, ola ? .3 : .12));
    const tv = o.tear ?? X.tear; if (tv > 0 && tv < 1) for (const [key, side] of eyes) { const w = o.tearSide ?? "near"; if ((w === "both" || (w === "near") === (key === "eyeN")) && (key === "eyeN" ? a < 100 : a < 50)) fe += tearOf(K(key), side, tv, Pf, k); }
  }
  const NT = K("neck"); Object.assign(at, { crown: P(crown, .02), chin: skP[11], mouth: Pf(K("mouth")), neckTop: P(NT, -.05), forehead: a < 60 ? Pf([lerp(0, .2, a / 60), -.16]) : P([sk[2][0], -.12]) }); at.throat = [at.neckTop[0], at.neckTop[1] + .2 * k]; at.nose ??= at.mouth;
  at.eyeL = (s > 0 ? eyeAt.eyeN : eyeAt.eyeF) ?? P([0, 0]); at.eyeR = (s > 0 ? eyeAt.eyeF : eyeAt.eyeN) ?? P([0, 0]);
  logHead({ owner: o.owner ?? "draug-" + who, head: [o.x, o.y], rot: roll, headH: k, headW: .95 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([NT[0], NT[1] + .3], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  const ink2 = showSkin ? f + line(skD, lw * (1 - .75 * sm(131, 139, a))) + fe : "";
  const backView = a > 92;
  if (gran) return { back, front: hairCap + ink2 + over, at };
  if (backView) return { back, front: hairCap + hatBack + ink2 + (capOn ? ears + (ola ? "" : "") : ears) + (ola && capOn ? "" : fringe) + hat, at };
  return { back, front: hatBack + (capOn && !liv ? hairCap : hairCap) + ears + ink2 + fringe + hat + over, at };
}
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function tone(sk, z, P, col, seed, w0, lit) {   // the shadow side: a hand-cut band under the hairline and up the cheek away from the lamp
  const near = [16, 15, 14, 13, 12, 11], ins = [.012, .045, .058, .055, .045, .02], cheek = (I, d, op) => fillP(curve(I.map((i) => P(sk[i], z[i])).concat(I.slice().reverse().map((i, j) => { const w = ins[5 - j] * (1 + .25 * (hash(seed + i) - .5)); return P([sk[i][0] + d * (i === 11 ? .04 : w), sk[i][1] - (i === 11 ? .015 : w * .5)], z[i]); })), [0, 5, 6, 11]), col, op);
  let s = cheek(near, 1, lerp(.4, lit > 0 ? .7 : .3, w0)); if (w0 < 1 || lit < 0) s += cheek([2, 4, 6, 8, 10, 11], -1, lerp(.4, lit < 0 ? .5 : 0, w0));
  const h = [16, 17, 18, 0, 1, 2].map((i) => P(sk[i], z[i])), h2 = [2, 1, 0, 18, 17, 16].map((i, j) => P([sk[i][0] - (i === 2 ? .02 : i === 16 ? -.02 : 0), sk[i][1] + [.0, .045, .07, .05, .045, .02][j]], z[i]));
  return s + fillP(curve(h.concat(h2), [0, 3, 5, 6, 8, 11]), col, .6);
}
function eye(e, side, C, X, q) {
  const [cx, cy, w, h, tl, pr] = e, { Pf, k } = q, B = q.blink, up = h * .56 * X.open + h * .06, lo = h * .44 * (1 - X.low), c = (u, v) => [cx + side * u * w, cy + v], base = (u) => -tl * u;
  const U = [[-.5 + .06 * pr, .0], [-.36, -.62 - pr * .25], [-.1, -.98], [.16, -.95], [.36, -.55], [.5, 0]], L = [[.5, 0], [.3, .62], [.02, .98], [-.28, .82 + pr * .1], [-.5 + .06 * pr, .0]];
  const close = (u) => base(u) + lerp(lo * .62, -h * .42, X.hap) * (1 - 4 * u * u) + X.hap * h * .16;
  const Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, close(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + v * lo, close(u), B * (X.hap ? 1 : .85))));
  let s = "";
  // the lid with its crease
  const cre = U.map(([u, v]) => c(u * 1.02, base(u) - (up * lerp(1, .7, B) * -v) - .02 - .012 * (1 - Math.abs(u) * 1.2)));
  s += fillP(curve([...cre, ...Up.slice().reverse()].map(Pf), [0, 5, 6, 11]), mix(M.skinS, M.lip, .2), q.mom ? .55 : .35) + brush(cre.slice(1).map(Pf), [.003, .006, .006, .005, .002].map((v) => v * k * (q.mom ? 1.1 : .9)), mix(M.skinS, E.ink, .55), q.mom ? 1 : .7);
  if (B < .97) {
    const D = curve(Up.concat(Lo.slice(1, -1)).map(Pf), [0, 5]), id = uid("e");
    s += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, M.white) + `<g clip-path="url(#${id})">`;
    s += fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => c(u, base(u) + v * up * .64))).map(Pf), [0, 5, 6, 11]), mix(M.skinS, M.white, .42), .65);
    const ir = C.irisR * X.iris, ix = cx + q.look[0] * (w * .5 - ir * .55) * .9 - side * .004, iy = cy - h * .06 + q.look[1] * h * .26, sq = lerp(1, .55, pr);
    s += fillP(curve(blob(...Pf([ix, iy]), ir * k * sq, ir * k * 1.04, 3, .02, 12)), E.ink) + fillP(curve(blob(...Pf([ix, iy + ir * .1]), ir * .8 * k * sq, ir * .78 * k, 5, .03, 10)), M.iris) + fillP(curve(blob(...Pf([ix, iy + ir * .42]), ir * .5 * k * sq, ir * .3 * k, 8, .05, 9)), mix(M.iris, M.skinL, .4), .8) + fillP(curve(blob(...Pf([ix, iy - ir * .04]), ir * .52 * k * sq, ir * .54 * k, 7, .03, 10)), M.pupil);
    s += fillP(curve(blob(...Pf([ix - ir * .34 * q.s, iy - ir * .38]), .0145 * k, .016 * k, 2, .08, 8)), E.glint) + `<circle cx="${R1(Pf([ix + ir * .36 * q.s, iy + ir * .34])[0])}" cy="${R1(Pf([ix, iy + ir * .34])[1])}" r="${R1(.006 * k)}" fill="${E.glint}" opacity=".7"/></g>`;
  }
  s += brush(Lo.map(Pf), [.005, .007, .008, .006, .004].map((v) => v * k), E.ink);
  const W = C.lash * k * (X.hap && B > .9 ? .9 : 1), e5 = Up[5], wg = C.wing;
  s += brush([...Up.slice(0, 5), [e5[0], e5[1] - .003], c(.52 + .12 * wg, e5[1] - cy - .012 * wg + .008 * B)].map(Pf), [.12, .6, .92, 1, .95, .65, .06].map((v) => v * W), E.ink);
  if (q.mom || C === LIV) for (const [u, l] of B > .6 ? [[.18, .03], [.34, .036], [.47, .034]] : [[.42, .026], [.5, .028]]) { const i = B > .6 ? c(u, close(u)) : c(u, base(u) - up * (u < .45 ? .45 : .12)); s += brush([i, [i[0] + side * l * .7, i[1] + (B > .6 ? l * .5 : -l * .6)]].map(Pf), [.009 * k, .001 * k], E.ink); }   // a few lashes
  return s;
}
function tearOf([cx, cy, w, h], side, v, Pf, k) {
  const wl = Math.min(1, v / .3), y0 = cy + h * .42;
  if (v <= .3) { const p = Pf([cx + side * w * .1, y0]), r = .021 * k * wl; return `<path d="M${R1(p[0] - r * 2.6)},${R1(p[1] - r * .9)}Q${R1(p[0])},${R1(p[1] + r * 1.7)} ${R1(p[0] + r * 2.6)},${R1(p[1] - r * .9)}Q${R1(p[0])},${R1(p[1] + r * .2)} ${R1(p[0] - r * 2.6)},${R1(p[1] - r * .9)}Z" fill="${E.tear}" opacity=".92"/>`; }
  const u = (v - .3) / .7, y = lerp(y0 + .03, .43, u * u * .6 + u * .4), x = cx + side * w * (.1 + .12 * u), r = .026 * (u > .85 ? (1 - u) / .15 : 1), q = (dx, dy) => Pf([x + dx * r, y + dy * r]);
  return brush([Pf([cx + side * w * .1, y0]), Pf([x - side * .004, (y + y0) / 2]), q(0, -1)], [.004, .01, .008].map((z) => z * k * (1 - u * .5)), E.tear, .6) + `<path d="${curve([q(0, -2.4), q(.75, -.4), q(.8, .6), q(0, 1.2), q(-.8, .6), q(-.75, -.4)], [0])}" fill="${E.tear}" stroke="${mix(M.skinS, E.ink, .3)}" stroke-width="${R1(.006 * k)}"/>`;
}
function brows([cx, cy, w], side, C, X, Pf, k, B, col) {
  const f = w / .215, b = C.brow, up = X.open > 1 ? (X.open - 1) * .05 : 0, sk2 = X.skew * (side < 0 ? .024 : -.012), p = ([x, y], l) => Pf([cx - side * x * f, cy + y - l - sk2 - up + B * .008]);
  X = { ...X, bi: X.bi * 1.3, bo: X.bo * 1.5, ba: X.ba * 1.3 }; const o = p(b.o, X.bo), m = p(b.m, (X.bi + X.bo) / 2 + X.ba), i = p([b.i[0] + X.kn, b.i[1]], X.bi), om = p([(b.o[0] + b.m[0]) / 2 - .004, (b.o[1] + b.m[1]) / 2 - .014], X.bo * .8 + X.ba * .6), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .005], X.bi * .7 + X.bo * .1 + X.ba * .6);
  let s = brush([o, om, m, mi, i], [.12, .72, 1, .98, .55].map((v) => v * b.w * k), col);
  if (X.kn > .008 && side < 0) for (const d of [-1, 1]) s += brush([[cx + .19 + d * .022, cy - .13], [cx + .19 + d * .014, cy - .07]].map(Pf), [.002, .008].map((v) => v * k), M.skinS);
  return s;
}
function nose(p0, Pf, k, a, yaw, C, mom) {
  let p = p0; if (a < 14) { const q = a / 35, z = C.nose[0].map((v, i) => [lerp(v[0], C.nose[1][i][0], q), lerp(v[1], C.nose[1][i][1], q)]), v = a / 14; p = z.map((r, i) => [lerp(r[0] * (yaw < 0 ? -1 : 1), r[0], v), r[1]]); }
  const op = 1 - sm(60, 76, a), col = mix(M.lip, E.ink, .55);
  if (op <= .02) return a < 100 ? brush([[.395, .2], [.38, .188], [.366, .2]].map(Pf), [.004, .012, .004].map((v) => v * k), col) : "";
  const tip = p[2], hl = Pf([tip[0] + .012, tip[1] - .045]);
  return fillP(curve([[tip[0] - .034, tip[1] + .012], [tip[0] + .004, tip[1] - .01], [p[3][0] + .02, p[3][1] - .006], [p[3][0], p[3][1] + .022]].map(Pf)), M.skinS, .7 * op) + brush(p.map(Pf), (mom ? [.003, .01, .015, .006] : [.004, .011, .017, .006]).map((v) => v * k), col, op) + fillP(curve(blob(hl[0], hl[1], .014 * k, .02 * k, 4, .1, 8)), M.skinL, .75 * op);
}
function mouth(m, X, talk, Pf, k, lw, C, mom, s0, gap) {
  const [cx, cy, wn, wf] = m, wide = X.mw * 1.14 * (1 - talk * .14 * (1 - X.mr)), mo = X.mo + talk * C.talk * (1 - X.lau * .5), bow = X.ms * .042, N = 9, up = [], lo = [], ty = X.lau * -.045;
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + (u < 0 ? u * wn : u * wf) * wide, arc = 1 - u * u, y = cy + X.my + ty + bow * (arc * 2 - 1) * (bow > 0 ? 1 : .8), o = Math.max(0, arc) ** lerp(.5, .36, X.lau) * mo; up.push([x, y - o * (.42 + .2 * X.mr) * (1 - X.lau)]); lo.push([x, y + o * lerp(.75 - .1 * X.mr, 1.15, X.lau)]); }
  let s = ""; const th = .0175 * k, lower = (h, op) => fillP(curve([...lo.slice(1, -1), ...lo.slice(1, -1).reverse().map(([x, y], i) => [x, y + h * (1 - ((i - 3) / 4) ** 2)])].map(Pf), [0, 6, 7, 13]), M.lip, op);
  if (!X.lau || mom) s += lower(mom ? .034 : .026, mom ? .75 : .5);
  if (mom) s += fillP(curve([...up.slice(1, -1), ...up.slice(1, -1).reverse().map(([x, y], i) => [x, y - .019 * (1 - ((i - 3) / 4) ** 2) * (1 - .4 * (i === 3 ? 1 : 0))])].map(Pf), [0, 6, 7, 13]), M.lip, .7);
  if (mo > .004) { const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .5 ? [] : [0, N - 1]), id = uid("m"); s += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, M.mouthIn) + (mo > .02 ? `<g clip-path="url(#${id})">${X.lau > .4 && mo > .035 ? fillP(curve([...up, ...up.slice().reverse().map(([x, y], i) => [x, y + mo * .3 * (1 - ((i - 4) / 4.4) ** 2)])].map(Pf), [0, 8, 9, 17]), M.white) + (gap ? line(curve([Pf([cx + .008, cy + ty - .02]), Pf([cx + .008, cy + ty + mo * .36])], [], false), .022 * k, M.mouthIn) : "") : ""}${fillP(curve(blob(...Pf([cx, cy + ty + mo * lerp(.8, 1.05, X.lau)]), Math.max(wn, .04) * wide * .72 * k, mo * lerp(.5, .42, X.lau) * k, 4, .06)), M.tongue)}</g>` : "") + line(D, lw * .66, E.ink); }
  else s += brush(up.map(Pf), [.25, .6, .85, 1, 1, 1, .85, .6, .25].map((v) => v * th), mix(E.ink, M.lip, .16));
  if (X.press > 0 && mo <= .004) s += brush([[-.4, .038], [0, .044], [.4, .038]].map(([u, d]) => Pf([cx + (u < 0 ? u * wn : u * wf) * wide, cy + X.my + d])), [.002, .008, .002].map((v) => v * k), M.skinS, .9 * X.press);
  if (X.ms > .5) for (const [i, w] of [[0, wn], [N - 1, wf]]) if (w > .03) { const c = up[i], d = i ? 1 : -1; s += brush([[c[0] - d * .004, c[1] - .014], [c[0] + d * .016, c[1] - .002], [c[0] + d * .012, c[1] + .016]].map(Pf), [.001, .009, .002].map((v) => v * k * clamp((X.ms - .4) * 2)), mix(M.skinS, E.ink, .4)); }   // the corner of a smile
  void s0; return s;
}
export const olaHead = (o) => head(o, "ola");
export const livHead = (o) => head(o, "liv");
export const granHead = (o) => head(o, "gran");
export const HEADS = { ola: olaHead, liv: livHead, gran: granHead };
