// CLARA'S NECK (Nobody touches her neck): a long tube between the still body and the loose head; it wrings like cloth. Opus, 24 Dec 2026. Shots use clara.mjs.
// USAGE: const N = neckOf({ x, y, k (REST centre of the head), front, turn, tilt, slip (px or [dx, dy]), wring (default |turn| / 180), dir, baseY (hh below the rest centre) })
//   -> { base, top, head: [x, y] (where the head sits now), s(u) centre line, at(s 0 base .. 1 head, v -1..1), W (twist deg), run(theta0, tw) visible pieces of a line that is wound round the tube }
//   drawNeck(N, { marks 0..1, light, frost, vein }) -> svg     wound(N, { frost, len }) -> { round (hair wound round the neck), fall (its ends on the back) }     N never moves the base.
import * as GB from "../../legend-gb-look.mjs";
import { lightOf, skinTone } from "./clara-head.mjs";
import { M, INK, lerp, clamp, mix, sm, rnd, D2R, add, lp, curve, fill, line, clip, rim, taper, f1, LW, form, wid, poly, specks, wrap } from "./clara-ink.mjs";
const key = (T, a) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < a) i++; const u = sm(0, 1, clamp((a - T[i][0]) / (T[i + 1][0] - T[i][0]))); return [lerp(T[i][1], T[i + 1][1], u * .5 + .5 * clamp((a - T[i][0]) / (T[i + 1][0] - T[i][0]))), lerp(T[i][2], T[i + 1][2], u * .5 + .5 * clamp((a - T[i][0]) / (T[i + 1][0] - T[i][0])))]; };
//            tilt, the neck's end beside / below the rest centre
const BEND = [[0, 0, .34], [30, .12, .32], [62, .22, .25], [80, .1, .34], [95, -.05, .45], [120, -.2, .62]];
export function neckOf(o) {
  const { x, y, k, turn = 0, tilt = 0, dir = 1, front = false } = o, wr = clamp(o.wring ?? Math.abs(turn) / 180), sl = Array.isArray(o.slip) ? o.slip : [o.slip ?? 0, 0], sg = tilt < 0 ? -1 : 1, [bx, by] = key(BEND, Math.abs(tilt)), rise = front ? 0 : .24 * wr * (1 - .5 * sm(60, 95, Math.abs(tilt)));
  const T = tilt * D2R, up = [-Math.sin(T), -Math.cos(T)], baseY = o.baseY ?? (front ? 1.12 : .88), base = [x, y + baseY * k], top = [x + bx * sg * k + sl[0], y + (by - rise) * k + sl[1]], head = add(top, up, .34 * k);
  const h = Math.hypot(top[0] - base[0], top[1] - base[1]), P0 = base, P1 = add(base, [clamp(bx * sg * .4 + sl[0] / k * .3, -.12, .12) * k, -h * .5]), P3 = add(top, up, .05 * k), P2 = add(P3, up, -h * lerp(.3, .46, sm(20, 80, Math.abs(tilt))));
  const B = (u) => { const v = 1 - u; return [0, 1].map((i) => v ** 3 * P0[i] + 3 * v * v * u * P1[i] + 3 * v * u * u * P2[i] + u ** 3 * P3[i]); }, n = 40, C = Array.from({ length: n + 1 }, (_, i) => B(i / n)), NN = C.map((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const F = 8, W = (o.twist ?? (front ? wr * 210 : Math.abs(turn) * 1.8 * (o.wring === undefined ? 1 : wr / Math.max(.01, Math.abs(turn) / 180) || 0))) * dir, tw = (s) => sm(-.1, 1.12, s) * 1.08 - .04, w0 = front ? [.24, .195, .18, .18, .19] : [.27, .205, .188, .186, .19];
  const hw = (s) => { const ph = (((90 - W * tw(s)) % (360 / F)) + 360) % (360 / F) * F / 360; return wid(w0, s) * k * (1 - .1 * wr * Math.sin(Math.PI * clamp(s))) * (1 - .1 * wr + .17 * wr * Math.sin(Math.PI * ph) ** .7); };
  const cen = (s) => { const z = clamp(s) * n, i = Math.min(n - 1, Math.floor(z)); return [lp(C[i], C[i + 1], z - i), lp(NN[i], NN[i + 1], z - i)]; };
  const at = (s, v) => { const [c, q] = cen(s), e = s < 0 ? [0, -s * h] : [0, 0]; return add(add(c, q, v * hw(s)), e); };   // v +1 = screen right when the tube stands up
  const run = (th0, f = (s) => W * tw(s), s0 = 0, s1 = 1, m = 40) => { const R = []; let cur = null; for (let i = 0; i <= m; i++) { const s = lerp(s0, s1, i / m), th = th0 + f(s), c = Math.cos(th * D2R); if (c > 0) { (cur ??= []).push([s, Math.sin(th * D2R), c]); } else if (cur) { R.push(cur); cur = null; } } if (cur) R.push(cur); return R.filter((r) => r.length > 2); };
  return { x, y, k, wr, W, tw, base, top, head, at, hw, run, F, dir, front, tilt, turn, h };
}
export function drawNeck(N, o = {}) {
  const { k, at, wr, F } = N, lw = LW(k), L = lightOf(o.light), dead = skinTone(), S1 = mix(M.deadS, M.dead, .12), D1 = M.deadD, us = Array.from({ length: 20 }, (_, i) => -.06 + i / 19 * 1.06), d = curve([...us.map((s) => at(s, -1)), ...us.map((s) => at(s, 1)).reverse()], true, .15), Fm = form(d);
  const sdv = L.length && L[0].from[0] < 0 ? 1 : -1; let inn = fill(curve([...us.map((s) => at(s, sdv * (.3 + .1 * Math.sin(s * 9) + 1.1 * (1 - sm(-.05, .24, s))))), ...us.map((s) => at(s, sdv * 1.3)).reverse()], true, .15), S1);
  // tendons at rest
  const ten = (1 - wr) ** 1.5; if (ten > .05) for (const [a, b] of [[-.55, -.2], [.5, .18], [-.1, -.05]]) inn += line(curve([.0, .3, .6, .95].map((s) => at(s, lerp(a, b, s)))), lw * .6, D1, .7 * ten);
  if (N.front) { inn += fill(curve([at(.02, -.18), at(.1, 0), at(.02, .2), at(-.05, 0)], true), D1, .9) + [-1, 1].map((v) => line(curve([at(.98, v * .95), at(.6, v * .62), at(.25, v * .3), at(.05, v * .14)]), lw * .55, D1, .8 * (1 - .6 * wr)) + fill(curve([at(.95, v * .8), at(.6, v * .5), at(.3, v * .26), at(.55, v * .34), at(.9, v * .55)], true), S1, 1 - .5 * wr)).join("") + fill(curve([at(1, -.9), at(1, .9), at(.86, .75), at(.78, 0), at(.86, -.75)], true), D1, .85); }
  const soft = N.front ? 0 : clamp(o.marks ?? 0);   // from behind: fewer, softer folds, so that the marks do not turn into a check pattern
  if (wr > .02) for (let i = 0; i < F; i++) for (const r of N.run(i * 360 / F)) {
    if (soft && i % 2) { inn += fill(taper(r.map(([s2, v, c]) => at(s2 - .03 * c, v)).filter((_, j) => j % 4 === 0 || j === r.length - 1), [k * .002, k * .012 * wr, k * .016 * wr, k * .012 * wr, k * .002]), S1, lerp(1, .8, soft)); continue; }
    const p = r.map(([s, v]) => at(s, v)).filter((_, j) => j % 4 === 0 || j === r.length - 1), off = (q) => r.map(([s, v, c]) => at(s + q * c * .5, v)).filter((_, j) => j % 4 === 0 || j === r.length - 1), z = k * wr;
    inn += fill(taper(off(-.045), [z * .003, z * .015, z * .02, z * .014, z * .002]), D1, .8) + fill(taper(off(-.08), [z * .003, z * .028, z * .036, z * .026, z * .003]), S1) + (soft ? "" : line(curve(off(.06)), z * .013, M.deadL, .55)) + fill(taper(p, [lw * .15, lw * .36, lw * .42, lw * .34, lw * .12]), soft ? mix(D1, INK, .3) : INK, soft ? .7 : 1);
    const q = off(.1); if (!soft && q.length > 4) inn += line(curve(q.slice(1, 4)), lw * .28, D1, .7 * wr) + line(curve(q.slice(-4, -1)), lw * .28, D1, .7 * wr);
  }
  for (let i = 0; i < 4; i++) { const c = at(.12 + .24 * i, (rnd(i, 3) - .5) * 1.4); inn += fill(curve(Array.from({ length: 6 }, (_, j) => [c[0] + Math.cos(j) * k * .03 * (.5 + rnd(i, j)), c[1] + Math.sin(j) * k * .018 * (.5 + rnd(j, i))]), true), M.earthy, .3); }
  // four ovals in a row and one on the other side
  const mk = clamp(o.marks ?? 0); if (mk > .01) {
    const G = N.front ? [[.235, -50, .85], [.31, -26, 1.15], [.385, -3, 1.05], [.445, 20, .8], [.27, 50, 1.1]] : [[.37, -46, .8], [.44, -16, 1.15], [.55, 13, 1.0], [.6, 43, .72], [.27, 58, .9]], full = 324 * N.dir;
    for (const [s, fin, z] of G) { const th = N.front ? fin : fin * N.dir - full * N.tw(s) + N.W * N.tw(s), c = Math.cos(th * D2R); if (c < .08) continue; const v = Math.sin(th * D2R), o0 = at(s, v), e1 = at(s + .02, v), l = Math.hypot(e1[0] - o0[0], e1[1] - o0[1]) || 1, U = [(e1[0] - o0[0]) / l, (e1[1] - o0[1]) / l], V = [-U[1], U[0]], ln = N.front ? .35 * wr * N.dir : 0, el = (r, dx = 0) => curve(Array.from({ length: 10 }, (_, j) => { const a = j * .6283, p = Math.cos(a) * r * 1.3 * z, q = (Math.sin(a) * r * .95 * z + p * ln * -1) * c + dx; return add(add(o0, U, p * k), V, q * k); }), true); const A = mk, sh = mix(M.markS, INK, .45); inn += N.front ? fill(el(.054), D1, .75 * A) + fill(el(.042), mix(M.markS, INK, .2), A) + fill(el(.028, .008 * k), sh, .7 * A) : fill(el(.078), mix(dead, S1, .45), .9 * A) + fill(el(.052), D1, .7 * A) + fill(el(.042), mix(M.markS, INK, .25), A) + fill(el(.027, .006), sh, .8 * A); }
  }
  if (o.frost > .02) inn += specks(Array.from({ length: Math.round(34 * o.frost) }, (_, i) => [...at(rnd(i, 61), rnd(i, 62) * 1.9 - .95), k * (.003 + .006 * rnd(i, 63))]), M.frost, .85);
  const lg = curve([at(-.6, -1.2), ...us.map((s) => at(s, -1)), at(1.15, 0), ...us.map((s) => at(s, 1)).reverse(), at(-.6, 1.2)], true, .15); const up0 = curve([...us.filter((s) => s > .1).map((s) => at(s, -1.2)), ...us.filter((s) => s > .1).map((s) => at(s, 1.2)).reverse()], true, .1); inn += clip(up0, L.map((l) => rim(lg, [-l.from[0] * k * .02, -l.from[1] * k * .012], l.col, l.a ?? .8)).join(""));
  const sides = curve(us.slice(2).map((s) => at(s, -1)), false, .15) + curve(us.slice(2).map((s) => at(s, 1)), false, .15);
  return wrap(Fm.defs + Fm.fill(dead) + Fm.clip(inn) + line(sides, lw));
}
// the locks that got caught when the head went round
export function wound(N, o = {}) {
  const { k, at, W, dir } = N, lw = LW(k), g = clamp(Math.abs(W) / 324); let round = "", fall = ""; const hb = mix(M.hairC, M.hairCS, .8), hd = mix(M.hairCS, M.hairCD, .25);
  const paint = (d, p, w, c = hb) => line(d, lw * .8, INK) + `<path d="${d}" fill="${c}"/>` + line(curve(p.map((q) => [q[0] + w * .3, q[1] + w * .2])), w * .22, M.hairCD, .6) + line(curve(p.slice(1, 6).map((q) => [q[0] - w * .25, q[1] - w * .32])), w * .16, M.hairCL, .9) + (o.frost > .1 ? line(curve(p.map((q) => [q[0] - w * .5, q[1] - w * .3])), w * .14, M.frost, .6 * o.frost) : "");
  // the round: from the far edge of the neck slowly down to the other side
  const pr = sm(.35, .95, g), sB = (v, j) => .2 + .15 * v * dir + .055 * j + .02 * Math.sin(v * 4 + j * 2), ends = [];
  if (pr > .02) [0, 1, 2, 3].forEach((j) => { const v1 = lerp(1.12, -1.12, clamp(pr * 1.15 - j * .05)), p = Array.from({ length: 9 }, (_, i) => { const v = lerp(1.12, v1, i / 8) * dir; return at(sB(v, j), v); }), w = [.03, .036, .032, .02][j]; round += paint(taper(p, [w * .9, w, w * .95, w, w * .7].map((q) => q * k)), p, w * k, j % 2 ? hd : hb); });
  // two ends lie on the back, left and right of the spine
  [[-.62, .04, .98, -.02], [.72, .032, .74, .04], [-.4, .013, .6, -.1], [.95, .012, .95, .16]].forEach(([v0, w, len, dx], i) => { const a = at(sB(v0, 0) + .02, v0), pts = Array.from({ length: 9 }, (_, j) => { const u = j / 8; return [a[0] + (dx * Math.sqrt(u) + (v0 < 0 ? -1 : 1) * .1 * Math.sin(u * 3.0) * (1 - u * .5) + Math.sin(u * 8 + i * 2) * .05 * Math.sqrt(u)) * k, a[1] + (-.02 + u * len) * k]; }), dd = taper(pts, [w * .7, w, w * .8, w * .55, w * .05].map((q) => q * k)); fall += paint(dd, pts, w * k, i > 1 ? hd : hb); });
  if (g > .35) { const p = at(.3, .1), al = sm(.35, .6, g); round += `<g opacity="${f1(al * 10) / 10}">` + line(poly([add(p, [-.13 * k, .05 * k]), add(p, [-.02 * k, .0]), add(p, [.09 * k, -.02 * k])], false), lw * .75, M.root) + line(poly([add(p, [-.02 * k, 0]), add(p, [.02 * k, .07 * k])], false), lw * .5, M.root) + "</g>"; }
  return { round: wrap(round), fall: wrap(fall) };
}
void GB; void clamp;
