// One drop, one coin (Toyol): MAMA'S HEAD (B1, 23 Dec 2026). About 30, soft round face, loose low bun, one strand out, a mole under her LEFT eye. Truth: cast-v1.jpg, crop-mom-heads.jpg.
// ============================== USAGE ==============================
//   import { mamaHead, mamaSkin, MAMA_EXPR, blinkAt } from "./ty-mama-head.mjs";      TY.resetIds(); TY.mood(..) first in every frame
//   mamaHead({ x, y (head centre), k (px crown to chin), yaw (+ faces screen right; -180..180, every angle works), pitch (+ down), roll (+ clockwise), expr, look: [lx, ly], talk 0..1, blink 0..1, t, seed, past, rim: { side, col, a },
//       state 0 healthy | 1 paler, rings under the eyes | 2 grey and thin, still 30 (anything between blends),
//       lying: true   on a pillow: hair spreads on it, the strand falls to the pillow (yaw about 0 = seen from above; yaw 90 + roll -90 = in profile on her back, face up, crown left),
//       press -1 | 1  the cheek on that SCREEN side is pressed into the pillow,   strand 0..1 (1),   tear 0..1 (eyes fill, no stream),   owner "mom" })
//     -> { back (bun or spread hair: BEFORE the body), front (head: AFTER the body), at: { crown, chin, mouth, eyeL, eyeR, ear, neckTop, nape, cheek } }
//   expr = a name, { name, ...numbers }, or { from, to, u } (no pop between any two):
//     warm (default)  calmEyesOpen (4: awake all along, sad and calm)  hush (4: the same, lips ready for the finger)  laugh  kindLie (mouth smiles, eyes do not)  weak  firm ("No more.")  asleep  shutTight (34: NOT asleep, lids pressed)
//     cough  scrape (27, hungry)  secret (32, the corner of a smile)  lookAway (33: eyes go to the side she turns to; give look too)  sadSmile
//   mamaSkin(state) -> { f, s, l, blush, lip } = her skin for hands, neck and feet.      blinkAt(t, seed) -> 0..1 uneven blinks.
//   Weight: 20 KB (lying 35 KB). Pure functions of (t, numbers).
import * as TY from "../../legend-toy-look.mjs";
import { logHead } from "../../limbs.mjs";
import { chain } from "../stock/life.mjs";
import { path, sample } from "./kun-hands.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = TY, D = Math.PI / 180;
const hairNow = () => mix(M.hair, E.ink, .45);
export const R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------- drawing tools (screen px); a point [x, y, 1] = a cut corner
export const LW = (k) => (k < 300 ? Math.max(3.5, .021 * k) : 6.3 + (k - 300) * .008);
export const fillP = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const line = (d, w, c = E.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const inkP = (d, w, c = E.ink) => { const i = uid("i"), o = R1(w * .2); return `<g fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"><path id="${i}" d="${d}"/><use href="#${i}" x="${o}" y="${o}"/></g>`; };
export function brushD(P, ws) {
  const N = P.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.4, ws[i]) / 2, e = i === 0 || i === N - 1 ? 1 : 0; A.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w, e]); B.push([P[i][0] + dy / l * w, P[i][1] - dx / l * w, e]); }
  return path(A.concat(B.reverse()));
}
export const brush = (P, ws, col = E.ink, op = 1) => fillP(brushD(P, ws), col, op);
export const stroke = (P, w, col = E.ink, op = 1) => brush(P, P.map((_, i) => w * (.18 + .82 * Math.sin(Math.PI * clamp((i + .55) / P.length)))), col, op);   // thin - thick - thin
export const blob = (cx, cy, rx, ry, seed, amp = .06, N = 10) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
export const clipped = (d, inside) => { const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inside}</g>`; };

export function mamaSkin(state = 0) {
  const a = clamp(state), b = clamp(state - 1) * .8, f3 = (p, q, r) => mix(mix(p, q, a), r, b);
  return { f: f3(M.skin, M.pale, M.grey), s: f3(M.skinS, M.paleS, M.greyS), l: f3(M.skinL, mix(M.pale, "#ffffff", .22), mix(M.grey, "#ffffff", .18)), blush: f3(M.blush, mix(M.blush, M.pale, .45), mix(M.blush, M.grey, .75)), lip: f3(M.lip2, mix(M.lip2, M.pale, .3), mix(M.lip2, M.greyS, .6)) };
}

// ---------- the key drawings (hh; origin = head centre, crown -.5, chin .5; facing screen right), typed off crop-mom-heads.jpg
const YAWS = [0, 32, 58, 85, 118, 150, 180];
const K = {
  // 0 parting* 1 2 hairline far 3 far temple* 4 forehead 5 bridge 6 cheek / nose tip 7 8 9 lip, lower cheek 10 chin front 11 chin 12 13 jaw 14 under the ear* 15 temple near 16 17 hairline near
  skin: [
    [[0, -.335], [.115, -.3], [.21, -.2], [.292, -.07], [.316, .02], [.324, .1], [.32, .18], [.302, .255], [.272, .325], [.226, .39], [.118, .472], [0, .5], [-.118, .472], [-.226, .39], [-.32, .18], [-.292, -.07], [-.21, -.2], [-.115, -.3]],
    [[.125, -.33], [.215, -.285], [.285, -.2], [.323, -.09], [.327, 0], [.34, .08], [.345, .16], [.332, .24], [.306, .314], [.268, .378], [.175, .464], [.055, .5], [-.085, .47], [-.2, .388], [-.292, .19], [-.255, -.05], [-.15, -.195], [-.01, -.295]],
    [[.2, -.345], [.255, -.3], [.297, -.23], [.322, -.14], [.326, -.05], [.324, .03], [.36, .115], [.372, .19], [.364, .265], [.34, .34], [.285, .435], [.165, .495], [.035, .47], [-.085, .396], [-.185, .22], [-.13, -.01], [-.02, -.16], [.1, -.28]],
    [[.24, -.34], [.278, -.3], [.312, -.24], [.338, -.165], [.346, -.08], [.33, .015], [.416, .158], [.37, .204], [.386, .264], [.366, .324], [.333, .437], [.235, .495], [.12, .462], [.025, .392], [-.05, .24], [0, .02], [.09, -.13], [.175, -.265]],
    [[.26, -.33], [.288, -.29], [.316, -.23], [.337, -.15], [.345, -.07], [.342, .01], [.38, .1], [.391, .17], [.388, .24], [.376, .315], [.333, .42], [.25, .487], [.16, .465], [.105, .41], [.05, .29], [.11, .12], [.155, -.02], [.205, -.2]],
    [[.3, -.27], [.318, -.24], [.342, -.19], [.366, -.12], [.384, -.05], [.394, .02], [.4, .09], [.4, .16], [.39, .23], [.37, .3], [.318, .385], [.255, .43], [.205, .445], [.15, .43], [.075, .31], [.165, .19], [.235, .03], [.268, -.14]],
    [[.37, -.2], [.375, -.17], [.38, -.13], [.385, -.08], [.39, -.02], [.39, .03], [.39, .08], [.38, .14], [.37, .19], [.36, .23], [.35, .26], [.34, .27], [.335, .26], [.34, .22], [.35, .15], [.37, .05], [.37, -.05], [.365, -.13]]],
  cap: [
    [[0, -.494], [.17, -.488], [.325, -.39], [.412, -.225], [.436, -.04], [.392, .13], [0, .36], [-.392, .13], [-.436, -.04], [-.412, -.225], [-.325, -.39], [-.17, -.488]],
    [[.05, -.494], [.19, -.478], [.31, -.39], [.37, -.25], [.366, -.06], [.3, .12], [0, .36], [-.34, .3], [-.462, .11], [-.484, -.115], [-.41, -.33], [-.2, -.472]],
    [[.05, -.5], [.18, -.478], [.29, -.395], [.342, -.265], [.28, -.04], [.18, .12], [0, .34], [-.29, .39], [-.485, .2], [-.535, -.06], [-.46, -.315], [-.23, -.48]],
    [[0, -.508], [.15, -.485], [.272, -.405], [.344, -.275], [.25, -.02], [.08, .18], [-.1, .34], [-.32, .37], [-.5, .2], [-.548, -.05], [-.485, -.31], [-.26, -.475]],
    [[-.04, -.508], [.12, -.485], [.26, -.4], [.345, -.25], [.3, 0], [.14, .28], [-.06, .42], [-.28, .43], [-.47, .27], [-.535, 0], [-.485, -.28], [-.28, -.47]],
    [[-.04, -.505], [.14, -.48], [.28, -.385], [.365, -.2], [.355, .04], [.21, .3], [.02, .44], [-.2, .45], [-.4, .3], [-.49, .04], [-.46, -.25], [-.28, -.455]],
    [[0, -.505], [.17, -.485], [.325, -.385], [.425, -.18], [.415, .06], [.29, .31], [0, .46], [-.29, .31], [-.415, .06], [-.425, -.18], [-.325, -.385], [-.17, -.485]]],
  // cx cy w h, profile 0..1
  eyeN: [[-.163, .05, .182, .106, 0], [-.055, .05, .186, .108, 0], [.1, .042, .174, .108, .2], [.236, .04, .108, .108, 1], [.318, .02, .08, .1, 1], [.392, 0, .06, .1, 1], [.4, 0, .02, .1, 1]],
  eyeF: [[.163, .05, .182, .106, 0], [.224, .05, .148, .106, 0], [.302, .037, .08, .102, .3], [.37, .03, .02, .09, 1], [.4, .02, .01, .1, 1], [.4, .02, .01, .1, 1], [.4, .02, .01, .1, 1]],
  // the wing near, the tip, the wing far, up the bridge
  nose: [[[-.05, .206], [-.03, .232], [0, .24], [.03, .232], [.05, .206]], [[.066, .212], [.096, .236], [.15, .224], [.156, .172], [.12, .075]], [[.222, .2], [.252, .222], [.315, .205], [.322, .15], [.286, .065]], [[.318, .192], [.336, .214], [.372, .206], [.385, .19], [.386, .176]], [[.37, .16], [.372, .15], [.376, .14], [.378, .13], [.38, .12]], [[.4, .13], [.4, .12], [.4, .12], [.4, .11], [.4, .1]], [[.4, .13], [.4, .12], [.4, .12], [.4, .11], [.4, .1]]],
  mouth: [[0, .338, .108, .108], [.112, .338, .106, .08], [.27, .325, .086, .046], [.346, .3, .074, .012], [.38, .285, .04, .016], [.4, .2, .01, .01], [.4, .2, .01, .01]],
  ear: [[-.362, .115, .98], [-.318, .118, 1.02], [-.2, .125, 1.02], [-.055, .12, 1.02], [.085, .14, .95], [.115, .24, .75], [.3, .1, .6]],
  earF: [[.362, .115, .98], [.342, .1, .6], [.29, .1, .3], [.2, .1, .3], [.1, .1, .3], [0, .1, .3], [-.3, .1, .6]],
  blN: [[-.205, .2], [-.14, .21], [.05, .205], [.2, .195], [.27, .16], [.36, .14], [.4, .1]], blF: [[.205, .2], [.262, .2], [.34, .19], [.4, .2], [.4, .2], [.4, .2], [.4, .1]],
  neck: [[0, .4], [-.04, .4], [-.07, .39], [-.1, .38], [-.03, .38], [.03, .37], [0, .36]],
  nape: [[0, .26], [-.13, .28], [-.24, .3], [-.36, .29], [-.27, .39], [-.12, .41], [0, .41]],
  // the loose strand: temple, cheek, jaw, tip. N = on the near side (she faces screen left), F = on the far side (outside the cheek)
  strN: [[[-.14, -.3], [-.245, -.13], [-.325, .06], [-.34, .29], [-.37, .54]], [[-.02, -.3], [-.145, -.15], [-.235, .06], [-.25, .3], [-.285, .55]], [[.1, -.29], [-.02, -.13], [-.125, .06], [-.138, .3], [-.175, .55]], [[.17, -.27], [.09, -.12], [-.005, .06], [-.018, .29], [-.05, .54]]],
  // loosened hair on a pillow: seen from above, and in profile (it falls from the back of the head)
  fan: { locks: [[[-.04, -.4], [-.42, -.42], [-.68, -.18], [-.78, .14], .22], [[.1, -.4], [.42, -.38], [.62, -.16], [.68, .06], .2], [[-.2, -.34], [-.52, -.24], [-.66, .06], [-.62, .4], .25], [[.24, -.3], [.47, -.18], [.55, .04], [.54, .28], .2], [[-.28, -.16], [-.5, .06], [-.55, .34], [-.4, .66], .24], [[-.26, .06], [-.4, .24], [-.42, .5], [-.24, .74], .18]],
    wisp: [[[-.72, .06], [-.86, .2], [-.86, .38]], [[.66, .08], [.76, .2], [.74, .36]], [[-.36, -.46], [-.6, -.56], [-.78, -.46]]] },
  behind: { locks: [[[-.1, -.38], [-.46, -.42], [-.72, -.2], [-.84, .08], .22], [[-.24, -.26], [-.56, -.24], [-.74, .06], [-.72, .4], .26], [[-.3, -.04], [-.56, .06], [-.64, .34], [-.5, .66], .25], [[-.28, .1], [-.44, .24], [-.48, .46], [-.36, .7], .2]],
    wisp: [[[-.76, .06], [-.9, .2], [-.9, .38]], [[-.36, -.44], [-.6, -.56], [-.78, -.46]]] },
  fall: { out: [[-.28, -.4], [-.42, -.5], [-.52, -.64], [-.56, -.84, 1], [-.64, -.68], [-.72, -.6], [-.76, -.42], [-.71, -.2], [-.73, 0], [-.7, .2], [-.74, .4], [-.7, .62, 1], [-.6, .5], [-.55, .62], [-.5, .74, 1], [-.44, .52], [-.34, .36], [-.2, .2]],
    flow: [[[-.36, -.3], [-.5, -.42], [-.58, -.58], [-.58, -.74]], [[-.42, -.14], [-.58, -.22], [-.66, -.38], [-.68, -.54]], [[-.44, .04], [-.58, .02], [-.66, -.08], [-.7, -.22]], [[-.42, .16], [-.56, .22], [-.64, .36], [-.68, .52]], [[-.32, .28], [-.42, .38], [-.5, .5], [-.5, .66]]],
    wisp: [[[-.62, -.62], [-.7, -.8], [-.66, -.94]], [[-.56, .5], [-.6, .7], [-.56, .82]]] },
  strF: [[[.14, -.3], [.245, -.13], [.325, .06], [.34, .29], [.37, .54]], [[.235, -.285], [.31, -.14], [.365, .03], [.374, .24], [.415, .48]], [[.29, -.24], [.33, -.12], [.35, .03], [.328, .22], [.38, .44]], [[.3, -.2], [.32, -.1], [.32, .03], [.288, .2], [.35, .38]]],
};
export const keyed = (T, a) => { let i = 0; const n = T.length; while (i < n - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); const L = (p, q) => Array.isArray(p) ? p.map((v, j) => L(v, q[j])) : lerp(p, q, u); return L(T[i], T[i + 1]); };

// ---------- expressions. open upper lid, low lower lid up, shut 0..1 + arc (1 smiling arc, -1 hanging arc), sq lids pressed, bi / bo / ba brow inner / outer / arch (+ up), kn brows together, ms corners up (msR = more on her left corner), mo mouth open, mr round, mw width, my down, press, bl blush, iris size, lx / ly look added, wet
export const B0 = { open: 1, low: 0, shut: 0, arc: 0, sq: 0, bi: 0, bo: 0, ba: 0, kn: 0, ms: .15, msR: 0, mo: 0, mr: 0, mw: .85, my: 0, press: 0, bl: 1, iris: 1, lx: 0, ly: 0, wet: 0 };
export const MAMA_EXPR = {
  warm: { open: .94, low: .1, bi: .008, ms: .82, mw: 1, bl: 1.15 },
  calmEyesOpen: { open: .9, bi: .026, bo: -.008, ms: .02, mw: .8, bl: .8, iris: .98 },
  hush: { open: .94, bi: .03, bo: -.006, ms: .1, mw: .62, mo: .012, mr: .8, bl: .85 },
  laugh: { open: .5, low: .5, shut: .82, arc: 1, bi: .024, bo: .008, ms: 1, mo: .12, mw: 1.3, my: -.022, bl: 1.4 },
  kindLie: { open: .86, low: -.02, bi: .046, bo: -.014, ms: .78, mw: .92, bl: .75, ly: .1 },
  sadSmile: { open: .8, low: .1, bi: .042, bo: -.016, ms: .6, mw: .88, wet: .6 },
  weak: { open: .6, low: .04, bi: .04, bo: -.022, ms: -.2, mw: .74, mo: .012, mr: .3, bl: .6, ly: .15 },
  firm: { open: .96, low: .1, bi: -.012, bo: .004, kn: .01, ms: -.12, mw: .82, press: .6, bl: .8 },
  asleep: { open: .7, shut: 1, arc: -.45, bi: .012, bo: -.004, ms: .12, mw: .72, mo: .006, mr: .4, bl: .9 },
  shutTight: { open: .7, shut: 1, arc: -.1, sq: 1, bi: .012, bo: -.012, kn: .02, ms: -.4, mw: .72, press: 1, bl: .7 },
  cough: { open: .6, shut: 1, arc: -.05, sq: .7, bi: .03, bo: -.02, kn: .014, ms: -.2, mo: .07, mr: .8, mw: .7, bl: 1 },
  scrape: { open: .7, low: .06, bi: .04, bo: -.016, ms: -.1, mo: .026, mr: .7, mw: .6, ly: .7, bl: .55 },
  secret: { open: .88, low: .14, bi: .02, bo: .004, ms: .42, msR: .7, mw: .84, bl: 1.2 },
  lookAway: { open: .8, low: .12, bi: .034, bo: -.008, ms: .5, mw: .82, lx: .8, ly: .3 },
};
export function expression(e, def = "warm") {
  const one = (q) => { if (q == null) return { ...B0, ...MAMA_EXPR[def] }; if (typeof q === "string") { if (!MAMA_EXPR[q]) throw new Error(`ty-mama: no expr "${q}" (have ${Object.keys(MAMA_EXPR).join(", ")})`); return { ...B0, ...MAMA_EXPR[q] }; } if (q.from !== undefined) { const a = one(q.from), b = one(q.to), u = clamp(q.u ?? 0), o = {}; for (const f of Object.keys(B0)) o[f] = lerp(a[f], b[f], u); return o; } const { name, ...r } = q; return { ...B0, ...(name || Object.keys(r).length < 6 ? MAMA_EXPR[name ?? def] : {}), ...r }; };
  return one(e);
}
// uneven seeded blinks, 7 f each
export function blinkAt(t, seed = 1) { const S = 3.3, i = Math.floor(t / S); let v = 0; for (const j of [i - 1, i]) { const u = (t - (j + .1 + .75 * hash(seed * 3.1 + j * 7.7)) * S) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); } return v; }

// one lock of hair: ink, colour, one combed light
const lock = (P, w, k, { tip = .06, sheen = .5, lw = LW(k) } = {}) => { const HAIR = hairNow(), C = sample(P, 4), n = C.length - 1, W = C.map((_, i) => { const u = i / n; return w * k * (u < .25 ? lerp(.75, 1, u * 4) : lerp(1, tip, ((u - .25) / .75) ** 1.5)); }); return { ink: brush(C, W.map((v, i) => v + lw * 1.7 * (1 - .8 * (i / n) ** 3)), M.hairS), fill: brush(C, W, HAIR) + (sheen ? stroke(C.slice(Math.floor(n * .12), Math.ceil(n * .7)).map(([x, y]) => [x - w * k * .14, y - w * k * .12]), w * k * .2, M.sheen, sheen) : "") }; };

export function mamaHead(o = {}) {
  const HAIR = hairNow();
  const k = o.k ?? 240, t = o.t ?? 0, seed = o.seed ?? 4, X = expression(o.expr), roll = o.roll ?? 0, pitch = o.pitch ?? 0, state = o.state ?? 0, SK = mamaSkin(state), lying = !!o.lying;
  const yaw = (((o.yaw ?? 0) % 360) + 540) % 360 - 180, s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), cr = Math.cos(roll * D), sr = Math.sin(roll * D), sp = Math.sin(pitch * D), front = Math.cos(a * D), thin = clamp(state - 1), drawn = clamp(state);
  const P = ([x, y, c], z = 0) => { const yy = y + sp * z * .9, xx = x * s, q = [o.x + (xx * cr - yy * sr) * k, o.y + (xx * sr + yy * cr) * k]; if (c) q.push(1); return q; };
  const zf = ([, y]) => .38 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.4 + .6 * Math.max(0, front)) + .03, Pf = (p) => P(p, zf(p));
  const g = (n) => keyed(K[n], a), lw = LW(k), li = Math.max(1.8, lw * .55), at = {}, rim = o.rim, prs = (o.press ?? 0) * s;
  // ---- the bun: a 3D place at the nape, a little to the side, so it shows on both sides ----
  const vel = o.past ? ((q) => { const p = o.past(q), p0 = o.past(q - 1 / 15); return clamp((p.x - p0.x) / k * 3, -1, 1); }) : () => 0;
  const px = lerp(-.21, .04, sm(4, -24, yaw)) + (yaw < -100 ? lerp(0, -.25, sm(-100, -165, yaw)) : 0), sn = Math.sin(yaw * D), cs = Math.cos(yaw * D), bz = -.42, bx = (px * cs + bz * sn) * s, by = .375 - .03 * sm(60, 120, a), sway = .012 * Math.sin(t * 1.3 + seed) - .03 * vel(t - .12), lag = sway * s;
  const bun = (cx, cy, r) => {
    const q = (x, y) => P([cx + x * r + lag, cy + y * r], -.3), out = path([[0, -1], [.62, -.84], [.98, -.25], [.95, .4], [.52, .92], [-.1, 1.04], [-.7, .8], [-1.03, .2], [-.92, -.45], [-.5, -.88]].map(([x, y]) => q(x, y)));
    const wisp = (p, w) => stroke(p.map(([x, y]) => q(x, y)), w * k, HAIR);
    let b = wisp([[-.7, -.6], [-1.25, -.75], [-1.5, -.3], [-1.42, .1]], .016) + wisp([[.5, .8], [.85, 1.2], [.7, 1.5]], .014) + wisp([[-.3, .9], [-.55, 1.3], [-.85, 1.35]], .012);
    b += fillP(out, HAIR) + clipped(out, stroke([[-.75, .55], [-.5, -.1], [.05, -.5], [.6, -.4]].map(([x, y]) => q(x, y)), .3 * r * k, M.sheen, .55) + stroke([[-.45, .8], [-.1, .2], [.4, -.02], [.85, .15]].map(([x, y]) => q(x, y)), .2 * r * k, M.sheen, .4) + (rim ? stroke([[.0, -1], [.62, -.84], [.98, -.25], [.95, .4], [.52, .92]].map(([x, y]) => q(x * (rim.side ?? 1) * s, y)), Math.max(5, .026 * k), rim.col ?? E.moonRim, rim.a ?? .9) : ""));
    b += [[[-.9, .35], [-.62, -.35], [0, -.72], [.68, -.62]], [[-.62, .78], [-.25, .02], [.35, -.28], [.92, -.12]], [[-.05, 1], [.2, .5], [.58, .3], [.9, .42]]].map((L) => stroke(L.map(([x, y]) => q(x, y)), li * 1.3, M.hairS)).join("");
    return b + inkP(out, lw, M.hairS);
  };
  let back = "", mid = "", top = "";
  if (lying) {
    // one soft mass of loosened hair on the pillow, a few tips run out of it; it stays where it lies when the head turns a little
    // from above the hair keeps its place on the pillow (screen left / right), and gathers behind the head when the face turns away
    const above = a < 58 || cr > .5, ty = clamp(yaw, -50, 50), still = (p) => above ? P([(p[0] + .1 * Math.sin(ty * D)) * s, p[1]], -.25) : P(p, -.25), br = .006 * Math.sin(t * .9 + seed), ub = sm(12, 48, a), mir = (q) => q && [...q.slice(0, 4).map(([x, y]) => [-x, y]), q[4]];
    const to = yaw >= 0 ? { 0: 0, 2: 1, 4: 2, 5: 3 } : { 1: 0, 3: 1, 5: 2, 4: 3 }, F = above ? { wisp: ub < .5 ? K.fan.wisp : [], ww: 1 - ub * 2, locks: K.fan.locks.map((q, i) => { const b0 = K.behind.locks[to[i]], b = yaw >= 0 ? b0 : mir(b0); return b ? [...[0, 1, 2, 3].map((n) => [lerp(q[n][0], b[n][0], ub), lerp(q[n][1], b[n][1], ub)]), lerp(q[4], b[4], ub)] : [...[0, 1, 2, 3].map((n) => [lerp(q[n][0], q[n][0] * .4, ub), lerp(q[n][1], q[n][1] * .4 - .05, ub)]), q[4] * (1 - .85 * ub)]; }) } : K.fall;
    if (above) { const L = F.locks.map((q) => lock(q.slice(0, 4).map((p, n) => still([p[0] * (1 - .045 * n) + n * br * .4, p[1] * (1 - .045 * n)])), q[4], k, { sheen: 0, tip: .01, lw: lw * .8 })), core = path(blob(0, 0, 1, 1, 3, .02, 12).map(([x, y]) => still([x * .53 - .02, y * .53 - .09])));
      back = L.map((l) => l.ink).join("") + inkP(core, lw * 1.8, M.hairS) + F.wisp.map((L) => stroke(sample(L.map(still), 3), .015 * k * F.ww, HAIR)).join("") + L.map((l) => l.fill).join("") + fillP(core, HAIR) + [[[-.5, -.2], [-.36, -.46], [-.1, -.58]], [[.44, -.24], [.32, -.46], [.12, -.57]]].map((q) => stroke(sample(q.map(still), 4), .03 * k, M.sheen, .5)).join("") + F.locks.map((q, i) => { const o = (d, e) => sample(q.slice(0, 4).map((p, n) => { const z = q[Math.min(3, n + 1)], y = q[Math.max(0, n - 1)], dx = z[0] - y[0], dy = z[1] - y[1], l = Math.hypot(dx, dy) || 1, w = d * q[4] * (1 - .25 * n); return still([(p[0] - dy / l * w) * (1 - .045 * n), (p[1] + dx / l * w) * (1 - .045 * n)]); }), 4).slice(e); return stroke(o(.2, 2), .034 * k, M.sheen, .5) + stroke(o(-.14, 3), .018 * k, M.sheen, .4) + stroke(o(.03, 3), li * .9, M.hairS); }).join("");
    } else { const m = F.out.map(([x, y, c], i) => { const q = still([x + (i % 3 ? 0 : br), y]); if (c) q.push(1); return q; }), md = path(m);
      back = fillP(md, HAIR) + clipped(md, F.flow.map((L, i) => stroke(sample(L.map(still), 3), (i % 2 ? .03 : .05) * k, M.sheen, i % 2 ? .4 : .5)).join("") + F.flow.map((L) => stroke(sample(L.map(([x, y]) => still([x + .035, y + .03])), 3), li * 1.1, M.hairS)).join("")) + inkP(md, lw * .95, M.hairS) + F.wisp.map((L) => stroke(sample(L.map(still), 3), .016 * k, HAIR)).join(""); }
  } else { const b = bun(bx, by, .165 * lerp(1, 1.12, sm(120, 175, a))); if (a < 45) back = b; else if (a < 100) mid = b; else top = b; }
  // ---- the cap: loosely combed from the parting over the ears to the nape ----
  const cap = g("cap").map((p, i) => P([p[0] + (prs && (i > 2 && i < 6 ? prs > 0 : i > 6 && i < 10 ? prs < 0 : false) ? -.03 * prs : 0), p[1]], i > 3 && i < 9 ? -.16 : -.04)), capD = path(cap), cid = uid("c");
  let hair = `<clipPath id="${cid}"><path d="${capD}"/></clipPath>` + fillP(capD, HAIR) + `<g clip-path="url(#${cid})">`;
  const cy = Math.cos(a * D), sy = Math.sin(a * D), proj = ([x, y, z]) => ({ p: [x * cy + z * sy, y], d: z * cy - x * sy });
  for (const sd of [-1, 1]) for (const [th, w, op] of [[56, .01, .7], [40, .034, .8], [26, .012, .7], [4, .012, .6], [-20, .036, .75], [-52, .012, .6]]) {
    const b = [sd * .03, -.49 * Math.cos(th * D * .95), .47 * Math.sin(th * D) - .05], e = [sd * .1, .3, -.44], L = [], W = [];
    for (let j = 0; j <= 9; j++) { const u = .1 + j / 9 * .74, v = [0, 1, 2].map((m) => lerp(b[m], e[m], u)); v[0] += sd * .42 * Math.sin(Math.PI * u) ** .8; const l = Math.hypot(v[0] / .425, v[1] / .49, (v[2] + .06) / .47) || 1, q = [v[0] / l, v[1] / l, (v[2] + .06) / l - .06], z = proj(q); L.push(P(z.p, .02)); W.push(w * k * clamp(z.d * 6 + .1) * Math.sin(Math.PI * clamp((j + .7) / 10.2)) * (.75 + .5 * hash(j * 2.3 + th))); }
    const i0 = W.findIndex((v) => v > .003 * k); let i1 = 9; while (i1 > 0 && W[i1] <= .003 * k) i1--;
    if (i0 >= 0 && i1 - i0 > 1) hair += brush(L.slice(i0, i1 + 1), W.slice(i0, i1 + 1).map((v, j, A) => j === 0 || j === A.length - 1 ? .002 * k : v), M.sheen, op);
  }
  if (rim) { const near = (rim.side ?? 1) * s > 0 ? [0, 1, 2, 3, 4, 5] : [0, 11, 10, 9, 8, 7]; hair += stroke(near.map((i) => cap[i]), Math.max(7, .032 * k), rim.col ?? E.moonRim, rim.a ?? .9); }
  hair += `</g>` + inkP(capD, lw, M.hairS);
  // ---- skin: thinner when she is grey, the pressed cheek, the jaw that works ----
  const sk = g("skin").map((p) => [...p]), talk = clamp(o.talk ?? 0), jaw = talk * .016 + X.mo * .16; for (const [i, w] of [[8, .2], [9, .5], [10, .95], [11, 1], [12, .8], [13, .35]]) sk[i][1] += jaw * w;
  for (const [i, d] of [[6, .004], [7, .012], [8, .02], [9, .024], [10, .022], [12, -.02], [13, -.022], [14, -.004]]) sk[i][0] += d * (a < 70 ? 1 : .35) * (1 - .55 * thin);
  const hol = thin * .031 + drawn * .006; for (const [i, d] of [[7, -.8], [8, -1], [9, -.7], [13, .9], [14, .3]]) sk[i][0] += d * hol * (a < 70 ? 1 : .3);
  if (prs > 0) for (const [i, d] of [[5, .3], [6, .8], [7, 1], [8, 1], [9, .5]]) sk[i][0] += d * .014; else if (prs < 0) for (const [i, d] of [[13, 1], [14, .8]]) sk[i][0] -= d * .018;
  const zs = [.34, .32, .24, .16, .14, .13, .15, .17, .18, .2, .25, .28, .22, .12, .02, .06, .18, .28], S = sk.map((p, i) => P(p, zs[i] * (a > 100 ? .55 : 1)));
  const contour = S.slice(3, 15), body = path([[...contour[0], 1], ...contour.slice(1, -1), [...contour[11], 1]], false);
  const hN = [S[14], S[15], S[16], S[17], S[0]], hF = [S[0], S[1], S[2], S[3]], end = (L) => L.map((p, i) => i === 0 || i === L.length - 1 ? [...p, 1] : p), hl = path(end(hN), false), hl2 = path(end(hF), false), strip = (d) => d.replace(/^M[^c]*/, ""), skD = body + strip(hl) + strip(hl2) + "Z", id = uid("f"), show = a < 172;
  // ---- ears ----
  const ear = (key, far) => {
    if (far ? a > 38 : a > 146) return ""; const [ex, ey, es] = g(key), r = .092 * es * (far ? 1 - sm(8, 38, a) * .6 : 1), d = far ? -1 : 1, tr = sm(118, 146, a) * .5;
    const L = [[.6, -.85], [-.1, -1.08], [-.78, -.82], [-.92, -.1], [-.66, .62], [-.12, 1.12], [.55, .95]].map(([x, y]) => P([ex + d * x * r * (.88 - tr), ey + y * r * 1.12], -.05)), Dd = path(L); if (!far) at.ear = P([ex, ey], -.05);
    return fillP(Dd, SK.f) + clipped(Dd, fillP(path([[.3, -1.2], [-.2, -.5], [-.15, .5], [.3, 1.2], [1, 1], [1, -1]].map(([x, y]) => P([ex + d * x * r, ey + y * r], -.05))), SK.s, .45)) + stroke([[.1, -.62], [-.42, -.5], [-.52, .1], [-.2, .55]].map(([x, y]) => P([ex + d * x * r * .9, ey + y * r], -.05)), .015 * k, mix(SK.s, E.ink, .3)) + stroke([[.05, -.1], [-.2, .1], [-.05, .32]].map(([x, y]) => P([ex + d * x * r * .9, ey + y * r], -.05)), .011 * k, mix(SK.s, E.ink, .3)) + inkP(Dd, lw * .85);
  };
  const ears = ear("earF", true) + ear("ear", false); at.ear ??= P(g("ear").slice(0, 2), -.05);
  // ---- face ----
  let f = "";
  if (show) {
    f += `<clipPath id="${id}"><path d="${skD}"/></clipPath>` + fillP(skD, SK.f) + `<g clip-path="url(#${id})">`;
    const hs = [...hN.slice(0, -1), ...hF], dn = ([x, y], q) => { const m = q * k; return [x + sr * -m, y + cr * m]; };
    f += fillP(path([...hs, ...hs.map((p, i) => dn(p, [.0, .03, .036, .036, .03, .034, .03, .0][i])).reverse()]), SK.s, .42);
    const w0 = sm(0, 22, a), j = [11, 12, 13, 14, 15].map((i) => sk[i]); if (w0 > .02) f += fillP(path([...j.map((p) => P([p[0] - .02, p[1] + .01], .1)), ...[...j].reverse().map(([x, y], i) => P([x + [.03, .085, .125, .1, -.03][i] * w0, y - [-.01, .0, .05, .055, .012][i] * w0], .1))]), SK.s, .5);
    f += fillP(path([9, 10, 11, 12, 13].map((i) => S[i]).concat([[.17, .425], [0, .464], [-.17, .425]].map(([x, y], i) => { const c = sk[11][0]; return P([lerp(x, x + c, 1), y + jaw * .8], [.2, .27, .2][i]); }))), SK.s, .4 * (1 - .6 * w0));
    if (thin > .02) for (const sd of [-1, 1]) { const p = g(sd < 0 ? "blN" : "blF"); if (sd > 0 && a > 50) continue; f += fillP(path([[-.07, .02], [.0, .055], [.035, .13], [.0, .2], [-.05, .17], [-.09, .09]].map(([x, y]) => Pf([p[0] - sd * x * .9 * (sd > 0 ? lerp(1, .5, a / 50) : 1), p[1] + y]))), SK.s, .46 * thin * (1 - .35 * sm(40, 70, a))) + fillP(path([[-.1, .035], [-.045, .03], [.012, .062], [.042, .12], [.026, .19], [-.004, .225], [-.012, .15], [-.05, .09]].map(([x, y]) => Pf([p[0] - sd * x * .92 * (sd > 0 ? lerp(1, .5, a / 50) : 1), p[1] + y]))), mix(SK.s, E.ink, .1), .5 * thin * (1 - .75 * sm(35, 65, a)))
      + fillP(path([[-.075, -.022], [-.01, -.036], [.05, -.008], [.0, .008], [-.06, .012]].map(([x, y]) => Pf([p[0] - sd * x * .9 * (sd > 0 ? lerp(1, .5, a / 50) : 1), p[1] + y]))), SK.l, .32 * thin); }   // hollow cheeks: the shade falls in under the cheekbone, the bone catches a little light; soft patches, no line (she is 30)
    for (const n of ["blN", "blF"]) { const p = g(n), sq = n === "blF" ? lerp(1, .4, sm(0, 60, a)) : lerp(1, .8, sm(60, 100, a)), [x, y] = Pf(p); f += fillP(path(blob(0, 0, .072 * k * sq, .052 * k, seed + 4, .05, 9).map(([u, v]) => [x + u * cr - v * sr, y + u * sr + v * cr])), SK.blush, .25 * Math.min(1.35, X.bl) * (1 - .5 * drawn)); }
    if (rim && a < 172) { const L = (rim.side ?? 1) * s > 0 ? [3, 4, 5, 6, 7, 8, 9, 10] : [14, 13, 12, 11]; f += stroke(L.map((i) => S[i]), Math.max(8, .034 * k), rim.col ?? E.moonRim, rim.a ?? .9); }
    f += `</g>`;
  }
  const eyeAt = {}; let fe = ""; const q0 = { Pf, k, blink: clamp(o.blink ?? 0), look: [clamp((o.look?.[0] ?? 0) * s + X.lx * (o.look ? 0 : 1), -1, 1), clamp((o.look?.[1] ?? 0) + X.ly * (o.look ? .5 : 1), -1, 1)], s, a, SK, rings: drawn, tear: o.tear ?? 0 };
  if (show) {
    for (const [n, side] of [["eyeN", -1], ["eyeF", 1]]) { const e = g(n); eyeAt[n] = Pf(e); if (n === "eyeN" ? a < 160 : a < 74) fe += eye(e, side, X, q0); }
    // the mole: under her LEFT eye = the far one while she faces screen right, the near one while she faces screen left
    { const far = s > 0, e = g(far ? "eyeF" : "eyeN"); if (far ? a < 50 : a < 100) { const p = Pf([e[0] + (far ? 1 : -1) * .062 * (e[2] / .182), e[1] + .098]); fe += fillP(path(blob(p[0], p[1], .0125 * k, .0125 * k, 3, .1, 7)), mix(HAIR, SK.s, .15)); } }
    if (a < 104) { const p = g("nose").map(Pf), c = mix(SK.s, E.ink, .62), u = sm(8, 34, a); if (a > 8 && a < 66) p[4] = [lerp(p[3][0], p[4][0], .5), lerp(p[3][1], p[4][1], .5)]; fe += stroke(p.slice(0, 5), .0155 * k * (1 - .35 * sm(66, 85, a)), c); if (a < 40) for (const d of [-1, 1]) { const n2 = g("nose")[d < 0 ? 0 : 4]; if (d > 0 && u > .3) continue; fe += stroke([[n2[0] - d * .012, n2[1] - .024], [n2[0] + d * .004, n2[1] - .008], [n2[0] - d * .004, n2[1] + .014]].map(Pf), .011 * k * (d > 0 ? 1 - u * 3 : 1), c); } if (a > 2 && a < 70) fe += stroke([p[4], Pf([lerp(.03, g("nose")[4][0], .5), .1])].length ? [Pf([lerp(.028, g("nose")[4][0], sm(0, 32, a)), .07]), Pf([lerp(.024, g("nose")[4][0] + .008, sm(0, 32, a)), .12]), Pf([lerp(.034, g("nose")[4][0] + .02, sm(0, 32, a)), .16])] : [], .009 * k * sm(2, 14, a) * (1 - sm(20, 34, a)), c); }
    if (a < 135) fe += mouth(g("mouth"), X, talk, Pf, k, lw, a, SK, drawn, s, thin);
    fe = `<g clip-path="url(#${id})">${fe}</g>`;
    let br = ""; for (const [n, side] of [["eyeN", -1], ["eyeF", 1]]) if (n === "eyeN" ? a < 158 : a < 66) br += brow(g(n), side, X, Pf, k, q0.blink);
    fe += a > 45 ? `<g clip-path="url(#${id})">${br}</g>` : br;
  }
  // ---- the strand (her left side) and two fine hairs at the other temple ----
  let str = "", strB = ""; const sA = lying && a > 62 ? 0 : o.strand ?? 1;
  if (sA > .05 && a < 118) {
    const near = s < 0, L = keyed(K[near ? "strN" : "strF"], Math.min(a, 85)).map((p) => [...p]);
    if (lying) { const out = near ? -1 : 1; for (let i = 1; i < 5; i++) { L[i][0] += out * [0, .02, .06, .14, .24][i]; L[i][1] -= [0, .0, .02, .08, .16][i]; } }
    const w = lying ? 0 : 1; for (let i = 2; i < 5; i++) L[i][0] += w * (.012 * (i - 1) * Math.sin(t * 1.5 + seed - i * .5) - .02 * (i - 1) * vel(t - .1 * i) * s);
    const C = sample(L.map((p) => P(p, .16)), 4), n = C.length - 1, W = C.map((_, i) => (.034 * Math.sin(Math.PI * clamp(.24 + .75 * i / n)) + .002) * k * sA);
    const S1 = brush(C, W.map((v, i) => v + lw * .5 * (1 - i / n)), M.hairS) + brush(C, W, HAIR) + stroke(C.slice(2, Math.ceil(n * .6)), .008 * k, M.sheen, .8); if (!near && a > 52) strB = S1; else str = S1;
  }
  let bits = ""; if (a < 100) { const n3 = sk[15], sw = .01 * Math.sin(t * 1.9 + seed); bits = stroke([[n3[0] + .06, n3[1] - .11], [n3[0] + .014, n3[1] - .03], [n3[0] + .008 + sw, n3[1] + .03], [n3[0] - .004 + sw * 2, n3[1] + .075]].map((z) => P(z, .1)), .013 * k, HAIR); }
  const part = a < 80 ? stroke([[keyed(K.cap, a)[0][0] * .6 + .1 * sy, -.468], [lerp(keyed(K.cap, a)[0][0] * .6 + .1 * sy, sk[0][0], .55), -.41], [sk[0][0], sk[0][1] + .006]].map((p, i) => P(p, [.12, .25, .34][i])), .017 * k, SK.f) : "";
  const face = show ? f + inkP(body, lw * (1 - .5 * sm(150, 172, a))) + line(hl, li * 1.2, M.hairS) + line(hl2, li * 1.2, M.hairS) + fe + bits : "";
  at.crown = P(g("cap")[0]); at.chin = S[11]; at.mouth = Pf(g("mouth")); at.neckTop = P(g("neck"), -.05); at.cheek = Pf(g("blN")); at.nape = P(g("nape"), -.1); at.bun = P([bx, by], -.3);
  at.eyeL = s > 0 ? eyeAt.eyeN : eyeAt.eyeF; at.eyeR = s > 0 ? eyeAt.eyeF : eyeAt.eyeN; at.eyeL ??= at.crown; at.eyeR ??= at.crown;
  if (o.log !== false) logHead({ owner: o.owner ?? "mom", head: [o.x, o.y], rot: roll, headH: k, headW: .84 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([g("neck")[0], g("neck")[1] + .36], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  return { back, front: mid + strB + hair + part + (a > 110 ? face + ears : ears + face) + str + top, at };
}
function eye(e, side, X, q) {
  const [cx, cy, w, h, pr] = e, { Pf, k, SK } = q, B = Math.max(q.blink, X.shut), up = h * .55 * X.open + h * .05, lo = h * .42 * (1 - X.low), arc = lerp(-.45, X.arc, clamp(X.shut * 1.2)), sq = X.sq * X.shut;
  const base = (u) => -.09 * w * u * (1 - pr), c = (u, v) => [cx + side * u * w, cy + v];
  const U = pr > .5 ? [[-.5, -.35], [-.38, -.82], [-.1, -1], [.18, -.82], [.38, -.4], [.5, 0]] : [[-.5, .1], [-.35, -.58], [-.1, -.96], [.17, -.97], [.38, -.6], [.5, -.1]], L = pr > .5 ? [[.5, 0], [.3, .55], [0, .95], [-.3, .92], [-.48, .5], [-.5, -.35]] : [[.5, -.1], [.32, .48], [.06, .9], [-.24, .84], [-.42, .44], [-.5, .1]];
  const shut = (u) => base(u) + h * (.16 - arc * .36 * (1 - 4.2 * u * u)) + sq * h * .1 * Math.sin(u * 7), Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, shut(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + (v < 0 ? v * up : v * lo), shut(u), B)));
  const pts = [...Up, ...Lo.slice(1, -1)].map(Pf); pts[0][2] = 1; pts[5][2] = 1; const D0 = path(pts); let s = "";
  if (q.a > 128) return stroke([Up[1], Up[3], Up[4], [Up[5][0] + .03, Up[5][1] - .01]].map(Pf), .024 * k) + stroke([Up[2], [Up[2][0] + .06, Up[2][1] - .02]].map(Pf), .013 * k);
  // rings under the eyes: a soft patch and one short fold, never a wrinkle
  if (q.rings > .02 && pr <= 1) { const y = (u) => base(u) + Math.max(lo * .7, h * .3) * (1 - 2.2 * u * u) + h * .06; s += fillP(path([[-.44, .02], [-.2, .0], [.12, .0], [.4, .0], [.32, .34], [.04, .5], [-.26, .42]].map(([u, d]) => Pf(c(u, y(u) + d * h)))), mix(SK.s, "#6a5068", .35), .5 * q.rings); s += stroke([[-.34, .3], [-.06, .46], [.24, .34]].map(([u, d]) => Pf(c(u, y(u) + d * h))), .009 * k, mix(SK.s, E.ink, .25), .7 * q.rings); }
  if (B < .93) {
    let i = fillP(D0, E.white); const ir = .0575 * X.iris * Math.min(1, w / .15 + .25), sx = lerp(1, .6, pr), ix = cx + q.look[0] * (w * .5 - ir * .6 * sx) * .84, iy = cy - h * .06 + q.look[1] * h * .3;
    const el = (x, y, rx, ry, sd, col) => { const p = Pf([x, y]); return fillP(path(blob(p[0], p[1], rx * k, ry * k, sd, .02, 10)), col); };
    i += el(ix, iy, ir * sx, ir * 1.08, 3, E.ink) + el(ix, iy + ir * .3, ir * .76 * sx, ir * .62, 5, mix(E.iris, M.skinS, .28)) + el(ix, iy - ir * .02, ir * .5 * sx, ir * .56, 7, E.black);
    i += fillP(path([...Up.map(Pf), ...[...Up].reverse().map(([x, y]) => Pf([x, y + h * .13]))]), mix(SK.s, E.white, .25), .55);
    const lx = ix + ir * .36 * sx * (q.look[0] >= 0 ? 1 : -1), ly = iy - ir * .4; i += el(lx, ly, ir * .27 * sx, ir * .3, 4, E.white) + el(ix - (lx - ix) * .9, iy + ir * .5, ir * .12, ir * .12, 2, E.white);
    const wet = Math.max(X.wet, q.tear); if (wet > .05) i += stroke(Lo.slice(1, 5).map(([x, y]) => Pf([x, y - h * .06])), .024 * k * wet, E.spit, .95);
    s += clipped(D0, i);
  }
  if (B < .97) s += stroke(Lo.map(Pf), .0095 * k, mix(E.ink, SK.s, .2));
  const v5 = Up[5][1] - cy, wing = pr > .5 ? [] : [c(.53, v5 - .003 - .004 * (1 - B)), c(.55 + .035 * B, v5 - .008 - .01 * B)];
  s += brush([...Up, ...wing].map(Pf), (pr > .5 ? [.011, .021, .024, .024, .019, .011] : [.006, .014, .02, .023, .022, .017, .009, .002]).map((v) => v * k * (1 + .25 * sq)));
  if (pr <= .5 && B > .3) { if (sq < .6) for (const [u, dx, dy] of [[.42, .034, .012]]) { const p = c(u, shut(u)); s += stroke([p, [p[0] + side * dx * .6, p[1] + dy * .5 + .004], [p[0] + side * dx, p[1] + dy]].map(Pf), .012 * k * B * (1 - sq)); } }
  else if (pr <= .5) { const p = c(.42, Up[4][1] - cy + .004); s += stroke([p, [p[0] + side * .014, p[1] - .004], [p[0] + side * .024, p[1] - .01]].map(Pf), .008 * k); }
  // lids pressed: the skin gathers at both ends of the line and on the lid
  if (sq > .1) { const c1 = mix(SK.s, E.ink, .42); for (const [u, dx, dy] of [[.5, .04, -.026], [.52, .044, .006], [.47, .034, .032]]) { const p = c(u, shut(u)); s += stroke([p, [p[0] + side * dx * .55, p[1] + dy * .7], [p[0] + side * dx, p[1] + dy]].map(Pf), .011 * k * sq, c1); } s += stroke([[-.4, -.42], [-.1, -.56], [.24, -.42]].map(([u, v]) => Pf(c(u, shut(u) + v * h))), .011 * k * sq, c1) + stroke([[-.36, .4], [-.06, .48], [.24, .38]].map(([u, v]) => Pf(c(u, shut(u) + v * h))), .01 * k * sq, c1); }
  else if (X.open > .55 && B < .5 && pr < .6) s += stroke(U.slice(1, 5).map(([u, v]) => Pf(c(u, base(u) + v * up - .022))), .0075 * k, mix(SK.s, E.ink, .15), .9);
  return s;
}
function brow(e, side, X, Pf, k, B) {
  const [cx, cy, w] = e, f = w / .182, p = (x, y, l) => Pf([cx + side * x * f, cy + y - l - Math.max(0, X.open - 1) * .05 + Math.max(B, X.shut) * .01 + X.sq * X.shut * .018]), kn = X.kn;
  return brush([p(.108, -.094, X.bo), p(.06, -.118, X.bo * .6 + X.bi * .2 + X.ba), p(-.02, -.122, X.bi * .6 + X.bo * .2 + X.ba), p(-.085 - kn, -.108, X.bi)], [.006, .02, .028, .018].map((v) => v * k), M.hairS) + (kn > .012 && f > .6 ? stroke([p(-.118, -.1, X.bi), p(-.114, -.075, X.bi)], .01 * k, mix(E.ink, M.skinS, .45)) : "");
}
function mouth(m, X, talk, Pf, k, lw, a, SK, dry, s, gone = 0) {
  // talk makes three shapes: small (.15..), open, round; the corners keep the expression
  const [cx, cy, wn, wf] = m, rd = clamp(X.mr + sm(.55, .95, talk) * .5 * (1 - sm(0, .12, X.mo))), mo = Math.max(X.mo * (1 - .35 * talk), 0) + talk * (.055 + .4 * X.mo), wide = X.mw * (1 - talk * .2 * (1 - Math.min(1, X.mo * 3))), N = 9, up = [], lo = [], smile = clamp(X.ms - .4), share = lerp(.36 + .14 * rd, .1, smile), pr = X.press;
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + (u < 0 ? u * wn : u * wf) * wide, ac = 1 - u * u, ms = X.ms + X.msR * (u * s > 0 ? u * s : 0), bow = ms * .034 * (1 + .5 * sm(.06, .2, mo)), y = cy + X.my + bow * (ac * 2 - 1), o = Math.pow(Math.max(0, ac), lerp(.62, .5, rd)) * mo; up.push([x, y - o * share]); lo.push([x, y + Math.pow(Math.max(0, ac), lerp(lerp(.62, .5, rd), .3, .75 * smile)) * mo * (1 - share)]); }
  const lipO = 1 - .55 * pr, h1 = [0, .008, .0155, .02, .0165, .02, .0155, .008, 0].map((v) => v * lipO), h2 = [0, .008, .022, .031, .034, .031, .022, .008, 0].map((v) => v * lipO), thinL = 1 - .4 * smile;
  const outU = up.map(([x, y], i) => [x, y - h1[i] * thinL]), outL = lo.map(([x, y], i) => [x, y + h2[i] * thinL]), lip = mix(SK.f, SK.lip, .78);
  let sv = fillP(path([...outU, ...outL.slice(1, -1).reverse()].map((p, i) => { const q = Pf(p); if (i === 0 || i === N - 1) q.push(1); return q; })), lip) + stroke(outL.slice(2, 7).map(([x, y]) => Pf([x, y - .012])), .011 * k, mix(lip, SK.l, .55), .7 * (1 - .7 * dry)) + stroke(outL.slice(2, 7).map(([x, y]) => Pf([x, y + .008])), .011 * k, SK.s, .8);
  // dry lips: small cracks across the lower lip, a pale flaked edge; more of it when she is grey
  if (dry > .5 && a < 70) { const D2 = clamp(gone), cr = mix(SK.s, E.ink, .3 * D2); for (const [u, d, z] of [[3, .003, .8], [5, -.002, .9], ...(D2 > .05 ? [[4, .001, .7], [2, .004, .75], [6, -.004, .8]] : [])]) sv += stroke([[lo[u][0], lo[u][1] + .003], [lo[u][0] + d, lo[u][1] + h2[u] * .45], [lo[u][0] - d * .5, lo[u][1] + h2[u] * z]].map(Pf), lerp(.006, .0085, D2) * k, cr, u === 3 || u === 5 ? dry - .4 + .15 * D2 : .45 * D2);
    if (D2 > .05) for (const [i, j] of [[2, 3], [4, 5]]) sv += stroke([outL[i], [(outL[i][0] + outL[j][0]) / 2, outL[i][1] - .006], outL[j]].map(([x, y]) => Pf([x + .008, y - .007])), .009 * k, SK.l, .75 * D2); }
  if (mo > .008) {
    const L = [...up, ...lo.slice(1, -1).reverse()].map(Pf); if (rd < .6) { L[0][2] = 1; L[N - 1][2] = 1; } const d = path(L); let i = "";
    if (mo > .03) { const c = Pf([cx, cy + X.my + mo * (1 - share) * .98]); i = fillP(path(blob(c[0], c[1], (wn + wf) * .36 * wide * k, mo * .34 * k, 4, .05)), "#b4504e") + (mo > .045 && rd < .7 ? fillP(path([...up.map(Pf), ...[...up].reverse().map(([x, y]) => Pf([x, y + Math.min(.03, mo * .26)]))]), E.white) : ""); }
    return sv + fillP(d, mix(M.lip2, E.ink, .78)) + (i ? clipped(d, i) : "") + line(d, Math.max(1.8, lw * .5)) + (X.ms > .7 ? corners(up, Pf, k, SK) : "");
  }
  sv += brush(up.map(Pf), [.3, .6, .8, 1, .85, 1, .8, .6, .3].map((v) => v * .0165 * k), mix(SK.lip, E.ink, .66));
  return sv + (X.ms + X.msR > .6 ? corners(up, Pf, k, SK) : "");
}
const corners = (up, Pf, k, SK) => [[up[0], -1], [up[8], 1]].map(([p, d]) => Math.abs(p[0] - up[4][0]) < .03 ? "" : stroke([[p[0] + d * .003, p[1] - .018], [p[0] + d * .012, p[1] + .001], [p[0] + d * .005, p[1] + .017]].map(Pf), .0095 * k, mix(SK.s, E.ink, .35))).join("");
