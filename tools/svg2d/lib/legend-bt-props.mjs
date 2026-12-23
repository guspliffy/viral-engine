// After you (Betobeto-san): THE PROPS: lantern, bell, belt insert, toy horse, breath, drops, smoke, the dog. F (Opus), 23 Dec 2026. Truth: cast-sheet-v1, key-I1-v2.
// ============================== USAGE ==============================
//   import * as PR from "./legend-bt-props.mjs";   BT.resetIds() + BT.mood(..) first in every frame. Screen px everywhere, all pure functions. t = board seconds.
//
//   lantern({ x, y (centre of the PAPER BODY at rest = BP.VIEWS[..].lantern), r (its half width), t, swing = 0 (deg, + = the body swings to screen right; it turns about the hook), lit 0..1, out (s since it went out: smoke thread climbs),
//             hook: [x, y] (hang it from this point instead of x, y), stick: { hand: [x, y] } (runs from the hook through the hand and a bit on) | [[x, y], [x, y]] (its two ends) | null, snow 0..1 (on its cap),
//             lie 0..1 (0 hangs, 1 lies on the snow: then x, y = the centre of the body, no hook), roll (deg it has rolled: patch and ribs travel round; 1 r of way = 57 deg), ang (deg its top points to when it lies; default 74 = right, a bit up) })
//      -> { back (stick), front (body, handle), light: { x, y, k (0..1, flickers), r (reach px) }, halo (2 hand-cut warm shapes, screen blend; put it AFTER the people if you want it), at: { hook, stickA, stickB, hand, top, bottom, center } }   svg = back + front
//      order: back, the hand, front. In a claw or fist: hand.under, back, hand.over, front.
//   bell({ x, y (centre at rest), r, t, swing (deg, about `from`), from: [x, y] (where the cord hangs from; default 2.6 r above), ring 0..1, ice 0..1 (lump), crack 0..1, halves 0..1 (they fall apart), wet 0..1, cord = true, seed })
//      -> { under (cord + bell + lump), over (the bit of cord that lies over a fist), svg = both, at: { center, slit, top, cordTop } }      ring(t - t0) = PR.ringOut(s): 1 -> 0 in 1.1 s, for `ring`; swing = PR.swingOut(s, amp)
//   insertBelt({ t, walk (steps, phase: 1 = one step; 0 = stands), breath 0..1, frozen 0..1, sway px, wind }) -> { back (night, trousers, jacket), front (hem over the cord), at: { cord: [x, y] } }   BELLB / LUMP / RING / FIST: back, bell({ ...BP.VIEWS.BELLB.bell, from: at.cord }), front
//   horse({ x, y (between its feet), h (px, feet to ears), rot = 0, flip = 1 | -1 }) -> { svg, at: { back (where a hand grips), head } }
//   breath(t, { x, y (the mouth now, or functions of time), dir = deg on screen (0 right, 180 left), size = 220, period = 3.4, phase = 0, from, to, pause: [[a, b]], words: [[a, b]], seed, op, pull: [x, y] + pullK 0..1 (its flakes are drawn into the hole there) }) -> svg     a rhythm of clouds
//   puff({ x, y, dir, u 0..1 (its life), size, seed, op })  one cloud by hand      exhale(t, { period, phase, .. }) 0..1 for shoulders
//   inhale(t, { x, y (the hole), r = 420 (from how far), n = 26, k 0..1 (strength), side = deg they come from mostly, spread = 150, talk 0..1 (they tremble), size = 5 }) -> svg      flakes on curved ways INTO the point, never out
//   drop(t, { x, y, t0, floor, r = 7, every (s; drips for ever) , warm }) -> svg    hangs, swells, falls, a tiny crown on the floor.     smoke(t, { x, y, h, s (s since it began), wind }) -> svg
//   dog(t, { x, y (ground under it), k = px per cm (BP dog k 1 = 7.6), yaw = 60, happy 0..1, scared 0..1, bark 0..1 (barking strength), jump 0..1 (front paws up on the fence, default = happy), t0 }) -> { back (behind the pickets), front (paws over the rail), svg, at: { head, nose, mouth } }
import * as BT from "./legend-bt-look.mjs";
import * as JS from "./legend-js-look.mjs";
import * as JB from "./folklore/cast/js-breath.mjs";
import { curve } from "./folklore/elements/core.mjs";
import { path, shape, taperLine, tube, sample } from "./folklore/cast/kun-hands.mjs";
import { animal } from "./folklore/stock/animals/index.mjs";
const { M, E, hash, lerp, clamp, mix, uid } = BT;
export const D = Math.PI / 180, TAU = Math.PI * 2;
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const F = (d, f, a = 1) => (a > 0.01 && d ? `<path d="${d}" fill="${f}"${a < 0.995 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
export const S = (d, c, w, a = 1) => (a > 0.01 && d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 0.995 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
export const clipTo = (d, inside) => { const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inside}</g>`; };
export const poly = (P, close = true) => "M" + P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + (close ? "Z" : "");
export const cv = (P, close = true) => curve(P, close, 0.17);
export const G = (tr, s) => `<g transform="${tr}">${s}</g>`;
export const ringOut = (s) => (s < 0 ? 0 : Math.exp(-2.6 * s) * (1 - ss(0.9, 1.3, s)));
export const swingOut = (s, amp = 16, hz = 1.35) => (s < 0 ? 0 : amp * Math.exp(-1.1 * s) * Math.sin(s * hz * TAU));
export const flick = (t, sd = 1) => { const a = (x, q) => { const i = Math.floor(x), v = x - i; return lerp(hash(i * 1.7 + q), hash((i + 1) * 1.7 + q), v * v * (3 - 2 * v)); }; return 0.9 + 0.1 * a(t * 5, sd) - 0.06 * a(t * 13, sd + 4); };

// ================================================================ THE LANTERN
// a body of revolution round its own axis (a = along the axis, up; R(a) = its radius, r = 1), so it swings, lies and rolls as one thing
const RAD = (a) => (1 - Math.abs(a / 1.06) ** 2.6) ** 0.46;
export function lantern(o = {}) {
  const { r = 100, t = 0, swing = 0, lie = 0, roll = 0, snow = 0 } = o, lit = clamp(o.lit ?? 1), k = lit * flick(t, 3), w = clamp(r * 0.052, 3.2, 9.5);
  const hk = o.hook ?? [o.x, o.y - 1.95 * r], C = lie > 0 ? [o.x, o.y] : [hk[0] + Math.sin(swing * D) * 1.95 * r, hk[1] + Math.cos(swing * D) * 1.95 * r];
  const phi = lerp(-swing, o.ang ?? 74, ss(0, 1, lie)), T = lerp(9, o.tilt ?? 34, ss(0, 1, lie)) * D, cT = Math.cos(T), cp = Math.cos(phi * D), sp = Math.sin(phi * D);
  const sTa = (a) => Math.sin(T) - 0.1 * a * (1 - lie), wr = ([x, y]) => [C[0] + (x * cp - y * sp) * r, C[1] + (x * sp + y * cp) * r], L = (X, a, b) => wr([X, -a * cT + b * sTa(a)]);
  const ring = (a, R, th) => L(R * Math.cos(th), a, R * Math.sin(th));
  // the outline: the farthest point of all rings in every direction
  const hull = (list, n = 44, wob = 0.008) => Array.from({ length: n }, (_, i) => { const q = i / n * TAU, dx = Math.cos(q), dy = Math.sin(q); let best = -9, p = null; for (const [a, R] of list) { const s = sTa(a), m = Math.hypot(R * dx, R * s * dy) || 1e-6, v = -a * cT * dy + m; if (v > best) { best = v; p = [R * R * dx / m, -a * cT + R * R * s * s * dy / m]; } } const j = 1 + wob * (hash(i * 3.1 + 7) * 2 - 1); return wr([p[0] * j, p[1] * j]); });
  const rows = [-0.95, -0.85, -0.7, -0.5, -0.25, 0, 0.25, 0.5, 0.7, 0.85, 0.95].map((a) => [a, RAD(a)]), body = hull(rows), dB = cv(body);
  const inkc = M.ink, cold = mix(M.paperN, M.snowL, 0.34), pD = mix(M.paperN, M.paperD, lit), p = mix(cold, M.paper, lit), pL = mix(mix(cold, M.snowL, 0.3), M.paperL, lit);
  const fl = L(0, -0.24, 0), blob = (q, sx, sy, sd, up = 0) => cv(Array.from({ length: 13 }, (_, i) => { const a = i / 13 * TAU, m = q * (1 + 0.07 * (hash(sd + i * 2.7) * 2 - 1)); return [fl[0] + r * (Math.cos(a) * m * sx), fl[1] + r * (Math.sin(a) * m * sy - up)]; }));
  let ins = F(dB, pD) + F(blob(0.95, 1, 0.97, 4, 0.16), p) + F(blob(0.66 + 0.04 * k, 0.94, 1.02, 9, 0.12), pL, 0.35 + 0.65 * lit) + F(blob(0.4 + 0.04 * k, 0.8, 1.1, 14, 0.06), E.flameL, lit * 0.95);
  // ribs, the seams that run down, the paper's fibres, the mended patch
  const rib = mix(pD, inkc, 0.42), arcOf = (a, th0, th1, n = 9) => Array.from({ length: n }, (_, i) => ring(a, RAD(a) * 1.002, lerp(th0, th1, i / (n - 1))));
  const RB = [0.74, 0.5, 0.25, 0, -0.25, -0.5, -0.74]; ins += S(RB.map((a) => cv(arcOf(a, 0.02, Math.PI - 0.02), false)).join(""), rib, w * 0.36, 0.72) + S(RB.map((a) => cv(arcOf(a - 0.035, 0.35, Math.PI - 0.35), false)).join(""), pL, w * 0.42, 0.5);
  const sees = (th) => Math.sin(th) * cT > -0.05; let mer = "";
  for (let i = 0; i < 8; i++) { const th = (i / 8 + 1 / 16) * TAU + roll * D; if (Math.sin(th) < 0.02) continue; mer += cv(rows.map(([a, R]) => ring(a, R, th + 0.02 * Math.sin(a * 5 + i))), false); }
  ins += S(mer, rib, w * 0.42, 0.8);
  const th = ((((52 + roll) % 360) + 360) % 360) * D; if (sees(th)) { const q = (da, dt) => ring(0.3 + da, RAD(0.3 + da) * 1.004, th + dt), Q = [q(0.2, 0.26), q(0.22, -0.22), q(-0.17, -0.27), q(-0.2, 0.2)], dq = poly(Q); ins += F(dq, mix(p, pD, 0.7)) + S(dq, rib, w * 0.4, 0.95) + S([[0, 1], [1, 2], [2, 3], [3, 0]].map(([a, b]) => [0.25, 0.55, 0.85].map((u) => { const x = lerp(Q[a][0], Q[b][0], u), y = lerp(Q[a][1], Q[b][1], u), nx = Q[b][1] - Q[a][1], ny = Q[a][0] - Q[b][0], l = Math.hypot(nx, ny) || 1; return `M${f1(x - nx / l * r * 0.035)} ${f1(y - ny / l * r * 0.035)}l${f1(nx / l * r * 0.07)} ${f1(ny / l * r * 0.07)}`; }).join("")).join(""), rib, w * 0.34, 0.9); }
  let fib = ""; for (let i = 0; i < 26; i++) { const a = -0.8 + 1.6 * hash(i * 3.3), tt = hash(i * 7.1 + 2) * TAU + roll * D; if (Math.sin(tt) < 0.1) continue; const A = ring(a, RAD(a), tt), B = ring(a + 0.05, RAD(a), tt + 0.09 * (hash(i) - 0.5) + 0.06); fib += `M${f1(A[0])} ${f1(A[1])}L${f1(B[0])} ${f1(B[1])}`; } ins += S(fib, mix(pD, p, 0.3), w * 0.3, 0.55);
  // the flame behind the paper
  if (lit > 0.03) { const h = r * (0.4 + 0.05 * k) * (0.5 + 0.5 * lit), lean = r * 0.05 * Math.sin(t * 6.1) + swing * 0.3, fx = fl[0], fy = fl[1] + r * 0.16; ins += F(cv([[fx - h * 0.26, fy - h * 0.18], [fx, fy], [fx + h * 0.27, fy - h * 0.2], [fx + h * 0.17 + lean * 0.4, fy - h * 0.62], [fx + lean, fy - h * 1.12], [fx - h * 0.15 + lean * 0.4, fy - h * 0.62]]), "#ffffff", 0.9 * lit); }
  // shade side and one rim, hand cut
  const cres = (dx, dy) => cv(body) + " " + cv([...body].reverse().map(([x, y]) => [C[0] + (x - C[0]) * 0.93 + dx * r, C[1] + (y - C[1]) * 0.95 + dy * r])); ins += `<path d="${cres(-0.045, -0.035)}" fill="${mix(pD, inkc, 0.22 - 0.1 * lit)}" fill-rule="evenodd" opacity=".62"/>`;
  const wood = M.stick, cap = (a0, a1, R, open) => { const h = hull([[a0, R], [a1, R]], 26, 0.006), d = cv(h), e = Array.from({ length: 16 }, (_, i) => ring(open > 0 ? a1 : a0, R * 0.99, i / 16 * TAU)), inn = Array.from({ length: 16 }, (_, i) => ring(open > 0 ? a1 : a0, R * 0.84, i / 16 * TAU)); const sees1 = (open > 0 ? 1 : -1) * sTa(open > 0 ? a1 : a0) > 0;
    return shape(d, wood, F(cv(h.map(([x, y]) => [x + r * 0.16, y + r * 0.05])), M.stickD, 0.85) + S(cv([-0.9, -0.5, 0, 0.4].map((q) => ring((a0 + a1) / 2, R, Math.PI / 2 - q)), false), mix(wood, M.paperL, 0.35 + 0.3 * lit), w * 0.5, 0.75) + (sees1 ? F(cv(e), mix(wood, M.paperL, 0.25)) + F(cv(inn), mix(M.stickD, M.paperL, lit * 0.85)) : ""), w * 0.86) + (sees1 ? S(cv(inn), inkc, w * 0.4) : ""); };
  const paper = clipTo(dB, ins) + S(dB, inkc, w) + S(cv(body.slice(3, 15)), inkc, w * 0.4);
  const bot = cap(-1.12, -0.92, 0.45, -1), top = cap(0.92, 1.14, 0.48, 1);
  // the handle: a bent twig that stands up while it hangs and falls over when the lantern lies
  const fall = ss(0.1, 0.9, lie) * 100 * D, H = (X, a) => { const q = a - 1.08; return L(X, 1.08 + q * Math.cos(fall), -q * Math.sin(fall)); }, arch = [[-0.46, 1.03], [-0.45, 1.2], [-0.34, 1.5], [-0.15, 1.72], [0.02, 1.77], [0.18, 1.71], [0.36, 1.48], [0.45, 1.2], [0.46, 1.03]].map(([X, a]) => H(X, a)), dA = cv(arch, false);
  const hand = S(dA, inkc, w * 1.75) + S(dA, mix(wood, M.woodL, 0.3), w * 0.95) + S(cv(arch.slice(1, 5).map(([x, y]) => [x - w * 0.16, y - w * 0.16]), false), mix(wood, M.paperL, 0.5), w * 0.3);
  const loop = lie > 0 ? "" : (() => { const a = H(0.02, 1.68), n = [hk[0], hk[1] + r * 0.02], d = `M${f1(a[0] - r * 0.02)} ${f1(a[1])}Q${f1(n[0] - r * 0.13)} ${f1((a[1] + n[1]) / 2)} ${f1(n[0] - r * 0.05)} ${f1(n[1] - r * 0.1)}Q${f1(n[0] + r * 0.09)} ${f1(n[1] - r * 0.1)} ${f1(n[0] + r * 0.05)} ${f1(n[1] + r * 0.05)}Q${f1(n[0] + r * 0.05)} ${f1((a[1] + n[1]) / 2)} ${f1(a[0] + r * 0.03)} ${f1(a[1])}`; return S(d, inkc, w * 1.2) + S(d, M.rope, w * 0.6); })();
  let sn = ""; if (snow > 0.02) { const e = (th0, up) => { const q = ring(1.14, 0.5, th0); return [q[0], q[1] - up * r]; }, N = 9, up = Array.from({ length: N }, (_, i) => { const u = i / (N - 1); return e(Math.PI - u * Math.PI, (0.02 + (0.2 * snow) * Math.sin(Math.PI * u) ** 0.5 * (0.8 + 0.4 * hash(i * 3)))); }), dn = Array.from({ length: N }, (_, i) => { const u = i / (N - 1); return e(u * Math.PI, -(0.02 + 0.09 * snow * hash(i * 5 + 1))); }); sn = shape(cv([...up, ...dn]), M.snowL, F(cv([...dn, ...[...dn].reverse().map(([x, y]) => [x, y - r * 0.06])]), M.snow), w * 0.7); }
  // the stick
  let back = "", A = null, B = null, hd = null; if (o.stick) {
    if (Array.isArray(o.stick)) [A, B] = o.stick; else { hd = o.stick.hand; const dx = hd[0] - hk[0], dy = hd[1] - hk[1], l = Math.hypot(dx, dy) || 1, ex = o.stick.past ?? 0.75; A = [hk[0] - dx / l * r * 0.26, hk[1] - dy / l * r * 0.26]; B = [hd[0] + dx / l * r * ex, hd[1] + dy / l * r * ex]; }
    const l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], nn = [-u[1], u[0]], h = r * 0.075, at = (s, e) => [A[0] + u[0] * l * s + nn[0] * h * e, A[1] + u[1] * l * s + nn[1] * h * e];
    const top0 = [0, 0.13, 0.28, 0.46, 0.63, 0.82, 1].map((s, i) => at(s, -1 + 0.24 * (hash(i * 4.4) - 0.5) - (i === 2 || i === 4 ? 0.22 : 0))), bt = [1, 0.8, 0.61, 0.46, 0.3, 0.14, 0].map((s, i) => at(s, 1 + 0.24 * (hash(i * 6.4) - 0.5) + (i === 2 || i === 4 ? 0.2 : 0))), P = [...top0, at(1.004, 0), ...bt, at(-0.006, 0)];
    back = shape(cv(P), wood, F(cv([...bt.map((q, i) => at(1 - i / 6, 0.35)), ...bt.slice().reverse()]), M.stickD, 0.9) + S(cv([0.05, 0.2, 0.36].map((s) => at(s, -0.55)), false) + cv([0.44, 0.6, 0.72].map((s) => at(s, -0.5)), false), mix(wood, M.paperL, 0.3 + 0.35 * lit), w * 0.4) + S([0.28, 0.62].map((s) => `M${at(s, -1).map(f1)}Q${at(s + 0.012, 0).map(f1)} ${at(s, 1).map(f1)}`).join(""), M.stickD, w * 0.42), w * 0.86) + (o.stick.length || true ? S(cv(Array.from({ length: 8 }, (_, i) => { const q = i / 8 * TAU; return [A[0] + u[0] * h * 0.3 * Math.cos(q) + nn[0] * h * 0.92 * Math.sin(q), A[1] + u[1] * h * 0.3 * Math.cos(q) + nn[1] * h * 0.92 * Math.sin(q)]; })), M.stickD, w * 0.3) : ""); }
  const halo = lit > 0.02 ? BT.lightBlobs(C[0], C[1], [r * 2.3, r * 1.55], M.paperD, [0.13 * k, 0.17 * k], 5) : "", sm = o.out != null && o.out >= 0 ? smoke(t, { x: L(0, 1.15, 0)[0], y: L(0, 1.15, 0)[1], h: r * 3.6, s: o.out, w: r * 0.1, wind: o.wind ?? 0.15 }) : "";
  const front = lie > 0.5 ? hand + bot + paper + top + sn + sm : loop + bot + paper + S(cv(arch.slice(6), false), inkc, 0) + hand + top + sn + sm;
  return { back, front, svg: back + front, halo, light: { x: fl[0], y: fl[1], k, r: r * 5.5 }, at: { hook: hk, stickA: A, stickB: B, hand: hd, top: L(0, 1.15, 0), bottom: L(0, -1.15, 0), center: C } };
}
// one thin thread that climbs, curls and thins out: s = seconds since it began
export function smoke(t, { x, y, h = 300, s = 1, w = 9, wind = 0.1, seed = 2 } = {}) {
  if (s <= 0) return ""; const rise = h * (1 - Math.exp(-1.5 * s)), gone = ss(1.4, 3.2, s), a = 0.85 * (1 - gone), N = 13; if (a < 0.02) return "";
  const P = Array.from({ length: N }, (_, i) => { const u = i / (N - 1), am = h * 0.09 * u * (1 + 0.6 * u); return [x + wind * h * 0.6 * u * u + am * Math.sin(u * 7 - t * 2.4 + seed) + am * 0.5 * Math.sin(u * 13 - t * 3.3), y - rise * u - h * 0.12 * gone]; });
  return F(tube(P, (u) => w * (0.35 + 0.9 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.12))) * (1 - 0.8 * gone)), M.snowD, a * 0.6) + F(tube(P.map(([a, b]) => [a - w * 0.15, b]), (u) => w * 0.5 * (0.4 + 0.8 * Math.sin(Math.PI * Math.min(1, u + 0.1)))), M.snowL, a);
}

// ================================================================ THE BELL (unit = r, centre 0,0)
const BO = [[0, -1.0], [0.4, -0.93], [0.74, -0.69], [0.955, -0.33], [1.0, 0.03], [0.945, 0.4], [0.72, 0.72], [0.38, 0.94], [0.0, 1.01], [-0.4, 0.93], [-0.735, 0.7], [-0.95, 0.36], [-0.995, 0.0], [-0.935, -0.37], [-0.72, -0.7], [-0.38, -0.935]];
const LUMP = [[0.05, -1.62], [0.42, -1.5], [0.82, -1.2], [1.18, -0.86], [1.34, -0.35], [1.46, 0.12], [1.3, 0.62], [1.12, 1.02], [0.72, 1.36], [0.36, 1.52], [0.02, 1.66], [-0.42, 1.44], [-0.86, 1.2], [-1.2, 0.86], [-1.33, 0.36], [-1.48, -0.1], [-1.3, -0.62], [-1.06, -1.0], [-0.72, -1.3], [-0.34, -1.52]];
const CRK = [[0.05, -1.62], [-0.08, -1.2], [0.14, -0.86], [-0.06, -0.42], [0.18, -0.08], [0.0, 0.36], [0.2, 0.72], [0.04, 1.1], [0.02, 1.66]];
export function bell(o = {}) {
  const { r = 175, t = 0, swing = 0, seed = 1 } = o, ring = clamp(o.ring ?? 0), ice = clamp(o.ice ?? 0), crack = clamp(o.crack ?? 0), hv = clamp(o.halves ?? 0), wet = clamp(o.wet ?? 0), w = clamp(r * 0.05, 3, 9);
  const from = o.from ?? [o.x, o.y - 2.6 * r], L = Math.hypot(o.x - from[0], o.y - from[1]), a0 = Math.atan2(o.x - from[0], o.y - from[1]), a1 = a0 + swing * D, tr = ring * r * 0.03, cx = from[0] + Math.sin(a1) * L + tr * Math.sin(t * 143), cy = from[1] + Math.cos(a1) * L + tr * 0.5 * Math.cos(t * 171), rot = -(a1 - a0) + ring * 0.03 * Math.sin(t * 121);
  const c = Math.cos(rot), s = Math.sin(rot), W = ([x, y]) => [cx + (x * c - y * s) * r, cy + (x * s + y * c) * r], q = (P, cl = true) => cv(P.map(W), cl), dB = q(BO);
  const bL = M.brassL, bD = M.brassD, bDD = mix(M.brassD, M.ink, 0.42), bM = mix(M.brass, M.brassL, 0.4);
  // body: three tones cut by hand, a cold reflex low on the right
  let ins = F(dB, M.brass) + F(q([[1.1, -0.7], [0.8, -0.42], [0.72, 0.05], [0.56, 0.45], [0.2, 0.74], [-0.3, 0.84], [-0.8, 0.72], [-0.5, 1.2], [0.8, 1.2], [1.3, 0.2]]), bD) + F(q([[1.1, -0.2], [0.93, 0.1], [0.8, 0.45], [0.5, 0.78], [0.1, 0.94], [-0.3, 1.0], [0.4, 1.2], [1.2, 0.8]]), bDD, 0.85);
  ins += F(q([[-0.72, -0.62], [-0.3, -0.84], [0.12, -0.84], [0.42, -0.66], [0.3, -0.42], [-0.1, -0.3], [-0.52, -0.2], [-0.84, -0.12], [-0.9, -0.36]]), bM) + F(q([[-0.68, -0.52], [-0.42, -0.74], [-0.14, -0.8], [-0.2, -0.62], [-0.44, -0.46], [-0.62, -0.26], [-0.77, -0.24]]), bL) + F(q([[-0.58, -0.5], [-0.42, -0.65], [-0.33, -0.66], [-0.41, -0.52], [-0.55, -0.38]]), E.white);
  ins += F(q([[-0.9, 0.18], [-0.6, 0.29], [-0.4, 0.34], [-0.46, 0.52], [-0.6, 0.62], [-0.78, 0.44]]), bM) + F(q([[-0.82, 0.25], [-0.64, 0.33], [-0.62, 0.46], [-0.74, 0.42]]), bL, 0.9);
  // engraved: a plum blossom on the dome, a ring of punched dots under the band
  const pet = Array.from({ length: 5 }, (_, i) => { const a = i / 5 * TAU - 1.5, x = 0.3 + Math.cos(a) * 0.115, y = -0.5 + Math.sin(a) * 0.095; return q(Array.from({ length: 7 }, (_, j) => { const b = j / 7 * TAU; return [x + Math.cos(b) * 0.068, y + Math.sin(b) * 0.058]; })); }).join("");
  ins += G(`translate(${f1(r * 0.012)} ${f1(r * 0.014)})`, S(pet, bL, w * 0.34, 0.8)) + S(pet, bD, w * 0.42) + F(q(Array.from({ length: 6 }, (_, j) => { const b = j / 6 * TAU; return [0.3 + Math.cos(b) * 0.035, -0.5 + Math.sin(b) * 0.03]; })), bD);
  let dots = "", dotl = ""; for (let i = 0; i < 15; i++) { const a = lerp(-1.3, 1.3, i / 14), x = Math.sin(a) * 0.985, y = 0.27 + 0.12 * Math.cos(a) - 0.12; const p = W([x, y]), z = r * 0.024 * (0.4 + 0.6 * Math.cos(a)); dots += `M${f1(p[0] - z)} ${f1(p[1])}a${f1(z)} ${f1(z)} 0 1 0 ${f1(2 * z)} 0a${f1(z)} ${f1(z)} 0 1 0 ${f1(-2 * z)} 0Z`; dotl += `M${f1(p[0] - z * 0.6)} ${f1(p[1] + z * 1.1)}h${f1(z * 1.4)}`; } ins += F(dots, bDD, 0.85) + S(dotl, bL, w * 0.24, 0.7);
  ins += S(q([[-0.5, 0.0 - 0.2], [-0.3, -0.24]], false) + q([[0.44, -0.24], [0.62, -0.32]], false) + q([[-0.36, 0.66], [-0.22, 0.74]], false) + q([[0.5, 0.3], [0.6, 0.2]], false), bD, w * 0.3, 0.8);
  // the keyhole slit: a round eye, a cut down to the rim, the thickness of the metal, the little iron ball inside
  const sl = [[-0.02, 0.27], [0.12, 0.31], [0.175, 0.44], [0.13, 0.56], [0.066, 0.61], [0.066, 0.8], [0.09, 1.04], [-0.07, 1.04], [-0.056, 0.8], [-0.066, 0.62], [-0.14, 0.56], [-0.175, 0.43], [-0.13, 0.31]], ds = q(sl), bx = 0.06 * Math.sin(t * 26) * ring - swing * 0.003;
  ins += F(q(sl.map(([x, y]) => [x * 1.3, 0.44 + (y - 0.44) * 1.22])), bD) + F(ds, "#1a1020") + clipTo(ds, F(q(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU; return [bx + Math.cos(a) * 0.1, 0.5 + Math.sin(a) * 0.1]; })), M.iron) + F(q(Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU; return [bx - 0.03 + Math.cos(a) * 0.035, 0.46 + Math.sin(a) * 0.03]; })), M.ironL) + F(q([[0.2, 0.28], [0.1, 0.3], [0.14, 0.44], [0.09, 0.56], [0.03, 0.62], [0.03, 1.1], [0.2, 1.1]]), bDD)) + S(ds, M.ink, w * 0.55) + S(q([[-0.21, 0.36], [-0.215, 0.5], [-0.12, 0.63], [-0.11, 0.86]], false), bL, w * 0.42);
  // cold rim, then the band: two ridges round the middle, a little proud of the outline
  ins += F(q([[0.99, 0.12], [0.9, 0.46], [0.7, 0.73], [0.44, 0.9], [0.42, 0.86], [0.66, 0.69], [0.85, 0.42], [0.93, 0.12]]), E.moonRim, 0.75);
  if (ring > 0.02) { const g = ((t * 1.7) % 1) * 2.6 - 1.3; ins += F(q([[g - 0.1, -1.1], [g + 0.12, -1.1], [g + 0.3, -0.3], [g + 0.26, 0.4], [g + 0.06, 1.1], [g - 0.1, 1.1], [g + 0.08, 0.3], [g + 0.1, -0.3]]), E.white, 0.75 * Math.min(1, ring * 1.6)); }
  const bd = (y0, y1) => { const e = (y, sg) => Array.from({ length: 9 }, (_, i) => { const u = i / 8 * 2 - 1; return [u * 1.055, y + 0.14 * Math.sqrt(1 - u * u * 0.98) - 0.05 + sg * 0.004 * hash(i + 3)]; }); return [...e(y0, 1), ...e(y1, -1).reverse()]; }, band = (y0, y1) => { const P = bd(y0, y1), d = q(P); return shape(d, M.brass, F(q([[-1.1, y0 - 0.1], [-0.2, y0 + 0.02], [0.12, y0 + 0.08], [0.12, y0 + 0.13], [-0.3, y0 + 0.13], [-1.1, y0 + 0.02]]), bL) + F(q([[0.35, y0 - 0.1], [1.2, y0 - 0.2], [1.2, y1 + 0.2], [0.55, y1 + 0.2]]), bD) + F(q([[-1.1, y1 + 0.02], [0, y1 + 0.075], [0.6, y1 + 0.05], [0.6, y1 + 0.13], [0, y1 + 0.16], [-1.1, y1 + 0.1]]), bD, 0.8), w * 0.62); };
  // the loop on top
  const lp = [[-0.2, -0.93], [-0.21, -1.13], [-0.12, -1.27], [0.02, -1.31], [0.15, -1.26], [0.22, -1.12], [0.2, -0.93]], dl = q(lp, false), eye = S(dl, M.ink, r * 0.15 + w) + S(dl, M.brass, r * 0.15) + S(q(lp.slice(3, 7).map(([x, y]) => [x + 0.02, y]), false), bD, r * 0.07) + S(q(lp.slice(0, 4).map(([x, y]) => [x - 0.02, y - 0.005]), false), bL, r * 0.045), neck = shape(q([[-0.3, -0.92], [-0.24, -1.02], [0, -1.05], [0.25, -1.02], [0.31, -0.92], [0, -0.86]]), M.brass, F(q([[0.05, -1.1], [0.4, -1.1], [0.4, -0.8], [0.1, -0.8]]), bD), w * 0.6);
  // red cord: two twisted strands from the belt, a knot over the loop, two short ends
  const kn = W([0.01, -1.42]), cd = o.cord === false ? { b: "", f: "" } : cordOf(from, kn, W, r, w, t, swing);
  const metal = eye + neck + clipTo(dB, ins) + S(dB, M.ink, w) + S(q(BO.slice(3, 10), false), M.ink, w * 0.45) + band(-0.14, -0.035) + band(0.0, 0.085);
  let wt = ""; if (wet > 0.02) for (let i = 0; i < 9; i++) { const a = hash(i * 5 + 1) * TAU, m = 0.35 + 0.5 * hash(i * 3 + 2), p = W([Math.cos(a) * m, Math.sin(a) * m + 0.05]), z = r * (0.035 + 0.035 * hash(i)) * clamp(wet * 9 - i); if (z < 0.5) continue; wt += F(cv([[p[0] - z, p[1]], [p[0] - z * 0.5, p[1] - z * 1.3], [p[0], p[1] - z * 1.7], [p[0] + z * 0.6, p[1] - z], [p[0] + z, p[1] + z * 0.2], [p[0], p[1] + z]]), bD, 0.8) + F(cv([[p[0] - z * 0.5, p[1] - z * 0.2], [p[0], p[1] - z * 0.9], [p[0] + z * 0.3, p[1] - z * 0.2], [p[0], p[1] + z * 0.4]]), E.white, 0.9); }
  const svg0 = cd.b + metal + wt + cd.f, lump = ice > 0.01 ? lumpOf({ W, q, r, w, ice, crack, hv, seed, t }) : "";
  return { under: svg0 + lump, over: cd.f, svg: svg0 + lump, at: { center: [cx, cy], slit: W([0, 0.5]), top: W([0, -1.3]), cordTop: from } };
}
function cordOf(from, kn, W, r, w, t, swing) {
  const th = r * 0.105, mid = (sx) => [lerp(from[0], kn[0], 0.55) + sx * r * 0.2 + swing * 0.25, lerp(from[1], kn[1], 0.55)], strand = (sx) => { const P = sample([[from[0] + sx * r * 0.2, from[1]], mid(sx), [kn[0] + sx * r * 0.03, kn[1]]], 10), d = tube(P, () => th / 2 + 0.5, { tip: false }); let tw = ""; for (let i = 1; i < P.length - 1; i += 1) { const a = P[i], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * th * 0.5, ny = (b[0] - a[0]) / l * th * 0.5; tw += `M${f1(a[0] - nx)} ${f1(a[1] - ny)}L${f1(b[0] + nx)} ${f1(b[1] + ny)}`; } return shape(d, M.cord, F(tube(P.map(([x, y]) => [x + th * 0.3, y]), () => th * 0.22, { tip: false }), M.cordD, 0.8) + S(tw, M.cordD, w * 0.4), w * 0.7); };
  const p = (x, y) => [kn[0] + x * r, kn[1] + y * r], sw = -swing * 0.004, tail = (x0, x1, y1, sd) => { const P = sample([p(x0, 0.02), p(lerp(x0, x1, 0.5) + 0.03, y1 * 0.5), p(x1 + sw, y1)], 5), e = P.at(-1), fr = [-0.045, -0.015, 0.02, 0.05].map((q, i) => `M${f1(e[0] + q * r * 0.7)} ${f1(e[1] - r * 0.02)}l${f1(q * r * 1.1)} ${f1(r * (0.08 + 0.04 * hash(sd + i)))}`).join(""); return S(fr, M.ink, w * 0.75) + S(fr, M.cord, w * 0.4) + shape(tube(P, () => th * 0.42, { tip: false }), M.cord, F(tube(P.map(([x, y]) => [x + th * 0.22, y]), () => th * 0.18, { tip: false }), M.cordD, 0.8), w * 0.62) + S(`M${f1(e[0] - th * 0.45)} ${f1(e[1] - r * 0.05)}h${f1(th * 0.9)}`, M.cordD, w * 0.7); };
  const loopL = [[0, 0], [-0.2, -0.14], [-0.36, -0.1], [-0.37, 0.06], [-0.22, 0.12]], wrapL = shape(cv([p(-0.13, -0.1), p(0, -0.15), p(0.14, -0.1), p(0.17, 0.03), p(0.11, 0.15), p(-0.02, 0.18), p(-0.14, 0.13), p(-0.17, 0.0)]), M.cord, F(cv([p(0.04, -0.2), p(0.3, -0.1), p(0.2, 0.3), p(-0.04, 0.3), p(0.09, 0.08)]), M.cordD) + S(cv([p(-0.14, -0.04), p(0, -0.09), p(0.13, -0.02)], false) + cv([p(-0.15, 0.06), p(0, 0.02), p(0.13, 0.09)], false), M.cordD, w * 0.45) + F(cv([p(-0.1, -0.08), p(-0.02, -0.12), p(0.01, -0.09), p(-0.07, -0.04)]), mix(M.cord, E.white, 0.4)), w * 0.75);
  return { b: strand(-1) + strand(1) + tail(-0.06, -0.3, 0.46, 1) + tail(0.07, 0.24, 0.56, 6), f: wrapL };
}
// the lump of ice round it: flat facets you look through, white edges, icicles; it cracks from top to bottom and falls in two halves
function lumpOf({ q, W, r, w, ice, crack, hv, t }) {
  const g = ss(0, 1, ice), P = LUMP.map(([x, y], i) => { const l = Math.hypot(x, y), m = lerp(0.98, 1, clamp(g * 1.6 - 0.6 * hash(i * 3.3))) * lerp(Math.min(1, 1.02 / l), 1, clamp(g * 1.5 - 0.5 * hash(i * 2.1))); return [x * m, y * m]; });
  const inn = P.map(([x, y], i) => [x * (0.52 + 0.14 * hash(i * 1.9)), y * (0.5 + 0.16 * hash(i * 2.9))]), T = [M.iceLL, M.iceL, M.ice, M.iceD, M.iceL], N = P.length; let fc = "", ed = "";
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = P[i], b = P[j], c = inn[j], d = inn[i], up = -(a[1] + b[1]) / 3 - (a[0] + b[0]) / 5, tone = up > 0.45 ? 0 : up > 0.1 ? 1 : up > -0.35 ? 2 : 3; fc += F(poly([a, b, c].map(W)), T[tone], 0.55 + 0.2 * hash(i)) + F(poly([a, c, d].map(W)), T[Math.min(4, tone + (i % 3 === 0 ? 1 : 0))], 0.34 + 0.22 * hash(i * 7)); ed += poly([W(a), W(c)], false) + (i % 2 ? poly([W(d), W(c)], false) : ""); }
  const dO = poly(P.map(W)), half = (sg) => { const cut = [...CRK.map(W), ...(sg > 0 ? [[2.6, 1.9], [2.6, -1.9]] : [[-2.6, 1.9], [-2.6, -1.9]]).map(W)], u = hv * hv, dx = sg * r * (0.5 * hv + 0.55 * u), dy = r * 5.4 * u, rt = sg * 62 * u + sg * 7 * hv, [cx, cy] = W([sg * 0.6, 0]); return G(`translate(${f1(dx)} ${f1(dy)}) rotate(${f1(rt)} ${f1(cx)} ${f1(cy)})`, clipTo(poly(cut), body) + (hv > 0 ? S(poly(CRK.map(W), false), M.iceLL, w * 1.3) + S(poly(CRK.map(W), false), M.ink, w * 0.5) : "")); };
  const ic = [[-0.86, 1.18, 0.42, 0.11], [-0.42, 1.42, 0.7, 0.13], [0.04, 1.6, 0.95, 0.15], [0.42, 1.48, 0.5, 0.12], [0.8, 1.28, 0.66, 0.11]].map(([x, y, l, b]) => { const Q = [[x - b, y - 0.1], [x - b * 0.5, y + l * 0.35 * g], [x + 0.01, y + l * g], [x + b * 0.55, y + l * 0.3 * g], [x + b, y - 0.1]]; return shape(q(Q), M.iceL, F(q([[x + b * 0.1, y - 0.1], [x + 0.01, y + l * g], [x + b, y - 0.1]]), M.iceD, 0.8) + S(q([[x - b * 0.45, y], [x - b * 0.15, y + l * 0.6 * g]], false), E.white, w * 0.4), w * 0.7); }).join("");
  const body = ic + `<path d="${dO}" fill="${M.iceL}" opacity="${f1(0.5 * g)}"/>` + clipTo(dO, G("", fc) + S(ed, E.white, w * 0.36, 0.75) + S(poly([[-0.9, -0.5], [-0.5, -0.86], [-0.2, -1.0]].map(W), false) + poly([[0.7, 0.9], [0.95, 0.5]].map(W), false), E.white, w * 1.2, 0.9) + [[-0.5, 0.8], [0.62, -0.6], [0.3, 1.05], [-0.8, 0.1], [0.9, 0.2]].map(([x, y], i) => F(q(Array.from({ length: 6 }, (_, j) => [x + 0.04 * (1 + (i % 2)) * Math.cos(j), y + 0.05 * Math.sin(j)])), E.white, 0.55)).join("")) + S(dO, M.ink, w * 0.95) + shape(q([[-0.74, -1.24], [-0.42, -1.56], [0.0, -1.76], [0.46, -1.6], [0.86, -1.22], [0.62, -1.18], [0.4, -1.3], [0.16, -1.2], [-0.1, -1.36], [-0.34, -1.2], [-0.52, -1.26]]), M.snowL, F(q([[-0.7, -1.2], [0, -1.4], [0.9, -1.24], [0.6, -1.0], [-0.6, -1.0]]), M.snow), w * 0.7);
  if (hv <= 0) { const d = poly(CRK.map(W), false), dash = `pathLength="1" stroke-dasharray="${Math.round(crack * 100) / 100} 2"`; return `<g opacity="${f1(clamp(g * 4))}">${body}</g>` + (crack > 0.01 ? `<path d="${d}" fill="none" stroke="${E.white}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round" ${dash}/><path d="${d}" fill="none" stroke="${M.ink}" stroke-width="${f1(w * 0.8)}" stroke-linejoin="round" ${dash}/>` : ""); }
  if (hv >= 1) return ""; let sh = ""; for (let i = 0; i < 12; i++) { const a = hash(i * 3) * TAU, v = 1 + 2.4 * hash(i * 5), x = Math.cos(a) * v * hv, y = Math.sin(a) * v * hv + 5 * hv * hv, z = 0.05 + 0.09 * hash(i * 7), rr = hv * 9 + i; sh += shape(poly([0, 1.9, 3.7].map((b, j) => W([x + Math.cos(b + rr) * z * (1 + 0.6 * (j % 2)), y + Math.sin(b + rr) * z]))), i % 2 ? M.iceL : E.white, "", w * 0.45); }
  return half(-1) + half(1) + sh;
}
export function insertBelt(o = {}) {
  const { t = 0 } = o, fz = clamp(o.frozen ?? 0), hy = 640 + 9 * Math.sin((o.walk ?? 0) * TAU) - 10 * (o.breath ?? 0);
  return { back: F("M0 0H1080V1920H0Z", M.night) + F(cv([[90, 500], [990, 500], [1040, 1960], [40, 1960]]), M.trous) + F(cv([[-60, -60], [1140, -60], [1130, hy], [540, hy + 40], [-50, hy]]), mix(M.jacket, M.ice, fz * 0.3)), front: "", at: { cord: [540, 560] } };
}
export function horse(o = {}) {
  const { x, y, h = 260, rot = 0, flip = 1 } = o, k = h; return { svg: G(`translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${flip} 1)`, shape(cv([[-0.45, 0], [-0.4, -0.55], [0.1, -0.58], [0.2, -1], [0.5, -0.8], [0.35, -0.7], [0.32, 0], [0.2, 0], [0.18, -0.3], [-0.25, -0.3], [-0.3, 0]].map(([a, b]) => [a * k, b * k])), M.wood, "", clamp(h * 0.025, 3, 8))), at: { back: [x, y - h * 0.55], head: [x + flip * h * 0.3, y - h * 0.85] } };
}

// ================================================================ BREATH: js-breath's hand-cut clouds in this film's colours
const air = () => { JS.M.air = mix(E.breath, M.night2, 0.12); JS.M.airS = mix(E.breath, M.night2, 0.36); JS.M.airL = mix(E.breath, "#ffffff", 0.45); };
export const puff = (o) => { air(); return JB.cloud(o); };
export const exhale = JB.exhale;
export function breath(t, o = {}) {
  air(); const pk = o.pull ? clamp(o.pullK ?? 1) : 0; let s = "";
  for (const p of JB.puffs({ ...o, t })) { const x = typeof o.x === "function" ? o.x(p.born) : o.x, y = typeof o.y === "function" ? o.y(p.born) : o.y, dir = (o.dir ?? -15) + (p.dir ?? 0);
    s += JB.cloud({ x, y, dir, u: p.u, size: p.size, seed: p.seed, op: (o.op ?? 1) * (1 - 0.35 * pk * ss(0.35, 0.8, p.u)) });
    if (pk > 0.02) for (let i = 0; i < 16; i++) { const b = 0.28 + 0.4 * hash(p.seed + i * 1.7), v = (p.u - b) / 0.32; if (v <= 0 || v >= 1) continue; const a = dir * D, q = p.size * (0.35 + 0.65 * hash(p.seed + i * 3.1)), z = p.size * 0.5 * (hash(p.seed + i * 4.7) - 0.6), A = [x + Math.cos(a) * q - Math.sin(a) * z, y + Math.sin(a) * q + Math.cos(a) * z - p.size * 0.12]; s += flake(A, o.pull, v * v, p.seed + i, (3 + 4 * hash(i * 2.3)) * pk, 0.32); } }
  return s;
}
// one flake on its curved way from A into H: short tail, smaller toward the end
function flake(A, H, v, sd, r, bend = 0.35) {
  const dx = H[0] - A[0], dy = H[1] - A[1], sg = hash(sd * 1.3) > 0.4 ? 1 : -1, C = [A[0] + dx * 0.45 - dy * bend * sg, A[1] + dy * 0.45 + dx * bend * sg], at = (u) => [(1 - u) ** 2 * A[0] + 2 * u * (1 - u) * C[0] + u * u * H[0], (1 - u) ** 2 * A[1] + 2 * u * (1 - u) * C[1] + u * u * H[1]], z = r * (1 - 0.72 * v) * Math.min(1, v * 9), p = at(v), b = at(Math.max(0, v - 0.05 - 0.05 * v)), m = at(Math.max(0, v - 0.03));
  return z < 0.4 ? "" : F(tube([b, m, p], (s) => z * (0.15 + 0.85 * s)), mix(M.snowL, "#ffffff", 0.55), 0.95);
}
export function inhale(t, o = {}) {
  const { x, y, r = 420, n = 26, k = 1, spread = 150, size = 5, talk = 0, seed = 1 } = o, sd = o.side ?? 90; let s = "";
  for (let i = 0; i < n; i++) { if ((i + 0.5) / n > k) continue; const T = 1.3 + 1.1 * hash(seed + i * 2.9), c = t / T + hash(seed + i * 5.3), u = c - Math.floor(c), j = i * 7.7 + Math.floor(c) * 3.1 + seed, a = (sd + (hash(j) * 2 - 1) * spread) * D, R = r * (0.5 + 0.5 * hash(j + 1)), q = talk * 7 * Math.sin(t * 61 + i * 2); s += flake([x + Math.cos(a) * R, y + Math.sin(a) * R * 0.85], [x + q, y + q * 0.6], u ** 1.7, j, size * (0.6 + 0.8 * hash(j + 2))); }
  return s;
}
export function drop(t, o = {}) {
  const { x, y, r = 7, floor = y + 300, warm = 0 } = o, ev = o.every; let s = t - (o.t0 ?? 0); if (ev) s = ((s % ev) + ev) % ev; if (s < 0) return "";
  const hang = 0.5, fallT = Math.sqrt(2 * Math.max(1, floor - y) / 3200), c = mix(M.iceL, M.paper, warm * 0.6), one = (px, py, z, st) => F(cv([[px, py - z * (1.5 + st)], [px + z * 0.75, py - z * 0.1], [px + z * 0.6, py + z * 0.75], [px, py + z], [px - z * 0.6, py + z * 0.75], [px - z * 0.75, py - z * 0.1]]), c) + S(cv([[px, py - z * (1.5 + st)], [px + z * 0.75, py - z * 0.1], [px + z * 0.6, py + z * 0.75], [px, py + z], [px - z * 0.6, py + z * 0.75], [px - z * 0.75, py - z * 0.1]]), M.ink, Math.max(1.4, z * 0.24)) + F(cv([[px - z * 0.35, py - z * 0.1], [px - z * 0.1, py - z * 0.4], [px, py + z * 0.1], [px - z * 0.2, py + z * 0.4]]), E.white);
  if (s < hang) return one(x, y + r * 0.6 * ss(0, hang, s), r * ss(0, hang, s), 0.4); const f = s - hang; if (f < fallT) return one(x, y + r * 0.6 + 1600 * f * f, r, 0.9);
  const e = (f - fallT) / 0.28; if (e >= 1) return ""; return [-1, -0.4, 0.45, 1].map((q, i) => one(x + q * r * 4 * e, floor - r * 5.5 * (1 - 0.3 * Math.abs(q)) * e * (1.15 - e), r * 0.42 * (1 - e), 0)).join("");
}

// ================================================================ THE DOG
export function dog(t, o = {}) {
  const { x = 330, y = 1560, yaw = 60 } = o, k = (o.k ?? 1) * 7.6, sc = clamp(o.scared ?? 0), hp = clamp(o.happy ?? 1 - sc), bk = clamp(o.bark ?? 0);
  const A = animal("dog", { look: "village", coat: { fur: M.dog, white: M.dogW }, x, y, k, yaw, script: bk > 0.3 ? [{ at: -9, do: "growl" }, { at: Math.floor(t), do: "bark", n: 2 }] : sc > 0.5 ? [{ at: -9, do: "cower" }] : [{ at: -9, do: "wag", dur: 99 }] }), d = A.draw(t);
  return { back: d.svg, front: "", svg: d.svg, at: d.at };
}
