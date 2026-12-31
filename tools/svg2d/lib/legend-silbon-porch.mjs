// El Silbon (Venezuela, Llanos legend): S1 THE PORCH (corredor) of a palm-thatched Llanos house at night + the moonlit plain (builder K5, 11 Dec 2026).
// Source: design/DESIGN-SETS.md sections 0-3, brief K5. Drawn from ONE 3D plan through the K4 camera (legend-silbon-world.mjs). Colours ONLY from LK.M / LK.E, seeded hashes, no random, no clock.
// Whole frame sharp, no lettering, no front grass, no radial glow (the doorway wedge is a hand-cut polygon; the floorPool at her feet is the stock folklore light).
// ============================== USAGE ==============================
//   import * as SP from "./legend-silbon-porch.mjs"; import * as LK from "./legend-silbon-look.mjs"; import * as SW from "./legend-silbon-world.mjs";
//   per frame:  LK.resetIds(); LK.mood(th) FIRST (or pass o.threat);  S = SP.porch(view, t, { shot, roofFront, seed, threat })
//   in ONE <svg> with LK.defs():   S.back -> S.light -> people (him, girl, the stock hammock) -> S.mid -> S.front -> S.glow -> LK.grade() -> LK.vignette() -> LK.grain(seed)
//     S.light is the screen-blend FLOOR light (doorway wedge + the pool under the hammock): it goes UNDER the people, right after S.back (brief K5 / folklore light.mjs floorPool).
//     S.glow = rim light on the jambs + the doorway's glow in the air (screen blend), after the people; faint, never over a face (pass faceBoxes() to SP.glowFaces if you want it cut out).
//   view   a view NAME of SW.VIEWS ("P-YARD" "P-GIRL" "P-LOW" "P-RUN", also any other: the house, plain and roof are drawn from any camera) or a view OBJECT { C, yaw, pitch, F, cx, cy } (SW.viewAt / SW.shotView).
//   t      seconds; only the tiny cloud / star drift reads it (the porch itself is still).
//   o      { threat   LK.mood(threat) is called first when given (default: the caller's LK.mood, default 0 if never called),
//            shot     1..5: SW.lightTimeline(shot, t).doorGlow scales the doorway light (default 1),
//            doorGlow 0..1 overrides the doorway light, roofFront true | false: the roof top + eave fringe go in S.front (drawn OVER people: shots 1-3, he is UNDER the eave) or in S.back
//                     (default true for P-YARD, P-GIRL, P-RUN; FALSE for P-LOW: there he stands in the YARD (-180, 360) in front of the roof, the roof is behind him),
//            seed     (default 1), props false = leave the porch props out }.
//   Returns { back, mid, front, light, glow, at, cam, k, view, clearance }:
//     back  = sky, stars, moon + halo, streak clouds, far tree line (mata), morichal clumps, plain (cattle path, termite mounds, short tufts), roof shadow on the yard, pole corral E, wire fence, the house
//             (lime-washed bahareque, mud + cane patches, solera beam, door frame, the lit doorway interior), the underside of the thatch (rafters, battens, leaf ends), the corredor floor
//             (swept arcs), the S1 props: llanero saddle on the pole rack, bench with aloe + basil in painted tins, broom at the door, (roofFront false: the roof top + fringe too).
//     mid   = the 4 horcones (posts, y 225, x -380 -130 130 380, cut at the thatch underside), the cabuya lashings at the hook height (165), tapara gourd on post 130 (h 160), coiled soga on post -380 (h 120).
//             Drawn AFTER the people: him (y 140) is behind the posts; the girl in her chinchorro is AT the post depth (y 225): draw her after S.mid if her hammock rope must cover a post.
//     front = (roofFront) the front thatch slope above the eave edge + the frayed fringe + the ridge cap. People under the eave are covered by it where it is nearer the lens.
//     light = see above; at = { name: { x, y, s (px per cm), k (stock k = 25.5 * s) } } screen points of the S1 marks, see AT below; cam = SW.camera(view); k(x, y, h) = stock k (25.5 * px/cm) at a plan point.
//     clearance(x, y) = the tallest h (cm) at plan point (x, y) that still shows BELOW the eave fringe from this camera (the sight line must pass under the fringe, h 172 at y 240): at his folded mark (-40, 140)
//             P-YARD gives 201 cm, P-GIRL 200, P-RUN 195, so his head at 240 (K4 himHead1) and a hat on it are covered by the thatch: the director decides (stoop to <= ~195, or let the fringe cover the hat).
//   SP.plain(view, t, o) -> svg string (sky, moon, stars, far tree line, morichal, ground to the horizon, termite mounds, cattle path): for the crack view (K9). o { seed, moon true, tufts true }.
//   YARD DETAIL (FABLE-CHECK 13): SP.YARD_DETAIL { path (cattle path points + widths), tufts (12 plan points), mounds (2 curupas), fence (the corral's W-post shadows raked WSW) } is drawn into S.back after the yard (porch() only, not plain()).
//   SP.PROPS (the S1 prop list with plan positions), SP.EAVE { y 240, top 190, under 172 }, SP.WALL_Y 18 (the S wall's porch face; K4's door anchors sit at y 0, 18 cm behind it).
// AT (screen): girlSeat girlFace himFeet himHead (folded mark) riseFeet riseHead (-180,360) doorBase doorTop doorMid hammockLow hookW hookE sillW sillE moon (if on frame).
// ASSUMPTIONS: posts are cut at the thatch underside (K4's postTop 205 would pierce the thatch); roof x -460..460 (the porch overhangs the house by 160 cm each side); the wall's outer face is y 18;
//   no stock hammock prop exists yet (K3): the hammock is the director's / the proof's grey curve.
// Deterministic: hash seeds only.
import * as LK from "./legend-silbon-look.mjs";
import * as SW from "./legend-silbon-world.mjs";
import { floorPool } from "./folklore/light.mjs";

const M = LK.M, E = LK.E, { n, lerp, clamp, hash, mix, W, H } = LK;
const { PLAN } = SW;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const rad = (a) => a * Math.PI / 180;
export const EAVE = { y: 240, top: 190, under: 172 };
export const WALL_Y = 18;
const X0 = -460, X1 = 460;                                  // the roof's x extent (cm)
const underAt = (x, y) => SW.thatchUnder(x, y);

// ---------------------------------------------------------------- per-call state
let CAM, V, SEED = 1, T0 = 0;
const pr = (x, y, h = 0) => CAM.project([x, y, h]);
const dp = (x, y, h = 0) => CAM.depth([x, y, h]);
const poly3 = (P3) => CAM.poly(P3, 14);
const D = (pts, close = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
const fillP = (d, col, a = 1, extra = "") => `<path d="${d}" fill="${col}" stroke="${col}" stroke-width="1" stroke-linejoin="round"${a < 1 ? ` opacity="${n(a)}"` : ""}${extra}/>`;
const clip = (d, inner) => { const id = LK.uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const bboxOf = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const onScr = (q, m = 150) => q.z > 10 && q.x > -m && q.x < W + m && q.y > -m && q.y < H + m;
const strand = (a, b, w, col, op = 1, bend = 0) => `<path d="M${n(a[0])},${n(a[1])} Q${n((a[0] + b[0]) / 2 + bend)},${n((a[1] + b[1]) / 2)} ${n(b[0])},${n(b[1])}" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" fill="none"${op < 1 ? ` opacity="${n(op)}"` : ""}/>`;
const blob = (pts, ten = 0.5) => LK.smoothPath(pts, true, ten);
const ellp = (cx, cy, rx, ry, seed = 1, N = 14, amp = 0.05) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i * 3, amp); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function camVec() {
  const th = rad(V.yaw), pi = rad(V.pitch || 0);
  const f = [Math.cos(th) * Math.cos(pi), Math.sin(th) * Math.cos(pi), -Math.sin(pi)], r = [-Math.sin(th), Math.cos(th), 0];
  const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  return { f, r, u };
}
const horizonY = () => { const th = rad(V.yaw); return CAM.project([V.C[0] + 1e6 * Math.cos(th), V.C[1] + 1e6 * Math.sin(th), V.C[2]]).y; };
const dirPt = (az, el, R = 1e5) => { const a = rad(az), e = rad(el), P = [V.C[0] + R * Math.cos(e) * Math.cos(a), V.C[1] + R * Math.cos(e) * Math.sin(a), V.C[2] + R * Math.sin(e)], q = CAM.project(P); return { x: q.x, y: q.y, ok: CAM.depth(P) > 0 }; };
const fovAz = () => Math.atan(540 / V.F) * 180 / Math.PI + 14 + Math.abs(V.pitch || 0) * 0.6;
const groundY = (d) => { const th = rad(V.yaw); return CAM.project([V.C[0] + d * Math.cos(th), V.C[1] + d * Math.sin(th), 0]); };

// ---------------------------------------------------------------- the sky: gradient to the horizon, haze, stars, streak clouds, the moon (Lechuza moon + flat halos)
function sky(t) {
  const hy = horizonY(), gid = LK.uid("g");
  let s = `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(hy - 1800)}" x2="0" y2="${n(hy + 20)}"><stop offset="0" stop-color="${M.sky0}"/><stop offset=".4" stop-color="${M.sky1}"/><stop offset=".78" stop-color="${mix(M.sky1, M.sky2, 0.55)}"/><stop offset="1" stop-color="${M.sky2}"/></linearGradient></defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#${gid})"/>`;
  const mq = SW.moonAt(CAM);
  // low haze bands over the plain, strongest under the moon
  const hz = mix(M.sky2, M.moon, 0.18);
  for (let j = 0; j < 3; j++) { const y0 = hy - (200 - j * 60) * clamp(V.F / 1300, 0.6, 2), d = [[-60, y0 + jit(j * 7, 10)]]; for (let i = 1; i <= 8; i++) d.push([i * 140 - 60, y0 + jit(j * 31 + i, 20)]); d.push([W + 60, hy + 10], [-60, hy + 10]); s += `<path d="${blob(d, 0.35)}" fill="${hz}" opacity="${n(0.10 + 0.04 * j)}"/>`; }
  for (let i = 0; i < 26; i++) {
    const az = V.yaw - 70 + i * 5.4 + jit(i, 2), el = 4 + 62 * hash(i + 40) ** 1.2, q = dirPt(az, el); if (!q.ok || q.x < -500 || q.x > W + 500) continue;
    const w = clamp(V.F * (0.22 + 0.3 * hash(i + 60)), 140, 900), h = 5 + 13 * hash(i + 90), x = q.x + Math.sin(t * 0.05 + i) * 5, y = q.y;
    s += `<path d="M${n(x)},${n(y)} q${n(w * 0.3)},${n(-h)} ${n(w * 0.62)},${n(-h * 0.3)} t${n(w * 0.38)},${n(h * 0.5)} q${n(-w * 0.4)},${n(h * 0.9)} ${n(-w)},${n(-h * 0.2)} Z" fill="${mix(M.sky1, M.sky2, 0.4 + 0.3 * hash(i + 3))}" opacity="${n(0.3 + 0.3 * hash(i + 5))}"/>`;
  }
  for (let i = 0; i < 240; i++) {
    const az = V.yaw - 60 + hash(i + 300) * 120, el = 3 + 80 * hash(i + 700) ** 1.1, q = dirPt(az, el); if (!q.ok || q.x < -20 || q.x > W + 20 || q.y < -20 || q.y > hy - 8) continue;
    if (mq.visible && Math.hypot(q.x - mq.x, q.y - mq.y) < mq.R * 1.35) continue;
    const r = 1.6 + hash(i + 99) ** 2 * 4.2, tw = 0.6 + 0.4 * Math.sin(t * (1.5 + hash(i + 3) * 3) + i), qq = r * 0.28;
    s += `<path d="M0,${n(-r)} L${n(qq)},${n(-qq)} L${n(r)},0 L${n(qq)},${n(qq)} L0,${n(r)} L${n(-qq)},${n(qq)} L${n(-r)},0 L${n(-qq)},${n(-qq)} Z" fill="${M.moon}" opacity="${n((0.35 + 0.5 * hash(i + 7)) * tw)}" transform="translate(${n(q.x)},${n(q.y)}) rotate(${n(jit(i + 7, 20))})"/>`;
  }
  if (mq.visible) {
    const { x: mx, y: my, R } = mq;
    const ring = (r, seed) => blob(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, rr = r * (1 + jit(seed + i, 0.016)); return [mx + Math.cos(a) * rr, my + Math.sin(a) * rr]; }));
    s += `<path d="${ring(R * 2.6, 11)}" fill="${M.halo}" opacity=".10"/><path d="${ring(R * 2.05, 14)}" fill="${M.halo}" opacity=".11"/><path d="${ring(R * 1.6, 12)}" fill="${M.halo}" opacity=".13"/><path d="${ring(R * 1.28, 15)}" fill="${M.moon}" opacity=".15"/>`;
    s += `<path d="${ring(R, 13)}" fill="${M.moon}"/>`;
    const sh = mix(M.moon, M.halo, 0.55);
    s += `<path d="M${n(mx + R * 0.2)},${n(my - R * 0.97)} Q${n(mx + R * 1.32)},${n(my)} ${n(mx + R * 0.15)},${n(my + R * 0.98)} Q${n(mx + R * 0.82)},${n(my)} ${n(mx + R * 0.2)},${n(my - R * 0.97)} Z" fill="${sh}" opacity=".55"/>`;
    for (const [ax, ay, r] of [[-0.32, -0.3, 0.17], [0.2, 0.34, 0.12], [-0.42, 0.36, 0.08], [0.32, -0.46, 0.07], [-0.08, 0.08, 0.06], [-0.6, -0.02, 0.05], [0.05, -0.62, 0.06]])
      s += `<ellipse cx="${n(mx + ax * R)}" cy="${n(my + ay * R)}" rx="${n(r * R)}" ry="${n(r * R * 0.85)}" fill="${sh}" opacity=".6" transform="rotate(${n(jit(ax * 99, 30))} ${n(mx + ax * R)} ${n(my + ay * R)})"/>`;
    // two thin clouds crossing the disc's edge
    s += `<path d="M${n(mx - R * 1.3)},${n(my + R * 0.42)} q${n(R * 0.7)},${n(-R * 0.1)} ${n(R * 1.4)},${n(R * 0.02)} t${n(R * 0.9)},${n(R * 0.05)} q${n(-R * 0.9)},${n(R * 0.1)} ${n(-R * 2.3)},${n(-R * 0.01)} Z" fill="${mix(M.sky1, M.sky2, 0.5)}" opacity=".5"/>`;
  }
  return s;
}

// ---------------------------------------------------------------- far tree line (mata) + morichal (moriche fan palms with hanging fruit) + plain
function treeLine(D0, base, amp, seed, col, step = 0.9) {
  const a0 = V.yaw - fovAz(), a1 = V.yaw + fovAz(), top = [], C = V.C;
  const hf = (az) => base + amp * (0.5 * Math.sin(rad(az) * 3 + seed) + 0.3 * Math.sin(rad(az) * 9.3 + seed * 2.1) + 0.2 * (hash(Math.floor(az / step) * 3 + seed * 17) * 2 - 1));
  for (let az = a0; az <= a1 + 1e-6; az += step) { const q = CAM.project([C[0] + D0 * Math.cos(rad(az)), C[1] + D0 * Math.sin(rad(az)), hf(az)]); top.push([q.x, q.y]); }
  const hy = horizonY();
  const pts = [[top[0][0] - 30, hy + 600], ...top, [top[top.length - 1][0] + 30, hy + 600]];
  const d = D(pts), bb = bboxOf(pts);
  return clip(d, `<path d="${d}" fill="${col}"/>` + LK.patches(bb, [mix(col, M.sky2, 0.16), mix(col, M.palm, 0.4)], seed + 3, 5, 0.4) + LK.dabs([bb[0], bb[1], bb[2], bb[1] + 150], 40, seed + 9, [mix(col, M.sky2, 0.22), mix(col, LK.INK, 0.3)], 60, 14, 0.4));
}
function palm(x, y, hgt, seed, haze) {
  const b = pr(x, y, 0), tp = pr(x, y, hgt); if (b.z < 200 || !onScr(tp, 500) && !onScr(b, 500)) return "";
  const s0 = b.s, col = mix(M.palm, M.treeLine, haze), lite = mix(col, M.sky2, 0.18 + haze * 0.1), dark = mix(col, LK.INK, 0.35);
  let s = "";
  // trunk: a tapered, slightly bowed column with ring marks
  const tw0 = 24 * s0, tw1 = 15 * s0, bow = jit(seed, 14) * s0 * 4;
  s += `<path d="M${n(b.x - tw0)},${n(b.y + 10)} Q${n((b.x + tp.x) / 2 - tw0 * 0.8 + bow)},${n((b.y + tp.y) / 2)} ${n(tp.x - tw1)},${n(tp.y)} L${n(tp.x + tw1)},${n(tp.y)} Q${n((b.x + tp.x) / 2 + tw0 * 0.8 + bow)},${n((b.y + tp.y) / 2)} ${n(b.x + tw0)},${n(b.y + 10)} Z" fill="${col}"/>`;
  s += `<path d="M${n(b.x + tw0 * 0.5)},${n(b.y)} Q${n((b.x + tp.x) / 2 + tw0 * 0.3 + bow)},${n((b.y + tp.y) / 2)} ${n(tp.x + tw1 * 0.4)},${n(tp.y)}" stroke="${lite}" stroke-width="${n(Math.max(1.2, tw1 * 0.3))}" fill="none" opacity=".6"/>`;
  for (let i = 1; i < 12; i++) { const u = i / 12, q = mid([b.x, b.y], [tp.x, tp.y], u), w = lerp(tw0, tw1, u); s += `<path d="M${n(q[0] - w + bow * Math.sin(u * 3.14) * 0.4)},${n(q[1] + jit(seed + i, 3))} l${n(w * 2)},${n(jit(seed + i + 9, 2))}" stroke="${dark}" stroke-width="${n(Math.max(1, s0 * 3))}" opacity=".5"/>`; }
  // the crown: 15 long arching fan-leaf spokes + a fruit bunch
  const L = 300 * s0;
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2 + jit(seed + i, 0.2), up = Math.sin(a), rx = Math.cos(a) * L * (0.8 + 0.4 * hash(seed + i * 3)), ry = -Math.abs(up) * L * 0.35 + (up > 0 ? L * 0.55 : -L * 0.1) * (0.6 + 0.4 * hash(seed + i));
    const ex = tp.x + rx, ey = tp.y + ry + L * 0.1 * (1 - Math.abs(Math.cos(a)));
    s += `<path d="M${n(tp.x)},${n(tp.y)} Q${n(tp.x + rx * 0.5)},${n(tp.y - L * 0.5 - 15 * s0 * hash(seed + i + 4))} ${n(ex)},${n(ey)} Q${n(tp.x + rx * 0.55)},${n(tp.y - L * 0.32)} ${n(tp.x)},${n(tp.y + 8 * s0)} Z" fill="${i % 2 ? col : dark}" stroke="${dark}" stroke-width="1"/>`;
    s += strand([tp.x, tp.y], [ex, ey], Math.max(1.3, 2.2 * s0 * 4), lite, 0.4, -rx * 0.04);
  }
  for (let i = 0; i < 5; i++) s += `<ellipse cx="${n(tp.x + jit(seed + i * 5, 24 * s0))}" cy="${n(tp.y + 38 * s0 + i * 10 * s0)}" rx="${n(8 * s0)}" ry="${n(11 * s0)}" fill="${mix(M.clay, M.palm, 0.4 + haze * 0.3)}"/>`;
  return s;
}
const MORICHAL = (() => {
  const out = [];
  for (let c = 0; c < 30; c++) {
    const az = c * 12 + jit(c + 40, 5), Dd = 3000 + 6000 * hash(c + 90) ** 1.1, cnt = 2 + Math.floor(hash(c + 5) * 4), cx = 0 + Dd * Math.cos(rad(az)), cy = -200 + Dd * Math.sin(rad(az));
    for (let i = 0; i < cnt; i++) out.push({ x: cx + jit(c * 7 + i, 260), y: cy + jit(c * 7 + i + 50, 260), h: 1000 + 700 * hash(c * 13 + i), seed: c * 10 + i, d: Dd });
  }
  return out;
})();

function ground(t, o) {
  const hy = horizonY(), gid = LK.uid("g");
  const stops = [[9000, mix(M.plain, M.sky2, 0.3)], [5000, mix(M.plain, M.treeLine, 0.12)], [2200, M.plain], [1000, mix(M.plain, M.earthLit, 0.5)], [420, mix(M.earthLit, M.earth, 0.22)], [250, mix(M.earthLit, M.earth, 0.3)]];
  const ys = stops.map(([d]) => groundY(d).y), y2 = Math.max(H, ...ys.filter((y) => y < 4000));
  let st = ""; stops.forEach(([d, c], i) => { st += `<stop offset="${n(clamp((ys[i] - hy) / (y2 - hy)))}" stop-color="${c}"/>`; });
  let s = `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(hy)}" x2="0" y2="${n(y2)}"><stop offset="0" stop-color="${mix(M.plain, M.sky2, 0.4)}"/>${st}</linearGradient></defs>`;
  s += `<rect x="-20" y="${n(hy - 1)}" width="${W + 40}" height="${n(H - hy + 40)}" fill="url(#${gid})"/>`;
  return s;
}
// plain details in plan space: tufts (never within 250 cm of the lens, no front grass), termite mounds, a cattle path
function plainDetail(o) {
  let s = ""; const Cx = V.C[0], Cy = V.C[1];
  if (o.tufts !== false) {
    let k = 0;
    for (let r = 520; r < 9500; r *= 1.07) {
      const step = 0.11 * r + 30, N = Math.floor(2 * Math.PI * r / step);
      for (let i = 0; i < N; i++) {
        const a = i / N * Math.PI * 2 + jit(k + 1, 0.4 / N * 6), rr = r * (1 + jit(k + 2, 0.06)), x = rr * Math.cos(a), y = -200 + rr * Math.sin(a); k++;
        if (Math.hypot(x - Cx, y - Cy) < 300) continue;
        const q = pr(x, y, 0); if (!onScr(q, 80)) continue;
        const sz = Math.min(90, 30 * q.s), col = mix(M.plain, M.palm, 0.4 + 0.2 * hash(k)), li = mix(M.plain, M.earthLit, 0.55);
        let g = ""; for (let j = 0; j < 5; j++) { const lx = jit(k * 5 + j, sz * 0.7), hh = sz * (0.6 + 0.9 * hash(k * 5 + j + 2)); g += `<path d="M${n(q.x + lx)},${n(q.y)} q${n(jit(k + j, sz * 0.3))},${n(-hh * 0.6)} ${n(jit(k + j + 8, sz * 0.5))},${n(-hh)}" stroke="${j % 2 ? col : li}" stroke-width="${n(Math.max(1.3, sz * 0.12))}" stroke-linecap="round" fill="none"/>`; }
        s += g;
      }
    }
  }
  // termite mounds (curupas): small cones with a shaded side
  for (let i = 0; i < 14; i++) {
    const a = rad(i * 25.7 + jit(i, 6)), r = 900 + 5200 * hash(i + 60) ** 1.3, x = r * Math.cos(a), y = -200 + r * Math.sin(a), b = pr(x, y, 0), tp = pr(x, y, 80 + 60 * hash(i + 3)); if (!onScr(b, 60) || b.z < 300) continue;
    const w = 55 * b.s, col = mix(M.plain, M.mud, 0.6);
    s += `<path d="M${n(b.x - w)},${n(b.y + 3)} Q${n(b.x - w * 0.5)},${n(tp.y + (b.y - tp.y) * 0.3)} ${n(tp.x)},${n(tp.y)} Q${n(b.x + w * 0.5)},${n(tp.y + (b.y - tp.y) * 0.3)} ${n(b.x + w)},${n(b.y + 3)} Z" fill="${col}"/><path d="M${n(b.x + w * 0.1)},${n(b.y + 3)} Q${n(b.x + w * 0.3)},${n(tp.y + (b.y - tp.y) * 0.4)} ${n(tp.x)},${n(tp.y)} Q${n(b.x + w * 0.5)},${n(tp.y + (b.y - tp.y) * 0.3)} ${n(b.x + w)},${n(b.y + 3)} Z" fill="${mix(col, LK.INK, 0.4)}" opacity=".6"/>`;
  }
  // cattle path: a pale strip curving from the yard to the far plain (NE of the house)
  const PATH = [[330, 300, 150], [900, -200, 130], [1500, -1500, 100], [2200, -4000, 80], [2700, -8000, 70]], L = [], R = [];
  for (let i = 0; i <= 32; i++) { const u = i / 32 * (PATH.length - 1), j = Math.min(PATH.length - 2, Math.floor(u)), f = u - j, A = PATH[j], B = PATH[j + 1], x = lerp(A[0], B[0], f) + 90 * Math.sin(i * 0.7), y = lerp(A[1], B[1], f), w = lerp(A[2], B[2], f) / 2; const p0 = pr(x - w, y, 0), p1 = pr(x + w, y, 0); if (p0.z > 20) { L.push([p0.x, p0.y]); R.push([p1.x, p1.y]); } }
  if (L.length > 3) s += `<path d="${D([...L, ...R.reverse()])}" fill="${mix(M.earthLit, M.plain, 0.25)}" opacity=".7"/>`;
  return s;
}
export function plain(view, t = 0, o = {}) {
  setCam(view); return plainInner(t, o);
}
function plainInner(t, o = {}) {
  let s = sky(t);
  s += treeLine(16000, 700, 380, 3.1, mix(M.treeLine, M.sky2, 0.25)) + treeLine(11000, 520, 300, 5.7, M.treeLine);
  s += ground(t, o);
  const ps = MORICHAL.map((p) => ({ ...p, z: dp(p.x, p.y, 200) })).filter((p) => p.z > 300).sort((a, b) => b.z - a.z);
  for (const p of ps) s += palm(p.x, p.y, p.h, p.seed, clamp((p.d - 3000) / 9000) * 0.7);
  return s + plainDetail(o);
}
function setCam(view) { V = typeof view === "string" ? SW.view(view) : { ...view, C: [...view.C] }; CAM = SW.camera(V); }

// ---------------------------------------------------------------- yard: roof shadow, packed-earth corredor floor (swept arcs), wire fence, pole corral
function yardAndFloor() {
  let s = "";
  const shadow = mix(M.earth, E.shadowGround, 0.3), q = CAM.poly([[-512, 330, 0], [408, 330, 0], [460, 18, 0], [-460, 18, 0]], 160);
  if (q.length > 2) {
    const d = D(q), bb = bboxOf(q);
    s += clip(d, `<path d="${d}" fill="${shadow}"/>` + LK.patches(bb, [M.earth, mix(M.earth, M.earthLit, 0.2)], 77, 5, 0.35) + LK.dabs(bb, 70, 31, [mix(shadow, M.earthLit, 0.16), mix(shadow, LK.INK, 0.3)], 26, 5, 0.35));
    // hard moon edge: a pale lip along y 330
    const a = pr(-512, 330, 0), b = pr(408, 330, 0); if (a.z > 10 && b.z > 10) s += `<path d="M${n(a.x)},${n(a.y)} L${n(b.x)},${n(b.y)}" stroke="${mix(M.earthLit, M.moon, 0.4)}" stroke-width="${n(Math.max(2, 2.5 * a.s))}" opacity=".55"/>`;
  }
  // the moonlit yard (y 330 out): packed earth, brush marks, swept arcs, pebbles
  { const q = CAM.poly([[-2600, 332, 0], [2600, 332, 0], [2600, 1300, 0], [-2600, 1300, 0]], 30); if (q.length > 2) { const d = D(q), bb = bboxOf(q), cs = Math.min(3, pr(0, 600, 0).s);
    s += clip(d, LK.patches([bb[0], Math.max(bb[1], 0), bb[2], Math.min(bb[3], H)], [mix(M.earthLit, M.earth, 0.3), mix(M.earthLit, M.moon, 0.2), mix(M.earthLit, M.plain, 0.3)], 55, 7, 0.22) + LK.dabs([bb[0], Math.max(bb[1], 0), bb[2], Math.min(bb[3], H)], 160, 57, [mix(M.earthLit, M.earth, 0.35), mix(M.earthLit, M.moon, 0.3)], 60 * cs + 14, 5 + 6 * cs, 0.3));
    for (let i = 0; i < 26; i++) { const cx = -900 + 1800 * hash(i + 210), cy = 420 + 520 * hash(i + 220), r = 40 + 55 * hash(i + 230), a0 = rad(200 + 80 * hash(i + 240)), pts = [];
      for (let k = 0; k <= 8; k++) { const a = a0 + rad(70) * k / 8, p = pr(cx + r * Math.cos(a), cy + r * 0.6 * Math.sin(a), 0); if (p.z > 10) pts.push([p.x, p.y]); }
      if (pts.length > 2) s += `<path d="M${pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}" stroke="${mix(M.earthLit, M.earth, 0.45)}" stroke-width="${n(clamp(2 * pr(cx, cy, 0).s, 1.3, 9))}" fill="none" stroke-linecap="round" opacity=".4"/>`; }
    for (let i = 0; i < 90; i++) { const p = pr(-1500 + 3000 * hash(i + 300), 360 + 700 * hash(i + 310), 0); if (p.z < 60 || !onScr(p, 20)) continue; s += `<path d="${blob(ellp(p.x, p.y, Math.max(2, 5 * p.s), Math.max(1.5, 3 * p.s), i, 7, 0.2))}" fill="${i % 2 ? mix(M.earthLit, M.earth, 0.5) : mix(M.earthLit, M.moon, 0.4)}" opacity=".7"/>`; } } }
  // swept broom arcs + a few pebbles on the corredor floor
  for (let i = 0; i < 18; i++) {
    const cx = -380 + 760 * hash(i + 10), cy = 40 + 180 * hash(i + 20), r = 70 + 90 * hash(i + 30), a0 = rad(20 + 40 * hash(i + 40)), a1 = a0 + rad(80 + 60 * hash(i + 50)), pts = [];
    for (let k = 0; k <= 8; k++) { const a = lerp(a0, a1, k / 8); const x = cx + r * Math.cos(a), y = cy + r * 0.45 * Math.sin(a); if (y > 24 && y < 236 && Math.abs(x) < 450) { const p = pr(x, y, 0); if (p.z > 10) pts.push([p.x, p.y]); } }
    if (pts.length > 2) s += `<path d="M${pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}" stroke="${mix(M.earth, M.earthLit, 0.35)}" stroke-width="${n(clamp(1.6 * pr(cx, cy, 0).s, 1.3, 9))}" fill="none" stroke-linecap="round" opacity=".42"/>`;
  }
  return s;
}
// ---------------------------------------------------------------- FABLE-CHECK 13 (11 Dec): the moonlit yard (plan y 330..900) is not a flat pale sheet any more: a cattle path, 12 grass tufts, 2 termite mounds, the fence shadow.
// All in plan cm, all inside the yard (y 330..900, x -700..700), projected through the view; tufts keep 300 cm from the lens (no front grass).
export const YARD_DETAIL = {
  path: { pts: [[-260, 520], [-120, 470], [20, 415], [250, 382], [500, 362], [760, 346]], w0: 70, w1: 52 },   // cattle path: pale worn earth, hoof pocks, winds E-W across the yard
  tufts: Array.from({ length: 12 }, (_, i) => [Math.round(-120 + 450 * hash(i * 3 + 401)), Math.round(338 + 140 * hash(i * 3 + 402))]),
  mounds: [{ x: 70, y: 352, h: 70 }, { x: 190, y: 445, h: 95 }],   // curupas
  fence: { x: 700, ys: [300, 450, 750], post: 150, dir: [-0.99, 0.14], len: 900 },   // shadows of the corral's W posts + rails, raked W (a painter's cheat: flatter and longer than the moon's 190 cm so it crosses the visible yard)
};
function yardDetail() {
  let s = ""; const Y = YARD_DETAIL, Cx = V.C[0], Cy = V.C[1];
  const earth = mix(M.earthLit, M.earth, 0.55), dark = mix(M.earth, LK.INK, 0.35);
  // the fence shadow first (lowest): one tapering bar per corral W post (x 700), the rails as a thin dark band between the bars' tips
  const F = Y.fence, sh = mix(M.earth, E.shadowGround, 0.45), tips = [];
  for (const y of F.ys) {
    const L = F.len * (0.9 + 0.1 * hash(y)), x1 = F.x + F.dir[0] * L, y1 = Math.min(900, y + F.dir[1] * L), w = 12;
    const q = [pr(F.x, y, 0), pr(F.x + F.dir[0] * L, y + F.dir[1] * L, 0)]; if (y + F.dir[1] * L > 900 || y < 330 && y + F.dir[1] * L < 330) continue;
    const a = pr(F.x - w * 0.3, y - w, 0), b = pr(F.x + w * 0.3, y + w, 0), c = pr(x1 + w * 0.3, y1 + w * 0.5, 0), d = pr(x1 - w * 0.3, y1 - w * 0.5, 0);
    if (a.z > 30 && b.z > 30 && c.z > 30 && d.z > 30) s += `<path d="${D([[a.x, a.y], [b.x, b.y], [c.x, c.y], [d.x, d.y]])}" fill="${sh}" opacity=".5"/>`;
    tips.push([x1, y1, y]);
  }
  for (let i = 0; i + 1 < tips.length; i++) { const A = tips[i], B = tips[i + 1]; for (const f of [0.25, 0.55, 0.85]) {
    const a = pr(lerp(F.x, A[0], f), lerp(A[2], A[1], f), 0), b = pr(lerp(F.x, B[0], f), lerp(B[2], B[1], f), 0);
    if (a.z > 30 && b.z > 30 && Math.min(A[1], B[1]) > 330) s += `<path d="M${n(a.x)},${n(a.y)} L${n(b.x)},${n(b.y)}" stroke="${sh}" stroke-width="${n(Math.max(1.5, 2.4 * a.s))}" opacity=".4" stroke-linecap="round"/>`; } }
  const sFence = s; s = "";
  // cattle path
  { const P = Y.path.pts, L = [], R = [], N = 44;
    for (let i = 0; i <= N; i++) { const u = i / N * (P.length - 1), j = Math.min(P.length - 2, Math.floor(u)), f = u - j, A = P[j], B = P[j + 1];
      const x = lerp(A[0], B[0], f), y = lerp(A[1], B[1], f) + 9 * Math.sin(i * 0.45), dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, w = lerp(Y.path.w0, Y.path.w1, i / N) / 2 * (1 + 0.08 * Math.sin(i * 0.8));
      const p0 = pr(x - dy / l * w, y + dx / l * w, 0), p1 = pr(x + dy / l * w, y - dx / l * w, 0); if (p0.z > 40 && p1.z > 40) { L.push([p0.x, p0.y]); R.push([p1.x, p1.y]); } }
    if (L.length > 3) {
      const d = D([...L, ...R.slice().reverse()]);
      s += `<path d="${d}" fill="${earth}" opacity=".78"/>` + `<path d="M${L.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}" stroke="${dark}" stroke-width="2.2" fill="none" opacity=".35"/>` + `<path d="M${R.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}" stroke="${mix(M.earthLit, M.moon, 0.5)}" stroke-width="2" fill="none" opacity=".45"/>`;
      for (let i = 0; i < 26; i++) { const u = (i + 0.5) / 26 * (P.length - 1), j = Math.min(P.length - 2, Math.floor(u)), f = u - j, A = P[j], B = P[j + 1], x = lerp(A[0], B[0], f) + jit(i * 5 + 1, 26), y = lerp(A[1], B[1], f) + jit(i * 5 + 2, 20), q = pr(x, y, 0);
        if (q.z < 60 || !onScr(q, 20)) continue; s += `<path d="${blob(ellp(q.x, q.y, Math.max(3, 7 * q.s), Math.max(2, 3.6 * q.s), i + 900, 8, 0.2))}" fill="${dark}" opacity=".42"/>`; } } }
  s += sFence;   // the fence shadow lies over the path
  // two curupas (termite mounds): cone + shaded side + a pale lip, ground shadow raked away from the moon
  for (const [i, m] of Y.mounds.entries()) { const b = pr(m.x, m.y, 0), tp = pr(m.x, m.y, m.h); if (!onScr(b, 120) || b.z < 250) continue;
    const w = 32 * b.s, col = mix(M.plain, M.mud, 0.62), sx = pr(m.x - 40, m.y + 70, 0);
    s += `<path d="M${n(b.x - w * 1.5)},${n(b.y + 3)} L${n(sx.x)},${n(sx.y)} L${n(b.x + w)},${n(b.y + 3)} Z" fill="${sh}" opacity=".35"/>`
      + `<path d="M${n(b.x - w)},${n(b.y + 3)} Q${n(b.x - w * 0.6)},${n(tp.y + (b.y - tp.y) * 0.3)} ${n(tp.x)},${n(tp.y)} Q${n(b.x + w * 0.6)},${n(tp.y + (b.y - tp.y) * 0.3)} ${n(b.x + w)},${n(b.y + 3)} Z" fill="${col}"/>`
      + `<path d="M${n(b.x + w * 0.1)},${n(b.y + 3)} Q${n(b.x + w * 0.3)},${n(tp.y + (b.y - tp.y) * 0.4)} ${n(tp.x)},${n(tp.y)} Q${n(b.x + w * 0.6)},${n(tp.y + (b.y - tp.y) * 0.3)} ${n(b.x + w)},${n(b.y + 3)} Z" fill="${mix(col, LK.INK, 0.4)}" opacity=".6"/>`
      + `<path d="M${n(tp.x - w * 0.3)},${n(tp.y + (b.y - tp.y) * 0.2)} Q${n(tp.x)},${n(tp.y - 2)} ${n(tp.x + w * 0.2)},${n(tp.y + (b.y - tp.y) * 0.15)}" stroke="${mix(M.earthLit, M.moon, 0.5)}" stroke-width="${n(Math.max(1.5, 2 * b.s))}" fill="none" opacity=".5"/>`; }
  // twelve short grass tufts
  Y.tufts.forEach(([x, y], k) => { if (Math.hypot(x - Cx, y - Cy) < 300) return; const q = pr(x, y, 0); if (!onScr(q, 80) || q.z < 120) return;
    const sz = Math.min(90, 30 * q.s), col = mix(M.plain, M.palm, 0.45 + 0.2 * hash(k + 410)), li = mix(M.plain, M.earthLit, 0.55); let g = "";
    for (let j = 0; j < 6; j++) { const lx = jit(k * 7 + j, sz * 0.7), hh = sz * (0.7 + 0.9 * hash(k * 7 + j + 2)); g += `<path d="M${n(q.x + lx)},${n(q.y)} q${n(jit(k + j, sz * 0.3))},${n(-hh * 0.6)} ${n(jit(k + j + 8, sz * 0.5))},${n(-hh)}" stroke="${j % 2 ? col : li}" stroke-width="${n(Math.max(1.6, sz * 0.12))}" stroke-linecap="round" fill="none"/>`; }
    s += g; });
  return s;
}
function fenceCorral() {
  let s = ""; const items = [];
  const post = (x, y, h, lean, seed) => { const b = pr(x, y, 0), tp = pr(x + lean, y, h); if (!onScr(b, 120) || b.z < 250) return; const w = 5 * b.s; items.push({ z: b.z, svg: `<path d="M${n(b.x - w)},${n(b.y)} L${n(tp.x - w * 0.8)},${n(tp.y)} L${n(tp.x + w * 0.8)},${n(tp.y)} L${n(b.x + w)},${n(b.y)} Z" fill="${M.postT}"/><path d="M${n(b.x + w * 0.5)},${n(b.y)} L${n(tp.x + w * 0.5)},${n(tp.y)}" stroke="${mix(M.postT, E.moonPool, 0.45)}" stroke-width="${n(Math.max(1, w * 0.4))}" opacity=".7"/>` }); };
  const rail = (x0, y0, x1, y1, h, sag, col, wcm) => { const a = pr(x0, y0, h), b = pr(x1, y1, h); if (a.z < 250 || b.z < 250 || !(onScr(a, 200) || onScr(b, 200))) return; items.push({ z: (a.z + b.z) / 2 + 1, svg: strand([a.x, a.y], [b.x, b.y], Math.max(1.1, wcm * (a.s + b.s) / 2), col, 1, sag * (a.s + b.s) / 2) }); };
  // wire fence, y 900, crooked posts
  for (let i = -14; i < 14; i++) { const x = i * 270 + jit(i + 5, 40), lean = jit(i + 70, 14), nx = (i + 1) * 270 + jit(i + 6, 40); post(x, 900, 125 + jit(i, 12), lean, i); for (const h of [48, 88, 122]) rail(x, 900, nx, 900, h, 6, mix(M.postT, M.sky2, 0.4), 0.7); }
  // pole corral E (x 700-1300, y 300-900), gate gap on the W side at y 560-680
  const C0 = PLAN.YARD.corral; for (let x = C0.x0; x <= C0.x1; x += 150) { post(x, C0.y0, 150, jit(x, 6), x); post(x, C0.y1, 150, jit(x + 4, 6), x + 3); }
  for (let y = C0.y0 + 150; y < C0.y1; y += 150) { post(C0.x1, y, 150, jit(y, 6), y); if (y < 540 || y > 700) post(C0.x0, y, 150, jit(y + 9, 6), y + 1); }
  for (const h of [38, 78, 118, 148]) { rail(C0.x0, C0.y0, C0.x1, C0.y0, h, 3, M.postT, 5); rail(C0.x0, C0.y1, C0.x1, C0.y1, h, 3, M.postT, 5); rail(C0.x1, C0.y0, C0.x1, C0.y1, h, 3, M.postT, 5); rail(C0.x0, C0.y0, C0.x0, 540, h, 3, M.postT, 5); rail(C0.x0, 700, C0.x0, C0.y1, h, 3, M.postT, 5); }
  items.sort((a, b) => b.z - a.z); for (const it of items) s += it.svg;
  return s;
}

// ---------------------------------------------------------------- the house: lime-washed bahareque S wall (outer face y 18), mud + cane patches, solera beam, door frame, the lit doorway
const PATCHES = [[-196, -152, 98, 148, 1], [76, 108, 22, 66, 2], [226, 266, 106, 152, 3], [-132, -102, 14, 56, 4], [262, 292, 14, 44, 5]];
function wallFace(x0, x1, y, hTop, plane, seed, o = {}) {
  // an upright wall face on the plane y (plane "y") or x (plane "x"): lime to 150, mud above; P(u,h) -> 3D
  const P = plane === "y" ? (u, h) => [u, y, h] : (u, h) => [y, u, h];
  const full = poly3([P(x0, 0), P(x1, 0), P(x1, hTop), P(x0, hTop)]); if (full.length < 3) return "";
  const dF = D(full), bb = bboxOf(full), sc = pr(...P((x0 + x1) / 2, 100)).s;
  let s = `<path d="${dF}" fill="${M.mud}"/>`, inner = "";
  // lime-wash below h ~150 with a wavy hand-brushed edge
  const top = [], bot = [P(x1, 0), P(x0, 0)];
  for (let u = x0; u <= x1 + 1; u += 20) top.push(P(Math.min(u, x1), 148 + jit(seed + Math.floor(u / 20), 7)));
  const lime = poly3([...bot, ...top]); if (lime.length > 2) { const dL = D(lime), bl = bboxOf(lime), edge = CAM.poly(top, 14);
    inner += clip(dL, `<path d="${dL}" fill="${M.lime}"/>` + LK.dabs(bl, 260, seed + 5, [mix(M.lime, LK.INK, 0.1), M.limeT, mix(M.lime, E.moonPool, 0.2)], 34 * sc, 6 * sc, 0.2)) + (edge.length > 1 ? LK.ink(D(edge, false), 2, seed + 7, 0.3, mix(M.mud, LK.INK, 0.3)) : ""); }
  { const dq = poly3([P(x0, 14), P(x1, 14), P(x1, 34), P(x0, 34)]); if (dq.length > 2) inner += `<path d="${D(dq)}" fill="${mix(M.tinRim, M.lime, 0.25)}" opacity=".85"/>` + LK.dabs(bboxOf(dq), 40, seed + 31, [M.tinRim, mix(M.tinRim, M.lime, 0.4)], 30 * sc, 4 * sc, 0.4);
    const dl = poly3([P(x0, 36), P(x1, 36), P(x1, 39), P(x0, 39)]); if (dl.length > 2) inner += `<path d="${D(dl)}" fill="${mix(M.clay, M.lime, 0.3)}" opacity=".8"/>`; }
  // mud above: plaster strokes
  inner += LK.dabs(bb, 200, seed + 13, [mix(M.mud, M.lime, 0.2), mix(M.mud, LK.INK, 0.25), M.mud], 40 * sc, 8 * sc, 0.32);
  // the mud skirt at the foot (splash)
  const sk = poly3([P(x0, 0), P(x1, 0), P(x1, 14), P(x0, 14)]); if (sk.length > 2) inner += `<path d="${D(sk)}" fill="${mix(M.mud, M.earth, 0.5)}" opacity=".8"/>`;
  // fallen-mud patches, cane lattice showing
  if (plane === "y") for (const [a, b, h0, h1, sd] of PATCHES) {
    if (a < x0 || b > x1) continue;
    const pts = Array.from({ length: 12 }, (_, i) => { const an = i / 12 * Math.PI * 2, r = 1 + jit(sd * 9 + i, 0.2); return [(a + b) / 2 + Math.cos(an) * (b - a) / 2 * r, (h0 + h1) / 2 + Math.sin(an) * (h1 - h0) / 2 * r]; });
    const q = CAM.poly(pts.map(([u, h]) => P(u, h)), 14); if (q.length < 3) continue; const dd = blob(q, 0.4), bq = bboxOf(q), cs = pr(...P((a + b) / 2, (h0 + h1) / 2)).s;
    let lat = `<path d="${dd}" fill="${mix(M.cane, M.mud, 0.5)}"/>`;
    for (let h = h0 - 6; h < h1 + 8; h += 12) { const p = pr(...P(a - 10, h)), r = pr(...P(b + 10, h)); lat += strand([p.x, p.y], [r.x, r.y], 4 * cs, mix(M.cane, LK.INK, 0.12 + 0.18 * hash(sd + h)), 1, 0); }
    for (let u = a + 2; u < b + 8; u += 40) { const p = pr(...P(u, h0 - 10)), r = pr(...P(u, h1 + 10)); lat += strand([p.x, p.y], [r.x, r.y], 8 * cs, mix(M.post, M.cane, 0.3), 1, 0); }
    inner += clip(dd, lat) + LK.ink(dd, 2, sd + 40, 0.3, mix(M.mud, LK.INK, 0.5)) + `<path d="${dd}" fill="none" stroke="${mix(M.lime, E.moonPool, 0.3)}" stroke-width="${n(Math.max(1.3, 1.4 * cs))}" opacity=".35" transform="translate(${n(1.5 * cs)},${n(-1.5 * cs)})"/>`;
  }
  s += clip(dF, inner);
  return s + LK.ink(dF, 3, seed + 21, 0.25, mix(M.mud, LK.INK, 0.5));
}
function beamLog(x0, x1, y, h0, h1, seed) {
  const q = poly3([[x0, y, h0], [x1, y, h0], [x1, y, h1], [x0, y, h1]]); if (q.length < 3) return "";
  const d = D(q), bb = bboxOf(q), cs = pr((x0 + x1) / 2, y, (h0 + h1) / 2).s;
  let s = clip(d, `<path d="${d}" fill="${M.post}"/>` + LK.dabs(bb, 40, seed, [M.postL, mix(M.post, M.thatch, 0.3), M.postT], 36 * cs, 2.4 * cs, 0.5) + `<path d="M${n(bb[0])},${n(bb[1] + (bb[3] - bb[1]) * 0.18)} L${n(bb[2])},${n(bb[1] + (bb[3] - bb[1]) * 0.18)}" stroke="${mix(M.post, E.moonPool, 0.4)}" stroke-width="${n(Math.max(1.4, 1.3 * cs))}" opacity=".55"/>`);
  return s + LK.ink(d, 2, seed + 4, 0.3, M.postL);
}
function house(dg) {
  let s = "";
  const hTop = underAt(0, WALL_Y) - 1;
  s += wallFace(-300, 300, WALL_Y, hTop, "y", 5);
  // W and E side wall faces (only the one that faces the camera): lime-washed, in roof shadow
  if (V.C[0] < -300) s += wallFace(-451, WALL_Y, -300, 330, "x", 17);
  if (V.C[0] > 300) s += wallFace(-451, WALL_Y, 300, 330, "x", 23);
  // solera beam across the wall top (h 172-190) with log ends past the corners
  s += beamLog(-318, 318, WALL_Y - 4, 172, 190, 41);
  // the doorway: opening x -45..45, h 170, on the outer face; reveals 18 deep; frame logs + lintel
  const op = poly3([[-45, WALL_Y, 0], [45, WALL_Y, 0], [45, WALL_Y, 170], [-45, WALL_Y, 170]]);
  if (op.length > 2) {
    const dO = D(op), bb = bboxOf(op), g = dg, warm = (c, k) => mix(c, E.doorGlow, k * (0.25 + 0.4 * g)), sc = pr(0, WALL_Y, 85).s;
    let inn = `<path d="${dO}" fill="${warm(M.earth, 0.8)}"/>`;
    const face = (pts, col) => { const q = poly3(pts); if (q.length > 2) inn += fillP(D(q), col); };
    face([[-300, 0, 0], [300, 0, 0], [300, -451, 0], [-300, -451, 0]], warm(mix(M.earth, M.earthLit, 0.3), 1.25));
    face([[-300, -451, 0], [300, -451, 0], [300, -451, 158], [-300, -451, 158]], warm(M.lime, 0.95));
    face([[-300, 0, 0], [-300, -451, 0], [-300, -451, 170], [-300, 0, 170]], warm(mix(M.mud, LK.INK, 0.25), 0.6));
    face([[300, 0, 0], [300, -451, 0], [300, -451, 170], [300, 0, 170]], warm(mix(M.mud, LK.INK, 0.25), 0.6));
    face([[-300, 0, 180], [300, 0, 180], [300, -451, 184], [-300, -451, 184]], warm(M.thatchU, 0.35));
    const gid = LK.uid("dg");
    inn += `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(bb[1])}" x2="0" y2="${n(bb[3])}"><stop offset="0" stop-color="${M.thatchU}" stop-opacity=".55"/><stop offset=".5" stop-color="${M.thatchU}" stop-opacity=".08"/><stop offset="1" stop-color="${E.doorGlow}" stop-opacity="${n(0.25 * g)}"/></linearGradient><linearGradient id="${gid}h" gradientUnits="userSpaceOnUse" x1="${n(bb[0])}" y1="0" x2="${n(bb[2])}" y2="0"><stop offset="0" stop-color="${LK.INK}" stop-opacity=".4"/><stop offset=".22" stop-color="${LK.INK}" stop-opacity="0"/><stop offset=".78" stop-color="${LK.INK}" stop-opacity="0"/><stop offset="1" stop-color="${LK.INK}" stop-opacity=".4"/></linearGradient></defs><rect x="${n(bb[0])}" y="${n(bb[1])}" width="${n(bb[2] - bb[0])}" height="${n(bb[3] - bb[1])}" fill="url(#${gid})"/><rect x="${n(bb[0])}" y="${n(bb[1])}" width="${n(bb[2] - bb[0])}" height="${n(bb[3] - bb[1])}" fill="url(#${gid}h)"/>`;
    inn += LK.dabs(bb, 30, 81, [warm(M.lime, 1), warm(M.mud, 0.8)], 30 * sc, 6 * sc, 0.3);
    s += clip(dO, inn);
    // reveals (the 18 cm thickness of the wall), lit warm from inside
    const rev = (x) => { const q = poly3([[x, WALL_Y, 0], [x, 0, 0], [x, 0, 170], [x, WALL_Y, 170]]); if (q.length > 2) s += fillP(D(q), mix(M.lime, E.doorGlow, 0.35 + 0.35 * g)); };
    rev(-45); rev(45);
    s += LK.ink(dO, 2.4, 83, 0.3, M.postL);
  }
  for (const sx of [-1, 1]) { const x = sx * 51; s += beamLogV(x, WALL_Y - 5, 0, 182, 13, 60 + sx); }
  s += beamLog(-62, 62, WALL_Y - 5, 170, 184, 64);
  return s;
}
function beamLogV(x, y, h0, h1, wcm, seed) {
  const a = pr(x, y, h0), b = pr(x, y, h1), w0 = wcm / 2 * a.s, w1 = wcm / 2 * b.s; if (a.z < 20) return "";
  const d = D([[a.x - w0, a.y], [b.x - w1, b.y], [b.x + w1, b.y], [a.x + w0, a.y]]), bb = bboxOf([[a.x - w0, a.y], [b.x + w1, b.y]]);
  return clip(d, `<path d="${d}" fill="${M.post}"/>` + LK.dabs(bb, 30, seed, [M.postL, mix(M.post, M.thatch, 0.3)], 40 * a.s, 2.2 * a.s, 0.5) + `<path d="M${n(a.x + w0 * 0.55)},${n(a.y)} L${n(b.x + w1 * 0.55)},${n(b.y)}" stroke="${mix(M.post, E.moonPool, 0.4)}" stroke-width="${n(Math.max(1.3, w0 * 0.3))}" opacity=".5"/>`) + LK.ink(d, 2, seed + 4, 0.3, M.postL);
}

// ---------------------------------------------------------------- the thatch: underside (rafters, battens, leaf ends) and the top slope (palm fronds, course by course, the frayed fringe)
function underside() {
  let s = "";
  const regions = [[X0, X1, WALL_Y, EAVE.y]];
  if (V.C[0] < -300 || true) regions.push([X0, -300, -230, WALL_Y], [300, X1, -230, WALL_Y]);
  for (const [xa, xb, ya, yb] of regions) {
    const q = poly3([[xa, ya, underAt(xa, ya)], [xb, ya, underAt(xb, ya)], [xb, yb, underAt(xb, yb)], [xa, yb, underAt(xa, yb)]]); if (q.length < 3) continue;
    const d = D(q), bb = bboxOf(q), sc = pr((xa + xb) / 2, (ya + yb) / 2, underAt(0, (ya + yb) / 2)).s; let g = `<path d="${d}" fill="${M.thatchU}"/>`;
    g += LK.patches(bb, [M.thatchUL, mix(M.thatchU, M.thatch, 0.25), M.thatchUT], 9, 8, 0.35);
    // leaf ends: dark, drooping bundles between the battens
    for (let i = 0; i < 260; i++) { const x = lerp(xa, xb, hash(i * 3 + 100)), y = lerp(ya, yb, hash(i * 3 + 101)), p = pr(x, y, underAt(x, y)), p2 = pr(x + jit(i, 6), y + 8 + 14 * hash(i + 5), underAt(x, y) - 5 - 6 * hash(i + 7)); if (!onScr(p, 40)) continue; g += strand([p.x, p.y], [p2.x, p2.y], Math.max(1.2, 2.2 * p.s), mix(M.thatchU, M.thatch, 0.15 + 0.4 * hash(i + 9)), 0.7, jit(i, 2)); }
    // battens (split cane, across) every 30 cm
    for (let y = ya + 14; y < yb; y += 30) { const a = pr(xa, y, underAt(xa, y) - 1), b = pr(xb, y, underAt(xb, y) - 1); if (a.z < 20 && b.z < 20) continue; g += strand([a.x, a.y], [b.x, b.y], Math.max(1.4, 3.6 * (a.s + b.s) / 2), mix(M.cane, M.thatchU, 0.55), 0.9, 0); }
    // round rafters (Ø8, every 70 cm) running ridge -> eave
    for (let x = xa + 35; x < xb; x += 70) { const rq = poly3([[x - 4, ya, underAt(x, ya) - 3], [x + 4, ya, underAt(x, ya) - 3], [x + 4, yb, underAt(x, yb) - 3], [x - 4, yb, underAt(x, yb) - 3]]); if (rq.length > 2) { g += fillP(D(rq), M.post); const a = pr(x + 2, ya, underAt(x, ya) - 3), b = pr(x + 2, yb, underAt(x, yb) - 3); if (a.z > 5 || b.z > 5) g += strand([a.x, a.y], [b.x, b.y], Math.max(1.2, 2 * a.s), mix(M.post, E.moonPool, 0.35), 0.6, 0); } }
    s += clip(d, g) + LK.ink(d, 2, 15, 0.2, M.thatchUL);
  }
  return s;
}
function roofTop() {
  const R = PLAN.ROOF, T = (x, v, dh = 0) => [x, lerp(R.ridgeY, R.frontEave.y, v), lerp(R.ridgeTop, R.frontEave.top, v) + dh];
  const base = poly3([T(X0, 0), T(X1, 0), T(X1, 1), T(X0, 1)]); if (base.length < 3) return "";
  const dB = D(base), bb = bboxOf(base); let g = `<path d="${dB}" fill="${M.thatchU}"/>`;
  const nC = 20, sp = 14;
  for (let c = 0; c < nC; c++) {                         // course c: v 0 (ridge) -> 1 (eave); each course laid over the one above
    const va = c / nC - 0.03, vb = Math.min(1.02, (c + 2.1) / nC), lit = clamp(1 - c / nC * 1.1);
    let course = "";
    for (let i = 0; i * sp + X0 < X1; i++) {
      const x0 = X0 + i * sp + jit(c * 91 + i, 5), seedc = c * 977 + i * 13;
      for (let k = 0; k < 6; k++) {
        const dx = (k - 2.5) * 3.2 + jit(seedc + k, 1.5), v1 = vb + jit(seedc + k + 7, 0.012), a = T(x0 + (k - 2) * 0.8, va), b = T(x0 + dx * 1.4, Math.min(1.05, v1));
        const pa = CAM.project(a), pb = CAM.project(b); if (pa.z < 20 || pb.z < 20) continue;
        if ((pa.x < -60 && pb.x < -60) || (pa.x > W + 60 && pb.x > W + 60) || (pa.y < -60 && pb.y < -60) || (pa.y > H + 60 && pb.y > H + 60)) continue;
        const tn = hash(seedc + k * 3), glint = hash(seedc + k * 5 + 2) < 0.3 * (0.3 + lit * 1.3);
        const col = glint ? mix(M.thatch, E.moonPool, 0.35) : mix(M.thatchU, M.thatch, 0.25 + 0.75 * tn);
        course += strand([pa.x, pa.y], [pb.x, pb.y], Math.max(1.3, (1.7 + 1.5 * hash(seedc + k + 4)) * (pa.s + pb.s) / 2), col, 1, jit(seedc + k, 1.1));
      }
    }
    g += course;
    // shadow line under the course edge + a light line above the next (moon grazing)
    const e0 = CAM.project(T(X0, vb - 0.012)), e1 = CAM.project(T(X1, vb - 0.012)); if (e0.z > 10 || e1.z > 10) g += `<path d="M${n(e0.x)},${n(e0.y)} L${n(e1.x)},${n(e1.y)}" stroke="${M.thatchUL}" stroke-width="${n(Math.max(1.5, 3.5 * e0.s))}" opacity=".35"/>`;
  }
  g += LK.patches(bb, [M.thatchUL, M.thatchT], 29, 7, 0.14);
  { const a = CAM.poly([T(X0, 0), T(X1, 0), T(X1, 0.45), T(X0, 0.45)], 14); if (a.length > 2) { const gid = LK.uid("sh"), p0 = CAM.project(T(0, 0)), p1 = CAM.project(T(0, 0.45)); g += `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${n(p0.x)}" y1="${n(p0.y)}" x2="${n(p1.x)}" y2="${n(p1.y)}"><stop offset="0" stop-color="${E.moonPool}" stop-opacity=".34"/><stop offset="1" stop-color="${E.moonPool}" stop-opacity="0"/></linearGradient></defs><path d="${D(a)}" fill="url(#${gid})" style="mix-blend-mode:screen"/>`; } }
  let s = clip(dB, g);
  // ridge cap: a rolled bundle of fronds along the top, frond tips sticking up
  const r0 = CAM.project([X0, R.ridgeY, R.ridgeTop + 6]), r1 = CAM.project([X1, R.ridgeY, R.ridgeTop + 6]);
  if (r0.z > 10 || r1.z > 10) {
    const q = poly3([[X0, R.ridgeY - 8, R.ridgeTop - 4], [X1, R.ridgeY - 8, R.ridgeTop - 4], [X1, R.ridgeY + 14, R.ridgeTop + 14], [X0, R.ridgeY + 14, R.ridgeTop + 14]]);
    if (q.length > 2) s += fillP(D(q), mix(M.thatch, M.thatchU, 0.2)); let tips = "";
    for (let x = X0; x < X1; x += 6) { const p = pr(x, R.ridgeY, R.ridgeTop + 8), p2 = pr(x + jit(x, 8), R.ridgeY - 4, R.ridgeTop + 12 + 14 * hash(x + 3)); if (onScr(p, 60)) tips += strand([p.x, p.y], [p2.x, p2.y], Math.max(1.3, 1.8 * p.s), mix(M.thatch, E.moonPool, 0.1 + 0.2 * hash(x)), 0.85, jit(x, 3)); }
    s += tips;
  }
  s += LK.ink(dB, 2.4, 19, 0.2, M.thatchUL);
  // the frayed eave fringe: hanging strands below the eave edge (tips h 160-182), over the underside
  let fr = ""; const bandA = [], bandB = [];
  for (let x = X0; x <= X1; x += 5) { const a = pr(x, EAVE.y, EAVE.top), b = pr(x, EAVE.y + 2, EAVE.under - 2); if (a.z > 10) { bandA.push([a.x, a.y]); bandB.push([b.x, b.y]); } }
  if (bandA.length > 3) fr += `<path d="${D([...bandA, ...bandB.reverse()])}" fill="${mix(M.thatchU, M.thatch, 0.3)}"/>`;
  for (let i = 0; i < 700; i++) {
    const x = lerp(X0, X1, (i + 0.5) / 700) + jit(i + 5, 3), a = pr(x, EAVE.y, EAVE.top - 2), b = pr(x + jit(i + 9, 4), EAVE.y + 3 + 3 * hash(i + 4), 160 + 22 * hash(i + 2)); if (!onScr(a, 80)) continue;
    const tn = hash(i * 7 + 3), col = hash(i + 61) < 0.05 ? mix(M.thatch, E.moonPool, 0.3) : mix(M.thatchU, M.thatch, 0.2 + 0.8 * tn);
    fr += strand([a.x, a.y], [b.x, b.y], Math.max(1.2, (1.3 + 1.2 * hash(i + 1)) * a.s), col, 1, jit(i, 2));
  }
  s += fr;
  return s;
}

// ---------------------------------------------------------------- posts (mid), props (back)
export const PROPS = [
  { kind: "saddle on pole rack", at: PLAN.PORCH.saddleRack }, { kind: "soga coil on post -380", at: PLAN.PORCH.soga }, { kind: "bench + 4 painted tins (aloe, basil, geranium)", at: [215, 40, 42] },
  { kind: "tapara gourd on post 130", at: PLAN.PORCH.tapara }, { kind: "broom by the door", at: PLAN.PORCH.broom },
];
function post(x, y) {
  const top = underAt(x, y) - 3, a = pr(x, y, 0), b = pr(x, y, top); if (a.z < 20 || b.z < 20) return "";
  const w0 = 8 * a.s, w1 = 8 * b.s, d = D([[a.x - w0, a.y], [b.x - w1, b.y], [b.x + w1, b.y], [a.x + w0, a.y]]), bb = bboxOf([[a.x - w0, a.y], [b.x + w1, b.y]]);
  let s = clip(d, `<path d="${d}" fill="${M.post}"/>` + `<path d="${D([[a.x + w0 * 0.1, a.y], [b.x + w1 * 0.1, b.y], [b.x + w1, b.y], [a.x + w0, a.y]])}" fill="${M.postL}" opacity=".35"/>` + LK.dabs(bb, 70, 300 + Math.floor(x), [M.postL, mix(M.post, M.thatch, 0.3), M.postT], 70 * a.s, 2.4 * a.s, 0.5)
    + `<path d="M${n(a.x + w0 * 0.7)},${n(a.y)} L${n(b.x + w1 * 0.7)},${n(b.y)}" stroke="${mix(M.post, E.moonPool, 0.5)}" stroke-width="${n(Math.max(1.6, w0 * 0.25))}" opacity=".65"/>`);
  s += LK.ink(d, 2.2, 310 + Math.floor(x), 0.3, M.postL);
  // earth stain at the foot
  s += `<path d="${blob(ellp(a.x, a.y + 2, w0 * 1.7, w0 * 0.55, Math.floor(x), 10, 0.1))}" fill="${M.earth}" opacity=".55"/>`;
  return s;
}
function lashing(x, y, h, seed) {
  const a = pr(x, y, h), w = 9.5 * a.s; if (a.z < 20) return "";
  let s = "";
  for (let i = 0; i < 6; i++) { const yy = a.y + (i - 2.5) * 3.2 * a.s, sl = (i % 2 ? 1 : -1) * 2 * a.s; s += `<path d="M${n(a.x - w)},${n(yy + sl)} Q${n(a.x)},${n(yy + 4 * a.s + sl * 0.3)} ${n(a.x + w)},${n(yy - sl)}" stroke="${i % 2 ? M.bone : mix(M.bone, M.cane, 0.5)}" stroke-width="${n(Math.max(1.6, 3 * a.s))}" fill="none" stroke-linecap="round"/>`; }
  s += `<path d="M${n(a.x - w)},${n(a.y - 8 * a.s)} L${n(a.x - w)},${n(a.y + 8 * a.s)}" stroke="${mix(M.bone, LK.INK, 0.4)}" stroke-width="${n(Math.max(1, 1.2 * a.s))}" opacity=".5"/>`;
  s += strand([a.x + w * 0.6, a.y + 6 * a.s], [a.x + w * 0.9, a.y + 30 * a.s], Math.max(1.6, 2.6 * a.s), M.bone, 1, 2 * a.s) + strand([a.x + w * 0.2, a.y + 6 * a.s], [a.x + w * 0.1, a.y + 26 * a.s], Math.max(1.6, 2.6 * a.s), mix(M.bone, M.cane, 0.5), 1, -2 * a.s);
  return s;
}
function tapara(x, y, h) {
  const a = pr(x, y, h); if (a.z < 20) return ""; const s0 = a.s, rx = 12 * s0, ry = 9 * s0, col = mix(M.cane, M.thatch, 0.4);
  return strand([a.x, a.y - ry * 1.6], [a.x, a.y - ry * 0.6], Math.max(1.4, 1.6 * s0), M.bone, 1, 0) + `<path d="${blob(ellp(a.x, a.y, rx, ry, 5, 12, 0.03))}" fill="${col}" stroke="${mix(col, LK.INK, 0.5)}" stroke-width="${n(Math.max(1.4, 1.4 * s0))}"/>`
    + `<path d="${blob(ellp(a.x, a.y - ry * 0.3, rx * 0.85, ry * 0.45, 7, 12, 0.03))}" fill="${mix(M.thatchU, LK.INK, 0.4)}"/><path d="M${n(a.x - rx * 0.7)},${n(a.y + ry * 0.2)} Q${n(a.x)},${n(a.y + ry * 0.9)} ${n(a.x + rx * 0.7)},${n(a.y + ry * 0.2)}" stroke="${mix(col, E.moonPool, 0.4)}" stroke-width="${n(Math.max(1.2, 1.4 * s0))}" fill="none" opacity=".6"/>`;
}
function sogaCoil(x, y, h) {
  const a = pr(x, y, h); if (a.z < 20) return ""; const s0 = a.s; let s = `<path d="${blob(ellp(a.x, a.y - 14 * s0, 5 * s0, 5 * s0, 5, 8))}" fill="${M.postL}"/>`;
  for (let i = 0; i < 5; i++) { const r = (21 - i * 3.6) * s0; s += `<ellipse cx="${n(a.x + i * 0.4 * s0)}" cy="${n(a.y + i * 0.3 * s0)}" rx="${n(r * 0.95)}" ry="${n(r)}" fill="none" stroke="${i % 2 ? mix(M.cane, M.clay, 0.4) : mix(M.cane, M.bone, 0.3)}" stroke-width="${n(Math.max(1.8, 3.2 * s0))}"/>`; }
  return s + strand([a.x + 16 * s0, a.y + 16 * s0], [a.x + 20 * s0, a.y + 46 * s0], Math.max(1.6, 3 * s0), mix(M.cane, M.clay, 0.4), 1, 3 * s0);
}
function saddleOnRack() {
  const [rx, ry, rh] = PLAN.PORCH.saddleRack, ys = [ry - 36, ry + 36]; let s = "";
  // two forked uprights + the cross pole (h 90)
  for (const y of ys) { const a = pr(rx, y, 0), b = pr(rx, y, rh + 6), w = 4 * a.s; if (a.z < 20) return ""; s += `<path d="M${n(a.x - w)},${n(a.y)} L${n(b.x - w * 0.9)},${n(b.y)} L${n(b.x + w * 0.9)},${n(b.y)} L${n(a.x + w)},${n(a.y)} Z" fill="${M.post}" stroke="${M.postL}" stroke-width="1.2"/>`; }
  const a = pr(rx, ys[0], rh), b = pr(rx, ys[1], rh); s += strand([a.x, a.y], [b.x, b.y], Math.max(2, 7 * a.s), M.post, 1, 0) + strand([a.x, a.y - 2], [b.x, b.y - 2], Math.max(1, 1.8 * a.s), mix(M.post, E.moonPool, 0.4), 0.6, 0);
  const c = pr(rx, ry, rh), k = c.s;
  // sudadero (indigo blanket, mended) hanging both sides, saddle tree on top, stirrups + cinch
  const bl = `<path d="${blob([[c.x - 22 * k, c.y - 2 * k], [c.x + 22 * k, c.y - 2 * k], [c.x + 24 * k, c.y + 36 * k], [c.x, c.y + 40 * k], [c.x - 24 * k, c.y + 36 * k]], 0.25)}" fill="${M.hamGran}" stroke="${mix(M.hamGran, LK.INK, 0.5)}" stroke-width="${n(Math.max(1.4, 1.2 * k))}"/>`;
  s += bl + `<path d="M${n(c.x - 22 * k)},${n(c.y + 12 * k)} L${n(c.x + 23 * k)},${n(c.y + 12 * k)} M${n(c.x - 23 * k)},${n(c.y + 24 * k)} L${n(c.x + 24 * k)},${n(c.y + 24 * k)}" stroke="${M.tin}" stroke-width="${n(Math.max(1.4, 2.2 * k))}" opacity=".7"/>`;
  s += `<path d="${blob([[c.x - 24 * k, c.y - 3 * k], [c.x - 18 * k, c.y - 16 * k], [c.x - 8 * k, c.y - 12 * k], [c.x + 6 * k, c.y - 10 * k], [c.x + 20 * k, c.y - 24 * k], [c.x + 26 * k, c.y - 4 * k], [c.x + 10 * k, c.y + 2 * k], [c.x - 14 * k, c.y + 2 * k]], 0.3)}" fill="${mix(M.clay, LK.INK, 0.4)}" stroke="${LK.INK}" stroke-width="${n(Math.max(1.3, 1.1 * k))}"/>`;
  s += `<path d="M${n(c.x - 18 * k)},${n(c.y - 12 * k)} Q${n(c.x)},${n(c.y - 17 * k)} ${n(c.x + 18 * k)},${n(c.y - 20 * k)}" stroke="${mix(M.clay, E.moonPool, 0.4)}" stroke-width="${n(Math.max(1.3, 1.5 * k))}" fill="none" opacity=".7"/>`;
  for (const sx of [-1, 1]) s += strand([c.x + sx * 20 * k, c.y + 2 * k], [c.x + sx * 22 * k, c.y + 40 * k], Math.max(1.3, 1.6 * k), mix(M.clay, LK.INK, 0.5), 1, 0) + `<ellipse cx="${n(c.x + sx * 22 * k)}" cy="${n(c.y + 47 * k)}" rx="${n(6 * k)}" ry="${n(8 * k)}" fill="none" stroke="${M.post}" stroke-width="${n(Math.max(1.6, 2.4 * k))}"/>`;
  return s;
}
function bench() {
  const x0 = PLAN.PORCH.bench.x0, x1 = PLAN.PORCH.bench.x1, y0 = 22, y1 = 58, ht = 42; let s = "";
  for (const lx of [x0 + 10, x1 - 10]) for (const ly of [y0 + 6, y1 - 6]) { const a = pr(lx, ly, 0), b = pr(lx, ly, ht); if (a.z < 20) return ""; s += strand([a.x, a.y], [b.x, b.y], Math.max(2, 6 * a.s), M.postL, 1, 0); }
  const top = poly3([[x0, y0, ht], [x1, y0, ht], [x1, y1, ht], [x0, y1, ht]]), fr = poly3([[x0, y1, ht], [x1, y1, ht], [x1, y1, ht - 5], [x0, y1, ht - 5]]);
  if (top.length > 2) s += fillP(D(top), mix(M.post, M.lime, 0.2)) + LK.dabs(bboxOf(top), 20, 77, [M.postL, M.postT], 40, 2, 0.4);
  if (fr.length > 2) s += fillP(D(fr), M.postL);
  // tins on the plank: aloe, basil, geranium, aloe
  const tins = [[172, M.tin, 0], [208, M.clay, 1], [242, M.tinRim, 2], [268, M.tin, 0]];
  tins.forEach(([x, col, kind], i) => {
    const a = pr(x, 40, ht), k = a.s; if (a.z < 20) return; const w = 8.5 * k, hgt = 17 * k;
    s += `<path d="M${n(a.x - w)},${n(a.y)} L${n(a.x - w * 0.9)},${n(a.y - hgt)} L${n(a.x + w * 0.9)},${n(a.y - hgt)} L${n(a.x + w)},${n(a.y)} Q${n(a.x)},${n(a.y + 3 * k)} ${n(a.x - w)},${n(a.y)} Z" fill="${col}" stroke="${mix(col, LK.INK, 0.5)}" stroke-width="${n(Math.max(1.2, 1.1 * k))}"/>`;
    s += `<path d="M${n(a.x - w * 0.95)},${n(a.y - hgt * 0.55)} L${n(a.x + w * 0.95)},${n(a.y - hgt * 0.55)}" stroke="${col === M.tinRim ? M.tin : M.tinRim}" stroke-width="${n(Math.max(1.3, 3.2 * k))}"/><path d="M${n(a.x + w * 0.6)},${n(a.y - 1)} L${n(a.x + w * 0.5)},${n(a.y - hgt)}" stroke="${E.moonPool}" stroke-width="${n(Math.max(1, 1.2 * k))}" opacity=".45"/>`;
    s += `<ellipse cx="${n(a.x)}" cy="${n(a.y - hgt)}" rx="${n(w * 0.9)}" ry="${n(2.4 * k)}" fill="${M.earth}"/>`;
    const base = [a.x, a.y - hgt];
    if (kind === 0) for (let j = 0; j < 9; j++) { const an = (j / 8 - 0.5) * 2.2, L = (17 + 7 * hash(i * 9 + j)) * k; s += `<path d="M${n(base[0] - 2 * k)},${n(base[1])} Q${n(base[0] + Math.sin(an) * L * 0.5)},${n(base[1] - L * 0.7)} ${n(base[0] + Math.sin(an) * L)},${n(base[1] - Math.cos(an) * L)} Q${n(base[0] + Math.sin(an) * L * 0.5 + 3 * k)},${n(base[1] - L * 0.6)} ${n(base[0] + 2 * k)},${n(base[1])} Z" fill="${mix(M.palm, M.plain, 0.3 + 0.3 * hash(i + j))}" stroke="${mix(M.palm, LK.INK, 0.4)}" stroke-width="${n(Math.max(1, 0.9 * k))}"/>`; }
    else if (kind === 1) { for (let j = 0; j < 16; j++) s += `<ellipse cx="${n(base[0] + jit(i * 5 + j, 10 * k))}" cy="${n(base[1] - 6 * k - 12 * k * hash(i * 5 + j + 1))}" rx="${n(4.4 * k)}" ry="${n(3.2 * k)}" fill="${mix(M.palm, M.plain, 0.25 + 0.45 * hash(i + j))}" transform="rotate(${n(jit(j + i, 40))} ${n(base[0])} ${n(base[1])})"/>`; }
    else { for (let j = 0; j < 12; j++) s += `<ellipse cx="${n(base[0] + jit(i * 5 + j, 9 * k))}" cy="${n(base[1] - 5 * k - 11 * k * hash(i * 5 + j + 1))}" rx="${n(4 * k)}" ry="${n(3 * k)}" fill="${mix(M.palm, M.plain, 0.3)}"/>`; for (let j = 0; j < 6; j++) s += `<circle cx="${n(base[0] + jit(j + 40, 9 * k))}" cy="${n(base[1] - 14 * k - 5 * k * hash(j + 3))}" r="${n(3.2 * k)}" fill="${j % 2 ? M.aji : mix(M.aji, M.hamGirl, 0.5)}"/>`; }
  });
  return s;
}
function broom() {
  const [bx, by] = PLAN.PORCH.broom, a = pr(bx, by + 6, 0), b = pr(bx, by - 4, 150); if (a.z < 20) return ""; const k = a.s;
  let s = strand([a.x, a.y], [b.x, b.y], Math.max(2, 3 * k), M.post, 1, 0) + strand([a.x + 1.4 * k, a.y], [b.x + 1.4 * k, b.y], Math.max(1, 0.9 * k), mix(M.post, E.moonPool, 0.4), 0.6, 0);
  for (let i = 0; i < 18; i++) { const u = i / 17 - 0.5; s += strand([a.x + u * 4 * k, a.y - 26 * k], [a.x + u * 24 * k + jit(i, 2 * k), a.y + 2 * k], Math.max(1.2, 1.6 * k), mix(M.cane, M.thatch, 0.3 + 0.5 * hash(i)), 0.95, jit(i + 4, 1.5 * k)); }
  return s + strand([a.x - 5 * k, a.y - 24 * k], [a.x + 5 * k, a.y - 24 * k], Math.max(1.6, 2.4 * k), M.clay, 1, 0);
}

// ---------------------------------------------------------------- light: the doorway wedge on the corredor floor (under people) + jamb rims
function lightLayer(dg) {
  if (!(dg > 0)) return { light: "", glow: "" };
  const axis = [[0, 20], [-120, 232]], hw0 = 46, hw1 = 100; let light = "";
  for (const [k, a] of [[1, 0.16], [0.72, 0.13], [0.44, 0.1]]) {
    const p0 = [axis[0][0] - hw0 * k, axis[0][1]], p1 = [axis[0][0] + hw0 * k, axis[0][1]], p2 = [axis[1][0] + hw1 * k, axis[1][1]], p3 = [axis[1][0] - hw1 * k, axis[1][1]];
    const q = poly3([[...p0, 0], [...p1, 0], [...p2, 0], [...p3, 0]]); if (q.length < 3) continue;
    const s0 = pr(axis[0][0], axis[0][1], 0), s1 = pr(axis[1][0], axis[1][1], 0), gid = LK.uid("wg");
    light += `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${n(s0.x)}" y1="${n(s0.y)}" x2="${n(s1.x)}" y2="${n(s1.y)}"><stop offset="0" stop-color="${E.doorGlow}" stop-opacity="${n(a * dg * 2.3)}"/><stop offset=".6" stop-color="${E.doorGlow}" stop-opacity="${n(a * dg * 1.2)}"/><stop offset="1" stop-color="${E.doorGlow}" stop-opacity="${n(a * dg * 0.5)}"/></linearGradient></defs><path d="${blob(q.map((p) => p), 0.12)}" fill="url(#${gid})" style="mix-blend-mode:screen"/>`;
  }
  // the pool under the hammock + the girl's feet
  const g = pr(-30, 228, 0); if (g.z > 10) light += floorPool({ x: g.x, y: g.y, rx: 120 * g.s, ry: 40 * g.s, col: E.doorGlow, a: 0.3, k: dg });
  // warm rim on the door jambs (outer edges), in the air
  let glow = ""; for (const sx of [-1, 1]) { const a = pr(sx * 45.5, WALL_Y, 4), b = pr(sx * 45.5, WALL_Y, 168); if (a.z > 10) glow += `<path d="M${n(a.x - sx * 2 * a.s)},${n(a.y)} L${n(b.x - sx * 2 * b.s)},${n(b.y)}" stroke="${E.doorGlow}" stroke-width="${n(Math.max(2, 3 * a.s))}" opacity="${n(0.5 * dg)}" style="mix-blend-mode:screen"/>`; }
  return { light, glow };
}

// ---------------------------------------------------------------- the entry point
export function porch(view, t = 0, o = {}) {
  if (o.threat != null) LK.mood(o.threat);
  setCam(view); SEED = o.seed ?? 1; T0 = t;
  const dg = o.doorGlow ?? (o.shot ? SW.lightTimeline(o.shot, t).doorGlow : 1), roofFront = o.roofFront ?? V.name !== "P-LOW";
  let back = plainInner(t, o);
  const sk = (k) => (o.skip || []).includes(k);   // debugging: o.skip = ["yard", "fence", "house", "props", "under", "roof"]
  if (!sk("yard")) back += yardAndFloor() + yardDetail(); if (!sk("fence")) back += fenceCorral(); if (!sk("house")) back += house(dg);
  if (o.props !== false && !sk("props")) back += bench() + broom() + saddleOnRack();
  if (!sk("under")) back += underside();
  let front = "";
  const top = sk("roof") ? "" : roofTop(); if (roofFront) front += top; else back += top;
  let mid = ""; for (const [x, y] of PLAN.CORREDOR.posts) mid += post(x, y);
  for (const x of [-130, 130]) mid += lashing(x, 225, 165, 5);
  if (o.props !== false) mid += sogaCoil(-380, 234, PLAN.PORCH.soga[2]) + tapara(142, 234, PLAN.PORCH.tapara[2]);
  const L = lightLayer(dg);
  const A = SW.ANCHORS, at = {}, put = (name, P) => { const q = CAM.project(P); at[name] = { x: +q.x.toFixed(1), y: +q.y.toFixed(1), s: +q.s.toFixed(3), k: +(25.5 * q.s).toFixed(2), z: +q.z.toFixed(0) }; };
  put("girlSeat", A.girlSeat); put("girlFace", A.girlFace); put("himFeet", [PLAN.MARKS.himFolded[0], PLAN.MARKS.himFolded[1], 0]); put("himHead", A.himHead1);
  put("riseFeet", [PLAN.MARKS.himRise[0], PLAN.MARKS.himRise[1], 0]); put("riseHead", A.himHead4); put("doorBase", [0, WALL_Y, 0]); put("doorTop", [0, WALL_Y, 170]); put("doorMid", [0, WALL_Y, 85]);
  put("hammockLow", PLAN.PORCH.chinchorro.low); put("hookW", PLAN.PORCH.chinchorro.hooks[0]); put("hookE", PLAN.PORCH.chinchorro.hooks[1]); put("sillW", [-45, WALL_Y, 0]); put("sillE", [45, WALL_Y, 0]);
  const mq = SW.moonAt(CAM); if (mq.visible) at.moon = { x: +mq.x.toFixed(1), y: +mq.y.toFixed(1), R: +mq.R.toFixed(1) };
  const clearance = (x, y) => { const C = V.C; return C[1] > EAVE.y ? C[2] + (EAVE.under - C[2]) * (C[1] - y) / (C[1] - EAVE.y) : Infinity; };
  return { back, mid, front, light: L.light, glow: L.glow, at, cam: CAM, k: (x, y, h = 0) => 25.5 * CAM.project([x, y, h]).s, view: V, clearance };
}
