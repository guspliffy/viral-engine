// Tailypo: THE CABIN, one room, seven lights. C1 (Opus 5.6), 23 Dec 2026. Numbers = legend-tp-plan.mjs, colours = legend-tp-look.mjs, truth = key-I1 / key-I9 / key-I8.
// ============================== USAGE ==============================
//   import * as CB from "./legend-tp-cabin.mjs";
//   per frame: TP.resetIds(); TP.mood("fire") FIRST; const R = CB.set("BED", { t });      t in seconds: fire, snow, smoke, dust move by themselves
//   DRAW ORDER, every view:   R.back -> what stands BEHIND mid (creature in BED) -> R.mid -> people / creature / dogs / props -> R.front -> what lies ON it (its arm, the tail, hands) -> R.light -> TP.grade() TP.vignette() TP.grain()
//     back   room: walls, roof, door, window, hearth, floor, gap; RISE GAP-views: the whole bed too        mid   headboard, pillow, mattress (BED TWO ADA OW ABOVE UNDER) | the door LEAF (LOOKBACK PADOOR: it shuts over the dog)
//     front  turned-back sheet + quilt over the body (BED TWO ADA OW ABOVE UNDER) | footboard (RISE FOOTEND) | the bed's near side (ELBOWS HOLD WOOL)       light  glow, cold, dark corners, sun, dust. "" when a view has none
//   camera: wrap everything except grade / vignette / grain in one <g transform="${PL.cam(...)}">. Painted 60 px past every edge.
//   st, all optional (defaults = PL.STATE of the view's shot; a view used in another shot: shot: 26 sets the defaults of that shot; easing is YOURS):
//     t, shot | fire 0..1 (also keys [[s, v], ...]) | door 0..1 leaf open | crack px (slit of a shut door) | drift 0..1 snow up the window | wood 8 5 2 0 logs left | collars 0..3 on the nails (small ones, only in wides; NAILS: hang C2's on at.nails)
//     bulge [[x, y, rx, ry, h], ...] what lies under the quilt (BED ADA OW TWO ABOVE UNDER PINCH; screen px, h = how high; [] = flat)      dent [x, y] the head on the pillow      lift 0..1 UNDER: quilt raised to her hands (default 1)
//     drawer: the creature comes out of the gap: clip it with <clipPath><path d="${R.at.gapClip}"/></clipPath>, so the near lip of the boards covers it           pan 0..2000 POINT: only what is on the picture is drawn; translate the group by -pan yourself
//   R.at (screen px): fire {x, y} hearth light | cold {x, y} door or window light | nails [[x, y] x3] | door { hole (path), x0, x1, y0, y1, edge [x, y] free edge of the leaf at hand height, latch } | window { x, y, hole }
//        gap { x, y, w, h, hole (path) }, gapClip | headboard { y, x0, x1 } | pillow | fold y | quilt(u, v) -> [x, y] on the cloth (u 0..1 left to right, v 0..1 from the fold down) | floor(x, z) | footboard { y } | light = fire's k 0..1 now (body light, rims)
//   R.rim = { fire: -1 | 1 | 0, cold: -1 | 1 | 0 } on which screen side each light stands (people's and creature's rims)
//   Single parts (they carry their own defs; x, y, k = px per metre): logs(rect, o) boards(o) roof(o) window(o) door(o) hearth(o) gap(o) quilt(o) pillow(o) headboard(o) herbs lamp rack drawing pan firewood shelf
// THE ROOM in metres (WALLS): every view draws the SAME walls at its own px per metre (s): BACK door 0-0.95, nails 1.12-1.47, Ada's drawing below them, window 1.65-2.45, herbs. RIGHT the hearth, mantel, firewood, pan of snow, lamp. FRONT (seen from the headboard) empty rifle rack, shelf, coats, snowshoes.
// OUT OF LOVE: Ada's charcoal drawing on a log (she, Pa, three dogs), a carved wooden dog and her blue cup on the mantel, the lamp has no oil, the rifle rack is empty, the firewood gets less every night, snow melts in the pan.
// No random, no clock. Proof: storyboards/series/legend/tailypo/proof/cabin.mjs
import * as TP from "./legend-tp-look.mjs";
import * as PL from "./legend-tp-plan.mjs";
import { path, sample, tubePts } from "./folklore/cast/kun-hands.mjs";
import { fire as fireEl, flicker, smoke } from "./folklore/elements/fire.mjs";
import { snow as snowEl } from "./folklore/elements/weather.mjs";
import { at as keyed } from "./folklore/elements/core.mjs";
import { motes } from "./folklore/finish.mjs";
const { M, E, clamp, lerp, mix } = TP;
const D = Math.PI / 180;

// ================================================================ drawing tools
const h2 = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 13.7) * 43758.5453; return s - Math.floor(s); };
const J = (a, b = 0) => h2(a, b) * 2 - 1;
const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : String(q).replace(/^(-?)0\./, "$1."); }, r2 = (v) => Math.round(v * 100) / 100;
const pt = (p) => `${f1(p[0])} ${f1(p[1])}`, poly = (P, c = true) => "M" + P.map(pt).join("L") + (c ? "Z" : "");
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const fill = (d, c, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="${c}"${a < 0.995 ? ` opacity="${r2(a)}"` : ""}/>` : "");
const line = (d, c, w, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 0.995 ? ` opacity="${r2(a)}"` : ""}/>` : "");
const rib = (P, Q) => path(P, false) + path([...Q].reverse(), false).replace("M", "L") + "Z";     // a band between two open lines
const range = (n) => Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => i);
const el = (x, y, rx, ry = rx) => `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z`;
const box = (x0, y0, x1, y1) => `M${f1(x0)} ${f1(y0)}H${f1(x1)}V${f1(y1)}H${f1(x0)}Z`;
const clip = (d, inside) => { if (!inside) return ""; const id = TP.uid("k"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inside}</g>`; };
const wedge = (P, w, c, a = 1) => { const C = P.length > 2 ? sample(P, 3) : [0, 0.25, 0.5, 0.75, 1].map((u) => [lerp(P[0][0], P[1][0], u), lerp(P[0][1], P[1][1], u)]); return fill(poly(tubePts(C, (s) => (w / 2) * Math.max(0.1, Math.sin(Math.PI * clamp(s * 0.92 + 0.04))), { tip: false })), c, a); };  // a line that swells and thins

// ---- the light a frame is painted in: C.L = main light { x, y, r, k }; every material turns with it
let C = null;
const DARKQ = 0.3;
const ctx = (o = {}) => ({ defs: "", g: new Map(), L: { x: 1000, y: 900, r: 1300, k: 1, amb: 0.3, ...(o.L ?? {}) }, lw: o.lw ?? 5, soft: o.soft ?? 0, t: o.t ?? 0 });
const part = (fn) => (...a) => { if (C) return fn(...a); const o = a[a.length - 1] ?? {}; C = ctx({ L: o.light, lw: o.lw, soft: o.soft, t: o.t }); try { const s = fn(...a), d = `<defs>${C.defs}</defs>`; return typeof s === "string" ? d + s : { ...s, svg: d + s.svg }; } finally { C = null; } };
const inkC = () => (C.soft ? mix(E.ink, M.wallD, C.soft * 0.55) : E.ink);
const ink = (d, k = 1) => { const w = C.lw * k; if (w < 3.4) return line(d, inkC(), w); const id = TP.uid("i"), o = f1(w * 0.24); return `<path id="${id}" d="${d}" fill="none" stroke="${inkC()}" stroke-width="${f1(w * 0.86)}" stroke-linejoin="round" stroke-linecap="round"/><use href="#${id}" x="${o}" y="${o}"/>`; };
const defOnce = (key, make) => { if (!C.g.has(key)) { const id = TP.uid("g"); C.g.set(key, id); C.defs += make(id); } return `url(#${C.g.get(key)})`; };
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
const grainD = (P, n, seed, len = 0.2) => { let d = ""; for (let i = 0; i < n; i++) { const u = h2(seed, i) * (1 - len * 0.6), v = 0.12 + 0.78 * h2(seed + 3, i), L = len * (0.4 + h2(seed + 5, i)), a = P(u, v), b = P(Math.min(1, u + L * 0.5), v + 0.05 * J(seed, i + 9)), c = P(Math.min(1, u + L), v + 0.02 * J(seed, i + 19)), m = P(Math.min(1, u + L * 0.25), v + 0.06 * J(seed, i + 29)); d += `M${pt(a)}Q${pt(m)} ${pt(b)}T${pt(c)}`; } return d; };
const knot = (x, y, r, a, dc, op = 0.8) => { const c = Math.cos(a), s = Math.sin(a), Q = (px, py) => pt([x + px * r * c - py * r * s, y + px * r * s + py * r * c]); return line(`M${Q(-3.4, 0.1)}Q${Q(-1.2, -0.25)} ${Q(-0.9, -0.75)}Q${Q(0.1, -1.5)} ${Q(1, -0.7)}Q${Q(1.5, -0.2)} ${Q(3.8, -0.15)}M${Q(-3, 0.45)}Q${Q(-1.3, 0.4)} ${Q(-0.8, 0.85)}Q${Q(0.2, 1.4)} ${Q(1.1, 0.8)}Q${Q(1.7, 0.3)} ${Q(3.2, 0.35)}`, dc, Math.max(1.4, C.lw * 0.32), op * 0.8) + line(`M${Q(-0.85, 0)}Q${Q(-0.6, -0.8)} ${Q(0.15, -0.75)}Q${Q(0.95, -0.6)} ${Q(0.85, 0.1)}Q${Q(0.6, 0.85)} ${Q(-0.1, 0.7)}Q${Q(-0.8, 0.6)} ${Q(-0.85, 0)}`, dc, Math.max(1.3, C.lw * 0.3), op) + fill(`M${Q(-0.42, 0)}Q${Q(-0.1, -0.5)} ${Q(0.4, -0.05)}Q${Q(0.1, 0.45)} ${Q(-0.42, 0)}Z`, dc, op); };
// a wall of round logs in any four-cornered face q = [tl, tr, br, bl]
function logsRaw(q, o = {}) {
  const { n: N = 8, seed = 1, name = "wall", ends = "" } = o, [tl, tr, br, bl] = q, W = Math.hypot(tr[0] - tl[0], tr[1] - tl[1]), hh = (bl[1] - tl[1] + br[1] - tr[1]) / 2 / N, nu = Math.max(3, Math.round(W / (hh * 2.4))), dk = dark(name), lwk = C.lw;
  const at = (u, v) => [lerp(lerp(tl[0], tr[0], u), lerp(bl[0], br[0], u), v), lerp(lerp(tl[1], tr[1], u), lerp(bl[1], br[1], u), v)];
  const Ed = (i, off, amp = 0.045, s2 = 0) => range(nu + 1).map((j) => { const p = at(j / nu, (i + off) / N); return [p[0], p[1] + hh * amp * J(seed + i * 7.3 + s2, j)]; });
  let body = "", shade = "", top = "", chink = "", inks = "", gr = "", kn = "", moss = "", tones = ["", ""], crack = "";
  for (let i = 0; i < N; i++) {
    const a = Ed(i, 0), b = Ed(i + 1, 0), ya = Math.min(a[0][1], a[nu][1]), yb = Math.max(b[0][1], b[nu][1]); if (!on(-60, ya, 1140, yb)) continue;
    const tv = h2(seed, i + 40); if (tv < 0.3) tones[0] += rib(a, b); else if (tv > 0.75) tones[1] += rib(a, b);
    shade += rib(Ed(i, 0.64, 0.05, 3), b); top += rib(Ed(i, 0.13, 0.03, 5), Ed(i, 0.3, 0.05, 6));
    chink += rib(Ed(i + 1, -0.075, 0.03, 8), Ed(i + 1, 0.05, 0.02, 9)); inks += path(Ed(i + 1, -0.075, 0.03, 8), false);
    inks += path(Ed(i + 1, 0.05, 0.02, 9), false);
    const G = Math.round((W / hh) * (o.grain ?? 0.95) * (1 - 0.5 * C.soft)); gr += grainD((u, v) => at(u, (i + v) / N), G, seed + i * 3.1, Math.min(0.5, (2.6 * hh) / W));
    const K = (W / hh) * 0.13; for (let j = 0; j < Math.ceil(K); j++) if (h2(seed + i, j + 60) < K / Math.ceil(K)) { const p = at((j + 0.15 + 0.7 * h2(seed + i * 1.7, j + 70)) / Math.ceil(K), (i + 0.36 + 0.24 * h2(seed + i, j + 80)) / N); if (on(p[0], p[1], p[0], p[1])) kn += knot(p[0], p[1], hh * (0.13 + 0.09 * h2(i + seed, j)), J(i, j) * 0.1, dk); }
    if (h2(seed + 9, i) < 0.6) { const u = 0.08 + 0.7 * h2(seed + 8, i), p = at(u, (i + 0.45) / N); crack += poly([p, [p[0] + hh * 0.9, p[1] + hh * 0.03 * J(i)], [p[0] + hh * 1.9, p[1] - hh * 0.05], [p[0] + hh * 0.9, p[1] + hh * 0.09]]); }
    for (let j = 0; j < nu * 1.6; j++) if (h2(seed + i * 5, j + 90) < 0.4) { const p = at((j + 0.5) / nu / 1.6, (i + 1 - 0.01) / N), w = hh * (0.09 + 0.14 * h2(j, i)); moss += path([[p[0] - w, p[1] + hh * 0.03], [p[0] - w * 0.4, p[1] - hh * 0.075], [p[0] + w * 0.3, p[1] - hh * 0.05], [p[0] + w, p[1] + hh * 0.02], [p[0], p[1] + hh * 0.07]]); }
  }
  const face = poly([tl, tr, br, bl]);
  body = fill(face, lit(name)) + fill(tones[0], dk, 0.2) + fill(tones[1], M[name + "L"], 0.13) + fill(shade, dk, 0.38) + fill(top, fade(M[name + "L"], 0.62));
  body += line(gr, dk, Math.max(1.4, lwk * 0.3), 0.55 - 0.25 * C.soft) + kn + fill(crack, dk, 0.75) + fill(chink, tone(mix(M.chink, dk, 0.42), (tl[0] + tr[0]) / 2, (tl[1] + bl[1]) / 2)) + fill(moss, mix(M.q4, M.chink, 0.45), 0.75) + line(inks, inkC(), Math.max(1.8, lwk * 0.52));
  if (ends) body += cornerRaw(ends === "r" ? tr[0] : tl[0], tl[1], bl[1], hh, seed);
  return body;
}
// where two walls meet: the cut ends lie over each other in turns
const cornerRaw = (x, y0, y1, hh, seed = 1, slope = 0) => { let s = "", N = Math.round((y1 - y0) / hh); s += fill(box(x - hh * 0.3, y0, x + hh * 0.3, y1), dark(), 0.5); for (let i = 0; i < N; i++) { const y = y0 + (i + 0.5) * hh, dx = (i % 2 ? 1 : -1) * hh * 0.17; if (!on(x - hh, y - hh, x + hh, y + hh)) continue; const P = range(9).map((j) => { const a = (j / 9) * Math.PI * 2, r = 0.45 + 0.03 * J(seed + i, j); return [x + dx + Math.cos(a) * hh * r * 0.86, y + Math.sin(a) * hh * r]; }), d = path(P), c = tone(i % 2 ? "wall" : M.wall, x, y); s += fill(d, mix(c, M.chink, 0.28)) + line(el(x + dx + 2, y + 1, hh * 0.26, hh * 0.29) + el(x + dx + 1, y, hh * 0.12, hh * 0.13), dark(), C.lw * 0.32, 0.7) + line(`M${pt([x + dx, y])}L${pt([x + dx + hh * 0.3 * J(i), y - hh * 0.36])}`, dark(), C.lw * 0.4, 0.8) + ink(d, 0.7); } return s; };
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
function boardsRaw({ y0, y1 = 1980, hz, vx = 540, w = 170, seed = 3, x0 = -60, x1 = 1140, dust = 1, name = "floor" }) {
  const X = (i, y) => vx + (i * w * (y - hz)) / (y1 - hz), dk = dark("floor"), face = box(x0, y0, x1, y1), a = Math.floor(((x0 - vx) / w) * Math.max(1, (y1 - hz) / (y0 - hz))), b = Math.ceil(((x1 - vx) / w) * Math.max(1, (y1 - hz) / (y0 - hz)));
  let t0 = "", t1 = "", seams = "", gr = "", butt = "", nails = "", nl = "", kn = "", worn = "";
  const Z = (v) => hz + (y0 - hz) / (1 - v * (1 - (y0 - hz) / (y1 - hz)));          // v 0..1 from the wall to the front, in equal steps on the floor
  for (let i = a; i <= b; i++) {
    const vis = (y) => X(i + 1, y) > x0 - 5 && X(i, y) < x1 + 5; if (!vis(y0) && !vis(y1) && !vis((y0 + y1) / 2)) continue;
    const cell = poly([[X(i, y0), y0], [X(i + 1, y0), y0], [X(i + 1, y1), y1], [X(i, y1), y1]]), q = h2(seed, i); if (q < 0.34) t0 += cell; else if (q > 0.74) t1 += cell;
    seams += poly([[X(i, y0) - 0.8, y0], [X(i, y0) + 0.8, y0], [X(i, y1) + C.lw * 0.5, y1], [X(i, y1) - C.lw * 0.5, y1]]);
    const P = (u, v) => { const y = Z(u); return [X(i + v, y), y]; }; gr += grainD(P, 4 - 2 * C.soft, seed + i * 2.3, 0.34);
    for (const m of [0, 1]) { const y = Z(0.12 + 0.42 * m + 0.34 * h2(seed + i, m + 3)), g = (y - hz) / (y1 - hz); if (y > y1 - 4) continue; butt += `M${pt([X(i, y), y])}L${pt([X(i + 1, y), y + 1])}`; for (const [dx, dy] of [[0.2, -1], [0.8, -1], [0.22, 1], [0.78, 1]]) { const ny = y + dy * 15 * g + dy * 2; nails += el(X(i + dx, ny), ny, 3.6 * g + 0.8, 2 * g + 0.6); nl += el(X(i + dx, ny) - g, ny - 0.8 * g, 1.3 * g, 0.7 * g); } }
    if (h2(seed + 4, i) < 0.4) { const y = Z(0.25 + 0.6 * h2(seed + 6, i)), g = (y - hz) / (y1 - hz), x = X(i + 0.5, y); if (on(x, y, x, y)) { const r = w * g * 0.16; kn += line(el(x, y, r, r * 0.9) + el(x, y, r * 0.5, r * 0.45), dk, Math.max(1.2, C.lw * 0.3), 0.7) + fill(el(x, y, r * 0.25, r * 0.2), dk); } }
    if (h2(seed + 8, i) < 0.5) worn += poly([[X(i + 0.25, Z(0.3)), Z(0.3)], [X(i + 0.7, Z(0.38)), Z(0.38)], [X(i + 0.62, Z(0.8)), Z(0.8)], [X(i + 0.3, Z(0.7)), Z(0.7)]]);
  }
  let du = ""; if (dust) for (let i = 0; i < 26; i++) { const y = Z(h2(seed, i + 200)), x = lerp(x0, x1, h2(seed, i + 230)), g = (y - hz) / (y1 - hz); du += `M${pt([x, y])}l${f1(9 * g * J(i, 2) + 3)} ${f1(3 * g * J(i, 4))}`; }
  return clip(face, fill(face, lit(name)) + fill(t0, dk, 0.24) + fill(t1, M.floorL, 0.14) + fill(worn, M.floorL, 0.13) + line(gr, dk, Math.max(1.3, C.lw * 0.3), 0.5) + kn + line(butt, inkC(), C.lw * 0.4) + fill(seams, inkC()) + fill(nails, inkC(), 0.9) + fill(nl, M.floorL, 0.8) + line(du, M.chink, 2.4, 0.4) + `<rect x="${x0}" y="${f1(y0)}" width="${x1 - x0}" height="${f1(Math.min(120, (y1 - y0) * 0.16))}" fill="${down(E.ink, 0.42, 0, y0, y0 + Math.min(120, (y1 - y0) * 0.16))}"/>`);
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
  const [x0, y0, x1, y1] = b, w = x1 - x0, h = y1 - y0, yh = o.yh ?? y1 - h * 0.36, sd = o.seed ?? 2, gold = TP.moodNow()[0] === "gold", s = o.s ?? w / 0.95;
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

// ================================================================ window, door
function windowRaw({ x0, x1, y0, y1, drift = 0.25, s, seed = 4, sill = 1, snow, detail = 1 }) {
  s = s ?? (x1 - x0) / 0.8; const w = x1 - x0, h = y1 - y0, fr = s * 0.095, hole = box(x0, y0, x1, y1), dk = dark(), dy = y1 - h * (0.07 + 0.9 * drift), mx = (x0 + x1) / 2, my = y0 + h * 0.49, mw = s * 0.032;
  let v = outside([x0, y0, x1, y1], { yh: y1 - h * 0.2, porch: 0, seed, s: s * 0.8, dens: 1.5, snow });
  const heap = (y, a, z0, z1) => range(6).map((i) => [lerp(z0, z1, i / 5), y + h * a * J(seed + y, i)]);
  if (drift > 0.02) { const T = heap(dy, 0.035, x0 - 4, x1 + 4), B = [[x0 - 4, y1 + 4], [x1 + 4, y1 + 4]]; v += fill(rib(T, B), M.snow) + fill(rib(T.map(([a, b], i) => [a, b + h * (0.1 + 0.05 * J(i, 3))]), B), M.snowD, 0.55) + line(path(T, false), M.snowL, Math.max(3, h * 0.022)); }
  // small snow in the corner of every pane, frost
  for (const [a, b, c] of [[x0, mx, my], [mx, x1, my], [x0, mx, y1], [mx, x1, y1]]) v += fill(path([[a, c, 1], [a, c - h * 0.09], [lerp(a, b, 0.25), c - h * 0.045], [lerp(a, b, 0.6), c - h * 0.03], [b, c - h * 0.075], [b, c, 1]]), M.snowL, 0.95) + line(`M${pt([a + w * 0.05, c - h * 0.12])}l${f1(w * 0.08)} ${f1(-h * 0.1)}M${pt([a + w * 0.09, c - h * 0.13])}l${f1(w * 0.05)} ${f1(-h * 0.06)}`, M.snowL, Math.max(1.5, s * 0.007), 0.4);
  v = clip(hole, v) + `<path d="${hole}" fill="${down(E.ink, 0.35, 0, y0, y0 + h * 0.22)}"/>`;
  const F = (a, b, W2, sd) => timber(a, b, W2, { name: "wall", seed: sd, k: 0.75, col: lit("wall", 1.15), knots: 0 });
  v += F([mx, y0], [mx, y1], mw * 1.5, 1) + F([x0, my], [x1, my], mw * 1.5, 2) + line(`M${f1(mx - mw)} ${f1(y0)}V${f1(y1)}`, M.cold, Math.max(1.4, C.lw * 0.3), 0.6);
  v += F([x0 - fr / 2, y0 - fr * 0.2], [x0 - fr / 2, y1 + fr * 0.2], fr, 3) + F([x1 + fr / 2, y0 - fr * 0.2], [x1 + fr / 2, y1 + fr * 0.2], fr, 4) + F([x0 - fr * 1.25, y0 - fr / 2], [x1 + fr * 1.25, y0 - fr / 2], fr * 1.05, 5);
  v += line(`M${f1(x0 + 2)} ${f1(y0)}V${f1(y1)}H${f1(x1)}`, M.cold, Math.max(1.5, C.lw * 0.35), 0.55);
  if (sill) v += fill(box(x0 - fr, y1 + fr * 1.1, x1 + fr, y1 + fr * 1.7), dk, 0.4) + F([x0 - fr * 1.5, y1 + fr * 0.6], [x1 + fr * 1.5, y1 + fr * 0.6], fr * 1.15, 6);
  return { svg: v, hole };
}
// the door. leaf = the part that moves (inwards, hinge left)
function doorRaw({ x0, x1, y0, y1, open = 0, crack = 0, hz, vx = 540, seed = 2, post = null, dens, lintel = 1, snow, side: sd2 = 1 }) {
  const w = x1 - x0, h = y1 - y0, s = w / 0.95, fr = s * 0.13, hole = box(x0, y0, x1, y1), dk = dark("door"); let back = "", leaf = "";
  if (open > 0.005 || crack > 0) { const a = open > 0.005 ? x0 : x1 - crack - 6; back += clip(box(a, y0, x1, y1), outside([open > 0.005 ? x0 : x1 - Math.max(crack * 3, s * 0.5), y0, x1, y1], { s, post: open > 0.005 ? post ?? x0 + w * 0.2 : null, seed, dens, snow })); }
  // the thickness of the wall in the opening + threshold
  if (open > 0.005) { const d = s * 0.07; back += fill(poly([[x1, y0], [x1 - d, y0 + d * 0.7], [x1 - d, y1 - d * 0.4], [x1, y1]]), mix(M.doorD, M.cold, 0.22)) + fill(poly([[x0, y0], [x0 + d, y0 + d * 0.7], [x1 - d, y0 + d * 0.7], [x1, y0]]), M.doorD) + line(`M${pt([x1 - d, y0 + d * 0.7])}V${f1(y1 - d * 0.4)}M${pt([x0, y0 + d * 0.7])}H${f1(x1 - d)}`, inkC(), C.lw * 0.5); }
  const F = (a, b, W2, q) => timber(a, b, W2, { name: "door", seed: q, k: 0.9 });
  let frame = F([x0 - fr / 2, y0], [x0 - fr / 2, y1 + 3], fr, 3) + F([x1 + fr / 2, y0], [x1 + fr / 2, y1 + 3], fr, 4) + (lintel ? F([x0 - fr * 1.35, y0 - fr * 0.52], [x1 + fr * 1.35, y0 - fr * 0.52], fr * 1.12, 5) : "") + (open > 0.005 ? line(`M${f1(x1 + 3)} ${f1(y0)}V${f1(y1)}`, M.cold, C.lw * 0.6, 0.75) : "") + line(ink(hole, 0.8) ? hole : "", inkC(), C.lw * 0.8) + F([x0 - 6, y1 + s * 0.012], [x1 + 6, y1 + s * 0.012], s * 0.05, 6);
  // leaf in perspective
  const th = open * 118 * D, k = 0.34 * Math.sin(th), W2 = w - (open < 0.005 ? crack : 0), hy = hz ?? y0 + h * 0.6;
  const P = (a, b) => { const X = x0 + W2 * Math.cos(th) * a, Y = lerp(y0 + 3, y1 - 2, b), d = 1 - k * a; return [vx + (X - vx) / (k > 0.001 ? lerp(1, d, 1) : 1), hy + (Y - hy) / d]; }, Q = (a0, b0, a1, b1) => poly([P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)]);
  const ed = P(1, 0.5); if (ed[0] > -90 || x0 > -60) {
    const nP = 5, face = Q(0, 0, 1, 1), xm = P(0.5, 0.5)[0], ym = P(0.5, 0.5)[1], inC = mix(tone("door", xm, ym), M.night, open > 0.05 ? 0.1 : 0); let L = "", g = "", t = "", nl = "";
    for (let i = 0; i < nP; i++) { if (h2(seed, i) < 0.45) t += Q(i / nP, 0, (i + 1) / nP, 1); if (i) L += `M${pt(P(i / nP, 0))}L${pt(P(i / nP, 0.5))}L${pt(P(i / nP + 0.004 * J(i), 1))}`; g += grainD((u, v) => P((i + v) / nP, u), 5, seed + i * 3, 0.4); }
    leaf += fill(face, inC) + fill(t, dk, 0.26) + line(g, dk, Math.max(1.4, C.lw * 0.32), 0.6) + line(L, inkC(), C.lw * 0.55);
    const kk = P(0.35, 0.64); if (Math.abs(Math.cos(th)) > 0.5) leaf += knot(kk[0], kk[1], s * 0.024, 1.57, dk) + knot(...P(0.72, 0.38), s * 0.02, 1.57, dk);
    const bat = (a0, b0, a1, b1, z) => { const d = poly([P(a0, b0), P(a1, b1), P(a1, b1 + z), P(a0, b0 + z)]); for (const u of [0.06, 0.28, 0.5, 0.72, 0.94]) { const q = P(lerp(a0, a1, u), lerp(b0, b1, u) + z / 2); nl += el(q[0], q[1], s * 0.008); } return fill(poly([P(a0, b0 + z), P(a1, b1 + z), P(a1, b1 + z + 0.012), P(a0, b0 + z + 0.012)]), E.ink, 0.35) + fill(d, mix(inC, M.doorL, 0.22 + 0.3 * lum(xm, ym))) + fill(poly([P(a0, b0 + z * 0.6), P(a1, b1 + z * 0.6), P(a1, b1 + z), P(a0, b0 + z)]), dk, 0.35) + line(grainD((u, v) => { const q = lerp(a0, a1, u); return P(q, lerp(b0, b1, u) + z * v); }, 5, seed + b0 * 50, 0.45), dk, Math.max(1.3, C.lw * 0.3), 0.6) + ink(d, 0.75); };
    leaf += bat(0.06, 0.76, 0.94, 0.2, 0.075) + bat(0.02, 0.14, 0.98, 0.14, 0.085) + bat(0.02, 0.78, 0.98, 0.78, 0.085) + fill(nl, M.ironL, 0.9) + line(nl, inkC(), C.lw * 0.3);
    // strap hinges, latch
    for (const b of [0.18, 0.82]) { const d = path([P(0, b - 0.013), P(0.4, b - 0.008), P(0.47, b), P(0.4, b + 0.01), P(0, b + 0.015)].map((q, i) => [...q, i % 4 ? 0 : 1])); leaf += fill(d, M.iron) + line(poly([P(0.02, b - 0.008), P(0.38, b - 0.004)], false), M.ironL, C.lw * 0.35, 0.7) + ink(d, 0.5); }
    const la = P(0.86, 0.5), lb = P(1, 0.5), d = poly([P(0.7, 0.492), P(1.02, 0.492), P(1.02, 0.51), P(0.7, 0.51)]), dd = path([P(0.82, 0.47), P(0.9, 0.47), P(0.91, 0.545), P(0.86, 0.56), P(0.81, 0.545)]); void lb; leaf += fill(dd, M.iron) + ink(dd, 0.55) + fill(d, M.iron) + line(poly([P(0.71, 0.496), P(1, 0.496)], false), M.ironL, C.lw * 0.35, 0.8) + ink(d, 0.55) + fill(el(la[0], la[1] + s * 0.05, s * 0.016, s * 0.02), M.ironL);
    leaf += ink(face, 0.9); if (open > 0.03) { const e = poly([P(1, 0), P(1, 1), [P(1, 1)[0] + s * 0.03, P(1, 1)[1]], [P(1, 0)[0] + s * 0.03, P(1, 0)[1]]]); if (open < 0.8) leaf += fill(e, mix(M.doorL, M.cold, 0.35)) + ink(e, 0.6); }
    else if (crack > 0) leaf += line(`M${pt(P(1, 0))}L${pt(P(1, 1))}`, M.cold, C.lw * 0.7, 0.9);
    if (snow !== 0 && open < 0.01) { const q = P(0, 1); leaf += fill(path([[x1 - s * 0.34, y1 + 2, 1], [x1 - s * 0.2, y1 - s * 0.018], [x1 - s * 0.05, y1 - s * 0.04], [x1 + 4, y1 + 2, 1]]), M.snowL, 0.9); void q; }
  }
  void sd2; return { back, frame, leaf, hole, edge: P(1, 0.5), latch: P(0.9, 0.5), svg: back + frame + leaf };
}
