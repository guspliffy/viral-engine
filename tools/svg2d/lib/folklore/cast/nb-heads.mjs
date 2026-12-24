// Come tomorrow: THE THREE FACES (ashaHead, raviHead, momHead). Hand-cut key drawings after key-i1-v3 / key-i7-v2, blended by yaw. P1, 23 Dec 2026. Grown out of wen-kids-heads.mjs + kun-heads.mjs; hair, brows, face shapes are new.
// ============================== USAGE ==============================
//   import { ashaHead, raviHead, momHead, blinkAt } from "./folklore/cast/nb-heads.mjs";      NB.resetIds(); NB.mood(..) first, once per frame (every colour comes from NB.M, so moods and blends just work)
//   const h = ashaHead({ x, y, k, yaw: 0, pitch: 0, roll: 0, expr: "hushFear", look: [.6, 0], blink: blinkAt(t, 1), talk: 0..1, t, seed, past })  -> { back, front, at }
//   DRAW: h.back, body, h.front, hands.   (people of base/people/nale-ba.mjs do that by themselves: give the same options as st.face / o.face of a move)
//   x, y = head centre px; k = px per hh (crown to chin); yaw + = faces screen right (0 front, 35 3/4, 85 profile, 180 back; minus = mirrored), pitch + = looks down (-20..25), roll + = tips clockwise
//   expr: name | { from, to, u } (a blend; from / to names or objects) | { name, ...fields }   fields: see B0
//     all three     calm talk asleep
//     ASHA_EXPR     hushFear listening proud shout doubt thinking tearfulHope happyShut | worried grin nod
//     RAVI_EXPR     joy hope giggle proud startled horror | listening serious sad
//     MOM_EXPR      loving serious playful hurry smileBack (the smile that turns round once) | kiss
//   look [-1..1, -1..1] SCREEN directions; talk 0..1 opens the mouth; blink 0..1 (blinkAt(t, seed): uneven seeded blinks)
//   tear 0..1: 0..0.3 it wells up on the lower lid, 0.3..1 it runs down the cheek and is gone at 1.  tearSide "near" | "far" | "both" (default near = the eye closer to us)
//   light 1 | -1 = the lamp stands screen right | left (shadow side goes opposite);  rim: colour | null = a thin hard edge of light on that side
//   nose: { chalk: 0..1 } Asha: Mom's white chalk dot on the nose (10).   The braids belong to the body (makeAsha): for a close shot use the whole person with a big k
//   past: (t) => ({ x, y, roll }) = the head earlier: loose strands lag behind it
//   at = { crown, chin, mouth, nose, eyeL, eyeR (screen left / right), neckTop, throat, ear, forehead } screen px [x, y].   Cost at k 300: Asha about 24 KB, Ravi 20 KB, Mom 28 KB.
// ===================================================================
import * as NB from "../../legend-nb-look.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = NB;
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
// hair: 0 crown 1-3 far side down 4 5 far low 6 under (hidden) 7 near bottom 8 near low 9 10 11 near side up
// lost profile (130) and back (180): a cheek with its cheekbone and the jaw that runs back to the ear; the ear is drawn over it
const BACKS = [
  [[.36, -.21], [.382, -.185], [.402, -.13], [.408, -.07], [.4, -.01], [.418, .05], [.43, .11], [.422, .18], [.4, .245], [.37, .305], [.32, .36], [.265, .39], [.2, .395], [.15, .365], [.125, .28], [.15, .12], [.235, -.02], [.29, -.1], [.33, -.165]],
  [[.39, -.21], [.405, -.185], [.418, -.13], [.422, -.07], [.418, -.01], [.43, .05], [.436, .11], [.425, .17], [.405, .22], [.385, .26], [.36, .3], [.34, .3], [.33, .29], [.32, .26], [.31, .2], [.33, .1], [.36, -.02], [.375, -.1], [.385, -.165]]];
const ASHA = {
  skin: [
    [[0, -.375], [.13, -.262], [.31, -.105], [.35, -.02], [.362, .06], [.36, .14], [.346, .212], [.322, .276], [.288, .334], [.244, .388], [.165, .45], [0, .5], [-.165, .45], [-.288, .334], [-.354, .17], [-.356, .02], [-.31, -.105], [-.2, -.205], [-.09, -.282]],
    [[.15, -.31], [.24, -.25], [.345, -.13], [.378, -.04], [.39, .05], [.394, .13], [.386, .2], [.372, .262], [.348, .324], [.314, .376], [.24, .45], [.115, .5], [-.03, .472], [-.148, .404], [-.232, .306], [-.262, .17], [-.2, .03], [-.1, -.09], [.04, -.2]],
    [[.27, -.35], [.335, -.28], [.375, -.17], [.386, -.06], [.366, .025], [.436, .15], [.388, .19], [.398, .25], [.374, .284], [.384, .322], [.35, .425], [.25, .486], [.14, .455], [.04, .395], [-.035, .3], [-.05, .14], [.06, 0], [.16, -.12], [.22, -.23]], ...BACKS],
  cap: [
    [[0, -.49], [.17, -.482], [.34, -.375], [.446, -.17], [.462, .06], [.41, .27], [0, .38], [-.41, .27], [-.462, .06], [-.446, -.17], [-.34, -.375], [-.17, -.482]],
    [[.03, -.505], [.2, -.45], [.34, -.33], [.41, -.14], [.398, .05], [.36, .2], [0, .36], [-.29, .37], [-.45, .26], [-.54, .03], [-.49, -.25], [-.26, -.46]],
    [[.03, -.505], [.18, -.47], [.315, -.37], [.385, -.2], [.33, .0], [.2, .15], [0, .3], [-.24, .38], [-.44, .25], [-.54, .02], [-.485, -.26], [-.25, -.46]],
    [[0, -.505], [.17, -.475], [.34, -.365], [.415, -.16], [.375, .05], [.28, .25], [.1, .38], [-.2, .4], [-.42, .27], [-.515, .04], [-.48, -.25], [-.25, -.46]],
    [[0, -.49], [.17, -.482], [.345, -.375], [.455, -.16], [.47, .08], [.4, .3], [0, .4], [-.4, .3], [-.47, .08], [-.455, -.16], [-.345, -.375], [-.17, -.482]]],
  // eyes: cx, cy, width, height, outer corner lift, profile 0..1
  eyeN: [[-.19, .045, .222, .15, .016, 0], [-.02, .07, .212, .152, .016, 0], [.27, .06, .108, .134, 0, 1], [.42, .06, .06, .1, 0, 1], [.42, .06, .04, .1, 0, 1]],
  eyeF: [[.19, .045, .222, .15, .016, 0], [.29, .048, .164, .146, .014, 0], [.41, .06, .04, .1, 0, 0], [.43, .06, .02, .1, 0, 0], [.43, .06, .02, .1, 0, 0]],
  nose: [[[-.012, .06], [-.02, .125], [-.036, .19], [.022, .197]], [[.178, .075], [.198, .14], [.25, .206], [.204, .25]], [[.355, .1], [.376, .14], [.41, .185], [.375, .206]], [[.42, .1], [.42, .14], [.42, .18], [.42, .2]], [[.4, .1], [.4, .14], [.4, .18], [.4, .2]]],
  mouth: [[0, .32, .088, .088], [.165, .352, .086, .06], [.354, .286, .076, .012], [.41, .29, .02, .0], [.41, .29, .01, 0]],
  ear: [[-.392, .15, 1], [-.325, .2, 1.1], [-.06, .2, 1.15], [.19, .2, 1.05], [.425, .17, .9]], earF: [[.392, .15, 1], [.36, .16, .5], [.3, .16, .3], [-.36, .17, .5], [-.425, .17, .9]],
  blush: [[-.25, .2], [-.07, .25], [.2, .22], [.36, .22], [.36, .22]], blushF: [[.25, .2], [.33, .22], [.39, .22], [.4, .22], [.4, .22]],
  neck: [[0, .38], [-.05, .38], [-.09, .36], [-.04, .37], [0, .38]], brow: { o: [-.128, -.112], m: [-.03, -.146], i: [.088, -.128], w: .029 }, irisR: .056, lash: .034, earR: .088, wing: .45, talk: .052,
};
const RAVI = {
  skin: [
    [[0, -.31], [.16, -.29], [.32, -.17], [.372, -.03], [.396, .06], [.41, .14], [.408, .225], [.39, .3], [.35, .366], [.29, .418], [.185, .468], [0, .497], [-.185, .468], [-.35, .366], [-.41, .2], [-.392, .02], [-.32, -.17], [-.24, -.25], [-.12, -.3]],
    [[.16, -.33], [.28, -.29], [.392, -.17], [.428, -.04], [.448, .05], [.464, .14], [.466, .22], [.45, .295], [.414, .36], [.36, .414], [.26, .47], [.115, .497], [-.05, .478], [-.19, .418], [-.275, .31], [-.29, .15], [-.23, -.03], [-.12, -.18], [.02, -.29]],
    [[.27, -.35], [.342, -.28], [.392, -.16], [.4, -.045], [.386, .04], [.432, .145], [.402, .196], [.414, .255], [.392, .29], [.402, .332], [.372, .432], [.265, .49], [.13, .47], [.0, .41], [-.08, .31], [-.1, .15], [.01, -.03], [.11, -.16], [.2, -.26]], ...BACKS],
  cap: [
    [[0, -.5], [.19, -.47], [.36, -.36], [.45, -.19], [.45, .0], [.37, .2], [0, .34], [-.37, .2], [-.45, .0], [-.45, -.19], [-.36, -.36], [-.19, -.47]],
    [[.04, -.505], [.22, -.462], [.37, -.35], [.452, -.18], [.42, .0], [.3, .2], [0, .32], [-.27, .31], [-.45, .18], [-.54, -.03], [-.48, -.28], [-.24, -.46]],
    [[.03, -.505], [.2, -.47], [.33, -.38], [.41, -.22], [.33, .0], [.2, .12], [0, .26], [-.26, .33], [-.44, .2], [-.54, -.03], [-.48, -.28], [-.25, -.46]],
    [[0, -.505], [.17, -.475], [.34, -.365], [.415, -.16], [.375, .05], [.28, .23], [.1, .33], [-.2, .36], [-.42, .23], [-.52, .02], [-.48, -.25], [-.25, -.46]],
    [[0, -.5], [.19, -.475], [.36, -.37], [.45, -.16], [.45, .08], [.36, .25], [0, .35], [-.36, .25], [-.45, .08], [-.45, -.16], [-.36, -.37], [-.19, -.475]]],
  eyeN: [[-.192, .06, .226, .174, .008, 0], [.0, .078, .226, .18, .008, 0], [.275, .07, .114, .16, 0, 1], [.42, .06, .06, .1, 0, 1], [.42, .06, .04, .1, 0, 1]],
  eyeF: [[.192, .06, .226, .174, .008, 0], [.32, .052, .164, .172, .006, 0], [.41, .06, .04, .1, 0, 0], [.43, .06, .02, .1, 0, 0], [.43, .06, .02, .1, 0, 0]],
  nose: [[[.0, .13], [-.012, .16], [-.03, .206], [.024, .212]], [[.24, .13], [.262, .165], [.294, .2], [.25, .228]], [[.37, .11], [.39, .155], [.416, .19], [.39, .212]], [[.42, .1], [.42, .14], [.42, .18], [.42, .2]], [[.4, .1], [.4, .14], [.4, .18], [.4, .2]]],
  mouth: [[0, .338, .088, .088], [.225, .348, .084, .058], [.368, .296, .076, .012], [.41, .29, .02, .0], [.41, .29, .01, 0]],
  ear: [[-.432, .13, 1.08], [-.34, .19, 1.22], [-.07, .18, 1.22], [.18, .19, 1.1], [.43, .17, .95]], earF: [[.432, .13, 1.08], [.36, .16, .5], [.3, .16, .3], [-.36, .17, .55], [-.43, .17, .95]],
  blush: [[-.285, .235], [-.09, .27], [.2, .24], [.36, .22], [.36, .22]], blushF: [[.285, .235], [.385, .24], [.4, .22], [.4, .22], [.4, .22]],
  neck: [[0, .38], [-.05, .38], [-.08, .36], [-.04, .37], [0, .38]], brow: { o: [-.112, -.125], m: [-.026, -.158], i: [.078, -.138], w: .026 }, irisR: .062, lash: .032, earR: .092, wing: .15, talk: .056,
};
const MOM = {
  skin: [
    [[0, -.335], [.12, -.232], [.3, -.075], [.33, .012], [.336, .09], [.33, .17], [.314, .24], [.288, .3], [.254, .352], [.208, .402], [.132, .458], [0, .505], [-.132, .458], [-.254, .352], [-.324, .2], [-.335, .07], [-.3, -.075], [-.205, -.175], [-.08, -.262]],
    [[.135, -.3], [.222, -.215], [.32, -.09], [.336, 0], [.338, .07], [.334, .15], [.318, .22], [.294, .28], [.26, .336], [.22, .386], [.155, .458], [.072, .504], [-.035, .466], [-.14, .386], [-.205, .27], [-.225, .1], [-.13, -.045], [-.02, -.135], [.075, -.21]],
    [[.285, -.33], [.34, -.245], [.368, -.14], [.37, -.035], [.352, .045], [.436, .178], [.386, .226], [.394, .285], [.37, .318], [.382, .358], [.352, .455], [.28, .5], [.17, .455], [.08, .38], [.0, .275], [-.02, .1], [.09, -.06], [.19, -.15], [.245, -.24]], ...BACKS],
  cap: [
    [[0, -.49], [.16, -.468], [.32, -.35], [.418, -.13], [.432, .08], [.36, .26], [0, .36], [-.36, .26], [-.432, .08], [-.418, -.13], [-.32, -.35], [-.16, -.468]],
    [[.03, -.495], [.18, -.43], [.31, -.31], [.372, -.12], [.36, .08], [.3, .24], [0, .34], [-.28, .33], [-.44, .2], [-.52, .0], [-.47, -.25], [-.26, -.445]],
    [[.03, -.5], [.18, -.465], [.31, -.37], [.375, -.2], [.33, .0], [.2, .15], [0, .28], [-.24, .33], [-.42, .2], [-.52, .0], [-.475, -.25], [-.26, -.45]],
    [[0, -.5], [.17, -.47], [.33, -.365], [.41, -.16], [.37, .05], [.27, .23], [.1, .34], [-.2, .37], [-.4, .24], [-.49, .02], [-.46, -.24], [-.25, -.455]],
    [[0, -.49], [.16, -.468], [.33, -.35], [.43, -.13], [.44, .08], [.36, .28], [0, .38], [-.36, .28], [-.44, .08], [-.43, -.13], [-.33, -.35], [-.16, -.468]]],
  eyeN: [[-.176, .052, .212, .112, .034, 0], [-.022, .058, .2, .114, .036, 0], [.262, .055, .102, .106, .01, 1], [.39, .06, .06, .1, 0, 1], [.38, .06, .04, .1, 0, 1]],
  eyeF: [[.176, .052, .212, .112, .034, 0], [.25, .052, .142, .108, .028, 0], [.39, .06, .04, .09, 0, 0], [.4, .06, .02, .1, 0, 0], [.4, .06, .02, .1, 0, 0]],
  nose: [[[-.02, .06], [-.016, .14], [-.036, .226], [.0, .25]], [[.155, .045], [.15, .13], [.182, .212], [.122, .245]], [[.33, .1], [.362, .16], [.4, .212], [.36, .228]], [[.38, .1], [.38, .14], [.38, .18], [.38, .2]], [[.38, .1], [.38, .14], [.38, .18], [.38, .2]]],
  mouth: [[0, .338, .102, .102], [.122, .348, .1, .07], [.348, .322, .094, .015], [.38, .31, .02, 0], [.38, .31, .01, 0]],
  ear: [[-.36, .12, .92], [-.27, .165, 1.05], [-.03, .17, 1.1], [.2, .17, 1], [.39, .16, .8]], earF: [[.36, .12, .92], [.3, .15, .5], [.26, .16, .3], [-.3, .17, .5], [-.39, .16, .8]],
  blush: [[-.22, .21], [-.09, .22], [.19, .21], [.36, .22], [.36, .22]], blushF: [[.22, .21], [.268, .2], [.38, .22], [.4, .22], [.4, .22]],
  neck: [[0, .4], [-.08, .4], [-.1, .38], [-.04, .39], [0, .4]], brow: { o: [-.124, -.104], m: [-.03, -.15], i: [.082, -.13], w: .022 }, irisR: .049, lash: .028, earR: .084, wing: 1, talk: .048,
};
const WHO = { asha: ASHA, ravi: RAVI, mom: MOM };
// hair tied to the skull, so nothing jumps when he turns: [root lon, root lat, tip lon, tip lat, tip radius, half width]; lon 0 = over the nose, + = screen right from the front, lat 90 = crown
const FRINGE = [[-70, 36, -66, 4, .5, .085], [-50, 44, -40, 12, .505, .095], [-26, 48, -16, 14, .51, .1], [-4, 48, 10, 17, .51, .1], [16, 46, 32, 14, .51, .095], [38, 44, 50, 15, .505, .085], [58, 38, 66, 4, .5, .08]];
const TUFTS = [[-4, 70, -26, 76, .525, .1], [30, 66, 14, 74, .52, .1], [-44, 66, -62, 66, .53, .11], [70, 58, 78, 60, .53, .11], [-80, 54, -90, 52, .54, .12], [168, 74, 196, 76, .61, .085], [-160, 70, -196, 72, .595, .08], [150, 70, 130, 74, .57, .09], [-130, 62, -140, 62, .6, .13], [140, 58, 146, 58, .58, .13], [-108, 28, -114, 14, .57, .12], [110, 26, 116, 12, .56, .11], [-160, 30, -164, 18, .57, .13], [166, 8, 170, -10, .55, .11], [-150, 2, -152, -18, .55, .11], [138, 0, 140, -18, .54, .1], [-118, -2, -114, -16, .52, .08], [114, -2, 110, -16, .51, .08], [180, -8, 188, -26, .53, .1]];

// ---------- expressions. open = upper lid, low = lower lid pushed up, bi / bo / ba = brow inner / outer / arch lift (+ up), mo = mouth open, ms = smile, mw = width, mr = round, my = down, hap = lids meet in an upward bow, lau = the open mouth hangs from its upper line, bl = blush, shut = lids shut ----------
export const B0 = { open: .9, low: 0, bi: 0, bo: 0, ba: 0, mo: 0, ms: 0.14, mw: .82, mr: 0, my: 0, press: 0, tear: 0, iris: 1, lx: 0, ly: 0, hap: 0, lau: 0, skew: 0, shut: 0, kn: 0, bl: .5 };
const COMMON = { calm: {}, talk: { ms: .05, mw: .85 }, asleep: { shut: 1, bi: .008, bo: -.004, ms: .1, mw: .62 } };
export const ASHA_EXPR = { ...COMMON,
  hushFear: { open: 1.2, low: -.08, bi: .05, bo: -.018, mo: .02, mw: .52, mr: .45, ms: -.34, iris: .84, bl: .25 }, listening: { open: 1.1, low: -.02, bi: .018, bo: .002, ms: -.06, mw: .5, press: 1, iris: .9 },
  worried: { open: 1.0, low: .06, bi: .042, bo: -.018, ms: -.3, mw: .56, bl: .4 }, proud: { open: .82, low: .14, bi: .0, bo: .006, ms: .66, mw: .92, bl: .7 }, grin: { open: .94, low: .2, bi: .014, bo: .012, ms: 1.05, mw: 1.24, mo: .05, lau: .9, bl: .9 }, nod: { open: .92, low: .06, bi: -.006, bo: -.002, ms: .2, mw: .7, press: .6 },
  shout: { open: .5, low: .34, bi: -.018, bo: -.006, kn: .016, mo: .15, mw: 1.1, mr: .3, ms: -.3, bl: .8, shut: .92 }, doubt: { open: .98, low: .1, bi: .036, bo: -.014, skew: .6, mo: .012, ms: -.26, mw: .56, iris: .95 }, thinking: { open: .9, low: .1, bi: -.004, bo: -.004, kn: .01, skew: .35, ms: -.08, mw: .5, press: .5 },
  tearfulHope: { open: 1.04, low: .14, bi: .056, bo: -.022, mo: .022, mw: .74, mr: .2, ms: .34, tear: .28, iris: 1.02, bl: .8 }, happyShut: { shut: 1, hap: .25, bi: .036, bo: -.004, ms: .82, mw: .98, bl: .95 },
};
export const RAVI_EXPR = { ...COMMON, listening: { open: 1.02, low: .04, bi: .03, bo: .01, ms: .05, mw: .72, mo: .02 },
  joy: { open: 1.14, low: .06, bi: .034, bo: .026, ba: .016, mo: .11, mw: 1.24, ms: .5, lau: 1, bl: 1 }, hope: { open: 1.1, low: .02, bi: .044, bo: .004, ba: .006, mo: .03, mw: .66, mr: .4, ms: .3, bl: .8 }, giggle: { open: .9, low: .2, bi: .024, bo: .014, ba: .02, mo: .1, mw: 1.1, ms: .4, hap: 1, shut: 1, lau: 1, bl: 1.1 },
  proud: { open: .82, low: .18, bi: .018, bo: .014, ms: .95, mw: 1.1, bl: .9 }, startled: { open: 1.26, low: -.1, bi: .036, bo: .022, ba: .012, mo: .05, mw: .5, mr: 1, ms: 0, iris: .84, bl: .4 }, horror: { open: 1.42, low: -.24, bi: .085, bo: -.022, ba: .01, mo: .07, mw: .56, mr: .9, ms: -.2, iris: .7, bl: 0 },
  serious: { open: .96, bi: -.002, bo: -.004, ms: -.08, mw: .62, press: .4 }, sad: { open: .92, low: .14, bi: .054, bo: -.026, ms: -.44, mw: .6, bl: .5 },
};
export const MOM_EXPR = { ...COMMON, calm: { open: .9, low: .08, ms: .4, mw: .95 },
  loving: { open: .76, low: .14, bi: .018, bo: -.002, ms: .74, mw: 1.04, bl: .8 }, serious: { open: .94, low: .06, bi: .012, bo: -.008, kn: .004, ms: -.02, mw: .84, press: .4 }, playful: { open: .92, low: .16, bi: .02, bo: .016, ba: .01, skew: .5, ms: .96, mw: 1.08, bl: .8 },
  hurry: { open: 1.02, low: .04, bi: .034, bo: -.004, mo: .018, ms: .1, mw: .8, bl: .5 }, smileBack: { open: .84, low: .16, bi: .026, bo: .004, ms: .92, mw: 1.12, bl: .8 }, kiss: { shut: 1, hap: .15, bi: .02, ms: .3, mw: .5, mr: .3, bl: .8 },
};
const EXPR = { asha: ASHA_EXPR, ravi: RAVI_EXPR, mom: MOM_EXPR };
export function expression(who, e) {
  const T = EXPR[who], one = (q) => { if (q == null) return { ...B0, ...T.calm }; if (typeof q === "string") { if (!T[q]) throw new Error(`nb-heads: ${who} has no expr "${q}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[q] }; } if (q.from !== undefined) return expression(who, q); return { ...B0, ...(q.name ? T[q.name] : {}), ...q }; };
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

function head(o, who) {
  const C = WHO[who], boy = who === "ravi", mom = who === "mom", k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, X = expression(who, o.expr ?? "calm");
  let yaw = (((o.yaw ?? 0) + 540) % 360) - 180; if (yaw === -180) yaw = 180; const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = o.pitch ?? 0, roll = o.roll ?? 0;
  const cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R), front = Math.cos(a * D2R), lt = o.light ?? 1, rim = o.rim ?? null, talk = clamp(o.talk ?? 0);
  const jawD = talk * .02 + X.mo * .16;
  const P = ([x, y], z = 0) => { const yy = y + sp * z * .85, xx = x * s; return [o.x + (xx * cr - yy * sr) * k, o.y + (xx * sr + yy * cr) * k]; };   // local hh -> px; z = in front of the head's axis
  const zf = (x, y) => .36 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * Math.max(0, front)) + .04, Pf = (p) => P(p, zf(p[0], p[1]));
  const S3 = (lon, lat, r) => { const q = (lon + yaw) * D2R, c = Math.cos(lat * D2R) * r; return [c * Math.sin(q) * s, -.035 - r * Math.sin(lat * D2R), c * Math.cos(q)]; };   // a point on the skull
  const K = (n2) => keyed(C[n2], a), lw = Math.max(k < 60 ? 1.6 : 3.5, .026 * k), li = lw * .55, blink = clamp(Math.max(o.blink ?? 0, X.shut));
  const lag = o.past ? clamp((o.past(t).x - o.past(t - .1).x) / k * -.6, -.07, .07) : 0, lagR = o.past ? clamp(((o.past(t).roll ?? 0) - (o.past(t - .1).roll ?? 0)) * -.004, -.04, .04) : 0;
  const sk = K("skin").map((p) => [...p]);
  if (a > 35 && a < 85) { const w = (a - 35) / 50, v = w ** 2.2; for (let i = 3; i < 11; i++) sk[i] = C.skin[1][i].map((q, m) => lerp(q, C.skin[2][i][m], m ? w : i === 5 || i === 7 || i === 9 ? v : lerp(v, w, .35))); }
  if (a > 127) { const v = sm(127, 141, a); for (const [i, j] of [[9, 8], [10, 8], [11, 8], [12, 8], [13, 7], [14, 6], [15, 4], [16, 2], [17, 1], [18, 0]]) sk[i] = sk[i].map((q, m) => lerp(q, sk[j][m], v)); }
  for (const [i, w] of [[9, .4], [10, .9], [11, 1], [12, .8], [13, .3]]) sk[i][1] += jawD * w;
  const skz = [.36, .3, .16, .14, .13, .13, .13, .14, .15, .17, .22, .26, .2, .1, .0, 0, .08, .18, .27], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 2, 16]), id = uid("h"), showSkin = a < 139, at = {}, side0 = sm(0, 16, a);
  const rimOn = (d) => rim ? `<path d="${d}M-9000,-9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${R1(-.03 * k * lt)} ${R1(.014 * k)})" fill="${rim}" opacity=".85"/>` : "";
  // ---- hair ----
  const cap = K("cap").map((p, i) => P(p, i > 3 && i < 9 ? -.12 : .02)), capD = curve(cap), cid = uid("c"), crown = K("cap")[0], peak = sk[0]; let fringe = "", back = "", over = "", hairCap = "";
  const HL = mix(M.hair, M.sheen, .55);
  if (!boy) {
    hairCap = `<clipPath id="${cid}"><path d="${capD}"/></clipPath>` + fillP(capD, M.hair) + `<g clip-path="url(#${cid})">`;
    const G = COMB.map((r) => keyed(r, a)), mid = (i, j, u) => G[i].map((p, q) => [lerp(p[0], G[j][q][0], u), lerp(p[1], G[j][q][1], u)]), S1 = (c, ws, col = M.sheen, op = 1) => brush(c.map((p) => P(p, .1)), ws.map((v) => v * k), col, op);
    // broad soft light bands, then single strands over them: combed, oiled, black
    hairCap += S1(mid(0, 1, .3), [.004, .034, .05, .034, .005], HL) + S1(G[2], [.004, .024, lerp(.05, .032, side0), .024, .003], HL);
    if (mom) hairCap += S1(mid(0, 1, 1.0), [.004, .02, .03, .02, .003], HL) + S1(G[3], [.003, .016, lerp(.03, .02, side0), .016, .003], HL);
    [[0, 1, .12, .008], [0, 1, .3, .014], [0, 1, .5, .008], [0, 1, .78, .01], [0, 1, 1.1, .008], [0, 1, 1.4, .007], [0, 1, -.2, .008], [2, 3, .1, .01], [2, 3, .45, .008], [2, 3, .8, .01], [2, 3, -.25, .007], [2, 3, 1.2, .007]].forEach(([i, j, u, w], q) => { const c = mid(i, j, u).map(([x, y], m) => [x, y + .007 * Math.sin(q * 2 + m * 1.7)]).slice(q % 2); hairCap += S1(c, [.12, .8, 1, .7, .1].slice(q % 2).map((v) => v * w), q % 3 ? M.sheen : mix(M.sheen, M.skinL, .22), .95); });
    [[0, 1, .4, .01], [0, 1, .2, .007], [2, 3, .28, .008], [0, 1, .92, .009]].forEach(([i, j, u, w], q) => { hairCap += S1(mid(i, j, u).slice(1), [.1, 1, .8, .05].map((v) => v * w), M.hairS); void q; });
    hairCap += line(curve([P(crown, .02), P([lerp(crown[0], peak[0], .55) + .012, lerp(crown[1], peak[1], .5)], .2), P(peak, .34)], [], false), li * 1.2, a > 95 ? M.sheen : mix(M.skinS, M.hairS, .3)) + rimOn(capD) + `</g>` + line(capD, lw);
    if (a > 95) { const v = sm(95, 150, a); hairCap += brush([[0, -.44], [.0, -.2], [.0, .05], [0, .3]].map(([x, y]) => P([x + .16 * (1 - v), y])), [.004, .011, .011, .004].map((w) => w * k * v), mix(M.skinS, M.hairS, .25)); }   // the parting runs on down the back between the two halves
  } else {
    hairCap = `<clipPath id="${cid}"><path d="${capD}"/></clipPath>@T@` + fillP(capD, M.hair) + `<g clip-path="url(#${cid})">` + rimOn(capD) + `</g>`;
    const sway = .006 * Math.sin(t * 1.9 + seed), tuftB = [], tuftF = [], fr = [];
    const blade = ([l0, b0, l1, b1, r1, w], i, f) => {
      const A = S3(l0, b0, f ? .47 : .4), B = S3(l1, b1, r1 + (hash(i * 3.3) - .5) * .03), z = (A[2] + B[2]) / 2; B[0] += (lag + sway) * s; const a1 = P(A, A[2] * .7), b2 = P(B, B[2] * .7), dx = b2[0] - a1[0], dy = b2[1] - a1[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, W = w * k * (f ? clamp(.35 + A[2] * 1.9, .1, 1) : 1), bow = (i % 2 ? .12 : -.12) * l;
      const m = [lerp(a1[0], b2[0], .52) + nx * bow, lerp(a1[1], b2[1], .52) + ny * bow];
      const d = curve([[a1[0] + nx * W * 1.1, a1[1] + ny * W * 1.1], [m[0] + nx * W * .72, m[1] + ny * W * .72], b2, [m[0] - nx * W * .6, m[1] - ny * W * .6], [a1[0] - nx * W * 1.1, a1[1] - ny * W * 1.1]], [0, 2, 4]);
      return { z, zr: A[2], d, hl: [a1, m, [lerp(m[0], b2[0], .6), lerp(m[1], b2[1], .6)]] };
    };
    let hl = ""; FRINGE.forEach((q, i) => { const b = blade(q, i, true); if (b.zr > .02) { fr.push(b.d); hl += brush(b.hl.map(([x, y]) => [x + .012 * k, y]), [.004, .014, .002].map((v) => v * k), M.sheen); } else tuftB.push(b.d); });
    TUFTS.forEach((q, i) => { const b = blade(q, i + 20, false); if ((b.z > .1 && q[1] > 30) || (b.z > 0 && a > 100)) { tuftF.push(b.d); if (i % 2 === 0) over += brush(b.hl, [.003, .013, .002].map((v) => v * k), M.sheen); } else tuftB.push(b.d); });
    const hs = `stroke="${E.ink}" stroke-width="${R1(lw * 1.6)}" stroke-linejoin="round"`; hairCap = hairCap.replace("@T@", `<path d="${tuftB.join("")}${capD}" fill="${M.hair}" ${hs}/><path d="${tuftF.join("")}" fill="${M.hair}" ${hs}/>`) + (tuftF.length ? `<path d="${tuftF.join("")}" fill="${M.hair}"/>` : "") + over; over = "";
    for (const [l0, b0, l1, b1] of [[-70, 62, -100, 18], [-35, 66, -80, 34], [-20, 70, -48, 52], [30, 68, 60, 44], [70, 60, 100, 20], [170, 62, 165, 10], [-170, 50, -172, 0], [-150, 58, -160, 14], [130, 58, 128, 12], [150, 50, 146, -4]]) { const p = [0, .33, .67, 1].map((u) => S3(lerp(l0, l1, u), lerp(b0, b1, u), .44)); if (Math.min(...p.map((q) => q[2])) > -.02) hairCap += brush(p.map((q) => P(q, q[2] * .7)), [.003, .022, .018, .003].map((v) => v * k), M.sheen, .85); }
    fringe = fr.length ? `<path d="${fr.join("")}" fill="${M.hair}" stroke="${E.ink}" stroke-width="${R1(li * .9)}" stroke-linejoin="round"/><path d="${fr.join("")}" fill="${M.hair}"/>` + hl : "";
  }
  if (mom) {   // the bun low at the back of the head; a few strands that came loose
    const B = S3(180, -4, .56), b = P(B, 0), r = .205 * k, D = curve(blob(b[0], b[1], r, r * .92, 6, .05, 12)), id2 = uid("b"), g = (x, y) => { const X2 = x * cr - y * sr, Y2 = x * sr + y * cr; return [b[0] + X2 * r, b[1] + Y2 * r]; };
    let bun = fillP(D, M.hair) + `<clipPath id="${id2}"><path d="${D}"/></clipPath><g clip-path="url(#${id2})">` + [[-.8, .9], [-.45, .62], [-.08, .4], [.3, .5], [.66, .8]].map(([x, c], i) => brush([g(x - .1, -.9), g(x + .34 * c, -.3), g(x + .3 * c, .35), g(x - .2, .95)], [.004, .03, .028, .004].map((v) => v * k), i % 2 ? M.sheen : HL)).join("") + brush([g(-.9, -.1), g(-.3, .28), g(.35, .22), g(.92, -.2)], [.004, .018, .018, .004].map((v) => v * k), M.hairS) + rimOn(D) + `</g>` + line(D, lw) + brush([g(-.7, -.62), g(0, -.86), g(.7, -.6)], [.004, .02, .004].map((v) => v * k), M.hairS);
    bun += brush([g(.5, .8), g(.7, 1.15), g(.62, 1.5)], [.012, .012, .002].map((v) => v * k), M.hair) + brush([g(-.35, .9), g(-.42, 1.25), g(-.3, 1.55)], [.01, .009, .002].map((v) => v * k), M.hair);
    if (B[2] > 0) over += bun; else back += bun;
    const strand = (lon, y0, L, w, side) => { const R0 = S3(lon, 14, .45); if (R0[2] < .1) return ""; const vis = clamp((R0[2] - .06) / .3); const sw = (lag * 2 + lagR + .012 * Math.sin(t * 1.7 + lon)) * s, x0 = R0[0], pt = (u) => P([x0 + side * vis * s * (.03 * Math.sin(u * 3.2) + .015 * u) + sw * u * u, y0 + L * u], .12 * R0[2] + .02); return brush([0, .3, .6, 1].map(pt), [.6, 1, .8, .1].map((v) => v * w * k), M.hair); };
    over += strand(-58, -.1, .46, .017, -1) + strand(-66, -.06, .3, .011, -1) + strand(60, -.1, .4, .016, 1) + strand(12, -.31, .17, .009, 1);
  }
  if (who === "asha") { const z = 1 - sm(120, 150, a); const wisp = (lon, y0, L, w, side) => { const R0 = S3(lon, 10, .43); if (R0[2] < (side > 0 ? .08 : -.1)) return ""; const sw = (lag * 1.6 + .008 * Math.sin(t * 1.9 + lon)) * s; return brush([0, .35, .7, 1].map((u) => P([R0[0] + side * s * .035 * Math.sin(u * 2.6) + sw * u * u, y0 + L * u], .1 * R0[2])), [.7, 1, .7, .1].map((v) => v * w * k * z), M.hair); }; over += wisp(-64, -.1, .24, .014, -1) + wisp(64, -.1, .2, .013, 1); }
  // ---- ears ----
  const ear = (key, far) => {
    const [ex, ey, es] = K(key); if (far && a > 22 && a < 150) return ""; if (!boy && a > 150) { if (!far) at.ear = P([ex, ey]); return ""; }
    const r = C.earR * es, d = far ? 1 : -1, q = a > 100 ? -d : d, e = [[.45, -.75], [-.1, -1.02], [-.7, -.85], [-1, -.2], [-.85, .5], [-.35, 1], [.2, .95], [.55, .4]].map(([x, y]) => P([ex - q * x * r * .95, ey + y * r], -.06));
    if (!far) at.ear = P([ex, ey], -.06); const D = curve(e);
    return fillP(D, M.skin) + fillP(curve([[-.02, -.5], [-.6, -.36], [-.56, .24], [-.16, .5], [-.3, 0]].map(([x, y]) => P([ex - q * x * r * .92, ey + y * r], -.06))), M.skinS, .8) + brush([[-.1, -.56], [-.62, -.36], [-.54, .2], [-.18, .44]].map(([x, y]) => P([ex - q * x * r * .92, ey + y * r], -.06)), [.002, .011, .01, .003].map((v) => v * k), mix(M.skinS, E.ink, .5)) + line(D, lw * .9);
  };
  const ears = ear("ear", false) + ear("earF", true);
  // ---- face ----
  let f = "", fe = "", un = ""; const eyes = [["eyeN", -1], ["eyeF", 1]], eyeAt = {};
  if (showSkin) {
    f += `<clipPath id="${id}"><path d="${skD}"/></clipPath>` + fillP(skD, M.skin) + `<g clip-path="url(#${id})">`;
    // a hand-cut light: brow, bridge of the nose, cheek toward the lamp
    if (a < 112) { const lx = s * lt > 0 ? 1 : -1; const c0 = K(lx > 0 && a < 45 ? "blushF" : "blush"), fx = a < 60 ? lerp(.08 * lx, .2, sm(0, 35, a)) : .26; f += fillP(curve(blob(...Pf([c0[0] - lx * .012, c0[1] - .055]), .085 * k * (lx > 0 && a < 45 ? .5 + .5 * front : 1), .036 * k, seed + 2, .12)), M.skinL, .5) + fillP(curve(blob(...Pf([fx, -.155 + (boy ? .02 : 0)]), .12 * k * (.4 + .6 * Math.max(.2, front)), .045 * k, seed + 5, .14)), M.skinL, .42); }
    f += tone(sk, skz, P, M.skinS, seed, side0, s * lt);
    if (a < 112) for (const [b, f0] of [["blush", 1], ["blushF", .9]]) { const p = K(b); for (const [z, op] of [[1.3, .16], [1, .16], [.7, .2]]) f += fillP(curve(blob(...Pf(p), (mom ? .078 : .09) * z * k * f0 * (b === "blushF" ? .35 + .65 * Math.max(0, front) : 1), .068 * z * k, seed + 3 + z * 7, .05)), M.blush, X.bl * op); }
    for (let i = 0; i < 10; i++) { const q = Pf([(hash(seed + i * 3.1) - .5) * .6 + .06 * front, hash(seed + i * 4.7) * .7 - .22]); f += `<circle cx="${R1(q[0])}" cy="${R1(q[1])}" r="${R1(.0035 * k * (1 + hash(i)))}" fill="${i % 3 ? M.skinS : M.skinL}" opacity=".3"/>`; }
    if (mom) for (const [key, sd] of eyes) if (key === "eyeN" ? a < 100 : a < 45) { const [ex, ey, w, h] = K(key); f += brush([[-.42, .66], [-.1, 1.04], [.28, .92]].map(([u, v]) => Pf([ex + sd * u * w, ey + v * h])), [.002, .01, .002].map((v) => v * k), M.skinS, .8); }   // tired
    f += rimOn(skD) + `</g>`;
    for (const [key, side] of eyes) {
      const e = K(key), vis = key === "eyeN" ? 1 - sm(108, 122, a) : 1 - sm(46, 56, a); eyeAt[key] = Pf(e);
      if (vis > .02) { const z = eye(e, side, C, X, { Pf, k, blink, look: [((o.look?.[0] ?? 0) * s) + X.lx, (o.look?.[1] ?? 0) + X.ly], s, mom }); if (key === "eyeN" && a < 95 || a < 16) un += z; else fe += z; }
    }
    const np = K("nose"); at.nose = Pf([np[2][0], np[2][1] - .02]);
    fe += nose(np, Pf, k, a, yaw, C, mom) + mouth(K("mouth"), X, talk, Pf, k, lw, C, mom, s);
    if (o.nose?.chalk > 0 && a < 105) { const [x, y] = a < 14 ? P([0, np[2][1] - .02], .42) : at.nose; fe += fillP(curve(blob(x, y, .034 * k, .028 * k, 9, .22, 12)), M.chalk, clamp(o.nose.chalk)) + [[.05, .03], [-.05, .035], [.02, -.05], [.07, -.02]].map(([u, v], i) => `<circle cx="${R1(x + u * k)}" cy="${R1(y + v * k)}" r="${R1((.004 + .003 * hash(i)) * k)}" fill="${M.chalk}" opacity="${R1(.8 * clamp(o.nose.chalk))}"/>`).join(""); }
    fe = `<g clip-path="url(#${id})">${fe}</g>` + un;
    for (const [key, side] of eyes) if (key === "eyeN" ? a < 100 : a < 52) fe += brows(K(key), side, C, X, Pf, k, Math.max(o.blink ?? 0, X.shut * .5));
    if (mom && (a < 95)) { const c = a < 14 ? P([-.05 * (yaw < 0 ? -1 : 1), .225], .4) : Pf([np[3][0] - .004, np[3][1] - .012]); fe += `<circle cx="${R1(c[0])}" cy="${R1(c[1])}" r="${R1(.0135 * k)}" fill="${M.stud}" stroke="${E.ink}" stroke-width="${R1(.006 * k)}"/><circle cx="${R1(c[0] - .004 * k)}" cy="${R1(c[1] - .004 * k)}" r="${R1(.004 * k)}" fill="${E.glint}"/>`; }
    const tv = o.tear ?? X.tear; if (tv > 0 && tv < 1) for (const [key, side] of eyes) { const w = o.tearSide ?? "near"; if ((w === "both" || (w === "near") === (key === "eyeN")) && (key === "eyeN" ? a < 100 : a < 50)) fe += tearOf(K(key), side, tv, Pf, k); }
  }
  const NT = K("neck"); Object.assign(at, { crown: P(crown, .02), chin: skP[11], mouth: Pf(K("mouth")), neckTop: P(NT, -.05), forehead: a < 60 ? Pf([lerp(0, .2, a / 60), -.16]) : P([sk[2][0], -.12]) }); at.throat = [at.neckTop[0], at.neckTop[1] + .2 * k]; at.nose ??= at.mouth;
  at.eyeL = (s > 0 ? eyeAt.eyeN : eyeAt.eyeF) ?? P([0, 0]); at.eyeR = (s > 0 ? eyeAt.eyeF : eyeAt.eyeN) ?? P([0, 0]);
  logHead({ owner: o.owner ?? who, head: [o.x, o.y], rot: roll, headH: k, headW: .95 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([NT[0], NT[1] + .3], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  const ink2 = showSkin ? f + line(skD, lw * (1 - .75 * sm(131, 139, a))) + fe : "";
  let burn = "";
  if (a > 92 && showSkin) {   // from behind: the hairline is no cut edge, hair runs back over the temple to the ear
    const z = sm(92, 108, a) * (1 - sm(130, 138, a)), n = (i) => sk[i], L = (i, j, u, dx = 0, dy = 0) => P([lerp(n(i)[0], n(j)[0], u) + dx, lerp(n(i)[1], n(j)[1], u) + dy], .04);
    if (z > .02) burn = boy ? [[.1, .075], [.4, .09], [.72, .08]].map(([u, l], i) => fillP(curve([L(17, 15, u, -.05, -.05), L(17, 15, u, .012, -.01), L(17, 15, u, .012 + .02 * z, l * z), L(17, 15, u, -.03, l * .4)], [0, 2]), M.hair) + (i % 2 ? "" : "")).join("")
      : [[0, .02, .032], [.3, .03, .024], [.55, .018, .016]].map(([u, d, w]) => brush([L(18, 16, u, -.02, -.03), L(17, 15, u * .6 + .2, d * z, -.01), L(16, 15, .55 + u * .4, d * .7 * z, .02), L(16, 15, 1, -.03, .06 + u * .04)], [.3, 1, .8, .1].map((v) => v * w * k * z), M.hair)).join("");
  }
  return { back, front: hairCap + (a > 92 ? ink2 + burn + ears : ears + ink2) + fringe + over, at };
}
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
  if (q.mom || C === ASHA) for (const [u, l] of B > .6 ? [[.18, .03], [.34, .036], [.47, .034]] : [[.42, .026], [.5, .028]]) { const i = B > .6 ? c(u, close(u)) : c(u, base(u) - up * (u < .45 ? .45 : .12)); s += brush([i, [i[0] + side * l * .7, i[1] + (B > .6 ? l * .5 : -l * .6)]].map(Pf), [.009 * k, .001 * k], E.ink); }   // a few lashes
  return s;
}
function tearOf([cx, cy, w, h], side, v, Pf, k) {
  const wl = Math.min(1, v / .3), y0 = cy + h * .42;
  if (v <= .3) { const p = Pf([cx + side * w * .1, y0]), r = .021 * k * wl; return `<path d="M${R1(p[0] - r * 2.6)},${R1(p[1] - r * .9)}Q${R1(p[0])},${R1(p[1] + r * 1.7)} ${R1(p[0] + r * 2.6)},${R1(p[1] - r * .9)}Q${R1(p[0])},${R1(p[1] + r * .2)} ${R1(p[0] - r * 2.6)},${R1(p[1] - r * .9)}Z" fill="${E.tear}" opacity=".92"/>`; }
  const u = (v - .3) / .7, y = lerp(y0 + .03, .43, u * u * .6 + u * .4), x = cx + side * w * (.1 + .12 * u), r = .026 * (u > .85 ? (1 - u) / .15 : 1), q = (dx, dy) => Pf([x + dx * r, y + dy * r]);
  return brush([Pf([cx + side * w * .1, y0]), Pf([x - side * .004, (y + y0) / 2]), q(0, -1)], [.004, .01, .008].map((z) => z * k * (1 - u * .5)), E.tear, .6) + `<path d="${curve([q(0, -2.4), q(.75, -.4), q(.8, .6), q(0, 1.2), q(-.8, .6), q(-.75, -.4)], [0])}" fill="${E.tear}" stroke="${mix(M.skinS, E.ink, .3)}" stroke-width="${R1(.006 * k)}"/>`;
}
function brows([cx, cy, w], side, C, X, Pf, k, B) {
  const f = w / .215, b = C.brow, up = X.open > 1 ? (X.open - 1) * .05 : 0, sk2 = X.skew * (side < 0 ? .024 : -.012), p = ([x, y], l) => Pf([cx - side * x * f, cy + y - l - sk2 - up + B * .008]);
  X = { ...X, bi: X.bi * 1.3, bo: X.bo * 1.5, ba: X.ba * 1.3 }; const o = p(b.o, X.bo), m = p(b.m, (X.bi + X.bo) / 2 + X.ba), i = p([b.i[0] + X.kn, b.i[1]], X.bi), om = p([(b.o[0] + b.m[0]) / 2 - .004, (b.o[1] + b.m[1]) / 2 - .014], X.bo * .8 + X.ba * .6), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .005], X.bi * .7 + X.bo * .1 + X.ba * .6);
  let s = brush([o, om, m, mi, i], [.12, .72, 1, .98, .55].map((v) => v * b.w * k), M.hairS);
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
function mouth(m, X, talk, Pf, k, lw, C, mom, s0) {
  const [cx, cy, wn, wf] = m, wide = X.mw * 1.14 * (1 - talk * .14 * (1 - X.mr)), mo = X.mo + talk * C.talk * (1 - X.lau * .5), bow = X.ms * .042, N = 9, up = [], lo = [], ty = X.lau * -.045;
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + (u < 0 ? u * wn : u * wf) * wide, arc = 1 - u * u, y = cy + X.my + ty + bow * (arc * 2 - 1) * (bow > 0 ? 1 : .8), o = Math.max(0, arc) ** lerp(.5, .36, X.lau) * mo; up.push([x, y - o * (.42 + .2 * X.mr) * (1 - X.lau)]); lo.push([x, y + o * lerp(.75 - .1 * X.mr, 1.15, X.lau)]); }
  let s = ""; const th = .0175 * k, lower = (h, op) => fillP(curve([...lo.slice(1, -1), ...lo.slice(1, -1).reverse().map(([x, y], i) => [x, y + h * (1 - ((i - 3) / 4) ** 2)])].map(Pf), [0, 6, 7, 13]), M.lip, op);
  if (!X.lau || mom) s += lower(mom ? .034 : .026, mom ? .75 : .5);
  if (mom) s += fillP(curve([...up.slice(1, -1), ...up.slice(1, -1).reverse().map(([x, y], i) => [x, y - .019 * (1 - ((i - 3) / 4) ** 2) * (1 - .4 * (i === 3 ? 1 : 0))])].map(Pf), [0, 6, 7, 13]), M.lip, .7);
  if (mo > .004) { const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .5 ? [] : [0, N - 1]), id = uid("m"); s += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, M.mouthIn) + (mo > .02 ? `<g clip-path="url(#${id})">${X.lau > .4 && mo > .035 ? fillP(curve([...up, ...up.slice().reverse().map(([x, y], i) => [x, y + mo * .3 * (1 - ((i - 4) / 4.4) ** 2)])].map(Pf), [0, 8, 9, 17]), M.white) + (C === RAVI ? line(curve([Pf([cx + .008, cy + ty - .02]), Pf([cx + .008, cy + ty + mo * .36])], [], false), .022 * k, M.mouthIn) : "") : ""}${fillP(curve(blob(...Pf([cx, cy + ty + mo * lerp(.8, 1.05, X.lau)]), Math.max(wn, .04) * wide * .72 * k, mo * lerp(.5, .42, X.lau) * k, 4, .06)), M.tongue)}</g>` : "") + line(D, lw * .66, E.ink); }
  else s += brush(up.map(Pf), [.25, .6, .85, 1, 1, 1, .85, .6, .25].map((v) => v * th), mix(E.ink, M.lip, .16));
  if (X.press > 0 && mo <= .004) s += brush([[-.4, .038], [0, .044], [.4, .038]].map(([u, d]) => Pf([cx + (u < 0 ? u * wn : u * wf) * wide, cy + X.my + d])), [.002, .008, .002].map((v) => v * k), M.skinS, .9 * X.press);
  if (X.ms > .5) for (const [i, w] of [[0, wn], [N - 1, wf]]) if (w > .03) { const c = up[i], d = i ? 1 : -1; s += brush([[c[0] - d * .004, c[1] - .014], [c[0] + d * .016, c[1] - .002], [c[0] + d * .012, c[1] + .016]].map(Pf), [.001, .009, .002].map((v) => v * k * clamp((X.ms - .4) * 2)), mix(M.skinS, E.ink, .4)); }   // the corner of a smile
  void s0; return s;
}
export const ashaHead = (o) => head(o, "asha");
export const raviHead = (o) => head(o, "ravi");
export const momHead = (o) => head(o, "mom");
export const HEADS = { asha: ashaHead, ravi: raviHead, mom: momHead };
