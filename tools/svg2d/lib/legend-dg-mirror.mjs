// The Doppelgaenger: THE MIRROR and THE SPLIT PANE (M1, Opus 5.6, 21 Dec 2026). The carved frame of key-I4 built in cm on DW's mirror pose, a TRUE reflection in it, its back, the spin, Klara behind the glass (key-I7b), and the window glass edge on (key-I1).
// ============================== USAGE ==============================
//   import * as MI from "./legend-dg-mirror.mjs";      LD.resetIds() + LD.mood() first. m = a mirror pose { at, yaw, tilt } (DW.MIRROR_AT[15], .wall, 26, 28 or mirrorSpin(u).m). Frame cm: x right, y up from the middle of the pane, seen from the front.
//
// dgMirror(view, m, o) -> svg             frame + pane. Seen from behind it draws mirrorBack by itself, edge on it shows the thickness: safe for any pose.
//    o  inside: (V2, near) => svg         THE SAME room and people, drawn with the view V2 (people through DW.place(V2, spot)), already WITHOUT the double. Leave out everything whose DW.camera(V2).depth < near. No flip, no clip: done here.
//       zoom 1, pan [dx, dy] px (a cheat: the reflection slides in the glass). Shot 15 = MI.GLASS15 { zoom: 0.56, pan } : Mama and Klara whole on the right, a clean gap of night on the left | dim 0..1 (0 = clear, 0.4 = a dark room) | tint 0.14 (cool glass) | glare 0..1 (where the two hand-cut glare strokes stand, 0.3 = rest; run it for a sweep) or null
//       tremble [dx, dy] px (only what is in the glass moves; blows().shake) | frost 0..1 | { grow, amt 1 (size), right 1 (size of the fan in the upper right corner) } (ferns from the rim) | over: svg in the glass above the reflection, below the frost | top: svg above the frost, below the glare | detail 1 | 0 (light frame, for a mirror under 220 px wide; chosen by itself)
//       tint and dim lie over the reflection, so its people are a little cooler than the real ones.
// mirrorFront(view, m, o) -> svg          only the frame (nothing in the hole).    paneOf(view, m, grow 0) -> [[x, y] x 40]  the oval on screen;  paneBox(view, m) -> { x, y (middle), w, h, l, r, t, b } px
// mirrorBack(view, m) -> svg              26: planks, two cross bars, wire, two nails
// mirrorEdge(view, m, side "L" | "R", v) -> { x, y, s, ang }     a point on the OUTER rim for Papa's hands: side as seen from the FRONT ("L" = left when you look at the glass), v 0 top .. 1 bottom (0.42-0.6 = where he holds it), s px per cm, ang = direction of the rim (deg, going down).
//       from behind (26) the sides swap on screen; x tells.
// mirrorSpin(u, o) -> { m, glare, fast }  13 -> 15: u 0..1 (about 34 f): off the nail with a jerk (0-.14), pulled to his chest and round (.14-.78), one small overshoot, still from .92 on.  o { from: "wall", to: 15 }.  fast 0..1 = speed (for a cloth or hair reaction)
// inGlass(view, m, who, zoom, pan) -> { x, y, k, yaw, ... , sx, sy }     where DW.place puts a spot in the reflection; sx, sy = its feet on the real screen
//
// behindGlass(view, m, o) -> svg          28: Klara INSIDE the mirror, close behind the pane, no reflection
//    o  person: (p) => svg | { under, hands }    p = { x, y (head middle), k (px per hh), palmL: [x, y], palmR: [x, y] (palms ON the glass, screen left / right), blow (see blows), press 0..1 }. `under` (body, head) lies below the frost, `hands` above the ferns that ring them.
//       inside: (V2, near) => svg (the reflected room and Mama with the EMPTY shawl) | zoom, dim 0.25, tint, pan as dgMirror. Spread MI.GLASS28 into o: then Mama with the empty shawl shows small at the upper right beside Klara's head, not hidden behind it | t, t0 (seconds; the first blow) | frost 0..1 (rim, default 1) | close 0..1 (ferns round the palms, default 1) | big 1 (size of the girl)
// blows(t, t0 = 0) -> { press (1 = palms on the glass), back 0..1 (hands drawn back), hit 0..1 (just landed), shake [dx, dy] <= 2 px, n }     3 blows, 9 f each. Both hands, or one: use blows(t, t0 + 0.15) for the other.
//
// dgPane(view, t, o) -> svg               the WINDOW GLASS edge on, for the views PANE and PANE-PALM (camera in the plane x = 0): draw it AFTER room, yard and both girls (it is nearest where it stands, the girls end 60 px before it).
//    o  frost 0..1 (grow, default 1) | h 170 (longest fern) | light 0..1 (candle gold on the room side, default by mood) | clear [[y0, y1], ...] (no long ferns: noses, palms) | melt { y, h, u } (Klara's palm melts her side) | w 10 (line, 8-12) | bar true | parts "all" | "bar" (draw this BEFORE the girls) | "glass"
//       In a view that looks THROUGH the glass (PANE-KLARA, |C.x| >= 1) it returns frost from the corners of the window instead.
// swapLight(p, u) -> { cut(cold, warm) -> svg, whereL, whereR, lead, trail, rim }     23: the warm light runs over the two hands from right to left, 20 f (u = f / 20).
//    p { x (the line between the palms), y, w 420 (half width it runs), h 900 }.   Before: left cold, right warm. After: left warm, right cold.
//    cut(cold, warm): the SAME drawing (two hands / two girls) once with LD.person(col, "out") and once with MI.emberLit(col) (LD's "in" is nearly blue at mood 1 / 0, it reads cold): returns both, each cut to its light.   whereL / whereR = 0 in .. 1 out: the cheap way, one number per girl: mix(emberLit, person("out"), whereL).
//    rim = a thin gold edge at the running front (draw it over the hands; it is 0 at u 0 and 1)
// Weight: frame 34 KB, back 16 KB, dgPane with frost 45 KB, behindGlass 74 KB without the girl and the reflection; the reflection costs what the caller draws.
import * as LD from "./legend-dg-look.mjs"; import * as DW from "./legend-dg-world.mjs"; import * as FR from "./legend-dg-frost.mjs";
const { hash, clamp, lerp, mix, E, M, W, H } = LD, R = Math.PI / 180;
const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); }, pr = (x, y) => { const s = f1(y); return f1(x) + (s[0] === "-" ? s : " " + s); }, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
// closed or open curve through hand-typed points, [x, y, 1] = a cut corner; relative commands
function curve(P, closed = true) {
  const N = P.length, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)], tan = (i, d) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (d > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  const r = (v) => Math.round(v * 10) / 10; let x = r(P[0][0]), y = r(P[0][1]), d = `M${pr(x, y)}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35, p = tan(i, 1), q = tan(i + 1, -1), X = r(b[0]), Y = r(b[1]); d += "c" + [[a[0] + p[0] * L - x, a[1] + p[1] * L - y], [b[0] - q[0] * L - x, b[1] - q[1] * L - y], [X - x, Y - y]].map((v) => pr(v[0], v[1])).join(" ").replace(/ -/g, "-"); x = X; y = Y; }
  return d + (closed ? "z" : "");
}
const vw = (v) => (typeof v === "string" ? DW.view(v) : v), poseOf = (m) => (m && typeof m === "object" ? m : DW.MIRROR_AT[m]);
// cm on the mirror (x right, y up, d toward the viewer of the glass) -> screen
function plane(view, m0) { const v = vw(view), m = poseOf(m0), c = DW.camera(v), f = DW.mirrorFrame(m), o = v.C.map((q, i) => q - m.at[i]), face = o.reduce((s, q, i) => s + q * f.n[i], 0) / (Math.hypot(...o) || 1), P = (x, y, d = 0) => { const q = c.project([0, 1, 2].map((i) => f.c[i] + f.r[i] * x + f.u[i] * y + f.n[i] * d)); return [q.x, q.y]; }; return { v, m, P, face, s: c.project(m.at).s, seen: c.depth(m.at) > 10 }; }
// the pane: an oval with full shoulders (|x|^n + |y|^n), s cm wider than the glass
const PW = DW.MIRROR.pw / 2, PH = DW.MIRROR.ph / 2, EXP = 2.5;
const OV = (() => { const Q = []; for (let i = 0; i < 720; i++) { const a = i / 720 * 2 * Math.PI - Math.PI / 2, c = Math.cos(a), s = Math.sin(a); Q.push([Math.sign(c) * Math.abs(c) ** (2 / EXP), Math.sign(s) * Math.abs(s) ** (2 / EXP)]); } return Q; })();
const oval = (s, n = 40) => { const F = OV.map(([x, y]) => [x * (PW + s), y * (PH + s)]), seg = [0]; for (let i = 1; i <= 720; i++) seg.push(seg[i - 1] + Math.hypot(F[i % 720][0] - F[i - 1][0], F[i % 720][1] - F[i - 1][1])); const out = []; let j = 0; for (let i = 0; i < n; i++) { const d = seg[720] * i / n; while (seg[j + 1] < d) j++; const u = (d - seg[j]) / (seg[j + 1] - seg[j] || 1), A = F[j], B = F[(j + 1) % 720]; out.push([lerp(A[0], B[0], u), lerp(A[1], B[1], u)]); } return out; };      // starts at the bottom, runs to the right and up
export const paneOf = (view, m, grow = 0) => { const L = plane(view, m); return oval(grow).map(([x, y]) => L.P(x, y)); };
export function paneBox(view, m) { const P = paneOf(view, m), X = P.map((p) => p[0]), Y = P.map((p) => p[1]), l = Math.min(...X), r = Math.max(...X), t = Math.min(...Y), b = Math.max(...Y); return { l, r, t, b, x: (l + r) / 2, y: (t + b) / 2, w: r - l, h: b - t }; }

// ---- the carving, right half typed off key-I4 (cm), mirrored
const TOP = [[0, 47.2], [1.2, 46.2], [2.3, 45.4], [2.4, 44.2], [2.1, 43.5, 1], [3.4, 44.7], [4.9, 44.5], [5.4, 43.5], [4.9, 42.5, 1], [7, 43], [9, 42], [10, 40.4], [9.5, 39, 1], [10.9, 39.3], [12.2, 38.4], [12.3, 37.1], [11.9, 36.5, 1], [14, 36.9], [16.9, 37.7], [19.8, 37.2], [22.1, 35.4], [23.2, 33], [23.3, 31, 1], [24.7, 30.3], [25.5, 28.8], [25.1, 27.2], [24.2, 26.3, 1]];
const SIDE = [[26.4, 20], [27.5, 12], [27.8, 0], [27.5, -12], [26.4, -20]];
const BOT = [[24.6, -26.5, 1], [24.4, -30.5], [22.9, -34.4], [20, -37.2], [16.6, -38.9], [13.4, -38.8, 1], [12.4, -40.9], [9.8, -41.7], [7.7, -41, 1], [7.7, -43], [6, -44], [4.1, -43.5, 1], [2.7, -45.2], [0, -46.4]];
const HALF = [...TOP, ...SIDE, ...BOT], OUTLINE = [...HALF, ...HALF.slice(1, -1).reverse().map(([x, y, c]) => [-x, y, c])];
const HEART = [[0, 0.46, 1], [0.2, 0.62], [0.42, 0.55], [0.5, 0.3], [0.4, 0.02], [0.2, -0.24], [0, -0.5, 1], [-0.2, -0.24], [-0.4, 0.02], [-0.5, 0.3], [-0.42, 0.55], [-0.2, 0.62]];
const LEAF = [[0, 0, 1], [0.28, 0.17], [0.62, 0.19], [1, 0, 1], [0.66, -0.12], [0.3, -0.13]];
const BIRD = [[-3.6, 0.55, 1], [-2.7, 1.15], [-1.7, 1.45], [-0.7, 0.75], [0.6, 0.35], [2.2, -0.2], [4.6, -0.9, 1], [3.9, -1.5], [4.3, -2.3, 1], [2.2, -1.6], [0.9, -1.85], [-0.7, -1.8], [-1.95, -1.0], [-2.5, -0.1]], WING = [[-0.9, -0.1], [0.4, 0.1], [1.7, -0.45], [2.9, -1.0, 1], [1.5, -1.25], [0.2, -1.15], [-0.7, -0.8]];
const put = (S, x, y, k, a = 0, sx = 1) => { const c = Math.cos(a * R), s = Math.sin(a * R); return S.map(([u, v, e]) => [sx * (x + (u * c - v * s) * k), y + (u * s + v * c) * k, e]); };

function carve(L, det) {
  const { P, s } = L, w = clamp(s * 0.42, 1.6, 6), Q = (S, d = 0) => S.map(([x, y, c]) => [...P(x, y, d), c]), dark = mix(M.mirrorWoodS, M.mirrorWood, 0.45), base = mix(mix(M.mirrorWood, M.wall, 0.45), E.lampPool, 0.09), hi = mix(mix(M.mirrorCarve, M.table, 0.62), E.lampPool, 0.18), lo = mix(M.mirrorWood, M.wallS, 0.25), bead = mix(M.table, E.lampPool, 0.2); let inkD = "", hiD = "", out = "", tone = { };
  const add = (col, d, k) => { out += `<path d="${d}" fill="${col}"${k ? "" : ' stroke="none"'}/>`; }, ink = (d) => { inkD += d; };
  // a raised form: light edge (upper left), its own colour, ink
  const raise = (S, col = base, k = 0.82) => { const c = S.reduce((q, p) => [q[0] + p[0] / S.length, q[1] + p[1] / S.length], [0, 0]), T = S.map(([x, y, e]) => [c[0] + (x - c[0]) * k + 0.16, c[1] + (y - c[1]) * k - 0.16, e]), d = curve(Q(S)); out += `<path d="${d}" fill="${mix(col, hi, 0.75)}"/>`; add(col, curve(Q(T))); };
  const volute = (cx, cy, r, a0, turns, dir, sx, w0 = 0.85) => { const C = []; for (let i = 0; i <= 8; i++) { const u = i / 8, a = (a0 + dir * 360 * turns * u) * R, q = r * (1 - 0.78 * u); C.push([sx * (cx + Math.cos(a) * q), cy + Math.sin(a) * q]); } tubeR(C, (u) => w0 * r / 2 * (1 - 0.35 * u)); };
  const tubeR = (C, hw) => { const l = [], r = [], N = C.length; C.forEach((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(N - 1, i + 1)], q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = hw(i / (N - 1)), nx = -(b[1] - a[1]) / q * h, ny = (b[0] - a[0]) / q * h; l.push([p[0] + nx, p[1] + ny]); r.push([p[0] - nx, p[1] - ny]); }); const e = C[N - 1], b = C[N - 2], q = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1, S = [...l, [e[0] + (e[0] - b[0]) / q * hw(1), e[1] + (e[1] - b[1]) / q * hw(1)], ...r.reverse()], d = curve(Q(S)); add(base, d, 1); const up = l[Math.floor(N / 2)][1] > r[Math.ceil(N / 2)][1] ? 1 : -1; hiD += curve(Q(C.slice(1, -2).map((p, i) => { const a = C[i], c = C[i + 2], z = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, h = hw(i / N) * 0.42 * up; return [p[0] - (c[1] - a[1]) / z * h, p[1] + (c[0] - a[0]) / z * h]; })), false); };
  // body with its thickness (3 cm), recess
  const back = curve(Q(OUTLINE, -3)), body = curve(Q(OUTLINE)); let pre = ""; for (const d of L.face > 0.93 ? [-3] : [-3, -2, -1]) pre += `<path d="${d === -3 ? back : curve(Q(OUTLINE, d))}" fill="${dark}" stroke="${M.ink}" stroke-width="${f1(w * (d === -3 ? 1.9 : 1.2))}" stroke-linejoin="round"/>`;
  const hole = curve(Q(oval(0, 28)));
  pre += `<path fill-rule="evenodd" d="${body}${hole}" fill="${lo}" stroke="${M.ink}" stroke-width="${f1(w * 1.5)}" stroke-linejoin="round"/>`;
  // the band: outer lip, dark channel with beads, bright inner lip
  const ring = (a, b, col) => { const A = curve(Q(oval(a, 20))); out += `<path fill-rule="evenodd" d="${A}${b}" fill="${col}"/>`; };
  { ring(4.7, hole, dark); ring(2.2, hole, base); hiD += curve(Q(oval(1.75, 40).slice(20, 35)), false) + curve(Q(oval(4.4, 40).slice(22, 33)), false); }
  if (det) { let bd = "", bh = ""; for (const [x, y] of oval(3.45, 62)) { if (Math.abs(x) < 4.6) continue; const p = P(x, y), r = s * 0.62; bd += `M${pr(p[0] - r, p[1])}a${pr(r, r)} 0 1 0 ${pr(2 * r, 0)}a${pr(r, r)} 0 1 0 ${pr(-2 * r, 0)}z`; bh += `M${pr(p[0] - r * 0.4, p[1] - r * 0.35)}l.1 0`; } out += `<path d="${bd}" fill="${bead}" stroke-width="${f1(w * 0.4)}"/><path d="${bh}" stroke="${mix(bead, E.candle, 0.45)}" stroke-width="${f1(s * 0.4)}" stroke-linecap="round"/>`; }
  for (const sx of [1, -1]) {
    // crest: side leaf, big scroll, small scroll, the shoulder's long curl
    raise([[1.6, 40.2, 1], [2.2, 42], [3.5, 43.8], [4.7, 43.7], [4.4, 42.3], [3.6, 41], [3, 40, 1]].map(([x, y, c]) => [sx * x, y, c]));
    volute(7.2, 40.6, 2.1, -30, 1.05, 1, sx, 0.8); volute(10.8, 38, 1.15, -40, 0.9, 1, sx, 0.8);
    tubeR([[12.8, 35.6], [15, 36.3], [17.4, 36.4], [19.6, 35.6], [21.2, 34], [22, 31.9], [22.9, 29.9], [23.9, 28.9], [24.1, 28]].map(([x, y]) => [sx * x, y]), (u) => 0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.1)));
    if (det) { volute(18.2, 33.6, 1.35, 60, 1, -1, sx, 0.75); raise(put(BIRD, 7.6, 36.9, 0.95, 4, sx), mix(base, hi, 0.25), 0.8); raise(put(WING, 7.7, 36.9, 0.95, 2, sx), hi, 0.7); const e = P(sx * (7.6 - 2.15), 37.5); inkD += `M${pr(e[0], e[1])}l.1 0`; }
    // foot: scrolls and leaf twigs
    volute(20.4, -33.6, 1.9, 130, 1.05, 1, sx, 0.75); volute(5.9, -42.4, 1.05, 60, 0.9, -1, sx, 0.8); volute(10, -40.3, 0.9, 90, 0.9, -1, sx, 0.8);
    if (det) { const T = [[4.4, -39.2], [8, -38.6], [12, -37.4], [15.6, -35.8]]; hiD += curve(Q(T.map(([x, y]) => [sx * x, y - 0.3])), false); for (const [x, y, a, k] of [[5.4, -38.8, 58, 2.7], [6.6, -39, -34, 2.7], [9.0, -38.2, 60, 2.9], [10.4, -38.1, -24, 3.0], [12.8, -37, 66, 2.6], [14.6, -36.3, 24, 3.4]]) add(hi, curve(Q(put(LEAF, x, y, k, a, sx)))); }
  }
  raise([[0, 46.3], [1.4, 45], [1.5, 43], [1, 41, 1], [-1, 41, 1], [-1.5, 43], [-1.4, 45]]); hiD += curve(Q([[0, 44.9], [0.05, 43], [0, 41.6]]), false);
  for (const [y, k] of [[37.7, 7.4], [-39.6, 6.6]]) { raise(put(HEART, 0, y, k), hi, 0.84); const d = curve(Q(put(HEART, 0, y + 0.1, k * 0.5))); add(dark, d, 1); }
  for (const sx of [1, -1]) if (det) for (const [y, a] of [[24.6, 1], [-22.6, -1]]) add(bead, curve(Q(put(LEAF, 25, y, 1.6, 90 * a, sx))));
  return { pre, svg: `<g stroke="${M.ink}" stroke-width="${f1(w * 0.8)}" stroke-linejoin="round">${out}</g><path d="${hiD}" fill="none" stroke="${mix(hi, E.candle, 0.18)}" stroke-width="${f1(w * 0.6)}" stroke-linecap="round"/><path d="${inkD}" fill="none" stroke="${M.ink}" stroke-width="${f1(w * 0.8)}" stroke-linejoin="round" stroke-linecap="round"/>`, hole, w };
}
export function mirrorFront(view, m, o = {}) { const L = plane(view, m); if (!L.seen) return ""; const c = carve(L, o.detail ?? (L.s > 3.4 ? 1 : 0)); return c.pre + c.svg; }

export function mirrorBack(view, m) {
  const L = plane(view, m); if (!L.seen) return ""; const { P, s } = L, Q = (S, d = -3) => S.map(([x, y, c]) => [...P(x, y, d), c]), w = clamp(s * 0.42, 1.6, 6), id = LD.uid("mb"), d = curve(Q(OUTLINE)), wd = mix(M.mirrorWood, M.wall, 0.4), S4 = (x0, y0, x1, y1, e = -3) => "M" + [[x0, y0], [x1, y0 + 0.3], [x1, y1], [x0, y1 - 0.3]].map(([x, y]) => pr(...P(x, y, e))).join("L") + "z";
  let pl = "", gr = "", seam = ""; [-27.8, -17, -6.4, 5.2, 15.6, 28].forEach((x, i, A) => { if (i === A.length - 1) return; pl += `<path d="${S4(x, 48, A[i + 1], -48)}" fill="${mix(wd, M.table, 0.78)}" stroke="${mix(wd, M.table, 0.78)}" stroke-width="1"/>`; if (i) seam += curve([48, 20, -8, -48].map((y, j) => P(x + 0.25 * (hash(i * 7 + j) - 0.5), y, -3)), false);
    for (let j = 0; j < 5; j++) { const gx = x + (0.15 + 0.7 * hash(i * 5 + j)) * (A[i + 1] - x), y0 = 40 - 78 * hash(i * 9 + j * 3), l = 7 + 13 * hash(i + j * 11); gr += curve([0, 0.5, 1].map((u) => P(gx + 0.5 * Math.sin(u * 3 + j), y0 - l * u, -3)), false); } });
  const nail = (x, y) => { const p = P(x, y, -4.9), r = s * 0.95; return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="${mix(M.doorIron, M.plate, 0.3)}" stroke="${M.ink}" stroke-width="${f1(w * 0.8)}"/><circle cx="${f1(p[0] - r * 0.3)}" cy="${f1(p[1] - r * 0.3)}" r="${f1(r * 0.3)}" fill="${M.plate}"/>`; };
  const wire = curve([[-19.5, 18.5], [-12, 14.2], [0, 11.6], [11, 13.9], [19.5, 18.5]].map(([x, y]) => P(x, y, -5)), false), curl = [-1, 1].map((q) => curve([[19.5, 18.5], [21.4, 19.6], [21.2, 17.4], [18.6, 17.3], [18.4, 19.6], [20.6, 20]].map(([x, y]) => P(q * x, y, -5)), false)).join("");
  let side = ""; for (const e of [0, -1, -2]) side += `<path d="${curve(Q(OUTLINE, e))}" fill="${M.mirrorWoodS}" stroke="${M.ink}" stroke-width="${f1(w * (e === 0 ? 1.9 : 1.2))}" stroke-linejoin="round"/>`;
  // seen from behind it must read as the same frame: the carved outline in its own wood, and one oval board sunk into it, held by six little turn-clips (no cross bars: they made a barrel of it)
  const ov = curve(Q(oval(2.4, 28))), ovL = curve(Q(oval(3.6, 28))), clipAt = [[-20.6, 17, 10], [20.6, 17, -10], [-22.6, -4, 0], [22.6, -4, 0], [-18.5, -23, -28], [18.5, -23, 28]];
  const clips = clipAt.map(([x, y, a]) => { const c = Math.cos(a * R), z = Math.sin(a * R), T = [[-3, -0.9], [3, -0.9], [3.3, 0], [3, 0.9], [-3, 0.9], [-3.3, 0]].map(([u, v]) => [x + u * c - v * z, y + u * z + v * c]); return `<path d="${curve(Q(T, -4))}" fill="${M.gold}" stroke="${M.ink}" stroke-width="${f1(w * 0.8)}"/>`; }).join("");
  let chis = ""; for (let i = 0; i < 22; i++) { const a = (i / 22 * 360 + 6 * hash(i)) * R, x = Math.cos(a) * 27.2, y = Math.sin(a) * 38.5, q = 1.4 + hash(i * 3) * 1.6; chis += curve([P(x - Math.sin(a) * q, y + Math.cos(a) * q, -3), P(x * 1.02, y * 1.02, -3), P(x + Math.sin(a) * q, y - Math.cos(a) * q, -3)], false); }
  return side + `<path d="${d}" fill="${mix(M.mirrorCarve, M.table, 0.3)}" stroke="${M.ink}" stroke-width="${f1(w * 1.5)}" stroke-linejoin="round"/><path d="${chis}" fill="none" stroke="${M.mirrorWoodS}" stroke-width="${f1(w * 0.7)}" stroke-linecap="round" opacity=".8"/><path d="${curve(Q(put(HEART, 0, 40.2, 5.4)))}" fill="${M.mirrorWoodS}" stroke="${M.ink}" stroke-width="${f1(w * 0.8)}"/><path d="${ovL}" fill="${M.mirrorWoodS}" stroke="${M.ink}" stroke-width="${f1(w)}"/><clipPath id="${id}"><path d="${ov}"/></clipPath><g clip-path="url(#${id})">${pl}<path d="${gr}" fill="none" stroke="${M.mirrorWoodS}" stroke-width="${f1(w * 0.5)}" stroke-linecap="round" opacity=".7"/></g><path d="${ov}" fill="none" stroke="${M.ink}" stroke-width="${f1(w * 0.9)}"/>` + clips
    + `<path d="${wire}" transform="translate(0 ${f1(s * 0.7)})" fill="none" stroke="${M.ink}" stroke-width="${f1(w * 0.8)}" opacity=".5"/><path d="${wire}${curl}" fill="none" stroke="${M.ink}" stroke-width="${f1(w * 1.5)}" stroke-linecap="round"/><path d="${wire}${curl}" fill="none" stroke="${M.plate}" stroke-width="${f1(w * 0.6)}" stroke-linecap="round"/>` + nail(-19.5, 18.5) + nail(19.5, 18.5);
}
export function mirrorEdge(view, m, side = "L", v = 0.5) { const L = plane(view, m), n = SIDE.length - 1, q = side === "L" ? -1 : 1, at = (u) => { const Y = lerp(30, -30, u), S = [[25.4, 28.8], ...SIDE, [24.4, -30.5]]; let i = 0; while (i < S.length - 2 && S[i + 1][1] > Y) i++; const z = clamp((S[i][1] - Y) / (S[i][1] - S[i + 1][1])); return [q * lerp(S[i][0], S[i + 1][0], z), Y]; }, a = L.P(...at(v)), b = L.P(...at(Math.min(1, v + 0.03))), c = L.P(...at(Math.max(0, v - 0.03))); return { x: a[0], y: a[1], s: L.s, ang: Math.atan2(b[1] - c[1], b[0] - c[0]) / R }; }

const glareOf = (L, g) => { const X = lerp(-34, 40, clamp(g)), Q = (S) => S.map(([x, y, c]) => [...L.P(X + x + y * 0.62, y), c]), a = Q([[-4.6, -36, 1], [-4.2, 0], [-4.8, 36, 1], [2.6, 36, 1], [2, 4], [2.8, -36, 1]]), b = Q([[6, -36, 1], [6.4, 2], [5.8, 36, 1], [8.2, 36, 1], [8, -4], [8.6, -36, 1]]); return `<path d="${curve(a)}${curve(b)}" fill="${mix(E.frost, "#ffffff", 0.4)}" opacity=".13"/>`; };
function rimFrost(L, fr) {      // ferns from the oval: heavy below, two fans in the upper corners (key-I7b)
  const o = typeof fr === "number" ? { grow: fr } : fr; if (!(o.grow > 0.005)) return ""; const A = o.amt ?? 1, w = L.s * DW.MIRROR.pw, pts = [], add = (a, h, lean, dl) => { const c = Math.cos(a * R), s = Math.sin(a * R), x = Math.sign(c) * Math.abs(c) ** (2 / EXP) * PW, y = Math.sign(s) * Math.abs(s) ** (2 / EXP) * PH, p = L.P(x, y), q = L.P(x * 0.8, y * 0.8); pts.push({ x: p[0], y: p[1], ang: Math.atan2(q[1] - p[1], q[0] - p[0]) / R + lean, h: h * w * A * (a > 0 && a < 90 ? o.right ?? 1 : 1), delay: dl }); };
  for (const [a, h, l, d] of [[-14, 0.2, 40, 0.3], [-30, 0.3, 20, 0.15], [-44, 0.38, 8, 0], [-58, 0.32, 24, 0.1], [-74, 0.2, 10, 0.25], [-97, 0.16, 0, 0.4], [-112, 0.24, -14, 0.2], [-128, 0.34, -18, 0.05], [-146, 0.28, -14, 0.15], [-164, 0.18, -36, 0.3], [30, 0.17, -20, 0.35], [44, 0.27, -12, 0.12], [58, 0.24, 14, 0.2], [74, 0.14, 24, 0.4], [106, 0.14, -26, 0.4], [122, 0.24, -12, 0.2], [136, 0.28, 12, 0.1], [152, 0.18, 22, 0.35]]) add(a, h, l, d);
  return FR.frost(pts, o.grow, { seed: o.seed ?? 5, full: 0.42, lay: 0, lod: 1 });
}
export function dgMirror(view, m0, o = {}) {
  const L = plane(view, m0); if (!L.seen) return ""; if (L.face <= 0.02) return mirrorBack(view, m0); const C = carve(L, o.detail ?? (L.s > 3.4 ? 1 : 0)), id = LD.uid("mi"), b = paneBox(view, m0), pad = 6, rect = (f, x = "") => `<rect x="${f1(b.l - pad)}" y="${f1(b.t - pad)}" width="${f1(b.w + 2 * pad)}" height="${f1(b.h + 2 * pad)}" fill="${f}"${x}/>`, tr = o.tremble ?? [0, 0], pan = o.pan ?? [0, 0]; let g = rect(M.sky1);
  if (o.inside) { const V = DW.reflect(L.v, L.m, o.zoom ?? 1); g += `<g transform="${tr[0] || tr[1] || pan[0] || pan[1] ? `translate(${pr(tr[0] + pan[0], tr[1] + pan[1])})` : ""}${V.transform}">${o.inside(V.view, V.near)}</g>`; }
  if (o.dim) g += rect(E.vig, ` opacity="${f1(o.dim * 10) / 10}"`); g += rect(M.glass, ` opacity="${Math.round((o.tint ?? 0.14) * 100) / 100}"`);
  const shift = (x) => (tr[0] || tr[1] ? `<g transform="translate(${pr(tr[0], tr[1])})">${x}</g>` : x); if (o.over) g += shift(o.over); if (o.frost) g += rimFrost(L, o.frost); if (o.top) g += shift(o.top); if (o.glare !== null) g += glareOf(L, o.glare ?? 0.3);
  // bevel: the frame's shadow on the glass (upper left), a light cut edge (lower right)
  const w = C.w, Q = (a, i, j) => curve(oval(a, 40).slice(i, j).map(([x, y]) => L.P(x, y)), false);
  g += `<path d="${curve(oval(0, 28).map(([x, y]) => L.P(x, y)))}${curve(oval(0, 28).map(([x, y]) => L.P(x * 0.985 + 0.75, y * 0.985 - 0.9)))}" fill-rule="evenodd" fill="${E.vig}" opacity=".5"/><path d="${Q(-1.1, 3, 13)}" fill="none" stroke="${E.frost}" stroke-width="${f1(w * 0.7)}" stroke-linecap="round" opacity=".55"/><path d="${Q(-1.1, 24, 30)}" fill="none" stroke="${E.frost}" stroke-width="${f1(w * 0.5)}" stroke-linecap="round" opacity=".35"/>`;
  return C.pre + `<clipPath id="${id}"><path d="${C.hole}"/></clipPath><g clip-path="url(#${id})">${g}</g>` + C.svg + `<path d="${C.hole}" fill="none" stroke="${M.ink}" stroke-width="${f1(w * 1.3)}"/>`;
}
export const GLASS28 = { zoom: 0.55, pan: [168, -300], big: 0.84, frost: { grow: 1, right: 0.62 } };
export const GLASS15 = { zoom: 0.56, pan: [14, 0] };
export function inGlass(view, m0, who, zoom = 1, pan = [0, 0]) { const V = DW.reflect(vw(view), poseOf(m0), zoom), p = DW.place(V.view, who); return { ...p, sx: 1080 - p.x + pan[0], sy: p.y + pan[1] }; }

export function mirrorSpin(u, o = {}) {
  const A = poseOf(o.from ?? "wall"), B = poseOf(o.to ?? 15), key = (K) => { let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; return lerp(K[i][1], K[i + 1][1], ease((u - K[i][0]) / (K[i + 1][0] - K[i][0]))); }; u = clamp(u);
  const go = key([[0, 0], [0.14, 0.035], [0.78, 1.0], [1, 1]]), dy = B.yaw - A.yaw, yaw = A.yaw + key([[0, 0], [0.14, -5], [0.4, -44], [0.8, dy + 7], [0.9, dy - 2], [1, dy]]), lift = key([[0, 0], [0.09, 6], [0.2, 3], [0.55, 9], [0.8, -2.5], [0.92, 0.6], [1, 0]]), tilt = key([[0, 0], [0.09, 9], [0.45, -6], [0.8, 3], [0.92, -1], [1, 0]]);
  const e = 0.004, sp = u < 0.14 || u > 0.9 ? 0 : Math.sin(Math.PI * (u - 0.14) / 0.76);
  return { m: { at: [lerp(A.at[0], B.at[0], go) + 26 * Math.sin(Math.PI * go), lerp(A.at[1], B.at[1], go), lerp(A.at[2], B.at[2], go) + lift], yaw: u >= 1 ? B.yaw : yaw, tilt: (B.tilt || 0) * go + tilt }, glare: lerp(1, 0.3, ease((u - 0.42) / 0.5)), fast: sp };
}

// ---- Klara behind the glass
export function blows(t, t0 = 0) {
  const f = (t - t0) * 30; if (f < 0 || f >= 34) return { press: 1, back: 0, hit: 0, shake: [0, 0], n: f < 0 ? 0 : 3 }; const n = Math.min(2, Math.floor(f / 9)), q = f - n * 9, back = q < 9 ? (q < 5 ? ease(q / 5) : 1 - Math.pow(clamp((q - 5) / 2.2), 2)) : 0, b = q > 9 ? 0 : Math.max(0, back);
  let sx = 0, sy = 0, hit = 0; for (let i = 0; i < 3; i++) { const a = f - (i * 9 + 7.2); if (a >= 0 && a < 9) { const d = Math.exp(-a / 2.4); sx += 2 * d * Math.cos(a * 2.6); sy += 1.1 * d * Math.sin(a * 2.6 + 0.6); hit = Math.max(hit, d); } }
  return { press: 1 - b, back: b, hit, shake: [clamp(sx, -2, 2), clamp(sy, -2, 2)], n: n + (q >= 7.2 ? 1 : 0) };
}
export function behindGlass(view, m, o = {}) {
  const b = paneBox(view, m), t = o.t ?? 0, B = blows(t, o.t0 ?? Infinity), k = b.w * 0.54 * (o.big ?? 1), P = { x: b.x, y: b.t + b.h * 0.42, k, palmL: [b.x - b.w * 0.3, b.t + b.h * 0.675], palmR: [b.x + b.w * 0.3, b.t + b.h * 0.66], blow: B, press: B.press, clip: b }, r = o.person ? o.person(P) : "", q = typeof r === "string" ? { under: r, hands: "" } : r, cl = o.close ?? 1, sz = k * 0.62;
  const ring = [["palmL", "R", -7], ["palmR", "L", 7]].map(([n, side, ang], i) => FR.frostClose({ x: P[n][0], y: P[n][1], k: sz, side, ang }, null, cl, { seed: 3 + i * 4, size: 0.95, tips: 0.5 }));
  return dgMirror(view, m, { ...o, person: null, dim: o.dim ?? 0.25, tint: o.tint ?? 0.1, glare: o.glare === undefined ? 0.78 : o.glare, frost: o.frost ?? 1, tremble: B.shake, over: q.under, top: ring.map((c) => c.back).join("") + q.hands + ring.map((c) => c.front).join("") });
}

// ---- the split pane
const wrapV = (v) => Math.abs(v.C[0]) < 1 && Math.abs(Math.abs(v.yaw) - 90) < 3;
// what makes the edge-on pane a WINDOW (Jonny, 22 Dec 2026: "is there supposed to be a mirror?"): the open shutter outside, the curtain inside, and the sill the glass stands on, snow on its outer half, wood on its inner half. Behind both girls. pane: { house: false } leaves it out.
const pg = (L) => "M" + L.map((q) => pr(q[0], q[1])).join("L") + "Z";
function windowEnd(c, x, li) {
  const W = DW.PLAN.WINDOW, P = (a, b, h) => { const p = c.project([a, b, h]); return [p.x, p.y]; }, ln = `stroke="${M.ink}" stroke-width="4" stroke-linejoin="round"`, sq = (L, f) => `<path d="${pg(L)}" fill="${f}" ${ln}/>`, near = Math.min(W.y1, c.C ? c.C[1] - 30 : W.y1); let s = "";
  // the shutter: hinged at the far post, swung half open
  const S = (u, v) => P(-3 - 30 * u, W.y0 - 30 * u, lerp(W.h0 - 1, W.h1 + 1, v)), teal = M.shutter ?? "#2f7f78", tealS = M.shutterS ?? mix(teal, M.ink, 0.35), qd = (a, b, d, e) => [S(a, d), S(b, d), S(b, e), S(a, e)];
  s += sq(qd(0, 1, 0, 1), teal) + [0.25, 0.5, 0.75].map((u) => `<path d="M${pr(...S(u, 0.02))}L${pr(...S(u, 0.98))}" stroke="${tealS}" stroke-width="3"/>`).join("") + sq(qd(-0.02, 1.02, 0.1, 0.18), tealS) + sq(qd(-0.02, 1.02, 0.82, 0.9), tealS);
  const ht = [[0, -0.09], [0.2, 0.02], [0.24, 0.07], [0.13, 0.1], [0, 0.065], [-0.13, 0.1], [-0.24, 0.07], [-0.2, 0.02]].map(([a, b]) => S(0.5 + a, 0.6 + b)); s += `<path d="${LD.smoothPath(ht, true, 0.8)}" fill="${mix(M.ink, M.snowD, 0.25)}" ${ln}/>`;
  // the sill
  const k = (d) => [P(d, W.y0, W.h0), P(d, near, W.h0)], [i0, i1] = k(12), [o0, o1] = k(-11), [m0, m1] = k(0), th = (q, h) => [q[0], q[1] + h];
  s += sq([m0, i0, i1, m1], mix(M.frame, "#f3b56a", 0.12 + 0.2 * li)) + sq([i0, i1, th(i1, 90), th(i0, 34)], M.frameS);
  s += `<path d="M${pr(...m0)}L${pr(o0[0] + 14, o0[1])}Q${pr(o0[0] - 12, o0[1] + 8)} ${pr(lerp(o0[0], o1[0], 0.2) - 6, lerp(o0[1], o1[1], 0.2))}T${pr(lerp(o0[0], o1[0], 0.5) + 8, lerp(o0[1], o1[1], 0.5))}T${pr(...o1)}L${pr(...m1)}Z" fill="${M.snow}" ${ln}/><path d="M${pr(lerp(m0[0], o0[0], 0.35), m0[1] + 6)}L${pr(lerp(m1[0], o1[0], 0.35), m1[1])}L${pr(...m1)}L${pr(...m0)}Z" fill="${M.snowS ?? M.snowD}" opacity=".55"/>`;
  // the curtain, tied back to the far post
  const C = (u, v) => P(2 + 15 * u, W.y0 + 6, lerp(W.h1, W.h0 + 8, v)), cu = [C(0, -0.02), C(1.05, -0.02), C(0.98, 0.25), C(0.72, 0.5), C(0.34, 0.66), C(0.46, 0.82), C(0.5, 0.99), C(0, 1)], cl = mix("#f0e2c4", M.frame, 0.18), cS = mix(cl, M.ink, 0.22);
  s += `<path d="${LD.smoothPath(cu, true, 0.45)}" fill="${cl}" ${ln}/>` + [[0.25, 0.1], [0.5, 0.18], [0.78, 0.26]].map(([a, b]) => `<path d="M${pr(...C(a, 0))}Q${pr(...C(a, 0.42))} ${pr(...C(b, 0.65))}" fill="none" stroke="${cS}" stroke-width="4" stroke-linecap="round"/>`).join("") + `<path d="M${pr(...C(0, 0.64))}L${pr(...C(0.4, 0.63))}L${pr(...C(0.42, 0.685))}L${pr(...C(0, 0.695))}Z" fill="${M.red ?? "#b23a34"}" ${ln}/>`;
  return s;
}
// the cross bar of the window, half way up, running toward us
function crossBar(c, x, li) { const W = DW.PLAN.WINDOW, z = (W.h0 + W.h1) / 2, near = W.y1, P = (a, b, h) => { const p = c.project([a, b, h]); return [p.x, p.y]; }, q = (a, b, f) => `<path d="${pg([P(a, W.y0, z), P(b, W.y0, z), P(b, near, z), P(a, near, z)])}" fill="${f}" stroke="${M.ink}" stroke-width="4" stroke-linejoin="round"/>`, e = [P(-1.7, near, z), P(1.7, near, z), P(1.7, near, z - 3.4), P(-1.7, near, z - 3.4)];
  return q(-1.7, 0, mix(M.frameS, M.snowD, 0.35)) + q(0, 1.7, mix(M.frame, "#f3b56a", 0.1 + 0.2 * li)) + `<path d="${pg(e)}" fill="${M.frameS}" stroke="${M.ink}" stroke-width="4" stroke-linejoin="round"/>`; }
export function dgPane(view, t = 0, o = {}) {
  const v = vw(view), c = DW.camera(v), Wn = DW.PLAN.WINDOW, g = o.frost ?? 1;
  if (!wrapV(v)) { const P = c.poly([[0, Wn.y0, Wn.h1], [0, Wn.y1, Wn.h1], [0, Wn.y1, Wn.h0], [0, Wn.y0, Wn.h0]]); return P.length < 3 ? "" : FR.frostCorners(P, g, { reach: 0.3, lay: 0, n: 3, ...(o.corner ?? {}) }); }
  const x = v.cx, w = o.w ?? 10, lv = LD.level(), li = o.light ?? lerp(+lv[0] || 0.6, +lv[1] || 0.6, lv[2]) / 4, parts = o.parts ?? "all", d = Math.max(20, c.depth([0, 143, 100])), s = v.F / d, yb = Math.min(H, c.project([0, 143, Wn.h0]).y), yn = Math.min(H + 10, c.project([0, Math.min(Wn.y1, v.C[1] - 16), Wn.h0]).y), hb = clamp(1.25 * s, 12, 26); let out = "";
  if (parts !== "glass" && (o.bar ?? true)) {      // the one thin bar behind the glass, seen end on: blue on the snow side, warm on the room side
    const e = (sd, k) => LD.smoothPath([[x, -10], [x + sd * hb * k, -10], [x + sd * hb * k * 0.96, yb * 0.33], [x + sd * hb * k * 1.03, yb * 0.7], [x + sd * hb * k, yb], [x, yb]], true, 0.12), cold = mix(M.frameS, M.snowD, 0.45), warm = mix(M.frameS, M.frame, 0.35 + 0.65 * li);
    out += `<path d="${e(-1, 1.15)}" fill="${cold}"/><path d="${e(1, 1)}" fill="${warm}"/><path d="M${pr(x + hb * 0.62, 0)}Q${pr(x + hb * 0.55, yb * 0.5)} ${pr(x + hb * 0.66, yb)}" fill="none" stroke="${M.frameL}" stroke-width="2" opacity=".6"/><path d="M${pr(x - hb * 0.7, 0)}Q${pr(x - hb * 0.62, yb * 0.5)} ${pr(x - hb * 0.72, yb)}" fill="none" stroke="${M.snowD}" stroke-width="3"/><path d="M${pr(x - hb * 1.15, -10)}L${pr(x - hb * 1.15, yb)}H${f1(x + hb)}V-10" fill="none" stroke="${M.ink}" stroke-width="4" stroke-linejoin="round"/>`;
  }
  if (parts !== "glass" && o.house !== false) out = windowEnd(c, x, li) + out + crossBar(c, x, li);
  if (parts === "bar") return out;
  out += FR.frostEdge(x, -30, Math.min(H + 30, yn + 30), { grow: g, h: o.h ?? 170, left: 1, right: 0.42, warm: 0.3 * li + 0.08, clear: o.clear, melt: o.melt && { side: "right", ...o.melt }, seed: o.seed ?? 4, lay: 0 });
  // the glass itself: a bright line that is never quite even; its room edge takes the candle light, one glint drifts along it
  const N = 9, L = [], Q = [], Z = [], y1 = Math.min(H + 10, yn); for (let i = 0; i <= N; i++) { const y = lerp(-10, y1, i / N), a = w / 2 * (0.86 + 0.28 * hash(i * 3.1)); L.push([x - a, y]); Q.push([x + a, y]); Z.push([x + a * 0.25, y]); }
  const gy = ((t * 38) % 1500) + 150, body = LD.smoothPath([...L, ...[...Q].reverse()], true, 0.5);
  out += `<path d="${body}" fill="${mix(E.frostS, E.frost, 0.6)}" stroke="${mix(M.snowD, M.ink, 0.45)}" stroke-width="2"/><path d="${LD.smoothPath([...Z, ...[...Q].reverse()], true, 0.5)}" fill="${mix(E.frost, E.candle, 0.25 + 0.6 * li)}"/><path d="M${pr(x - w * 0.18, gy)}q${pr(1, 60)} 0 130" fill="none" stroke="#ffffff" stroke-width="${f1(w * 0.32)}" stroke-linecap="round" opacity=".85"/>`;
  if (o.melt && o.melt.u > 0.3) { const q = o.melt, a = ease((q.u - 0.3) / 0.7); for (const [dy, l, z] of [[0.18, 0.75, 1], [-0.1, 0.4, 0.7]]) { const Y = q.y + q.h * (dy + l * a), rr = w * 0.62 * z; out += `<path d="M${pr(x + w * 0.5, q.y + q.h * dy)}V${f1(Y)}" stroke="${mix(E.frost, E.candle, 0.5)}" stroke-width="${f1(rr * 0.5)}" stroke-linecap="round"/><path d="M${pr(x + w * 0.5 - rr * 0.2, Y - rr * 1.8)}q${pr(rr * 1.5, rr * 1.4)} ${pr(rr * 1.1, rr * 2.2)}t${pr(-rr * 1.3, rr * 0.4)}z" fill="${mix(E.frost, E.candle, 0.3)}" stroke="${M.ink}" stroke-width="2"/>`; } }      // two drops run down the room side
  if (y1 < H) out += `<path d="M${pr(x - 60, y1)}H${f1(x + 60)}V${f1(y1 + 24)}H${f1(x - 60)}Z" fill="${M.frame}" stroke="${M.ink}" stroke-width="4"/>`;
  return out;
}
export const emberLit = (colours, amt = 0.24) => Object.fromEntries(Object.entries(colours).map(([k, v]) => [k, typeof v === "string" && v[0] === "#" ? mix(mix(v, E.ember, amt), E.vig, 0.1) : v]));
export function swapLight(p, u) {
  const w = p.w ?? 420, h = p.h ?? 900, y0 = p.y - h / 2, a = ease(u / 0.72), b = ease((u - 0.28) / 0.72), lead = p.x - w * a, trail = p.x + w * (1 - b), wob = 26 * Math.sin(Math.PI * clamp(u)), edge = (X, sd) => Array.from({ length: 8 }, (_, i) => [X + (i % 2 ? 1 : -1) * wob * (0.5 + 0.6 * hash(sd + i)) - (i - 3.5) * wob * 0.35, y0 + h * i / 7]);
  const done = u >= 0.999, L = u <= 0.001 ? [[p.x, y0], [p.x, y0 + h]] : edge(lead, 3), T = done ? [[p.x, y0], [p.x, y0 + h]] : edge(trail, 9), far = 4000, line = (Q) => Q.map((q) => pr(q[0], q[1])).join("L"), LL = [[L[0][0], -far], ...L, [L[L.length - 1][0], far]], TT = [[T[0][0], -far], ...T, [T[T.length - 1][0], far]];
  // the warm part lies between the two fronts; before the start the right side is warm to its far end, after the end the left side is
  const open = (Q, x) => [[x, -far], ...Q, [x, far]], right = u < 0.28 ? [[far, far], [far, -far]] : [...TT].reverse(), left = u > 0.72 ? [[-far, -far], [-far, far]] : LL, d = "M" + line([...left, ...right]) + "Z";
  return { lead: u > 0.72 ? -far : lead, trail: u < 0.28 ? far : trail, whereL: 1 - a, whereR: b, d,
    cut: (cold, warm) => { const id = LD.uid("sw"); return `<clipPath id="${id}"><path d="${d}"/></clipPath>${cold}<g clip-path="url(#${id})">${warm}</g>`; },
    rim: [[L, a], [T, b]].map(([Q, q]) => { const o = Math.sin(Math.PI * q); return o > 0.02 ? `<path d="${LD.smoothPath(Q, false, 0.9)}" fill="none" stroke="${E.candle}" stroke-width="7" stroke-linecap="round" opacity="${f1(0.7 * o)}"/>` : ""; }).join("") };
}
