// The Kuntilanak film: THE HAIR. Nine heavy locks with chevron twist ticks, root-curled ends, wilted frangipani; the girl's plaits and her loose hair. K1, 21 Dec 2026.
// ============================== USAGE ==============================
// On a head (the usual way): kunHead({ ..., hair: { mode, u, grow, ... } }) / girlHead({ ..., hair: { mode: "plaits" | "loose" } }). Modes there:
//   side     over the front shoulder, the neck free (key-I1). swap: true = over the other shoulder
//   back     down her back; from behind (yaw or bodyYaw past 100) it lies OVER the body; split 0..1 parts it at the nape
//   forward  u 0..1 slides over the face, lock after lock (shot 21, sheet figure 2); reach = how far down
//   fall     streams up and out while she drops (u 0..1 = how much air), settles to `back` at 0
//   all: grow 0 hip, .5 knee, 1 floor (or len: hh); lean deg (+ = the hanging hair drifts screen right); flowers 0..5; far: true = no ticks, half the weight
//   upside down = head roll 180: the same `back` hair then falls past the face to the real floor (key-I8)
// Without a head (whole shapes in screen px): kunHair(mode, o) -> { back, under, front } (draw all three; standalone modes put everything in `front`)
//   trail    { x, y (where the hair leaves the body), floorY, dir: -1 | 1, k, grow, w (spread hh), t }   runs down and pools along the floor
//   curtain  { x0, x1 (the gap's edges for the two faces), y0, y1 (top, lowest tips), u 0..1 (strand by strand), n (per side, 5), k, t, side: "both" | "L" | "R" }   shots 25-28
//   sweep    { x, y (root), to: [x, y], u (0 hangs, .5 reaches `to`, 1 hangs again), k, len, t }   one mass: at u .5 its tip is ON `to` (the lamp)
//   flower(x, y, r, rot, seed, wilt 0..1) = one frangipani; lock(pts, w, o) = one lock along any px points
// Sway: always, T 3 s. Lag: give the head `past` (kun-heads.mjs) and roots move first, tips about 8 f later with one small overshoot.
// Weight at k 300: floor-long 47 KB, forward 52 KB, curtain 40 KB, trail 38 KB; far: true about half.
// ===================================================================
import * as KU from "../../legend-kun-look.mjs";
import { curve, brush, ticks } from "./kun-heads.mjs";
import { chain } from "../stock/life.mjs";
const { M, E, lerp, clamp, hash, mix } = KU;
const D2R = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const poly = (d, fill, w = 0, op = 1) => `<path d="${d}" fill="${fill}"${w ? ` stroke="${E.ink}" stroke-width="${R1(w)}" stroke-linejoin="round"` : ""}${op < 1 ? ` opacity="${op}"` : ""}/>`;
const at1 = (a, u) => { const i = clamp(u) * (a.length - 1), j = Math.min(a.length - 2, Math.floor(i)); return lerp(a[j], a[j + 1], i - j); };
const LOCKW = [.5, .8, .97, 1, .97, .92, .82, .66, .45, .22, .05];

function ribbon(pts, w, prof) { const N = pts.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = Math.max(.6, at1(prof, i / (N - 1)) * w / 2); A.push([pts[i][0] - dy / l * h, pts[i][1] + dx / l * h]); B.push([pts[i][0] + dy / l * h, pts[i][1] - dx / l * h]); } return curve(A.concat(B.reverse()), [0, 2 * N - 1]); }
// one lock along px points: dark body with the ink line, the light band inside, its chevrons
export function lock(pts, w, o = {}) {
  const k = o.k ?? 200, N = pts.length, ws = pts.map((_, i) => at1(o.prof ?? LOCKW, i / (N - 1)) * w), lw = Math.max(3, .022 * k);
  let s = poly(ribbon(pts, w, o.prof ?? LOCKW), M.hair, lw);
  const m = Math.max(3, Math.round(N * .93)), cut = pts.slice(0, m), sw = ws.slice(0, m).map((v, i) => Math.max(0, v - lw * 1.1) * (i === 0 ? .6 : i === m - 1 ? .2 : o.plain ? .3 : .8));
  if (o.plain) { const off = cut.map((p, i) => { const q = cut[Math.min(m - 1, i + 1)], r = cut[Math.max(0, i - 1)], dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1, z = ws[i] * .16 * (o.side ?? 1); return [p[0] - dy / l * z, p[1] + dx / l * z]; }); s += brush(off.slice(1), sw.slice(1).map((v, i) => v * Math.sin(Math.PI * (i + .4) / (m - .3))), M.sheen, .9); if (w > .1 * k) s += brush(cut.slice(2).map((p, i) => { const q = cut[Math.min(m - 1, i + 3)], r = cut[i + 1], dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1, z = -ws[i + 2] * .24 * (o.side ?? 1); return [p[0] - dy / l * z, p[1] + dx / l * z]; }), sw.slice(2).map((v, i) => v * .42 * Math.sin(Math.PI * (i + .4) / (m - 1.6))), M.sheen, .8); }
  else { s += brush(cut, sw, M.sheen); if (!o.far) s += ticks(cut, sw, k, Math.max(1.8, .0115 * k), o.step ?? .13); }
  return s;
}
export function flower(x, y, r, rot = 0, seed = 1, wilt = .6) {
  let s = "";
  for (let i = 0; i < 5; i++) {
    const a = (rot + i * 72 + (hash(seed + i) - .5) * 14 * wilt) * D2R, L = r * (1 - wilt * .22 * hash(seed + i * 3.3)), c = Math.cos(a), q = Math.sin(a), T = (u, v) => [x + (c * u - q * v) * L, y + (q * u + c * v) * L];
    const pet = [T(.05, 0), T(.35, -.24), T(.78, -.33), T(1.02, -.08 + .12 * wilt), T(.86, .24), T(.42, .17)];
    s += poly(curve(pet, [0]), M.flower, Math.max(2, r * .09)) + poly(curve([T(.8, -.32), T(1.0, -.08 + .12 * wilt), T(.86, .22), T(.82 - .12 * wilt, .02)], [0, 2]), M.flowerD, 0, .35 + .4 * wilt) + poly(curve([T(.04, 0), T(.3, -.13), T(.56, -.03), T(.3, .1)], [0, 2]), M.flowerC);
  }
  return s;
}

// ---- a hanging lock's centre line: chain() gives the living part (sway, lag), `rest` the drawn S-curve ----
function motion(c) {   // how the head moves: degrees the hanging hair is pushed aside, at any time
  if (!c?.past) return () => 0; const memo = new Map(), k = c.k;
  return (t) => { const q = Math.round(t * 1e4); if (!memo.has(q)) { const a = c.past(t - .05), b = c.past(t); memo.set(q, clamp((b.x - a.x) / .05 / k * -13 + ((b.roll ?? 0) - (a.roll ?? 0)) / .05 * .12, -38, 38)); } return memo.get(q); };
}
function spine(t, root, len, seed, o = {}) {
  const N = o.n ?? 8, L = len / N, dir = o.dir ?? 90, mv = o.mv ?? (() => 0), amp = o.wave ?? 11, curl = o.curl ?? 1, h = hash(seed * 7.1);
  const c = chain(t, { root: () => root, aim: () => dir, bend: (s) => mv(s), len: Array(N).fill(L), wave: { amp: o.sway ?? 3.2, hz: .333, phase: h * 5 + (o.phase ?? 0) }, late: .035, damp: .42 });
  const pts = [[...root]]; let [x, y] = root; const f = .9 + .5 * hash(seed * 3.3), ph = h * 6.28, side = o.curlSide ?? (hash(seed * 5.7) > .5 ? 1 : -1);
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1), free = sm(0, .3, u), a = (c[i].ang + free * amp * Math.sin(ph + i * f) + (o.out ?? 0) * (1 - sm(0, .55, u)) + curl * side * (sm(.72, 1, u) * 78 - sm(.45, .72, u) * 14)) * D2R, l = L * (u > .8 ? .72 : 1);
    x += Math.cos(a) * l; y += Math.sin(a) * l; pts.push([x, y]);
  }
  return pts;
}
const YAWS = [0, 35, 85, 130, 180], keyed = (T, a) => { let i = 0; while (i < 3 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); return T[i].map((v, j) => lerp(v, T[i + 1][j], u)); };
const growLen = (g) => (g <= .5 ? lerp(2.3, 4, g * 2) : lerp(4, 6.4, g * 2 - 1));
const ropes = (list, k) => list.map((l) => lock(l.p, l.w, { k, ...l.o })).join("");

// ---- the locks on a head ----
function headHair(mode, o) {
  const { ctx: c, k, t } = o, seed = o.seed ?? 1, P = c.P, a = c.a, s = c.s, by = Math.abs(o.bodyYaw ?? c.yaw), len = (o.len ?? growLen(o.grow ?? 0)) * k, mv = motion(c), lean = o.lean ?? 0, plain = !!o.plain, far = !!o.far, down = 90 - lean;
  const n = Math.round(clamp(6 + len / k * 1.1, 7, 12)), out = { back: "", under: "", mid: "", front: "" }, up = Math.cos(c.roll * D2R) < -.3, fl = [];
  const mass = (pts, z = -.1) => poly(curve(pts.map((p) => P(p, z))), M.hair, c.lw);
  if (mode === "side") {
    const sw = c.turned || (plain && ((o.bodyYaw ?? c.yaw) < 0) !== (s < 0)) !== !!(plain && o.swap) ? -1 : 1, X = keyed([[.04, .3], [.01, .27], [.02, .2], [.22, .34], [.26, .38]], a), Y = keyed([[.36, .3], [.36, .24], [.34, .26], [.3, .3], [.3, .3]], a);
    out.back += mass(keyedPts([[[-.3, .1], [.28, .12], [.29, .36], [.24, .66], [-.1, .56], [-.3, .3]], [[-.36, .1], [.27, .12], [.27, .36], [.2, .62], [-.04, .56], [-.34, .3]], [[-.45, .1], [.1, .1], [.18, .36], [.12, .6], [-.06, .56], [-.32, .38]], [[-.4, .1], [.3, .1], [.38, .3], [.36, .6], [.24, .6], [-.1, .4]], [[-.38, .1], [.4, .1], [.42, .36], [.4, .62], [.28, .6], [-.1, .42]]], a).map(([x, y]) => [x * sw, y]));
    // drawn from behind the ear round the back of the neck to the front shoulder: soft locks that lie BEHIND neck and collar
    const tuck = (c.turned ? 0 : 1) * sm(0, 16, a) * (1 - sm(75, 108, a)); if (tuck > .02) { const sg = Math.sin(t * 2.09) * .006;
      for (const [q, w0] of [[[[-.16, -.02], [-.22, .16], [-.2, .32], [-.08, .46], [.12, .56], [.3, .62]], .24], [[[-.38, -.14], [-.5, .07], [-.515, .26], [-.4, .43], [-.17, .55], [.1, .63]], .23], [[[-.26, -.05], [-.35, .12], [-.36, .29], [-.24, .44], [-.02, .55], [.2, .62]], .21]]) out.back += lock(q.map(([x, y], i) => P([x * sw * lerp(plain ? .93 : 1, .9, sm(35, 85, a)), y + sg * i], -.1)), w0 * k, { k, plain, far, prof: [.5, .85, 1, .95, .7, .3], step: .11 }); }
    //  [root along the jaw, how far it swings out (hh at mid length, + = away from the neck), drift at the tip, width, length, curl side, late curl]: broad and thin ones, two cross, the tips gather
    const T5 = [[.16, -.2, .16, .19, .76, 1, .9], [.94, .24, -.2, .24, .84, -1, .8], [.74, .11, -.24, .15, .97, 1, .7], [.5, .0, .0, .3, .95, -1, .9], [.0, -.13, .34, .24, .9, 1, .8], [.3, -.05, .24, .13, 1, -1, 1]];
    const L = T5.map(([u, off, end, w, ln, cs, cu], i) => {
      const p = spine(t, P([(lerp(X[0], X[1], u) + (plain ? .07 * tuck : 0)) * sw, lerp(Y[0], Y[1], u)], -.05), len * ln, seed + i * 3, { n, mv, dir: down, wave: 6, sway: 2.2, curl: cu * .8, curlSide: cs, phase: i * .15 });
      p.forEach((q, j) => { const v = j / (p.length - 1), b = Math.sin(Math.PI * Math.min(1, v * 1.12) ** .9) ** (i === 1 ? 1.5 : 1.1); q[0] += (off * b + end * sm(.12, .95, v) + (plain ? .085 : .035) * Math.sin(v * (plain ? 7.5 : 9) + i * (plain ? .5 : 2.3) + 2.2) * sm(.1, .5, v)) * k * s * sw; });
      return { p, w: w * k * (plain ? .95 : 1), o: { plain, far, step: [.13, .145, .1, .155, .13, .09][i], side: i % 2 ? 1 : -1, prof: [.55, .85, 1, 1, 1, .95, .85, .68, .46, .22, .05] } };
    });
    { const A = L[0].p, B = L[1].p, web = (v, w) => poly(ribbon(A.slice(0, Math.round(A.length * .8)).map((q, j) => [lerp(q[0], B[j][0], v), lerp(q[1], B[j][1], v)]), w * k, [.7, 1, 1, 1, .9, .75, .4]), M.hairS); out[by > 110 ? "back" : "under"] += web(.38, .3) + web(.7, .26); }   // dark hair between the locks: the wall never shows through
    out[by > 110 ? "back" : "under"] += ropes(L, k); fl.push([L[4].p, .42, by > 110 ? "back" : "under"], [L[3].p, .74, by > 110 ? "back" : "under"]);
  } else {
    // roots along the cap's low edge, far side (0) round behind to near side (1)
    const cap = c.cap, rootAt = (u) => { const q = [4, 5, 6, 7, 8].map((i) => cap[i]), i = Math.min(3, Math.floor(u * 4)), v = u * 4 - i; return [lerp(q[i][0], q[i + 1][0], v), lerp(q[i][1], q[i + 1][1], v)]; };
    const mid = rootAt(.5), over = by > 100, split = o.split ?? (over && o.bodyYaw !== undefined && a < 100 ? .5 : 0), air = mode === "fall" ? clamp(o.u ?? 0) : 0, U = [.5, .36, .64, .24, .76, .12, .88, .02, .98];
    const list = U.map((u0, i) => {
      const u = s < 0 ? 1 - u0 : u0;
      const r = rootAt(u), wide = clamp((r[0] - mid[0]) / (.45 * k), -1, 1), hid = [lerp(r[0], c.head.x, .14), lerp(r[1], c.head.y, up ? .05 : .2)];
      if (split) hid[0] += Math.sign(wide || (i % 2 ? 1 : -1)) * split * .22 * k * (1 - Math.abs(wide));
      const outA = -wide * (up ? 3 : 9 + 6 * Math.min(1, len / k / 5)) * (1 + split * .6), dir = down + s * 7 * sm(8, 35, a) * (1 - sm(95, 125, a));
      return { u, wide, p: spine(t, hid, len * (.84 + .2 * hash(seed + i * 2.9)), seed + i * 5, { n, mv, dir: air ? lerp(dir, -90 - wide * -46, sm(0, 1, air)) : dir, out: outA * 1.7, wave: 12 + 5 * (o.grow ?? 0), curl: 1, curlSide: wide < 0 ? 1 : -1, phase: i * .2, sway: 3 + air * 5 }), w: (plain ? .19 : .215) * k * (i < 1 ? 1.15 : 1), o: { plain, far, side: i % 2 ? 1 : -1 } };
    });
    // dark locks behind, so no light shows between the others near the head
    const dm = over && !up ? sm(86, 114, a) : 0, dome = dm > 0, lay = over ? (dome ? "mid" : "under") : "back", crown = c.at.crown;
    if (split < .4 && !far) for (const j of [3, 4, 0]) { const l = list[j]; out[over ? "under" : "back"] += poly(ribbon(l.p.slice(0, -1).map((p, m) => [p[0] + (l.wide <= 0 ? 1 : -1) * .1 * k * Math.min(1, m / 2), p[1]]), .3 * k, [.6, 1, 1, .95, .85, .7, .45, .1]), M.hairS); }
    if (dome) for (const l of list) { const q = l.p[0], x = lerp(crown[0], q[0], .72) + l.wide * .05 * k, w2 = Math.abs(l.wide); l.p = [[lerp(crown[0], q[0], .12), lerp(crown[1], q[1], .06 + .03 * w2)], [x, lerp(crown[1], q[1], .34 + .1 * w2)], [lerp(x, q[0], .7) + l.wide * .035 * k, lerp(crown[1], q[1], .72)], ...l.p.slice(1)]; for (let j = 0; j < 3; j++) l.p[j] = [lerp(q[0], l.p[j][0], dm), lerp(q[1] - (3 - j) * .015 * k, l.p[j][1], dm)]; l.o.prof = [.28, .7, .95, 1, 1, .98, .95, .9, .78, .6, .38, .18, .05]; }
    const drape = o.drape ?? (by < 20 && !up ? 1 : 0), fw = mode === "forward" ? clamp(o.u ?? 0) : 0;
    list.forEach((l, i) => { const L = !over && drape && Math.abs(l.wide) > .6 ? "under" : lay; out[L] += lock(l.p, l.w, { k, ...l.o }); });
    fl.push([list[7].p, .3, drape && !over ? "under" : lay], [list[8].p, .55, drape && !over ? "under" : lay], [list[4].p, .72, lay], [list[3].p, .42, lay]);
    if (mode === "forward" && fw > .01) {
      // locks slide from the temples over the face, the outer ones first; they hang from the parting and cover chin and chest
      const peak = c.sk[0], T0 = c.sk[2], T1 = c.sk[16], reach = (o.reach ?? 1) * Math.min(len, 3.2 * k);
      const F = [[-1, .0], [1, .06], [-.72, .16], [.72, .22], [-.42, .34], [.42, .4], [-.1, .5], [.16, .58]].map(([q, d], i) => {
        const v = sm(d * .9, d * .9 + .42, fw), S = q < 0 ? (T1[0] < T0[0] ? T1 : T0) : (T1[0] < T0[0] ? T0 : T1), xEdge = S[0] + Math.sign(q) * .05 * k, x1 = c.head.x + (peak[0] - c.head.x) * .6 + q * .3 * k, r = [lerp(peak[0], S[0], .35 + .3 * Math.abs(q)), lerp(peak[1], S[1], .3 * Math.abs(q)) - .1 * k];
        const mids = [r, [lerp(xEdge, lerp(r[0], x1, .6), v), c.head.y - .05 * k], [lerp(xEdge + Math.sign(q) * .05 * k, x1, v), c.head.y + .3 * k]], tail = spine(t, mids[2], reach * (.55 + .4 * hash(seed + i * 4.1)) * lerp(.35, 1, v), seed + 40 + i * 3, { n: 7, mv, dir: down, wave: 10, curlSide: -Math.sign(q), curl: .8, phase: i * .25 });
        return { v, p: [mids[0], [(mids[0][0] * .45 + mids[1][0] * .55), (mids[0][1] + mids[1][1]) / 2], mids[1], ...tail], w: .185 * k * lerp(.35, 1, v), o: { plain, far, prof: [Math.abs(q) < .2 ? .9 : .35, .8, .95, 1, 1, .95, .85, .7, .5, .25, .05] } };
      });
      out.front += F.filter((l) => l.v > .02).map((l) => lock(l.p, l.w, { k, ...l.o })).join(""); fl.push([F[1].p, .55, "front"]);
    }
  }
  const nf = o.flowers ?? 0; for (const [p, u, L] of fl.slice(0, nf)) { const i = Math.round(u * (p.length - 1)); out[L] += flower(p[i][0], p[i][1], .115 * k * (.85 + .3 * hash(seed + i)), hash(seed + i * 3) * 72, seed + i, .55); }
  return out;
}
const keyedPts = (T, a) => { let i = 0; while (i < 3 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); return T[i].map((p, j) => [lerp(p[0], T[i + 1][j][0], u), lerp(p[1], T[i + 1][j][1], u)]); };

export function kunHair(mode, o = {}) {
  const k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, S = (f) => ({ back: "", under: "", front: f });
  if (mode === "trail") {
    const dir = o.dir ?? -1, N = o.far ? 6 : 9, H = o.floorY - o.y, run = lerp(.7, 2.6, o.grow ?? 1) * k; let s = "";
    for (let j = 0; j < N; j++) {
      const i = [4, 3, 5, 2, 6, 1, 7, 0, 8][j] % N, q = i / (N - 1), x0 = o.x + (q - .5) * (o.w ?? .7) * k, fy = o.floorY + (hash(seed + i * 2.1) - .35) * .22 * k, L = run * (.55 + .6 * hash(seed + i * 3.7)), bow = dir * (.15 + .75 * (dir < 0 ? 1 - q : q)) * k, p = [], sw = (u) => Math.sin(t * 2.09 - u * 3 + i * .5) * .025 * k * u, d2 = i % 4 === 3 ? -dir * .7 : dir;
      for (let m = 0; m <= 5; m++) { const u = m / 5; p.push([x0 + bow * u * u + sw(u), o.y + (H - .13 * k) * Math.sin(u * 1.45) / Math.sin(1.45) + (fy - o.floorY) * u]); }
      const [px, py] = p[5]; for (let m = 1; m <= 6; m++) { const u = m / 6; p.push([px + d2 * L * (u - .1 * Math.sin(u * 3.1)), py + .1 * k * Math.sin(Math.min(1, u * 2) * 1.57) + Math.sin(u * 7 + i * 1.7 + Math.sin(t * .7 + i) * .15) * .13 * k * Math.sin(Math.PI * Math.min(1, u * 1.1)) - (m === 6 ? .16 * k : 0)]); }
      const e = p[11]; p.push([e[0] - d2 * .1 * k, e[1] - .1 * k], [e[0] - d2 * .2 * k, e[1] - .03 * k]);
      s += lock(p, .2 * k, { k, far: o.far, prof: [.8, 1, 1, 1, 1, 1, .95, .85, .7, .55, .38, .22, .05] });
      if ((o.flowers ?? 2) > j && j < 3) s += flower(p[8][0], p[8][1] - .03 * k, .1 * k, i * 31, seed + i, .8);
    }
    return S(s);
  }
  if (mode === "curtain") {
    const n = o.n ?? 5, y0 = o.y0 ?? -60, y1 = o.y1 ?? 1500, u = clamp(o.u ?? 1), x0 = o.x0 ?? 330, x1 = o.x1 ?? 750, w = .27 * k; let s = "", fl = "";
    for (const sd of o.side === "L" ? [-1] : o.side === "R" ? [1] : [-1, 1]) for (let j = 0; j < n; j++) {
      const i = [n - 1, ...Array(n - 1).keys()][j], id = i * 2 + (sd > 0 ? 1 : 0), start = (o.order ? o.order[id] : hash(id * 3.7 + seed) * .7) * (u < 1 ? 1 : 0), g = sm(start * .72, start * .72 + .32, u); if (g < .01) continue;
      const x = (sd < 0 ? x0 : x1) + sd * (.1 + i * .225) * k, L = (y1 - y0) * (.72 + .28 * hash(seed + id * 1.7)) * g;
      s += lock(spine(t, [x, y0], L, seed + id * 5, { n: 12, wave: 11 * g + 3, sway: 2.2, out: 0, curl: 1, curlSide: sd * (i % 2 ? 1 : -1), phase: i * .3 + (sd > 0 ? 1.4 : 0), mv: o.mv }), w * (.82 + .3 * hash(seed + id * 2.3)) * lerp(.55, 1, g), { k, far: o.far, prof: [.8, .9, 1, 1, .98, .92, .85, .74, .6, .42, .22, .05], step: .125 });
      if ((o.flowers ?? 3) > 0 && [1, 4, 7].includes(id) && g > .8) { const p = spine(t, [x, y0], L, seed + id * 5, { n: 12, wave: 11 * g + 3, sway: 2.2, curl: 1, curlSide: sd * (i % 2 ? 1 : -1), phase: i * .3 + (sd > 0 ? 1.4 : 0), mv: o.mv }), q = p[id === 4 ? 5 : id === 7 ? 8 : 4]; fl += flower(q[0], q[1], .15 * k, id * 23, seed + id, .5); }
    }
    return S(s + fl);
  }
  if (mode === "sweep") {
    const u = clamp(o.u ?? 0), go = u < .5 ? sm(0, .5, u) : 1 - sm(.5, 1, u), dx = o.to[0] - o.x, dy = o.to[1] - o.y, D = Math.hypot(dx, dy), aTo = Math.atan2(dy, dx), len = (o.len ?? 3) * k; let s = "";
    const sideA = dx < 0 ? 1 : -1, lagSign = u < .5 ? 1 : -1, bend = Math.sin(Math.PI * clamp(u * 2 % 1)) * .9;
    for (const i of [0, 6, 1, 5, 2, 4, 3]) {
      const q = (i - 3) / 3, N = 9, hang = Math.PI / 2 + q * .1, L = lerp(len * (.85 + .12 * hash(seed + i)), D * (1 - Math.abs(q) * .13), go), a0 = lerp(hang, aTo - 0, go), p = []; let x = o.x + q * .2 * k, y = o.y; p.push([x, y]);
      for (let m = 0; m < N; m++) { const v = m / (N - 1), a = a0 + sideA * lagSign * bend * (v - .35) * .9 + q * .5 * (.5 - v) * go + Math.sin(t * 2.1 + i + v * 3) * .05 + (1 - go) * Math.sin(i * 2.2 + v * 5) * .16; x += Math.cos(a) * L / N; y += Math.sin(a) * L / N; p.push([x, y]); }
      const ex = o.to[0] - x, ey = o.to[1] + q * .1 * k - y, near = go > .8 ? (go - .8) / .2 : 0; p.forEach((r, m) => { const v = (m / N) ** 1.5 * near; r[0] += ex * v; r[1] += ey * v; });   // at u .5 the tips are on the point
      s += lock(p, .24 * k, { k, far: o.far });
    }
    return S(s);
  }
  if (!["side", "back", "forward", "fall"].includes(mode)) throw new Error(`kunHair: no mode "${mode}" (side back forward fall on a head; trail curtain sweep alone)`);
  return headHair(mode, { ...o, k, t, seed });
}
// the girl's hair down (shots 30-33): long and plain, over the front shoulder, the neck free
export const looseHair = (c, o = {}) => headHair(o.style ?? "side", { len: 1.75, plain: true, ...o, ctx: c, k: c.k, t: c.t, seed: c.seed + 20 });
// two short plaits with an orange tie; from the front they lie over the shoulders, in 3/4 and profile behind them
export function plaits(c, o = {}) {
  const { P, k, t, a, s } = c, by = Math.abs(o.bodyYaw ?? c.yaw), over = o.over ?? (by < 18 || by > 110), mv = motion(c), out = { back: "", under: "", front: "" }, tie = mix(M.blo, M.tin, .42);
  const N = keyed([[-.345, .33], [-.39, .3], [-.3, .34], [-.24, .36], [-.3, .33]], a), F = keyed([[.345, .33], [.17, .36], [-.02, .36], [.18, .34], [.3, .33]], a);
  for (const [r, i] of [[F, 1], [N, 0]]) {
    const L = (o.len ?? .66) * k, n = 6, swing = o.swing?.[i] ?? 0, dir = 90 + (o.lean ?? 0) + (i ? -7 + 3 * sm(0, 35, a) : 7) * s, sp = spine(t, P(r, -.12), L, c.seed + 60 + ((i === 1) === (s > 0) ? 9 : 0), { n, mv, dir: dir + swing, wave: 5, sway: 2.6, curl: 0, phase: ((i === 1) === (s > 0) ? 1.3 : 0) });
    let g = "";
    for (let j = 0; j < 4; j++) {   // four pairs of crossing strands
      const u = (j + .5) / 4.2 * n * .82, q = Math.floor(u), f = u - q, A = sp[q], B = sp[q + 1], x = lerp(A[0], B[0], f), y = lerp(A[1], B[1], f), an = Math.atan2(B[1] - A[1], B[0] - A[0]), W = [.088, .094, .088, .075][j] * k, H = .098 * k, T = (m, v) => [x + Math.cos(an) * v * H - Math.sin(an) * m * W, y + Math.sin(an) * v * H + Math.cos(an) * m * W], z = j % 2 ? 1 : -1;
      g += poly(curve([T(-z * .2, -.95), T(-z * .85, -.7), T(-z * 1.05, 0), T(-z * .7, .72), T(z * .1, .95), T(z * .2, 0)]), M.hair, c.lw * .8) + poly(curve([T(z * .1, -1), T(z * .85, -.72), T(z * 1.08, .02), T(z * .72, .78), T(-z * .35, 1.05), T(-z * .3, .15)]), M.hair, c.lw * .8);
      g += brush([T(z * .3, -.55), T(z * .62, -.2), T(z * .5, .35)], [.004 * k, .032 * k, .004 * k], M.sheen) + (j < 3 ? brush([T(-z * .72, -.42), T(-z * .82, 0)], [.004 * k, .018 * k], M.sheen) : "");
    }
    const A = sp[5], B = sp[6], an = Math.atan2(B[1] - A[1], B[0] - A[0]), T = (m, v) => [A[0] + Math.cos(an) * v * k - Math.sin(an) * m * k, A[1] + Math.sin(an) * v * k + Math.cos(an) * m * k], w2 = Math.sin(t * 2.1 + i * 2) * .02;
    const tail = curve([T(-.05, .02), T(-.075, .12), T(-.045 + w2, .22), T(-.005 + w2 * 2, .32), T(.012 + w2, .22), T(.05 + w2 * 2, .27), T(.07, .12), T(.05, .02)], [0, 3, 5, 7]);
    g += poly(tail, M.hair, c.lw * .8) + brush([T(-.02, .06), T(-.03 + w2, .15), T(-.012 + w2, .25)], [0, .02 * k, 0], M.sheen);
    g += poly(curve([T(-.058, -.035), T(.058, -.035), T(.064, .045), T(-.064, .045)], [0, 1, 2, 3]), tie, c.lw * .8);
    out[over && !(a > 18 && i && a < 110) ? "under" : "back"] += g;
  }
  return out;
}
