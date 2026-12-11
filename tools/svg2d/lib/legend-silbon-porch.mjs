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
//             P-YARD gives 201 cm, P-GIRL 168 (camera h 108 looks flat), so a head at 240 is covered by the thatch: the director decides (stoop lower, or let the fringe cover the hat).
//   SP.plain(view, t, o) -> svg string (sky, moon, stars, far tree line, morichal, ground to the horizon, termite mounds, cattle path): for the crack view (K9). o { seed, moon true, tufts true }.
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
  let s = `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(hy - 1900)}" x2="0" y2="${n(hy + 20)}"><stop offset="0" stop-color="${M.sky0}"/><stop offset=".4" stop-color="${M.sky1}"/><stop offset=".78" stop-color="${mix(M.sky1, M.sky2, 0.55)}"/><stop offset="1" stop-color="${M.sky2}"/></linearGradient></defs>`;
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
    s += `<path d="${ring(R * 2.6, 11)}" fill="${M.halo}" opacity=".07"/><path d="${ring(R * 2.05, 14)}" fill="${M.halo}" opacity=".08"/><path d="${ring(R * 1.6, 12)}" fill="${M.halo}" opacity=".10"/><path d="${ring(R * 1.28, 15)}" fill="${M.moon}" opacity=".12"/>`;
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
  const stops = [[9000, mix(M.plain, M.sky2, 0.3)], [5000, mix(M.plain, M.treeLine, 0.12)], [2200, M.plain], [1000, mix(M.plain, M.earthLit, 0.5)], [420, M.earthLit], [250, M.earthLit]];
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
    for (let r = 700; r < 9500; r *= 1.075) {
      const step = 0.11 * r + 30, N = Math.floor(2 * Math.PI * r / step);
      for (let i = 0; i < N; i++) {
        const a = i / N * Math.PI * 2 + jit(k + 1, 0.4 / N * 6), rr = r * (1 + jit(k + 2, 0.06)), x = rr * Math.cos(a), y = -200 + rr * Math.sin(a); k++;
        if (Math.hypot(x - Cx, y - Cy) < 300) continue;
        const q = pr(x, y, 0); if (!onScr(q, 80)) continue;
        const sz = 22 * q.s, col = mix(M.plain, M.palm, 0.4 + 0.2 * hash(k)), li = mix(M.plain, M.earthLit, 0.55);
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
