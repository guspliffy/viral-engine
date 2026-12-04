// The Tokoloshe: the MORNING views and the NEST (T2c, 4 Dec 2026, prefix TM). Imports the props + helpers of legend-tokoloshe-sets.mjs (TS), never copies them.
// Design: storyboards/series/legend/tokoloshe/DESIGN-SETS.md (1b MORNING + NEST light, 1d the nest, 2 sizes, 3 views); Sol look-5 (round 1, still valid for the nest) + SOL-BUILD-PROMPTS section 5.
// EVERY colour is LK.M after LK.mood(threat). FLAT screen-space paintings, one per view. No people, no creature. Deterministic: hash seeds + t only.
//
// ============================== USAGE (same convention as TS / TG) ==============================
// import * as TM from "./legend-tokoloshe-sets-morning.mjs"; import * as LK from "./legend-tokoloshe-look.mjs";
// ONCE PER FRAME:  TM.resetIds();  r = TM.layers(name, opts) -> { back, front, light, A }   (calls LK.mood(opts.threat ?? default) itself)
//   in ONE <svg> with LK.defs():  r.back -> people behind the near bed -> r.front -> people / creature in front -> r.light (screen blend)
//   -> LK.grade() -> LK.vignette() -> LK.grain(seed).   TM.view(name, opts) = back + front + light as one string.   r.A = screen anchors (px).
// opts: state 'MORNING'|'NEST' (default per view)   threat (default LK.STATE[state]: MORNING -.3, NEST .4; shot 36 .5)   t 0..1 (flame sway)
//   pull 0..1   the nest dragged out by the broom: slides toward the camera + left by 6 / 5 u, a smeared mud trail + loose reeds stay behind   (MORNING, NEST)
//   drop 0..1   the water drop on the stone: 0 at the top of the cap, .55 at the foot, 1 in the puddle (a ripple from .85)   (MORNING small, NEST, NEST-X)
//   stoneScale 1 (NEST, MORNING)  multiplies the stone only: Sol look-5 paints it ~23 u wide, the design says 7 u; try 1.6-2.5 if the stone does not read at shots 33 / 34b
//   broom true  NEST only: Sol's broom (handle enters (1080,415), bristles at (554,981); moves with the nest when pull > 0). Default false: the board / people lib draws gogo's broom.
//   crop [x0,y0,x1,y1] screen px (a 9:16 box zoomed to fill the frame)   wick 'low'|'up' (default low: they kept the lamp on)
// VIEWS  name -> default state; shots; scale; A anchors
//   MORNING  MORNING -.3   32   FRAME0's framing by day (h .8): her bed side k 9.3 (foot post x 125, floor y 1676, mattress top y 895, rail 1062-1127), lamp + crate high LEFT at low wick,
//                          cupboard right, the shut shutter far right with 2 gold plank lines, bricks back (two), the nest under her bed (x 330-640, floor), sun patch from the left across the floor,
//                          mat bottom right. back = room + under-bed + nest; front = bed front. Room for gogo bent sweeping in the gap.  A.mattressTop 895, A.nest [cx, cy, k], A.stone, A.sun, A.floorY 1676
//   NEST     NEST .4       33, 34b   Sol look-5: low under her bed looking SE: near rail slopes (0,397)-(1080,140) with the blanket above + 2 courses of bricks left (x 0-155, y 800-1115), lamp + crate LEFT
//                          (x 175), door open far centre (567-825 x 514-835, teal leaves, tree band), sun patch on the floor, mat bottom left, the nest spans (17,1060)-(1068,1622) at 15 px/u with the
//                          stone in its hollow. Gaps for people: girl's feet (274,850)-(473,942) hem y 681, gogo's hem x 788-1080 to y 914. back = room + floor + wet; FRONT = rail, post, bricks, (broom), nest.
//                          A.nest [542,1340,15], A.stone [x,y], A.door, A.lamp, A.girlFeet, A.gogoHem, A.broomGrip, A.broomHead
//   FACE-M   MORNING -.3   34a   background only: NEST's wall + thatch + the open door, 1.45x, soft (blur 11) behind a face (head 24 px/u). Door centre ~ (760,760); lamp warm at the left edge. back only.
//   NEST-X   NEST .4       35, 36   k 48: the stone 336 x 264 px at (540,1150) base centre in the dark hollow, mud rim + 18 big reeds crossing, runoff down to a puddle, wet glint = the brightest mark.
//                          back only. A.stone [540,1150,48], A.glint, A.stoneBox [372,886,708,1150], A.drop (opts.drop)
// PROPS: TM.PR.nest(x, y, k, st) -> svg.  ORIGIN = centre of the ring on the floor, k px per u (screen u: 70 wide x 37 high at st.sq 1; sq 0.5 for a low camera). st (defaults):
//          pull 0, drop 0, seed 12, sq 1, stone true, reeds true. Ring 70 x ~37 (45 deep, foreshortened), body hollow 55 x ~20 (shoulder scoop left, arched spine, narrow curled tail lower right), umber clay rim, 36 reed
//          strips + 8 lobed weed blades + 12 mud clumps + 9 beads, runoff to a puddle through a gap in the near rim, 7 satellite drops. Stone (7 x 5.5 u, wet cap) at (+5.9, +6.5) u.  No hand holds it (a broom pushes it).
//        TM.PR.stoneWet(x, y, k, st)   origin = bottom centre of the stone, 7 x 5.5 u: wet cap + glint + running water + the drop (st.drop 0..1; NEST-X uses k 48).   st.state 'morning' (default)
//        TM.PR.broom(x, y, k, st)      origin = where the handle meets the bristles. st: ang deg of the handle toward the hand (default -47, screen, +y down), bend 18 deg, fore .6 (bristle length 35 u * fore),
//                                      len 110 u. Handle 2.2 -> 1.7 u, bristles fan 15 u wide, 30 converging 2 px lines, 3 bindings. Hold the handle at (1080,415) in NEST: hand wraps 2.2 u.
import * as LK from "./legend-tokoloshe-look.mjs";
import * as TS from "./legend-tokoloshe-sets.mjs";
import { W, H, n, lerp, hash, mix } from "./legend-tokoloshe-look.mjs";
const M = LK.M, { PR: TPR, bedSide, plaster, thatch, band, underDark, puddle } = TS;
let UID = 0;
export const resetIds = () => { UID = 0; TS.resetIds(); };
const uid = (p) => `tm${p}${UID++}`;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const D = (pts, close = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
const cut = (pts, seed, amp = 3, per = 70) => LK.wob(pts, seed, amp, per).map((p) => [p.x, p.y]);
const blobD = (pts) => LK.smoothPath(pts, true, 0.5);
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const bbox = (q) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return [Math.max(-80, Math.min(...xs)), Math.max(-80, Math.min(...ys)), Math.min(W + 80, Math.max(...xs)), Math.min(H + 80, Math.max(...ys))]; };
const line = (pts, col, w, a = 1) => `<path d="${D(pts, false)}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${a}"/>`;
const dot = (x, y, r, col, a = 1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${col}" opacity="${a}"/>`;
const clipG = (d, inner) => { const id = uid("g"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const lite = (a, b, t) => mix(a, b, t);
const px = (k, u, min = 1.5) => Math.max(min, u * k);
const ell = (cx, cy, rx, ry, seed = 1, N = 16, amp = 0.05) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i * 3, amp); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
const zoom = (s, crop) => crop ? `<g transform="scale(${n(W / (crop[2] - crop[0]))}) translate(${n(-crop[0])} ${n(-crop[1])})">${s}</g>` : s;
// a painted flat form: hand-cut edge, fill, one tone patch clipped inside, ink
function shp(pts, fill, tone, seed, o = {}) {
  const q = o.raw ? pts : cut(pts, seed, o.amp ?? 3, o.per ?? 70), d = o.smooth ? blobD(q) : D(q);
  let s = `<path d="${d}" fill="${fill}"/>`;
  s += clipG(d, (tone && o.np !== 0 ? LK.patches(bbox(q), [tone, fill], seed + 3, o.np ?? 2, o.pa ?? 0.5) : "") + (o.in ?? ""));
  return s + (o.ink === 0 ? "" : LK.ink(d, o.ink ?? 3, seed, 0.25, M.ink));
}
const earthM = (box, seed, o = {}) => {   // the morning floor: warmer plum earth, tone patches, 4 angular seams, swept arcs (mornEarth)
  const [x0, y0, x1, y1] = box; let s = LK.patches(box, [M.mornEarthT, lite(M.mornEarth, M.wallMoon, 0.2), lite(M.mornEarth, M.mornWall, 0.3)], seed, o.np ?? 6, o.pa ?? 0.5);
  for (let i = 0; i < (o.arcs ?? 9); i++) { const x = lerp(x0, x1, hash(seed + i * 3)), y = lerp(y0, y1, hash(seed + i * 3 + 1)), L = 120 + 220 * hash(seed + i * 3 + 2);
    s += `<path d="M${n(x)},${n(y)} q${n(L * 0.5)},${n(-30 - 40 * hash(seed + i))} ${n(L)},${n(jit(seed + i * 5, 14))}" fill="none" stroke="${lite(M.mornEarth, M.mornWall, 0.5)}" stroke-width="${n(6 + 6 * hash(seed + i * 7))}" stroke-linecap="round" opacity=".32"/>`; }
  for (let i = 0; i < (o.seams ?? 4); i++) { let x = lerp(x0, x1, hash(seed + 50 + i * 3)), y = lerp(y0, y1, hash(seed + 51 + i * 3)); const pts = [[x, y]];
    for (let j = 0; j < 4; j++) { x += jit(seed + 60 + i * 9 + j, 140); y += 60 + 90 * hash(seed + 70 + i * 9 + j); pts.push([x, y]); } s += line(pts, M.ink, 3, 0.7); }
  return clipG(D(rect(...box)), `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${M.mornEarth}"/>` + s);
};
const sunPoly = (pts, a, seed) => { const q = cut(pts, seed, 3, 90), d = D(q); return `<path d="${d}" fill="${M.mornSun}" opacity="${n(a)}" style="mix-blend-mode:screen"/><path d="${d}" fill="none" stroke="${M.mornDoor}" stroke-width="3" opacity="${n(Math.min(0.5, a))}" style="mix-blend-mode:screen"/>`; };
const lampLight = (x, y, sc, a, seed) => LK.lightBlobs(x, y, [380 * sc, 250 * sc, 140 * sc], M.lampPool, [a * 0.4, a * 0.35, a * 0.3], seed, 0.85);

// ================================================================ PROPS
export const PR = {};
// tapered reed strip: base b, tip t (px), width w (px), 3 colour families alternating
function reed(b, t, w, i, seed, k) {
  const dx = t[0] - b[0], dy = t[1] - b[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, bend = jit(seed + 5, 0.12) * L, m = [(b[0] + t[0]) / 2 + nx * bend, (b[1] + t[1]) / 2 + ny * bend];
  const fam = [[M.nestReed1, M.nestReed1T], [M.nestReed2, M.nestReed2T], [M.nestReed3, M.nestReed3T]][i % 3], hw = w / 2;
  const at = (u, wv) => [lerp(b[0], t[0], u) + nx * hw * wv + (m[0] - (b[0] + t[0]) / 2) * 4 * u * (1 - u), lerp(b[1], t[1], u) + ny * hw * wv + (m[1] - (b[1] + t[1]) / 2) * 4 * u * (1 - u)], f2 = (a) => `${n(a[0])},${n(a[1])}`;
  const d = `M${f2(at(0, 1))} L${f2(at(0.5, 0.95))} Q${f2(at(0.86, 0.7))} ${f2(t)} Q${f2(at(0.86, -0.7))} ${f2(at(0.5, -0.95))} L${f2(at(0, -1))}Z`;
  // Fable 11: richer, yellower, wet (fill pulled toward the morning sun, a pale wet line down the lit edge)
  return `<path d="${d}" fill="${mix(fam[0], M.mornSun, i % 3 === 2 ? 0.08 : 0.24)}" stroke="${M.ink}" stroke-width="${n(Math.max(2, 0.12 * k))}" stroke-linejoin="round"/><path d="M${f2(at(0, 0.1))} L${f2(at(0.5, 0.15))} L${f2(at(0.9, 0))}" fill="none" stroke="${fam[1]}" stroke-width="${n(Math.max(1.5, w * 0.3))}" stroke-linecap="round"/><path d="M${f2(at(0.05, -0.55))} L${f2(at(0.5, -0.6))} L${f2(at(0.8, -0.3))}" fill="none" stroke="${M.stoneMGlint}" stroke-width="${n(Math.max(1.2, w * 0.14))}" stroke-linecap="round" opacity=".55"/>`;
}
// lobed weed blade: a curved stem with 3 pairs of lobes
function weed(b, ang, len, seed, k) {
  const c = Math.cos(ang), s = Math.sin(ang), P = (a, h) => [b[0] + (c * a - s * h) * k, b[1] + (s * a + c * h) * k]; let g = line([P(0, 0), P(len * 0.5, jit(seed, 0.8)), P(len, jit(seed + 1, 1.4))], M.nestWeedT, px(k, 0.28, 2.5));
  for (let i = 1; i <= 3; i++) for (const sg of [-1, 1]) { const a = len * (0.22 + i * 0.2), r = 1.9 - i * 0.28;
    g += `<path d="${blobD(ell(...P(a + 0.5, sg * r * 0.8), r * 0.9 * k, r * 0.55 * k, seed + i * 7 + sg, 10, 0.1).map(([x, y]) => { const dx = x - P(a + 0.5, sg * r * 0.8)[0], dy = y - P(a + 0.5, sg * r * 0.8)[1]; const q = [dx * c - dy * s, dx * s + dy * c]; return [P(a + 0.5, sg * r * 0.8)[0] + q[0], P(a + 0.5, sg * r * 0.8)[1] + q[1]]; }))}" fill="${M.nestWeed}" stroke="${M.ink}" stroke-width="${n(px(k, 0.12, 2))}"/>`; }
  return g;
}
const water = (x, y, r, a = 1) => dot(x, y, r, M.stoneMRunoff, a) + dot(x - r * 0.3, y - r * 0.3, Math.max(1.2, r * 0.32), M.stoneMGlint, 0.9);
// the stone: 7 x 5.5 u, hard wet cap, one sharp glint, water running down its face, the drop. origin = bottom centre
PR.stoneWet = (x, y, k, st = {}) => {
  const p = (a, b) => [x + a * k, y + b * k], drop = st.drop ?? 0, seed = st.seed ?? 12;
  let s = TPR.stone(x, y, k, { state: "morning", glint: 0, wet: 0, seed });
  const cap = [p(-2.9, -2.5), p(-2.2, -3.6), p(-0.4, -5.1), p(1.9, -4.6), p(3.0, -2.8), p(1.4, -3.5), p(-0.8, -3.4), p(-2.2, -3.0)];
  s += `<path d="${blobD(cap)}" fill="${M.stoneMCap}"/><path d="${blobD([p(-2.5, -2.6), p(-0.5, -3.2), p(2.2, -3.2), p(2.8, -2.8), p(0.6, -2.6)])}" fill="${M.stoneMCapT}"/>`;
  s += `<ellipse cx="${n(x - 0.8 * k)}" cy="${n(y - 4.3 * k)}" rx="${n(Math.max(5, 0.8 * k))}" ry="${n(Math.max(1.7, 0.2 * k))}" fill="${M.stoneMGlint}" transform="rotate(-6 ${n(x - 0.8 * k)} ${n(y - 4.3 * k)})"/>`;
  for (const [a, b, c, d2] of [[-1.4, -3.1, -1.5, -2.2], [2.1, -3.0, 2.3, -1.6]]) s += line([p(a, b), p(c, d2)], M.stoneMRunoff, px(k, 0.22, 2), 0.9);   // two short runs under the cap edge
  // the drop travels: cap top -> foot (0..0.55), then down the runoff (0.55..1, drawn by the nest, here only the part on the stone)
  if (drop > 0 && drop < 0.6) { const t = drop / 0.55, q = p(lerp(-0.4, 0.2, t), lerp(-4.9, -0.4, t)), r = px(k, 0.34, 3); s += `<path d="M${n(q[0])},${n(q[1] - r * 2.2)} Q${n(q[0] + r)},${n(q[1] - r * 0.3)} ${n(q[0])},${n(q[1] + r)} Q${n(q[0] - r)},${n(q[1] - r * 0.3)} ${n(q[0])},${n(q[1] - r * 2.2)}Z" fill="${M.bead}" stroke="${M.beadT}" stroke-width="1.5"/>` + dot(q[0] - r * 0.3, q[1] - r * 0.4, Math.max(1.2, r * 0.28), M.stoneMGlint, 0.95); }
  return s;
};
// runoff ribbon along local-u points -> from the stone foot through the rim gap to the puddle; 3 widening pools, 7 satellite drops, the drop (t >= .55), a ripple (t >= .85)
function runoff(P, pts, k, seed, drop = 0) {   // a tapered ribbon (0.55 -> 1.5 u wide) along a Catmull-Rom curve through the points
  const q = pts.map(([a, b]) => P(a, b)), S = []; for (let i = 0; i < q.length - 1; i++) for (let j = 0; j < 8; j++) { const t = j / 8, p0 = q[Math.max(0, i - 1)], p1 = q[i], p2 = q[i + 1], p3 = q[Math.min(q.length - 1, i + 2)];
    S.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t * t * t))); }
  S.push(q[q.length - 1]);
  const ribbon = (w0, w1, dx = 0) => { const L = [], R = []; S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], c = S[Math.min(S.length - 1, i + 1)], dx_ = c[0] - a[0], dy_ = c[1] - a[1], l = Math.hypot(dx_, dy_) || 1, w = lerp(w0, w1, i / (S.length - 1)) * k / 2; L.push([p[0] - dy_ / l * w + dx, p[1] + dx_ / l * w]); R.push([p[0] + dy_ / l * w + dx, p[1] - dx_ / l * w]); }); return D([...L, ...R.reverse()]); };
  // Fable 11: a 4 px trickle at 40 % (it read as a ladle handle at 20 px solid) + a pale glint thread
  const tw = 4 / k;
  return `<path d="${ribbon(tw, tw)}" fill="${M.stoneMRunoff}" opacity=".4"/><path d="${ribbon(tw * 0.35, tw * 0.35, -0.12 * k)}" fill="${M.stoneMGlint}" opacity=".45"/>`;
}
PR.nest = (x, y, k, st = {}) => {
  const seed = st.seed ?? 12, sq = st.sq ?? 1, SS = st.stoneScale ?? 1, pull = st.pull ?? 0, drop = st.drop ?? 0, ox = -6 * pull, oy = 5 * pull * sq;
  const P0 = (a, b) => [x + a * k, y + b * sq * k], P = (a, b) => [x + (a + ox + b * 0.07 * pull) * k, y + (b * sq + oy) * k];
  let s = "";
  // the trail the broom dragged it along: a smeared mud tongue, scratches, 4 loose reeds left behind
  if (pull > 0.02) {
    s += `<path d="${blobD(ell(...P0(0, 0), 35 * k, 18.7 * sq * k, seed + 40, 18, 0.05))}" fill="${M.nestHollowT}" opacity="${n(0.3 * pull)}"/>`;
    const tongue = [P0(-26, -9), P0(-3, -16), P(24, -15), P(33, 2), P(20, 14), P(-8, 17), P0(-24, 11)]; s += `<path d="${blobD(tongue)}" fill="${M.nestRimT}" opacity="${n(0.4 * pull)}"/>`;
    for (let i = 0; i < 5; i++) { const a = [lerp(P0(0, 0)[0], P(0, 0)[0], 0.1 + hash(seed + i) * 0.3) - 6 * k * hash(seed + i + 9), y + (-12 + i * 5.5 + jit(seed + i + 3, 1.5)) * sq * k], b = [a[0] + (-5 - 5 * hash(seed + i + 2)) * k * pull, a[1] + (4 + 3 * hash(seed + i + 4)) * k * pull * sq]; s += line([a, b], M.earthT ?? M.nestRimT, px(k, 0.22, 2), 0.6); }
    for (let i = 0; i < 4; i++) { const b = [P0(-14 + i * 9, -12 + (i % 2) * 18)[0], P0(0, -12 + (i % 2) * 18)[1]]; s += reed(b, [b[0] + (6 + 3 * i) * k * 0.4, b[1] + jit(seed + 80 + i, 2) * k], px(k, 0.8, 4), i + 1, seed + 80 + i, k); }
  }
  // 1. the mud ring + the body-shaped hollow (shoulder scoop left, arched spine, a narrow curled tail to the lower right)
  const ringPts = ell(0, 0, 35, 18.7, seed, 20, 0.04).map(([a, b]) => P(a, b));
  s += shp(ringPts, M.nestRim, M.nestRimT, seed + 1, { smooth: true, raw: true, ink: 3, np: 3, pa: 0.6 });
  const hol = [[-27, -1], [-24, -6.5], [-15, -9.5], [-1, -10.4], [11, -8.6], [21, -4], [27.5, 1.5], [33, 7.5], [27, 5.2], [19, 5.6], [10, 8.2], [-4, 9], [-16, 8], [-24.5, 5]].map(([a, b]) => P(a, b));
  s += shp(hol, M.nestHollow, M.nestHollowT, seed + 2, { smooth: true, raw: true, ink: 3, np: 3, pa: 0.7 });
  s += `<path d="${blobD([P(-22, 4), P(-10, 6), P(2, 7.4), P(-9, 3.4)])}" fill="${M.stoneMRunoffT}" opacity=".35"/><path d="${blobD([P(8, -4), P(18, -2.4), P(22, 1), P(12, -1.2)])}" fill="${M.stoneMRunoffT}" opacity=".3"/>`;   // wet sheen in the hollow
  for (let i = 0; i < 7; i++) { const b = P(-20 + i * 6.5 + jit(seed + 170 + i, 2), -5 + (i % 3) * 5 + jit(seed + 175 + i, 1.5)); s += line([b, [b[0] + (6 + 3 * hash(seed + i)) * k, b[1] + jit(seed + 180 + i, 1.4) * k]], M.nestReed2T, px(k, 0.5, 3), 0.8); }   // dry lining in the hollow
  // 12 mud clumps
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + jit(seed + i, 0.2), f = 0.88 + jit(seed + i + 9, 0.1), c = P(Math.cos(a) * 35 * f, Math.sin(a) * 18.7 * f), r = (0.9 + 0.8 * hash(seed + i + 3)) * k;
    s += `<path d="${blobD(ell(c[0], c[1], r, r * 0.62, seed + i * 5, 8, 0.12))}" fill="${i % 2 ? M.nestRim : M.nestRimT}" stroke="${M.ink}" stroke-width="3"/>`; }
  const GAP = Math.PI / 2 + 0.05;   // runoff gap angle (down)
  const strips = [];
  for (let i = 0; i < 84; i++) {
    const a = (i + 0.5 + jit(seed + i, 0.35)) / 84 * Math.PI * 2, f = 0.3 + 0.7 * hash(seed + i * 3), base = [Math.cos(a) * 35 * f, Math.sin(a) * 18.7 * f], tang = a + Math.PI / 2 + jit(seed + i + 40, 1.0), L = 11 + 13 * hash(seed + i + 7), w = (1.2 + 1.8 * hash(seed + i + 11));
    if (Math.abs(((a - GAP + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.28) continue;
    strips.push({ a, i, b: P(base[0], base[1]), t: P(base[0] + Math.cos(tang) * L, base[1] + Math.sin(tang) * L * 0.62), w: w * k });
  }
  const drawStrips = (back) => strips.filter((r) => (Math.sin(r.a) < 0) === back).map((r) => reed(r.b, r.t, r.w, r.i, seed + r.i, k)).join("");
  s += drawStrips(true);
  for (let i = 0; i < 18; i++) { const a = (i + 0.3) / 18 * Math.PI * 2 + 0.2, b = P(Math.cos(a) * 33, Math.sin(a) * 17); s += weed(b, a + Math.PI / 2 + jit(seed + 90 + i, 0.8), 7 + 5 * hash(seed + i), seed + 90 + i, k); }
  // the stone + runoff
  const sx = 5.9, sy = 6.5, fx = P(sx, sy);
  if (st.stone !== false) {
    s += `<path d="${blobD(ell(fx[0], fx[1] - 0.3 * k, 6.5 * k * SS, 2.0 * sq * k * SS, seed + 71, 14, 0.06))}" fill="${M.stoneMRunoffT}" opacity=".55"/>`;
    s += runoff(P, [[sx + 2.2 * SS, sy - 0.3 * SS], [sx + 1.0 * SS, sy + 2.6], [sx - 1.2, sy + 6.4], [sx - 5.0, sy + 11.5], [sx - 9.5, sy + 14.8]], k, seed, drop);
    s += `<path d="${blobD(ell(...P(-3.6, 19.8), 4.4 * k, 1.2 * sq * k, seed + 61, 12, 0.08))}" fill="${M.puddle}" stroke="${M.ink}" stroke-width="2.5"/><path d="${blobD(ell(...P(-3.8, 19.8), 2.6 * k, 0.6 * sq * k, seed + 63, 12, 0.08))}" fill="${M.puddleT}"/>`;
    s += `<path d="${blobD(ell(...P(-10.5, 21.6), 12 * k * 0.5, 2.1 * sq * k, seed + 65, 16, 0.08))}" fill="${M.puddle}" stroke="${M.ink}" stroke-width="2.5"/><path d="${blobD(ell(...P(-11, 21.5), 5.2 * k, 1.1 * sq * k, seed + 66, 12, 0.08))}" fill="${M.puddleT}"/>` + line([P(-14.5, 20.6), P(-10, 20.4)], M.moonCut, px(k, 0.18, 2), 0.7);
    s += PR.stoneWet(fx[0], fx[1], k * SS, { drop, seed });
    if (drop > 0.55) { const t = (drop - 0.55) / 0.45, path = [[sx + 2.2 * SS, sy - 0.3 * SS], [sx + 1.0 * SS, sy + 2.6], [sx - 1.2, sy + 6.4], [sx - 5.0, sy + 11.5], [sx - 9.5, sy + 14.8]], f = t * (path.length - 1), j = Math.min(path.length - 2, Math.floor(f)), c = P(lerp(path[j][0], path[j + 1][0], f - j), lerp(path[j][1], path[j + 1][1], f - j));
      s += water(c[0], c[1], px(k, 0.45, 3)); }
    if (drop >= 0.85) { const rp = P(-9.5, sy + 14.8), g = (drop - 0.85) / 0.15; for (let i = 1; i <= 2; i++) s += `<ellipse cx="${n(rp[0])}" cy="${n(rp[1])}" rx="${n((0.9 + i * 0.9 + g) * k)}" ry="${n((0.25 + i * 0.22 + g * 0.2) * sq * k)}" fill="none" stroke="${M.moonCut}" stroke-width="${n(px(k, 0.14, 1.5))}" opacity="${n(0.7 / i)}"/>`; }
    for (let i = 0; i < 7; i++) { const c = P(-14 + jit(seed + 120 + i, 9) + i * 1.3, 17 + jit(seed + 130 + i, 4) + (i % 3) * 1.2); s += `<path d="${blobD(ell(c[0], c[1], px(k, 0.33, 2.5), px(k, 0.2, 1.6) * sq, seed + i, 8, 0.1))}" fill="${M.stoneMRunoff}" stroke="${M.stoneMRunoffT}" stroke-width="1.5"/>`; }
  }
  s += drawStrips(false);
  for (let i = 0; i < 9; i++) { const a = (i + 0.4) / 9 * Math.PI * 2 + jit(seed + 150 + i, 0.25), f = 0.55 + 0.35 * hash(seed + 160 + i), c = P(Math.cos(a) * 35 * f, Math.sin(a) * 18.7 * f); s += water(c[0], c[1], px(k, 0.34 + 0.12 * hash(seed + i), 2.5), 0.95); }
  return s;
};
PR.broom = (x, y, k, st = {}) => {
  const seed = st.seed ?? 14, a = (st.ang ?? -47) * Math.PI / 180, hv = [Math.cos(a), Math.sin(a)], ba = a + Math.PI + (st.bend ?? 18) * Math.PI / 180 * Math.sign(Math.cos(a)), bv = [Math.cos(ba), Math.sin(ba)];
  const len = (st.len ?? 110) * k, bl = 35 * k * (st.fore ?? 0.6), w0 = 2.2 * k, w1 = 1.7 * k, nx = (v) => [-v[1], v[0]];
  const hn = nx(hv), bn = nx(bv); let s = "";
  const hd = [[x + hn[0] * w0 / 2, y + hn[1] * w0 / 2], [x + hv[0] * len + hn[0] * w1 / 2, y + hv[1] * len + hn[1] * w1 / 2], [x + hv[0] * len - hn[0] * w1 / 2, y + hv[1] * len - hn[1] * w1 / 2], [x - hn[0] * w0 / 2, y - hn[1] * w0 / 2]];
  const e = [x + bv[0] * bl, y + bv[1] * bl], ww = 7.5 * k, fan = [[x + bn[0] * 1.3 * k, y + bn[1] * 1.3 * k], [e[0] + bn[0] * ww, e[1] + bn[1] * ww], [e[0] - bn[0] * ww, e[1] - bn[1] * ww], [x - bn[0] * 1.3 * k, y - bn[1] * 1.3 * k]];
  let inn = ""; for (let i = 0; i < 30; i++) { const u = (i + 0.5) / 30 * 2 - 1; inn += line([[x + bn[0] * u * 1.2 * k, y + bn[1] * u * 1.2 * k], [e[0] + bn[0] * u * ww * (0.92 + jit(seed + i, 0.06)), e[1] + bn[1] * u * ww * 0.92 + jit(seed + i + 3, 3)]], M.broomBristleT, 2, 0.85); }
  s += shp(fan, M.broomBristle, M.broomBristleT, seed, { smooth: false, ink: 3, in: inn, np: 2 });
  for (let i = 0; i < 6; i++) { const u = (i / 5) * 2 - 1, tip = [e[0] + bn[0] * u * ww, e[1] + bn[1] * u * ww], q = [tip[0] + bv[0] * 0.9 * k, tip[1] + bv[1] * 0.9 * k]; s += line([tip, q], M.broomBristleT, px(k, 0.3, 2.5)); }
  s += shp(hd, M.broom, M.broomT, seed + 1, { raw: true, ink: 3, np: 1 });
  for (const u of [0.06, 0.11, 0.16]) { const c = [x + hv[0] * len * 0.02 + hv[0] * u * 28 * k, y + hv[1] * u * 28 * k]; s += `<path d="${D([[c[0] + hn[0] * w0 * 0.62, c[1] + hn[1] * w0 * 0.62], [c[0] + hv[0] * 0.9 * k + hn[0] * w0 * 0.62, c[1] + hv[1] * 0.9 * k + hn[1] * w0 * 0.62], [c[0] + hv[0] * 0.9 * k - hn[0] * w0 * 0.62, c[1] + hv[1] * 0.9 * k - hn[1] * w0 * 0.62], [c[0] - hn[0] * w0 * 0.62, c[1] - hn[1] * w0 * 0.62]])}" fill="${M.broomBristleT}" stroke="${M.ink}" stroke-width="2"/>`; }
  return s;
};
export const prop = (kind, x, y, k, st = {}) => (PR[kind] ?? TPR[kind])(x, y, k, st);

// ================================================================ the views.  each returns { back, front, light, A }
const VIEWS = {};
// ---- the open door (teal leaves swung in, a bright opening with a 5-lobed tree band) + the room of the NEST view
function doorOpen(seed) {
  let s = shp([[567, 514], [825, 514], [825, 835], [567, 835]], M.mornDoor, M.mornDoorT, seed, { raw: true, ink: 3, np: 0, in: `<rect x="567" y="700" width="258" height="135" fill="${M.mornDoorT}" opacity=".6"/>` });
  let tr = ""; for (let i = 0; i < 5; i++) { const cx = 600 + i * 56 + jit(seed + i, 6), r = 36 + 12 * hash(seed + i + 5); tr += `<path d="${blobD(ell(cx, 690, r, r * 0.8, seed + i, 10, 0.08))}" fill="${M.mornTrees}"/>`; }
  s += clipG(D(rect(567, 514, 825, 835)), tr + `<rect x="567" y="735" width="258" height="12" fill="${M.mornTrees}" opacity=".7"/>` + `<path d="M690,735 v-70" stroke="${M.mornDoorT}" stroke-width="10"/>`);
  s += shp([[567, 514], [622, 534], [622, 826], [567, 835]], M.door, M.doorT, seed + 1, { raw: true, ink: 3, np: 1, in: line([[596, 530], [596, 830]], M.ink, 3, 0.7) });
  s += shp([[825, 514], [738, 470], [742, 860], [825, 835]], M.door, M.doorT, seed + 2, { raw: true, ink: 3, np: 1, in: line([[780, 490], [782, 848]], M.ink, 3, 0.7) + line([[748, 760], [820, 640]], M.doorT, 9, 0.8) });
  return s;
}
function nestRoom(o, seed = 200) {
  let s = "";
  s += plaster([0, 440, W, 840], seed, { base: M.mornWall, tone: M.mornWallT, n: 40, cracks: [[960, 640, 110]] });
  s += thatch([-20, -20, W + 20, 500], seed + 3, { ragged: 9, rings: [150, 340], poles: [[120, 0, 100, 500], [540, 0, 540, 500], [W + 20, 0, W - 40, 500]] });
  s += `<rect x="0" y="500" width="${W}" height="10" fill="${M.ink}"/>` + band([0, 520, W, 592], seed + 5);
  s += earthM([0, 820, W, H], seed + 7, { arcs: 12, seams: 5 });
  s += `<path d="${D(cut([[-10, 818], [W + 10, 812], [W + 10, 832], [-10, 838]], seed + 9, 2, 120))}" fill="${M.mornEarthT}" opacity=".8"/>`;
  s += doorOpen(seed + 11);
  s += TPR.crate(175, 850, 3.2, { lamp: o.wick === "up" ? "up" : "low", t: o.t ?? 0, close: false });
  return s;
}
const puddlesNest = (seed) => [[130, 1700, 150, 30], [310, 1800, 120, 24], [760, 1750, 130, 26], [900, 1860, 110, 20], [90, 1230, 90, 18], [980, 1180, 80, 15], [250, 1060, 70, 14], [700, 960, 60, 12], [980, 1030, 70, 12]].map(([a, b, c, d], i) => puddle(a, b, c, d, seed + i * 3)).join("");
const nestNear = (seed) => {   // near bed: dark leg, two brick courses, sloping rail with the blanket above (Sol look-5)
  const ry = (x) => 397 - 257 * x / 1080; let s = "";
  s += shp([[0, ry(0) + 60], [112, ry(112) + 58], [112, 800], [0, 800]], M.mornRail, M.mornRailT, seed, { raw: true, ink: 3, np: 1 });
  s += TPR.brick(-10, 958, 15, { seed: seed + 1 }) + TPR.brick(-10, 1115, 15, { seed: seed + 2 });
  const blank = [[0, ry(0)], [W, ry(W)], [W, 0], [0, 0]];
  let inn = ""; const off = (x, d) => ry(x) - d;
  for (const [d0, d1, col] of [[22, 54, M.blanketGNavy], [74, 92, M.blanketGGold]]) inn += `<path d="${D([[0, off(0, d1)], [W, off(W, d1)], [W, off(W, d0)], [0, off(0, d0)]])}" fill="${col}" opacity=".9"/>`;
  for (let x = 20; x < W; x += 44) { inn += dot(x, off(x, 38), 6, M.blanketGGold, 0.95); inn += dot(x + 22, off(x + 22, 83), 4, M.blanketGNavy, 0.9); }
  for (let x = 26; x < W; x += 36) inn += line([[x, off(x, 0) + 2], [x + jit(seed + x, 2), off(x, 0) + 14 + 6 * hash(seed + x)]], M.blanketGGold, 4, 0.95);
  s += shp(blank, M.blanketG, M.blanketGT, seed + 3, { raw: true, ink: 0, np: 3, in: inn });
  s += shp([[0, ry(0)], [W, ry(W)], [W, ry(W) + 74], [0, ry(0) + 80]], M.mornRail, M.mornRailT, seed + 4, { raw: true, ink: 3, np: 2, in: [260, 760].map((x) => `<path d="${D([[x, ry(x) - 4], [x + 24, ry(x + 24) - 4], [x + 24, ry(x) + 80], [x, ry(x) + 80]])}" fill="${M.broomBristleT}" stroke="${M.ink}" stroke-width="2.5"/>`).join("") });
  return s;
};
VIEWS.NEST = (o) => {
  const k = 15, cx = 542, cy = 1340, pull = o.pull ?? 0, drop = o.drop ?? 0; let back = nestRoom(o, 200), front = "", light = "";
  back += puddlesNest(220);
  back += TPR.mat(0, 0, 1, { quad: [[0, 1580], [250, 1690], [440, 1920], [0, 1920]], seed: 19 }).replaceAll(M.mat, M.mornMat).replaceAll(M.matT, M.mornMatT);
  front += nestNear(230);
  if (o.broom) front += PR.broom(554 - 6 * pull * k, 981 + 5 * pull * k, o.broomK ?? 15, { seed: 14 });
  front += PR.nest(cx, cy, k, { pull, drop, seed: 12, sq: 1, stoneScale: o.stoneScale ?? 4.6 });
  light += lampLight(175, 640, 1, 0.2, 31);
  light += sunPoly([[565, 835], [441, 903], [874, 1013], [1000, 952]], o.sun ?? 0.3, 233);
  light += LK.lightBlobs(700, 720, [330, 210], M.mornSun, [0.06, 0.05], 41, 0.9);
  const sx = cx + (5.9 - 6 * pull) * k, sy = cy + (6.5 + 5 * pull) * k;
  return { back, front, light, A: { nest: [cx - 6 * pull * k, cy + 5 * pull * k, k], stone: [sx, sy], door: [567, 514, 825, 835], lamp: [175, 640], girlFeet: [274, 850, 473, 942], girlHemY: 681, gogoHem: [788, 0, 1080, 914], broomGrip: [1080, 415], broomHead: [554, 981], rail: [[0, 397], [1080, 140]] } };
};
VIEWS.MORNING = (o) => {   // FRAME0's framing by day: bed k 9.3, floor y 1676, foot post x 125, mattress top 895; sun from the left (the SSE door), shutter far right
  const k = 9.3, fy = 1676, t = o.t ?? 0, pull = o.pull ?? 0; let back = "", light = "";
  back += thatch([-20, -20, W + 20, 176], 3, { ragged: 9, rings: [70, 128], poles: [[-30, 0, 60, 330], [W + 30, 0, W - 70, 330]] });
  back += `<rect x="0" y="176" width="${W}" height="12" fill="${M.ink}"/>` + band([0, 188, W, 312], 5);
  back += plaster([0, 312, W, 1400], 7, { base: M.mornWall, tone: M.mornWallT, cracks: [[40, 700, 160], [1010, 1000, 120]], n: 52 });
  back += earthM([0, 1400, W, H], 11, { arcs: 11 });
  back += `<path d="${D(cut([[-10, 1396], [W + 10, 1392], [W + 10, 1412], [-10, 1416]], 5, 2, 120))}" fill="${M.mornEarthT}" opacity=".8"/>`;
  const wx = 1010, wy = 575, wk = 3.2;
  back += TPR.window(wx, wy, wk, { open: 0 }) + [-10, 10].map((u) => line([[wx + u * wk, wy - 60 * wk], [wx + u * wk, wy]], M.mornDoor, px(wk, 0.9, 4), 0.95)).join("");   // the shutter shut, 2 gold plank lines
  back += TPR.beadHang(368, 345, 5.3, {}) + TPR.cupboard(783, 985, 4.6, {}) + TPR.crate(155, 1051, 7, { lamp: o.wick === "up" ? "up" : "low", t, close: false });
  back += underDark([0, 1127, W, 1470], 13, { lift: 0.72 });
  back += TPR.mat(0, 0, 1, { quad: [[1010, 1690], [1250, 1632], [1250, 2010], [430, 2010]], seed: 17 }).replaceAll(M.mat, M.mornMat).replaceAll(M.matT, M.mornMatT);
  const nx = 480, ny = 1612;
  back += PR.nest(nx, ny, k * 0.62, { pull, drop: o.drop ?? 0, seed: 12, sq: 0.5, stoneScale: o.stoneScale ?? 1 });
  const bed = bedSide({ who: "girl", x: 125, fy, k, legs: [0, 91.6], bricksOut: 0, moon: 0, blanket: "mound", pillow: [53, 88], seed: 5 });
  back += bed.back;
  light += lampLight(172, 520, 1, 0.2, 31);
  light += sunPoly([[-20, 1520], [430, 1488], [790, 1700], [660, 1920], [-20, 1920]], o.sun ?? 0.44, 85) + LK.lightBlobs(-20, 1100, [420, 260], M.mornSun, [0.16, 0.12], 87, 1);
  light += LK.lightBlobs(1050, 560, [180, 100], M.mornSun, [0.14, 0.12], 89, 1);
  return { back, front: bed.front, light, A: { mattressTop: 895, rail: [1062, 1127], nest: [nx - 6 * pull * k * 0.62, ny + 2.5 * pull * k * 0.62, k * 0.62], lampFlame: [172, 520], sun: [-20, 1488, 790, 1920], floorY: fy, window: [wx, wy, wk] } };
};
VIEWS.FACE_M = (o) => {   // NEST's wall + thatch + open door, soft (blur), 1.45x with the door at (760,760); a face (head 24 px/u) stands over it
  const id = uid("fb"); let back = `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="11"/></filter>`;
  back += `<g filter="url(#${id})"><g transform="translate(-249 -219) scale(1.45)">${nestRoom(o, 200)}${TPR.mat(0, 0, 1, { quad: [[0, 1580], [250, 1690], [440, 1920], [0, 1920]], seed: 19 }).replaceAll(M.mat, M.mornMat).replaceAll(M.matT, M.mornMatT)}</g></g>`;
  const light = `<g filter="url(#${id})"><g transform="translate(-249 -219) scale(1.45)">${sunPoly([[565, 835], [441, 903], [874, 1013], [1000, 952]], 0.3, 233)}${lampLight(175, 640, 1, 0.2, 31)}</g></g>` + LK.lightBlobs(760, 760, [420, 260], M.mornSun, [0.1, 0.08], 41, 1);
  return { back, front: "", light, A: { door: [(567 * 1.45 - 249), (514 * 1.45 - 219), (825 * 1.45 - 249), (835 * 1.45 - 219)], doorCentre: [760, 760] } };
};
VIEWS.NEST_X = (o) => {   // k 48: the stone 336 x 264 px, base centre (540,1150), dark hollow, mud rim + big reeds crossing, runoff to a puddle, wet glint brightest
  const k = 48, sx = 540, sy = 1150, drop = o.drop ?? 0, seed = 12; let back = "", light = "";
  back += `<rect width="${W}" height="${H}" fill="${lite(M.nestRim, M.mornWall, 0.3)}"/>` + LK.patches([0, 0, W, H], [lite(M.nestRimT, M.mornWallT, 0.5), lite(M.nestRim, M.mornWall, 0.8), lite(M.nestRim, M.mornEarth, 0.5)], 301, 8, 0.45);
  back += shp(ell(540, 1130, 560, 420, seed + 7, 20, 0.05), M.nestHollow, M.nestHollowT, seed + 8, { smooth: true, raw: true, ink: 3, np: 4, pa: 0.65 });
  back += shp(ell(560, 1190, 440, 310, seed + 9, 18, 0.05), lite(M.nestHollow, M.nestRimT, 0.3), M.nestHollowT, seed + 10, { smooth: true, raw: true, ink: 0, np: 2, pa: 0.4 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, c = [540 + Math.cos(a) * 560 * (0.9 + jit(i, 0.08)), 1130 + Math.sin(a) * 440 * (0.9 + jit(i + 3, 0.08))]; back += `<path d="${blobD(ell(c[0], c[1], 60 + 40 * hash(seed + i), 38 + 20 * hash(seed + i + 3), seed + i * 5, 9, 0.14))}" fill="${i % 2 ? M.nestRim : M.nestRimT}" stroke="${M.ink}" stroke-width="3"/>`; }
  const P = (a, b) => [sx + a * k, sy + b * k];
  const path = [[2.2, -0.3], [1.6, 3.0], [0.4, 7.0], [-1.6, 11.0], [-2.4, 15.2]];
  back += `<path d="${blobD(ell(...P(-2.2, 15.6), 4.4 * k, 0.9 * k, seed + 61, 14, 0.06))}" fill="${M.puddle}" stroke="${M.ink}" stroke-width="3"/><path d="${blobD(ell(...P(-2.4, 15.6), 3 * k, 0.5 * k, seed + 62, 12, 0.06))}" fill="${M.puddleT}"/>` + line([P(-5.2, 15.2), P(-1.2, 15.0)], M.moonCut, 4, 0.7);
  back += runoff(P, path, k, seed, drop).replace(/stroke-width="[\d.]+"/g, (m) => m);
  back += PR.stoneWet(sx, sy, k, { drop, seed });
  if (drop > 0.55) { const t = (drop - 0.55) / 0.45, f = t * (path.length - 1), j = Math.min(path.length - 2, Math.floor(f)), c = P(lerp(path[j][0], path[j + 1][0], f - j), lerp(path[j][1], path[j + 1][1], f - j)); back += water(c[0], c[1], 20); }
  for (let i = 0; i < 18; i++) {   // big reeds: back rim (top), near rim (bottom), a few cross the hollow's edge
    const top = i < 9, bx = 60 + (i % 9) * 120 + jit(seed + i, 30), by = top ? 120 + jit(seed + i + 4, 120) : 1780 + jit(seed + i + 4, 80), len = 480 + 360 * hash(seed + i + 9), ang = (top ? 0.25 : -0.25) * Math.PI + jit(seed + i + 12, 0.7) + (top ? 0 : Math.PI);
    const r = reed([bx, by], [bx + Math.cos(ang) * len * (top ? 1 : 0.7), by + Math.sin(ang) * len * 0.8 * (top ? 1 : 0.7)], 34 + 40 * hash(seed + i + 5), i, seed + i, k);
    if (top || i % 2) back += r;
  }
  for (let i = 0; i < 12; i++) back += water(120 + hash(seed + 200 + i) * 840, 260 + hash(seed + 210 + i) * 1500, 8 + 8 * hash(seed + i), 0.9);
  light += LK.lightBlobs(560, 1000, [720, 470, 260], M.mornSun, [0.12, 0.1, 0.08], 305, 0.9);   // the door's morning on the dark hollow (keeps the cell above L 22)
  light += `<ellipse cx="${n(sx - 0.8 * k)}" cy="${n(sy - 4.3 * k)}" rx="${n(0.8 * k)}" ry="${n(0.2 * k)}" fill="${M.stoneMGlint}" opacity=".5" style="mix-blend-mode:screen"/>`;
  return { back, front: "", light, A: { stone: [sx, sy, k], stoneBox: [372, 886, 708, 1150], glint: [sx - 0.8 * k, sy - 4.3 * k], drop: [sx, sy] } };
};
const DEFAULT_STATE = { MORNING: "MORNING", NEST: "NEST", FACE_M: "MORNING", NEST_X: "NEST" };
const key = (name) => String(name).replace(/-/g, "_");
export function layers(name, opts = {}) {
  const nm = key(name), f = VIEWS[nm]; if (!f) throw new Error("TM.layers: no view " + name);
  const state = opts.state ?? DEFAULT_STATE[nm] ?? "MORNING", threat = opts.threat ?? LK.STATE[state] ?? 0.2;
  LK.mood(threat);
  const r = f({ ...opts, state, threat }), c = opts.crop;
  return { back: zoom(r.back, c), front: zoom(r.front, c), light: zoom(r.light, c), A: r.A };
}
export const view = (name, opts = {}) => { const r = layers(name, opts); return r.back + r.front + r.light; };
export const VIEW_NAMES = Object.keys(VIEWS).map((v) => v.replace(/_/g, "-"));
