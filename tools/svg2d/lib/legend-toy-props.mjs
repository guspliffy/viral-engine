//@@HEADER@@
import * as TY from "./legend-toy-look.mjs";
import * as TP from "./legend-toy-plan.mjs";
import { path, sample, tubePts, f1 } from "./folklore/cast/kun-hands.mjs";
const { M, E, clamp, lerp, mix, hash } = TY, TAU = Math.PI * 2, D = Math.PI / 180;
export { path, sample, tubePts, f1 };
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, jit = (s, a = 1) => (hash(s) * 2 - 1) * a, gs = (d, w) => Math.exp(-(d * d) / (w * w));
const num = (v, d = 0) => (v === true ? 1 : v === false || v == null ? d : v);
export const rotP = (p, a, c = [0, 0]) => { const s = Math.sin(a * D), k = Math.cos(a * D), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k, ...p.slice(2)]; };

// ================================================================ the painter's tools (the outline is written once, everything else uses it)
const lwOf = (w, a = 0.016) => clamp(w * a, 3.5, 8.5);
export const fillP = (d, col, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="${col}"${a < 0.995 ? ` opacity="${f1(a * 10) / 10}"` : ""}/>` : "");
export const lineP = (d, col, w, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 0.995 ? ` opacity="${f1(a * 10) / 10}"` : ""}/>` : "");
// shape(points | d, fill, inside, ink width, { rim: { side -1 | 1, col, a, w 4, up 1 }, swell .2, ink: colour }) = fill, what lies in it (clipped), rim, the swelling ink line
export function shape(P, fill, inside = "", w = 0, o = {}) {
  const d = typeof P === "string" ? P : path(P), id = TY.uid("p"), u = `href="#${id}"`; let rim = "";
  if (o.rim) { const r = o.rim, b = w / 2 + (r.w ?? 4); rim = `<use ${u} x="${f1(-(r.side ?? 1) * b / 2)}" y="${f1(b * 0.42 * (r.up ?? 1))}" fill="none" stroke="${r.col}" stroke-width="${f1(b)}" opacity="${r.a ?? 0.9}"/>`; }
  const body = inside || rim ? `<clipPath id="${id}c"><path id="${id}" d="${d}"/></clipPath><use ${u} fill="${fill}"/><g clip-path="url(#${id}c)">${inside}${rim}</g>` : `<path id="${id}" d="${d}" fill="${fill}"/>`;
  if (!(w > 0)) return body;
  const st = `fill="none" stroke="${o.ink ?? E.ink}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"`, sw = f1(w * (o.swell ?? 0.2));
  return body + `<use ${u} ${st}/><use ${u} ${st} x="${sw}" y="${sw}"/>`;
}
// a brush line that thins at both ends
export function brush(P, w, col = E.ink, a = 1) { const C = sample(P, 3); return fillP(path(tubePts(C, (s) => w / 2 * Math.max(0.1, Math.min(1, 0.1 + s * 3.2, 0.1 + (1 - s) * 3.2)), { tip: false })), col, a); }
const brushD = (P, w) => path(tubePts(sample(P, 2), (s) => w / 2 * Math.max(0.12, Math.sin(Math.PI * clamp(s, 0.03, 0.97))), { tip: false }));
// a hand-cut ellipse (never a perfect one)
export const oval = (x, y, rx, ry, seed = 1, k = 0.018, n = 12, rot = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, r = 1 + jit(seed * 13.7 + i * 3.1, k), p = [Math.cos(a) * rx * r, Math.sin(a) * ry * r]; return rot ? (([a1, b1]) => [x + a1, y + b1])(rotP(p, rot)) : [x + p[0], y + p[1]]; });
// arc of an ellipse, degrees (0 right, 90 = the near side)
const arc = (x, y, rx, ry, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n) * D; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
export const contact = (x, y, rx, ry, a = 0.42) => fillP(path(oval(x, y, rx, ry, 3, 0.05, 10)), E.ink, a * 0.6) + fillP(path(oval(x + rx * 0.02, y, rx * 0.78, ry * 0.7, 5, 0.05, 10)), E.ink, a * 0.75);
const glintStar = (x, y, r, col = E.glint, a = 1) => { if (r < 1) return ""; const q = 0.13 * r; return fillP(`M${f1(x)} ${f1(y - r)}L${f1(x + q)} ${f1(y - q)}L${f1(x + r)} ${f1(y)}L${f1(x + q)} ${f1(y + q)}L${f1(x)} ${f1(y + r)}L${f1(x - q)} ${f1(y + q)}L${f1(x - r)} ${f1(y)}L${f1(x - q)} ${f1(y - q)}Z`, col, a); };
const grainOf = (box, count, seed, col, w = 2.4, a = 0.55) => { const [x0, y0, x1, y1] = box; let d = ""; for (let i = 0; i < count; i++) { const x = lerp(x0, x1, hash(seed + i * 3.3)), L = (x1 - x0) * (0.12 + 0.3 * hash(seed + i * 5.1)), y = lerp(y0, y1, hash(seed + i * 7.7)); d += `M${f1(x - L / 2)} ${f1(y)}q${f1(L * 0.3)} ${f1(jit(seed + i, 4))} ${f1(L * 0.55)} ${f1(jit(seed + i * 2, 3))}t${f1(L * 0.45)} ${f1(jit(seed + i * 9, 3))}`; } return lineP(d, col, w, a); };

// ================================================================ 1. the coin
// disk = the coin as a real flat thing: sq = how round we see it (1 face on, 0 on edge), rot = the way its long axis lies. No face, no number, no letter: worn blank silver.
export function disk(x, y, r, { sq = 1, rot = 0, shine = 0, shadow = 0, dim = 0 } = {}) {
  sq = clamp(Math.abs(sq), 0.07, 1); const q = Math.sqrt(1 - sq * sq), th = r * 0.17 * q, R = (p) => { const z = rotP(p, rot); return [x + z[0], y + z[1], ...p.slice(2)]; }, w = clamp(r * 0.075, 2.4, 6), n = 8;
  const wob = (i) => 1 + jit(i * 4.7 + 2, 0.014), up = arc(0, 0, r, r * sq, 180, 360, n).map((p, i) => R([p[0] * wob(i), p[1] * wob(i) - th / 2])), lo = arc(0, 0, r, r * sq, 0, 180, n).map((p, i) => R([p[0] * wob(i + 9), p[1] * wob(i + 9) + th / 2]));
  const S = dim ? mix(M.silver, M.silverD, dim) : M.silver, face = (f, dx = 0, dy = 0) => path(arc(0, 0, r * f, r * f * sq, 0, 330, 11).map((p, i) => R([p[0] * wob(i) + dx * r, (p[1] * wob(i) - th / 2) + dy * r * sq])));
  let ins = q > 0.15 ? fillP(path([...up, ...lo]), M.silverD) + lineP(arc(0, th / 2, r * 0.985, r * sq * 0.97, 12, 168, 13).map((p) => { const a = R([p[0], p[1] - th * 0.42]), b = R([p[0], p[1] + th * 0.42]); return `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; }).join(""), mix(M.silver, M.silverD, 0.35), w * 0.6) : "";
  ins += fillP(face(0.985), mix(S, M.silverL, 0.25)) + fillP(face(0.985), S);
  if (sq > 0.16) ins += lineP(face(0.8), M.silverD, w * 0.62, 0.8) + fillP(path([[-0.62, 0.34], [-0.1, 0.56], [0.5, 0.36], [0.7, -0.12], [0.84, 0.3], [0.4, 0.82], [-0.3, 0.82]].map((p) => R([p[0] * r, p[1] * r * sq - th / 2]))), M.silverD, 0.5)
    + fillP(path([[-0.72, 0.02], [-0.58, -0.5], [-0.05, -0.72], [0.3, -0.66], [-0.12, -0.5], [-0.42, -0.22]].map((p) => R([p[0] * r, p[1] * r * sq - th / 2]))), M.silverL, 0.95)
    + lineP([[-0.2, 0.1, 0.16, -0.06], [0.1, 0.22, 0.3, 0.1], [-0.34, 0.3, -0.14, 0.24]].map((l) => { const a = R([l[0] * r, l[1] * r * sq - th / 2]), b = R([l[2] * r, l[3] * r * sq - th / 2]); return `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; }).join(""), M.silverD, w * 0.5, 0.6);
  else ins += lineP(path(arc(0, 0, r * 0.95, r * sq * 0.9, 190, 300, 4).map((p) => R([p[0], p[1] - th / 2])), false), M.silverL, w);
  const g = R([-0.5 * r, -0.46 * r * sq - th / 2]);
  return (shadow ? contact(x + r * 0.08, y + r * sq * 0.5 + th, r * 1.05, Math.max(3, r * sq * 0.75), 0.5 * shadow) : "") + shape([...up, ...lo], M.silverD, ins, w) + (shine > 0.02 ? glintStar(g[0], g[1], r * 0.9 * shine) : "");
}
let KIT = null; try { KIT = await import("./folklore/cast/toyol-kit.mjs"); } catch { KIT = null; }        // A1's THE coin; until it is there: ours with the same call
export const coin = (x, y, r, o = {}) => (KIT?.coin ? KIT.coin(x, y, r, o) : disk(x, y, r, { sq: Math.cos((o.turn ?? 0) * Math.PI), rot: (o.tilt ?? 0) - 90, shine: o.shine ?? 0 }));
export function coinFall({ from, to, t, t0 = 0, dur = 0.42, seed = 1, turns = 1.25, slot } = {}) {
  const u = clamp((t - t0) / dur), dir = to[0] >= from[0] ? 1 : -1, y = lerp(from[1], to[1], 0.12 * u + 0.88 * u * u), tilt = jit(seed, 18) + dir * 26 * u, q = 0.02 + turns * u;
  return { x: lerp(from[0], to[0], u), y, turn: q * 2, tilt: tilt + 90, sq: Math.cos(q * TAU), rot: tilt, u, hit: u >= 1, vis: t >= t0 };
}
// the bowl's own places: [across, near] in bowl widths, the coins always lie in the same ones
const SLOTS = [[-0.035, 0.062, 8], [0.165, 0.03, -14], [-0.215, 0.012, 16], [0.065, -0.038, 5], [-0.09, -0.052, -10]];
const slotAt = (b, i) => { const s = SLOTS[i % 5], k = b.at.sq / 0.44; return { x: b.at.floor[0] + s[0] * b.w, y: b.at.floor[1] + s[1] * b.w * k, rot: s[2], sq: clamp(b.at.sq * 1.02, 0, 0.97) }; };
export const COIN_R = 0.115;   // a coin's radius in bowl widths
export const CLINKS = [0, 0.13, 0.27, 0.4, 0.5, 0.58, 0.65, 0.71, 0.76];   // u of coinSettle: hit, taps round the wall, the ring of the spin
export function coinSettle(u, bowlObj, slot = 0, { r = bowlObj.w * COIN_R, seed = 1 } = {}) {
  const S = slotAt(bowlObj, slot), b = bowlObj.at, e = clamp(u / 0.55), g = clamp((u - 0.5) / 0.5), rr = lerp(0.86, 0, sm(e)), an = (200 + seed * 47 + 560 * (1 - (1 - e) ** 1.7)) * D, wall = [b.floor[0] + Math.cos(an) * b.rx * 0.74 * rr, b.floor[1] + Math.sin(an) * b.ry * 0.62 * rr - Math.abs(Math.sin(e * 9)) * (1 - e) * bowlObj.w * 0.05], k = sm(e * e);
  const x = lerp(wall[0], S.x, k), up = (1 - g) ** 1.6, spin = g > 0 ? Math.sin(g * g * 34 + 1) : 0, sq = lerp(lerp(0.34 + 0.4 * Math.abs(Math.cos(an)), 0.5 + 0.45 * Math.abs(Math.cos(e * 11)), k), S.sq, 1 - up) + spin * 0.2 * up, rot = lerp(Math.cos(an) * 62, S.rot + spin * 32 * up, sm(e));
  return { x, y: lerp(wall[1], S.y, k) - r * (1 - S.sq) * up * 0.8, sq: clamp(sq, 0.08, 1), rot, turn: Math.acos(clamp(sq, 0, 1)) / Math.PI, tilt: rot + 90, rest: u >= 1 };
}
// a coin from its mouth into its place: fall, hit the inside, ring, lie. svg goes between bowl.back and bowl.front
export function coinDrop({ from, bowl: b, slot = 0, t, t0 = 0, dur = 0.42, settle = 1.1, seed = 1, shine = 0 } = {}) {
  if (t < t0) return { svg: "", over: "", vis: false }; const r = b.w * COIN_R, first = coinSettle(0, b, slot, { seed });
  const s = t < t0 + dur ? coinFall({ from, to: [first.x, first.y], t, t0, dur, seed }) : coinSettle((t - t0 - dur) / settle, b, slot, { seed });
  const svg = disk(s.x, s.y, r, { sq: s.sq, rot: s.rot, shine: shine * (0.4 + 0.6 * Math.abs(s.sq)) }), high = t < t0 + dur && s.y < b.at.rim[1];
  return { ...s, svg: high ? "" : svg, over: high ? svg : "", vis: true, hitAt: t0 + dur, clinks: CLINKS.map((c) => t0 + dur + c * settle) };
}
export function coinsIn(b, n = 0, { shine = 0, r = b.w * COIN_R } = {}) {
  return [...Array(Math.min(5, Math.round(n))).keys()].map((i) => ({ i, ...slotAt(b, i) })).sort((a, c) => a.y - c.y).map((s) => disk(s.x, s.y, r, { sq: s.sq, rot: s.rot, shadow: 0.9, shine: s.i === 0 ? shine : 0 })).join("");
}

// ================================================================ 2. the marble
const TWIST = { red: () => [mix(M.swirl, E.red, 0.35), mix(M.swirl, E.ink, 0.2)], blue: () => [mix(M.swirl2, E.white, 0.12), mix(M.swirl2, E.ink, 0.22)], green: () => [mix(M.rimG, E.white, 0.1), mix(M.rimG, E.ink, 0.25)], gold: () => [mix(M.q2, E.flame, 0.3), M.q2D], plum: () => [mix(M.q4, E.white, 0.12), M.q4D] };
export const TWISTS = Object.keys(TWIST);
export function marble(x, y, r, o = {}) {
  const { roll = 0, dir = 90, wet = 0, weed = 0, col = "red", t = 0, shadow = 1, lit = -1, drop = 0 } = o, [c1, c2] = TWIST[col](), w = clamp(r * 0.075, 2.2, 6.5), yy = y + drop * r * 2.5, gy = o.gy ?? y + r * 0.94, hop = clamp((gy - y - r * 0.94) / (r * 3));
  // the twist: a ribbon inside the glass, turned by the roll about the axis across the way it goes
  const ax = (dir - 90) * D, ca = Math.cos(ax), sa = Math.sin(ax), cr = Math.cos(roll), sr = Math.sin(roll), P3 = (p) => { const a = p[0] * ca + p[1] * sa, b = -p[0] * sa + p[1] * ca, b2 = b * cr - p[2] * sr, z = b * sr + p[2] * cr; return [a * ca - b2 * sa, a * sa + b2 * ca, z]; };
  const N = 11, L = [], R = []; for (let i = 0; i <= N; i++) { const s = i / N * 2 - 1, f = 0.35 + s * 1.05, ww = 0.4 * Math.pow(Math.sin(Math.PI * clamp((s + 1) / 2)), 1.35) * (1 - 0.3 * s) + 0.01, c = [s * 0.3 + 0.2 * Math.sin(s * 3), -s * 0.76, 0.1 * Math.cos(s * 2.4)], v = [Math.cos(f) * ww, Math.sin(f) * ww * 0.42, Math.sin(f) * ww]; L.push(P3(c.map((q, j) => q + v[j]))); R.push(P3(c.map((q, j) => q - v[j]))); }
  const T = (p) => { const k = 1 + p[2] * 0.12; return [x + p[0] * r * k, yy + p[1] * r * k]; }; let fr = "", bk = "";
  for (let i = 0; i < N; i++) { const q = [L[i], L[i + 1], R[i + 1], R[i]].map(T), ar = (q[1][0] - q[0][0]) * (q[3][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[3][0] - q[0][0]), d = "M" + q.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z"; if (ar > 0) fr += d; else bk += d; }
  const rib = (d, c) => (d ? `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="${f1(Math.max(1, r * 0.03))}" stroke-linejoin="round"/>` : ""), edge = path([...L.map(T), ...R.map(T).reverse()]);
  const o2 = (dx, dy, f, s = 1) => path(oval(x + dx * r, yy + dy * r, r * f, r * f * s, 7, 0.02, 9)), glass = mix(M.glassB, M.glassBL, 0.2);
  let ins = fillP(o2(0.1, 0.2, 0.92), mix(M.glassB, M.night2, 0.28), 0.8) + fillP(o2(-0.12 * lit * -1, -0.12, 0.8), mix(M.glassB, M.glassBL, 0.45), 0.85) + rib(bk, c2) + rib(fr, c1) + lineP(edge, E.ink, w * 0.42, 0.75)
    + lineP(path(L.slice(1, -2).map(T), false), mix(c1, M.glassBL, 0.55), w * 0.45, 0.8)
    + fillP(path([[-0.86, 0.3], [-0.6, 0.66], [-0.1, 0.86], [0.4, 0.8], [0.8, 0.42], [0.62, 0.82], [0, 1.04], [-0.6, 0.86]].map((p) => [x + p[0] * r, yy + p[1] * r])), mix(c1, M.glassBL, 0.42), 0.75)                                    // the twist's colour gathers at the bottom of the glass
    + lineP(path(arc(x, yy, r * 0.84, r * 0.84, lit < 0 ? -40 : 140, lit < 0 ? 62 : 242, 6), false), M.glassBL, w * 0.7, 0.55)
    + fillP(path([[-0.62, -0.36], [-0.44, -0.62], [-0.12, -0.74], [-0.06, -0.5], [-0.3, -0.38], [-0.46, -0.18]].map((p) => [x - lit * p[0] * r, yy + p[1] * r])), E.glint, 0.96) + lineP(`M${f1(x + lit * 0.33 * r)} ${f1(yy - 0.68 * r)}L${f1(x + lit * 0.26 * r)} ${f1(yy - 0.42 * r)}M${f1(x + lit * 0.56 * r)} ${f1(yy - 0.44 * r)}L${f1(x + lit * 0.1 * r)} ${f1(yy - 0.56 * r)}`, glass, w * 0.55)   // the window in it, with its cross
    + fillP(o2(lit * 0.62, 0.12, 0.075, 1.3), E.glint, 0.85);
  if (wet) for (const [dx, dy, q] of [[0.3, -0.5, 0.11], [0.56, -0.12, 0.09], [-0.1, 0.42, 0.1], [0.42, 0.36, 0.13], [-0.52, 0.2, 0.08]]) ins += fillP(o2(dx, dy + 0.03, q * 1.18, 1.25), mix(M.night, M.glassB, 0.4), 0.55 * wet) + fillP(o2(dx, dy, q, 1.25), mix(M.glassB, M.glassBL, 0.8), 0.9 * wet) + fillP(o2(dx - 0.03, dy - 0.04, q * 0.3), E.glint, wet);
  let under = shadow && !drop ? contact(x - lit * r * 0.16, gy, r * (0.95 - 0.3 * hop), r * (0.24 - 0.08 * hop), 0.6 * shadow * (1 - 0.6 * hop)) + fillP(path(oval(x - lit * r * 0.5, gy + r * 0.04, r * 0.34, r * 0.08, 4, 0.05, 8)), mix(c1, M.glassBL, 0.5), 0.6 * (1 - hop)) : "";
  if (wet && o.trail) under = wetLine(o.trail, r, wet) + under;
  let sv = shape(oval(x, yy, r, r, 9, 0.008, 14), glass, ins, w, { rim: o.rim }), wd = "";
  if (weed) { const tl = o.trail?.length ? Math.atan2(o.trail[o.trail.length - 1][1] - o.trail[0][1], o.trail[0][0] - o.trail[o.trail.length - 1][0]) : 0, s0 = Math.sin(t * 2) * 0.03, W0 = [[-0.7, -0.62], [-0.2, -0.3], [0.42, -0.34], [0.86, 0.12], [0.94, 0.62], [1.34, 0.9 + s0], [1.8, 0.86], [2.3, 0.96 + s0], [2.7, 0.9]].map((p) => [x + p[0] * r, yy + p[1] * r - tl * 0]); wd = weedLine(W0, r * 0.1, w); }
  sv += wd;
  if (drop) { const g = o.gapY ?? y + r * 0.9, sl = o.gapA ?? 0, id = TY.uid("g"); return `<clipPath id="${id}"><path d="M${f1(x - 6 * r)} ${f1(y - 6 * r)}H${f1(x + 6 * r)}L${f1(x + 6 * r)} ${f1(g + 6 * r * Math.tan(sl * D))}L${f1(x - 6 * r)} ${f1(g - 6 * r * Math.tan(sl * D))}Z"/></clipPath><g clip-path="url(#${id})">${sv}</g>`; }
  return under + sv;
}
const weedLine = (P, w, lw) => { const C = sample(P, 3); let lf = ""; for (let i = 3; i < C.length - 2; i += 4) { const a = Math.atan2(C[i + 1][1] - C[i][1], C[i + 1][0] - C[i][0]) + (i % 8 < 4 ? 1.1 : -1.1), L = w * 3.4; lf += path([C[i], [C[i][0] + Math.cos(a - 0.35) * L * 0.6, C[i][1] + Math.sin(a - 0.35) * L * 0.6], [C[i][0] + Math.cos(a) * L, C[i][1] + Math.sin(a) * L, 1], [C[i][0] + Math.cos(a + 0.5) * L * 0.5, C[i][1] + Math.sin(a + 0.5) * L * 0.5]]); } const d = path(tubePts(C, (s) => w * (0.5 - 0.32 * s) * (1 + 0.25 * Math.sin(s * 19)))); return `<path d="${lf}${d}" fill="${M.weed}" stroke="${E.ink}" stroke-width="${f1(lw * 1.3)}" stroke-linejoin="round" paint-order="stroke"/>` + brush(P.map((p) => [p[0] - w * 0.1, p[1] - w * 0.14]), w * 0.28, mix(M.weed, M.glassBL, 0.4)); };
// a wet line it leaves on the boards: a dark soaked band with a light edge, thicker drops here and there. trail = points, the marble last
export function wetLine(P, r, a = 1) { if (P.length < 2) return ""; const C = sample(P, 5), q = P[0][2] ?? 1; const wd = (s) => r * lerp(0.16, 0.34, s) * (1 + 0.22 * Math.sin(s * 23) + 0.16 * Math.sin(s * 47)); let b = ""; for (let i = 0; i < 6; i++) { const p = C[Math.floor((i + 0.6) / 6 * (C.length - 1))]; b += path(oval(p[0] + jit(i, r * 0.5), p[1] + jit(i + 5, r * 0.12), r * (0.05 + 0.07 * hash(i)), r * 0.05, i, 0.05, 7)); }
  return fillP(path(tubePts(C, wd)), mix(M.floorD, M.night, 0.5), 0.75 * a) + fillP(path(tubePts(C.map((p) => [p[0] - r * 0.04, p[1] - r * 0.05]), (s) => wd(s) * 0.3)), M.skyL, 0.6 * a) + fillP(b, M.skyL, 0.5 * a); }
// the way of a marble over the boards. points: [x, y, r] on the floor (y = where it TOUCHES the floor; r may change = nearer), a hard first bounce, then it rolls, slows like glass on wood and stops dead (or tips: end "tip")
export function marbleRoll({ points, t, t0 = 0, dur = 1.4, r = 60, bounces = 3, first = 0.24, high = 1.6, end = "stop", drop0 = 0 } = {}) {
  const P = points.map((p) => [p[0], p[1], p[2] ?? r]), toks = [t0 + drop0]; let g = first; for (let i = 0; i < bounces; i++) { toks.push(toks[toks.length - 1] + g); g *= 0.56; }
  const C = []; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 8; j++) { const v = sample(P.map((p) => p.slice(0, 2)), 8)[i * 8 + j]; C.push([...v, lerp(P[i][2], P[i + 1][2], j / 8)]); } C.push(P[P.length - 1]);
  const S = [0], T = [0]; for (let i = 1; i < C.length; i++) { const l = Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]), m = (C[i][2] + C[i - 1][2]) / 2; S.push(S[i - 1] + l / m); T.push(T[i - 1] + l); }
  const u = clamp((t - t0) / dur), k = end === "tip" ? 1 - (1 - u) ** 2.4 : 2 * u - u * u, s = k * S[S.length - 1]; let i = 1; while (i < S.length - 1 && S[i] < s) i++;
  const f = clamp((s - S[i - 1]) / ((S[i] - S[i - 1]) || 1)), gx = lerp(C[i - 1][0], C[i][0], f), gy = lerp(C[i - 1][1], C[i][1], f), rr = lerp(C[i - 1][2], C[i][2], f), dir = Math.atan2(C[i][1] - C[i - 1][1], C[i][0] - C[i - 1][0]) / D; let hop = 0;
  if (t < toks[0]) hop = high * 1.8 * (1 - ((t - t0) / (drop0 || 1)) ** 2); else for (let j = 0; j < toks.length - 1; j++) if (t >= toks[j] && t < toks[j + 1]) { const L = toks[j + 1] - toks[j], v = (t - toks[j]) / L; hop = 4 * v * (1 - v) * high * (L / first) ** 2; }
  return { x: gx, y: gy - rr * 0.94 - hop * rr, gy, r: rr, roll: s, dir, hop, toks, stopped: u >= 1, stopAt: t0 + dur, trail: [...C.slice(0, i).map((p) => [p[0], p[1]]), [gx, gy]] };
}
// a flick from a finger: short and fast, half a turn slower at the end
export const marbleFlick = ({ from, to, t, t0 = 0, dur = 0.5, r = 40, arch = 0 }) => marbleRoll({ points: [from, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - arch, ((from[2] ?? r) + (to[2] ?? r)) / 2], to], t, t0, dur, r, bounces: 2, first: 0.09, high: 0.35 });
// through the gap: u 0 .1 leans on the edge, tips, then falls. -> { drop, dx }: marble(x + dx * r, y, r, { drop, gapY })
export const marbleGap = (u) => ({ dx: 0.32 * sm(u / 0.45), drop: u < 0.4 ? 0.04 * sm(u / 0.4) : 0.04 + 0.96 * ((u - 0.4) / 0.6) ** 2, gone: u >= 1 });

// ================================================================ 3. the two bowls
export function bowl(who, x, y, w, o = {}) {
  const above = o.view === "above", sq = o.sq ?? (above ? 0.86 : 0.44), tip = o.tip ?? 0, lw = lwOf(w, 0.02), rx = w / 2, ry = rx * sq, H = w * (above ? 0.2 : 0.4), cx = x, cy = above ? y : y - H, rc = who === "mom" ? M.rimB : M.rimG, rcD = mix(rc, E.ink, 0.4), wbx = (i) => 1 + jit(i * 3.1 + (who === "mom" ? 1 : 8), 0.008);
  const foot = [cx, cy + H - w * 0.012], fr = w * (above ? 0.3 : 0.2), tr = tip ? ` transform="rotate(${f1(tip)} ${f1(cx + Math.sign(tip) * fr)} ${f1(foot[1])})"` : "", ring = (k, a0, a1, n = 9, dy = 0) => arc(cx, cy + dy * w, rx * k, ry * k, a0, a1, n).map((p, i) => [cx + (p[0] - cx) * wbx(i + a0), p[1]]);
  // the inside: far wall lit, a hand-cut shadow, the glaze line, one hair crack that was there before
  const lit = o.lit ?? -1, inC = mix(M.bowlW, M.bowlWD, 0.28); let ins = fillP(path([[cx - rx * 1.05, cy - ry * 0.5], [cx - rx * 0.3, cy - ry * 0.78], [cx + rx * 0.35, cy - ry * 0.55], [cx + rx * 0.62, cy + ry * 0.05], [cx + rx * 0.3, cy + ry * 0.62], [cx - rx * 0.4, cy + ry * 1.1], [cx - rx * 1.2, cy + ry * 0.6]].map((p) => [cx + (p[0] - cx) * -lit, p[1]])), M.bowlWD, 0.72)
    + fillP(path(oval(cx, cy + 0.03 * w + ry * 0.12, rx * 0.6, ry * 0.5, 12, 0.03)), mix(M.bowlWD, E.ink, 0.18), 0.5) + brush(arc(cx, cy + 0.03 * w + ry * 0.12, rx * 0.62, ry * 0.54, 200, 330, 5), lw * 0.5, M.bowlWL, 0.75)
    + lineP(`M${f1(cx + rx * 0.5)} ${f1(cy - ry * 0.72)}l${f1(-rx * 0.06)} ${f1(ry * 0.3)}l${f1(rx * 0.05)} ${f1(ry * 0.2)}l${f1(-rx * 0.08)} ${f1(ry * 0.22)}`, mix(M.bowlWD, E.ink, 0.45), lw * 0.4, 0.7) + brush(ring(0.86, 195, 345, 6, 0.012), lw * 0.7, M.bowlWD, 0.9);
  const lip = (a0, a1) => { const n = 10, chip = who === "adi" && a1 <= 180 ? (p, a) => { const c = a > 47 && a < 63 ? 1 : 0; return c; } : () => 0; const O = [], I = []; for (let i = 0; i <= n * 2; i++) { const a = lerp(a0, a1, i / (n * 2)), k = chip(null, a), q = [cx + Math.cos(a * D) * rx * wbx(i >> 1), cy + Math.sin(a * D) * ry]; if (!k) O.push([...q]); else O.push([cx + (q[0] - cx) * 0.945, cy + (q[1] - cy) * 0.9, 1]); if (i % 2 === 0) I.push([cx + Math.cos(a * D) * rx * 0.905, cy + Math.sin(a * D) * ry * 0.88 + w * 0.006]); } return [O, I.reverse()]; };
  const [bo, bi] = lip(180, 360), [fo, fi] = lip(180, 0), band = (O, I, hi) => shape(path([[O[0][0], O[0][1], 1], ...O.slice(1, -1), [O[O.length - 1][0], O[O.length - 1][1], 1], ...I]), rc, fillP(path(hi), mix(rc, E.white, 0.5), 0.85), lw * 0.75, { swell: 0 });
  let back = `<g${tr}>` + fillP(path([...ring(1, 180, 360, 12).slice(0, -1), ...ring(1, 0, 180, 12).slice(0, -1)]), inC) + (() => { const id = TY.uid("b"); return `<clipPath id="${id}"><path d="${path([...ring(1, 180, 360, 12).slice(0, -1), ...ring(1, 0, 180, 12).slice(0, -1)])}"/></clipPath><g clip-path="url(#${id})">${ins}</g>`; })() + band(bo, bi, tubePts(arc(cx, cy, rx * 0.955, ry * 0.945, 205, 262, 4), () => lw * 0.32)) + "</g>";
  const [ix, iy] = [cx, cy + (above ? 0.02 : 0.045) * w], at0 = { rim: [cx, cy], rx, ry, sq, floor: [ix, iy], foot, base: y, rimL: [cx - rx, cy], rimR: [cx + rx, cy], chip: [cx + Math.cos(55 * D) * rx, cy + Math.sin(55 * D) * ry] }, R0 = { w, at: at0, who };
  // the outside
  const body = [[cx - rx, cy, 1], [cx - rx * 0.95, cy + H * 0.34 + ry * 0.12], [cx - rx * 0.72, cy + H * 0.72 + ry * 0.1], [cx - fr * 1.04, foot[1] - w * 0.035], [cx - fr, foot[1], 1], [cx - fr * 0.5, foot[1] + fr * sq * 0.42], [cx + fr * 0.5, foot[1] + fr * sq * 0.42], [cx + fr, foot[1], 1], [cx + fr * 1.04, foot[1] - w * 0.035], [cx + rx * 0.72, cy + H * 0.72 + ry * 0.1], [cx + rx * 0.95, cy + H * 0.34 + ry * 0.12], [cx + rx, cy, 1], ...ring(0.97, 0, 180, 8).slice(1, -1)];
  const bx = (p) => [cx + p[0] * rx * -lit, cy + p[1] * w], belt = (f, dy) => arc(cx, cy + dy * w, rx * f, ry * f, 172, 8, 8);
  let sh = fillP(path([[0.12, -0.1], [0.24, 0.2], [0.1, 0.36], [-0.12, 0.5], [0.5, 0.6], [1.2, 0.4], [1.2, -0.1]].map(bx)), M.bowlWD, 0.75) + fillP(path([[0.62, 0], [0.62, 0.22], [0.36, 0.38], [0.2, 0.5], [0.9, 0.5], [1.2, 0]].map(bx)), mix(M.bowlWD, E.ink, 0.35), 0.5) + brush([[-0.88, 0.1], [-0.78, 0.2], [-0.6, 0.27]].map(bx), w * 0.035, M.bowlWL, 0.9);
  if (!above) sh += who === "mom" ? brush(belt(0.95, 0.085), w * 0.024, rc, 0.95) + lineP([...Array(9)].map((_, i) => { const p = arc(cx, cy + 0.135 * w, rx * 0.88, ry * 0.88, 160, 20, 8)[i]; return `M${f1(p[0] - w * 0.022)} ${f1(p[1])}q${f1(w * 0.022)} ${f1(w * 0.03)} ${f1(w * 0.044)} 0`; }).join(""), rc, w * 0.012, 0.85) : brush(belt(0.95, 0.085), w * 0.013, rc, 0.8) + brush(belt(0.92, 0.115), w * 0.01, rc, 0.6);
  sh += lineP(path(arc(cx, foot[1] - w * 0.045, fr * 1.12, fr * sq * 0.45, 170, 10, 5), false), mix(M.bowlWD, E.ink, 0.5), lw * 0.5);
  let front = `<g${tr}>` + (above ? "" : shape(path(body), M.bowlW, sh, lw, { rim: o.rim })) + band(fo, fi, tubePts(arc(cx, cy, rx * 0.955, ry * 0.945, 168, 118, 4), () => lw * 0.36));
  if (who === "adi") { const c = (a, k, k2) => [cx + Math.cos(a * D) * rx * k, cy + Math.sin(a * D) * ry * k2]; front += shape([c(66, 0.995, 0.995), c(62, 0.93, 0.89), c(56, 0.955, 0.91), c(51, 0.92, 0.88), c(44.5, 0.995, 0.995), [...c(50, 1, 1.03)], [...c(58, 1.0, 1.05)]].map((p) => [...p, 1]), mix(M.bowlWD, M.jar, 0.35), "", lw * 0.55, { swell: 0 }) + lineP(`M${f1(c(53, 1, 1.05)[0])} ${f1(c(53, 1, 1.05)[1])}l${f1(w * 0.006)} ${f1(w * 0.05)}l${f1(-w * 0.014)} ${f1(w * 0.04)}`, E.ink, lw * 0.38, 0.8); }
  front += "</g>";
  let stuff = ""; if (o.inside === "rice" || o.inside === "little") stuff = rice(cx, cy, rx, ry, w, o.inside === "rice" ? 1 : 0, o.eaten ?? 0);
  const coins = o.coins ? coinsIn(R0, o.coins, { shine: o.shine ?? 0 }) : "", sh0 = o.shadow === 0 ? "" : contact(cx + w * 0.05, foot[1] + fr * sq * 0.2, w * (above ? 0.47 : 0.36), w * (above ? 0.42 : 0.12), 0.7);
  const steam = o.inside === "rice" && o.steam !== 0 ? riceSteam(cx, cy - w * 0.3, w, { t: o.t ?? 0, a: o.steam ?? 1 }) : "";
  let cl = ""; if (o.cloth != null && o.cloth !== false) cl = bowlCloth(R0, typeof o.cloth === "object" ? o.cloth : { u: o.cloth }, o.t ?? 0, o.rim);
  // rice: heaped it stands over the rim (drawn on top of the back, its foot covered by the front)
  return { back: sh0 + back + (tr ? `<g${tr}>${stuff + coins}</g>` : stuff + coins), front: front + cl, over: steam, w, who, at: at0, get svg() { return this.back + this.front + this.over; } };
}
function rice(cx, cy, rx, ry, w, big, eaten) {
  const h = big ? w * 0.34 * (1 - 0.75 * eaten) : 0, k = big ? 0.86 : 0.5, y0 = cy + (big ? 0.0 : 0.05 * w), P = big ? [[-k, 0.1], [-0.76, -0.45], [-0.5, -0.8], [-0.2, -1.02], [0.1, -0.98], [0.42, -0.78], [0.7, -0.42], [k, 0.1], [0.5, 0.2], [0, 0.24], [-0.5, 0.2]].map(([a, b]) => [cx + a * rx, y0 + (b < 0 ? b * h : b * ry * 4)]) : [[-0.5, 0.3], [-0.42, -0.02], [-0.24, -0.2], [-0.12, -0.12], [0.06, -0.36], [0.24, -0.24], [0.3, -0.06], [0.46, 0.1], [0.5, 0.34], [0.2, 0.5], [-0.24, 0.5]].map(([a, b]) => [cx + a * rx, y0 + b * ry]);
  let g = "", g2 = ""; const n = big ? 46 : 16; for (let i = 0; i < n; i++) { const a = jit(i * 2.3 + 1, 0.8), v = hash(i * 3.7 + 2), x = cx + a * rx * k, top = big ? h * (1 - (a / 0.9) ** 2) : ry * 0.2, y = y0 - top * (0.06 + 0.86 * v) + (big ? 0 : ry * 0.2), an = jit(i * 5.5, 1.3), L = w * 0.021, s = `M${f1(x)} ${f1(y)}l${f1(Math.cos(an) * L)} ${f1(Math.sin(an) * L)}`; if (i % 2) g += s; else g2 += s; }
  const side = big ? fillP(path([[0.2, -1.1], [0.32, -0.6], [0.14, -0.25], [0.24, 0.1], [0, 0.4], [1, 0.4], [1, -0.9]].map(([a, b]) => [cx + a * rx, y0 + b * h])), M.riceD, 0.85) : "";
  return shape(P, M.rice, side + lineP(g, M.riceD, w * 0.013) + lineP(g2, mix(M.riceD, E.ink, 0.3), w * 0.008, 0.55) + lineP(g2.replace(/M(\S+) /g, (_, a) => `M${f1(+a + w * 0.015)} `), M.rice, w * 0.011), lwOf(w, 0.02) * 0.8);
}
// steam: three soft ribbons that rise, bend and thin out; no blur
export function riceSteam(x, y, w, { t = 0, a = 1, h = 1.1, n = 3 } = {}) {
  let s = ""; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const c = t * 0.34 + i / n + j * 0.5, u = c - Math.floor(c), sd = i * 7 + j * 3 + Math.floor(c) * 11, X = x + jit(sd, 0.26) * w, y0 = y - u * h * w * 0.75, L = w * (0.34 + 0.34 * u), P = [0, 1, 2, 3, 4].map((q) => [X + Math.sin(q * 1.35 + t * 1.5 + sd) * w * (0.025 + 0.05 * u) * (0.4 + q * 0.3), y0 - L * q / 4]); s += fillP(path(tubePts(sample(P, 2), (v) => w * (0.018 + 0.05 * u) * Math.sin(Math.PI * clamp(v, 0.04, 0.96)) + 0.6, { tip: false })), mix(M.sheetL, "#ffffff", 0.3), 0.42 * a * Math.sin(Math.PI * u)); }
  return s;
}
// the faded cloth over a bowl. u 0 = it lies with its own weight (sags in the opening, corners hang), then ONE corner is lifted: the fold runs across the bowl, the flap shows its darker back; u 1 = off, it hangs from the fingers.
// { u, corner 1 front right | 0 front left, to: where the fingers hold the corner, full: false = only a corner (it never comes off), smooth 0..1 }
function bowlCloth(b, c, t, rim) {
  const { rim: [cx, cy], rx, ry, sq } = b.at, w = b.w, above = sq > 0.7, u = clamp(c.u ?? 0), side = (c.corner ?? 1) === 0 ? -1 : 1, full = c.full ?? true, lw = lwOf(w, 0.018), X = (a) => cx + a * rx, Y = (v) => cy + v * w, flat = c.smooth ?? 0;
  const LIE = above ? [[-1.12, -0.42], [-1.2, -0.5], [-0.9, -0.53], [-0.3, -0.485], [0.35, -0.5], [0.92, -0.54], [1.2, -0.49, 1], [1.13, -0.2], [1.1, 0.2], [1.24, 0.5, 1], [0.85, 0.515], [0.3, 0.49], [-0.35, 0.51], [-0.86, 0.53], [-1.22, 0.52, 1], [-1.1, 0.16]]
    : [[-1.05, -0.03], [-0.93, -0.12], [-0.62, -0.2], [-0.2, -0.236], [0.24, -0.234], [0.66, -0.195], [0.95, -0.11], [1.06, -0.02], [1.1, 0.1], [1.04, 0.24], [0.94, 0.37, 1], [0.78, 0.33], [0.6, 0.27], [0.44, 0.31], [0.26, 0.29], [0.06, 0.32], [-0.16, 0.3], [-0.38, 0.325], [-0.58, 0.285], [-0.76, 0.34], [-0.95, 0.385, 1], [-1.05, 0.23], [-1.1, 0.09]];
  const P = LIE.map(([a, v, k], i) => [X(a * (1 + jit(i, 0.008))), Y(v), ...(k ? [1] : [])]), edgeY = (a) => cy + ry * Math.sqrt(Math.max(0, 1 - a * a)), backY = (a) => cy - ry * Math.sqrt(Math.max(0, 1 - a * a));
  // on it: the hollow over the opening, the rim pressing through, folds over the rim, an old faded check
  const hol = (f, dy = 0) => arc(cx + 0.01 * w, cy + dy * w, rx * f, ry * f, 0, 330, 11), hemY = above ? 0.5 : 0.31, str = (a) => [[X(a), backY(a)], [X(a * 0.97), cy + w * 0.03 * (1 - flat)], [X(a), edgeY(a)], [X(a * 1.03), Y(above ? 0.52 : hemY)]], row = (f, dy) => arc(cx, cy + dy * w, rx * f, ry * f, 176, 4, 8);
  let ins = fillP(path(hol(0.86, 0.012)), M.clothD, 0.5 * (1 - 0.5 * flat)) + fillP(path([...arc(cx + rx * 0.12, cy + ry * 0.16, rx * 0.66, ry * 0.62, 20, 300, 9)]), mix(M.cloth, E.white, 0.25), 0.75);
  ins += [-0.62, -0.2, 0.24, 0.66].map((a, i) => brush(str(a), w * 0.03, i % 2 ? M.q3 : M.q1, 0.5)).join("") + [[1.02, 0.09], [0.62, -0.02]].map(([f, d], i) => brush(row(f, d), w * 0.026, i ? M.q1 : M.q3, 0.42)).join("") + brush(arc(cx, cy - 0.02 * w, rx * 0.6, ry * 0.75, 190, 350, 6), w * 0.024, M.q3, 0.35);
  if (!above) ins += fillP(path([...arc(cx, cy, rx * 1.12, ry * 1.12, 178, 2, 9), [X(1.2), Y(0.5)], [X(-1.2), Y(0.5)]]), M.clothD, 0.55) + [[-0.86, 0.12, 0.3, -0.03], [-0.62, 0.19, 0.29, 0.02], [-0.27, 0.225, 0.31, -0.02], [0.14, 0.228, 0.31, 0.03], [0.46, 0.205, 0.3, 0.02], [0.78, 0.15, 0.33, 0.05]].map(([a, v0, v1, d]) => brush([[X(a), Y(v0 - 0.02)], [X(a + d * 0.6), Y((v0 + v1) / 2)], [X(a + d), Y(v1)]], lw * 1.1, mix(M.clothD, E.ink, 0.6), 0.85)).join("") + [[-0.95, 0.1, 0.33, 0.03], [-0.42, 0.21, 0.3, 0.02], [0.33, 0.215, 0.29, 0.01], [0.9, 0.12, 0.33, 0.03]].map(([a, v0, v1, d]) => brush([[X(a), Y(v0)], [X(a + d), Y(v1)]], w * 0.03, M.cloth, 0.95)).join("");
  else ins += fillP(path([...arc(cx, cy, rx * 1.02, ry * 1.02, 0, 180, 9), ...arc(cx, cy, rx * 0.93, ry * 0.93, 180, 0, 9)]), M.clothD, 0.7) + [[-0.8, -0.35, -1.08, -0.47], [0.78, -0.36, 1.08, -0.47], [0.78, 0.33, 1.12, 0.46], [-0.8, 0.34, -1.1, 0.48], [0.1, 0.44, 0.14, 0.5]].map(([a, v, a1, v1]) => brush([[X(a), Y(v)], [X(a1), Y(v1)]], lw * 1.1, mix(M.clothD, E.ink, 0.6), 0.85)).join("");
  ins += brush(arc(cx, cy - 0.004 * w, rx * 0.97, ry * 0.97, 172, 8, 9), w * 0.022, mix(M.cloth, E.white, 0.6), 0.9);
  const shp = (extra = "") => shape(path(P), M.cloth, ins + extra, lw, { rim }); if (u < 0.004) return shp();
  // the fold: a line that walks from the lifted corner to the opposite one
  const tip0 = above ? [X(1.24 * side), Y(0.5)] : [X(0.94 * side), Y(0.37)], opp = above ? [X(-1.2 * side), Y(-0.5)] : [X(-0.9 * side), Y(-0.24)], to = c.to ?? [cx + side * w * 0.5, cy - w * 0.8], f = full ? clamp(u * 1.35) : u * 0.5, e = sm(u * 1.6), d = above ? [opp[0] - tip0[0], opp[1] - tip0[1]] : [-0.3 * side, -1], L = Math.hypot(...d), nn = [d[0] / L, d[1] / L], pr = P.map((p) => (p[0] - tip0[0]) * nn[0] + (p[1] - tip0[1]) * nn[1]), p0 = Math.min(...pr), p1 = Math.max(...pr), fs = lerp(p0, p1, f), F = [tip0[0] + nn[0] * fs, tip0[1] + nn[1] * fs];
  const C = sample([...P, P[0]].map((p) => p.slice(0, 2)), 3), val = (p) => (p[0] - F[0]) * nn[0] + (p[1] - F[1]) * nn[1], cut = []; for (let i = 1; i < C.length; i++) { const a = val(C[i - 1]), q = val(C[i]); if ((a < 0) !== (q < 0)) { const k = a / (a - q); cut.push([lerp(C[i - 1][0], C[i][0], k), lerp(C[i - 1][1], C[i][1], k)]); } }
  let tip = [lerp(tip0[0], to[0], e), lerp(tip0[1], to[1], e) - Math.sin(Math.PI * e) * w * 0.08], off = full ? sm((u - 0.62) / 0.38) : 0, tp = [-nn[1], nn[0]], A = cut[0] ?? [...opp], B = cut[cut.length - 1] ?? [...opp]; if ((A[0] - B[0]) * tp[0] + (A[1] - B[1]) * tp[1] > 0) [A, B] = [B, A];
  if (off > 0) { const sw = Math.sin(t * 3) * w * 0.02; A = [lerp(A[0], tip[0] - w * 0.2 + sw, off), lerp(A[1], tip[1] + w * 0.78, off)]; B = [lerp(B[0], tip[0] + w * 0.24 + sw, off), lerp(B[1], tip[1] + w * 0.7, off)]; if (A[0] > B[0] && off > 0.5) [A, B] = [B, A]; }
  const id = TY.uid("c"), big = 6 * w, H = [[F[0] - tp[0] * big, F[1] - tp[1] * big], [F[0] + tp[0] * big, F[1] + tp[1] * big], [F[0] + tp[0] * big + nn[0] * big, F[1] + tp[1] * big + nn[1] * big], [F[0] - tp[0] * big + nn[0] * big, F[1] - tp[1] * big + nn[1] * big]];
  const rest = cut.length > 1 && off < 0.4 ? `<clipPath id="${id}"><path d="M${H.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z"/></clipPath><g clip-path="url(#${id})">${shp()}</g>` : "";
  const M1 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], q = (a, z, k, s) => [lerp(a[0], z[0], k) + s[0], lerp(a[1], z[1], k) + s[1]], sag = w * 0.05 * (1 - off * 0.5), J = [[...A, 1], q(A, tip, 0.34, [0, sag]), q(A, tip, 0.72, [w * 0.012, sag * 0.6]), [tip[0] - w * 0.014, tip[1]], [tip[0] + w * 0.016, tip[1] + w * 0.004], q(B, tip, 0.7, [-w * 0.012, sag * 0.6]), q(B, tip, 0.32, [0, sag]), [...B, 1], q(A, B, 0.72, [0, w * (0.03 + 0.05 * off)]), q(A, B, 0.45, [0, w * 0.006]), q(A, B, 0.2, [0, w * (0.02 + 0.05 * off)])];
  const back = mix(M.cloth, M.clothD, 0.62), fl = [0.18, 0.42, 0.68, 0.86].map((k, i) => brush([[tip[0], tip[1] + w * 0.02], q(tip, q(A, B, k, [0, 0]), 0.5, [jit(i, w * 0.02), sag * 0.5]), q(tip, q(A, B, k, [0, 0]), 0.95, [0, 0])], lw * (1.5 - 0.2 * i), mix(M.clothD, E.ink, 0.45), 0.8)).join("") + fillP(path([[...tip], q(tip, q(A, B, 0.08, [0, 0]), 0.55, [0, sag]), q(A, B, 0.06, [0, 0]), q(A, B, 0.3, [0, 0]), q(tip, q(A, B, 0.26, [0, 0]), 0.5, [0, 0])]), M.cloth, 0.6) + brush([q(A, tip, 0.45, [0, 0]), q(M1, tip, 0.42, [0, sag]), q(B, tip, 0.45, [0, 0])], w * 0.026, M.q3, 0.35);
  return rest + (off < 0.4 && cut.length > 1 ? brush([A, [...M1.map((v, i) => v + nn[i] * w * 0.02)], B], w * 0.04, E.ink, 0.35) : "") + (Math.hypot(tip[0] - F[0], tip[1] - F[1]) > w * 0.03 ? shape(path(J), back, fl, lw, { rim }) : "");
}

// ================================================================ 4. the jar, its lid, the red string, the stone
export const jarShake = (t, p = 1) => { const a = Math.sin(t * 43) + 0.6 * Math.sin(t * 61 + 1), hop = Math.max(0, Math.sin(t * 19)) ** 2; return { rot: a * 2.3 * p, dx: Math.sin(t * 37) * 5 * p, hop: hop * p, stoneRot: Math.sin(t * 23) * 6 * p }; };
export function jar(x, y, w, o = {}) {
  const h = o.h ?? w * 1.155, sh = typeof o.shake === "object" ? o.shake : jarShake(o.t ?? 0, o.shake ?? 0), top = y - h / 2, bot = y + h / 2, lw = lwOf(w, 0.02), lit = o.lit ?? -1, mw = w * 0.5, msq = 0.27, my = top + h * 0.03, X = (u) => x - u * lit * w, Y = (v) => top + v * h, T = (L) => L.map((p) => [X(p[0]), Y(p[1]), ...p.slice(2)]), rotA = (o.tilt ?? 0) + sh.rot, tr = rotA || sh.dx ? ` transform="translate(${f1(sh.dx)} 0) rotate(${f1(rotA)} ${f1(x)} ${f1(o.pivot === "mid" ? y : bot)})"` : "", g = (s) => (tr ? `<g${tr}>${s}</g>` : s);
  const B = T([[-0.235, 0.05], [-0.225, 0.1], [-0.3, 0.155], [-0.42, 0.27], [-0.492, 0.43], [-0.485, 0.6], [-0.41, 0.78], [-0.31, 0.93], [-0.27, 0.985], [-0.12, 1.012], [0.1, 1.014], [0.265, 0.985], [0.315, 0.92], [0.425, 0.765], [0.5, 0.58], [0.488, 0.41], [0.41, 0.255], [0.29, 0.15], [0.222, 0.1], [0.235, 0.05], [0.1, 0.075], [-0.1, 0.077]]);
  const dk = mix(M.jarD, E.ink, 0.45), resin = mix(M.flame ?? E.flame, M.jarD, 0.45);
  let ins = fillP(path(T([[0.08, 0], [0.16, 0.2], [0.25, 0.42], [0.2, 0.66], [0.05, 0.86], [-0.12, 1.05], [0.6, 1.05], [0.6, 0]])), M.jarD, 0.85) + fillP(path(T([[0.3, 0.1], [0.4, 0.34], [0.41, 0.6], [0.3, 0.82], [0.12, 1.02], [0.6, 1.05], [0.6, 0.1]])), dk, 0.6)
    + fillP(path(T([[-0.44, 0.34], [-0.33, 0.21], [-0.22, 0.17], [-0.29, 0.28], [-0.36, 0.42], [-0.38, 0.6], [-0.45, 0.6]])), M.jarL, 0.8) + fillP(path(T([[-0.3, 0.42], [-0.18, 0.3], [-0.04, 0.33], [-0.1, 0.5], [-0.2, 0.64], [-0.29, 0.6]])), M.jarL, 0.22);
  // the turning marks of an old hand, thumb marks round the shoulder, the dark of a hundred years at the foot
  ins += [[0.3, 0.05], [0.345, 0.055], [0.62, 0.05], [0.7, 0.045], [0.86, 0.035]].map(([v, d], i) => brush(T([[-0.5 + i * 0.01, v], [-0.2, v + d], [0.2, v + d], [0.5, v]]), lw * (i % 2 ? 0.42 : 0.62), i % 2 ? M.jarL : dk, i % 2 ? 0.35 : 0.6)).join("");
  for (let i = 0; i < 7; i++) { const u = -0.4 + i * 0.135, q = Math.sqrt(1 - (u / 0.52) ** 2), a = 0.032 * q + 0.008, v = 0.232 + 0.045 * q; ins += fillP(path(T([[u - a, v - 0.008], [u, v - 0.03], [u + a, v - 0.006], [u + a * 0.7, v + 0.03], [u, v + 0.042], [u - a * 0.8, v + 0.028]])), dk, 0.75) + brush(T([[u - a * 0.7, v + 0.032], [u, v + 0.05], [u + a * 0.8, v + 0.03]]), lw * 0.5, M.jarL, 0.7); }
  ins += TY.dabs([x - w * 0.45, Y(0.4), x + w * 0.45, Y(0.95)], 16, 31, [dk, M.jarL, M.jar], w * 0.05, w * 0.011, 0.5) + fillP(path(T([[-0.5, 0.8], [-0.3, 0.88], [-0.12, 0.86], [0.1, 0.91], [0.34, 0.86], [0.55, 0.8], [0.5, 1.1], [-0.5, 1.1]])), dk, 0.42);
  // the crack, mended with resin long ago
  const cr = [[0.02, 0.155], [-0.03, 0.27], [0.045, 0.36], [-0.01, 0.47], [0.07, 0.55], [0.04, 0.66]], br = [[0.045, 0.36], [0.13, 0.4], [0.17, 0.47]]; ins += brush(T(cr), w * 0.036, resin) + brush(T(br), w * 0.024, resin) + brush(T(cr.map((p) => [p[0] - 0.006, p[1] - 0.003])), w * 0.009, E.flameL, 0.75) + lineP(path(T(cr), false) + path(T(br), false), E.ink, lw * 0.42) + [[-0.005, 0.24], [0.012, 0.32], [0.012, 0.44], [0.04, 0.58]].map((p) => brush(T([[p[0] - 0.04, p[1] + 0.01], [p[0], p[1] - 0.004], [p[0] + 0.04, p[1] - 0.012]]), w * 0.014, resin)).join("");
  // the mouth: a thick lip, bent by hands; black inside
  const lipO = oval(x, my, mw / 2 + w * 0.045, (mw / 2 + w * 0.045) * msq * 1.12, 21, 0.018, 14), lipI = oval(x, my + h * 0.004, mw / 2 - w * 0.012, (mw / 2 - w * 0.012) * msq, 22, 0.02, 12), holeD = path(lipI), blk = mix(M.jarD, "#000000", 0.86);
  const back = (o.shadow === 0 ? "" : contact(x + w * 0.05 * -lit, bot - h * 0.005, w * 0.47, w * 0.1, 0.8)) + g(shape(lipO, M.jar, "", lw) + fillP(holeD, blk) + (() => { const id = TY.uid("j"); return `<clipPath id="${id}"><path d="${holeD}"/></clipPath><g clip-path="url(#${id})">${fillP(path(oval(x, my - mw * msq * 0.38, mw * 0.5, mw * msq * 0.32, 5)), M.jarD, 0.9)}</g>`; })());
  const frontLip = [...arc(x, my, mw / 2 + w * 0.045, (mw / 2 + w * 0.045) * msq * 1.12, 0, 180, 9), ...arc(x, my + h * 0.004, mw / 2 - w * 0.012, (mw / 2 - w * 0.012) * msq, 180, 0, 8)]; frontLip[0].push(1); frontLip[9].push(1); frontLip[10].push(1); frontLip[18].push(1);
  const neckLow = arc(x, my, mw / 2 + w * 0.045, (mw / 2 + w * 0.045) * msq * 1.12, 0, 180, 9);
  let front = shape(path(B), M.jar, ins, lw, { rim: o.rim }) + shape(path([...neckLow, [x - mw * 0.49, my + h * 0.05], [x, my + h * 0.105], [x + mw * 0.49, my + h * 0.05]]), M.jarD, brush(arc(x, my + h * 0.028, mw * 0.52, mw * 0.15, 20, 160, 6), lw * 0.6, dk), 0) + shape(path(frontLip), M.jar, fillP(path(arc(x, my, mw / 2 + w * 0.02, (mw / 2 + w * 0.02) * msq, lit < 0 ? 100 : 20, lit < 0 ? 165 : 80, 5).concat(arc(x, my + w * 0.02, mw / 2 + w * 0.02, (mw / 2 + w * 0.02) * msq, lit < 0 ? 165 : 80, lit < 0 ? 100 : 20, 5))), M.jarL, 0.9), lw * 0.85);
  const lid = num(o.lid, 0), S = num(o.string, 0), mode = o.mode ?? "wind", nb = { neck: [x, my + h * 0.07], mw, w, h, lw, lit }; let top2 = "";
  if (lid > 0.001) { const f = 1 - lid, k = sm(f); if (f < 0.002) top2 += lidOn(nb, o, S > 0.3 || mode === "wind" && S > 0); }
  if (S > 0 && mode === "wind") top2 += stringOn(nb, S * 3, o.t ?? 0, o.pull);
  if (lid > 0.001 && lid < 0.998) { const k = 1 - lid, a = k * k; top2 += jarLid(lerp(x, x - lit * w * 0.72, sm(k)), lerp(my - h * 0.01, bot - h * 0.01, a) - Math.sin(Math.PI * Math.min(1, k * 1.6)) * h * 0.08, w, { rot: lerp(0, -lit * 34, Math.sin(Math.PI * k)), flat: sm(k * 1.4), rim: o.rim }); }
  if (mode === "whip" && S > 0) top2 += stringWhip(nb, S, o.t ?? 0, o.pull);
  const st = o.stone ? stone(x + jit(3, 0.01) * w, my - h * 0.055 - sh.hop * w * 0.12 - (1 - num(o.stone)) * w * 0.8, w * 0.72, { rot: (sh.stoneRot ?? 0), rim: o.rim, shadow: 0, lit }) : "";
  front = g(front + top2) + (st ? g(st) : "");
  return { back, front, mouth: [x, my, mw - w * 0.02], clip: path([...arc(x, my + h * 0.004, mw / 2 - w * 0.012, (mw / 2 - w * 0.012) * msq, 0, 180, 9), [x - mw * 0.49, my - 3000, 1], [x + mw * 0.49, my - 3000, 1]]), w, h, at: { mouth: [x, my], neckL: [x - mw * 0.5, my + h * 0.08], neckR: [x + mw * 0.5, my + h * 0.08], stone: [x, my - h * 0.055], floor: [x, bot], knot: [x + lit * mw * 0.2, my + h * 0.11] }, get svg() { return this.back + this.front; } };
}
// the cloth lid: an old rag tied over the mouth. On the jar: a flat dome, gathered under the string, a crooked frill below it
function lidOn(b, o, tied) {
  const { neck: [x, y], mw, w, lw, lit } = b, r = mw * 0.62, X = (u) => x - u * lit * r, Y = (v) => y + v * r;
  const P = [[-1, -0.02], [-1.06, -0.3], [-0.86, -0.5], [-0.4, -0.63], [0.05, -0.66], [0.5, -0.6], [0.9, -0.46], [1.05, -0.26], [1, 0]], F = [[1.1, 0.24, 1], [0.94, 0.42], [0.8, 0.3], [0.62, 0.52, 1], [0.42, 0.42], [0.2, 0.6, 1], [0, 0.46], [-0.26, 0.62, 1], [-0.44, 0.44], [-0.68, 0.5, 1], [-0.84, 0.3], [-1.14, 0.3, 1]], T = (L) => L.map((p) => [X(p[0]), Y(p[1]), ...p.slice(2)]);
  let ins = fillP(path(T([[0.1, -0.7], [0.3, -0.35], [0.24, 0], [0.4, 0.7], [1.3, 0.7], [1.3, -0.7]])), M.lidCD, 0.8) + fillP(path(T([[-0.86, -0.36], [-0.5, -0.54], [-0.1, -0.58], [-0.4, -0.4], [-0.7, -0.2]])), mix(M.lidC, E.white, 0.4), 0.7);
  for (let i = 0; i < 9; i++) { const u = -0.9 + i * 0.225; ins += brush(T([[u * 0.66, -0.42 + 0.1 * u * u], [u * 0.9, -0.16], [u, 0.02], [u * 1.04, 0.36 + 0.1 * hash(i)]]), lw * (0.5 + 0.35 * hash(i + 3)), i % 3 === 1 ? M.lidCD : E.ink, 0.75); }
  ins += `<path d="${path(T([[-0.5, -0.5], [-0.14, -0.54], [-0.1, -0.32], [-0.46, -0.28]].map((p) => [...p, 1])))}" fill="${M.q3}" opacity=".55" stroke="${E.ink}" stroke-width="${f1(lw * 0.4)}" stroke-dasharray="${f1(lw)} ${f1(lw * 0.8)}"/>`;
  return shape(path([...T(P), ...T(F)]), M.lidC, ins, lw * 0.95, { rim: o.rim });
}
// the lid off the jar: a limp round rag. flat 0..1 = it lies down
export function jarLid(x, y, w, { rot = 0, flat = 1, rim } = {}) {
  const r = w * 0.36, sq = lerp(0.62, 0.3, flat), T = (L) => L.map((p) => { const q = rotP([p[0] * r, p[1] * r * sq], rot); return [x + q[0], y + q[1], ...p.slice(2)]; }), P = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, k = i % 2 ? 0.86 + 0.1 * hash(i) : 1.06 + 0.12 * hash(i + 4); return [Math.cos(a) * k, Math.sin(a) * k, i % 2 ? 0 : 1].slice(0, i % 2 ? 2 : 3); });
  let ins = fillP(path(T([[0, -0.8], [0.3, 0], [-0.1, 0.5], [0.2, 1.3], [1.4, 1], [1.4, -0.8]])), M.lidCD, 0.75); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.3; ins += brush(T([[Math.cos(a) * 0.34, Math.sin(a) * 0.34], [Math.cos(a + 0.12) * 0.62, Math.sin(a + 0.12) * 0.62], [Math.cos(a) * 0.98, Math.sin(a) * 0.98]]), lwOf(w) * 0.8, E.ink, 0.6); }
  return (flat > 0.95 ? contact(x + 4, y + r * sq * 0.6, r * 1.05, r * sq * 0.7, 0.6) : "") + shape(path(T(P)), M.lidC, ins + fillP(path(T(oval(0, 0, 0.32, 0.3, 4, 0.05, 9))), mix(M.lidC, E.white, 0.25), 0.7), lwOf(w), { rim });
}
// THE red string: thick, twisted, two tones
export function redString(P, w, { seed = 1, frayA = 0, frayB = 0 } = {}) {
  const C = sample(P, 5), N = C.length; let tw = "", d = 0; for (let i = 1; i < N; i++) { const L = Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]); d += L; if (d > w * 0.85) { d = 0; const a = Math.atan2(C[i][1] - C[i - 1][1], C[i][0] - C[i - 1][0]) + 0.9, c = Math.cos(a) * w * 0.42, s = Math.sin(a) * w * 0.42; tw += `M${f1(C[i][0] - c)} ${f1(C[i][1] - s)}L${f1(C[i][0] + c)} ${f1(C[i][1] + s)}`; } }
  const fray = (p, q) => { const a = Math.atan2(p[1] - q[1], p[0] - q[0]); let s = ""; for (let i = -2; i <= 2; i++) s += `M${f1(p[0])} ${f1(p[1])}q${f1(Math.cos(a + i * 0.2) * w)} ${f1(Math.sin(a + i * 0.2) * w)} ${f1(Math.cos(a + i * 0.42) * w * (1.7 + hash(i + seed)))} ${f1(Math.sin(a + i * 0.42) * w * 1.9)}`; return lineP(s, E.ink, w * 0.34) + lineP(s, M.rstr, w * 0.2); }, dd = path(C, false);
  return (frayA ? fray(C[0], C[1]) : "") + (frayB ? fray(C[N - 1], C[N - 2]) : "") + lineP(dd, E.ink, w * 1.62) + lineP(dd, M.rstr, w) + lineP(tw, M.rstrD, w * 0.26) + lineP(path(C.map((p) => [p[0] - w * 0.16, p[1] - w * 0.2]), false), mix(M.rstr, E.bloodL, 0.55), w * 0.16, 0.7);
}
function stringOn(b, turns, t, pull) {
  const { neck: [x, y], mw, w, lit } = b, sw = w * 0.038, rx = mw * 0.6, ry = mw * 0.13; let s = ""; const full = Math.floor(turns + 1e-6), part = turns - full;
  const band = (i, u) => { const dy = [0, 0.034, -0.03][i % 3] * w, a1 = lerp(180, 0, u); return redString(arc(x, y + dy, rx * (1 + 0.01 * i), ry, 180, a1, Math.max(3, Math.round(8 * u))).map((p, j) => [p[0], p[1] + jit(i * 7 + j, w * 0.004)]), sw); };
  for (let i = 0; i < Math.min(3, full); i++) s += band(i, 1);
  let end; if (full < 3) { const u = clamp(part * 2), i = full; if (part > 0 && part < 0.5) { s += band(i, Math.max(0.12, u)); const a = lerp(180, 0, u) * D; end = [x + Math.cos(a) * rx, y + Math.sin(a) * ry + [0, 0.034, -0.03][i] * w]; } else if (part >= 0.5) { s += band(i, 1); const a = lerp(0, -180, (part - 0.5) * 2) * D; end = [x + Math.cos(a) * rx, y + Math.sin(a) * ry * 0.6]; } else end = [x - rx, y]; }
  if (end && turns > 0) { const to = pull ?? [x + (end[0] - x) * 1.9, y + (end[1] - y) * 2.5 + w * 0.12], m = [(end[0] + to[0]) / 2, (end[1] + to[1]) / 2 + w * 0.03]; s += redString([end, m, to], sw, { frayB: pull ? 0 : 1 }); return s; }
  // tied: a fat knot, two ends that swing
  const kx = x + lit * mw * 0.2, ky = y + ry + 0.01 * w, a = Math.sin(t * 1.7) * 0.05; const tail = (dx, L) => redString([[kx, ky], [kx + dx * w * 0.4, ky + L * 0.45], [kx + (dx * 0.6 + a) * w, ky + L]], sw * 0.86, { frayB: 1, seed: L });
  s += tail(-0.12, w * 0.22) + tail(0.1, w * 0.3) + shape(oval(kx, ky, sw * 1.05, sw * 0.95, 9, 0.06, 9), M.rstr, brush([[kx - sw * 0.8, ky + sw * 0.4], [kx, ky - sw * 0.1], [kx + sw * 0.8, ky - sw * 0.5]], sw * 0.35, M.rstrD) + brush([[kx - sw * 0.6, ky - sw * 0.2], [kx - sw * 0.1, ky - sw * 0.6]], sw * 0.25, E.bloodL, 0.7), b.lw * 0.7);
  return s;
}
// it whips off toward the hands that pull: S 1 = still round the neck, 0 = free, a long wave in the air. pull = the hand
function stringWhip(b, S, t, pull) {
  const { neck: [x, y], mw, w, lit } = b, u = 1 - S, to = pull ?? [x - lit * w * 1.1, y - w * 0.2], n = 11, P = []; for (let i = 0; i < n; i++) { const v = i / (n - 1), a = (180 - v * 540) * D, on = [x + Math.cos(a) * mw * 0.6 * (1 + 0.1 * u), y + Math.sin(a) * mw * 0.14 + v * w * 0.05], off = [lerp(to[0], to[0] + (x - to[0]) * 1.1, v), lerp(to[1], y + w * 0.08, v) + Math.sin(v * 9 - u * 9) * w * 0.17 * v * (1 - u * 0.3)], k = sm(clamp(u * 1.7 - (1 - v) * 0.0 - v * 0.7)); P.push([lerp(on[0], off[0], Math.max(k, v < 0.01 ? 1 : 0)), lerp(on[1], off[1], Math.max(k, v < 0.01 ? 1 : 0))]); }
  return redString(P, w * 0.038, { frayB: 1 });
}
// the string on the floor in two torn pieces (18b)
export const stringTorn = (x, y, w) => contact(x, y + w * 0.02, w * 0.5, w * 0.03, 0.3) + redString([[x - w * 0.62, y + w * 0.04], [x - w * 0.46, y - w * 0.05], [x - w * 0.32, y + w * 0.05], [x - w * 0.2, y - w * 0.02], [x - w * 0.08, y + w * 0.02]], w * 0.038, { frayA: 1, frayB: 1 }) + redString([[x + w * 0.1, y + w * 0.06], [x + w * 0.26, y + w * 0.1], [x + w * 0.36, y - w * 0.02], [x + w * 0.52, y + w * 0.03], [x + w * 0.66, y - w * 0.03]], w * 0.038, { frayA: 1, frayB: 1, seed: 4 });
// the stone: heavy, sea-worn, two hands wide; x, y = the middle of where it LIES
export function stone(x, y, w, { rot = 0, rim, shadow = 1, lit = -1 } = {}) {
  const h = w * 0.5, T = (L) => L.map((p) => { const q = rotP([-p[0] * lit * w, (p[1] - 1) * h], rot); return [x + q[0], y + q[1], ...p.slice(2)]; });
  const P = T([[-0.5, 0.62], [-0.47, 0.34], [-0.34, 0.12], [-0.12, 0.01], [0.13, 0.02], [0.35, 0.16], [0.49, 0.42], [0.49, 0.74], [0.38, 0.95], [0.12, 1.03], [-0.2, 1.03], [-0.42, 0.92]]);
  let ins = fillP(path(T([[-0.02, 0.28], [0.16, 0.5], [0.06, 0.74], [-0.24, 0.86], [-0.5, 0.88], [-0.2, 1.2], [0.6, 1.1], [0.6, 0.1], [0.26, 0.12]])), M.stoneD, 0.85) + fillP(path(T([[-0.4, 0.36], [-0.28, 0.17], [-0.06, 0.08], [0.1, 0.1], [-0.1, 0.24], [-0.26, 0.42]])), M.stoneL, 0.85)
    + brush(T([[-0.52, 0.52], [-0.2, 0.36], [0.16, 0.34], [0.52, 0.5]]), w * 0.04, M.stoneL, 0.55) + brush(T([[-0.52, 0.6], [-0.2, 0.45], [0.16, 0.43], [0.52, 0.6]]), w * 0.014, E.ink, 0.5) + brush(T([[0.2, 0.62], [0.3, 0.72], [0.26, 0.86]]), w * 0.014, E.ink, 0.7);
  for (let i = 0; i < 9; i++) ins += fillP(path(oval(...T([[jit(i * 3, 0.4), 0.3 + 0.6 * hash(i * 7)]])[0], w * 0.012 * (1 + hash(i)), w * 0.009, i, 0.1, 6)), i % 2 ? M.stoneD : M.stoneL, 0.7);
  return (shadow ? contact(x + w * 0.04, y + h * 0.02, w * 0.52, w * 0.09, 0.8) : "") + shape(path(P), M.stone, ins, lwOf(w, 0.026), { rim });
}

// ================================================================ 6. the lamp, the table, the pillow, pot and stove
export function lamp(x, y, h, o = {}) {
  const f = (o.flame ?? 1) * (1 + (o.flicker ?? 1) * (0.05 * Math.sin((o.t ?? 0) * 9.3) + 0.04 * Math.sin((o.t ?? 0) * 15.7 + 1))), lean = (o.lean ?? 0) + (o.flicker ?? 1) * 0.06 * Math.sin((o.t ?? 0) * 5.1), T = (L) => L.map((p) => [x + p[0] * h, y - p[1] * h, ...p.slice(2)]), lw = lwOf(h, 0.022), br = M.lampM, bD = M.lampMD, bL = M.lampML, on = clamp(f * 1.6);
  const tank = T([[-0.2, 0.02], [-0.215, 0.05], [-0.2, 0.075], [-0.175, 0.1], [-0.2, 0.16], [-0.19, 0.225], [-0.12, 0.262], [0.12, 0.262], [0.19, 0.225], [0.2, 0.16], [0.175, 0.1], [0.2, 0.075], [0.215, 0.05], [0.2, 0.02], [0.08, -0.014], [-0.08, -0.014]]), handle = T([[0.18, 0.21], [0.27, 0.235], [0.315, 0.17], [0.27, 0.1], [0.185, 0.11]]);
  const hd = path(handle, false), hnd = lineP(hd, E.ink, h * 0.05) + lineP(hd, br, h * 0.026) + lineP(path(handle.map((p) => [p[0] - 1, p[1] - h * 0.006]), false), bL, h * 0.008, 0.8);
  let ti = fillP(path(T([[0.04, 0.3], [0.09, 0.2], [0.03, 0.1], [0.1, 0.04], [0, -0.05], [0.3, -0.05], [0.3, 0.3]])), bD, 0.8) + fillP(path(T([[-0.17, 0.2], [-0.12, 0.24], [-0.07, 0.235], [-0.12, 0.18], [-0.13, 0.13], [-0.17, 0.14]])), bL, 0.95) + brush(T([[-0.18, 0.098], [0, 0.082], [0.18, 0.098]]), lw * 0.7, E.ink) + brush(T([[-0.19, 0.05], [0, 0.034], [0.12, 0.04]]), lw * 0.55, bL, 0.8) + fillP(path(T([[-0.16, 0.262], [0.16, 0.262], [0.1, 0.235], [-0.1, 0.235]])), E.flame, 0.65 * on);
  const burn = T([[-0.105, 0.262], [-0.11, 0.3], [-0.075, 0.318], [-0.07, 0.352], [-0.112, 0.37], [-0.105, 0.398], [0.105, 0.398], [0.112, 0.37], [0.07, 0.352], [0.075, 0.318], [0.11, 0.3], [0.105, 0.262]]), bi = fillP(path(T([[0.03, 0.42], [0.05, 0.3], [0.02, 0.24], [0.2, 0.24], [0.2, 0.42]])), bD, 0.75) + lineP([-0.08, -0.04, 0, 0.04, 0.08].map((u) => `M${f1(x + u * h)} ${f1(y - 0.394 * h)}v${f1(h * 0.03)}`).join(""), E.ink, lw * 0.4) + brush(T([[-0.09, 0.385], [0, 0.378], [0.04, 0.382]]), lw * 0.6, bL);
  const glassP = [[-0.088, 0.395], [-0.125, 0.45], [-0.155, 0.53], [-0.145, 0.61], [-0.105, 0.69], [-0.078, 0.78], [-0.072, 0.9], [-0.076, 0.975], [0, 0.985], [0.076, 0.975], [0.072, 0.9], [0.078, 0.78], [0.105, 0.69], [0.145, 0.61], [0.155, 0.53], [0.125, 0.45], [0.088, 0.395]], gd = path(T(glassP));
  // the flame: three cut shapes, it stands on the wick
  const fl = (k, wd, top) => path([[-0.5 * wd, 0.06], [-0.62 * wd, 0.2], [-0.4 * wd, 0.42], [-0.1 * wd, 0.7], [0.06 * wd, 1], [0.2 * wd, 0.68], [0.5 * wd, 0.4], [0.6 * wd, 0.2], [0.44 * wd, 0.05], [0, -0.03]].map(([a, b]) => { const q = b * top * k; return [x + (a * 0.1 + lean * q * q * 1.5) * h * Math.sqrt(k), y - (0.405 + q * 0.33) * h]; }));
  const flame = f > 0.02 ? fillP(fl(f, 1.05, 1), mix(E.flame, E.red, 0.22), 0.95) + fillP(fl(f, 0.8, 0.86), E.flame) + fillP(fl(f, 0.5, 0.62), E.flameL) : "", wick = lineP(`M${f1(x)} ${f1(y - 0.39 * h)}v${f1(-h * 0.03)}`, E.ink, h * 0.026);
  const gl = `<g opacity=".9">${fillP(gd, mix(M.glassBL, E.flame, 0.35 * on), 0.16 + 0.12 * on)}</g>` + (f > 0.02 ? fillP(path(T(oval(0, 0.55, 0.115, 0.13, 3, 0.03, 10).map((p) => [p[0] + lean * 0.05, p[1]]))), E.flame, 0.3 * on) : "");
  const high = brush(T([[-0.118, 0.6], [-0.128, 0.53], [-0.1, 0.46]]), h * 0.022, E.glint, 0.85) + brush(T([[-0.05, 0.93], [-0.052, 0.82], [-0.07, 0.75]]), h * 0.013, E.glint, 0.6) + brush(T([[0.122, 0.57], [0.128, 0.52], [0.112, 0.47]]), h * 0.012, E.flameL, 0.8) + fillP(path(T([[-0.07, 0.99], [-0.074, 0.9], [-0.03, 0.88], [0.04, 0.9], [0.072, 0.87], [0.07, 0.99]])), E.ink, 0.28);   // a little soot at the top
  const topE = path(T(oval(0, 0.978, 0.076, 0.014, 2, 0.02, 9)));
  const back = (o.shadow === 0 ? "" : contact(x, y + h * 0.006, h * 0.27, h * 0.045, 0.7)) + hnd + wick, front = gl + lineP(topE, E.ink, lw * 0.5) + high + lineP(gd, E.ink, lw * 0.72) + shape(path(burn), br, bi, lw * 0.8) + shape(path(tank), br, ti, lw, { rim: o.rim });
  return { back: back + flame, front, svg: back + flame + front, at: { flame: [x + lean * h * 0.08, y - h * 0.52], base: [x, y] }, k: f };
}
// the low table. view "front": x0, x1 = its near edge, y = that edge (people sit behind, bowls stand at y - 20) | "above": only its boards fill x0..x1, y0..y1
export function table(o = {}) {
  const { x0 = 90, x1 = 990, y = 1350, rim } = o;
  if (o.view === "above") { const y0 = o.y0 ?? -20, y1 = o.y1 ?? 1940, N = o.n ?? 5, seed = 60; let s = ""; for (let i = 0; i < N; i++) { const a = lerp(y0, y1, i / N), b = lerp(y0, y1, (i + 1) / N), c = [M.wood, mix(M.wood, M.woodL, 0.24), mix(M.wood, M.woodD, 0.22)][(i * 2) % 3]; s += shape(path([[x0, a + 3, 1], [(x0 + x1) / 2, a + jit(i + seed, 6)], [x1, a + 3, 1], [x1, b - 3, 1], [(x0 + x1) / 2, b + jit(i + 9, 5)], [x0, b - 3, 1]]), c, grainOf([x0, a + 14, x1, b - 14], 11, seed + i * 17, M.woodD, 3, 0.6) + grainOf([x0, a + 14, x1, b - 14], 6, seed + i * 23, M.woodL, 3, 0.5) + knot(lerp(x0, x1, 0.12 + 0.76 * hash(i * 3 + 2)), (a + b) / 2, 26 + 10 * hash(i)), 6); } return { back: s, front: "", svg: s, top: y }; }
  const lw = 6.5, yb = y - 92, yn = y + 36, ap = 44, T = [[x0 + 62, yb, 1], [x1 - 62, yb, 1], [x1, yn, 1], [x0, yn, 1]]; let ins = ""; for (let i = 1; i < 4; i++) { const v = i / 4, yy = lerp(yb, yn, v ** 1.35); ins += brush([[x0, yy + 1], [540, yy + jit(i, 2)], [x1, yy]], 5, E.ink, 0.85) + brush([[x0, yy + 6], [540, yy + 6], [x1, yy + 6]], 3, M.woodL, 0.55); }
  ins = grainOf([x0, yb + 8, x1, yn - 4], 22, 5, M.woodD, 2.6, 0.6) + grainOf([x0, yb + 8, x1, yn - 4], 10, 8, M.woodL, 2.6, 0.55) + ins + knot(x0 + 0.68 * (x1 - x0), y + 6, 17) + fillP(path(oval(x0 + 0.42 * (x1 - x0), y - 34, 58, 13, 3, 0.03)), M.woodD, 0.35);
  const leg = (x, d, w2 = 40) => shape([[x - w2 / 2, yn + 8, 1], [x + w2 / 2, yn + 8, 1], [x + w2 * 0.42, yn + 190, 1], [x - w2 * 0.38, yn + 192, 1]], d ? M.woodD : M.wood, d ? "" : fillP(path([[x + w2 * 0.1, yn, 1], [x + w2, yn, 1], [x + w2, yn + 200, 1], [x + 2, yn + 200, 1]]), M.woodD, 0.8) + grainOf([x - 20, yn + 30, x + 20, yn + 180], 4, x, M.woodD, 2.4), lw * 0.85);
  const back = contact((x0 + x1) / 2, yn + 190, (x1 - x0) * 0.47, 26, 0.7) + leg(x0 + 110, 1, 30) + leg(x1 - 110, 1, 30), front = leg(x0 + 52) + leg(x1 - 52) + shape([[x0 + 34, yn, 1], [x1 - 34, yn, 1], [x1 - 40, yn + ap + 12, 1], [540, yn + ap + 6], [x0 + 40, yn + ap + 12, 1]], M.woodD, grainOf([x0, yn + 24, x1, yn + ap], 8, 3, mix(M.woodD, E.ink, 0.5), 2.4), lw * 0.85) + shape(T, M.wood, ins, lw) + shape([[x0, yn - 2, 1], [540, yn + 1], [x1, yn - 2, 1], [x1 - 1, yn + 20, 1], [540, yn + 22], [x0 + 1, yn + 20, 1]], M.woodL, grainOf([x0, yn + 5, x1, yn + 16], 9, 6, M.wood, 2.4, 0.8), lw * 0.85, { rim });
  return { back, front, svg: back + front, top: y - 20, at: { edge: [x0, x1, yn] } };
}
const knot = (x, y, r) => lineP(path(oval(x, y, r, r * 0.5, r, 0.06, 9)) + path(oval(x + r * 0.08, y, r * 0.52, r * 0.24, r + 2, 0.08, 7)), M.woodD, 2.6, 0.8) + fillP(path(oval(x + r * 0.1, y, r * 0.22, r * 0.12, 4, 0.05, 7)), M.woodD);
export function pillow(x, y, w, o = {}) {   // x, y = its middle; dent [dx -1..1, 0..1] = where the head lies in it; h (.46 w)
  const h = o.h ?? w * 0.46, rot = o.rot ?? 0, T = (L) => L.map((p) => { const q = rotP([p[0] * w / 2, p[1] * h / 2], rot); return [x + q[0], y + q[1], ...p.slice(2)]; }), [dx, dk] = o.dent ?? [0, 0.5], lw = lwOf(w, 0.018);
  const P = T([[-1.05, -0.8], [-0.98, -0.93], [-0.6, -0.96], [dx - 0.42, -1.0], [dx - 0.16, -0.9 + 0.12 * dk], [dx + 0.16, -0.9 + 0.12 * dk], [dx + 0.44, -1.0], [0.74, -0.96], [0.99, -0.9], [1.05, -0.76], [1.0, -0.3], [1.04, 0.3], [1.07, 0.8], [0.98, 0.95], [0.5, 0.97], [0, 1.04], [-0.52, 0.98], [-0.98, 0.94], [-1.07, 0.78], [-1.03, 0.3], [-1.0, -0.3]]);
  const ins = fillP(path(T([[-1.2, 0.2], [-0.7, 0.42], [-0.1, 0.56], [0.45, 0.42], [0.76, 0], [0.86, -1], [1.3, -1], [1.3, 1.2], [-1.2, 1.2]])), M.sheetD, 0.62) + fillP(path(oval(...T([[dx, -0.12]])[0], w * 0.3, h * 0.36, 6, 0.05, 11)), M.sheetD, 0.55 * dk) + fillP(path(T([[-0.9, -0.62], [-0.5, -0.72], [-0.42, -0.4], [-0.74, 0.02], [-0.92, 0.1]])), M.sheetL, 0.8)
    + [[[-1.0, -0.78], [-0.8, -0.5], [-0.66, -0.2]], [[-1.0, 0.78], [-0.76, 0.5], [-0.6, 0.42]], [[1, 0.78], [0.8, 0.46], [0.6, 0.36]], [[1, -0.76], [0.84, -0.46], [0.74, -0.3]], [[dx - 0.4, -0.5], [dx - 0.3, -0.1], [dx - 0.1, 0.16]], [[dx + 0.42, -0.46], [dx + 0.34, -0.06], [dx + 0.14, 0.2]]].map((l, i) => brush(T(l), lw * (i < 4 ? 0.85 : 0.6), i < 4 ? E.ink : mix(M.sheetD, E.ink, 0.35), 0.75)).join("") + `<path d="${path(T([[0.86, -0.9], [0.83, -0.2], [0.85, 0.4], [0.9, 0.94]]), false)}" fill="none" stroke="${mix(M.sheetD, E.ink, 0.3)}" stroke-width="${f1(lw * 0.5)}" stroke-dasharray="${f1(w * 0.02)} ${f1(w * 0.016)}"/>`;
  return shape(path(P), M.sheet, ins, lw, { rim: o.rim });
}
export function pot(x, y, w, o = {}) {   // x, y = middle of its foot; sooty iron pot with two ears; inside "empty" (a scraped black bottom, a few grains) | "rice"
  const h = w * 0.62, rx = w / 2, ry = rx * 0.3, cy = y - h, lw = lwOf(w, 0.024), T = (L) => L.map((p) => [x + p[0] * rx, cy + p[1] * h, ...p.slice(2)]), body = T([[-1, 0, 1], [-1.07, 0.26], [-1.04, 0.56], [-0.8, 0.88], [-0.4, 1.02], [0.4, 1.02], [0.8, 0.88], [1.04, 0.56], [1.07, 0.26], [1, 0, 1]]), ear = (s) => { const d = path([[x + s * rx * 1.0, cy + h * 0.16], [x + s * rx * 1.22, cy + h * 0.1], [x + s * rx * 1.24, cy + h * 0.28], [x + s * rx * 1.05, cy + h * 0.32]], false); return lineP(d, E.ink, w * 0.075) + lineP(d, M.ironL, w * 0.035); };
  const back = ear(-1) + ear(1) + shape(oval(x, cy, rx * 1.04, ry * 1.08, 5, 0.012, 14), M.ironL, fillP(path(oval(x, cy + ry * 0.1, rx * 0.92, ry * 0.9, 6, 0.015, 12)), E.ink) + fillP(path(oval(x + rx * 0.05, cy + ry * 0.42, rx * 0.7, ry * 0.48, 6, 0.03, 10)), M.iron) + lineP([[-0.3, 0.3], [-0.1, 0.42], [0.14, 0.34], [0.3, 0.46]].map(([a, b]) => `M${f1(x + a * rx)} ${f1(cy + b * ry)}l${f1(w * 0.02)} ${f1(-w * 0.004)}`).join(""), M.rice, w * 0.014) + brush([[x - rx * 0.4, cy + ry * 0.55], [x, cy + ry * 0.72], [x + rx * 0.36, cy + ry * 0.56]], lw * 0.5, M.ironL, 0.7), lw) + (o.inside === "rice" ? rice(x, cy, rx, ry, w, 1, 0.5) : "");
  const front = shape(path([...body, ...arc(x, cy, rx * 0.96, ry * 0.9, 0, 180, 8).slice(1, -1)]), M.iron, fillP(path(T([[-0.94, 0.2], [-0.7, 0.3], [-0.62, 0.66], [-0.8, 0.78], [-1, 0.5]])), M.ironL, 0.8) + fillP(path(T([[-1.2, 0.72], [-0.5, 0.86], [0.2, 0.7], [0.7, 0.86], [1.2, 0.6], [1.1, 1.3], [-1.1, 1.3]])), E.ink, 0.7) + brush(arc(x, cy + h * 0.13, rx * 1.02, ry, 168, 12, 7), lw * 0.6, M.ironL, 0.7), lw, { rim: o.rim });
  return { back, front, svg: back + front, at: { rim: [x, cy], inside: [x, cy + ry * 0.4], bottom: [x, y] } };
}
export function stove(x, y, w, o = {}) {   // low clay stove, x, y = middle of its foot; three lugs carry the pot at at.top; ember 0..1 in its mouth
  const h = w * 0.62, T = (L) => L.map((p) => [x + p[0] * w, y - p[1] * h, ...p.slice(2)]), lw = lwOf(w, 0.02), e = o.ember ?? 0, body = T([[-0.42, 0, 1], [-0.47, 0.4], [-0.5, 0.86], [-0.5, 1, 1], [-0.36, 1.14], [-0.24, 1, 1], [-0.12, 0.97], [0, 1.0, 1], [0.02, 1.12], [0.2, 1.1], [0.24, 0.98, 1], [0.36, 1.12], [0.5, 1, 1], [0.5, 0.84], [0.47, 0.4], [0.43, 0, 1], [0, -0.05]]), mouth = T([[-0.2, 0.04, 1], [-0.22, 0.4], [-0.1, 0.62], [0.1, 0.62], [0.21, 0.4], [0.2, 0.04, 1]]);
  let ins = fillP(path(T([[0.12, 1.2], [0.24, 0.7], [0.26, 0.3], [0.14, -0.1], [0.6, -0.1], [0.6, 1.2]])), M.jarD, 0.8) + fillP(path(T([[-0.44, 0.8], [-0.34, 0.86], [-0.34, 0.5], [-0.38, 0.2], [-0.42, 0.3]])), M.jarL, 0.6) + fillP(path(T([[-0.3, 0.5], [-0.2, 0.78], [0, 0.88], [0.22, 0.76], [0.3, 0.46], [0.14, 0.7], [-0.12, 0.7]])), E.ink, 0.5) + brush(T([[-0.48, 0.92], [0, 0.86], [0.48, 0.92]]), lw * 0.5, E.ink, 0.6) + brush(T([[0.32, 0.9], [0.36, 0.66], [0.31, 0.5]]), lw * 0.5, E.ink, 0.7);
  const em = e ? [[-0.1, 0.12, 0.07], [0.02, 0.1, 0.08], [0.12, 0.14, 0.05]].map(([a, b, r], i) => fillP(path(T(oval(a, b, r, r * 0.9, i, 0.12, 7))), mix(E.redGlow, E.flame, 0.5), 0.9 * e)).join("") : fillP(path(T([[-0.18, 0.02], [-0.08, 0.14], [0.06, 0.1], [0.18, 0.03]])), M.stoneL, 0.55);
  return { svg: contact(x, y, w * 0.52, w * 0.07, 0.6) + shape(path(body), M.jar, ins, lw, { rim: o.rim }) + shape(path(mouth), E.ink, em, lw * 0.7), at: { top: [x, y - h * 1.02], mouth: [x, y - h * 0.2] } };
}
