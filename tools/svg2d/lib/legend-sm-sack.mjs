// The Sandman, new version: THE GLASS EYES, THE SACK, INSIDE THE SACK. O1 (Opus), 22 Dec 2026. Truth: key-I5 (marbles, hand, opening), sheet (sack).
// ============================== USAGE ==============================
//   import * as SK from "./legend-sm-sack.mjs";     SM.resetIds(); SM.mood(...) first in every frame.
//   marble({ x, y, r, col "brown" | "blue" | "green" | "grey", fleck: true (Emil's), look: [lx, ly], roll (deg), wide 0..1 (.35 sleepy, .75 awake, 1 scared), glow 0..1, t, seed, live: false }) -> STRING.
//       look is a TURN of the ball: 0,0 = at us, length 1 = 62 degrees, 1.5 = only a corner of the eye left, 2.5 = its blank back. A blink = look runs to 2.6 and back in 6-8 f. It darts by itself (live).
//   flyLight({ from, to, u, bow, r, col }) -> { svg, at }     13: an eye flies as a brown light with a tail.
//   sack({ x, y (its MIDDLE), k (px: the bag is 1 k wide and high, neck + frill .2 more), ang, open 0..1, string 0 tied .. 1 pulled loose, stringTo: [x, y] (a hand holds the string's end), bulge, glows 0..7, look: [x, y] screen px the glows follow,
//          pull: [dx, dy] in k (the neck is dragged there, the bag stretches: tug 22), swing (deg, about the neck), rim "left" | "right", t,
//          hole: { eye: "brown", u 0 empty .. 1 the eye has rolled in and looks at us, blink 0..1, at: [a, b] in k, r in k (.16), look } }) -> { svg, back, front, at }
//       open > 0: things that go INTO it stand between back (far rim, dark) and front (bag, near rim). For AWAY: k 800, hole r .16 = 130 px, at: [0, 0] and x, y = SP hole centre.
//       at: neck, mouth, stringEnd, gripTop, left, right, base, glows[], hole.
//   sackInside({ t, look: [x, y] px (all eyes), light 0..1 (falls in from above), zoom 1..9 (into the LEFT hero's pupil; zoomAt: [x, y] else), hero: { gone: { L, R } 0..1 (rolls off under the fold), blue: "L" | "R" (a blue one lies in that place), look },
//          hand: { on: "L" | "R", u 0..1 (comes down), grab 0..1 (closes on a ball), col = "blue", wiggle } }) -> { svg, back, front, at: { L, R, pupil } }     mood "sack". Another hand (K1's) goes between back and front.
//       21A: hero { gone: { L: 1, R: u }, blue: "L" } while she reaches; from grab > .05 on leave `blue` out: the hand carries the ball.
//   lookUp({ t, open 0..1 (0 = black, opens like a lid), hand: { x, y (wrist), k 900, ang, wiggle 0..1, grab 0..1 (fist), root: [x, y] } | null, dark 0..1 (fingers close; 1 = black up to exactly x 540), clinkers 0..1, look }) -> { svg, at: { wrist, tip, palm, thumb } }     mood "sack" (it sets it again itself).
//       folk: () => ({ behind, over }): who looks in through the opening: svg behind the sack's rim, over = in front of the rim (fingers on it), top = over the hand too (her face over her own shoulder). Set your own SM.mood in it; "sack" is set again after.
//       As proofed: open t/.45; hand y 60 -> 760 and k 640 -> 900 in 0.6 s, then wiggle 1. 19: grab 0 -> 1 in .45, dark in .5, hand to x 760, y 620.
//   girlHand({ x, y, k, ang, side, fold, wiggle, t, root, pal }) -> { svg, hand, sleeve, at }   her palm from below, the one lookUp uses.
//   Tools other files borrow: path, poly, sample, tubePts, line, fill, inked, clip, rot, circ, ease, ss, jit, dotRow, checkBand.
//   Size: marble r 40 = 2 KB, r 170 = 8 KB; sack 15-30 KB; sackInside 200 KB; lookUp 185 KB.
// Deterministic: seeds and t only.
import * as SM from "./legend-sm-look.mjs";
const { M, E, hash, mix, clamp, lerp } = SM;
// ---------------------------------------------------------------- tools (shared with owl-children + nest)
export const D = Math.PI / 180, TAU = Math.PI * 2;
export const r1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ss = (a, b, v) => ease((v - a) / (b - a));
export const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const g = (v) => { const q = String(r1(v)).replace(/^(-?)0\./, "$1."); return q[0] === "-" ? q : " " + q; };
// a curve through hand-typed points; [x, y, 1] = a cut corner
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`;
  for (let i = 0; i < last; i++) {
    const a = at(i), b = at(i + 1), ex = r1(b[0]), ey = r1(b[1]);
    if (a[2] && b[2]) { d += "l" + (g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey; continue; }
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35, t0 = tan(i, 1), t1 = tan(i + 1, -1);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
export const poly = (P, closed = true) => { let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}l`; for (let i = 1; i < P.length; i++) { const x = r1(P[i][0]), y = r1(P[i][1]); d += g(x - cx) + g(y - cy); cx = x; cy = y; } return d + (closed ? "Z" : ""); };
export function sample(P, st = 4) {
  const N = P.length, out = [], at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let q = 0; q < st; q++) { const u = q / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((z) => 0.5 * (2 * b[z] + (c[z] - a[z]) * u + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * u2 + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
// a soft tube round a centre line: w = [root, ..., tip] half widths, or a function of s
export function tubePts(C, w, { tip = true, root = false } = {}) {
  const W = typeof w === "function" ? w : (s) => { const q = s * (w.length - 1), i = Math.min(w.length - 2, Math.floor(q)); return lerp(w[i], w[i + 1], ease(q - i)); };
  const N = C.length, L = [], R = []; let a = 0;
  for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const h = W(i / (N - 1)), s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h, C[i][1] - c * h]); R.push([C[i][0] - s * h, C[i][1] + c * h]); }
  const cap = (p, an, h) => [-0.75, 0, 0.75].map((v) => [p[0] + Math.cos(an + v) * h * 0.97, p[1] + Math.sin(an + v) * h * 0.97]);
  const a0 = Math.atan2(C[1][1] - C[0][1], C[1][0] - C[0][0]) + Math.PI, fl = (p) => [p[0], p[1], 1];
  if (!tip) { L[N - 1] = fl(L[N - 1]); R[N - 1] = fl(R[N - 1]); } if (!root) { L[0] = fl(L[0]); R[0] = fl(R[0]); }
  return [...L, ...(tip ? cap(C[N - 1], a, W(1)) : []), ...R.reverse(), ...(root ? cap(C[0], a0, W(0)) : [])];
}
export const line = (d, col, w, op) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${op != null && op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const fill = (d, f, op) => `<path d="${d}" fill="${f}"${op != null && op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const inked = (d, f, w, col = E.ink) => `<path d="${d}" fill="${f}" stroke="${col}" stroke-width="${r1(w)}" stroke-linejoin="round"/>`;
export const clip = (d) => { const id = SM.uid("c"); return [`<clipPath id="${id}"><path d="${d}"/></clipPath>`, `clip-path="url(#${id})"`]; };
export const rot = (p, a, c = [0, 0]) => { const s = Math.sin(a * D), k = Math.cos(a * D), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; };
const circ = (x, y, r, f, op) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${f}"${op != null && op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export { circ };

// ---------------------------------------------------------------- the marble
// One turn of the look = 62 degrees of the ball; |look| 3 = the back of the ball. The painted eye (almond of milk glass + iris) lies ON the ball and turns with it.
const TURN = 62;
export const RISE = { brown: ["brown", "brownD", "brownL"], blue: ["blue", "blueD", "blueL"], green: ["green", "greenD", "greenL"], grey: ["grey", "greyD", "greyL"] };
export function marble(o = {}) {
  const { x = 540, y = 960, r = 40, col = "brown", fleck = false, glow = 0.5, roll = 0, wide = 0.6, t = 0, seed = 1 } = o;
  let [lx, ly] = o.look ?? [0, 0];
  // the smallest life: tiny seeded darts (0.4 .. 1 s apart), never a slide
  if (o.live !== false) { const q = Math.floor(t * 1.4 + hash(seed) * 5); lx += jit(seed * 7 + q, 0.05); ly += jit(seed * 11 + q, 0.04); }
  const len = Math.hypot(lx, ly), a = Math.min(len, 2.9) * TURN * D, ax = len ? lx / len : 1, ay = len ? ly / len : 0, ca = Math.cos(a), sa = Math.sin(a), cr = Math.cos(roll * D), sr = Math.sin(roll * D);
  // eye angles (u right, v down, radians) on the ball -> screen
  const P = (u, v) => { let X = Math.sin(u) * Math.cos(v), Y = Math.sin(v), Z = Math.cos(u) * Math.cos(v); [X, Y] = [X * cr - Y * sr, X * sr + Y * cr];
    const p = X * ax + Y * ay, q = -X * ay + Y * ax, p2 = p * ca + Z * sa, z = Z * ca - p * sa; let X2 = p2 * ax - q * ay, Y2 = p2 * ay + q * ax; if (z < 0) { const l = Math.hypot(X2, Y2) || 1; X2 /= l; Y2 /= l; } return [x + X2 * r, y + Y2 * r, 0, z]; };
  const big = r > 90, midd = r > 47, G1 = mix(M.glass, M.glassS, 0.42), G2 = mix(M.glassS, E.ink, 0.25), C = RISE[col] ?? RISE.brown, [iris, irisD, irisL] = C.map((k) => M[k]), lw = Math.max(1.6, Math.min(9, r * 0.06 + 0.8));
  let s = "";
  if (glow > 0) s += (midd ? [[1.62, 0.1], [1.36, 0.16], [1.16, 0.26]] : [[1.5, 0.16], [1.2, 0.28]]).map(([q, op]) => circ(x, y, r * q * (0.96 + 0.04 * Math.sin(t * 1.7 + seed)), E.glow, op * glow)).join("");
  const [cd, cu] = clip(`M${r1(x - r)} ${r1(y)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0`);
  s += circ(x, y, r, G1);
  s += cd + `<g ${cu}>`;
  s += circ(x - r * 0.16, y - r * 0.2, r * 1.02, mix(G1, M.glassL, 0.12));
  s += `<path fill-rule="evenodd" fill="${G2}" opacity=".75" d="M${r1(x - 2 * r)} ${r1(y - 2 * r)}h${r1(4 * r)}v${r1(4 * r)}h${r1(-4 * r)}ZM${r1(x - 1.12 * r)} ${r1(y - r * 0.16)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0Z"/>`;
  if (big) s += ornament(P, r, E.sand, seed, o.orn);
  // the almond
  const wu = 1.12, up = lerp(0.42, 0.86, wide), lo = lerp(0.4, 0.72, wide), cen = P(0, 0), N = r > 250 ? 24 : big ? 13 : midd ? 10 : 8, al = [];
  const edge = (u, h) => h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u) / wu, 2.1)), 0.72);
  for (let i = 0; i <= N; i++) { const u = lerp(-wu, wu, i / N); al.push(P(u, -edge(u, up) - 0.02)); }
  for (let i = N - 1; i > 0; i--) { const u = lerp(-wu, wu, i / N); al.push(P(u, edge(u, lo))); }
  const alv = onBall(al, x, y, r), seen = alv.length > 2;
  if (seen) {
    const ad = poly(alv), [ed, eu] = clip(ad);
    s += fill(ad, M.ball) + ed + `<g ${eu}>`;
    const ring = (ra, n = r > 250 ? 40 : big ? 20 : midd ? 14 : 10, dv = 0.02) => { const q = []; let vis = false; for (let i = 0; i < n; i++) { const an = i / n * TAU, p = P(Math.cos(an) * ra, Math.sin(an) * ra + dv); if (p[3] > 0) vis = true; q.push(p); } if (!vis) return ""; const v = onBall(q, x, y, r); return v.length > 2 ? poly(v) : ""; };
    const I = 0.6, pu = lerp(0.27, 0.2, o.lightIn ?? 0);
    const iD = ring(I); if (iD) {
      s += fill(iD, irisD) + fill(ring(I * 0.86), iris);
      if (midd) { // the iris: light rays, dark rays, a light lower crescent
        const n = r > 160 ? 30 : big ? 16 : 8; let a1 = "", a2 = "";
        for (let i = 0; i < n; i++) { const an = (i + jit(seed + i, 0.3)) / n * TAU, r0 = lerp(pu, I, 0.12 + 0.16 * hash(seed + i * 3)), rr = lerp(pu, I, 0.66 + 0.24 * hash(seed + i * 5)), p = P(Math.cos(an) * r0, Math.sin(an) * r0 + 0.02), q = P(Math.cos(an) * rr, Math.sin(an) * rr + 0.02); if (p[3] < 0 || q[3] < 0) continue; const d = `M${r1(p[0])} ${r1(p[1])}L${r1(q[0])} ${r1(q[1])}`; if (i % 2) a1 += d; else a2 += d; }
        const low = []; for (let i = 0; i <= 8; i++) { const an = lerp(0.35, 2.6, i / 8); low.push(P(Math.cos(an) * I * 0.8, Math.sin(an) * I * 0.8 + 0.02)); } for (let i = 8; i >= 0; i--) { const an = lerp(0.35, 2.6, i / 8), q = I * (0.8 - 0.26 * Math.sin(i / 8 * Math.PI)); low.push(P(Math.cos(an) * q, Math.sin(an) * q + 0.02)); }
        s += fill(poly(low), irisL, 0.75) + (a1 ? line(a1, irisL, r * 0.022 + 0.5, 0.9) : "") + (a2 ? line(a2, irisD, r * 0.026 + 0.5, 0.85) : "");
      }
      if (fleck) { const q = [[0.17, 0.25], [0.3, 0.24], [0.48, 0.29], [0.44, 0.36], [0.38, 0.42], [0.31, 0.46], [0.22, 0.36]].map(([u, v]) => P(u, v)); s += fill(r > 14 ? path(q) : poly(q), E.fleck); if (midd) for (const [u, v, q2] of [[-0.3, 0.36, 0.028], [-0.1, 0.44, 0.022], [0.42, -0.14, 0.026], [0.05, 0.38, 0.018]]) { const p = P(u, v); if (p[3] > 0) s += circ(p[0], p[1], r * q2, E.fleck); } }
      s += fill(ring(pu, midd ? 20 : 10), E.pupil);
    }
    // the lid shadow of the almond's upper edge, a hard step
    const lid = al.slice(0, N + 1), lid2 = []; for (let i = N; i >= 0; i--) { const u = lerp(-wu, wu, i / N); lid2.push(P(u, -edge(u, up) * 0.72 + 0.0)); }
    if (midd) s += fill(poly([...lid, ...lid2]), M.glassS, 0.38) + (big ? line(path(al.slice(N + 2, 2 * N - 1), false), M.ballS, r * 0.045, 0.8) : "");
    s += "</g>";
    s += line(ad, E.ink, lw * (big ? 0.72 : 0.8)) + (midd ? line(path(al.slice(0, N + 1), false), E.ink, lw * 1.15) : "");
  }
  // the glass over it: a cool band low right, warm light from its own glow low left
  if (midd) { const arc = (q, a0, a1, w) => { const A = [], B = []; for (let i = 0; i <= 8; i++) { const an = lerp(a0, a1, i / 8) * D; A.push([x + Math.cos(an) * r * q, y + Math.sin(an) * r * q]); B.unshift([x + Math.cos(an) * r * (q - w * Math.sin(i / 8 * Math.PI)), y + Math.sin(an) * r * (q - w * Math.sin(i / 8 * Math.PI))]); } return path([...A, ...B.slice(1, -1)]); };
    s += fill(arc(0.93, 12, 82, 0.09), o.rimCol ?? M.glassL, 0.62) + fill(arc(0.93, 112, 150, 0.06), E.glow, 0.35 + 0.4 * glow); }
  s += "</g>";
  s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="none" stroke="${E.ink}" stroke-width="${r1(lw)}"/>`;
  if (midd) s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r - lw * 0.9)}" fill="none" stroke="${M.glassL}" stroke-width="${r1(lw * 0.5)}" opacity=".45"/>`;
  // light points: a window-shaped streak on the glass (stays put when the eye turns) + one pin in the pupil
  const hx = x - r * 0.5, hy = y - r * 0.56;
  s += `<ellipse cx="${r1(hx)}" cy="${r1(hy)}" rx="${r1(r * 0.24)}" ry="${r1(r * 0.105)}" fill="${E.glint}" transform="rotate(-42 ${r1(hx)} ${r1(hy)})"/>`;
  if (midd) s += circ(x - r * 0.74, y - r * 0.26, r * 0.045, E.glint);
  if (seen && cen[3] > 0.15) { const p = P(-0.1, -0.1); s += circ(p[0], p[1], r * 0.075 + 0.4, E.glint); }
  return s;
}
// the part of a shape on the ball that faces us: cut at the ball's edge, closed along it
function onBall(P, x, y, r) {
  const N = P.length; if (P.every((p) => p[3] >= 0)) return P;
  let st = P.findIndex((p, i) => p[3] >= 0 && P[(i + N - 1) % N][3] < 0); if (st < 0) return [];
  const rim = (a, b) => { const u = a[3] / (a[3] - b[3] || 1), X = lerp(a[0], b[0], u) - x, Y = lerp(a[1], b[1], u) - y, l = Math.hypot(X, Y) || 1; return Math.atan2(Y / l, X / l); };
  const out = []; let i = 0; for (; i < N; i++) { const p = P[(st + i) % N]; if (p[3] < 0) break; out.push(p); }
  const a0 = rim(P[(st + N - 1) % N], P[st]), a1 = rim(P[(st + i - 1) % N], P[(st + i) % N]); let da = a0 - a1; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
  for (let q = 0; q <= 8; q++) { const an = a1 + da * q / 8; out.push([x + Math.cos(an) * r * 1.01, y + Math.sin(an) * r * 1.01, 0, 0]); }
  return out;
}
// a faint painted spray low on the glass, only on the big ones; it lies on the ball and turns with it
function ornament(P, r, col, seed, op = 0.42) {   // op: marble({ orn }), how strong the painted leaves stand on the glass
  let s = ""; const leaf = (u, v, an, l) => { const c = Math.cos(an), q = Math.sin(an), w = l * 0.3, p = [[0, 0], [l * 0.5, -w], [l, 0], [l * 0.5, w]].map(([a, b]) => P(u + a * c - b * q, v + a * q + b * c)); return p.every((z) => z[3] > 0.05) ? path(p) : ""; };
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const u = sd * (0.34 + i * 0.24), v = 1.16 - i * 0.07; s += leaf(u, v, sd > 0 ? -0.95 : -2.19, 0.25) + (i < 3 ? leaf(u + sd * 0.06, v + 0.03, sd > 0 ? 0.35 : 2.79, 0.17) : ""); }
  for (let i = 0; i < 6; i++) s += leaf(0, 1.1, i / 6 * TAU + 0.5, 0.18);
  return s ? (op > 0.6 ? `<path d="${s}" fill="none" stroke="${E.ink}" stroke-width="${r1(r * 0.035)}" stroke-linejoin="round" opacity=".45"/>` : "") + fill(s, op > 0.6 ? mix(col, E.sandL, 0.35) : col, op) : "";
}
// 13: an eye flies out of the dark: a brown light with a short tail. from, to [x, y], u 0..1; bow = how far the way bends (px); r = 26
export function flyLight({ from = [330, 1000], to = [760, 1100], u = 0.5, bow = -160, r = 26, col = "brown", t = 0, seed = 1, fleck = true } = {}) {
  const at = (v) => { v = clamp(v); const mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2 + bow, q = 1 - v; return [q * q * from[0] + 2 * q * v * mx + v * v * to[0], q * q * from[1] + 2 * q * v * my + v * v * to[1]]; };
  const e = u, p = at(e), C = []; for (let i = 0; i <= 7; i++) C.push(at(e - 0.3 * i / 7));
  let s = ""; if (u > 0.02 && Math.hypot(C[7][0] - p[0], C[7][1] - p[1]) > 6) for (const [w, c, op] of [[1.1, E.sandD, 0.35], [0.7, E.glow, 0.55], [0.3, E.sandL, 0.9]]) s += fill(path(tubePts(C, (q) => r * w * (1 - q) + 0.5, { tip: false })), c, op);
  for (let i = 0; i < 5; i++) { const q = at(e - 0.08 - i * 0.06); if (u > 0.1) s += circ(q[0] + jit(seed + i, r), q[1] + jit(seed + i * 3, r), 2.5 + 2 * hash(i), E.sandL, 0.9); }
  return { svg: s + marble({ x: p[0], y: p[1], r, col, fleck, glow: 1, look: [Math.sin(u * 9) * 0.7, Math.cos(u * 7) * 0.5], roll: u * 200, wide: 0.9, t, seed }), at: p };
}

// ---------------------------------------------------------------- cloth marks
const W0 = SM.W, H0 = SM.H;
// a row of gold dots / a woven check band / little flowers along a curve C (points)
export function dotRow(C, r, gap, col, op = 0.85) { const S = sample(C, 8); let acc = 0, s = ""; for (let i = 1; i < S.length; i++) { const L = Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); let d = gap - acc; while (d <= L) { const u = d / L; s += `M${r1(lerp(S[i - 1][0], S[i][0], u))} ${r1(lerp(S[i - 1][1], S[i][1], u))}h.1`; d += gap; } acc = L - (d - gap); } return line(s, col, r * 2, op); }
export function checkBand(C, w, col, op = 0.8, rows = 2) { const S = sample(C, 6), P = [S[0]]; let acc = 0; for (let i = 1; i < S.length; i++) { acc += Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); if (acc >= w) { P.push(S[i]); acc = 0; } }
  const nr = (i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w]; }; let s = "";
  for (let i = 0; i < P.length - 1; i++) { const m = nr(i), q = nr(i + 1); for (let j = 0; j < rows; j++) if ((i + j) % 2) s += poly([[P[i][0] + m[0] * j, P[i][1] + m[1] * j], [P[i + 1][0] + q[0] * j, P[i + 1][1] + q[1] * j], [P[i + 1][0] + q[0] * (j + 1), P[i + 1][1] + q[1] * (j + 1)], [P[i][0] + m[0] * (j + 1), P[i][1] + m[1] * (j + 1)]]); } return fill(s, col, op); }
const flower = (x, y, r) => { let s = ""; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; s += circ(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.45, E.sandD); } return s + circ(x, y, r * 0.32, M.sackD); };
const stitch = (d, w, col = M.sackL) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-dasharray="${r1(w * 3.4)} ${r1(w * 3)}" stroke-linecap="round"/>`;

// ---------------------------------------------------------------- the sack (outside)
const GL = [[-0.2, 0.06, 0.1], [0.17, 0.2, 0.115], [0.03, -0.17, 0.075], [-0.27, 0.29, 0.07], [0.33, -0.03, 0.07], [-0.02, 0.38, 0.065], [0.36, 0.24, 0.05]];
export function sack(o = {}) {
  const { x = 540, y = 1000, k = 500, ang = 0, open = 0, string = 0, bulge = 0.3, look = null, hole = null, swing = 0, pull = null, t = 0, seed = 1 } = o;
  const n = clamp(o.glows ?? 3, 0, GL.length), px = pull?.[0] ?? 0, py = pull?.[1] ?? 0, br = Math.sin(t * 1.3 + seed) * 0.006;
  // local -> screen: hangs from its neck; the pull stretches the upper half toward the hand
  const L = (p) => { let [a, b] = p; const u = clamp((0.45 - b) / 1.05); a += px * u * u; b += py * u * u; [a, b] = rot([a, b], swing * (1 - 0), [px, -0.52 + py]); [a, b] = rot([a, b], ang); return [x + a * k, y + b * k, p[2]]; };
  const P = (A) => A.map(L), w = lerp(0.115, 0.36, ease(open)), ry = lerp(0.03, 0.13, ease(open)), ty = lerp(-0.66, -0.6, open), lw = clamp(k * 0.0125, 2.6, 8);
  const b2 = 1 + bulge * 0.06 + br, pl = Math.hypot(px, py) * 0.12;
  const body = [[-w * 0.98, -0.5], [-0.27 - open * 0.12, -0.44 + open * 0.06], [-0.43 * b2, -0.24], [-0.52 * b2 + pl, 0.04], [-0.47 * b2 + pl, 0.31], [-0.27, 0.485], [-0.02, 0.51 + bulge * 0.02], [0.27, 0.48], [0.47 * b2 - pl, 0.29], [0.53 * b2 - pl, 0.03], [0.44 * b2, -0.23], [0.28 + open * 0.12, -0.42 + open * 0.06], [w * 0.98, -0.5]];
  const rimF = [], rimB = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12, q = 1 + 0.12 * jit(seed + i * 3) + (i % 2 ? 0.1 : -0.06); rimF.push([Math.cos(a) * -w * 1.12 * q, ty + Math.sin(a) * ry * q]); rimB.push([Math.cos(a) * w * 1.1 * q, ty - Math.sin(a) * ry * q]); }
  // back: far rim and the dark inside
  let back = ""; if (open > 0.02) { back = inked(path(P([[-w, -0.5], ...rimB.slice().reverse(), [w, -0.5]])), M.sackS, lw) + fill(path(P([...rimB.slice(1, -1).map(([a, b]) => [a * 0.92, b + 0.02]), ...rimF.slice(1, -1).map(([a, b]) => [a * 0.92, b])])), M.sackD) + fill(path(P([[-w * 0.8, ty], [0, ty - ry * 0.5], [w * 0.8, ty], [w * 0.8, -0.4], [-w * 0.8, -0.4]])), E.pupil, 0.75);
    if (open > 0.4) for (const [a, b, q] of [[-0.5, 0.02, 0.05], [0.35, 0.05, 0.045], [-0.05, 0.07, 0.055]]) { const c = L([a * w, ty + b + 0.02]); back += circ(c[0], c[1], q * k * 1.5, E.glow, 0.18 * open) + circ(c[0], c[1], q * k * 0.8, E.glow, 0.75 * open) + circ(c[0], c[1], q * k * 0.42, E.sandL, 0.9 * open); } }
  const bd = path(P(body)), [cd, cu] = clip(bd); let s = inked(bd, M.sack, lw * 2) + cd + `<g ${cu}>`;
  // tone: a hard shadow low right, lit shoulder upper left
  s += fill(path(P([[0.6, -0.5], [0.24, -0.46], [0.36, -0.16], [0.4, 0.1], [0.27, 0.31], [0.02, 0.4], [-0.3, 0.385], [-0.6, 0.24], [-0.6, 0.7], [0.7, 0.7]])), M.sackS, 0.92);
  s += fill(path(P([[-0.24, -0.43], [-0.42, -0.2], [-0.49, 0.03], [-0.44, 0.02], [-0.34, -0.2], [-0.17, -0.38]])), M.sackL, 0.6);
  // patches of other cloths, sewn on
  const PT = [[[-0.5, -0.12, 1], [-0.28, -0.22, 1], [-0.12, -0.05, 1], [-0.24, 0.12, 1], [-0.5, 0.08, 1]], [[0.06, -0.36, 1], [0.3, -0.3, 1], [0.27, -0.09, 1], [0.07, -0.12, 1]], [[-0.14, 0.2, 1], [0.08, 0.14, 1], [0.19, 0.33, 1], [0.03, 0.47, 1], [-0.16, 0.4, 1]], [[0.3, 0.05, 1], [0.56, 0.02, 1], [0.5, 0.3, 1], [0.33, 0.25, 1]]];
  PT.forEach((A, i) => { const d = path(P(A)), c = [mix(M.sack, M.sackS, 0.5), mix(M.sack, M.sackL, 0.45), mix(M.sack, M.sackL, 0.3), mix(M.sackS, M.sackD, 0.4)][i], [e, u] = clip(d), m = A.reduce((a, b) => [a[0] + b[0] / A.length, a[1] + b[1] / A.length], [0, 0]); s += fill(d, c) + e + `<g ${u}>`;
    if (i === 1) for (const q of [-0.09, -0.03, 0.03, 0.09]) s += line(poly(P([[m[0] - 0.2, m[1] + q], [m[0] + 0.2, m[1] + q + 0.03]]), false) + poly(P([[m[0] + q, m[1] - 0.2], [m[0] + q - 0.02, m[1] + 0.2]]), false), M.sackS, k * 0.016, 0.5);
    if (i === 2) for (const [a, b] of [[-0.08, 0.27], [0.04, 0.24], [0.08, 0.36], [-0.03, 0.38], [-0.13, 0.36]]) { const f = L([a, b]); s += flower(f[0], f[1], k * 0.024); }
    if (i === 0) s += dotRow(P([[-0.5, -0.02], [-0.3, -0.05], [-0.16, -0.02]]), k * 0.008, k * 0.035, E.sandD, 0.8) + dotRow(P([[-0.5, 0.04], [-0.3, 0.02], [-0.18, 0.05]]), k * 0.008, k * 0.035, E.sandD, 0.8);
    s += "</g>" + line(d, E.ink, lw * 0.55) + stitch(path(P(A.map(([a, b]) => [m[0] + (a - m[0]) * 0.86, m[1] + (b - m[1]) * 0.86]))), k * 0.006); });
  // folds from the neck, creases, darns
  let f = ""; for (const [a, b, c, d] of [[-0.7, -0.32, -0.24, 0.5], [-0.25, -0.12, -0.22, 0.6], [0.2, 0.05, -0.24, 0.4], [0.62, 0.3, -0.27, 0.5]]) f += path(P(tubePts(sample([[a * w, -0.5], [a * w * 1.2 + b * 0.25, -0.4], [b, c]], 4), [0.008 + d * 0.012, 0.002]))); s += fill(f, M.sackD, 0.9);
  s += line(path(P([[-0.4, 0.33], [-0.27, 0.36], [-0.17, 0.44]]), false) + path(P([[0.22, 0.02], [0.27, 0.12], [0.24, 0.2]]), false) + path(P([[-0.1, -0.2], [-0.02, -0.15], [0.03, -0.19]]), false), M.sackD, lw * 0.6);
  for (const [a, b] of [[-0.33, 0.36], [-0.22, 0.4], [0.25, 0.08], [0.255, 0.15]]) s += line(poly(P([[a - 0.018, b + 0.02], [a + 0.018, b - 0.02]]), false), M.sackR, k * 0.006);
  // the eyes inside press round and warm against the cloth; the darker spot is where each one looks
  const at = { glows: [] };
  for (let i = 0; i < n; i++) { const [a, b, q] = GL[i], c0 = L([a, b]); if (hole && Math.hypot(a - (hole.at?.[0] ?? -0.04), b - (hole.at?.[1] ?? 0.06)) < (hole.r ?? 0.16) + q * 1.3) continue; let dx = Math.sin(t * 0.7 + i * 2), dy = Math.cos(t * 0.6 + i); if (look) { const l = Math.hypot(look[0] - c0[0], look[1] - c0[1]) || 1; dx = (look[0] - c0[0]) / l; dy = (look[1] - c0[1]) / l; }
    const c = [c0[0] + dx * k * 0.03, c0[1] + dy * k * 0.03], R = q * k * (0.86 + 0.03 * Math.sin(t * 2.1 + i * 1.7)); at.glows.push(c);
    s += circ(c[0], c[1], R * 1.95, E.halo, 0.14) + circ(c[0], c[1], R * 1.5, E.glow, 0.24) + circ(c[0], c[1], R * 1.08, E.sandD) + circ(c[0], c[1], R * 0.94, E.glow) + circ(c[0] + dx * R * 0.14, c[1] + dy * R * 0.14, R * 0.68, E.sandL) + circ(c[0] + dx * R * 0.36, c[1] + dy * R * 0.36, R * 0.33, M.sack, 0.85) + circ(c[0] + dx * R * 0.4, c[1] + dy * R * 0.4, R * 0.15, M.sackD);
    s += line(path([[c[0] - R * 1.2, c[1] + R * 0.5], [c[0] - R * 0.5, c[1] + R * 1.16], [c[0] + R * 0.5, c[1] + R * 1.14]], false), M.sackD, lw * 0.5, 0.8); }
  s += "</g>";
  // the hole: dark, threads across its edge, an eye rolls into it and looks back
  if (hole) { const c = hole.at ?? [-0.04, 0.06], q = (hole.r ?? 0.16), A = [], O = []; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, z = q * (1 + 0.1 * jit(seed + i * 7) + (i % 2 ? 0.07 : -0.05)); A.push([c[0] + Math.cos(a) * z, c[1] + Math.sin(a) * z * 0.94, i % 3 ? 0 : 1]); O.push([c[0] + Math.cos(a) * (z + 0.028 + 0.012 * hash(i)), c[1] + Math.sin(a) * (z + 0.028) * 0.94]); }
    const hd = path(P(A)), [e, u] = clip(hd), m = L(c), R = q * k, U = clamp(hole.u ?? 1), bl = clamp(hole.blink ?? 0), sh = (1 - ease(U)) * 1.9; at.hole = m;
    s += fill(path(P(O)), M.sackL) + line(path(P(O)), E.ink, lw * 0.5) + fill(hd, E.pupil) + e + `<g ${u}>`;
    if (U > 0.01) s += marble({ x: m[0] + sh * R + bl * R * 0.16, y: m[1] + R * (0.06 + sh * 0.1), r: R * 0.93, col: hole.eye ?? "brown", fleck: hole.fleck ?? true, glow: 0.8, look: [(1 - ease(U)) * 2.6 + bl * 2.6 + (hole.look?.[0] ?? 0) * (1 - bl), (hole.look?.[1] ?? 0) * (1 - bl)], wide: hole.wide ?? 0.85, t, seed: 5 });
    s += fill(path(P([[c[0] - q * 1.2, c[1] - q * 1.2], [c[0] + q * 1.2, c[1] - q * 1.2], [c[0] + q * 1.1, c[1] - q * 0.7], [c[0], c[1] - q * 0.72], [c[0] - q * 1.1, c[1] - q * 0.4]])), E.pupil, 0.4) + "</g>" + line(hd, E.ink, lw * 0.9);
    let th = ""; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + jit(seed + i, 0.25), l = q * (0.12 + 0.42 * hash(seed + i * 5) ** 2), b = a + jit(i + 3, 0.5), sw = Math.sin(t * 2 + i) * 0.008; th += path(P([[c[0] + Math.cos(a) * q * 1.04, c[1] + Math.sin(a) * q], [c[0] + Math.cos(b) * (q - l * 0.5), c[1] + Math.sin(b) * (q - l * 0.5) + 0.012], [c[0] + Math.cos(b + 0.15) * (q - l) + sw, c[1] + Math.sin(b + 0.15) * (q - l) + 0.03]]), false); }
    s += line(th, E.ink, k * 0.013) + line(th, M.sackR, k * 0.007); }
  s += o.rim === "left" ? line(path(P(body.slice(1, 6).map(([a, b]) => [a + 0.012, b])), false), E.moonRim, lw * 0.6, 0.8) : o.rim === "right" ? line(path(P(body.slice(7, 12).map(([a, b]) => [a - 0.012, b])), false), E.moonRim, lw * 0.6, 0.8) : "";
  // the neck: a gathered frill over the rope (or the front lip of the open mouth)
  const frill = open > 0.02 ? [[-w * 1.0, -0.47], ...rimF, [w * 1.0, -0.47], [0, -0.43 + open * 0.02]] : [[-w, -0.5], [-0.17, -0.6], [-0.2, -0.69], [-0.1, -0.665], [-0.045, -0.72], [0.02, -0.67], [0.1, -0.71], [0.14, -0.655], [0.2, -0.66], [0.155, -0.57], [w, -0.5]];
  s += inked(path(P(frill)), open > 0.02 ? M.sack : mix(M.sack, M.sackL, 0.4), lw) + line([-0.6, -0.1, 0.4, 0.7].map((a) => path(P([[a * w, -0.5], [a * w * 1.15, ty + ry * 0.9]]), false)).join(""), M.sackD, lw * 0.7);
  const rp = (dy, h) => path(P(tubePts(sample([[-w * 1.08, -0.5 + dy], [0, -0.472 + dy + open * 0.03], [w * 1.08, -0.5 + dy]], 4), [h, h], { root: true })));
  if (string < 0.98) { const lo = string * 0.03; s += inked(rp(0.012 + lo, 0.016), M.sackR, lw * 0.7) + (string < 0.5 ? inked(rp(-0.02, 0.015), mix(M.sackR, M.sackS, 0.25), lw * 0.7) : ""); }
  // bow + ends; pulled loose it falls open into one long loop that hangs down
  const u = ease(string), dr = Math.sin(t * 1.9) * 0.012, kn = [0.03, -0.49 + u * 0.03], rope = (A, h = 0.012) => { const c = path(P(sample(A, 5)), false); return line(c, E.ink, k * h * 2 + lw) + line(c, M.sackR, k * h * 2) + `<path d="${c}" fill="none" stroke="${M.sackS}" stroke-width="${r1(k * h * 1.6)}" stroke-dasharray="${r1(k * 0.005)} ${r1(k * 0.018)}"/>`; };
  const mx = (a, b) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], hand = o.stringTo ? (() => { const q = rot([(o.stringTo[0] - x) / k, (o.stringTo[1] - y) / k], -ang); return rot(q, -swing, [px, -0.52 + py]); })() : null;
  const e1 = hand ?? mx([-0.13 + dr, -0.26], [-0.32 + dr, -0.02]);
  s += rope([kn, mx([-0.05, -0.42], [-0.2, -0.36]), e1]) + rope([kn, [0.11, -0.42], mx([0.14 + dr, -0.24], [0.2 + dr, -0.08])]);
  if (u < 0.6) s += rope([kn, [0.12, -0.57 + u * 0.1], [0.19, -0.5 + u * 0.12], kn], 0.011) + rope([kn, [-0.08, -0.58 + u * 0.1], [-0.15, -0.52 + u * 0.12], kn], 0.011);
  const kp = L(kn); if (string < 0.98) s += `<ellipse cx="${r1(kp[0])}" cy="${r1(kp[1])}" rx="${r1(k * 0.027)}" ry="${r1(k * 0.022)}" fill="${M.sackR}" stroke="${E.ink}" stroke-width="${r1(lw * 0.8)}"/>`;
  Object.assign(at, { neck: L([0, -0.5]), mouth: L([0, ty]), stringEnd: L(e1), base: L([0, 0.5]), gripTop: L([0, -0.6]), left: L([-0.5, 0.1]), right: L([0.5, 0.1]) });
  return { svg: back + s, back, front: s, at };
}

// ---------------------------------------------------------------- hands seen from inside (soft mittens, girl's; 1 = wrist .. finger tips)
// kind "palm": the open palm from below (key-I5); "back": the back of the hand from above, closing round a ball. fold 0 = spread .. 1 = fist
const HANDS = { palm: { palm: [[-0.2, -0.04], [-0.24, 0.14], [-0.27, 0.34], [-0.23, 0.5], [-0.05, 0.58], [0.15, 0.56], [0.26, 0.44], [0.27, 0.26], [0.22, 0.08], [0.19, -0.04]],
  F: [[-0.19, 0.42, 128, 0.37, 0.076], [-0.1, 0.5, 106, 0.44, 0.081], [0.045, 0.5, 90, 0.46, 0.084], [0.16, 0.45, 72, 0.42, 0.082]], T: [0.17, 0.22, 26, 0.45, 0.09] } };
export function girlHand(o = {}) {
  const { x = 560, y = 760, k = 900, ang = 0, side = 1, fold = 0, wiggle = 0, t = 0, root = null, ball = null, pal = M } = o, H = HANDS.palm, u = k * 0.6, G = ease(fold);
  const L = ([a, b]) => { const p = rot([a * side, b], ang); return [x + p[0] * u, y + p[1] * u]; }, lw = clamp(k * 0.009, 3.5, 9), wv = (i) => wiggle * Math.sin(t * 9 - i * 0.75);
  const finger = ([bx, by, an, l, w], i, th) => { const a0 = an + wv(i) * 9 + (th ? G * 92 : (90 - an) * G * 0.5), bend = wv(i + 1) * 14 + (th ? 34 * G : 0), ph = th ? G * 0.25 : G * 2.62 + Math.max(0, wv(i)) * 0.22, l1 = l * 0.45, l2 = l * 0.55 * Math.cos(ph) * (th ? 1 - 0.2 * G : 1), l1b = l1 * (1 - (th ? 0.25 : 0.34) * G);
    const c = (q) => [Math.cos(q * D), Math.sin(q * D)], d1 = c(a0), d2 = c(a0 + bend), m = [bx + d1[0] * l1b, by + d1[1] * l1b], e = [m[0] + d2[0] * l2, m[1] + d2[1] * l2]; const back2 = l2 < 0, W2 = w * u * (1 + 0.1 * G), cp = tubePts([m, [lerp(m[0], e[0], 0.5), lerp(m[1], e[1], 0.5)], [e[0], e[1] + (back2 ? -0.004 : 0.004)]].map(L), [W2, W2 * 1.02, W2], { root: true });
    return { back: back2, lobe: cp, P: tubePts(back2 ? sample([[bx - d1[0] * 0.1, by - d1[1] * 0.1], [bx, by], m].map(L), 4) : sample([[bx - d1[0] * 0.1, by - d1[1] * 0.1], [bx, by], m, e].map(L), 4), [w * u * 1.04, w * u, w * u * (1.02 + 0.1 * G), back2 ? W2 : w * u * (0.93 + 0.17 * G)], { root: true }), tip: L(e), mid: L(m) }; };
  const F = H.F.map((f, i) => finger(f, i)), T = finger(H.T, 4, true), palm = path(H.palm.map(L)), ds = F.map((f) => path(f.P)), td = path(T.P);
  const S = (d) => `<path d="${d}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${r1(lw * 2)}" stroke-linejoin="round"/>`; const grip = ball && G > 0.02, BALL = grip ? { ...ball, ...(ball.x === undefined ? { x: L([0, 0.52])[0], y: L([0, 0.52])[1] } : {}) } : null; let s = (grip ? marble(BALL) : "") + S(palm) + ds.map(S).join("") + S(td);   // a held ball: first behind the open hand, then the palm rolls over it while the fingers stay in front
  const id2 = SM.uid("c"), [cd, cu] = clip(palm), all = palm + ds.join("") + td, [ad, au] = clip(all), sh = side > 0 ? 1 : -1;
  // skin, one hard shadow on the side away from the moon, a pale rim on the moon side
  const tone = (d, off) => { const [e, c] = clip(d); return fill(d, pal.skinS) + e + `<g ${c}><path d="${d}" fill="${pal.skin}" transform="translate(${r1(-off * sh)} ${r1(-off * 0.5)})"/></g>`; };
  s += tone(palm, u * 0.05) + tone(td, u * 0.03);
  ds.forEach((d, i) => { s += tone(d, u * 0.028); });
  s += cd + `<g ${cu}>` + fill(path([[-0.2, 0.06], [-0.22, 0.3], [-0.16, 0.5], [0, 0.55], [0.16, 0.5], [0.2, 0.3], [0.17, 0.02]].map(L)), pal.skin, 1 - G * 0.85) + "</g>";
  if (grip) { const v = ease(clamp((G - 0.2) / 0.5)); if (v > 0) { const cy = BALL.y + BALL.r * (1.05 - 2.4 * v), id = SM.uid("c"); s += `<clipPath id="${id}"><rect x="-300" y="${r1(cy)}" width="1700" height="2400"/></clipPath><g clip-path="url(#${id})">${marble({ ...BALL, glow: 0 })}</g>`; F.forEach((f, i) => { if (!f.back) s += S(ds[i]) + tone(ds[i], u * 0.028); }); } }
  const curled = F.filter((f) => f.back); if (curled.length) { const op = 1; s += `<g opacity="${Math.round(op * 100) / 100}">`; curled.slice().reverse().forEach((f) => { const d = path(f.lobe); s += inked(d, pal.skinS, lw * 1.5) + tone(d, u * 0.03); }); s += "</g>"; }
  if (G > 0.3) s += `<g>` + S(td) .replace(`stroke-width="${r1(lw * 2)}"`, `stroke-width="${r1(lw * 1.5)}"`) + tone(td, u * 0.03) + cd.replace(/id="[^"]+"/, `id="${id2}"`) + `<g clip-path="url(#${id2})">` + circ(...L([0.13, 0.2]), u * 0.105, pal.skin) + "</g></g>";
  s += ad + `<g ${au}>` + line([...ds, palm].join(""), E.moonRim, lw * 0.9, 0) + "</g>";
  // the wide white sleeve, gathered at the wrist
  const w = L([0, 0]), R = root ?? [x + (x > 540 ? -10 : 40), y - k * 0.95], dx = w[0] - R[0], dy = w[1] - R[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, q = (a, b) => [R[0] + ux * a * l - uy * b * u, R[1] + uy * a * l + ux * b * u], j = Math.sin(t * 1.6) * 0.012;
  const A = [q(-0.05, 0.2), q(0.3, 0.27 + j), q(0.62, 0.34 + j), q(0.88, 0.35), q(1.0, 0.31, 1), q(1.035, 0.2), q(1.05, 0), q(1.035, -0.2), q(1.0, -0.31, 1), q(0.88, -0.35), q(0.62, -0.33 + j), q(0.3, -0.26 + j), q(-0.05, -0.2)], sd = path(A), [se, su] = clip(sd);
  let v = inked(sd, pal.gown, lw * 2) + se + `<g ${su}>` + fill(path([q(-0.05, 0.4), q(1.1, 0.5), q(1.1, 0.12), q(0.9, 0.2), q(0.6, 0.12), q(0.3, 0.14), q(-0.05, 0.06)]), pal.gownS) + fill(path([q(0.1, -0.19), q(0.5, -0.27), q(0.84, -0.29), q(0.6, -0.2), q(0.3, -0.15)]), pal.gownL);
  for (const [a, b, c, d, e2] of [[0.99, 0.18, 0.72, 0.17, 0.5], [0.99, 0.02, 0.76, 0.0, 0.46], [0.99, -0.14, 0.78, -0.13, 0.6], [0.3, 0.1, 0.45, 0.05, 0.6]]) v += fill(path(tubePts(sample([q(a, b), q(c, d), q(e2, d * 0.7)], 5), (z) => u * 0.014 * Math.sin(Math.PI * (0.25 + 0.75 * z)) + 0.6)), pal.gownS) + line(path([q(a, b), q(c, d), q(e2, d * 0.7)], false), E.ink, lw * 0.45);
  v += "</g>"; const cf = path([q(0.93, 0.325), q(0.955, 0.12), q(0.955, -0.12), q(0.93, -0.325)], false); v += line(cf, E.ink, lw * 0.8) + line(path([q(0.2, -0.24), q(0.62, -0.315), q(0.86, -0.335)], false), E.moonRim, lw * 0.6, 0.8);
  return { svg: s + v, hand: s, sleeve: v, at: { wrist: w, tip: F[2].tip, palm: L([0, 0.42]), thumb: T.tip } };
}

// ---------------------------------------------------------------- inside the sack
// a dark fold of cloth: top edge = hand-typed points, runs down past the frame
function fold(P, o = {}) { const C = sample(P, 4), d = poly([...C, [C.at(-1)[0], H0 + 140], [C[0][0], H0 + 140]]), [e, u] = clip(d), dn = (v) => C.map(([a, b], i) => [a, b + v * (0.7 + 0.5 * hash((o.seed ?? 1) + Math.floor(i / 4)))]); const lw = o.lw ?? 6;
  let s = inked(d, o.col, lw) + e + `<g ${u}>` + fill(poly([...dn(o.h ?? 60), [C.at(-1)[0], H0 + 200], [C[0][0], H0 + 200]]), o.shade) + (o.deco === "dots" ? dotRow(dn((o.h ?? 60) * 0.55), lw * 0.75, lw * 3.6, E.sandD, 0.8) : o.deco === "check" ? checkBand(dn((o.h ?? 60) * 0.34), lw * 4.2, M.sackL, 0.6) : o.deco === "flowers" ? dn((o.h ?? 60) * 0.6).filter((_, i) => i % 4 === 2).map((p) => flower(p[0], p[1], lw * 2.3)).join("") : "");
  s += line(poly(C.map(([a, b]) => [a, b + lw * 1.1]), false), o.lit ?? M.sackL, lw * 0.7, 0.55); for (let i = 3; i < C.length - 2; i += 7) s += line(path([[C[i][0], C[i][1] + lw * 2], [C[i][0] + jit(i, 40), C[i][1] + (o.h ?? 60) * 0.9], [C[i][0] + jit(i + 1, 70), C[i][1] + (o.h ?? 60) * 2.1]], false), M.sackD, lw * 0.6, 0.8);
  return s + "</g>"; }
const COLS = ["blue", "green", "grey", "blue", "green", "brown", "blue", "grey", "green"];
const toLook = (x, y, r, L, fall = 1.1) => { const dx = L[0] - x, dy = L[1] - y, l = Math.hypot(dx, dy) || 1, a = fall * clamp(l / 420, 0.12, 1); return [dx / l * a, dy / l * a]; };
// rows: [y, r, xs, fold in front?]; far to near. The middle of the third depth belongs to the two brown ones.
export function sackInside(o = {}) {
  const { t = 0, zoom = 1, light = 0.3 } = o, look = o.look ?? [540, -300], hero = { colL: "brown", colR: "brown", x: 540, y: 1080, r: 170, gone: {}, ...(o.hero ?? {}) }, cd = mix(M.sackD, E.pupil, 0.35);
  const hpal = o.hand ? { ...SM.mood("night") } : null; if (hpal) SM.mood("sack");
  let b = `<rect x="-130" y="-130" width="1340" height="2180" fill="${cd}"/>`, f = "";
  // hanging cloth above, light falling in
  const hang = [[-140, 40, 330, 210], [150, -30, 470, 300], [420, -60, 380, 190], [650, -40, 520, 330], [930, 20, 360, 230]]; hang.forEach(([x, y, h, w], i) => { const d = path([[x, y - 160, 1], [x + w * 0.1, y + h * 0.5], [x + w * 0.42, y + h], [x + w * 0.8, y + h * 0.62], [x + w * 1.1, y - 160, 1]]); b += inked(d, i % 2 ? M.sackS : mix(M.sackS, M.sackD, 0.5), 5) + fill(path([[x + w * 0.5, y - 160, 1], [x + w * 0.46, y + h * 0.5], [x + w * 0.44, y + h * 0.94], [x + w * 0.8, y + h * 0.58], [x + w * 1.08, y - 160, 1]]), M.sackD, 0.75); });
  if (light > 0) b += [[1, 0.1], [0.66, 0.12], [0.36, 0.14]].map(([q, op]) => fill(path([[540 - 210 * q, -140, 1], [540 - 560 * q, 1300, 1], [540, 1420], [540 + 560 * q, 1300, 1], [540 + 210 * q, -140, 1]]), E.moonRim, op * light * 1.6)).join("");
  const put = (x, y, r, i, extra = {}) => marble({ x: x + Math.sin(t * 0.8 + i) * r * 0.02, y: y + Math.abs(Math.sin(t * 0.55 + i * 2)) * -r * 0.02, r, col: COLS[i % COLS.length], look: toLook(x, y, r, [look[0] + jit(i, 60), look[1] + jit(i + 5, 60)], 0.8), roll: jit(i * 3, 26), wide: 0.35 + 0.5 * hash(i * 7), glow: 0.55, t, seed: 20 + i, ...extra });
  const Y = (F, x) => { const S = sample(F, 5); for (let i = 1; i < S.length; i++) if (x <= S[i][0]) return lerp(S[i - 1][1], S[i][1], (x - S[i - 1][0]) / (S[i][0] - S[i - 1][0] || 1)); return S.at(-1)[1]; };
  const row = (F, A, k) => A.map(([x, r, up = 0.45], i) => put(x, Y(F, x) - r * up, r, k * 11 + i)).join("");
  const mist = (op) => `<rect x="-130" y="-130" width="1340" height="2180" fill="${cd}" opacity="${op}"/>`;
  const F1 = [[-130, 400], [80, 470], [270, 420], [450, 505], [640, 440], [850, 520], [1210, 390]], F2 = [[-130, 640], [60, 580], [250, 650], [440, 575], [640, 668], [850, 590], [1210, 690]], F3 = [[-130, 730], [110, 850], [330, 745], [530, 838], [740, 775], [950, 850], [1210, 700]];
  const F4 = [[-130, 1090], [40, 1140], [200, 1218], [370, 1262], [540, 1200], [700, 1262], [880, 1206], [1040, 1110], [1210, 1060]], F5 = [[-130, 1540], [90, 1450], [320, 1400], [540, 1500], [790, 1440], [1000, 1530], [1210, 1590]], F6 = [[-130, 1640], [120, 1730], [340, 1690], [560, 1590], [780, 1680], [980, 1750], [1210, 1680]];
  b += row(F1, [[60, 24], [168, 30, 0.2], [262, 22, 0.7], [385, 32], [505, 24, 0.3], [640, 30, 0.7], [742, 24, 0.2], [880, 33], [990, 25, 0.6]], 1) + fold(F1, { col: mix(M.sackS, cd, 0.5), shade: cd, h: 40, lw: 3.5, seed: 1 }) + mist(0.25);
  b += row(F2, [[50, 40, 0.6], [180, 34, 0.2], [310, 44, 0.3], [440, 38, 0.8], [585, 36, 0.3], [700, 44, 0.2], [840, 39, 0.7], [985, 45, 0.3]], 2) + fold(F2, { col: mix(M.sackS, cd, 0.3), shade: M.sackD, h: 54, lw: 4, seed: 2, deco: "dots" }) + mist(0.16);
  b += row(F3, [[30, 66, 0.3], [190, 54, 0.3], [338, 62, 0.8], [492, 50, 0.3], [610, 56, 0.3], [760, 66, 0.75], [905, 52, 0.2], [1040, 62, 0.7]], 3) + fold(F3, { col: M.sackS, shade: M.sackD, h: 70, lw: 5, seed: 3, deco: "check" }) + mist(0.08);
  // the two side by side
  const HX = [hero.x - hero.r * 1.06, hero.x + hero.r * 1.06], hr = hero.r; b += put(6, 1040, 78, 44) + put(1078, 1000, 84, 45);
  const hl = hero.look ?? toLook(HX[0], hero.y, hr, look, 0.72);
  b += [0, 1].map((i) => { const g0 = clamp(hero.gone?.[i ? "R" : "L"] ?? 0); if (g0 >= 1) return ""; const g = ease(g0), sd = i ? 1 : -1, c = i ? hero.colR : hero.colL, X = HX[i] + sd * g * hr * 1.5, Yy = hero.y + g * hr * 1.45 - Math.sin(g * Math.PI) * hr * 0.14; return marble({ x: X, y: Yy, r: hr * (1 - g * 0.06), col: c, fleck: c === "brown", glow: 0.9, look: hero.look ?? toLook(HX[i], hero.y, hr, look, 0.72), roll: sd * g * 210 + sd * -4, wide: 0.75, t, seed: 3 + i }); }).join("");
  if (hero.blue) b += marble({ x: HX[hero.blue === "R" ? 1 : 0], y: hero.y, r: hr, col: "blue", glow: 0.7, look: hl, wide: 0.8, t, seed: 9 });
  f += fold(F4, { col: mix(M.sack, M.sackS, 0.5), shade: M.sackS, h: 84, lw: 6, seed: 4, deco: "flowers" });
  f += row(F5, [[80, 98, 0.35], [330, 112, 0.6], [560, 96, 0.35], [775, 116, 0.5], [1010, 100, 0.5]], 5) + fold(F5, { col: mix(M.sack, M.sackS, 0.3), shade: M.sackS, h: 90, lw: 6.5, seed: 5, deco: "dots" });
  f += row(F6, [[60, 128, 0.4], [345, 136, 0.35], [660, 146, 0.5], [985, 132, 0.4]], 6) + fold(F6, { col: M.sack, shade: M.sackS, h: 110, lw: 7.5, seed: 6, deco: "check" });
  f += put(180, 1860, 160, 77) + put(560, 1800, 182, 78) + put(930, 1880, 168, 79);
  // her hand from above: closes on the marble at hand.on ("L" | "R")
  let hd = ""; if (o.hand) { const i = o.hand.on === "R" ? 1 : 0, X = o.hand.x ?? HX[i], Y = o.hand.y ?? hero.y, u = o.hand.u ?? 1, kk = o.hand.k ?? hr * 4.6; hd = girlHand({ pal: hpal, x: X + (1 - u) * 120, y: Y - kk * 0.33 - (1 - u) * 620, k: kk, side: i ? -1 : 1, fold: (o.hand.grab ?? 0) * 0.8, wiggle: o.hand.wiggle ?? 0, t, root: [X + 150, -200], ball: (o.hand.grab ?? 0) > 0.05 ? { x: X, y: Y, r: hr * 0.92, col: o.hand.col ?? "blue", glow: 0.7, look: [0, -0.5], wide: 0.9, t, seed: 9 } : null }).svg; }
  const pq = Math.hypot(...hl) || 1, pz = [HX[0] + hl[0] / pq * Math.sin(pq * TURN * D) * hr, hero.y + hl[1] / pq * Math.sin(pq * TURN * D) * hr], z0 = o.zoomAt ?? pz, tr = zoom !== 1 ? `<g transform="${`translate(${r1(lerp(0, 540 - z0[0], clamp((zoom - 1) / 2)) + z0[0] * (1 - zoom))} ${r1(lerp(0, 960 - z0[1], clamp((zoom - 1) / 2)) + z0[1] * (1 - zoom))}) scale(${zoom.toFixed(4)})`}">` : "<g>";
  return { svg: tr + b + hd + f + "</g>", back: tr + b + "</g>", front: tr + f + "</g>", at: { L: [HX[0], hero.y], R: [HX[1], hero.y], pupil: pz } };
}

// ---------------------------------------------------------------- looking up out of the sack (we ARE the eye)
const OPEN = [[100, 105], [180, 28], [300, -22], [470, -14], [566, 48], [622, 112], [664, 210], [656, 320], [604, 400], [585, 470], [500, 522], [410, 530], [290, 512], [190, 486], [62, 446], [26, 380], [6, 300], [22, 200]].map(([a, b]) => [a * 1.598, b * 1.598]);
const LOW = [[30, 735, 38, 1], [93, 770, 28, 2], [622, 722, 38, 0], [475, 730, 28, 0], [160, 805, 37, 0], [287, 815, 30, 1], [378, 785, 32, 1], [552, 770, 55, 0], [65, 838, 66, 3], [233, 848, 45, 1], [337, 852, 55, 5], [445, 805, 53, 5], [628, 825, 52, 1], [180, 915, 78, 2], [509, 885, 75, 0], [383, 922, 52, 1], [305, 965, 54, 8], [453, 960, 50, 0], [80, 1040, 113, 1], [322, 1115, 126, 0], [590, 1060, 118, 7]];
export function lookUp(o = {}) {
  const { t = 0, open = 1, dark = 0, clinkers = 0 } = o, hand = o.hand === null ? null : { x: 500, y: 760, k: 900, wiggle: 0, grab: 0, ang: -9, ...(o.hand ?? {}) }, br = Math.sin(t * 1.7), op = ease(open);
  const pal = { ...SM.mood("night") }, c = { ...SM.mood("cold") }; SM.mood("sack");
  const dx = Math.sin(t * 0.9) * 10, dy = br * 9, C0 = [540, 420];
  // --- the room, seen steeply from below
  let r = `<rect x="-130" y="-130" width="1340" height="1300" fill="${c.wallD}"/>`;
  for (let i = 0; i < 9; i++) { const a = -160 + i * 165; r += fill(poly([[a, -140], [a + 150, -140], [lerp(a + 150, 540, 0.3), 1000], [lerp(a, 540, 0.3), 1000]]), i % 2 ? c.wall : mix(c.wall, c.wallD, 0.45)) + line(poly([[a, -140], [lerp(a, 540, 0.3), 1000]], false), E.ink, 4); }
  const beam = (a, b, w0, w1, lit = 1) => { const dX = b[0] - a[0], dY = b[1] - a[1], l = Math.hypot(dX, dY), nx = -dY / l, ny = dX / l, P = [[a[0] + nx * w0, a[1] + ny * w0], [b[0] + nx * w1, b[1] + ny * w1], [b[0] - nx * w1, b[1] - ny * w1], [a[0] - nx * w0, a[1] - ny * w0]], s = 0.3; let q = inked(poly(P), c.beam, 9) + fill(poly([P[0], P[1], [b[0] + nx * w1 * s, b[1] + ny * w1 * s], [a[0] + nx * w0 * s, a[1] + ny * w0 * s]]), lit > 0 ? c.beamD : c.beamL) + fill(poly([P[3], P[2], [b[0] - nx * w1 * 0.72, b[1] - ny * w1 * 0.72], [a[0] - nx * w0 * 0.72, a[1] - ny * w0 * 0.72]]), lit > 0 ? c.beamL : c.beamD);
    for (const v of [-0.35, 0, 0.14]) { const m = (z, e) => [lerp(a[0], b[0], z) + nx * lerp(w0, w1, z) * (v + e), lerp(a[1], b[1], z) + ny * lerp(w0, w1, z) * (v + e)]; q += line(path([m(0.04 + v * 0.1, 0), m(0.3, 0.06), m(0.55, -0.04), m(0.9 + v * 0.1, 0.03)], false), c.beamD, 4, 0.9); } return q; };
  r += beam([-60, 330], [1140, 250], 46, 46) + beam([210, -160], [330, 1000], 52, 34) + beam([830, 1000], [1000, -160], 34, 52, -1) + beam([330, 300], [90, 640], 26, 26) ;
  // window, up on the right: open wing, night, half moon (right half lit)
  const wx = 560, wy = 40, F = [[wx, wy + 40], [wx + 300, wy], [wx + 268, wy + 330], [wx + 26, wy + 348]], fd = poly(F), [fe, fu] = clip(fd), mc = [wx + 158, wy + 165], R = 104;
  r += inked(fd, c.sky2, 34) + line(fd, c.frame, 22) + fe + `<g ${fu}>` + fill(fd, c.sky) + fill(path([[wx - 20, wy + 260], [wx + 90, wy + 232], [wx + 210, wy + 262], [wx + 330, wy + 240], [wx + 330, wy + 400], [wx - 20, wy + 400]]), c.sky2) + circ(mc[0], mc[1], R * 1.35, c.sky2, 0.55) + circ(mc[0], mc[1], R, mix(c.sky, c.sky2, 0.6)) + `<path d="M${mc[0]} ${mc[1] - R}A${R} ${R} 0 0 1 ${mc[0]} ${mc[1] + R}Z" fill="${c.moonDisc}"/>` + circ(mc[0] + 46, mc[1] - 30, 12, c.moonS) + circ(mc[0] + 32, mc[1] + 34, 17, c.moonS) + circ(mc[0] + 72, mc[1] + 14, 8, c.moonS) + "</g>" + line(poly([[wx + 146, wy + 20], [wx + 146, wy + 340]], false), E.ink, 22) + line(poly([[wx + 146, wy + 20], [wx + 146, wy + 340]], false), c.frame, 12) + line(fd, E.ink, 4);
  r += inked(poly([[wx + 306, wy - 6], [wx + 400, wy - 60], [wx + 372, wy + 400], [wx + 274, wy + 336]]), c.frame, 8) + inked(poly([[wx + 322, wy + 20], [wx + 384, wy - 14], [wx + 360, wy + 350], [wx + 292, wy + 314]]), c.sky2, 6) + line(poly([[wx + 306, wy + 170], [wx + 374, wy + 168]], false), c.frame, 11);
  // the bed post and the painted bed rail, high over us on the left
  r += inked(path([[-20, 470, 1], [150, 420], [330, 500, 1], [330, 760, 1], [-20, 760, 1]]), c.bed, 9) + fill(path([[-20, 500], [150, 452], [318, 524], [318, 548], [150, 482], [-20, 532]]), c.bedL) + fill(path([[176, 590, 1], [150, 562], [120, 572], [122, 608], [176, 668, 1], [230, 608], [232, 572], [202, 562]]), c.bedHeart) + [[-1, 0], [1, 0]].map(([s]) => fill(path(tubePts(sample([[176 + s * 66, 640], [176 + s * 96, 596], [176 + s * 86, 556]], 4), [5, 2])), c.bedPat) + circ(176 + s * 80, 566, 11, c.bedPat) + circ(176 + s * 104, 602, 9, c.leaf)).join("");
  r += inked(path([[300, 760, 1], [312, 470], [296, 440], [304, 400], [392, 400], [400, 440], [384, 470], [396, 760, 1]]), c.bed, 9) + inked(path([[348, 268], [394, 284], [406, 330], [382, 376], [348, 392], [314, 376], [290, 330], [302, 284]]), c.bed, 9) + fill(path([[318, 300], [338, 284], [350, 292], [330, 318], [322, 350], [306, 334]]), c.bedL) + fill(path([[366, 470], [376, 480], [386, 750], [360, 750]]), c.bedD);
  r += [[0.95, 0.09], [0.6, 0.11]].map(([q, a]) => fill(poly([[wx + 40, wy + 60], [wx + 270, wy + 40], [540 + 420 * q, 1150], [540 - 420 * q, 1150]]), c.moonDisc, a)).join("");
  // --- the sack's own cloth round the ragged opening
  const sy = Math.max(0.004, op) * (1 + br * 0.012), sx = lerp(0.72, 1, op) * (1 - br * 0.006), OP = OPEN.map(([a, b]) => [C0[0] + (a - C0[0]) * sx, C0[1] + (b - C0[1]) * sy]), S = sample([...OP, OP[0]], 5).slice(0, -1), J = S.map(([a, b], i) => { const l = Math.hypot(a - C0[0], b - C0[1]) || 1, q = (i % 2 ? 9 : -9) + jit(i * 3, 15); return [a + (a - C0[0]) / l * q, b + (b - C0[1]) / l * q * op]; });
  const jd = poly(J), out = (q, e = 0) => S.map(([a, b], i) => [C0[0] + (a - C0[0]) * q + jit(i * 5, e), C0[1] + (b - C0[1]) * (op < 0.3 ? q + (0.3 - op) * 3 * (q - 1) : q) + jit(i * 7, e)]), box = "M-140 -140H1220V2060H-140Z";
  let w = fill(box + jd, M.sackS).replace("<path ", '<path fill-rule="evenodd" ');
  const ringD = (a, b) => `<path fill-rule="evenodd" d="${poly(out(a))}${poly(out(b))}" fill="@"/>`;
  const [we, wu] = (() => { const id = SM.uid("c"); return [`<clipPath id="${id}"><path clip-rule="evenodd" d="${box}${jd}"/></clipPath>`, `clip-path="url(#${id})"`]; })();
  w += we + `<g ${wu}>` + `<path fill-rule="evenodd" d="${poly(out(1.13, 12))}${jd}" fill="${M.sack}"/>`;
  // folds running down into the sack, lighter ridges, darker valleys
  const RD = [[0.02, 1], [0.1, 0], [0.2, 1], [0.28, 0], [0.36, 1], [0.43, 0], [0.5, 1], [0.58, 0], [0.655, 1], [0.73, 0], [0.8, 1], [0.87, 0], [0.94, 1]]; let v0 = "", v1 = "", vl = "";
  for (const [q, z] of RD) { const p = S[Math.floor(q * S.length)], a = Math.atan2(p[1] - C0[1], p[0] - C0[0]), far = [p[0] + Math.cos(a) * 520, p[1] + Math.sin(a) * 520 + 160], md = [lerp(p[0], far[0], 0.45) + jit(q * 99, 40), lerp(p[1], far[1], 0.45) + 40], C = sample([p, md, far], 5); if (z) v0 += path(tubePts(C, [4, 34, 90], { tip: false })); else v1 += path(tubePts(C, [3, 24, 70], { tip: false })); vl += path([p, md, far], false); }
  w += fill(v0, M.sackD, 0.8) + fill(v1, mix(M.sack, M.sackS, 0.35), 0.9) + line(vl, E.ink, 5, 0.85);
  w += dotRow([[20, 560], [70, 700], [200, 830], [330, 890]], 8, 30, E.sandD) + dotRow([[600, 935], [780, 860], [950, 690], [1080, 560]], 8, 30, E.sandD) + dotRow([[640, 1000], [830, 920], [1010, 760], [1110, 650]], 7, 28, E.sandD) + checkBand([[-40, 770], [60, 850], [170, 950], [260, 1030]], 34, M.sackL, 0.6) + [[700, 958], [775, 915], [850, 856], [920, 790], [985, 715], [1045, 650]].map(([a, b]) => flower(a, b + 22, 21)).join("") + checkBand([[40, 150], [110, 60], [200, -10], [300, -70]], 26, M.sackL, 0.6) + dotRow([[880, 20], [980, 90], [1070, 190]], 7, 26, E.sandD);
  w += "</g>" + line(jd, E.ink, 11) + line(jd, E.moonRim, 5);
  let th = ""; for (let i = 0; i < 30; i++) { const p = J[Math.floor(hash(i * 3 + 1) * J.length)], a = Math.atan2(C0[1] - p[1], C0[0] - p[0]) + jit(i, 0.9), l = 24 + 60 * hash(i * 7); th += `M${r1(p[0])} ${r1(p[1])}q${r1(Math.cos(a) * l * 0.5)} ${r1((Math.sin(a) * l * 0.5 + 8) * op)} ${r1(Math.cos(a + 0.3) * l)} ${r1((Math.sin(a + 0.3) * l + 14 + Math.sin(t * 2 + i) * 4) * op)}`; } w += line(th, E.ink, 8) + line(th, E.moonRim, 3.5);
  // --- the marbles along the lower edge, folds between them
  const look = o.look ?? (hand ? [hand.x, hand.y + hand.k * 0.36] : [540, 300]), m = (i0, i1) => LOW.slice(i0, i1).map(([a, b, q, cc], j) => { const i = i0 + j, x = a * 1.598, y = b * 1.598 + 20, k = clinkers * Math.max(0, Math.sin(t * 13 + i * 2.1)) ** 3; return marble({ x: x + jit(i, 9) * k, y: y - k * 16, r: q * 1.598, col: COLS[cc], look: toLook(x, y, q, [look[0] + jit(i, 50), look[1] + jit(i + 3, 50)], 0.86), roll: jit(i * 5, 14) + k * jit(i + 2, 14), wide: 0.5 + 0.4 * hash(i * 3), glow: 0.5, t, seed: 40 + i, orn: i >= 18 ? 0.92 : undefined }); }).join("");
  const B = (P) => P.map(([a, b]) => [a * 1.598, b * 1.598 + 20]);
  let f = fold(B([[-80, 700], [20, 700], [110, 742], [230, 772], [330, 790], [420, 742], [520, 700], [620, 672], [760, 640]]), { col: mix(M.sackS, M.sackD, 0.4), shade: M.sackD, h: 70, lw: 5, seed: 11 }) + m(0, 4)
    + fold(B([[-80, 770], [60, 800], [170, 830], [270, 842], [380, 812], [470, 762], [560, 800], [660, 744], [760, 730]]), { col: M.sackS, shade: M.sackD, h: 80, lw: 6, seed: 12, deco: "dots" }) + m(4, 13)
    + fold(B([[-80, 880], [30, 888], [120, 880], [230, 900], [330, 886], [440, 860], [560, 860], [680, 850], [760, 840]]), { col: mix(M.sack, M.sackS, 0.6), shade: M.sackS, h: 80, lw: 6.5, seed: 13 }) + m(13, 18)
    + fold(B([[-80, 960], [40, 940], [170, 962], [260, 1010], [350, 984], [470, 996], [560, 930], [650, 905], [760, 900]]), { col: mix(M.sack, M.sackS, 0.3), shade: M.sackS, h: 100, lw: 7, seed: 14, deco: "check" }) + m(18, 21)
    + fold(B([[-80, 1120], [60, 1140], [180, 1160], [300, 1212], [430, 1200], [540, 1150], [660, 1142], [760, 1120]]), { col: M.sack, shade: M.sackS, h: 90, lw: 8, seed: 15, deco: "dots" });
  let hd = "", at = {}; if (hand) { const G = girlHand({ ...hand, pal, fold: hand.grab, t, root: hand.root ?? [lerp(hand.x, 330, 0.75), -170] }); hd = G.svg; at = G.at; }
  const fk = o.folk ? o.folk() : null; if (fk) SM.mood("sack");
  let s = `<g transform="translate(${r1(dx)} ${r1(dy)})">${r}${fk?.behind ?? ""}${w}${f}${fk?.over ?? ""}${hd}${fk?.top ?? ""}</g>`;
  // --- closing fingers: skin right in front of the left eye. At dark = 1 the edge stands exactly on the middle of the picture.
  if (dark > 0) { const e = ease(dark), X = lerp(-120, 540, e), q = (1 - e) * 230, Pw = [[-140, -140, 1], [X - q * 0.2, -140, 1]]; for (let i = 0; i < 4; i++) { const y0 = -140 + i * 550, lag = q * [0.9, 0.1, 0, 0.6][i]; Pw.push([X - lag - q * 0.5 - 5 * e, y0 + 30], [X - lag + 4 * e, y0 + 170], [X - lag + 4 * e, y0 + 390], [X - lag - q * 0.5 - 5 * e, y0 + 520]); } Pw.push([-140, 2060, 1]); const d = path(Pw), id = SM.uid("g"), [ce, cu] = clip(d);
    s += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(X - 120)}" y1="0" x2="${r1(X)}" y2="0"><stop offset="0" stop-color="#05030a"/><stop offset=".55" stop-color="${mix("#05030a", M.skinS, 0.35)}"/><stop offset="1" stop-color="${M.skinS}"/></linearGradient>` + fill(d, `url(#${id})`) + ce + `<g ${cu}>` + line(d, E.ink, 9) + "</g>"; }
  if (open < 0.999) s += `<rect x="-130" y="-130" width="1340" height="2180" fill="#05030a" opacity="${r1((1 - ease(open * 1.4)) * 10) / 10}"/>`;
  return { svg: s, at };
}
