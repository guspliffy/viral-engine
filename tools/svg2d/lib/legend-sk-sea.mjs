// The Selkie's skin (Orkney, about 1890): THE BAY BY NIGHT, eight views + the seals in the door. W2 (Opus), 22 Dec 2026. Look: legend-sk-look.mjs (SK), places: legend-sk-plan.mjs (SP), seals: folklore/cast/sk-seals.mjs.
// ============================== USAGE ==============================
//   import * as SEA from "./legend-sk-sea.mjs";      per frame: SK.resetIds(); SK.mood(...) FIRST ("bay" for RING, DEEP, OVER, SURF, WIN and GLASS inside a "moon"/"hearth" room are fine too; "under" for MOON).
//   const S = SEA.sea("RING", t, { room: u });       one <svg viewBox="0 0 1080 1920">: SK.defs() + S.back + S.water + [people, the skin] + S.front + `<g style="mix-blend-mode:screen">${S.light}</g>` + grade + vignette + grain
//   SEA.draw(view, t, o) = back + water + (o.people ?? "") + front + light in that order.       Pure function of (view, t, numbers); t in seconds (board or shot time, but the same clock within a shot).
// -> { back, water, front, light, at, wl(x) }    back = sky, moon, land.  water = the moving surface AND the seals in it.  front = what covers people (near water, foam, stones).  wl(x) = the moving water line.  at = { moon { x, y, r }, horizon, heads: [sealHead().at ...] ... }
// VIEWS
//   RING  (27)      key-I8. o.room 0..1 the two at the gap move aside (54 px each); o.look [lx, ly] added to their eyes; o.sink 0..1 all sink to the eyes (default 0). at.gap = [x, y] the middle of the free place.
//   WIN   (9a, 9b)  o.rect { x0, x1, y0, y1 } = the opening (default SP.VIEWS.WINDOW.window; 9a: rect: SP.VIEWS.DOORWIN.window, small by itself); o.clip = your own path d instead of the rect. o.turn 0..1 (or [7 numbers]) all heads from the left (the door) to US, their eyes arrive first:
//                   turn = clamp((t - cues.headsTurn) / (5 / 30)). Everything lies in back + water, already clipped; draw the window bars over it (an upright bar at x 540 cuts the front face: SP puts it there; a bar at y ~900 is free).
//   GLASS (14a)     The faces look through y 700-900: no cross bar there (one upright bar at x 405 / 700 is fine). o.rect as WIN (default SP.VIEWS.GLASS.window); o.cry 0..1 the right one's mouth; o.press 0..1 (1); o.look. Heads on SP.VIEWS.GLASS.seals. front = the wet pane (clipped): draw it before the window frame.
//   SURF  (21b)     o.u 0..1 the long back shoots into the breaker (0 = whole on the sand, ~0.75 = gone, 1 = foam closed); o.body = your own svg instead of my back (it is cut at the wave); o.body false = none.
//   DEEP  (28, 29)  o.waterY y of the near water (default SP.VIEWS.DEEP.waterY[0] = 1560; 28: lerp to 1330; 29: 1300); o.rise px = lifts it further; o.bodies [[x, half width] ...] people standing in it, rings round them (default the two of DEEP); o.heads [[x, y, k, seed] ...] | 0 .. 5
//                   (default five); o.close 0..1 they come nearer. People go between water and front; front = near water, see-through at its edge, dark below.
//   OVER  (29 end)  o.u 0..1 the wave line climbs over the lens; everything is in front: put it over people. u 1 = all green-dark. Works in any mood.
//   MOON  (30)      o.n 0..11 bodies (11; 10.4 = the eleventh is swimming in), o.long 0..1 the way of the last, long one across the moon (0 = not there), o.light 1..0. Mood "under".
//   doorSeals(u, t, o) (21a) -> { back, front, at }   two dark wet bodies push in through ROOM's broken door, u 0..1 (0 = outside, 0.35 = the heads are in, 1 = in the room up to the hips). back is cut by the door hole, draw it over the night in the door; o.look, o.k 200.
//   HEADS = who sits where (seed = sealHead's face): RING_HEADS, WIN_HEADS, GLASS_HEADS, DEEP_HEADS.     nightSky(hy, o), moonDisc(x, y, r), surface(hy, yb, t, o), nearWater(y, t, o) = the parts, for a view of your own.
// Weight (KB): RING 340, WIN 183 (small 150), GLASS 89, SURF 80, DEEP 158, OVER 11, MOON 75, doorSeals 60; the caller's grain adds ~85.   Proof: legend-sk-sea-proof.mjs seals | views | key | strip.
import * as SK from "./legend-sk-look.mjs";
import * as SP from "./legend-sk-plan.mjs";
import { sealHead, ripples, curve, brush } from "./folklore/cast/sk-seals.mjs";
const { M, E, lerp, hash, mix, W, H } = SK;
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), RAD = Math.PI / 180, TAU = Math.PI * 2, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, jit = (s, a = 1) => (hash(s) * 2 - 1) * a, r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100;
const P = (d, f, op = 1, ex = "") => (d && op > 0.01 ? `<path d="${d}" fill="${f}"${op < 1 ? ` opacity="${r2(op)}"` : ""}${ex}/>` : "");
const S_ = (d, c, w, op = 1) => (d && op > 0.01 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${r2(op)}"` : ""}/>` : "");
const wav = (x, y, L, w, a = 0) => `M${r1(x - L / 2)} ${r1(y)}c${r1(L * 0.33)} ${r1(-a - w * 0.5)} ${r1(L * 0.66)} ${r1(a - w * 0.5)} ${r1(L)} 0c${r1(-L * 0.34)} ${r1(a + w)} ${r1(-L * 0.67)} ${r1(-a + w)} ${r1(-L)} 0z`;
const rectD = (r) => `M${r.x0} ${r.y0}H${r.x1}V${r.y1}H${r.x0}Z`, clipG = (d, body) => { const id = SK.uid("wc"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`; };
const blob = (x, y, r, seed, amp = 0.05, n = 14, q = 1) => curve(Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return [x + Math.cos(a) * r * (1 + jit(seed + i, amp)), y + Math.sin(a) * r * q * (1 + jit(seed + i * 3.3, amp))]; }));
// the colours of "under", whatever the mood is now
const UN = (() => { const [a, b, u] = SK.level(); SK.mood("under"); const c = { ...M }; SK.mood(a, b, u); return c; })();

const MD = () => mix(M.moonDisc, E.white, 0.72), GL = () => mix(M.glitter, E.white, 0.55);
// ---------------------------------------------------------------- sky, moon, land
export function moonDisc(x, y, r, o = {}) {
  const c = MD(), d = blob(x, y, r, 5, 0.014, 18), sea = [[-0.34, -0.3, 0.34, 0.26], [0.2, -0.42, 0.22, 0.16], [0.36, 0.02, 0.26, 0.3], [-0.12, 0.2, 0.2, 0.14], [-0.5, 0.18, 0.14, 0.2], [0.12, 0.55, 0.3, 0.14]].map(([a, b, p, q], j) => curve(Array.from({ length: 9 }, (_, i) => { const an = (i / 9) * TAU, k = 1 + jit(70 + j * 13 + i, 0.24); return [x + r * (a + Math.cos(an) * p * k), y + r * (b + Math.sin(an) * q * k)]; }))).join("");
  const halo = o.halo === false ? "" : [[1.62, 0.06], [1.36, 0.08], [1.15, 0.13]].map(([k, a], j) => P(blob(x, y, r * k, 40 + j * 9, 0.03, 16), mix(M.sky2, c, 0.35 + j * 0.12), a * 1.6)).join("");
  return halo + P(d, c) + clipG(d, P(sea, mix(c, M.sky2, 0.27), 0.85) + P(curve([[x + r * 0.55, y - r * 1.1], [x + r * 1.2, y - r * 0.6], [x + r * 1.2, y + r * 0.9], [x - r * 0.3, y + r * 1.2], [x - r * 0.75, y + r * 0.8], [x + r * 0.1, y + r * 0.84], [x + r * 0.72, y + r * 0.35], [x + r * 0.86, y - r * 0.3]]), mix(c, M.sky2, 0.17), 0.8)) + (r > 60 ? S_(d, mix(c, E.white, 0.6), r * 0.022, 0.8) : "");
}
export function nightSky(hy, t = 0, o = {}) {
  const y0 = o.y0 ?? -60, h = hy - y0, cut = (u, amp, sd) => { const y = y0 + h * u, a = [[-80, y]]; for (let i = 0; i <= 7; i++) a.push([-60 + i * 172, y + jit(sd + i, amp)]); return curve(a, false) + `V${hy + 12}H-80Z`; };
  let s = `<rect x="-80" y="${y0}" width="1240" height="${r1(h + 14)}" fill="${M.sky0}"/>` + P(cut(0.26, 16, 11), mix(M.sky0, M.sky1, 0.55)) + P(cut(0.48, 14, 21), M.sky1) + P(cut(0.68, 12, 31), mix(M.sky1, M.sky2, 0.5)) + P(cut(0.85, 9, 41), M.sky2) + P(cut(0.95, 5, 51), mix(M.sky2, M.sealL, 0.22));
  const T = ["", ""]; for (let i = 0; i < (o.stars ?? 34); i++) { const x = hash(300 + i) * 1080, y = y0 + 70 + h * 0.7 * Math.pow(hash(340 + i), 1.3), m = o.moon; if (m && Math.hypot(x - m.x, y - m.y) < m.r * 1.5) continue; const r = (1.6 + 2.6 * hash(380 + i)) * (0.75 + 0.35 * Math.sin(t * (1.4 + hash(i)) + i)); T[i % 3 ? 0 : 1] += `M${r1(x)} ${r1(y - r)}l${r1(r * 0.7)} ${r1(r)} ${r1(-r * 0.7)} ${r1(r)} ${r1(-r * 0.7)} ${r1(-r)}z`; }
  s += P(T[0], M.star, 0.55) + P(T[1], M.star, 0.95);
  if (o.moon) s += moonDisc(o.moon.x, o.moon.y, o.moon.r);
  for (let i = 0; i < (o.clouds ?? 3); i++) { const y = y0 + h * (0.6 + 0.13 * i), x = ((hash(500 + i) * 1300 + t * (3 + i * 1.5)) % 1500) - 200; s += P(brush([[x - 260, y + 5], [x - 90, y - 6], [x + 110, y + 4], [x + 300, y - 3]], 15 + 7 * hash(510 + i), 0.05, 0.05, 0.4 + 0.2 * i), mix(M.sky0, M.sky1, 0.5), 0.8); }
  return s;
}
// a rock mass: outline, facets, a moonlit top edge
function rock(pts, facets, seed = 1, w = 5) { const d = curve(pts, true, 0.22); return P(d, M.cliff) + clipG(d, facets.map((f, i) => P(curve(f, true, 0.15), i % 2 ? M.cliffD : mix(M.cliff, M.hill, 0.75), 0.95)).join("")) + S_(d, M.ink, w); }
const lit = (p, w, op = 0.8) => P(brush(p, w, 0.1, 0.1), mix(M.hill, M.waterL, 0.62), op);
function cottage(x, y, k = 1) {   // x, y = the ground at its middle; about 96 px wide
  const p = (a) => curve(a.map(([u, v]) => [x + u * k, y + v * k]), true, 0.06), roof = p([[-50, -34], [-34, -64], [34, -66], [50, -35], [0, -31]]);
  return P(p([[-44, 4], [-43, -36], [44, -36], [45, 4]]), mix(M.cliff, M.hill, 0.8)) + P(p([[14, 4], [15, -36], [44, -36], [45, 4]]), M.cliffD) + P(roof, M.cliffD) + S_(roof, M.ink, 3 * k) + S_(p([[-44, 4], [-43, -36], [44, -36], [45, 4]]), M.ink, 3 * k) + P(p([[-37, -61], [-37, -82], [-22, -82], [-22, -62]]) + p([[22, -63], [22, -83], [37, -82], [37, -62]]), M.cliffD, 1, ` stroke="${M.ink}" stroke-width="${r1(2.6 * k)}"`)
    + P(p([[-25, -28], [-25, -13], [-11, -13], [-11, -28]]), M.ink) + P(p([[2, -27], [2, 3], [13, 3], [13, -27]]), M.ink) + lit([[x - 40 * k, y - 60 * k], [x - 5 * k, y - 67 * k], [x + 32 * k, y - 67 * k]], 5 * k, 0.95) + S_(`M${r1(x - 18 * k)} ${r1(y - 28 * k)}v${r1(15 * k)}M${r1(x - 25 * k)} ${r1(y - 21 * k)}h${r1(14 * k)}`, mix(M.hill, M.waterL, 0.3), 1.6 * k);
}
function land(hy, k = 1) {   // both headlands of the bay, the one cottage right
  const L = (a) => a.map(([x, y]) => [x, hy + y * k]);
  let s = P(curve(L([[-80, -52], [60, -66], [250, -50], [370, -44], [470, -20], [548, -2], [560, 6], [-80, 8]]), true, 0.3), M.hill);
  s += rock(L([[-90, -150], [40, -152], [130, -138], [196, -118], [240, -92], [252, -40], [300, 18], [312, 50], [160, 72], [20, 78], [-90, 80]]), [L([[-90, -110], [60, -118], [80, -20], [40, 80], [-90, 90]]), L([[60, -118], [130, -100], [150, 0], [120, 80], [40, 80], [84, -20]]), L([[160, -100], [236, -86], [250, -36], [300, 20], [200, 60], [176, -10]]), L([[196, -80], [214, -40], [222, 50], [170, 74], [184, 0]])], 3);
  s += lit(L([[-60, -143], [50, -144], [134, -129], [196, -108], [234, -84]]), 9) + lit(L([[78, -96], [92, -40], [70, 30]]), 5, 0.5) + lit(L([[182, -76], [198, -30], [190, 26]]), 4, 0.5);
  s += rock(L([[590, 22], [700, -2], [800, -14], [900, -20], [1000, -58], [1160, -72], [1160, 90], [980, 92], [890, 52], [800, 30], [690, 34]]), [L([[740, 8], [900, -2], [1000, -30], [1160, -40], [1160, 10], [960, 18], [820, 22]]), L([[900, 52], [980, 10], [1050, 20], [1020, 90], [960, 96]]), L([[1050, 0], [1110, -8], [1160, 40], [1160, 96], [1060, 96]])], 5);
  s += lit(L([[610, 18], [710, -1], [800, -11], [880, -16]]), 6) + lit(L([[960, -34], [1010, -51], [1100, -62]]), 7);
  s += cottage(826, hy - 12 * k, 1.02 * k);
  for (const [x, y, w, h] of [[366, 44, 56, 42], [446, 48, 20, 12], [838, 80, 46, 24]]) { const a = L([[x - w, y], [x - w * 0.6, y - h * 0.7], [x - w * 0.05, y - h], [x + w * 0.5, y - h * 0.66], [x + w, y]]); s += rock([...a, ...L([[x, y + 8]])], [L([[x, y - h], [x + w, y], [x, y + 8]])], x, 4) + lit(L([[x - w * 0.6, y - h * 0.64], [x - w * 0.05, y - h * 0.9], [x + w * 0.4, y - h * 0.62]]), 4, 0.9); }
  return s;
}

// ---------------------------------------------------------------- the moving surface. Marks are born, slide, thin out and come back elsewhere: no loop seam
// o: x (moon road), road 0..1, n marks, zoom (s), hole { x, y, rx, ry }, x0, x1, dark 0..1, seed, L length factor, far (y where it is already near: opens the perspective)
export function surface(hy, yb, t, o = {}) {
  const x0 = o.x0 ?? -40, x1 = o.x1 ?? 1120, hh = yb - hy, sd0 = o.seed ?? 1, hole = o.hole, T = {}, add = (k, d) => { T[k] = (T[k] ?? "") + d; }, Lk = o.L ?? 1, dk = o.dark ?? 0;
  const inHole = (x, y, m = 1) => hole && ((x - hole.x) / (hole.rx * m)) ** 2 + ((y - hole.y) / (hole.ry * m)) ** 2 < 1;
  const edge = (y, amp, sd) => { const a = []; for (let i = 0; i <= 6; i++) a.push([x0 + ((x1 - x0) * i) / 6, y + amp * Math.sin(i * 1.7 + t * 0.8 + sd) + jit(sd + i, amp)]); return curve(a, false) + `V${r1(yb)}H${r1(x0)}Z`; };
  let s = `<rect x="${r1(x0)}" y="${r1(hy)}" width="${r1(x1 - x0)}" height="${r1(hh)}" fill="${mix(mix(M.water, M.sky2, 0.3), M.deep, 0.12 + dk * 0.6)}"/>` + P(edge(hy + hh * 0.08, 2, 3), mix(M.water, M.deep, 0.16 + dk * 0.6)) + P(edge(hy + hh * 0.2, 5, 13), mix(M.water, M.deep, 0.3 + dk * 0.5)) + P(edge(hy + hh * 0.44, 9, 23), mix(M.waterD, M.deep, 0.2 + dk * 0.5)) + P(edge(hy + hh * 0.72, 12, 33), mix(M.waterD, M.deep, 0.5 + dk * 0.4));
  const life = 3.2, cnt = o.n ?? 230;
  for (let i = 0; i < cnt; i++) {
    const c = t / life + hash(sd0 * 9 + i * 1.37), cy = Math.floor(c), u = c - cy, sd = sd0 * 50 + i * 7.13 + cy * 101.7, g = Math.pow(hash(sd + 1), 1.45), y = hy + 5 + hh * g, e = Math.pow(Math.sin(Math.PI * u), 0.6), x = lerp(x0 - 60, x1 + 60, hash(sd)) + (u - 0.5) * (12 + 46 * g), roll = hash(sd + 6);
    if (inHole(x, y, 1.04)) continue; const L = lerp(24, 210, g) * (0.45 + hash(sd + 3)) * Lk * (0.6 + 0.4 * e), w = lerp(2.2, 15, g) * (0.6 + 0.7 * hash(sd + 4)) * e;
    add(roll < 0.42 ? "dk" : roll < 0.66 ? "md" : roll < 0.9 ? "pl" : "gl", wav(x, y + 3 * g * Math.sin(t * 1.4 + i), L, roll > 0.66 ? w * 0.72 : w * 1.15, L * 0.07 * jit(sd + 5)));
  }
  if (o.road !== 0) { const mx = o.x ?? 540, rows = o.rows ?? 54, rd = o.road ?? 1; for (let i = 0; i < rows; i++) { const g = Math.pow((i + 0.5) / rows, 1.75), y = hy + 3 + hh * g, wd = (120 + 130 * g) * (o.roadW ?? 1), m = g < 0.16 ? 3 : 2; for (let j = 0; j < m; j++) { const sd = 900 + i * 13 + j * 5, tw = 0.5 + 0.5 * Math.sin(t * (1.5 + 1.8 * hash(sd)) + hash(sd + 1) * TAU), x = mx + jit(sd + 3, wd * (j ? 0.75 : 0.28)) + 9 * Math.sin(t * 1.3 + i); if (inHole(x, y, 1.02) || (j && g > 0.2 && hash(sd + 2) < 0.35)) continue; const L = (j ? 60 : 105) * (1 + 1.3 * g) * (0.5 + 0.8 * hash(sd + 4)) * (0.6 + 0.5 * tw) * Lk; add(j === 0 || g < 0.1 ? "g1" : "g2", wav(x, y, L, (5.5 + 17 * g) * (0.55 + 0.6 * tw) * rd, L * 0.05)); } } }
  s += P(T.dk, mix(M.waterD, M.deep, 0.45), 0.85) + P(T.md, mix(M.water, M.sky2, 0.4), 0.7) + P(T.pl, mix(M.water, M.waterL, 0.5), 0.75) + P(T.gl, M.waterL, 0.8) + P(T.g2, mix(M.waterL, GL(), 0.55), 0.9) + P(T.g1, GL(), 0.97);
  return s;
}
// the near water that covers bodies: a moving edge, see-through at the top, dark below. wl(x) is its line
const nearLine = (y, t, amp = 7) => (x) => y + amp * Math.sin(x * 0.0085 + t * 1.25) + amp * 0.55 * Math.sin(x * 0.019 - t * 1.9 + 2);
export function nearWater(y, t, o = {}) {
  const wl = nearLine(y, t, o.amp ?? 7), id = SK.uid("wg"), pts = Array.from({ length: 13 }, (_, i) => [-60 + i * 100, wl(-60 + i * 100)]), top = curve(pts, false), depth = o.depth ?? 260, T = ["", "", ""];
  let s = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(y - 8)}" x2="0" y2="${r1(y + depth)}"><stop offset="0" stop-color="${mix(M.water, M.waterL, 0.12)}" stop-opacity=".5"/><stop offset=".3" stop-color="${M.water}" stop-opacity=".8"/><stop offset=".7" stop-color="${M.waterD}" stop-opacity=".96"/><stop offset="1" stop-color="${mix(M.waterD, M.deep, 0.5)}"/></linearGradient>` + P(`${top}V1990H-60Z`, `url(#${id})`);
  const yb = 1960, hh = yb - y; for (let i = 0; i < (o.n ?? 74); i++) { const c = t / 3.4 + hash(i * 2.7), cy = Math.floor(c), u = c - cy, sd = 4000 + i * 9.1 + cy * 77, g = 0.03 + 0.97 * hash(sd + 1), e = Math.pow(Math.sin(Math.PI * u), 0.6), x = lerp(-80, 1160, hash(sd)) + (u - 0.5) * 60, L = lerp(90, 300, g) * (0.4 + hash(sd + 3)), roll = hash(sd + 6); T[roll < 0.46 ? 0 : roll < 0.8 ? 1 : 2] += wav(x, wl(x) - y + y + 14 + (hh - 14) * g, L, lerp(7, 24, g) * (0.4 + 0.6 * hash(sd + 4)) * e * (roll < 0.46 ? 1.1 : 0.6), L * 0.06 * jit(sd + 5)); }
  s += P(T[0], M.deep, 0.62) + P(T[1], mix(M.water, M.waterL, 0.45), 0.6) + P(T[2], M.waterL, 0.75);
  if (o.moonX != null) { let g = ""; for (let i = 0; i < 16; i++) { const yy = y + 16 + hh * Math.pow((i + 0.5) / 16, 1.2), tw = 0.5 + 0.5 * Math.sin(t * (1.4 + hash(i)) + i * 2.1), L = (60 + 130 * (i / 16)) * (0.5 + hash(i * 3)) * (0.5 + 0.7 * tw); g += wav(o.moonX + jit(i * 5.1, 90), yy, L, (6 + i * 0.8) * (0.5 + 0.6 * tw), L * 0.05); } s += P(g, GL(), 0.85); }
  let e1 = "", e2 = ""; for (let i = 0; i < 12; i++) { const c = t / 4.2 + hash(i * 4.4), cy = Math.floor(c), sd = 600 + i * 11 + cy * 31, u = c - cy, x = lerp(-60, 1100, hash(sd)) + (u - 0.5) * 50, L = 60 + 170 * hash(sd + 1), a = Array.from({ length: 4 }, (_, j) => { const q = x + (L * j) / 3; return [q, wl(q) + 2]; }), d = brush(a, 8 * Math.sin(Math.PI * u), 0.05, 0.05, 0.3 + 0.4 * hash(sd + 2)); if (i % 3) e1 += d; else e2 += d; }
  return { svg: s + S_(top, mix(M.water, M.waterL, 0.55), 3, 0.8) + P(e1, M.waterL, 0.95) + P(e2, M.glitter, 0.95), wl, back: P(curve([...pts.map(([x, q]) => [x, q - 16 - 7 * Math.sin(x * 0.012 + t)]), ...pts.slice().reverse().map(([x, q]) => [x, q + 6])]), mix(M.water, M.waterL, 0.16), 0.9) };
}
// one seal in the swell: y and the water move by different amounts, so it rises and sinks
function floating(h, t, o = {}) { const p = hash(h.seed * 3.7 + 2) * TAU, a = Math.sin(t * 0.95 + p) * h.k * 0.045, b = Math.sin(t * 0.95 + p + 0.7) * h.k * 0.018; return sealHead({ ...h, y: h.y + a + (o.sink ?? 0) * h.k * 0.6, wl: (h.wl ?? h.y + h.k * 0.92) + b, roll: (h.roll ?? 0) + 1.2 * Math.sin(t * 0.7 + p * 2), t, ...(o.over ?? {}) }); }

// ---------------------------------------------------------------- who sits where: [x, y, k, seed]
export const RING_HEADS = [[540, 806, 128, 5], [366, 838, 130, 0], [716, 836, 132, 9], [212, 902, 144, 3], [868, 900, 144, 1], [92, 994, 158, 7], [988, 990, 158, 11], [146, 1142, 184, 4], [936, 1138, 184, 8], [306, 1282, 212, 2], [774, 1282, 212, 6]];
export const WIN_HEADS = SP.VIEWS.WINDOW.seals.map((s, i) => [...s, [5, 1, 0, 2, 3, 8, 7][i]]);
export const GLASS_HEADS = SP.VIEWS.GLASS.seals.map((s, i) => [...s, [1, 0, 5][i]]);
export const DEEP_HEADS = [[112, 862, 150, 4], [548, 812, 128, 5], [330, 742, 104, 0], [1000, 905, 158, 8], [955, 742, 92, 1]];

const V = {};
V.RING = (t, o) => {
  const v = SP.VIEWS.RING, hy = v.horizon, room = sm(o.room ?? 0), hole = { x: 542, y: 1128, rx: 322, ry: 142 }, at = { moon: { ...v.moon }, horizon: hy, heads: [], gap: [540, 1440] };
  const back = nightSky(hy, t, { moon: v.moon });
  let water = surface(hy + 2, 1930, t, { x: 540, hole, n: 190 }) + land(hy);
  // dark reflections of the two headlands
  water += P(Array.from({ length: 9 }, (_, i) => wav(120 + 14 * Math.sin(t + i) - i * 9, hy + 84 + i * 13, 380 - i * 30, 9, 4) + wav(980 - 12 * Math.sin(t * 1.1 + i), hy + 98 + i * 12, 300 - i * 26, 8, -4)).join(""), M.waterD, 0.8);
  // the still black hole: hard dark, a slow lip of light turning round it
  const ho = (m, sd, amp = 0.012) => curve(Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * TAU, q = m * (1 + amp * Math.sin(a * 5 + t * 0.8 + sd) + amp * Math.sin(a * 9 - t * 1.1)); return [hole.x + Math.cos(a) * hole.rx * q, hole.y + Math.sin(a) * hole.ry * q]; }));
  water += P(ho(1.17, 1, 0.02), mix(M.waterD, M.deep, 0.5), 0.8) + P(ho(1.05, 4, 0.016), M.deep) + P(ho(0.93, 7), mix(M.deep, M.ink, 0.75));
  let l1 = "", l2 = ""; for (let i = 0; i < 40; i++) { const sd = 70 + i * 5.7, m = 1.03 + 0.24 * hash(sd), a0 = hash(sd + 1) * TAU + t * 0.07 * (1.6 - m), da = 0.16 + 0.32 * hash(sd + 2), p = Array.from({ length: 4 }, (_, j) => { const a = a0 + (da * j) / 3; return [hole.x + Math.cos(a) * hole.rx * m, hole.y + Math.sin(a) * hole.ry * m]; }), tw = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.2); if (i % 3) l1 += brush(p, 7 * (0.5 + tw), 0.05, 0.05); else l2 += brush(p, 9 * (0.4 + tw), 0.05, 0.05); } water += P(l1, mix(M.water, M.waterL, 0.6), 0.9) + P(l2, GL(), 0.85);
  const L = RING_HEADS.map(([x, y, k, seed], i) => ({ x: x + (i === 9 ? -54 * room : i === 10 ? 54 * room : 0), y, k, seed, yaw: clamp((540 - x) * 0.045, -20, 20) + (i > 8 ? (i === 9 ? -5 : 5) * Math.sin(Math.PI * room) : 0), look: [clamp((x - 540) * 0.0011 + (o.look?.[0] ?? 0), -1, 1), 0.12 + (o.look?.[1] ?? 0)] })).sort((a, b) => a.y - b.y);
  for (const h of L) { const q = floating(h, t, { sink: o.sink }); at.heads.push(q.at); water += q.back + q.front; }
  // the edge of the land: foam that comes and goes, stones
  const run = 0.5 + 0.5 * Math.sin(t * 0.85), fl = (y, amp, sd) => (x) => y + amp * Math.sin(x * 0.0062 + sd) + amp * 0.5 * Math.sin(x * 0.017 + t * 0.7 + sd * 2) + 60 * ((x - 540) / 540) ** 2 * -0.5, line = (f, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const x = -60 + (i * 1200) / n; return [x, f(x)]; });
  const f1 = fl(1722 + 20 * run, 13, 1), f2 = fl(1640 + 12 * Math.sin(t * 0.85 + 1.3), 11, 2.2), sand = mix(M.cliffD, M.cliff, 0.6);
  let front = P(curve(line(f1), false) + "V1990H-60Z", sand) + P(curve([...line((x) => f1(x) - 5), ...line((x) => f1(x) + 34 + 8 * Math.sin(x * 0.02)).reverse()]), mix(M.waterD, M.waterL, 0.18), 0.75);
  const lace = (f, w, sd, m = 15) => { let a = ""; for (let i = 0; i < m; i++) { const x = -50 + (i * 1180) / m + jit(sd + i, 24), Lf = 70 + 80 * hash(sd + i * 3), p = Array.from({ length: 4 }, (_, j) => { const q = x + (Lf * j) / 3; return [q, f(q) + 7 * Math.sin(j * 2.1 + i + t * 0.6)]; }); a += brush(p, w * (0.5 + 0.9 * hash(sd + i * 7)), 0.15, 0.1, 0.3 + 0.4 * hash(sd + i)); } return a; };
  front += P(lace(f2, 11, 30), M.waterL, 0.8) + P(lace((x) => f2(x) + 22, 6, 60, 12), mix(M.water, M.waterL, 0.6), 0.85) + P(lace(f1, 17, 90, 17), M.foam, 0.92) + P(lace((x) => f1(x) - 26, 7, 120, 12), M.foam, 0.6);
  let peb = ""; for (let i = 0; i < 26; i++) { const x = lerp(-20, 1100, hash(700 + i * 3)), y = 1800 + 125 * hash(701 + i * 3), r = 9 + 17 * hash(702 + i * 3); peb += blob(x, y, r, 710 + i, 0.14, 7, 0.55); } front += P(peb, mix(M.hill, M.waterL, 0.16), 1, ` stroke="${M.ink}" stroke-width="4"`);
  const st = (x, y, w, h, sd) => { const p = [[-1, 0.5], [-0.86, -0.35], [-0.4, -0.9], [0.2, -1], [0.74, -0.62], [1, 0.1], [0.92, 0.7], [0, 0.95]].map(([a, b], i) => [x + a * w * (1 + jit(sd + i, 0.06)), y + b * h]); return rock(p, [[[x - w * 0.1, y - h * 0.4], [x + w, y - h * 0.3], [x + w, y + h], [x - w * 0.5, y + h], [x - w * 0.3, y + h * 0.1]]], sd, 6) + lit([[x - w * 0.8, y - h * 0.32], [x - w * 0.38, y - h * 0.8], [x + w * 0.2, y - h * 0.9], [x + w * 0.64, y - h * 0.56]], 9, 0.95) + P(brush([[x - w * 0.5, y - h * 0.4], [x - w * 0.1, y - h * 0.6], [x + w * 0.2, y - h * 0.56]], 6, 0.1, 0.1), M.glitter, 0.7); };
  front += st(118, 1762, 104, 52, 1) + st(970, 1756, 74, 36, 9) + st(40, 1880, 170, 82, 3) + st(1040, 1872, 170, 84, 5) + st(296, 1846, 46, 24, 11) + st(790, 1868, 50, 24, 13);
  return { back, water, front, light: "", at, wl: () => 1440 };
};
V.WIN = (t, o) => {
  const v = SP.VIEWS.WINDOW, B = v.window, R = o.rect ?? B, s = Math.max((R.x1 - R.x0) / (B.x1 - B.x0), (R.y1 - R.y0) / (B.y1 - B.y0)), cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2, dx = (R.x0 + R.x1) / 2, dy = (R.y0 + R.y1) / 2, small = s < 0.6, m = (p) => [dx + (p[0] - cx) * s, dy + (p[1] - cy) * s], tf = `translate(${r1(dx)} ${r1(dy)}) scale(${r2(s * 100) / 100}) translate(${-cx} ${-cy})`, wrap = (z) => clipG(o.clip ?? rectD(R), `<g transform="${tf}">${z}</g>`);
  const at = { moon: { x: m([v.moon.x])[0], y: m([0, v.moon.y])[1], r: v.moon.r * s }, horizon: m([0, v.horizon])[1], heads: [] }, hy = v.horizon;
  const far = P(curve([[-20, hy + 6], [60, hy - 62], [180, hy - 76], [250, hy - 58], [330, hy - 20], [420, hy + 6]], true, 0.3), M.cliff) + lit([[50, hy - 56], [180, hy - 70], [246, hy - 53], [320, hy - 18]], 6) + P(curve([[860, hy + 6], [930, hy - 22], [1060, hy - 40], [1060, hy + 8]], true, 0.3), M.cliffD);
  let water = surface(hy, 1680, t, { x: v.moon.x, x0: 40, x1: 1040, n: small ? 80 : 150, rows: small ? 24 : 36, L: small ? 1.3 : 0.95 });
  const LY = [-74, -62, -80, -66, -84, -70, -78], H2 = WIN_HEADS.map(([x, y, k, seed], i) => { const u = clamp(Array.isArray(o.turn) ? o.turn[i] : o.turn ?? 0), e = sm(u); return { x, y, k, seed, yaw: lerp(LY[i], 0, e), look: [lerp(-0.7, 0, sm(u * 2)), 0.08 * e], blink: u > 0 ? false : undefined, ls: small ? 0.62 / s : 1 }; }).sort((a, b) => a.y - b.y);
  for (const h of H2) { const q = floating(h, t); at.heads.push(Object.fromEntries(Object.entries(q.at).map(([a, b]) => [a, m(b)]))); water += q.back + q.front; }
  return { back: wrap(nightSky(hy, t, { y0: 440, moon: v.moon, stars: 26, clouds: 2 }) + far), water: wrap(water), front: "", light: "", at, wl: () => at.horizon };
};
V.GLASS = (t, o) => {
  const v = SP.VIEWS.GLASS, R = o.rect ?? v.window, d = o.clip ?? rectD(R), cry = clamp(o.cry ?? 0), pr = o.press ?? 1, at = { heads: [] }, cx = (R.x0 + R.x1) / 2, ox = cx - (v.window.x0 + v.window.x1) / 2, oy = R.y0 - v.window.y0;
  const hy = 640 + oy, back = clipG(d, nightSky(hy, t, { y0: R.y0 - 20, stars: 10, clouds: 1 }) + surface(hy, R.y1 + 20, t, { x: 700 + ox, n: 60, rows: 18, dark: 0.7, L: 1.2 }));
  let hs = ""; for (const i of [1, 0, 2]) { const [x, y, k, seed] = GLASS_HEADS[i], c = i === 2 ? cry : 0, br = Math.sin(t * 1.75 + i * 2); const q = sealHead({ x: x + ox, y: y + oy + 2.5 * br + (i === 2 ? 6 * c : 0), k: k * (1 + 0.004 * br), seed, t, yaw: [7, 0, -7][i], roll: [3, -2, -4][i] + (i === 2 ? -3 * c : 0), press: pr * (1 - 0.75 * c), fog: 0.95, gape: c, water: false, wl: R.y1 + 90, look: o.look ?? [[0.25, 0.25], [0, 0.3], [-0.25, 0.25]][i], light: 0, ls: 1.1 }); at.heads[i] = q.at; hs += q.front; }
  // the wet pane: runs of water, two slanting lights
  let a = "", b = ""; for (let i = 0; i < 13; i++) { const c = t / (3.5 + 3 * hash(i)) + hash(i * 7), u = c - Math.floor(c), x = lerp(R.x0 + 20, R.x1 - 20, hash(i * 3.3 + Math.floor(c))), y = lerp(R.y0, R.y1, u), l = 60 + 90 * hash(i * 5); a += brush([[x + 3, y - l], [x - 3, y - l * 0.6], [x + 2, y - l * 0.3], [x, y]], 7, 0.05, 0.7, 0.9); b += `M${r1(x - 1.5)} ${r1(y - 4)}h.1`; }
  const front = clipG(d, P(`M${R.x0 + 40} ${R.y1}L${R.x0 + 250} ${R.y0}h90L${R.x0 + 130} ${R.y1}ZM${R.x0 + 640} ${R.y1}L${R.x0 + 850} ${R.y0}h40L${R.x0 + 680} ${R.y1}Z`, M.waterL, 0.07) + P(a, M.wet, 0.42) + S_(b, E.point, 5, 0.9));
  return { back, water: clipG(d, hs), front, light: "", at, wl: () => hy };
};
V.SURF = (t, o) => {
  const v = SP.VIEWS.SURF, hy = v.horizon, sy = v.surfY, u = clamp(o.u ?? 0), at = { moon: { ...v.moon }, horizon: hy, heads: [], entry: [598, sy + 6] };
  const crest = (x) => sy - 96 + 26 * Math.sin(x * 0.0052 + t * 0.5 + 0.8) + 9 * Math.sin(x * 0.016 - t * 2.2), foot = (x) => sy + 10 + 15 * Math.sin(x * 0.0085 + t * 0.9) + 7 * Math.sin(x * 0.024 + t * 1.7), sheet = (x) => sy + 190 + 34 * Math.sin(t * 1.5) + 26 * Math.sin(x * 0.006 + 1) + 9 * Math.sin(x * 0.021 + t);
  const ln = (f, n = 13) => Array.from({ length: n + 1 }, (_, i) => { const x = -60 + (i * 1200) / n; return [x, f(x)]; }), sand = mix(M.hill, M.sealD, 0.2);
  const back = nightSky(hy, t, { moon: v.moon }) + P(curve([[-80, hy + 8], [-80, hy - 116], [90, hy - 124], [190, hy - 84], [230, hy - 20], [300, hy + 8]], true, 0.25), M.cliff) + lit([[-40, hy - 112], [88, hy - 116], [184, hy - 78], [220, hy - 24]], 8);
  let water = surface(hy, sy + 30, t, { x: v.moon.x, n: 130, rows: 26, L: 1.05 });
  water += P(curve(ln(sheet), false) + `V1990H-60V${sy - 40}H1140Z`, sand) + P(`${curve(ln(sheet), false)}V${sy - 20}H-60Z`, mix(M.water, M.waterD, 0.35)) + P(curve(ln((x) => sheet(x) + 60 + 12 * Math.sin(x * 0.01)), false) + "V1990H-60Z", mix(sand, M.cliffD, 0.45));
  let sh = "", sp = ""; for (let i = 0; i < 24; i++) { const y = sheet(540) - 20 + 620 * hash(i * 3.1) ** 1.3; sh += wav(v.moon.x - 40 + jit(i * 5, 150 + 90 * hash(i)), y, 80 + 150 * hash(i * 7), 7 + 6 * hash(i), 5); } for (let i = 0; i < 40; i++) sp += blob(hash(i * 9.1) * 1080, 1500 + 420 * hash(i * 4.7), 5 + 12 * hash(i * 2.9), i, 0.15, 6, 0.5);
  water += P(sh, mix(sand, M.waterL, 0.45), 0.6) + P(sp, M.cliffD, 0.9);
  const lace = (f, w, sd, m) => { let a = ""; for (let i = 0; i < m; i++) { const x = -60 + (i * 1200) / m + jit(sd + i, 26), L = 80 + 90 * hash(sd + i * 3); a += brush(Array.from({ length: 4 }, (_, j) => { const q = x + (L * j) / 3; return [q, f(q) + 8 * Math.sin(j * 2.1 + i + t * 1.4)]; }), w * (0.5 + 0.9 * hash(sd + i * 7)), 0.15, 0.1, 0.35); } return a; };
  water += P(lace(sheet, 17, 10, 16), M.foam, 0.95) + P(lace((x) => sheet(x) - 44, 8, 40, 14) + lace((x) => sheet(x) - 104, 7, 70, 14), M.foam, 0.6);
  // the long back: a spine that runs down the sand into the wave
  const way = (s) => { const q = clamp(s, -0.6, 1.4); return [lerp(214, 604, q) + 46 * Math.sin(q * 3.1), lerp(1700, sy - 30, q)]; }, headS = -0.05 + 1.75 * u, N = 12;
  let body = ""; if (o.body !== false) {
    if (o.body) body = o.body; else { const sp0 = Array.from({ length: N + 1 }, (_, i) => { const w = i / N, s = headS + 0.36 - w * 1.02, p = way(s), k = lerp(1.15, 0.72, clamp(s)); return [p[0] + 13 * Math.sin(w * 7 - t * 9) * w, p[1], (w < 0.1 ? lerp(40, 64, w / 0.1) : w < 0.2 ? 62 : w < 0.4 ? lerp(62, 122, sm((w - 0.2) / 0.2)) : lerp(122, 30, Math.pow((w - 0.4) / 0.6, 1.25))) * k]; });
      const e = (sg, m = 1) => sp0.map((p, i) => { const a = sp0[Math.max(0, i - 1)], b = sp0[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - ((b[1] - a[1]) / l) * p[2] * sg * m, p[1] + ((b[0] - a[0]) / l) * p[2] * sg * m]; }), d = curve([...e(1), ...e(-1).reverse()]), tail = sp0[N], fl = [-1, 1].map((q) => curve([[tail[0] - 14 + q * 6, tail[1] - 40], [tail[0] - 20 + q * 34, tail[1] + 24], [tail[0] - 38 + q * 36, tail[1] + 92], [tail[0] - 34 + q * 8, tail[1] + 70]])).join("");
      const ff = [-1, 1].map((q) => { const j = 5, a = e(-q)[j], g = 26 * Math.sin(t * 12 + q); const b = e(-q, 0.6), o2 = q > 0 ? [[56, 20], [98, 84], [84, 124], [40, 92]] : [[-58, -8], [-128, 34], [-140, 72], [-84, 66]]; return curve([b[4], a, ...o2.map(([X, Y]) => [a[0] + X, a[1] + Y + g]), e(-q, 0.9)[6], b[7]]); }).join("");
      let bl = ""; for (let i = 0; i < 22; i++) { const j = 1 + Math.floor(hash(i * 3) * 9), a = e(1)[j], b = e(-1)[j], q = 0.2 + 0.6 * hash(i * 5); bl += blob(lerp(a[0], b[0], q), lerp(a[1], b[1], q), 9 + 13 * hash(i), i * 7, 0.2, 6, 1.2); }
      body = P(fl + ff, M.hideD, 1, ` stroke="${M.ink}" stroke-width="7"`) + P(d, M.hide) + clipG(d, P(curve([...e(1, 1.1), ...e(1, 0.55).reverse()]), M.hideD, 0.95) + P(bl, M.blotch, 0.9) + P(brush(e(-1, 0.72).slice(1, N - 1), 22, 0.1, 0.05), M.hideL, 0.85) + [-1, 1].map((q) => P(brush([[lerp(sp0[4][0], e(q)[4][0], 0.25), sp0[4][1] - 4], [lerp(sp0[4][0], e(q)[4][0], 0.72), e(q)[4][1] + 6], [lerp(sp0[6][0], e(q)[6][0], 0.6), e(q)[6][1]], [lerp(sp0[6][0], e(q)[6][0], 0.25), sp0[6][1] + 10]], 13, 0.1, 0.1), M.hideD, 0.95)).join("") + sp0.slice(2, N).map((p) => P(brush([[p[0] - 16, p[1] + 6], [p[0], p[1] - 9], [p[0] + 16, p[1] + 6]], 9, 0.1, 0.1), M.hideL, 0.95) + P(brush([[p[0] - 17, p[1] + 15], [p[0], p[1] + 3], [p[0] + 17, p[1] + 15]], 9, 0.1, 0.1), M.hideD)).join("") + P(brush(e(-1, 0.93).slice(1, N), 9, 0.1, 0.1, 0.3), M.wet, 0.95)) + S_(d, M.ink, 7); }
  }
  water += clipG(`${curve(ln((x) => foot(x) - 26), false)}V1990H-60Z`, body);
  // the breaker: dark wall, curling lip, foam foot
  const inn = clamp((headS + 0.34 - 0.86) / 0.2), gone = clamp((u - 0.72) / 0.28), ex = 600;
  let front = P(curve([...ln(crest), ...ln(foot).reverse()], true, 0.45), M.waterD) + P(curve([...ln((x) => crest(x) + 16), ...ln((x) => lerp(crest(x), foot(x), 0.52 + 0.08 * Math.sin(x * 0.013 + t))).reverse()]), mix(M.water, M.waterL, 0.14), 0.95);
  let rib = ""; for (let i = 0; i < 26; i++) { const x = -50 + i * 46 + jit(i, 14), a = crest(x) + 14, b = foot(x); rib += brush([[x, a], [x - 9, lerp(a, b, 0.4)], [x + 5 * Math.sin(t * 2 + i), lerp(a, b, 0.62 + 0.25 * hash(i))]], 7, 0.1, 0.1); } front += P(rib, mix(M.water, M.waterL, 0.42), 0.8);
  const lumps = (f, r, sd, m) => { let a = ""; for (let i = 0; i < m; i++) { const x = -40 + (i * 1160) / m + jit(sd + i, 16), rr = r * (0.55 + 0.8 * hash(sd + i * 3)) * (0.88 + 0.16 * Math.sin(t * 3 + i * 1.9)); a += blob(x, f(x) + jit(sd + i * 5, r * 0.3), rr, sd + i * 11, 0.14, 7, 0.68); } return a; };
  front += P(lumps((x) => foot(x) + 6, 30, 5, 30), mix(M.waterD, M.waterL, 0.45)) + P(lumps((x) => foot(x) - 4, 25, 55, 32), M.foam) + P(lace(crest, 20, 200, 17), M.foam, 0.98) + P(lace((x) => crest(x) + 30, 8, 230, 13), M.waterL, 0.85);
  // where it went in: the foam opens, stands up, closes
  if (inn > 0 && u > 0.05) { const up = inn * (1 - gone * 0.8); let a = "", b = ""; for (let i = 0; i < 16; i++) { const an = lerp(-168, -12, i / 15) * RAD, q = 0.55 + 0.75 * hash(i * 3.7), r = (60 + 105 * up) * q, x = ex + Math.cos(an) * (r + 46), y = foot(ex) + 2 + Math.sin(an) * r * 0.85, rr = (13 + 20 * hash(i * 5)) * (0.5 + 0.6 * up); if (i % 3 === 0) b += blob(x, y + 12, rr * 1.25, i * 13, 0.14, 7, 0.85); a += blob(x, y, rr, i * 17, 0.14, 7, 0.85); if (i % 2 && up > 0.3) a += brush([[lerp(ex, x, 0.5), lerp(foot(ex), y, 0.5)], [lerp(ex, x, 0.85), lerp(foot(ex), y, 0.9)], [x, y - rr * 1.2]], 15 * up, 0.5, 0.05, 0.3); } front += P(curve([[ex - 150, foot(ex) + 24], [ex - 118, foot(ex) - 52 * up], [ex - 30, foot(ex) - 88 * up], [ex + 60, foot(ex) - 80 * up], [ex + 138, foot(ex) - 34 * up], [ex + 160, foot(ex) + 24]]), mix(M.water, M.waterL, 0.35)) + P(b, M.waterL) + P(a, M.foam); }
  return { back, water, front, light: "", at, wl: foot };
};
V.DEEP = (t, o) => {
  const hy = 640, moon = o.moon ?? { x: 548, y: 330, r: 92 }, y = (o.waterY ?? SP.VIEWS.DEEP.waterY[0]) - (o.rise ?? 0), bodies = o.bodies ?? [[355, 205], [780, 300]], cl = sm(o.close ?? 0), at = { moon, horizon: hy, heads: [], waterY: y };
  const back = nightSky(hy, t, { moon, stars: 28 }) + P(curve([[-80, hy + 6], [-80, hy - 86], [70, hy - 92], [170, hy - 60], [240, hy + 6]], true, 0.25) + curve([[830, hy + 6], [930, hy - 26], [1160, hy - 50], [1160, hy + 8]], true, 0.3), M.cliff) + lit([[-40, hy - 82], [68, hy - 85], [166, hy - 54], [226, hy - 6]], 7) + lit([[850, hy - 4], [932, hy - 21], [1090, hy - 40]], 5);
  let water = surface(hy, 1700, t, { x: moon.x, n: 170, rows: 40, L: 1.1 }); const list = Array.isArray(o.heads) ? o.heads : DEEP_HEADS.slice(0, o.heads ?? 5);
  for (const [x, hy0, k, seed] of list.slice().sort((a, b) => a[1] - b[1])) { const q = floating({ x, y: hy0 + 34 * cl, k: k * (1 + 0.16 * cl), seed, yaw: clamp((540 - x) * 0.03, -16, 16), look: [clamp((x - 540) * 0.0012, -0.6, 0.6), 0.2] }, t); at.heads.push(q.at); water += q.back + q.front; }
  const nw = nearWater(y, t, { moonX: moon.x }), rg = bodies.map(([x, w], i) => ripples(x, nw.wl(x) + 5, w, t, 30 + i, { n: 4, sq: 0.13, w: 9, reach: 1.5, life: 4.2 }));
  water += nw.back + rg.map((r) => r.back).join("");
  const front = nw.svg + P(bodies.map(([x, w]) => brush([[x - w, nw.wl(x - w) + 8], [x - w * 0.4, nw.wl(x) + 22], [x + w * 0.4, nw.wl(x) + 22], [x + w, nw.wl(x + w) + 8]], 15, 0.1, 0.1)).join(""), M.deep, 0.8) + rg.map((r) => r.front).join("");
  return { back, water, front, light: "", at, wl: nw.wl };
};
V.OVER = (t, o) => {
  const u = clamp(o.u ?? 0), y = lerp(2010, -170, u), wl = (x) => y + 34 * Math.sin(x * 0.006 + t * 3.1 + 0.6) + 13 * Math.sin(x * 0.017 - t * 5) + 90 * ((x - 420) / 700) ** 2 * (0.5 - u) * 1.2, at = { heads: [], y }; if (u <= 0) return { back: "", water: "", front: "", light: "", at, wl };
  const pts = (d = 0, k = 13) => Array.from({ length: k + 1 }, (_, i) => { const x = -60 + (i * 1200) / k; return [x, wl(x) + d]; }), id = SK.uid("wo"), full = sm((u - 0.55) / 0.45);
  let f = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(y)}" x2="0" y2="${r1(y + 900)}"><stop offset="0" stop-color="${UN.water}" stop-opacity="${r2(lerp(0.7, 1, full))}"/><stop offset=".45" stop-color="${UN.waterD}" stop-opacity="${r2(lerp(0.9, 1, full))}"/><stop offset="1" stop-color="${UN.deep}"/></linearGradient>` + P(curve(pts(), false) + "V2000H-60Z", `url(#${id})`);
  let a = "", b = "", c = ""; for (let i = 0; i < 26; i++) { const g = hash(i * 3.1), L = 130 + 220 * hash(i * 5.3), x = hash(i * 7.7) * 1080 + 20 * Math.sin(t + i), yy = y + 70 + 1000 * g * g; a += wav(x, yy, L, (18 - 10 * g) * (0.6 + 0.4 * Math.sin(t * 2 + i)), L * 0.12 * jit(i)); }
  for (let i = 0; i < 20; i++) { const x = -60 + i * 60 + jit(i, 16), L = 90 + 70 * hash(i * 3), q = Array.from({ length: 4 }, (_, j) => { const z = x + (L * j) / 3; return [z, wl(z) + 4 + 5 * Math.sin(j * 2 + i + t * 4)]; }); b += brush(q, 26 * (0.45 + 0.8 * hash(i * 9)), 0.2, 0.1, 0.4); if (i % 2) c += brush(q.map(([p, r]) => [p + 20, r + 34]), 9, 0.1, 0.1); }
  f += P(a, UN.waterL, 0.22) + S_(curve(pts(12), false), mix(UN.water, UN.waterL, 0.4), 26, 0.7) + P(c, UN.waterL, 0.7) + P(b, UN.foam, 0.97);
  for (let i = 0; i < 7; i++) f += P(blob(80 + i * 155 + jit(i, 50), wl(80 + i * 155) - 30 - 40 * hash(i * 3), 5 + 6 * hash(i), i, 0.1, 6, 1.2), UN.foam, 0.9);
  return { back: "", water: "", front: f, light: "", at, wl };
};
V.MOON = (t, o) => {
  const v = SP.VIEWS.MOON.moon, li = clamp(o.light ?? 1), n = clamp(o.n ?? 11, 0, 11), lg = clamp(o.long ?? 0), at = { moon: { ...v }, heads: [] }, dim = (c, k = 1) => mix(M.deep, c, lerp(1 - k, 1, li)), { x: cx, y: cy, r } = v;
  const ring = (R, sd, amp, k = 20) => curve(Array.from({ length: k }, (_, i) => { const a = (i / k) * TAU, q = R * (1 + amp * Math.sin(a * 3 + t * 0.9 + sd) + amp * 0.8 * Math.sin(a * 7 - t * 1.4 + sd * 2) + amp * 0.5 * Math.sin(a * 11 + t * 2.1)); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }));
  let back = `<rect x="-40" y="-40" width="1160" height="2000" fill="${M.deep}"/>` + [[960, 0.2], [760, 0.42], [585, 0.68], [440, 1]].map(([R, k], j) => P(ring(R, j * 2 + 1, 0.028, 16), dim(mix(M.deep, mix(M.waterD, M.water, Math.max(0, k - 0.4) * 1.3), Math.min(1, k * 1.5)), 0.8))).join("") + P(ring(330, 9, 0.03), dim(mix(M.water, M.waterL, 0.2), 0.85));
  // the net of light: a loose mesh that breathes, thinner far from the moon
  const node = (i, j) => { const sd = i * 17 + j * 5.3, x = -90 + i * 158 + (j % 2) * 79 + jit(sd, 40) + 22 * Math.sin(t * 0.9 + sd), y = -60 + j * 146 + jit(sd + 1, 36) + 20 * Math.sin(t * 1.1 + sd * 1.7); return [x, y]; }; let n1 = "", n2 = "";
  for (let j = 0; j < 14; j++) for (let i = 0; i < 8; i++) { const a = node(i, j); for (const b of [node(i + 1, j), node(i + (j % 2), j + 1)]) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = Math.hypot(m[0] - cx, m[1] - cy); if (d < r * 1.1 || d > 980 || hash(i * 3 + j * 11 + b[0] * 0) < 0.12) continue; const w = lerp(9, 2.5, clamp((d - 200) / 700)) * (0.7 + 0.5 * Math.sin(t * 1.6 + i * 2 + j)), q = brush([a, [m[0] + 14 * Math.sin(t + j * 2), m[1] + 14 * Math.cos(t * 0.8 + i)], b], Math.max(1.4, w), 0.25, 0.25, 0.5); if (d < 520) n1 += q; else n2 += q; } }
  back += P(n2, dim(M.waterL), 0.2 + 0.1 * li) + P(n1, dim(M.waterL), 0.55);
  // the moon: a trembling core and broken rings
  const mc = mix(M.waterL, M.moonDisc, 0.72); back += P(ring(r * 1.12, 3, 0.05), dim(M.waterL, 0.8), 0.42) + P(ring(r * 0.74, 5, 0.055), dim(mc, 0.75), 0.95) + P(ring(r * 0.46, 8, 0.05, 14), dim(mix(mc, E.white, 0.45), 0.7));
  let r1s = "", r2s = ""; for (let j = 0; j < 5; j++) { const R = r * (0.86 + j * 0.17), cnt = 5 + j; for (let i = 0; i < cnt; i++) { const sd = j * 31 + i * 7, a0 = ((i + 0.5 * hash(sd)) / cnt) * TAU + t * (j % 2 ? 0.16 : -0.13), da = (TAU / cnt) * (0.45 + 0.35 * hash(sd + 2) + 0.12 * Math.sin(t * 1.7 + sd)), p = Array.from({ length: 5 }, (_, k) => { const a = a0 + (da * k) / 4, q = R * (1 + 0.05 * Math.sin(a * 4 + t * 1.5 + j) + 0.02 * Math.sin(a * 9 - t * 2.3)); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }); const d = brush(p, (24 - j * 3.6) * (0.7 + 0.4 * Math.sin(t * 2 + sd)), 0.05, 0.05); if (j < 2) r1s += d; else r2s += d; } } back += P(r2s, dim(mix(M.waterL, mc, 0.4), 0.8), 0.8) + P(r1s, dim(mc, 0.75), 0.95);
  // a body seen from below, bent along its way: spine from a path function, flippers beat slowly
  const body = (way, s0, L, wd, sd, long) => {
    const N = long ? 13 : 8, sp = Array.from({ length: N + 1 }, (_, i) => { const w = i / N, p = way(s0 - w * L), q = way(s0 - w * L - 6), l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, nx = -(p[1] - q[1]) / l, ny = (p[0] - q[0]) / l, wob = Math.sin(t * 1.9 - w * 4 + sd) * wd * 0.22 * w * w; const h = long ? (w < 0.05 ? 0.3 : w < 0.13 ? 0.42 : w < 0.24 ? 0.27 : w < 0.46 ? lerp(0.27, 1, sm((w - 0.24) / 0.2)) : lerp(1, 0.1, Math.pow((w - 0.46) / 0.54, 1.1))) : w < 0.02 ? 0.3 : w < 0.2 ? 0.52 : w < 0.3 ? 0.56 : w < 0.5 ? 1 : lerp(1, 0.13, Math.pow((w - 0.5) / 0.5, 1.15)); return { p: [p[0] + nx * wob, p[1] + ny * wob], n: [nx, ny], h: (h * wd) / 2, f: [ny, -nx] }; });
    const e = (sg, m = 1) => sp.map((q) => [q.p[0] + q.n[0] * q.h * sg * m, q.p[1] + q.n[1] * q.h * sg * m]), d0 = curve([...e(1), ...e(-1).reverse()]), sh = sp[long ? 5 : 3], tl = sp[N];
    const fl = (q, sg, a, len, w) => { const c = Math.cos(a), s = Math.sin(a), dir = [q.n[0] * sg * c - q.f[0] * s, q.n[1] * sg * c - q.f[1] * s], b = [q.p[0] + q.n[0] * sg * q.h * 0.55, q.p[1] + q.n[1] * sg * q.h * 0.55], k = [-dir[1] * w, dir[0] * w], at2 = (u, m) => [b[0] + dir[0] * len * u + k[0] * m, b[1] + dir[1] * len * u + k[1] * m]; return curve([at2(0, 0.5), at2(0.45, 0.62), at2(0.86, 0.5), at2(1, 0.1), at2(0.9, -0.34), at2(0.5, -0.5), at2(0, -0.55)]); };
    const bt = 0.35 * Math.sin(t * 1.5 + sd), dF = (long ? fl(sh, 1, 0.75 + bt * 0.5, wd * 1.65, wd * 0.24) + fl(sh, -1, 0.6 - bt * 0.5, wd * 1.65, wd * 0.24) : fl(sh, 1, 0.6 + bt, wd * 0.72, wd * 0.3) + fl(sh, -1, 0.6 - bt, wd * 0.72, wd * 0.3)) + fl(tl, 1, 1.2, wd * 0.62, wd * 0.24) + fl(tl, -1, 1.2, wd * 0.62, wd * 0.24), d = d0;
    const mid = sp[N >> 1].p, near = clamp(1 - (Math.hypot(mid[0] - cx, mid[1] - cy) - 150) / 700), out = (cx - mid[0]) * sp[N >> 1].n[0] + (cy - mid[1]) * sp[N >> 1].n[1] > 0 ? 1 : -1, c = mix(M.deep, M.ink, long ? 0.75 : 0.45);
    at.heads.push({ crown: sp[0].p }); const cc = long ? c : mix(c, M.waterD, 0.25 * (1 - near)); return S_(d, dim(mix(M.water, M.waterL, 0.3), 0.8), 7, 0.25 + 0.4 * near) + P(dF, cc) + P(d, cc) + P(brush(e(out, 0.9).slice(1, N - 1), wd * 0.055, 0.05, 0.05), dim(M.waterL, 0.8), 0.25 + 0.55 * near);
  };
  let water = ""; for (let i = 0; i < Math.ceil(n); i++) { const app = sm(clamp(n - i)), sd = i * 13 + 3, R = [250, 470, 385, 500, 275, 455, 520, 300, 490, 400, 480][i] + (1 - app) * 900, ox = [-150, 0, 40, 0, 170, -20, 0, 60, 10, -60, 20][i], oy = [30, 150, 60, 190, -40, 200, 150, 260, 170, 120, 180][i], sq = 1.22 + 0.12 * hash(sd), a0 = i * 2.285 + 0.4, sp = 0.17 * R, way = (s) => { const a = a0 + s / R; return [cx + ox + Math.cos(a) * R + 22 * Math.sin(a * 3 + sd), cy + oy + Math.sin(a) * R * sq + 20 * Math.sin(a * 2 + sd)]; }; water += body(way, t * sp, 225 + 95 * hash(sd + 4), 92 + 38 * hash(sd + 5), sd, false); }
  if (lg > 0) { const way = (s) => { const u = s / 2700; return [lerp(1330, -420, u) + 90 * Math.sin(u * 5), lerp(1720, 110, u) - 150 * Math.sin(u * Math.PI)]; }; water += body(way, lg * 2700, 980, 150, 77, true); }
  return { back, water, front: "", light: "", at, wl: () => cy };
};

export function sea(view, t = 0, o = {}) { const f = V[view]; if (!f) throw new Error(`sk sea: no view "${view}" (have ${Object.keys(V).join(", ")}; the door = doorSeals)`); return { view, ...f(t, o) }; }
export const VIEW_NAMES = Object.keys(V);
export function draw(view, t = 0, o = {}) { const s = sea(view, t, o); return s.back + s.water + (typeof o.people === "function" ? o.people(s) : o.people ?? "") + s.front + (s.light ? `<g style="mix-blend-mode:screen">${s.light}</g>` : ""); }

// ---------------------------------------------------------------- 21a: two dark bodies push in through the broken door
export function doorSeals(u = 0, t = 0, o = {}) {
  if (u <= 0) return { back: "", front: "", at: { heads: [] } };
  const D = SP.VIEWS.ROOM.door, k = o.k ?? 200, at = { heads: [] }, wide = sm((u - 0.3) / 0.5) * 260, fy = SP.VIEWS.ROOM.floorY; let s = "", f = "";
  const one = (x0, y0, x1, y1, g, seed, yaw, lead, sg) => {
    const e = clamp((u - lead) / (1 - lead)), q = sm(Math.min(1, e * 1.25)), hv = Math.abs(Math.sin(e * 7)) * 20 * (1 - e * 0.5), x = lerp(x0, x1, q), y = lerp(y0, y1, q) - hv, kk = k * lerp(0.78, g, q), c = mix(M.deep, M.sealD, 0.4), K = (v) => v * kk, by = lerp(fy + 6, fy + 118, q) + (g > 1 ? 66 * q : 0);
    const lf = hv * 0.9, tw = o.back ?? (sg < 0 ? 0.5 : -0.12), bd = curve([[x - K(0.36), y + K(0.2)], [x - K(0.52), y + K(0.36)], [x - K(0.76), y + K(0.5)], [x - K(0.78), y + K(0.86)], [x - K(0.6), by - K(0.02)], [x, by + K(0.07)], [x + K(0.6), by - K(0.02)], [x + K(0.78), y + K(0.86)], [x + K(0.76), y + K(0.5)], [x + K(0.52), y + K(0.36)], [x + K(0.36), y + K(0.2)]], true, 0.5);
    const hump = curve([[x + K(tw - 0.72), y + K(0.62)], [x + K(tw - 0.66), y + K(0.12) - lf], [x + K(tw - 0.3), y - K(0.24) - lf], [x + K(tw + 0.16), y - K(0.3) - lf], [x + K(tw + 0.58), y - K(0.02) - lf], [x + K(tw + 0.78), y + K(0.5)], [x + K(tw + 0.7), by - K(0.1)], [x + K(tw - 0.6), by - K(0.1)]], true, 0.55);
    // arm: shoulder, elbow high and out, wrist, a flat hand of three lobes
    const arm = (w) => { const st = K(0.07) * Math.sin(e * 9 + w), a = [x + w * K(0.56), y + K(0.52)], b = [x + w * K(1.06), y + K(0.46) - (w === sg ? hv : 0)], z = [x + w * K(1.02) + st, by - K(0.1) - (w === sg ? hv : 0)], c1 = curve([[a[0], a[1] - K(0.2)], [lerp(a[0], b[0], 0.6), lerp(a[1], b[1], 0.6) - K(0.2)], [b[0] + w * K(0.13), b[1] - K(0.08)], [b[0] + w * K(0.15), b[1] + K(0.16)], [z[0] + w * K(0.13), z[1] - K(0.06)], [z[0] - w * K(0.12), z[1] - K(0.04)], [b[0] - w * K(0.16), b[1] + K(0.24)], [lerp(a[0], b[0], 0.4), b[1] + K(0.24)], [a[0], a[1] + K(0.3)]], true, 0.5);
      const hd = curve([[z[0] - w * K(0.13), z[1] - K(0.08)], [z[0] + w * K(0.13), z[1] - K(0.09)], [z[0] + w * K(0.25), z[1] + K(0.06)], [z[0] + w * K(0.34), z[1] + K(0.17)], [z[0] + w * K(0.24), z[1] + K(0.2)], [z[0] + w * K(0.17), z[1] + K(0.15)], [z[0] + w * K(0.12), z[1] + K(0.25)], [z[0] + w * K(0.01), z[1] + K(0.25)], [z[0] - w * K(0.02), z[1] + K(0.15)], [z[0] - w * K(0.1), z[1] + K(0.21)], [z[0] - w * K(0.2), z[1] + K(0.17)], [z[0] - w * K(0.17), z[1] + K(0.03)]], true, 0.5);
      return P(hd + "", mix(c, M.sealD, 0.5), 1, ` stroke="${M.ink}" stroke-width="7"`) + P(c1, c, 1, ` stroke="${M.ink}" stroke-width="7"`) + P(brush([[a[0], a[1] - K(0.16)], [lerp(a[0], b[0], 0.6), lerp(a[1], b[1], 0.6) - K(0.165)], [b[0] + w * K(0.09), b[1] - K(0.05)], [b[0] + w * K(0.11), b[1] + K(0.15)], [z[0] + w * K(0.1), z[1] - K(0.08)]], K(0.05), 0.1, 0.1, 0.4) + brush([[z[0] + w * K(0.12), z[1] - K(0.04)], [z[0] + w * K(0.21), z[1] + K(0.07)], [z[0] + w * K(0.29), z[1] + K(0.16)]], K(0.03), 0.1, 0.1), M.wet, 0.9); };
    let sp = ""; for (let i = 0; i < 12; i++) sp += blob(x + K(tw) + jit(seed * 9 + i, K(0.5)), lerp(y - K(0.1), y + K(0.5), hash(seed * 7 + i * 3)) - lf, K(0.045 + 0.04 * hash(i)), i + seed, 0.2, 6, 1.1);
    const humpS = P(hump, mix(c, M.deep, 0.35)) + P(sp, M.deep, 0.8) + S_(hump, M.ink, 7) + P(brush([[x + K(tw - 0.6), y + K(0.12) - lf], [x + K(tw - 0.28), y - K(0.19) - lf], [x + K(tw + 0.16), y - K(0.25) - lf], [x + K(tw + 0.52), y + K(0.0) - lf], [x + K(tw + 0.72), y + K(0.46)]], K(0.06), 0.1, 0.1, 0.4), M.wet, 0.9);
    const h = sealHead({ x, y, k: kk, seed, yaw: yaw + (o.look ?? 0), roll: 4 * sg * Math.sin(e * 6), t, dark: 0.62, water: false, wl: y + K(0.7), light: 0, gape: 0.16, pitch: -6, blink: 0 }); at.heads.push(h.at);
    const rim = (w) => brush([[x + w * K(0.24), y - K(0.4) - lf], [x + w * K(0.7), y - K(0.12) - lf], [x + w * K(0.99), y + K(0.36)], [x + w * K(1.06), by - K(0.16)]], K(0.06), 0.1, 0.1, 0.35), blade = (w) => brush([[x + w * K(0.5), y - K(0.1) - lf], [x + w * K(0.82), y + K(0.2)], [x + w * K(0.8), y + K(0.55)]], K(0.07), 0.1, 0.1);
    let sp = ""; for (let i = 0; i < 16; i++) sp += blob(x + jit(seed * 9 + i, K(0.9)), lerp(y, by - K(0.08), hash(seed * 7 + i * 3)), K(0.045 + 0.04 * hash(i)), i + seed, 0.2, 6, 1.1);
    return humpS + P(bd, c, 1, ` stroke="${M.ink}" stroke-width="7"`) + arm(-sg) + arm(sg) + P([-1, 1].map((w) => brush([[x + w * K(0.4), y + K(0.3)], [x + w * K(0.56), y + K(0.38)], [x + w * K(0.7), y + K(0.42)]], K(0.045), 0.1, 0.1)).join(""), M.wet, 0.8) + h.front;
  };
  s += one(772, 1120, 838, 1104, 0.95, 8, -22, 0.12, 1); s += one(690, 1210, 610, 1262, 1.12, 5, -8, 0, -1);
  const id = `M${D.x0 - wide} ${D.y0}H${D.x1 + wide}V${fy + 10}H1140V1960H-60V${fy + 10}H${D.x0 - wide}Z`; return { back: clipG(id, s), front: f, at };
}
