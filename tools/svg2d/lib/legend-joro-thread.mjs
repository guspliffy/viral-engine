// Jorogumo THE THREAD (T4, 11 Dec 2026): the monster's hand. ONE helper for every shot that has the thread (1, 2, 5-9, 18, 21, 22, 30, 31).
// Silver-white, 3-5 px, a 1 px white core, ONE glint that slides along it every 1.2 s. Always the brightest thin thing in the frame, never thicker than 5 px.
//   X7 (11 Dec): close views (o.hh >= 150) add 2-ply twist ticks #a9b8d6 every 0.12 hh and a shade edge (25 % of the width, gravity side) on the line and on every loop; the glint is 0.3 hh long.
//
//   import { thread, threadPath, ankleOf, segmentOf, limbsOf, stumpLoops } from "./legend-joro-thread.mjs";
//
//   thread(pts, mode, t, o) -> svg string   (modes taut / slack / tighten / creep / snap and any + pluck)
//                              -> { back, front, toString() }   (mode "loops": draw back, then the limb, then front; `${r}` = back + front)
//     pts   [[x, y], ...] SCREEN px (the frame's own coordinates), first = the free-hand end (joroSpin().out, a point in the falls, the
//           door gap, the ceiling), last = the far end (the ankle, the stump, the sandal). 2 points = a straight line; more = a smooth
//           spline through them. Move the points per frame (a hand that pulls, a girl that is dragged): the line follows, nothing is cached.
//     mode  "taut"    straight + a slight catenary (sag o.sagTaut)
//           "slack"   a sagging curve (sag o.sag), swaying a little (o.sway)
//           "tighten" slack -> taut, o.tight 0..1 (0 = the slack curve, 1 = exactly "taut"; a tremor shows between)
//           "loops"   the line comes in to a limb or the stump and winds o.turns times round it (o.around, o.wind, o.tight); returns { back, front }
//           "creep"   pts = the whole path it will travel (e.g. over the genkan to the sandal); the free end inches along it at o.speed with a
//                     wiggle; at the end o.hook 0..1 curls the tip into a hook (the sandal strap). Hand over to "tighten" (o.sag 0 = flat on the
//                     floor, o.tight 0 -> 1) to drag
//           "pluck"   taut + a vibration at o.pluckAt (same as any mode with o.pluckAt)
//           "snap"    taut until o.snapAt, then the two cut ends whip back and fall (o.snapU where, 0.5); o.floor clamps the fall (screen y)
//     t     seconds (the shot's clock); every effect is a function of t, nothing is stored (deterministic: hashes only).
//   o (all optional; px unless said)
//     k 3          width of the body (1.5..5; the halo is k + 1.5, never over 5; the core is always 1 px). Frame 0 (F-FRAME0, wide): k 5 (at least 5 px wide); ankle close k 5.
//     hh 0         px per HEAD of the figure the thread belongs to (the child's k): 0 = unknown. hh >= 150 = a close view (shots 2, 6): twist ticks + shade edge (line and loops) and
//                  turns default 4 (4 snug ankle loops). The glint is 0.3 hh long (9 px when hh is 0).
//     threat 0.5   0 grey-silver, 1 cool bright silver-white with a pale rim (use 1 on dark violet-black frames)
//     seed 1       (spare);  glints 1 (0 = none; more = staggered through the 1.2 s);  glintLen (px; default 0.3 hh, 9 without hh);  glintAt 0.15 (s of the first launch, must be < 0.6)
//                  the glint travels from pts[0] (the falls end) to the last point in 0.9 s, once every 1.2 s, so every view shows it within 0.6 s of frame 0
//     sag          slack sag in px at mid (default 0.14 x the chord, max 90);  sagTaut  taut sag (0.012 x chord, max 6)
//     sway 1       slack sway (0 = still)
//     tight 1      loops: 0 slack .. 1 taut (the loops grip: radius shrinks 10 %, the line straightens)
//     pluckAt      seconds (or an array of seconds: each one plucks, the latest at or before t rings): the whole line vibrates, 10 Hz (3 frames a cycle at 30 fps), decaying in pluckDur 0.3 s, amp (default 0.03 x chord, 2..7 px);
//                  while it rings the line is drawn twice (the two extremes) so a still shows it
//     snapAt snapU floor    (see snap)
//     around       loops: a limb segment { a: [x, y], b: [x, y], r } (ankleOf / segmentOf return exactly this) or a cylinder (the stump)
//                  { c: [x, y] centre of the TOP ellipse, rx, ry, h } (stumpLoops builds it)
//     turns 3 (4 when hh >= 150)  1..6;  wind 1  0..1 how far the winding has got (a 10 f turn: wind = clamp((t - t0) / (turns x 0.333), 0, 1));  span [0.05, 0.95]
//                  (the part of a..b / the cylinder's height the loops cover);  elev  the loop ellipse flatness (limb 0.3, cylinder ry / rx)
//     speed 30  len0 12  t0 0  wig 3.5  hook 0  (creep: px a second, px visible at t0, start s, wiggle amplitude px, hook 0..1)
//   threadPath(pts, mode, t, o) -> { path: [[x, y]...], tip: [x, y], len } the centre line (for a sandal or a hand that has to meet the tip).
//
//   Loops layer order: back (arcs behind the limb) -> the limb -> front (arcs over it + the standing line: it goes into back while the winding
//   head is round the far side, so the line never cuts through the leg). Loops are drawn from the limb's own points: never a hand-set spot.
//
//   ankleOf(person, pose, side, at, o) -> { a, b, r, ankle, knee, toe, heel, k }  loop segment on the shin just above the ankle, taken from the stock
//     figure's OWN solved leg points at the same `at` you hand drawStock: { x, y, k, yaw, on }. person = makeStock(), pose = play()'s pose (or any),
//     side "L" | "R" (the person's leg, as the leg log names it) | "low" | "high" (the leg whose ankle is lower / higher on screen: for a girl lying on
//     her side "low" is the one on the floor). o = { frac: [0.04, 0.30] (the loop band as a share of the shin up from the ankle), r (px override) }.
//   segmentOf(limbs, name, o) -> { a, b, r }  limbs = limbsOf(person, pose, at); name "legL" | "legR" | "shinL" | "shinR" (knee-ankle) | "thighL" |
//     "forearmL" | "forearmR" (elbow-wrist) | "armL" ... ; o.frac as above (default whole segment), o.r (px).
//   limbsOf(person, pose, at) -> { legL: { hip, knee, ankle, heel, toe, fore }, legR, armL: { shoulder, elbow, wrist }, armR, k, legW } screen px, no svg drawn.
//   loopHead(from, around, o) -> [x, y] where the line meets the limb when winding starts (end a taut / slack line here: no jump into loops).
//   stumpLoops(c, rx, ry, h, turns = 3) -> { around: { c, rx, ry, h }, turns }  spread into o:  thread(pts, "loops", t, { ...stumpLoops(...), wind }).

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const f1 = (v) => (Math.round(v * 10) / 10).toString();
const hash = (n, s = 1) => { const x = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
const add = (p, q) => [p[0] + q[0], p[1] + q[1]], sub = (p, q) => [p[0] - q[0], p[1] - q[1]], mul = (p, s) => [p[0] * s, p[1] * s];
const mixP = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];

// ---------- the centre line ----------
// Catmull-Rom through pts, resampled evenly (about every 5 px, 10..140 samples)
function spline(pts) {
  if (pts.length < 3) {
    const n = clamp(Math.round(dist(pts[0], pts[1]) / 5), 10, 140);
    return Array.from({ length: n + 1 }, (_, i) => mixP(pts[0], pts[1], i / n));
  }
  const P = [pts[0], ...pts, pts[pts.length - 1]], raw = [];
  for (let i = 1; i < P.length - 2; i++) for (let j = 0; j < 12; j++) {
    const u = j / 12, [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    raw.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (-p0[a] + p2[a]) * u + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * u * u + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * u * u * u)));
  }
  raw.push(pts[pts.length - 1]);
  return resample(raw, clamp(Math.round(arcLen(raw) / 5), 10, 140));
}
const arcLen = (a) => a.reduce((s, p, i) => s + (i ? dist(a[i - 1], p) : 0), 0);
function resample(a, n) {
  const cum = [0]; for (let i = 1; i < a.length; i++) cum.push(cum[i - 1] + dist(a[i - 1], a[i]));
  const L = cum[cum.length - 1], out = []; let j = 1;
  for (let i = 0; i <= n; i++) {
    const s = L * i / n; while (j < a.length - 1 && cum[j] < s) j++;
    const u = (s - cum[j - 1]) / ((cum[j] - cum[j - 1]) || 1); out.push(mixP(a[j - 1], a[j], clamp(u, 0, 1)));
  }
  return out;
}
const normals = (a) => a.map((p, i) => { const q = sub(a[Math.min(a.length - 1, i + 1)], a[Math.max(0, i - 1)]), l = Math.hypot(q[0], q[1]) || 1; return [-q[1] / l, q[0] / l]; });
// the gravity side of the chord: perpendicular with y >= 0 (a vertical line sags to +x)
function gravN(a, b) { const c = sub(b, a), l = Math.hypot(c[0], c[1]) || 1; let n = [-c[1] / l, c[0] / l]; if (n[1] < -1e-6 || (Math.abs(n[1]) < 1e-6 && n[0] < 0)) n = [-n[0], -n[1]]; return n; }
function sagBy(path, sag) {
  if (!sag) return path;
  const n = gravN(path[0], path[path.length - 1]), N = path.length - 1;
  return path.map((p, i) => { const u = i / N, d = sag * (4 * u * (1 - u)) * (1 + 0.18 * (1 - 4 * (u - 0.5) * (u - 0.5)) * 0); return [p[0] + n[0] * d, p[1] + n[1] * d]; });
}

function sags(chord, o) { return { slack: o.sag ?? Math.min(90, 0.14 * chord), taut: o.sagTaut ?? Math.min(6, 0.012 * chord) }; }

// slack / taut / tighten line with its sway, from a base spline
function lineFor(base, mode, t, o) {
  const chord = dist(base[0], base[base.length - 1]), S = sags(chord, o), seed = o.seed ?? 1;
  let tight = mode === "taut" || mode === "pluck" || mode === "snap" ? 1 : mode === "slack" ? 0 : clamp(o.tight ?? (mode === "tighten" ? 0 : 1), 0, 1);
  if (mode === "loops") tight = clamp(o.tight ?? 1, 0, 1);
  const e = sm(tight), slackAmt = 1 - e, sw = (o.sway ?? 1) * slackAmt;
  const sag = lerp(S.slack, S.taut, e) * (1 + 0.07 * sw * Math.sin(2 * Math.PI * 0.55 * t + seed * 2));
  let p = sagBy(base, sag);
  if (sw > 0.001) {   // a slow travelling ripple + a small lateral drift: a limp thread is never frozen
    const N = p.length - 1, ns = normals(p);
    p = p.map((q, i) => { const u = i / N, w = 1.6 * sw * Math.sin(Math.PI * u) * Math.sin(2 * Math.PI * (0.8 * t - 1.7 * u) + seed); return [q[0] + ns[i][0] * w, q[1] + ns[i][1] * w]; });
  }
  if (tight > 0.35 && tight < 0.98) {   // under load: a fine tremor while it comes up
    const N = p.length - 1, ns = normals(p), a = 1.1 * Math.sin(Math.PI * (tight - 0.35) / 0.63);
    p = p.map((q, i) => { const u = i / N, w = a * Math.sin(Math.PI * u) * Math.sin(2 * Math.PI * 9 * t + 5 * u); return [q[0] + ns[i][0] * w, q[1] + ns[i][1] * w]; });
  }
  return p;
}

// the vibration of a plucked line (a koto string): the whole line, decaying. Returns the displaced path and the two extremes' amplitude
// pluckAt: one time or an array of times (L3, 11 Dec 2026): each time plucks; the latest one at or before t rings (a new pluck restarts the ring)
const pluckTime = (at, t) => { if (at == null) return null; if (!Array.isArray(at)) return at; let b = null; for (const a of at) if (a != null && a <= t && (b == null || a > b)) b = a; return b; };
function pluckOn(path, t, o) {
  const pAt = pluckTime(o.pluckAt, t);
  if (pAt == null || t < pAt) return { path, amp: 0 };
  const tau = t - pAt, dur = o.pluckDur ?? 0.3, chord = dist(path[0], path[path.length - 1]);
  if (tau > dur) return { path, amp: 0 };
  const A = (o.amp ?? clamp(0.03 * chord, 2, 7)), env = A * Math.exp(-4.2 * tau / dur) * (1 - sm((tau - 0.8 * dur) / (0.2 * dur))), ph = Math.cos(2 * Math.PI * 10 * tau);
  const N = path.length - 1, ns = normals(path), seedP = o.seed ?? 1;
  const out = path.map((q, i) => { const u = i / N, sh = Math.sin(Math.PI * u) + 0.35 * Math.sin(2 * Math.PI * u) * (hash(1, seedP) < 0.5 ? 1 : -1) * Math.cos(2 * Math.PI * 10 * tau * 2); const w = env * ph * sh; return [q[0] + ns[i][0] * w, q[1] + ns[i][1] * w]; });
  return { path: out, amp: env, ghost: path.map((q, i) => { const u = i / N, w = -env * ph * (Math.sin(Math.PI * u)); return [q[0] + ns[i][0] * w, q[1] + ns[i][1] * w]; }) };
}

// ---------- creep ----------
function creepPath(base, t, o) {
  const L = arcLen(base), t0 = o.t0 ?? 0, tt = Math.max(0, t - t0), sp = o.speed ?? 30, len0 = o.len0 ?? 12;
  const inch = 0.25 * Math.sin(2 * Math.PI * 1.5 * tt) / (2 * Math.PI * 1.5);   // surges: it inches, it does not glide
  const Lv = clamp(len0 + sp * (tt + inch), 0, L), seed = o.seed ?? 1;
  const cut = []; let acc = 0; cut.push(base[0]);
  for (let i = 1; i < base.length; i++) {
    const d = dist(base[i - 1], base[i]);
    if (acc + d >= Lv) { cut.push(mixP(base[i - 1], base[i], (Lv - acc) / (d || 1))); break; }
    acc += d; cut.push(base[i]);
  }
  const path = resample(cut.length < 2 ? [base[0], mixP(base[0], base[1], 0.01)] : cut, clamp(Math.round(Lv / 4), 6, 120)), ns = normals(path), N = path.length - 1;
  const arrive = 1 - sm((Lv - 0.88 * L) / (0.12 * L + 1e-6)), A = (o.wig ?? 3.5) * arrive;
  const out = path.map((q, i) => { const s = (N - i) / N * Lv, env = Math.exp(-s / 38), w = A * env * Math.sin(2 * Math.PI * (s / 40 - 1.1 * t + hash(2, seed))); return [q[0] + ns[i][0] * w, q[1] + ns[i][1] * w]; });
  if ((o.hook ?? 0) > 0 && Lv >= L - 0.5) {   // the tip curls up and over (toward the screen's top: over the strap), radius 4.5 px, up to 230 deg
    const hk = clamp(o.hook, 0, 1), tip = out[out.length - 1], d = sub(tip, out[Math.max(0, out.length - 4)]), l = Math.hypot(d[0], d[1]) || 1, dir = [d[0] / l, d[1] / l];
    let nrm = [-dir[1], dir[0]]; if (nrm[1] > 0) nrm = [-nrm[0], -nrm[1]];
    const r = 4.5, c = add(tip, mul(nrm, r)), a0 = Math.atan2(-nrm[1], -nrm[0]), sgn = (dir[0] * nrm[1] - dir[1] * nrm[0]) > 0 ? -1 : 1;
    for (let j = 1; j <= 8; j++) { const a = a0 + sgn * hk * (230 * Math.PI / 180) * j / 8; out.push([c[0] + r * Math.cos(a) * (1 - 0.3 * j / 8), c[1] + r * Math.sin(a) * (1 - 0.3 * j / 8)]); }
  }
  return out;
}

// ---------- snap ----------
function snapPaths(base, t, o) {
  const tau = t - o.snapAt, U = o.snapU ?? 0.5, N = base.length - 1, ic = clamp(Math.round(U * N), 1, N - 1);
  const A = base.slice(0, ic + 1), B = base.slice(ic).reverse();   // both from their anchor to their cut end
  const seed = o.seed ?? 1, floor = o.floor ?? Infinity;
  const piece = (P, side) => {
    const L = arcLen(P), q = P[0], c0 = sub(P[P.length - 1], q), l0 = Math.hypot(c0[0], c0[1]) || 1;
    const a0 = Math.atan2(c0[1], c0[0]); let d = Math.PI / 2 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    if (Math.abs(Math.abs(d) - Math.PI) < 0.3) d = (hash(side, seed) < 0.5 ? 1 : -1) * Math.PI;
    const ang = a0 + d * sm(tau / 0.75), whip = Math.sin(Math.PI * clamp(tau / 0.4, 0, 1)), ell = lerp(l0, L * 0.96, sm(tau / 0.4)) - L * 0.42 * whip * (1 - sm((tau - 0.4) / 0.4));
    const l = clamp(ell, L * 0.2, L), h = Math.min(L * 0.5, Math.sqrt(3 * l * Math.max(0, L - l) / 8)), bs = hash(7 + side, seed) < 0.5 ? 1 : -1;
    const dir = [Math.cos(ang), Math.sin(ang)], nrm = [-dir[1] * bs, dir[0] * bs], n = P.length - 1, env = 5 * Math.exp(-tau / 0.14);
    return Array.from({ length: n + 1 }, (_, i) => {
      const u = i / n, w = h * 4 * u * (1 - u) + env * u * Math.sin(2 * Math.PI * (10 * tau - 2.2 * u + side));
      const p = [q[0] + dir[0] * l * u + nrm[0] * w, q[1] + dir[1] * l * u + nrm[1] * w]; return [p[0], Math.min(p[1], floor)];
    });
  };
  return [piece(A, 0), piece(B, 1)];
}

// ---------- loops ----------
function helix(o, standFrom, w, t) {
  const around = o.around, turns = clamp(o.turns ?? ((o.hh ?? 0) >= 150 ? 4 : 3), 1, 6), wind = clamp(o.wind ?? 1, 0, 1), tight = clamp(o.tight ?? 1, 0, 1);
  let a, b, r, e;
  if (around.c) { a = around.c; b = [around.c[0], around.c[1] + around.h]; r = around.rx; e = o.elev ?? around.ry / around.rx; }
  else { a = around.a; b = around.b; r = around.r; e = o.elev ?? 0.3; }
  const ax = sub(b, a), L = Math.hypot(ax[0], ax[1]) || 1, u = [ax[0] / L, ax[1] / L], n = [-u[1], u[0]];
  const span = o.span ?? [0.05, 0.95], rr = (r + w * 0.55) * (1.1 - 0.1 * sm(tight)) + (1 - tight) * 0.6 * w;
  // winding starts at the end of the segment farther from the standing line's origin and moves toward the near end
  const startB = dist(a, standFrom) < dist(b, standFrom);   // a is near: start at b
  const s0 = startB ? span[1] : span[0], s1 = startB ? span[0] : span[1];
  const eS = (u[1] < -1e-6 ? -1 : 1) * e;   // the front half of a loop sits toward screen-down
  const tilt = 0.10 * L * 0, phiMax = turns * 2 * Math.PI, phiEnd = phiMax * wind, front = [], back = [];
  const at = (phi) => { const s = lerp(s0, s1, phi / phiMax), th = phi + 0.9, cx = Math.cos(th), sx = Math.sin(th), p = add(add(a, mul(u, L * s + eS * rr * cx)), mul(n, rr * sx + tilt)); return { p, front: cx >= 0 }; };
  const steps = Math.max(2, Math.ceil(phiEnd / (Math.PI / 12)));
  const pts = Array.from({ length: steps + 1 }, (_, i) => at(phiEnd * i / steps));
  let head = pts[pts.length - 1];
  // split into runs of the same side; each run keeps its end points so the two meet at the silhouette
  const runs = []; let cur = { f: pts[0].front, p: [pts[0].p] };
  for (let i = 1; i < pts.length; i++) {
    if (pts[i].front !== cur.f) {
      const m = mixP(pts[i - 1].p, pts[i].p, 0.5); cur.p.push(m); runs.push(cur); cur = { f: pts[i].front, p: [m] };
    }
    cur.p.push(pts[i].p);
  }
  runs.push(cur);
  return { runs, head: head.p, headFront: head.front, rr, mid: mixP(a, b, 0.5), u, n };
}

// ---------- drawing ----------
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), toHex = (v) => "#" + v.map((x) => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, "0")).join("");
const mixC = (c1, c2, u) => toHex(hex(c1).map((x, i) => lerp(x, hex(c2)[i], u)));
function pal(o) {
  const th = clamp(o.threat ?? 0.5, 0, 1), k = clamp(o.k ?? 3, 1.5, 5);
  return { k, body: mixC("#d6dceb", "#f2f7ff", th), halo: mixC("#aab4cc", "#9db8ff", th), haloOp: 0.22 + 0.2 * th, back: mixC("#8e97ae", "#a6b4d6", th) };
}
function pathD(p) {
  if (p.length < 3) return `M${f1(p[0][0])} ${f1(p[0][1])}` + p.slice(1).map((q) => `L${f1(q[0])} ${f1(q[1])}`).join("");
  let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 1; i < p.length - 1; i++) { const m = mixP(p[i], p[i + 1], 0.5); d += `Q${f1(p[i][0])} ${f1(p[i][1])} ${f1(i === p.length - 2 ? p[i + 1][0] : m[0])} ${f1(i === p.length - 2 ? p[i + 1][1] : m[1])}`; }
  return d;
}
const stroke = (p, w, c, op = 1) => `<path d="${pathD(p)}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ""}/>`;
// a thread drawn as halo + body + 1 px core, with the glint travelling along it; hh >= 150 (close views) adds the 2-ply twist ticks and the shade edge
const CLOSE_HH = 150, GLINT_PERIOD = 1.2, GLINT_TRAVEL = 0.9, TICK_COL = "#a9b8d6";
function ink(p, o, t, { back = false, ghost = null, glints = true } = {}) {
  if (!p || p.length < 2) return "";
  const c = pal(o), halo = Math.min(5, c.k + 1.5), hh = o.hh ?? 0, close = hh >= CLOSE_HH;
  let s = "";
  if (ghost) s += stroke(ghost, c.k, c.body, 0.42);
  if (back) return s + stroke(p, c.k * 0.85, c.back) + stroke(p, 1, mixC(c.back, "#ffffff", 0.35), 0.8) + (close ? shadeEdge(p, c, 0.85) : "");
  s += stroke(p, halo, c.halo, c.haloOp) + stroke(p, c.k, c.body) + stroke(p, 1, "#ffffff");
  const cum = [0]; for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + dist(p[i - 1], p[i]));
  const L = cum[cum.length - 1], at = (d) => { let j = 1; while (j < cum.length - 1 && cum[j] < d) j++; return mixP(p[j - 1], p[j], clamp((d - cum[j - 1]) / ((cum[j] - cum[j - 1]) || 1), 0, 1)); };
  if (close) {   // 2-ply twist: a slanted tick across the line every 0.12 hh, then the shade edge (25 % of the width, on the gravity side)
    const step = 0.12 * hh, ns = normals(p), sg = Math.sign(ns[p.length >> 1][0] * gravN(p[0], p[p.length - 1])[0] + ns[p.length >> 1][1] * gravN(p[0], p[p.length - 1])[1]) || 1;
    let tk = ""; for (let d = step * 0.5; d < L - 1; d += step) {
      const m = at(d), i = Math.min(p.length - 2, Math.max(0, cum.findIndex((v) => v >= d) - 1)), tg = sub(p[i + 1], p[i]), tl = Math.hypot(tg[0], tg[1]) || 1, tu = [tg[0] / tl, tg[1] / tl], nn = [-tu[1] * sg, tu[0] * sg], hw = c.k * 0.5, sl = c.k * 0.42;
      tk += `M${f1(m[0] - nn[0] * hw - tu[0] * sl)} ${f1(m[1] - nn[1] * hw - tu[1] * sl)}L${f1(m[0] + nn[0] * hw + tu[0] * sl)} ${f1(m[1] + nn[1] * hw + tu[1] * sl)}`;
    }
    if (tk) s += `<path d="${tk}" fill="none" stroke="${TICK_COL}" stroke-width="1.1" stroke-linecap="round"/>`;
    s += shadeEdge(p, c, 1);
  }
  const n = glints ? (o.glints ?? 1) : 0, gl = Math.min(o.glintLen ?? (hh ? 0.3 * hh : 9), 0.4 * L), t0 = o.glintAt ?? 0.15;
  for (let g = 0; g < n && L > 8; g++) {   // ONE glint every 1.2 s, from the falls end (pts[0]) to the far end, the first launched at glintAt (0.15 s)
    const ph = ((((t - t0 - g * GLINT_PERIOD / n) % GLINT_PERIOD) + GLINT_PERIOD) % GLINT_PERIOD), u = ph / GLINT_TRAVEL;
    if (u >= 1 || (t - t0 - g * GLINT_PERIOD / n) < 0) continue;
    const br = Math.sin(Math.PI * u), s0 = u * L, a = at(Math.max(0, s0 - gl / 2)), b = at(Math.min(L, s0 + gl / 2)), m = at(s0);
    if (br < 0.1) continue;
    s += stroke([a, m, b], Math.min(5, c.k + 0.6), "#ffffff", clamp(br * 1.3, 0, 1));
    if (g === 0) s += `<path d="M${f1(m[0] - 4.5)} ${f1(m[1])}H${f1(m[0] + 4.5)}M${f1(m[0])} ${f1(m[1] - 4.5)}V${f1(m[1] + 4.5)}" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity="${f1(br)}"/>`;
  }
  return s;
}
// the shade edge: 25 % of the body width, along the gravity side of the line
function shadeEdge(p, c, k) {
  const ns = normals(p), gn = gravN(p[0], p[p.length - 1]), mid = ns[p.length >> 1], sg = (mid[0] * gn[0] + mid[1] * gn[1]) >= 0 ? 1 : -1, w = c.k * k, off = w * 0.375;
  return stroke(p.map((q, i) => [q[0] + ns[i][0] * sg * off, q[1] + ns[i][1] * sg * off]), w * 0.25, mixC(c.body, "#5d6a92", 0.62));
}

// ---------- the one function ----------
export function threadPath(pts, mode, t, o = {}) {
  const r = build(pts, mode, t, o); return { path: r.path ?? r.line ?? r.pieces?.[0], tip: r.tip, len: arcLen(r.path ?? r.line ?? r.pieces?.[0]) };
}
function build(pts, mode, t, o) {
  const base = spline(pts);
  if (mode === "creep") { const path = creepPath(base, t, o), pl = pluckOn(path, t, o); return { path: pl.path, ghost: pl.ghost, tip: pl.path[pl.path.length - 1] }; }
  if (mode === "snap" && o.snapAt != null && t >= o.snapAt) { const pieces = snapPaths(lineFor(base, "taut", t, o), t, o); return { pieces, path: pieces[0], tip: pieces[0][pieces[0].length - 1] }; }
  if (mode === "loops" && o.around) {
    const line0 = lineFor(base, "loops", t, o), c = pal(o), standFrom = pts[0];
    const H = helix(o, standFrom, c.k, t), N = line0.length - 1, hd = H.head;
    // the standing line from pts[0] to the winding head: the spline re-aimed at the head (the sag it had is kept)
    const pl = spline([...pts.slice(0, -1), hd]), line = lineFor(pl, "loops", t, o), pp = pluckOn(line, t, o);
    return { loops: H, line: pp.path, ghost: pp.ghost, path: pp.path, tip: hd };
  }
  const line = lineFor(base, mode === "snap" ? "taut" : mode === "pluck" ? "taut" : mode, t, o), pl = pluckOn(line, t, o);
  return { path: pl.path, ghost: pl.ghost, tip: pl.path[pl.path.length - 1] };
}
export function thread(pts, mode, t, o = {}) {
  const r = build(pts, mode, t, o);
  if (r.loops) {
    const back = r.loops.runs.filter((x) => !x.f).map((x) => ink(x.p, o, t, { back: true })).join("");
    const front = r.loops.runs.filter((x) => x.f).map((x) => ink(x.p, o, t, { glints: false })).join("");
    const line = ink(r.line, o, t, { ghost: r.ghost });
    const res = r.loops.headFront ? { back, front: line + front } : { back: line + back, front };
    // the glints of the winding: one on the front arcs
    res.toString = () => res.back + res.front;
    return res;
  }
  if (r.pieces) return r.pieces.map((p, i) => ink(p, { ...o, seed: (o.seed ?? 1) + i * 5 }, t)).join("");
  return ink(r.path, o, t, { ghost: r.ghost });
}

// ---------- limbs from the stock figure's own points ----------
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG", "__CONTACTLOG", "__PROPLOG", "__SURFLOG"];
export function limbsOf(person, pose, at = {}) {
  const keep = LOGS.map((n) => globalThis[n]); LOGS.forEach((n) => { globalThis[n] = []; });
  try {
    const k = at.k ?? 100, at2 = { ...at, k }, p = person.def.pose ? person.def.pose(pose, at2) : pose;
    person.fig.solve(p, at2);
    const own = person.fig.owner ?? person.owner, res = { k, legW: person.fig.P.legW ?? 0.32, armW: person.fig.P.armW ?? 0.26 };
    for (const e of globalThis.__LEGLOG) { const S = e.owner.endsWith(".L") ? "L" : e.owner.endsWith(".R") ? "R" : null; if (S && e.owner.startsWith(own)) res["leg" + S] = { hip: e.hip, knee: e.knee, ankle: e.ankle, heel: e.heel, toe: e.toe, fore: e.fore }; }
    for (const e of globalThis.__ARMLOG) { const S = e.owner.endsWith(".L") ? "L" : e.owner.endsWith(".R") ? "R" : null; if (S && e.owner.startsWith(own)) res["arm" + S] = { shoulder: e.shoulder, elbow: e.elbow, wrist: e.wrist }; }
    return res;
  } finally { LOGS.forEach((n, i) => { globalThis[n] = keep[i]; }); }
}
export function segmentOf(limbs, name, o = {}) {
  const m = /^(leg|shin|thigh|arm|forearm|upper)([LR])$/.exec(name); if (!m) throw new Error("segmentOf: unknown limb " + name);
  const [, part, S] = m, L = limbs[(part === "arm" || part === "forearm" || part === "upper" ? "arm" : "leg") + S];
  if (!L) throw new Error("segmentOf: no points for " + name);
  const [p, q, w] = part === "leg" || part === "shin" ? [L.knee, L.ankle, 0.27 * limbs.legW * limbs.k] : part === "thigh" ? [L.hip, L.knee, 0.45 * limbs.legW * limbs.k]
    : part === "forearm" ? [L.elbow, L.wrist, 0.26 * limbs.armW * limbs.k] : [L.shoulder, L.elbow, 0.3 * limbs.armW * limbs.k];
  const [f0, f1_] = o.frac ?? [0, 1];
  return { a: mixP(p, q, f0), b: mixP(p, q, f1_), r: o.r ?? w };
}
export function ankleOf(person, pose, side, at = {}, o = {}) {
  const limbs = limbsOf(person, pose, at);
  let S = side;
  if (side === "low" || side === "high") { const yL = limbs.legL?.ankle[1] ?? -1e9, yR = limbs.legR?.ankle[1] ?? -1e9; S = (side === "low") === (yL > yR) ? "L" : "R"; }
  const L = limbs["leg" + S], [f0, f1_] = o.frac ?? [0.04, 0.30];
  // up the shin from the ankle: a = the ankle side (frac f0), b = further up (frac f1); fractions of the knee-ankle length
  const seg = { a: mixP(L.ankle, L.knee, f0), b: mixP(L.ankle, L.knee, f1_), r: o.r ?? 0.27 * limbs.legW * limbs.k };
  return { ...seg, ankle: L.ankle, knee: L.knee, toe: L.toe, heel: L.heel, fore: L.fore, side: S, k: limbs.k };
}
// the point where the standing line meets the limb / stump when the winding starts (wind 0): end a taut or slack line here so loops follow without a jump
//   loopHead(from, around, o) -> [x, y]; around as in thread (limb segment or cylinder), o.turns / o.span as in thread, from = pts[0].
export function loopHead(from, around, o = {}) { return helix({ ...o, around, wind: 0 }, from, pal(o).k, 0).head; }
export function stumpLoops(c, rx, ry, h, turns = 3) { return { around: { c, rx, ry, h }, turns }; }
