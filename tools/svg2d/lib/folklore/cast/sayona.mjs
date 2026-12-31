// La Sayona herself (A1, 22 Dec 2026): head (lovely <-> bone, five long teeth), hair, lace veil, bodies, the counter. Truth: sayona-sheet, crop-I1 / I4 / I5 / I7 / I9, teeth-try2. Reflections: sayona-glass.mjs.
// ============================== USAGE ==============================
//   import { sayHead, sayBody, sayTooth, SAY_TOOTH, teethAt, toothTremble, SAY_EXPR } from "./folklore/cast/sayona.mjs";     every frame: SY.resetIds(); SY.mood(...) FIRST
//   const b = sayBody("front", { x, y, k, t }), h = sayHead({ ...b.at.headAt, yaw: 30, expr: "amused", look: [.8, .1], teeth, t });
//   DRAW ORDER   front, sideL: h.back, b.back, b.front, h.front, b.hands        table, over, jaw: h.back, b.back, b.front, [table top / bench], b.hands, h.front (hair and veil fall over her sleeves)
//
//   sayHead(o) -> { back, front, teeth, at }
//     x, y = head centre px; k = px per hh (crown to chin); yaw + = faces screen right (0 front, 32 three-quarter, 85 profile, 100..180 from behind; minus = mirrored; all between are drawn); pitch + down (-15..25); roll + clockwise
//     true 0..1     lovely -> bone: a hand-cut edge climbs from the jaw to the hairline (0 and 1 are the clean faces)
//     teeth 0..5    float, the counter. Order middle, left, right, far left, far right (screen, from the front). In the lovely face they come out under the upper lip. From 2.6 on her pupils turn amber (`amber` 0..1 sets it by hand)
//     tremble 0..1  the next tooth shakes (toothTremble)        jaw 0..1   bone face: chin 1.4 hh lower at 1; .06 = one click of the teeth; .35 = key-I7; from .25 the veil opens like wings. Yaw 0..50 (in profile it stops at .3)
//     expr          calm charmed sweet amused listening cold sad hungry kitchen | { from, to, u } | { name, ...fields of SAY_EXPR }     bone: only `smile` shows (the jaw line lifts)
//     look [lx, ly] -1..1 screen directions (bone: the amber points move);  talk 0..1 (small, open, round);  blink 0..1;  eye 0..1 = size of the amber points
//     hair { side: -1 | 1 (SCREEN shoulder the waves fall on; KEEP IT FIXED while she turns; default: behind her, left from the front), len 1.8 hh, far 0..1 (length of the hair behind the neck) }
//     veil { len 1.75 hh, spread 0..1.1, far: 1 (both sides hang in front, up to yaw 35), wings 0..1, none }      sayBody hands you the right hair / veil in at.headAt; merge your own: hair: { ...b.at.headAt.hair, side: -1 }
//     shake 1 (hair and veil answer SP.shake; 0 = the car stands, the kitchen), wind 0..1, windDir -1 | 1, past: (t) => ({ x, y, roll }) = the head at an earlier time: hair and veil lag and swing past once
//     split: true   the upper teeth come apart in h.teeth: h.front, doll + the girl's hands, h.teeth (shot 26). at.hold = where the doll sits between the teeth
//     rim { side: -1 | 1 (screen), col: SY.E.rim, a }     warp ([x, y]) => [x, y] (the pot)
//     at = { crown, chin, mouth, eyeL, eyeR, ear, neckTop, hold, teethTip, tooth(s) = tip of slot s: -2..2 (screen) }
//   sayBody(pose, st) -> { back, front, hands, at: { headAt (spread it into sayHead), neck, shoulderL / R, handL / R, tipL / R, wristL / R, lap } }
//     st.x, y = where her HEAD CENTRE is at rest (the numbers of SP.VIEWS[...].heads.her); k; t; flip: true = faces screen LEFT; lean -1..1 (+ = toward where she faces); breath 1; twist -1..1; bone: true (neck and hands of bone)
//     front  key-I4: three-quarter bust to the lap (FRONT, she faces right)      sideL  key-I1: seated in profile, flip: true in BACK; the seat back hides y > 1.2 hh
//     over   key-I5: leaning over from her seat, benchY = the bench top px         jaw    key-I7: lunging over the bench, flip: true in JAW, benchY; head yaw -36, roll 4, jaw .35 .. .8
//     table  key-I9: hands folded, tableY = the table's back edge px               train  shot 9: { x, y (the door gap), k, dir -1 | 1, len 5 hh, T .7, amp, t }: dress and veil in the wind, in b.front
//     armL / armR (SCREEN sides): { pose (say-hands: touch point push rest ...), grip: [x, y] (the fingertip lands there) | to: [x, y] (the wrist), aim (deg, the way the finger points), u 0..1 (on its way from the rest place), bend | elbow, over } or { hide: true }
//       20 lift HIS chin: armR { pose: "touch", grip: his chin, aim: -58, u }, lean .6        24 point at the girl: armR { pose: "point", grip: [625, 1190], aim: -58, u } (keep the hand under her chin)
//       23 tap the window: a new drawing, flip: true, head yaw -34, armL { pose: "touch", grip: [70, 1010], aim: -130 }
//   THE COUNTER   const EV = [{ at: 2.6, dir: 1 }, { at: 9.8, dir: 1 }, { at: 44.2, dir: -1 }];  teeth = teethAt(EV, t), tremble = toothTremble(EV, t): one list for every view, woman and glass
//     9 f down after 7 f of trembling; 14 f up, sticks half way
//   sayTooth({ x, y (between nose and mouth), k: 900, from, to, u, look, t }) -> { svg, teeth, tremble, at }     the mirror mouth big (3 and every lie): u 0..1 LINEAR over SAY_TOOTH.down (16 f) or SAY_TOOTH.up (19 f), trembling included
//   Weight  head 45 (lovely) .. 79 KB (jaw 1), with body 75 .. 98, half-way `true` 114. Proof: sayona-proof.mjs (sheets heads bodies glass motion keys extras; checks = numbers)
// ===================================================================
import * as SY from "../../legend-say-look.mjs";
import * as SP from "../../legend-say-plan.mjs";
import { logHead } from "../../limbs.mjs";
import { chain } from "../stock/life.mjs";
import { path, sample, taperLine, arm, hand, wristFor, skinOf } from "./say-hands.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = SY, D = Math.PI / 180;
const R1 = (v) => Math.round(v * 10) / 10, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const fill = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const line = (d, w, c = E.ink, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"${op < 1 ? ` opacity="${op}"` : ""}/>`;
const mir = (P) => P.map(([x, y, c]) => (c ? [-x, y, c] : [-x, y]));
// tables typed per yaw, blended point by point; { yaw: [[x, y, corner?], ...] }
const keyed = (T, a) => { const Y = Object.keys(T).map(Number); let i = 0; while (i < Y.length - 2 && a > Y[i + 1]) i++; const u = clamp((a - Y[i]) / (Y[i + 1] - Y[i])), A = T[Y[i]], B = T[Y[i + 1]]; return Array.isArray(A[0]) ? A.map((p, j) => { const q = B[j], r = [lerp(p[0], q[0], u), lerp(p[1], q[1], u)]; if (p[2] || q[2]) r.push(1); return r; }) : A.map((v, j) => lerp(v, B[j], u)); };
const L2 = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n) + .12 * Math.sin(Math.PI * i / n)]);
const at1 = (a, u) => { const i = clamp(u) * (a.length - 1), j = Math.min(a.length - 2, Math.floor(i)); return lerp(a[j], a[j + 1], i - j); };
const ribbon = (P, ws) => { const N = P.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = Math.max(.2, at1(ws, i / (N - 1)) / 2); A.push([P[i][0] - dy / l * h, P[i][1] + dx / l * h]); B.push([P[i][0] + dy / l * h, P[i][1] - dx / l * h]); } A[0][2] = 1; A[N - 1][2] = 1; B.reverse(); B[0][2] = 1; B[N - 1][2] = 1; return path(A.concat(B)); };

// ================================================================== the key drawings, hh, origin = head centre, crown -.5, chin .5, facing screen right
// 0 peak  1 2 forehead  3 far temple  4 brow  5 bridge  6 nose tip  7 under it  8 base  9 upper lip  10 mouth  11 lower lip  12 under it  13 chin front  14 chin  15 under  16 17 jaw  18 near hair corner  19 20 near edge  21 hair corner  22-24 hairline
const LOVELY = {
  0: [[0, -.37, 1], [.055, -.28], [.155, -.21], [.285, -.135], [.332, -.04], [.338, .04], [.327, .11], [.312, .165], [.294, .215], [.272, .262], [.248, .305], [.218, .348], [.182, .392], [.14, .437], [.08, .482], [0, .503], [-.08, .482], [-.158, .42], [-.235, .322], [-.294, .215], [-.327, .11], [-.338, .02], [-.292, -.128], [-.155, -.21], [-.055, -.28]],
  32: [[.14, -.35, 1], [.17, -.29], [.225, -.24], [.29, -.19], [.32, -.08], [.338, .02], [.343, .08], [.34, .13], [.332, .185], [.318, .24], [.30, .288], [.278, .338], [.252, .388], [.218, .438], [.17, .483], [.11, .5], [0, .476], [-.1, .42], [-.173, .355], [-.195, .25], [-.225, .15], [-.258, .045], [-.2, -.065], [-.06, -.17], [.07, -.255]],
  60: [[.225, -.325, 1], [.255, -.27], [.295, -.22], [.328, -.15], [.335, -.055], [.325, .03], [.35, .135], [.366, .2], [.342, .238], [.327, .272], [.322, .318], [.312, .358], [.283, .395], [.262, .435], [.21, .488], [.13, .5], [.03, .468], [-.03, .425], [-.066, .37], [-.085, .28], [-.11, .19], [-.145, .085], [-.08, -.05], [.03, -.15], [.145, -.24]],
  85: [[.262, -.305, 1], [.295, -.24], [.318, -.17], [.328, -.095], [.316, -.015], [.308, .06], [.334, .165], [.358, .236], [.334, .258], [.299, .276], [.304, .318], [.294, .362], [.262, .4], [.248, .435], [.212, .487], [.14, .5], [.07, .472], [.038, .455, 1], [.055, .37], [.045, .285], [.015, .21], [-.055, .115, 1], [.025, -.02], [.085, -.125], [.19, -.215]],
};
const BONE = {
  0: [[0, -.37, 1], [.055, -.28], [.155, -.21], [.285, -.135], [.33, -.06], [.326, .01], [.298, .078], [.25, .135], [.215, .19], [.2, .245], [.196, .3], [.192, .35], [.178, .398], [.147, .443], [.088, .486], [0, .503], [-.088, .486], [-.164, .42], [-.193, .335], [-.2, .24], [-.238, .15], [-.314, .05], [-.31, -.1], [-.155, -.21], [-.055, -.28]],
  32: [[.14, -.35, 1], [.17, -.29], [.225, -.24], [.295, -.185], [.33, -.08], [.33, .005], [.312, .068], [.29, .125], [.287, .18], [.288, .235], [.285, .29], [.278, .34], [.26, .39], [.23, .438], [.17, .487], [.1, .5], [-.005, .476], [-.085, .42], [-.125, .34], [-.127, .25], [-.165, .155], [-.25, .06], [-.215, -.05], [-.06, -.17], [.07, -.255]],
  60: [[.225, -.325, 1], [.255, -.27], [.302, -.22], [.342, -.145], [.342, -.06], [.32, .005], [.325, .06], [.298, .115], [.306, .18], [.32, .235], [.318, .29], [.312, .345], [.293, .392], [.268, .438], [.21, .49], [.13, .5], [.04, .465], [-.015, .41], [-.03, .335], [-.035, .26], [-.075, .17], [-.145, .08], [-.08, -.05], [.03, -.15], [.145, -.24]],
  85: [[.262, -.305, 1], [.297, -.24], [.328, -.165], [.345, -.09], [.312, -.02], [.31, .04], [.29, .09], [.278, .14], [.298, .195], [.316, .245], [.31, .3], [.305, .352], [.283, .395], [.268, .44], [.215, .492], [.14, .5], [.07, .468], [.03, .425], [.018, .345], [.012, .27], [-.02, .19], [-.055, .105, 1], [.025, -.02], [.085, -.125], [.19, -.215]],
};
// eyes: O outer corner, I inner corner, [upper bow, lower bow]
const EYE_N = { 0: [[-.3, -.05], [-.066, .024], [.062, .032]], 32: [[-.215, -.018], [.052, .042], [.062, .033]], 60: [[-.062, -.035], [.197, .05], [.06, .026]], 85: [[.058, -.052], [.276, .062], [.054, .012]] };
const EYE_F = { 0: [[.3, -.05], [.066, .024], [.062, .032]], 32: [[.33, -.06], [.178, .03], [.052, .034]], 60: [[.352, -.03], [.302, .024], [.04, .02]], 85: [[.4, 0], [.36, .024], [.02, .01]] };
const BROW_N = { 0: [[-.056, -.104], [-.105, -.14], [-.17, -.163], [-.235, -.16], [-.3, -.132]], 32: [[.05, -.106], [.01, -.134], [-.045, -.149], [-.1, -.143], [-.155, -.112]], 60: [[.224, -.088], [.185, -.128], [.13, -.152], [.07, -.148], [.008, -.112]], 85: [[.298, -.066], [.262, -.116], [.205, -.146], [.145, -.142], [.082, -.108]] };
const BROW_F = { 0: [[.056, -.104], [.105, -.14], [.17, -.163], [.235, -.16], [.3, -.132]], 32: [[.184, -.108], [.207, -.145], [.24, -.168], [.274, -.171], [.31, -.156]], 60: [[.306, -.1], [.316, -.126], [.33, -.142], [.34, -.142], [.35, -.135]], 85: [[.36, -.09], [.365, -.095], [.37, -.1], [.375, -.1], [.38, -.1]] };
const NOSE = { 0: [[0, .05], [0, .1], [0, .15]], 12: [[.05, -.075], [.06, .05], [.082, .163]], 32: [[.155, -.035], [.163, .07], [.198, .168]], 60: [[.268, -.03], [.29, .06], [.335, .165]], 85: [[.31, .02], [.315, .06], [.34, .165]] };
const HOOK = { 0: [[-.036, .176], [0, .197], [.036, .176]], 12: [[.078, .16], [.066, .206], [.018, .2]], 32: [[.198, .165], [.2, .207], [.153, .233]], 60: [[.335, .175], [.322, .222], [.282, .236]], 85: [[.312, .25], [.297, .246], [.279, .252]] };
// mouth: cx cy, half width near / far
const MOUTH = { 0: [0, .308, .125, .125], 32: [.148, .32, .118, .088], 60: [.262, .322, .13, .05], 85: [.294, .335, .132, .006] };
// long teeth, slots back .. front (screen left .. right): x of each root, width, lean (deg, + = the tip drifts right)
const SLOT_X = { 0: [-.212, -.108, 0, .108, .212], 32: [-.06, .042, .143, .238, .32], 60: [.045, .13, .212, .28, .332], 85: [.045, .12, .19, .253, .306] };
const SLOT_W = { 0: [.08, .084, .086, .084, .08], 32: [.077, .081, .078, .068, .056], 60: [.066, .064, .058, .048, .038], 85: [.055, .053, .05, .044, .038] };
const SLOT_A = { 0: [7, 3.2, 0, -3.2, -7], 32: [6, 2.5, -.5, -3, -5], 60: [8, 4, 0, -4, -9], 85: [10, 5, 0, -6, -12] };
// bone: hollows [cx, cy, half w, half h, tilt], nose slits apex + feet
const HOL_N = { 0: [-.172, -.04, .134, .097, 10], 32: [-.078, -.04, .142, .099, 8], 60: [.066, -.04, .132, .098, 5], 85: [.165, -.035, .118, .1, 4] };
const HOL_F = { 0: [.172, -.04, .134, .097, -10], 32: [.247, -.05, .085, .093, -10], 60: [.327, -.055, .036, .07, -8], 85: [.4, -.05, .01, .05, 0] };
const GAP = { 0: [0, -.015, .034, .15, .034], 32: [.2, -.01, .04, .152, .024], 60: [.292, .035, .036, .15, .012], 85: [.318, .05, .038, .15, .004] };
// hair cap and hood, near half and far half from the apex down
const CAP = {
  0: [[.29, .4], [.385, .25], [.425, .05], [.43, -.12], [.395, -.3], [.3, -.44], [.16, -.53], [0, -.56], [-.16, -.53], [-.3, -.44], [-.395, -.3], [-.43, -.12], [-.425, .05], [-.41, .27], [-.42, .52], [-.2, .52]],
  32: [[.29, .345], [.362, .22], [.395, .05], [.408, -.1], [.388, -.26], [.31, -.4], [.18, -.5], [0, -.555], [-.2, -.54], [-.38, -.43], [-.49, -.2], [-.51, .05], [-.5, .3], [-.48, .52], [-.3, .54], [-.14, .5]],
  60: [[.31, .1], [.37, .07], [.402, 0], [.41, -.12], [.392, -.27], [.32, -.4], [.2, -.5], [.02, -.56], [-.17, -.56], [-.36, -.48], [-.5, -.28], [-.55, 0], [-.54, .3], [-.5, .52], [-.28, .54], [-.06, .5]],
  85: [[.312, .085], [.37, .03], [.402, -.04], [.408, -.14], [.392, -.27], [.33, -.4], [.22, -.5], [.05, -.565], [-.15, -.58], [-.34, -.52], [-.5, -.34], [-.58, -.08], [-.58, .25], [-.54, .52], [-.2, .54], [.03, .5]],
};
const HOOD_NO = { 0: [[0, -.602], [-.19, -.582], [-.355, -.485], [-.485, -.31], [-.58, -.09], [-.655, .15], [-.735, .4]], 32: [[-.02, -.592], [-.22, -.572], [-.42, -.455], [-.56, -.24], [-.622, -.02], [-.658, .18], [-.692, .4]], 85: [[.03, -.605], [-.2, -.64], [-.45, -.58], [-.66, -.37], [-.75, -.1], [-.785, .15], [-.81, .4]] };
const HOOD_NI = { 0: [[0, -.505], [-.145, -.488], [-.275, -.41], [-.358, -.255], [-.4, -.08], [-.425, .13], [-.46, .4]], 32: [[.02, -.505], [-.115, -.452], [-.23, -.385], [-.288, -.2], [-.34, -.02], [-.372, .18], [-.44, .4]], 85: [[.14, -.49], [.055, -.41], [-.06, -.325], [-.065, -.18], [-.17, -.04], [-.175, .14], [-.26, .35]] };
const HOOD_FO = { 0: HOOD_NO[0].map(([x, y]) => [-x, y]), 32: [[-.02, -.592], [.16, -.54], [.3, -.425], [.378, -.262], [.38, -.258], [.381, -.255], [.382, -.25]], 85: [[.03, -.605], [.2, -.525], [.33, -.4], [.396, -.222], [.397, -.218], [.398, -.214], [.398, -.21]] };
const HOOD_FI = { 0: HOOD_NI[0].map(([x, y]) => [-x, y]), 32: [[.02, -.505], [.14, -.466], [.262, -.385], [.356, -.266], [.36, -.26], [.363, -.256], [.366, -.25]], 85: [[.14, -.49], [.225, -.42], [.31, -.35], [.375, -.232], [.38, -.224], [.384, -.217], [.388, -.21]] };
// the waves over the near shoulder: the free edge (the other one lies under the veil)
const WAVE = {
  0: [[-.24, .3], [-.21, .42], [-.09, .55], [.05, .69], [.095, .86], [.02, 1.03], [-.11, 1.18], [-.12, 1.33], [.0, 1.5], [.045, 1.67], [-.04, 1.84], [-.16, 2]],
  32: [[-.17, .33], [-.19, .45], [-.13, .585], [-.06, .73], [-.105, .89], [-.05, 1.05], [.035, 1.2], [.02, 1.38], [-.08, 1.54], [-.08, 1.72], [-.09, 1.88], [-.22, 2.02]],
  85: [[.05, .4], [.06, .48], [.15, .58], [.17, .68], [.1, .82], [.05, .98], [.09, 1.14], [.11, 1.3], [.03, 1.46], [-.02, 1.62], [-.1, 1.8], [-.24, 1.96]],
};

export const SAY_EXPR = {
  // brow: up (hh), inner (inner end up), arch; lid: opening of the eye 1 = full, low 0..1 = lower lid up; smile = corners up (hh), skew = more on the near side; lipW; part = lips open
  calm: { brow: 0, inner: 0, arch: 0, lid: .88, low: 0, smile: .014, skew: 0, lipW: 1, part: 0 },
  charmed: { brow: -.004, inner: .004, arch: .004, lid: .74, low: .22, smile: .05, skew: .004, lipW: 1.04, part: 0 },
  sweet: { brow: -.018, inner: .014, arch: 0, lid: 1, low: .06, smile: .027, skew: 0, lipW: .98, part: 0 },
  amused: { brow: -.01, inner: -.004, arch: .014, lid: .72, low: .3, smile: .031, skew: .018, lipW: 1.02, part: 0 },
  listening: { brow: -.01, inner: .006, arch: .004, lid: .94, low: 0, smile: .012, skew: 0, lipW: .96, part: 0 },
  cold: { brow: .012, inner: -.01, arch: -.006, lid: .76, low: .08, smile: .002, skew: 0, lipW: .98, part: 0 },
  sad: { brow: -.004, inner: .036, arch: -.012, lid: .74, low: .04, smile: -.012, skew: 0, lipW: .92, part: 0 },
  hungry: { brow: -.034, inner: .004, arch: .012, lid: 1.28, low: .04, smile: .046, skew: 0, lipW: 1.1, part: .08 },
  kitchen: { brow: -.008, inner: .004, arch: .008, lid: .84, low: .14, smile: .03, skew: 0, lipW: 1, part: 0 },
};
const exprOf = (e = "calm") => { const one = (x) => (typeof x === "string" ? SAY_EXPR[x] ?? (() => { throw new Error(`sayona: no expr "${x}" (have ${Object.keys(SAY_EXPR).join(", ")})`); })() : { ...SAY_EXPR[x.name ?? "calm"], ...x }); if (e.from) { const a = one(e.from), b = one(e.to), u = sm(0, 1, e.u ?? 0); return Object.fromEntries(Object.keys(SAY_EXPR.calm).map((k) => [k, lerp(a[k], b[k], u)])); } return one(e); };

// ================================================================== the counter
// slot order as she grows them, SCREEN left / right from the front: middle, left, right, far left, far right
const ORDER = [0, -1, 1, -2, 2];
export const slotGrow = (teeth) => { const g = {}; ORDER.forEach((s, i) => { g[s] = clamp(teeth - i); }); return g; };
const eio = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const toothDown = (u) => { u = clamp(u); return u < 1 ? eio(Math.pow(u, .8)) * (1 + .05 * Math.sin(Math.PI * clamp((u - .7) / .3))) : 1; };   // 9 f, one small push past its length
export const toothUp = (u) => { u = clamp(u); return u < .32 ? .5 * eio(u / .32) : u < .62 ? .5 - .02 * Math.sin((u - .32) / .3 * Math.PI * 4) : .5 + .5 * eio((u - .62) / .38); };   // 14 f, sticks half way
// events [{ at: s, dir: 1 | -1, n: teeth (1) }], sorted; start = teeth before the first. -> float. The trembling before a tooth comes: toothTremble(events, t) 0..1
export function teethAt(events, t, start = 0) { let v = start; for (const e of events) { const n = e.n ?? 1; if (e.dir > 0) v += n * Math.min(1.02, toothDown((t - e.at) * 30 / 9)); else v -= n * toothUp((t - e.at) * 30 / 14); } return clamp(v, 0, 5); }
export function toothTremble(events, t) { let v = 0; for (const e of events) { const d = (t - e.at) * 30; if (e.dir > 0) v = Math.max(v, d < 0 && d > -7 ? (d + 7) / 7 : d >= 0 && d < 9 ? 1 - d / 9 : 0); else v = Math.max(v, d > -5 && d < 12 ? (d < 0 ? (d + 5) / 5 : d < 9 ? 1 : (12 - d) / 3) : 0); } return v; }

const TS = [.5, .82, 1, 1, .9, .72, .5, .28, 0], TW = [.62, .9, 1, .98, .88, .74, .55, .3, 0], TV = [0, .045, .12, .28, .45, .62, .78, .91, 1];
// one tooth: root centre [x, y], w, L (px), lean deg, bow (sideways curve, part of L), dir 1 down | -1 up; grad = url of the root gradient
export function toothShape(x, y, w, L, lean, bow, dir, grad, lw, o = {}) {
  const c = Math.cos(lean * D), s = Math.sin(lean * D), Q = (u, v) => { const X = u * w + bow * L * v * v, Y = v * L * dir; return [x + X * c + Y * s * dir, y + Y * c - X * s]; };
  const A = [], B = []; TV.forEach((v, i) => { const h = (o.short ? TS : TW)[i] / 2; if (i === TV.length - 1) A.push([...Q(0, 1), 1]); else { A.push(Q(h, v)); B.push(Q(-h, v)); } });
  const top = Q(0, -.035), d = path([top, ...A, ...B.reverse()]);
  let q = fill(d, grad);
  if (!o.plain) { q += fill(path([[...Q(.5, .1), 1], Q(.47, .35), Q(.4, .55), Q(.16, .86), [...Q(.02, .97), 1], Q(.1, .7), Q(.2, .45), Q(.24, .2)]), E.toothS, .75);
    if (w > 16) q += fill(path([[...Q(-.3, .16), 1], Q(-.34, .4), [...Q(-.2, .72), 1], Q(-.2, .42)]), "#fffbea", .8); }
  return q + line(d, lw);
}
const toothGrad = (dir = 1) => { const seen = {}; let defs = ""; return { url: (g) => { const q = Math.round(clamp(g) * 12); if (!seen[q]) { const id = uid("g"), z = lerp(3.1, 1, Math.sqrt(q / 12)), st = (o, c) => `<stop offset="${R1(o * z * 100) / 100}" stop-color="${c}"/>`; defs += `<linearGradient id="${id}" x1="0" y1="${dir > 0 ? 0 : 1}" x2="0" y2="${dir > 0 ? 1 : 0}">${st(0, mix(E.toothR, "#7a3512", .45))}${st(.06, E.toothR)}${st(.16, mix(E.toothR, E.tooth, .45))}${st(.31, E.tooth)}</linearGradient>`; seen[q] = `url(#${id})`; } return seen[q]; }, defs: () => defs }; };

// ================================================================== the moth of the lace, drawn once per frame part, then placed
// typed in hundredths of its size (path() rounds to .1)
const wing = (s) => `<path d="${path([[s * 5, 6, 1], [s * 19, 11], [s * 27, 20], [s * 20, 29], [s * 10, 27], [s * 5, 18]])}${path([[s * 5, -13, 1], [s * 18, -20], [s * 36, -25], [s * 51, -22], [s * 57, -13], [s * 50, -1], [s * 36, 8], [s * 20, 13], [s * 5, 11]])}" fill="MC" stroke="IC" stroke-width="2.2"/>`;
const MOTH = wing(1) + wing(-1) + `<path d="${path([[0, -25], [5.5, -19], [6, -5], [7.5, 12], [5.5, 29], [0, 40], [-5.5, 29], [-7.5, 12], [-6, -5], [-5.5, -19]])}" fill="MC" stroke="IC" stroke-width="2.4"/>` +
  `<g fill="none" stroke="IC" stroke-width="2" stroke-linecap="round"><path d="M-5.5 -5H5.5M-7 8C-2 11 2 11 7 8M-6.5 19C-2 22 2 22 6.5 19M11 -3C20 -2 28 -2 37 -6M-11 -3C-20 -2 -28 -2 -37 -6"/></g><path d="${path([[44, -18], [48.5, -14], [44, -10], [40, -14]])}${path([[-44, -18], [-48.5, -14], [-44, -10], [-40, -14]])}" fill="IC"/><path d="M2 -23C4 -34 10 -42 19 -43M-2 -23C-4 -34 -10 -42 -19 -43" fill="none" stroke="MC" stroke-width="3.4" stroke-linecap="round"/>`;
export function mothDefs(col = M.moth, inkc = M.veilD) { const id = uid("m"); return [`<defs><g id="${id}">${MOTH.replace(/MC/g, col).replace(/IC/g, inkc)}</g></defs>`, id]; }
const R3 = (v) => Math.round(v * 1000) / 1000;
const useMoth = (id, x, y, s, rot, sx = 1) => `<use href="#${id}" transform="translate(${R1(x)} ${R1(y)}) rotate(${Math.round(rot)}) scale(${R3(s * sx / 100)} ${R3(s / 100)})"/>`;

// ================================================================== the lace: scalloped edge along px points, cloth on its left (dir 1) or right (-1)
// -> { edge: points for the cloth outline, svg: the lace lines and dots }
function lace(P, k, dir, seed = 1, o = {}) {
  const C = sample(P, 5), S = [0]; for (let i = 1; i < C.length; i++) S.push(S[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
  const T = S[S.length - 1], per = (o.per ?? .155) * k, n = Math.max(2, Math.round(T / per)), at = (d) => { let i = 1; while (i < S.length - 1 && S[i] < d) i++; const u = clamp((d - S[i - 1]) / (S[i] - S[i - 1] || 1)), a = C[i - 1], b = C[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), -(b[1] - a[1]) / l * dir, (b[0] - a[0]) / l * dir]; };
  const amp = .034 * k, off = (d, v) => { const p = at(d), fade = Math.min(1, d / (.06 * k) + .15, (T - d) / (.06 * k) + .15); return [p[0] + p[2] * v * fade, p[1] + p[3] * v * fade]; };
  const edge = [], in1 = [], dots = []; const st = 3;
  for (let i = 0; i < n; i++) for (let j = 0; j < st; j++) { const u = j / st, d = (i + u) * T / n, w = -Math.sin(Math.PI * u) * amp, p = off(d, w); if (j === 0) p.push(1); edge.push(p); in1.push(j === 0 ? [...off(d, w + .062 * k), 1] : off(d, w + .066 * k)); }
  edge.push([...off(T, 0), 1]); in1.push([...off(T, .05 * k), 1]);
  const nd = Math.round(T / (.062 * k)); for (let i = 0; i < nd; i++) { const d = (i + .5) * T / nd, u = (d / T * n) % 1, w = -Math.sin(Math.PI * u) * amp + .031 * k, p = off(d, w), r = k * (.0125 + .007 * hash(seed + i * 3.1)) * Math.min(1, d / (.08 * k) + .3, (T - d) / (.08 * k) + .3), a = hash(seed + i) * 3; { const e = r * 1.2, g = r * .85, c = Math.cos(a) * e, z = Math.sin(a) * e; dots.push(`M${R1(p[0] - c)} ${R1(p[1] - z)}a${R1(e)} ${R1(g)} ${Math.round(a / D)} 1 0 ${R1(2 * c)} ${R1(2 * z)}a${R1(e)} ${R1(g)} ${Math.round(a / D)} 1 0 ${R1(-2 * c)} ${R1(-2 * z)}`); } }
  return { edge, svg: line(path(in1, false), Math.max(1.5, .0085 * k), M.lace2) + fill(dots.join(""), M.moth) };
}

// ================================================================== movement of everything that hangs: hh offset of a point v (0 root .. 1 tip), from chain()
function hang(o, len, lag, seed, amp = 1) {
  const k = o.k, t = o.t ?? 0, pst = o.past ?? null, wd = clamp(o.wind ?? 0), wdir = o.windDir ?? -1, sh = o.shake ?? 1;
  const n = 5, H = 1 / 60, vel = (s) => { let v = 0; if (pst) { const a = pst(Math.max(0, s - H)), b = pst(Math.max(0, s + H)); v = ((b.x - a.x) / (2 * H) / k) * 9 + ((b.roll ?? 0) - (a.roll ?? 0)) / (2 * H) * .05; } if (sh) { const a = SP.shake(s); v += sh * (a.x * 1.1 + a.y * .4); } return clamp(v, -26, 26); };
  const gust = (s) => wd * wdir * -(38 + 15 * Math.sin(s * 5.1 + seed) + 8 * Math.sin(s * 8.7 + seed * 2));
  const C = chain(t, { root: () => [0, 0], aim: (s) => 90 + vel(s) * .55 * amp + gust(s) * .5, bend: (s) => vel(s) * .8 * amp + gust(s) * .7, len: Array(n).fill(len / n), hz: 1.7, damp: .42, late: lag, wave: { amp: (1.1 + 5 * wd) * amp, hz: wd > 0 ? .3 + .9 * wd : .3, phase: seed * 1.7 } });
  return (v) => { const i = clamp(v, 0, 1.15) * n, j = Math.min(n - 1, Math.floor(i)), u = i - j; return [lerp(C[j].x, C[j + 1].x, u), lerp(C[j].y, C[j + 1].y, u) - clamp(v, 0, 1.15) * len]; };
}

// ================================================================== THE HEAD
export function sayHead(o = {}) {
  const k = o.k ?? 300, yaw = ((((o.yaw ?? 0) + 180) % 360) + 360) % 360 - 180, m = yaw < 0 ? -1 : 1, a = Math.abs(yaw), t = o.t ?? 0, seed = o.seed ?? 1, X0 = o.x ?? 0, Y0 = o.y ?? 0;
  const roll = (o.roll ?? 0), pf = clamp((o.pitch ?? 0) / 25, -1, 1.2), tru = clamp(o.true ?? 0), teeth = clamp(o.teeth ?? 0, 0, 5), jaw = clamp(o.jaw ?? 0) * (a > 65 ? lerp(1, .3, sm(65, 82, a)) : 1), talk = clamp(o.talk ?? 0), X = exprOf(o.expr), blink = clamp(o.blink ?? 0);
  const lw = Math.max(3.5, .02 * k), li = Math.max(2, lw * .5), hairO = o.hair ?? {}, vO = o.veil ?? {}, f = Math.min(a, 85), front = 1 - sm(8, 30, a);
  const cr = Math.cos(roll * D), sr = Math.sin(roll * D);
  const wp = o.warp ?? ((q) => q);
  const H = ([x, y, c]) => { const px = x * m * k, py = y * k, q = wp([X0 + px * cr - py * sr, Y0 + px * sr + py * cr]); if (c) q.push(1); return q; };
  const HP = (P) => P.map(H), look = o.look ?? [0, 0], lx = clamp(look[0], -1, 1) * m, ly = clamp(look[1], -1, 1);
  // what hangs: below y .2 the roll fades out and gravity takes over
  const G = (off, len, y0 = .2) => ([x, y, c]) => { const yh = y < .2 ? y : .2 + .16 * (1 - Math.exp(-(y - .2) / .16)), rf = roll * D * (y < .2 ? 1 : Math.max(0, 1 - (y - .2) / 1.1)), v = (y - y0) / len, d = v > 0 ? off(v) : [0, 0], px = x * m * k, q = wp([X0 - yh * k * sr + px * Math.cos(rf) + d[0] * k, Y0 + yh * k * cr + px * Math.sin(rf) + (y - yh) * k + d[1] * k]); if (c) q.push(1); return q; };
  const pit = (P, w = 1) => P.map(([x, y, c]) => { const r = [x, y + pf * .042 * w * (1 - Math.min(1, (y / .55) ** 2))]; if (c) r.push(1); return r; });
  let back = "", front_ = "", long = "";

  if (a > 100) return backView();

  // ---------- jaw: the outline below the cheekbone stretches; the mouth opens inside it
  const talkOpen = tru < .99 ? talk * .05 : 0, drop = 1.4 * jaw + talkOpen + (tru > .5 ? talk * .1 : 0), wJ = (y) => sm(.12, .42, y), jawP = (P) => (drop > 0 ? P.map(([x, y, c]) => { const w = wJ(y), cx = lerp(0, .12, f / 85), r = [cx + (x - cx) * (1 + sm(0, .45, jaw) * .46 * Math.sin(Math.PI * clamp((y + .04) / .5)) - jaw * .2 * sm(.36, .5, y)), y + drop * w * (1 + (pf > 0 ? 0 : 0))]; if (c) r.push(1); return r; }) : P);
  const grow = slotGrow(teeth), G5 = clamp(teeth / 5), spreadT = clamp(teeth / 3);
  const lov = jawP(pit(keyed(LOVELY, f))), bon = jawP(pit(keyed(BONE, f)).map((p, i) => { const w = [0, 0, 0, 0, 0, 0, .1, .5, .9, 1, .9, .6, .2, 0, 0, 0, 0, .1, .6, .9, .6, 0, 0, 0, 0][i] * Math.max(spreadT * .8, jaw) * .07; const r = [p[0] + (i < 15 ? w * (1 - f / 110) : -w), p[1]]; if (p[2]) r.push(1); return r; }));
  const lovD = path(HP(lov)), bonD = path(HP(bon));
  const TG = toothGrad(1), TU = toothGrad(-1);

  // hair.side -1 | 1 = the SCREEN side the waves fall on (keep it fixed when she turns); default: the side she faces away from, near the front the left
  const sideC = (hairO.side ?? (a < 35 ? -1 : -m)) * m, onFar = sideC > 0, FX = ([x, y, c]) => (onFar ? [-x * (1 - .4 * f / 85) + .1 * f / 85, y, c] : [x, y, c]);
  // ---------- hair: the far mass behind the neck, the cap, the waves over the near shoulder
  const hl = hairO.len ?? 1.8, hs = hl / 1.8, off = hang(o, hl, .05, seed + 3, 1), hairP = ([x, y, c]) => [x, y < .4 ? y : .4 + (y - .4) * hs, c], GH = G(off, hl);
  const farW = 1 - .55 * sm(20, 70, a), far = [[.02, .1], [.33 * farW + .03, .18], [.385 * farW, .4], [.36 * farW, .6], [.37 * farW, .82], [.29 * farW, 1.05], [.33 * farW, 1.28], [.18 * farW, 1.5, 1], [-.02, 1.3], [-.3, 1.2], [-.42, .8], [-.4, .3]].map(([x, y, c]) => [x, y < .3 ? y : .3 + (y - .3) * (hairO.far ?? 1), c]).map(hairP);
  const farQ = far.map(FX), farD = path(farQ.map(GH)); back += fill(farD, M.shairS) + line(farD, lw) + fill(ribbon(sample([[.27 * farW, .5], [.285 * farW, .72], [.22 * farW, .95], [.25 * farW, 1.2]].map(([x, y]) => [x, .3 + (y - .3) * (hairO.far ?? 1)]).map(hairP).map(FX).map(GH), 4), [0, .05 * k, .075 * k, .05 * k, 0]), M.ssheen, .55);
  const cap = keyed(CAP, f), W = keyed(WAVE, onFar ? 0 : f).map(([x, y, c]) => [x + .04 * Math.sin((y - .42) * 9.4) * sm(.5, .8, y), y, c]).map(hairP), wl = W.length, capD = path(HP(cap));
  const left = [[-.2, 1.84], [-.3, 1.95, 1], [-.36, 1.74], [-.42, 1.5], [-.46, 1.2], [-.5, .9], [-.52, .6], [-.5, .3], [-.35, .1]].map(hairP)
    .map(([x, y, c]) => [x - .06 * sm(20, 85, a), y, c]);
  const waveP = [[-.1, .1], ...W.slice(0, wl - 1), [...W[wl - 1].slice(0, 2), 1], ...left].map(FX).map(GH), waveD = path(waveP);
  const sheens = (Q) => { const E1 = (i0, i1, d) => sample(Q.slice(i0, i1).map(([x, y], i) => [x - d - .035 * Math.sin(i * 1.3), y]).map(FX).map(GH), 4); return fill(ribbon(E1(1, 7, .13), [0, .075 * k, .12 * k, .095 * k, .06 * k, 0]), M.ssheen) + fill(ribbon(E1(4, 11, .3), [0, .065 * k, .11 * k, .08 * k, .02 * k, 0]), M.ssheen) + fill(ribbon(E1(6, 11, .1), [0, .05 * k, .085 * k, .06 * k, 0]), M.ssheen) + taperLine(E1(0, 6, .235).filter((_, i) => i % 3 === 0), li, { col: M.ssheen, op: .8 }) + taperLine(E1(5, 11, .2).filter((_, i) => i % 3 === 0), li, { col: M.ssheen, op: .7 }); };
  const waves = hairO.none ? "" : line(waveD, lw * 1.6) + fill(waveD, M.shair) + sheens(W);
  const capSheen = (() => { const p = keyed({ 0: [[-.045, -.4], [-.12, -.31], [-.22, -.26], [-.33, -.2]], 32: [[.06, -.36], [-.02, -.28], [-.12, -.225], [-.215, -.14]], 60: [[.12, -.36], [.06, -.28], [-.03, -.22], [-.13, -.1]], 85: [[.16, -.36], [.11, -.3], [.03, -.25], [-.04, -.2]] }, f), g0 = sm(0, 16, f), q = keyed({ 0: [[.045, -.4], [.12, -.31], [.22, -.26], [.33, -.2]], 32: [[.17, -.41], [.23, -.35], [.29, -.29], [.34, -.2]], 85: [[.29, -.33], [.32, -.28], [.35, -.22], [.36, -.14]] }, f); return fill(ribbon(sample(HP(p), 4), [0, .035, .06, .04, 0].map((v) => v * k * lerp(.75, 1, g0))), M.ssheen) + fill(ribbon(sample(HP(q), 4), [0, .035, .06, .04, 0].map((v) => v * k * lerp(.75, .46, g0))), M.ssheen, lerp(1, .8, g0)); })();

  // ---------- the veil: hood + near panel + far panel (gone past 30 deg), one lace edge, moths placed on it
  const vl = vO.len ?? 1.75, offV = hang(o, vl, .065, seed + 8, .85), spr = (vO.spread ?? 0), wings = Math.max(vO.wings ?? 0, sm(.25, 1, jaw)), GV = G(offV, vl);
  const veil = vO.none ? "" : (() => {
    const [md, mid] = mothDefs(); let s = md, lines = "";
    for (const side of [-1, 1]) {
      const near = side < 0, fh = near ? f : f * (1 - .75 * (vO.far ?? 0)), O = keyed(near ? HOOD_NO : HOOD_FO, fh), I = keyed(near ? HOOD_NI : HOOD_FI, fh), e = O.length - 1, w0 = near ? 1 : Math.max(front, vO.far ?? 0), wy = near ? 1 : sm(0, .22, w0), ys = [.75, 1.1, 1.45, 1.8, 2.15].map((y) => .4 + (y - .4) * vl / 1.75);
      const so = .28 + .5 * spr + .75 * wings, si = .2 + .26 * spr + .42 * wings; if (!near && w0 <= .002) ys.length = 0;
      const wob1 = (y, q) => .03 * Math.sin(y * 4.4 + q + seed);
      const lift = (y) => wings * .16 * Math.sin((t * .9 + y) * 3.1) * (y - .4);
      for (const y of ys) { const d = (y - .4); O.push([O[e][0] + side * w0 * (so * d + wob1(y, 1) + lift(y)), lerp(O[e][1], y, wy)]); I.push([I[e][0] + side * w0 * (si * d + wob1(y, 0) * 1.4 + lift(y) * .5), lerp(I[e][1], y - .03, wy)]); }
      if (hairO.none !== true) { /* the hood sits on the hair */ }
      const op = O.map(GV), ip = I.map(GV), N = op.length;
      const L = lace(ip, k, near ? m : -m, seed + (side * m < 0 ? 0 : 40)), bot = ys.length && w0 > .3 ? (() => { const A = op[N - 1], B = ip[N - 1], q = Math.max(2, Math.round(Math.hypot(A[0] - B[0], A[1] - B[1]) / (.16 * k))), r = []; for (let i = 0; i < q; i++) { const u = i / q, v = (i + .5) / q; if (i) r.push([lerp(A[0], B[0], u), lerp(A[1], B[1], u), 1]); r.push([lerp(A[0], B[0], v), lerp(A[1], B[1], v) + .05 * k]); } return r; })() : [];
      const Od = op.map((p, i) => (i === N - 1 ? [...p.slice(0, 2), 1] : p)), d = path([...Od, ...bot, ...L.edge.slice().reverse()]);
      const cid = uid("v"), clip = `<clipPath id="${cid}"><path d="${d}"/></clipPath>`, mk = (u, v) => { const i = clamp(u, 0, .999) * (N - 1), j = Math.floor(i), q = i - j, A = [lerp(op[j][0], op[j + 1][0], q), lerp(op[j][1], op[j + 1][1], q)], B = [lerp(ip[j][0], ip[j + 1][0], q), lerp(ip[j][1], ip[j + 1][1], q)]; return [lerp(A[0], B[0], v), lerp(A[1], B[1], v), Math.atan2(op[j + 1][1] - op[j][1], op[j + 1][0] - op[j][0]) / D, Math.hypot(A[0] - B[0], A[1] - B[1])]; };
      let inn = ""; for (let i = 0; i < 3; i++) { const v = .2 + i * .22; inn += taperLine([0, .25, .5, .75, 1].map((u) => mk(u, v + .03 * Math.sin(u * 5 + i)).slice(0, 2)), li * 1.1, { col: M.lace2, op: .34, a: .3, b: .02 }); }
      const spots = []; for (let i = 0; i < 26; i++) { const p = mk(hash(seed + i * 1.7, side * m), .06 + .66 * hash(seed + i * 2.3, side * m + 4)), r = k * (.007 + .009 * hash(i, seed)); if (p[3] > .1 * k) spots.push(`M${R1(p[0])} ${R1(p[1] - r * 1.5)}l${R1(r)} ${R1(r * 1.6)}l${R1(-r)} ${R1(r * 1.4)}l${R1(-r)} ${R1(-r * 1.5)}Z`); }
      if (spots.length) inn += fill(spots.join(""), M.moth, .8);
      // moths: along the panel every .35 hh; on the hood they lean with the head
      const len = [0]; for (let i = 1; i < N; i++) len.push(len[i - 1] + Math.hypot(op[i][0] - op[i - 1][0], op[i][1] - op[i - 1][1]) / k); const T = len[N - 1], uAt = (q) => { let i = 1; while (i < N - 1 && len[i] < q) i++; return (i - 1 + clamp((q - len[i - 1]) / (len[i] - len[i - 1] || 1))) / (N - 1); };
      const q0 = near ? .3 - .05 * front : .25, sc = side * m; for (let q = q0, i = 0; q < T - .14; q += .3, i++) { const u = uAt(q), wd = mk(u, .5)[3] / k; if (wd < .09) continue; const v = .45 + (i % 2 ? -.19 : .2) * sm(.34, .6, wd), p = mk(u, v), hood = sm(1.15, .75, q), z = clamp(wd * .95, .19, .295) * k, along = p[2] + (m * side < 0 ? 180 : 0), r0 = ((along + 540) % 360) - 180, rot = lerp((hash(seed + i, sc + 9) - .5) * 24 + sc * 5, r0 * .8, hood); inn += useMoth(mid, p[0], p[1], z, rot, clamp(wd * 3, .78, 1)); }
      s += clip + fill(d, M.veil) + `<g clip-path="url(#${cid})">${fill(path([...op.slice(0, N).map((p) => p), ...op.map((p, i) => [lerp(p[0], ip[i][0], .2), lerp(p[1], ip[i][1], .2)]).reverse()]), M.veilD, .75)}${inn}${L.svg}</g>`; lines += line(path(Od, false), lw) + line(path([...(bot.length ? [Od[N - 1]] : []), ...bot, ...L.edge.slice().reverse()], false), lw);
    }
    s += lines;
    if (wings > .01) {   // the cloth opens like two moth wings behind her
      const [bd, bi] = mothDefs(mix(M.moth, M.veilD, .35)); let q = bd; const z = wings, fl = (y) => z * .07 * Math.sin(t * 5.2 + y * 2);
      for (const d of [-1, 1]) {
        const O = [[.1, -.45], [.42, -.4], [.4 + .42 * z, -.12 - .1 * z], [.42 + .82 * z, .2 + fl(0)], [.46 + 1.05 * z, .62 + fl(1)], [.5 + 1.02 * z, 1.02 + fl(2)]].map(([x, y]) => [x * d, y]), I = [[.1, 1.75], [.06, .6]].map(([x, y]) => [x * d, y]), op = O.map(GV), e = L2(O[5], [.3 * d, 1.95 + fl(3) * .5], 4).map(GV);
        const sc = lace([...op.slice(2), ...e.slice(1)], k, -d * 1, seed + d), dd = path([...op.slice(0, 2), ...sc.edge, ...I.map(GV)]), id = uid("w");
        q += `<clipPath id="${id}"><path d="${dd}"/></clipPath>` + line(dd, lw * 2) + fill(dd, M.veilD) + `<g clip-path="url(#${id})" >${sc.svg}` + [[.62, .12, .3], [1.05, .5, .32], [.72, .66, .3], [1.12, .92, .3], [.72, 1.2, .3], [.45, 1.55, .26]].map(([x, y, s2]) => { const p = GV([d * (.3 + (x - .1) * lerp(.45, 1, z)), y]); return useMoth(bi, p[0], p[1], s2 * k, d * 14, 1); }).join("") + "</g>";
      }
      back = q + back;
    }
    return s;
  })();

  // ---------- the lovely face
  const mo = keyed(MOUTH, f), mShift = pf * .02;
  const lips = (up) => {
    const longN = teeth > .02 ? clamp(teeth) : 0, sx = keyed(SLOT_X, f), sw = keyed(SLOT_W, f); let wn = mo[2] * X.lipW, wf = mo[3] * X.lipW;
    if (longN) for (const s of ORDER) { const gg = clamp(grow[s * m] * 4), j = s + 2; if (gg > 0) { wn = Math.max(wn, lerp(wn, mo[0] - (sx[j] - sw[j] / 2) + .012, gg)); wf = Math.max(wf, Math.min(lerp(wf, sx[j] + sw[j] / 2 - mo[0] + .008, gg), f > 50 ? .06 : 1)); } }
    const round = sm(.72, 1, talk), op = .012 * sm(0, .15, talk) + .075 * sm(.1, .65, talk) + .012 * round + .09 * X.part * (1 - talk) + (longN ? .018 : 0); wn *= 1 - .3 * round - .06 * talk; wf *= 1 - .3 * round - .06 * talk;
    const sN = X.smile + X.skew, sF = X.smile - X.skew * .4, wide = clamp((wn + wf) / (mo[2] + mo[3]) - 1), hu = .036 * (1 - .25 * wide), hl_ = .055 * (1 - .2 * wide), U = [-1, -.72, -.4, -.14, 0, .14, .4, .72, 1], px = (u) => mo[0] + u * (u < 0 ? wn : wf), mid = (u) => mo[1] + mShift - (u < 0 ? sN : sF) * Math.pow(Math.abs(u), 1.7) - wide * .02 + .006, cu = [0, .42, .84, 1, .86, 1, .84, .42, 0], cl = [0, .5, .88, 1, 1.02, 1, .88, .5, 0], dome = (u) => 1 - Math.pow(Math.abs(u), 2.2);
    const uT = U.map((u, i) => [px(u), mid(u) - hu * cu[i] - op * .3 * dome(u) + (f > 70 && i === 8 ? .01 : 0)]), uB = U.map((u) => [px(u), mid(u) - op * .3 * dome(u)]), lT = U.map((u) => [px(u), mid(u) + op * .75 * dome(u)]), lB = U.map((u, i) => [px(u), mid(u) + hl_ * cl[i] + op * .75 * dome(u)]);
    const C = (A) => { A[0][2] = 1; A[8][2] = 1; return A; }, poly = (A, B) => path(HP([...C(A), ...B.slice().reverse()]));
    if (up) return fill(poly(uT, uB), M.slip) + taperLine(HP(uB), li * 1.5) + (teeth > 0 ? taperLine(HP(uT), li * .8, { op: .5 }) : "");
    let s = ""; const all = poly(uT, lB);
    s += fill(all, M.slip); if (op > .004) { const hole = poly(uB, lT); s += fill(hole, mix(M.gum, E.ink, .72)) + (op > .05 && !longN ? fill(path(HP([[px(-.5), mid(-.5) + op * .5], [px(0), mid(0) + op * .28], [px(.5), mid(.5) + op * .5], [px(0), mid(0) + op * .74]])), M.gum) : ""); }
    s += fill(path(HP([[px(-.62), mid(-.62) + op * .4 + .012], [px(-.2), mid(0) + op * .75 + .02], [px(.35), mid(0) + op * .75 + .018], [px(.5), mid(.5) + op * .5 + .014], [px(.2), mid(0) + op * .75 + .03], [px(-.3), mid(0) + op * .75 + .034]])), mix(M.slip, "#d8736a", .5), .55);
    s += fill(path(HP([[px(-.95), mid(-.95) + .004], [px(-.5), mid(-.5) + op * .6 + hl_ * .72], [px(0), mid(0) + op * .75 + hl_ * .8], [px(.5), mid(.5) + op * .6 + hl_ * .7], [px(.95), mid(.95) + .004], [px(.5), mid(.5) + op * .6 + hl_ * 1.02], [px(0), mid(0) + op * .75 + hl_ * 1.1], [px(-.5), mid(-.5) + op * .6 + hl_ * 1.02]])), mix(M.slip, E.ink, .4), .55);
    s += taperLine(HP(uB), li * 1.7); if (op > .004) s += taperLine(HP(lT), li);
    // the corners of the smile
    s += taperLine(HP([[px(-1) + .012, mid(-1) + .008], [px(-1) - .008, mid(-1) - .002], [px(-1) - .012 - X.smile * .12, mid(-1) - .012]]), li); if (f < 60) s += taperLine(HP([[px(1) - .01, mid(1) + .008], [px(1) + .006, mid(1) - .002], [px(1) + .009, mid(1) - .011]]), li * .9);
    return s;
  };
  const eye = (K, near) => {
    const [O, I, bow] = pit(K.map((p, i) => (i < 2 ? p : p)), 1).map((p, i) => (i === 2 ? K[2] : p)); let dx = I[0] - O[0], dy = I[1] - O[1], L = Math.hypot(dx, dy); if (L < .025) return "";
    const lid = clamp(X.lid * (1 - pf * .12) * (1 - .16 * clamp(ly)), 0, 1.35), up = bow[0] * lerp(lid, -.55 * bow[1] / bow[0], blink), lo = bow[1] * (1 - .55 * X.low) * lerp(1, .55, blink), nx = dy / L, ny = -dx / L, sg = ny < 0 ? 1 : -1;
    const pt = (u, h) => [O[0] + dx * u + nx * h * sg, O[1] + dy * u + ny * h * sg], su = [0, .5, .86, 1, .9, .6, 0], sl = [0, .42, .78, 1, .95, .6, 0], U = [0, .14, .32, .52, .72, .89, 1];
    const A = U.map((u, i) => pt(u, up * su[i])), B = U.map((u, i) => pt(u, -lo * sl[i])); const lens = path(HP([[...A[0], 1], ...A.slice(1, 6), [...A[6], 1], ...B.slice(1, 6).reverse()]));
    const fold = taperLine(HP(U.slice(1, 6).map((u, i) => pt(u - .02, bow[0] * (.62 + .5 * Math.min(1, X.lid)) * su[i + 1] + .028))), li * .95, { col: M.sskinS });
    const wingT = pt(-.13, near && f > 70 ? .012 : .026), lash = path(HP([[...wingT, 1], pt(.0, up * .1 + .012), pt(.14, up * .62 + .012), pt(.36, up * 1.02 + .013), pt(.6, up * 1.0 + .012), pt(.86, up * .72 + .008), [...pt(1.03, -.004), 1], pt(.86, up * .55), pt(.6, up * .86), pt(.36, up * .86), pt(.14, up * .4), pt(.03, -.004)]));
    let s = fold;
    if (blink < .93) {
      const id = uid("e"), ic = near ? lerp(.52, .8, sm(35, 85, f)) : .5, r = Math.min(.066, L * .36), rx = r * (near ? lerp(1, .95, sm(50, 85, f)) : lerp(1, .8, sm(10, 40, f))), cu = ic + lx * (f > 70 ? .1 : .19) * (I[0] > O[0] ? 1 : -1), c = pt(cu, bow[0] * .2 - ly * .024 - blink * .02);
      const el = (x, y, a1, b1, q = 0) => path(HP([0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const an = i * Math.PI / 4, w = 1 + (hash(i, seed + q) - .5) * .06; return [x + Math.cos(an) * a1 * w, y + Math.sin(an) * b1 * w]; })));
      const am = clamp(o.amber ?? sm(2.55, 3.2, teeth)) * (tru < 1 ? 1 : 1);
      s += `<clipPath id="${id}"><path d="${lens}"/></clipPath>` + fill(lens, mix(E.white, M.sskin, .08)) + `<g clip-path="url(#${id})">` + fill(el(c[0], c[1], rx, r * 1.02), E.ink) + fill(el(c[0] + .004, c[1] + r * .34, rx * .6, r * .36, 3), E.iris, .8) +
        (am > .01 ? fill(el(c[0], c[1], .0185 * am * rx / r, .0195 * am, 5), E.eye) + fill(el(c[0] - .003, c[1] - .004, .007 * am, .007 * am, 6), E.amberL) : "") + fill(el(c[0] - rx * .38 * m, c[1] - r * .42, .013, .014, 7), E.white, 1 - am * .7) +
        fill(path(HP([A[0], ...A.slice(1), ...U.map((u, i) => pt(u, up * su[i] - .014)).reverse()])), mix(M.sskinS, E.ink, .5), .5) + "</g>" + taperLine(HP(B.slice(0, 7)), li * .9, { a: .3, b: .3 });
    }
    return s + fill(lash, E.ink);
  };
  const browOf = (K, near) => { const u0 = X.brow + (X.lid > 1 ? 0 : 0), P = pit(K).map(([x, y], i) => [x, y + u0 - (i === 0 ? X.inner : i === 1 ? X.inner * .5 + X.arch * .5 : i === 2 ? X.arch : 0) - (near ? X.skew * .5 : 0)]), S = sample(P, 3); return fill(ribbon(HP(S), [.006 * k, .013 * k, .0185 * k, .0165 * k, .011 * k, 0]), E.ink); };
  const lovely = () => {
    const id = uid("f"); let s = fill(lovD, M.sskin), inn = "";
    // cel shadow: under the hair on the near side and up under the jaw, hand-cut; light on the brow, the far cheek
    const P = lov, sh = [[...P[22], 1], [lerp(P[22][0], P[4][0], .05), P[22][1] + .06], [P[21][0] + .05, P[21][1] + .02], [P[20][0] + .03, P[20][1] + .03], [P[19][0] + .055, P[19][1] + .01], [P[18][0] + .075, P[18][1] - .02], [P[17][0] + .07, P[17][1] - .035], [P[16][0] + .04, P[16][1] - .022], [...P[15], 1], [P[16][0] - .02, P[16][1] + .05], [P[17][0] - .08, P[17][1] + .05], [P[19][0] - .1, P[19][1]], [P[21][0] - .1, P[21][1]]];
    const wN = lerp(.62, 1, sm(0, 16, f)), wF = .62 * (1 - sm(0, 16, f)), both = (Q, col, op) => fill(path(HP(Q)), col, op * wN) + (wF > .01 ? fill(path(HP(mir(Q))), col, op * wF) : "");
    inn += both(sh, M.sskinS, .5) + fill(path(HP([[...P[0], 1], P[1], P[2], P[3], [P[3][0] - .02, P[3][1] + .035], [P[2][0] - .02, P[2][1] + .035], [P[0][0], P[0][1] + .1], [P[23][0] + .03, P[23][1] + .045], [P[22][0] + .03, P[22][1] + .03], P[22], P[23], P[24]])), M.sskinS, .38);
    const c = [lerp(mo[0], P[19][0], .55), .165]; inn += both([[c[0] - .06, c[1] - .005], [c[0], c[1] - .035], [c[0] + .062, c[1] - .008], [c[0] + .05, c[1] + .03], [c[0] - .01, c[1] + .045], [c[0] - .055, c[1] + .03]], M.blush, .09);
    inn += fill(path(HP([[mo[0] - .035, .432 + drop], [mo[0], .42 + drop], [mo[0] + .035, .43 + drop], [mo[0], .452 + drop]])), M.sskinL, .3);
    inn += both([[lerp(mo[0], P[21][0], .62), .092], [lerp(mo[0], P[21][0], .4), .082], [lerp(mo[0], P[21][0], .16), .1], [lerp(mo[0], P[21][0], .4), .108]], M.sskinL, .34 * (1 - sm(45, 75, f))) + fill(path(HP([[lerp(P[0][0], P[3][0], .5), -.185], [lerp(P[0][0], P[3][0], .2), -.225], [lerp(P[0][0], P[22][0], .3), -.2], [lerp(P[0][0], P[22][0], .1), -.18]])), M.sskinL, .38);
    inn += eye(keyed(EYE_N, f), true) + (f < 68 ? eye(keyed(EYE_F, f), false) : "") + browOf(keyed(BROW_N, f), true) + (f < 68 ? browOf(keyed(BROW_F, f), false) : "");
    const nw = 1 - sm(58, 72, f), N = pit(keyed(NOSE, f)), Hk = pit(keyed(HOOK, f)); if (nw > .01) inn += taperLine(HP(N), li * lerp(.8, 1.25, sm(3, 14, f)) * nw, { a: .5, b: .05 });
    inn += taperLine(HP(Hk), li * lerp(1.25, .95, sm(65, 85, f)), { col: mix(M.sskinS, E.ink, f > 75 ? .3 : .75), a: .1, b: .35 });
    inn += lips(false);
    return s + `<clipPath id="${id}"><path d="${lovD}"/></clipPath><g clip-path="url(#${id})">${inn}</g>` + line(lovD, lw);
  };

  // ---------- the bone face
  const rootY = .255 + mShift - .075 * sm(0, .4, jaw), sl = keyed(SLOT_X, f), sw = keyed(SLOT_W, f), sa = keyed(SLOT_A, f), smile = X.smile * .9;
  const sq = lerp(.585, 1, spreadT) * (1 + .24 * sm(0, .7, jaw)), slotX = (j) => { const z = sl[2] + (sl[clamp(j, 0, 4)] - sl[2]) * sq; return j < 0 ? z - (sl[1] - sl[0]) * sq * .86 : j > 4 ? z + (sl[4] - sl[3]) * sq * .8 : z; };
  const arc = (x) => { const d = (x - sl[2]) / .22; return (smile * .9 - .07 * sm(0, .4, jaw)) * d * d; };   // the row lifts at its ends with the smile
  const bone = () => {
    const id = uid("b"); let s = fill(bonD, M.bone), inn = ""; const P = bon;
    const hol = (K, near, q) => {
      const [cx, cy, hw, hh, tl] = K; if (hw < .02) return ""; const c = Math.cos(tl * D), z = Math.sin(tl * D), dir = near ? 1 : -1, yy = cy + pf * .04, eg = (P0, g = 1) => path(HP(P0.map(([u, v]) => { const x = u * hw * dir * g, y = v * hh * g; return [cx + x * c - y * z, yy + x * z + y * c]; }))), EG = [[1.05, .32], [.7, -.38], [.12, -.88], [-.5, -.98], [-.98, -.5], [-.98, .26], [-.45, .84], [.35, .9]];
      const cid = uid("h"), d = eg(EG); let r = line(eg(EG, 1.02), lw * .9) + fill(d, M.hollow) + `<clipPath id="${cid}"><path d="${d}"/></clipPath><g clip-path="url(#${cid})">` + fill(eg([[1.1, .1], [.62, -.1], [.05, -.52], [-.55, -.5], [-1.2, .1], [-1.2, -1.2], [1.1, -1.2]]), mix(M.hollow, E.ink, .38));
      const e = o.eye ?? 1; if (e > 0 && blink < .9) { const ex = cx + lx * hw * .42, ey = yy + .012 + ly * hh * .4, dot = (R, g) => path(HP([0, 1, 2, 3, 4, 5, 6].map((i) => { const an = i * 6.283 / 7 + .3; const w = R * (1 + (hash(i, seed + g) - .5) * .16); return [ex + Math.cos(an) * w * (near ? 1 : lerp(1, .85, f / 40)), ey + Math.sin(an) * w * (1 - blink * .9)]; })));
        r += fill(dot(.032 * e, 1), mix(M.hollow, E.eye, .22)) + fill(dot(.024 * e, 2), E.eye) + fill(dot(.009 * e, 3), E.amberL); }
      r += "</g>" + taperLine(HP([[.98, .62], [.4, 1.18], [-.4, 1.16], [-.98, .62]].map(([u, v]) => { const x = u * hw * dir, y = v * hh; return [cx + x * c - y * z, yy + x * z + y * c]; })), li * .8, { col: M.boneS });
      // the brow bone, one thin arc
      r += taperLine(HP([[.75, -1.25], [.1, -1.72], [-.7, -1.5]].map(([u, v]) => { const x = u * hw * dir, y = v * hh - X.inner * .6 * (u > 0 ? 1 : 0); return [cx + x * c - y * z, yy + x * z + y * c]; })), li * .9, { col: M.boneS });
      return r;
    };
    // shadow side + sunken cheeks
    const ch = (i0, i1, i2, i3, d) => fill(path(HP([[...P[i0], 1], [P[i1][0] + d * .055, P[i1][1] - .012], [P[i2][0] + d * .075, P[i2][1] + .02], [P[i3][0] + d * .035, P[i3][1] - .02], [...P[i3], 1], [P[i2][0] - d * .06, P[i2][1]], [P[i1][0] - d * .06, P[i1][1]]])), M.boneS, .8);
    const wedge = (i0, i1, i2, d) => fill(path(HP([[P[i0][0] - d * .02, P[i0][1] - .005, 1], [P[i0][0] + d * .05, P[i0][1] + .03], [P[i1][0] + d * .048, P[i1][1] + .035], [P[i2][0] + d * .03, P[i2][1] + .03, 1], [P[i1][0] - d * .05, P[i1][1]]])), mix(M.boneS, M.hollow, .42), .85);
    inn += ch(21, 20, 19, 18, 1) + wedge(20, 19, 18, 1) + (f < 50 ? wedge(7, 8, 10, -1) : "") + (f < 50 ? ch(5, 7, 9, 11, -1) : "");
    inn += fill(path(HP([[...P[0], 1], P[1], P[2], P[3], [P[3][0] - .03, P[3][1] + .025], [P[2][0] - .02, P[2][1] + .045], [P[0][0], P[0][1] + .105], [P[23][0] + .03, P[23][1] + .05], [P[22][0] + .05, P[22][1] + .03], P[22], P[23], P[24]])), M.boneS, .55);
    inn += fill(path(HP([[lerp(P[0][0], P[22][0], .5), -.17], [lerp(P[0][0], P[22][0], .1), -.225], [lerp(P[0][0], P[3][0], .45), -.185], [lerp(P[0][0], P[3][0], .2), -.155], [lerp(P[0][0], P[22][0], .2), -.15]])), M.boneL, .45);
    inn += hol(keyed(HOL_N, f), true, 1) + (f < 72 ? hol(keyed(HOL_F, f), false, 2) : "");
    // nose gap: two slits that meet
    const g = keyed(GAP, f), gy = pf * .03, slit = (d, w) => path(HP([[g[0], g[1] + gy, 1], [g[0] + d * w * .55, g[1] + .06 + gy], [g[0] + d * (w + .012), g[3] - .02 + gy], [g[0] + d * w * .8, g[3] + gy], [g[0] + d * w * .2, g[3] - .035 + gy]])); inn += fill(slit(-1, g[2]) + slit(1, g[4]), mix(M.hollow, E.ink, .5));
    // hairline cracks, few
    const cN = m > 0 ? 1 : Math.abs(sm(7, 19, f) * 2 - 1), cr1 = (Q, w = .7) => taperLine(HP(m < 0 && f < 13 ? mir(Q) : Q), li * w * cN, { col: mix(M.boneS, E.ink, .3), a: .02, b: .5 }); inn += cr1([[P[22][0] + .03, P[22][1] - .02], [P[22][0] + .07, P[22][1] - .055], [P[22][0] + .075, P[22][1] - .085], [P[22][0] + .12, P[22][1] - .1]]) + cr1([[P[20][0] + .012, P[20][1] - .02], [P[20][0] + .05, P[20][1] - .03], [P[20][0] + .065, P[20][1] - .01], [P[20][0] + .09, P[20][1] - .02]], .6);
    if (jaw < .2) inn += cr1([[P[14][0] - .01, P[14][1] - .012], [P[14][0] - .03, P[14][1] - .04], [P[14][0] - .022, P[14][1] - .062]], .6);
    // the open mouth: deep and dark, dark red inside
    let lower = ""; const RED = o.tone ? M.gum : mix(M.gum, "#8a1f2a", .6), mh = drop > .004, lowX = (j) => { const z = slotX(j) * .94 + sl[2] * .06, cx = lerp(0, .12, f / 85); return lerp(z, cx + (z - cx) * .74, jaw); };
    if (mh) {
      const by = .345 + drop, n0 = slotX(-1) + .0 - .02 * jaw, f0 = Math.min(slotX(5) - .0 + .02 * jaw, f > 45 ? P[9][0] + .02 : 9), nr = (y) => { let b = P[18]; for (let i = 14; i < 21; i++) if ((P[i][1] - y) * (P[i + 1][1] - y) <= 0) { const u = (y - P[i][1]) / (P[i + 1][1] - P[i][1] || 1); b = [lerp(P[i][0], P[i + 1][0], u)]; } return b[0]; }, fr = (y) => { let b = P[10]; for (let i = 7; i < 14; i++) if ((P[i][1] - y) * (P[i + 1][1] - y) <= 0) { const u = (y - P[i][1]) / (P[i + 1][1] - P[i][1] || 1); b = [lerp(P[i][0], P[i + 1][0], u)]; } return b[0]; }, it = lerp(.062, .082, f / 60), ifr = lerp(.062, .026, f / 45);
      const ys = [.3, .52, .76], L = ys.map((u) => { const y = lerp(rootY, by, u); return [lerp(n0, nr(y) + it, sm(0, .3, jaw)), y]; }), R = ys.map((u) => { const y = lerp(rootY, by, u); return [lerp(f0, fr(y) - Math.max(.022, ifr), sm(0, .3, jaw)), y]; });
      const hole = [[n0, rootY + .02 - arc(n0), 1], ...L, [lowX(0) - .02, by - .03 * jaw], [lowX(2), by + .012], [lowX(4) + .02, by - .03 * jaw], ...R.reverse(), [f0, rootY + .02 - arc(f0), 1], [sl[2], rootY + .012]], hd = path(HP(hole)), hid = uid("o");
      inn += line(hd, lw * 1.5) + `<clipPath id="${hid}"><path d="${hd}"/></clipPath>` + fill(hd, mix(RED, E.ink, .62)) + `<g clip-path="url(#${hid})">` + fill(path(HP([[n0 - .1, rootY + .1], [n0 + .09, rootY + .1], [L[1][0] + .085, L[1][1]], [lowX(1) + .02, by - .22 * jaw], [lowX(3), by - .16 * jaw], [R[0]?.[0] ?? f0, by - .3 * jaw], [f0 + .1, by + .1], [n0 - .1, by + .1]])), RED, .95) +
        fill(path(HP([[n0 + .05, rootY - .02], [L[1][0] + .1, lerp(rootY, by, .45)], [lowX(1) + .04, by - .34 * jaw], [lowX(2) + .02, by - .27 * jaw], [lowX(3) - .02, by - .42 * jaw], [f0 - .03, lerp(rootY, by, .4)], [f0, rootY - .02]])), mix("#12060f", RED, .1)) + fill(path(HP([[sl[2] - .14, rootY - .02], [sl[2] - .1, rootY + .09 * jaw + .02], [sl[2], rootY + .12 * jaw + .02], [sl[2] + .1, rootY + .08 * jaw + .02], [sl[2] + .13, rootY - .02]])), mix(RED, E.ink, .3)) + "</g>";
    }
    // the short lower row, on the lower jaw
    const [dn, up] = [drop > .004 ? drop : 0, 0], lowY = .402 + dn + mShift, lh = lerp(.092, .25, sm(.15, .8, jaw)); for (const j of f > 70 ? [0, 1, 2, 3, 4] : [-1, 5, 0, 4, 1, 3, 2]) { const x = lowX(j), w = sw[clamp(j, 0, 4)] * sq * .92 * lerp(1, .9, jaw) * (j < 0 || j > 4 ? .8 : 1), out = j < 0 || j > 4; if (out && jaw > .3) continue; const L0 = (lh + .014) * (out ? .8 : 1 - .06 * Math.abs(j - 2)); lower += toothShape(...H([x, lowY - arc(x) * (1 - jaw)]), w * k, L0 * k, -roll - (j - 2) * m * (2 + 4 * jaw), (j - 2) * -.03 * m * jaw, -1, TU.url(sm(.2, .8, jaw) * .6), li * 1.4, { short: jaw < .3, plain: w * k < 9 }); }
    inn += lower;
    if (!mh || drop < .03) { const xs = [-1, 0, 1, 2, 3, 4, 5].map(slotX), Q = [[xs[0] - .035, rootY + .07 - arc(xs[0] - .035) - .008], ...xs.map((x) => [x, rootY + .078 - arc(x)]), [Math.min(xs[6] + .035, P[10][0]), rootY + .07 - arc(xs[6] + .035) - .008]]; inn += taperLine(HP(Q), li * 1.2); }
    return s + `<clipPath id="${id}"><path d="${bonD}"/></clipPath><g clip-path="url(#${id})">${inn}</g>` + line(bonD, lw);
  };
  // ---------- the upper teeth: long ones for both faces, the short ones only in bone (they grow out of the same roots)
  const tr = clamp(o.tremble ?? 0), upper = (isBone) => {
    let s = "", sh = ""; const R0 = isBone ? rootY : mo[1] + mShift - .004 - .02 * clamp(teeth / 3), list = isBone && f <= 70 ? [-1, 5, 0, 4, 1, 3, 2] : [0, 4, 1, 3, 2]; if (f > 45) list.sort((p, q) => p - q);
    for (const j of list) {
      const out = j < 0 || j > 4, gr = out ? 0 : grow[(j - 2) * m] ?? 0; if (!isBone && gr <= .004) continue; if (out && teeth > 1.7) continue;
      const jj = clamp(j, 0, 4), full = .42 * (1 - .035 * Math.abs(jj - 2)) * (1 + .5 * jaw * (isBone ? 1 : 0)), short = isBone ? .108 * (1 - .05 * Math.abs(j - 2)) * (out ? .85 * (1 - sm(.7, 1.7, teeth)) : 1) : .0, L = lerp(short, full, gr), next = tr > 0 && ORDER.findIndex((q) => q === (j - 2) * m) === Math.min(4, Math.floor(teeth + .001)) ? 1 : 0;
      const x = isBone ? slotX(j) : lerp(sl[j], mo[0] + (sl[j] - mo[0]) * .98, 1), w0 = sw[jj] * (isBone ? lerp(sq * .94, 1 + .3 * jaw, gr) : lerp(.72, 1, clamp(gr * 2))) * (out ? .82 : 1), shk = tr * Math.sin(t * 95 + j) * (.35 + next) * (next ? 3.2 : 1.2);
      const base = H([x, R0 - arc(x) * (isBone ? 1 : .3)]), one = toothShape(base[0] + shk * k * .0016, base[1], w0 * k, L * k, -roll + sa[jj] * -m * lerp(.3, 1, gr) * -1 + shk, (jj - 2) * -.012 * m * gr, 1, TG.url(isBone ? gr : 1), li * 1.5, { short: gr < .15, plain: w0 * k < 9 }); if (isBone && gr < .04) sh += one; else s += one;
    }
    if (sh) { const id = uid("q"); s = `<clipPath id="${id}"><path d="${bonD}"/></clipPath><g clip-path="url(#${id})">${sh}</g>` + s; }
    return s;
  };

  // ---------- lovely -> bone: a hand-cut edge climbs from the jaw
  let face; const LF = () => lovely() + (teeth > .004 ? upper(false) + `<g>${lips(true)}</g>` : ""), BF = () => { const u = upper(true); if (o.split) { long = u; return bone(); } return bone() + u; };
  if (tru <= .004) face = LF(); else if (tru >= .996) face = BF(); else {
    const yb = lerp(.55, -.42, tru), Q = []; for (let i = 0; i <= 12; i++) { const x = -.42 + i * .07; Q.push([x, yb + (i % 2 ? .03 : -.028) * (.5 + hash(i, seed + 2)) + .05 * Math.sin(i * .9 + 1) - .09 * Math.abs(x) * 2 * (1 - tru), ...(i % 3 ? [] : [1])]); }
    const lowReg = path(HP([[...Q[0]], ...Q.slice(1), [.9, Q[12][1], 1], [.9, 2.6, 1], [-.9, 2.6, 1], [-.9, Q[0][1], 1]])), upReg = path(HP([[...Q[0]], ...Q.slice(1), [.9, Q[12][1], 1], [.9, -.9, 1], [-.9, -.9, 1], [-.9, Q[0][1], 1]])), a1 = uid("t"), a2 = uid("t"), a3 = uid("t"), inFace = Q.filter(([x]) => x > -.36 && x < .4);
    face = `<clipPath id="${a1}"><path d="${upReg}"/></clipPath><clipPath id="${a2}"><path d="${lowReg}"/></clipPath><g clip-path="url(#${a1})">${lovely()}</g><g clip-path="url(#${a2})">${bone()}</g><clipPath id="${a3}"><path d="${lovD}"/></clipPath><g clip-path="url(#${a3})">${line(path(HP(inFace.map(([x, y, c]) => (c ? [x, y + .014, c] : [x, y + .014]))), false), li * 2.2, M.boneS)}${line(path(HP(inFace), false), li * 1.9)}</g>` + (yb < mo[1] ? upper(true) : teeth > .004 ? upper(false) + lips(true) : "");
  }
  front_ = `<defs>${TG.defs()}${TU.defs()}</defs>` + waves + line(capD, lw) + fill(capD, M.shair) + capSheen + face + veil + rimOf();
  return done();

  function rimOf() { if (!o.rim) return ""; const r = o.rim, scr = r.side * m, P = scr < 0 ? keyed(HOOD_NO, f) : keyed(HOOD_FO, f), w = Math.max(4, .011 * k), q = HP(P.slice(1, scr > 0 && f > 25 ? 4 : 7).map(([x, y]) => [x - scr * .016, y + .012])); let s = taperLine(q, w, { col: r.col ?? E.rim, op: r.a ?? .9, a: .3, b: .3 }); if (scr > 0) { const src = tru > .5 ? bon : lov; s += taperLine(HP(src.slice(3, tru > .5 && jaw > .1 ? 8 : 13).map(([x, y]) => [x - .014, y])), w * .8, { col: r.col ?? E.rim, op: (r.a ?? .9) * .85, a: .25, b: .3 }); } return s; }
  function done() {
    if (a > 100) long = "";
    const NT = keyed({ 0: [0, .4], 32: [-.075, .38], 60: [-.12, .38], 85: [-.14, .37] }, f), chinP = a > 100 ? [.05, .48] : [lerp(lov[14][0], lov[15][0], .6), .5 + drop], at = { crown: H([0, -.58]), chin: H(chinP), mouth: H([mo2()[0], mo2()[1]]), eyeL: null, eyeR: null, ear: H(keyed({ 0: [-.34, .06], 32: [-.26, .08], 85: [-.05, .12] }, f)), neckTop: H(NT), teethTip: H([sl2(), .7]), tooth: (s) => H([keyed(SLOT_X, f)[s * m + 2], .3 + .42 * grow2(s)]), hold: H([keyed(SLOT_X, f)[2], .262 + lerp(.3, .55, jaw)]) };
    const n = H([lerp(keyed(EYE_N, f)[0][0], keyed(EYE_N, f)[1][0], .5), 0]), q = H([lerp(keyed(EYE_F, f)[0][0], keyed(EYE_F, f)[1][0], .5), 0]); [at.eyeL, at.eyeR] = m > 0 ? [n, q] : [q, n];
    logHead({ owner: o.owner ?? "sayona", head: [X0, Y0], rot: roll, headH: k, headW: .95 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: [at.neckTop[0], at.neckTop[1] + .42 * k], k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
    return { back, front: front_, teeth: long, at };
  }
  function mo2() { return keyed(MOUTH, f); } function sl2() { return keyed(SLOT_X, f)[2]; } function grow2(s) { return slotGrow(teeth)[s]; }

  // ---------- from behind (100 .. 180): the veil, and at 100..165 the cheek line with a lash
  function backView() {
    const u = sm(100, 165, a), cx = lerp(0, .02, u), c = [[.29, -.2], [.372 - .05 * u, -.1], [.352 - .06 * u, 0], [.372 - .075 * u, .1], [.352 - .08 * u, .24], [.29 - .08 * u, .37], [.18 - .05 * u, .47], [.02, .46], [0, 0]], col = tru > .5 ? M.bone : M.sskin, colS = tru > .5 ? M.boneS : M.sskinS, cd = path(HP(c)), id = uid("k");
    const hr = path(HP([[.33 - .02 * u, .02, 1], [.4 - .02 * u, -.06], [.415 - .01 * u, -.18], [.38, -.32], [.28, -.45], [.1, -.55], [-.1, -.55], [-.2, 0], [.05, .5], [.12, .3], [.2 - .02 * u, .12]])), vl = vO.len ?? 1.75, GV = G(hang(o, vl, .065, seed + 8, .85), vl), OL = [[.33, -.4], [.16, -.55], [-.06, -.615], [-.28, -.57], [-.46, -.42], [-.57, -.2], [-.61, .1], [-.65, .4], [-.72, .8], [-.8, 1.25], [-.86, 1.7], [-.9, 2.1]].map(GV), IL = [[.33, -.4], [.28, -.3], [.21, -.17], [.185, 0], [.15, .15], [.145, .32], [.2, .5], [.28, .75], [.31, 1.05], [.36, 1.4], [.4, 1.75], [.43, 2.08]].map(GV);
    const L = lace(IL, k, m, seed), d = path([[...OL[0], 1], ...OL.slice(1, -1), [...OL[11], 1], ...L.edge.slice().reverse()]), vid = uid("v"), [md, mid] = mothDefs(); let inn = "";
    for (let i = 0; i < 6; i++) { const v = .1 + i * .15; inn += taperLine(OL.slice(1).map((p, j) => [lerp(p[0], IL[j + 1][0], v + .02 * Math.sin(j + i)), lerp(p[1], IL[j + 1][1], v)]), li * 1.1, { col: M.lace2, op: .42, a: .2, b: .02 }); }
    [[-.18, -.36, .32, -12], [-.32, .0, .34, -8], [.02, .1, .3, 6], [-.12, .46, .34, -4], [-.42, .72, .34, -10], [.08, .84, .32, 5], [-.2, 1.12, .34, 0], [-.52, 1.4, .34, -8], [.06, 1.5, .33, 6], [-.26, 1.8, .34, 0]].forEach(([x, y, z, r]) => { const p = GV([x, y]); if (y < vl + .25) inn += useMoth(mid, p[0], p[1], z * k, r * m + roll * Math.max(0, 1 - y), 1); });
    back = fill(path(HP([[-.3, .1], [.2, .1], [.22, .6], [.15, 1], [-.3, 1]])), M.shairS);
    front_ = `<clipPath id="${id}"><path d="${cd}"/></clipPath>` + fill(cd, col) + `<g clip-path="url(#${id})">` + fill(path(HP([[.1, -.2], [.27 - .05 * u, -.1], [.27 - .06 * u, .1], [.22 - .06 * u, .3], [.1, .44], [0, .5], [0, -.2]])), colS, .6) + (a < 150 && tru < .5 ? fill(path(HP([[.36 - .05 * u, -.035, 1], [.31 - .05 * u, -.03], [.27 - .05 * u, -.045, 1], [.31 - .05 * u, -.012]])), E.ink) : "") + "</g>" + line(cd, lw) + line(hr, lw) + fill(hr, M.shair) + md + `<clipPath id="${vid}"><path d="${d}"/></clipPath>` + fill(d, M.veil) + `<g clip-path="url(#${vid})">${fill(path([...OL, ...OL.map((p, i) => [lerp(p[0], IL[i][0], .16), lerp(p[1], IL[i][1], .16)]).reverse()]), M.veilD, .75)}${inn}${L.svg}</g>` + line(d, lw);
    return done();
  }
}

// ================================================================== THE CLOTH: bone-ash dress with a thin woven grid
// one pattern per body per frame: two threads each way, a little uneven. rot (deg) follows the body's lean
export function weaveDef(k, rot = 0, col = M.weave) { const id = uid("w"), c = R1(Math.max(9, .128 * k)), h = c / 2, w = Math.max(.8, .0095 * k); return [`<pattern id="${id}" patternUnits="userSpaceOnUse" width="${c}" height="${c}" patternTransform="rotate(${R1(rot + 1.5)})"><path d="M${R1(h * .5)},0 C${R1(h * .56)},${R1(h * .7)} ${R1(h * .44)},${R1(h * 1.3)} ${R1(h * .5)},${c} M0,${R1(h * .55)} C${R1(h * .7)},${R1(h * .5)} ${R1(h * 1.3)},${R1(h * .62)} ${c},${R1(h * .55)}" stroke="${col}" stroke-width="${R1(w * 1.5)}" opacity=".55" fill="none"/><path d="M${R1(h * 1.5)},0 V${c} M0,${R1(h * 1.52)} H${c}" stroke="${col}" stroke-width="${R1(w)}" opacity=".42" fill="none"/><path d="M${R1(h * .5)},${R1(h * .3)} v${R1(h * .5)} M${R1(h * 1.3)},${R1(h * .55)} h${R1(h * .5)} M${R1(h * 1.5)},${R1(h * 1.3)} v${R1(h * .45)}" stroke="${col}" stroke-width="${R1(w * 2.3)}" opacity=".4" fill="none"/></pattern>`, `url(#${id})`]; }

// ================================================================== THE BODIES. hh, origin = the head centre at rest; the poses face screen right (three-quarter), hair on the left
const NECK = { front: [[-.19, .3], [-.2, .5], [-.21, .68], [.055, .68], [.045, .5], [.05, .3]], sideL: [[-.26, .3], [-.27, .5], [-.3, .7], [-.02, .7], [-.02, .5], [.02, .36]], table: [[-.135, .3], [-.14, .5], [-.15, .68], [.15, .68], [.14, .5], [.135, .3]] };
const POSES = {
  // key-I4: three-quarter bust to the lap
  front: { neck: NECK.front, pivot: [-.1, 2.6], collar: [[-.235, .595, 1], [-.1, .625], [.075, .59, 1], [.078, .7], [.085, .81], [-.06, .85], [-.25, .82, 1]],
    torso: [[-.22, .76], [-.36, .84], [-.52, .94], [-.61, 1.08], [-.63, 1.3], [-.56, 1.55], [-.52, 1.8], [-.6, 2.15], [-.72, 2.45], [-.74, 2.75, 1], [.5, 2.75, 1], [.47, 2.4], [.36, 2.05], [.27, 1.8], [.3, 1.55], [.36, 1.32], [.35, 1.12], [.3, .98], [.2, .88], [.07, .79]],
    shades: [[[-.66, .9], [-.36, .9], [-.3, 1.2], [-.38, 1.55], [-.3, 1.8], [-.42, 2.2], [-.4, 2.8], [-.8, 2.8]], [[.06, 1.42], [.2, 1.5], [.36, 1.4], [.4, 1.55], [.3, 1.8], [.42, 2.2], [.55, 2.8], [.3, 2.8], [.22, 2.2], [.12, 1.85], [.17, 1.62]]], deep: [[[-.22, .8], [-.04, .84], [.08, .79], [.1, .84], [-.04, .91], [-.24, .88]]],
    folds: [[[.2, 1.5], [.14, 1.62], [.13, 1.76]], [[-.05, 1.9], [-.12, 2.2], [-.14, 2.6]], [[.18, 1.95], [.24, 2.25], [.26, 2.6]]],
    L: [-.47, 1.08], R: [.19, 1.07], bendL: 1, bendR: -1, restL: [-.12, 2.18], restR: [.1, 2.22],
    capR: [[.1, .805, 1], [.17, .85], [.25, .915], [.32, 1.0], [.35, 1.12, 1], [.27, 1.19], [.17, 1.23], [.08, 1.18], [.05, 1]], capL: [[-.2, .785, 1], [-.38, .85], [-.53, .94], [-.615, 1.04], [-.632, 1.14, 1], [-.52, 1.22], [-.4, 1.22], [-.3, 1.1], [-.22, .95]] },
  // key-I9: front, at the table
  table: { neck: NECK.table, pivot: [0, 2.4], collar: [[-.175, .585, 1], [0, .625], [.175, .585, 1], [.18, .7], [.2, .81], [0, .86], [-.2, .81]],
    torso: [[-.17, .77], [-.32, .84], [-.44, .93], [-.5, 1.08], [-.48, 1.3], [-.44, 1.6], [-.5, 1.9], [-.55, 2.3, 1], [.55, 2.3, 1], [.5, 1.9], [.44, 1.6], [.48, 1.3], [.5, 1.08], [.44, .93], [.32, .84], [.17, .77]],
    shades: [[[-.7, .95], [-.44, .95], [-.38, 1.25], [-.42, 1.6], [-.3, 1.95], [-.35, 2.4], [-.8, 2.4]], [[.12, 1.42], [.28, 1.5], [.46, 1.38], [.5, 1.2], [.66, 1.1], [.6, 1.7], [.5, 2.4], [.2, 2.4], [.14, 1.9], [.2, 1.65]]], deep: [[[-.19, .79], [0, .845], [.19, .79], [.21, .84], [0, .91], [-.21, .84]]],
    folds: [[[.16, 1.5], [.1, 1.62], [.1, 1.78]], [[-.2, 1.5], [-.13, 1.6], [-.12, 1.74]]], L: [-.42, 1.08], R: [.42, 1.08], bendL: 1, bendR: -1, restL: [-.0, 1.5], restR: [.02, 1.5],
    capR: [[.18, .78, 1], [.36, .845], [.53, .935], [.625, 1.03], [.66, 1.13, 1], [.55, 1.23], [.42, 1.23], [.32, 1.1], [.22, .95]], capL: [[-.18, .78, 1], [-.36, .845], [-.53, .935], [-.625, 1.03], [-.66, 1.13, 1], [-.55, 1.23], [-.42, 1.23], [-.32, 1.1], [-.22, .95]] },
  // key-I5: she leans over from her seat; the shoulders come up round the face
  over: { neck: [[-.2, .2], [-.2, .4], [-.24, .56], [.3, .5], [.26, .3], [.22, .15]], pivot: [.5, 2.2], collar: [[-.2, .42, 1], [.03, .5], [.27, .33, 1], [.36, .42], [.36, .55], [.1, .68], [-.24, .6, 1]],
    torso: [[-.2, .54], [-.38, .52], [-.52, .57], [-.62, .72], [-.62, 1], [-.5, 1.3], [-.44, 1.65], [-.5, 2.1, 1], [.8, 2.1, 1], [.72, 1.6], [.66, 1.2], [.68, .8], [.64, .56], [.54, .43], [.42, .37], [.33, .42]],
    shades: [[[-.75, .5], [-.46, .5], [-.38, .8], [-.42, 1.2], [-.3, 1.7], [-.3, 2.2], [-.8, 2.2]], [[-.24, .56], [.1, .67], [.3, .56], [.22, .8], [.2, 1.02], [.42, 1.06], [.6, 1], [.54, 1.3], [.62, 1.7], [.6, 2.2], [.05, 2.2], [.08, 1.5], [0, 1.1], [-.1, .8]]], deep: [[[-.23, .56], [.1, .65], [.36, .52], [.38, .58], [.1, .73], [-.25, .64]]],
    folds: [[[.62, .62], [.52, .84], [.5, 1.1]], [[.3, 1.15], [.2, 1.3], [.17, 1.6]]], L: [-.47, .72], R: [.52, .61], bendL: 1, bendR: -1, restL: [-.47, 1.42], restR: [.56, 1.36],
    capR: [[.33, .42, 1], [.42, .37], [.54, .43], [.64, .53], [.685, .66, 1], [.57, .77], [.44, .76], [.35, .64], [.3, .5]], capL: [[-.2, .54, 1], [-.36, .52], [-.51, .565], [-.6, .67], [-.635, .8, 1], [-.52, .88], [-.4, .87], [-.3, .76], [-.22, .62]] },
  // key-I7 mirrored: lunging over the bench from the right; canonical she faces right, so her body lies to the left
  jaw: { neck: [[-.4, .2], [-.44, .5], [-.5, .8], [-.1, .9], [-.08, .6], [-.02, .3]], pivot: [-.9, 2.2], collar: [[-.47, .46, 1], [-.3, .56], [-.1, .56, 1], [-.12, .7], [-.12, .82], [-.32, .84], [-.52, .72]],
    torso: [[-.46, .6], [-.6, .55], [-.76, .6], [-.95, .78], [-1.15, 1.1], [-1.35, 1.6], [-1.45, 2.3, 1], [.12, 2.3, 1], [.05, 1.7], [-.02, 1.25], [-.06, .95], [-.12, .78]],
    shades: [[[-.5, .56], [-.1, .7], [.1, 1.2], [.2, 2.4], [-.5, 2.4], [-.42, 1.7], [-.52, 1.2], [-.46, .85]]], deep: [[[-.52, .66], [-.3, .82], [-.1, .8], [-.1, .9], [-.3, .92], [-.54, .78]]], folds: [[[-.4, 1], [-.46, 1.3], [-.4, 1.7]], [[-.75, 1.2], [-.86, 1.5], [-.88, 1.9]]], L: [-.74, .82], R: [-.12, .95], bendL: 1, bendR: -1, restL: [-.42, 1.42], restR: [.16, 1.42],
    capL: [[-.48, .6, 1], [-.62, .56], [-.79, .62], [-.92, .75], [-.98, .9, 1], [-.84, 1.0], [-.68, 1.0], [-.56, .88], [-.5, .74]] },
  // key-I1: seated, from behind at the side; the seat back hides everything under about 1.2 hh
  sideL: { neck: NECK.sideL, pivot: [-.2, 2.4], collar: [[-.29, .56, 1], [-.14, .6], [.0, .57, 1], [.01, .66], [.04, .76], [-.12, .82], [-.34, .78, 1]],
    torso: [[-.3, .74], [-.46, .8], [-.62, .95], [-.72, 1.2], [-.74, 1.6], [-.7, 2], [-.7, 2.5, 1], [.36, 2.5, 1], [.33, 2], [.32, 1.65], [.4, 1.38], [.41, 1.16], [.33, .96], [.2, .82], [.02, .73]],
    shades: [[[-.8, .8], [-.4, .8], [-.26, 1.1], [-.3, 1.5], [-.2, 2], [-.2, 2.6], [-.9, 2.6]], [[.14, 1.42], [.28, 1.48], [.42, 1.36], [.4, 1.6], [.4, 2.5], [.2, 2.5], [.16, 1.9]]], deep: [[[-.3, .76], [-.12, .81], [.03, .75], [.06, .8], [-.1, .88], [-.32, .84]]], folds: [[[.22, 1.46], [.16, 1.6], [.16, 1.8]]], L: [-.34, 1.04], R: [.24, 1.02], bendL: 1, bendR: 1, restL: [.12, 1.95], restR: [.4, 1.9],
    capL: [[-.3, .76, 1], [-.4, .8], [-.48, .92], [-.5, 1.1, 1], [-.36, 1.2], [-.22, 1.14], [-.16, .98], [-.2, .84]] },
};
for (const key of ["torso", "shades", "folds", "capL"]) { const f = (P) => (typeof P[0] === "number" ? [P[0] < -.4 ? P[0] + .17 * sm(-.4, -.7, P[0]) : P[0], ...P.slice(1)] : P.map(f)); POSES.jaw[key] = f(POSES.jaw[key]); } POSES.jaw.L = [-.57, .82];   // she stands closer in I7
export const SAY_POSES = [...Object.keys(POSES), "train"];
export function sayBody(pose = "front", st = {}) {
  if (pose === "train") return train(st);
  const B = POSES[pose]; if (!B) throw new Error(`sayBody: no pose "${pose}" (have ${SAY_POSES.join(", ")})`);
  const k = st.k ?? 300, t = st.t ?? 0, fl = st.flip ? -1 : 1, X0 = st.x ?? 0, Y0 = st.y ?? 0, lw = Math.max(3.5, .02 * k), li = Math.max(2, lw * .5), lean = clamp(st.lean ?? 0, -1, 1.2), br = (st.breath ?? 1) * Math.sin(t * 6.283 / 3.6 + (st.seed ?? 0)), tw = clamp(st.twist ?? 0, -1, 1), wp = st.warp ?? ((q) => q);
  const A = lean * 16 * D, c = Math.cos(A), s = Math.sin(A), [px, py] = B.pivot;
  const loc = ([x, y]) => { const up = 1 - sm(.7, 2, y), sw = sm(.5, 1.1, y) * (1 - sm(1.5, 2.3, y)); x += tw * .05 * up; x += (x - px) * .012 * br * sw; y += -.012 * br * up; const a2 = 1 - .35 * sm(1.4, 2.6, y), dx = x - px, dy = y - py; return [px + dx * c - dy * s * a2, py + dx * s * .9 + dy * c]; };
  const T = (p) => { const [x, y] = loc(p), q = wp([X0 + x * fl * k, Y0 + y * k]); if (p[2]) q.push(1); return q; }, TP = (P) => P.map(T);
  const skin = st.bone ? { f: M.bone, s: M.boneS } : { f: M.sskin, s: M.sskinS }, [wd, wv] = weaveDef(k, lean * 12 * fl), cid = uid("d"), tor = path(TP(B.torso)), col = path(TP(B.collar)), nk = path(TP(B.neck));
  const cloth = (d, inn, id) => `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fill(d, M.dress) + `<g clip-path="url(#${id})">${inn}<path d="${d}" fill="${wv}"/></g>`;
  let front = `<defs>${wd}</defs>` + fill(nk, skin.f) + fill(path(TP([[B.neck[0][0] - .05, B.neck[0][1]], [B.neck[5][0] + .05, B.neck[5][1]], [B.neck[4][0] + .02, B.neck[4][1] + .1], [lerp(B.neck[0][0], B.neck[5][0], .55), B.neck[1][1] + .06], [B.neck[1][0] - .02, B.neck[1][1] - .03]])), skin.s, .9) + line(path(TP(B.neck), false), lw);
  front += cloth(tor, B.shades.map((q) => fill(path(TP(q)), M.dressD, .8)).join("") + B.deep.map((q) => fill(path(TP(q)), M.dressS, .55)).join(""), cid) + B.folds.map((q) => taperLine(TP(q), li * 1.6, { col: mix(M.dressS, E.ink, .5), a: .1, b: .5 })).join("") + line(tor, lw);
  const collar = cloth(col, fill(path(TP([[B.collar[0][0] - .02, B.collar[0][1] - .05], [lerp(B.collar[0][0], B.collar[2][0], .45), B.collar[1][1] + .02], [lerp(B.collar[0][0], B.collar[2][0], .35), B.collar[4][1] + .1], [B.collar[0][0] - .1, B.collar[4][1] + .1]])), M.dressD, .8), uid("d")) + line(col, lw) + taperLine(TP([B.collar[0], B.collar[1], B.collar[2]]).map(([x, y]) => [x, y + .035 * k]), li, { col: mix(M.dressS, E.ink, .3) });
  // the arms
  const at = { neck: T([B.collar[1][0], .5]), shoulderL: T(B.L), shoulderR: T(B.R) }; if (fl < 0) [at.shoulderL, at.shoulderR] = [at.shoulderR, at.shoulderL];
  let hands = "", folded = "";
  const PRE = { none: 0, front: { L: { pose: "rest", aim: 20 }, R: { pose: "rest", aim: 160 } }, table: { L: { pose: "rest", aim: 8, w: 0.74 }, R: { pose: "rest", aim: 172, w: 0.74 } }, over: { L: { pose: "rest", aim: 100 }, R: { pose: "rest", aim: 80 } }, jaw: { L: { pose: "rest", aim: 20 }, R: { pose: "rest", aim: 100, off: true } }, sideL: { L: { off: true }, R: { off: true } } }[pose];
  const order = pose === "table" ? ["R", "L"] : pose === "jaw" || pose === "sideL" ? ["R", "L"] : ["L", "R"];
  for (const S of order) {   // S = canonical side; the caller names SCREEN sides
    const scr = fl > 0 ? S : S === "L" ? "R" : "L", u = st["arm" + scr] ?? null, d0 = PRE[S], h = u && u !== "rest" ? { pose: u.pose ?? "touch", ...u } : { ...d0 }; if ((h.off && !(u && u !== "rest")) || h.hide) continue;
    const from = T(B[S]), sd = fl * (S === "L" ? 1 : -1), restW = st.tableY && pose === "table" ? [T(B["rest" + S])[0], st.tableY - .1 * k] : st.benchY && (pose === "over" || pose === "jaw") ? [T(B["rest" + S])[0], st.benchY - .06 * k] : T(B["rest" + S]);
    const aim = h.aim !== undefined ? (u && u.aim !== undefined ? h.aim : fl > 0 ? h.aim : 180 - h.aim) : undefined, side = h.side ?? sd, size = st.bone ? "bone" : "woman", sk = skinOf(st.bone ? "bone" : "sayona");
    let to = h.to ?? null; if (h.grip) { const aa = aim ?? Math.atan2(h.grip[1] - from[1], h.grip[0] - from[0]) / D; to = wristFor(h.pose, { grip: h.grip, k, size, side, aim: aa, to: h.next, u: h.nextU }); }
    // on its way: u 0 = the rest place, 1 = there; the path bows up a little
    const v = to ? eio(h.u ?? 1) : 0, w = to ? [lerp(restW[0], to[0], v), lerp(restW[1], to[1], v) - Math.sin(Math.PI * v) * .12 * k] : restW, mv = to && v < 1, restAim = fl > 0 ? d0.aim ?? 90 : 180 - (d0.aim ?? 90);
    const LR = pose === "table" ? [.74, .74] : pose === "over" ? [.42, .42] : pose === "jaw" ? [.62, .6] : [.68, .6], dT = to ? Math.hypot(to[0] - from[0], to[1] - from[1]) / k : 0, zT = clamp(dT * 1.22 / 1.8, .56, 1), LT = h.len ?? [.94 * zT, .86 * zT], bR = B["bend" + S] * fl, ikE = (W, L, bn) => { const dx = W[0] - from[0], dy = W[1] - from[1], l1 = L[0] * k, l2 = L[1] * k, q = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + .08 * k, (l1 + l2) * .985), an = Math.atan2(dy, dx) + bn * Math.acos(clamp((l1 * l1 + q * q - l2 * l2) / (2 * l1 * q), -1, 1)); return [from[0] + Math.cos(an) * l1, from[1] + Math.sin(an) * l1]; };
    const eR = pose === "table" ? [from[0] + (S === "L" ? -.1 : .1) * fl * k, restW[1] - .02 * k] : ikE(restW, LR, bR), pick = () => { const c = [1, -1].map((q) => ikE(to, LT, q)); if (h.bend) return c[h.bend > 0 ? 0 : 1]; if (aim === undefined) return c[to[0] >= from[0] ? 0 : 1]; const off = (e) => Math.abs(((Math.atan2(to[1] - e[1], to[0] - e[0]) / D - aim) % 360 + 540) % 360 - 180); return off(c[0]) <= off(c[1]) ? c[0] : c[1]; }, eT = to ? h.elbow ?? pick() : eR, elbow = [lerp(eR[0], eT[0], v), lerp(eR[1], eT[1], v)];
    const a = arm({ from, to: w, elbow: to ? elbow : eR, k, size: st.bone ? "bone" : undefined, sleeve: "dress", weave: wv, len: [.94, .86], owner: (st.owner ?? "sayona") + "." + scr, far: h.far, side: pose === "sideL", edge: h.edge, w: h.w, fore: h.fore ?? (to ? lerp(.6, Math.min(1, zT * .98), v) : .6) });
    const aim1 = h.pose && aim !== undefined ? (mv ? restAim + ((((aim - restAim) % 360) + 540) % 360 - 180) * v : aim) : a.dir, hh = hand(mv ? "rest" : h.pose, { x: a.wrist[0], y: a.wrist[1], k, size, side, aim: aim1, fdir: a.dir, stub: a.stub, skin: sk, owner: (st.owner ?? "sayona") + "." + scr, ...(mv ? { to: h.pose, u: sm(.25, .85, v) } : { to: h.next, u: h.nextU }), touch: h.touch, holds: h.holds, cover: h.cover, reach: h.reach });
    const cp = B["cap" + S], cq = cp ? path(TP(cp)) : "", patch = cp ? cloth(cq, (S === "L" ? fill(path(TP(B.shades[0])), M.dressD, .8) : "") + B.deep.map((q) => fill(path(TP(q)), M.dressS, .55)).join(""), uid("d")) + taperLine(TP(cp.slice(0, 5)), lw * 1.05, { a: .04, b: .22 }) : "";
    const svg = a.svg + patch + hh.svg; at["hand" + scr] = hh.at.grip; at["tip" + scr] = hh.at.index; at["wrist" + scr] = a.wrist;
    if (pose === "front" ? to && (h.over ?? S === "R") : pose !== "table") hands += svg; else if (pose === "table") folded += svg; else front += svg;
  }
  front += collar; if (folded) hands = folded + hands;
  const h0 = T([0, 0]); const yOf = (y) => (y - h0[1]) / k; at.headAt = { x: h0[0], y: h0[1], k, roll: lean * 9 * fl, ...(pose === "table" ? { hair: { len: 1.2 }, veil: { len: Math.max(.6, yOf(st.tableY ?? Y0 + 1.6 * k) - .38), spread: .45, far: 1 } } : pose === "over" ? { hair: { len: 1.05 }, veil: { len: Math.max(.6, yOf(st.benchY ?? Y0 + 1.42 * k) - .42), spread: 1.1, far: 1 } } : pose === "jaw" ? { hair: { len: 1.5, far: .3 } } : {}) }; at.lap = T([0, 2.3]);
  return { back: "", front, hands, at };
}

// ------------------------------------------------------------------ shot 9: the dress and the veil far too long out of the car door
// st = { x, y (the door gap), k, t, len: 5 hh, dir: -1 | 1 (where it blows), T .7 (one flutter, s), amp 1, veil: true }
function train(st) {
  const k = st.k ?? 60, dir = st.dir ?? -1, t = st.t ?? 0, len = (st.len ?? 5) * k, Tt = st.T ?? .7, amp = st.amp ?? 1, n = 9, seed = st.seed ?? 0, lw = Math.max(3, .035 * k), base = dir > 0 ? 0 : 180;
  const run = (ph, L, drop, a) => { const C = chain(t, { root: () => [st.x ?? 0, st.y ?? 0], aim: () => base, bend: () => 0, len: Array(n).fill(L / n), wave: { amp: 0 } }); let x = C[0].x, y = C[0].y; const out = [[x, y]]; for (let i = 0; i < n; i++) { const u = i / (n - 1), ang = base + dir * (drop * (1 - u * 1.25)) + a * amp * (.35 + .9 * u) * Math.sin(6.283 * (t / Tt - u * 1.15 + ph)) + 7 * amp * Math.sin(6.283 * (t / (Tt * 2.7) + ph * 2)); x += Math.cos(ang * D) * L / n; y += Math.sin(ang * D) * L / n; out.push([x, y]); } return out; };
  const dressT = run(0, len, 12, 24), dressB = run(.13, len * .93, 46, 22), veilT = run(.34, len * .9, -16, 27), veilB = run(.46, len * .84, 6, 26), wd = weaveDef(k, 0), id = uid("d"), vid = uid("v");
  const S = (P) => sample(P, 2), tip = [lerp(dressT[n][0], dressB[n][0], .5), lerp(dressT[n][1], dressB[n][1], .5)], hem = [.12, .3, .5, .68, .88].map((u, i) => [lerp(dressT[n][0], dressB[n][0], u) + dir * k * (i % 2 ? .04 : .3 + .08 * Math.sin(t * 9 + i)), lerp(dressT[n][1], dressB[n][1], u)]), d = path([[...dressT[0], 1], ...dressT.slice(1, n), [...dressT[n], 1], ...hem, [...dressB[n], 1], ...dressB.slice(1, n).reverse(), [dressB[0][0] - dir * .02 * k, dressB[0][1] + .34 * k, 1]]);
  const mid = (u) => dressT.map((p, i) => [lerp(p[0], dressB[i][0], u + .08 * Math.sin(i * 1.4)), lerp(p[1], dressB[i][1] + (i ? 0 : .3 * k), u + .08 * Math.sin(i * 1.4))]);
  let s = `<defs>${wd[0]}</defs><clipPath id="${id}"><path d="${d}"/></clipPath>` + fill(d, M.dress) + `<g clip-path="url(#${id})">` + fill(path([...mid(.55), ...dressB.map(([x, y]) => [x, y + .6 * k]).reverse()]), M.dressD, .85) + fill(ribbon(S(mid(.24)), [0, .14 * k, .05 * k, .2 * k, .06 * k, .16 * k, 0]), M.dressD, .75) + fill(ribbon(S(mid(.86)), [.1 * k, .2 * k, .06 * k, .22 * k, .1 * k, 0]), M.dressS, .6) + `<path d="${d}" fill="${wd[1]}"/></g>` + taperLine(mid(.42), lw * .6, { col: mix(M.dressS, E.ink, .4) }) + taperLine(mid(.72).slice(2), lw * .6, { col: mix(M.dressS, E.ink, .4) }) + line(d, lw);
  let v = ""; if (st.veil !== false) {
    const L = lace(veilB.map(([x, y], i) => [x, y + .18 * k * (i ? 1 : .2)]), k * 1.15, dir > 0 ? -1 : 1, seed), vd = path([[...veilT[0], 1], ...veilT.slice(1, n), [...veilT[n], 1], ...L.edge.slice().reverse()]), [md, mi] = mothDefs();
    v = md + `<clipPath id="${vid}"><path d="${vd}"/></clipPath>` + fill(vd, M.veil) + `<g clip-path="url(#${vid})">${L.svg}` + [1, 3, 5, 7].map((i) => { const p = veilT[i], q = veilB[i], w = Math.hypot(p[0] - q[0], p[1] - q[1]) / k; return useMoth(mi, lerp(p[0], q[0], .45), lerp(p[1], q[1], .45), clamp(w * .9 + .18, .25, .42) * k, 20 * Math.sin(i + t * 4), 1); }).join("") + "</g>" + line(vd, lw);
  }
  return { back: "", front: v + s, hands: "", at: { neck: [st.x, st.y], headAt: { x: st.x, y: st.y, roll: 0 }, tip } };
}

// ================================================================== THE COUNTER, CLOSE: the mirror mouth big (shot 3 and every lie)
// o = { x, y (between nose and mouth), k 900 (one tooth = .092 k px), yaw 0, from, to, u 0..1 linear time over SAY_TOOTH.down | .up frames, look, expr, true 1, jaw, t }
export const SAY_TOOTH = { down: 16, up: 19 };   // 7 f of trembling + 9 f down; 5 f of trembling + 14 f up
export function sayTooth(o = {}) {
  const from = o.from ?? 0, to = o.to ?? from + 1, u = clamp(o.u ?? 0), dn = to > from, F = u * (dn ? SAY_TOOTH.down : SAY_TOOTH.up), n = Math.abs(to - from), f0 = dn ? 7 : 5, v = dn ? toothDown((F - f0) / 9) : toothUp((F - f0) / 14), teeth = clamp(lerp(from, to, F < f0 ? 0 : v), 0, 5), k = o.k ?? 900;
  const tremble = u <= 0 || u >= 1 ? 0 : F < f0 ? F / f0 : dn ? Math.max(0, 1 - (F - f0) / 5) : Math.max(0, 1 - (F - f0) / 12) * .8;
  const h = sayHead({ true: 1, yaw: 0, expr: "calm", ...o, x: o.x ?? 540, y: (o.y ?? 960) - .22 * k, k, teeth, tremble });
  return { svg: h.back + h.front, back: h.back, front: h.front, at: h.at, teeth, tremble };
}
