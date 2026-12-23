// Tailypo: THE CABIN, one room, seven lights. C1 (Opus 5.6), 23 Dec 2026. Numbers = legend-tp-plan.mjs, colours = legend-tp-look.mjs, truth = key-I1 / key-I9 / key-I8.
// ============================== USAGE ==============================
//   import * as CB from "./legend-tp-cabin.mjs";
//   per frame: TP.resetIds(); TP.mood("fire") FIRST; const R = CB.set("BED", { t });      t in seconds: fire, snow, smoke, dust move by themselves
//   DRAW ORDER, every view (NEW, 23 Dec, after the design check):
//     R.back -> R.glow -> what stands BEHIND mid (creature in BED, FOOTEND; the dog in the door) -> R.mid -> people / creature / dogs / props -> R.front -> what lies ON it (its arm, the tail, hands) -> R.vig -> TP.grade() TP.vignette() TP.grain()
//     R.glow = the screen lights of hearth and door, sun, dust: ALWAYS UNDER every figure (over it, the creature turns lilac grey instead of coal black). R.vig = the dark corners: ALWAYS ON TOP, nothing else goes over the figures.
//     UNDER: ... R.front -> the tail (T.shadow + T.svg) -> R.at.tailLip (the fold of quilt it comes out from under) -> hands, claw -> R.vig.      (R.light is gone; R.light still answers with R.vig, so an old scene does not break: add R.glow after R.back)
//     back   room: walls, roof, door, window, hearth, floor, gap; the whole bed where someone is in front of it (RISE, ARM, and the bed's long side in WOOL ELBOWS TAKE DRAG HOLD, its foot in POUR GONE)
//     mid    headboard, pillow, mattress (BED ADA TWO OW ABOVE PINCH SHOUT) | footboard + quilt (FOOTEND) | the door LEAF (LOOKBACK: it shuts over the dog)
//     front  turned-back sheet + quilt over the body (BED ADA TWO OW ABOVE PINCH UNDER; UNDER also the rail and the black below) | near footboard (RISE) | the quilt we look over (WONT JUMP)
//     THE STRIP / TAIL comes out from under the turned-back sheet: draw it after front, clipped with <clipPath><path d="${R.at.foldClip}"/></clipPath> (BED ADA TWO OW ABOVE PINCH). UNDER: it comes over R.at.topEdge (points of the quilt's far edge)
//   camera: wrap everything except grade / vignette / grain in one <g transform="${PL.cam(...)}">. Painted 60 px past every edge.
//   st, all optional (defaults = PL.STATE of the view's shot; a view used in another shot: shot: 26 sets the defaults of that shot; easing is YOURS):
//     t, shot | fire 0..1 (also keys [[s, v], ...]) | door 0..1 leaf open | crack px (slit of a shut door) | drift 0..1 snow up the window | wood 8 5 2 0 logs left | collars 0..3 on the nails (small ones, only in wides; NAILS: hang C2's on at.nails)
//     bulge [[x, y, rx, ry, h], ...] what lies under the quilt (BED ADA OW TWO ABOVE PINCH WOOL; screen px, h = how high; [] = flat)      dent [x, y] the head on the pillow      lift 0..1 UNDER: quilt raised to her hands (default 1)
//     drawer: the creature comes out of the gap: clip it with <clipPath><path d="${R.at.gapClip}"/></clipPath>, so the near lip of the boards covers it           pan 0..2000 POINT: the set comes ALREADY panned (floor with parallax); shift your dogs and Ada by -pan yourself
//   R.at (screen px): fire {x, y} hearth light | cold {x, y} door or window light | nails [[x, y] x3] | door { hole (path), x0, x1, y0, y1, edge [x, y] free edge of the leaf at hand height, latch } | window { x, y, hole }
//        tailLip (UNDER: svg, draw it over the first 70 px of the tail) | gap { x, y, w, h, hole (path) }, gapClip | headboard { y, x0, x1 } | pillow | fold y, foldClip | bed { y } | beam (RISE: the points its ears bend at) | black, bedEdge(x), topEdge (UNDER) | quilt(u, v) -> [x, y] on the cloth (u 0..1 left to right, v 0..1 from the fold down) | floor(x, z) | footboard { y } | light = fire's k 0..1 now (body light, rims)
//   R.rim = { fire: -1 | 1 | 0, cold: -1 | 1 | 0 } on which screen side each light stands (people's and creature's rims)
//   CB.moodOf(shot) CB.shotOf(view) CB.stateOf(shot) -> the mood and state each shot has by default. Hearth and window things are drawn here: C2's pot, trunk, table, collars on NAILS go on top.
//   Single parts (they carry their own defs; x, y, k = px per metre): logs(rect, o) boards(o) roof(o) window(o) door(o) hearth(o) gap(o) quilt(o) pillow(o) headboard(o) herbs lamp rack drawing pan firewood shelf
// THE ROOM in metres (WALLS): every view draws the SAME walls at its own px per metre (s): BACK door 0-0.95, nails 1.12-1.47, Ada's drawing below them, window 1.65-2.45, herbs, over the door the empty rifle rack. RIGHT the hearth, mantel, firewood, pan of snow, lamp. FRONT (seen from the headboard) shelf, coats, snowshoes.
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
function doorRaw({ x0, x1, y0, y1, open = 0, crack = 0, hz, vx = 540, seed = 2, post = null, dens, lintel = 1, snow, heap = 1, side: sd2 = 1 }) {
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
    if (heap && open < 0.01) { const q = P(0, 1); leaf += fill(path([[x1 - s * 0.34, y1 + 2, 1], [x1 - s * 0.2, y1 - s * 0.018], [x1 - s * 0.05, y1 - s * 0.04], [x1 + 4, y1 + 2, 1]]), M.snowL, 0.9); void q; }
  }
  void sd2; return { back, frame, leaf, hole, edge: P(1, 0.5), latch: P(0.9, 0.5), svg: back + frame + leaf };
}

// ================================================================ hearth: field stones, mantel, iron pot, fire
const blob = (P) => { const m = (a, b) => `${i0((a[0] + b[0]) / 2)} ${i0((a[1] + b[1]) / 2)}`, N = P.length; let d = `M${m(P[N - 1], P[0])}`; for (let i = 0; i < N; i++) d += `Q${i0(P[i][0])} ${i0(P[i][1])} ${m(P[i], P[(i + 1) % N])}`; return d + "Z"; };
// one laid stone in the cell a..b: 8 points, round where weather took the corners
const stoneP = (x0, y0, x1, y1, q) => { const w = x1 - x0, h = y1 - y0, c = (k) => 0.1 + 0.16 * h2(q, k); return [[x0 + w * c(1), y0 + h * 0.02], [x1 - w * c(2), y0 + h * 0.05 * h2(q, 9)], [x1, y0 + h * c(3)], [x1 - w * 0.02, y1 - h * c(4)], [x1 - w * c(5), y1], [x0 + w * c(6), y1 - h * 0.05 * h2(q, 8)], [x0 + w * 0.02, y1 - h * c(7)], [x0, y0 + h * c(10)]]; };
const inner = (P, k, dx, dy) => { const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length; return P.map(([x, y]) => [cx + (x - cx) * k + dx, cy + (y - cy) * k + dy]); };
function paintStones(L, face) {          // L = list of point lists. dark body + ink, a lit face pushed toward the light, a few warm and cool ones, chips
  let d = "", f = "", a = "", b = "", ch = ""; L.forEach((P, i) => { const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0; if (!on(x0, y0, x1, y1)) return; d += blob(P); const s = C.L.x < (x0 + x1) / 2 ? -1 : 1, I = blob(inner(P, 0.9, s * w * 0.035, (C.L.y < (y0 + y1) / 2 ? -1 : 0.3) * h * 0.05)), q = h2(i, 77); f += I; if (q < 0.3) a += I; else if (q > 0.72) b += I;
    if (h2(i, 78) < 0.6) { const cx = lerp(x0, x1, 0.3 + 0.3 * h2(i, 5)), cy = lerp(y0, y1, 0.35 + 0.3 * h2(i, 6)); ch += `M${i0(cx)} ${i0(cy)}l${i0(w * 0.12)} ${i0(-h * 0.07)}l${i0(w * 0.1)} ${i0(h * 0.05)}M${i0(cx + w * 0.14)} ${i0(cy + h * 0.22)}l${i0(w * 0.14)} ${i0(-h * 0.03)}`; } });
  return (face ? fill(face, dark("stone")) : "") + `<path d="${d}" fill="${lit("stone", 0.45)}" stroke="${inkC()}" stroke-width="${f1(C.lw * 0.72)}" stroke-linejoin="round"/>` + fill(f, lit("stone", 1.1)) + fill(a, M.wall, 0.2) + fill(b, M.stoneD, 0.3) + line(ch, dark("stone"), Math.max(1.4, C.lw * 0.35), 0.65);
}
const layStones = (xl, xr, y0, y1, z, seed, skip) => { const L = []; let y = y1, r = 0; while (y > y0 + z * 0.3) { const h = z * (0.78 + 0.4 * h2(seed, r)), ya = Math.max(y0, y - h); let x = xl((y + ya) / 2), i = 0; const X1 = xr((y + ya) / 2); if (ya < 1990 && y > -70) while (x < X1 - z * 0.25) { let w = z * (0.95 + 0.75 * h2(seed + r * 3.1, i)); if (x + w > X1 - z * 0.45) w = X1 - x; const j = z * 0.016, P = stoneP(x + j, ya + j + z * 0.05 * J(r, i), x + w - j, y - j * 0.5 + z * 0.05 * J(i, r), seed + r * 9 + i); if (!skip || !skip((x + x + w) / 2, (y + ya) / 2, w / 2)) L.push(P); x += w; i++; } y -= h; r++; } return L; };
// x = middle of the opening, y = floor of the fire, s = px per metre
function hearthRaw({ x, y, s, power = 1, top = -80, pot = 1, seed = 7, things = 1, wood = 8, pan = -0.53, slab = 1, chim = 0.5, fire = 1, fx = 0.02, woodAt }) {
  const X = (m) => x + m * s, Y = (m) => y - m * s, my = Y(1.1), z = s * 0.2, op = path([[X(-0.42), Y(-0.02), 1], [X(-0.42), Y(0.5), 0], [X(-0.33), Y(0.63)], [X(0), Y(0.69)], [X(0.33), Y(0.63)], [X(0.42), Y(0.5)], [X(0.42), Y(-0.02), 1]]);
  let v = "";
  // chimney
  if (my > -60) { const cl = (yy) => X(-chim) + (my - yy) * 0.07, cr = (yy) => X(chim) - (my - yy) * 0.07; v += paintStones(layStones(cl, cr, top, my, z * 1.02, seed), poly([[cl(my), my], [cl(top), top], [cr(top), top], [cr(my), my]])) + `<rect x="${f1(X(-chim) - 4)}" y="${f1(my - s * 0.32)}" width="${f1(2 * chim * s + 8)}" height="${f1(s * 0.32)}" fill="${down(E.ink, 0, 0.35, my - s * 0.32, my)}"/>`; }
  // surround with an arch of upright stones
  const arch = range(9).map((i) => { const a0 = Math.PI * (1 + i / 9), a1 = Math.PI * (1 + (i + 1) / 9), R = (a, k) => [x + Math.cos(a) * s * (0.42 + k), Y(0.44) + Math.sin(a) * s * (0.24 + k * 0.95)], j = 0.012; return [R(a0 + j, 0.015), R(a0 + j, 0.16 + 0.02 * J(i, seed)), R((a0 + a1) / 2, 0.185), R(a1 - j, 0.16 + 0.02 * J(i + 1, seed)), R(a1 - j, 0.015), R((a0 + a1) / 2, 0.005)]; });
  v += paintStones([...layStones(() => X(-0.62), () => X(0.62), my + s * 0.05, Y(0), z, seed + 4, (a, b, w) => Math.abs(a - x) - w * 0.75 < s * 0.42 && b > Y(0.72)), ...arch], box(X(-0.61), my, X(0.61), Y(-0.01)));
  // the mouth: soot, a back wall that glows, side cheeks
  const F = fireEl(C.t, { x: X(fx), y: Y(0.03), w: s * 0.64, h: s * (0.34 + 0.2 * power + byMood([0, 0, 0, 0, 0.3, 0, 0])), power, seed: seed + 1, halo: 0, scene: { dark: M.wallD, light: M.floorL, mid: M.wall, lamps: [] }, cols: { log: M.wall } }), k = F.light.k;
  v += fill(op, M.soot) + clip(op, `<rect x="${f1(X(-0.5))}" y="${f1(Y(0.75))}" width="${f1(s)}" height="${f1(s * 0.8)}" fill="${fade(mix(E.flame, E.ember, 0.55), 0.25 + 0.55 * k, X(fx), Y(0.1), s * 0.62)}"/>` + line(range(5).map((i) => `M${pt([X(-0.42), Y(0.1 + i * 0.12)])}H${f1(X(0.42))}` + range(4).map((j) => `M${pt([X(-0.36 + 0.21 * j + (i % 2) * 0.1), Y(0.1 + i * 0.12)])}V${f1(Y(0.22 + i * 0.12))}`).join("")).join(""), E.ink, C.lw * 0.5, 0.45) + fill(poly([[X(-0.42), Y(-0.02)], [X(-0.42), Y(0.7)], [X(-0.33), Y(0.62)], [X(-0.33), Y(0.06)]]), E.ink, 0.45) + fill(poly([[X(0.42), Y(-0.02)], [X(0.42), Y(0.7)], [X(0.34), Y(0.62)], [X(0.34), Y(0.06)]]), E.ink, 0.3) + (fire ? F.svg : ""));
  if (pot && C.soft < 0.75) { const px = X(0.03), py = Y(0.4), w = s * 0.15, dP = path([[px - w * 0.92, py, 1], [px - w * 1.08, py + w * 0.55], [px - w * 0.7, py + w * 1.2], [px, py + w * 1.36], [px + w * 0.7, py + w * 1.2], [px + w * 1.08, py + w * 0.55], [px + w * 0.92, py, 1]]); v += clip(op, line(`M${pt([X(-0.4), Y(0.6)])}H${f1(px + w * 0.4)}M${pt([X(-0.4), Y(0.46)])}L${pt([X(-0.18), Y(0.6)])}`, E.ink, C.lw * 1.5) + line(`M${pt([X(-0.4), Y(0.603)])}H${f1(px + w * 0.4)}`, M.ironL, C.lw * 0.4, 0.7) + line(`M${pt([px, Y(0.6)])}v${f1(s * 0.05)}q${f1(w * 0.18)} ${f1(s * 0.03)} 0 ${f1(s * 0.04)}M${pt([px - w * 0.9, py])}Q${pt([px, py - w * 1.35])} ${pt([px + w * 0.9, py])}`, E.ink, C.lw * 0.9) + fill(dP, M.iron) + clip(dP, fill(el(px, py + w * 1.5, w * 1.1, w * 0.62), E.flame, 0.25 + 0.4 * k) + fill(el(px - w * 0.55, py + w * 0.5, w * 0.16, w * 0.42), M.ironL, 0.5)) + ink(dP, 0.7) + fill(el(px, py, w * 0.98, w * 0.16), E.ink) + line(`M${pt([px - w * 0.95, py])}Q${pt([px, py + w * 0.2])} ${pt([px + w * 0.95, py])}`, M.ironL, C.lw * 0.5, 0.8)); }
  v += line(op, inkC(), C.lw * 0.9);
  // hearth slab: flat flags, then their front edge
  if (slab) { const y1 = y + s * 0.2, xa = X(-0.78), xb = X(0.82), ft = [[X(-0.62), Y(0)], [X(0.62), Y(0)], [xb, y1], [xa, y1]], fl = [-0.62, -0.3, 0.06, 0.34, 0.62].map((m, i) => [X(m), lerp(xa, xb, (i + 0.12 * J(i, 3)) / 4)]); v += fill(poly(ft), dark("stone")) + paintStones(range(4).map((i) => [[fl[i][0], Y(0)], [fl[i + 1][0] - 3, Y(0)], [fl[i + 1][1] - 4, y1], [fl[i][1] + 2, y1]].flatMap((p, j, A) => { const q = A[(j + 1) % 4]; return [[lerp(p[0], q[0], 0.06), lerp(p[1], q[1], 0.06)], [lerp(p[0], q[0], 0.94), lerp(p[1], q[1], 0.94)]]; }))) + paintStones(range(5).map((i) => stoneP(lerp(xa, xb, i / 5) + 2, y1, lerp(xa, xb, (i + 1) / 5) - 2, y1 + s * 0.11, seed + i + 50))); if (power > 0.03) v += fill(el(X(0.02), Y(-0.07), s * 0.5, s * 0.07), M.lit, 0.32 * k); }
  // mantel: one split log on two stone noses, and the few things she is proud of
  if (my > -60) { const mw = s * 0.115; v += fill(box(X(-0.62), my + mw * 0.5, X(0.62), my + mw * 1.25), E.ink, 0.35) + timber([X(-0.7), my], [X(0.7), my], mw, { name: "mantel", seed: 6, k: 1, col: mix(M.mantel, M.lit, 0.12 + 0.2 * k) }) + fill(box(X(-0.69), my + mw * 0.24, X(0.69), my + mw * 0.46), M.lit, 0.4 * k); if (things) v += mantelThings(X, my - mw / 2, s); }
  if (pan) v += panRaw({ x: X(pan), y: y + s * 0.13, s });
  v += firewoodRaw({ x: woodAt?.[0] ?? X(0.95), y: woodAt?.[1] ?? y + s * 0.2, s, n: wood });
  return { svg: v, light: F.light, k };
}
const carved = (x, y, u) => path([[x - u * 0.9, y, 1], [x - u * 0.85, y - u * 0.75], [x - u * 1.1, y - u * 1.25], [x - u * 0.75, y - u * 0.95], [x + u * 0.35, y - u * 0.95], [x + u * 0.45, y - u * 1.5], [x + u * 0.62, y - u * 1.72], [x + u * 0.8, y - u * 1.5], [x + u * 1.25, y - u * 1.3], [x + u * 1.2, y - u * 1.12], [x + u * 0.8, y - u * 1.05], [x + u * 0.72, y, 1], [x + u * 0.5, y, 1], [x + u * 0.42, y - u * 0.5], [x - u * 0.5, y - u * 0.5], [x - u * 0.62, y, 1]]);
function mantelThings(X, y, s) {
  const u = s * 0.055, a = X(-0.5), b = X(-0.24), c = X(0.16), d = X(0.42), dg = carved(a, y, u), cup = path([[b - u * 0.7, y - u * 1.35, 1], [b - u * 0.55, y, 1], [b + u * 0.55, y, 1], [b + u * 0.7, y - u * 1.35, 1]]), jar = path([[d - u * 0.8, y, 1], [d - u * 0.95, y - u * 1.1], [d - u * 0.55, y - u * 1.9], [d - u * 0.5, y - u * 2.2, 1], [d + u * 0.5, y - u * 2.2, 1], [d + u * 0.55, y - u * 1.9], [d + u * 0.95, y - u * 1.1], [d + u * 0.8, y, 1]]), cd = box(c - u * 0.3, y - u * 1.2, c + u * 0.3, y);
  return fill(dg, tone("bedL", a, y)) + fill(el(a + u * 0.85, y - u * 1.4, u * 0.08), E.ink) + ink(dg, 0.6) + line(`M${pt([b + u * 0.65, y - u * 1.1])}q${f1(u * 0.7)} ${f1(u * 0.2)} ${f1(-u * 0.05)} ${f1(u * 0.7)}`, inkC(), C.lw * 0.7) + fill(cup, M.q5) + fill(box(b - u * 0.62, y - u * 0.95, b + u * 0.62, y - u * 0.72), M.q7) + ink(cup, 0.6) + fill(cd, M.pillowD) + line(`M${pt([c, y - u * 1.2])}v${f1(-u * 0.35)}`, E.ink, C.lw * 0.5) + ink(cd, 0.5) + fill(jar, tone("bowl", d, y)) + fill(el(d - u * 0.35, y - u, u * 0.2, u * 0.5), M.bowlL, 0.7) + ink(jar, 0.6) + fill(box(d - u * 0.65, y - u * 2.45, d + u * 0.65, y - u * 2.1), M.q3) + ink(box(d - u * 0.65, y - u * 2.45, d + u * 0.65, y - u * 2.1), 0.5);
}
// a pan of snow, melting for the water
function panRaw({ x, y, s }) { const w = s * 0.17, h = s * 0.07, d = path([[x - w, y - h, 1], [x - w * 0.86, y, 1], [x + w * 0.86, y, 1], [x + w, y - h, 1]]), sn = path([[x - w * 0.9, y - h], [x - w * 0.55, y - h * 2.1], [x - w * 0.05, y - h * 2.7], [x + w * 0.4, y - h * 1.9], [x + w * 0.88, y - h]]); return fill(el(x, y + 2, w * 1.1, h * 0.35), E.ink, 0.4) + line(`M${pt([x - w, y - h * 0.8])}L${pt([x - w * 1.75, y - h * 1.15])}`, inkC(), h * 0.62) + line(`M${pt([x - w, y - h * 0.8])}L${pt([x - w * 1.75, y - h * 1.15])}`, M.iron, h * 0.3) + fill(el(x, y - h, w, h * 0.42), M.night2) + fill(sn, M.snowL) + fill(path([[x + w * 0.1, y - h], [x + w * 0.12, y - h * 2], [x + w * 0.4, y - h * 1.9], [x + w * 0.88, y - h]]), M.snow) + ink(sn, 0.5) + fill(d, M.iron) + line(`M${pt([x - w * 0.9, y - h * 0.75])}L${pt([x + w * 0.9, y - h * 0.75])}`, M.ironL, C.lw * 0.5, 0.7) + ink(d, 0.65); }
// the firewood: 8, 5, 2, 0 logs. At 0 only bark and a bit of twine lie there
function firewoodRaw({ x, y, s, n = 8 }) {
  const r = s * 0.066; let v = fill(el(x + r * 2.2, y + 3, r * 4.6, r * 0.5), E.ink, 0.35); const rows = [4, 3, 1]; let left = n, k = 0;
  if (left < 3) v += line(range(9).map((i) => `M${pt([x - r + i * r * 0.85, y - r * 0.2 + r * 0.3 * J(i, 2)])}l${f1(r * 0.5)} ${f1(r * 0.25 * J(i, 3))}`).join(""), M.beamL, C.lw * 0.8, 0.8);
  rows.forEach((c, j) => { for (let i = 0; i < Math.min(c, left); i++) { const cx = x + r * (j * 1.02 + i * 2.05), cy = y - r - j * r * 1.72, P = range(8).map((q) => { const a = (q / 8) * Math.PI * 2; return [cx + Math.cos(a) * r * (1 + 0.07 * J(k, q)), cy + Math.sin(a) * r * (1 + 0.07 * J(k + 4, q))]; }), d = path(P), sd = poly([[cx - r * 0.2, cy - r], [cx + r * 1.4, cy - r * 1.35], [cx + r * 2, cy + r * 0.4], [cx + r * 0.6, cy + r * 0.8]]); v += fill(sd, tone("beam", cx, cy)) + ink(sd, 0.5) + fill(d, mix(tone("beamL", cx, cy), M.chink, 0.35)) + line(el(cx, cy, r * 0.55, r * 0.58) + el(cx, cy, r * 0.2) + `M${pt([cx, cy])}L${pt([cx + r * 0.7 * J(k), cy - r * 0.8])}`, dark("beam"), C.lw * 0.35, 0.75) + ink(d, 0.65); k++; } left -= Math.min(c, left); });
  return v;
}

// ================================================================ the gap: one board missing, one broken off, a joist below, then nothing
function gapRaw({ x, y, w, h, hz = 600, vx = 540, seed = 5 }) {
  const yb = y - h / 2, yf = y + h / 2, f = (yb - hz) / (yf - hz), k = (yy) => (yy - hz) / (y - hz), S = (m, yy) => vx + (x + m * w - vx) * k(yy), th = Math.max(8, h * 0.17);
  const back = [[S(-0.5, yb), yb], [S(-0.18, yb + 2), yb + 2], [S(-0.02, yb), yb], [S(0.04, yb + h * 0.12), yb + h * 0.12], [S(0.12, yb - h * 0.05), yb - h * 0.05], [S(0.19, yb + h * 0.09), yb + h * 0.09], [S(0.27, yb - h * 0.13), yb - h * 0.13], [S(0.36, yb + h * 0.05), yb + h * 0.05], [S(0.43, yb - h * 0.04), yb - h * 0.04], [S(0.5, yb + h * 0.03), yb + h * 0.03]];
  const front = [[S(0.5, yf - h * 0.1), yf - h * 0.1], [S(0.44, yf - h * 0.24), yf - h * 0.24], [S(0.38, yf - h * 0.02), yf - h * 0.02], [S(0.29, yf - h * 0.3), yf - h * 0.3], [S(0.22, yf - h * 0.06), yf - h * 0.06], [S(0.13, yf - h * 0.19), yf - h * 0.19], [S(0.05, yf + h * 0.04), yf + h * 0.04], [S(0.02, yf), yf], [S(-0.24, yf - 2), yf - 2], [S(-0.5, yf), yf]];
  const hole = poly([...back, ...front]), up = back.map(([a, b]) => [a, b + th]);
  const rimF = poly(front, false), chips = range(9).map((i) => { const m = 0.62 * J(seed, i), yy = yf + h * (0.12 + 0.3 * h2(i, seed)); return `M${pt([S(m, yy), yy])}l${f1(w * 0.03 * J(i, 3) + 8)} ${f1(h * 0.05 * J(i, 4))}`; }).join("");
  const v = fill(poly([[S(-0.56, yb - h * 0.07), yb - h * 0.07], [S(0.55, yb - h * 0.14), yb - h * 0.14], [S(0.56, yf + h * 0.13), yf + h * 0.13], [S(-0.55, yf + h * 0.11), yf + h * 0.11]]), E.ink, 0.22) + fill(hole, M.gap) + clip(hole, fill(poly([...back, ...[...up].reverse()]), tone("floorD", x, yb)) + line(poly(up, false), E.ink, C.lw * 0.6) + line(back.slice(1).map((p) => `M${pt(p)}v${f1(th)}`).join(""), E.ink, C.lw * 0.45, 0.6) + fill(poly([[S(-0.5, yb), yb], [S(-0.5, yb) + th * 0.9, yb + th], [S(-0.5, yf) + th * 1.5, yf + th], [S(-0.5, yf), yf]]), mix(M.floorD, E.ink, 0.45)) + fill(poly([[S(-0.52, y - h * 0.02), y - h * 0.02], [S(0.52, y + h * 0.05), y + h * 0.05], [S(0.52, y + h * 0.17), y + h * 0.17], [S(-0.52, y + h * 0.1), y + h * 0.1]]), mix(M.gap, M.floorD, 0.42)))
    + line(chips, tone("floorL", x, yf), Math.max(2.5, C.lw * 0.7), 0.9) + ink(hole, 0.9) + line(rimF, M.floorL, C.lw * 0.75, 0.35 + 0.5 * lum(x, yf)) + fill([[-0.44, yf + h * 0.13], [-0.1, yf + h * 0.13], [-0.4, yb - h * 0.1], [-0.12, yb - h * 0.1]].map(([m, yy]) => el(S(m, yy), yy, Math.max(3, w * 0.008), Math.max(2, w * 0.005))).join(""), E.ink);
  void f; return { svg: v, hole, clip: poly([[-300, -300], [1400, -300], [1400, yf], ...front, [-300, yf]]) };
}

// ================================================================ the bed
// two open lines (top, bottom) of any shape -> (u, v) on the cloth between them
const lerpLine = (P) => { const S = P.length > 2 ? sample(P, 6) : P, L = [0]; for (let i = 1; i < S.length; i++) L.push(L[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1])); const T = L[L.length - 1]; return (u) => { const q = clamp(u, -0.2, 1.2) * T; let i = 1; while (i < S.length - 1 && L[i] < q) i++; const k = (q - L[i - 1]) / (L[i] - L[i - 1] || 1); return [lerp(S[i - 1][0], S[i][0], k), lerp(S[i - 1][1], S[i][1], k)]; }; };
const between = (top, bot, pow = 1) => { const a = lerpLine(top), b = lerpLine(bot); return (u, v) => { const p = a(u), q = b(u), k = Math.pow(clamp(v), pow); return [lerp(p[0], q[0], k), lerp(p[1], q[1], k)]; }; };
const swell = (B) => (B?.length ? (p) => { let [x, y] = p; for (const [bx, by, rx, ry, h] of B) { const d = Math.hypot((p[0] - bx) / rx, (p[1] - by) / ry); if (d < 1) { const g = Math.pow(Math.cos((d * Math.PI) / 2), 2); y -= h * g; x += (p[0] - bx) * 0.12 * g; } } return [x, y]; } : (p) => p);
// the colours by rows (1 red 2 ochre 3 teal 4 green 5 blue 6 orange 7 cream): Ada's bed is a warm quilt. Same patches in every shot that sees it from its foot or its head
const COLS = ["21462136", "63156712", "16242361", "41516123", "23625246", "61271615"], COLS_U = ["2613126", "1326512", "6251231", "1412615"];
const QN = ["q1", "q2", "q3", "q4", "q5", "q6", "q7"];
// every patch its own cloth. map(u, v), nu x nv patches; q0 = offset of the pattern so that a hanging side goes on where the top ends
function quiltRaw({ map, nu = 7, nv = 5, seed = 3, bulge = [], motif = 0.62, stitch = 1, hem = 0, v0 = 0, edge = 1, folds = [], shade = 1, cols }) {
  const up = swell(bulge), P = (u, v) => up(map(clamp(u), clamp(v))), ju = (i, j) => (i <= 0 || i >= nu ? 0 : 0.055 * J(seed + i, j + 11 + v0)), jv = (i, j) => (j <= 0 || j >= nv ? 0 : 0.06 * J(seed + i * 3, j + 41 + v0));
  const V = (i, j) => [(i + ju(i, j)) / nu, (j + jv(i, j)) / nv], K = 4, seg = (a, b, q) => range(K + 1).map((m) => { const k = m / K, w = m % K ? 0.012 * J(q, m) : 0; return P(lerp(a[0], b[0], k) + w / nu * 2, lerp(a[1], b[1], k) + w / nv * 2); });
  const Hh = new Map(), Vv = new Map(), H = (i, j) => { const k = i * 100 + j; if (!Hh.has(k)) Hh.set(k, seg(V(i, j), V(i + 1, j), seed + k)); return Hh.get(k); }, W2 = (i, j) => { const k = i * 100 + j; if (!Vv.has(k)) Vv.set(k, seg(V(i, j), V(i, j + 1), seed + k + 7000)); return Vv.get(k); };
  const ip = (p) => `${i0(p[0])} ${i0(p[1])}`, pl = (A) => A.map(ip).join("L"); let fills = "", puff = "", sun = "", seams = "", tick = ""; const mot = new Map(), addM = (c, w, d) => mot.set(c + "|" + w, (mot.get(c + "|" + w) ?? "") + d), kind = {}, col = {};
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const t = H(i, j), b = H(i, j + 1), l = W2(i, j), r = W2(i + 1, j), xs = [t[0], t[K], b[0], b[K]].map((p) => p[0]), ys = [...t, ...b].map((p) => p[1]); let c = cols ? +cols[j % cols.length][i % cols[0].length] - 1 : Math.floor(h2(seed + i * 1.7, j + v0 + 0.5) * 7); while (!cols && (c === col[(i - 1) + "," + j] || c === col[i + "," + (j - 1)] || c === col[(i + 1) + "," + (j - 1)])) c = (c + 1) % 7; col[i + "," + j] = c;
    if (!on(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys))) continue;
    const cx = (t[0][0] + b[K][0]) / 2, cy = (t[0][1] + b[K][1]) / 2, q = lum(cx, cy), base = M[QN[c]], cc = mix(mix(base, E.vig, 0.44 * (1 - clamp(q * 1.5))), M.lit, 0.13 * q), cell = `M${pl(t)}L${pl(r.slice(1))}L${pl(b.slice(0, -1).reverse())}L${pl(l.slice(1, -1).reverse())}Z`; fills += `<path d="${cell}" fill="${cc}"/>`;
    const Q = (a, e) => { const tp = [lerp(t[0][0], t[K][0], a), lerp(t[0][1], t[K][1], a)], bt = [lerp(b[0][0], b[K][0], a), lerp(b[0][1], b[K][1], a)], m = Math.floor(a * K * 0.999), dy = lerp((t[m][1] - lerp(t[0][1], t[K][1], m / K)), (b[m][1] - lerp(b[0][1], b[K][1], m / K)), e); return [lerp(tp[0], bt[0], e), lerp(tp[1], bt[1], e) + dy]; };
    puff += `M${ip(Q(0, 0.8 + 0.1 * J(i, j)))}Q${ip(Q(0.5, 0.72 + 0.12 * J(j, i)))} ${ip(Q(1, 0.84))}L${ip(Q(1, 1))}L${ip(Q(0, 1))}Z`; if (h2(i + 3, j) < 0.55) sun += `M${ip(Q(0.05, 0.06))}L${ip(Q(0.92, 0.05))}Q${ip(Q(0.5, 0.26))} ${ip(Q(0.05, 0.2 + 0.1 * J(i, j)))}Z`;
    // the print of the cloth
    const k = h2(seed + i * 5.1, j * 3.3 + v0), sz = Math.hypot(t[K][0] - t[0][0], t[K][1] - t[0][1]), pc = mix(cc, c === 6 ? M.q1 : M.q7, 0.5), wm = Math.max(2, sz * 0.03);
    if (k < motif && sz > 26) { const kk = Math.floor((k / motif) * 5); let d = "";
      if (kk === 0) for (let m = 1; m < 6; m++) d += `M${ip(Q(0.04, m / 6))}L${ip(Q(0.5, m / 6))}L${ip(Q(0.96, m / 6))}`;                                                                       // stripes
      else if (kk === 1) { for (let a = 0; a < 4; a++) for (let e = 0; e < 4; e++) { const p = Q(0.14 + a * 0.24, 0.14 + e * 0.24); d += `M${ip(p)}h.1`; } addM(pc, f1(wm * 2.3), d); d = ""; }       // dots
      else if (kk === 2) { for (let a = 0; a < 4; a++) for (let e = 0; e < 4; e++) if ((a + e) % 2) d += `M${ip(Q(a / 4, e / 4))}L${ip(Q((a + 1) / 4, e / 4))}L${ip(Q((a + 1) / 4, (e + 1) / 4))}L${ip(Q(a / 4, (e + 1) / 4))}Z`; addM(pc, "f", d); d = ""; }  // checks
      else if (kk === 3) for (let a = 0; a < 3; a++) for (let e = 0; e < 3; e++) { const p = Q(0.2 + a * 0.3, 0.2 + e * 0.3), z = sz * 0.055; d += `M${i0(p[0] - z)} ${i0(p[1] - z * 0.7)}l${i0(2 * z)} ${i0(1.4 * z)}m0 ${i0(-1.4 * z)}l${i0(-2 * z)} ${i0(1.4 * z)}`; }                    // little crosses
      else for (let m = 1; m < 5; m++) d += `M${ip(Q(m / 5, 0.04))}L${ip(Q(m / 5, 0.96))}M${ip(Q(0.04, m / 5))}L${ip(Q(0.96, m / 5))}`;                                                             // window check
      if (d) addM(pc, f1(kk === 4 ? wm * 0.6 : wm), d); }
    // seams, cross stitches
    const st = (A, n) => { for (let m = 0; m < n; m++) { const k2 = (m + 0.5 + 0.2 * J(i * 7 + j, m)) / n * K, s0 = Math.min(K - 1, Math.floor(k2)), p = [lerp(A[s0][0], A[s0 + 1][0], k2 - s0), lerp(A[s0][1], A[s0 + 1][1], k2 - s0)], an = Math.atan2(A[s0 + 1][1] - A[s0][1], A[s0 + 1][0] - A[s0][0]) + 1.57 + 0.25 * J(m, i + j), z = Math.max(3, sz * 0.05); tick += `M${i0(p[0] - Math.cos(an) * z)} ${i0(p[1] - Math.sin(an) * z)}l${i0(2 * Math.cos(an) * z)} ${i0(2 * Math.sin(an) * z)}`; } };
    if (j > 0) { seams += "M" + pl(t); if (stitch) st(t, 5); } if (i > 0) { seams += "M" + pl(l); if (stitch) st(l, 4); }
  }
  let m = ""; for (const [k, d] of mot) { const [c, w] = k.split("|"); m += w === "f" ? fill(d, c, 0.75) : line(d, c, +w, 0.85); }
  const E1 = (v) => range(nu * 2 + 1).map((i) => P(i / nu / 2, v)), E2 = (u) => range(nv * 2 + 1).map((i) => P(u, i / nv / 2)), rim = path(E1(0), false) + path(E2(1), false) + path(E1(1), false) + path(E2(0), false), whole = rib([...E1(0), ...E2(1)], [...E2(0), ...E1(1)]);
  let sh = ""; const sd = C.L.x > 540 ? -1 : 1; for (const [bx, by, rx, ry, h] of bulge) { const g = clamp(h / 90, 0.2, 1), y = by - h * 0.55, cr = path([[bx + sd * rx * 0.1, y - ry * 0.62], [bx + sd * rx * 0.62, y - ry * 0.4], [bx + sd * rx * 0.82, y + ry * 0.12], [bx + sd * rx * 0.52, y + ry * 0.72], [bx + sd * rx * 0.05, y + ry * 0.9], [bx + sd * rx * 0.36, y + ry * 0.35], [bx + sd * rx * 0.42, y - ry * 0.12]]), lt = path([[bx - sd * rx * 0.05, y - ry * 0.55], [bx - sd * rx * 0.5, y - ry * 0.32], [bx - sd * rx * 0.62, y + ry * 0.15], [bx - sd * rx * 0.36, y + ry * 0.55], [bx - sd * rx * 0.34, y + ry * 0.05]]); sh += fill(cr, E.vig, 0.2 * g) + fill(lt, mix(M.lit, M.q7, 0.4), 0.09 * g * C.L.k); }
  for (const f of folds) sh += wedge(f, C.lw * 1.5, mix(E.vig, M.stitch, 0.5), 0.5) + (f[0] ? fill(rib(f, f.map(([a, b], i, A) => [a + 26 * Math.sin((Math.PI * i) / (A.length - 1)) * sd, b + 12 * Math.sin((Math.PI * i) / (A.length - 1))])), E.vig, 0.2) : "");
  let hemS = ""; if (hem) { const a = E1(1), b = a.map(([x, y], i) => [x, y + hem * (1 + 0.15 * J(i, seed))]), d = rib(a, b); hemS = fill(d, tone("sheet", a[nu][0], a[nu][1])) + line(path(b.map(([x, y]) => [x, y - hem * 0.35]), false), M.sheetD, C.lw * 0.5) + ink(d, 0.75); }
  return { svg: hemS + clip(whole, fills + m + fill(puff, E.vig, 0.14 * shade) + fill(sun, mix(M.q7, M.lit, 0.35), 0.13 * shade) + line(seams, M.stitch, Math.max(2, C.lw * 0.62)) + (stitch ? line(tick, M.stitch, Math.max(1.8, C.lw * 0.5), 0.95) : "") + sh) + (edge ? ink(rim, 0.9) : ""), at: P };
}
// linen: a band between two lines (the turned-back sheet)
function linen(top, bot, { seed = 1, n: N = 9, name = "sheet" } = {}) { const a = sample(top, 5), b = sample(bot, 5), T = lerpLine(a), B = lerpLine(b), d = rib(a, b), Q = (u, v) => { const p = T(u), q = B(u); return [lerp(p[0], q[0], v), lerp(p[1], q[1], v)]; }; let cr = "", sh = "", lt = ""; for (let i = 0; i < N; i++) { const u = (i + 0.5 + 0.35 * J(seed, i)) / N, w = 0.012 + 0.02 * h2(i, seed), l = 0.45 + 0.4 * h2(seed, i + 9), dn = i % 2; cr += wedge(dn ? [Q(u, 0.96), Q(u + w, 1 - l * 0.5), Q(u + 0.4 * w, 1 - l)] : [Q(u, 0.05), Q(u - w, l * 0.5), Q(u + w * 0.6, l)], C.lw * 0.75, M.sheetD); sh += qo([Q(u, 0.98), Q(u + w * 0.9, 0.7), Q(u + w * 0.4, 0.25), Q(u + w * 1.2, 0.6), Q(u + w * 1.5, 0.98)]) + "Z"; }
  sh += rib(range(13).map((i) => Q(i / 12, 0.72 + 0.1 * J(seed + 2, i))), range(13).map((i) => Q(i / 12, 1))); lt = rib(range(13).map((i) => Q(i / 12, 0.08)), range(13).map((i) => Q(i / 12, 0.26 + 0.08 * J(seed, i)))); return fill(d, lit(name, 1.2)) + fill(sh, M.sheetD, 0.34) + fill(lt, M.sheetL, 0.7) + cr + line(path(range(13).map((i) => Q(i / 12, 0.87)), false), M.sheetD, Math.max(1.6, C.lw * 0.35), 0.8) + ink(d, 1); }
// a feather pillow: pulled corners, a seam at the side, creases that run into the dent of the head
function pillowRaw({ x, y, w, h, rot = 0, dent, seed = 1, sag = 0.06 }) {
  const ca = Math.cos(rot * D), sa = Math.sin(rot * D), T = (a, b, c) => { const X = a * w / 2, Y = b * h / 2; return [x + X * ca - Y * sa, y + X * sa + Y * ca, c]; }, d = path([T(-0.99, -0.97, 1), T(-0.6, -0.93 + sag), T(-0.15, -0.98), T(0.35, -0.93 + sag), T(0.76, -0.96), T(0.98, -1.02, 1), T(0.97, -0.45), T(1, 0.2), T(0.99, 0.7), T(1.04, 0.99, 1), T(0.6, 0.95), T(0, 1), T(-0.6, 0.96), T(-1.05, 1.02, 1), T(-0.98, 0.5), T(-0.93, 0), T(-0.95, -0.5)]), G = dent ?? [x, y], L = C.L.x > x ? 1 : -1;
  const under = path([T(-1.03 * L, 1, 1), T(-0.95 * L, 0.2), T(-0.9 * L, -0.6), T(-0.72 * L, -0.3), T(-0.76 * L, 0.35), T(-0.4 * L, 0.72), T(0.25 * L, 0.74), T(0.8 * L, 0.86), T(1 * L, 0.98, 1), T(0, 1)]), glowS = path([T(0.95 * L, -0.92, 1), T(0.94 * L, 0.55), T(0.72 * L, 0.3), T(0.62 * L, -0.4), T(0.2 * L, -0.72), T(0.4 * L, -0.9)]);
  let cr = "", dk = ""; [[-0.94, -0.9], [-0.5, -0.86], [0.12, -0.92], [0.55, -0.86], [0.93, -0.92], [0.95, 0.05], [0.96, 0.88], [0.4, 0.93], [-0.45, 0.93], [-0.95, 0.9], [-0.9, 0.1]].forEach(([a, b], i) => { const p = T(a, b), l = 0.26 + 0.2 * h2(seed, i), q = [lerp(p[0], G[0], l), lerp(p[1], G[1], l)], m = [lerp(p[0], q[0], 0.5) + 0.05 * w * J(seed, i + 5), lerp(p[1], q[1], 0.5) + 0.05 * h * J(seed, i + 8)]; cr += wedge([p, m, q], C.lw * (i % 2 ? 0.7 : 1), mix(M.pillowD, E.ink, 0.42)); if (i % 2 === 0) dk += rib([p, m, q], [p, [m[0] + 0.035 * w, m[1] + 0.05 * h], [q[0] + 0.012 * w, q[1] + 0.02 * h]]); });
  const seam = [T(-0.97 * L, -0.9), T(-0.88 * L, -0.4), T(-0.86 * L, 0.2), T(-0.9 * L, 0.65), T(-0.99 * L, 0.94)];
  return fill(d, lit("pillow", 1.25)) + clip(d, fill(under, M.pillowD, 0.62) + fill(glowS, M.pillowL, 0.55 + 0.3 * C.L.k) + fill(glowS, M.lit, 0.16 * C.L.k) + fill(dk, M.pillowD, 0.45) ) + cr + line(path(seam, false), mix(M.pillowD, E.ink, 0.4), C.lw * 0.45, 0.8) + ink(d, 1.05);
}
// a post with a chamfered top. (x, y) = middle of its top
const postRaw = (x, y0, y1, w, seed = 1, name = "bed") => { const c = w * 0.16, s = C.L.x > x ? 1 : -1, d = path([[x - w / 2, y0 + c, 1], [x - w / 2 + c, y0, 1], [x + w / 2 - c, y0, 1], [x + w / 2, y0 + c, 1], [x + w * 0.49, (y0 + y1) / 2], [x + w / 2, y1, 1], [x - w / 2, y1, 1], [x - w * 0.51, (y0 + y1) / 2]]), dk = dark(name); return fill(d, lit(name, 1.05)) + clip(d, fill(box(x - s * w * 0.5, y0, x - s * w * 0.12, y1), dk, 0.42) + fill(box(x + s * w * 0.3, y0, x + s * w * 0.5, y1), M[name + "L"], 0.55) + fill(box(x - w / 2, y0, x + w / 2, y0 + c * 1.4), M[name + "L"], 0.5) + line(grainD((u, v) => [x - w / 2 + v * w, lerp(y0, y1, u)], 9, seed, 0.35), dk, Math.max(1.4, C.lw * 0.3), 0.6)) + line(`M${pt([x - w / 2, y0 + c * 1.5])}H${f1(x + w / 2)}`, inkC(), C.lw * 0.4, 0.7) + ink(d, 1); };
// head- or footboard seen from the front: two posts, one broad board with a bow, a rail
function boardRaw({ x0, x1, yTop, yPost, yBase, pw, bow = 0.13, seed = 3 }) {
  const w = x1 - x0, P = pw ?? w * 0.08, a = x0 + P * 0.8, b = x1 - P * 0.8, h = yBase - yTop, side = yTop + w * bow * 0.55, T = range(9).map((i) => { const u = i / 8; return [lerp(a, b, u), lerp(side, yTop, Math.sin(Math.PI * clamp(u * 1.04 - 0.02)) ** 0.7)]; }), B = [[a, yBase], [b, yBase]], d = rib(T, B), dk = dark("bed"), P2 = (u, v) => { const t = T[Math.min(8, Math.round(u * 8))]; return [lerp(a, b, u), lerp(t[1], yBase, v)]; };
  const mid = yTop + h * 0.52; let v = fill(d, lit("bed")) + clip(d, fill(rib(T, T.map(([p, q]) => [p, q + h * 0.075])), M.bedL, 0.6) + fill(box(a, mid, b, yBase), dk, 0.18) + fill(rib(T.map(([p, q], i) => [p, q + h * (0.2 + 0.03 * J(i, 3))]), T.map(([p, q], i) => [p, q + h * (0.26 + 0.03 * J(i, 6))])), dk, 0.16) + line(grainD(P2, 46, seed, 0.3), dk, Math.max(1.5, C.lw * 0.32), 0.6) + line(path([[a, mid], [lerp(a, b, 0.5), mid + 3], [b, mid - 2]], false), inkC(), C.lw * 0.7) + fill(box(a, yTop, a + P * 0.55, yBase), E.ink, 0.28) + fill(box(b - P * 0.4, yTop, b, yBase), E.ink, 0.16)) + knot(lerp(a, b, 0.74), yTop + h * 0.3, h * 0.055, 0.02, dk) + knot(lerp(a, b, 0.2), yTop + h * 0.68, h * 0.04, 0.02, dk) + line(path(T.map(([p, q]) => [p, q + h * 0.085]), false), dk, C.lw * 0.4, 0.8) + ink(d, 1);
  // a heart cut by a father who had one evening
  if (seed === 3) { const hx = (a + b) / 2, hy = yTop + h * 0.17, z = h * 0.05; v += line(`M${pt([hx, hy + z])}q${f1(-z * 1.5)} ${f1(-z)} ${f1(-z * 0.9)} ${f1(-z * 1.7)}q${f1(z * 0.6)} ${f1(-z * 0.5)} ${f1(z * 0.9)} ${f1(z * 0.4)}q${f1(z * 0.4)} ${f1(-z * 0.9)} ${f1(z)} ${f1(-z * 0.3)}q${f1(z * 0.5)} ${f1(z * 0.8)} ${f1(-z)} ${f1(z * 1.6)}`, dk, C.lw * 0.7); }
  return v + postRaw(x0 + P / 2, yPost, yBase + 6, P, 4) + postRaw(x1 - P / 2, yPost, yBase + 6, P, 5);
}
// the near long side of the bed: mattress edge, hanging quilt with its hem, rail, leg. y = top edge of the mattress at xa / xb
function bedSideRaw({ xa, xb, ya, yb = ya, s, post = 0, under = 1, top = 0.34, vx = 540, bulge = [], seed = 8, nu, motif }) {
  const drop = s * 0.34, rail = s * 0.5, fl = s * 0.62, up = s * top, X = (x) => vx + (x - vx) * 0.86; let v = "";
  if (under) v += fill(poly([[xa, ya + drop], [xb, yb + drop], [xb, yb + fl], [xa, ya + fl]]), E.ink, 0.82);
  v += timber([xa, ya + (drop + rail) / 2], [xb, yb + (drop + rail) / 2], rail - drop + s * 0.06, { name: "bed", seed: 5 });
  const N = nu ?? Math.max(3, Math.round(Math.abs(xb - xa) / (s * 0.29))), wob = range(N + 1).map((i) => [lerp(xa, xb, i / N), lerp(ya, yb, i / N) + drop * (0.98 + 0.06 * J(seed, i))]);
  if (up > 4) v += quiltRaw({ map: between([[X(xa), ya - up], [X(xb), yb - up]], [[xa, ya], [xb, yb]]), nu: N, nv: Math.max(1, Math.round(up / (s * 0.17))), seed, bulge, edge: 0, motif }).svg;
  v += quiltRaw({ map: between([[xa, ya], [xb, yb]], wob), nu: N, nv: 2, seed: seed + 0.4, hem: s * 0.03, v0: 9, folds: range(Math.round(N / 2)).map((i) => { const x = lerp(xa, xb, (i + 0.6) / (N / 2)); return [[x, ya + 6], [x + s * 0.02, ya + drop * 0.4], [x - s * 0.012, ya + drop * 0.8]]; }), motif }).svg;
  if (post) { const px = post < 0 ? xa : xb; v += postRaw(px, (post < 0 ? ya : yb) - s * 0.36, (post < 0 ? ya : yb) + fl, s * 0.1, 6); }
  return v;
}

// ================================================================ the small things on the walls
function herbsRaw({ x, y, k = 300, n: N = 3, seed = 2 }) { let v = ""; for (let i = 0; i < N; i++) { const bx = x + i * k * 0.17, sw = 0.03 * Math.sin(C.t * 0.7 + i), l = k * (0.3 + 0.07 * h2(seed, i)), by = y + k * 0.05, S = (a, b) => [bx + a * k + sw * b * l, by + b * l], c = [mix(M.q4, M.chink, 0.35), mix(M.q2, M.beam, 0.4), mix(M.q5, M.chink, 0.4)][i % 3]; let st = "", lf = "", lf2 = ""; for (let j = 0; j < 5; j++) { const a = (j - 2) * 0.026, e = S(a * 1.8, 0.95 - 0.08 * Math.abs(j - 2)); st += `M${pt(S(-a * 0.7, -0.08))}Q${pt(S(a * 0.1, 0.12))} ${pt(e)}`; for (let q = 0; q < 6; q++) { const p = S(a * (0.8 + 0.2 * q), 0.34 + q * 0.12), sd = q % 2 ? 1 : -1, z = k * 0.03 * (1.25 - q * 0.1); const leaf = `M${pt(p)}q${f1(sd * z * 0.9)} ${f1(-z * 0.1)} ${f1(sd * z * 1.2)} ${f1(z * 1.1)}q${f1(-sd * z * 0.9)} ${f1(0)} ${f1(-sd * z * 1.2)} ${f1(-z * 1.1)}Z`; if ((q + j) % 3) lf += leaf; else lf2 += leaf; } } v += line(`M${pt([bx, y - k * 0.04])}L${pt(S(0, 0))}`, inkC(), C.lw * 0.5) + line(st, mix(c, E.ink, 0.35), Math.max(1.6, C.lw * 0.5)) + `<path d="${lf}" fill="${c}" stroke="${inkC()}" stroke-width="${f1(Math.max(1, C.lw * 0.28))}"/>` + fill(lf2, mix(c, M.lit, 0.3)) + line(`M${pt(S(-0.028, 0.0))}L${pt(S(0.028, 0.02))}M${pt(S(-0.028, 0.035))}L${pt(S(0.028, 0.045))}`, M.rope, C.lw * 0.8); } return v; }
// a tin lamp without oil: hangs on its ring, glass sooty
function lampRaw({ x, y, k = 300 }) { const u = k * 0.05, g = path([[x - u, y + u * 2.4, 1], [x - u * 1.25, y + u * 3.5], [x - u * 0.95, y + u * 4.7, 1], [x + u * 0.95, y + u * 4.7, 1], [x + u * 1.25, y + u * 3.5], [x + u, y + u * 2.4, 1]]), cap = path([[x - u * 1.2, y + u * 2.4, 1], [x - u * 0.5, y + u * 1.5], [x - u * 0.4, y + u, 1], [x + u * 0.4, y + u, 1], [x + u * 0.5, y + u * 1.5], [x + u * 1.2, y + u * 2.4, 1]]), ft = path([[x - u * 1.1, y + u * 4.7, 1], [x - u * 1.45, y + u * 6, 1], [x + u * 1.45, y + u * 6, 1], [x + u * 1.1, y + u * 4.7, 1]]); return line(`M${pt([x - u * 1.2, y + u * 4.6])}C${pt([x - u * 2.1, y + u * 2])} ${pt([x - u, y])} ${pt([x, y])}S${pt([x + u * 2.1, y + u * 2])} ${pt([x + u * 1.2, y + u * 4.6])}`, inkC(), C.lw * 0.7) + fill(g, mix(M.night2, M.wall, 0.45)) + fill(path([[x - u * 0.7, y + u * 2.7], [x - u * 0.8, y + u * 4], [x - u * 0.35, y + u * 3.5]]), M.cold, 0.6) + fill(path([[x - u * 0.9, y + u * 2.5], [x + u * 0.9, y + u * 2.5], [x + u * 0.4, y + u * 3.2], [x - u * 0.5, y + u * 3]]), M.soot, 0.7) + ink(g, 0.6) + fill(cap + ft, mix(M.iron, M.ironL, 0.35)) + fill(box(x + u * 0.35, y + u * 4.9, x + u * 0.8, y + u * 5.8), M.ironL, 0.7) + ink(cap, 0.6) + ink(ft, 0.6); }
// two pegs and the pale shape of the rifle that was sold
function rackRaw({ x, y, k = 300 }) { const w = k * 0.86, d = path([[x, y + k * 0.03, 1], [x + w * 0.2, y - k * 0.012], [x + w * 0.34, y - k * 0.022], [x + w, y - k * 0.03, 1], [x + w, y - k * 0.012, 1], [x + w * 0.4, y + k * 0.008], [x + w * 0.24, y + k * 0.03], [x + w * 0.02, y + k * 0.085, 1]]); let v = fill(d, M.wallL, 0.4) + line(d, M.wallL, C.lw * 0.35, 0.5); for (const u of [0.24, 0.74]) { const px = x + w * u, p = path([[px - k * 0.022, y - k * 0.02, 1], [px - k * 0.018, y + k * 0.09, 1], [px + k * 0.04, y + k * 0.085, 1], [px + k * 0.062, y - k * 0.005], [px + k * 0.036, y - k * 0.01], [px + k * 0.018, y + k * 0.045], [px + k * 0.016, y - k * 0.02, 1]]); v += fill(p, tone("beamL", px, y)) + ink(p, 0.65); } return v; }
// Ada's charcoal on the log: she, Pa, three dogs. k = px per metre
function drawingRaw({ x, y, k = 300 }) { const u = k * 0.021, m = (a, b) => pt([x + a * u, y + b * u]), man = (a, h, r) => el(x + a * u, y - h * u, r * u, r * u * 1.08) + `M${m(a, -h + r)}L${m(a + 0.2, -h * 0.38)}M${m(a + 0.2, -h * 0.38)}L${m(a - 1.1, 0)}M${m(a + 0.2, -h * 0.38)}L${m(a + 1.3, 0.1)}M${m(a, -h * 0.68)}L${m(a - 2, -h * 0.5)}M${m(a, -h * 0.68)}L${m(a + 2, -h * 0.52)}`, dog = (a) => `M${m(a, -1.4)}L${m(a + 2.6, -1.5)}M${m(a + 0.2, -1.4)}L${m(a, 0)}M${m(a + 0.8, -1.4)}L${m(a + 0.9, 0)}M${m(a + 2, -1.5)}L${m(a + 1.9, 0)}M${m(a + 2.6, -1.5)}L${m(a + 2.7, 0)}M${m(a, -1.4)}Q${m(a - 0.9, -1.8)} ${m(a - 0.8, -2.9)}M${m(a + 2.6, -1.5)}L${m(a + 2.9, -2.6)}` + el(x + (a + 3.3) * u, y - 2.7 * u, u * 0.62, u * 0.55) + `M${m(a + 3, -3.1)}L${m(a + 2.6, -2.3)}`; const d = man(0, 6, 1) + `M${m(-1, -6.4)}Q${m(-1.7, -5.4)} ${m(-1.5, -4.3)}M${m(1, -6.4)}Q${m(1.7, -5.4)} ${m(1.5, -4.3)}M${m(-1.3, -2.4)}L${m(1.6, -2.4)}` + man(5, 8.6, 1.2) + `M${m(4, -7.8)}Q${m(5, -5.8)} ${m(6, -7.8)}M${m(4.4, -7.4)}L${m(4.7, -6.8)}M${m(5.4, -7.4)}L${m(5.2, -6.6)}` + dog(8.6) + dog(13.6) + dog(18.6) + `M${m(-3, 0.5)}Q${m(10, 0)} ${m(23.5, 0.6)}`; return line(d, mix(E.ink, M.wallD, 0.12), Math.max(1.6, u * 0.34), 0.9) + line(d, M.chink, Math.max(0.8, u * 0.14), 0.22); }
function shelfRaw({ x, y, k = 300, w = 0.9 }) { const W = k * w, u = k * 0.052; let v = fill(box(x, y + k * 0.02, x + W, y + k * 0.1), E.ink, 0.3) + timber([x, y], [x + W, y], k * 0.045, { seed: 5 }); [0.12, 0.3, 0.52, 0.86].forEach((p, i) => { const a = x + W * p, h = u * [2.4, 1.6, 2, 1.7][i], b = y - k * 0.022, d = path([[a - u, b, 1], [a - u * 1.05, b - h * 0.7], [a - u * 0.6, b - h, 1], [a + u * 0.6, b - h, 1], [a + u * 1.05, b - h * 0.7], [a + u, b, 1]]), c = ["bowl", "stone", "q3", "spoon"][i]; v += fill(d, mix(tone(c === "q3" ? M.q3 : c, a, b), M.beam, 0.2)) + fill(box(a + u * 0.35, b - h * 0.8, a + u * 0.75, b - h * 0.1), M.lit, 0.22 * lum(a, b)) + ink(d, 0.55); }); return v; }
// Pa's coat and Ada's little one, a scarf
function coatsRaw({ x, y, k = 300 }) { let v = timber([x - k * 0.1, y], [x + k * 0.75, y], k * 0.05, { seed: 8 }); [[0.1, 0.95, "wool", 0.2], [0.47, 0.58, "q1", 0.14]].forEach(([a, l, c, w], i) => { const cx = x + a * k, T = (p, q) => [cx + p * w * k, y + q * l * k], d = path([[...T(-0.16, 0.02), 1], T(-0.8, 0.12), T(-1.05, 0.62), [...T(-0.72, 0.66), 1], T(-0.6, 0.4), [...T(-0.86, 1), 1], T(0, 1.02), [...T(0.84, 0.99), 1], T(0.6, 0.4), [...T(0.76, 0.67), 1], T(1.06, 0.62), T(0.8, 0.12), [...T(0.16, 0.02), 1]]), b = mix(tone(M[c], cx, y + l * k * 0.5), M.wallD, 0.3); v += fill(d, b) + fill(path([T(-0.1, 0.1), T(-0.5, 0.5), T(-0.8, 0.99), T(-0.1, 1), T(-0.2, 0.5)]), E.ink, 0.26) + line(`M${pt(T(0.03, 0.08))}L${pt(T(0.05, 1))}M${pt(T(0.35, 0.5))}L${pt(T(0.45, 0.95))}M${pt(T(-0.6, 0.4))}L${pt(T(-0.55, 0.25))}`, inkC(), C.lw * 0.45, 0.8) + ink(d, 0.8) + fill(el(cx, y, k * 0.02), M.ironL); void i; }); return v; }
function snowshoeRaw({ x, y, k = 300, rot = 12 }) { const h = k * 0.42, w = k * 0.13, d = path([[x, y - h, 0], [x + w, y - h * 0.45], [x + w * 0.8, y + h * 0.3], [x, y + h, 1], [x - w * 0.8, y + h * 0.3], [x - w, y - h * 0.45]]); let g = ""; for (let i = -7; i < 8; i++) g += `M${pt([x - w * 1.2, y + i * h * 0.13])}l${f1(w * 2.4)} ${f1(h * 0.24)}M${pt([x + w * 1.2, y + i * h * 0.13])}l${f1(-w * 2.4)} ${f1(h * 0.24)}`; return `<g transform="rotate(${rot} ${f1(x)} ${f1(y)})">` + clip(d, line(g, M.ropeD, Math.max(1.5, C.lw * 0.35), 0.9)) + line(d, inkC(), k * 0.05) + line(d, M.haft, k * 0.026) + "</g>"; }
const nailRaw = (x, y, k) => fill(path([[x - k * 0.018, y - k * 0.016], [x + k * 0.02, y - k * 0.018], [x + k * 0.022, y + k * 0.012], [x - k * 0.014, y + k * 0.016]]), M.ironL) + ink(path([[x - k * 0.018, y - k * 0.016], [x + k * 0.02, y - k * 0.018], [x + k * 0.022, y + k * 0.012], [x - k * 0.014, y + k * 0.016]]), 0.5) + line(`M${pt([x, y + k * 0.015])}v${f1(k * 0.03)}`, dark(), C.lw * 0.5, 0.6);
const smallCollar = (x, y, k, n) => { const r = k * 0.075, d = path([[x, y], [x + r * 0.75, y + r * 0.8], [x + r * 0.7, y + r * 1.9], [x, y + r * 2.4], [x - r * 0.7, y + r * 1.9], [x - r * 0.75, y + r * 0.8]]); return line(d, inkC(), k * 0.05) + line(d, M["coll" + n], k * 0.028) + fill(box(x - r * 0.25, y + r * 2.1, x + r * 0.3, y + r * 2.65), M.buckle) + ink(box(x - r * 0.25, y + r * 2.1, x + r * 0.3, y + r * 2.65), 0.4); };

// ================================================================ the room by views
const MN = Object.keys(TP.MOODS), byMood = (T) => { const [a, b, u] = TP.moodNow(); return lerp(T[MN.indexOf(a)], T[MN.indexOf(b)], u); };
//                 fire  eve  embers blue last  grey gold
const AMB = [0.13, 0.17, 0.16, 0.3, 0.05, 0.5, 0.24], KEY = [1, 0.92, 0.88, 0.75, 0.7, 0.75, 0.86], RAD = [1, 1, 1.1, 1, 0.8, 1, 1], COLD = [0, 0, 0.08, 0.85, 0.05, 1, 1];     // COLD: 0 = the hearth is the main light, 1 = window / door
// st by shot (PL.STATE)
const DEF = [[5, { fire: 1, door: 1, wood: 8, collars: 0, drift: 0.12 }], [6, { fire: 0.8, door: 0, wood: 8, collars: 0, drift: 0.2 }], [11, { fire: 1, door: 0, wood: 5, collars: 0, drift: 0.25 }], [12, { fire: 0.15, door: 0, wood: 5, collars: 1, drift: 0.52 }], [14, { fire: 0.35, door: 0, wood: 4, collars: 1, drift: 0.56 }], [15, { fire: 0.12, door: 0, wood: 2, collars: 2, drift: 0.66 }], [18, { fire: 0.12, door: 0, wood: 2, collars: 2, drift: 0.74 }], [24, { fire: 0.22, door: 0, wood: 0, collars: 3, drift: 0.82 }], [99, { fire: 0.1, door: 1, wood: 0, collars: 3, drift: 0.16 }]];
const OWNST = { "15a": { fire: 0.35, collars: 1 }, "9b": { crack: 90 }, "11b": { door: 1 }, "16a": { crack: 74 }, "16b": { crack: 60 }, "18b": { door: 1 } };
const MOOD_OF = [[5, "fire"], [6, "eve"], [11, "fire"], [12, "grey"], [14, "embers"], [15, "grey"], [18, "blue"], [24, "last"], [99, "gold"]];
export const moodOf = (shot) => (String(shot) === "15a" ? "embers" : MOOD_OF.find(([m]) => parseInt(shot) <= m)[1]);
export const shotOf = (view) => (/\d+[a-c]?/.exec(PL.VIEWS[view].shots) ?? ["1"])[0];
export const stateOf = (shot) => ({ ...DEF.find(([m]) => parseInt(shot) <= m)[1], ...(OWNST[shot] ?? {}) });

// one flat picture of a wall and the floor in front of it. x = px of metre 0 of the wall, y = where it meets the floor
function room(o, st, at) {
  const { s, x, y, hz, vx = 540, roof = null, beams = [], left = -60, right = 1140, seed = 1, floorW = s * 0.42 } = o, X = (m) => x + m * s, Y = (m) => y - m * s, top = roof ?? Math.min(-60, Y(2.7)); let v = "";
  const yW = y > 1990 ? 1990 : y, L = 0.212 * s, n = Math.max(2, Math.ceil((y - top) / L));
  v += logsRaw([[left, y - n * L], [right, y - n * L], [right, y], [left, y]], { n, seed, grain: o.grain }); void yW;
  if (o.cornerR) { v += logsRaw([[o.cornerR, y - n * L], [o.cornerR + 900, y - n * L - (o.slant ?? 60) * 3], [o.cornerR + 900, y + (o.slant ?? 60) * 3], [o.cornerR, y]], { n, seed: seed + 5, grain: o.grain ?? 0.6 }) + `<rect x="${o.cornerR - 90}" y="${f1(top)}" width="1300" height="${f1(y - top)}" fill="${side(E.ink, 0, 0.34, o.cornerR - 90, o.cornerR)}"/>` + cornerRaw(o.cornerR, y - n * L, y, L, seed); }
  if (o.cornerL) { v += logsRaw([[o.cornerL - 900, y - n * L - (o.slant ?? 60) * 3], [o.cornerL, y - n * L], [o.cornerL, y], [o.cornerL - 900, y + (o.slant ?? 60) * 3]], { n, seed: seed + 6, grain: o.grain ?? 0.6 }) + `<rect x="${o.cornerL - 1200}" y="${f1(top)}" width="1290" height="${f1(y - top)}" fill="${side(E.ink, 0.34, 0, o.cornerL, o.cornerL + 90)}"/>` + cornerRaw(o.cornerL, y - n * L, y, L, seed + 2); }
  if (roof !== null) v += roofRaw({ y: roof, vx, hz, beams, w: s * 0.2, hb: s * 0.12, tie: o.tie });
  if (y < 1960) v += boardsRaw({ y0: y, hz, vx, w: o.boardW ?? Math.min(420, floorW * ((1980 - hz) / Math.max(60, y - hz)) * 0.36), seed: seed + 2, dust: 1 - C.soft, sh: o.pan ? (o.pan * (1980 - hz)) / (y - hz) : 0 });
  if (o.win) { const w = Array.isArray(o.win) ? o.win : [X(1.65), Y(1.70), X(2.45), Y(0.84)], W2 = windowRaw({ x0: w[0], y0: w[1], x1: w[2], y1: w[3], s, drift: st.drift, seed: 4 }); v += W2.svg; at.window = { x: (w[0] + w[2]) / 2, y: (w[1] + w[3]) / 2, hole: W2.hole }; }
  for (const [kind, a, b, k, e] of o.things ?? []) { const fn = { herbs: herbsRaw, lamp: lampRaw, rack: rackRaw, drawing: drawingRaw, shelf: shelfRaw, coats: coatsRaw, shoes: snowshoeRaw }[kind]; if (on(a - (k ?? s), b - (k ?? s), a + (k ?? s), b + (k ?? s))) v += fn({ x: a, y: b, k: k ?? s, ...(e ?? {}) }); }
  if (o.nails !== 0 && (o.nails || o.door)) { const nl = o.nails ?? [[X(1.12), Y(1.7)], [X(1.29), Y(1.7)], [X(1.46), Y(1.7)]]; at.nails = nl; nl.forEach(([a, b], i) => { if (!on(a, b, a, b)) return; v += nailRaw(a, b, s); if (o.collars !== 0 && i < st.collars) v += smallCollar(a, b, s, i + 1); }); }
  if (o.door) { const d = Array.isArray(o.door) ? o.door : [X(0), Y(1.82), X(0.95), Y(0)], R = doorRaw({ x0: d[0], y0: d[1], x1: d[2], y1: d[3], open: st.door, crack: st.crack ?? 0, hz, vx, post: o.post, dens: o.dens, heap: o.leafMid ? 0 : 1 }); v += R.back + R.frame; if (!o.leafMid) v += R.leaf; at.leaf = R.leaf; at.door = { hole: R.hole, x0: d[0], y0: d[1], x1: d[2], y1: d[3], edge: R.edge, latch: R.latch }; }
  if (o.hearth) { const h = o.hearth, H = hearthRaw({ power: st.fire, wood: st.wood, ...h }); v += h.skew ? `<g transform="matrix(1 ${h.skew} 0 1 0 ${f1(-h.skew * h.x)})">${H.svg}</g>` : H.svg; at.fire = { x: H.light.x, y: H.light.y }; at.light = H.k; }
  if (o.gap) { const G = gapRaw({ hz, vx, ...o.gap }); v += G.svg; at.gap = { ...o.gap, hole: G.hole }; at.gapClip = G.clip; }
  if (C.soft) v += `<rect x="-60" y="-60" width="1200" height="2040" fill="${mix(M.wallD, M.wall, 0.4)}" opacity="${r2(C.soft * 0.2)}"/>`;
  return v;
}
const FOLD = { top: [[-70, 1425], [0, 1405], [70, 1362], [290, 1322], [545, 1312], [860, 1332], [1030, 1380], [1150, 1430]], bot: [[-70, 1482], [0, 1470], [280, 1428], [545, 1414], [800, 1418], [1080, 1450], [1150, 1464]] };
// a bed that fills the lower half: pillow, sheet, quilt, all from one place (TWO, ADA, OW, SHOUT and BED share it). z = zoom about BED's numbers
function bedFront({ dx = 0, dy = 0, z = 1, bulge, nv = 4, st }) {
  const y1 = 1330 + (1995 - 1330 - dy) / z, T = ([x, y]) => [540 + (x - 540) * z + dx, 1330 + (y - 1330) * z + dy], top = FOLD.top.map(T), bot = FOLD.bot.map(T), Q = quiltRaw({ map: between(bot, [T([-250, y1]), T([540, y1 + 8]), T([1330, y1])], 1.12), nu: 8, nv, cols: COLS, motif: 0.33, bulge: st.bulge ?? bulge.map(([a, b, c, d, e]) => [...T([a, b]), c * z, d * z, e * z]), folds: [[[300, 1470], [250, 1600], [262, 1760]], [[800, 1480], [850, 1620], [838, 1790]], [[620, 1700], [600, 1800], [630, 1930]]].map((f) => f.map(T)) });
  return { svg: Q.svg + linen(top, bot, { seed: 4 }), at: Q.at, clip: poly([...sample(bot, 4), [1400, 2400], [-300, 2400]]), T };
}
const mattress = (T = (p) => p) => { const d = path([[130, 1205], [540, 1185], [950, 1205], [1000, 1250], [1050, 1335], [1130, 1470], [540, 1500], [-50, 1470], [30, 1335], [80, 1250]].map(T)); return fill(d, lit("sheet", 1.15)) + clip(d, fill(path([[60, 1210], [200, 1220], [175, 1300], [260, 1400], [-60, 1480]].map(T)), M.sheetD, 0.5) + [[[60, 1330], [130, 1300], [210, 1330]], [[40, 1380], [140, 1355], [260, 1370]], [[1010, 1320], [940, 1300], [880, 1330]], [[1050, 1390], [960, 1350], [870, 1372]]].map((q) => wedge(q.map(T), C.lw * 0.9, M.sheetD)).join("")) + ink(d, 1); };

// a view of one wall, by metres. BW back wall (x = left edge of the door), HW hearth wall (x = middle of the fire), FW front wall
const BW = (s, x, y, o = {}) => ({ s, x, y, door: 1, win: 1, cold: [x + s * 0.47, y - s], fire: [1350, y - s * 0.3], ...o, things: o.only ?? [["rack", x + s * 0.06, y - s * 2.12, s], ["drawing", x + s * 1.06, y - s * 0.62, s], ["herbs", x + s * 2.62, y - s * 2.1, s], ["lamp", x + s * 1.56, y - s * 2.3, s], ...(o.things ?? [])] });
const HW = (s, x, y, o = {}) => ({ s, x, y, fire: [x, y - s * 0.25], cold: [-260, y - s * 1.2], seed: 3, ...o, hearth: { x, y, s, ...(o.h ?? {}) }, things: [["lamp", x - s * 1.02, y - s * 1.95, s], ["herbs", x + s * 0.92, y - s * 1.98, s], ["shoes", x + s * 1.75, y - s * 1.3, s], ["shelf", x - s * 2.1, y - s * 1.35, s], ...(o.things ?? [])] });
const FW = (s, x, y, o = {}) => ({ s, x, y, fire: [-200, y], cold: [540, -300], seed: 6, ...o, things: [["shelf", x, y - s * 1.5, s], ["coats", x + s * 1.18, y - s * 1.66, s], ["shoes", x + s * 2.35, y - s * 1.3, s], ["lamp", x + s * 2.85, y - s * 1.95, s], ...(o.things ?? [])] });
const bedded = (bf, B, P) => ({ mid: (st, at) => { at.headboard = { y: B.yTop, x0: B.x0, x1: B.x1 }; at.pillow = { x: P.x, y: P.y }; const T = ([x, y]) => [540 + (x - 540) * (bf.z ?? 1) + (bf.dx ?? 0), 1330 + (y - 1330) * (bf.z ?? 1) + (bf.dy ?? 0)]; return boardRaw(B) + mattress(T) + pillowRaw({ ...P, dent: st.dent ?? P.dent }); }, front: (st, at) => { const q = bedFront({ st, bulge: [[540, 1610, 230, 300, 46]], ...bf }); at.quilt = q.at; at.foldClip = q.clip; at.fold = q.T([540, 1330])[1]; return q.svg; } });
const cloth = (a, b, nu, nv, st, o = {}) => quiltRaw({ map: between(a, b, 1.15), nu, nv, seed: 6, bulge: st.bulge ?? [], ...o });
const GP = (x, y, w, h) => ({ x, y, w, h });
const MORE = {
  ADA: (st) => ({ ...BW(250, -20, 800, { hz: 500, roof: 120, beams: [250, 640], soft: 0.25, post: 30, fire: [1240, 760], lw: 6 }), ...bedded({ z: 1.25, dy: 250, nv: 2 }, { x0: -60, x1: 1140, yTop: 800, yPost: 800, yBase: 1360, pw: 96 }, { x: 500, y: 1130, w: 960, h: 640, dent: [450, 1080] }) }),
  TWO: () => ({ ...BW(380, -250, 1060, { soft: 0.2, hz: 700, fire: [1250, 900], lw: 6, things: [["herbs", 860, 230, 380]] }), ...bedded({ z: 1.12, dy: 350, nv: 2 }, { x0: -30, x1: 1110, yTop: 1010, yPost: 1010, yBase: 1590, pw: 90 }, { x: 450, y: 1420, w: 860, h: 500, dent: [430, 1380] }) }),
  OW: () => ({ ...BW(300, -170, 830, { hz: 520, roof: 90, beams: [200, 700], soft: 0.25, post: -100, fire: [1300, 700], cold: [540, 480], lw: 6 }), ...bedded({ z: 1.25, dy: 280, nv: 2 }, { x0: -60, x1: 1140, yTop: 760, yPost: 750, yBase: 1360, pw: 96 }, { x: 540, y: 1120, w: 960, h: 680, dent: [540, 1010] }) }),
  ABOVE: () => ({ ...BW(420, -900, 380, { hz: -300, door: 0, win: 0, soft: 0.2, fire: [1300, 1000], cold: [-200, 500], lw: 6 }), ...bedded({ z: 1.15, dy: -90, nv: 5 }, { x0: -40, x1: 1120, yTop: 250, yPost: 200, yBase: 900, pw: 90 }, { x: 525, y: 880, w: 900, h: 560, dent: [520, 930] }) }),
  SHOUT: () => ({ ...BW(400, -420, 1700, { hz: 1500, door: 0, roof: 520, beams: [180, 560, 930], fire: [1240, 1300], cold: [390, 1100], soft: 0.15 }), mid: (st, at) => { at.headboard = { y: 1390, x0: 40, x1: 1040 }; return boardRaw({ x0: 20, x1: 1060, yTop: 1390, yPost: 1370, yBase: 1990, pw: 84 }) + pillowRaw({ x: 540, y: 1790, w: 640, h: 300 }); } }),
  ARM: () => ({ ...HW(420, 800, 560, { hz: 300, soft: 0.35, fire: [900, 480], lw: 6 }), after: (st, at) => { const q = cloth([[-90, 640], [540, 610], [1170, 560]], [[-320, 2000], [540, 2010], [1400, 2000]], 6, 5, st, { folds: [[[300, 700], [270, 860], [320, 1030]], [[860, 720], [900, 900], [860, 1100]]] }); at.quilt = q.at; return boardRaw({ x0: -80, x1: 1160, yTop: 480, yPost: 380, yBase: 660, pw: 90, seed: 9 }) + q.svg; } }),
  STUMP: () => ({ ...HW(500, 180, 1330, { hz: 900, soft: 0.35, lw: 6, h: { pan: 0 } }), after: () => timber([1010, -90], [1010, 2000], 300, { name: "bed", seed: 4 }) + fill(box(856, -60, 890, 1990), M.bedL, 0.35) + postRaw(866, 420, 1990, 104, 6) }),
  MOUTH: () => ({ ...BW(520, -1240, 2350, { hz: 1500, door: 0, roof: 560, beams: [120, 560, 1000], soft: 0.3, fire: [1300, 1300], cold: [-150, 900], lw: 6}) }),
  CATCH: () => ({ ...BW(330, -40, 1590, { hz: 1500, door: 0, roof: 520, beams: [230, 560, 880], cornerL: 150, cornerR: 905, slant: -80, win: [300, 800, 580, 1060], fire: [1080, 1450], cold: [440, 930], only: [["herbs", 640, 760, 300], ["lamp", 215, 700, 330]], boardW: 300, grain: 0.15 }), after: (st, at) => { const H = hearthRaw({ x: 1090, y: 1600, s: 420, power: st.fire, wood: st.wood, woodAt: [10, 1880], fx: -0.1, pan: -0.45, chim: 0.42 }); at.fire = { x: H.light.x, y: H.light.y }; at.light = H.k; return boardRaw({ x0: 100, x1: 470, yTop: 1170, yPost: 1180, yBase: 1480, pw: 44 }) + bedSideRaw({ xa: 130, xb: 800, ya: 1440, s: 330, post: 1, top: 0.24 }) + H.svg; } }),
  TABLE: () => ({ ...HW(290, 520, 1010, { roof: 250, beams: [180, 540, 900], gap: GP(500, 1190, 330, 84) }) }),
  GAPT: () => ({ ...HW(400, 230, 640, { gap: GP(470, 1330, 560, 170), lw: 6 }) }),
  TAIL: () => ({ ...HW(470, 860, 590, { gap: GP(980, 800, 330, 80), lw: 6 }) }),
  EAT: () => ({ ...HW(420, 190, 1180, { soft: 0.15 }) }),
  OVER: () => ({ ...HW(400, 940, 1400, { things: [["shelf", 60, 1010, 400]] }) }),
  SPOON: () => ({ ...HW(600, 150, 1330, { soft: 0.4, hz: 900, lw: 6, r: 1200 }) }),
  DEAL: () => ({ ...HW(500, 520, 1580, { soft: 0.2, hz: 1100, lw: 6 }) }),
  POINT: (st) => { const p = st.pan ?? 0; return { ...BW(420, 30 - p, 1480, { hz: 900, left: -100 - p, right: 3300 - p, pan: p, fire: [2860 - p, 1370], cold: [375 - p, 1000], things: [["coats", 1390 - p, 790, 400], ["herbs", 2300 - p, 610, 420], ["lamp", 2200 - p, 640, 420]] }), hearth: { x: 2860 - p, y: 1480, s: 420, pan: -0.5 } }; },
  PAMOUTH: () => ({ ...HW(740, 90, 1560, { soft: 0.4, hz: 900, lw: 6 }) }),
  LAP: () => ({ ...HW(380, 620, 1290, { hz: 800 }) }),
  POUR: () => ({ ...HW(330, 900, 790, { gap: GP(560, 1430, 520, 150) }), after: () => boardRaw({ x0: -330, x1: 262, yTop: 820, yPost: 800, yBase: 1160, pw: 62, seed: 9 }) }),
  ROPE: () => ({ ...BW(821, 150, 1560, { win: 0, door: [150, 330, 930, 1560], post: 300, cold: [540, 900], lw: 6, dens: 1.2 }) }),
  TRUNK: () => ({ ...BW(325, 160, 860, { win: [700, 330, 960, 600], gap: GP(300, 1560, 520, 150), cornerR: 1062, cold: [830, 470] }) }),
  WOOL: () => ({ ...BW(430, -760, 1500, { door: 0, win: [440, 220, 750, 540], cold: [595, 400], fire: [1300, 1300], things: [["drawing", 60, 470, 430]] }), after: (st, at) => { at.bed = { y: 1500 }; return bedSideRaw({ xa: -90, xb: 1170, ya: 1500, s: 520, top: 0.5, bulge: st.bulge }); } }),
  ELBOWS: () => ({ ...HW(330, 330, 800, { gap: GP(520, 1210, 520, 140) }), after: (st, at) => { at.bed = { x0: 760, y: 1040 }; return bedSideRaw({ xa: 762, xb: 1200, ya: 1040, s: 520, post: -1, top: 0.3 }); } }),
  FINGERS: () => ({ ...HW(900, -300, 620, { hz: 200, fire: [-160, 1100], cold: [1300, 200], lw: 7, h: { pan: 0 }, gap: GP(330, 1560, 900, 230) }), after: (st, at) => { at.bed = { y: 600 }; const q = cloth([[-90, -90], [540, -80], [1170, -90]], [[-90, 590], [200, 612], [540, 596], [860, 618], [1170, 600]], 5, 3, st, { hem: 30, folds: [[[250, -40], [236, 240], [262, 560]], [[820, -40], [846, 260], [820, 570]]] }); return fill(poly([[-60, 560], [1140, 560], [1140, 850], [-60, 830]]), E.ink, 0.8) + timber([-90, 640], [1170, 645], 120, { name: "bed", seed: 5 }) + q.svg; } }),
  BOWL2: () => ({ ...HW(420, 780, 1010, { soft: 0.15 }) }),
  LICK: () => ({ ...HW(500, 860, 880, { hz: 520, soft: 0.25, gap: GP(520, 1560, 820, 230), lw: 6 }) }),
  RIM: () => ({ ...HW(640, 930, 1180, { hz: 700, soft: 0.45, lw: 6 }) }),
  COLLAR: () => ({ ...HW(500, 890, 620, { gap: GP(480, 900, 420, 110), lw: 6 }) }),
  TEETH: () => ({ ...HW(420, 70, 1200, { soft: 0.15, cold: [1300, 500] }) }),
  WONT: () => ({ ...FW(330, 60, 940, { hz: 700, roof: 130, beams: [220, 560, 890] }), front: (st, at) => { const q = cloth([[-90, 1610], [540, 1580], [1170, 1612]], [[-260, 2010], [1340, 2010]], 7, 2, st); at.quilt = q.at; at.fold = 1590; return q.svg; } }),
  CRACK: () => ({ ...BW(1050, -400, 1560, { hz: 900, win: 0, nails: 0, door: [-400, -351, 600, 1560], cold: [560, 930], fire: [1300, 1500], lw: 7, coldR: 620, things: [["coats", 740, 330, 700]] }) }),
  DOWN: () => ({ ...BW(560, -240, 1500, { hz: 900, soft: 0.15, cold: [270, 800], fire: [1300, 1300], lw: 6 }) }),
  HUGDOG: () => ({ ...BW(340, 50, 1010, { cornerR: 1050, cold: [760, 600] }) }),
  PULL: () => ({ ...BW(360, 640, 1080, { cornerL: 575, cold: [810, 700], fire: [-250, 900] }) }),
  LOOKBACK: () => ({ ...BW(737, 190, 1560, { win: 0, door: [190, 330, 890, 1560], post: 330, leafMid: 1, cold: [540, 900], lw: 6 }) }),
  NAILS: () => ({ ...BW(1500, -1400, 2700, { hz: 900, door: 0, win: 0, collars: 0, nails: 0, fire: [120, 1700], cold: [-150, 500], lw: 7, grain: 3, only: [] }) }),   // bare wood: the collars bring their nails, 19a draws Ada's drawing itself
  FOOTEND: () => ({ ...FW(330, 50, 1010, { roof: 160, beams: [220, 560, 900], fire: [-120, 1000] }), mid: (st, at) => { at.footboard = { y: 1130 }; const q = cloth([[140, 1350], [540, 1340], [940, 1350]], [[-240, 2010], [540, 2015], [1320, 2010]], 6, 4, st); at.quilt = q.at; return boardRaw({ x0: 90, x1: 990, yTop: 1130, yPost: 1085, yBase: 1420, pw: 76, seed: 9 }) + q.svg; } }),
  TAKE: () => ({ ...HW(400, 930, 1230, {}), after: (st, at) => { at.bed = { y: 1330 }; return bedSideRaw({ xa: -90, xb: 640, ya: 1390, s: 470, post: 1, top: 0.4 }); } }),
  SMELL: () => ({ ...HW(620, 570, 1560, { soft: 0.4, hz: 1000, lw: 6 }) }),
  DRAG: () => ({ ...HW(320, 860, 820, { gap: GP(900, 1500, 520, 150) }), after: (st, at) => { at.bed = { y: 1080 }; return bedSideRaw({ xa: -90, xb: 545, ya: 1080, s: 420, post: 1, top: 0.5 }); } }),
  HEAD: () => ({ ...HW(480, 900, 1330, { soft: 0.25, hz: 900, lw: 6 }) }),
  JUMP: () => ({ ...HW(330, 850, 1000, { gap: GP(600, 1270, 420, 110) }), front: (st, at) => { const q = cloth([[-90, 1640], [540, 1610], [1170, 1642]], [[-260, 2010], [1340, 2010]], 7, 2, st); at.quilt = q.at; return q.svg; } }),
  BACK: () => ({ ...HW(430, 700, 1300, { soft: 0.2, hz: 860 }) }),
  SMILE: () => ({ ...HW(600, 150, 1420, { soft: 0.4, hz: 900, lw: 6 }) }),
  GONE: () => ({ ...HW(330, 900, 790, { gap: GP(560, 1300, 520, 150) }), after: () => boardRaw({ x0: -330, x1: 262, yTop: 820, yPost: 800, yBase: 1160, pw: 62, seed: 9 }) }),
  HOLD: () => ({ ...HW(380, 880, 1130, {}), after: (st, at) => { at.bed = { y: 1270 }; return bedSideRaw({ xa: -90, xb: 640, ya: 1270, s: 500, post: 1, top: 0.36 }); } }),
  MORNING: () => ({ ...BW(1010, 60, 1640, { win: 0, door: [60, 200, 1020, 1640], post: 210, cold: [560, 800], lw: 6, sun: [560, 900, 700, -1] }) }),
  SILL: () => ({ ...BW(1390, -120, 1400, { win: 0, door: [-120, -1100, 1200, 1400], post: 930, cold: [540, 700], lw: 7, sun: 0 }) }),
  PADOOR: () => ({ ...BW(779, 170, 1700, { win: 0, door: [170, 180, 910, 1700], post: 780, cold: [560, 800], lw: 6, sun: [560, 900, 600, -1] }) }),
  PINCH: () => ({ ...BW(400, -900, -100, { hz: -400, door: 0, win: 0, cold: [200, 200], lw: 7, sun: 0 }), ...bedded({ z: 1.5, dy: -640, nv: 6 }, { x0: -200, x1: 1280, yTop: -200, yPost: -200, yBase: 200, pw: 90 }, { x: 560, y: 330, w: 1050, h: 560, dent: [560, 300] }) }),
};
const VW = {
  BED: (st0) => ({ s: 301, x: 64, y: 812, hz: 620, roof: 108, beams: [225, 490, 752], cornerR: 965, fire: [1130, 800], cold: st0.door > 0.05 ? [207, 560] : [680, 430], lw: 5, win: [560, 300, 800, 560], nails: [[400, 300], [452, 300], [504, 300]], door: [64, 264, 350, 812], post: 128,
    things: [["rack", 82, 190, 290], ["drawing", 392, 640, 215], ["herbs", 850, 196, 270], ["lamp", 520, 128, 330]], hearth: { x: 1108, y: 884, s: 330, fx: byMood([-0.12, -0.12, -0.12, -0.12, -0.24, -0.12, -0.12]), pan: -0.22, woodAt: [1034, 1085] },
    mid: (st) => boardRaw({ x0: 79, x1: 1007, yTop: 830, yPost: 838, yBase: 1257, pw: 74 }) + mattress() + pillowRaw({ x: 545, y: 1160, w: 600, h: 312, dent: st.dent ?? [550, 1130] }),
    front: (st, at) => { const q = bedFront({ st, bulge: [[540, 1610, 230, 300, 46], [560, 1880, 250, 170, 34]] }); at.quilt = q.at; at.foldClip = q.clip; at.fold = 1330; at.headboard = { y: 830, x0: 79, x1: 1007 }; at.pillow = { x: 545, y: 1160 }; return q.svg; } }),
...MORE,
  RISE: () => ({ custom: rise, hz: 1300, fire: [1090, 950], cold: [225, 500], lw: 5 }),
  UNDER: () => ({ custom: under, hz: 700, fire: [-300, 500], cold: [900, 190], lw: 5.5, r: 1500 }),
};

const COOL = "#3a2f5a";     // design check 14
// 5b: key-I9. corner of the room behind the bed's head: window wall left, hearth wall right, the open roof
function rise(o, st, at) {
  const cx = 522, top = 300, bot = 1130; let v = fill(box(-60, -60, 1140, 700), mix(M.wallD, M.beamD, 0.5));
  // roof boards, slanting up into the dark from both walls
  const rb = (P) => { let d = "", g = ""; for (let i = 0; i <= 9; i++) { const a = P(0, i / 9), b = P(1, i / 9); d += `M${pt(a)}L${pt(b)}`; } g = grainD(P, 44, 6, 0.26); const f = poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)]); return fill(f, lit("beam", 0.62)) + fill(range(9).filter((i) => i % 2).map((i) => poly([P(0, i / 9), P(1, i / 9), P(1, (i + 1) / 9), P(0, (i + 1) / 9)])).join(""), dark("beam"), 0.25) + line(g, dark("beam"), 1.6, 0.6) + line(d, inkC(), C.lw * 0.55); };
  const quad = (a, b, c, d) => (u, w) => [lerp(lerp(a[0], b[0], u), lerp(d[0], c[0], u), w), lerp(lerp(a[1], b[1], u), lerp(d[1], c[1], u), w)];
  v += rb(quad([-80, -80], [560, -80], [cx, top + 4], [-80, 268])) + rb(quad([560, -80], [1160, -80], [1160, 330], [cx, top + 4]));
  v += logsRaw([[-70, 262], [cx, top], [cx, bot], [-70, bot + 60]], { n: 13, seed: 2 }) + logsRaw([[cx, top], [1150, 235], [1150, 1290], [cx, bot]], { n: 13, seed: 5 }) + fill(box(cx - 130, 200, cx, bot + 60), side(E.ink, 0, 0.3, cx - 130, cx)) + fill(box(cx, 200, cx + 60, bot), side(E.ink, 0.34, 0, cx, cx + 60)) + cornerRaw(cx, top, bot, 64, 4);
  v += boardsRaw({ y0: bot, hz: 560, vx: 700, w: 300, seed: 6 });
  const W2 = windowRaw({ x0: 110, x1: 340, y0: 380, y1: 620, s: 288, drift: st.drift, seed: 4 }); v += `<g transform="matrix(1 .045 0 1 0 -9)">${W2.svg}</g>`; at.window = { x: 225, y: 500, hole: W2.hole };
  v += herbsRaw({ x: 400, y: 330, k: 250, n: 2 });
  const H = hearthRaw({ x: 1094, y: 1016, s: 360, power: st.fire, wood: st.wood, seed: 7 }); v += `<g transform="matrix(1 .13 0 1 0 -131)">${H.svg}</g>`; at.fire = { x: H.light.x - 20, y: H.light.y }; at.light = H.k;
  // timbers: wall plates, rafters, king post, the great round tie beam its ears bend at
  v += timber([-70, 262], [cx + 14, top], 34, { seed: 3, k: 0.8 }) + timber([cx - 10, top], [1150, 236], 34, { seed: 4, k: 0.8 }) + timber([96, 262], [330, -70], 52, { seed: 7 }) + timber([352, 300], [640, 60], 44, { seed: 8 }) + timber([1024, 250], [800, 0], 58, { seed: 9 }) + timber([548, 100], [540, -70], 58, { seed: 2 });
  const tb = path([[84, 236, 1], [60, 262], [62, 296], [92, 304, 1], [560, 138], [1150, -22, 1], [1150, -92, 1], [540, 72]]); v += fill(`M100 330Q560 190 1150 10V40Q560 230 110 350Z`, E.ink, 0.3) + fill(tb, lit("beam", 1.3)) + clip(tb, fill(poly([[60, 275], [560, 112], [1150, -48], [1150, 0], [560, 160], [80, 320]]), dark("beam"), 0.4) + fill(poly([[84, 244], [540, 82], [1150, -82], [1150, -66], [540, 98], [84, 258]]), M.beamL, 0.45) + line(grainD((u, w) => [lerp(90, 1150, u), lerp(246 + 50 * w, -86 + 60 * w, u) - 18 * Math.sin(u * 3.1)], 26, 5, 0.3), dark("beam"), 1.8, 0.7)) + knot(735, 60, 11, -0.3, dark("beam")) + ink(tb, 1.1);
  at.beam = [[84, 270], [560, 110], [1080, -30]];
  // the fire at the right is the only warm place: the left half and the roof lie in violet shade
  v += `<g style="mix-blend-mode:multiply"><rect x="-60" y="-60" width="1200" height="1500" fill="${side(COOL, 0.42, 0, 420, 860)}"/><rect x="-60" y="-60" width="1200" height="520" fill="${down(COOL, 0.36, 0, 180, 460)}"/></g>`;
  // the bed, whole: seen from its foot, a little from above
  const lp = postRaw(2, 730, 1300, 56, 3);
  const T = [[28, 782], [110, 718], [225, 690], [350, 688], [452, 706]], B = [[28, 1010], [452, 925]], hb = rib(T, B); v += fill(poly([[-40, 1290], [120, 1330], [640, 1700], [1140, 1420], [1140, 1300], [560, 940]]), E.ink, 0.5);
  v += fill(hb, lit("bed", 1.05)) + clip(hb, fill(rib(T, T.map(([a, b]) => [a, b + 17])), M.bedL, 0.6) + line(grainD((u, w) => [lerp(28, 452, u), lerp(760 - 60 * Math.sin(u * 2.4), 1000, w)], 24, 4, 0.36), dark("bed"), 1.8, 0.65) + fill(rib(T.map(([a, b]) => [a, b + 60]), T.map(([a, b]) => [a, b + 84])), dark("bed"), 0.25)) + knot(300, 765, 12, -0.05, dark("bed")) + ink(hb, 1) + postRaw(476, 652, 930, 52, 5);
  const mt = path([[-70, 1000, 1], [40, 985], [470, 905, 1], [700, 985], [640, 1110], [150, 1180], [128, 1320], [100, 1330, 1], [-70, 1155, 1]]); v += fill(mt, lit("sheet", 1.1)) + clip(mt, fill(poly([[-70, 1040], [40, 1075], [140, 1200], [140, 1350], [-70, 1180]]), M.sheetD, 0.7) + wedge([[-20, 1100], [40, 1130], [84, 1180]], 4, M.pillowD) + wedge([[10, 1160], [60, 1190], [100, 1250]], 4, M.pillowD)) + line(path([[-70, 1036], [40, 1072], [140, 1190]], false), mix(M.sheetD, E.ink, 0.5), C.lw * 0.6) + ink(mt, 1);
  v += lp + timber([-70, 1195], [150, 1415], 78, { name: "bed", seed: 4 });
  v += pillowRaw({ x: 270, y: 912, w: 400, h: 226, rot: -13, dent: st.dent ?? [285, 905], seed: 3 });
  const A = [152, 1168], Bq = [700, 992], Cq = [1210, 1262], Dq = [622, 1590], bl = st.bulge ?? [];
  const drape = quiltRaw({ map: between([A, [330, 1318], [480, 1462], Dq], [[118, 1300], [262, 1500], [410, 1700], [560, 1890]]), nu: 6, nv: 2, seed: 9, hem: 9, folds: [[[250, 1262], [236, 1340], [262, 1440]], [[470, 1470], [452, 1560], [470, 1690]]], shade: 1.5 });
  const top2 = quiltRaw({ map: (u, w) => { const f = (a, b, k) => lerp(a, b, k), kv = Math.pow(w, 1.06), l = [f(A[0], Dq[0], kv), f(A[1], Dq[1], kv)], r = [f(Bq[0], Cq[0], kv), f(Bq[1], Cq[1], kv)]; return [f(l[0], r[0], u), f(l[1], r[1], u) + 16 * Math.sin(u * 3.14) * (0.4 - w)]; }, nu: 6, nv: 7, seed: 5, motif: 0.72, bulge: [[330, 1330, 130, 100, 14], [880, 1400, 200, 120, 20], ...bl], folds: [[[452, 1160], [520, 1190], [560, 1250]], [[800, 1310], [830, 1380], [905, 1420]]] });
  v += drape.svg + `<path d="${rib([A, [330, 1318], [480, 1462], Dq], [[118, 1300], [262, 1500], [410, 1700], [560, 1890]])}" fill="${E.vig}" opacity=".26"/>` + top2.svg; at.quilt = top2.at;
  v += linen([[78, 1212], [92, 1140], [250, 1085], [480, 1010], [660, 962], [690, 968]], [[104, 1330], [150, 1172], [300, 1130], [520, 1062], [698, 998], [712, 994]], { seed: 6, n: 7 });
  const foot = () => { const Tt = [[690, 1572], [770, 1500], [880, 1428], [980, 1372], [1150, 1290]], Bb = [[690, 1965], [1150, 1735]], d = rib(Tt, Bb); return fill(poly([[640, 1990], [690, 1950], [1150, 1720], [1150, 1990]]), E.ink, 0.45) + fill(d, lit("bed", 0.95)) + clip(d, fill(rib(Tt, Tt.map(([a, b]) => [a + 6, b + 26])), M.bedL, 0.7) + fill(poly([[690, 1800], [1150, 1560], [1150, 1990], [690, 1990]]), dark("bed"), 0.25) + line(grainD((u, w) => [lerp(690, 1150, u), lerp(1590 - 270 * u, 1950 - 215 * u, w)], 30, 8, 0.4), dark("bed"), 2, 0.7) + fill(box(690, 1500, 722, 1990), E.ink, 0.3)) + knot(930, 1580, 20, -0.5, dark("bed")) + line(path(Tt.map(([a, b]) => [a + 4, b + 30]), false), dark("bed"), C.lw * 0.45, 0.8) + ink(d, 1.1) + postRaw(650, 1556, 1990, 86, 7); };
  at.footboard = { y: 1556 }; return { back: v, front: foot() };
}
// 29: key-I8. cut open at the edge of the bed
function under(o, st, at) {
  const lift = sm(st.lift ?? 1), s = 520; let v = logsRaw([[430, -80], [1150, -60], [1150, 700], [430, 660]], { n: 8, seed: 2 }) + logsRaw([[-60, -120], [432, -80], [432, 660], [-60, 740]], { n: 8, seed: 5 }) + fill(box(330, -60, 432, 700), side(E.ink, 0, 0.26, 330, 432)) + cornerRaw(432, -80, 660, 92, 3);
  const W2 = windowRaw({ x0: 836, x1: 1180, y0: -60, y1: 390, s: 640, drift: st.drift * 0.4, seed: 4 }); v += W2.svg; at.window = { x: 960, y: 170, hole: W2.hole };
  v += drawingRaw({ x: 500, y: 128, k: 330 });
  // headboard, pillow, mattress
  const T = [[-70, 415], [60, 378], [190, 368], [262, 380], [312, 420]], hb = rib(T, [[-70, 860], [312, 800]]), mid0 = fill(hb, lit("bed", 1.1)) + clip(hb, fill(rib(T, T.map(([a, b]) => [a, b + 20])), M.bedL, 0.7) + line(grainD((u, w) => [lerp(-60, 312, u), lerp(400, 820, w)], 20, 4, 0.4), dark("bed"), 2, 0.6) + fill(rib(T.map(([a, b]) => [a, b + 70]), T.map(([a, b]) => [a, b + 96])), dark("bed"), 0.2)) + ink(hb, 1);
  const mt = path([[-70, 742, 1], [120, 716], [420, 690], [1150, 700, 1], [1150, 1230, 1], [-70, 1000, 1]]), mid = mid0 + fill(mt, lit("sheet", 1.2)) + clip(mt, fill(poly([[-70, 838], [40, 852], [200, 846], [300, 850], [300, 1100], [-70, 1010]]), M.sheetD, 0.55) + line(path([[-70, 836], [40, 850], [200, 844]], false), M.pillowD, C.lw * 0.6) + wedge([[-30, 800], [40, 808], [130, 796]], 5, M.pillowD) + wedge([[-40, 905], [40, 890], [110, 915]], 5, M.pillowD)) + ink(mt, 1) + pillowRaw({ x: 172, y: 640, w: 318, h: 268, rot: -9, dent: st.dent ?? [250, 600], seed: 3 });
  // the rail, then black: a hand-cut edge from yL to yR
  const b = PL.VIEWS.UNDER.bedEdge, yE = (x) => lerp(b.yL, b.yR, x / 1080), edge = [[-80, yE(-80)], [180, yE(180) + 3], [460, yE(460) - 3], [760, yE(760) + 2], [1160, yE(1160)]], railT = edge.map(([a, c]) => [a, c - 96]), rail = rib(railT, edge);
  const blackD = poly([...sample(edge, 4), [1160, 2000], [-80, 2000]]);
  const G = (u, w) => [lerp(-80, 1160, u), lerp(yE(-80) - 96, yE(1160) - 96, u) + 96 * w];
  // the quilt: she lifts its near corner
  const tp = [[lerp(330, 398, lift), lerp(738, 648, lift)], [lerp(430, 470, lift), lerp(724, 616, lift)], [lerp(560, 590, lift), lerp(716, 604, lift)], [700, lerp(712, 650, lift)], [800, 652], [930, 690], [1160, 722]], bt = [[196, 1000], [330, 1022], [470, 1042], [620, 1078], [800, 1104], [980, 1144], [1160, 1176]];
  const z = 1 - lift, Q = quiltRaw({ map: between(tp, bt), nu: 7, nv: 4, seed: 4, motif: 0.33, cols: COLS_U, hem: 17, bulge: st.bulge ?? [[752, 690, 150, 125, 54 - 14 * z], [500, 800, 110, 110, 14]], folds: [[[404, 664 + 80 * z], [372, 790], [398, 900], [366, 1012]], [[592, 620 + 100 * z], [634, 760], [606, 900], [636, 1062]], [[470, 640 + 90 * z], [486, 720], [468, 800]]] }); at.quilt = Q.at;
  const band = linen([[604, 582 + 128 * z], [470, 594 + 126 * z], [392 - 40 * z, 636 + 96 * z], [322 - 10 * z, 706 + 34 * z], [212, 790], [120, 880], [86, 1040]], [[612, 616 + 112 * z], [486, 632 + 104 * z], [432 - 40 * z, 676 + 84 * z], [378 - 10 * z, 752 + 24 * z], [292, 850], [222, 940], [196, 1064]], { seed: 2, n: 8 });
  // the lip: a flat fold of the same quilt, laid over the root of the tail; a low arc that runs out into the cloth at its lower end, its shadow falls on the fur
  const qid = TP.uid("qu"), lipE = [[748, 600], [764, 632], [766, 668], [756, 706], [736, 742], [704, 778]], tailE = [[664, 806], [612, 826]], lip = path([[600, 560, 1], ...lipE, ...tailE, [560, 830, 1]]);
  at.tailLip = `<g>${fill(rib(lipE.map(([a, c], i) => [a - 4, i ? c : 634]), lipE.map(([a, c], i) => [a + [16, 22, 28, 28, 20, 4][i], i ? c + [2, 8, 12, 14, 12, 4][i] : 636])), E.ink, 0.6)}<clipPath id="${qid}l"><path d="${lip}"/></clipPath><g clip-path="url(#${qid}l)"><use href="#${qid}"/>${fill(rib(lipE.map(([a, c]) => [a - 30, c - 6]), lipE.map(([a, c]) => [a + 4, c])), E.vig, 0.16)}</g>${wedge([[757, 622], [764, 644], ...lipE.slice(2), ...tailE], C.lw * 1.5, inkC())}</g>`;
  const front = fill(rail, lit("bed", 1.05)) + clip(rail, fill(rib(railT, railT.map(([a, c]) => [a, c + 26])), E.ink, 0.28) + fill(rib(edge.map(([a, c]) => [a, c - 22]), edge), dark("bed"), 0.4) + line(grainD(G, 34, 7, 0.22), dark("bed"), 2, 0.65)) + knot(250, yE(250) - 44, 12, 0.18, dark("bed")) + ink(rail, 1.1) + `<g id="${qid}">${Q.svg}</g>` + band;
  const black = fill(blackD, M.gap) + clip(blackD, fill(rib(edge.map(([a, c]) => [a, c - 6]), edge.map(([a, c]) => [a, c + 20])), E.ink, 0.6) + line(range(8).map((i) => { const x = -40 + i * 160, y = 1870 - 0 * i; return `M${x} 1990L${f1(lerp(540, x, 0.72))} ${y}`; }).join(""), M.floorD, 3, 0.3)) + line(path(edge, false), M.bedL, C.lw * 0.5, 0.7);
  at.black = blackD; at.fold = 640; at.topEdge = tp; at.bedEdge = yE; return { back: v, mid, front: black + front };
}

// ================================================================ set(view, st)
export function set(view, st = {}) {
  const shot = String(st.shot ?? shotOf(view)), S = { ...stateOf(shot), t: 0, ...st, shot }, o = { hz: PL.VIEWS[view].hz ?? 760, ...(VW[view] ?? VW.BED)(S) }; S.fire = clamp(keyed(S.fire, S.t, 1)); S.crack = S.crack ?? 0; if (o.tune) Object.assign(S, o.tune);
  const br = flicker(S.t, 8), ck = byMood(COLD), k0 = byMood(KEY), fp = o.fire ?? [1300, 900], cp = o.cold ?? [-200, 500], at = { fire: { x: fp[0], y: fp[1] }, cold: { x: cp[0], y: cp[1] }, light: S.fire * br };
  C = ctx({ L: { x: lerp(fp[0], cp[0], ck), y: lerp(fp[1], cp[1], ck), r: (o.r ?? 1080) * lerp(1, 1.3, ck) * byMood(RAD), k: k0 * lerp(0.9 + 0.12 * br, 1, ck), amb: byMood(AMB) }, lw: o.lw ?? 5, soft: o.soft ?? 0, t: S.t });
  let back = "", mid = "", front = "";
  try { if (o.custom) ({ back, mid = "", front = "" } = o.custom(o, S, at)); else { back = room(o, S, at); if (o.after) back += o.after(S, at); if (o.mid) mid = o.mid(S, at); if (o.leafMid) mid = at.leaf + mid; if (o.front) front = o.front(S, at); } back = `<defs>${C.defs}</defs>${back}`; } finally { C = null; }
  delete at.leaf; const f0 = at.fire, c0 = at.cold;
  const LT = lightOver(o, S, at, br); return { back, mid, front, ...LT, light: LT.vig, at, rim: { fire: S.fire < 0.03 ? 0 : f0.x > 540 ? 1 : -1, cold: c0.x > 540 ? 1 : -1 } };
}
// ================================================================ light over everything
export function light(view, st = {}) { const { glow, vig } = set(view, st); return { glow, vig }; }
//            fire  eve  embers blue last grey gold
const WARM = [0.27, 0.26, 0.46, 0.12, 0.95, 0.08, 0.05], BLUE = [0.26, 0.12, 0.06, 0.4, 0.26, 0.22, 0.15], CORN = [0.52, 0.44, 0.5, 0.52, 0.94, 0.22, 0.32], GR = [1, 1, 1.25, 1, 0.5, 1, 1], CR = [1, 1, 0.8, 1, 0.55, 1, 1];
function lightOver(o, S, at, br) {
  C = ctx({ t: S.t }); try {
    const k = clamp(S.fire * 1.2 + 0.25) * br, F = at.fire, K = at.cold, corn = byMood(CORN) * (o.dark ?? 1), ck = byMood(COLD), mx = lerp(F.x, K.x, ck), my = lerp(F.y, K.y, ck), R = (x, y, r, c, a) => (a > 0.02 ? `<rect x="-60" y="-60" width="1200" height="2040" fill="${fade(c, r2(a), Math.round(x), Math.round(y), r)}"/>` : "");
    const cx = clamp(mx, 160, 920) * 0.45 + 540 * 0.55, cy = clamp(my, 400, 1500) * 0.4 + 960 * 0.6, id = TP.uid("v"); C.defs += `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f1(cx)}" cy="${f1(cy)}" r="1250"><stop offset=".32" stop-color="${E.vig}" stop-opacity="0"/><stop offset=".62" stop-color="${E.vig}" stop-opacity="${r2(corn * 0.42)}"/><stop offset="1" stop-color="${E.vig}" stop-opacity="${r2(corn)}"/></radialGradient>`;
    let vd = C.defs, v = `<rect x="-60" y="-60" width="1200" height="2040" fill="url(#${id})"/>`, s; C.defs = ""; s = R(F.x, F.y, (o.glowR ?? 900) * byMood(GR), M.lit, byMood(WARM) * k) + R(K.x, K.y, (o.coldR ?? 760) * byMood(CR), M.cold, byMood(BLUE) * (o.coldK ?? 1));
    const gold = (() => { const [a, b, u] = TP.moodNow(); return lerp(a === "gold", b === "gold", u); })();
    if (gold > 0.05 && o.sun !== 0) { const [sx, sy, w, dir] = o.sun ?? [K.x, K.y, 300, K.x < 540 ? 1 : -1]; for (let i = 0; i < 3; i++) { const a = sx - w / 2 + (i * w) / 2.6, L = 1500, dx = dir * L * (0.62 + 0.05 * i); s += `<path d="${poly([[a, sy - w * 0.5], [a + w * 0.26, sy - w * 0.5], [a + w * 0.5 + dx, sy + L], [a - w * 0.05 + dx, sy + L]])}" fill="${defOnce("sun", (q) => `<linearGradient id="${q}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${f1(sy - w * 0.5)}" y2="${f1(sy + L * 0.8)}"><stop offset="0" stop-color="${M.lit}" stop-opacity="0"/><stop offset=".3" stop-color="${M.lit}" stop-opacity="${r2(0.18 * gold)}"/><stop offset="1" stop-color="${M.lit}" stop-opacity="0"/></linearGradient>`)}"/>`; } }
    if (ck > 0.5) s += motes(S.t, { box: [120, 260, 980, 1500], n: 14, a: lerp(0.2, 0.45, gold), seed: 3, col: M.cold });
    if (at.black) { const cp2 = (q) => `<clipPath id="${id}${q}"><path d="M-60 -60H1140V${f1(at.bedEdge(1140))}L-60 ${f1(at.bedEdge(-60))}Z"/></clipPath>`; vd += cp2("c"); C.defs += cp2("g"); v = `<g clip-path="url(#${id}c)">${v}</g>`; s = `<g clip-path="url(#${id}g)">${s}</g>`; }
    return { glow: `<defs>${C.defs}</defs><g style="mix-blend-mode:screen">${s}</g>`, vig: `<defs>${vd}</defs>${v}` };
  } finally { C = null; }
}
// single parts, each with its own defs. o.light = { x, y, r, k, amb }, o.lw, o.soft, o.t
export const logs = part((rect, o = {}) => logsRaw(rect.length === 4 && !Array.isArray(rect[0]) ? [[rect[0], rect[1]], [rect[2], rect[1]], [rect[2], rect[3]], [rect[0], rect[3]]] : rect, o));
export const boards = part(boardsRaw), roof = part(roofRaw), beams = roof, window = part(windowRaw), door = part(doorRaw), hearth = part(hearthRaw), gap = part(gapRaw), quilt = part(quiltRaw), pillow = part(pillowRaw), headboard = part(boardRaw), bedSide = part(bedSideRaw), herbs = part(herbsRaw), lamp = part(lampRaw), rack = part(rackRaw), drawing = part(drawingRaw), pan = part(panRaw), firewood = part(firewoodRaw), shelf = part(shelfRaw), coats = part(coatsRaw);
