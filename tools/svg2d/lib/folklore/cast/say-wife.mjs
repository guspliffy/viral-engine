// La Sayona: THE MOTHER (~35, warm, pretty, a worried night behind her), head + bodies (A2, 22 Dec 2026). Same family of drawing as the father (say-him.mjs headRig), new face, hair and clothes.
// ============================== USAGE ==============================
//   import { wifeHead, wifeBody, wifeSit, WIFE_EXPR, WIFE_POSES } from "./say-wife.mjs";      SY.resetIds(); SY.mood() first
//   wifeHead({ x, y, k, yaw, pitch, roll, expr, look, talk, blink, t, seed, sway, tear, rim }) -> { back, front, at }      exactly himHead's options. Good from -82 to 82 (made for 0..45, both sides); beyond = from behind, plain.
//     expr: calm worried joy tired asking hurt laugh relief      dark hair pinned up loosely (a knot with a gold pin, two loose strands that sway: sway -1..1 pushes them), small gold earrings
//   wifeBody(pose, st) -> { back, front, hands, at }           see the block above wifeBody
//   wifeSit(pose, st, headOpts) -> { svg, h, b } = the whole woman in the right order when nothing goes between
// ===================================================================
import * as SY from "../../legend-say-look.mjs";
import { headRig, HIM, frameOf, cloth, neckOf, armsOf, REST_ARMS } from "./say-him.mjs";
import { path, sample, tubePts, tube, ink, shape, taperLine, f1, lw, arm, hand, handAt, attach, wristFor } from "./say-hands.mjs";
const { M, E, clamp, lerp, mix, hash } = SY;
const WIFE = {
  sex: "f", owner: "wife", notch: -1, blush: true, wing: .5,
  skin: [
    [[.04, -.33], [.14, -.27], [.255, -.15], [.3, -.04], [.308, .04], [.31, .11], [.302, .18], [.288, .24], [.262, .305], [.222, .37], [.13, .455], [0, .495], [-.13, .455], [-.222, .37], [-.278, .28], [-.3, .2], [-.308, .1], [-.3, -.04], [-.255, -.15], [-.13, -.26], [-.01, -.325]],
    [[.10, -.33], [.175, -.26], [.235, -.15], [.262, -.04], [.268, .035], [.275, .115], [.272, .185], [.262, .25], [.238, .315], [.195, .385], [.12, .462], [.02, .495], [-.1, .455], [-.19, .38], [-.245, .29], [-.275, .21], [-.295, .11], [-.3, -.05], [-.26, -.165], [-.12, -.27], [.05, -.325]],
    [[.19, -.325], [.24, -.255], [.27, -.17], [.28, -.09], [.258, -.015], [.28, .085], [.283, .155], [.272, .22], [.255, .285], [.23, .36], [.185, .45], [.1, .495], [-.02, .455], [-.1, .39], [-.155, .31], [-.185, .22], [-.165, .1], [-.155, -.05], [-.1, -.17], [.03, -.265], [.15, -.322]],
    [[.285, -.3], [.335, -.25], [.362, -.18], [.37, -.08], [.355, .015], [.422, .172], [.375, .21], [.372, .265], [.358, .3], [.365, .33], [.335, .425], [.285, .492], [.19, .47], [.1, .415], [.035, .345], [.01, .25], [.06, .1], [.08, 0], [.13, -.1], [.21, -.21], [.265, -.28]],
    HIM.skin[4], HIM.skin[5]],
  cap: [
    [[-.02, -.5], [.1, -.495], [.2, -.455], [.29, -.385], [.36, -.28], [.39, -.14], [.365, .02], [.2, .1], [-.2, .1], [-.3, .1], [-.365, .02], [-.39, -.14], [-.37, -.26], [-.31, -.365], [-.23, -.44], [-.13, -.485]],
    [[0, -.505], [.1, -.49], [.19, -.445], [.26, -.38], [.32, -.28], [.335, -.15], [.305, -.02], [.1, .05], [-.2, .2], [-.32, .17], [-.41, .02], [-.44, -.12], [-.425, -.26], [-.365, -.375], [-.275, -.45], [-.14, -.495]],
    [[.03, -.505], [.15, -.48], [.225, -.435], [.285, -.375], [.33, -.3], [.335, -.21], [.3, -.12], [.05, 0], [-.2, .26], [-.31, .23], [-.41, .08], [-.455, -.08], [-.45, -.22], [-.39, -.36], [-.28, -.455], [-.13, -.5]],
    [[.014, -.505], [.1, -.495], [.18, -.47], [.27, -.42], [.345, -.35], [.385, -.27], [.372, -.2], [.2, 0], [-.04, .15], [-.12, .24], [-.28, .18], [-.41, .04], [-.46, -.12], [-.425, -.3], [-.305, -.44], [-.15, -.495]],
    HIM.cap[4], HIM.cap[5]],
  eyeN: [[-.145, -.005, .175, .106, 0], [-.145, -.01, .184, .108, 0], [0, -.01, .165, .108, 0], [.292, .015, .13, .118, 1], [.36, 0, .02, .08, 1], [.385, 0, .001, .001, 1]],
  eyeF: [[.145, -.005, .175, .106, 0], [.145, -.018, .165, .104, 0], [.2, -.014, .106, .1, 0], [.36, 0, .012, .06, .5], [.36, 0, .001, .001, 0], [.385, 0, .001, .001, 0]],
  nose: [[[.026, .07], [.03, .105], [.04, .142], [.0, .166]], [[.045, .05], [.054, .095], [.072, .142], [.03, .17]], [[.178, .03], [.196, .085], [.236, .142], [.18, .178]], [[.345, .172], [.356, .178], [.36, .188], [.346, .195]], HIM.nose[4], HIM.nose[5]],
  mouth: [[0, .29, .086], [.028, .287, .088], [.125, .29, .074], [.303, .283, .056], [.345, .27, .004], [.38, .1, .001]],
  ear: [[-.315, .1, .032, .076], [-.32, .12, .05, .08], [-.205, .11, .062, .092], [.02, .07, .062, .1], [.13, .06, .06, .1], [.405, .05, .034, .09]],
  earF: [[.315, .1, .032, .076], [.28, .1, .03, .07], [.2, .08, .02, .06], [.1, .08, .02, .06], [-.3, .05, .03, .08], [-.405, .05, .034, .09]],
  ribs: HIM.ribs.map((r, i) => ({ w: r.w * [.9, 1.1, 1, 1][i], k: r.k.map((L, j) => i === 3 && j < 3 ? [[[.12, -.44], [.22, -.375], [.3, -.27], [.335, -.15]], [[.13, -.43], [.2, -.37], [.265, -.28], [.295, -.18]], [[.17, -.43], [.23, -.385], [.285, -.32], [.305, -.25]]][j] : L) })),
  brow: { o: [-.1, -.062], m: [-.012, -.108], i: [.086, -.088], w: .025 }, irisR: .049, lash: .022, lips: () => mix(M.lip, "#d4624f", .5), neck: HIM.neck,
};
export const WIFE_EXPR = {
  calm: { ms: .3 }, worried: { open: 1.08, bi: .056, bm: .012, bo: -.02, ms: -.32, mo: .012, mw: .82, iris: .95 }, joy: { open: .42, low: .5, bi: .03, bm: .022, bo: .0, ms: 1, mo: .02, teeth: .8, mw: 1.42, fold: .5 },
  tired: { open: .64, low: .14, bi: .026, bm: -.002, bo: -.02, ms: -.12, mw: .88 }, asking: { open: .84, low: .12, bi: .008, bm: .012, bo: .008, ms: .1, mw: .86, sk: .5 }, hurt: { open: .86, low: .2, bi: .062, bm: -.002, bo: -.034, ms: -.5, mw: .78, tear: .5 },
  laugh: { open: .34, low: .55, bi: .02, bm: .03, bo: .012, ms: 1.15, mo: .058, mw: 1.45, fold: .5 }, relief: { open: .6, low: .2, bi: .044, bm: .01, bo: -.018, ms: .55, mo: .014, mw: .96 },
};
// the pinned hair: the knot (behind the head from the front, over it from behind), its pin, two loose strands
const KNOT = [[.05, -.53], [-.1, -.545], [-.24, -.49], [-.4, -.37], [-.24, -.42], [0, -.32]], Y6 = [0, 18, 45, 82, 130, 180];
const LOCK = [[[-.265, -.15], [-.335, .03], [-.3, .2], [-.345, .35]], [[-.27, -.16], [-.33, .03], [-.285, .2], [-.32, .36]], [[-.115, -.16], [-.19, .03], [-.145, .2], [-.18, .35]], [[.115, -.08], [.055, .06], [.085, .2], [.04, .33]], [[.2, -.05], [.19, .06], [.2, .2], [.17, .3]], [[.37, -.05], [.38, .06], [.37, .18], [.375, .26]]];
const LOCKF = [[[.265, -.15], [.33, .02], [.3, .16], [.34, .3]], [[.24, -.15], [.293, .01], [.268, .14], [.3, .27]], [[.272, -.17], [.302, -.02], [.29, .09], [.312, .2]], [[.36, -.2], [.37, -.1], [.365, 0], [.37, .05]], [[.36, -.2], [.37, -.1], [.365, 0], [.37, .05]], [[.36, -.2], [.37, -.1], [.365, 0], [.37, .05]]];
const lockS = (T, L, k, w, wd, sw, ph, t) => { const q = L.map(([x, y], j) => T([x + (j / 3) ** 2 * (.05 * sw + .008 * Math.sin(t * 1.7 + ph + j)), y])); const C = sample(q, 4); return `<path d="${path(tubePts(C, (v) => k * wd * Math.max(.12, Math.pow(1 - v, .6)) + w * .6, {}))}" fill="${E.ink}"/><path d="${path(tubePts(C, (v) => k * wd * Math.max(.1, Math.pow(1 - v, .6)), {}))}" fill="${M.hair}"/>` + taperLine(C.slice(3, 10), k * wd * .5, { col: M.sheen, a: .4, b: .4 }); };
const knot = (T, at2, { k, w }) => { const c = at2(KNOT), B = [[-.21, .03], [-.185, -.09], [-.07, -.155], [.07, -.145], [.18, -.08], [.205, .03], [.15, .13], [0, .165], [-.15, .13]].map(([x, y]) => T([c[0] + x, c[1] + y]));
  const L = (P) => sample(P.map(([x, y]) => T([c[0] + x, c[1] + y])), 4), rb = (P, wd) => `<path d="${path(tubePts(L(P), (s) => k * wd * Math.sin(Math.PI * clamp(.05 + .9 * s)), { tip: false }))}" fill="${mix(M.sheen, M.hair, .15)}"/>`;
  return taperLine([[c[0] - .24, c[1] - .05], [c[0], c[1] - .02], [c[0] + .26, c[1] - .1]].map(T), w * 2.6, { a: .02, b: .02 }) + taperLine([[c[0] - .235, c[1] - .05], [c[0], c[1] - .02], [c[0] + .25, c[1] - .096]].map(T), w * 1.2, { col: E.gold, a: .02, b: .02 }) + shape(B, M.hair, rb([[-.16, .02], [-.09, -.08], [.03, -.1], [.13, -.03]], .018) + rb([[-.1, .07], [-.03, .0], [.06, -.01], [.12, .05]], .014) + taperLine(L([[-.2, .1], [-.06, .03], [.06, .06], [.1, .15]]), w * .6, { col: M.hairS }), w); };
export function wifeHead(o) {
  const yaw = Math.abs(o.yaw ?? 0), sg = (o.yaw ?? 0) < 0 ? -1 : 1, t = o.t ?? 0, sw = (o.sway ?? 0) * sg;
  return headRig(WIFE, WIFE_EXPR, { owner: "wife", ...o }, {
    back: (T, at2, q) => yaw < 100 ? knot(T, at2, q) : "",
    over: (T, at2, q) => (yaw < 74 ? lockS(T, at2(LOCKF), q.k, q.w, .017 * (1 - clamp((yaw - 45) / 29)), sw, 2, t) : "") + (yaw < 150 ? lockS(T, at2(LOCK), q.k, q.w, .022, sw, 0, t) : "") + (yaw >= 100 ? knot(T, at2, q) : ""),
    ear: (T, [x, y], k, w) => shape([[0, 0], [.02, .025], [.014, .056], [-.014, .056], [-.02, .025]].map(([a, b]) => T([x + a, y + b])), E.gold, "", w * .6),
  });
}

// ============================== THE BODY ==============================
//   wifeBody(pose, { x, y (the head centre AT REST), k, side, lean -1..1, shrug, breath, t, headAt: [dx, dy], armL, armR, owner }) -> { back, front, hands, at }      exactly himBody's options and contract
//   poses
//     hug     shot 30, as typed she faces screen LEFT and bends to a girl in front of her: b.front, then the girl (head at at.girl), then b.hands = the near arm round the girl's back with the phone in its hand
//             (at.handR = the phone's place) AND the far hand (its arm comes from behind the girl), palm open toward him (at.handL = the ring lies here; cup pose). Dress to 4.2 hh, past the frame.
//     sitRing shot 33 at the table, from the front: armL holds the ring up between thumb and finger (at.handL), armR rests on the table (y + 1.95 k)
//     photo   the phone picture: bust, cheek to cheek: lean her head toward the girl with roll; both arms null by default (armR: {} = round the girl)
export const WIFE_POSES = ["hug", "sitRing", "photo"];
const WF = { out: [[-.16, .5], [-.33, .64], [-.46, .78], [-.495, 1.0], [-.44, 1.35], [-.385, 1.72], [-.43, 2.1], [-.52, 2.8, 1], [.52, 2.8, 1], [.43, 2.1], [.385, 1.72], [.44, 1.35], [.495, 1.0], [.46, .78], [.33, .64], [.16, .5]], S: [[-.385, .84], [.385, .84]], base: 2.7, neck: [0, .66] };
const WH = { out: [[-.08, .52], [-.29, .67], [-.4, .82], [-.42, 1.1], [-.36, 1.45], [-.29, 1.76], [-.4, 2.15], [-.56, 2.9], [-.74, 4.4, 1], [.92, 4.4, 1], [.8, 3.0], [.66, 2.3], [.52, 1.85], [.53, 1.45], [.56, 1.05], [.49, .8], [.33, .64], [.2, .5]], S: [[-.31, .87], [.42, .86]], base: 3.4, neck: [.07, .66] };
const WREST = {
  hug: { armL: { to: [-1.04, 1.12], pose: "cup", aim: 186, side: -1, bend: -1 }, armR: { to: [-.5, 1.86], pose: "hold", aim: 196, side: -1, bend: -1 } },
  sitRing: { armL: { to: [-.6, .96], pose: "pinch", aim: -80, side: -1, bend: -1, len: [.95, .56] }, armR: { to: [.02, 1.98], pose: "rest", aim: 176, side: -1, bend: -1, min: .55 } },
  photo: { armL: null, armR: null },
};
const WEX = { hug: { lean: -.6 } };
export const WIFE_REST_ARMS = (pose, st) => REST_ARMS(pose, st, WREST, pose === "hug" ? WH : WF, WEX[pose]);
export function wifeBody(pose, st) {
  if (!WREST[pose]) throw new Error(`say-wife: no pose "${pose}" (have ${WIFE_POSES.join(", ")})`);
  const hug = pose === "hug", V = hug ? WH : WF, F = frameOf(st, V, WEX[pose] ?? {}), { k, w } = F, A = armsOf(F, st, V, WREST[pose], { sleeve: "cardigan", size: "woman", owner: "wife" });
  const df = mix(M.wdressD, E.ink, .35), cf = mix(M.cardD, E.ink, .4), dl = (L, wd = .6, o = {}) => taperLine(F.TT(L), w * wd, { col: df, a: .25, b: .4, ...o }), cl = (L, wd = .6, o = {}) => taperLine(F.TT(L), w * wd, { col: cf, a: .25, b: .4, ...o }), dark = (L, c, op = 1) => `<path d="${F.P(L)}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
  let s = "", over = "";
  const btn = (L) => L.map(([x, y]) => shape(F.TT([[x - .02, y], [x, y - .022], [x + .02, y], [x, y + .022]]), E.gold, "", w * .4)).join("");
  if (hug) {
    s += cloth(F, V.out, M.wdress, M.wdressD, dark([[.14, 1.9], [.2, 2.6], [.1, 4.5], [1, 4.5], [.9, 2.6], [.5, 1.8]], M.wdressD, .8) + dark([[-.36, 2.2], [-.32, 3.2], [-.42, 4.5], [-.28, 4.5], [-.2, 3.0]], M.wdressD, .7) +
      dl([[-.24, 1.95], [-.3, 2.8], [-.4, 4.3]], .8, { b: .1 }) + dl([[-.02, 2.1], [-.02, 3.0], [-.08, 4.3]], .8, { b: .1 }) + dl([[.2, 2.2], [.28, 3.2], [.3, 4.3]], .8, { b: .1 }) + dl([[-.3, 1.8], [-.1, 1.87], [.1, 1.84]], .8));
    s += shape(F.TT([[-.09, .5], [-.12, .66], [-.03, .84], [.12, .72], [.2, .48]]), M.skin, dark([[.0, .4], [.05, .66], [-.02, .86], [.3, .8], [.3, .4]], M.skinS, .5), w * .8) + neckOf(F, V.neck, .112, F.headAt, [.06, .3]);
    s += cloth(F, [[-.1, .52], [-.29, .665], [-.405, .82], [-.425, 1.1], [-.37, 1.45], [-.32, 1.78], [-.4, 2.12, 1], [-.27, 2.16, 1], [-.2, 1.7], [-.235, 1.3], [-.2, .9], [-.12, .7]], M.card, M.cardD, "");
    s += cloth(F, [[.19, .485], [.33, .635], [.495, .8], [.565, 1.05], [.535, 1.45], [.53, 1.85], [.665, 2.28, 1], [.36, 2.4], [.06, 2.3, 1], [.0, 1.8], [.0, 1.3], [.07, .9], [.13, .66]], M.card, M.cardD, dark([[.36, 1.0], [.28, 1.6], [.36, 2.5], [.8, 2.5], [.7, 1]], M.cardD, .8) + cl([[.06, .85], [.045, 1.3], [.05, 1.8], [.11, 2.3]], .55, { a: 0, b: 0 }) + cl([[.45, 1.5], [.3, 1.64], [.16, 1.66]]) + cl([[.5, 1.8], [.36, 1.9], [.2, 1.88]]) + cl([[.05, 2.2], [.36, 2.3], [.68, 2.19]], .5, { a: 0, b: 0 })) + btn([[.022, 1.2], [.018, 1.5], [.03, 1.82]]);
  } else {
    s += cloth(F, V.out, M.wdress, M.wdressD, dark([[.1, 1.0], [.06, 1.7], [.12, 2.8], [.6, 2.8], [.5, .9]], M.wdressD, .6) + dl([[-.18, 1.68], [0, 1.73], [.18, 1.69]], .8) + dl([[-.1, 1.75], [-.12, 2.1], [-.1, 2.6]]) + dl([[.06, 1.76], [.09, 2.2], [.07, 2.6]]) + dl([[-.16, 1.18], [-.06, 1.27], [.03, 1.25]], .55));
    s += shape(F.TT([[-.15, .48], [-.17, .66], [-.09, .82], [0, .87], [.09, .82], [.17, .66], [.15, .48]]), M.skin, dark([[-.03, .4], [.02, .7], [.02, .9], [.3, .9], [.3, .4]], M.skinS, .45), w * .8) + neckOf(F, [0, .66], .112, F.headAt, [0, .3]);
    s += `<path d="${F.P([[-.1, .7], [0, .6], [.1, .7], [0, .85]])}" fill="${M.skin}"/>`;
    const half = [[-.15, .495], [-.33, .64], [-.465, .78], [-.5, 1.0], [-.445, 1.35], [-.39, 1.72], [-.435, 2.1], [-.525, 2.8, 1], [-.17, 2.8, 1], [-.14, 2.1], [-.165, 1.5], [-.185, 1.0], [-.185, .72]], mr = half.map(([x, y, z]) => [-x, y, ...(z ? [z] : [])]);
    s += cloth(F, half, M.card, M.cardD, dark([[-.3, 1.0], [-.36, 1.4], [-.32, 1.75], [-.6, 1.8], [-.6, .95]], M.cardD, .7) + cl([[-.235, .72], [-.235, 1.1], [-.21, 1.6], [-.195, 2.1], [-.22, 2.8]], .5, { a: 0, b: 0 })) + cloth(F, mr, M.card, M.cardD, dark([[.3, 1.0], [.28, 1.5], [.3, 2.8], [.6, 2.8], [.6, .95]], M.cardD, .7) + cl([[.235, .72], [.235, 1.1], [.21, 1.6], [.195, 2.1], [.22, 2.8]], .5, { a: 0, b: 0 }));
    s += btn([[-.205, 1.15], [-.185, 1.5], [-.165, 1.9]]);
  }
  let below = ""; for (const q of ["armL", "armR"]) { const a = A[q]; if (!a) continue; below += a.below; if ((hug && q === "armR") || st[a.key]?.over) over += a.arm + a.hand.svg; else if (st[a.key]?.behind) s += a.arm + a.hand.svg; else { s += a.arm; over += a.hand.svg; } }
  const hp = (key) => { const a = Object.values(A).find((q) => q?.key === key); return a ? a.grip : null; }, sl = F.T(V.S[0]), sr = F.T(V.S[1]), g = F.T(hug ? [-.36, 1.36] : [-.8, .3]);
  return { back: "", front: below + s, hands: over, at: { neck: F.T(V.neck), headAt: F.headAt, shoulderL: F.m > 0 ? sl : sr, shoulderR: F.m > 0 ? sr : sl, handL: hp("armL"), handR: hp("armR"), girl: { x: g[0], y: g[1], k: k * .88 } } };
}
export function wifeSit(pose, st, ho = {}) { const b = wifeBody(pose, st), h = wifeHead({ k: st.k, t: st.t, ...ho, neckBase: b.at.neck, x: b.at.headAt.x, y: b.at.headAt.y, roll: (ho.roll ?? 0) + b.at.headAt.roll }); return { svg: h.back + b.back + b.front + h.front + b.hands, h, b }; }
