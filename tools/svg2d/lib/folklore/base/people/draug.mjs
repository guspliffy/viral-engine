// Movement base: OLA (twelve), LIV (five) and GRANDMA (75) of Wake the dead (draug). P1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import { makeOla, makeLiv, makeGrandma, camAt, putAt, fromScreen, headAt, hhOf, HH } from "./folklore/base/people/draug.mjs";      moves: base/moves.mjs (MOVES) + base/moves-draug.mjs (DR_MOVES)
//   makeOla({ cap: true, vest: true })              shots 1-3, 27-31: both on.  4, 8, 13-26: { cap: false, vest: false }
//   makeLiv({ cap, coat, mittens, feet })           feet "boots" | "sock" (right foot in a grey sock, from 15 on, and 1-3) | "shoe" (Grandma's huge black shoe on the right foot, 26-31)
//                                                   outdoors { feet } (cap, coat, mittens on).  At home (4, 5, 24, 26): { cap: false, coat: false } = heather dress and apron, bare hands; feet: "sock" | "shoe" as in the table
//   makeGrandma({})
//   The same options give the same person back (made once). COLOURS ARE LIVE: they follow DR.mood(..) of the frame, blends too; { mood } is accepted and not needed.  { id } only if one person stands twice in a frame.
//   SIZE: one world hh = Ola's head = HH = 0.259 m. Ola 5.6 hh = 1.45 m, Liv 4.05 hh = 1.05 m, Grandma 5.98 hh = 1.55 m (DP.WHO).  hhOf(metres) -> hh
//   DRAW a move at a place of the plan:  const f = move.at(t), q = DP.at(cam, x, 0, z), r = putAt(f, { x: q.x, y: q.y, m: q.m, yaw });   r.svg, r.at (every contact point of the move on the screen: { x, y, z }), r.px([X, Y, Z] hh) -> [x, y], r.cam, r.heads
//      yaw + = they face screen right.  { tilt: 0.12 } = how far we look down (0.04 for the low cameras of the yard)
//   CLOSE (a head at a given place): camAt(st, [x, y, k], { yaw }) -> camera with this person's HEAD CENTRE at x, y and k px per THEIR head; then scene(f.people, f.solids, cam)   or   putAt(f, { cam })
//   st.face / o.face / o.faceB of a move = { expr, look, blink, talk, tear, chew, porridge, snow, sea, seaFrom, light, rim }: cast/dr2-heads.mjs   or { from, to, u } inside expr
//   Cost at k 200 (px per hh): Ola about 90 KB, Liv 90 KB, Grandma 75 KB; k 130: Ola 75, Liv 80. st.wet 0..1 = Ola's trousers dark from below up to there.
// ===================================================================
import * as DR from "../../../legend-dr2-look.mjs";
import { olaHead, livHead, granHead, OLA_EXPR, LIV_EXPR, GRAN_EXPR, B0 } from "../../cast/dr2-heads.mjs";
import { camera, scene, solved, blob, chainHulls, ellipsoid, hull, legRings, footSvg, skinOfRings, cross } from "../figure.mjs";
import { person, ringsFor, grow, skirtOf, roundCollar, onArm, shawl, shawlArm, ringPts, taperLine, mixc, path, INK, f1, lerp, clamp, add, sub, mul, mv, unit } from "../wardrobe.mjs";
import { shade, shadeLow, folds, hline, vline, scatter, onSleeve, sleeves, feelings, twoPlaits, rollCollar, ribs, buttons, trousers, SHAPES, SKIRTS } from "../garments.mjs";
import { lineW, uid } from "../limbs.mjs";
import { len } from "../../../kit/skeleton.mjs";
import { KATE_PROP, headArt } from "./kate.mjs";
import { GRAN_PROP } from "./dullahan.mjs";
import { braidArt } from "../braid.mjs";
const { M } = DR, P2 = (p) => `${f1(p[0])} ${f1(p[1])}`, polyOf = (L) => `M${L.map(P2).join("L")}Z`;
// a colour that looks into the palette when it is drawn
const live = (f, d, l = f) => ({ get f() { return M[f]; }, get d() { return M[d]; }, get s() { return M[d]; }, get l() { return M[l]; } });
const SK = live("skin", "skinS", "skinL"), JU = live("jump", "jumpD", "jumpL"), VE = live("vest", "vestD", "vestL"), TR = live("trou", "trouD"), BO = live("boot", "bootD", "bootL"), WO = live("wool", "mittD", "white"), CO = live("coat", "coatD", "coatL"), MI = live("mitt", "mittD", "wool"), SO = live("sock", "sockD", "sockL"), DS = live("dress", "dressD", "dressL"), SH = live("shawl", "shawlD", "shawlL"), GO = live("gown", "gownD"), SC = live("scarf", "scarfD");
const dark = (c, u = 0.35) => mixc(c, INK, u);
export const HH = 1.45 / 5.6, hhOf = (m) => m / HH;

// ---------- cameras
export function headAt(st, cam) { let q = null; const P = st.P, keep = P.head; try { P.head = (s, a) => { q = a; return { back: "", front: "", at: {} }; }; headArt(st, cam); } finally { P.head = keep; } return q; }
export function camAt(st, [x, y, k], o = {}) { const c = { yaw: o.yaw ?? 0, tilt: o.tilt ?? 0.08, k: k / (st.P.headSize ?? 1) }, p = camera({ ...c, x: 0, y: 0 }).px(solved(st).J.head); return camera({ ...o, ...c, x: x - p[0], y: y - p[1] }); }
export function putAt(f, o) {   // m = px per metre at the place where they stand (DP.at)
  const cam = o.cam ?? camera({ x: o.x, y: o.y, k: (o.m ?? 0) * HH || o.k, yaw: o.yaw ?? 0, tilt: o.tilt ?? 0.08, lt: o.lt }), r = scene(f.people, f.solids ?? [], cam), at = {}, one = (v) => { const p = cam.px(v); return { x: p[0], y: p[1], z: p[2] }; };
  for (const [n, v] of Object.entries(f.at ?? {})) at[n] = Array.isArray(v?.[0]) ? v.map(one) : Array.isArray(v) ? one(v) : v;
  return { svg: r.svg, notes: r.notes, at, cam, px: (v) => cam.px(v).slice(0, 2), heads: f.people.map((st) => headAt(st, cam)) };
}

// a point of the picture as a point of the move's own floor frame (hh); place = what putAt gets; z = how far in front of their spot (toward where they look) it lies when yaw is about 0, else the depth toward us
export function fromScreen({ x, y, m, k, yaw = 0, tilt = 0.08 }, [px, py], z = 0) { const q = m ? m * HH : k, X = (px - x) / q, Y = (y - py) / q + z * tilt, a = -yaw * Math.PI / 180; return [X * Math.cos(a) + z * Math.sin(a), Y, -X * Math.sin(a) + z * Math.cos(a)]; }

// ---------- the same picture in fewer bytes: outlines lose points that lie on a line (0.12 px), steps are written relative
const near = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = x * x + y * y, u = l ? clamp(((p[0] - a[0]) * x + (p[1] - a[1]) * y) / l) : 0; return Math.hypot(p[0] - a[0] - u * x, p[1] - a[1] - u * y); };
function thin(L, tol) { const n = L.length; if (n < 3) return L; const keep = new Uint8Array(n), Z = [[0, n - 1]]; keep[0] = keep[n - 1] = 1; while (Z.length) { const [a, b] = Z.pop(); let m = tol, i = -1; for (let j = a + 1; j < b; j++) { const d = near(L[j], L[a], L[b]); if (d > m) { m = d; i = j; } } if (i > 0) { keep[i] = 1; Z.push([a, i], [i, b]); } } return L.filter((_, i) => keep[i]); }
const num = (v) => { const t = (Math.round(v * 10) / 10).toString(); return t === "-0" ? "0" : t.replace(/^(-?)0\./, "$1."); };
const slimD = (d, tol) => {
  if (/[^MLCQZmlcqz0-9eE.,\s-]/.test(d)) return d; const T = d.match(/[MLCQZmlcqz]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g); if (!T) return d; let out = "", i = 0, c = "", run = [], x = 0, y = 0, sx = 0, sy = 0, X = 0, Y = 0, ax = 0, ay = 0;   // x y = where the new pen stands (rounded), X Y = the old pen
  const rel = (px, py) => { const a = num(px - x), b = num(py - y); return a + (b[0] === "-" ? "" : " ") + b; }, step = (px, py) => { x += +num(px - x); y += +num(py - y); }, flush = () => { if (run.length > 1) { let q = ""; for (const p of thin(run, tol).slice(1)) { const t = rel(...p); if (t === "0 0") continue; q += (q && t[0] !== "-" ? " " : "") + t; step(...p); } if (q) out += "l" + q; } run = []; };
  while (i < T.length) { if (/[A-Za-z]/.test(T[i]) && T[i].length === 1) { c = T[i++]; if (c === "Z" || c === "z") { flush(); out += "z"; x = sx; y = sy; X = ax; Y = ay; run = [[X, Y]]; continue; } }
    const lo = c >= "a", U = c.toUpperCase(), n = U === "C" ? 3 : U === "Q" ? 2 : 1, B = []; for (let g = 0; g < n; g++, i += 2) B.push([+T[i] + (lo ? X : 0), +T[i + 1] + (lo ? Y : 0)]); const e = B[n - 1], X0 = X, Y0 = Y; X = e[0]; Y = e[1];
    if (U === "M") { flush(); x = Math.round(X * 10) / 10; y = Math.round(Y * 10) / 10; sx = x; sy = y; ax = X; ay = Y; const b = num(y); out += "M" + num(x) + (b[0] === "-" ? "" : " ") + b; run = [[X, Y]]; c = lo ? "l" : "L"; }
    else if (U === "L") run.push(e);
    else if (Math.hypot(X - X0, Y - Y0) < 17 && B.every((p) => Math.hypot(p[0] - X0, p[1] - Y0) < 20)) { const Z = [[X0, Y0], ...B], K = n === 3 ? [1, 3, 3, 1] : [1, 2, 1]; for (const v of X - X0 < 2 && X0 - X < 2 && Math.abs(Y - Y0) < 2 ? [0.5] : [0.2, 0.4, 0.6, 0.8]) run.push([0, 1].map((g) => Z.reduce((a, p, j) => a + p[g] * K[j] * v ** j * (1 - v) ** (n - j), 0))); run.push(e); }
    else { flush(); let q = ""; for (const p of B) { const t = rel(...p); q += (q && t[0] !== "-" ? " " : "") + t; } out += c.toLowerCase() + q; step(...e); run = [[X, Y]]; } }
  flush(); return out; };
// a strip of many four-cornered pieces that share their edges becomes one outline; pieces thinner than a hair go
const joinQuads = (d) => {
  if (/[^MLZ0-9.\s-]/.test(d)) return d; const Q = d.split("Z").map((v) => v.trim()).filter(Boolean).map((v) => { const n = v.match(/-?\d+\.?\d*|-?\.\d+/g).map(Number), P = []; for (let i = 0; i < n.length; i += 2) P.push([n[i], n[i + 1]]); return P; }); if (Q.length < 3) return d;
  const eq = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 0.25, area = (P) => Math.abs(P.reduce((a, p, i) => { const q = P[(i + 1) % P.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2, out = []; let A = null, B = null; const end = () => { if (A) out.push([...A, ...B.slice().reverse()]); A = null; };
  for (const P of Q) { if (P.length !== 4) { end(); out.push(P); continue; } if (A && eq(P[1], A.at(-1)) && eq(P[2], B.at(-1))) { A.push(P[0]); B.push(P[3]); } else if (A && eq(P[0], A.at(-1)) && eq(P[3], B.at(-1))) { A.push(P[1]); B.push(P[2]); } else { end(); const q = Q[Q.indexOf(P) + 1], fwd = q && eq(q[0], P[1]); [A, B] = fwd || !q ? [[P[0], P[1]], [P[3], P[2]]] : [[P[1], P[0]], [P[2], P[3]]]; } }
  end(); return out.filter((P) => area(P) > 0.6).map((P) => `M${P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z`).join(""); };
const count = (svg) => { const m = new Map(); for (const [, q] of svg.matchAll(/ d="([^"]{52,})"/g)) m.set(q, (m.get(q) ?? 0) + 1); return m; };
export function slim(svg, tol = 0.12) {
  if (typeof svg !== "string" || !svg) return svg; let s = svg.replace(/<path ([^>]*?)d="([^"]*)"([^>]*)>/g, (_, a, d, b) => { const o = slimD(/stroke/.test(a + b) || !/fill/.test(a + b) ? d : joinQuads(d), tol); return o ? `<path ${a}d="${o}"${b}>` : ""; });
  // shapes that follow each other in the same thin tint (ribs, strands: they never overlap) become one shape
  s = s.replace(/(?:<path d="[^"]*" fill="#[0-9a-f]{3,6}"(?: opacity="[^"]*")\/>){2,}/gi, (run) => { let o = "", d = "", c = ""; for (const [, D, C] of run.matchAll(/<path d="([^"]*)" fill="([^/]*)"\/>/g)) { if (C !== c || !/^M/.test(D)) { if (d) o += `<path d="${d}" fill="${c}"/>`; d = ""; c = C; } d += D; } return o + `<path d="${d}" fill="${c}"/>`; });
  const id = new Map(); let defs = ""; for (const [q, c] of count(s)) if (c > 1) { const i = uid("q"); id.set(q, i); defs += `<path id="${i}" d="${q}"/>`; }   // the same outline twice: written once
  if (defs) s = `<defs>${defs}</defs>` + s.replace(/<path ([^>]*?)d="([^"]{52,})"([^>]*)>/g, (t, a, d, b) => (id.has(d) ? `<use ${a}href="#${id.get(d)}"${b}>` : t)); return s;
}
const lean = (P) => { const f = P.draw; P.draw = (st, cam) => { const r = f(st, cam), t = clamp(cam.k / 400, 0.05, 0.5); for (const q in r) if (typeof r[q] === "string") r[q] = slim(r[q], t); return r; }; return P; };
const MADE = new Map(), once = (who, o, fn) => { const k = who + JSON.stringify({ ...o, mood: undefined }); if (!MADE.has(k)) MADE.set(k, fn()); return MADE.get(k); };

// ---------- small parts
const wool = (q, X, f, i0, i1, n, r = 0.05) => { let d = "", c = ""; for (let j = 0; j < n; j++) { const v = (j + 0.5) / n, i = lerp(i0, i1, v), g = (typeof f === "function" ? f(v) : f) + ((j % 2) - 0.5) * 3; if (X.seen(g, i) < 0.05 || X.folded(g, i, 0.8)) continue; const p = X.pt(g, i), z = r * q.k * (0.85 + 0.3 * ((j * 7) % 5) / 5), w = Math.max(0.5, X.seen(g, i)); d += "M" + Array.from({ length: 9 }, (_, a) => `${f1(p[0] + Math.cos(a * 0.698) * z * w)} ${f1(p[1] + Math.sin(a * 0.698) * z)}`).join("L") + "Z"; c += `M${f1(p[0] - z * 0.5 * w)} ${f1(p[1] + z * 0.1)}q${f1(z * 0.5 * w)} ${f1(-z * 0.7)} ${f1(z * w * 0.9)} ${f1(z * 0.15)}`; } return d ? `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(q.w * 1.1)}"/><path d="${d}" fill="${M.wool}"/><path d="${c}" fill="none" stroke="${M.mittD}" stroke-width="${f1(q.w * 0.5)}" stroke-linecap="round"/>` : ""; };
const cuffWool = (at0 = 1.93) => (A, q) => { const E = [-0.8, -0.3, 0.25, 0.8].map((v) => A(at0, v)); if (!E.every(Boolean)) return ""; const r = 0.062 * q.k; let s = ""; for (const e of E) s += `<circle cx="${f1(e.p[0])}" cy="${f1(e.p[1])}" r="${f1(r + lineW(q.k) * 0.6)}" fill="${INK}"/>`; for (const e of E) s += `<circle cx="${f1(e.p[0])}" cy="${f1(e.p[1])}" r="${f1(r)}" fill="${M.wool}"/>`; return s; };
const stitchRow = (q, X, i, col, n = 54, w = 0.011) => { let d = ""; for (let j = 0; j < n; j++) { const f = -180 + 360 * j / n; if (X.seen(f, i) < 0.12 || X.folded(f, i)) continue; d += `M${P2(X.pt(f, i))}L${P2(X.pt(f + 200 / n, i))}`; } return d ? `<path d="${d}" stroke="${col}" stroke-width="${f1(w * q.k)}" stroke-linecap="round" fill="none"/>` : ""; };
const zig = (q, X, i, a, n, col, w = 0.016) => { let d = "", on = false; for (let j = 0; j <= n * 2; j++) { const f = -180 + 180 * j / n, y = i + (j % 2 ? a : -a); if (X.seen(f, i) < 0.1 || X.folded(f, i)) { on = false; continue; } d += `${on ? "L" : "M"}${P2(X.pt(f, y))}`; on = true; } return d ? `<path d="${d}" stroke="${col}" stroke-width="${f1(w * q.k)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` : ""; };
// a shoe or boot drawn from the foot's own joints; o = { long, wide, high, shaft (0..1 of the shin), curl }
function boot(st, S, cam, c, o = {}) {
  const { J } = solved(st), F = st.P.foot, z = o.big ?? 1, he = J["heel" + S], ba = J["ball" + S], to = J["toe" + S], an = J["ankle" + S], kn = J["knee" + S], f = unit(sub(ba, he)), up = unit(sub(kn, an)), x = unit(cross([0, 1, 0], f)), h = F.h * z, w = F.w * z, sole = unit(cross(f, x)), k = cam.k, lw = lineW(k);
  const nU = sole[1] < 0 ? mul(sole, -1) : sole, egg = (p, a, b, q) => ellipsoid(add(p, mul(nU, q)), mul(x, a), mul(f, b), mul(nU, q), cam), d3 = (p, r) => { const q = cam.px(p); return Array.from({ length: 18 }, (_, i) => [q[0] + Math.cos(i * Math.PI / 9) * r * k, q[1] + Math.sin(i * Math.PI / 9) * r * k]); };
  const B = add(he, mul(f, w * 0.7 - (o.slip ?? 0))), T = add(to, mul(f, (o.long ?? 0) - w * 0.7)), E = [egg(B, w * 0.92, w * 0.95, h * 0.52), egg(add(ba, mul(f, -w * 0.3)), w * 1.08, w * 1.1, h * 0.46), egg(T, w * 0.95, w * 1.0, h * 0.4)], top = add(an, mul(sub(kn, an), o.shaft ?? 0.3)), sh = [d3(add(an, mul(f, -0.01)), F.ankle * z), d3(top, F.shaft * z)];
  const H = (P) => polyOf(hull(P)), D = [...chainHulls(E), H([...E[0], ...sh[0]]), H([...E[1].map((p, i) => [0, 1].map((q) => lerp(p[q], E[0][i][q], 0.4))), ...sh[0]]), H([...sh[0], ...sh[1]])];
  if (o.curl) { const c0 = add(T, add(mul(f, w * 0.7), mul(nU, h * 0.45))), c1 = add(c0, add(mul(f, w * 0.75), mul(nU, h * 0.28))), c2 = add(c1, add(mul(f, w * 0.12), mul(nU, h * 0.62))); D.push(H([...d3(c0, h * 0.4), ...d3(c1, h * 0.24)]), H([...d3(c1, h * 0.24), ...d3(c2, h * 0.13)])); }
  let ins = `<path d="${chainHulls(E.map((e) => e)).join("")}" fill="${dark(c.d, 0.5)}" transform="translate(0 ${f1(h * 0.74 * k)})"/>`; const pt = (p) => cam.px(p).slice(0, 2);
  if (o.laces) for (const v of [0.25, 0.5, 0.75]) { const p = add(ba, add(mul(sub(an, ba), v), mul(nU, h * (0.95 - 0.25 * v)))), a = pt(add(p, mul(x, w * 0.5))), b = pt(add(p, mul(x, -w * 0.5))); ins += taperLine([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.02 * k], b], lw * 0.7, { a: 0, b: 0, col: o.laces }); }
  if (o.seam !== false) { const a = pt(add(ba, add(mul(x, w), mul(nU, h * 0.3)))), b = pt(add(ba, add(mul(f, -w * 0.2), mul(nU, h * 0.95)))), e = pt(add(ba, add(mul(x, -w), mul(nU, h * 0.3)))); ins += taperLine([a, b, e], lw * 0.5, { col: dark(c.d, 0.3) }) + (c.l ? taperLine([pt(add(T, add(mul(x, -w * 0.3), mul(nU, h * 0.72)))), pt(add(ba, mul(nU, h * 0.86)))], 0.03 * k, { a: 0.5, b: 0.5, col: c.l, op: 0.6 }) : ""); }
  if (o.ribs) { const ax = unit(sub(top, an)); for (const v of [0.35, 0.6, 0.85]) { const p = add(an, mul(sub(top, an), v)), a = pt(add(p, mul(x, F.shaft))), b = pt(add(p, mul(x, -F.shaft))), m = pt(add(p, add(mul(f, F.shaft * 0.9), mul(ax, -0.02)))); ins += taperLine([a, m, b], lw * 0.55, { a: 0, b: 0, col: c.d }); } ins += taperLine([pt(add(he, mul(nU, h * 0.9))), pt(add(ba, mul(nU, h * 0.95))), pt(add(T, mul(nU, h * 0.7)))], lw * 0.5, { col: c.d }); }
  let s = blob(D, c, cam, ins, { sh: 0.035 });
  if (o.top) { const a = add(top, mul(up, F.shaft * 0.55)), n = [-0.8, -0.27, 0.27, 0.8].map((v) => cam.px(add(a, mul(unit(mv(solved(st).M, [1, 0, 0])), v * F.shaft)))), y = cam.px(a), dx = Math.max(0.07 * k, Math.abs(n[3][0] - n[0][0]) / 2), r = 0.058 * k, P = [-1, -0.36, 0.36, 1].map((v) => [y[0] + v * dx, y[1]]); s += P.map((p) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r + lw * 0.8)}" fill="${INK}"/>`).join("") + P.map((p, i) => `<circle cx="${f1(p[0])}" cy="${f1(p[1] + (i % 2) * 0.01 * k)}" r="${f1(r)}" fill="${o.top}"/>`).join(""); }
  return s;
}

// wet up to there: the cloth goes dark from below, with an uneven edge
const wetCloth = (G, u, w) => { const n = G.n, i0 = n * (1 - 0.98 * u); const d = G.strip(-180, 180, Math.min(i0 + n * 0.04, n * 0.97), n * 0.995, 2); return d ? `<path d="${d}" fill="${dark(M.trouD, 0.45)}" opacity=".62"/>` + hline(G, Math.min(i0 + n * 0.04, n * 0.97), dark(M.trouD, 0.6), w * 0.8) : ""; };

// ---------- OLA
const OLA_PROP = { H: 5.6, hip: 2.66, knee: 1.45, ankle: 0.22, shoulder: 4.19, neck: 4.42, head: 5.1, sw: 0.385, hw: 0.185, ua: 0.84, fa: 0.75, hand: 0.5, foot: 0.58, hunch: 0 };
const dots = (q, X, n) => scatter(X, q.k, { rows: 8, cols: 15, r: 0.026, i0: n * 0.13, i1: n * 0.93 }, "dot", M.dot);
const knitRows = (q, X, n, col, m = 5) => { let s = ""; for (let i = 1; i < m; i++) s += stitchRow(q, X, n * i / m + 0.2, col, 58, 0.008); return `<g opacity=".45">${s}</g>`; };
const jumper = (q) => shade(q.S, q.n, M.jumpD, 0.6) + knitRows(q, q.S, q.n, M.jumpL) + dots(q, q.S, q.n) + ribs(q, q.S, 0, q.n * 0.085, dark(M.jumpD, 0.2), 28) + hline(q.S, q.n * 0.09, dark(M.jumpD, 0.3), q.w * 0.6);
function vestArt(q) {   // sheepskin: the leather side out, the wool comes out at every edge; open in front over the jumper
  const { S, n, w, k } = q, e = (v) => lerp(21, 33, v ** 1.5), d = S.patch((v) => -e(v), (v) => e(v), 0, n, 14); let s = shade(S, n, M.vestD, 0.55), id = uid("v");
  for (const [f, a, b] of [[-54, 0.45, 0.8], [58, 0.5, 0.82], [146, 0.5, 0.86], [-148, 0.46, 0.84], [-60, 0.1, 0.3]]) s += vline(S, (v) => f + 6 * v, n * a, n * b, M.vestL, w * 2.2, { a: 0.5, b: 0.5 });
  for (const [f, a, b, z] of [[-118, 0.05, 0.7, 6], [122, 0.05, 0.62, -8], [160, 0.1, 0.5, 5], [-158, 0.12, 0.66, -5], [-64, 0.08, 0.4, 7], [66, 0.1, 0.46, -7]]) s += vline(S, (v) => f + z * v, n * a, n * b, M.vestD, w * 1.1, { a: 0.2, b: 0.8 });
  s += vline(S, 180, n * 0.06, n * 0.96, dark(M.vestD, 0.2), w * 0.6) + [[0.24, 0.3], [0.46, 0.52]].map(([a]) => S.seen(180, n * a) > 0.3 ? [0, 0.06, 0.12].map((z) => { const p = S.pt(176, n * (a + z)), r = S.pt(184, n * (a + z + 0.03)); return taperLine([p, r], w * 0.6, { a: 0, b: 0, col: M.wool }); }).join("") : "").join("");
  for (const g of [-1, 1]) { const p0 = S.patch((v) => (g < 0 ? -72 : 44), (v) => (g < 0 ? -44 : 72), n * 0.12, n * 0.38, 4); if (p0) s += `<path d="${p0}" fill="${M.vestD}" opacity=".25"/><path d="${p0}" fill="none" stroke="${dark(M.vestD, 0.2)}" stroke-width="${f1(w * 0.55)}" stroke-dasharray="${f1(0.045 * k)} ${f1(0.03 * k)}"/>`; }   // two pockets, sewn by hand
  if (d) { s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${M.jump}"/><path d="${S.patch((v) => -e(v), (v) => -e(v) * 0.5, 0, n, 14)}" fill="${M.jumpD}" opacity=".7"/>` + knitRows(q, S, n, M.jumpL) + dots(q, S, n) + ribs(q, S, 0, n * 0.085, dark(M.jumpD, 0.2), 28) + `</g>`; }
  return s;
}
const vestWool = (q) => { const { S, n } = q, e = (v) => lerp(21, 33, v ** 1.5) + 4; return wool(q, S, (v) => -e(v), 0.4, n * 0.93, 13, 0.052) + wool(q, S, (v) => e(v), 0.4, n * 0.93, 13, 0.052) + hemWool(q); };
const hemWool = (q) => { const { S } = q; let s = "", F = []; for (let f = -180; f < 180; f += 15) if (Math.abs(f) > 24 && S.seen(f, 0.2) > 0.05) F.push(f); const m = S.at(0).mid; F = F.sort((a, b) => S.seen(a, 0) - S.seen(b, 0)); void m; for (const pass of [0, 1]) for (const f of F) { const p = S.pt(f, 0.25), z = 0.056 * q.k * (0.9 + 0.2 * (((f + 180) / 15) % 3) / 2), w = Math.max(0.55, S.seen(f, 0)); s += pass ? `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(z * w)}" ry="${f1(z)}" fill="${M.wool}"/>` : `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(z * w + q.w * 0.8)}" ry="${f1(z + q.w * 0.8)}" fill="${INK}"/>`; } return s; };
const sleeveDots = [[0.18, -0.4], [0.18, 0.35], [0.38, 0], [0.38, 0.7], [0.38, -0.7], [0.58, -0.4], [0.58, 0.4], [0.78, 0], [0.78, 0.7], [0.78, -0.7], [1.08, -0.4], [1.08, 0.4], [1.28, 0], [1.28, 0.75], [1.28, -0.75], [1.48, -0.4], [1.48, 0.4], [1.68, 0]];
const armHole = (q) => { if (q.fore) return ""; const A = onArm(q), E = [-1.5, 1.5].map((v) => A(0, v)), F = [1.5, -1.5].map((v) => A(0.09, v)); if (![...E, ...F].every(Boolean)) return ""; const k = q.k, d0 = E[0].dir, b = (e) => [e.p[0] - Math.cos(d0) * 0.3 * k, e.p[1] - Math.sin(d0) * 0.3 * k], L = [-1, -0.62, -0.22, 0.2, 0.6, 1].map((v) => A(0.1, v)), r = 0.05 * k, C = (z, c) => L.map((e) => `<circle cx="${f1(e.p[0])}" cy="${f1(e.p[1])}" r="${f1(z)}" fill="${c}"/>`).join(""); return `<path d="${polyOf([b(E[0]), E[0].p, F[1].p, F[0].p, E[1].p, b(E[1])])}" fill="${M.vest}"/>` + C(r + lineW(k) * 0.6, INK) + C(r, M.wool); };   // the arm hole of the vest with its wool
const cuffRibs = (q, c) => { const A = onArm(q); let s = ""; for (const v of [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]) { const a = A(1.83, v), b = A(1.99, v); if (a && b) s += taperLine([a.p, b.p], lineW(q.k) * 0.5, { a: 0, b: 0, col: c }); } return s; };
export const makeOla = (o = {}) => once("ola", o, () => {
  const cap = o.cap !== false, vest = o.vest !== false, id = o.id ?? "ola", prop = { ...OLA_PROP };
  return lean(person({
    id, kind: "child", prop, handLen: 0.47, headSize: 1, skin: SK, hangOut: 0.23, neckR: 0.135, draug: "ola", wear: { cap, vest },
    rings: ringsFor(prop, [[-0.02, 0.4, 0.32], [0.14, 0.405, 0.325], [0.34, 0.41, 0.32], [0.6, 0.435, 0.325, 0.01], [0.84, 0.475, 0.325, 0.01], [1, 0.475, 0.29], [1.11, 0.405, 0.225, -0.01], [1.19, 0.275, 0.185, -0.01], [1.24, 0.185, 0.165]], { w: vest ? 1.05 : 1, n: 16 }),
    faces: feelings(B0, OLA_EXPR, "calm", { fear: [OLA_EXPR.worried, OLA_EXPR.lookBack], relief: [{ open: 0.8 }, OLA_EXPR.relief] }),
    top: vest ? { c: VE, marks: vestArt, over: vestWool } : { c: JU, marks: jumper },
    collar: (q) => ({ front: rollCollar(q, JU, { h: 0.15 }) }),
    arm: { widths: [0.178, 0.172, 0.148, 0.128], cloth: () => JU, cuff: 0.11, ...sleeves((q) => onSleeve(sleeveDots, "dot", 0.026, M.dot)(q) + cuffRibs(q, dark(M.jumpD, 0.2)) + (vest ? armHole(q) : "")) },
    leg: trousers(prop, { up: 0.26, w: 0.42, d: 0.31, r: [0.225, 0.178, 0.135], hem: 0.86 }), legC: TR,
    legMarks: ({ G, w, a, st }) => { const sd = a === "L" ? 1 : -1; let s = ""; for (const [f, u0, u1] of [[sd * 80, 0.1, 0.95], [-30, 0.52, 0.64], [24, 0.5, 0.6], [-40, 0.8, 0.96], [30, 0.78, 0.95], [150, 0.3, 0.6]]) s += vline(G, (v) => f + 14 * v, G.n * u0, G.n * u1, dark(M.trouD, 0.15), w * 0.8, { a: 0.4, b: 0.6 }); const p = a === "R" ? G.patch(-34, 26, G.n * 0.55, G.n * 0.68, 4, 6) : ""; return s + (p ? `<path d="${p}" fill="${mixc(M.trou, M.vest, 0.35)}" stroke="${dark(M.trouD, 0.4)}" stroke-width="${f1(w * 0.7)}" stroke-dasharray="${f1(w * 1.6)} ${f1(w * 1.1)}"/>` : "") + (st?.wet > 0.01 ? wetCloth(G, st.wet, w) : ""); },
    foot: { w: 0.135, h: 0.19, ankle: 0.115, shaft: 0.135, up: 0.3, sole: null, col: () => BO }, footLess: true,
    legOver: ({ st, cam, a }) => boot(st, a, cam, BO, { curl: true, shaft: 0.32, laces: M.vest, top: M.capO }),
    head: (st, a) => olaHead({ ...a, cap, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 2, owner: "draug-ola" }),
  }));
});

// ---------- LIV
const LIV_PROP = { H: 4.054, hip: 1.66, knee: 0.9, ankle: 0.15, shoulder: 2.87, neck: 3.07, head: 3.647, sw: 0.285, hw: 0.145, ua: 0.6, fa: 0.54, hand: 0.36, foot: 0.4, hunch: 0 };
const coatFront = (X, i0, i1, q, btn) => { let s = vline(X, 4, i0, i1, INK, q.w * 0.75) + vline(X, 8.5, i0, i1, M.coatD, q.w * 0.6); for (const i of btn) { if (X.seen(-3, i) < 0.2 || X.folded(-3, i)) continue; const a = X.pt(-11, i), b = X.pt(13, i), c = X.pt(1, i); s += taperLine([a, [c[0], c[1] + 0.01 * q.k], b], 0.032 * q.k + q.w * 0.6, { a: 0, b: 0 }) + taperLine([a, [c[0], c[1] + 0.01 * q.k], b], 0.03 * q.k, { a: 0, b: 0, col: M.cord }) + `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(0.042 * q.k * Math.max(0.4, X.seen(1, i)))}" ry="${f1(0.03 * q.k)}" fill="${M.trou}" stroke="${INK}" stroke-width="${f1(q.w * 0.5)}"/>`; } return s; };   // wooden toggles in cord loops
const coatTop = (q) => shade(q.S, q.n, M.coatD, 0.55) + [[-50, 0.4, 0.84], [-38, 0.55, 0.8], [140, 0.45, 0.86], [154, 0.5, 0.8], [-150, 0.45, 0.82]].map(([f, a, b]) => vline(q.S, (v) => f + 7 * v, q.n * a, q.n * b, M.coatL, q.w * 1.7, { a: 0.5, b: 0.5 })).join("") + vline(q.S, 180, 0, q.n * 0.9, dark(M.coatD, 0.2), q.w * 0.6) + coatFront(q.S, 0, q.n - 0.4, q, [q.n * 0.32, q.n * 0.68]);
const coatHem = (q, X, m, u = 0.86) => { const D = X.strip(-180, 180, m * u, m * 0.965, 3); return `<path d="${D}" fill="${M.coatD}"/>` + zig(q, X, m * ((u + 0.965) / 2), m * 0.032, 13, M.cord, 0.022) + hline(X, m * u, INK, q.w * 0.5) + stitchRow(q, X, m * (u - 0.03), M.coatL, 50, 0.012); };
const coatSkirt = (q) => shadeLow(q.Q, q.m, M.coatD, 0.45) + folds(q.Q, q.m, M.coatD, [-160, -132, -104, 104, 132, 160, 72, -74, 42, -44], 0.75, 0.05) + folds(q.Q, q.m, M.coatL, [-146, -118, 118, 146, 86, -88, 26, -28], 0.4, 0.12) + coatFront(q.Q, 0, q.m * 0.97, q, [q.m * 0.16, q.m * 0.5]) + coatHem(q, q.Q, q.m);
const dressTop = (q) => shade(q.S, q.n, M.dressD, 0.5) + stitchRow(q, q.S, q.n * 0.42, M.dressL, 40, 0.014) + scatter(q.S, q.k, { rows: 5, cols: 13, r: 0.022, i0: q.n * 0.2, i1: q.n * 0.86 }, "spark", M.dressL);
const apronArt = (q) => { const { Q, m, w } = q, D = Q.strip(-62, 62, 0, m * 0.82, 10); if (!D) return ""; const id = uid("p"); return `<path d="${D}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 1.5)}" stroke-linejoin="round"/><path d="${D}" fill="${M.mitt}"/><clipPath id="${id}"><path d="${D}"/></clipPath><g clip-path="url(#${id})">` + folds(Q, m, M.mittD, [-46, -20, 8, 34, 52], 0.5, 0.04) + zig(q, Q, m * 0.72, m * 0.025, 14, M.coatD === "" ? "" : M.shawl, 0.02) + stitchRow(q, Q, m * 0.66, M.shawl, 60, 0.012) + `</g>`; };
const dressSkirt = (q) => shadeLow(q.Q, q.m, M.dressD, 0.4) + folds(q.Q, q.m, M.dressD, [-160, -132, -104, 104, 132, 160, 72, -74], 0.7, 0.05) + scatter(q.Q, q.k, { rows: 6, cols: 15, r: 0.022, i0: q.m * 0.1, i1: q.m * 0.86 }, "spark", M.dressL) + hline(q.Q, q.m * 0.92, dark(M.dressD, 0.1), q.w * 0.6) + apronArt(q);
const livFoot = (feet, coat) => ({ st, cam, a }) => a === "R" && feet !== "boots" ? boot(st, a, cam, SO, { shaft: 0.5, ribs: true, seam: false, big: 0.88 }) + (feet === "shoe" ? boot(st, a, cam, SC, { big: 1.5, long: 0.17, slip: 0.07, shaft: 0.06, laces: M.capO }) : "") : boot(st, a, cam, BO, { shaft: 0.42, laces: M.cord, top: M.wool });
export const makeLiv = (o = {}) => once("liv", o, () => {
  const coat = o.coat !== false, cap = o.cap !== false, mitt = o.mittens ?? coat, feet = o.feet ?? "boots", id = o.id ?? "liv", prop = { ...LIV_PROP }, z = 0.79, C1 = coat ? CO : DS;
  const shape = [[0.36, 0.43, 0.345], [0.46, 0.43, 0.335], [0.66, 0.445, 0.33, 0.01], [0.86, 0.47, 0.325, 0.01], [1, 0.465, 0.285], [1.116, 0.4, 0.22, -0.01], [1.196, 0.27, 0.18, -0.01], [1.246, 0.18, 0.16]].map(([u, w, d, f]) => [u, w * z * (coat ? 1.05 : 0.95), d * z * (coat ? 1.05 : 0.95), f ?? 0]);
  const plaitC = () => ({ f: M.hairV, d: M.hairVS, l: M.hairVL, tie: coat ? { f: M.cord, d: M.mittD, l: M.white } : { f: M.shawl, d: M.shawlD, l: M.shawlL } });
  const spec = {
    id, kind: "child", braid: true, prop, handLen: mitt ? 0.36 : 0.345, headSize: 0.811, skin: SK, hangOut: 0.19, neckR: 0.095, rings: ringsFor(prop, shape, { n: 15 }), waist: prop.hip + 0.36, skirtLen: coat ? 1.2 : 1.42, onePiece: true, draug: "liv", wear: { cap, coat, mitt, feet },
    hang: twoPlaits({ len: 0.86, r: 0.082, x: 0.37, y: -0.3 }).map((h, i) => ({ ...h, back: [(i ? 1 : -1) * 0.3, -0.3, -0.18], backPhi: (i ? 1 : -1) * 140 })), hair: (st, cam, i) => braidArt(st, cam, plaitC(), i),
    faces: feelings(B0, LIV_EXPR, "calm", { fear: [LIV_EXPR.back, LIV_EXPR.fright], relief: [{ open: 0.8 }, LIV_EXPR.polite] }),
    top: { c: C1, marks: coat ? coatTop : dressTop },
    skirt: { rings: skirtOf((coat ? [[0, 0.43, 0.35], [0.22, 0.475, 0.4], [0.5, 0.535, 0.465], [0.78, 0.59, 0.525], [1, 0.63, 0.57]] : [[0, 0.38, 0.31], [0.18, 0.45, 0.385], [0.45, 0.52, 0.455], [0.75, 0.58, 0.52], [1, 0.62, 0.56]]).map(([s, w, d]) => [s, w * z, d * z])), c: C1, marks: coat ? coatSkirt : dressSkirt },
    seamArt: (q, X) => shadeLow(X, X.n, C1.d, 0.45) + (coat ? coatFront(X, 0, X.n, q, []) : ""),
    collar: (q) => ({ front: coat ? woolCollar(q) : roundCollar(q, WO, { y: -0.02, h: 0.02 }) }),
    arm: { widths: coat ? [0.15, 0.15, 0.135, 0.13] : [0.135, 0.135, 0.115, 0.095], cloth: () => C1, cuff: coat ? 0 : 0.07, ...sleeves((q) => { const A = onArm(q); let s = ""; if (coat) { for (const [a, v] of [[0.6, -0.3], [1.35, 0.35]]) { const e = A(a, v), f = A(a + 0.18, v * 1.4); if (e && f) s += taperLine([e.p, f.p], lineW(q.k) * 0.8, { col: M.coatD }); } s += cuffWool()(A, q); } else s += onSleeve([[0.3, 0], [0.6, 0.4], [0.6, -0.4], [0.9, 0], [1.2, 0.4], [1.2, -0.4], [1.5, 0]], "spark", 0.022, M.dressL)(q); return s; }) },
    bareLegs: true, leg: { top: { h: prop.hip + 0.05, w: 0.24, d: 0.17 }, r: [0.13, 0.108, 0.088], hem: 0.9 }, legC: SO,
    foot: { w: 0.108, h: 0.15, ankle: 0.088, shaft: 0.1, up: 0.3, col: () => (feet === "boots" ? BO : SO) },
    legOver: livFoot(feet, coat),
    head: (st, a) => livHead({ ...a, cap, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 1, owner: "draug-liv" }),
  };
  const P = person(spec); if (mitt) P.skin = () => MI; lean(P);
  // riding on somebody's back: the coat is pushed up, her legs are things of their own (thigh, shin) that lie before or behind him by their real depth
  P.ride = () => { const R = ringsFor(prop, [[-0.2, 0.2, 0.17, -0.02], [-0.1, 0.33, 0.27, -0.03], [0.08, 0.375, 0.32, -0.03], [0.24, 0.365, 0.305, -0.01], ...shape.slice(1)], { n: 19 }); const q = person({ ...spec, rings: R, skirt: undefined, onePiece: false, leg: undefined, legOver: undefined, top: { c: C1, marks: (z2) => coatTop({ ...z2 }) + folds(z2.S, z2.n * 0.34, M.coatD, [-160, -128, 128, 160, 90, -92], 0.7, 0.02) } }); q.skin = P.skin; q.leg = spec.leg; q.lowerSets = () => []; const dr = q.draw; q.draw = (st, cam) => { const L = q.leg; q.leg = undefined; try { const r = dr(st, cam); return { ...r, lower: "", lowerRings: undefined, lowerSets: undefined }; } finally { q.leg = L; } }; q.legParts = (st) => legParts(st, spec, C1, livFoot(feet, coat)); q.elbowCap = (st, S, over) => ({ id: `livElbow${S}`, z: (cam) => Math.max(cam.z(solved(st).J["elbow" + S]) - 0.12, over(cam) + 1e-3), sign: () => 0, inside: () => 0, blocks: [], svg: (cam) => { const p = solved(st).J, f = cam.z(mv(solved(st).M, [0, 0, 1])) - cam.z([0, 0, 0]); if (f < 0.3 || (S === "L" ? 1 : -1) * (cam.z(mv(solved(st).M, [1, 0, 0])) - cam.z([0, 0, 0])) > 0.2) return ""; const c = cam.px(p["elbow" + S]), r = 0.135 * cam.k; return blob([polyOf(Array.from({ length: 20 }, (_, i) => [c[0] + Math.cos(i * Math.PI / 10) * r, c[1] + Math.sin(i * Math.PI / 10) * r]))], C1, cam, "", { sh: 0.03 }); } }); q.full = P; return lean(q); };
  return P;
});
const woolCollar = (q) => { const { T, n, s, cam, w, k } = q, R = [[-0.1, 1.5], [0.02, 1.52], [0.1, 1.3]].map(([y, z]) => ({ c: add(T[n].c, mv(s.Ru, [0, y, 0.01])), a: mul(T[n].a, z), b: mul(T[n].b, z) })), X = skinOfRings(R, cam), D = chainHulls(R.map((r) => ringPts(r, cam))), m = X.at(1).mid; for (let j = -5; j <= 5; j++) { const p = X.pt(m + j * 17, 0.35 + 0.3 * (j & 1)), r = 0.055 * k; D.push("M" + Array.from({ length: 12 }, (_, i) => `${f1(p[0] + Math.cos(i * 0.5236) * r)} ${f1(p[1] + Math.sin(i * 0.5236) * r)}`).join("L") + "Z"); }
  let c = ""; for (let j = -4; j <= 4; j++) { const p = X.pt(m + j * 19, 0.7 + 0.5 * (j & 1)), z = 0.03 * k; c += `M${f1(p[0] - z)} ${f1(p[1])}q${f1(z)} ${f1(-z)} ${f1(z * 1.8)} ${f1(z * 0.3)}`; } return blob(D, WO, cam, `<path d="${c}" fill="none" stroke="${M.mittD}" stroke-width="${f1(w * 0.5)}" stroke-linecap="round"/>`, { sh: 0.03, w: w * 0.85 }); };
// her legs round his waist: four solids for scene()
function legParts(st, spec, cloth, footArt) {
  const out = []; for (const S of ["L", "R"]) {
    const sd = S === "L" ? 1 : -1, J = () => solved(st).J, L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), ax = () => unit(mv(solved(st).Rl, [1, 0, 0]));
    const tube = (P0, r) => P0.map((c, i) => { const t = unit(sub(P0[Math.min(P0.length - 1, i + 1)], P0[Math.max(0, i - 1)])), x0 = ax(); let f = cross(t, x0); f = len(f) < 1e-3 ? [0, 1, 0] : unit(f); const x = unit(cross(f, t)); return { c, a: mul(x, r[i][0]), b: mul(f, r[i][1]) }; });
    const thigh = () => { const j = J(), h = add(j["hip" + S], mv(solved(st).Rl, [-sd * 0.02, 0.02, 0])), k0 = j["knee" + S], e = add(k0, mul(unit(sub(k0, h)), 0.05)); return tube([0, 0.25, 0.5, 0.75, 1].map((u) => L3(h, e, u)), [[0.21, 0.23], [0.215, 0.235], [0.205, 0.225], [0.2, 0.21], [0.195, 0.2]]); };
    const shin = () => { const j = J(), a = j["knee" + S], b = j["ankle" + S]; return tube([0, 0.3, 0.6, 0.92].map((u) => L3(a, b, u)), [[0.112, 0.115], [0.108, 0.11], [0.1, 0.1], [0.09, 0.09]]); };
    const sol = (id, R, svg, dz = 0) => ({ id, rings: null, z: (cam) => { const q = R(); return q.reduce((a, r) => a + cam.z(r.c), 0) / q.length + dz; }, svg, get rings_() { return R(); } });
    const mk = (id, R, svg) => { const s = sol(id, R, svg), rr = R(); return { id, z: (cam) => { const c = R()[0].c, dz = (v) => cam.z(add(c, v)) - cam.z(c), f = dz(mv(solved(st).M, [0, 0, 1])); const l = dz(mul(ax(), sd)); return s.z(cam) + 0.9 * l + (id.includes("Shin") && f > 0 ? 0.45 * f * f * clamp(1 + 1.6 * l) : id.includes("Shin") ? 0.3 * f : 0); }, svg: (cam) => slim(svg(cam), clamp(cam.k / 400, 0.05, 0.5)), rings: rr, gap: 0.14 }; };
    out.push(mk(`livThigh${S}`, thigh, (cam) => { const R = thigh(), X = skinOfRings(R, cam), k = cam.k, w = lineW(k), q = { k, w }; return blob(chainHulls(R.map((r) => ringPts(r, cam))), cloth, cam, X.patch(60, 130, 0, X.n, 4) ? `<path d="${X.strip(60, 130, 0, X.n, 4)}" fill="${cloth.d}" opacity=".45"/>` + folds(X, X.n, cloth.d, [-30, 20, -80, 160], 0.6, 0.02) + (cloth === CO ? `<path d="${X.strip(-180, 180, X.n * 0.76, X.n * 0.95, 2)}" fill="${M.coatD}"/>` + zig(q, X, X.n * 0.855, X.n * 0.045, 6, M.cord, 0.02) + hline(X, X.n * 0.75, INK, w * 0.5) : "") : ""); }));
    out.push(mk(`livShin${S}`, shin, (cam) => { const R = shin(), kn = J()["knee" + S], c = cam.px(kn), ok = cam.k * 0.165, w = lineW(cam.k); return blob(chainHulls(R.map((r) => ringPts(r, cam))), SO, cam, "") + footArt({ st, cam, a: S }) + blob([polyOf(hull([[c, ok], [cam.px(L3(kn, J()["hip" + S], 0.34)), ok * 1.12]].flatMap(([q, r]) => Array.from({ length: 18 }, (_, i) => [q[0] + Math.cos(i * Math.PI / 9) * r, q[1] + Math.sin(i * Math.PI / 9) * r]))))], cloth, cam, "", { sh: 0.04, w: w * 0.95 }); }));
  } return out;
}

// ---------- GRANDMA
const GR_PROP = { ...GRAN_PROP, H: 5.985, head: 5.53, neck: 4.86, shoulder: 4.6, hunch: 5, sw: 0.45 };
const solje = (q) => { const { S, iOf, k, w, P } = q, i = iOf(P.prop.shoulder - 0.16), v = S.seen(0, i); if (v < 0.25) return ""; const c = S.pt(0, i), p = [c[0], c[1]], r = 0.115 * k, sx = Math.max(0.45, v), ell = (x, y, a, b) => `M${f1(x - a)} ${f1(y)}a${f1(a)} ${f1(b)} 0 1 0 ${f1(a * 2)} 0a${f1(a)} ${f1(b)} 0 1 0 ${f1(-a * 2)} 0Z`; let d = "", h = "", b = "";
  for (let j = 0; j < 10; j++) { const a = j * 0.628; b += ell(p[0] + Math.cos(a) * r * 0.82 * sx, p[1] + Math.sin(a) * r * 0.82, r * 0.2 * sx, r * 0.2); } for (const j of [-2, -1, 0, 1, 2]) { const a = Math.PI / 2 + j * 0.42, x = p[0] + Math.cos(a) * r * 1.05 * sx, y = p[1] + Math.sin(a) * r * 1.05; h += `M${f1(x)} ${f1(y - r * 0.2)}V${f1(y + r * 0.25)}`; d += ell(x, y + r * 0.42, r * 0.17 * sx, r * 0.26); }
  return `<path d="${h}" stroke="${INK}" stroke-width="${f1(w * 0.6)}"/><path d="${d}" fill="${M.brooch}" stroke="${INK}" stroke-width="${f1(w * 0.6)}"/><path d="${ell(p[0], p[1], r * sx, r)}" fill="${M.capOD}" stroke="${INK}" stroke-width="${f1(w * 0.9)}"/><path d="${b}" fill="${M.brooch}"/><path d="${ell(p[0], p[1], r * 0.42 * sx, r * 0.42)}" fill="${M.brooch}" stroke="${INK}" stroke-width="${f1(w * 0.5)}"/><path d="${ell(p[0] - r * 0.12, p[1] - r * 0.14, r * 0.12, r * 0.12)}" fill="${M.white}"/>`; };   // the silver brooch with its small drops
export const makeGrandma = (o = {}) => once("gran", o, () => {
  const prop = { ...GR_PROP }, id = o.id ?? "gran";
  return lean(person({
    id, kind: "elder", prop, handLen: 0.5, headSize: 0.907, skin: SK, hangOut: 0.19, neckR: 0.13, rings: ringsFor(prop, [[0.2, 0.43, 0.35], [0.34, 0.42, 0.34], [0.54, 0.45, 0.36, 0.03], [0.76, 0.5, 0.39, 0.04], [0.94, 0.52, 0.34, 0.01], [1.05, 0.45, 0.28, -0.01], [1.13, 0.3, 0.21, -0.02], [1.19, 0.2, 0.18, -0.01]], { w: 1.02 }), waist: 3.3, skirtLen: 2.9, draug: "gran",
    faces: feelings(B0, GRAN_EXPR, "calm", { fear: [GRAN_EXPR.listening, GRAN_EXPR.knows] }),
    belt: { c: GO, low: -0.05, high: 0.05, wide: 1.03 },
    top: { c: GO, marks: (q) => shade(q.S, q.n, M.gownD, 0.5) },
    skirt: { rings: skirtOf([[0, 0.42, 0.34], [0.14, 0.5, 0.42], [0.38, 0.56, 0.48], [0.7, 0.62, 0.54], [1, 0.7, 0.62]]), c: GO, marks: (q) => { const { Q, m, w, k } = q, D = Q.strip(-54, 54, 0, m * 0.86, 12), id2 = uid("g"); let s = shadeLow(Q, m, M.gownD, 0.4) + folds(Q, m, M.gownD, [-160, -132, -104, 104, 132, 160, 74, -76], 0.7, 0.08) + zig(q, Q, m * 0.94, m * 0.014, 16, M.shawlL, 0.018) + hline(Q, m * 0.9, dark(M.gownD, 0.2), w * 0.6);   // a striped apron over it
        if (D) { s += `<path d="${D}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 1.5)}" stroke-linejoin="round"/><path d="${D}" fill="${M.trou}"/><clipPath id="${id2}"><path d="${D}"/></clipPath><g clip-path="url(#${id2})">`; for (const f of [-44, -26, -8, 10, 28, 46]) s += vline(Q, f, 0, m * 0.86, M.vestD, 0.05 * k) + vline(Q, f + 5, 0, m * 0.86, M.shawlD, 0.025 * k); s += folds(Q, m * 0.86, M.trouD, [-36, 0, 38], 0.6, 0.05) + zig(q, Q, m * 0.8, m * 0.012, 18, M.cord, 0.014) + `</g>`; } return s; } },
    collar: (q) => ({ front: roundCollar(q, GO) + shawl(q, { c: SH, pat: M.shawlL, front: prop.hip + 0.5, side: prop.shoulder - 0.75, back: prop.hip + 0.35 }) + solje(q) }),
    arm: { widths: [0.19, 0.185, 0.155, 0.135], cloth: () => GO, cuff: 0.09, over: { ...shawlArm(SH, "#000000", { to: 0.74, widths: [0.215, 0.24, 0.25, 0.255] }), inside: (z) => shawlArm(SH, M.shawlL).inside(z) } },
    foot: { w: 0.15, h: 0.21, ankle: 0.12, shaft: 0.12, up: 0.3, sole: "#140e14", col: () => SC },
    head: (st, a) => granHead({ ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 5, owner: "draug-gran" }),
  }));
});
void legRings; void footSvg;
void grow; void KATE_PROP; void SHAPES; void SKIRTS; void path; void buttons;
