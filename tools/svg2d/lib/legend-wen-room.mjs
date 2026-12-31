// The Wendigo: THE CABIN: one low, loved room of round logs, its five candles, its red stove gap, its moon and its morning. D1 (Opus 5.6), 22 Dec 2026. Geometry = legend-wen-plan.mjs, colours = legend-wen-look.mjs, small things = legend-wen-props.mjs.
// ============================== USAGE ==============================
//   import * as WR from "./legend-wen-room.mjs";
//   per frame: WL.resetIds(); WL.mood(...) FIRST; const R = WR.room("TABLE", t, { over, candles, ... });
//   DRAW ORDER:  R.back -> whoever is far in the room (Dad in TABLE2, 6B, 15B) -> R.mid -> the other people -> R.front -> hands and things ON the table -> R.light -> WL.grade() WL.vignette() WL.grain(seed)
//     back   outside, walls, door, window, shelf, stove, beams, floor and all light that lies on them     mid  what stands between far and near people: the chair backs (TABLE, TABLE2), empty elsewhere
//     front  what stands before the people: the table with its candles (TABLE, TABLE2), the blanket up to their chins (BED), the window frame and the log wall (WINOUT). Empty elsewhere.
//     light  one flat violet veil over everything when candles go out (each takes a fifth), nothing while all five burn. For people alone use WL.mood("candle", "dying" | "stove", u) as well.
//     at(name | [x, y, h]) -> { x, y, s (px per cm) }: "bowl" "potTable" "candle0".."candle4" (saucer) "flame0".."flame4" "stovePot" "gap" "tin" "beamMark" "beamEdge" (under the beam Dad presses on) "today" (132) "morning" (142) "dad0".."dad2" (his marks) "post" "window" "sill" "door" "doorEdge" (free edge of the leaf at hand height)
//        "lintel" "sillDoor" "print" (THRESH) "horizon" "light0" "light1" (far houses; WINOUT: their mirror image in the pane) "wick" ...       cam  the camera.      openings { door, window }: path d of the holes, for own snow / dust / eye.
//   o: over         WP.push(view, 1 + 0.04 * u, [px, py]) or any camera override       up 0..1 (FRAME, 4B: drifts up the post to the beam mark)
//      candles      { n: 5, len: "long" | "short" | "stump" | cm, lit: [1, 1, 1, 1, 1], duck 0..1, wind -1..1, hide: [index, ...] }   order: 0 table left, 1 and 2 table right, 3 shelf, 4 window sill. Default 5 long, lit; n: 0 = none stand anywhere.
//      door 0..1 (0 shut, 1 wide open into the room)     broken 0..1 (22: the planks fly inward; from .02 on the opening is free)      stove 0..1 the red gap (default 0; .5 = just warm)      farLights 0..2 (fractions fade the second / the last)
//      out          svg string (full frame px, e.g. D2's lake): replaces the simple night / morning that stands outside door and window. Put its horizon at R.at("horizon").y  (= WR.horizon(view, over)).
//      marks        { dad: 3 (how many of his cuts), beam: true (the one on the ceiling beam), josieToday 0..1 (the pale cut at 132, grows), josieNew 0..1 (142), old: true (today's cut has darkened) }. Default { dad: 3, beam: true, josieToday: 0 }.
//      pot null | "stove" (+ steam 0..1, lid 0..1: on the stove) | "out" (THRESH: licked clean before the print)      tin "up" | "down" (on its side, empty)      cups true      blown 0..1 snow on the floor      moon 0..1 / sun 0..1 light patch (default by mood)
//      cloth false  = no checked cloth on the table (default: it lies there, x 155..201)
//      bare         true = no table, no chairs, no table candles.
//   WR.rimFrom(view, o) -> { x, y, col, a, side: 1 | -1 } where the light stands (candles while they burn, else gap, window): feed people's `light: side` and `rim`.
//   WR.horizon(view, over) -> y px.    Every push and drift is one solid room. No random, no clock. 60-180 KB a view.
import * as WL from "./legend-wen-look.mjs";
import * as WP from "./legend-wen-plan.mjs";
import * as WX from "./legend-wen-props.mjs";
const { M, E, hash, mix, clamp, lerp } = WL;
const r0 = (v) => Math.round(v), r1 = (v) => Math.round(v * 10) / 10, D2 = Math.PI / 180, j = (s, a = 1) => (hash(s) * 2 - 1) * a;
const fill = (d, f, a) => (d ? `<path d="${d}" fill="${f}"${a != null && a < 1 ? ` opacity="${r1(a * 100) / 100}"` : ""}/>` : "");
const line = (d, c, w, a) => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a != null && a < 1 ? ` opacity="${r1(a * 100) / 100}"` : ""}/>` : "");
const clip = (d, inner, blend, rule) => { if (!d || !inner) return ""; const id = WL.uid("r"); return `<clipPath id="${id}"><path d="${d}"${rule ? ` clip-rule="${rule}"` : ""}/></clipPath><g clip-path="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}>${inner}</g>`; };
const blendG = (s, m) => (s ? `<g style="mix-blend-mode:${m}">${s}</g>` : "");
// cut a screen polygon to the frame (+ margin): keeps numbers small and dashes even
const BX = [-120, -120, 1200, 2040];
function sclip(q) {
  for (const [ax, lim, sg] of [[0, BX[0], 1], [0, BX[2], -1], [1, BX[1], 1], [1, BX[3], -1]]) { const out = [];
    q.forEach((a, i) => { const b = q[(i + 1) % q.length], ia = (a[ax] - lim) * sg >= 0, ib = (b[ax] - lim) * sg >= 0; if (ia) out.push(a); if (ia !== ib) { const t = (lim - a[ax]) / (b[ax] - a[ax]); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } }); q = out; if (q.length < 3) return []; }
  return q;
}
const pathOf = (q) => { if (q.length < 3) return ""; let px = r1(q[0][0]), py = r1(q[0][1]), d = `M${px},${py}l`; for (let i = 1; i < q.length; i++) { const nx = r1(q[i][0]), ny = r1(q[i][1]), dx = r1(nx - px), dy = r1(ny - py); d += (i > 1 && dx >= 0 ? " " : "") + dx + (dy < 0 ? "" : ",") + dy; px = nx; py = ny; } return d + "Z"; };
const ink = (d, w, seed = 1, col = WL.INK) => { if (!d) return ""; const id = WL.uid("k"), da = Array.from({ length: 4 }, (_, i) => r0(w * (14 + 34 * hash(seed * 7 + i)))).join(" "); return `<g fill="none" stroke="${col}" stroke-linejoin="round" stroke-linecap="round"><path id="${id}" d="${d}" stroke-width="${r1(w)}"/><use href="#${id}" stroke-width="${r1(w * 1.35)}" stroke-dasharray="${da}"/></g>`; };
// a flat pool with a hand-cut edge
export function blob(x, y, rx, ry, seed, N = 13) { const p = Array.from({ length: N }, (_, i) => { const a = (i + j(seed + i, 0.3)) / N * Math.PI * 2, w = 1 + j(seed * 3 + i, 0.09); return [x + Math.cos(a) * rx * w, y + Math.sin(a) * ry * w]; }); return "M" + p.map((q) => `${r0(q[0])},${r0(q[1])}`).join("L") + "Z"; }
const plane = (O, U, V) => (u, v) => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v, O[2] + U[2] * u + V[2] * v];
const X0 = (x) => plane([x, 0, 0], [0, 1, 0], [0, 0, 1]), Y0 = (y) => plane([0, y, 0], [1, 0, 0], [0, 0, 1]), H0 = (h) => plane([0, 0, h], [1, 0, 0], [0, 1, 0]), swap = (pl) => (u, v) => pl(v, u);

// ---------------------------------------------------------------- one frame
export const horizon = (view, over = {}) => { const v = WP.VIEWS[view], c = { ...v, ...over }; return v.hz == null ? c.cy : c.cy + (v.hz - v.cy) * (c.F / v.F); };
function context(view, t, o) {
  const over = { ...(o.over ?? {}) }; if (view === "FRAME" && o.up) { over.cy = (over.cy ?? WP.VIEWS.FRAME.cy) + 520 * o.up; }
  const cam = WP.camera(view, over), soft = view === "FACE" || view === "RING" ? 1 : 0, C = cam.C;
  const cd = { n: 5, len: "long", lit: [1, 1, 1, 1, 1], duck: 0, wind: 0, hide: [], ...(o.candles ?? {}) }, up = [0, 1, 2, 3, 4].map((i) => i < cd.n && !cd.hide.includes(i)), L = [0, 1, 2, 3, 4].reduce((s, i) => s + (i < cd.n ? clamp(cd.lit[i] ?? 0) : 0), 0) / 5;
  const morning = WL.threat() < 0.4, fk = 1 + 0.02 * Math.sin(t * 7.3) + 0.014 * Math.sin(t * 12.1 + 1);
  const pq = (P3) => sclip(cam.poly(P3)), pd = (P3) => pathOf(pq(P3));
  // on-screen range of a line along u
  const span = (pl, u0, u1, v) => { let a = null, b = null; const N = 60; for (let i = 0; i <= N; i++) { const u = lerp(u0, u1, i / N), P = pl(u, v); if (cam.depth(P) < 16) continue; const q = cam.project(P); if (q.x > -260 && q.x < 1340 && q.y > -260 && q.y < 2180) { a ??= u; b = u; } } if (a == null) return null; const e = (u1 - u0) / N; return [Math.max(u0, a - e), Math.min(u1, b + e)]; };
  const sAt = (P) => cam.F / Math.max(18, cam.depth(P)), iw = (P, cm = 0.95) => clamp(sAt(P) * cm, 2.6, 8) * (soft ? 0.7 : 1);
  return { view, cam, C, t, o, cd, up, L, morning, fk, soft, pq, pd, span, sAt, iw, over, inkC: soft ? mix(WL.INK, M.logD, 0.35) : WL.INK, stove: clamp(o.stove ?? 0) };
}
// long flowing grain on a face: tapering strokes that wander and bend round the knots. One path.
function grain(X, pl, u0, u1, v0, v1, o = {}) {
  const vm = (v0 + v1) / 2, sp = X.span(pl, u0, u1, vm); if (!sp) return ""; const um = clamp((sp[0] + sp[1]) / 2, u0, u1), Pm = pl(um, vm); if (X.cam.depth(Pm) < 16) return "";
  const a = X.cam.project(pl(um, v0)), b = X.cam.project(pl(um, v1)), hp = Math.hypot(a.x - b.x, a.y - b.y), s = X.sAt(Pm), n = Math.min(o.max ?? 6, Math.floor(hp / (o.gap ?? 26))); if (n < 1) return "";
  const sd = o.seed ?? 1, H = v1 - v0, kn = []; if (o.knots !== 0) for (let u = u0 + 20 + 90 * hash(sd), i = 0; u < u1 - 10; u += (o.knots ?? 120) * (0.6 + hash(sd + i++ * 3))) if (H * s > 40) kn.push([u, vm + H * j(sd + i * 7, 0.22), H * (0.1 + 0.06 * hash(sd + i))]);
  const lam = 26 + 20 * hash(sd + 2), wv = (u, v) => { let w = v + H * 0.045 * Math.sin(u / lam + sd + v * 0.13) + H * 0.02 * Math.sin(u / lam * 2.7 + sd * 2); for (const [ku, kv, r] of kn) w += Math.sign(v - kv || 1) * r * 1.25 * Math.exp(-(((u - ku) / (r * 2.6)) ** 2)) * Math.exp(-Math.abs(v - kv) / (r * 2)); return clamp(w, v0 + H * 0.03, v1 - H * 0.03); };
  const wmax = clamp(s * 0.36, 1.5, 4.6) * (o.w ?? 1); let d = "";
  for (let i = 0; i < n; i++) { const v = v0 + H * (i + 0.5 + j(sd + i * 3, 0.25)) / n; let u = sp[0] - 30 * hash(sd + i * 5), q = 0;
    while (u < sp[1] && q < 14) { const len = (60 + 190 * hash(sd + i * 11 + q * 7)) * clamp(9 / s, 0.35, 1.4), ua = Math.max(u0 + 0.6, u), ub = Math.min(u1 - 0.6, u + len); u += len + (3 + 14 * hash(sd + i * 13 + q * 3)) * clamp(9 / s, 0.4, 1.4); q++; if (ub - ua < 3) continue;
      const N = clamp(Math.round((ub - ua) * s / 58), 3, 12), pts = []; for (let k = 0; k <= N; k++) { const uu = lerp(ua, ub, k / N), P = pl(uu, wv(uu, v)); if (X.cam.depth(P) > 16) { const e = X.cam.project(P); if (e.x > -250 && e.x < 1330 && e.y > -250 && e.y < 2170) pts.push([e.x, e.y]); } } if (pts.length > 2) d += taper(pts, wmax * (0.7 + 0.5 * hash(sd + q + i))); } }
  for (const [ku, kv, r] of kn) { const P = pl(ku, kv); if (X.cam.depth(P) < 16) continue; const ring = (m, dir = 1) => pathOf(sclip(Array.from({ length: 9 }, (_, i) => { const e = X.cam.project(pl(ku + Math.cos(dir * i / 9 * 6.283) * r * 1.7 * m, kv + Math.sin(dir * i / 9 * 6.283) * r * m)); return [e.x, e.y]; }))); const o1 = ring(1); if (o1) d += o1 + ring(0.66, -1) + (r * s > 9 ? ring(0.3) : ""); }
  return d;
}
function taper(p, w) { if (w < 2.6) { const mid = p.map((c) => `${r0(c[0])},${r0(c[1])}`), bk = p.slice(1, -1).filter((_, i) => i % 2 === 0).map((c) => `${r0(c[0])},${r1(c[1] + w)}`).reverse(); return "M" + mid.join("L") + (bk.length ? "L" + bk.join("L") : "") + "Z"; } const n = p.length - 1, A = [], B = []; p.forEach((c, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = w * 0.5 * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * i / n)), 0.7); A.push([c[0] - dy / l * h, c[1] + dx / l * h]); B.unshift([c[0] + dy / l * h, c[1] - dx / l * h]); }); const q = [...A, ...B]; return pathOf(q); }
// a wavy strip along u between two v edges, hand-cut (shadow / light side of a log)
function strip(X, pl, u0, u1, va, vb, seed, o = {}) { const sp = X.span(pl, u0, u1, (va + vb) / 2); if (!sp) return ""; const N = clamp(Math.round((sp[1] - sp[0]) / (o.step ?? 16)), 4, 26), A = [], B = [], H = vb - va; for (let i = 0; i <= N; i++) { const u = lerp(sp[0], sp[1], i / N), q = Math.round(u / 16) + seed * 31; A.push(pl(u, va + (o.a ? j(q, o.a) * Math.abs(H) : 0))); B.unshift(pl(u, vb + j(q + 5, o.b ?? 0.16) * H)); } return X.pd([...A, ...B]); }
// broken light strokes along a log's back
function glints(X, pl, u0, u1, v, h, seed) { const sp = X.span(pl, u0, u1, v); if (!sp) return ""; let d = "", u = sp[0] + 20 * hash(seed), i = 0; while (u < sp[1] && i < 12) { const l = 26 + 90 * hash(seed + i * 3), e = Math.min(u + l, u1 - 1), m = (u + e) / 2, hh = h * (0.6 + 0.6 * hash(seed + i)); if (e - u > 6) d += X.pd([pl(u, v), pl(lerp(u, m, 0.5), v + hh * 0.8), pl(m, v + hh), pl(lerp(m, e, 0.6), v + hh * 0.7), pl(e, v + hh * 0.1), pl(m, v - hh * 0.2)]); u = e + 14 + 50 * hash(seed + i * 7); i++; } return d; }

// ---------------------------------------------------------------- a wall of round logs
function logWall(X, pl, u0, u1, o = {}) {
  const Hh = WP.ROOM.log, base = o.cols ?? [M.log, M.logL, M.logD], N = Math.ceil((o.top ?? WP.ROOM.beam + 10) / Hh), z = 0.12 * (1 - stoveNess()) + (o.dark ?? 0); let body = "", sh2 = "", sh = "", hi = "", gr = "", ch = "", ed = "", bark = "";
  for (let k = o.from ?? 0; k < N; k++) { const v0 = k * Hh, v1 = v0 + Hh, sd = (o.seed ?? 3) * 41 + k * 17, d = X.pd([pl(u0, v0), pl(u1, v0), pl(u1, v1), pl(u0, v1)]); if (!d) continue;
    body += fill(d, mix(mix(base[0], hash(sd) < 0.5 ? base[2] : base[1], 0.22 * hash(sd + 1)), base[2], z));
    sh += strip(X, pl, u0, u1, v0, v0 + Hh * 0.3, sd, { b: 0.3 }); sh2 += strip(X, pl, u0, u1, v0 + Hh * 0.9, v1, sd + 8, { a: 0.4, b: 0 }); hi += strip(X, pl, u0, u1, v0 + Hh * 0.6, v0 + Hh * 0.82, sd + 2, { a: 0.35, b: 0.3, step: 22 });
    gr += grain(X, pl, u0, u1, v0 + 2.4, v1 - 1.6, { seed: sd, gap: 30, max: 5 });
    if (k > 0) { ch += strip(X, pl, u0, u1, v0 - 1.1, v0 + 1.1, sd + 3, { a: 0.35, b: 0.35, step: 14 }); }
    const sp = X.span(pl, u0, u1, v0); if (sp) for (const [off, q] of [[-1.3, 1], [1.3, 2]]) { const A = [], n = 9; for (let i = 0; i <= n; i++) { const u = lerp(sp[0], sp[1], i / n), P = pl(u, v0 + off + j(Math.round(u / 20) + sd * q, 0.5)); if (X.cam.depth(P) > 16) { const e = X.cam.project(P); A.push(`${r0(e.x)},${r0(e.y)}`); } } if (A.length > 1 && k > 0) ed += "M" + A.join("L"); }
    const bu = u0 + (u1 - u0) * hash(sd + 9); bark += glints(X, pl, bu, Math.min(u1, bu + 90), v1 - 3.6, 2.4, sd + 4); }
  const Pm = pl(clamp(o.mid ?? (u0 + u1) / 2, u0, u1), 100), w = X.iw(Pm, 0.7);
  return body + fill(sh, base[2]) + fill(sh2, base[2], 0.6) + fill(hi, base[1], X.soft ? 0.3 : 0.5) + fill(bark, mix(base[2], WL.INK, 0.3), 0.6) + fill(gr, mix(base[2], WL.INK, 0.45), X.soft ? 0.5 : 0.85) + fill(ch, mix(M.chink, base[2], X.soft ? 0.6 : 0.35)) + line(ed, X.inkC, w, X.soft ? 0.7 : 1);
}
// a timber / board box: visible faces in flat tones, grain along the long side, axe-cut lower edge if o.axe
function timber(X, b, o = {}) {
  const [x0, x1, y0, y1, h0, h1] = b, C = X.C, c = o.cols ?? [M.beam, M.beamL, M.beamD], sd = o.seed ?? r0(x0 * 3 + y0 * 7 + h0), tn = o.tone ?? {};
  const F = [["T", C[2] > h1, H0(h1), x0, x1, y0, y1, 0.75], ["B", C[2] < h0, H0(h0), x0, x1, y0, y1, -0.55], ["N", C[1] < y0, Y0(y0), x0, x1, h0, h1, -0.3], ["S", C[1] > y1, Y0(y1), x0, x1, h0, h1, 0], ["W", C[0] < x0, X0(x0), y0, y1, h0, h1, -0.25], ["E", C[0] > x1, X0(x1), y0, y1, h0, h1, -0.45]];
  let s = "", all = "", g = "", li = "", Pn = null;
  for (const [nm, vis, pl0, a0, a1, b0, b1, tt] of F) { if (!vis || o.skip?.includes(nm)) continue; const long = a1 - a0 >= b1 - b0, pl = long ? pl0 : swap(pl0), [u0, u1, v0, v1] = long ? [a0, a1, b0, b1] : [b0, b1, a0, a1], q = tn[nm] ?? tt;
    let d; if (o.axe && long) { const sp = X.span(pl, u0, u1, (v0 + v1) / 2); if (!sp) continue; const A = [], B = [], n = clamp(Math.round((sp[1] - sp[0]) / 13), 4, 30), e = (u, k) => j(Math.round(u / 13) * 3 + sd + k, o.axe); for (let i = 0; i <= n; i++) { const u = lerp(sp[0], sp[1], i / n); A.push(pl(u, v0 + (nm === "S" || nm === "N" ? e(u, 0) : nm === "B" ? 0 : 0))); B.unshift(pl(u, v1 + (nm === "B" ? 0 : e(u, 2) * 0.5))); } d = X.pd([...A, ...B]); } else d = X.pd([pl(u0, v0), pl(u1, v0), pl(u1, v1), pl(u0, v1)]);
    if (!d) continue; const col = q >= 0 ? mix(c[0], c[1], q) : mix(c[0], c[2], -q * 1.3); s += fill(d, col); all += d; const m = pl(clamp((u0 + u1) / 2, u0, u1), (v0 + v1) / 2); Pn ??= m;
    if (o.grain !== 0) { g += grain(X, pl, u0, u1, v0, v1, { seed: sd + nm.charCodeAt(0), gap: o.grain ?? 24, knots: o.knots, max: o.max ?? 7, w: o.gw }); if (o.lit !== 0 && nm !== "B") li += glints(X, pl, u0, u1, lerp(v0, v1, 0.8), Math.min(2.4, (v1 - v0) * 0.11), sd + 5); } }
  if (!all) return ""; const near = [clamp(C[0], x0, x1), clamp(C[1], y0, y1), clamp(C[2], h0, h1)], P = X.cam.depth(near) > 20 ? near : Pn;
  return s + fill(li, c[1], 0.8) + fill(g, mix(c[2], WL.INK, 0.35), 0.9) + ink(all, o.ink ?? X.iw(P), sd, X.inkC);
}
// boards side by side on a floor / ceiling: seams, grain, nail heads
function boards(X, h, o = {}) {
  const pl = swap(H0(h)), W = o.w ?? 22, c = o.cols ?? [M.plank, M.plankL, M.plankD], y1 = WP.ROOM.y1 + (o.ext ?? 0), y0 = o.y0 ?? 0; let s = "", g = "", seam = "", nails = "";
  for (let i = 0; i * W < 460; i++) { const x = i * W, d = X.pd([pl(y0, x), pl(y1, x), pl(y1, x + W), pl(y0, x + W)]); if (!d) continue; const sd = (o.seed ?? 7) * 13 + i * 5; s += fill(d, mix(c[0], hash(sd) < 0.5 ? c[2] : c[1], 0.34 * hash(sd + 2))); seam += d; g += grain(X, pl, y0, y1, x + 1, x + W - 1, { seed: sd, gap: 34, max: 4, knots: 150 });
    const jy = 40 + 250 * hash(sd + 4); for (const yy of [jy]) { if (yy < y0) continue; const a = X.pd([pl(yy, x), pl(yy + 0.8, x), pl(yy + 0.8, x + W), pl(yy, x + W)]); if (a && X.cam.depth(pl(yy, x + W / 2)) > 25) { seam += a; for (const [du, dv] of [[-4, 4], [-4, W - 4], [5, 4], [5, W - 4]]) { const q = X.cam.project(pl(yy + du, x + dv)); if (q.z > 25 && q.x > -20 && q.x < 1100 && q.y < 1940 && q.y > -20) { const r = clamp(q.s * 0.7, 1.6, 6); nails += `M${r1(q.x - r)},${r1(q.y)}a${r1(r)},${r1(r * 0.6)} 0 1 0 ${r1(r * 2)},0a${r1(r)},${r1(r * 0.6)} 0 1 0 ${r1(-r * 2)},0`; } } } } }
  return s + fill(g, mix(c[2], WL.INK, 0.35), X.soft ? 0.45 : 0.8) + line(seam, X.soft ? X.inkC : WL.INK, clamp(X.cam.F / 420, 2.4, 5), 0.95) + fill(nails, WL.INK);
}

// ---------------------------------------------------------------- outside, seen through the holes (when o.out is not given)
const outside = (X) => { const k = stoveNess(); return outside0(X) + (k > 0.01 ? blendG(`<rect width="1080" height="1920" fill="${M.moonDisc}" opacity="${r1(k * 2) / 10}"/>`, "screen") : ""); };      // the night outside stays cold and pale when the room goes red
function outside0(X) {
  if (X.o.out != null) return X.o.out; const y = horizon(X.view, X.over), F = X.cam.F, m = X.morning; if (WP.VIEWS[X.view].pitch) return `<rect width="1080" height="1920" fill="${M.snow}"/>`;
  const u = F / 1500, tr = (seed, base, hh, col, st) => { let d = `M-20,${r0(base)}`; for (let x = -20, i = 0; x < 1100; i++) { const w = st * (0.7 + 0.7 * hash(seed + i)), h = hh * (0.45 + 0.75 * hash(seed + i * 3)); d += `L${r0(x + w * 0.2)},${r0(base - h * 0.35)}L${r0(x + w * 0.5)},${r0(base - h)}L${r0(x + w * 0.8)},${r0(base - h * 0.35)}L${r0(x + w)},${r0(base - h * 0.06)}`; x += w; } return fill(d + `V${r0(base + 6)}H-20Z`, col); };
  let s = `<rect width="1080" height="1920" fill="${M.sky}"/>` + fill(`M0,${r0(y - 150 * u)}Q300,${r0(y - 190 * u)} 620,${r0(y - 140 * u)}T1080,${r0(y - 170 * u)}V${r0(y + 5)}H0Z`, M.sky2) + fill(`M-20,${r0(y - 270 * u)}q220,${r0(-34 * u)} 420,0t520,${r0(-14 * u)}q-200,${r0(44 * u)} -420,${r0(28 * u)}t-520,${r0(-14 * u)}Z`, M.cloud) + tr(3, y + 2, 34 * u, M.far, 20 * u);
  s += `<rect y="${r0(y)}" width="1080" height="${r0(1920 - y)}" fill="${M.ice}"/>` + fill(`M0,${r0(y + 60 * u)}l360,${r0(-14 * u)} 300,${r0(12 * u)} 420,${r0(-18 * u)}v${r0(26 * u)}l-500,${r0(16 * u)} -580,${r0(-8 * u)}Z`, M.iceL, 0.6) + fill(`M0,${r0(y + 150 * u)}l280,${r0(16 * u)} 420,${r0(-26 * u)} 380,${r0(14 * u)}v${r0(20 * u)}l-420,${r0(18 * u)}Z`, M.iceL, 0.45);
  s += fill(`M-20,${r0(y + 300 * u)}Q220,${r0(y + 210 * u)} 560,${r0(y + 280 * u)}T1100,${r0(y + 240 * u)}V1920H-20Z`, M.snow) + fill(`M-20,${r0(y + 330 * u)}Q240,${r0(y + 236 * u)} 520,${r0(y + 306 * u)}Q360,${r0(y + 300 * u)} -20,${r0(y + 420 * u)}Z`, M.snowL);
  if (!m) { const n = X.o.farLights ?? 0; WP.LAKE.lights.forEach((P, i) => { const a = clamp(n - i); if (!a) return; const q = lightAt(X, i), r = 7 * u; s += `<g opacity="${r1(a)}">${fill(blob(q.x, q.y, r * 3.2, r * 2.8, 5 + i, 9), E.halo, 0.35)}<rect x="${r1(q.x - r)}" y="${r1(q.y - r)}" width="${r1(r * 2)}" height="${r1(r * 1.8)}" rx="2" fill="${E.light1}"/>${line(`M${r0(q.x - 7 * u)},${r0(y + 16 * u)}h${r0(14 * u)}M${r0(q.x - 4 * u)},${r0(y + 30 * u)}h${r0(11 * u)}M${r0(q.x - 6 * u)},${r0(y + 46 * u)}h${r0(9 * u)}`, E.light1, 4 * u, 0.6)}</g>`; }); }
  return s;
}
// the far houses: true direction from the eye, on the horizon; TABLE2 / BED sit too high or low for them, so they hang on the window there
function lightAt(X, i) { const y = horizon(X.view, X.over), u = X.cam.F / 1500, w = X.cam.project([232, 0, 120]), v = X.view === "WINDOW" || X.view === "TABLE2" || X.view === "TABLE" || X.view === "STOVE" || X.view === "FRAME" ? 1 : 0; const px = v ? w.x + (i ? 12 : -13) * w.s : X.cam.project([89, 0, 120]).x + (i ? 16 : -12) * X.cam.F / 210; return { x: px, y: y - 5 * u, s: u }; }

// ---------------------------------------------------------------- the things of the north wall
const rectP = (pl, a, b, c, d) => [pl(a, c), pl(b, c), pl(b, d), pl(a, d)];
function win(X) {
  const W = WP.WINDOW, N = Y0(0), hole = X.pd(rectP(N, W.x0, W.x1, W.h0, W.h1)); if (!hole) return { s: "", hole: "" };
  const wc = [M.win, mix(M.win, M.chink, 0.45), M.winD], b = (x0, x1, h0, h1, y1, sd) => timber(X, [x0, x1, 0, y1, h0, h1], { cols: wc, seed: sd, grain: 20, knots: 0, lit: 0 }), xm = (W.x0 + W.x1) / 2, hm = W.h0 + 42;
  let s = clip(hole, outside(X));
  const s0 = X.sAt([xm, 0, 120]);                                                                      // frost flowers in the pane corners
  if (!X.o.noFrost) { let f = ""; for (const [x, h, sx, sh, k] of [[W.x0, W.h0, 1, 1, 1.25], [W.x1, W.h0, -1, 1, 1], [W.x0, W.h1, 1, -1, 0.7], [W.x1, W.h1, -1, -1, 0.8]]) { const pts = [N(x, h)]; for (let i = 0; i <= 8; i++) { const a = i / 8 * 90 * D2, r = k * (i % 2 ? 8 : 14) * (0.8 + 0.4 * hash(i + x + h)); pts.push(N(x + sx * Math.cos(a) * r, h + sh * Math.sin(a) * r)); } f += X.pd(pts); } s += fill(f, M.frost, X.morning ? 0.55 : 0.4); }
  s += b(xm - 1.6, xm + 1.6, W.h0, W.h1, 3, 5) + b(W.x0, W.x1, hm - 1.6, hm + 1.6, 3.4, 6);
  s += b(W.x0 - 7, W.x0, W.h0 - 3, W.h1 + 3, 4.5, 7) + b(W.x1, W.x1 + 7, W.h0 - 3, W.h1 + 3, 4.5, 8) + b(W.x0 - 9, W.x1 + 9, W.h1, W.h1 + 7, 5, 9) + b(W.x0 - 11, W.x1 + 11, W.h0 - 6, W.h0, 13, 10);
  // plain checked curtains, gathered to the sides on a thin rod
  if (X.view !== "FACE") { const id = WL.uid("c"), z = r1(s0 * 7), q = r1(z / 2); s += `<pattern id="${id}" width="${z}" height="${z}" patternUnits="userSpaceOnUse"><rect width="${z}" height="${z}" fill="${M.check2}"/><rect width="${q}" height="${z}" fill="${M.check}" opacity=".55"/><rect width="${z}" height="${q}" fill="${M.check}" opacity=".55"/></pattern>`;
    s += timber(X, [W.x0 - 16, W.x1 + 16, 7, 8.6, 165.5, 167], { cols: [M.iron, M.tinD, M.ironD], grain: 0 });
    for (const sg of X.o.oneCurtain ? [-1] : [1, -1]) { const xo = sg > 0 ? W.x0 - 13 : W.x1 + 13, wd = 19, sway = Math.sin(X.t * 0.9 + sg) * 0.35 + (X.cd.wind ?? 0) * 3, pl = Y0(8), A = [], fo = []; const e = (u, h) => pl(xo + sg * (u * wd * (1 - 0.32 * Math.exp(-(((h - 100) / 16) ** 2)) + 0.05 * Math.sin(h / 9)) + sway * (166 - h) / 90), h);
      for (let h = 166; h >= 76; h -= 10) A.push(e(0, h)); for (let i = 0; i <= 4; i++) A.push(e(i / 4, 75 + (i % 2) * 1.6)); for (let h = 76; h <= 166; h += 10) A.push(e(1, h)); const d = X.pd(A); if (!d) continue;
      let sh = "", ln = ""; for (const u of [0.25, 0.52, 0.8]) { const L = []; for (let h = 164; h >= 78; h -= 12) L.push(e(u, h)); const R = L.map((_, i) => e(u + 0.11 * Math.sin((i + 1) / L.length * 2.6), 164 - i * 12)).reverse(); sh += X.pd([...L, ...R]); const p = L.map((P) => X.cam.project(P)); if (p[0].z > 16) ln += "M" + p.map((q) => `${r0(q.x)},${r0(q.y)}`).join("L"); }
      const band = X.pd([e(0, 103), e(1, 103), e(1, 98), e(0, 98)]);
      s += fill(d, `url(#${id})`) + blendG(fill(sh, M.checkD, 0.62) + fill(d, M.curtain, 0.25), "multiply") + line(ln, WL.INK, X.iw(pl(xo, 120), 0.35), 0.7) + fill(band, M.checkD) + ink(band, X.iw(pl(xo, 120), 0.5), 3) + ink(d, X.iw(pl(xo, 120), 0.8), 4 + sg); } }
  return { s, hole };
}
function doorway(X) {
  const D = WP.DOOR, N = Y0(0), hole = X.pd(rectP(N, D.x0, D.x1, 0, D.h)); if (!hole) return { s: "", hole: "", leaf: "", lintel: "" };
  const op = clamp(X.o.door ?? 0), br = clamp(X.o.broken ?? 0), wood = [M.door, mix(M.door, M.beamL, 0.5), M.doorD]; let s = "", leaf = "";
  if (op > 0.01 || br > 0.01) { s += clip(hole, outside(X)); s += timber(X, [D.x0, D.x1, -10, 2, -3, 2.2], { cols: [M.postD, M.post, M.doorD], seed: 3 }); if (!X.morning) s += clip(hole, X.pd(rectP(N, D.x0, D.x0 + 5, 0, D.h)) ? fill(X.pd(rectP(N, D.x0, D.x0 + 5, 0, D.h)), M.logD) : ""); }
  const n = 4, w = (D.x1 - D.x0) / n, a = op * D.max * D2, ca = Math.cos(a), sa = Math.sin(a), Lp = (off) => (u, h) => [D.hinge + u * ca - off * sa, 1 + u * sa + off * ca, h];
  const F = Lp(0), face = (X.C[1] - 1) * ca - (X.C[0] - D.hinge) * sa > 0;                               // do we see the room side of the leaf?
  if (br < 0.02) { let g = "", all = "", sh = ""; const P = Lp(face ? 0 : -4);
    for (let i = 0; i < n; i++) { const d = X.pd(rectP(P, i * w, (i + 1) * w, 1, D.h - 1)); if (!d) continue; leaf += fill(d, mix(face ? wood[0] : wood[2], wood[i % 2 ? 1 : 2], 0.3 * hash(i + 2))); all += d; sh += X.pd(rectP(P, i * w, i * w + 2.2, 1, D.h - 1)); g += grain(X, swap(P), 1, D.h - 1, i * w + 1, (i + 1) * w - 1, { seed: 60 + i, gap: 24, max: 4, knots: 70 }); }
    const ed = op > 0.01 ? X.pd([F(D.x1 - D.x0, 1), Lp(-4)(D.x1 - D.x0, 1), Lp(-4)(D.x1 - D.x0, D.h - 1), F(D.x1 - D.x0, D.h - 1)]) : "", Pm = P(37, 90), iw = X.cam.depth(Pm) > 20 ? X.iw(Pm) : 6;
    leaf += fill(sh, wood[2], 0.7) + fill(g, mix(wood[2], WL.INK, 0.4), 0.9) + (ed ? fill(ed, wood[1]) : "") + ink(all + ed, iw, 5);
    if (face) { for (const h of [34, 136]) { const bd = X.pd(rectP(P, 3, 71, h - 6, h + 6)); leaf += fill(bd, mix(wood[0], wood[1], 0.45)) + fill(grain(X, P, 3, 71, h - 6, h + 6, { seed: h, gap: 22, max: 3, knots: 60 }), wood[2]) + ink(bd, iw * 0.9, h); const st = X.pd([P(0, h - 2.6), P(40, h - 2), P(44, h), P(40, h + 2), P(0, h + 2.6)]); leaf += fill(st, M.iron) + ink(st, iw * 0.7, h + 1); for (const u of [8, 24, 38]) { const q = X.cam.project(P(u, h)); if (q.z > 20) leaf += `<circle cx="${r1(q.x)}" cy="${r1(q.y)}" r="${r1(clamp(q.s * 0.8, 1.6, 7))}" fill="${M.tinD}"/>`; } }
      const la = X.pd(rectP(P, 58, 73, 88, 92)), kn = X.pd(rectP(P, 62, 65, 82, 98)); leaf += fill(kn, M.iron) + ink(kn, iw * 0.6, 3) + fill(la, M.tinD) + ink(la, iw * 0.7, 4); }
  } else { for (let i = 0; i < n * 2; i++) { const top = i % 2, sd = 30 + i, k = Math.min(1, br * (1 + 0.35 * hash(sd))), e = 1 - (1 - k) ** 2, u0 = (i >> 1) * w, h0 = top ? 88 : 2, h1 = top ? 170 : 86, cx = D.x0 + u0 + w / 2, ch = (h0 + h1) / 2, C = [cx + (cx - 89) * 2.4 * e + j(sd, 26) * e, e * (70 + 70 * hash(sd + 1)), ch + e * (top ? 26 : 34) * (1 - 1.9 * k) - e * j(sd + 2, 14)]; if (C[2] < 8) C[2] = 8; const ro = j(sd + 3, 150) * e * D2, ti = j(sd + 4, 1.2) * e, hw = w / 2, hl = (h1 - h0) / 2;
      const Q = (a, b) => { const x = a * Math.cos(ro) - b * Math.sin(ro), z = a * Math.sin(ro) + b * Math.cos(ro); return [C[0] + x, C[1] + z * Math.sin(ti), C[2] + z * Math.cos(ti)]; }, up = top ? 1 : -1;
      const d = X.pd([Q(-hw, -hl * up), Q(-hw * 0.3, -hl * up - 9 * up), Q(0, -hl * up + 3), Q(hw * 0.5, -hl * up - 5 * up), Q(hw, -hl * up), Q(hw, hl * up), Q(-hw, hl * up)]); if (!d || X.cam.depth(C) < 30) continue; leaf += fill(d, mix(wood[0], wood[1], hash(sd) * 0.6)) + fill(grain(X, (u, v) => Q(v, u), -hl, hl, -hw + 1, hw - 1, { seed: sd, gap: 24, max: 4, knots: 0 }), wood[2]) + ink(d, X.iw(C), sd); }
    let sp = ""; for (let i = 0; i < 16; i++) { const a = hash(i + 70) * 6.28, r = br * (60 + 150 * hash(i + 90)), q = X.cam.project([89 + Math.cos(a) * r * 0.8, 20 + br * 90 * hash(i), 90 + Math.sin(a) * r * 0.7 - 60 * br * br]), l = q.s * (3 + 5 * hash(i + 3)), b = a + br * 5; sp += `M${r0(q.x)},${r0(q.y)}l${r0(Math.cos(b) * l)},${r0(Math.sin(b) * l)}l${r0(Math.sin(b) * l * 0.25)},${r0(-Math.cos(b) * l * 0.25)}Z`; } leaf += fill(sp, M.postL, 1 - br * 0.5) + line(sp, WL.INK, 2.5, 1 - br * 0.5); }
  // casing: left jamb + lintel (the right jamb is the POST)
  s += timber(X, [D.x0 - 11, D.x0, 0, 7, 0, D.h + 1], { cols: [M.post, M.postL, M.postD], seed: 21, tone: { S: -0.45 } });
  return { s, hole, leaf, lintel: timber(X, [D.x0 - 14, D.x1 + 1, 0, 8, D.h, D.h + 13], { cols: [M.post, M.postL, M.postD], seed: 22, tone: { S: -0.3 }, axe: 0.5 }) };
}
// the cut: one short clean stroke of a knife, 4 cm wide; pale = fresh
function cut(X, x, h, y, o = {}) { const pl = Y0(y), g = clamp(o.u ?? 1), w = (o.w ?? 4.2) * g, sd = r0(h * 3 + x), L = x - (o.w ?? 4.2) / 2, sl = j(sd, 0.22), P = (u, v) => pl(L + u * w, h + sl * (u - 0.5) + v); if (g < 0.03) return "";
  const T = o.th ?? 0.62, d = X.pd([P(0, 0), P(0.3, T), P(0.75, T * 0.85), P(1, 0.1), P(0.7, -T * 0.7), P(0.25, -T * 0.6)]), lp = X.pd([P(0.1, -T * 0.8), P(0.7, -T * 1.05), P(1, -0.15), P(0.75, -T * 2), P(0.2, -T * 1.7)]);
  return o.pale ? line(d, WL.INK, X.iw(P(0.5, 0), 0.5) * 1.6) + fill(d, M.cutNew) : fill(lp, M.postL, 0.8) + fill(d, M.cut) + line(d, M.cut, 1.5); }
function post(X) {
  const K = WP.POST, m = { dad: 3, beam: true, josieToday: 0, josieNew: 0, ...(X.o.marks ?? {}) }, S = WP.MARKS, y = K.y; let s = timber(X, [K.x0, K.x1, 0, y, 0, 196], { cols: [M.post, M.postL, M.postD], seed: 9, tone: { S: 0.18, W: -0.35, E: -0.35 }, grain: 21, knots: 95, max: 9, gw: 0.85 });
  if (X.C[1] < y + 20) return s; for (const h of S.mama) s += cut(X, S.cols.mama, h, y, { w: 3.6, th: 0.42 }); for (const h of S.brother) s += cut(X, S.cols.brother, h, y, { w: 3.4, th: 0.42 }); for (const h of S.josie) s += cut(X, S.cols.josie, h, y, { w: 4, th: 0.42 }); S.dad.slice(0, m.dad).forEach((h) => { s += cut(X, S.cols.dad, h, y, { w: 5.4, th: 0.5 }); });
  // Mama's small flower over the oldest column: five plain petals and a stem
  const pl = Y0(y), fx = S.cols.mama, fh = S.mama[S.mama.length - 1] + 5.6; let f = ""; for (let i = 0; i < 5; i++) { const a = (90 + i * 72) * D2; f += X.pd(Array.from({ length: 7 }, (_, k) => { const b = k / 7 * 6.283, r = 1.05 + 0.75 * Math.cos(b), q = 0.62 * Math.sin(b); return pl(fx + Math.cos(a) * (r + 0.3) - Math.sin(a) * q, fh + Math.sin(a) * (r + 0.3) + Math.cos(a) * q); })); } const w = X.iw(pl(fx, fh), 0.34);
  s += fill(f, M.postD, 0.55) + line(f + X.pd([pl(fx - 0.1, fh - 1.6), pl(fx + 0.3, fh - 3.8), pl(fx + 0.1, fh - 1.6)]), M.cut, w);
  if (m.josieToday) s += cut(X, S.cols.josie, S.today, y, { pale: !m.old, u: m.josieToday, w: 6, th: 0.55 }); if (m.josieNew) s += cut(X, S.cols.josie, S.morning, y, { pale: true, u: m.josieNew, w: 6, th: 0.55 });
  return s; }
const beamMark = (X) => ((X.o.marks ?? {}).beam === false ? "" : cut(X, WP.MARKS.cols.dad + 3, WP.MARKS.beam, 16, { pale: true, w: 8, th: 0.55, u: (X.o.marks ?? {}).beam === undefined ? 1 : +X.o.marks.beam }));
const BT = [[-0.35, -0.7], [-0.18, -0.6], [0.1, -0.42], [0.1, -0.42]];
const beam = (X, i) => { const b = WP.BEAMS[i]; return timber(X, [0, 460, b.y0, b.y1, 196, 217], { seed: 80 + i * 9, axe: 0.9, tone: { S: BT[i][0], B: BT[i][1] }, grain: 25, max: 8, knots: 105 }); };
function shelf(X) {
  const S = WP.SHELF, c = [M.shelf, mix(M.shelf, M.tableL, 0.5), M.shelfD]; let s = "";
  for (const x of [S.x0 + 5, S.x1 - 8]) { const P = X0(x + 1.5), d = X.pd([P(0, S.h - 3), P(S.d - 3, S.h - 3), P(S.d - 5, S.h - 6), P(4, S.h - 17), P(0, S.h - 18)]), d2 = X.pd([Y0(3)(x, S.h - 3), Y0(3)(x + 3, S.h - 3), Y0(3)(x + 3, S.h - 18), Y0(3)(x, S.h - 18)]); s += fill(d2, c[2]) + ink(d2, X.iw([x, 3, S.h], 0.6), 3) + fill(d, c[2]) + ink(d, X.iw([x, 3, S.h], 0.6), 4); }
  s += timber(X, [S.x0, S.x1, 0, S.d, S.h - 3, S.h], { cols: c, seed: 31, knots: 0, lit: 0 }); const p = (x, y = 9) => { const q = X.cam.project([x, y, S.h]); return { x: q.x, y: q.y, k: q.s }; }, tl = clamp((X.C[2] - S.h) / 200, 0.02, 0.3);
  if (X.o.tin === "down") s += WX.lardTin({ ...p(171), side: true, tilt: tl }).svg; else s += WX.lardTin({ ...p(170), tilt: tl }).svg; if (X.o.cups !== false) s += WX.cup({ ...p(181.5, 11), tilt: tl }).svg; return s; }
function stove(X) {
  const V = WP.STOVE, c = [M.stove, M.stoveL, M.stoveD], k = X.stove, warm = mix(M.stove, E.ember, 0.16 * k); let s = "";
  s += tube(X, [350, 26], 7.5, V.h - 2, 217, [M.iron, M.stoveL, M.ironD]);
  for (const [x, y] of [[V.x0 + 5, V.y1 - 7], [V.x1 - 10, V.y1 - 7]]) s += timber(X, [x, x + 5, y, y + 5, 0, 13], { cols: c, grain: 0 });
  s += timber(X, [V.x0 + 2, V.x1 - 2, V.y0 + 2, V.y1 - 2, 12, V.h - 4], { cols: [warm, c[1], c[2]], grain: 0, seed: 40 }); const F = Y0(V.y1 - 2), W = X.iw([330, V.y1, 50]);
  const pn = (a, b, h0, h1, col, sd) => { const d = X.pd(rectP(F, a, b, h0, h1)); return fill(d, col) + ink(d, W * 0.75, sd); };
  s += fill(X.pd([F(V.x0 + 3, 13), F(V.x0 + 9, 13), F(V.x0 + 7, 83), F(V.x0 + 3, 83)]), c[1], 0.7) + pn(309, 354, 26, 74, mix(M.stove, M.stoveL, 0.35), 2) + pn(313, 350, 30, 70, c[2], 3) + pn(316, 347, 50, 66, mix(M.stoveD, M.stove, 0.5), 4);
  const g = WP.STOVE.gap, gp = X.pd([F(g[0], g[2]), F(g[1], g[2] + 0.4), F(g[1] - 0.6, g[3]), F(g[0] + 0.5, g[3] - 0.5)]), gi = X.pd([F(g[0] + 1, g[2] + 0.8), F(g[1] - 1, g[2] + 1), F(g[1] - 3, g[2] + 4.5), F(g[0] + 13, g[2] + 3.2), F(g[0] + 4, g[2] + 5.4)]); s += fill(gp, mix(M.stoveD, E.ember, clamp(k * 1.6))) + fill(gi, E.emberL, k) + ink(gp, W * 0.8, 5); let bars = ""; for (const x of [328, 334, 340]) bars += X.pd(rectP(F, x - 0.7, x + 0.7, g[2], g[3])); s += fill(bars, WL.INK);
  if (k > 0.05) s += blendG(fill(X.pd(rectP(F, 317, 351, 30, 50)), E.ember, 0.3 * k), "screen");
  s += pn(352, 358, 47, 51, M.tinD, 6) + pn(V.x0 + 8, V.x1 - 8, 16, 22, c[2], 7) + timber(X, [V.x0 - 3, V.x1 + 3, V.y0 - 2, V.y1 + 3, V.h - 4, V.h], { cols: [M.stoveL, mix(M.stoveL, M.rim, 0.25 * X.L), M.stoveD], grain: 0, seed: 41 });
  if (X.o.pot === "stove") { const q = X.cam.project(WP.POT); s += WX.pot({ x: q.x, y: q.y, k: q.s, tilt: clamp((X.C[2] - 100) / 110, 0.05, 0.4), in: "fat", steam: X.o.steam ?? 0, lid: X.o.lid ?? 0, t: X.t }).svg; }
  return s; }
function tube(X, [x, y], r, h0, h1, c) { const a = X.cam.project([x, y, h0]), b = X.cam.project([x, y, h1]); if (a.z < 20 || a.x < -300 || a.x > 1380) return ""; const w = r * a.s, d = `M${r1(a.x - w)},${r1(a.y)}V${r1(Math.max(-60, b.y))}H${r1(a.x + w)}V${r1(a.y)}Z`, ring = (h) => { const q = X.cam.project([x, y, h]); return `M${r1(q.x - w * 1.12)},${r1(q.y)}h${r1(w * 2.24)}v${r1(3.2 * q.s)}h${r1(-w * 2.24)}Z`; }, rr = ring(128) + ring(196);
  return fill(d, c[0]) + fill(`M${r1(a.x - w * 0.62)},${r1(a.y)}V${r1(Math.max(-60, b.y))}h${r1(w * 0.36)}V${r1(a.y)}Z`, c[1], 0.8) + fill(`M${r1(a.x + w * 0.3)},${r1(a.y)}V${r1(Math.max(-60, b.y))}H${r1(a.x + w)}V${r1(a.y)}Z`, c[2]) + ink(d, X.iw([x, y, 120]), 8) + fill(rr, c[0]) + ink(rr, X.iw([x, y, 120], 0.6), 9); }
// split firewood beside the stove: round ends with rings
function wood(X) { let s = ""; const pl = Y0(34); for (const [x, h, r, sd] of [[273, 6, 6, 1], [286, 6, 6.4, 2], [279, 17, 6.2, 3], [291, 18, 5.4, 4], [272, 28, 5.8, 5], [285, 29, 6.3, 6], [278, 40, 5.8, 7]]) { const el = (m) => X.pd(Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.283, w = 1 + j(sd * 7 + i, 0.06); return pl(x + Math.cos(a) * r * m * w, h + Math.sin(a) * r * m * w); })), d = el(1); if (!d || X.cam.depth(pl(x, h)) < 24) continue; s += fill(d, M.beamD) + fill(el(0.84), M.postL) + line(el(0.6) + el(0.34), M.postD, X.iw(pl(x, h), 0.4)) + fill(el(0.12), M.postD) + ink(d, X.iw(pl(x, h), 0.8), sd); } return s; }

// ---------------------------------------------------------------- east wall, bed, table
function eastThings(X) {
  const E1 = X0(458), p = (y, h) => { const q = X.cam.project(E1(y, h)); return { x: q.x, y: q.y, k: q.s, z: q.z }; }; if (X.C[0] > 440 || p(170, 150).z < 60 || X.cam.v.yaw < -60 || X.cam.v.yaw > 60) return ""; let s = "";
  s += timber(X, [454, 460, 96, 214, 158, 165], { cols: [M.shelf, M.tableL, M.shelfD], seed: 51, knots: 0 });
  const coat = (y, w, l, c, cd, sd) => { const A = [[0, 0], [0.16, -4], [0.34, -10], [0.46, -26], [0.5, -l * 0.7], [0.52, -l], [0.2, -l - 2], [-0.05, -l + 1], [-0.3, -l - 2], [-0.52, -l + 1], [-0.5, -l * 0.6], [-0.45, -24], [-0.3, -9], [-0.14, -4]].map(([a, h]) => E1(y + a * w, 160 + h)), d = X.pd(A), W = X.iw(E1(y, 120)), sh = X.pd([[0.1, -8], [0.34, -10], [0.46, -26], [0.52, -l], [0.2, -l - 2], [0.24, -40]].map(([a, h]) => E1(y + a * w, 160 + h))), sl = X.pd([[-0.44, -14], [-0.62, -44], [-0.6, -70], [-0.42, -70], [-0.36, -40]].map(([a, h]) => E1(y + a * w, 160 + h))), op = X.pd([[0, -6], [0.03, -l + 1], [0, -l + 1]].map(([a, h]) => E1(y + a * w, 160 + h))); return fill(sl, cd) + ink(sl, W, sd + 1) + fill(d, c) + fill(sh, cd) + line(op, WL.INK, W * 0.8) + ink(d, W, sd); };
  s += coat(118, 46, 92, M.coat, M.coatD, 3) + coat(160, 40, 66, M.blanket, M.blanketD, 5) + coat(196, 30, 58, M.shi, M.shiD, 7);
  s += WX.snowshoe({ ...p(236, 178) }).svg + WX.snowshoe({ ...p(256, 172), ang: 6 }).svg + WX.trap({ ...p(66, 160) }).svg; return s; }
function bed(X) {
  const B = WP.BED, c = [M.bed, mix(M.bed, M.tableL, 0.4), M.bedD]; if (X.C[1] < B.y1 && X.C[1] > B.y0 && X.C[0] < B.x1 + 6) return ""; let s = timber(X, [B.x0, B.x1, B.y0 - 6, B.y0, 0, 74], { cols: c, seed: 61 }) + timber(X, [B.x0, B.x1, B.y0, B.y1, 14, 32], { cols: c, seed: 62 }), T = H0(B.h), W = X.iw([95, 240, 48]);
  const drape = X.pd([[96, B.y0 + 34, B.h], [97, B.y1, B.h], [97, B.y1, 20], [96, B.y1 - 60, 17], [97, B.y0 + 90, 21], [96, B.y0 + 34, 18]]), top = X.pd([T(0, B.y0 + 34), T(97, B.y0 + 34), T(97, B.y1), T(0, B.y1)]), sheet = X.pd([T(0, B.y0), T(95, B.y0), T(95, B.y0 + 36), T(0, B.y0 + 36)]), P = X.cam.project([52, B.y0 + 16, B.h]);
  s += fill(sheet, M.blanket) + ink(sheet, W, 1) + WX.pillow({ x: P.x, y: P.y, k: P.s }).svg + fill(top, M.blanket) + fill(drape, M.blanketD) + ink(top + drape, W, 2);
  let q = "", dk = "", l2 = ""; const y0 = 262, y1 = B.y1; const qt = X.pd([T(0, y0), T(98, y0), T(98, y1), T(0, y1)]), qd = X.pd([[98, y0, B.h], [98, y1, B.h], [98, y1, 24], [98, y0, 22]]);         // the plaid quilt at the foot
  for (let y = y0 + 4; y < y1; y += 15) { q += X.pd([T(0, y), T(98, y), T(98, y + 6), T(0, y + 6)]) + X.pd([[98, y, B.h], [98, y + 6, B.h], [98, y + 6, 23], [98, y, 23]]); l2 += X.pd([T(0, y + 9.5), T(98, y + 9.5), T(98, y + 10.6), T(0, y + 10.6)]); } for (let x = 6; x < 98; x += 15) dk += X.pd([T(x, y0), T(x + 6, y0), T(x + 6, y1), T(x, y1)]);
  return s + fill(qt, M.quilt) + fill(qd, M.quiltD) + fill(q, M.quilt2, 0.6) + fill(dk, M.quiltD, 0.6) + fill(l2, M.check2, 0.6) + ink(qt + qd, W, 3); }
function chair(X, x, y, sd) { const c = [M.table, M.tableL, M.tableD], b = (q, i) => timber(X, q, { cols: c, seed: sd + i, knots: 0, grain: 22, lit: 0 }); return b([x - 18, x - 14, y, y + 4, 0, 95], 1) + b([x + 14, x + 18, y, y + 4, 0, 95], 2) + b([x - 14, x + 14, y + 0.8, y + 3, 80, 90], 3) + b([x - 14, x + 14, y + 0.8, y + 3, 62, 69], 4); }
function table(X, T = WP.TABLE) { const c = [M.table, M.tableL, M.tableD]; let s = blendG(fill(X.pd(rectP(H0(0), T.x0 - 20, T.x1 + 20, T.y0 - 25, T.y1 + 30)), M.logD, 0.75), "multiply"); for (const [x, y] of [[T.x0 + 6, T.y0 + 4], [T.x1 - 13, T.y0 + 4], [T.x0 + 6, T.y1 - 11], [T.x1 - 13, T.y1 - 11]]) s += timber(X, [x, x + 7, y, y + 7, 0, 68], { cols: c, seed: x + y, tone: { S: -0.4 } });
  s += timber(X, [T.x0 + 4, T.x1 - 4, T.y1 - 6, T.y1 - 4, 58, 69], { cols: c, seed: 71, tone: { S: -0.55 } });
  const n = 3, w = (T.y1 - T.y0) / n; let d = "", g = "", li = "", tp = ""; for (let i = 0; i < n; i++) { const pl = H0(T.h), q = X.pd(rectP(pl, T.x0, T.x1, T.y0 + i * w, T.y0 + (i + 1) * w)); if (!q) continue; tp += fill(q, mix(M.tableL, M.table, 0.3 + 0.25 * hash(i + 4))); d += q; g += grain(X, pl, T.x0, T.x1, T.y0 + i * w + 0.5, T.y0 + (i + 1) * w - 0.5, { seed: 90 + i * 7, gap: 24, max: 12, knots: 80 }); li += glints(X, pl, T.x0, T.x1, T.y0 + (i + 0.4) * w, 2, 95 + i); }
  const edge = timber(X, [T.x0, T.x1, T.y0, T.y1, T.h - 5.5, T.h], { cols: c, seed: 73, skip: ["T"], grain: 24, knots: 90, tone: { S: 0.05 } });
  return s + tp + fill(li, mix(M.tableL, M.rim, 0.5), 0.6) + fill(g, mix(M.tableD, M.table, 0.25)) + ink(d, X.iw([X.C[0], T.y0 + 8, T.h], 0.8), 6, X.inkC) + edge + (X.o.cloth === false || T.x0 > 200 ? "" : cloth(X, T)); }
// the plain checked cloth: two flat reds on cream, a plain hem; it hangs over the front edge
function cloth(X, T) { const x0 = 155, x1 = 201, dr = 12, n = 8, w = (x1 - x0) / n, y0 = T.y0 + 3, len = T.y1 + 0.6 - y0, P = (x, v) => (v <= len ? [x, y0 + v, T.h + 0.3] : [x + 0.5 * Math.sin(x * 0.5) * (v - len) / dr, T.y1 + 0.8, T.h + 0.3 - (v - len)]), cell = (a, b, c, d) => (c < len && d > len ? X.pd([P(a, c), P(b, c), P(b, len), P(a, len)]) + X.pd([P(a, len + 0.01), P(b, len + 0.01), P(b, d), P(a, d)]) : X.pd([P(a, c), P(b, c), P(b, d), P(a, d)]));
  let v = "", h = ""; for (let i = 0; i < n; i += 2) v += cell(x0 + i * w + w * 0.5, x0 + (i + 1) * w + w * 0.5, 0, len + dr); for (let q = w * 0.5; q < len + dr - 2; q += 2 * w) h += cell(x0, x1, q, Math.min(q + w, len + dr)); const top = X.pd([P(x0, 0), P(x1, 0), P(x1, len), P(x0, len)]), dn = X.pd([P(x0, len + 0.01), ...Array.from({ length: 9 }, (_, i) => P(x0 + (x1 - x0) * i / 8, len + 0.01)), ...Array.from({ length: 17 }, (_, i) => P(x1 - (x1 - x0) * i / 16, len + dr + 0.4 * Math.sin(i * 1.3)))]), hem = X.pd([P(x0, len + dr - 1.6), P(x1, len + dr - 1.6), P(x1, len + dr - 0.8), P(x0, len + dr - 0.8)]), W = X.iw([X.C[0], T.y1 - 10, T.h], 0.6);
  return fill(top + dn, mix(M.check2, M.check, 0.28)) + fill(v, M.check, 0.6) + fill(h, mix(M.check, M.checkD, 0.4), 0.6) + fill(hem, M.checkD) + blendG(fill(dn, M.checkD, 0.4), "multiply") + ink(top, W, 12) + ink(dn, W, 13); }
function candle(X, i) { if (!X.up[i]) return ""; const P = WP.CANDLES[i]; if (X.cam.depth(P) < 26) return ""; const q = X.cam.project(P), c = X.cd; if (q.x < -120 || q.x > 1200) return ""; return WX.candle({ x: q.x, y: q.y, k: q.s, len: c.len, lit: clamp(c.lit[i] ?? 0), duck: c.duck, wind: c.wind, t: X.t, seed: 3 + i }).svg; }
const tableCandles = (X) => (X.o.bare ? "" : [2, 1, 0].sort((a, b) => X.cam.depth(WP.CANDLES[b]) - X.cam.depth(WP.CANDLES[a])).map((i) => candle(X, i)).join(""));

// ---------------------------------------------------------------- light that lies on things
function pools(X, wallD, floorD, tableD) {
  const g = (i) => (X.up[i] || i < X.cd.n ? clamp(X.cd.lit[i] ?? 0) * (1 - 0.35 * X.cd.duck) : 0), tb = (g(0) + g(1) + g(2)) / 3; if (X.L < 0.01) return ""; let w = "", f = "", o = "";
  const nest = (x, y, rx, ry, sd, a) => fill(blob(x, y, rx * X.fk, ry * X.fk, sd), E.halo, a * 0.55) + fill(blob(x, y, rx * 0.66 * X.fk, ry * 0.66 * X.fk, sd + 4), E.halo, a * 0.7) + fill(blob(x, y, rx * 0.36 * X.fk, ry * 0.36 * X.fk, sd + 9), E.flame, a * 0.55);
  for (const i of [3, 4]) if (g(i) > 0) { const P = WP.CANDLES[i], q = X.cam.project([P[0], 0, P[2] + 24]); if (X.cam.depth([P[0], 0, 120]) > 20) w += nest(q.x, q.y, 52 * q.s, 48 * q.s, 11 + i, 0.26 * g(i)); }
  if (tb > 0) { const v = X.cam.v.yaw, c = v === 0 ? [458, 215, 96] : v === 135 ? [0, 235, 96] : v === -40 ? [440, 40, 90] : [172, 0, 92], q = X.cam.project(c); if (X.cam.depth(c) > 20) w += nest(q.x, q.y, 150 * q.s, 92 * q.s, 21, 0.17 * tb); const fl = X.cam.project([190, 160, 0]); if (X.cam.depth([190, 160, 0]) > 30) f += fill(blob(fl.x, fl.y, 130 * fl.s, 60 * fl.s * 0.7, 31), E.halo, 0.22 * tb); }
  return { wall: clip(wallD, w, "screen"), floor: clip(floorD, f, "screen"), table: tableD };
}
function tablePool(X) { let s = "", A = 0; const U = ["", ""]; for (const i of [0, 1, 2]) { const a = X.up[i] ? clamp(X.cd.lit[i] ?? 0) : 0; if (!a || X.cam.depth(WP.CANDLES[i]) < 26) continue; const q = X.cam.project(WP.CANDLES[i]), r = Math.abs(X.cam.project([WP.CANDLES[i][0], WP.CANDLES[i][1] + 10, 74]).y - q.y) / 10; [30, 17].forEach((m, z) => { U[z] += WL.smoothPath(Array.from({ length: 11 }, (_, n) => { const g = n / 11 * 6.283, w = (0.75 + 0.25 * a) * (1 + j(41 + i * 7 + n + m, 0.08)); return [r0(q.x + Math.cos(g) * m * q.s * X.fk * w), r0(q.y + Math.sin(g) * m * Math.max(r, q.s * 0.12) * X.fk * w)]; }), true, 0.5); }); A = Math.max(A, a); } s = fill(U[0], E.halo, 0.16 * A) + fill(U[1], E.halo, 0.22 * A); const T = WP.TABLE; return clip(X.pd(rectP(H0(74), T.x0, T.x1, T.y0, T.y1)), s, "screen"); }
// moon or sun through window and open door: hard pale panes on the floor
function patches(X, floorD) {
  const am = X.morning, amt = am ? X.o.sun ?? 1 : X.o.moon ?? clamp(0.25 + 0.75 * (1 - X.L)); if (amt < 0.02) return ""; const col = am ? M.rim : M.iceL, dir = am ? [-0.28, 1, -0.5] : [0.24, 1, -0.68], thr = (x, h) => { const k = h / -dir[2]; return [x + dir[0] * k, 1 + dir[1] * k, 0]; }, W = WP.WINDOW, xm = 232, hm = W.h0 + 42, D = WP.DOOR; let s = "";
  for (const [a, b] of [[W.x0 + 1, xm - 2], [xm + 2, W.x1 - 1]]) for (const [c, d] of [[W.h0 + 1, hm - 2], [hm + 2, W.h1 - 1]]) s += X.pd([thr(a, c), thr(b, c), thr(b, d), thr(a, d)]);
  const op = Math.max(clamp(X.o.door ?? 0), X.o.broken ? 1 : 0); if (op > 0.05) { const w = D.x0 + (D.x1 - D.x0) * (1 - op); s += X.pd([thr(Math.min(w, D.x1 - 2), 1), thr(D.x1, 1), thr(D.x1, D.h), thr(Math.min(w, D.x1 - 2), D.h)]); }
  return clip(floorD, fill(s, col, (am ? 0.5 : 0.42) * amt), "screen"); }
function redWedge(X, floorD, beams = false) { const k = X.stove; if (k < 0.04) return ""; const h = beams ? 196 : 0, pl = H0(h), d = beams ? X.pd([pl(322, 100), pl(350, 100), pl(420, 250), pl(236, 250)]) : X.pd([pl(323, 77), pl(345, 77), pl(400, 200), pl(436, 330), pl(228, 330), pl(272, 200)]), d2 = beams ? "" : X.pd([pl(327, 77), pl(341, 77), pl(362, 170), pl(300, 170)]); return clip(floorD, fill(d, E.ember, (beams ? 0.4 : 0.55) * k) + fill(d2, E.emberL, 0.3 * k), "screen"); }
function drift(X) { const b = clamp(X.o.blown ?? 0); if (b < 0.02) return ""; const pl = H0(0.6), edge = (m, sd) => X.pd([...Array.from({ length: 40 }, (_, i) => { const a = i / 39 * Math.PI, w = 1 + 0.09 * Math.sin(a * 5 + sd) + 0.06 * Math.sin(a * 11 + sd * 2); return pl(89 + Math.cos(a) * 58 * m * w * (0.6 + 0.4 * b), 2 + Math.sin(a) * 118 * m * w * b); })]), d = edge(1, 5), W = X.iw([89, 40, 0], 0.6); let s = fill(d, M.snow) + fill(edge(0.74, 9), M.snowL) + ink(d, W, 3), f = ""; for (let i = 0; i < 26; i++) { const P = pl(89 + j(i + 3, 90), 20 + 150 * b * hash(i + 40)); if (X.cam.depth(P) < 24) continue; const q = X.cam.project(P), r = q.s * (0.7 + 1.6 * hash(i)); f += blob(q.x, q.y, r, r * 0.5, i, 6); } return s + fill(f, M.snowL, 0.9 * b); }
// the dark that lives under the roof and in the corners: flat violet shapes, two steps
function corners(X, a = 1) { const N = Y0(0), top = X.pd([N(0, 220), N(460, 220), ...[460, 400, 330, 260, 190, 120, 60, 0].map((x, i) => N(x, 170 + j(i + 2, 7)))]), low = X.pd([N(0, 0), N(460, 0), ...[460, 380, 300, 220, 140, 60, 0].map((x, i) => N(x, 26 + j(i + 12, 7)))]), ea = X.pd([N(460, 0), N(460, 216), N(400, 216), N(412, 110), N(396, 0)]), we = X.pd([N(0, 0), N(0, 216), N(30, 216), N(20, 110), N(36, 0)]); return blendG(fill(top, M.logD, 0.5 * a) + fill(low, M.logD, 0.42 * a) + fill(ea + we, M.logD, 0.6 * a), "multiply"); }

// ---------------------------------------------------------------- THE ROOM
export function room(view, t = 0, o = {}) {
  if (view === "WINOUT") return winOut(t, o); if (view === "THRESH") return thresh(t, o); if (view === "POTTOP") return potTop(t, o);
  const X = context(view, t, o), { cam, C, pd } = X, R = WP.ROOM, wallD = pd(rectP(Y0(0), 0, 460, 0, 216)), floorD = pd(rectP(H0(0), 0, 460, 0, R.y1)), yaw = cam.v.yaw, north = yaw < -30, dk = view === "BED" ? 0.24 : 0;
  let back = `<rect width="1080" height="1920" fill="${M.logD}"/>`, mid = "", front = "", win1 = { s: "", hole: "" }, dr = { s: "", hole: "" };
  back += boards(X, 217, { cols: [mix(M.beamD, M.logD, 0.5), M.beamD, mix(M.beamD, WL.INK, 0.4)], seed: 17, w: 26 }) + boards(X, 0) ;
  // side walls
  const wall = (pl, a, b, sd, m, dark) => logWall(X, pl, a, b, { seed: sd, mid: m, dark });
  if (C[0] > 6 && yaw !== 0 && yaw > -181) back += yaw === -40 ? "" : wall(X0(0), 0, R.y1, 5, 120, 0.28 + dk);
  if (yaw === 135) back += wall(Y0(R.y1), 0, 460, 6, 200, 0.22); if (yaw > -80 && yaw < 60) back += wall(X0(460), 0, R.y1, 7, 180, 0.2);
  if (north || yaw === 0) back += wall(Y0(0), 0, 460, 3, clamp(C[0], 40, 420), dk);
  const P = pools(X, [wallD, yaw === 0 ? pd(rectP(X0(460), 0, R.y1, 0, 216)) : "", yaw === 135 ? pd(rectP(X0(0), 0, R.y1, 0, 216)) + pd(rectP(Y0(R.y1), 0, 460, 0, 216)) : ""].join(""), floorD) || { wall: "", floor: "" };
  back += P.wall; if (north) { back += corners(X, view === "BED" ? 1.2 : X.morning ? 0.6 : 1 - 0.7 * stoveNess()); if (X.stove > 0.04 && view !== "BED") { const q = cam.project([346, 0, 60]), a = X.stove * (0.35 + 0.65 * (1 - X.L)), z = (m) => blob(q.x, q.y, 210 * m * q.s, 130 * m * q.s, 61 + m * 9); back += clip(wallD, fill(z(1), E.ember, 0.17 * a) + fill(z(0.55), E.ember, 0.2 * a), "screen"); } }
  back += P.floor + patches(X, floorD) + redWedge(X, floorD) + drift(X);
  if (north) {
    win1 = view === "BED" ? { s: "", hole: "" } : win(X); dr = view === "FACE" ? { s: "", hole: "", leaf: "", lintel: "" } : doorway(X);
    const open = (o.door ?? 0) > 0.01 || (o.broken ?? 0) > 0.01; back += dr.s + (open ? "" : dr.leaf); if (view !== "FACE") back += post(X) + dr.lintel; if (view !== "FACE" && view !== "BED") back += shelf(X) + candle(X, 3); back += win1.s + (view === "BED" || view === "FACE" ? "" : candle(X, 4));
    const bs = beam(X, 0); if (view !== "FACE") { back += bs + beamMark(X); }
    back += (view === "BED" || view === "DOOR" ? "" : wood(X) + stove(X)); if (open && !(view === "FRAME" && (o.door ?? 0) > 0.3 && !o.broken)) back += dr.leaf;                    // FRAME: the wide open leaf stands behind the camera
  }
  if (yaw === 0) back += eastThings(X); if (yaw === 135) back += bed(X);
  if (yaw === 0) back += stove(X); if (view === "FACE") back += stove(X);
  back += X.stove > 0.04 ? redWedge(X, "M0,0H1080V1920H0Z", true) : "";
  // beams over the people, far to near; those behind the camera are never seen
  for (const i of [0, 1, 2, 3].filter((i) => (i > 0 || !north) && (yaw === 0 || yaw === 135 || yaw === -40 || C[1] > WP.BEAMS[i].y1 + 12)).sort((a, b) => Math.abs(WP.BEAMS[b].y0 - C[1]) - Math.abs(WP.BEAMS[a].y0 - C[1]))) back += beam(X, i);
  const under = !o.bare && !["DOOR", "FRAME", "WINDOW", "BED", "STOVE"].includes(view);
  if (under) { const tb = view === "RING" ? table(X, { ...WP.TABLE, x0: 210 }) : table(X), tt = tb + tablePool(X) + tableCandles(X); if (view === "TABLE" || view === "TABLE2") { front += tt; mid += view === "TABLE" ? chair(X, 157, 184, 301) : chair(X, 180, 184, 301) + chair(X, 150, 176, 311); } else back += (view === "WINWIDE" ? tt + chair(X, 157, 184, 301) + chair(X, 200, 186, 311) : tt); }
  if (view === "BED") { const B = bedClose(X); back += B.back; front += B.front; }
  if (X.soft) back += `<rect width="1080" height="1920" fill="${M.logD}" opacity=".3"/>`;
  return pack(X, { back, mid, front, light: veil(X), openings: { door: dr.hole, window: win1.hole } });
}
const stoveNess = () => clamp((WL.threat() - 0.8) / 0.2);      // the stove mood is dark by itself: the veil lifts as that mood comes in
function veil(X) { const dark = clamp((1 - X.L) * (X.cd.n || X.stove > 0.05 ? 1 : 0)) * (1 - stoveNess()); if (X.morning || dark < 0.01 || ["DOOR", "WINDOW", "BED"].includes(X.view) && X.cd.n === 0) return ""; const col = mix("#ffffff", mix(M.sky, "#8a78b4", 0.45), 0.5 * dark); return blendG(`<rect width="1080" height="1920" fill="${col}"/>`, "multiply"); }
function pack(X, r) {
  const N = { bowl: [175, 211, 74], potTable: [172, 214, 74], stovePot: WP.POT, gap: [334, 74, 42], tin: [170, 9, 140], beamMark: [WP.MARKS.cols.dad + 3, 16, WP.MARKS.beam], beamEdge: [230, 186, 196], today: [WP.MARKS.cols.josie, 14, 132], morning: [WP.MARKS.cols.josie, 14, 142], post: [137, 14, 120], window: [232, 0, 122], sill: [232, 8, 84], door: [89, 0, 86], lintel: [89, 0, 172], sillDoor: [89, 0, 0], print: [92, -146, -12], printPot: [80, -32, -12] };
  WP.MARKS.dad.forEach((h, i) => (N["dad" + i] = [WP.MARKS.cols.dad, 14, h])); WP.CANDLES.forEach((c, i) => { N["candle" + i] = c; const L = typeof X.cd.len === "number" ? X.cd.len : WP.CLEN[X.cd.len] ?? 20; N["flame" + i] = [c[0], c[1], c[2] + L + 3]; });
  const at = (n) => { if (typeof n === "string") { if (n === "horizon") return { x: 540, y: horizon(X.view, X.over), s: 1 }; if (n === "light0" || n === "light1") return X.view === "WINOUT" ? X.mirror(+n[5]) : lightAt(X, +n[5]); if (n === "doorEdge") { const a = clamp(X.o.door ?? 0) * WP.DOOR.max * D2, q = X.cam.project([52 + 72 * Math.cos(a), 1 + 72 * Math.sin(a), 96]); return { x: q.x, y: q.y, s: q.s }; } if (!N[n]) throw new Error(`wen room: no point "${n}" (have ${Object.keys(N).join(", ")}, horizon, light0, light1, doorEdge)`); } const q = X.cam.project(typeof n === "string" ? N[n] : n); return { x: q.x, y: q.y, s: q.s }; };
  return { ...r, at, cam: X.cam }; }
export function rimFrom(view, o = {}) { const X = context(view, 0, o), R = pack(X, {}), W = (n, col, a) => { const q = R.at(n); return { x: r0(q.x), y: r0(q.y), col, a, side: q.x >= 540 ? 1 : -1 }; };
  if (view === "WINOUT") return { x: 540, y: 1100, col: M.rim, a: 0.9 * X.L, side: 1 }; if (X.morning) return W(view === "FRAME" || view === "DOOR" ? "door" : "window", M.rim, 0.9); const st = { TABLE: 1, TABLE2: 0, RING: 1, WINWIDE: 0, FACE: 1 }[view]; if (X.L > 0.15) return W(st == null ? (view === "STOVE" || view === "FRAME" ? "flame4" : "flame3") : "flame" + st, E.halo, clamp(0.4 + 0.6 * X.L)); if (X.stove > 0.05) return W("gap", E.ember, X.stove); return W(view === "DOOR" || view === "BED" ? "door" : "window", M.iceL, 0.7); }

// ---------------------------------------------------------------- BED: headboard and pillow behind, blanket in front; hand-cut in screen px, pushed with the camera
function bedClose(X) { const v = WP.VIEWS.BED, z = X.cam.F / v.F, T = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => `${r1(X.cam.v.cx + (a - v.cx) * z)},${r1(X.cam.v.cy + (b - v.cy) * z)}`), W = 8;
  const hb = timber(X, [-2, 98, 180, 187, 20, 76], { cols: [M.bed, mix(M.bed, M.tableL, 0.35), M.bedD], seed: 61, grain: 26 });
  const pil = T("M70,1190C60,1090 150,1062 300,1078C420,1090 470,1108 560,1106C680,1104 760,1072 880,1080C1000,1090 1030,1150 1014,1240C1000,1330 900,1350 540,1346C200,1350 84,1310 70,1190Z"), ps = T("M80,1230C200,1290 380,1262 520,1284C700,1306 900,1270 1016,1220C1010,1330 900,1350 540,1346C200,1350 100,1320 80,1230Z"), pc = T("M300,1080C330,1110 330,1150 306,1180M880,1082C850,1110 846,1150 866,1176M556,1108C548,1140 560,1170 548,1200");
  const back = hb + fill(pil, M.blanket) + fill(ps, M.blanketD, 0.75) + line(pc, WL.INK, 4, 0.7) + ink(pil, W, 4);
  const br = Math.sin(X.t * 1.7) * 3, bl = T(`M-60,1290C60,1250 170,1236 300,${r1(1262 - br)}C420,1284 480,1330 540,1326C610,1322 660,1276 780,${r1(1270 + br * 0.6)}C920,1262 1020,1284 1140,1330V2040H-60Z`), hem = T(`M-60,1290C60,1250 170,1236 300,${r1(1262 - br)}C420,1284 480,1330 540,1326C610,1322 660,1276 780,${r1(1270 + br * 0.6)}C920,1262 1020,1284 1140,1330L1140,1400C1010,1350 900,1330 780,1340C670,1348 620,1392 540,1396C470,1396 410,1350 300,1330C170,1308 50,1326 -60,1366Z`), sh = T("M540,1396C560,1560 520,1760 560,2040L700,2040C640,1800 640,1560 670,1360C620,1384 590,1394 540,1396ZM-60,1500C60,1560 90,1760 70,2040H-60ZM1140,1480C1040,1580 1010,1780 1040,2040H1140ZM250,1420C300,1560 270,1700 300,1860C330,1700 330,1560 320,1400Z"), fo = T("M540,1400C552,1560 520,1740 556,2030M300,1400C330,1520 296,1660 318,1800M800,1420C770,1540 812,1700 790,1900M150,1440C130,1560 170,1700 146,1880M960,1430C990,1560 950,1720 980,1880"), li = T("M340,1410C390,1500 392,1660 380,1840C420,1680 430,1520 400,1420ZM830,1400C870,1500 880,1640 860,1800C910,1660 920,1500 890,1396Z");
  const st = T("M-60,1700C160,1660 340,1690 540,1712C740,1690 940,1662 1140,1700V1730C940,1694 740,1722 540,1744C340,1722 160,1692 -60,1732Z");
  return { back, front: fill(bl, mix(M.blanket, M.blanketD, 0.35)) + fill(li, M.blanket) + fill(sh, M.blanketD) + fill(st, M.blanketD, 0.7) + line(fo, WL.INK, 4, 0.65) + fill(hem, M.blanket) + ink(hem, W * 0.7, 6) + ink(bl, W, 5) + (X.L > 0.05 ? blendG(fill(T("M560,1326C620,1310 670,1276 780,1270C920,1262 1020,1284 1140,1330V1440C980,1380 760,1360 640,1440Z"), E.halo, 0.24 * X.L), "screen") : "") }; }

// ---------------------------------------------------------------- WINOUT: seen from the snow: warm room behind the panes (back), log wall and frame before the faces (front)
function winOut(t, o) {
  const X = context("WINOUT", t, o), { pd, cam } = X, W = WP.WINDOW, N = Y0(-6), G = Y0(0), hole = pd(rectP(G, W.x0, W.x1, W.h0, W.h1)), hq = cam.poly(rectP(G, W.x0, W.x1, W.h0, W.h1)), L = X.L, g = mix(WL.INK, E.halo, 0.12 + 0.42 * L), g2 = mix(WL.INK, E.flame, 0.2 + 0.55 * L), gd = mix(WL.INK, E.halo, 0.08 + 0.2 * L), b0 = cam.project([232, 0, 122]), s0 = b0.s, xL = Math.min(hq[0][0], hq[1][0]), xR = Math.max(hq[0][0], hq[1][0]), yT = Math.min(hq[0][1], hq[2][1]), yB = Math.max(hq[0][1], hq[2][1]), w = xR - xL, h = yB - yT, px = (u, v) => `${r0(xL + u * w)},${r0(yT + v * h)}`;
  let bk = `<rect width="1080" height="1920" fill="${gd}"/>` + fill(`M${px(0, 0.2)}L${px(1, 0.2)}L${px(1, 1)}L${px(0, 1)}Z`, g);                                // the far wall, beams, the light on it
  for (let i = 0; i < 5; i++) bk += fill(`M${px(0, 0.3 + i * 0.14)}L${px(1, 0.302 + i * 0.14)}L${px(1, 0.32 + i * 0.14)}L${px(0, 0.325 + i * 0.14)}Z`, gd);
  bk += fill(blob(xL + w * 0.5, yT + h * 0.62, w * 0.52, h * 0.4, 7), g2, 0.55 * L) + fill(blob(xL + w * 0.52, yT + h * 0.66, w * 0.3, h * 0.24, 9), E.flame, 0.4 * L) + fill(`M${px(0, 0)}L${px(1, 0)}L${px(1, 0.07)}L${px(0, 0.09)}ZM${px(0, 0.13)}L${px(1, 0.115)}L${px(1, 0.2)}L${px(0, 0.21)}Z`, mix(WL.INK, E.halo, 0.22 + 0.2 * L)) + line(`M${px(0, 0.09)}L${px(1, 0.07)}M${px(0, 0.13)}L${px(1, 0.115)}M${px(0, 0.21)}L${px(1, 0.2)}`, WL.INK, 6);
  bk += fill(`M${px(0, 0.645)}L${px(1, 0.655)}L${px(1, 0.75)}L${px(0, 0.74)}Z`, mix(WL.INK, E.halo, 0.3 + 0.3 * L)) + fill(`M${px(0, 0.74)}L${px(1, 0.75)}L${px(1, 1)}L${px(0, 1)}Z`, gd) + line(`M${px(0, 0.645)}L${px(1, 0.655)}M${px(0, 0.74)}L${px(1, 0.75)}`, WL.INK, 6);
  for (const [u, v, i] of [[0.13, 0.67, 0], [0.52, 0.665, 1], [0.88, 0.68, 2]]) if (X.up[i]) bk += WX.candle({ x: xL + u * w, y: yT + v * h, k: s0 * 0.42, len: X.cd.len, lit: X.cd.lit[i], t, seed: i }).svg;
  // glass: cold sheen, frost flowers, the far lights mirrored
  let gl = fill(`M${px(0.03, 0.4)}L${px(0.3, 0)}L${px(0.42, 0)}L${px(0.03, 0.58)}ZM${px(0.62, 1)}L${px(1, 0.47)}L${px(1, 0.53)}L${px(0.68, 1)}Z`, M.iceL, 0.16); let fr = "", fl = ""; [[0, 0, 1, 1, 0.8], [1, 0, -1, 1, 0.9], [0, 1, 1, -1, 1.25], [1, 1, -1, -1, 1.15]].forEach(([u, v, a, b, k], c) => { let d = `M${px(u, v)}`; for (let i = 0; i <= 10; i++) { const q = i / 10 * 90 * D2, r = k * (i % 2 ? 0.13 : 0.22) * (0.8 + 0.45 * hash(i + c * 9)); d += `L${px(u + a * Math.cos(q) * r, v + b * Math.sin(q) * r * 0.86)}`; if (i % 2 === 0) for (const f of [0.45, 0.7]) { const m = [u + a * Math.cos(q) * r * f, v + b * Math.sin(q) * r * 0.86 * f], n = r * 0.2; fl += `M${px(...m)}L${px(m[0] + a * Math.cos(q + 0.7) * n, m[1] + b * Math.sin(q + 0.7) * n)}M${px(...m)}L${px(m[0] + a * Math.cos(q - 0.7) * n, m[1] + b * Math.sin(q - 0.7) * n)}`; } if (i % 2 === 0) fl += `M${px(u, v)}L${px(u + a * Math.cos(q) * r * 0.92, v + b * Math.sin(q) * r * 0.8)}`; } fr += d + "Z"; });
  gl += fill(fr, M.frost, 0.5) + line(fl, M.snowL, 3, 0.7);
  X.mirror = (i) => ({ x: xL + w * (i ? 0.60 : 0.40), y: yT + h * 0.3, s: s0 }); (WP.LAKE.lights).forEach((_, i) => { const a = clamp((o.farLights ?? 0) - i); if (!a) return; const q = X.mirror(i), r = 8; gl += `<g opacity="${r1(a)}">${fill(blob(q.x, q.y, r * 3, r * 2.8, 5 + i, 9), E.halo, 0.4)}<rect x="${r1(q.x - r)}" y="${r1(q.y - r)}" width="${r * 2}" height="${r * 2}" rx="3" fill="${E.light1}"/></g>`; });
  const wh = `M-20,-20H1100V1940H-20Z` + hole, logs = clip(wh, logWall(X, N, 60, 420, { seed: 23, mid: 232, top: 230 }), "", "evenodd"); let sn = "", caps = ""; for (let k = 0; k < 11; k++) { const v = k * WP.ROOM.log + 3; for (let i = 0; i < 5; i++) { const x = 130 + 210 * hash(k * 7 + i), l = 12 + 26 * hash(k + i * 5); if (x + l > W.x0 - 12 && x < W.x1 + 12 && v > W.h0 - 20 && v < W.h1 + 14) continue; caps += X.pd([N(x, v - 1), N(x + l * 0.3, v + 1.6), N(x + l * 0.7, v + 1.3), N(x + l, v - 1), N(x + l * 0.5, v - 1.9)]); } } sn += clip(wh, fill(caps, M.snow), "", "evenodd");
  const wc = [M.win, mix(M.win, M.snow, 0.3), M.winD], b = (x0, x1, h0, h1, d, sd) => timber(X, [x0, x1, -d, 0, h0, h1], { cols: wc, seed: sd, grain: 22, knots: 0, tone: { N: 0 } }), xm = 232, hm = W.h0 + 42;
  let fm = b(xm - 1.5, xm + 1.5, W.h0, W.h1, 3, 5) + b(W.x0, W.x1, hm - 1.5, hm + 1.5, 3, 6) + b(W.x0 - 8, W.x0, W.h0 - 4, W.h1 + 4, 10, 7) + b(W.x1, W.x1 + 8, W.h0 - 4, W.h1 + 4, 10, 8) + b(W.x0 - 10, W.x1 + 10, W.h1, W.h1 + 9, 12, 9) + b(W.x0 - 12, W.x1 + 12, W.h0 - 8, W.h0, 17, 10);
  const S = Y0(-17), top = [], N2 = 16; for (let i = 0; i <= N2; i++) top.push(S(W.x0 - 12 + (W.x1 - W.x0 + 24) * i / N2, W.h0 + 3.4 + 2.6 * Math.sin(i / N2 * Math.PI) + j(i + 3, 0.9))); const d = pd([...top, S(W.x1 + 13, W.h0 - 1), ...[0.8, 0.6, 0.4, 0.2].map((u, i) => S(lerp(W.x0 - 12, W.x1 + 12, u), W.h0 - 1.6 - 1.6 * hash(i))), S(W.x0 - 13, W.h0 - 1)]), ds = pd([...top.map(([x, y, q], i) => [x, y, q - 2.6 - 1.2 * hash(i)]), S(W.x1 + 13, W.h0 - 1), S(W.x0 - 13, W.h0 - 1)]); fm += fill(d, M.snowL) + fill(ds, M.snow) + ink(d, 7, 6);
  const c2 = pd([...Array.from({ length: 11 }, (_, i) => Y0(-12)(W.x0 - 10 + 8.4 * i, W.h1 + 11.4 + j(i, 0.8))), Y0(-12)(W.x1 + 11, W.h1 + 8), Y0(-12)(W.x0 - 11, W.h1 + 8)]); fm += fill(c2, M.snowL) + ink(c2, 6, 7);
  const warm = L > 0.02 ? blendG(fill(pd([N(W.x0 - 8, W.h0 - 9), N(W.x1 + 8, W.h0 - 9), N(W.x1 + 26, 40), N(W.x0 - 22, 40)]), E.halo, 0.2 * L), "screen") : "", cold = blendG(fill(`M-20,-20H380L120,700L190,1300L-20,1700Z`, M.iceL, 0.2), "screen");
  return pack(X, { back: bk, mid: "", front: clip(hole, gl) + logs + sn + warm + cold + fm, light: "", openings: { door: "", window: hole } }); }

// ---------------------------------------------------------------- THRESH: over the sill, down on the first footprint
function thresh(t, o) {
  const X = context("THRESH", t, o), { pd } = X, S = H0(-12), D = WP.DOOR, W = 7; let s = `<rect width="1080" height="1920" fill="${M.snow}"/>`;
  const wave = (y, a, sd) => pd([...Array.from({ length: 15 }, (_, i) => S(-160 + i * 36, y + j(sd + i, a))), S(360, y + 60), S(-160, y + 60)]);
  s += fill(wave(-420, 14, 3), M.snowL, 0.7) + fill(wave(-300, 10, 6), M.snowD, 0.35) + fill(wave(-286, 10, 7), M.snowL, 0.55) + fill(wave(-30, 6, 9), M.snowD, 0.4);
  // the print: a giant boot, 190 x 84 cm: a broad sole and a separate heel block in one trodden hollow
  const SOLE = [[2, -98], [28, -92], [43, -68], [43, -36], [33, -4], [26, 26], [0, 30], [-25, 26], [-31, -4], [-41, -38], [-39, -72], [-22, -93]], HEEL = [[0, 44], [26, 45], [33, 64], [27, 90], [0, 99], [-26, 90], [-32, 64], [-25, 45]], HOLE = [[2, -98], [28, -92], [43, -68], [43, -36], [33, -4], [30, 34], [34, 64], [27, 90], [0, 99], [-26, 90], [-33, 64], [-29, 34], [-31, -4], [-41, -38], [-39, -72], [-22, -93]];
  const rd = (Q, m, dx = 0, dy = 0) => WL.smoothPath(Q.map(([a, b]) => X.cam.project(S(96 + dx + a * m, -146 + dy + b * m))).map((q) => [r1(q.x), r1(q.y)]), true, 0.5), deep = (Q) => fill(rd(Q, 1), M.printD) + clip(rd(Q, 1), fill(rd(Q, 0.96, 6, 9), mix(M.printD, WL.INK, 0.25))) + ink(rd(Q, 1), W, 4);
  s += fill(rd(HOLE, 1.16), M.snowL) + line(rd(HOLE, 1.16), M.snowD, 4, 0.8) + fill(rd(HOLE, 1.04), M.print) + deep(SOLE) + deep(HEEL);
  let lump = ""; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, q = X.cam.project(S(96 + Math.cos(a) * (52 + 10 * hash(i)), -146 + Math.sin(a) * (110 + 12 * hash(i + 9)))), r = q.s * (1.6 + 2.6 * hash(i + 4)); lump += blob(q.x, q.y, r, r * 0.8, i, 7); } s += fill(lump, M.snowL) + line(lump, M.snowD, 3, 0.7);
  if (o.pot === "out") { const q = X.cam.project([80, -32, -12]); s += WX.pot({ x: q.x, y: q.y, k: q.s, tilt: 0.66, clean: true, full: 0, in: null, shadow: true, t }).svg; }
  // the sill, the floor inside, the jambs
  s += `<g>` + boards(X, 0, { ext: 0 }) + "</g>" + drift(X);
  s += timber(X, [D.x0 - 14, D.x1 + 20, -13, 3, -4, 3], { cols: [M.postD, M.post, M.doorD], seed: 3, axe: 0.5, grain: 20 }) + timber(X, [D.x0 - 26, D.x0, -10, 7, 0, 172], { cols: [M.post, M.postL, M.postD], seed: 21, tone: { E: -0.4, S: -0.5 } }) + timber(X, [D.x1, D.x1 + 22, -10, 14, 0, 172], { cols: [M.post, M.postL, M.postD], seed: 9, tone: { S: 0.1, W: -0.4 } });
  s += blendG(fill(pd([[D.x0, 3, 0], [D.x1, 3, 0], [D.x1 + 26, 60, 0], [D.x0 + 26, 60, 0]]), M.iceL, 0.4), "screen");
  return pack(X, { back: s, mid: "", front: "", light: "", openings: { door: "", window: "" } }); }

// ---------------------------------------------------------------- POTTOP: the hot plate from above; WX.potTop({ x: at("wick").x ... }) comes on it: R.potAt = { x, y, k }
function potTop(t, o) { const X = context("POTTOP", t, o), V = WP.STOVE, { pd } = X; let s = boards(X, 0) + logWall(X, Y0(0), 200, 460, { seed: 3, mid: 330 }) + redWedge(X, "M0,0H1080V1920H0Z"); s += fill(pd(rectP(H0(V.h), V.x0 - 3, V.x1 + 3, V.y0 - 2, V.y1 + 3)), M.stove); const T = H0(V.h), top = pd(rectP(T, V.x0 - 3, V.x1 + 3, V.y0 - 2, V.y1 + 3)), W = 8; s += timber(X, [V.x0 - 3, V.x1 + 3, V.y0 - 2, V.y1 + 3, V.h - 5, V.h], { cols: [mix(M.stove, M.stoveL, 0.45), M.stoveL, M.stoveD], grain: 0, tone: { T: 0.1, S: -0.5 } });
  const ring = (r) => pd(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 6.283; return T(330 + Math.cos(a) * r, 46 + Math.sin(a) * r); })); s += clip(top, fill(ring(24), M.stoveD) + fill(ring(22.6), M.stove) + line(ring(24) + ring(22.6), WL.INK, 4) + fill(pd([T(293, 12), T(312, 12), T(298, 77), T(293, 77)]), M.stoveL, 0.45) + (X.L > 0.02 ? blendG(fill(blob(700, 1330, 700, 560, 5), E.halo, 0.2 * X.L) + fill(blob(760, 1420, 430, 330, 8), E.halo, 0.2 * X.L), "screen") : "")); s += blendG(fill(pd([T(322, 77), T(346, 77), [352, 110, 40], [316, 110, 40]]), E.ember, 0.6 * X.stove), "screen");
  const q = X.cam.project([330, 46, 110]); return { ...pack(X, { back: s, mid: "", front: "", light: veil(X), openings: { door: "", window: "" } }), potAt: { x: q.x, y: q.y, k: q.s } }; }
export const VIEW_NAMES = Object.keys(WP.VIEWS);
