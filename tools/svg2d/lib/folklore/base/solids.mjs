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
  const mat = block(at(0, y - 0.24, -D / 2), L, 0.48, D, yaw), frame = block(at(0, y - 0.62, -D / 2 - 0.04), L + 0.1, 0.34, D - 0.16, yaw), hb = block(at(q * (L / 2 + 0.12), (y + 1.35) / 2, -D / 2), 0.2, y + 1.35, D + 0.1, yaw), fb = block(at(-q * (L / 2 + 0.12), (y + 0.45) / 2, -D / 2), 0.2, y + 0.45, D + 0.1, yaw), pil = [at(q * (L / 2 - (o.pillowAt ?? 0.62)), y + 0.15, -D / 2), mv(M, [0.58, 0, 0]), mv(M, [0, 0, D * 0.36]), [0, 0.2, 0]];
const id = o.id ?? "bed", one = (B, n, svg, ins) => ({ id: n, z: (cam) => cam.z(B.c), sign: blockSign([B]), inside: ins ? blockIn([B]) : () => 0, blocks: [], svg }), base = one(mat, id, (cam) => blockSvg(frame, { ...c, f: mixc(c.f, c.d, 0.4) }, cam) + blockSvg(mat, sheet, cam) + (o.pillow === false ? "" : blob([poly(ellipsoid(...pil, cam))], sheet, cam, "", { sh: 0.05 })), true);
  return { top: y, at, pillow: pil[0], parts: [base, one(hb, id + ".head", (cam) => blockSvg(hb, c, cam)), one(fb, id + ".foot", (cam) => blockSvg(fb, c, cam))], flat: { id, flat: true }, seat: { id, y, front: mv(M, [0, 0, 1]), edge: at(0, y, 0) } };   // parts -> solids of the scene; st.on = seat for who sits on it, flat for who lies in it
}
// a door in its frame. at = [X, Z] middle of the free edge's post side: o.grip = where the hand works (figure x), hinge on the other side; open = deg, it swings away from who stands in front (toward +z of yaw)
//   sd = 1 | -1: the free edge lies on this side; bolt 0 = shut .. 1 = drawn back; who = () => points of the person beside it (decides what lies in front). knob = the bolt's knob, face(u, h) = a point on the near face, u hh from the hinge
export function door(o = {}) {
  const [X, Z] = o.at ?? [0, 0], yaw = o.yaw ?? 0, sd = o.sd ?? 1, w = o.w ?? 2.4, h = o.h ?? 6.7, th = 0.16, c = o.colours ?? { f: "#7c5a48", d: "#4a3034", l: "#9c7658" }, fr = o.frame ?? { f: "#5e4250", d: "#38283a", l: "#7a5a64" }, M = Ry(yaw), W = (v) => add([X, 0, Z], mv(M, v)), th0 = (o.open ?? 0), phi = yaw - sd * th0, D = Ry(phi), hinge = W([-sd * w / 2, 0, 0]), on = (u, y, z = 0) => add(hinge, mv(D, [sd * u, y, z]));
  const leaf = block(on(w / 2, h / 2 + 0.03), w - 0.04, h, th, phi), by = o.boltY ?? 3.4, back = 0.36 * (o.bolt ?? 0), P = [["postA", block(W([sd * (w / 2 + 0.16), h / 2 + 0.1, 0]), 0.3, h + 0.2, 0.36, yaw)], ["postB", block(W([-sd * (w / 2 + 0.16), h / 2 + 0.1, 0]), 0.3, h + 0.2, 0.36, yaw)], ["lintel", block(W([0, h + 0.32, 0]), w + 0.9, 0.34, 0.42, yaw)]];
  const zFor = (B) => (cam) => { const S = blockSign([B]); for (const p of o.who?.() ?? []) { const v = S(p, cam); if (v) return cam.z(p) - v * 0.6 + 1e-3 * cam.z(B.c); } return cam.z(B.c); };
  const plank = (cam, near) => { const lw = lineW(cam.k), z = near ? -th / 2 : th / 2; let s = ""; for (let i = 1; i < 5; i++) s += taperLine([0.05, h * 0.35, h * 0.7, h - 0.02].map((y) => cam.px(on(w * i / 5, y, z)).slice(0, 2)), lw * 0.7, { a: 0, b: 0, col: mixc(c.d, INK, 0.3) }); if (near) for (const y of [h * 0.17, h * 0.82]) s += blockSvg(block(on(w / 2, y, -th / 2 - 0.04), w - 0.3, 0.34, 0.08, phi), { ...c, f: mixc(c.f, c.l, 0.4) }, cam, { w: 0.7 }); return s; };
  const bolt = (cam) => blockSvg(block(on(w - 0.42, by, -th / 2 - 0.03), 0.62, 0.3, 0.06, phi), IRON, cam, { w: 0.7 }) + blockSvg(block(on(w - 0.3 - back, by, -th / 2 - 0.09), 0.9, 0.1, 0.08, phi), { ...IRON, f: IRON.l, l: "#b4b2c6" }, cam, { w: 0.7 }) + blockSvg(block(on(w - 0.52 - back, by + 0.02, -th / 2 - 0.17), 0.1, 0.13, 0.14, phi), { ...IRON, f: IRON.l }, cam, { w: 0.7 });
  const nearFace = (cam) => cam.z(mv(D, [0, 0, -1])) > 0, one = (B, id, svg, ins) => ({ id, z: zFor(B), sign: blockSign([B]), inside: ins ? blockIn([B]) : () => 0, blocks: [], svg });
  return { parts: [one(leaf, "door", (cam) => blockSvg(leaf, c, cam) + plank(cam, nearFace(cam)) + (o.bolt != null && nearFace(cam) ? bolt(cam) : ""), true), ...P.map(([id, B]) => one(B, "door." + id, (cam) => blockSvg(B, fr, cam) + (id === "postA" && o.bolt != null && cam.z(mv(M, [0, 0, -1])) > 0 ? blockSvg(block(W([sd * (w / 2 + 0.12), by, -0.22]), 0.16, 0.32, 0.12, yaw), IRON, cam, { w: 0.7 }) : "")))], knob: on(w - 0.52 - back, by + 0.02, -th / 2 - 0.22), face: (u, y) => on(u, y, -th / 2 - 0.02), normal: mv(D, [0, 0, 1]), along: mv(D, [sd, 0, 0]), w };
}
// a blanket over somebody who lies along the bed's x axis: from (x of its lower end) to edge (x of the end the hands hold), body(x) -> [half width, height over the mattress]
export function blanket(o) {
  const { y, depth: D, foot, edge, body } = o, M = Ry(o.yaw ?? 0), A = o.at ?? [0, 0], c = o.colours ?? { f: "#5c7a78", d: "#34484f", l: "#e9dfc8" }, W = (x, h, z) => add([A[0], 0, A[1]], mv(M, [x, h, z])), dir = Math.sign(edge - foot), n = 14;
  const arch = (x) => { const [b, h] = body(x), e = D / 2 + 0.06, dr = y - 0.5 + 0.035 * Math.sin(x * 5.2), S = (q) => [[q * e, dr], [q * (e + 0.03), y - 0.14], [q * e, y + 0.03], [q * Math.min(e - 0.1, b + 0.45), y + 0.09], [q * (b + 0.1), y + h * 0.55], [q * b * 0.66, y + h * 0.93]]; return [...S(1), [0, y + h], ...S(-1).reverse()].map(([z, q]) => W(x, q, z)); };
  const xs = Array.from({ length: n + 1 }, (_, i) => lerpN(foot, edge, i / n)), top = (x, z = 0) => { const [b, h] = body(x), u = Math.min(1, Math.abs(z) / (b + 0.1)); return W(x, y + h * (1 - 0.42 * u * u), z); };
  return { id: o.id ?? "blanket", top, lies: true, z: (cam) => o.over?.(cam) ?? cam.z(W((foot + edge) / 2, y, 0)), inside: () => 0, blocks: [],
    sign: (p) => { const q = mv(Ry(-(o.yaw ?? 0)), sub(p, [A[0], 0, A[1]])); return (q[0] - edge) * dir < -0.02 && !(o.low && q[1] > y + body(q[0])[1] + 0.1) ? -1 : 0; },   // low: somebody sits up out of it, what is higher than the cloth is free
    svg(cam) {
      const E = xs.map((x) => arch(x).map((p) => cam.px(p).slice(0, 2))), w = lineW(cam.k), fr = cam.z(mv(M, [0, 0, 1])) > 0, ix = (j) => (fr ? j : 12 - j), H = E.slice(1).map((e, i) => poly(hull([...E[i], ...e])));
      const strip = (a, b) => poly([...E.map((e) => e[ix(a)]), ...E.map((e) => e[ix(b)]).reverse()]), fold = [1, 3, 4, 6, 8, 9, 11, 12].map((i, k) => taperLine([E[i][ix(3)], E[i][ix(2)], E[i][ix(1)], E[i][ix(0)]].map((p) => [p[0] + (k % 3 - 1) * 0.03 * cam.k, p[1]]), w * (0.6 + 0.2 * (k % 2)), { a: 0.7, b: 0.1, col: mixc(c.d, INK, 0.35) })).join("");
      const crease = [2, 5, 7, 10].map((i) => taperLine([E[i][ix(6)], E[i][ix(5)], E[i][ix(4)]].map((p, q) => [p[0] + q * 0.05 * cam.k, p[1]]), w * 0.55, { a: 0.6, b: 0.6, col: mixc(c.d, c.f, 0.2) })).join(""), x1 = edge - dir * 0.3, a = arch(edge).map((p) => cam.px(p).slice(0, 2)), b = arch(x1).map((p) => cam.px(p).slice(0, 2)), hem = poly([...a.map((_, j) => a[ix(j)]).slice(0, 8), ...b.map((_, j) => b[ix(j)]).slice(0, 8).reverse()]);
      return blob(H, c, cam, `<path d="${strip(0, 2)}" fill="${mixc(c.f, c.d, 0.45)}"/><path d="${strip(2, 4)}" fill="${mixc(c.f, c.d, 0.18)}"/>` + fold + crease + `<path d="${hem}" fill="${c.l}" stroke="${INK}" stroke-width="${f1(w * 0.9)}" stroke-linejoin="round"/>`, { sh: 0.05 });
    } };
}
const lerpN = (a, b, u) => a + (b - a) * u;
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
