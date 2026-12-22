// The Selkie's skin: MOM (the selkie as a woman): head, loose wet hair, drying out, bodies. P2, 22 Dec 2026. Typed off ref/crop-I4-mom, key-I4, crop-sheet-hood, crop-I7-heads.
// ============================== USAGE ==============================
//   import { momHead, momBody, momBlink, MOM_EXPR, MOM_POSES } from "./folklore/cast/sk-mom.mjs";      per frame: SK.resetIds(); SK.mood(..) FIRST (every colour comes from SK.M)
//   ORDER one person: head.back, body.back, body.front, head.front, body.hands.   Contract of head and body = briefs/COMMON.md.
//   momHead({ x, y, k, yaw, pitch, roll, expr, look, talk, blink, t, seed, wet, rim,  + the fields below }) -> { back, front, at }
//     yaw      -110 .. 110, 130 .. 180 (+ faces screen right).  bodyYaw = the body's yaw (default yaw): decides which locks hang before / behind the shoulders, so nothing pops when only the head turns
//     expr     loving asking stroking taste searching smile kiss hum listen under puzzled cry dying radiant tender | { from, to, u } | { name, ...overrides }.   smile / under / radiant / tender share ONE mouth: that is the point.
//     gape     0..1 the seal's call (14b): the jaw drops 0.5 hh, the eyes stay as the expr says.     smileU 0..1 (dying) that same smile comes, very slow
//     dry      0..1: .1 fine lines · .45 cracks on cheek and forehead, salt in them · .55 lips cracked · 1 white-grey, dried lake, sunken cheeks, salt at the lashes. Animate it freely: the cracks grow by length
//     hair     "loose" (hangs, follows late) | "float" (under water; hairR = radius in hh, default 1.45) | "pillow" (lies spread round the head, still) | "hood" (only forehead strands and two cheek locks: caller clips it into the jaw)
//     hairLen  loose 1 = to the waist (scale)      past (t) => ({ x, y, roll }) = this head earlier: the ropes follow late with one overshoot (leave out = slow sway)
//     lt       1 = light from screen left (default), -1 = from the right      owner "mom"
//     blink    momBlink(t, seed) -> 0..1: far too rare (one in 9 s), slow
//   at = { crown, chin, mouth, nose, eyeL, eyeR (screen left / right), ear, neckTop } screen px
//   momBody(pose, st): see MOM_POSES at the bodies below.
//   Exported tools (sk-dad uses them): curve brush fillP line clip keyed blob sm net cracks
// Weight: head 25-45 KB (k 200 .. 620), under k 130 the small lines are left out.
// ===================================================================
import * as SK from "../../legend-sk-look.mjs";
import { logHead } from "../../limbs.mjs";
const { lerp, clamp, hash, mix, uid, M, E } = SK;
export const R1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180;
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
// ---------- drawing ----------
export function curve(pts, corners = [], closed = true) {      // Catmull-Rom with real corners
  const N = pts.length, C = new Set(corners), at = (i) => closed ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)]; let d = `M${R1(pts[0][0])},${R1(pts[0][1])}`;
  const tan = (i, side) => { const z = at(i), a = at(i - 1), b = at(i + 1); return C.has(i) || (!closed && (i === 0 || i === N - 1)) ? [(at(i + side)[0] - z[0]) * side, (at(i + side)[1] - z[1]) * side] : [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2]; };
  for (let i = 0; i < (closed ? N : N - 1); i++) { const p = at(i), q = at(i + 1), j = closed ? (i + 1) % N : i + 1, L = Math.hypot(q[0] - p[0], q[1] - p[1]), cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, z = Math.min(1, L * 1.2 / l) / 3; return [v[0] * z, v[1] * z]; }, A = cap(tan(i, 1)), B = cap(tan(j, -1));
    d += `C${R1(p[0] + A[0])},${R1(p[1] + A[1])} ${R1(q[0] - B[0])},${R1(q[1] - B[1])} ${R1(q[0])},${R1(q[1])}`; }
  return d + (closed ? "Z" : "");
}
export const opa = (op) => op < .995 ? ` opacity="${Math.round(op * 100) / 100}"` : "";
export const fillP = (d, c, op = 1) => op <= .01 || !d ? "" : `<path d="${d}" fill="${c}"${opa(op)}/>`;
export const line = (d, w, c, op = 1) => op <= .01 || !d ? "" : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"${opa(op)}/>`;
export const clip = (d, inner) => { if (!inner) return ""; const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
export const ribbon = (pts, ws) => { const N = pts.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); } return [A, B]; };
export function brush(pts, ws, col, op = 1) { if (op <= .01) return ""; const N = pts.length, [A, B] = ribbon(pts, ws); return fillP(curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1]), col, op); }   // a line whose width follows ws (px)
export const blob = (cx, cy, rx, ry, seed, amp = .1, N = 9) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
export const oval = (cx, cy, rx, ry, c, op = 1) => `<ellipse cx="${R1(cx)}" cy="${R1(cy)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${c}"${opa(op)}/>`;
export const YAWS = [0, 35, 85, 130, 180];
export const keyed = (T, a, Y = YAWS) => { let i = 0; while (i < Y.length - 2 && a > Y[i + 1]) i++; const u = clamp((a - Y[i]) / (Y[i + 1] - Y[i])), L = (p, q) => Array.isArray(p) ? p.map((v, j) => L(v, q[j])) : lerp(p, q, u); return L(T[i], T[i + 1]); };

// ---------- the dried lake: a honeycomb of cracks that grows along its own lines from a few seeds ----------
// net(box [u0, v0, u1, v1], cell, seeds [[u, v]], seed, no(u, v) -> true = keep free) once at load; cracks(net, map([u, v]) -> [x, y, visible], reach, style) per frame
export function net([u0, v0, u1, v1], cell, seeds, sd = 1, no = () => false, keep = .74) {
  const V = [], key = new Map(), E0 = [], h = cell * Math.sqrt(3), vtx = (x, y) => { const id = Math.round(x / cell * 4) + "_" + Math.round(y / cell * 4); if (!key.has(id)) { const n = V.length; key.set(id, n); V.push([x + (hash(sd + n * 1.7) - .5) * cell * .75, y + (hash(sd + n * 2.9 + 40) - .5) * cell * .75]); } return key.get(id); };
  for (let c = -1, x = u0; x < u1 + cell; c++, x = u0 + c * cell * 1.5) for (let y = v0 - h + (c & 1 ? h / 2 : 0); y < v1 + h; y += h) { const P = [0, 1, 2, 3, 4, 5].map((i) => vtx(x + cell * Math.cos(i * Math.PI / 3), y + cell * Math.sin(i * Math.PI / 3))); for (let i = 0; i < 6; i++) { const a = Math.min(P[i], P[(i + 1) % 6]), b = Math.max(P[i], P[(i + 1) % 6]); if (!E0.some((e) => e[0] === a && e[1] === b)) E0.push([a, b]); } }
  const inB = (i) => V[i][0] >= u0 && V[i][0] <= u1 && V[i][1] >= v0 && V[i][1] <= v1 && !no(...V[i]), ed = E0.filter((e, i) => inB(e[0]) && inB(e[1]) && hash(sd * 3 + i * 5.3) < keep).map(([a, b]) => ({ a, b, l: Math.hypot(V[a][0] - V[b][0], V[a][1] - V[b][1]) }));
  const D = V.map(() => 1e9), used = new Set(ed.flatMap((e) => [e.a, e.b])); seeds.forEach(([x, y, d0 = 0]) => { let b = -1, bd = 1e9; for (const i of used) { const d = Math.hypot(V[i][0] - x, V[i][1] - y); if (d < bd) { bd = d; b = i; } } if (b >= 0) D[b] = Math.min(D[b], d0); });
  for (let r = 0; r < 40; r++) for (const e of ed) { if (D[e.a] + e.l < D[e.b]) D[e.b] = D[e.a] + e.l; if (D[e.b] + e.l < D[e.a]) D[e.a] = D[e.b] + e.l; }
  return ed.filter((e) => Math.min(D[e.a], D[e.b]) < 1e8).map((e, i) => { const f = D[e.a] <= D[e.b], A = V[f ? e.a : e.b], B = V[f ? e.b : e.a], d = Math.min(D[e.a], D[e.b]), nx = -(B[1] - A[1]), ny = B[0] - A[0], j1 = (hash(sd + i * 7.1) - .5) * .34, j2 = (hash(sd + i * 9.7) - .5) * .34; return { P: [A, [lerp(A[0], B[0], .36) + nx * j1, lerp(A[1], B[1], .36) + ny * j1], [lerp(A[0], B[0], .7) + nx * j2, lerp(A[1], B[1], .7) + ny * j2], B], d, l: e.l, h: hash(sd + i * 3.3) }; });
}
export function cracks(N, map, reach, { w = 3, col = M.crack, salt = 0, grain = 5, op = 1 } = {}) {
  if (reach <= .002) return ""; const L = ["", "", ""]; let S = "";
  for (const e of N) { const g = clamp((reach - e.d) / e.l); if (g <= .02) continue; const Q = e.P.map((p) => map(p)); if (Q.some((q) => q[2] < .06)) continue;
    const c = Math.min(3, g * 3), pts = [Q[0]]; for (let i = 1; i <= 3; i++) { if (c >= i) pts.push(Q[i]); else { const f = c - (i - 1); if (f > .02) pts.push([lerp(Q[i - 1][0], Q[i][0], f), lerp(Q[i - 1][1], Q[i][1], f)]); break; } }
    const age = clamp((reach - e.d) * 3.2), cl = age * (.6 + .4 * e.h) > .62 ? 2 : age > .22 ? 1 : 0; L[cl] += "M" + pts.map((p) => R1(p[0]) + "," + R1(p[1])).join("L");
    if (salt > .02 && e.h > .6) { const r = grain * salt * (.5 + .9 * hash(e.h * 91)) * clamp(age * 2), q = Q[1]; if (r > .7) S += "M" + [0, 1, 2, 3, 4].map((i) => { const a = i * 1.257 + e.h * 6, z = r * (.65 + .6 * hash(e.h * 33 + i)); return R1(q[0] + Math.cos(a) * z) + "," + R1(q[1] + Math.sin(a) * z * .8); }).join("L") + "Z"; } }
  const o = R1(w * .45); let s = ""; [.45, .75, 1.15].forEach((z, i) => { if (!L[i]) return; if (salt > .02) s += `<path d="${L[i]}" transform="translate(${o},${o})" fill="none" stroke="${M.salt}" stroke-width="${R1(w * z * (.5 + .4 * salt))}" stroke-linejoin="round" opacity="${R1(.6 * clamp(salt * 2) * 10) / 10}"/>`; s += line(L[i], w * z, col, op); });
  return s + (S ? `<path d="${S}" fill="${M.salt}"/>` : "");
}

// ---------- the key drawings (hh; origin = head centre, crown -.5, chin .5; the face looks right), five views ----------
const sym = (half) => half.concat(half.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
// skin: 0 top far 1 forehead 2 socket 3 4 cheek / nose tip 5 6 upper lip 7 mouth 8 lower lip 9 chin front 10 chin 11 jaw 12 jaw 13 near cheek 14 near temple 15 top near
const G = {
  skin: [
    [[.17, -.4], [.3, -.23], [.326, -.05], [.322, .05], [.324, .12], [.311, .19], [.288, .25], [.256, .31], [.214, .37], [.118, .466], [0, .5], [-.118, .466], [-.256, .31], [-.324, .12], [-.326, -.05], [-.17, -.4]],
    [[.29, -.39], [.394, -.19], [.402, -.04], [.408, .04], [.424, .125], [.41, .19], [.392, .25], [.366, .31], [.33, .37], [.25, .463], [.14, .5], [.015, .45], [-.08, .375], [-.155, .27], [-.165, -.01], [-.02, -.39]],
    [[.31, -.36], [.41, -.16], [.413, -.03], [.4, .06], [.486, .195], [.44, .24], [.452, .296], [.433, .335], [.436, .378], [.392, .465], [.285, .5], [.12, .447], [.02, .36], [-.03, .27], [.0, .0], [.1, -.36]],
    [[.3, -.3], [.375, -.15], [.385, -.03], [.395, .06], [.4, .13], [.395, .2], [.383, .26], [.368, .31], [.345, .36], [.29, .42], [.21, .45], [.13, .42], [.1, .36], [.09, .25], [.13, .0], [.22, -.28]],
    [[.28, -.3], [.33, -.15], [.34, -.03], [.34, .06], [.34, .13], [.33, .2], [.32, .24], [.31, .26], [.3, .28], [.29, .3], [.27, .3], [.25, .3], [.24, .28], [.23, .2], [.23, .0], [.23, -.28]]],
  cap: [
    sym([[0, -.5], [.2, -.468], [.36, -.355], [.445, -.17], [.462, .03], [.44, .26], [0, .42]]),
    [[.05, -.5], [.25, -.465], [.4, -.35], [.475, -.17], [.485, .0], [.46, .18], [.05, .42], [-.32, .42], [-.445, .2], [-.46, -.05], [-.385, -.3], [-.19, -.455]],
    [[.02, -.5], [.2, -.465], [.34, -.37], [.42, -.23], [.41, -.08], [.2, .1], [.0, .38], [-.28, .42], [-.43, .24], [-.475, .0], [-.42, -.27], [-.23, -.45]],
    [[0, -.5], [.19, -.465], [.335, -.36], [.42, -.19], [.41, .02], [.3, .26], [.06, .44], [-.24, .42], [-.42, .24], [-.47, .0], [-.41, -.27], [-.21, -.455]],
    sym([[0, -.5], [.2, -.465], [.37, -.34], [.45, -.13], [.455, .1], [.37, .34], [0, .47]])],
  // the front hair, parted. 0 parting top 1-4 far outer 5 far tail* 6-10 far inner 11 peak* 12-16 near inner 17 near tail* 18-21 near outer up
  hairF: [
    [[0, -.49], [.19, -.462], [.352, -.35], [.442, -.17], [.462, .03], [.415, .33], [.385, .17], [.352, .04], [.312, -.085], [.225, -.215], [.115, -.325], [.018, -.405], [-.095, -.33], [-.22, -.22], [-.312, -.085], [-.352, .04], [-.385, .17], [-.415, .33], [-.462, .03], [-.442, -.17], [-.352, -.35], [-.19, -.462]],
    [[.11, -.492], [.26, -.455], [.4, -.345], [.472, -.17], [.482, .0], [.455, .22], [.452, .1], [.44, .0], [.415, -.105], [.365, -.215], [.295, -.315], [.225, -.395], [.15, -.3], [.045, -.195], [-.065, -.09], [-.135, .03], [-.195, .16], [-.3, .35], [-.445, .14], [-.458, -.07], [-.38, -.3], [-.16, -.46]],
    [[.2, -.468], [.29, -.42], [.355, -.355], [.4, -.28], [.42, -.215], [.425, -.17], [.42, -.18], [.415, -.2], [.407, -.222], [.397, -.248], [.385, -.278], [.365, -.325], [.31, -.215], [.24, -.11], [.16, .0], [.07, .1], [-.03, .2], [-.15, .38], [-.4, .22], [-.472, .0], [-.415, -.27], [-.17, -.46]],
    [[.05, -.492], [.2, -.46], [.335, -.355], [.41, -.23], [.42, -.17], [.415, -.14], [.41, -.14], [.405, -.14], [.4, -.14], [.395, -.14], [.39, -.145], [.388, -.12], [.383, -.05], [.375, .03], [.355, .12], [.325, .21], [.27, .31], [.08, .44], [-.24, .4], [-.46, .12], [-.44, -.2], [-.2, -.455]],
    [[0, -.49], [.2, -.462], [.367, -.335], [.448, -.13], [.452, .06], [.42, .26], [.36, .34], [.3, .39], [.22, .43], [.14, .45], [.07, .46], [0, .46], [-.07, .46], [-.14, .45], [-.22, .43], [-.3, .39], [-.36, .34], [-.42, .26], [-.452, .06], [-.448, -.13], [-.367, -.335], [-.2, -.462]]],
  // eyes: cx, cy, width, height, profile 0..1
  eyeN: [[-.176, .058, .2, 1, 0], [.03, .056, .196, 1, 0], [.302, .058, .158, 1, 1], [.4, .05, .06, 1, 1], [.42, .05, .03, 1, 1]],
  eyeF: [[.176, .058, .2, 1, 0], [.327, .05, .15, .98, 0], [.45, .05, .03, 1, 0], [.5, .05, .02, 1, 0], [.5, .05, .02, 1, 0]],
  browY: [-.152, -.15, -.146, -.14, -.14],
  nose: [[[.03, .05], [.026, .11], [.045, .18], [.012, .222]], [[.234, .03], [.244, .11], [.288, .182], [.248, .226]], [[.41, .1], [.43, .15], [.455, .19], [.44, .22]], [[.4, .1], [.4, .15], [.4, .19], [.4, .22]], [[.4, .1], [.4, .15], [.4, .19], [.4, .22]]],
  mouth: [[0, .325, .1, .1], [.19, .325, .096, .07], [.438, .33, .1, .015], [.4, .31, .02, 0], [.36, .28, .01, 0]],
  ear: [[-.357, .1, .9], [-.225, .13, 1], [-.04, .14, 1.05], [.14, .16, .9], [.28, .16, .6]], earF: [[.357, .1, .9], [.43, .1, .4], [.4, .1, .3], [.2, .1, .3], [-.2, .1, .3]],
  blush: [[-.215, .185], [-.03, .195], [.22, .2], [.38, .22], [.38, .22]], blushF: [[.215, .185], [.365, .18], [.5, .2], [.5, .22], [.5, .22]],
  neck: [[0, .4], [.03, .4], [-.03, .36], [-.03, .36], [0, .38]],
};
const HFC = [5, 11, 17];
// ---------- expressions ----------
// open upper lid, low lower lid up, bi / bo / ba brow inner / outer / middle lift (hh, + up), bk knit, skew one brow, mo mouth open (hh), mr round, ms corners up, mw width, press lips in, kiss lips forward, lx ly look added, bl blush
const B0 = { open: 1, low: 0, bi: 0, bo: 0, ba: 0, bk: 0, skew: 0, mo: 0, mr: 0, ms: .5, mw: 1, press: 0, kiss: 0, lx: 0, ly: 0, bl: .5 }, SMILE = { ms: 1.3, mw: 1.42 };
export const MOM_EXPR = {
  loving: { open: .9, low: .12, bi: .014, ms: 1.05, mw: 1.22, bl: .7 }, asking: { open: .98, low: .05, bi: .026, bo: .004, ba: .016, ms: .85, mw: 1.08, bl: .6 }, stroking: { open: .74, low: .12, bi: .014, ly: .45, ms: 1, mw: 1.15, bl: .7 },
  taste: { open: .6, low: .04, bi: .004, ba: -.004, bk: .25, ly: .6, ms: .05, mw: .78, press: .9, bl: .3 }, searching: { open: 1.16, low: -.04, bi: .03, bo: .004, ba: .02, bk: .3, ly: -.6, ms: .05, mw: .8, mo: .014, bl: .25 },
  smile: { ...SMILE, open: .94, low: .1, bi: .014, bl: .7 }, kiss: { open: .2, low: .22, bi: .016, ms: .3, mw: .62, kiss: 1, bl: .7 }, hum: { open: 0, low: .1, bi: .016, bo: .004, ba: .01, ms: .8, mw: 1.02, press: .4, bl: .6 },
  listen: { open: 1.14, low: -.03, bi: .012, bo: .01, ba: .016, ms: .1, mw: .84, bl: .2 }, under: { ...SMILE, open: 1.08, low: .02, bi: .02, bo: -.004, ba: .01, bl: .3 }, puzzled: { open: 1.08, low: .02, bi: .034, bo: -.014, ba: .008, bk: .4, skew: 1, ms: .95, mw: 1.2, bl: .5 },
  cry: { open: .98, low: .04, bi: .018, ba: .008, ms: .1, mw: .9, bl: .3 }, dying: { open: .84, low: .03, bi: .012, bo: -.014, ms: .0, mw: 1, bl: .0 }, radiant: { ...SMILE, open: 1.1, low: .17, bi: .036, bo: .018, ba: .034, bl: 1 }, tender: { ...SMILE, open: .82, low: .17, bi: .03, bo: -.01, ba: .008, bl: .8 },
};
export function exprOf(T, e, def, base = B0) {
  const one = (q) => { if (q == null) return { ...base, ...T[def] }; if (typeof q === "string") { if (!T[q]) throw new Error(`no expr "${q}" (have ${Object.keys(T).join(", ")})`); return { ...base, ...T[q] }; } if (q.from !== undefined) return exprOf(T, q, def, base); return { ...base, ...(q.name ? T[q.name] : T[def]), ...q }; };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q in base) o[q] = lerp(a[q], b[q], u); return o; }
  return one(e);
}
export function momBlink(t, seed = 1) { const S = 9, i = Math.floor(t / S), t0 = (i + .25 + .5 * hash(seed * 3.1 + i * 7.7)) * S, u = (t - t0) * 30; return u > 0 && u < 14 ? (u < 5 ? sm(0, 5, u) : 1 - sm(7, 14, u)) : 0; }

const inEye = (u, v) => Math.hypot((Math.abs(u) - .185) / .135, (v - .05) / .1) < 1, FACE = net([-.56, -.4, .56, .5], .094, [[.22, .19], [-.24, .22], [.06, -.24, .03], [-.17, .4, .09], [-.3, -.12, .13], [.27, -.16, .1], [.1, .44, .16]], 7, (u, v) => inEye(u, v) || Math.hypot(u / .16, (v - .33) / .05) < 1 || Math.hypot(u / .05, (v - .17) / .09) < 1);
const reachOf = (d) => d < .45 ? lerp(0, .2, sm(.04, .5, d) / sm(.04, .5, .45)) : d < .55 ? lerp(.2, .28, (d - .45) * 10) : lerp(.28, 1.05, (d - .55) / .45);
export const momCol = (dry = 0) => { const u = sm(.12, 1, dry), v = sm(.4, 1, dry); return { skin: mix(M.mskin, M.mdry, u * .86), skinS: mix(M.mskinS, M.mdryS, u), skinL: mix(M.mskinL, M.mdry, u * .55), lip: mix(M.mlip, M.mdryS, .25 + .6 * v), blush: mix(M.mlip, M.mskin, .35), hair: mix(M.mhair, M.mdryS, v * .1), hairS: M.mhairS, sheen: mix(mix(M.mhair, M.sheen, .78), M.mdryS, v * .3), ink: SK.INK }; };

// ---------- one wet rope of hair ----------
export function rope(pts, w0, C, { k, wet = .6, small = false, seed = 1, rim = null, root = .05, tone = 0 } = {}) {
  const N = pts.length, W = (s) => w0 * (s < .18 ? lerp(root, 1, sm(0, .18, s)) : Math.max(.05, 1 - Math.pow((s - .18) / .82, 1.7) * .97)), ws = pts.map((_, i) => W(i / (N - 1)) * k), [A, B] = ribbon(pts, ws), d = curve([...A, ...B.reverse()], [0, N - 1, N, 2 * N - 1]), lw = Math.max(1.8, .0145 * k);
  const f = tone > 0 ? mix(C.hair, C.sheen, tone) : tone < 0 ? mix(C.hair, C.hairS, -tone) : C.hair; let s = `<path d="${d}" fill="${f}" stroke="${C.ink}" stroke-width="${R1(lw)}" stroke-linejoin="round"/>`; if (small) return s;
  const off = (q, i0, i1) => { const o = []; for (let i = i0; i <= i1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; o.push([pts[i][0] - dy / l * ws[i] * q, pts[i][1] + dx / l * ws[i] * q]); } return o; }, tp = (n, w) => Array.from({ length: n }, (_, i) => w * (i === 0 || i === n - 1 ? .1 : 1));
  const j = 1 + Math.floor(hash(seed * 5.3) * 3), e = Math.min(N - 2, j + 2 + Math.floor(hash(seed * 2.1) * 2)), q = hash(seed * 3.9) > .5 ? 1 : -1; s += brush(off(.2 * q, j, e), tp(e - j + 1, Math.max(1.2, ws[2] * .11)), C.sheen, .5 + .4 * wet); if (N > 6) s += brush(off(-.16 * q, 2, N - 3), tp(N - 4, Math.max(1.1, ws[2] * .08)), C.hairS, .9);
  if (hash(seed * 8.3) > .45) s += brush(off(-.02 * q, N - 5, N - 3), tp(3, Math.max(1.1, ws[3] * .08)), C.sheen, .6);
  if (rim) s += brush(off(rim.q * .42, 1, N - 3), tp(N - 3, 3.5), rim.col, rim.a); return s;
}

export function momHead(o) {
  const k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 2, small = k < 130, dry = clamp(o.dry ?? 0), wet = clamp(o.wet ?? .35), C = momCol(dry), X = exprOf(MOM_EXPR, o.expr, "loving"), su = clamp(o.smileU ?? 0), lt = o.lt ?? 1, mode = o.hair ?? "loose", ink = C.ink;
  if (su > 0) { X.ms = lerp(X.ms, SMILE.ms, su); X.mw = lerp(X.mw, SMILE.mw, su); X.low = lerp(X.low, .12, su); X.bi = lerp(X.bi, .022, su); }
  const yaw = (((o.yaw ?? 0) + 540) % 360 + 360) % 360 - 180, s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = o.pitch ?? 0, roll = o.roll ?? 0, by = o.bodyYaw ?? yaw, gp = clamp(o.gape ?? 0), talk = clamp(o.talk ?? 0) * (1 - gp), blink = clamp(o.blink ?? 0);
  const cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R), front = Math.max(0, Math.cos(a * D2R)), lw = Math.max(2.2, .0195 * k), li = Math.max(1.2, .0118 * k);
  const Q = ([x, y], z = 0) => { const yy = y + sp * z * .85; return [o.x + (x * cr - yy * sr) * k, o.y + (x * sr + yy * cr) * k]; }, P = ([x, y], z = 0) => Q([x * s, y], z);
  const zf = (y) => .36 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * front) + .04, Pf = (p) => P(p, zf(p[1])), K = (q) => keyed(G[q], a);
  // a point ON the face: u = hh along the skin from the nose's line, v = height; -> [x, y, how much it faces us]
  const onFace = ([u, v]) => { const e = u / .37 + yaw * D2R, r = .375 * Math.sqrt(Math.max(.1, 1 - (v / .72) ** 2)) + .05 * Math.max(0, Math.sin(a * D2R)), jd = v > .3 ? gp * .5 * sm(.3, .46, v) : 0, p = Q([r * Math.sin(e), v + jd], .33 * Math.cos(e)); return [p[0], p[1], Math.cos(e)]; };
  // ---- skin with the jaw ----
  const sk = K("skin").map((p) => [...p]); if (a > 35 && a < 85) { const w = (a - 35) / 50, v = w ** 2.2; for (const i of [3, 4, 5, 6, 7, 8]) { const A = G.skin[1][i], B = G.skin[2][i]; sk[i] = [lerp(A[0], B[0], i === 4 ? v : lerp(v, w, .5)), lerp(A[1], B[1], w)]; } }
  const pr = sm(52, 74, a), jaw = talk * .03 + X.mo * .4 + gp * .5; for (const [i, w] of [[7, .12], [8, .55], [9, .95], [10, 1], [11, .82], [12, .34], [13, .05]]) sk[i][1] += jaw * w;
  if (gp > 0) { for (const i of [4, 5, 6, 12, 13]) sk[i][0] -= (sk[i][0] - .1 * front) * .07 * gp * (1 - pr); const g1 = sm(0, .35, gp) * pr; if (g1 > 0) { sk[7] = [lerp(sk[7][0], .13, g1), lerp(sk[7][1], .345 + .2 * gp, g1)]; sk[8] = [sk[8][0] - .11 * gp * pr, sk[8][1] + .16 * gp * pr]; sk[9][0] -= .12 * gp * pr; sk[10][0] -= .1 * gp * pr; sk[6][1] -= .012 * gp * pr; } }
  const notch = gp > .02 && pr > .5, skz = [.36, .3, .16, .14, .13, .13, .13, .14, .15, .17, .22, .26, .2, .1, .02, .3], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, notch ? [0, 6, 7, 8, 15] : [0, 15]);
  const capN = K("cap").map(([x, y], i) => [x, y]), cap = capN.map((p, i) => P(p, i > 3 && i < 9 ? -.1 : .02)), capD = curve(cap), hf = K("hairF"), hz = ([, y]) => .2 * front * clamp((.1 - y) * 3), hP = hf.map((p) => P(p, hz(p))), hD = curve(hP, HFC), at = {};
  const rim = o.rim && o.rim.a > 0 ? o.rim : null, rimw = Math.max(3, .011 * k);

  // ---- hair ----
  let backH = "", frontA = "", frontB = "";
  const lag = (d) => { if (!o.past) return [0, 0, 0]; const n0 = { x: o.x, y: o.y, roll }, A = { ...n0, ...o.past(t - d) }, B = { ...n0, ...o.past(t - 2 * d) }; return [1.25 * A.x - .25 * B.x - o.x, 1.25 * A.y - .25 * B.y - o.y, 1.25 * A.roll - .25 * B.roll - roll]; };
  const L4 = [0, 0, .05, .1, .15, .2, .24, .27].map((d) => d ? lag(d) : [0, 0, 0]);
  const lockPts = (phi, len, sd, out = 1) => {      // over the skull, then down to the REAL floor, late
    const e = (phi + yaw) * D2R, sx = Math.sin(e), cz = Math.cos(e) * .2, pts = [Q([.27 * sx, -.4], cz), Q([.43 * sx, -.1], cz * .4), Q([.425 * sx, .2], 0)], st = Math.max(.1, len - .22) / 5; let [x, y] = pts[2];
    for (let i = 0; i < 5; i++) { const u = (i + 1) / 5, ang = roll * (1 - sm(0, .55, u)) - sx * out * [7, 4, -2, -6, -4][i] + Math.sin(sd * 9.1 + i * (1.5 + hash(sd) * .9)) * [5, 10, 14, 18, 24][i] + Math.sin(t * 1.15 - i * .75 + sd * 3) * 1.5 * (i + 1) * .6; x += -Math.sin(ang * D2R) * st * k; y += Math.cos(ang * D2R) * st * k; const g = L4[i + 2]; pts.push([x + g[0] * u, y + g[1] * u * .5]); }
    return pts;
  };
  const len0 = o.hairLen ?? 1, drawLock = (phi, len, w, sd, tone = 0) => { const e = Math.sin((phi + yaw) * D2R); return rope(lockPts(phi, len, sd), w, C, { k, wet, small, seed: sd, tone, rim: rim && e * rim.side > .8 ? { q: -rim.side, col: rim.col, a: rim.a } : null }); };
  if (mode === "loose" || mode === "hood") {
    const L = mode === "hood" ? [[72, .95, .075], [-70, 1.05, .085], [84, 1.12, .12], [-83, 1.02, .115]] : [[70, 1.2, .06], [-71, 1.5, .075], [79, 1.95, .13], [-81, 1.7, .115], [92, 2.15, .12], [-93, 2.2, .15], [103, 1.7, .08], [-107, 2.0, .1], [116, 2.4, .16], [-120, 2.35, .14], [131, 2.1, .1], [-134, 2.45, .16], [145, 2.5, .16], [-149, 2.15, .1], [158, 2.2, .11], [-161, 2.5, .15], [172, 2.45, .16], [-174, 2.2, .12]];
    const it = L.map(([phi, len, w], i) => ({ phi, len: .22 + (len - .22) * len0, w, sd: i + 1, z: Math.cos((phi + by) * D2R) })).sort((p, q) => p.z - q.z);
    if (mode === "loose") { const [A, B] = [lockPts(105, 1.5 * len0, 3), lockPts(-105, 1.5 * len0, 5)], m = fillP(curve([...A, ...B.slice().reverse()], [0, 7, 8, 15]), C.hairS); if (a > 118) frontB += m; else backH += m; }
    for (const q of it) { const g = drawLock(q.phi, q.len, q.w, q.sd, [0, .1, -.35, .05, -.15][q.sd % 5]); if (q.z < -.12) backH += g; else if (Math.abs(q.phi) > 76 && a < 118) frontA += g; else frontB += g; }
  } else {      // round the head: "float" drifts, "pillow" lies
    const fl = mode === "float", R = o.hairR ?? (fl ? 1.45 : .95), N = 26, T = [];
    for (let i = 0; i < N; i++) { const h = hash(seed + i * 4.7), th = lerp(122, 418, (i + .5 + (h - .5) * .6) / N), sd = Math.cos(th * D2R) < 0 ? -1 : 1, upr = Math.max(0, -Math.sin(th * D2R)); T.push({ th, sd, L: (R - .3) * (1.35 - .5 * upr ** 2) * (.68 + .5 * hash(i * 2.3 + seed)), w: lerp(.135, .085, upr) * (.65 + .6 * h), h, i }); }
    T.sort((p, q) => hash(p.i * 9.1) - hash(q.i * 9.1)); const DR = fl ? 1 : 0;
    backH += fillP(curve([[-.3, .42], [-.62, .4], [-.85, .16], [-.78, -.16], [-.52, -.42], [-.1, -.6], [.3, -.55], [.66, -.34], [.84, -.05], [.76, .3], [.5, .46], [.2, .4]].map(([x, y], i) => { const z = (fl ? 1 : .84) * (1 + .03 * Math.sin(t * .8 + i * 1.7) * DR); return Q([x * z, y * z]); })), C.hairS);
    for (const q of T) { const r0 = .24, n = 11, st = (q.L + .16) / (n - 1), out = q.sd > 0 ? 360 - 12 : 180 + 12; let x = Math.cos(q.th * D2R) * r0, y = Math.sin(q.th * D2R) * r0 * 1.12 + .02; const pts = [Q([x, y])];
      for (let j = 1; j < n; j++) { const u = j / (n - 1), tg = q.sd > 0 && q.th < 270 ? out - 360 : out, ang = lerp(q.th, tg, sm(0, .6, u) * .6) + (fl ? 46 : 34) * Math.sin(u * (4.2 + 2.6 * q.h) + q.i * 2.4 - DR * t * .75) * sm(.08, .5, u) - q.sd * (q.h > .35 ? 95 : -70) * u ** 4; x += Math.cos(ang * D2R) * st; y += Math.sin(ang * D2R) * st; const g = L4[Math.min(7, j)], p = Q([x, y]); pts.push([p[0] + g[0] * u, p[1] + g[1] * u]); }
      backH += rope(pts, q.w, C, { k, wet: .7, small, seed: q.i, root: .9, tone: [0, .1, -.3, .05][q.i % 4] }); }
    if (fl || mode === "pillow") for (const [phi, l, w, sd] of [[74, 1.0, .07, 41], [-72, 1.3, .08, 43], [84, 1.5, .12, 45], [-83, 1.25, .11, 47]]) frontA += rope(lockPts(phi, l * (fl ? 1 : .8), sd, 3), w, C, { k, wet: .7, small, seed: sd });
  }

  // ---- ears ----
  const ear = (key, far) => { const [ex, ey, es] = K(key); if (far ? a > 24 : a > 112) return ""; const r = .082 * es, E1 = (l) => l.map(([x, y]) => P([ex + (far ? 1 : -1) * x * r * .8, ey + y * r], -.04)); if (!far) at.ear = P([ex, ey], -.04); const D = curve(E1([[-.6, -.6], [-.1, -1.05], [.6, -.95], [.95, -.25], [.75, .5], [.25, 1], [-.4, .9], [-.7, .35]])); return fillP(D, C.skin) + clip(D, fillP(curve(E1([[-.9, -1.1], [.6, -1.1], [.3, -.35], [-.05, .05], [.05, .5], [-.35, 1], [-1, .8]])), C.skinS, .7)) + line(D, lw * .8, ink) + (small ? "" : brush(E1([[.55, -.4], [.2, -.55], [-.1, -.2], [-.1, .25]]), [.2, 1, .9, .1].map((v) => v * li), mix(C.skinS, ink, .5))); };
  // ---- face ----
  let face = ""; const eyeAt = {};
  if (a < 150) {
    const S = lt, cx = .155 * Math.min(1.25, Math.sin(a * D2R) / .574) * s, tz = [[-.44, .15], [-.24, .2], [-.09, .155], [-.02, .08], [.05, .215], [.12, .232], [.2, .17], [.265, .15], [.32, .105], [.385, .145], [.45, .07], [.54 + gp * .5, 0]];
    let f = fillP(curve([...tz.map(([y, x]) => Q([cx + S * x, y], .1)), Q([S * .8, .8]), Q([S * .8, -.5])], [0, 11, 12, 13]), C.skinS, .62);                                   // the hand-cut shadow side
    f += `<g transform="translate(${R1(S * .012 * k)},${R1(.034 * k)})">${fillP(hD, C.skinS, .8)}</g>`;
    f += fillP(curve([[-.36, .5 + jaw * .75], [-.12, .458 + jaw], [.08, .455 + jaw], [.3, .4 + jaw * .8], [.5, .5 + jaw], [.1, .7 + jaw], [-.3, .7 + jaw]].map(([x, y]) => P([x + .12 * Math.sin(a * D2R), y], .2))), C.skinS, .5);                              // under the lower lip and the chin's edge
    if (dry > .5) { const h = sm(.5, 1, dry); for (const d of [-1, 1]) { const q = [[.16, .19], [.27, .15], [.33, .2], [.29, .31], [.2, .4], [.17, .32]].map(([u, v]) => onFace([u * d, v])); if (q.every((p) => p[2] > -.1)) f += fillP(curve(q), M.mdryS, .55 * h); const e = [[.12, -.3], [.3, -.26], [.36, -.1], [.27, -.13]].map(([u, v]) => onFace([u * d, v])); if (e.every((p) => p[2] > 0)) f += fillP(curve(e), M.mdryS, .3 * h); } }
    for (const [b, w] of [["blush", 1], ["blushF", 1 - sm(20, 60, a) * .6]]) if (a < 112 && !(b === "blushF" && a > 60) && X.bl > .02) { const p = Pf(K(b)), rx = .088 * k * (b === "blushF" ? w * Math.max(.5, front) : 1), op = X.bl * (1 - sm(.1, .6, dry)); f += [[1.15, .1], [.82, .16]].map(([z, q]) => fillP(curve(blob(...p, rx * z, .066 * k * z, seed + z, .03)), C.blush, q * op * 1.5)).join(""); }
    if (!small) for (const [u, v, l] of [[-S * .2, -.22, .1], [-S * .24, .155, .09]]) { const q = [0, .5, 1].map((i) => onFace([u - S * .02 + i * l * .9 * S * -.3, v - Math.sin(i * Math.PI) * .012 + i * .03])); if (q[0][2] > .3) f += brush(q, [.1, 1, .1].map((z) => z * .02 * k), C.skinL, .5 + .5 * wet); }
    // cracks under eyes, brows and lips
    if (!small || dry > .3) f += cracks(FACE, onFace, reachOf(dry), { w: Math.max(1.1, .0078 * k), col: mix(M.crack, ink, .15), salt: sm(.2, .8, dry), grain: .013 * k });
    let fe = "", br = "", nb = "", under = "";
    const lookL = [clamp((o.look?.[0] ?? 0) * s * cr + (o.look?.[1] ?? 0) * sr * s + X.lx, -1.2, 1.2), clamp((o.look?.[1] ?? 0) * cr - (o.look?.[0] ?? 0) * sr + X.ly, -1.2, 1.2)], q = { Pf, k, blink, look: lookL, C, ink, li, small, dry, wet };
    for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { const e = K(key), vis = key === "eyeN" ? a < 112 : a < 58; eyeAt[key] = Pf(e); if (!vis) continue; const [u0, e0] = eye(e, side, X, q); under += u0; fe += e0; br += brow(e, side, X, q, keyed(G.browY, a)); }
    // ---- nose
    { const N0 = K("nose"), op = 1 - sm(58, 74, a), fr = sm(0, 24, a), col = mix(C.skinS, ink, .5), nn = N0.map((r, i) => a < 24 ? [r[0] * (S * s > 0 ? 1 : lerp(-1, 1, fr)), r[1]] : r), tipx = lerp(0, N0[2][0], fr);
      if (op > .02) { nb += fillP(curve([nn[0], nn[1], nn[2], [nn[3][0], nn[3][1] + .004], [lerp(nn[3][0], tipx, .4) - .03 * fr, nn[3][1] - .012], [nn[2][0] - .035 * Math.sign(nn[2][0] - .005), nn[2][1] - .03]].map(Pf), [0, 3]), C.skinS, .75 * op) + brush(nn.slice(1).map(Pf), [.004, .013, .006].map((v) => v * k), col, op * .9);
        for (const d of [-1, 1]) { const x = lerp(d * .026, N0[3][0] - .012 + d * .024, fr); nb += brush([[x - .011, .221 + d * .0], [x, .213], [x + .011, .221]].map(Pf), [.3, 1, .3].map((v) => v * .012 * k), mix(C.skinS, ink, .72), op * (d > 0 ? 1 - .5 * fr : 1)); }
        nb += brush([[tipx - .02 * (1 - fr) - .022 * fr, .17], [tipx - .004 - .012 * fr, .162], [tipx + .012 - .012 * fr, .172]].map(Pf), [.2, 1, .2].map((v) => v * .016 * k), C.skinL, op * .9); }
      else if (a < 108) nb += brush([[.418, .222], [.432, .213], [.446, .216]].map(Pf), [.2, 1, .2].map((v) => v * .014 * k), mix(C.skinS, ink, .72), 1 - sm(95, 108, a)); }
    const mth = mouth(K("mouth"), X, talk, gp, { ...q, a, pr, t, notch, skP, P }), beads = wet > .05 && !small ? wetFace(onFace, wet, k, t, seed, mode) : "";
    const [e1, o1] = [1 - sm(50, 78, a), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]], near = [11, 12, 13].map((i) => skP[i]);
    if (notch) { const A = skP[6], B = skP[8], cn = skP[7], far = [lerp(A[0], B[0], .3) - s * .05 * k * gp, lerp(A[1], B[1], .35)], far2 = [lerp(A[0], B[0], .75) - s * .07 * k * gp, lerp(A[1], B[1], .75)], D = curve([A, far, far2, B, [lerp(cn[0], B[0], .4), lerp(cn[1], B[1], .55)], cn, [lerp(cn[0], A[0], .5), lerp(cn[1], A[1], .62)]], [0, 3, 5]);
      face += fillP(D, C.skinS) + clip(D, mouthIn(D, A, B, cn, far, far2, k, s, C, gp)) + line(curve([A, far, far2, B], [], false), lw * .8, ink); }
    face += fillP(skD, C.skin) + clip(skD, under0(f, under) + nb + fe + (notch ? "" : mth) + beads) + (notch ? "" : "");
    // outline: full round the face, gone along the near jaw in profile
    const outP = o1.map((i) => skP[i]); face += line(curve(e1 > .5 ? outP.concat(near.slice(1), [skP[14]]) : outP, notch ? [5, 6, 7] : [], false), lw, ink); if (e1 <= .5) face += (e1 > .02 ? brush([outP[9], ...near], [1, 1, .9, .7].map((v) => v * lw * e1 * 2), ink) : "") + brush([outP[10], [lerp(near[0][0], near[1][0], .55), lerp(near[0][1], near[1][1], .45)], [lerp(near[0][0], near[1][0], .95), lerp(near[0][1], near[1][1], .95)]], [lw, lw * .5, .3], ink);
    if (notch) face += brush([skP[5], skP[6], [lerp(skP[6][0], skP[7][0], .5), lerp(skP[6][1], skP[7][1], .4)], skP[7]], [.2, 1, .7, .3].map((v) => v * .02 * k), C.lip, .9) + brush([skP[7], [lerp(skP[8][0], skP[7][0], .4), lerp(skP[8][1], skP[7][1], .4)], skP[8], [lerp(skP[8][0], skP[9][0], .3), lerp(skP[8][1], skP[9][1], .3)]], [.3, .7, 1, .2].map((v) => v * .022 * k), C.lip, .9);
    if (rim) { const id = rim.side * s > 0 ? [1, 2, 3, 4, 5] : [14, 13, 12, 11]; if (!(id[0] === 14 && a > 45)) face += clip(skD, brush(id.map((i) => P([sk[i][0] - (rim.side * s > 0 ? .008 : -.008), sk[i][1]], skz[i])), id.map((_, i) => rimw * [.3, 1, 1, .8, .1][i]), rim.col, rim.a)); }
    face += br;
  }
  // ---- the hair on the skull: parting, wet strands, sheen ----
  let sh = fillP(curve([[17, .05], [16, .05], [15, .04], [14, .04], [13, .035], [12, .03], [11, .02], [10, .03], [9, .035], [8, .04], [7, .04], [6, .05], [5, .05]].map(([i, e]) => P([hf[i][0], hf[i][1] - .012], hz(hf[i]))).concat([5, 7, 9, 11, 13, 15, 17].map((i) => P([hf[i][0] * 1.06, hf[i][1] - .075], hz(hf[i])))), [0, 6, 12, 13, 16, 19]), C.hairS, .8);
  if (!small && a < 124) for (const [side, n] of [[1, 5], [-1, 5]]) for (let j = 0; j < n; j++) { const u = (j + .7) / n, I = side > 0 ? [0, 1, 2, 3, 4, 5] : [22, 21, 20, 19, 18, 17], N1 = side > 0 ? [11, 10, 9, 8, 7, 6] : [11, 12, 13, 14, 15, 16], pts = I.map((i, q) => { const A = hf[i % 22], B = hf[N1[q]]; return P([lerp(A[0], B[0], u), lerp(A[1], B[1], u)], hz(A)); }); sh += brush(pts, [.1, .9, 1, 1, .8, .1].map((v) => v * li * (j % 2 ? .9 : 1.05)), j % 2 ? C.sheen : C.hairS, j % 2 ? .55 : 1); if (j % 2) sh += brush(pts.slice(1, 4), [.1, 1, .1].map((v) => v * .012 * k), C.sheen, .9); }
  if (!small && a >= 124) for (let j = 0; j < 7; j++) { const u = (j - 3) / 3.6; sh += brush([[-.02 + u * .12, -.47], [u * .3, -.36], [u * .39, -.15], [u * .42, .1], [u * .4, .36]].map((p) => Q(p)), [.1, .8, 1, .8, .1].map((v) => v * li * 1.2), j % 2 ? C.sheen : C.hairS, .7); }
  if (rim) { const I = rim.side * s > 0 ? [1, 2, 3, 4] : [21, 20, 19, 18]; sh += brush(I.map((i) => P([hf[i][0] * .975, hf[i][1] * .975 + .004], hz(hf[i]))), [.1, 1, 1, .2].map((v) => v * rimw), rim.col, rim.a); }
  let hair = fillP(hD, C.hair) + clip(hD, sh) + line(hD, lw * .9, ink);
  // forehead wisps: wet, stuck to the skin; they swing a little when the air moves them
  if (a < 105 && (k > 90)) for (const [u0, u1, v1, w, sd, c] of [[.02, .075, .115, .02, 1, .05], [.03, .27, .2, .026, 2, .09], [-.02, -.3, .33, .028, 3, -.1], [.01, -.13, -.09, .018, 4, -.05], [.03, .34, .42, .022, 5, .07]]) { const sw = Math.sin(t * .9 + sd * 2.1) * .006, p = [0, .22, .45, .7, 1].map((q) => onFace([lerp(u0, u1, q ** .8) + c * Math.sin(q * Math.PI) * .8 + Math.sin(q * 6 + sd) * .01 + sw * q, lerp(-.42, v1, q)])); if (p.some((q) => q[2] < .08)) continue; const ww = [.7, 1, .9, .6, .05].map((v) => v * w * k); hair += brush(p, ww.map((v) => v + li * .8), ink) + brush(p, ww.map((v) => v * .8), C.hair) + (small ? "" : brush(p.slice(1, 4), [.1, .3, .1].map((v) => v * w * k), C.sheen, .8)); }
  const over = a > 118, capS = fillP(capD, a < 118 ? C.hairS : C.hair) + line(capD, lw, ink), cp = capN[0];
  Object.assign(at, { crown: P(cp, .02), chin: skP[10], mouth: Pf([K("mouth")[0], K("mouth")[1] + gp * .2]), nose: Pf(K("nose")[2]), neckTop: P(K("neck"), -.02) }); at.ear ??= P(K("ear").slice(0, 2), -.04);
  const bk2 = (e) => e ?? P([0, .05]); at.eyeL = bk2(s > 0 ? eyeAt.eyeN : eyeAt.eyeF); at.eyeR = bk2(s > 0 ? eyeAt.eyeF : eyeAt.eyeN);
  if (o.owner !== null) logHead({ owner: o.owner ?? "mom", head: [o.x, o.y], rot: roll, headH: k, headW: .8 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: o.neckBase ?? P([K("neck")[0], K("neck")[1] + .35], -.05), k: 1, view: a < 60 ? "front" : a < 112 ? "side" : "back", hidden: true });
  return { back: backH, front: capS + (over ? "" : frontA) + ear("earF", true) + ear("ear", false) + face + hair + (over ? frontA : "") + frontB, at };
}
const under0 = (f, u) => f + u;

// ---------- the eye. u -.5 outer corner, +.5 inner; v in hh ----------
const EU = [[-.5, .012], [-.37, -.048], [-.13, -.08], [.13, -.078], [.35, -.036], [.5, .032]], EL = [[.5, .032], [.3, .058], [.04, .07], [-.26, .056], [-.5, .012]];
const PU = [[-.5, .006], [-.3, -.045], [-.02, -.07], [.25, -.07], [.43, -.05], [.5, -.01]], PL = [[.5, -.01], [.45, .05], [.33, .068], [-.05, .05], [-.5, .006]];
function eye(e, side, X, q) {
  const [cx, cy, w, hs, pr] = e, { Pf, k, C, ink, li, small, dry } = q, B = q.blink, near = side < 0 ? 1 : -1, c = ([u, v]) => Pf([cx + near * u * w, cy + v]);
  const mx = (A, Z) => A.map((p, i) => [lerp(p[0], Z[i][0], pr), lerp(p[1], Z[i][1], pr) * hs]), U0 = mx(EU, PU), L0 = mx(EL, PL), base = (u) => lerp(.018, .0, pr) + (u + .5) * lerp(.012, 0, pr), shut = (u) => base(u) + .034 * (1 - Math.min(1, 4 * u * u)) - X.low * .02;
  const lo = (p) => [p[0], lerp(base(p[0]) + (p[1] - base(p[0])) * (1 - X.low * .75), shut(p[0]), B * .8)], up = (p) => { const op = X.open >= 1 ? 1 + (X.open - 1) * .6 : X.open, v = base(p[0]) + (p[1] - base(p[0])) * op, z = lerp(shut(p[0]), v, op < .35 ? clamp(op / .35) : 1); return [p[0], lerp(z, shut(p[0]), B)]; };
  const U = U0.map(up), L = L0.map(lo), D = curve(U.concat(L.slice(1, -1)).map(c), [0, 5]), opn = Math.min(1, X.open / .35) * (1 - B), dark = mix(C.skinS, ink, .55); let un = "", s = "";
  // the shadowed socket: the tired mauve ring of the key; deeper when she dries
  un += fillP(curve([[-.66, -.02], [-.35, -.105], [.1, -.125], [.55, -.08], [.66, .02], [.5, .1], [.1, .135], [-.35, .115]].map(c)), mix(C.skinS, C.lip, .3), .34 + .3 * dry) + (small ? "" : fillP(curve([[.52, .04], [.3, .075], [0, .09], [-.3, .076], [-.4, .085], [-.05, .13], [.35, .115]].map(c), [0]), mix(C.skinS, C.lip, .35), .45 + .3 * dry));
  if (!small) s += brush(U.slice(0, 5).map(([u, v], i) => c([u * 1.02, v - .02 - .018 * Math.sin(i / 4 * Math.PI) * (1 - .2 * B)])), [.1, .8, 1, .7, .1].map((v) => v * li * .85), dark, .9);
  if (opn > .06) {
    let i0 = fillP(D, mix(E.eyeWhite, C.skinS, .08 + .1 * dry)); const rx = lerp(.06, .036, pr) * (side > 0 ? .72 + .28 * Math.min(1, w / .2) : 1), ry = lerp(.066, .064, pr), ix = cx + lerp(.004 * near, .24 * w, pr) + q.look[0] * lerp(.2 * w, q.look[0] < 0 ? .34 * w : .06 * w, pr), iy = cy - .006 + q.look[1] * .03, [x, y] = Pf([ix, iy]);
    i0 += fillP(curve(U.concat(U.slice().reverse().map(([u, v]) => [u, v + .026 * opn])).map(c), [0, 5, 6, 11]), mix(C.skinS, ink, .25), .6);
    i0 += oval(x, y, rx * k, ry * k, mix(E.iris, ink, .5)) + oval(x, y + ry * .05 * k, rx * .86 * k, ry * .87 * k, E.iris) + (small ? "" : fillP(curve([[-.7, .15], [-.35, .42], [0, .5], [.35, .42], [.7, .15], [.5, .62], [0, .84], [-.5, .62]].map(([p, r]) => [x + p * rx * k, y + r * ry * k]), [0, 4]), E.irisL)) + oval(x, y - ry * .03 * k, rx * .5 * k, ry * .52 * k, "#0d0710");
    const g = (small ? .3 : .24) * .06 * k; i0 += `<path d="${curve(blob(x - rx * .34 * k, y - ry * .38 * k, g * lerp(1, .75, pr), g * 1.12, 3, .06, 7))}" fill="${E.point}"/>`;
    s += clip(D, i0) + (small ? "" : brush(L.slice(1, 4).map(([u, v]) => c([u, v - .006])), [.2, 1, .2].map((v) => v * li * .8), E.point, (.35 + .5 * q.wet) * opn * (1 - .7 * dry)));
  }
  if (!small) s += brush((pr > .6 ? L.slice(1) : L).map(c), [.3, .8, 1, .8, .5].slice(pr > .6 ? 1 : 0).map((v) => v * li * (opn > .06 ? .9 : .15)), dark);
  const W = .027 * k * (1 - .2 * B) * (1 - .15 * pr), u0 = U[0], u5 = U[5]; s += brush([c([u0[0] - .09, u0[1] + .006 + B * .006]), ...U.map(c), c([u5[0] + lerp(.03, .07, pr), u5[1] + lerp(.008, -.016, pr) * (1 - B)])], [.06, .5, .9, 1, .95, .7, .34, .05].map((v) => v * W), ink);
  if (dry > .6 && !small) { const z = sm(.6, 1, dry); for (let i = 0; i < 9; i++) { const j = i < 5 ? U : L, f = i < 5 ? i / 4.2 * 4.4 : (i - 5) / 3 * 3, n = Math.min(j.length - 2, Math.floor(f)), p = c([lerp(j[n][0], j[n + 1][0], f - n), lerp(j[n][1], j[n + 1][1], f - n) + (i < 5 ? -.012 : .01)]), r = (.007 + .008 * hash(i * 3.3 + side)) * k * z; s += fillP(curve(blob(p[0], p[1], r * 1.2, r * .8, i, .35, 6), [0, 2, 4]), M.salt, .95); } }
  return [un, s];
}
function brow(e, side, X, q, by) { const [cx, cy, w] = e, { Pf, k, C, ink } = q, f = w / .2, near = side < 0 ? 1 : -1, sk = X.skew * (side < 0 ? .024 : -.012), p = ([x, y], l, kn = 0) => Pf([cx + near * (x + kn * .022 * X.bk) * f, cy + by + y - l - sk + q.blink * .006]); return brush([p([-.112, .052], X.bo), p([-.07, .012], (X.bo + X.ba) / 2), p([-.01, -.006], X.ba), p([.05, .002], (X.ba + X.bi) / 2), p([.088, .018], X.bi, 1)], [.08, .55, .85, 1, .45].map((v) => v * .0215 * k), mix(C.hair, ink, .3), 1); }

// ---------- the mouth ----------
function mouth(m, X, talk, gp, q) {
  const [cx, cy, wn, wf] = m, { Pf, k, C, ink, li, small, a, pr, t, dry } = q; if (a > 110) return "";
  // three real shapes come out of `talk`: small, open, round
  const rd = talk * sm(.35, .9, .5 + .5 * Math.sin(t * 8.3 + 1.1 * Math.sin(t * 3.1))), mr = Math.max(X.mr, rd * .85), wide = X.mw * (1 - rd * .34) * (1 - .14 * gp) * (1 - .1 * X.kiss), mo = X.mo + talk * lerp(.075, .06, rd) + gp * .52, N = 9, bow = X.ms * .03 * (1 - .4 * pr) * (1 - gp * .9), upL = [], loL = [], fl = 1 - pr;
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, wu = (u < 0 ? wn : wf) * wide, y0 = cy + bow * ((1 - Math.abs(u) ** 2.2) * 2 - 1), r = Math.sqrt(Math.max(0, 1 - u * u)), op = lerp(Math.pow(Math.max(0, 1 - u * u), .8), r, Math.max(mr, gp)); upL.push([cx + u * wu, y0 - op * (mo * (gp > .05 ? .08 : .22))]); loL.push([cx + u * wu * (1 + .1 * gp), y0 + op * mo * (gp > .05 ? .86 : .78)]); }
  const lipC = mix(C.skin, C.lip, .62), lipD = mix(C.skin, C.lip, .84), th = (1 - .62 * X.press) * (1 + .35 * X.kiss), hU = (u) => (.021 * (1 - Math.abs(u) ** 1.7) - .007 * Math.exp(-((u / .16) ** 2))) * th, hL = (u) => .034 * Math.max(0, 1 - Math.abs(u / .86) ** 2.2) * th; let s = "";
  const uOf = (i) => i / (N - 1) * 2 - 1, top = upL.map(([x, y], i) => [x, y - hU(uOf(i)) - .002]), bot = loL.map(([x, y], i) => [x, y + hL(uOf(i)) + .002]);
  s += fillP(curve([...top, ...upL.slice(1, -1).reverse()].map(Pf), [0, 8]), lipD) + fillP(curve([...loL, ...bot.slice(1, -1).reverse()].map(Pf), [0, 8]), lipC);
  if (!small) s += brush(bot.slice(2, 7).map(([x, y]) => Pf([x, y + .006])), [.1, .7, 1, .7, .1].map((v) => v * .013 * k), C.skinS, .9) + brush([[cx - wn * .34, loL[3][1] + hL(-.3) * .4], [cx - wn * .1, loL[4][1] + hL(0) * .42], [cx + wf * .16, loL[5][1] + hL(.2) * .4]].map(Pf), [.1, 1, .1].map((v) => v * .011 * k), C.skinL, (.3 + .5 * q.wet) * (1 - dry));
  if (mo > .008) {
    const D = curve([...upL, ...loL.slice(1, -1).reverse()].map(Pf), [0, 8]); let z = fillP(D, M.mouthD);
    if (gp > .05) { const y1 = Math.max(...loL.map((p) => p[1])), w = (wn + wf) / 2 * wide; z += fillP(curve([...upL, ...upL.slice().reverse().map(([x, y], i) => [x, y + .05 * gp + .012])].map(Pf), [0, 8, 9, 17]), M.gum) + fillP(curve([[-.9, -.02], [-.62, -.1], [0, -.125], [.62, -.1], [.9, -.02], [0, .06]].map(([u, v]) => Pf([cx + u * w, y1 + v * gp]))), M.gum) + fillP(curve([[-.5, .0], [-.4, -.13], [0, -.17], [.4, -.13], [.5, .0]].map(([u, v]) => Pf([cx + u * w, y1 + v * gp]))), mix(M.gum, C.lip, .5)) + teeth(upL.slice(1, 8).map(([x, y]) => [x, y + .012]), .038 * sm(.05, .4, gp), Pf, ink, li) + teeth(loL.slice(2, 7).map(([x, y]) => [x, y - .012]), -.026 * sm(.1, .5, gp), Pf, ink, li); }
    else z += mo > .03 && !small ? fillP(curve([...upL.slice(1, 8), ...upL.slice(1, 8).reverse().map(([x, y]) => [x, y + Math.min(.016, mo * .24)])].map(Pf), [0, 6, 7, 13]), mix(E.eyeWhite, M.mouthD, .18)) + fillP(curve([[-.6, .02], [-.3, -.02], [.1, -.024], [.5, .0], [0, .05]].map(([u, v]) => Pf([cx + u * wn * wide, Math.max(...loL.map((p) => p[1])) + v]))), mix(M.gum, C.lip, .55)) : "";
    s += clip(D, z) + line(D, li * 1.05, mix(C.lip, ink, .7));
  } else { const L = upL.map(Pf); s += brush(L, [.35, .8, 1, .85, .7, .85, 1, .8, .35].map((v) => v * .0145 * k), mix(C.lip, ink, .62)); }
  // where the smile ends: a small dent and the soft fold of the cheek
  const g = clamp((X.ms - .55) * 1.3) * (1 - gp); if (g > .02 && !small) for (const d of [-1, 1]) { if (d > 0 && a > 45) continue; const [x, y] = d < 0 ? upL[0] : upL[8], f = d > 0 ? Math.max(.4, 1 - a / 60) : 1; s += brush([[x - d * .006, y - .018], [x + d * .006 * f, y - .001], [x + d * .004 * f, y + .017]].map(Pf), [.15, 1, .15].map((v) => v * .013 * k * g), mix(C.skinS, ink, .6)) + brush([[x + d * .014 * f, y - .098], [x + d * .04 * f, y - .05], [x + d * .038 * f, y + .006]].map(Pf), [.1, .9, .1].map((v) => v * .011 * k * g), mix(C.skinS, ink, .16), .85); }
  if (gp > .05 && !small) for (const d of [-1, 1]) { if (d > 0 && a > 45) continue; const w = d < 0 ? wn : wf, f = d > 0 ? Math.max(.4, 1 - a / 60) : 1; for (const [e, y1] of [[.05, .3], [.095, .42]]) s += brush([[cx + d * (w * wide * .92 + e * f), cy - .1], [cx + d * (w * wide * 1.02 + e * f), cy + y1 * .4 * gp], [cx + d * (w * wide * .86 + e * f), cy + y1 * gp]].map(Pf), [.1, 1, .1].map((v) => v * .012 * k * gp), mix(C.skinS, ink, .3), .8); }
  if (dry > .5 && !small) { const z = sm(.5, .85, dry); let d = ""; for (const [u, l] of [[-.45, .7], [.06, 1.5], [.5, .9]]) { const i = (u + 1) * 4, n = Math.floor(i), f = i - n, x = lerp(loL[n][0], loL[n + 1][0], f), y = lerp(loL[n][1], loL[n + 1][1], f), y2 = lerp(upL[n][1], upL[n + 1][1], f), A = Pf([x, y]), B1 = Pf([x + .005, y + .018 * z * l]), C1 = Pf([x - .003, y + .036 * z * l]), D1 = Pf([x + .008, y2 - .012 * z * l]); d += `M${R1(A[0])},${R1(A[1])}L${R1(B1[0])},${R1(B1[1])}L${R1(C1[0])},${R1(C1[1])}M${R1(A[0])},${R1(A[1])}L${R1(D1[0])},${R1(D1[1])}`; } s += line(d, .0065 * k, mix(M.crack, ink, .2)); }
  return s;
}
const teeth = (row, h, Pf, ink, li) => { let d = ""; for (let i = 0; i < row.length - 1; i++) { const [a, b] = [row[i], row[i + 1]], cn = i === 1 || i === row.length - 3 ? 1.5 : 1; d += curve([a, b, [lerp(a[0], b[0], .78), b[1] + h * cn], [lerp(a[0], b[0], .3), a[1] + h * cn * 1.02]].map(Pf), [0, 1, 2, 3]); } return `<path d="${d}" fill="${M.tooth}" stroke="${ink}" stroke-width="${R1(li * .7)}" stroke-linejoin="round"/>`; };
function mouthIn(D, A, B, cn, far, far2, k, s, C, gp) {      // the open jaw from the side
  const L = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)], off = (p, x, y) => [p[0] + x * k * s, p[1] + y * k], up = [L(cn, A, .3), L(cn, A, .5), L(cn, A, .68), L(cn, A, .84), A], lo = [L(cn, B, .34), L(cn, B, .55), L(cn, B, .76), L(cn, B, .94)], id = (p) => p; let z = fillP(D, M.mouthD);
  z += fillP(curve([off(cn, -.04, -.1), ...up.map((p) => off(p, 0, .055 * gp)), off(A, .1, -.02), off(cn, -.1, -.2)]), M.gum) + fillP(curve([off(cn, -.02, .1), off(L(cn, B, .3), .02, -.05 * gp), off(L(cn, B, .62), .02, -.085 * gp), off(L(cn, B, .9), -.02, -.05 * gp), off(B, .05, .05), off(cn, 0, .4)]), mix(M.gum, C.lip, .45));
  const T = (P, h) => { let d = ""; for (let i = 0; i < P.length - 1; i++) d += curve([P[i], P[i + 1], [lerp(P[i][0], P[i + 1][0], .7), P[i + 1][1] + h * k * (i === 1 ? 1.3 : 1)], [lerp(P[i][0], P[i + 1][0], .25), P[i][1] + h * k]], [0, 1, 2, 3]); return `<path d="${d}" fill="${M.tooth}" stroke="${C.ink}" stroke-width="${R1(Math.max(1, .009 * k))}" stroke-linejoin="round"/>`; };
  return z + T(up.map((p) => off(p, -.008, .006)), .04 * sm(.05, .4, gp)) + T(lo.map((p) => off(p, -.008, .0)), -.03 * sm(.05, .4, gp));
}
// water on the skin: thin runs with a bead at the end; they creep, swell and are gone at the jaw (nothing falls)
function wetFace(onFace, wet, k, t, seed, mode) {
  let s = ""; if (mode === "float") return ""; const W = [[-.2, -.18, .3], [.25, -.12, .24], [.13, .2, .2], [-.27, .15, .22], [-.06, -.3, .16], [.02, .39, .07]];
  W.forEach(([u, v, l], i) => { const z = clamp(wet * 6 - i * .75) * wet; if (z < .05) return; const p = ((t / (7 + i * 1.3) + hash(seed + i * 2.7)) % 1 + 1) % 1, y = v + l * (.25 + .75 * p), y0 = y - Math.min(.13, l * p + .03), g = z * sm(0, .12, p) * (1 - sm(.9, 1, p)), q = [y0, lerp(y0, y, .5), y].map((yy, j) => onFace([u + Math.sin(yy * 14 + i) * .008, yy])); if (q[2][2] < .25 || g < .05) return; const r = .011 * k * (.7 + .5 * hash(i)) * (.6 + .4 * g), [x, yy] = q[2];
    s += brush(q, [.2, .55, 1].map((w) => w * r * 1.1), M.wet, .75 * g) + fillP(curve([[x, yy - r * 1.7], [x + r * .85, yy + r * .1], [x + r * .5, yy + r * .95], [x - r * .5, yy + r * .95], [x - r * .85, yy + r * .1]], [0]), M.wet, g) + line(curve([[x - r * .85, yy + r * .1], [x - r * .5, yy + r * .95], [x + r * .5, yy + r * .95], [x + r * .85, yy + r * .1]], [], false), Math.max(1, r * .28), mix(M.mskinS, SK.INK, .45), g) + oval(x - r * .2, yy + r * .1, r * .24, r * .32, "#ffffff", g); });
  return s;
}
export function momBody(pose, st) { const { x, y, k } = st; return { back: "", front: `<path d="M${x - k * .8} ${y}Q${x} ${y - k * .6} ${x + k * .8} ${y}V${y + 2 * k}H${x - k * .8}Z" fill="${M.dress}" stroke="${SK.INK}" stroke-width="5"/>`, hands: "", at: { neck: [x, y], headAt: { x, y: y - k * .55, k, yaw: 0, roll: 0 }, shoulderL: [x - k * .6, y], shoulderR: [x + k * .6, y], handL: st.handL ?? [x - k, y + k], handR: st.handR ?? [x + k, y + k] } }; }
