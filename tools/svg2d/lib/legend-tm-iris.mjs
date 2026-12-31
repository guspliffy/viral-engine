// The wife who never eats: THE IRIS, the plant that burns her hair. O1 (Opus 5.6), 22 Dec 2026. Truth = design/ref/key-I4 (flowers) + wife-sheet (leaf, flower). Colours only from legend-tm-look.mjs.
// ============================== USAGE ==============================
//   import * as TI from "./legend-tm-iris.mjs";      (after TM.resetIds(); TM.mood(...))
//   Every function takes ONE object and returns { svg, at }: at.<name> = [x, y] in screen px. Common keys: x, y (the anchor named below), k (size px, named below), ang (deg, clockwise, 0 = grows up), t (s: it always moves a little; still: true stops it),
//     lod 2 close (ink, veins, two tones; default) | 1 middle (thin outline) | 0 far (flat), fog 0..1 (mixes toward the night, far layers), seed.
//   flower({ x, y, k, turn -1..1, wilt 0..1 })        anchor = where the petals meet the stem; k = WIDTH of the flower. at: centre, top, tip (tip of the front petal), stem
//   leaf({ x, y, k, w, bend, curl, age, col })         anchor = the root end; k = length; w = width (default 0.085 k); bend = how far the tip leans (deg, + = right). at: base, mid, tip
//   plant({ x, y, k, n = 5, flowers = 1 })             anchor = the ground; k = height. A flower on its stem between sword leaves. at: base, flower, tip0..tipN
//   bunch({ x, y, k, age 0 fresh .. 1 old brown, gone 0..1 })  THE BUNCH OVER A DOOR: anchor = the straw tie; k = whole height (about 1.0 k wide; 0.68 k above the tie, 0.3 k below). gone: how much is missing (1 = only the tie: he took it down). at: tie, flower, sprig (the one that gets torn), top, l, r
//   sprig({ x, y, k })                                 one flower, a bud, three leaves: he holds it like a torch. anchor = THE GRIP (his fist); k = whole length (0.2 k stands below the grip). at: grip, flower, tip, base
//   single({ x, y, k, age 0 green with a yellow tip .. 0.5 yellow .. 1 brown, curl 0..1, fall 0..1, drop px, held })   THE LAST LEAF: anchor = the nail (it hangs from a straw loop, tip down); held: true = anchor is the hand, no loop, ang free. fall: lets go, rocks down `drop` px, lies flat at 1. at: nail, mid, tip, grip
//   armful({ x, y, k, ang, hair 0..1, front })         THE LOAD ON HIS BACK (33): anchor = middle of the straw mat that wraps it; k = whole length (0.55 k wide at the flowers). hairDir 1 | -1 (side it hangs, before turning by ang). hair: one long black hair grows out between the flowers and hangs. at: grip, top, bottom, hairRoot, hairTip, rope (over his shoulder)
//   tear({ x, y, k, u, hand: [x, y], handAng })        21B: the bunch at its tie and the sprig that is torn out. u 0 whole, .35 pulled taut, .4 snaps (two leaf bits fly), then the sprig is in the hand. -> { svg (bunch + bits), sprig (svg, draw it before the fingers), at: { grip: where the hand must be, ... } }
//   draw({ kind: "flower" | "leaf" | ... , ...same keys })   by name.      BLADE(o) = the raw leaf (string; put it in a <g stroke-linecap="round" stroke-linejoin="round">) for sets: { x, y, k, w, a, bend, cols: [body, dark, lit], lod, inkW }
// Pure functions of their arguments; hash seeds only.
import * as TM from "./legend-tm-look.mjs";
const { M, E, hash, mix, clamp, lerp } = TM;
const R = Math.PI / 180, r1 = (v) => Math.round(v * 10) / 10, j = (s, a = 1) => (hash(s) * 2 - 1) * a, ez = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const F = (d, f, a) => `<path d="${d}" fill="${f}"${a != null && a < 1 ? ` opacity="${r1(a * 100) / 100}"` : ""}/>`;
const FI = (d, f, c, w) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${r1(w)}"/>`;
const L = (d, c, w, a) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}"${a != null && a < 1 ? ` opacity="${r1(a * 100) / 100}"` : ""}/>`;
const frame = (x, y, ang, k) => { const c = Math.cos(ang * R) * k, s = Math.sin(ang * R) * k; return (p) => [x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c]; };
// Catmull-Rom through points, 1 decimal
const nm = (v) => (v < 0 ? "-" : "") + (Math.abs(v) % 10 ? (Math.floor(Math.abs(v) / 10) || "") + "." + (Math.abs(v) % 10) : Math.abs(v) / 10);   // v in tenths of a px
const pr = (x, y, first) => { const a = nm(x), b = nm(y); return (first || a[0] === "-" ? "" : " ") + a + (b[0] === "-" ? "" : " ") + b; };
export function sp(p, closed = true, ten = 0.5) {
  const N = p.length, P = (i) => closed ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))], I = (v) => Math.round(v * 10); let cx = I(p[0][0]), cy = I(p[0][1]), d = `M${cx / 10},${cy / 10}c`;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), e = P(i + 2), q = ten / 3, nx = I(c[0]), ny = I(c[1]);
    d += pr(I(b[0] + (c[0] - a[0]) * q) - cx, I(b[1] + (c[1] - a[1]) * q) - cy, i === 0) + pr(I(c[0] - (e[0] - b[0]) * q) - cx, I(c[1] - (e[1] - b[1]) * q) - cy) + pr(nx - cx, ny - cy); cx = nx; cy = ny; }
  return d + (closed ? "Z" : "");
}
// a petal: smooth sides that meet in ONE pointed tip (index ti stays a corner)
const petal = (p) => sp(p, false, 0.95) + "Z";
const night = (c, f) => f > 0 ? mix(c, M.night2, f) : c;

// ---------------------------------------------------------------- the sword leaf
const prof = (s) => s < 0.4 ? 0.52 + 0.48 * Math.sin(s / 0.4 * Math.PI / 2) : Math.pow(Math.max(0, Math.cos((s - 0.4) / 0.6 * Math.PI / 2)), 0.85);
function spine(o) { const N = o.N ?? ((o.lod ?? 2) === 2 ? 6 : 5), q = []; let x = o.x, y = o.y; const st = o.k / N; q.push([x, y, o.a]); for (let i = 1; i <= N; i++) { const s = i / N, a = o.a + (o.bend ?? 0) * Math.pow(s, 1.7) + (o.curl ?? 0) * 330 * Math.pow(s, o.cp ?? 2.6); x += Math.sin(a * R) * st; y -= Math.cos(a * R) * st; q.push([x, y, a]); } return q; }
export function BLADE(o) {
  const q = spine(o), w = (o.w ?? o.k * 0.085) / 2, [c, cd, cl] = o.cols ?? [M.blade, M.bladeD, M.bladeLit], lod = o.lod ?? 2, N = q.length - 1, A = [], B = [], mid = q.map((p) => [p[0], p[1]]);
  q.forEach(([x, y, a], i) => { const ww = w * prof(i / N), cx = Math.cos(a * R) * ww, cy = Math.sin(a * R) * ww; A.push([x - cx, y - cy]); if (i < N) B.push([x + cx, y + cy]); });
  const d = sp(A.concat(B.reverse()), false, 0.95) + "Z", iw = o.inkW ?? Math.max(2, w * 0.2);
  if (o.out) o.out.q = q;
  if (lod === 0) return F(d, c);
  const half = sp(mid.concat(B), false, 0.95) + "Z";
  if (lod === 1) return FI(d, c, o.ink ?? mix(cd, TM.INK, 0.35), iw) + F(half, cd, 0.4);
  const lit = mid.slice(1, -1).map((p, i) => [lerp(p[0], A[i + 1][0], 0.62), lerp(p[1], A[i + 1][1], 0.62)]);
  return FI(d, c, o.ink ?? TM.INK, iw) + F(half, cd, 0.5) + L(sp(lit, false), cl, w * 0.24, 0.75) + L(sp(mid.slice(0, -1), false), mix(cd, TM.INK, 0.5), Math.max(1.2, iw * 0.5));
}
const ageCols = (age, fog = 0) => { const s = [[M.blade, M.bladeD, M.bladeLit], [mix(M.blade, M.irisY, 0.72), mix(M.bladeD, M.dryleaf, 0.6), mix(M.bladeLit, M.irisY, 0.7)], [M.dryleaf, M.dryleafD, mix(M.dryleaf, M.irisY, 0.35)]], u = clamp(age) * 2, i = Math.min(1, Math.floor(u)); return s[i].map((c, q) => night(mix(c, s[i + 1][q], u - i), fog)); };
const sway = (o, s = 0, amp = 2.2) => o.still || o.t == null ? 0 : amp * (Math.sin(o.t * 1.9 + s * 1.3) * 0.7 + Math.sin(o.t * 0.83 + s * 2.1) * 0.5);
function leaf0(o) {
  const cols = o.cols ?? ageCols(o.age ?? 0, o.fog), out = {}, k = o.k, a = o.ang ?? 0;
  let svg = BLADE({ ...o, a, bend: (o.bend ?? 14) + sway(o, o.seed ?? 1, 3), cols, out, N: o.curl ? 11 : 7 });
  if ((o.age ?? 0) < 0.45 && o.tipY) { const q = out.q.slice(-3), w = (o.w ?? k * 0.085) * 0.3; svg += F(sp([[q[0][0] - w * 0.4, q[0][1]], [q[2][0], q[2][1]], [q[0][0] + w * 0.5, q[0][1]]], false, 0.8) + "Z", M.irisY, 0.9); }
  const q = out.q, m = q[Math.round(q.length * 0.5)], e = q[q.length - 1];
  return { svg, at: { base: [o.x, o.y], mid: [m[0], m[1]], tip: [e[0], e[1]] }, q };
}

// ---------------------------------------------------------------- the flower (measured on key-I4's middle flower; unit = its width)
const SIDE = [[-0.02, 0.03], [-0.1, -0.075], [-0.23, -0.115], [-0.37, -0.06], [-0.47, 0.08], [-0.5, 0.24], [-0.445, 0.4], [-0.34, 0.345], [-0.25, 0.25], [-0.17, 0.15], [-0.08, 0.09]];
const MIDP = [[-0.05, 0.01], [-0.125, 0.1], [-0.15, 0.23], [-0.095, 0.36], [0, 0.475], [0.095, 0.36], [0.15, 0.23], [0.125, 0.1], [0.05, 0.01]];
const STD = [[-0.025, 0.01], [-0.085, -0.13], [-0.075, -0.25], [0, -0.375], [0.07, -0.25], [0.08, -0.13], [0.025, 0.01]];
const STS = [[-0.01, 0.0], [-0.1, -0.06], [-0.165, -0.15], [-0.165, -0.265], [-0.085, -0.215], [-0.035, -0.12], [0.01, -0.03]];
const mir = (p) => p.map(([x, y]) => [-x, y]);
function flower0(o) {
  const { x, y, k } = o, a = (o.ang ?? 0) + sway(o, o.seed ?? 1, 2.4), T = frame(x, y, a, k), lod = o.lod ?? 2, w = clamp(o.wilt ?? 0), tu = o.turn ?? 0, fg = o.fog ?? 0, sd = o.seed ?? 1;
  const b = (c) => night(w ? mix(c, M.dryleaf, w * 0.86) : c, fg), c0 = b(M.iris), cd = b(w ? mix(M.irisD, M.dryleafD, w) : M.irisD), cl = b(M.irisLit), yy = night(mix(M.irisY, M.dryleafD, w), fg), ik = lod >= 2 ? (o.ink ?? TM.INK) : mix(cd, TM.INK, 0.45), iw = Math.max(lod >= 2 ? 2.2 : 1.1, k * (lod >= 2 ? 0.02 : 0.014));
  // wilt: the falls hang and narrow; turn: the near side widens, the far side folds
  const fold = (p, side) => p.map(([u, v], i) => { const sx = side === 0 ? 1 - 0.1 * Math.abs(tu) : side * tu > 0 ? 1 - 0.38 * Math.abs(tu) : 1 + 0.06 * Math.abs(tu); return T([u * sx * (1 - 0.48 * w) + (side === 0 ? tu * 0.13 : 0) * clamp(v * 3) + j(sd + i * 3, 0.03 * w), v * (1 - 0.1 * w) + w * 0.42 * Math.abs(u) + j(sd * 3 + i, 0.03 * w)]); });
  const G = (p, fill) => lod === 0 ? F(petal(p), fill) : FI(petal(p), fill, ik, iw);
  const vein = lod >= 2 && k > 110, inner = lod >= 1 && k > 50; let s = "";
  s += G(fold(STS, -1), cd) + G(fold(mir(STS), 1), cd) + G(fold(STD, 0).map((p) => p), lod ? mix(c0, cl, 0.25) : c0);
  if (inner && (vein || lod === 1)) { const v = [[-0.03, -0.06], [-0.035, -0.2], [0, -0.31]].map(T), v2 = [[0.03, -0.06], [0.04, -0.2]].map(T); s += L(sp(v, false), cd, iw * 0.6, 0.8) + L(sp(v2, false), cd, iw * 0.6, 0.6); }
  const sideP = (p, sg) => {
    const q = fold(p, sg); let z = G(q, c0);
    if (lod >= 1) z += F(petal(fold([[-0.36, -0.04], [-0.47, 0.08], [-0.5, 0.24], [-0.445, 0.4], [-0.4, 0.27], [-0.4, 0.12]].map(([u, v]) => [sg < 0 ? u : -u, v]), sg)), cd, 0.45);       // the outer edge turns away from the light
    if (inner) z += F(petal(fold([[-0.09, -0.05], [-0.22, -0.095], [-0.34, -0.045], [-0.24, -0.055]].map(([u, v]) => [sg < 0 ? u : -u, v]), sg)), cl, 0.85);
    if (vein) z += [[[-0.2, 0.0], [-0.32, 0.1], [-0.38, 0.27]], [[-0.17, 0.05], [-0.26, 0.15], [-0.31, 0.27]], [[-0.25, -0.03], [-0.38, 0.05], [-0.44, 0.2]]].map((l) => L(sp(fold(l.map(([u, v]) => [sg < 0 ? u : -u, v]), sg), false), cd, iw * 0.55, 0.75)).join("");
    // the yellow signal: a stroke along the ridge of the petal with a torn, fringed edge
    const Y = [[-0.02, 0.0], [-0.12, -0.05], [-0.24, -0.045], [-0.35, 0.03], [-0.255, 0.012], [-0.275, 0.085], [-0.2, 0.02], [-0.19, 0.075], [-0.13, 0.015], [-0.05, 0.035]].map(([u, v]) => [sg < 0 ? u : -u, v]);
    z += F("M" + fold(Y, sg).map((p) => `${r1(p[0])},${r1(p[1])}`).join("L") + "Z", yy); return z;
  };
  const near = tu >= 0 ? [sideP(mir(SIDE), 1), sideP(SIDE, -1)] : [sideP(SIDE, -1), sideP(mir(SIDE), 1)]; s += near.join("");
  s += G(fold(MIDP, 0), lod ? mix(c0, cl, 0.18) : c0);
  if (lod >= 1) s += F(petal(fold([[0.045, 0.06], [0.125, 0.1], [0.15, 0.23], [0.095, 0.36], [0, 0.475], [0.05, 0.3]], 0)), cd, 0.42);
  if (vein) s += [[[-0.05, 0.14], [-0.07, 0.24], [-0.035, 0.36]], [[0.045, 0.14], [0.065, 0.24], [0.03, 0.36]], [[0, 0.24], [0, 0.38]]].map((l) => L(l.length > 2 ? sp(fold(l, 0), false) : "M" + fold(l, 0).map((p) => p.map(r1).join(",")).join("L"), cd, iw * 0.55, 0.75)).join("");
  s += F("M" + fold([[-0.05, 0.0], [-0.085, 0.14], [-0.03, 0.07], [0, 0.23], [0.03, 0.07], [0.085, 0.14], [0.05, 0.0], [0, -0.035]], 0).map((p) => `${r1(p[0])},${r1(p[1])}`).join("L") + "Z", yy);
  return { svg: s, at: { centre: T([0, 0.05]), top: T([0, -0.37]), tip: T([0, 0.47]), stem: T([0, 0.1]) } };
}
const stem = (a, b, w, lod, fog, age = 0, bow = 0) => { const c = ageCols(age, fog), mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * bow, my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * bow, d = `M${r1(a[0])},${r1(a[1])}Q${r1(mx)},${r1(my)} ${r1(b[0])},${r1(b[1])}`; return (lod >= 1 ? L(d, lod >= 2 ? TM.INK : mix(c[1], TM.INK, 0.4), w + Math.max(2, w * 0.55)) : "") + L(d, mix(c[0], c[2], 0.2), w) + (lod >= 2 ? L(d, c[2], w * 0.3, 0.7) : ""); };
const sheath = (T, w, lod, fog, age = 0) => { const c = ageCols(age, fog); return FI(petal([[-0.5, 1.5], [-0.75, 0.6], [-0.35, -0.5], [0.15, 0.4], [0.6, -0.2], [0.75, 0.7], [0.45, 1.5]].map(([u, v]) => T([u * w, v * w]))), c[0], lod >= 2 ? TM.INK : mix(c[1], TM.INK, 0.4), Math.max(1.4, w * 0.13)); };
function plant0(o) {
  const { x, y, k } = o, n = o.n ?? 5, lod = o.lod ?? 2, sd = o.seed ?? 1, at = { base: [x, y] }, a0 = o.ang ?? 0, fw = o.fw ?? k * 0.3, cols = ageCols(o.age ?? 0, o.fog); let bk = "", fr = "", fl = "";
  for (let i = 0; i < n; i++) { const s = (i + 0.5) / n * 2 - 1, out = {}, b = BLADE({ x: x + s * k * 0.09, y, k: k * (0.62 + 0.3 * hash(sd + i * 3)) * (Math.abs(s) < 0.35 ? 0.62 : 1), w: k * (0.05 + 0.022 * hash(sd + i)), a: a0 + s * 17, bend: s * 26 + j(sd + i * 7, 12) + sway(o, sd + i, 2.6), lod, cols, out, inkW: o.inkW }); if (i % 2) bk += b; else fr += b; at["tip" + i] = out.q.at(-1).slice(0, 2); }
  const nf = o.flowers ?? 1;
  for (let i = 0; i < nf; i++) { const lean = a0 + (nf > 1 ? (i / (nf - 1) * 2 - 1) * 13 : j(sd, 4)) + sway(o, sd + i, 1.4), h = k * (0.78 - 0.17 * (i % 2)), T0 = frame(x, y, lean, 1), top = T0([0, -h]), f = flower0({ x: top[0], y: top[1], k: fw, ang: lean, turn: o.turn ?? j(sd + i * 5, 0.7), lod, fog: o.fog, t: o.t, still: o.still, seed: sd + i, wilt: o.age });
    fl += stem([x + j(sd + i, k * 0.03), y], top, Math.max(2, k * 0.022), lod, o.fog, o.age, 0.02) + (lod >= 1 ? sheath(frame(...T0([0, -h + fw * 0.12]), lean, 1), fw * 0.13, lod, o.fog, o.age) : "") + f.svg; at[i ? "flower" + i : "flower"] = f.at.centre; }
  return { svg: bk + fl + fr, at };
}
// a straw rope tie: 3 wraps, a knot, loose ends
function tie(T, w, h, seed = 1, n = 4) {
  let s = ""; for (let i = 0; i < n; i++) { const v = (i + 0.5) / n * 2 - 1, y0 = v * h + j(seed + i, h * 0.08), hh = h / n * 1.12, p = [[-w, y0 - hh], [0, y0 - hh * 0.55], [w, y0 - hh], [w * 1.04, y0 + hh * 0.8], [0, y0 + hh * 1.3], [-w * 1.04, y0 + hh * 0.8]].map(T); s += FI(sp(p, true, 0.8), i % 2 ? M.rope : mix(M.rope, M.ropeD, 0.18), TM.INK, Math.max(2, w * 0.07)); const tw = []; for (let q = 0; q < 6; q++) { const u = -0.8 + q * 0.32; tw.push("M" + [T([u * w, y0 - hh * 0.5]), T([(u + 0.14) * w, y0 + hh * 0.7])].map((p) => p.map(r1).join(",")).join("L")); } s += L(tw.join(""), M.ropeD, Math.max(1.2, w * 0.05)); }
  s += [[-0.2, 1, 0.55, 2.7], [0.15, 1, 0.95, 2.1], [0, 1, 0.1, 3]].map(([a, b, c, d]) => { const p = `M${T([a * w, b * h * 0.5]).map(r1).join(",")}Q${T([(a + c) * w * 0.8, h * 1.2]).map(r1).join(",")} ${T([c * w, d * h]).map(r1).join(",")}`; return L(p, TM.INK, w * 0.26) + L(p, M.rope, w * 0.15); }).join("");
  return s + FI(sp([[-0.32, -0.4], [0, -0.62], [0.36, -0.35], [0.34, 0.4], [0, 0.6], [-0.36, 0.4]].map(([a, b]) => T([a * w, b * h])), true, 0.9), mix(M.rope, "#ffffff", 0.12), TM.INK, Math.max(2, w * 0.08));
}
// ---------------------------------------------------------------- the bunch over a door
const FAN = [[-52, 0.5, 0.21, 0.5], [50, 0.5, 0.21, -0.5], [-27, 0.6, 0.24, 0.35], [25, 0.62, 0.24, -0.3], [0, 0.66, 0.24, 0.1], [-39, 0.36, 0.22, 0.3], [37, 0.37, 0.22, -0.35], [-13, 0.42, 0.25, 0.15], [14, 0.4, 0.25, -0.2]];
function bunch0(o) {
  const { x, y, k } = o, age = clamp(o.age ?? 0), a0 = (o.ang ?? 0) + sway(o, 3, 1.1), T = frame(x, y, a0, k), sd = o.seed ?? 1, lod = o.lod ?? 2, dr = age * 0.62, cols = ageCols(age), gone = clamp(o.gone ?? 0), at = { tie: [x, y], top: T([0, -0.68]), l: T([-0.48, -0.3]), r: T([0.48, -0.3]) }; let s = "";
  const nl = 15, bl = (i, a, len, w, lo = lod) => { const s0 = T([a / 400, -0.02]); return BLADE({ x: s0[0], y: s0[1], k: k * len * (1 - 0.12 * age), w: k * w * (1 - 0.35 * age), a: a0 + a * (1 - 0.1 * age), bend: a * (0.42 + dr * 1.9) + j(sd + i * 3, 10 + 26 * age) + sway(o, sd + i, 2), lod: lo, cols: i % 3 === 1 ? [mix(cols[0], cols[1], 0.4), cols[1], cols[0]] : cols, inkW: Math.max(2, k * 0.0085) }); };
  if (gone < 1) {
    for (let i = 0; i < nl; i++) if (hash(i * 7 + 2) >= gone * 0.9) { const q = (i * 7) % nl, a = (q / (nl - 1) * 2 - 1) * 68; s += bl(i, a + j(sd + i, 5), 0.5 + 0.18 * hash(sd + i * 5) - Math.abs(a) * 0.0012, 0.05); }
    FAN.forEach(([a, h, w, tu], i) => { if (o.skip === i || hash(i * 5 + 1) < gone * 0.9) return; const aa = a * (1 + 0.12 * age), p = T([Math.sin(aa * R) * h * (1 - 0.1 * age), -Math.cos(aa * R) * h * (1 - 0.18 * age)]), f = flower0({ x: p[0], y: p[1], k: k * w * (1.13 - 0.38 * age), ang: a0 + aa * (0.62 + age), turn: tu, lod, wilt: age, seed: sd + i, t: o.t, still: o.still }); s += stem(T([a / 700, 0]), p, k * 0.013, lod, 0, age, a / 900) + f.svg; if (i === 7) at.flower = f.at.centre; });
    [[-61, 0.44], [59, 0.46], [-20, 0.3], [21, 0.32], [2, 0.27]].forEach(([a, l], i) => { if (hash(i * 9 + 4) >= gone * 0.9) s += bl(i + 40, a, l, 0.052); });
    for (let i = 0; i < 9; i++) { const a = (i / 8 * 2 - 1) * 27, q = T([a / 330, 0.02]); s += BLADE({ x: q[0], y: q[1], k: k * (0.2 + 0.1 * hash(sd + i * 9)), w: k * 0.04, a: a0 + 180 - a, bend: -a * 0.3, lod: Math.min(lod, 1), cols: i % 2 ? cols : [cols[1], mix(cols[1], TM.INK, 0.4), cols[0]], ink: TM.INK, inkW: Math.max(2, k * 0.008) }); }
  }
  const pS = FAN[3], q = T([Math.sin(pS[0] * R) * pS[1], -Math.cos(pS[0] * R) * pS[1]]); at.sprig = q; at.flower = at.flower ?? T([0, -0.42]);
  return { svg: s + tie(T0(x, y, a0), k * 0.088, k * 0.05, sd), at };
}
const T0 = (x, y, a) => frame(x, y, a, 1);
function sprig0(o) {
  const { x, y, k } = o, a0 = (o.ang ?? 0) + sway(o, 2, 1.6), T = frame(x, y, a0, k), lod = o.lod ?? 2, cols = ageCols(o.age ?? 0); let s = "";
  const B2 = (dx, dy, l, a, b, i) => { const p = T([dx, dy]); s += BLADE({ x: p[0], y: p[1], k: k * l, w: k * 0.062, a: a0 + a, bend: b + sway(o, i, 3), lod, cols, inkW: Math.max(2.4, k * 0.0095) }); };
  B2(-0.02, 0.19, 0.78, -9, -26, 1); B2(0.02, 0.19, 0.68, 11, 34, 2);
  const f = flower0({ x: T([0, -0.55])[0], y: T([0, -0.55])[1], k: k * 0.44, ang: a0, turn: o.turn ?? 0.2, lod, t: o.t, still: o.still, wilt: o.age, seed: 4 }), bud = T([0.125, -0.38]);
  s += stem(T([0.005, 0.0]), bud, k * 0.017, lod, 0, o.age, -0.12) + FI(petal([[-0.02, 0.05], [-0.035, -0.02], [0.0, -0.13], [0.035, -0.02], [0.02, 0.05]].map(([u, v]) => T([0.125 + u + v * -0.25, -0.38 + v]))), M.iris, TM.INK, Math.max(2, k * 0.009));
  s += stem(T([0, 0.2]), T([0, -0.54]), k * 0.024, lod, 0, o.age, 0.015) + sheath(frame(...T([0, -0.48]), a0, 1), k * 0.052, lod, 0, o.age) + f.svg;
  B2(0, 0.2, 0.42, 3, 15, 3);
  return { svg: s, at: { grip: [x, y], flower: f.at.centre, tip: f.at.top, base: T([0, 0.2]) } };
}
// ---------------------------------------------------------------- the one leaf over his door
const TAU2 = Math.PI * 2;
function single0(o) {
  const { x, y, k } = o, age = clamp(o.age ?? 0), curl = clamp(o.curl ?? 0), u = clamp(o.fall ?? 0), drop = o.drop ?? 900, held = o.held; let s = "";
  const c0 = ageCols(age), dry = clamp(age * 2 - 1), cols = [mix(c0[0], M.rope, 0.5 * dry), mix(c0[1], M.rope, 0.18 * dry), mix(c0[2], M.irisY, 0.5 * dry)], fl = u > 0 ? ez(Math.min(1, u * 1.02)) * 0.35 + u * 0.65 : 0, sw = u > 0 ? Math.sin(u * 9.4) * (1 - u) : 0;
  const lx = x + (held ? 0 : j(1, 2)) + sw * k * 0.55 + u * k * 0.12, ly = y + (held ? 0 : k * 0.09) + fl * drop, land = ez((u - 0.86) / 0.14), a = held ? (o.ang ?? 0) : 180 + (o.ang ?? 0) + sway(o, 5, 3) * (1 - u) + sw * 52 + land * 82 - 0;
  if (!held) { const lp = `M${r1(x)},${r1(y)}Q${r1(x - k * 0.05)},${r1(y + k * 0.07)} ${r1(x)},${r1(y + k * 0.13)}Q${r1(x + k * 0.055)},${r1(y + k * 0.07)} ${r1(x)},${r1(y)}`; s += L(lp, TM.INK, k * 0.035) + L(lp, M.rope, k * 0.018) + FI(sp([[-1, -1], [1, -1.1], [1.1, 1], [-1, 1.1]].map(([a, b]) => [x + a * k * 0.02, y + b * k * 0.02])), M.iron, TM.INK, 2); }
  const f = leaf0({ x: lx, y: ly, k, w: k * (0.135 + 0.03 * age) * (u > 0 && u < 1 ? 0.45 + 0.55 * Math.abs(Math.cos(u * TAU2)) : 1), ang: a, bend: (held ? 16 : -12) + 15 * age, cp: 2.6 + 1.6 * age, curl: curl * (0.9 - 0.45 * land), cols, age, still: o.still, t: o.t, tipY: age < 0.45, seed: 5, inkW: Math.max(2.6, k * 0.014) }); s += f.svg;
  if (age > 0.4) for (const [v, i0, i1] of [[-0.55, 1, 8], [0.5, 1, 7], [0.24, 2, 9]]) { const wd = k * 0.075, q = f.q.slice(i0, i1).map(([px, py, pa], i) => { const m = v * wd * prof((i + i0) / 11); return [px + Math.cos(pa * R) * m, py + Math.sin(pa * R) * m]; }); s += L(sp(q, false), v > 0.4 ? cols[1] : cols[2], k * 0.008, 0.8 * age); }
  return { svg: s, at: { nail: [x, y], ...f.at, grip: [lx, ly] } };
}
// ---------------------------------------------------------------- the load on his back
const LOAD = [[-0.2, 0.33], [0.2, 0.34], [0, 0.45], [-0.1, 0.39], [0.11, 0.4], [-0.25, 0.23], [0.25, 0.235], [-0.05, 0.3], [0.15, 0.28], [-0.15, 0.245], [0.045, 0.2]];
function armful0(o) {
  const { x, y, k } = o, a0 = (o.ang ?? 0) + sway(o, 6, 1), T = frame(x, y, a0, k), lod = o.lod ?? 2, cols = ageCols(0); let s = "";
  const B3 = (i, dx, dy, l, a, b, w = 0.034) => { const p = T([dx, dy]); s += BLADE({ x: p[0], y: p[1], k: k * l, w: k * w, a: a0 + a, bend: b + sway(o, i, 2), lod: i % 2 ? 1 : lod, cols: i % 3 ? cols : [mix(cols[0], cols[1], 0.45), cols[1], cols[0]], ink: TM.INK, inkW: Math.max(2, k * 0.0055) }); };
  for (let i = 0; i < 17; i++) { const v = ((i * 5) % 17) / 16 * 2 - 1; B3(i, v * 0.07, 0.02, 0.46 + 0.1 * hash(i * 3), v * 30, v * 26 + j(i, 9)); }
  for (let i = 0; i < 13; i++) { const v = ((i * 5) % 13) / 12 * 2 - 1; B3(i + 20, v * 0.08, 0.02, 0.34 + 0.13 * hash(i * 7), 180 - v * 17, -v * 12, 0.03); }
  LOAD.forEach(([dx, h], i) => { const p = T([dx, -h]); s += flower0({ x: p[0], y: p[1], k: k * (0.135 + 0.02 * hash(i)), ang: a0 + dx * 120, turn: clamp(dx * -3 + j(i, 0.3), -0.8, 0.8), lod, t: o.t, still: o.still, seed: i + 3 }).svg; if (i % 4 === 1) B3(i + 50, dx * 0.4, -0.06, 0.3, dx * 110, dx * 60, 0.03); });
  // the straw mat round the middle, two ropes
  const mat = [[-0.095, -0.13], [0, -0.145], [0.095, -0.13], [0.108, 0], [0.098, 0.13], [0, 0.145], [-0.098, 0.13], [-0.108, 0]].map(T), id = TM.uid("af"), d = sp(mat, true, 0.8); let ln = "", ln2 = "";
  for (let i = 0; i < 13; i++) { const u = -0.1 + i * 0.0167; ln += `M${T([u, -0.15]).map(r1).join(",")}L${T([u + j(i, 0.004), 0.15]).map(r1).join(",")}`; }
  for (let i = 0; i < 40; i++) { const u = -0.1 + (i % 13) * 0.0167 + 0.008, v = -0.13 + 0.26 * hash(i); ln2 += `M${T([u, v]).map(r1).join(",")}L${T([u, v + 0.03]).map(r1).join(",")}`; }
  s += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + F(d, M.mat) + `<g clip-path="url(#${id})">` + F(sp([[0.03, -0.17], [0.16, -0.17], [0.16, 0.17], [0.045, 0.17], [0.07, 0]].map(T), true, 0.6), M.matD, 0.75) + L(ln, M.matD, k * 0.0035) + L(ln2, mix(M.mat, "#ffffff", 0.3), k * 0.003, 0.7) + `</g>` + L(d, TM.INK, Math.max(3, k * 0.0075));
  for (const v of [-0.075, 0.075]) { const c = T([0, v]); s += tie(T0(c[0], c[1], a0), k * 0.108, k * 0.014, v * 100 + 9, 2); }
  const at = { grip: [x, y], top: T([0, -0.55]), bottom: T([0, 0.45]), rope: T([0.1, -0.075]), hairRoot: T([0.13, -0.33]) }, h = clamp(o.hair ?? 0); at.hairTip = at.hairRoot;
  if (h > 0) { // one hair: comes out between the flowers, bows outward and hangs, always flowing (T 2.6 s)
    const N = 12, q = []; for (let i = 0; i <= N; i++) { const s1 = i / N, ph = (o.t ?? 0) * 2 * Math.PI / 2.6 - s1 * 3.4; q.push([at.hairRoot[0] + (o.hairDir ?? 1) * k * (0.2 * Math.sin(Math.min(1, s1 * 1.6) * Math.PI / 2) + 0.022 * Math.sin(ph) * s1 * 2), at.hairRoot[1] + k * (-0.1 * Math.sin(Math.min(1, s1 * 2.2) * Math.PI) + 0.62 * s1 * s1 * h)]); }
    const m = Math.max(2, Math.ceil(N * Math.min(1, h * 1.3))), p = q.slice(0, m + 1), wd = (i) => k * 0.0095 * Math.sin(Math.min(1, (i + 0.6) / 3) * Math.PI / 2) * (1 - i / (m + 0.4)) + 1.2, A = p.map((c, i) => [c[0] - wd(i), c[1]]), Bq = p.map((c, i) => [c[0] + wd(i), c[1]]).reverse();
    s += FI(sp(A.concat(Bq), true, 0.6), M.hair, TM.INK, 2) + L(sp(p.slice(1, -1), false), M.sheen, k * 0.004); at.hairTip = p[m];
  }
  return { svg: s, at };
}
function tear0(o) {
  const { x, y, k } = o, u = clamp(o.u ?? 0), b = bunch0({ ...o, skip: 3, gone: 0 }), rest = b.at.sprig, sk = k * 0.86, home = [x + (rest[0] - x) * 0.32, y + (rest[1] - y) * 0.32], ha = Math.atan2(rest[0] - x, y - rest[1]) / R, hand = o.hand ?? [x + k * 0.5, y + k * 0.7], hA = o.handAng ?? 24;
  const pull = ez(u / 0.35), free = ez((u - 0.38) / 0.4), dx = hand[0] - home[0], dy = hand[1] - home[1], d = Math.hypot(dx, dy) || 1, pre = [home[0] + dx / d * k * 0.07 * pull, home[1] + dy / d * k * 0.07 * pull], g = [lerp(pre[0], hand[0], free), lerp(pre[1], hand[1], free)], sp1 = sprig0({ x: g[0], y: g[1], k: sk, ang: lerp(ha + pull * 7, hA, free) + Math.sin(clamp((u - 0.38) / 0.5) * 12) * 7 * (1 - free), t: o.t, still: o.still });
  let bits = ""; if (u > 0.36 && u < 1) for (let i = 0; i < 4; i++) { const v = (u - 0.36) / 0.64, bx = home[0] + j(i + 3, 0.5) * k * v, by = home[1] + k * (-0.25 * v + 1.3 * v * v) * (0.7 + 0.5 * hash(i)); bits += BLADE({ x: bx, y: by, k: k * 0.11, w: k * 0.032, a: i * 80 + v * 500, bend: 40, lod: 1, inkW: 2.5, ink: TM.INK }); }
  return { svg: b.svg + bits, sprig: sp1.svg, at: { ...b.at, grip: g, flower: sp1.at.flower } };
}
const RJ = 'stroke-linecap="round" stroke-linejoin="round"', wrap = (f) => (o) => { const q = f(o), g = (z) => `<g ${RJ}>${z}</g>`; return { ...q, svg: g(q.svg), ...(q.sprig ? { sprig: g(q.sprig) } : {}) }; };
export const flower = wrap(flower0), leaf = wrap(leaf0), plant = wrap(plant0), bunch = wrap(bunch0), sprig = wrap(sprig0), single = wrap(single0), armful = wrap(armful0), tear = wrap(tear0);
const KINDS = { flower, leaf, plant, bunch, sprig, single, armful, tear };
export const draw = (o) => { if (!KINDS[o.kind]) throw new Error(`tm iris: no kind "${o.kind}" (have ${Object.keys(KINDS).join(", ")})`); return KINDS[o.kind](o); };
