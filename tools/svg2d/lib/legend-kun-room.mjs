// The Kuntilanak: THE ROOM: one stilt-house room, its lamp, its moonlight, Papa's lantern through the cane. R1 (Opus 5.6), 21 Dec 2026. Geometry = legend-kun-plan.mjs, colours = legend-kun-look.mjs, props = legend-kun-props.mjs.
// ============================== USAGE ==============================
//   import * as KR from "./legend-kun-room.mjs";
//   per frame: KU.resetIds(); KU.mood(...) FIRST; const R = KR.room("LAMP", t, { lamp: 1 });
//   draw order:  R.back  -> the living shadow, clipped to R.wallClip ->  R.floor -> R.mid -> people -> R.front -> R.light -> KU.grade() KU.vignette() KU.grain()
//     back   night outside, walls, roof, window, door, the lamp pool on the wall, moon / lantern stripes on the wall      floor  slats, gaps, mat, floor light
//     mid    post, shelf + its things, table + lamp, stove, jar (all of it stands BEHIND the people and IN FRONT of the wall shadow)      front  what stands before the people (dark foreground, empty in most views)
//     light  the lamp's glow in the air + dust (screen blend, soft)       wallClip  path d (screen px) of the bare wall where the shadow may fall (never over the window or the floor)
//     at(name) -> { x, y, k, s } (k = px per hh, s = px per cm): "flame" "lampTop" (smoke starts here) "table" "tin" "shelf" "cup" "hat" "emptyPeg" "window" "moon" "slit" (middle of the door opening) "handle" (inside latch of the door leaf, moves with it) "leaf" (its free edge)
//        "lantern" (Papa's light on the river) "pool" (+ r px: the lit circle on the wall) "gap" (the wide floor gap) "corner" (floor of the NW corner) "beam" (under the eave beam above x 200) or any [x, y, h] in cm.       cam  the camera.
//   o: lamp 0..1 (default 1; 0 = out: no pool, no flame)   dip 0..1 (the flame ducks with a tik, the pool shrinks with it)   flicker 0..1 (default 1, how much it breathes)   wind -1..1 (leans the flame)
//      stripes 0..1 moonlight through the cane (default 1 - lamp)   lantern 0..1 strength of Papa's light through the wall (default 0) + lanternSwing 0..1 (where it stands in its swing: 0 left, 1 right)
//      door 0..1 (0 shut, 0.28 = "a hand open", 1 wide)   tin "shelf" | "hand" (gone from the shelf) | "open" (SHELF view: standing open)   tinOpen 0..1 (lid)   flowers 0..3 in the cup   drift: the river lantern (default 0..1 from t)
//      mat { x0, x1, y0, y1 }: the rug lies elsewhere (the corner shots).   over: camera override, e.g. KP.push("LAMP", 1 + 0.04 * u, [540, 830]) for a slow push. bare: true = without table / shelf things (a face-only plate).
//   KR.lampPool(cam, o) -> the wall pool alone.   KR.rimFrom(view, o) -> { x, y, col, a, warm } where the light stands on screen, for the figures' rim (lamp while lamp > .3, else the moon).
//   KR.stripeMask(view, t, { kind: "moon" | "lantern", swing, amt }) -> { d, col, a, svg }: the same hard stripes ON PEOPLE; svg = the bars; put it in the person's own clip and the blend ON that group: <g clip-path="url(#body)" style="mix-blend-mode:screen">svg</g>.
// All geometry goes through the plan's camera, so every push / drift stays one solid room. t only moves leaves, cloud, flame, dust, lantern. No random, no clock. 40-170 KB per view.
import * as KU from "./legend-kun-look.mjs";
import * as KP from "./legend-kun-plan.mjs";
import * as KX from "./legend-kun-props.mjs";
const { M, E, hash, mix, clamp, lerp } = KU;
const r1 = (v) => Math.round(v * 10) / 10, D = Math.PI / 180, j = (s, a = 1) => (hash(s) * 2 - 1) * a;
const fill = (d, f, a) => (d ? `<path d="${d}" fill="${f}"${a != null && a < 1 ? ` opacity="${r1(a * 100) / 100}"` : ""}/>` : "");
const line = (d, c, w, a) => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a != null && a < 1 ? ` opacity="${r1(a * 100) / 100}"` : ""}/>` : "");
const clip = (d, inner, blend) => { if (!d || !inner) return ""; const id = KU.uid("r"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}>${inner}</g>`; };      // a clipped group is isolated: its blend mode sits ON the group
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const litWall = (l = 1) => mix(M.wallLit, E.flame, 0.26 * l);       // the wall inside the pool (key-I1's honey gold)
const ratio = (want, base) => { const a = rgb(want), b = rgb(base); return "#" + a.map((v, i) => Math.round(Math.min(1, v / Math.max(1, b[i])) * 255).toString(16).padStart(2, "0")).join(""); };   // multiply colour that turns base into want
const FL = KP.FLAME;

// ---------------------------------------------------------------- the drawing context of one frame
function context(view, t, o) {
  const V = KP.VIEWS[view], cam = KP.camera(view, o.over ?? {}), lamp = clamp(o.lamp ?? 1), dip = clamp(o.dip ?? 0), fk = KX.flicker(t) * (o.flicker ?? 1);
  const L = lamp * (1 - 0.4 * dip) * (1 + 0.035 * fk);
  const seen = (q, m = 40) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, y] of q) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } return b > -m && a < 1080 + m && d > -m && c < 1920 + m; };
  const pd = (P3, abs = false) => { const q = cam.poly(P3); if (q.length < 3 || !seen(q)) return "";
    if (abs) return "M" + q.map((p) => `${r1(p[0])},${r1(p[1])}`).join("L") + "Z";
    let px = r1(q[0][0]), py = r1(q[0][1]), d = `M${px},${py}l`; for (let i = 1; i < q.length; i++) { const nx = r1(q[i][0]), ny = r1(q[i][1]), dx = r1(nx - px), dy = r1(ny - py); d += (i > 1 && dx >= 0 ? " " : "") + dx + (dy < 0 ? "" : ",") + dy; px = nx; py = ny; } return d + "Z"; };
  const ld = (A, B) => { if (cam.depth(A) < 14 || cam.depth(B) < 14) return ""; const a = cam.project(A), b = cam.project(B); if (!seen([[a.x, a.y], [b.x, b.y]], 4)) return ""; return `M${r1(a.x)},${r1(a.y)}l${r1(b.x - a.x)},${r1(b.y - a.y)}`; };
  const sAt = (P) => cam.F / Math.max(14, cam.depth(P));
  const iw = (P, cm = 0.95) => clamp(sAt(P) * cm, 3, 7.5);            // ink width of a thing at P
  // light on a face: its normal and its nearest point to the flame
  const tone = (n, c, dark, midc, lit, occ = 1, amb = 0) => { const v = [FL[0] - c[0], FL[1] - c[1], FL[2] - c[2]], d = Math.hypot(...v) || 1, nd = (v[0] * n[0] + v[1] * n[1] + v[2] * n[2]) / d, e = occ * L * (0.2 + Math.max(0, nd) * 1.35) / (1 + (d / 150) ** 2) + (1 - lamp) * (n[2] > 0.5 ? 0.62 : n[1] > 0.5 ? 0.46 : 0.36) + 0.12 + amb;
    return e < 0.5 ? mix(dark, midc, e * 2) : mix(midc, lit, (e - 0.5) * 2); };
  return { view, V, cam, t, o, lamp, dip, fk, L, pd, ld, sAt, iw, tone, seen, stripes: clamp(o.stripes ?? 1 - lamp), lantern: clamp(o.lantern ?? 0), swing: clamp(o.lanternSwing ?? 0.5) };
}
const plane = (O, U, V) => (u, v) => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v, O[2] + U[2] * u + V[2] * v];
const NW = plane([0, 0, 0], [1, 0, 0], [0, 0, 1]), WW = plane([0, 0, 0], [0, 1, 0], [0, 0, 1]), FP = plane([0, 0, 0], [1, 0, 0], [0, 1, 0]);      // north wall (x, h), west wall (y, h), floor (x, y)
const rect = (pl, u0, v0, u1, v1) => [pl(u0, v0), pl(u1, v0), pl(u1, v1), pl(u0, v1)];
const ink = (d, w, seed = 1) => { if (!d) return ""; const id = KU.uid("k"), da = Array.from({ length: 4 }, (_, i) => r1(w * (18 + 40 * hash(seed * 7 + i)))).join(" "); return `<g fill="none" stroke="${KU.INK}" stroke-linejoin="round" stroke-linecap="round"><g stroke-width="${r1(w)}"><path id="${id}" d="${d}"/></g><use href="#${id}" stroke-width="${r1(w * 1.2)}" stroke-dasharray="${da}"/></g>`; };
// wood grain on a face: broken, slightly wandering lines along u; density by how big the face is on screen
function grainLines(X, pl, u0, u1, v0, v1, seed, per = 4) {
  const n = Math.max(1, Math.min(7, Math.round(Math.abs(v1 - v0) / per))); let d = "";
  for (let i = 0; i < n; i++) { let u = u0 + (u1 - u0) * 0.12 * hash(seed + i * 5); const v = lerp(v0, v1, (i + 0.5 + j(seed + i * 3, 0.28)) / n), dir = Math.sign(u1 - u0) || 1; let q = 0;
    while ((u1 - u) * dir > 3 && q < 9) { const len = 10 + 34 * hash(seed + i * 11 + q * 7), e = u + dir * Math.min(len, Math.abs(u1 - u) - 1); d += X.ld(pl(u, v), pl(e, v + j(seed + q + i * 2, 0.35))); u = e + dir * (4 + 16 * hash(seed + i * 13 + q * 3)); q++; } }
  return d;
}
// a squared timber: only the faces we see, each in its own light, grain along its length, one ink outline
function timber(X, b, o = {}) {
  const [x0, x1, y0, y1, h0, h1] = b, C = X.cam.C, c3 = [clamp(FL[0], x0, x1), clamp(FL[1], y0, y1), clamp(FL[2], h0, h1)], seed = o.seed ?? Math.round(x0 * 3 + y0 * 7 + h0), dk = o.dark ?? M.postD, md = o.col ?? M.post, lt = o.lit ?? mix(md, M.wallLit, 0.55);
  const F = [["N", C[1] < y0, [0, -1, 0], (u, v) => [u, y0, v], x0, x1, h0, h1], ["S", C[1] > y1, [0, 1, 0], (u, v) => [u, y1, v], x0, x1, h0, h1], ["W", C[0] < x0, [-1, 0, 0], (u, v) => [x0, u, v], y0, y1, h0, h1], ["E", C[0] > x1, [1, 0, 0], (u, v) => [x1, u, v], y0, y1, h0, h1], ["B", C[2] < h0, [0, 0, -1], (u, v) => [u, v, h0], x0, x1, y0, y1], ["T", C[2] > h1, [0, 0, 1], (u, v) => [u, v, h1], x0, x1, y0, y1]];
  let s = "", all = "", g = "";
  F.forEach(([nm, vis, n, pl, u0, u1, v0, v1], i) => { if (!vis || (o.skip && o.skip.includes(nm))) return; const d = X.pd([pl(u0, v0), pl(u1, v0), pl(u1, v1), pl(u0, v1)], true); if (!d) return;
    s += fill(d, X.tone(n, c3, dk, md, lt, o.occ, o.amb)); all += d; const long = Math.abs(u1 - u0) >= Math.abs(v1 - v0);
    if (o.grain !== 0) g += long ? grainLines(X, pl, u0 + 1, u1 - 1, v0, v1, seed + i * 17, o.grain ?? 3.4) : grainLines(X, (a, c) => pl(c, a), v0 + 1, v1 - 1, u0, u1, seed + i * 17, o.grain ?? 3.4); });
  if (!all) return ""; const m = [(x0 + x1) / 2, (y0 + y1) / 2, (h0 + h1) / 2], P = X.cam.depth(m) > 20 ? m : [clamp(C[0], x0, x1), y0, clamp(C[2], h0, h1)];
  return s + line(g, dk, clamp(X.sAt(P) * 0.32, 1.3, 3), 0.75) + ink(all, o.ink ?? X.iw(P), seed);
}
// a bamboo pole between two plan points: lit back, nodes, rattan lashings
function pole(X, A, B, r, o = {}) {
  if (X.cam.depth(A) < 16 || X.cam.depth(B) < 16) return ""; const a = X.cam.project(A), b = X.cam.project(B), dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, sg = ny >= 0 ? 1 : -1, len = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]), seed = o.seed ?? 5;
  if (!X.seen([[a.x, a.y], [b.x, b.y]], 60)) return ""; const at = (u, q) => { const s = 1 / lerp(1 / a.s, 1 / b.s, u), w = u * b.z ** -1 / (u * b.z ** -1 + (1 - u) * a.z ** -1); void s; const uu = (u * a.z) / (u * a.z + (1 - u) * b.z); void w; return [a.x + dx * uu + nx * sg * q * r * lerp(a.s, b.s, uu), a.y + dy * uu + ny * sg * q * r * lerp(a.s, b.s, uu)]; };
  const pt = (u, q) => { const p = at(u, q); return `${r1(p[0])},${r1(p[1])}`; }, m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], c = o.col ?? X.tone([0, 0.8, -0.3], m, M.beamD, mix(M.beam, M.wall, 0.35), mix(M.wall, M.wallLit, 0.5)), dk = o.dark ?? M.beamD;
  const d = `M${pt(0, -1)}L${pt(1, -1)}L${pt(1, 1)}L${pt(0, 1)}Z`; let nodes = "", lash = "", lashI = "";
  for (let u = 14 + 9 * hash(seed); u < len; u += 26 + 9 * hash(seed + u)) nodes += `M${pt(u / len, -1)}L${pt((u + 0.6) / len, 1)}`;
  const step = o.lash ?? 40; if (step) for (let u = o.lash0 ?? 12; u < len; u += step) for (let q = 0; q < 3; q++) { const u0 = (u + q * 1.9) / len, u1 = (u + q * 1.9 + 1.7) / len; if (u1 < 1) { lash += `M${pt(u0, -1.22)}L${pt(u1, -1.22)}L${pt(u1, 1.22)}L${pt(u0, 1.22)}Z`; } }
  const S = lerp(a.s, b.s, 0.5), W = clamp(S * 0.85, 2.6, 6.5); lashI = lash;
  return fill(d, c) + line(`M${pt(0, 0.62)}L${pt(1, 0.62)}`, dk, r * S * 0.62, 0.8) + line(`M${pt(0, -0.45)}L${pt(1, -0.45)}`, mix(c, "#ffe0a0", 0.35), r * S * 0.28, 0.7) + line(nodes, dk, W * 0.6) + ink(d, W, seed) + (lash ? line(lashI, KU.INK, W * 0.75) + fill(lash, mix(M.hat, c, 0.15)) : "");
}
// ---------------------------------------------------------------- herringbone of split cane, true strips on the plane (never a flat pattern)
function weave(X, pl, box, o = {}) {
  const [u0, v0, u1, v1] = box, w = o.w ?? 7, q = w / Math.SQRT2, seed = o.seed ?? 1, base = o.col ?? mix(M.wall, litWall(X.lamp), X.lamp), back = o.back ?? mix(M.weave, M.wall, 0.12 * X.lamp);
  const mid = pl((u0 + u1) / 2, (v0 + v1) / 2), S = X.cam.F / Math.max(40, X.cam.depth(mid)), g = clamp(1.35 / (S * w), 0.028, 0.07), T = [[], [], [], [], []]; let mark = "", cane = "";
  const P = (a, b) => pl(u0 + (a - b) * q, v0 + (a + b) * q);
  const brick = (a0, b0, la, lb, id) => { const cu = (a0 + la / 2 - b0 - lb / 2) * q, cv = (a0 + la / 2 + b0 + lb / 2) * q, m = w * 2; if (cu < -m || cu > u1 - u0 + m || cv < -m || cv > v1 - v0 + m) return; if (o.hole && o.hole(u0 + cu, v0 + cv, m * 0.9)) return;
    const d = X.pd([P(a0 + g, b0 + g), P(a0 + la - g, b0 + g), P(a0 + la - g, b0 + lb - g), P(a0 + g, b0 + lb - g)]); if (!d) return;
    const h = hash(id * 1.31 + seed), H = la > lb; T[h < 0.42 ? (H ? 0 : 1) : h < 0.62 ? 1 : h < 0.8 ? 2 : h < 0.93 ? 3 : 4].push(d);
    const lg = (x0, x1, y) => (H ? X.ld(P(a0 + x0 * la, b0 + y), P(a0 + x1 * la, b0 + y + j(id, 0.04))) : X.ld(P(a0 + y, b0 + x0 * lb), P(a0 + y + j(id, 0.04), b0 + x1 * lb)));
    if (h > 0.55) mark += lg(0.1 + 0.4 * hash(id + 5), 0.5 + 0.4 * hash(id + 7), 0.3 + 0.4 * hash(id + 9)); if (S > 5.4) cane += lg(0.05, 0.62 + 0.3 * hash(id + 2), 0.27) + lg(0.3 * hash(id + 4), 0.95, 0.7); };
  // the exact herringbone of 1 x 3 bricks (cycle 6): rows lie from (y + 6m, y), columns stand from (y, y + 1 + 6m); a = up right, b = up left
  const aMax = Math.ceil(((u1 - u0) + (v1 - v0)) / q / 2) + 4, bMin = -Math.ceil((u1 - u0) / q / 2) - 4, bMax = Math.ceil((v1 - v0) / q / 2) + 4;
  for (let y = Math.min(bMin, -4); y <= Math.max(bMax, aMax); y++) for (let m = -Math.ceil((aMax - bMin) / 6) - 2; m <= Math.ceil((aMax - bMin) / 6) + 2; m++) { const id = (y + 90) * 61 + (m + 40) * 7; brick(y + 6 * m, y, 3, 1, id); brick(y, y + 1 + 6 * m, 1, 3, id + 3); }
  const cols = [base, mix(base, M.weave, 0.13), mix(base, mix(litWall(X.lamp), "#fff0b0", 0.12 * X.lamp), 0.12 + 0.33 * X.lamp), mix(base, M.weave, 0.27), mix(base, M.beam, 0.2 + 0.14 * X.lamp)];
  const whole = X.pd(rect(pl, u0, v0, u1, v1), true); if (!whole) return "";
  return clip(whole, fill(whole, back) + T.map((a, i) => fill(a.join(""), cols[i])).join("") + line(cane, M.weave, clamp(S * 0.13, 0.9, 2), 0.34 * clamp((S - 5.4) / 1.6)) + line(mark, M.weave, clamp(S * 0.3, 1.2, 3), 0.6));
}
// ---------------------------------------------------------------- hand-cut light shapes on a plane
function blob(X, pl, cu, cv, ru, rv, seed, n = 26, amp = 0.035) {
  const P = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = 1 + j(seed + i * 1.7, amp); return pl(cu + Math.cos(a) * ru * r, cv + Math.sin(a) * rv * r); }), q = X.cam.poly(P); return q.length > 3 && X.seen(q) ? KU.smoothPath(q, true) : ""; }
const evenodd = (outer, hole, col, a) => (a > 0.004 && outer ? clip(outer, `<path d="${outer}${hole}" fill-rule="evenodd" fill="${col}" opacity="${r1(a * 100) / 100}"/>`, "multiply") : "");
export const POOL = { N: { u: 258, v: 166, r: 92 }, W: { u: 96, v: 112, r: 88 } };          // the lit circle on the north wall (key-I1), and the lamp's weaker one on the west wall
function poolShade(X, pl, wallD, p, k = 1) {      // the wall is woven in its LIT colours; the dark outside the pool is multiplied on: the weave stays crisp in both
  const l = clamp(X.L * k), br = 1 + 0.012 * X.fk - 0.2 * X.dip, dr = clamp((KU.threat() - 0.15) / 0.45), dkn = ratio(mix(M.wall, M.wallD, 0.12 + 0.3 * dr), litWall()), vio = ratio(mix(M.wallD, M.beamD, 0.3 * dr), litWall()); if (l < 0.01 && X.lamp < 0.01) return "";
  const b1 = blob(X, pl, p.u, p.v, p.r * br, p.r * br * 1.02, 11), b2 = blob(X, pl, p.u + 6, p.v - 10, p.r * 1.42 * br, p.r * 1.36 * br, 47), b0 = blob(X, pl, p.u + 9, p.v - 16, p.r * 0.72 * br, p.r * 0.7 * br, 83);
  const c = X.cam.project(pl(p.u, p.v - 6)), R = p.r * 2.7 * c.s, id = KU.uid("v");
  return evenodd(wallD, b1, dkn, 0.92 * X.lamp) + evenodd(wallD, b2, dkn, 0.5 * X.lamp) + (b0 ? `<path d="${b0}" fill="${E.flame}" opacity="${r1(9 * l) / 100}" style="mix-blend-mode:screen"/>` : "")
    + `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${r1(c.x)}" cy="${r1(c.y)}" r="${r1(R)}"><stop offset=".3" stop-color="${vio}" stop-opacity="0"/><stop offset=".62" stop-color="${vio}" stop-opacity="${r1((48 + 22 * dr) * X.lamp) / 100}"/><stop offset="1" stop-color="${vio}" stop-opacity="${r1(95 * X.lamp) / 100}"/></radialGradient><path d="${wallD}" fill="url(#${id})" style="mix-blend-mode:multiply"/>`;
}
export function lampPool(view, t = 0, o = {}) { const X = context(view, t, o); return poolShade(X, NW, X.pd(rect(NW, 0, 0, 480, 262), true), POOL.N); }
// ---------------------------------------------------------------- moon stripes (hard, slanted, key-I8) and Papa's lantern
const BARS_N = [[176, 214, 92, 5], [196, 176, 60, 3.4], [268, 236, 84, 5.2], [182, 130, 104, 5.6], [300, 190, 96, 4.6], [288, 118, 70, 3.8], [204, 74, 84, 5], [330, 92, 110, 5.4], [4, 172, 60, 4.6], [22, 58, 52, 4.4], [392, 236, 80, 4.6]];
const BARS_W = [[2, 180, 60, 4.4], [70, 184, 66, 4.6], [22, 170, 84, 5.4], [6, 132, 62, 4.6], [30, 104, 88, 5.6], [2, 70, 70, 4.6], [52, 44, 78, 5]];
const bar = (X, pl, u, v, len, th, sl, i) => { const du = len * Math.cos(sl), dv = -len * Math.sin(sl), c = 1 + 2.4 * hash(i), e = 1 + 2.4 * hash(i + 5); return X.pd([pl(u + c, v), pl(u + du + e, v + dv), pl(u + du - e, v + dv - th * 1.1), pl(u - c, v - th)], true); };
function stripesOn(X, pl, bars, wall) { if (X.stripes < 0.02 || !wall) return ""; const br = 0.9 + 0.1 * Math.sin(X.t * 0.5); let d = "", core = ""; bars.forEach(([u, v, l, th], i) => { d += bar(X, pl, u, v, l, th, 27 * D, i); core += bar(X, pl, u + 6, v - 3.4 - th * 0.12, l * 0.72, th * 0.42, 27 * D, i + 40); });
  return clip(wall, fill(d, M.stripe, 0.52 * X.stripes * br) + fill(core, mix(M.stripe, "#ffffff", 0.3), 0.42 * X.stripes * br)); }
const swingU = (s) => lerp(10, 430, s);     // where the lantern's light stands on the wall, cm
function lanternOn(X, pl, wall, off = 0) { if (X.lantern < 0.02 || !wall) return ""; const c = swingU(X.swing) + off, sl = (0.5 - X.swing) * 58; let s = "";
  for (let i = -6; i <= 6; i++) { const u = c + i * 17 + j(i + 9, 4), e = Math.exp(-((i / 4.2) ** 2)), th = 4.4 + 3.4 * hash(i + 20), h0 = 14 + 30 * hash(i + 31), h1 = 240 - 36 * hash(i + 41), lean = sl * (h1 - h0) / 240 + i * 2.2; s += fill(X.pd([pl(u, h0), pl(u + th, h0 + 3), pl(u + th + lean, h1), pl(u + lean + 0.6, h1 - 5)], true), "#ffbe66", 0.8 * e * X.lantern); }
  return clip(wall, fill(blob(X, pl, c, 130, 104, 116, 5), "#ff9f3a", 0.2 * X.lantern) + s); }

// ---------------------------------------------------------------- the night outside
function leaf(p0, ang, len, wd, sway, seed, cols, bk = 1) {    // a banana leaf: broad blade, torn cuts, a pale rim, a bent midrib
  const a = ang + sway, bend = (0.62 + 0.2 * hash(seed)) * bk, P = (u, q) => { const an = a + (u - 0.2) * bend * (ang > -Math.PI / 2 ? 1 : -1), r = u * len; const x = p0[0] + Math.cos(a) * r * (1 - 0.18 * u * u) + (Math.cos(an) - Math.cos(a)) * r * 0.6, y = p0[1] + Math.sin(a) * r * (1 - 0.18 * u * u) + (Math.sin(an) - Math.sin(a)) * r * 0.6; return [x - Math.sin(an) * q, y + Math.cos(an) * q]; };
  const hw = (u) => wd * Math.sin(Math.PI * Math.min(1, 0.06 + u * 0.96) ** 0.72) ** 0.8, pt = (p) => `${r1(p[0])},${r1(p[1])}`, half = (sg) => { let d = `M${pt(P(0, 0))}`; const N = 9; for (let i = 1; i <= N; i++) { const u = i / N, cut = i < N && hash(seed + i * 3 + sg) > 0.45; d += `L${pt(P(u, sg * hw(u)))}`; if (cut) d += `L${pt(P(u - 0.055, sg * hw(u) * 0.36))}L${pt(P(u + 0.03, sg * hw(u + 0.03) * 0.98))}`; } d += `L${pt(P(1.02, 0))}`; for (let i = N; i >= 0; i--) d += `L${pt(P(i / N, 0))}`; return d + "Z"; };
  const A = half(1), B = half(-1); let v = ""; for (let i = 1; i < 12; i++) { const u = i / 12; v += `M${pt(P(u - 0.05, 0))}L${pt(P(u, hw(u) * 0.84))}M${pt(P(u - 0.05, 0))}L${pt(P(u, -hw(u) * 0.84))}`; }
  const rib = `M${pt(P(-0.25, 0))}` + [0.1, 0.3, 0.5, 0.7, 0.85, 1].map((u) => `L${pt(P(u, 0))}`).join("");
  return fill(A, cols[0]) + fill(B, cols[1]) + line(v, cols[2], wd * 0.035, 0.7) + line(B, cols[3], wd * 0.07, 0.9) + ink(A + B, clamp(wd * 0.06, 2.4, 5), seed) + line(rib, cols[3], wd * 0.09);
}
function nightWindow(X) {
  const { pd, cam, t } = X, W = KP.WINDOW, d = pd(rect(NW, W.x0, W.h0, W.x1, W.h1), true); if (!d) return "";
  const B = plane([0, -70, 0], [1, 0, 0], [0, 0, 1]), s = X.sAt(B(120, 120)), s0 = X.sAt([120, -14, 120]), q0 = (u, v) => { const p = cam.project([u, -14, v]); return [p.x, p.y]; }, q = (u, v) => { const p = cam.project(B(u, v)); return [p.x, p.y]; }, band = (h, c) => { const P = []; for (let i = 0; i <= 8; i++) P.push(B(40 + i * 22, h + j(i + h, 3))); P.push(B(216, -40), B(40, -40)); return fill(pd(P, true), c); };
  const mo = cam.project([X.view === "LAMP" ? 131 : 120, 0, 160]), R = 8.2 * X.sAt([120, 0, 120]), m = `${r1(mo.x)},${r1(mo.y)}`;
  const moonP = KU.smoothPath(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, r = R * (1 + j(i + 3, 0.018)); return [mo.x + Math.cos(a) * r, mo.y + Math.sin(a) * r]; })), gid = KU.uid("m");
  const cl = (y, w, ph, a) => { const x = mo.x + Math.sin(t * 0.05 + ph) * R * 0.9 + ph * R * 0.4, yy = mo.y + y * R; return `<path d="M${r1(x - w * R)},${r1(yy)}q${r1(w * R * 0.5)},${r1(-R * 0.22)} ${r1(w * R)},${r1(-R * 0.06)}t${r1(w * R)},${r1(R * 0.02)}q${r1(-w * R * 0.6)},${r1(R * 0.24)} ${r1(-w * R)},${r1(R * 0.14)}t${r1(-w * R)},${r1(-R * 0.1)}Z" fill="${mix(M.night2, M.moonDisc, 0.3)}" opacity="${a}"/>`; };
  let far = ""; for (let i = 0; i < 9; i++) { const [x, y] = q(52 + i * 19, 92 + 13 * hash(i + 60)), r = s * (9 + 7 * hash(i + 70)); for (let f = 0; f < 6; f++) { const a = -Math.PI * (0.08 + 0.17 * f) + j(i * 7 + f, 0.1); far += `M${r1(x - 2)},${r1(y)}q${r1(Math.cos(a) * r * 0.5)},${r1(Math.sin(a) * r * 0.75)} ${r1(Math.cos(a) * r)},${r1(Math.sin(a) * r * 0.62)}q${r1(-Math.cos(a) * r * 0.55)},${r1(r * 0.03)} ${r1(-Math.cos(a) * r + 4)},${r1(-Math.sin(a) * r * 0.62)}Z`; } }
  const sw = (ph, a = 0.035) => Math.sin(t * 1.15 + ph) * a + Math.sin(t * 2.3 + ph * 2) * a * 0.35, G = (l) => [mix(M.leaf, M.leafD, l), mix(M.leafD, M.leaf, 0.35 * (1 - l)), M.leafD, mix(M.leafLit, M.leafD, l * 0.7)];
  const L = [[[97, 50], -80, 104, 13, 0.4, 5, 0.42, 0.45], [[128, 52], -97, 86, 12, 5.1, 41, 0.25, 0.4], [[172, 74], -118, 70, 10, 2.2, 9, 0.55], [[104, 56], -66, 104, 15, 1.1, 14, 0.12], [[150, 60], -128, 82, 13, 3.6, 33, 0.3], [[96, 62], -22, 78, 13, 3.1, 21, 0]];
  const stars = [[92, 170], [140, 160], [150, 140], [104, 148], [128, 176], [146, 172]].map(([u, v], i) => { const p = q(u, v); return `M${r1(p[0])},${r1(p[1])}l${2 + i % 2},1l-1,2l-2,-1Z`; }).join("");
  return clip(d, fill(d, M.night) + band(150, mix(M.night, M.night2, 0.35)) + band(122, mix(M.night, M.night2, 0.7)) + band(100, M.night2) + fill(stars, M.moonDisc, 0.7) + `<radialGradient id="${gid}"><stop offset=".3" stop-color="${M.moonDisc}" stop-opacity=".5"/><stop offset="1" stop-color="${M.moonDisc}" stop-opacity="0"/></radialGradient><circle cx="${r1(mo.x)}" cy="${r1(mo.y)}" r="${r1(R * 2.2)}" fill="url(#${gid})"/>`
    + fill(moonP, M.moonDisc) + clip(moonP, `<path d="M${m}m${r1(-R * 0.5)},${r1(-R * 0.3)}q${r1(R * 0.3)},${r1(-R * 0.3)} ${r1(R * 0.5)},${r1(R * 0.1)}t${r1(-R * 0.3)},${r1(R * 0.35)}ZM${m}m${r1(R * 0.2)},${r1(R * 0.4)}q${r1(R * 0.3)},${r1(-R * 0.2)} ${r1(R * 0.4)},${r1(R * 0.1)}t${r1(-R * 0.4)},${r1(R * 0.2)}Z" fill="${mix(M.moonDisc, M.night2, 0.3)}" opacity=".6"/>`)
    + cl(0.35, 2.1, 0.3, 0.8) + cl(-0.75, 1.5, -0.8, 0.55) + cl(1.5, 1.8, 1.2, 0.6) + fill(far, mix(M.leafD, M.night, 0.62)) + L.map(([b, a, l, w, ph, sd, dk, bk]) => leaf(q0(...b), a * D, l * s0, w * s0, sw(ph), sd, G(dk), bk)).join(""));
}
function doorAng(o) { return clamp(o.door ?? 0) * KP.DOOR.max * D; }
function nightDoor(X) {
  const { pd, cam, t } = X, O = KP.DOOR, d = pd(rect(WW, O.y0, 0, O.y1, O.h), true); if (!d) return "";
  const hz = cam.project([-9000, 176, cam.C[2]]).y, L = lanternAt(X), xs = (f) => f * 1080, s = X.sAt([-14, 160, 40]);
  let trees = `M-20,${r1(hz + 30)}`; for (let i = 0; i <= 64; i++) trees += `L${r1(xs(i / 64))},${r1(hz - 34 - 26 * hash(i + 5) - 22 * Math.abs(Math.sin(i * 0.7)))}`; trees += `L1100,${r1(hz + 30)}Z`;
  let rip = ""; for (let i = 0; i < 26; i++) { const y = hz + 34 + i * i * 1.15, x = xs(hash(i + 90)) + Math.sin(t * 0.8 + i) * 7, w = 24 + i * 5; rip += `M${r1(x)},${r1(y)}q${r1(w * 0.5)},-3 ${r1(w)},0`; }
  let refl = ""; for (let i = 0; i < 6; i++) refl += `M${r1(L.x - (22 - i * 2) + Math.sin(t * 2 + i * 1.4) * 5)},${r1(L.y + 42 + i * 20)}h${r1(42 - i * 4.4)}`;
  const g = KU.uid("m"), pl2 = (y, h0, h1, r) => { const a = cam.project([-16, y, h0]), b = cam.project([-20, y, h1]), w = r * a.s; const dd = `M${r1(a.x - w)},${r1(a.y)}L${r1(b.x - w)},${r1(b.y)}Q${r1(b.x)},${r1(b.y - w * 1.2)} ${r1(b.x + w)},${r1(b.y)}L${r1(a.x + w)},${r1(a.y)}Z`; return fill(dd, mix(M.beam, M.night2, 0.45)) + line(`M${r1(a.x + w * 0.45)},${r1(a.y)}L${r1(b.x + w * 0.45)},${r1(b.y)}`, mix(M.night2, M.moonDisc, 0.35), w * 0.4, 0.8) + ink(dd, clamp(s * 0.5, 3, 6), 7); };
  let stars = ""; for (let i = 0; i < 16; i++) { const x = i % 2 ? xs(0.38 + 0.12 * hash(i + 7)) : xs(hash(i + 7)), y = hz - 130 - 700 * hash(i + 27); stars += `M${r1(x)},${r1(y)}l3,1l-1,3l-3,-1Z`; }
  const sill = [pd(rect(FP, -14, O.y0, 0, O.y1), true)];
  return clip(d, fill(d, M.night) + fill(`M0,${r1(hz - 420)}Q300,${r1(hz - 470)} 560,${r1(hz - 430)}T1080,${r1(hz - 440)}V${r1(hz + 60)}H0Z`, mix(M.night, M.night2, 0.45)) + fill(`M0,${r1(hz - 190)}Q260,${r1(hz - 220)} 540,${r1(hz - 200)}T1080,${r1(hz - 205)}V${r1(hz + 60)}H0Z`, M.night2) + fill(stars, M.moonDisc, 0.75) + fill(trees, mix(M.leafD, M.night, 0.6)) + `<rect x="0" y="${r1(hz + 22)}" width="1080" height="1500" fill="${M.river}"/>` + line(rip, mix(M.river, M.night2, 0.8), 3, 0.8)
    + line(refl, E.flame, 7, 0.75) + `<radialGradient id="${g}"><stop offset="0" stop-color="${E.flame}" stop-opacity=".75"/><stop offset="1" stop-color="${E.halo}" stop-opacity="0"/></radialGradient><circle cx="${r1(L.x)}" cy="${r1(L.y)}" r="94" fill="url(#${g})"/>` + fill(KU.smoothPath(Array.from({ length: 10 }, (_, i) => [L.x + Math.cos(i * 0.628) * 23 * (1 + j(i, 0.05)), L.y + Math.sin(i * 0.628) * 26 * (1 + j(i + 4, 0.05))])), E.flame) + fill(`M${r1(L.x - 9)},${r1(L.y + 9)}q9,11 18,0q0,-16 -9,-25q-9,9 -9,25Z`, E.flameCore)
    + [4, 26].map((h) => { const p = pd([[-18, O.y0 - 2, h], [-18, O.y1, h], [-18, O.y1, h + 4.4], [-18, O.y0 - 2, h + 4.4]], true); return fill(p, mix(M.beam, M.night2, 0.4)) + ink(p, clamp(s * 0.4, 3, 5), 8); }).join("") + pl2(O.y0 + 11.5, -40, 52, 3) + pl2(O.y1 - 9, -40, 52, 3) + fill(sill[0], mix(M.floorD, M.night2, 0.3)));
}
function lanternAt(X) { const q = X.cam.project(KP.RIVER.lantern), dr = (X.o.drift ?? 0.5 + 0.5 * Math.sin(X.t * 0.35)); return { x: q.x - 12 + 24 * dr + Math.sin(X.t * 1.7) * 1.5, y: q.y + Math.sin(X.t * 1.3) * 3, s: q.s }; }
function doorLeaf(X) {
  const O = KP.DOOR, a = doorAng(X.o), Ln = O.y1 - O.y0 - 1, dir = [Math.sin(a), -Math.cos(a)], nr = [Math.cos(a), Math.sin(a)], pl = (u, v, z = 0) => [dir[0] * u + nr[0] * z, O.hinge + dir[1] * u + nr[1] * z, v], T = 3.6, mid = pl(Ln / 2, 90), S = X.iw(mid, 0.6);
  const vis = (n, p) => (X.cam.C[0] - p[0]) * n[0] + (X.cam.C[1] - p[1]) * n[1] > 0, inner = vis(nr, pl(Ln / 2, 90, T)), z = inner ? T : 0, f = (u, v) => pl(u, v, z), N3 = inner ? [nr[0], nr[1], 0] : [-nr[0], -nr[1], 0], c = X.tone(N3, mid, M.shelf, mix(M.shelf, M.tableLit, 0.35), mix(M.table, M.tableLit, 0.75));
  let s = "", all = "", g = ""; const n = 4; for (let i = 0; i < n; i++) { const u0 = i * Ln / n, u1 = (i + 1) * Ln / n, d = X.pd(rect(f, u0, 1.5, u1, O.h - 1), true); s += fill(d, mix(c, i % 2 ? M.tableD : M.tableLit, 0.08 + 0.1 * hash(i + 3))); all += d; g += grainLines(X, (p, q) => f(q, p), 4, O.h - 4, u0 + 0.6, u1 - 0.6, 200 + i * 9, 3.2); }
  s += line(g, M.tableD, clamp(X.sAt(mid) * 0.22, 1.4, 3), 0.75) + ink(all, S, 31);
  if (inner) for (const h of [26, 88, 150]) { const d = X.pd([pl(2, h - 5, T + 1.6), pl(Ln - 3, h - 5, T + 1.6), pl(Ln - 3, h + 5, T + 1.6), pl(2, h + 5, T + 1.6)], true), b = X.pd([pl(2, h - 5, T + 1.6), pl(Ln - 3, h - 5, T + 1.6), pl(Ln - 3, h - 6.6, T), pl(2, h - 6.6, T)], true); let nl = ""; for (let i = 0; i < 4; i++) { const p = X.cam.project(pl((i + 0.5) * Ln / 4, h + 1, T + 1.6)); nl += `M${r1(p.x - 3)},${r1(p.y)}l3,-3l3,3l-3,3Z`; }
    s += fill(b, KU.INK, 0.45) + fill(d, mix(c, M.tableLit, 0.12)) + line(grainLines(X, (u, v) => pl(u, v, T + 1.6), 4, Ln - 5, h - 4, h + 4, 300 + h, 3), M.tableD, clamp(X.sAt(mid) * 0.22, 1.4, 3), 0.75) + ink(d, S, h) + fill(nl, E.nail) + line(nl, KU.INK, 1.6); }
  const ed = vis(dir, pl(Ln, 90)) ? X.pd([pl(Ln, 1.5, 0), pl(Ln, 1.5, T), pl(Ln, O.h - 1, T), pl(Ln, O.h - 1, 0)], true) : ""; if (ed) s += fill(ed, a > 0.05 ? mix(M.tableD, M.night2, 0.25) : M.tableD) + ink(ed, S, 37);
  if (inner) { const hd = X.pd([pl(Ln - 7.6, 84, T + 4), pl(Ln - 4, 84, T + 4), pl(Ln - 4, 102, T + 4), pl(Ln - 7.6, 102, T + 4)], true), hs = X.pd([pl(Ln - 4, 84, T + 4), pl(Ln - 4, 84, T), pl(Ln - 4, 102, T), pl(Ln - 4, 102, T + 4)], true); s += fill(hs, M.tableD) + fill(hd, mix(c, M.matEdge, 0.35)) + ink(hs + hd, S, 39); }
  return { svg: s, handle: pl(Ln - 6, 93, T + 5), edge: pl(Ln, 90, T / 2) };
}

// ---------------------------------------------------------------- the roof: rafters under palm thatch, hip at the corner
function roof(X) {
  const sl = 0.54, N = (x, y, z = 0) => [x, y, 262 + sl * y - z], Wp = (y, x, z = 0) => [x, y, 262 + sl * x - z], parts = []; let base = "", th = "", th2 = "", lath = "", rf = "", rfI = "", rfS = "";
  const side = (P, len, seed) => { base += X.pd([P(0, 0), P(len, 0), P(len, 200), P(200, 200)], true);
    for (let i = 0; i < 90; i++) { const v = 4 + 150 * hash(seed + i * 3), u = v + 4 + (len - v) * hash(seed + i * 5), l = 10 + 16 * hash(seed + i * 7), k = j(seed + i, 5), d = X.pd([P(u, v), P(u + 4.5, v), P(u + 5 + k, v + l), P(u + 1 + k, v + l)]); if (i % 3) th += d; else th2 += d; }
    for (let v = 16; v < 190; v += 25) lath += X.pd([P(v, v, 1), P(len, v, 1), P(len, v + 3.6, 1), P(v, v + 3.6, 1)], true);
    for (let u = 26; u < len; u += 37) { const m = Math.min(u, 200); rf += X.pd([P(u - 3.6, 0, 7), P(u + 3.6, 0, 7), P(u + 3.6, m, 7), P(u - 3.6, m, 7)], true); const sg = X.cam.C[P === N ? 0 : 1] > u ? 3.6 : -3.6; rfS += X.pd([P(u + sg, 0, 7), P(u + sg, m, 7), P(u + sg, m, 0), P(u + sg, 0, 0)], true); } };
  side(N, 480, 11); side(Wp, 400, 57); void parts; void rfI;
  const lit = X.tone([0, 0.4, -0.9], [258, 30, 262], M.beamD, M.beam, mix(M.beam, M.wall, 0.75)), hip = X.pd([[-4, 4, 255], [4, -4, 255], [204, 196, 363], [196, 204, 363]], true), S = clamp(X.cam.F / 300 * 0.8, 3, 5);
  // o.over22 = v: everything above the lath at v once more, to lie IN FRONT of someone who shoots up between the rafters (room().rafters)
  if (X.o.over22) { const v = X.o.over22, Pd = (P, len) => X.pd([P(v, v, 1), P(len, v, 1), P(len, 210, 1), P(210, 210, 1)], true); X.rafters = clip(Pd(N, 480) + Pd(Wp, 400), `<rect width="1080" height="1920" fill="${mix(M.beamD, KU.INK, 0.7)}" opacity=".5"/>` + fill(lath, mix(M.thatch, M.beam, 0.4)) + line(lath, KU.INK, S * 0.6) + fill(rfS, M.beamD) + line(rfS, KU.INK, S * 0.7) + fill(rf, lit) + ink(rf, S, 9)) + fill(hip, M.beam) + ink(hip, S * 1.2, 10); }
  return fill(base, mix(M.beamD, KU.INK, 0.45)) + fill(th, M.thatch, 0.55) + fill(th2, mix(M.thatch, M.beam, 0.6), 0.6) + fill(lath, mix(M.thatch, M.beam, 0.4)) + line(lath, KU.INK, S * 0.6) + fill(rfS, M.beamD) + line(rfS, KU.INK, S * 0.7) + fill(rf, lit) + ink(rf, S, 9) + fill(hip, M.beam) + ink(hip, S * 1.2, 10);
}
function lattice(X, pl, u0, u1, h0, h1, seed) {     // the air gap above the header: dark roof space behind crossed cane
  const d = X.pd(rect(pl, u0, h0, u1, h1), true); if (!d) return ""; let a = "", b = ""; const H = h1 - h0; for (let u = u0 - H; u < u1; u += 15) { a += X.pd([pl(u, h0), pl(u + 3.4, h0), pl(u + H + 3.4, h1), pl(u + H, h1)], true); b += X.pd([pl(u + H, h0), pl(u + H + 3.4, h0), pl(u + 3.4, h1), pl(u, h1)], true); }
  const c = X.tone([0, 1, 0], pl(clamp(258, u0, u1), h0), M.beamD, M.beam, M.wall), S = clamp(X.sAt(pl((u0 + u1) / 2, h0)) * 0.6, 2.4, 5); void seed;
  return clip(d, fill(d, mix(M.beamD, KU.INK, 0.6)) + fill(b, mix(c, M.beamD, 0.45)) + line(b, KU.INK, S) + fill(a, c) + line(a, KU.INK, S));
}

// ---------------------------------------------------------------- walls
function northWall(X) {
  const W = KP.WINDOW, P0 = KP.POSTN.x, hole = (u, v, m) => u > W.x0 + m && u < W.x1 - m && v > W.h0 + m && v < W.h1 - m, all = X.pd(rect(NW, 0, 0, 480, 262), true); if (!all) return { svg: "", d: "" };
  let s = weave(X, NW, [P0, 4, 480, 262], { seed: 3 }) + weave(X, NW, [0, 60, P0, 192], { seed: 71, hole }) + lattice(X, NW, 0, P0, 200, 256, 5);
  // under the window: narrower cane between upright laths, two bamboo rails
  s += weave(X, NW, [0, 4, P0, 64], { seed: 23, w: 5, col: mix(M.wall, M.wallLit, 0.55 * X.lamp) });
  let up = ""; for (let x = 4; x < P0; x += 26) up += X.pd(rect(NW, x, 4, x + 4.4, 64), true); s += fill(up, mix(M.beam, M.wall, 0.4)) + line(up, KU.INK, clamp(X.sAt([80, 0, 40]) * 0.55, 2.4, 5));
  s += poolShade(X, NW, all, POOL.N) + stripesOn(X, NW, BARS_N, X.pd(rect(NW, 0, 0, 480, 250), true)) + lanternOn(X, NW, all);
  s += pole(X, [0, 3, 20], [P0, 3, 20], 2.6, { seed: 4, lash: 52, lash0: 20 }) + pole(X, [0, 3, 46], [P0, 3, 46], 2.6, { seed: 6, lash: 52, lash0: 34 });
  s += timber(X, [0, 480, 0, 5, 0, 11], { seed: 12, col: M.beam, dark: M.beamD });
  return { svg: s, d: all };
}
function windowFrame(X) {
  const W = KP.WINDOW, o = { dark: M.frameD, col: M.frame, lit: mix(M.frame, M.leafLit, 0.6), grain: 2.6 }; let s = "";
  // the left shutter lies flat on the wall, the right one is folded back outside
  const sh = X.pd(rect(NW, W.x0 - 37, W.h0 + 1, W.x0 - 2, W.h1 - 1), true); if (sh) { let sl = ""; for (let h = W.h0 + 10; h < W.h1 - 12; h += 7.5) sl += X.pd(rect(NW, W.x0 - 32, h, W.x0 - 7, h + 5), true); const S = clamp(X.sAt([68, 0, 120]) * 0.7, 3, 6); s += fill(sh, M.shutter) + line(grainLines(X, (a, b) => NW(b, a), W.h0 + 3, W.h1 - 3, W.x0 - 36, W.x0 - 3, 61, 9), M.shutterD, 2, 0.8) + fill(sl, M.shutterD) + line(sl, KU.INK, S * 0.5) + ink(sh, S, 62); }
  s += timber(X, [0, KP.POSTN.x, 0, 8, 186, 200], { seed: 21, col: M.beam, dark: M.beamD }) + timber(X, [W.x0 - 8, W.x1 + 3, 0, 9, W.h0 - 8, W.h0], { seed: 22, col: M.beam, dark: M.beamD });
  s += timber(X, [W.x0 - 5, W.x0, 0, 5, W.h0, W.h1 + 5], o) + timber(X, [W.x1 - 5, W.x1 + 1, -4, 5, W.h0, W.h1 + 5], o) + timber(X, [W.x0 - 5, W.x1 + 1, 0, 6, W.h1, W.h1 + 7], o);
  return s;
}
function westWall(X) {
  const O = KP.DOOR, all = X.pd(rect(WW, 0, 0, 400, 262), true); if (!all) return { svg: "", d: "", handle: null }; const hole = (u, v, m) => u > O.y0 + m && u < O.y1 - m && v < O.h - m;
  let s = weave(X, WW, [0, 4, 400, 192], { seed: 131, hole, w: 6.4 }) + lattice(X, WW, 0, 400, 200, 256, 9) + poolShade(X, WW, all, POOL.W, 0.8) + stripesOn(X, WW, BARS_W, X.pd(rect(WW, 0, 0, 400, 186), true)) + lanternOn(X, WW, all, 40) + nightDoor(X);
  s += timber(X, [0, 5, 0, O.y0 - 7, 0, 11], { seed: 13, col: M.beam, dark: M.beamD }) + timber(X, [0, 5, O.y1 + 7, 400, 0, 11], { seed: 14, col: M.beam, dark: M.beamD }) + timber(X, [0, 8, 0, 400, 186, 200], { seed: 15, col: M.beam, dark: M.beamD });
  const jb = { col: M.post, dark: M.postD }; s += timber(X, [0, 7, O.y0 - 7, O.y0, 0, O.h + 8], { ...jb, seed: 16 }) + timber(X, [0, 7, O.y1, O.y1 + 7, 0, O.h + 8], { ...jb, seed: 17 }) + timber(X, [0, 7, O.y0 - 7, O.y1 + 7, O.h, O.h + 9], { ...jb, seed: 18 });
  const L = doorLeaf(X); return { svg: s, leaf: L.svg, d: all, handle: L.handle, edge: L.edge };
}
function plates(X) {       // the wall plate, the bamboo pole tied under it, the tie beams, the corner post
  let s = ""; const bm = { col: M.beam, dark: M.beamD };
  s += timber(X, [0, 12, 0, 400, 256, 271], { ...bm, seed: 26 }) + timber(X, [0, 480, 0, 12, 256, 271], { ...bm, seed: 25 }) + pole(X, [172, 13, 252], [480, 13, 252], 2.7, { seed: 8, lash: 38, lash0: 14 });
  if (X.view !== "LAMP") for (const x of [250, 440]) s += timber(X, [x - 6, x + 6, 10, 200, 262, 276], { ...bm, seed: 27 + x });
  if (X.cam.depth([6, 6, 100]) > 60) s += timber(X, [0, 10, 0, 10, 0, 258], { col: M.post, dark: M.postD, seed: 28 });
  return s;
}
// ---------------------------------------------------------------- floor and mat
function floor(X) {
  const base = X.pd(rect(FP, 0, 0, 480, 400), true); if (!base) return ""; const T = [[], [], [], []]; let gr = "", edge = "", nails = "", nailsL = "", joint = "", node = "", gaps = "", hiS = "", shS = ""; const cD = X.cam.depth, nl = 1 - X.lamp;
  const cols = [mix(M.floor, M.floorLit, 0.75 * X.lamp + 0.2 * nl), mix(M.floor, M.floorLit, 0.45 * X.lamp + 0.08 * nl), mix(mix(M.floor, M.floorLit, 0.6 * X.lamp), M.floorD, 0.22 * X.lamp), mix(M.floor, M.floorLit, 0.95 * X.lamp + 0.3 * nl)];
  KP.SLATS.forEach((l, i) => {
    let x = -40 - 80 * hash(i + 2); const big = X.sAt([X.cam.C[0], l.y0, 0]) > 20; if (!X.pd(rect(FP, 0, l.y0, 480, l.y1), true)) return;
    while (x < 480) { const e = x + 130 + 120 * hash(i * 7 + x), d = X.pd(rect(FP, Math.max(0, x + 0.25), l.y0, Math.min(480, e - 0.25), l.y1), true); if (d) T[Math.floor(hash(i * 5 + x) * 4)].push(d); for (const jx of [x + 3, e - 3]) for (const q of [0.28, 0.72]) { const P = FP(jx, lerp(l.y0, l.y1, q)); if (jx < 4 || jx > 476 || cD(P) < 16) continue; const p = X.cam.project(P), a = clamp(p.s * 0.42, 1.6, 17), b = a * clamp((X.cam.C[2]) / p.z, 0.25, 0.92); if (p.x > -20 && p.x < 1100 && p.y < 1940 && p.y > 0) { nails += `M${r1(p.x - a)},${r1(p.y)}q${r1(a)},${r1(-b * 1.9)} ${r1(2 * a)},0q${r1(-a)},${r1(b * 1.9)} ${r1(-2 * a)},0Z`; if (big) nailsL += `M${r1(p.x - a * 0.5)},${r1(p.y - b * 0.35)}q${r1(a * 0.4)},${r1(-b * 0.4)} ${r1(a * 0.8)},0`; } }
      joint += X.ld(FP(e, l.y0), FP(e, l.y1)); const nd = x + 40 + 50 * hash(i * 3 + x); if (X.view === "WALL" && nd < e - 14) { node += X.pd([FP(nd, l.y0), FP(nd + 0.5, lerp(l.y0, l.y1, 0.5)), FP(nd, l.y1), FP(nd + 0.45, l.y1), FP(nd + 0.95, lerp(l.y0, l.y1, 0.5)), FP(nd + 0.45, l.y0)]); } x = e; }
    if (big) { hiS += X.pd(rect(FP, 0, l.y0 + 0.5, 480, l.y0 + 1.7), true); shS += X.pd(rect(FP, 0, l.y1 - 1.6, 480, l.y1), true); }
    if (X.view === "GAP") { const q = 196 + 58 * hash(i + 61); for (const [o, w] of [[0, 0.5], [1.5, 0.28]]) node += X.pd([FP(q + o, l.y0), FP(q + o + 0.7, l.y0 + 3), FP(q + o + 0.7, l.y1 - 3), FP(q + o, l.y1), FP(q + o + w, l.y1), FP(q + o + 0.7 + w, l.y1 - 3), FP(q + o + 0.7 + w, l.y0 + 3), FP(q + o + w, l.y0)], true); }
    gr += grainLines(X, FP, 2, 478, l.y0 + 0.8, l.y1 - 0.8, i * 13 + 5, big ? 1.5 : 3.6);
    if (l.y1 < 399) { const dy = X.cam.C[1] - l.y1 - l.g, dn = -Math.min(1.7, X.view === "GAP" || dy < 8 ? 1.7 : (X.view === "LONG" ? 2.6 : 1.5) * l.g * X.cam.C[2] / dy); edge += X.pd([[0, l.y1, 0], [480, l.y1, 0], [480, l.y1, dn], [0, l.y1, dn]], true); gaps += X.pd(rect(FP, 0, l.y1, 480, l.y1 + l.g), true); } });
  const S = X.sAt([250, 190, 0]), all = T.flat().join(""), under = X.view === "GAP" ? (() => { let u = ""; for (let i = 0; i < 40; i++) { const p = X.cam.project([120 + 220 * hash(i + 3), 60 + 90 * hash(i + 7), -70]); u += `M${r1(p.x - 30)},${r1(p.y)}q24,-5 60,0q-28,6 -60,0Z`; } return fill(u, mix(M.gap, M.night2, 0.75), 0.8); })() : "";
  let s = fill(base, M.gap) + under + T.map((a, i) => fill(a.join(""), cols[i])).join("") + fill(shS, M.floorD, 0.42) + fill(hiS, mix(M.floorLit, "#ffe0a0", 0.4 * X.lamp), 0.45) + line(gr, M.floorD, clamp(S * 0.17, 1.1, 3.4), 0.6) + fill(node, M.floorD, 0.6) + line(joint, M.gap, clamp(S * 0.35, 1.6, 6)) + fill(nails, E.nailD) + line(nailsL, E.nailL, 3, 0.8);
  // the lamp's floor light: lit colours are the base, the dark outside is multiplied on
  if (X.lamp > 0.01) { const b1 = blob(X, FP, 262, 128, 158 * (1 - 0.15 * X.dip), 116, 21), b2 = blob(X, FP, 250, 140, 232, 170, 33), dk = ratio(M.floor, M.floorLit), vio = ratio(mix(M.floorD, M.floor, 0.35), M.floorLit); s += evenodd(base, b1, dk, 0.75 * X.lamp) + evenodd(base, b2, vio, 0.75 * X.lamp); }
  if (X.stripes > 0.02) { let d = "", c = ""; [[60, 26, 150, 5], [96, 46, 190, 6.5], [40, 78, 120, 5], [150, 92, 210, 7], [20, 128, 170, 6], [120, 162, 230, 7.5], [16, 206, 130, 6], [190, 226, 190, 7], [60, 262, 220, 8]].forEach(([x, y, l, th], i) => { d += X.pd([FP(x, y), FP(x + l, y + l * 0.3), FP(x + l - th, y + l * 0.3 + th), FP(x + th * 0.6, y + th)], true); c += X.pd([FP(x + 14, y + 6.4), FP(x + l * 0.7, y + l * 0.21 + 2.4), FP(x + l * 0.7, y + l * 0.21 + 2.4 + th * 0.35), FP(x + 14, y + 6.4 + th * 0.35)], true); }); s += clip(base, fill(d, M.stripe, 0.5 * X.stripes) + fill(c, mix(M.stripe, "#ffffff", 0.3), 0.4 * X.stripes)); }
  if (X.lantern > 0.02) { const c = swingU(X.swing); let d = ""; for (let i = -4; i <= 4; i++) { const u = c + i * 20; d += X.pd([FP(u, 4), FP(u + 7, 4), FP(u + 16 + (u - 60) * 0.5, 250), FP(u + (u - 60) * 0.5, 250)], true); } s += clip(base, fill(d, "#ff9f3a", 0.42 * X.lantern)); }
  return s + (X.view === "GAP" ? "" : fill(gaps, M.gap)) + fill(edge, mix(M.floorD, M.gap, 0.35)) + line(X.view === "GAP" ? all : "", KU.INK, 6);
}
function mat(X) {
  const { x0, x1, y0, y1 } = X.o.mat ?? KP.MAT, d = X.pd(rect(FP, x0, y0, x1, y1), true); if (!d || X.view === "GAP") return ""; const S = X.sAt([240, 200, 0]), B = 15;
  let a = "", b = "", tn = "", c1 = 6.4; for (let i = 0; x0 + B + i * c1 < x1 - B; i++) for (let q = 0; y0 + B + q * c1 < y1 - B; q++) { const x = x0 + B + i * c1, y = y0 + B + q * c1, h = (i + q) % 2, e = c1; if (hash(i * 17 + q * 3) > 0.72) tn += X.pd(rect(FP, x, y, Math.min(x + e, x1 - B), Math.min(y + e, y1 - B))); for (const f of S < 7.5 ? [0] : [0, 0.5]) a += h ? X.ld(FP(x, y + f * e), FP(x + e, y + f * e)) : X.ld(FP(x + f * e, y), FP(x + f * e, y + e)); }
  const inn = X.pd(rect(FP, x0 + B, y0 + B, x1 - B, y1 - B), true), ring = (m) => X.pd(rect(FP, x0 + m, y0 + m, x1 - m, y1 - m), true); let dia = "", core = "", dots = "";
  const run = (pl, len) => { const n = Math.round(len / 17); for (let i = 0; i < n; i++) { const u = (i + 0.5) * len / n; dia += X.pd([pl(u - 6, 7.6), pl(u, 4.4), pl(u + 6, 7.6), pl(u, 10.8)], true); core += X.pd([pl(u - 2.4, 7.6), pl(u, 6.3), pl(u + 2.4, 7.6), pl(u, 8.9)], true); for (const o of [-6.4, -2.1, 2.1, 6.4]) for (const v of [2.2, 13]) dots += X.pd([pl(u + o - 1, v), pl(u + o, v - 0.7), pl(u + o + 1, v), pl(u + o, v + 0.7)]); } };
  run((u, v) => FP(x0 + u, y1 - v), x1 - x0); run((u, v) => FP(x0 + u, y0 + v), x1 - x0); run((u, v) => FP(x0 + v, y0 + B + u), y1 - y0 - 2 * B); run((u, v) => FP(x1 - v, y0 + B + u), y1 - y0 - 2 * B);
  let fr = ""; for (let y = y0 + 1; y < y1; y += 2.6) fr += X.ld(FP(x0, y), FP(x0 - 4, y + j(y, 1))) + X.ld(FP(x1, y), FP(x1 + 4, y + j(y + 3, 1)));
  const w = clamp(S * 0.55, 3, 7), sh = X.pd([[x0 - 1, y0, 0], [x1 + 1, y0, 0], [x1 + 1, y1 + 2.4, 0], [x0 - 1, y1 + 2.4, 0]], true), vio = ratio(mix(M.matD, M.mat, 0.3), M.mat);
  return line(fr, mix(M.matEdge, M.matD, 0.3), clamp(S * 0.3, 1.6, 4)) + fill(sh, KU.INK, 0.45) + fill(d, M.matD) + fill(inn, M.mat) + fill(tn, M.matPat, 0.35) + line(a + b, M.matD, clamp(S * 0.28, 1.4, 3.4), 0.85) + fill(dia, M.matEdge) + fill(core, M.matPat) + fill(dots, M.matEdge, 0.9) + line(ring(3.6) + ring(11.6), M.matPat, clamp(S * 0.3, 1.5, 3.6)) + ink(inn, w * 0.6, 71) + ink(d, w, 72)
    + (X.lamp > 0.01 ? evenodd(d, blob(X, FP, 262, 170, 124, 74, 63), vio, 0.6 * X.lamp) : "") + (X.stripes > 0.02 ? clip(d, fill([[120, 160], [186, 176], [250, 150]].map(([x, y]) => X.pd([FP(x, y), FP(x + 90, y + 27), FP(x + 84, y + 33), FP(x + 3, y + 6)], true)).join(""), M.stripe, 0.4 * X.stripes)) : "");
}
// ---------------------------------------------------------------- what stands in the room
const at2 = (X, P) => { const q = X.cam.project(P); return { x: q.x, y: q.y, k: q.s }; };
const here = (X, P, m = 160) => { if (X.cam.depth(P) < 24) return false; const q = X.cam.project(P); return q.x > -m && q.x < 1080 + m && q.y > -m && q.y < 1920 + 2 * m; };
function post(X) {
  const P = KP.POSTN, x0 = P.x - P.w / 2, x1 = P.x + P.w / 2, y = P.y + P.w / 2, F = (u, v) => [x0 + u, y, v], G = (u, v) => [x1, y - u, v], md = [P.x, y, 120]; if (X.cam.depth(md) < 20) return ""; let s = timber(X, [x0, x1, y - P.w, y, 0, 276], { seed: 91, col: M.post, dark: M.postD, lit: mix(M.post, M.wall, 0.7), grain: 2.6 }); if (!s) return "";
  const S = X.sAt(md), W = clamp(S * 0.6, 2.4, 5.5), gold = mix(M.hat, M.matEdge, 0.4); let b = "";
  for (const h of [205, 208.4, 152, 155.4, 60, 63.4]) b += X.pd(rect(F, -0.5, h, P.w + 0.5, h + 2.9), true) + X.pd(rect(G, -0.4, h, P.w, h + 2.9), true);
  s += line(b, KU.INK, W) + fill(b, gold) + line(X.ld(F(0, 207.2), F(P.w, 207.2)) + X.ld(F(0, 154.2), F(P.w, 154.2)), mix(gold, "#fff0c0", 0.5), W * 0.4);
  // the carved bud: five leaves, a small eye above (the one motif of this house, the comb has it too)
  const c = P.w / 2, pt = (u, v) => { const p = X.cam.project(F(c + u, 160 + v)); return `${r1(p.x)},${r1(p.y)}`; }, lf = (a, l, w) => { const an = a * D, q = (r, t) => pt(Math.sin(an) * r + Math.cos(an) * t, Math.cos(an) * r - Math.sin(an) * t); return `M${q(0.8, 0)}C${q(l * 0.35, w)} ${q(l * 0.75, w)} ${q(l, 0)}C${q(l * 0.75, -w)} ${q(l * 0.35, -w)} ${q(0.8, 0)}Z`; };
  const bud = lf(0, 11, 2.5) + lf(-42, 8.2, 1.8) + lf(42, 8.2, 1.8) + lf(-80, 5.6, 1.4) + lf(80, 5.6, 1.4) + [[0, 14.4, 1.3], [-4.6, 10.4, 0.8], [4.6, 10.4, 0.8]].map(([u, v, r]) => `M${pt(u - r, v)}C${pt(u - r, v + r * 1.3)} ${pt(u + r, v + r * 1.3)} ${pt(u + r, v)}C${pt(u + r, v - r * 1.3)} ${pt(u - r, v - r * 1.3)} ${pt(u - r, v)}Z`).join("");
  s += line(bud, M.postD, W * 1.1) + fill(bud, mix(gold, M.post, 0.25));
  // her height, year by year: six knife cuts and the newest one, still pale
  let nt = ""; [74, 81, 87.5, 94, 100.5, 107, 113].forEach((h, i) => { nt += X.ld(F(P.w - 1.6, h), F(P.w - 5.8 - (i % 2), h + 0.5)); }); s += line(nt, mix(M.postD, KU.INK, 0.35), W * 0.75) + line(X.ld(F(P.w - 0.2, 114.9), F(P.w - 5, 113.9)), gold, W * 0.7);
  return s;
}
function table(X) {
  const T = KP.TABLE, c = { col: M.table, dark: M.tableD, lit: M.tableLit }; if (!here(X, [(T.x0 + T.x1) / 2, 112, T.h], 700)) return ""; const under = { ...c, occ: 0.5 }, lg = (x, y, i) => timber(X, [x, x + 8, y, y + 8, 0, T.h - 6], { ...under, seed: 140 + i });
  let sh = X.pd([[T.x0 + 2, T.y0, 0], [T.x1 + 14, T.y0, 0], [T.x1 + 20, T.y1 - 4, 0], [T.x0 + 6, T.y1 + 3, 0]], true), s = fill(sh, KU.INK, 0.42);
  s += lg(T.x0 + 5, T.y0 + 4, 1) + lg(T.x1 - 13, T.y0 + 4, 2) + timber(X, [T.x0 + 13, T.x1 - 13, T.y0 + 24, T.y0 + 30, 12, 18], { ...under, seed: 145 }) + timber(X, [T.x0 + 6, T.x0 + 11, T.y0 + 8, T.y1 - 8, T.h - 15, T.h - 6], { ...under, seed: 146 }) + timber(X, [T.x0 + 8, T.x1 - 8, T.y1 - 10, T.y1 - 6, T.h - 15, T.h - 6], { ...under, seed: 147 }) + lg(T.x0 + 5, T.y1 - 12, 3) + lg(T.x1 - 13, T.y1 - 12, 4);
  s += timber(X, [T.x0, T.x1, T.y0, T.y1, T.h - 5.5, T.h], { ...c, seed: 148 });
  if (X.L > 0.02 && X.cam.C[2] > T.h) { const top = X.pd([[T.x0, T.y0, T.h], [T.x1, T.y0, T.h], [T.x1, T.y1, T.h], [T.x0, T.y1, T.h]], true); s += clip(top, fill(blob(X, (u, v) => [u, v, T.h], KP.LAMP[0] - 2, KP.LAMP[1], 44, 34, 7), E.flame, 0.35 * X.L)); }
  return s;
}
export const CUP = [284.5, 131, 54];
function lampOn(X) { if (!here(X, KP.LAMP, 260)) return ""; const p = at2(X, KP.LAMP), f = X.cam.project(FL), R = f.s * 15.5 * (1 + 0.02 * X.fk - 0.25 * X.dip), ds = X.L > 0.05 ? fill(KU.smoothPath(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, r = R * (1 + j(i + 3, 0.022)); return [f.x + Math.cos(a) * r, f.y - 0.6 * f.s + Math.sin(a) * r]; })), mix(E.flame, E.flameCore, 0.15), 0.74 * X.L) : ""; return ds + KX.lamp({ x: p.x, y: p.y, k: p.k * 1.04, t: X.t, lit: X.lamp, dip: X.dip, wind: X.o.wind ?? 0 }).svg; }
function shelf(X) {
  const Sf = KP.SHELF, h = Sf.h, up = X.cam.C[2] > h, c = { col: M.shelf, dark: M.tableD, lit: mix(M.shelf, M.tableLit, 0.75) }, tin = X.o.tin ?? "shelf"; if (!here(X, [(Sf.x0 + Sf.x1) / 2, 14, h], 900)) return ""; const W = X.iw([366, 14, h]);
  let things = "", s = ""; if (!X.o.bare) { const put = (P, f) => { if (here(X, P, 300)) { const p = at2(X, P); things += f(p); } }, tl = clamp((X.cam.C[2] - h - 5) / X.cam.depth(KP.TIN), 0.05, 0.75);
    const sd = (x, r) => { const d = blob(X, FP2(h), x + 3, 13, r, 6, x, 12); return up ? fill(d, KU.INK, 0.35) : ""; };
    put([408, 13, h], (p) => sd(408, 13) + KX.basket({ x: p.x, y: p.y, k: p.k }).svg); put([386, 14, h], (p) => KX.doll({ x: p.x, y: p.y, k: p.k * 1.15 }).svg); put([362, 13, h], (p) => KX.batik({ x: p.x, y: p.y, k: p.k }).svg);
    if (tin !== "hand") put([KP.TIN[0], KP.TIN[1], h], (p) => KX.tin({ x: p.x, y: p.y, k: p.k, tilt: tl, open: tin === "open" ? X.o.tinOpen ?? 1 : X.o.tinOpen ?? 0 }).svg);
    if (X.view === "SHELF") put([320.5, 21, h], (p) => KX.flower({ x: p.x, y: p.y, k: p.k, r: 1, wilt: 0.5, ang: 30 }).svg); }
  const br = (x, i) => { const cv = [[21, h - 4], [20, h - 9], [12, h - 15], [7.5, h - 23], [6.5, h - 33], [0, h - 34]], w = 5.5, L = X.cam.C[0] < x, xs = L ? x : x + w; let f = "", q = X.pd([[xs, 0, h - 4], ...cv.map(([y, z]) => [xs, y, z])], true); let o = ""; for (let k = 0; k + 1 < cv.length - 0; k++) { const [a, b] = [cv[k], cv[k + 1]], d = X.pd([[x, a[0], a[1]], [x + w, a[0], a[1]], [x + w, b[0], b[1]], [x, b[0], b[1]]], true), n = [0, Math.abs(b[1] - a[1]), -Math.abs(a[0] - b[0])], nl = Math.hypot(...n) || 1; f += fill(d, X.tone(n.map((v) => v / nl), [x, a[0], a[1]], M.tableD, M.shelf, mix(M.shelf, M.tableLit, 0.75))); } o = X.pd([...cv.map(([y, z]) => [x, y, z]), ...cv.slice().reverse().map(([y, z]) => [x + w, y, z])], true);
    return f + fill(q, X.tone([L ? -1 : 1, 0, 0], [x, 10, h - 14], M.tableD, M.shelf, M.tableLit)) + ink(o + q, W * 0.85, 160 + i); };
  if (!up) { s += br(Sf.x0 + 9, 1) + br(Sf.x1 - 16, 2); let sc = "", dt = ""; const y = Sf.d - 3, n = 14, tr = X.pd([[Sf.x0 + 2, y, h - 4], [Sf.x1 - 2, y, h - 4], [Sf.x1 - 2, y, h - 8], [Sf.x0 + 2, y, h - 8]], true); for (let i = 0; i < n; i++) { const u = Sf.x0 + 6 + i * (Sf.x1 - Sf.x0 - 12) / (n - 1), p = X.cam.project([u, y, h - 6]), r = 1.15 * p.s; sc += `M${r1(p.x - r * 1.9)},${r1(p.y - r * 0.6)}q${r1(r * 1.9)},${r1(r * 2.6)} ${r1(r * 3.8)},0`; dt += `M${r1(p.x - r * 0.6)},${r1(p.y - r * 0.4)}q${r1(r * 0.6)},${r1(-r)} ${r1(r * 1.2)},0q${r1(-r * 0.6)},${r1(r)} ${r1(-r * 1.2)},0Z`; } s += fill(tr, M.shelf) + ink(tr, W * 0.7, 165) + line(sc, mix(M.matEdge, M.shelf, 0.3), W * 0.5) + fill(dt, M.matEdge, 0.9); s = things + s + timber(X, [Sf.x0, Sf.x1, 0, Sf.d, h - 4, h], { ...c, seed: 166 }); }
  else { s += timber(X, [Sf.x0, Sf.x1, 0, Sf.d, h - 4, h], { ...c, seed: 166, amb: 0.3 * X.lamp, grain: X.view === "SHELF" ? 3 : 3.4 }) + things; }
  // its shadow on the wall
  const ws = X.pd(rect(NW, Sf.x0 + 5, h - 24, Sf.x1 + 9, h - 3), true); return (X.lamp > 0.05 && !up ? "" : fill(ws, KU.INK, 0.28)) + s;
}
const FP2 = (h) => (u, v) => [u, v, h];
function corner(X) {     // stove + kettle under the window, the water jar by the post
  let s = ""; const put = (P, f) => { if (here(X, P, 240)) s += f(at2(X, P)); }; if (X.o.bare) return "";
  put(KP.STOVE, (p) => KX.stove({ x: p.x, y: p.y, k: p.k, t: X.t, ember: 0.35 + 0.65 * X.lamp }).svg); put(KP.JAR, (p) => KX.jar({ x: p.x, y: p.y, k: p.k }).svg); return s;
}
function pegs(X) { const one = (P, f) => { if (!here(X, P, 200)) return ""; const p = X.cam.project(P), a = X.cam.project([P[0], P[1] - 1, P[2]]), b = X.cam.project([P[0], P[1], P[2] - 1]); return f({ x: p.x, y: p.y, k: p.s * 0.94, basis: [a.x - p.x, a.y - p.y, b.x - p.x, b.y - p.y] }); }; return one(KP.HAT, (p) => KX.hat(p).svg + KX.peg(p).svg) + one([KP.HAT[0], KP.HAT[1] - 34, KP.HAT[2]], (p) => KX.peg(p).svg); }
// ---------------------------------------------------------------- the air: the lamp's glow, dust in it
function airLight(X) {
  if (X.L < 0.02 || !here(X, FL, 700)) return ""; const p = X.cam.project(FL), g = KU.uid("a"), b = KU.uid("a"), R = p.s * 34 * (1 + 0.05 * X.fk - 0.3 * X.dip), R2 = p.s * 118, st = (o, a, c) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${r1(a * 1000) / 1000}"/>`; let m = "";
  for (let i = 0; i < 22; i++) { const a = X.t * (0.05 + 0.05 * hash(i)) + i, q = 0.4 + 1.5 * hash(i + 3), x = p.x + Math.cos(a) * R * q * 1.2 - 60, y = p.y - ((X.t * (5 + 6 * hash(i + 6)) + 400 * hash(i + 9)) % 420) + 190; const r = 1.6 + 1.8 * hash(i + 12); m += `M${r1(x - r)},${r1(y)}l${r1(r)},${r1(-r)}l${r1(r)},${r1(r)}l${r1(-r)},${r1(r)}Z`; }
  return `<g style="mix-blend-mode:screen"><radialGradient id="${b}">${st(0, 0.24 * X.L, E.halo)}${st(0.3, 0.13 * X.L, E.halo)}${st(0.62, 0.045 * X.L, E.halo)}${st(1, 0, E.halo)}</radialGradient><circle cx="${r1(p.x)}" cy="${r1(p.y)}" r="${r1(R2)}" fill="url(#${b})"/><radialGradient id="${g}">${st(0, 0.3 * X.L, E.flame)}${st(0.35, 0.24 * X.L, E.halo)}${st(0.7, 0.09 * X.L, E.halo)}${st(1, 0, E.halo)}</radialGradient><circle cx="${r1(p.x)}" cy="${r1(p.y)}" r="${r1(R)}" fill="url(#${g})"/>${fill(m, E.flame, 0.5 * X.L)}</g>`;
}

// ---------------------------------------------------------------- the whole room
export function room(view, t = 0, o = {}) {
  const X = context(view, t, o), { cam } = X, W = westWall(X), N = northWall(X), night = nightWindow(X);
  const bg = `<rect width="1080" height="1920" fill="${mix(M.beamD, KU.INK, 0.4)}"/>`;
  const back = bg + roof(X) + W.svg + N.svg + night + windowFrame(X) + plates(X) + pegs(X) + (W.leaf ?? "");
  const cup = here(X, CUP, 120) && !o.bare ? (() => { const p = at2(X, CUP); return KX.cup({ x: p.x, y: p.y, k: p.k * 1.1, n: o.flowers ?? 3 }).svg; })() : "";
  const mid = corner(X) + post(X) + shelf(X) + (view === "GAP" ? "" : table(X) + (o.bare ? "" : lampOn(X) + cup));
  const names = { flame: FL, lampTop: [KP.LAMP[0], KP.LAMP[1], KP.LAMP[2] + 45.8], table: [340, 124, 54], tin: [KP.TIN[0], KP.TIN[1], KP.TIN[2] + 5], shelf: [KP.SHELF.x0, KP.SHELF.d, KP.SHELF.h], cup: [CUP[0], CUP[1], CUP[2] + 8], hat: KP.HAT, emptyPeg: [KP.HAT[0], KP.HAT[1] - 34, KP.HAT[2]], window: [122, 0, 124], moon: [116, 0, 160], slit: [0, KP.DOOR.y0 + 7, 90], handle: W.handle ?? [4, KP.DOOR.y0 + 5, 93], leaf: W.edge ?? [2, KP.DOOR.y0, 90], gap: [KP.PLACES.FALL[0], 100, 0], corner: [10, 10, 0], beam: [200, 12, 256] };
  const at = (nm) => { if (nm === "lantern") { const q = lanternAt(X); return { x: q.x, y: q.y, s: q.s, k: q.s * KP.HH }; } if (nm === "pool") { const w = !N.d, p = w ? POOL.W : POOL.N, q = cam.project((w ? WW : NW)(p.u, p.v)); return { x: q.x, y: q.y, s: q.s, k: q.s * KP.HH, r: p.r * q.s }; } const P = Array.isArray(nm) ? nm : names[nm]; if (!P) throw new Error(`kun room: no anchor "${nm}" (have lantern, pool, ${Object.keys(names).join(", ")})`); const q = cam.project(P); return { x: q.x, y: q.y, s: q.s, k: q.s * KP.HH }; };
  const wallClip = [X.pd([NW(174, 4), NW(480, 4), NW(480, 255), NW(174, 255)], true), view === "WALL" || view === "DARK" ? X.pd(rect(WW, 2, 4, KP.DOOR.y0 - 8, 255), true) : ""].join("");
  const front = view === "LONG" ? frontLong(X) : "";
  return { back, floor: floor(X) + mat(X), mid, front, light: airLight(X), at, cam, wallClip, rafters: X.rafters ?? "" };
}
function frontLong(X) { void X; return ""; }
export function rimFrom(view, o = {}) {
  const X = context(view, 0, o), l = X.lamp > 0.3, q = l ? X.cam.project(FL) : null; if (l) { const behind = X.cam.depth(FL) < 20; return { x: behind ? 1500 : q.x, y: behind ? 760 : q.y, col: E.rim, a: 0.5 + 0.5 * X.lamp, warm: true }; }
  const side = view === "DARK" ? [1250, 420] : view === "WALL" ? [330, 500] : [-160, 420]; return { x: side[0], y: side[1], col: E.moonRim, a: 0.85, warm: false };
}
// the stripes that fall on people: same slant and colour as on the wall, a little wider because they are nearer
export function stripeMask(view, t = 0, o = {}) {
  const kind = o.kind ?? "moon", amt = o.amt ?? 1, pts = (a) => "M" + a.map((p) => `${r1(p[0])},${r1(p[1])}`).join("L") + "Z"; let d = "";
  if (kind === "lantern") { const c = lerp(-260, 1340, o.swing ?? 0.5), lean = (0.5 - (o.swing ?? 0.5)) * 520; for (let i = -3; i <= 3; i++) { const x = c + i * 150 + j(i + 9, 26), w = 38 + 30 * hash(i + 20); d += pts([[x, 1960], [x + w, 1960], [x + w + lean, -40], [x + lean + 6, -40]]); } return { d, col: "#ffbe66", a: 0.42 * amt, svg: `<path d="${d}" fill="#ffbe66" opacity="${r1(42 * amt) / 100}"/>` }; }
  const sg = view === "DARK" ? -1 : 1, dr = Math.sin(t * 0.5) * 3; for (let i = -1; i < 9; i++) { const y = i * 236 + 60 * hash(i + 4) + dr, h = 40 + 26 * hash(i + 14), sl = 0.51 * 1080; d += sg > 0 ? pts([[-20, y - sl * 0.5], [1100, y + sl * 0.5], [1100, y + sl * 0.5 + h], [-20, y - sl * 0.5 + h]]) : pts([[-20, y + sl * 0.5], [1100, y - sl * 0.5], [1100, y - sl * 0.5 + h], [-20, y + sl * 0.5 + h]]); }
  return { d, col: M.stripe, a: 0.5 * amt, svg: `<path d="${d}" fill="${M.stripe}" opacity="${r1(50 * amt) / 100}"/>` };
}
export const VIEW_NAMES = Object.keys(KP.VIEWS);
