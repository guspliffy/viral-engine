// The rake or the broom (Pesta): THE TWO HOUSES, second half: the painter's kit and every PART (logs, timber, earth, straw, pit, table, bed, sleepers, home things). C1 (Opus 5.6), 24 Dec 2026.
// Scene writers read ONLY the header of legend-pe-house.mjs (it re-exports the parts). Kit = the way of legend-tp-cabin.mjs (branch tailypo-video), recoloured. No random, no clock.
// Inside a part C = the light of the frame: C.L { x, y, r, k, amb }, C.lw ink width, C.soft 0..1 (a room behind a close-up), C.dust 0..1, C.t seconds. part(fn) lets a part stand alone.
import * as PE from "./legend-pe-look.mjs";
import { path, sample, tubePts } from "./folklore/cast/kun-hands.mjs";
import { fire as fireEl, flicker, smoke } from "./folklore/elements/fire.mjs";
import { snow as snowEl } from "./folklore/elements/weather.mjs";
const { M, E, clamp, lerp, mix } = PE;
const D = Math.PI / 180;
// ================================================================ drawing tools
const i0 = (v) => Math.round(v);
const h2 = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 13.7) * 43758.5453; return s - Math.floor(s); };
const J = (a, b = 0) => h2(a, b) * 2 - 1;
const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : String(q).replace(/^(-?)0\./, "$1."); }, r2 = (v) => Math.round(v * 100) / 100;
const pt = (p) => `${f1(p[0])} ${f1(p[1])}`, poly = (P, c = true) => "M" + P.map(pt).join("L") + (c ? "Z" : "");
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const fill = (d, c, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="${c}"${a < 0.995 ? ` opacity="${r2(a)}"` : ""}/>` : "");
const line = (d, c, w, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 0.995 ? ` opacity="${r2(a)}"` : ""}/>` : "");
const rib = (P, Q) => path(P, false) + path([...Q].reverse(), false).replace("M", "L") + "Z";     // a band between two open lines
const qo = (P) => { const N = P.length, g = (v) => Math.round(v); let d = `M${g(P[0][0])} ${g(P[0][1])}`; for (let i = 1; i < N - 1; i++) { const e = i === N - 2 ? P[N - 1] : [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2]; d += `Q${g(P[i][0])} ${g(P[i][1])} ${g(e[0])} ${g(e[1])}`; } return N > 2 ? d : d + `L${g(P[1][0])} ${g(P[1][1])}`; }, qrib = (P, Q) => qo(P) + qo([...Q].reverse()).replace("M", "L") + "Z";     // the light way: whole px, for long lines of a set
const range = (n) => Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => i);
const el = (x, y, rx, ry = rx) => `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z`;
const box = (x0, y0, x1, y1) => `M${f1(x0)} ${f1(y0)}H${f1(x1)}V${f1(y1)}H${f1(x0)}Z`;
const clip = (d, inside) => { if (!inside) return ""; const id = PE.uid("k"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inside}</g>`; };
const wedge = (P, w, c, a = 1) => { const C = P.length > 2 ? sample(P, 3) : [0, 0.25, 0.5, 0.75, 1].map((u) => [lerp(P[0][0], P[1][0], u), lerp(P[0][1], P[1][1], u)]); return fill(poly(tubePts(C, (s) => (w / 2) * Math.max(0.1, Math.sin(Math.PI * clamp(s * 0.92 + 0.04))), { tip: false })), c, a); };  // a line that swells and thins

// ---- the light a frame is painted in: C.L = main light { x, y, r, k }; every material turns with it
let C = null;
const DARKQ = 0.3;
const ctx = (o = {}) => ({ defs: "", g: new Map(), L: { x: 1000, y: 900, r: 1300, k: 1, amb: 0.3, ...(o.L ?? {}) }, lw: o.lw ?? 5, soft: o.soft ?? 0, t: o.t ?? 0 });
const part = (fn) => (...a) => { if (C) return fn(...a); const o = a[a.length - 1] ?? {}; C = ctx({ L: o.light, lw: o.lw, soft: o.soft, t: o.t }); try { const s = fn(...a), d = `<defs>${C.defs}</defs>`; return typeof s === "string" ? d + s : { ...s, svg: d + s.svg }; } finally { C = null; } };
const inkC = () => (C.soft ? mix(E.ink, M.wallD, C.soft * 0.55) : E.ink);
const ink = (d, k = 1) => { const w = C.lw * k; if (w < 3.4) return line(d, inkC(), w); const id = PE.uid("i"), o = f1(w * 0.24); return `<path id="${id}" d="${d}" fill="none" stroke="${inkC()}" stroke-width="${f1(w * 0.86)}" stroke-linejoin="round" stroke-linecap="round"/><use href="#${id}" x="${o}" y="${o}"/>`; };
const defOnce = (key, make) => { if (!C.g.has(key)) { const id = PE.uid("g"); C.g.set(key, id); C.defs += make(id); } return `url(#${C.g.get(key)})`; };
const NAME = { q: 1 };
const light3 = (n) => [M[n], M[n + "L"] ?? mix(M[n], M.lit, 0.4), M[n + "D"] ?? mix(M[n], M.wallD, 0.55)];
const ramp = (n, q) => { const [b, l, d] = typeof n === "string" && n[0] !== "#" ? light3(n) : [n, mix(n, M.lit, 0.35), mix(n, E.vig, 0.45)]; return q < DARKQ ? mix(d, b, 0.15 + (0.85 * q) / DARKQ) : mix(b, l, clamp((q - DARKQ) / (1 - DARKQ))); };
const lum = (x, y) => clamp(C.L.amb + (1 - C.L.amb) * C.L.k * (1 - sm(Math.hypot(x - C.L.x, y - C.L.y) / C.L.r)));
const tone = (n, x, y) => ramp(n, lum(x, y));
const lit = (n, k = 1) => defOnce("l" + n + k, (id) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f1(C.L.x)}" cy="${f1(C.L.y)}" r="${f1(C.L.r)}">${[0, 0.15, 0.3, 0.45, 0.6, 0.8, 1].map((u) => `<stop offset="${u}" stop-color="${ramp(n, clamp(k * (C.L.amb + (1 - C.L.amb) * C.L.k * (1 - sm(u)))))}"/>`).join("")}</radialGradient>`);
const fade = (col, a, x = C.L.x, y = C.L.y, r = C.L.r) => defOnce(["f", col, a, x, y, r].join(), (id) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}">${[0, 0.25, 0.5, 0.75, 1].map((u) => `<stop offset="${u}" stop-color="${col}" stop-opacity="${r2(a * (1 - sm(u)))}"/>`).join("")}</radialGradient>`);
const down = (col, a0, a1, y0, y1) => defOnce(["d", col, a0, a1, y0, y1].join(), (id) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${f1(y0)}" y2="${f1(y1)}"><stop offset="0" stop-color="${col}" stop-opacity="${a0}"/><stop offset="1" stop-color="${col}" stop-opacity="${a1}"/></linearGradient>`);
const side = (col, a0, a1, x0, x1) => defOnce(["s", col, a0, a1, x0, x1].join(), (id) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" y1="0" y2="0" x1="${f1(x0)}" x2="${f1(x1)}"><stop offset="0" stop-color="${col}" stop-opacity="${a0}"/><stop offset="1" stop-color="${col}" stop-opacity="${a1}"/></linearGradient>`);
const dark = (n = "wall") => mix(M[n + "D"], E.ink, 0.35);
const on = (x0, y0, x1, y1) => x1 > -70 && x0 < 1150 && y1 > -70 && y0 < 1990;

// ================================================================ wood
// grain along a direction inside a band: P(u, v) maps 0..1; n strokes; returns path data
const grainD = (P, n, seed, len = 0.2) => { let d = ""; for (let i = 0; i < n; i++) { const u = h2(seed, i) * (1 - len * 0.6), v = 0.12 + 0.78 * h2(seed + 3, i), L = len * (0.4 + h2(seed + 5, i)), a = P(u, v), b = P(Math.min(1, u + L * 0.5), v + 0.05 * J(seed, i + 9)), c = P(Math.min(1, u + L), v + 0.02 * J(seed, i + 19)), m = P(Math.min(1, u + L * 0.25), v + 0.06 * J(seed, i + 29)); if (!on(Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[0], c[0]), Math.max(a[1], c[1]))) continue; d += `M${pt(a)}Q${pt(m)} ${pt(b)}T${pt(c)}`; } return d; };
const knot = (x, y, r, a, dc, op = 0.8) => { const c = Math.cos(a), s = Math.sin(a), Q = (px, py) => pt([x + px * r * c - py * r * s, y + px * r * s + py * r * c]); return line(`M${Q(-3.4, 0.1)}Q${Q(-1.2, -0.25)} ${Q(-0.9, -0.75)}Q${Q(0.1, -1.5)} ${Q(1, -0.7)}Q${Q(1.5, -0.2)} ${Q(3.8, -0.15)}M${Q(-3, 0.45)}Q${Q(-1.3, 0.4)} ${Q(-0.8, 0.85)}Q${Q(0.2, 1.4)} ${Q(1.1, 0.8)}Q${Q(1.7, 0.3)} ${Q(3.2, 0.35)}`, dc, Math.max(1.4, C.lw * 0.32), op * 0.8) + line(`M${Q(-0.85, 0)}Q${Q(-0.6, -0.8)} ${Q(0.15, -0.75)}Q${Q(0.95, -0.6)} ${Q(0.85, 0.1)}Q${Q(0.6, 0.85)} ${Q(-0.1, 0.7)}Q${Q(-0.8, 0.6)} ${Q(-0.85, 0)}`, dc, Math.max(1.3, C.lw * 0.3), op) + fill(`M${Q(-0.42, 0)}Q${Q(-0.1, -0.5)} ${Q(0.4, -0.05)}Q${Q(0.1, 0.45)} ${Q(-0.42, 0)}Z`, dc, op); };
// a wall of round logs in any four-cornered face q = [tl, tr, br, bl]
function logsRaw(q, o = {}) {
  const { n: N = 8, seed = 1, name = "wall", ends = "" } = o, [tl, tr, br, bl] = q, W = Math.hypot(tr[0] - tl[0], tr[1] - tl[1]), hh = (bl[1] - tl[1] + br[1] - tr[1]) / 2 / N, nu = Math.max(3, Math.round(W / (hh * 2.4))), dk = dark(name), lwk = C.lw;
  const at = (u, v) => [lerp(lerp(tl[0], tr[0], u), lerp(bl[0], br[0], u), v), lerp(lerp(tl[1], tr[1], u), lerp(bl[1], br[1], u), v)];
  const Ed = (i, off, amp = 0.045, s2 = 0) => range(nu + 1).map((j) => { const p = at(j / nu, (i + off) / N); return [p[0], p[1] + hh * amp * J(seed + i * 7.3 + s2, j)]; });
  let body = "", shade = "", top = "", chink = "", inks = "", gr = "", kn = "", moss = "", tones = ["", ""], crack = "";
  for (let i = 0; i < N; i++) {
    const a = Ed(i, 0), b = Ed(i + 1, 0), ya = Math.min(a[0][1], a[nu][1]), yb = Math.max(b[0][1], b[nu][1]); if (!on(-60, ya, 1140, yb)) continue;
    const tv = h2(seed, i + 40); if (tv < 0.3) tones[0] += qrib(a, b); else if (tv > 0.75) tones[1] += qrib(a, b);
    shade += qrib(Ed(i, 0.64, 0.05, 3), b); top += qrib(Ed(i, 0.13, 0.03, 5), Ed(i, 0.3, 0.05, 6));
    chink += qrib(Ed(i + 1, -0.075, 0.03, 8), Ed(i + 1, 0.05, 0.02, 9)); inks += qo(Ed(i + 1, -0.075, 0.03, 8));
    inks += qo(Ed(i + 1, 0.05, 0.02, 9));
    const G = Math.round((W / hh) * (o.grain ?? 0.78) * (1 - 0.5 * C.soft)); gr += grainD((u, v) => at(u, (i + v) / N), G, seed + i * 3.1, Math.min(0.5, (2.6 * hh) / W));
    const K = (W / hh) * 0.13; for (let j = 0; j < Math.ceil(K); j++) if (h2(seed + i, j + 60) < K / Math.ceil(K)) { const p = at((j + 0.15 + 0.7 * h2(seed + i * 1.7, j + 70)) / Math.ceil(K), (i + 0.36 + 0.24 * h2(seed + i, j + 80)) / N); if (on(p[0], p[1], p[0], p[1])) kn += knot(p[0], p[1], hh * (0.13 + 0.09 * h2(i + seed, j)), J(i, j) * 0.1, dk); }
    if (h2(seed + 9, i) < 0.6) { const u = 0.08 + 0.7 * h2(seed + 8, i), p = at(u, (i + 0.45) / N); crack += poly([p, [p[0] + hh * 0.9, p[1] + hh * 0.03 * J(i)], [p[0] + hh * 1.9, p[1] - hh * 0.05], [p[0] + hh * 0.9, p[1] + hh * 0.09]]); }
    for (let j = 0; j < nu * 1.6; j++) if (h2(seed + i * 5, j + 90) < 0.3) { const p = at((j + 0.5) / nu / 1.6, (i + 1 - 0.01) / N), w = hh * (0.09 + 0.14 * h2(j, i)); if (on(p[0], p[1], p[0], p[1])) moss += blob([[p[0] - w, p[1] + hh * 0.03], [p[0] - w * 0.4, p[1] - hh * 0.075], [p[0] + w * 0.3, p[1] - hh * 0.05], [p[0] + w, p[1] + hh * 0.02], [p[0], p[1] + hh * 0.07]]); }
  }
  const face = poly([tl, tr, br, bl]);
  body = fill(face, lit(name)) + fill(tones[0], dk, 0.2) + fill(tones[1], M[name + "L"], 0.13) + fill(shade, dk, 0.38) + fill(top, fade(M[name + "L"], 0.62));
  body += line(gr, dk, Math.max(1.4, lwk * 0.3), 0.55 - 0.25 * C.soft) + kn + fill(crack, dk, 0.75) + fill(chink, tone(mix(M.chink, dk, 0.42), (tl[0] + tr[0]) / 2, (tl[1] + bl[1]) / 2)) + fill(moss, mix(M.q4, M.chink, 0.45), 0.75) + line(inks, inkC(), Math.max(1.8, lwk * 0.52));
  if (ends) body += cornerRaw(ends === "r" ? tr[0] : tl[0], tl[1], bl[1], hh, seed);
  return body;
}
// where two walls meet: the cut ends lie over each other in turns
const cornerRaw = (x, y0, y1, hh) => { const N = Math.round((y1 - y0) / hh), P = [], sh = []; for (let i = 0; i < N; i++) { const a = y0 + i * hh, d = (i % 2 ? 1 : -1) * hh * 0.1; if (a > 1990 || a + hh < -70) continue; P.push([x + d * 0.3, a + hh * 0.02], [x + d, a + hh * 0.3], [x + d, a + hh * 0.72], [x + d * 0.3, a + hh * 0.95]); sh.push(poly([[x + d, a + hh * 0.08], [x + d + hh * 0.34 * Math.sign(d), a + hh * 0.2], [x + d + hh * 0.3 * Math.sign(d), a + hh * 0.85], [x + d, a + hh * 0.92]])); } return P.length ? fill(box(x - hh * 0.32, y0, x + hh * 0.32, y1), E.ink, 0.2) + fill(sh.join(""), E.ink, 0.22) + line(poly(P.map((p) => p.map(i0)), false), inkC(), C.lw * 0.85) : ""; };
// a squared timber between two points (posts, frames, rails, lintels): w thick
function timber(a, b, w, o = {}) {
  const { name = "beam", seed = 1, k = 0.8, cut = "", col } = o, an = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -Math.sin(an) * w / 2, ny = Math.cos(an) * w / 2, N = Math.max(2, Math.round(L / (w * 2.2)));
  const e = (s, i) => { const u = i / N, j = i === 0 || i === N ? 0 : J(seed * 3 + s, i) * w * 0.035; return [lerp(a[0], b[0], u) + nx * s + Math.cos(an + 1.57) * j, lerp(a[1], b[1], u) + ny * s + Math.sin(an + 1.57) * j, i === 0 || i === N ? 1 : 0]; };
  const T = range(N + 1).map((i) => e(-1, i)), B = range(N + 1).map((i) => e(1, i)), d = rib(T, B), M2 = range(N + 1).map((i) => { const p = e(-1, i), q = e(1, i), v = 0.6 + 0.06 * J(seed, i); return [lerp(p[0], q[0], v), lerp(p[1], q[1], v)]; }), H = range(N + 1).map((i) => { const p = e(-1, i), q = e(1, i), v = 0.14 + 0.04 * J(seed + 2, i); return [lerp(p[0], q[0], v), lerp(p[1], q[1], v)]; });
  const P = (u, v) => [lerp(a[0], b[0], u) + nx * (v * 2 - 1), lerp(a[1], b[1], u) + ny * (v * 2 - 1)], dk = dark("beam");
  let s = fill(d, col ?? lit(name)) + fill(rib(M2, B), dk, 0.34) + fill(rib(T, H), M[name + "L"] ?? M.beamL, 0.3 * lum((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) + line(grainD(P, Math.min(16, Math.round((L / w) * 1.6)), seed * 1.9, Math.min(0.6, (3 * w) / L)), dk, Math.max(1.3, C.lw * 0.3), 0.55);
  if (L > w * 4 && o.knots !== 0) { const p = P(0.2 + 0.6 * h2(seed, 4), 0.45); s += knot(p[0], p[1], w * 0.17, an, dk); }
  return s + ink(d, k);
}

// ================================================================ floor, roof
// boards that run to the vanishing point (vx, hz); w = board width at y1
function boardsRaw({ y0, y1 = 1980, hz, vx = 540, w = 170, seed = 3, x0 = -60, x1 = 1140, dust = 1, name = "floor", sh = 0 }) {
  const X = (i, y) => vx + ((i * w - sh) * (y - hz)) / (y1 - hz), dk = dark("floor"), face = box(x0, y0, x1, y1), a = Math.floor(((x0 - vx) / w) * Math.max(1, (y1 - hz) / (y0 - hz)) + sh / w), b = Math.ceil(((x1 - vx) / w) * Math.max(1, (y1 - hz) / (y0 - hz)) + sh / w);
  let t0 = "", t1 = "", seams = "", gr = "", butt = "", nails = ["", ""], kn = "", worn = "";
  const Z = (v) => hz + (y0 - hz) / (1 - v * (1 - (y0 - hz) / (y1 - hz)));          // v 0..1 from the wall to the front, in equal steps on the floor
  for (let i = a; i <= b; i++) {
    const vis = (y) => X(i + 1, y) > x0 - 5 && X(i, y) < x1 + 5; if (!vis(y0) && !vis(y1) && !vis((y0 + y1) / 2)) continue;
    const cell = poly([[X(i, y0), y0], [X(i + 1, y0), y0], [X(i + 1, y1), y1], [X(i, y1), y1]]), q = h2(seed, i); if (q < 0.34) t0 += cell; else if (q > 0.74) t1 += cell;
    seams += poly([[X(i, y0) - 0.8, y0], [X(i, y0) + 0.8, y0], [X(i, y1) + C.lw * 0.5, y1], [X(i, y1) - C.lw * 0.5, y1]]);
    const P = (u, v) => { const y = Z(u); return [X(i + v, y), y]; }; gr += grainD(P, 4 - 2 * C.soft, seed + i * 2.3, 0.34);
    for (const m of [0, 1]) { const y = Z(0.12 + 0.42 * m + 0.34 * h2(seed + i, m + 3)), g = (y - hz) / (y1 - hz); if (y > y1 - 4) continue; butt += `M${pt([X(i, y), y])}L${pt([X(i + 1, y), y + 1])}`; for (const [dx, dy] of [[0.2, -1], [0.8, -1], [0.22, 1], [0.78, 1]]) { const ny = y + dy * 15 * g + dy * 2; if (g > 0.25) { const q = g > 0.6 ? 1 : 0; nails[q] += `M${i0(X(i + dx, ny))} ${i0(ny)}h${q ? 3 : 1}`; } } }
    if (h2(seed + 4, i) < 0.4) { const y = Z(0.25 + 0.6 * h2(seed + 6, i)), g = (y - hz) / (y1 - hz), x = X(i + 0.5, y); if (on(x, y, x, y)) { const r = w * g * 0.16; kn += line(el(x, y, r, r * 0.9) + el(x, y, r * 0.5, r * 0.45), dk, Math.max(1.2, C.lw * 0.3), 0.7) + fill(el(x, y, r * 0.25, r * 0.2), dk); } }
    if (h2(seed + 8, i) < 0.5) worn += poly([[X(i + 0.25, Z(0.3)), Z(0.3)], [X(i + 0.7, Z(0.38)), Z(0.38)], [X(i + 0.62, Z(0.8)), Z(0.8)], [X(i + 0.3, Z(0.7)), Z(0.7)]]);
  }
  let du = ""; if (dust) for (let i = 0; i < 26; i++) { const y = Z(h2(seed, i + 200)), x = lerp(x0, x1, h2(seed, i + 230)), g = (y - hz) / (y1 - hz); du += `M${pt([x, y])}l${f1(9 * g * J(i, 2) + 3)} ${f1(3 * g * J(i, 4))}`; }
  return clip(face, fill(face, lit(name)) + fill(t0, dk, 0.24) + fill(t1, M.floorL, 0.14) + fill(worn, M.floorL, 0.13) + line(gr, dk, Math.max(1.3, C.lw * 0.3), 0.5) + kn + line(butt, inkC(), C.lw * 0.4) + fill(seams, inkC()) + line(nails[0], inkC(), 3, 0.9) + line(nails[1], inkC(), 5.5, 0.9) + line(du, M.chink, 2.4, 0.4) + `<rect x="${x0}" y="${f1(y0)}" width="${x1 - x0}" height="${f1(Math.min(120, (y1 - y0) * 0.16))}" fill="${down(E.ink, 0.42, 0, y0, y0 + Math.min(120, (y1 - y0) * 0.16))}"/>`);
}
// ceiling boards from the wall's top edge y up out of the picture, roof beams that come toward us
function roofRaw({ y, vx = 540, hz = 620, beams = [], w = 74, hb = 60, seed = 5, tie = null }) {
  const dk = dark("beam"); let s = fill(box(-60, -60, 1140, y), lit("beam", 0.85)), L = "", t = "", yy = y, i = 0; while (yy > -60) { const n = yy - (y - (y * 1.0)) * 0 - 20 * Math.pow(1.38, i); t += i % 2 ? box(-60, n, 1140, yy) : ""; L += `M-60 ${f1(yy)}Q540 ${f1(yy + 4 * J(seed, i))} 1140 ${f1(yy)}`; yy = n; i++; }
  s += fill(t, dk, 0.22) + line(grainD((u, v) => [lerp(-60, 1140, u), v * y], Math.round(y / 9), seed, 0.22), dk, Math.max(1.3, C.lw * 0.28), 0.5) + line(L, inkC(), C.lw * 0.5) + fill(box(-60, y - 16, 1140, y + 22), down(E.ink, 0, 0.5, y - 16, y + 22));
  beams.forEach((x, j) => {
    const z = (hz + 70) / Math.max(40, hz - y - hb), S = (px, py) => [vx + (px - vx) * z, hz + (py - hz) * z], dir = x < vx ? 1 : -1, a = [x - w / 2, y + hb], b = [x + w / 2, y + hb], xs = x + (dir * w) / 2, up = [xs, y - 4], bot = poly([a, b, S(...b), S(...a)]), sd = poly([up, [xs, y + hb], S(xs, y + hb), S(...up)]), G = (P0, P1) => grainD((u, v) => { const A = [lerp(P0[0], P1[0], v), lerp(P0[1], P1[1], v)], B = S(...A); return [lerp(A[0], B[0], u), lerp(A[1], B[1], u)]; }, 6, seed + j * 4 + P0[1], 0.5), end = poly([[x - w / 2, y + hb], [x + w / 2, y + hb], [x + w / 2, y + 4], [x - w / 2, y + 4]]);
    s += fill(sd, mix(tone("beam", x, y), dk, 0.35)) + fill(bot, tone("beam", x, y + 40)) + fill(poly([a, [lerp(a[0], b[0], 0.2), a[1]], S(lerp(a[0], b[0], 0.2), a[1]), S(...a)]), M.beamL, 0.35 * lum(x, y)) + line(G(a, b) + G(up, [xs, y + hb]), dk, Math.max(1.3, C.lw * 0.3), 0.6) + ink(sd, 0.7) + ink(bot, 0.9); void end;
  });
  if (tie) s += timber([-70, tie.y0 ?? tie.y], [1150, tie.y1 ?? tie.y], tie.w, { seed: 11, k: 1 });
  return s;
}

// ================================================================ outside: blue night, black firs, snow that falls
const fir = (x, y, h, seed) => { const L = [[x, y - h, 1]], R = [], T = 5; for (let i = 1; i <= T; i++) { const v = i / T, w = h * 0.26 * v * (0.85 + 0.3 * h2(seed, i)), yy = y - h + h * v * 0.95; R.push([x + w, yy + h * 0.02 * J(seed, i)], [x + w * 0.45, yy - h * 0.035]); L.push([x - w, yy + h * 0.02 * J(seed, i + 7)], [x - w * 0.45, yy - h * 0.035]); } R.pop(); L.pop(); return poly([L[0], ...R, ...L.slice(1).reverse()]); };
function outside(b, o = {}) {
  const [x0, y0, x1, y1] = b, w = x1 - x0, h = y1 - y0, yh = o.yh ?? y1 - h * 0.36, sd = o.seed ?? 2, gold = PE.moodNow()[0] === "gold", s = o.s ?? w / 0.95;
  const g = defOnce(["sky", yh, y0].join(), (id) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${f1(y0)}" y2="${f1(yh)}"><stop offset="0" stop-color="${M.night}"/><stop offset="1" stop-color="${M.night2}"/></linearGradient>`);
  let far = "", near = "", snowT = ""; const nf = Math.max(4, Math.round(w / (s * 0.17))); for (let i = 0; i <= nf; i++) far += fir(x0 + ((i + 0.5 * J(sd, i)) * w) / nf, yh + 6, h * (0.2 + 0.1 * h2(sd, i + 4)), sd + i);
  const nn = Math.max(2, Math.round(w / (s * 0.42))); for (let i = 0; i <= nn; i++) { const x = x0 + ((i + 0.4 * J(sd + 5, i)) * w) / nn, H = h * (0.34 + 0.2 * h2(sd + 5, i + 4)); if (Math.abs(x - (x0 + w * 0.55)) < w * 0.16 && !o.dense) continue; near += fir(x, yh + h * 0.035, H, sd + 30 + i); snowT += line(`M${pt([x - H * 0.1, yh - H * 0.42])}q${f1(H * 0.1)} ${f1(-H * 0.06)} ${f1(H * 0.17)} ${f1(H * 0.01)}M${pt([x - H * 0.15, yh - H * 0.2])}q${f1(H * 0.12)} ${f1(-H * 0.06)} ${f1(H * 0.24)} ${f1(H * 0.02)}`, M.snowD, H * 0.03, 0.8); }
  const G = [[x0 - 9, yh + h * 0.02], [x0 + w * 0.25, yh - h * 0.012], [x0 + w * 0.6, yh + h * 0.022], [x1 + 9, yh - h * 0.006]], B = [[x0 - 9, y1 + 9], [x1 + 9, y1 + 9]], D1 = [[x0 - 9, yh + h * 0.13], [x0 + w * 0.3, yh + h * 0.085], [x0 + w * 0.7, yh + h * 0.15], [x1 + 9, yh + h * 0.11]], D2 = [[x0 - 9, yh + h * 0.2], [x0 + w * 0.4, yh + h * 0.23], [x1 + 9, yh + h * 0.17]];
  let v = fill(box(x0 - 4, y0 - 4, x1 + 4, y1 + 4), g) + (gold ? fill(box(x0, y0, x1, y1), fade(E.flameL, 0.95, x0 + w * 0.62, yh - h * 0.16, h * 0.55)) + fill(el(x0 + w * 0.62, yh - h * 0.17, s * 0.13), E.glint) : "") + fill(far, M.trees, 0.85) + fill(near, M.treesD) + snowT;
  v += fill(rib(G, B), M.snow) + fill(rib(D1, B), M.snowD, 0.42) + fill(rib(D2, B), M.snowL, 0.55) + line(path(G, false), M.snowL, Math.max(2, h * 0.007), 0.8);
  if (o.porch !== 0) {                 // the porch: boards deep in snow, one post with a cap of snow
    const py = y1 - h * 0.075, P = [[x0 - 9, py], [x0 + w * 0.3, py - h * 0.012], [x0 + w * 0.66, py + h * 0.006], [x1 + 9, py - h * 0.008]]; v += fill(rib(P, B), M.snowL) + fill(rib(P.map(([a, c]) => [a, c + h * 0.026]), B), M.snow) + line(path(P, false), M.snowD, Math.max(2, C.lw * 0.5), 0.8);
    if (o.post) { const pw = s * 0.11, c = mix(M.doorD, M.night, 0.4), px = o.post; v += fill(box(px - pw / 2, y0 - 9, px + pw / 2, py + h * 0.01), c) + fill(box(px - pw / 2, y0 - 9, px - pw * 0.22, py), M.cold, 0.5) + line(`M${f1(px + pw * 0.1)} ${f1(y0)}V${f1(py - h * 0.3)}M${f1(px + pw * 0.28)} ${f1(y0 + h * 0.3)}V${f1(py)}`, E.ink, 2.4, 0.6) + ink(box(px - pw / 2, y0 - 20, px + pw / 2, py + h * 0.01), 0.7) + fill(path([[px - pw, py + h * 0.02], [px - pw * 0.6, py - h * 0.022], [px + pw * 0.4, py - h * 0.028], [px + pw * 1.1, py + h * 0.02]]), M.snowL); }
  }
  if (o.snow !== 0) v += snowEl(C.t, { box: [x0, y0, x1, y1], power: o.snow ?? 0.62, dens: o.dens ?? 1, seed: sd, wind: 0.06, scene: { dark: M.night, light: M.snowL, mid: M.night2, lamps: [] } });
  return v;
}

