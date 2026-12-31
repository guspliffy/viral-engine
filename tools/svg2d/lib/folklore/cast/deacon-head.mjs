// The Deacon of Dark River: HIS HEAD, every yaw as one drawing (D4, 22 Dec 2026). Truth: key-I1-v2 (88), key-I2-v2 (122, flipped, its teeth corrected), deacon-v2-sheet heads 1, 3, 4 (0, 180, buried).
// Contract and arguments: the header of deacon.mjs. Extra: side 1 | -1 (which way the half drawings look when |yaw| <= 12; default -1 = the bone cheek of "buried" at screen right), owner (head log), ink (line scale 1).
// HOW IT IS BUILT. Drawing space: units of hh, 0,0 = head centre, the face looks to +x; f = |yaw|, the picture is flipped for yaw < 0 and rolled last. The side at -x of the front view = the near side = the side the camera sees at 90.
//   Every part is a list of points typed at some of the yaws 0 45 88 122 150 180 (K), joined by one smooth curve per point (cut()): so a turn is a real turn and nothing fades. Parts that are not visible yet lie ON the skull's edge with no area.
//   Cracks and veins are typed ONCE and carried by the surface they lie on: skull = between ragged face edge, hole and back edge (onSkull), face = between ragged edge and front contour (onFace).
//   Hair: strands with an azimuth on the crown; near the edge of the head they hang longer; wind blows the lee side away, the rest sticks to the bone.
// ===================================================================
import * as DR from "../../legend-dr-look.mjs";
import * as DH from "./dr-hands.mjs";
import * as WA from "./dr-water.mjs";
import * as PR from "../../legend-dr-props.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, clamp, lerp, hash, mix, uid } = DR, C_ = () => ({ bone: mix(M.bone, M.skin, .42), boneD: mix(M.boneD, M.skinS, .3), boneX: mix(M.boneX, M.skinS, .18), dead: mix(M.dead, M.sock, .3), deadS: mix(M.deadS, M.sock, .35), deadL: M.deadL, hollow: mix(M.hollow, M.mtnD, .35), wet: mix(M.wet, E.ink, .55), wetL: mix(M.wetL, M.mtn, .45) }), D = Math.PI / 180, TAU = Math.PI * 2, f1 = DH.f1;
// a tapered ink line, light: few points; hard = straight pieces (cracks)
export function tap(P, w, { col = E.ink, a = .15, b = .3, op = 1, hard = false } = {}) {
  if (w <= .05 || P.length < 2) return ""; const C = hard || P.length > 4 ? P : DH.sample(P, 2), W = (s) => w / 2 * Math.max(.1, Math.min(1, a > 0 ? .1 + s / a : 1, b > 0 ? .1 + (1 - s) / b : 1)), T = DH.tubePts(C, W, undefined, { tip: false, root: false });
  return `<path d="${hard ? "M" + T.map((p) => f1(p[0]) + " " + f1(p[1])).join("L") + "Z" : DH.path(T)}" fill="${col}"${op < 1 ? ` opacity="${f1(op * 100) / 100}"` : ""}/>`;
}
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------- cuts: one list of points per yaw, one smooth curve through the yaws ----------
function hermite(xs, ys, x) {
  const n = xs.length; if (n === 1 || x >= xs[n - 1]) return ys[n - 1];
  const sl = (i) => (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]), tan = (i) => { if (i === 0) return sl(0); if (i === n - 1) return sl(n - 2); const a = sl(i - 1), b = sl(i); return a * b <= 0 ? 0 : 2 * a * b / (a + b) * 0.5 + (a + b) / 4; };
  if (x <= xs[0]) return ys[0] + tan(0) * (x - xs[0]);
  let i = 0; while (x > xs[i + 1]) i++; const h = xs[i + 1] - xs[i], u = (x - xs[i]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h * tan(i) + (3 * u2 - 2 * u3) * ys[i + 1] + (u3 - u2) * h * tan(i + 1);
}
const cut = (tab) => { const xs = Object.keys(tab).map(Number).sort((a, b) => a - b), ls = xs.map((x) => tab[x]), n = ls[0].length; ls.forEach((l, i) => { if (l.length !== n) throw new Error(`deacon-head: key ${xs[i]} has ${l.length} points, not ${n}`); });
  return (f) => ls[0].map((p, i) => { const q = [hermite(xs, ls.map((l) => l[i][0]), f), hermite(xs, ls.map((l) => l[i][1]), f)]; if (p[2]) q.push(1); return q; }); };
const num = (tab) => { const xs = Object.keys(tab).map(Number).sort((a, b) => a - b), ys = xs.map((x) => tab[x]); return (f) => hermite(xs, ys, f); };

// ---------- the bone ----------
const SKULL = cut({   // front top, over the crown, down the back, base, up behind the face
  0: [[.26, -.36], [.14, -.48], [0, -.51], [-.14, -.48], [-.26, -.36], [-.335, -.1], [-.335, .06], [-.3, .16], [-.2, .24], [0, .28], [.2, .24], [.3, .16], [.335, .06], [.335, -.1]],
  45: [[.2, -.4], [.1, -.5], [-.04, -.52], [-.2, -.47], [-.36, -.32], [-.45, -.08], [-.44, .12], [-.38, .24], [-.3, .31], [-.2, .33], [-.1, .3], [0, .24], [.1, .1], [.15, -.15]],
  88: [[.3, -.38], [.12, -.5], [-.1, -.52], [-.3, -.45], [-.46, -.28], [-.545, -.05], [-.53, .14], [-.45, .29], [-.27, .35], [-.08, .375], [.015, .345], [.05, .24], [.2, .12], [.3, -.15]],
  122: [[.36, -.3], [.2, -.45], [0, -.5], [-.2, -.46], [-.38, -.31], [-.48, -.07], [-.465, .12], [-.36, .27], [-.21, .345], [-.04, .39], [.05, .36], [.1, .27], [.25, .15], [.33, -.08]],
  150: [[.33, -.32], [.2, -.46], [0, -.51], [-.2, -.46], [-.36, -.31], [-.44, -.05], [-.425, .13], [-.32, .29], [-.16, .385], [.02, .415], [.15, .375], [.25, .28], [.36, .12], [.41, -.1]],
  180: [[.32, -.34], [.18, -.47], [0, -.51], [-.18, -.47], [-.32, -.34], [-.41, -.1], [-.4, .1], [-.31, .27], [-.15, .4], [0, .43], [.15, .4], [.31, .27], [.4, .1], [.41, -.1]],
});
const JAW = cut({   // hinge top, front of the ramus, under the teeth, chin, back along the lower edge
  0: [[-.318, .1], [-.3, .08], [-.22, .1], [-.2, .2], [-.17, .28], [-.1, .33], [-.04, .42], [-.0, .525], [-.08, .49], [-.17, .4], [-.255, .285], [-.302, .19]],
  45: [[-.33, .22], [-.29, .18], [-.22, .18], [-.205, .27], [-.18, .34], [-.11, .39], [.01, .46], [.09, .525], [-.02, .51], [-.13, .455], [-.23, .37], [-.3, .3]],
  88: [[.02, .235], [.07, .2], [.17, .19], [.185, .27], [.2, .35], [.28, .385], [.42, .43], [.46, .54], [.31, .515], [.2, .475], [.11, .43], [.055, .33]],
  122: [[.02, .2], [.06, .15], [.13, .16], [.14, .25], [.145, .335], [.185, .385], [.28, .43], [.31, .515], [.22, .495], [.13, .455], [.07, .4], [.035, .3]],
  150: [[.22, .24], [.255, .19], [.31, .19], [.315, .26], [.31, .32], [.315, .36], [.31, .43], [.275, .485], [.19, .49], [.12, .465], [.16, .4], [.2, .32]],
  180: [[.3, .24], [.33, .2], [.35, .21], [.345, .27], [.325, .33], [.3, .38], [.25, .425], [.15, .455], [-.03, .468], [-.03, .43], [.2, .38], [.28, .32]],
});
const GAP = cut({   // the dark between ramus and mask
  0: [[-.24, .14], [-.2, .15], [-.17, .21], [-.12, .29], [-.11, .35], [-.17, .29], [-.21, .22]], 45: [[-.22, .19], [-.17, .19], [-.14, .24], [-.1, .3], [-.08, .39], [-.18, .35], [-.205, .28]], 88: [[.18, .185], [.26, .19], [.3, .25], [.33, .3], [.34, .41], [.215, .375], [.185, .29]],
  122: [[.13, .16], [.22, .17], [.25, .22], [.24, .3], [.27, .42], [.16, .385], [.135, .28]], 150: [[.315, .18], [.35, .18], [.355, .22], [.33, .3], [.31, .4], [.305, .365], [.31, .28]], 180: [[.37, .16], [.375, .16], [.365, .19], [.34, .24], [.32, .27], [.33, .25], [.355, .2]],
});
const ROWU = cut({ 0: [[-.215, .19], [-.17, .235], [-.11, .27]], 45: [[-.195, .255], [-.14, .275], [-.08, .285]], 88: [[.19, .27], [.26, .285], [.33, .3]], 122: [[.143, .262], [.195, .272], [.25, .285]], 150: [[.315, .27], [.327, .275], [.34, .28]], 180: [[.34, .235], [.341, .236], [.342, .237]] });
const ARCH = cut({   // lower edge front to back (7), upper crack back to front (5)
  0: [[-.2, .13], [-.24, .125], [-.27, .13], [-.295, .14], [-.31, .14], [-.32, .13], [-.325, .11], [-.322, .08], [-.31, .05], [-.28, .03], [-.24, .04], [-.21, .07]], 45: [[-.14, .2], [-.2, .19], [-.25, .2], [-.3, .225], [-.335, .23], [-.37, .215], [-.385, .18], [-.365, .15], [-.33, .1], [-.27, .08], [-.2, .09], [-.15, .13]],
  88: [[.27, .205], [.16, .19], [.07, .212], [-.02, .25], [-.1, .266], [-.165, .246], [-.195, .195], [-.14, .165], [-.07, .1], [.05, .09], [.17, .095], [.27, .12]], 122: [[.27, .195], [.19, .178], [.125, .195], [.07, .228], [.015, .243], [-.035, .23], [-.06, .185], [-.02, .155], [.03, .1], [.1, .083], [.18, .098], [.26, .12]],
  150: [[.36, .195], [.33, .18], [.295, .195], [.255, .222], [.225, .234], [.195, .225], [.185, .19], [.2, .16], [.23, .115], [.27, .095], [.32, .105], [.36, .13]], 180: [[.375, .18], [.373, .182], [.37, .188], [.364, .197], [.358, .204], [.352, .206], [.352, .19], [.358, .17], [.366, .15], [.374, .14], [.38, .145], [.38, .16]],
});
const CHEEK = cut({ 0: [[-.335, -.04], [-.24, -.06], [-.15, .08], [-.1, .27], [-.2, .2], [-.3, .14]], 45: [[-.23, -.02], [-.08, -.03], [.04, .1], [.08, .28], [-.06, .27], [-.2, .2]], 88: [[.17, .02], [.36, .0], [.45, .13], [.47, .28], [.32, .285], [.2, .2]], 122: [[.23, .1], [.25, .1], [.26, .14], [.25, .2], [.24, .19], [.23, .14]] });   // buried: the bare upper jaw
const GRIN = cut({ 0: [[.13, .268], [.02, .287], [-.08, .272], [-.155, .232], [-.215, .185]], 45: [[.29, .27], [.19, .29], [.08, .282], [-.03, .262], [-.15, .245]], 88: [[.58, .28], [.49, .278], [.4, .265], [.3, .268], [.2, .268]], 122: [[.4, .33], [.33, .33], [.27, .29], [.2, .273], [.143, .262]] });   // buried: the smile as one row of teeth
const HOLE = [[-.6, -.74, 1], [-.34, -.8], [-.2, -1.04, 1], [.06, -.86], [.3, -.98], [.52, -.82, 1], [.6, -.6], [.86, -.56], [.8, -.3, 1], [1.02, -.12], [.96, .2, 1], [.8, .3], [.86, .66, 1], [.52, .8], [.4, 1.04, 1], [.02, .88], [-.3, .98], [-.46, .8, 1], [-.82, .74], [-.8, .4, 1], [-1.04, .24], [-.94, -.1, 1], [-.82, -.2], [-.96, -.5]];   // +x = towards the face
const HF = { x: num({ 0: -.33, 45: -.455, 88: -.365, 122: -.255, 150: -.17, 180: -.09 }), y: num({ 0: .14, 45: .15, 88: .13, 122: .005, 150: .035, 180: .065 }), rx: num({ 0: .001, 45: .03, 88: .143, 122: .152, 150: .165, 180: .168 }), ry: num({ 0: .1, 45: .13, 88: .18, 122: .18, 150: .185, 180: .188 }) };
const SNAIL = [[-.86, -1.5, .06], [-1.24, -.92, .05], [-.96, .52, .043]];
// cracks at yaw 122, [width, ...points]
const CRACK = [
  [1.2, [-.135, -.18], [-.08, -.14], [-.07, -.085], [-.058, -.04], [0, -.02], [.002, .03], [.06, .055], [.13, .08]], [.9, [-.135, -.18], [-.09, -.215], [-.07, -.25], [-.03, -.295]], [.85, [-.07, -.13], [0, -.145], [.06, -.12], [.13, -.1]], [.6, [0, -.145], [.032, -.175]],
  [1.1, [-.22, -.165], [-.2, -.24], [-.222, -.33], [-.195, -.38]], [.7, [-.206, -.28], [-.236, -.345]], [.9, [-.3, -.155], [-.295, -.19], [-.262, -.22], [-.286, -.258]], [1, [-.175, .15], [-.168, .2], [-.176, .25], [-.148, .325]], [.7, [-.174, .25], [-.21, .24]], [.8, [-.14, .035], [-.105, .08], [-.112, .13]],
  [.8, [.24, -.03], [.2, -.045], [.172, 0]], [.9, [.085, -.285], [.065, -.22], [.052, -.17]], [.6, [-.058, -.04], [-.072, .005]], [.7, [0, -.02], [.06, -.014], [.11, -.008]], [.8, [-.438, -.16], [-.42, -.09], [-.435, -.02]], [.6, [-.42, .1], [-.4, .17]], [.7, [.21, -.27], [.235, -.225], [.19, -.19]], [.6, [-.02, .1], [.03, .14], [.02, .19]],
];
const DOTS = [[-.045, .22], [.1, -.05], [-.43, -.24], [-.42, -.02], [.03, -.33], [-.1, .28], [.16, .06]];

// ---------- the face ----------
// 0-13 front contour (hairline, forehead, brow, nose or far cheek, lips, chin), 14-26 the ragged edge from the chin up to the temple
const FACE = {
  0: [[-.15, -.42], [.2, -.42], [.3, -.3], [.343, -.13], [.348, -.05], [.343, .03], [.332, .1], [.312, .16], [.287, .215], [.255, .275], [.215, .33], [.12, .445], [.025, .537], [-.025, .537], [-.12, .445], [-.18, .375], [-.23, .31], [-.262, .262], [-.287, .215], [-.303, .18], [-.318, .14], [-.332, .1], [-.34, .05], [-.348, -.03], [-.343, -.12], [-.31, -.27], [-.23, -.38]],
  45: [[-.08, -.42], [.22, -.42], [.34, -.3], [.402, -.16], [.388, -.06], [.402, .03], [.41, .1], [.396, .17], [.374, .23], [.35, .29], [.325, .345], [.275, .455], [.2, .543], [.1, .535], [.02, .487], [-.04, .43], [-.1, .37], [-.125, .31], [-.14, .25], [-.165, .2], [-.185, .15], [-.2, .1], [-.215, .04], [-.225, -.03], [-.235, -.1], [-.22, -.2], [-.16, -.34]],
  88: [[.12, -.42], [.3, -.42], [.41, -.32], [.47, -.215], [.488, -.125], [.59, .035], [.688, .172], [.58, .206], [.588, .24], [.598, .293], [.578, .318], [.572, .42], [.55, .55], [.455, .547], [.41, .5], [.4, .44], [.33, .412], [.305, .36], [.31, .29], [.27, .24], [.252, .16], [.2, .11], [.185, .06], [.142, .02], [.142, -.04], [.105, -.12], [.11, -.28]],
  122: [[.28, -.28], [.36, -.27], [.46, -.15], [.525, -.025], [.512, .06], [.497, .14], [.477, .2], [.458, .25], [.441, .29], [.428, .325], [.41, .36], [.385, .45], [.362, .525], [.33, .527], [.285, .49], [.268, .44], [.252, .385], [.215, .33], [.207, .28], [.238, .215], [.25, .17], [.236, .12], [.256, .05], [.26, -.02], [.282, -.1], [.24, -.19], [.27, -.25]],
  150: [[.33, -.29], [.365, -.27], [.42, -.17], [.462, -.045], [.456, .04], [.447, .1], [.436, .15], [.42, .2], [.405, .24], [.39, .28], [.374, .32], [.345, .42], [.31, .5], [.285, .5], [.275, .46], [.28, .42], [.285, .38], [.295, .33], [.315, .27], [.345, .21], [.365, .17], [.375, .12], [.39, .05], [.395, -.02], [.392, -.1], [.365, -.19], [.335, -.27]],
  180: [[.32, -.33], [.325, -.32], [.37, -.22], [.405, -.1], [.41, -.02], [.405, .05], [.39, .11], [.37, .16], [.35, .2], [.33, .24], [.31, .27], [.27, .31], [.25, .33], [.25, .33], [.27, .31], [.29, .29], [.31, .27], [.33, .24], [.35, .2], [.37, .16], [.385, .12], [.395, .09], [.405, .05], [.41, -.02], [.405, -.1], [.37, -.22], [.325, -.32]],
};
const BARE = {   // buried: points 14-23 of the same edge, the cheek gone to the bone
  0: [[-.05, .5], [-.075, .44], [-.09, .39], [-.095, .34], [-.12, .245], [-.165, .17], [-.17, .1], [-.225, .055], [-.255, .005], [-.31, -.035]], 45: [[.15, .51], [.115, .45], [.095, .4], [.09, .345], [.06, .25], [.01, .18], [.01, .11], [-.05, .06], [-.1, .03], [-.18, -.015]],
  88: [[.485, .53], [.46, .47], [.455, .4], [.44, .345], [.445, .265], [.4, .2], [.38, .13], [.32, .085], [.27, .055], [.17, .02]], 122: FACE[122].slice(14, 24),
};
const CORNERS = new Set([6, 7, 9]);
const faceTab = (T) => cut(Object.fromEntries(Object.entries(T).map(([k, l]) => [k, l.map((p, i) => (CORNERS.has(i) ? [p[0], p[1], 1] : p))])));
const faceCut = { bridegroom: faceTab(FACE), buried: faceTab(Object.fromEntries(Object.entries(FACE).map(([k, l]) => [k, BARE[k] ? [...l.slice(0, 14), ...BARE[k], ...l.slice(24)] : l]))) };
const EYE = cut({   // back corner, over the top, front corner, under
  0: [[-.32, -.035], [-.275, -.082], [-.213, -.1], [-.15, -.085], [-.105, -.04], [-.15, -.002], [-.212, .012], [-.275, .0]], 45: [[-.05, -.035], [.0, -.083], [.065, -.102], [.13, -.086], [.17, -.04], [.13, -.002], [.066, .012], [.0, .0]],
  88: [[.285, -.055], [.335, -.096], [.395, -.122], [.44, -.115], [.455, -.082], [.445, -.045], [.392, -.037], [.338, -.044]], 122: [[.302, .028], [.34, .01], [.4, .016], [.452, .056], [.482, .122], [.436, .128], [.38, .115], [.335, .078]],
  150: [[.402, .0], [.413, -.02], [.427, -.01], [.438, .02], [.446, .065], [.436, .075], [.42, .065], [.407, .035]], 180: [[.4, .02], [.402, .015], [.404, .015], [.405, .02], [.405, .03], [.404, .032], [.402, .032], [.401, .028]],
});
const EYE2 = cut({ 0: [[.105, -.04], [.15, -.085], [.213, -.1], [.275, -.082], [.32, -.035], [.275, .0], [.212, .012], [.15, -.002]], 45: [[.275, -.04], [.3, -.085], [.335, -.1], [.368, -.085], [.387, -.04], [.37, -.0], [.336, .012], [.3, .0]], 80: [[.47, -.05], [.475, -.09], [.485, -.1], [.49, -.09], [.495, -.05], [.49, -.01], [.485, .0], [.475, -.01]] });
const PUP = { x: num({ 0: -.21, 45: .07, 88: .422, 122: .378, 150: .43, 180: .41 }), y: num({ 0: -.046, 45: -.047, 88: -.082, 122: .062, 150: .03, 180: .03 }), r: num({ 0: .85, 88: .7, 122: 1, 150: .7, 180: .4 }) };
const HOL = cut({   // the dark round the eye
  0: [[-.348, -.03], [-.32, -.115], [-.215, -.15], [-.1, -.13], [-.055, -.05], [-.085, .045], [-.19, .085], [-.31, .05]], 45: [[-.1, -.03], [-.06, -.115], [.055, -.15], [.17, -.13], [.22, -.05], [.195, .045], [.08, .085], [-.05, .05]],
  88: [[.225, -.05], [.26, -.11], [.34, -.165], [.43, -.18], [.478, -.1], [.475, -.0], [.385, .062], [.265, .02]], 122: [[.272, .03], [.288, -.03], [.365, -.04], [.455, .0], [.51, .08], [.495, .155], [.42, .19], [.32, .155]],
  150: [[.39, .0], [.396, -.05], [.42, -.055], [.443, .0], [.452, .06], [.447, .11], [.425, .125], [.4, .08]], 180: [[.4, .0], [.402, -.02], [.404, -.02], [.406, .0], [.406, .03], [.405, .04], [.402, .04], [.4, .03]],
});
const BROW = cut({ 0: [[-.345, -.1], [-.29, -.145], [-.2, -.17], [-.085, -.165]], 45: [[-.12, -.1], [-.05, -.15], [.06, -.175], [.18, -.165]], 88: [[.205, -.12], [.27, -.175], [.36, -.215], [.465, -.235]], 122: [[.325, -.085], [.4, -.07], [.468, -.03], [.518, .065]], 150: [[.39, -.09], [.415, -.08], [.44, -.045], [.455, .02]], 180: [[.403, -.06], [.405, -.05], [.407, -.03], [.408, 0]] });
const BROW2 = cut({ 0: [[.085, -.165], [.2, -.17], [.29, -.145], [.345, -.1]], 45: [[.27, -.17], [.33, -.175], [.375, -.15], [.4, -.1]], 80: [[.46, -.18], [.47, -.18], [.48, -.17], [.485, -.13]] });
const NOSE = cut({ 0: [[.05, -.11], [.046, 0], [.04, .1], [.028, .2], [-.03, .205]], 45: [[.235, -.11], [.265, 0], [.3, .1], [.322, .185], [.25, .205]], 88: [[.5, -.1], [.56, .02], [.63, .12], [.62, .185], [.57, .185]] }), NOSEW = num({ 0: 1, 45: 1, 70: .35, 80: 0, 180: 0 });
const MOUTH = cut({   // near corner to far corner
  0: [[-.215, .208], [-.155, .26], [-.08, .296], [0, .308], [.08, .296], [.155, .26], [.215, .208]], 45: [[-.02, .215], [.04, .262], [.115, .3], [.19, .312], [.26, .3], [.31, .272], [.34, .24]],
  88: [[.372, .208], [.4, .24], [.45, .268], [.5, .285], [.55, .294], [.58, .297], [.605, .295]], 122: [[.238, .25], [.27, .295], [.308, .327], [.343, .343], [.376, .345], [.402, .337], [.425, .32]], 150: [[.335, .24], [.345, .265], [.355, .284], [.365, .294], [.373, .298], [.38, .296], [.392, .285]], 180: [[.335, .23], [.334, .232], [.332, .234], [.33, .236], [.328, .24], [.327, .242], [.325, .245]],
});
const PLANE = cut({ 0: [[-.33, .06], [-.25, .1], [-.2, .2], [-.15, .33], [-.06, .5], [-.16, .42], [-.3, .22]], 45: [[-.2, .08], [-.1, .11], [-.03, .21], [.02, .34], [.1, .5], [.0, .47], [-.15, .26]], 88: [[.19, .1], [.32, .14], [.35, .25], [.37, .38], [.47, .53], [.38, .46], [.26, .27]], 122: [[.245, .16], [.3, .21], [.275, .28], [.29, .37], [.32, .5], [.26, .45], [.21, .32]], 150: [[.37, .15], [.385, .18], [.36, .24], [.33, .33], [.3, .47], [.28, .42], [.31, .28]], 180: [[.38, .13], [.38, .14], [.36, .18], [.33, .24], [.27, .31], [.29, .29], [.34, .22]] });
const LITE = cut({ 0: [[.07, -.36], [.16, -.3], [.18, -.2], [.05, -.19], [-.04, -.24], [-.03, -.33]], 45: [[.23, -.37], [.32, -.29], [.34, -.2], [.24, -.19], [.14, -.24], [.13, -.33]], 88: [[.33, -.37], [.4, -.3], [.44, -.24], [.38, -.25], [.29, -.28], [.27, -.35]], 122: [[.38, -.2], [.43, -.15], [.47, -.09], [.43, -.09], [.37, -.13], [.35, -.18]], 150: [[.38, -.2], [.4, -.17], [.42, -.12], [.41, -.11], [.39, -.13], [.38, -.17]], 180: [[.39, -.14], [.39, -.13], [.4, -.12], [.4, -.12], [.39, -.13], [.39, -.13]] });
// veins: [width, ...[u 0 = ragged edge .. 1 = front contour, y]]
const VEIN = [[1.1, [.04, -.1], [.12, -.16], [.1, -.23], [.2, -.29]], [.7, [.12, -.16], [.22, -.17]], [1, [.5, -.4], [.56, -.33], [.5, -.28], [.6, -.24]], [.7, [.56, -.33], [.68, -.31]], [1.1, [.05, .1], [.13, .15], [.1, .22], [.17, .28]], [.7, [.13, .15], [.22, .16]], [1, [.2, .5], [.24, .43], [.2, .36], [.26, .31]], [.7, [.24, .43], [.33, .4]], [1, [.96, .06], [.86, .11], [.88, .17], [.8, .22]], [.7, [.86, .11], [.78, .1]], [.8, [.7, .5], [.72, .43], [.8, .38]]];
const line2 = (L, y) => { let i = 0; while (i < L.length - 2 && L[i + 1][1] < y) i++; const a = L[i], b = L[i + 1], u = clamp((y - a[1]) / ((b[1] - a[1]) || 1)); return lerp(a[0], b[0], u); };   // x of a line at height y (points go downwards)

// ---------- expressions ----------
const X0 = { op: 1.12, low: 0, bn: 0, bf: 0, sm: 1, mo: 0, turn: 0 };
export const DEACON_EXPR = {   // op eye open, low = the lower lid comes up, bn / bf near / far brow up (hh), sm how much of the smile, mo mouth open
  tender: {}, happy: { op: 1.04, low: .1, sm: 1.18, bn: .012, bf: .012, mo: .12 }, still: { op: 1.2, sm: .62 }, listen: { op: 1.24, bn: .026, bf: .02, sm: .72 }, puzzled: { op: 1.16, bn: .045, bf: -.008, sm: .4, mo: .06 }, mute: { op: 1.26, bn: .02, bf: .03, sm: .35 }, bliss: { op: .62, low: .82, bn: .016, bf: .016, sm: 1.16 }, rhyme: { op: 1.06, bn: .01, bf: .01, sm: 1.05, mo: .05 },
};
const exprOf = (e) => { if (!e) return X0; if (typeof e === "string") { const q = DEACON_EXPR[e]; if (!q) throw new Error(`deaconHead: no expr "${e}" (have ${Object.keys(DEACON_EXPR).join(", ")})`); return { ...X0, ...q }; } if (e.from) { const a = exprOf(e.from), b = exprOf(e.to), u = clamp(e.u ?? 0), o = {}; for (const k in X0) o[k] = lerp(a[k], b[k], u); return o; } return { ...exprOf(e.name), ...e }; };

// ---------- hair ----------
// azimuth (0 = over the nose, + = the near side, 180 = nape), tip height y, half width, own bend, how much the wind takes it (0..1), root
const HAIR = [];
{ const near = [[6, -.26, .034, .5], [24, -.27, .035, -.4], [42, -.3, .032, .3], [58, -.02, .036, .2], [73, .13, .034, -.2], [88, .0, .038, .25], [103, -.2, .035, .2], [119, -.14, .036, -.3], [136, -.2, .036, .3], [152, -.27, .036, -.2], [168, -.24, .038, .4]], far = [[-13, -.21, .034, -.5], [-31, -.24, .035, .4], [-49, -.27, .032, -.3], [-65, .07, .037, -.2], [-80, .12, .036, .3], [-95, .0, .04, -.25], [-110, .05, .038, -.2], [-126, -.04, .04, .3], [-143, .04, .038, -.3], [-160, -.14, .036, .3], [-176, -.22, .036, -.4]];
  near.forEach(([a, y, w, b], i) => { HAIR.push({ a, y, w, b, g: .25 + .3 * hash(i * 3 + 1), sd: i }); }); far.forEach(([a, y, w, b], i) => { HAIR.push({ a, y, w, b, g: .25 + .3 * hash(i * 5 + 2), sd: 20 + i }); });
  [20, -35, 75, -95, 140, -150, 178, 55, -65, 110, -120, 160, 0].forEach((a, i) => HAIR.push({ a, y: -.36, w: .019 + .009 * hash(i * 3 + 1), b: i % 2 ? .4 : -.4, g: 1, sd: 40 + i, fly: 1 })); [95, -80, 130, -125, 170, 70, -20].forEach((a, i) => HAIR.push({ a, y: -.02 - .2 * hash(i + 3), w: .021, b: .3, g: .6, sd: 60 + i, fly: 1, rev: 1 })); }
const SHELL = [[.1, -.555], [.36, -.545], [.62, -.485], [.83, -.385], [.96, -.255], [1.03, -.11], [1.05, .05], [1.05, .2], [1.04, .35], [1.02, .5], [1, .65], [1, .8]];   // share of the head's radius at a height: the line a wet strand takes
const LEN_ = (() => { const L = [0]; for (let i = 1; i < SHELL.length; i++) L.push(L[i - 1] + Math.hypot((SHELL[i][0] - SHELL[i - 1][0]) * .47, SHELL[i][1] - SHELL[i - 1][1])); return L; })();
const shell = (s) => { let i = 0; while (i < LEN_.length - 2 && LEN_[i + 1] < s) i++; const u = clamp((s - LEN_[i]) / (LEN_[i + 1] - LEN_[i])); return [lerp(SHELL[i][0], SHELL[i + 1][0], u), lerp(SHELL[i][1], SHELL[i + 1][1], u)]; };
const CX = num({ 0: 0, 45: -.02, 88: -.07, 122: -.02, 150: 0, 180: 0 });
const radius = (az, f) => { const a = az * D, F = f * D, X = .47 * Math.cos(a), Y = .4 * Math.sin(a); return { x: X * Math.sin(F) - Y * Math.cos(F), z: X * Math.cos(F) + Y * Math.sin(F) }; };
const OFFX = num({ 0: 0, 45: -.03, 88: -.085, 122: 0, 180: 0 });   // the profile sits a little back, so that forehead and chest stay where the plan has them
const HR = (f) => lerp(.4, .47, Math.abs(Math.sin(f * D)));

// ================================================================
// 18B, he wants to speak: three separate tries (board times, cues.muteTry). The lips are shut between them; the jaw opens first, the water comes 3-4 frames later: a dribble, a spill, a gush (still running at the cut).
export function muteTries(t, T = [55, 55.7, 56.3]) {
  const A = [[.5, .3, .26], [.78, .62, .3], [1, 1, 9]], w = [];   // jaw, amount of water, how long it stays open
  let jaw = 0; T.forEach((q, i) => { const [j, amt, hold] = A[i], a = t - q; if (a < 0) return; jaw = Math.max(jaw, j * (a < .15 ? sm(0, .15, a) : 1 - sm(.15 + hold, .3 + hold, a))); const s = a - .12, e = a - (.14 + hold); if (s > 0 && e < .42) w.push({ i, amt, to: Math.min(1, (s / [.34, .36, .3][i]) ** 1.5), from: e > 0 ? Math.min(1, (e / .4) ** 1.7) : 0 }); });
  return { jaw, w };
}
export function deaconHead(o) {
  const Q = C_();
  const { x, y, k } = o, t = o.t ?? 0, seed = o.seed ?? 1, yaw = ((o.yaw ?? 0) + 540) % 360 - 180 || 0, sg = o.side ?? (Math.abs(yaw) <= 12 ? -1 : yaw < 0 ? -1 : 1), f = (o.yaw === -180 ? 180 : sg * yaw), buried = o.state === "buried", roll = o.roll ?? 0, pitch = clamp(o.pitch ?? 0, -25, 30);
  const X = { ...exprOf(o.expr ?? "tender") }, talk = clamp(o.talk ?? 0), tries = buried && o.expr === "mute" ? muteTries(t, o.tries) : null, mute = tries ? tries.jaw : clamp(o.mute ?? 0), wind = clamp(o.wind ?? 0, -1.2, 1.2), dry = clamp(o.dry ?? 0), look = o.look ?? [0, 0], small = k < 130, fine = k > 330;
  const ca = Math.cos(roll * D), sa = Math.sin(roll * D), S = 1.03, OX = OFFX(f), T = (p) => { const X_ = sg * (p[0] + OX) * S, Y_ = p[1] * S, q = [x + (X_ * ca - Y_ * sa) * k, y + (X_ * sa + Y_ * ca) * k]; if (p[2]) q.push(1); return q; }, TT = (L) => L.map(T);
  const w = (o.ink ?? 1) * (k < 250 ? Math.max(3, .026 * k) : 6.5 + (k - 250) * .0075), P = (L, c = true) => DH.path(TT(L), c), poly = (L, c, op = 1) => `<path d="${P(L)}" fill="${c}"${op < 1 ? ` opacity="${f1(op * 100) / 100}"` : ""}/>`, ln = (L, q, o_ = {}) => tap(TT(L), q * w, { a: .2, b: .35, ...o_ });
  const pd = (b) => pitch / 90 * b, open = clamp(X.mo + talk * .75 * (buried ? .7 : 1) + mute * .8), jd = .05 * open, faceIn = sm(182, 150, f);
  // jaw opens: everything below the mouth goes down and a little back
  const drop = (L, y0 = .3) => L.map((p) => { const u = sm(y0 - .02, y0 + .14, p[1]); const q = [p[0] - jd * .35 * u, p[1] + jd * u]; if (p[2]) q.push(1); return q; });
  const Sk = SKULL(f), J = drop(JAW(f)), F0 = drop(faceCut[buried ? "buried" : "bridegroom"](f)), hf = { x: HF.x(f), y: HF.y(f), rx: Math.max(.001, HF.rx(f)), ry: HF.ry(f) };
  // the ragged edge: a torn line, more torn the more we see it from the side
  const rag = sm(8, 60, f) * sm(182, 150, f) * .011 + (buried ? .004 : 0), RA = DH.even(F0.slice(13).map((p) => [p[0], p[1]]), k < 330 ? 20 : 26, 4).map((p, i, A) => { if (i === 0 || i === A.length - 1) return p; const h = hash(i * 3.7 + 1), v = (hash(i * 9.1 + 4) - .5) * 2.6 * rag; return [p[0] + v, p[1] + rag * .9 * (hash(i * 5.1) - .5), h > .6 ? 1 : 0]; });
  const F = [...F0.slice(0, 13), ...RA], edgeDown = [...RA].reverse(), front = F0.slice(1, 13), backEdge = Sk.slice(2, 9), backX = (Y) => line2(backEdge, Y), ragX = (Y) => line2(edgeDown, Y);
  // ---------- surfaces that carry the small lines
  const Sk2 = SKULL(122), F2 = faceCut.bridegroom(122).slice(13).reverse(), hx = [HF.x(122), HF.rx(122)], a0 = (Y) => line2(Sk2.slice(2, 9), Y), a3 = (Y) => line2(F2, Y);
  const onSkull = ([px, py]) => { const v = clamp((py - .005) / .34, -1, 1), Y = py + (hf.y - .005) * (1 - v * v), A = [a0(py), hx[0] - hx[1], hx[0] + hx[1], a3(py)], B = [backX(Y), hf.x - hf.rx, hf.x + hf.rx, Math.max(ragX(Y), hf.x + hf.rx + .01)]; let i = px < A[1] ? 0 : px < A[2] ? 1 : 2; return [lerp(B[i], B[i + 1], (px - A[i]) / (A[i + 1] - A[i] || 1)), Y]; };
  const onFace = ([u, Y]) => [lerp(ragX(Y), line2(front, Y), u), Y];

  // ---------- hair
  const wd = -wind * sg, aw = Math.min(1, Math.abs(wd)), ws = Math.sign(wd) || 1, R = HR(f), cx = CX(f), pst = o.past ? [0.07, 0.14].map((q) => o.past(t - q)) : null;
  const lag = pst ? pst.map((q) => ({ dx: clamp(sg * (q.x - x) / k, -.3, .3), dy: clamp((q.y - y) / k, -.25, .25), f: clamp(sg * ((q.yaw ?? yaw) - (o.yaw ?? 0)), -30, 30), r: clamp((q.roll ?? roll) - roll, -25, 25) })) : null;
  const strand = (h, T_ = t) => {
    const rot = lag ? lag[0].f * .5 : 0, m = radius(h.a, f), xr = m.x / R, edge = Math.abs(xr), lee = clamp((xr * ws + .3) / 1.2), front_ = m.z >= 0;
    // seen from the side the bone is the picture (key-I1-v2): the near hair stays on the crown and at the brow, only three thin strands cross the skull
    const bare = front_ && !h.fly ? sm(48, 74, f) * (1 - sm(104, 118, f)) * sm(.62, .42, xr) : 0, thin = bare * ([3, 6, 8].includes(h.sd) ? 1 : 0);
    const flex = aw * (h.rev ? clamp(1.1 - 1.3 * lee) * sm(100, 118, f) : h.fly ? .75 + .25 * lee : clamp(.06 + (edge > .55 || lee > .5 ? 1.05 : .5) * lee ** 1.7 * (.75 + h.g) + .05 * h.g)), L = lerp(1, 0, bare) * (h.y + (buried ? .02 : 0) - (h.fly || hash(h.sd * 8.3) > .8 ? 0 : .13 * sm(100, 120, f) * sm(1, .6, edge)) + (.12 + .22 * hash(h.sd * 5.9)) * edge ** 4 * (front_ || f > 60 ? 1 : .75) * (h.fly ? .3 : 1) * (1 - .85 * aw * sm(.4, .1, lee)) + (front_ ? 0 : .1)) + bare * (thin ? [-.12, .02, -.2][h.sd % 3] : -.33 + .05 * hash(h.sd * 3.7)), N = k < 330 ? 5 : 7, y1 = L; let s1 = 0; for (let i = 1; i < SHELL.length; i++) if (SHELL[i][1] <= y1 || i === 1) s1 = LEN_[i]; else { s1 = LEN_[i - 1] + (LEN_[i] - LEN_[i - 1]) * clamp((y1 - SHELL[i - 1][1]) / (SHELL[i][1] - SHELL[i - 1][1])); break; }
    const tot = s1, out = [], sway = (.012 + .03 * aw) * Math.sin(T_ * (2.1 + 5 * aw) + h.sd * 1.7), fan = hash(h.sd * 4.1 + 2), W1 = tot * (.72 + .5 * fan + .25 * h.g) * (.8 + .25 * aw) * lerp(.72, 1, sm(35, 70, f));
    let p0 = null;
    for (let i = 0; i <= N; i++) {
      const s = i / N, [r, yy] = shell(s * tot); let px = cx + xr * R * r + h.b * .03 * Math.sin(Math.PI * s), py = yy; if (i === 0) { p0 = [px, py]; }
      // blown: leaves the head along the wind, rises a little, the tip hangs
      const slope = h.rev ? -.12 + .35 * fan : h.fly ? lerp(-.42, .3, hash(h.sd * 2.7 + 5)) : lerp(-.15, lerp(lerp(.95, .5, sm(60, 85, f)), .3, sm(100, 118, f) * sm(.3, .6, lee)), hash(h.sd * 2.7 + 5)), dir = h.rev ? -1.3 : 1, bend = (h.rev ? 1.5 : (.55 + .6 * hash(h.sd * 6.3)) * lerp(1, .6, sm(100, 118, f))) * (1 - .2 * aw), W2 = W1 * (h.rev ? .75 : h.fly ? 1.25 : 1);
      const free = sm(.12, .75, s), bx = p0[0] + ws * dir * W2 * (s - .16 * s ** 3) + (h.rev ? 0 : xr * R * .5 * s), by = p0[1] + W2 * slope * s + W2 * bend * .62 * s ** 2.7 - (.05 + .07 * fan) * Math.sin(Math.PI * s ** .8) * aw, q = flex * (h.fly ? sm(0, .5, s) : free);
      px = lerp(px, bx, q); py = lerp(py, by, q);
      const z = s ** 1.6; px += sway * z * (front_ && edge < .6 && !h.fly ? .35 : 1) + ws * .02 * flex * z * Math.sin(T_ * 11 + h.sd * 2 - s * 3); py += .5 * sway * z * flex;
      if (lag) { const v = lerp(0, 1, z), a = lag[0], b = lag[1], g = front_ && edge < .5 && !h.fly ? .4 : .8; px += (a.dx * (1 - s) + b.dx * s) * v * g; py += (a.dy * (1 - s) + b.dy * s) * v * g; px += (radius(h.a, f + a.f * z * .7).x - m.x) * v; }
      const g = -(sg * roll * D) * .75 * z * (front_ && edge < .6 ? .5 : 1) * (1 - .5 * flex), dx = px - p0[0], dy = py - p0[1]; px = p0[0] + dx * Math.cos(g) - dy * Math.sin(g); py = p0[1] + dx * Math.sin(g) + dy * Math.cos(g);   // hair hangs straight down when the head tilts
      if (edge > .6 && !h.fly) px += Math.sign(xr) * (1 - aw) * (.1 * hash(h.sd * 7.7) - .015) * s ** 2.2;
      out.push([px, py]);
    }
    return { P: out, z: m.z, edge, flex, h, w: h.w * (1 + .12 * hash(h.sd * 9)) * (1 - .62 * thin) };
  };
  const strands = HAIR.filter((h, i) => !small || i % 2 === 0 || h.fly).map((h) => strand(h)), shape = (s) => DH.path(TT([...DH.tubePts(s.P, (u) => s.w * (1.06 - .4 * s.flex) * (u < .5 ? .85 + .5 * u : 1.1 * (1 - ((u - .5) / .5) ** 1.25) + .02), undefined, { tip: false, root: false })].map((p, i, A) => (i === s.P.length - 1 || i === s.P.length ? [...s.P[s.P.length - 1], 1] : p))));
  const wetL = mix(Q.wet, Q.wetL, .95), hi = (s) => { const n = s.P.length, g = (q) => { const i = Math.min(n - 2, Math.floor(q)), u = q - i, a = s.P[i], b = s.P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], sd = m[1] < 0 ? 1 : -1, v = s.w * .42 * sd * (1 - q / n); return [lerp(a[0], b[0], u) + m[0] * v, lerp(a[1], b[1], u) + m[1] * v]; }; return DH.path(DH.tubePts(TT((k < 330 ? [.12, .35, .6] : [.11, .24, .36, .49, .62]).map((q) => g(q * (n - 1)))), (u) => k * .0075 * Math.sin(Math.PI * clamp(.08 + u * .9)), undefined, { tip: false, root: false })); };
  const icy = (s) => { if (small && s.h.sd % 3) return ""; const show = Math.max(s.h.fly || s.edge > .75 ? sm(.25, .5, s.flex) : 0, sm(.8, .95, s.edge) * (s.P[s.P.length - 1][1] > .0 ? 1 : 0), buried ? .8 * sm(.6, .9, s.edge) : 0) * (hash(s.h.sd * 3.3) > .22 ? 1 : 0); if (show < .1) return ""; const N = s.P.length - 1, p = T(s.P[N - 1]), q = T(s.P[N]), L = k * (.06 + .075 * hash(s.h.sd * 5)) * show, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, dx = (q[0] - p[0]) / l * .35, dy = Math.max(.75, (q[1] - p[1]) / l), a = [lerp(p[0], q[0], .55), lerp(p[1], q[1], .55)], b = [a[0] + dx * L, a[1] + dy * L], r = k * .0135; return `<path d="M${f1(a[0])} ${f1(a[1])}Q${f1(b[0] + r * 1.3)} ${f1(lerp(a[1], b[1], .55))} ${f1(b[0] + r * .7)} ${f1(b[1] - r * .6)}Q${f1(b[0])} ${f1(b[1] + r * .5)} ${f1(b[0] - r * .7)} ${f1(b[1] - r * .6)}Q${f1(b[0] - r * 1.1)} ${f1(lerp(a[1], b[1], .55))} ${f1(a[0])} ${f1(a[1])}Z"/>`; };
  const hairSvg = (L, sh) => { if (!L.length) return ""; const id = uid("h"), d = L.map(shape).join(""), ic = L.map(icy).join(""); return { id, def: `<defs><path id="${id}" d="${d}"/></defs>`, svg: `<use href="#${id}" fill="${Q.wet}" stroke="${E.ink}" stroke-width="${f1(w * .8)}" stroke-linejoin="round"/><path d="${L.filter((s) => hash(s.h.sd * 2.1 + 7) > .3).map(hi).join("")}" fill="${wetL}"/>` + (ic ? `<g fill="${M.run}" stroke="${E.ink}" stroke-width="${f1(w * .28)}">${ic}</g><g fill="${M.runL}" transform="translate(${f1(-k * .002)},${f1(k * .004)})">${L.filter((s) => s.h.sd % 2).map(icy).join("")}</g>`.replace(/<g fill="[^"]*" transform="[^"]*">.*<\/g>$/, "") : "") }; };
  const bk = strands.filter((s) => s.z < 0), fr = strands.filter((s) => s.z >= 0), HB = hairSvg(bk), HFr = hairSvg(fr);
  // the cap: the hair on the crown, one dark shape; its lower edge is hidden by the roots of the strands
  const capU = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (.9 - .8 * i / 8); return [cx + Math.cos(a) * R * .98, -.27 - Math.sin(a) ** .85 * .285 + .012 * Math.sin(i * 2.2 + 1)]; }), CAP = [...capU, [cx + R * .72, -.39], [cx + R * .35, -.44], [cx, -.455], [cx - R * .35, -.44], [cx - R * .72, -.385]];
  const nape = f > 30 ? [[cx - R * .3, .1], [cx - R * .95, .05], [cx - R * .98, .3], [cx - R * .86, .56, 1], [cx - R * .74, .38], [cx - R * .6, .68, 1], [cx - R * .42, .42], [cx - R * .26, .72, 1], [cx - R * .08, .44], [cx + R * .08, .6, 1], [cx + R * .22, .2]] : null, napeOn = sm(35, 75, f) * (1 - sm(100, 140, f));

  // ---------- back layer
  let back = HB ? HB.def : ""; if (napeOn > .02) back += `<path d="${P(nape.map(([a, b, c]) => { const q = [lerp(cx, a, napeOn), lerp(.1, b, napeOn)]; if (c) q.push(1); return q; }))}" fill="${mix(Q.wet, E.ink, .5)}"/>`; if (HB) back += HB.svg;

  // ---------- skull
  let s = "", snails = ""; const cS = uid("cs"), cF = uid("cf"), dS = P(Sk), dF = P(F), dJ = P(J), boneM = mix(Q.bone, Q.boneD, .55), boneS = mix(Q.boneD, Q.boneX, .28), skullOn = f > 14 || buried;
  s += `<defs><clipPath id="${cS}"><path d="${dS}"/></clipPath><path id="${cF}p" d="${dF}"/><clipPath id="${cF}"><use href="#${cF}p"/></clipPath></defs>`;
  const bone = (d, sh, inside = "", q = 1) => { const id = uid("b"); return `<defs><path id="${id}" d="${d}"/><clipPath id="${id}c"><use href="#${id}"/></clipPath></defs><use href="#${id}" fill="${boneM}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${f1(sh[0] * k * sg)}" y="${f1(sh[1] * k)}" fill="${Q.bone}"/>${inside}</g><use href="#${id}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * q)}" stroke-linejoin="round"/>`; };
  const teeth = (row, n, h, c, up = 1) => { const C = DH.even(row, n * 2, 6); let d = "", g = ""; for (let i = 0; i < n; i++) { const a = C[i * 2], m = C[i * 2 + 1], b = C[i * 2 + 2], z = h * (1 - .12 * Math.abs(i - n / 2) / n) * up, tx = (b[0] - a[0]) * .06; d += DH.path(TT([[a[0] + tx, a[1]], [m[0], m[1] - .16 * z], [b[0] - tx, b[1]], [b[0] - tx, b[1] + z * .8], [m[0], m[1] + z], [a[0] + tx, a[1] + z * .8]])); } return `<path d="${d}" fill="${c}" stroke="${E.ink}" stroke-width="${f1(w * .5)}" stroke-linejoin="round"/>`; };
  if (skullOn) {
    s += bone(dJ, [.02, -.022], poly([J[0], J[1], [J[3][0] - .01, J[3][1]], [J[4][0] - .03, J[4][1] + .04], [J[10][0] + .02, J[10][1]], J[11]], boneS, .55));
    if (f > 158) { const q = sm(158, 176, f); const J2 = J.map((p) => [lerp(-.1, -p[0], q), lerp(.3, p[1], q)]); s += bone(P(J2), [-.02, -.022]) + poly([[-.28, .25], [.28, .25], [.22, .4], [0, .46], [-.22, .4]].map(([a, b]) => [a * q, lerp(.3, b, q)]), mix(Q.boneX, E.ink, .5)) + poly(J, Q.boneX, .5 * q) + poly(J2, Q.boneX, .5 * q); }
    const far = (q) => q.map((p) => p);
    // shade: under the hair, along the back, the temple behind the mask
    const tem = [onSkull([.24, -.28]), onSkull([.15, -.2]), onSkull([.17, -.05]), onSkull([.12, .06]), onSkull([.2, .14]), [ragX(.12) + .05, .12], [ragX(-.1) + .05, -.1], [ragX(-.28) + .05, -.28]];
    let ins = poly(tem, Q.boneD, .5) + poly([[Sk[6][0] - .05, 0], [Sk[6][0] + .05, .04], [Sk[7][0] + .06, .2], [Sk[8][0] + .03, .29], [Sk[9][0], .33], [Sk[10][0] + .06, .3], [Sk[10][0] + .1, .45], [Sk[8][0], .5], [Sk[7][0] - .1, .4]], Q.boneD, .75) + poly([[Sk[7][0], .3], [Sk[8][0] + .02, .33], [Sk[9][0], .36], [Sk[10][0], .33], [Sk[10][0], .5], [Sk[7][0], .5]], boneS, .6);
    const lt = [[-.03, -.12], [.05, -.24], [.12, -.18], [.08, -.06], [.0, .0]].map(onSkull); ins += poly(lt, mix(Q.bone, E.white, .5), .3);
    s += bone(dS, [-.012, -.02], ins);
    // cracks: ink with a pale lip below
    const cr = CRACK.slice(0, small ? 6 : 99).map(([q, ...L]) => [q, (k < 330 ? L.map(onSkull) : DH.sample(L.map(onSkull), 2)).map((p, i) => (i % 2 ? [p[0] + .006 * (hash(i * 3 + q * 7) - .5), p[1] + .012 * (hash(i * 5 + q * 11) - .5)] : p))]), wide = clamp((hf.x + .35 + (ragX(0) - hf.x)) * 1.2, 0, 1);
    s += `<g clip-path="url(#${cS})">` + (fine ? cr.map(([q, L]) => tap(TT(L.map(([a, b]) => [a - .004, b + .009])), w * .5 * q, { col: Q.boneD, a: .1, b: .5, hard: 1 })).join("") : "") + cr.map(([q, L]) => tap(TT(L), w * (k < 330 ? 1.15 : .95) * q, { a: .02, b: .75, hard: 1 })).join("") + (small ? "" : DOTS.map(onSkull).map((p, i) => { const c = T(p); return `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(w * .5)}" ry="${f1(w * .28)}" fill="${Q.boneX}" opacity=".8"/>`; }).join("")) + "</g>";
    // jaw gap, back teeth, cheek arch
    if (!buried || f > 100) s += poly(GAP(f), mix(Q.boneX, E.ink, .75)) + `<path d="${P(GAP(f))}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * .7)}"/>` + (f < 172 ? teeth(ROWU(f), 3, .062, Q.bone) + teeth(drop(ROWU(f).map((p) => [p[0] + .004, p[1] + .068]), .3), 3, .05, mix(Q.bone, Q.boneD, .45)) : "");
    if (buried && f < 118) { const g = GRIN(f), od = .03 + .05 * open; s += bone(P(CHEEK(f)), [-.01, -.02], "", .6);
      s += poly([...DH.sample(g, 3).map((p) => [p[0], p[1] + .02]), ...DH.sample(g, 3).reverse().map((p) => [p[0], p[1] + .075 + od])], mix(Q.boneX, E.ink, .8)); s += teeth(g.map((p) => [p[0], p[1] + .062 + od + .01]).slice(1), 7, .045, mix(Q.bone, Q.boneD, .4)) + teeth(g, 9, .06, Q.bone); }
    const A = ARCH(f), lowE = A.slice(0, 7), ad = P([...lowE, ...A.slice(7)]); if (f > 20 || buried) s += poly([...lowE.map((p) => [p[0], p[1] - .01]), ...lowE.slice().reverse().map((p, i) => [p[0], p[1] + .03 * Math.min(1, i / 3)])], Q.boneX, .55) + `<path d="${ad}" fill="${Q.bone}"/>` + poly([...lowE, ...lowE.slice().reverse().map((p) => [p[0], p[1] - .028])], Q.boneD, .9) + ln(lowE, 1.15, { a: .02, b: .1 + .5 * sm(95, 118, f) }) + ln(A.slice(6, 9), .8 * sm(112, 95, f), { a: .05, b: .8 });
    // the hole
    if (hf.rx > .012) { const h = HOLE.map(([a, b, c]) => { const q = [hf.x + a * hf.rx, hf.y + b * hf.ry]; if (c) q.push(1); return q; }), inn = h.map(([a, b, c]) => { const q = [lerp(hf.x, a, .95) + .008 * sm(180, 90, f) - .003, lerp(hf.y, b, .95) + .01]; if (c) q.push(1); return q; }), id = uid("ho");
      s += `<clipPath id="${id}"><path d="${P(h)}"/></clipPath><path d="${P(h)}" fill="${mix(Q.boneX, Q.boneD, .6)}" stroke="${E.ink}" stroke-width="${f1(w * .8)}" stroke-linejoin="round"/><g clip-path="url(#${id})"><path d="${P(inn)}" fill="${mix(E.ink, "#05060c", .7)}"/>`
        + poly([[hf.x - hf.rx * 1.1, hf.y + hf.ry * .62], [hf.x - hf.rx * .3, hf.y + hf.ry * .56], [hf.x + hf.rx * .8, hf.y + hf.ry * .66], [hf.x + hf.rx, hf.y + hf.ry * 1.2], [hf.x - hf.rx, hf.y + hf.ry * 1.2]], M.deepD, .95) + ln([[hf.x - hf.rx * .8, hf.y + hf.ry * .64], [hf.x - hf.rx * .1, hf.y + hf.ry * .59], [hf.x + hf.rx * .6, hf.y + hf.ry * .67]], .6, { col: M.run, op: .8 }) + "</g>";
      const wv = (q) => .02 * Math.sin(t * 1.9 + q); if (!small) s += [[-.7, .5, -.5, 1.3, -.72, 2], [.35, .7, .5, 1.35, .3, 1.8]].map(([a, b, c, d, e, g], i) => DH.uni([DH.tubePts(DH.sample(TT([[hf.x + a * hf.rx, hf.y + b * hf.ry], [hf.x + c * hf.rx, hf.y + d * hf.ry], [hf.x + e * hf.rx + wv(i * 2) - .1 * aw * (ws < 0 ? 1 : -.5), hf.y + g * hf.ry]]), 4), (u) => k * .013 * (1 - .85 * u))], mix(M.weed, M.gold, .4), { k, w: w * .5, shade: M.weedD })).join("");
      const flat = clamp(hf.rx / .14, .25, 1); snails = SNAIL.map(([a, b, r], i) => { const p = [hf.x + a * hf.rx, hf.y + b * hf.ry], ex = clamp((p[0] - backX(p[1])) / .1, .55, 1); return snail(T(p), r * k * S * lerp(1.32, 1.08, sm(100, 122, f)), i, w, flat * ex, roll + 12 * i); }).join(""); }
    // the mask's shadow on the bone
    s += `<g clip-path="url(#${cS})">` + poly([...RA, ...RA.slice().reverse().map((p) => [p[0] - .03 * sm(180, 145, f), p[1] + .008])], Q.boneX, .45) + "</g>";
  }

  // ---------- face
  if (f < 178) {
    const N_ = NOSE(f), nw = NOSEW(f), dy = pd(.22), up = (L, q = 1) => L.map((p) => { const r = [p[0], p[1] + dy * q]; if (p[2]) r.push(1); return r; });
    let g = poly(up(LITE(f)), Q.deadL, .5) + poly(PLANE(f), Q.deadS, .6);
    if (f < 75) { const q = 1 - sm(50, 75, f), far = PLANE(f).map((p) => [lerp(-p[0], -p[0] + .28, sm(0, 45, f)), p[1]]); g += poly([...far, ...[]], Q.deadS, .95 * q) + poly([[N_[0][0], -.15], [N_[1][0], 0], [N_[2][0], .1], [N_[3][0], .2], [N_[3][0] + .035, .19], [N_[2][0] + .05, .08], [N_[1][0] + .04, -.02]], Q.deadS, .9 * nw); }
    g += poly([...MOUTH(f).slice(1, 6).map((p) => [p[0], p[1] + .055 + jd]), ...MOUTH(f).slice(2, 5).reverse().map((p) => [p[0], p[1] + .085 + jd])], Q.deadS, .8);
    // the torn rim of the mask has a thickness: a darker band
    g += poly([...RA, ...RA.slice().reverse().map((p, i) => [p[0] + (.012 + .016 * hash(i * 2.3)) * sm(10, 60, f), p[1]])], mix(Q.deadS, Q.hollow, .55), .9 * sm(10, 60, f));
    const hw = (L, c, op) => poly(L, c, op), H1 = up(HOL(f)), hc = H1.reduce((a, p) => [a[0] + p[0] / 8, a[1] + p[1] / 8], [0, 0]); g += hw(H1, mix(Q.deadS, Q.hollow, .62), .8) + hw(H1.map((p) => [lerp(hc[0], p[0], .82), lerp(hc[1], p[1], .8) - .008]), Q.hollow, .72);
    if (f < 82) { const H2 = up(HOL(0).map((p) => [-p[0], p[1]])).map((p, i) => { const e = EYE2(f), c0 = .213, cN = (e[0][0] + e[4][0]) / 2, sc = (e[4][0] - e[0][0]) / .215; return [cN + (p[0] - c0) * sc, p[1]]; }), h2 = H2.reduce((a, p) => [a[0] + p[0] / 8, a[1] + p[1] / 8], [0, 0]); g += hw(H2, mix(Q.deadS, Q.hollow, .62), .8) + hw(H2.map((p) => [lerp(h2[0], p[0], .82), lerp(h2[1], p[1], .8) - .008]), Q.hollow, .72); }
    if (!small) g += VEIN.map(([q, ...L]) => ln(L.map(onFace), .72 * q, { col: M.vein, a: .05, b: .7, op: .95, hard: k < 330 })).join("");
    // cheek crease from the eye to the mouth, seen from the side and from behind
    if (f > 70) { const e = EYE(f), m = MOUTH(f); g += ln([[lerp(e[5][0], e[6][0], .4), e[5][1] + .05], [lerp(e[6][0], m[2][0], .4), lerp(e[6][1], m[0][1], .45)], [lerp(e[7][0], m[2][0], .7), lerp(e[7][1], m[0][1], .7)]], .5, { col: M.vein, op: sm(75, 110, f) * .9 }); }
    // eyes
    const eye = (L0, near, c, r) => { let L = up(L0); const mid = (L[0][1] + L[4][1]) / 2, ar = X.low; L = L.map((p, i) => { const u = i > 0 && i < 4, b = [0, .75, 1, .75, 0, .75, 1, .75][i]; const h = p[1] - lerp(L[0][1], L[4][1], [0, .25, .5, .75, 1, .75, .5, .25][i]); return [p[0], u ? p[1] - h * (1 - Math.min(1.4, X.op + ar * .35)) : p[1] - (h * ar * 1.1 + .022 * ar * b)]; }); const id = uid("e"), d = P(L), wx = Math.abs(L[4][0] - L[0][0]), R_ = .0138 * r * (1 + .15 * (1 - Math.min(1, X.op))), px = c[0] + sg * look[0] * wx * .24, py = c[1] + dy + look[1] * .03 * Math.min(1, X.op), ry = R_, rx = R_ * clamp(wx / .16, .35, 1), q = T([px, py]);
      return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${mix(E.white, E.milk, .5)}"/><g clip-path="url(#${id})">` + poly([...L.slice(0, 5), ...L.slice(0, 5).reverse().map((p) => [p[0], p[1] + .024])], mix(E.milk, Q.hollow, .45), .75) + `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1(rx * k * 1.85)}" ry="${f1(ry * k * 1.85)}" fill="none" stroke="${mix(E.milk, E.milkRing, .5)}" stroke-width="${f1(w * .22)}"/><ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1(rx * k)}" ry="${f1(ry * k)}" fill="${E.pupil}"/>` + "" + `</g>` + `<path d="${P(L.slice(4).concat([L[0]]), false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * .6)}" stroke-linecap="round"/>` + tap(TT(L.slice(0, 5)), w * 1.35, { a: .12, b: .12 }); };
    const pc = [PUP.x(f), PUP.y(f)]; g += eye(EYE(f), 1, pc, PUP.r(f)); if (f < 80) { const e = EYE2(f); g += eye(e, 0, [(e[0][0] + e[4][0]) / 2 - .002, -.046], .85); }
    if (nw > .03) g += tap(TT(DH.sample(up(N_, .8), 3)), w * 1.0 * nw, { a: .25, b: .05 }) + (f < 40 ? tap(TT([[-.045, -.06], [-.035, .03], [-.03, .1]].map((p) => [p[0] + .28 * sm(0, 45, f), p[1] + dy])), w * .5 * (1 - sm(15, 40, f)), { col: M.vein }) : "");
    // mouth: the smile line, blue-black lips; open: the dark, and water in it
    const m0 = MOUTH(f), mid = (m0[3][1] + (m0[0][1] + m0[6][1]) / 2) / 2, m = up(m0, .7).map((p, i) => [p[0], lerp(mid + dy * .7, p[1], X.sm) - (mute ? .01 * mute * Math.sin(t * 17 + i) : 0)]), lt_ = 1 - .72 * sm(40, 80, f) * sm(116, 95, f), bell = [0, .55, .9, 1, .9, .55, 0], lipU = m.map((p, i) => [p[0], p[1] - .011 * bell[i] - .012 * open * bell[i]]), lipL = m.map((p, i) => [p[0], p[1] + (.012 + .1 * open) * bell[i]]), lipLL = m.map((p, i) => [p[0], p[1] + (.012 + .024 * lt_ + .112 * open) * bell[i]]);
    g += poly([...lipU, ...lipLL.slice(1, 6).reverse()], M.dlip) + ln(lipLL.slice(1, 6).map((p) => [p[0], p[1] - .008]), .5, { col: mix(M.dlip, M.vein, .8), op: .9 });
    if (open > .04) g += poly([...m, ...lipL.slice(1, 6).reverse()], mix(E.ink, "#05060c", .5)); if (open > .1 && !buried) g += `<g opacity="${f1(clamp((open - .1) * 6) * 10) / 10}">` + teeth(m.slice(1, 6).map((p) => [p[0], p[1] - .004]), 6, .03 * Math.min(1, .5 + open), mix(Q.bone, Q.deadS, .25)) + "</g>";
    g += ln(m, 1.15, { a: .1, b: .1 }) + (f < 60 || f > 100 || true ? ln([[m[0][0] + .012, m[0][1] - .022], [m[0][0] - .004, m[0][1]], [m[0][0] + .002, m[0][1] + .016]], .7) : "") + (f < 50 ? ln([[m[6][0] - .012, m[6][1] - .022], [m[6][0] + .004, m[6][1]], [m[6][0] - .002, m[6][1] + .016]], .7) : "");
    s += (f < 30 ? "" : "") + `<use href="#${cF}p" fill="${Q.dead}"/><g clip-path="url(#${cF})">${g}</g>`;
    if (buried && f < 118) { const gr = GRIN(f), cr2 = DH.sample(gr, 4), mU = m; const od = .012 + .06 * open, id = uid("gt"); s += `<clipPath id="${id}"><path d="${P([...cr2.map((p) => [p[0], p[1] - .02]), ...cr2.slice().reverse().map((p) => [p[0], p[1] + .16])])}"/></clipPath>`; const shutX = lerp(-.085, .3, sm(.02, .4, open)); if (tries) s += `<clipPath id="${id}m"><path d="${P([[-.7, -.1, 1], [shutX, -.1, 1], [shutX, .8, 1], [-.7, .8, 1]])}"/></clipPath><g clip-path="url(#${id}m)">`;   /* lips shut: teeth only where the cheek is gone */ s += poly([...cr2.slice(0, 11).map((p) => [p[0], p[1] - .004]), ...cr2.slice(0, 11).reverse().map((p, i) => [p[0], p[1] + (.03 + od) * Math.min(1, (10 - i) / 3)])], mix(E.ink, "#05060c", .4)) + teeth(DH.sample(gr, 4).slice(1, 13), 6, .052, Q.bone); if (tries) s += "</g>"; }
    s += `<use href="#${cF}p" fill="none" stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linejoin="round" opacity="${faceIn < 1 ? f1(sm(0, .15, faceIn) * 10) / 10 : 1}"/>`;
    // frost on the brows and lashes: a dark comb under a white one
    const frost = (L, n, up_, sd) => { const B0 = L.map((p) => [p[0], p[1] - up_ + dy]), C = DH.even(B0, n * 2, 6), q = clamp(C.len / .2), g_ = lerp(.35, 1, q); if (q < .1) return ""; const side = (sg_, hh) => C.map((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(n * 2, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], end = Math.sin(Math.PI * clamp((i + 1.2) / (2 * n + 2))) ** .5, v = (i % 2 ? hh * (.4 + 1.05 * hash(sd + i * 3.1 + sg_)) : .007) * g_ * end * sg_, lean = i % 2 ? .012 * (hash(sd + i * 2.3) - .35) : 0; return T([p[0] + m[0] * v + (b[0] - a[0]) / l * lean, p[1] + m[1] * v + (b[1] - a[1]) / l * lean]); });
      return `<path d="M${[...side(1, .034), ...side(-1, .021).reverse()].map((p) => p.map(f1).join(" ")).join("L")}Z" fill="${E.white}" stroke="${mix(M.vein, E.ink, .45)}" stroke-width="${f1(w * .7)}" stroke-linejoin="round" paint-order="stroke"/>` + (fine ? tap(TT(B0), w * .3, { col: E.moonRim, op: .8 }) : ""); };
    const nT = small ? 6 : k < 330 ? 14 : 18; s += "<g>" + frost(BROW(f), nT, X.bn, 3) + (f < 78 ? frost(BROW2(f), Math.max(4, Math.round(nT * clamp((BROW2(f)[3][0] - BROW2(f)[0][0]) / .26, .3, 1))), X.bf, 9) : "") + "</g>";
  }

  // ---------- hair over it, its shadow first
  if (HFr) { s += HFr.def + `<g clip-path="url(#${cS})" opacity=".34"><use href="#${HFr.id}" x="${f1(k * .012)}" y="${f1(k * .026)}" fill="${mix(Q.boneX, Q.hollow, .4)}"/></g>` + (f < 178 ? `<g clip-path="url(#${cF})" opacity=".42"><use href="#${HFr.id}" x="${f1(k * .012)}" y="${f1(k * .024)}" fill="${Q.hollow}"/></g>` : ""); }
  s += `<path d="${P(CAP)}" fill="${Q.wet}" stroke="${E.ink}" stroke-width="${f1(w * .8)}"/>` + (HFr ? HFr.svg : "");
  s += snails;
  if (buried) s += frozen(f, cx, R, T, k, w, small);

  // ---------- hat
  if (o.hat) { const p = T([0, -.35]), hs = 1.7 * k, hr = roll + 2.2 * wind * Math.sin(t * 7.3) - 1.5 * wind, hc = Math.cos(hr * D), hn = Math.sin(hr * D), rim = (a) => { const X_ = Math.cos(a * D) * hs / 2, Y_ = Math.sin(a * D) * hs * .053 + hs * .04; return [p[0] + X_ * hc - Y_ * hn, p[1] + X_ * hn + Y_ * hc]; };
    s += [[176, 158, 142], [36, 20, 4]].map((L, i) => WA.icicles(L.map(rim), { k, seed: 5 + i * 3, len: .15, every: .085 })).join("") + PR.hat(p[0], p[1], hs, { front: f < 60, rot: hr, tilt: 9 + pitch * .4 + 2.5 * wind * Math.sin(t * 5.1), t, seed: 5, drip: 3 }); }

  // ---------- water, always
  const st = { t, k, seed: seed + 3, dry, wind: Math.sign(wind) * -5 * aw * lerp(1, .12, sm(95, 118, f)) }, wb = ws < 0 && f > 40 && f < 118 ? aw : 0, G = (a) => (p) => { const c = T(a); return [c[0] + sg * (p[0] - a[0]) * S * k, c[1] + (p[1] - a[1]) * S * k]; };
  const holeOut = (dx, w_, L, sd) => { const a = [hf.x + dx * hf.rx, hf.y + hf.ry * .72], b0 = [a[0] + .0, a[1] + hf.ry * .45], down = (u) => [b0[0] + sg * 0, b0[1] + L * u], blow = (u) => [hf.x - hf.rx * .5 - (L * 1.25 + .1 * dx) * u, hf.y + hf.ry * .62 + .11 * (dx + .28) - .32 * u - .28 * u * u + .14 * dx * u + .025 * Math.sin(t * 9 + sd - u * 4) * u], p = (u) => { const A = down(u), B = blow(u); return [lerp(A[0], B[0], wb), lerp(A[1], B[1], wb)]; }; return { pts: [a, lerpP(a, p(0), .8), p(.34), p(.68), p(1)].map(G(a)), w: w_, seed: sd, dur: 1.15 + .3 * hash(sd), beads: 2 }; };
  if (skullOn && hf.rx > .05) { const vis = clamp((hf.rx - .05) / .05), way = (dx, L) => (u) => { const A = [hf.x + dx * hf.rx, hf.y + hf.ry * .62 + L * u], B = [hf.x + hf.rx * (dx * (1 - u) - .4 * u) - L * 1.5 * u, hf.y + hf.ry * .66 + .11 * (dx + .3) - .2 * u - .2 * u * u]; return lerpP(A, B, wb); };
    if (vis > .2) s += WA.runWater([holeOut(-.28, .85 * vis, .5, 11), holeOut(.04, 1.2 * vis, .66, 12), holeOut(.36, .8 * vis, .4, 13)], { ...st, line: .95 });
    const tg = [[-.34, .17, .017], [.02, .3, .024], [.36, .22, .015]].map(([dx, L, r], i) => { const g = way(dx, L * (1 - dry) * (1 + .1 * Math.sin(t * 5 + i * 2))), C = [0, .15, .4, .7, 1].map((u) => g(u)); return DH.tubePts(DH.sample(C.map(G(C[0])), 3), (u) => k * r * vis * (u < .2 ? 1.35 - 1.8 * u : u < .75 ? .99 - .55 * (u - .2) : .69 + .5 * Math.sin(Math.PI * (u - .75) / .5)) * (1 - .5 * dry), undefined, { tip: true }); });
    if (dry < .95) s += DH.uni(tg, M.run, { k, w: w * .5, sh: [0, 0], inside: [[-.37, .14], [-.02, .24], [.34, .17]].map(([dx, L]) => { const g = way(dx, L); return tap([g(.05), g(.5), g(1)].map(G(g(0))), k * .009, { col: M.runL }); }).join("") + [[.08, .2]].map(([dx, L]) => { const g = way(dx, L); return tap([g(0), g(.5), g(1)].map(G(g(0))), k * .008, { col: mix(M.run, M.deep, .5) }); }).join("") }); }
  if (f < 140 && !o.noMouth && !tries) { const m = MOUTH(f), i = f < 30 ? 1 : 2, pr = f > 30 ? sm(30, 88, f) : 0, a = [lerp(m[i][0], m[Math.min(6, i + 1)][0], pr * .4), lerp(m[i][1], m[i][1], .5) + .02], chin = F0[f > 60 ? 13 : 13], q = f > 70 ? [lerp(a[0], F0[12][0], .35), F0[12][1] - .0] : [a[0] + .02 * (f < 30 ? 1 : 0), .5 - Math.abs(a[0] + .02) * .55]; const L = [a, [a[0] + .006, lerp(a[1], q[1], .45)], q, null].map((p, i, A) => (p ? T(p) : [T(q)[0], T(q)[1] + .1 * k])); s += WA.runWater([{ pts: L, w: .72, seed: 21, dur: 2.1 }], { ...st, wind: st.wind * .3 }); }
  if (tries || mute > .02) for (const q of tries ? tries.w : [{ i: 1, amt: Math.max(.3, mute), to: 1, from: 0 }]) s += pour(MOUTH(f).map((p) => [p[0], lerp((MOUTH(f)[3][1] + .24) / 2, p[1], X.sm) + .02]), q, T, G, k, t, w, open);
  if (!small && !tries) { const pick = [40, 43, 63].map((sd) => HAIR.find((h) => h.sd === sd)); if (aw > .3 || buried) s += WA.drips(pick.map((h, i) => ({ ...xy(T(strand(h).P.at(-1))), seed: h.sd * 1.7, every: 1.6 + .5 * hash(h.sd), size: .8 })), st); }
  const at = { crown: T([cx, -.54]), chin: T([(F0[12][0] + F0[13][0]) / 2, F0[12][1]]), mouth: T(MOUTH(f)[3]), nape: T([cx - R * .5 * sm(20, 90, f), .33]), neckTop: T([num({ 0: 0, 88: -.0, 180: 0 })(f), .33]), hole: T([hf.x, hf.y]) }, e1 = T(PC(EYE(f))), e2 = f < 80 ? T(PC(EYE2(f))) : e1; at.eyeL = sg > 0 ? e1 : e2; at.eyeR = sg > 0 ? e2 : e1;
  logHead({ owner: o.owner ?? "deacon", head: [x, y], rot: roll, headH: k, headW: .95 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: T([-OX, .8]), k: 1, view: f < 60 ? "front" : f < 110 ? "side" : "back", hidden: true });
  return { back: `<g>${back}</g>`, front: `<g>${s}</g>`, at };
}
const lerpP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], xy = (p) => ({ x: p[0], y: p[1] }), PC = (L) => L.reduce((a, p) => [a[0] + p[0] / L.length, a[1] + p[1] / L.length], [0, 0]);

// a river snail: round shell, one spiral
export function snail(c, r, sd, w, flat = 1, rot = 0) {
  const id = uid("n"), base = mix(M.gold, M.goldD, .25), sp = Array.from({ length: 15 }, (_, i) => { const a = i / 14 * TAU * 2.1 + sd, q = r * .72 * (1 - i / 15.5); return [Math.cos(a) * q, Math.sin(a) * q]; }), B = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, q = r * (1 + .07 * (hash(sd * 3 + i) - .5)); return [Math.cos(a) * q, Math.sin(a) * q]; });
  return `<g transform="translate(${f1(c[0])},${f1(c[1])}) rotate(${f1(rot)}) scale(${f1(flat * 100) / 100},1)"><path d="${DH.path(B)}" fill="${M.goldD}" stroke="${E.ink}" stroke-width="${f1(w * .9)}"/><path d="${DH.path(B.map(([a, b]) => [a * .82 - r * .1, b * .82 - r * .1]))}" fill="${base}"/><path d="${DH.path(sp, false)}" fill="none" stroke="${mix(M.goldD, E.ink, .6)}" stroke-width="${f1(w * .5)}" stroke-linecap="round"/><path d="M${f1(-r * .55)} ${f1(-r * .35)}Q${f1(-r * .3)} ${f1(-r * .72)} ${f1(r * .1)} ${f1(-r * .7)}" fill="none" stroke="${mix(M.gold, E.white, .45)}" stroke-width="${f1(w * .45)}" stroke-linecap="round"/></g>`;
}
// river water out of the mouth (18): one tongue over the lip and down the chin. q = { i, amt 0..1 how much, to 0..1 how far its head has fallen, from 0..1 how far its end has left the lip }
function pour(m, q, T0, G, k, t, w, open) {
  const u = q.amt, c0 = lerp(lerp(m[2][0], m[4][0], .3), (m[2][0] + m[4][0]) / 2, sm(.3, .9, u)), my = (m[3][1] + m[2][1]) / 2, h0 = Math.abs(m[4][0] - m[2][0]) / 2 * lerp(.2, .86, sm(.2, 1, u)), y1 = my + .035 + .07 * open, len = .16 + 1.2 * u, N = 8, T = G([c0, y1 - .03]);
  const wv = (s, p) => .012 * Math.sin(t * 13 - s * 7 + p) * (.4 + s), a = q.from, b = Math.max(a + .02, q.to), wl = (s) => { const v = (s - a) / (b - a); return h0 * lerp(1, .5 + .25 * u, sm(0, .4, s)) * (1 + .5 * Math.sin(Math.PI * clamp((v - .7) / .42)) * (1 - .4 * u)) * (a > 0 ? sm(-.05, .3, v) : 1) * (v > .9 ? .8 : 1); }, L = [], R = [];
  for (let i = 0; i <= N; i++) { const s = lerp(a, b, i / N); L.push([c0 - wl(s) + wv(s, 0), y1 + len * s]); R.push([c0 + wl(s) + wv(s, 2), y1 + len * s * (1 - .05 * u * Math.sin(t * 5))]); }
  const top = a > 0 ? [[c0 + wv(a, 1), y1 + len * a - .03]] : [[c0 - h0, y1 - .035], [c0, y1 - .028], [c0 + h0, y1 - .035]], P = [...top, ...R.slice(1), [c0 + wv(b, 1), y1 + len * b + .025 + .05 * u], ...L.slice(1).reverse()].map(T);
  const g = (s, v) => { const z = lerp(a, b, clamp(s)); return T([c0 + wl(z) * v + wv(z, 1), y1 + len * z]); };
  return `<path d="${DH.path(P)}" fill="${M.run}" stroke="${E.ink}" stroke-width="${f1(w * .6)}" stroke-linejoin="round"/>` + (u < .5 ? [[-.25, 0]] : [[-.5, 0], [.1, 1], [.52, 2]]).map(([v, p], i) => { const s0 = (t * 1.5 + i * .37) % 1; return tap([g(s0 * .7, v), g(s0 * .7 + .12, v), g(s0 * .7 + .26, v)], k * lerp(.01, .02, u), { col: M.runL, a: .3, b: .4 }) + (u > .5 ? tap([g(.04, v + .2), g(.4, v + .2), g(.92, v + .2)], k * .008, { col: mix(M.run, M.deep, .55), a: .3, b: .5 }) : ""); }).join("")
    + (b > .55 && u > .5 ? WA.runWater([-.8, .85].map((v, i) => ({ pts: [0, .3, .7, 1].map((s) => T([c0 + v * h0 * (1 + .25 * s) + wv(s, i), y1 + .02 + (len * .8 + .15) * s])), w: .9 * u, seed: 31 + i, dur: .7 })), { t, k, seed: 5, line: .9 }) : "");
}
// buried: frozen earth and snow on the crown
function frozen(f, cx, R, T, k, w, small) {
  const L = Array.from({ length: small ? 12 : 32 }, (_, i) => { const h = hash(i * 4.7 + 2), a = (i * 137.5) % 360 - 180, m = radius(a, f), v = .16 + .72 * hash(i * 2.9 + 1), [r, yy] = shell(v * .62); return { x: cx + m.x / HR(f) * R * r * 1.02, y: yy - .015, r: .023 + .03 * h, z: m.z, i }; }).filter((q) => q.z > -.12).sort((a, b) => a.i - b.i), e = mix(M.earthL, M.goldD, .65), eD = mix(M.earthD, M.goldD, .3);
  const blob = (q, s, dx, dy, sd, n = 8) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, r = q.r * s * (.78 + .5 * hash(sd + i * 1.9 + q.i * 7)); return [q.x + dx + Math.cos(a) * r * 1.2, q.y + dy + Math.sin(a) * r * .85]; }), d = (g) => L.map(g).join("");
  return `<path d="${d((q) => DH.path(blob(q, 1, 0, .012, 1).map(T)))}" fill="${e}" stroke="${E.ink}" stroke-width="${f1(w * .75)}"/><path d="${d((q) => DH.path(blob(q, .55, .012, .03, 5, 6).map(T)))}" fill="${eD}" opacity=".7"/><path d="${d((q) => (q.i % 4 ? DH.path(blob(q, .95, -.006, -.02, 3).map(T)) : ""))}" fill="${M.snow}" stroke="${E.ink}" stroke-width="${f1(w * .4)}"/><path d="${d((q) => (q.i % 4 ? DH.path(blob(q, .62, -.01, -.03, 6, 6).map(T)) : ""))}" fill="${M.snowL}"/>`;
}
