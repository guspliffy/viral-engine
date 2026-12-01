// SomeOnesCrime: "The Axeman of New Orleans" (May 1918 - Oct 1919). Set + prop + people design in the old hand-inked cel look
// (OPUS DESIGN TRIAL, 1 Dec 2026; Fable 5.2 reviews the sheets). Brief: storyboards/series/crime/axeman/SHOTS.md (S01a-S23, hook-trial C1 ids).
// Architecture = ./crime-sodder.mjs (the shared 3D helpers + the people rig below are lifted from it and changed): kit
// ./oldcel.mjs (ink) + ./oldcel3d.mjs (pinhole 3D) + ./crime-hk-rooms.mjs (lit-room kit) + ./limbs.mjs (attachedArm for every
// sleeve, attachedNeck for every neck). HANDS (Jonny 1 Dec, PR #409 rule, drawn here because 'simple' is not on this branch):
// one clean silhouette, a clear thumb, 3 short rounded lobes at most, no knuckle lines, nails or creases (simpleHand()).
// Every 3D set is fn(K, t, o) -> SVG for camera K; close-ups are fn(t, o) -> SVG in frame px with a 2D camera o.cam.
// Deterministic: seeds + h2() hashes + t only. NO LETTERING anywhere except the letter's dateline (S11): "Hell, March 13, 1919".
// No gore: no blow, no blood. THE AXEMAN never has a face (a shadowed oval under the hat brim, at most a faint glint).
// Night = deep blue-teal moonlight with warm amber lamp pools; never near-black.
import { PAL, n, lerp, clamp, mix, rng, pp, ell, g, ink, fine, shape, poly, tube, dots, glint, setInk, smooth, grain, ticks } from "./oldcel.mjs";
import { mkCam, toCam, scrK, proj, P3, L3, onScr, pth, h2, cen, vsub, vdot, vnorm, vadd, vcross, face3, card } from "./oldcel3d.mjs";
import * as R from "./crime-hk-rooms.mjs";
import { arm as wlArm } from "./crime-walls.mjs";
import { rootPoint, attachedNeck } from "./limbs.mjs";
export { mkCam };
PAL.ink = "#1e1a26";   // this episode: a blue-plum ink (process-local, set after the imports so it wins)
export const SC = {
  // New Orleans 1918-19: worn green paint, lime-washed plaster, cypress boards, iron, brass, enamel
  plaster: "#e6dcc4", plasterD: "#cbbd9e", green: "#5f8a6e", greenD: "#3f6450", greenP: "#86a88c", cypress: "#9a6a42", cypressD: "#6e4628",
  floor: "#8e5e3a", floorD: "#6a4228", trim: "#ece2cc", ceil: "#e8dcc2", iron: "#3a3a44", ironL: "#5a5a68", brass: "#d6a84a", brassH: "#fff0b0",
  enamel: "#e8eef0", enamelB: "#3a5a8a", oil: "#e8b03a", red: "#b8402e", garlic: "#f2ead2", pepper: "#c4301e", olive: "#7a8a3a",
  night: "#1c3554", moon: "#cfe4ff", moonD: "#7fa6d8", lamp: "#ffcf7a", gas: "#e6f0a8", paper: "#e9dcb8", flower: "#a8506a", leaf: "#5a7a4a",
  skin: "#efbb98", gown: "#f2ece0", party: "#ffd27a", brick: "#a85a44", brickD: "#7a3a2e", tin: "#8a96a8",
};const SK = SC.skin;
export const MODES = {
  night: { hot: "#ffd890", dark: "#1c3554", amb: 0.06, grade: "#3a6a92", amt: 0.6, glow: "#ffb35a" },     // moon + a low kerosene lamp
  moon: { hot: "#d8eaff", dark: "#1c3554", amb: 0.07, grade: "#3a6a92", amt: 0.58, glow: "#cfe4ff" },      // moonlight only
  street: { hot: "#eef4c0", dark: "#1e3a58", amb: 0.1, grade: "#36628c", amt: 0.5, glow: "#e2eea0" },     // the gas lamp
  party: { hot: "#ffd27a", dark: "#5a3448", amb: 0.14, grade: "#8a6070", amt: 0.16, glow: "#ffc070" },    // jazz night inside
  office: { hot: "#fff0b0", dark: "#22343a", amb: 0.06, grade: "#3a6060", amt: 0.5, glow: "#e8f0a0" },    // the green-shaded lamp
  morning: { hot: "#fff2d8", dark: "#7a6a80", amb: 0.3, grade: "#c8b0a0", amt: 0.1, glow: "#ffe0b0" },
  grey: { hot: "#eef0f4", dark: "#4a5670", amb: 0.26, grade: "#8a94a8", amt: 0.22, glow: "#ffffff" },
  dawn: { hot: "#ffd8b8", dark: "#5a4a7a", amb: 0.28, grade: "#b89ab8", amt: 0.22, glow: "#ffc8a0" },
};
let TT = 0;
const PI = Math.PI;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ramp = (v, a, b) => clamp((v - a) / (b - a));
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const vscale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const pxAt = (K, p) => { const c = toCam(K, p); return c[2] > 0.25 ? K.f3 / c[2] : 0; };
const circ3 = (Cn, U, V, r, k = 18, ry = r) => Array.from({ length: k }, (_, i) => { const a = i / k * 2 * PI; return vadd(vadd(Cn, U, Math.cos(a) * r), V, Math.sin(a) * ry); });
const sortB = (a, b) => [[Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])], [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])]];
const cp = (x, y, r) => `M${n(x - r)},${n(y)}a${n(r)},${n(r)} 0 1,0 ${n(2 * r)},0a${n(r)},${n(r)} 0 1,0 ${n(-2 * r)},0Z`;
const op_ = (svg, o) => svg.replace("<path", `<path opacity="${o}"`);

// ================================================================ shared 3D helpers
let WID = 0, DEPTH = 0;
const uid = (p) => `ax${p}${WID++}`;
const enter = () => { if (DEPTH++ === 0) WID = 0; };
const leave = (s) => { DEPTH--; return s; };
function bin(K) {
  const it = [];
  return {
    add(p, svg, bias = 0) { if (svg) it.push([toCam(K, p)[2] + bias, svg]); },
    card(c, bias = 0) { if (c) it.push([c.z + bias, c.svg]); },
    put(z, svg) { if (svg) it.push([z, svg]); },
    out() { return it.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(""); },
  };
}
const ink3 = R.ink3;
const Lt = (mode, pos, o = {}) => R.light(pos, { R: 2.2, k: 1, amb: MODES[mode].amb, hot: MODES[mode].hot, dark: MODES[mode].dark, gr: 420, ...o });
const fq = (K, Ls, P, nr, col, seed, o = {}) => face3(K, P, o.flat ? col : R.tone(Ls, col, P, nr), { seed, nr: o.cull === false ? null : nr, w: o.w ?? 2.4, line: o.line ?? true });
const bx = (K, Ls, a, b, col, seed, o = {}) => R.boxL(K, Ls, ...sortB(a, b), col, seed, { w: o.w ?? 2.4, ...o });
// oriented slab (door leaf, tilted hatch): corner O, edges U, V, Wv; faces culled + sorted
function slab(K, Ls, O, U, V, Wv, col, seed, o = {}) {
  const c = vadd(vadd(vadd(O, U, 0.5), V, 0.5), Wv, 0.5), F = [[O, V, Wv], [vadd(O, U), V, Wv], [O, U, Wv], [vadd(O, V), U, Wv], [O, U, V], [vadd(O, Wv), U, V]];
  return F.map(([A, e1, e2], i) => { const P = [A, vadd(A, e1), vadd(vadd(A, e1), e2), vadd(A, e2)]; let nr = vnorm(vcross(e1, e2)); if (vdot(nr, vsub(cen(P), c)) < 0) nr = nr.map((v) => -v); return [toCam(K, cen(P))[2], fq(K, Ls, P, nr, (o.cols && o.cols[i]) || col, seed + i, o), P, nr]; })
    .sort((a, b) => b[0] - a[0]).map((f) => f[1]).join("");
}
// light -> brightness for flat cards (people, small props) so they sit in the room light; never below 0.62 (faces read)
const litK = (Ls, p, lo = 0.62) => clamp(0.52 + 0.62 * R.lum(Ls, p, null), lo, 1.1);
const dimG = (svg, k) => (Math.abs(k - 1) < 0.02 ? svg : `<g style="filter:brightness(${n(k * 100) / 100})">${svg}</g>`);
let AK = 1;   // design px per screen px inside the card being built (keeps the arm ink as thick as the rest)
const cardAt = (S, K, Ls, pos, mpp, build, bias = 0, o = {}) => { const k = o.lit ?? (Ls ? litK(Ls, vadd(pos, [0, 1.1, 0]), o.lo) : 1); const c = card(K, pos, mpp, (S_, kk) => { AK = clamp(1 / kk, 0.3, 5); const s = build(S_, kk); AK = 1; return dimG(s, k); }, o); S.card(c, bias); return c; };
const decalAt = (S, K, Ls, O, U, V, mpp, build, bias = 0, o = {}) => { const d = R.decal(K, O, U, V, mpp, build, { minZ: 0.5, ...o }); if (d) S.add(O, Ls ? dimG(d.svg, litK(Ls, O, o.lo ?? 0.55)) : d.svg, bias); };
// screen projection of world point p into the design px of a card standing at pos (for an arm that must reach p)
const toCardPx = (K, pos, mpp, p) => { const a = proj(K, pos), b = proj(K, p), c = toCam(K, pos); if (!a || !b) return null; const k = K.f3 / c[2] * mpp; return [(b[0] - a[0]) / k, (b[1] - a[1]) / k]; };
// the grade: multiply everywhere except hard rings round the lights (+ a soft glow there)
function grade(K, Ls, mode, amt, holes = []) {
  const M = MODES[mode] || MODES.day; amt = amt ?? M.amt; if (amt <= 0) return "";
  const lights = R.gradeLights(K, Ls.filter((L) => L.k > 0.3)), id = uid("gr"); let mask = `<mask id="${id}"><rect width="1080" height="1920" fill="#fff"/>`, gl = "";
  lights.forEach((L, i) => { [[1.0, 0.3], [0.66, 0.6], [0.38, 1]].forEach(([rr, o], j) => { mask += shape(ell(L.x, L.y, L.r * rr, L.r * rr * 0.92, 18), "#000", { seed: 24000 + i * 7 + j, jit: L.r * 0.02, line: false }).replace("/>", ` opacity="${n(o * L.k)}"/>`); }); gl += shape(ell(L.x, L.y, L.r * 0.36, L.r * 0.33, 14), M.glow, { seed: 24050 + i, jit: L.r * 0.02, line: false }).replace("/>", ` opacity="${n(0.2 * L.k)}" style="mix-blend-mode:soft-light"/>`); });
  for (const [p, rM] of holes) { const c = toCam(K, p); if (c[2] < 0.3) continue; const q = proj(K, p), r = rM * K.f3 / c[2]; mask += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r)}" ry="${n(r * 1.3)}" fill="#000" opacity="0.9" filter="blur(${n(r * 0.25)}px)"/>`; }
  return `<defs>${mask}</mask></defs><rect width="1080" height="1920" fill="${mix("#ffffff", M.grade, clamp(amt))}" mask="url(#${id})" style="mix-blend-mode:multiply"/>` + gl;
}
const halo = (x, y, r, col, k = 1, seed = 1) => [[1, 0.1], [0.62, 0.16], [0.34, 0.26]].map(([rr, op], j) => shape(ell(x, y, r * rr, r * rr * 0.92, 18), col, { seed: seed + j, jit: r * 0.02, line: false }).replace("/>", ` opacity="${n(op * k)}" style="mix-blend-mode:screen"/>`)).join("");
const halo3 = (K, p, rM, col, k = 1, seed = 1) => { const c = toCam(K, p); if (c[2] < 0.3) return ""; const q = proj(K, p); return halo(q[0], q[1], clamp(rM * K.f3 / c[2], 6, 1400), col, k, seed); };
function beam3(K, from, to, r, col = "#eef2ff", op = 0.24) {
  const a = proj(K, from), c = toCam(K, to); if (!a || c[2] < 0.3) return "";
  const b = proj(K, to), rr = clamp(r * K.f3 / c[2], 10, 900), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
  const wedge = pp(a[0] + nx * 6, a[1] + ny * 6, b[0] + nx * rr, b[1] + ny * rr, b[0] - nx * rr, b[1] - ny * rr, a[0] - nx * 6, a[1] - ny * 6);
  return `<path d="${pth(wedge)}Z" fill="${col}" opacity="${n(op * 0.5)}" style="mix-blend-mode:screen"/>` + [[1, 0.35], [0.6, 0.5]].map(([k, o_], j) => shape(ell(b[0], b[1], rr * k, rr * k * 0.8, 16), col, { seed: 777 + j, jit: rr * 0.03, line: false }).replace("/>", ` opacity="${n(op * o_ * 2)}" style="mix-blend-mode:screen"/>`)).join("");
}
// many world segments -> one stroked path (grout, seams, clapboard, joints)
function segs3(K, S, col, wM, op = 1) {
  let d = "", zs = 0, k = 0;
  for (const [a, b] of S) { const l = L3(K, a, b); if (!l) continue; if (Math.max(l[0][0], l[1][0]) < -50 || Math.min(l[0][0], l[1][0]) > 1130 || Math.max(l[0][1], l[1][1]) < -50 || Math.min(l[0][1], l[1][1]) > 1970) continue; d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; zs += Math.max(0.3, toCam(K, lerp3(a, b, 0.5))[2]); k++; }
  return d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(clamp(wM * K.f3 / (zs / k), 0.6, 5))}" stroke-linecap="round" opacity="${op}"/>` : "";
}
// small flowers on wallpaper (screen-space sprigs at projected grid points, multiplied so the light pools show through)
function sprigs(K, Fr, u0, u1, y0, y1, d, o = {}) {
  const sp = o.sp || 0.2; let dp = "", dl = "";
  for (let j = 0, y = y0 + sp * 0.5; y < y1 - 0.03; y += sp, j++) for (let u = u0 + (j % 2 ? sp * 0.5 : 0.08); u < u1 - 0.03; u += sp) {
    const c = toCam(K, Fr.P(u, y, d)); if (c[2] < 0.3) continue; const q = scrK(K, c); if (q[0] < -30 || q[0] > 1110 || q[1] < -30 || q[1] > 1950) continue;
    const r = clamp(0.011 * K.f3 / c[2], 0.7, 12); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + 0.5; dp += cp(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, r * 0.62); }
    dl += `M${n(q[0] + r * 0.4)},${n(q[1] + r)}q${n(r * 0.5)},${n(r * 1.2)} ${n(r * 1.7)},${n(r * 1.2)}`;
  }
  const lw = n(clamp(0.004 * K.f3 / 2, 0.6, 3));
  return (dp ? `<path d="${dp}" fill="${o.col || SC.flower}" opacity="0.55" style="mix-blend-mode:multiply"/>` : "") + (dl ? `<path d="${dl}" fill="none" stroke="${o.leaf || SC.leaf}" stroke-width="${lw}" opacity="0.55"/>` : "");
}

// ================================================================ ROOM SHELL (every interior is a box: x0..x1, z0..z1, floor y0, ceiling Y)
// walls: 0 back (z1, faces -z), 1 front (z0, faces +z), 2 left (x0, faces +x), 3 right (x1, faces -x); u runs along U.
const wallsOf = (Rm) => { const { x0, x1, z0, z1 } = Rm, y = Rm.y0 || 0; return [
  { O: [x0, y, z1], U: [1, 0, 0], n: [0, 0, -1], w: x1 - x0 }, { O: [x1, y, z0], U: [-1, 0, 0], n: [0, 0, 1], w: x1 - x0 },
  { O: [x0, y, z0], U: [0, 0, 1], n: [1, 0, 0], w: z1 - z0 }, { O: [x1, y, z1], U: [0, 0, -1], n: [-1, 0, 0], w: z1 - z0 }]; };
const FrW = (W) => ({ P: (u, y, d = 0) => vadd(vadd(vadd(W.O, W.U, u), [0, y - W.O[1], 0]), W.n, d), n: W.n, U: W.U, w: W.w });
const seen = (K, W, p) => vdot(W.n, vsub(K.C, p)) > 0;
function cutWall(w, y0, y1, holes) { const hs = holes.slice().sort((a, b) => a[0] - b[0]), out = []; let u = 0; for (const [a, b, c, d] of hs) { if (a > u + 0.001) out.push([u, a, y0, y1]); if (c > y0 + 0.001) out.push([a, b, y0, c]); if (d < y1 - 0.001) out.push([a, b, d, y1]); u = b; } if (u < w - 0.001) out.push([u, w, y0, y1]); return out; }
// one covered wall piece: paper (flowers), pine (knotty boards), panel (dark grooved sheet), tile, stone, clap, plain
function cover(K, Ls, Fr, a, b, c, d, sp, seed) {
  const P = [Fr.P(a, c), Fr.P(b, c), Fr.P(b, d), Fr.P(a, d)]; let s = R.litPlane(K, Ls, P, Fr.n, sp.col, seed, { w: 2.2 }); if (!s) return "";
  const k = sp.cover, S = [];
  if (k === "paper") s += sprigs(K, Fr, a, b, c, d, 0.003, { col: sp.flower, sp: sp.sp });
  if (k === "pine" || k === "panel") { const st = k === "pine" ? 0.15 : 0.2; for (let u = a + st; u < b - 0.01; u += st) S.push([Fr.P(u, c, 0.003), Fr.P(u, d, 0.003)]); s += segs3(K, S, mix(sp.col, "#2a1a12", 0.55), 0.006, 0.8);
    if (k === "pine") for (let i = 0; i < Math.round((b - a) * (d - c) * 3); i++) { const p = Fr.P(lerp(a, b, h2(seed, i, 1)), lerp(c, d, h2(seed, i, 2)), 0.004), cc = toCam(K, p); if (cc[2] < 0.3) continue; const q = scrK(K, cc), r = clamp(0.014 * K.f3 / cc[2], 1, 16); s += shape(ell(q[0], q[1], r * 0.7, r, 9), mix(sp.col, "#4a2a18", 0.5), { seed: seed + i, w: 1.4 }); } }
  if (k === "tile") { const st = sp.st || 0.15; for (let u = a + st; u < b; u += st) S.push([Fr.P(u, c, 0.003), Fr.P(u, d, 0.003)]); for (let y = c + st; y < d; y += st) S.push([Fr.P(a, y, 0.003), Fr.P(b, y, 0.003)]); s += segs3(K, S, "#ffffff", 0.005, 0.7); }
  if (k === "stone") { let r = 0; for (let y = c; y < d; y += 0.26, r++) { S.push([Fr.P(a, y, 0.003), Fr.P(b, y, 0.003)]); for (let u = a + (r % 2) * 0.22 + 0.1 * h2(seed, r); u < b; u += 0.38 + 0.2 * h2(seed, r, u * 10)) S.push([Fr.P(u, y, 0.003), Fr.P(u, Math.min(d, y + 0.26), 0.003)]); } s += segs3(K, S, "#3e3630", 0.01, 0.75); }
  if (k === "clap") { for (let y = c + 0.18; y < d; y += 0.18) S.push([Fr.P(a, y, 0.004), Fr.P(b, y, 0.004)]); s += segs3(K, S, mix(sp.col, "#3a3a5a", 0.5), 0.008, 0.85); }
  return s;
}
// shell(K, Ls, Rm, walls[4], o): walls[i] = { col, cover, flower, wain: { h, col, cover }, holes: [[u0, u1, y0, y1]], skirt }
function shell(K, Ls, Rm, walls, o = {}) {
  const y0 = Rm.y0 || 0, Y = Rm.Y || 2.4; let s = "";
  wallsOf(Rm).forEach((W, i) => {
    const sp = walls[i] || { col: SC.paper }, Fr = FrW(W); if (!seen(K, W, Fr.P(W.w / 2, 1.2))) return;
    for (const [a, b, c, d] of cutWall(W.w, y0, Y, sp.holes || [])) {
      const wh = sp.wain ? y0 + sp.wain.h : y0;
      if (sp.wain && c < wh) s += cover(K, Ls, Fr, a, b, c, Math.min(d, wh), sp.wain, 40000 + i * 31 + Math.round(a * 10));
      if (d > wh) s += cover(K, Ls, Fr, a, b, Math.max(c, wh), d, sp, 40100 + i * 31 + Math.round(a * 10));
      if (sp.wain && c < wh && d > wh) s += fq(K, Ls, [Fr.P(a, wh - 0.02, 0.02), Fr.P(b, wh - 0.02, 0.02), Fr.P(b, wh + 0.03, 0.02), Fr.P(a, wh + 0.03, 0.02)], W.n, sp.wain.rail || SC.pineD, 40200 + i, { w: 1.6 });
      if (c <= y0 + 0.01 && sp.skirt !== false) s += fq(K, Ls, [Fr.P(a, y0, 0.015), Fr.P(b, y0, 0.015), Fr.P(b, y0 + 0.1, 0.015), Fr.P(a, y0 + 0.1, 0.015)], W.n, sp.skirt || SC.trim, 40300 + i + a, { w: 1.6 });
    }
  });
  if (o.ceil !== false) s += R.litPlane(K, o.ceilLs || Ls, [[Rm.x0, Y, Rm.z0], [Rm.x1, Y, Rm.z0], [Rm.x1, Y, Rm.z1], [Rm.x0, Y, Rm.z1]], [0, -1, 0], o.ceil || SC.ceil, 40500, { w: 2.4 });
  const fl = o.floor || "boards", FP = [[Rm.x0, y0, Rm.z0], [Rm.x1, y0, Rm.z0], [Rm.x1, y0, Rm.z1], [Rm.x0, y0, Rm.z1]];
  if (fl === "boards") s += R.boards3(K, Ls, { x0: Rm.x0, x1: Rm.x1, z0: Rm.z0, z1: Rm.z1, y: y0, w: 0.11, ax: o.floorAx || "z", up: true, col: o.floorCol || SC.floor, colD: SC.floorD, seed: 40600, seg: 0.6, knots: true, edge: 1.3, gap: 0.003, gapCol: "#3a2216" });
  else { s += R.litPlane(K, Ls, FP, [0, 1, 0], o.floorCol || "#9a948a", 40610, { w: 2 }); if (fl === "lino") { const S = [], st = 0.3; for (let x = Rm.x0 + st; x < Rm.x1; x += st) S.push([[x, y0 + 0.002, Rm.z0], [x, y0 + 0.002, Rm.z1]]); for (let z = Rm.z0 + st; z < Rm.z1; z += st) S.push([[Rm.x0, y0 + 0.002, z], [Rm.x1, y0 + 0.002, z]]); s += segs3(K, S, "#5a4a3a", 0.006, 0.5); } if (fl === "tile") { const S = [], st = 0.12; for (let x = Rm.x0 + st; x < Rm.x1; x += st) S.push([[x, y0 + 0.002, Rm.z0], [x, y0 + 0.002, Rm.z1]]); for (let z = Rm.z0 + st; z < Rm.z1; z += st) S.push([[Rm.x0, y0 + 0.002, z], [Rm.x1, y0 + 0.002, z]]); s += segs3(K, S, "#ffffff", 0.004, 0.7); } }
  return s;
}
// a braided rag rug: concentric ovals on the floor
function ragRug(K, Ls, c, rx, rz, cols, seed = 40700) { let s = ""; const N = 7; for (let i = 0; i < N; i++) { const k = 1 - i / N, P = circ3([c[0], (c[1] || 0) + 0.006 + i * 0.0005, c[2]], [1, 0, 0], [0, 0, 1], rx * k, 26, rz * k); s += fq(K, Ls, P, [0, 1, 0], cols[i % cols.length], seed + i, { w: i ? 1.2 : 2.2, cull: false }); } return s; }
// a door / window casing round a hole in a wall frame
function casing(K, Ls, Fr, u0, u1, y0, y1, o = {}) {
  const c = o.col || SC.trim, t = o.t || 0.07, d = 0.02; let s = "";
  const bar = (a, b, cc, dd, sd) => fq(K, Ls, [Fr.P(a, cc, d), Fr.P(b, cc, d), Fr.P(b, dd, d), Fr.P(a, dd, d)], Fr.n, c, sd, { w: 1.8 });
  s += bar(u0 - t, u0, y0, y1 + t, 41100) + bar(u1, u1 + t, y0, y1 + t, 41101) + bar(u0 - t, u1 + t, y1, y1 + t, 41102); if (o.sill) s += bar(u0 - t - 0.03, u1 + t + 0.03, y0 - 0.05, y0, 41103);
  const rv = (P, nr, sd) => fq(K, Ls, P, nr, mix(c, "#6a6a80", 0.15), sd, { w: 1.4 });
  const D = -(o.depth || 0.14);
  s += rv([Fr.P(u0, y0, 0), Fr.P(u0, y0, D), Fr.P(u0, y1, D), Fr.P(u0, y1, 0)], Fr.U, 41104) + rv([Fr.P(u1, y0, D), Fr.P(u1, y0, 0), Fr.P(u1, y1, 0), Fr.P(u1, y1, D)], vscale(Fr.U, -1), 41105) + rv([Fr.P(u0, y1, 0), Fr.P(u0, y1, D), Fr.P(u1, y1, D), Fr.P(u1, y1, 0)], [0, -1, 0], 41106);
  return s;
}
// a 4-panel colonial door leaf on hinge H (world), width w, height h, opening angle a (rad, toward the wall normal),
// U0 = the closed direction along the wall from the hinge, nr = the wall normal (the side it opens to)
function doorLeaf(K, Ls, H, U0, nr, w, h, a, col, seed, o = {}) {
  const U = vadd(vscale(U0, Math.cos(a) * w), nr, Math.sin(a) * w), N = vnorm(vcross([0, 1, 0], U)), T = 0.04;
  let s = slab(K, Ls, H, U, [0, h, 0], vscale(N, T), col, seed);
  const Nn = vdot(N, vsub(K.C, H)) > 0 ? N : vscale(N, -1), off = Nn === N ? T + 0.003 : -0.003, Uh = vnorm(U);
  const P = (u, y) => vadd(vadd(vadd(H, Uh, u), [0, y, 0]), N, off);
  const S = [];
  for (const [a0, a1, b0, b1] of [[0.12, 0.45, 0.12, 0.85], [0.55, 0.88, 0.12, 0.85], [0.12, 0.45, 1.05, 1.85], [0.55, 0.88, 1.05, 1.85]]) { const A = w * a0, B = w * a1, C = Math.min(h - 0.1, b0 * h / 2), D = Math.min(h - 0.1, b1 * h / 2); S.push([P(A, C), P(B, C)], [P(B, C), P(B, D)], [P(B, D), P(A, D)], [P(A, D), P(A, C)]); }
  s += segs3(K, S, mix(col, "#2a1a20", 0.5), 0.008, 0.8);
  if (o.knob !== false) { const kp = P(w - 0.07, 0.95), c = toCam(K, kp); if (c[2] > 0.3) { const q = scrK(K, c), r = clamp(0.03 * K.f3 / c[2], 2, 40), ta = (o.turn || 0) * PI * 0.4; s += shape(ell(q[0], q[1], r, r, 10), "#d8b45a", { seed: seed + 9, w: 2 }) + `<circle cx="${n(q[0] - r * 0.3 * Math.cos(ta) + r * 0.3 * Math.sin(ta))}" cy="${n(q[1] - r * 0.3)}" r="${n(r * 0.3)}" fill="#fff4c8"/>`;
    if (o.turn) s += ink(pp(q[0] - r * 0.8 * Math.cos(ta), q[1] - r * 0.8 * Math.sin(ta), q[0] + r * 0.8 * Math.cos(ta), q[1] + r * 0.8 * Math.sin(ta)), { w: Math.max(1.5, r * 0.18), col: "#6a4a20" }); } }
  return s;
}

export const setTime = (t) => { TT = +t || 0; };
function idle(seed) {
  const p = 3.1 + 1.5 * h2(seed, 1), ph = h2(seed, 2) * p, k = Math.floor((TT + h2(seed, 4) * 2) / 1.7);
  return { blink: ((TT + ph) % p) < 0.13 ? 1 : 0, breath: Math.sin(2 * PI * TT / (3.4 + 0.8 * h2(seed, 3)) + seed), sway: Math.sin(TT * 1.1 + seed * 0.7), dart: [(h2(seed, k, 5) - 0.5) * 0.3, (h2(seed, k, 6) - 0.5) * 0.12] };
}
// a face's e with the idle life folded in (an explicit e.blink / o.still wins; the boy never blinks or darts: he stares)
const lifeE = (seed, e = {}, o = {}, stare = false) => { const L = idle(seed), lk = e.look || [0, 0]; if (o.still || stare) return { ...e, back: o.back, sway: stare ? 0.3 * L.sway : 0 }; return { ...e, back: o.back, blink: e.blink ?? L.blink, look: [lk[0] + L.dart[0], lk[1] + L.dart[1]], sway: L.sway }; };
function headBase(hw, hh, sk, seed, o = {}) {
  const jw = o.jaw ?? 0.82, sks = mix(sk, "#8a4a60", 0.3); let h = "";
  for (const sd of [-1, 1]) if (!(o.turn && Math.abs(o.turn) > 0.3 && Math.sign(o.turn) === sd)) h += shape(ell(sd * hw * (0.98 - (o.turn ? Math.abs(o.turn) * 0.16 : 0)), hh * 0.04, hw * 0.16, hh * 0.21, 10), sd > 0 ? sks : sk, { seed: seed + 1 + sd, w: 2.6 }) + fine(pp(sd * hw * 1.0, -hh * 0.08, sd * hw * 1.06, hh * 0.04, sd * hw * 1.0, hh * 0.14), { w: 1.6, op: 0.6 });
  h += shape(pp(0, -hh, -hw * 0.84, -hh * 0.8, -hw, -hh * 0.12, -hw * jw, hh * 0.5, -hw * 0.5, hh * 0.95, 0, hh * 1.04, hw * 0.5, hh * 0.95, hw * jw, hh * 0.5, hw, -hh * 0.12, hw * 0.84, -hh * 0.8), sk, { seed, jit: 1.5, w: 3.4 });
  h += op_(shape(pp(hw * 0.42, -hh * 0.86, hw * 0.84, -hh * 0.8, hw, -hh * 0.12, hw * jw, hh * 0.5, hw * 0.5, hh * 0.95, hw * 0.3, hh * 0.86, hw * 0.56, hh * 0.2, hw * 0.46, -hh * 0.4), sks, { line: false }), 0.45);
  h += op_(shape(pp(-hw * 0.5, hh * 0.9, 0, hh * 1.0, hw * 0.5, hh * 0.9, hw * 0.3, hh * 0.98, 0, hh * 1.04, -hw * 0.3, hh * 0.98), sks, { line: false }), 0.5);
  if (o.bones) h += fine(pp(hw * 0.62, hh * 0.12, hw * 0.5, hh * 0.38), { w: 1.6, op: 0.45 }) + fine(pp(-hw * 0.62, hh * 0.12, -hw * 0.52, hh * 0.36), { w: 1.4, op: 0.3 });
  return h;
}
// one eye: the white, a coloured iris (clipped to the white), pupil + catch-light, the upper lid with its lash line, lashes
// at the outer corner (o.lashes), a lid crease, the lower lid; closed (blink) = a lid curve with lashes; shock = wide + small pupil
function eye2(x, y, r, e, o = {}) {
  const ry = r * 0.64, lk = e.look || [0, 0], sd = o.side || 1, lidC = o.lidCol || mix(o.sk || SK, "#8a4a60", 0.18), wht = o.white || "#f6f2ea"; let s = "";
  if (e.blink) { s += shape(pp(x - r * 1.18, y + 1, x - r * 0.6, y - ry * 1.2, x + r * 0.6, y - ry * 1.25, x + r * 1.2, y, x + r * 0.5, y + ry * 0.5, x - r * 0.5, y + ry * 0.5), lidC, { line: false }) + ink(pp(x - r * 1.15, y, x - r * 0.4, y + ry * 0.55, x + r * 0.4, y + ry * 0.55, x + r * 1.15, y), { w: r * 0.16 + 2.4, taper: 0.3 });
    for (let i = 0; i < (o.lashes || 0); i++) { const k = 0.35 + i * 0.22, px = x + sd * r * k, py = y + ry * 0.5 * (1 - k * k * 0.6); s += ink(pp(px, py, px + sd * r * 0.12, py + r * 0.28), { w: 1.6 }); }
    return s + fine(pp(x - r * 0.8, y - ry * 1.3, x, y - ry * 1.55, x + r * 0.85, y - ry * 1.25), { w: 1.4, op: 0.45 }); }
  const sh = e.shock || 0, rr = r * (1 + 0.15 * sh), lid = clamp((e.lid ?? 0.3) * (1 - sh)), yl = lerp(y - ry * 1.05, y + ry * 0.55, lid), id = uid("ey");
  const W = pp(x - rr * 1.1, y, x - rr * 0.5, y - ry * (1 + 0.3 * sh), x + rr * 0.5, y - ry * (1.02 + 0.3 * sh), x + rr * 1.12, y - ry * 0.08, x + rr * 0.5, y + ry * (0.8 + 0.2 * sh), x - rr * 0.5, y + ry * (0.78 + 0.2 * sh));
  s += `<clipPath id="${id}"><path d="${pth(W)}Z"/></clipPath>` + shape(W, wht, { w: Math.min(3, 1.4 + r * 0.05) });
  const ix = x + lk[0] * r * 0.45, iy = y + ry * 0.1 + lk[1] * ry * 0.3, ir = r * (0.52 - 0.12 * sh);
  s += `<g clip-path="url(#${id})"><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir)}" fill="${o.iris || "#6a4a30"}"/><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir * (0.5 - 0.15 * sh))}" fill="#120c0e"/><circle cx="${n(ix + ir * 0.35)}" cy="${n(iy - ir * 0.35)}" r="${n(ir * 0.22)}" fill="#ffffff"/></g>`;
  s += shape(pp(x - r * 1.22, y + 1, x - r * 0.9, y - ry * 1.5, x, y - ry * 1.75, x + r * 0.9, y - ry * 1.5, x + r * 1.24, y - ry * 0.05, x + r * 0.5, yl, x - r * 0.5, yl), lidC, { line: false });
  s += ink(pp(x - r * 1.18, y + 0.5, x - r * 0.5, yl, x + r * 0.5, yl, x + r * 1.22, y - ry * 0.12), { w: r * 0.17 + 2.2, taper: 0.3 });
  for (let i = 0; i < (o.lashes || 0); i++) { const k = 0.45 + i * 0.25, px = x + sd * r * k, py = lerp(yl, y - ry * 0.12, k * 0.9); s += ink(pp(px, py, px + sd * r * 0.22, py - r * 0.2), { w: 1.6 }); }
  s += fine(pp(x - r * 0.8, y - ry * 1.4, x, y - ry * 1.65, x + r * 0.85, y - ry * 1.35), { w: 1.4, op: 0.5 }) + fine(pp(x - r * 0.85, y + ry * 0.75, x, y + ry * 0.98, x + r * 0.9, y + ry * 0.7), { w: 1.4, op: 0.55 });
  for (let i = 1; i <= (o.bags || 0); i++) s += fine(pp(x - r * (0.9 - i * 0.1), y + ry + i * r * 0.32, x, y + ry + i * r * 0.48, x + r * (0.86 - i * 0.1), y + ry + i * r * 0.28), { w: 1.6, op: 0.7 });
  return s;
}
function faceF(e, hw, hh, seed, o = {}) {
  const lk = e.look || [0, 0], er = o.er || hw * 0.2, ex = hw * 0.37, ey = o.ey ?? -hh * 0.06, br = e.brow || 0, sk = o.sk || SK, skS = mix(sk, "#8a4a60", 0.32); let h = "";
  // cheek shading under the cheekbone (both sides, deeper on the shadow side), blush
  h += op_(shape(ell(hw * 0.56, hh * 0.34, hw * 0.24, hh * 0.13, 10), skS, { line: false }), 0.35) + op_(shape(ell(-hw * 0.56, hh * 0.34, hw * 0.2, hh * 0.1, 10), skS, { line: false }), 0.18);
  if (o.blush) for (const sd of [-1, 1]) h += op_(shape(ell(sd * hw * 0.56, hh * 0.3, hw * 0.17, hh * 0.09, 10), "#e88a8a", { line: false }), 0.45);
  for (const sd of [-1, 1]) {
    h += eye2(sd * ex + lk[0] * 3, ey, er, e, { side: sd, sk, lashes: o.lashes || 0, bags: o.bags ?? 1, iris: o.iris, white: o.white, lidCol: o.lidCol });
    const bi = [sd * ex * 0.35, ey - er * 1.75 + (br < 0 ? -er * 0.5 : br > 0 ? er * 0.35 : 0)], bm = [sd * ex, ey - er * 2.1], bo = [sd * ex * 1.62, ey - er * 1.72 + (br < 0 ? er * 0.5 : 0)], bw_ = (o.browW || 5) * 1.7;
    h += tube(pp(bi[0], bi[1], bm[0], bm[1], bo[0], bo[1]), [bw_, bw_ * 0.95, bw_ * 0.35], o.browCol || PAL.ink, { line: false }) + fine(pp(bi[0] + sd * 3, bi[1] + 2, bi[0] + sd * 6, bi[1] - 4), { w: 1.4, col: o.browCol || PAL.ink, op: 0.7 });
  }
  // the nose: a bridge line on the shadow side, the tip with a shadow side, nostrils
  const ny = hh * 0.27, nx = lk[0] * 6;
  h += fine(pp(hw * 0.07, ey + er * 0.4, hw * 0.1 + nx * 0.5, ny - hh * 0.06), { w: 1.8, op: 0.6 });
  h += shape(pp(nx - hw * 0.12, ny - hh * 0.04, nx - hw * 0.17, ny + hh * 0.06, nx - hw * 0.07, ny + hh * 0.11, nx, ny + hh * 0.09, nx + hw * 0.07, ny + hh * 0.11, nx + hw * 0.17, ny + hh * 0.06, nx + hw * 0.12, ny - hh * 0.04), mix(sk, "#ffffff", 0.12), { seed: seed + 9, w: 2.2 });
  h += op_(shape(pp(nx + hw * 0.02, ny - hh * 0.03, nx + hw * 0.12, ny - hh * 0.04, nx + hw * 0.17, ny + hh * 0.06, nx + hw * 0.07, ny + hh * 0.11, nx + hw * 0.02, ny + hh * 0.08), skS, { line: false }), 0.55);
  for (const sd of [-1, 1]) h += shape(ell(nx + sd * hw * 0.06, ny + hh * 0.085, hw * 0.035, hh * 0.018, 6), mix(skS, "#2a1018", 0.4), { line: false });
  // lips (an upper lip, a fuller lower lip with a highlight), the philtrum, the chin
  const my = o.my ?? hh * 0.58, m = e.mouth || "line", mx = lk[0] * 5, lip = o.lip || mix(sk, "#b8505a", 0.42), lipD = mix(lip, "#4a1020", 0.3), lw = hw * (m === "tight" ? 0.2 : 0.25);
  h += fine(pp(mx - hw * 0.04, ny + hh * 0.13, mx - hw * 0.05, my - hh * 0.06), { w: 1.4, op: 0.4 }) + fine(pp(mx + hw * 0.04, ny + hh * 0.13, mx + hw * 0.05, my - hh * 0.06), { w: 1.4, op: 0.4 });
  if (m === "grin") h += grinMouth(mx, my, hw, hh, lip, seed + 10, o); else if (m === "o" || m === "open") {
    const ow = m === "o" ? hw * 0.12 : hw * 0.2, oh = m === "o" ? hh * 0.11 : hh * 0.15;
    h += shape(ell(mx, my + oh * 0.4, ow + 4, oh + 4, 10), lip, { seed: seed + 10, w: 2.4 }) + shape(ell(mx, my + oh * 0.4, ow, oh, 10), PAL.mouth, { seed: seed + 11, w: 1.6 });
    if (m === "open") h += poly(pp(mx - ow * 0.7, my - oh * 0.4, mx + ow * 0.7, my - oh * 0.4, mx + ow * 0.6, my - oh * 0.15, mx - ow * 0.6, my - oh * 0.15), "#f6f2ea", { line: false });
  } else {
    const cu = m === "smile" ? -6 : m === "tight" ? 2 : 1;
    h += shape(pp(mx - lw, my + cu, mx - lw * 0.4, my - hh * 0.05, mx, my - hh * 0.03, mx + lw * 0.4, my - hh * 0.05, mx + lw, my + cu, mx, my + 1), lipD, { seed: seed + 10, w: 1.6 });
    if (m !== "tight") h += shape(pp(mx - lw * 0.9, my + cu + 1, mx, my + hh * 0.09, mx + lw * 0.9, my + cu + 1, mx, my + 2), lip, { seed: seed + 12, w: 1.6 }) + ink(pp(mx - lw * 0.3, my + hh * 0.05, mx + lw * 0.2, my + hh * 0.05), { w: 2, col: mix(lip, "#ffffff", 0.4), op: 0.7 });
    h += ink(pp(mx - lw - 1, my + cu, mx - lw * 0.4, my + 2 + (m === "smile" ? 4 : 0), mx, my + 2 + (m === "smile" ? 5 : 0), mx + lw * 0.4, my + 2 + (m === "smile" ? 4 : 0), mx + lw + 1, my + cu), { seed: seed + 13, w: m === "tight" ? 3.4 : 2.6 });
    if (m === "smile") for (const sd of [-1, 1]) h += fine(pp(mx + sd * (lw + 4), my - 10, mx + sd * (lw + 8), my - 2), { w: 1.6, op: 0.6 });
  }
  h += fine(pp(mx - hw * 0.12, hh * 0.82, mx, hh * 0.86, mx + hw * 0.12, hh * 0.82), { w: 1.4, op: 0.4 });
  if (o.lines) for (const sd of [-1, 1]) h += fine(pp(sd * hw * 0.2, ny + hh * 0.06, sd * hw * 0.3, my - 2, sd * hw * 0.28, my + hh * 0.1), { w: 1.6, op: 0.45 });
  return h;
}
// hair helpers: a mass, strand lines that follow it, a highlight sheen
const hairBack = (hw, hh, col, seed, low = 0.5) => shape(pp(-hw * 1.04, hh * 0.15, -hw * 1.06, -hh * 0.5, -hw * 0.62, -hh * 1.06, 0, -hh * 1.13, hw * 0.62, -hh * 1.06, hw * 1.06, -hh * 0.5, hw * 1.04, hh * 0.15, hw * 0.7, hh * low, 0, hh * (low + 0.08), -hw * 0.7, hh * low), col, { seed, jit: 2, w: 3.4 }) + strands((u) => pp(-hw * 0.9 + u * hw * 1.8, -hh * 1.0, -hw * 0.95 + u * hw * 1.9, hh * low * 0.9), mix(col, "#000000", 0.35), seed + 50, 7) + sheen(hw, hh, col, seed);
// the back of a head: ears either side (drawn under the back hair), so the hair-less nape never reads as a blank face
const backEars = (hw, hh, seed) => [-1, 1].map((sd) => shape(ell(sd * hw * 1.04, -hh * 0.05, hw * 0.2, hh * 0.28, 10), mix(SK, "#a05040", 0.12), { seed: seed + sd, w: 2.4 })).join("");
const strands = (pts, col, seed, k = 5) => { let s = ""; for (let i = 0; i < k; i++) s += ink(pts(i / (k - 1)), { seed: seed + i, w: 2, col: typeof col === "function" ? col(i / (k - 1)) : col, op: 0.7 }); return s; };
const sheen = (hw, hh, col, seed, y = -0.78) => op_(shape(pp(-hw * 0.55, -hh * (y - 0.05) * -1, -hw * 0.2, -hh * (-y + 0.14), hw * 0.25, -hh * (-y + 0.12), hw * 0.55, -hh * (-y + 0.02), hw * 0.3, -hh * (-y + 0.06), -hw * 0.2, -hh * (-y + 0.08)), mix(col, "#ffffff", 0.35), { line: false, seed }), 0.55);
function winView(K, Ls, Fr, u0, u1, y0, y1, view, o = {}) {
  const G = [Fr.P(u0, y0, -0.06), Fr.P(u1, y0, -0.06), Fr.P(u1, y1, -0.06), Fr.P(u0, y1, -0.06)], gq = P3(K, G); if (!gq || !seen(K, Fr, cen(G))) return "";
  const id = uid("wv"); let s = `<clipPath id="${id}"><path d="${pth(gq)}Z"/></clipPath><g clip-path="url(#${id})"><path d="${pth(gq)}Z" fill="${o.sky || "#a9cde9"}"/>${view ? view(K) : ""}<path d="${pth(gq)}Z" fill="#ffffff" opacity="0.08"/></g>`;
  const um = (u0 + u1) / 2, ym = (y0 + y1) / 2, S = [[Fr.P(um, y0, -0.05), Fr.P(um, y1, -0.05)], [Fr.P(u0, ym, -0.05), Fr.P(u1, ym, -0.05)]];
  s += segs3(K, S, SC.trim, 0.03, 1) + casing(K, Ls, Fr, u0, u1, y0, y1, { sill: true, depth: 0.06 });
  if (o.curtain) { const cc = o.curtain, sw = o.t != null ? 0.03 * Math.sin(o.t * 0.9) + 0.015 * Math.sin(o.t * 2.1) : 0, open = (o.open ?? 0.25) + sw * 0.3; for (const [a, b] of [[u0 - 0.15, u0 + (u1 - u0) * open], [u1 - (u1 - u0) * open, u1 + 0.15]]) { const P = [Fr.P(a, y1 + 0.12, 0.06), Fr.P(b, y1 + 0.12, 0.06), Fr.P(b + (a < u0 ? -0.04 : 0.04) + sw, y0 - 0.2, 0.07 + Math.abs(sw)), Fr.P(a + sw * 0.6, y0 - 0.2, 0.07)]; s += fq(K, Ls, P, Fr.n, cc, 55100 + a * 10, { w: 2 }); const F = []; for (let k = 1; k < 4; k++) { const u = lerp(a, b, k / 4); F.push([Fr.P(u, y1 + 0.1, 0.065), Fr.P(u + (a < u0 ? -0.02 : 0.02) * k + sw * (0.6 + 0.1 * k), y0 - 0.18, 0.075)]); } s += segs3(K, F, mix(cc, "#2a1a30", 0.45), 0.006, 0.8); }
    s += fq(K, Ls, [Fr.P(u0 - 0.2, y1 + 0.1, 0.05), Fr.P(u1 + 0.2, y1 + 0.1, 0.05), Fr.P(u1 + 0.2, y1 + 0.16, 0.05), Fr.P(u0 - 0.2, y1 + 0.16, 0.05)], Fr.n, "#c9a46a", 55120, { w: 1.6 }); }
  return s;
}
// screen-space falling snow / blowing leaves (deterministic from t)
function flakes(t, k = 70, o = {}) { const { col = "#ffffff", seed = 55200, speed = 90, r0 = 3, leaves = false } = o; let s = "";
  for (let i = 0; i < k; i++) { const x = (h2(seed, i) * 1180 + (leaves ? t * 160 : Math.sin(t * 0.8 + i) * 20)) % 1180 - 50, y = (h2(seed, i, 2) * 2000 + t * speed * (0.6 + h2(seed, i, 3))) % 2000 - 40, r = r0 * (0.6 + 1.2 * h2(seed, i, 4));
    s += leaves ? g(shape(pp(-r * 3, 0, 0, -r * 1.6, r * 3, 0, 0, r * 1.6), ["#d8682a", "#f2a03a", "#a8402a"][i % 3], { seed: seed + i, w: 1.4 }), { x, y, r: (t * 90 + i * 37) % 360 }) : `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${col}" opacity="0.85"/>`; }
  return s; }
// patchwork top of a quilt (rows x cols squares)
function patchTop(K, Ls, x0, x1, z0, z1, y, cols, seed) { let s = ""; const nx = 3, nz = 5; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = lerp(x0, x1, i / nx), b = lerp(x0, x1, (i + 1) / nx), c = lerp(z0, z1, j / nz), d = lerp(z0, z1, (j + 1) / nz); s += fq(K, Ls, [[a, y, c], [b, y, c], [b, y, d], [a, y, d]], [0, 1, 0], cols[(i + j * 2) % cols.length], seed + i * 7 + j, { w: 1.2 }); }
  const T = []; for (let i = 1; i < nx; i++) T.push([[lerp(x0, x1, i / nx) - 0.012, y + 0.002, z0], [lerp(x0, x1, i / nx) - 0.012, y + 0.002, z1]]); for (let j = 1; j < nz; j++) T.push([[x0, y + 0.002, lerp(z0, z1, j / nz) - 0.012], [x1, y + 0.002, lerp(z0, z1, j / nz) - 0.012]]); return s + segs3(K, T, "#f8f4ea", 0.003, 0.7); }
// a single bed (head at z1): frame, headboard, mattress, quilt (o.stripped = bare mattress), pillow, occupant card
const flick = (t, seed = 0) => 0.92 + 0.05 * Math.sin(t * 7.3 + seed) * Math.sin(t * 2.3 + seed * 0.7) + 0.03 * Math.sin(t * 17.1 + seed);
function motes(K, t, C, R, N = 26, seed = 59000, col = "#fff4d0") {
  let a = "", b = "";
  for (let i = 0; i < N; i++) { const H = 2 * R[1], p = [C[0] + (h2(seed, i, 1) - 0.5) * 2 * R[0] + 0.04 * Math.sin(t * 0.37 + i * 1.7), C[1] - R[1] + ((h2(seed, i, 2) * H - t * 0.025 * (0.5 + h2(seed, i, 5))) % H + H) % H, C[2] + (h2(seed, i, 3) - 0.5) * 2 * R[2] + 0.04 * Math.cos(t * 0.29 + i)];
    const c = toCam(K, p); if (c[2] < 0.3) continue; const q = proj(K, p); if (!q || q[0] < -10 || q[0] > 1090 || q[1] < -10 || q[1] > 1930) continue; const r = clamp(0.0035 * K.f3 / c[2], 0.9, 4.5);
    if (((h2(seed, i, 7) + t * 0.35) % 1) < 0.55) a += cp(q[0], q[1], r); else b += cp(q[0], q[1], r * 0.8); }
  return (a ? `<path d="${a}" fill="${col}" opacity="0.75"/>` : "") + (b ? `<path d="${b}" fill="${col}" opacity="0.35"/>` : "");
}
function floorShadow(K, c, rx, rz, op = 0.3) { let s = ""; for (const [k, o] of [[1.35, 0.4], [1, 1]]) { const P = P3(K, circ3([c[0], (c[1] || 0) + 0.004, c[2]], [1, 0, 0], [0, 0, 1], rx * k, 16, rz * k)); if (P) s += `<path d="${pth(P)}Z" fill="#1a1030" opacity="${n(op * o)}"/>`; } return s; }
function shadowRect(K, x0, x1, z0, z1, op = 0.28, y = 0.004) { let s = ""; for (const [e, o] of [[0.08, 0.45], [0.02, 1]]) { const P = P3(K, [[x0 - e, y, z0 - e], [x1 + e, y, z0 - e], [x1 + e, y, z1 + e], [x0 - e, y, z1 + e]]); if (P) s += `<path d="${pth(P)}Z" fill="#1a1030" opacity="${n(op * o)}"/>`; } return s; }

function underLit(svg, k, y0, y1, col = "#ff8a2a") {
  if (k <= 0.02) return svg; const id = uid("ul"), gid = uid("ug");
  return svg + `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(y0)}" x2="0" y2="${n(y1)}"><stop offset="0" stop-color="${col}" stop-opacity="${n(0.92 * k)}"/><stop offset="0.6" stop-color="${col}" stop-opacity="${n(0.6 * k)}"/><stop offset="1" stop-color="#ffb060" stop-opacity="${n(0.28 * k)}"/></linearGradient><mask id="${id}"><g style="filter:brightness(0) invert(1)">${svg}</g></mask></defs><rect x="-1400" y="${n(Math.min(y0, y1) - 200)}" width="2800" height="${n(Math.abs(y1 - y0) + 400)}" fill="url(#${gid})" mask="url(#${id})" style="mix-blend-mode:soft-light"/><rect x="-1400" y="${n(Math.min(y0, y1) - 200)}" width="2800" height="${n(Math.abs(y1 - y0) + 400)}" fill="url(#${gid})" mask="url(#${id})" opacity="0.4" style="mix-blend-mode:screen"/>`;
}


// ================================================================ PEOPLE (cards, design px, feet at y 0, MPP metres per px)
export const MPP = 0.0021;
// an arm: ONLY limbs.mjs attachedArm (through crime-walls arm()), ink weight kept, + small nails on the open fingers
// the hand itself (in attachedArm's hand space: wrist at 0,0, fingers toward -y, the back of the hand to us): a tapered
// palm, four separate tapered fingers (two joints each, a knuckle crease, a small nail), the thumb low on the side
// THE HAND (Jonny 1 Dec, PR #409): one clean silhouette, a clear thumb, 3 short rounded lobes, no knuckle lines, nails or
// creases. Drawn in attachedArm's hand space (wrist at 0,0, fingers toward -y). pose: open | palm | grip | point | hold.
// hold: the fist closes round a bar crossing it square to the arm at (0, -120) (limbs.barAt gives that point in the frame);
// the bar's middle is redrawn under the fingers, with contact shadows at both sides, so the grip reads solid.
function simpleHand(pose, skin, sw, o = {}) {
  const sS = mix(skin, "#4a2a50", 0.3), ik = PAL.ink, st = (w) => n(w * sw), L = (d, f = skin) => `<path d="${d}" fill="${f}" stroke="${ik}" stroke-width="${st(2.8)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const tub = (d, w) => `<path d="${d}" fill="none" stroke="${ik}" stroke-width="${n(w + 2 * 2.8 * sw)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${skin}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (pose === "hold" || pose === "grip" || pose === "point") {
    const hold = pose === "hold", d = hold ? clamp(o.barD ?? 34, 22, 90) : 40, t = -120 - d / 2, b = -120 + d / 2; let s = "";
    if (hold) s += `<rect x="-150" y="${n(t)}" width="300" height="${n(d)}" fill="${o.barFill || "#6a4a2a"}"/><path d="M-150,${n(t)}H150M-150,${n(b)}H150" stroke="${ik}" stroke-width="${st(2.6)}"/><rect x="-108" y="${n(t)}" width="20" height="${n(d)}" fill="#000" opacity="0.3"/><rect x="88" y="${n(t)}" width="20" height="${n(d)}" fill="#000" opacity="0.3"/>`;
    s += L(`M-84,10 Q-100,-60 -92,${n(t - 22)} Q-62,${n(t - 52)} -30,${n(t - 42)} Q0,${n(t - 56)} 30,${n(t - 42)} Q62,${n(t - 52)} 92,${n(t - 22)} Q102,-60 84,10 Q0,32 -84,10Z`);
    s += `<path d="M44,0 Q70,-60 66,${n(t - 26)} L88,${n(t - 22)} Q100,-60 84,10Z" fill="${sS}" opacity="0.3"/>`;
    if (pose === "point") s += tub(`M-20,${n(t - 30)} L-24,${n(t - 150)}`, 40);
    // the curled fingers across the front of the bar: one band, its lower edge three soft lobes
    s += L(`M-90,${n(t - 6)} L90,${n(t - 6)} Q98,${n(b + 6)} 74,${n(b + 18)} Q50,${n(b + 28)} 28,${n(b + 14)} Q0,${n(b + 30)} -28,${n(b + 14)} Q-50,${n(b + 28)} -74,${n(b + 18)} Q-98,${n(b + 6)} -90,${n(t - 6)}Z`);
    s += `<path d="M-70,${n(b + 6)} Q0,${n(b + 16)} 70,${n(b + 6)}" fill="none" stroke="${sS}" stroke-width="${st(5)}" opacity="0.35"/>`;
    return s + tub(`M-78,-30 Q-112,${n(b + 10)} -66,${n(b + 6)} L-34,${n(b + 2)}`, 42);
  }
  const palm = pose === "palm", sp = palm ? 0.6 : 1;
  let s = `<path d="M-70,-26 Q-128,-56 ${n(-142 - 10 * sp)},-116 Q-150,-150 -122,-152 Q-98,-146 -86,-96 Z" fill="${skin}" stroke="${ik}" stroke-width="${st(2.8)}" stroke-linejoin="round"/>`;
  s += L(`M-78,10 C-92,-50 -94,-120 -86,-158 Q${n(-90 - 8 * sp)},-214 -54,-216 Q-30,-214 -27,-178 Q-24,-236 2,-238 Q30,-236 30,-180 Q${n(34)},-218 ${n(60 + 6 * sp)},-214 Q${n(88 + 6 * sp)},-206 84,-156 C92,-110 88,-40 76,10 Q0,30 -78,10Z`);
  return s + `<path d="M46,4 C70,-50 74,-110 64,-160 L84,-156 C92,-110 88,-40 76,10Z" fill="${sS}" opacity="0.28"/>`;
}
export function arm(root, hand, o = {}) {
  const r = rootPoint(root), dx = hand.x - r.x, dy = hand.y - r.y, len = Math.hypot(dx, dy), k = clamp(o.scale ?? 0.2, 0.15, Math.max(0.15, len / 300));
  let s = wlArm(root, hand, { skin: SK, ...o, pose: "open", scale: k, inkW: (o.inkW ?? 3.2) * (o.frame ? 1 : AK) });
  const pose = o.pose || "open", cut = s.indexOf('<path d="M-72,-40'); if (cut < 0) return s;
  const m = /stroke-width="([\d.]+)"/.exec(s), sw = m ? +m[1] / 3 : 1, a = Math.atan2(dx, -dy), want = o.side != null ? -o.side : (hand.x > 540 ? -1 : 1);
  const mir = o.mirror ?? (Math.abs(Math.cos(a)) > 0.3 ? Math.sign(-Math.cos(a)) !== want : Math.sin(a) < 0);
  let nn = "";
  if (o.stain) nn += `<path d="M-70,${n(o.stain * 1)}l30,-26 22,30 30,-34 24,36 34,-22 6,150q-90,40 -176,-6z" fill="#5a1418" opacity="0.92"/><path d="M-84,${n(o.stain - 6)}l34,-30 26,34 30,-38 28,40 40,-26" fill="none" stroke="${mix(o.sleeve || "#888888", "#ffffff", 0.5)}" stroke-width="7" stroke-linejoin="round"/><path d="M-40,${n(o.stain + 60)}q30,40 10,90M20,${n(o.stain + 40)}q20,50 50,60" fill="none" stroke="#3a0c10" stroke-width="6" opacity="0.6"/>`;
  return s.slice(0, cut) + (mir ? `<g transform="scale(-1,1)">` : "<g>") + simpleHand(pose, o.handCol || o.skin || SK, sw, { barD: o.bar ? o.bar.d / k : 34, barFill: o.bar && o.bar.fill }) + "</g>" + nn + "</g>";
}
// a bent arm: the upper arm (a sleeve tube, shoulder -> elbow) + arm() from the elbow (the forearm + the hand)
export function arm2(root, elbow, hand, o = {}) {
  const len = Math.hypot(hand.x - elbow.x, hand.y - elbow.y), k = clamp(o.scale ?? 0.2, 0.15, Math.max(0.15, len / 300)), w = 236 * k;
  return tube(pp(root.x, root.y, lerp(root.x, elbow.x, 0.55), lerp(root.y, elbow.y, 0.55), elbow.x, elbow.y), [w * 1.12, w * 1.04, w], o.sleeve || "#7a5a4a", { seed: o.seed || 51900, w: 3 }) + (o.garter ? (() => { const q = [lerp(root.x, elbow.x, 0.42), lerp(root.y, elbow.y, 0.42)], dx = elbow.x - root.x, dy = elbow.y - root.y, L_ = Math.hypot(dx, dy) || 1, nx = -dy / L_ * w * 0.56, ny = dx / L_ * w * 0.56; return ink(pp(q[0] - nx, q[1] - ny, q[0] + dx / L_ * 4, q[1] + dy / L_ * 4, q[0] + nx, q[1] + ny), { w: w * 0.16, col: o.garter, taper: 0.02 }); })() : "") + arm(elbow, hand, o) + elbowFolds(root, elbow, hand, w, o.sleeve || "#7a5a4a");
}
function elbowFolds(r, e, h, w, col) { const ux = e.x - r.x, uy = e.y - r.y, L = Math.hypot(ux, uy) || 1, vx = h.x - e.x, vy = h.y - e.y, M = Math.hypot(vx, vy) || 1, c = mix(col, "#1a1030", 0.5); let s = "";
  for (const [k, q] of [[-0.16, 0.42], [-0.05, 0.3], [0.08, 0.36]]) { const cx = e.x + (k < 0 ? ux / L * k * L : vx / M * k * M), cy = e.y + (k < 0 ? uy / L * k * L : vy / M * k * M), nx = k < 0 ? -uy / L : -vy / M, ny = k < 0 ? ux / L : vx / M; s += `<path d="M${n(cx - nx * w * q)},${n(cy - ny * w * q)} Q${n(cx + (ux / L) * w * 0.12)},${n(cy + (uy / L) * w * 0.12)} ${n(cx + nx * w * q * 0.6)},${n(cy + ny * w * q * 0.6)}" fill="none" stroke="${c}" stroke-width="${n(clamp(w * 0.035, 1.2, 4))}" stroke-linecap="round" opacity="0.6"/>`; }
  return s; }
// a patterned cloth shape: fill + a clipped pattern (quilt diamonds, dots, stripes, plaid, small flowers) + ink + folds
function cloth(pts, fill, o = {}) {
  const d = smooth(o.jit ? pts.map(([x, y], i) => [x + (h2(o.seed || 1, i) - 0.5) * 2 * o.jit, y + (h2(o.seed || 1, i, 2) - 0.5) * 2 * o.jit]) : pts, true), path = "M" + d.map((q) => `${n(q[0])},${n(q[1])}`).join("L") + "Z";
  let s = `<path d="${path}" fill="${fill}"/>`; const pt = o.pat;
  if (pt) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of d) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    const id = uid("ct"), gp = pt.gap || 26, a = pt.a || mix(fill, "#000000", 0.25), b = pt.b || mix(fill, "#ffffff", 0.4); let p = "";
    if (pt.kind === "quilt") { let dd = ""; for (let x = x0 - (y1 - y0); x < x1 + (y1 - y0); x += gp) dd += `M${n(x)},${n(y0)}l${n(y1 - y0)},${n(y1 - y0)}M${n(x)},${n(y0)}l${n(-(y1 - y0))},${n(y1 - y0)}`; p = `<path d="${dd}" fill="none" stroke="${a}" stroke-width="2" opacity="0.7"/>`; let dt = ""; for (let y = y0, j = 0; y < y1; y += gp / 2, j++) for (let x = x0 + (j % 2 ? gp / 2 : 0); x < x1; x += gp) dt += cp(x, y + gp / 2, 1.6); p += `<path d="${dt}" fill="${b}" opacity="0.8"/>`; }
    else if (pt.kind === "dots") { let dt = ""; for (let y = y0, j = 0; y < y1; y += gp * 0.7, j++) for (let x = x0 + (j % 2 ? gp / 2 : 0); x < x1; x += gp) dt += cp(x, y, pt.r || 3.2); p = `<path d="${dt}" fill="${b}" opacity="0.9"/>`; }
    else if (pt.kind === "stripe") { let dd = ""; if (pt.h) for (let y = y0; y < y1; y += gp) dd += `M${n(x0)},${n(y)}H${n(x1)}`; else for (let x = x0; x < x1; x += gp) dd += `M${n(x)},${n(y0)}V${n(y1)}`; p = `<path d="${dd}" fill="none" stroke="${a}" stroke-width="${pt.w || gp * 0.4}" opacity="0.75"/>`; }
    else if (pt.kind === "plaid") { let dd = "", de = ""; for (let x = x0; x < x1; x += gp) { dd += `M${n(x)},${n(y0)}V${n(y1)}`; de += `M${n(x + gp * 0.55)},${n(y0)}V${n(y1)}`; } for (let y = y0; y < y1; y += gp) { dd += `M${n(x0)},${n(y)}H${n(x1)}`; de += `M${n(x0)},${n(y + gp * 0.55)}H${n(x1)}`; } p = `<g transform="rotate(${pt.ang ?? -5} ${n((x0 + x1) / 2)} ${n((y0 + y1) / 2)})"><path d="${dd}" fill="none" stroke="${a}" stroke-width="${n(gp * 0.34)}" opacity="0.5"/><path d="${de}" fill="none" stroke="${b}" stroke-width="2" opacity="0.75"/></g>`; }
    else if (pt.kind === "floral") { let dp = "", dc = ""; for (let y = y0, j = 0; y < y1; y += gp * 0.8, j++) for (let x = x0 + (j % 2 ? gp / 2 : 0); x < x1; x += gp) { for (let q = 0; q < 4; q++) dp += cp(x + Math.cos(q * PI / 2 + j) * 3.4, y + Math.sin(q * PI / 2 + j) * 3.4, 2.4); dc += cp(x, y, 1.5); } p = `<path d="${dp}" fill="${a}" opacity="0.85"/><path d="${dc}" fill="${b}"/>`; }
    s += `<clipPath id="${id}"><path d="${path}"/></clipPath><g clip-path="url(#${id})">${p}</g>`;
  }
  return s + (o.line === false ? "" : ink(d, { w: o.w ?? 3.4, seed: o.seed || 1, closed: true, raw: true }));
}
const foldsV = (x0, x1, y0, y1, k, seed, sway = 0, op = 0.5) => { let s = ""; for (let i = 0; i < k; i++) { const u = (i + 0.5) / k, a = lerp(x0, x1, u) * 0.55, b = lerp(x0, x1, u) + sway * (0.5 + u); s += fine(pp(a, lerp(y0, y1, 0.12 + 0.2 * h2(seed, i)), lerp(a, b, 0.6), lerp(y0, y1, 0.6), b, y1 - 6), { seed: seed + i, w: 1.8, op }); } return s; };

// ---- THE CAST's heads. One parametric head: skull + ears (headBase), the face (faceF: eyes with lids + lashes + iris,
// brows, nose, lips; mouths incl. the gap-tooth "grin"), then the hair by style, age lines, the fire's under-light.
const HD = {
  grocer: { hw: 61, hh: 77, hair: "#2e2624", style: "short", seed: 61000, bags: 2, iris: "#3a2a20", mous: 1, grey: 1, bones: true, age: 1, sk: "#e2ab84", jaw: 0.9, lipK: 0.3 },
  wife: { hw: 53, hh: 69, hair: "#2a2026", style: "braid", seed: 61100, lashes: 2, bags: 1, iris: "#4a3020", age: 1, sk: "#e8b48e", lipK: 0.46, jaw: 0.8 },
  mother: { hw: 54, hh: 70, hair: "#6a3a26", style: "pin", seed: 61200, lashes: 2, bags: 1, iris: "#4a6a52", lipK: 0.5, jaw: 0.8 },
  father: { hw: 60, hh: 76, hair: "#3a2a26", style: "side", seed: 61300, bags: 1, iris: "#4a3a2a", mous: 1, sk: "#eab894", jaw: 0.87, lipK: 0.3 },
  neighbor: { hw: 58, hh: 74, hair: "#7a5a40", style: "side", seed: 61400, bags: 1, iris: "#3a4a5a", specs: true, sk: "#f0c4a2", jaw: 0.84, lipK: 0.32, age: 1 },
  girl: { hw: 49, hh: 60, hair: "#6a3a26", style: "braids", seed: 61500, lashes: 2, bags: 0, iris: "#4a6a52", blush: true, lipK: 0.45, jaw: 0.77, browW: 3 },
  boy: { hw: 47, hh: 57, hair: "#3a2a26", style: "cow", seed: 61600, bags: 0, iris: "#4a3626", blush: true, freckles: true, lipK: 0.36, jaw: 0.78, browW: 3.2, cow: 0.6 },
  police: { hw: 60, hh: 76, hair: "#4a3a30", style: "cap", seed: 61700, bags: 1, iris: "#3a4a5a", mous: 1, sk: "#ecb898", jaw: 0.9, lipK: 0.28, age: 1 },
  editor: { hw: 57, hh: 74, hair: "#9a9088", style: "visor", seed: 61800, bags: 2, iris: "#3a4a3a", specs: true, age: 2, sk: "#eec4a6", jaw: 0.84, lipK: 0.26 },
  newsboy: { hw: 50, hh: 61, hair: "#7a4a2a", style: "flat", seed: 61900, bags: 0, iris: "#4a3626", blush: true, freckles: true, lipK: 0.36, jaw: 0.8, browW: 3.4 },
  oct: { hw: 53, hh: 69, hair: "#9a929a", style: "long", seed: 62000, lashes: 1, bags: 2, iris: "#5a4030", age: 2, sk: "#ecc0a2", lipK: 0.36, jaw: 0.8 },
  axeman: { hw: 64, hh: 80, hair: "#1a1820", style: "faceless", seed: 62100, sk: "#3a3444" },
  // the crowd + the band (mid-ground; the same rig, simpler dress)
  manA: { hw: 58, hh: 74, hair: "#2a2024", style: "side", seed: 62200, bags: 1, iris: "#3a2a20", mous: 1, sk: "#c88a64", jaw: 0.86, lipK: 0.3 },
  manB: { hw: 58, hh: 74, hair: "#5a4030", style: "short", seed: 62300, bags: 0, iris: "#3a4a5a", sk: "#f0c4a2", jaw: 0.84, lipK: 0.3 },
  womanA: { hw: 52, hh: 68, hair: "#2a2026", style: "bob", seed: 62400, lashes: 2, bags: 0, iris: "#4a3020", sk: "#b87a5a", lipK: 0.55, jaw: 0.78, blush: true },
  womanB: { hw: 52, hh: 68, hair: "#c8904a", style: "waves", seed: 62500, lashes: 2, bags: 0, iris: "#4a6a8a", lipK: 0.55, jaw: 0.78, blush: true },
};
function grinMouth(mx, my, hw, hh, lip, seed, o = {}) {
  const k = o.grinK ?? 1, w = hw * 0.36 * (0.8 + 0.2 * k), hg = hh * 0.22 * k, top = (x) => my - hg * (0.02 + 0.3 * ((x - mx) / w) ** 2);
  let s = shape(pp(mx - w, top(mx - w), mx - w * 0.5, top(mx - w * 0.5), mx, top(mx), mx + w * 0.5, top(mx + w * 0.5), mx + w, top(mx + w), mx + w * 0.66, my + hg * 0.62, mx, my + hg, mx - w * 0.66, my + hg * 0.62), PAL.mouth, { seed, w: 2.6 });
  s += shape(ell(mx, my + hg * 0.72, w * 0.42, hg * 0.24, 9), "#c8586a", { line: false });
  // the upper teeth, one by one; the two front ones stand apart (the gap) when o.gap
  const tw = w * 0.25, gp = o.gap ? tw * 0.34 : tw * 0.06;
  for (const [i, x0, x1] of [[2, mx - gp / 2 - tw * 1.9, mx - gp / 2 - tw * 1.06], [3, mx + gp / 2 + tw * 1.06, mx + gp / 2 + tw * 1.9], [0, mx - gp / 2 - tw, mx - gp / 2], [1, mx + gp / 2, mx + gp / 2 + tw]]) { const th = hg * (i < 2 ? 0.46 : 0.34), y0 = Math.max(top(x0), top(x1)) - 1; s += shape(pp(x0, y0, x1, y0, x1 + 0.5, y0 + th * 0.7, x1 - 2.5, y0 + th, x0 + 2.5, y0 + th, x0 - 0.5, y0 + th * 0.7), "#f8f4ec", { seed: seed + 3 + i, w: 1.4 }); }
  s += ink(pp(mx - w - 2, top(mx - w) - 1, mx - w * 0.5, top(mx - w * 0.5) - 1, mx, top(mx) - 1, mx + w * 0.5, top(mx + w * 0.5) - 1, mx + w + 2, top(mx + w) - 1), { seed: seed + 1, w: 3, col: mix(lip, "#4a1020", 0.45) });
  s += ink(pp(mx - w * 0.5, my + hg * 1.12, mx, my + hg * 1.2, mx + w * 0.5, my + hg * 1.12), { w: 2.4, col: lip, op: 0.8 });
  for (const sd of [-1, 1]) s += fine(pp(mx + sd * (w + 5), top(mx + w) - 9, mx + sd * (w + 10), top(mx + w) + 2, mx + sd * (w + 5), top(mx + w) + 12), { w: 1.8, op: 0.6 });
  return s;
}
const capPts = (hw, hh, line) => pp(-hw * 1.04, -hh * 0.02, -hw * 1.05, -hh * 0.6, -hw * 0.62, -hh * 1.07, 0, -hh * 1.15, hw * 0.62, -hh * 1.07, hw * 1.05, -hh * 0.6, hw * 1.04, -hh * 0.04, ...line);
export function head(who, e = {}) {
  const d = HD[who], { hw, hh, hair, seed } = d, sk = d.sk || SK, hd = mix(hair, "#000000", 0.38), sw = (e.sway || 0) * 3, st = d.style, lip = mix(sk, "#b8505a", d.lipK ?? 0.42); let h = "";
  if (st === "faceless") return axHead(hw, hh, seed, e);
  // --- hair behind the skull
  if (st === "waves") { h += shape(pp(-hw * 1.1, -hh * 0.6, -hw * 1.28 + sw, hh * 0.5, -hw * 1.2 + sw, hh * 1.18, -hw * 0.6, hh * 1.3, hw * 0.6, hh * 1.3, hw * 1.2 + sw, hh * 1.18, hw * 1.28 + sw, hh * 0.5, hw * 1.1, -hh * 0.6, 0, -hh * 1.16), mix(hair, "#000000", 0.12), { seed, jit: 2, w: 3.4 }); for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) h += shape(ell(sd * hw * (1.22 - i * 0.24) + sw, hh * (1.14 + 0.06 * (i % 2)), hw * 0.2, hh * 0.17, 9), hair, { seed: seed + 3 + i + sd, w: 2.4 }) + fine(ell(sd * hw * (1.22 - i * 0.24) + sw, hh * 1.14, hw * 0.1, hh * 0.08, 7).slice(0, 5), { w: 1.6, col: hd }); }
  if (st === "braids") for (const sd of [-1, 1]) { const ax = pp(sd * hw * 0.92, hh * 0.1, sd * hw * 1.12 + sw * 0.5, hh * 0.9, sd * hw * 1.02 + sw, hh * 1.9); h += tube(ax, [hw * 0.4, hw * 0.42, hw * 0.3], hair, { seed: seed + 3 + sd, w: 3 }); for (let i = 0; i < 6; i++) { const y = hh * (0.3 + i * 0.26), x = sd * hw * (0.97 + 0.1 * Math.sin(i)) + sw * i / 6; h += fine(pp(x - hw * 0.17, y, x, y + hh * 0.1, x + hw * 0.17, y), { w: 1.8, col: hd, op: 0.8 }); } h += shape(pp(sd * hw * 1.02 + sw - 22, hh * 1.84, sd * hw * 1.02 + sw, hh * 1.92, sd * hw * 1.02 + sw + 22, hh * 1.84, sd * hw * 1.02 + sw + 18, hh * 2.06, sd * hw * 1.02 + sw, hh * 1.98, sd * hw * 1.02 + sw - 18, hh * 2.06), "#c83a3a", { seed: seed + 6 + sd, w: 2.2 }) + tube(pp(sd * hw * 1.02 + sw, hh * 2.0, sd * hw * 1.0 + sw * 1.3, hh * 2.3), [hw * 0.22, 4], hair, { seed: seed + 8 + sd, w: 2.4 }); }
  if (st === "braid") { const bx_ = hw * 0.62 + sw * 0.6, ax = pp(hw * 0.3, -hh * 0.2, bx_ + hw * 0.4, hh * 0.9, bx_ + hw * 0.3 + sw, hh * 2.1, bx_ + hw * 0.2 + sw * 1.6, hh * 2.9); h += tube(ax, [hw * 0.5, hw * 0.46, hw * 0.38, hw * 0.26], hair, { seed: seed + 3, w: 3 }); for (let i = 0; i < 9; i++) { const u = 0.18 + i * 0.09, x = lerp(bx_ + hw * 0.38, bx_ + hw * 0.22 + sw * 1.5, u), y = hh * (0.6 + u * 2.3); h += fine(pp(x - hw * 0.15, y, x, y + hh * 0.09, x + hw * 0.15, y - 2), { w: 1.8, col: mix(hair, "#ffffff", 0.18), op: 0.8 }); } h += shape(pp(bx_ + hw * 0.08 + sw * 1.6, hh * 2.86, bx_ + hw * 0.36 + sw * 1.6, hh * 2.86, bx_ + hw * 0.3 + sw * 1.6, hh * 2.98, bx_ + hw * 0.14 + sw * 1.6, hh * 2.98), "#e8dcc0", { seed: seed + 6, w: 2 }) + tube(pp(bx_ + hw * 0.22 + sw * 1.6, hh * 2.98, bx_ + hw * 0.2 + sw * 2, hh * 3.2), [hw * 0.2, 4], hair, { seed: seed + 8, w: 2.4 }); }
  if (st === "long") { const P = pp(-hw * 1.08, -hh * 0.7, -hw * 1.3 + sw, hh * 0.6, -hw * 1.36 + sw * 1.4, hh * 1.7, -hw * 0.9 + sw, hh * 1.86, -hw * 0.4, hh * 1.2, hw * 0.4, hh * 1.2, hw * 0.9 + sw, hh * 1.86, hw * 1.36 + sw * 1.4, hh * 1.7, hw * 1.3 + sw, hh * 0.6, hw * 1.08, -hh * 0.7, 0, -hh * 1.16); h += shape(P, mix(hair, "#000000", 0.1), { seed, jit: 2, w: 3.4 }); for (const sd of [-1, 1]) h += strands((u) => pp(sd * hw * (0.8 + u * 0.3), -hh * 0.5, sd * hw * (1.1 + u * 0.2) + sw, hh * 0.7, sd * hw * (1.0 + u * 0.3) + sw * 1.4, hh * 1.7), (u) => (u > 0.4 && u < 0.7 ? "#4a4048" : mix(hair, "#ffffff", 0.25)), seed + 40 + sd, 5); }
  if (st === "pin") h += shape(ell(0, -hh * 1.08, hw * 0.5, hh * 0.3, 11), hair, { seed: seed + 2, w: 3 }) + strands((u) => pp(-hw * 0.4 + u * hw * 0.8, -hh * 1.3, -hw * 0.3 + u * hw * 0.6, -hh * 0.95), hd, seed + 3, 4) + (d.age < 2 ? ink(pp(hw * 0.2, -hh * 1.3, hw * 0.5, -hh * 1.12), { w: 3, col: "#c9a64a" }) : "");
  if (st === "bob") h += shape(pp(-hw * 1.12, -hh * 0.6, -hw * 1.22 + sw, hh * 0.56, -hw * 0.9 + sw, hh * 0.74, hw * 0.9 + sw, hh * 0.74, hw * 1.22 + sw, hh * 0.56, hw * 1.12, -hh * 0.6, 0, -hh * 1.16), hair, { seed, jit: 2, w: 3.4 }) + strands((u) => pp((u < 0.5 ? -1 : 1) * hw * (1.02 + 0.1 * u), -hh * 0.2, (u < 0.5 ? -1 : 1) * hw * (1.1 + 0.06 * u) + sw, hh * 0.62), hd, seed + 3, 6);
  if (st === "curls") for (let i = 0; i < 9; i++) { const a = PI * (0.08 + i / 8 * 0.84), x = -Math.cos(a) * hw * 1.12 + sw * 0.4, y = -Math.sin(a) * hh * 0.86 - hh * 0.1 + (i === 0 || i === 8 ? hh * 0.5 : 0); h += shape(ell(x, y, hw * 0.3, hh * 0.27, 9), i % 2 ? hair : mix(hair, "#000000", 0.14), { seed: seed + 3 + i, w: 2.6 }); }
  h += headBase(hw, hh, sk, seed, { jaw: d.jaw, bones: d.bones, turn: e.back ? 0 : e.turn });
  if (e.back) {
    // a 3/4 back view (e.turn): the far cheek, brow, nose tip, open mouth + chin show past the hair on that side
    if (e.turn) { const sd = e.turn > 0 ? 1 : -1, P = pp(sd * hw * 0.60, -hh * 0.4, sd * hw * 1.14, -hh * 0.34, sd * hw * 1.26, -hh * 0.08, sd * hw * 1.23, hh * 0.04, sd * hw * 1.43, hh * 0.24, sd * hw * 1.26, hh * 0.33, sd * hw * 1.29, hh * 0.44, sd * hw * 1.22, hh * 0.56, sd * hw * 1.26, hh * 0.68, sd * hw * 1.14, hh * 0.9, sd * hw * 0.60, hh * 1.0, sd * hw * 0.50, 0);
      h += shape(P, sk, { seed: seed + 60, w: 3 }) + (e.fire ? op_(shape(P, "#ff9a4a", { line: false }), 0.7 * clamp(e.fire)).replace("/>", ' style="mix-blend-mode:multiply"/>') : "");
      h += ink(pp(sd * hw * 1.02, -hh * 0.16, sd * hw * 1.22, -hh * 0.12), { w: 4, seed: seed + 61 }) + ink(pp(sd * hw * 1.06, -hh * 0.02, sd * hw * 1.18, 0), { w: 2.4, seed: seed + 62 });
      if (e.mouth === "open" || e.mouth === "o") h += shape(pp(sd * hw * 1.02, hh * 0.46, sd * hw * 1.28, hh * 0.42, sd * hw * 1.24, hh * 0.62, sd * hw * 1.06, hh * 0.6), "#4a1a22", { seed: seed + 63, w: 2 }); else h += ink(pp(sd * hw * 1.06, hh * 0.52, sd * hw * 1.26, hh * 0.5), { w: 2.4, seed: seed + 63 });
      if (d.mous) h += shape(pp(sd * hw * 0.96, hh * 0.34, sd * hw * 1.30, hh * 0.32, sd * hw * 1.34, hh * 0.44, sd * hw * 1.02, hh * 0.44), mix(hair, "#8a8088", 0.3), { seed: seed + 64, w: 2.2 }); }
    h += backEars(hw, hh, seed + 7) + g(hairBack(hw, hh, hair, seed + 5, st === "short" || st === "side" || st === "cow" ? 0.72 : 0.92), { x: e.turn ? -(e.turn > 0 ? 1 : -1) * hw * 0.22 : 0 });
    if (st === "pin") h += shape(ell(0, -hh * 0.2, hw * 0.46, hh * 0.36, 11), mix(hair, "#ffffff", 0.06), { seed: seed + 8, w: 3 }) + strands((u) => pp(-hw * 0.34, -hh * (0.4 - u * 0.4), 0, -hh * (0.5 - u * 0.44), hw * 0.34, -hh * (0.4 - u * 0.4)), hd, seed + 9, 4);
    if (st === "cow") h += cowlick(hw, hh, hair, hd, seed, sw, d.cow ?? 0.8);
    if (st === "hat") h += hat(hw, hh, seed, true);
    if (st === "cap" || st === "visor" || st === "flat") h += capHat(st, hw, hh, seed, true, sw);
    if (st === "braid") h += tube(pp(0, -hh * 0.4, sw * 0.5, hh * 0.9, sw, hh * 2.4), [hw * 0.5, hw * 0.44, hw * 0.3], hair, { seed: seed + 70, w: 3 }) + [0, 1, 2, 3, 4, 5].map((i) => fine(pp(-hw * 0.16 + sw * i / 6, hh * (0.1 + i * 0.36), sw * i / 6, hh * (0.2 + i * 0.36), hw * 0.16 + sw * i / 6, hh * (0.1 + i * 0.36)), { w: 1.8, col: mix(hair, "#ffffff", 0.2) })).join("");
    if (st === "long") h += shape(pp(-hw * 1.1, -hh * 0.5, -hw * 1.24 + sw, hh * 1.7, 0, hh * 1.9 + sw, hw * 1.24 + sw, hh * 1.7, hw * 1.1, -hh * 0.5), hair, { seed: seed + 71, w: 3.2 }) + strands((u) => pp(-hw + u * 2 * hw, -hh * 0.6, -hw * 1.1 + u * 2.2 * hw + sw, hh * 1.7), (u) => (u > 0.3 && u < 0.6 ? "#4a4048" : mix(hair, "#ffffff", 0.3)), seed + 72, 6);
    if (d.grey) for (const sd of [-1, 1]) h += ink(pp(sd * hw * 0.98, -hh * 0.4, sd * hw * 0.94, hh * 0.1), { w: 5, col: "#a8a0a0", op: 0.8 });
    return h;
  }
  const trn = clamp(e.turn || 0, -1, 1);
  h += g(faceF(e, hw, hh, seed + 10, { sk, blush: d.blush, bags: d.bags ?? 0, lashes: d.lashes || 0, iris: d.iris, lip, lines: d.age > 1 || !!d.mous, browW: d.browW ?? (d.lashes ? 2.1 : 4.2), bones: d.bones, gap: d.gap, grinK: e.grinK, my: d.mous ? hh * 0.66 : undefined }), { x: trn * hw * 0.42, sx: 1 - 0.2 * Math.abs(trn) });
  if (d.age) { for (const sd of [-1, 1]) for (let i = 0; i < d.age + 1; i++) h += fine(pp(sd * hw * 0.74, -hh * 0.1 + i * 7, sd * hw * 0.86, -hh * 0.06 + i * 10), { w: 1.4, op: 0.5 }); for (let i = 0; i < d.age; i++) h += fine(pp(-hw * 0.4, -hh * (0.5 - i * 0.09), 0, -hh * (0.54 - i * 0.09), hw * 0.4, -hh * (0.5 - i * 0.09)), { seed: seed + 30 + i, w: 1.6, op: 0.5 }); }
  if (d.age > 1) for (const sd of [-1, 1]) h += fine(pp(sd * hw * 0.5, hh * 0.52, sd * hw * 0.46, hh * 0.78), { w: 1.6, op: 0.5 }) + fine(pp(sd * hw * 0.2, hh * 0.06, sd * hw * 0.42, hh * 0.2, sd * hw * 0.6, hh * 0.22), { w: 1.4, op: 0.4 });
  const fx_ = trn * hw * 0.42;
  if (d.freckles) h += g(dots(-hw * 0.66, hh * 0.1, hw * 1.32, hh * 0.18, 18, { seed: seed + 11, col: "#b87050", r0: 1.5, op: 0.7 }), { x: fx_ });
  if (d.mous) h += g(shape(pp(-hw * 0.46, hh * 0.58, -hw * 0.12, hh * 0.42, 0, hh * 0.46, hw * 0.12, hh * 0.42, hw * 0.46, hh * 0.58, hw * 0.3, hh * 0.63, 0, hh * 0.55, -hw * 0.3, hh * 0.63), mix(hair, "#8a8088", 0.3), { seed: seed + 32, w: 2.6 }) + strands((u) => pp(-hw * 0.36 + u * hw * 0.72, hh * 0.46, -hw * 0.4 + u * hw * 0.8, hh * 0.6), hd, seed + 34, 6), { x: fx_ });
  // the shadow side of the face (a soft plane down the far cheek to the jaw) + a light rim on the near side
  { const sdw = trn > 0.05 ? -1 : 1, shc = mix(sk, "#6a3a70", 0.5); h += op_(shape(pp(sdw * hw * 0.6, -hh * 0.5, sdw * hw * 0.9, -hh * 0.3, sdw * hw * 0.9, hh * 0.18, sdw * hw * 0.64, hh * 0.62, sdw * hw * 0.26, hh * 0.86, sdw * hw * 0.06, hh * 0.88, sdw * hw * 0.36, hh * 0.64, sdw * hw * 0.58, hh * 0.3, sdw * hw * 0.64, -hh * 0.1), shc, { line: false }), 0.26).replace("/>", ' style="mix-blend-mode:multiply"/>') + op_(shape(pp(-sdw * hw * 0.84, -hh * 0.3, -sdw * hw * 0.9, hh * 0.1, -sdw * hw * 0.7, hh * 0.5, -sdw * hw * 0.78, hh * 0.1), "#ffffff", { line: false }), 0.16); }
  // --- the hair in front
  if (st === "pin") {
    h += shape(capPts(hw, hh, [hw * 0.9, -hh * 0.4, hw * 0.4, -hh * 0.66, hw * 0.12, -hh * 0.78, -hw * 0.3, -hh * 0.62, -hw * 0.88, -hh * 0.38]), hair, { seed: seed + 33, jit: 1.5, w: 3.4 });
    for (const sd of [-1, 1]) h += shape(ell(sd * hw * 0.52, -hh * 0.88, hw * 0.42, hh * 0.25, 11), mix(hair, "#ffffff", 0.05), { seed: seed + 35 + sd, w: 2.8 }) + fine(ell(sd * hw * 0.52, -hh * 0.88, hw * 0.24, hh * 0.12, 9).slice(0, 7), { w: 1.8, col: hd }) + strands((u) => pp(sd * hw * (0.2 + u * 0.7), -hh * 1.08, sd * hw * (0.3 + u * 0.66), -hh * 0.7), hd, seed + 37 + sd, 4);
    h += sheen(hw, hh, hair, seed + 36, -0.98) + fine(pp(hw * 0.1, -hh * 1.1, hw * 0.12, -hh * 0.78), { w: 1.6, col: hd });
    if (e.loose) for (const sd of [-1, 1]) h += ink(pp(sd * hw * 0.9, -hh * 0.4, sd * hw * 1.02 + sw, hh * 0.1, sd * hw * 0.92 + sw * 1.6, hh * 0.52), { w: 2.6, col: hair, seed: seed + 40 + sd }) + ink(pp(sd * hw * 0.8, -hh * 0.5, sd * hw * 0.96 + sw * 0.6, -hh * 0.06, sd * hw * 1.05 + sw * 1.3, hh * 0.3), { w: 2, col: hair, seed: seed + 42 + sd });
  } else if (st === "short" || st === "side") {
    const part = st === "side";
    h += shape(capPts(hw, hh, part ? [hw * 0.92, -hh * 0.42, hw * 0.5, -hh * 0.6, hw * 0.1, -hh * 0.52, -hw * 0.4, -hh * 0.74, -hw * 0.9, -hh * 0.4] : [hw * 0.88, -hh * 0.44, hw * 0.3, -hh * 0.7, 0, -hh * 0.6, -hw * 0.3, -hh * 0.7, -hw * 0.86, -hh * 0.42]), hair, { seed: seed + 33, jit: 1.5, w: 3.4 });
    h += strands((u) => pp(-hw * 0.8 + u * hw * 1.5, -hh * 1.02, -hw * 0.7 + u * hw * 1.5 + (part ? 14 : 6), -hh * 0.66), hd, seed + 35, 7) + sheen(hw, hh, hair, seed + 36, -0.94);
    if (part) h += fine(pp(-hw * 0.42, -hh * 1.1, -hw * 0.36, -hh * 0.76), { w: 1.8, col: hd }) + tube(pp(-hw * 0.3, -hh * 0.9, hw * 0.3, -hh * 0.78, hw * 0.62 + sw, -hh * 0.5), [hw * 0.34, hw * 0.3, 6], hair, { seed: seed + 38, w: 2.6 });
    if (d.grey) for (const sd of [-1, 1]) h += ink(pp(sd * hw * 0.99, -hh * 0.52, sd * hw * 0.96, -hh * 0.12), { w: 5, col: "#b0a8a8", op: 0.85 }) + ink(pp(sd * hw * 0.86, -hh * 0.72, sd * hw * 0.84, -hh * 0.46), { w: 2.4, col: "#b0a8a8", op: 0.7 });
  } else if (st === "cow") {
    h += shape(capPts(hw, hh, [hw * 0.9, -hh * 0.4, hw * 0.62, -hh * 0.52, hw * 0.44, -hh * 0.4, hw * 0.2, -hh * 0.56, -hw * 0.02, -hh * 0.42, -hw * 0.3, -hh * 0.6, -hw * 0.56, -hh * 0.46, -hw * 0.9, -hh * 0.36]), hair, { seed: seed + 33, jit: 1.5, w: 3.4 });
    h += strands((u) => pp(-hw * 0.8 + u * hw * 1.6, -hh * 1.04, -hw * 0.74 + u * hw * 1.5 + 8, -hh * 0.6), hd, seed + 35, 8) + sheen(hw, hh, hair, seed + 36, -0.9) + cowlick(hw, hh, hair, hd, seed, sw, d.cow ?? 0.8);
  } else if (st === "waves") {
    h += shape(capPts(hw, hh, [hw * 0.96, -hh * 0.2, hw * 0.74, -hh * 0.56, hw * 0.2, -hh * 0.5, -hw * 0.3, -hh * 0.74, -hw * 0.92, -hh * 0.3]), hair, { seed: seed + 33, jit: 1.5, w: 3.4 });
    h += shape(pp(-hw * 0.5, -hh * 1.0, -hw * 0.1, -hh * 1.24, hw * 0.5, -hh * 1.2, hw * 0.86, -hh * 0.9, hw * 0.8, -hh * 0.54, hw * 0.3, -hh * 0.6, -hw * 0.2, -hh * 0.76), mix(hair, "#ffffff", 0.06), { seed: seed + 34, w: 3 }) + strands((u) => pp(-hw * 0.3 + u * hw * 0.3, -hh * (1.04 + u * 0.12), hw * (0.2 + u * 0.3), -hh * (1.14 - u * 0.1), hw * (0.6 + u * 0.2), -hh * (0.86 - u * 0.2)), hd, seed + 35, 5) + sheen(hw, hh, hair, seed + 36, -1.04);
    for (const sd of [-1, 1]) h += strands((u) => pp(sd * hw * (0.9 + u * 0.1), -hh * 0.4, sd * hw * (1.1 + u * 0.12) + sw, hh * 0.3, sd * hw * (1.0 + u * 0.2) + sw, hh * 0.9), hd, seed + 40 + sd, 3);
  } else if (st === "braids") {
    h += shape(capPts(hw, hh, [hw * 0.9, -hh * 0.3, hw * 0.5, -hh * 0.66, 0, -hh * 0.84, -hw * 0.5, -hh * 0.66, -hw * 0.9, -hh * 0.3]), hair, { seed: seed + 33, jit: 1.5, w: 3.4 }) + fine(pp(0, -hh * 1.14, 0, -hh * 0.84), { w: 2, col: hd });
    for (const sd of [-1, 1]) h += strands((u) => pp(sd * hw * 0.06, -hh * (1.1 - u * 0.2), sd * hw * (0.5 + u * 0.3), -hh * (0.86 - u * 0.2), sd * hw * 0.98, -hh * (0.3 - u * 0.2)), hd, seed + 35 + sd, 5); h += sheen(hw, hh, hair, seed + 36, -0.96);
  } else if (st === "bob") {
    h += shape(capPts(hw, hh, [hw * 0.98, -hh * 0.3, hw * 0.8, -hh * 0.34, hw * 0.4, -hh * 0.36, 0, -hh * 0.34, -hw * 0.4, -hh * 0.36, -hw * 0.8, -hh * 0.34, -hw * 0.98, -hh * 0.3]), hair, { seed: seed + 33, jit: 1.5, w: 3.4 }) + strands((u) => pp(-hw * 0.8 + u * hw * 1.6, -hh * 1.0, -hw * 0.82 + u * hw * 1.64, -hh * 0.4), hd, seed + 35, 9) + sheen(hw, hh, hair, seed + 36, -0.9);
    h += shape(pp(hw * 0.34, -hh * 1.06, hw * 0.1, -hh * 1.3, hw * 0.4, -hh * 1.16, hw * 0.7, -hh * 1.32, hw * 0.52, -hh * 1.04, hw * 0.42, -hh * 1.1), "#d84a4a", { seed: seed + 39, w: 2.4 });
  } else if (st === "curls") {
    for (let i = 0; i < 5; i++) h += shape(ell(-hw * 0.72 + i * hw * 0.36, -hh * (0.62 + 0.12 * Math.sin(i * 1.6)), hw * 0.26, hh * 0.24, 9), i % 2 ? mix(hair, "#ffffff", 0.07) : hair, { seed: seed + 33 + i, w: 2.6 }) + fine(ell(-hw * 0.72 + i * hw * 0.36, -hh * 0.62, hw * 0.12, hh * 0.1, 7).slice(0, 5), { w: 1.6, col: hd });
    h += shape(pp(-hw * 0.2, -hh * 1.12, -hw * 0.56, -hh * 1.42, -hw * 0.1, -hh * 1.24, 0, -hh * 1.3, hw * 0.1, -hh * 1.24, hw * 0.56, -hh * 1.42, hw * 0.2, -hh * 1.12, 0, -hh * 1.08), "#7fa8d8", { seed: seed + 39, w: 2.4 });
  } else if (st === "braid" || st === "long") {
    h += shape(capPts(hw, hh, [hw * 0.94, -hh * 0.26, hw * 0.5, -hh * 0.62, 0, -hh * 0.8, -hw * 0.5, -hh * 0.62, -hw * 0.94, -hh * 0.26]), hair, { seed: seed + 33, jit: 1.5, w: 3.4 }) + fine(pp(0, -hh * 1.14, 0, -hh * 0.8), { w: 2, col: hd });
    for (const sd of [-1, 1]) h += strands((u) => pp(sd * hw * 0.06, -hh * (1.1 - u * 0.2), sd * hw * (0.5 + u * 0.3), -hh * (0.86 - u * 0.2), sd * hw * 0.98, -hh * (0.3 - u * 0.2)), (u) => (st === "long" && u > 0.3 && u < 0.6 ? "#4a4048" : hd), seed + 35 + sd, 5);
    h += sheen(hw, hh, hair, seed + 36, -0.96);
    if (st === "long") for (const sd of [-1, 1]) h += shape(pp(sd * hw * 0.9, -hh * 0.4, sd * hw * 1.12 + sw, hh * 0.3, sd * hw * 1.14 + sw * 1.3, hh * 1.2, sd * hw * 0.96 + sw * 1.3, hh * 1.3, sd * hw * 0.86, hh * 0.4), hair, { seed: seed + 74 + sd, w: 2.6 }) + strands((u) => pp(sd * hw * (0.9 + u * 0.2), -hh * 0.3, sd * hw * (1.0 + u * 0.14) + sw * 1.3, hh * 1.2), (u) => (u > 0.5 ? "#4a4048" : mix(hair, "#ffffff", 0.3)), seed + 76 + sd, 3);
  } else if (st === "cap" || st === "visor" || st === "flat") {
    h += shape(capPts(hw, hh, [hw * 0.9, -hh * 0.5, hw * 0.3, -hh * 0.66, -hw * 0.3, -hh * 0.66, -hw * 0.88, -hh * 0.46]), hair, { seed: seed + 33, jit: 1.5, w: 3.4 });
    if (d.grey || d.age > 1) for (const sd of [-1, 1]) h += ink(pp(sd * hw * 0.99, -hh * 0.5, sd * hw * 0.96, -hh * 0.12), { w: 5, col: "#c8c0b8", op: 0.85 });
    h += capHat(st, hw, hh, seed, false, sw);
  } else if (st === "hat") h += hat(hw, hh, seed, false);
  // loose wisps at the temples + a flyaway on the crown (they sway with the head)
  if (d.specs) { const sx_ = trn * hw * 0.42, ey = -hh * 0.06, er = hw * 0.2; for (const sd of [-1, 1]) h += ink(ell(sx_ + sd * hw * 0.37 * (1 - 0.16 * Math.abs(trn)), ey, er * 1.45, er * 1.25, 14), { w: 3, closed: true, col: "#5a4a3a", seed: seed + 80 + sd }) + `<ellipse cx="${n(sx_ + sd * hw * 0.37 - er * 0.5)}" cy="${n(ey - er * 0.5)}" rx="${n(er * 0.35)}" ry="${n(er * 0.2)}" fill="#ffffff" opacity="0.55"/>`; h += ink(pp(sx_ - hw * 0.12, ey - 3, sx_, ey - 7, sx_ + hw * 0.12, ey - 3), { w: 2.6, col: "#5a4a3a" }) + (Math.abs(trn) < 0.3 ? ink(pp(-hw * 0.66, ey - 4, -hw * 1.0, ey - 10), { w: 2.4, col: "#5a4a3a" }) + ink(pp(hw * 0.66, ey - 4, hw * 1.0, ey - 10), { w: 2.4, col: "#5a4a3a" }) : ""); }
  if (e.bandage) { const bw_ = "#f6f4ee", bs = "#c8ccd8"; h += shape(pp(-hw * 1.06, -hh * 0.62, -hw * 0.5, -hh * 0.84, hw * 0.5, -hh * 0.84, hw * 1.06, -hh * 0.62, hw * 1.08, -hh * 0.3, hw * 0.5, -hh * 0.46, -hw * 0.5, -hh * 0.46, -hw * 1.08, -hh * 0.3), bw_, { seed: seed + 90, w: 3 }) + fine(pp(-hw * 0.9, -hh * 0.5, 0, -hh * 0.66, hw * 0.9, -hh * 0.5), { w: 1.6, col: bs, op: 0.9 }) + fine(pp(-hw * 0.7, -hh * 0.72, hw * 0.4, -hh * 0.6), { w: 1.4, col: bs, op: 0.8 }) + shape(pp(-hw * 1.02, -hh * 0.56, -hw * 1.2, -hh * 0.2, -hw * 1.04, hh * 0.12, -hw * 0.82, -hh * 0.3), bw_, { seed: seed + 91, w: 2.6 }) + fine(pp(-hw * 1.08, -hh * 0.3, -hw * 0.94, -hh * 0.1), { w: 1.4, col: bs }); }
  if (st !== "hat" && st !== "cap" && st !== "visor" && st !== "flat") { for (const sd of [-1, 1]) h += ink(pp(sd * hw * 0.84, -hh * 0.44, sd * hw * 0.99 + sw, -hh * 0.2, sd * hw * 0.93 + sw * 1.4, hh * 0.04), { w: 1.7, col: hair, seed: seed + 50 + sd, op: 0.9 }) + ink(pp(sd * hw * 0.76, -hh * 0.54, sd * hw * 0.92 + sw * 0.6, -hh * 0.34, sd * hw * 1.01 + sw, -hh * 0.12), { w: 1.3, col: hd, seed: seed + 52 + sd, op: 0.7 });
    h += ink(pp(-hw * 0.1, -hh * 1.1, hw * 0.04 + sw, -hh * 1.24, hw * 0.22 + sw * 2, -hh * 1.2), { w: 1.4, col: hair, seed: seed + 54, op: 0.8 }) + ink(pp(hw * 0.3, -hh * 1.04, hw * 0.44 + sw, -hh * 1.16, hw * 0.6 + sw * 2, -hh * 1.08), { w: 1.2, col: hair, seed: seed + 55, op: 0.7 }); }
  // the fire from below: warm planes under the jaw, the cheeks, the nose, the brow ridges; a cool shade on the brow above
  if (e.fire) { const k = clamp(e.fire), wm = (P, o_) => op_(shape(P, "#ff9a4a", { line: false }), n(o_ * k)).replace("/>", ' style="mix-blend-mode:multiply"/>') + op_(shape(P, "#ffd070", { line: false }), n(o_ * k * 0.3)).replace("/>", ' style="mix-blend-mode:screen"/>');
    h += wm(pp(-hw * 0.78, hh * 0.34, -hw * 0.5, hh * 0.9, 0, hh * 1.0, hw * 0.5, hh * 0.9, hw * 0.78, hh * 0.34, hw * 0.45, hh * 0.66, 0, hh * 0.8, -hw * 0.45, hh * 0.66), 0.6) + wm(pp(-hw * 0.82, hh * 0.1, -hw * 0.5, hh * 0.22, -hw * 0.3, hh * 0.5, -hw * 0.62, hh * 0.52), 0.4) + wm(pp(hw * 0.82, hh * 0.1, hw * 0.5, hh * 0.22, hw * 0.3, hh * 0.5, hw * 0.62, hh * 0.52), 0.32) + wm(ell(0, hh * 0.39, hw * 0.17, hh * 0.05, 8), 0.7) + wm(ell(-hw * 0.37, -hh * 0.3, hw * 0.24, hh * 0.05, 8), 0.5) + wm(ell(hw * 0.37, -hh * 0.3, hw * 0.24, hh * 0.05, 8), 0.5);
    h += op_(shape(pp(-hw * 0.8, -hh * 0.78, 0, -hh * 0.96, hw * 0.8, -hh * 0.78, hw * 0.96, -hh * 0.36, hw * 0.5, -hh * 0.46, 0, -hh * 0.5, -hw * 0.5, -hh * 0.46, -hw * 0.96, -hh * 0.36), "#6a5ab0", { line: false }), n(0.5 * k)).replace("/>", ' style="mix-blend-mode:multiply"/>'); }
  return h;
}
// hats over a head: the police peaked cap (navy crown, a black peak with a shine, a plain brass badge), the editor's green
// celluloid eyeshade (a band + a see-through visor that greens the brow), the newsboy's tweed flat cap
function capHat(st, hw, hh, seed, back, sw = 0) {
  let s = "";
  if (st === "cap") {
    s += shape(pp(-hw * 1.08, -hh * 0.6, -hw * 1.22, -hh * 1.12, -hw * 0.6, -hh * 1.36, hw * 0.6, -hh * 1.36, hw * 1.22, -hh * 1.12, hw * 1.08, -hh * 0.6), "#26304e", { seed: seed + 60, w: 3.4 }) + shape(pp(-hw * 1.1, -hh * 0.62, hw * 1.1, -hh * 0.62, hw * 1.1, -hh * 0.82, -hw * 1.1, -hh * 0.82), "#1a2038", { seed: seed + 61, w: 2.4 }) + ink(pp(-hw * 1.08, -hh * 0.74, hw * 1.08, -hh * 0.74), { w: 2.4, col: "#c9a64a", op: 0.8 });
    if (!back) s += shape(pp(-hw * 0.96, -hh * 0.62, 0, -hh * 0.66, hw * 0.96, -hh * 0.62, hw * 0.7, -hh * 0.38, 0, -hh * 0.32, -hw * 0.7, -hh * 0.38), "#121420", { seed: seed + 62, w: 2.6 }) + ink(pp(-hw * 0.5, -hh * 0.46, 0, -hh * 0.42, hw * 0.4, -hh * 0.46), { w: 3, col: "#6a7090", op: 0.8 }) + shape(pp(-hw * 0.16, -hh * 1.2, hw * 0.16, -hh * 1.2, hw * 0.2, -hh * 1.0, 0, -hh * 0.9, -hw * 0.2, -hh * 1.0), SC.brass, { seed: seed + 63, w: 2.2 }) + `<circle cx="${n(-hw * 0.05)}" cy="${n(-hh * 1.1)}" r="${n(hw * 0.05)}" fill="#fff4c8"/>`;
  } else if (st === "visor") {
    s += shape(pp(-hw * 1.04, -hh * 0.6, hw * 1.04, -hh * 0.6, hw * 1.02, -hh * 0.76, -hw * 1.02, -hh * 0.76), "#2a5a3a", { seed: seed + 60, w: 2.4 });
    if (!back) s += `<path d="${pth(pp(-hw * 1.0, -hh * 0.62, hw * 1.0, -hh * 0.62, hw * 1.2, -hh * 0.34, 0, -hh * 0.22, -hw * 1.2, -hh * 0.34))}Z" fill="#3a9a5a" opacity="0.45"/>` + ink(pp(-hw * 1.2, -hh * 0.34, 0, -hh * 0.22, hw * 1.2, -hh * 0.34), { w: 3, col: "#1a4a2a" }) + ink(pp(-hw * 1.0, -hh * 0.62, -hw * 1.2, -hh * 0.34), { w: 2.4, col: "#1a4a2a" }) + ink(pp(hw * 1.0, -hh * 0.62, hw * 1.2, -hh * 0.34), { w: 2.4, col: "#1a4a2a" }) + ink(pp(-hw * 0.6, -hh * 0.44, hw * 0.2, -hh * 0.5), { w: 3, col: "#d8ffe0", op: 0.5 });
  } else {
    s += shape(pp(-hw * 1.1, -hh * 0.5, -hw * 1.1, -hh * 1.0, -hw * 0.4, -hh * 1.26, hw * 0.6, -hh * 1.24, hw * 1.24 + sw, -hh * 0.96, hw * 1.12, -hh * 0.56), "#8a7458", { seed: seed + 60, w: 3.2, plaid: null }) + dots(-hw, -hh * 1.2, hw * 2.2, hh * 0.6, 30, { seed: seed + 61, col: "#5a4a34", r0: 1.6, op: 0.6 }) + fine(pp(-hw * 0.2, -hh * 1.24, -hw * 0.1, -hh * 0.62), { w: 1.8, op: 0.5 });
    if (!back) s += shape(pp(-hw * 1.0, -hh * 0.56, 0, -hh * 0.6, hw * 1.0, -hh * 0.56, hw * 0.8, -hh * 0.36, 0, -hh * 0.32, -hw * 0.8, -hh * 0.36), "#6a5a44", { seed: seed + 62, w: 2.6 }) + shape(ell(0, -hh * 1.22, hw * 0.1, hh * 0.05, 7), "#5a4a34", { seed: seed + 63, w: 1.6 });
  }
  return s;
}
// THE AXEMAN'S HEAD: never a face. A soft slouch hat with a wide drooping brim; under it the face is one shadowed oval (deep
// blue-violet, a cooler rim where the moon catches the jaw); e.glint 0..1 = the faint wet catch of two eyes, nothing more.
function axHead(hw, hh, seed, e = {}) {
  const felt = "#2c2a36", band = "#16141c", shd = "#14121c"; let s = "";
  if (e.back) { s += shape(pp(-hw * 0.96, -hh * 0.5, -hw * 1.0, hh * 0.6, -hw * 0.6, hh * 1.0, hw * 0.6, hh * 1.0, hw * 1.0, hh * 0.6, hw * 0.96, -hh * 0.5), "#2a2632", { seed: seed + 1, w: 3.2 }) + ink(pp(-hw * 0.5, hh * 0.3, 0, hh * 0.36, hw * 0.5, hh * 0.3), { w: 2, col: "#4a4658", op: 0.6 }); }
  else { s += shape(pp(0, -hh, -hw * 0.9, -hh * 0.7, -hw, -hh * 0.1, -hw * 0.84, hh * 0.5, -hw * 0.5, hh * 0.95, 0, hh * 1.04, hw * 0.5, hh * 0.95, hw * 0.84, hh * 0.5, hw, -hh * 0.1, hw * 0.9, -hh * 0.7), shd, { seed: seed + 1, w: 3.4 });
    s += op_(shape(pp(hw * 0.72, hh * 0.1, hw * 0.92, -hh * 0.1, hw * 0.86, hh * 0.5, hw * 0.5, hh * 0.92, hw * 0.3, hh * 0.96, hw * 0.62, hh * 0.56), "#4a5a7a", { line: false }), 0.6);
    const gl = clamp(e.glint ?? 0); if (gl > 0.01) for (const sd of [-1, 1]) s += `<ellipse cx="${n(sd * hw * 0.34)}" cy="${n(-hh * 0.08)}" rx="${n(hw * 0.07)}" ry="${n(hh * 0.025)}" fill="#cfe0ff" opacity="${n(0.55 * gl)}"/>`; }
  s += shape(pp(-hw * 1.95, -hh * 0.34 + 10, -hw * 1.3, -hh * 0.6, 0, -hh * 0.7, hw * 1.3, -hh * 0.6, hw * 1.95, -hh * 0.34 + 10, hw * 1.6, -hh * 0.14 + 8, hw * 0.8, -hh * 0.2, 0, -hh * 0.16, -hw * 0.8, -hh * 0.2, -hw * 1.6, -hh * 0.14 + 8), felt, { seed: seed + 50, w: 3.6 });
  s += shape(pp(-hw * 1.04, -hh * 0.56, -hw * 1.0, -hh * 1.26, -hw * 0.46, -hh * 1.56, 0, -hh * 1.4, hw * 0.46, -hh * 1.56, hw * 1.0, -hh * 1.26, hw * 1.04, -hh * 0.56, 0, -hh * 0.46), mix(felt, "#ffffff", 0.05), { seed: seed + 51, w: 3.6 });
  s += shape(pp(-hw * 1.04, -hh * 0.56, -hw * 1.02, -hh * 0.8, 0, -hh * 0.72, hw * 1.02, -hh * 0.8, hw * 1.04, -hh * 0.56, 0, -hh * 0.48), band, { seed: seed + 52, w: 2.4 }) + fine(pp(-hw * 0.2, -hh * 1.4, 0, -hh * 1.16, hw * 0.16, -hh * 1.4), { w: 2, col: "#0e0c12", op: 0.7 });
  return s + ink(pp(-hw * 1.6, -hh * 0.5, -hw * 0.6, -hh * 0.66, hw * 0.2, -hh * 0.68), { w: 3.4, col: "#6a7a9a", op: 0.55 }) + op_(shape(pp(hw * 0.3, -hh * 1.5, hw * 0.98, -hh * 1.26, hw * 1.02, -hh * 0.82, hw * 0.5, -hh * 0.78), "#0e0c18", { line: false }), 0.4);
}
// LOUIS'S COWLICK (the plant): three pointed locks standing up off the crown, right of centre; they sway
function cowlick(hw, hh, hair, hd, seed, sw, k = 1) {
  let s = ""; for (const [i, x, l0, a] of [[0, 0.3, 0.52, 0.5], [1, 0.42, 0.44, 0.9], [2, 0.18, 0.34, 0.1]]) { const l = l0 * k, bx = hw * x, by = -hh * 1.08, tx = bx + hw * a * 0.55 * (0.5 + 0.5 * k) + sw * 1.4, ty = by - hh * l; s += shape(pp(bx - hw * 0.13, by + 6, bx - hw * 0.04, by - hh * l * 0.5, tx, ty, bx + hw * 0.16 + (tx - bx) * 0.5, by - hh * l * 0.4, bx + hw * 0.15, by + 6), hair, { seed: seed + 44 + i, w: 2.8 }) + fine(pp(bx + 2, by, bx + (tx - bx) * 0.6, by - hh * l * 0.6), { w: 1.6, col: hd }); }
  return s;
}
// the man's fedora: the brim hides the eyes; under it the face is in shadow down to the mouth
function hat(hw, hh, seed, back) {
  const lite = seed === 62300, felt = lite ? "#6e665c" : "#3a3440", band = lite ? "#3a342e" : "#18141c"; let s = "";   // the detective's grey fedora shades his brow only lightly
  if (!back) s += `<g opacity="${lite ? 0.3 : 1}">` + (op_(shape(pp(-hw * 1.0, -hh * 0.5, hw * 1.0, -hh * 0.5, hw * 0.96, hh * 0.1, hw * 0.7, hh * 0.44, 0, hh * 0.36, -hw * 0.7, hh * 0.44, -hw * 0.96, hh * 0.1), "#241a38", { line: false }), 0.86) + op_(shape(pp(-hw * 0.9, hh * 0.3, 0, hh * 0.3, hw * 0.9, hh * 0.3, hw * 0.6, hh * 0.9, 0, hh * 1.02, -hw * 0.6, hh * 0.9), "#3a2a50", { line: false }), 0.3)) + "</g>";
  s += shape(pp(-hw * 1.78, -hh * 0.4, -hw * 1.2, -hh * 0.62, 0, -hh * 0.7, hw * 1.2, -hh * 0.62, hw * 1.78, -hh * 0.4, hw * 1.3, -hh * 0.2, 0, -hh * 0.1, -hw * 1.3, -hh * 0.2), felt, { seed: seed + 50, w: 3.6 });
  s += shape(pp(-hw * 1.02, -hh * 0.56, -hw * 0.98, -hh * 1.3, -hw * 0.5, -hh * 1.62, 0, -hh * 1.48, hw * 0.5, -hh * 1.62, hw * 0.98, -hh * 1.3, hw * 1.02, -hh * 0.56, 0, -hh * 0.46), mix(felt, "#ffffff", 0.06), { seed: seed + 51, w: 3.6 });
  s += shape(pp(-hw * 1.02, -hh * 0.56, -hw * 1.0, -hh * 0.82, 0, -hh * 0.72, hw * 1.0, -hh * 0.82, hw * 1.02, -hh * 0.56, 0, -hh * 0.46), band, { seed: seed + 52, w: 2.4 }) + fine(pp(-hw * 0.2, -hh * 1.44, 0, -hh * 1.2, hw * 0.16, -hh * 1.44), { w: 2, col: "#18141c", op: 0.7 });
  return s + op_(shape(pp(hw * 0.3, -hh * 1.5, hw * 0.98, -hh * 1.3, hw * 1.02, -hh * 0.82, hw * 0.5, -hh * 0.78), "#1a1430", { line: false }), 0.35);
}

// THE RIG. o: who (head), H (height px), bw (shoulder width), kind "skirt" | "long" (robe, gown, coat: hem at the ankles) |
// "pants", col (garment), pat, skirtCol / skirtPat, legs (trouser / stocking colour), shoe ("bare" = bare feet), pose "stand" |
// "sit" | "walk", walk (phase), back, arms [l, r], sleeve, extras: robe (shawl collar + belt + tassels), apron, cardigan,
// collar ("peter" | "shirt" | "bow"), braces ("on" | "down"), bib (overalls), coat (lapels + buttons), buttons, belt, tie,
// prop (svg behind the hands), front (svg over everything), e (face), fire (0..1), cut (the stained sleeve arm index)
export function fig(o) {
  const d = HD[o.who], seed = o.seed || d.seed + 500, { H = 760, bw = 112, kind = "skirt", col = "#7a8a6a", back = false, walk = 0 } = o, hh = d.hh, hw = d.hw;
  const L = idle(seed), br = o.still ? 0 : L.breath, sit = o.pose === "sit", sw = walk ? Math.sin(walk * 2 * PI) : 0, sway = o.still ? 0 : L.sway;
  const chair = o.pose === "chair", seat = o.seat ?? 215, w0 = -(H - hh * 1.13) + hh * 1.02 + 20 + H * 0.29;
  const dy = sit ? H * 0.4 : chair ? -w0 - seat - 34 : 0, bob = walk ? Math.abs(Math.cos(walk * 2 * PI)) * 11 : 0;
  const hc = -(H - hh * 1.13) + dy + bob, chin = hc + hh * 1.02, shY = chin + 20 - br * 2.2, tH = H * (sit ? 0.27 : 0.29), waist = shY + tH + br * 2.2, sho = bw * 0.58, hip = bw * (kind === "pants" ? 0.5 : 0.56);
  const hem = sit ? -8 : kind === "long" ? -H * (o.hem ?? 0.065) : kind === "skirt" ? -H * (o.hem ?? 0.27) : 0, skc = o.skirtCol || col, sk = d.sk || SK, legs = o.legs || "#e8d8c8", shoe = o.shoe || "#3a2a22", shd = mix(col, "#1a1440", 0.35);
  let s = "";
  // ---- feet + legs
  const foot = (fx, lift, sd) => (shoe === "bare" ? shape(pp(fx - bw * 0.13, -34 - lift, fx + bw * 0.13, -34 - lift, fx + bw * 0.2 + sd * bw * 0.06, -8 - lift, fx + sd * bw * 0.06, 3 - lift, fx - bw * 0.2 + sd * bw * 0.06, -6 - lift), sk, { seed: seed + 16 + sd, w: 2.8 }) + [0, 1, 2, 3].map((i) => fine(pp(fx + sd * bw * 0.06 - bw * 0.1 + i * bw * 0.065, -6 - lift, fx + sd * bw * 0.06 - bw * 0.1 + i * bw * 0.065, 1 - lift), { w: 1.4, op: 0.6 })).join("")
    : shape(pp(fx - bw * 0.2, -40 - lift, fx + bw * 0.2, -40 - lift, fx + bw * 0.25 + sd * bw * 0.05, -6 - lift, fx + sd * bw * 0.06, 5 - lift, fx - bw * 0.25 + sd * bw * 0.05, -4 - lift), shoe, { seed: seed + 16 + sd, w: 3 }) + ink(pp(fx - bw * 0.24 + sd * bw * 0.05, -3 - lift, fx + sd * bw * 0.06, 4 - lift, fx + bw * 0.24 + sd * bw * 0.05, -4 - lift), { w: 4.4, col: mix(shoe, "#ffffff", 0.35) }) + (back ? "" : fine(pp(fx - bw * 0.1, -30 - lift, fx + bw * 0.1, -30 - lift), { w: 1.6, col: mix(shoe, "#ffffff", 0.5) })));
  if (sit) {   // cross-legged on the floor: ONE lap shape hips -> knees, the shins crossing in front, a shoe tucked under each knee
    const pants = kind === "pants", lc = pants ? legs : skc, shc = pants ? legs : mix(o.socks || legs, "#a8826a", 0.3), lap = pp(-hip, waist - 6, hip, waist - 6, bw * 0.98, -60, bw * 1.04, -26, bw * 0.8, -4, 0, 0, -bw * 0.8, -4, -bw * 1.04, -26, -bw * 0.98, -60);
    for (const sd of [-1, 1]) s += g(foot(0, 0, sd), { x: sd * bw * 0.56, y: -14, r: sd * 78 });
    s += (pants ? shape(lap, lc, { seed: seed + 9, w: 3.2 }) : cloth(lap, lc, { seed: seed + 9, w: 3.2, pat: o.skirtPat ?? o.pat })) + op_(shape(pp(-bw * 0.7, -30, 0, -44, bw * 0.7, -30, bw * 0.8, -4, 0, 0, -bw * 0.8, -4), mix(lc, "#1a1440", 0.5), { line: false }), 0.3);
    for (const sd of [1, -1]) s += tube(pp(sd * bw * 0.86, -40, sd * bw * 0.3, -34 + sd * 4, -sd * bw * 0.36, -20), [bw * 0.36, bw * 0.31, bw * 0.25], shc, { seed: seed + 10 + sd, w: 3 }) + fine(pp(sd * bw * 0.78, -62, sd * bw * 0.94, -40, sd * bw * 0.8, -22), { w: 1.8, op: 0.5 });
    for (const sd of [-1, 1]) s += fine(pp(sd * hip * 0.7, waist + 8, sd * bw * 0.72, -54), { w: 1.6, op: 0.4 });
    if (!pants && o.trim) s += ink(pp(-bw * 0.96, -52, -bw * 0.5, -46, 0, -50, bw * 0.5, -46, bw * 0.96, -52), { w: 4, col: o.trim, seed: seed + 36, taper: 0.02 });
  } else if (chair) {   // SITTING ON A CHAIR (front view): the thighs come at us (a short foreshortened lap), knees, the shins down
    const knY = -seat + 6, pants = kind === "pants", spread = o.knees ?? (pants ? 0.52 : 0.42), sh = mix(pants ? legs : skc, "#1a1440", 0.4);
    // the bentwood chair he sits on, drawn behind him: the back hoop round his shoulders, the seat's rim at his hips, four legs
    if (o.chairDraw === false && o.seatCol) { const cw = bw * (o.seatW || 1.25), sy = -seat - 8; s += shape(pp(-cw, sy - 14, cw, sy - 14, cw * 1.02, sy + 50, -cw * 1.02, sy + 50), o.seatCol, { seed: seed + 85, w: 2.6 }) + op_(shape(pp(-cw, sy + 20, cw, sy + 20, cw * 1.02, sy + 50, -cw * 1.02, sy + 50), mix(o.seatCol, "#1a1030", 0.5), { line: false }), 0.5); }
    if (o.chairDraw !== false) { const cc = o.chairCol || "#6a3e22", cw = bw * 0.82, sy = -seat - 8, by = shY + tH * 0.22;
      for (const sd of [-1, 1]) s += tube(pp(sd * cw * 0.86, 0, sd * cw * 0.9, sy), [14, 12], cc, { seed: seed + 80 + sd, w: 2.6 }) + tube(pp(sd * cw * 0.55, -14, sd * cw * 0.6, sy), [11, 10], mix(cc, "#1a1030", 0.35), { seed: seed + 82 + sd, w: 2.2 });
      s += ink(pp(-cw * 0.86, by + 60, -cw * 0.9, by, -cw * 0.6, by - 40, 0, by - 52, cw * 0.6, by - 40, cw * 0.9, by, cw * 0.86, by + 60, cw * 0.9, sy), { w: 15, col: PAL.ink }) + ink(pp(-cw * 0.86, by + 60, -cw * 0.9, by, -cw * 0.6, by - 40, 0, by - 52, cw * 0.6, by - 40, cw * 0.9, by, cw * 0.86, by + 60, cw * 0.9, sy), { w: 9.5, col: cc });
      s += ink(pp(-cw * 0.9, sy, -cw * 0.88, by + 60), { w: 15, col: PAL.ink }) + ink(pp(-cw * 0.9, sy, -cw * 0.88, by + 60), { w: 9.5, col: cc });
      s += shape(pp(-cw * 1.02, sy - 10, cw * 1.02, sy - 10, cw * 1.06, sy + 12, -cw * 1.06, sy + 12), cc, { seed: seed + 84, w: 2.6 }) + ink(pp(-cw * 0.95, sy - 4, cw * 0.95, sy - 4), { w: 2.4, col: "#c89060", op: 0.7 }) + ink(pp(-cw * 0.7, -70, cw * 0.7, -70), { w: 7, col: mix(cc, "#1a1030", 0.3) }); }
    for (const sd of [-1, 1]) { const kx = sd * bw * spread, fx = sd * bw * (spread + 0.04); s += (pants ? tube(pp(kx, knY + 10, fx, -30), [bw * 0.42, bw * 0.34], legs, { seed: seed + 10 + sd, w: 3.2 }) : tube(pp(kx * 0.9, knY + 20, fx * 0.9, -30), [bw * 0.24, bw * 0.18], legs, { seed: seed + 10 + sd, w: 2.8 })) + foot(pants ? fx : fx * 0.9, 0, sd); }
    if (pants) { const lap = pp(-hip, waist - 6, hip, waist - 6, bw * (spread + 0.24), knY - 18, bw * (spread + 0.22), knY + 24, bw * 0.06, knY + 14, 0, knY - 4, -bw * 0.06, knY + 14, -bw * (spread + 0.22), knY + 24, -bw * (spread + 0.24), knY - 18);
      s += shape(lap, legs, { seed: seed + 9, w: 3.2 }) + op_(shape(pp(-bw * (spread + 0.2), knY + 6, bw * (spread + 0.2), knY + 6, bw * (spread + 0.2), knY + 26, -bw * (spread + 0.2), knY + 26), sh, { line: false }), 0.5);
      for (const sd of [-1, 1]) s += op_(shape(ell(sd * bw * spread, knY - 14, bw * 0.17, bw * 0.11, 10), mix(legs, "#ffffff", 0.3), { line: false }), 0.55);
      for (const sd of [-1, 1]) s += fine(pp(sd * bw * (spread - 0.12), knY + 4, sd * bw * spread, knY - 8, sd * bw * (spread + 0.12), knY + 4), { w: 1.8, op: 0.55 }) + fine(pp(sd * hip * 0.6, waist + 6, sd * bw * spread, knY - 14), { w: 1.6, op: 0.4 }); }
    else { const hemY = kind === "long" ? -26 : knY + 110, P = pp(-hip, waist - 6, hip, waist - 6, bw * (spread + 0.3), knY - 10, bw * (spread + 0.34) + sway * 3, hemY, 0, hemY + 6, -bw * (spread + 0.34) + sway * 3, hemY, -bw * (spread + 0.3), knY - 10);
      s += cloth(P, skc, { seed: seed + 30, pat: o.skirtPat ?? o.pat, w: 3.4 }) + op_(shape(pp(-bw * 0.6, knY + 10, bw * 0.6, knY + 10, bw * 0.62, hemY, -bw * 0.62, hemY), sh, { line: false }), 0.3) + foldsV(-bw * 0.4, bw * 0.4, knY + 10, hemY, 4, seed + 32, sway * 3); }
  } else for (const sd of [-1, 1]) {
    const st = sd * sw * bw * 0.36, lift = (walk ? Math.max(0, -sd * sw) * 34 : 0) + (o.step && o.step.sd === sd ? o.step.lift : 0), fx = sd * bw * (kind === "pants" ? 0.3 : 0.2) + st;
    if (kind === "pants") { const kx = sd * bw * 0.3 + st * 0.5, ky = waist * 0.5 - lift * 0.5; s += tube(pp(sd * bw * 0.27, waist + 10, kx, ky, fx, -28 - lift), [bw * 0.5, bw * 0.43, bw * 0.35], legs, { seed: seed + 10 + sd, w: 3.2 }) + op_(shape(pp(kx + sd * bw * 0.04, ky + waist * 0.3, kx + sd * bw * 0.2, ky - 10, fx + sd * bw * 0.16, -60 - lift, fx + sd * bw * 0.06, -60 - lift, kx + sd * bw * 0.04, ky), mix(legs, "#0a0818", 0.4), { line: false }), 0.35) + fine(pp(kx - bw * 0.1, ky - 8, kx, ky - 2, kx + bw * 0.1, ky - 10), { seed: seed + 15 + sd, w: 1.8, op: 0.55 }) + fine(pp(fx - bw * 0.14, -70 - lift, fx, -62 - lift, fx + bw * 0.14, -72 - lift), { w: 1.6, op: 0.5 }) + fine(pp(sd * bw * 0.3, waist + 60, kx + sd * 4, ky - 40), { w: 1.6, op: 0.4 }); }
    else if (hem < -50) s += tube(pp(fx * 0.8, hem - 20, fx, -30 - lift), [bw * 0.24, bw * 0.17], legs, { seed: seed + 10 + sd, w: 2.8 }) + (o.socks ? poly(pp(fx - bw * 0.1, -78 - lift, fx + bw * 0.1, -78 - lift, fx + bw * 0.1, -36 - lift, fx - bw * 0.1, -36 - lift), o.socks, { seed: seed + 12 + sd, w: 2 }) : "");
    s += foot(fx, lift, sd);
  }
  // ---- the skirt / robe / coat below the waist
  if (kind !== "pants" && !sit && !chair) {
    const hw_ = sit ? bw * 1.1 : kind === "long" ? bw * 0.66 : bw * (o.flare ?? 0.78), sx = sway * 4 + sw * 15, P = [[-hip, waist - 8]];
    const K_ = 6; for (let i = 0; i <= K_; i++) { const u = i / K_; P.push([lerp(-hw_, hw_, u) + sx, hem + (i % 2 ? 7 : -3) + (sit ? -Math.sin(u * PI) * 16 : 0)]); } P.push([hip, waist - 8]);
    if (sit) { P.splice(1, 0, [-hw_ * 1.04, hem - H * 0.1]); P.splice(P.length - 1, 0, [hw_ * 1.04, hem - H * 0.1]); }
    s += cloth(P, skc, { seed: seed + 30, pat: o.skirtPat ?? o.pat, w: 3.4 }) + op_(shape(pp(hip * 0.5, waist, hip, waist - 6, hw_ + sx, hem, hw_ * 0.45 + sx, hem + 4), mix(skc, "#1a1440", 0.4), { line: false }), 0.4) + foldsV(-hw_ * 0.8, hw_ * 0.8, waist + 10, hem, sit ? 4 : 5, seed + 32, sx);
    if (o.trim) s += ink(P.slice(sit ? 2 : 1, sit ? -2 : -1).map(([x, y]) => [x, y - 12]), { w: 5, col: o.trim, seed: seed + 36, taper: 0.02 });
  } else if (!sit && !chair) s += shape(pp(-hip, waist - 6, hip, waist - 6, hip * 1.04, waist + 56, hip * 0.5, waist + 86, 0, waist + 66, -hip * 0.5, waist + 86, -hip * 1.04, waist + 56), legs, { seed: seed + 19, w: 3 }) + fine(pp(4, waist + 26, 6, waist + 58), { w: 1.8, op: 0.5 });
  // ---- arms
  const spec = o.arms || ["down", "down"], ak = tH * 1.1, hsc = o.hand ?? clamp(bw / 540, 0.15, 0.24), sleeve = o.sleeve || col;
  const arms = [-1, 1].map((sd, i) => {
    const a = spec[i], S0 = { x: sd * sho * 0.9, y: shY + 30 }; let W_, E_ = null, pose = "open";
    if (a && a.to) { W_ = { x: a.to[0], y: a.to[1] }; pose = a.pose || "open"; if (a.elbow) E_ = { x: a.elbow[0], y: a.elbow[1] }; else if (a.bend) { const dx = W_.x - S0.x, dy_ = W_.y - S0.y, L_ = Math.hypot(dx, dy_) || 1; let px = -dy_ / L_, py = dx / L_; if (py < 0) { px = -px; py = -py; } E_ = { x: (S0.x + W_.x) / 2 + px * a.bend * L_, y: (S0.y + W_.y) / 2 + py * a.bend * L_ }; } }
    else if (a === "lap") { E_ = { x: sd * (sho + 16), y: shY + 30 + ak * 0.5 }; W_ = { x: sd * bw * 0.22, y: waist + 26 }; pose = "grip"; }
    else if (a === "hip") { E_ = { x: sd * (sho + ak * 0.5), y: shY + ak * 0.62 }; W_ = { x: sd * hip * 0.92, y: waist + 4 }; pose = "grip"; }
    else { const lf = Math.abs(sw) * 12; E_ = { x: sd * (sho + 20) - sd * sw * 10, y: shY + 30 + ak * 0.5 }; W_ = { x: sd * (sho + 10) + sd * sw * sd * 20, y: shY + 30 + ak - lf }; }
    const behind = a == null || a === "down" || (back && a !== "down" && Math.abs(W_.x) < sho);
    const ao = { sleeve, skin: sk, pose, scale: hsc, seed: seed + 40 + sd, stain: o.cut === i ? 260 : 0, side: back ? -sd : sd, handCol: o.handCol, garter: o.garter, bar: a && a.bar, mirror: a && a.mirror };
    return { behind, sd, svg: E_ ? arm2(S0, E_, W_, ao) : arm(S0, W_, ao) };
  });
  if (o.part === "arms") return arms.map((A) => A.svg).join("");
  for (const A of arms) if (A.behind && o.part !== "body") s += A.svg;
  // ---- neck + torso
  // THE NECK: attachedNeck from the collar to the jaw of the head as it is placed below (turns, tilts, nods follow it)
  const HX = (o.headX || 0) + sway * 1.2, HY = hc - br * 2.2 + (o.headY || 0), HR = (o.tilt || 0) + sway * 0.8;
  s += attachedNeck({ base: { x: HX * 0.25, y: shY + 26 }, head: { x: HX, y: HY }, rot: HR, scale: o.hs || 1, jaw: hh * 0.92, wTop: bw * 0.15, wBot: bw * 0.165, skin: o.who === "axeman" ? "#2a2632" : sk, skinS: mix(sk, "#5a2a50", 0.4), lw: 3 * AK });
  const tor = pp(-sho * 0.8, shY, -sho - 4, shY + 30, -bw * 0.53, shY + tH * 0.3, -bw * 0.46, shY + tH * 0.66, -hip, waist, -hip * 1.02, waist + 20, hip * 1.02, waist + 20, hip, waist, bw * 0.46, shY + tH * 0.66, bw * 0.53, shY + tH * 0.3, sho + 4, shY + 30, sho * 0.8, shY);
  s += cloth(tor, col, { seed: seed + 21, jit: 2, w: 3.6, pat: o.pat });
  s += op_(shape(pp(sho * 0.3, shY, sho + 4, shY + 30, bw * 0.53, shY + tH * 0.3, bw * 0.46, shY + tH * 0.66, hip, waist, hip * 1.02, waist + 20, hip * 0.45, waist + 20, bw * 0.34, shY + tH * 0.5), shd, { line: false }), 0.45);
  for (const sd of [-1, 1]) s += fine(pp(sd * bw * 0.5, shY + tH * 0.34, sd * bw * 0.36, shY + tH * 0.44), { w: 1.8, op: 0.5 }) + fine(pp(sd * bw * 0.43, waist - 30, sd * bw * 0.3, waist - 12), { w: 1.8, op: 0.5 }) + fine(pp(sd * bw * 0.22, shY + 2, sd * sho * 0.95, shY + 26), { w: 1.6, op: 0.45 });
  { const fc = mix(col, "#1a1030", 0.55); for (const sd of [-1, 1]) s += ink(pp(sd * bw * 0.44, shY + tH * 0.24, sd * bw * 0.3, shY + tH * 0.38, sd * bw * 0.12, shY + tH * 0.44), { w: 2, col: fc, op: 0.5, seed: seed + 91 + sd, taper: 0.4 }) + ink(pp(sd * bw * 0.4, waist - 6, sd * bw * 0.26, waist - 26, sd * bw * 0.08, waist - 34), { w: 2, col: fc, op: 0.5, seed: seed + 93 + sd, taper: 0.4 }) + ink(pp(sd * bw * 0.46, shY + tH * 0.62, sd * bw * 0.34, shY + tH * 0.7, sd * bw * 0.3, shY + tH * 0.86), { w: 1.8, col: fc, op: 0.45, seed: seed + 95 + sd, taper: 0.4 }); }
  if (back) { s += fine(pp(0, shY + 20, 2, waist + 10), { seed: seed + 25, w: 2, op: 0.4 }) + fine(pp(-bw * 0.44, shY + tH * 0.2, 0, shY + tH * 0.25, bw * 0.44, shY + tH * 0.2), { w: 1.8, op: 0.45 }); if (o.braces === "on") for (const sd of [-1, 1]) s += ink(pp(sd * bw * 0.3, shY + 2, sd * bw * 0.08, shY + tH * 0.55, sd * bw * 0.26, waist + 4), { w: 9, col: "#5a3a2a", taper: 0.02, seed: seed + 70 + sd }); if (o.belt) s += poly(pp(-hip * 1.02, waist + 2, hip * 1.02, waist + 2, hip * 1.02, waist + 22, -hip * 1.02, waist + 22), o.belt, { seed: seed + 23, w: 2.4 }); }
  else {
    const nk = [0, shY + 4];
    if (o.robe) {   // shawl collar crossing in a V over the nightgown, piped; belt + knot + two tassel ends that sway
      s += shape(pp(-bw * 0.2, shY - 4, bw * 0.2, shY - 4, bw * 0.05, shY + tH * 0.5, -bw * 0.04, shY + tH * 0.5), SC.gown, { seed: seed + 60, w: 2 }) + fine(pp(-bw * 0.1, shY + 20, 0, shY + 30, bw * 0.1, shY + 20), { w: 1.6, op: 0.5 }) + dots(-bw * 0.08, shY + 10, bw * 0.16, tH * 0.3, 5, { seed: seed + 61, col: "#c8b8c8", r0: 1.6, op: 0.8 });
      for (const sd of [-1, 1]) s += shape(pp(sd * bw * 0.34, shY - 6, sd * bw * 0.16, shY - 8, -sd * bw * 0.06, shY + tH * 0.56, sd * bw * 0.1, shY + tH * 0.62, sd * bw * 0.36, shY + tH * 0.3), o.robe, { seed: seed + 62 + sd, w: 2.8 }) + ink(pp(sd * bw * 0.18, shY - 4, -sd * bw * 0.03, shY + tH * 0.54), { w: 3, col: mix(o.robe, "#ffffff", 0.5), seed: seed + 64 + sd });
      s += poly(pp(-hip * 1.02, waist - 12, hip * 1.02, waist - 12, hip * 1.02, waist + 12, -hip * 1.02, waist + 12), o.robe, { seed: seed + 23, w: 2.4 }) + shape(ell(-bw * 0.12, waist, 15, 13, 8), o.robe, { seed: seed + 24, w: 2.4 });
      for (const [i, lx] of [[0, -0.2], [1, -0.06]]) { const tx = bw * lx + sway * (6 + i * 3) + sw * 6, ty = waist + H * (0.13 + i * 0.03); s += tube(pp(-bw * 0.12, waist + 6, bw * lx * 0.9, waist + H * 0.06, tx, ty), [12, 10, 9], o.robe, { seed: seed + 26 + i, w: 2.2 }) + shape(pp(tx - 8, ty - 4, tx + 8, ty - 4, tx + 11, ty + 26, tx - 11, ty + 26), mix(o.robe, "#ffffff", 0.45), { seed: seed + 28 + i, w: 1.8 }) + fine(pp(tx - 4, ty + 6, tx - 5, ty + 24), { w: 1.2 }) + fine(pp(tx + 4, ty + 6, tx + 5, ty + 24), { w: 1.2 }); }
      s += fine(pp(-bw * 0.03, waist + 20, -bw * 0.05 + sway * 3, hem - 10), { w: 2.2, op: 0.6 });
    }
    if (o.collar === "peter") for (const sd of [-1, 1]) s += shape(pp(sd * 2, shY - 2, sd * bw * 0.3, shY - 8, sd * bw * 0.36, shY + 22, sd * bw * 0.2, shY + 36, sd * 4, shY + 22), "#f6f0e2", { seed: seed + 60 + sd, w: 2.4 });
    if (o.collar === "shirt" || o.collar === "bow") { for (const sd of [-1, 1]) s += shape(pp(sd * 2, shY + 12, sd * bw * 0.26, shY - 10, sd * bw * 0.3, shY + 20, sd * bw * 0.1, shY + 40), o.collarCol || mix(col, "#ffffff", 0.25), { seed: seed + 60 + sd, w: 2.4 }); s += shape(pp(-bw * 0.1, shY - 4, bw * 0.1, shY - 4, 0, shY + 16), sk, { line: false }); }
    if (o.collar === "bow") s += shape(pp(0, shY + 26, -bw * 0.26, shY + 10, -bw * 0.28, shY + 50, 0, shY + 34, bw * 0.28, shY + 50, bw * 0.26, shY + 10), o.bowCol || "#c83a4a", { seed: seed + 63, w: 2.4 }) + shape(ell(0, shY + 30, 9, 9, 7), mix(o.bowCol || "#c83a4a", "#000000", 0.2), { seed: seed + 64, w: 2 });
    if (o.henley) { s += shape(pp(-bw * 0.2, shY - 2, bw * 0.2, shY - 2, bw * 0.12, shY + 18, 0, shY + 24, -bw * 0.12, shY + 18), sk, { seed: seed + 60, w: 2.2 }) + fine(pp(0, shY + 24, 0, shY + tH * 0.5), { w: 2, op: 0.6 }); for (let i = 0; i < 3; i++) s += `<circle cx="${n(bw * 0.035)}" cy="${n(shY + 40 + i * tH * 0.13)}" r="${n(bw * 0.03)}" fill="#e8e0d0" stroke="${PAL.ink}" stroke-width="1"/>`; }
    if (o.buttons) { s += fine(pp(bw * 0.04, shY + 36, bw * 0.04, waist + 14), { w: 1.8, op: 0.55 }); for (let i = 0; i < 4; i++) s += `<circle cx="${n(bw * 0.04 + 6)}" cy="${n(shY + 60 + i * tH * 0.2)}" r="${n(bw * 0.034)}" fill="${o.buttons}" stroke="${PAL.ink}" stroke-width="1"/>`; }
    if (o.tie) s += shape(pp(-8, shY + 14, 8, shY + 14, 13, shY + tH * 0.6, 0, shY + tH * 0.7, -13, shY + tH * 0.6), o.tie, { seed: seed + 70, w: 2 });
    if (o.vest) { for (const sd of [-1, 1]) s += cloth(pp(sd * bw * 0.06, shY + tH * 0.34, sd * bw * 0.3, shY + 2, sd * sho * 0.86, shY + 14, sd * bw * 0.5, shY + tH * 0.34, sd * bw * 0.45, waist + 6, sd * bw * 0.05, waist + 16), o.vest, { seed: seed + 66 + sd, w: 2.6, pat: o.vestPat }); }
    if (o.cardigan) { for (const sd of [-1, 1]) s += cloth(pp(sd * bw * 0.14, shY + 4, sd * sho * 0.84, shY + 2, sd * (sho + 4), shY + 30, sd * bw * 0.53, shY + tH * 0.3, sd * bw * 0.46, shY + tH * 0.66, sd * hip, waist, sd * hip * 1.02, waist + 26, sd * bw * 0.2, waist + 30, sd * bw * 0.12, shY + tH * 0.5), o.cardigan, { seed: seed + 66 + sd, w: 2.8 }) + [0, 1, 2].map((i) => fine(pp(sd * bw * 0.22, shY + tH * (0.3 + i * 0.24), sd * bw * 0.44, shY + tH * (0.3 + i * 0.24)), { w: 1.4, op: 0.35 })).join(""); for (let i = 0; i < 3; i++) s += `<circle cx="${n(bw * 0.17)}" cy="${n(shY + tH * (0.55 + i * 0.16))}" r="${n(bw * 0.032)}" fill="#f2e2b0" stroke="${PAL.ink}" stroke-width="1"/>`; }
    if (o.apron) {   // a bib + a skirt panel, flowered, a pocket, the waist tie
      s += cloth(pp(-bw * 0.2, shY + tH * 0.36, bw * 0.2, shY + tH * 0.36, bw * 0.3, waist, -bw * 0.3, waist), o.apron, { seed: seed + 80, w: 2.4, pat: { kind: "floral", a: "#c8485a", b: "#f2c84a", gap: 22 } });
      if (!sit) s += cloth(pp(-bw * 0.36, waist, bw * 0.36, waist, bw * 0.44 + sway * 3, hem - 14, bw * 0.2 + sway * 3, hem - 4, -bw * 0.2 + sway * 3, hem - 12, -bw * 0.44 + sway * 3, hem - 6), o.apron, { seed: seed + 81, w: 2.6, pat: { kind: "floral", a: "#c8485a", b: "#f2c84a", gap: 22 } }) + poly(pp(bw * 0.06, waist + 50, bw * 0.3, waist + 50, bw * 0.3, waist + 96, bw * 0.06, waist + 96), mix(o.apron, "#d8c8a0", 0.3), { seed: seed + 82, w: 2 }) + foldsV(-bw * 0.3, bw * 0.3, waist + 20, hem - 10, 3, seed + 84, sway * 3, 0.35);
      for (const sd of [-1, 1]) s += ink(pp(sd * bw * 0.2, shY + tH * 0.36, sd * bw * 0.26, shY + 4), { w: 5, col: o.apron, seed: seed + 85 + sd }); s += ink(pp(-hip, waist, 0, waist + 3, hip, waist), { w: 6, col: mix(o.apron, "#b8a880", 0.3), seed: seed + 87, taper: 0.03 });
    }
    if (o.bib) {   // denim overalls: bib + straps + buttons + a chest pocket
      for (const sd of [-1, 1]) s += ink(pp(sd * bw * 0.3, shY + 2, sd * bw * 0.24, shY + tH * 0.4), { w: 11, col: o.bib, taper: 0.02, seed: seed + 70 + sd }) + `<circle cx="${n(sd * bw * 0.24)}" cy="${n(shY + tH * 0.42)}" r="5" fill="#d8b45a" stroke="${PAL.ink}" stroke-width="1"/>`;
      s += poly(pp(-bw * 0.3, shY + tH * 0.38, bw * 0.3, shY + tH * 0.38, bw * 0.44, waist + 18, -bw * 0.44, waist + 18), o.bib, { seed: seed + 72, w: 2.8 }) + poly(pp(-bw * 0.13, shY + tH * 0.5, bw * 0.13, shY + tH * 0.5, bw * 0.13, shY + tH * 0.74, 0, shY + tH * 0.8, -bw * 0.13, shY + tH * 0.74), mix(o.bib, "#ffffff", 0.1), { seed: seed + 73, w: 2 }) + fine(pp(-bw * 0.27, shY + tH * 0.42, bw * 0.27, shY + tH * 0.42), { w: 1.6, col: "#e8d8a0", op: 0.8 });
    }
    if (o.braces === "on") for (const sd of [-1, 1]) s += ink(pp(sd * bw * 0.32, shY + 2, sd * bw * 0.26, shY + tH * 0.5, sd * bw * 0.3, waist + 4), { w: 9, col: "#5a3a2a", taper: 0.02, seed: seed + 70 + sd }) + `<rect x="${n(sd * bw * 0.3 - 6)}" y="${n(waist - 8)}" width="12" height="16" fill="#c9a64a" stroke="${PAL.ink}" stroke-width="1"/>`;
    if (o.braces === "down" && !sit) for (const sd of [-1, 1]) s += ink(pp(sd * hip * 0.7, waist + 8, sd * (hip + 30) + sway * 4, waist + H * 0.12, sd * hip * 0.86, waist + H * 0.2), { w: 8, col: "#5a3a2a", taper: 0.04, seed: seed + 70 + sd });
    if (o.coat) { for (const sd of [-1, 1]) s += shape(pp(sd * bw * 0.34, shY - 6, sd * bw * 0.12, shY - 8, sd * 2, shY + tH * 0.46, sd * bw * 0.16, shY + tH * 0.5, sd * bw * 0.44, shY + tH * 0.2, sd * bw * 0.3, shY + tH * 0.14), mix(col, "#ffffff", 0.07), { seed: seed + 62 + sd, w: 2.8 }); for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) s += `<circle cx="${n(sd * bw * 0.13)}" cy="${n(shY + tH * (0.62 + i * 0.2))}" r="${n(bw * 0.04)}" fill="${mix(col, "#000000", 0.4)}" stroke="${PAL.ink}" stroke-width="1"/>`; s += fine(pp(bw * 0.02, shY + tH * 0.5, bw * 0.03 + sway * 2, hem - 6), { w: 2.2, op: 0.6 }) + (o.under ? shape(pp(-bw * 0.12, shY - 4, bw * 0.12, shY - 4, 0, shY + tH * 0.42), o.under, { seed: seed + 65, w: 2 }) : ""); }
    if (o.belt) s += poly(pp(-hip * 1.02, waist + 2, hip * 1.02, waist + 2, hip * 1.02, waist + 22, -hip * 1.02, waist + 22), o.belt, { seed: seed + 23, w: 2.4 }) + poly(pp(-12, waist, 12, waist, 12, waist + 24, -12, waist + 24), "#c9a64a", { seed: seed + 24, w: 1.8 });
  }
  if (o.prop) s += o.prop;
  if (o.held) s += o.held;   // what the hands hold: over the body, under the front arms
  for (const A of arms) if (!A.behind && o.part !== "body" && !o.armsOver) { s += A.svg; if (!back) { const sd = A.sd; s += cloth(pp(sd * bw * 0.2, shY - 1, sd * sho * 0.8, shY, sd * (sho + 4), shY + 30, sd * (sho + 1), shY + 66, sd * sho * 0.45, shY + 72, sd * bw * 0.22, shY + 40), o.cardigan || (o.robe ? col : sleeve), { seed: seed + 90 + sd, line: false, pat: o.cardigan ? null : o.pat }) + ink(pp(sd * sho * 0.8, shY, sd * (sho + 4), shY + 30, sd * (sho + 1), shY + 66), { w: 3.2, seed: seed + 92 + sd }); } }
  // ---- the head on the neck (tilt about the chin)
  const e = lifeE(seed, { ...(o.e || {}), fire: (o.e && o.e.fire) ?? o.fire }, o);
  s += g(head(o.who, { ...e, back }), { x: HX, y: HY, r: HR, px: 0, py: 0, sx: o.hs || 1 });
  if (o.collarUp) for (const sd of [-1, 1]) s += shape(pp(sd * bw * 0.08, shY + 30, sd * bw * 0.16, shY - 70, sd * bw * 0.44, shY - 40, sd * bw * 0.5, shY + 10, sd * bw * 0.32, shY + 44), mix(col, "#ffffff", 0.05), { seed: seed + 96 + sd, w: 3 }) + fine(pp(sd * bw * 0.2, shY - 50, sd * bw * 0.3, shY + 20), { w: 1.8, op: 0.5 });
  if (o.mid) s += o.mid;
  if (o.armsOver) for (const A of arms) if (!A.behind && o.part !== "body") s += A.svg;
  if (o.front) s += o.front;
  return o.fire ? underLit(s, o.fire * (o.flick ?? 1), -H * (o.fireFrom || 0), -H * (o.fireFrom ? 1.6 : 1)) : s;
}
// geometry of a figure (card px): head centre, shoulder y, waist y, for props + reach targets
export const figGeo = (who, H = 760, sit = false, seat = 215) => { const d = HD[who], w0 = -(H - d.hh * 1.13) + d.hh * 1.02 + 20 + H * 0.29, hc = -(H - d.hh * 1.13) + (sit === "chair" ? -w0 - seat - 34 : sit ? H * 0.4 : 0), chin = hc + d.hh * 1.02, shY = chin + 20, tH = H * (sit && sit !== "chair" ? 0.27 : 0.29); return { hc, chin, shY, waist: shY + tH, tH, hw: d.hw, hh: d.hh, H }; };

// ---- wardrobe: who -> fig options (o.wear picks the outfit)
const W_ = {
  grocer: (o) => ({ H: 805, bw: 140, kind: "skirt", hem: 0.2, flare: 0.74, col: "#efe8da", pat: { kind: "stripe", gap: 22, w: 3, a: "#8aa0c0" }, henley: true, legs: "#e2ab84", shoe: "bare", sleeve: "#efe8da" }),
  wife: (o) => ({ H: 755, bw: 112, kind: "long", col: SC.gown, pat: { kind: "dots", gap: 28, b: "#c8a8b8", r: 2.4 }, collar: "peter", shoe: "bare" }),
  mother: (o) => (o.wear === "robe" ? { H: 762, bw: 114, kind: "long", col: "#a8607a", pat: { kind: "quilt", gap: 30, a: "#6a3048", b: "#f2dcd0" }, robe: "#8a4a62", trim: "#f2dcd0", shoe: "#6a3a4a", e: { loose: true } }
    : { H: 762, bw: 114, kind: "skirt", hem: 0.13, col: "#6e80b0", pat: { kind: "floral", gap: 24, a: "#f2e6d0", b: "#e8b84a" }, collar: "peter", apron: o.apron ? "#f4ecd8" : null, legs: "#d8b89a", shoe: "#3a2a28", belt: null }),
  father: (o) => ({ H: 830, bw: 138, kind: "pants", col: "#ece4d2", henley: true, braces: "on", legs: "#4a4250", shoe: o.shoe || "#3a2a22", sleeve: "#ece4d2" }),
  neighbor: () => ({ H: 805, bw: 132, kind: "pants", col: "#f0eadc", collar: "shirt", vest: "#6a3a3a", vestPat: { kind: "stripe", gap: 10, w: 2, a: "#4a2626" }, tie: "#2a3a5a", legs: "#3a3a44", shoe: "#2a2220", sleeve: "#f0eadc" }),
  girl: () => ({ H: 600, bw: 90, kind: "long", col: "#f6e8ec", pat: { kind: "floral", gap: 20, a: "#e8a0b0", b: "#f2d070" }, collar: "peter", shoe: "bare" }),
  boy: () => ({ H: 520, bw: 84, kind: "pants", col: "#c8d8ea", pat: { kind: "stripe", gap: 16, w: 4, a: "#6a88b8" }, legs: "#c8d8ea", shoe: "bare", buttons: "#f6f2ea" }),
  police: () => ({ H: 835, bw: 144, kind: "pants", col: "#2a3456", coat: true, under: "#2a3456", buttons: SC.brass, belt: "#1e1a1a", legs: "#232a44", shoe: "#121216", sleeve: "#2a3456" }),
  editor: () => ({ H: 800, bw: 130, kind: "pants", col: "#f0ece2", pat: { kind: "stripe", gap: 14, w: 2, a: "#b8c4d8" }, collar: "shirt", vest: "#4a4a54", tie: "#7a2a2a", legs: "#4a4a54", shoe: "#2a2220", sleeve: "#f0ece2", garter: "#b8302a" }),
  newsboy: () => ({ H: 640, bw: 100, kind: "pants", col: "#7a6248", pat: { kind: "plaid", gap: 20, a: "#4a3a2a", b: "#c8b088" }, collar: "shirt", collarCol: "#e8e0cc", legs: "#5a4a3a", socks: "#3a3a44", shoe: "#3a2a22", coat: true, under: "#e8e0cc" }),
  oct: () => ({ H: 750, bw: 112, kind: "long", col: "#e6e0ea", pat: { kind: "dots", gap: 26, b: "#a8a0c0", r: 2 }, collar: "peter", shoe: "bare", shawl: true }),
  axeman: () => ({ H: 935, bw: 172, kind: "long", hem: 0.05, col: "#2c2a38", skirtCol: "#2c2a38", coat: true, under: "#1a1820", belt: "#1a1820", legs: "#1e1e28", shoe: "#141418", sleeve: "#2c2a38", collarUp: true, handCol: "#24222c" }),
  manA: () => ({ H: 815, bw: 134, kind: "pants", col: "#f0eadc", collar: "shirt", vest: "#3a4a5a", tie: "#8a2a2a", legs: "#3a3a44", shoe: "#2a2220", sleeve: "#f0eadc" }),
  manB: () => ({ H: 805, bw: 132, kind: "pants", col: "#c8b890", collar: "shirt", braces: "on", legs: "#5a4a3a", shoe: "#2a2220", tie: "#2a4a3a" }),
  womanA: () => ({ H: 760, bw: 110, kind: "skirt", hem: 0.18, col: "#c84a5a", pat: { kind: "dots", gap: 22, b: "#f6d8c0", r: 2.4 }, collar: "peter", legs: "#b87a5a", shoe: "#2a1a1a", belt: "#6a1a2a" }),
  womanB: () => ({ H: 760, bw: 110, kind: "skirt", hem: 0.18, col: "#4a8a7a", pat: { kind: "floral", gap: 22, a: "#f6e8c8", b: "#e8b84a" }, collar: "peter", legs: "#f0c4a2", shoe: "#2a1a1a", belt: "#1e4a3a" }),
};
export function cast(who, o = {}) { const w = W_[who](o); return fig({ who, ...w, ...o, e: { ...(w.e || {}), ...(o.e || {}) } }); }
export const castH = (who, o = {}) => W_[who](o).H;


function castIn(K, S, Ls, list, def = {}) {
  const out = [];
  for (const p0 of list || []) { const p = { ...def, ...p0 }, o = { ...p };
    if (p.armsW) { const A = o.arms || ["down", "down"]; o.arms = p.armsW.map((w, i) => { const r = w && toCardPx(K, p.pos, MPP, w); return r ? { to: r, pose: (p.armsPose && p.armsPose[i]) || "palm", bend: p.armsBend ?? 0.16 } : A[i]; }); }
    let sxk = 1;   // turnK 0..1: a turn on the spot, front -> profile (the card narrows, the face slides to the side) -> back
    if (p.turnK != null) { const a = clamp(p.turnK), dir = p.turnDir || 1; o.back = a > 0.5; o.e = { ...(o.e || {}), turn: dir * Math.sin(a * PI) * (a > 0.5 ? 1 : 1) }; sxk = Math.max(0.5, Math.abs(Math.cos(a * PI))); }
    if (!p.noShadow && Math.abs(p.pos[1] || 0) < 0.02) { if (p.pose === "sit") { const dx = p.pos[0] - K.C[0], dz = p.pos[2] - K.C[2], dl = Math.hypot(dx, dz) || 1, q = vadd(p.pos, [dx / dl * 0.07, 0, dz / dl * 0.07]); S.add(p.pos, floorShadow(K, q, 0.36, 0.13, 0.36) + floorShadow(K, q, 0.24, 0.08, 0.5), 2.5); } else S.add(p.pos, floorShadow(K, p.pos, 0.26, 0.15, 0.28), 2.5); }
    const c = cardAt(S, K, Ls, p.pos, MPP, () => { let s = p.side ? `<g transform="scale(${p.side < 0 ? -1 : 1},1)">${sideFig(o)}</g>` : cast(p.who, o); if (sxk < 0.999) s = `<g transform="scale(${n(sxk)},1)">${s}</g>`; return p.blur ? `<g style="filter:blur(${n(p.blur * AK)}px)">${s}</g>` : s; }, p.bias || 0, { lit: p.lit, lo: p.lo ?? 0.7, flip: p.flip ? -1 : 1 });
    out.push(c); }
  return out;
}
// a hanging cord between two screen points: a sagging curve that swings (sw px)
const cordS = (a, b, sag, sw = 0, w = 5, col = "#2a2228") => { const mx = (a[0] + b[0]) / 2 + sw, my = Math.max(a[1], b[1]) + sag; return ink([a, [lerp(a[0], mx, 0.5) + sw * 0.4, lerp(a[1], my, 0.8)], [mx, my], [lerp(b[0], mx, 0.5) + sw * 0.4, lerp(b[1], my, 0.8)], b], { w, col, taper: 0.02, seed: 64001 }) + ink([a, [lerp(a[0], mx, 0.5) + sw * 0.4 - 1, lerp(a[1], my, 0.8) - 1], [mx, my - 1]], { w: w * 0.3, col: "#8a8090", op: 0.6, taper: 0.2 }); };
// paper chain / garland between two world points (a sagging row of links)

// ---- the handwriting on the back of the photo: a stroke-drawn 1960s ballpoint hand (the ONLY lettering in the film)
const GLY = {
  H: [1.05, pp(0.18, -1.9, 0.14, 0), pp(0.86, -1.9, 0.84, 0), pp(0.16, -1.0, 0.85, -1.02)], M: [1.25, pp(0.1, 0, 0.2, -1.9, 0.62, -0.7, 1.02, -1.9, 1.12, 0)], c: [0.8, pp(0.7, -0.86, 0.42, -1, 0.14, -0.7, 0.16, -0.22, 0.42, 0, 0.74, -0.16)], ",": [0.34, pp(0.16, -0.08, 0.14, 0.1, 0.02, 0.3)],
  o: [0.95, pp(0.5, -1, 0.14, -0.78, 0.12, -0.25, 0.42, 0, 0.76, -0.22, 0.8, -0.75, 0.5, -1, 0.95, -0.86)], u: [1, pp(0.06, -1, 0.1, -0.3, 0.32, 0, 0.6, -0.2, 0.74, -1), pp(0.74, -1, 0.76, -0.15, 1, 0)], i: [0.52, pp(0.15, -1, 0.19, -0.15, 0.45, 0), pp(0.14, -1.5, 0.19, -1.42)],
  s: [0.78, pp(0.62, -0.85, 0.32, -1, 0.14, -0.74, 0.5, -0.45, 0.62, -0.2, 0.36, 0, 0.05, -0.15)], d: [1, pp(0.7, -0.8, 0.4, -1, 0.13, -0.6, 0.16, -0.15, 0.4, 0, 0.7, -0.3), pp(0.73, -1.9, 0.73, -0.2, 0.98, 0)], e: [0.86, pp(0.13, -0.5, 0.6, -0.56, 0.7, -0.85, 0.42, -1, 0.15, -0.7, 0.15, -0.25, 0.42, 0, 0.8, -0.2)],
  r: [0.72, pp(0.1, -1, 0.15, 0), pp(0.15, -0.6, 0.36, -0.95, 0.7, -0.88)], l: [0.46, pp(0.15, -1.9, 0.19, -0.15, 0.42, 0)], v: [0.9, pp(0.05, -1, 0.38, 0, 0.72, -1, 0.9, -0.94)], b: [0.9, pp(0.12, -1.9, 0.15, 0), pp(0.15, -0.6, 0.45, -1, 0.75, -0.65, 0.7, -0.2, 0.4, 0, 0.15, -0.14)],
  t: [0.66, pp(0.3, -1.7, 0.33, -0.15, 0.58, 0), pp(0.04, -1, 0.64, -1.03)], h: [0.9, pp(0.12, -1.9, 0.15, 0), pp(0.15, -0.6, 0.45, -1, 0.7, -0.8, 0.73, 0)], a: [1, pp(0.7, -0.8, 0.4, -1, 0.13, -0.6, 0.16, -0.15, 0.4, 0, 0.7, -0.3), pp(0.73, -1, 0.75, -0.15, 0.98, 0)],
  n: [0.88, pp(0.1, -1, 0.14, 0), pp(0.14, -0.6, 0.42, -1, 0.68, -0.8, 0.71, 0)], k: [0.84, pp(0.12, -1.9, 0.15, 0), pp(0.68, -1, 0.17, -0.45, 0.72, 0)], y: [0.9, pp(0.05, -1, 0.1, -0.3, 0.32, 0, 0.6, -0.25, 0.7, -1), pp(0.7, -1, 0.68, 0.4, 0.4, 0.85, 0.1, 0.6)],
  L: [1, pp(0.3, -1.9, 0.22, -0.1, 0.1, 0, 0.9, -0.03)], S: [0.98, pp(0.82, -1.7, 0.5, -1.9, 0.18, -1.6, 0.3, -1.1, 0.72, -0.8, 0.84, -0.35, 0.5, 0, 0.1, -0.25)], I: [0.8, pp(0.4, -1.9, 0.4, 0), pp(0.14, -1.9, 0.66, -1.9), pp(0.14, 0, 0.66, 0)], F: [0.92, pp(0.26, -1.9, 0.26, 0), pp(0.2, -1.9, 0.92, -1.93), pp(0.26, -1, 0.7, -1.03)],
  B: [0.98, pp(0.2, -1.9, 0.2, 0), pp(0.2, -1.9, 0.6, -1.85, 0.76, -1.45, 0.55, -1.05, 0.22, -1), pp(0.22, -1, 0.72, -0.9, 0.86, -0.45, 0.6, -0.05, 0.2, 0)], A: [0.98, pp(0.05, 0, 0.46, -1.9, 0.87, 0), pp(0.22, -0.7, 0.72, -0.7)],
  9: [0.92, pp(0.76, -1.5, 0.5, -1.9, 0.18, -1.55, 0.4, -1.05, 0.76, -1.4, 0.77, -1.85, 0.72, 0)], 0: [0.96, pp(0.5, -1.9, 0.16, -1.4, 0.16, -0.5, 0.5, 0, 0.82, -0.5, 0.82, -1.4, 0.5, -1.9)], 1: [0.7, pp(0.2, -1.5, 0.5, -1.9, 0.5, 0)],
  3: [0.92, pp(0.15, -1.7, 0.5, -1.9, 0.78, -1.5, 0.45, -1, 0.8, -0.6, 0.5, 0, 0.12, -0.25)], 2: [0.92, pp(0.15, -1.5, 0.45, -1.9, 0.78, -1.5, 0.15, 0, 0.86, -0.03)], 5: [0.92, pp(0.78, -1.9, 0.26, -1.88, 0.2, -1.1, 0.55, -1.2, 0.82, -0.7, 0.55, 0, 0.12, -0.2)],
};
export function script(text, x, y, size, seed = 1, o = {}) {
  let s = "", cx = x; const col = o.col || "#27356e", sl = o.slant ?? 0.26;
  [...text].forEach((ch, i) => { if (ch === " ") { cx += size * 0.6; return; } const G = GLY[ch]; if (!G) return; const jy = (h2(seed, i) - 0.5) * size * 0.1, js = 1 + (h2(seed, i, 2) - 0.5) * 0.12;
    for (let k = 1; k < G.length; k++) s += ink(G[k].map(([gx, gy]) => [cx + (gx * js - gy * sl) * size, y + jy + gy * size * js]), { w: Math.max(2.2, size * 0.085) * (o.wk || 1), col, seed: seed * 31 + i * 7 + k, taper: 0.12, wob: size * 0.012, press: 0.5 });
    cx += G[0] * size * js + size * 0.08; });
  return s;
}
// THE PHOTO (centre 0,0; 640 x 860): a deckle-edged black-and-white snapshot of a young man, mid-20s: dark hair, Louis's
// cowlick, a slight gap-toothed grin. face = false -> the back (cream paper, foxing, the handwriting).

// ================================================================ PART B: the Axeman episode (Opus design)
export const geo = (who, o = {}) => figGeo(who, castH(who, o), o.pose === "chair" ? "chair" : o.pose === "sit", o.seat ?? 215);
const cardPt = (c, x, y) => (c ? [c.S[0] + c.k * x, c.S[1] + c.k * y] : null);
const mulP = (P, col, op) => (P ? `<path d="${pth(P)}Z" fill="${col}" opacity="${n(op)}" style="mix-blend-mode:multiply"/>` : "");
const scrP = (P, col, op) => (P ? `<path d="${pth(P)}Z" fill="${col}" opacity="${n(op)}" style="mix-blend-mode:screen"/>` : "");
const clipTo = (P, inner) => { if (!P) return ""; const id = uid("cl"); return `<clipPath id="${id}"><path d="${pth(P)}Z"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const lampFlick = (t, seed = 0) => 0.9 + 0.06 * Math.sin(t * 9.1 + seed) * Math.sin(t * 2.7 + seed) + 0.04 * Math.sin(t * 23.3 + seed * 3);

// ---- SIDE VIEW (profile) of any cast member, design px, feet at 0, facing +x. o: walk (phase), near / far ({ to, pose }), nod, tilt
export function sideFig(o = {}) {
  const who = o.who || "manA", Wd = W_[who](o), hd = HD[who], H = Wd.H, sk = hd.sk || SK, col = Wd.col, pants = Wd.kind === "pants", legC = Wd.legs || "#3a3640", shoe = Wd.shoe === "bare" ? sk : (Wd.shoe || "#2a2220"), seed = hd.seed + 900, L_ = idle(seed);
  const ph = o.walk, wk = ph != null, f = wk ? ph * 2 * PI : 0, A = 0.36, bob = wk ? -9 * Math.abs(Math.cos(f)) : 0, br = L_.breath * 2;
  const hem = pants ? -430 : Wd.kind === "long" ? -26 : -170, kid = H < 700, K8 = 850 / H, G_ = figGeo(who, H), SY = G_.shY * K8, dT = SY + 700, hs = 2.13 * hd.hh / 126 * K8;
  const leg = (phi, dark) => { const th = wk ? A * Math.sin(phi) : (dark ? -0.05 : 0.04), kb = wk ? 0.75 * Math.max(0, Math.cos(phi)) * (Math.sin(phi) < 0.6 ? 1 : 0.4) : 0, hp = [dark ? 6 : -4, -440], kn = [hp[0] + 205 * Math.sin(th), hp[1] + 205 * Math.cos(th)], ft = [kn[0] + 222 * Math.sin(th - kb), kn[1] + 222 * Math.cos(th - kb)], c = dark ? mix(legC, "#000000", 0.2) : legC;
    return tube([hp, kn], pants ? [112, 92] : [70, 60], c, { seed: seed + (dark ? 1 : 2), w: 3.2 }) + tube([kn, ft], pants ? [88, 66] : [56, 44], c, { seed: seed + (dark ? 3 : 4), w: 3.2 }) + shape(pp(ft[0] - 30, ft[1] - 16, ft[0] + 50, ft[1] - 18, ft[0] + 84, ft[1] + 4, ft[0] + 80, ft[1] + 16, ft[0] - 32, ft[1] + 16), shoe, { seed: seed + (dark ? 5 : 6), w: 2.8 }); };
  const armS = (spec, dark) => { const S0 = [dark ? 10 : -6, -650 + br + dT], sw = wk ? 0.5 * Math.sin(f + (dark ? 0 : PI)) : 0, T = spec && spec.to ? spec.to : [S0[0] + 310 * Math.sin(sw) + (dark ? 0 : 6), S0[1] + 316 * Math.cos(sw)], a = 168, b = 160;
    const dx = T[0] - S0[0], dy = T[1] - S0[1], dl = Math.hypot(dx, dy) || 1, d = Math.min(dl, a + b - 2), ux = dx / dl, uy = dy / dl, x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
    let E = [S0[0] + ux * x - uy * h, S0[1] + uy * x + ux * h]; const E2 = [S0[0] + ux * x + uy * h, S0[1] + uy * x - ux * h]; if (E2[1] > E[1] || (Math.abs(E2[1] - E[1]) < 4 && E2[0] < E[0])) E = E2;
    const Hn = [S0[0] + ux * d, S0[1] + uy * d], c = dark ? mix(Wd.sleeve || col, "#000000", 0.22) : mix(Wd.sleeve || col, "#000000", 0.04), fx = (Hn[0] - E[0]) / b, fy = (Hn[1] - E[1]) / b, hc = Wd.handCol || sk;
    let r = tube([S0, E], [70, 58], c, { seed: seed + (dark ? 10 : 11), w: 3.2 }) + tube([E, Hn], [56, 46], c, { seed: seed + (dark ? 12 : 13), w: 3.2 });
    if (spec && spec.pose === "point") r += tube([[Hn[0] + fx * 20, Hn[1] + fy * 20], [Hn[0] + fx * 74, Hn[1] + fy * 74]], [22, 18], hc, { seed: seed + 14, w: 2.4 });
    return r + shape(ell(Hn[0] + fx * 18, Hn[1] + fy * 18, 30, 27, 10), hc, { seed: seed + (dark ? 15 : 16), w: 2.6 }) + tube([[Hn[0] + fx * 6 - fy * 18, Hn[1] + fy * 6 + fx * 18], [Hn[0] + fx * 30 - fy * 26, Hn[1] + fy * 30 + fx * 26]], [18, 15], hc, { seed: seed + 17, w: 2.2 }); };
  let s = armS(o.far, true);
  if (pants || Wd.kind === "skirt") s += leg(f + PI, true) + leg(f, false); else s += [[-30, true], [8, false]].map(([x, dk]) => shape(pp(x - 20, -40, x + 74, -40, x + 80, 0, x - 26, 0), shoe, { seed: seed + (dk ? 5 : 6), w: 2.8 })).join("");
  // the body: chest forward, the back straight; a skirt / gown / long coat below the waist
  const sx = L_.sway * 4 + (wk ? 10 * Math.sin(f) : 0), bk = Wd.skirtCol || col;
  s += shape(pp(-70, -612 + br + dT, -62, -690 + br + dT, -18, -708 + br + dT, 40, -694 + br + dT, 66, -640 + br + dT, 64, -520 + dT * 0.5, 60, -430, -64, -430), col, { seed: seed + 20, w: 3.4 });
  if (!pants) s += cloth(pp(-66, -440, 62, -440, (Wd.kind === "long" ? 96 : 84) + sx, hem, -86 + sx * 0.6, hem), bk, { seed: seed + 24, w: 3.4, pat: Wd.pat }) + foldsV(-50, 60, -400, hem, 3, seed + 25, sx);
  if (Wd.coat) s += ink(pp(-64, -440, 62, -436), { w: 13, col: Wd.belt || mix(col, "#000000", 0.3), taper: 0.01 }) + ink(pp(30, -694, 56, -610, 34, -540), { w: 3, op: 0.6 });
  else if (pants) s += ink(pp(-60, -432, 58, -430), { w: 11, col: mix(legC, "#000000", 0.3), taper: 0.01 });
  if (Wd.braces === "on") s += ink(pp(20, -700, 40, -560, 34, -440), { w: 9, col: "#5a3a2a", taper: 0.02 });
  if (Wd.vest) s += shape(pp(-60, -690, 40, -690, 62, -600, 58, -440, -62, -440), Wd.vest, { seed: seed + 26, w: 2.6 });
  if (Wd.collarUp) s += shape(pp(-46, -720, -30, -800, 20, -790, 40, -700), mix(col, "#ffffff", 0.05), { seed: seed + 27, w: 3 });
  // the head in profile on an attached neck
  const nod = (o.nod || 0) + L_.sway * 0.8, hy = G_.hc * K8 + br, st = hd.style, hair = hd.hair, hdk = mix(hair, "#000000", 0.35);
  s += attachedNeck({ base: { x: 2, y: -690 + br + dT }, head: { x: 8, y: hy }, rot: nod, scale: hs, jaw: 50, wTop: 26, wBot: 29, skin: st === "faceless" ? "#2a2632" : sk, lw: 3 * AK });
  let h = "";
  if (st === "braid") h += tube(pp(-44, 6, -60, 120, -50 + L_.sway * 4, 240), [36, 30, 20], hair, { seed: seed + 40, w: 2.6 }) + [0, 1, 2, 3, 4].map((i) => fine(pp(-66, 30 + i * 44, -52, 40 + i * 44, -38, 30 + i * 44), { w: 1.6, col: mix(hair, "#ffffff", 0.2) })).join("");
  if (st === "long") h += shape(pp(-62, -40, -78, 80, -70 + L_.sway * 4, 190, -30, 200, -20, 40), hair, { seed: seed + 41, w: 2.8 }) + strands((u) => pp(-60 + u * 30, -30, -70 + u * 30 + L_.sway * 4, 180), (u) => (u > 0.4 && u < 0.7 ? "#4a4048" : mix(hair, "#ffffff", 0.3)), seed + 42, 4);
  if (st === "braids") h += tube(pp(-50, 10, -66, 80, -60 + L_.sway * 4, 150), [26, 24, 16], hair, { seed: seed + 43, w: 2.6 }) + shape(pp(-74, 140, -48, 138, -50, 156, -74, 158), "#c83a3a", { seed: seed + 44, w: 2 });
  const face = st === "faceless" ? "#14121c" : sk;
  h += shape(pp(-56, -6, -50, -44, -20, -64, 22, -62, 44, -42, 50, -16, 66, 8, 50, 16, 52, 28, 45, 34, 47, 48, 32, 62, 2, 62, -28, 50, -50, 26), face, { seed: seed + 30, w: 3.2 });
  if (st !== "faceless") {
    const e = lifeE(seed, o.e || {}, o);
    h += shape(ell(-12, 4, 10, 15, 8), mix(sk, "#7a3a50", 0.18), { seed: seed + 31, w: 2 });
    h += e.blink ? ink(pp(24, -8, 38, -6), { w: 3 }) : shape(ell(30, -8, 9, 7, 8), "#ffffff", { seed: seed + 32, w: 1.6 }) + `<circle cx="${n(33 + (e.look ? e.look[0] * 2 : 0))}" cy="-8" r="4.4" fill="${PAL.ink}"/>`;
    h += ink(pp(16, -26, 44, -22 - (o.brow || 0) * 8), { w: 5, col: hair === "#9a929a" ? "#6a6068" : hair }) + (o.talk || (o.e && (o.e.mouth === "open" || o.e.mouth === "o")) ? shape(ell(42, 41, 9, 8, 7), "#5a1a22", { seed: seed + 33, w: 1.8 }) : ink(pp(32, 41, 48, 39), { w: 3 }));
    if (hd.mous) h += shape(pp(36, 28, 60, 26, 62, 36, 40, 38), mix(hair, "#8a8088", 0.3), { seed: seed + 34, w: 2 });
    if (hd.specs) h += ink(ell(30, -8, 15, 13, 10), { w: 2.6, closed: true, col: "#5a4a3a" }) + ink(pp(16, -10, -20, -14), { w: 2.4, col: "#5a4a3a" });
    if (hd.freckles) h += dots(14, 4, 26, 14, 6, { seed: seed + 35, col: "#b87050", r0: 1.4 });
    if (hd.blush) h += op_(shape(ell(18, 14, 12, 8, 8), "#e88a8a", { line: false }), 0.45);
  } else if (o.glint) h += `<ellipse cx="34" cy="-8" rx="5" ry="2" fill="#cfe0ff" opacity="${n(0.5 * o.glint)}"/>`;
  // hair / hats in profile
  if (st === "faceless") h += shape(pp(-110, -30, -60, -50, 0, -54, 70, -48, 122, -28, 110, -18, 50, -34, -50, -32, -100, -18), "#2c2a36", { seed: seed + 50, w: 3.4 }) + shape(pp(-58, -40, -56, -100, -20, -118, 30, -112, 54, -92, 58, -42), "#302e3a", { seed: seed + 51, w: 3.2 }) + shape(pp(-58, -40, -57, -58, 56, -60, 57, -42), "#16141c", { seed: seed + 52, w: 2 });
  else if (st === "cap") h += shape(pp(-60, -36, -62, -96, 30, -104, 56, -60, 54, -36), "#26304e", { seed: seed + 50, w: 3.2 }) + shape(pp(40, -40, 96, -34, 94, -24, 40, -28), "#121420", { seed: seed + 51, w: 2.6 }) + shape(pp(-18, -80, 4, -80, 2, -60, -16, -60), SC.brass, { seed: seed + 52, w: 2 });
  else if (st === "flat") h += shape(pp(-62, -30, -60, -76, 0, -92, 70, -78, 88, -50, 54, -40), "#8a7458", { seed: seed + 50, w: 3.2 }) + shape(pp(46, -44, 96, -38, 92, -30, 44, -34), "#6a5a44", { seed: seed + 51, w: 2.4 });
  else {
    h += shape(pp(-60, 0, -58, -48, -22, -72, 26, -68, 46, -46, 22, -50, -8, -40, -22, -12, -30, 22, -52, 26), hair, { seed: seed + 34, w: 2.8 });
    if (st === "pin") h += shape(ell(-48, -50, 26, 24, 10), hair, { seed: seed + 36, w: 2.6 }) + fine(ell(-48, -50, 12, 10, 8).slice(0, 6), { w: 1.6, col: hdk });
    if (st === "visor") h += shape(pp(-40, -52, 30, -56, 34, -44, -40, -40), "#2a5a3a", { seed: seed + 37, w: 2.2 }) + `<path d="${pth(pp(28, -54, 92, -40, 90, -30, 30, -42))}Z" fill="#3a9a5a" opacity="0.6"/>` + ink(pp(28, -54, 92, -40, 90, -30), { w: 2.6, col: "#1a4a2a" });
    if (st === "cow") h += shape(pp(-6, -66, 6, -100, 20, -70), hair, { seed: seed + 38, w: 2.4 });
  }
  if (o.bandage) h += shape(pp(-60, -40, -40, -60, 30, -62, 50, -40, 44, -24, -56, -20), "#f6f4ee", { seed: seed + 60, w: 2.6 });
  s += g(h, { x: 8, y: hy, r: nod, sx: hs });
  s += (o.prop || "") + armS(o.near, false);
  return g(s, { y: bob, sx: (kid ? H / 760 : H / 850), sy: H / 850, r: o.tilt || 0 });
}
// a 3/4 or side or front pose of any cast member for the turnaround sheet: view 0 front, 0.5 three-quarter, 1 profile
export function turnaround(who, view, o = {}) {
  if (view >= 1) return sideFig({ who, ...o });
  if (view <= 0) return cast(who, o);
  return `<g transform="scale(0.88,1)">${cast(who, { ...o, e: { ...(o.e || {}), turn: 0.75, look: [0.6, 0] }, headX: 8 })}</g>`;
}

// ================================================================ PROPS of 1918-19 (design px; origin noted per prop)
// THE AXE (the family's own, by the stove): origin = the hook point through the eye; head across the top (bit to the left,
// a bright honed edge that catches light: shine 0..1), the hickory haft hanging down 760 px with a swelled knob
export function axe(o = {}) {
  const { seed = 80000, shine = 0.5 } = o, steel = "#8a94a4", steelD = "#5a6272", haft = "#b8844a"; let s = "";
  s += tube(pp(20, 40, 24, 300, 30, 560, 26, 760), [34, 36, 34, 40], haft, { seed: seed + 1, w: 3.2 }) + shape(ell(27, 770, 26, 18, 10), mix(haft, "#3a2010", 0.25), { seed: seed + 2, w: 2.8 });
  s += grain(14, 80, 22, 640, { seed: seed + 3, ang: PI / 2, dens: 1.4 }) + ink(pp(36, 90, 40, 560), { w: 3, col: "#ffe0b0", op: 0.45 });
  s += shape(pp(-150, -46, -118, -30, -40, -14, 60, -22, 70, 0, 70, 52, 60, 62, -40, 50, -118, 58, -150, 74), steel, { seed: seed + 4, w: 3.4 });
  s += op_(shape(pp(-40, 22, 60, 20, 66, 56, -40, 50), steelD, { line: false }), 0.6) + shape(pp(-150, -46, -126, -36, -126, 66, -150, 74), mix("#e8f0ff", steel, 1 - shine), { seed: seed + 5, w: 2.4 });
  s += shape(ell(20, 18, 12, 9, 8), "#1e1a22", { line: false }) + dots(-100, -20, 150, 60, 10, { seed: seed + 6, col: "#8a4a2a", r0: 2.4, op: 0.55 });
  if (shine > 0.4) s += glint(-140, -30, 26 * shine, "#f4f8ff") + glint(-136, 50, 14 * shine, "#e8f0ff");
  return s;
}
// the iron S-hook on its little wall plate (origin = where the axe's eye hangs)
export const hook = (o = {}) => { const { seed = 80050, swing = 0 } = o; return poly(pp(-24, -110, 24, -110, 24, -60, -24, -60), "#3a3a44", { seed, w: 2.6 }) + `<circle cx="0" cy="-85" r="5" fill="#8a8a98"/>` + g(ink(pp(0, -70, 0, -26, 14, -6, 0, 10, -14, 0), { w: 9, col: "#2a2a34", seed: seed + 1, taper: 0.08 }) + ink(pp(3, -62, 3, -30), { w: 2.4, col: "#8a8a98", op: 0.8 }), { y: -70, r: swing, py: 0 }); };
// the cold chisel / framing chisel: origin = the cutting edge, the tool pointing toward -x
export function chisel(o = {}) { const { seed = 80100 } = o; let s = shape(pp(0, -14, 120, -18, 130, -10, 130, 10, 120, 18, 0, 14), "#9aa4b4", { seed, w: 2.6 }) + poly(pp(130, -20, 150, -20, 150, 20, 130, 20), "#c9a64a", { seed: seed + 1, w: 2.2 });
  s += shape(pp(150, -24, 300, -28, 320, -18, 320, 18, 300, 28, 150, 24), "#a86a3a", { seed: seed + 2, w: 2.8 }) + grain(160, -18, 150, 36, { seed: seed + 3, dens: 2 }) + ink(pp(4, -8, 116, -12), { w: 2.4, col: "#f0f6ff", op: 0.8 }); return s; }
// kerosene lamp: base centre (0,0), ~420 tall: brass foot, glass font with oil, burner, glass chimney; low = wick turned down
export function keroLamp(o = {}) {
  const { seed = 80200, t = 0, low = 0.5 } = o, fl = lampFlick(t, seed); let s = "";
  s += shape(pp(-70, 0, -60, -30, -26, -50, 26, -50, 60, -30, 70, 0), SC.brass, { seed, w: 2.8 }) + tube(pp(0, -50, 0, -110), [30, 22], SC.brass, { seed: seed + 1, w: 2.4 });
  s += shape(pp(-60, -110, -82, -170, -60, -230, 60, -230, 82, -170, 60, -110), "#b8d4cc", { seed: seed + 2, w: 2.8 }) + op_(shape(pp(-70, -150, 70, -150, 60, -112, -60, -112), "#d8a83a", { line: false }), 0.7) + ink(pp(-50, -210, -62, -150), { w: 4, col: "#ffffff", op: 0.6 });
  s += poly(pp(-40, -230, 40, -230, 34, -262, -34, -262), SC.brass, { seed: seed + 3, w: 2.4 });
  const fh = (30 + 50 * low) * fl; s += shape(pp(-12, -268, 0, -268 - fh, 12, -268), "#ffd060", { line: false }) + shape(pp(-6, -268, 0, -268 - fh * 0.6, 6, -268), "#fff6d0", { line: false });
  s += `<path d="M-30,-262 Q-46,-330 -24,-380 L24,-380 Q46,-330 30,-262Z" fill="#fff8e0" opacity="0.28" stroke="${PAL.ink}" stroke-width="2.4"/>` + ink(pp(-20, -340, -14, -290), { w: 3, col: "#ffffff", op: 0.7 });
  return s;
}
// garlic braids + dried red peppers on one nail (origin = the nail), ~500 tall
export function garlicPeppers(o = {}) { const { seed = 80300, sway = 0 } = o; let s = `<circle cx="0" cy="0" r="7" fill="#3a3a44"/>`;
  for (const [dx, k] of [[-46, 7], [40, 6]]) { s += ink(pp(0, 0, dx * 0.6, 60, dx, 120), { w: 5, col: "#c8a060" }); for (let i = 0; i < k; i++) { const y = 110 + i * 52, x = dx + Math.sin(i * 1.7) * 10 + sway * i * 0.6; s += shape(pp(x - 26, y, x - 22, y - 22, x, y - 34, x + 22, y - 22, x + 26, y, x + 6, y + 22, x, y + 34, x - 6, y + 22), i % 3 === 2 ? "#e8d8c8" : SC.garlic, { seed: seed + i + dx, w: 2.4 }) + fine(pp(x - 4, y - 28, x - 6, y + 18), { w: 1.4, op: 0.5 }) + fine(pp(x + 8, y - 24, x + 10, y + 16), { w: 1.4, op: 0.4 }); } }
  for (let i = 0; i < 9; i++) { const y = 70 + i * 40, x = sway * i * 0.8 + (i % 2 ? 12 : -12); s += shape(pp(x, y - 18, x + 16, y - 8, x + 10 + (i % 2 ? 14 : -14), y + 40, x - 4, y - 6), i % 4 === 3 ? "#8a2018" : SC.pepper, { seed: seed + 40 + i, w: 2.2 }) + ink(pp(x, y - 18, x + 4, y - 30), { w: 3, col: "#4a6a2a" }); }
  return s; }
// a jar row on a shelf: preserves, beans, pickled peppers, an olive-oil tin (origin = shelf top centre)
export function jars(o = {}) { const { seed = 80400, k = 6, w = 640 } = o; let s = ""; const C = ["#c8502a", "#e0b040", "#7a9a3a", "#a83a4a", "#e8d0a0", "#5a7a3a"];
  for (let i = 0; i < k; i++) { const x = -w / 2 + (i + 0.5) * w / k, h = 110 + 40 * h2(seed, i), wd = w / k * 0.7, tin = i === 2;
    if (tin) { s += poly(pp(x - wd / 2, 0, x + wd / 2, 0, x + wd / 2, -h - 20, x - wd / 2, -h - 20), "#d8b84a", { seed: seed + i, w: 2.4 }) + poly(pp(x - wd / 2 + 6, -h * 0.7, x + wd / 2 - 6, -h * 0.7, x + wd / 2 - 6, -h * 0.25, x - wd / 2 + 6, -h * 0.25), "#3a6a3a", { seed: seed + i + 9, w: 1.6 }) + shape(ell(x, -h * 0.47, wd * 0.18, h * 0.1, 8), "#e8c84a", { line: false }) + ink(pp(x + wd * 0.2, -h - 20, x + wd * 0.2, -h - 40), { w: 6, col: "#a88a3a" }); continue; }
    s += shape(pp(x - wd / 2, -4, x - wd / 2 - 4, -h * 0.8, x - wd * 0.36, -h, x + wd * 0.36, -h, x + wd / 2 + 4, -h * 0.8, x + wd / 2, -4), mix(C[i % C.length], "#ffffff", 0.1), { seed: seed + i, w: 2.4 }) + poly(pp(x - wd * 0.4, -h, x + wd * 0.4, -h, x + wd * 0.4, -h - 16, x - wd * 0.4, -h - 16), i % 2 ? "#c9a64a" : "#e8e0d0", { seed: seed + i + 20, w: 2 });
    s += ink(pp(x - wd * 0.3, -h * 0.75, x - wd * 0.3, -h * 0.25), { w: 4, col: "#ffffff", op: 0.5 }) + dots(x - wd * 0.4, -h * 0.7, wd * 0.8, h * 0.5, 6, { seed: seed + i + 30, col: mix(C[i % C.length], "#000000", 0.3), r0: 4, op: 0.5 }); }
  return s; }
// the small saint's picture (Saint Joseph, the grocer's patron: a brown-robed figure under a gold halo, no words) with a
// dried palm frond tucked behind the gilt frame (origin = top centre, ~260 x 330)
export function saintPic(o = {}) { const { seed = 80500 } = o; let s = "";
  for (let i = 0; i < 6; i++) s += ink(pp(110, 40, 160 + i * 10, -60 - i * 16, 190 + i * 8, -130 - i * 18), { w: 5 - i * 0.4, col: i % 2 ? "#c8b070" : "#a89050", seed: seed + i, taper: 0.4 });
  s += poly(pp(-120, 0, 120, 0, 120, 320, -120, 320), "#c9a24a", { seed, w: 3 }) + poly(pp(-98, 22, 98, 22, 98, 298, -98, 298), "#3a5a8a", { seed: seed + 1, w: 2 });
  s += shape(ell(0, 110, 56, 56, 16), "#f2d070", { seed: seed + 2, w: 2 }) + shape(ell(0, 110, 36, 40, 12), "#e8b894", { seed: seed + 3, w: 2 }) + shape(pp(-70, 300, -58, 170, 0, 150, 58, 170, 70, 300), "#7a4a2a", { seed: seed + 4, w: 2.4 }) + shape(pp(-20, 220, 20, 220, 10, 290, -10, 290), "#f2ead0", { seed: seed + 5, w: 1.8 }) + ink(pp(30, 200, 40, 130), { w: 5, col: "#e8e0c0" }) + shape(ell(42, 122, 10, 14, 8), "#f6f2e6", { line: false });
  return s; }
// enamel coffee pot (blue speckled, chipped at the spout) — base centre, ~300 tall; steam 0..1
export function coffeePot(o = {}) { const { seed = 80600, t = 0, steam = 0 } = o; let s = shape(pp(-80, 0, -96, -120, -60, -220, 60, -220, 96, -120, 80, 0), SC.enamelB, { seed, w: 3 });
  s += dots(-80, -210, 160, 200, 30, { seed: seed + 1, col: "#e8eef8", r0: 2.2, op: 0.8 }) + ink(pp(96, -120, 150, -180, 170, -200), { w: 18, col: SC.enamelB }) + shape(ell(160, -196, 10, 6, 7), "#2a2a34", { line: false }) + shape(ell(-10, -150, 14, 10, 8), "#2a2a34", { line: false });
  s += ink(pp(-96, -150, -150, -130, -150, -60, -90, -40), { w: 12, col: "#2a3a5a" }) + shape(ell(0, -226, 50, 12, 10), "#2a4a7a", { seed: seed + 2, w: 2.4 }) + shape(ell(0, -244, 14, 12, 8), "#1a1a24", { seed: seed + 3, w: 2 }) + ink(pp(-70, -180, -60, -40), { w: 5, col: "#ffffff", op: 0.35 });
  for (let k = 0; k < 2 && steam > 0; k++) { const P = []; for (let j = 0; j < 7; j++) P.push([170 + Math.sin(t * 1.7 + j * 0.9 + k * 2) * (8 + j * 4), -210 - j * 34]); s += ink(P, { w: 10 - k * 3, col: "#ffffff", op: 0.18 * steam, taper: 0.5 }); }
  return s; }
// a stack of split firewood (origin = floor centre), ~400 wide
export function woodStack(o = {}) { const { seed = 80700 } = o; let s = "";
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r > 2 ? 1 : 0); i++) { const x = -150 + i * 100 + (r % 2) * 50, y = -40 - r * 66; s += shape(pp(x - 46, y + 30, x - 50, y - 24, x - 10, y - 34, x + 44, y - 28, x + 50, y + 26, x, y + 34), i % 2 ? "#c89a6a" : "#b88a5a", { seed: seed + r * 7 + i, w: 2.6 }) + ink(ell(x, y, 22, 16, 9).concat(ell(x, y, 10, 7, 7)), { w: 1.6, col: "#8a5a30", op: 0.7 }); }
  return s; }
// the green-shaded desk lamp (base centre), ~460 tall; the brass stem, the cased-glass green shade, the bulb glow under it
export function deskLamp(o = {}) { const { seed = 80800, on = 1 } = o; let s = shape(ell(0, -10, 90, 22, 14), SC.brass, { seed, w: 2.8 }) + tube(pp(0, -20, 0, -300), [20, 16], SC.brass, { seed: seed + 1, w: 2.4 }) + tube(pp(0, -300, 60, -330), [14, 12], SC.brass, { seed: seed + 2, w: 2 });
  s += shape(pp(-150, -300, -120, -380, 0, -400, 160, -380, 200, -300, 160, -290, 20, -292, -120, -290), "#2a7a4a", { seed: seed + 3, w: 3 }) + op_(shape(pp(-110, -370, 0, -392, 120, -370, 80, -356, -60, -356), "#8ad8a0", { line: false }), 0.6);
  if (on) s += shape(pp(-120, -292, 180, -292, 170, -280, -110, -280), "#fff8c8", { line: false }) + shape(ell(30, -294, 40, 10, 10), "#ffffff", { line: false });
  return s; }
// a typewriter (1910s, black + gold pinstripe, a sheet in it), base centre, ~520 wide
export function typewriter(o = {}) { const { seed = 80900 } = o; let s = shape(pp(-240, 0, -260, -90, -200, -170, 200, -170, 260, -90, 240, 0), "#1e1e26", { seed, w: 3 });
  s += ink(pp(-230, -12, 230, -12), { w: 2.4, col: "#c9a64a", op: 0.8 }) + tube(pp(-280, -190, 280, -190), [34, 34], "#2a2a34", { seed: seed + 1, w: 2.6 }) + poly(pp(-160, -200, 160, -200, 150, -360, -150, -360), "#f4f0e4", { seed: seed + 2, w: 2.4 });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) s += shape(ell(-170 + i * 42 + r * 20, -40 - r * 36, 14, 10, 8), "#e8e4d8", { seed: seed + 10 + r * 9 + i, w: 1.6 });
  for (let i = 0; i < 4; i++) s += ink(pp(-120, -330 + i * 26, -120 + 220 * h2(seed, i), -330 + i * 26), { w: 2, col: "#8a8a9a", op: 0.6 });
  return s; }
// ashtray + a cigarette whose thin smoke line rises and bends (bend -1..1), base centre
export function ashtray(o = {}) { const { seed = 81000, t = 0, bend = 0 } = o; let s = shape(ell(0, -20, 80, 26, 14), "#6a7a7a", { seed, w: 2.6 }) + shape(ell(0, -26, 60, 16, 12), "#3a4444", { seed: seed + 1, w: 1.6 });
  s += tube(pp(20, -34, 100, -50), [10, 10], "#f6f2ea", { seed: seed + 2, w: 1.8 }) + shape(ell(102, -50, 7, 6, 6), "#ff7a3a", { line: false });
  const P = []; for (let j = 0; j < 12; j++) { const y = -56 - j * 40, a = j / 11; P.push([104 + Math.sin(t * 1.3 + j * 0.6) * (3 + j * 2.4) + bend * a * a * 160, y]); } s += ink(P, { w: 4, col: "#dfe6e6", op: 0.55, taper: 0.5 }); return s; }
// the paper spike with impaled slips, base centre
export const spike = (o = {}) => { const { seed = 81100 } = o; let s = shape(ell(0, -10, 60, 18, 12), "#3a3a44", { seed, w: 2.4 }) + ink(pp(0, -16, 0, -300), { w: 5, col: "#8a8a98" }); for (let i = 0; i < 5; i++) s += g(poly(pp(-70, -14, 70, -14, 70, 14, -70, 14), i % 2 ? "#f2ead6" : "#e8dcc0", { seed: seed + i, w: 2 }), { y: -60 - i * 34, r: (h2(seed, i) - 0.5) * 30 }); return s + ink(pp(0, -16, 0, -300), { w: 5, col: "#8a8a98" }); };
// a newspaper (1919 broadsheet, no readable words: column bars, a headline block of heavy grey bars, a picture block)
export function newspaper(o = {}) { const { seed = 81200, w = 420, h = 560 } = o; let s = poly(pp(-w / 2, -h, w / 2, -h, w / 2, 0, -w / 2, 0), "#ece4d0", { seed, w: 2.6 });
  for (let i = 0; i < 3; i++) s += poly(pp(-w * 0.44 + i * w * 0.31, -h * 0.9, -w * 0.44 + i * w * 0.31 + w * 0.26, -h * 0.9, -w * 0.44 + i * w * 0.31 + w * 0.26, -h * 0.84, -w * 0.44 + i * w * 0.31, -h * 0.84), "#3a3a44", { seed: seed + i, w: 1, line: false });
  s += poly(pp(-w * 0.44, -h * 0.8, w * 0.44, -h * 0.8, w * 0.44, -h * 0.72, -w * 0.44, -h * 0.72), "#4a4a54", { seed: seed + 5, line: false }) + poly(pp(-w * 0.44, -h * 0.68, w * 0.0, -h * 0.68, w * 0.0, -h * 0.42, -w * 0.44, -h * 0.42), "#9a9aa4", { seed: seed + 6, w: 1.6 });
  let d = ""; for (let c = 0; c < 3; c++) for (let r = 0; r < 18; r++) { const x0 = -w * 0.44 + c * w * 0.3, y = -h * 0.66 + r * h * 0.034; if (c === 0 && y < -h * 0.42) continue; d += `M${n(x0)},${n(y)}h${n(w * 0.26 * (0.7 + 0.3 * h2(seed, c, r)))}`; } return s + `<path d="${d}" stroke="#7a7a84" stroke-width="3" opacity="0.7"/>`; }
// the cornet (brass), bell toward +x, origin = the mouthpiece; flare 0..1 = the bell's hot glint
export function cornet(o = {}) { const { seed = 81300, flare = 0.5 } = o, b = SC.brass, bd = mix(b, "#6a4010", 0.4); let s = ink(pp(0, 0, 40, -4, 90, 10, 120, 40, 90, 70, 40, 60, 60, 30, 140, 20, 190, 14), { w: 16, col: PAL.ink }) + ink(pp(0, 0, 40, -4, 90, 10, 120, 40, 90, 70, 40, 60, 60, 30, 140, 20, 190, 14), { w: 11, col: b });
  s += shape(pp(180, 2, 240, -30, 262, -46, 268, 64, 246, 50, 180, 28), b, { seed, w: 2.8 }) + shape(ell(264, 9, 10, 56, 12), bd, { seed: seed + 1, w: 2.4 }) + [60, 84, 108].map((x) => poly(pp(x - 7, -20, x + 7, -20, x + 7, 22, x - 7, 22), b, { seed: seed + x, w: 1.8 }) + shape(ell(x, -26, 10, 6, 8), "#f2e2b0", { seed: seed + x + 1, w: 1.6 })).join("");
  return s + ink(pp(196, -2, 248, -28), { w: 4, col: SC.brassH, op: 0.8 }) + glint(250, -20, 18 + 22 * flare, "#fff6d0"); }
// the gramophone: oak box + crank, turntable with a black record (spinning label mark), the tone arm, a big petalled
// flower horn (origin = box base centre; ~900 tall). t spins the record; play 0..1
export function gramophone(o = {}) { const { seed = 81400, t = 0, play = 1 } = o, oak = "#a8703a"; let s = "";
  s += poly(pp(-170, 0, 170, 0, 170, -170, -170, -170), oak, { seed, w: 3 }) + poly(pp(-150, -20, 150, -20, 150, -150, -150, -150), mix(oak, "#000000", 0.12), { seed: seed + 1, w: 1.8 }) + grain(-150, -150, 300, 130, { seed: seed + 2 });
  s += ink(pp(170, -90, 220, -90, 230, -60), { w: 8, col: "#8a8a98" }) + shape(ell(232, -56, 12, 9, 7), "#e8e0d0", { seed: seed + 3, w: 1.8 });
  s += shape(ell(0, -180, 150, 34, 18), "#1a1a20", { seed: seed + 4, w: 2.6 }) + ink(ell(0, -180, 110, 24, 16), { w: 1.4, col: "#5a5a68", closed: true, op: 0.7 }) + shape(ell(0, -180, 40, 10, 10), "#b8302a", { seed: seed + 5, w: 1.6 });
  const a = t * 2 * PI * 1.3 * play; s += `<ellipse cx="${n(Math.cos(a) * 28)}" cy="${n(-180 + Math.sin(a) * 7)}" rx="7" ry="2.4" fill="#f2d070"/>` + ink(pp(-60 - 50 * Math.cos(a * 0.5), -184 + Math.sin(a) * 2, -40, -186), { w: 2, col: "#ffffff", op: 0.4 });
  s += ink(pp(120, -190, 110, -260, 40, -300), { w: 14, col: PAL.ink }) + ink(pp(120, -190, 110, -260, 40, -300), { w: 9, col: SC.brass }) + ink(pp(120, -190, 60, -186), { w: 7, col: "#8a8a98" });
  const hx = 40, hy = -300; s += tube(pp(hx, hy, 0, -420, -60, -560), [26, 46, 80], SC.brass, { seed: seed + 6, w: 2.8 });
  const P = []; for (let i = 0; i < 16; i++) { const an = i / 16 * 2 * PI, r = (i % 2 ? 250 : 280); P.push([-150 + Math.cos(an) * r * 0.7, -760 + Math.sin(an) * r]); }
  s += shape(P, "#c84a3a", { seed: seed + 7, w: 3.4 }) + shape(ell(-150, -760, 90, 128, 16), "#5a1a14", { seed: seed + 8, w: 2.4 }) + shape(ell(-150, -760, 30, 44, 12), "#1a0a08", { line: false });
  for (let i = 0; i < 8; i++) { const an = i / 8 * 2 * PI + 0.2; s += ink(pp(-150 + Math.cos(an) * 90 * 0.7, -760 + Math.sin(an) * 128, -150 + Math.cos(an) * 260 * 0.7, -760 + Math.sin(an) * 260), { w: 2.4, col: "#7a2018", op: 0.8 }); }
  return s + ink(pp(-300, -900, -260, -960), { w: 6, col: "#ffb8a0", op: 0.5 }) + shape(pp(-150 - 60, -760 + 80, -150 + 40, -760 + 60, -150 + 40, -560, -60 - 30, -560), SC.brass, { seed: seed + 9, w: 2.4 }); }
// the wall clock (regulator: oak case, glass door, a white dial with ticks, no numbers; a brass pendulum that swings).
// origin = case top centre, ~640 tall. hm = [h, m]
export function wallClock(o = {}) { const { seed = 81500, t = 0, hm = [12, 14] } = o, oak = "#7a4a2a"; let s = "";
  s += shape(pp(-120, 0, -150, 30, -150, 250, -110, 290, -110, 580, 0, 640, 110, 580, 110, 290, 150, 250, 150, 30, 120, 0), oak, { seed, w: 3.2 }) + grain(-100, 300, 200, 260, { seed: seed + 1, ang: PI / 2 });
  s += poly(pp(-80, 300, 80, 300, 80, 560, -80, 560), "#2a1a14", { seed: seed + 2, w: 2.2 });
  const sw = Math.sin(t * PI) * 12; s += g(ink(pp(0, 0, 0, 180), { w: 4, col: SC.brass }) + shape(ell(0, 196, 30, 30, 14), SC.brass, { seed: seed + 3, w: 2.2 }) + `<circle cx="-8" cy="188" r="8" fill="#fff6d0"/>`, { x: 0, y: 310, r: sw });
  s += ink(pp(-70, 310, -40, 550), { w: 4, col: "#ffffff", op: 0.18 });
  s += shape(ell(0, 140, 112, 112, 22), "#e8dcc0", { seed: seed + 4, w: 3 }) + shape(ell(0, 140, 96, 96, 22), "#f8f2e2", { seed: seed + 5, w: 2 });
  for (let i = 0; i < 60; i++) { const a = i / 60 * 2 * PI, r0 = i % 5 ? 88 : 76; s += ink(pp(Math.sin(a) * r0, 140 - Math.cos(a) * r0, Math.sin(a) * 92, 140 - Math.cos(a) * 92), { w: i % 5 ? 1.2 : 4, col: "#2a2228" }); }
  const H = (deg, L, w) => ink(pp(-Math.sin(deg * PI / 180) * 12, 140 + Math.cos(deg * PI / 180) * 12, Math.sin(deg * PI / 180) * L, 140 - Math.cos(deg * PI / 180) * L), { w, col: "#1a1418", taper: 0.05 });
  s += H(((hm[0] % 12) + hm[1] / 60) * 30, 52, 8) + H(hm[1] * 6, 80, 5) + shape(ell(0, 140, 8, 8, 7), "#1a1418", { line: false }) + ink(ell(-40, 100, 70, 70, 10, 3.4).slice(0, 4), { w: 4, col: "#ffffff", op: 0.4 });
  return s; }
// a framed photograph (sepia couple / a baby), origin = base centre on a surface (stand), ~200 tall
export const photoFrame = (o = {}) => { const { seed = 81600, kind = 0 } = o; let s = poly(pp(-80, 0, 80, 0, 80, -200, -80, -200), kind % 2 ? "#c9a64a" : "#3a2418", { seed, w: 2.6 }) + poly(pp(-62, -18, 62, -18, 62, -182, -62, -182), "#d8c8a0", { seed: seed + 1, w: 1.6 });
  if (kind % 3 === 0) s += shape(ell(-22, -120, 16, 20, 8), "#a08868", { line: false }) + shape(ell(22, -116, 16, 20, 8), "#a08868", { line: false }) + shape(pp(-50, -18, -40, -90, 40, -90, 50, -18), "#6a5040", { line: false });
  else s += shape(ell(0, -110, 30, 34, 10), "#a08868", { line: false }) + shape(pp(-40, -18, -30, -70, 30, -70, 40, -18), "#e8dcc4", { line: false }); return s; };
// brass shop scale (origin = base centre), ~360 wide; tin cash box (open, coins) with glint 0..1
export function brassScale(o = {}) { const { seed = 81700, t = 0 } = o, tl = Math.sin(t * 0.8) * 3; let s = poly(pp(-100, 0, 100, 0, 80, -40, -80, -40), SC.brass, { seed, w: 2.6 }) + tube(pp(0, -40, 0, -200), [18, 14], SC.brass, { seed: seed + 1, w: 2 });
  s += g(ink(pp(-170, 0, 170, 0), { w: 8, col: SC.brass }) + [-160, 160].map((x) => ink(pp(x, 0, x - 40, 70), { w: 2, col: "#6a5a3a" }) + ink(pp(x, 0, x + 40, 70), { w: 2, col: "#6a5a3a" }) + shape(pp(x - 60, 70, x + 60, 70, x + 44, 96, x - 44, 96), SC.brass, { seed: seed + x, w: 2.4 })).join(""), { y: -200, r: tl }); return s + glint(-30, -190, 12); }
export function cashBox(o = {}) { const { seed = 81800, t = 0, glow = 1 } = o; let s = poly(pp(-170, 0, 170, 0, 170, -110, -170, -110), "#5a6a5a", { seed, w: 3 }) + poly(pp(-170, -110, 170, -110, 150, -150, -150, -150), "#3a4a3a", { seed: seed + 1, w: 2.4 });
  s += poly(pp(-170, -110, 170, -110, 180, -330, -160, -320), "#6a7a6a", { seed: seed + 2, w: 3 }) + ink(pp(-140, -130, 140, -130), { w: 2, col: "#c9a64a", op: 0.6 }) + poly(pp(-150, -110, 150, -110, 130, -146, -130, -146), "#2a2a24", { seed: seed + 3, w: 1.6, line: false });
  for (let i = 0; i < 16; i++) { const x = -120 + 240 * h2(seed, i), y = -118 - 26 * h2(seed, i, 2); s += shape(ell(x, y, 16, 8, 8), i % 4 ? "#c8a050" : "#d8d8e0", { seed: seed + 10 + i, w: 1.6 }); }
  for (let i = 0; i < 3; i++) { const ph = (t * 0.7 + i * 0.37) % 1; s += glint(-100 + i * 90, -126 - i * 6, (6 + 16 * Math.sin(ph * PI)) * glow); }
  return s; }
// the salami + the cheese wheel hanging from a rod hook (origin = hook), sway
export function salami(o = {}) { const { seed = 81900, sway = 0 } = o; return ink(pp(0, 0, sway * 0.3, 60), { w: 3, col: "#c8b080" }) + g(shape(pp(-24, 0, 24, 0, 30, 200, 20, 300, 0, 320, -20, 300, -30, 200), "#8a3a2a", { seed, w: 2.8 }) + dots(-20, 20, 40, 270, 18, { seed: seed + 1, col: "#e8c8b0", r0: 3, op: 0.7 }) + [0, 1, 2, 3].map((i) => ink(pp(-28, 60 + i * 60, 28, 76 + i * 60), { w: 2, col: "#e8d8b0", op: 0.8 })).join(""), { y: 60, r: sway, py: 0 }); }
export function cheese(o = {}) { const { seed = 81950, sway = 0 } = o; return ink(pp(-60, 0, -80, 80), { w: 2.4, col: "#c8b080" }) + ink(pp(60, 0, 80, 80), { w: 2.4, col: "#c8b080" }) + g(shape(ell(0, 0, 130, 70, 18), "#e8b840", { seed, w: 3 }) + shape(ell(0, -10, 110, 40, 16), "#f2cc60", { line: false }) + ink(pp(-100, 20, 100, 20), { w: 2, col: "#c88a20", op: 0.7 }), { y: 120, r: sway * 0.5 }); }
// coffee grinder (box + crank wheel), candy jar
export function grinder(o = {}) { const { seed = 82000, t = 0 } = o; let s = poly(pp(-90, 0, 90, 0, 90, -200, -90, -200), "#7a2a2a", { seed, w: 2.8 }) + shape(pp(-60, -200, 60, -200, 40, -260, -40, -260), "#c9a64a", { seed: seed + 1, w: 2.4 });
  for (const sd of [-1, 1]) { s += shape(ell(sd * 120, -170, 14, 110, 14), "#a8302a", { seed: seed + 2 + sd, w: 2.6 }); } return s + ink(pp(-60, -40, 60, -40), { w: 2, col: "#e8c060", op: 0.7 }); }
export function candyJar(o = {}) { const { seed = 82100, col = "#e84a6a" } = o; let s = `<path d="M-60,0 Q-80,-100 -50,-160 L50,-160 Q80,-100 60,0Z" fill="#e8f4f8" opacity="0.55" stroke="${PAL.ink}" stroke-width="2.4"/>`;
  for (let i = 0; i < 14; i++) s += shape(ell(-44 + 88 * h2(seed, i), -16 - 110 * h2(seed, i, 2), 9, 9, 7), [col, "#f2d070", "#6ac0a0", "#ffffff"][i % 4], { seed: seed + i, w: 1.4 });
  return s + shape(ell(0, -166, 46, 12, 10), "#c9a64a", { seed: seed + 20, w: 2 }) + ink(pp(-44, -130, -48, -30), { w: 5, col: "#ffffff", op: 0.6 }); }
// the shotgun (side-by-side, walnut stock, blued barrels) laid flat: origin = the middle; ~900 long
export function shotgun(o = {}) { const { seed = 82200 } = o; let s = shape(pp(-460, -10, -300, -26, -160, -22, -150, 10, -300, 40, -470, 56), "#7a4a26", { seed, w: 3 }) + grain(-440, -10, 260, 40, { seed: seed + 1 });
  s += poly(pp(-160, -24, -60, -24, -60, 8, -160, 8), "#4a4a54", { seed: seed + 2, w: 2.4 }) + poly(pp(-60, -24, 440, -20, 440, -4, -60, 4), "#2e3240", { seed: seed + 3, w: 2.6 }) + ink(pp(-50, -16, 430, -14), { w: 2.4, col: "#8a96b0", op: 0.7 }) + ink(pp(-130, 8, -110, 30, -90, 10), { w: 4, col: "#3a3a44" });
  return s; }
// the policeman's notebook (open, blank page) + pencil
export const notebook = (o = {}) => poly(pp(-90, -60, 90, -60, 90, 60, -90, 60), "#f6f2e4", { seed: 82300, w: 2.4 }) + poly(pp(-96, -64, -86, -64, -86, 64, -96, 64), "#3a2a24", { seed: 82301, w: 1.6 }) + [0, 1, 2, 3, 4].map((i) => ink(pp(-80, -40 + i * 22, 80, -40 + i * 22), { w: 1.2, col: "#a8b8d0", op: 0.7 })).join("");
// the envelope + the letter (blank paper; the handwriting is only in letterClose)
export const envelope = (o = {}) => { const { seed = 82400, open = 0 } = o; return poly(pp(-150, -90, 150, -90, 150, 90, -150, 90), "#e8dcc0", { seed, w: 2.6 }) + ink(pp(-150, -90, 0, 10, 150, -90), { w: 2, col: "#a89a7a" }) + poly(pp(70, -70, 130, -70, 130, -20, 70, -20), "#b84a3a", { seed: seed + 1, w: 1.6 }) + (open ? ink(pp(-150, -92, 150, -92), { w: 3, col: "#3a2a20" }) : ""); };
// a moth (wings beat with t), origin = body centre, ~60 wide
export const moth = (t, k = 1) => { const b = 0.4 + 0.6 * Math.abs(Math.sin(t * 22)); return g(shape(pp(0, 0, -30, -22 * b, -36, 4, -10, 10), "#d8d0c0", { seed: 82500, w: 1.6, line: false }) + shape(pp(0, 0, 30, -22 * b, 36, 4, 10, 10), "#d8d0c0", { seed: 82501, w: 1.6, line: false }) + shape(ell(0, 2, 4, 10, 6), "#8a8070", { line: false }), { sx: k }); };

// ================================================================ THE BACK DOOR (the grocery kitchen, the jazz family's hall, the October hall)
// A 4-panel door in a back wall at z = Z (it faces -z, into the room), left edge X0, 0.9 x 2.1 m, worn green paint, an iron
// slide bolt at mid height on the latch side. o: crack 0..1 (the chisel's split up the lower-left panel's right edge), jab 0..1
// (the blade through the split), panel 0..1 (the cut panel tips in and lies on the floor), bolt 0 shut .. 1 drawn, open (rad,
// the leaf swings into the room), moon 0..1 (the moonlight outside), dark (a hall with no lamp: S19)
export const DW = 0.9, DH = 2.1;
export const panelRect = (X0) => [X0 + 0.108, X0 + 0.405, 0.13, 0.88];
export const boltKnob = (X0, Z, b = 0) => [X0 + 0.7 - 0.06 * b, 0.985, Z - 0.075];
// the moonlit back yard seen through a hole in the door: sky, the moon's halo, a board fence, banana leaves, a washtub
function outside(K, t, X0, Z, o = {}) {
  const mk = o.moon ?? 1; let s = `<rect x="-100" y="-100" width="1280" height="2120" fill="${mix("#1e3658", "#3a5f8e", 0.6 * mk)}"/>`;
  s += halo3(K, [X0 + 2.6, 5.5, Z + 9], 3.2, "#cfe4ff", 0.9 * mk, 83000) + halo3(K, [X0 + 2.6, 5.5, Z + 9], 0.45, "#ffffff", 1.6 * mk, 83003);
  const FZ = Z + 2.2; s += fq(K, [], [[X0 - 4, 0, FZ + 0.4], [X0 + 5, 0, FZ + 0.4], [X0 + 5, 0, Z + 0.02], [X0 - 4, 0, Z + 0.02]], [0, 1, 0], "#2a4466", 83010, { flat: true, line: false, cull: false });
  for (let i = 0; i < 46; i++) { const x = X0 - 3 + i * 0.16, h = 1.55 + 0.08 * h2(83020, i), lit = mix("#4a6a92", "#9ab8dc", 0.55 * mk); s += fq(K, [], [[x, 0, FZ], [x + 0.14, 0, FZ], [x + 0.14, h, FZ], [x + 0.07, h + 0.06, FZ], [x, h, FZ]], [0, 0, -1], i % 7 === 3 ? mix(lit, "#2a4466", 0.3) : lit, 83030 + i, { flat: true, w: 1.6 }); }
  s += fq(K, [], [[X0 - 3, 1.1, FZ - 0.03], [X0 + 4.5, 1.1, FZ - 0.03], [X0 + 4.5, 1.17, FZ - 0.03], [X0 - 3, 1.17, FZ - 0.03]], [0, 0, -1], "#3a5a80", 83080, { flat: true, w: 1.4 });
  const c = card(K, [X0 + 1.2, 0, Z + 1.4], 0.0026, () => { let b = ""; for (let i = 0; i < 6; i++) { const a = -60 + i * 26 + Math.sin(t * 0.6 + i) * 3; b += g(shape(pp(0, 0, 60, -120, 70, -420, 20, -560, -30, -420, -24, -120), i % 2 ? "#1e3a40" : "#24464a", { seed: 83100 + i, w: 2.6 }) + ink(pp(20, -20, 20, -540), { w: 2.4, col: "#5a8a8a", op: 0.6 }), { y: -500, r: a }); } return tube(pp(0, 0, 0, -520), [60, 44], "#2a4a48", { seed: 83110, w: 2.6 }) + b; });
  if (c) s += c.svg;
  const tub = card(K, [X0 + 0.4, 0, Z + 0.9], 0.0012, () => shape(pp(-180, 0, -200, -200, 200, -200, 180, 0), "#7a8aa0", { seed: 83120, w: 3 }) + ink(pp(-196, -180, 196, -180), { w: 4, col: "#cfe0f0", op: 0.6 }));
  if (tub) s += tub.svg;
  return s;
}
// the door's inside face, drawn as small decals (an affine decal is only true near its origin): worn paint in four bands
// (design px = mm, origin = the band's top-left, y down) and THE BOLT (origin = the plate's left end, mid height)
function doorWear(band) {
  let s = ""; const r = rng(83200), y0 = band * 525;
  for (let i = 0; i < 30; i++) { const x = i % 5 === 0 ? 380 + r() * 140 : r() < 0.5 ? 20 + r() * 120 : 740 + r() * 140, y = 120 + r() * 1900, w = 12 + r() * 40, h = 6 + r() * 16; if (y < y0 || y >= y0 + 525) continue; s += shape(pp(x, y - y0, x + w, y - y0 - h * 0.4, x + w * 1.1, y - y0 + h * 0.5, x + w * 0.3, y - y0 + h), i % 3 ? "#b89a6a" : "#d8c8a0", { seed: 83210 + i, w: 1.2, jit: 3 }); }
  for (let i = 0; i < 10; i++) { const x = 80 + r() * 740, y = 30 + r() * 460; if (r() < 0.5) s += fine(pp(x, y, x + 40 + r() * 120, y + (r() - 0.5) * 80), { w: 1.4, op: 0.35 }); }
  if (band === 2) s += op_(shape(pp(680, 0, 880, 0, 890, 220, 690, 230), "#2a3a2a", { line: false }), 0.14);
  if (band === 3) s += op_(poly(pp(0, 420, 900, 430, 900, 525, 0, 525), "#3a2a1a", { line: false }), 0.25);
  return s;
}
function boltDecal(o) {
  const b = clamp(o.bolt || 0), bx = -60 * b; let s = "";
  s += poly(pp(0, -34, 240, -34, 240, 34, 0, 34), "#2a2a32", { seed: 83260, w: 2.6 }) + [20, 220].map((x) => `<circle cx="${x}" cy="-20" r="5" fill="#6a6a78"/><circle cx="${x}" cy="20" r="5" fill="#6a6a78"/>`).join("");
  s += poly(pp(60, -22, 120, -22, 120, 22, 60, 22), "#3a3a44", { seed: 83261, w: 2 }) + poly(pp(180, -22, 220, -22, 220, 22, 180, 22), "#3a3a44", { seed: 83262, w: 2 });
  s += tube(pp(20 + bx, 0, 380 + bx, 0), [22, 22], "#4a4a56", { seed: 83263, w: 2.4 }) + ink(pp(30 + bx, -5, 370 + bx, -5), { w: 3, col: "#a8acc0", op: 0.7 });
  s += tube(pp(120 + bx, 0, 120 + bx, 70), [20, 26], "#3a3a44", { seed: 83264, w: 2.4 }) + shape(ell(120 + bx, 78, 18, 14, 8), "#4a4a56", { seed: 83265, w: 2.2 }) + `<circle cx="${n(114 + bx)}" cy="72" r="5" fill="#c8ccd8"/>`;
  return s + poly(pp(350, -40, 410, -40, 410, 40, 350, 40), "#2a2a32", { seed: 83266, w: 2.2 });
}
function backDoor(K, Ls, t, X0, Z, o = {}) {
  const [px0, px1, py0, py1] = panelRect(X0), a = o.open || 0, cut = clamp(o.panel || 0), crack = clamp(o.crack || 0), jab = clamp(o.jab || 0), mk = o.moon ?? 1, FZ = Z - 0.046;
  let back = "", s = "", fr = "";
  if (a > 0.01) back += clipTo(P3(K, [[X0, 0, Z + 0.02], [X0 + DW, 0, Z + 0.02], [X0 + DW, DH, Z + 0.02], [X0, DH, Z + 0.02]]), outside(K, t, X0, Z, o));
  s += doorLeaf(K, Ls, [X0, 0, Z - 0.006], [1, 0, 0], [0, 0, -1], DW, DH, a, o.col || SC.green, 83300, { knob: true });
  const U = [Math.cos(a), 0, -Math.sin(a)], O = vadd([X0, DH, FZ + 0.0005], U, 0) ;
  const face = vadd([X0, 0, Z - 0.006], [0, 0, -1], 0.042), dk = litK(Ls, [X0 + 0.6, 1.0, Z - 0.3], 0.5);
  for (let b = 0; b < 4; b++) { const d = R.decal(K, vadd(face, [0, DH - b * 0.525, 0]), U, [0, -1, 0], 0.001, () => doorWear(b)); if (d) s += dimG(d.svg, dk); }
  { const d = R.decal(K, vadd(vadd(face, U, 0.58), [0, 1.06, 0]), U, [0, -1, 0], 0.001, () => boltDecal(o)); if (d) s += dimG(d.svg, dk); }
  // the under-door gap: a thin moon line + the fan it lays on the floor
  if (a < 0.01) { s += scrP(P3(K, [[X0 + 0.03, 0.002, FZ], [X0 + DW - 0.03, 0.002, FZ], [X0 + DW - 0.03, 0.014, FZ], [X0 + 0.03, 0.014, FZ]]), SC.moon, 0.9 * mk) + scrP(P3(K, [[X0 + 0.03, 0.002, FZ], [X0 + DW - 0.03, 0.002, FZ], [X0 + DW + 0.25, 0.002, FZ - 0.75], [X0 - 0.25, 0.002, FZ - 0.75]]), SC.moonD, 0.16 * mk); }
  // the split + the chisel blade jabbing through it + a curl of wood peeling inward
  const xc = px1 - 0.012, yc = py0 + 0.16 + 0.3 * crack;
  if (crack > 0 && cut < 0.02) {
    const top = py0 + 0.08 + 0.62 * crack; s += R.ink3(K, [[xc, py0 + 0.06, FZ - 0.001], [xc + 0.004, (py0 + top) / 2, FZ - 0.001], [xc - 0.002, top, FZ - 0.001]], { w: 7, col: "#0e1420", taper: 0.2 }) + R.ink3(K, [[xc, py0 + 0.08, FZ - 0.002], [xc + 0.004, (py0 + top) / 2, FZ - 0.002], [xc - 0.002, top - 0.02, FZ - 0.002]], { w: 3, col: "#e8f4ff", taper: 0.2 });
    // splinters standing out of the split
    for (let i = 0; i < 6; i++) { const y = py0 + 0.1 + i * 0.1 * crack, L = 0.02 + 0.03 * h2(83400, i); if (y > top) continue; s += fq(K, Ls, [[xc, y, FZ - 0.002], [xc - 0.012 * (i % 2 ? 1 : -1), y + 0.03, FZ - L], [xc, y + 0.05, FZ - 0.002]], [1, 0, 0], "#d8b888", 83410 + i, { cull: false, w: 1.4 }); }
    // the curl: a pale shaving rolled back from the split
    const cq = proj(K, [xc - 0.01, yc + 0.06, FZ - 0.01]), ck = pxAt(K, [xc, yc, FZ]); if (cq && crack > 0.3) s += g(shape(pp(0, 0, -26, -10, -40, -34, -30, -56, -8, -58, 4, -40, -12, -30, -16, -18, 0, -10), "#f0d8a8", { seed: 83420, w: 2 }) + fine(pp(-30, -44, -14, -40), { w: 1.4 }), { x: cq[0], y: cq[1], sx: ck * 0.0011 * clamp(crack * 1.3, 0, 1), r: -20 });
    if (jab > 0.02) { const L = 0.3 * jab, B = [[xc, yc - 0.055, FZ], [xc, yc + 0.055, FZ], [xc + 0.004, yc + 0.042, FZ - L], [xc + 0.004, yc - 0.03, FZ - L - 0.022]];
      s += fq(K, Ls, B, [1, 0, 0], "#aeb8c8", 83430, { cull: false, w: 2.8, flat: true }) + fq(K, Ls, [B[3], B[2], vadd(B[2], [0, -0.012, 0.03]), vadd(B[3], [0, 0.006, 0.03])], [1, 0, 0], "#eef4ff", 83431, { cull: false, w: 1.6, flat: true }) + R.ink3(K, [B[1], B[2]], { w: 3.4, col: "#ffffff", op: 0.9 });
      const gq = proj(K, B[3]); if (gq) s += glint(gq[0], gq[1], 16 + 30 * jab, "#f4faff");
      // chips knocked loose on each blow, falling to the boards
      const ph = ((TT - 0.3) / 0.62) % 1; if (TT > 0.3) for (let i = 0; i < 7; i++) { const a = clamp(ph * 1.6 - i * 0.05), p = [xc - 0.02 - 0.12 * a * h2(83440, i), yc + 0.04 * h2(83440, i, 2) - 0.6 * a * a, FZ - 0.05 - 0.25 * a * h2(83440, i, 3)]; if (p[1] < 0.01 || a <= 0 || a >= 1) continue; const q = proj(K, p), k = pxAt(K, p) * 0.012; if (q) s += g(`<path d="M-1,-0.5L1,-0.6L0.8,0.5L-1,0.4Z" fill="${i % 2 ? "#f0d4a8" : "#c8a070"}"/>`, { x: q[0], y: q[1], sx: k, r: TT * 400 + i * 50 }); } }
    // the moon stabbing through the split, across the boards
    const st = crack * mk; s += scrP(P3(K, [[xc - 0.01, 0.003, FZ - 0.02], [xc + 0.01, 0.003, FZ - 0.02], [xc + 0.16, 0.003, FZ - 1.9], [xc + 0.04, 0.003, FZ - 1.9]]), SC.moon, 0.95 * st) + scrP(P3(K, [[xc - 0.004, 0.003, FZ - 0.02], [xc + 0.004, 0.003, FZ - 0.02], [xc + 0.11, 0.003, FZ - 1.9], [xc + 0.08, 0.003, FZ - 1.9]]), "#ffffff", 0.8 * st) + scrP(P3(K, [[xc, py0 + 0.06, FZ], [xc, py0 + 0.62 * crack, FZ], [xc + 0.04, 0.003, FZ - 1.9], [xc + 0.16, 0.003, FZ - 1.9]]), SC.moon, 0.16 * st);
  }
  // the cut panel: the hole (the yard beyond), its splintered rim, the panel tipping in and lying on the boards
  if (cut > 0.01) {
    const HP = [[px0, py0, FZ], [px1, py0, FZ], [px1, py1, FZ], [px0, py1, FZ]];
    s += clipTo(P3(K, HP), outside(K, t, X0, Z, o)) + HP.map((p, i) => R.ink3(K, [p, HP[(i + 1) % 4]], { w: 3.4, col: "#3a2a1a", taper: 0.05 })).join("");
    for (let i = 0; i < 14; i++) { const u = i / 13, p = i < 7 ? [lerp(px0, px1, u * 2), py1, FZ] : [px1, lerp(py0, py1, (u - 0.5) * 2), FZ]; s += fq(K, Ls, [vadd(p, [-0.01, 0, 0]), vadd(p, [0.01, 0, 0]), vadd(p, [i < 7 ? 0 : -0.02, i < 7 ? -0.02 : 0.006, -0.002])], [0, 0, -1], "#e0c090", 83450 + i, { cull: false, w: 1 }); }
    const e = ease(cut), ph = e * PI / 2, yb = lerp(py0, 0.016, e), hgt = py1 - py0, B0 = [px0 + 0.01, yb, FZ - 0.004 - 0.02 * e], U1 = [px1 - px0 - 0.02, 0, 0], V1 = [0, hgt * Math.cos(ph), -hgt * Math.sin(ph)], T1 = [0, -0.022 * Math.sin(ph), -0.022 * Math.cos(ph)];
    fr += slab(K, Ls, B0, U1, V1, T1, SC.green, 83470) + floorShadow(K, [(px0 + px1) / 2, 0, FZ - hgt * 0.5 * e], 0.2 * e + 0.05, 0.12 + 0.3 * e, 0.3);
    // the floor flood of moon through the hole + the shaft in the air
    const m = mk * clamp(cut * 2); s += scrP(P3(K, [[px0, 0.003, FZ - 0.02], [px1, 0.003, FZ - 0.02], [px1 - 0.28, 0.003, FZ - 1.1], [px0 - 0.28, 0.003, FZ - 1.1]]), SC.moon, 0.5 * m) + scrP(P3(K, [[px0, py1, FZ], [px1, py1, FZ], [px1 - 0.28, 0.003, FZ - 1.1], [px0 - 0.28, 0.003, FZ - 1.1]]), SC.moon, 0.1 * m);
  }
  return { back, door: s, front: fr };
}

// ================================================================ KITCHEN: behind the corner grocery (dress "grocer"), the jazz family's (dress "jazz")
export const KIT = { x0: -2.1, x1: 2.1, z0: 0, z1: 4.0, Y: 2.9, X0: -0.45, hook: [0.64, 1.62], table: [-1.85, -1.0, 2.55, 3.45], stove: [0.88, 1.58, 3.4] };
export const axeAt = () => [KIT.hook[0], KIT.hook[1], KIT.z1 - 0.03];
function kitchen3(K, t, o = {}) {
  enter(); const Rm = KIT, jazz = o.dress === "jazz", low = o.lamp ?? 0.55, fk = lampFlick(t) * (o.flick ?? 1), mode = "night", X0 = Rm.X0, Z = Rm.z1, [tx0, tx1, tz0, tz1] = Rm.table, ty = 0.76;
  const lampP = [lerp(tx0, tx1, 0.78), ty + 0.32, lerp(tz0, tz1, 0.6)], doorK = 0.12 + 0.5 * clamp(o.panel || 0) + 0.2 * clamp(o.crack || 0);
  const Ls = [Lt(mode, lampP, { R: 1.5, k: (0.45 + 0.8 * low) * fk, hot: "#ffcf7a", gr: 420 }), Lt(mode, [Rm.x0 + 0.1, 1.9, 1.9], { R: 1.7, k: 0.55, hot: SC.moon, glow: 0 }), Lt(mode, [X0 + 0.25, 0.5, Z - 0.25], { R: 1.0, k: doorK, hot: SC.moon, glow: 0 }), Lt(mode, [1.23, 0.35, 3.3], { R: 0.6, k: 0.35 * fk, hot: "#ff9a4a", glow: 0 })];
  const wall = jazz ? { col: "#e6d8a8", cover: "paper", flower: "#b07a4a", leaf: "#6a8a5a", sp: 0.26 } : { col: SC.plaster, cover: "plain" }, wain = { h: 1.0, col: jazz ? "#c8a878" : SC.greenP, cover: "pine", rail: jazz ? "#8a6a48" : SC.greenD };
  const W4 = wallsOf(Rm), Fb = FrW(W4[0]), Fl = FrW(W4[2]), win = [1.3, 2.3, 1.0, 2.3];
  let s = `<rect width="1080" height="1920" fill="${SC.night}"/>`;
  s += shell(K, Ls, Rm, [{ ...wall, wain, holes: [[X0 - Rm.x0, X0 + DW - Rm.x0, 0, DH]] }, { ...wall, wain }, { ...wall, wain, holes: [[win[0], win[1], win[2], win[3]]] }, { ...wall, wain }], { floor: "boards", ceil: "#d8ccb0", floorCol: SC.cypress });
  if (!jazz) s += R.plaster3(K, [Rm.x0, 1.0, Z - 0.003], [1, 0, 0], [0, 1, 0], 1.6, 1.8, 84000, { col: SC.plaster, cracks: 2, stains: 2, specks: 40 }) + R.plaster3(K, [Rm.x0 + 0.003, 1.0, 0.2], [0, 0, 1], [0, 1, 0], 3.6, 1.8, 84001, { col: SC.plaster, cracks: 1, stains: 2, specks: 40 });
  // the window on the left wall: night outside, half-open louvred shutters, the moon's stripes on the floor
  s += winView(K, Ls, Fl, win[0], win[1], win[2], win[3], (K2) => outside(K2, t, -6, 1.8, { moon: 1 }), { sky: "#2a4a72" });
  s += louvres(K, Ls, Fl, win, 0.55, t, 84010);
  s += moonStripes(K, [Rm.x0, win[2], win[0]], [Rm.x0, win[3], win[1]], [0.9, -0.62, 0.1], 7, 0.18, 84020);
  const D = backDoor(K, Ls, t, X0, Z, o); s += D.back + D.door + casing(K, Ls, Fb, X0 - Rm.x0, X0 + DW - Rm.x0, 0, DH, { col: jazz ? "#d8c8a0" : SC.trim });
  const S = bin(K);
  // the stove: cast iron, nickel trim, a firebox glow behind its grate, the pipe up to the ceiling, THE COFFEE POT
  const [sx0, sx1, sz0] = Rm.stove; S.add([(sx0 + sx1) / 2, 0.4, sz0 + 0.3], [[sx0 + 0.05, sz0 + 0.05], [sx1 - 0.05, sz0 + 0.05], [sx0 + 0.05, Z - 0.08], [sx1 - 0.05, Z - 0.08]].map(([x, z], i) => bx(K, Ls, [x - 0.03, 0, z - 0.03], [x + 0.03, 0.18, z + 0.03], SC.iron, 84030 + i)).join("") + bx(K, Ls, [sx0, 0.18, sz0], [sx1, 0.8, Z - 0.03], "#46404c", 84040) + bx(K, Ls, [sx0 - 0.02, 0.8, sz0 - 0.02], [sx1 + 0.02, 0.84, Z - 0.02], "#5a5a68", 84041) + bx(K, Ls, [sx0 + 0.45, 0.84, Z - 0.3], [sx0 + 0.56, Rm.Y, Z - 0.19], "#2a2a32", 84042));
  decalAt(S, K, Ls, [sx0 + 0.06, 0.74, sz0 - 0.003], [1, 0, 0], [0, -1, 0], 0.001, () => poly(pp(0, 0, 280, 0, 280, 220, 0, 220), "#2a2830", { seed: 84050, w: 2.4 }) + [0, 1, 2, 3, 4].map((i) => `<rect x="${30 + i * 50}" y="80" width="22" height="110" fill="${mix("#ff7a2a", "#ffd060", 0.5 + 0.5 * Math.sin(t * 3 + i))}" opacity="${n(0.5 + 0.3 * fk)}"/>`).join("") + poly(pp(340, 0, 640, 0, 640, 300, 340, 300), "#3a3842", { seed: 84051, w: 2.4 }) + ink(pp(360, 150, 620, 150), { w: 6, col: "#c8ccd8" }) + ink(pp(10, 250, 630, 250), { w: 5, col: "#c8ccd8", op: 0.8 }), 0.05, { lo: 0.6 });
  decalAt(S, K, Ls, [sx0 - 0.003, 0.74, sz0 + 0.04], [0, 0, 1], [0, -1, 0], 0.001, () => poly(pp(0, 0, 480, 0, 480, 500, 0, 500), "#3a3642", { seed: 84052, w: 2.6 }) + poly(pp(40, 60, 440, 60, 440, 420, 40, 420), "#4e4858", { seed: 84053, w: 2 }) + ink(pp(80, 240, 400, 240), { w: 10, col: "#c8ccd8" }) + ink(pp(60, 30, 460, 30), { w: 6, col: "#b8bcc8", op: 0.8 }) + shape(ell(240, 140, 60, 26, 12), "#5a5464", { seed: 84054, w: 1.6 }) + ink(pp(90, 80, 120, 400), { w: 4, col: "#ffffff", op: 0.18 }), 0.05, { lo: 0.62, nr: [-1, 0, 0] });
  S.add([sx0 + 0.2, 0.86, sz0 + 0.25], halo3(K, [sx0 + 0.2, 0.5, sz0 - 0.02], 0.25, "#ff8a3a", 0.5 * fk, 84060), -0.4);
  cardAt(S, K, Ls, [sx0 + 0.22, 0.84, sz0 + 0.22], 0.0009, () => coffeePot({ t, steam: jazz ? 0 : 0.6 }), -0.2, { lo: 0.75 });
  // THE HOOK + THE AXE (or the empty hook, swinging), the firewood under it
  const hk = [Rm.hook[0], Rm.hook[1], Z - 0.02];
  if (o.axe !== false) decalAt(S, K, Ls, hk, [1, 0, 0], [0, -1, 0], 0.00095, () => hook({ swing: o.hookSwing || 0 }) + (o.axe === "lift" ? "" : axe({ shine: o.shine ?? 0.6 })), 0.1, { lo: 0.72 });
  if (o.axe !== false && o.axe !== "lift" && (o.shine ?? 0.6) > 0.3) S.add(hk, halo3(K, vadd(hk, [-0.13, -0.02, -0.02]), 0.09, "#dfeeff", (o.shine ?? 0.6) * (0.7 + 0.3 * Math.sin(t * 2.1)), 84070), -0.3);
  cardAt(S, K, Ls, [Rm.hook[0] + 0.02, 0, Z - 0.22], 0.0011, () => woodStack(), 0.1, { lo: 0.6 });
  S.add([Rm.hook[0], 0, Z - 0.22], floorShadow(K, [Rm.hook[0], 0, Z - 0.22], 0.26, 0.14, 0.35), 0.4);
  // the oilcloth table (red check), its lamp, a cup + saucer, the bread, two chairs
  S.add([(tx0 + tx1) / 2, 0.4, (tz0 + tz1) / 2], [[tx0 + 0.05, tz0 + 0.05], [tx1 - 0.05, tz0 + 0.05], [tx0 + 0.05, tz1 - 0.05], [tx1 - 0.05, tz1 - 0.05]].map(([x, z], i) => bx(K, Ls, [x - 0.025, 0, z - 0.025], [x + 0.025, ty - 0.03, z + 0.025], SC.cypressD, 84080 + i)).join("") + bx(K, Ls, [tx0, ty - 0.04, tz0], [tx1, ty, tz1], jazz ? "#e8e0d0" : "#e8dcd0", 84085) + checkTop(K, Ls, tx0, tx1, tz0, tz1, ty + 0.002, jazz ? "#3a6a9a" : "#b8402e", 84086) + fq(K, Ls, [[tx0 - 0.005, ty - 0.12, tz0 - 0.006], [tx1 + 0.005, ty - 0.12, tz0 - 0.006], [tx1 + 0.005, ty, tz0 - 0.006], [tx0 - 0.005, ty, tz0 - 0.006]], [0, 0, -1], jazz ? "#d8d0c0" : "#d8c8c0", 84087, { w: 1.6 }));
  S.add([(tx0 + tx1) / 2, 0, (tz0 + tz1) / 2], shadowRect(K, tx0, tx1, tz0, tz1, 0.28), 0.6);
  if (!o.noChairs) for (const [cx, cz, f] of [[tx1 + 0.28, tz0 + 0.3, 3], [(tx0 + tx1) / 2, tz0 - 0.3, 2]]) S.add([cx, 0.4, cz], chair3(K, Ls, cx, cz, 84090 + cx * 10, f));
  cardAt(S, K, Ls, [lampP[0], ty, lampP[2]], 0.00085, () => keroLamp({ t, low }), -0.1, { lit: 1 });
  S.add(lampP, halo3(K, vadd(lampP, [0, 0.02, 0]), 0.32, "#ffcf7a", 0.8 * fk * (0.4 + 0.6 * low), 84100), -0.5);
  cardAt(S, K, Ls, [tx0 + 0.25, ty, tz0 + 0.3], 0.0007, () => shape(ell(0, -6, 90, 20, 12), "#f2ece0", { seed: 84110, w: 2.2 }) + shape(pp(-50, -10, -54, -80, 54, -80, 50, -10), "#f2ece0", { seed: 84111, w: 2.4 }) + ink(pp(54, -66, 84, -60, 80, -30, 52, -26), { w: 7, col: "#f2ece0" }) + ink(pp(-44, -70, 44, -70), { w: 3, col: "#3a6a9a", op: 0.8 }), -0.1, { lo: 0.75 });
  if (!jazz) cardAt(S, K, Ls, [tx0 + 0.55, ty, tz0 + 0.62], 0.0008, () => shape(pp(-160, 0, -170, -60, -100, -110, 100, -110, 170, -60, 160, 0), "#d8a058", { seed: 84120, w: 2.6 }) + [0, 1, 2].map((i) => fine(pp(-80 + i * 70, -100, -60 + i * 70, -20), { w: 2, op: 0.6 })).join("") + shape(ell(0, 0, 200, 26, 12), "#a87a4a", { seed: 84121, w: 2.4 }), -0.1, { lo: 0.75 });
  else cardAt(S, K, Ls, [tx0 + 0.5, ty, tz0 + 0.6], 0.0008, () => g(newspaper({ w: 380, h: 460 }), { r: -8 }), -0.1, { lo: 0.75 });
  // the back wall: the saint's picture + palm (grocer) or a photograph (jazz); garlic + peppers on a nail; shelves of jars
  if (!jazz) { decalAt(S, K, Ls, [X0 - 0.62, 2.05, Z - 0.012], [1, 0, 0], [0, -1, 0], 0.0011, () => saintPic(), 0.2, { lo: 0.7 }); decalAt(S, K, Ls, [X0 - 0.22, 2.32, Z - 0.012], [1, 0, 0], [0, -1, 0], 0.0011, () => garlicPeppers({ sway: Math.sin(t * 0.8) * 3 }), 0.2, { lo: 0.65 }); }
  else { decalAt(S, K, Ls, [X0 - 0.6, 1.9, Z - 0.012], [1, 0, 0], [0, -1, 0], 0.0013, () => photoFrame({ kind: 0 }), 0.2, { lo: 0.7 }); decalAt(S, K, Ls, [X0 - 0.25, 2.2, Z - 0.012], [1, 0, 0], [0, -1, 0], 0.0011, () => [0, 1, 2].map((i) => g(shape(ell(0, 110, 90 - i * 14, 90 - i * 14, 14), "#9a9aa8", { seed: 84130 + i, w: 2.4 }) + ink(pp(0, 0, 0, 30), { w: 4, col: "#5a5a68" }) + ink(pp(70 - i * 14, 110, 150, 110), { w: 12, col: "#3a3a44" }), { x: i * 200 - 40, y: 0 })).join(""), 0.2, { lo: 0.65 }); }
  for (const [y, k] of [[1.25, 6], [1.62, 5], [1.98, 6]]) { S.add([Rm.x1 - 0.15, y, 2.6], bx(K, Ls, [Rm.x1 - 0.3, y - 0.03, 2.0], [Rm.x1, y, 3.2], SC.cypress, 84140 + y * 10)); if (!jazz || y < 1.5) cardAt(S, K, Ls, [Rm.x1 - 0.15, y, 2.6], 0.0017, () => jars({ seed: 84150 + y * 10, k: jazz ? 3 : k }), -0.05, { lo: 0.65 }); }
  if (!jazz) cardAt(S, K, Ls, [Rm.x1 - 0.4, 0, 2.4], 0.0011, () => poly(pp(-150, 0, 150, 0, 150, -170, -150, -170), "#c89a5a", { seed: 84160, w: 2.6 }) + [0, 1, 2, 3, 4, 5, 6].map((i) => shape(ell(-110 + (i % 4) * 72 + (i > 3 ? 36 : 0), -180 - (i > 3 ? 40 : 0), 38, 30, 9), "#f2d040", { seed: 84161 + i, w: 2 })).join(""), 0, { lo: 0.6 });
  cardAt(S, K, Ls, [Rm.x0 + 0.15, 0, 3.85], 0.0016, () => g(tube(pp(0, 0, 0, -760), [18, 16], "#c8a060", { seed: 84170, w: 2.2 }) + shape(pp(-60, 0, 60, 0, 40, -160, -40, -160), "#d8c070", { seed: 84171, w: 2.4 }) + ticks(-50, -150, 100, 140, 22, { seed: 84172, ang: PI / 2, angVar: 0.15, col: "#9a7a3a" }), { r: -8 }), 0, { lo: 0.6 });
  // people (the father on his chair, the mother at the table)
  castIn(K, S, Ls, o.people || []);
  for (const p of o.chairs || []) S.add([p[0], 0.4, p[1]], chair3(K, Ls, p[0], p[1], 84200, p[2] || 0), 0.3);
  s += S.out() + D.front;
  if (o.reach) s += reachThrough(K, X0, Z, o.reach, t);
  if (o.lift) s += liftAxe(K, Z, o.lift, t, o.shine ?? 0.6);
  s += grade(K, Ls, mode, o.amt ?? 0.5, [[lampP, 0.4]]);
  s += motes(K, t, [X0 + 0.1, 0.5, Z - 0.6], [0.4, 0.5, 0.5], 18, 84300, "#dfeeff");
  return leave(s);
}
// a moonlit oilcloth check on a table top
function checkTop(K, Ls, x0, x1, z0, z1, y, col, seed) { const S = [], st = 0.1; let s = ""; for (let i = 0, x = x0; x < x1 - 0.01; x += st, i++) for (let j = 0, z = z0; z < z1 - 0.01; z += st, j++) if ((i + j) % 2 === 0) s += fq(K, Ls, [[x, y, z], [Math.min(x1, x + st), y, z], [Math.min(x1, x + st), y, Math.min(z1, z + st)], [x, y, Math.min(z1, z + st)]], [0, 1, 0], mix(col, "#ffffff", 0.15), seed, { line: false }); return s; }
// a bentwood chair at (x, z), its back toward +z (face = 0) or toward -x (face = 1)
function chair3(K, Ls, x, z, seed, face = 0) { const c = "#6a3e22", sy = 0.46; let s = [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].map(([a, b], i) => bx(K, Ls, [x + a - 0.018, 0, z + b - 0.018], [x + a + 0.018, sy, z + b + 0.018], c, seed + i)).join("") + bx(K, Ls, [x - 0.22, sy, z - 0.22], [x + 0.22, sy + 0.04, z + 0.22], "#7a4a2a", seed + 5);
  const bk = [[[x - 0.2, sy, z + 0.19], [x + 0.2, z + 0.22]], [[x - 0.22, sy, z - 0.2], [x - 0.19, z + 0.2]], [[x - 0.2, sy, z - 0.22], [x + 0.2, z - 0.19]], [[x + 0.19, sy, z - 0.2], [x + 0.22, z + 0.2]]][face];
  s += bx(K, Ls, bk[0], [bk[1][0], sy + 0.52, bk[1][1]], c, seed + 6); return s; }
// louvred shutters, half open, on a window in wall frame Fr ([u0, u1, y0, y1]); open 0..1; slats catch the moon
function louvres(K, Ls, Fr, win, open, t, seed) { const [u0, u1, y0, y1] = win, w = (u1 - u0) / 2, sw = 0.03 * Math.sin(t * 0.7); let s = "";
  for (const sd of [-1, 1]) { const hu = sd < 0 ? u0 : u1, a = (0.5 + 0.9 * open) * PI / 2 + sw * sd, dir = vadd(vscale(Fr.U, -sd * Math.cos(a) * w), Fr.n, Math.sin(a) * w * 0.98), O = Fr.P(hu, y0, 0.03);
    const P = [O, vadd(O, dir), vadd(vadd(O, dir), [0, y1 - y0, 0]), vadd(O, [0, y1 - y0, 0])]; s += fq(K, Ls, P, vnorm(vcross(dir, [0, 1, 0])), SC.greenD, seed + sd, { cull: false, w: 2.2 });
    const S = []; for (let k = 1; k < 16; k++) { const y = y0 + (y1 - y0) * k / 16; S.push([vadd(vadd(O, dir, 0.08), [0, y - y0, 0]), vadd(vadd(O, dir, 0.92), [0, y - y0, 0])]); } s += segs3(K, S, SC.greenP, 0.008, 0.9); }
  return s; }
// the moon through louvres: n bright stripes on the floor, cast from the window edge (A bottom, B top corners) along dir
function moonStripes(K, A, B, dir, nS, wS, seed, op = 0.38) { let s = ""; for (let i = 0; i < nS; i++) { const u = (i + 0.5) / nS, z0 = lerp(A[2], B[2], u - 0.03), z1 = lerp(A[2], B[2], u + 0.03), L = A[1] / -dir[1]; const P = [[A[0] + 0.02, 0.004, z0], [A[0] + 0.02, 0.004, z1], [A[0] + dir[0] * L * 1.4, 0.004, z1 + dir[2] * L + 0.05], [A[0] + dir[0] * L * 1.4, 0.004, z0 + dir[2] * L]]; s += scrP(P3(K, P), SC.moon, op * (0.7 + 0.3 * h2(seed, i))); } return s; }

// ================================================================ SHOTS (filled below the sets; CAMS is extended per set)
const C_ = (C, T, f3) => ({ C, T, f3 });
export const CAMS = {};
const SETS = {}, CLOSE = {};
const preset = (id) => CAMS[id] || null;
export function shotCam(id, u = 0) { const P = preset(id); if (P && P.camAt) { const c = P.camAt(u); return mkCam(c.C, c.T, c.f3 || 800); } if (!P || !P.from) return null; const A = P.from, B = P.to || P.from; return mkCam(lerp3(A.C, B.C, u), lerp3(A.T, B.T, u), lerp(A.f3, B.f3, u)); }
// shot(id, u, t, over, which): the builder's one-liner. u = camera progress 0..1 (linear; ease it in the board), t = the
// time for life (blinks, breath, flicker, sway). over = option overrides ([a, b] pairs lerp by u, functions (u, t, o, K) are
// called; over.cam = { C, T, f3 } (3D) or { x, y, z } (close-ups)). which = a suffix ("a" | "b") for a split preset.
export function shot(id, u = 0, t = 0, over = {}, which = null) {
  setTime(t); const key = which ? id + which : id, P = preset(key); if (!P) throw new Error(`crime-axeman: no preset ${key}`);
  if (P.splitT) { const [cut, A, B, dB = 0.8] = P.splitT; return t < cut ? shot(A, clamp(t / cut), t, over) : shot(B, clamp((t - cut) / dB), t, over); }
  if (P.split) { const [cut, A, B] = P.split; return u < cut ? shot(A, u / cut, t, over) : shot(B, (u - cut) / (1 - cut), t, over); }
  const o = { ...(P.o || {}), ...over }, oo = { u, t }, close = CLOSE[P.set], K = close ? null : over.cam ? mkCam(over.cam.C, over.cam.T, over.cam.f3 || 800) : shotCam(key, u);
  const late = ["people", "e"], keys = Object.keys(o).sort((a, b) => late.indexOf(a) - late.indexOf(b));
  for (const k of keys) { const v = o[k]; oo[k] = typeof v === "function" ? v(u, t, oo, K) : Array.isArray(v) && v.length === 2 && typeof v[0] === "number" && typeof v[1] === "number" && k !== "look" ? lerp(v[0], v[1], u) : v; }
  return close ? close(t, oo) : SETS[P.set](K, t, oo);
}
export const SHOT_IDS = ["S01a", "S02", "S03", "S04", "S05", "S06a", "S06b", "S07", "S08", "S09", "S10", "S11", "S12", "S13", "S14", "S15", "S16", "S17", "S18", "S19", "S20", "S21", "S22", "S23"];
export const AX = { shot, shotCam, CAMS, SHOT_IDS, MODES, cast, head, fig, sideFig, turnaround, setTime, geo, SETS, CLOSE, get sleeper() { return sleeper; }, get props() { return { axe, cornet, shotgun, newspaper, notebook, envelope, keroLamp }; } };

// ---- the kitchen shots
SETS.kitchen = kitchen3;
const jabAt = (t, t0 = 0.3) => { if (t < t0) return 0; const p = ((t - t0) / 0.62) % 1; return p < 0.12 ? ease(p / 0.12) : p < 0.45 ? 1 - 0.25 * ease((p - 0.12) / 0.33) : 0.75 * (1 - ease((p - 0.45) / 0.55)) + 0.05; };
Object.assign(CAMS, {
  // FRAME 0: low, the lower-left panel; the blade punches through at 0.3 s, a curl peels in, the moon stabs across the boards; the axe on its hook catches it
  S01a: { splitT: [1.2, "S01aW", "S01aP", 0.8] },
  S01aW: { set: "kitchen", from: C_([0.1, 0.78, 3.3], [0.1, 0.78, 4.0], 640), to: C_([0.1, 0.76, 3.42], [0.1, 0.76, 4.0], 640), o: { crack: (u, t) => (t < 0.3 ? 0.04 : clamp(0.35 + (t - 0.3) * 0.5, 0, 1)), jab: (u, t) => jabAt(t), lamp: 0.5, shine: (u, t) => 0.55 + 0.4 * clamp((t - 0.3) * 2), amt: 0.36 } },
  S01aP: { set: "kitchen", from: C_([-0.62, 0.36, 3.0], [-0.2, 0.42, 4.0], 900), to: C_([-0.58, 0.35, 3.08], [-0.2, 0.4, 4.0], 960), o: { crack: 1, jab: 0, panel: (u, t) => ease(ramp(t, 1.28, 1.62)), lamp: 0.45, amt: 0.4 } },
  // S02: the insert: a dark sleeve + a gloved hand through the hole, finding the bolt, sliding it
  S02: { set: "kitchen", from: C_([0.12, 0.86, 3.25], [-0.02, 0.84, 4.0], 1000), to: C_([0.1, 0.88, 3.33], [-0.02, 0.86, 4.0], 1060), o: { crack: 1, panel: 1, lamp: 0.4, amt: 0.4, bolt: (u) => ease(ramp(u, 0.5, 0.85)), reach: (u, t) => ({ k: ease(ramp(u, 0, 0.35)), bolt: ease(ramp(u, 0.5, 0.85)), fum: 0.015 * Math.sin(t * 7) * (u < 0.5 ? 1 : 0) }) } },
  // S03: the hook by the stove: his shadow falls over it, a dark hand lifts the axe off; the hook swings, empty
  S03: { set: "kitchen", from: C_([0.25, 1.3, 2.35], [0.6, 1.25, 4.0], 1150), to: C_([0.3, 1.3, 2.5], [0.6, 1.25, 4.0], 1220), o: { crack: 1, panel: 1, bolt: 1, lamp: 0.4, amt: 0.42, lift: (u, t) => ({ shadow: ease(ramp(u, 0, 0.35)), up: ease(ramp(u, 0.35, 0.62)), gone: u > 0.8 }), axe: (u) => (u < 0.35 ? true : "lift"), hookSwing: (u, t) => (u < 0.5 ? 0 : Math.sin((t * 5)) * 16 * Math.exp(-(u - 0.5) * 4)) } },
});

// ================================================================ BEDROOM (the grocer's; October = the same plan, another family)
export const BED = { x0: -1.9, x1: 1.9, z0: 0, z1: 3.8, Y: 3.1, bed: [-0.95, 0.55, 1.75, 3.75], win: [1.3, 2.5, 0.45, 2.65], door: [0.85, 1.65], heads: { grocer: [0.18, 0.7, 3.4], wife: [-0.55, 0.7, 3.42], oct: [-0.2, 0.7, 3.42] }, ring: [-0.2, 3.02, 2.75] };
// a painted iron bed board: posts with brass balls, a bowed top rail, spindles; white enamel, chipped
function ironBoard(K, Ls, x0, x1, z, h, seed) {
  const col = "#e8e2d2", S = [], top = []; for (let i = 0; i <= 12; i++) { const u = i / 12; top.push([lerp(x0, x1, u), h - 0.12 + Math.sin(u * PI) * 0.16, z]); }
  for (let i = 1; i < 9; i++) { const u = i / 9; S.push([[lerp(x0, x1, u), 0.42, z], [lerp(x0, x1, u), h - 0.12 + Math.sin(u * PI) * 0.16, z]]); }
  let s = segs3(K, S, PAL.ink, 0.03, 1) + segs3(K, S, col, 0.02, 1) + R.ink3(K, top, { w: 9, col: PAL.ink, taper: 0.01 }) + R.ink3(K, top, { w: 5.6, col, taper: 0.01 }) + R.ink3(K, [[x0, 0.42, z], [x1, 0.42, z]], { w: 8, col: PAL.ink, taper: 0.01 }) + R.ink3(K, [[x0, 0.42, z], [x1, 0.42, z]], { w: 5, col, taper: 0.01 });
  for (const x of [x0, x1]) { s += bx(K, Ls, [x - 0.025, 0, z - 0.025], [x + 0.025, h, z + 0.025], col, seed + x * 10, { w: 2 }); const c = toCam(K, [x, h + 0.04, z]); if (c[2] > 0.3) { const q = scrK(K, c), r = 0.05 * K.f3 / c[2]; s += shape(ell(q[0], q[1], r, r, 10), SC.brass, { seed: seed + 5, w: 2.2 }) + `<circle cx="${n(q[0] - r * 0.3)}" cy="${n(q[1] - r * 0.3)}" r="${n(r * 0.26)}" fill="#fff2c0"/>`; } }
  return s;
}
// a sleeper in bed (card px; 0,0 = the base of the neck on the pillow): the nightclothes' yoke, the neck (attached), the
// head on the pillow, tilt (deg), e (eyes shut unless e.blink = 0), breath lifts the chest
export function sleeper(who, o = {}) {
  const d = HD[who], seed = d.seed + 700, L = idle(seed), e = lifeE(seed, { blink: 1, mouth: "line", ...(o.e || {}) }, o), sk = d.sk || SK, col = W_[who](o).col, br = L.breath * (o.breathK ?? 2.2);
  let s = shape(pp(-170, 50, -140, -12, -50, -34 - br, 50, -34 - br, 140, -12, 170, 50, 130, 90, -130, 90), col, { seed: seed + 1, w: 3.2 }) + (who === "grocer" ? fine(pp(0, -30, 0, 40), { w: 2, op: 0.5 }) + [0, 1].map((i) => `<circle cx="5" cy="${-10 + i * 24}" r="4" fill="#e8e0d0" stroke="${PAL.ink}" stroke-width="1"/>`).join("") : shape(pp(-44, -36 - br, 0, -20 - br, 44, -36 - br, 34, -10, 0, 4, -34, -10), "#fffaf0", { seed: seed + 2, w: 2 }));
  const tilt = o.tilt ?? 0, hy = -d.hh * 1.05 - br * 0.7;
  s += attachedNeck({ base: { x: 0, y: -18 - br }, head: { x: 0, y: hy }, rot: tilt, jaw: d.hh * 0.92, wTop: 17, wBot: 19, skin: sk, lw: 3 * AK });
  s += g(head(who, e), { x: 0, y: hy, r: tilt });
  return s;
}
// the mosquito netting: a ring at the ceiling, a skirt of fine net to the bed's edges, swaying; tied = gathered up for the day
function netting(K, Ls, t, o = {}) {
  const [bx0, bx1, bz0, bz1] = BED.bed, R0 = BED.ring, tied = o.tied || 0, wv = (k) => 0.025 * Math.sin(t * 0.8 + k * 1.3) + 0.012 * Math.sin(t * 2.1 + k * 0.7) + (o.wind || 0) * 0.06 * Math.sin(t * 1.3 + k);
  const cs = [[bx0 - 0.12, bz1], [bx0 - 0.12, bz0 - 0.12], [bx1 + 0.12, bz0 - 0.12], [bx1 + 0.12, bz1]], yb = lerp(0.42, 1.9, tied), N = 7, back = [], front = [];
  for (let sd = 0; sd < 3; sd++) { const A = cs[sd], B = cs[sd + 1], P = [], Q = [];
    for (let i = 0; i <= N; i++) { const u = i / N, a = 2 * PI * (sd + u) / 4 + PI * 0.75, top = [R0[0] + Math.cos(a) * 0.2, R0[1], R0[2] + Math.sin(a) * 0.2], bot = [lerp(A[0], B[0], u), yb, lerp(A[1], B[1], u)], w = wv(sd * 9 + i) * (1 - tied), bulge = (sd === 1 ? [0, 0, -1] : sd === 0 ? [-1, 0, 0] : [1, 0, 0]);
      const bb = lerp3(bot, R0, tied * 0.75); P.push(top); Q.push(vadd(vadd(bb, bulge, w + 0.03 * (i % 2)), [w * 0.5, 0, 0])); }
    const poly_ = P.concat(Q.slice().reverse()), q = P3(K, poly_); if (!q) continue;
    const id = uid("nt"), F = []; for (let i = 0; i <= N; i++) F.push([lerp3(P[i], Q[i], 0.15), Q[i]]);
    let sv = `<path d="${pth(q)}Z" fill="#eef2f8" opacity="${n(0.2 + 0.12 * tied)}"/><clipPath id="${id}"><path d="${pth(q)}Z"/></clipPath><g clip-path="url(#${id})" opacity="0.5">`;
    for (let k = 0; k < 40; k++) { const u = k / 40, a = proj(K, lerp3(P[0], Q[0], u)), b = proj(K, lerp3(P[N], Q[N], u)); if (a && b) sv += `<path d="M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}" stroke="#ffffff" stroke-width="0.8"/>`; }
    sv += "</g>" + segs3(K, F, "#ffffff", 0.004, 0.55) + R.ink3(K, Q, { w: 2.2, col: "#b8c0d8", op: 0.8 });
    (sd === 1 ? front : back).push([vadd(cen(Q), [0, 0, 0]), sv]); }
  const rq = proj(K, R0); let ring = ""; if (rq) { const r = clamp(0.2 * pxAt(K, R0), 4, 300); ring = ink(ell(rq[0], rq[1], r, r * 0.25, 16), { w: 4, closed: true, col: SC.brass }) + R.ink3(K, [R0, [R0[0], BED.Y, R0[2]]], { w: 3, col: "#6a6a78" }); }
  return { back, front, ring };
}
// the moon through the louvres laid across the quilt + the floor (bars of light, slanting toward -x)
function bedStripes(K, x0, x1, z0, z1, y, k, t, seed, op = 0.32) { let s = ""; for (let i = 0; i < 7; i++) { const z = lerp(z0, z1, (i + 0.5) / 7) + 0.03 * Math.sin(t * 0.5), w = 0.07; s += scrP(P3(K, [[x1, y, z - w], [x1, y, z + w], [x0, y, z + w + 0.25], [x0, y, z - w + 0.25]]), SC.moon, op * k * (0.75 + 0.25 * h2(seed, i))); } return s; }
export function rosary(o = {}) { const { seed = 85000, sway = 0 } = o; let s = ""; const P = []; for (let i = 0; i < 26; i++) { const a = i / 25 * PI * 1.6 - 0.2; P.push([Math.sin(a) * 60 + sway * (i / 25) * 6, -Math.cos(a) * 40 + i * 9]); }
  for (const [x, y] of P) s += `<circle cx="${n(x)}" cy="${n(y)}" r="7" fill="#6a2a3a" stroke="${PAL.ink}" stroke-width="1.6"/>`; const e = P[P.length - 1];
  return s + ink(pp(e[0], e[1], e[0] + sway * 3, e[1] + 50), { w: 3, col: "#c9a64a" }) + poly(pp(e[0] - 4 + sway * 3, e[1] + 50, e[0] + 4 + sway * 3, e[1] + 50, e[0] + 4 + sway * 3, e[1] + 110, e[0] - 4 + sway * 3, e[1] + 110), "#d8b45a", { seed, w: 1.4 }) + poly(pp(e[0] - 18 + sway * 3, e[1] + 66, e[0] + 18 + sway * 3, e[1] + 66, e[0] + 18 + sway * 3, e[1] + 74, e[0] - 18 + sway * 3, e[1] + 74), "#d8b45a", { seed: seed + 1, w: 1.4 }) + `<circle cx="${n(P[8][0] - 2)}" cy="${n(P[8][1] - 2)}" r="3" fill="#ffffff" opacity="0.8"/>`; }
export const crucifix = (o = {}) => { const { seed = 85100 } = o; return poly(pp(-14, 0, 14, 0, 14, 300, -14, 300), "#5a3a24", { seed, w: 2.4 }) + poly(pp(-90, 70, 90, 70, 90, 98, -90, 98), "#5a3a24", { seed: seed + 1, w: 2.4 }) + shape(pp(-70, 80, 70, 80, 10, 100, 12, 230, -12, 230, -10, 100), "#e8d0a8", { seed: seed + 2, w: 1.8 }) + shape(ell(0, 64, 10, 12, 8), "#e8d0a8", { seed: seed + 3, w: 1.6 }); };
export function washstand(o = {}) { const { seed = 85200 } = o; return poly(pp(-200, 0, 200, 0, 200, -420, -200, -420), "#8a5a36", { seed, w: 3 }) + grain(-190, -410, 380, 400, { seed: seed + 1 }) + poly(pp(-220, -420, 220, -420, 220, -450, -220, -450), "#e8e2d8", { seed: seed + 2, w: 2.6 }) + shape(pp(-150, -450, 150, -450, 120, -500, -120, -500), "#f4f2ec", { seed: seed + 3, w: 2.6 }) + ink(pp(-140, -470, 140, -470), { w: 3, col: "#6a88b8", op: 0.7 })
  + shape(pp(-50, -500, -64, -600, -40, -700, -60, -730, 50, -730, 30, -700, 64, -600, 50, -500), "#f4f2ec", { seed: seed + 4, w: 2.6 }) + ink(pp(64, -640, 100, -650, 96, -560, 56, -540), { w: 9, col: "#f4f2ec" }) + ink(pp(-40, -690, 40, -690), { w: 3, col: "#6a88b8", op: 0.7 }) + ink(pp(-44, -660, -40, -540), { w: 4, col: "#ffffff", op: 0.6 }) + poly(pp(160, -450, 200, -450, 200, -600, 160, -600), "#f2ece0", { seed: seed + 5, w: 1.8 }); }
export const vigil = (o = {}) => { const { t = 0, seed = 85300 } = o, f = lampFlick(t, 7); return shape(pp(-40, 0, -46, -90, 46, -90, 40, 0), "#c8303a", { seed, w: 2.4 }) + `<path d="M-40,-80 Q0,-60 40,-80" stroke="#ffb0a0" stroke-width="3" fill="none" opacity="0.6"/>` + shape(pp(-6, -60, 0, -60 - 30 * f, 6, -60), "#ffe0a0", { line: false }); };
SETS.bed = bedroom3;
function bedroom3(K, t, o = {}) {
  enter(); const Rm = BED, mode = o.mode || "moon", [bx0, bx1, bz0, bz1] = BED.bed, oct = o.dress === "oct", day = mode === "grey", tied = o.tied ?? (day ? 1 : 0), fk = lampFlick(t, 3);
  const winP = [Rm.x1 - 0.1, 1.6, (Rm.z1 - BED.win[0] + Rm.z1 - BED.win[1]) / 2], vigP = [bx0 - 0.3, 0.86, bz1 - 0.2];
  const Ls = [Lt(mode, winP, { R: day ? 3 : 2.2, k: day ? 1.1 : 0.95, hot: day ? "#f4f6ff" : SC.moon, gr: 520 }), Lt(mode, vigP, { R: 0.7, k: day ? 0 : 0.55 * fk, hot: "#ffb070", gr: 260 })];
  if (o.hallLamp) Ls.push(Lt(mode, [(BED.door[0] + BED.door[1]) / 2, 1.4, Rm.z1 + 0.6], { R: 1.0, k: o.hallLamp, hot: "#ffcf7a", gr: 300 }));
  const paper = oct ? { col: "#cfd8c8", cover: "paper", flower: "#7a8a6a", leaf: "#5a6a5a", sp: 0.22 } : { col: "#dcd0e2", cover: "paper", flower: "#9a6a8a", leaf: "#6a8a7a", sp: 0.24 }, wain = { h: 0.85, col: "#e8e0d0", cover: "panel", rail: "#c8bca8" };
  const W4 = wallsOf(Rm), Fb = FrW(W4[0]), Fl = FrW(W4[2]), Fr = FrW(W4[3]), [d0, d1] = BED.door, win = BED.win;
  let s = `<rect width="1080" height="1920" fill="${SC.night}"/>`;
  // behind the side door: the dark hall (a lamp's sliver when o.hallLamp)
  { const hz = Rm.z1 + 1.1, hc = o.hallLamp ? mix("#2a3050", "#d8a050", 0.5 * o.hallLamp) : o.hallMoon ? "#3e5a88" : "#1e2640";   // the hall beyond the door in the back wall
    s += fq(K, Ls, [[d0 - 0.3, 0, hz], [d1 + 0.3, 0, hz], [d1 + 0.3, 2.4, hz], [d0 - 0.3, 2.4, hz]], [0, 0, -1], hc, 85400, { flat: true, line: false, cull: false }) + fq(K, Ls, [[d0 - 0.3, 0, Rm.z1], [d1 + 0.3, 0, Rm.z1], [d1 + 0.3, 0, hz], [d0 - 0.3, 0, hz]], [0, 1, 0], mix(hc, "#000000", 0.25), 85401, { flat: true, line: false, cull: false });
    if (o.hallMoon) s += scrP(P3(K, [[d0 + 0.1, 0.002, hz - 0.05], [d1 - 0.05, 0.002, hz - 0.05], [d1 - 0.2, 0.002, Rm.z1 + 0.1], [d0 + 0.25, 0.002, Rm.z1 + 0.1]]), SC.moon, 0.35 * o.hallMoon); }
  s += shell(K, Ls, Rm, [{ ...paper, wain, holes: [[d0 - Rm.x0, d1 - Rm.x0, 0, 2.15]] }, { ...paper, wain }, { ...paper, wain }, { ...paper, wain, holes: [[win[0], win[1], win[2], win[3]]] }], { floor: "boards", ceil: "#e4dccc", floorCol: "#9a6a44" });
  s += R.plaster3(K, [Rm.x0, 1.6, Rm.z1 - 0.003], [1, 0, 0], [0, 1, 0], 3.6, 1.4, 85401, { col: paper.col, cracks: 2, stains: 1, specks: 30 });
  s += winView(K, Ls, Fr, win[0], win[1], win[2], win[3], (K2) => day ? `<rect x="-100" y="-100" width="1300" height="2200" fill="#c8d0dc"/>` : outside(K2, t, 3, -1, { moon: 1 }), { sky: day ? "#c8d0dc" : "#2a4a72" }) + louvres(K, Ls, Fr, win, day ? 0.9 : 0.55, t, 85410);
  s += casing(K, Ls, Fb, d0 - Rm.x0, d1 - Rm.x0, 0, 2.15, { col: "#e8e0d0" });
  s += doorLeaf(K, Ls, [d0, 0, Rm.z1 - 0.004], [1, 0, 0], [0, 0, -1], d1 - d0, 2.12, o.ajar || 0, "#d8ccb0", 85420);
  if (o.hallLamp && o.ajar) s += scrP(P3(K, [[d0 + 0.05, 0.003, Rm.z1 - 0.01], [d0 + 0.05 + 0.3 * o.ajar, 0.003, Rm.z1 - 0.01], [d0 + 0.7, 0.003, Rm.z1 - 1.4], [d0 + 0.2, 0.003, Rm.z1 - 1.4]]), "#ffcf7a", 0.3 * o.hallLamp);
  // moon (or the grey day) through the louvres: bars across the floor
  s += moonStripes(K, [Rm.x1, win[2], Rm.z1 - win[1]], [Rm.x1, win[3], Rm.z1 - win[0]], [-0.9, -0.7, 0.05], 7, 0.18, 85430, day ? 0.18 : 0.34);
  const S = bin(K);
  // the wardrobe (back-left corner), the washstand by the window, a chair with the day's clothes, slippers
  S.add([Rm.x0 + 0.3, 1, 0.42], bx(K, Ls, [Rm.x0 + 0.02, 0, 0.12], [Rm.x0 + 0.6, 2.15, 0.72], "#7a4a2a", 85440, { grain: true }) + bx(K, Ls, [Rm.x0, 2.15, 0.08], [Rm.x0 + 0.64, 2.25, 0.76], "#6a3e22", 85441));
  decalAt(S, K, Ls, [Rm.x0 + 0.605, 2.05, 0.7], [0, 0, -1], [0, -1, 0], 0.001, () => poly(pp(20, 20, 270, 20, 270, 1900, 20, 1900), "#8a5a32", { seed: 85442, w: 2.4 }) + poly(pp(290, 20, 540, 20, 540, 1900, 290, 1900), "#8a5a32", { seed: 85443, w: 2.4 }) + poly(pp(60, 200, 230, 200, 230, 900, 60, 900), "#d8e0e8", { seed: 85444, w: 2 }) + ink(pp(90, 260, 140, 800), { w: 6, col: "#ffffff", op: 0.5 }) + shape(ell(255, 980, 10, 14, 8), SC.brass, { seed: 85445, w: 1.6 }) + shape(ell(305, 980, 10, 14, 8), SC.brass, { seed: 85446, w: 1.6 }), 0.05, { lo: 0.6, nr: [1, 0, 0] });
  cardAt(S, K, Ls, [Rm.x1 - 0.35, 0, 0.75], 0.0011, () => washstand(), 0, { lo: 0.65 });
  S.add([Rm.x1 - 0.35, 0, 0.75], floorShadow(K, [Rm.x1 - 0.35, 0, 0.75], 0.3, 0.2, 0.3), 0.4);
  S.add([1.0, 0.4, 1.2], chair3(K, Ls, 1.0, 1.2, 85450, 3) + bx(K, Ls, [1.19, 0.5, 1.0], [1.24, 0.98, 1.4], oct ? "#5a6a8a" : "#3a3a48", 85451) + bx(K, Ls, [0.82, 0.5, 1.02], [1.2, 0.54, 1.38], oct ? "#d8c8b0" : "#efe8da", 85452));
  for (const dx of [0, 0.14]) cardAt(S, K, Ls, [0.75 + dx, 0, 1.55], 0.001, () => shape(pp(-44, 0, -50, -30, -20, -58, 30, -52, 52, -20, 46, 0), "#6a4a3a", { seed: 85460, w: 2.6 }) + shape(ell(8, -44, 22, 12, 8), "#d8c8b0", { seed: 85461, w: 1.8 }), 0, { lo: 0.65 });
  // the nightstand: the vigil glass (warm), a water glass, his pocket watch; the crucifix + the wedding photograph above the bed
  S.add([bx0 - 0.3, 0.3, bz1 - 0.2], bx(K, Ls, [bx0 - 0.52, 0, bz1 - 0.42], [bx0 - 0.08, 0.66, bz1 - 0.02], "#7a4a2a", 85470, { grain: true }) + fq(K, Ls, [[bx0 - 0.5, 0.663, bz1 - 0.38], [bx0 - 0.1, 0.663, bz1 - 0.38], [bx0 - 0.1, 0.663, bz1 - 0.05], [bx0 - 0.5, 0.663, bz1 - 0.05]], [0, 1, 0], "#f2ece0", 85471, { w: 1.4 }));
  if (!day) { cardAt(S, K, Ls, [vigP[0], 0.665, vigP[2]], 0.0008, () => vigil({ t }), -0.3, { lit: 1 }); S.add(vigP, halo3(K, vadd(vigP, [0, -0.08, 0]), 0.18, "#ff9a5a", 0.8 * fk, 85472), -0.4); }
  cardAt(S, K, Ls, [bx0 - 0.42, 0.665, bz1 - 0.12], 0.0008, () => poly(pp(-36, 0, 36, 0, 42, -130, -42, -130), "#cfe2ee", { seed: 85473, w: 2.4 }) + ink(pp(-28, -120, -24, -20), { w: 3, col: "#ffffff", op: 0.7 }), -0.32, { lo: 0.75 });
  decalAt(S, K, Ls, [(bx0 + bx1) / 2, 2.3, Rm.z1 - 0.012], [1, 0, 0], [0, -1, 0], 0.0011, () => crucifix(), 0.2, { lo: 0.7 });
  decalAt(S, K, Ls, [bx0 - 0.62, 1.85, Rm.z1 - 0.012], [1, 0, 0], [0, -1, 0], 0.0012, () => g(photoFrame({ kind: oct ? 1 : 0 }), { y: 200 }), 0.2, { lo: 0.65 });
  // THE BED: boards, mattress, pillows, the sleepers, the quilt with each body's rise, the rosary on the foot post
  const hb = ironBoard(K, Ls, bx0, bx1, bz1 - 0.02, 1.4, 85480), fb = ironBoard(K, Ls, bx0, bx1, bz0, 1.0, 85481);
  let mid = bx(K, Ls, [bx0, 0.2, bz0], [bx1, 0.34, bz1], "#7a5a48", 85482) + bx(K, Ls, [bx0 + 0.01, 0.34, bz0 + 0.02], [bx1 - 0.01, 0.56, bz1 - 0.04], "#e8e2d4", 85483);
  mid += bx(K, Ls, [bx0 + 0.08, 0.56, bz1 - 0.5], [bx1 - 0.08, 0.68, bz1 - 0.08], "#f8f4ea", 85484) + segs3(K, [[[bx0 + 0.1, 0.682, bz1 - 0.47], [bx1 - 0.1, 0.682, bz1 - 0.47]], [[bx0 + 0.1, 0.682, bz1 - 0.11], [bx1 - 0.1, 0.682, bz1 - 0.11]], [[(bx0 + bx1) / 2, 0.682, bz1 - 0.47], [(bx0 + bx1) / 2, 0.682, bz1 - 0.11]]], "#c8c0d0", 0.012, 0.9);
  for (const sl of o.sleepers || []) { const c = card(K, sl.pos, MPP, (S_, kk) => { AK = clamp(1 / kk, 0.3, 5); const r = sleeper(sl.who, sl); AK = 1; return r; }); if (c) mid += dimG(c.svg, sl.lit ?? clamp(litK(Ls, sl.pos, 0.7) + 0.05, 0.7, 1.05)); }
  const qz1 = bz1 - 0.62, qc = oct ? ["#8a9ab8", "#e8dcc0", "#6a7a5a", "#c8a0a0", "#f0e8d8"] : ["#c85a5a", "#e8c070", "#7a9ac8", "#f0e0c8", "#6a8a5a", "#c88aa0", "#3f5a7a"];
  if (!o.empty) { mid += bx(K, Ls, [bx0 - 0.06, 0.4, bz0 + 0.04], [bx1 + 0.06, 0.6, qz1], "#b8505a", 85490) + patchTop(K, Ls, bx0 - 0.06, bx1 + 0.06, bz0 + 0.04, qz1, 0.602, qc, 85491);
    for (const sl of o.sleepers || []) { const x = sl.pos[0]; mid += bx(K, Ls, [x - 0.24, 0.6, bz0 + 0.3], [x + 0.24, 0.7 + 0.008 * idle(HD[sl.who].seed + 700).breath, qz1 - 0.02], qc[0], 85495) + patchTop(K, Ls, x - 0.24, x + 0.24, bz0 + 0.3, qz1 - 0.02, 0.702 + 0.008 * idle(HD[sl.who].seed + 700).breath, qc.slice(1), 85496); }
    mid += bx(K, Ls, [bx0 - 0.07, 0.56, qz1 - 0.02], [bx1 + 0.07, 0.625, qz1 + 0.16], "#f8f4ea", 85500) + (oct ? "" : dashRow3(K, [[bx0 - 0.06, 0.61, bz0 + 0.04], [bx0 - 0.06, 0.61, qz1]], 85501)); }
  mid += bedStripes(K, bx0 - 0.1, bx1 + 0.1, bz0 + 0.1, qz1, 0.72, day ? 0.5 : 1, t, 85505);
  S.add([(bx0 + bx1) / 2, 0.5, (bz0 + bz1) / 2], K.C[2] < bz1 ? hb + mid + fb : fb + mid + hb);
  if (!oct) decalAt(S, K, Ls, [bx1 + 0.02, 0.98, bz0 - 0.03], [1, 0, 0], [0, -1, 0], 0.0006, () => rosary({ sway: Math.sin(t * 1.1) * 2 }), -0.3, { lit: 0.95 });
  // the netting (back panels behind the sleepers, the front panel over them), people standing in the room
  const NT = o.net === false ? null : netting(K, Ls, t, { tied, wind: o.wind || 0 });
  if (NT) { for (const [p, sv] of NT.back) S.add(p, sv, 0.6); for (const [p, sv] of NT.front) S.add(p, sv, -0.05); }
  castIn(K, S, Ls, o.people || []);
  s += S.out() + (NT ? NT.ring : "");
  // his long shadow (S05): from the foot of the bed up the quilt, over the pillows and up the back wall; grows with o.shadow
  if (o.shadow != null) { const Lk = lerp(0.9, 1.75, ease(clamp(o.shadow))), span = BED.bed[3] - 0.62 - BED.bed[2], xc = lerp(-0.62, -0.2, o.shadow);
    s += shadowSil(K, (a, b) => { const q = b * Lk, x = xc + a * 1.25; return q < span ? [x, 0.72, bz0 + q] : q < span + 0.62 ? [x, 0.72 + (q - span) * 0.3, bz0 + q] : [x, 0.9 + (q - span - 0.62) * 1.1, Rm.z1 - 0.008]; }, 0.5, 4); }
  s += grade(K, Ls, mode, o.amt ?? (day ? 0.15 : 0.5), [[BED.heads.grocer, 0.35], [BED.heads.wife, 0.3]]);
  s += motes(K, t, [Rm.x1 - 0.9, 1.4, 2.0], [0.8, 0.8, 0.6], 22, 85510, day ? "#ffffff" : "#dfeeff");
  return leave(s);
}
// quilting stitches along a quilt edge
function dashRow3(K, P, seed) { const a = proj(K, P[0]), b = proj(K, P[1]); if (!a || !b) return ""; let d = ""; for (let i = 0; i < 24; i++) { const u0 = i / 24, u1 = u0 + 0.5 / 24; d += `M${n(lerp(a[0], b[0], u0))},${n(lerp(a[1], b[1], u0))}L${n(lerp(a[0], b[0], u1))},${n(lerp(a[1], b[1], u1))}`; } return `<path d="${d}" stroke="#f8f0e0" stroke-width="2" opacity="0.7"/>`; }
const HB = BED.heads, sleepers = (u, t, oo = {}) => [{ who: "wife", pos: HB.wife, tilt: oo.wifeTilt ?? 14, e: oo.wifeE }, { who: "grocer", pos: HB.grocer, tilt: oo.groTilt ?? -8, e: oo.groE }];
Object.assign(CAMS, {
  // S04: from inside the bedroom past the bed's head post: the Axeman fills the side doorway, the axe hanging low by his leg;
  // the couple asleep in front of him beyond the netting
  S04: { set: "bed", from: C_([0.3, 1.42, 0.5], [0.6, 1.08, 3.8], 940), to: C_([0.34, 1.4, 0.78], [0.62, 1.08, 3.8], 1000), o: { ajar: 0.95, wind: 0.45, amt: 0.5, hallMoon: 1, sleepers: (u, t) => sleepers(u, t, {}), people: (u, t) => { const A = geo("axeman"); return [{ who: "axeman", pos: [(BED.door[0] + BED.door[1]) / 2, 0, BED.z1 + 0.14], still: true, lit: 0.5, lo: 0.32, noShadow: true, tilt: -2 + 1.2 * Math.sin(t * 0.5), headX: -4, e: { glint: 0.22 + 0.2 * Math.sin(t * 0.8) }, arms: ["down", { to: [104, A.shY + 334], elbow: [118, A.shY + 160], pose: "grip" }], held: g(axe({ shine: 0.7 }), { x: 104 + 24 * 0.45, y: A.shY + 334 + 315 - 6, r: 180 + 3 * Math.sin(t * 0.9), sx: 0.45 }) }]; } } },
  S05: { set: "bed", from: C_([0.75, 2.15, 0.6], [-0.2, 0.75, 3.1], 1050), to: C_([0.45, 2.05, 0.95], [-0.2, 0.75, 3.15], 1150), o: { wind: 0.4, shadow: (u) => u, sleepers: (u, t) => sleepers(u, t, { wifeTilt: lerp(18, -10, ease(ramp(u, 0.3, 0.8))) }) } },
  S06a: { set: "bed", from: C_([0.32, 1.12, 2.62], [0.17, 0.83, 3.42], 1600), to: C_([0.3, 1.1, 2.7], [0.17, 0.83, 3.42], 1800), o: { amt: 0.45, sleepers: (u, t) => sleepers(u, t, { groE: u < 0.28 ? { blink: 1 } : { blink: 0, shock: 0.55, brow: -0.5, look: [0.5 * Math.sin(t * 1.7), -0.6], mouth: "line" } }) } },
  S06b: { set: "bed", from: C_([0.05, 0.86, 3.45], [0.85, 1.45, 2.25], 640), to: C_([0.07, 0.84, 3.42], [0.85, 1.5, 2.25], 690), o: { amt: 0.55, sleepers: [], wind: 0.2, people: (u, t) => [{ who: "axeman", pos: [0.92, 0, 2.3], still: true, lit: 0.42, lo: 0.3, tilt: -1 + 0.6 * Math.sin(t * 0.4), arms: ["down", "down"], e: { glint: 0.25 + 0.25 * Math.sin(t * 0.9) } }] } },
  S07: { set: "bed", from: C_([0.3, 1.42, 0.45], [0.75, 1.05, 2.6], 1000), to: C_([0.34, 1.4, 0.7], [0.75, 1.05, 2.6], 1080), o: { mode: "grey", tied: 1, empty: false, sleepers: [], people: (u, t) => { const P = geo("police"), G = geo("grocer", { pose: "chair", seat: 285 }); return [
    { who: "grocer", pose: "chair", seat: 275, chairDraw: false, seatCol: "#e8e2d4", seatW: 1.5, pos: [0.66, 0, 2.6], e: { bandage: true, look: [0.5, 0.1], lid: 0.5, mouth: "line", brow: -0.3 }, tilt: -6, arms: ["lap", "lap"] },
    { who: "police", pos: [1.25, 0, 2.15], e: { turn: -0.55, look: [-0.7, 0.3], mouth: "line" }, arms: [{ to: [-60, P.shY + 210], elbow: [-150, P.shY + 220], pose: "hold", bar: { d: 26, fill: "#f6f2e4" } }, { to: [40, P.shY + 160 + 6 * Math.sin(t * 2)], elbow: [140, P.shY + 230], pose: "hold", bar: { d: 8, fill: "#e8c050" } }], front: g(notebook(), { x: -30, y: P.shY + 120, sx: 0.55, r: -12 }) }]; } } },
  S20: { set: "bed", from: C_([0.25, 1.15, 2.5], [-0.25, 0.8, 3.42], 1250), to: C_([0.22, 1.1, 2.62], [-0.28, 0.82, 3.42], 1400), o: { dress: "oct", ajar: 0.35, hallLamp: 0.6, sleepers: (u, t) => [{ who: "oct", pos: BED.heads.oct, tilt: 6, e: u < 0.25 ? { blink: 1 } : { blink: 0, shock: 0.45, brow: -0.5, look: [-0.8, -0.1], mouth: "line" } }] } },
});

// ================================================================ HIS SHADOW + HIS HANDS (screen-space overlays on the 3D sets)
// the Axeman's silhouette (metres; a across, b up from the feet): long coat, the hat, the axe hanging from his right hand
const SIL = [[-0.2, 0], [-0.34, 0.5], [-0.31, 1.0], [-0.3, 1.38], [-0.26, 1.52], [-0.1, 1.57], [-0.11, 1.65], [-0.27, 1.69], [-0.26, 1.73], [-0.12, 1.75], [-0.1, 1.9], [0.1, 1.91], [0.12, 1.75], [0.27, 1.72], [0.27, 1.69], [0.11, 1.65], [0.1, 1.57], [0.26, 1.52], [0.32, 1.38], [0.37, 0.95], [0.41, 0.86], [0.42, 0.5], [0.54, 0.44], [0.55, 0.3], [0.43, 0.27], [0.4, 0.12], [0.36, 0.12], [0.36, 0.86], [0.33, 0.9], [0.3, 0.5], [0.2, 0]];
// shadowSil(K, map, op): map(a, b) -> a 3D point; a soft penumbra + a core, multiplied (falls over everything under it)
function shadowSil(K, map, op = 0.6, sub = 3) { const P = []; for (let i = 0; i < SIL.length; i++) { const A = SIL[i], B = SIL[(i + 1) % SIL.length]; for (let k = 0; k < sub; k++) { const q = proj(K, map(lerp(A[0], B[0], k / sub), lerp(A[1], B[1], k / sub))); if (q) P.push(q); } }
  if (P.length < 8) return ""; return `<g style="mix-blend-mode:multiply"><path d="${pth(P)}Z" fill="#2a2a5a" opacity="${n(op * 0.35)}" stroke="#2a2a5a" stroke-width="22" stroke-linejoin="round" stroke-opacity="${n(op * 0.25)}"/><path d="${pth(P)}Z" fill="#1a1840" opacity="${n(op)}"/></g>`; }
// a 3D arm in screen space: from root (3D) to the hand (3D), the forearm dia (m), a gloved simple hand; clipped to clipP polys
function arm3(K, root, hand, dia, ao = {}) { const a = proj(K, root), b = proj(K, hand); if (!a || !b) return ""; const px = dia * pxAt(K, hand), k = px / 236;
  return arm({ x: a[0], y: a[1] }, { x: b[0], y: b[1] }, { sleeve: "#3e3a4e", handCol: "#4a3a3a", skin: "#4a3a3a", scale: k, frame: true, inkW: 3.2 * clamp(k * 4, 0.6, 2.2), seed: 86000, ...ao }); }
// S02: the sleeve + glove through the cut panel, up to the bolt; reach {k 0..1 (in from the hole), bolt 0..1, fum (a fumble)}
function reachThrough(K, X0, Z, r, t) {
  const [px0, px1, py0, py1] = panelRect(X0), FZ = Z - 0.046, H = [(px0 + px1) / 2, py0 + (py1 - py0) * 0.62, FZ], kn = boltKnob(X0, Z, r.bolt || 0);
  const Cx = [px1 - 0.07, py1 - 0.1, FZ], hand = lerp3(vadd(Cx, [0.06, 0.03, -0.06]), vadd(kn, [0.0, -0.035 + (r.fum || 0), -0.035]), r.k), dv = vsub(Cx, hand), root = vadd(vadd(Cx, dv, 0.9), [0, -0.05, 0.35]);
  const hole = P3(K, [[px0, py0, FZ], [px1, py0, FZ], [px1, py1, FZ], [px0, py1, FZ]]), Xd = proj(K, Cx); if (!hole || !Xd) return "";
  const hp = proj(K, hand), d = [hp[0] - Xd[0], hp[1] - Xd[1]], L = Math.hypot(...d) || 1, nx = -d[1] / L * 3000, ny = d[0] / L * 3000, front = [[Xd[0] - nx, Xd[1] - ny], [Xd[0] + nx, Xd[1] + ny], [Xd[0] + nx + d[0] / L * 3000, Xd[1] + ny + d[1] / L * 3000], [Xd[0] - nx + d[0] / L * 3000, Xd[1] - ny + d[1] / L * 3000]];
  const A = arm3(K, root, hand, 0.095, { pose: r.k > 0.9 ? "grip" : "open", side: 1 }), id = uid("rh");
  // the sleeve's shadow on the door's inside face, under the arm
  const sh = arm3(K, vadd(root, [0.02, -0.03, 0]), vadd(hand, [0.03, -0.05, 0.03]), 0.1, { pose: "open" });
  return `<clipPath id="${id}"><path d="${pth(hole)}Z"/><path d="${pth(front)}Z"/></clipPath><g clip-path="url(#${id})"><g opacity="0.35" style="mix-blend-mode:multiply" filter="url(#none)">${sh.replace(/fill="#[0-9a-f]{6}"/gi, 'fill="#1a1840"')}</g>${A}</g>`;
}
// S03: his shadow falls over the hook; a gloved hand takes the haft and lifts the axe off; then the hook swings empty
function liftAxe(K, Z, L, t, shine) {
  let s = ""; const hk = [KIT.hook[0], KIT.hook[1], Z - 0.02], sx = lerp(-1.4, 0.05, L.shadow);
  s += shadowSil(K, (a, b) => [hk[0] + sx + a * 1.15, 0.05 + b * 1.15, Z - 0.006], 0.55);
  if (L.shadow > 0.6 && !L.gone) { const up = L.up, O = [hk[0] - 0.02 * up, hk[1] + 0.2 * up, Z - 0.035 - 0.06 * up], d = R.decal(K, O, [1, 0, 0], [0, -1, 0], 0.00095, () => g(axe({ shine }), { r: -12 * up }));
    if (d) s += d.svg; const G = vadd(O, [0.03 + 0.06 * up, -0.3, -0.01]), root = vadd(G, [-1.1, 0.18, -0.4]);
    s += arm3(K, root, vadd(G, [-0.006, 0, -0.03]), 0.1, { pose: "hold", bar: { d: 0.036 * pxAt(K, G), fill: "#b8844a" }, side: 1 }); }
  return s; }

// ================================================================ THE KITCHEN SHOTS AFTER THE HOOK (the jazz family's kitchen)
Object.assign(CAMS, {
  // S09: the father on a chair facing the back door, the shotgun across his knees; eyelids sinking, the lamp flickers;
  // a creak (u ~0.72) and his head snaps up
  S09: { set: "kitchen", from: C_([1.75, 1.18, 1.15], [0.2, 0.92, 3.3], 980), to: C_([1.6, 1.15, 1.45], [0.25, 0.92, 3.3], 1100), o: { dress: "jazz", lamp: 0.42, flick: 1.6, amt: 0.42, noChairs: true, chairs: [[0.75, 2.62, 0]], people: (u, t) => { const F = geo("father", { pose: "chair" }), snap = u > 0.72, s0 = ease(ramp(u, 0, 0.7)), sn = ease(ramp(u, 0.72, 0.78));
    return [{ who: "father", pose: "chair", pos: [0.75, 0, 2.42], tilt: lerp(lerp(2, 12, s0), -3, sn), headY: lerp(lerp(0, 16, s0), -4, sn), e: snap ? { lid: 0, shock: 0.6, brow: -0.6, look: [-0.9, -0.1], turn: -0.35, mouth: "line" } : { lid: lerp(0.15, 0.85, s0), look: [-0.4, 0.3], blink: 0, turn: -0.2 },
      held: g(shotgun(), { x: 10, y: F.waist + 52, sx: 0.58, r: -6 + (snap ? -6 * sn : 0) }), arms: [{ to: [-88, F.waist + 26 + (snap ? -6 : 0)], elbow: [-128, F.shY + 140], pose: "hold", bar: { d: 20, fill: "#7a4a26" } }, { to: [96, F.waist + 18 + (snap ? -10 : 0)], elbow: [138, F.shY + 140], pose: "hold", bar: { d: 12, fill: "#2e3240" } }] }]; } } },
  // S14: the mother at the far side of the table reads the paper, then slowly lifts her eyes to the back door (screen right)
  S14: { set: "kitchen", from: C_([-0.2, 1.28, 1.35], [-0.8, 1.02, 3.8], 980), to: C_([-0.26, 1.26, 1.7], [-0.82, 1.04, 3.8], 1060), o: { dress: "jazz", lamp: 0.6, amt: 0.4, noChairs: true, chairs: [[-1.42, 3.74, 0]], people: (u, t) => { const M = geo("mother", { pose: "chair" }), up = ease(ramp(u, 0.35, 0.8)), py = M.shY + 150 + 40 * up;
    return [{ who: "mother", pose: "chair", wear: "robe", pos: [-1.42, 0, 3.72], tilt: lerp(6, -2, up), headY: lerp(8, 0, up), e: { look: [lerp(0, 0.85, up), lerp(0.7, -0.1, up)], lid: lerp(0.45, 0.05, up), blink: up > 0.95 ? undefined : 0, brow: -0.4 * up, mouth: "line", turn: 0.25 * up },
      held: g(newspaper({ w: 330, h: 300 }), { x: 0, y: py, sx: 1, r: -2 }), arms: [{ to: [-150, py + 40], elbow: [-170, M.shY + 150], pose: "grip" }, { to: [150, py + 40], elbow: [170, M.shY + 150], pose: "grip" }] }]; } } },
});

// ================================================================ THE GROCERY (the morning after): counter, scale, THE CASH BOX, the policeman's lamp
export const SHOP = { x0: -2.2, x1: 2.2, z0: 0, z1: 4.2, Y: 3.3 };
SETS.shop = shop3;
function shop3(K, t, o = {}) {
  enter(); const Rm = SHOP, mode = "grey", lx = o.lampX ?? 0.2, lp = [lx, 1.35, 1.75];
  const Ls = [Lt(mode, [Rm.x0 + 0.2, 1.8, 1.6], { R: 2.6, k: 0.55, hot: "#e8ecf4", gr: 500 }), Lt(mode, [lx, 1.05, 2.45], { R: 0.75, k: 1.15, hot: "#ffd890", gr: 300 })];
  let s = `<rect width="1080" height="1920" fill="#4a5670"/>`;
  s += shell(K, Ls, Rm, [{ col: "#d8ccb0", cover: "plain", wain: { h: 0.9, col: "#8a6a48", cover: "pine", rail: "#5a3a24" } }, { col: "#d8ccb0", cover: "plain" }, { col: "#d8ccb0", cover: "plain", holes: [[0.7, 2.7, 0.7, 2.7]] }, { col: "#d8ccb0", cover: "plain" }], { floor: "boards", ceil: "#cfc6b0", floorCol: "#8a6a48" });
  s += R.plaster3(K, [Rm.x0, 1.6, Rm.z1 - 0.003], [1, 0, 0], [0, 1, 0], 4.4, 1.4, 86100, { col: "#d8ccb0", cracks: 2, stains: 2, specks: 40 });
  s += winView(K, Ls, FrW(wallsOf(Rm)[2]), 0.7, 2.7, 0.7, 2.7, () => `<rect x="-500" y="-500" width="2200" height="3000" fill="#c8d0dc"/>`, { sky: "#c8d0dc" });
  const S = bin(K), ct = [-1.7, 1.3, 2.2, 2.75], cy = 0.95;
  // shelves on the back wall: tins, jars, olive-oil cans, boxes of pasta
  for (const [y, k] of [[1.25, 0], [1.7, 1], [2.15, 2], [2.6, 3]]) { S.add([0, y, Rm.z1 - 0.2], bx(K, Ls, [Rm.x0 + 0.2, y - 0.03, Rm.z1 - 0.32], [Rm.x1 - 0.2, y, Rm.z1 - 0.02], "#7a5232", 86110 + k));
    for (let i = 0; i < 5; i++) cardAt(S, K, Ls, [Rm.x0 + 0.6 + i * 0.78, y, Rm.z1 - 0.17], 0.0012, () => jars({ seed: 86120 + k * 10 + i }), 0.1, { lo: 0.6 }); }
  // the counter: a dark front, a marble top; on it the scale, the grinder, candy jars, the cheese wheel, THE CASH BOX
  S.add([(ct[0] + ct[1]) / 2, cy / 2, ct[3]], bx(K, Ls, [ct[0], 0, ct[2]], [ct[1], cy, ct[3]], "#6a4024", 86130, { grain: true }) + bx(K, Ls, [ct[0] - 0.05, cy, ct[2] - 0.06], [ct[1] + 0.05, cy + 0.04, ct[3] + 0.02], "#e8e2d4", 86131));
  decalAt(S, K, Ls, [ct[0] + 0.1, cy - 0.1, ct[2] - 0.003], [1, 0, 0], [0, -1, 0], 0.001, () => [0, 1, 2, 3, 4].map((i) => poly(pp(i * 580 + 20, 40, i * 580 + 540, 40, i * 580 + 540, 760, i * 580 + 20, 760), "#7a4a2a", { seed: 86140 + i, w: 2.2 })).join(""), -0.05, { lo: 0.6 });
  cardAt(S, K, Ls, [-1.15, cy + 0.04, 2.45], 0.0011, () => brassScale({ t }), 0, { lo: 0.7 });
  cardAt(S, K, Ls, [-0.55, cy + 0.04, 2.5], 0.001, () => grinder({ t }), 0, { lo: 0.7 });
  cardAt(S, K, Ls, [0.15, cy + 0.04, 2.42], 0.00105, () => cashBox({ t, glow: o.glow ?? 1 }), -0.1, { lit: 1 });
  for (const [x, c] of [[0.75, "#e84a6a"], [0.98, "#6ac0a0"], [1.2, "#f2d070"]]) cardAt(S, K, Ls, [x, cy + 0.04, 2.55], 0.0011, () => candyJar({ col: c, seed: 86150 + x * 10 }), 0.05, { lo: 0.7 });
  cardAt(S, K, Ls, [-1.45, cy + 0.04, 2.6], 0.0011, () => shape(ell(0, -60, 130, 60, 16), "#e8b840", { seed: 86160, w: 3 }) + shape(pp(-130, -60, 130, -60, 130, 0, -130, 0), "#d8a830", { seed: 86161, w: 3 }) + shape(ell(0, -60, 130, 60, 16), "#f2d070", { seed: 86162, w: 2.4 }) + shape(pp(0, -60, 130, -60, 90, -100), "#fff0c0", { seed: 86163, w: 2 }), 0.05, { lo: 0.7 });
  // the rod over the counter: salami, a cheese, garlic
  S.add([0, 2.5, 2.4], R.ink3(K, [[ct[0], 2.5, 2.45], [ct[1], 2.5, 2.45]], { w: 6, col: "#6a4a2a" }));
  for (let i = 0; i < 6; i++) cardAt(S, K, Ls, [ct[0] + 0.3 + i * 0.5, 2.5, 2.45], 0.0011, () => (i % 3 === 1 ? cheese({ sway: Math.sin(t * 0.7 + i) * 2 }) : salami({ sway: Math.sin(t * 0.8 + i) * 3, seed: 81900 + i })), 0, { lo: 0.6 });
  // barrels + sacks in front
  for (const [x, z, c] of [[1.7, 1.3, "#9a6a3a"], [1.55, 0.6, "#8a5a32"]]) cardAt(S, K, Ls, [x, 0, z], 0.0011, () => shape(pp(-200, 0, -230, -260, -200, -520, 200, -520, 230, -260, 200, 0), c, { seed: 86170 + x * 10, w: 3 }) + [-100, -420].map((y) => ink(pp(-226, y, 226, y), { w: 10, col: "#3a3a44" })).join("") + shape(ell(0, -520, 200, 40, 14), "#3a6a3a", { seed: 86172, w: 2.4 }) + dots(-160, -540, 320, 30, 16, { seed: 86173, col: "#6a9a4a", r0: 8 }), 0, { lo: 0.65 });
  // the policeman's bullseye lamp: a warm pool sliding over the counter, the beam from the doorway (off frame left)
  const pool = P3(K, circ3([lx, cy + 0.045, 2.45], [1, 0, 0], [0, 0, 1], 0.32, 24, 0.22)); s += S.out();
  if (pool) s += `<path d="${pth(pool)}Z" fill="#ffd890" opacity="0.4" style="mix-blend-mode:screen"/>` + halo3(K, [lx, cy + 0.1, 2.45], 0.3, "#ffd890", 0.7, 86180);
  const src = proj(K, [lx - 1.6, 1.55, 1.2]); if (pool && src) s += `<path d="M${n(src[0])},${n(src[1])}L${n(pool[0][0])},${n(pool[0][1])}L${n(pool[12][0])},${n(pool[12][1])}Z" fill="#ffe0a0" opacity="0.12" style="mix-blend-mode:screen"/>`;
  s += grade(K, Ls, mode, o.amt ?? 0.25, [[[lx, cy, 2.45], 0.4]]);
  s += motes(K, t, [lx, 1.4, 2.2], [0.6, 0.5, 0.4], 26, 86190, "#ffe8c0");
  return leave(s);
}
Object.assign(CAMS, {
  S08: { set: "shop", from: C_([0.5, 1.38, 1.72], [0.12, 1.04, 2.42], 1250), to: C_([0.3, 1.36, 1.8], [0.12, 1.04, 2.42], 1350), o: { lampX: (u) => lerp(1.0, -0.7, ease(u)), glow: (u) => 0.5 + 0.8 * Math.exp(-Math.pow((u - 0.5) * 4, 2)) } },
});

// ================================================================ THE NEWSPAPER OFFICE: the editor under the green lamp
export const OFF = { x0: -2.0, x1: 2.0, z0: 0, z1: 3.8, Y: 3.0 };
SETS.office = office3;
function office3(K, t, o = {}) {
  enter(); const Rm = OFF, mode = "office", lampP = [-0.5, 1.2, 2.55], fk = 0.96 + 0.04 * Math.sin(t * 9);
  const Ls = [Lt(mode, lampP, { R: 1.4, k: 1.2 * fk, hot: "#fff0b0", gr: 420 }), Lt(mode, [1.6, 2.6, 1.2], { R: 2.6, k: 0.3, hot: "#9ab0c0", glow: 0 })];
  let s = `<rect width="1080" height="1920" fill="#22343a"/>`;
  const W4 = wallsOf(Rm), Fb = FrW(W4[0]), win = [2.4, 3.5, 0.9, 2.7];
  s += shell(K, Ls, Rm, [{ col: "#a8b098", cover: "plain", wain: { h: 1.0, col: "#5a3a24", cover: "panel", rail: "#3a2414" }, holes: [win] }, { col: "#a8b098", cover: "plain" }, { col: "#a8b098", cover: "plain", wain: { h: 1.0, col: "#5a3a24", cover: "panel", rail: "#3a2414" } }, { col: "#a8b098", cover: "plain" }], { floor: "boards", ceil: "#8a9080", floorCol: "#6a4a30" });
  // the dark window behind him: the night city, a few lit windows, a wet roof line
  s += winView(K, Ls, Fb, ...win, () => { let v = `<rect x="-600" y="-600" width="2400" height="3200" fill="#14202c"/>`; for (let i = 0; i < 26; i++) { const x = -200 + 1500 * h2(86200, i), y = 300 + 1400 * h2(86200, i, 2); v += `<rect x="${n(x)}" y="${n(y)}" width="18" height="26" fill="${i % 3 ? "#e8d890" : "#ffb860"}" opacity="${n(0.4 + 0.5 * h2(86200, i, 3))}"/>`; } return v; }, { sky: "#14202c" });
  const S = bin(K), dz = [2.2, 3.0], dy = 0.76;
  // shelves of bound volumes on the left wall, a pigeonhole cabinet
  for (const y of [1.3, 1.75, 2.2]) { S.add([Rm.x0 + 0.15, y, 1.6], bx(K, Ls, [Rm.x0, y - 0.03, 0.6], [Rm.x0 + 0.3, y, 2.8], "#5a3a24", 86210 + y * 10)); for (let i = 0; i < 14; i++) { const z = 0.65 + i * 0.15, h = 0.3 + 0.08 * h2(86220, i, y * 10); S.add([Rm.x0 + 0.15, y + h / 2, z], bx(K, Ls, [Rm.x0 + 0.03, y, z], [Rm.x0 + 0.27, y + h, z + 0.12], ["#6a2a2a", "#2a3a5a", "#4a5a2a", "#7a5a2a"][i % 4], 86230 + i + y * 10, { w: 1.6 })); } }
  // the desk: drawers, a blotter, the green lamp, the typewriter, the ashtray + its smoke, the spike, papers
  S.add([0, dy / 2, (dz[0] + dz[1]) / 2], bx(K, Ls, [-0.95, 0, dz[0]], [0.95, dy, dz[1]], "#5a3420", 86240, { grain: true }) + fq(K, Ls, [[-0.5, dy + 0.002, dz[0] + 0.1], [0.5, dy + 0.002, dz[0] + 0.1], [0.5, dy + 0.002, dz[1] - 0.15], [-0.5, dy + 0.002, dz[1] - 0.15]], [0, 1, 0], "#3a5a48", 86241, { w: 1.4 }));
  decalAt(S, K, Ls, [-0.9, dy - 0.05, dz[0] - 0.003], [1, 0, 0], [0, -1, 0], 0.001, () => [0, 1, 2].map((i) => poly(pp(20 + i * 600, 30, 560 + i * 600, 30, 560 + i * 600, 640, 20 + i * 600, 640), "#6a4028", { seed: 86245 + i, w: 2 }) + shape(ell(290 + i * 600, 200, 40, 14, 8), SC.brass, { seed: 86248 + i, w: 1.6 })).join(""), -0.05, { lo: 0.6 });
  cardAt(S, K, Ls, [lampP[0], dy, lampP[2]], 0.0011, () => deskLamp({ t }), 0, { lit: 1 });
  S.add(lampP, halo3(K, vadd(lampP, [0, -0.08, 0]), 0.3, "#e8f0a0", 0.8 * fk, 86250), -0.5);
  cardAt(S, K, Ls, [0.5, dy, 2.62], 0.00095, () => typewriter(), 0, { lo: 0.7 });
  cardAt(S, K, Ls, [0.22, dy, 2.3], 0.0008, () => ashtray({ t, bend: o.bend ?? 0 }), -0.1, { lo: 0.8 });
  cardAt(S, K, Ls, [0.82, dy, 2.32], 0.0009, () => spike(), 0, { lo: 0.7 });
  cardAt(S, K, Ls, [-0.8, dy, 2.4], 0.0009, () => [0, 1, 2, 3].map((i) => poly(pp(-120 + i * 4, -i * 12, 120 + i * 4, -i * 12, 116 + i * 4, -i * 12 - 14, -124 + i * 4, -i * 12 - 14), "#f2ecd8", { seed: 86260 + i, w: 1.6 })).join(""), 0, { lo: 0.7 });
  // the editor in his chair behind the desk
  S.add([0, 0.5, 3.35], chair3(K, Ls, 0, 3.4, 86270, 0), 0.3);
  castIn(K, S, Ls, o.people || []);
  s += S.out();
  s += grade(K, Ls, mode, o.amt ?? 0.42, [[lampP, 0.45], [[0, 1.3, 3.2], 0.3]]);
  return leave(s);
}
const edPeople = (kind) => (u, t) => { const E = geo("editor", { pose: "chair" }), slit = ease(ramp(u, 0.25, 0.8)), y0 = E.shY + 190;
  if (kind === "slit") return [{ who: "editor", pose: "chair", pos: [0, 0, 3.22], tilt: 4, headY: 6, e: { look: [0.1, 0.8], lid: 0.35, mouth: "line" }, held: g(envelope({ open: slit }), { x: -20, y: y0, sx: 0.7, r: -8 }),
    arms: [{ to: [-120, y0 + 40], elbow: [-170, E.shY + 160], pose: "hold", bar: { d: 10, fill: "#f2ecd8" } }, { to: [lerp(-40, 120, slit), y0 - 54 + 4 * Math.sin(t * 9) * (slit > 0 && slit < 1 ? 1 : 0)], elbow: [170, E.shY + 170], pose: "hold", bar: { d: 7, fill: "#c8ccd8" } }] }];
  const dr = ease(ramp(u, 0.15, 0.85));
  return [{ who: "editor", pose: "chair", pos: [0, 0, 3.22], tilt: lerp(3, -2, dr), headY: lerp(4, -6, dr), e: { look: [lerp(0.1, 0.0, dr), lerp(0.75, 0.4, dr)], lid: lerp(0.3, 0, dr), shock: 0.6 * dr, brow: -0.7 * dr, mouth: dr > 0.5 ? "o" : "line", pale: dr },
    held: g(poly(pp(-150, -200, 150, -200, 150, 200, -150, 200), "#f6f0dc", { seed: 86280, w: 2.2 }) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ink(pp(-110, -150 + i * 42, -30, -146 + i * 42 + 4 * Math.sin(i), 100, -152 + i * 42), { w: 3, col: "#4a3a5a", op: 0.55 })).join(""), { x: 0, y: y0 - 20 + 6 * Math.sin(t * 6) * dr, sx: 0.6, r: 3 * Math.sin(t * 5) * dr }),
    arms: [{ to: [-96, y0 + 30], elbow: [-170, E.shY + 170], pose: "grip" }, { to: [96, y0 + 30], elbow: [170, E.shY + 170], pose: "grip" }] }]; };
Object.assign(CAMS, {
  S10: { set: "office", from: C_([0.42, 1.38, 1.0], [0.0, 1.05, 3.2], 1100), to: C_([0.36, 1.36, 1.35], [0.0, 1.06, 3.2], 1220), o: { people: edPeople("slit") } },
  S12: { set: "office", from: C_([0.18, 1.32, 1.75], [0.0, 1.22, 3.25], 1450), to: C_([0.12, 1.3, 2.05], [0.0, 1.24, 3.25], 1650), o: { bend: (u) => ease(ramp(u, 0.3, 0.9)), people: edPeople("read") } },
});

// ================================================================ S11: the letter (2D insert; the ONE readable line: the dateline)
CLOSE.letter = (t, o) => { const u = o.u || 0, k = 1 + 0.12 * u; let s = `<rect width="1080" height="1920" fill="#4a2e1c"/>` + grain(0, 0, 1080, 1920, { seed: 86300, dens: 0.8 });
  let p = poly(pp(140, 300, 960, 280, 980, 1600, 120, 1620), "#f4ecd2", { seed: 86301, w: 3.4 }) + dots(160, 320, 780, 1260, 40, { seed: 86302, col: "#d8c8a0", r0: 6, op: 0.4 });
  p += fine(pp(130, 760, 970, 740), { w: 2, op: 0.25 }) + fine(pp(126, 1200, 976, 1180), { w: 2, op: 0.25 });   // the folds
  p += script("Hell, March 13, 1919", 300, 470, 38, 86310, { col: "#2a1a2a" });
  for (let i = 0; i < 16; i++) { const y = 600 + i * 58, x1 = i === 15 ? 560 : 860 - 60 * h2(86320, i); let d = `M200,${y}`; for (let x = 200; x < x1; x += 24) d += `Q${x + 6},${n(y - 10 - 6 * h2(86321, i, x))} ${x + 12},${y}T${x + 24},${n(y + 2 * Math.sin(x))}`; p += `<path d="${d}" fill="none" stroke="#2a1a2a" stroke-width="3.2" opacity="0.72" stroke-linecap="round"/>`; }
  p += `<path d="M700,1560 q40,-60 90,-20 q40,40 100,-30" fill="none" stroke="#2a1a2a" stroke-width="4" opacity="0.75"/>`;
  s += g(p, { x: 540 * (1 - k), y: 960 * (1 - k), sx: k });
  s += g(poly(pp(-260, -12, 260, -14, 300, 0, 260, 14, -260, 12), "#c8ccd8", { seed: 86330, w: 2.4 }) + poly(pp(-420, -18, -250, -18, -250, 18, -420, 18), "#5a3a24", { seed: 86331, w: 2.4 }) + ink(pp(-240, -6, 260, -8), { w: 3, col: "#ffffff", op: 0.7 }), { x: 640, y: 1760, r: -14 });
  s += `<radialGradient id="axlv"><stop offset="0.45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0a1418" stop-opacity="0.7"/></radialGradient><rect width="1080" height="1920" fill="url(#axlv)"/>`;
  s += `<ellipse cx="${n(420 + 30 * Math.sin(t * 0.7))}" cy="560" rx="600" ry="700" fill="#fff0b0" opacity="0.12" style="mix-blend-mode:screen"/>`;
  return s; };
CAMS.S11 = { set: "letter", o: {} };

// ================================================================ THE PARLOR + THE HALL TO THE BACK DOOR (the jazz night; dress "oct" = the
// October house: the hall only, another wallpaper, the far door open)
export const PAR = { x0: -2.6, x1: 2.0, z0: 0, z1: 4.2, Y: 3.0, dw: [0.7, 1.6] }, HALL = { x0: 0.55, x1: 1.75, z0: 4.2, z1: 9.5, Y: 2.9, X0: 0.7 };
SETS.parlor = parlor3;
function hall3(K, Ls, t, o, S) {
  const Rm = HALL, oct = o.dress === "oct", X0 = Rm.X0, Z = Rm.z1, W4 = wallsOf(Rm), Fb = FrW(W4[0]), tr = [X0 - Rm.x0, X0 + DW - Rm.x0, DH + 0.12, DH + 0.5];
  const paper = oct ? { col: "#8a9a88", cover: "paper", flower: "#5a6a5a", leaf: "#4a5a4a", sp: 0.24 } : { col: "#9a7a6a", cover: "paper", flower: "#6a4a4a", leaf: "#5a6a5a", sp: 0.24 }, wain = { h: 0.9, col: "#5a3a2a", cover: "panel", rail: "#3a2418" };
  let s = shell(K, Ls, Rm, [{ ...paper, wain, holes: [[X0 - Rm.x0, X0 + DW - Rm.x0, 0, DH], tr] }, { ...paper, wain }, { ...paper, wain }, { ...paper, wain }], { floor: "boards", ceil: "#6a5a5a", floorCol: "#7a5234" });
  s += winView(K, Ls, Fb, ...tr, (K2) => outside(K2, t, X0, Z, { moon: 1 }), { sky: "#2a4a72" });
  const D = backDoor(K, Ls, t, X0, Z, { col: oct ? "#6a7a8a" : "#5a4a3a", open: o.open || 0, bolt: o.open ? 1 : 0, moon: 1 });
  s += D.back + D.door + casing(K, Ls, Fb, X0 - Rm.x0, X0 + DW - Rm.x0, 0, DH, { col: "#c8b898" });
  // the moonlight from the transom: a dusty shaft + a slanted patch on the boards; a runner rug down the hall
  const sh = [[X0 + 0.08, DH + 0.45, Z - 0.05], [X0 + DW - 0.08, DH + 0.45, Z - 0.05], [X0 + DW - 0.02, 0.003, Z - 1.6], [X0 + 0.02, 0.003, Z - 1.6]];
  s += scrP(P3(K, [[X0 + 0.1, 0.004, Z - 1.25], [X0 + DW - 0.1, 0.004, Z - 1.25], [X0 + DW - 0.02, 0.004, Z - 1.7], [X0 + 0.02, 0.004, Z - 1.7]]), SC.moon, 0.42) + scrP(P3(K, sh), "#cfe4ff", 0.08);
  s += fq(K, Ls, [[Rm.x0 + 0.25, 0.005, Rm.z0 + 0.3], [Rm.x1 - 0.25, 0.005, Rm.z0 + 0.3], [Rm.x1 - 0.25, 0.005, Z - 0.4], [Rm.x0 + 0.25, 0.005, Z - 0.4]], [0, 1, 0], oct ? "#5a6a7a" : "#7a2a2a", 86400, { w: 1.6 });
  // a hall table with a lamp (unlit), coats on pegs, a picture
  S.add([Rm.x1 - 0.2, 0.4, 6.4], bx(K, Ls, [Rm.x1 - 0.32, 0, 6.0], [Rm.x1 - 0.02, 0.8, 6.8], "#4a2a1a", 86410));
  cardAt(S, K, Ls, [Rm.x1 - 0.17, 0.8, 6.4], 0.0008, () => keroLamp({ t, low: 0 }), 0, { lo: 0.6 });
  for (let i = 0; i < 3; i++) decalAt(S, K, Ls, [Rm.x0 + 0.012, 1.75, 5.2 + i * 0.32], [0, 0, 1], [0, -1, 0], 0.001, () => shape(pp(-60, 0, 60, 0, 110, 700, -110, 700), ["#3a3a4a", "#5a3a2a", "#4a5a6a"][i], { seed: 86420 + i, w: 2.4 }), 0.1, { lo: 0.6, nr: [1, 0, 0] });
  decalAt(S, K, Ls, [Rm.x1 - 0.012, 1.7, 7.6], [0, 0, -1], [0, -1, 0], 0.001, () => g(photoFrame({ kind: 1 }), { y: 200 }), 0.1, { lo: 0.6, nr: [-1, 0, 0] });
  if (o.axeLean) cardAt(S, K, Ls, [X0 + DW + 0.02, 0.07, Z - 0.1], 0.00095, () => g(axe({ shine: 0.8 }), { r: 168 }), -0.2, { lo: 0.75 });
  return { s, front: D.front };
}
function parlor3(K, t, o = {}) {
  enter(); const Rm = PAR, mode = o.mode || "party", party = mode === "party", oct = o.dress === "oct", [dw0, dw1] = Rm.dw, fk = lampFlick(t, 5), lampP = [-0.3, 2.45, 2.0];
  const Ls = [Lt(mode, lampP, { R: 3.2, k: party ? 1.05 * fk : 0.35, hot: "#ffd27a", gr: 520 }), Lt(mode, [-2.2, 1.5, 2.4], { R: 1.2, k: party ? 0.6 : 0.2, hot: "#ffb860" }), Lt("moon", [1.15, 2.4, HALL.z1 - 0.3], { R: 1.8, k: 0.8, hot: SC.moon, glow: 0 })];
  let s = `<rect width="1080" height="1920" fill="#2a2030"/>`;
  const S = bin(K), H = hall3(K, Ls, t, o, S);
  s += H.s;
  if (!oct) {
    const paper = { col: "#e0c890", cover: "paper", flower: "#b06a4a", leaf: "#6a8a5a", sp: 0.25 }, wain = { h: 0.85, col: "#8a5a3a", cover: "panel", rail: "#5a3420" };
    s += shell(K, Ls, Rm, [{ ...paper, wain, holes: [[dw0 - Rm.x0, dw1 - Rm.x0, 0, 2.2]] }, { ...paper, wain }, { ...paper, wain }, { ...paper, wain, holes: [[1.0, 2.2, 0.8, 2.4]] }], { floor: "boards", ceil: "#e8d8b8", floorCol: "#8a5a36" });
    s += casing(K, Ls, FrW(wallsOf(Rm)[0]), dw0 - Rm.x0, dw1 - Rm.x0, 0, 2.2, { col: "#e8d8b8" });
    s += winView(K, Ls, FrW(wallsOf(Rm)[3]), 1.0, 2.2, 0.8, 2.4, (K2) => outside(K2, t, 3, -2, { moon: 1 }), { sky: "#2a4a72", curtain: "#f2ece0", t, open: 0.3 });
    // the rug, the sofa (back wall, left of the doorway), the upright piano (left wall) + photographs, the gramophone (back-left corner)
    S.add([-0.4, 0, 2.2], fq(K, Ls, [[-1.7, 0.006, 1.0], [0.8, 0.006, 1.0], [0.8, 0.006, 3.4], [-1.7, 0.006, 3.4]], [0, 1, 0], "#8a2a2a", 86500, { w: 2 }) + fq(K, Ls, [[-1.5, 0.008, 1.2], [0.6, 0.008, 1.2], [0.6, 0.008, 3.2], [-1.5, 0.008, 3.2]], [0, 1, 0], "#b8484a", 86501, { w: 1.4 }) + fq(K, Ls, [[-0.8, 0.01, 1.9], [-0.1, 0.01, 1.9], [-0.1, 0.01, 2.5], [-0.8, 0.01, 2.5]], [0, 1, 0], "#e8c070", 86502, { w: 1.2 }), 2);
    S.add([-0.65, 0.4, 3.85], bx(K, Ls, [-1.6, 0.1, 3.5], [0.3, 0.45, 4.15], "#5a6a4a", 86510) + bx(K, Ls, [-1.6, 0.45, 3.95], [0.3, 1.0, 4.18], "#4e5e40", 86511) + bx(K, Ls, [-1.75, 0.1, 3.5], [-1.6, 0.7, 4.18], "#4e5e40", 86512) + bx(K, Ls, [0.3, 0.1, 3.5], [0.45, 0.7, 4.18], "#4e5e40", 86513) + bx(K, Ls, [-1.55, 0.45, 3.55], [-0.66, 0.55, 4.0], "#6a7a5a", 86514) + bx(K, Ls, [-0.64, 0.45, 3.55], [0.25, 0.55, 4.0], "#6a7a5a", 86515));
    S.add([-2.3, 0.6, 2.35], bx(K, Ls, [Rm.x0, 0, 1.6], [-2.0, 1.32, 3.1], "#3a2018", 86520, { grain: true }) + bx(K, Ls, [-2.0, 0.68, 1.68], [-1.76, 0.76, 3.02], "#3a2018", 86521) + fq(K, Ls, [[-1.98, 0.762, 1.72], [-1.8, 0.762, 1.72], [-1.8, 0.762, 2.98], [-1.98, 0.762, 2.98]], [0, 1, 0], "#f6f0e0", 86522, { w: 1.4 }) + segs3(K, Array.from({ length: 22 }, (_, i) => [[-1.97, 0.766, 1.76 + i * 0.056], [-1.88, 0.766, 1.76 + i * 0.056]]).filter((_, i) => i % 7 !== 2 && i % 7 !== 6), "#1a1414", 0.016, 1));
    decalAt(S, K, Ls, [-1.998, 1.25, 1.75], [0, 0, 1], [0, -1, 0], 0.001, () => poly(pp(0, 0, 1250, 0, 1250, 420, 0, 420), "#4a2a1c", { seed: 86523, w: 2 }) + poly(pp(420, 60, 820, 60, 820, 300, 420, 300), "#f2ecd8", { seed: 86524, w: 1.6 }) + [0, 1, 2, 3, 4].map((i) => fine(pp(440, 90 + i * 40, 800, 90 + i * 40), { w: 1.4, op: 0.5 })).join(""), -0.1, { lo: 0.7, nr: [1, 0, 0] });
    for (const [z, k] of [[1.85, 0], [2.35, 1], [2.8, 0]]) cardAt(S, K, Ls, [-2.3, 1.32, z], 0.0009, () => photoFrame({ kind: k }), 0, { lo: 0.7 });
    S.add([-2.25, 0.35, 3.8], bx(K, Ls, [-2.55, 0, 3.55], [-1.95, 0.7, 4.15], "#5a3420", 86530));
    cardAt(S, K, Ls, [-2.25, 0.7, 3.85], 0.00085, () => gramophone({ t, play: o.play ?? 1 }), -0.1, { lo: 0.75 });
    // the wall clock left of the doorway (12:14 -> 12:15), its pendulum swinging
    cardAt(S, K, Ls, [0.25, 2.55, Rm.z1 - 0.06], 0.0011, () => wallClock({ t, hm: o.hm || [12, 14] }), 0.1, { lo: 0.75 });
    // the ceiling lamp: a glass bowl on chains, warm (party) or out (the last shot)
    S.add(lampP, R.ink3(K, [[lampP[0], Rm.Y, lampP[2]], vadd(lampP, [0, 0.12, 0])], { w: 3, col: "#6a5a4a" }) + (P3(K, circ3(lampP, [1, 0, 0], [0, 0, 1], 0.22, 18)) ? `<path d="${pth(P3(K, circ3(lampP, [1, 0, 0], [0, 0, 1], 0.22, 18)))}Z" fill="${party ? "#ffe8b0" : "#c8b8a0"}" stroke="${PAL.ink}" stroke-width="3"/>` : ""), -0.2);
    if (party) S.add(lampP, halo3(K, lampP, 0.5, "#ffd27a", 0.9 * fk, 86540), -0.5);
    else { cardAt(S, K, Ls, [0.55, 0.0, 3.4], 0.0009, () => keroLamp({ t, low: 1 }), -0.1, { lit: 1 }); }
  }
  castIn(K, S, Ls, o.people || []);
  s += S.out() + H.front;
  if (o.mothX != null) { const q = proj(K, [lerp(HALL.X0 - 0.1, HALL.X0 + DW + 0.1, o.mothX), 1.4 + 0.15 * Math.sin(o.mothX * 9), HALL.z1 - 1.0]); if (q) s += g(moth(t, 1), { x: q[0], y: q[1], sx: 0.9 * pxAt(K, [1.15, 1.4, HALL.z1 - 1]) / 800 }); }
  s += grade(K, Ls, mode, o.amt ?? (party ? 0.16 : 0.5), party ? [[lampP, 0.5]] : [[[1.15, 1.0, HALL.z1 - 1.4], 0.3]]);
  s += motes(K, t, [1.15, 1.2, HALL.z1 - 1.3], [0.4, 0.9, 0.4], 22, 86550, "#dfeeff");
  return leave(s);
}
const band = (u, t, loud = 0) => { const F = geo("father"), bp = 0.5 + 0.5 * Math.sin(t * 7.5), my = F.hc + 40;
  return [
    { who: "father", pos: [0.55, 0, 2.05], tilt: -4 + 3 * Math.sin(t * 3.7), headX: 6 * Math.sin(t * 3.7), e: { turn: -0.35, lid: 0.5 + 0.2 * loud, brow: 0.3, mouth: "line" }, front: g(cornet({ flare: 0.4 + 0.6 * bp }), { x: 26, y: my, sx: 0.62, r: -12 - 6 * loud }),
      arms: [{ to: [40, my + 60], elbow: [-120, F.shY + 170], pose: "hold", bar: { d: 12, fill: SC.brass } }, { to: [110, my + 20], elbow: [150, F.shY + 170], pose: "hold", bar: { d: 12, fill: SC.brass } }] },
    { who: "neighbor", pose: "chair", back: true, pos: [-1.55, 0, 2.3], tilt: 4 * Math.sin(t * 3.7), chairDraw: false, arms: ["down", "down"] },
    ...["girl", "boy"].map((w, i) => { const G = geo(w, { pose: "chair", seat: 262 }), cl = 0.5 + 0.5 * Math.sin(t * 9 + i), y = G.shY + 110; return { who: w, pose: "chair", seat: 262, bias: -0.6, chairDraw: false, seatCol: "#6a7a5a", pos: [-1.15 + i * 0.6, 0, 3.7], tilt: 6 * Math.sin(t * 4 + i), e: { mouth: loud > 0.5 ? "o" : "smile", look: [-0.5, 0], blink: undefined }, arms: [{ to: [-20 - 40 * cl, y], elbow: [-90, G.shY + 120], pose: "open" }, { to: [20 + 40 * cl, y], elbow: [90, G.shY + 120], pose: "open", mirror: true }] }; }),
  ]; };
Object.assign(CAMS, {
  S16: { set: "parlor", from: C_([1.05, 1.38, 0.95], [-0.85, 1.1, 3.2], 800), to: C_([0.8, 1.38, 1.15], [-0.9, 1.1, 3.2], 840), o: { people: (u, t) => band(u, t, 0) } },
  // S17: behind the mother in the doorway, her back to the band; the clock at 12:14; the dark hall, the back door in moonlight
  S17: { set: "parlor", from: C_([1.05, 1.55, 2.45], [1.15, 1.2, 9.5], 820), to: C_([1.08, 1.5, 2.85], [1.15, 1.18, 9.5], 880), o: { hm: [12, 14], people: (u, t) => [{ who: "mother", wear: "robe", back: true, pos: [1.15, 0, 4.32], tilt: 2 * Math.sin(t * 0.6) }] } },
  // S18: HELD MOMENT: the back door from the hall; nothing moves; the bolt stays shut; a moth crosses the moonlight
  S18: { set: "parlor", from: C_([1.15, 1.18, 6.95], [1.15, 1.05, 9.5], 900), to: C_([1.15, 1.16, 7.25], [1.15, 1.04, 9.5], 960), o: { mothX: (u) => u, mode: "night", amt: 0.5 } },
  S19a: { set: "parlor", from: C_([1.2, 1.35, 0.6], [-0.6, 1.2, 3.1], 900), to: C_([0.9, 1.35, 0.85], [-0.6, 1.2, 3.1], 960), o: { people: (u, t) => band(u, t, 1) } },
  S19: { split: [0.55, "S19a", "S19b"] },
  // S20 (bedroom, above) / S21: the October hall, the huge figure ducking out of the far door, the axe left leaning by the frame
  S21: { set: "parlor", from: C_([1.15, 1.48, 5.1], [1.15, 1.2, 9.5], 900), to: C_([1.15, 1.45, 5.5], [1.15, 1.2, 9.5], 960), o: { dress: "oct", mode: "moon", open: 1.25, axeLean: true, amt: 0.45, people: (u, t) => [{ who: "axeman", back: true, still: true, pos: [1.12, 0, 9.62 + 0.4 * ease(u)], headY: 30 + 20 * ease(u), tilt: -5, lit: 0.35, lo: 0.25, noShadow: true }] } },
  S22a: { set: "parlor", from: C_([1.32, 0.62, 8.55], [1.62, 0.42, 9.45], 1050), to: C_([1.34, 0.6, 8.7], [1.62, 0.42, 9.45], 1150), o: { dress: "oct", mode: "moon", open: 1.25, axeLean: true, amt: 0.4 } },
  S22: { split: [0.5, "S22a", "S22b"] },
  // S23: LAST SHOT: the gramophone playing, the needle turning, the family asleep on the sofa, the dark hall behind them
  S23: { set: "parlor", from: C_([-0.55, 1.25, 0.75], [0.2, 0.95, 4.2], 860), to: C_([-0.45, 1.22, 1.15], [0.2, 0.95, 4.2], 920), o: { mode: "night", hm: [3, 40], amt: 0.45, people: (u, t) => [
    { who: "mother", wear: "robe", pose: "chair", seat: 262, bias: -0.6, chairDraw: false, seatCol: "#6a7a5a", pos: [-0.25, 0, 3.74], tilt: 28, headX: 34, headY: 26, e: { blink: 1, mouth: "line" }, arms: ["lap", "lap"] },
    { who: "girl", pose: "chair", seat: 262, bias: -0.6, chairDraw: false, seatCol: "#6a7a5a", pos: [-0.75, 0, 3.72], tilt: 30, headX: 30, headY: 30, e: { blink: 1 }, arms: ["lap", "lap"] },
    { who: "boy", pose: "chair", seat: 262, bias: -0.6, chairDraw: false, seatCol: "#6a7a5a", pos: [-1.2, 0, 3.72], tilt: 34, headX: 30, headY: 34, e: { blink: 1, mouth: "o" }, arms: ["lap", "lap"] },
    { who: "father", pose: "chair", seat: 262, bias: -0.6, chairDraw: false, seatCol: "#6a7a5a", pos: [0.15, 0, 3.74], tilt: -22, headX: -24, headY: 30, e: { blink: 1, mouth: "o" }, arms: ["lap", "lap"] }] } },
});

// ================================================================ THE STREET (a corner in the Faubourg): two-storey creole fronts at z = 6 with
// cast-iron galleries on columns, shutters, the corner grocery's awning, the gas lamp at the corner, brick banquette, a puddle, wires.
// mode: "morning" (S13), "dawn" (S19b, S22b). o.lamp 0..1 (the gas lamp burning), o.people
export const ST = { z: 6, gz: 4.75, gy: 3.2, top: 6.3, corner: 3.4, curb: 4.2 };
SETS.street = street3;
const FRONTS = [["#e8c8a0", "#5f8a6e"], ["#c8d4c0", "#7a4a3a"], ["#e8b8a8", "#3f6450"], ["#d8d0e8", "#5a6a8a"], ["#f0e0b0", "#6a8a5a"]];
function openingDecal(i, col, sh, op, w, h, transom) {   // one opening (origin = its frame's top-left), 1 px = 1 mm
  let s = poly(pp(0, 0, w + 120, 0, w + 120, h + 60, 0, h + 60), mix(col, "#ffffff", 0.35), { seed: 86610 + i, w: 2 }) + poly(pp(60, 60, w + 60, 60, w + 60, h + 60, 60, h + 60), "#2a3040", { seed: 86611 + i, w: 2 });
  for (const sd of [0, 1]) { const sx = sd ? 60 + w / 2 + (w / 2) * op * 0.8 : 60, sw = (w / 2) * (1 - op * 0.8); s += poly(pp(sx, 60, sx + sw, 60, sx + sw, h + 60, sx, h + 60), sh, { seed: 86620 + i + sd, w: 2.2 }); for (let k = 1; k < 14; k++) s += `<path d="M${n(sx + 8)},${n(60 + k * h / 14)}L${n(sx + sw - 8)},${n(60 + k * h / 14)}" stroke="${mix(sh, "#000000", 0.35)}" stroke-width="7"/>`; }
  if (transom) s += poly(pp(60, -340, w + 60, -340, w + 60, -10, 60, -10), transom, { seed: 86630 + i, w: 2 });
  return s; }
function bayFace(K, Ls, S, x0, b, col, sh, open) {
  S.add([x0 + 1.2, 3, ST.z + 0.05], fq(K, Ls, [[x0, 0.15, ST.z], [x0 + 2.4, 0.15, ST.z], [x0 + 2.4, ST.top, ST.z], [x0, ST.top, ST.z]], [0, 0, -1], col, 86600 + b, { w: 2.4 }) + fq(K, Ls, [[x0, 0.15, ST.z - 0.01], [x0 + 2.4, 0.15, ST.z - 0.01], [x0 + 2.4, 0.4, ST.z - 0.01], [x0, 0.4, ST.z - 0.01]], [0, 0, -1], mix(col, "#ffffff", 0.3), 86601 + b, { w: 1.6 }) + fq(K, Ls, [[x0 - 0.02, 3.2, ST.z - 0.015], [x0 + 2.42, 3.2, ST.z - 0.015], [x0 + 2.42, 3.3, ST.z - 0.015], [x0 - 0.02, 3.3, ST.z - 0.015]], [0, 0, -1], mix(col, "#ffffff", 0.25), 86602 + b, { w: 1.6 }), 0.6);
  for (const [k, ox, oy, w, h] of [[0, 0.3, 0.6, 760, 2200], [1, 1.34, 0.6, 760, 2200], [2, 0.3, 3.4, 760, 2600], [3, 1.34, 3.4, 760, 2600]]) {
    const op = (k + b * 7) % 3 === 0 ? open : 0.15, tr = oy < 1 && (b + k) % 2 ? "#8aa0c0" : null;
    decalAt(S, K, Ls, [x0 + ox - 0.06, oy + h / 1000 + 0.06, ST.z - 0.02], [1, 0, 0], [0, -1, 0], 0.001, () => openingDecal(b * 4 + k, col, sh, op, w, h, tr), 0.5, { lo: 0.8, minZ: 0.8 }); }
}
function bayDecal(i, col, sh, open, low) {   // one bay's face (2400 x 6000 design px, 1 px = 1 mm): ground door + window, upper French doors, cornice line
  let s = poly(pp(0, 0, 2400, 0, 2400, 6000, 0, 6000), col, { seed: 86600 + i, w: 2.4 }) + dots(40, 200, 2320, 5600, 60, { seed: 86601 + i, col: mix(col, "#6a4a3a", 0.4), r0: 10, op: 0.35 });
  s += poly(pp(0, 0, 2400, 0, 2400, 260, 0, 260), mix(col, "#ffffff", 0.3), { seed: 86602 + i, w: 2 }) + poly(pp(-40, 2800, 2440, 2800, 2440, 2900, -40, 2900), mix(col, "#ffffff", 0.25), { seed: 86603 + i, w: 2 });
  for (const [x, y, w, h] of [[300, 600, 760, 2200], [1340, 600, 760, 2200], [300, 3400, 760, 2600], [1340, 3400, 760, 2600]]) {
    const yy = 6000 - y - h; s += poly(pp(x - 60, yy - 60, x + w + 60, yy - 60, x + w + 60, yy + h, x - 60, yy + h), mix(col, "#ffffff", 0.35), { seed: 86610 + x + y, w: 2 }) + poly(pp(x, yy, x + w, yy, x + w, yy + h, x, yy + h), "#2a3040", { seed: 86611 + x + y, w: 2 });
    const op = ((x + y + i * 7) % 3 === 0 ? open : 0.15); for (const sd of [0, 1]) { const sx = sd ? x + w / 2 + (w / 2) * op * 0.8 : x, sw = (w / 2) * (1 - op * 0.8); s += poly(pp(sx, yy, sx + sw, yy, sx + sw, yy + h, sx, yy + h), sh, { seed: 86620 + x + sd, w: 2.2 }); for (let k = 1; k < 14; k++) s += `<path d="M${sx + 8},${yy + k * h / 14}L${sx + sw - 8},${yy + k * h / 14}" stroke="${mix(sh, "#000000", 0.35)}" stroke-width="7"/>`; }
    if (y < 1000 && (i + x) % 2) s += poly(pp(x, yy - 400, x + w, yy - 400, x + w, yy - 70, x, yy - 70), low ? "#ffd890" : "#8aa0c0", { seed: 86630 + x, w: 2 });   // the transom
  }
  return s; }
function galleryRail(len) { let s = ink(pp(0, 0, len, 0), { w: 40, col: "#2a2a34" }) + ink(pp(0, 900, len, 900), { w: 30, col: "#2a2a34" });
  for (let x = 60; x < len; x += 120) s += `<path d="M${x},0L${x},900" stroke="#2a2a34" stroke-width="14"/>` + (x % 240 === 60 ? `<circle cx="${x + 60}" cy="450" r="50" fill="none" stroke="#2a2a34" stroke-width="12"/>` : ""); return s; }
function street3(K, t, o = {}) {
  enter(); const mode = o.mode || "morning", dawn = mode === "dawn", lk = clamp(o.lamp ?? (dawn ? 0.6 : 0)), lampP = [ST.corner - 0.3, 3.1, ST.curb + 0.1];
  const Ls = [Lt(mode, [-6, 30, -20], { R: 80, k: 1, hot: dawn ? "#ffd8b8" : "#fff2d8", gr: 600 }), Lt("street", lampP, { R: 2.4, k: 1.2 * lk, hot: SC.gas, gr: 300 })];
  const sky = dawn ? ["#f8c8a8", "#c8a8c8", "#7a7aa8"] : ["#e8eef4", "#c8d8e8", "#a8c0dc"], id = uid("sk");
  let s = `<linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${sky[0]}"/><stop offset="0.5" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient><rect width="1080" height="1920" fill="url(#${id})"/>`;
  if (dawn) s += halo3(K, [-30, 6, 80], 18, "#ffe8c0", 0.8, 86640);
  // far roofs + chimneys + a church spire beyond the corner
  for (let i = 0; i < 14; i++) { const x = -26 + i * 4.2, h = 7 + 3 * h2(86650, i), z = 22 + 6 * h2(86650, i, 2); s += fq(K, [], [[x, 0, z], [x + 4, 0, z], [x + 4, h, z], [x + 2, h + 1.4, z], [x, h, z]], [0, 0, -1], dawn ? "#9a88a8" : "#b8c0cc", 86660 + i, { flat: true, w: 1.6 }); }
  s += fq(K, [], [[5.5, 0, 30], [7.5, 0, 30], [7.5, 18, 30], [6.5, 26, 30], [5.5, 18, 30]], [0, 0, -1], dawn ? "#8a7898" : "#a8b0c0", 86670, { flat: true, w: 1.8 });
  // road (packed shell + mud ruts), curb, the brick banquette
  s += R.litPlane(K, Ls, [[-30, 0, -10], [30, 0, -10], [30, 0, ST.curb], [-30, 0, ST.curb]], [0, 1, 0], dawn ? "#a89090" : "#b8a890", 86680, { w: 1.6 });
  for (let i = 0; i < 2; i++) s += R.ink3(K, [[-30, 0.002, 1.2 + i * 1.4], [30, 0.002, 1.3 + i * 1.4]], { w: 10, col: "#8a7868", op: 0.6 });
  s += fq(K, Ls, [[-30, 0, ST.curb], [30, 0, ST.curb], [30, 0.15, ST.curb], [-30, 0.15, ST.curb]], [0, 0, -1], "#9a9a9a", 86690, { w: 2 });
  s += R.litPlane(K, Ls, [[-30, 0.15, ST.curb], [30, 0.15, ST.curb], [30, 0.15, ST.z], [-30, 0.15, ST.z]], [0, 1, 0], "#b86a4a", 86691, { w: 1.6 });
  { const S2 = []; for (let z = ST.curb + 0.12; z < ST.z; z += 0.12) S2.push([[-30, 0.152, z], [30, 0.152, z]]); s += segs3(K, S2, "#7a3a2a", 0.006, 0.5); }
  const pq = P3(K, circ3([-0.8, 0.003, 2.6], [1, 0, 0], [0, 0, 1], 0.9, 20, 0.35)); if (pq) s += `<path d="${pth(pq)}Z" fill="${sky[1]}" stroke="#6a5a5a" stroke-width="2"/>` + `<path d="${pth(pq)}Z" fill="#ffffff" opacity="0.25"/>`;
  const S = bin(K);
  // the fronts: bays along x, the side street at the corner
  for (let b = -6; b < 2; b++) { const x0 = b * 2.4 + ST.corner - 2 * 2.4 - 0.0, [col, sh] = FRONTS[(b + 12) % FRONTS.length];
    if (x0 + 2.4 > ST.corner + 0.01) continue;
    bayFace(K, Ls, S, x0, b + 6, col, sh, 0.5);
    S.add([x0 + 1.2, ST.top + 0.3, ST.z - 0.1], bx(K, Ls, [x0 - 0.02, ST.top, ST.z - 0.25], [x0 + 2.42, ST.top + 0.25, ST.z], mix(col, "#ffffff", 0.3), 86700 + b) + fq(K, Ls, [[x0, ST.top + 0.25, ST.z], [x0 + 2.4, ST.top + 0.25, ST.z], [x0 + 2.4, ST.top + 1.6, ST.z + 2.2], [x0, ST.top + 1.6, ST.z + 2.2]], [0, 0.85, -0.5], "#8a8a92", 86710 + b, { w: 2 }), 0.4);
    const grocery = b === 1;
    if (!grocery) { // the gallery: floor slab, two columns, the iron lace rail
      S.add([x0 + 1.2, ST.gy, ST.gz + 0.6], bx(K, Ls, [x0, ST.gy - 0.12, ST.gz - 0.05], [x0 + 2.4, ST.gy, ST.z], "#5a5a64", 86720 + b) + bx(K, Ls, [x0, ST.top - 0.2, ST.gz - 0.05], [x0 + 2.4, ST.top - 0.1, ST.z], "#5a5a64", 86721 + b), 0.2);
      for (const cx of [x0 + 0.05, x0 + 2.35]) S.add([cx, 1.6, ST.gz], bx(K, Ls, [cx - 0.04, 0.15, ST.gz - 0.04], [cx + 0.04, ST.top - 0.1, ST.gz + 0.04], "#2e2e38", 86730 + cx * 10), -0.1);
      for (let k = 0; k < 4; k++) decalAt(S, K, Ls, [x0 + k * 0.6, ST.gy + 0.95, ST.gz - 0.04], [1, 0, 0], [0, -1, 0], 0.001, () => galleryRail(600), -0.2, { lo: 0.8, minZ: 0.8 });
      // pots + a fern on the gallery, laundry on a line
      cardAt(S, K, Ls, [x0 + 0.6, ST.gy, ST.gz + 0.25], 0.0012, () => shape(pp(-90, 0, 90, 0, 110, -140, -110, -140), "#b8603a", { seed: 86740 + b, w: 2.4 }) + [0, 1, 2, 3, 4].map((k) => ink(pp(0, -140, -140 + k * 70, -340 + Math.abs(k - 2) * 60), { w: 14, col: "#4a7a4a" })).join(""), 0, { lo: 0.75 });
    } else {        // THE CORNER GROCERY: a striped awning + crates of produce under it
      S.add([x0 + 1.2, 2.8, ST.z - 0.6], fq(K, Ls, [[x0, 3.1, ST.z - 0.02], [x0 + 2.4, 3.1, ST.z - 0.02], [x0 + 2.4, 2.55, ST.z - 1.2], [x0, 2.55, ST.z - 1.2]], [0, 0.9, -0.4], "#c83a3a", 86750, { w: 2.6 }) + segs3(K, Array.from({ length: 6 }, (_, k) => [[x0 + 0.2 + k * 0.4, 3.1, ST.z - 0.02], [x0 + 0.2 + k * 0.4, 2.55, ST.z - 1.2]]), "#f2ece0", 0.1, 1), -0.3);
      for (let k = 0; k < 3; k++) cardAt(S, K, Ls, [x0 + 0.5 + k * 0.7, 0.15, ST.z - 0.5], 0.0011, () => poly(pp(-220, 0, 220, 0, 240, -260, -240, -260), "#b8844a", { seed: 86760 + k, w: 2.4 }) + dots(-200, -330, 400, 90, 18, { seed: 86761 + k, col: ["#e8b030", "#c83a2a", "#6a9a3a"][k], r0: 26 }), 0, { lo: 0.75 });
    }
  }
  // the corner building's side face down the side street + the gas lamp at the corner
  S.add([ST.corner + 0.1, 3, ST.z + 3], fq(K, Ls, [[ST.corner, 0, ST.z], [ST.corner, 0, ST.z + 8], [ST.corner, ST.top, ST.z + 8], [ST.corner, ST.top, ST.z]], [1, 0, 0], "#d8c0a0", 86770, { w: 2.4 }), 0.6);
  S.add(lampP, bx(K, Ls, [lampP[0] - 0.05, 0, lampP[2] - 0.05], [lampP[0] + 0.05, 2.75, lampP[2] + 0.05], "#2a3a34", 86780) + bx(K, Ls, [lampP[0] - 0.16, 2.75, lampP[2] - 0.16], [lampP[0] + 0.16, 3.2, lampP[2] + 0.16], lk > 0.05 ? mix("#8a9a7a", SC.gas, lk) : "#6a7a7a", 86781) + bx(K, Ls, [lampP[0] - 0.2, 3.2, lampP[2] - 0.2], [lampP[0] + 0.2, 3.28, lampP[2] + 0.2], "#2a3a34", 86782), -0.1);
  if (lk > 0.02) S.add(lampP, halo3(K, vadd(lampP, [0, 0.2, 0]), 1.2, "#e2eea0", 0.8 * lk, 86790) + halo3(K, vadd(lampP, [0, 0.2, 0]), 0.3, "#ffffe0", 1.2 * lk, 86791), -0.5);
  // the wires + a pole
  S.add([-6, 5, 3.2], bx(K, Ls, [-6.08, 0, 3.6], [-5.92, 8, 3.76], "#5a4a3a", 86800) + R.ink3(K, [[-6, 7.6, 3.7], [-1, 6.9, 3.7], [5, 7.4, 3.7]], { w: 2.4, col: "#2a2a34" }) + R.ink3(K, [[-6, 7.2, 3.7], [0, 6.4, 3.8], [6, 7.0, 3.9]], { w: 2.4, col: "#2a2a34" }), 0.1);
  castIn(K, S, Ls, o.people || []);
  s += S.out();
  s += grade(K, Ls, mode, o.amt ?? (dawn ? 0.2 : 0.08), lk > 0.05 ? [[lampP, 0.6]] : []);
  if (dawn) s += `<rect width="1080" height="1920" fill="#c8a8d8" opacity="0.08"/>`;
  return leave(s);
}
const newsCrowd = (u, t) => { const N = geo("newsboy"), W = geo("womanA"), sh = 0.5 + 0.5 * Math.sin(t * 6), ww = ease(ramp(u, 0.3, 0.6));
  return [
    { who: "newsboy", pos: [-0.45, 0.15, 4.5], e: { mouth: sh > 0.4 ? "o" : "open", brow: 0.4, look: [0.3, 0] }, arms: [{ to: [-90, N.shY - 120 - 20 * sh], elbow: [-110, N.shY - 10], pose: "hold", bar: { d: 10, fill: "#efe8d8" } }, { to: [90, N.shY + 160], elbow: [120, N.shY + 90], pose: "hold", bar: { d: 30, fill: "#efe8d8" } }], held: g(newspaper({ w: 200, h: 260 }), { x: -92, y: N.shY - 128 - 20 * sh, r: -6 }), front: g(newspaper({ w: 160, h: 90 }), { x: 90, y: N.shY + 190, sx: 1 }) },
    { who: "newsboy", pos: [1.9, 0.15, 5.1], e: { mouth: sh < 0.5 ? "o" : "open", look: [-0.4, 0] }, arms: [{ to: [-70, N.shY + 150], elbow: [-110, N.shY + 90], pose: "hold", bar: { d: 30, fill: "#efe8d8" } }, { to: [80, N.shY - 110 - 20 * (1 - sh)], elbow: [110, N.shY - 10], pose: "hold", bar: { d: 10, fill: "#efe8d8" } }], held: g(newspaper({ w: 200, h: 260 }), { x: 84, y: N.shY - 118 - 20 * (1 - sh), r: 6 }) },
    { who: "manA", pos: [0.55, 0.15, 5.2], e: { look: [-0.6, 0.2], brow: -0.4 }, arms: ["down", { to: [-80, -560], elbow: [60, -470], pose: "hold", bar: { d: 26, fill: "#efe8d8" } }], front: g(newspaper({ w: 220, h: 280 }), { x: -80, y: -560 + 140, r: -4 }) },
    { who: "womanA", pos: [1.1, 0.15, 4.55], e: { shock: 0.7 * ww, brow: -0.7 * ww, look: [-0.2, 0.4], turn: -0.2 }, arms: [{ to: [lerp(-120, -14, ww), lerp(W.shY + 230, W.chin - 12, ww)], elbow: [-150, W.shY + 150], pose: "palm" }, "down"] },
    { who: "manB", pos: [-1.3, 0.15, 5.4], e: { look: [0.5, 0] }, arms: ["down", { to: [140, -600], elbow: [120, -470], pose: "open" }] },
    { who: "womanB", pos: [-2.1, 0.15, 5.0], e: { look: [0.8, 0.2], brow: -0.3 }, arms: ["down", "down"] },
  ]; };
Object.assign(CAMS, {
  S13: { set: "street", from: C_([-0.5, 1.5, 2.55], [0.1, 1.55, 6.0], 860), to: C_([0.1, 1.5, 2.65], [0.6, 1.55, 6.0], 860), o: { mode: "morning", people: newsCrowd } },
  S19b: { set: "street", from: C_([-1.8, 1.7, -4.0], [-0.4, 3.3, 6.0], 1100), to: C_([-1.0, 1.7, -3.9], [0.4, 3.3, 6.0], 1100), o: { mode: "dawn", lamp: 0.5 } },
  S22b: { set: "street", from: C_([0.8, 1.6, -1.2], [2.4, 2.4, 5.5], 900), to: C_([1.2, 1.6, -1.0], [2.6, 2.4, 5.5], 900), o: { mode: "dawn", lamp: (u) => 1 - ease(ramp(u, 0.25, 0.85)) } },
});

// ================================================================ THE DANCE HALL: packed floor, the band blasting, the big clock above the stage
export const DHALL = { x0: -5, x1: 5, z0: 0, z1: 12, Y: 5.6 };
SETS.dance = dance3;
function dance3(K, t, o = {}) {
  enter(); const Rm = DHALL, mode = "party", fk = lampFlick(t, 11);
  const Ls = [Lt(mode, [0, 4.5, 10], { R: 5, k: 1.1, hot: "#ffd27a", gr: 520 }), Lt(mode, [0, 4.2, 4], { R: 5, k: 0.7 * fk, hot: "#ffb860" })];
  let s = `<rect width="1080" height="1920" fill="#3a2030"/>`;
  s += shell(K, Ls, Rm, [{ col: "#c88a5a", cover: "plain", wain: { h: 1.2, col: "#6a3a24", cover: "panel", rail: "#3a2014" } }, { col: "#c88a5a", cover: "plain" }, { col: "#c88a5a", cover: "plain", wain: { h: 1.2, col: "#6a3a24", cover: "panel", rail: "#3a2014" } }, { col: "#c88a5a", cover: "plain", wain: { h: 1.2, col: "#6a3a24", cover: "panel", rail: "#3a2014" } }], { floor: "boards", ceil: "#8a5a48", floorCol: "#b07a4a", floorAx: "x" });
  const S = bin(K);
  // the stage, its skirt of bunting, the band, the clock over it
  S.add([0, 0.4, 10.5], bx(K, Ls, [-3.6, 0, 9.0], [3.6, 0.8, 12], "#7a4a2a", 86900), 0.5);
  decalAt(S, K, Ls, [-3.6, 0.8, 8.997], [1, 0, 0], [0, -1, 0], 0.001, () => Array.from({ length: 18 }, (_, i) => shape(pp(i * 400, 0, i * 400 + 400, 0, i * 400 + 200, 300), ["#c83a3a", "#f2ece0", "#3a5a9a"][i % 3], { seed: 86910 + i, w: 2 })).join(""), -0.1, { lo: 0.8 });
  const bp = 0.5 + 0.5 * Math.sin(t * 9), M = geo("manA");
  const bandP = [
    { who: "manA", pos: [-1.6, 0.8, 10.6], tilt: 6 * Math.sin(t * 4.5), e: { lid: 0.5, turn: 0.3 }, front: g(cornet({ flare: bp }), { x: 26, y: M.hc + 40, sx: 0.62, r: -20 }), arms: [{ to: [40, M.hc + 100], elbow: [-120, M.shY + 170], pose: "hold", bar: { d: 12, fill: SC.brass } }, { to: [110, M.hc + 60], elbow: [150, M.shY + 170], pose: "hold", bar: { d: 12, fill: SC.brass } }] },
    { who: "manB", pos: [-0.4, 0.8, 10.8], tilt: -5 * Math.sin(t * 4.5), e: { lid: 0.4, turn: -0.3 }, front: g(ink(pp(0, 0, 260, -10), { w: 14, col: SC.brass }) + ink(pp(0, 40, 300 + 60 * bp, 30), { w: 10, col: SC.brass }) + shape(ell(320 + 60 * bp, 32, 18, 60, 10), SC.brass, { seed: 86920, w: 2 }), { x: -10, y: M.hc + 50, sx: 0.7, r: 10 }), arms: [{ to: [20, M.hc + 110], elbow: [-120, M.shY + 170], pose: "hold", bar: { d: 10, fill: SC.brass } }, { to: [120 + 40 * bp, M.hc + 120], elbow: [150, M.shY + 160], pose: "hold", bar: { d: 10, fill: SC.brass } }] },
    { who: "father", pos: [0.9, 0.8, 10.7], tilt: 4 * Math.sin(t * 4.5 + 1), e: { lid: 0.5, turn: 0.1 }, front: g(ink(pp(0, 0, 10, 300), { w: 18, col: "#1a1a22" }) + shape(ell(10, 320, 24, 14, 8), "#c8c8d0", { seed: 86921, w: 2 }), { x: 4, y: M.hc + 60 }), arms: [{ to: [-20, M.hc + 150], elbow: [-120, M.shY + 170], pose: "hold", bar: { d: 12, fill: "#1a1a22" } }, { to: [20, M.hc + 230], elbow: [120, M.shY + 170], pose: "hold", bar: { d: 12, fill: "#1a1a22" } }] },
    { who: "neighbor", pose: "chair", pos: [2.2, 0.8, 11.0], tilt: 8 * Math.sin(t * 9), e: { mouth: "smile" }, front: g(shape(ell(0, 0, 150, 150, 18), "#f2ece0", { seed: 86922, w: 3 }) + shape(ell(0, 0, 120, 120, 16), "#c83a3a", { seed: 86923, w: 1.6 }), { x: 0, y: -170 }), arms: [{ to: [-120, -260 - 30 * bp], elbow: [-150, -420], pose: "grip" }, { to: [110, -260 - 30 * (1 - bp)], elbow: [150, -420], pose: "grip" }] },
  ];
  castIn(K, S, Ls, bandP);
  cardAt(S, K, Ls, [0, 5.2, 11.95], 0.0028, () => wallClock({ t, hm: o.hm || [11, 52] }), 0.2, { lo: 0.85 });
  // paper lanterns strung across + ceiling fans
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const p = [-4 + i * 1.33, 4.3 - 0.25 * Math.abs(i - 3) / 3, 2.5 + r * 3]; const q = proj(K, p); if (!q) continue; const rr = 0.18 * pxAt(K, p); S.add(p, halo3(K, p, 0.5, ["#ffd27a", "#ff9a6a", "#ffe8a0"][(i + r) % 3], 0.5 * fk, 86930 + i) + shape(ell(q[0], q[1], rr, rr * 1.15, 12), ["#f2c040", "#e8603a", "#f2e0a0"][(i + r) % 3], { seed: 86940 + i + r * 7, w: 2 }), -0.1); }
  for (const fz of [3.5, 7]) for (const fx of [-2.2, 2.2]) { const c = [fx, Rm.Y - 0.5, fz]; let fs = R.ink3(K, [[fx, Rm.Y, fz], c], { w: 4, col: "#3a2a22" }); for (let b = 0; b < 4; b++) { const a = t * 5 + b * PI / 2 + fx; fs += fq(K, Ls, [c, vadd(c, [Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7]), vadd(c, [Math.cos(a + 0.2) * 0.7, 0, Math.sin(a + 0.2) * 0.7])], [0, -1, 0], "#5a3a2a", 86950 + b, { cull: false, w: 1.6 }); } S.add(c, fs, -0.2); }
  // the packed floor: couples, heads turning to the clock
  const cl = o.clockLook || 0, D = [];
  for (let i = 0; i < 14; i++) { const who = ["womanA", "manA", "womanB", "manB"][i % 4], x = -3.6 + (i % 7) * 1.2 + 0.3 * h2(86960, i), z = 3.2 + Math.floor(i / 7) * 2.2 + 0.4 * h2(86960, i, 2), ph = t * 7 + i, look = h2(86961, i, Math.floor(t * 1.5)) < cl;
    D.push({ who, pos: [x, 0, z], walk: (t * 1.8 + i * 0.3) % 1, tilt: 6 * Math.sin(ph), headX: 8 * Math.sin(ph), e: look ? { look: [0, -0.9], brow: -0.4, turn: 0 } : { mouth: "smile", look: [Math.sin(ph) * 0.6, 0] }, arms: [{ to: [-120 - 30 * Math.sin(ph), -620 - 40 * Math.cos(ph)], elbow: [-150, -500], pose: "open" }, { to: [120, -520 + 30 * Math.sin(ph)], elbow: [140, -470], pose: "open", mirror: true }] }); }
  castIn(K, S, Ls, D);
  s += S.out();
  s += grade(K, Ls, mode, o.amt ?? 0.18, [[[0, 3, 9], 0.6]]);
  s += motes(K, t, [0, 3.5, 6], [4, 1.5, 3], 40, 86970, "#ffe0a0");
  return leave(s);
}
Object.assign(CAMS, {
  S15: { set: "dance", from: C_([-2.6, 1.7, 0.6], [0.0, 2.3, 10.5], 900), to: C_([2.4, 1.7, 1.2], [0.4, 2.3, 10.5], 900), o: { clockLook: (u) => 0.2 + 0.5 * u } },
});
