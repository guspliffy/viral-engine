// Come tomorrow (Nale Ba): THE HOUSE OUTSIDE: lane, door, chalk words, marks, roof, neighbours. O1 (Opus 5.6), 23 Dec 2026. Truth: key-i1-v3, witch-big-v1.
// ============================== USAGE ==============================
//   import * as LN from "./legend-nb-lane.mjs";   per frame: NB.resetIds(); NB.mood(...) FIRST; const S = LN.lane("FRONT", t, { run, marks, ... });
//   draw order:  S.back -> people / witch -> S.mid -> (people in front) -> S.front -> rain -> S.light -> NB.grade() ... ; camera = one <g transform="${NP.push(...)}"> round all of it (sets reach 120 px past the frame).
//   VIEWS  CUT WORDS EAR FRONT DRAG LANE SPLIT EVE MARKS DUSK (framings: NP.VIEWS)
//     (all "at" names of a view: S.at("?") throws the list. MARKS and SPLIT have no handle / latch / leaf corners, EAR no leaf corners.)
//     mid holds something only in SPLIT (the cut door band x 510-600: draw her head and Ravi BEFORE it); everywhere else mid = "". front = few low things at the frame's foot (grass, stones, the near roof in LANE).
//   o (all optional)
//     open 0..1    the leaf swings inward, hinge left, 0-80 degrees (WORDS EVE FRONT DUSK CUT; default EVE .55, DUSK .3, else 0)      crack 0..1  the warm line of lamp light round the leaf (default .5; EAR 1)
//     run 0..1     the words: 0 fresh, .15 threads run from the feet of TOMORROW, 1 only COME + streaks           trail 0..1  LANE: the white line of her finger, far end -> our house           strokes 0..1  EVE: how much of TOMORROW Mom has gone over again (thicker); LN.pen(S, u) = where her chalk is
//     marks n, markU 0..1   n scratches are there, the last one drawn to markU (1)        rain 0..1 (falling water in back + front), wet 0..1 (dark wet ground, runs on wall; default = rain), bolt 0..1 (lightning), wind -1..1 (.2)
//     lamp 0..1    lamp in the room / the windows (1)       inside: svg drawn in the door opening BEHIND the leaf (WORDS EVE FRONT DUSK)       dust 0..1  chalk dust that falls from the words       noWords: true
//   S.at(name) -> [x, y]: all views have step doorC handle latch leafTL leafTR leafBR leafBL (of the leaf at its angle: a finger round the edge = between leafTR and leafBR), eaves (roof edge over the witch), ground;
//     letters: S.foot("COME" | "TOMORROW", i, u = .5) = the foot of letter i (u across it; put THE FINGER's tip here), S.words = { come, tom } boxes, S.map(x, y) box px -> screen px (slanted doors);
//     marks: S.mark(i) -> { x0, y0, x1, y1 } top and foot of scratch i. extra: CUT lamp wallEdge | EAR crack | SPLIT band | LANE doors ("door0" nearest = the teal one = OURS, the only house with a lit window ... "door6"; S.foots("door1", "COME", 0)) window (ours, cut by the right frame edge) dog | MARKS wall | EVE ridge | DUSK threshold horizon
//   Shared: doorWords(box, { run, strokes, dust, map, seed, d }) -> svg (box = an entry of NP.WORDS) · leaf({ rect, open, P, words, run, crack, eye }) -> { svg, map, at } · marks(view | [x, y, step, h], n, u) -> svg (5th of each five lies across the four)
//     letterFoot(box, word, i, u, map) · shadowUnder(x, y, w, a) contact shadow · step(P, rect) · bike(x, y, k) dog(x, y, k, t) pot(x, y, w, h) · barWindow(P, rect, o)
//   LIGHT for people: night / moon / rain: cold rim from the upper left (NB.M.moonC), warm side toward the door; gold: sun from the LEFT, low.
// Weight: 55-190 KB a view, LANE 290 KB (seven whole houses); about 40 ms, LANE 125 ms to build. RAIN hides moon and stars. Words are drawn on the door in back: for shot 28 pass open + run: 1, COME keeps its pixels at open 0.
// Deterministic (hash seeds + t).
import * as NB from "./legend-nb-look.mjs";
import * as NP from "./legend-nb-plan.mjs";
import { rain as rainFx, drips } from "./folklore/elements/weather.mjs";
import { flame } from "./folklore/elements/fire.mjs";
const { M, E, hash, mix, clamp, lerp, uid } = NB;
const PI = Math.PI, r1 = (v) => Math.round(v * 10) / 10, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const jj = (s, a = 1) => (hash(s) * 2 - 1) * a;
const sat = (h) => { const p = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return p[0] - p[2]; };
const sunny = () => sat(M.sky) > 30, lum = (h) => { const p = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return (0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2]) / 255; };
// ---------------------------------------------------------------- marks on paper
const F = (d, c, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="${c}"${a < 0.995 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
const L = (d, c, w, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 0.995 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
const FS = (d, c, w, k = E.ink) => (d ? `<path d="${d}" fill="${c}" stroke="${k}" stroke-width="${r1(w)}" stroke-linejoin="round"/>` : "");
const coarse = (svg) => svg.replace(/ d="([^"]*)"/g, (m, d) => ` d="${packD(d, 1)}"`);   // whole pixels: tiles, bricks, stones
const dia = (x, y, r) => `M${r1(x - r)},${r1(y)}l${r1(r)},${r1(-r)}l${r1(r)},${r1(r)}l${r1(-r)},${r1(r)}Z`;
const poly = (p, close = true) => "M" + p.map((q) => `${r1(q[0])},${r1(q[1])}`).join("L") + (close ? "Z" : "");
const cur = (p, close = false, ten = 0.5) => {
  const N = p.length; if (N < 3) return poly(p, close);
  const Q = (i) => (close ? p[(i + N) % N] : p[clamp(i, 0, N - 1)]); let d = `M${r1(p[0][0])},${r1(p[0][1])}`;
  for (let i = 0; i < (close ? N : N - 1); i++) { const a = Q(i - 1), b = Q(i), c = Q(i + 1), e = Q(i + 2); d += `C${r1(b[0] + (c[0] - a[0]) * ten / 3)},${r1(b[1] + (c[1] - a[1]) * ten / 3)} ${r1(c[0] - (e[0] - b[0]) * ten / 3)},${r1(c[1] - (e[1] - b[1]) * ten / 3)} ${r1(c[0])},${r1(c[1])}`; }
  return d + (close ? "Z" : "");
};
const INKW = (w) => Math.max(1.4, w);
const ink = (d, w, seed = 1, c = E.ink) => { w = INKW(w); const id = uid("i"), da = [0, 1, 2, 3, 4, 5].map((i) => r1((7 + hash(seed * 7 + i) * 30) * 1.4)).join(" "); return w < 3 ? L(d, c, w * 1.25) : `<g stroke-width="${r1(w)}"><path id="${id}" d="${d}" fill="none" stroke="${c}" stroke-linejoin="round" stroke-linecap="round"/></g><use href="#${id}" stroke-width="${r1(w * 1.8)}" stroke-dasharray="${da}" opacity=".55"/>`; };
const clipTo = (d, body) => { const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`; };
const wobP = (p, seed, amp, per = 60) => NB.wob(p, seed, amp, per).map((q) => [q.x ?? q[0], q.y ?? q[1]]);
const tap = (p, w0, w1, sw = 0, seed = 1) => cur(NB.taperPts(p, w0, w1, sw, seed), true, 0.4);
const oval = (x, y, rx, ry, seed = 0, N = 9, j = 0.12) => Array.from({ length: N }, (_, i) => { const a = (i / N) * PI * 2, k = 1 + jj(seed + i * 1.7, j); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
export const shadowUnder = (x, y, w, a = 0.42) => F(cur(oval(x, y, w * 0.5, w * 0.075, x * 0.1, 10, 0.08), true), E.ink, a);
// ---------------------------------------------------------------- maps: local px -> screen px (P.k = scale at a point)
const withK = (P) => { P.k = (x, y) => { const a = P(x - 1, y - 1), b = P(x + 1, y + 1); return Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.828; }; return P; };
export const FLAT = withK((x, y) => [x, y]);
export function plane([x0, y0, x1, y1], q) {   // rectangle -> quad TL TR BR BL (projective)
  const [[ax, ay], [bx, by], [cx, cy], [dx, dy]] = q, sx = ax - bx + cx - dx, sy = ay - by + cy - dy, d1x = bx - cx, d1y = by - cy, d2x = dx - cx, d2y = dy - cy, D = d1x * d2y - d2x * d1y, g = (sx * d2y - d2x * sy) / D, h = (d1x * sy - sx * d1y) / D;
  const a = bx - ax + g * bx, b = dx - ax + h * dx, c = by - ay + g * by, e = dy - ay + h * dy;
  return withK((x, y) => { const u = (x - x0) / (x1 - x0), v = (y - y0) / (y1 - y0), w = g * u + h * v + 1; return [(a * u + b * v + ax) / w, (c * u + e * v + ay) / w]; });
}
const on = (P, p) => p.map(([x, y]) => P(x, y));
const seg = (P, a, b, N = 4, amp = 0, seed = 1) => Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return P(lerp(a[0], b[0], u) + (i && i < N ? jj(seed + i * 3.1, amp) : 0), lerp(a[1], b[1], u) + (i && i < N ? jj(seed + i * 5.3, amp) : 0)); });
const rectP = (P, [x0, y0, x1, y1], seed = 1, amp = 0, per = 90) => on(P, amp ? wobP([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], seed, amp, per) : [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);

// ================================================================= THE WORDS: one stroke table, unit letters (0..1, y down), [width, strokes, feet u]
const ell = (a0, a1, rx = 0.5, ry = 0.5, N = 14) => Array.from({ length: N + 1 }, (_, i) => { const a = lerp(a0, a1, i / N) * PI / 180; return [0.5 + Math.cos(a) * rx, 0.5 + Math.sin(a) * ry]; });
const GLY = {
  C: [0.86, [ell(-48, -318, 0.52, 0.5)]], O: [0.98, [ell(-100, 268, 0.5, 0.5, 18)]],
  M: [1.12, [[[0.04, 1], [0.1, 0.5], [0.13, 0]], [[0.13, 0], [0.32, 0.36], [0.5, 0.74]], [[0.5, 0.74], [0.7, 0.34], [0.87, 0]], [[0.87, 0], [0.92, 0.5], [0.97, 1]]]],
  E: [0.76, [[[0.1, 0], [0.08, 0.5], [0.1, 1]], [[0.1, 0.02], [0.5, 0.03], [0.95, 0]], [[0.1, 0.49], [0.45, 0.5], [0.82, 0.47]], [[0.1, 0.99], [0.5, 1], [0.98, 0.97]]]],
  T: [0.9, [[[0, 0.03], [0.5, 0.02], [1, 0]], [[0.5, 0.02], [0.49, 0.5], [0.51, 1]]]],
  R: [0.84, [[[0.1, 0.02], [0.09, 0.5], [0.1, 1]], [[0.1, 0.02], [0.55, 0], [0.9, 0.13], [0.88, 0.36], [0.55, 0.5], [0.12, 0.52]], [[0.4, 0.52], [0.68, 0.76], [0.98, 1]]]],
  W: [1.24, [[[0, 0], [0.12, 0.5], [0.24, 1]], [[0.24, 1], [0.38, 0.6], [0.5, 0.22]], [[0.5, 0.22], [0.62, 0.6], [0.76, 1]], [[0.76, 1], [0.9, 0.5], [1, 0]]]],
};
const FEET = { C: 0.52, O: 0.5, M: 0.05, E: 0.4, T: 0.51, R: 0.1, W: 0.76 };
function layout(word, [x0, y0, x1, y1]) {   // every letter's cell in box px
  const g = word.length > 5 ? 0.3 : 0.36, tot = [...word].reduce((s, c) => s + GLY[c][0], 0) + g * (word.length - 1), h = y1 - y0, u = (x1 - x0) / tot; let x = x0;
  const sw = Math.min(h * 0.17, u * 0.27);
  return [...word].map((c, i) => { const w = GLY[c][0] * u, a = { c, x: x + sw * 0.3, w: w - sw * 0.3, y: y0 + sw * 0.5 + jj(i * 3.3 + word.length, h * 0.018), h: h - sw, sw, rot: jj(i * 1.9 + 4 + word.length, 0.022) }; x += w + g * u; return a; });
}
const cellPt = (a, [u, v]) => { const x = (u - 0.5) * a.w, y = (v - 0.5) * a.h; return [a.x + a.w / 2 + x - y * a.rot, a.y + a.h / 2 + y + x * a.rot]; };
const boxOf = (b) => (Array.isArray(b) ? { come: b[0], tom: b[1] } : b);
export function letterFoot(box, word, i, u = null, map = null) { box = boxOf(box); const a = layout(word, word === "COME" ? box.come : box.tom)[i], p = cellPt(a, [u ?? FEET[a.c], 1]); p[1] += a.sw * 0.4; return map ? map(...p) : p; }
const resample = (p, st) => { const out = [p[0]]; let left = st; for (let i = 1; i < p.length; i++) { let [ax, ay] = p[i - 1]; const [bx, by] = p[i]; let len = Math.hypot(bx - ax, by - ay); while (len >= left) { const u = left / len; ax += (bx - ax) * u; ay += (by - ay) * u; out.push([ax, ay]); len -= left; left = st; } left -= len; } out.push(p[p.length - 1]); return out; };
const smoothPts = (p, k = 5) => { if (p.length > 8) return p; const Q = (i) => p[clamp(i, 0, p.length - 1)], out = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < k; j++) { const t = j / k, a = Q(i - 1), b = Q(i), c = Q(i + 1), d = Q(i + 2), f = (n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t); out.push([f(0), f(1)]); } out.push(p[p.length - 1]); return out; };
// one chalk stroke = a band with a broken, grainy edge
function chalkBand(p, w, seed, rough, st) {
  const q = resample(p, st), A = [], B = [], N = q.length;
  for (let i = 0; i < N; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, e = i === 0 || i === N - 1 ? 0.72 : 1, sw = (0.94 + 0.12 * Math.sin(i * 0.7 + seed)) * e; const wa = (w / 2) * sw * (1 + jj(seed + i * 2.3, rough)), wb = (w / 2) * sw * (1 + jj(seed + i * 4.1 + 9, rough)); A.push([q[i][0] - (dy / l) * wa, q[i][1] + (dx / l) * wa]); B.push([q[i][0] + (dy / l) * wb, q[i][1] - (dx / l) * wb]); }
  const s = q[0], e = q[N - 1], a = q[1] ?? e, b = q[N - 2] ?? s, cap = (o, i) => { const l = Math.hypot(o[0] - i[0], o[1] - i[1]) || 1; return [o[0] + ((o[0] - i[0]) / l) * w * 0.42, o[1] + ((o[1] - i[1]) / l) * w * 0.42]; };
  return [cap(s, a), ...A, cap(e, b), ...B.reverse()];
}
// crumbs along both edges, bare streaks inside that follow the hand, a few crumbs that fell: { on, off }
function chalkGrain(p, w, seed, T) {
  const st = w * 0.33, q = resample(p, st), N = q.length, nrm = q.map((_, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }); let on_ = "", off = "";
  const crumb = (x, y, r, k) => { const a = hash(k) * 6.3, c = (r < w * 0.05 ? [0, 2.1, 4.2] : [0, 1.7, 3.3, 4.8]).map((d, j) => { const R0 = r * (0.65 + 0.7 * hash(k + j * 2.1)); return [x + Math.cos(a + d) * R0, y + Math.sin(a + d) * R0]; }); return poly(T(c)); };
  for (let i = 0; i < N; i++) for (const s of [-1, 1]) for (let m = 0; m < 2; m++) { const k = seed + i * 3.1 + s * 1.7 + m * 5.3, e = hash(k); if (e < (m ? 0.42 : 0.2)) continue; const o = s * w * (m ? 0.5 + 0.2 * hash(k + 1) ** 2 : 0.46 + 0.05 * hash(k + 1)), al = jj(k + 2, st * 0.6), r = w * (m ? 0.022 + 0.034 * hash(k + 3) : 0.05 + 0.045 * hash(k + 3)); on_ += crumb(q[i][0] + nrm[i][0] * o - nrm[i][1] * al, q[i][1] + nrm[i][1] * o + nrm[i][0] * al, r, k + 4); if (!m && hash(k + 6) > 0.5) { const o2 = s * w * (0.3 + 0.16 * hash(k + 7)); off += crumb(q[i][0] + nrm[i][0] * o2, q[i][1] + nrm[i][1] * o2, w * (0.018 + 0.035 * hash(k + 8)), k + 9); } }
  for (let j = 0; j < Math.max(2, Math.round(N / 5)); j++) { const k = seed + j * 7.7 + 50, i0 = Math.floor(hash(k) * Math.max(1, N - 4)), len = 3 + Math.floor(hash(k + 1) * 6), o = jj(k + 2, w * 0.36), pp = []; for (let i = i0; i < Math.min(N, i0 + len); i++) pp.push([q[i][0] + nrm[i][0] * (o + jj(k + i, w * 0.02)), q[i][1] + nrm[i][1] * (o + jj(k + i, w * 0.02))]); if (pp.length > 2) off += poly(T(NB.taperPts(pp, 0.3, 0.3, w * (0.03 + 0.05 * hash(k + 3)), j).map((z) => [z[0] ?? z.x, z[1] ?? z.y]))); }
  return { on: on_, off };
}
// box = NP.WORDS[view]; o { run 0..1, strokes 0..1 (gone over again), dust 0..1, t, map (box px -> screen), seed, d (detail 1 .. .2 far), gaps [x..] plank joints that show through, back (door colour) }
export function doorWords(box, o = {}) {
  box = boxOf(box); const map = o.map ?? ((x, y) => [x, y]), m0 = map(box.tom[0], box.tom[1]), m1 = map(box.tom[2], box.tom[3]), sc = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) / Math.hypot(box.tom[2] - box.tom[0], box.tom[3] - box.tom[1]), run = clamp(o.run ?? 0), det = o.d ?? 1, again = clamp(o.strokes ?? 0), T = (p) => p.map(([x, y]) => map(x, y)), back = o.back ?? M.door; let s = "";
  const word = (name, bx, sd, melt) => {
    const cells = layout(name, bx), h = bx[3] - bx[1], fresh = 1 - ease((melt - 0.1) / 0.62), sag = ease((melt - 0.06) / 0.7); let body = "", holes = "";
    const thick = name === "TOMORROW" ? again : 0;
    cells.forEach((a, i) => { const over = clamp(thick * cells.length - i), sw = a.sw * (1 + 0.16 * over);
      GLY[a.c][1].forEach((st, j) => {
        let p = smoothPts(st).map((q) => cellPt(a, q));
        if (sag > 0) p = p.map(([x, y]) => { const v = (y - bx[1]) / h, k = 0.3 + 0.7 * hash(Math.floor((x - bx[0]) / (h * 0.09)) + sd * 5); return [x + jj(x * 0.13 + j, h * 0.05) * sag, y + sag * k * h * (0.12 + 0.75 * v)]; });
        const px = sw * sc, close = det > 0.5 && (box.come[3] - box.come[1]) * sc > 145, wb = sw * (1 - 0.35 * sag), b = chalkBand(p, wb * (close ? 0.95 : 1), sd + i * 13 + j * 3.7, close ? 0.035 : px > 7 ? 0.075 : 0.05, Math.max(sw * (det > 0.5 ? 0.24 : 0.6), (px > 14 ? 5 : 4.4) / sc)); body += close ? cur(T(b), true, 0.8) : poly(T(b));
        if (close) { const G = chalkGrain(p, wb, sd + i * 31 + j * 11, T); body += G.on; holes += G.off; }
        else if (det > 0.3 && px > 9) resample(p, sw * 0.5).forEach(([x, y], n) => { if (hash(sd + i * 31 + j * 11 + n * 1.3) > 0.5 + 0.3 * over) { const hx = x + jj(n + i * 3.1 + j, sw * 0.4), hy = y + jj(n * 1.7 + i + j, sw * 0.3), l = sw * (0.12 + 0.3 * hash(n + i)), w = Math.max(0.5 / sc, sw * 0.035); holes += poly(T([[hx, hy - l], [hx + w, hy], [hx, hy + l], [hx - w, hy]])); } });
      }); });
    if (fresh > 0.01) s += `<g${fresh < 0.99 ? ` opacity="${Math.round(fresh * 100) / 100}"` : ""}>` + F(body, M.chalk) + F(holes, back, 0.62) + `</g>`;
    if (o.gaps && fresh > 0.01) { let g = ""; for (const x of o.gaps) if (x > bx[0] - 4 && x < bx[2] + 4) g += poly(T([[x - h * 0.007, bx[1] - h * 0.04], [x + h * 0.007, bx[1] - h * 0.04], [x + h * 0.005, bx[3] + h * 0.04], [x - h * 0.006, bx[3] + h * 0.04]])); s += F(g, mix(back, E.ink, 0.45), 0.72 * fresh); }
    return cells;
  };
  // under everything: what the water has already carried down
  const [tx0, ty0, tx1, ty1] = box.tom, th = ty1 - ty0, tw = tx1 - tx0, r0 = clamp(run / 0.15), r2 = ease((run - 0.12) / 0.88);
  if (r2 > 0.01) {
    const veil = wobP([[tx0 + tw * 0.03, ty0 + th * 0.32], [tx0 + tw * 0.34, ty0 + th * 0.12], [tx0 + tw * 0.62, ty0 + th * 0.3], [tx1 - tw * 0.04, ty0 + th * 0.18], [tx1 - tw * 0.01, ty1 + th * 0.35], [tx0 + tw * 0.7, ty1 + th * 0.62], [tx0 + tw * 0.42, ty1 + th * 0.3], [tx0 + tw * 0.02, ty1 + th * 0.55]], 5, th * 0.07, th * 0.4);
    s += F(cur(T(veil), true), M.chalkWS, 0.2 * r2);
    let wide = "", thin = ""; const N = det > 0.4 ? 26 : 12;
    for (let i = 0; i < N; i++) { const x = tx0 + tw * (0.015 + 0.97 * hash(i * 2.71 + 3)), y = ty0 + th * (0.1 + 0.75 * hash(i * 1.37 + 8)), l = th * (0.5 + 2.3 * hash(i * 3.9 + 1)) * r2, w = th * (0.022 + 0.085 * hash(i * 5.1 + 2) ** 2), p = [0, 0.3, 0.65, 1].map((u) => [x + jj(i + u * 7, th * 0.018), y + l * u]); (i % 3 ? (thin += tap(T(p), w * 0.7, w * 0.25)) : (wide += tap(T(p), w * 1.7, w * 0.5, w * 0.6))); }
    s += F(wide, M.chalkS, 0.42 * r2) + F(thin, M.chalk, 0.72 * r2);
  }
  word("COME", box.come, 2, 0);
  const cells = word("TOMORROW", box.tom, 7, run);
  if (run > 0.004) { let th_ = "", bead = "", glint = ""; const fade = 1 - 0.35 * r2;
    cells.forEach((a, i) => { const F0 = { T: [0.51], O: [0.36, 0.62], M: [0.05, 0.96], R: [0.1, 0.95], W: [0.24, 0.76] }[a.c]; F0.forEach((u, j) => { const de = 0.45 * hash(i * 2.3 + j * 1.1), g = clamp((r0 * 1.45 - de) / 1), l = th * (0.12 + 0.62 * hash(i * 3.7 + j * 5 + 1)) * (g + 1.1 * r2); if (g <= 0) return; const [x, y] = cellPt(a, [u, 0.97]), w = a.sw * (0.17 + 0.13 * hash(i + j * 3)); const p = [0, 0.35, 0.7, 1].map((v) => [x + jj(i * 5 + j + v * 3, a.sw * 0.12), y + (l + a.sw * 0.4) * v]); th_ += tap(T(p), w * 2, w); const e = p[3]; bead += cur(T(oval(e[0], e[1], w * 0.95, w * 1.4, i, 7, 0.05)), true); }); });
    s += F(th_ + bead, M.chalk, 0.95 * fade); }
  if (o.dust) { let d = ""; const t = o.t ?? 0; for (let i = 0; i < 46; i++) { const l = 0.9 + 0.9 * hash(i), c = t / l + hash(i * 3.1), u = c - Math.floor(c), k = hash(i * 7.7 + Math.floor(c)); if (hash(i * 1.9) > o.dust) continue; const x = lerp(tx0, tx1, k) + Math.sin(u * 5 + i) * 8, y = ty1 + u * u * 330, r = (1.4 + 2.6 * hash(i * 5)) * (1 - u * 0.6); d += cur(T(oval(x, y, r, r, i, 5)), true); } s += F(d, E.dust, 0.75); }
  return s;
}
// where the chalk is while TOMORROW is gone over again: u 0..1 as `strokes`
export function pen(S, u) { const w = "TOMORROW", c = clamp(u, 0, 0.9999) * w.length, i = Math.floor(c), a = layout(w, S.words.tom)[i], st = GLY[a.c][1], v = (c - i) * st.length, j = Math.floor(v), p = resample(smoothPts(st[j]).map((q) => cellPt(a, q)), 6), q = p[Math.min(p.length - 1, Math.floor((v - j) * p.length))]; return S.map(...q); }

// ================================================================= THE MARKS: chalk-white scratches; the 5th of each five lies across the four
function markGeo(m, i) { const [x, y, st, h] = m, g = Math.floor(i / 5), j = i % 5, big = h > 150, hh = big ? h * 0.74 : h, ox = big ? 0 : g * st * 5.6, oy = big ? g * h * 0.835 : 0; return j < 4 ? { x0: x + ox + j * st + jj(i * 3.1, st * 0.09), y0: y + oy + jj(i * 1.7, hh * 0.05), x1: x + ox + j * st + jj(i * 2.3 + 1, st * 0.12), y1: y + oy + hh * (0.96 + jj(i, 0.05)) } : { x0: x + ox - st * 0.42, y0: y + oy + hh * 0.72, x1: x + ox + st * 3.5, y1: y + oy + hh * 0.24 }; }
export function marks(view, n, u = 1, o = {}) {
  const m = Array.isArray(view) ? view : NP.MARKS[view], map = o.map ?? ((x, y) => [x, y]); if (!m || !n) return ""; let a = "", b = "", d = "", sc = "";
  for (let i = 0; i < n; i++) { const g = markGeo(m, i), k = i === n - 1 ? clamp(u) : 1; if (k < 0.01) continue; const h = m[3], w = Math.min(m[2] * 0.2, h * 0.09), cx = jj(i * 7, w * 0.5), p = [0, 0.3, 0.62, 1].map((v) => { const q = v * k; return map(lerp(g.x0, g.x1, q) + (v && v < 1 ? cx : 0), lerp(g.y0, g.y1, q)); }), P0 = resample(p, w * 0.5);
    sc += tap(p.map(([x, y]) => [x + w * 0.35, y + w * 0.3]), w * 1.5, w * 0.9); a += poly(chalkBand(P0, w * 1.05, i * 5 + 2, 0.2, w * 0.45)); P0.forEach(([x, y], q) => { if (hash(i * 13 + q) > 0.6) b += poly([[x + jj(q + i, w * 0.3), y - w * 0.5], [x + w * 0.08, y], [x, y + w * 0.5]]); if (hash(i * 17 + q * 1.3) > 0.66) { const e = [x + jj(q * 3 + i, w * 1.5), y + jj(q * 5 + i, w)]; d += poly([[e[0] - w * 0.09, e[1]], [e[0], e[1] - w * 0.1], [e[0] + w * 0.1, e[1] + w * 0.05]]); } }); }
  return F(sc, M.wallD, 0.85) + F(a, M.chalk) + F(b, M.wall, 0.6) + F(d, M.chalk, 0.8);
}

// ================================================================= WALLS
function brickHole(P, x, y, w, h, seed, k, o = {}) {   // the plaster has fallen off: bricks behind a broken edge
  const N = 13, pts = Array.from({ length: N }, (_, i) => { const a = (i / N) * PI * 2, sq = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) ** 0.55, q = sq * (0.86 + 0.28 * hash(seed + i * 3.7)); return [x + Math.cos(a) * w * 0.5 * q, y + Math.sin(a) * h * 0.5 * q]; });
  const d = poly(on(P, pts)), bh = o.bh ?? 30 * k, bw = bh * 2.15, S = P.k(x, y); let br = "", brL = "", brD = "", inkd = "", tint = "";
  for (let r = 0, yy = y - h * 0.8; yy < y + h * 0.8; r++, yy += bh) for (let xx = x - w * 0.8 - (r % 2 ? bw * 0.5 : 0) - hash(seed) * bw * 0.5; xx < x + w * 0.8; xx += bw) { const s = seed + r * 7.1 + xx * 0.013, q = [[xx + 3 * k + jj(s, 2 * k), yy + 3 * k + jj(s + 1, 2 * k)], [xx + bw - 3 * k, yy + 3 * k + jj(s + 2, 2 * k)], [xx + bw - 3 * k + jj(s + 3, 2 * k), yy + bh - 3 * k], [xx + 3 * k, yy + bh - 3 * k + jj(s + 4, 2 * k)]], dd = poly(on(P, q)); br += dd; if (hash(s + 5) > 0.55) tint += dd; brD += poly(on(P, [[q[3][0], q[3][1]], [q[2][0], q[2][1]], [q[2][0], q[2][1] - bh * 0.24], [q[3][0], q[3][1] - bh * 0.18]])); brL += poly(on(P, [[q[0][0] + 4 * k, q[0][1] + 4 * k], [q[1][0] - bw * 0.3, q[1][1] + 4 * k]]), false); }
  const rim = poly(on(P, pts.map(([px, py]) => [px + 5 * k, py + 7 * k]))), lip = poly(on(P, pts.map(([px, py]) => [x + (px - x) * 1.05, y + (py - y) * 1.05])));
  return F(lip, M.wallL, 0.65) + F(d, M.mortar) + clipTo(d, coarse(FS(br, M.brick, 2 * k * S, mix(M.brickD, E.ink, 0.6)) + F(tint, mix(M.brick, M.brickD, 0.45)) + F(brD, M.brickD, 0.8) + L(brL, mix(M.brick, M.wallL, 0.45), 2.6 * k * S, 0.8)) + `<path d="${poly(on(P, [[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h]]))}${rim}" fill="${E.ink}" fill-rule="evenodd" opacity=".5"/>`) + ink(d, 4 * k * S, seed);
}
function crackD(P, x, y, l, a, seed, k) { const p = [[x, y]]; let cx = x, cy = y; for (let i = 0; i < 6; i++) { const b = a + jj(seed + i * 2.1, 0.75); cx += Math.cos(b) * l / 6; cy += Math.sin(b) * l / 6; p.push([cx, cy]); } let d = poly(NB.taperPts(on(P, p), 4.6 * k * P.k(x, y), 0.6)); for (const j of [2, 4]) { const b = a + (j === 2 ? 0.95 : -0.85) + jj(seed + j, 0.3), q = p[j]; d += poly(NB.taperPts(on(P, [q, [q[0] + Math.cos(b) * l * 0.1, q[1] + Math.sin(b) * l * 0.1], [q[0] + Math.cos(b + jj(seed, 0.5)) * l * 0.21, q[1] + Math.sin(b + 0.2) * l * 0.21]]), 2.8 * k * P.k(x, y), 0.5)); } return d; }
// plaster: pts = local outline; o { k (detail size), seed, col [base, light, dark], holes [[x, y, w, h]], cracks [[x, y, len, angle]], n strokes, eave y (hard shadow under a roof), foot y (damp) }
export function plaster(P, pts, o = {}) {
  const k = o.k ?? 1, sd = o.seed ?? 1, [c, cl, cd] = o.col ?? [M.wall, M.wallL, M.wallD], xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), x0 = Math.max(o.clampX?.[0] ?? -1e9, Math.min(...xs)), x1 = Math.min(o.clampX?.[1] ?? 1e9, Math.max(...xs)), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0, S = P.k((x0 + x1) / 2, (y0 + y1) / 2), d = poly(on(P, wobP(pts, sd, 3 * k, 90 * k)));
  let s = F(d, c), g = ""; const blob = (x, y, rx, ry, sdd) => cur(on(P, oval(x, y, rx, ry, sdd, 11, 0.24)), true);
  let a = "", b = "", b2 = ""; for (let i = 0; i < (o.blobs ?? 5); i++) { a += blob(x0 + w * hash(sd + i * 2.7), y0 + h * hash(sd + i * 3.9 + 1), w * (0.1 + 0.14 * hash(sd + i)), h * (0.06 + 0.1 * hash(sd + i + 5)), sd + i * 9); b += blob(x0 + w * hash(sd + i * 5.7 + 2), y0 + h * hash(sd + i * 6.9 + 3), w * (0.08 + 0.13 * hash(sd + i * 2)), h * (0.05 + 0.1 * hash(sd + i * 3 + 5)), sd + i * 7 + 3); }
  g += F(a, mix(c, cl, 0.5), 0.5) + F(b, mix(c, cd, 0.5), 0.5);
  if (o.foot != null) { const fy = o.foot, N = 14; g += F(cur(on(P, [[x0 - 40, fy + 90 * k], ...Array.from({ length: N + 1 }, (_, i) => [x0 + (w * i) / N, fy - (30 + 85 * hash(sd + i * 1.7)) * k]), [x1 + 40, fy + 90 * k]]), true), cd, 0.7) + F(cur(on(P, [[x0 - 40, fy + 90 * k], ...Array.from({ length: N + 1 }, (_, i) => [x0 + (w * i) / N, fy - (8 + 34 * hash(sd + i * 2.9)) * k]), [x1 + 40, fy + 90 * k]]), true), mix(cd, M.groundD, 0.6), 0.8); }
  let st = "", st2 = "", dots = ""; const nn = o.n ?? 40; for (let i = 0; i < nn; i++) { const x = x0 + w * hash(sd + i * 1.31), y = y0 + h * hash(sd + i * 2.17), l = (18 + 50 * hash(sd + i)) * k, aa = jj(sd + i * 4, 0.35) + (hash(sd + i * 3) > 0.7 ? 1.3 : 0), q = poly(on(P, [[x, y], [x + Math.cos(aa) * l * 0.5, y + Math.sin(aa) * l * 0.5 + jj(i, 3 * k)], [x + Math.cos(aa) * l, y + Math.sin(aa) * l]]), false); i % 3 ? (st += q) : (st2 += q); if (i % 2) { const X = x0 + w * hash(sd + i * 7.3), Y = y0 + h * hash(sd + i * 8.9), r = (1.5 + 3 * hash(i)) * k; { const c0 = P(X, Y); dots += dia(c0[0], c0[1], r * S); } } }
  g += L(st, cd, 2.6 * k * S, 0.45) + L(st2, cl, 3 * k * S, 0.6) + F(dots, cd, 0.6);
  if (o.moon) { const mc = mix(cl, M.moonC, sunny() ? 0.1 : 0.4), md = poly(on(P, wobP(o.moon, sd + 3, 7 * k, 90 * k))); g += F(md, mc, sunny() ? 0.3 : 0.32); }
  for (const q of o.cracks ?? []) b2 += crackD(P, q[0], q[1], q[2], q[3], sd + q[0], k); g += b2 ? F(b2, mix(cd, E.ink, 0.6)) : "";
  for (const [i, q] of (o.holes ?? []).entries()) g += brickHole(P, ...q.slice(0, 4), sd + i * 17 + 3, k, { bh: q[4] });
  if (o.eave != null) { const N = Math.max(4, Math.round(w / (70 * k))), y = o.eave; g += F(poly(on(P, [[x0 - 60, y - 200 * k], ...Array.from({ length: N * 2 + 1 }, (_, i) => [x0 + (w * i) / (N * 2), y + (i % 2 ? 0 : 20 * k) + jj(sd + i, 5 * k)]), [x1 + 60, y - 200 * k]])), mix(cd, E.ink, 0.35), 0.62); }
  if (o.extra) g += o.extra;
  return s + clipTo(d, g) + (o.line === 0 ? "" : ink(d, (o.line ?? 7) * S * k, sd));
}
// round clay tiles on a slope: local rect [x0, y ridge, x1, y eave]; o { k, seed, rows, moss, tin [x0, x1, row0, row1] }
export function tiles(P, [x0, yr, x1, ye], o = {}) {
  const k = o.k ?? 1, sd = o.seed ?? 1, pw = 46 * k, rows = o.rows ?? 4, N = Math.max(2, Math.round((x1 - x0) / pw)), w = (x1 - x0) / N, S = P.k((x0 + x1) / 2, (yr + ye) / 2), v = (r) => lerp(yr, ye, (r / rows) ** 1.12), pc = o.col ?? [M.tile, M.tileL, M.tileD], rim = mix(pc[1], M.moonC, 0.55);
  const base = poly(on(P, [[x0, yr], [x1, yr], [x1, ye], [x0, ye]])); let s = F(base, pc[2]), lit = "", tone = "", tone2 = "", hi = "", moss = "", gone = "";
  for (let r = 0; r < rows; r++) for (let c = 0; c < N; c++) { const s0 = sd + r * 17.3 + c * 3.1, a = x0 + c * w, y0 = v(r) - (r ? 5 * k : 0), y1 = v(r + 1) + jj(s0, 4 * k), sl = jj(s0 + 3, 2.5 * k), e = hash(s0 + 1);
      const q = on(P, [[a + w * 0.1, y0], [a + w * 0.9, y0], [a + w * 0.94 + sl, y1 - 4 * k], [a + w * 0.72 + sl, y1 + 4 * k], [a + w * 0.3 + sl, y1 + 4 * k], [a + w * 0.06 + sl, y1 - 4 * k]]), dd = poly(q); if (e > 0.994) { gone += dd; continue; } (e < 0.24 ? (tone += dd) : e < 0.42 ? (tone2 += dd) : (lit += dd)); hi += poly(on(P, [[a + w * 0.3, y0 + 4 * k], [a + w * 0.28 + sl, y1 - 6 * k]]), false); if (hash(s0 + 8) > 0.86 - 0.1 * (o.moss ?? 1)) moss += cur(on(P, oval(a + w * 0.5, y1 - 3 * k, w * 0.5, 9 * k, s0, 6, 0.3)), true); }
  const tw = Math.max(1.3, 2.6 * k * S); s += coarse(FS(lit, pc[0], tw) + FS(tone, mix(pc[0], pc[2], 0.4), tw) + FS(tone2, mix(pc[0], pc[1], 0.4), tw) + F(gone, E.ink, 0.8) + L(hi, mix(pc[1], rim, 0.35), 4 * k * S, 0.8) + F(moss, M.grassD, 0.85));
  if (o.tin) { const [a, b, r0, r3] = o.tin, q = [[a, v(r0)], [b, v(r0) + 6 * k], [b + 8 * k, v(r3) + 14 * k], [a - 5 * k, v(r3) + 8 * k]], dd = poly(on(P, q)); let co = "", cl = ""; for (let i = 1; i < 9; i++) { const u = i / 9, L1 = on(P, [[lerp(a, b, u), v(r0)], [lerp(a - 5 * k, b + 8 * k, u), v(r3) + 10 * k]]); i % 2 ? (co += poly(L1, false)) : (cl += poly(L1, false)); } s += F(dd, M.tin) + clipTo(dd, L(co, M.tinD, 9 * k * S, 0.9) + L(cl, mix(M.tin, M.moonC, 0.6), 3 * k * S, 0.9) + F(cur(on(P, oval(lerp(a, b, 0.7), v(r3) - 6 * k, (b - a) * 0.22, 26 * k, 4, 9, 0.3)), true), M.brick, 0.6)) + ink(dd, 4.5 * k * S, 5) + shadowUnderStone(P, lerp(a, b, 0.42), v(r0) + 26 * k, 26 * k); }
  return s;
}
const shadowUnderStone = (P, x, y, w) => { const S = P.k(x, y), d = cur(on(P, oval(x, y, w, w * 0.62, 7, 8, 0.16)), true); return F(d, M.stepD) + F(cur(on(P, oval(x - w * 0.1, y - w * 0.18, w * 0.7, w * 0.36, 9, 8, 0.14)), true), M.step) + ink(d, 3.4 * S * w / 26, 3); };
const pcM = (o) => (o.col ? o.col[0] : M.tile);
// the eaves seen from the front: slope, tile mouths, board, rafters; y = lower edge of the tile mouths
export function eaves(P, x0, x1, yr, ye, o = {}) {
  const k = o.k ?? 1, sd = o.seed ?? 1, S = P.k((x0 + x1) / 2, ye), pw = 46 * k, N = Math.max(2, Math.round((x1 - x0) / pw)), w = (x1 - x0) / N, ry = 13 * k; let s = "";
  // rafters + board below
  const rh = (o.raftH ?? 44) * k, rv = (o.raftW ?? 34) / 34; let ra = "", rl = "", rd = "", rk = ""; for (let x = x0 + 40 * k; x < x1; x += (o.raft ?? 124) * k) { const w3 = 34 * k * rv, sl = (o.raftS ?? 0) * k, a = [[x, ye - 6 * k], [x + w3, ye - 6 * k], [x + w3 - k + sl, ye + rh], [x + k + sl, ye + rh]]; ra += poly(on(P, a)); rd += poly(on(P, [[x + w3 * 0.7, ye - 6 * k], a[1], a[2], [x + w3 * 0.7 + sl, ye + rh]])); rl += poly(on(P, [[x + w3 * 0.2 + sl * 0.3, ye + 16 * k], [x + w3 * 0.2 + sl * 0.9, ye + rh - 7 * k]]), false); if (!o.raftS) rk += cur(on(P, oval(x + w3 * 0.44, ye + rh * 0.6, 7 * k, 8 * k, x, 7)), true); }
  const bd = poly(on(P, [[x0, ye - 4 * k], [x1, ye - 4 * k], [x1, ye + 15 * k], [x0, ye + 15 * k]]));
  s += F(ra, M.beam) + F(rd, M.beamD) + L(rl, M.beamL, 3 * k * S, 0.8) + L(rk, M.beamD, 2.4 * k * S, 0.8) + ink(ra, 4.4 * k * S, sd) + F(bd, M.beamD) + L(poly(on(P, [[x0, ye + 11 * k], [x1, ye + 11 * k]]), false), M.beam, 3 * k * S) + ink(bd, 4 * k * S, sd + 1);
  s += o.noSlope ? "" : tiles(P, [x0, yr, x1, ye], { ...o, k });
  let m = "", mi = "", mh = ""; for (let c = 0; c < N; c++) { const cx = x0 + (c + 0.5) * w, y = ye - 2 * k + jj(sd + c * 2.2, 3.5 * k); m += cur(on(P, [[cx - w * 0.5, y + 4 * k], [cx - w * 0.42, y - ry], [cx, y - ry * 1.6], [cx + w * 0.42, y - ry], [cx + w * 0.5, y + 4 * k], [cx + w * 0.3, y + 6 * k], [cx - w * 0.3, y + 6 * k]]), true); mi += cur(on(P, [[cx - w * 0.31, y + 4 * k], [cx - w * 0.26, y - ry * 0.55], [cx, y - ry], [cx + w * 0.26, y - ry * 0.55], [cx + w * 0.31, y + 4 * k]]), true); mh += cur(on(P, [[cx - w * 0.4, y - ry * 0.7], [cx - w * 0.2, y - ry * 1.35], [cx + w * 0.12, y - ry * 1.4]]), false); }
  return s + FS(m, pcM(o), Math.max(1.5, 3.4 * k * S)) + F(mi, E.ink, 0.88) + L(mh, mix(M.tileL, M.moonC, 0.65), 3.6 * k * S);
}

// ================================================================= THE DOOR
// leaf({ rect [x0, y0, x1, y1] shut, in local px; open 0..1; P; eye [x, y] vanishing point; dist (3 door widths); words box | null; run, strokes, dust, t; k detail; tone [door, dark, light]; d detail level; straps [v, v]; handleV; crack })
export function leaf(o) {
  const { rect: [x0, y0, x1, y1], P = FLAT } = o, W = x1 - x0, H = y1 - y0, k = o.k ?? W / 320, a = clamp(o.open ?? 0) * 80 * PI / 180, D = (o.dist ?? 2.6) * W, eye = o.eye ?? [540, 960], ca = Math.cos(a), sa = Math.sin(a), det = o.d ?? 1, sd = o.seed ?? 3, [dc, dd, dl] = o.tone ?? [M.door, M.doorD, M.doorL];
  const R = withK((x, y) => { const f = D / (D + (x - x0) * sa), X = x0 + (x - x0) * ca; return P(eye[0] + (X - eye[0]) * f, eye[1] + (y - eye[1]) * f); }), S = R.k((x0 + x1) / 2, (y0 + y1) / 2), n = o.planks ?? 5, gaps = [], ws = Array.from({ length: n }, (_, i) => 1 + jj(sd + i * 3.3, 0.16)), tw = ws.reduce((p, q) => p + q, 0); let cx = x0; ws.forEach((q, i) => { cx += (q / tw) * W; if (i < n - 1) gaps.push(cx); });
  const ed = [x0, ...gaps, x1], out = poly(on(R, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]])); let g = "", dark = "", lite = "", gr = "", gr2 = "", kn = "", joints = "", jl = "", worn = "";
  for (let i = 0; i < n; i++) { const a0 = ed[i], b0 = ed[i + 1], w = b0 - a0, c = mix(dc, hash(sd + i * 5.1) > 0.5 ? dl : dd, 0.08 + 0.2 * hash(sd + i * 7.7)); g += F(poly(on(R, [[a0, y0], [b0, y0], [b0, y1], [a0, y1]])), c);
    dark += poly(on(R, [[b0 - w * 0.13, y0], [b0, y0], [b0, y1], [b0 - w * 0.09, y1], [b0 - w * 0.15, (y0 + y1) / 2]])); jl += poly(seg(R, [a0 + 5 * k, y0], [a0 + 5 * k, y1], 5, 1.6 * k, sd + i), false); if (i) joints += poly(NB.taperPts(seg(R, [a0, y0], [a0, y1], 7, 1.4 * k, sd + i * 2), 4.5 * k * S, 5.5 * k * S, 2 * k * S, i));
    const m = Math.round(9 * det); for (let j = 0; j < m; j++) { const u = a0 + w * (0.1 + 0.8 * hash(sd + i * 31 + j * 1.9)), v0 = y0 + H * hash(sd + i * 17 + j * 2.7), l = H * (0.05 + 0.2 * hash(sd + i * 11 + j * 3.3)), p = seg(R, [u, v0], [u + jj(i + j, 4 * k), Math.min(y1, v0 + l)], 4, 3.2 * k, sd + i * 7 + j); j % 3 ? (gr += poly(NB.taperPts(p, 0.7, 0.7, 2.8 * k * S, j))) : (gr2 += poly(NB.taperPts(p, 0.6, 0.6, 2.6 * k * S, j))); }
    if (det > 0.45 && hash(sd + i * 9) > 0.3) { const kx = a0 + w * (0.35 + 0.3 * hash(i + sd)), ky = y0 + H * (0.1 + 0.8 * hash(sd + i * 4.4)); for (const r of [1, 0.55, 0.2]) kn += cur(on(R, oval(kx, ky, 9 * k * r, 17 * k * r, i, 8, 0.1)), true); }
    if (det > 0.7) for (let j = 0; j < 4; j++) { const u = a0 + w * hash(sd + i * 3 + j * 5), v = j < 3 ? y1 - H * 0.085 * hash(i * 2 + j) : y0 + H * 0.5 * hash(i + j); worn += cur(on(R, oval(u, v, (5 + 9 * hash(i + j)) * k, (12 + 26 * hash(i * 3 + j)) * k, i * 7 + j, 7, 0.35)), true); } }
  let ch = "", chD = "", chL = "", chG = ""; if (det > 0.7) for (let i = 0; i < n * 3; i++) { const a0 = ed[i % n], b0 = ed[(i % n) + 1], w = b0 - a0, sx = sd + i * 3.7, v = i < n ? 0.03 + 0.12 * hash(sx) : i < n * 2 ? 0.81 + 0.15 * hash(sx) : 0.3 * hash(sx + 4), cx = a0 + w * (0.2 + 0.6 * hash(sx + 1)), cy = y0 + H * v, rx = w * (0.1 + 0.2 * hash(sx + 2)), ry = rx * (1.5 + 2.2 * hash(sx + 3)), q = Array.from({ length: 11 }, (_, j) => { const A = (j / 11) * PI * 2, z = 0.62 + 0.6 * hash(sx + j * 2.9); return [clamp(cx + Math.cos(A) * rx * z, a0 + 4 * k, b0 - 4 * k), cy + Math.sin(A) * ry * z]; }), S1 = (dx, dy) => poly(on(R, q.map(([x, y]) => [x + dx * k, y + dy * k]))); ch += S1(0, 0); chL += S1(1.6, 3.4); chD += S1(-1, -2.2); for (let j = 0; j < 3; j++) { const u = cx + rx * (j - 1) * 0.42; chG += poly(NB.taperPts(seg(R, [u, cy - ry * 0.55], [u + jj(j + i, 3 * k), cy + ry * 0.5], 3, 2 * k, j + i), 0.5, 0.5, 2.4 * k * S)); } }
  g += F(dark, dd, 0.75) + F(chL, dl, 0.75) + F(chD, mix(dd, E.ink, 0.5), 0.8) + F(ch, mix(M.beam, dc, 0.35)) + F(chG, mix(M.beamD, dd, 0.3), 0.85) + F(worn, mix(dc, M.beamL, 0.5), 0.5) + L(jl, dl, 2.4 * k * S, 0.7) + F(gr, dd, 0.9) + F(gr2, dl, 0.65) + L(kn, dd, 2.2 * k * S, 0.9) + F(joints, mix(dd, E.ink, 0.72));
  g += F(poly(on(R, [[x0, y0], [x1, y0], [x1, y0 + H * 0.018], [x0 + W * 0.05, y0 + H * 0.03], [x0 + W * 0.035, y1], [x0, y1]])), mix(dd, E.ink, 0.4), 0.7);   // shadow of the frame
  if (o.damp !== 0) g += F(cur(on(R, [[x0 - 9, y1 + 20], ...Array.from({ length: 11 }, (_, i) => [x0 + (W * i) / 10, y1 - H * (0.02 + 0.05 * hash(sd + i * 1.3))]), [x1 + 9, y1 + 20]]), true), mix(dd, E.ink, 0.3), 0.55);
  // battens with iron ends (key-i1)
  const bat = (v) => { const y = y0 + H * v, h = (o.batH ?? 46) * k, q = [[x0 + W * 0.022, y - h / 2 + 2 * k], [x1 - W * 0.022, y - h / 2 - 1 * k], [x1 - W * 0.02, y + h / 2], [x0 + W * 0.02, y + h / 2 + 2 * k]], d = poly(on(R, q)); let s = F(poly(on(R, q.map(([x, yy]) => [x + 3 * k, yy + 11 * k]))), E.ink, 0.42) + F(d, mix(dc, dl, 0.18)), b = "", bh = ""; s += F(poly(on(R, [[q[3][0], q[3][1]], [q[2][0], q[2][1]], [q[2][0], y + h * 0.2], [q[3][0], y + h * 0.26]])), dd, 0.9) + L(poly(seg(R, [q[0][0] + 4 * k, y - h * 0.34], [q[1][0] - 4 * k, y - h * 0.4], 5, 1.4 * k, 4), false), dl, 3.4 * k * S);
    if (det > 0.4) s += F([0.18, 0.55].map((u, i) => poly(NB.taperPts(seg(R, [x0 + W * u, y + (i ? 5 : -3) * k], [x0 + W * (u + 0.26), y + (i ? 2 : -6) * k], 4, 2 * k, i + v * 9), 0.6, 0.6, 2.8 * k * S))).join(""), dd, 0.9);
    for (const [u0, u1] of [[0.0, 0.17]]) { const iq = [[x0 + W * u0 - 5 * k, y - h * 0.36], [x0 + W * u1, y - h * 0.3], [x0 + W * (u1 + 0.035), y], [x0 + W * u1, y + h * 0.3], [x0 + W * u0 - 5 * k, y + h * 0.36]], id = poly(on(R, iq)); s += F(id, M.iron) + L(poly(on(R, [[iq[0][0] + 5 * k, iq[0][1] + 5 * k], [iq[1][0] - 2 * k, iq[1][1] + 5 * k]]), false), M.ironL, 2.6 * k * S, 0.9) + ink(id, 3.2 * k * S, 3); }
    for (const u of det < 0.3 ? [0.36, 0.9] : [0.07, 0.14, 0.36, 0.64, 0.9]) { const X = x0 + W * u, r = 6.2 * k; b += cur(on(R, oval(X, y + jj(u * 9, 3 * k), r, r, u * 7, 7, 0.06)), true); bh += cur(on(R, oval(X - 1.8 * k, y - 2 * k + jj(u * 9, 3 * k), 1.9 * k, 1.9 * k, 1, 5, 0)), true); }
    return s + ink(d, 4.4 * k * S, v * 10) + F(b, M.iron) + L(b, E.ink, 2 * k * S) + F(bh, M.ironL); };
  g += (o.straps ?? [0.2, 0.8]).map(bat).join("");
  let wd = ""; if (o.words) wd = doorWords(o.words, { run: o.run, strokes: o.strokes, dust: o.dust, t: o.t, map: R, d: det, gaps: det > 0.4 ? gaps : null, back: mix(dc, dd, 0.4) });
  // handle and latch on the right
  const hv = y0 + H * (o.handleV ?? 0.56), hx = x1 - W * 0.1, B = (p) => on(R, p.map(([x, y]) => [hx + x * k, hv + y * k])); let h = "";
  const hd = poly(B([[-7, -48], [7, -50], [8, 48], [-6, 50]])), bow = cur(B([[0, -38], [-20, -34], [-25, 0], [-20, 34], [0, 38]])), pl = (y) => cur(B(oval(0, y, 11, 13, y, 8, 0.05)), true);
  h += L(cur(B([[5, -30], [-12, -26], [-16, 8], [-12, 42], [6, 46]])), E.ink, 9 * k * S, 0.35) + F(pl(-40) + pl(40), M.iron) + ink(pl(-40) + pl(40), 3 * k * S, 2) + L(bow, E.ink, 17 * k * S) + L(bow, M.iron, 10.5 * k * S) + L(cur(B([[-10, -35], [-22, -26], [-26.5, 0], [-23, 20]])), M.ironL, 3 * k * S);
  const ly = o.latchDY ?? 104, lb = poly(B([[-46, ly - 9], [30, ly - 10], [30, ly + 9], [-46, ly + 10]])), pa = poly(B([[-34, ly - 19], [-18, ly - 19], [-18, ly + 19], [-34, ly + 19]])) + poly(B([[4, ly - 19], [18, ly - 19], [18, ly + 19], [4, ly + 19]])), lk = cur(B([[-24, ly + 26], [-4, ly + 24], [-2, ly + 56], [-14, ly + 62], [-27, ly + 54]]), true);
  h += F(poly(B([[-44, ly + 2], [32, ly + 1], [32, ly + 20], [-44, ly + 21]])), E.ink, 0.4) + F(lb, mix(M.iron, M.ironL, 0.25)) + ink(lb, 3.2 * k * S, 5) + L(poly(B([[-42, ly - 4], [26, ly - 5]]), false), M.ironL, 2.8 * k * S) + F(pa, M.iron) + ink(pa, 3 * k * S, 6) + L(cur(B([[-22, ly + 28], [-22, ly + 8], [-6, ly + 8], [-6, ly + 28]])), M.ironL, 4.4 * k * S) + F(lk, M.iron) + ink(lk, 3 * k * S, 7) + F(cur(B(oval(-14, ly + 41, 3.4, 5.6, 1, 6, 0)), true), E.ink) + L(cur(B([[-20, ly + 30], [-21, ly + 50]])), M.ironL, 2.4 * k * S);
  if (o.latch === false) h = ""; else if (det < 0.5) h = L(bow, E.ink, 17 * k * S) + L(bow, M.iron, 10 * k * S) + F(lb, mix(M.iron, M.ironL, 0.3)) + ink(lb, 3.2 * k * S, 5);
  let edge = ""; if (a > 0.02) edge = F(poly(on(R, [[x1 - 9 * k, y0], [x1, y0], [x1, y1], [x1 - 7 * k, y1]])), mix(M.glow, M.beamL, 0.35), 0.75 * (o.lamp ?? 1));
  const svg = F(out, dc) + clipTo(out, g + wd + edge) + ink(out, 6.5 * Math.min(k, 2) * S, 2) + h;
  const p = (x, y) => R(x, y);
  return { svg, map: R, gaps, at: { doorC: p((x0 + x1) / 2, (y0 + y1) / 2), handle: B([[-24, 0]])[0], latch: B([[-14, ly]])[0], leafTL: p(x0, y0), leafTR: p(x1, y0), leafBR: p(x1, y1), leafBL: p(x0, y1) } };
}
// frame + opening + leaf in a wall. rect = the leaf shut. o: like leaf + jamb (width), room svg, lamp, crack, sill false
export function doorway(P, rect, o = {}) {
  const [x0, y0, x1, y1] = rect, W = x1 - x0, H = y1 - y0, k = o.k ?? W / 320, S = P.k((x0 + x1) / 2, (y0 + y1) / 2), j = (o.jamb ?? 24) * k, lamp = o.lamp ?? 1, cr = clamp(o.crack ?? 0.5) * lamp, [fc, fd, fl] = o.frameC ?? [M.frame, M.frameD, mix(M.frame, M.doorL, 0.45)]; let s = "";
  const op = poly(on(P, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]])), box = (q, c, sd, lite) => { const d = poly(on(P, q)); return F(d, c) + (lite ? L(poly(on(P, lite), false), fl, 3.4 * k * S, 0.85) : "") + ink(d, 5.4 * Math.min(k, 2) * S, sd); };
  s += F(poly(on(P, [[x0 - j * 1.4, y0 - j * 1.6], [x1 + j * 1.9, y0 - j * 1.6], [x1 + j * 1.9, y1], [x0 - j * 1.4, y1]])), E.ink, 0.28);
  s += box([[x0 - j, y0 - j * 0.6], [x0, y0], [x0, y1], [x0 - j, y1]], fc, 1, [[x0 - j * 0.75, y0], [x0 - j * 0.72, y1]]) + box([[x1, y0], [x1 + j, y0 - j * 0.6], [x1 + j, y1], [x1, y1]], fd, 2, [[x1 + j * 0.3, y0 + 8 * k], [x1 + j * 0.32, y1 - 10 * k]]) + box([[x0 - j * 1.35, y0 - j * 1.15], [x1 + j * 1.35, y0 - j * 1.2], [x1 + j * 1.3, y0], [x0 - j * 1.3, y0]], mix(fc, fl, 0.15), 3, [[x0 - j * 1.1, y0 - j * 0.9], [x1 + j * 1.1, y0 - j * 0.95]]);
  if ((o.d ?? 1) > 0.4) s += F([0.12, 0.4, 0.73].map((v, i) => poly(NB.taperPts(seg(P, [x0 - j * 0.45, y0 + H * v], [x0 - j * 0.5, y0 + H * (v + 0.17)], 4, 2 * k, i), 0.6, 0.6, 3 * k * S)) + poly(NB.taperPts(seg(P, [x1 + j * 0.6, y0 + H * (v + 0.07)], [x1 + j * 0.55, y0 + H * (v + 0.2)], 4, 2 * k, i + 5), 0.6, 0.6, 3 * k * S))).join(""), fd, 0.9);
  const open = clamp(o.open ?? 0), wm = lum(M.rwall) < 0.42 ? 0.55 * lamp : 0, warm = mix(mix(M.rwall, M.rwallL, 0.4 * lamp), M.glow, wm), dkR = mix(warm, M.rwallD, 1 - lamp * 0.8);
  if (open > 0.004) { const fy = y0 + H * 0.8, bw = W * 0.2; s += F(op, dkR) + clipTo(op, F(poly(on(P, [[x0, fy], [x1, fy], [x1, y1], [x0, y1]])), mix(M.rfloor, M.glow, wm * 0.6)) + F(poly(on(P, [[x1 - bw, y0 + H * 0.06], [x1, y0], [x1, y1], [x1 - bw, fy]])), M.rwallD) + F(poly(on(P, wobP([[x0 - 20, y0 + H * 0.16], [x0 + W * 0.55, y0 + H * 0.09], [x1 - bw, y0 + H * 0.15], [x1 + 20, y0 + H * 0.22], [x1 + 20, y0 + H * 0.5], [x1 - bw, y0 + H * 0.6], [x0 + W * 0.45, y0 + H * 0.68], [x0 - 20, y0 + H * 0.6]], 3, 5 * k, 60 * k))), mix(M.rwallL, M.glow, wm * 1.5), 0.75 * lamp) + F(poly(on(P, [[x0, y0], [x1, y0], [x1, y0 + H * 0.06], [x0, y0 + H * 0.06]])), M.rbeamD) + L(poly(on(P, [[x0, fy], [x1 - bw, fy], [x1, y1]]), false) + poly(on(P, [[x1 - bw, y0 + H * 0.06], [x1 - bw, fy]]), false), E.ink, 4 * k * S) + F(poly(on(P, [[x0 + W * 0.3, fy + H * 0.05], [x1 - bw, fy + H * 0.05], [x1 - W * 0.02, y1], [x0 + W * 0.1, y1]])), M.rfloorL, 0.55 * lamp) + (k > 1.4 && lamp > 0.05 ? F(poly(on(P, [[x0 + W * 0.56, y0 + H * 0.45], [x1 - bw, y0 + H * 0.447], [x1 - bw, y0 + H * 0.463], [x0 + W * 0.56, y0 + H * 0.466]])), M.shelf) + lampSvg(...P(x0 + W * 0.68, y0 + H * 0.447), k * 0.62, o.t ?? 0, lamp) : "") + (o.inside ?? "")); }
  else if (cr > 0) s += F(poly(on(P, [[x0 - 4 * k, y0 - 3 * k], [x1 + 5 * k, y0 - 3 * k], [x1 + 5 * k, y1 + 3 * k], [x0 - 4 * k, y1 + 3 * k]])), E.ink);
  const lf = leaf({ ...o, rect, P, k }); s += lf.svg;
  let light = "";
  if (cr > 0 && open < 0.004) { const w = (2.2 + 4.2 * cr) * k * S, col = mix(M.glow, E.flameCore, 0.45); s += L(poly(seg(P, [x1 + 0.5 * k, y0 + H * 0.02], [x1 + 0.5 * k, y1 - H * 0.005], 5, 0.5 * k), false), M.glow, w * 1.5, 0.95) + L(poly(seg(P, [x1 + 0.5 * k, y0 + H * 0.06], [x1 + 0.5 * k, y1 - H * 0.05], 5, 0.5 * k), false), col, w * 0.6) + L(poly(on(P, [[x0 + W * 0.06, y1 + 0.5 * k], [x1, y1 + 0.5 * k]]), false), M.glow, w * 1.5, 0.95); light = F(poly(on(P, [[x0 + W * 0.05, y1], [x1, y1], [x1 + 30 * k, y1 + 40 * k], [x0 - 10 * k, y1 + 40 * k]])), M.glow, 0.2 * cr); }
  if (open > 0.02) light += `<g style="mix-blend-mode:screen">` + F(poly(on(P, [[lerp(x1, x0, open * 0.8), y1], [x1, y1], [x1 + W * 0.42, y1 + 130 * k], [lerp(x1, x0, open * 0.8) - W * 0.05, y1 + 130 * k]])), M.glow, 0.32 * lamp) + `</g>`;
  return { svg: s, light, map: lf.map, at: lf.at, gaps: lf.gaps };
}
// the stone step: worn hollow in the middle. rect = [x0, y top back, x1, y top front], h = front height
export function step(P, [x0, y0, x1, y1], h, o = {}) {
  const k = o.k ?? 1, S = P.k((x0 + x1) / 2, y1), hol = (o.hollow ?? 16) * k, sk = o.skew ?? 26 * k, N = 8, edge = Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return [lerp(x0 - sk, x1 + sk, u) + (i % N ? jj(i * 3, 3 * k) : 0), y1 + hol * Math.exp(-(((u - 0.5) / 0.2) ** 2)) + jj(i * 2.2, 2.5 * k)]; });
  const top = cur(on(P, [[x0, y0], [x1, y0], ...edge.slice().reverse()]), true, 0.12), fr = poly(on(P, [...edge, [x1 + sk - 5 * k, y1 + h], [(x0 + x1) / 2, y1 + h + 4 * k], [x0 - sk + 6 * k, y1 + h]])), ho = cur(on(P, oval((x0 + x1) / 2, lerp(y0, y1, 0.62) + hol * 0.4, (x1 - x0) * 0.2, (y1 - y0) * 0.33, 3, 11, 0.09)), true);
  let ch = "", pit = "", pl = ""; for (let i = 0; i < 26; i++) { const x = lerp(x0 - sk * 0.6, x1 + sk * 0.6, hash(i * 1.7 + 2)), y = i % 2 ? lerp(y0 + 6 * k, y1, hash(i * 2.9)) : y1 + hol * 0.4 + h * (0.2 + 0.7 * hash(i * 3.3)), r = (2 + 5 * hash(i)) * k; pit += cur(on(P, oval(x, y, r * 1.8, r * 0.7, i, 6, 0.3)), true); if (i % 3 === 0) pl += poly(on(P, [[x, y], [x + (18 + 40 * hash(i)) * k, y + jj(i, 5 * k)]]), false); }
  ch = crackD(P, lerp(x0, x1, 0.8), y1 + 4 * k, h * 1.2, 1.7, 5, k) + crackD(P, lerp(x0, x1, 0.16), y1 + 2 * k, h, 1.3, 8, k);
  return F(poly(on(P, [[x0 - sk - 14 * k, y1 + h + 14 * k], [x0 - sk + 10 * k, y1 + h * 0.6], [x1 + sk, y1 + h * 0.6], [x1 + sk + 26 * k, y1 + h + 16 * k]])), E.ink, 0.45) + F(fr, M.stepD) + F(top, M.step) + clipTo(top, F(ho, mix(M.step, M.stepD, 0.55)) + L(cur(on(P, oval((x0 + x1) / 2, lerp(y0, y1, 0.66) + hol * 0.55, (x1 - x0) * 0.2, (y1 - y0) * 0.33, 3, 11, 0.09).slice(0, 6))), M.stepL, 3.4 * k * S, 0.85) + (o.warm ?? "")) + F(pit, mix(M.stepD, E.ink, 0.3), 0.55) + L(pl, M.stepL, 2.6 * k * S, 0.5) + L(cur(on(P, edge.map(([x, y]) => [x, y + 3 * k]))), M.stepL, 5 * k * S, 0.95) + F(ch, E.ink, 0.8) + (o.wet ? L(poly(on(P, [[x0 + 20 * k, lerp(y0, y1, 0.4)], [x0 + (x1 - x0) * 0.3, lerp(y0, y1, 0.42)]]), false) + poly(on(P, [[x0 + (x1 - x0) * 0.62, lerp(y0, y1, 0.75)], [x1 - 20 * k, lerp(y0, y1, 0.72)]]), false), M.wetL, 4 * k * S, 0.7 * o.wet) + F(ho, M.wet, 0.6 * o.wet) : "") + ink(top, 5 * k * S, 3) + ink(fr, 5.6 * k * S, 4);
}
// a window with iron bars; o { lit 0..1, k, n bars, shutters }
export function barWindow(P, [x0, y0, x1, y1], o = {}) {
  const k = o.k ?? 1, S = P.k((x0 + x1) / 2, (y0 + y1) / 2), W = x1 - x0, H = y1 - y0, lit = o.lit ?? 1, j = 17 * k, d = poly(on(P, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]])), out = poly(on(P, [[x0 - j, y0 - j], [x1 + j, y0 - j], [x1 + j, y1 + j * 0.4], [x0 - j, y1 + j * 0.4]])), sill = poly(on(P, [[x0 - j * 1.9, y1 + j * 0.3], [x1 + j * 1.9, y1 + j * 0.2], [x1 + j * 1.8, y1 + j * 1.5], [x0 - j * 1.8, y1 + j * 1.5]])); let b = "", bl = ""; const n = o.n ?? 5;
  for (let i = 1; i <= n; i++) { const x = x0 + (W * i) / (n + 1); b += poly(on(P, [[x, y0], [x, y1]]), false); bl += poly(on(P, [[x - 2 * k, y0 + 6 * k], [x - 2 * k, y1 - 6 * k]]), false); }
  for (const v of [0.33, 0.68]) b += poly(on(P, [[x0, y0 + H * v], [x1, y0 + H * v]]), false);
  const inside = lit > 0.02 ? F(d, mix(M.winD, M.rwall, lit)) + F(cur(on(P, oval(x0 + W * 0.45, y0 + H * 0.55, W * 0.42, H * 0.42, 3, 11, 0.08)), true), M.glow, 0.75 * lit) + F(cur(on(P, oval(x0 + W * 0.42, y0 + H * 0.6, W * 0.2, H * 0.22, 5, 9, 0.08)), true), mix(M.glow, E.flameCore, 0.5), 0.8 * lit) + F(poly(on(P, [[x0, y0], [x0 + W * 0.3, y0], [x0 + W * 0.17, y0 + H * 0.5], [x0 + W * 0.22, y1], [x0, y1]])), mix(M.cloth1, M.rwallD, 0.35), 0.95) + L(poly(on(P, [[x0 + W * 0.12, y0], [x0 + W * 0.08, y1]]), false) + poly(on(P, [[x0 + W * 0.22, y0], [x0 + W * 0.13, y0 + H * 0.5]]), false), M.rwallD, 3 * k * S, 0.8) : F(d, M.winD) + F(poly(on(P, [[x0, y0], [x0 + W * 0.5, y0], [x0, y0 + H * 0.7]])), mix(M.winD, M.sky2, 0.5), 0.6);
  return F(out, M.frame) + L(poly(on(P, [[x0 - j * 0.6, y0 - j * 0.6], [x1 + j * 0.6, y0 - j * 0.6]]), false), M.wallL, 3 * k * S, 0.6) + ink(out, 4.6 * k * S, 2) + clipTo(d, inside + F(poly(on(P, [[x0, y0], [x1, y0], [x1, y0 + 12 * k], [x0 + 10 * k, y0 + 14 * k], [x0 + 9 * k, y1], [x0, y1]])), E.ink, 0.6)) + L(b, E.ink, 11 * k * S) + L(b, M.iron, 6 * k * S) + L(bl, lit > 0.3 ? mix(M.ironL, M.glow, 0.4) : M.ironL, 2 * k * S, 0.9) + ink(d, 4 * k * S, 4) + F(sill, M.step) + L(poly(on(P, [[x0 - j * 1.6, y1 + j * 0.55], [x1 + j * 1.6, y1 + j * 0.45]]), false), M.stepL, 3 * k * S) + ink(sill, 4 * k * S, 6);
}
// ================================================================= PROPS
export function pot(x, y, w, h, o = {}) {   // (x, y) = middle of the foot
  const q = (u, v) => [x + u * w * 0.5, y - v * h], pr = [[-0.42, 0], [-0.86, 0.2], [-1, 0.46], [-0.78, 0.74], [-0.44, 0.86], [-0.58, 0.98], [0.58, 0.98], [0.44, 0.86], [0.78, 0.74], [1, 0.46], [0.86, 0.2], [0.42, 0]], d = cur(pr.map((p) => q(...p)), true), lw = Math.max(2, w * 0.035), c = o.col ?? M.pot, cd = o.dark ?? M.potD;
  return shadowUnder(x + w * 0.1, y, w * 1.15, 0.45) + F(d, c) + clipTo(d, F(cur([[0.2, -0.05], [0.62, 0.3], [0.62, 0.66], [0.2, 0.9], [1.3, 1], [1.3, -0.1]].map((p) => q(...p)), true), cd, 0.9) + L(cur([[-0.98, 0.6], [0, 0.54], [0.98, 0.6]].map((p) => q(...p))) + cur([[-0.92, 0.67], [0, 0.61], [0.92, 0.67]].map((p) => q(...p))), cd, lw * 0.7) + L(cur([[-0.8, 0.36], [-0.82, 0.5], [-0.62, 0.68]].map((p) => q(...p))), mix(c, M.moonC, 0.5), lw * 1.3, 0.8)) + ink(d, lw * 1.2, w) + F(cur([[-0.5, 0.96], [0, 1], [0.5, 0.96], [0, 0.92]].map((p) => q(...p)), true), E.ink, 0.85) + (o.plant ? plant(x, y - h * 0.95, h * 0.95, o.t ?? 0, o.seed ?? 1) : "");
}
function plant(x, y, h, t, sd) { let a = "", b = "", v = ""; for (let i = 0; i < 9; i++) { const an = -PI / 2 + (i - 4) * 0.27 + jj(sd + i, 0.1) + Math.sin(t * 1.2 + i) * 0.025, l = h * (0.65 + 0.5 * hash(sd + i * 3)), e = [x + Math.cos(an) * l, y + Math.sin(an) * l + Math.abs(i - 4) * h * 0.045], m = [x + Math.cos(an) * l * 0.55, y + Math.sin(an) * l * 0.62], w = h * 0.11, d = cur([[x, y], [m[0] - w * Math.sin(-an), m[1] - w * 0.6 * Math.cos(an)], e, [m[0] + w * Math.sin(-an), m[1] + w * 0.6 * Math.cos(an)]], true, 0.7); i % 2 ? (a += d) : (b += d); v += cur([[x, y], m, e]); } return F(a, M.grassD) + F(b, M.grass) + L(a + b, E.ink, 2.6) + L(v, mix(M.grass, M.moonC, 0.35), 1.8, 0.7); }
export function tuft(x, y, h, sd, t = 0, n = 7) { let a = "", b = ""; for (let i = 0; i < n; i++) { const u = (i / (n - 1) - 0.5) * 2, l = h * (0.55 + 0.6 * hash(sd + i * 2.1)), tx = x + u * h * 0.75 + jj(sd + i, h * 0.15) + Math.sin(t * 1.4 + i * 0.8 + sd) * h * 0.03, d = `M${r1(x + u * h * 0.2 - h * 0.05)},${r1(y)}Q${r1(x + u * h * 0.24)},${r1(y - l * 0.7)} ${r1(tx)},${r1(y - l)}Q${r1(x + u * h * 0.4)},${r1(y - l * 0.5)} ${r1(x + u * h * 0.2 + h * 0.06)},${r1(y)}Z`; i % 2 ? (a += d) : (b += d); } return F(a + b, M.grassD) + F(b, M.grass) + L(a + b, E.ink, Math.max(1.2, h * 0.025), 0.8); }
export function bike(x, y, k = 1, o = {}) {   // rear wheel's foot at (x, y), front wheel 150 k to the right
  const f = o.flip ? -1 : 1, p = (u, v) => [x + u * k * f, y - v * k], R = 47, wh = (cx) => { let sp = ""; for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2 + 0.2; sp += poly([p(cx, R), p(cx + Math.cos(a) * (R - 4), R + Math.sin(a) * (R - 4))], false); } const c = cur(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * PI * 2; return p(cx + Math.cos(a) * R, R + Math.sin(a) * R); }), true); return L(sp, M.tinD, 1.6 * k, 0.8) + L(c, E.ink, 9 * k) + L(c, M.bike, 4 * k) + L(cur([[200, 0], [235, 0], [265, 0]].map(([a]) => p(cx + Math.cos(-a * PI / 180) * R * 1.0, R + Math.sin(-a * PI / 180) * R))), M.tin, 2 * k, 0.8) + F(cur(oval(...p(cx, R), 6 * k, 6 * k, 1, 7, 0), true), M.tinD); };
  const fr = poly([p(0, R), p(52, 50), p(38, 108), p(0, R)], false) + poly([p(38, 104), p(118, 110), p(52, 50)], false) + poly([p(112, 128), p(120, 104), p(150, R)], false) + poly([p(38, 108), p(34, 124)], false), hb = cur([p(96, 134), p(110, 136), p(118, 128), p(132, 142), p(122, 152)]), st = cur([p(14, 122), p(30, 132), p(56, 126), p(50, 119), p(28, 119)], true), rack = poly([p(-30, 96), p(28, 98)], false) + poly([p(-26, 96), p(0, R)], false);
  return shadowUnder(p(75, 0)[0], y + 2, 250 * k, 0.4) + wh(0) + wh(150) + L(rack + fr, E.ink, 11 * k) + L(rack, M.tinD, 4 * k) + L(fr, o.col ?? M.dC, 6 * k) + L(poly([p(42, 107), p(114, 112)], false), mix(M.dC, M.moonC, 0.6), 2 * k) + L(hb, E.ink, 9 * k) + L(hb, M.tin, 4 * k) + F(st, M.beamD) + ink(st, 3 * k, 2) + L(cur(oval(...p(52, 50), 12 * k, 12 * k, 2, 9, 0), true), M.tin, 4 * k) + L(poly([p(52, 50), p(60, 34)], false), M.tin, 4 * k) + F(cur([p(126, 116), p(138, 120), p(140, 108), p(128, 106)], true), M.tin);
}
export function dog(x, y, k = 1, t = 0, o = {}) {   // a street dog asleep on its side of the lane, head on its paws, tail round the feet; (x, y) = the middle of its belly on the ground
  const f = o.flip ? -1 : 1, br = 1.6 * Math.sin(t * 1.9), p = (u, v) => [x + u * k * f, y - v * k], pp = (a) => a.map((q) => p(...q)), hd = M.dog, dk = M.dogD, w = 4 * k;
  const body = cur(pp([[-66, 0], [-72, 20], [-60, 42 + br], [-30, 52 + br], [2, 48 + br], [26, 40], [40, 26], [36, 4], [10, -5], [-34, -6]]), true), haunch = cur(pp([[-70, 6], [-68, 30], [-48, 42], [-24, 32], [-18, 12], [-28, -4], [-54, -7]]), true), hleg = cur(pp([[-46, 2], [-20, 4], [-2, -2], [2, -10], [-14, -13], [-46, -10]]), true), fleg = cur(pp([[14, 8], [44, 4], [74, -4], [80, -11], [66, -15], [36, -12], [12, -8]]), true);
  const tail = cur(NB.taperPts(pp([[-66, 6], [-82, -4], [-74, -18], [-46, -22], [-22, -19]]), 11 * k, 3 * k, 3 * k), true), head = cur(pp([[22, 34], [30, 45], [46, 44], [58, 33], [78, 17], [87, 7], [82, -3], [62, -5], [40, 0], [24, 12]]), true), e1 = cur(pp([[30, 40], [22, 66], [40, 58], [46, 43]]), true, 0.2), e2 = cur(pp([[44, 42], [46, 63], [58, 50], [57, 36]]), true, 0.2);
  return shadowUnder(x, y + 10 * k, 200 * k, 0.45) + F(tail, dk) + ink(tail, w * 0.8, 6) + F(body, hd) + clipTo(body, F(cur(pp([[-90, 0], [-30, 14], [20, 8], [60, 20], [60, -30], [-90, -30]]), true), dk, 0.8) + F(cur(pp([[-40, 56], [-10, 60], [14, 52], [0, 34], [-26, 36]]), true), mix(dk, E.ink, 0.2), 0.5) + L([-12, -2, 8].map((u) => cur(pp([[u, 42], [u + 5, 30], [u + 2, 18]]))).join(""), dk, 2.4 * k, 0.9)) + ink(body, w, 2) + F(haunch, hd) + F(cur(pp([[-68, 4], [-40, 10], [-22, 8], [-28, -4], [-54, -7]]), true), dk, 0.8) + ink(haunch, w * 0.8, 3) + F(hleg + fleg, hd) + ink(hleg + fleg, w * 0.8, 4) + F(e2, dk) + ink(e2, w * 0.7, 5) + F(head, hd) + clipTo(head, F(cur(pp([[20, 6], [50, 8], [90, 4], [90, -12], [20, -12]]), true), dk, 0.75) + F(cur(pp([[66, 26], [90, 14], [92, -4], [74, 4]]), true), mix(hd, M.cloth2, 0.5), 0.8)) + ink(head, w * 0.85, 4) + F(e1, hd) + F(cur(pp([[31, 44], [27, 60], [38, 54], [40, 44]]), true, 0.2), dk) + ink(e1, w * 0.75, 5) + L(cur(pp([[50, 24], [56, 20], [63, 21]])), E.ink, 3.2 * k) + F(cur(oval(...p(84, 6), 5 * k, 4.4 * k, 1, 7, 0.05), true), E.ink) + L(cur(pp([[-52, 42], [-28, 50], [0, 47]])), mix(hd, M.moonC, 0.5), 3 * k, 0.8);
}
export function washing(x0, y0, x1, y1, t, o = {}) {   // a line with a few clothes
  const k = o.k ?? 1, sag = (o.sag ?? 34) * k, wind = o.wind ?? 0.2, at = (u) => [lerp(x0, x1, u), lerp(y0, y1, u) + sag * 4 * u * (1 - u)], line = cur([0, 0.25, 0.5, 0.75, 1].map(at)); let s = L(line, E.ink, 3.4 * k);
  const it = o.items ?? [[0.12, 0.3, 120, 0], [0.38, 0.52, 86, 1], [0.6, 0.86, 140, 2]], C = [[M.cloth1, mix(M.cloth1, E.ink, 0.4)], [M.cloth2, mix(M.cloth2, M.wallD, 0.5)], [M.cloth3, mix(M.cloth3, E.ink, 0.4)]];
  it.forEach(([u0, u1, h, c], i) => { const a = at(u0), b = at(u1), sw = (v) => (wind * 40 + Math.sin(t * 1.7 + i * 2 + v * 2) * (5 + 14 * Math.abs(wind))) * k * v * v, hh = h * k, N = 5, bot = Array.from({ length: N + 1 }, (_, j) => { const u = 1 - j / N, q = at(lerp(u0, u1, u)); return [q[0] + sw(1) + Math.sin(t * 2.1 + j + i) * 3 * k, q[1] + hh + (j % 2 ? 7 : -2) * k]; }), d = cur([a, at((u0 + u1) / 2), b, [b[0] + sw(0.5), b[1] + hh * 0.5], ...bot, [a[0] + sw(0.5), a[1] + hh * 0.5]], true, 0.25); let fo = ""; for (const u of [0.28, 0.62]) { const q = at(lerp(u0, u1, u)); fo += cur(NB.taperPts([q, [q[0] + sw(0.5) + 4 * k, q[1] + hh * 0.5], [q[0] + sw(1), q[1] + hh]], 3 * k, 13 * k, 0), true); } const bd = [0.84, 0.9].map((v) => cur([[a[0] + sw(v), a[1] + hh * v], [(a[0] + b[0]) / 2 + sw(v), (a[1] + b[1]) / 2 + hh * v + 3 * k], [b[0] + sw(v), b[1] + hh * v]])).join(""); s += F(d, C[c][0]) + clipTo(d, F(fo, C[c][1], 0.75) + L(bd, c === 2 ? M.cloth2 : C[c][1], 5 * k, 0.9)) + ink(d, 3.6 * k, i + 2) + F([a, b].map((q) => poly([[q[0] - 4 * k, q[1] - 9 * k], [q[0] + 4 * k, q[1] - 9 * k], [q[0] + 3 * k, q[1] + 11 * k], [q[0] - 3 * k, q[1] + 11 * k]])).join(""), M.beamL); });
  return s;
}
function palm(x, y, h, t, o = {}) { const sd = o.seed ?? 1, c = o.col ?? mix(M.sky, M.sky2, 0.25), tx = x + h * (o.lean ?? 0.12), sw = Math.sin(t * 0.8 + sd) * h * 0.008; let s = tap([[x, y], [x + h * 0.02, y - h * 0.45], [tx + sw, y - h]], h * 0.055, h * 0.032), fr = ""; for (let i = 0; i < 9; i++) { const a = -PI * (0.02 + (i / 8) * 0.96), l = h * (0.36 + 0.1 * hash(sd + i)), e = [tx + sw + Math.cos(a) * l + sw * 2, y - h + Math.sin(a) * l * 0.62 + l * 0.34 * Math.abs(Math.cos(a))], m = [tx + sw + Math.cos(a) * l * 0.55, y - h + Math.sin(a) * l * 0.72]; const P0 = [tx + sw, y - h], up = [], dn = []; for (let j = 0; j <= 7; j++) { const u = j / 7, q = [lerp(lerp(P0[0], m[0], u), lerp(m[0], e[0], u), u), lerp(lerp(P0[1], m[1], u), lerp(m[1], e[1], u), u)], w = h * 0.055 * Math.sin(PI * Math.min(1, u * 0.95 + 0.08)); up.push([q[0], q[1] - w * 0.35]); dn.push([q[0] - Math.cos(a) * w * 0.3, q[1] + w * (1.6 + 0.4 * (j % 2))], [q[0] + Math.cos(a) * w * 0.5, q[1] + w * 0.25]); } fr += poly([...up, ...dn.reverse()]); } return F(s + fr, c); }
function pole(x, y, h, o = {}) { const c = mix(M.sky, E.ink, 0.45), q = [[x, y], [x + 2, y - h]]; return F(tap(q, 15 * (o.k ?? 1), 10 * (o.k ?? 1)), c) + L(poly([[x - 46, y - h + 34], [x + 52, y - h + 28]], false), c, 8) + F([-40, -14, 20, 46].map((d) => cur(oval(x + d, y - h + 24, 5, 8, 1, 6, 0), true)).join(""), c) + L((o.to ?? []).map(([ex, ey], i) => cur([[x + [-40, -14, 20, 46][i % 4], y - h + 18], [(x + ex) / 2, (y - h + ey) / 2 + 46 + i * 8], [ex, ey]])).join(""), c, 3); }
let RAINY = 0;   // set at the start of every lane() call: no moon, no stars behind rain
// ================================================================= SKY, GROUND
export function sky(t, o = {}) {
  const id = uid("s"), y1 = o.y1 ?? 1200; let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(M.sky, E.ink, 0.12)}"/><stop offset=".55" stop-color="${mix(M.sky, M.sky2, 0.55)}"/><stop offset="1" stop-color="${M.sky2}"/></linearGradient><rect x="-140" y="-140" width="1360" height="${y1 + 140}" fill="url(#${id})"/>`;
  const dr = (x) => { const w = 1700, q = (((x + t * 5) % w) + w) % w; return q - 300; };
  if (!o.noStars && !RAINY && !sunny()) { let d = "", d2 = ""; for (let i = 0; i < 46; i++) { const x = -100 + 1280 * hash(i * 1.7 + 3), y = -80 + (y1 * 0.75) * hash(i * 2.9 + 1), r = 1.2 + 2 * hash(i * 3.3) ** 2, tw = 0.75 + 0.25 * Math.sin(t * 1.3 + i * 2.1); (i % 3 ? (d += dia(x, y, r)) : (d2 += dia(x, y, r * 1.35 * tw))); } s += F(d, M.star, 0.5) + F(d2, M.star, 0.85); }
  if (o.moon && !RAINY) { const [mx, my, r] = o.moon; s += F(cur(oval(mx, my, r * 2.1, r * 2.1, 3, 14, 0.03), true), M.moonC, 0.07) + F(cur(oval(mx, my, r * 1.5, r * 1.5, 5, 14, 0.03), true), M.moonC, 0.1) + F(cur(oval(mx, my, r, r, 1, 14, 0.008), true), M.moonC) + F([[0.3, -0.25, 0.22], [-0.25, 0.2, 0.3], [0.2, 0.42, 0.16], [-0.42, -0.32, 0.13]].map(([a, b, q]) => cur(oval(mx + a * r, my + b * r, q * r, q * r * 0.8, q * 30, 8, 0.12), true)).join(""), mix(M.moonC, M.cloudC, 0.35), 0.6); }
  const cl = (x, y, w, h, sd) => { const N = 8, top = Array.from({ length: N + 1 }, (_, i) => [x - w / 2 + (w * i) / N, y - h * (0.25 + 0.75 * Math.sin((PI * i) / N)) * (0.6 + 0.55 * hash(sd + i * 2.3))]); return cur([...top, [x + w * 0.3, y + h * 0.18], [x - w * 0.1, y + h * 0.1], [x - w * 0.34, y + h * 0.2]], true, 0.75); };
  let a = "", b = ""; for (const [i, q] of (o.clouds ?? [[200, 300, 520, 90], [820, 190, 640, 110], [500, 520, 460, 64]]).entries()) { const x = dr(q[0] + 300); a += cl(x, q[1], q[2], q[3], i * 7 + 2); b += cl(x - q[2] * 0.06, q[1] + q[3] * 0.12, q[2] * 0.8, q[3] * 0.62, i * 9 + 4); }
  return s + F(a, M.cloudC, 0.62) + F(b, M.cloudD, 0.7);
}
const streaks = (x0, x1, y0, y1, sd, z, N) => { const d = ["", "", ""]; for (let i = 0; i < N; i++) { const u = hash(sd + i * 2.9 + 5) ** 0.8, y = lerp(y0, y1, u), x = lerp(x0, x1, hash(sd + i * 4.7 + 2)), q = z(y), l = (30 + 110 * hash(sd + i * 3)) * q; d[i % 3] += `M${r1(x)},${r1(y)}q${r1(l * 0.5)},${r1(jj(i, 5) * q)} ${r1(l)},${r1(jj(i + 3, 5) * q)}`; } return L(d[0], M.groundD, 7, 0.4) + L(d[1], M.groundL, 5, 0.4) + L(d[2], mix(M.ground, M.brick, 0.35), 6, 0.45); };
// earth of the lane: pts screen outline; o { hz vanishing y, seed, k, wet, gutter pts, ruts }
export function earth(pts, o = {}) {
  const d = cur(pts, true, 0.15), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.max(-150, Math.min(...xs)), x1 = Math.min(1230, Math.max(...xs)), y0 = Math.min(...ys), y1 = Math.min(1990, Math.max(...ys)), sd = o.seed ?? 1, z = (y) => 0.3 + 0.7 * ((y - y0) / (y1 - y0)), wet = o.wet ?? 0, c = mix(M.ground, M.groundD, 0.25 * wet); let a = "", b = "", st = "", sl = "", cr = "", pd = "", pl = "", pe = "";
  for (let i = 0; i < (o.n ?? 16); i++) { const y = lerp(y0, y1, hash(sd + i * 2.3)), x = lerp(x0, x1, hash(sd + i * 1.1)), q = z(y), D = cur(oval(x, y, (90 + 170 * hash(sd + i)) * q, (12 + 26 * hash(sd + i * 4)) * q, sd + i, 10, 0.25), true); i % 2 ? (a += D) : (b += D); }
  for (let i = 0; i < (o.st ?? 34); i++) { const y = lerp(y0, y1, hash(sd + i * 3.7 + 9)), x = lerp(x0, x1, hash(sd + i * 5.3 + 4)), q = z(y), r = (4 + 9 * hash(sd + i * 7) ** 2) * q; st += cur(oval(x, y, r * 1.3, r * 0.75, sd + i, 7, 0.2), true); sl += cur([[x - r * 0.8, y - r * 0.25], [x - r * 0.1, y - r * 0.55], [x + r * 0.6, y - r * 0.35]]); if (i % 2) { const l = (40 + 90 * hash(i)) * q; cr += cur([[x + 60 * q, y + 8 * q], [x + 60 * q + l * 0.5, y + 8 * q + jj(i, 7 * q)], [x + 60 * q + l, y + 6 * q + jj(i * 2, 8 * q)]]); } }
  let s = F(d, c), g = F(a, M.groundL, 0.35) + F(b, M.groundD, 0.5) + (o.pool ? F(cur(wobP(o.pool, sd, 9, 130), true, 0.3), sunny() ? mix(M.groundL, M.moonC, 0.35) : mix(M.groundL, M.moonC, 0.3), sunny() ? 0.55 : 0.3) : "") + streaks(x0, x1, y0, y1, sd, z, o.dab ?? 64) + L(cr, M.groundD, 3 * (o.k ?? 1), 0.75) + FS(st, M.stepD, 2, mix(M.groundD, E.ink, 0.6)) + L(sl, M.groundL, 2.4, 0.9) + (o.extra ?? "");
  if (wet > 0.02) { for (let i = 0; i < 7; i++) { const y = lerp(y0, y1, 0.12 + 0.82 * hash(sd + i * 6.1)), x = lerp(Math.max(-60, x0), Math.min(1140, x1), hash(sd + i * 4.9)), q = z(y), rx = (70 + 130 * hash(sd + i * 2)) * q, ry = rx * 0.17; pd += cur(oval(x, y, rx, ry, sd + i, 11, 0.16), true); pl += cur([[x - rx * 0.7, y - ry * 0.2], [x - rx * 0.2, y - ry * 0.45], [x + rx * 0.3, y - ry * 0.3]]) + cur([[x - rx * 0.1, y + ry * 0.35], [x + rx * 0.25, y + ry * 0.42], [x + rx * 0.5, y + ry * 0.3]]); } g += F(pd, M.wet, 0.85 * wet) + L(pd, M.groundD, 3, 0.8 * wet) + L(pl, M.wetL, 3.6, 0.8 * wet); }
  return s + clipTo(d, g) + (o.line === 0 ? "" : ink(d, 4.5, sd));
}
// water runs on a wall / door when it is wet
const runsOn = (P, [x0, y0, x1, y1], n, a, sd, t) => { if (a < 0.02) return ""; let d = "", e = ""; for (let i = 0; i < n; i++) { const x = lerp(x0, x1, hash(sd + i * 1.9)), y = lerp(y0, y1, 0.6 * hash(sd + i * 2.7)), l = (y1 - y0) * (0.15 + 0.35 * hash(sd + i * 3.1)), u = (t * (0.35 + 0.3 * hash(i)) + hash(i * 7)) % 1; d += cur([P(x, y), P(x + jj(i, 5), y + l * 0.5), P(x + jj(i * 2, 6), y + l)]); const q = P(x + jj(i, 4) * u, y + l * u); e += cur(oval(q[0], q[1], 2.6, 6, i, 6, 0), true); } return L(d, M.wetL, 2.4, 0.4 * a) + F(e, M.wetL, 0.85 * a); };
// a neighbour's house front in a wall plane: door with the words, window, roof edge
export function neighbour(P, W, H, o = {}) {   // local px: wall 0..W x 0..H (H = ground), eaves at 0
  const k = o.k ?? 1, sd = o.seed ?? 1, D = o.door, det = o.d ?? 0.5, c = o.col ?? [M.hA, mix(M.hA, M.wallL, 0.5), M.hAD], tone = o.tone ?? [M.dA, mix(M.dA, E.ink, 0.35), mix(M.dA, M.doorL, 0.4)]; let s = plaster(P, [[0, 0], [W, 0], [W, H], [0, H]], { k, seed: sd, col: c, n: Math.round(26 * det), blobs: 3, foot: H, eave: 44 * k, holes: o.holes, cracks: o.cracks, line: 6 });
  let at = null, map = null; if (o.win) s += barWindow(P, o.win, { k: k * 0.8, lit: o.lit ?? 0, n: 4 });
  if (D) { const dw = doorway(P, D, { k: (D[2] - D[0]) / 320, d: det, tone, crack: o.crack ?? 0.25, lamp: o.lamp ?? 1, words: o.words, run: o.run, straps: [0.1, 0.86], handleV: 0.69, seed: sd + 2 }); s += dw.svg; at = dw.at; map = dw.map; }
  return { svg: s, at, map };
}
const bolt = (o) => clamp(o.bolt ?? 0);
const boltLight = (o) => { const b = bolt(o); return b > 0.01 ? `<rect x="-140" y="-140" width="1360" height="2200" fill="${E.bolt}" opacity="${r1(b * 2.4) / 10}" style="mix-blend-mode:screen"/>` : ""; };
const wxScene = (o, lamps = []) => ({ dark: M.sky, light: M.wetL, mid: M.wet, lamps });
const rainOf = (t, o, ground, layer, extra = {}) => (o.rain > 0.02 ? rainFx(t, { power: o.rain, wind: (o.wind ?? 0.2) * 0.7, seed: 4, layer, ground, scene: wxScene(o), ...extra }) : "");

export { F as _F, L as _L, poly as _poly, cur as _cur, ink as _ink, on as _on, clipTo as _clip, tap as _tap, oval as _oval };
// ---------------------------------------------------------------- file weight only: absolute paths -> relative, 1 decimal, without separators that are not needed
const NARG = { m: 2, l: 2, h: 1, v: 1, c: 6, q: 4, a: 7, s: 4, t: 2, z: 0 };
function packD(d, q) {
  const tk = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+)/g); if (!tk) return d; let out = "", i = 0, c = "", x = 0, y = 0, sx = 0, sy = 0, last = "";
  const num = (v) => { let t = (Math.round(v * q) / q).toString(); if (t === "-0") t = "0"; return t.replace(/^(-?)0\./, "$1."); };
  const put = (v, first) => { const t = num(v); out += (first || t[0] === "-" ? "" : t[0] === "." && /\.\d*$/.test(out.slice(-6)) ? "" : " ") + t; return +t; };
  while (i < tk.length) {
    if (/[a-zA-Z]/.test(tk[i])) c = tk[i++]; const lc = c.toLowerCase(), abs = c !== lc, n = NARG[lc];
    if (lc === "z") { out += "z"; x = sx; y = sy; last = "z"; continue; }
    const a = []; for (let k = 0; k < n; k++) a.push(+tk[i++]); let f = lc !== last || lc === "m"; if (f) out += lc; last = lc === "m" ? "l" : lc; const m = lc === "m";
    if (lc === "h") { x += put(abs ? a[0] - x : a[0], f); continue; } if (lc === "v") { y += put(abs ? a[0] - y : a[0], f); continue; }
    if (lc === "a") { a.slice(0, 5).forEach((v, k) => put(v, f && !k)); const dx = put(abs ? a[5] - x : a[5]), dy = put(abs ? a[6] - y : a[6]); x += dx; y += dy; continue; }
    let dx, dy; for (let k = 0; k < n; k += 2) { dx = put(abs ? a[k] - x : a[k], f && !k); dy = put(abs ? a[k + 1] - y : a[k + 1]); } x += dx; y += dy; if (m) { sx = x; sy = y; c = c === "M" ? "L" : "l"; }
  }
  return out;
}
const pack = (svg, dec = 1) => { const q = 10 ** dec; return NB.compact(svg, { id: uid("k") }).replace(/ d="([^"]*)"/g, (m, d) => ` d="${packD(d, q)}"`); };
// ================================================================= THE VIEWS
const W0 = NP.WORDS;
const lampSvg = (x, y, k, t, lamp = 1) => {   // small brass oil lamp with a glass chimney; (x, y) = its foot
  const p = (a) => a.map(([u, v]) => [x + u * k, y - v * k]), base = cur(p([[-20, 0], [-15, 7], [-6, 11], [-22, 20], [-26, 31], [-14, 40], [14, 40], [26, 31], [22, 20], [6, 11], [15, 7], [20, 0]]), true), gl = cur(p([[-11, 44], [-17, 62], [-12, 82], [-7, 104], [7, 104], [12, 82], [17, 62], [11, 44]]), true), fl = flame(t, { x, y: y - 50 * k, h: 40 * k * (0.35 + 0.65 * lamp), power: 0.35 + 0.65 * lamp, halo: 0, smoke: false, seed: 3 });
  return F(base, M.brass) + clipTo(base, F(poly(p([[4, -2], [30, -2], [30, 44], [10, 44]])), M.brassD, 0.85) + L(cur(p([[-20, 32], [-15, 24]])), M.brassL, 4 * k)) + ink(base, 3.6 * k, 2) + L(cur(p([[24, 32], [38, 34], [36, 20], [22, 22]])), E.ink, 6 * k) + L(cur(p([[24, 32], [38, 34], [36, 20], [22, 22]])), M.brass, 3 * k) + F(poly(p([[-13, 40], [13, 40], [12, 46], [-12, 46]])), M.brassD) + F(gl, M.brassL, 0.3) + fl.svg + L(gl, E.ink, 3.2 * k) + L(cur(p([[-13, 62], [-9, 80], [-5, 98]])), E.flameCore, 2.6 * k, 0.8);
};
const glowAt = (x, y, r, a, sd = 1) => { const id = uid("g"); return a < 0.01 ? "" : `<radialGradient id="${id}"><stop offset="0" stop-color="${M.glow}" stop-opacity="${r1(a * 10) / 10}"/><stop offset=".35" stop-color="${M.glow}" stop-opacity="${Math.round(a * 50) / 100}"/><stop offset="1" stop-color="${M.glow}" stop-opacity="0"/></radialGradient><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r)}" ry="${r1(r)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
// far end of a lane: a few small house shapes with roofs and one lit window
function farHouses(x0, x1, y, h, sd, o = {}) { let s = ""; const n = o.n ?? 4, w = (x1 - x0) / n, far = mix(M.sky2, M.sky, 0.35); for (let i = 0; i < n; i++) { const x = x0 + i * w, hh = h * (0.7 + 0.5 * hash(sd + i * 3)), c = mix([M.hA, M.hB, M.hC][i % 3], far, 0.5), a = [[x - 2, y], [x - 2, y - hh], [x + w * 0.98, y - hh * 1.02], [x + w * 0.98, y]], r = [[x - w * 0.1, y - hh * 0.98], [x + w * 0.16, y - hh * 1.36], [x + w * 0.84, y - hh * 1.38], [x + w * 1.1, y - hh]]; s += F(poly(a), c) + F(poly([[x + w * 0.6, y - hh], [x + w * 0.98, y - hh], [x + w * 0.98, y], [x + w * 0.72, y]]), mix(c, E.ink, 0.25), 0.7) + ink(poly(a), 3.2, i) + F(poly(r), mix(M.tileD, far, 0.4)) + L(poly([r[1], r[2]], false), mix(M.tileL, M.moonC, 0.5), 3) + L([0.3, 0.5, 0.7, 0.9].map((u) => poly([[lerp(r[1][0], r[2][0], u), r[1][1]], [lerp(r[0][0], r[3][0], u), r[0][1]]], false)).join(""), E.ink, 1.6, 0.5) + ink(poly(r), 3.2, i + 3) + F(poly([[x + w * 0.2, y], [x + w * 0.2, y - hh * 0.62], [x + w * 0.42, y - hh * 0.62], [x + w * 0.42, y]]), mix([M.dA, M.dB, M.dC][i % 3], far, 0.3)) + (hash(sd + i) > 0.45 ? F(poly([[x + w * 0.58, y - hh * 0.72], [x + w * 0.78, y - hh * 0.72], [x + w * 0.78, y - hh * 0.48], [x + w * 0.58, y - hh * 0.48]]), M.glow, 0.9) : ""); } return s; }
const lightK = (o) => (sunny() ? 0.35 : 1) * (o.lamp ?? 1);
// lane behind the figures at the left of a close view: sky, palms, houses, earth
function laneBack(t, o, { hz = 1190, x1 = 620, seed = 1, moon = null, wall = null } = {}) {
  let s = sky(t, { y1: hz + 60, moon, noStars: o.rain > 0.3 }) + palm(150, hz - 60, 520, t, { seed, lean: 0.16 }) + palm(330, hz - 40, 380, t, { seed: seed + 4, lean: -0.1 }) + F(cur([[-140, hz + 20], ...Array.from({ length: 12 }, (_, i) => [-120 + i * 80, hz - 90 - 60 * hash(seed + i * 2.2)]), [x1 + 160, hz + 20]], true, 0.8), mix(M.sky, M.grassD, 0.5));
  s += farHouses(-60, x1, hz + 20, 190, seed, { n: 4 });
  s += earth([[-160, hz + 6], [x1 + 180, hz - 4], [1240, hz + 40], [1240, 2080], [-160, 2080]], { seed: seed + 2, wet: o.wet, dab: 90, pool: [[-150, hz + 250], [180, hz + 120], [420, hz + 70], [560, hz + 130], [520, hz + 330], [240, hz + 560], [-150, hz + 640]], extra: L(cur([[x1 * 0.62, hz + 14], [x1 * 0.6, hz + 180], [x1 * 0.42, hz + 470], [x1 * 0.1, hz + 900]]) + cur([[x1 * 0.72, hz + 14], [x1 * 0.8, hz + 200], [x1 * 0.78, hz + 480], [x1 * 0.7, hz + 900]]), M.groundD, 13, 0.55) }); return s;
}
const VIEW = {
  // ---------------------------------------------------------------- 1, 14: key-i1-v3
  CUT(t, o) {
    const D = [430, 600, 750, 1690], P = plane(D, [[430, 655], [750, 580], [750, 1722], [430, 1640]]), lamp = o.lamp, warm = lamp; let s = sky(t, { y1: 1240, clouds: [[60, 300, 560, 90], [420, 130, 420, 60]] });
    s += palm(70, 1180, 640, t, { seed: 2, lean: 0.1 }) + F(cur([[-140, 1230], [-120, 1080], [-20, 1010], [80, 1040], [170, 960], [260, 1000], [330, 930], [420, 1010], [460, 1230]], true, 0.8), mix(M.sky, M.grassD, 0.55)) + farHouses(-130, 250, 1216, 170, 5, { n: 3 });
    s += eaves(plane([0, 0, 200, 60], [[80, 930], [246, 912], [246, 968], [76, 984]]), 0, 200, 0, 60, { k: 0.55, rows: 3, seed: 12 });
    // the next house down the lane (key: left of the wall, with its own door and step)
    const Q = plane([0, 0, 260, 560], [[232, 800], [392, 850], [392, 1330], [232, 1262]]);
    s += earth([[-160, 1206], [240, 1196], [480, 1220], [760, 1500], [760, 2080], [-160, 2080]], { seed: 6, wet: o.wet, st: 44, dab: 110, pool: [[-150, 1480], [100, 1400], [250, 1500], [300, 1700], [180, 1900], [-150, 1960]], extra: L(cur([[-140, 1500], [120, 1400], [262, 1290], [330, 1232]]) + cur([[-140, 1730], [140, 1560], [330, 1370]]), M.groundD, 9, 0.55) + F(cur([[330, 1330], [440, 1400], [430, 1640], [330, 1800], [300, 1640], [350, 1480]], true), M.groundD, 0.6) });
    s += neighbour(Q, 260, 560, { k: 1, seed: 8, col: [M.hC, mix(M.hC, M.wallL, 0.4), M.hCD], tone: [M.dB, mix(M.dB, E.ink, 0.35), mix(M.dB, M.wallL, 0.3)], door: [70, 130, 190, 545], words: null, holes: [[225, 430, 50, 90]], d: 0.45, crack: 0.6 }).svg + eaves(plane([0, 0, 300, 100], [[212, 700], [420, 736], [414, 862], [206, 802]]), 0, 300, 0, 76, { k: 0.8, rows: 3, seed: 3 });
    s += F("M150,1262L232,1254L404,1330L404,1400L330,1420L180,1320Z", E.ink, 0.28) + step(plane([0, 0, 200, 60], [[262, 1290], [360, 1334], [322, 1362], [222, 1312]]), [0, 0, 200, 50], 30, { k: 0.8, skew: 4, wet: o.wet }) + tuft(214, 1306, 40, 5, t) + tuft(380, 1400, 58, 9, t) + F([[60, 1300, 46], [140, 1352, 60], [20, 1420, 66], [250, 1470, 74], [90, 1580, 90], [300, 1850, 96]].map(([x, y, w]) => cur(oval(x, y, w * 0.5, w * 0.16, x, 8, 0.2), true)).join(""), M.stepD) + L([[60, 1300, 46], [140, 1352, 60], [20, 1420, 66], [250, 1470, 74], [90, 1580, 90], [300, 1850, 96]].map(([x, y, w]) => cur(oval(x, y - w * 0.03, w * 0.42, w * 0.1, x, 8, 0.2).slice(3, 7))).join(""), M.stepL, 3, 0.7);
    // our wall
    s += plaster(P, [[338, 520], [752, 296], [752, 1702], [338, 1702]], { k: 1, seed: 12, holes: [[372, 1430, 96, 210]], cracks: [[402, 700, 150, 1.5], [372, 1130, 170, 1.75], [640, 470, 150, 2.6], [560, 520, 90, 0.4]], n: 34, foot: 1690, eave: 470 });
    s += F(poly([[352, 560], [752, 250], [752, 420], [600, 520], [352, 706]]), mix(M.wallD, E.ink, 0.45), 0.55);
    const dw = doorway(P, D, { ...o, k: 1.05, words: o.noWords ? null : W0.CUT, straps: [0.15, 0.87], handleV: 0.575, eye: [540, 1000], t, inside: o.inside });
    s += dw.svg;
    // the room
    const gl = mix(M.rwall, M.rwallD, 0.42);
    let r = F("M812,150H1240V2080H812Z", gl) + F(cur([[800, 480], [900, 520], [1240, 470], [1240, 660], [1080, 640], [960, 700], [860, 640], [800, 700]], true), M.rwallD, 0.65) + F(cur(oval(1010, 800, 236, 300, 4, 15, 0.06), true), mix(M.rwall, M.rwallL, 0.12), 0.95 * lamp) + F(cur(oval(1006, 776, 150, 178, 6, 14, 0.06), true), mix(M.rwall, M.rwallL, 0.62), 0.9 * lamp) + F(cur(oval(1004, 762, 84, 98, 9, 12, 0.06), true), mix(M.rwallL, M.glow, 0.5), 0.8 * lamp) + F(cur([[780, 1130], [880, 1200], [1040, 1150], [1260, 1210], [1260, 1430], [780, 1430]], true), M.rwallD, 0.5) + F(cur([[780, 480], [856, 560], [848, 800], [868, 1010], [846, 1250], [870, 1430], [780, 1430]], true), M.rwallD, 0.45);
    r += F(crackD(FLAT, 1050, 520, 150, 1.9, 3, 1) + crackD(FLAT, 850, 760, 120, 1.4, 6, 1), M.rwallD, 0.9) + L([[850, 560, 60], [900, 640, 40], [1030, 1090, 70], [860, 1180, 50], [980, 610, 44], [905, 1290, 60], [1040, 690, 30]].map(([x, y, l]) => `M${x},${y}l${l},${l * 0.12}`).join(""), M.rwallD, 3.4, 0.5);
    // ceiling: planks and beams, the big rafter (key)
    r += F("M812,130H1240V505L812,512Z", M.rbeamD) + L([200, 262, 324, 392, 452].map((y) => `M812,${y + 8}L1240,${y - 6}`).join(""), mix(M.rbeamD, E.ink, 0.5), 4) + L([232, 300, 356, 424].map((y, i) => `M${830 + i * 22},${y}l${120 + i * 30},-3`).join(""), M.rbeam, 3, 0.8) + [[286, 34], [392, 34], [494, 30]].map(([y, h], i) => { const d = poly([[812, y + 4], [1240, y - 10], [1240, y + h - 6], [812, y + h + 4]]); return F(d, M.rbeam) + F(poly([[812, y + h - 8], [1240, y + h - 18], [1240, y + h - 6], [812, y + h + 4]]), M.rbeamD) + L(`M830,${y + 13}L1200,${y + 1}`, M.rbeamL, 3.4, 0.75) + ink(d, 5, i); }).join("");
    r += [[812, 330, 1000, 150], [905, 505, 1240, 190]].map(([a, b, c, d]) => { const q = poly([[a, b], [c, d], [c, d + 34], [a, b + 36]]); return F(q, M.rbeam) + F(poly([[a, b + 24], [c, d + 24], [c, d + 34], [a, b + 36]]), M.rbeamD) + L(`M${a + 12},${b + 2}L${c - 10},${d + 10}`, M.rbeamL, 3.4, 0.8) + ink(q, 5, a); }).join("");
    // calendar (a small painted landscape, no writing), shelf + lamp
    const cal = poly([[856, 598], [940, 594], [943, 760], [858, 764]]); r += L("M898,560L872,596M898,560L926,594", E.ink, 3) + F(poly([[864, 610], [950, 606], [953, 774], [868, 776]]), M.rwallD, 0.7) + F(cal, M.calP) + F("M864,606L932,603L934,672L865,675Z", M.calA) + F("M864,650Q884,628 902,646Q918,630 934,644L934,672L865,675Z", M.grass) + F(cur(oval(914, 624, 9, 9, 1, 8, 0), true), M.calB) + L("M868,690L934,687M869,706L935,703M869,722L936,719M870,738L936,735M886,684L888,752M903,683L905,751M920,683L922,750", M.rwallD, 2, 0.7) + F("M856,598L940,594L940,603L856,607Z", M.calC) + ink(cal, 4, 3);
    r += F("M954,838L1240,834L1240,866L960,868Z", M.rwallD, 0.6) + F("M950,820L1240,816L1240,840L952,844Z", M.shelf) + L("M960,827L1200,823", M.rbeamL, 3) + ink("M950,820L1240,816L1240,840L952,844Z", 5, 3) + F("M968,844L992,844L984,884Z", M.shelfD) + ink("M968,844L992,844L984,884Z", 3.5, 3) + lampSvg(1004, 819, 1.12, t, lamp);
    // floor, mat, pot
    r += F("M812,1424L1240,1400V2080H812Z", M.rfloor) + F(cur([[830, 1500], [1000, 1450], [1240, 1440], [1240, 1640], [1050, 1700], [880, 1620]], true), M.rfloorL, 0.5 * lamp) + F("M812,1424L870,1420L960,1600L1100,1760L1240,1850V2080H812Z", M.rfloorD, 0.4) + L("M812,1500L1240,1470M812,1600L1240,1580M900,1420L770,1720M1060,1410L980,1840", M.rfloorD, 3, 0.7) + F("M812,1412L1240,1388L1240,1412L812,1436Z", M.rwallD) + ink("M812,1436L1240,1412", 4, 3);
    const mat = [[962, 1512], [1240, 1476], [1240, 1700], [1040, 1700]], mp = plane([0, 0, 10, 8], mat); let mg = ""; for (let i = 0; i < 10; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) mg += poly(on(mp, [[i + 0.1, j + 0.15], [i + 0.9, j + 0.15], [i + 0.9, j + 0.85], [i + 0.1, j + 0.85]])); r += F(poly(mat), M.mat) + F(mg, M.matD, 0.55) + L(poly(on(mp, [[0, 7.4], [10, 7.4]]), false) + poly(on(mp, [[0.5, 0], [0.5, 8]]), false), M.matPat, 7) + ink(poly(mat), 4, 3);
    r += pot(1050, 1424, 190, 190, { col: M.rpot, dark: M.rpotD });
    s += `<g>${clipTo("M812,-140H1240V2080H812Z", r)}</g>`;
    // floor edge: brick courses (key, lower right)
    const eb = [[730, 1700], [815, 1690], [1240, 1964], [1240, 2100], [730, 2100]]; s += F("M730,1700L812,1682L830,1690L1240,1950V2000L1100,1960L730,1726Z", M.rfloorD) + F(poly([[736, 1712], [830, 1696], [1240, 1958], [1240, 2100], [736, 2100]]), M.mortar);
    { const bp = plane([0, 0, 440, 360], [[736, 1718], [1240, 2030], [1240, 2420], [736, 2080]]); let br = "", bl = "", bk = ""; for (let i = 0; i < 6; i++) for (let j = -1; j < 7; j++) { const x = j * 76 + (i % 2) * 38, q = on(bp, [[x + 4, i * 40 + 4], [x + 72, i * 40 + 4 + jj(i + j, 3)], [x + 72, i * 40 + 36], [x + 4, i * 40 + 36]]); hash(i * 3 + j) > 0.6 ? (bk += poly(q)) : (br += poly(q)); bl += poly([q[0], q[1]], false); } s += clipTo(poly([[736, 1712], [830, 1700], [1240, 1960], [1240, 2100], [736, 2100]]), F(br, M.brick) + F(bk, M.brickD) + L(br + bk, E.ink, 3) + L(bl, mix(M.brick, M.rwallL, 0.5 * lamp), 4, 0.8) + F("M736,1716L1240,2030V2060L736,1742Z", E.ink, 0.35)); const top = "M744,1706L824,1688L1240,1948V1984L1090,1896L760,1728Z"; s += F(top, mix(M.rfloor, M.rfloorL, 0.4 * lamp)) + ink(top, 5, 4); }
    // the cut wall: plaster edge with bricks (key)
    s += plaster(FLAT, [[748, 236], [815, 198], [817, 1704], [748, 1724]], { k: 1, seed: 31, col: [mix(M.wall, M.rwall, 0.45), M.rwall, mix(M.wallD, M.rwallD, 0.4)], holes: [[786, 452, 50, 190, 42], [779, 770, 52, 300, 42], [788, 1236, 40, 120, 40], [781, 1500, 50, 170, 40]], n: 14, blobs: 2, cracks: [[770, 1000, 170, 1.7]] });
    s += F("M807,512L818,508L820,1690L809,1694Z", M.rwall, 0.9 * lamp);
    // roof: verge with tiles and rafters, big beam
    const R = plane([0, 0, 900, 120], [[338, 520], [1130, -104], [1150, 36], [356, 648]]);
    s += F("M356,600L1160,-10L1160,60L812,330L760,296L372,640Z", mix(M.beamD, E.ink, 0.35), 0.9) + eaves(R, 0, 900, 0, 62, { k: 1.05, rows: 2, seed: 9, moss: 2, raft: 92, raftH: 96, raftW: 40, raftS: -34 });
    const bm = [[746, 262], [1240, -36], [1240, 74], [766, 352]]; s += F(poly(bm), M.beam) + F(poly([[760, 326], [1240, 40], [1240, 74], [766, 352]]), M.beamD) + L("M764,276L1000,134M790,284L1080,108M900,238L1200,54", M.beamD, 3.4, 0.9) + L("M760,268L1220,-10", M.beamL, 5, 0.9) + ink(poly(bm), 7, 5) + F("M746,262L766,352L752,356L730,270Z", M.beamL) + ink("M746,262L766,352L752,356L730,270Z", 5, 5);
    // step (key: a long stone from the wall toward us)
    const S1 = plane([0, 0, 320, 170], [[420, 1648], [752, 1726], [716, 1842], [402, 1712]]);
    s += F("M396,1720L720,1850L760,1740L760,1850L716,1924L392,1772Z", E.ink, 0.45) + step(S1, [6, 0, 314, 128], 62, { k: 0.95, skew: 8, wet: o.wet, warm: F("M300,60L330,20L330,130L280,140Z", M.glow, 0.3) });
    return { back: s, mid: "", front: tuft(352, 1700, 70, 4, t) + tuft(742, 1880, 90, 8, t, 9) + F(cur(oval(664, 1890, 30, 13, 5), true), M.stepD) + ink(cur(oval(664, 1890, 30, 13, 5), true), 4, 2), light: dw.light + glowAt(1004, 748, 330, 0.5 * lamp) , dw, words: W0.CUT, at: { step: P(590, 1716), lamp: [1004, 748], wallEdge: [782, 1090], eaves: [420, 520], ground: [220, 1760] } };
  },
  // ---------------------------------------------------------------- 2, 20, 28
  WORDS(t, o) {
    const D = [18, -60, 1054, 1748], k = 2.2; let s = F("M-140,-140H1220V2060H-140Z", M.wall) + plaster(FLAT, [[-150, -150], [1230, -150], [1230, 1790], [-150, 1790]], { k: 1.6, seed: 3, n: 10, blobs: 2, line: 0 });
    const dw = doorway(FLAT, D, { ...o, k, jamb: 26, eye: [540, 980], dist: 2.2, words: o.noWords ? null : W0.WORDS, straps: [0.405, 0.862], batH: 38, handleV: 0.93, latch: false, latchDY: 0, t, inside: o.inside, crack: o.crack });
    s += dw.svg;
    // latch + handle small enough to stay under the words: on the strap at the right
    const R = dw.map, y = 1558; const hd = (q) => on(R, q.map(([a, b]) => [912 + a, y + b])); const bow = cur(hd([[0, -62], [-34, -54], [-42, 4], [-34, 62], [0, 70]])), pl = [-64, 72].map((v) => cur(hd(oval(4, v, 19, 22, v, 8, 0.05)), true)).join("");
    let h = L(cur(hd([[10, -50], [-20, -40], [-28, 14], [-18, 76], [10, 84]])), E.ink, 17, 0.35) + F(pl, M.iron) + ink(pl, 6, 2) + L(bow, E.ink, 29) + L(bow, M.iron, 18) + L(cur(hd([[-20, -56], [-37, -46], [-44, 4], [-38, 34]])), M.ironL, 5);
    s += h;
    s += runsOn(R, [40, 200, 1030, 1700], 16, o.wet, 5, t);
    const st = step(FLAT, [-60, 1750, 1140, 1806], 170, { k: 2, hollow: 13, wet: o.wet, warm: dw.light });
    return { back: s + F("M-140,1740H1220V1766H-140Z", E.ink, 0.6) + st, mid: "", front: "", light: (o.open > 0.02 ? dw.light : ""), dw, words: W0.WORDS, at: { step: [540, 1822], handle: R(872, y), latch: R(930, y - 60), ground: [540, 1880] }, rainGround: [1770, 1900] };
  },
  // ---------------------------------------------------------------- 3, 5, 13B
  EAR(t, o) {
    let s = laneBack(t, o, { hz: 1180, x1: 700, seed: 3, moon: sunny() ? null : [224, 372, 62] });
    const Q = plane([0, 0, 420, 640], [[-190, 360], [196, 730], [196, 1330], [-190, 1760]]);
    s += neighbour(Q, 420, 640, { k: 1.1, seed: 4, col: [M.hB, mix(M.hB, M.wallL, 0.35), M.hBD], tone: [M.dC, mix(M.dC, E.ink, 0.35), mix(M.dC, M.doorL, 0.4)], door: [250, 150, 380, 620], win: [70, 210, 170, 350], lit: 0.9 * lightK(o), words: o.noWords === false ? { come: [262, 240, 368, 280], tom: [260, 292, 370, 332] } : null, holes: [[200, 520, 90, 110]], d: 0.5 }).svg + eaves(plane([0, 0, 460, 100], [[-190, 170], [232, 590], [220, 748], [-190, 402]]), 0, 460, 0, 74, { k: 1.1, rows: 3, seed: 5 });
    s += washing(180, 800, 800, 740, t, { k: 1.1, wind: o.wind });
    s += pot(96, 1740, 128, 128, { plant: true, t, seed: 5 }) + bike(330, 1420, 1.0) + dog(560, 1560, 0.92, t) + tuft(30, 1760, 80, 7, t);
    // our wall and door at the right: the wood she lies against
    s += plaster(FLAT, [[742, 300], [890, 240], [890, 1800], [742, 1730]], { k: 1.5, seed: 14, n: 16, blobs: 3, holes: [[800, 1560, 110, 210, 48], [782, 560, 84, 150, 44]], cracks: [[800, 820, 230, 1.6]], foot: 1770 });
    s += F("M742,300L770,290L772,1742L742,1730Z", mix(M.wallL, M.moonC, 0.5), 0.6);
    s += F("M862,236H930V1830H862Z", E.ink, 0.3);
    const jam = poly([[846, 262], [899, 244], [899, 1812], [846, 1792]]); s += F(jam, M.frame) + F("M884,244H899V1812H884Z", M.frameD) + L("M858,280L857,1770", mix(M.frame, M.moonC, 0.45), 6, 0.9) + F([[0.1, 0.2], [0.42, 0.14], [0.66, 0.22]].map(([v, l], i) => poly(NB.taperPts(seg(FLAT, [872, 260 + v * 1500], [870 - i * 2, 260 + (v + l) * 1500], 5, 3, i), 1, 1, 6))).join(""), M.frameD) + ink(jam, 8, 4);
    const lf = leaf({ rect: [912, 200, 1640, 1830], open: 0, k: 2.1, planks: 5, words: null, straps: [0.16, 0.84], batH: 50, latch: false, d: 0.8, seed: 5 }); s += lf.svg;
    const cr = clamp(o.crack ?? 1) * o.lamp, fl = 0.94 + 0.06 * Math.sin(t * 7) * Math.sin(t * 2.3);
    s += F("M898,238H914V1816H898Z", E.ink) + (cr > 0 ? F(`M${r1(905 - 5 * cr)},300Q${r1(903 - 5 * cr)},900 ${r1(905 - 6 * cr)},1790L${r1(905 + 6 * cr)},1790Q${r1(907 + 4 * cr)},1000 ${r1(905 + 5 * cr)},300Z`, M.glow) + L("M905,360Q904,900 905,1730", mix(M.glow, E.flameCore, 0.7), 4.5 * cr) + F("M914,300L940,330L938,1760L914,1790Z", M.glow, 0.3 * cr * fl) + F("M898,300L880,330L882,1760L898,1790Z", M.glow, 0.35 * cr * fl) : "");
    s += eaves(plane([0, 0, 640, 110], [[566, 402], [1230, 4], [1230, 210], [600, 540]]), 0, 640, 0, 76, { k: 1.5, rows: 3, seed: 8, moss: 2, raft: 100 });
    s += step(FLAT, [800, 1800, 1300, 1838], 130, { k: 1.8, skew: 34, wet: o.wet, warm: F("M880,1796L960,1796L1010,1850L840,1850Z", M.glow, 0.4 * cr) });
    return { back: s, mid: "", front: "", light: cr > 0 ? `<g style="mix-blend-mode:screen">${F("M905,520L640,760L560,1040L640,1330L905,1560Z", M.glow, 0.07 * cr * fl)}</g>` : "", at: { crack: [905, 960], doorC: [1000, 1000], wood: [912, 960], eaves: [620, 520], step: [1000, 1820], ground: [420, 1700], handle: [1000, 1200], latch: [1000, 1300] } };
  },
  // ---------------------------------------------------------------- 6, 9B
  FRONT(t, o) {
    const D = [380, 760, 700, 1640]; let s = sky(t, { y1: 700, moon: sunny() ? null : [300, 196, 60], clouds: [[320, 330, 560, 90], [820, 120, 560, 80]] }) + palm(60, 640, 400, t, { seed: 2 }) + pole(560, 520, 420, { to: [[-140, 90], [-140, 130], [1220, 60], [1220, 120]] });
    // the next house above and behind
    s += neighbour(plane([0, 0, 620, 300], [[640, 300], [1260, 276], [1260, 620], [640, 620]]), 620, 300, { k: 0.95, seed: 9, col: [M.hC, mix(M.hC, M.wallL, 0.4), M.hCD], win: [150, 86, 262, 196], lit: lightK(o) * 0.9, holes: [[420, 150, 120, 90, 24]], cracks: [[340, 60, 130, 1.3]], d: 0.7 }).svg + eaves(FLAT, 612, 1240, 206, 292, { k: 0.86, rows: 3, seed: 6 }) + washing(250, 452, 640, 392, t, { k: 0.62, wind: o.wind });
    s += plaster(FLAT, [[-150, 640], [1230, 640], [1230, 1690], [-150, 1690]], { k: 1.1, seed: 21, n: 80, blobs: 9, foot: 1660, eave: 726, moon: [[-150, 960], [380, 850], [1230, 1010], [1230, 1420], [760, 1560], [-150, 1500]], holes: [[250, 1500, 170, 180], [1010, 800, 210, 100], [-10, 1010, 170, 230], [770, 1560, 130, 110]], cracks: [[730, 830, 170, 1.3], [300, 860, 200, 1.9], [170, 1180, 180, 1.2], [1080, 1190, 210, 1.7]] });
    s += runsOn(FLAT, [-60, 740, 1140, 1600], 22, o.wet, 9, t);
    s += barWindow(FLAT, [868, 930, 1052, 1156], { k: 1.05, lit: lightK(o) });
    const dw = doorway(FLAT, D, { ...o, words: o.noWords ? null : W0.FRONT, straps: [0.115, 0.86], handleV: 0.555, eye: [540, 1150], t, inside: o.inside }); s += dw.svg;
    s += marks("FRONT", o.marks, o.markU);
    s += eaves(FLAT, -150, 1230, 478, 640, { k: 1.1, rows: 4, seed: 4, moss: 1.6, tin: [764, 948, 0, 4] });
    s += earth([[-160, 1668], [1240, 1660], [1240, 2080], [-160, 2080]], { seed: 11, wet: o.wet, st: 50, pool: [[-150, 1760], [360, 1732], [900, 1766], [1230, 1750], [1230, 1900], [600, 1930], [-150, 1890]], extra: F("M-160,1664L1240,1656V1704L-160,1712Z", M.groundD, 0.8) }) + hop(150, 1800, 0.92) + step(FLAT, [350, 1640, 732, 1690], 62, { k: 1.15, wet: o.wet, warm: dw.light });
    s += pot(118, 1700, 130, 128, { plant: true, t, seed: 3 }) + pot(236, 1716, 84, 74, { col: mix(M.pot, M.wallL, 0.3), plant: true, t, seed: 8 }) + bike(830, 1716, 1.42, {});
    return { back: s, mid: "", front: tuft(330, 1722, 44, 3, t) + tuft(766, 1724, 52, 6, t) + tuft(1050, 1900, 90, 9, t, 9), light: glowAt(960, 1050, 230, 0.32 * lightK(o)), dw, words: W0.FRONT, at: { step: [541, 1690], eaves: [250, 640], ground: [220, 1790], window: [960, 1043] } };
  },
  // ---------------------------------------------------------------- 17
  DRAG(t, o) {
    const D = [610, 470, 1060, 1700], wb = { come: [636, 806, 1022, 942], tom: [628, 982, 1036, 1114] }, P = plane(D, [[600, 540], [1064, 408], [1064, 1802], [600, 1604]]); let s = laneBack(t, o, { hz: 1150, x1: 560, seed: 7, moon: sunny() ? null : [120, 470, 56] });
    s += neighbour(plane([0, 0, 420, 620], [[-190, 560], [150, 780], [150, 1240], [-190, 1500]]), 420, 620, { k: 1.2, seed: 5, col: [M.hA, mix(M.hA, M.wallL, 0.35), M.hAD], door: [250, 170, 370, 600], win: [80, 230, 170, 360], lit: 0.8 * lightK(o), words: o.noWords ? null : { come: [260, 250, 360, 292], tom: [258, 304, 362, 346] }, d: 0.45 }).svg + eaves(plane([0, 0, 440, 100], [[-190, 400], [184, 672], [172, 792], [-190, 600]]), 0, 440, 0, 74, { k: 1.1, rows: 3, seed: 5 });
    s += plaster(P, [[430, 330], [1240, 330], [1240, 1740], [430, 1740]], { k: 1.45, seed: 17, clampX: [430, 1240], n: 34, blobs: 6, foot: 1710, eave: 440, holes: [[500, 1380, 130, 250, 40], [1150, 700, 130, 220, 44]], cracks: [[520, 620, 240, 1.4], [500, 1010, 200, 1.9]] });
    const dw = doorway(P, D, { ...o, k: 1.5, words: o.noWords ? null : wb, straps: [0.14, 0.86], handleV: 0.6, latchDY: 98, eye: [540, 1000], t }); s += dw.svg;
    s += marks([1112, 960, 34, 128], o.marks, o.markU, { map: P }) + runsOn(P, [430, 560, 1200, 1600], 18, o.wet, 9, t);
    s += eaves(plane([0, 0, 860, 120], [[372, 420], [1240, 60], [1240, 262], [402, 560]]), 0, 860, 0, 80, { k: 1.4, rows: 4, seed: 8, moss: 2, raft: 112 });
    s += step(plane([0, 0, 500, 130], [[584, 1604], [1100, 1816], [1056, 1930], [520, 1682]]), [6, 0, 494, 96], 66, { k: 1.3, skew: 10, wet: o.wet, warm: dw.light });
    return { back: s, mid: "", front: tuft(486, 1716, 80, 4, t), light: "", dw, words: wb, at: { step: P(835, 1716), eaves: [470, 540], ground: [260, 1720] } };
  },
  // ---------------------------------------------------------------- 7, 12A: from above, 3D
  LANE(t, o) { return laneView(t, o); },
  // ---------------------------------------------------------------- 8: left lane, right room, the cut door between (mid)
  SPLIT(t, o) {
    let s = laneBack(t, o, { hz: 1230, x1: 640, wide: true, seed: 9, moon: sunny() ? null : [120, 480, 58] });
    s += neighbour(plane([0, 0, 420, 620], [[-190, 520], [128, 800], [128, 1330], [-190, 1640]]), 420, 620, { k: 1.2, seed: 6, col: [M.hB, mix(M.hB, M.wallL, 0.35), M.hBD], tone: [M.dA, mix(M.dA, E.ink, 0.35), mix(M.dA, M.doorL, 0.4)], door: [250, 170, 370, 600], win: [80, 230, 170, 360], lit: 0.9 * lightK(o), d: 0.45, words: null }).svg + eaves(plane([0, 0, 440, 100], [[-190, 330], [164, 690], [152, 818], [-190, 556]]), 0, 440, 0, 74, { k: 1.1, rows: 3, seed: 5 });
    s += pot(250, 1640, 120, 118, { plant: true, t, seed: 5 }) + pot(352, 1666, 84, 80, { col: mix(M.pot, M.wallL, 0.3) }) + bike(330, 1400, 0.8) + tuft(180, 1660, 70, 4, t) + step(plane([0, 0, 400, 120], [[330, 1880], [640, 1880], [640, 1960], [270, 1960]]), [0, 0, 400, 90], 70, { k: 1.4, wet: o.wet });
    const cl = `M-140,-140H556V2080H-140Z`; let L0 = clipTo(cl, s + eaves(plane([0, 0, 560, 110], [[150, 300], [600, 60], [600, 250], [180, 450]]), 0, 560, 0, 76, { k: 1.3, rows: 3, seed: 8, moss: 2 }));
    // right: plain warm wall, lamp light, ceiling beam, a shelf edge
    const lamp = o.lamp; let r = F("M550,-140H1240V2080H550Z", mix(M.rwall, M.rwallL, 0.25 * lamp)) + F(cur([[540, -150], [1240, -150], [1240, 470], [1090, 420], [930, 520], [760, 450], [640, 560], [540, 520]], true), M.rwallD, 0.7) + F(cur(oval(900, 860, 330, 420, 4, 14, 0.06), true), M.rwallL, 0.5 * lamp) + F(cur(oval(960, 780, 200, 260, 7, 13, 0.07), true), mix(M.rwallL, M.glow, 0.45), 0.55 * lamp) + F(cur([[540, 1560], [700, 1480], [900, 1560], [1240, 1450], [1240, 2100], [540, 2100]], true), M.rwallD, 0.5);
    r += F(crackD(FLAT, 990, 420, 260, 1.8, 3, 1.4) + crackD(FLAT, 690, 620, 190, 1.4, 6, 1.4) + crackD(FLAT, 960, 1460, 240, 1.3, 8, 1.4), M.rwallD, 0.95) + L(Array.from({ length: 26 }, (_, i) => `M${r1(630 + 470 * hash(i * 1.7))},${r1(480 + 1300 * hash(i * 2.3))}l${r1(30 + 50 * hash(i))},${r1(jj(i, 14))}`).join(""), M.rwallD, 4, 0.42) + L(Array.from({ length: 14 }, (_, i) => `M${r1(640 + 440 * hash(i * 3.7))},${r1(560 + 900 * hash(i * 4.3))}l${r1(26 + 44 * hash(i))},${r1(jj(i, 10))}`).join(""), mix(M.rwallL, M.glow, 0.4), 4, 0.6 * lamp);
    r += F("M550,150H1240V232H550Z", M.rbeam) + F("M550,206H1240V232H550Z", M.rbeamD) + L("M620,168H820M900,180H1130M700,194H800", M.rbeamD, 4, 0.9) + L("M620,157H1100", M.rbeamL, 5, 0.8) + ink("M550,150H1240V232H550Z", 7, 4) + F("M550,-140H1240V150H550Z", M.rbeamD) + L("M640,-140V150M790,-140V150M940,-140V150M1080,-140V150", mix(M.rbeamD, E.ink, 0.6), 6);
    // the band: the door cut through (end grain, both skins, strap ends)
    let b = F("M600,-140H640L632,2080H600Z", E.ink, 0.35) + F("M508,-140H602V2080H508Z", M.doorD) + F("M508,-140H526V2080H508Z", M.door) + F("M584,-140H602V2080H584Z", M.rdoorL) + F("M596,-140H602V2080H596Z", mix(M.glow, M.rdoorL, 0.35), 0.9 * lamp) + F("M508,-140H514V2080H508Z", mix(M.doorL, M.moonC, 0.6), 0.9);
    for (let i = 0; i < 44; i++) { const y = -120 + i * 50 + jj(i, 12), x = 534 + 40 * hash(i * 2.3), l = 60 + 130 * hash(i * 1.9); b += F(poly(NB.taperPts(seg(FLAT, [x, y], [x + jj(i, 5), y + l], 5, 3, i), 0.8, 0.8, 3 + 4 * hash(i))), i % 3 ? mix(M.doorD, E.ink, 0.55) : M.doorL, i % 3 ? 0.8 : 0.45); }
    b += [330, 720, 1430].map((y, i) => { const q = poly([[500, y], [610, y - 4], [610, y + 58], [500, y + 62]]); return F(poly([[500, y + 14], [610, y + 10], [610, y + 78], [500, y + 82]]), E.ink, 0.4) + F(q, M.iron) + L(`M506,${y + 12}L604,${y + 8}`, M.ironL, 5, 0.9) + ink(q, 6, i) + F(cur(oval(530, y + 32, 9, 9, 1, 7, 0.05), true) + cur(oval(582, y + 30, 9, 9, 2, 7, 0.05), true), mix(M.iron, M.ironL, 0.5)) + L(cur(oval(530, y + 32, 9, 9, 1, 7, 0.05), true) + cur(oval(582, y + 30, 9, 9, 2, 7, 0.05), true), E.ink, 3); }).join("");
    b += ink("M508,-150V2090", 8, 3) + ink("M602,-150V2090", 8, 5);
    return { back: L0 + clipTo("M552,-140H1240V2080H552Z", r), mid: b, front: "", light: `<g style="mix-blend-mode:screen">${F(cur(oval(960, 760, 420, 560, 3, 14, 0.05), true), M.glow, 0.06 * lamp)}</g>`, at: { band: [556, 960], outside: [508, 960], inside: [602, 960], doorC: [556, 960], ground: [250, 1700], eaves: [300, 400], step: [420, 1860] } };
  },
  // ---------------------------------------------------------------- 10
  EVE(t, o) {
    const D = [90, 716, 530, 2060], a = o.open, eye = [540, 1000]; let s = sky(t, { y1: 720, clouds: [[180, 380, 520, 80], [760, 250, 700, 90], [520, 130, 420, 50]] });
    s += F(cur(oval(610, 500, 176, 176, 2, 14, 0.02), true), M.moonC, sunny() ? 0.35 : 0) + F(cur(oval(610, 500, 112, 112, 2, 14, 0.02), true), M.moonC, sunny() ? 0.9 : 0) + palm(80, 700, 460, t, { seed: 3, col: mix(M.cloudD, M.beamD, 0.45) }) + palm(930, 660, 420, t, { seed: 7, lean: -0.1, col: mix(M.cloudD, M.beamD, 0.45) }) + pole(800, 620, 400, { to: [[-140, 260], [-140, 300], [1220, 200], [1220, 250]] });
    s += plaster(FLAT, [[-150, 640], [1230, 640], [1230, 2080], [-150, 2080]], { k: 1.5, seed: 23, n: 70, blobs: 9, eave: 742, holes: [[1010, 1560, 260, 260, 48], [650, 860, 130, 90, 44], [10, 1500, 120, 240, 44]], cracks: [[640, 1180, 260, 1.5], [1010, 760, 160, 1.2], [610, 1650, 220, 1.7]] });
    s += barWindow(FLAT, [842, 860, 1052, 1106], { k: 1.3, lit: 0.35 * o.lamp });
    // low sun from the left: a slanting warm field with the rafters' long shadows
    if (sunny()) { const sh = Array.from({ length: 7 }, (_, i) => poly([[600 + i * 100, 700], [640 + i * 100, 700], [790 + i * 100, 960 + 20 * (i % 2)], [768 + i * 100, 980]])).join(""); s += F(poly([[566, 800], [1240, 760], [1240, 1700], [1000, 1860], [566, 1500]]), M.wallL, 0.32) + F(sh, M.wallD, 0.5) + washing(560, 1330, 1240, 1290, t, { k: 1.15, wind: o.wind, items: [[0.62, 0.86, 150, 1]], sag: 20 }); }
    const f = leafFit(D, a, eye, 2.6, W0.EVE), dw = doorway(FLAT, D, { ...o, k: 1.45, eye, dist: 2.6, words: o.noWords ? null : f, straps: [0.05, 0.62], handleV: 0.42, t }); s += dw.svg + marks([610, 1000, 34, 120], o.marks, o.markU);
    s += eaves(FLAT, -150, 1230, 500, 640, { k: 1.45, rows: 3, seed: 4, moss: 1.6, raft: 112 });
    s += step(FLAT, [40, 2010, 590, 2040], 80, { k: 1.5 });
    return { back: s, mid: "", front: "", light: sunny() ? `<g style="mix-blend-mode:screen">${F("M-140,430L1240,820V1180L-140,900Z", M.glow, 0.1) + F("M-140,980L1240,1330V1560L-140,1260Z", M.glow, 0.07)}</g>` : "", dw, words: f, box: W0.EVE, at: { step: [310, 2030], eaves: [540, 640], ridge: [640, 505], ground: [560, 2080] } };
  },
  // ---------------------------------------------------------------- 18
  MARKS(t, o) {
    const u = clamp(o.moon ?? o.marks / 20); let s = plaster(FLAT, [[-150, -150], [1230, -150], [1230, 2080], [-150, 2080]], { k: 1.7, seed: 27, n: 90, blobs: 10, line: 0, holes: [[960, 640, 250, 170, 52], [620, 1700, 260, 200, 54], [1040, 1500, 170, 300, 54]], cracks: [[600, 600, 300, 1.35], [930, 1180, 260, 1.6], [150, 620, 160, 0.5]] });
    // moonlight: a hard-edged field that has moved on, night by night, with the shadow of the roof's tiles and a palm leaf
    const x0 = lerp(-260, 420, u), q = [[x0 + 60, 560], [x0 + 900, 560], [x0 + 1160, 2080], [x0 + 320, 2080]], fld = poly(wobP(q, 3, 8, 120)); s += clipTo(fld, F(fld, mix(M.wallL, M.moonC, 0.45), 0.36) + F(Array.from({ length: 7 }, (_, i) => { const b = -0.2 + i * 0.2, X = x0 + 330, Y = 720; return cur(NB.taperPts([[X, Y], [X + Math.cos(b) * 190, Y + Math.sin(b) * 150 + 20], [X + Math.cos(b) * 380, Y + Math.sin(b) * 330 + 60]], 8, 4, 34, i), true); }).join(""), M.wallD, 0.42));
    s += F(poly([[-150, -150], [1230, -150], [1230, 520], ...Array.from({ length: 21 }, (_, i) => [1230 - i * 69, 556 + (i % 2 ? 24 : 0)])]), mix(M.wallD, E.ink, 0.35), 0.62);
    const j = [[-150, 380], [62, 380], [62, 2080], [-150, 2080]]; s += F("M62,400H92V2080H62Z", E.ink, 0.38) + F(poly(j), M.frame) + F("M34,380H62V2080H34Z", M.frameD) + L("M22,400V2060", mix(M.frame, M.moonC, 0.4), 6) + ink(poly(j), 8, 4) + F("M-150,380H-14V2080H-150Z", M.doorD) + L("M-14,380V2080", E.ink, 9);
    s += marks("MARKS", o.marks, o.markU) + eaves(FLAT, -150, 1230, 60, 330, { k: 2, rows: 3, seed: 4, raft: 130 });
    return { back: s, mid: "", front: "", light: "", at: { wall: [540, 1000], doorC: [-60, 1000], eaves: [540, 330], step: [-40, 1960], ground: [540, 2040] } };
  },
  // ---------------------------------------------------------------- 19
  DUSK(t, o) {
    const D = [628, 850, 1010, 1600], a = o.open, eye = [540, 1180], hz = 1150; let s = sky(t, { y1: hz + 60, noStars: true, clouds: [[140, 360, 760, 150], [760, 240, 820, 170], [380, 640, 620, 90]] });
    s += F("M-140,900Q200,868 700,884V1210H-140Z", mix(M.sky2, M.glow, 0.45)) + F("M-140,972Q220,944 700,960V1210H-140Z", M.glow) + F("M-140,1036Q180,1016 700,1026V1210H-140Z", mix(M.glow, E.flameCore, 0.45)) + F("M-140,946Q60,930 260,944Q120,958 -140,960ZM300,1000Q420,988 700,996V1006Q460,1006 300,1000Z", mix(M.cloudD, M.sky2, 0.5), 0.8) + F(cur([[-140, 1190], [-140, 1120], [-40, 1084], [60, 1110], [170, 1090], [290, 1120], [420, 1096], [600, 1120], [600, 1190]], true, 0.8), mix(M.sky, E.ink, 0.25)) + palm(70, 1130, 560, t, { seed: 2, lean: 0.14, col: mix(M.sky, E.ink, 0.35) }) + palm(330, 1130, 430, t, { seed: 6, lean: -0.12, col: mix(M.sky, E.ink, 0.35) }) + farHouses(-130, 480, 1206, 128, 3, { n: 5 }) + pole(470, 1190, 640, { to: [[-140, 560], [-140, 610], [1220, 420], [1220, 470]], k: 0.9 });
    s += earth([[-160, 1196], [560, 1186], [560, 1640], [1240, 1640], [1240, 2080], [-160, 2080]], { seed: 13, wet: o.wet, st: 46, extra: L(cur([[90, 1210], [40, 1500], [-60, 2060]]) + cur([[210, 1210], [330, 1500], [520, 2060]]), M.groundD, 16, 0.5) });
    const P = plane([500, 700, 1240, 1640], [[500, 742], [1240, 676], [1240, 1682], [500, 1622]]);
    s += plaster(P, [[500, 700], [1240, 700], [1240, 1640], [500, 1640]], { k: 1.15, seed: 25, n: 46, blobs: 7, foot: 1640, eave: 790, holes: [[548, 1420, 90, 200], [1120, 1000, 150, 140]], cracks: [[560, 880, 200, 1.5], [1110, 1200, 200, 1.7]] });
    s += F("M500,742L516,740L516,1622L500,1622Z", mix(M.glow, M.wallL, 0.5), 0.55) + barWindow(P, [1078, 1120, 1240, 1310], { k: 1, lit: o.lamp });
    const target = { come: [668, 896, 912, 974], tom: [662, 992, 918, 1064] }, f = leafFit(D, a, eye, 2.6, target), dw = doorway(P, D, { ...o, k: 1.15, eye, words: o.noWords ? null : f, straps: [0.05, 0.86], handleV: 0.55, t, inside: o.inside }); s += dw.svg;
    s += marks([1050, 1080, 0.01, 0.01], 0) + runsOn(P, [520, 800, 1200, 1600], 14, o.wet, 9, t);
    s += eaves(plane([0, 0, 800, 130], [[438, 600], [1240, 512], [1240, 680], [424, 742]]), 0, 800, 0, 110, { k: 1.15, rows: 4, seed: 4, moss: 1.6, tin: [420, 590, 0, 4] });
    s += step(P, [600, 1606, 1046, 1650], 56, { k: 1.15, wet: o.wet, warm: dw.light }) + pot(556, 1712, 104, 104, { plant: true, t, seed: 3 }) + pot(1064, 1760, 130, 130, { plant: true, t, seed: 9 });
    return { back: s, mid: "", front: tuft(120, 1900, 80, 4, t, 9), light: dw.light + glowAt(900, 1300, 300, 0.25 * o.lamp), dw, words: f, at: { step: P(823, 1650), threshold: P(823, 1604), eaves: [640, 720], horizon: [200, 1080], farRoof: [250, 985], ground: [300, 1760] } };
  },
};
// words box in leaf coordinates whose picture at this opening fills the wanted screen box
function leafFit([x0, y0, x1, y1], open, eye, dist, want) { const W = x1 - x0, a = open * 80 * PI / 180, D = dist * W, f = (x) => D / (D + (x - x0) * Math.sin(a)), X = (x) => eye[0] + (x0 + (x - x0) * Math.cos(a) - eye[0]) * f(x), inv = (sx) => { let l = x0 - W, h = x0 + W * 3; for (let i = 0; i < 40; i++) { const m = (l + h) / 2; X(m) < sx ? (l = m) : (h = m); } return (l + h) / 2; }; const b = ([a0, b0, a1, b1]) => { const u0 = inv(a0), u1 = inv(a1), k = f((u0 + u1) / 2); return [u0, eye[1] + (b0 - eye[1]) / k, u1, eye[1] + (b1 - eye[1]) / k]; }; return { come: b(want.come), tom: b(want.tom) }; }
// hopscotch scratched into the earth (no digits), lying flat
function hop(x, y, k) { const P = plane([0, 0, 4, 3], [[x, y], [x + 330 * k, y - 8 * k], [x + 350 * k, y + 92 * k], [x - 40 * k, y + 104 * k]]); let d = ""; for (const [a, b, c, e] of [[0, 1, 1, 2], [1, 0.45, 2, 1.5], [1, 1.5, 2, 2.55], [2, 1, 3, 2], [3, 0.45, 4, 1.5], [3, 1.5, 4, 2.55]]) d += cur(seg(P, [a, b], [c, b], 3, 0.05, a + b)) + cur(seg(P, [c, b], [c, e], 3, 0.05, a + e)) + cur(seg(P, [c, e], [a, e], 3, 0.05, a * 3 + b)) + cur(seg(P, [a, e], [a, b], 3, 0.05, a + b * 5)); return L(d, M.groundL, 5 * k, 0.75) + L(d, M.stepL, 2.2 * k, 0.7); }
// ---------------------------------------------------------------- LANE: a camera at the roof's height; x right, y up, z into the lane (metres)
const CAM = { h: 5.7, p: 35 * PI / 180, f: 1500 };
export const lanePoint = (x, y, z) => { const c = Math.cos(CAM.p), s = Math.sin(CAM.p), dy = CAM.h - y, d = z * c + dy * s, v = dy * c - z * s; return [540 + (CAM.f * x) / d, 960 + (CAM.f * v) / d]; };
export const laneScale = (y, z) => CAM.f / (z * Math.cos(CAM.p) + (CAM.h - y) * Math.sin(CAM.p));   // px per metre there
// houses near -> far: x, z = inner (lane side) corner of the front; dir 1 = the house goes to the right, -1 left; yaw = how far the front turns from us toward the lane
const HO = [
  { x: 0.5, z: 3.9, dir: 1, yaw: 20, w: 2.1, h: 2.3, door: 0.12, col: "wall", tone: "door", win: 1, roof: [0.8, 0.32] },
  { x: -0.86, z: 5.5, dir: -1, yaw: 22, w: 2.3, h: 2.35, door: 0.12, col: "hB", tone: "dC", roof: [0.85, 0.36] },
  { x: 0.52, z: 8.9, dir: 1, yaw: 16, w: 3, h: 2.5, door: 0.12, col: "hC", tone: "dB", win: 1, roof: [1.1, 0.5] },
  { x: -0.72, z: 11.2, dir: -1, yaw: 16, w: 3, h: 2.5, door: 0.12, col: "hA", tone: "dA", roof: [1.3, 0.6] },
  { x: 0.4, z: 16.5, dir: 1, yaw: 10, w: 3.4, h: 2.6, door: 0.14, col: "hB", tone: "dA", roof: [1.6, 0.8] },
  { x: -0.7, z: 19.5, dir: -1, yaw: 10, w: 3.6, h: 2.7, door: 0.14, col: "hC", tone: "dC", win: 1, roof: [1.8, 0.9] },
  { x: -1.0, z: 26, dir: 1, yaw: 0, w: 4, h: 3, door: 0.7, col: "hA", tone: "dB", roof: [2, 1] },
];
function laneView(t, o) {
  const at = {}, foots = {}, U = 100; let s = sky(t, { y1: 330, moon: sunny() ? null : [330, 70, 40], clouds: [[200, 60, 420, 44], [760, 90, 460, 50]] });
  const g = [[-160, 246], [1240, 246], [1240, 2080], [-160, 2080]], gut = (sd) => { const a = [], b = []; for (let i = 0; i <= 10; i++) { const z = 1.4 + i * 1.7, x = -0.05 + 0.24 * Math.sin(z * 0.6 + sd); a.push(lanePoint(x, 0, z)); b.push(lanePoint(x + 0.17, 0, z)); } return [...a, ...b.reverse()]; };
  s += earth(g, { seed: 15, wet: o.wet, n: 26, st: 80, line: 0, dab: 120, pool: [[200, 900], [500, 700], [640, 860], [600, 1100], [660, 1400], [600, 1760], [-150, 1900], [-150, 1380], [260, 1280]], extra: F(cur(gut(0), true), M.groundD) + F(cur(gut(0).map(([x, y], i) => [x + (i > 10 ? -5 : 5), y]), true), mix(M.groundD, M.wet, 0.6)) + L(cur(gut(0).slice(0, 11)), M.groundL, 4, 0.8) + (sunny() ? F(Array.from({ length: 5 }, (_, i) => { const z = 4.2 + i * 2.6; return poly([lanePoint(-3, 0, z), lanePoint(0.9, 0, z + 0.7), lanePoint(0.9, 0, z + 1.5), lanePoint(-3, 0, z + 1.4)]); }).join(""), M.groundL, 0.5) : "") });
  // the end of the lane: trees, small roofs; green yards behind the houses
  const tree = (x, y, w, h, sd) => { const d = cur(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * PI * 2, k = 0.8 + 0.4 * hash(sd + i * 3.3); return [x + Math.cos(a) * w * 0.5 * k, y - h * 0.5 + Math.sin(a) * h * 0.5 * k]; }), true, 1.1), hi = cur(Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * PI * 2, k = 0.75 + 0.45 * hash(sd + i * 5.3); return [x - w * 0.12 + Math.cos(a) * w * 0.3 * k, y - h * 0.62 + Math.sin(a) * h * 0.24 * k]; }), true, 1.1); return F(d, mix(M.grassD, E.ink, 0.25)) + F(hi, mix(M.grassD, M.grass, 0.45)) + L(Array.from({ length: 9 }, (_, i) => { const u = x + jj(sd + i * 2, w * 0.36), v = y - h * (0.25 + 0.6 * hash(sd + i * 4)); return `M${r1(u)},${r1(v)}q${r1(w * 0.03)},${r1(-h * 0.06)} ${r1(w * 0.07)},0q${r1(w * 0.02)},${r1(-h * 0.05)} ${r1(w * 0.06)},${r1(h * 0.01)}`; }).join(""), mix(M.grass, M.moonC, 0.35), 2.4, 0.7) + ink(d, 3.6, sd); };
  s += palm(100, 260, 220, t, { seed: 3 }) + palm(860, 260, 230, t, { seed: 5, lean: -0.1 }) + F(cur([[-140, 270], [-140, 150], [0, 110], [130, 150], [250, 120], [380, 160], [520, 130], [640, 165], [760, 120], [900, 150], [1020, 105], [1240, 140], [1240, 270]], true, 0.9), mix(M.sky, M.grassD, 0.55)) + farHouses(-60, 1140, 262, 62, 4, { n: 8 }) + tree(150, 470, 300, 200, 3) + tree(980, 420, 340, 210, 8) + tree(1010, 640, 260, 150, 12) + tree(40, 720, 240, 150, 15);
  const dtl = [0.75, 0.6, 0.45, 0.35, 0.22, 0.18, 0.15]; let front = "";
  for (let i = HO.length - 1; i >= 0; i--) { const s_ = i === HO.length - 1 || i === 0 ? coarse(s) : s; s = ""; const q = HO[i], yw = q.yaw * PI / 180, ux = Math.cos(yw) * q.dir, uz = -Math.sin(yw), nx = -Math.sin(yw) * q.dir, nz = -Math.cos(yw), G = (u, h, out = 0) => lanePoint(q.x + ux * u + nx * out, h, q.z + uz * u + nz * out);
    const L2 = q.dir > 0, wq = L2 ? [G(0, q.h), G(q.w, q.h), G(q.w, 0), G(0, 0)] : [G(q.w, q.h), G(0, q.h), G(0, 0), G(q.w, 0)], WW = q.w * U, HH = q.h * U, P = plane([0, 0, WW, HH], wq), dw = 100, dx = L2 ? q.door * U : WW - q.door * U - dw, dt = HH - 18 - 192, D = [dx, dt, dx + dw, HH - 18], wb = { come: [dx + 9, dt + 32, dx + dw - 9, dt + 68], tom: [dx + 5, dt + 77, dx + dw - 6, dt + 113] };
    const col = q.col === "wall" ? [M.wall, M.wallL, M.wallD] : [M[q.col], mix(M[q.col], M.wallL, 0.4), M[q.col + "D"]], tone = q.tone === "door" ? [M.door, M.doorD, M.doorL] : [M[q.tone], mix(M[q.tone], E.ink, 0.35), mix(M[q.tone], M.wallL, 0.3)], winX = i === 0 ? [dx + 116, dx + 164] : L2 ? [dx + 150, dx + 205] : [dx - 105, dx - 50], d = dtl[i];      // ours stands close to the door: the frame cuts it at the right
    const N = neighbour(P, WW, HH, { k: 0.34, seed: 40 + i * 7, col, tone, door: D, words: o.noWords ? null : wb, run: o.run, d, win: q.win ? [winX[0], dt + 40, winX[1], dt + 105] : null, lit: i === 0 ? lightK(o) : 0, lamp: o.lamp, crack: i === 0 ? 0.8 : 0.35, holes: d > 0.3 ? [[L2 ? WW * 0.62 : WW * 0.3, HH * 0.78, 34, 40, 11]] : [], cracks: d > 0.3 ? [[L2 ? 12 : WW - 12, 60, 60, 1.5]] : [] });
    s += F(cur([G(-0.1, 0, 0.0), G(q.w, 0, 0), G(q.w, 0, 0.5), G(-0.05, 0, 0.42)], true, 0.3), E.ink, 0.35) + N.svg;
    if (i === 0) s += F(poly([G(1.36, 0, 0.06), G(1.8, 0, 0.06), G(2.1, 0, 0.95), G(1.42, 0, 0.95)]), M.glow, 0.2 * lightK(o));      // only our house is awake: its window's light on the earth
    // the thin white line her finger has left (o.trail 0..1, from the far end to the nearest house)
    if (o.trail > 0.001) { const u = clamp(clamp(o.trail) * HO.length - (HO.length - 1 - i)); if (u > 0) { const a = L2 ? WW * 0.96 : WW * 0.04, b = L2 ? 1 : WW - 1, w = Math.max(1.9, laneScale(1, q.z) / 62); s += F(tap(Array.from({ length: 9 }, (_, n) => P(lerp(a, b, (n / 8) * u), dt + 129 + 3 * Math.sin(n * 1.3 + i) + jj(i * 7 + n, 1.6))), w, w * 0.8, w * 0.4, i), M.chalk, 0.95); } }
    // step in front of the door
    const a0 = L2 ? q.door - 0.06 : q.door - 0.06, sp = [G(a0, 0.18, 0), G(a0 + 1.12, 0.18, 0), G(a0 + 1.12, 0.18, 0.34), G(a0, 0.18, 0.34)], sf = [sp[3], sp[2], G(a0 + 1.12, 0, 0.34), G(a0, 0, 0.34)], lw = laneScale(0.2, q.z) / 100; s += F(poly(sf), M.stepD) + F(poly(sp), M.step) + F(cur(oval((sp[0][0] + sp[2][0]) / 2, (sp[0][1] + sp[2][1]) / 2, Math.abs(sp[2][0] - sp[0][0]) * 0.24, 4 * lw, 2, 8, 0.1), true), M.stepD, 0.6) + L(poly([sp[3], sp[2]], false), M.stepL, 1.6 * lw) + F(poly([G(a0 + 0.14, 0.18, 0), G(a0 + 1.06, 0.18, 0), G(a0 + 1.12, 0.18, 0.34), G(a0 + 0.3, 0.18, 0.34)]), M.glow, (i ? 0.22 : 0.5) * lightK(o)) + ink(poly(sp) + poly(sf), 1.7 * lw, i);
    // roof: overhang, slope up and back to the ridge, the far edge
    const [rb, rr] = q.roof, ov = 0.24, e0 = -0.16, e1 = q.w + 0.3, E1 = [G(e0, q.h + rr, -rb), G(e1, q.h + rr, -rb), G(e1, q.h - 0.04, ov), G(e0, q.h - 0.04, ov)], rq = L2 ? E1 : [E1[1], E1[0], E1[3], E1[2]], RW = (e1 - e0) * U, RP = plane([0, 0, RW, 120], rq); s += eaves(RP, 0, RW, 0, 120, { k: (i < 2 ? 0.34 : i < 4 ? 0.4 : 0.5) / 0.7, rows: i < 2 ? 6 : i < 4 ? 5 : 4, seed: 60 + i * 3, moss: 1.5, tin: i === 1 ? [RW - 170, RW - 90, 1, 5] : i === 3 ? [40, 110, 1, 4] : null, raft: 90, col: i % 2 ? [mix(M.tile, M.beam, 0.3), M.tileL, M.tileD] : null }) + F(poly(on(RP, wobP([[RW * 0.1, 0], [RW * 0.62, 0], [RW * 0.44, 120], [-4, 120]], i + 5, 5, 40))), sunny() ? M.glow : M.moonC, sunny() ? 0.26 : 0.12) + ink(poly(rq), 2 * lw, i + 2) + L(poly([rq[0], rq[1]], false), mix(M.tileL, M.moonC, 0.6), 3.4 * lw);
    at["door" + i] = N.at.doorC; at["step" + i] = [(sp[2][0] + sp[3][0]) / 2, (sp[2][1] + sp[3][1]) / 2]; foots["door" + i] = { map: N.map, words: wb, leaf: N.at };
    if (i === 0) { at.window = P((winX[0] + winX[1]) / 2, dt + 72); at.eaves = RP(20, 124); }
    s = s_ + (i ? coarse(s) : s);
    if (i === 1) { const [bx, by] = lanePoint(-0.3, 0, 4.7); s += bike(bx - 66, by, 0.66); }
    if (i === 2) { const [x, y] = lanePoint(0.72, 0, 6.6); s += pot(x + 6, y, 60, 62, { plant: true, t, seed: 4 }); }
    if (i === 3) { const [x, y] = lanePoint(-0.72, 0, 7.6); s += dog(x + 10, y, 0.62, t); at.dog = [x, y]; const a = lanePoint(-1.1, 2.9, 9.8), b = lanePoint(1.35, 2.9, 9.4); s += washing(a[0], a[1], b[0], b[1], t, { k: 0.62, wind: o.wind }); }
  }
  s += hop(120, 1590, 1.0) + pot(...lanePoint(-1.22, 0, 3.95), 84, 82, { plant: true, t, seed: 6 }) + tuft(...lanePoint(0.44, 0, 3.0), 60, 5, t) + tuft(700, 1880, 90, 8, t, 9);
  return { back: s, mid: "", front, light: glowAt(...(at.window ?? [900, 1300]), 190, 0.4 * lightK(o)), foots, words: foots.door0.words, map: foots.door0.map, at: { ...at, ...Object.fromEntries(Object.entries(foots.door0.leaf)), step: at.step0, ground: [520, 1500] } };
}

export const VIEW_NAMES = Object.keys(VIEW);
const OPEN = { EVE: 0.63, DUSK: 0.3 };
export function lane(view, t = 0, o = {}) {
  if (!VIEW[view]) throw new Error(`nale-ba lane: no view "${view}" (have ${VIEW_NAMES.join(", ")})`);
  const q = { crack: 0.5, run: 0, strokes: 0, marks: 0, markU: 1, rain: 0, wind: 0.2, lamp: 1, ...o, open: o.open ?? OPEN[view] ?? 0 }; q.wet = o.wet ?? q.rain; RAINY = q.rain > 0.3 ? 1 : 0; q.d = o.d;
  const V = VIEW[view](t, q), g = V.rainGround ?? [1640, 1910], map = V.map ?? V.dw?.map ?? ((x, y) => [x, y]), pts = { ...(V.dw?.at ?? {}), ...V.at };
  const out = { back: pack(V.back, V.dec) + rainOf(t, q, g, "back"), mid: V.mid ? pack(V.mid) : "", front: pack(V.front) + rainOf(t, q, g, "front"), light: V.light + boltLight(q), words: V.words ?? null, map };
  out.at = (n) => { const p = pts[n]; if (!p) throw new Error(`nale-ba lane ${view}: no point "${n}" (have ${Object.keys(pts).join(", ")})`); return p; };
  out.foot = (word, i, u = null) => letterFoot(V.words, word, i, u, map);
  out.foots = (door, word, i, u = null) => letterFoot(V.foots[door].words, word, i, u, V.foots[door].map);
  out.mark = (i) => markGeo(NP.MARKS[view] ?? [1112, 960, 34, 128], i);
  return out;
}
