// The Doppelgaenger: THE WREATH = the clock of the film (M1, Opus 5.6, 21 Dec 2026). Fir ring, cones, berries, a red band, four thick red candles burnt to four heights, living flames, a flame that dies.
// ============================== USAGE ==============================
//   import * as WR from "./legend-dg-wreath.mjs";      LD.resetIds() + LD.mood(...) first. t in SECONDS (30 fps). Pure functions of (view, t, numbers).
// Candles are numbered 0..3 from screen LEFT to screen RIGHT in every view; the ring is turned so that no two hide each other (fixed per view NAME, so a push does not turn it).
//
// wreath(view, t, o) -> svg
//    view   a DW view (object or name), or a flat stand for close-ups: { x, y, s, elev 14 } = the ring's middle on screen (table level), px per cm, camera elevation in deg.   Ring 36 cm wide, candles 5.6 cm thick, 8-14 cm tall: s 20 = a tallest candle of 280 px (shot 4)
//    o  at    [x, y, h] plan cm (default DW.PLAN.WREATH).  !! In the views PANE and PANE-KLARA PLAN.WREATH projects outside the frame (x 1306): pass at: WR.AT_PANE there: a cheat, 28 cm above the real table top, so the ring sits just over Klara's hair at x 780-1036, y 470-640, as the candles in key-I1
//       die   [t0, t1, t2, t3] second at which each candle STARTS to die (Infinity = burns on, -9 = long out). Default all Infinity.
//       lit   0..4 instead of die: candles 0.. go out first from the left, so lit 1 = only the right one burns
//       lean  1 | -1: the side a dying flame leans to = AWAY from the double: 1 = to screen right (dg is left: PANE, SWAP, DOOR-OUT), -1 = she is on the right. default 1
//       smoke 1 (0 = no smoke) | seed 1 | turn (world deg of the ring, only if two views must match) | detail 1 (0 = light version, k < 6 px per cm: chosen by itself)
//       parts "all" | "flames" (only flames, wicks' glow and smoke: draw them again AFTER a darkening layer) | "body"
//    A death: f 0-10 the flame leans 25 deg, f 10-16 it shrinks into the wick, wick red f 12-50, smoke thread f 14-54.
// flameAt(view, t, o as wreath) -> [{ x, y (middle of the flame), h px, s 0..1 strength }] x 4
// candleLight(view, t, die | o) -> { pool, light: { a, b, u, s } }     pool = svg, real gradients, screen blend: on the table (draw after the table top, BEFORE the wreath) + a wide one round the flames.
//       light = the step for the whole room: LD.mood(light.a, light.b, light.u) at the TOP of the frame, smooth over 10 f (f 8-18 of a death); s = 1 / .82 / .6 / .4 / 0 for 4 / 3 / 2 / 1 / 0 candles, with a small flicker
// moodAt(die, t) -> { a, b, u, s }     the same light step without a view (call it before LD.mood)
// flame(x, y, h, t, o) -> svg          one flame standing on its wick tip (x, y), h px tall.  o { seed, lean deg 0, size 1 (0..1 shrinks it), warm 1 }
// candle(x, y, k, t, o) -> svg         a single candle (25-28): x, y = middle of its foot, k = px height of the wax.   o { die Infinity, w 0.42 (width / height), elev 12, dish true (brass dish), lean, seed, from (second it is lit: the flame grows in 8 f) }
// matchFlame(x, y, k, u, t, o) -> svg  a match: x, y = the match HEAD, k = px length of the stick, u 0..1 life: 0-.12 strikes (flares, sparks), burns, .9-1 dies.   o { ang 60 (deg of the stick from the head to the fingers, 90 = straight down), seed }
// smoke(x, y, h, f, o) -> svg          the thread alone, f = frames since it started (0..40), h px high
// Weight: wreath 20-24 KB at any size. Never draw a flame as a glint in the double's eyes.
import * as LD from "./legend-dg-look.mjs"; import * as DW from "./legend-dg-world.mjs";
const { hash, clamp, lerp, mix, E, M } = LD, smoothPath = (P, c, t) => LD.smoothPath(P, c, t).replace(/\d+\.\d+/g, (q) => String(Math.round(q * 10) / 10)), R = Math.PI / 180;
const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); }, pr = (x, y) => f1(x) + "," + f1(y), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const AT_PANE = [62, 48, 102];
const HT = [9.4, 13.6, 11.2, 7.8], RAD = 12.6, CR = 2.8, INF = Infinity, F30 = 30;
const dieOf = (o) => o.die ?? (o.lit != null ? [0, 1, 2, 3].map((i) => (i < 4 - o.lit ? -9 : INF)) : [INF, INF, INF, INF]);

// ---- the state of one flame: f = frames since it began to die
function life(t, d, lean) {
  const f = (t - d) * F30; if (!(f > 0)) return { size: 1, lean: 0, wick: 0, f: -1 };
  const back = -5 * Math.sin(clamp(f / 3) * Math.PI) * (f < 3 ? 1 : 0);
  return { size: f < 10 ? 1 - 0.12 * ease(f / 10) : 0.88 * (1 - ease((f - 10) / 6)), lean: lean * (back + 25 * ease((f - 1) / 9)), wick: ease((f - 9) / 4) * (1 - ease((f - 34) / 16)), f };
}
// three hand-cut flames, foot at 0,0, height 1 (x right, y up): blended, so it breathes and never repeats its outline
const SH = [
  [[0, -0.02], [0.13, 0.03], [0.205, 0.16], [0.2, 0.33], [0.125, 0.55], [0.045, 0.78], [0.012, 1], [-0.05, 0.8], [-0.14, 0.56], [-0.21, 0.34], [-0.2, 0.15], [-0.12, 0.02]],
  [[0, -0.02], [0.14, 0.02], [0.23, 0.14], [0.225, 0.3], [0.16, 0.5], [0.1, 0.7], [0.07, 0.93], [-0.02, 0.76], [-0.1, 0.57], [-0.185, 0.36], [-0.195, 0.16], [-0.12, 0.02]],
  [[0, -0.02], [0.115, 0.03], [0.18, 0.17], [0.19, 0.36], [0.105, 0.6], [0.0, 0.83], [-0.055, 1.07], [-0.085, 0.84], [-0.15, 0.6], [-0.2, 0.37], [-0.185, 0.16], [-0.11, 0.02]]];
export function flame(x, y, h, t, o = {}) {
  const z = o.size ?? 1; if (z <= 0.02 || h <= 0) return ""; const sd = (o.seed ?? 1) * 5.3, a = 0.5 + 0.5 * Math.sin(t * 5.1 + sd), b = 0.5 + 0.5 * Math.sin(t * 3.3 + sd * 2.1), w2 = a * (1 - b) * 0.9, w3 = b * (1 - a) * 0.9 + 0.1 * b, w1 = 1 - w2 - w3;
  const H = h * z * (1 + 0.05 * Math.sin(t * 7.7 + sd) + 0.03 * Math.sin(t * 12.1 + sd * 3)), W = h * Math.pow(z, 0.75) * (1.06 - 0.05 * Math.sin(t * 7.7 + sd)), sway = 0.05 * Math.sin(t * 2.3 + sd) + 0.03 * Math.sin(t * 6.1 + sd), ln = (o.lean ?? 0) * R, stem = 0;
  const P = (sx, sy, dy) => SH[0].map((_, i) => { const u = [0, 1].map((j) => SH[0][i][j] * w1 + SH[1][i][j] * w2 + SH[2][i][j] * w3), yy = u[1] * sy + dy, xx = u[0] * sx + sway * yy * yy, A = ln * (0.55 + 0.65 * yy);      // the lean bends it: the foot stays on the wick
    return [x + W * xx * Math.cos(A) + H * yy * Math.sin(A), y + stem + W * xx * Math.sin(A) * 0.5 - H * yy * Math.cos(A)]; });
  const o1 = smoothPath(P(1, 1, 0), true, 1), i1 = smoothPath(P(0.7, 0.72, 0.03), true, 1), c1 = smoothPath(P(0.42, 0.42, 0.06), true, 1);
  return `<path d="${o1}" fill="${mix(E.flame, E.flameCore, 0.12)}"/><path d="${i1}" fill="${mix(E.flame, E.flameCore, 0.58)}"/><path d="${c1}" fill="${E.flameCore}"/>`;
}
export function smoke(x, y, h, f, o = {}) {
  if (f <= 0 || f >= 40) return ""; const sd = (o.seed ?? 1) * 3.7, u = f / 40, top = ease(Math.min(1, u * 1.5)) * 1.0 + u * 0.15, foot = ease((u - 0.45) / 0.55) * 0.75, N = 14, ln = o.lean ?? 1, P = [];
  for (let i = 0; i <= N; i++) { const v = lerp(foot, top, i / N); P.push([x + ln * h * 0.1 * v + h * (0.012 + 0.075 * v) * Math.sin(v * 9 - f * 0.17 + sd), y - h * v]); }
  const w = Math.max(2, h * 0.022) * (1 - 0.35 * u), L = [], Q = []; P.forEach((p, i) => { const s = i / N, q = w * (0.25 + 1.1 * Math.sin(Math.PI * Math.min(1, s * 0.75 + 0.18))) * (0.7 + 0.5 * hash(sd + i)); L.push([p[0] - q, p[1]]); Q.push([p[0] + q, p[1]]); });
  return `<path d="${smoothPath([...L, ...Q.reverse()], true, 1)}" fill="${mix(E.frostS, M.runner, 0.55)}" opacity="${f1(0.62 * ease(u * 6) * (1 - ease((u - 0.55) / 0.45)))}"/>`;
}
// one candle standing on the screen: foot middle (x, y), wax height h, half width r, ellipse height factor e
function wax(x, y, h, r, e, seed, on, w, det) {
  const t = y - h, ry = r * e, wb = r * 0.06, L = [[x - r, t], [x - r - wb, y - h * 0.5], [x - r * 1.02, y]], red = M.candleRed, sh = M.candleRedS, hot = mix(red, E.ember, 0.35 + 0.35 * on), id = LD.uid("wx");
  const body = `M${pr(x - r, t)}Q${pr(x - r - wb, y - h * 0.5)} ${pr(x - r * 1.02, y)}A${pr(r * 1.02, ry)} 0 0 0 ${pr(x + r * 1.02, y)}Q${pr(x + r - wb, y - h * 0.5)} ${pr(x + r, t)}A${pr(r, ry)} 0 0 0 ${pr(x - r, t)}Z`;
  // the rim's melted edge with runs of wax down the side
  const runs = [[-0.98, 0.3], [-0.6, 0.12], [-0.42, 0.5 + 0.3 * hash(seed)], [-0.24, 0.13], [0.1, 0.1], [0.3, 0.26 + 0.2 * hash(seed + 1)], [0.46, 0.09], [0.72, 0.42 * hash(seed + 2) + 0.18], [0.98, 0.1]], under = (q) => t + ry * Math.sqrt(Math.max(0, 1 - q * q));
  let d = `M${pr(x - r, t)}`; const rw = r * 0.1; runs.forEach(([q, l], i) => { const X = x + q * r, Y = under(q) + Math.min(l * h, r * 1.9); if (i % 2 === 0 && i > 0 && i < 8 && l > 0.2 || i === 5 || i === 7) d += `C${pr(X - rw * 1.7, under(q) + r * 0.12)} ${pr(X - rw, Y - rw * 2)} ${pr(X - rw, Y - rw)}A${pr(rw, rw * 1.2)} 0 0 0 ${pr(X + rw, Y - rw)}C${pr(X + rw, Y - rw * 2)} ${pr(X + rw * 1.4, under(q) + r * 0.16)} ${pr(X + rw * 2, under(q) + r * 0.13)}`; else d += `L${pr(X, under(q) + r * 0.14)}`; });
  d += `L${pr(x + r, t)}A${pr(r, ry)} 0 0 0 ${pr(x - r, t)}Z`;
  const dA = `<clipPath id="${id}"><path id="${id}b" d="${body}"/></clipPath><use href="#${id}b" fill="${red}"/><g clip-path="url(#${id})"><path d="M${pr(x + r * 0.42, t)}Q${pr(x + r * 0.28, y - h * 0.4)} ${pr(x + r * 0.5, y + ry)}H${f1(x + r * 1.2)}V${f1(t)}Z" fill="${sh}"/><path d="M${pr(x - r * 0.8, t + h * 0.12)}Q${pr(x - r * 0.88, y - h * 0.5)} ${pr(x - r * 0.78, y)}L${pr(x - r * 0.6, y)}Q${pr(x - r * 0.7, y - h * 0.45)} ${pr(x - r * 0.62, t + h * 0.12)}Z" fill="${mix(red, E.wax, 0.7)}"/>${on > 0.02 ? `<path d="M${pr(x - r * 1.2, t)}V${f1(t + h * 0.26)}Q${pr(x, t + h * 0.48)} ${pr(x + r * 1.2, t + h * 0.22)}V${f1(t)}Z" fill="${E.ember}" opacity="${f1(0.42 * on)}"/>` : ""}`;
  return dA + (det ? `<path d="${d}" fill="${mix(red, E.wax, 0.45 + 0.25 * on)}" stroke="${sh}" stroke-width="${f1(w * 0.45)}"/>` : "") + `</g><ellipse cx="${f1(x)}" cy="${f1(t)}" rx="${f1(r)}" ry="${f1(ry)}" fill="${hot}"/>` + (det ? `<ellipse cx="${f1(x)}" cy="${f1(t + ry * 0.12)}" rx="${f1(r * 0.62)}" ry="${f1(ry * 0.55)}" fill="${mix(hot, on > 0.1 ? E.candle : sh, 0.45)}"/>` : "")
    + `<use href="#${id}b" fill="none" stroke="${M.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/><path d="M${pr(x - r, t)}A${pr(r, ry)} 0 0 1 ${pr(x + r, t)}" fill="none" stroke="${M.ink}" stroke-width="${f1(w)}"/>`;
}
function wickOf(x, y, r, st, w) { const h = r * 0.62, bx = x + r * 0.1, d = `M${pr(x, y)}Q${pr(x - r * 0.03, y - h * 0.6)} ${pr(bx, y - h)}`; return { tip: [bx, y - h], svg: `<path d="${d}" fill="none" stroke="${M.ink}" stroke-width="${f1(Math.max(2, r * 0.15))}" stroke-linecap="round"/>`, glow: st.wick > 0.02 ? `<path d="M${pr(x + r * 0.03, y - h * 0.72)}L${pr(bx, y - h)}" stroke="${E.ember}" stroke-width="${f1(Math.max(2.4, r * 0.18))}" stroke-linecap="round" opacity="${f1(st.wick)}"/><circle cx="${f1(bx)}" cy="${f1(y - h)}" r="${f1(Math.max(1, r * 0.07))}" fill="${E.flameCore}" opacity="${f1(st.wick)}"/>` : "" }; }

// ---- where everything stands
function stand(view, o) {
  if (view && view.s != null) { const e = (view.elev ?? 14) * R, c = Math.cos(e), s = Math.sin(e); return { P: (a, r, h) => ({ x: view.x + Math.cos(a) * r * view.s, y: view.y - (h * c + Math.sin(a) * r * s) * view.s, s: view.s, z: Math.sin(a) * r }), e: s, s: view.s }; }
  const v = typeof view === "string" ? DW.view(view) : view, at = o.at ?? DW.PLAN.WREATH, base = (v.name && DW.VIEWS[v.name]) || v, th = o.turn != null ? o.turn * R : Math.atan2(at[1] - base.C[1], at[0] - base.C[0]), f = [Math.cos(th), Math.sin(th)], r = [-f[1], f[0]], cam = DW.camera(v), dist = Math.hypot(at[0] - v.C[0], at[1] - v.C[1]) || 1;
  return { P: (a, q, h) => { const p = cam.project([at[0] + (r[0] * Math.cos(a) + f[0] * Math.sin(a)) * q, at[1] + (r[1] * Math.cos(a) + f[1] * Math.sin(a)) * q, at[2] + h]); return { ...p, z: Math.sin(a) * q }; }, e: clamp(Math.sin(Math.atan2(v.C[2] - at[2], dist)), 0.05, 0.9), s: cam.project(at).s, hidden: cam.depth(at) < 20 };
}
const CA = [206, 116, 296, 26].map((d) => d * R);      // left to right on screen; depth alternates
function stands(view, t, o) { const S = stand(view, o), D = dieOf(o), z = o.size ?? 1; return CA.map((a, i) => { const foot = S.P(a, RAD * z, 1.6 * z), top = S.P(a, RAD * z, (1.6 + HT[i]) * z), st = life(t, D[i], o.lean ?? 1); return { i, foot, top, r: CR * z * foot.s, st, z: foot.z, e: S.e, seed: (o.seed ?? 1) * 7 + i * 3.1 }; }); }
const FH = 6.2;      // flame height in cm
export const flameAt = (view, t, o = {}) => stands(view, t, o).map((c) => { const h = FH * c.foot.s * (o.size ?? 1); return { x: c.top.x, y: c.top.y - c.r * 0.6 - h * 0.45 * c.st.size, h: h * c.st.size, s: c.st.size }; });

// fir sprigs: six cut shapes per frame (3 tints x near / far light), 100 units long along +x; every sprig on the ring is a <use>
const VAR = 6;
function sprigDefs(w, on, det) { let ids = [], out = "";      // w = ink width in sprig units
  for (let v = 0; v < VAR; v++) { const sd = v * 17.3 + 4, n = det ? 6 : 4, wd = 34 + 7 * hash(sd + 1), bow = (hash(sd) - 0.5) * 26, id = LD.uid("fs"), at = (u, q) => [100 * u, q + bow * Math.sin(Math.PI * u)], I = (p) => `${Math.round(p[0])} ${Math.round(p[1])}`, up = [], dn = [];
    for (let i = 0; i < n; i++) { const u = i / n, env = wd * (0.72 + 0.5 * Math.sin(Math.PI * (0.25 + 0.7 * u))) * (1 - 0.35 * u); for (const [l, s] of [[up, -1], [dn, 1]]) l.push(at(u + 0.03, s * env * 0.45), at(u + 0.62 / n + 0.09, s * env * (0.85 + 0.3 * hash(sd + i * 3 + s)))); }
    let nd = "", hl = ""; for (let i = 0; i < n; i++) { const u = (i + 0.2) / (n + 0.5); for (const s of [-1, 1]) { const z = `M${I(at(u, 0))}L${I(at(u + 0.15, s * wd * 0.62))}`; if (s < 0 ? hash(sd + i) < 0.75 : hash(sd + i + 9) < 0.25) hl += z; else nd += z; } }
    const g = M.fir2, l = on * (v < 3 ? 1 : 0.55); ids.push(id);
    out += `<g id="${id}" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="${f1(w * 0.62)}"><path d="M${[...up, at(1.06, 0), ...dn.reverse()].map(I).join("L")}Z" fill="${mix(g, M.fir2T, [0.1, 0.45, 0.8][v % 3])}" stroke="${M.ink}" stroke-width="${f1(w)}"/><path d="${nd}M0 0Q${I(at(0.5, 0))} 96 0" stroke="${mix(M.fir2T, M.ink, 0.25)}"/><path d="${hl}" stroke="${mix(mix(g, M.tileL, 0.45), E.candle, 0.35 * l)}"/></g>`; }
  return { ids, svg: `<defs>${out}</defs>` };
}
const sprig = (ids, A, B, sc, seed, near) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, z = lerp(L, sc, 0.55) / 100; return `<use href="#${ids[Math.floor(hash(seed + 2) * 3) + (near ? 0 : 3)]}" transform="translate(${pr(A[0], A[1])})rotate(${f1(Math.atan2(B[1] - A[1], B[0] - A[0]) / R)})scale(${z.toFixed(3)} ${((hash(seed + 7) > 0.5 ? 1 : -1) * z).toFixed(3)})"/>`; };
function cone(x, y, k, a, w, lit) { const c = M.mirrorCarve, id = LD.uid("cn"), d = `M${pr(0, -k * 0.5)}C${pr(k * 0.4, -k * 0.42)} ${pr(k * 0.36, k * 0.3)} ${pr(0, k * 0.55)}C${pr(-k * 0.36, k * 0.3)} ${pr(-k * 0.4, -k * 0.42)} ${pr(0, -k * 0.5)}Z`; let s = "";
  for (let r = 0; r < 4; r++) for (let i = -1; i <= 1; i++) { const X = (i + (r % 2) * 0.5) * k * 0.26, Y = (-0.42 + r * 0.24) * k; s += `M${pr(X - k * 0.14, Y)}Q${pr(X, Y + k * 0.24)} ${pr(X + k * 0.14, Y)}`; }
  return `<g transform="translate(${pr(x, y)}) rotate(${f1(a)})"><clipPath id="${id}"><path id="${id}b" d="${d}"/></clipPath><use href="#${id}b" fill="${mix(c, E.candle, 0.18 * lit)}"/><g clip-path="url(#${id})"><path d="M${pr(k * 0.05, -k)}H${f1(k)}V${f1(k)}H${f1(k * 0.12)}Z" fill="${M.mirrorWood}"/><path d="${s}" fill="none" stroke="${M.ink}" stroke-width="${f1(w * 0.55)}"/></g><use href="#${id}b" fill="none" stroke="${M.ink}" stroke-width="${f1(w)}"/></g>`; }
const berry = (x, y, r, w) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${M.berry}" stroke="${M.ink}" stroke-width="${f1(w)}"/><circle cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.32)}" r="${f1(r * 0.26)}" fill="${mix(M.berry, E.flameCore, 0.65)}"/>`;

export function wreath(view, t = 0, o = {}) {
  const S = stand(view, o); if (S.hidden) return ""; const z = o.size ?? 1, C = stands(view, t, { ...o, size: z }), s = S.s * z, w = clamp(s * 0.4, 1.8, 7.5), det = o.detail ?? (s >= 6 ? 1 : 0), parts = o.parts ?? "all", seed = (o.seed ?? 1) * 11.3, on = clamp(C.reduce((q, c) => q + c.st.size, 0) / 3), items = [];
  if (parts !== "flames") {
    // soft contact shadow on the table, the hollow of the ring, then sprigs from far to near
    const el = (r, h) => smoothPath(Array.from({ length: 16 }, (_, i) => { const p = S.P(i / 16 * 2 * Math.PI, r * (1 + 0.05 * (hash(seed + i) - 0.5)) * z, h); return [p.x, p.y]; }), true, 1);
    items.push([99, `<path d="${el(18.6, 0)}" fill="${M.ink}" opacity=".3"/><path fill-rule="evenodd" d="${el(16.4, 1.8 * z)}${el(8.8, 1.8 * z)}" fill="${mix(M.fir2T, M.ink, 0.35)}" stroke="${M.ink}" stroke-width="${f1(w)}"/>`]);
    const n = det ? 17 : 12, SP = sprigDefs(w * 0.8 / (s * 7 / 100), on, det); items.push([100, SP.svg]);
    for (let row = 0; row < 2; row++) for (let i = 0; i < n; i++) { const j = seed + i * 5.9 + row * 101, a = (i + row * 0.5) / n * 2 * Math.PI + 0.15 * (hash(j) - 0.5), dir = 1, da = (4.4 / n) * dir, out = row ? 4.3 : 0.4, A = S.P(a, (RAD - 1.2) * z, (row ? 1.6 : 3.2) * z), B = S.P(a + da * 0.75, (RAD + out + 1.1 * hash(j + 1)) * z, (row ? 1.0 : 4.2 + 1.3 * hash(j + 2)) * z), mid = S.P(a + da * 0.4, RAD * z, 2);
      items.push([mid.z + (row ? -0.6 : 0) - (mid.z < 0 ? 3.2 : -1.2) * (row ? 0 : 0.35), sprig(SP.ids, [A.x, A.y], [B.x, B.y], s * 7, j, mid.z > -4)]); }
    [[318, 1], [232, 0.9], [160, 0.85], [60, 0.8]].forEach(([d, k], i) => { const p = S.P(d * R, (RAD + 2.6) * z, 2.6 * z); items.push([p.z - 5.2, cone(p.x, p.y, s * 4.1 * k, [58, -40, 80, 20][i], w * 0.8, on)]); });
    [[338, 3], [282, 2], [212, 3], [140, 2], [84, 1], [22, 2]].forEach(([d, m], g) => { let b = ""; for (let i = 0; i < m; i++) { const p = S.P((d + i * 7 - 4) * R, (RAD + 1.2 + [0, 1.9, 0.6][i]) * z, (3.2 + [0, 0.2, 1.5][i]) * z); b += berry(p.x, p.y, s * 0.85, w * 0.75); } const q = S.P(d * R, RAD * z, 0); items.push([q.z - 5.4, b]); });
    { const A = S.P(250 * R, (RAD - 3.4) * z, 3.4 * z), B = S.P(254 * R, (RAD + 1) * z, 6 * z), D = S.P(256 * R, (RAD + 5) * z, 0.4 * z), k = s * 1.15, d = `M${pr(A.x - k, A.y)}Q${pr(B.x - k * 1.3, B.y - k * 0.6)} ${pr(D.x - k, D.y)}Q${pr(D.x, D.y + k * 0.35)} ${pr(D.x + k, D.y - k * 0.1)}Q${pr(B.x + k * 1.0, B.y - k * 0.2)} ${pr(A.x + k, A.y)}Z`;      // the red band
      items.push([-RAD - 6, `<path d="${d}" fill="${M.candleRed}" stroke="${M.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/><path d="M${pr(D.x - k * 0.35, D.y - k * 0.2)}Q${pr(B.x - k * 0.5, B.y + k * 0.5)} ${pr(A.x - k * 0.1, A.y)}" fill="none" stroke="${mix(M.candleRed, E.wax, 0.8)}" stroke-width="${f1(w * 0.7)}" stroke-linecap="round"/>`]); }
    for (const c of C) { const a = c.top, k = wickOf(a.x, a.y, c.r, c.st, w); items.push([c.z + 0.4, wax(c.foot.x, c.foot.y, c.foot.y - c.top.y, c.r, S.e, c.seed, c.st.size, w, det) + k.svg]); }
  }
  let fl = ""; if (parts !== "body") for (const c of [...C].sort((a, b) => b.z - a.z)) { const k = wickOf(c.top.x, c.top.y, c.r, c.st, w), h = FH * s; const f = k.glow + flame(k.tip[0], k.tip[1] + c.r * 0.16, h, t, { seed: c.seed, size: c.st.size, lean: c.st.lean }) + ((o.smoke ?? 1) && c.st.f > 14 ? smoke(k.tip[0], k.tip[1], h * 2.3, c.st.f - 14, { seed: c.seed, lean: o.lean ?? 1 }) : ""); if (parts === "all") items.push([c.z + 0.3, f]); else fl += f; }
  return items.sort((a, b) => b[0] - a[0]).map((q) => q[1]).join("") + fl;
}

// ---- light
const STR = [0, 0.4, 0.6, 0.82, 1];
export function moodAt(die, t) {
  const st = die.map((d) => { const f = (t - d) * F30; return f > 0 ? ease((f - 8) / 10) : 0; }), out = st.filter((q) => q >= 1).length, live = st.filter((q) => q > 0 && q < 1), a = 4 - out, b = Math.max(0, a - live.length), u = live.length ? Math.min(...live) : 0;
  return { a, b, u, s: lerp(STR[a], STR[b], u) * (1 + 0.02 * Math.sin(t * 6.3) + 0.015 * Math.sin(t * 10.7 + 1)) };
}
export function candleLight(view, t, die) {
  const o = Array.isArray(die) ? { die } : die ?? {}, L = moodAt(dieOf(o), t), S = stand(view, o); if (S.hidden || L.s < 0.01) return { pool: "", light: L };
  const F = flameAt(view, t, o), W = F.reduce((q, f) => q + f.s, 0) || 1, cx = F.reduce((q, f) => q + f.x * f.s, 0) / W, cy = F.reduce((q, f) => q + f.y * f.s, 0) / W, m = S.P(0, 0, 0), id = LD.uid("cl"), r1 = S.s * 46 * (0.6 + 0.4 * L.s), r2 = S.s * 60 * (0.55 + 0.45 * L.s);
  const g = (n, c, a) => `<radialGradient id="${id}${n}"><stop offset="0" stop-color="${c}" stop-opacity="${f1(a * 10) / 10}"/><stop offset=".45" stop-color="${c}" stop-opacity="${f1(a * 4.4) / 10}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  return { light: L, pool: `<defs>${g("a", E.lampPool, 0.6 * L.s)}${g("b", E.candle, 0.42 * L.s)}</defs><g style="mix-blend-mode:screen"><ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(r2)}" ry="${f1(r2 * 0.92)}" fill="url(#${id}b)"/><ellipse cx="${f1(lerp(m.x, cx, 0.5))}" cy="${f1(m.y)}" rx="${f1(r1)}" ry="${f1(r1 * Math.max(0.16, S.e))}" fill="url(#${id}a)"/></g>` };
}

// ---- single ones
export function candle(x, y, k, t = 0, o = {}) {
  const r = k * (o.w ?? 0.42) / 2, e = Math.sin((o.elev ?? 12) * R), st = life(t, o.die ?? INF, o.lean ?? 1), born = o.from != null ? ease((t - o.from) * F30 / 8) : 1, w = clamp(r * 0.13, 2, 7.5), on = st.size * born, wk = wickOf(x, y - k, r, st, w), dy = r * e; let s = "";
  if (o.dish ?? true) { const D = r * 1.9, g = M.gold; s += `<ellipse cx="${f1(x)}" cy="${f1(y + dy * 1.4)}" rx="${f1(D * 1.08)}" ry="${f1(D * e * 1.2)}" fill="${M.ink}" opacity=".3"/><path d="M${pr(x - D, y)}Q${pr(x - D * 0.8, y + r * 0.45)} ${pr(x, y + r * 0.5)}T${pr(x + D, y)}Z" fill="${M.goldT}" stroke="${M.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(D)}" ry="${f1(D * e)}" fill="${g}" stroke="${M.ink}" stroke-width="${f1(w)}"/><ellipse cx="${f1(x)}" cy="${f1(y + dy * 0.1)}" rx="${f1(D * 0.8)}" ry="${f1(D * e * 0.72)}" fill="${mix(g, M.goldT, 0.6)}"/>`; }
  return s + wax(x, y, k, r, e, o.seed ?? 2, on, w, 1) + wk.svg + wk.glow + flame(wk.tip[0], wk.tip[1] + r * 0.16, r * 2.3, t, { seed: o.seed ?? 2, size: on, lean: st.lean }) + (st.f > 14 ? smoke(wk.tip[0], wk.tip[1], r * 5, st.f - 14, { seed: o.seed ?? 2, lean: o.lean ?? 1 }) : "");
}
export function matchFlame(x, y, k, u, t = 0, o = {}) {
  const a = (o.ang ?? 60) * R, sd = o.seed ?? 1, c = Math.cos(a), s = Math.sin(a), w = Math.max(3, k * 0.055), burnt = clamp(u * 0.6), P = (q) => [x + c * k * q, y + s * k * q], A = P(0), B = P(burnt), D = P(1), fl = clamp(u / 0.05) * (1 - ease((u - 0.9) / 0.1)), kick = Math.exp(-Math.pow((u - 0.06) / 0.05, 2));
  const at = P(burnt * 0.6); let sp = ""; if (u > 0.005 && u < 0.14) for (let i = 0; i < 7; i++) { const v = clamp(u / 0.14 - 0.1 * hash(sd + i)), an = -2.6 + 2.1 * hash(sd + i * 3), l = k * (0.35 + 0.6 * hash(sd + i * 5)), X = x + Math.cos(an) * l * v, Y = y + Math.sin(an) * l * v + k * 0.35 * v * v; sp += `<path d="M${pr(X, Y)}l${pr(-Math.cos(an) * w, -Math.sin(an) * w)}" stroke="${E.flame}" stroke-width="${f1(w * 0.45)}" stroke-linecap="round" opacity="${f1(1 - v)}"/>`; }
  const st = (p, q, col, W) => `<path d="M${pr(p[0], p[1])}L${pr(q[0], q[1])}" stroke="${col}" stroke-width="${f1(W)}" stroke-linecap="round"/>`;
  return st(A, D, M.ink, w * 1.7) + st(B, D, M.runner, w * 0.9) + (burnt > 0.02 ? st(A, B, mix(M.ink, M.shoeS, 0.5), w * 0.9) : "") + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(w * 0.95)}" fill="${u > 0.06 ? mix(M.ink, E.ember, 0.5 * fl * (1 - clamp(u * 3 - 0.5))) : M.candleRed}" stroke="${M.ink}" stroke-width="${f1(w * 0.35)}"/>` + flame(at[0], at[1] + w * 0.4, k * (0.72 + 0.5 * kick), t, { seed: sd, size: fl * (1 - 0.3 * clamp((u - 0.3) / 0.6)) }) + sp + (u > 0.93 ? smoke(x, y, k * 1.4, (u - 0.93) / 0.07 * 38, { seed: sd }) : "");
}
