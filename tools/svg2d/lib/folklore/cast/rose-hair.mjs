// The Unquiet Grave: ROSE'S HAIR. Heavy, wet, brown-red; big hand-cut locks rooted along a parting on a real skull (turns with the head at any yaw), white roots, clods and leaves woven in. R1, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { hair } from "./folklore/cast/rose-hair.mjs";   UG.mood() first, UG.resetIds() once per frame.
//   roseHead(o) CALLS THIS ITSELF (o.hair = { mode, len, ... }): ONE of you draws the hair, never both. The body (R2) calls it only for a head it does not draw, (the body itself needs no hair).
//   const h = hair(mode, { x, y, k, yaw, roll, pitch, t, seed, stage, len, past, ... }) -> { back, cap, front, strand, rim, at }    x, y = head centre, k = px per hh, same numbers as the head
//     order: back, body, neck, cap (the dark hair of the skull), face, front, strand, rim (roseHead does this). back = behind the head, neck and body; front = over the face edge, shoulders and chest. at.locks = [{ q, tip: [x, y], mid: [x, y] }] , at.over = the point where the strand lies on the cheek
//   mode  "hang"      falls by gravity on screen from the skull at any roll (stage 2, 3 standing, sitting in bed, bent, 24C: with a big roll it falls over the face by itself). len = hh below the ears (default 1.1 / 3.6 / 3.6)
//         "curtains"  LOW (18A): two heavy curtains left and right of the face, open in the middle. open 0..1.4 = how far apart (1)
//         "lie"       on the grass, seen from the side (SIDE, TWO, SINK, CUT 5): streams back along the ground. fan = [a, b, c] screen angles in deg (0 right, 90 down, 270 up) for the far curtain, the back of the head, the near curtain
//         "sun"       TOP, UNDER, CUT 15: spread all round the head. "pillow" the same, shorter and softer, for BEDTOP
//         "none"      only the hair on the skull
//   options  len, wind (hh, + right), sway (1), strand 0..1 (a lock slides over the cheek hole), deco 0 | 1 (roots, clods, leaves), rim 1 | { a, side: -1 | 1, col } (cold light edge), simple 1 (small k: fewer strokes; automatic under k 230)
//            a lock lies in front or behind by its place on the skull: from behind (|yaw| > 100) the back of the hair is in `front`
//   past: (t) => ({ x, y, yaw, roll }) = the head at an earlier time: tails lag 2-9 f behind it and settle. Leave out = a slow sway only (0 in the earth: sway: 0)
// ===================================================================
import * as UG from "../../legend-ug-look.mjs";
import { smooth, brush, rootPath, ss } from "./rose-clay.mjs";
const { M, E, lerp, clamp, hash, mix } = UG;
const R1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180, J = (s) => hash(s) * 2 - 1;
export const SKULL = { ax: .415, ay: .485, az: .455, z0: -.085 };
// head frame (X her left, y down, Z front) -> screen
export function projector(o) {
  const k = o.k, a = (o.yaw ?? 0) * D2R, cy = Math.cos(a), sy = Math.sin(a), p = (o.pitch ?? 0) * D2R, cp = Math.cos(p), sp = Math.sin(p), r = (o.roll ?? 0) * D2R, cr = Math.cos(r), sr = Math.sin(r);
  return ([X, y, Z]) => { const x = X * cy + Z * sy, z = Z * cy - X * sy, yy = y * cp + z * sp, zz = z * cp - y * sp; return [o.x + (x * cr - yy * sr) * k, o.y + (x * sr + yy * cr) * k, zz]; };
}
const surf = (th, y, up = 0) => { const f = y < 0 ? Math.sqrt(Math.max(.02, 1 - (y / SKULL.ay) ** 2)) : 1 - .05 * Math.min(1, y / .3), a = th * D2R; return [(SKULL.ax + up) * f * Math.sin(a), y, (SKULL.az + up) * f * Math.cos(a) + SKULL.z0]; };
const partY = (Z) => -SKULL.ay * Math.sqrt(Math.max(.05, 1 - ((Z - SKULL.z0) / SKULL.az) ** 2)) * 1.0;
//  one side, front to back: root Z on the parting, th at y -.33 / -.16 / .06, width, length factor, layer (0 under, 1 over)
const LOCKS = [   // th = front view, tn = the same lock when its side is turned to us (key-I1: the hairline runs from the parting back over the temple to the ear)
  { z: .13, th: [34, 57, 68], tn: [58, 90, 99], w: .14, l: 1, over: 1, q: 1 },
  { z: .1, th: [52, 78, 92], tn: [76, 105, 114], w: .165, l: 1.06, over: 1, q: .84 },
  { z: .04, th: [78, 101, 114], tn: [94, 123, 133], w: .175, l: .95, over: 1, q: .64 },
  { z: -.05, th: [107, 126, 140], tn: [112, 137, 146], w: .175, l: 1.04, over: 1, q: .44 },
  { z: -.17, th: [134, 148, 156], tn: [136, 152, 159], w: .165, l: .97, over: 1, q: .26 },
  { z: -.27, th: [160, 168, 173], tn: [160, 168, 173], w: .16, l: 1.05, over: 1, q: .08 },
  { z: .06, th: [62, 84, 92], tn: [84, 108, 116], w: .22, l: .86, over: 0, q: .9 },
  { z: -.05, th: [100, 122, 130], tn: [106, 130, 138], w: .25, l: .9, over: 0, q: .54 },
  { z: -.2, th: [142, 156, 162], tn: [142, 156, 162], w: .24, l: .88, over: 0, q: .18 },
  // loose wet tendrils on top (layer 2): thin, wavier
  { z: .11, th: [40, 60, 74], tn: [62, 92, 104], w: .05, l: .8, over: 2, q: .96 },
  { z: .08, th: [60, 84, 98], tn: [82, 108, 118], w: .055, l: 1.12, over: 2, q: .76 },
  { z: 0, th: [92, 112, 120], tn: [102, 126, 132], w: .045, l: .74, over: 2, q: .56 },
  { z: -.1, th: [120, 134, 144], tn: [122, 142, 150], w: .055, l: 1.1, over: 2, q: .36 },
  { z: -.23, th: [146, 158, 166], tn: [146, 160, 166], w: .05, l: .84, over: 2, q: .13 },
];
const FAN = { sun: [172, 270, 368], pillow: [150, 270, 390], lie: [-18, 24, 128] };
const angOf = (fan, q) => q < 0 ? lerp(fan[1], fan[0], -q) : lerp(fan[1], fan[2], q);

function wide(p, ws) { const N = p.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.3, ws[i]) / 2; A.push([p[i][0] - dy / l * w, p[i][1] + dx / l * w]); B.push([p[i][0] + dy / l * w, p[i][1] - dx / l * w]); } return [A, B]; }
const off = (p, ws, u) => { const [A, B] = wide(p, ws); return p.map((_, i) => [lerp(A[i][0], B[i][0], u), lerp(A[i][1], B[i][1], u)]); };
function lockSvg(p, ws, c, k, lwv, seed, simple, dimF = 0) {   // one hand-cut lock: shape, shadow side, slits, light strokes
  const [A, B] = wide(p, ws), N = p.length, d = smooth(A, false) + smooth(B.slice().reverse(), false).replace("M", "L") + "Z"; let s = `<path d="${d}" fill="${c.base}" stroke="${E.ink}" stroke-width="${R1(lwv)}" stroke-linejoin="round"/>`;
  const sd = hash(seed) > .5 ? 1 : 0, W = (f, a = 0, b = N) => ws.slice(a, b).map((v, i, r) => v * f * Math.sin(Math.PI * (.08 + .84 * i / Math.max(1, r.length - 1))));
  const tiny = k < 130, few = (q, z, col, op) => { const n = q.length, ix = q.map((_, i) => i).filter((i) => n < 6 || i < 4 || i === n - 1 || (i % 2 === 0 && i < n - 2)); return brush(ix.map((i) => q[i]), ix.map((i) => z[i]), col, op); };
  s += few(off(p, ws, sd ? .8 : .2).slice(1), W(.36, 1), c.dark);
  if (tiny) return s;
  if (simple) { if (hash(seed + 3) > .55) s += few(off(p, ws, sd ? .3 : .7).slice(1, -2), W(.1, 1, N - 2), c.light, .8); return s; }
  const a = 1 + Math.floor(hash(seed + 1) * 2), b = N - 1;
  if (hash(seed + 11) > .35) s += few(off(p, ws, lerp(.42, .58, hash(seed + 2))).slice(a + 1, b), W(.07, a + 1, b).map((v) => v + k * .0035), E.ink, .85);
  s += few(off(p, ws, sd ? .2 : .8).slice(a, b - 1), W(.06, a, b - 1).map((v) => v + k * .002), c.light, .85);
  if (hash(seed + 5) > .8) s += few(off(p, ws, sd ? .36 : .64).slice(Math.min(a + 2, N - 5), b - 2), W(.04, Math.min(a + 2, N - 5), b - 2).map((v) => v + k * .002), c.light, .8);
  return s;
}
export function clod([x, y], r, seed = 1, k = 300) {
  const P = (q, dx = 0, dy = 0) => smooth(Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283, z = q * (1 + J(seed + i * 2.9) * .24); return [x + dx + Math.cos(a) * z, y + dy + Math.sin(a) * z * 1.15]; }));
  return `<path d="${P(r)}" fill="${M.dirtD}" stroke="${E.ink}" stroke-width="${R1(Math.max(1.6, k * .011))}"/><path d="${P(r * .72, -r * .14, -r * .16)}" fill="${mix(M.dirt, M.clayS, .18)}"/><path d="${P(r * .26, r * .3, r * .25)}" fill="${mix(M.dirt, M.clayS, .3)}"/>`;
}
export function leaf([x, y], len, ang, k = 300, dark = 0) {
  const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), T = (a, b) => [x + (a * c - b * s) * len, y + (a * s + b * c) * len], d = smooth([[0, 0], [.3, -.17], [.65, -.15], [1, .02], [.65, .15], [.3, .13]].map((p) => T(...p)), true, .8);
  return `<path d="${d}" fill="${dark ? E.leafD : E.leaf}" stroke="${E.ink}" stroke-width="${R1(Math.max(1.6, k * .012))}" stroke-linejoin="round"/>` + `<path d="${smooth([[.1, .04], [.35, .1], [.65, .11], [.92, .03], [.5, .01]].map((p) => T(...p)), true, .8)}" fill="${E.leafD}"/>` + brush([T(-.12, .02), T(.4, -.01), T(.85, .01)], [.03, .025, .01].map((v) => v * len), E.ink);
}

export function hair(mode = "hang", o = {}) {
  const k = o.k ?? 300, t = o.t ?? 0, seed = o.seed ?? 1, stage = o.stage ?? 2, yaw = ((((o.yaw ?? 0) + 540) % 360) + 360) % 360 - 180, simple = o.simple ?? (k < 230 ? 1 : 0), roll = o.roll ?? 0;
  const len = o.len ?? (mode === "hang" || mode === "curtains" ? [1.1, 1.1, 3.6, 3.6][stage] : mode === "pillow" ? .8 : 1.0), P = projector({ ...o, k, yaw }), sway = o.sway ?? 1, lwv = clamp(k * .018, 2, 8), lie = mode === "lie" || mode === "sun" || mode === "pillow";
  const fan = o.fan ?? (mode === "lie" && yaw > 0 ? [52, 162, 220] : FAN[mode]), sideS = Math.sin(yaw * D2R), out = [], locks = [];
  const pastAt = (lag) => { if (!o.past) return null; const h = o.past(t - lag); return h ? { x: (h.x ?? o.x) - o.x, y: (h.y ?? o.y) - o.y, yaw: h.yaw ?? yaw, roll: h.roll ?? roll } : null; };
  const down = [-Math.sin(roll * D2R), Math.cos(roll * D2R)];   // the head's own "down" on screen
  for (const sd of [1, -1]) LOCKS.forEach((L, i) => {
    const thin = L.over === 2; if (thin && (k < 130 || mode === "none" || (simple || stage === 1) && i % 2)) return;
    const id = i * 2 + (sd > 0 ? 0 : 1), sN = seed * 13 + id * 7.3, far = clamp(sideS * sd, 0, 1), near = clamp(-sideS * sd, 0, 1) ** 1.6, fwd = L.q > .6 ? 34 * far * ((L.q - .6) / .4) : 0, g0 = sd > 0 ? (o.gapL ?? 0) * clamp((L.q - .5) * 3) : 0, gone = g0 * (8 + 26 * near), push = g0 * (1 - near) * .15, lay = lie ? near * (L.q > .95 ? 2 : 9) : 0;   // the far curtain shows in front of the far cheek
    const ths = L.th.map((v, j) => sd * (lerp(v, L.tn[j], near) + J(sN + j) * (thin ? 9 : 4) - fwd * [.5, .8, 1][j] + gone * [.35, .8, 1][j] + lay * j)), Zr = L.z + .02 * J(sN + 4);
    const root = [sd * .012, partY(Zr) + (L.over ? .012 : .03), Zr], up = thin ? .062 : L.over ? .035 : .015, r0 = P(root), sk = [surf(ths[0] * .86, -.415, up * .5), surf(ths[0] * .5 + ths[1] * .5, -.27, up + push * .5), surf(ths[1] * .75 + ths[2] * .25, -.09, up + .01 + push), surf(ths[2], .1, up + push)], pr = sk.map(P), zM = pr[2][2] * .6 + pr[1][2] * .4;
    let p = [r0, ...pr].map((q) => [q[0], q[1]]), W = [L.over === 1 ? .3 : .05, .7, .95, 1.05, .98], face1 = clamp(Math.abs(zM + .08) / .3), w = L.w * k * (1 + .14 * J(sN + 6) + g0 * .15) * lerp(.72, 1, face1);
    const inFront = zM > -.02;
    if (mode !== "none") {
      const n = lie ? 5 : clamp(Math.round(len * (simple ? 1.4 : 2.4)) + 2, 4, simple ? 6 : 9), l = len * L.l * (1 + .1 * J(sN + 8)) * k, e = p[4], q0 = [e[0] - p[3][0], e[1] - p[3][1]], ql = Math.hypot(...q0) || 1; let d = [q0[0] / ql, q0[1] / ql], c = e; const ph = i * .55 + sd * .9 + J(sN) * .8;
      let tgt = lie ? (angOf(fan, L.q * sd) + J(sN + 9) * 9) * D2R : 0; const ta = Math.atan2(d[1], d[0]); if (lie) { while (tgt - ta > Math.PI) tgt -= 2 * Math.PI; while (tgt - ta < -Math.PI) tgt += 2 * Math.PI; }
      if ((mode === "sun" || mode === "pillow") && !inFront) { const sx = Math.abs(sideS), cx = o.x + SKULL.z0 * sideS * k * Math.cos(roll * D2R); p = [.2, .42, .64, .84, 1].map((f, j) => { const a = tgt + .16 * Math.sin(ph + j), R = f * (Math.abs(Math.sin(a - roll * D2R)) * SKULL.ay + (1 - Math.abs(Math.sin(a - roll * D2R))) * lerp(SKULL.ax, SKULL.az, sx)) * k; return [cx + Math.cos(a) * R, o.y + Math.sin(a) * R]; }); W = [.5, .7, .9, 1.05, 1.1]; c = p[4]; w = L.w * k * 1.15; }
      for (let j = 1; j <= n; j++) {
        const u = j / n, sl = l / n;
        if (lie) { const a = lerp((mode === "sun" || mode === "pillow") && !inFront ? tgt : ta, tgt, Math.min(1, u * 1.7 + .12)) + Math.sin(ph + u * 4.6) * .5 * (mode === "pillow" ? 1.25 : 1) + sway * .02 * Math.sin(t * .9 + ph) + ((mode === "sun" || mode === "pillow") && !inFront ? sd * (Math.cos(yaw * D2R) < 0 ? -1 : 1) * (mode === "pillow" ? 1.5 : .8) * u * u : 0); c = [c[0] + Math.cos(a) * sl, c[1] + Math.sin(a) * sl]; }
        else {
          const g = ss(0, .3 + .25 / Math.max(1, len), u), dx = lerp(lerp(d[0], down[0], .6), 0, g), dy = lerp(lerp(d[1], down[1], .6), 1, g);
          c = [c[0] + dx * sl + Math.sin(ph + u * Math.min(3.9 * len * L.l, n * 1.35)) * (thin ? .1 : .062) * k * (.6 + .4 * u), c[1] + dy * sl];
          if (mode === "curtains") { const op = o.open ?? 1; c[0] += sd * (L.q > .5 ? .05 : -.02) * op * k * Math.sin(Math.PI * Math.min(1, u * 1.3)); }
        }
        let z = [c[0], c[1]];
        if (!lie) { z[0] += sway * k * .035 * u * u * Math.sin(t * 1.05 + ph * .3 - u * 1.4) + (o.wind ?? 0) * k * u * u; const pa = pastAt(.05 + .25 * u); if (pa) { const g = Math.min(1, u * 1.15), dy2 = (((pa.yaw - yaw) % 360) + 540) % 360 - 180; z[0] += pa.x * g + Math.sin(clamp(dy2, -60, 60) * D2R) * Math.cos((ths[2] + yaw) * D2R) * .42 * k * g; z[1] += pa.y * g * .5; } }
        p.push(z); W.push(lerp(1, thin ? .55 : L.over ? .5 : .7, u) * (1 - u ** 4) + .02 + (j < n ? .14 * J(sN + j * 3) : 0));
      }
    } else { p.push([p[4][0] + down[0] * k * .12, p[4][1] + down[1] * k * .12]); W.push(.1); }
    // the strand: her LEFT front lock is drawn once more, thinner, and slides over the cheek
    const dk = clamp(-zM * 1.1 + (L.over ? 0 : .55), 0, .8), c = { base: mix(M.rhair, M.rhairD, dk), dark: mix(M.rhairD, E.ink, .12 + dk * .45), light: mix(M.rhairL, M.rhairD, dk * .9) };
    out.push({ z: zM + (thin ? .22 : L.over ? .16 : -.12) - Math.abs(L.q - .5) * .001, front: inFront, svg: thin ? thinSvg(p, W.map((v) => v * w), c, lwv * .75, sN) : lockSvg(p, W.map((v) => v * w), c, k, lwv * lerp(.55, 1, face1), sN, simple || !L.over || face1 < .4) + (o.simpleTips || simple || lie && hash(sN + 2) < .3 || mode === "none" ? "" : wisp(p, W, w, c, k, lwv, sN)) });
    locks.push({ i, sd, q: L.q * sd, p, z: zM, front: inFront, mid: p[5] ?? p[4], tip: p[p.length - 1], w });
  });
  out.sort((a, b) => a.z - b.z);
  // ---- woven in: roots, clods, leaves: they belong to a lock and turn with it
  const deco = o.deco ?? 1, DE = deco <= 0 ? [] : [[0, 1, 5, "root", .34], [1, -1, 3, "root", .42], [2, 1, 4, "clod", .05], [1, -1, 5, "clod", .042], [2, -1, 2, "leaf", 205], [0, 1, 7, "clod", .04], [3, 1, 3, "leaf", -28], [4, -1, 4, "root", .4], [5, 1, 5, "root", .36], [1, 1, 6, "root", .3], [1, -1, 2, "clod", .036], [0, -1, 7, "leaf", 118]].slice(0, k < 130 ? 3 : simple ? 7 : 12);
  let dF = "", dB = "";
  DE.forEach(([i, sd, j, what, v], n) => {
    const L = locks.find((q) => q.i === i && q.sd === sd); if (!L) return; const a = L.p[Math.min(j, L.p.length - 2)], b = L.p[Math.min(j + 1, L.p.length - 1)], ang = Math.atan2(b[1] - a[1], b[0] - a[0]); let s = "";
    if (what === "clod") s = clod([a[0] + J(n) * L.w * .2, a[1]], v * k, n * 7 + 2, k);
    else if (what === "leaf") s = leaf(a, .17 * k, v + roll * .5, k, n % 2);
    else { const l = v * k, sw = Math.sin(t * .9 + n) * .04 * sway, f = (u, c) => [a[0] + Math.cos(ang + c + sw) * l * u, a[1] + Math.sin(ang + c + sw) * l * u], g = n % 2 ? 1 : -1; s = rootPath([a, f(.28, .5 * g), f(.55, .22 * g), f(.8, .42 * g), f(1.05, .25 * g)], { k, w: .012, seed: n * 5 + 1, branch: 2 }); }
    if (L.front) dF += s; else if (L.z > -.25 || lie) dB += s;
  });
  let back = out.filter((q) => !q.front).map((q) => q.svg).join("") + dB, front = out.filter((q) => q.front).map((q) => q.svg).join("");
  // ---- the parting's dark line, new hair at the root
  const pl = [.13, .06, -.03, -.15, -.27].map((Z) => P([0, partY(Z) - .012, Z])); const vis = pl.filter((q) => q[2] > -.2); if (vis.length > 2) front += brush(vis, vis.map((_, i) => k * (i === 0 || i === vis.length - 1 ? .004 : .014)), E.ink);
  front += dF;
  let over = null, strandSvg = "";
  if ((o.strand ?? 0) > 0 && o.strandPts) { const S = o.strandPts, g = S[S.length - 1], T = (lie ? angOf(fan, .95) : 90) * D2R, tl = Math.min(len, .8) * k, w2 = .13 * k, p = S.concat([[g[0] + Math.cos(T) * tl * .3 + .02 * k * Math.sin(t) * sway, g[1] + Math.sin(T) * tl * .3], [g[0] + Math.cos(T) * tl * .7, g[1] + Math.sin(T) * tl * .7]]); strandSvg = lockSvg(p, [.15, .6, .85, 1.02, 1.08, .95, .7, .04].map((v) => v * w2), { base: M.rhair, dark: M.rhairD, light: M.rhairL }, k, lwv, 5, simple); over = S[3]; }   // the head gives the points: they ride on her cheek
  // ---- cold light on the outer edge
  let rim = ""; const rm = o.rim ? (typeof o.rim === "object" ? { a: 1, side: 1, ...o.rim } : { a: +o.rim || 1, side: 1 }) : null;
  if (rm) { const rr = roll * D2R, base = rm.side > 0 ? -90 : -90, N = simple ? 3 : 5; for (let i = 0; i < N; i++) { const a0 = (base + rm.side * (-34 + i * 19 + J(i + 3) * 5)) * D2R, sp = rm.side * (.3 + .1 * hash(i)), p = [0, .33, .66, 1].map((u) => { const a = a0 + sp * u, prof = Math.abs(Math.sin(yaw * D2R)), rx = (SKULL.ax + .075) * (1 - prof) + (SKULL.az + .075) * prof, cx = SKULL.z0 * Math.sin(yaw * D2R), x = cx + Math.cos(a) * (rx + .012 * (i % 2)), y = Math.sin(a) * (SKULL.ay + .035); return [o.x + (x * Math.cos(rr) - y * Math.sin(rr)) * k, o.y + (x * Math.sin(rr) + y * Math.cos(rr)) * k]; }); rim += brush(p, [.003, .02, .017, .002].map((v) => v * k), rm.col ?? E.moonRim, rm.a); }
    const L = locks.filter((q) => q.i < 3 && q.sd * rm.side * Math.cos(yaw * D2R) > 0); for (const q of L.slice(0, 2)) if (!lie && mode !== "none") { const e = q.p.slice(3, -1).map((z) => [z[0] + rm.side * q.w * .46, z[1]]); rim += brush(e, e.map((_, i) => k * (i === 0 || i === e.length - 1 ? .002 : .012)), rm.col ?? E.moonRim, rm.a * .9); } }
  // the skull's own dark hair, behind the face
  const pr2 = yaw * D2R, rx = Math.hypot((SKULL.ax + .02) * Math.cos(pr2), (SKULL.az + .02) * Math.sin(pr2)), cx = SKULL.z0 * Math.sin(pr2), rr = roll * D2R, bot = .3, CP = [[0, -.49], [.38, -.44], [.74, -.3], [.96, -.06], [.9, .12], [.5, bot], [0, bot + .05], [-.5, bot], [-.9, .12], [-.96, -.06], [-.74, -.3], [-.38, -.44]].map(([a, y]) => { const x = (a * Math.sin(pr2) > 0 ? cx + a * lerp(rx, .33, Math.abs(Math.sin(pr2)) ** 2) : cx + a * rx); return [o.x + (x * Math.cos(rr) - y * Math.sin(rr)) * k, o.y + (x * Math.sin(rr) + y * Math.cos(rr)) * k]; });
  const cap = `<path d="${smooth(CP)}" fill="${mix(mix(M.rhairD, E.ink, .35), M.hole, clamp(o.gapL ?? 0))}" stroke="${E.ink}" stroke-width="${R1(lwv)}"/>`;
// spread hair: the dark mass under the locks, so no ground shows between them near the head
  if (mode === "sun" || mode === "pillow") { const R0 = SKULL.ay + len * .42, N = 16, B = Array.from({ length: N }, (_, i) => { const a = (150 + 240 * i / (N - 1)) * D2R, q = R0 * (i % 2 ? 1.1 : .93) * (1 + J(seed + i) * .07); return [o.x + Math.cos(a) * q * k, o.y + Math.sin(a) * q * k]; }); back = `<path d="${smooth(B)}" fill="${mix(M.rhairD, E.ink, .3)}" stroke="${E.ink}" stroke-width="${R1(lwv)}"/>` + back; }
  // the mass behind the neck: what is seen between the locks
  if (!lie && mode !== "none") { const B = [0, 1, 2, 3, 4].map((i) => locks.filter((q) => q.i === 7 || q.i === 8 || q.i === 6).map((q) => q.p[Math.min(4 + i, q.p.length - 1)])), L0 = B.slice(0, 3).map((q) => q.reduce((a, b) => b[0] < a[0] ? b : a)), R0 = B.slice(0, 3).map((q) => q.reduce((a, b) => b[0] > a[0] ? b : a)); if (R0[0][0] - L0[0][0] > .2 * k) back = `<path d="${smooth([...L0, ...R0.slice().reverse()].map((q) => [q[0], q[1]]))}" fill="${mix(M.rhairD, E.ink, .55)}"/>` + back; }
  return { back, cap, front, strand: strandSvg, rim, at: { locks, over } };
}
function thinSvg(p, ws, c, lwv, seed) { const [A, B] = wide(p, ws); return `<path d="${smooth(A, false) + smooth(B.reverse(), false).replace("M", "L")}Z" fill="${hash(seed + 4) > .5 ? mix(c.base, c.light, .35) : mix(c.base, c.dark, .45)}" stroke="${E.ink}" stroke-width="${R1(lwv)}" stroke-linejoin="round"/>` + brush(off(p, ws, .32).filter((_, i) => i > 1 && i % 2 === 0), off(p, ws, .32).filter((_, i) => i > 1 && i % 2 === 0).map((_, i, q) => (i && i < q.length - 1 ? .22 : .05) * ws[3]), c.light, .9); }
function wisp(p, W, w, c, k, lwv, seed) {   // a thinner end that leaves the lock
  const N = p.length, i0 = Math.max(4, Math.floor(N * .5)), g = hash(seed + 7) > .5 ? 1 : -1, q = []; for (let i = i0; i < N; i++) { const u = (i - i0) / (N - 1 - i0), a = p[i - 1], b = p[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; q.push([p[i][0] - dy / l * g * w * (.0 + .95 * u), p[i][1] + dx / l * g * w * (.0 + .95 * u) - u * k * .05]); }
  const ws = q.map((_, i) => (i ? w * .46 * (1 - i / (q.length - .8)) : 0) + 1); const [A, B] = wide(q, ws), d = smooth(A, false) + smooth(B.reverse(), false).replace("M", "L") + "Z";
  return `<path d="${d}" fill="${c.base}" stroke="${E.ink}" stroke-width="${R1(lwv * .8)}" stroke-linejoin="round"/>` + brush(q.slice(0, -1), q.slice(0, -1).map(() => k * .008), c.light, .9);
}
