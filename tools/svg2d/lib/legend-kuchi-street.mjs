// Kuchisake-onna (Japan 1979, legend): S1 THE STREET, road A from the bend to the corner (builder B / K5, 10 Dec 2026). Design: storyboards/series/legend/kuchisake/design/DESIGN-SETS.md sections 0, 1 (S1), 2, 3.
// A real, loved, hand-painted side street at dusk: block walls with an openwork band, kawara roofs with TV aerials, warm frosted windows, garden trees, concrete poles with sagging wires, U-gutters with lids,
// patched asphalt, plank fences + pots, the curve mirror, vending machine, dagashi shop, post box, tricycle, THE wall at L3 (moss, chalk hopscotch). The lamp pools are the only bright places.
// ONE 3D plan through the Adze camera of legend-kuchi-world.mjs (KW.camera). Colours ONLY LK.M / LK.E (+ LK.mix of them). Hash seeds only: no random, no clock. Whole frame sharp (no blur at all), no lettering.
// ============================== USAGE ==============================
//   import * as KS from "./legend-kuchi-street.mjs"; import * as LK from "./legend-kuchi-look.mjs"; import * as KW from "./legend-kuchi-world.mjs"; import * as KP from "./legend-kuchi-props.mjs";
//   per frame:  KP.resetIds(); LK.resetIds(); LK.mood(th); S = KS.street(c, t, { view, threat?, shot?, lights?, split?, seed? })
//   in ONE <svg> with LK.defs():  S.back -> people / creature (at S.at.*, k = S.at.<name>.k) -> S.mid -> S.front -> S.light (pools, cones, bulb discs) -> LK.grade() -> LK.vignette() -> LK.grain(seed)
//   c       { zoom 1, dx 0, dy 0 }: a slow push of the layers about (540, 1000); people are NOT in it.  c may be {} or null.
//   view    a VIEWS name of legend-kuchi-world.mjs ("A-SIDE", ... "A-SHADOW", also P-*/C-* where road A shows) or a view object { C, yaw, pitch, F, cx, cy } (KW.viewAt(t, beats)).
//   threat  if given: LK.mood(threat) is called here; if absent o.shot sets it from LK.SHOT_TH; if neither, the mood the board set stays.   shot (1..34) also picks the default afterglow (1 shots 1-7, .5 shots 8-16, else 0).
//   lights  { L1, L2, L3, L4 (0..1), afterglow (0..1), moon (0..1) } or a KW.light() timeline (read with .level(name, t)). Defaults: all lamps 1, afterglow as above, moon .5.
//   dip     { t, dur, depth }: a short lamp dip in 1x seconds on the street's t (all lamps; sin^2 bump, darkest at t + dur / 2; e.g. { t: 9.15, dur: 0.25, depth: 0.85 }). Without it every lamp is max(0.4, light level): the L1 blink never goes fully off (KW.lampLevel).
//   poles   { L1: x, L2: x, L3: x, L4: x } plan x (cm) of a lamp pole + head + pool (default 0 / 2500 / 5000 / 7400): STAGING of the frame-0 pair, e.g. street(c, t, { view: "A-SIDE", poles: { L1: 112 } }) puts L1's pole at px ~985 (A-SIDE C.x -40, y -240: px = 540 + 2.92 (x + 40)).
//   backdrop  default true for A-SIDE: one lit house (3 lit windows), eave with tile caps, camellia shrub (5 blooms) at the right third, darker wall without vertical joints. Views with pitch <= -25 get wires, clouds, moon, L3 pole + head, eave + lit window in screen space; A-MASK / A-RUN wires + clouds.
//   split   a depth in cm: props nearer than this go to S.mid (drawn AFTER the people).   seed  changes the hand-cut marks (1).   moonEl  moon elevation (KW.MOON.el0).
//   Returns { back, mid, front, light, at, cam, k, view, missing }:
//     cam = KW.camera(view) (cam.project([x, y, h]) -> {x, y, s});   k(x, y, h = 0) = stock k (25.5 * px per cm) at a plan point;
//     at.<name> = { x, y, s, k } the screen point + px per cm + stock k; names: girl, feet (her feet), she, mask (her mask point), face, L1..L4 (pool centre on the ground), head1..head4 (lamp head), wall (the wall at L3, h 80),
//          and EVERY entry of KW.PLAN.SPOTS (girl1, she1, girl5, ..., ground point) plus <spot>Head (h 125 or 199 for she*). girl / she / feet / mask / face: o.spots = { girl: [x, y], she: [x, y] } or the shot's SPOTS.
//     back = sky, hills, far town, ground, both sides (houses, trees, walls, fences), poles, wires, props, all in depth order; front = anything nearer than 140 cm; mid = (only with o.split).
//     light = lamp pools on the ground + on the wall / fence faces, 3 nested flat blobs each (r 420 / 260 / 140 cm), the light cone of each lamp, the bulb disc (<= 40 px) with two flat rings. Screen blend, no blur.
//   groundShadow(pts, lamp, o) -> svg: THE SHADOW RULE (design section 2): `pts` = Fable's silhouette [[u cm along the plane, h cm up], ...] with feet at (0, 0); the plane is vertical through o.feet = [x, y], facing the lamp
//     `lamp` = "L3" | [x, y, h]; point p -> p' = L + (p - L) * L.h / (L.h - p.h) on the ground; u grows to the screen right of the lamp-to-feet direction when o.flip is false (default).
//     Hard-edged E.shadowGround multiply + a 1.5 % larger copy at 30 %, no blur. o.cam = a camera (default: the last street() camera), o.alpha (1), o.clipY [yMin, yMax] (-215, 232: the road; the wall catches the rest).
//     Place it after S.back, before the people.  Exports also: pos(s, off, h) (road coordinates -> plan), hull, ANCHORS_LOG.
// LOOK DECISIONS (all measured on the bench, design/anchors-street.json): the lamp poles are the props-lib concrete pole (520 tall, the design's wires at h 820/600 do not fit it: the wires hang from its 4 insulators at 514);
//   the lamp arm + head are drawn here in 3D so the head lands on the design px (A-BACK L4 464,738); upright props are billboards squeezed by the angle between the camera ray and their front.
// ==================================================================================================================
import * as LK from "./legend-kuchi-look.mjs";
import * as KW from "./legend-kuchi-world.mjs";

const M = LK.M, E = LK.E, { n, lerp, clamp, hash, mix, W, H, INK } = LK;
let PROPS = null; try { PROPS = await import("./legend-kuchi-props.mjs"); } catch { PROPS = null; }

const dr = (a) => a * Math.PI / 180;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const D = (pts, close = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
const blobP = (pts, ten = 0.5) => LK.smoothPath(pts, true, ten);
const ellp = (cx, cy, rx, ry, seed = 1, N = 14, amp = 0.06) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i * 3, amp); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

// moonlight on a face: how much its outward normal (away from `ref`) looks at the moon (az 100, el 14 -> 22), 0..1
const moonVec = () => KW.moonDir(VIEWMOON);
function moonLit(P3s, ref) {
  const a = P3s[0], b = P3s[1], c = P3s[2], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0]; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  const cx = (a[0] + c[0]) / 2 - ref[0], cy = (a[1] + c[1]) / 2 - ref[1], cz = (a[2] + c[2]) / 2 - ref[2]; if (nx * cx + ny * cy + nz * cz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const m = moonVec(); return Math.max(0, nx * m[0] + ny * m[1] + nz * m[2]);
}
const moonCol = () => mix(E.tube, E.bulb, 0.3);

// ---------------------------------------------------------------- the road frame: s along the centre line (0 = end of the bend), off to the south (+) / north (-)
const R0 = 1100, ARC = R0 * Math.PI / 2;
export function pos(s, off, h = 0) {
  if (s >= 0) return [s, off, h];
  if (s > -ARC) { const th = -s / R0, r = R0 + off; return [-r * Math.sin(th), -1100 + r * Math.cos(th), h]; }
  return [-(R0 + off), -1100 + s + ARC, h];
}
const tang = (s, off) => { const a = pos(s - 2, off), b = pos(s + 2, off), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
const frame = (s, off, side) => { const o = pos(s, off), t = tang(s, off), nm = [-t[1] * side, t[0] * side]; return (u, v, h) => [o[0] + t[0] * u + nm[0] * v, o[1] + t[1] * u + nm[1] * v, h]; };
const S_MIN = -4300, S_MAX = 8300;

// ---------------------------------------------------------------- per-call state
let BACKDROP = false, CAM, ITEMS, MISSING, SEED, VN, T0, LV, TH, SPLIT, GROUND = "", BASEY = 0, LASTCAM = null;
const lvl0 = (k, d) => (LV == null ? d : typeof LV.level === "function" ? LV.level(k, T0) : (LV[k] ?? d));
let DIP = null;   // o.dip { t, dur, depth } (1x seconds, FIX-1 A3.1): a short lamp dip; every lamp L1..L4 reads ONE curve (KW.lampLevel: floor 0.4) for bulb + cone + pool
const lvl = (k, d) => (/^L[1-4]$/.test(k) ? KW.lampLevel(lvl0(k, d), T0, DIP) : lvl0(k, d));
const add = (z, svg, o = {}) => { if (svg) ITEMS.push({ z, svg, ...o }); };
const dep = (P) => CAM.depth(P);
const pj = (x, y, h = 0) => CAM.project([x, y, h]);
const haze = (c, z) => mix(c, mix(M.sky1, M.sky2, 0.5), clamp((z - 2500) / 24000, 0, 0.5));
const onBox = (q, m = 60) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of q) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); } return b > -m && a < W + m && d > -m && c < H + m; };
const sOf = (P) => CAM.project(P).s;

// a world polygon -> path d (near-clipped, off-screen culled) or ""
function wd(P3s) { const q = CAM.poly(P3s, 14); if (q.length < 3 || !onBox(q)) return ""; return D(q); }
function fq(P3s, fill, o = {}) {
  const d = wd(P3s); if (!d) return "";
  const sw = o.ink ? ` stroke="${INK}" stroke-opacity="${o.io ?? 0.45}" stroke-width="${n(o.ink)}" stroke-linejoin="round"` : "";
  return `<path d="${d}" fill="${fill}"${o.op != null ? ` opacity="${n(o.op)}"` : ""}${sw}${o.blend ? ` style="mix-blend-mode:${o.blend}"` : ""}/>`;
}
// many 3D segments -> one path (near-clipped by depth)
function segs(list, col, wpx, op = 1) {
  let d = "";
  for (const [a, b] of list) {
    let da = dep(a) - 14, db = dep(b) - 14; if (da < 0 && db < 0) continue;
    let A = a, B = b; if (da < 0) { const t = da / (da - db); A = lerp3(a, b, t); } else if (db < 0) { const t = da / (da - db); B = lerp3(a, b, t); }
    const p = CAM.project(A), q = CAM.project(B);
    if ((p.x < -50 && q.x < -50) || (p.x > W + 50 && q.x > W + 50) || (p.y < -50 && q.y < -50) || (p.y > H + 50 && q.y > H + 50)) continue;
    d += `M${n(p.x)},${n(p.y)}L${n(q.x)},${n(q.y)}`;
  }
  return d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(wpx)}" stroke-linecap="round"${op < 1 ? ` opacity="${n(op)}"` : ""}/>` : "";
}
// ellipse / disc in a plane (centre c, unit axes ua / va, radii) as 3D points
const disc = (c, ua, va, ra, rb, N = 18, seed = 0, amp = 0) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + (amp ? jit(seed + i * 5, amp) : 0); return [c[0] + ua[0] * ra * Math.cos(a) * r + va[0] * rb * Math.sin(a) * r, c[1] + ua[1] * ra * Math.cos(a) * r + va[1] * rb * Math.sin(a) * r, c[2] + ua[2] * ra * Math.cos(a) * r + va[2] * rb * Math.sin(a) * r]; });
export function hull(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p;
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

// ---------------------------------------------------------------- sky, afterglow, moon, hills
const dirPt = (az, el, R = 1e5) => { const a = dr(az), e = dr(el), C = CAM.C, P = [C[0] + R * Math.cos(e) * Math.cos(a), C[1] + R * Math.cos(e) * Math.sin(a), C[2] + R * Math.sin(e)], q = CAM.project(P); return { x: q.x, y: q.y, ok: CAM.depth(P) > 0 }; };
const horizon = () => dirPt(CAM.v.yaw, 0).y;
function sky() {
  const yaw = CAM.v.yaw, F = CAM.F, gid = LK.uid("sg"), y0 = dirPt(yaw, 0).y, y1 = dirPt(yaw, 24).y, y2 = dirPt(yaw, 75).y, top = Math.min(y2, y0 - 400);
  let s = `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(top)}" x2="0" y2="${n(y0)}"><stop offset="0" stop-color="${M.sky0}"/><stop offset="${n(clamp((y1 - top) / (y0 - top), 0.1, 0.9))}" stop-color="${M.sky1}"/><stop offset="1" stop-color="${M.sky2}"/></linearGradient></defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#${gid})"/>`;
  // painted streak clouds (every 17 deg of azimuth)
  for (let i = 0; i < 22; i++) {
    const az = yaw - 70 + i * 6.5 + jit(i, 3), el = 5 + 40 * hash(i + 40) ** 1.3, q = dirPt(az, el); if (!q.ok || q.x < -300 || q.x > W + 300) continue;
    const w = clamp(F * (0.2 + 0.3 * hash(i + 60)), 140, 800), h = 5 + 12 * hash(i + 90);
    s += `<path d="M${n(q.x)},${n(q.y)} q${n(w * 0.3)},${n(-h)} ${n(w * 0.62)},${n(-h * 0.3)} t${n(w * 0.38)},${n(h * 0.5)} q${n(-w * 0.4)},${n(h * 0.9)} ${n(-w)},${n(-h * 0.2)}Z" fill="${mix(M.sky1, M.sky2, 0.45)}" opacity="${n(0.28 + 0.25 * hash(i + 120))}"/>`;
  }
  // stars grow with the threat
  const ns = Math.round(clamp(TH, 0, 1) * 90);
  for (let i = 0; i < ns; i++) {
    const az = yaw - 50 + hash(i + 300) * 100, el = 8 + 60 * hash(i + 700) ** 1.1, q = dirPt(az, el); if (!q.ok || q.x < 0 || q.x > W || q.y < 0 || q.y > y0 - 8) continue;
    const r = 1.4 + hash(i + 99) ** 2 * 3.2, qq = r * 0.28;
    s += `<path d="M0,${n(-r)}L${n(qq)},${n(-qq)}L${n(r)},0L${n(qq)},${n(qq)}L0,${n(r)}L${n(-qq)},${n(qq)}L${n(-r)},0L${n(-qq)},${n(-qq)}Z" fill="${E.bulb}" opacity="${n(0.3 + 0.5 * hash(i + 7))}" transform="translate(${n(q.x)},${n(q.y)}) rotate(${n(jit(i + 7, 20))})"/>`;
  }
  // afterglow in the west (az 180): three nested flat bands on the horizon
  const ag = lvl("afterglow", 1);
  if (ag > 0.01) {
    const a = dirPt(180, 1.5), span = Math.min(2600, F * 1.6);
    if (a.ok || Math.abs(((yaw - 180 + 540) % 360) - 180) < 100) {
      const ax = a.ok ? a.x : (((yaw - 180 + 540) % 360) - 180 > 0 ? -400 : W + 400);
      [[1, 0.5, 0.2], [0.68, 0.34, 0.26], [0.4, 0.2, 0.32], [0.2, 0.1, 0.4]].forEach(([fw, fh, al], j) => {
        const pts = ellp(ax, y0 - fh * 60, span * fw * 0.5, 320 * fh + 60, 13 + j, 16, 0.05);
        s += `<path d="${blobP(pts)}" fill="${E.afterglow}" opacity="${n(al * ag)}"/>`;
      });
    }
  }
  // moon + flat halo rings
  const mq = KW.moonAt(CAM, VIEWMOON), ml = lvl("moon", 0.5);
  if (mq.visible && ml > 0.02 && !(CAM.v.pitch <= -25)) {
    const Rm = mq.R, mc = mix(E.bulb, E.tube, 0.6), ring = (r, sd) => blobP(Array.from({ length: 22 }, (_, i) => { const an = i / 22 * Math.PI * 2, rr = r * (1 + jit(sd + i, 0.018)); return [mq.x + Math.cos(an) * rr, mq.y + Math.sin(an) * rr]; }));
    s += `<path d="${ring(Rm * 2.6, 11)}" fill="${mc}" opacity="${n(0.035 * ml * 2)}"/><path d="${ring(Rm * 1.9, 14)}" fill="${mc}" opacity="${n(0.05 * ml * 2)}"/><path d="${ring(Rm * 1.35, 12)}" fill="${mc}" opacity="${n(0.07 * ml * 2)}"/><path d="${ring(Rm, 13)}" fill="${mc}"/>`;
    const sh = mix(mc, M.sky1, 0.45);
    s += `<path d="M${n(mq.x + Rm * 0.2)},${n(mq.y - Rm * 0.97)}Q${n(mq.x + Rm * 1.32)},${n(mq.y)} ${n(mq.x + Rm * 0.15)},${n(mq.y + Rm * 0.98)}Q${n(mq.x + Rm * 0.82)},${n(mq.y)} ${n(mq.x + Rm * 0.2)},${n(mq.y - Rm * 0.97)}Z" fill="${sh}" opacity="0.6"/>`;
    for (const [ax, ay, r] of [[-0.32, -0.3, 0.17], [0.2, 0.34, 0.12], [-0.42, 0.36, 0.08], [0.32, -0.46, 0.07], [-0.08, 0.08, 0.06]]) s += `<ellipse cx="${n(mq.x + ax * Rm)}" cy="${n(mq.y + ay * Rm)}" rx="${n(r * Rm)}" ry="${n(r * Rm * 0.85)}" fill="${sh}" opacity="0.65"/>`;
  }
  // two far ridges (purple hills of the key paintings)
  [[1.2, 3.6, 31, 0.55], [2.2, 2.2, 7, 0.4]].forEach(([el0, amp, sd, hz]) => {
    const pts = []; for (let az = yaw - 62; az <= yaw + 62; az += 3) { const q = dirPt(az, el0 + amp * (0.55 * Math.sin(dr(az) * 3 + sd) + 0.3 * Math.sin(dr(az) * 7.3 + sd * 2.1) + 0.15 * Math.sin(dr(az) * 17 + sd * 3.7)) + 0.5, 3e5); if (q.ok) pts.push([q.x, q.y]); }
    if (pts.length < 3) return;
    const low = Math.max(y0 + 60, ...pts.map((p) => p[1]) ) + 40;
    s += `<path d="${D([[pts[0][0] - 20, low], ...pts, [pts[pts.length - 1][0] + 20, low]])}" fill="${mix(M.tree, M.sky2, hz)}"/>`;
  });
  return s;
}
const SHOT_OF = Object.fromEntries(Object.entries(KW.VIEW_OF).reverse().map(([k, v]) => [v, +k]));
let VIEWMOON = 14; const MOONK = 0.3, DIM = 0.05;

// ---------------------------------------------------------------- the ground: asphalt, patches, edge lines, gutter lids, manholes
function ground() {
  const y0 = horizon();
  let s = `<rect x="0" y="${n(Math.max(0, Math.min(H, y0)))}" width="${W}" height="${H}" fill="${mix(M.road, M.tree, 0.45)}"/>`;
  const road = M.road, lid = mix(M.block, M.road, 0.55), lidS = mix(lid, M.roadL, 0.5), edge = mix(M.paper, M.road, 0.62), dirt = mix(M.road, M.board, 0.4);
  const step = 300;
  for (let s0 = S_MIN; s0 < S_MAX; s0 += step) {
    const s1 = Math.min(S_MAX, s0 + step), mid = pos((s0 + s1) / 2, 0), z = dep(mid);
    if (z < -400 || z > 26000) continue;
    const sc = sOf(mid), hh = hash(s0 * 0.37 + 5), f = (a, b, o) => fq([pos(a, o[0]), pos(b, o[0]), pos(b, o[1]), pos(a, o[1])], o[2], o[3]);
    // asphalt, slightly different strip by strip, painted
    s += f(s0, s1 + 4, [-190, 190, haze(mix(mix(road, M.roadT, 0.25 + 0.5 * hash(s0 * 0.13)), moonCol(), 0.13), z)]);
    if (sc > 0.08) {
      // repair patches (flat dabs on the ground), tyre-worn bands, one crack
      const np = hh > 0.35 ? 1 + (hh > 0.8 ? 1 : 0) : 0;
      for (let i = 0; i < np; i++) { const a = s0 + 20 + hash(s0 + i * 7) * 180, w = 60 + hash(s0 + i * 3) * 130, o0 = -170 + hash(s0 + i * 11) * 220, ow = 50 + hash(s0 + i * 17) * 120; s += f(a, a + w, [o0, o0 + ow, mix(road, i % 2 ? M.roadL : M.roadT, 0.18), 0.8]); }
      s += f(s0, s1, [-95, -62, mix(road, M.roadT, 0.5), 0.14]) + f(s0, s1, [52, 88, mix(road, M.roadT, 0.5), 0.14]);
      if (hash(s0 * 0.9 + 3) > 0.45) { const a = s0 + hash(s0) * 250, o0 = -150 + hash(s0 + 2) * 300; s += segs([[pos(a, o0), pos(a + 80, o0 + 20 * jit(s0, 1))], [pos(a + 80, o0 + 20 * jit(s0, 1)), pos(a + 130, o0 + 60 * jit(s0 + 1, 1))]], M.roadL, Math.max(0.8, 1.2 * sc), 0.5); }
      // faded edge lines, broken in places
      if (hh < 0.9) s += f(s0 + 10, s1 - 20, [-172, -163, edge, 0.5]) + f(s0 + 10, s1 - 20, [163, 172, edge, 0.5]);
    } else s += f(s0, s1 + 4, [-172, -163, edge, 0.4]) + f(s0, s1 + 4, [163, 172, edge, 0.4]);
    // the south verge: concrete slabs to off 330, then gravel to 760 (no grass): joints, dabs
    s += f(s0, s1 + 3, [216, 330, haze(mix(lid, M.roadT, 0.3), z)]) + f(s0, s1 + 3, [330, 760, haze(mix(road, M.board, 0.4), z)]);
    if (sc > 0.1) { const L = []; for (let a = s0; a < s1; a += 120) L.push([pos(a, 216), pos(a, 330)]); s += segs(L, lidS, Math.max(0.6, 0.8 * sc), 0.5);
      for (let i = 0; i < 5; i++) { const a = s0 + hash(s0 + i * 3) * 280, o0 = 340 + hash(s0 + i * 7) * 380; s += f(a, a + 25 + 60 * hash(s0 + i), [o0, o0 + 12 + 40 * hash(s0 + i * 5), mix(M.board, i % 2 ? M.roadL : M.roadT, 0.4), 0.7]); } }
    // gutters + lids
    s += f(s0, s1 + 3, [190, 216, haze(lid, z)]) + f(s0, s1 + 3, [-206, -190, haze(lid, z)]);
    if (sc > 0.22) {
      let d = ""; for (let a = s0; a < s1; a += 60) { const q1 = pos(a, 190), q2 = pos(a, 216), q3 = pos(a, -206), q4 = pos(a, -190); d += segs([[q1, q2], [q3, q4]], lidS, Math.max(0.7, 0.9 * sc), 0.8); if (Math.round(a / 60) % 3 === 1) s += f(a + 14, a + 46, [199, 207, lidS, 0.9]); }
      s += d;
    }
    // 4th: the dark U-gutter edge line
    if (sc > 0.12) s += segs([[pos(s0, 190), pos(s1, 190)], [pos(s0, -190), pos(s1, -190)]], mix(M.road, INK, 0.5), Math.max(0.8, 2 * sc), 0.7);
  }
  // two manholes, a drain grate
  for (const [mx, my, r] of [[1900, 40, 32], [4450, -60, 32], [6700, 70, 32]]) { const c = [mx, my, 0], cp = pj(mx, my, 0); if (cp.z < 30 || !onBox([[cp.x, cp.y]], 700)) continue; s += fq(disc(c, [1, 0, 0], [0, 1, 0], r, r, 16), mix(M.road, M.roadT, 0.6), { ink: Math.max(0.7, 0.5 * cp.s), op: 1 }) + fq(disc(c, [1, 0, 0], [0, 1, 0], r * 0.7, r * 0.7, 14), mix(M.road, INK, 0.25), { op: 0.7 }); }
  // the end of road A at the corner: lane B mouth (dark, unlit), cross wall
  s += fq([pos(7800, -190), pos(8250, -190), pos(8250, 190), pos(7800, 190)], mix(M.road, M.roadT, 0.3));
  s += fq([[7430, 190, 0], [7770, 190, 0], [7770, 1300, 0], [7430, 1300, 0]], mix(M.road, M.tree, 0.2));
  // THE wall's chalk hopscotch on the ground at L3
  if (CAM.depth([5000, -80, 0]) > 20) {
    const chalk = mix(M.paper, M.road, 0.35), sq = 38, cells = [[0, 0], [0, 1], [-0.5, 2], [0.5, 2], [0, 3], [0, 4], [-0.5, 5], [0.5, 5], [0, 6]]; let d = [];
    cells.forEach(([cx, cy]) => { const x0 = 4830 + cy * sq, y0b = -150 + (cx + 0.5) * sq; d.push([[x0, y0b, 0], [x0 + sq, y0b, 0]], [[x0 + sq, y0b, 0], [x0 + sq, y0b + sq, 0]], [[x0 + sq, y0b + sq, 0], [x0, y0b + sq, 0]], [[x0, y0b + sq, 0], [x0, y0b, 0]]); });
    s += segs(d, chalk, Math.max(0.8, 1.4 * sOf([5000, -80, 0])), 0.55);
    s += fq(disc([4820, -75, 0], [1, 0, 0], [0, 1, 0], 14, 8, 10, 4, 0.1), chalk, { op: 0.45 });
  }
  return s;
}

// ---------------------------------------------------------------- the north block wall (h 150, openwork band 100-125), gates, moss
function northWall() {
  const WY = -205, H1 = 150, step = 300, blk = M.block;
  for (let s0 = S_MIN; s0 < S_MAX; s0 += step) {
    const s1 = s0 + step, midS = (s0 + s1) / 2, mid = pos(midS, WY, 75), z = dep(mid); if (z < -step || z > 22000) continue;
    const sc = sOf(mid), seed = Math.round(s0 / 10);
    const gate = [1700, 3650, 6100, 6900].some((g) => s0 <= g && g < s1) ? [1700, 3650, 6100, 6900].find((g) => s0 <= g && g < s1) : null;
    const piece = (a, b) => {
      const c = mix(haze(mix(mix(blk, INK, BACKDROP ? 0.4 : 0.26), M.blockT, 0.15 + 0.5 * hash(seed + a * 0.01)), z), moonCol(), 0.17 * lvl("moon", 0.5) * 2 * MOONK * 2); let q = fq([pos(a, WY, 0), pos(b, WY, 0), pos(b, WY, H1), pos(a, WY, H1)], c, { ink: Math.max(0.5, 0.35 * sc), io: 0.3 });
      // courses + stagger joints
      if (sc > 0.12) { const L = []; for (let h = 20; h < H1; h += 25) L.push([pos(a, WY, h), pos(b, WY, h)]); q += segs(L, M.blockL, Math.max(0.6, 0.5 * sc), 0.32); }
      if (sc > 0.45 && !BACKDROP) { const L = []; for (let h = 0, r = 0; h < H1 - 1; h += 25, r++) for (let u = a + ((r % 2) * 20); u < b; u += 40) if (h < 100 || h >= 125) L.push([pos(u, WY, h), pos(u, WY, Math.min(H1, h + 25))]); q += segs(L, M.blockL, Math.max(0.6, 0.5 * sc), 0.28); }
      // openwork band h 100-125: dark openings in a lattice
      if (sc > 0.2) { let o = ""; for (let u = Math.ceil(a / 25) * 25; u + 25 <= b + 0.1; u += 25) { const dk = mix(c, INK, 0.12); o += fq([pos(u + 5, WY, 105), pos(u + 20, WY, 105), pos(u + 20, WY, 120), pos(u + 5, WY, 120)], dk, { op: 0.85 }); if (sc > 0.7) o += segs([[pos(u + 12.5, WY, 105), pos(u + 12.5, WY, 120)], [pos(u + 5, WY, 112.5), pos(u + 20, WY, 112.5)]], blk, Math.max(0.6, 1.4 * sc), 0.9); } q += o; }
      else q += fq([pos(a, WY, 100), pos(b, WY, 100), pos(b, WY, 125), pos(a, WY, 125)], mix(c, INK, 0.1), { op: 0.7 });
      // cap, top face, back face
      q += fq([pos(a, WY, H1), pos(b, WY, H1), pos(b, WY - 14, H1), pos(a, WY - 14, H1)], haze(mix(blk, M.sky2, 0.3), z), { op: 0.9 }) + fq([pos(a, WY, H1 - 8), pos(b, WY, H1 - 8), pos(b, WY, H1), pos(a, WY, H1)], mix(blk, M.blockL, 0.2), { op: 0.85 });
      // moss under the cap, dark foot (damp), streaks
      if (!BACKDROP && (hash(seed * 1.7 + a) > 0.55 || (a > 4700 && a < 5300))) for (let i = 0; i < ((a > 4700 && a < 5300) ? 7 : 2); i++) { const u = a + 10 + hash(seed + i * 9 + a) * (b - a - 20), hh = 40 + hash(seed + i * 13) * 85; q += fq([pos(u, WY, H1 - 6), pos(u + 7, WY, H1 - 6), pos(u + 12 * jit(i + seed, 1), WY, H1 - hh), pos(u + 2, WY, H1 - hh * 0.9)], mix(M.tree, blk, 0.45), { op: 0.55 }); }
      q += fq([pos(a, WY, 0), pos(b, WY, 0), pos(b, WY, 9), pos(a, WY, 9)], mix(M.blockL, M.road, 0.3), { op: 0.5 });
      return q;
    };
    if (s1 > 2600 && s0 < 3100) { if (s0 < 2600) add(z - 120, piece(s0, 2600)); if (s1 > 3100) add(z - 120, piece(3100, s1)); continue; }   // the dagashi shop stands here (its own prop + roof, see props())
    if (gate != null) {
      const g0 = gate - 85, g1 = gate + 85; add(z, piece(s0, g0)); add(z, piece(g1, s1));
      const dz = dep(pos(gate, WY, 80)), scg = sOf(pos(gate, WY, 80)), wood = M.board, wl = M.wood;
      let q = fq([pos(g0, WY - 2, 0), pos(g1, WY - 2, 0), pos(g1, WY - 2, 190), pos(g0, WY - 2, 190)], mix(M.tree, INK, 0.5)) + fq([pos(g0 + 10, WY - 2, 0), pos(g1 - 10, WY - 2, 0), pos(g1 - 10, WY - 2, 175), pos(g0 + 10, WY - 2, 175)], mix(M.tree, M.board, 0.5));
      for (const u of [g0, g1 - 12]) q += fq([pos(u, WY, 0), pos(u + 12, WY, 0), pos(u + 12, WY, 215), pos(u, WY, 215)], haze(wl, z), { ink: Math.max(0.6, 0.4 * scg) });
      q += fq([pos(g0 - 15, WY + 6, 205), pos(g1 + 15, WY + 6, 205), pos(g1 + 25, WY - 40, 245), pos(g0 - 25, WY - 40, 245)], M.roof, { ink: Math.max(0.6, 0.4 * scg) });
      if (scg > 0.25) { const L = []; for (let i = 1; i < 5; i++) L.push([lerp3(pos(g0 - 15, WY + 6, 205), pos(g0 - 25, WY - 40, 245), i / 5), lerp3(pos(g1 + 15, WY + 6, 205), pos(g1 + 25, WY - 40, 245), i / 5)]); q += segs(L, M.roofL, Math.max(0.6, 0.5 * scg), 0.5); }
      q += fq([pos(g0 - 25, WY + 6, 205), pos(g1 + 25, WY + 6, 205), pos(g1 + 25, WY + 6, 212), pos(g0 - 25, WY + 6, 212)], M.roofL, { op: 0.8 });
      add(dz - 90, q);
    } else add(z - 120, piece(s0, s1));
  }
}

// ---------------------------------------------------------------- houses (kawara roofs, plaster, warm frosted windows, TV aerials), trees
function aerial(P, h, seed, sc) {
  const col = mix(M.pole, INK, 0.5), L = [[[P[0], P[1], h], [P[0], P[1], h + 160]]]; for (let i = 0; i < 5; i++) { const hh = h + 60 + i * 20, w = 26 - i * 3; L.push([[P[0], P[1] - w, hh], [P[0], P[1] + w, hh]]); }
  return segs(L, col, Math.max(1, 1.4 * sc), 0.85);
}
function treeAt(P, r, hgt, seed) {
  const q = CAM.project([P[0], P[1], hgt * 0.55]), z = q.z; if (z < 40 || z > 22000) return; const R = r * q.s, base = CAM.project([P[0], P[1], 0]);
  if (!onBox([[q.x - R, q.y - R], [q.x + R, q.y + R]], 100)) return;
  let s = ""; const dk = haze(M.tree, z), lt = haze(M.treeT, z);
  s += `<path d="${D([[base.x - 3 * base.s, base.y], [base.x + 3 * base.s, base.y], [q.x + 2 * base.s, q.y], [q.x - 2 * base.s, q.y]])}" fill="${mix(M.board, INK, 0.3)}"/>`;
  const nb = R > 12 ? 7 : 3;
  for (let i = 0; i < nb; i++) { const a = i / nb * 6.28 + seed, rr = R * (0.45 + 0.1 * hash(seed + i)), cx = q.x + Math.cos(a) * R * 0.5, cy = q.y + Math.sin(a) * R * 0.4; s += `<path d="${blobP(ellp(cx, cy, rr, rr * 0.82, seed + i * 7, 12, 0.1))}" fill="${i % 2 ? dk : mix(dk, lt, 0.5)}"/>`; }
  s += `<path d="${blobP(ellp(q.x, q.y, R * 0.6, R * 0.5, seed, 12, 0.1))}" fill="${dk}"/>`;
  if (R > 10) { for (let i = 0; i < 9; i++) { const a = hash(seed + i * 3) * 6.28, d = R * 0.7 * hash(seed + i * 5); s += `<ellipse cx="${n(q.x + Math.cos(a) * d)}" cy="${n(q.y + Math.sin(a) * d * 0.8)}" rx="${n(R * 0.14)}" ry="${n(R * 0.08)}" fill="${mix(lt, M.pink, 0.15)}" opacity=".8"/>`; } if (hash(seed + 99) > 0.5) for (let i = 0; i < 5; i++) { const a = hash(seed + i * 9) * 6.28, d = R * 0.65 * hash(seed + i * 4); s += `<circle cx="${n(q.x + Math.cos(a) * d)}" cy="${n(q.y + Math.sin(a) * d * 0.8)}" r="${n(Math.max(1.2, R * 0.045))}" fill="${M.pink}" opacity=".85"/>`; } }
  add(z, s);
}
function house(side, s, off, w, d, hWall, roofH, seed, forceLit = false) {
  const F = frame(s, off, side), ctr = F(0, d / 2, hWall + roofH * 0.5), z0 = dep(ctr); if (z0 < -w || z0 > 24000) return;
  const cq = CAM.project(ctr), sc = cq.s, he = hWall, hr = he + roofH, ov = 70, Wd = w / 2 + ov, rl = w * 0.46, hz = z0;
  const probe = [F(-Wd, -ov, he), F(Wd, -ov, he), F(0, d / 2, hr), F(-w / 2, 0, 0), F(w / 2, 0, 0)].map((p) => CAM.project(p)), ok = probe.some((p) => p.z > 14 && p.x > -500 && p.x < W + 500);
  if (!ok) return;
  const plas = haze(mix(mix(M.plaster, INK, DIM * 0.7), M.plasterT, 0.2 + 0.6 * hash(seed + 1)), hz), plasS = haze(mix(plas, M.plasterL, 0.35), hz), board = haze(M.board, hz), roof = haze(mix(M.roof, M.roofT, 0.3 * hash(seed + 3)), hz), roofL = haze(M.roofL, hz);
  const faces = [];
  const face = (P3s, fill, deco = "", bias = 0) => { const d2 = wd(P3s); if (!d2) return; fill = mix(fill, moonCol(), clamp(0.5 * moonLit(P3s, ctr) * lvl("moon", 0.5) * 2 * MOONK, 0, 0.5)); const c = [0, 1, 2].map((i) => P3s.reduce((a, p) => a + p[i], 0) / P3s.length); faces.push({ z: dep(c) + bias, svg: `<path d="${d2}" fill="${fill}" stroke="${INK}" stroke-opacity=".4" stroke-width="${n(Math.max(0.5, 0.35 * sc))}" stroke-linejoin="round"/>${deco}` }); };
  // roof planes with kawara courses
  const roofDeco = (A, B, C, Dd, hips) => { // A-B eave, C-D ridge; courses parallel to the eave, channels along the slope
    let q = ""; const m = clamp(Math.round(w * sc / 7), 4, 34), nc = clamp(Math.round(roofH * sc / 5), 3, 14); if (sc < 0.06) return q;
    const L = []; for (let i = 1; i < nc; i++) { const v = i / nc; L.push([lerp3(A, Dd, v), lerp3(B, C, v)]); }
    q += segs(L, roofL, Math.max(0.5, 0.5 * sc), 0.55); const L2 = []; for (let j = 1; j < m; j++) { const u = j / m; L2.push([lerp3(A, B, u), lerp3(Dd, C, u)]); } q += segs(L2, roofL, Math.max(0.5, 0.35 * sc), 0.35);
    q += fq([A, B, lerp3(B, C, 0.07), lerp3(A, Dd, 0.07)], mix(roofL, INK, 0.3), { op: 0.7 }); // eave tile ends
    q += fq([lerp3(A, Dd, 0.93), lerp3(B, C, 0.93), C, Dd], mix(roofL, M.sky2, 0.1), { op: 0.75 }); // ridge cap
    if (sc > 0.45) { const t = []; for (let j = 0; j < m; j++) { const u = (j + 0.5) / m, p = lerp3(A, B, u), pp = CAM.project(p); t.push(`M${n(pp.x - 1.8 * pp.s * (w / m))},${n(pp.y)}a${n(1.8 * pp.s * (w / m))},${n(1.6 * pp.s * (w / m))} 0 1,0 ${n(3.6 * pp.s * (w / m))},0`); } q += `<path d="${t.join("")}" fill="none" stroke="${mix(roofL, M.roof, 0.3)}" stroke-width="${n(Math.max(0.5, 0.3 * sc))}" opacity=".6"/>`; }
    return q;
  };
  const f0 = F(-Wd, -ov, he), f1 = F(Wd, -ov, he), r1 = F(rl / 2, d / 2, hr), r0 = F(-rl / 2, d / 2, hr), b0 = F(-Wd, d + ov, he), b1 = F(Wd, d + ov, he);
  face([b0, b1, r1, r0], roof, roofDeco(b0, b1, r1, r0), 40);
  face([f0, b0, r0], mix(roof, M.roofL, 0.12), "", 20); face([f1, b1, r1], mix(roof, M.roofL, 0.12), "", 20);
  face([f0, f1, r1, r0], roof, roofDeco(f0, f1, r1, r0), 10);
  // walls: side walls dark boards + plaster; front plaster with windows
  face([F(-w / 2, 0, 0), F(-w / 2, d, 0), F(-w / 2, d, he), F(-w / 2, 0, he)], plasS, "", 30); face([F(w / 2, 0, 0), F(w / 2, d, 0), F(w / 2, d, he), F(w / 2, 0, he)], plasS, "", 30);
  let deco = fq([F(-w / 2, -1, 0), F(w / 2, -1, 0), F(w / 2, -1, 85), F(-w / 2, -1, 85)], board, { op: 0.95 });
  if (sc > 0.1) { const nwin = Math.max(1, Math.floor(w / 270)); for (let i = 0; i < nwin; i++) for (const wl of hWall > 400 ? [70, 330] : [105]) {
    const u0 = -w / 2 + (i + 0.5) * w / nwin - 62, lit = forceLit || hash(seed * 3 + i * 11 + wl) > 0.2, wh = wl + 100, P4 = (a, b, c) => [F(u0 + a, -2, wl + b), F(u0 + a + c[0], -2, wl + b), F(u0 + a + c[0], -2, wl + b + c[1]), F(u0 + a, -2, wl + b + c[1])];
    deco += fq(P4(-9, -9, [142, 118]), haze(M.woodL, hz), { op: 0.9 });
    if (lit) deco += fq(P4(-26, -26, [178, 154]), E.window, { op: 0.3 }) + fq(P4(0, 0, [124, 100]), E.window) + fq(P4(0, 0, [124, 100]).map((p, k) => (k < 2 ? p : [p[0], p[1], p[2] - 20])), mix(E.window, M.iwall, 0.35), { op: 0.85 });
    else deco += fq(P4(0, 0, [124, 100]), mix(M.glass, M.tree, 0.6));
    if (sc > 0.2) { const L = []; for (let k = 1; k < 4; k++) L.push([F(u0 + 31 * k, -3, wl), F(u0 + 31 * k, -3, wl + 100)]); for (let k = 1; k < 3; k++) L.push([F(u0, -3, wl + 33 * k), F(u0 + 124, -3, wl + 33 * k)]); deco += segs(L, haze(M.woodL, hz), Math.max(0.6, 0.9 * sc), 0.9); }
    deco += fq([F(u0 - 12, -4, wl - 14), F(u0 + 136, -4, wl - 14), F(u0 + 136, -4, wl - 9), F(u0 - 12, -4, wl - 9)], haze(M.plasterL, hz), { op: 0.6 });
  } }
  if (hWall > 400) deco += fq([F(-w / 2, -3, 236), F(w / 2, -3, 236), F(w / 2, -3, 252), F(-w / 2, -3, 252)], haze(M.woodL, hz), { op: 0.7 });
  face([F(-w / 2, 0, 0), F(w / 2, 0, 0), F(w / 2, 0, he), F(-w / 2, 0, he)], plas, deco, 0);
  faces.sort((a, b) => b.z - a.z); for (const f of faces) add(f.z + 20, f.svg);
  if (hash(seed + 17) > 0.45) { const P = F(rl * 0.3, d / 2, hr); add(z0 - 40, aerial(P, hr, seed, sc)); }
}
function rows() {
  const defs = [
    // side, off front, depth, rows seeds
    [-1, -560, 520, 1.0, 11], [-1, -1450, 560, 1.15, 29], [-1, -2600, 600, 1.3, 47], [1, 640, 520, 1.0, 83], [1, 1500, 560, 1.15, 101], [1, 2700, 600, 1.3, 131],
  ];
  for (const [side, off, d, rh, sd] of defs) {
    let s = S_MIN + 200 * hash(sd);
    while (s < S_MAX) {
      const w = 760 + 520 * hash(sd + s * 0.011), gap = 80 + 260 * hash(sd + s * 0.017 + 3), c = s + w / 2;
      const r = R0 + off; if (!(c < 0 && c > -ARC && r < 380) && !(c < -ARC && off < -900) ) {
        const tall = hash(sd + c * 0.013) > 0.55, hW = tall ? 520 : 270, rf = (tall ? 240 : 270) * rh;
        if (BACKDROP && side === -1 && off === -560 && c > -900 && c < 900) { /* the frame-0 house stands here */ } else if (!(side === 1 && off < 700 && c > 2500 && c < 3300)) house(side, c, off, w, d, hW * (rh > 1 ? 1.1 : 1), rf, Math.round(sd * 7 + c * 0.1));
        if (gap > 140 && hash(sd + c * 0.021) > 0.3 && !(BACKDROP && Math.abs(c) < 1000)) treeAt(frame(c + w / 2 + gap / 2, off, side)(0, d * 0.3, 0), 150 + 120 * hash(sd + c), 280 + 220 * hash(sd + c + 1), Math.round(c * 0.1 + sd));
      }
      s += w + gap;
    }
  }
  // garden trees between the wall and the first row, and behind the S fence
  for (let c = S_MIN + 300; c < S_MAX; c += 520 + 380 * hash(c * 0.3)) { if (c < 0 && c > -ARC) continue; if (hash(c * 0.7) > 0.4 && !(BACKDROP && Math.abs(c) < 1000)) treeAt(frame(c, -300, -1)(0, 60, 0), 130 + 100 * hash(c), 320 + 200 * hash(c + 1), Math.round(c * 0.05)); if (hash(c * 0.9 + 4) > 0.55 && !(c > -900 && c < 800) && !(CAM.C[1] > 225 && Math.abs(CAM.v.yaw + 90) < 70)) treeAt(frame(c, 330, 1)(0, 50, 0), 110 + 80 * hash(c + 2), 250 + 180 * hash(c + 1), Math.round(c * 0.05) + 3); }
}

// ---------------------------------------------------------------- frame-0 backdrop (A-SIDE): one lit house behind the pair, a camellia shrub in the right third
function camellia(x, y, r, hgt, seed) {
  const q = CAM.project([x, y, hgt]), z = q.z; if (z < 40) return; const R = r * q.s; if (!onBox([[q.x - R, q.y - R], [q.x + R, q.y + R]], 100)) return;
  let g = ""; const dk = haze(M.tree, z), lt = haze(M.treeT, z);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + seed, cx = q.x + Math.cos(a) * R * 0.45, cy = q.y + Math.sin(a) * R * 0.32; g += `<path d="${blobP(ellp(cx, cy, R * 0.5, R * 0.42, seed + i * 5, 12, 0.1))}" fill="${i % 2 ? dk : mix(dk, lt, 0.45)}"/>`; }
  const bl = mix(M.pink, M.red, 0.55);
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4, d = R * (0.2 + 0.4 * hash(seed + i)), bx = q.x + Math.cos(a) * d, by = q.y + Math.sin(a) * d * 0.7, br = Math.max(7, R * 0.11); g += `<circle cx="${n(bx)}" cy="${n(by)}" r="${n(br)}" fill="${bl}"/><circle cx="${n(bx)}" cy="${n(by)}" r="${n(br * 0.4)}" fill="${mix(bl, E.window, 0.5)}"/>`; }
  add(z - 140, g);
}
function backdrop() {
  house(-1, 0, -560, 1000, 520, 270, 270, 4242, true);
  camellia(60, -300, 95, 240, 7);
}

// ---------------------------------------------------------------- sky dressing: wires, cloud streaks; low angles (pitch <= -25) also the L3 pole + arm + head, an eave + lit window, the moon
function skyDress(low) {
  const ink = INK, cl = mix(M.sky0, M.sky1, 0.6); let s = "";
  [[20, 110, 480, 22], [660, 210, 420, 18], [30, 440, 380, 24], [700, 520, 340, 16], [90, 720, 300, 20]].forEach(([x, y, w, h], i) => { s += `<path d="M${x},${y}q${n(w * 0.3)},${-h} ${n(w * 0.62)},${n(-h * 0.3)}t${n(w * 0.38)},${n(h * 0.5)}q${n(-w * 0.4)},${n(h * 0.9)} ${-w},${n(-h * 0.2)}Z" fill="${cl}" opacity="${n(0.75)}"/>`; });
  [[350, 70], [455, 80], [575, 90]].forEach(([y, sag], i) => { s += `<path d="M-20,${y}Q540,${y + sag} 1100,${y - 14 - i * 6}" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" opacity=".85"/>`; });
  if (!low) return s;
  const mc = mix(E.bulb, E.tube, 0.6), mx = 870, my = 640, R = 100;
  s += `<circle cx="${mx}" cy="${my}" r="${R * 1.9}" fill="${mc}" opacity=".06"/><circle cx="${mx}" cy="${my}" r="${R * 1.35}" fill="${mc}" opacity=".1"/><circle cx="${mx}" cy="${my}" r="${R}" fill="${mc}"/><ellipse cx="${mx - 30}" cy="${my - 25}" rx="17" ry="14" fill="${mix(mc, M.sky1, 0.4)}" opacity=".6"/><ellipse cx="${mx + 25}" cy="${my + 30}" rx="12" ry="10" fill="${mix(mc, M.sky1, 0.4)}" opacity=".6"/>`;
  return s;
}
function lowDress() {   // screen-space near things (the camera stands under the lamp): the L3 pole at the right 15 %, an eave corner + lit window on the left
  const lv = lvl("L3", 1), pc = M.pole, pl = mix(pc, INK, 0.5); let g = "";
  g += `<path d="${D([[1012, -20], [1048, -20], [1052, 1920], [1008, 1920]])}" fill="${pc}" stroke="${INK}" stroke-opacity=".5" stroke-width="2"/><path d="${D([[1012, -20], [1022, -20], [1020, 1920], [1008, 1920]])}" fill="${M.poleT}" opacity=".6"/>`;
  g += `<path d="M1030,170Q1000,120 968,126T930,150" fill="none" stroke="${mix(pc, INK, 0.4)}" stroke-width="9" stroke-linecap="round"/>`;
  if (PROPS) g += PROPS.prop("lampHead", 930, 160, 1.5, { seed: SEED + 5, level: lv }, T0);
  add(40, g, { near: true });
  let e = `<path d="${D([[0, 640], [380, 780], [380, 1920], [0, 1920]])}" fill="${mix(M.plaster, INK, 0.12)}"/><path d="${D([[0, 470], [440, 640], [380, 800], [0, 650]])}" fill="${M.roof}" stroke="${INK}" stroke-opacity=".4" stroke-width="2"/>`;
  for (let i = 0; i < 11; i++) { const u = i / 10, x = 18 + u * 380, y = 662 + u * 135 + (u > 0.97 ? 0 : 0); e += `<path d="M${n(x - 16)},${n(y)}a16,14 0 1,0 32,0" fill="${mix(M.roofL, M.roof, 0.3)}" stroke="${INK}" stroke-opacity=".5" stroke-width="1.5"/>`; }
  for (let i = 1; i < 6; i++) e += `<path d="M0,${470 + i * 30}L${n(430 - i * 10)},${640 + i * 26}" stroke="${M.roofL}" stroke-width="2" opacity=".5"/>`;
  e += `<rect x="40" y="1000" width="250" height="900" fill="${M.woodL}"/><rect x="58" y="1018" width="214" height="864" fill="${E.window}"/><rect x="58" y="1018" width="214" height="300" fill="${mix(E.window, M.iwall, 0.35)}" opacity=".7"/>`;
  e += `<path d="M129,1018V1882M200,1018V1882M58,1318H272M58,1618H272" stroke="${M.woodL}" stroke-width="7"/>`;
  add(9e4 - 5, e);
}
// ---------------------------------------------------------------- the south side: plank fence, pots; the dagashi shop gap is left to the prop
function southFence() {
  const FY = 232, FH = 170, step = 300;
  for (let s0 = S_MIN; s0 < S_MAX; s0 += step) {
    const s1 = s0 + step, mid = pos((s0 + s1) / 2, FY, 80), z = dep(mid); if (z < -step || z > 20000) continue;
    if (s1 > 7430 && s0 < 7770) continue;
    if (CAM.C[1] > 225 && Math.abs(CAM.v.yaw + 90) < 70) continue;   // the camera stands on the south verge looking north: no fence in front of it
    if (s1 > -800 && s0 < 700) continue;                  // the open corner lot behind the bend (the camera stands here)                 // lane B opens
    const sc = sOf(mid), seed = Math.round(s0 / 10), c = haze(mix(M.board, M.boardT, 0.2 + 0.6 * hash(seed)), z);
    let q = fq([pos(s0, FY, 0), pos(s1, FY, 0), pos(s1, FY, FH), pos(s0, FY, FH)], c, { ink: Math.max(0.5, 0.35 * sc), io: 0.35 });
    if (sc > 0.15) { const L = []; for (let u = s0; u < s1; u += 14) L.push([pos(u, FY, 0), pos(u, FY, FH - (hash(u * 0.7) > 0.5 ? 0 : 6))]); q += segs(L, mix(M.boardL, M.board, 0.4), Math.max(0.5, 0.4 * sc), 0.5); }
    const rails = []; for (const h of [30, 110]) rails.push([pos(s0, FY - 1, h), pos(s1, FY - 1, h)]); q += segs(rails, mix(M.woodL, M.board, 0.3), Math.max(1.2, 7 * sc), 0.75);
    if (sc > 0.15) { const L = []; for (let u = s0 + 40; u < s1; u += 150) L.push([pos(u, FY - 2, 0), pos(u, FY - 2, FH + 8)]); q += segs(L, mix(M.wood, M.board, 0.5), Math.max(1.4, 9 * sc), 0.8); }
    q += fq([pos(s0, FY, FH), pos(s1, FY, FH), pos(s1, FY + 6, FH + 4), pos(s0, FY + 6, FH + 4)], haze(M.woodT, z), { op: 0.8 });
    if (hash(seed * 1.3) > 0.6) q += segs([[pos(s0 + 120, FY - 1, 8), pos(s0 + 140, FY - 1, 90)], [pos(s0 + 200, FY - 1, 8), pos(s0 + 190, FY - 1, 70)]], mix(M.tree, M.board, 0.5), Math.max(1, 5 * sc), 0.5); // damp streaks
    add(z - 120, q);
    // pots with flowers (camellia / hydrangea) at the fence foot
    if (hash(seed * 2.3 + 1) > 0.45 && sc > 0.06) { const u = s0 + 60 + hash(seed) * 180, P = pos(u, FY - 22, 0), pq = CAM.project(P); if (pq.z > 40) { const k = pq.s; let g = `<path d="${D([[pq.x - 17 * k, pq.y], [pq.x + 17 * k, pq.y], [pq.x + 22 * k, pq.y - 30 * k], [pq.x - 22 * k, pq.y - 30 * k]])}" fill="${haze(M.red, z)}" stroke="${INK}" stroke-opacity=".4" stroke-width="${n(Math.max(0.5, 0.5 * k))}"/>`; g += `<path d="${blobP(ellp(pq.x, pq.y - 52 * k, 32 * k, 26 * k, seed, 12, 0.1))}" fill="${haze(M.tree, z)}"/><path d="${blobP(ellp(pq.x + 7 * k, pq.y - 58 * k, 20 * k, 15 * k, seed + 3, 10, 0.1))}" fill="${haze(M.treeT, z)}"/>`; for (let i = 0; i < 4; i++) g += `<circle cx="${n(pq.x + jit(seed + i, 22) * k)}" cy="${n(pq.y - (45 + 14 * hash(seed + i * 3)) * k)}" r="${n(Math.max(1.2, 6.5 * k))}" fill="${M.pink}"/>`; add(pq.z - 130, g); } }
  }
}
function northPots() {
  for (let c = S_MIN; c < S_MAX; c += 410) { const seed = Math.round(c / 10); if (hash(seed * 1.9 + 2) < 0.62 || (c > 4600 && c < 5400)) continue; if (c > -ARC - 100 && c < 100) continue;
    const u = c + 100 * hash(seed), P = pos(u, -196, 0), pq = CAM.project(P); if (pq.z < 40 || pq.z > 9000) continue; const k = pq.s, z = pq.z;
    let g = `<path d="${D([[pq.x - 15 * k, pq.y], [pq.x + 15 * k, pq.y], [pq.x + 20 * k, pq.y - 28 * k], [pq.x - 20 * k, pq.y - 28 * k]])}" fill="${haze(mix(M.red, M.board, 0.3), z)}" stroke="${INK}" stroke-opacity=".4" stroke-width="${n(Math.max(0.5, 0.5 * k))}"/>`;
    g += `<path d="${blobP(ellp(pq.x, pq.y - 48 * k, 28 * k, 22 * k, seed, 12, 0.1))}" fill="${haze(M.tree, z)}"/>`; for (let i = 0; i < 4; i++) g += `<circle cx="${n(pq.x + jit(seed + i, 20) * k)}" cy="${n(pq.y - (42 + 12 * hash(seed + i * 3)) * k)}" r="${n(Math.max(1.2, 6 * k))}" fill="${M.pink}"/>`;
    add(z - 150, g); }
}

// ---------------------------------------------------------------- poles, lamp arms + heads, wires, props
const POLES = (() => { const a = []; for (let s = -5000; s <= 8200; s += 1250) { const lamp = [0, 2500, 5000, 7400].indexOf(s); a.push({ s, lamp: lamp >= 0 ? lamp + 1 : 0 }); } return a; })();
POLES.splice(0, POLES.length, ...[-5000, -3750, -2500, -1250, 0, 1250, 2500, 3750, 5000, 6200, 7400].map((s) => ({ s, lamp: [0, 2500, 5000, 7400].indexOf(s) + 1 })));
let LX = { 1: 0, 2: 2500, 3: 5000, 4: 7400 };
const LAMP = (i) => { const L = KW.PLAN.LAMPS["L" + i]; return { ...L, head: [LX[i], L.head[1], L.head[2]], pole: [LX[i], L.pole[1]] }; };
function poles() {
  const prs = []; // wires between neighbours: from the 4 insulators (arm 170 wide, h 514)
  for (const p of POLES) {
    p.sx = p.lamp ? LX[p.lamp] : p.s; const base = pos(p.sx, -240, 0), cq = CAM.project(base), z = cq.z; p.base = base; if (z < 20 || z > 24000) continue;
    const k = cq.s; p.k = k; p.z = z;
    if (p.lamp) { const Lh = LAMP(p.lamp).head, hq = CAM.project([Lh[0], Lh[1], Lh[2] - 13]), lv = lvl("L" + p.lamp, 1), arm = [[p.sx, -240, 452], [p.sx, -228, 478], [p.sx, -196, 498], [p.sx, -156, 500], [p.sx, -132, 486]].map(([x, y, h]) => [x, y, h]);
      let g = PROPS ? PROPS.prop("pole", cq.x, cq.y, k, { seed: SEED + p.s, tf: p.s === 2500, arm: 0, dir: 1, yaw: CAM.v.yaw }, T0) : "";
      g += segs(arm.slice(0, -1).map((a, i) => [a, arm[i + 1]]), mix(M.pole, INK, 0.4), Math.max(2, 7 * k));
      add(z - 60, g, { near: true });
      if (PROPS) add(z - 90, PROPS.prop("lampHead", hq.x, hq.y, hq.s, { seed: SEED + p.s + 3, level: lv }, T0), { near: true });
    } else if (PROPS) add(z - 60, PROPS.prop("pole", cq.x, cq.y, k, { seed: SEED + p.s, tf: false, arm: 0, yaw: CAM.v.yaw }, T0));
  }
  // wires, 4 cables per span, sagging (the pole's insulators at h 514, +-25 / +-75 along the arm)
  let w = "";
  for (let i = 0; i < POLES.length - 1; i++) {
    const a = POLES[i], b = POLES[i + 1]; if (!a.base || !b.base && !(b.base = pos(b.sx ?? b.s, -240, 0))) continue;
    const yd = ((CAM.v.yaw % 180) + 180) % 180, pins = Math.abs(yd - 90) <= 35 ? [-4, 4] : [-75, -25, 25, 75];
    for (const o of pins) {
      const pts = []; const A = pos(a.sx, -240 + o, 514), B = pos(b.sx, -240 + o, 514), span = b.sx - a.sx;
      for (let j = 0; j <= 14; j++) { const u = j / 14, P = lerp3(A, B, u); P[2] -= 4 * 0.045 * span * u * (1 - u); const q = CAM.project(P); if (CAM.depth(P) > 14) pts.push([q.x, q.y]); }
      if (pts.length > 1 && onBox(pts, 200)) w += `<path d="${D(pts, false)}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(1.1, 0.9 * (pts.length ? CAM.project(lerp3(A, B, 0.5)).s : 1)))}" stroke-linecap="round" opacity=".85"/>`;
    }
  }
  // service drops: pole top -> the nearest north house eave
  add(200, w, { wire: true });
  void prs;
}
function props() {
  house(-1, 2850, -218, 580, 430, 270, 250, 777);
  if (!PROPS) { MISSING.push("legend-kuchi-props"); return; }
  const P = (kind, x, y, h, st, o) => { const q = pj(x, y, h), z = dep([x, y, h]); if (z < 30 || !onBox([[q.x, q.y]], 500)) return; let svg = PROPS.prop(kind, q.x, q.y, q.s, { seed: SEED, ...(o && o.yaw ? { yaw: CAM.v.yaw, side: q.x > 540 ? -1 : 1 } : {}), ...st }, T0);
    if (o && o.face && !o.yaw) { const dx = x - CAM.C[0], dy = y - CAM.C[1], l = Math.hypot(dx, dy) || 1, f = clamp(Math.abs((dx * o.face[0] + dy * o.face[1]) / l), 0.25, 1); svg = `<g transform="translate(${n(q.x)},0) scale(${n(f)},1) translate(${n(-q.x)},0)">${svg}</g>`; }
    add(z + ((o && o.dz) || 0), svg); };
  const S1 = KW.PLAN.PROPS_S1;
  P("curveMirror", S1.mirror[0], S1.mirror[1], 0, { sky: true }, { face: [0, 1] });
  P("vending", S1.vending[0], S1.vending[1], 0, { lit: 1 }, { face: [0, -1], yaw: 1 });
  P("dagashi", 2850, -214, 0, { shutter: 0.5, lit: 0.7, bench: true }, { face: [0, 1], dz: -200, yaw: 1 });
  P("postBox", S1.postBox[0], S1.postBox[1], 0, { lit: lvl("L3", 1) * 0 }, { dz: -60 });
  P("tricycle", S1.tricycle[0], S1.tricycle[1] + 12, 0, { dir: 1 }, { face: [0, 1] });
}


// the lamp pools on the ground: 3 nested flat blobs (r 420 / 260 / 140) painted into the back layer right after the asphalt (walls, fences and people cover them correctly)
function pools() {
  let s = ""; const rad = [420, 260, 140];
  for (let i = 1; i <= 4; i++) {
    const L = LAMP(i).head, lv = lvl("L" + i, 1); if (lv < 0.01) continue; const x = L[0];
    if (CAM.depth([x, -130, 0]) < -1500) continue;
    const ws = (WASH[i] || 0);
    const rr2 = ws ? [ws, ...rad] : rad;
    rr2.forEach((r, j0) => { const j = ws ? j0 - 1 : j0, pts = Array.from({ length: 40 }, (_, a) => { const an = a / 40 * Math.PI * 2, rr = r * (1 + jit(i * 31 + j0 * 7 + a * 0.5, 0.05)); return [x + Math.cos(an) * rr, -130 + Math.sin(an) * rr, 0]; }); const q = CAM.poly(pts, 14); if (q.length < 3 || !onBox(q, 400)) return;
      const col = mix(M.road, M.roadLit, j < 0 ? 0.2 : [0.35, 0.65, 1][j]), al = j < 0 ? 0.4 : 1;
      s += `<path d="${D(q)}" fill="${col}" opacity="${n(al * lv * PS)}"/>`; });
  }
  return s;
}
let WASH = {}, KC = 1, PS = 1;

// ---------------------------------------------------------------- the light layer: pools, cones, bulb discs
// the lamp cone: ONE trapezoid (hull of a 40 cm ring at the head and a 300 cm ring on the ground), 12 % (9 % at threat >= .6), in `back` just behind the wall: never over people
function cones() {
  for (let i = 1; i <= 4; i++) {
    const L = LAMP(i).head, lv = lvl("L" + i, 1); if (lv < 0.01) continue; const x = L[0];
    const tq = CAM.poly(disc([x, -130, 448], [1, 0, 0], [0, 1, 0], 20, 20, 8), 14), bq = CAM.poly(disc([x, -130, 0], [1, 0, 0], [0, 1, 0], 150, 150, 16), 14), hq = hull(tq.concat(bq));
    if (tq.length && hq.length > 2 && onBox(hq, 100)) add(dep([x, -215, 60]) + 40, `<path d="${D(hq)}" fill="${E.bulbPool}" opacity="${n((TH >= 0.6 ? 0.09 : 0.12) * lv)}"/>`);
  }
}
function lightLayer() {
  let s = "";
  for (let i = 1; i <= 4; i++) {
    const L = LAMP(i).head, lv = lvl("L" + i, 1); if (lv < 0.01) continue; const x = L[0], P0 = pj(x, -130, 0);
    // lit faces: the wall (y -205) and the fence (y 232) facing the lamp
    for (const [py, nx, ny, base] of [[-205, 0, 1, 0], [232, 0, -1, 0]]) {
      if (py > 0 && CAM.C[1] > 225 && Math.abs(CAM.v.yaw + 90) < 70) continue;
      const Lc = [x, py, 105 + (py > 0 ? 10 : 0)]; [[380, 190, 0.12], [240, 120, 0.14], [120, 70, 0.18]].forEach(([ra, rb, al], j) => { const q = CAM.poly(disc(Lc, [1, 0, 0], [0, 0, 1], ra, Math.min(rb, 105 + 40), 20, i * 9 + j, 0.05).map((p) => [p[0], p[1], Math.max(0, Math.min(py > 0 ? 170 : 150, p[2]))]), 14); if (q.length > 2 && onBox(q)) s += `<path d="${D(q)}" fill="${E.bulbPool}" opacity="${n(al * lv * 0.7)}" style="mix-blend-mode:screen"/>`; });
    }
    // bulb disc (<= 40 px across) with two flat rings
    const hb = CAM.project([x, -130, 447]); if (CAM.depth([x, -130, 447]) > 20 && onBox([[hb.x, hb.y]], 500)) { const r = clamp(9 * hb.s, 2.5, 19), r1 = clamp(55 * hb.s, r * 3.4, 1000), r2 = clamp(28 * hb.s, r * 2, 600); s += `<circle cx="${n(hb.x)}" cy="${n(hb.y)}" r="${n(r1)}" fill="${E.bulbPool}" opacity="${n(0.08 * lv)}" style="mix-blend-mode:screen"/><circle cx="${n(hb.x)}" cy="${n(hb.y)}" r="${n(r2)}" fill="${E.bulbPool}" opacity="${n(0.14 * lv)}" style="mix-blend-mode:screen"/><circle cx="${n(hb.x)}" cy="${n(hb.y)}" r="${n(r)}" fill="${E.bulb}" opacity="${n(lv)}"/>`; }
    void P0;
  }
  return s;
}

// ---------------------------------------------------------------- anchors
function anchorsOf(o) {
  const at = {}, SP = KW.PLAN.SPOTS, mk = (name, x, y, h = 0) => { const q = pj(x, y, h); at[name] = { x: n(q.x), y: n(q.y), s: +q.s.toFixed(3), k: +(25.5 * q.s).toFixed(2) }; };
  for (const nm in SP) if (Array.isArray(SP[nm])) { mk(nm, SP[nm][0], SP[nm][1]); mk(nm + "Head", SP[nm][0], SP[nm][1], nm.startsWith("she") ? 199 : 125); }
  for (let i = 1; i <= 4; i++) { const L = LAMP(i).head; mk("L" + i, L[0], -130, 0); mk("head" + i, L[0], L[1], L[2]); }
  mk("wall", 5000, -205, 80);
  const A = KW.ANCHORS, sp = o.spots || {}, T = {
    1: { girl: "girl1Feet", she: "she1Feet", mask: "mask1" }, 2: { she: "she1Feet", mask: "mask2" }, 3: { girl: "girl1Feet", face: "face3" }, 4: { girl: "girl1Feet", face: "face3" },
    5: { girl: "girl5Feet", she: "she5Feet" }, 6: { girl: "girl6Feet" }, 7: { girl: "girl7Head", she: "she7Mask" }, 8: { girl: "face8", mask: "mask8", face: "face8" }, 9: { girl: "girl9Feet" },
    10: { girl: "girl9Feet", she: "she10Head" }, 11: { she: "she10Head" }, 12: { mask: "mouth12" }, 13: { girl: "face8", she: "mask8" }, 16: { girl: "girl16Feet", she: "she16Feet" },
  }[o.shot ?? SHOT_OF[VN]] || {};
  const pt = (nm, key, def) => { const P = sp[nm] ? [sp[nm][0], sp[nm][1], sp[nm][2] ?? 0] : T[nm] && A[T[nm]] ? A[T[nm]] : def; const q = CAM.project(P); at[nm] = { x: n(q.x), y: n(q.y), s: +q.s.toFixed(3), k: +(25.5 * q.s).toFixed(2) }; };
  const GF = T.girl && A[T.girl] ? A[T.girl] : A.girl1Feet, SF = T.she && A[T.she] ? A[T.she] : A.she1Feet;
  pt("girl", 0, [GF[0], GF[1], 62]); pt("feet", 0, [GF[0], GF[1], 0]); pt("she", 0, SF); pt("mask", 0, [SF[0], SF[1], 105]); pt("face", 0, [GF[0], GF[1], 100]);
  return at;
}

// ---------------------------------------------------------------- street(c, t, o)
export function street(c, t = 0, o = {}) {
  const view = typeof o.view === "string" ? KW.view(o.view) : o.view; if (!view) throw new Error("street: o.view required");
  CAM = KW.camera(view); LASTCAM = CAM; T0 = t; ITEMS = []; MISSING = []; SEED = o.seed ?? 1; VN = typeof o.view === "string" ? o.view : (view.name ?? ""); SPLIT = o.split; LV = o.lights ?? null; DIP = o.dip ?? null; VIEWMOON = o.moonEl ?? KW.MOON.el0;
  const th = o.threat ?? (o.shot ? LK.SHOT_TH[o.shot] : undefined); if (th != null) LK.mood(th); TH = LK.threat();
  if (o.lights == null) { const ag = o.shot ? (o.shot <= 7 ? 1 : o.shot <= 16 ? 0.5 : 0) : (TH <= 0.45 ? 1 : 0.5); LV = { afterglow: ag, moon: 0.5 }; }
  else if (typeof o.lights.level !== "function" && o.lights.afterglow == null) LV = { ...o.lights, afterglow: o.shot ? (o.shot <= 7 ? 1 : o.shot <= 16 ? 0.5 : 0) : 1 };
  KC = 1 + 2.2 * clamp(-CAM.v.pitch / 30, 0, 1); PS = 1 - 0.35 * clamp((CAM.v.pitch - 20) / 30, 0, 1);
  LX = { 1: 0, 2: 2500, 3: 5000, 4: 7400, ...(o.poles || {}) };
  WASH = o.wash ?? (VN === "A-SHADOW" ? { 3: 1500 } : {});
  const cm = { zoom: 1, dx: 0, dy: 0, ...(c ?? {}) };
  BACKDROP = o.backdrop ?? VN === "A-SIDE"; const LOW = CAM.v.pitch <= -25;
  let B = sky() + (LOW || VN === "A-MASK" || VN === "A-RUN" ? skyDress(LOW) : "") + ground() + pools();
  if (LOW) lowDress();
  if (BACKDROP) backdrop();
  cones(); northWall(); southFence(); northPots(); rows(); poles(); props();
  ITEMS.sort((a, b) => b.z - a.z);
  let Mi = "", F = "";
  for (const it of ITEMS) { if (it.z < 140 && it.near !== false && it.near) F += it.svg; else if (SPLIT != null && it.z < SPLIT && !it.wire) Mi += it.svg; else B += it.svg; }
  const tf = (s) => (cm.zoom === 1 && !cm.dx && !cm.dy ? s : `<g transform="translate(${n(cm.dx)},${n(cm.dy)}) translate(540,1000) scale(${cm.zoom}) translate(-540,-1000)">${s}</g>`);
  return { back: tf(B), mid: tf(Mi), front: tf(F), light: tf(lightLayer()), at: anchorsOf(o), cam: CAM, k: (x, y, h = 0) => 25.5 * pj(x, y, h).s, view, missing: MISSING.slice() };
}

// ---------------------------------------------------------------- the ground shadow of shot 16 (design section 2 "Shadow rule")
export function groundShadow(pts, lamp, o = {}) {
  const cam = o.cam || LASTCAM; if (!cam) throw new Error("groundShadow: no camera (call street() first or pass o.cam)");
  const Lp = typeof lamp === "string" ? KW.PLAN.LAMPS[lamp].head : lamp, feet = o.feet || [5780, 10];
  const dx = feet[0] - Lp[0], dy = feet[1] - Lp[1], l = Math.hypot(dx, dy) || 1, a = [-dy / l * (o.flip ? -1 : 1), dx / l * (o.flip ? -1 : 1)];
  const g = pts.map(([u, h]) => { const hh = Math.min(h, Lp[2] * 0.97), f = Lp[2] / (Lp[2] - hh); const px = feet[0] + a[0] * u, py = feet[1] + a[1] * u; return [Lp[0] + (px - Lp[0]) * f, Lp[1] + (py - Lp[1]) * f, 0]; });
  const [y0, y1] = o.clipY || [-215, 232], clipped = g.map((p) => [p[0], clamp(p[1], y0, y1), 0]);
  const cx = clipped.reduce((s, p) => s + p[0], 0) / clipped.length, cy = clipped.reduce((s, p) => s + p[1], 0) / clipped.length;
  const big = clipped.map((p) => [cx + (p[0] - cx) * 1.015, cy + (p[1] - cy) * 1.015, 0]);
  const q = cam.poly(clipped, 14), q2 = cam.poly(big, 14); if (q.length < 3) return "";
  const al = o.alpha ?? 1;
  return `<path d="${D(q2)}" fill="${E.shadowGround}" opacity="${n(0.3 * al)}" style="mix-blend-mode:multiply"/><path d="${D(q)}" fill="${E.shadowGround}" opacity="${n(al)}" style="mix-blend-mode:multiply"/>`;
}
export const ANCHORS_LOG = null;
