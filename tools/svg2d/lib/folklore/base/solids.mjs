// Movement base: THINGS PEOPLE TOUCH (23 Dec 2026). They are solid: hands rest on them, arms go in front of or behind them by real depth, and the checks see an arm that goes through.
//   table({ at: [X, Z] middle, size: [w, d], y: top height, yaw }) | stool({ at, y, r }) | pot({ at: [X, Y, Z] bottom middle, yaw, lid }) | bowl({ at, tilt })      colours: { f, d, l } per part
//   pot.grips = { L, R } world points on the two handles, bowl.rimAt(deg) = a point under the rim (0 = world +z)      table.top = height
import { add, sub, mul, unit, mv, Ry, D2R } from "../../kit/skeleton.mjs";
import { blob, chainHulls, hull, ellipsoid } from "./figure.mjs";
import { INK, lineW, mixc, f1, path, taperLine, tubePts, sample } from "./limbs.mjs";
const poly = (P) => "M" + P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z";
const WOOD = { f: "#9a6238", d: "#5a3428", l: "#bc8048" }, IRON = { f: "#5c5a72", d: "#34324a", l: "#8a88a0" }, CLAY = { f: "#d8a45c", d: "#94603a", l: "#f0c884" };
// an oblong block: { c, a, b, u } centre + three half axes (world)
const block = (c, w, h, d, yaw = 0) => ({ c, a: mv(Ry(yaw), [w / 2, 0, 0]), u: [0, h / 2, 0], b: mv(Ry(yaw), [0, 0, d / 2]) });
const corner = (B, i, j, q) => add(add(add(B.c, mul(B.a, i)), mul(B.u, j)), mul(B.b, q));
const outline = (B, cam) => { const P = []; for (const i of [-1, 1]) for (const j of [-1, 1]) for (const q of [-1, 1]) P.push(cam.px(corner(B, i, j, q))); return hull(P); };
function blockSvg(B, col, cam, o = {}) {
  const w = lineW(cam.k) * (o.w ?? 0.9), top = [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]].map((v) => cam.px(corner(B, ...v))), O = outline(B, cam);
  const side = cam.z(B.a) > 0 ? 1 : -1, fr = cam.z(B.b) > 0 ? 1 : -1, face = (L) => poly(L.map((v) => cam.px(corner(B, ...v)))), sd = cam.dir(B.a)[0], wide = Math.abs(cam.dir(B.a)[0]) > Math.abs(cam.dir(B.b)[0]);
  const F1 = face([[-1, 1, fr], [1, 1, fr], [1, -1, fr], [-1, -1, fr]]), F2 = face([[side, 1, -1], [side, 1, 1], [side, -1, 1], [side, -1, -1]]); void sd;
  return `<path d="${poly(O)}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/><path d="${F1}" fill="${wide ? col.f : col.d}"/><path d="${F2}" fill="${wide ? col.d : col.f}"/><path d="${poly(top)}" fill="${o.top ?? col.l}"/>` + (o.edge === false ? "" : `<path d="${poly(top)}" fill="none" stroke="${INK}" stroke-width="${f1(w * 0.7)}" stroke-linejoin="round"/>`);
}
// does the line from p toward (dir 1) or away from (dir -1) the camera meet the block?
function meets(B, p, cam, s) {
  const M = Ry(-cam.yaw), v = mul(mv(M, [0, cam.tilt, 1]), s), q = sub(p, B.c); let t0 = 0, t1 = 1e9;
  for (const e of [B.a, B.u, B.b]) { const l2 = e[0] ** 2 + e[1] ** 2 + e[2] ** 2, o = (q[0] * e[0] + q[1] * e[1] + q[2] * e[2]) / l2, d = (v[0] * e[0] + v[1] * e[1] + v[2] * e[2]) / l2; if (Math.abs(d) < 1e-9) { if (Math.abs(o) > 1) return false; continue; } let a = (-1 - o) / d, b = (1 - o) / d; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return false; }
  return true;
}
const blockSign = (L) => (p, cam) => { let f = 0; for (const B of L) { if (meets(B, p, cam, 1)) return -1; if (meets(B, p, cam, -1)) f = 1; } return f; };
const blockIn = (L) => (p) => { let v = 0; for (const B of L) { const q = sub(p, B.c); let m = 1e9; for (const e of [B.a, B.u, B.b]) { const l = Math.hypot(...e), o = Math.abs((q[0] * e[0] + q[1] * e[1] + q[2] * e[2]) / l); m = Math.min(m, l - o); } v = Math.max(v, m); } return v; };

export function table(o = {}) {
  const y = o.y ?? 2.75, [w, d] = o.size ?? [3.4, 1.7], [X, Z] = o.at ?? [0, 0], yaw = o.yaw ?? 0, c = o.colours ?? WOOD, th = 0.16, top = block([X, y - th / 2, Z], w, th, d, yaw), rail = block([X, y - th - 0.15, Z], w * 0.9, 0.3, d * 0.82, yaw);
  const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => block(add([X, (y - th) / 2, Z], mv(Ry(yaw), [i * (w * 0.45 - 0.1), 0, j * (d * 0.41 - 0.1)])), 0.2, y - th, 0.2, yaw)), L = [top, rail, ...legs];
  return { id: o.id ?? "table", top: y, z: (cam) => cam.z([X, y, Z]), sign: blockSign(L), inside: blockIn([top]), blocks: L,
    svg(cam) { const g = legs.slice().sort((a, b) => cam.z(a.c) - cam.z(b.c)); let s = g.map((B) => blockSvg(B, { ...c, f: mixc(c.f, c.d, 0.35) }, cam, { edge: false })).join("") + blockSvg(rail, { ...c, f: mixc(c.f, c.d, 0.4), l: c.f }, cam, { edge: false }) + blockSvg(top, c, cam);
      const w0 = lineW(cam.k); for (const q of [-0.5, 0.02, 0.52]) s += taperLine([-0.97, -0.3, 0.4, 0.97].map((i) => cam.px(corner(top, i, 1, q)).slice(0, 2)), w0 * 0.5, { col: mixc(c.l, c.d, 0.55) }); return s; } };
}
export function stool(o = {}) {
  const y = o.y ?? 1.68, [X, Z] = o.at ?? [0, 0], r = o.r ?? 0.62, c = o.colours ?? WOOD, yaw = o.yaw ?? 0, seat = block([X, y - 0.09, Z], r * 2, 0.18, r * 1.7, yaw), legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => block(add([X, (y - 0.18) / 2, Z], mv(Ry(yaw), [i * (r - 0.14), 0, j * (r * 0.85 - 0.14)])), 0.17, y - 0.18, 0.17, yaw)), L = [seat, ...legs];
  const bk = mv(Ry(yaw), [0, 0, -0.45]);
  return { id: o.id ?? "stool", top: y, z: (cam) => cam.z([X + bk[0], y, Z + bk[2]]), sign: blockSign(L), inside: () => 0, svg: (cam) => legs.slice().sort((a, b) => cam.z(a.c) - cam.z(b.c)).map((B) => blockSvg(B, { ...c, f: mixc(c.f, c.d, 0.35) }, cam, { edge: false })).join("") + blockSvg(seat, c, cam) };
}
// a flight of n steps along the yaw direction; the first riser stands at z0 (hh in front of pos). down: it leads down from the top landing at pos
export function stairs(o = {}) {
  const { pos = [0, 0, 0], yaw = 0, n = 4, rise = 0.42, run = 0.9, z0 = 0.3, w = 3 } = o, c = o.colours ?? WOOD, M = Ry(yaw), at = (y, z) => add(pos, mv(M, [0, y, z])), L = [];
  for (let j = 1; j <= n; j++) { const top = (o.down ? n - j + 0 : j) * rise, za = z0 + j * run, zb = j === n ? za + run + 0.5 : za + run; if (top > 0.01) L.push(block(at(top / 2, (za + zb) / 2), w, top, zb - za, yaw)); }
  if (o.down) L.unshift(block(at(n * rise / 2, (z0 + run) / 2 - 0.7), w, n * rise, z0 + run + 1.4, yaw));
  const f = mv(M, [0, 0, 1]);
  return { id: o.id ?? "stairs", z: (cam) => (cam.z(f) > 0 ? -50 : -50), sign: () => 0, inside: blockIn(L), blocks: [], steps: L, svg: (cam) => L.slice().sort((p, q) => cam.z(p.c) - cam.z(q.c)).map((B) => blockSvg(B, c, cam)).join("") };
}
// a bed: at = [X, Z] middle of its long front edge, it stretches away behind (-z of yaw) and to both sides; y = top of the mattress; head: "L" | "R" = the side of the pillow
export function bed(o = {}) {
  const y = o.y ?? 1.5, [X, Z] = o.at ?? [0, 0], yaw = o.yaw ?? 0, L = o.length ?? 7, D = o.depth ?? 2.7, c = o.colours ?? WOOD, sheet = o.sheet ?? { f: "#e6dcc6", d: "#a8968e", l: "#f6eeda" }, q = o.head === "R" ? -1 : 1, M = Ry(yaw), at = (x, h, z) => add([X, 0, Z], mv(M, [x + (o.x ?? 0), h, z]));
  const mat = block(at(0, y - 0.24, -D / 2), L, 0.48, D, yaw), frame = block(at(0, y - 0.62, -D / 2 - 0.04), L + 0.1, 0.34, D - 0.16, yaw), hb = block(at(q * (L / 2 + 0.12), (y + 1.35) / 2, -D / 2), 0.2, y + 1.35, D + 0.1, yaw), fb = block(at(-q * (L / 2 + 0.12), (y + 0.45) / 2, -D / 2), 0.2, y + 0.45, D + 0.1, yaw), pil = [at(q * (L / 2 - 0.62), y + 0.15, -D / 2), mv(M, [0.55, 0, 0]), mv(M, [0, 0, D * 0.36]), [0, 0.2, 0]];
const id = o.id ?? "bed", one = (B, n, svg, ins) => ({ id: n, z: (cam) => cam.z(B.c), sign: blockSign([B]), inside: ins ? blockIn([B]) : () => 0, blocks: [], svg }), base = one(mat, id, (cam) => blockSvg(frame, { ...c, f: mixc(c.f, c.d, 0.4) }, cam) + blockSvg(mat, sheet, cam) + (o.pillow === false ? "" : blob([poly(ellipsoid(...pil, cam))], sheet, cam, "", { sh: 0.05 })), true);
  return { top: y, at, pillow: pil[0], parts: [base, one(hb, id + ".head", (cam) => blockSvg(hb, c, cam)), one(fb, id + ".foot", (cam) => blockSvg(fb, c, cam))], seat: { id, y, front: mv(M, [0, 0, 1]), edge: at(0, y, 0) } };   // parts -> solids of the scene; st.on = seat for who sits on it
}
const round = (at, T, M = Ry(0)) => T.map(([y, r]) => ({ c: add(at, mv(M, [0, y, 0])), a: mv(M, [r, 0, 0]), b: mv(M, [0, 0, r]) }));
const eggs = (R, cam) => R.map((q) => { const c = cam.px(q.c), a = cam.dir(q.a), b = cam.dir(q.b), k = cam.k; return Array.from({ length: 34 }, (_, i) => { const t = Math.PI * 2 * i / 34; return [c[0] + (a[0] * Math.cos(t) + b[0] * Math.sin(t)) * k, c[1] + (a[1] * Math.cos(t) + b[1] * Math.sin(t)) * k]; }); });
export function pot(o = {}) {   // handles stick out along the pot's own left and right
  const at = o.at ?? [0, 0, 0], M = Ry(o.yaw ?? 0), r = o.r ?? 0.46, h = o.h ?? 0.62, c = o.colours ?? IRON, R = round(at, [[0, r * 0.78], [0.02, r * 0.87], [0.055, r * 0.94], [0.11, r * 0.985], [h * 0.4, r * 1.02], [h * 0.8, r], [h, r * 0.98]]);
  const hy = h * 0.74, H = (S, q, up = 0) => add(at, mv(M, [(S === "L" ? 1 : -1) * (r * 0.98 + q), hy + up, 0]));
  return { id: o.id ?? "pot", above: o.above ?? "table", rings: R, z: (cam) => cam.z(add(at, [0, h / 2, 0])), grips: { L: H("L", 0.14), R: H("R", 0.14) }, r, h,
    svg(cam) {
      const w = lineW(cam.k), E = eggs(R, cam), in1 = eggs(round(at, [[h, r * 0.86]]), cam)[0], hd = (S) => { const f = mv(M, [0, 0, 0.15]), P = [add(H(S, -0.03), f), add(H(S, 0.13), mul(f, 0.95)), add(H(S, 0.17), mul(f, 0)), sub(H(S, 0.13), mul(f, 0.95)), sub(H(S, -0.03), f)].map((p) => cam.px(p).slice(0, 2)); return blob([path(tubePts(sample(P, 4), () => 0.045 * cam.k, { root: true }))], c, cam, "", { sh: 0.02, w: w * 0.85 }); };
      const z = (S) => cam.z(H(S, 0.1)) - cam.z(at), back = ["L", "R"].filter((S) => z(S) < -0.02).map(hd).join(""), front = ["L", "R"].filter((S) => z(S) >= -0.02).map(hd).join("");
      const shine = [0.2, 0.45, 0.7].map((v) => { const y = v * h, p = cam.px(add(at, [0, y, 0])); return [p[0] + r * 0.62 * cam.k * (cam.lt ?? 1), p[1]]; });
      return back + blob(chainHulls(E), c, cam, taperLine(shine, 0.07 * cam.k, { col: c.l, a: 0.4, b: 0.4, op: 0.7 })) + `<path d="${poly(E[6])}" fill="${c.l}" stroke="${INK}" stroke-width="${f1(w * 0.8)}"/><path d="${poly(in1)}" fill="${o.fill ?? "#2a2238"}" stroke="${INK}" stroke-width="${f1(w * 0.5)}"/>` + front;
    } };
}
export function bowl(o = {}) {
  const at = o.at ?? [0, 0, 0], r = o.r ?? 0.36, h = o.h ?? 0.3, c = o.colours ?? CLAY, R = round(at, [[0, r * 0.42], [h * 0.08, r * 0.6], [h * 0.22, r * 0.74], [h * 0.42, r * 0.87], [h * 0.68, r * 0.96], [h, r]]);
  return { id: o.id ?? "bowl", above: o.above ?? "table", rings: R, gap: 0.08, z: (cam) => cam.z(at), r, h, rimAt: (deg, out = 0.02) => add(at, [Math.sin(deg * D2R) * (r * 0.92 + out), h * 0.55, Math.cos(deg * D2R) * (r * 0.92 + out)]),
    svg(cam) { const w = lineW(cam.k), E = eggs(R, cam), i1 = eggs(round(at, [[h, r * 0.88]]), cam)[0]; return blob(chainHulls(E), c, cam, "", { sh: 0.04 }) + `<path d="${poly(E[5])}" fill="${c.l}" stroke="${INK}" stroke-width="${f1(w * 0.8)}"/><path d="${poly(i1)}" fill="${o.fill ?? "#a8482e"}" stroke="${INK}" stroke-width="${f1(w * 0.5)}"/>`; } };
}
void unit; void ellipsoid;
