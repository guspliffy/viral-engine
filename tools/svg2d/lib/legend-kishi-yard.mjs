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
let CAM, T0, NIGHT, FIRE, EMB, MH, RIGHT, ITEMS, MISSING, SEED, VNAME = "", MARKS = [];
const BIG6 = () => ["Y-BEHIND", "Y-GIRL", "Y-GIRL3", "G-OUT"].includes(VNAME);   // views where fence sticks / posts / millet never drop under 6 px
const mSide = () => (RIGHT[0] * MH[0] + RIGHT[1] * MH[1] > 0 ? 1 : -1);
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
  { const R = { stool: 24, stool2: 24, honeyGourd: 22, henBasket: 34, mortar: 22, pestle: 8, pot: 30, smallPot: 16, broom: 10, threeStones: 34, blackPot: 26 }[kind] ?? 18, rx = R * q.s, ry = rx * 0.38; MARKS.push([q.x, q.y]);
    add(z + (o.dz ?? 0) + 4, `<path d="${blob(ellp(q.x + rx * 0.12, q.y + ry * 0.15, rx * 1.1, ry, x * 7 + y, 12, 0.12))}" fill="${M.yardShadow}" opacity=".45"/>`); }
  add(z + (o.dz ?? 0), PROPS.prop(kind, q.x, q.y, q.s, { seed: SEED, ...st }, T0));
};

// ---------------------------------------------------------------- sky: gradient to the horizon, stars, streak clouds, moon + halo (Mexico sky() copied, Kishi keys, placed by direction)
function sky(t) {
  const hy = horizonY(), gid = LK.uid("g"), F = CAM.F;
  let s = `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(hy - 1500)}" x2="0" y2="${n(hy + 30)}"><stop offset="0" stop-color="${M.sky0}"/><stop offset=".42" stop-color="${M.sky1}"/><stop offset=".8" stop-color="${M.sky2}"/><stop offset="1" stop-color="${mix(M.sky2, M.skyHaze, 0.25)}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${gid})"/>`;
  // a pale haze band low on the horizon, strongest under the moon
  const mq = KW.moonAt(CAM, NIGHT), hz = mix(M.sky2, M.skyHaze, 0.75);
  for (let j = 0; j < 3; j++) { const y0 = hy - (230 - j * 70) * clamp(F / 1500, 0.5, 2.5), d = [[-60, y0 + jit(j * 7, 12)]]; for (let i = 1; i <= 8; i++) d.push([i * 135 - 60, y0 + jit(j * 31 + i, 22) - 18 * Math.sin(i * 0.8)]); d.push([1140, hy + 40], [-60, hy + 40]); s += `<path d="${blob(d, 0.35)}" fill="${hz}" opacity="${n(0.06 + j * 0.04 + (j > 1 ? 0.0 : 0))}"/>`; }
  if (VNAME === "R-CRACKTELE") { const gh = LK.uid("hz"); s += `<defs><linearGradient id="${gh}" x1="0" y1="300" x2="0" y2="900" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${mix(M.sky2, M.skyHaze, 0.5)}" stop-opacity="0"/><stop offset=".4" stop-color="${mix(M.sky2, M.skyHaze, 0.5)}" stop-opacity=".85"/><stop offset=".7" stop-color="${mix(M.sky2, M.skyHaze, 0.5)}" stop-opacity=".85"/><stop offset="1" stop-color="${mix(M.sky2, M.skyHaze, 0.5)}" stop-opacity="0"/></linearGradient></defs><rect x="0" y="300" width="${W}" height="600" fill="url(#${gh})"/>`; }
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
function milletOne(x, y, g, h, lean, i, z, b, tp) {     // one broad-leaved plant: stalk >= 6 px, 3-4 leaves 40-60 x 5 cm, panicle 28-36 x 9 cm, 10-14 grain dabs in 2 tones, tip drooping 15 degrees
  const ms = mSide(), col = fade(mix(M.millet, M.milletT, 0.25 * hash(i + 8)), z), dk = mix(col, M.yardShadow, 0.35), lt = mix(col, M.moonPool, 0.22), s = b.s;
  const TL = VNAME === "R-CRACKTELE", sw = TL ? 30 : Math.max(6, 4 * s), mx = (b.x + tp.x) / 2; let sv = `<path d="M${n(b.x)},${n(b.y)} Q${n(mx)},${n((b.y + tp.y) / 2)} ${n(tp.x)},${n(tp.y)}" fill="none" stroke="${dk}" stroke-width="${n(sw)}" stroke-linecap="round"/><path d="M${n(b.x + ms * sw * 0.2)},${n(b.y)} Q${n(mx + ms * sw * 0.2)},${n((b.y + tp.y) / 2)} ${n(tp.x + ms * sw * 0.2)},${n(tp.y)}" fill="none" stroke="${lt}" stroke-width="${n(sw * 0.35)}" stroke-linecap="round" opacity=".8"/>`;
  const nl = TL ? 2 : 3 + (hash(i + 21) > 0.5 ? 1 : 0);
  for (let j = 0; j < nl; j++) { const u = 0.22 + 0.17 * j, side = (j + i) % 2 ? 1 : -1, ly = lerp(b.y, tp.y, u), lx = lerp(b.x, tp.x, u), L = (40 + 20 * hash(i + 30 + j)) * s, wd = Math.max(3, 5 * s);
    sv += `<path d="M${n(lx)},${n(ly)} Q${n(lx + side * L * 0.55)},${n(ly - L * 0.42)} ${n(lx + side * L)},${n(ly + L * 0.12)} Q${n(lx + side * L * 0.5)},${n(ly - L * 0.28 + wd)} ${n(lx)},${n(ly + wd * 0.5)}Z" fill="${j % 2 ? col : lt}" stroke="${dk}" stroke-width="1"/>`; }
  const pl = (28 + 8 * hash(i + 9)) * s, pw = Math.max(7, 9 * s), dx = Math.sin(dr(15)) * pl, tx = tp.x + dx, ty = tp.y - pl * Math.cos(dr(15)), hc = fade(M.milletHead, z, 0.3), hd = M.milletHeadT;
  sv += `<path d="M${n(tp.x)},${n(tp.y + pl * 0.08)} Q${n(tp.x - pw * 0.7 + dx * 0.3)},${n(tp.y - pl * 0.5)} ${n(tx)},${n(ty)} Q${n(tp.x + pw * 0.8 + dx * 0.4)},${n(tp.y - pl * 0.45)} ${n(tp.x)},${n(tp.y + pl * 0.08)}Z" fill="${hc}" stroke="${hd}" stroke-width="1"/>`;
  sv += `<path d="M${n(tp.x + ms * pw * 0.1)},${n(tp.y + pl * 0.05)} Q${n(tp.x + ms * pw * 0.9 + dx * 0.4)},${n(tp.y - pl * 0.5)} ${n(tx)},${n(ty)} Q${n(tp.x + ms * pw * 0.3 + dx * 0.3)},${n(tp.y - pl * 0.5)} ${n(tp.x + ms * pw * 0.1)},${n(tp.y + pl * 0.05)}Z" fill="${mix(hc, "#fff6d0", 0.4)}" opacity=".75"/><path d="M${n(tp.x - ms * pw * 0.1)},${n(tp.y + pl * 0.05)} Q${n(tp.x - ms * pw * 0.8 + dx * 0.3)},${n(tp.y - pl * 0.5)} ${n(tx)},${n(ty)} Q${n(tp.x - ms * pw * 0.2 + dx * 0.3)},${n(tp.y - pl * 0.5)} ${n(tp.x - ms * pw * 0.1)},${n(tp.y + pl * 0.05)}Z" fill="${mix(hc, M.yardShadow, 0.4)}" opacity=".7"/>`;
  const ng = TL ? 30 + Math.floor(11 * hash(i + 40)) : 10 + Math.floor(5 * hash(i + 40)); for (let k = 0; k < ng; k++) { const u = (k + 0.5) / ng, ax = tp.x + dx * u * u + (k % 2 ? 1 : -1) * pw * 0.28 * Math.sin(u * 3.1), ay = tp.y - pl * u * 0.92; sv += `<ellipse cx="${n(ax)}" cy="${n(ay)}" rx="${n(Math.max(1.6, pw * 0.16))}" ry="${n(Math.max(1.3, pw * 0.12))}" fill="${k % 2 ? hd : mix(hc, "#fff6d0", 0.35)}"/>`; }
  return sv;
}
function milletStalks() {
  const C = CAM.C, mc = fade(M.millet, 2000), mh = M.milletHead;
  for (const [x, y, i] of STALKS) {
    const z = dep(x, y, 0); if (z < 140 || z > 5200) continue;
    const g = G(x, y), h = 170 + 60 * hash(i + 3), lean = jit(i + 5, 16), b = CAM.project([x, y, g]), tp = CAM.project([x + lean, y, g + h]);
    if (b.x < -80 || b.x > W + 80 || tp.y > H + 40 || b.y < -60) continue;
    if (Math.hypot(x, y - 350) < 885 || VNAME === "R-CRACKTELE") { add(z, milletOne(x, y, g, h, lean, i, z, b, tp)); continue; }       // the nearest 2 rows: individuals
    const sw = Math.max(BIG6() ? 3 : 2, 3.4 * b.s), col = fade(mix(M.millet, M.millet === mc ? M.milletT : M.millet, 0.2 * hash(i + 8)), z), mx = (b.x + tp.x) / 2 + lean * 0.3 * b.s;
    let sv = `<path d="M${n(b.x)},${n(b.y)} Q${n(mx)},${n((b.y + tp.y) / 2)} ${n(tp.x)},${n(tp.y)}" fill="none" stroke="${col}" stroke-width="${n(sw)}" stroke-linecap="round"/>`;
    const lb = h * 0.55 * b.s; let lv = "";
    for (let j = 0; j < 2; j++) { const side = j ? 1 : -1, ly = b.y - lb * (0.5 + 0.25 * j), lx = lerp(b.x, tp.x, 0.5 + 0.25 * j); lv += `M${n(lx)},${n(ly)} q${n(side * 38 * b.s)},${n(-lb * 0.1)} ${n(side * 62 * b.s)},${n(lb * 0.12)} q${n(-side * 30 * b.s)},${n(-lb * 0.04)} ${n(-side * 62 * b.s)},${n(-lb * 0.12)}Z `; }
    sv += `<path d="${lv}" fill="${col}"/>`;
    const pl = (24 + 10 * hash(i + 9)) * b.s, pw = Math.max(3.4, 7 * b.s), ang = Math.atan2(tp.x - mx, mx === tp.x ? 1 : (mx - tp.y) * 0 + 40) * 0;
    sv += `<path d="M${n(tp.x)},${n(tp.y + pl * 0.1)} q${n(-pw)},${n(-pl * 0.5)} ${n(0)},${n(-pl)} q${n(pw)},${n(pl * 0.5)} ${n(0)},${n(pl)}Z" fill="${fade(mh, z, 0.35)}" opacity="${n(0.92)}"/>`;
    if (pl > 9) sv += `<path d="M${n(tp.x - pw * 0.2)},${n(tp.y)} v${n(-pl * 0.8)}" stroke="${M.milletHeadT}" stroke-width="${n(Math.max(0.8, pw * 0.22))}" opacity=".6"/>`;
    add(z, sv);
  }
}
function milletBand() {            // the painted band: a ring of dense stalk heads at R 1950 round the fence centre, a gap where the path leaves
  let s = ""; const R = 1950, N = 180;
  { const R2 = 2080, q2 = (a, h) => { const x = R2 * Math.cos(dr(a)), y = 350 + R2 * Math.sin(dr(a)); return [x, y, G(x, y) + h]; };
    for (let i = 0; i < N; i += 2) { const a0 = i / N * 360, a1 = (i + 2) / N * 360; if (a0 > 78 && a1 < 91) continue; const hh = 300 + 50 * Math.sin(i * 0.23), pp = CAM.poly([q2(a0, 0), q2(a1, 0), q2(a1, hh), q2(a0, hh)], 40); if (pp.length < 3) continue; const z = CAM.depth(q2((a0 + a1) / 2, 100)); s += `<path d="${D(pp)}" fill="${mix(fade(M.millet, z, 0.5), M.yardShadow, 0.35)}" stroke="${mix(fade(M.millet, z, 0.5), M.yardShadow, 0.35)}" stroke-width="1"/>`; } }
  for (let i = 0; i < N; i++) {
    const a0 = i / N * 360, a1 = (i + 1) / N * 360; if (a0 > 80 && a1 < 89) continue;
    const q = (a, h) => { const x = R * Math.cos(dr(a)), y = 350 + R * Math.sin(dr(a)); return [x, y, G(x, y) + h]; };
    const hh = 230 + 40 * Math.sin(i * 0.37) + jit(i + 400, 20), P = [q(a0, 0), q(a1, 0), q(a1, hh), q(a0, hh)], pp = CAM.poly(P, 40); if (pp.length < 3) continue;
    const z = CAM.depth(q((a0 + a1) / 2, 100)); s += `<path d="${D(pp)}" fill="${mix(fade(M.millet, z, 0.5), M.moonPool, 0.06)}" stroke="${fade(M.millet, z, 0.5)}" stroke-width="1"/>`;
    const tq = CAM.project(q(a0, hh)); if (z > 100 && tq.x > -40 && tq.x < W + 40 && i % 2 === 0) { const r = Math.max(2.5, 16 * tq.s); s += `<ellipse cx="${n(tq.x)}" cy="${n(tq.y - r * 0.4)}" rx="${n(r * 0.42)}" ry="${n(r)}" fill="${fade(M.milletHead, z, 0.4)}" opacity=".85"/>`; }
  }
  return s;
}

// ---------------------------------------------------------------- ground: swept laterite, broom fans, drip ring, moon patch, path + trodden strip, fire pool earth, footprints, lusona, beads
const circ = (cx, cy, r, N = 28, seed = 1, amp = 0.03) => Array.from({ length: N }, (_, i) => { const a = i / N * 6.2832, rr = r * (1 + jit(seed + i, amp)); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 0]; });
const gpoly = (pts2, dz = 0) => CAM.poly(pts2.map((p) => [p[0], p[1], G(p[0], p[1]) + dz]), 14);
const gpath = (pts2, dz = 0) => { const q = gpoly(pts2, dz); return q.length > 2 ? blob(q, 0.45) : ""; };
function ground(t) {
  const R = 3200; let s = "";
  const big = gpoly([[-R, -1800], [R, -1800], [R, R], [-R, R]]); if (big.length > 2) s += `<path d="${D(big)}" fill="${M.yardShadow}"/>`;
  const inner = gpath(circ(0, 350, 1500, 36, 3, 0.02)); if (inner) s += `<path d="${inner}" fill="${M.yard}"/>`;
  const yd = gpath(circ(0, 350, 700, 36, 5, 0.025)); if (yd) s += `<path d="${yd}" fill="${M.yard}"/>`;
  // trodden strip + path
  const sp = []; for (let a = 0; a < 360; a += 10) sp.push([(790) * Math.cos(dr(a)), 350 + 790 * Math.sin(dr(a))]);
  const ring = gpath(circ(0, 350, 790, 36, 8, 0.03)); if (ring) s += `<path d="${ring}" fill="${M.path}" opacity=".15"/>`;
  const L = [], Rr = []; for (let y = 990; y <= 2600; y += 80) { const x = pathX(y), w = 38 * (1 - clamp((y - 1900) / 1000) * 0.4); L.push([x - w, y]); Rr.push([x + w, y]); }
  const pp = gpoly(L.concat(Rr.reverse())); if (pp.length > 2) s += `<path d="${blob(pp, 0.3)}" fill="${M.path}" opacity=".45"/>`;
  // moonlit pale patch on the slope + packed ring under the eave
  for (const [rx, ry, a] of [[330, 170, 0.15], [210, 100, 0.15]]) { const q = gpath(ellp(40, 860, rx, ry, rx, 18, 0.06).map((p) => [p[0], p[1]])); if (q) s += `<path d="${q}" fill="${M.path}" opacity="${a}"/>`; }
  for (let k = 0; k < 6; k++) { const a0 = k * 60 + 6 + jit(k + 90, 6), a1 = a0 + 34 + 10 * hash(k + 95), O = [], I = [];       // the drip ring: 6 wobbling arcs, .25
    for (let j = 0; j <= 8; j++) { const a = dr(lerp(a0, a1, j / 8)), rr = 300 + 9 * Math.sin(j * 1.3 + k * 2) + jit(k * 11 + j, 6), tw = 7 + 5 * Math.sin(j / 8 * Math.PI); O.push([Math.cos(a) * (rr + tw), Math.sin(a) * (rr + tw)]); I.push([Math.cos(a) * (rr - tw), Math.sin(a) * (rr - tw)]); }
    const dp = gpath(O.concat(I.reverse())); if (dp) s += `<path d="${dp}" fill="${M.yardShadow}" opacity=".25"/>`; }
  // fire-pool earth stays warm
  const fl = FL(); if (fl > 0.02) for (const [r, a] of [[140, 0.2], [90, 0.28], [50, 0.38]]) { const q = gpath(circ(FIREP[0], FIREP[1], r, 20, r, 0.05)); if (q) s += `<path d="${q}" fill="${M.yardLit}" opacity="${n(a * fl)}"/>`; }
  // ash ring r 45 + sticks fanned like a star
  { const q = gpath(circ(FIREP[0], FIREP[1], 45, 18, 21, 0.08), 0.5); if (q) s += `<path d="${q}" fill="${mix(M.yardShadow, M.stone, 0.45)}" opacity=".85"/>`;
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832 + 0.3, p0 = pj(FIREP[0] + Math.cos(a) * 8, FIREP[1] + Math.sin(a) * 8, 2), p1 = pj(FIREP[0] + Math.cos(a) * 52, FIREP[1] + Math.sin(a) * 52, 2); if (p0.s > 0) s += `<path d="M${n(p0.x)},${n(p0.y)} L${n(p1.x)},${n(p1.y)}" stroke="${M.woodT}" stroke-width="${n(Math.max(2, 4 * p0.s))}" stroke-linecap="round"/>`; } }
  // broom fans (7-9 arcs each) round the house, the fire and the gap; arcs min 4 px at .5-.8
  const fans = []; for (let i = 0; i < 12; i++) fans.push([0, 0, 300 + 340 * hash(i + 5), hash(i + 9) * 360, 24 + 16 * hash(i + 11), i]);
  for (let i = 0; i < 6; i++) fans.push([FIREP[0], FIREP[1], 70 + 130 * hash(i + 55), hash(i + 59) * 360, 40 + 30 * hash(i + 61), i + 20]);
  for (let i = 0; i < 4; i++) fans.push([0, 1000, 70 + 120 * hash(i + 75), 200 + 100 * hash(i + 79), 30 + 20 * hash(i + 81), i + 40]);
  for (const [cx, cy, r0, a0, sp_, fi] of fans) { const na = 7 + Math.floor(3 * hash(fi + 300)), sd = (fi % 2) ? 1 : -1;
    for (let k = 0; k < na; k++) { const r = r0 + k * 6.5, pts = [], aa0 = a0 + jit(fi * 9 + k, 5);
      for (let j = 0; j <= 6; j++) { const a = dr(aa0 + sp_ * j / 6 * (0.75 + 0.25 * Math.sin(k))), x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); pts.push(CAM.project(P3(x, y, 0.4))); }
      if (dep(cx + r * Math.cos(dr(aa0)), cy + r * Math.sin(dr(aa0)), 0) < 40 || !onScr(pts[3], 100)) continue;
      MARKS.push([pts[3].x, pts[3].y]);
      s += `<path d="M${pts.map((p) => `${n(p.x)},${n(p.y)}`).join(" L")}" fill="none" stroke="${(k + fi) % 2 ? mix(M.yard, M.path, 0.45) : M.yardT}" stroke-width="${n(clamp(3.2 * pts[3].s, 4, 9))}" stroke-linecap="round" opacity="${n(0.5 + 0.3 * hash(fi * 13 + k))}"/>`; } }
  // pebbles 4-9 cm, 1 per 2 m2, with contact shadows
  for (let gx = -1300; gx <= 1300; gx += 141) for (let gy = -500; gy <= 1700; gy += 141) { const i = (gx + 1500) * 7 + gy + 900, x = gx + jit(i, 62), y = gy + jit(i + 1, 62); if (Math.hypot(x, y) < PL.HOUSE.r + 25 || Math.hypot(x - FIREP[0], y - FIREP[1]) < 70) continue;
    const q = CAM.project(P3(x, y, 0.5)); if (dep(x, y, 0) < 40 || !onScr(q, 40) || q.y > H * 0.97) continue; const rr = (4 + 5 * hash(i + 2)) * q.s, rx = Math.max(2, rr), ry = Math.max(1.4, rr * 0.62); MARKS.push([q.x, q.y]);
    s += `<ellipse cx="${n(q.x + rx * 0.35)}" cy="${n(q.y + ry * 0.55)}" rx="${n(rx * 1.15)}" ry="${n(ry * 0.8)}" fill="${M.yardShadow}" opacity=".5"/><ellipse cx="${n(q.x)}" cy="${n(q.y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${hash(i + 3) > 0.5 ? mix(M.path, M.stone, 0.4) : mix(M.yard, M.stone, 0.5)}"/><ellipse cx="${n(q.x - rx * 0.25)}" cy="${n(q.y - ry * 0.3)}" rx="${n(rx * 0.45)}" ry="${n(ry * 0.35)}" fill="${M.kaolin}" opacity=".3"/>`; }
  // 7 dry tufts on the fence-foot circle every 55 degrees from az 20 (not in the gap) + 2 at the wall foot
  const tufts = []; for (let k = 0; k < 7; k++) { const a = dr(20 + 55 * k); tufts.push([650 * Math.cos(a), 350 + 650 * Math.sin(a), k]); } tufts.push([-200, 120, 7], [215, 90, 8]);
  for (const [x, y, k] of tufts) { if (y > 940 && Math.abs(x) < PL.GAP.x1 + 20) continue; if (Object.values(PL.SPOTS).some((sp) => Array.isArray(sp) && Math.hypot(sp[0] - x, sp[1] - y) < 60)) continue;
    const q = CAM.project(P3(x, y, 0)); if (dep(x, y, 0) < 40 || !onScr(q, 40) || q.y > H * 0.88) continue; MARKS.push([q.x, q.y]);
    const nb = 5 + (k % 3), hh = (15 + 10 * hash(k + 130)) * q.s; s += `<ellipse cx="${n(q.x)}" cy="${n(q.y)}" rx="${n(hh * 0.5)}" ry="${n(hh * 0.15)}" fill="${M.yardShadow}" opacity=".45"/>`;
    for (let j = 0; j < nb; j++) { const f = (j - (nb - 1) / 2) / ((nb - 1) / 2), bl = hh * (0.75 + 0.35 * hash(k * 9 + j)); s += `<path d="M${n(q.x + f * hh * 0.08)},${n(q.y)} Q${n(q.x + f * hh * 0.25)},${n(q.y - bl * 0.6)} ${n(q.x + f * hh * 0.55)},${n(q.y - bl)}" fill="none" stroke="${j % 2 ? mix(M.thatch, M.path, 0.4) : mix(M.thatch, M.yardShadow, 0.3)}" stroke-width="${n(Math.max(1.5, 1.3 * q.s))}" stroke-linecap="round"/>`; } }
  for (let i = 0; i < 300; i++) { const x = jit(i * 3 + 1, 1300), y = -500 + 2200 * hash(i * 3 + 2), a = CAM.project(P3(x, y, 0.3)), b = CAM.project(P3(x + 22 + 20 * hash(i), y + jit(i + 4, 6), 0.3)); if (dep(x, y) < 40 || !onScr(a, 60)) continue;
    s += `<path d="M${n(a.x)},${n(a.y)} L${n(b.x)},${n(b.y)}" stroke="${hash(i + 7) > 0.5 ? M.yardT : mix(M.yard, M.path, 0.5)}" stroke-width="${n(clamp(4 * a.s, 1.5, 8))}" stroke-linecap="round" opacity=".4"/>`; }
  // grit + scratch fill so no 300 x 300 px stretch of ground is bare (close views): one seeded mark per 150 px cell, sized from the row's px per cm
  { const hy = horizonY(), ch = Math.max(60, CAM.C[2]);
    for (let cy = 0; cy < H; cy += 150) for (let cx = 0; cx < W; cx += 150) { const i = cx * 3 + cy * 7 + 11, x = cx + 20 + 110 * hash(i), y = cy + 20 + 110 * hash(i + 1); if (y < hy + 40 || y > H * 0.96) continue;
      const k = (y - hy) / ch, sz = clamp(5 * k, 3, 16); MARKS.push([x, y]);
      if (hash(i + 2) > 0.4) s += `<ellipse cx="${n(x + sz * 0.3)}" cy="${n(y + sz * 0.3)}" rx="${n(sz * 1.1)}" ry="${n(sz * 0.55)}" fill="${M.yardShadow}" opacity=".5"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(sz)}" ry="${n(sz * 0.6)}" fill="${hash(i + 3) > 0.5 ? mix(M.path, M.stone, 0.4) : mix(M.yard, M.stone, 0.5)}"/><ellipse cx="${n(x - sz * 0.25)}" cy="${n(y - sz * 0.2)}" rx="${n(sz * 0.4)}" ry="${n(sz * 0.2)}" fill="${M.kaolin}" opacity=".3"/>`;
      else s += `<path d="M${n(x - sz * 2)},${n(y)} q${n(sz * 1.5)},${n(-sz * 0.8)} ${n(sz * 4)},${n(sz * 0.2)} M${n(x - sz * 1.6)},${n(y + sz * 0.9)} q${n(sz * 1.4)},${n(-sz * 0.6)} ${n(sz * 3.4)},${n(sz * 0.1)}" fill="none" stroke="${M.yardT}" stroke-width="${n(Math.max(4, sz * 0.5))}" stroke-linecap="round" opacity=".55"/>`; } }
  return s;
}
function flatThings(o) {
  let s = "";
  // lusona (60,720): one looping line round a 5 x 4 dot grid, 80 x 60 cm, traced in the dust
  { const pts = [], dots = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) dots.push([60 - 32 + i * 16, 720 - 22 + j * 14.6]);
    for (let k = 0; k <= 40; k++) { const a = k / 40 * 6.2832 * 2, r = 1 + 0.35 * Math.sin(a * 2.5); pts.push([60 + 36 * Math.cos(a) * r, 720 + 26 * Math.sin(a) * r]); }
    const q = pts.map((p) => CAM.project(P3(p[0], p[1], 0.6))); if (dep(60, 720) > 40 && onScr(q[0], 200)) { s += `<path d="${LK.smoothPath(q.map((p) => [p.x, p.y]), true, 0.5)}" fill="none" stroke="${M.yardT}" stroke-width="${n(clamp(2.6 * q[0].s, 1.4, 7))}" stroke-linecap="round" opacity=".7"/>`; for (const d of dots) { const p = CAM.project(P3(d[0], d[1], 0.6)); s += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(clamp(1.6 * p.s, 1.2, 5))}" fill="${M.kaolin}" opacity=".6"/>`; } } }
  // footprints in the gap: 6 prints toes north
  if (o.footprints) for (let i = 0; i < 6; i++) { const x = (i % 2 ? 9 : -9) + jit(i + 3, 3), y = 1040 - i * 26, p = [[0, -13], [5, -8], [5, 6], [0, 13], [-5, 6], [-5, -8]].map(([a, b]) => { const q = CAM.project(P3(x + a, y + b, 0.8)); return [q.x, q.y]; }); s += `<path d="${blob(p, 0.5)}" fill="${M.yardShadow}" opacity=".85"/>`; }
  // beads: 14 red + white glass beads on a broken string, rolling (10,420) -> (0,320)
  if (o.beadsU != null) for (let i = 0; i < 14; i++) { const u = clamp(o.beadsU - i * 0.012), b = KW.beads(u), x = b[0] + jit(i + 21, 5), y = b[1] + jit(i + 31, 5), p = CAM.project(P3(x, y, 1.2)); if (!onScr(p, 80)) continue; s += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(clamp(0.9 * p.s, 2.2, 14))}" fill="${i % 2 ? M.kaolin : M.ochre}" stroke="${LK.INK}" stroke-width="1.2"/>`; }
  return s;
}

// ---------------------------------------------------------------- the stick fence (circle (0,350) r 650) + the gap + gateposts + herb bundle
function fence() {
  const FN = PL.FENCE, GP = PL.GAP, step = 17, N = Math.round(2 * Math.PI * FN.r / step), minW = BIG6() ? 6 : 3, ms = mSide();
  for (let i = 0; i < N; i++) {
    const a = i / N * 360, x = FN.cx + FN.r * Math.cos(dr(a)) + jit(i + 5, 3), y = FN.cy + FN.r * Math.sin(dr(a)) + jit(i + 6, 3); if (y > 940 && Math.abs(x) < GP.x1 + 4) continue;
    const z = dep(x, y, 60); if (z < 60) continue; const g = G(x, y), h = 130 + 35 * hash(i + 9), d = 7 + 4 * hash(i + 11), lx = jit(i + 13, 5), ly = jit(i + 14, 5);
    const b = CAM.project([x, y, g]), tp = CAM.project([x + lx, y + ly, g + h]); if (b.x < -60 || b.x > W + 60 || b.y < -80 || tp.y > H + 40) continue;
    const w = Math.max(minW, d * b.s), warmF = warm(x, y, 480), col = mix(fade(M.fence, z, 0.4), M.fenceLit, warmF * 0.45), sh = mix(col, M.yardShadow, 0.45), hi = mix(col, M.moonPool, 0.4 + 0.3 * warmF), fork = hash(i + 15) > 0.5;
    const tw = w * 0.75, x0 = b.x - w / 2, x1 = b.x + w / 2, t0 = tp.x - tw / 2, t1 = tp.x + tw / 2, xm = (b.x + tp.x) / 2, tm = (x0 + x1) / 2;
    let sv = `<path d="M${n(x0)},${n(b.y)} L${n(t0)},${n(tp.y)} L${n(t1)},${n(tp.y)} L${n(x1)},${n(b.y)}Z" fill="${col}" stroke="${M.fenceL}" stroke-width="1" stroke-linejoin="round"/>`;
    // shade side = the side away from the moon (a lit-side strip stays at the moon edge)
    const sx0 = ms > 0 ? x0 : b.x, sx1 = ms > 0 ? b.x : x1, st0 = ms > 0 ? t0 : tp.x, st1 = ms > 0 ? tp.x : t1;
    sv += `<path d="M${n(sx0)},${n(b.y)} L${n(st0)},${n(tp.y)} L${n(st1)},${n(tp.y)} L${n(sx1)},${n(b.y)}Z" fill="${sh}" opacity=".75"/>`;
    sv += `<path d="M${n(b.x + ms * w * 0.3)},${n(b.y)} L${n(tp.x + ms * tw * 0.3)},${n(tp.y)}" stroke="${hi}" stroke-width="${n(Math.max(1.5, w * 0.2))}" opacity=".85"/>`;
    if (fork) sv += `<path d="M${n(tp.x)},${n(tp.y + 5 * b.s)} l${n(-w * 0.9)},${n(-11 * b.s)} M${n(tp.x)},${n(tp.y + 5 * b.s)} l${n(w * 0.8)},${n(-10 * b.s)}" stroke="${col}" stroke-width="${n(Math.max(2.4, w * 0.5))}" stroke-linecap="round"/>`;
    if (i % 3 === 0) for (const th of FN.ties) { const q = CAM.project([x, y, g + th]), e = Math.max(w * 0.9, 4 * b.s), v = Math.max(3, 4 * b.s); sv += `<path d="M${n(q.x - e)},${n(q.y - v)} L${n(q.x + e)},${n(q.y + v)} M${n(q.x + e)},${n(q.y - v)} L${n(q.x - e)},${n(q.y + v)}" stroke="${M.woodT}" stroke-width="${n(Math.max(1.6, 1.6 * b.s))}" stroke-linecap="round"/>`; }
    add(z, sv, { fence: 1 });
  }
  // the 2 lashing rails (h 45, h 110), 5 cm thick, continuous bands
  for (const th of FN.ties) for (let a0 = 0; a0 < 360; a0 += 6) { const pts = []; let zz = 1e9; for (let j = 0; j <= 4; j++) { const a = a0 + j * 1.5, x = FN.r * Math.cos(dr(a)), y = FN.cy + FN.r * Math.sin(dr(a)); if (y > 940 && Math.abs(x) < GP.x1 + 4) { pts.length = 0; break; } const q = CAM.project(P3(x, y, th)); zz = Math.min(zz, q.z); pts.push(q); }
    if (pts.length < 5 || zz < 80 || !onScr(pts[2], 60)) continue; const rw = clamp(5 * pts[2].s, 3, 12), pd = `M${pts.map((p) => `${n(p.x)},${n(p.y)}`).join(" L")}`;
    add(zz, `<path d="${pd}" fill="none" stroke="${M.woodT}" stroke-width="${n(rw)}" stroke-linecap="round" opacity=".92"/><path d="${pd}" fill="none" stroke="${mix(M.woodT, M.moonPool, 0.3)}" stroke-width="${n(Math.max(1, rw * 0.25))}" transform="translate(0,${n(-rw * 0.25)})" opacity=".6"/>`); }
  // gateposts (forked tops): `fence` colour, 3 tone patches, 8-10 bark strokes, light only as a 4 px rim on the fire or moon side; herb bundle on the west post at h 140
  for (const px of GP.posts.x) { const z = dep(px, 998, 90), b = CAM.project(P3(px, 998, 0)), tp = CAM.project(P3(px, 998, GP.posts.h)); if (z < 40) continue; const w = Math.max(6, 12 * b.s);
    add(z + 4, `<path d="${blob(ellp(b.x + 4 * b.s, b.y + 2 * b.s, 20 * b.s, 7 * b.s, px, 10, 0.12))}" fill="${M.yardShadow}" opacity=".45"/>`); MARKS.push([b.x, b.y]);
    const fq = pj(FIREP[0], FIREP[1], 0), rimS = FL() > 0.2 ? (fq.x > b.x ? 1 : -1) : mSide(), pc = mix(fade(M.fence, z, 0.3), M.yardShadow, 0.2), tone = [mix(pc, M.yardShadow, 0.45), pc, mix(pc, M.fenceLit, 0.12)];
    const wx = (u, y0) => (b.x + (tp.x - b.x) * y0) + u * w * (1 - 0.16 * y0), wy = (y0) => b.y + (tp.y - b.y) * y0;
    let sv = `<path d="M${n(b.x - w / 2)},${n(b.y)} L${n(tp.x - w * 0.42)},${n(tp.y)} L${n(tp.x + w * 0.42)},${n(tp.y)} L${n(b.x + w / 2)},${n(b.y)}Z" fill="${tone[1]}" stroke="${M.fenceL}" stroke-width="${n(Math.max(1.5, w * 0.08))}"/>`;
    const patch = (u0, u1, y0, y1, col, al) => `<path d="M${n(wx(u0, y0))},${n(wy(y0))} L${n(wx(u1, y0 + 0.04))},${n(wy(y0 + 0.04))} L${n(wx(u1, y1))},${n(wy(y1))} L${n(wx(u0, y1 - 0.03))},${n(wy(y1 - 0.03))}Z" fill="${col}" opacity="${al}"/>`;
    sv += patch(-0.5, -0.12, 0, 0.92, tone[0], 0.7) + patch(0.12, 0.5, 0.08, 1, tone[2], 0.6) + patch(-0.15, 0.2, 0.38, 0.66, tone[0], 0.5);
    for (let k = 0; k < 9; k++) { const u = jit(px + k * 5, 0.38), y0 = 0.05 + 0.85 * hash(px + k * 7), y1 = Math.min(0.98, y0 + 0.12 + 0.2 * hash(px + k)); sv += `<path d="M${n(wx(u, y0))},${n(wy(y0))} L${n(wx(u + jit(px + k, 0.06), y1))},${n(wy(y1))}" stroke="${M.fenceL}" stroke-width="${n(Math.max(1, w * 0.07))}" opacity=".7" stroke-linecap="round"/>`; }
    sv += `<path d="M${n(wx(rimS * 0.5, 0))},${n(b.y)} L${n(wx(rimS * 0.5, 1) )},${n(tp.y)}" stroke="${mix(M.fenceLit, FL() > 0.2 ? M.firePool : M.moonPool, 0.3)}" stroke-width="4" opacity=".8" transform="translate(${n(-rimS * 2)},0)"/>`;
    sv += `<path d="M${n(tp.x)},${n(tp.y + 6 * b.s)} l${n(-w * 0.8)},${n(-22 * b.s)} M${n(tp.x)},${n(tp.y + 6 * b.s)} l${n(w * 0.7)},${n(-20 * b.s)}" stroke="${pc}" stroke-width="${n(Math.max(3, w * 0.4))}" stroke-linecap="round"/>`;
    if (px < 0) { const hq = CAM.project(P3(px, 998, GP.herbs.h)); for (let j = 0; j < 6; j++) sv += `<path d="M${n(hq.x)},${n(hq.y)} q${n((j - 2.5) * 5 * b.s)},${n(-12 * b.s)} ${n((j - 2.5) * 9 * b.s)},${n(-32 * b.s)}" stroke="${j % 2 ? M.leaf : M.baobab}" stroke-width="${n(Math.max(1.6, 3 * b.s))}" fill="none" stroke-linecap="round"/>`; sv += `<rect x="${n(hq.x - w * 0.6)}" y="${n(hq.y - 2 * b.s)}" width="${n(w * 1.2)}" height="${n(Math.max(2, 4 * b.s))}" fill="${M.ochre}"/>`; }
    add(z, sv, { near: z < 120 }); }
}

// ---------------------------------------------------------------- the baobab (-950,700): bottle trunk, bark folds, 7 stubby crooked branches, sparse leaf clumps
function baobab() {
  const B = PL.BAOBAB, z = dep(B.x, B.y, 300); if (z < 80) return; const g = 0, base = CAM.project([B.x, B.y, g]); if (base.x < -900 || base.x > W + 900) return;
  const side = mSide();
  const prof = (h) => { const K = [[0, 130], [150, 124], [300, 108], [500, 90], [600, 110], [650, 104]]; for (let i = 0; i < K.length - 1; i++) if (h <= K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], (h - K[i][0]) / (K[i + 1][0] - K[i][0])); return K[K.length - 1][1]; };    // bottle: 260 cm base, 180 at h 500, 220 at h 600
  const L = [], Rr = [];
  for (let h = 0; h <= 650; h += 30) { const q = CAM.project([B.x, B.y, h]), r = prof(h) * q.s; L.push([q.x - r, q.y]); Rr.push([q.x + r, q.y]); }
  const outl = L.concat(Rr.slice().reverse()), d = blob(outl, 0.35), col = fade(M.baobab, z, 0.3), dk = mix(col, M.yardShadow, 0.5), lt = mix(col, M.moonPool, 0.3); let sv = "";
  const bq = CAM.project([B.x, B.y, 0]), topq = CAM.project([B.x, B.y, 650]);
  for (const [dx, rw, rh] of [[-165, 55, 34], [-60, 60, 30], [70, 62, 30], [170, 52, 34]]) sv += `<path d="${blob(ellp(bq.x + dx * bq.s, bq.y - 4 * bq.s, rw * bq.s, rh * bq.s, dx + 9, 10, 0.1))}" fill="${col}" stroke="${M.baobabL}" stroke-width="1.5"/>`;    // 4 root lobes
  sv += `<path d="${d}" fill="${col}"/>`;
  let inner = LK.patches(bboxOf(outl), [M.baobabT, mix(col, M.moonPool, 0.12)], 33, 4, 0.5);
  const col2 = (u0, u1, i0 = 0, i1 = L.length - 1) => { const A = [], Bk = []; for (let i = i0; i <= i1; i++) { const j = jit(i * 5 + 3, 0.02); A.push([lerp(L[i][0], Rr[i][0], u0 + j), L[i][1]]); Bk.push([lerp(L[i][0], Rr[i][0], u1 + j * 1.5), L[i][1]]); } return A.concat(Bk.reverse()); };
  const shU = side > 0 ? [0, 0.35] : [0.65, 1], liU = side > 0 ? [0.88, 1] : [0, 0.12];
  inner += `<path d="${blob(col2(shU[0] - 0.05, shU[1]), 0.3)}" fill="${dk}" opacity=".6"/><path d="${blob(col2(liU[0], liU[1] + 0.05), 0.3)}" fill="${lt}" opacity=".55"/>`;
  for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x0 = lerp(bq.x - 130 * bq.s, bq.x + 130 * bq.s, u), x1 = lerp(topq.x - 100 * topq.s, topq.x + 100 * topq.s, u); inner += `<path d="M${n(x0)},${n(bq.y)} Q${n((x0 + x1) / 2 + jit(i + 4, 8))},${n((bq.y + topq.y) / 2)} ${n(x1)},${n(topq.y)}" stroke="${M.baobabL}" stroke-width="${n(Math.max(2.5, 6 * bq.s))}" fill="none" opacity=".8"/>`; }
  for (let i = 0; i < 5; i++) { const h = 100 + i * 110, q = CAM.project([B.x, B.y, h]), r = prof(h) * q.s; inner += `<path d="M${n(q.x - r)},${n(q.y)} Q${n(q.x)},${n(q.y + 18 * q.s)} ${n(q.x + r)},${n(q.y)}" stroke="${M.baobabL}" stroke-width="${n(Math.max(2.5, 5 * q.s))}" fill="none" opacity=".8"/>`; }
  sv += clip(d, inner) + LK.ink(d, 3, 41, 0.3, M.baobabL);
  const tones = [M.leaf, M.leafT, mix(M.leaf, M.moonPool, 0.2)];
  for (let i = 0; i < 7; i++) { const a = dr(200 + i * 20 + jit(i, 8)), len = 260 + 120 * hash(i + 5), x1 = B.x + Math.cos(a) * len * 0.7, y1 = B.y + Math.sin(a) * len * 0.7, h1 = 640 + 160 + 90 * hash(i + 8), x2 = B.x + Math.cos(a) * len * 1.2 + jit(i + 9, 60), h2 = h1 + 140;
    const p = [CAM.project([B.x, B.y, 580]), CAM.project([x1, y1, h1]), CAM.project([x2, y1 + jit(i + 10, 50), h2])].map((q) => [q.x, q.y]);
    sv += `<path d="${LK.taper(p, 64 * topq.s, 26 * topq.s, 0, i)}" fill="${col}" stroke="${M.baobabL}" stroke-width="2"/>`;
    const nc = i < 2 ? 3 : 2; for (let j = 0; j < nc; j++) { const lx = p[2][0] + jit(i * 9 + j, 90 * topq.s), ly = p[2][1] + jit(i * 9 + j + 1, 50 * topq.s), cw = (30 + 15 * hash(i * 5 + j)) * topq.s; sv += `<path d="${blob(ellp(lx, ly, cw, cw * 0.5, i * 9 + j, 10, 0.2))}" fill="${tones[(i + j) % 3]}"/>`; } }
  add(z, sv);
}

// ---------------------------------------------------------------- the house: round daub wall, kaolin triangle band + ochre dots, 2 wattle patches, door south, conical thatch with 3 bark rings, pot finial
function house(o) {
  const H0 = PL.HOUSE, r = H0.r, N = 48, z0 = dep(0, 0, 100); let sv = "";
  const wp = (a, h, rr = r) => P3(rr * Math.cos(dr(a)), rr * Math.sin(dr(a)), h), pr = (P) => { const q = CAM.project(P); return [q.x, q.y]; };
  const allW = []; for (let i = 0; i < N; i++) for (const h of [0, H0.wall]) { const P = wp(i * 360 / N, h); if (CAM.depth(P) > 14) allW.push(pr(P)); }
  if (allW.length < 3) return;
  const hw = hull(allW), dW = D(hw); sv += `<path d="${dW}" fill="${M.mudT}"/>`;
  let wall = "";
  for (let i = 0; i < N; i++) {
    const a0 = i * 360 / N, a1 = a0 + 360 / N, am = dr(a0 + 180 / N), nx = Math.cos(am), ny = Math.sin(am), pm = wp(a0 + 180 / N, 90), V = [CAM.C[0] - pm[0], CAM.C[1] - pm[1], CAM.C[2] - pm[2]]; if (nx * V[0] + ny * V[1] <= 0) continue;
    const fx = FIREP[0] - r * nx, fy = FIREP[1] - r * ny, fd = Math.hypot(fx, fy), fl = FL() * Math.max(0, (nx * fx + ny * fy) / fd) * clamp(1.15 - fd / 760), mo = Math.max(0, nx * MH[0] + ny * MH[1]) * 0.25;
    const col = mix(mix(M.mud, M.mudT, 0.25 + 0.2 * hash(i + 3)), M.mudLit, clamp(fl * 0.95 + mo * 0.3)), q = CAM.poly([wp(a0, 0), wp(a1, 0), wp(a1, H0.wall), wp(a0, H0.wall)], 14); if (q.length > 2) wall += fillP(D(q), col);
    // kaolin band h 55-80 with a triangle row + ochre dots
    const b0 = CAM.poly([wp(a0, 53), wp(a1, 53), wp(a1, 57), wp(a0, 57)], 14), b1 = CAM.poly([wp(a0, 79), wp(a1, 79), wp(a1, 83), wp(a0, 83)], 14); for (const bq of [b0, b1]) if (bq.length > 2) wall += fillP(D(bq), M.kaolin, 0.92);
    const tr = CAM.poly([wp(a0 + 0.8, 58), wp(a1 - 0.8, 58), wp((a0 + a1) / 2, 78)], 14); if (tr.length > 2) wall += fillP(D(tr), M.kaolin, 0.9);
    const dq = pr(wp((a0 + a1) / 2, 69)), ds = CAM.project(wp((a0 + a1) / 2, 69)).s; if (ds > 0) wall += `<circle cx="${n(dq[0])}" cy="${n(dq[1])}" r="${n(Math.max(1.5, 2.2 * ds))}" fill="${M.ochre}"/>`;
  }
  // plaster strokes (finger-smoothed arcs) + 2 wattle patches where the daub fell
  for (let i = 0; i < 110; i++) { const a = 20 + 140 * hash(i + 400), h = 95 + 80 * hash(i + 401); if (Math.abs(a - 90) < 22 && h < 170) continue; const am = dr(a), pm = wp(a, h), V = [CAM.C[0] - pm[0], CAM.C[1] - pm[1]]; if (Math.cos(am) * V[0] + Math.sin(am) * V[1] <= 0) continue;
    const p0 = CAM.project(pm), p1 = CAM.project(wp(a + 4 + 3 * hash(i + 402), h + jit(i + 403, 6))); if (p0.z < 30) continue; wall += `<path d="M${n(p0.x)},${n(p0.y)} Q${n((p0.x + p1.x) / 2)},${n((p0.y + p1.y) / 2 - 3 * p0.s)} ${n(p1.x)},${n(p1.y)}" stroke="${i % 3 ? mix(M.mud, M.mudLit, 0.25) : M.mudT}" stroke-width="${n(clamp(5 * p0.s, 2, 10))}" stroke-linecap="round" opacity=".5"/>`; }
  for (const [a0, hc] of [[128, 110], [160, 125]]) { const q = CAM.poly([wp(a0, hc - 28), wp(a0 + 12, hc - 28), wp(a0 + 12, hc + 28), wp(a0, hc + 28)], 14); if (q.length > 2) { wall += fillP(blob(q, 0.3), M.woodT); for (let j = 0; j < 6; j++) { const l0 = pr(wp(a0, hc - 24 + j * 9)), l1 = pr(wp(a0 + 12, hc - 24 + j * 9)); wall += `<path d="M${n(l0[0])},${n(l0[1])} L${n(l1[0])},${n(l1[1])}" stroke="${M.door}" stroke-width="${n(Math.max(2, 4 * z0 ** 0 * CAM.F / Math.max(1, dep(0, 0, 100))))}" opacity=".7"/>`; } } }
  // eave shadow on the wall top (25 cm) + the door
  { const q = CAM.poly(Array.from({ length: N + 1 }, (_, i) => wp(i * 360 / N, H0.wall)).concat(Array.from({ length: N + 1 }, (_, i) => wp((N - i) * 360 / N, H0.wall - 25))), 14); wall += ""; }
  sv += clip(dW, wall + LK.patches(bboxOf(hw), [M.mudT, M.mudLit], 51, 3, 0.18)) + LK.ink(dW, 3.2, 52, 0.25, M.mudL);
  // eave shadow band (dark) drawn on the front sectors' top 25 cm
  for (let i = 0; i < N; i++) { const a0 = i * 360 / N, a1 = a0 + 360 / N, am = dr(a0 + 180 / N), pm = wp(a0 + 180 / N, 170); if (Math.cos(am) * (CAM.C[0] - pm[0]) + Math.sin(am) * (CAM.C[1] - pm[1]) <= 0) continue; const q = CAM.poly([wp(a0, H0.wall - 25), wp(a1, H0.wall - 25), wp(a1, H0.wall), wp(a0, H0.wall)], 14); if (q.length > 2) sv += fillP(D(q), M.thatchU, 0.72); }
  // door (south): posts, sill, opening (dark) or the shut leaf of 4 split planks
  { const dx = PL.DOOR, y = dx.y - 2, hw_ = dx.w / 2, q = (x, h) => CAM.project(P3(x, y, h)), tl = q(-hw_, dx.h), tr = q(hw_, dx.h), br = q(hw_, 0), bl = q(-hw_, 0), ps = (x, h) => { const c = q(x, h); return [c.x, c.y]; };
    if (CAM.depth(P3(0, y, 80)) > 20) { const open = clamp(o.door ?? 1), sc = tl.s, dd = D([[tl.x, tl.y], [tr.x, tr.y], [br.x, br.y], [bl.x, bl.y]]), lerpQ = (u, v) => ps(-hw_ + u * dx.w, v * dx.h), poly = (pp) => D(pp.map(([u, v]) => lerpQ(u, v)));
      const thr = LK.threat(), warmLn = mix(M.iwallLit, M.iwall, 0.4);
      sv += fillP(dd, M.roofIn);
      // open doorway: 3 hand-cut patches, the hearth glow on the lower 40 %, a warm line down both inner post edges
      sv += poly([[0, 1], [0.34, 1], [0.3, 0.62], [0.08, 0.5], [0, 0.55]]).replace(/^/, `<path fill="${M.thatchU}" opacity=".6" d="`) + `"/>`;
      sv += `<path fill="${M.iwallS}" opacity=".35" d="${poly([[0.62, 0.95], [1, 1], [1, 0.45], [0.8, 0.58], [0.66, 0.74]])}"/><path fill="${M.thatchU}" opacity=".5" d="${poly([[0.3, 0.4], [0.62, 0.46], [0.55, 0.66], [0.38, 0.64]])}"/>`;
      sv += `<path fill="${M.iwall}" opacity="${n(0.45 * (1 - 0.5 * thr))}" d="${poly([[0.02, 0.4], [0.98, 0.4], [1, 0], [0, 0]])}"/>`;
      for (const [u] of [[0.0], [1.0]]) { const A = ps(-hw_ + u * dx.w, dx.h * 0.97), B = ps(-hw_ + u * dx.w, 0); sv += `<path d="M${n(A[0] + (u ? -1 : 1) * 2)},${n(A[1])} L${n(B[0] + (u ? -1 : 1) * 2)},${n(B[1])}" stroke="${warmLn}" stroke-width="${n(clamp(0.8 * sc, 1.5, 6))}" opacity=".75"/>`; }
      // the leaf: open = a 16 cm sliver at the left with 2 plank lines; ajar / shut = 4 planks 17-19 cm, each its own tone, 3 px gaps
      const full = open < 0.98, lw = full ? (1 - open) * dx.w : 16, pl = full ? 4 : 2, base = mix(M.door, M.wood, 0.5), fac = [0.62, 1.1, 0.8, 1.32], gp = full ? 1.5 : 1;
      const tone = (k) => { const f = fac[k % 4]; return f < 1 ? mix(base, LK.INK, 1 - f) : mix(base, M.woodL, f - 1); };
      for (let k = 0; k < pl; k++) { const x0 = -hw_ + k * lw / pl, x1 = x0 + lw / pl, A = q(x0, dx.h), B = q(x1, dx.h), C = q(x1, 0), Dd = q(x0, 0);
        sv += fillP(D([[A.x + gp, A.y], [B.x - gp, B.y], [C.x - gp, C.y], [Dd.x + gp, Dd.y]]), tone(k), 1);
        if (full) { for (let g = 0; g < 7; g++) { const gx = lerp(x0 + 2, x1 - 2, hash(k * 13 + g + 70)), h0 = dx.h * hash(k * 7 + g + 80) * 0.7, G0 = ps(gx, h0), G1 = ps(gx + jit(g + k, 1.2), h0 + 28 + 30 * hash(g + k * 3 + 90)); sv += `<path d="M${n(G0[0])},${n(G0[1])} L${n(G1[0])},${n(G1[1])}" stroke="${M.doorL}" stroke-width="${n(Math.max(1, 0.5 * sc))}" opacity=".6" stroke-linecap="round"/>`; }
          for (const ph of [22, 78, 140]) { const P = q((x0 + x1) / 2, ph); sv += `<circle cx="${n(P.x)}" cy="${n(P.y)}" r="${n(Math.max(1.4, 1.3 * sc))}" fill="${LK.INK}" opacity=".7"/>`; } } }
      if (full) for (const hh of [30, 125]) { const A = q(-hw_, hh + 4), B = q(-hw_ + lw, hh + 4), C = q(-hw_ + lw, hh - 6), Dd = q(-hw_, hh - 6); sv += `<path d="${D([[A.x, A.y], [B.x, B.y], [C.x, C.y], [Dd.x, Dd.y]])}" fill="${LK.INK}" opacity=".38"/>`; }
      // posts with grain, 4 px rim on the fire / moon side
      for (const sx of [-hw_ - 5, hw_ + 5]) { const a = q(sx - 5, dx.h + 6), b = q(sx + 5, dx.h + 6), c = q(sx + 5, 0), e = q(sx - 5, 0); sv += fillP(D([[a.x, a.y], [b.x, b.y], [c.x, c.y], [e.x, e.y]]), M.fence, 1) + LK.ink(D([[a.x, a.y], [e.x, e.y]], false), 2, 61, 0.25, M.fenceL);
        for (let g = 0; g < 4; g++) { const gx = sx - 3 + 6 * hash(g + (sx > 0 ? 5 : 0)), G0 = ps(gx, dx.h * (0.1 + 0.2 * g)), G1 = ps(gx + jit(g, 1), dx.h * (0.25 + 0.2 * g)); sv += `<path d="M${n(G0[0])},${n(G0[1])} L${n(G1[0])},${n(G1[1])}" stroke="${M.fenceL}" stroke-width="${n(Math.max(1, 0.5 * sc))}" opacity=".6"/>`; }
        const rim = sx > 0 ? 1 : -1; sv += `<path d="M${n(q(sx - rim * 4, dx.h + 4).x)},${n(a.y)} L${n(q(sx - rim * 4, 0).x)},${n(e.y)}" stroke="${mix(M.fenceLit, M.firePool, 0.3)}" stroke-width="${n(Math.min(4, Math.max(1.2, 0.6 * sc)))}" opacity=".7"/>`; }
      // the sill log with end rings
      const s0 = CAM.project(P3(-48, y + 18, 0)), s1 = CAM.project(P3(48, y + 18, 8)), er = 7 * s1.s, ry = Math.max(2, er);
      sv += `<path d="${blob([[s0.x, s0.y], [s1.x, s0.y - 2], [s1.x, s1.y + 14 * s1.s], [s0.x, s0.y + 14 * s0.s]], 0.3)}" fill="${M.wood}" stroke="${M.woodL}" stroke-width="2"/>`;
      for (const [ex, ey] of [[s0.x, s0.y + 7 * s0.s], [s1.x, s1.y + 7 * s1.s]]) sv += `<ellipse cx="${n(ex)}" cy="${n(ey)}" rx="${n(ry * 0.55)}" ry="${n(ry)}" fill="${M.woodL}" stroke="${LK.INK}" stroke-width="1" opacity=".9"/><ellipse cx="${n(ex)}" cy="${n(ey)}" rx="${n(ry * 0.25)}" ry="${n(ry * 0.5)}" fill="none" stroke="${M.woodT}" stroke-width="1"/>`; } }
  // the underside of the eave (camera below 175) then the cone
  const e = H0.eaveR, eh = H0.eaveH, ap = [0, 0, H0.apex], allR = []; for (let i = 0; i < N; i++) { const P = wp(i * 360 / N, eh, e); if (CAM.depth(P) > 14) allR.push(pr(P)); } if (CAM.depth(ap) > 14) allR.push(pr(ap));
  const underEave = Math.hypot(CAM.C[0], CAM.C[1]) < e + 20 && CAM.C[2] < H0.apex;      // camera standing under / inside the eave: the roof hull blows up into a flat block (Y-BEHIND3), skip it
  if (allR.length > 3 && !underEave) {
    const hr = hull(allR), dR = D(hr); sv += `<path d="${dR}" fill="${M.thatchT}"/>`; let th = "";
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < N; i++) {
      const a0 = i * 360 / N, a1 = a0 + 360 / N, am = dr(a0 + 180 / N), hA = ring ? 308 : eh, hB = ring ? H0.apex : 308, rA = ring ? e * 0.5 : e, rB = ring ? 0 : e * 0.5, pm = wp(a0 + 180 / N, (hA + hB) / 2, (rA + rB) / 2), nrm = [Math.cos(am) * 265, Math.sin(am) * 265, 290 * 1];
      const V = [CAM.C[0] - pm[0], CAM.C[1] - pm[1], CAM.C[2] - pm[2]]; if (nrm[0] * V[0] + nrm[1] * V[1] + nrm[2] * V[2] <= 0) continue;
      const lit = clamp(Math.max(0, Math.cos(am) * MH[0] + Math.sin(am) * MH[1]) * 0.35 + FL() * 0.55 * Math.max(0, Math.cos(am) * (FIREP[0]) + Math.sin(am) * FIREP[1]) / Math.hypot(...FIREP) * 0.6), col = mix(mix(M.thatch, M.thatchT, 0.3 + 0.25 * hash(i + 77 + ring)), M.thatch, lit);
      const q = CAM.poly([wp(a0, hA, rA), wp(a1, hA, rA), wp(a1, hB, rB), wp(a0, hB, rB)], 14); if (q.length > 2) th += fillP(D(q), col);
      for (let j = 0; j < 4; j++) { const aa = a0 + (j + 0.5) * 360 / N / 4, u0 = 0.05 + 0.3 * hash(i * 9 + j), u1 = u0 + 0.35 + 0.4 * hash(i * 9 + j + 1), p0 = CAM.project(wp(aa, lerp(hA, hB, u0), lerp(rA, rB, u0))), p1 = CAM.project(wp(aa + jit(i * 7 + j, 1.5), lerp(hA, hB, Math.min(1, u1)), lerp(rA, rB, Math.min(1, u1)))); if (p0.z < 30) continue;
        th += `<path d="M${n(p0.x)},${n(p0.y)} L${n(p1.x)},${n(p1.y)}" stroke="${j % 2 ? mix(M.thatch, M.thatchU, 0.4) : mix(M.thatch, M.kaolin, 0.12 + lit * 0.2)}" stroke-width="${n(clamp(5 * p0.s, 2, 9))}" stroke-linecap="round" opacity=".75"/>`; } }
    for (const f of [0.3, 0.55, 0.8]) { const pts = []; for (let a = 0; a <= 360; a += 6) pts.push(CAM.project(wp(a, lerp(eh, H0.apex, f), e * (1 - f)))); const vis = pts.filter((p) => p.z > 30); if (vis.length > 4) th += `<path d="M${vis.map((p) => `${n(p.x)},${n(p.y)}`).join(" L")}" fill="none" stroke="${M.fence}" stroke-width="${n(clamp(8 * vis[0].s, 3, 12))}" stroke-linecap="round" opacity=".55"/>`; }
    sv += clip(dR, th) + LK.ink(dR, 3.4, 71, 0.25, M.thatchU);
    for (let i = 0; i < 96; i++) { const a = i * 3.75, am = dr(a), pm = wp(a, eh, e); if (Math.cos(am) * (CAM.C[0] - pm[0]) + Math.sin(am) * (CAM.C[1] - pm[1]) <= 0) continue; const p0 = CAM.project(pm), p1 = CAM.project(wp(a + jit(i, 1), eh - 10 - 9 * hash(i + 3), e)); if (p0.z > 30) sv += `<path d="M${n(p0.x)},${n(p0.y)} L${n(p1.x)},${n(p1.y)}" stroke="${M.thatchT}" stroke-width="${n(clamp(4 * p0.s, 2, 7))}" stroke-linecap="round"/>`; }
    // finial: an upturned clay pot (30 cm)
    const fp = CAM.project([0, 0, H0.apex + 6]); if (fp.z > 30) sv += `<path d="${blob(ellp(fp.x, fp.y - 12 * fp.s, 13 * fp.s, 15 * fp.s, 91, 10, 0.06))}" fill="${M.pot}" stroke="${M.potL}" stroke-width="2"/>`;
  }
  add(z0, sv);
}

// ---------------------------------------------------------------- yard props (upright, from the props lib), the fire + smoke (drifts EAST), the anchors
function yardProps(t, o) {
  const Y = PL.YARD;
  prop("stool", Y.stool1.x, Y.stool1.y); prop("stool2", Y.stool2.x, Y.stool2.y); prop("honeyGourd", Y.gourd.x, Y.gourd.y);
  prop("henBasket", Y.henBasket.x, Y.henBasket.y, 0, { headYaw: 0 }); prop("mortar", Y.mortar.x, Y.mortar.y); prop("pestle", Y.mortar.x + 30, Y.mortar.y + 8);
  prop("pot", Y.potCluster.x, Y.potCluster.y); prop("smallPot", Y.potCluster.x + 40, Y.potCluster.y + 22); prop("smallPot", Y.potCluster.x - 38, Y.potCluster.y + 26);
  prop("broom", Y.broom.x, Y.broom.y); prop("threeStones", FIREP[0], FIREP[1]); prop("blackPot", PL.FIRE_YARD.pot.x, PL.FIRE_YARD.pot.y);
}
function fireAndSmoke(t) {
  const q = pj(FIREP[0], FIREP[1], 14), z = dep(FIREP[0], FIREP[1], 14); if (z < 40 || (FIRE < 0.02 && EMB < 0.02)) return;
  let s = "";
  if (FIRE > 0.02) s += fireFn(LK, q.x, q.y, Math.min(19 * q.s, 108), t, FIRE, 3);
  else for (let i = 0; i < 9; i++) s += `<ellipse cx="${n(q.x + jit(i + 5, 24) * q.s)}" cy="${n(q.y + jit(i + 6, 5) * q.s)}" rx="${n(4 * q.s)}" ry="${n(2.6 * q.s)}" fill="${M.ember}" opacity="${n(0.5 + 0.4 * Math.sin(t * 2 + i))}"/>`;
  const lv = Math.max(FIRE, EMB * 0.6);
  for (let i = 0; i < 7; i++) {     // smoke puffs drift EAST (+x) and rise
    const age = ((t * 0.12 + i / 7) % 1), p = pj(FIREP[0] + age * 260, FIREP[1] + Math.sin(i * 2.1 + t * 0.4) * 12, 40 + age * 240), r = (14 + age * 40) * p.s;
    s += `<path d="${blob(ellp(p.x, p.y, r * 1.2, r * 0.8, i + 31, 10, 0.12))}" fill="${M.smoke}" opacity="${n(0.4 * (1 - age) * lv)}"/>`;
  }
  add(z - 5, s);
}
function lightLayer() {
  let s = ""; const k0 = pj(FIREP[0], FIREP[1], 0).s;
  const fp = FIRE * LK.alpha.fire(), ep = EMB * LK.alpha.fire() * 0.8, a = Math.max(fp, ep);
  if (a > 0.004) [[140, 0.7], [90, 0.85], [50, 1]].forEach(([r, f], j) => { const q = gpoly(circ(FIREP[0], FIREP[1], r, 20, j * 13 + 3, 0.05).map((p) => [p[0], p[1]]), 6); if (q.length > 2) s += `<path d="${blob(q, 0.5)}" fill="${M.firePool}" opacity="${n(a * (j + 1) * 0.45)}" style="mix-blend-mode:screen"/>`; });
  const mq = gpoly(ellp(40, 860, 330, 170, 7, 18, 0.05).map((p) => [p[0], p[1]]), 2); if (mq.length > 2) s += `<path d="${blob(mq, 0.5)}" fill="${M.moonPool}" opacity="${n(LK.alpha.moon())}" style="mix-blend-mode:screen"/>`;
  const hq = gpoly(circ(0, 230, 120, 18, 5).map((p) => [p[0], p[1]]), 2); if (hq.length > 2) s += `<path d="${blob(hq, 0.5)}" fill="${M.moonPool}" opacity="${n(LK.alpha.moon() * 0.5)}" style="mix-blend-mode:screen"/>`;
  return s;
}
function anchors() {
  const S = PL.SPOTS, at = {}, mk = (nm, x, y, h = 0) => { const q = pj(x, y, h); at[nm] = { x: n(q.x), y: n(q.y), kcm: +q.s.toFixed(3), khh: +(25.5 * q.s).toFixed(2), k: +(25.5 * q.s).toFixed(2) }; };
  mk("girlStool", ...S.girlStool); mk("girlSeat", S.girlStool[0], S.girlStool[1], 24); mk("him1", ...S.him1); mk("him3", ...S.him3); mk("girl3", ...S.girl3); mk("sis3", ...S.sis3);
  mk("gap", ...S.gap); mk("doorway", ...S.doorway); mk("fireSide", ...S.fireSide); const b = KW.beads(1); mk("beadsEnd", b[0], b[1]);
  return at;
}

// ---------------------------------------------------------------- yard(c, t, o)
export function yard(c, t = 0, o = {}) {
  const view = typeof o.view === "string" ? KW.view(o.view) : o.view; if (!view) throw new Error("yard: o.view required");
  CAM = KW.camera(view); T0 = t; VNAME = typeof o.view === "string" ? o.view : (view.name ?? ""); NIGHT = o.night ?? 1; SEED = o.seed ?? 1; ITEMS = []; MISSING = []; MARKS = [];
  FIRE = o.fire ?? (NIGHT === 3 ? 0 : 1); EMB = o.embers ?? (NIGHT === 3 ? 0.25 : 0);
  if (o.threat != null) LK.mood(o.threat);
  const md = KW.moonDir(NIGHT), hl = Math.hypot(md[0], md[1]); MH = [md[0] / hl, md[1] / hl]; const th = dr(view.yaw); RIGHT = [-Math.sin(th), Math.cos(th)];
  const cm = { zoom: 1, dx: 0, dy: 0, ...(c ?? {}) };
  let B = sky(t) + hills() + milletBand() + ground(t) + flatThings(o);
  milletStalks(); fence(); baobab(); house(o); yardProps(t, o); fireAndSmoke(t);
  ITEMS.sort((a, b) => b.z - a.z);
  let Mi = "", F = "";
  for (const it of ITEMS) { if (it.z < 120 && it.near !== false && (it.near || it.fence)) F += it.svg; else if (o.split != null && it.z < o.split && !it.fence) Mi += it.svg; else B += it.svg; }
  const tf = (s) => (cm.zoom === 1 && !cm.dx && !cm.dy ? s : `<g transform="translate(${n(cm.dx)},${n(cm.dy)}) translate(540,1000) scale(${cm.zoom}) translate(-540,-1000)">${s}</g>`);
  return { back: tf(B), mid: tf(Mi), front: tf(F), light: tf(lightLayer()), at: anchors(), cam: CAM, k: (x, y, h = 0) => 25.5 * pj(x, y, h).s, view, missing: MISSING.slice(), marks: MARKS.slice(), hy: horizonY() };
}
