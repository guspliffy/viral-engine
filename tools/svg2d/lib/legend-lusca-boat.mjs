// The Lusca: THE BOAT (B3, 21 Dec 2026). Placeholder header, the full usage header is written at the end of the build.
import * as LU from "./legend-lusca-look.mjs";
import { BOAT, boatPoint, HH, MOON } from "./legend-lusca-plan.mjs";
const { M, E, mix, hash, lerp, INK } = LU, cl = LU.clamp;

// ---------------------------------------------------------------- tiny maths
const f1 = (v) => Math.round(v * 10) / 10, pd = (P) => (P.length < 3 ? "" : "M" + P.map((p) => f1(p[0]) + "," + f1(p[1])).join("L") + "Z");
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], len3 = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len3(a) || 1));
const cen = (P) => P.reduce((s, p) => add(s, p), [0, 0, 0]).map((v) => v / P.length);
const newell = (P) => { let x = 0, y = 0, z = 0; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; x += (a[1] - b[1]) * (a[2] + b[2]); y += (a[2] - b[2]) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]); }); return [x, y, z]; };

// ---------------------------------------------------------------- the hull: 7 stations -> 13 columns (Catmull between stations, straight between columns)
// station = [X, half beam, keel Z, gunwale Z]; the cross section of a column: v 0 (keel) .. 1 (gunwale), Z linear in v, Y = hb * (0.16 + 0.84 * (1 - (1 - v)^1.8))
const ST = [[-200, 36, -3, 42], [-140, 56, -10, 42.5], [-70, 68, -14.5, 43], [0, 70, -15, 43.5], [70, 66, -14, 46], [140, 46, -7, 51], [200, 0, 8, 58.5]];
const NC = 13, cr = (a, b, c, d, u) => b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
const COL = Array.from({ length: NC }, (_, j) => {
  const s = j / 2, i = Math.min(5, Math.floor(s)), u = s - i, g = (q) => ST[Math.max(0, Math.min(6, q))], v = (m) => cr(g(i - 1)[m], g(i)[m], g(i + 1)[m], g(i + 2)[m], u);
  return { X: lerp(ST[i][0], ST[i + 1][0], u), hb: j === 12 ? 0 : Math.max(0, v(1)), kz: v(2), gz: v(3) };
});
const rake = (j, v) => (j === 0 ? -9 * v : j === NC - 1 ? -24 * (1 - v) : 0);
const colAt = (X) => { let j = 0; while (j < NC - 2 && COL[j + 1].X < X) j++; const a = COL[j], b = COL[j + 1], u = cl((X - a.X) / (b.X - a.X)); return { X, hb: lerp(a.hb, b.hb, u), kz: lerp(a.kz, b.kz, u), gz: lerp(a.gz, b.gz, u) }; };
const Yv = (c, v) => c.hb * (0.16 + 0.84 * (1 - (1 - v) ** 1.8));
const SF = (c, side, v, inner = 0, rk = 0) => [c.X + rk, side * (inner ? Math.max(0, Yv(c, v) - 2.5) : Yv(c, v)), c.kz + (c.gz - c.kz) * v];
const vAtZ = (c, Z) => cl((Z - c.kz) / (c.gz - c.kz));
// bands of the outer skin: [v0, v1, kind]; plank lap lines are dark bands, the coral stripe sits in the top plank
const OUT = [[0, 0.12, "k"], [0.12, 0.3, "p"], [0.3, 0.318, "l"], [0.318, 0.6, "p"], [0.6, 0.618, "l"], [0.618, 0.71, "p"], [0.71, 0.86, "s"], [0.86, 0.93, "p"], [0.93, 1, "r"]];
const INN = [[0, 0.33, "i"], [0.33, 0.345, "m"], [0.345, 0.66, "i"], [0.66, 0.675, "m"], [0.675, 0.93, "i"], [0.93, 1, "r"]];
const WORN = [[1, -150, 0.66, 13, 0.05], [1, -62, 0.45, 9, 0.04], [1, 128, 0.7, 14, 0.05], [1, 112, 0.26, 10, 0.05], [1, -12, 0.8, 8, 0.03], [-1, -118, 0.45, 12, 0.05], [-1, 35, 0.66, 16, 0.05], [-1, 118, 0.42, 10, 0.04], [-1, -40, 0.24, 9, 0.04]];
const RIBS = [-150, -90, -30, 30, 90, 150];
const LD = (() => { const a = MOON.az * Math.PI / 180, e = MOON.el * Math.PI / 180; return [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]; })();

// ---------------------------------------------------------------- the frame: Q = { cam, pose, bp(local->plan), P(local->screen), dep, C, near, ... }
export function frame(cam, pose) {
  const bp = (p) => boatPoint(p, pose), C = cam.C ?? [pose.x ?? 0, 1e6, 0], dep = cam.flat ? (p) => 1e6 - p[1] : (p) => cam.depth(p);
  const pj = (W) => (cam.poly ? cam.poly(W) : W.map((p) => { const q = cam.project(p); return [q.x, q.y]; }));
  const P = (p) => { const q = cam.project(bp(p)); return { x: q.x, y: q.y, s: q.s, k: q.s * HH }; };
  const dN = dep(bp([0, -70, 24])), dS = dep(bp([0, 70, 24])), near = cam.flat ? 1 : dS <= dN ? 1 : -1;
  return { cam, pose, bp, P, pj, dep, C, near, dCav: dep(bp([0, 0, 24])), flat: !!cam.flat };
}
export function boat(cam, pose = {}, t = 0, o = {}) {
  const Q = frame(cam, pose), { bp, P, pj, dep, C, near } = Q, lamp = o.light ?? 0.6, LPw = bp(BOAT.lantern), Lb = [], Lf = [];
  const tone = (wn, wc, dark, lit, warm, j = 0) => {
    const lam = cl(dot(wn, LD) * 0.55 + 0.5 + j); let c = mix(dark, lit, lam);
    if (lamp > 0) { const dv = sub(LPw, wc), dl = len3(dv) || 1, g = cl(1 - dl / 300) * lamp * cl(dot(wn, dv) / dl * 0.6 + 0.4); c = mix(c, warm, g * 0.55); }
    return c;
  };
  // one face: pts local, a = { or: +1 outward from the axis | -1 toward it | 0 two sided, nv, tone: [dark, lit, warm], fill, L: "b" | "f" | auto, bias, st, sw, op, j }
  function F(pts, a = {}) {
    const c = cen(pts), wc = bp(c), or = a.or ?? 1; let nl = unit(newell(pts));
    const ref = a.nv ?? sub(c, [Math.max(-120, Math.min(120, c[0])), 0, 22]);
    if (or !== 0 && dot(nl, ref) * or < 0) nl = mul(nl, -1);
    const wn = sub(bp(add(c, nl)), wc);
    if (or !== 0 && dot(wn, sub(C, wc)) <= 0) return null;
    const fill = a.tone ? tone(wn, wc, a.tone[0], a.tone[1], a.tone[2] ?? E.lantern, a.j ?? 0) : a.fill, S = pj(pts.map(bp)); if (S.length < 3) return null;
    const d = dep(wc) - (a.bias ?? 0), L = a.L ?? (d < Q.dCav ? "f" : "b"), st = a.st ?? fill;
    (L === "f" ? Lf : Lb).push({ d, s: `<path d="${pd(S)}" fill="${fill}"${a.op ? ` opacity="${a.op}"` : ""} stroke="${st}" stroke-width="${a.sw ?? 0.7}" stroke-linejoin="round"/>` + (a.after ?? "") });
    return { wn, wc, d, L };
  }
  const item = (L, d, s) => (L === "f" ? Lf : Lb).push({ d, s });
  const box = (x0, x1, y0, y1, z0, z1, col, a = {}) => {
    const q = (X, Y, Z) => [X, Y, Z], c = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
    const fs = [[[4, 5, 6, 7], [0, 0, 1]], [[0, 1, 5, 4], [0, -1, 0]], [[2, 3, 7, 6], [0, 1, 0]], [[1, 2, 6, 5], [1, 0, 0]], [[3, 0, 4, 7], [-1, 0, 0]]];
    for (const [ix, nv] of fs) F(ix.map((i) => c[i]), { nv, tone: col, ...a });
  };
  // edge-subdivided parametric polygon on the skin: pts [[X, v]...]; side +1 / -1; inner 0 / 1
  const onSkin = (side, inner, pq, k = 3) => { const out = []; pq.forEach((p, i) => { const q = pq[(i + 1) % pq.length]; for (let s = 0; s < k; s++) { const X = lerp(p[0], q[0], s / k), v = lerp(p[1], q[1], s / k), c = colAt(X), r = SF(c, side, v, inner); r[2] += 0; out.push(inner ? r : r); } }); return out; };
  const T = (dk, lt) => [dk, lt, E.lantern];

  // ---- outer skin: bands x columns x sides
  for (const side of [1, -1]) {
    OUT.forEach(([v0, v1, kind], bi) => {
      for (let j = 0; j < NC - 1; j++) {
        const a = COL[j], b = COL[j + 1], pts = [SF(a, side, v0, 0, rake(j, v0)), SF(b, side, v0, 0, rake(j + 1, v0)), SF(b, side, v1, 0, rake(j + 1, v1)), SF(a, side, v1, 0, rake(j, v1))];
        const jit = (hash(j * 7 + bi * 3 + side) - 0.5) * 0.12;
        if (kind === "p" || kind === "k") F(pts, { tone: T(M.hullD, M.hull), j: jit + (kind === "k" ? -0.12 : 0) });
        else if (kind === "s") F(pts, { tone: T(M.stripeD, M.stripe), j: jit });
        else if (kind === "l") F(pts, { fill: mix(M.hullD, INK, 0.45) });
        else F(pts, { tone: T(M.plankD, M.plank), j: jit });   // rail edge
      }
    });
  }
  // transom, outside (a flat plane; the bands cross the whole beam)
  const c0 = COL[0];
  OUT.forEach(([v0, v1, kind], bi) => {
    const pts = [SF(c0, -1, v0, 0, rake(0, v0)), SF(c0, 1, v0, 0, rake(0, v0)), SF(c0, 1, v1, 0, rake(0, v1)), SF(c0, -1, v1, 0, rake(0, v1))];
    F(pts, { nv: [-1, 0, 0], tone: kind === "s" ? T(M.stripeD, M.stripe) : kind === "r" ? T(M.plankD, M.plank) : kind === "l" ? [mix(M.hullD, INK, 0.45), mix(M.hullD, INK, 0.45)] : T(M.hullD, M.hull), j: (hash(bi) - 0.5) * 0.1 });
  });
  // transom, inside (warm wood) + the scratched fish
  let tIn = null;
  INN.forEach(([v0, v1, kind], bi) => {
    const k = (v) => lerp(0, 1, v), mk = (side, v) => { const r = SF(c0, side, v, 1, rake(0, v) + 4); return r; };
    const r = F([mk(-1, v0), mk(1, v0), mk(1, v1), mk(-1, v1)], { nv: [1, 0, 0], or: 1, tone: kind === "m" ? [M.plankD, M.plankD] : T(M.plankD, M.plank), j: (hash(bi + 5) - 0.5) * 0.12, L: "b" });
    if (r) tIn = r;
  });
  if (tIn && o.scratch !== false) {   // a child's fish, scratched into the wood inside the stern: Y -18, Z 24.6
    const w = (y, z) => bp([-200 - 9 * cl((z + 3) / 45) + 4.2, y, z]), pts = [[-26, 26], [-23, 28.2], [-18.5, 28.9], [-13, 28.2], [-10.5, 26.2], [-13, 24.4], [-18.5, 23.6], [-23, 24.6], [-26, 26], [-29, 28.2], [-29, 23.8], [-26, 26]], pr = pts.map(([y, z]) => w(y, z)), q0 = cam.project(pr[0]), sw = Math.max(0.9, q0.s * 0.5);
    const S = pj(pr); if (S.length === pr.length) item("b", tIn.d - 0.2, `<path d="M${S.map((p) => f1(p[0]) + "," + f1(p[1])).join("L")}" fill="none" stroke="${mix(M.plankLit, M.hull, 0.5)}" stroke-width="${f1(sw)}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><circle cx="${f1(S[2][0])}" cy="${f1(S[2][1])}" r="${f1(sw * 0.7)}" fill="${INK}"/>`);
  }
  // ---- inner skin (warm wood) + ribs
  for (const side of [1, -1]) {
    INN.forEach(([v0, v1, kind], bi) => {
      for (let j = 0; j < NC - 1; j++) {
        const a = COL[j], b = COL[j + 1], pts = [SF(a, side, v0, 1, rake(j, v0)), SF(b, side, v0, 1, rake(j + 1, v0)), SF(b, side, v1, 1, rake(j + 1, v1)), SF(a, side, v1, 1, rake(j, v1))];
        F(pts, { or: -1, tone: kind === "m" ? [mix(M.plankD, INK, 0.4), M.plankD] : kind === "r" ? T(M.plankD, M.plank) : T(M.plankD, M.plank), j: (hash(j * 5 + bi + side * 9) - 0.5) * 0.14 + (kind === "i" ? 0.05 : 0) });
      }
    });
    for (const X of RIBS) F(onSkin(side, 1, [[X - 4, 0.04], [X + 4, 0.04], [X + 4, 0.93], [X - 4, 0.93]]), { or: -1, bias: 0.3, tone: [mix(M.plankD, INK, 0.3), M.plankD], st: mix(M.plankD, INK, 0.5), sw: 0.6 });
  }
  // ---- the rail (gunwale cap) and the transom cap
  for (const side of [1, -1]) for (let j = 0; j < NC - 1; j++) {
    const a = COL[j], b = COL[j + 1], z = (c) => c.gz + 1.5, y = (c, w) => side * Math.max(0, c.hb + w);
    F([[a.X + rake(j, 1), y(a, 1), z(a)], [b.X + rake(j + 1, 1), y(b, 1), z(b)], [b.X + rake(j + 1, 1), y(b, -4.5), z(b)], [a.X + rake(j, 1), y(a, -4.5), z(a)]], { or: 1, nv: [0, 0, 1], tone: T(M.plankD, M.plankLit), j: (hash(j + 40 + side) - 0.5) * 0.1 });
  }
  F([[-209, -c0.hb - 1, c0.gz + 1.5], [-209, c0.hb + 1, c0.gz + 1.5], [-203, c0.hb + 1, c0.gz + 1.5], [-203, -c0.hb - 1, c0.gz + 1.5]], { or: 1, nv: [0, 0, 1], tone: T(M.plankD, M.plankLit) });
  // ---- decals: worn paint, the mended plank, the wet band
  WORN.forEach(([side, X, v, rx, rv], i) => {
    const pq = Array.from({ length: 9 }, (_, q) => { const an = q / 9 * Math.PI * 2, r = 1 + (hash(i * 13 + q) - 0.5) * 0.45; return [X + Math.cos(an) * rx * r, cl(v + Math.sin(an) * rv * r, 0.13, 0.69)]; });
    F(onSkin(side, 0, pq, 1), { bias: 0.4, tone: [M.plankD, M.plank], op: 0.92, sw: 0.4 });
    F(onSkin(side, 0, pq.map(([x, vv], q) => [X + (x - X) * 0.5 + rx * 0.15, v + (vv - v) * 0.4 + rv * 0.2]), 1), { bias: 0.5, tone: [M.plank, M.plankLit], op: 0.7, sw: 0.3 });
  });
  if (o.mend !== false) {
    const pq = [[15, 0.322], [105, 0.322], [105, 0.598], [15, 0.598]], r = F(onSkin(1, 0, pq, 2), { bias: 0.6, tone: [mix(M.plankD, M.hull, 0.3), mix(M.plankLit, M.hull, 0.45)], st: INK, sw: 0.9 });
    if (r) for (const X of [20, 100]) for (const v of [0.36, 0.46, 0.56]) { const c = colAt(X), s = P(SF(c, 1, v)); item(r.L, r.d - 0.7, `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(Math.max(0.7, s.s * 0.6))}" fill="${INK}" opacity=".8"/>`); }
  }
  for (const side of [1, -1]) for (let j = 0; j < NC - 1; j++) {
    const a = COL[j], b = COL[j + 1], va = (c) => [vAtZ(c, -3), vAtZ(c, 5)];
    F([SF(a, side, va(a)[0], 0, rake(j, 0.2)), SF(b, side, va(b)[0], 0, rake(j + 1, 0.2)), SF(b, side, va(b)[1], 0, rake(j + 1, 0.2)), SF(a, side, va(a)[1], 0, rake(j, 0.2))], { bias: 0.8, fill: M.underMid, op: 0.42, sw: 0.3 });
  }
  // ---- floor, thwarts, breasthook, cleat, oarlocks
  {
    const zf = (c) => Math.max(-4, c.kz + 0.5), hf = (c) => Math.max(0, Yv(c, vAtZ(c, zf(c))) - 2.5), top = [], bot = [];
    COL.forEach((c, j) => { top.push([c.X + rake(j, 0), -hf(c), zf(c)]); bot.push([c.X + rake(j, 0), hf(c), zf(c)]); });
    const poly = top.concat(bot.reverse()), wc = bp([0, 0, -4]), W = poly.map(bp), nW = sub(bp([0, 0, 0]), bp([0, 0, -1]));
    if (dot(nW, sub(C, wc)) > 0 || o.floorBoth) {
      const S = pj(W); let s = S.length > 2 ? `<path d="${pd(S)}" fill="${mix(M.plankD, M.plank, 0.55)}" stroke="${INK}" stroke-width=".8"/>` : "";
      for (let q = 1; q < 6; q++) { const u = q / 6, ln = COL.map((c, j) => bp([c.X + rake(j, 0), lerp(-hf(c), hf(c), u), zf(c)])), L = pj(ln); if (L.length === ln.length) s += `<path d="M${L.map((p) => f1(p[0]) + "," + f1(p[1])).join("L")}" fill="none" stroke="${mix(M.plankD, INK, 0.35)}" stroke-width="1.1" opacity=".75"/>`; }
      s += `<path d="${pd(pj(poly.slice(0, 13).concat(poly.slice(13)).map(bp)))}" fill="${mix(M.plankD, INK, 0.5)}" opacity=".18"/>`;
      item("b", 1e9, s);   // first
    }
    BOAT.thwarts.forEach((X) => { const c = colAt(X), v = vAtZ(c, 24), y = Math.max(0, Yv(c, v) - 2.5); box(X - 13, X + 13, -y, y, 21, 24, T(M.plankD, M.plankLit), { L: "b", sw: 0.7 }); });
    // breasthook (a triangle of wood across the stem) + cleat + the pole's foot block
    const ci = colAt(162), zy = (c) => c.gz + 0.5, yi = Math.max(0, Yv(ci, 1) - 3);
    F([[197, 0, colAt(197).gz + 0.5], [162, -yi, zy(ci)], [162, yi, zy(ci)]], { or: 0, tone: T(M.plankD, M.plankLit), L: "b", st: INK, sw: 0.8 });
    box(186, 198, -3.5, 3.5, 57.4, 60.4, [mix(M.plankD, INK, 0.2), M.plank], { L: "b" });
    for (const side of [1, -1]) { const ly = side * 70; box(26, 34, ly - 3, ly + 3, 46, 47.5, [mix(M.plankD, INK, 0.4), mix(M.hullD, INK, 0.2)]); box(26.2, 27.8, ly - 0.8, ly + 0.8, 47.5, 52, [INK, M.hullD]); box(32.2, 33.8, ly - 0.8, ly + 0.8, 47.5, 52, [INK, M.hullD]); }
  }
  const sort = (L) => L.sort((a, b) => b.d - a.d).map((q) => q.s).join("");
  const sp = (p) => { const q = P(p); return { x: q.x, y: q.y, k: q.k }; };
  const at = (name, a = 0, b = 0) => {
    switch (name) {
      case "seatStern": return sp([BOAT.thwarts[0], 0, BOAT.seat]); case "seatMid": return sp([BOAT.thwarts[1], 0, BOAT.seat]); case "seatBow": return sp([BOAT.thwarts[2], 0, BOAT.seat]);
      case "gunNear": case "gunFar": { const c = colAt(a); return sp([a, (name === "gunNear" ? near : -near) * (c.hb - 1.8), c.gz + 1.5]); }
      case "cleat": return sp(BOAT.cleat); case "lockN": return sp([BOAT.lock[0], -BOAT.lock[1], BOAT.lock[2]]); case "lockS": return sp(BOAT.lock);
      case "bowTop": return sp([200, 0, 60]); case "transom": return sp([-206, 0, c0.gz + 1.5]); case "floor": return sp([a, b, -4]);
      case "keel": return sp([a, 0, colAt(a).kz]); case "wl": return sp([a, (b || 1) * (colAt(a).hb * 0.78), 0]);
      default: throw new Error(`boat.at: no point "${name}"`);
    }
  };
  return { back: sort(Lb), inside: "", front: sort(Lf), glow: "", at, Q, near };
}
