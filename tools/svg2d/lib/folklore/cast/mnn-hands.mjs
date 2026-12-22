// Manananggal: HANDS and ARMS of Mateo and Nanay (D3, 22 Dec 2026), typed off key-I1 / I7 / I8. One mitten outline, a thumb, three short lobes. The way of re-hands.mjs (its pose points and pure tools are imported), no paper.
// ============================== USAGE ==============================
//   import { limb, hand, arm, HANDS } from "./folklore/cast/mnn-hands.mjs";      MN.mood() and MN.resetIds() first.   The bodies call this for you: st.near / st.far take the same options.
//   limb({ who: "mateo" | "nanay", from: [x, y] shoulder, pose, grip: [x, y] | wrist: [x, y] (screen px), k (px per hh), ang (screen deg of the hand: 0 works to the right, 90 down; left out = natural on this forearm),
//          side 1 | -1 (the thumb's side: with ang 0 it is up for 1, down for -1), bend 1 | -1 (side of the elbow, FIXED per shot), l: [upper, fore] hh, roll (how far under the elbow the rolled sleeve ends, hh),
//          to2 + u (blend to another hand pose), size, light 1 | -1, grey: 0..1 (Tala's skin on arm and hand, with veins), owner: "mateo.near" (gate log), holds, touch, cover, edge, fore })
//      -> { arm, under, over, at: { wrist, palm, tip, thumb, grip }, dir, elbow, miss }     order: arm, under, THE HELD THING, over
//   hand(pose, { x, y (wrist), k, ang, side, who, ... })  -> { svg, under, over, at }     a hand alone (an insert): it brings a bit of forearm; give fdir + stub: { len, hw } for a longer one
//   POSES (which shot):  holdFoot (both sides of a foot, 1 3) | finger (one finger out, the toes hold it, 4) | grip fist (a shirt, a sleeve, a handle, 5 12) | scoop (into the sack, 11) | cup (round a bowl's side, the thumb over the rim, 11 14) |
//           tip (the same hand turning the bowl over, 14) | rest (hangs; behindBack: use it at the waist, 15) | stroke (18) | pour (a fist round the sack's mouth, 18) | cradle (under a sack, 21) | pinch (anklet, 24) | ground (flat on the ground, side view, 33 34) |
//           clasp (round another hand, 29) | push (pushes down, 30) | open palmUp stop flat lay holdEdge holdFront (as in re-hands)
// Pure functions: no state, no random.
import * as MN from "../../legend-mnn-look.mjs";
import { logArm, logHand } from "../../limbs.mjs";
import { HANDS as RH, path, poly, sample, tubePts, taperLine as tl0, f1 } from "./re-hands.mjs";
const { M, E, mix, lerp, clamp, uid } = MN, D = Math.PI / 180;
export { path, poly, sample, tubePts, f1 };
export const l2 = (a, b, u) => a.map((v, i) => lerp(v, b[i] ?? v, u));
export const taperLine = (P, w, o = {}) => tl0(P, w, { col: E.ink, ...o });
export const lineW = (k) => Math.max(3.5, 0.0235 * k);
export function ink(d, w, { col = E.ink, swell = 0.2 } = {}) { const a = `fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"`; if (!swell || w < 4) return `<path d="${d}" ${a}/>`; const id = uid("i"), o = f1(w * swell); return `<path id="${id}" d="${d}" ${a}/><use href="#${id}" x="${o}" y="${o}"/>`; }
export const skinOf = (g = 0) => g > 0 ? { f: mix(M.skin, M.tskin, g), s: mix(M.skinS, M.tskinS, g) } : { f: M.skin, s: mix(M.skin, M.skinS, 0.62) };

// ---------- poses: 1 = an open hand, wrist to longest tip; wrist at 0,0, working to the right, thumb up. T thumb, A B C lobes: [root, joint, tip]
const A = { ...RH }, add = (n, base, o) => { A[n] = { ...A[base], ...o, w: { ...A[base].w, ...(o.w ?? {}) } }; };
// key-I1: the hand comes from above, the lobes go down round the foot's side, the thumb lies along its top
add("holdFoot", "open", { arm: 10, palm: [[-0.05, -0.125], [0.15, -0.2], [0.34, -0.22], [0.5, -0.17], [0.56, 0.0], [0.5, 0.17], [0.34, 0.22], [0.15, 0.19], [-0.05, 0.125]], T: [[0.18, -0.12], [0.42, -0.24], [0.63, -0.2]], A: [[0.4, -0.08], [0.66, 0.0], [0.86, 0.1]], B: [[0.4, 0.04], [0.63, 0.11], [0.79, 0.21]], C: [[0.36, 0.12], [0.54, 0.2], [0.66, 0.29]], grip: [0.62, -0.02], nick: [0.2, 0.2] });
add("finger", "fist", { arm: 0, T: [[0.12, -0.14], [0.3, -0.2], [0.45, -0.13]], A: [[0.3, -0.13], [0.62, -0.13], [0.92, -0.09]], B: [[0.26, 0.02], [0.44, 0.04], [0.54, 0.05]], C: [[0.24, 0.13], [0.39, 0.15], [0.47, 0.16]], grip: [0.84, -0.1], nick: [0, 0.26], w: { A: [0.098, 0.078] } });
add("scoop", "palmUp", { arm: -14, palm: [[-0.05, -0.12], [0.14, -0.15], [0.32, -0.12], [0.5, -0.1], [0.6, 0.0], [0.56, 0.14], [0.38, 0.22], [0.17, 0.2], [-0.05, 0.125]], T: [[0.16, -0.06], [0.34, -0.2], [0.52, -0.24]], A: [[0.42, 0.0], [0.7, 0.0], [0.9, -0.12]], B: [[0.42, 0.06], [0.72, 0.09], [0.94, -0.02]], C: [[0.38, 0.12], [0.62, 0.16], [0.82, 0.08]], grip: [0.55, -0.1] });
add("cup", "holdEdge", { arm: -14 }); add("tip", "holdEdge", { arm: -40 });
add("stroke", "lay", { arm: 8 }); add("pour", "grip", { arm: -6 }); add("cradle", "flat", { arm: -10, T: [[0.16, -0.1], [0.36, -0.24], [0.56, -0.24]], A: [[0.4, -0.1], [0.66, -0.06], [0.84, 0.03]], B: [[0.42, 0.02], [0.68, 0.06], [0.85, 0.15]], C: [[0.4, 0.11], [0.6, 0.17], [0.74, 0.25]] });
// key-I8: the hand lies flat, seen from the side: a low back, the lobes run forward and end round on the ground
add("ground", "flat", { arm: 80, palm: [[-0.08, -0.05], [0.02, -0.14], [0.2, -0.2], [0.42, -0.19], [0.58, -0.1], [0.6, 0.06], [0.44, 0.14], [0.18, 0.15], [-0.06, 0.12]], T: [[0.12, 0.04], [0.3, 0.12], [0.5, 0.15]], A: [[0.42, -0.1], [0.68, -0.08], [0.9, 0.05]], B: [[0.42, -0.02], [0.64, 0.02], [0.82, 0.1]], C: [[0.38, 0.05], [0.56, 0.09], [0.7, 0.14]], grip: [0.45, 0.2], nick: [0.3, 0.3], w: { T: [0.1, 0.08], A: [0.105, 0.088], B: [0.105, 0.088], C: [0.1, 0.084] } });
add("push", "stop", { arm: 0 });
for (const n of Object.keys(A)) if (n !== "ground") { const q = A[n].palm.map((p) => [...p]); q[0][1] = Math.min(q[0][1], -0.148); q[q.length - 1][1] = Math.max(q[q.length - 1][1], 0.148); A[n] = { ...A[n], palm: q }; }   // the palm's root is as wide as the wrist
export const HANDS = A;
export const SIZE = { mateo: 0.52, nanay: 0.49 };
const FN = ["T", "A", "B", "C"], ALL = ["palm", ...FN], lp = (a, b, u) => a.map((p, i) => l2(p, b[i], u));
function poseOf(n, to, u = 0) {
  const a = A[n]; if (!a) throw new Error(`mnn-hands: no pose "${n}" (have ${Object.keys(A).join(", ")})`); if (!to || u <= 0) return a; const b = A[to]; if (!b) throw new Error(`mnn-hands: no pose "${to}"`); if (u >= 1) return b;
  const o = u < 0.5 ? a : b, r = { under: o.under, top: o.top, nick: l2(a.nick, b.nick, u), arm: lerp(a.arm, b.arm, u), palm: lp(a.palm, b.palm, u), grip: l2(a.grip, b.grip, u), w: {} }; for (const f of FN) { r[f] = lp(a[f], b[f], u); r.w[f] = l2(a.w[f], b.w[f], u); } return r;
}
const place = (o) => { const S = SIZE[o.who ?? "mateo"] * (o.k ?? 200) * (o.size ?? 1), side = o.side ?? 1, a = (o.ang ?? 0) * D, c = Math.cos(a), s = Math.sin(a), X = o.x ?? 0, Y = o.y ?? 0; return { S, side, T: (p) => { const x = p[0] * S, y = p[1] * S * side; return [X + x * c - y * s, Y + x * s + y * c]; } }; };
const V = { mateo: { U: [0.235, 0.228, 0.24, 0.232], S: [0.23, 0.23], F: [0.152, 0.142, 0.083], l: [1.14, 0.9] }, nanay: { U: [0.225, 0.24, 0.268], F: [0.146, 0.142, 0.085], B: [0.155, 0.15, 0.142], l: [1.02, 0.84] } };
export const REACH = { mateo: V.mateo.l, nanay: V.nanay.l };

export function hand(name, o = {}) {
  const P = poseOf(name, o.to, clamp(o.u ?? 0)), { S, side, T } = place(o), k = o.k ?? 200, w = o.w ?? lineW(k), slim = w * 0.45, lt = o.light ?? 1, X = o.x ?? 0, Y = o.y ?? 0, sk = o.skin ?? skinOf(o.grey ?? 0), Fw = V[o.who ?? "mateo"].F;
  const fdir = (o.fdir ?? (o.ang ?? 0) + P.arm * side) * D, stub = o.stub ?? { len: 0.16 * k, hw: (d) => (Fw[2] + d / k * 0.06) * k * (o.size ?? 1) - slim };
  const C = {}, HW = {}; for (const f of FN) { C[f] = sample(P[f].map(T), 4); const [a, b] = P.w[f].map((v) => v * S); HW[f] = (s) => Math.max(1, lerp(a, b, s) - slim); }
  const palm = P.palm.map(T), DD = { palm: path(palm) }; for (const f of FN) DD[f] = path(tubePts(C[f], HW[f]));
  // the last bit of the forearm belongs to the hand: wrist and arm are one outline in every layer order
  const q = (d) => [X + Math.cos(fdir) * d, Y + Math.sin(fdir) * d], into = 0.05 * k, sl = stub.len, dd = [-sl, -sl * 0.66, -sl * 0.33, 0, into], st0 = tubePts(dd.map(q), (v) => stub.hw(Math.max(0, -dd[Math.round(v * 4)])), { tip: false }).map((p, i) => i % 5 === 0 || i % 5 === 4 ? [...p, 1] : p);
  const stF = tubePts([-sl - 0.02 * k, ...dd.slice(1)].map(q), (v) => stub.hw(Math.max(0, -dd[Math.round(v * 4)])), { tip: false }).map((p, i) => i % 5 === 0 || i % 5 === 4 ? [...p, 1] : p);   // the fill starts a hair earlier than its ink
  const has = (L, f) => L.includes(f), un = P.under, base = (L) => ALL.filter((f) => L(f) && !has(P.top, f));
  const nick = (a, b, len) => {
    if (len <= 0.02) return ""; const m = C.A.length - 1, mid = (u) => { const i = Math.min(m - 1, Math.floor(u * m)), v = u * m - i, A1 = l2(C[a][i], C[a][i + 1], v), B1 = l2(C[b][i], C[b][i + 1], v); return [l2(A1, B1, HW[a](u) / (HW[a](u) + HW[b](u))), Math.hypot(A1[0] - B1[0], A1[1] - B1[1])]; };
    let u0 = 1; while (u0 > 0.3 && mid(u0)[1] > (HW[a](u0) + HW[b](u0)) * 0.98) u0 -= 0.04;
    const mm = mid(1), m0 = mid(0.8), ml = Math.hypot(mm[0][0] - m0[0][0], mm[0][1] - m0[0][1]) || 1, ex = u0 >= 1 ? Math.sqrt(Math.max(0, (HW[a](1) + HW[b](1)) ** 2 / 4 - mm[1] ** 2 / 4)) + w * 0.4 : 0, st = u0 >= 1 ? [mm[0][0] + (mm[0][0] - m0[0][0]) / ml * ex, mm[0][1] + (mm[0][1] - m0[0][1]) / ml * ex] : mid(Math.min(1, u0 + 0.25))[0];
    const tot = Math.hypot(C[a][m][0] - C[a][0][0], C[a][m][1] - C[a][0][1]) || 1, u1 = Math.max(0.02, u0 - len * S / tot); return taperLine([st, mid((u0 + u1) / 2)[0], mid(u1)[0]], w * 0.8, { a: 0, b: 0.7 });
  };
  const layer = (L, top) => {
    if (!L.length && !top.length) return ""; let s = ""; const wr = has(L, "palm");
    if (L.length) {
      if (wr) s += `<path d="${path(st0.slice(0, 5), false)}M${path(st0.slice(5), false).slice(1)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linecap="butt"/>`;
      s += `<g fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round">${L.map((f) => `<path d="${DD[f]}"/>`).join("")}</g>`;
      const id = uid("h"), sh = 0.044 * S, box = wr ? poly([[-sl + 4, -3 * S], [2.5 * S, -3 * S], [2.5 * S, 3 * S], [-sl + 4, 3 * S]].map(([a, b]) => [X + Math.cos(fdir) * a - Math.sin(fdir) * b, Y + Math.sin(fdir) * a + Math.cos(fdir) * b])) : poly([[X - 2 * S, Y - 2 * S], [X + 2 * S, Y - 2 * S], [X + 2 * S, Y + 2 * S], [X - 2 * S, Y + 2 * S]]);
      s += `<clipPath id="${id}">${L.map((f) => `<path d="${DD[f]}"/>`).join("")}${wr ? `<path d="${path(stF)}"/>` : ""}</clipPath>${wr ? `<path d="${path(stF)}" fill="${sk.f}"/>` : ""}<g clip-path="url(#${id})"><path d="${box}" fill="${sk.s}"/><g fill="${sk.f}" stroke="${sk.f}" stroke-width="${f1(w * 0.9)}" transform="translate(${f1(sh * lt * 0.7)} ${f1(-sh * 1.25)})">${L.map((f) => `<path d="${DD[f]}"/>`).join("")}</g>${wr ? `<path d="${path(stF)}" fill="${sk.f}"/>` : ""}</g>`;
      s += (has(L, "A") && has(L, "B") ? nick("A", "B", P.nick[0]) : "") + (has(L, "B") && has(L, "C") ? nick("B", "C", P.nick[1]) : "");
    }
    for (const f of top) { const cc = C[f].slice(1), iw = w * 0.95; s += `<path d="${path(tubePts(cc, (v) => HW[f](v) - 1.5 + (iw + 1.5) * clamp((v - 0.04) * 3)))}" fill="${E.ink}"/><path d="${DD[f]}" fill="${sk.f}"/>`; }   // a part that crosses the others: its own ink, thinning out at the root
    if (wr && (o.grey ?? 0) > 0.5) s += [[[0.02, -0.02], [0.2, -0.06], [0.36, -0.02]], [[0.12, 0.08], [0.26, 0.06], [0.4, 0.1]]].map((L2) => taperLine(L2.map(T), w * 0.45, { col: M.vein, a: 0.3, b: 0.8 })).join("");
    return s;
  };
  const under = layer(base((f) => has(un, f)), P.top.filter((f) => has(un, f))), over = layer(base((f) => !has(un, f)), P.top.filter((f) => !has(un, f)));
  const at = { wrist: [X, Y], palm: T([0.32, 0]), tip: C.A[C.A.length - 1], thumb: C.T[C.T.length - 1], grip: T(P.grip) };
  if (o.owner) logHand({ owner: o.owner, wrist: [X, Y], tip: C.B[C.B.length - 1], grip: at.grip, pose: name, headH: k * 0.9, holds: o.holds, touch: o.touch, reach: o.reach, big: true, cover: o.cover });
  return { svg: under + over, under, over, at, arm: P.arm };
}
const wristFor = (name, o) => { const P = poseOf(name, o.to, clamp(o.u ?? 0)), { T } = place({ ...o, x: 0, y: 0 }), g = { tip: P.A[2], thumb: P.T[2], palm: [0.32, 0] }[o.by] ?? P.grip, r = T(g); return [o.grip[0] - r[0], o.grip[1] - r[1]]; };

// ---------- the arm
export function arm(o) {
  const who = o.who ?? "mateo", v = V[who], k = o.k, w = o.lw ?? lineW(k), slim = w * 0.45, q = o.size ?? 1, S = o.from, lt = o.light ?? 1, bend = o.bend ?? 1, [a1, a2] = (o.l ?? v.l).map((x) => x * k); let W = o.to.slice(0, 2);
  let dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || 1; const max = (a1 + a2) * 0.997, soft = max * 0.95;
  if (d > soft) { const e = soft + (max - soft) * (1 - Math.exp(-(d - soft) / (max - soft))); W = [S[0] + dx / d * e, S[1] + dy / d * e]; dx = W[0] - S[0]; dy = W[1] - S[1]; d = e; }
  const nr = Math.max(d, Math.abs(a1 - a2) + 0.1 * k), an = Math.atan2(dy, dx) + bend * Math.acos(clamp((a1 * a1 + nr * nr - a2 * a2) / (2 * a1 * nr), -1, 1));
  // a hand close to its own body: the elbow drops under the shoulder and points a little at us (both bones look shorter), blended so nothing pops
  const cz = o.l || o.elbow ? 0 : 1 - clamp((d / k - 0.5) / 0.75), cl = cz * cz * (3 - 2 * cz), rise = Math.max(0, S[1] - W[1]) / k, drop = [S[0] - bend * 0.1 * k, S[1] + clamp(v.l[1] * 0.98 - rise, 0.36, 0.74) * k];
  const El = o.elbow ?? l2([S[0] + Math.cos(an) * a1, S[1] + Math.sin(an) * a1], drop, cl), fdir = Math.atan2(W[1] - El[1], W[0] - El[0]), udir = Math.atan2(El[1] - S[1], El[0] - S[0]), fl = Math.hypot(W[0] - El[0], W[1] - El[1]) || 1, ul = Math.hypot(El[0] - S[0], El[1] - S[1]) || 1;
  const wid = (L) => (s) => { const n = L.length - 1, i = clamp(Math.floor(s * n), 0, n - 1), u = clamp(s * n - i); return Math.max(1, lerp(L[i], L[i + 1], u * u * (3 - 2 * u)) * k * q - slim); };
  const seg = (A0, B0, ws, op, bow = 0) => { const x = -(B0[1] - A0[1]) * bow, y = (B0[0] - A0[0]) * bow; return tubePts([0, 1, 2, 3, 4, 5, 6].map((i) => { const c = l2(A0, B0, i / 6), b = Math.sin(Math.PI * i / 6); return [c[0] + x * b, c[1] + y * b]; }), wid(ws), op); };
  const bs = Math.sign(Math.sin(fdir - udir)) || 1, roll = o.roll ?? (who === "mateo" ? 0.2 : 0), f = [Math.cos(fdir), Math.sin(fdir)], n = [-f[1], f[0]], g = o.grey ?? 0, sk = skinOf(g), LW = `stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"`;
  const stub = { len: clamp(fl / k - (who === "mateo" ? roll + 0.16 : 0.1), 0.015, 0.16) * k, hw: (d2) => wid(v.F)(clamp(1 - d2 / fl)) };
  // tubes that share a joint: one ink outline, one hard shadow on the lower side
  const join = (list, fill, shade, inside = "", big = 0) => {
    const id = uid("a"), ds = list.map((L) => `<path d="${typeof L === "string" ? L : path(L)}"/>`).join(""), sh = 0.022 * k * q;
    return `<g fill="${E.ink}" ${LW}>${ds}</g><clipPath id="${id}">${ds}</clipPath><g clip-path="url(#${id})"><path d="${poly([[S[0] - 3 * k, S[1] - 3 * k], [S[0] + 3 * k, S[1] - 3 * k], [S[0] + 3 * k, S[1] + 3 * k], [S[0] - 3 * k, S[1] + 3 * k]])}" fill="${shade}"/><g fill="${fill}" stroke="${fill}" stroke-width="${f1(w * 0.9)}" transform="translate(${f1(sh * lt * (big ? 1.9 : 0.8))} ${f1(-sh * (big ? 1.9 : 1.3))})">${ds}</g>${inside}</g>`;
  };
  const turn = Math.abs(((fdir - udir) / D + 540) % 360 - 180), crease = (r) => { if (turn < 25) return ""; const m = [Math.cos(fdir) - Math.cos(udir), Math.sin(fdir) - Math.sin(udir)], l = Math.hypot(m[0], m[1]) || 1, z = clamp((turn - 25) / 30), c = [El[0] + m[0] / l * r * k, El[1] + m[1] / l * r * k]; return taperLine([c, l2(c, El, 0.5), [El[0] - f[0] * 0.05 * k, El[1] - f[1] * 0.05 * k]], w * 0.8 * z, { a: 0, b: 0.7 }); };
  const un = [Math.cos(udir), Math.sin(udir)], pn = [-un[1] * bs, un[0] * bs], U = (a, b) => [S[0] + un[0] * a * ul + pn[0] * b * k, S[1] + un[1] * a * ul + pn[1] * b * k], veins = g > 0.5 ? [[[0.25, -0.05], [0.42, 0.0], [0.55, -0.04], [0.78, 0.02]], [[0.42, 0.0], [0.56, 0.06], [0.7, 0.05]], [[0.1, 0.05], [0.3, 0.07], [0.42, 0.0]]].map((L) => taperLine(L.map(([a, b]) => [El[0] + f[0] * a * fl + n[0] * b * k, El[1] + f[1] * a * fl + n[1] * b * k]), w * 0.5, { col: M.vein, a: 0.4, b: 0.7 })).join("") : "";
  let s = "";
  if (who === "mateo") {   // key-I1: a soft wide sleeve, a thick roll, the bare forearm comes out of it
    const Cw = [El[0] + f[0] * roll * k, El[1] + f[1] * roll * k], hb = 0.245 * k * q - slim, at = (a, b) => [Cw[0] + f[0] * a * k + n[0] * b * hb, Cw[1] + f[1] * a * k + n[1] * b * hb], z = 1 - cl;
    const folds = `<path d="${path([[...U(1.02, 0.26), 1], U(0.76, 0.12), [...U(0.4, 0.0), 1], U(0.66, 0.17), U(0.84, 0.27)])}" fill="${M.shirtS}" opacity="${f1(z)}"/><path d="${path([[...U(0.1, 0.0), 1], U(0.36, -0.1), [...U(0.72, -0.07), 1], U(0.4, 0.0)])}" fill="${M.shirtS}" opacity="${f1(z * 0.8)}"/>` + taperLine([U(0.98, 0.15), U(0.82, 0.03), U(0.62, -0.03)], w * 0.5 * z, { a: 0, b: 0.7 }) + taperLine([U(0.9, -0.2), U(0.74, -0.11), U(0.6, -0.1)], w * 0.45 * z, { a: 0, b: 0.7, col: mix(M.shirtS, E.ink, 0.35) });
    s = join([seg(El, W, v.F, { tip: true, root: true })], sk.f, sk.s, veins) + join([seg(S, El, v.U, { root: true }, -0.045 * bs), seg(El, Cw, v.S, { root: true, tip: false })], M.shirt, M.shirtS, folds, 1) + (roll > 0.1 ? crease(0.2) : "");
    s += join([[at(-0.1, -0.94), at(0.0, -1.07), at(0.09, -0.99), at(0.13, -0.5), at(0.138, 0.1), at(0.12, 0.7), at(0.08, 1.02), at(-0.02, 1.08), at(-0.11, 0.93), at(-0.07, 0.45), at(-0.055, 0), at(-0.07, -0.5)]], M.shirt, M.shirtS, taperLine([at(0.1, -0.5), at(0.03, -0.1), at(0.02, 0.3)], w * 0.45, { a: 0.3, b: 0.4, col: mix(M.shirtS, E.ink, 0.45) }) + taperLine([at(-0.03, 0.75), at(0.02, 0.35), at(0.0, -0.1)], w * 0.35, { a: 0.3, b: 0.5, col: M.shirtS }));
  } else {   // key-I8: a short wide indigo sleeve that ends above the elbow, a cream band, dots, one sprig; the elbow is bare
    const cut = o.sleeve ?? 0.74, hem = (a, b) => U(cut + a, b), dn = un[1] >= 0 ? 1 : 0.4, e1 = -0.262 * q, e2 = 0.262 * q, L = [U(-0.1, -0.2 * q), U(0.12, -0.225 * q), U(0.42, -0.243 * q), hem(0.0, e1), hem(0.035 * dn + 0.02, -0.12 * q), hem(0.045 * dn + 0.02, 0.06 * q), hem(0.01, e2), U(0.42, 0.236 * q), U(0.12, 0.222 * q), U(-0.1, 0.2 * q), U(-0.2, 0)].map((p, i) => i === 3 || i === 6 ? [...p, 1] : p);
    const band = (a) => path([hem(a, e1 * 1.05), hem(a + 0.05 * dn, -0.1 * q), hem(a + 0.055 * dn, 0.06 * q), hem(a + 0.01, e2 * 1.05)], false), dot = Array.from({ length: 7 }, (_, i) => { const b = lerp(e1 * 0.86, e2 * 0.86, i / 6), p = hem(-0.052 + 0.045 * dn * (1 - (b / e2) ** 2), b); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.018 * k)}"/>`; }).join("");
    const spr = sprig(U, 0.5 * cut / 0.74, 0.0, k, ul), folds = `<path d="${path([U(0.0, 0.24), U(0.3, 0.12), U(cut * 0.98, 0.14), U(cut, 0.3), U(0.3, 0.3)])}" fill="${M.blouseS}"/><path d="${path([U(0.02, -0.14), U(0.3, -0.16), U(cut * 0.86, -0.17), U(cut * 0.86, -0.08), U(0.3, -0.06)])}" fill="${M.blouseL}" opacity="0.75"/>`;
    s = join([seg(U(0.35, 0), El, v.B, { root: true }), seg(El, W, v.F, { root: true })], sk.f, sk.s, veins + (cut < 0.95 ? `<path d="${path([U(cut - 0.1, -0.3), U(cut + 0.12, -0.2), U(cut + 0.15, 0.0), U(cut + 0.12, 0.2), U(cut - 0.1, 0.3)])}" fill="${M.skinS}" opacity="0.75"/>` : "")) + crease(0.14);
    s += join([L], M.blouse, M.blouseS, folds + `<path d="${band(-0.11)}" fill="none" stroke="${M.emb}" stroke-width="${f1(0.02 * k)}"/><g fill="${M.emb}">${dot}</g>${spr}` + taperLine([U(0.06, 0.1), U(0.3, 0.05), U(0.5, 0.08)], w * 0.5, { a: 0.1, b: 0.7 }), 1);
  }
  if (o.owner) logArm({ owner: o.owner, shoulder: S, elbow: El, wrist: W, k: 1, headH: k * 0.9, headW: 0.7 * k, handLen: SIZE[who] * k, sleeveW: v.U[0] * 2 * k, cuff: W, glove: W, side: true, holding: !!o.holds, edge: o.edge, fore: (o.fore ?? 1) * (1 - 0.4 * cl), deep: !!o.elbow || cl > 0.02 || (o.fore ?? 1) < 0.97 });
  return { svg: s, wrist: W, elbow: El, dir: fdir / D, stub, miss: Math.hypot(W[0] - o.to[0], W[1] - o.to[1]) };
}
// three cream petals over a dot: U(a, b) maps (along the cloth, across it) to the screen
function sprig(U, a, b, k, ul) { const r = 0.1 * k / ul, p = (da, db) => U(a + da * r, b + db * 0.1), pet = (x, l, o) => `<path d="${path([[...p(0.1, x * 0.25), 1], p(-0.5 * l, x * 0.75 - o), [...p(-1.15 * l, x * 1.25), 1], p(-0.45 * l, x * 0.55 + o)])}"/>`; return `<g fill="${M.emb}">${pet(0, 1.1, 0.24)}${pet(0.8, 0.75, 0.2)}${pet(-0.8, 0.75, 0.2)}</g>`; }
export { sprig };
// arm + hand solved together: the grip (or the wrist) lands where it is asked for
const lerpA = (a, b, u) => a + (((b - a + 540) % 360 + 360) % 360 - 180) * u;
export function limb(o) {
  const side = o.side ?? 1, pose = o.pose ?? "rest", nat = poseOf(pose, o.to2, clamp(o.u ?? 0)).arm * side, h = { ...o, to: o.to2, side }; let ang = o.ang, A0 = null, dir = o.ang !== undefined ? o.ang + nat : 0;
  for (let i = 0; i < 6; i++) { const a = o.ang !== undefined ? o.ang : dir - nat, to = o.grip ? wristFor(pose, { ...h, ang: a, grip: o.grip }) : o.wrist; A0 = arm({ ...o, to, owner: i === 5 ? o.owner : null }); ang = a; if (o.ang === undefined) dir = i ? lerpA(dir, A0.dir, 0.7) : A0.dir; }
  if (o.ang !== undefined) { const lim = o.flexMax ?? 60, e = ((A0.dir - nat - ang + 540) % 360 + 360) % 360 - 180; if (Math.abs(e) > lim && !o.grip) ang += e - Math.sign(e) * lim; }
  const H = hand(pose, { ...h, x: A0.wrist[0], y: A0.wrist[1], ang, fdir: A0.dir, stub: A0.stub });
  return { arm: A0.svg, under: H.under, over: H.over, at: H.at, dir: A0.dir, elbow: A0.elbow, miss: A0.miss };
}
