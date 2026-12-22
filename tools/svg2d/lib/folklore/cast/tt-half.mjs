// Teke Teke: TEKE TEKE herself, the HALF BODY (her and Hana), the blue sheet, shoes, dots, frost hand, grip, frame 0. A1, 22 Dec 2026. Truth: design/ref/monster-sheet-v2 + DESIGN.md 1, 2, 7.
// ============================== USAGE ==============================   TT.resetIds() + TT.mood() first, once per frame. Screen px everywhere, k = px per hh (head height). dir: 1 faces screen right, -1 left.
import * as TT from "../../legend-tt-look.mjs";
import * as TP from "../../legend-tt-plan.mjs";
import { logArm } from "../../limbs.mjs";
import { chain, follow } from "../stock/life.mjs";
import { D, f1, l2, sm, jit, dist, path, poly, tube, sample, line, fill, lw, solid, needles, torn, tuft, icicle, crackPts } from "./tt-ink.mjs";
import { tekeHead, eyesInDark } from "./tt-teke.mjs";
import { sheet, shoes, shoe, dots, eyelet, ropeAlong } from "./tt-sheet.mjs";
import { paw, grip, frostHand, PAWS, skinOf } from "./tt-paw.mjs";
export { tekeHead, eyesInDark, sheet, shoes, shoe, dots, eyelet, ropeAlong, paw, grip, frostHand, PAWS };
const { M, E, hash, lerp, clamp, mix } = TT;

// ---------- POSES, hh from the anchor (0,0 = the ground / edge / table top midway between the elbows). Faces screen right / us. n = near arm (drawn over the trunk), f = far arm: [shoulder, elbow, wrist], hand [pose, ang, side]
// spine: neck base -> belt; w: half widths there; ba = the belt's way across (deg, 0 = the spine's own normal)
const T_ = {
  prop: { n: [[-.28, -1.98], [-.2, 0], [.92, -.1]], nh: ["plant", 4, 1], f: [[.12, -2.08], [.62, -.06], [1.56, -.2]], fh: ["plant", 6, 1], spine: [[.12, -1.62], [-.35, -1.78], [-.98, -1.72], [-1.55, -1.22], [-1.92, -.6]], w: [.34, .44, .4, .2, .23], head: [.78, -1.24], hy: 62, hr: 8, view: "side", sheet: [-4.1, -.02] },
  prop34: { n: [[-.66, -2.02], [-1.12, 0], [-.42, -.02]], nh: ["plant", 6, 1], f: [[.62, -2.12], [1.02, -.08], [.42, -.0]], fh: ["plant", 176, -1], spine: [[.02, -1.66], [.3, -1.98], [.92, -1.88], [1.36, -1.3], [1.6, -.66]], w: [.5, .56, .46, .26, .26], head: [-.02, -1.16], hy: -6, hr: 14, view: "three", sheet: [3.4, -.1] },
  front: { n: [[-.74, -2.0], [-1.0, 0], [-.52, .12]], nh: ["plant", 38, 1], f: [[.76, -2.06], [1.02, -.04], [.62, .06]], fh: ["plant", 146, -1], spine: [[0, -1.72], [.04, -2.06], [.1, -2.2], [.14, -1.9], [.16, -1.3]], w: [.62, .6, .42, .24, .2], head: [0, -1.22], hy: 0, hr: 0, view: "front", sheet: null },
  sill: { n: [[-.56, -1.3], [-.66, 0], [.02, -.06]], nh: ["flat", 2, 1], f: [[.56, -1.36], [.68, -.0], [.12, -.05]], fh: ["flat", 178, -1], spine: [[0, -1.36], [0, -.98], [0, -.6], [0, -.2], [0, .18]], w: [.44, .5, .44, .36, .34], head: [0, -1.9], hy: 0, hr: 0, view: "up", sheet: null },
  table: { n: [[-.6, -1.2], [-.72, 0], [-.18, -.5]], nh: ["flat", -62, 1], f: [[.6, -1.26], [.74, 0], [.22, -.5]], fh: ["flat", 242, -1], spine: [[0, -1.3], [0, -.92], [0, -.56], [0, -.2], [0, .12]], w: [.44, .5, .44, .36, .34], head: [0, -1.4], hy: 0, hr: 0, view: "up", sheet: null },
  sillSide: { n: [[-.3, -1.02], [.02, 0], [.74, -.1]], nh: ["flat", 4, 1], f: [[-.12, -1.08], [.22, -.02], [.9, -.14]], fh: ["flat", 4, 1], spine: [[-.26, -1.16], [-.34, -.82], [-.44, -.5], [-.52, -.16], [-.56, .16]], w: [.26, .35, .31, .27, .28], head: [-.02, -1.68], hy: 88, hr: 0, view: "side", sheet: null },
};
const H_ = {
  prop: { n: [[-.12, -1.42], [-.18, 0], [.62, -.09]], nh: ["flat", 4, 1], f: [[.16, -1.46], [.42, -.05], [1.12, -.16]], fh: ["flat", 4, 1], spine: [[.1, -1.36], [-.3, -1.36], [-.8, -1.2], [-1.24, -.84], [-1.54, -.42]], w: [.3, .38, .36, .29, .29], head: [.52, -1.5], hy: 55, hr: 0, view: "side", sheet: [-3.4, -.02] },
  prop34: { n: [[-.6, -1.46], [-1.0, 0], [-.42, -.04]], nh: ["plant", 4, 1], f: [[.52, -1.52], [.98, -.02], [.4, -.04]], fh: ["plant", 176, -1], spine: [[0, -1.2], [.36, -1.24], [.8, -1.08], [1.18, -.8], [1.48, -.5]], w: [.46, .5, .44, .36, .34], head: [-.06, -1.42], hy: -6, hr: 8, view: "three", sheet: [3.4, -.06] },
  front: { n: [[-.62, -1.4], [-.86, 0], [-.42, .12]], nh: ["plant", 38, 1], f: [[.64, -1.46], [.88, -.04], [.5, .06]], fh: ["plant", 146, -1], spine: [[0, -1.2], [.04, -1.36], [.08, -1.42], [.12, -1.2], [.14, -.8]], w: [.52, .5, .42, .32, .3], head: [0, -1.12], hy: 0, hr: 0, view: "front", sheet: null },
  sill: { n: [[-.5, -.5], [-.52, 0], [.1, -.06]], nh: ["flat", 2, 1], f: [[.5, -.54], [.54, 0], [-.04, -.05]], fh: ["flat", 178, -1], spine: [[0, -.58], [0, -.38], [0, -.16], [0, .16], [0, .46]], w: [.4, .47, .43, .37, .36], head: [0, -1.04], hy: 0, hr: 0, view: "up", sheet: null },
  table: { n: [[-.5, -.46], [-.62, 0], [-.2, -.3]], nh: ["flat", -52, 1], f: [[.5, -.5], [.64, 0], [.22, -.3]], fh: ["flat", 232, -1], spine: [[0, -.54], [0, -.36], [0, -.14], [0, .16], [0, .46]], w: [.4, .47, .43, .37, .36], head: [0, -.98], hy: 0, hr: 0, view: "up", sheet: null },
  sillSide: { n: [[-.34, -.78], [.02, 0], [.62, -.08]], nh: ["flat", 4, 1], f: [[-.2, -.82], [.2, -.02], [.78, -.12]], fh: ["flat", 4, 1], spine: [[-.32, -.86], [-.42, -.58], [-.5, -.34], [-.56, -.12], [-.6, .06]], w: [.24, .34, .32, .28, .28], head: [-.06, -1.27], hy: 88, hr: 0, view: "side", sheet: null },
  side: { n: [[-.44, -1.62], [-1.0, -.62], [-1.24, .5]], nh: ["flat", 100, 1], f: [[.38, -1.66], [.2, -.96], [-.6, -1.02]], fh: ["flat", 186, -1], spine: [[0, -1.66], [.1, -1.2], [.2, -.8], [.28, -.4], [.34, 0]], w: [.42, .5, .45, .37, .35], head: [-.14, -2.24], hy: -30, hr: -8, view: "three", sheet: [2.4, .5] },
};
export const POSES = { teke: T_, hana: H_ };
const clonePose = (P) => ({ ...P, n: P.n.map((p) => [...p]), f: P.f.map((p) => [...p]), spine: P.spine.map((p) => [...p]), w: [...P.w], head: [...P.head] });
const lerpPose = (A, B, u) => { const b = (a, c) => a.map((p, i) => l2(p, c[i], u)); return { ...(u < .5 ? A : B), n: b(A.n, B.n), f: b(A.f, B.f), spine: b(A.spine, B.spine), w: A.w.map((v, i) => lerp(v, B.w[i], u)), head: l2(A.head, B.head, u), hy: lerp(A.hy, B.hy, u), hr: lerp(A.hr, B.hr, u), nh: [u < .5 ? A.nh[0] : B.nh[0], lerp(A.nh[1], B.nh[1], u), A.nh[2]], fh: [u < .5 ? A.fh[0] : B.fh[0], lerp(A.fh[1], B.fh[1], u), A.fh[2]] }; };
// her small wrong movements: she is still, then a joint snaps 2 degrees and is still again (never a sway, never a breath)
export const click = (t, seed = 1, amp = 1) => { let v = 0; const T = 1.15; for (let i = Math.floor(t / T) - 1; i <= Math.floor(t / T); i++) { const t0 = (i + .3 + .6 * hash(i * 3.3 + seed)) * T, a = jit(i * 7.1 + seed, amp), b = jit((i - 1) * 7.1 + seed, amp); if (t >= t0) v = lerp(b, a, sm((t - t0) / .07)); } return v; };
// one elbow comes up and lands ON the time (a plant): u of the lift, 1 = up
const tapLift = (t, taps) => { let v = 0; for (const q of taps ?? []) { const d = t - q; if (d > -.16 && d <= 0) v = Math.max(v, Math.sin(Math.PI * clamp((d + .16) / .16) ** 1.4)); } return v; };
const tapHit = (t, taps) => { let v = 0; for (const q of taps ?? []) { const d = t - q; if (d >= 0 && d < .2) v = Math.max(v, 1 - d / .2); } return v; };

// ---------- the CRAWL: plants = times; even ones the near elbow, odd ones the far one. An elbow stands still on its dot from its plant until it is lifted
export function crawlAt(t, plants, { step = 1.05, start = 0 } = {}) {
  const N = plants.length, X = (i) => start + i * step, last = (() => { let i = -1; while (i + 1 < N && plants[i + 1] <= t) i++; return i; })();
  const gap = (i) => i + 1 < N ? Math.max(.06, plants[i + 1] - plants[i]) : i >= 1 ? plants[i] - plants[i - 1] : .5;
  const limb = (par) => { let i = last; while (i >= 0 && ((i % 2) + 2) % 2 !== par) i--; const nx = i + 2, x0 = i >= 0 ? X(i) : X(par - 2); if (nx >= N && !(i < 0 && par < N)) return { x: x0, lift: 0, i }; const n = i < 0 ? par : nx, t1 = plants[n], g = n > 0 ? t1 - plants[n - 1] : .4, u = clamp((t - (t1 - g * .86)) / (g * .86)); return { x: lerp(x0, X(n), sm(u)), lift: Math.sin(Math.PI * clamp(u) ** 1.25), i, u }; };
  // the trunk swings past the standing elbow: a pull right after the plant, slow just before the next
  const i = Math.max(last, -1), g = gap(Math.max(0, i)), u = i < 0 ? 0 : clamp((t - plants[i]) / g), e = i + 1 < N ? lerp(u, 1 - (1 - u) ** 2, .55) : 1 - (1 - clamp(u)) ** 2; const body = X(i < 0 ? -1 : i - 1) + step * (i < 0 ? 1 : i + 1 < N ? e : e * .5) + (i < 0 ? -step : 0);
  return { near: limb(0), far: limb(1), body, i: last, hit: last >= 0 ? Math.max(0, 1 - (t - plants[last]) / .16) : 0, u };
}

// ---------- parts
const across = (C, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
// the map of the trunk: s 0 (neck) .. 1 (belt), d -1 .. 1 across (d > 0 = the back in a side view, screen right in a front view)
function trunkMap(P, k, S, sg) {
  const C = sample(P.spine, 5), W = sample(P.w.map((v, i) => [v, i]), 5).map((p) => p[0]), N = C.length - 1, up = P.view === "up" || P.view === "front";
  const n = C.map((_, i) => { const v = across(C, i); return up ? [Math.abs(v[0]) > .3 ? Math.abs(v[0]) : 1, v[0] < 0 ? -v[1] : v[1]] : v; });
  if (P.view === "front") for (let i = 0; i <= N; i++) n[i] = [1, 0];
  const flip = up ? 1 : P.spine[4][0] < P.spine[0][0] ? 1 : -1;            // side view: the back is up
  const at = (s, d) => { const q = clamp(s) * N, i = Math.min(N - 1, Math.floor(q)), u = q - i, c = l2(C[i], C[i + 1], u), v = l2(n[i], n[i + 1], u), w = lerp(W[i], W[i + 1], u), e = (s < 0 ? s : s > 1 ? s - 1 : 0) * 2.2, t = [C[Math.min(N, i + 1)][0] - C[Math.max(0, i - 1)][0], C[Math.min(N, i + 1)][1] - C[Math.max(0, i - 1)][1]], l = Math.hypot(...t) || 1; return S([c[0] + v[0] * w * d * flip * (up ? 1 : -1) * -1 + t[0] / l * e, c[1] + v[1] * w * d * flip * (up ? 1 : -1) * -1 + t[1] / l * e]); };
  return at;
}
function armOf(o) {      // { sh, el, wr } screen px; who, stage, k, lift, coat colours; -> { upper, fore, sleeve }
  const { sh, el, wr, k, who, stage, dark = 0, side = 1 } = o, teke = who === "teke", K = skinOf(who, stage), w = lw(k), dk = (c) => dark ? mix(c, E.ink, dark) : c, thin = teke ? 1 : stage >= 3 ? 1.0 : 1.12;
  const U = sample([sh, l2(sh, el, .5).map((v, i) => v + o.bow * [-(el[1] - sh[1]), el[0] - sh[0]][i] / (dist(sh, el) || 1)), el], 6), F = sample([el, l2(el, wr, .5).map((v, i) => v + (i ? -.02 * k : 0)), wr], 5);
  const uw = teke ? (s) => k * (.075 + .085 * Math.exp(-((s / .11) ** 2)) + .035 * Math.exp(-(((1 - s) / .1) ** 2)) + .012 * Math.sin(s * Math.PI)) : (s) => k * thin * (.115 + .05 * Math.exp(-((s / .16) ** 2)) + .02 * Math.exp(-(((1 - s) / .12) ** 2)) - (stage >= 2 ? .03 * s : 0));
  const fw = teke ? (s) => k * (.062 + .05 * Math.exp(-((s / .13) ** 2)) + .03 * Math.sin(Math.PI * clamp(s * 1.4)) * .8 + .022 * Math.exp(-(((1 - s) / .12) ** 2))) * (o.near ? lerp(1, o.near, s) : 1) : (s) => k * (.085 + .03 * Math.exp(-((s / .2) ** 2)) - .012 * s) * (stage >= 3 ? .88 : 1) * (o.near ? lerp(1, o.near, s) : 1);
  const skinIn = (C, wd) => { const n = (i) => across(C, i), off = (q) => C.map((p, i) => { const v = n(i); return [p[0] - v[0] * q * side, p[1] - v[1] * q * side]; }), m = C.length - 1;
    let s = line(off(wd * .62), wd * 1.0, dk(K.s), { a: .02, b: .02, st: 1 }) + line(off(-wd * .62), wd * .3, dk(K.l), { a: .3, b: .3, st: 1, op: .8 });
    if (teke) { s += line(off(wd * .1).slice(2, m - 1), w * .75, dk(M.tskinD), { a: .4, b: .4, st: 1 }) + line(off(-wd * .3).slice(3, m - 3), w * .4, dk(M.tskinD), { a: .5, b: .5, st: 1, op: .8 }); let c = ""; for (let i = 0; i < 4; i++) { const p = C[Math.round((.18 + .2 * i) * m)]; for (const L of crackPts(p[0], p[1] - wd * .4, 60 + jit(i, 70), wd * 2, i * 9 + 3)) c += poly(L, false); } s += `<path d="${c}" fill="none" stroke="${dk(M.frost)}" stroke-width="${f1(w * .3)}" stroke-linecap="round" opacity=".8"/>`; }
    return s; };
  // forearm first, then the upper arm over it, one outline round both: the elbow is a hard corner
  const du = path(tube(U, uw, { tip: true, root: true })), df = path(tube(F, fw, { tip: false, root: true })), a1 = Math.atan2(el[1] - sh[1], el[0] - sh[0]), a2 = Math.atan2(el[1] - wr[1], el[0] - wr[0]), bx = Math.cos(a1) + Math.cos(a2), by = Math.sin(a1) + Math.sin(a2), bl = Math.hypot(bx, by) || 1, nx = bx / bl, ny = by / bl;
  const pnt = [el[0] + nx * k * (teke ? .13 : .1), el[1] + ny * k * (teke ? .1 : .07)];
  const elb = path([[el[0] - ny * k * .1, el[1] + nx * k * .1], [pnt[0] - ny * k * .035, pnt[1] + nx * k * .035], [pnt[0] + ny * k * .035, pnt[1] - nx * k * .035], [el[0] + ny * k * .1, el[1] - nx * k * .1], [el[0] - nx * k * .08, el[1] - ny * k * .08]]);
  const bone = teke || stage >= 2, worn = bone ? fill(path([[pnt[0] - ny * k * .09 - nx * k * .05, pnt[1] + nx * k * .09 - ny * k * .05], [pnt[0], pnt[1] + 2], [pnt[0] + ny * k * .09 - nx * k * .05, pnt[1] - nx * k * .09 - ny * k * .05], [el[0] + nx * k * .01, el[1] + ny * k * .01]]), dk(teke ? M.bone : mix(K.l, M.bone, .5))) + line([[pnt[0] - ny * k * .06 - nx * k * .07, pnt[1] + nx * k * .06 - ny * k * .07], [pnt[0] - nx * k * .09, pnt[1] - ny * k * .09], [pnt[0] + ny * k * .06 - nx * k * .07, pnt[1] - nx * k * .06 - ny * k * .07]], w * .5, dk(K.s), { st: 1 }) : "";
  const rim = o.rim === undefined ? (teke || stage >= 3 ? E.rimIce : null) : o.rim, rr = { w, rim, ry: -.9, rw: .55 };
  const skinArm = solid([{ d: df, f: dk(K.f), in: skinIn(F, k * .1) }, { d: elb, f: dk(K.f), in: worn }, { d: du, f: dk(K.f), in: skinIn(U, k * .1) + (teke ? fill(path([[sh[0] - .1 * k, sh[1] - .16 * k], [sh[0] + .08 * k, sh[1] - .14 * k], [sh[0] + .06 * k, sh[1] - .03 * k], [sh[0] - .07 * k, sh[1] - .02 * k]]), dk(K.l), .7) : "") }], rr);
  let sleeve = "";
  if (teke) {            // a stiff torn stub from the shoulder down
    const m = U.length - 1, i1 = Math.round(m * (o.stub ?? .4)), L = [], R = []; for (let i = 0; i <= i1; i++) { const v = across(U, i), h = uw(i / m) * 1.22 + k * (.02 + .07 * i / i1); L.push([U[i][0] + v[0] * h, U[i][1] + v[1] * h]); R.push([U[i][0] - v[0] * h, U[i][1] - v[1] * h]); }
    const e = torn(L[i1], R[i1], 4, .2 * k * (L[i1][0] > R[i1][0] ? -1 : 1) * ((L[i1][0] - R[i1][0]) * (el[1] - sh[1]) > 0 ? -1 : 1), o.seed ?? 3).slice(1, -1), top = [[sh[0] + (L[0][0] - sh[0]) * .75 + (sh[0] - el[0]) * .05, sh[1] - .17 * k], [sh[0] + (R[0][0] - sh[0]) * .75 + (sh[0] - el[0]) * .05, sh[1] - .17 * k]];
    const mm = (q, s) => { const i = clamp(Math.round(s * i1), 0, i1); return l2(L[i], R[i], q); };
    sleeve = solid([{ d: path([top[0], ...L, ...e, ...R.reverse(), top[1]]), f: dk(M.tcoat), in: (R.reverse(), fill(path([mm(.55, 0), mm(.62, .5), mm(.5, 1.0), mm(1.4, 1.1), mm(1.4, -.2)].map((p) => p)), dk(M.tcoatD), .9)) + line([mm(.2, .1), mm(.26, .55), mm(.18, .95)], w * .7, dk(M.tcoatL), { st: 2 }) + line([mm(.42, .25), mm(.36, .7), mm(.44, 1)], w * .6, dk(M.tcoatD), { st: 2 }) + coatOrn(mm, w, dk) }], rr) + ices(e, k, 5 + (o.seed ?? 3));
  } else {
    const m = U.length - 1, cut = stage >= 2 ? .86 : 1, i1 = Math.round(m * cut), C = U.slice(0, i1 + 1), sw = (s) => uw(s * cut) * 1.0 + k * (.025 + .015 * s), foreCut = stage >= 2 ? 0 : .72, parts = [];
    const cIn = (Q, wd) => { const n = Q.map((_, i) => across(Q, i)); return line(Q.map((p, i) => [p[0] - n[i][0] * wd * .7 * side, p[1] - n[i][1] * wd * .7 * side]), wd * 1.15, dk(M.coatD), { a: .02, b: .02, st: 1 }) + line(Q.map((p, i) => [p[0] + n[i][0] * wd * .7 * side, p[1] + n[i][1] * wd * .7 * side]), w * .8, dk(M.coatL), { a: .3, b: .3, st: 1 }) + (Q.length > 4 ? [.55, .74].map((s, j) => { const i = Math.round(s * (Q.length - 1)); return line([[Q[i][0] - n[i][0] * wd, Q[i][1] - n[i][1] * wd], [Q[i][0], Q[i][1] + wd * (.3 - .5 * j)], [Q[i][0] + n[i][0] * wd * .4, Q[i][1] + n[i][1] * wd * .4]], w * .7, dk(M.coatD), { st: 2 }); }).join("") : ""); };
    if (foreCut) { const G = F.slice(0, Math.round((F.length - 1) * foreCut) + 1); parts.push({ d: path(tube(G, (s) => fw(s * foreCut) + k * .035, { tip: false, root: true })), f: dk(M.coat), in: cIn(G, k * .13) + line([G[G.length - 1], G[G.length - 2]].map((p, i) => p), k * .5, dk(M.coatD), { a: 0, b: 0, st: 1, op: .0 }) }); const e = G[G.length - 1], v = across(G, G.length - 1), cu = [[e[0] + v[0] * k * .13, e[1] + v[1] * k * .13], [e[0] - v[0] * k * .13, e[1] - v[1] * k * .13]]; parts[0].in += line(cu.map((p) => l2(p, G[G.length - 3].map((q, i) => q + (p[i] - e[i])), .5)), w * .7, dk(M.coatD), { a: 0, b: 0, st: 1 }); parts.push({ d: elb, f: dk(M.coat), in: fill(elb, dk(M.coatD), .5) }); }
    const T = tube(C, sw, { tip: !cut || cut === 1, root: true }); let d;
    if (cut < 1) { const L = [], R = []; C.forEach((p, i) => { const v = across(C, i), h = sw(i / (C.length - 1)); L.push([p[0] + v[0] * h, p[1] + v[1] * h]); R.push([p[0] - v[0] * h, p[1] - v[1] * h]); }); const e = []; for (let j = 1; j < 7; j++) { const p = l2(L[L.length - 1], R[R.length - 1], j / 7); const l = dist(sh, el), q = (j % 2 ? .07 : -.02) * k; e.push([p[0] + (el[0] - sh[0]) / l * q, p[1] + (el[1] - sh[1]) / l * q, 1]); } d = path([[...l2(L[0], sh, .1), 0], ...L, ...e, ...R.reverse(), [sh[0] - (el[0] - sh[0]) / dist(sh, el) * k * .15, sh[1] - (el[1] - sh[1]) / dist(sh, el) * k * .15]]); } else d = path(T);
    parts.push({ d, f: dk(M.coat), in: cIn(C, k * .17) }); sleeve = solid(parts, { ...rr, rim: rim ?? null }) + (stage >= 3 ? needles(C.slice(0, 6).map((p) => [p[0], p[1] - k * .13]), k, 4, { n: 9, len: .05 }) + ices([C[C.length - 1]], k, 3) : "");
  }
  logArm({ owner: o.owner, shoulder: sh, elbow: el, wrist: wr, headH: k, headW: k * .8, sleeveW: k * .3, glove: wr, fore: .8, creature: true, under: dark > 0 });
  return { skinArm, sleeve, ice: bone ? needles([[pnt[0] - .09 * k, pnt[1] + .02 * k], [pnt[0] + .09 * k, pnt[1] + .02 * k]], k, o.seed ?? 1, { n: 7, len: .1 }) : "", pnt };
}
const coatOrn = (mm, w, dk) => { const c = mix(M.rope, M.tcoat, .45), s = (P) => line(P.map(([q, s]) => mm(q, s)), w * .45, dk(c), { st: 2, op: .9 }); return s([[.05, .8], [.3, .72], [.55, .82], [.8, .74]]) + s([[.2, .62], [.32, .5], [.42, .6], [.32, .66]]); };   // what is left of a woven border
const ices = (P, k, seed) => { let d = ""; P.forEach((p, i) => { if (hash(seed + i * 3) > .45) d += icicle(p[0], p[1], k * (.08 + .13 * hash(seed + i)), k * .01); }); return d ? fill(d, M.frostL, .92) : ""; };

// ---------- THE HALF BODY
export function halfBody(who, pose, st) {
  const teke = who === "teke", stage = teke ? 3 : st.stage ?? 1, k = st.k, t = st.t ?? 0, sg = st.dir ?? 1, tab = POSES[who], w = lw(k), DRK = .32;
  const alias = { crawl: "prop", climb: "prop34" }; let P = tab[alias[pose] ?? pose]; if (!P) throw new Error(`tt-half: no pose "${pose}" for ${who} (have ${[...Object.keys(tab), "crawl", "climb"].join(", ")})`);
  P = clonePose(P); if (st.to) P = clonePose(lerpPose(P, tab[st.to], sm(st.blend ?? 0)));
  let ox = 0, cr = null, headDip = 0, yaw = 0;
  // Hana's shoulders rise with the stage
  if (!teke && P.view !== "up" && P.view !== "side") for (const a of [P.n, P.f]) a[0][1] -= .3 * clamp(stage - 2, 0, 1);
  if (!teke && P.view === "up") for (const a of [P.n, P.f]) { a[0][1] -= .1 * clamp(stage - 1, 0, 2); }
  const taps = st.tap, nl = tapLift(t, taps), hit = tapHit(t, taps);
  if (pose === "crawl") {
    cr = crawlAt(t, st.plants ?? [0, .5, 1, 1.5, 2], { step: st.step ?? (teke ? 1.15 : .8) }); ox = cr.body; const half = teke ? .42 : .3, rel = (l) => l.x - cr.body, reach = P.n[2][0] - P.n[1][0];
    for (const [a, l, back] of [[P.n, cr.near, 0], [P.f, cr.far, .04]]) { a[1] = [rel(l) + half * .4, -l.lift * (teke ? .62 : .34) - back]; const tuck = l.lift; a[2] = [a[1][0] + reach * (1 - .28 * tuck), a[1][1] - .1 - .1 * tuck]; a[3] = tuck; }
    const heave = .1 * Math.sin(Math.PI * clamp(cr.u)) - .07 * cr.hit; for (const p of P.spine.slice(0, 3)) p[1] -= heave; for (const a of [P.n, P.f]) { a[0][1] -= heave; } P.n[0][0] += clamp(P.n[1][0], -.5, .5) * .32; P.f[0][0] += clamp(P.f[1][0], -.5, .5) * .32; P.n[0][1] += .1 * clamp(P.n[1][0] - .2, -.6, .6); headDip = heave * .7 - .05 * cr.hit; P.head[1] -= headDip;
  } else if (taps) { const a = st.tapArm === "far" ? P.f : P.n; a[1][1] -= .3 * nl; a[1][0] += .05 * nl; a[2][1] -= .16 * nl; a[0][1] += -.06 * nl + .03 * hit; }
  if (st.near) Object.assign(P, { n: P.n.map((p, i) => st.near[["sh", "el", "wr"][i]] ?? p), nh: st.near.hand ? [st.near.hand, st.near.ang ?? P.nh[1], st.near.side ?? P.nh[2]] : P.nh });
  if (st.far) Object.assign(P, { f: P.f.map((p, i) => st.far[["sh", "el", "wr"][i]] ?? p), fh: st.far.hand ? [st.far.hand, st.far.ang ?? P.fh[1], st.far.side ?? P.fh[2]] : P.fh });
  // lean + breath run down the trunk as a chain: the neck first, the belt last; she clicks, Hana breathes only as long as she lives (stage < 1.5 and breath given)
  const lean = (s) => (typeof st.lean === "function" ? st.lean(s) : st.lean ?? 0) + (teke ? click(s, st.seed ?? 1, 1.1) : 0), ch = chain(t, { root: () => [0, 0], aim: lean, len: [1, 1, 1, 1], hz: teke ? 3 : 1.7, late: .04 }), br = (st.breath ?? 0) * .015;
  const base = P.view === "up" ? P.spine[4] : P.n[1].map((v, i) => (v + P.f[1][i]) / 2), rot = (p, a) => { const c = Math.cos(a * D), s = Math.sin(a * D), x = p[0] - base[0], y = p[1] - base[1]; return [base[0] + x * c - y * s, base[1] + x * s + y * c]; };
  P.spine = P.spine.map((p, i) => { const q = rot(p, ch[i].ang * [1, .8, .5, .2, 0][i]); return [q[0], q[1] - br * (3 - i) * .4]; }); for (const a of [P.n, P.f]) { const q = rot(a[0], ch[0].ang); a[0] = [q[0], q[1] - br]; } P.head = rot(P.head, ch[0].ang * 1.15);
  // climb: she comes up over the edge: elbow, chest, belt, sheet
  let cu = null, clip = null; if (pose === "climb") { cu = clamp(st.u ?? 1); const rise = 1 - sm(cu / .45), fwd = sm((cu - .4) / .6); for (const p of [...P.spine, P.head, P.n[0], P.f[0]]) p[1] += rise * 1.25; P.n[1][1] += (1 - sm(cu / .12)) * 1.1; P.n[2][1] += (1 - sm(cu / .06)) * .9; P.f[1][1] += (1 - sm((cu - .1) / .14)) * 1.1; P.f[2][1] += (1 - sm((cu - .06) / .1)) * .9; ox = 0; clip = fwd; }
  const X = st.x + ox * k * sg, Y = st.y + (cu !== null ? sm((cu - .4) / .6) * (st.forward ?? .5) * k : 0), S = (p) => [X + p[0] * k * sg, Y + p[1] * k], A3 = (a) => a.slice(0, 3).map(S);
  const at0 = trunkMap(P, k, S, sg), B = [], F = [], HN = [];
  const armN = A3(P.n), armF = A3(P.f), own = st.owner ?? who, ang = (h) => (sg > 0 ? h[1] : 180 - h[1]), hs = (h) => h[2] * sg;
  const mk = (a, h, nm, dark, near) => { const kk = near.lift ?? 0, big = near.big ?? 1, A = armOf({ sh: a[0], el: a[1], wr: a[2], k, who, stage, dark, side: sg * (nm === "far" && P.view !== "side" ? -1 : 1), bow: (near.bow ?? .06) * k * sg * (nm === "far" && P.view !== "side" ? -1 : 1), near: big, owner: `${own}.${nm}`, seed: nm === "far" ? 11 : 3, rim: dark ? null : st.rimArm, stub: P.view === "side" ? .34 : .4 }); const H = paw(h[0], { x: a[2][0], y: a[2][1], k, ang: ang(h) + (near.wrist ?? 0), side: hs(h), who, stage, size: big, owner: `${own}.${nm}`, rim: dark ? false : undefined, ...(near.pawTo ? { to: near.pawTo, u: near.pawU } : {}), log: near.log, under: near.under }); return { A, H: { ...H, svg: dark ? H.svg : H.svg } }; };
  const nearO = { ...(st.near ?? {}), lift: P.n[3], wrist: (P.n[3] ?? 0) * 34 * sg + (st.near?.wrist ?? 0) }, farO = { ...(st.far ?? {}), lift: P.f[3], wrist: (P.f[3] ?? 0) * 34 * sg + (st.far?.wrist ?? 0) };
  const N = mk(armN, P.nh, "near", 0, nearO), FA = mk(armF, P.fh, "far", P.view === "side" ? DRK : 0, farO);
  // ---- the trunk. d > 0 back
  const trunk = teke ? tekeTrunk(at0, k, w, P.view, S, P) : hanaTrunk(at0, k, w, P.view, stage, st);
  const bA = at0(1, -1), bB = at0(1, 1), belt = l2(bA, bB, .5), bw = dist(bA, bB) / 2, bang = Math.atan2(bB[1] - bA[1], bB[0] - bA[0]) / D;
  // ---- the sheet starts UNDER the belt
  let shE = "", shAt = null; const so = st.sheet; if (so !== false && (so || P.sheet)) { const o = so ?? {}, state = o.state ?? "flat", to = o.to ?? (P.sheet ? S(P.sheet) : [belt[0] + sg * k, belt[1]]); const r = sheet(state, { from: l2(belt, at0(.9, 0), .3), k, w: bw / k * .95, to, floor: o.floor ?? Y + (P.view === "side" ? .0 : .0) * k, dir: to[0] >= belt[0] ? 1 : -1, ang: (P.view === "side" || P.view === "three") ? clamp((Math.abs(bang) > 90 ? 180 - Math.abs(bang) : Math.abs(bang)) - 90, -60, 60) * 0 : 0, wide: .26 * k, t, ...o, to }); shE = r.svg; shAt = r.at; }
  const nk0 = P.view === "side" ? at0(.0, .1) : at0(.02, 0), shadow = st.shadow === false ? "" : [N.A.pnt, FA.A.pnt].map((p, i) => { const l = i ? P.f[3] ?? 0 : P.n[3] ?? 0; return P.view === "up" ? "" : fill(path([0, 1, 2, 3, 4, 5].map((j) => { const a = j * 60 * D; return [p[0] + Math.cos(a) * k * .3 * (1 - .3 * l), (i ? Y - .04 * k : Y) + .02 * k + Math.sin(a) * k * .05]; })), E.ink, .4 * (1 - .5 * l)); }).join("");
  const frost = (teke || stage >= 3) && st.frost !== false && P.view !== "up" ? [N.A.pnt, FA.A.pnt].map((p, i) => (i ? P.f[3] : P.n[3]) > .05 ? "" : tuft(p[0] - .06 * k, p[1] + .05 * k, k, i * 7 + 2, .9) + tuft(p[0] + .12 * k, p[1] + .06 * k, k, i * 5 + 9, .6)) : ["", ""];
  const farPart = FA.A.skinArm + FA.A.sleeve, farIsBack = P.view === "side";
  B.push(shadow, shE); if (farIsBack) B.push(farPart, FA.H.svg, FA.A.ice, frost[1]);
  F.push(trunk.svg); if (!farIsBack) F.push(farPart, FA.A.ice);
  const headAt = { x: S(P.head)[0], y: S(P.head)[1], k: k * (st.headK ?? 1), yaw: (P.hy + (st.headYaw ?? 0)) * sg, pitch: st.headPitch ?? 0, roll: (P.hr + (st.headRoll ?? 0)) * sg };
  let sv = F.join(""), bk = B.join(""), hn = "", nearPart = N.A.skinArm + N.A.sleeve + N.A.ice + frost[0];
  if (!farIsBack) hn += FA.H.svg + frost[1]; hn += nearPart + N.H.svg;
  if (P.view === "side" && !st.nearOver) { sv += ""; }
  if (cu !== null) { const id = TT.uid("cl"), e = st.edge ?? st.y, cp = (s, y1) => { const i2 = TT.uid("cl"); return `<clipPath id="${i2}"><rect x="-400" y="-900" width="1900" height="${f1(y1 + 900)}"/></clipPath><g clip-path="url(#${i2})">${s}</g>`; }; if (cu < .98) { const y1 = lerp(e, e + .9 * k, sm((cu - .5) / .4)); bk = cp(bk, y1); sv = cp(sv, y1); if (cu < .24) hn = cp(hn, e + 2); } }
  return { back: bk, front: sv, hands: hn, at: { neck: nk0, neckAng: P.view === "side" ? 60 * sg : 0, headAt, shoulderL: armN[0], shoulderR: armF[0], elbowL: N.A.pnt, elbowR: FA.A.pnt, wristL: armN[2], wristR: armF[2], handL: N.H.at.tip, handR: FA.H.at.tip, near: N.H.at, far: FA.H.at, belt, beltAng: bang, beltW: bw, sheet: shAt, x: X, crawl: cr } };
}
// her trunk: frozen skin tight over the ribs, the wine coat torn open over the flank, the belt and nothing after it
function tekeTrunk(T, k, w, view, S, P) {
  const side = view === "side" || view === "three", up = view === "up", N = 16, bump = (s, d) => { if (!side || s < .06 || s > .9) return d; const v = Math.abs(((s * 13) % 1) - .5) * 2; return d + .16 * (1 - v) ** 1.5 * (1 - .4 * s); };
  const back = [], belly = []; for (let i = 0; i <= 52; i++) { const s = i / 52; back.push(T(s, bump(s, 1))); } for (let i = N; i >= 0; i--) belly.push(T(i / N, -1 + (side ? .22 * Math.sin(clamp((i / N - .45) / .5) * Math.PI) : 0)));
  const skinD = path([...back, ...belly], true); let r = "";
  r += fill(path([T(-.05, -1.3), T(.3, -.35), T(.6, -.2), T(1.05, -.1), T(1.05, -1.4), T(.5, -1.5)]), M.tskinS, .95) + fill(path([T(0, .2), T(.3, .3), T(.6, .35), T(1, .3), T(1, -.2), T(.6, -.1), T(.3, -.1)]), mix(M.tskin, M.tskinS, .5), .8);
  if (side) {
    for (let i = 0; i < 9; i++) { const s = .13 + i * .064, b = s + .055, e = -.72 + .05 * Math.abs(i - 4), H = [T(s - .012, .8), T(s + .01, .35), T(b, -.15), T(b + .03, e)], U = [T(s + .02, .8), T(s + .044, .33), T(b + .034, -.16), T(b + .055, e)];
      r += line(U, k * .062, M.tskinD, { a: .15, b: .35, st: 2 }) + line(H, k * .034, i % 2 ? M.tskinL : mix(M.tskinL, M.tskin, .35), { a: .15, b: .45, st: 2 }); }
    for (let i = 1; i < 12; i++) { const s = (i + .5) / 13; if (s > .88) break; r += line([T(s - .022, .98), T(s, .74), T(s + .026, .96)], w * .8, M.tskinD, { st: 2 }) + fill(path([T(s - .014, 1.12), T(s + .008, 1.13), T(s + .012, .92), T(s - .012, .92)]), M.tskinL, .8); }
    r += line([T(.72, .6), T(.8, .1), T(.86, -.5)], w * .8, M.tskinD) + line([T(.66, .3), T(.76, -.1), T(.8, -.6)], w * .6, M.tskinD);
  } else {
    for (let i = 0; i < 6; i++) for (const q of [-1, 1]) { const s = .16 + i * .085; r += line([T(s + .03, q * .1), T(s, q * .45), T(s + .05, q * .92)], k * .055, M.tskinD, { a: .2, b: .3, st: 2 }) + line([T(s + .005, q * .1), T(s - .025, q * .45), T(s + .02, q * .92)], k * .03, M.tskinL, { a: .2, b: .4, st: 2 }); }
    r += line([T(.05, 0), T(.4, .02), T(.7, 0)], w * 1.1, M.tskinD);
  }
  let c = ""; for (const [s, d, a, l, z] of [[.3, .5, 60, .3, 5], [.5, .1, 20, .3, 9], [.7, .4, 100, .24, 14]]) { const p = T(s, d); for (const L of crackPts(p[0], p[1], a, l * k, z)) c += poly(L, false); } r += `<path d="${c}" fill="none" stroke="${M.frost}" stroke-width="${f1(w * .36)}" opacity=".8"/>`;
  let svg = solid([{ d: skinD, f: M.tskin, in: r }], { w, rim: E.rimIce, ry: -.95, rw: .6 });
  // the coat: a yoke over the chest, a panel round the waist; jagged where it tore; it ends in one straight line under the belt
  const J = (s0, d0, s1, d1, n, amp, z) => { const o = []; for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2), a = i % 2 ? amp * (.55 + .6 * hash(z + i)) : -amp * .25 * hash(z + i * 2); o.push([...T(lerp(s0, s1, u) + a, lerp(d0, d1, u) + jit(z + i * 5, .05)), 1]); } return o; };
  const cin = (s0, s1, z) => { let q = fill(path([T(s0 - .1, -.25), T((s0 + s1) / 2, -.4), T(s1 + .05, -.2), T(s1 + .05, -1.6), T(s0 - .1, -1.6)]), M.tcoatD, .92); for (let i = 0; i < 4; i++) { const d = -.7 + i * .48; q += line([T(s0, d), T((s0 + s1) / 2, d - .1 + jit(z + i, .12)), T(s1, d + .04)], w * .8, M.tcoatD) + line([T(s0 + .02, d + .16), T((s0 + s1) / 2, d + .08), T(s1 - .03, d + .2)], w * .5, M.tcoatL, { op: .9 }); } return q; };
  const yoke = { d: path([T(-.05, -1.02), T(.06, -1.08), T(.16, -1.1), ...(up ? J(.62, -1.05, .5, 1.05, 6, .06, 3) : J(.36, -1.06, .15, 1.16, 5, .075, 3)), T(.05, 1.12), T(-.05, .9)]), f: M.tcoat, in: cin(.0, .32, 2) + line([T(.02, -.98), T(.14, -.5), T(.12, .0)], w * .6, mix(M.rope, M.tcoat, .5)) + line([T(.08, -1.02), T(.2, -.5), T(.17, .0)], w * .45, mix(M.rope, M.tcoat, .5)) };
  const w0 = up ? .7 : .7, waist = { d: path([...J(w0 + .1, -1.06, w0, 1.1, 5, -.085, 13), T(.88, 1.1), [...T(1.0, 1.06), 1], [...T(1.0, -1.06), 1], T(.88, -1.08)]), f: M.tcoat, in: cin(.72, 1, 7) };
  const jag = J(.36, -1.06, .15, 1.16, 5, .075, 3);
  svg += solid([yoke], { w, rim: E.rimIce, ry: -.9, rw: .4 }) + (side ? ices(jag.slice(0, 6), k, 21) : "") + solid([waist], { w, rim: E.rimIce, ry: -.9, rw: .4 });
  svg += beltOf(T, k, w, side ? -.25 : .1, true);
  return { svg };
}
function beltOf(T, k, w, bd, old) {
  const q = (a) => T(a[0], a[1]), h = .042, s0 = .925;
  let s = solid([{ d: path([[...q([s0 - h, -1.1]), 1], q([s0 - h + .012, 0]), [...q([s0 - h, 1.13]), 1], [...q([s0 + h, 1.13]), 1], q([s0 + h + .012, 0]), [...q([s0 + h, -1.1]), 1]]), f: M.belt, in: fill(path([q([s0 + .012, -1.2]), q([s0 + .024, 0]), q([s0 + .012, 1.2]), q([s0 + .1, 1.2]), q([s0 + .1, -1.2])]), M.beltD) + line([q([s0 - .022, -1]), q([s0 - .01, 0]), q([s0 - .022, 1])], w * .5, mix(M.belt, "#ffffff", .25), { a: 0, b: 0 }) }], { w: w * .9, rim: old ? E.rimIce : null, ry: -.7, rw: .2 });
  const b = [[s0 - h - .02, bd - .24], [s0 - h - .02, bd + .24], [s0 + h + .03, bd + .24], [s0 + h + .03, bd - .24]].map(q), c = l2(b[0], b[2], .5);
  s += `<path d="${poly(b)}" fill="none" stroke="${E.ink}" stroke-width="${f1(k * .042 + w * 1.4)}" stroke-linejoin="round"/><path d="${poly(b)}" fill="none" stroke="${M.buckle}" stroke-width="${f1(k * .042)}" stroke-linejoin="round"/>` + line([l2(b[0], b[3], .5), l2(c, l2(b[1], b[2], .5), .8)], w * 1.2, M.buckle, { a: 0, st: 1 });
  return s;
}
// Hana: the same school coat as the living girl, buttoned, straight; it ends at the belt
function hanaTrunk(T, k, w, view, stage, st) {
  const side = view === "side" || view === "three", N = 10, A = [], Z = []; for (let i = 0; i <= N; i++) { const s = i / N; A.push(T(s * 1.0, 1)); Z.push(T(1 - s, -1)); }
  let r = fill(path([T(-.1, -1.3), T(.1, -.55), T(.4, -.42), T(.75, -.5), T(1.05, -.42), T(1.05, -1.5), T(.4, -1.5)]), M.coatD, .95) + line([T(.05, .82), T(.4, .84), T(.85, .82)], w * .8, M.coatL, { st: 2 });
  if (view === "up") r = fill(path([T(-.1, .95), T(.2, .55), T(.5, .5), T(1.05, .5), T(1.05, 1.4), T(-.1, 1.4)]), M.coatD, .95) + line([T(.05, -.84), T(.4, -.86), T(.85, -.84)], w * .8, M.coatL, { st: 2 });
  const fd = side ? -.32 : .06, c0 = st.closure ?? fd;
  r += line([T(.0, c0), T(.45, c0 + .05), T(1, c0 + .02)], w * .9, E.ink, { a: 0, b: 0 }) + line([T(.0, c0 + .06), T(.45, c0 + .11), T(1, c0 + .08)], w * .5, M.coatL, { a: .1, b: .1 });
  for (const s of [.2, .44, .68]) for (const d of [c0 - .24, c0 + .3]) { const p = T(s, d); r += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(k * .036)}" ry="${f1(k * .038)}" fill="${M.button}" stroke="${E.ink}" stroke-width="${f1(w * .55)}"/>`; }
  for (const [s, d, e] of [[.62, .9, .3], [.72, -.9, -.4], [.8, .85, .4]]) r += line([T(s, d), T(s + .05, (d + e) / 2), T(s + .03, e)], w * .7, M.coatD, { st: 2 });
  let s = solid([{ d: path([[...T(-.02, .62)], ...A, ...Z, [...T(-.02, -.62)]].map((p, i, q) => i === N + 1 || i === N + 2 ? [...p, 1] : p)), f: M.coat, in: r }], { w, rim: stage >= 3 ? E.rimIce : null, ry: -.9, rw: .5 });
  s += beltOf(T, k, w, c0 + (side ? .1 : .0), stage >= 3); if (stage >= 3 && side) s += needles([T(.1, 1), T(.4, 1), T(.8, 1)], k, 3, { n: 14, len: .05 });
  return { svg: s };
}
// the neck: too long, two cords, it twists; the throat moves when she speaks
export function neckOf(from, to, k, { who = "teke", stage = 3, talk = 0, t = 0, bow = 0, w: wd = .13 } = {}) {
  const K = skinOf(who, stage), w = lw(k), q = talk * Math.sin(t * 36) * 2.4, m = [lerp(from[0], to[0], .5) + bow * k, lerp(from[1], to[1], .5) + Math.abs(bow) * .3 * k], C = sample([from, m, to], 5), off = (d) => C.map((p, i) => { const v = across(C, i); return [p[0] + v[0] * d * k, p[1] + v[1] * d * k]; });
  return solid([{ d: path(tube(C, (s) => k * (wd + .05 * (1 - s) ** 2 + .02 * s), { root: true })), f: K.f, in: line(off(-.09), k * .12, K.s, { a: 0, b: 0, st: 1 }) + (who === "teke" ? line(off(.045), w * .8, M.tskinD, { st: 1 }) + line(off(-.03).map((p, i) => [p[0] + (i > 3 && i < 8 ? q : 0), p[1]]), w * .9, M.tskinD, { st: 1 }) + line(off(.085), w * .5, K.l, { st: 1 }) + [2, 4, 6].map((i) => line([off(.13)[i], off(.0)[i + 1], off(-.12)[i]], w * .4, M.tskinD, { op: .8, st: 1 })).join("") : "") }], { w, rim: who === "teke" ? E.rimIce : null, ry: -.7, rw: .3 });
}
// TEKE TEKE WHOLE: head, neck, body, sheet, shoes in the right order. h = head options (yaw, roll, look, talk, jaw ...) on top of the pose
export function teke(pose, st = {}, h = {}) {
  const b = halfBody("teke", pose, st), a = b.at.headAt, head = tekeHead({ x: a.x + (h.dx ?? 0) * a.k, y: a.y + (h.dy ?? 0) * a.k, k: a.k, t: st.t ?? 0, ...h, yaw: h.yaw ?? a.yaw, roll: h.roll ?? a.roll + (h.addRoll ?? 0), pitch: h.pitch ?? a.pitch }), nk = neckOf(b.at.neck, head.at.neckTop, st.k, { talk: h.talk, t: st.t, bow: h.neckBow ?? 0 });
  let rope = ""; if (st.shoes) { const e = b.at.sheet?.eyelets ?? [[b.at.belt[0], b.at.belt[1]]]; rope = shoes({ k: st.k * .52, k2: st.k * .24, from: e[1] ?? e[0], to: [e[3]?.[0] + 1.2 * st.k * Math.sign(e[3]?.[0] - e[0][0]), e[3]?.[1] - .2 * st.k], ...(st.shoes === true ? {} : st.shoes) }); }
  return { back: b.back + rope, front: b.front, neck: nk, head, hands: b.hands, svg: b.back + rope + head.back + b.front + nk + head.front + b.hands, at: { ...b.at, head: head.at } };
}
// ---------- behind milky glass: one soft flat shape with cut edges. x, y = the middle of its foot line at the glass, u 0..1 rises, near 0..1 comes closer (bigger, darker, harder edge)
export function glassShape(who, { x, y, k, u = 1, t = 0, near = 0, scarf = who === "hana", lean = 0, op = 1 }) {
  if (u <= 0) return ""; const T = who === "teke", z = k * (1 + .22 * near), id = TT.uid("gl"), e = sm(u), top = T ? 1.72 : 1.42, dy = (1 - e) * (top + .5) * z, L = lean + (T ? click(t, 5, 1.4) : 1.2 * Math.sin(t * 1.3)), S = (p, g = 0) => { const s = 1 + g * .05, a = L * D, X = p[0] * s, Y = (p[1] + .8) * s - .8; return [x + (X * Math.cos(a) - Y * Math.sin(a)) * z, y + dy + (X * Math.sin(a) + Y * Math.cos(a)) * z]; };
  const O = T ? [[-.98, .02], [-1.02, -.1], [-.86, -.66], [-.76, -1.4], [-.66, -1.68], [-.5, -1.72], [-.4, -1.5], [-.32, -1.24], [-.22, -1.36], [-.05, -1.42], [.14, -1.36], [.24, -1.18], [.34, -1.48], [.48, -1.76], [.62, -1.7], [.74, -1.38], [.88, -.7], [1.04, -.1], [1.0, .02], [.72, .02], [.62, -.5], [.5, -.8], [.42, -.2], [.4, .02], [-.36, .02], [-.4, -.24], [-.46, -.78], [-.6, -.46], [-.72, .02]] : [[-.74, .02], [-.78, -.12], [-.66, -.6], [-.56, -.9], [-.4, -.98], [-.24, -.94], [-.32, -1.1], [-.3, -1.32], [-.14, -1.42], [.1, -1.42], [.28, -1.32], [.32, -1.1], [.24, -.94], [.42, -.98], [.58, -.9], [.68, -.58], [.8, -.12], [.76, .02], [.5, .02], [.44, -.34], [.38, -.1], [.36, .02], [-.34, .02], [-.36, -.12], [-.42, -.36], [-.5, .02]];
  const dk = mix(M.sheetDD, E.ink, .2 + .5 * near), body = (g, f, o) => fill(path(O.map((p) => S(p, g))), f, o), blue = [[-.38, .06], [-.36, -.46], [.38, -.5], [.42, .06]].map((p) => S(p)), bl2 = [[-.5, .06], [-.42, -.4], [.44, -.44], [.54, .06]].map((p) => S(p));
  let s = body(2.2, mix(M.sheetD, M.sky2, .3), .3) + body(1, mix(M.sheetDD, M.sheetD, .4), .55) + body(0, dk, .9) + fill(poly(bl2), M.sheetD, .5) + fill(poly(blue), M.sheet, .85) + line([S([-.37, -.2]), S([.4, -.24])], z * .02, M.sheetL, { a: 0, b: 0, op: .6 });
  if (scarf) s += fill(path([[-.34, -1.0], [0, -.9], [.34, -1.0], [.38, -.84], [.02, -.72], [-.38, -.84]].map((p) => S(p))), M.scarfD, .95) + fill(path([[-.28, -.96], [0, -.87], [.28, -.96], [.3, -.88], [0, -.79], [-.3, -.88]].map((p) => S(p))), M.scarf, .9) + fill(poly([[.06, -.78], [.22, -.8], [.24, -.42], [.08, -.4]].map((p) => S(p))), M.scarfD, .9);
  if (T && near > .5) { const g = (near - .5) * 2; s += fill(path([0, 1, 2, 3, 4, 5].map((i) => S([-.13 + Math.cos(i * 60 * D) * .06, -1.14 + Math.sin(i * 60 * D) * .06]))), E.irisTT, .55 * g) + fill(path([0, 1, 2, 3, 4, 5].map((i) => S([.12 + Math.cos(i * 60 * D) * .06, -1.12 + Math.sin(i * 60 * D) * .06]))), E.milk, .45 * g); }
  return `<clipPath id="${id}"><rect x="${f1(x - 2 * z)}" y="${f1(y - 3 * z)}" width="${f1(4 * z)}" height="${f1(3 * z + 2)}"/></clipPath><g clip-path="url(#${id})"${op < 1 ? ` opacity="${op}"` : ""}>${s}</g>`;
}
export const frame0 = () => ({ back: "", under: "", over: "", hands: "" });
