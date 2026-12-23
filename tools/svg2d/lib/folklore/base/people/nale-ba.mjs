// Movement base: ASHA (ten, bottle-green cotton dress, two thick braids with red ribbons), RAVI (five, white vest, khaki shorts) and MOM (about 32, turmeric-yellow sari over a dark red blouse, green glass bangles) of Come tomorrow (Nale Ba). P1, 23 Dec 2026.
// ============================== USAGE ==============================
//   import { makeAsha, makeRavi, makeMom, camAt, headAt, hhOf } from "./folklore/base/people/nale-ba.mjs";      moves: base/moves.mjs (MOVES) + base/moves-nale-ba.mjs (NB_MOVES)
//   makeAsha({ ribbons: "both" | "L" | "none", tie })   ribbons: "L" = HER right braid has no ribbon (shots 12 to 17: it ties the wrists), only a thread
//   makeRavi({})      makeMom({ bag: true, bangles: true })      makeX({ id })      make each person ONCE per board, outside the frame
//   COLOURS ARE LIVE: they follow NB.mood(..) of the frame, blends too. mood in the options is accepted and not needed.
//   SIZE: one world hh = Asha's head. She is 5.0 hh = 1.32 m, Ravi 4.0, Mom 6.1 (NP.HOUSE). hhOf(metres) -> world hh (bar 1.0 m = 3.79, door 1.95 m = 7.39).
//   camAt(st, [x, y, k], { yaw, tilt }) -> a camera that puts this person's HEAD CENTRE at screen x, y with k px per THEIR head (crown to chin): give it NP.VIEWS[v].people.asha as it stands.
//      two people who do not share one depth (close shots): one scene() per person, each with its own camAt.
//   headAt(st, cam) -> { x, y, k, yaw, pitch, roll, bodyYaw } = where the head sits on the screen, for things that touch it
//   st.face / o.face / o.faceB of a move = { expr, look, blink, talk, tear, nose: { chalk } }: the expressions of cast/nb-heads.mjs (ASHA_EXPR, RAVI_EXPR, MOM_EXPR) or { from, to, u }
//   Asha's braids: in front over the shoulders; o.braid: "back" of any move = down the back (hugBack, runIn use it).
//   Cost at k 200: Asha about 75 KB, Ravi 60 KB, Mom 90 KB (front, with the bag).
// ===================================================================
import * as NB from "../../../legend-nb-look.mjs";
import { ashaHead, raviHead, momHead, ASHA_EXPR, RAVI_EXPR, MOM_EXPR, B0 } from "../../cast/nb-heads.mjs";
import { camera, solved, blob, chainHulls } from "../figure.mjs";
import { person, ringsFor, grow, skirtOf, smoothRings, roundCollar, onArm, ringPts, taperLine, mixc, path, INK, f1, lerp, clamp, add, sub, mul, mv, unit } from "../wardrobe.mjs";
import { shade, shadeLow, folds, hline, vline, band, sleeves, feelings, straps, twoPlaits } from "../garments.mjs";
import { lineW, uid } from "../limbs.mjs";
import { len } from "../../../kit/skeleton.mjs";
import { KATE_PROP } from "./kate.mjs";
import { MAMA_PROP } from "./kuntilanak.mjs";
import { braidArt } from "../braid.mjs";
import { headArt } from "./kate.mjs";
const { M } = NB, P2 = (p) => `${f1(p[0])} ${f1(p[1])}`, polyOf = (L) => `M${L.map(P2).join("L")}Z`;
// a colour that looks into the palette when it is drawn
const live = (f, d, l = f) => ({ get f() { return M[f]; }, get d() { return M[d]; }, get s() { return M[d]; }, get l() { return M[l]; } });
const SK = live("skin", "skinS", "skinL"), DR = live("dress", "dressD", "dressL"), VE = live("vest", "vestD"), SH = live("shorts", "shortsD"), SA = live("sari", "sariD", "sariL"), BL = live("blouse", "blouseD"), BAG = live("bag", "bagD");
const dark = (c, u = 0.35) => mixc(c, INK, u);
export const HH = 1.32 / 5, hhOf = (m) => m / HH;

// ---------- the camera for a framing of the plan
export function headAt(st, cam) { let q = null; const P = st.P, keep = P.head; try { P.head = (s, a) => { q = a; return { back: "", front: "", at: {} }; }; headArt(st, cam); } finally { P.head = keep; } return q; }
export function camAt(st, [x, y, k], o = {}) {
  const c = { yaw: o.yaw ?? 0, tilt: o.tilt ?? 0.12, k: k / (st.P.headSize ?? 1) }, p = camera({ ...c, x: 0, y: 0 }).px(solved(st).J.head); return camera({ ...o, ...c, x: x - p[0], y: y - p[1] });
}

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
const count = (svg) => { const m = new Map(); for (const [, q] of svg.matchAll(/ d="([^"]{150,})"/g)) m.set(q, (m.get(q) ?? 0) + 1); return m; };
export function slim(svg, tol = 0.12) {
  if (typeof svg !== "string" || !svg) return svg; let s = svg.replace(/<path ([^>]*?)d="([^"]*)"([^>]*)>/g, (_, a, d, b) => { const o = slimD(/stroke/.test(a + b) || !/fill/.test(a + b) ? d : joinQuads(d), tol); return o ? `<path ${a}d="${o}"${b}>` : ""; });
  const id = new Map(); let defs = ""; for (const [q, c] of count(s)) if (c > 1) { const i = uid("q"); id.set(q, i); defs += `<path id="${i}" d="${q}"/>`; }   // the same outline twice: written once
  if (defs) s = `<defs>${defs}</defs>` + s.replace(/<path ([^>]*?)d="([^"]{150,})"([^>]*)>/g, (t, a, d, b) => (id.has(d) ? `<use ${a}href="#${id.get(d)}"${b}>` : t)); return s;
}
const lean = (P) => { const f = P.draw; P.draw = (st, cam) => { const r = f(st, cam), t = clamp(cam.k / 700, 0.05, 0.36); for (const q in r) if (typeof r[q] === "string") r[q] = slim(r[q], t); return r; }; return P; };

// the open neck: skin from a round neckline up into the neck, never wider than what the camera sees, so no corner sticks out over the outline. low / side = how high its edge lies in front / at the sides (hh over the shoulder joints)
function openNeck(q, { W = 46, low = 0.02, side = 0.2, up = 0.13, edge = null }) {
  const { S, n, T, s: J, cam, w, iOf, P } = q, sh = P.prop.shoulder, t = T[n], mid = S.at(n).mid, m = ((mid + 540) % 360) - 180, lim = 80, f0 = Math.max(-W, m - lim), f1a = Math.min(W, m + lim); if (f1a - f0 < 8) return "";
  const c = add(t.c, mv(J.Ru, [0, up, 0.01])), R = P.neckR, top = (f) => { const g = clamp(f * 1.5, m - 74, m + 74) * Math.PI / 180; return cam.px(add(c, mv(J.Ru, [Math.sin(g) * R, 0, Math.cos(g) * R]))).slice(0, 2); };
  const F = Array.from({ length: 17 }, (_, i) => lerp(f0, f1a, i / 16)), e = (f) => iOf(sh + lerp(low, side, (Math.abs(f) / W) ** 2.4)), lo = F.map((f) => S.pt(f, e(f))), d = polyOf([...lo, ...F.map(top).reverse()]);
  const U = F.map(top), id = uid("n"), chin = F.map((f, i) => [0, 1].map((g) => lerp(U[i][g], lo[i][g], 0.3 + 0.12 * Math.cos((f - 14) * 0.03)))), base = mixc(SK.f, SK.s, 0.45);
  let a = `<path d="${d}" fill="${base}"/>`;
  if (edge) {   // the shadow of the chin, two collarbones, the woven border; ink all round up to the neck
    a += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${polyOf([...chin, ...U.slice().reverse()])}" fill="${SK.s}" opacity=".7"/>` + [-1, 1].map((g) => { const L = [[9, 0.66], [24, 0.5], [44, 0.52]].filter(([f]) => g * f > f0 + 4 && g * f < f1a - 4).map(([f, v]) => { const x = S.pt(g * f, e(f)), y = top(g * f); return [0, 1].map((z) => lerp(y[z], x[z], v)); }); return L.length > 2 ? taperLine(L, w * 0.6, { a: 0.4, b: 0.6, col: mixc(SK.s, INK, 0.3) }) : ""; }).join("") + `</g>`;
    a += taperLine(F.map((f) => S.pt(f, Math.max(0, e(f) - 0.32))), 0.05 * q.k, { a: 0, b: 0, col: edge }) + taperLine(F.map((f) => S.pt(f, Math.max(0, e(f) - 0.55))), w * 0.45, { a: 0, b: 0, col: dark(M.sariEdgeD, 0.2) }) + taperLine([U[0], [0, 1].map((g) => lerp(U[0][g], lo[0][g], 0.55)), ...lo, [0, 1].map((g) => lerp(U[16][g], lo[16][g], 0.55)), U[16]], w * 0.9, { a: 0, b: 0 });
  }
  return a;
}

// ---------- ASHA
const twill = (q, X, i0, i1, col, n, op) => { let d = ""; for (let j = 0; j < n; j++) { const f = -180 + 360 * j / n, i = lerp(i0, i1, ((j * 7) % 11) / 11), e = Math.min(i1, i + (i1 - i0) * 0.12); if (X.seen(f, i) < 0.2 || X.folded(f, i, 0.6)) continue; d += `M${P2(X.pt(f, i))}L${P2(X.pt(f + 0.6, e))}`; } return `<path d="${d}" stroke="${col}" stroke-width="${f1(0.009 * q.k)}" stroke-linecap="round" fill="none" opacity="${op}"/>`; };
const stitches = (q, X, i, col, n = 60) => { let d = ""; for (let j = 0; j < n; j++) { const f = -180 + 360 * j / n; if (X.seen(f, i) < 0.12) continue; d += `M${P2(X.pt(f, i))}L${P2(X.pt(f + 200 / n, i))}`; } return `<path d="${d}" stroke="${col}" stroke-width="${f1(0.011 * q.k)}" stroke-linecap="round"/>`; };
function bow(p, dir, k, c, seed, sw = 0) {   // a flat ribbon tied round the end of a braid: two loops, two tails
  const T = (x, y) => [p[0] + x * k, p[1] + y * k], w = lineW(k) * 0.8, ink = (d, f) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`; let s = ""; void dir;
  for (const g of [-1, 1]) s += ink(path([[...T(g * 0.01, 0.0), 1], T(g * 0.06 + sw * 0.5, 0.1), [...T(g * 0.12 + sw, 0.24 - 0.02 * g), 1], [...T(g * 0.075 + sw, 0.215), 1], [...T(g * 0.045 + sw, 0.25), 1], T(g * -0.005 + sw * 0.4, 0.1)]), g > 0 ? c.d : c.f);
  for (const g of [-1, 1]) s += ink(path([[...T(0, 0.0), 1], T(g * 0.07, -0.085), T(g * 0.165, -0.075), T(g * 0.175, 0.01), T(g * 0.09, 0.055)]), c.f) + `<path d="${path([[...T(g * 0.03, 0.005), 1], T(g * 0.09, -0.03), T(g * 0.135, -0.02), T(g * 0.09, 0.03)])}" fill="${c.d}"/>`;
  return s + ink(path([T(-0.035, -0.035), T(0.035, -0.035), T(0.04, 0.035), T(-0.04, 0.035)]), c.f) + `<path d="${path([T(-0.018, -0.02), T(0.012, -0.022), T(0.01, -0.005), T(-0.018, 0)])}" fill="${mixc(c.f, "#ffffff", 0.35)}"/>`;
}
// a small flat collar with round corners, open in front
function flatCollar(q) {
  const { S, n, w, iOf, P } = q, sh = P.prop.shoulder, mid = S.at(n * 0.8).mid; let s = "";
  const lo = (f) => sh - 0.03 + 0.05 * Math.abs(Math.sin(f * Math.PI / 180)) - 0.05 * clamp(Math.cos(f * Math.PI / 180)) ** 3, hi = (f) => sh + 0.235 - 0.12 * clamp(Math.cos(f * Math.PI / 180)) ** 4;
  for (const [a, b] of [[6, 176], [184, 354]]) { const F = []; for (let f = a; f <= b; f += 5) F.push(f); const seen = F.filter((f) => [0, 360, -360].some((g) => Math.abs(f + g - mid) <= 88)); if (seen.length < 2) continue; const c = (f) => Math.min(1, Math.min(f - a, b - f) / 9), up = seen.map((f) => S.pt(f, iOf(hi(f)))), dn = seen.map((f) => S.pt(f, iOf(lerp(sh + 0.03, lo(f), Math.sqrt(clamp(c(f) + 0.12)))))), d = polyOf([...up, ...dn.slice().reverse()]);
    s += `<path d="${d}" fill="${M.dressL}" stroke="${INK}" stroke-width="${f1(w * 0.8)}" stroke-linejoin="round"/>` + taperLine(seen.map((f) => S.pt(f, iOf(lerp(sh + 0.06, lo(f) + 0.045, Math.sqrt(clamp(c(f) + 0.12)))))), w * 0.4, { a: 0, b: 0, col: M.dressD }); }
  return s;
}
export function makeAsha(o = {}) {
  const prop = { ...KATE_PROP }, ribbons = o.ribbons ?? "both", id = o.id ?? "asha";
  const shape = [[0.36, 0.35, 0.283], [0.46, 0.352, 0.28], [0.64, 0.388, 0.296, 0.012], [0.84, 0.432, 0.3, 0.01], [1, 0.436, 0.268], [1.116, 0.385, 0.21, -0.01], [1.196, 0.255, 0.172, -0.01], [1.246, 0.165, 0.15]];
  return lean(person({
    id, kind: "child", braid: true, prop, handLen: 0.44, headSize: 0.98, skin: SK, hangOut: 0.25, neckR: 0.112, rings: ringsFor(prop, shape, { n: 15 }), waist: prop.hip + 0.46, skirtLen: 1.78, nb: "asha",
    hang: twoPlaits({ len: 1.36, r: 0.104, x: 0.35, y: -0.24 }).map((h, i) => ({ ...h, back: [(i ? 1 : -1) * 0.27, -0.27, -0.2], backPhi: (i ? 1 : -1) * 143 })),
    hair: (st, cam, i) => { const own = i === 0 ? "R" : "L", red = ribbons === "both" || ribbons === own, c = { f: M.hair, d: M.hairS, l: M.sheen, tie: red ? { f: M.ribbon, d: M.ribbonD, l: mixc(M.ribbon, "#ffffff", 0.3) } : { f: M.hairS, d: M.hairS, l: M.sheen } }, b = braidArt(st, cam, c, i); if (!red) return b;
      const B = st.swing.braid[i], n = B.length - 1, x = 0.7 * n, j = Math.floor(x), p3 = B[j].map((v, q) => lerp(v, B[j + 1][q], x - j)), p = cam.px(p3), sw = clamp((cam.px(B[n])[0] - cam.px(B[n - 2])[0]) / cam.k, -0.2, 0.2), z = b.front.includes(c.tie.f) ? "front" : "back"; return { ...b, [z]: b[z] + bow(p, 0, cam.k * 0.74, c.tie, i, sw) }; },
    faces: feelings(B0, ASHA_EXPR, "calm", { relief: [{ open: 0.8 }, { ...ASHA_EXPR.happyShut }] }),
    top: { c: DR, marks: (q) => {
      const { S, n, w } = q, ln = dark(M.dressD, 0.3); let s = shade(S, n, M.dressD, 0.55) + twill(q, S, n * 0.05, n * 0.9, M.dressL, 46, 0.35);
      // gathers that rise from the waist, darts over the chest, the light on her shoulders
      for (const [f, a] of [[-52, 0.3], [-34, 0.42], [-14, 0.28], [10, 0.34], [30, 0.44], [50, 0.3], [128, 0.4], [150, 0.5], [-150, 0.46], [-128, 0.36], [-166, 0.3], [166, 0.32]]) s += vline(S, (v) => f * (1 + 0.08 * v), n * 0.02, n * a, M.dressD, w * 1.1, { b: 0.9 });
      s += `<path d="${S.patch(16, 40, n * 0.62, n * 0.86, 5)}${S.patch(-166, -140, n * 0.6, n * 0.84, 5)}" fill="${M.dressL}" opacity=".35"/>`;
      // the opening at the back with three small buttons (key-i7: her back fills the picture)
      s += vline(S, 176, 0, n - 0.6, ln, w * 0.55) + vline(S, 187, 0, n - 0.6, ln, w * 0.45); for (const i of [0.2, 0.47, 0.74]) if (S.seen(181, i * n) > 0.2) { const p = S.pt(181.5, i * n); s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(0.026 * q.k * Math.max(0.5, S.seen(181, i * n)))}" ry="${f1(0.026 * q.k)}" fill="${M.dressL}" stroke="${INK}" stroke-width="${f1(w * 0.4)}"/>`; }
      return s + hline(S, n * 0.055, ln, w * 0.6); } },
    skirt: { rings: skirtOf([[0, 0.365, 0.3], [0.12, 0.42, 0.355], [0.38, 0.47, 0.41], [0.7, 0.54, 0.48], [1, 0.62, 0.56]]), c: DR, marks: (q) => {
      const { Q, m, w, k } = q, ln = dark(M.dressD, 0.3), id2 = uid("p"); let s = shadeLow(Q, m, M.dressD, 0.45);
      s += folds(Q, m, M.dressD, [-168, -142, -118, -92, 92, 118, 142, 168, 66, -68, 40, -42, 14, -16], 0.8, 0.04) + folds(Q, m, M.dressL, [-155, -130, -104, 104, 130, 155, 78, -80, 26, -28], 0.35, 0.1);
      for (let j = 0; j < 22; j++) { const f = -180 + 360 * (j + 0.3 * ((j * 5) % 3)) / 22; s += vline(Q, f, m * 0.0, m * (0.14 + 0.12 * ((j * 7) % 4)), ln, w * 0.6, { b: 0.9, min: 0.15 }); }
      s += twill(q, Q, m * 0.1, m * 0.86, M.dressL, 60, 0.35);
      // the hem: darker, let down once (the old crease still shows)
      const H = Q.strip(-180, 180, m * 0.905, m, 2); s += `<path d="${H}" fill="${M.dressD}"/>` + hline(Q, m * 0.905, ln, w * 0.55) + stitches(q, Q, m * 0.93, M.dressL, 72) + hline(Q, m * 0.83, mixc(M.dress, M.dressL, 0.55), w * 0.7);
      // one careful patch, sewn by hand
      const d = Q.patch(22, 47, m * 0.5, m * 0.68, 4, 5); if (d) s += `<clipPath id="${id2}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.patch}" stroke="${ln}" stroke-width="${f1(w * 0.7)}" stroke-linejoin="round"/><g clip-path="url(#${id2})">` + [27, 32, 37, 42].map((f) => vline(Q, f, m * 0.5, m * 0.68, M.dressL, w * 0.4)).join("") + [0.54, 0.58, 0.62].map((v) => hline(Q, m * v, M.dressD, w * 0.35)).join("") + `</g><path d="${d}" fill="none" stroke="${M.thread}" stroke-width="${f1(0.018 * k)}" stroke-dasharray="${f1(0.034 * k)} ${f1(0.03 * k)}" stroke-linejoin="round"/>`;
      return s; } },
    collar: (q) => ({ front: openNeck(q, { W: 30, low: 0.1, side: 0.2, up: 0.1 }) + flatCollar(q) }),
    arm: { weld: 0.94, widths: [0.128, 0.112, 0.098, 0.082], cloth: () => SK, cuff: 0, over: { to: 0.62, widths: [0.17, 0.215, 0.218, 0.165], cloth: () => DR, cuff: 0.055, inside: (q) => { const A = onArm(q); return [[-0.5, 0.1], [0.1, 0.16], [0.6, 0.08]].map(([v, a]) => { const L = [A(1.0, v * 0.8), A(0.7, v), A(0.35 + a, v * 0.9)].filter(Boolean).map((e) => e.p); return L.length > 2 ? taperLine(L, lineW(q.k) * 0.7, { a: 0, b: 0.8, col: M.dressD }) : ""; }).join(""); } } },
    foot: { w: 0.12, h: 0.165, ankle: 0.092, shaft: 0.09, up: 0.6, toes: true, col: () => SK },
    head: (st, a) => ashaHead({ ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 1, owner: id }),
  }));
}

// ---------- RAVI. The vest lies on his bare skin: painted on the body between the arm holes
function vest(q) {
  const { S, n, iOf, w, k, P } = q, sh = P.prop.shoulder, wrapA = (f) => ((f + 540) % 360) - 180, a0 = (f) => Math.abs(wrapA(f));
  const V = [[0, -0.17], [14, -0.155], [26, -0.09], [35, 0.02], [41, 0.13], [57, 0.15], [61, 0.02], [68, -0.2], [80, -0.36], [90, -0.42], [100, -0.4], [112, -0.24], [120, -0.02], [124, 0.15], [141, 0.15], [147, 0.08], [158, 0.03], [180, 0]], top = (f) => { const a = a0(f); let i = 1; while (V[i][0] < a) i++; return iOf(sh + lerp(V[i - 1][1], V[i][1], (a - V[i - 1][0]) / (V[i][0] - V[i - 1][0]))); };
  const mid = S.at(n * 0.6).mid, F = Array.from({ length: 61 }, (_, j) => mid - 90 + j * 3), up = F.map((f) => S.pt(f, top(f))), lo = F.map((f) => S.pt(f, 0)), d = polyOf([...up, ...lo.slice().reverse()]), id = uid("v");
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.vestD}"/><g clip-path="url(#${id})"><path d="${d}" transform="translate(${f1(0.05 * k * (q.cam.lt ?? 1))} ${f1(-0.02 * k)})" fill="${M.vest}"/>`;
  s += shade(S, n, M.vestD, 0.5); for (const [f, a, b, z] of [[-40, 0, 0.42, 8], [34, 0, 0.5, -9], [8, 0, 0.26, 4], [-14, 0.1, 0.5, 12], [150, 0, 0.5, -8], [-152, 0, 0.44, 8], [178, 0.05, 0.3, 4], [62, 0.2, 0.62, -12], [-64, 0.2, 0.6, 14]]) s += vline(S, (v) => f + z * v, n * a, n * b, M.vestD, w * 1.5, { a: 0.2, b: 0.9 });
  s += [-24, -8, 8, 24, 156, 172, -172, -156].map((f) => vline(S, f, n * 0.05, n * 0.6, M.vestD, w * 0.3, { b: 0.4 })).join("") + hline(S, n * 0.055, dark(M.vestD, 0.2), w * 0.5) + `</g>`;
  // the ribbed edge round neck and arm holes
  const edge = (dy) => F.map((f) => S.pt(f, Math.max(0, top(f) - dy))); s += taperLine(up, w * 0.8, { a: 0, b: 0 }) + taperLine(edge(0.42), w * 0.35, { a: 0, b: 0, col: dark(M.vestD, 0.15) });
  return s;
}
export function makeRavi(o = {}) {
  const prop = { ...grow(KATE_PROP, 0.78), head: 3.59, sw: 0.285, foot: 0.42, H: 4.02 }, id = o.id ?? "ravi";
  const shape = [[0.02, 0.37, 0.29], [0.18, 0.365, 0.29], [0.4, 0.36, 0.292, 0.012], [0.64, 0.372, 0.288, 0.012], [0.86, 0.392, 0.275, 0.006], [1, 0.38, 0.25], [1.116, 0.325, 0.195, -0.01], [1.2, 0.21, 0.155, -0.01], [1.26, 0.14, 0.135]];
  return lean(person({
    id, kind: "child", prop, handLen: 0.375, headSize: 0.93, skin: SK, hangOut: 0.2, neckR: 0.1, rings: ringsFor(prop, shape, { n: 16 }), waist: prop.hip + 0.12, nb: "ravi",
    faces: feelings(B0, RAVI_EXPR, "calm", {}),
    top: { c: SK, marks: vest },
    collar: (q) => ({ front: openNeck(q, { W: 44, low: 0.14, side: 0.22, up: 0.1 }) }),
    arm: { weld: 0.94, widths: [0.108, 0.098, 0.088, 0.075], cloth: () => SK, cuff: 0, ...sleeves((q) => { const A = onArm(q), e = A(1.0, 0.35), f = A(1.08, 0.1); return e && f ? taperLine([e.p, f.p], lineW(q.k) * 0.5, { col: M.skinS }) : ""; }) },
    leg: { top: { h: prop.hip + 0.13, w: 0.36, d: 0.27 }, r: [0.165, 0.112, 0.085], hem: 1 }, legC: SK, bareLegs: true, shorts: { c: SH, from: 0, to: 0.64, skin: 0.36, wide: 1.5 },
    legOver: ({ G, a, w, k }) => { const i1 = G.n * 0.61, L = M.shortsD, sd = a === "L" ? 1 : -1; let s = ""; const wide = (f, i) => { const c = G.at(i), p = G.p3(f, i); return add(c.c, mul(sub(p, c.c), 1 + 0.36 * clamp(i / i1))); }; void wide;
      for (const [f, a0, b0] of [[8, 0.24, 0.58], [-30, 0.3, 0.58], [40, 0.26, 0.54], [sd * 82, 0.05, 0.6]]) s += vline(G, f, G.n * a0, G.n * b0, dark(L, 0.1), w * 0.7, { a: 0.7, b: 0.1 }); void k;
      const kn = G.line([[-26, G.n * 0.74], [0, G.n * 0.755], [26, G.n * 0.74]], 0.2); return s + (kn ? taperLine(kn, w * 0.6, { col: M.skinS }) : ""); },
    foot: { w: 0.108, h: 0.15, ankle: 0.084, shaft: 0.084, up: 0.3, toes: true, col: () => SK },
    head: (st, a) => raviHead({ ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 4, owner: id }),
  }));
}

// ---------- MOM
// where the drape lies on the upper body: from her right hip across the front up over her LEFT shoulder. top(f) = its upper edge (height, hh over the hip), 9 = goes over the shoulder
const drapeTop = (f, P) => { const L = P.shoulder - P.hip; return f <= -118 ? 0.42 : f <= 40 ? lerp(0.42, L + 0.18, clamp((f + 118) / 158) ** 1.45) : L + 0.5; };
function drape(q) {
  const { S, n, w, k, iOf, P } = q, pr = P.prop, mid = S.at(n * 0.6).mid; let s = "";
  // every visible angle between -118 (her right hip) and 104 (under her left arm); from behind that is two separate strips
  const runs = []; for (let f = -118, on = null; f <= 104.1; f += 3) { const v = [0, 360, -360].some((g) => Math.abs(f + g - mid) <= 90.5); if (v) { if (!on) runs.push((on = [])); on.push(f); } else on = null; }
  for (const F of runs) { if (F.length < 2) continue;
  const lo = F.map((f) => S.pt(f, 0)), hi = F.map((f) => S.pt(f, iOf(pr.hip + drapeTop(f, pr)))), d = polyOf([...hi, ...lo.slice().reverse()]), id = uid("d");
  s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.sari}"/><g clip-path="url(#${id})">` + shade(S, n, M.sariD, 0.6);
  for (const [u, op, c] of [[0.2, 1, 0], [0.34, 1, 1], [0.48, 1, 0], [0.62, 1, 0], [0.75, 1, 1], [0.88, 1, 0]]) { const L = []; for (let j = 0; j <= 12; j++) { const v = j / 12, f = lerp(-112 + 40 * u, lerp(24, 82, 1 - u), v), top = drapeTop(f, pr), h = lerp(0.42 * u * (1 - v), top, 0) + lerp(0.02 + 0.36 * u, pr.shoulder - pr.hip + 0.06, v ** (1.25 - 0.3 * u)); if (h <= top + 0.02) L.push([f, iOf(pr.hip + h)]); } const l = S.line(L, 0.04); if (l && l.length > 2) s += taperLine(l, c ? w * 1.5 : w * 1.1, { a: 0.5, b: 0.35, col: c ? M.sariL : M.sariD, op }); }
  for (const [f0, f1a, h0, h1, c] of [[36, 52, 0.05, 0.95, 0], [54, 66, 0.02, 0.8, 1], [70, 74, 0.05, 0.9, 0], [88, 82, 0.02, 0.7, 0], [20, 40, 0.04, 0.5, 0]]) { const l = S.line(Array.from({ length: 9 }, (_, j) => [lerp(f0, f1a, j / 8), iOf(pr.hip + lerp(h0, h1, j / 8) * (pr.shoulder - pr.hip))]), 0.08); if (l && l.length > 2) s += taperLine(l, c ? w * 1.4 : w * 1.1, { a: 0.3, b: 0.8, col: c ? M.sariL : M.sariD }); }
  s += `</g>`;
  // the woven red edge with its gold thread, on the upper rim
  const E = F.filter((f) => f <= 41), at = (f, v) => S.pt(f, Math.max(0, iOf(pr.hip + drapeTop(f, pr) - v))); if (E.length > 1) { s += `<path d="${polyOf([...E.map((f) => at(f, 0)), ...E.slice().reverse().map((f) => at(f, 0.1))])}" fill="${M.sariEdge}"/>` + taperLine(E.map((f) => at(f, 0.052)), w * 0.45, { a: 0, b: 0, col: M.sariL }) + taperLine(E.map((f) => at(f, 0.1)), w * 0.5, { a: 0, b: 0, col: M.sariEdgeD }); }
  s += taperLine(E.length > 1 ? E.map((f) => at(f, 0)) : hi, w * 0.95, { a: 0, b: 0 });
  if (F.at(-1) >= 101) { const L = []; for (let i = 0; i <= 8; i++) L.push([104, lerp(0, n - 1, i / 8)]); const l = S.line(L, 0); if (l) s += taperLine(l, w * 0.9, { a: 0, b: 0 }); } }
  return s;
}
// the loose end: over the left shoulder, down the back to the knee; it swings with the skirt. front = drawn over the body (we see her back)
function pallu(q, over) {
  const { S, n, Q, m, w, k, cam, st, s: J } = q, P = q.P.prop, face = cam.z(mv(J.Ru, [0.35, 0, -1])); if ((face > 0.02) !== over) return ""; const sw = st.swing?.skirt?.o ?? [0, 0, 0];
  const R = [], N = 12, push = (p, u) => R.push({ p, u }); void n;
  for (let j = 0; j <= N; j++) {   // the same width of cloth everywhere, laid round the body
    const u = j / N, row = [], f0 = lerp(118, 152, clamp(u * 2.2)), W = lerp(0.17, 0.3, clamp(u * 1.5) ** 0.8), out = 0.03 + 0.05 * u, tor = u < 0.4, G = tor ? S : Q, i = tor ? lerp(S.n - 0.7, 0.4, u / 0.4) : lerp(0.6, m * 0.62, (u - 0.4) / 0.6), c = G.at(i).c, r0 = Math.max(0.3, len(sub(G.p3(f0, i), c)));
    for (const g of [-1, -0.5, 0, 0.5, 1]) { const v = G.p3(f0 + g * W / r0 * 57.3, i); row.push(add(add(v, mul(unit(sub(v, c)), out)), mul(sw, 1.1 * u * u))); }
    push(row, u); }
  for (let z = 0; z < 2; z++) { const O = R.map((r) => r.p); for (let j = 1; j < N; j++) R[j].p = O[j].map((p, g) => p.map((v, c) => (O[j - 1][g][c] + 2 * v + O[j + 1][g][c]) / 4)); }
  const px = R.map((r) => r.p.map((p) => cam.px(p).slice(0, 2))), side = (g) => px.map((r) => r[g]), d = polyOf([...side(0), ...px[N].slice(1, 4), ...side(4).slice().reverse()]), id = uid("l"), row = (v) => { const x = v * N, i = Math.min(N - 1, Math.floor(x)); return px[i].map((p, g) => [0, 1].map((c) => lerp(p[c], px[i + 1][g][c], x - i))); };
  const hid = face < -0.28;   // we see her front: only its edges peep out behind her
  let a = ""; if (!hid) for (const [g, c, z] of [[0.7, M.sariD, 1.5], [1.4, M.sariL, 1.2], [2.1, M.sariD, 1.7], [2.8, M.sariL, 1], [3.3, M.sariD, 1.3]]) a += taperLine(px.map((r) => { const i = Math.floor(g); return [0, 1].map((q2) => lerp(r[i][q2], r[i + 1][q2], g - i)); }), w * z, { a: 0.3, b: 0.2, col: c });
  // the woven end: a broad red band, gold lines, small paisley-free diamonds
  const B = (v0, v1, c) => `<path d="${polyOf([...row(v0), ...row(v1).slice().reverse()])}" fill="${c}"/>`; a += B(0.86, 1, M.sariEdge) + B(0.8, 0.825, M.sariEdge); for (const v of [0.875, 0.985]) a += taperLine(row(v), w * 0.6, { a: 0, b: 0, col: M.sariL }); const r9 = row(0.93); for (let j = 0; j < (hid ? 0 : 7); j++) { const x = (j + 0.5) / 7 * 4, i = Math.min(3, Math.floor(x)), p = [0, 1].map((c) => lerp(r9[i][c], r9[i + 1][c], x - i)), r = 0.03 * k; a += `<path d="M${P2([p[0], p[1] - r])}L${P2([p[0] + r * 0.7, p[1]])}L${P2([p[0], p[1] + r])}L${P2([p[0] - r * 0.7, p[1]])}Z" fill="${M.sariL}"/>`; }
  for (const g of [0, 4]) a += taperLine(side(g), 0.085 * k, { a: 0, b: 0, col: M.sariEdge }) + taperLine(px.map((r) => { const o2 = g ? 3 : 1; return [0, 1].map((c) => lerp(r[g][c], r[o2][c], 0.28)); }), w * 0.4, { a: 0, b: 0, col: M.sariEdgeD });
  let fr = ""; for (let j = 0; j <= 14; j++) { const x = j / 14 * 4, i = Math.min(3, Math.floor(x)), p = [0, 1].map((c) => lerp(px[N][i][c], px[N][i + 1][c], x - i)); fr += `M${P2(p)}l${f1(((j % 3) - 1) * 0.01 * k)} ${f1(0.05 * k)}`; }
  void P; return `<path d="${fr}" stroke="${INK}" stroke-width="${f1(0.03 * k)}" stroke-linecap="round"/><path d="${fr}" stroke="${M.sariEdge}" stroke-width="${f1(0.015 * k)}" stroke-linecap="round"/>` + blob([d], SA, cam, a, { sh: 0.04, w: w * 0.95 }) .replaceAll("@", "") + (void id, "");
}
function bagArt(q) {   // the cloth bag at her right hip
  const { J, k, cam, w, S, n, st } = q, s = q.s, sw = st.swing?.skirt?.o ?? [0, 0, 0], c3 = add(add(J.pelvis, mv(s.Rl, [-0.62, -0.42, 0.06])), mul(sw, 0.6)), c = cam.px(c3), rt = cam.dir(mv(s.Rl, [0, 0, 1])), wd = 0.1 + 0.34 * Math.abs(rt[0]) + 0.08, T = (x, y) => [c[0] + x * wd * k, c[1] + y * k], h = 0.36;
  const d = path([[...T(-0.92, -h), 1], T(0, -h + 0.03), [...T(0.92, -h), 1], T(1.05, 0.05), T(0.9, h), T(0, h + 0.05), T(-0.9, h), T(-1.05, 0.05)]), top = S.pt(-62, n - 1.2);
  const str = taperLine([top, [lerp(top[0], c[0], 0.6), lerp(top[1], c[1] - h * k, 0.5)], T(0, -h)], 0.1 * k, { a: 0, b: 0 }) + taperLine([top, [lerp(top[0], c[0], 0.6), lerp(top[1], c[1] - h * k, 0.5)], T(0, -h)], 0.065 * k, { a: 0, b: 0, col: M.bag });
  return { front: cam.z(c3) > cam.z(J.pelvis) - 0.12, svg: str + blob([d], BAG, cam, taperLine([T(-0.95, -h + 0.09), T(0, -h + 0.12), T(0.95, -h + 0.09)], w * 0.6, { a: 0, b: 0, col: M.bagD }) + [-0.5, 0.1, 0.6].map((x) => taperLine([T(x, -h + 0.14), T(x * 1.1, 0.05), T(x * 0.9, h * 0.7)], w * 0.7, { b: 0.8, col: M.bagD })).join("") + taperLine([T(-0.9, 0.2), T(0, 0.23), T(0.9, 0.2)], 0.05 * k, { a: 0, b: 0, col: M.sariEdgeD }), { sh: 0.04, w: w * 0.9 }) };
}
const bangles = (q) => { const A = onArm(q, q.fore), w = lineW(q.k); let s = ""; for (const a of [1.7, 1.77, 1.84, 1.91]) { const L = [-1.15, -0.5, 0, 0.5, 1.15].map((v) => { const e = A(a + 0.02 * (1 - v * v), v); return e?.p; }); if (!L.every(Boolean)) continue; s += taperLine(L, 0.062 * q.k, { a: 0, b: 0 }) + taperLine(L, 0.04 * q.k, { a: 0, b: 0, col: M.mbang }) + taperLine(L.slice(1, 3), 0.013 * q.k, { col: M.mbangL }); } void w; return s; };
export function makeMom(o = {}) {
  const prop = { ...grow(MAMA_PROP, 0.965) }, id = o.id ?? "mom", L = prop.shoulder - prop.hip;
  const shape = [[0.1, 0.44, 0.365], [0.18, 0.415, 0.34], [0.3, 0.375, 0.3], [0.54, 0.41, 0.33, 0.02], [0.76, 0.475, 0.37, 0.04], [0.94, 0.5, 0.325, 0.01], [1.05, 0.43, 0.262, -0.01], [1.13, 0.285, 0.205, -0.02], [1.19, 0.19, 0.172, -0.01]];
  return lean(person({
    id, kind: "woman", prop, handLen: 0.5, headSize: 1, skin: SK, hangOut: 0.17, neckR: 0.128, rings: ringsFor(prop, shape), waist: prop.hip + 0.38, skirtLen: 3.16, nb: "mom",
    faces: feelings(B0, MOM_EXPR, "calm", {}),
    top: { c: BL, marks: (q) => {
      const { S, n, w, iOf } = q, sk = [iOf(prop.hip + 0.2), iOf(prop.hip + 0.24 * L + 0.36)]; let s = shade(S, n, M.blouseD, 0.5);
      for (const [f, a, b] of [[-40, 0.45, 0.7], [-22, 0.45, 0.62], [150, 0.45, 0.66], [-150, 0.45, 0.68], [180, 0.45, 0.6]]) s += vline(S, f, n * a, n * b, M.blouseD, w, { b: 0.9 });
      s += `<path d="${S.strip(-180, 180, 0, sk[1], 6)}" fill="${M.skin}"/><path d="${S.strip(60, 122, 0, sk[1], 5)}${S.strip(-122, -60, 0, sk[1], 5)}" fill="${M.skinS}" opacity=".6"/>` + vline(S, 180, sk[0], sk[1], M.skinS, w * 1.4, { b: 0.7 }) + band(q, S, sk[1], sk[1] + 0.42, M.sariEdge) + hline(S, sk[1] + 0.21, M.blouseE, w * 0.5);
      return s + drape(q); } },
    skirt: { rings: skirtOf([[0, 0.37, 0.3], [0.12, 0.47, 0.39], [0.34, 0.49, 0.42], [0.7, 0.49, 0.43], [1, 0.56, 0.5]]), c: SA,
      back: (q) => (o.bag && !bagArt(q).front ? bagArt(q).svg : "") + pallu(q, false),
      over: (q) => (o.bag && bagArt(q).front ? bagArt(q).svg : ""),
      marks: (q) => {
        const { Q, m, w, k } = q; let s = shadeLow(Q, m, M.sariD, 0.5);
        // pleats in front: a fan of narrow folds tucked in at the waist
        for (let j = 0; j < 7; j++) { const f = -24 + j * 7.5; s += `<path d="${Q.strip((v) => f + 0.5 + (j - 3) * 1.6 * v, (v) => f + 3.2 + (j - 3) * 1.6 * v + 1.8 * v, m * 0.04, m * 0.985, 10, true)}" fill="${j % 2 ? M.sariL : M.sariD}" opacity="${j % 2 ? 0.75 : 0.9}"/>` + ((l) => (l ? `<path d="${path(l, false)}" fill="none" stroke="${dark(M.sariD, 0.25)}" stroke-width="${f1(w * 0.6)}" stroke-linecap="round"/>` : ""))(Q.line([0, 1, 2, 3, 4, 5].map((i) => [f + (j - 3) * 0.32 * i, m * (0.03 + 0.19 * i)]))); }
        s += folds(Q, m, M.sariD, [-165, -140, -112, 112, 138, 165, 84, -86, 60, -58], 0.8, 0.08) + folds(Q, m, M.sariL, [-152, -126, 126, 152, 72, -72, 98, -98], 0.6, 0.12);
        // pulled round the hip to the drape: long curved folds
        for (const [a, b, i0, i1] of [[-60, -150, 0.02, 0.34], [-50, -160, 0.05, 0.5], [70, 150, 0.03, 0.4], [60, 160, 0.08, 0.6]]) s += vline(Q, (v) => lerp(a, b, v), m * i0, m * i1, dark(M.sariD, 0.15), w * 0.8, { a: 0.3, b: 0.8 });
        // the red woven hem with two gold threads
        s += `<path d="${Q.strip(-180, 180, m * 0.94, m, 2)}" fill="${M.sariEdge}"/>` + hline(Q, m * 0.94, dark(M.sariEdgeD, 0.1), w * 0.6) + hline(Q, m * 0.956, M.sariL, w * 0.5) + hline(Q, m * 0.985, M.sariL, w * 0.4);
        const l = Q.line(Array.from({ length: 9 }, (_, i) => [lerp(-34, -44, i / 8), lerp(m * 0.02, m * 0.94, i / 8)])); if (l) s += taperLine(l, 0.075 * k, { a: 0, b: 0, col: M.sariEdge }) + taperLine(l, w * 0.4, { a: 0, b: 0, col: M.sariL });   // the free edge beside the pleats
        return s; } },
    collar: (q) => ({ front: openNeck(q, { W: 62, low: -0.05, side: 0.19, up: 0.12, edge: M.sariEdge }) + pallu(q, true) }),
    arm: { weld: 0.94, widths: [0.15, 0.13, 0.11, 0.092], cloth: () => SK, cuff: 0, ...(o.bangles === false ? {} : sleeves((q) => slim(bangles(q)))), over: { to: 0.6, widths: [0.185, 0.18, 0.172, 0.172], cloth: () => BL, cuff: 0.075, inside: (q) => { const A = onArm(q), L = [-1, 0, 1].map((v) => A(0.9, v)?.p).filter(Boolean); return L.length > 2 ? taperLine(L, 0.09 * q.k, { a: 0, b: 0, col: M.sariEdge }) + taperLine(L, 0.016 * q.k, { a: 0, b: 0, col: M.blouseE }) : ""; } } },
    foot: { w: 0.135, h: 0.18, ankle: 0.105, shaft: 0.105, up: 0.42, toes: true, sole: M.sandalD, marks: (z) => straps(M.sandal)(z), col: () => SK },
    head: (st, a) => momHead({ ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 7, owner: id }),
  }));
}
void smoothRings; void ringPts;
