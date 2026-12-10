// The Kishi (Angola, Chokwe legend): S1 the YARD at night + S3 the FENCE GAP (builder B, 10 Dec 2026). Design: storyboards/series/legend/kishi/design/DESIGN-SETS.md sections 1 (S1, S3), 2, 3.
// A round clay house with a conical thatch cone, a stick fence, a baobab, millet, a three-stone fire, story props, moon + halo: all drawn from ONE 3D plan through the
// Adze-style camera in legend-kishi-world.mjs (KW.camera). Colours ONLY from LK.M (legend-kishi-look.mjs), ink via LK.ink, hash seeds only, no random, no clock. Whole frame sharp.
// ============================== USAGE ==============================
//   import * as KY from "./legend-kishi-yard.mjs"; import * as LK from "./legend-kishi-look.mjs"; import * as KW from "./legend-kishi-world.mjs";
//   per frame:  LK.resetIds(); LK.mood(th);  S = KY.yard(c, t, { view, night, fire, embers, beadsU, door, footprints, threat?, split?, seed? })
//   in ONE <svg> with LK.defs():  S.back -> people / creature (at S.at.*, k = S.at.<name>.khh) -> S.mid -> S.front -> S.light (screen blend) -> LK.grade() -> LK.vignette() -> LK.grain(seed)
//   c       { zoom 1, dx 0, dy 0 } slow push of the layers about (540, 1000) (people are NOT in it); c may be {} or null.
//   view    a view NAME of legend-kishi-world.mjs VIEWS ("Y-BEHIND", "Y-FACE", ..., "G-OUT", "R-CRACKTELE") or a view OBJECT { C, yaw, pitch, F, cx, cy } (e.g. KW.viewAt(t, beats)).
//   night   1 | 3 (default 1; moon az 105 el 26 / az 100 el 40, the fire is a sinking fire on 1 and embers on 3).
//   fire    yard-fire level 0..1 (default 1 on night 1, 0 on night 3: the flames, the firelit faces, the fire pool); embers 0..1 (default .25 on night 3, 0 on night 1: red coals + a faint pool).
//   beadsU  undefined = no beads; 0..1 = the 14 beads rolling from (10,420) to (0,320) (shot 19).   door 0..1 (default 1 = open, dark doorway; 0 = shut, 4 split planks; between = the leaf swung in).
//   footprints  true = the 6 prints in the gap dust, toes north (shot 9).   threat  overrides LK.mood for this call; split = a depth in cm: props nearer than this go to S.mid (drawn AFTER the people).
//   Returns { back, mid, front, light, at, cam, k, view, missing }:
//     cam = KW.camera(view) (cam.project([x, y, h]) -> {x, y, s}); k(x, y, h = 0) = stock k (25.5 * px per cm) at a plan point;
//     at.<name> = { x, y, kcm, khh, k } the ground point (feet) in screen px: kcm = px per cm there, khh = 25.5 * kcm; names: girlStool him1 him3 girl3 sis3 gap doorway fireSide beadsEnd
//     (+ girlSeat = the stool seat 24 cm up). missing = prop kinds the props lib did not have at render time (drawn as nothing).
//   Layers: back = sky, hills, millet band, millet, fence, baobab, house, ground, props, fire (all in true depth order); front = anything nearer than 120 cm to the camera (gateposts in G-BACK);
//   mid = (only with o.split) props nearer than the people; light = fire pool, moon pool, ember pool (screen blend).
// ASSUMPTIONS: ground-flat things (lusona, footprints, beads, ash ring, broom arcs) are drawn HERE in plan space; upright props come from legend-kishi-props.mjs prop(kind, x, y, k, st, t)
//   with (x, y) = the projected ground contact point and k = px per cm (origin = bottom centre assumed).
// ==================================================================================================================
import * as LK from "./legend-kishi-look.mjs";
import * as KW from "./legend-kishi-world.mjs";
import { fire as fireFn } from "./folklore/sets.mjs";

const M = LK.M, { n, lerp, clamp, hash, mix, W, H } = LK;
let PROPS = null; try { PROPS = await import("./legend-kishi-props.mjs"); } catch { PROPS = null; }

const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const D = (pts, close = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
const blob = (pts, ten = 0.5) => LK.smoothPath(pts, true, ten);
const ellp = (cx, cy, rx, ry, seed = 1, N = 16, amp = 0.05) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i * 3, amp); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
const dr = (a) => a * Math.PI / 180;
const PL = KW.PLAN, G = KW.ground;
const FIREP = [PL.FIRE_YARD.x, PL.FIRE_YARD.y];
const pathX = (y) => { const P = PL.PATH; for (let i = 0; i < P.length - 1; i++) if (y <= P[i + 1][1]) return lerp(P[i][0], P[i + 1][0], clamp((y - P[i][1]) / (P[i + 1][1] - P[i][1]))); return P[P.length - 1][0]; };

// ---------------------------------------------------------------- per-call state (module level; yard() sets it, nothing reads a clock)
let CAM, T0, NIGHT, FIRE, EMB, MH, RIGHT, ITEMS, MISSING, SEED;
const P3 = (x, y, h = 0) => KW.at(x, y, h);
const pj = (x, y, h = 0) => CAM.project(P3(x, y, h));
const dep = (x, y, h = 0) => CAM.depth(P3(x, y, h));
const onScr = (q, m = 120) => q.x > -m && q.x < W + m && q.y > -m && q.y < H + m;
const fade = (col, z, amt = 0.55) => mix(col, M.hillFar, clamp((z - 1400) / 7000) * amt);
const FL = () => Math.max(FIRE, EMB * 0.5);                       // effective fire light
const warm = (x, y, r = 520) => FL() * Math.pow(clamp(1 - Math.hypot(x - FIREP[0], y - FIREP[1]) / r), 1.25);
const horizonY = () => CAM.project([CAM.C[0] + 1e6 * Math.cos(dr(CAM.v.yaw)), CAM.C[1] + 1e6 * Math.sin(dr(CAM.v.yaw)), CAM.C[2]]).y;
const dirPt = (az, el, R = 1e5) => { const a = dr(az), e = dr(el); const P = [CAM.C[0] + R * Math.cos(e) * Math.cos(a), CAM.C[1] + R * Math.cos(e) * Math.sin(a), CAM.C[2] + R * Math.sin(e)]; return { ...CAM.project(P), ok: CAM.depth(P) > 0 }; };
const hull = (pts) => { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); };
const fillP = (d, col, a = 1, extra = "") => `<path d="${d}" fill="${col}" stroke="${col}" stroke-width="1" stroke-linejoin="round"${a < 1 ? ` opacity="${n(a)}"` : ""}${extra}/>`;
const clip = (d, inner) => { const id = LK.uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const bboxOf = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const add = (z, svg, o = {}) => { if (svg) ITEMS.push({ z, svg, ...o }); };
const prop = (kind, x, y, h = 0, st = {}, o = {}) => {                  // an upright prop from the props lib at plan (x, y), ground contact point
  if (!PROPS || !PROPS.prop || (PROPS.PROP_KINDS && !PROPS.PROP_KINDS.includes(kind))) { if (!MISSING.includes(kind)) MISSING.push(kind); return; }
  const q = pj(x, y, h), z = dep(x, y, h); if (z < 30 || !onScr(q, 400)) return;
  add(z + (o.dz ?? 0), PROPS.prop(kind, q.x, q.y, q.s, { seed: SEED, ...st }, T0));
};

// ---------------------------------------------------------------- sky: gradient to the horizon, stars, streak clouds, moon + halo (Mexico sky() copied, Kishi keys, placed by direction)
function sky(t) {
  const hy = horizonY(), gid = LK.uid("g"), F = CAM.F;
  let s = `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(hy - 1500)}" x2="0" y2="${n(hy + 30)}"><stop offset="0" stop-color="${M.sky0}"/><stop offset=".42" stop-color="${M.sky1}"/><stop offset=".8" stop-color="${M.sky2}"/><stop offset="1" stop-color="${mix(M.sky2, M.skyHaze, 0.6)}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${gid})"/>`;
  // a pale haze band low on the horizon, strongest under the moon
  const mq = KW.moonAt(CAM, NIGHT), hz = mix(M.sky2, M.skyHaze, 0.75);
  for (let j = 0; j < 3; j++) { const y0 = hy - (230 - j * 70) * clamp(F / 1500, 0.5, 2.5), d = [[-60, y0 + jit(j * 7, 12)]]; for (let i = 1; i <= 8; i++) d.push([i * 135 - 60, y0 + jit(j * 31 + i, 22) - 18 * Math.sin(i * 0.8)]); d.push([1140, hy + 40], [-60, hy + 40]); s += `<path d="${blob(d, 0.35)}" fill="${hz}" opacity="${n(0.16 + j * 0.07)}"/>`; }
  // painted streak clouds, one every 14 degrees of azimuth
  for (let i = 0; i < 26; i++) {
    const az = i * 14 + jit(i, 5), el = 6 + 52 * hash(i + 40) ** 1.2, q = dirPt(az, el); if (!q.ok || q.x < -500 || q.x > W + 500) continue;
    const w = clamp(F * (0.22 + 0.3 * hash(i + 60)), 140, 900), h = 5 + 13 * hash(i + 90), x = q.x + Math.sin(t * 0.05 + i) * 6, y = q.y;
    s += `<path d="M${n(x)},${n(y)} q${n(w * 0.3)},${n(-h)} ${n(w * 0.62)},${n(-h * 0.3)} t${n(w * 0.38)},${n(h * 0.5)} q${n(-w * 0.4)},${n(h * 0.9)} ${n(-w)},${n(-h * 0.2)} Z" fill="${mix(M.sky1, M.skyHaze, 0.38)}" opacity="${n(0.3 + 0.28 * hash(i + 120))}"/>`;
  }
  // stars: hand-cut sparks
  for (let i = 0; i < 360; i++) {
    const az = hash(i + 300) * 360, el = 4 + 82 * hash(i + 700) ** 1.1, q = dirPt(az, el); if (!q.ok || q.x < -20 || q.x > W + 20 || q.y < -20 || q.y > hy - 6) continue;
    const r = 1.6 + hash(i + 99) ** 2 * 4.2, tw = 0.6 + 0.4 * Math.sin(t * (1.5 + hash(i + 3) * 3) + i), qq = r * 0.28;
    s += `<path d="M0,${n(-r)} L${n(qq)},${n(-qq)} L${n(r)},0 L${n(qq)},${n(qq)} L0,${n(r)} L${n(-qq)},${n(qq)} L${n(-r)},0 L${n(-qq)},${n(-qq)} Z" fill="${M.moon}" opacity="${n((0.35 + 0.55 * hash(i + 7)) * tw)}" transform="translate(${n(q.x)},${n(q.y)}) rotate(${n(jit(i + 7, 20))})"/>`;
  }
  // the moon: disc, 3 halo rings, shade side, craters
  const P = [CAM.C[0] + KW.moonDir(NIGHT)[0] * 1e5, CAM.C[1] + KW.moonDir(NIGHT)[1] * 1e5, CAM.C[2] + KW.moonDir(NIGHT)[2] * 1e5];
  if (CAM.depth(P) > 0) {
    const { x: mx, y: my, R } = mq, near = Math.max(Math.abs(mx - 540) - 540, Math.abs(my - 960) - 960, 0);
    if (near < R * 2.8) {
      const ring = (r, seed) => blob(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, rr = r * (1 + jit(seed + i, 0.018)); return [mx + Math.cos(a) * rr, my + Math.sin(a) * rr]; }));
      const al = LK.alpha.halo();
      s += `<path d="${ring(R * 2.7, 11)}" fill="${M.moonHalo}" opacity="${n(al[2])}"/><path d="${ring(R * 2.1, 14)}" fill="${M.moonHalo}" opacity="${n(al[1])}"/><path d="${ring(R * 1.6, 12)}" fill="${M.moonHalo}" opacity="${n(al[0])}"/><path d="${ring(R * 1.25, 15)}" fill="${M.moon}" opacity="0.07"/><path d="${ring(R, 13)}" fill="${M.moon}"/>`;
      const sh = mix(M.moon, M.sky1, 0.4);
      s += `<path d="M${n(mx + R * 0.2)},${n(my - R * 0.97)} Q${n(mx + R * 1.32)},${n(my)} ${n(mx + R * 0.15)},${n(my + R * 0.98)} Q${n(mx + R * 0.82)},${n(my)} ${n(mx + R * 0.2)},${n(my - R * 0.97)} Z" fill="${sh}" opacity="0.6"/>`;
      for (const [ax, ay, r] of [[-0.32, -0.3, 0.17], [0.2, 0.34, 0.12], [-0.42, 0.36, 0.08], [0.32, -0.46, 0.07], [-0.08, 0.08, 0.06], [-0.6, -0.02, 0.05]]) s += `<ellipse cx="${n(mx + ax * R)}" cy="${n(my + ay * R)}" rx="${n(r * R)}" ry="${n(r * R * 0.85)}" fill="${sh}" opacity="0.7" transform="rotate(${n(jit(r * 100, 25))} ${n(mx + ax * R)} ${n(my + ay * R)})"/>`;
    }
  }
  return s;
}

// ---------------------------------------------------------------- hills (two bands of the planalto), the neighbour's dark cone roof on the far ridge, one far baobab
const azRange = () => { const half = Math.atan(620 / CAM.F) * 57.3 + 6; return [CAM.v.yaw - half, CAM.v.yaw + half]; };
function ridge(D, base, amp, seed, col, step = 2) {
  const [a0, a1] = azRange(), top = [], C = CAM.C; const hf = (az) => base + amp * (0.55 * Math.sin(dr(az) * 3 + seed) + 0.3 * Math.sin(dr(az) * 7.3 + seed * 2.1) + 0.15 * Math.sin(dr(az) * 17 + seed * 3.7));
  for (let az = a0; az <= a1 + 1e-6; az += step) { const q = CAM.project([C[0] + D * Math.cos(dr(az)), C[1] + D * Math.sin(dr(az)), hf(az)]); top.push([q.x, q.y]); }
  const hy = horizonY(), pts = [[top[0][0] - 30, hy + 500], ...top, [top[top.length - 1][0] + 30, hy + 500]];
  const d = D_(pts), bb = bboxOf(pts);
  return `<path d="${d}" fill="${col}"/>` + clip(d, LK.patches(bb, [mix(col, M.skyHaze, 0.14), mix(col, M.hillFar, 0.3)], seed + 3, 4, 0.5) + LK.dabs([bb[0], bb[1], bb[2], bb[1] + 160], 26, seed + 9, [mix(col, M.skyHaze, 0.22), mix(col, "#1a1040", 0.25)], 90, 7, 0.4));
}
const D_ = (pts) => D(pts, true);
function hills() {
  let s = ridge(6200, 520, 300, 1.3, M.hillFar, 1.5) + ridge(3300, 230, 190, 4.1, M.hill, 1.5), C = CAM.C;
  const hy = horizonY();
  // the neighbour's roof (no light) on the far ridge: a dark cone on a short wall, az 62, 4200 cm out
  { const az = 62, D0 = 4200, bx = C[0] + D0 * Math.cos(dr(az)), by = C[1] + D0 * Math.sin(dr(az)), q0 = CAM.project([bx, by, 180]), qa = CAM.project([bx, by, 640]), s0 = q0.s;
    if (CAM.depth([bx, by, 100]) > 0 && q0.x > -300 && q0.x < W + 300) { const wr = 200 * s0, er = 290 * s0, ey = CAM.project([bx, by, 420]).y;
      s += `<path d="${D([[q0.x - wr, q0.y + 90 * s0], [q0.x - wr, ey], [q0.x + wr, ey], [q0.x + wr, q0.y + 90 * s0]])}" fill="${M.farTree}"/><path d="${D([[q0.x - er, ey + 10 * s0], [qa.x, qa.y], [q0.x + er, ey + 10 * s0]])}" fill="${mix(M.farTree, M.hill, 0.35)}"/><path d="${D([[q0.x - er * 0.2, ey - 80 * s0], [qa.x, qa.y], [q0.x + er * 0.05, ey - 40 * s0]])}" fill="${M.farTree}" opacity=".6"/>`; } }
  // one far baobab (az 128, 5200 out): bottle trunk + a flat crown
  { const az = 128, D0 = 5200, bx = C[0] + D0 * Math.cos(dr(az)), by = C[1] + D0 * Math.sin(dr(az)), b = CAM.project([bx, by, 300]), tp = CAM.project([bx, by, 1150]), s0 = b.s;
    if (CAM.depth([bx, by, 100]) > 0 && b.x > -300 && b.x < W + 300) {
      s += `<path d="${blob([[b.x - 150 * s0, b.y + 300 * s0], [b.x - 120 * s0, b.y - 200 * s0], [b.x - 60 * s0, tp.y + 120 * s0], [b.x + 60 * s0, tp.y + 120 * s0], [b.x + 130 * s0, b.y - 200 * s0], [b.x + 160 * s0, b.y + 300 * s0]], 0.4)}" fill="${M.farTree}"/>`;
      for (let i = 0; i < 7; i++) { const a = jit(i + 70, 1), bxx = b.x + a * 420 * s0, byy = tp.y - 30 * s0 + Math.abs(a) * 120 * s0 + jit(i + 80, 40) * s0; s += `<path d="${blob(ellp(bxx, byy, 190 * s0, 80 * s0, i + 17, 10, 0.12))}" fill="${M.farTree}"/>`; } } }
  return s;
}

// ---------------------------------------------------------------- millet: a grid of jittered stalks outside the fence (never on the path), 3 drawn depths + a painted band of heads on a ring
const BAO = PL.BAOBAB;
const STALKS = (() => { const out = []; for (let gx = -2000; gx <= 2000; gx += 36) for (let gy = -1200; gy <= 1800; gy += 36) { const i = (gx + 3000) * 17 + (gy + 2000), x = gx + jit(i, 15), y = gy + jit(i + 1, 15), R = Math.hypot(x, y - 350);
  if (R < 790 || R > 1750 || (y > 1000 && Math.abs(x - pathX(y)) < 120) || Math.hypot(x - BAO.x, y - BAO.y) < 330) continue; out.push([x, y, i]); } return out; })();
function milletStalks() {
  const C = CAM.C, mc = fade(M.millet, 2000), mh = M.milletHead;
  for (const [x, y, i] of STALKS) {
    const z = dep(x, y, 0); if (z < 140 || z > 5200) continue;
    const g = G(x, y), h = 170 + 60 * hash(i + 3), lean = jit(i + 5, 16), b = CAM.project([x, y, g]), tp = CAM.project([x + lean, y, g + h]);
    if (b.x < -80 || b.x > W + 80 || tp.y > H + 40 || b.y < -60) continue;
    const sw = Math.max(1.6, 2.4 * b.s), col = fade(mix(M.millet, M.millet === mc ? M.milletT : M.millet, 0.2 * hash(i + 8)), z), mx = (b.x + tp.x) / 2 + lean * 0.3 * b.s;
    let sv = `<path d="M${n(b.x)},${n(b.y)} Q${n(mx)},${n((b.y + tp.y) / 2)} ${n(tp.x)},${n(tp.y)}" fill="none" stroke="${col}" stroke-width="${n(sw)}" stroke-linecap="round"/>`;
    const lb = h * 0.55 * b.s; let lv = "";
    for (let j = 0; j < 2; j++) { const side = j ? 1 : -1, ly = b.y - lb * (0.5 + 0.25 * j), lx = lerp(b.x, tp.x, 0.5 + 0.25 * j); lv += `M${n(lx)},${n(ly)} q${n(side * 38 * b.s)},${n(-lb * 0.1)} ${n(side * 62 * b.s)},${n(lb * 0.12)} q${n(-side * 30 * b.s)},${n(-lb * 0.04)} ${n(-side * 62 * b.s)},${n(-lb * 0.12)}Z `; }
    sv += `<path d="${lv}" fill="${col}"/>`;
    const pl = (20 + 8 * hash(i + 9)) * b.s, pw = Math.max(2.6, 5.5 * b.s), ang = Math.atan2(tp.x - mx, mx === tp.x ? 1 : (mx - tp.y) * 0 + 40) * 0;
    sv += `<path d="M${n(tp.x)},${n(tp.y + pl * 0.1)} q${n(-pw)},${n(-pl * 0.5)} ${n(0)},${n(-pl)} q${n(pw)},${n(pl * 0.5)} ${n(0)},${n(pl)}Z" fill="${fade(mh, z, 0.35)}" opacity="${n(0.92)}"/>`;
    if (pl > 9) sv += `<path d="M${n(tp.x - pw * 0.2)},${n(tp.y)} v${n(-pl * 0.8)}" stroke="${M.milletHeadT}" stroke-width="${n(Math.max(0.8, pw * 0.22))}" opacity=".6"/>`;
    add(z, sv);
  }
}
function milletBand() {            // the painted band: a ring of dense stalk heads at R 1950 round the fence centre, a gap where the path leaves
  let s = ""; const R = 1950, N = 180;
  for (let i = 0; i < N; i++) {
    const a0 = i / N * 360, a1 = (i + 1) / N * 360; if (a0 > 80 && a1 < 89) continue;
    const q = (a, h) => { const x = R * Math.cos(dr(a)), y = 350 + R * Math.sin(dr(a)); return [x, y, G(x, y) + h]; };
    const hh = 230 + 40 * Math.sin(i * 0.37) + jit(i + 400, 20), P = [q(a0, 0), q(a1, 0), q(a1, hh), q(a0, hh)], pp = CAM.poly(P, 40); if (pp.length < 3) continue;
    const z = CAM.depth(q((a0 + a1) / 2, 100)); s += `<path d="${D(pp)}" fill="${fade(M.millet, z, 0.5)}" stroke="${fade(M.millet, z, 0.5)}" stroke-width="1"/>`;
    const tq = CAM.project(q(a0, hh)); if (z > 100 && tq.x > -40 && tq.x < W + 40 && i % 2 === 0) { const r = Math.max(2.5, 16 * tq.s); s += `<ellipse cx="${n(tq.x)}" cy="${n(tq.y - r * 0.4)}" rx="${n(r * 0.42)}" ry="${n(r)}" fill="${fade(M.milletHead, z, 0.4)}" opacity=".85"/>`; }
  }
  return s;
}
