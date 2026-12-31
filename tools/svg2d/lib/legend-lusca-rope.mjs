// The Lusca: THE ROPE (B3). 3-strand ticks in E.rope / E.ropeD, 9 px at k 120 (w = 0.075 k, min 3, or o.w). SCREEN px in, svg out. Usage:
//   import { rope, coil, wristLoop, between } from "./legend-lusca-rope.mjs";
//   rope(pts, mode, t, o): pts [[x, y]..] start..end (2 = a chord, more = a spline through them); o.k = px per head height (120).
//     "slack" sags o.sag px (0.22 chord: the slack rule 0.2-0.25 of the length, no 90 px cap since 21 Dec) + sways (o.sway 0 = still) | "taut" straight | "trail" over sand, small bends, o.run cm slides it along itself (+ = toward the end)
//     "coil" pts = [centre, tail?], o.rx o.ry o.turns 3, o.over [x, y] = over an arm | "tug" o.u 0..1 = the 5 f jerk: a kink runs start to end, drops fly off
//     "cutEnd" taut, the last end cut: butt cap + fray (o.seed).
//   wristLoop(person, pose, at, side "R"|"L", o) -> { back, front, start, knot, r }: 2 turns + a knot on a stock wrist (same person, pose, at as drawStock). Draw back BEFORE
//     the person, front AFTER it; `start` = where the line leaves the knot. o.frac [0.6, 0.9] = the forearm band.
//   between(A, sideA, B, sideB, t, o) -> { back, front, pts }: A, B = { person, pose, at }; the line wrist to wrist, sagging o.sag px (0.2 chord) toward o.dir [0, 1] until it
//     clears each circle of o.avoid [{ x, y, r }] (faces). Boy's RIGHT wrist to Papa's LEFT. back with the far arms, front after both people.
//   wristLoop (F1e): the 2 turns sit ON the wrist, centred o.up (0.12) k above the wrist joint (the hand's root), turn rope o.wt (0.05) k thick, the tail hangs DOWN with gravity (never stands). Line stays 0.075 k.
//   lineToHole(from, viaSurface, hole, o) -> svg (F1e, shots 30 32 36 37): ONE taut path fist -> a ring on the water at viaSurface -> the hole; o { k 150, w (0.12 k = 18 px at k 150), t, fade (250 px at k 150: the last px fade
//     into the black), ring true, mask false } . Draw it AFTER the people's fists open/close layers if the fists hold it (ends at `from` = the fist centre).
//   layRope(points, o) -> svg (F1e): a loose rope LYING on the floor / sand through screen points (start..free end): shadow, small bends, a frayed free end that lies; o { k 120, w, t, run 0, fray true, shadow true }.
import * as LU from "./legend-lusca-look.mjs";
import { limbsOf, segmentOf } from "./legend-joro-thread.mjs";
const { E, hash, mix, INK } = LU, cl = LU.clamp, f = (v) => Math.round(v * 10) / 10, dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), lp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const D = (P) => "M" + P.map((p) => f(p[0]) + "," + f(p[1])).join("L"), sk = (d, c, w, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" ${x}/>`;
function spline(p, sub = 8) {   // Catmull-Rom through p (2 points: a line)
  if (p.length < 3) return Array.from({ length: 2 * sub + 1 }, (_, i) => lp(p[0], p[p.length - 1], i / (2 * sub)));
  const o = [], g = (i) => p[Math.max(0, Math.min(p.length - 1, i))];
  for (let i = 0; i < p.length - 1; i++) for (let s = 0; s < sub; s++) { const u = s / sub, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); o.push([0, 1].map((m) => b[m] + 0.5 * u * (c[m] - a[m] + u * (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m] + u * (3 * (b[m] - c[m]) + d[m] - a[m]))))); }
  return o.concat([p[p.length - 1]]);
}
function walk(P, step, ph = 0) {   // [{ p, t, s }] every `step` px along P
  const out = []; let acc = 0, nx = ((ph % step) + step) % step;
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = dist(a, b) || 1e-6, t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; for (; nx <= acc + L; nx += step) out.push({ p: lp(a, b, (nx - acc) / L), t, s: nx }); acc += L; }
  return out;
}
function cord(P, w, o = {}) {   // outline, body, a lit stripe, 3-strand ticks
  const d = D(P), cap = `stroke-linecap="${o.cap ?? "round"}" stroke-linejoin="round"`, h = w * 0.46, ph = o.ph ?? 0;
  const tk = walk(P, w * 0.82, ph).map(({ p, t }) => { const a = h * t[0], b = h * t[1]; return `M${f(p[0] + b - a * 0.4)},${f(p[1] - a - b * 0.4)}L${f(p[0] - b + a * 0.4)},${f(p[1] + a + b * 0.4)}`; }).join("");
  return sk(d, mix(E.ropeD, INK, 0.45), w + 2.2, cap) + sk(d, E.rope, w, cap) + sk(d, mix(E.rope, E.glint, 0.5), w * 0.26, `${cap} transform="translate(0,${f(-w * 0.2)})" stroke-dasharray="${f(w * 2.6)} ${f(w * 1.7)}" stroke-dashoffset="${f(-ph)}" opacity=".8"`) + sk(tk, E.ropeD, Math.max(0.9, w * 0.17), 'stroke-linecap="round"');
}
export function rope(pts, mode = "slack", t = 0, o = {}) {
  const k = o.k ?? 120, w = o.w ?? Math.max(3, 0.075 * k), c = dist(pts[0], pts[pts.length - 1]) || 1;
  if (mode === "coil") return coil(pts[0], pts[1], t, { ...o, w });
  let P, ph = o.ph ?? 0, s = "";
  if (mode === "slack") {
    const sag = o.sag ?? 0.22 * c, sw = (o.sway ?? 1) * 0.012 * c;
    P = spline(pts, 10).map((q, i, A) => { const u = i / (A.length - 1), b = Math.sin(Math.PI * u), dy = pts.length === 2 ? sag * 4 * u * (1 - u) : 0; return [q[0] + sw * Math.sin(t * 1.7 + u * 3) * b, q[1] + dy + sw * 0.6 * Math.sin(t * 2.3 + u * 2) * b]; });
  } else if (mode === "trail") {
    const base = spline(pts), run = (o.run ?? 0) * k / 25.5;
    P = walk(base, 3).map(({ p, t: tg, s: ss }) => { const a = (0.8 * Math.sin((ss - run) / (w * 6.5) + 1) + 0.5 * Math.sin((ss - run) / (w * 2.9) + 4)) * w * 0.9 * (o.bend ?? 1); return [p[0] - tg[1] * a, p[1] + tg[0] * a]; }).concat([base[base.length - 1]]); ph = run;
  } else if (mode === "taut" || mode === "tug" || mode === "cutEnd") {
    const sag = 0.012 * c, u0 = o.u;
    P = spline(pts).map((q, i, A) => { const u = i / (A.length - 1); let dy = sag * 4 * u * (1 - u);
      if (mode === "tug" && u0 != null) { const s0 = u0 * 1.2 - 0.1; dy += Math.exp(-(((u - s0) / 0.1) ** 2)) * Math.sin((u - s0) * 38) * (o.amp ?? 0.055 * c) * (1 - 0.5 * u0); }
      return [q[0], q[1] + dy]; });
  } else throw new Error(`rope: no mode "${mode}"`);
  s = cord(P, w, { ph, cap: mode === "cutEnd" ? "butt" : "round" });
  if (mode === "cutEnd") { const a = P[P.length - 1], b = P[P.length - 3], L = dist(a, b) || 1, an0 = Math.atan2(a[1] - b[1], a[0] - b[0]);
    for (let i = 0; i < 6; i++) { const an = an0 + (i - 2.5) * 0.17 + (hash((o.seed ?? 3) + i) - 0.5) * 0.3, Ln = w * (0.9 + hash((o.seed ?? 3) + i * 3) * 0.9); s += sk(`M${f(a[0])},${f(a[1])}q${f(Math.cos(an) * Ln * 0.5)},${f(Math.sin(an) * Ln * 0.5 - w * 0.2)} ${f(Math.cos(an) * Ln)},${f(Math.sin(an) * Ln)}`, i % 2 ? E.rope : E.ropeD, Math.max(1, w * 0.13), 'stroke-linecap="round"'); } }
  if (mode === "tug" && o.u != null) for (let i = 0; i < 8; i++) {   // drops fly off where the jerk runs
    const ui = 0.08 + i * 0.1, ts = o.u - ui * 0.9; if (ts <= 0 || ts > 0.8) continue; const q = P[Math.round(ui * (P.length - 1))], an = -Math.PI / 2 + (hash(i + 5) - 0.5) * 2.2, sp = w * (3 + hash(i) * 4);
    s += `<ellipse cx="${f(q[0] + Math.cos(an) * sp * ts)}" cy="${f(q[1] + Math.sin(an) * sp * ts + w * 9 * ts * ts)}" rx="${f(w * 0.2)}" ry="${f(w * 0.3)}" fill="${LU.M.foam}" opacity="${f(1 - ts)}"/>`;
  }
  return s;
}
// the spare coil; o.over [x, y] = hung over an arm; o.lie = screen points ON the floor the free end runs through (start inside the outer turn), o.to [x, y] = it goes on to a wrist: along the boards, then up in a slack curve
export function coil(c, tail, t, o = {}) {
  const w = o.w ?? 9, rx = o.rx ?? w * 4, ry = o.ry ?? rx * 0.42; let s = "";
  if (o.lie) { const e = o.lie.at(-1), P = o.to ? [...o.lie, [(e[0] * 2 + o.to[0]) / 3, Math.max(e[1], o.to[1]) + 1.2 * w], [e[0] * 0.25 + o.to[0] * 0.75, e[1] * 0.55 + o.to[1] * 0.45], o.to] : o.lie, Q = spline(P);
    s += sk(D(Q.map((q) => [q[0] + w * 0.2, q[1] + w * 0.45])), INK, w * 1.05, 'stroke-linecap="round" opacity=".25"') + cord(Q, w); }
  for (let i = 0; i < (o.turns ?? 3); i++) {
    const r = 1 - i * 0.2, P = o.over ? spline([[c[0] - rx * r, c[1]], [c[0] - rx * r * 0.9, c[1] + ry * 1.5 * r], [c[0], c[1] + ry * 2.4 * r - i * w * 0.4], [c[0] + rx * r * 0.9, c[1] + ry * 1.5 * r], [c[0] + rx * r, c[1]]])
      : Array.from({ length: 25 }, (_, q) => { const a = q / 24 * Math.PI * 2 + 0.4 + i; return [c[0] + Math.cos(a) * rx * r, c[1] - i * w * 0.55 + Math.sin(a) * ry * r]; });
    s += cord(P, w, { ph: i * 7 });
  }
  return s + (tail ? cord(spline([[c[0] + rx * 0.7, c[1] + ry * 0.3], [(c[0] + tail[0]) / 2 + rx * 0.2, Math.max(c[1], tail[1]) + w * 0.8], tail]), w) : "");
}
export function wristLoop(person, pose, at, side = "R", o = {}) {   // F1e: ON the wrist (0.12 k above the hand), turn rope 0.05 k, tail hangs down
  const lb = limbsOf(person, pose, at), seg = segmentOf(lb, "forearm" + side, { frac: [0, 1], r: o.r }), k = at.k ?? 120, w = o.w ?? Math.max(3, 0.075 * k), wt = o.wt ?? Math.max(2.4, 0.05 * k);
  const T = [seg.b[0] - seg.a[0], seg.b[1] - seg.a[1]], L = Math.hypot(...T) || 1, tu = [T[0] / L, T[1] / L], nu = [-tu[1], tu[0]], up = (o.up ?? 0.12) * k, gap = wt * 1.5;
  const R = (seg.r * 0.8 + wt * 0.45) * 1.05, el = Math.max(R * 0.4, wt * 0.9), fs = tu[1] >= 0 ? 1 : -1;   // the half that bulges down the screen is the near one; seg.b = the wrist joint
  let back = "", front = "", K;
  for (let i = 0; i < 2; i++) {
    const c = [seg.b[0] - tu[0] * (up + i * gap), seg.b[1] - tu[1] * (up + i * gap)], arc = (h) => Array.from({ length: 13 }, (_, q) => { const a = q / 12 * Math.PI * h; return [c[0] + nu[0] * R * Math.cos(a) + tu[0] * el * Math.sin(a) * fs, c[1] + nu[1] * R * Math.cos(a) + tu[1] * el * Math.sin(a) * fs]; });
    back += cord(arc(-1), wt, { ph: i * 5 }); front += cord(arc(1), wt, { ph: i * 5 + 3 }); if (i) K = arc(1)[8];
  }
  const tl = [K, [K[0] + w * 0.5, K[1] + w * 0.9], [K[0] + w * 0.7, K[1] + w * 2.1]];   // the short tail hangs with gravity
  front += `<ellipse cx="${f(K[0])}" cy="${f(K[1])}" rx="${f(wt * 0.95)}" ry="${f(wt * 0.75)}" transform="rotate(${f(Math.atan2(tu[1], tu[0]) * 57.3 + 40)} ${f(K[0])} ${f(K[1])})" fill="${E.rope}" stroke="${E.ropeD}" stroke-width="${f(wt * 0.2)}"/>` + cord(spline(tl, 4), wt * 0.8, { cap: "round" });
  return { back, front, start: [K[0], K[1] + wt * 0.6], knot: K, r: R };
}
export function between(A, sideA, B, sideB, t = 0, o = {}) {
  const a = wristLoop(A.person, A.pose, A.at, sideA, o), b = wristLoop(B.person, B.pose, B.at, sideB, o), c = dist(a.start, b.start), dir = o.dir ?? [0, 1], av = o.avoid ?? [], w = o.w ?? Math.max(3, 0.075 * (A.at.k ?? 120));
  let sag = o.sag ?? Math.max(18, 0.22 * c), P;
  for (let it = 0; it < 7; it++) {
    P = Array.from({ length: 12 }, (_, i) => { const u = i / 11, q = lp(a.start, b.start, u), s = sag * 4 * u * (1 - u); return [q[0] + dir[0] * s, q[1] + dir[1] * s]; });
    if (!av.some((v) => P.some((q) => Math.hypot(q[0] - v.x, q[1] - v.y) < v.r * 1.08))) break; sag *= 1.35;
  }
  return { back: a.back + b.back, front: rope(P, "slack", t, { ...o, w, sway: 0.5 }) + a.front + b.front, pts: P, A: a, B: b };
}

// ---- F1e: the line to the hole (one taut path: fist, a ring where it meets the water, the hole; the last `fade` px fade into the black) and a rope lying on the floor
const wob = (cx, cy, rx, ry, seed, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: 21 }, (_, i) => { const a = a0 + (a1 - a0) * i / 20, r = 1 + (hash(seed + i % 20) - 0.5) * 0.08; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
export function lineToHole(from, via, hole, o = {}) {
  const k = o.k ?? 150, w = o.w ?? 0.12 * k, t = o.t ?? 0, fade = o.fade ?? 250 * k / 150, P0 = [from, via, hole], id = LU.uid("lh");
  const dx = hole[0] - via[0], dy = hole[1] - via[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  let ring = "", ringF = "";
  if (o.ring !== false) for (let i = 0; i < 2; i++) {
    const rx = w * (2.2 + i * 1.5) * (1 + 0.05 * Math.sin(t * 2 + i)), ry = rx * 0.3, col = i ? LU.M.foamD : LU.M.foam;
    ring += sk(D(wob(via[0], via[1], rx, ry, 11 + i * 3, Math.PI, 2 * Math.PI)), col, Math.max(1.4, w * 0.14), `stroke-linecap="round" opacity="${i ? 0.55 : 0.85}"`);
    ringF += sk(D(wob(via[0], via[1], rx, ry, 11 + i * 3, 0, Math.PI)), col, Math.max(1.4, w * 0.16), `stroke-linecap="round" opacity="${i ? 0.6 : 0.95}"`);
  }
  const body = rope(P0, "taut", t, { k, w });
  const mask = `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${f(hole[0] - ux * fade)}" y1="${f(hole[1] - uy * fade)}" x2="${f(hole[0])}" y2="${f(hole[1])}"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#bbb"/><stop offset=".8" stop-color="#333"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="8000" height="8000"><rect x="-3000" y="-3000" width="8000" height="8000" fill="url(#${id}g)"/></mask></defs>`;
  return ring + mask + `<g mask="url(#${id}m)">${body}</g>` + ringF;
}
export function layRope(pts, o = {}) {   // a rope on the floor: every end lies; the free end frays flat
  const k = o.k ?? 120, w = o.w ?? Math.max(3, 0.075 * k), t = o.t ?? 0; let s = "";
  if (o.shadow !== false) s += `<g opacity=".28">${rope(pts.map((p) => [p[0] + w * 0.25, p[1] + w * 0.45]), "trail", t, { k, w: w * 1.05, run: o.run ?? 0 }).replace(/stroke="#[0-9a-fA-F]{6}"/g, `stroke="${INK}"`)}</g>`;
  s += rope(pts, "trail", t, { k, w, run: o.run ?? 0 });
  if (o.fray !== false) { const a = pts[pts.length - 1], b = pts[pts.length - 2] ?? pts[0], an0 = Math.atan2(a[1] - b[1], a[0] - b[0]);
    for (let i = 0; i < 4; i++) { const an = an0 + (i - 1.5) * 0.3 + (hash((o.seed ?? 3) + i) - 0.5) * 0.3, Ln = w * (0.9 + hash((o.seed ?? 3) + i * 3) * 0.8); s += sk(`M${f(a[0])},${f(a[1])}l${f(Math.cos(an) * Ln)},${f(Math.sin(an) * Ln)}`, i % 2 ? E.rope : E.ropeD, Math.max(1, w * 0.13), 'stroke-linecap="round"'); } }
  return s;
}
