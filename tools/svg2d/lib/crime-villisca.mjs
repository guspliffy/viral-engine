// SomeOnesCrime: "The Villisca axe murders" (Villisca, Iowa, night of 9-10 June 1912). Set + prop + people design in the old
// hand-inked cel look (OPUS DESIGN, 1 Dec 2026, first test of docs/rules/design-guide.md; Fable 5.2 reviews the sheets).
// Brief: storyboards/series/crime/villisca/SHOTS.md (S01a-S28). Architecture lifted from crime-axeman.mjs (branch crime-axeman,
// copied here, never imported) and crime-sodder.mjs: kit ./oldcel.mjs (ink) + ./oldcel3d.mjs (pinhole 3D) + ./crime-hk-rooms.mjs
// (lit-room kit) + ./limbs.mjs (attachedNeck for every neck; arms through crime-walls arm() -> attachedArm).
// HANDS (Jonny 1 Dec): one clean silhouette, a clear thumb, 3 short rounded lobes, no knuckle lines, nails or creases.
// Every 3D set is fn(K, t, o) -> SVG for camera K; close-ups are fn(t, o) -> SVG in frame px.
// Deterministic: seeds + h2() hashes + t only. NO LETTERING anywhere. NO GORE: no blow, no blood on people or beds; the axe
// only leans, never raised at a person. THE KILLER has no face and no readable body: a boot, a gloved hand, a shadow, an
// ember, a mirror sliver; never in a frame with a waking or moving child. Covered faces = soft cloth over a pillow shape.
// Night = deep blue-teal moonlight with warm amber kerosene pools; never near-black.
import { PAL, n, ns, lerp, clamp, mix, rng, pp, ell, g, ink, fine, shape, poly, tube, dots, glint, setInk, smooth, grain, ticks } from "./oldcel.mjs";
import { mkCam, toCam, scrK, proj, P3, L3, onScr, pth, h2, cen, vsub, vdot, vnorm, vadd, vcross, face3, card, fillP } from "./oldcel3d.mjs";
import * as R from "./crime-hk-rooms.mjs";
import { arm as wlArm } from "./crime-walls.mjs";
import { rootPoint, attachedNeck } from "./limbs.mjs";
export { mkCam };
PAL.ink = "#1c1a28";   // this episode: a blue-plum ink (process-local, set after the imports so it wins)
export const SC = {
  // Iowa 1912: white clapboard, flowered paper, pine boards, iron + brass beds, patchwork quilts, enamel, kerosene amber
  plaster: "#e6dcc4", plasterD: "#cbbd9e", green: "#5f8a6e", greenD: "#3f6450", greenP: "#86a88c", cypress: "#9a6a42", cypressD: "#6e4628",
  floor: "#a87a4a", floorD: "#7a5232", trim: "#ece2cc", ceil: "#e8dcc2", iron: "#3a3a44", ironL: "#5a5a68", brass: "#d6a84a", brassH: "#fff0b0",
  enamel: "#eef2f2", enamelB: "#2a4a7a", oil: "#e8b03a", red: "#b8402e", pine: "#c89a62", pineD: "#8a6038", rafter: "#8a6440",
  night: "#1c3554", moon: "#cfe4ff", moonD: "#7fa6d8", lamp: "#ffcf7a", paper: "#e9dcb8", flower: "#a8506a", leaf: "#5a7a4a",
  skin: "#efbb98", gown: "#f2ece0", clap: "#eceae2", clapN: "#7f93b8", brick: "#a85a44", brickD: "#7a3a2e", tin: "#8a96a8",
  ember: "#ff8a3a", boot: "#2a2018", bootL: "#5a4636", glove: "#4a3628", sky: "#2a4a72", grass: "#6a8a4a", grassN: "#2e4a52",
};const SK = SC.skin;
export const MODES = {
  night: { hot: "#ffd890", dark: "#1c3554", amb: 0.07, grade: "#3a6a92", amt: 0.55, glow: "#ffb35a" },     // moon + a low kerosene lamp
  moon: { hot: "#d8eaff", dark: "#1c3554", amb: 0.08, grade: "#3a6a92", amt: 0.52, glow: "#cfe4ff" },      // moonlight only
  lamp: { hot: "#ffd27a", dark: "#2a3050", amb: 0.12, grade: "#5a6a92", amt: 0.32, glow: "#ffc070" },     // a lamp turned up (S01b, S10b)
  attic: { hot: "#ffc86a", dark: "#1a2a44", amb: 0.07, grade: "#30587e", amt: 0.5, glow: "#ffb050" },     // dark rafters, lamp gaps
  church: { hot: "#ffd890", dark: "#5a3a3a", amb: 0.2, grade: "#a07860", amt: 0.16, glow: "#ffc070" },    // oil-lamp gold
  morning: { hot: "#fff6e0", dark: "#7a7a8a", amb: 0.34, grade: "#c8c0b0", amt: 0.08, glow: "#fff0c8" },  // milky June sun
  day: { hot: "#fff4d8", dark: "#6a6a7a", amb: 0.36, grade: "#c8b8a0", amt: 0.06, glow: "#fff0c8" },
  dawn: { hot: "#ffd8b8", dark: "#4a4a7a", amb: 0.24, grade: "#a89ab8", amt: 0.24, glow: "#ffc8a0" },
  dusk: { hot: "#ffc890", dark: "#3a3a6a", amb: 0.16, grade: "#6a6a9a", amt: 0.32, glow: "#ffc070" },
  modern: { hot: "#cfe0ff", dark: "#24344e", amb: 0.1, grade: "#46648e", amt: 0.4, glow: "#cfe0ff" },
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
function grade(K, Ls, mode, amt, holes = [], noLights = false) {
  const M = MODES[mode] || MODES.day; amt = amt ?? M.amt; if (amt <= 0) return "";
  const lights = noLights ? [] : R.gradeLights(K, Ls.filter((L) => L.k > 0.3)), id = uid("gr"); let mask = `<mask id="${id}"><rect width="1080" height="1920" fill="#fff"/>`, gl = "";
  lights.forEach((L, i) => { const gid = uid("gh"); mask += `<radialGradient id="${gid}"><stop offset="0" stop-color="#000" stop-opacity="${ns(L.k)}"/><stop offset="0.35" stop-color="#000" stop-opacity="${ns(0.75 * L.k)}"/><stop offset="0.65" stop-color="#000" stop-opacity="${ns(0.32 * L.k)}"/><stop offset="0.88" stop-color="#000" stop-opacity="${ns(0.08 * L.k)}"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><ellipse cx="${n(L.x)}" cy="${n(L.y)}" rx="${n(L.r)}" ry="${n(L.r * 0.92)}" fill="url(#${gid})"/>`; gl += pool(L.x, L.y, L.r * 0.4, L.r * 0.37, M.glow, 0.3 * L.k, "soft-light"); });
  for (const [p, rM] of holes) { const c = toCam(K, p); if (c[2] < 0.3) continue; const q = proj(K, p), r = rM * K.f3 / c[2]; { const hid = uid("gh"); mask += `<radialGradient id="${hid}"><stop offset="0" stop-color="#000" stop-opacity="0.9"/><stop offset="0.4" stop-color="#000" stop-opacity="0.6"/><stop offset="0.7" stop-color="#000" stop-opacity="0.25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r * 1.3)}" ry="${n(r * 1.6)}" fill="url(#${hid})"/>`; } }
  return `<defs>${mask}</mask></defs><rect width="1080" height="1920" fill="${mix("#ffffff", M.grade, clamp(amt))}" mask="url(#${id})" style="mix-blend-mode:multiply"/>` + gl;
}
// v2: every light pool is a soft radial (5 stops, no outline, no facets)
const radial = (id, col, op) => `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${ns(op)}"/><stop offset="0.25" stop-color="${col}" stop-opacity="${ns(op * 0.7)}"/><stop offset="0.5" stop-color="${col}" stop-opacity="${ns(op * 0.34)}"/><stop offset="0.78" stop-color="${col}" stop-opacity="${ns(op * 0.1)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
export const pool = (x, y, rx, ry, col, op = 0.5, blend = "screen") => { const id = uid("pl"); return radial(id, col, clamp(op, 0, 1)) + `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>`; };
const halo = (x, y, r, col, k = 1, seed = 1) => pool(x, y, r, r * 0.92, col, 0.42 * k);
// a pool lying on a world plane (centre c, in-plane unit axes U, V, radius r m): an affine-projected radial
function pool3(K, c, U, V, r, col, op = 0.5, blend = "screen", clipQ = null) {
  const q = proj(K, c), a = proj(K, vadd(c, U, r)), b = proj(K, vadd(c, V, r)); if (!q || !a || !b || toCam(K, c)[2] < 0.25) return "";
  const id = uid("pl"), M = `matrix(${ns((a[0] - q[0]) / 100)} ${ns((a[1] - q[1]) / 100)} ${ns((b[0] - q[0]) / 100)} ${ns((b[1] - q[1]) / 100)} ${n(q[0])} ${n(q[1])})`;
  let s = radial(id, col, clamp(op, 0, 1)) + `<g transform="${M}"><circle r="100" fill="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}/></g>`;
  if (clipQ) { const cid = uid("pc"); s = `<clipPath id="${cid}"><path d="${pth(clipQ)}Z"/></clipPath><g clip-path="url(#${cid})">${s}</g>`; }
  return s; }
// a continuous (not banded) tone: dark side -> base -> the light's hot colour
const ctoneE = (c, e, L, hot) => (e < 0.45 ? mix(c, L.dark, clamp(0.74 - e * 1.64)) : mix(c, hot || L.hot, clamp((e - 0.45) * 0.95, 0, 0.62)));
const ctone = (Ls, c, p, nr) => ctoneE(c, R.lum(Ls, p, nr), Ls[0]);
// a lit plane, v2: one flat tone at its darkest + a soft radial pool under each light that reaches it (no rings)
function softPlane(K, Ls, P, nr, col, seed, o = {}) {
  if (vdot(nr, vsub(K.C, cen(P))) <= 0) return ""; const q = P3(K, P); if (!q) return "";
  let eMin = 1e9; for (const p of P.concat([cen(P)])) eMin = Math.min(eMin, R.lum(Ls, p, nr));
  const L0 = Ls[0], base = ctoneE(col, eMin, L0);
  let s = `<path d="${pth(q)}Z" fill="${base}"${o.w !== 0 ? ` stroke="${PAL.ink}" stroke-width="${n(o.w ?? 2.2)}" stroke-linejoin="round"` : ""}/>`;
  const U = vnorm(vsub(P[1], P[0])), V = vnorm(vcross(nr, U));
  for (const L of Ls) { if (L.k < 0.05) continue; const hg = vdot(vsub(L.pos, P[0]), nr); if (hg <= 0.01) continue; const F = vadd(L.pos, nr, -hg), e0 = R.lum(Ls, F, nr); if (e0 < eMin + 0.04) continue;
    let lo = 0, hi = 12; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (R.lum(Ls, vadd(F, U, m), nr) > eMin + 0.02) lo = m; else hi = m; }
    const top = ctoneE(col, e0, L0, L.hot);
    s += pool3(K, F, U, V, Math.max(0.2, lo * 1.25), top, 1, "", q); }
  return s; }
const halo3 = (K, p, rM, col, k = 1, seed = 1) => { const c = toCam(K, p); if (c[2] < 0.3) return ""; const q = proj(K, p); return halo(q[0], q[1], clamp(rM * K.f3 / c[2], 6, 1400), col, k, seed); };
function beam3(K, from, to, r, col = "#eef2ff", op = 0.24) {
  const a = proj(K, from), c = toCam(K, to); if (!a || c[2] < 0.3) return "";
  const b = proj(K, to), rr = clamp(r * K.f3 / c[2], 10, 900), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
  const wedge = pp(a[0] + nx * 6, a[1] + ny * 6, b[0] + nx * rr, b[1] + ny * rr, b[0] - nx * rr, b[1] - ny * rr, a[0] - nx * 6, a[1] - ny * 6);
  return `<path d="${pth(wedge)}Z" fill="${col}" opacity="${ns(op * 0.5)}" style="mix-blend-mode:screen"/>` + [[1, 0.35], [0.6, 0.5]].map(([k, o_], j) => shape(ell(b[0], b[1], rr * k, rr * k * 0.8, 16), col, { seed: 777 + j, jit: rr * 0.03, line: false }).replace("/>", ` opacity="${ns(op * o_ * 2)}" style="mix-blend-mode:screen"/>`)).join("");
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
  const P = [Fr.P(a, c), Fr.P(b, c), Fr.P(b, d), Fr.P(a, d)]; let s = softPlane(K, Ls, P, Fr.n, sp.col, seed, { w: 2.2 }); if (!s) return "";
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
  if (o.ceil !== false) s += softPlane(K, o.ceilLs || Ls, [[Rm.x0, Y, Rm.z0], [Rm.x1, Y, Rm.z0], [Rm.x1, Y, Rm.z1], [Rm.x0, Y, Rm.z1]], [0, -1, 0], o.ceil || SC.ceil, 40500, { w: 2.4 });
  const fl = o.floor || "boards", FP = [[Rm.x0, y0, Rm.z0], [Rm.x1, y0, Rm.z0], [Rm.x1, y0, Rm.z1], [Rm.x0, y0, Rm.z1]];
  if (fl === "boards") s += R.boards3(K, Ls, { x0: Rm.x0, x1: Rm.x1, z0: Rm.z0, z1: Rm.z1, y: y0, w: 0.11, ax: o.floorAx || "z", up: true, col: o.floorCol || SC.floor, colD: SC.floorD, seed: 40600, seg: 0.6, knots: true, edge: 1.3, gap: 0.003, gapCol: "#3a2216" });
  else { s += softPlane(K, Ls, FP, [0, 1, 0], o.floorCol || "#9a948a", 40610, { w: 2 }); if (fl === "lino") { const S = [], st = 0.3; for (let x = Rm.x0 + st; x < Rm.x1; x += st) S.push([[x, y0 + 0.002, Rm.z0], [x, y0 + 0.002, Rm.z1]]); for (let z = Rm.z0 + st; z < Rm.z1; z += st) S.push([[Rm.x0, y0 + 0.002, z], [Rm.x1, y0 + 0.002, z]]); s += segs3(K, S, "#5a4a3a", 0.006, 0.5); } if (fl === "tile") { const S = [], st = 0.12; for (let x = Rm.x0 + st; x < Rm.x1; x += st) S.push([[x, y0 + 0.002, Rm.z0], [x, y0 + 0.002, Rm.z1]]); for (let z = Rm.z0 + st; z < Rm.z1; z += st) S.push([[Rm.x0, y0 + 0.002, z], [Rm.x1, y0 + 0.002, z]]); s += segs3(K, S, "#ffffff", 0.004, 0.7); } }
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
// ================================================================ THE PEOPLE (FABLE DESIGN v4, 1 Dec 2026): heads, faces, hair, bodies, clothes,
// the 3/4 + profile + back views, sleepers and the idle acting. Sets, props, light and the killer's parts stay Opus's.
// Drawn with Catmull-Rom -> cubic Bezier paths and stroked outlines, so a face is as round in a 450 px close-up as in a
// wide (no facets at any scale); every x of a body goes through ONE 3/4 map (QX), every arm is ONE sleeve shoulder -> cuff
// with the simple hand on its wrist in the same group (two-bone IK: a reaching arm is as long as the hanging one).
const bzD = (p, closed = true, ten = 1) => { const N = p.length, at = (i) => (closed ? p[((i % N) + N) % N] : p[clamp(i, 0, N - 1)]), segs = closed ? N : N - 1, k = ten / 6, same = (u, v) => Math.abs(u[0] - v[0]) + Math.abs(u[1] - v[1]) < 0.01; let d = `M${n(p[0][0])},${n(p[0][1])}`;
  for (let i = 0; i < segs; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2); if (same(b, c)) continue; const k1 = (closed || i > 0) && same(a, b) ? 0 : k, k2 = (closed || i + 2 < N) && same(c, e) ? 0 : k;   // a doubled point = a true corner
    d += `C${n(b[0] + (c[0] - a[0]) * k1)},${n(b[1] + (c[1] - a[1]) * k1)} ${n(c[0] - (e[0] - b[0]) * k2)},${n(c[1] - (e[1] - b[1]) * k2)} ${n(c[0])},${n(c[1])}`; }
  return d + (closed ? "Z" : ""); };
const LW = (w) => n(w * AK), DW = (w) => n(w * Math.min(AK, 1.6)), OP = (o) => ` opacity="${ns(o * 100) / 100}"`;   // outline weight (constant on screen), detail weight (thins when small)
const sol = (d, fill, w = 3, x = "") => `<path d="${d}" fill="${fill}"${w ? ` stroke="${PAL.ink}" stroke-width="${LW(w)}" stroke-linejoin="round"` : ""}${x}/>`;
const blob = (pts, fill, w = 3, x = "", ten = 1) => sol(bzD(pts, true, ten), fill, w, x);
const lnS = (pts, w = 2, col = PAL.ink, op = 1) => `<path d="${bzD(pts, false)}" fill="none" stroke="${col}" stroke-width="${DW(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? OP(op) : ""}/>`;
const circ = (x, y, r, fill, x_ = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${x_}/>`;
const elp = (x, y, rx, ry, fill, x_ = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(Math.max(0.1, rx))}" ry="${n(Math.max(0.1, ry))}" fill="${fill}"${x_}/>`;
const rot2 = (p, a, c = [0, 0]) => { const cs = Math.cos(a), sn = Math.sin(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * cs - y * sn, c[1] + x * sn + y * cs]; };
// cloth pattern marks on a grid tied to the card's origin, so a sleeve and its bodice share one pattern with no seam
function patOf(pt, fill, x0, x1, y0, y1) { const gp = pt.gap || 26, a = pt.a || mix(fill, "#000000", 0.25), b = pt.b || mix(fill, "#ffffff", 0.4), X0 = Math.floor(x0 / gp) * gp;
  if (pt.kind === "dots") { let dd = ""; const gy = gp * 0.7, Y0 = Math.floor(y0 / (2 * gy)) * 2 * gy; for (let y = Y0, j = 0; y < y1; y += gy, j++) for (let x = X0 + (j % 2 ? gp / 2 : 0); x < x1; x += gp) dd += cp(x, y, pt.r || 3); return `<path d="${dd}" fill="${b}" opacity="0.9"/>`; }
  if (pt.kind === "stripe") { let dd = ""; for (let x = X0; x < x1; x += gp) dd += `M${n(x)},${n(y0)}V${n(y1)}`; return `<path d="${dd}" fill="none" stroke="${a}" stroke-width="${pt.w || gp * 0.4}" opacity="0.7"/>`; }
  if (pt.kind === "check") { let dd = ""; const Y0 = Math.floor(y0 / gp) * gp; for (let x = X0; x < x1; x += gp) dd += `M${n(x)},${n(y0)}V${n(y1)}`; for (let y = Y0; y < y1; y += gp) dd += `M${n(x0)},${n(y)}H${n(x1)}`; return `<path d="${dd}" fill="none" stroke="${a}" stroke-width="${n(gp * 0.36)}" opacity="0.4"/>`; }
  if (pt.kind === "sprig") { let dp = "", dc = ""; const gy = gp * 0.8, Y0 = Math.floor(y0 / (2 * gy)) * 2 * gy; for (let y = Y0, j = 0; y < y1; y += gy, j++) for (let x = X0 + (j % 2 ? gp / 2 : 0); x < x1; x += gp) { for (let q = 0; q < 3; q++) dp += cp(x + Math.cos(q * 2.1 + j) * 3.2, y + Math.sin(q * 2.1 + j) * 3.2, 2.2); dc += cp(x, y, 1.4); } return `<path d="${dp}" fill="${a}" opacity="0.8"/><path d="${dc}" fill="${b}"/>`; }
  return ""; }
const clo = (pts, fill, o = {}) => { const d = bzD(pts, true, o.ten ?? 1); let s = `<path d="${d}" fill="${fill}"/>`;
  if (o.pat) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of pts) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } const id = uid("pc"); s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${patOf(o.pat, fill, x0 - 30, x1 + 30, y0 - 30, y1 + 30)}</g>`; }
  return s + (o.w === 0 ? "" : `<path d="${d}" fill="none" stroke="${PAL.ink}" stroke-width="${LW(o.w ?? 3)}" stroke-linejoin="round"/>`); };
// a smooth centre line sampled (k per span) + its two offset sides for a tapered tube (sleeve, leg, braid)
const crS = (p, k = 4) => { const N = p.length, at = (i) => p[clamp(i, 0, N - 1)], out = []; for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t, f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3); out.push([f(0), f(1)]); } } out.push(p[N - 1]); return out; };
const tubeR = (axis, ws, k = 4) => { const d = crS(axis, k), N = d.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = d[Math.max(0, i - 1)], b = d[Math.min(N - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m; const x = i / (N - 1) * (ws.length - 1), q = Math.min(ws.length - 2, Math.floor(x)), hw = lerp(ws[q], ws[q + 1], x - q) / 2; A.push([d[i][0] - ty * hw, d[i][1] + tx * hw]); B.push([d[i][0] + ty * hw, d[i][1] - tx * hw]); } return { A, B, d }; };
const limb = (axis, ws, fill, w = 3, o = {}) => { const { A, B } = tubeR(axis, ws, o.k || 3); return clo([...A, ...B.reverse()], fill, { w, pat: o.pat, ten: 0.9 }); };

// ---- IDLE LIFE (hash-seeded, a function of the clip time only): a blink that closes and opens over 6 frames (now and then a
// double), eye darts that jump and settle, breath, a slow head turn and nod, a slow weight shift, cloth / hair sway with a lag
function idle(seed) {
  const p = 3.3 + 1.8 * h2(seed, 1), tp = TT + h2(seed, 2) * p, tb = tp % p, cyc = Math.floor(tp / p), bk = (x) => (x < 0 || x > 0.2 ? 0 : x < 0.05 ? x / 0.05 : x < 0.11 ? 1 : 1 - (x - 0.11) / 0.09);
  const blink = Math.max(bk(tb), h2(seed, cyc, 9) < 0.22 ? bk(tb - 0.3) : 0), td = (TT + h2(seed, 4) * 2) / 1.9, k = Math.floor(td), f = ease(clamp((td - k) / 0.07)), dj = (i, c) => h2(seed, i, c) - 0.5;
  return { blink, blinkSlow: h2(seed, cyc, 8) < 0.5 ? bk(tb) : 0, breath: Math.sin(2 * PI * TT / (3.4 + 0.8 * h2(seed, 3)) + seed), sway: Math.sin(TT * 1.1 + seed * 0.7), sway2: Math.sin(TT * 1.1 + seed * 0.7 - 0.9),
    dart: [lerp(dj(k - 1, 5), dj(k, 5), f) * 0.34, lerp(dj(k - 1, 6), dj(k, 6), f) * 0.14], turn: 0.07 * Math.sin(TT * 0.43 + seed * 1.3) + 0.03 * Math.sin(TT * 1.07 + seed), nod: Math.sin(TT * 0.61 + seed * 0.37), shift: Math.sin(TT * 0.37 + seed * 0.9) };
}
// a face's e with the idle life folded in (an explicit e.blink wins; o.still = the preacher's odd stillness: breath and a rare blink only)
const lifeE = (seed, e = {}, o = {}) => { const L = idle(seed), lk = e.look || [0, 0]; if (o.still) return { ...e, back: o.back, blink: e.blink ?? L.blinkSlow, sway: 0, sway2: 0 };
  return { ...e, back: o.back, blink: e.blink ?? L.blink, look: [lk[0] + L.dart[0], lk[1] + L.dart[1]], sway: L.sway, sway2: L.sway2 }; };

// ---- THE CAST (Villisca, June 1912). hw / hh = half width / height of the head in card px (adults 1 : 6.1, the children
// 1 : 4.2-5); kid = roundness (bigger, lower eyes, a small nose, full cheeks); style = the hair; mous = the moustache
const HD = {
  josiah: { hw: 52, hh: 61, hair: "#3b2b22", style: "side", seed: 61300, iris: "#5a4028", mous: "full", sk: "#e9b791", jaw: 0.92, age: 1, browW: 1.15 },
  sarah: { hw: 48, hh: 58, hair: "#553021", style: "pin", seed: 61200, fem: 1, iris: "#4f7358", lipK: 0.5, jaw: 0.84, sk: "#f1c4a6", blush: 0.3, pouf: 0.13 },
  herman: { hw: 47, hh: 57, hair: "#5c3b25", style: "side", seed: 61610, kid: 0.6, iris: "#5a4028", blush: 0.3, freckles: 1, jaw: 0.92, lock: 1 },
  katherine: { hw: 46, hh: 56, hair: "#8a5530", style: "long", seed: 61510, kid: 0.7, fem: 1, iris: "#4f7358", blush: 0.36, jaw: 0.9, bow: "#c86a7a" },
  boyd: { hw: 45, hh: 55, hair: "#a37238", style: "cow", seed: 61620, kid: 0.85, iris: "#3f5f8a", blush: 0.36, freckles: 1, jaw: 0.94, cow: 0.7 },
  paul: { hw: 44, hh: 54, hair: "#d2a559", style: "cow", seed: 61630, kid: 1, iris: "#3f6f9a", blush: 0.42, jaw: 0.97, cow: 1, curl: 1 },
  lena: { hw: 47, hh: 57, hair: "#6e4a2a", style: "braids", seed: 61520, kid: 0.55, fem: 1, iris: "#5a4028", blush: 0.32, jaw: 0.9, bow: "#6a8ac0" },
  ina: { hw: 45, hh: 55, hair: "#c08e4e", style: "braids", seed: 61530, kid: 0.85, fem: 1, iris: "#4a7a9a", blush: 0.38, freckles: 1, jaw: 0.94, bow: "#e0a040", bangs: 1 },
  mary: { hw: 48, hh: 58, hair: "#b9b4ae", style: "pin", seed: 62010, fem: 1, iris: "#6a4a34", age: 2, sk: "#efc6a8", lipK: 0.3, jaw: 0.96, specs: 1, pouf: 0.05, lowBun: 1, blush: 0.2 },
  ross: { hw: 52, hh: 61, hair: "#5f4633", style: "side", seed: 61410, iris: "#3f566a", mous: "droop", sk: "#e0a680", jaw: 0.9, age: 1 },
  marshal: { hw: 53, hh: 62, hair: "#4a3a30", style: "hat", hat: "stetson", hatCol: "#5a5046", seed: 61710, iris: "#3f566a", mous: "handle", sk: "#e4aa86", jaw: 1.0, age: 1, browW: 1.3 },
  preacher: { hw: 44, hh: 59, hair: "#2b2325", style: "side", slick: 1, seed: 61810, iris: "#4a4a50", sk: "#eecbb0", jaw: 0.76, ears: 1.5, age: 0.5, browW: 0.75, nose: 1.15, mw: 0.24 },
  senator: { hw: 57, hh: 62, hair: "#e9e6df", style: "bald", seed: 61910, iris: "#4f5a6a", mous: "walrus", sk: "#f0bea2", jaw: 1.12, age: 2, browW: 1.4, browC: "#d8d4cc", blush: 0.25 },
  // townspeople (mid-ground; the same rig, simpler dress)
  manA: { hw: 51, hh: 61, hair: "#2b2125", style: "hat", hat: "bowler", hatCol: "#2e2a2e", seed: 62200, iris: "#3a2a20", mous: "full", sk: "#d99c76", jaw: 0.9 },
  manB: { hw: 50, hh: 61, hair: "#5c4231", style: "short", seed: 62310, iris: "#3f566a", sk: "#f0c4a2", jaw: 0.88 },
  womanA: { hw: 47, hh: 58, hair: "#8a8078", style: "pin", lowBun: 1, seed: 62400, fem: 1, iris: "#4a3020", sk: "#e8b08a", lipK: 0.5, jaw: 0.86, pouf: 0.1 },   // FIX 8: grey-brown low bun (was Sarah's bun); grey shawl, brown skirt, small dark hat in W_
  womanB: { hw: 47, hh: 58, hair: "#a8743a", style: "pin", seed: 62500, fem: 1, iris: "#4a6a8a", lipK: 0.5, jaw: 0.84, blush: 0.3, pouf: 0.12 },
  // FIX 8 + 12: more townspeople (each a different face + outfit; none shares Sarah's brown bun / high collar / dark violet skirt); the crowds pick from tm0-tm6 / tw0-tw4
  tm2: { hw: 50, hh: 61, hair: "#8a6a40", style: "hat", hat: "stetson", hatCol: "#7a6a54", seed: 62610, iris: "#4a3a2a", mous: "handle", sk: "#e8b896", jaw: 0.9 },
  tm3: { hw: 52, hh: 61, hair: "#b9b4ae", style: "side", seed: 62710, iris: "#4a5a6a", mous: "walrus", sk: "#efbf9c", jaw: 0.92, age: 2 },
  tm4: { hw: 51, hh: 61, hair: "#7a4a2a", style: "hat", hat: "bowler", hatCol: "#5a3a2a", seed: 62810, iris: "#3f566a", mous: "droop", sk: "#e0a680", jaw: 0.9 },
  tm5: { hw: 49, hh: 60, hair: "#1c1818", style: "short", seed: 62910, iris: "#3a2a20", sk: "#c98c66", jaw: 0.88 },
  tm6: { hw: 50, hh: 61, hair: "#c9a860", style: "short", seed: 63010, iris: "#4a6a8a", mous: "full", sk: "#f0c4a2", jaw: 0.9 },
  tw1: { hw: 47, hh: 58, hair: "#c9a24a", style: "pin", lowBun: 1, seed: 63110, fem: 1, iris: "#4a6a8a", lipK: 0.5, jaw: 0.84, blush: 0.3, pouf: 0.12, sk: "#f0c0a0" },
  tw2: { hw: 47, hh: 58, hair: "#a8442a", style: "pin", seed: 63210, fem: 1, iris: "#4a6a4a", lipK: 0.5, jaw: 0.86, pouf: 0.09, sk: "#f4cdb0", freckles: 1 },
  tw3: { hw: 48, hh: 58, hair: "#cfc8c0", style: "pin", lowBun: 1, seed: 63310, fem: 1, iris: "#6a4a34", lipK: 0.35, jaw: 0.95, pouf: 0.12, sk: "#efc6a8", age: 2 },
  tw4: { hw: 46, hh: 57, hair: "#1c1620", style: "pin", seed: 63410, fem: 1, iris: "#3a2a20", lipK: 0.6, jaw: 0.86, pouf: 0.1, sk: "#d99c76" },
};
export const TOWN_M = ["manA", "manB", "tm2", "tm3", "tm4", "tm5", "tm6"], TOWN_F = ["womanA", "womanB", "tw1", "tw2", "tw3", "tw4"];
// the skull: a soft egg (x in hw, y in hh; right half, crown -> chin). t = the turn -1..1 (+ = toward screen right): the
// cheek on the facing side flattens, the back of the skull swells on the other side, the chin swings with the face
const SKULL = [[0, -1.13], [0.5, -1.06], [0.87, -0.76], [1.0, -0.32], [0.99, 0.1], [0.9, 0.46], [0.7, 0.78], [0.36, 0.98]];
function skullPts(d, t = 0, pad = 0, yTop = 0) { const { hw, hh } = d, at = Math.abs(t), fs = Math.sign(t) || 1, jw = d.jaw ?? 0.88, R = [], Lf = [];
  for (let i = 0; i < SKULL.length; i++) for (const sd of [1, -1]) { if (i === 0 && sd < 0) continue; const [x0, y] = SKULL[i]; let x = x0 * (y > 0.3 ? lerp(1, jw, clamp((y - 0.3) / 0.5)) : 1);
    if (sd === fs) x *= y > -0.5 ? 1 - 0.13 * at : 1 - 0.04 * at; else x *= y < 0.3 ? 1 + 0.07 * at : 1;
    (sd > 0 ? R : Lf).push([sd * x * hw * (1 + pad) + (y > 0.6 ? t * hw * 0.15 * clamp((y - 0.6) / 0.4) : 0), y * hh * (1 + (y < 0 ? pad * 0.6 + yTop : 0))]); }
  return { R, Lf, chin: [t * hw * 0.16, hh * 1.03] }; }
const skullRing = (S) => [...S.R, S.chin, ...S.Lf.slice().reverse()];
const arcPts = (S, jL, jR = jL) => [...S.Lf.slice(0, jL).reverse(), ...S.R.slice(0, jR + 1)];   // crown arc from SKULL row jL on the left to row jR on the right
const hairCols = (c) => ({ D: mix(c, "#1a0a10", 0.4), L: mix(c, "#ffffff", 0.32) });
// a plait: a tapered tube with chevrons, a ribbon bow near its end and a loose tuft below (axis = points from the top down)
function braidS(axis, w, col, bow, seed) { const d = crS(axis, 6), N = d.length, cum = [0]; let len = 0; for (let i = 1; i < N; i++) { len += Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]); cum.push(len); }
  const at = (u) => { const L_ = clamp(u) * len; let i = 1; while (i < N - 1 && cum[i] < L_) i++; const f = (L_ - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); return [lerp(d[i - 1][0], d[i][0], f), lerp(d[i - 1][1], d[i][1], f)]; };
  const nb = Math.max(4, Math.round(len / (w * 0.62))), tip = at(1), tp = at(0.96), ta = Math.atan2(tip[1] - tp[1], tip[0] - tp[0]) - PI / 2;
  let s = blob([[-w * 0.3, -w * 0.3], [w * 0.3, -w * 0.3], [w * 0.14, w * 0.62], [-w * 0.14, w * 0.62]].map((p) => rot2(p, ta)).map((p) => [p[0] + tip[0], p[1] + tip[1]]), col, 2);
  for (let j = nb - 1; j >= 0; j--) { const u = (j + 0.5) / nb, c = at(u), a0 = at(u - 0.03), a1 = at(u + 0.03), ang = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]) - PI / 2, k = lerp(1, 0.74, u), sg = j % 2 ? 1 : -1;
    s += blob(ell(sg * w * 0.07, 0, w * 0.55 * k, w * 0.4 * k, 8).map((p) => rot2(p, ang + sg * 0.44)).map((p) => [p[0] + c[0], p[1] + c[1]]), col, 1.9); }
  if (bow) { const e = at(0.88); s += [-1, 1].map((sd) => blob([[e[0], e[1]], [e[0] + sd * w * 1.15, e[1] - w * 0.7], [e[0] + sd * w * 1.35, e[1] + w * 0.2], [e[0] + sd * w * 0.9, e[1] + w * 0.65]], bow, 2.2)).join("") + circ(e[0], e[1], w * 0.3, mix(bow, "#000000", 0.2), ` stroke="${PAL.ink}" stroke-width="${LW(1.6)}"`); }
  return s; }
// a ribbon bow (two loops, two tails, a knot) at (x, y), size r
const bowS = (x, y, r, col, sw = 0) => [-1, 1].map((sd) => blob([[x, y], [x + sd * r * 0.9, y - r * 0.75 + sd * sw], [x + sd * r * 1.45, y - r * 0.1 + sd * sw], [x + sd * r * 0.95, y + r * 0.5]], col, 2.4) + lnS([[x + sd * r * 0.3, y - r * 0.05], [x + sd * r * 0.95, y - r * 0.15 + sd * sw]], 1.4, mix(col, "#000000", 0.35), 0.6)
  + blob([[x + sd * r * 0.1, y + r * 0.1], [x + sd * r * 0.55, y + r * 0.95 + sw], [x + sd * r * 0.2, y + r * 1.1 + sw]], mix(col, "#000000", 0.1), 2)).join("") + circ(x, y, r * 0.28, mix(col, "#000000", 0.18), ` stroke="${PAL.ink}" stroke-width="${LW(1.8)}"`);
// the felt hats (front and back the same): the marshal's wide soft brim with a creased crown, a townsman's bowler
function hatF(d, t, back) { const { hw, hh } = d, c = d.hatCol || "#4a4038", cD = mix(c, "#0a0810", 0.4), cx = t * hw * 0.12, by = -hh * 0.6; let s = "";
  if (d.hat === "bowler") { s += blob([[cx - hw * 1.0, by], [cx - hw * 0.98, by - hh * 0.62], [cx - hw * 0.6, by - hh * 1.06], [cx, by - hh * 1.16], [cx + hw * 0.6, by - hh * 1.06], [cx + hw * 0.98, by - hh * 0.62], [cx + hw * 1.0, by]], c, 3);
    s += blob([[cx - hw * 1.0, by - hh * 0.03], [cx - hw * 0.98, by - hh * 0.24], [cx, by - hh * 0.3], [cx + hw * 0.98, by - hh * 0.24], [cx + hw * 1.0, by - hh * 0.03], [cx, by - hh * 0.08]], cD, 2);
    s += blob([[cx - hw * 1.36, by - hh * 0.08], [cx - hw * 0.8, by + hh * 0.07], [cx, by + hh * 0.12], [cx + hw * 0.8, by + hh * 0.07], [cx + hw * 1.36, by - hh * 0.08], [cx + hw * 0.9, by - hh * 0.03], [cx, by - hh * 0.02], [cx - hw * 0.9, by - hh * 0.03]], c, 2.8);
    return s + lnS([[cx - hw * 0.5, by - hh * 0.98], [cx - hw * 0.1, by - hh * 1.08]], 3, mix(c, "#ffffff", 0.3), 0.5); }
  s += blob([[cx - hw * 1.0, by], [cx - hw * 0.94, by - hh * 0.7], [cx - hw * 0.72, by - hh * 1.14], [cx - hw * 0.3, by - hh * 1.2], [cx, by - hh * 1.08], [cx + hw * 0.3, by - hh * 1.2], [cx + hw * 0.72, by - hh * 1.14], [cx + hw * 0.94, by - hh * 0.7], [cx + hw * 1.0, by]], c, 3);
  s += lnS([[cx, by - hh * 1.06], [cx + hw * 0.04, by - hh * 0.74]], 2, cD, 0.6) + blob([[cx - hw * 1.0, by - hh * 0.03], [cx - hw * 0.97, by - hh * 0.26], [cx, by - hh * 0.32], [cx + hw * 0.97, by - hh * 0.26], [cx + hw * 1.0, by - hh * 0.03], [cx, by - hh * 0.09]], cD, 2);
  s += blob([[cx - hw * 1.86, by - hh * 0.2], [cx - hw * 1.2, by + hh * 0.06], [cx, by + hh * (back ? 0.02 : 0.16)], [cx + hw * 1.2, by + hh * 0.06], [cx + hw * 1.86, by - hh * 0.2], [cx + hw * 1.1, by - hh * 0.08], [cx, by - hh * 0.04], [cx - hw * 1.1, by - hh * 0.08]], mix(c, "#ffffff", 0.06), 3);
  return s + lnS([[cx - hw * 1.5, by - hh * 0.1], [cx - hw * 0.7, by + hh * 0.04]], 2.4, mix(c, "#ffffff", 0.3), 0.45); }
// one eye, front or 3/4 (xs = its x squeeze): the white, a big coloured iris with a pupil and two catch-lights, the lid's
// shadow on the eyeball, a firm upper lid, a faint lower one, lashes for the women and girls; closed = one soft arc
function eyeF(cx, cy, r, xs, e, d, sd) { const sh = e.shock || 0, bl = clamp(e.blink || 0), lid = clamp(e.lid ?? 0.12, -0.4, 1), open = clamp((1 - 0.72 * lid) * (1 + 0.3 * sh) * (1 - bl), 0, 1.45), rx = r * 1.12 * xs, ry = r * 0.84 * open, lk = e.look || [0, 0], skD = mix(d.sk || SK, "#7a3a50", 0.45);
  if (open < 0.18) { let s = lnS([[cx - rx, cy + r * 0.02], [cx - rx * 0.45, cy + r * 0.3], [cx + rx * 0.45, cy + r * 0.3], [cx + rx, cy + r * 0.02]], 2.6);
    if (d.fem) for (const k of [0.5, 0.9]) s += lnS([[cx + sd * rx * k, cy + r * (0.3 - 0.26 * k * k)], [cx + sd * rx * (k + 0.2), cy + r * (0.52 - 0.3 * k)]], 1.5);
    return s; }
  const id = uid("ey"), wy = cy + r * 0.04, ir = r * (0.6 - 0.1 * sh), ix = cx + clamp(lk[0], -1.2, 1.2) * Math.max(0, rx - ir * 0.72) * 0.9, iy = wy + clamp(lk[1], -1, 1) * r * 0.3 + ry * 0.06;
  let s = `<clipPath id="${id}"><ellipse cx="${n(cx)}" cy="${n(wy)}" rx="${n(rx)}" ry="${n(ry)}"/></clipPath>` + elp(cx, wy, rx, ry, "#fbf7ee");
  s += `<g clip-path="url(#${id})">` + circ(ix, iy, ir, d.iris || "#5a4028") + circ(ix, iy, ir * 0.5, "#1a1014") + elp(cx, wy - ry * 1.02, rx * 1.15, ry * 0.42, "#5a4468", OP(0.25)) + circ(ix - ir * 0.36, iy - ir * 0.4, ir * 0.3, "#ffffff") + circ(ix + ir * 0.32, iy + ir * 0.38, ir * 0.13, "#ffffff", OP(0.75)) + "</g>";
  s += lnS([[cx - rx * 1.07, wy + ry * 0.14], [cx - rx * 0.64, wy - ry * 0.8], [cx, wy - ry * 1.03], [cx + rx * 0.64, wy - ry * 0.8], [cx + rx * 1.07, wy + ry * 0.14]], 3) + lnS([[cx - rx * 0.8, wy + ry * 0.7], [cx, wy + ry * 1.02], [cx + rx * 0.8, wy + ry * 0.7]], 1.3, skD, 0.75);
  if (d.fem) for (const k of [0.62, 0.95]) s += lnS([[cx + sd * rx * k, wy - ry * (1.0 - 0.6 * k * k)], [cx + sd * rx * (k + 0.22), wy - ry * (1.25 - 0.5 * k)]], 1.5);
  return s; }
// a brow: one tapered soft shape. e.brow > 0 = worried (the inner end rises), < 0 = a frown (the inner end drops)
function browF(cx, cy, r, xs, sd, e, d) { const b = clamp(e.brow || 0, -1, 1), sh = e.shock || 0, th = r * 0.3 * (d.browW || (d.kid ? 0.62 : d.fem ? 0.66 : 1)), w = r * 1.3 * xs, y0 = cy - r * (1.72 + 0.3 * Math.max(0, b) + 0.4 * sh + (d.kid || 0) * 0.1);
  const xi = cx - sd * w * 0.92, xo = cx + sd * w * 1.08, yi = y0 - b * r * 0.42, yo = y0 + b * r * 0.26 + r * 0.14, ym = y0 - r * 0.2 + Math.min(0, b) * r * 0.1, c = d.browC || mix(d.hair, "#1a0a10", d.fem || d.kid ? 0.25 : 0.45);
  return blob([[xi, yi - th * 0.5], [cx, ym - th * 0.55], [xo, yo], [cx, ym + th * 0.45], [xi, yi + th * 0.55]], c, 0); }
// the mouth (xs = [near, far] x squeezes in a 3/4): line | smile | open (talking, teeth and tongue) | o | tight | grin | sleep
function mouthF(mx, my, d, e, xn, xf, fs) { const { hw, hh } = d, m = e.mouth || "line", w0 = hw * (d.mw || 0.3), X = (k) => mx + k * w0 * (k * fs > 0 ? xf : xn), sk = d.sk || SK, lip = mix(sk, "#a9485a", d.lipK ?? (d.kid ? 0.3 : 0.2)), dark = "#5c1c26"; let s = "";
  if (m === "open" || m === "grin" || m === "o") { const o_ = m === "o", wk = o_ ? 0.48 : m === "grin" ? 1.1 : 0.82, top = my - hh * (o_ ? 0.07 : 0.03), bot = my + hh * (o_ ? 0.15 : m === "grin" ? 0.13 : 0.17), id = uid("mo");
    const P = o_ ? [[X(-wk), my + hh * 0.04], [X(-wk * 0.7), top], [X(0), top - hh * 0.02], [X(wk * 0.7), top], [X(wk), my + hh * 0.04], [X(wk * 0.7), bot], [X(0), bot + hh * 0.02], [X(-wk * 0.7), bot]] : [[X(-wk), top - hh * (m === "grin" ? 0.03 : 0)], [X(-wk * 0.4), top + hh * 0.012], [X(wk * 0.4), top + hh * 0.012], [X(wk), top - hh * (m === "grin" ? 0.03 : 0)], [X(wk * 0.62), bot - hh * 0.03], [X(0), bot], [X(-wk * 0.62), bot - hh * 0.03]], dd = bzD(P);
    s += `<clipPath id="${id}"><path d="${dd}"/></clipPath><path d="${dd}" fill="${dark}"/><g clip-path="url(#${id})">` + (o_ ? "" : `<rect x="${n(X(-wk))}" y="${n(top - hh * 0.06)}" width="${n(X(wk) - X(-wk))}" height="${n(hh * (m === "grin" ? 0.12 : 0.1))}" fill="#fbf6ea"/>`) + elp(X(0.05), bot + hh * 0.02, w0 * wk * 0.6, hh * 0.085, "#d06a72") + "</g>";
    return s + `<path d="${dd}" fill="none" stroke="${o_ ? mix(lip, "#5a1a22", 0.35) : PAL.ink}" stroke-width="${DW(o_ ? 3.2 : 2.4)}" stroke-linejoin="round"/>` + (o_ ? "" : lnS([[X(-wk * 0.45), bot + hh * 0.045], [X(0), bot + hh * 0.06], [X(wk * 0.45), bot + hh * 0.045]], 1.4, mix(sk, "#7a3a50", 0.45), 0.6)); }
  const sm = m === "smile" ? 1 : m === "tight" ? -0.5 : m === "sleep" ? 0.15 : 0.22, wk = m === "tight" ? 0.72 : m === "smile" ? 1.08 : 0.9, cy_ = my + hh * 0.012 * (sm > 0 ? 1 + sm : 0.3), ey_ = my - hh * 0.045 * sm;
  if (d.fem || d.kid) s += blob([[X(-wk * 0.8), cy_ - hh * 0.005], [X(-wk * 0.3), cy_ - hh * 0.03], [X(0), cy_ - hh * 0.018], [X(wk * 0.3), cy_ - hh * 0.03], [X(wk * 0.8), cy_ - hh * 0.005], [X(wk * 0.4), cy_ + hh * 0.055], [X(-wk * 0.4), cy_ + hh * 0.055]], lip, 0, OP(d.kid && !d.lipK ? 0.55 : 0.85));
  s += lnS([[X(-wk), ey_], [X(-wk * 0.45), cy_], [X(wk * 0.45), cy_], [X(wk), ey_]], m === "tight" ? 2.8 : 2.4, mix(PAL.ink, "#6a2a30", 0.25));
  if (m === "smile") s += lnS([[X(-wk * 1.12), ey_ - hh * 0.035], [X(-wk * 1.2), ey_ + hh * 0.01]], 1.5, mix(sk, "#7a3a50", 0.5), 0.7) + lnS([[X(wk * 1.12), ey_ - hh * 0.035], [X(wk * 1.2), ey_ + hh * 0.01]], 1.5, mix(sk, "#7a3a50", 0.5), 0.7);
  if (m === "sleep") s += elp(X(0), cy_ + hh * 0.02, w0 * 0.3, hh * 0.026 * (e.part ?? 1), dark, OP(0.7));
  return s + lnS([[X(-0.36), my + hh * 0.105], [X(0), my + hh * 0.12], [X(0.36), my + hh * 0.105]], 1.3, mix(sk, "#7a3a50", 0.45), 0.5); }
// the moustaches of 1912: full (Josiah), droop (Ross), handle (the marshal), walrus (the senator)
function mousF(mx, my, d, xn, xf, fs) { const { hw, hh } = d, w = hw * 0.3, k = d.mous, c = k === "walrus" ? "#e4e0d8" : mix(d.hair, "#1a0a10", 0.15), X = (q) => mx + q * w * (q * fs > 0 ? xf : xn), { D } = hairCols(c);
  const H_ = { full: [[0, -0.2], [0.8, -0.19], [1.5, -0.07], [1.66, 0.03], [1.0, 0.0], [0.35, -0.04], [0, -0.07]], droop: [[0, -0.2], [0.8, -0.18], [1.45, -0.04], [1.6, 0.15], [1.1, 0.04], [0.4, -0.03], [0, -0.07]], handle: [[0, -0.21], [0.8, -0.21], [1.5, -0.1], [1.92, -0.2], [1.6, 0.0], [0.5, -0.02], [0, -0.06]], walrus: [[0, -0.23], [0.9, -0.21], [1.62, -0.03], [1.72, 0.14], [1.05, 0.1], [0.42, 0.05], [0, 0.02]] }[k] || [];
  if (!H_.length) return ""; const P = [...H_.map(([x, y]) => [X(x), my + y * hh]), ...H_.slice(1, -1).reverse().map(([x, y]) => [X(-x), my + y * hh])];
  let s = blob(P, c, 2.4); for (const sd of [-1, 1]) for (const q of [0.5, 1.0]) s += lnS([[X(sd * q * 0.5), my + (H_[0][1] + 0.05) * hh], [X(sd * (q + 0.35)), my + (H_[3][1] - 0.07) * hh]], 1.3, D, 0.6);
  return s; }
// THE HEAD, front and 3/4 (e.turn -1..1; beyond 0.86 it is the profile head, e.back = from behind). Origin = the middle of
// the skull, the chin at +1.03 hh. e: mouth, look [x, y], lid, brow, blink 0..1, shock, turn, back, sway, hang (the head's
// tilt in degrees, so braids and long hair stay plumb)
// draft-3 HAIR LAYERS (Jonny 2 Dec: "the hair is in front of the neck"): a head is drawn in three layers. back = the hair mass that hangs BEHIND the
// neck and shoulders (long hair, a bun, a lock): draw it BEFORE the neck and body. mid = plaits that hang in front of the shoulders: after the body,
// under the face, starting at the sides of the head. face = ear, skull, face, front hair (forehead down to the brow line, the outer 15 % of the
// face at the sides) and what sits on top. head() = back + mid + face for callers that draw a head alone.
export const headL = (who, e = {}) => { const d = HD[who]; if (!d) return { back: "", mid: "", face: "" }; if (e.prof) return headSideL(who, e); if (e.back) return headBackL(who, e);
  const t0 = clamp(e.turn || 0, -1.2, 1.2); if (Math.abs(t0) > 0.86) { const F = headSideL(who, { ...e, look: e.look ? [e.look[0] * Math.sign(t0), e.look[1]] : undefined, hang: (e.hang || 0) * Math.sign(t0) }), fl = (x) => (x ? `<g transform="scale(${t0 < 0 ? -1 : 1},1)">${x}</g>` : ""); if (HC.on && HC.cur && t0 < 0) HC.cur.flip = true; return { back: fl(F.back), mid: fl(F.mid), face: fl(F.face) }; }
  return headF(who, e, d, t0); };
export const head = (who, e = {}) => { const L = headL(who, e); return L.back + L.mid + L.face; };
// the head-check collector (storyboards/series/crime/villisca/vl-headcheck.mjs): off in every render, never changes a picture. When on,
// the head functions leave their skull ring, front-hair shapes, plaits and face boxes in HC.cur and fig() / sideFig() / sleeper() push a
// record with the head's transform and the neck they drew.
export const HC = { on: false, old: false, rec: [], cur: null, tag: "" };   // old = draw the hair mass after the body as in draft 2 (the headcheck "before" count)
function headF(who, e, d, t0) {
  const FP = [], BR = [], BKP = [], bkb = (pts, ...a) => { if (HC.on) BKP.push(pts); return blob(pts, ...a); }, frb = (pts, ...a) => { if (HC.on) FP.push(pts); return blob(pts, ...a); }, brd = (axis, ...a) => { if (HC.on) BR.push(axis); return braidS(axis, ...a); };
  const t = t0, at = Math.abs(t), fs = Math.sign(t) || 1, { hw, hh } = d, kid = d.kid || 0, sk = d.sk || SK, skS = mix(sk, "#a0506a", 0.3), skD = mix(sk, "#7a3a50", 0.45), hair = d.hair, { D: hD, L: hL } = hairCols(hair), seed = d.seed, st = e.night && d.style === "pin" ? "nightplait" : d.style, bowC = e.night ? null : d.bow;
  const tx = t * hw * 0.3, xF = 1 - 0.42 * at, xN = 1 - 0.1 * at, fx = (x) => tx + x * (x * fs > 0 ? xF : xN), xs = (sd) => (sd === fs ? xF : xN), S = skullPts(d, t), ring = skullRing(S), sw = e.sway || 0, sw2 = e.sway2 ?? sw, hsh = Math.tan((e.hang || 0) * PI / 180);
  const hg = ([x, y]) => [x + Math.max(0, y - hh * 0.2) * hsh + sw2 * 3 * clamp((y - hh * 0.6) / (hh * 1.6)), y];
  const ey = hh * (0.04 + 0.07 * kid), ex = hw * 0.42, er = hw * (0.2 + 0.03 * kid), ny = hh * (0.37 + 0.03 * kid), my = hh * (0.64 + 0.02 * kid); let bk = "", bk0 = "", s = "", fr = "", top = "";
  const O = (pad, yT, jL, jR = jL) => arcPts(skullPts(d, t, pad, yT), jL, jR), jA = (sd) => (at > 0.25 && sd !== fs ? 4 : 3), yE = (sd) => (at > 0.25 && sd !== fs ? 0.12 : -0.05), Hm = (pts) => pts.map(([x, y]) => [fx(x * hw), y * hh]), row = (Sx, sd, i) => (sd > 0 ? Sx.R[i] : Sx.Lf[i - 1]);
  // draft-3: front hair stays above the brow line and in the outer 15 % of the face width at each side (a hairline point inside the face band moves out sideways, or up to the brow line)
  const browY = ey - er * 1.5, rowE = (y) => { const xs_ = []; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a_ = ring[i], b_ = ring[j]; if ((a_[1] > y) !== (b_[1] > y)) xs_.push(a_[0] + ((y - a_[1]) * (b_[0] - a_[0])) / (b_[1] - a_[1])); } return xs_.length ? [Math.min(...xs_), Math.max(...xs_)] : null; };
  const bandAt = (y) => { const re = rowE(y); if (!re) return null; const W = re[1] - re[0]; return { lo: re[0] + 0.12 * W, hi: re[1] - 0.12 * W, xc: (re[0] + re[1]) / 2, W }; };
  const clampPx = (pts) => { const q = pts.map(([x, y]) => { if (y <= browY - 2) return [x, y]; const B = bandAt(y); if (!B) return [x, y]; return x > B.lo && x < B.hi ? (Math.abs(x - B.xc) > B.W * 0.28 ? [x < B.xc ? B.lo : B.hi, y] : [x, browY - 2]) : [x, y]; }), o = [];
    q.forEach((p, i) => { o.push(p); const nx = q[i + 1]; if (nx && (p[1] > browY - 2) !== (nx[1] > browY - 2)) { const B = bandAt(browY - 2), u = (browY - 2 - p[1]) / (nx[1] - p[1]), xm = p[0] + (nx[0] - p[0]) * u; if (B && xm > B.lo && xm < B.hi) o.push([xm < B.xc ? B.lo : B.hi, browY - 2]); } }); return o; }, Hc = (pts) => clampPx(Hm(pts));
  const strands = (us, y0, y1) => us.map((u) => lnS(Hm([[u * 0.45, y0], [u * 0.8, lerp(y0, y1, 0.6)], [u * 0.96, y1]]), 1.5, hD, 0.45)).join("");
  const sweep = (hl, f) => lnS(Hc(hl).slice(1, -1).map(([x, y]) => [lerp(x, tx * 0.6, f * 0.55), lerp(y, -hh * 1.08, f)]), 1.5, hD, 0.5);
  const bun = (x, y, r) => blob(ell(x, y, r, r * 0.92, 8), hair, 2.8) + lnS([[x - r * 0.5, y + r * 0.15], [x - r * 0.15, y - r * 0.45], [x + r * 0.45, y - r * 0.2], [x + r * 0.2, y + r * 0.3]], 1.5, hD, 0.6);
  const earR = d.ears || 1, ear = (sd) => { const near = sd !== fs || at < 0.02, x = sd * hw * (near ? 0.99 - 0.3 * at : 0.99 - 0.16 * at), kx = near ? 1 + 0.25 * at : Math.max(0, 1 - 2.4 * at); if (kx < 0.2) return ""; const rx = hw * 0.15 * earR * kx, ry = hh * 0.2 * earR, cy = hh * 0.14;
    return blob([[x - sd * rx * 0.5, cy - ry], [x + sd * rx, cy - ry * 0.8], [x + sd * rx * 1.08, cy - ry * 0.1], [x + sd * rx * 0.55, cy + ry], [x - sd * rx * 0.5, cy + ry * 0.7]], sd > 0 ? mix(sk, skS, 0.45) : sk, 2.6) + lnS([[x + sd * rx * 0.1, cy - ry * 0.5], [x + sd * rx * 0.6, cy - ry * 0.3], [x + sd * rx * 0.42, cy + ry * 0.3]], 1.4, skD, 0.7); };
  // ---- the hair by style: bk = behind the skull, fr = over the forehead, top = hat / bow
  if (st === "bald" || st === "hat") { const S5 = skullPts(d, t, st === "bald" ? 0.035 : 0.05); for (const sd of [-1, 1]) { const r2 = row(S5, sd, 2), r3 = row(S5, sd, 3), nr = sd !== fs ? at : 0, bald = st === "bald";
      fr += frb([bald ? [lerp(r2[0], r3[0], 0.88), lerp(r2[1], r3[1], 0.88)] : r2, r3, row(S5, sd, 4), ...Hc(bald ? [[sd * 0.97, 0.08], [sd * (0.95 - 0.1 * nr), -0.12], [sd * (0.95 - 0.08 * nr), -0.34]] : [[sd * 0.92, 0.1], [sd * 0.8, -0.3], [sd * 0.72, -0.66]])], hair, 2.6) + (bald ? "" : lnS(Hm([[sd * 0.9, -0.5], [sd * 0.88, -0.05]]), 1.3, hD, 0.45)); }
    if (st === "bald") for (let i = 0; i < 4; i++) fr += lnS(Hm([[-0.62 + i * 0.06, -0.8 - i * 0.03], [-0.1 + i * 0.05, -1.0 - i * 0.02], [0.5 + i * 0.05, -0.86 - i * 0.03]]), 1.5, mix(hair, "#7a7480", 0.5), 0.75); else top = hatF(d, t, false); }
  else if (st === "pin") { const pf = d.pouf ?? 0.1, bx = -t * hw * 0.3, hl = [[1.0 + pf * 0.3, yE(1)], [0.9, -0.32], [0.6, -0.6], [0.22, -0.74], [0, -0.7], [-0.22, -0.74], [-0.6, -0.6], [-0.9, -0.32], [-(1.0 + pf * 0.3), yE(-1)]];
    bk0 += d.lowBun ? bun(bx, -hh * 1.12, hw * 0.34) : bun(bx, -hh * 1.26, hw * 0.5);
    fr += frb([...O(pf, 0.05, jA(-1), jA(1)), ...Hc(hl)], hair, 3) + sweep(hl, 0.35) + sweep(hl, 0.7) + lnS(O(pf - 0.04, 0.03, 2).slice(1, 4), 4, hL, 0.3);
    if (d.lowBun) { fr += lnS(Hm([[0, -0.7], [0.01, -1.08]]), 1.6, hD, 0.7); for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6 * 2 - 1; fr += lnS(Hm([[u * 0.75, -0.62 + 0.2 * u * u], [u * 0.5, -1.0]]), 1.6, "#ffffff", 0.5); } } }
  else if (st === "long") { const hl = [[0.98, 0.1], [0.92, -0.3], [0.62, -0.52], [0.2, -0.42], [-0.3, -0.58], [-0.7, -0.5], [-0.92, -0.3], [-0.98, 0.1]], L_ = [[1.2, 0.9], [1.26, 1.8], [0.86, 2.1], [0.3, 1.96], [-0.3, 2.0], [-0.86, 2.1], [-1.26, 1.8], [-1.2, 0.9]].map(([x, y]) => hg([x * hw - t * hw * 0.2, y * hh]));
    bk0 += bkb([...O(0.1, 0.05, 4), ...L_], mix(hair, "#1a0a10", 0.12), 3) + [-0.9, -0.45, 0.45, 0.9].map((u) => lnS([hg([u * hw, hh * 0.5]), hg([u * hw * 1.1, hh * 1.3]), hg([u * hw * 1.05, hh * 1.95])], 1.5, hD, 0.5)).join("");
    fr += frb([...O(0.07, 0.04, 4), ...Hc(hl)], hair, 3) + strands([-0.75, -0.35, 0.15, 0.55, 0.85], -1.0, -0.56) + lnS(O(0.02, 0.02, 2).slice(1, 4), 4, hL, 0.3); if (!e.night) top = bowS(tx * 0.4 - fs * hw * 0.25 * at + hw * 0.3, -hh * 1.12, hw * 0.46, d.bow || "#c86a7a", sw * 1.5); }
  else if (st === "nightplait") { const hl = [[0.98, 0.1], [0.9, -0.3], [0.6, -0.6], [0.22, -0.74], [0, -0.7], [-0.22, -0.74], [-0.6, -0.6], [-0.9, -0.3], [-0.98, 0.1]];
    bk += brd([hg([-hw * 0.9, hh * 0.2]), hg([-hw * 0.86, hh * 0.95]), hg([-hw * 0.96, hh * 1.7]), hg([-hw * 1.0, hh * 2.4])], hw * 0.4, hair, null, seed);
    fr += frb([...O(0.07, 0.04, 4), ...Hc(hl)], hair, 3) + sweep(hl, 0.35) + sweep(hl, 0.7) + lnS(O(0.02, 0.02, 2).slice(1, 4), 4, hL, 0.3); }
  else if (st === "braids") { const hl = d.bangs ? [[0.84, 0.44], [0.87, 0.05], [0.88, -0.3], [0.6, -0.42], [0.25, -0.36], [-0.1, -0.42], [-0.5, -0.36], [-0.88, -0.3], [-0.87, 0.05], [-0.84, 0.44]] : [[0.84, 0.44], [0.88, 0.05], [0.88, -0.32], [0.55, -0.6], [0.12, -0.78], [0, -0.86], [-0.12, -0.78], [-0.55, -0.6], [-0.88, -0.32], [-0.88, 0.05], [-0.84, 0.44]];
    for (const sd of [-1, 1]) { const far = sd === fs && at > 0.02, k = far ? 1 - 0.5 * at : 1 + 0.08 * at; const ly = e.lay || 0, lw = (v, w_) => lerp(v, w_, ly); bk += brd([hg([sd * hw * 0.98 * k, hh * 0.44]), hg([lw(sd * hw * 0.97 * k, sd * hw * 1.25 * k), lw(hh * 0.95, hh * 0.72)]), hg([lw(sd * hw * 1.0 * k, sd * hw * 1.8 * k), lw(hh * 1.6, hh * 0.98)]), hg([lw(sd * hw * 1.02 * k, sd * hw * 2.4 * k), lw(hh * 2.25, hh * 1.2)])], hw * 0.33, hair, bowC, seed + sd); }   // e.lay 0..1 (S03b, FIX 10): the plaits lie out across the pillow instead of hanging plumb
    fr += frb([...O(0.05, 0.03, 5), ...Hc(hl)], hair, 3) + (d.bangs ? strands([-0.8, -0.45, -0.1, 0.25, 0.6, 0.85], -0.98, -0.5) : sweep(hl.slice(2, -2), 0.4) + sweep(hl.slice(2, -2), 0.75)) + lnS(Hm([[0, d.bangs ? -0.5 : -0.86], [0.01, -1.1]]), 1.6, hD, 0.7) + lnS(O(0.0, 0.01, 2).slice(1, 4), 4, hL, 0.3); }
  else { const hl = st === "side" ? (d.slick ? [[0.95, 0.04], [0.88, -0.4], [0.56, -0.7], [0.1, -0.8], [-0.34, -0.9], [-0.6, -0.68], [-0.88, -0.42], [-0.95, 0.04]] : d.lock ? [[0.95, 0.04], [0.9, -0.36], [0.62, -0.5], [0.3, -0.4], [-0.05, -0.56], [-0.36, -0.84], [-0.62, -0.6], [-0.88, -0.4], [-0.95, 0.04]] : [[0.95, 0.04], [0.88, -0.4], [0.58, -0.62], [0.1, -0.7], [-0.34, -0.88], [-0.6, -0.64], [-0.88, -0.4], [-0.95, 0.04]])
      : st === "cow" ? [[0.96, 0.06], [0.9, -0.3], [0.62, -0.44], [0.36, -0.3], [0.06, -0.48], [-0.26, -0.32], [-0.58, -0.46], [-0.9, -0.3], [-0.96, 0.06]] : [[0.95, 0.02], [0.86, -0.44], [0.45, -0.72], [0, -0.76], [-0.45, -0.72], [-0.86, -0.44], [-0.95, 0.02]];
    fr += frb([...O(d.slick ? 0.035 : 0.06, d.slick ? 0.01 : 0.04, jA(-1), jA(1)), ...Hc(hl)], hair, 3) + (st === "cow" ? strands([-0.8, -0.45, -0.05, 0.35, 0.7], -1.0, -0.52) : sweep(hl, 0.35) + sweep(hl, 0.7)) + lnS(O(0.0, 0.01, 2).slice(st === "side" ? 2 : 1, 4), 4, hL, d.slick ? 0.45 : 0.3);
    if (st === "cow") { const cx = tx * 0.3 + hw * 0.1, k = d.cow || 0.7; bk0 += blob([[cx - hw * 0.24, -hh * 1.06], [cx - hw * 0.1 + sw * 2, -hh * (1.25 + 0.04 * k)], [cx + hw * 0.16 + sw * 4 * k, -hh * (1.28 + 0.1 * k)], [cx + hw * 0.1 + sw * 2, -hh * 1.2], [cx + hw * 0.3, -hh * 1.05]], hair, 2.8);
      if (d.curl) for (const u of [-0.7, -0.25, 0.3, 0.72]) fr += lnS(Hm([[u - 0.08, -0.52], [u, -0.4], [u + 0.1, -0.5]]), 1.5, hD, 0.5); } }
  // ---- ears, the skull, one soft gradient from the light side, the face
  if (st !== "braids") for (const sd of [-1, 1]) if (!(sd !== fs && at > 0.3)) s += ear(sd);
  { const gid = uid("fg"), rd = bzD(ring); s += `<linearGradient id="${gid}" x1="0" x2="1" y1="0" y2="0.3"><stop offset="0.42" stop-color="${skS}" stop-opacity="0"/><stop offset="1" stop-color="${skS}" stop-opacity="0.52"/></linearGradient><path d="${rd}" fill="${sk}"/><path d="${rd}" fill="url(#${gid})"/><path d="${rd}" fill="none" stroke="${PAL.ink}" stroke-width="${LW(3.2)}" stroke-linejoin="round"/>`; }
  if (d.stubble) s += blob([[fx(-hw * 0.74), hh * 0.42], [fx(-hw * 0.3), hh * 0.5], [fx(hw * 0.3), hh * 0.5], [fx(hw * 0.74), hh * 0.42], [fx(hw * 0.5), hh * 0.86], [tx * 0.5, hh * 0.98], [fx(-hw * 0.5), hh * 0.86]], "#5a4a52", 0, OP(0.13));
  for (const sd of [-1, 1]) { const bx = fx(sd * hw * 0.6), k = xs(sd); if (d.blush) s += elp(bx, hh * (0.4 + 0.02 * kid), hw * 0.24 * k, hh * 0.13, "#ec8078", OP(d.blush * 0.45)) + elp(bx, hh * (0.4 + 0.02 * kid), hw * 0.15 * k, hh * 0.08, "#ec8078", OP(d.blush * 0.6));
    if (d.freckles) { let fd = ""; for (let i = 0; i < 6; i++) fd += cp(fx(sd * hw * (0.36 + 0.36 * h2(seed, i, sd + 20))), hh * (0.27 + 0.16 * h2(seed, i, sd + 30)), 1.5); s += `<path d="${fd}" fill="#b06a48" opacity="0.6"/>`; } }
  for (const sd of [-1, 1]) { const cx = fx(sd * ex), k = xs(sd); s += eyeF(cx, ey, er, k, e, d, sd) + browF(cx, ey, er, k, sd, e, d);
    if (d.age) s += lnS([[cx - er * 0.8 * k, ey + er * 1.0], [cx, ey + er * 1.22], [cx + er * 0.8 * k, ey + er * 1.0]], 1.2, skD, 0.3 * Math.min(2, d.age));
    if (d.age >= 2) s += lnS([[cx + sd * er * 1.3 * k, ey - er * 0.2], [cx + sd * er * 1.7 * k, ey - er * 0.45]], 1.1, skD, 0.5) + lnS([[cx + sd * er * 1.3 * k, ey + er * 0.2], [cx + sd * er * 1.7 * k, ey + er * 0.4]], 1.1, skD, 0.5) + lnS([[fx(sd * hw * 0.2), ny + hh * 0.02], [fx(sd * hw * 0.37), my - hh * 0.08], [fx(sd * hw * 0.4), my + hh * 0.05]], 1.3, skD, 0.5); }
  if (d.age >= 2) s += lnS(Hm([[-0.4, -0.5], [0, -0.53], [0.4, -0.5]]), 1.2, skD, 0.4) + lnS(Hm([[-0.32, -0.4], [0, -0.43], [0.32, -0.4]]), 1.2, skD, 0.35);
  { const nx = fx(0) + t * hw * 0.14, nw = hw * (0.15 - 0.04 * kid) * (d.nose || 1) * (1 - 0.15 * at), bs = at > 0.12 ? fs : 1;
    s += elp(nx, ny - hh * 0.035, nw * 0.9, hh * 0.07, mix(sk, "#e07a6a", 0.22), OP(0.7)) + lnS([[nx + bs * nw * 0.4 - t * hw * 0.1, ey + er * 0.6], [nx + bs * nw * (0.8 + 0.3 * at), ny - hh * 0.14], [nx + bs * nw * 1.02, ny - hh * 0.045]], 1.6, skD, 0.3 + 0.55 * at);
    s += lnS([[nx - nw, ny - hh * 0.045], [nx - nw * 0.72, ny + hh * 0.028], [nx, ny + hh * 0.048], [nx + nw * 0.72, ny + hh * 0.028], [nx + nw, ny - hh * 0.045]], 2, mix(PAL.ink, skD, 0.4)); }
  { const mx = fx(0) + t * hw * 0.08; s += mouthF(mx, my, d, d.mous === "walrus" && (e.mouth || "line") !== "o" && e.mouth !== "open" ? { ...e, mouth: "line" } : e, xN, xF, fs); if (d.mous) s += mousF(mx, my - (d.mous === "walrus" ? 0 : hh * 0.02), d, xN, xF, fs); }
  if (d.specs) { for (const sd of [-1, 1]) { const cx = fx(sd * ex), k = xs(sd); s += `<ellipse cx="${n(cx)}" cy="${n(ey + er * 0.1)}" rx="${n(er * 1.5 * k)}" ry="${n(er * 1.42)}" fill="#ffffff" fill-opacity="0.16" stroke="#8a6a36" stroke-width="${DW(2.4)}"/>` + lnS([[cx + sd * er * 1.5 * k, ey], [fx(sd * hw * 0.96), ey - er * 0.2]], 1.8, "#8a6a36"); }
    s += lnS([[fx(-ex) + er * 1.5 * xs(-1), ey], [fx(0), ey - er * 0.35], [fx(ex) - er * 1.5 * xs(1), ey]], 2, "#8a6a36"); }
  if (HC.on) HC.cur = { view: "front", who, t, at, fs, hw, hh, ring, FP, BR, BKP, brW: hw * (st === "braids" ? 0.33 : 0.4), ey, er, ex, ny, my, nx: fx(0) + t * hw * 0.14, nw: hw * (0.15 - 0.04 * kid) * (d.nose || 1), mx: fx(0) + t * hw * 0.08, mw: hw * (d.mw || 0.3), fx0: fx(0), xF, xN, fx, st, bangs: !!d.bangs, flip: false, mouth: e.mouth || "line" };
  return { back: bk0, mid: bk, face: s + fr + (at > 0.3 && st !== "braids" ? ear(-fs) : "") + top };
}
// the back of the head; with e.turn a 3/4 back view: the cheek, the brow and the tip of the nose show past the hair
function headBackL(who, e = {}) { const d = HD[who], { hw, hh } = d, t = clamp(e.turn || 0, -1, 1), at = Math.abs(t), fs = Math.sign(t) || 1, sk = d.sk || SK, skS = mix(sk, "#a0506a", 0.3), skD = mix(sk, "#7a3a50", 0.45), hair = d.hair, { D: hD, L: hL } = hairCols(hair), st = d.style, sw = e.sway || 0, sw2 = e.sway2 ?? sw, hsh = Math.tan((e.hang || 0) * PI / 180), sx = -t * hw * 0.12;
  const hg = ([x, y]) => [x + Math.max(0, y - hh * 0.2) * hsh + sw2 * 3 * clamp((y - hh * 0.6) / (hh * 1.6)), y], Sh = ([x, y]) => [x + sx * (y < hh * 0.3 ? 1 : 0.4), y], O = (pad, yT, j) => arcPts(skullPts(d, 0, pad, yT), j).map(Sh), M = (pts) => pts.map(([x, y]) => Sh([x * hw, y * hh])); let s = "";
  if (at > 0.2) { const k = clamp((at - 0.2) / 0.6); s += blob([[fs * hw * 0.6, -hh * 0.4], [fs * hw * (0.92 + 0.06 * k), -hh * 0.3], [fs * hw * (0.98 + 0.1 * k), -hh * 0.02], [fs * hw * (1.0 + 0.24 * k), hh * 0.3], [fs * hw * (0.96 + 0.1 * k), hh * 0.46], [fs * hw * (0.94 + 0.08 * k), hh * 0.72], [fs * hw * 0.7, hh * 0.96], [fs * hw * 0.4, hh * 0.6]], sk, 2.8) + (k > 0.4 ? lnS([[fs * hw * (0.9 + 0.08 * k), -hh * 0.02], [fs * hw * (1.0 + 0.07 * k), hh * 0.02]], 2.4) + lnS([[fs * hw * (0.86 + 0.08 * k), -hh * 0.2], [fs * hw * (1.02 + 0.07 * k), -hh * 0.16]], 2.6, mix(hair, "#1a0a10", 0.4)) : ""); }
  const ear = (sd) => { const x = sd * hw * (sd === fs ? 1.0 - 0.42 * at : 1.0) + sx, rx = hw * 0.15 * (d.ears || 1), ry = hh * 0.2 * (d.ears || 1), cy = hh * 0.14; return blob([[x - sd * rx * 0.5, cy - ry], [x + sd * rx, cy - ry * 0.8], [x + sd * rx * 1.08, cy - ry * 0.1], [x + sd * rx * 0.55, cy + ry], [x - sd * rx * 0.5, cy + ry * 0.7]], sk, 2.6); };
  for (const sd of [-1, 1]) if (!(sd === fs && at > 0.25) && !(sd !== fs && at > 0.3)) s += ear(sd);
  s += blob(skullRing(skullPts(d, 0)).map(Sh), mix(sk, skS, 0.25), 3);
  const napeM = [[0.62, 0.6], [0.25, 0.52], [0, 0.6], [-0.25, 0.52], [-0.62, 0.6]], bun = (x, y, r) => blob(ell(x, y, r, r * 0.92, 8), hair, 2.8) + lnS([[x - r * 0.5, y + r * 0.1], [x - r * 0.1, y - r * 0.45], [x + r * 0.45, y - r * 0.1], [x + r * 0.1, y + r * 0.35], [x - r * 0.15, y + r * 0.05]], 1.6, hD, 0.65);
  if (st === "pin") { const pf = d.pouf ?? 0.1; s += blob([...O(pf, 0.05, 5), ...M(d.lowBun ? [[0.66, 0.74], [0.36, 0.9], [0, 0.95], [-0.36, 0.9], [-0.66, 0.74]] : [[0.6, 0.72], [0, 0.82], [-0.6, 0.72]])], hair, 3); const by = d.lowBun ? hh * 0.5 : -hh * 0.66, br_ = hw * (d.lowBun ? 0.5 : 0.52);
    if (d.lowBun) { const sg = mix(hair, "#4a4452", 0.55);   // draft-2: a grey hair mass: strand lines from the crown, the part, the bun at the back, a pin
      for (const u of [-0.75, -0.45, -0.2, 0.2, 0.45, 0.75]) s += lnS([Sh([u * hw * 0.35, -hh * 0.92]), Sh([u * hw * 0.85, -hh * 0.35]), Sh([u * hw * 0.8, hh * 0.1]), Sh([u * hw * 0.3, by - br_ * 0.5])], 1.7, sg, 0.55);
      s += lnS([Sh([0, -hh * 0.95]), Sh([0, -hh * 0.3])], 2, sg, 0.6) + lnS([Sh([-hw * 0.9, hh * 0.2]), Sh([-hw * 0.5, hh * 0.45])], 1.5, sg, 0.5) + lnS([Sh([hw * 0.9, hh * 0.2]), Sh([hw * 0.5, hh * 0.45])], 1.5, sg, 0.5);
      s += bun(sx, by, br_) + lnS([Sh([-br_ * 0.7, by - br_ * 0.2]), Sh([br_ * 0.8, by + br_ * 0.15])], 3, "#6a4a34", 0.9); }
    else { for (const u of [-0.8, -0.4, 0.4, 0.8]) s += lnS([Sh([u * hw * 1.0, -hh * 0.5 + Math.abs(u) * hh * 0.5]), Sh([u * hw * 0.45, by - br_ * 0.2])], 1.5, hD, 0.5); s += bun(sx, by, br_); } }
  else if (st === "long") { s += blob([...O(0.1, 0.05, 4), ...[[1.2, 0.9], [1.26, 1.9], [0.7, 2.5], [0, 2.38], [-0.7, 2.5], [-1.26, 1.9], [-1.2, 0.9]].map(([x, y]) => hg([x * hw + sx, y * hh]))], hair, 3);
    for (const u of [-0.8, -0.4, 0, 0.4, 0.8]) s += lnS([hg([u * hw, -hh * 0.2]), hg([u * hw * 1.1, hh * 1.2]), hg([u * hw, hh * 2.3])], 1.5, hD, 0.5); s += bowS(sx, -hh * 0.72, hw * 0.52, d.bow || "#c86a7a", sw * 1.5); }
  else { s += blob([...O(0.05, 0.03, 5), ...M(napeM)], hair, 3);
    if (st === "braids") { s += lnS(M([[0, -1.1], [0.01, 0.5]]), 1.6, hD, 0.7); for (const sd of [-1, 1]) s += braidS([hg([sd * hw * 0.5 + sx, hh * 0.5]), hg([sd * hw * 0.58, hh * 1.3]), hg([sd * hw * 0.52, hh * 2.0]), hg([sd * hw * 0.55, hh * 2.5])], hw * 0.34, hair, d.bow, d.seed + sd); }
    else { for (const u of [-0.5, 0, 0.5]) s += lnS(M([[u * 0.5, -0.7], [u * 0.9, 0.0], [u * 0.7, 0.45]]), 1.5, hD, 0.45);
      if (st === "bald") { s += elp(sx, -hh * 0.7, hw * 0.6, hh * 0.34, mix(sk, skS, 0.2)); for (let i = 0; i < 3; i++) s += lnS(M([[-0.5, -0.66 - i * 0.1], [0, -0.74 - i * 0.1], [0.5, -0.66 - i * 0.1]]), 1.4, mix(hair, "#7a7480", 0.5), 0.7); }
      if (st === "cow") s = blob([[sx - hw * 0.24, -hh * 1.06], [sx - hw * 0.08 + sw * 2, -hh * 1.28], [sx + hw * 0.16 + sw * 4, -hh * 1.34], [sx + hw * 0.1 + sw * 2, -hh * 1.2], [sx + hw * 0.3, -hh * 1.05]], hair, 2.8) + s;
      if (st === "hat") s += hatF(d, -t * 0.6, true); } }
  if (at > 0.25) s += ear(fs);
  if (HC.on) HC.cur = { view: "back", who, hw, hh, ring: skullRing(skullPts(d, 0)).map(Sh), FP: [], BR: [], flip: false };
  return { back: "", mid: "", face: s }; }
// THE PROFILE HEAD (facing +x): a true side view, not a squeezed front
function headSideL(who, e = {}) { const d = HD[who], { hw, hh } = d, kid = d.kid || 0, hd = hw * 1.08, sk = d.sk || SK, skS = mix(sk, "#a0506a", 0.3), skD = mix(sk, "#7a3a50", 0.45), hair = d.hair, { D: hD, L: hL } = hairCols(hair), st = d.style, nz = (d.nose || 1) * (1 - 0.35 * kid), sw = e.sway || 0, sw2 = e.sway2 ?? sw, hsh = Math.tan((e.hang || 0) * PI / 180);
  const P = (pts) => pts.map(([x, y]) => [x * hd, y * hh]), hg = ([x, y]) => [x + Math.max(0, y - hh * 0.2) * hsh + sw2 * 3 * clamp((y - hh * 0.6) / (hh * 1.6)), y], jw = d.jaw ?? 0.88, fl = kid * 0.05; let s = "", bk = "", bk0 = "", top = "";
  const FP = [], BR = [], BKP = [], bkb = (pts, ...a) => { if (HC.on) BKP.push(pts); return blob(pts, ...a); }, frb = (pts, ...a) => { if (HC.on) FP.push(pts); return blob(pts, ...a); }, brd = (axis, ...a) => { if (HC.on) BR.push(axis); return braidS(axis, ...a); };
  const m = e.mouth || "line", opn = m === "open" || m === "o" || m === "grin" ? 1 : 0;
  const ring = P([[0, -1.13], [0.46, -1.05], [0.78 + fl, -0.72], [0.88 + fl, -0.34], [0.86, -0.1], [0.9, 0.08], [0.94 + 0.24 * nz, 0.3], [0.88 + 0.05 * nz, 0.41], [0.9, 0.5], [0.85, 0.585], [0.87, 0.67 + 0.05 * opn], [0.8, 0.8 + 0.05 * opn], [0.76, 0.93 + 0.04 * opn], [0.5, 1.03 + 0.03 * opn], [0.08, 0.88 * lerp(1, jw, 0.3)], [-0.24, 0.66], [-0.6, 0.6], [-0.98, 0.22], [-1.08, -0.3], [-0.88, -0.82], [-0.46, -1.07]]);
  const ey = hh * (0.04 + 0.07 * kid), er = hw * (0.2 + 0.03 * kid), exx = hd * 0.52, lk = e.look || [0, 0], bl = clamp(e.blink || 0), sh = e.shock || 0, open = clamp((1 - 0.72 * clamp(e.lid ?? 0.12, -0.4, 1)) * (1 + 0.3 * sh) * (1 - bl), 0, 1.45);
  // hair behind the skull
  if (st === "pin") bk0 += blob(ell(...(d.lowBun ? [-hd * 1.12, hh * 0.06] : [-hd * 0.55, -hh * 1.28]), hw * (d.lowBun ? 0.4 : 0.5), hw * (d.lowBun ? 0.38 : 0.44), 8), hair, 2.8);
  if (st === "long") bk0 += bkb([...P([[-0.2, -1.2], [-0.9, -0.95], [-1.2, -0.3]]), ...[[-1.24, 0.7], [-1.34, 1.7], [-0.95, 2.3], [-0.5, 2.1], [-0.42, 1.1], [-0.3, 0.3]].map(([x, y]) => hg([x * hd, y * hh]))], mix(hair, "#1a0a10", 0.1), 3) + [-1.05, -0.75].map((u) => lnS([hg([u * hd, hh * 0.2]), hg([u * hd * 1.08, hh * 1.3]), hg([u * hd, hh * 2.1])], 1.5, hD, 0.5)).join("");
  { const gid = uid("fg"), rd = bzD(ring); s += `<linearGradient id="${gid}" x1="1" x2="0" y1="0" y2="0.3"><stop offset="0.4" stop-color="${skS}" stop-opacity="0"/><stop offset="1" stop-color="${skS}" stop-opacity="0.5"/></linearGradient><path d="${rd}" fill="${sk}"/><path d="${rd}" fill="url(#${gid})"/><path d="${rd}" fill="none" stroke="${PAL.ink}" stroke-width="${LW(3.2)}" stroke-linejoin="round"/>`; }
  if (d.stubble) s += blob(P([[0.3, 0.45], [0.84, 0.5], [0.76, 0.92], [0.4, 1.0], [0, 0.82]]), "#5a4a52", 0, OP(0.13));
  if (d.blush) s += elp(hd * 0.42, hh * 0.42, hw * 0.22, hh * 0.12, "#ec8078", OP(d.blush * 0.5));
  if (d.freckles) { let fd = ""; for (let i = 0; i < 6; i++) fd += cp(hd * (0.3 + 0.36 * h2(d.seed, i, 21)), hh * (0.27 + 0.16 * h2(d.seed, i, 31)), 1.5); s += `<path d="${fd}" fill="#b06a48" opacity="0.6"/>`; }
  // the eye (a wedge of white with the iris at its front), lid, lash, brow
  if (open < 0.18) { s += lnS([[exx - er * 0.75, ey + er * 0.05], [exx - er * 0.1, ey + er * 0.3], [exx + er * 0.62, ey + er * 0.08]], 2.6); if (d.fem) s += lnS([[exx + er * 0.5, ey + er * 0.14], [exx + er * 0.85, ey + er * 0.36]], 1.5); }
  else { const id = uid("ey"), ry = er * 0.8 * open, W = [[exx - er * 0.85, ey + er * 0.06], [exx - er * 0.2, ey - ry], [exx + er * 0.62, ey - ry * 0.7], [exx + er * 0.74, ey + ry * 0.1], [exx + er * 0.4, ey + ry * 0.85], [exx - er * 0.3, ey + ry * 0.8]], wd = bzD(W), ir = er * (0.56 - 0.1 * sh), ix = exx + er * 0.32 + clamp(lk[0], -1, 1) * er * 0.22, iy = ey + clamp(lk[1], -1, 1) * er * 0.26;
    s += `<clipPath id="${id}"><path d="${wd}"/></clipPath><path d="${wd}" fill="#fbf7ee"/><g clip-path="url(#${id})">` + elp(ix, iy, ir * 0.8, ir, d.iris || "#5a4028") + elp(ix + ir * 0.1, iy, ir * 0.4, ir * 0.5, "#1a1014") + circ(ix - ir * 0.2, iy - ir * 0.4, ir * 0.28, "#ffffff") + "</g>";
    s += lnS([[exx - er * 0.9, ey + er * 0.1], [exx - er * 0.2, ey - ry * 1.02], [exx + er * 0.66, ey - ry * 0.72], [exx + er * 0.8, ey + ry * 0.05]], 3) + lnS([[exx - er * 0.3, ey + ry * 0.86], [exx + er * 0.42, ey + ry * 0.9]], 1.3, skD, 0.7);
    if (d.fem) s += lnS([[exx + er * 0.7, ey - ry * 0.6], [exx + er * 1.05, ey - ry * 0.95]], 1.5) + lnS([[exx + er * 0.8, ey - ry * 0.25], [exx + er * 1.15, ey - ry * 0.4]], 1.5); }
  { const b = clamp(e.brow || 0, -1, 1), th = er * 0.3 * (d.browW || (kid ? 0.62 : d.fem ? 0.66 : 1)), y0 = ey - er * (1.7 + 0.3 * Math.max(0, b) + 0.4 * sh), c = d.browC || mix(hair, "#1a0a10", d.fem || kid ? 0.25 : 0.45);
    s += blob([[exx - er * 0.9, y0 + b * er * 0.22 + er * 0.1 - th * 0.3], [exx, y0 - er * 0.18 - th * 0.5], [exx + er * 0.98, y0 - b * er * 0.4 - th * 0.5], [exx + er * 0.98, y0 - b * er * 0.4 + th * 0.5], [exx, y0 - er * 0.18 + th * 0.45]], c, 0); }
  if (d.age) s += lnS([[exx - er * 0.5, ey + er * 1.0], [exx + er * 0.2, ey + er * 1.2], [exx + er * 0.7, ey + er * 1.0]], 1.2, skD, 0.3 * Math.min(2, d.age));
  if (d.age >= 2) s += lnS(P([[0.5, 0.42], [0.62, 0.56], [0.6, 0.72]]), 1.3, skD, 0.5) + lnS(P([[0.3, -0.52], [0.7, -0.5]]), 1.2, skD, 0.4);
  s += lnS(P([[0.8 + 0.1 * nz, 0.36], [0.74 + 0.06 * nz, 0.4], [0.76 + 0.04 * nz, 0.44]]), 1.6, skD, 0.8);
  // the mouth: a short line back from the lips (a smile lifts its end), an opening when it talks or sings
  { const lip = mix(sk, "#a9485a", d.lipK ?? (kid ? 0.3 : 0.2)), sm = m === "smile" ? 1 : m === "tight" ? -0.6 : 0.2;
    if (opn) s += blob(P([[0.87, 0.57], [0.66, 0.6], [0.6, 0.66], [0.72, 0.72 + 0.04], [0.86, 0.72 + 0.04]]), "#5c1c26", 2.2) + (m === "o" ? "" : blob(P([[0.86, 0.575], [0.7, 0.595], [0.72, 0.625], [0.86, 0.615]]), "#fbf6ea", 0));
    else { if (d.fem || kid) s += blob(P([[0.88, 0.54], [0.74, 0.575], [0.72, 0.62], [0.86, 0.66]]), lip, 0, OP(kid && !d.lipK ? 0.55 : 0.85)); s += lnS(P([[0.86, 0.59], [0.72, 0.6 - 0.006 * sm], [0.58, 0.6 - 0.05 * sm]]), 2.4, mix(PAL.ink, "#6a2a30", 0.25)); if (m === "smile") s += lnS(P([[0.54, 0.5], [0.5, 0.58]]), 1.5, skD, 0.7); } }
  if (d.mous) { const c = d.mous === "walrus" ? "#e4e0d8" : mix(hair, "#1a0a10", 0.15), dr = d.mous === "droop" || d.mous === "walrus" ? 0.1 : d.mous === "handle" ? -0.08 : 0; s += blob(P([[0.93, 0.43], [1.0, 0.5], [0.94, 0.58], [0.74, 0.62 + dr * 0.5], [0.56, 0.6 + dr], [0.66, 0.52], [0.8, 0.45]]), c, 2.4) + lnS(P([[0.9, 0.5], [0.7, 0.57 + dr * 0.5]]), 1.3, hairCols(c).D, 0.6); }
  // the ear, then the hair by style
  { const rx = hd * 0.17 * (d.ears || 1), ry = hh * 0.22 * (d.ears || 1), x = -hd * 0.14, cy = hh * 0.12; s += blob([[x + rx * 0.55, cy - ry * 0.75], [x - rx * 0.4, cy - ry], [x - rx, cy - ry * 0.3], [x - rx * 0.7, cy + ry * 0.6], [x + rx * 0.1, cy + ry], [x + rx * 0.5, cy + ry * 0.3]], sk, 2.6) + lnS([[x + rx * 0.2, cy - ry * 0.5], [x - rx * 0.5, cy - ry * 0.35], [x - rx * 0.35, cy + ry * 0.3]], 1.4, skD, 0.7); }
  const capO = [[0.8, -0.64], [0.6, -1.06], [0, -1.2], [-0.5, -1.13], [-0.94, -0.85], [-1.14, -0.3], [-1.03, 0.24], [-0.62, 0.6]], capI = [[-0.38, 0.34], [-0.3, -0.02], [-0.02, -0.14], [0.04, 0.1], [0.06, -0.08], [0.07, -0.26], [0.4, -0.4], [0.62, -0.52]];   // draft-3: the hairline stays behind the ear line below the brow line
  if (st === "bald" || st === "hat") { s += frb(P([[-0.2, -0.56], [-0.9, -0.66], [-1.12, -0.3], [-1.03, 0.24], [-0.62, 0.6], ...capI.slice(0, 5), [0.06, -0.42]]), hair, 2.8) + lnS(P([[-0.8, -0.4], [-0.6, 0.3]]), 1.4, hD, 0.45);
    if (st === "bald") for (let i = 0; i < 4; i++) s += lnS(P([[-0.7, -0.92 - i * 0.03], [-0.1, -1.08 - i * 0.01], [0.5, -0.9 - i * 0.03]]), 1.4, mix(hair, "#7a7480", 0.5), 0.7);
    else { const c = d.hatCol || "#4a4038", cD = mix(c, "#0a0810", 0.4), by = -0.6;
      if (d.hat === "bowler") top = blob(P([[-1.0, by], [-0.98, by - 0.62], [-0.55, by - 1.08], [0, by - 1.16], [0.55, by - 1.06], [0.88, by - 0.6], [0.9, by]]), c, 3) + blob(P([[-1.0, by - 0.03], [-0.99, by - 0.24], [0.89, by - 0.24], [0.9, by - 0.03]]), cD, 2) + blob(P([[-1.3, by - 0.06], [-0.6, by + 0.04], [0.6, by + 0.06], [1.36, by + 0.0], [1.42, by - 0.08], [0.6, by - 0.04], [-0.6, by - 0.05]]), c, 2.8);
      else top = blob(P([[-1.0, by], [-0.96, by - 0.7], [-0.7, by - 1.16], [-0.2, by - 1.1], [0.3, by - 1.2], [0.78, by - 1.1], [0.9, by - 0.66], [0.9, by]]), c, 3) + blob(P([[-1.0, by - 0.03], [-0.98, by - 0.26], [0.9, by - 0.26], [0.9, by - 0.03]]), cD, 2) + blob(P([[-1.78, by - 0.12], [-0.9, by + 0.04], [0.6, by + 0.08], [1.7, by + 0.06], [1.9, by - 0.04], [0.8, by - 0.05], [-0.8, by - 0.06]]), mix(c, "#ffffff", 0.06), 3) + lnS(P([[-0.2, by - 1.06], [0.2, by - 0.8]]), 2, cD, 0.5); } }
  else if (st === "pin") { const pf = (d.pouf ?? 0.1) * 1.4; s += frb(P([[0.72, -0.6], [0.62 + pf * 0.3, -1.1 - pf * 0.4], [0, -1.24 - pf * 0.5], [-0.6, -1.2 - pf * 0.5], [-1.06 - pf * 0.4, -0.9], [-1.2 - pf * 0.5, -0.3], [-1.08 - pf * 0.3, 0.3], [-0.66, 0.58], [-0.4, 0.3], [-0.3, 0.0], [-0.04, -0.12], [0.06, -0.14], [0.07, -0.26], [0.4, -0.4], [0.6, -0.5]]), hair, 3);
    for (const u of [0.3, 0.6]) s += lnS(P([[0.5, -0.6 - u * 0.3], [-0.2, -0.5 - u * 0.5], [-0.9, -0.2 - u * 0.5]]), 1.5, d.lowBun ? "#ffffff" : hD, 0.5); s += lnS(P([[0.3, -1.06], [-0.3, -1.16]]), 4, hL, 0.3); }
  else { const fr = st === "cow" ? [[0.84, -0.3], [0.7, -0.42], [0.62, -0.3]] : d.lock ? [[0.86, -0.42], [0.7, -0.5]] : [], O_ = st === "side" && !d.slick ? [[0.86, -0.66], [0.66, -1.1], ...capO.slice(2)] : capO;
    s += frb(P([...fr, ...O_, ...capI]), hair, 3) + lnS(P([[0.5, -0.8], [-0.2, -0.9], [-0.8, -0.5]]), 1.5, hD, 0.5) + lnS(P([[0.3, -0.56], [-0.3, -0.5], [-0.8, -0.1]]), 1.5, hD, 0.45) + lnS(P([[0.3, -1.04], [-0.3, -1.12]]), 4, hL, d.slick ? 0.45 : 0.3);
    if (st === "cow") bk0 += blob([[hd * 0.1, -hh * 1.05], [hd * -0.06 - sw * 2, -hh * 1.26], [hd * -0.34 - sw * 4, -hh * 1.34], [hd * -0.26 - sw * 2, -hh * 1.2], [hd * -0.42, -hh * 1.04]], hair, 2.8);
    if (st === "long") top = bowS(-hd * 0.5, -hh * 1.14, hw * 0.44, d.bow || "#c86a7a", sw * 1.5);
    if (st === "braids") top = brd([hg([-hd * 0.34, hh * 0.32]), hg([-hd * 0.4, hh * 1.0]), hg([-hd * 0.16, hh * 1.75]), hg([-hd * 0.06, hh * 2.35])], hw * 0.34, hair, d.bow, d.seed); }
  if (HC.on) HC.cur = { view: "side", who, hw, hh, hd, ring, FP, BR, BKP, brW: hw * 0.34, ey, er, exx, nz, ear: { x: -hd * 0.14, rx: hd * 0.17 * (d.ears || 1) }, kid, mouth: m, flip: false };
  return { back: bk0, mid: "", face: bk + s + top }; }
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
function floorShadow(K, c, rx, rz, op = 0.3) { let s = ""; for (const [k, o] of [[1.35, 0.4], [1, 1]]) { const P = P3(K, circ3([c[0], (c[1] || 0) + 0.004, c[2]], [1, 0, 0], [0, 0, 1], rx * k, 16, rz * k)); if (P) s += `<path d="${pth(P)}Z" fill="#1a1030" opacity="${ns(op * o)}"/>`; } return s; }
function shadowRect(K, x0, x1, z0, z1, op = 0.28, y = 0.004) { let s = ""; for (const [e, o] of [[0.08, 0.45], [0.02, 1]]) { const P = P3(K, [[x0 - e, y, z0 - e], [x1 + e, y, z0 - e], [x1 + e, y, z1 + e], [x0 - e, y, z1 + e]]); if (P) s += `<path d="${pth(P)}Z" fill="#1a1030" opacity="${ns(op * o)}"/>`; } return s; }

function underLit(svg, k, y0, y1, col = "#ff8a2a") {
  if (k <= 0.02) return svg; const id = uid("ul"), gid = uid("ug");
  return svg + `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(y0)}" x2="0" y2="${n(y1)}"><stop offset="0" stop-color="${col}" stop-opacity="${ns(0.92 * k)}"/><stop offset="0.6" stop-color="${col}" stop-opacity="${ns(0.6 * k)}"/><stop offset="1" stop-color="#ffb060" stop-opacity="${ns(0.28 * k)}"/></linearGradient><mask id="${id}"><g style="filter:brightness(0) invert(1)">${svg}</g></mask></defs><rect x="-1400" y="${n(Math.min(y0, y1) - 200)}" width="2800" height="${n(Math.abs(y1 - y0) + 400)}" fill="url(#${gid})" mask="url(#${id})" style="mix-blend-mode:soft-light"/><rect x="-1400" y="${n(Math.min(y0, y1) - 200)}" width="2800" height="${n(Math.abs(y1 - y0) + 400)}" fill="url(#${gid})" mask="url(#${id})" opacity="0.4" style="mix-blend-mode:screen"/>`;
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
    if (hold && !o.barBare) s += `<rect x="-150" y="${n(t)}" width="300" height="${n(d)}" fill="${o.barFill || "#6a4a2a"}"/><path d="M-150,${n(t)}H150M-150,${n(b)}H150" stroke="${ik}" stroke-width="${st(2.6)}"/><rect x="-108" y="${n(t)}" width="20" height="${n(d)}" fill="#000" opacity="0.3"/><rect x="88" y="${n(t)}" width="20" height="${n(d)}" fill="#000" opacity="0.3"/>`;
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
  return s.slice(0, cut) + (mir ? `<g transform="scale(-1,1)">` : "<g>") + simpleHand(pose, o.handCol || o.skin || SK, sw, { barD: o.bar ? o.bar.d / k : 34, barFill: o.bar && o.bar.fill, barBare: o.bar && o.bar.bare }) + "</g>" + nn + "</g>";
}
// a bent arm: the upper arm (a sleeve tube, shoulder -> elbow) + arm() from the elbow (the forearm + the hand)
export function arm2p(root, elbow, hand, o = {}) {
  const len = Math.hypot(hand.x - elbow.x, hand.y - elbow.y), k = clamp(o.scale ?? 0.2, 0.15, Math.max(0.15, len / 300)), w = 236 * k, sl = o.sleeve || "#7a5a4a";
  const up = tube(pp(root.x, root.y, lerp(root.x, elbow.x, 0.55), lerp(root.y, elbow.y, 0.55), elbow.x, elbow.y), [w * 1.12, w * 1.06, w * 1.02], sl, { seed: o.seed || 51900, w: 3 });
  const gar = o.garter ? (() => { const q = [lerp(root.x, elbow.x, 0.42), lerp(root.y, elbow.y, 0.42)], dx = elbow.x - root.x, dy = elbow.y - root.y, L_ = Math.hypot(dx, dy) || 1, nx = -dy / L_ * w * 0.56, ny = dx / L_ * w * 0.56; return ink(pp(q[0] - nx, q[1] - ny, q[0] + dx / L_ * 4, q[1] + dy / L_ * 4, q[0] + nx, q[1] + ny), { w: w * 0.16, col: o.garter, taper: 0.02 }); })() : "";
  const low = arm(elbow, hand, o) + `<ellipse cx="${n(elbow.x)}" cy="${n(elbow.y)}" rx="${n(w * 0.47)}" ry="${n(w * 0.47)}" fill="${sl}"/>` + elbowFolds(root, elbow, hand, w, sl);
  return { up: up + gar, low };
}
export function arm2(root, elbow, hand, o = {}) { const A = arm2p(root, elbow, hand, o); return A.up + A.low; }
function arm2old(root, elbow, hand, o = {}) {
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

// ---- ARMS. Two bones of fixed length (a reaching arm is as long as the hanging one; it only stretches when the target is
// further than the arm): the elbow from the shoulder S, the wrist W and a hint for the bend side
function ik2(S, W, L1, L2, hint, sd = 1) { let dx = W.x - S.x, dy = W.y - S.y, D = Math.max(1, Math.hypot(dx, dy)); const far = (L1 + L2) * 1.05; if (D > far) { W.x = S.x + dx / D * far; W.y = S.y + dy / D * far; dx = W.x - S.x; dy = W.y - S.y; D = far; }
  const k = D > (L1 + L2) * 0.99 ? D / ((L1 + L2) * 0.99) : 1; L1 *= k; L2 *= k;
  const a = clamp((L1 * L1 - L2 * L2 + D * D) / (2 * D), -L1, L1), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)), mx = S.x + dx / D * a, my = S.y + dy / D * a, px = -dy / D, py = dx / D;
  let sg; if (hint) sg = (hint.x - S.x) * px + (hint.y - S.y) * py >= 0 ? 1 : -1; else sg = Math.abs(py) > 0.25 ? (py > 0 ? 1 : -1) : (px * sd > 0 ? 1 : -1);
  return { x: mx + px * h * sg, y: my + py * h * sg }; }
// ONE ARM: the simple hand on the wrist, then one continuous tapered sleeve shoulder -> elbow -> cuff over the hand's base,
// all in one group (no shoulder cap, no elbow ball: the bend is the curve of the tube, with two soft creases inside it).
// o: aw (sleeve width), hs (hand scale), sleeve, skin, pose, sd, bar, mirror, pat, cuff (a shirt cuff's colour), roll
// (sleeves rolled to the elbow), root (true = ink the armhole end too: a shirt sleeve out of a waistcoat), garter
function armS(S0, E, W, o) { const aw = o.aw, hs = o.hs, col = o.sleeve, a = Math.atan2(W.x - E.x, -(W.y - E.y)), pose = o.pose === "fist" || o.pose === "pinch" ? "grip" : (o.pose || "open"), mir = o.mirror ?? (o.sd * Math.cos(a) < 0), dk = mix(col, "#1a1030", 0.5);
  let s = `<g transform="translate(${n(W.x)},${n(W.y)}) rotate(${n(a * 180 / PI)}) scale(${ns((mir ? -1 : 1) * hs)},${ns(hs)})">${simpleHand(pose, o.skin, AK / hs, { barD: o.bar ? o.bar.d / hs : 34, barFill: o.bar && o.bar.fill, barBare: o.bar && o.bar.bare })}</g>`;
  const wsA = o.roll ? [1.04, 1.0, 0.9, 0.72, 0.6] : [1.04, 1.0, 0.94, 0.84, 0.74], T = tubeR([[S0.x, S0.y], [lerp(S0.x, E.x, 0.62), lerp(S0.y, E.y, 0.62)], [E.x, E.y], [lerp(E.x, W.x, 0.38), lerp(E.y, W.y, 0.38)], [W.x, W.y]], wsA.map((w) => w * aw), 3), N = T.d.length, m = Math.floor(N / 2);
  for (let i = 1; i < N - 1; i++) { const a_ = T.d[i - 1], b_ = T.d[i], c_ = T.d[i + 1], cr = (b_[0] - a_[0]) * (c_[1] - b_[1]) - (b_[1] - a_[1]) * (c_[0] - b_[0]); if (Math.abs(cr) < 1e-6) continue;
    const R = Math.hypot(b_[0] - a_[0], b_[1] - a_[1]) * Math.hypot(c_[0] - b_[0], c_[1] - b_[1]) * Math.hypot(c_[0] - a_[0], c_[1] - a_[1]) / (2 * Math.abs(cr)), In = cr > 0 ? T.A : T.B, f = clamp(R / (Math.hypot(In[i][0] - b_[0], In[i][1] - b_[1]) * 1.25), 0.12, 1); In[i] = [b_[0] + (In[i][0] - b_[0]) * f, b_[1] + (In[i][1] - b_[1]) * f]; }
  const d0 = Math.hypot(E.x - S0.x, E.y - S0.y) || 1, cap = [S0.x - (E.x - S0.x) / d0 * aw * 0.42, S0.y - (E.y - S0.y) / d0 * aw * 0.42], capInk = o.capY != null && cap[1] < o.capY + aw * 0.22, bx = o.bx ?? S0.x - o.sd * aw, outA = Math.abs(T.A[0][0] - bx) > Math.abs(T.B[0][0] - bx);
  const outl = (n1) => { const A_ = T.A.slice(0, n1), B_ = T.B.slice(0, n1); return o.root ? [[...A_, ...B_.reverse(), cap], true] : capInk ? [outA ? [cap, ...A_, ...B_.slice(1).reverse()] : [...A_.slice(1), ...B_.reverse(), cap], false] : [[...A_.slice(1), ...B_.slice(1).reverse()], false]; };
  const stroke = (pts, closed) => `<path d="${bzD(pts, closed, 0.9)}" fill="none" stroke="${PAL.ink}" stroke-width="${LW(3)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (o.roll) { s += clo([...T.A.slice(m - 1), ...T.B.slice(m - 1).reverse()], o.skin, { w: 3, ten: 0.9 }); const R_ = [...T.A.slice(0, m + 1), ...T.B.slice(0, m + 1).reverse(), cap]; s += clo(R_, col, { w: 0, pat: o.pat, ten: 0.9 }) + stroke(...outl(m + 1));
    s += `<path d="${bzD([T.A[m - 1], T.A[m], T.B[m], T.B[m - 1]], true, 0.6)}" fill="${mix(col, "#ffffff", 0.2)}" stroke="${PAL.ink}" stroke-width="${LW(2.2)}" stroke-linejoin="round"/>`; }
  else { s += clo([...T.A, ...T.B.slice().reverse(), cap], col, { w: 0, pat: o.pat, ten: 0.9 }) + stroke(...outl(N));
    if (o.cuff) s += `<path d="${bzD([T.A[N - 2], T.A[N - 1], T.B[N - 1], T.B[N - 2]], true, 0.5)}" fill="${o.cuff}" stroke="${PAL.ink}" stroke-width="${LW(2)}" stroke-linejoin="round"/>`; else s += lnS([T.A[N - 2], T.B[N - 2]], 1.6, dk, 0.55); }
  const cx = (S0.x + W.x) / 2, cy = (S0.y + W.y) / 2, inA = Math.hypot(T.A[m][0] - cx, T.A[m][1] - cy) < Math.hypot(T.B[m][0] - cx, T.B[m][1] - cy), I = inA ? T.A : T.B, bend = Math.hypot(E.x - cx, E.y - cy) / aw;
  if (bend > 0.35 && !o.roll) s += lnS([I[m], [lerp(I[m][0], T.d[m][0], 0.6), lerp(I[m][1], T.d[m][1], 0.6)]], 1.6, dk, 0.5);
  if (o.garter) s += lnS([T.A[2], T.B[2]], 3.2, o.garter, 0.95);
  return `<g>${s}</g>`; }

// THE RIG, front / true 3/4 / back. o: who, H (height px), bw (shoulder width px, deltoid to deltoid), kind "pants" | "long"
// (ankle skirt, gown, nightshirt) | "skirt" (a girl's knee dress), col, pat, skirtCol, waisted (a blouse tucked into a skirt
// at the natural waist), gown (one piece from the shoulders), legs, knee (a boy's knee breeches), socks, shoe ("bare"),
// pose "chair" | "sit", seat, walk (phase), back, q (-1..1, the 3/4 turn), squeeze (a turn on the spot), contra (the side of
// the relaxed leg), arms [l, r] ("down" | "hip" | "lap" | "fist" | { to, elbow (a hint), pose, bar, behind }), tilt, headX,
// headY, still, extras: coat (+ under, coatOpen), vest (+ vestPat), collar "shirt" | "peter" | "sailor" | "high", tie, braces,
// belt, sash, apron, henley, buttons, badge, chain, roll, garter, cuff; prop / held / mid / front (svg), armsOver, e (face)
export function fig(o) {
  const d = HD[o.who], seed = o.seed || d.seed + 500, { H = 760, bw = 160, kind = "skirt", col = "#7a8a6a", back = false } = o, hh = d.hh, hw = d.hw, sk = d.sk || SK, fem = !!d.fem, kidB = H < 660, pants = kind === "pants";
  const L = idle(seed), st = !!o.still, br = (o.breathP ? Math.sin(2 * PI * TT / o.breathP + seed) : L.breath) * (o.breathK || 1) * (st ? 0.5 : 1), sway = st ? 0 : L.sway, sway2 = st ? 0 : L.sway2, wk = !!o.walk, f = wk ? o.walk * 2 * PI : 0, sw = wk ? Math.sin(f) : 0;
  const sit = o.pose === "sit", chair = o.pose === "chair", seat = o.seat ?? 215, w0 = -(H - hh * 1.13) + hh * 1.02 + 20 + H * 0.29, dy = sit ? H * 0.4 : chair ? -w0 - seat - 64 : 0, bob = wk && !o.noBob ? Math.abs(Math.cos(f)) * 10 : 0;
  const hc = -(H - hh * 1.13) + dy + bob, chin = hc + hh * 1.02, shB = chin + 20, shY = shB - br * 2, tH = H * (sit ? 0.27 : 0.29), waist = shB + tH, wy = shB + tH * 0.72;
  const sho = bw / 2, aw = o.aw ?? clamp(bw * 0.2 + 5, 26, 54), sl = o.slope ?? (fem ? 24 : kidB ? 18 : 16), nw = hw * (o.neckK ?? (kidB ? 0.36 : fem ? 0.36 : 0.46)), chest = sho - aw * 0.62, wst = sho * (o.waistK ?? (o.gown ? 0.74 : fem && !kidB ? 0.58 : 0.72)), hip = sho * (o.hipK ?? (fem && !kidB ? 0.8 : 0.7));
  const skc = o.skirtCol || col, legs = o.legs || "#e8d8c8", shoeC = o.shoe || "#3a2a22", dkOf = (c) => mix(c, "#1a1440", 0.42), sx = sway * 4 + sw * 12;
  // the 3/4 map (the far half narrower, the centre line toward the side he faces) + the weight shift (hips over the standing leg)
  const q = back ? 0 : clamp(o.q || 0, -1, 1), aq = Math.abs(q), fs = Math.sign(q) || 1, kw = (1 - 0.2 * aq) * (o.squeeze ?? 1), qc = q * sho * 0.2 * (o.squeeze ?? 1), QX = (x) => (x * fs >= 0 ? qc + x * (kw - Math.abs(qc) / sho) : qc + x * (kw + Math.abs(qc) / sho));
  const stand = !wk && !sit && !chair, rl = stand ? (o.contra ?? (h2(seed, 7) < 0.5 ? -1 : 1)) : 0, ws = stand ? (st ? 0.5 : 0.75 + 0.25 * L.shift) : 0, hpS = -rl * ws * hip * 0.14 + (wk ? sw * 3 : 0), shS = rl * ws * 2.5 - (wk ? sw * 2 : 0);
  const X = (x, y) => QX(x) + (y <= shB ? shS : y >= waist ? hpS * clamp(1 + (y - waist) / Math.min(-1, waist)) : lerp(shS, hpS, (y - shB) / tH)), pt = (x, y) => [X(x, y), y], M = (pts) => pts.map(([x, y]) => pt(x, y));
  let lo = "", s = "", lap = "";
  const shoe = (fx, lift, sd, k = 1) => { const wS = clamp(hip * 0.37, 14, 30) * k * kw, dir = (sd * 4 + q * 13) * k, y = -lift;
    if (shoeC === "bare") return blob([[fx - wS * 0.72, y - 30], [fx + wS * 0.72, y - 30], [fx + wS * 1.0 + dir, y - 9], [fx + wS * 0.72 + dir * 1.3, y + 3], [fx - wS * 0.72 + dir * 1.3, y + 3], [fx - wS * 1.0 + dir, y - 9]], sk, 2.6) + (back ? "" : [-0.4, 0, 0.4].map((u) => lnS([[fx + u * wS + dir * 1.3, y - 3], [fx + u * wS + dir * 1.3, y + 2]], 1.2, mix(sk, "#7a3a50", 0.5), 0.7)).join(""));
    return blob([[fx - wS * 0.8, y - 34], [fx + wS * 0.8, y - 34], [fx + wS * 1.05 + dir, y - 10], [fx + wS * 0.74 + dir * 1.3, y + 4], [fx - wS * 0.74 + dir * 1.3, y + 4], [fx - wS * 1.05 + dir, y - 10]], shoeC, 2.8) + (back ? "" : lnS([[fx - wS * 0.55 + dir * 1.2, y - 8], [fx + dir * 1.3, y - 3], [fx + wS * 0.55 + dir * 1.2, y - 8]], 2, mix(shoeC, "#ffffff", 0.4), 0.7)); };
  const hemW = (y) => hip * 1.05 + (y - waist) * 0.075 + (o.flare || 0), hemPts = (hemY, hw_, k = 1) => { const P = []; for (let i = 0; i <= 4; i++) { const u = 1 - i / 2, y = hemY + [0, 6, -1, 6, 0][i]; P.push([X(u * hw_, 0) + sx * k, y]); if (i === 0 || i === 4) P.push([X(u * hw_, 0) + sx * k, y]); } return P; };
  const foldsS = (x0, y0, x1, y1, c, us = [-0.62, 0.08, 0.66]) => us.map((u, i) => lnS([[X(u * x0, y0), y0], [X(u * lerp(x0, x1, 0.6), y0) + sx * 0.5, lerp(y0, y1, 0.55)], [X(u * x1, 0) + sx, y1 - 5]], 1.7, dkOf(c), 0.5 - 0.08 * i)).join("");
  // ---- BELOW THE WAIST
  const knY = -seat + 30, qk = q * hip * 0.55, sp = pants ? 0.62 : 0.52, Kn = [-1, 1].map((sd) => ({ kx: QX(sd * hip * sp * 1.25) + qk, fx: QX(sd * hip * sp * 1.3) + qk * 1.25 })), trou = o.knee || legs;
  if (chair) {
    if (o.chairDraw) { const cc = o.chairCol || "#6a3e22", cw = sho * 0.95; for (const sd of [-1, 1]) lo += limb([[sd * cw, -seat], [sd * cw * 1.04, 0]], [15, 12], cc, 2.6) + limb([[sd * cw * 0.9, shB + tH * 0.1], [sd * cw, -seat]], [13, 13], mix(cc, "#1a1030", 0.25), 2.6); lo += blob([[-cw, shB + tH * 0.12], [0, shB + tH * 0.02], [cw, shB + tH * 0.12], [cw, shB + tH * 0.3], [0, shB + tH * 0.22], [-cw, shB + tH * 0.3]], cc, 2.6) + blob([[-cw * 1.06, -seat - 8], [cw * 1.06, -seat - 8], [cw * 1.08, -seat + 14], [-cw * 1.08, -seat + 14]], cc, 2.6); }
    if (back) { for (const sd of [-1, 1]) lo += (pants || kind === "skirt" ? limb([[X(sd * hip * 0.55, 0), -seat + 10], [X(sd * hip * 0.58, 0), -32]], [hip * 0.6, hip * 0.5], pants ? trou : legs, 2.8) : "") + shoe(X(sd * hip * 0.58, 0), 0, sd, 0.9);
      lo += pants ? blob(M([[-hip, waist - 6], [hip, waist - 6], [hip * 1.2, -seat - 8], [hip * 1.15, -seat + 16], [-hip * 1.15, -seat + 16], [-hip * 1.2, -seat - 8]]), trou, 3) : clo([pt(-hip, waist - 6), pt(hip, waist - 6), [X(hip * 1.25, 0), -seat], ...(kind === "long" ? hemPts(-24, hip * 1.3, 0.3) : hemPts(-seat + 60, hip * 1.3, 0.3)), [X(-hip * 1.25, 0), -seat]], skc, { pat: o.skirtPat ?? o.pat }); }
    else { const long = kind === "long", hem2 = long ? -H * (o.hem ?? 0.05) * 0.6 - 6 : knY + 74;
      for (const [i, sd] of [[0, -1], [1, 1]]) { const K = Kn[i]; lo += shoe(K.fx, 0, sd) + (pants ? limb([[K.kx, knY + 6], [K.fx, -32]], [hip * 0.7 * kw, hip * 0.56 * kw], trou, 3) + (o.knee ? limb([[lerp(K.kx, K.fx, 0.3), knY + 50], [K.fx, -32]], [hip * 0.5, hip * 0.42], o.socks || legs, 2.8) : "") : long && (o.hem ?? 0.05) < 0.1 ? "" : limb([[K.kx, knY + 20], [K.fx, -32]], [hip * 0.46, hip * 0.36], shoeC === "bare" ? sk : legs, 2.8)); }
      if (!pants) { const xl = Kn[0].kx - hip * 0.52, xr = Kn[1].kx + hip * 0.52, P = [[xl, knY - 10], [xr, knY - 10], [xr + hip * 0.06 + sx * 0.3, hem2], [xr + hip * 0.06 + sx * 0.3, hem2], [lerp(xl, xr, 0.72) + sx * 0.3, hem2 + 6], [lerp(xl, xr, 0.5) + sx * 0.3, hem2 - 1], [lerp(xl, xr, 0.28) + sx * 0.3, hem2 + 6], [xl - hip * 0.06 + sx * 0.3, hem2], [xl - hip * 0.06 + sx * 0.3, hem2]];
        lo += clo(P, skc, { pat: o.skirtPat ?? o.pat }) + [0.2, 0.5, 0.8].map((u) => lnS([[lerp(xl, xr, u), knY + 14], [lerp(xl, xr, u) + sx * 0.3, hem2 - 6]], 1.7, dkOf(skc), 0.45)).join("") + blob([[xl, knY + 2], [xr, knY + 2], [xr, knY + 26], [xl, knY + 26]], dkOf(skc), 0, OP(0.22)); }
      // the lap, drawn over the torso's lower edge: thighs coming at us, two knees, hands lie on it
      const [A_, B_] = Kn, mx = (A_.kx + B_.kx) / 2, top = fem && !kidB && o.waisted ? [pt(-wst * 1.02, wy + 10), pt(wst * 1.02, wy + 10), pt(hip * 1.04, waist)] : [pt(-hip, waist - 8), pt(hip, waist - 8)], topL = fem && !kidB && o.waisted ? [pt(-hip * 1.04, waist)] : [];
      if (pants) { lap += blob([...top, [B_.kx + hip * 0.44 * kw, knY - 16], [B_.kx + hip * 0.42 * kw, knY + 16], [B_.kx, knY + 26], [B_.kx - hip * 0.38 * kw, knY + 12], [mx, knY - 6], [A_.kx + hip * 0.38 * kw, knY + 12], [A_.kx, knY + 26], [A_.kx - hip * 0.42 * kw, knY + 16], [A_.kx - hip * 0.44 * kw, knY - 16], ...topL], trou, 3);
        for (const K of Kn) lap += elp(K.kx, knY - 12, hip * 0.2, hip * 0.12, mix(trou, "#ffffff", 0.25), OP(0.5)) + lnS([[lerp(X(Math.sign(K.kx - mx) * hip * 0.5, waist), K.kx, 0.15), waist + 10], [K.kx, knY - 20]], 1.6, dkOf(trou), 0.45); lap += lnS([[mx, waist + 12], [mx, knY - 10]], 1.8, dkOf(trou), 0.6); }
      else { lap += clo([...top, [B_.kx + hip * 0.56, knY - 18], [B_.kx + hip * 0.56, knY + 4], [B_.kx, knY + 12], [mx, knY + 4], [A_.kx, knY + 12], [A_.kx - hip * 0.56, knY + 4], [A_.kx - hip * 0.56, knY - 18], ...topL], skc, { pat: o.skirtPat ?? o.pat });
        for (const K of Kn) lap += elp(K.kx, knY - 12, hip * 0.26, hip * 0.13, mix(skc, "#ffffff", 0.3), OP(0.16)); lap += lnS([[A_.kx + hip * 0.2, knY - 14], [mx, knY - 2], [B_.kx - hip * 0.2, knY - 14]], 1.7, dkOf(skc), 0.5); } }
  } else if (sit) {   // cross-legged on the floor (or a small child carried): one lap, the shins crossed, a shoe at each knee
    const c = pants ? trou : skc; for (const sd of [-1, 1]) lo += g(shoe(0, 0, sd, 0.9), { x: X(sd * sho * 0.95, 0), y: -14, r: sd * 76 });
    lo += clo([pt(-hip, waist - 8), pt(hip, waist - 8), [X(sho * 1.3, 0), -56], [X(sho * 1.36, 0), -24], [X(sho * 0.9, 0), -3], [X(0, 0), 0], [X(-sho * 0.9, 0), -3], [X(-sho * 1.36, 0), -24], [X(-sho * 1.3, 0), -56]], c, { pat: pants ? null : o.skirtPat ?? o.pat });
    for (const sd of [1, -1]) lo += limb([[X(sd * sho * 1.1, 0), -36], [X(sd * sho * 0.3, 0), -30 + sd * 4], [X(-sd * sho * 0.5, 0), -18]], [hip * 0.52, hip * 0.46, hip * 0.38], pants ? (o.socks || trou) : (shoeC === "bare" ? sk : legs), 2.8);
  } else if (pants) {
    const cr = waist + H * 0.085, Lg = [-1, 1].map((sd) => { let lift = wk ? Math.max(0, -sd * sw) * 30 : 0, so = 0; const rel = rl === sd ? ws : 0, sup = rl === -sd ? ws : 0;
      if (wk && o.stride) { const pp_ = (o.walk + 0.25 + (sd > 0 ? 0.5 : 0)) % 1, A_ = o.stride * (Math.sign(q) || 1); if (pp_ < 0.5) { so = A_ * (1 - 4 * pp_); lift = 0; } else { const u_ = (pp_ - 0.5) * 2; so = A_ * (-1 + 2 * ease(u_)); lift = 36 * Math.sin(u_ * PI); } }   // Josiah's walk (FIX 13): a planted stance foot slides back at body speed, the other foot lifts and swings forward
      if (o.feetH) lift = o.feetH[sd > 0 ? 1 : 0];   // FIX 2: each foot's own height (px) above the card's floor: boots on separate treads
      const fx0 = sd * hip * 0.56 + rel * sd * hip * 0.3 - sup * sd * hip * 0.1 + so, ky = waist * 0.5 + rel * 8 - lift * 0.6; return { sd, lift, rel, fx: X(fx0, 0), kx: X(sd * hip * 0.54 + rel * sd * hip * 0.03 - sup * sd * hip * 0.04 + so * 0.5, ky), ky }; });
    const kq = hip * 0.39 * kw, hq = hip * (o.knee ? 0.36 : 0.33) * kw, hemY = (G_) => (o.knee ? G_.ky + 24 : -30 - G_.lift), [Lf, Rt] = Lg;
    for (const G_ of Lg) lo += shoe(G_.fx, G_.lift, G_.sd) + (o.knee ? limb([[G_.kx, G_.ky + 10], [G_.fx, -32 - G_.lift]], [hip * 0.56 * kw, hip * 0.44 * kw], o.socks || legs, 2.8) : "");
    const fxh = (G_) => (o.knee ? lerp(G_.kx, G_.fx, 0.1) : G_.fx);
    lo += blob([pt(-hip * 0.92, waist - 6), pt(hip * 0.92, waist - 6), pt(hip * 1.02, waist + 22), [Rt.kx + kq, Rt.ky], [fxh(Rt) + hq, hemY(Rt)], [fxh(Rt) + hq, hemY(Rt)], [fxh(Rt) - hq, hemY(Rt)], [fxh(Rt) - hq, hemY(Rt)], [Rt.kx - kq * 0.86, Rt.ky + 8], [X(0, cr), cr], [Lf.kx + kq * 0.86, Lf.ky + 8], [fxh(Lf) + hq, hemY(Lf)], [fxh(Lf) + hq, hemY(Lf)], [fxh(Lf) - hq, hemY(Lf)], [fxh(Lf) - hq, hemY(Lf)], [Lf.kx - kq, Lf.ky], pt(-hip * 1.02, waist + 22)], trou, 3, "", 0.85);
    for (const G_ of Lg) { if (!back && !o.knee) lo += lnS([[lerp(X(G_.sd * hip * 0.5, waist), G_.kx, 0.3), waist + 50], [G_.kx, G_.ky], [G_.fx, -40 - G_.lift]], 1.4, dkOf(trou), 0.35); if (G_.rel > 0.2 || G_.lift > 6) lo += lnS([[G_.kx - kq * 0.6, G_.ky - 4], [G_.kx, G_.ky + 3], [G_.kx + kq * 0.6, G_.ky - 6]], 1.6, dkOf(trou), 0.5);
      if (o.knee) lo += lnS([[fxh(G_) - hq, hemY(G_) - 7], [fxh(G_) + hq, hemY(G_) - 7]], 1.8, dkOf(trou), 0.7); }
    lo += lnS([[X(0, cr), cr - 4], [X(0, waist), waist + 14]], 1.6, dkOf(trou), 0.5);
  } else {   // a skirt, a dress or a gown that hangs: straight from the hip, a gentle flare, a soft hem that sways; feet under it
    const hemY = -H * (o.hem ?? (kind === "long" ? 0.05 : 0.27)), show = hemY < -H * 0.09;
    for (const sd of [-1, 1]) { const lift = wk ? Math.max(0, -sd * sw) * 26 : 0, rel = rl === sd ? ws : 0, fx = X(sd * hip * (show ? 0.42 : 0.4) + rel * sd * hip * 0.16, 0);
      lo += shoe(fx, lift, sd) + (show ? limb([[X(sd * hip * 0.4, hemY), hemY - 14], [fx, -32 - lift]], [hip * 0.46 * kw, hip * 0.34 * kw], shoeC === "bare" ? sk : legs, 2.8) : ""); }
    if (!o.gown) { const hw_ = hemW(hemY) * (kind === "skirt" ? 1.22 : 1), top = o.waisted ? [pt(-wst, wy - 6), pt(wst, wy - 6), pt(hip * 1.04, waist + 6)] : [pt(-hip * 0.98, waist - 8), pt(hip * 0.98, waist - 8)], topL = o.waisted ? [pt(-hip * 1.04, waist + 6)] : [];
      lo += clo([...top, ...hemPts(hemY, hw_), ...topL], skc, { pat: o.skirtPat ?? (o.skirtCol ? null : o.pat) }) + blob([pt(hip * 0.45, waist + 8), pt(hip * 1.0, waist + 8), [X(hw_ * 0.98, 0) + sx, hemY - 2], [X(hw_ * 0.5, 0) + sx, hemY + 2]], dkOf(skc), 0, OP(0.2));
      lo += kind === "skirt" ? foldsS(hip * 0.9, waist + 8, hw_, hemY, skc, [-0.75, -0.4, -0.05, 0.3, 0.62, 0.86]) : foldsS(hip * 0.8, waist + 26, hw_, hemY, skc); } }
  // ---- ARMS
  const L1 = tH * 0.6 * (o.armK || 1), L2 = tH * 0.57 * (o.armK || 1), hs = o.hand ?? aw / 190, sleeve = o.sleeve || col, spec = o.arms || ["down", "down"];
  const arms = [-1, 1].map((sd, i) => { const a = spec[i], S0 = { x: X(sd * (sho - aw * 0.44), shB), y: shY + sl + aw * 0.42 }; let W, E, pose = "open", front = true;
    if (a && a.to) { W = { x: a.to[0], y: a.to[1] }; pose = a.pose || "open"; E = ik2(S0, W, L1, L2, a.elbow ? { x: a.elbow[0], y: a.elbow[1] } : null, sd); front = a.front || (!a.behind && !back); }
    else if (a === "lap" && chair) { const mx = (Kn[0].kx + Kn[1].kx) / 2; E = { x: S0.x + sd * aw * 0.16, y: S0.y + L1 * 0.9 }; W = { x: mx + sd * hip * (o.still ? 0.13 : 0.42), y: waist + (o.still ? 40 : 36) + (sd < 0 ? 0 : 5) }; pose = "palm"; front = !back; }   // hands in the lap, the elbows by the ribs (the forearm comes at us)
    else if (a === "lap") { W = { x: X(sd * hip * 0.9, 0), y: waist + 26 }; E = ik2(S0, W, L1, L2, { x: S0.x + sd * L1, y: S0.y + L1 * 0.7 }, sd); pose = "palm"; front = !back; }
    else if (a === "hip") { W = { x: X(sd * hip * 1.06, waist) + sd * 8, y: wy + tH * 0.16 }; E = ik2(S0, W, L1 * 0.84, L2 * 0.7, { x: S0.x + sd * L1, y: S0.y + L1 * 0.5 }, sd); pose = "grip"; front = !back; }   // the elbow goes back a little: both bones shorter on screen
    else { const swg = wk ? -sd * sw : 0, ab = (o.armBend || 0) * (1 + 0.25 * Math.sin(TT * 0.9 + sd + seed)), asw = (o.armSw || 0) * swg; E = { x: S0.x + sd * aw * 0.2 + rl * ws * 2 + sd * ab, y: S0.y + L1 * (1 - 0.03 * Math.abs(swg)) - ab * 0.4 - asw * 0.35 }; W = { x: E.x - sd * aw * 0.12 + swg * 5 + rl * ws * 2 - sd * ab * 1.6, y: E.y + L2 * (1 - 0.12 * Math.max(0, swg)) - ab * 0.6 - asw * 0.65 }; /* armSw (px): the arms swing opposite the legs (FIX 15) */ pose = a === "fist" ? "grip" : "open"; front = !(aq > 0.25 && sd === fs); }
    return { front, svg: o.noArms ? "" : armS(S0, E, W, { aw, hs, sleeve: (a && a.sleeve) || sleeve, skin: o.handCol || sk, pose, sd: back ? -sd : sd, bar: a && a.bar, mirror: a && a.mirror, pat: sleeve === col ? o.pat : null, cuff: o.cuff, roll: o.roll, garter: o.garter, capY: shY + sl, bx: X(0, shB) }) }; });
  if (o.part === "arms") return arms.map((A) => A.svg).join("");
  s += lo; for (const A of arms) if (!A.front) s += A.svg;
  // ---- NECK + TORSO (one silhouette: neck, sloped shoulders, chest, waist; a gown or a coat carries on down)
  const turn0 = (o.e && o.e.turn != null) ? o.e.turn : q * 0.85, HR = (o.tilt || 0) + (st ? 0 : L.nod * 1.3 + sway * 0.5), HX = (o.headX || 0) + X(0, shB) * 0.85 + (st ? 0 : sway), HY = hc - br * 2 + (o.headY || 0);
  // draft-3: the head's layers first; the hair that hangs BEHIND the neck and shoulders goes under the neck and the body
  const e = lifeE(seed, o.e || {}, o), turn = clamp(turn0 + (st || back || Math.abs(turn0) > 0.7 ? 0 : L.turn), -1.2, 1.2), HT = { x: HX, y: HY, r: HR, sx: o.hs || 1 };
  const HL = headL(o.who, { ...e, back, turn, hang: HR, night: o.wear === "night" }), hcCur = HC.on ? HC.cur : null;
  const neckO = { base: { x: X(0, shB), y: shY + 14 }, head: { x: HX, y: HY }, rot: HR, scale: o.hs || 1, jaw: hh * (back ? 0.7 : Math.abs(turn) > 0.86 || (o.e && o.e.prof) ? 0.62 : 0.92), wTop: nw * 0.9, wBot: nw * 1.05, skin: sk, skinS: mix(sk, "#5a2a50", 0.4), lw: 3 * AK };
  if (HL.back && !HC.old) s += g(HL.back, HT);
  s += attachedNeck(neckO);
  const side = (sd) => [[sd * nw, shY - 8], [sd * sho * 0.56, shY + sl * 0.3], [sd * (sho - aw * 0.46), shY + sl * 0.95], [sd * (sho - aw * 0.54), shY + sl + aw * 0.5], [sd * chest, shB + tH * 0.36], [sd * lerp(wst, chest, 0.35), shB + tH * 0.56], [sd * wst, wy]];
  const gHem = -H * (o.hem ?? 0.05), coatY = waist + H * (o.coatLen ?? 0.09), bot = o.gown && !chair && !sit ? null : o.coat ? [[hip * 1.14, waist], [hip * 1.17, coatY - 6], [hip * 1.1, coatY], [hip * 0.2, coatY + 2], [0, coatY - 4], [-hip * 0.2, coatY + 2], [-hip * 1.1, coatY], [-hip * 1.17, coatY - 6], [-hip * 1.14, waist]]
    : o.waisted && !chair ? [[wst * 0.98, wy + 12], [-wst * 0.98, wy + 12]] : o.vest || chair || sit ? [[hip, waist], [hip * 0.98, waist + 10], [-hip * 0.98, waist + 10], [-hip, waist]] : [[hip, waist - 12], [hip * 0.99, waist - 2], [-hip * 0.99, waist - 2], [-hip, waist - 12]];
  const torP = bot ? M([...side(1), ...bot, ...side(-1).reverse()]) : [...M([...side(1), [hip * 1.05, waist + 10]]), ...hemPts(gHem, hemW(gHem)), ...M([[-hip * 1.05, waist + 10], ...side(-1).reverse()])];
  const tcol = col; s += clo(torP, tcol, { pat: o.pat, w: 3.2 });
  if (!bot) s += foldsS(hip * 0.7, shB + tH * 0.5, hemW(gHem), gHem, col) + blob([pt(chest * 0.5, shB + tH * 0.4), pt(chest, shB + tH * 0.4), pt(hip * 1.03, waist + 10), [X(hemW(gHem), 0) + sx, gHem - 2], [X(hemW(gHem) * 0.55, 0) + sx, gHem + 2]], dkOf(col), 0, OP(0.16));
  else s += blob(M([[sho * 0.4, shY + sl * 0.3], [sho - aw * 0.4, shY + sl + 4], [chest, shB + tH * 0.36], [lerp(wst, chest, 0.35), shB + tH * 0.56], [wst, wy - 2], [wst * 0.5, wy - 2], [chest * 0.55, shB + tH * 0.4]]), dkOf(tcol), 0, OP(0.16));
  const btn = (x, y, r, c) => { const p_ = pt(x, y); return circ(p_[0], p_[1], r, c, ` stroke="${PAL.ink}" stroke-width="${DW(1.2)}"`); }, band = (y, hw_, hgt, c) => blob(M([[-hw_, y - hgt], [hw_, y - hgt], [hw_ * 1.02, y + hgt], [-hw_ * 1.02, y + hgt]]), c, 2.4, "", 0.5);
  if (back) {
    if (o.collar === "peter") s += blob(M([[-nw * 1.25, shY - 10], [-nw * 0.6, shY - 16], [nw * 0.6, shY - 16], [nw * 1.25, shY - 10], [nw * 1.6, shY + 8], [nw * 0.8, shY + 20], [-nw * 0.8, shY + 20], [-nw * 1.6, shY + 8]]), "#fbf6ea", 2.4, "", 0.7);   // draft-2: the collar's back overlaps the neck base
    s += lnS(M([[0, shY + 14], [1, (bot ? waist : wy) + 4]]), 1.6, dkOf(tcol), 0.4) + lnS(M([[-chest * 0.8, shB + tH * 0.2], [0, shB + tH * 0.25], [chest * 0.8, shB + tH * 0.2]]), 1.5, dkOf(tcol), 0.4);
    if (o.vest) s += clo(M([[-nw * 1.2, shY], [-sho * 0.6, shY + sl * 0.5], [-chest * 0.86, shB + tH * 0.24], [-chest, shB + tH * 0.42], [-wst, wy], [-hip * 0.96, waist + 6], [hip * 0.96, waist + 6], [wst, wy], [chest, shB + tH * 0.42], [chest * 0.86, shB + tH * 0.24], [sho * 0.6, shY + sl * 0.5], [nw * 1.2, shY]]), mix(o.vest, "#8a8a90", 0.25), { w: 2.6 }) + band(wy + 4, wst * 0.5, 5, mix(o.vest, "#000000", 0.2));
    else if (o.braces) for (const sd of [-1, 1]) s += blob(M([[sd * sho * 0.36, shY + sl * 0.4], [sd * sho * 0.48, shY + sl * 0.45], [-sd * hip * 0.2, waist], [-sd * hip * 0.36, waist]]), "#5a3a2a", 2, "", 0.4);
    if (o.coat) s += lnS(M([[0, waist - 10], [1, coatY - 2]]), 2, dkOf(col), 0.7);
    if (o.belt) s += band(o.waisted ? wy + 2 : waist + 6, (o.waisted ? wst : hip) * 1.03, 9, o.belt);
    if (o.sash) s += band(waist + 2, hip * 1.03, 10, o.sash) + bowS(X(0, waist), waist + 2, hip * 0.5, o.sash, sway * 2);
    if (o.apron) s += lnS(M([[-wst, wy + 2], [0, wy + 6], [wst, wy + 2]]), 4, o.apron) + bowS(X(0, wy), wy + 6, wst * 0.42, o.apron, sway * 2);
  } else {
    if (o.coat) { const bp = shB + tH * 0.52; if (o.coatOpen) s += blob(M([[-hip * 0.62, waist + 2], [hip * 0.62, waist + 2], [hip * 0.74, coatY + 3], [-hip * 0.74, coatY + 3]]), legs, 0) + blob(M([[-nw * 1.05, shY - 4], [nw * 1.05, shY - 4], [wst * 0.5, shB + tH * 0.56], [hip * 0.63, waist + 4], [hip * 0.56, waist + 18], [0, waist + 6], [-hip * 0.56, waist + 18], [-hip * 0.63, waist + 4], [-wst * 0.5, shB + tH * 0.56]]), o.vest || o.under || "#f2eee4", 2, "", 0.5);
      else s += blob(M([[-nw * 1.05, shY - 4], [nw * 1.05, shY - 4], [5, bp], [-5, bp]]), o.vest || o.under || "#f2eee4", 2, "", 0.5);
      if (o.vest) { s += blob(M([[-nw * 0.9, shY - 4], [nw * 0.9, shY - 4], [0, shB + tH * 0.34]]), o.under || "#f2eee4", 1.6, "", 0.5); for (let i = 0; i < 4; i++) s += btn(0, shB + tH * (0.44 + i * 0.13), 3.4, "#d8c070"); } }
    if (o.vest && !o.coat) { for (const sd of [-1, 1]) s += clo(M([[sd * nw * 1.2, shY], [sd * sho * 0.6, shY + sl * 0.5], [sd * chest * 0.84, shB + tH * 0.24], [sd * chest * 0.99, shB + tH * 0.42], [sd * wst, wy], [sd * hip * 0.97, waist + 4], [sd * hip * 0.4, waist + 22], [sd * (o.vestOpen ? wst * 0.3 : 3), waist + 6], [sd * (o.vestOpen ? chest * 0.34 : 3), shB + tH * 0.42]]), o.vest, { w: 2.6, pat: o.vestPat });
      if (!o.vestOpen) for (let i = 0; i < 4; i++) s += btn(6, shB + tH * (0.5 + i * 0.13), 3.2, mix(o.vest, "#ffffff", 0.45)); else s += lnS(M([[-chest * 0.5, shB + tH * 0.72], [-chest * 0.86, shB + tH * 0.74]]), 1.6, dkOf(o.vest), 0.6); }
    if (o.braces && !o.vest && !o.coat) for (const sd of [-1, 1]) s += blob(M([[sd * sho * 0.36, shY + sl * 0.4], [sd * sho * 0.49, shY + sl * 0.46], [sd * hip * 0.62, waist], [sd * hip * 0.46, waist]]), "#5a3a2a", 2, "", 0.4) + btn(sd * hip * 0.54, waist - 12, 4, "#c9a64a");
    if (o.henley) { s += blob(M([[-nw * 0.95, shY - 4], [nw * 0.95, shY - 4], [nw * 0.5, shY + 16], [0, shY + 24], [-nw * 0.5, shY + 16]]), sk, 2.2) + lnS(M([[0, shY + 24], [0, shB + tH * 0.52]]), 1.8, dkOf(col), 0.6); for (let i = 0; i < 3; i++) s += btn(5, shY + 40 + i * tH * 0.13, 3.2, "#e8e0d0"); }
    if (o.collar === "shirt" || o.collar === "high") { s += blob(M([[-nw * 0.8, shY - 6], [nw * 0.8, shY - 6], [0, shY + (o.collar === "high" ? 4 : 18)]]), o.collar === "high" ? "#fbf6ea" : sk, 0); for (const sd of [-1, 1]) s += blob(M(o.collar === "high" ? [[sd * 1, shY + 12], [sd * nw * 1.02, shY - 18], [sd * nw * 1.12, shY + 6], [sd * nw * 0.5, shY + 20]] : [[sd * 2, shY + 14], [sd * nw * 1.2, shY - 10], [sd * nw * 1.5, shY + 18], [sd * nw * 0.6, shY + 36]]), o.collarCol || (o.coat || o.vest ? o.under || mix(col, "#ffffff", 0.3) : mix(col, "#ffffff", 0.3)), 2.2); }
    if (o.collar === "peter") for (const sd of [-1, 1]) s += blob(M([[sd * 2, shY - 2], [sd * nw * 1.5, shY - 9], [sd * nw * 2.0, shY + 18], [sd * nw * 1.2, shY + 34], [sd * 5, shY + 22]]), "#fbf6ea", 2.2);
    if (o.collar === "sailor") { s += blob(M([[-nw * 1.1, shY - 6], [nw * 1.1, shY - 6], [sho * 0.7, shY + sl * 0.7], [sho * 0.56, shB + tH * 0.3], [0, shB + tH * 0.46], [-sho * 0.56, shB + tH * 0.3], [-sho * 0.7, shY + sl * 0.7]]), o.sailor || "#3a4a7a", 2.4, "", 0.6) + blob(M([[-nw * 0.8, shY - 6], [nw * 0.8, shY - 6], [0, shB + tH * 0.3]]), sk, 1.6, "", 0.5) + bowS(X(0, shB), shB + tH * 0.44, hw * 0.3, "#c84a4a", 0); }
    if (o.brooch) s += circ(X(0, shB), shY + 16, 5.5, "#c8a050", ` stroke="${PAL.ink}" stroke-width="${DW(1.4)}"`) + circ(X(0, shB), shY + 16, 2.6, "#f6efe0");
    if (o.tie) s += blob(M([[-7, shY + 18], [7, shY + 18], [10, shB + tH * 0.5], [0, shB + tH * 0.6], [-10, shB + tH * 0.5]]), o.tie, 2, "", 0.5) + blob(M([[-8, shY + 12], [8, shY + 12], [6, shY + 26], [-6, shY + 26]]), mix(o.tie, "#000000", 0.15), 1.8, "", 0.5);
    if (o.buttons && !o.coat) { s += lnS(M([[4, shY + 36], [4, wy]]), 1.4, dkOf(col), 0.4); for (let i = 0; i < 4; i++) s += btn(4, shY + 52 + i * tH * 0.16, 3, o.buttons); }
    if (o.coat) { for (const sd of [-1, 1]) s += blob(M([[sd * nw * 1.15, shY - 6], [sd * sho * 0.5, shY + sl * 0.5], [sd * chest * 0.66, shB + tH * 0.25], [sd * (o.coatOpen ? wst * 0.5 : 5), shB + tH * (o.coatOpen ? 0.56 : 0.5)], [sd * nw * 0.95, shY + 16]]), mix(col, "#ffffff", 0.08), 2.4, "", 0.6);
      if (!o.coatOpen) { s += lnS(M([[5, shB + tH * 0.5], [6, coatY - 2]]), 1.8, dkOf(col), 0.7); for (let i = 0; i < 3; i++) s += btn(-4, shB + tH * (0.58 + i * 0.17), 4, mix(col, "#000000", 0.35)); }
      else for (const sd of [-1, 1]) s += lnS(M([[sd * wst * 0.5, shB + tH * 0.56], [sd * hip * 0.62, waist + 4], [sd * hip * 0.72, coatY - 3]]), 2, PAL.ink, 0.9);
      for (const sd of [-1, 1]) s += lnS(M([[sd * hip * 0.5, waist - 2], [sd * hip * 0.95, waist]]), 1.6, dkOf(col), 0.5); if (o.hanky) s += blob(M([[-chest * 0.6, shB + tH * 0.3], [-chest * 0.42, shB + tH * 0.24], [-chest * 0.3, shB + tH * 0.31]]), "#fbf6ea", 1.6, "", 0.4); }
    if (o.apron) { const ap = { pat: { kind: "check", gap: 14, a: "#8aa0c0" } }, hemA = gHem - H * 0.085, wA = hip * 0.7;
      for (const sd of [-1, 1]) s += lnS(M([[sd * chest * 0.4, shB + tH * 0.36], [sd * sho * 0.4, shY + sl * 0.4]]), 4.4, o.apron);
      s += clo(M([[-chest * 0.42, shB + tH * 0.34], [chest * 0.42, shB + tH * 0.34], [wst * 0.7, wy], [-wst * 0.7, wy]]), o.apron, { w: 2.4, ...ap, ten: 0.5 });
      if (!chair && !sit) s += clo([pt(-wst * 0.8, wy), pt(wst * 0.8, wy), pt(hip * 0.78, waist + 6), [X(wA * 1.12, 0) + sx, hemA], [X(wA * 1.12, 0) + sx, hemA], [X(0, 0) + sx, hemA + 6], [X(-wA * 1.12, 0) + sx, hemA], [X(-wA * 1.12, 0) + sx, hemA], pt(-hip * 0.78, waist + 6)], o.apron, { w: 2.6, ...ap }) + blob(M([[hip * 0.12, waist + 44], [hip * 0.54, waist + 44], [hip * 0.52, waist + 84], [hip * 0.14, waist + 84]]), mix(o.apron, "#c8b890", 0.25), 1.8, "", 0.4) + foldsS(hip * 0.5, waist + 20, wA, hemA, o.apron, [-0.5, 0.2]);
      s += band(wy + 1, wst * 1.03, 6, mix(o.apron, "#b8a880", 0.3)); }
    if (o.belt) s += band(o.waisted ? wy + 2 : waist + 6, (o.waisted ? wst : hip) * 1.03, 9, o.belt) + blob(M([[-9, (o.waisted ? wy : waist + 4) - 9], [9, (o.waisted ? wy : waist + 4) - 9], [9, (o.waisted ? wy : waist + 4) + 13], [-9, (o.waisted ? wy : waist + 4) + 13]]), "#c9a64a", 1.8, "", 0.4);
    if (o.sash && !chair) s += band(waist + 2, hip * 1.03, 10, o.sash) + bowS(X(-hip * 0.86, waist), waist + 4, hip * 0.36, o.sash, sway * 2);
    if (o.badge) { const p_ = pt(-chest * 0.5, shB + tH * 0.36); s += blob(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 2 * PI - PI / 2, r = i % 2 ? 7.5 : 17; return [p_[0] + Math.cos(a) * r, p_[1] + Math.sin(a) * r]; }), "#dcc472", 2, "", 0.25) + circ(p_[0] - 3, p_[1] - 4, 3.2, "#fff6c8"); }
    if (o.chain) s += lnS(M([[-hip * 0.62, shB + tH * 0.7], [-hip * 0.2, shB + tH * 0.82], [hip * 0.28, shB + tH * 0.7]]), 3, "#e8c860") + btn(hip * 0.28, shB + tH * 0.7, 5, "#e8c860");
  }
  if (hcCur) HC.rec.push({ kind: "fig", who: o.who, tag: HC.tag, T: HT, cur: hcCur, neck: neckO, torso: torP, pose: o.pose || (wk ? "walk" : "stand"), back });
  s += lap;
  if (o.prop) s += o.prop;
  if (o.held) s += o.held;   // what the hands hold: over the body, under the front arms
  for (const A of arms) if (A.front && !o.armsOver) s += A.svg;
  // ---- THE HEAD on its neck: it turns with the body, tilts about the chin, and never holds still (a slow turn and nod)
  s += g((HC.old ? HL.back : "") + HL.mid + HL.face, HT);
  if (o.mid) s += o.mid;
  if (o.armsOver) for (const A of arms) if (A.front) s += A.svg;
  return s + (o.front || "");
}
// geometry of a figure (card px): head centre, chin, shoulder y, waist y, for props + reach targets
export const figGeo = (who, H = 760, sit = false, seat = 215) => { const d = HD[who], w0 = -(H - d.hh * 1.13) + d.hh * 1.02 + 20 + H * 0.29, hc = -(H - d.hh * 1.13) + (sit === "chair" ? -w0 - seat - 64 : sit ? H * 0.4 : 0), chin = hc + d.hh * 1.02, shY = chin + 20, tH = H * (sit && sit !== "chair" ? 0.27 : 0.29); return { hc, chin, shY, waist: shY + tH, tH, hw: d.hw, hh: d.hh, H }; };

// ---- WARDROBE, June 1912 (o.wear: "night" = nightclothes | "sunday" = church | default). bw = the shoulder width in px.
const NIGHT_M = (H, bw, x = {}) => ({ H, bw, kind: "long", gown: true, hem: 0.17, col: "#ece6d8", henley: true, shoe: "bare", ...x });
const NIGHT_F = (H, bw, pat, x = {}) => ({ H, bw, kind: "long", gown: true, hem: 0.045, col: "#f4eee4", pat, collar: "peter", shoe: "bare", ...x });
const GIRL = (H, bw, sash) => ({ H, bw, kind: "skirt", flare: 11, hem: 0.3, col: "#f8f4ec", collar: "peter", sash, legs: "#efe9dc", shoe: "#2a1e1a", buttons: "#e8e0d0" });
const W_ = {
  josiah: (o) => (o.wear === "night" ? NIGHT_M(790, 204) : { H: 790, bw: 208, kind: "pants", col: "#2e3040", coat: true, under: "#f2eee4", collar: "shirt", tie: "#6a2a2e", legs: "#2a2c3a", shoe: "#1e1a1a", cuff: "#f2eee4", hanky: true }),
  sarah: (o) => (o.wear === "night" ? NIGHT_F(735, 160, { kind: "dots", gap: 30, b: "#c8b0c0", r: 2 }) : { H: 735, bw: 164, kind: "long", waisted: true, hem: 0.045, col: "#f2ece0", skirtCol: "#3e3858", collar: "high", brooch: true, belt: "#2a2440", legs: "#2a2440", shoe: "#1e1a1a", buttons: "#c8b8a8" }),
  herman: (o) => (o.wear === "night" ? NIGHT_M(600, 132) : { H: 600, bw: 136, kind: "pants", col: "#f4f0e6", collar: "shirt", tie: "#2a3a6a", knee: "#4a4e64", socks: "#2a2a34", legs: "#2a2a34", shoe: "#2a1e1a", braces: "on" }),
  katherine: (o) => (o.wear === "night" ? NIGHT_F(580, 124, { kind: "dots", gap: 22, b: "#e0b0b8", r: 2 }) : GIRL(580, 127, "#c86a7a")),
  boyd: (o) => (o.wear === "night" ? NIGHT_M(540, 116) : { H: 540, bw: 119, kind: "pants", col: "#f4f0e6", collar: "sailor", sailor: "#3a4a7a", knee: "#5a5040", socks: "#2a2a34", legs: "#2a2a34", shoe: "#2a1e1a" }),
  paul: (o) => (o.wear === "night" ? NIGHT_M(490, 108, { pat: { kind: "stripe", gap: 16, w: 3, a: "#a8b8d0" } }) : { H: 490, bw: 110, kind: "pants", col: "#f4f0e6", collar: "peter", knee: "#4a5a7a", socks: "#efe9dc", legs: "#efe9dc", shoe: "#2a1e1a", buttons: "#e8e0d0" }),
  lena: (o) => (o.wear === "night" ? NIGHT_F(610, 130, { kind: "dots", gap: 24, b: "#b0c0d8", r: 2 }) : GIRL(610, 133, "#6a8ac0")),
  ina: (o) => (o.wear === "night" ? NIGHT_F(540, 116, { kind: "dots", gap: 22, b: "#e8c0a0", r: 2 }) : GIRL(540, 119, "#e0a040")),
  mary: () => ({ H: 720, bw: 172, kind: "long", waisted: true, hem: 0.04, col: "#6e7c94", skirtCol: "#6e7c94", pat: { kind: "dots", gap: 26, b: "#a8b4c8", r: 2 }, skirtPat: { kind: "dots", gap: 26, b: "#a8b4c8", r: 2 }, collar: "peter", apron: "#f2ecdc", legs: "#3a3a44", shoe: "#2a1e1a", waistK: 0.74, hipK: 0.86, slope: 30 }),
  ross: () => ({ H: 795, bw: 212, kind: "pants", col: "#c8b890", collar: "shirt", vest: "#5a4a3a", vestOpen: true, legs: "#4a4234", shoe: "#2a2018", roll: true }),
  marshal: () => ({ H: 805, bw: 228, kind: "pants", col: "#efe8da", collar: "shirt", under: "#efe8da", vest: "#3a3028", vestPat: { kind: "stripe", gap: 10, w: 2, a: "#241c16" }, tie: "#1e1a1a", legs: "#3a3a44", shoe: "#1a1614", badge: true, garter: "#2a2a34" }),
  preacher: () => ({ H: 745, bw: 150, kind: "pants", col: "#22222c", coat: true, coatLen: 0.13, under: "#eeeae0", collar: "shirt", tie: "#14141a", legs: "#22222c", shoe: "#141418", cuff: "#eeeae0", slope: 26, neckK: 0.38, armK: 1.04 }),
  senator: () => ({ H: 800, bw: 262, kind: "pants", col: "#3a3a4c", coat: true, coatOpen: true, under: "#f4f0e6", collar: "shirt", vest: "#6a5a3a", tie: "#7a2a2a", legs: "#3a3a4c", shoe: "#141418", chain: true, cuff: "#f4f0e6", waistK: 1.0, hipK: 0.86, hanky: true }),
  manA: () => ({ H: 795, bw: 206, kind: "pants", col: "#f0eadc", collar: "shirt", under: "#f0eadc", vest: "#3a4a5a", tie: "#8a2a2a", legs: "#3a3a44", shoe: "#2a2220" }),
  manB: () => ({ H: 790, bw: 204, kind: "pants", col: "#c8b890", collar: "shirt", braces: "on", legs: "#5a4a3a", shoe: "#2a2220", roll: true }),
  womanA: () => ({ H: 735, bw: 162, kind: "long", waisted: true, hem: 0.045, col: "#d8d0c0", skirtCol: "#6a4a30", collar: "peter", belt: "#4a3020", legs: "#3a2a20", shoe: "#2a1a1a", shawl: "#9a9aa2", smallHat: "#2a2228" }),
  womanB: () => ({ H: 735, bw: 162, kind: "long", waisted: true, hem: 0.045, col: "#e8eef0", skirtCol: "#3a5a6a", collar: "peter", belt: "#1e3a4a", legs: "#2a3a4a", shoe: "#2a1a1a" }),
  tm2: () => ({ H: 790, bw: 206, kind: "pants", col: "#d8d0b8", collar: "shirt", vest: "#5a4a3a", tie: "#3a3a2a", legs: "#4a3e32", shoe: "#2a2220" }),
  tm3: () => ({ H: 785, bw: 212, kind: "pants", col: "#5a4a3a", coat: true, under: "#e8e0d0", collar: "shirt", tie: "#2a2a2a", legs: "#3e3a34", shoe: "#2a2220" }),
  tm4: () => ({ H: 795, bw: 206, kind: "pants", col: "#e0d8c4", collar: "shirt", under: "#e0d8c4", vest: "#6a3a3a", tie: "#2a2a2a", legs: "#2e3238", shoe: "#2a2220" }),
  tm5: () => ({ H: 785, bw: 200, kind: "pants", col: "#7a8a9a", collar: "shirt", braces: "on", legs: "#4a4a54", shoe: "#2a2220", roll: true }),
  tm6: () => ({ H: 800, bw: 208, kind: "pants", col: "#efe8da", collar: "shirt", under: "#efe8da", vest: "#4a5a3a", tie: "#6a4a2a", legs: "#5a4a3a", shoe: "#2a2220" }),
  tw1: () => ({ H: 735, bw: 162, kind: "long", waisted: true, hem: 0.045, col: "#c8d8e4", skirtCol: "#3a5a4a", collar: "peter", belt: "#5a4030", legs: "#2a3a30", shoe: "#2a1a1a" }),
  tw2: () => ({ H: 735, bw: 162, kind: "long", waisted: true, hem: 0.045, col: "#e8d8c8", skirtCol: "#7a3a3a", collar: "peter", belt: "#2a2020", legs: "#3a2020", shoe: "#2a1a1a" }),
  tw3: () => ({ H: 730, bw: 164, kind: "long", waisted: true, hem: 0.045, col: "#d8d8e0", skirtCol: "#4a4a56", collar: "peter", belt: "#2a2a34", legs: "#2a2a34", shoe: "#2a1a1a", shawl: "#8a6a5a" }),
  tw4: () => ({ H: 735, bw: 160, kind: "long", waisted: true, hem: 0.045, col: "#f0d8c0", skirtCol: "#4a3a2a", collar: "peter", belt: "#7a5a3a", legs: "#3a2a20", shoe: "#2a1a1a" }),
};
export function cast(who, o = {}) { if (o.side) { const sf = sideFig({ who, ...o }); return o.side < 0 ? g(sf, { sx: -1, sy: 1 }) : sf; }   // a profile figure (side 1 faces screen right, -1 left)
  const w = W_[who](o); let held = o.held || "", front = o.front || "";
  if (w.shawl || w.smallHat) { const G = figGeo(who, w.H), d = HD[who], sho = w.bw / 2;   // FIX 8: a grey shawl over the shoulders and a small dark hat (overlays in card px)
    if (w.shawl) held += blob([[-sho * 0.4, G.shY - 2], [-sho * 1.0, G.shY + 16], [-sho * 1.08, G.shY + G.tH * 0.5], [-sho * 0.5, G.shY + G.tH * 1.0], [0, G.shY + G.tH * 1.14], [sho * 0.5, G.shY + G.tH * 1.0], [sho * 1.08, G.shY + G.tH * 0.5], [sho * 1.0, G.shY + 16], [sho * 0.4, G.shY - 2], [0, G.shY + (o.back ? 4 : 30)]], w.shawl, 3) + [-0.6, -0.2, 0.2, 0.6].map((k) => lnS([[k * sho * 0.9, G.shY + G.tH * 0.4], [k * sho * 0.7, G.shY + G.tH * 1.0]], 1.6, mix(w.shawl, "#000000", 0.35), 0.5)).join("");
    if (w.smallHat && o.pose !== "chair") front += blob([[-d.hw * 1.0, G.hc - d.hh * 0.98], [-d.hw * 0.4, G.hc - d.hh * 1.06], [d.hw * 0.5, G.hc - d.hh * 1.06], [d.hw * 1.05, G.hc - d.hh * 0.98], [d.hw * 0.4, G.hc - d.hh * 0.9], [-d.hw * 0.4, G.hc - d.hh * 0.9]], w.smallHat, 2.6) + blob([[-d.hw * 0.6, G.hc - d.hh * 1.0], [-d.hw * 0.5, G.hc - d.hh * 1.32], [0, G.hc - d.hh * 1.44], [d.hw * 0.5, G.hc - d.hh * 1.3], [d.hw * 0.62, G.hc - d.hh * 1.0]], w.smallHat, 2.6) + lnS([[-d.hw * 0.58, G.hc - d.hh * 1.06], [0, G.hc - d.hh * 1.1], [d.hw * 0.6, G.hc - d.hh * 1.06]], 4, "#6a4a58", 0.9); }
  return fig({ who, ...w, ...o, held, front, e: { ...(w.e || {}), ...(o.e || {}) } }); }
export const castH = (who, o = {}) => W_[who](o).H;


function castIn(K, S, Ls, list, def = {}) {
  const out = [];
  for (const p0 of list || []) { const p = { ...def, ...p0 }, o = { ...p };
    if (p.armsW) { const A = o.arms || ["down", "down"]; o.arms = p.armsW.map((w, i) => { const r = w && toCardPx(K, p.pos, MPP, w); return r ? { to: r, pose: (p.armsPose && p.armsPose[i]) || "palm", bend: p.armsBend ?? 0.16, front: p.armsFront } : A[i]; }); }
    // p.lean (deg, negative = toward screen left): the body bends at the hips (S01b Sarah over the bed, FIX 3): the legs + skirt stay planted (lower copy, no arms),
    // the torso + head + arms are drawn rotated about the hip (upper copy); armsW / arms targets are rotated back so the hands land where asked
    const lean = p.lean || 0, Gl = lean ? geo(p.who, { ...o }) : null, piv = Gl ? Gl.waist + 18 : 0, rotB = (a, [x, y]) => { const c = Math.cos(a * PI / 180), sn = Math.sin(a * PI / 180), dx = x, dy = y - piv; return [dx * c - dy * sn, piv + dx * sn + dy * c]; };
    if (lean && o.arms) o.arms = o.arms.map((a) => (a && a.to ? { ...a, to: rotB(-lean, a.to), elbow: a.elbow ? rotB(-lean, a.elbow) : a.elbow } : a));
    let sxk = 1;   // turnK 0..1: a turn on the spot, front -> profile (the card narrows, the face slides to the side) -> back
    if (p.turnK != null) { const a = clamp(p.turnK), dir = p.turnDir || 1; o.back = a > 0.5; o.e = { ...(o.e || {}), turn: dir * Math.sin(a * PI) * (a > 0.5 ? 1 : 1) }; o.squeeze = Math.max(0.6, Math.abs(Math.cos(a * PI))); }
    if (!p.noShadow && Math.abs(p.pos[1] || 0) < 0.02) { if (p.pose === "sit") { const dx = p.pos[0] - K.C[0], dz = p.pos[2] - K.C[2], dl = Math.hypot(dx, dz) || 1, q = vadd(p.pos, [dx / dl * 0.07, 0, dz / dl * 0.07]); S.add(p.pos, floorShadow(K, q, 0.36, 0.13, 0.36) + floorShadow(K, q, 0.24, 0.08, 0.5), 2.5); } else S.add(p.pos, floorShadow(K, p.pos, 0.26, 0.15, 0.28), 2.5); }
    const shoeSh = p.shoeSh ? (() => { const Wk = W_[p.who](o), hipP = Wk.bw / 2 * (Wk.H < 660 ? 0.7 : HD[p.who].fem ? 0.8 : 0.7), fx = hipP * (Wk.kind === "pants" ? 0.56 : 0.42); return [-1, 1].map((sd) => `<ellipse cx="${n(sd * fx + (p.q || 0) * 8)}" cy="3" rx="34" ry="10" fill="#1a0e06" opacity="0.5"/><ellipse cx="${n(sd * fx + (p.q || 0) * 8)}" cy="2" rx="22" ry="6" fill="#0e0803" opacity="0.45"/>`).join(""); })() : "";   // a tight contact shadow under each shoe (S08)
    const c = cardAt(S, K, Ls, p.pos, MPP, () => { let s = shoeSh + (p.side && p.who !== "axeman" ? `<g transform="scale(${p.side < 0 ? -1 : 1},1)">${sideFig(o)}</g>` : cast(p.who, p.side && p.who === "axeman" ? { ...o, view: 1 } : o));
      if (lean) { const id = uid("ln"); s = `<clipPath id="${id}a"><rect x="-900" y="${n(piv - 24)}" width="1800" height="2400"/></clipPath><clipPath id="${id}b"><rect x="-900" y="-2400" width="1800" height="${n(2400 + piv + 34)}"/></clipPath><g clip-path="url(#${id}a)">${cast(p.who, { ...o, noArms: true })}</g><g transform="rotate(${n(lean)} 0 ${n(piv)})"><g clip-path="url(#${id}b)">${s}</g></g>`; } if (p.side < 0 && p.who === "axeman") s = `<g transform="scale(-1,1)">${s}</g>`; if (sxk < 0.999) s = `<g transform="scale(${ns(sxk)},1)">${s}</g>`; if (p.k) s = `<g transform="scale(${p.k})">${s}</g>`; if (p.alpha != null && p.alpha < 0.999) s = `<g opacity="${ns(p.alpha)}">${s}</g>`; return p.blur ? `<g style="filter:blur(${n(p.blur * AK)}px)">${s}</g>` : s; }, p.bias || 0, { lit: p.lit, lo: p.lo ?? 0.7, flip: p.flip ? -1 : 1 });
    out.push(c);
    // v2 measuring pass: the head's height on screen (px) and the eye line y, per person in the shot
    { const cc = toCam(K, p.pos); if (cc[2] > 0.3 && HD[p.who]) { const Hh = castH(p.who, o), Gg = figGeo(p.who, Hh, p.pose === "chair" ? "chair" : p.pose === "sit", p.seat ?? 215), k = (p.k || 1) * K.f3 * MPP / cc[2], eye = proj(K, vadd(p.pos, [0, -Gg.hc * MPP * (p.k || 1), 0])), q0 = proj(K, p.pos);
      if (eye && q0) HEADS.push({ who: p.who, head_px: Math.round(2.15 * HD[p.who].hh * k), eye_y: Math.round(q0[1] + Gg.hc * k), x: Math.round(q0[0]) }); } } }
  return out;
}
export const HEADS = [];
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
const mulP = (P, col, op) => (P ? `<path d="${pth(P)}Z" fill="${col}" opacity="${ns(op)}" style="mix-blend-mode:multiply"/>` : "");
const scrP = (P, col, op) => (P ? `<path d="${pth(P)}Z" fill="${col}" opacity="${ns(op)}" style="mix-blend-mode:screen"/>` : "");
const clipTo = (P, inner) => { if (!P) return ""; const id = uid("cl"); return `<clipPath id="${id}"><path d="${pth(P)}Z"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const lampFlick = (t, seed = 0) => 0.9 + 0.06 * Math.sin(t * 9.1 + seed) * Math.sin(t * 2.7 + seed) + 0.04 * Math.sin(t * 23.3 + seed * 3);
// draft-2: the ROOM lights flicker slowly (no 23 Hz term): the fast term made lit surfaces step across a toon band for two frames (S20a 62.93 floor, S22)
const lampSlow = (t, seed = 0) => 0.9 + 0.05 * Math.sin(t * 2.7 + seed) * Math.sin(t * 1.3 + seed * 0.7) + 0.02 * Math.sin(t * 5.1 + seed * 3);

// ---- SIDE VIEW (a true profile) of any cast member, card px, feet at 0, facing +x. o: walk (phase), stance, near / far
// ({ to: [x, y] the wrist, pose, bar }), nod, tilt, prop, over, e. Two-bone legs with planted feet (the body rides on the
// lower foot), a skirt that hangs from the hip and trails the back leg (never an egg), arms that swing against the legs.
export function sideFig(o = {}) {
  const who = o.who || "manA", Wd = { ...W_[who](o), ...o }, d = HD[who], H = Wd.H, bw = Wd.bw, sk = d.sk || SK, col = Wd.col, kind = Wd.kind, pants = kind === "pants", seed = d.seed + 900, L = idle(seed), fem = !!d.fem, kidB = H < 660, hh = d.hh, hw = d.hw;
  const G = figGeo(who, H), ph = o.walk, wk = ph != null, f = wk ? ph * 2 * PI : 0, br = L.breath, sway = L.sway, sway2 = L.sway2, sho = bw / 2, aw = clamp(bw * 0.2 + 5, 26, 54), tH = G.tH, sl = Wd.slope ?? (fem ? 24 : kidB ? 18 : 16), nw = hw * (Wd.neckK ?? (kidB ? 0.36 : fem ? 0.36 : 0.46));
  const td = bw * 0.2, hipF = sho * (Wd.hipK ?? (fem && !kidB ? 0.8 : 0.7)), legs = Wd.legs || "#3a3640", shoeC = Wd.shoe === "bare" ? sk : (Wd.shoe || "#2a2220"), skc = Wd.skirtCol || col, trou = Wd.knee || legs, dkOf = (c) => mix(c, "#1a1440", 0.42), far_ = (c) => mix(c, "#14102a", 0.2);
  const belly = Wd.waistK > 0.9 ? 0.5 : kidB ? 0.1 : fem ? 0 : 0.04, bust = fem && !kidB ? 0.16 : 0, A = wk ? (pants ? 0.4 : kind === "skirt" ? 0.38 : 0.27) : 0, hipY0 = G.waist + H * 0.03, LL = -hipY0 - 30, Lt = LL * 0.5, Ls = LL * 0.5;
  const legK = (phi, far) => { const th = wk ? A * Math.sin(phi) : o.stance ? (far ? -0.14 : 0.14) : (far ? -0.045 : 0.04), kb = wk ? 0.95 * Math.max(0, Math.cos(phi)) ** 1.3 * (1 - 0.45 * Math.max(0, Math.sin(phi))) + 0.05 : o.stance && !far ? 0.16 : 0.02, hx = far ? 5 : -3;
    const kn = [hx + Lt * Math.sin(th), Lt * Math.cos(th)], an = [kn[0] + Ls * Math.sin(th - kb), kn[1] + Ls * Math.cos(th - kb)]; return { hx, kn, an, pitch: wk ? clamp(kb * 0.6 - th * 0.35, -0.3, 0.9) : 0, far }; };
  const LN = legK(f, false), LF = legK(f + PI, true), hy = -(Math.max(LN.an[1], LF.an[1]) + 30), up = hy - hipY0, shY = G.shY + up - br * 1.6, shB = G.shY + up, waist = G.waist + up, wy = shB + tH * 0.72, hc = G.hc + up - br * 1.6;
  const ksh = clamp(hipF / 70, 0.6, 1.05), shoeP = (K) => { const a = [K.an[0], hy + K.an[1]], P = (Wd.shoe === "bare" ? [[-14, -6], [12, -8], [24, 8], [50, 19], [57, 26], [49, 31], [-16, 31], [-21, 12]] : [[-17, -8], [13, -10], [26, 5], [54, 15], [61, 25], [53, 31], [-19, 31], [-23, 10]]).map(([x, y]) => rot2([a[0] + x * ksh, a[1] + y * ksh], -K.pitch, a));
    return blob(P, K.far ? far_(shoeC) : shoeC, 2.8) + (Wd.shoe === "bare" ? "" : lnS([P[5], P[6]], 2, mix(shoeC, "#ffffff", 0.3), 0.6)); };
  const tw = hipF * 0.9, legP = (K) => { const h_ = [K.hx, hy], kn = [K.kn[0], hy + K.kn[1]], an = [K.an[0], hy + K.an[1] - 4], c = K.far ? far_(trou) : trou; let s_ = shoeP(K);
    if (pants && Wd.knee) { const st = K.far ? far_(Wd.socks || legs) : (Wd.socks || legs), m = [lerp(kn[0], an[0], 0.14), lerp(kn[1], an[1], 0.14)]; return s_ + limb([kn, an], [tw * 0.6, tw * 0.44], st, 2.8) + limb([h_, kn, m], [tw, tw * 0.82, tw * 0.74], c, 3) + lnS([[m[0] - tw * 0.36, m[1] - 5], [m[0] + tw * 0.36, m[1] - 5]], 1.8, dkOf(c), 0.7); }
    if (pants) return s_ + limb([h_, kn, an], [tw, tw * 0.8, tw * 0.62], c, 3);
    return s_ + limb([h_, kn, an], [tw * 0.62, tw * 0.52, tw * 0.4], K.far ? far_(Wd.shoe === "bare" ? sk : legs) : (Wd.shoe === "bare" ? sk : legs), 2.8); };
  // arms: the shoulder joint, the swing against the same-side leg, or a reach to o.near.to / o.far.to
  const S0 = { x: -td * 0.1, y: shY + sl + 10 }, L1 = tH * 0.6 * (Wd.armK || 1), L2 = tH * 0.57 * (Wd.armK || 1), hs = aw / 190, sleeve = Wd.sleeve || col;
  const armP = (spec, far) => { let E, W, pose = "open"; if (spec && spec.to) { W = { x: spec.to[0], y: spec.to[1] }; pose = spec.pose || (spec.bar ? "hold" : "open"); E = ik2(S0, W, L1, L2, { x: S0.x - 60, y: S0.y + L1 }, 1); }
    else { const a1 = wk ? (far ? 1 : -1) * 0.5 * Math.sin(f) : (far ? -0.04 : 0.05) + 0.012 * br, eb = 0.16 + (wk ? 0.3 * Math.max(0, (far ? 1 : -1) * Math.sin(f)) : 0); E = { x: S0.x + L1 * Math.sin(a1), y: S0.y + L1 * Math.cos(a1) }; W = { x: E.x + L2 * Math.sin(a1 + eb), y: E.y + L2 * Math.cos(a1 + eb) }; pose = spec && spec.pose ? spec.pose : "open"; }
    return armS(S0, E, W, { aw: aw * 0.94, hs, sleeve: far ? far_(sleeve) : sleeve, skin: far ? mix(sk, "#3a2a50", 0.15) : sk, pose, sd: -1, bar: spec && spec.bar, pat: sleeve === col ? Wd.pat : null, cuff: Wd.cuff, roll: Wd.roll, garter: Wd.garter, root: !far }); };
  let s = armP(o.far, true) + legP(LF) + legP(LN);
  // the skirt / dress / gown in profile: front and back fall straight from the hip, the hem trails the back foot
  const hemY = -H * (Wd.hem ?? (kind === "long" ? 0.05 : 0.27)), fxm = Math.max(LN.an[0], LF.an[0]), bxm = Math.min(LN.an[0], LF.an[0]), kxm = Math.max(LN.kn[0], LF.kn[0]);
  const xf = Math.max(td * 1.02, (kind === "skirt" ? kxm : fxm * 0.82) + td * 0.5) + sway * 2, xb = Math.min(-td * 1.16, (kind === "skirt" ? Math.min(LN.kn[0], LF.kn[0]) : bxm * 0.82) - td * 0.62) + sway2 * 4;
  const hemL = [[xf, hemY], [xf, hemY], [lerp(xf, xb, 0.35), hemY + 5], [lerp(xf, xb, 0.7), hemY - 1], [xb, hemY + 2], [xb, hemY + 2]], foldL = (x0, y0, c) => [0.25, 0.55, 0.82].map((u, i) => lnS([[lerp(x0 + td * 0.5, x0 - td * 0.9, u), y0], [lerp(xf, xb, u) * 0.92, lerp(y0, hemY, 0.6)], [lerp(xf, xb, u * 0.96 + 0.03), hemY - 5]], 1.7, dkOf(c), 0.5 - 0.08 * i)).join("");
  if (!pants && !Wd.gown) { const tp = Wd.waisted ? [[td * 0.64, wy - 6], [td * 0.9, waist + 8]] : [[td * 0.86, waist - 6]], tb = Wd.waisted ? [[-td * 1.1, waist + H * 0.03], [-td * 0.56, wy - 6]] : [[-td * 0.95, waist - 6]];
    s += clo([...tp, ...hemL, ...tb], skc, { pat: Wd.skirtPat ?? (Wd.skirtCol ? null : Wd.pat) }) + foldL(0, waist + 20, skc); }
  // the torso: chest, belly, the small of the back, the seat; a coat or a gown carries on down
  const coatY = waist + H * (Wd.coatLen ?? 0.09), front = [[td * 0.3, shY - 10], [td * (0.96 + bust), shB + tH * 0.32], [td * (0.8 + belly * 1.1 - (bust ? 0.14 : 0)), wy - tH * 0.02]], backP = [[-td * 0.62, wy - tH * 0.02], [-td * 1.0, shB + tH * 0.26], [-td * 0.55, shY - 6]];
  const bot = Wd.gown ? [[td * (0.92 + belly), waist + 6], ...hemL, [-td * 1.06, waist + H * 0.03]] : Wd.coat ? [[td * (0.9 + belly), waist + 4], [td * (0.86 + belly * 0.6), coatY], [td * (0.86 + belly * 0.6), coatY], [-td * 1.04, coatY], [-td * 1.04, coatY], [-td * 1.08, waist + 6]]
    : Wd.waisted ? [[td * 0.66, wy + 10], [-td * 0.58, wy + 10]] : pants ? [[td * (0.8 + belly), waist - 2], [td * 0.56, waist + H * 0.07], [-td * 0.6, waist + H * 0.078], [-td * 1.04, waist + H * 0.02]] : [[td * 0.86, waist - 4], [td * 0.84, waist + 4], [-td * 0.94, waist + 4], [-td * 0.96, waist - 4]];
  const tcol = Wd.vest && !Wd.coat ? Wd.vest : col;
  if (pants && !Wd.coat) s += blob([[td * (0.8 + belly), waist - 8], [td * 0.6, waist + H * 0.075], [-td * 0.6, waist + H * 0.08], [-td * 1.06, waist + H * 0.025], [-td * 0.86, waist - 8]], trou, 3);
  // draft-3: the neck follows the head's own nod (it used o.nod only, the head also nods with the idle life) and ends deeper inside the skull;
  // the hair that hangs behind the neck is drawn under the neck and the body
  const e = lifeE(seed, o.e || {}, o), HR = (o.nod || 0) + (o.still ? 0 : L.nod * 1.2), HT = { x: td * 0.2, y: hc, r: HR }, ca = Math.cos(HR * PI / 180), sa = Math.sin(HR * PI / 180);
  const HL = headSideL(who, { ...e, hang: HR, night: Wd.gown }), hcCur = HC.on ? HC.cur : null;
  const neckO = { base: { x: -td * 0.02, y: shY + (HC.old ? 10 : 22) }, head: HC.old ? { x: td * 0.2 - hw * 0.22, y: hc } : { x: td * 0.2 - hw * 0.22 * ca, y: hc - hw * 0.22 * sa }, rot: HC.old ? o.nod || 0 : HR, jaw: hh * (HC.old ? 0.9 : 0.55), wTop: nw * 0.95, wBot: nw * (HC.old ? 1.12 : 0.85), skin: sk, skinS: mix(sk, "#5a2a50", 0.4), lw: 3 * AK };
  if (HL.back && !HC.old) s += g(HL.back, HT);
  s += attachedNeck(neckO);
  s += clo([...front, ...(pants && !Wd.coat ? [[td * (0.8 + belly), waist - 2], [-td * 0.84, waist - 2]] : bot), ...backP], tcol, { pat: Wd.vest && !Wd.coat ? Wd.vestPat : Wd.pat, w: 3.2 });
  if (Wd.gown) s += foldL(0, shB + tH * 0.5, col);
  if (Wd.vest && !Wd.coat) s += blob([[td * 0.2, shY - 6], [td * 0.5, shY + 6], [td * 0.3, shY + 22], [-td * 0.1, shY + 8]], Wd.under || col, 2, "", 0.6);
  if (Wd.collar) s += blob([[td * 0.08, shY - 8], [td * 0.4, shY - 13], [td * 0.5, shY + 3], [td * 0.2, shY + 8]], Wd.collar === "sailor" ? (Wd.sailor || "#3a4a7a") : "#fbf6ea", 2.2, "", 0.7) + (Wd.collar === "sailor" ? blob([[-td * 0.5, shY - 4], [td * 0.1, shY - 2], [-td * 0.1, shB + tH * 0.3], [-td * 0.94, shB + tH * 0.26]], Wd.sailor || "#3a4a7a", 2.2, "", 0.6) : "");
  if (Wd.tie) s += blob([[td * 0.4, shY + 12], [td * 0.62, shY + 14], [td * (0.92 + bust), shB + tH * 0.4], [td * 0.74, shB + tH * 0.46]], Wd.tie, 1.8, "", 0.5);
  if (Wd.coat) s += lnS([[td * 0.42, shY + 2], [td * 0.9, shB + tH * 0.3], [td * (0.72 + belly), shB + tH * 0.52]], 2, dkOf(col), 0.8) + lnS([[td * (0.72 + belly), shB + tH * 0.52], [td * (0.8 + belly * 0.6), coatY - 4]], 1.6, dkOf(col), 0.6);
  if (Wd.belt) s += blob([[td * 0.68, wy - 4], [td * 0.7, wy + 12], [-td * 0.6, wy + 12], [-td * 0.6, wy - 4]], Wd.belt, 2.2, "", 0.5);
  if (Wd.sash) s += blob([[td * 0.88, waist - 8], [td * 0.9, waist + 10], [-td * 0.98, waist + 10], [-td * 0.98, waist - 8]], Wd.sash, 2.2, "", 0.5) + bowS(-td * 1.0, waist + 2, td * 0.5, Wd.sash, sway * 2);
  if (Wd.apron) { s += clo([[td * 0.5, shB + tH * 0.34], [td * (0.99 + bust), shB + tH * 0.36], [td * 0.7, wy], [td * 0.3, wy]], Wd.apron, { w: 2.2, pat: { kind: "check", gap: 14, a: "#8aa0c0" } }) + clo([[td * 0.2, wy + 4], [td * 0.7, wy + 4], [td * 0.92, waist + 8], [xf + 3, hemY - H * 0.085], [xf + 3, hemY - H * 0.085], [xf - td * 0.8, hemY - H * 0.08], [-td * 0.1, waist + 10]], Wd.apron, { w: 2.4, pat: { kind: "check", gap: 14, a: "#8aa0c0" } });
    s += lnS([[td * 0.7, wy + 2], [-td * 0.58, wy + 4]], 4, Wd.apron) + bowS(-td * 0.66, wy + 6, td * 0.36, Wd.apron, sway * 2); }
  if (Wd.badge) s += circ(td * 0.6, shB + tH * 0.36, 7, "#dcc472", ` stroke="${PAL.ink}" stroke-width="${DW(1.6)}"`);
  if (Wd.chain) s += lnS([[td * (0.9 + belly), shB + tH * 0.7], [td * (0.6 + belly), shB + tH * 0.8], [td * 0.3, shB + tH * 0.7]], 3, "#e8c860");
  if (hcCur) HC.rec.push({ kind: "side", who, tag: HC.tag, T: HT, cur: hcCur, neck: neckO, torso: [...front, ...(pants && !Wd.coat ? [[td * (0.8 + belly), waist - 2], [-td * 0.84, waist - 2]] : bot), ...backP], pose: "side" });
  s += g((HC.old ? HL.back : "") + HL.mid + HL.face, HT);
  s += (o.prop || "") + armP(o.near, false) + (o.over || "");
  return g(s, { r: (o.tilt || 0) + (wk ? 1.5 : 0) });
}
// a 3/4 or side or front pose of any cast member for the turnaround sheet: view 0 front, 0.5 three-quarter, 1 profile, 2 back
export function turnaround(who, view, o = {}) {
  if (view >= 2) return cast(who, { ...o, back: true });
  if (view >= 1) return sideFig({ who, ...o });
  if (view <= 0) return cast(who, o);
  return cast(who, { ...o, q: 0.85 });
}

// ================================================================ PROPS of 1918-19 (design px; origin noted per prop)
// THE AXE v2 (1 px = 1 mm): origin = the eye. A forged head (#4a5560) 0.2 m long, the bit to the left with a honed bevel
// (#cfdbe6, 13 px) and one nick, the poll to the right; a wedge in the eye; a curved hickory haft (#b98a52) 0.9 m with a
// darker hand-worn grip and a swelled knob. shine 0..1 = the glint on the edge
const AXE_HEAD = [-175, -58, -150, -48, -60, -30, -20, -42, 40, -42, 52, -34, 52, 34, 40, 42, -20, 42, -60, 40, -150, 92, -175, 108];
export function axe(o = {}) {
  const { seed = 80000, shine = 0.5 } = o, steel = "#4a5560", haft = "#b98a52", grip = "#8a5e36"; let s = "";
  s += tube(pp(0, 30, 10, 300, -4, 620, 6, 890), [36, 33, 34, 40], haft, { seed: seed + 1, w: 3.2 }) + tube(pp(-3, 640, 6, 890), [35, 41], grip, { seed: seed + 7, w: 2.4 }) + shape(ell(6, 900, 26, 16, 10), mix(grip, "#2a1808", 0.3), { seed: seed + 2, w: 2.8 });
  s += grain(-8, 60, 24, 560, { seed: seed + 3, ang: PI / 2, dens: 1.2 }) + ink(pp(14, 80, 18, 300, 6, 600), { w: 3.4, col: "#f2d4a0", op: 0.5 }) + [0, 1, 2].map((i) => fine(pp(-12, 690 + i * 60, 18, 700 + i * 60), { w: 1.6, op: 0.35 })).join("");
  s += shape(pp(...AXE_HEAD), steel, { seed: seed + 4, w: 3.6 }) + op_(shape(pp(-60, 14, 40, 14, 52, 34, 40, 42, -20, 42, -60, 40), "#2e3640", { line: false }), 0.55);
  // the honed bevel along the bit, with one nick
  s += shape(pp(-175, -58, -160, -53, -158, 20, -150, 26, -160, 32, -160, 100, -175, 108), mix("#cfdbe6", steel, 0.35 * (1 - shine)), { seed: seed + 5, w: 2 }) + ink(pp(-170, -50, -172, 96), { w: 2.4, col: "#ffffff", op: 0.5 + 0.4 * shine });
  s += shape(pp(-14, -42, 14, -42, 10, -30, -10, -30), "#7a5030", { seed: seed + 8, w: 1.8 }) + ink(pp(-6, -41, 6, -31), { w: 2, col: "#3a2414" });   // the haft's end in the eye + its wedge
  s += dots(-130, -30, 160, 110, 12, { seed: seed + 6, col: "#6a4a3a", r0: 2.6, op: 0.45 }) + ink(pp(-140, -36, -40, -24, 30, -32), { w: 3, col: "#8a9aac", op: 0.6 });
  if (shine > 0.3) s += glint(-172, -20, 30 * shine, "#f4f8ff") + glint(-168, 70, 16 * shine, "#e8f0ff");
  return s;
}
// the ghost the axe leaves on a sooty wall: its shape, paler (origin as the axe)
export const axeGhost = (op = 0.22) => `<g opacity="${op}"><path d="M${pp(...AXE_HEAD).map((p) => p.join(",")).join("L")}Z" fill="#e8e0d0"/><path d="M-14,30L22,30L22,880L-12,880Z" fill="#e8e0d0"/></g>`;
// the iron L-hook under the axe head: a wall plate, the bar out, its tip turned up (origin = the axe's eye)
// v4 (Sol r1 fix 26): o.lit = the moonlit hook once the axe has gone: a pale patch on the wall behind it, a thicker iron L
// with a bright top edge and a glint at the tip (it must read inside the Axeman's shadow while it swings)
export const hook = (o = {}) => { const { seed = 80050, swing = 0, lit = 0 } = o; if (lit > 0.01) return `<ellipse cx="-70" cy="76" rx="130" ry="90" fill="#9ab8d8" opacity="${ns(0.32 * lit)}" style="filter:blur(18px)"/>` + poly(pp(-60, 40, -10, 40, -10, 120, -60, 120), "#2e2e38", { seed, w: 2.6 }) + `<circle cx="-35" cy="58" r="5" fill="#b8c0cc"/><circle cx="-35" cy="102" r="5" fill="#b8c0cc"/>` + g(ink(pp(-35, 82, -60, 76, -112, 68, -120, 40), { w: 18, col: "#16161e", seed: seed + 1, taper: 0.05 }) + ink(pp(-38, 74, -62, 69, -108, 61, -113, 42), { w: 4.4, col: "#e4ecf8", op: lit, seed: seed + 2, taper: 0.1 }) + glint(-115, 42, 12 * lit, "#f4f8ff"), { x: -35, y: 80, r: swing, px: -35, py: 80 });
  return poly(pp(-60, 40, -10, 40, -10, 120, -60, 120), "#2e2e38", { seed, w: 2.6 }) + `<circle cx="-35" cy="58" r="5" fill="#8a8a98"/><circle cx="-35" cy="102" r="5" fill="#8a8a98"/>` + g(ink(pp(-35, 80, -60, 74, -110, 66, -116, 46), { w: 12, col: "#22222c", seed: seed + 1, taper: 0.06 }) + ink(pp(-40, 76, -104, 66), { w: 2.6, col: "#9aa2b4", op: 0.8 }), { x: -35, y: 80, r: swing, px: -35, py: 80 }); };
// the cold chisel / framing chisel: origin = the cutting edge, the tool pointing toward -x
export function chiselOld(o = {}) { const { seed = 80100 } = o; let s = shape(pp(0, -14, 120, -18, 130, -10, 130, 10, 120, 18, 0, 14), "#9aa4b4", { seed, w: 2.6 }) + poly(pp(130, -20, 150, -20, 150, 20, 130, 20), "#c9a64a", { seed: seed + 1, w: 2.2 });
  s += shape(pp(150, -24, 300, -28, 320, -18, 320, 18, 300, 28, 150, 24), "#a86a3a", { seed: seed + 2, w: 2.8 }) + grain(160, -18, 150, 36, { seed: seed + 3, dens: 2 }) + ink(pp(4, -8, 116, -12), { w: 2.4, col: "#f0f6ff", op: 0.8 }); return s; }
// kerosene lamp: base centre (0,0), ~420 tall: brass foot, glass font with oil, burner, glass chimney; low = wick turned down
export function keroLamp(o = {}) {
  const { seed = 80200, t = 0, low = 0.5 } = o, fl = lampFlick(t, seed); let s = "";
  s += shape(pp(-70, 0, -60, -30, -26, -50, 26, -50, 60, -30, 70, 0), SC.brass, { seed, w: 2.8 }) + tube(pp(0, -50, 0, -110), [30, 22], SC.brass, { seed: seed + 1, w: 2.4 });
  s += shape(pp(-60, -110, -82, -170, -60, -230, 60, -230, 82, -170, 60, -110), "#b8d4cc", { seed: seed + 2, w: 2.8 }) + op_(shape(pp(-70, -150, 70, -150, 60, -112, -60, -112), "#d8a83a", { line: false }), 0.7) + ink(pp(-50, -210, -62, -150), { w: 4, col: "#ffffff", op: 0.6 });
  s += poly(pp(-40, -230, 40, -230, 34, -262, -34, -262), SC.brass, { seed: seed + 3, w: 2.4 });
  if (o.bead) { s += pool(0, -272, 120, 110, "#6fa8ff", 0.55) + `<circle cx="0" cy="-272" r="10" fill="#6fa8ff"/><circle cx="-2" cy="-274" r="4" fill="#e8f4ff"/>`; return s; }
  const fh = (30 + 50 * low) * fl; s += shape(pp(-12, -268, 0, -268 - fh, 12, -268), "#ffd060", { line: false }) + shape(pp(-6, -268, 0, -268 - fh * 0.6, 6, -268), "#fff6d0", { line: false });
  if (o.bare) return s;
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
// v4 (Sol r1 fix 25): o.glow = ONLY the lamp-lit overlay (drawn undimmed over the dimmed machine): a sheen band sweeping
// round the grooves, the label turning, the stylus contact catching the lamp, the tone arm's brass edge
export function gramophone(o = {}) { const { seed = 81400, t = 0, play = 1 } = o, oak = "#a8703a"; let s = "";
  if (o.glow) { const a = t * 2 * PI * 0.55 * play, G = [];
    for (let i = 0; i < 3; i++) { const r = 70 + i * 26, a0 = a + i * 0.5; G.push(`<path d="M${n(Math.cos(a0) * r)},${n(-180 + Math.sin(a0) * r * 0.227)} A${n(r)},${n(r * 0.227)} 0 0 1 ${n(Math.cos(a0 + 0.9) * r)},${n(-180 + Math.sin(a0 + 0.9) * r * 0.227)}" stroke="#f0e4c8" stroke-width="${n(5 - i)}" fill="none" opacity="${ns(0.55 - i * 0.1)}" stroke-linecap="round"/>`); }
    return ink(ell(0, -180, 130, 29, 18), { w: 1.6, col: "#8a8a9a", closed: true, op: 0.6 }) + ink(ell(0, -180, 90, 20, 16), { w: 1.4, col: "#7a7a8a", closed: true, op: 0.5 }) + G.join("")
      + shape(ell(0, -180, 40, 10, 10), "#d8463a", { seed: seed + 5, w: 1.6 }) + `<ellipse cx="${n(Math.cos(a * 2.2) * 22)}" cy="${n(-180 + Math.sin(a * 2.2) * 5)}" rx="8" ry="2.6" fill="#ffe08a"/>`
      + ink(pp(120, -190, 110, -260, 40, -300), { w: 4, col: "#ffe2a0", op: 0.8 }) + ink(pp(120, -190, 60, -186), { w: 3, col: "#e8e8f0", op: 0.8 })
      + `<ellipse cx="60" cy="-184" rx="34" ry="12" fill="#ffd890" opacity="0.5" style="filter:blur(6px)"/><circle cx="60" cy="-185" r="5" fill="#fff4d0"/>` + glint(62, -190, 14, "#fff8e0"); }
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
export function wallClock(o = {}) { const { seed = 81500, t = 0, hm = [12, 14], faceK = 1 } = o, oak = "#7a4a2a"; let s = "", f = "";
  s += shape(pp(-120, 0, -150, 30, -150, 250, -110, 290, -110, 580, 0, 640, 110, 580, 110, 290, 150, 250, 150, 30, 120, 0), oak, { seed, w: 3.2 }) + grain(-100, 300, 200, 260, { seed: seed + 1, ang: PI / 2 });
  s += poly(pp(-80, 300, 80, 300, 80, 560, -80, 560), "#2a1a14", { seed: seed + 2, w: 2.2 });
  const sw = Math.sin(t * PI) * 12; s += g(ink(pp(0, 0, 0, 180), { w: 4, col: SC.brass }) + shape(ell(0, 196, 30, 30, 14), SC.brass, { seed: seed + 3, w: 2.2 }) + `<circle cx="-8" cy="188" r="8" fill="#fff6d0"/>`, { x: 0, y: 310, r: sw });
  s += ink(pp(-70, 310, -40, 550), { w: 4, col: "#ffffff", op: 0.18 });
  f += shape(ell(0, 140, 112, 112, 22), "#e8dcc0", { seed: seed + 4, w: 3 }) + shape(ell(0, 140, 96, 96, 22), "#f8f2e2", { seed: seed + 5, w: 2 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, r0 = i % 3 ? 78 : 70; f += ink(pp(Math.sin(a) * r0, 140 - Math.cos(a) * r0, Math.sin(a) * 92, 140 - Math.cos(a) * 92), { w: i % 3 ? 4 : 6, col: "#2a2228" }); }
  const H = (deg, L, w) => `<path d="M${n(-Math.sin(deg * PI / 180) * 12)},${n(140 + Math.cos(deg * PI / 180) * 12)} L${n(Math.sin(deg * PI / 180) * L)},${n(140 - Math.cos(deg * PI / 180) * L)}" stroke="#1a1418" stroke-width="${w}" stroke-linecap="round"/>`;
  const big = faceK > 1;   // v3 S17: the face fills the case width, longer black hands (12:14 reads at once)
  f += H(((hm[0] % 12) + hm[1] / 60) * 30, big ? 59 : 52, big ? 11 : 9) + H(hm[1] * 6, big ? 92 : 80, big ? 7 : 6) + shape(ell(0, 140, 8, 8, 7), "#1a1418", { line: false }) + ink(ell(-40, 100, 70, 70, 10, 3.4).slice(0, 4), { w: 4, col: "#ffffff", op: 0.4 });
  return s + (big ? `<g transform="translate(0,140) scale(${faceK}) translate(0,-140)">${f}</g>` : f); }
// a framed photograph (sepia couple / a baby), origin = base centre on a surface (stand), ~200 tall
export const photoFrame = (o = {}) => { const { seed = 81600, kind = 0 } = o; let s = poly(pp(-80, 0, 80, 0, 80, -200, -80, -200), kind % 2 ? "#c9a64a" : "#3a2418", { seed, w: 2.6 }) + poly(pp(-62, -18, 62, -18, 62, -182, -62, -182), "#d8c8a0", { seed: seed + 1, w: 1.6 });
  if (kind % 3 === 0) s += shape(ell(-22, -120, 16, 20, 8), "#a08868", { line: false }) + shape(ell(22, -116, 16, 20, 8), "#a08868", { line: false }) + shape(pp(-50, -18, -40, -90, 40, -90, 50, -18), "#6a5040", { line: false });
  else s += shape(ell(0, -110, 30, 34, 10), "#a08868", { line: false }) + shape(pp(-40, -18, -30, -70, 30, -70, 40, -18), "#e8dcc4", { line: false }); return s; };
// brass shop scale (origin = base centre), ~360 wide; tin cash box (open, coins) with glint 0..1
export function brassScale(o = {}) { const { seed = 81700, t = 0 } = o, tl = Math.sin(t * 0.8) * 3; let s = poly(pp(-100, 0, 100, 0, 80, -40, -80, -40), SC.brass, { seed, w: 2.6 }) + tube(pp(0, -40, 0, -200), [18, 14], SC.brass, { seed: seed + 1, w: 2 });
  s += g(ink(pp(-170, 0, 170, 0), { w: 8, col: SC.brass }) + [-160, 160].map((x) => ink(pp(x, 0, x - 40, 70), { w: 2, col: "#6a5a3a" }) + ink(pp(x, 0, x + 40, 70), { w: 2, col: "#6a5a3a" }) + shape(pp(x - 60, 70, x + 60, 70, x + 44, 96, x - 44, 96), SC.brass, { seed: seed + x, w: 2.4 })).join(""), { y: -200, r: tl }); return s + glint(-30, -190, 12); }
export function cashBox(o = {}) { const { seed = 81800, t = 0, glow = 1 } = o, jap = "#1e2a24", japL = "#34443a", gold = "#c9a64a"; let s = "";   // 1 px = 1 mm; 300 wide, sides 100
  // v4 (Sol r1 fix 29): o.high = seen from above (the S08c camera is raised): a short front face, the open top a deep
  // trapezoid with the tray's four wells full: silver dollars, gold pieces, small change, a fold of banknotes; the lid up behind
  if (o.high) { const F = 70, B = 210, xb = (x, v) => x * lerp(1, 0.86, v), yv = (v) => -F - v * (B - F);
    s += `<ellipse cx="14" cy="2" rx="176" ry="18" fill="#2a2420" opacity="0.35" style="filter:blur(5px)"/>` + poly(pp(-150, 0, 150, 0, 150, -F, -150, -F), jap, { seed, w: 3 }) + `<path d="M-140,-10L140,-10L140,${-F + 10}L-140,${-F + 10}Z" fill="none" stroke="${gold}" stroke-width="2" opacity="0.85"/>` + ink(pp(-150, -F + 4, 150, -F + 4), { w: 3, col: japL, op: 0.8 });
    s += poly(pp(xb(-128, 1), yv(1) - 130, xb(128, 1), yv(1) - 130, 140, yv(1) - 4, -140, yv(1) - 4), jap, { seed: seed + 2, w: 3 }) + `<path d="M-116,${yv(1) - 116}L116,${yv(1) - 116}L126,${yv(1) - 18}L-126,${yv(1) - 18}Z" fill="none" stroke="${gold}" stroke-width="2" opacity="0.85"/>`;   // the hinged lid, up behind
    s += poly(pp(-150, -F, 150, -F, xb(150, 1), yv(1), xb(-150, 1), yv(1)), "#141c18", { seed: seed + 1, w: 2.4 });   // the open top (rim)
    const T = [[-136, 0.06], [136, 0.06], [136, 0.94], [-136, 0.94]].map(([x, v]) => [xb(x, v), yv(v)]); s += poly(T, "#4a3e2c", { seed: seed + 4, w: 1.8 });   // the tray
    for (const x of [-68, 0, 68]) s += ink(pp(xb(x, 0.06), yv(0.06), xb(x, 0.94), yv(0.94)), { w: 3, col: "#1a1410" });
    const coin = (x, y, r, c, i) => shape(ell(x, y + 3, r, r * 0.55, 10), mix(c, "#000000", 0.45), { seed: seed + 40 + i, w: 1.2 }) + shape(ell(x, y, r, r * 0.55, 10), c, { seed: seed + 60 + i, w: 1.4 }) + `<ellipse cx="${n(x - r * 0.3)}" cy="${n(y - r * 0.18)}" rx="${n(r * 0.35)}" ry="${n(r * 0.14)}" fill="#ffffff" opacity="0.45"/>`;
    const wells = [[-102, "#d8d8e2", 19], [-34, "#d8b050", 15], [34, "#b8a890", 12]];
    let ci = 0; for (const [wx, c, r] of wells) for (let j = 0; j < 7; j++) { const v = 0.18 + 0.68 * h2(seed, ci, 3), x = xb(wx + 34 * (h2(seed, ci, 4) - 0.5), v), y = yv(v) - 3 * (j % 3); s += coin(x, y, r * lerp(1, 0.88, v), c, ci++); }
    for (let j = 0; j < 3; j++) { const v0 = 0.14 + j * 0.05; s += poly(pp(xb(42, v0), yv(v0) - 2 * j, xb(126, v0), yv(v0) - 2 * j, xb(122, v0 + 0.7), yv(v0 + 0.7) - 2 * j, xb(46, v0 + 0.7), yv(v0 + 0.7) - 2 * j), ["#8c9a7a", "#9eac8a", "#a8b694"][j], { seed: seed + 80 + j, w: 1.4 }); }   // folded banknotes
    s += ink(pp(xb(60, 0.3), yv(0.3), xb(108, 0.3), yv(0.3)), { w: 2, col: "#5a6a4a", op: 0.7 }) + ink(pp(xb(60, 0.55), yv(0.55), xb(108, 0.55), yv(0.55)), { w: 2, col: "#5a6a4a", op: 0.7 });
    for (const x of [-110, 110]) s += poly(pp(xb(x, 1) - 14, yv(1) - 6, xb(x, 1) + 14, yv(1) - 6, xb(x, 1) + 14, yv(1) + 20, xb(x, 1) - 14, yv(1) + 20), "#5a5040", { seed: seed + 5 + x, w: 1.4 });   // hinges
    for (let i = 0; i < 3; i++) { const ph = (t * 0.7 + i * 0.37) % 1; s += glint(-100 + i * 68, yv(0.4 + 0.15 * i), (5 + 11 * Math.sin(ph * PI)) * glow); }
    return s; }
  s += poly(pp(-150, 0, 150, 0, 150, -100, -150, -100), jap, { seed, w: 3 }) + ink(pp(-140, -12, 140, -12, 140, -88, -140, -88, -140, -12), { w: 2, col: gold, op: 0.85 }) + ink(pp(-150, -96, 150, -96), { w: 3, col: japL, op: 0.8 });
  s += poly(pp(-150, -100, 150, -100, 136, -128, -136, -128), "#141c18", { seed: seed + 1, w: 2.4 });   // the open top (inside, dark)
  s += poly(pp(-132, -106, 132, -106, 124, -124, -124, -124), "#3a3226", { seed: seed + 4, w: 1.6 }) + [-66, 0, 66].map((x) => ink(pp(x, -106, x * 0.94, -124), { w: 2, col: "#1a1410" })).join("");   // the coin tray, 4 wells
  for (let i = 0; i < 14; i++) { const c = i % 4, x = -100 + c * 66 + 18 * (h2(seed, i) - 0.5), y = -114 - 6 * h2(seed, i, 2); s += shape(ell(x, y, 13, 5, 8), c % 2 ? "#c8a050" : "#d8d8e0", { seed: seed + 10 + i, w: 1.4 }); }
  s += poly(pp(-150, -128, 150, -128, 160, -300, -140, -296), jap, { seed: seed + 2, w: 3 }) + ink(pp(-128, -146, 136, -146, 146, -282, -126, -278, -128, -146), { w: 2, col: gold, op: 0.85 }) + poly(pp(-20, -128, 20, -128, 22, -150, -18, -150), gold, { seed: seed + 3, w: 1.6 });   // the hinged lid, up
  for (const x of [-110, 110]) s += poly(pp(x - 14, -132, x + 14, -132, x + 14, -96, x - 14, -96), "#5a5040", { seed: seed + 5 + x, w: 1.4 });   // hinges
  for (let i = 0; i < 3; i++) { const ph = (t * 0.7 + i * 0.37) % 1; s += glint(-90 + i * 80, -118 - i * 3, (6 + 14 * Math.sin(ph * PI)) * glow); }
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
// v2 THE SHOTGUN (1 px = 1 mm, origin = the middle of the breech): a side-by-side double: two parallel barrels 0.75 m, the
// breech with two hammers, the trigger guard, a walnut stock 0.35 m with a slim wrist and a butt plate
export function shotgun(o = {}) { const bl = "#2a2e38", wal = "#6a3a1e", walL = "#8a5430"; let s = "";
  s += tube(pp(-760, -12, 0, -12), [20, 22], mix(bl, "#ffffff", 0.08), { seed: 82201, w: 2.6 }) + tube(pp(-760, 10, 0, 10), [20, 22], bl, { seed: 82202, w: 2.6 }) + ink(pp(-740, -18, -20, -18), { w: 3, col: "#9aa4b8", op: 0.7 });
  s += shape(pp(-640, 18, -200, 22, -180, 34, -640, 30), wal, { seed: 82203, w: 2 });   // the fore-end under the barrels
  s += shape(pp(0, -30, 90, -30, 110, -10, 110, 30, 0, 30), "#4a4e5a", { seed: 82204, w: 2.4 });   // the breech
  for (const k of [0, 1]) s += shape(pp(40 + k * 14, -28, 30 + k * 14, -62, 46 + k * 14, -74, 62 + k * 14, -64, 56 + k * 14, -30), "#3a3e4a", { seed: 82205 + k, w: 2 });   // two hammers
  s += ink(pp(60, 30, 60, 62, 110, 70, 140, 50, 130, 30), { w: 4.5, col: "#3a3e4a" }) + ink(pp(92, 30, 96, 52), { w: 3 });   // the guard + trigger
  s += shape(pp(110, -24, 190, -18, 460, -40, 470, 78, 420, 86, 200, 40, 110, 30), wal, { seed: 82207, w: 2.8 }) + ink(pp(130, -18, 200, -12, 450, -32), { w: 3, col: walL, op: 0.8 }) + shape(pp(456, -42, 476, -42, 486, 82, 466, 86), "#2a1a12", { seed: 82208, w: 2 });
  return s; }
export function shotgunOld(o = {}) { const { seed = 82200 } = o; let s = shape(pp(-460, -10, -300, -26, -160, -22, -150, 10, -300, 40, -470, 56), "#7a4a26", { seed, w: 3 }) + grain(-440, -10, 260, 40, { seed: seed + 1 });
  s += poly(pp(-160, -24, -60, -24, -60, 8, -160, 8), "#4a4a54", { seed: seed + 2, w: 2.4 }) + poly(pp(-60, -24, 440, -20, 440, -4, -60, 4), "#2e3240", { seed: seed + 3, w: 2.6 }) + ink(pp(-50, -16, 430, -14), { w: 2.4, col: "#8a96b0", op: 0.7 }) + ink(pp(-130, 8, -110, 30, -90, 10), { w: 4, col: "#3a3a44" });
  return s; }
// the policeman's notebook (open, blank page) + pencil
export const notebook = (o = {}) => poly(pp(-60, -100, 60, -100, 60, 100, -60, 100), "#2a2a3a", { seed: 82299, w: 2.6 }) + poly(pp(-54, -94, 52, -94, 52, 94, -54, 94), "#f6f2e4", { seed: 82300, w: 2 }) + [0, 1, 2, 3, 4, 5].map((i) => fine(pp(-40, -60 + i * 26, 40, -60 + i * 26), { w: 1.2, op: 0.4 })).join("") + ink(pp(-54, -94, -54, 94), { w: 5, col: "#14141c" }) + poly(pp(56, -100, 70, -96, 70, 96, 56, 100), "#2a2a3a", { seed: 82298, w: 1.6 });
export const notebookOld = (o = {}) => poly(pp(-90, -60, 90, -60, 90, 60, -90, 60), "#f6f2e4", { seed: 82300, w: 2.4 }) + poly(pp(-96, -64, -86, -64, -86, 64, -96, 64), "#3a2a24", { seed: 82301, w: 1.6 }) + [0, 1, 2, 3, 4].map((i) => ink(pp(-80, -40 + i * 22, 80, -40 + i * 22), { w: 1.2, col: "#a8b8d0", op: 0.7 })).join("");
// the envelope + the letter (blank paper; the handwriting is only in letterClose)
export const envelope = (o = {}) => { const { seed = 82400, open = 0 } = o; return poly(pp(-150, -90, 150, -90, 150, 90, -150, 90), "#e8dcc0", { seed, w: 2.6 }) + ink(pp(-150, -90, 0, 10, 150, -90), { w: 2, col: "#a89a7a" }) + poly(pp(70, -70, 130, -70, 130, -20, 70, -20), "#b84a3a", { seed: seed + 1, w: 1.6 }) + (open ? ink(pp(-150, -92, 150, -92), { w: 3, col: "#3a2a20" }) : ""); };
// a moth (wings beat with t), origin = body centre, ~60 wide
export const moth = (t, k = 1) => { const b = 0.4 + 0.6 * Math.abs(Math.sin(t * 22)); return g(shape(pp(0, 0, -30, -22 * b, -36, 4, -10, 10), "#d8d0c0", { seed: 82500, w: 1.6, line: false }) + shape(pp(0, 0, 30, -22 * b, 36, 4, 10, 10), "#d8d0c0", { seed: 82501, w: 1.6, line: false }) + shape(ell(0, 2, 4, 10, 6), "#8a8070", { line: false }), { sx: k }); };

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
  if (!which && !over._keep) HEADS.length = 0; setTime(t); const key = which ? id + which : id, P = preset(key); if (!P) throw new Error(`crime-villisca: no preset ${key}`);
  if (P.splitT) { const [cut, A, B, dB = 0.8] = P.splitT; return t < cut ? shot(A, clamp(t / cut), t, { ...over, _keep: 1 }) : shot(B, clamp((t - cut) / dB), t, { ...over, _keep: 1 }); }
  if (P.split) { const [cut, A, B] = P.split; return u < cut ? shot(A, u / cut, t, { ...over, _keep: 1 }) : shot(B, (u - cut) / (1 - cut), t, { ...over, _keep: 1 }); }
  const o = { ...(P.o || {}), ...over }, oo = { u, t }, close = CLOSE[P.set], K = close ? null : over.cam ? mkCam(over.cam.C, over.cam.T, over.cam.f3 || 800) : shotCam(key, u);
  const late = ["people", "e"], keys = Object.keys(o).sort((a, b) => late.indexOf(a) - late.indexOf(b));
  for (const k of keys) { const v = o[k]; oo[k] = typeof v === "function" ? v(u, t, oo, K) : Array.isArray(v) && v.length === 2 && typeof v[0] === "number" && typeof v[1] === "number" && k !== "look" ? lerp(v[0], v[1], u) : v; }
  return close ? close(t, oo) : SETS[P.set](K, t, oo);
}
// ================================================================ BEDROOM (the grocer's; October = the same plan, another family)
export const BED = { x0: -1.9, x1: 1.9, z0: 0, z1: 3.8, Y: 3.1, bed: [-0.95, 0.55, 1.75, 3.75], win: [1.3, 2.5, 0.45, 2.65], door: [0.85, 1.65], heads: { grocer: [0.18, 0.7, 3.4], wife: [-0.55, 0.7, 3.42], oct: [-0.2, 0.7, 3.42] }, ring: [-0.2, 3.02, 2.75] };
// a painted iron bed board: posts with brass balls, a bowed top rail, spindles; white enamel, chipped
function ironBoard(K, Ls, x0, x1, z, h, seed, col = "#e8e2d2") {
  const S = [], top = []; for (let i = 0; i <= 12; i++) { const u = i / 12; top.push([lerp(x0, x1, u), h - 0.12 + Math.sin(u * PI) * 0.16, z]); }
  for (let i = 1; i < 9; i++) { const u = i / 9; S.push([[lerp(x0, x1, u), 0.42, z], [lerp(x0, x1, u), h - 0.12 + Math.sin(u * PI) * 0.16, z]]); }
  let s = segs3(K, S, PAL.ink, 0.03, 1) + segs3(K, S, col, 0.02, 1) + R.ink3(K, top, { w: 9, col: PAL.ink, taper: 0.01 }) + R.ink3(K, top, { w: 5.6, col, taper: 0.01 }) + R.ink3(K, [[x0, 0.42, z], [x1, 0.42, z]], { w: 8, col: PAL.ink, taper: 0.01 }) + R.ink3(K, [[x0, 0.42, z], [x1, 0.42, z]], { w: 5, col, taper: 0.01 });
  for (const x of [x0, x1]) { s += bx(K, Ls, [x - 0.025, 0, z - 0.025], [x + 0.025, h, z + 0.025], col, seed + x * 10, { w: 2 }); const c = toCam(K, [x, h + 0.04, z]); if (c[2] > 0.3) { const q = scrK(K, c), r = 0.05 * K.f3 / c[2]; s += shape(ell(q[0], q[1], r, r, 10), SC.brass, { seed: seed + 5, w: 2.2 }) + `<circle cx="${n(q[0] - r * 0.3)}" cy="${n(q[1] - r * 0.3)}" r="${n(r * 0.26)}" fill="#fff2c0"/>`; } }
  return s;
}
// a sleeper in bed (card px; 0,0 = the base of the neck on the pillow): the nightclothes' yoke, the neck (attached), the
// head on the pillow, tilt (deg), e (eyes shut unless e.blink = 0), breath lifts the chest
// A SLEEPER's head and shoulders on the pillow (the bed draws the quilt over the rest): the pillow dents under the head,
// the shoulders rise with each breath, the head rolls a degree or two, a child's lips part on the out-breath
export function sleeper(who, o = {}) {
  // draft-2 (sleepers read as a bust): the head sits LIFT px higher so a neck shows, the shoulders/yoke sit DY px lower and the collar overlaps
  // the neck base, the head leans at least 14 deg on the pillow; the quilt (bedAt) is drawn over the lower torso, the arm on top (sleeperArm)
  const d = HD[who], seed = d.seed + 700, L = idle(seed), sk = d.sk || SK, W = W_[who]({ wear: "night", ...o }), col = W.col, br = L.breath * (o.breathK ?? 2.2), tilt = o.tilt ?? 0, { hw, hh } = d, sgn = tilt >= 0 ? 1 : -1;
  const roll = Math.sin(TT * 0.23 + seed) * 1.5 + L.breath * 0.6, rk = o.roll, tl = rk != null ? lerp(-6, 20, rk) + roll : sgn * Math.max(Math.abs(tilt) + 6, 14) + roll, LIFT = o.lift ?? 34, DY = 12, hy = -hh * 1.0 - LIFT - br * 0.6, hx = tl * 0.5 + (rk != null ? 4 * rk : 0), pc = o.pillow || "#dfe4f0", sho = W.bw * 0.46 * (rk != null ? 1 - 0.38 * rk : 1), nw = hw * 0.38;   // o.roll 0..1 (FIX 26): from lying on the back to lying on the side: the shoulders narrow, the head turns through the front to the profile (no sign flip of the tilt)
  let s = elp(hx * 1.2, hy + hh * 0.1, hw * 1.8, hh * 1.1, mix(pc, "#1a2040", 0.4), OP(0.5)) + elp(hx * 1.2, hy + hh * 0.16, hw * 1.35, hh * 0.86, mix(pc, "#1a2040", 0.5), OP(0.4));
  const e = { blink: 1, mouth: d.kid ? "sleep" : "line", part: clamp((-L.breath - 0.1) / 0.6), brow: 0.12, ...(o.e || {}), turn: rk != null ? 0.8 * rk : sgn * 0.28, hang: tl, night: true, sway: 0, sway2: 0, lay: o.lay }, HL = headL(who, e), hcCur = HC.on ? HC.cur : null;
  const neckO = { base: { x: 0, y: -20 + DY - br }, head: { x: hx, y: hy }, rot: tl, jaw: hh * 0.92, wTop: nw * 0.9, wBot: nw * 1.05, skin: sk, skinS: mix(sk, "#5a2a50", 0.4), lw: 3 * AK };
  if (HL.back && !HC.old) s += g(HL.back, { x: hx, y: hy, r: tl });
  s += attachedNeck(neckO);
  s += clo([[-sho, 90], [-sho * 0.98, 16 + DY - br], [-sho * 0.66, -10 + DY - br], [-nw * 1.15, -24 + DY - br], [nw * 1.15, -24 + DY - br], [sho * 0.66, -10 + DY - br], [sho * 0.98, 16 + DY - br], [sho, 90]], col, { pat: W.pat, w: 3 });
  s += W.henley ? blob([[-nw * 0.9, -22 + DY - br], [nw * 0.9, -22 + DY - br], [0, 2 + DY - br]], sk, 2) + lnS([[0, 2 + DY - br], [0, 46 + DY]], 1.6, mix(col, "#1a1440", 0.4), 0.6) + circ(5, 18 + DY - br, 3.2, "#e8e0d0", ` stroke="${PAL.ink}" stroke-width="${DW(1.2)}"`) : [-1, 1].map((sd) => blob([[sd * 2, -20 + DY - br], [sd * nw * 1.5, -26 + DY - br], [sd * nw * 2.0, -2 + DY - br], [sd * nw * 1.1, 14 + DY - br], [sd * 5, 2 + DY - br]], "#fbf6ea", 2)).join("");
  const torS = [[-sho, 90], [-sho * 0.98, 16 + DY - br], [-sho * 0.66, -10 + DY - br], [-nw * 1.15, -24 + DY - br], [nw * 1.15, -24 + DY - br], [sho * 0.66, -10 + DY - br], [sho * 0.98, 16 + DY - br], [sho, 90]];
  if (hcCur) HC.rec.push({ kind: "sleeper", who, tag: HC.tag, T: { x: hx, y: hy, r: tl }, cur: hcCur, neck: neckO, torso: torS, pose: "sleep" });
  s += g((HC.old ? HL.back : "") + HL.mid + HL.face, { x: hx, y: hy, r: tl });
  for (const sd of [-1, 1]) { if (o.noLump === sd) continue; const x = (k) => hx + sd * hw * k; s += blob([[x(1.14), hy + hh * 0.12], [x(1.6), hy + hh * 0.02], [x(2.3), hy + hh * 0.28], [x(2.3), hy + hh * 0.86], [x(1.0), hy + hh * 0.94], [x(1.0), hy + hh * 0.52]], pc, 2, "", 0.8) + lnS([[x(1.24), hy + hh * 0.36], [x(1.7), hy + hh * 0.5]], 1.4, mix(pc, "#1a2040", 0.5), 0.4); }
  return s;
}
// the sleeper's ONE ARM lying on top of the quilt (drawn AFTER the quilt, same card origin as sleeper()): sleeve from the shoulder, elbow out,
// a simple hand resting on the quilt across the chest. side = -1 | 1 (which shoulder)
export function sleeperArm(who, o = {}) {
  const d = HD[who], W = W_[who]({ wear: "night", ...o }), sk = d.sk || SK, sho = W.bw * 0.46 * (o.roll != null ? 1 - 0.38 * o.roll : 1), sd = o.side ?? ((o.tilt ?? 0) >= 0 || o.roll != null ? -1 : 1), L = idle(d.seed + 700), DY = 12, br = L.breath * (o.breathK ?? 2.2);
  const S0 = { x: sd * sho * 0.8, y: 4 + DY - br }, E = { x: sd * sho * 1.0, y: 44 + DY - br * 0.5 }, Wr = { x: sd * sho * 0.38, y: 62 + DY - br * 0.5 };
  return armS(S0, E, Wr, { aw: W.bw * 0.2, hs: W.bw * 0.2 / 190 * 1.15, sleeve: W.col, skin: sk, pose: "open", sd, pat: W.pat, capY: S0.y, bx: 0 });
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
    let sv = `<path d="${pth(q)}Z" fill="#eef2f8" opacity="${ns(0.2 + 0.12 * tied)}"/><clipPath id="${id}"><path d="${pth(q)}Z"/></clipPath><g clip-path="url(#${id})" opacity="0.5">`;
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
function quiltDrape(K, Ls, x0, x1, z0, z1, y0, bodies, qc, seed, br = 0, so = {}) {
  const soft = !!so.soft, NX = soft ? 36 : 22, NZ = soft ? 32 : 20, hx = (x) => (x < x0 + 0.06 ? -0.16 * (1 - (x - x0) / 0.06) : x > x1 - 0.06 ? -0.16 * (1 - (x1 - x) / 0.06) : 0);
  const H = (x, z) => { let h = 0; for (const b of bodies) { const zs = b.len ? (b.head ?? z1) - b.len : z0, wT = b.tp ? (1 + 0.5 * ramp(z, z1 - 0.5, z1) - 0.22 * ramp(z, z0 + 0.5, z0 + 1.1) * (1 - ramp(z, z1 - 1.3, z1 - 0.8))) : 1, g_ = Math.exp(-(((x - b.x) / ((b.w || 0.17) * wT)) ** 2)), pz = ramp(z, zs + 0.05, zs + 0.35) * (0.72 + 0.28 * ramp(z, zs + 0.9, z1)), feet = 0.35 * Math.exp(-(((z - zs - 0.2) / 0.12) ** 2)) * (b.len ? 1.6 : 1); h += (b.h || 0.13) * g_ * (pz + feet) * (1 + (b.br || 0) * ramp(z, z1 - 0.5, z1)) * (b.head ? 1 - 0.6 * ramp(z, b.head - 0.32, b.head - 0.18) : 1);
    if (b.tp) h += (b.chest || 0) * g_ * ramp(z, z1 - 0.55, z1 - 0.1) + 0.03 * g_ * Math.exp(-(((z - (z1 - 1.0)) / 0.2) ** 2));   // draft-2: breath lifts the chest part, a hip mound
    if (b.head) h += (b.headH ?? 0.1) * Math.exp(-(((x - b.x) / (b.headW ?? 0.1)) ** 2) - (((z - b.head) / (b.headW ?? 0.1)) ** 2)) + (b.pillow ?? 0.07) * ramp(z, b.head - 0.2, b.head - 0.05); }
    return y0 + h + hx(x) + 0.006 * Math.sin(x * 37 + z * 11); };
  const P = (i, j) => { const x = lerp(x0, x1, i / NX), z = lerp(z0, z1, j / NZ); return [x, H(x, z), z]; };
  const cells = [];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1), nr = vnorm(vcross(vsub(d, a), vsub(b, a))), up = nr[1] < 0 ? nr.map((v) => -v) : nr, q = P3(K, [a, b, c, d]); if (!q) continue;
    const col = qc[(Math.floor(i / 4) + Math.floor(j / 4) * 3) % qc.length], e = R.lum(Ls, cen([a, b, c, d]), up) + 0.25 * clamp(up[0] * 0.8 + up[1] * 0.2 - 0.3);
    const fc = soft ? mix(so.dark || "#cfc9bb", col, clamp((e - 0.7) / 0.25)) : ctoneE(col, e, Ls[0]);
    cells.push([toCam(K, cen([a, b, c, d]))[2], `<path d="${pth(q)}Z" fill="${fc}" stroke="${fc}" stroke-width="${soft ? 2 : 0.8}"/>`, pth(q)]); }
  cells.sort((a, b) => b[0] - a[0]); let s = cells.map((c) => c[1]).join("");
  if (soft) { // smooth cloth: the shading blurred into soft wedges; blind-slat stripes of light bending over the mounds; a crisp outline
    const line = (pts, w, col, op) => { const q = P3(K, pts); return q ? `<path d="${pth(q)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>` : ""; };
    const cid = uid("qd"), D = cells.map((c) => `<path d="${c[2]}Z"/>`).join("");
    s = `<clipPath id="${cid}">${D}</clipPath><g fill="${PAL.ink}" stroke="${PAL.ink}" stroke-width="6" stroke-linejoin="round">${D}</g><g fill="${qc[0]}" stroke="${qc[0]}" stroke-width="1.5">${D}</g><g clip-path="url(#${cid})"><g style="filter:blur(11px)">${s}</g>`;
    { const ln = (fx, w, col, op) => { const pts = []; for (let j = 1; j <= NZ - 1; j++) { const z = lerp(z0, z1, j / NZ), x = fx(z); pts.push([x, H(x, z) + 0.004, z]); } const q = P3(K, pts); return q ? `<path d="${pth(q)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}" style="filter:blur(6px)"/>` : ""; };
      const bs = bodies.slice().sort((a, b) => a.x - b.x); if (bs.length > 1) s += ln((z) => (bs[0].x + bs[1].x) / 2 + 0.02 * Math.sin(z * 4), 26, so.dark || "#cfc9bb", 0.9);
      for (const b of bs) s += ln((z) => b.x - (b.w || 0.17) * 1.25, 18, so.dark || "#cfc9bb", 0.7) + ln((z) => b.x + 0.03, 12, "#fffdf6", 0.9); }
    for (const [zc, k] of (so.stripes || [])) { const pts = []; for (let i = 0; i <= NX; i++) { const x = lerp(x0, x1, i / NX), zz = zc + (x - x0) * (so.skew || 0); pts.push([x, H(x, zz) + 0.005, zz]); } for (let i = NX; i >= 0; i--) { const x = lerp(x0, x1, i / NX), zz = zc + 0.07 + (x - x0) * (so.skew || 0); pts.push([x, H(x, zz) + 0.005, zz]); } const q = P3(K, pts); if (q) s += `<path d="${pth(q)}Z" fill="#fffbe8" opacity="${ns(0.5 * k)}"/>` + `<path d="${pth(q)}Z" fill="#e8d8a8" opacity="${ns(0.25 * k)}" style="mix-blend-mode:multiply"/>`; }
    s += `</g>`;
    return s; }
  // seams every 4 cells, the hem, the fold lines between and beside the bodies
  const line = (pts, w, col, op) => { const q = P3(K, pts); return q ? `<path d="${pth(q)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>` : ""; };
  for (let i = 4; i < NX; i += 4) s += line(Array.from({ length: NZ + 1 }, (_, j) => vadd(P(i, j), [0, 0.003, 0])), 1.6, "#2a2040", 0.45);
  for (let j = 4; j < NZ; j += 4) s += line(Array.from({ length: NX + 1 }, (_, i) => vadd(P(i, j), [0, 0.003, 0])), 1.6, "#2a2040", 0.45);
  const mids = bodies.length > 1 ? [(bodies[0].x + bodies[1].x) / 2] : []; for (const b of bodies) mids.push(b.x - 0.2, b.x + 0.22);
  mids.forEach((fx, k) => { const pts = []; for (let j = 2; j <= NZ - 3; j++) { const z = lerp(z0, z1, j / NZ), x = fx + 0.03 * Math.sin(j * 0.9 + k); pts.push([x, H(x, z) + 0.004, z]); } s += line(pts, 7, "#1a1430", 0.16) + line(pts, 2.6, "#1a1430", 0.3); });
  s += line(Array.from({ length: NX + 1 }, (_, i) => vadd(P(i, NZ), [0, 0.004, 0])), 3, PAL.ink, 0.9) + line(Array.from({ length: NX + 1 }, (_, i) => [lerp(x0, x1, i / NX), y0 - 0.16 + 0.01 * Math.sin(i * 1.7), z0]), 2.6, PAL.ink, 0.8);
  // the front drop of the quilt over the foot of the mattress
  const fr = []; for (let i = 0; i <= NX; i++) fr.push(P(i, 0)); for (let i = NX; i >= 0; i--) fr.push([lerp(x0, x1, i / NX), y0 - 0.16 + 0.01 * Math.sin(i * 1.7), z0 - 0.01]); const fq_ = P3(K, fr); if (fq_) s = `<path d="${pth(fq_)}Z" fill="${ctoneE(qc[0], R.lum(Ls, [(x0 + x1) / 2, y0 - 0.08, z0], [0, 0, -1]), Ls[0])}" stroke="${PAL.ink}" stroke-width="2.4"/>` + s;
  return s; }
// quilting stitches along a quilt edge
function dashRow3(K, P, seed) { const a = proj(K, P[0]), b = proj(K, P[1]); if (!a || !b) return ""; let d = ""; for (let i = 0; i < 24; i++) { const u0 = i / 24, u1 = u0 + 0.5 / 24; d += `M${n(lerp(a[0], b[0], u0))},${n(lerp(a[1], b[1], u0))}L${n(lerp(a[0], b[0], u1))},${n(lerp(a[1], b[1], u1))}`; } return `<path d="${d}" stroke="#f8f0e0" stroke-width="2" opacity="0.7"/>`; }
// ================================================================ HIS SHADOW + HIS HANDS (screen-space overlays on the 3D sets)
// the Axeman's silhouette (metres; a across, b up from the feet): long coat, the hat, the axe hanging from his right hand
// v4 (Sol r1 fix 22, r2 fix 17: lower, the brim uneven, its left side drooping): the hat is his SLOUCH hat (a wide brim drooping at both edges, a low rounded crown with a pinch), not a
// tall straight-sided one
const SIL = [[-0.2, 0], [-0.34, 0.5], [-0.31, 1.0], [-0.3, 1.38], [-0.26, 1.52], [-0.1, 1.57], [-0.11, 1.645], [-0.24, 1.625], [-0.34, 1.585], [-0.33, 1.625], [-0.22, 1.672], [-0.14, 1.69], [-0.14, 1.73], [-0.1, 1.77], [-0.04, 1.785], [0, 1.772], [0.05, 1.79], [0.11, 1.772], [0.145, 1.73], [0.14, 1.692], [0.22, 1.682], [0.3, 1.664], [0.33, 1.64], [0.22, 1.648], [0.11, 1.648], [0.1, 1.57], [0.26, 1.52], [0.32, 1.38], [0.37, 0.95], [0.41, 0.86], [0.42, 0.5], [0.54, 0.44], [0.55, 0.3], [0.43, 0.27], [0.4, 0.12], [0.36, 0.12], [0.36, 0.86], [0.33, 0.9], [0.3, 0.5], [0.2, 0]];
// shadowSil(K, map, op): map(a, b) -> a 3D point; a soft penumbra + a core, multiplied (falls over everything under it)
const SILM = [[-0.25, 0], [-0.3, 0.5], [-0.22, 1.0], [-0.24, 1.3], [-0.14, 1.42], [-0.08, 1.45], [-0.1, 1.55], [-0.09, 1.65], [-0.03, 1.7], [0.04, 1.72], [0.1, 1.68], [0.11, 1.6], [0.09, 1.5], [0.15, 1.43], [0.24, 1.32], [0.22, 1.0], [0.3, 0.5], [0.25, 0]];   // the mother, in her robe
function shadowSil(K, map, op = 0.6, sub = 3, sil = SIL) { const SIL_ = sil, P = []; for (let i = 0; i < SIL_.length; i++) { const A = SIL_[i], B = SIL_[(i + 1) % SIL_.length]; for (let k = 0; k < sub; k++) { const q = proj(K, map(lerp(A[0], B[0], k / sub), lerp(A[1], B[1], k / sub))); if (q) P.push(q); } }
  if (P.length < 8) return ""; return `<g style="mix-blend-mode:multiply"><path d="${pth(P)}Z" fill="#2a2a5a" opacity="${ns(op * 0.35)}" stroke="#2a2a5a" stroke-width="22" stroke-linejoin="round" stroke-opacity="${ns(op * 0.25)}"/><path d="${pth(P)}Z" fill="#1a1840" opacity="${ns(op)}"/></g>`; }
// a 3D arm in screen space: from root (3D) to the hand (3D), the forearm dia (m), a gloved simple hand; clipped to clipP polys
function arm3(K, root, hand, dia, ao = {}) { const a = proj(K, root), b = proj(K, hand); if (!a || !b) return ""; const px = dia * pxAt(K, hand), k = px / 236;
  return arm({ x: a[0], y: a[1] }, { x: b[0], y: b[1] }, { sleeve: "#3e3a4e", handCol: "#4a3a3a", skin: "#4a3a3a", scale: k, frame: true, inkW: 3.2 * clamp(k * 4, 0.6, 2.2), seed: 86000, ...ao }); }
// S02 v2: HIS ARM THROUGH THE HOLE, with a real elbow. The upper arm rises from inside the hole (clipped by its edges), the
// elbow bends at ~110 deg just inside the door, the forearm (~420 px) runs up to the bolt. Heavy coat sleeve (190 px at the
// elbow to 150 at the cuff, two cuff buttons, a moon rim), the glove #5a3b28. The hand pats the door twice, then hooks the
// knob with its thumb and draws the bolt. r: { u } (the shot's progress) + bolt 0..1
const AXARM = { sleeve: "#1b1a26", glove: "#5a3b28", rim: "#5d7fa8" };
function sleeveRim(a, b, w, k = 1) { const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = dy / L, ny = -dx / L, sg = ny < 0 ? 1 : -1;   // the upper edge
  return ink(pp(a.x + nx * w * 0.48 * sg, a.y + ny * w * 0.48 * sg, b.x + nx * w * 0.4 * sg - dx / L * 20 * k, b.y + ny * w * 0.4 * sg - dy / L * 20 * k), { w: 3 * k, col: AXARM.rim, op: 0.85, taper: 0.1 }); }
function cuffButtons(e, h, w) { const dx = h.x - e.x, dy = h.y - e.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; let s = "";
  for (const k of [0.68, 0.76]) s += `<circle cx="${n(e.x + dx * k + nx * w * 0.3)}" cy="${n(e.y + dy * k + ny * w * 0.3)}" r="${n(w * 0.05)}" fill="#0a0a10" stroke="#3a3a4a" stroke-width="1.5"/>`; return s; }

// ================================================================ PART B: VILLISCA 1912 (Opus design). Props first (design px, 1 px = 1 mm unless noted)
// the barn lantern (origin = the bail's top), ~330 tall: tin top, wire guards over a glass globe, a lit wick
export function lantern(o = {}) { const { seed = 90000, t = 0, lit = 1, sway = 0 } = o, fl = lampFlick(t, 3), tin = "#5a6a66", tinL = "#8a9a92"; let s = "";
  s += ink(pp(-40, 60, -48, 10, 0, -6, 48, 10, 40, 60), { w: 6, col: "#2a2a2a" });
  s += shape(pp(-50, 70, 50, 70, 40, 100, -40, 100), tin, { seed, w: 2.6 }) + shape(ell(0, 66, 18, 10, 10), tinL, { seed: seed + 1, w: 2 });
  s += shape(pp(-46, 100, -62, 170, -52, 250, 52, 250, 62, 170, 46, 100), lit ? "#fff2c8" : "#b8c8c4", { seed: seed + 2, w: 2.6 });
  if (lit) s += op_(shape(pp(-40, 110, -54, 170, -44, 240, 44, 240, 54, 170, 40, 110), "#ffd070", { line: false }), 0.8) + shape(pp(-10, 220, 0, 220 - 36 * fl, 10, 220), "#ff9a30", { line: false }) + shape(pp(-5, 220, 0, 220 - 22 * fl, 5, 220), "#fffbe0", { line: false });
  s += ink(pp(-56, 120, -60, 240), { w: 5, col: "#3a3a3a" }) + ink(pp(56, 120, 60, 240), { w: 5, col: "#3a3a3a" }) + ink(pp(0, 104, 0, 250), { w: 4, col: "#3a3a3a", op: 0.8 }) + ink(pp(-60, 172, 60, 172), { w: 4, col: "#3a3a3a" });
  s += shape(pp(-60, 250, 60, 250, 64, 290, -64, 290), tin, { seed: seed + 3, w: 2.6 }) + ink(pp(-52, 262, 40, 262), { w: 3, col: tinL, op: 0.8 }) + ink(pp(-34, 120, -40, 220), { w: 4, col: "#ffffff", op: 0.6 });
  return g(s, { r: sway, px: 0, py: 0 }); }
// HIS BOOT (1912 work boot, side-3/4, toe to screen right; origin = the sole under the ball of the foot): a 300 mm boot,
// a thick sole + heel, a scuffed toe cap, 6 eyelets + 3 speed hooks, a pull loop, a worn crease at the ankle; the dark
// trouser leg rises out of it (o.leg px tall). o.lift = heel lift 0..1 (the weight shift), o.rim = gap light on the toe
export function boot(o = {}) { const { seed = 90100, lift = 0, leg = 520, rim = 1, mud = 1 } = o, b = SC.boot, bl = SC.bootL; let s = "";
  const hl = -36 * lift, ang = -7 * lift;
  let f = "";
  f += shape(pp(-120, -230, -128, -120, -150, -60, -150, -10, -140, 0, 120, 0, 170, -4, 186, -26, 176, -58, 120, -86, 40, -110, 0, -150, -10, -230), b, { seed, w: 3.6 });
  f += `<path d="M-148,-8 L180,-10 Q192,4 170,18 L-146,18 Q-156,6 -148,-8Z" fill="#1a140e" stroke="${PAL.ink}" stroke-width="3" stroke-linejoin="round"/><rect x="-150" y="6" width="90" height="26" rx="7" fill="#16100c" stroke="${PAL.ink}" stroke-width="3"/>`;
  f += op_(shape(pp(60, -96, 120, -84, 172, -58, 182, -30, 140, -40, 90, -60), bl, { line: false }), 0.75) + ink(pp(58, -100, 70, -64, 120, -40, 176, -32), { w: 3, col: "#0e0a08", op: 0.6 });
  f += ink(pp(-20, -224, -2, -150, 44, -108), { w: 3.4, col: "#0e0a08", op: 0.7 }) + [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${n(-6 + i * 9)}" cy="${n(-210 + i * 18)}" r="4.6" fill="#c8b070" stroke="${PAL.ink}" stroke-width="1.6"/>`).join("");
  f += ink(pp(-4, -206, 16, -190, -2, -172, 22, -156, 2, -140, 30, -126), { w: 4, col: "#6a5040" });
  f += fine(pp(-110, -110, -70, -100, -40, -112), { w: 2.4, col: "#0e0a08", op: 0.7 }) + fine(pp(-118, -80, -80, -72, -48, -84), { w: 2.4, col: "#0e0a08", op: 0.6 });
  f += shape(pp(-128, -236, -118, -270, -96, -270, -100, -236), "#3a2a20", { seed: seed + 3, w: 2.2 });
  if (o.warm) f += ink(pp(-150, 16, 60, 18, 172, 16, 188, -24, 178, -58, 122, -88), { w: 4, col: "#e8a050", op: o.warm });
  if (mud) f += op_(shape(pp(-140, -4, -60, -14, 20, -6, 100, -10, 170, -8, 150, 4, -140, 6), "#6a5a44", { line: false }), 0.5) + dots(-130, -40, 280, 30, 9, { seed: seed + 4, col: "#7a6a50", r0: 3, op: 0.6 });
  if (rim) f += ink(pp(100, -82, 150, -64, 182, -34), { w: 5, col: "#ffcf7a", op: 0.85 * rim }) + ink(pp(-126, -118, -148, -60, -150, -14), { w: 4, col: "#8fa6d8", op: 0.6 });
  // the trouser leg, dark wool, a soft break over the boot top; up to the knee (o.leg), then the thigh runs back up-left
  // into the dark (the hunched shape behind takes it over)
  const kn = -200 - leg;
  let legS = shape(pp(-136, -200, -146, kn + 120, -150, kn + 20, -120, kn - 40, -60, kn - 60, 0, kn - 40, 40, kn + 10, 44, kn + 120, 34, -260, 12, -196, -20, -180, -70, -186), "#1e1c28", { seed: seed + 5, w: 3.4 })
    + ink(pp(30, -240, 40, kn + 40, 0, kn - 40), { w: 3.4, col: "#ffb860", op: 0.55 * rim }) + ink(pp(-148, kn + 60, -120, kn - 40, -40, kn - 62), { w: 3, col: "#5d7fa8", op: 0.8 })
    + fine(pp(-100, -230, -60, -250, -20, -226), { w: 2.6, col: "#0c0a12", op: 0.8 }) + fine(pp(-110, kn + 40, -70, kn + 10, -30, kn + 30), { w: 2.4, col: "#0c0a12", op: 0.7 });
  // FIX 30 (o.stub): a short, solid trouser leg that rises up-left from the boot top and ends behind the crate (drawn as its own card, behind the crate)
  if (o.stub) legS = shape(pp(-130, -215, -85, -165, -320, -233, -290, -372, -60, -330, 0, -225), "#1e1c28", { seed: seed + 6, w: 3.4 }) + ink(pp(-30, -320, -150, -352, -280, -366), { w: 3, col: "#ffb860", op: 0.5 * rim }) + ink(pp(-90, -172, -200, -205, -318, -238), { w: 3, col: "#5d7fa8", op: 0.7 }) + fine(pp(-120, -250, -160, -290, -220, -300), { w: 2.4, col: "#0c0a12", op: 0.7 });
  if (o.part === "leg") return g(legS, { x: -150, y: hl, r: ang, px: -150, py: 18 });
  // v2: o.fadeTop = the shin dissolves upward into the room's shadow (no knee cap, no outline at the top)
  if (o.part === "foot") f = f;
  else if (o.fadeTop && !o.stub) { const id = uid("bf"); f = `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="${n(kn - 40)}" x2="0" y2="${n(kn + o.fadeTop)}"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="-400" y="${n(kn - 200)}" width="800" height="${n(-kn + 400)}"><rect x="-400" y="${n(kn - 200)}" width="800" height="${n(-kn + 400)}" fill="url(#${id}g)"/></mask><g mask="url(#${id})">${legS}</g>` + f; } else f = legS + f;
  s += g(f, { x: -150, y: hl, r: ang, px: -150, py: 18 });
  return s; }
// the cigarette ember + its smoke (origin = the ember), glow k 0..1 (an inhale brightens it)
export function ember(t, k = 0.5, o = {}) { const r = 14 + 9 * k; let s = pool(0, 0, (90 + 110 * k) * (o.poolR ?? 1), (80 + 90 * k) * (o.poolR ?? 1), "#ff8a3a", (0.4 + 0.5 * k) * (o.poolK ?? 1));
  s += `<path d="M-26,4 L18,-2" stroke="#e8e0d0" stroke-width="7" stroke-linecap="round" opacity="${o.paper ?? 0.5}"/>`;
  s += `<circle cx="20" cy="-2" r="${n(r)}" fill="#ff7a2a"/><circle cx="20" cy="-2" r="${n(r * 0.55)}" fill="#fff0b0" opacity="${ns(0.4 + 0.6 * k)}"/>`;
  for (let i = 0; i < 3; i++) { const ph = (t * 0.35 + i / 3) % 1, y = -20 - ph * 260, x = 20 + Math.sin(ph * 6 + i) * (20 + ph * 50); s += `<path d="M${n(x - 12)},${n(y + 30)} Q${n(x + 22)},${n(y + 10)} ${n(x)},${n(y - 20)} Q${n(x - 24)},${n(y - 44)} ${n(x + 8)},${n(y - 64)}" fill="none" stroke="#c8d4e8" stroke-width="${n(5 + ph * 8)}" stroke-linecap="round" opacity="${ns(0.4 * (1 - ph))}"/>`; }
  return s; }
// the gloved hand (simple silhouette, a cuff of dark wool + a wrist band), for the inserts: pose, k (1 = 236 px palm span)
export const glove = (pose = "open", k = 1) => simpleHand(pose, SC.glove, 1 / k);
// the enamel basin of dark rust-red water (no splashes): white enamel, a blue rim, a chip (origin = base centre), 480 wide
export function basin(o = {}) { const { seed = 90200, t = 0, drip = 0 } = o; let s = "";
  s += shape(pp(-240, -150, 240, -150, 180, -10, 140, 0, -140, 0, -180, -10), SC.enamel, { seed, w: 3.2 }) + op_(shape(pp(80, -146, 236, -146, 176, -12, 120, -4), "#b8c4cc", { line: false }), 0.6);
  s += shape(ell(0, -150, 240, 46, 30), SC.enamelB, { seed: seed + 1, w: 3 }) + shape(ell(0, -148, 222, 38, 30), "#6a2a24", { seed: seed + 2, w: 2 });
  s += shape(ell(-30, -152, 150, 20, 22), "#8a3a30", { line: false }) + `<path d="M-160,-150 Q-60,-166 60,-160" stroke="#e8b0a0" stroke-width="4" fill="none" opacity="0.45"/>`;
  s += shape(pp(150, -110, 172, -112, 168, -92, 152, -94), "#2a2a30", { seed: seed + 3, w: 1.6 }) + ink(pp(-200, -120, -160, -24), { w: 6, col: "#ffffff", op: 0.6 });
  const rp = (t * 0.7) % 1; s += `<ellipse cx="60" cy="-150" rx="${n(20 + rp * 70)}" ry="${n(4 + rp * 12)}" fill="none" stroke="#c87060" stroke-width="2.4" opacity="${ns(0.7 * (1 - rp))}"/>`;
  if (drip) { const dp = (t * 0.9) % 1; s += shape(pp(232, -150, 240, -120, 236, -110, 228, -120), "#7a2a24", { seed: seed + 4, w: 1.6 }); if (dp > 0.3) s += shape(ell(236, -104 + (dp - 0.3) * 260, 7, 10, 8), "#7a2a24", { seed: seed + 5, w: 1.4 }); }
  return s; }
// the slab of bacon wrapped in a cloth (origin = base centre), 360 long: a rind edge, fat streaks, the cloth folded back
export function bacon(o = {}) { const { seed = 90300 } = o; let s = "";
  // the cloth: a flat square with one corner turned back (its pale underside)
  s += poly(pp(-230, 0, 240, 0, 200, -70, -190, -70), "#e8e0cc", { seed, w: 3 }) + poly(pp(240, 0, 150, 0, 205, -48), "#f6f0e2", { seed: seed + 9, w: 2.6 }) + ink(pp(-200, -10, 220, -10), { w: 2, col: "#c8b8a0", op: 0.6 });
  // the slab, the cut face to the camera: wavy bands of meat + fat (16-20 px), a 10 px rind on top; the rind skin on its top
  const x0 = -165, x1 = 165, yb = -24, wv = (y, k) => { const P = []; for (let x = x0; x <= x1; x += 15) P.push([x, y + 4 * Math.sin(x / 26 + k)]); return P; };
  s += poly(pp(x0, -164, x1, -164, x1 + 34, -200, x0 + 34, -200), "#c9a06a", { seed: seed + 1, w: 3 }) + ink(pp(x0 + 40, -186, x1 + 20, -188), { w: 2, col: "#a8804a", op: 0.7 });
  s += poly(pp(x1, yb, x1 + 34, yb - 36, x1 + 34, -200, x1, -164), "#b5524a", { seed: seed + 2, w: 3 });
  const bands = [["#b5524a", 20], ["#f0e2cf", 18], ["#b5524a", 20], ["#f0e2cf", 16], ["#b5524a", 20], ["#f0e2cf", 18], ["#b5524a", 18]]; let y = yb;
  s += poly(pp(x0, yb, x1, yb, x1, -164, x0, -164), "#b5524a", { seed: seed + 3, w: 3 });
  bands.forEach(([c, h], i) => { const top = y - h, A = wv(y, i), B = wv(top, i + 1); s += `<path d="${pth([...A, ...B.reverse()])}Z" fill="${c}"/>`; y = top; });
  s += `<rect x="${x0}" y="-164" width="${x1 - x0}" height="10" fill="#c9a06a"/>` + `<rect x="${x0}" y="-164" width="${x1 - x0}" height="${-yb + 164 - 24}" fill="none" stroke="${PAL.ink}" stroke-width="3.4"/>`;
  return s; }
export function fly(t, seed = 90400) { const b = 0.4 + 0.6 * Math.abs(Math.sin(t * 40)); return shape(ell(0, 0, 10, 6, 8), "#1a1a20", { seed, w: 1.2 }) + `<ellipse cx="-4" cy="-6" rx="${n(10 * b)}" ry="5" fill="#d8e0f0" opacity="0.6"/><ellipse cx="4" cy="-6" rx="${n(10 * b)}" ry="5" fill="#d8e0f0" opacity="0.6"/><circle cx="9" cy="-1" r="3" fill="#7a2a2a"/>`; }
// a little cloth rabbit (origin = base centre), 200 tall: one ear flopped, button eyes, a stitched mouth, a gingham bow
export function rabbit(o = {}) { const { seed = 90500, col = "#d8ccb8", bow = "#c84a4a", ear = "#e8b0b0" } = o; let s = "";
  s += shape(pp(-60, 0, -70, -60, -40, -110, 40, -110, 70, -60, 60, 0), col, { seed, w: 2.8 }) + shape(ell(-50, -6, 24, 14, 8), col, { seed: seed + 1, w: 2.4 }) + shape(ell(50, -6, 24, 14, 8), col, { seed: seed + 2, w: 2.4 });
  s += shape(ell(0, -150, 52, 46, 14), col, { seed: seed + 3, w: 2.8 }) + shape(pp(-26, -186, -40, -280, -16, -290, -6, -192), col, { seed: seed + 4, w: 2.6 }) + shape(pp(20, -188, 70, -250, 92, -236, 36, -180), col, { seed: seed + 5, w: 2.6 });
  s += shape(pp(-20, -196, -30, -262, -20, -268, -12, -198), ear, { line: false }) + `<circle cx="-18" cy="-156" r="6" fill="#1a1418"/><circle cx="18" cy="-156" r="6" fill="#1a1418"/>` + ink(pp(-8, -132, 0, -126, 8, -132), { w: 2.4 });
  s += shape(pp(-40, -106, 0, -96, 40, -106, 44, -88, 0, -92, -44, -88), bow, { seed: seed + 6, w: 2 }) + ink(pp(-30, -40, -20, -30, -30, -20), { w: 2, col: "#8a7a68", op: 0.8 }) + fine(pp(-60, -60, -40, -60), { w: 1.6, op: 0.5 });
  return s; }
// a 1912 dress hung or thrown (origin = the shoulders' middle), ~1100 tall when hanging; drape 0 (flying, spread) .. 1 (hanging)
export function dress(o = {}) { const { seed = 90600, col = "#5a6a8a", dr = 1, sw = 0 } = o, a = 1 - dr; let s = "";
  const P = pp(-150 - 120 * a, 0, -60, -20, 60, -20, 150 + 120 * a, 0, 180 + 160 * a + sw, 420, 260 + 200 * a + sw * 1.4, 1060 - 300 * a, -260 - 160 * a + sw * 1.4, 1060 - 260 * a, -180 - 140 * a + sw, 420);
  s += shape(P, col, { seed, w: 3.2 }) + [-120, -40, 40, 120].map((x, i) => fine(pp(x * 0.6, 300, x + sw, 700, x * 1.5 + sw * 1.2, 1000 - 280 * a), { w: 3, col: mix(col, "#000000", 0.35), op: 0.6 })).join("");
  s += shape(pp(-70, -20, 0, 30, 70, -20, 60, 10, 0, 60, -60, 10), "#f2ece0", { seed: seed + 1, w: 2.4 }) + ink(pp(-180, 420, 180, 420), { w: 6, col: mix(col, "#000000", 0.3) });
  s += [0, 1, 2, 3].map((i) => `<circle cx="0" cy="${80 + i * 70}" r="7" fill="#e8e0d0" stroke="${PAL.ink}" stroke-width="1.6"/>`).join("");
  return s; }
// a man's felt hat (crown + brim), side-ish view, origin = the crown's base centre, 300 wide
export const feltHat = (o = {}) => { const { seed = 90700, col = "#4a4038" } = o; return shape(pp(-150, 0, -110, -14, 110, -14, 150, 0, 110, 14, -110, 14), mix(col, "#000000", 0.1), { seed, w: 3 }) + shape(pp(-90, -10, -84, -110, -30, -128, 0, -112, 30, -128, 84, -110, 90, -10), col, { seed: seed + 1, w: 3 }) + shape(pp(-90, -10, -88, -38, 88, -38, 90, -10), "#1e1a18", { seed: seed + 2, w: 2.2 }); };
// ================================================================ SET 1: THE ATTIC (hero, frame 0). A low pitched roof (ridge 2.05 m,
// eaves 0.3 m), rafters every 0.6 m with collar ties, sheathing boards with nail tips through them, a rough floor of pine
// boards with finger-wide gaps: the lamp in the children's room below shows through the gaps as amber lines and lights
// the dust above them. A half-moon vent in the far gable lets in the blue key. The brick chimney, a camelback trunk, a
// crate, a dress form under a sheet, the square hatch (its edges glowing too). HIM: a boot, a dark hunched shape, an ember.
export const ATT = { x0: -2.5, x1: 2.5, z0: -0.8, z1: 6.2, ridge: 2.05, eave: 0.3, lamp: [0.3, 1.05], hatch: [0.8, 1.42, 2.0, 2.62], boot: [0.06, 0, 1.0], crate: [-0.12, 0, 1.5], vent: [0.35, 1.25], stack: [-0.7, 0.02, 1.74, 2.2] };
const roofY = (x) => lerp(ATT.ridge, ATT.eave, Math.abs(x) / ATT.x1);
function attic3(K, t, o = {}) {
  enter(); const A = ATT, lk = clamp(o.lampK ?? 1), fk = lampSlow(t, 5), LK = lk * fk, hide = !!o.hide;
  const ventC = [A.vent[0], A.vent[1], A.z1 - 0.05], under = [A.lamp[0], -0.35, A.lamp[1]];
  const Ls = [Lt("attic", ventC, { R: 3.2 + 1.4 * (1 - lk), k: 1.05 + 0.5 * (1 - lk), hot: SC.moon, gr: 380, amb: 0.115 + 0.04 * (1 - lk) }), Lt("attic", under, { R: 0.75, k: 1.1 * LK, hot: "#ffc070", gr: 300, glow: 0 }), Lt("attic", [0.6, 1.4, 0.4], { R: 2.6, k: 0.36, hot: "#9ab4e0", glow: 0 })];
  let s = `<rect width="1080" height="1920" fill="#22304e"/>`;
  // under-floor glow plane (seen only through the gaps): a soft radial amber pool round the lamp below, on blue-black
  s += fillP(P3(K, [[A.x0, -0.03, A.z0], [A.x1, -0.03, A.z0], [A.x1, -0.03, A.z1], [A.x0, -0.03, A.z1]]), "#1e1a2c");
  s += R.boards3(K, Ls, { x0: A.x0, x1: A.x1, z0: A.z0, z1: A.z1, y: 0, w: 0.14, ax: "z", up: true, col: "#7e6a64", colD: "#625054", seed: 91000, seg: 0.9, knots: true, edge: 1.6, gap: 0.011, gapFill: false });
  // the hatch: a square lid of three battens, the light leaking round its four edges, a rope pull
  { const [hx0, hx1, hz0, hz1] = A.hatch, up = o.hatchUp || 0; s += fillP(P3(K, [[hx0 - 0.02, 0.002, hz0 - 0.02], [hx1 + 0.02, 0.002, hz0 - 0.02], [hx1 + 0.02, 0.002, hz1 + 0.02], [hx0 - 0.02, 0.002, hz1 + 0.02]]), mix("#2a2030", "#ffb050", 0.75 * LK));
    s += bx(K, Ls, [hx0, 0.004, hz0], [hx1, 0.03 + up, hz1], "#8a6646", 91010, { grain: true }) + segs3(K, [[[hx0 + 0.05, 0.034 + up, hz0 + 0.12], [hx1 - 0.05, 0.034 + up, hz0 + 0.12]], [[hx0 + 0.05, 0.034 + up, hz1 - 0.12], [hx1 - 0.05, 0.034 + up, hz1 - 0.12]]], "#5a3e2c", 0.04, 1) + R.ink3(K, [[hx1 - 0.1, 0.035, (hz0 + hz1) / 2], [hx1 + 0.06, 0.03, (hz0 + hz1) / 2 + 0.1], [hx1 + 0.12, 0.01, (hz0 + hz1) / 2 + 0.06]], { w: 5, col: "#c8b08a", taper: 0.1 }); }
  // the light sheets rising from the brightest gaps + the dust in them
  if (LK > 0.05) { for (let i = 0; i < 9; i++) { const x = A.lamp[0] + (i - 4) * 0.14 + 0.007, h = 0.9 * LK; const P = [[x, 0.01, A.lamp[1] - 0.9], [x, 0.01, A.lamp[1] + 0.9], [x + 0.03, h, A.lamp[1] + 0.7], [x + 0.03, h, A.lamp[1] - 0.7]]; s += fadeUp(K, P, "#ffc070", 0.16 * LK * (1 - Math.abs(i - 4) / 5)); }
    s += motes(K, t, [A.lamp[0], 0.45, A.lamp[1]], [0.6, 0.45, 0.8], 34, 91020, "#ffe0a0"); }
  // the roof: sheathing boards on both slopes, rafters + collar ties, nail tips; the gable with its vent
  const S = bin(K);
  for (const sd of [-1, 1]) { const nr = vnorm([-sd * 1.75, -2.5, 0]), NB = 15;
    for (let b = 0; b < NB; b++) { const u0 = b / NB, u1 = (b + 1) / NB, xa = sd * A.x1 * (1 - u0), xb = sd * A.x1 * (1 - u1), P = [[xa, roofY(xa), A.z0], [xb, roofY(xb), A.z0], [xb, roofY(xb), A.z1], [xa, roofY(xa), A.z1]];
      S.add(cen(P), softPlane(K, Ls, P, nr, b % 3 === 1 ? "#58628a" : b % 3 ? "#525c80" : "#5e688e", 91100 + b + sd * 20, { w: 1.6 }), 3); }
    for (let z = A.z0 + 0.3; z < A.z1; z += 0.6) { const R0 = [sd * A.x1, A.eave, z], R1 = [0, A.ridge, z], dn = vscale(nr, 0.14);
      S.add([sd * 1.2, 1.2, z], slab(K, Ls, vadd(R0, [0, 0, -0.025]), vsub(R1, R0), dn, [0, 0, 0.05], "#6a6680", 91200 + Math.round(z * 10) + sd), 0.5);
      if (sd > 0 && Math.round((z - A.z0 - 0.3) / 0.6) % 2 === 0) { const y = 1.62, xx = A.x1 * (A.ridge - y) / (A.ridge - A.eave); S.add([0, y, z], bx(K, Ls, [-xx, y - 0.12, z - 0.022], [xx, y, z + 0.022], "#66627c", 91300 + Math.round(z * 10)), 0.4); }
      // nail tips through the sheathing between this rafter and the next: short pale points
      const nails = []; for (let k = 0; k < 4; k++) { const u = 0.15 + k * 0.2, x = sd * A.x1 * (1 - u), p = [x, roofY(x) - 0.004, z + 0.3]; nails.push([p, vadd(p, nr, 0.05)]); }
      S.add([sd * 1.2, 1.4, z + 0.3], segs3(K, nails, "#b8b8c0", 0.006, 0.9), 2); } }
  // the far gable: vertical boards, the half-moon vent (moon behind its slats) and the patch it throws on the floor
  { const Z = A.z1, Gp = [[A.x0, 0, Z], [A.x1, 0, Z], [A.x1, A.eave, Z], [0, A.ridge, Z], [A.x0, A.eave, Z]]; S.add([0, 1, Z], softPlane(K, Ls, Gp, [0, 0, -1], "#3e4a6e", 91400, { w: 2 }) + segs3(K, Array.from({ length: 24 }, (_, i) => { const x = A.x0 + (i + 1) * 0.2; return [[x, 0, Z - 0.003], [x, roofY(x), Z - 0.003]]; }), "#2a2028", 0.008, 0.8), 4);
    const [vx, vy] = A.vent, vr = 0.34, VP = Array.from({ length: 13 }, (_, i) => [vx + Math.cos(PI * i / 12) * vr, vy + Math.sin(PI * i / 12) * vr * 0.95, Z - 0.006]);
    S.add([vx, vy, Z], fillP(P3(K, VP), "#cfe6ff") + segs3(K, Array.from({ length: 5 }, (_, i) => { const y = vy + 0.04 + i * 0.065, w = Math.sqrt(Math.max(0, vr * vr - ((y - vy) / 0.95) ** 2)); return [[vx - w, y, Z - 0.01], [vx + w, y - 0.02, Z - 0.01]]; }), "#3a4a6a", 0.028, 1) + R.ink3(K, VP, { w: 4, col: PAL.ink }) + halo3(K, [vx, vy + 0.1, Z - 0.1], 0.5, "#b9cdf0", 0.9, 91401), 3.5);
    S.add([vx, 0, Z - 1.4], pool3(K, [vx - 0.1, 0.006, Z - 1.6], [1, 0, 0], [0, 0, 1], 1.6, "#b9cdf0", 0.5), 2) + halo3(K, [vx, vy, Z - 0.05], 1.4, "#8f9bd0", 0.9, 91402);
    if (lk < 0.9) S.add([0, 0, 2.5], scrP(P3(K, [[vx - 0.3, 0.005, Z - 0.1], [vx + 0.3, 0.005, Z - 0.1], [0.5, 0.005, 0.3], [-0.6, 0.005, 0.3]]), "#b9cdf0", 0.32 * (1 - lk)), 2.6); }
  // the chimney: old brick through the floor and the roof, soot round the top, a crack
  { const c0 = [-1.5, 0, 3.6], c1 = [-1.08, roofY(-1.08) + 0.02, 4.02]; S.add([-1.3, 1, 3.8], bx(K, Ls, c0, c1, "#8a4a3a", 91500, { w: 2.4 }) + R.ink3(K, Array.from({ length: 9 }, (_, i) => [-1.08 + 0.003, 0.2 + i * 0.16, 3.6]).map((p) => p), { w: 1.5, col: "#3a2018", taper: 1 }), 0);
    const L = []; for (let y = 0.08; y < roofY(-1.08); y += 0.075) L.push([[-1.077, y, 3.6], [-1.077, y, 4.02]]), L.push([[-1.5, y, 3.597], [-1.08, y, 3.597]]); S.add([-1.3, 1, 3.55], segs3(K, L, "#c8a088", 0.006, 0.55), -0.1); }
  // the camelback trunk (leather straps, brass corners), a crate, a broken chair, a dress form under a sheet, jars
  { const T0 = [-1.95, 0, 1.6], T1 = [-1.05, 0.48, 2.12]; S.add([-1.5, 0.3, 1.86], bx(K, Ls, T0, T1, "#3e4a3e", 91600, { w: 2.4 }) + bx(K, Ls, [-1.97, 0.48, 1.58], [-1.03, 0.6, 2.14], "#4a584a", 91601, { w: 2.2 }) + [-1.75, -1.25].map((x, i) => bx(K, Ls, [x - 0.03, 0, 1.585], [x + 0.03, 0.61, 2.135], "#6a3a22", 91602 + i, { w: 1.6 })).join("") + [[-1.95, 1.6], [-1.05, 1.6]].map(([x, z], i) => bx(K, Ls, [x - 0.02, 0.4, z - 0.02], [x + 0.05 * (i ? 1 : -1) * -1 + (i ? 0.02 : 0.03), 0.62, z + 0.06], SC.brass, 91604 + i, { w: 1.4 })).join(""), 0); }
  S.add([1.75, 0.2, 3.25], bx(K, Ls, [1.45, 0, 3.0], [2.05, 0.42, 3.5], "#9a7a54", 91610, { grain: true, w: 2.2 }) + segs3(K, [[[1.45, 0.14, 2.998], [2.05, 0.14, 2.998]], [[1.45, 0.28, 2.998], [2.05, 0.28, 2.998]]], "#5a3e2c", 0.008, 0.9), 0);
  cardAt(S, K, Ls, [0.9, 0, 5.6], 0.001, () => formSheet(t), 0, { lo: 0.75 });
  cardAt(S, K, Ls, [-0.95, 0, 4.9], 0.001, () => oldChair(), 0, { lo: 0.6 });
  if (!o.stub) cardAt(S, K, Ls, [1.9, 0.42, 3.2], 0.0008, () => jarsRow(), -0.1, { lo: 0.7 });   // FIX 30: no jars behind the cuff in S11
  // the crate he sits on
  { const [cx, , cz] = A.crate; S.add([cx, 0.2, cz], bx(K, Ls, [cx - 0.28, 0, cz - 0.22], [cx + 0.28, 0.42, cz + 0.22], "#5e4e3a", 91620, { grain: true, w: 2.2 }), 0.2); }
  // v3 (Fable r2 fix A): THE STOVE'S BRICK CHIMNEY STACK rising behind the crate from the floor to the roof slope. Its camera
  // side is unlit and OPAQUE (he sits against it and is simply not drawn); a narrow moonlit strip of brick on its vent side
  if (o.man !== false) { const [x0, x1, z0, z1] = A.stack, yT = roofY(x1) + 0.05, F_ = [[x0, 0, z0], [x1, 0, z0], [x1, yT, z0], [x0, yT, z0]], Sd = [[x1, 0, z0], [x1, 0, z1], [x1, yT, z1], [x1, yT, z0]];
    const fq_ = P3(K, F_), sq_ = P3(K, Sd), id = uid("st"); let r = "";
    if (sq_) { r += fillP(sq_, "#4a4e78"); const L = []; for (let y = 0.075; y < yT; y += 0.075) L.push([[x1 + 0.002, y, z0], [x1 + 0.002, y, z1]]); r += segs3(K, L, "#2a2e50", 0.004, 0.9); }
    if (fq_) { r += `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1d34"/><stop offset="0.55" stop-color="#20264a"/><stop offset="1" stop-color="#262c52"/></linearGradient>` + fillP(fq_, `url(#${id})`); const L = []; for (let y = 0.075; y < yT; y += 0.075) L.push([[x0, y, z0 - 0.002], [x1, y, z0 - 0.002]]); r += segs3(K, L, "#2c3258", 0.004, 0.55); }
    S.add([(x0 + x1) / 2, 0.6, z0 + 0.25], r, 0.3); }
  if (!hide && o.boot !== false) { const bp = o.bootPos || A.boot, lift = o.lift ?? 0;
    S.add(bp, floorShadow(K, [bp[0] - 0.02, 0, bp[2] + 0.02], 0.2, 0.09, 0.6), 0.5);
    if (o.stub) cardAt(S, K, Ls, bp, 0.001, () => boot({ lift, rim: 0.4 + 0.6 * LK, warm: 0.9 * LK + 0.1, stub: true, part: "leg" }), 1.1, { lit: 1 });
    cardAt(S, K, Ls, bp, 0.001, () => boot({ lift, leg: o.leg ?? 400, rim: 0.4 + 0.6 * LK, warm: 0.9 * LK + 0.1, fadeTop: o.fadeTop ?? 110, ...(o.stub ? { part: "foot" } : {}) }) + (o.dust ? Array.from({ length: 10 }, (_, i) => `<circle cx="${n(-150 + i * 34 + 10 * Math.sin(i * 3))}" cy="${n(-10 - o.dust * (30 + 60 * h2(91900, i)))}" r="${n(4 + 3 * h2(91901, i))}" fill="#ffc070" opacity="${ns(0.8 * o.dust)}"/>`).join("") : ""), -0.05, { lit: 1 }); }
  s += grade(K, Ls, "attic", (o.amt ?? 0.26) - 0.14 * (1 - lk), [], true);
  // THE GAPS: each finger-wide gap between the boards glows amber over the lamp below (crisp lines, brightest at the
  // lamp, fading to nothing 2 m away); a thin warm wash on the board edges beside them
  if (LK > 0.02) { let d = ""; const segs = []; for (let x = A.x0 + 0.14; x < A.x1 - 0.01; x += 0.14) for (let z = A.z0; z < A.z1 - 0.01; z += 0.12) { const zc = z + 0.06, e = LK * Math.exp(-(((x - A.lamp[0]) / 1.5) ** 2 + ((zc - A.lamp[1]) / 1.7) ** 2)); if (e < 0.04) continue; const l = L3(K, [x - 0.0055, 0.003, z], [x - 0.0055, 0.003, z + 0.12]); if (!l) continue; const cz = toCam(K, [x, 0, zc])[2], nb = Math.hypot(x - A.boot[0], zc - A.boot[2]) < 0.32, w = clamp((nb ? 0.03 : 0.012) * K.f3 / cz, 1.6, 14); segs.push([nb ? Math.max(e, 0.75 * LK) : e, l, w]); }
    for (const [e, l, w] of segs) d += `<path d="M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}" stroke="${mix("#ff8a2a", "#fff2c0", clamp(e - 0.35))}" stroke-width="${n(w)}" opacity="${ns(clamp(e * 1.4, 0, 1))}" stroke-linecap="butt"/>`;
    for (const [e, l, w] of segs) if (e > 0.3) d += `<path d="M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}" stroke="#ffb050" stroke-width="${n(w * 5)}" opacity="${ns(0.14 * e)}" style="mix-blend-mode:screen"/>`;
    s += d; }
  s += S.out();
  // HIM (v2): one soft shadow mass in screen space over the crate (no outline: it swallows the top of the shin and the crate's
  // upper edge), then the gloved hand + ember + the brim arc on top of it
  if (!hide && o.man !== false) { const [cx, , cz] = A.crate, c = toCam(K, [cx, 0.72, cz]); if (c[2] > 0.3) { const q = proj(K, [cx, 0.72, cz]), r = K.f3 / c[2], id = uid("sm");
      const S2 = bin(K); cardAt(S2, K, null, [cx + (o.handDX || 0), 0, cz - 0.1], 0.001, () => shadowMan(t, o.ember ?? 0.4, o.hand ?? 0.7), 0, { lit: 1 }); s += S2.out(); } }
  s += grade(K, Ls, "attic", 0.12, [], true);
  s += motes(K, t, [0.2, 1.0, 3.2], [1.6, 0.8, 2.4], 26, 91030, "#dfeeff");
  return leave(s);
}
// a quad that fades upward (a sheet of light rising from a floor gap)
function fadeUp(K, P, col, op) { const q = P3(K, P); if (!q) return ""; const id = uid("fu"), a = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], b = [(q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2];
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}"><stop offset="0" stop-color="${col}" stop-opacity="${ns(op)}"/><stop offset="0.5" stop-color="${col}" stop-opacity="${ns(op * 0.4)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient><path d="${pth(q)}Z" fill="url(#${id})" style="mix-blend-mode:screen"/>`; }
// the hunched man on the crate (origin = the floor under the crate's front middle; 1 px = 1 mm): no face, no hands shown;
// a slouch-hat brim, a coat mass, one knee forward, a moon rim on the far shoulder; the ember sits under the brim
// v2 (Fable r1 item 1): NOT a man. One soft shadow mass (no ink, no rim, a hair darker than the rafter shadow behind it), the
// gloved hand holding the ember (o.hand = 0 at the mouth .. 1 lowered to the knee), and the lit arc of a brim's underside.
// Black-blocking test: only the glove, the ember, a brim arc (and the boot + shin, drawn elsewhere) can be counted.
function shadowMan(t, ek = 0.4, hand = 0) { const hx = lerp(10, -90, hand), hy = lerp(-930, -640, hand), near = 1 - hand; let s = "";
  if (hand > 0.05) { const tr = clamp(hand * 1.4); s += `<path d="M${n(hx + 30)},${n(hy - 80)} Q${n(hx - 20)},${n(hy - 160)} ${n(hx + 40)},${n(hy - 240)} Q${n(hx + 90)},${n(hy - 320)} ${n(hx + 20)},${n(hy - 400)}" fill="none" stroke="#b8c0d8" stroke-width="5" stroke-linecap="round" opacity="${ns(0.45 * tr)}"/>`; }
  const glow = clamp((ek - 0.55) / 0.45), gc = mix("#3a2a20", "#a8703c", 0.3 * glow), gd = mix(gc, "#120c0a", 0.35), sid = uid("sl"), A_ = -38 * PI / 180, K_ = 1.95;
  // v3 (Fable r2 fix A): a side-on gloved hand, wrist at (hx, hy), fingers up-right; the cuff and 100 px of dark sleeve run
  // down-left from the wrist into the stack's dark (a faint moon line on its top edge); ink + a warm rim only on the ember side
  const R_ = (x, y) => [hx + K_ * (x * Math.cos(A_) - y * Math.sin(A_)), hy + K_ * (x * Math.sin(A_) + y * Math.cos(A_))], T_ = `translate(${n(hx)},${n(hy)}) rotate(-38) scale(${K_})`;
  s += `<linearGradient id="${sid}" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#262a46"/><stop offset="0.75" stop-color="#20223a"/><stop offset="1" stop-color="#20223a" stop-opacity="0"/></linearGradient>`;
  s += `<g transform="${T_}"><path d="M-6,-30 L-96,-36 L-100,34 L-6,30Z" fill="url(#${sid})"/><path d="M-90,-35 L-8,-30" stroke="#4a4e78" stroke-width="2" opacity="0.8"/>`;
  s += `<path d="M-18,-33 L2,-34 L2,33 L-18,32Z" fill="#2a2636"/><path d="M2,-34 L2,33" stroke="#1a1620" stroke-width="2.4"/>`;
  s += `<path d="M2,-30 Q48,-42 84,-30 Q104,-10 96,18 Q60,38 2,30Z" fill="${gc}"/><ellipse cx="86" cy="-10" rx="17" ry="14" fill="${gc}"/><ellipse cx="92" cy="9" rx="16" ry="13" fill="${gd}"/><ellipse cx="82" cy="26" rx="14" ry="11" fill="${gd}"/>`;
  s += `<path d="M36,-34 Q62,-62 92,-60 Q100,-52 90,-46 Q66,-44 50,-28Z" fill="${gc}"/>`;
  s += `<path d="M36,-34 Q62,-62 92,-60 Q100,-52 90,-46 M96,-22 Q106,-8 100,6" stroke="${PAL.ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M50,-40 Q66,-56 90,-56 M92,-20 Q100,-8 96,4" stroke="#e8a050" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="${ns(0.4 + 0.6 * ek)}"/></g>`;
  const [ex, ey] = R_(100, -46);
  s += `<g transform="translate(${n(ex)},${n(ey)}) scale(1.3)">${ember(t, ek, { paper: 0.3, poolK: 0.5, poolR: 0.75 })}</g>`;
  return s; }
function hunched(t, ek = 0.4, ash = 0) { const br = Math.sin(t * 1.7) * 6, dk = "#171926", dk2 = "#1d1f2e", rim = "#4f72a6"; let s = "";
  // hips on the crate, the far leg (knee forward-left, shin down to its boot), the coat skirt over the crate edge
  s += shape(pp(-300, -380, -330, -470, -280, -540, -120, -560, 60, -540, 120, -470, 90, -380), dk2, { seed: 91705, w: 2.4 });
  s += shape(pp(-330, -470, -380, -520, -420, -500, -440, -430, -420, -40, -330, -30, -300, -420), "#14161f", { seed: 91703, w: 2.4 }) + shape(pp(-470, 0, -300, 0, -290, -40, -330, -70, -440, -60), "#1e1814", { seed: 91704, w: 2.2 });
  // the torso bent forward over the knees: shoulders hunched, the back's curve; a moon rim along the top
  s += shape(pp(-330, -520 + br * 0.3, -380, -700 + br, -330, -880 + br, -170, -960 + br, 60, -965 + br, 210, -900 + br, 250, -720 + br, 200, -540, 40, -500, -200, -500), dk, { seed: 91700, w: 2.6 });
  s += ink(pp(-360, -760 + br, -300, -900 + br, -160, -958 + br, 40, -962 + br), { w: 5, col: rim, op: 0.85 }) + ink(pp(190, -905 + br, 240, -760 + br), { w: 4, col: "#ff9a50", op: 0.35 * ek });
  // the forearms hanging over the knees, the gloved hands loose between them (simple silhouettes, low in the dark)
  s += tube(pp(-250, -700 + br, -300, -560, -210, -470), [70, 62, 56], dk2, { seed: 91706, w: 2.6 }) + tube(pp(150, -720 + br, 170, -560, 60, -470), [70, 62, 56], dk2, { seed: 91707, w: 2.6 });
  s += g(simpleHand("grip", SC.glove, 1.6), { x: -190, y: -440, r: 140, sx: 0.36, sy: 0.36 }) + g(simpleHand("open", SC.glove, 1.6), { x: 40, y: -440, r: -150, sx: 0.36, sy: 0.36 });
  // the head bowed under the slouch hat: brim drooping forward, the crown; NO face (the brim's shadow is solid)
  s += shape(pp(-120, -930 + br, -110, -1010 + br, 0, -1040 + br, 110, -1010 + br, 120, -930 + br, 0, -900 + br), "#121320", { seed: 91708, w: 2.4 });
  s += shape(pp(-240, -990 + br, -120, -1040 + br, 120, -1046 + br, 250, -1000 + br, 150, -968 + br, -140, -966 + br), "#1e1c2a", { seed: 91701, w: 2.6 }) + shape(pp(-120, -1036 + br, -110, -1140 + br, -30, -1170 + br, 70, -1150 + br, 110, -1040 + br), "#1a1824", { seed: 91702, w: 2.6 }) + ink(pp(-230, -994 + br, -70, -1036 + br, 130, -1040 + br), { w: 3.4, col: rim, op: 0.7 });
  s += `<g transform="translate(30,${n(-948 + br)})">${ember(t, ek)}</g>`;
  s += `<ellipse cx="50" cy="${n(-990 + br)}" rx="120" ry="20" fill="#ff9a50" opacity="${ns(0.4 * ek)}" style="mix-blend-mode:screen"/>`;   // the ember's warmth on the brim's underside
  return s; }
// the dress form under a dust sheet (origin = floor centre), 1600 tall, pale: a shouldered shape on a tripod
function formSheet(t) { const sw = Math.sin(t * 0.6) * 6; let s = ink(pp(-160, 0, 0, -260, 160, 0), { w: 12, col: "#2a2220" }) + ink(pp(0, -260, 0, -500), { w: 14, col: "#2a2220" });
  s += shape(pp(-60, -1520, 60, -1520, 180, -1400, 220, -1100, 190, -900 + sw, 250, -520 + sw, 150, -470, -150, -480, -240, -540 + sw, -190, -900, -220, -1100, -180, -1400), "#b8bccc", { seed: 91710, w: 3 });
  s += [-120, -40, 60, 150].map((x, i) => fine(pp(x * 0.5, -1300, x + sw * 0.5, -800, x * 1.2 + sw, -500), { w: 3, col: "#7a7e94", op: 0.6 })).join("") + shape(ell(0, -1560, 40, 46, 10), "#2a2220", { seed: 91711, w: 2.4 });
  return s; }
function oldChair() { const c = "#5a4030"; return ink(pp(-200, 0, -190, -900), { w: 34, col: c }) + ink(pp(200, 0, 190, -900), { w: 34, col: c }) + ink(pp(-190, -900, 190, -900), { w: 40, col: c }) + ink(pp(-190, -700, 190, -720), { w: 26, col: c }) + poly(pp(-220, -460, 220, -460, 220, -420, -220, -420), "#6a4a34", { seed: 91720, w: 2.6 }) + ink(pp(-200, -200, 120, -180), { w: 20, col: c }); }
function jarsRow() { let s = ""; ["#6a8a6a", "#8a7a4a", "#5a7a8a"].forEach((c, i) => { s += shape(pp(-60 + i * 150, 0, -70 + i * 150, -160, -40 + i * 150, -190, 40 + i * 150, -190, 70 + i * 150, -160, 60 + i * 150, 0), c, { seed: 91730 + i, w: 2.6 }) + poly(pp(-44 + i * 150, -190, 44 + i * 150, -190, 44 + i * 150, -220, -44 + i * 150, -220), "#a8a8b0", { seed: 91735 + i, w: 2 }) + ink(pp(-50 + i * 150, -150, -46 + i * 150, -40), { w: 4, col: "#ffffff", op: 0.5 }); }); return s; }
SETS.attic = attic3;

// ================================================================ THE SHOTS (CAMS per id; T0 = the shot's rough start on the timeline, s)
const CL = (fn) => (t, o) => { enter(); return leave(fn(t, o)); };
Object.assign(CAMS, {
  // FRAME 0: low across the boards (0.22 m), the boot big in front, the ember above it in the dark; slow push
  S01a: { set: "attic", from: C_([0.42, 0.3, 0.12], [-0.1, 0.6, 1.45], 820), to: C_([0.36, 0.31, 0.3], [-0.1, 0.62, 1.45], 850), o: { lampK: 1, ember: (u, t) => 0.25 + 0.75 * ramp(t, 0.12, 0.45) * (1 - 0.6 * ramp(t, 0.6, 1.0)) + 0.6 * Math.exp(-(((t - 2.1) / 0.18) ** 2)), hand: (u, t) => ease(ramp(t, 0.6, 1.4)), lift: (u, t) => 0.6 * Math.sin(PI * ramp(t, 1.5, 1.9)), dust: (u, t) => Math.sin(PI * ramp(t, 1.8, 2.3)) } },
});
export const SHOT_IDS = ["S01a", "S01b", "S02a", "S03a", "S03b", "S04a", "S04b", "S05", "S06", "S07", "S08", "S09", "S10a", "S10b", "S11", "S12", "S13", "S14", "S15a", "S15b", "S16", "S17", "S18", "S19", "S20a", "S20b", "S21", "S22", "S23a", "S23a2", "S23b", "S24", "S25", "S26", "S27", "S28"];
export const T0 = Object.fromEntries(SHOT_IDS.map((id, i) => [id, i * 2.8]));
export const READ_AS = {};
export const SET_VIEWS = [];
export function propSheet() { return propBoard(); }
export const VL = { actingCell: (i) => actingCell(i), facesCell: (i) => facesCell(i), get ACT_LABELS() { return ACT_LABELS; }, get HEADS() { return HEADS; }, shot, shotCam, CAMS, SHOT_IDS, T0, READ_AS, SET_VIEWS, MODES, cast, castH, head, fig, sideFig, turnaround, setTime, geo, SETS, CLOSE, propSheet, get sleeper() { return sleeper; }, get props() { return { axe, lantern, boot, ember, glove, basin, bacon, fly, rabbit, dress, feltHat, keroLamp, wallClock, photoFrame, washstand }; } };
// ================================================================ BEDS + BEDROOMS (the children's room, the parents' room, the downstairs
// room, a Kansas farmhouse room). bedAt: frame boards, mattress, pillow, the sleepers (heads on dented pillows, attached
// necks), the quilt draped over their bodies (mounds, valleys, feet, fold wedges), the turned-back sheet band.
// b = { x0, x1, z0, z1 (head end), frame "iron" | "brass" | "wood", qc (quilt colours), sleepers [{ who, x, tilt, e, h }],
//       sheet (0..1: a white sheet drawn up over everything, its top edge at that share of the way to the head board) }
const NIGHTQ = (qc, k = 0.32) => qc.map((c) => mix(c, "#34467a", k));
function woodBoard(K, Ls, x0, x1, z, h, seed, col = "#7a4a2a") { let s = bx(K, Ls, [x0 - 0.03, 0, z - 0.03], [x0 + 0.03, h, z + 0.03], col, seed, { w: 2 }) + bx(K, Ls, [x1 - 0.03, 0, z - 0.03], [x1 + 0.03, h, z + 0.03], col, seed + 1, { w: 2 });
  s += bx(K, Ls, [x0 + 0.03, 0.35, z - 0.018], [x1 - 0.03, h - 0.08, z + 0.018], mix(col, "#ffffff", 0.08), seed + 2, { grain: true, w: 2 }) + bx(K, Ls, [x0 - 0.04, h - 0.08, z - 0.035], [x1 + 0.04, h, z + 0.035], mix(col, "#000000", 0.1), seed + 3, { w: 2 }); return s; }
function bedAt(K, Ls, S, b, t) {
  const { x0, x1, z0, z1 } = b, seed = b.seed || 92000, fr = b.frame || "iron", bcol = fr === "brass" ? "#d8b060" : "#e6e0d2";
  const board = (z, h, sd) => (fr === "wood" ? woodBoard(K, Ls, x0, x1, z, h, sd, b.wood) : ironBoard(K, Ls, x0, x1, z, h, sd, bcol));
  const hb = board(z1 - 0.02, b.hb ?? 1.2, seed), fb = board(z0, b.fb ?? 0.9, seed + 10);
  let mid = bx(K, Ls, [x0, 0.2, z0], [x1, 0.34, z1], "#6a4a3a", seed + 20) + bx(K, Ls, [x0 + 0.01, 0.34, z0 + 0.02], [x1 - 0.01, 0.52, z1 - 0.04], "#e8e2d4", seed + 21);
  mid += bx(K, Ls, [x0 + 0.05, 0.52, z1 - 0.46], [x1 - 0.05, 0.62, z1 - 0.07], b.pillow || "#f4f0e6", seed + 22) + segs3(K, [[[x0 + 0.08, 0.624, z1 - 0.44], [x1 - 0.08, 0.624, z1 - 0.44]]], "#c8c0d0", 0.012, 0.8);
  for (const sl of b.sleepers || []) { if (sl.hidden) continue; const pos = [sl.x + (sl.dx || 0), 0.62 - (sl.dy || 0) * MPP, z1 - 0.27]; const c = card(K, pos, MPP, (S_, kk) => { AK = clamp(1 / kk, 0.3, 5); const r = sleeper(sl.who, { wear: "night", ...sl }); AK = 1; return r; }); if (c) mid += dimG(c.svg, sl.lit ?? clamp(litK(Ls, pos, 0.7) + 0.05, 0.7, 1.08)); }
  const qz1 = b.qz1 ?? z1 - 0.42, qc = b.qc || ["#c85a5a", "#e8c070", "#7a9ac8", "#f0e0c8", "#6a8a5a"], bodies = (b.sleepers || []).map((sl) => ({ x: sl.x, w: sl.w ?? 0.15, h: sl.h ?? 0.1, br: 0.03 * idle(HD[sl.who]?.seed ?? 1).breath, head: sl.hidden ? z1 - 0.27 : null, tp: !sl.hidden && !sl.len, chest: 0.012 * idle((HD[sl.who]?.seed ?? 1) + 700).breath }));
  mid += quiltDrape(K, Ls, x0 - 0.05, x1 + 0.05, z0 + 0.04, qz1, 0.54, bodies, qc, seed + 30);
  mid += dashRow3(K, [[x0 - 0.05, 0.6, z0 + 0.04], [x0 - 0.05, 0.6, qz1]], seed + 32);
  for (const sl of b.sleepers || []) { if (sl.hidden) continue; const pos = [sl.x + (sl.dx || 0), 0.62 - (sl.dy || 0) * MPP, z1 - 0.27]; const c = card(K, pos, MPP, (S_, kk) => { AK = clamp(1 / kk, 0.3, 5); const r = sleeperArm(sl.who, { wear: "night", ...sl }); AK = 1; return r; }); if (c) mid += dimG(c.svg, sl.lit ?? clamp(litK(Ls, pos, 0.7) + 0.05, 0.7, 1.08)); }   // draft-2: the arm lies ON the quilt
  if (b.sheet) { const zt = lerp(z0 + 0.1, z1 - 0.06, clamp(b.sheet)); mid += b.softSheet ? quiltDrape(K, Ls, x0 - 0.07 + (b.sheetInset || 0), x1 + 0.07 - (b.sheetInset || 0), b.sheetZ0 ?? z0 + 0.02, zt, 0.565, (b.sleepers || []).map((sl) => ({ x: sl.x, w: (sl.w ?? 0.15) * 1.1, h: (sl.h ?? 0.1) + 0.05, head: z1 - 0.27, pillow: 0.09, len: sl.len, headH: sl.headH, headW: sl.headW })), b.sheetCol || ["#f2efe6"], seed + 40, 0, { soft: true, dark: b.sheetDark || "#cfc9bb", stripes: b.stripes || [], skew: 0.5 })
      + (b.hem ? quiltDrape(K, Ls, x0 - 0.075, x1 + 0.075, Math.max(z0 + 0.02, zt - 0.045), zt + 0.004, 0.568, (b.sleepers || []).map((sl) => ({ x: sl.x, w: (sl.w ?? 0.15) * 1.1, h: (sl.h ?? 0.1) + 0.053, head: z1 - 0.27, pillow: 0.09, len: sl.len, headH: sl.headH && sl.headH + 0.004, headW: sl.headW })), [b.hem], seed + 44, 0, { soft: true, dark: mix(b.hem, "#6f7fb4", 0.5), stripes: [], skew: 0.5 }) : "")
    : quiltDrape(K, Ls, x0 - 0.07, x1 + 0.07, z0 + 0.02, zt, 0.565, (b.sleepers || []).map((sl) => ({ x: sl.x, w: (sl.w ?? 0.15) * 1.1, h: (sl.h ?? 0.1) + 0.05, head: z1 - 0.27, pillow: 0.09 })), ["#eef0f2", "#e6e8ee"], seed + 40); }
  S.add([(x0 + x1) / 2, 0.5, (z0 + z1) / 2], K.C[2] < z1 ? hb + mid + fb : fb + mid + hb, b.bias || 0);
  S.add([(x0 + x1) / 2, 0, (z0 + z1) / 2], shadowRect(K, x0, x1, z0, z1, 0.3), 3);
}
// a lace curtain panel pair on a window (wall frame Fr), its scallops + a net pattern, breathing in the night air
function laceWin(K, Ls, Fr, win, t, col = "#f2eee4", op = 0.75, kk = 1) { const [u0, u1, y0, y1] = win, sw = kk * (0.025 * Math.sin(t * 0.8) + 0.012 * Math.sin(t * 2.3)); let s = "";
  for (const [a, b, sd] of [[u0 - 0.06, u0 + (u1 - u0) * 0.42, -1], [u1 - (u1 - u0) * 0.42, u1 + 0.06, 1]]) { const P = [Fr.P(a, y1 + 0.08, 0.04), Fr.P(b, y1 + 0.08, 0.04), Fr.P(b + sd * 0.05 + sw, y0 - 0.1, 0.05 + Math.abs(sw)), Fr.P(a + sw * 0.5, y0 - 0.1, 0.05)], q = P3(K, P); if (!q) continue;
    s += `<path d="${pth(q)}Z" fill="${col}" opacity="${op}" stroke="${PAL.ink}" stroke-width="2"/>`; const L = []; for (let i = 1; i < 6; i++) L.push([vadd(lerp3(P[0], P[1], i / 6), [0, 0, 0]), lerp3(P[3], P[2], i / 6)]); s += segs3(K, L, "#c8c4d8", 0.006, 0.55);
    for (let i = 0; i < 6; i++) { const c = lerp3(P[3], P[2], (i + 0.5) / 6), q2 = proj(K, c); if (q2) s += `<circle cx="${n(q2[0])}" cy="${n(q2[1])}" r="${n(clamp(0.025 * K.f3 / toCam(K, c)[2], 2, 14))}" fill="none" stroke="#c8c4d8" stroke-width="1.6" opacity="0.7"/>`; } }
  return s; }
// a rag rug, a wooden toy horse, a teddy, folded Sunday clothes on a chair: the children's things
function toyHorse(o = {}) { const { seed = 92100 } = o; let s = poly(pp(-150, -40, 150, -40, 150, -20, -150, -20), "#8a5a36", { seed, w: 2.4 });
  [[-120, 0], [120, 0]].forEach(([x], i) => { s += shape(ell(x, -10, 30, 30, 10), "#c8402e", { seed: seed + 1 + i, w: 2.2 }) + `<circle cx="${x}" cy="-10" r="6" fill="#3a2a20"/>`; });
  s += shape(pp(-110, -40, -100, -150, 90, -150, 110, -40, 70, -40, 60, -110, -60, -110, -70, -40), "#e8d8b8", { seed: seed + 3, w: 2.6 }) + shape(pp(80, -140, 100, -230, 150, -250, 180, -220, 150, -200, 120, -140), "#e8d8b8", { seed: seed + 4, w: 2.6 });
  s += shape(pp(90, -220, 70, -250, 110, -260, 140, -246), "#5a3a2a", { seed: seed + 5, w: 2 }) + shape(pp(-110, -140, -150, -110, -140, -60, -120, -100), "#5a3a2a", { seed: seed + 6, w: 2 }) + `<circle cx="150" cy="-230" r="5" fill="#1a1418"/>` + poly(pp(-40, -150, 40, -150, 40, -170, -40, -170), "#3a6a9a", { seed: seed + 7, w: 2 });
  return s; }
function teddy(o = {}) { const { seed = 92200, col = "#b8864a" } = o; let s = shape(ell(0, -90, 70, 85, 14), col, { seed, w: 2.6 }) + shape(ell(0, -200, 60, 55, 14), col, { seed: seed + 1, w: 2.6 }) + shape(ell(-48, -245, 20, 20, 10), col, { seed: seed + 2, w: 2.2 }) + shape(ell(48, -245, 20, 20, 10), col, { seed: seed + 3, w: 2.2 });
  s += shape(ell(0, -185, 26, 20, 10), "#e8c898", { seed: seed + 4, w: 1.8 }) + `<circle cx="-20" cy="-212" r="6" fill="#1a1418"/><circle cx="20" cy="-212" r="6" fill="#1a1418"/><ellipse cx="0" cy="-192" rx="8" ry="6" fill="#2a1a14"/>` + shape(ell(-60, -110, 22, 40, 10), col, { seed: seed + 5, w: 2.2 }) + shape(ell(60, -110, 22, 40, 10), col, { seed: seed + 6, w: 2.2 });
  return s + shape(pp(-30, -150, 0, -140, 30, -150, 24, -128, 0, -134, -24, -128), "#3a6a9a", { seed: seed + 7, w: 1.8 }) + fine(pp(-30, -60, 0, -50, 30, -60), { w: 1.6, op: 0.5 }); }
function foldedClothes(o = {}) { const { seed = 92300 } = o; let s = ""; [["#f6f2ea", 0], ["#3a3e58", 1], ["#f8f4ec", 2]].forEach(([c, i]) => { s += poly(pp(-150 + i * 6, -i * 44, 150 - i * 6, -i * 44, 146 - i * 6, -44 - i * 44, -146 + i * 6, -44 - i * 44), c, { seed: seed + i, w: 2.4 }) + fine(pp(-120, -20 - i * 44, 120, -24 - i * 44), { w: 1.6, op: 0.4 }); });
  return s + shape(pp(-40, -150, 40, -150, 60, -170, 0, -160, -60, -170), "#c84a5a", { seed: seed + 5, w: 2 }); }
function sampler(o = {}) { const { seed = 92400 } = o; let s = poly(pp(-150, 0, 150, 0, 150, -200, -150, -200), "#6a4a2a", { seed, w: 2.6 }) + poly(pp(-130, -20, 130, -20, 130, -180, -130, -180), "#efe6d0", { seed: seed + 1, w: 1.8 });
  s += shape(pp(-60, -40, -60, -110, 0, -150, 60, -110, 60, -40), "#c84a4a", { seed: seed + 2, w: 1.8 }) + poly(pp(-14, -40, 14, -40, 14, -80, -14, -80), "#5a3a2a", { seed: seed + 3, w: 1.4 }) + [-100, 100].map((x, i) => shape(ell(x, -80, 18, 26, 10), "#5a8a4a", { seed: seed + 4 + i, w: 1.6 }) + ink(pp(x, -54, x, -36), { w: 3, col: "#5a3a2a" })).join("");
  return s + dashRow([[-120, -170], [120, -170]], { w: 3, col: "#c84a4a" }) + dashRow([[-120, -30], [120, -30]], { w: 3, col: "#3a6a9a" }); }
const dashRow = (P, o = {}) => { let d = ""; const [a, b] = P; for (let i = 0; i < 16; i++) { const u0 = i / 16, u1 = u0 + 0.5 / 16; d += `M${n(lerp(a[0], b[0], u0))},${n(lerp(a[1], b[1], u0))}L${n(lerp(a[0], b[0], u1))},${n(lerp(a[1], b[1], u1))}`; } return `<path d="${d}" stroke="${o.col || "#c84a4a"}" stroke-width="${o.w || 3}"/>`; };
function paperOf(mode, kind) { const day = mode === "morning" || mode === "day", lamp = mode === "lamp";
  const P = { kids: ["#dfe4ee", "#7a8ab8", "#7a9a7a", "#46588a", "#5a6ca0", "#3e5480"], parents: ["#e8dcc8", "#a86a7a", "#7a9a6a", "#4a5488", "#6a5a90", "#40507e"], down: ["#e4e0cc", "#8a9a5a", "#b88a5a", "#425a7e", "#5a7088", "#3a5276"], kansas: ["#d8dcc0", "#6a8a6a", "#a8705a", "#3e5a6a", "#4e6e72", "#36525c"] }[kind];
  return day ? { col: P[0], cover: "paper", flower: P[1], leaf: P[2], sp: 0.22 } : lamp ? { col: mix(P[0], "#5a4a5a", 0.55), cover: "paper", flower: mix(P[1], "#4a3a4a", 0.4), leaf: mix(P[2], "#3a3a3a", 0.4), sp: 0.22 } : { col: P[3], cover: "paper", flower: P[4], leaf: P[5], sp: 0.22 }; }
// ---- the children's room (upstairs): two narrow iron beds, the four Moore children; window with lace on the right wall
// v2 (Fable r1 items 2, 7): the beds side by side 0.4 m apart, the window + lace on the back wall between them (its moon
// patch lies across both quilts), the hall door in the back-left corner with the lamp's amber line under it
export const KR = { x0: -2.3, x1: 2.3, z0: 0, z1: 4.0, Y: 2.5, win: [1.72, 2.58, 1.0, 2.0], A: [-1.45, -0.35, 1.95, 3.95], B: [0.05, 1.15, 1.95, 3.95], door: [0.35, 1.15], hdoor: [0.1, 0.82], lampP: [1.95, 0.5, 2.0] };
const kidsSleep = (t, oo = {}) => { const sk = oo.sink || 0, rl = oo.roll;   // oo.sink (px): the sleepers settle deeper into the pillows; oo.roll 0..1: Paul rolls from his back onto his side (S03a, FIX 26)
  return { A: [{ who: "herman", x: -1.16, tilt: 12, e: oo.hE, dy: sk }, { who: "boyd", x: -0.65, tilt: -16, e: oo.bE, dy: sk * 0.8 }], B: [{ who: "katherine", x: 0.34, tilt: oo.kTilt ?? 14, h: oo.kH, dy: sk * 0.9 }, rl != null ? { who: "paul", x: 0.85, dx: 0.035 * rl, tilt: 0, roll: rl, w: lerp(0.15, 0.1, rl), h: lerp(0.1, 0.15, rl), dy: sk * 0.5 } : { who: "paul", x: 0.85, tilt: oo.pTilt ?? -14 }] }; };
function kids3(K, t, o = {}) {
  enter(); const Rm = KR, mode = o.mode || "moon", lampK = o.lampK ?? 0, fk = lampSlow(t, 2), [w0, w1, wy0, wy1] = Rm.win;
  const winP = [Rm.x0 + (w0 + w1) / 2, 1.5, Rm.z1 - 0.1], Ls = [Lt(mode, winP, { R: 3.4, k: 1.15, hot: SC.moon, gr: 480 })];
  if (lampK > 0) Ls.push(Lt(mode, vadd(Rm.lampP, [0, 0.45, 0]), { R: 1.6, k: 1.4 * lampK * fk, hot: "#ffcf7a", gr: 360 }));
  const paper = paperOf(lampK > 0.5 ? "lamp" : mode, "kids"), wain = { h: 0.8, col: lampK > 0.5 ? "#6a5a5a" : "#46568a", cover: "panel", rail: "#2e3a62" }, [hd0, hd1] = Rm.hdoor;
  let s = `<rect width="1080" height="1920" fill="${SC.night}"/>`;
  s += shell(K, Ls, Rm, [{ ...paper, wain, holes: [[w0, w1, wy0, wy1]] }, { ...paper, wain }, { ...paper, wain, holes: [[Rm.door[0], Rm.door[1], 0, 2.05]] }, { ...paper, wain }], { floor: "boards", ceil: lampK > 0.5 ? "#7a6a6a" : "#3a4672", floorCol: lampK > 0.5 ? "#8a6448" : "#6a4e46" });
  const Fb = FrW(wallsOf(Rm)[0]), Fr = Fb, Fl = FrW(wallsOf(Rm)[2]);
  s += winView(K, Ls, Fb, w0, w1, wy0, wy1, (K2) => moonSky(K2, t), { sky: "#2a4a72" }) + laceWin(K, Ls, Fb, Rm.win, t);
  // the hall door (back-left), shut; the lamp turned low in the hall draws an amber line under it
  s += doorLeaf(K, Ls, Fb.P(hd0, 0, 0.004), [1, 0, 0], [0, 0, -1], hd1 - hd0, 2.02, 0, lampK > 0.5 ? "#7a5a48" : "#4e5e86", 92492, { knob: true }) + casing(K, Ls, Fb, hd0, hd1, 0, 2.06, { col: "#5a6a92" }) + segs3(K, [[Fb.P(hd0 + 0.03, 0.006, 0.01), Fb.P(hd1 - 0.03, 0.006, 0.01)]], "#f0a060", 0.014, 1) + segs3(K, [[Fb.P(hd0 + 0.03, 0.004, 0.05), Fb.P(hd1 - 0.03, 0.004, 0.05)]], "#f0a060", 0.03, 0.25);
  // the closet door in the left wall, ajar on its dark inside
  s += fq(K, Ls, [Fl.P(Rm.door[0], 0, -0.6), Fl.P(Rm.door[1], 0, -0.6), Fl.P(Rm.door[1], 2.05, -0.6), Fl.P(Rm.door[0], 2.05, -0.6)], [1, 0, 0], "#141a30", 92490, { flat: true, line: false, cull: false }) + casing(K, Ls, Fl, Rm.door[0], Rm.door[1], 0, 2.05, { col: "#5a6a92" });
  s += doorLeaf(K, Ls, Fl.P(Rm.door[0], 0, 0.004), [0, 0, 1], [1, 0, 0], Rm.door[1] - Rm.door[0], 2.02, 0.5, "#4e5e86", 92491);
  s += ragRug(K, Ls, [-0.15, 0, 1.25], 0.36, 0.5, ["#a85a5a", "#5a7aa8", "#d8c090", "#6a8a5a"].map((c) => mix(c, "#34467a", mode === "moon" ? 0.6 : 0.3)));
  const S = bin(K), Z = kidsSleep(t, o);
  bedAt(K, Ls, S, { ...{ x0: Rm.A[0], x1: Rm.A[1], z0: Rm.A[2], z1: Rm.A[3] }, sleepers: o.sleepA ?? Z.A, qc: NIGHTQ(o.qcA || ["#b84a4a", "#e8c070", "#f2e6cc", "#4a6a9a", "#7a9a5a"], lampK > 0.5 ? 0.1 : 0.3), seed: 92600, sheet: o.sheetA, softSheet: o.softA, sheetCol: o.sheetColA, sheetDark: o.sheetDarkA, hem: o.hemA, sheetZ0: o.sheetZ0A }, t);
  // v3 S06: the cloth rabbit sitting by the pillow of bed A, tipping as the hem passes
  if (o.rabbitA != null) cardAt(S, K, Ls, [Rm.A[0] + 0.12, 0.6, Rm.A[3] - 0.2], 0.0005, () => g(rabbit({ bow: "#5a7ab0", ear: "#d8d0c4" }), { r: o.rabbitA }), -0.3, { lo: 0.85 });
  bedAt(K, Ls, S, { ...{ x0: Rm.B[0], x1: Rm.B[1], z0: Rm.B[2], z1: Rm.B[3] }, sleepers: o.sleepB ?? Z.B, qc: NIGHTQ(o.qcB || ["#5a8ab0", "#f0e0c8", "#c87a8a", "#e8c070", "#6a8a6a"], lampK > 0.5 ? 0.1 : 0.3), seed: 92700 }, t);
  // between the beds: a chair with the folded Sunday clothes; a teddy on the floor by bed B; the toy horse on the rug
  S.add([1.62, 0.3, 3.6], chair3(K, Ls, 1.62, 3.6, 92800, 0)); cardAt(S, K, Ls, [1.62, 0.5, 3.55], 0.0009, () => foldedClothes(), -0.2, { lo: 0.75 });
  cardAt(S, K, Ls, [-0.1, 0, 1.4], 0.0008, () => toyHorse(), 0, { lo: 0.7 }); S.add([-0.1, 0, 1.4], floorShadow(K, [-0.1, 0, 1.4], 0.14, 0.05, 0.4), 0.3);
  cardAt(S, K, Ls, [1.35, 0, 2.3], 0.0007, () => teddy(), -0.15, { lo: 0.75 }); S.add([1.35, 0, 2.3], floorShadow(K, [1.35, 0, 2.3], 0.1, 0.06, 0.4), 0.3);
  decalAt(S, K, Ls, [1.75, 1.6, Rm.z1 - 0.012], [1, 0, 0], [0, -1, 0], 0.0011, () => sampler(), 0.2, { lo: 0.7 });
  // pegs on the back wall: Herman's cap and a small coat
  decalAt(S, K, Ls, [-1.05, 1.62, Rm.z1 - 0.012], [1, 0, 0], [0, -1, 0], 0.0011, () => ink(pp(-160, 0, 160, 0), { w: 30, col: "#6a4a2a" }) + `<g transform="translate(-90,10)">${coatPeg("#3a4a6a")}</g><g transform="translate(90,10) scale(0.8)">${capPeg()}</g>`, 0.2, { lo: 0.7 });
  if (lampK > 0) { cardAt(S, K, Ls, [Rm.lampP[0], 0, Rm.lampP[2]], 0.001, () => stool(), 0, { lo: 0.7 }); cardAt(S, K, Ls, Rm.lampP, 0.0008, () => keroLamp({ t, low: 0.7 * lampK }), -0.1, { lit: 1 });
    S.add(Rm.lampP, halo3(K, vadd(Rm.lampP, [0, 0.25, 0]), 0.3, "#ffcf7a", lampK * fk, 92801) + pool3(K, [Rm.lampP[0], 0.005, Rm.lampP[2]], [1, 0, 0], [0, 0, 1], 1.2, "#ffcf7a", 0.4 * lampK), -0.3); }
  castIn(K, S, Ls, o.people || []);
  s += S.out() + grade(K, Ls, lampK > 0.5 ? "lamp" : mode, o.amt ?? (lampK > 0.5 ? 0.25 : 0.36), [[[-1.4, 0.7, 3.7], 0.35], [[1.0, 0.7, 3.7], 0.35]]);
  if (lampK < 0.5) { const d = vnorm([0.12, -0.62, -1]), mu = (w0 + w1) / 2, my = (wy0 + wy1) / 2, pr = (p, Y) => vadd(p, d, (p[1] - Y) / -d[1]);
    // the patch lands on the quilt tops over each bed and on the floor between/beside them (clipped in x per surface)
    const surf = [[Rm.A[0], Rm.A[1], 0.64], [Rm.B[0], Rm.B[1], 0.64], [Rm.A[1], Rm.B[0], 0.006], [Rm.B[1], Rm.x1, 0.006], [Rm.x0, Rm.A[0], 0.006]];
    const clipX = (P, xa, xb) => { let Q = P; for (const [lim, sg] of [[xa, 1], [xb, -1]]) { const R2 = []; for (let i = 0; i < Q.length; i++) { const A_ = Q[i], B_ = Q[(i + 1) % Q.length], ia = sg * (A_[0] - lim) >= 0, ib = sg * (B_[0] - lim) >= 0; if (ia) R2.push(A_); if (ia !== ib) R2.push(lerp3(A_, B_, (lim - A_[0]) / (B_[0] - A_[0]))); } Q = R2; if (Q.length < 3) return null; } return Q; };
    for (const [a, b, c, e] of [[w0 + 0.05, mu - 0.02, my + 0.02, wy1 - 0.05], [mu + 0.02, w1 - 0.05, my + 0.02, wy1 - 0.05], [w0 + 0.05, mu - 0.02, wy0 + 0.05, my - 0.02], [mu + 0.02, w1 - 0.05, wy0 + 0.05, my - 0.02]])
      for (const [xa, xb, Y] of surf) { const P = clipX([Fb.P(a, c, 0), Fb.P(b, c, 0), Fb.P(b, e, 0), Fb.P(a, e, 0)].map((p) => pr(p, Y)), xa, xb); if (P) { const q = P3(K, P); if (q) s += scrP(q, "#cfe0ff", Y > 0.1 ? 0.55 : 0.4); } } }
  s += motes(K, t, [1.4, 1.2, 2.2], [0.6, 0.6, 0.8], 18, 92810, lampK > 0.5 ? "#ffe8b0" : "#dfeeff");
  if (o.gap) s += gapMask(t, o.gap);
  return leave(s); }
// S01b: the corner of the patchwork quilt that rides on Sarah's near hand (card px of the pre-rotated hand target, see castIn lean)
const flapQ = (K, pos, hp, lean) => { const r = toCardPx(K, pos, MPP, hp); if (!r) return ""; const c = Math.cos(-lean * PI / 180), sn = Math.sin(-lean * PI / 180), G = geo("sarah", {}), piv = G.waist + 18, x = r[0] * c - (r[1] - piv) * sn, y = piv + r[0] * sn + (r[1] - piv) * c;
  return cloth([[x - 4, y + 6], [x + 20, y + 30], [x + 34, y + 66], [x + 6, y + 86], [x - 42, y + 82], [x - 52, y + 52], [x - 26, y + 28]], "#b6c4de", { seed: 93900, w: 2.6, pat: { kind: "quilt", gap: 30, a: "#8f9cb8", b: "#e4ecf8" } }); };
// S01b: we look down through a gap between two attic boards: their dark undersides fill the frame's sides, the edges lit
// warm from the lamp below, a nail tip, a splinter; dust crosses the slit
function gapMask(t, k = 1) { const L = 104, R_ = 976, th = 26; let s = "";
  // the two boards: straight parallel edges, dark undersides, then the 3 cm board thickness on each inner face, lit amber
  s += `<rect x="-20" y="-20" width="${L + 20}" height="1960" fill="#3a3040"/><rect x="${R_}" y="-20" width="${1100 - R_}" height="1960" fill="#3a3040"/>`;
  s += `<rect x="${L}" y="-20" width="${th}" height="1960" fill="#8a5a3a"/><rect x="${R_ - th}" y="-20" width="${th}" height="1960" fill="#7a4e34"/>`;
  s += `<path d="M${L + th},-20V1940M${R_ - th},-20V1940" stroke="#f0b860" stroke-width="6"/><path d="M${L},-20V1940M${R_},-20V1940" stroke="${PAL.ink}" stroke-width="4"/>`;
  s += grain(4, 40, L - 14, 1800, { seed: 93002, ang: PI / 2, dens: 0.6 }) + grain(R_ + 12, 40, 1080 - R_ - 16, 1800, { seed: 93003, ang: PI / 2, dens: 0.6 });
  s += `<circle cx="${L + th / 2}" cy="760" r="8" fill="#9a9aa4" stroke="${PAL.ink}" stroke-width="2"/>`;
  for (let i = 0; i < 16; i++) { const y = ((h2(93004, i) * 1920 + t * 40 * (0.5 + h2(93004, i, 2))) % 1920), x = L + th + 20 + h2(93004, i, 3) * (R_ - L - 2 * th - 40); s += `<circle cx="${n(x + 10 * Math.sin(t + i))}" cy="${n(y)}" r="${n(2 + 2 * h2(93004, i, 4))}" fill="#ffe0a0" opacity="0.55"/>`; }
  return s; }
const coatPeg = (c) => shape(pp(-60, 0, -90, 40, -100, 300, 100, 300, 90, 40, 60, 0, 0, 30), c, { seed: 92900, w: 2.4 }) + ink(pp(0, 30, 0, 290), { w: 2, op: 0.5 }) + [0, 1, 2].map((i) => `<circle cx="10" cy="${80 + i * 60}" r="6" fill="#d8d0c0"/>`).join("");
const capPeg = () => shape(pp(-70, 30, -70, -10, 0, -30, 70, -10, 80, 30), "#5a5a6a", { seed: 92901, w: 2.4 }) + shape(pp(40, 30, 130, 34, 120, 46, 40, 44), "#3a3a4a", { seed: 92902, w: 2 });
const stool = () => poly(pp(-180, -460, 180, -460, 180, -500, -180, -500), "#7a4a2a", { seed: 92910, w: 2.6 }) + [-150, 150].map((x, i) => ink(pp(x, -460, x * 1.1, 0), { w: 30, col: "#6a3e22" })).join("") + ink(pp(-160, -180, 160, -180), { w: 18, col: "#6a3e22" });
// the moonlit sky in a window: deep blue, a few stars, the elm's leaves dark against it
function moonSky(K2, t) { let s = `<rect x="-200" y="-200" width="1500" height="2400" fill="#2a4a72"/>`; for (let i = 0; i < 26; i++) s += `<circle cx="${n(h2(92950, i) * 1080)}" cy="${n(h2(92950, i, 2) * 1920)}" r="${n(1.5 + 2 * h2(92950, i, 3))}" fill="#e8eeff" opacity="0.8"/>`;
  for (let i = 0; i < 9; i++) s += shape(ell(h2(92960, i) * 1080, 1200 + h2(92960, i, 2) * 700, 160, 120, 12), "#1e3450", { seed: 92960 + i, w: 0, line: false });
  return s; }
SETS.kids = kids3;
Object.assign(CAMS, {
  // S01b: down through a gap in the attic boards: Sarah sits on the edge of bed B, tucks the quilt round Paul and kisses his head; the lamp on the stool
  S01b: { set: "kids", from: C_([0.75, 1.95, 2.35], [0.8, 0.7, 3.55], 1050), to: C_([0.75, 1.85, 2.6], [0.8, 0.72, 3.6], 1150), o: { lampK: 1, mode: "lamp", gap: 1,
    pTilt: (u) => lerp(-10, -22, ease(ramp(u, 0.5, 0.8))),
    // FIX 3 (Sol r1): Sarah stands on the floor boards beside bed B (feet never over the quilt), leans from the hips 20-25 deg (p.lean), her near hand lifts
    // the quilt edge 30 px at 30-60 % of the shot (a corner of the patchwork rides on the hand), her lips reach the boy's hair at 80 %
    people: (u, t, oo, K) => { const lean = -25 * ease(ramp(u, 0.0, 0.75)), kiss = ease(ramp(u, 0.5, 0.8)), lift = Math.sin(PI * clamp(ramp(u, 0.28, 0.66))), hp = [1.1, 0.6 + 0.06 * lift, 3.52];
      return [{ who: "sarah", q: -0.8, pos: [1.34, 0, 3.25], lean, lo: 1, bias: -1.0, tilt: -10 - 16 * kiss, headX: -60 * kiss, headY: 30 * kiss, e: { mouth: "smile", look: [-0.7, 0.6], lid: kiss > 0.4 ? 1 : 0.4 }, armsW: [hp, null], armsPose: ["grip"], arms: ["down", "down"],
        held: lift > 0.02 ? flapQ(K, [1.34, 0, 3.25], hp, lean) : "" }]; } } },
  S03a: { set: "kids", from: C_([-0.3, 1.3, 0.5], [-0.15, 0.2, 3.5], 1250), to: C_([0.0, 1.3, 0.62], [-0.15, 0.2, 3.5], 1280), o: { sink: (u) => 28 * ease(ramp(u, 0.05, 0.6)), roll: (u) => ease(ramp(u, 0.25, 0.85)) } },
});
// ---- the parents' room (upstairs): the brass bed (left), THE DRESSER WITH ITS TALL MIRROR on the back wall (S05), the
// kerosene lamp on it (S04b), the washstand + pitcher, the wardrobe, his shoes by the bed. o.kansas = the Kansas farmhouse
// room of S24 (green paper, a wooden bed made up flat, a vanity with a dress over its glass, the lamp turned low)
export const PR = { x0: -2.2, x1: 2.2, z0: 0, z1: 4.0, Y: 2.5, bed: [-2.0, -0.62, 1.95, 3.95], dresser: [0.3, 1.4, 3.5], mirror: [0.52, 1.18, 0.98, 1.92], lamp: [0.46, 0.82, 3.72], win: [1.4, 2.3, 0.85, 1.95] };
const W2k = (K, mx0, mx1, my1, MZ) => (proj(K, [mx1, my1, MZ])[0] - proj(K, [mx0, my1, MZ])[0]) / 600;   // px per fling-dress unit of the old scale (only the glove's size uses it)
const DRK_V = 2.2;   // FIX 9: the dress over the Villisca mirror is drawn 2.2x wide (px -> m), so its folds cover the whole glass, window reflection included
function parents3(K, t, o = {}) {
  enter(); const Rm = PR, ks = !!o.kansas, mode = o.mode || "moon", lampK = o.lampK ?? 0.12, fk = lampSlow(t, 4), [w0, w1, wy0, wy1] = Rm.win, [mx0, mx1, my0, my1] = Rm.mirror, MZ = Rm.dresser[2] + 0.06;
  const LP = ks ? [-0.38, 0.5, 3.64] : Rm.lamp, winP = [Rm.x1 - 0.1, 1.5, Rm.z1 - (w0 + w1) / 2], Ls = [Lt(mode, winP, { R: 3.0, k: 1.0, hot: SC.moon, gr: 480 }), Lt(mode, vadd(LP, [0, 0.3, -0.1]), { R: 1.4, k: 1.3 * lampK * fk, hot: lampK > 0.3 ? "#ffcf7a" : "#9ab8ff", gr: 320 })];
  const paper = paperOf(mode, ks ? "kansas" : "parents"), wain = { h: 0.85, col: ks ? "#3a5260" : "#3e4a78", cover: "panel", rail: "#2e3a5a" };
  let s = `<rect width="1080" height="1920" fill="${SC.night}"/>`;
  s += shell(K, Ls, Rm, [{ ...paper, wain }, { ...paper, wain }, { ...paper, wain }, { ...paper, wain, holes: [[w0, w1, wy0, wy1]] }], { floor: "boards", ceil: "#323e66", floorCol: "#5a4440" });
  const Fr = FrW(wallsOf(Rm)[3]); s += winView(K, Ls, Fr, w0, w1, wy0, wy1, (K2) => moonSky(K2, t), { sky: "#2a4a72" }) + laceWin(K, Ls, Fr, Rm.win, t, ks ? "#e8e4d0" : "#f2eee4", 0.75, o.laceK || 1);
  s += moonStripes(K, [Rm.x1, wy0, Rm.z1 - w1], [Rm.x1, wy1, Rm.z1 - w0], [-0.95, -0.6, 0.1], 6, 0.16, 93100, 0.3);
  s += ragRug(K, Ls, [0.4, 0, 2.4], 0.55, 0.7, (ks ? ["#6a7a5a", "#c8a060", "#5a6a8a", "#d8c8a8"] : ["#8a5a7a", "#d8c090", "#5a7aa8", "#a86a5a"]).map((c) => mix(c, "#34467a", 0.3)));
  const S = bin(K), [bx0, bx1, bz0, bz1] = Rm.bed;
  bedAt(K, Ls, S, { x0: bx0, x1: bx1, z0: bz0, z1: bz1, frame: ks ? "wood" : "brass", hb: ks ? 1.15 : 1.35, fb: ks ? 0.7 : 1.0, sleepers: o.sleepers ?? (ks ? [{ who: "tm5", x: -1.55, roll: 0.8, w: 0.12, h: 0.13, dx: 0.03 }, { who: "tw4", x: -1.05, roll: 0.8, w: 0.11, h: 0.12, dx: 0.03 }] : [{ who: "sarah", x: -1.62, tilt: 14 }, { who: "josiah", x: -1.0, tilt: -10, h: 0.13 }]), qc: NIGHTQ(ks ? ["#e4ecf6", "#3a5a98"] : ["#8a3a4a", "#e8d0a0", "#3a5a8a", "#f0e4cc", "#5a7a4a"], 0.3), seed: 93200, wood: "#5a3a24", sheet: o.sheet }, t);
  // the dresser (walnut, three drawers, brass pulls), its tall mirror on two posts, the lamp, a hairbrush + a photo
  const [dx0, dx1, dz] = Rm.dresser; S.add([(dx0 + dx1) / 2, 0.4, dz + 0.24], bx(K, Ls, [dx0, 0, dz], [dx1, 0.8, Rm.z1 - 0.02], ks ? "#8a6a48" : "#5a3422", 93210, { grain: true, w: 2.4 }) + bx(K, Ls, [dx0 - 0.03, 0.8, dz - 0.03], [dx1 + 0.03, 0.84, Rm.z1 - 0.01], ks ? "#9a7a58" : "#6a4028", 93211) + segs3(K, [0.25, 0.5].map((y) => [[dx0 + 0.04, y, dz - 0.003], [dx1 - 0.04, y, dz - 0.003]]), "#2a1810", 0.01, 0.9), 0.3);
  for (const [x, y] of [[0.6, 0.66], [1.1, 0.66], [0.6, 0.38], [1.1, 0.38], [0.6, 0.14], [1.1, 0.14]]) { const q = proj(K, [x, y, dz - 0.01]); if (q) S.add([x, y, dz - 0.02], `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(clamp(0.018 * K.f3 / toCam(K, [x, y, dz])[2], 1.5, 22))}" fill="${SC.brass}" stroke="${PAL.ink}" stroke-width="1.6"/>`, -0.1); }
  if (!ks) S.add([(mx0 + mx1) / 2, 1.4, MZ + 0.05], bx(K, Ls, [mx0 - 0.06, 0.84, MZ], [mx0 - 0.02, my1 + 0.1, MZ + 0.04], ks ? "#8a6a48" : "#5a3422", 93212) + bx(K, Ls, [mx1 + 0.02, 0.84, MZ], [mx1 + 0.06, my1 + 0.1, MZ + 0.04], ks ? "#8a6a48" : "#5a3422", 93213) + bx(K, Ls, [mx0 - 0.03, my0 - 0.03, MZ + 0.005], [mx1 + 0.03, my1 + 0.06, MZ + 0.035], ks ? "#9a7a58" : "#6a4028", 93214, { w: 2.4 }), 0.25);
  // THE GLASS: what it reflects (the dark room behind us, the window's blue, and for a few frames HIM: a hat-brim + shoulder sliver)
  if (!ks) { const G = [[mx0, my0, MZ - 0.002], [mx1, my0, MZ - 0.002], [mx1, my1, MZ - 0.002], [mx0, my1, MZ - 0.002]], gq = P3(K, G);
    if (gq) { const id = uid("mr"); let r = `<path d="${pth(gq)}Z" fill="#3a4c78"/>`;
      const P = (u, v) => proj(K, [lerp(mx0, mx1, u), lerp(my0, my1, v), MZ - 0.003]), W1 = [P(0.62, 0.3), P(0.92, 0.3), P(0.92, 0.75), P(0.62, 0.75)];
      if (W1.every(Boolean)) r += `<path d="${pth(W1)}Z" fill="#9ab8e8"/><path d="M${n((W1[0][0] + W1[1][0]) / 2)},${n(W1[0][1])}V${n(W1[2][1])}M${n(W1[0][0])},${n((W1[0][1] + W1[2][1]) / 2)}H${n(W1[1][0])}" stroke="#2a3a5a" stroke-width="5"/>`;
      const B = [P(0, 0), P(1, 1)];
      if (o.shape > 0.01 && B[0] && B[1]) { const w = B[1][0] - B[0][0], h = B[0][1] - B[1][1], x0 = B[0][0], y0 = B[1][1], k = o.shape; r += `<g opacity="${ns(k)}" transform="translate(${n(-w * 0.3)},0)">` + shape(pp(x0 - 10, y0 + h * 1.05, x0 - 10, y0 + h * 0.32, x0 + w * 0.12, y0 + h * 0.2, x0 + w * 0.3, y0 + h * 0.25, x0 + w * 0.42, y0 + h * 0.4, x0 + w * 0.46, y0 + h * 1.05), "#0e1018", { seed: 93220, w: 3 }) + shape(pp(x0 - 10, y0 + h * 0.13, x0 + w * 0.06, y0 + h * 0.05, x0 + w * 0.2, y0 + h * 0.035, x0 + w * 0.3, y0 + h * 0.07, x0 + w * 0.3, y0 + h * 0.12, x0 - 10, y0 + h * 0.15), "#12141c", { seed: 93222, w: 2.4 }) + shape(pp(x0 - 10, y0 + h * 0.19, x0 + w * 0.12, y0 + h * 0.12, x0 + w * 0.36, y0 + h * 0.115, x0 + w * 0.52, y0 + h * 0.2, x0 + w * 0.42, y0 + h * 0.215, x0 + w * 0.2, y0 + h * 0.19, x0 - 10, y0 + h * 0.25), "#12141c", { seed: 93221, w: 2.6 }) + ink(pp(x0 + w * 0.12, y0 + h * 0.2, x0 + w * 0.3, y0 + h * 0.25, x0 + w * 0.42, y0 + h * 0.4), { w: 4, col: "#6a8ac0", op: 0.9 }) + ink(pp(x0, y0 + h * 0.13, x0 + w * 0.4, y0 + h * 0.105), { w: 3, col: "#6a8ac0", op: 0.8 }) + "</g>"; }
      S.add([(mx0 + mx1) / 2, 1.4, MZ], `<clipPath id="${id}"><path d="${pth(gq)}Z"/></clipPath><g clip-path="url(#${id})">${r}</g>`, 0.2); } }
  if (ks) {   // FIX 23: a plain oval mirror on the dresser under a grey wool blanket; a bedside table with the low lamp lit beside the bed
    decalAt(S, K, Ls, [(mx0 + mx1) / 2, 1.83, MZ - 0.01], [1, 0, 0], [0, -1, 0], 0.00098, () => poly(pp(-190, 940, -150, 940, -120, 1000, -230, 1000), "#6a4c30", { seed: 93276, w: 2.6 }) + poly(pp(150, 940, 190, 940, 230, 1000, 120, 1000), "#6a4c30", { seed: 93277, w: 2.6 }) + shape(ell(0, 490, 336, 486, 28), "#8a6a48", { seed: 93270, w: 3.4 }) + shape(ell(0, 490, 296, 446, 28), "#3a4c78", { seed: 93271, w: 2.4 }) + poly(pp(90, 380, 220, 360, 230, 520, 100, 540), "#9ab8e8", { seed: 93272, w: 0 }) + ink(pp(-170, 760, -80, 840), { w: 6, col: "#b9cdf0", op: 0.7 }), -0.1, { lo: 0.85 });
    S.add([-0.38, 0.25, 3.64], bx(K, Ls, [-0.57, 0, 3.42], [-0.19, 0.48, 3.88], "#8a6a48", 93273, { grain: true, w: 2.4 }) + bx(K, Ls, [-0.6, 0.48, 3.39], [-0.16, 0.51, 3.91], "#9a7a58", 93274, { w: 2.4 }), 0.3); }
  // the dress over the glass (landed): hanging from the frame's top, its skirt over the lower frame (o.dressK 0..1 = landed)
  if (o.dressOn && ks) { const sw = o.dressSw || 0, c = "#8e9096", d = mix(c, "#000000", 0.35); decalAt(S, K, Ls, [(mx0 + mx1) / 2 - 0.01, 1.94, MZ - 0.03], [1, 0, 0], [0, -1, 0], 0.00098, () => g(poly(pp(-372, -6, 372, -6, 398, 300, 392, 560, 372, 700 + sw * 0.2, 300, 770, 220, 820 + sw * 0.4, 130, 770, 60, 700, -30, 760, -110, 830 - sw * 0.4, -200, 790, -300, 760 - sw * 0.2, -388, 704, -400, 560, -402, 300), c, { seed: 93275, w: 3.4 }) + [[-240, 30, -250, 360, -270, 700], [-60, 30, -40, 380, -50, 740], [130, 30, 160, 360, 140, 770], [290, 30, 310, 360, 330, 740]].map(([a, b, c2, d2, e2, f2]) => ink(pp(a, b, c2, d2, e2, f2), { w: 6, col: d, op: 0.5 })).join("") + [-150, 60, 240].map((x) => ink(pp(x, 90, x + 22, 400, x + 10, 690), { w: 22, col: "#b8bac0", op: 0.18 })).join("") + [600, 640].map((y) => ink(pp(-396, y, 396, y + 2), { w: 12, col: "#3a3c46", op: 0.9 })).join("") + ink(pp(-340, 26, 340, 26), { w: 7, col: "#b8bac0", op: 0.5 }), { x: 0 }), -0.2, { lo: 0.85 }); }
  if (o.dressOn && !ks) { const sw = o.dressSw || 0, DRK = ks ? 1.5 : DRK_V; decalAt(S, K, Ls, [(mx0 + mx1) / 2 - 0.02, my1 + 0.09, MZ - 0.03], [DRK, 0, 0], [0, -1, 0], 0.00098, () => `<g opacity="${ns(o.dressA ?? 1)}">${dress({ col: ks ? "#6a4a5a" : "#5a3a60", dr: 1, sw })}</g>`, -0.2, { lo: 0.85 }); }   // draft-2: o.dressA / o.flingA cross-fade the flung dress into the landed one (0.3 s)
  // the lamp on the dresser (S04b leaves its wick at a blue bead)
  const bead = !ks && lampK < 0.2; cardAt(S, K, Ls, [LP[0], ks ? 0.51 : 0.84, LP[2]], 0.0007, () => keroLamp({ t, low: ks ? (o.flameK ?? lampK) : lampK, bare: bead, bead }), -0.15, { lit: 1 });
  if (ks) S.add([LP[0], 1.1, Rm.z1 - 0.01], pool3(K, [LP[0] + 0.05, 0.95, Rm.z1 - 0.012], [1, 0, 0], [0, 1, 0], 0.95, "#ffcf7a", clamp(0.42 * (lampK / 0.5) * (0.85 + 0.15 * Math.sin(t * 2.3) + 0.1 * (fk - 1)), 0, 1), "screen"), 2.5);
  S.add(LP, halo3(K, vadd(LP, [0, 0.22, 0]), bead ? 0.42 : ks ? 0.55 : 0.12 + 0.3 * lampK, lampK > 0.3 ? "#ffcf7a" : "#6fa8ff", bead ? 1.1 : ks ? 1.1 : 0.4 + lampK, 93230), -0.4);
  if (bead) { cardAt(S, K, Ls, [Rm.lamp[0] + 0.17, 0.845, Rm.lamp[2] - 0.08], 0.0007, () => g(`<path d="M-30,-262 Q-46,-330 -24,-380 L24,-380 Q46,-330 30,-262Z" fill="#dfeaff" opacity="0.5" stroke="${PAL.ink}" stroke-width="2.4"/>` + ink(pp(-20, -340, -14, -290), { w: 3, col: "#ffffff", op: 0.8 }), { y: 30, r: 84, px: 0, py: -262 }), -0.16, { lit: 1 });
    for (const [x, y] of [[0.6, 0.66], [1.1, 0.66], [0.6, 0.38]]) { const q = proj(K, [x, y, Rm.dresser[2] - 0.02]); if (q) S.add([x, y, Rm.dresser[2] - 0.03], `<circle cx="${n(q[0] - 3)}" cy="${n(q[1] - 3)}" r="3.5" fill="#cfe4ff" opacity="0.9"/>`, -0.5); } }
  { const [dx0, dx1, dz] = Rm.dresser; S.add([(dx0 + dx1) / 2, 0.8, dz - 0.04], fq(K, Ls, [[dx0 + 0.25, 0.842, dz - 0.03], [dx1 - 0.25, 0.842, dz - 0.03], [dx1 - 0.25, 0.815, dz - 0.035], [dx0 + 0.25, 0.815, dz - 0.035]], [0, 0, -1], "#8e96b4", 93260, { w: 1.2 }) + dashRow3(K, [[dx0 + 0.26, 0.812, dz - 0.04], [dx1 - 0.26, 0.812, dz - 0.04]], 93261), -0.35);
    for (const [x, y] of [[0.85, 0.66], [0.85, 0.38], [0.85, 0.14]]) { const q = proj(K, [x, y, dz - 0.01]); if (q) S.add([x, y, dz - 0.02], `<path d="M${n(q[0])},${n(q[1] - 5)}v10" stroke="#120c0a" stroke-width="4" stroke-linecap="round"/>`, -0.5); }
    cardAt(S, K, Ls, [1.08, 0.845, dz + 0.12], 0.0007, () => shape(ell(0, -18, 150, 22, 14), "#6a4a3a", { seed: 93262, w: 2.4 }) + ink(pp(-150, -30, 150, -30), { w: 6, col: "#2a1a14" }) + tube(pp(150, -18, 280, -14), [26, 20], "#6a4a3a", { seed: 93263, w: 2.2 }), -0.16, { lo: 0.85 });
    cardAt(S, K, Ls, [0.72, 0.845, dz + 0.1], 0.0007, () => shape(ell(0, -10, 70, 18, 12), "#c8d4e4", { seed: 93264, w: 2.2 }) + [-30, -5, 22].map((x, i) => `<circle cx="${x}" cy="-22" r="7" fill="${["#e8d070", "#d8d8e8", "#c84a4a"][i]}" stroke="${PAL.ink}" stroke-width="1.6"/>`).join(""), -0.16, { lo: 0.85 }); }
  S.add([Rm.mirror[1] + 0.4, 1.2, Rm.z1 - 0.01], scrP(P3(K, [[Rm.mirror[1] + 0.2, 0.86, Rm.z1 - 0.008], [Rm.mirror[1] + 0.52, 0.9, Rm.z1 - 0.008], [Rm.mirror[1] + 0.62, 1.62, Rm.z1 - 0.008], [Rm.mirror[1] + 0.3, 1.58, Rm.z1 - 0.008]]), "#b9cdf0", ks ? 0 : 0.5), 3.5);
  cardAt(S, K, Ls, [1.22, 0.84, 3.78], 0.0008, () => photoFrame({ kind: ks ? 1 : 0 }), -0.1, { lo: 0.7 });
  // the washstand by the window, the wardrobe front-right, his shoes by the bed, her shawl over the bed rail
  cardAt(S, K, Ls, [Rm.x1 - 0.32, 0, 1.0], 0.0011, () => washstand(), 0, { lo: 0.65 }); S.add([Rm.x1 - 0.32, 0, 1.0], floorShadow(K, [Rm.x1 - 0.32, 0, 1.0], 0.3, 0.2, 0.3), 0.4);
  if (!ks) { for (const dx of [0, 0.13]) cardAt(S, K, Ls, [-0.45 + dx, 0, 2.3 + dx * 0.4], 0.001, () => shape(pp(-44, 0, -50, -60, -20, -80, 30, -74, 52, -30, 46, 0), "#2a1e18", { seed: 93240, w: 2.6 }) + shape(ell(0, -60, 20, 10, 8), "#4a3a2a", { seed: 93241, w: 1.8 }), 0, { lo: 0.65 });
    S.add([-1.3, 0.9, 1.94], fq(K, Ls, [[-1.75, 1.0, 1.93], [-1.0, 1.0, 1.93], [-1.05, 0.62, 1.9], [-1.7, 0.6, 1.9]], [0, 0, -1], "#8a5a6a", 93242, { w: 2 }), -0.3); }
  castIn(K, S, Ls, o.people || []);
  s += S.out() + grade(K, Ls, mode, o.amt ?? 0.33, [[[-1.3, 0.7, 3.7], 0.4]]);
  // v2 (Fable r1 item 7, S05): the window's four-pane moon patch lands across the glass / the dress and the wall (lace as a
  // soft dapple, the muntins as two soft bars), the ceiling falls off into shade; breaks the flat blue blocks
  if (o.pane) { const id = uid("pn"), lc = uid("lc"), bl = uid("pb");
    s += `<defs><filter id="${bl}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter><pattern id="${lc}" width="46" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><circle cx="12" cy="12" r="7" fill="#2a3460" opacity="0.32"/><circle cx="35" cy="33" r="5" fill="#2a3460" opacity="0.26"/><path d="M0,23 Q12,17 23,23 T46,23" stroke="#2a3460" stroke-width="3" fill="none" opacity="0.2"/></pattern>
      <linearGradient id="${id}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6ff" stop-opacity="0.5"/><stop offset="0.6" stop-color="#b9cdf0" stop-opacity="0.32"/><stop offset="1" stop-color="#b9cdf0" stop-opacity="0.12"/></linearGradient>
      <linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141a34" stop-opacity="0.55"/><stop offset="1" stop-color="#141a34" stop-opacity="0"/></linearGradient></defs>`;
    const Q = "M300,470 L1120,330 L1120,1330 L380,1500Z";
    s += `<g filter="url(#${bl})" style="mix-blend-mode:screen"><path d="${Q}" fill="url(#${id})"/></g><g filter="url(#${bl})"><path d="M700,410 L740,1440 L800,1430 L760,400Z M330,960 L1120,840 L1120,900 L345,1030Z" fill="#1e2648" opacity="0.38"/></g><path d="${Q}" fill="url(#${lc})" opacity="0.9" filter="url(#${bl})"/>`;
    s += `<rect width="1080" height="380" fill="url(#${id}c)"/>`; }
  // S05: the gloved hand flings the dress over the glass (screen space, from the right edge)
  if (o.fling != null && o.fling <= 1 && (o.flingA ?? 1) > 0.002) { const f = o.fling, fa = o.flingA ?? 1, O_ = [(mx0 + mx1) / 2 - 0.02, my1 + 0.09, MZ - 0.03], q0 = proj(K, O_), qx = proj(K, vadd(O_, [1, 0, 0])), qy = proj(K, vadd(O_, [0, -1, 0])); if (q0 && qx && qy) {
      // FIX 9: the flung dress ends exactly on the landed dress's place and size (same px -> screen scale), then the swap happens in one frame, opaque (no cross-fade, no jump in width)
      const sx = (qx[0] - q0[0]) * 0.00098 * DRK_V, sy = (qy[1] - q0[1]) * 0.00098, x = lerp(1250, q0[0], ease(f)), y = lerp(q0[1] + 500, q0[1] - 40, Math.sin(f * PI * 0.5)) + (f > 0.8 ? (f - 0.8) * 200 : 0);
      s += `<g opacity="${ns(fa)}" transform="translate(${n(x)},${n(y)}) rotate(${n(lerp(-50, 0, f))}) scale(${ns(sx)},${ns(sy)})">${dress({ col: ks ? "#6a4a5a" : "#5a3a60", dr: ease(ramp(f, 0.35, 1)), sw: (1 - f) * 120 })}</g>`;
      if (f < 0.75) { const hx = x + 170 * sx + 300 * (ramp(f, 0.5, 0.75)), hy = y - 10; s += arm({ edge: "right", at: clamp(hy / 1920 + 0.04, 0.1, 0.9) }, { x: hx + 60, y: hy + 40 }, { sleeve: "#1b1a26", handCol: SC.glove, skin: SC.glove, scale: 0.3 * (W2k(K, mx0, mx1, my1, MZ)) / 0.4, frame: true, inkW: 3.4, pose: f < 0.4 ? "grip" : "open", side: 1, seed: 93260 }); } } }
  return leave(s); }
SETS.parents = parents3;
Object.assign(CAMS, {
  // S05: push on the dresser mirror; the dark shape shows in the glass while the dress is in the air, then the dress lands
  S05: { set: "parents", from: C_([0.98, 1.46, 2.45], [0.92, 1.58, 4.0], 1100), to: C_([0.98, 1.47, 2.7], [0.92, 1.6, 4.0], 1150), o: { lampK: 0.04, pane: true, shape: (u) => (u >= 0.25 && u < 0.29 ? 1 : 0), fling: (u) => ramp(u, 0.26, 0.4), dressOn: (u) => u >= 0.4, dressA: 1, flingA: (u) => (u < 0.4 ? 1 : 0), dressSw: (u, t) => 40 * Math.exp(-(u - 0.4) * 9) * Math.sin(t * 9) * ramp(u, 0.4, 0.43) } },
  S24a: { set: "parents", camAt: (u) => { const e = ease(u); return { C: lerp3([1.4, 1.45, 0.6], [1.15, 1.4, 1.0], e), T: lerp3([-0.4, 0.95, 3.6], [-0.55, 0.85, 3.3], e), f3: lerp(900, 1100, e) }; }, o: { kansas: 1, lampK: (u, t) => 0.5 * (1 - 0.4 * ease(ramp(t, 89.39, 89.75))), flameK: (u, t) => lerp(0.5, 0.08, ease(ramp(t, 89.39, 89.75))), dressOn: true, sheet: 0, laceK: 4, dressSw: (u, t) => 7 * Math.sin(t * 1.3) } },   // FIX 23/24 + round C: one slow eased push (the bed fills ~60 % of the width at the end); two sleepers; at "killed" (89.39 s) the flame shrinks to a bead and the glow dims 40 %
});
// ---- the downstairs bedroom: one small walnut bed, the Stillinger girls (Lena 12, Ina 8) side by side, braids on the pillow;
// the door in the left wall open on the dark hall; a window with a drawn roller blind (morning: pale light round it); a
// chair with their two white Sunday dresses laid over it. Morning (S15b): two small shapes under a sheet, THE AXE leaning
// against the foot of the bed, head on the boards; the wrapped bacon on the floor beside it (S18)
export const DR = { x0: -1.8, x1: 1.8, z0: 0, z1: 3.6, Y: 2.6, bed: [-1.25, -0.05, 1.75, 3.55], door: [2.15, 3.0], win: [1.0, 1.9, 0.9, 2.0], axe: [-0.12, 0, 1.52] };
function down3(K, t, o = {}) {
  enter(); const Rm = DR, mode = o.mode || "moon", day = mode === "morning", [w0, w1, wy0, wy1] = Rm.win, [d0, d1] = Rm.door;
  const winP = [Rm.x1 - 0.1, 1.5, Rm.z1 - (w0 + w1) / 2], Ls = [Lt(mode, winP, { R: day ? 3.6 : 2.8, k: day ? 1.15 : 0.95, hot: day ? "#fff4dc" : SC.moon, gr: 480 })];
  if (o.hallLamp) Ls.push(Lt(mode, [Rm.x0 - 1.0, 1.5, (d0 + d1) / 2], { R: 1.4, k: o.hallLamp, hot: "#ffcf7a", gr: 300 }));
  const paper = paperOf(mode, "down"), wain = day ? { h: 0.85, col: "#d8d0bc", cover: "panel", rail: "#b8ac94" } : { h: 0.85, col: "#3a4c70", cover: "panel", rail: "#2e3a5a" };
  let s = `<rect width="1080" height="1920" fill="${day ? "#c8c4b8" : SC.night}"/>`;
  // the hall beyond the open door (dark; a lamp sliver when o.hallLamp; morning: grey)
  { const hx = Rm.x0 - 1.2, hc = day ? "#8a8a96" : o.hallLamp ? "#5a4a50" : "#1e2a48", Fl = FrW(wallsOf(Rm)[2]);
    s += fq(K, Ls, [[hx, 0, d0 - 0.4 + Rm.z0], [hx, 0, d1 + 0.4], [hx, 2.4, d1 + 0.4], [hx, 2.4, d0 - 0.4]], [1, 0, 0], hc, 93300, { flat: true, line: false, cull: false }) + fq(K, Ls, [[Rm.x0, 0.001, d0], [Rm.x0, 0.001, d1], [hx, 0.001, d1 + 0.3], [hx, 0.001, d0 - 0.3]], [0, 1, 0], mix(hc, "#000000", 0.25), 93301, { flat: true, line: false, cull: false });
    if (!day) s += scrP(P3(K, [[hx + 0.1, 1.9, d0 + 0.1], [hx + 0.1, 1.9, d1 - 0.1], [hx + 0.1, 0.6, d1 - 0.1], [hx + 0.1, 0.6, d0 + 0.1]]), "#4a5a88", 0.25); }
  s += shell(K, Ls, Rm, [{ ...paper, wain }, { ...paper, wain }, { ...paper, wain, holes: [[d0, d1, 0, 2.1]] }, { ...paper, wain, holes: [[w0, w1, wy0, wy1]] }], { floor: "boards", ceil: day ? "#e4dccc" : "#323e66", floorCol: day ? "#a07a54" : "#5e4a44" });
  const Fl = FrW(wallsOf(Rm)[2]), Fr = FrW(wallsOf(Rm)[3]);
  s += casing(K, Ls, Fl, d0, d1, 0, 2.1, { col: day ? "#e8e0d0" : "#56668e" }) + doorLeaf(K, Ls, Fl.P(d1, 0, 0.004), [0, 0, -1], [1, 0, 0], d1 - d0, 2.08, 1.6, day ? "#d8ccb0" : "#4e5e86", 93310);
  // the window: a roller blind drawn down, light leaking round its edges (morning) or the moon through its lace (night)
  s += winView(K, Ls, Fr, w0, w1, wy0, wy1, (K2) => (day ? `<rect x="-200" y="-200" width="1500" height="2400" fill="#f4f0e0"/>` : moonSky(K2, t)), { sky: day ? "#f4f0e0" : "#2a4a72" });
  { const bl = day ? 0.92 : 0.45, P = [Fr.P(w0 + 0.03, wy1, 0.045), Fr.P(w1 - 0.03, wy1, 0.045), Fr.P(w1 - 0.03, wy1 - (wy1 - wy0) * bl, 0.045), Fr.P(w0 + 0.03, wy1 - (wy1 - wy0) * bl, 0.045)]; s += fq(K, Ls, P, Fr.n, day ? "#e8d8a8" : "#a89a78", 93320, { flat: !!day, w: 2 }) + segs3(K, [[P[3], P[2]]], "#6a5a3a", 0.02, 1);
    const pl = proj(K, lerp3(P[3], P[2], 0.5)); if (pl) s += `<circle cx="${n(pl[0])}" cy="${n(pl[1] + 10)}" r="${n(clamp(0.02 * K.f3 / toCam(K, P[3])[2], 2, 16))}" fill="none" stroke="#6a5a3a" stroke-width="3"/>`;
    if (day) s += scrP(P3(K, [Fr.P(w0, wy0, 0.05), Fr.P(w1, wy0, 0.05), [Rm.x1 - 1.6, 0.004, Rm.z1 - w1 + 0.4], [Rm.x1 - 1.4, 0.004, Rm.z1 - w0 + 0.6]]), "#fff6dc", 0.28); else s += laceWin(K, Ls, Fr, Rm.win, t); }
  s += ragRug(K, Ls, [0.55, 0, 2.2], 0.5, 0.62, ["#7a8a5a", "#d8b070", "#a8584a", "#e8dcc0"].map((c) => mix(c, "#34467a", day ? 0.05 : 0.3)));
  const S = bin(K), [bx0, bx1, bz0, bz1] = Rm.bed;
  bedAt(K, Ls, S, { x0: bx0, x1: bx1, z0: bz0, z1: bz1, frame: "wood", wood: "#6a4028", hb: 1.1, fb: 0.78, sleepers: o.sleepers ?? [{ who: "lena", x: -0.92, tilt: 10, w: 0.15 }, { who: "ina", x: -0.4, tilt: -14, w: 0.14, h: 0.09 }], qc: o.patch ? ["#c84a4a", "#f2ece0", "#c84a4a", "#f2ece0", "#e8c070"].map((c) => mix(c, "#34467a", 0.06)) : day ? ["#f0ece4", "#e8e4dc"] : NIGHTQ(["#c84a4a", "#f2ece0", "#c84a4a", "#f2ece0", "#e8c070"], 0.3), pillow: "#f2f0ea", band: day ? "#f6f4ee" : "#e8eef4", seed: 93330, sheet: o.sheet, sheetInset: o.sheetInset, sheetZ0: o.sheetZ0, softSheet: day, stripes: [[bz0 + 0.35, 1], [bz0 + 0.7, 0.9], [bz0 + 1.05, 0.8], [bz0 + 1.4, 0.7]] }, t);
  // the chair with the girls' two white Sunday dresses, their shoes side by side; a dresser with a pitcher, a clock
  S.add([0.95, 0.3, 3.25], chair3(K, Ls, 0.95, 3.25, 93340, 0)); cardAt(S, K, Ls, [0.95, 0.5, 3.2], 0.0009, () => g(dress({ col: "#f6f2ea", dr: 1 }), { sx: 0.5, sy: 0.4, r: 80, y: -200 }) + g(dress({ col: "#f8f4ec", dr: 1 }), { sx: 0.42, sy: 0.34, r: 70, y: -260, x: 40 }), -0.2, { lo: 0.8 });
  for (const [dx, c] of [[0, "#2a1e1a"], [0.12, "#2a1e1a"], [0.3, "#3a2a22"], [0.4, "#3a2a22"]]) cardAt(S, K, Ls, [0.55 + dx, 0, 3.0 + dx * 0.2], 0.0008, () => shape(pp(-44, 0, -50, -40, -20, -60, 30, -54, 52, -20, 46, 0), c, { seed: 93350, w: 2.4 }) + ink(pp(-20, -50, 20, -56), { w: 4, col: "#5a4a3a" }), 0, { lo: 0.6 });
  S.add([1.5, 0.4, 0.6], bx(K, Ls, [1.25, 0, 0.3], [1.78, 0.82, 0.95], "#6a4028", 93360, { grain: true }) + bx(K, Ls, [1.22, 0.82, 0.27], [1.8, 0.86, 0.98], "#7a4a2a", 93361), 0);
  cardAt(S, K, Ls, [1.52, 0.86, 0.62], 0.0009, () => g(washstand(), { y: 450, sx: 0.001 }) + shape(pp(-60, 0, -80, -120, -50, -200, 50, -200, 70, -150, 110, -170, 90, -120, 70, -60, 60, 0), "#eef0f0", { seed: 93362, w: 2.6 }) + ink(pp(-60, -100, 60, -100), { w: 4, col: "#3a6a9a", op: 0.8 }), -0.1, { lo: 0.7 });
  decalAt(S, K, Ls, [0.3, 1.75, Rm.z1 - 0.012], [1, 0, 0], [0, -1, 0], 0.0009, () => wallClock({ t, hm: day ? [7, 40] : [0, 20] }), 0.2, { lo: 0.7 });
  // THE AXE leaning against the bed's foot (head on the boards, blade away from the camera, no blood) + the bacon by it
  if (o.axe) { const [ax, , az] = Rm.axe; cardAt(S, K, Ls, [ax, 0.02, az], 0.00125, () => g(axe({ shine: 0.6 }), { r: 162, y: -60 }), -0.25, { lo: 0.85 }); S.add([ax, 0, az], floorShadow(K, [ax - 0.05, 0, az], 0.16, 0.05, 0.5), 0.2); }
  if (o.bacon) { const bp_ = [Rm.axe[0] + 0.3, 0, Rm.axe[2] + 0.1]; cardAt(S, K, Ls, bp_, 0.0009, () => bacon(), -0.2, { lo: 0.8 }); S.add(bp_, floorShadow(K, bp_, 0.2, 0.06, 0.45), 0.2); }   // FIX 22: the bacon lies to the right of the axe head, with a gap, in both angles (S18 close-up draws the same layout)
  castIn(K, S, Ls, o.people || []);
  s += S.out() + grade(K, Ls, mode, o.amt ?? (day ? 0.08 : 0.46), [[[-0.66, 0.7, 3.3], 0.4]]);
  s += motes(K, t, [1.0, 1.2, 2.2], [0.5, 0.7, 0.8], 18, 93370, day ? "#ffffff" : "#dfeeff");
  if (o.hatFall != null) s += o.hatFall(K);
  return leave(s); }
SETS.down = down3;
Object.assign(CAMS, {
  // S03b: pillow height, 3/4 from the side, the open door to the dark hall behind the girls
  S03b: { set: "down", from: C_([0.55, 0.98, 2.35], [-0.85, 0.72, 3.25], 1150), to: C_([0.4, 0.95, 2.6], [-0.85, 0.72, 3.25], 1250), o: { sleepers: (u, t) => { const sk = 26 * ease(ramp(u, 0.0, 0.7)); return [{ who: "lena", x: -0.92, tilt: 10 + 3 * Math.sin(t * 0.4), lift: 12, lay: 1, dy: sk, w: 0.15, h: 0.13 }, { who: "ina", x: -0.4, tilt: -14, w: 0.14, h: 0.12, lift: 12, lay: 1, dy: sk * 0.9, noLump: -1 }]; } } },   // FIX 10: shorter necks, plaits on the pillow, shoulders sink 26 px, the near pillow no longer crosses the far girl's shoulder
  // S15a: Ross in the doorway in the morning: his face freezes, the hat slips out of his hand
  S15a: { set: "down", from: C_([0.4, 1.45, 1.7], [-1.9, 1.32, 2.58], 1350), to: C_([0.25, 1.45, 1.85], [-1.9, 1.34, 2.58], 1450), o: { mode: "morning", sheet: 1, sleepers: [{ who: "lena", x: -0.92, hidden: true, h: 0.08 }, { who: "ina", x: -0.4, hidden: true, h: 0.07 }],
    people: (u, t) => { const G = geo("ross"), fr = ease(ramp(u, 0.2, 0.45)), drop = ramp(u, 0.45, 0.85), hy = G.shY + 300 + drop * drop * (-G.shY - 300 + 20 - G.shY * 0) , hx = 150 + 40 * drop;
      return [{ who: "ross", q: 0.45, pos: [-2.05, 0, 2.58], lo: 0.85, e: { shock: 0.85 * fr, brow: 0.8 * fr, look: [0.5, 0.4 * fr], mouth: fr > 0.5 ? "o" : "line", blink: u > 0.3 && u < 0.33 ? 1 : 0 }, arms: ["down", { to: [150, G.shY + 300 + 40 * fr], elbow: [140, G.shY + 160], pose: drop > 0 ? "open" : "hold", bar: { d: 12, fill: "#4a4038" } }],
        front: `<g transform="translate(${n(hx)},${n(lerp(G.shY + 300, -60, drop * drop))}) rotate(${n(drop * 160)}) scale(0.7)">${feltHat()}</g>` }]; } } },
  // S15b: the reverse: from the door, the bed in pale light: two small shapes under a sheet, the axe leaning at the foot
  S15b: { set: "down", from: C_([0.45, 1.45, 1.0], [-0.65, 0.5, 2.75], 1000), to: C_([0.42, 1.43, 1.08], [-0.65, 0.5, 2.75], 1040), o: { mode: "morning", sheet: 1, patch: true, sheetInset: 0.13, sheetZ0: 0.42, axe: true, bacon: true, sleepers: [{ who: "lena", x: -0.9, hidden: true, h: 0.19, w: 0.18, len: 1.5 }, { who: "ina", x: -0.38, hidden: true, h: 0.17, w: 0.16, len: 1.25 }] } },
});
// ================================================================ 2D INSERTS (frame px, drawn for their one read)
// a soft vertical gradient background
const vgrad = (cols) => { const id = uid("vg"); return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${cols.map((c, i) => `<stop offset="${n(i / (cols.length - 1))}" stop-color="${c}"/>`).join("")}</linearGradient><rect width="1080" height="1920" fill="url(#${id})"/>`; };
const wallpaperFlat = (col, fl, leaf, seed, y0 = 0, y1 = 1920, sp = 90) => { let s = `<rect y="${y0}" width="1080" height="${y1 - y0}" fill="${col}"/>`; for (let y = y0 + 30, r = 0; y < y1; y += sp, r++) for (let x = (r % 2) * sp / 2 + 20; x < 1100; x += sp) s += `<g transform="translate(${n(x)},${n(y)})">` + [0, 1, 2, 3].map((i) => `<circle cx="${[0, 9, 0, -9][i]}" cy="${[-9, 0, 9, 0][i]}" r="6" fill="${fl}"/>`).join("") + `<path d="M4,8 q10,10 18,6" stroke="${leaf}" stroke-width="4" fill="none"/></g>`; return s; };
// S04b: THE LAMP on the dresser, close. The gloved hand lifts the glass chimney off (u 0-0.45), then turns the wick knob
// down: the flame sinks to a blue bead and the room's warm pool goes with it (u 0.45-1)
function lampClose(t, o = {}) {
  const u = o.u ?? 0, lift = ease(ramp(u, 0.13, 0.34)), turn = ease(ramp(u, 0.5, 0.92)), fl = lampFlick(t, 6), fk = (1 - 0.92 * turn) * fl, warm = 1 - 0.85 * turn;
  let s = wallpaperFlat(mix("#46588a", "#8a6a5a", 0.5 * warm), mix("#5e6aa0", "#b07a6a", 0.5 * warm), "#40587e", 93400, 0, 1380);
  s += `<rect y="1240" width="1080" height="140" fill="${mix("#3a4870", "#7a5a48", warm * 0.6)}"/><path d="M0,1240H1080" stroke="${PAL.ink}" stroke-width="4"/>`;
  s += poly(pp(-40, 1380, 1120, 1380, 1120, 1960, -40, 1960), mix("#3a2418", "#6a4028", warm * 0.7), { seed: 93401, w: 4 }) + grain(0, 1400, 1080, 500, { seed: 93402, dens: 0.6 }) + `<path d="M0,1392H1080" stroke="${mix("#8a6a5a", "#e8b070", warm)}" stroke-width="5" opacity="0.6"/>`;
  s += pool(540, 1080, 620 * (0.25 + 0.75 * warm), 560 * (0.25 + 0.75 * warm), "#ffcf7a", 0.55 * warm) + pool(540, 1180, 120, 100, "#8ab0ff", 0.4 * turn);
  // the mirror's lower frame at the back + a hairbrush, a hatpin dish (story props on the dresser)
  s += poly(pp(120, 1240, 960, 1240, 960, 1210, 120, 1210), "#5a3422", { seed: 93403, w: 3 }) + g(shape(pp(-110, 0, 60, -20, 70, 20, -110, 30), "#7a4a2a", { seed: 93404, w: 2.6 }) + shape(ell(110, 4, 50, 34, 12), "#7a4a2a", { seed: 93405, w: 2.6 }) + dots(70, -20, 80, 50, 14, { seed: 93406, col: "#3a2a1a", r0: 3 }), { x: 880, y: 1470, r: -12 }) + shape(ell(170, 1460, 70, 22, 14), "#e8e4dc", { seed: 93407, w: 2.4 }) + ink(pp(140, 1450, 220, 1420), { w: 4, col: "#c9a64a" });
  // the lamp: a pressed-glass font with kerosene, a brass collar + burner, the wick knob (a small wheel on the right)
  const L = (x, y) => [540 + x, 1500 + y];
  s += shape(ell(540, 1500, 230, 40, 20), mix("#3a2418", "#000000", 0.3), { line: false }) + shape(pp(...L(-170, 0), ...L(-150, -60), ...L(-60, -90), ...L(60, -90), ...L(150, -60), ...L(170, 0)), "#c8d8d4", { seed: 93410, w: 3.6 });
  s += shape(pp(...L(-160, -90), ...L(-200, -240), ...L(-150, -380), ...L(150, -380), ...L(200, -240), ...L(160, -90)), "#cfe0dc", { seed: 93411, w: 3.6 }) + op_(shape(pp(...L(-180, -200), ...L(180, -200), ...L(160, -100), ...L(-160, -100)), "#d8a83a", { line: false }), 0.75);
  s += ink(pp(...L(-150, -340), ...L(-176, -250), ...L(-140, -130)), { w: 7, col: "#ffffff", op: 0.6 }) + [0, 1, 2].map((i) => ink(pp(...L(-120 + i * 120, -360), ...L(-140 + i * 140, -110)), { w: 3, col: "#a8bcb8", op: 0.7 })).join("");
  s += poly(pp(...L(-120, -380), ...L(120, -380), ...L(110, -440), ...L(-110, -440)), SC.brass, { seed: 93412, w: 3 }) + poly(pp(...L(-80, -440), ...L(80, -440), ...L(90, -500), ...L(-90, -500)), mix(SC.brass, "#ffffff", 0.1), { seed: 93413, w: 3 }) + [-60, -30, 0, 30, 60].map((x) => ink(pp(...L(x, -446), ...L(x * 1.08, -494)), { w: 3, col: "#8a6a20", op: 0.8 })).join("");
  // the knob: a toothed wheel on a stem, it turns with the hand
  const kn = L(150, -470), ka = turn * 260, knob = () => ink(pp(kn[0] - 60, kn[1], kn[0], kn[1]), { w: 10, col: SC.brass }) + g(shape(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 2 * PI, r = i % 2 ? 34 : 42; return [Math.cos(a) * r * 0.4, Math.sin(a) * r]; }), SC.brass, { seed: 93415, w: 2.6 }) + ink(pp(0, -36, 0, 36), { w: 4, col: "#8a6a20" }), { x: kn[0] + 8, y: kn[1], r: ka * 0.1 });
  s += knob();
  // the wick + flame: a tall tulip of flame -> a blue bead
  const fh = lerp(170, 18, turn) * fl, fw = lerp(46, 14, turn), fc = mix("#ffd060", "#5a8aff", turn), fx = 540, fy = 1000;
  s += poly(pp(fx - 40, fy, fx + 40, fy, fx + 36, fy - 10, fx - 36, fy - 10), "#2a2220", { seed: 93416, w: 2 }) + pool(fx, fy - fh * 0.5, 160 * fk + 30, 180 * fk + 30, turn > 0.6 ? "#8ab0ff" : "#ffd070", 0.6);
  s += `<path d="M${fx - fw},${fy - 8} Q${fx - fw * 1.2},${n(fy - fh * 0.5)} ${fx},${n(fy - fh)} Q${fx + fw * 1.2},${n(fy - fh * 0.5)} ${fx + fw},${fy - 8}Z" fill="${fc}"/><path d="M${fx - fw * 0.5},${fy - 8} Q${fx - fw * 0.5},${n(fy - fh * 0.4)} ${fx},${n(fy - fh * 0.65)} Q${fx + fw * 0.5},${n(fy - fh * 0.4)} ${fx + fw * 0.5},${fy - 8}Z" fill="${turn > 0.7 ? "#cfe0ff" : "#fff6d8"}"/>`;
  // the glass chimney: on its gallery, then lifted up and away by the gloved hand from the right edge
  const out = ease(ramp(u, 0.31, 0.4)), cx = 540 + 220 * lift + 700 * out, cy = 990 - 520 * lift - 200 * out, cr = -8 * lift - 20 * out;
  const chim = `<path d="M-70,0 Q-96,-110 -64,-230 Q-50,-300 -56,-420 L56,-420 Q50,-300 64,-230 Q96,-110 70,0Z" fill="#f2f8ff" opacity="0.32" stroke="${PAL.ink}" stroke-width="4"/>` + ink(pp(-48, -380, -40, -260, -70, -120), { w: 7, col: "#ffffff", op: 0.75 }) + ink(pp(40, -400, 46, -300), { w: 4, col: "#ffffff", op: 0.5 }) + shape(ell(0, -420, 56, 12, 14), "#e8f0f8", { seed: 93417, w: 2.4 });
  s += g(chim, { x: cx, y: cy, r: cr });
  if (u < 0.41) { const wa = cr * PI / 180, hx = cx + 170 * Math.sin(wa) + 70, hy = cy - 170 * Math.cos(wa), rk = ease(ramp(u, 0, 0.17)); s += arm({ edge: "right", at: clamp((hy + 60) / 1920, 0.05, 0.9) }, { x: hx + 60 + (1 - rk) * 420, y: hy }, { sleeve: "#1b1a26", handCol: SC.glove, skin: SC.glove, scale: 1.6, frame: true, inkW: 4, pose: "hold", side: 1, bar: { d: 110, fill: "#e8f0f8", bare: true }, seed: 93418 }); }
  if (u > 0.4) { const rk = 1 - Math.pow(1 - ramp(u, 0.4, 0.528), 3), pull = ease(ramp(u, 0.86, 0.99)), hx = kn[0] + 150 + (1 - rk) * 500 + 190 * pull, hy = kn[1] + 150 + 90 * pull;   // FIX 17: a smaller glove pinches the side knob (the knob is redrawn over the fist, so it stays visible), and pulls back to the right at the end so the flame settles to a bead in the clear
    s += arm({ edge: "right", at: 0.86 }, { x: hx, y: hy }, { sleeve: "#1b1a26", handCol: SC.glove, skin: SC.glove, scale: 1.0, frame: true, inkW: 4, pose: u > 0.5 ? "grip" : "open", side: 1, seed: 93419 }); if (u > 0.5) s += knob(); }
  s += `<rect width="1080" height="1920" fill="#2a3c70" opacity="${ns(0.38 * turn)}" style="mix-blend-mode:multiply"/>`;
  return s; }
CLOSE.lamp = lampClose;
// S06 (v2): at pillow height, 3/4 from the side (35 deg), 1.1 m from the pillow. The child's form is under the quilt from
// the first frame: a ridge from the pillow to a feet bump against the wall, the quilt squares bending over it; on the pillow
// a soft dome of cloth (never a face, never hair). The sheet comes up from the feet: its hem (a turned band, underside
// #d9d2c4) slides along the body, then the last stretch over the dome to the head rail, and the cloth sinks onto it.
function sheetClose(t, o = {}) {
  const u = o.u ?? 0, br = Math.sin(t * 1.9);
  const hx = u < 0.45 ? lerp(1010, 470, ease(u / 0.45)) : lerp(470, 110, ease(ramp(u, 0.45, 0.85))), sink = 12 * ease(ramp(u, 0.85, 0.97));
  const LIT = "#aebbe0", SHD = "#6f7fb4", HEM = "#d9d2c4", RIM = "#cfe6ff", G = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
  let s = wallpaperFlat("#44548a", "#56669c", "#3e5480", 93500, 0, 1200) + `<path d="M0,520 L1080,300 L1080,470 L0,700Z" fill="#cfe6ff" opacity="0.16" style="mix-blend-mode:screen"/>`;
  // the iron head rail at the left: two posts, a bowed top rail, spindles
  s += [60, 235].map((x, i) => poly(pp(x - 20 + 6 * i, 1400, x + 20 - 6 * i, 1400, x + 20 - 6 * i, 440 + 50 * i, x - 20 + 6 * i, 440 + 50 * i), "#d8d4cc", { seed: 93501 + i, w: 3 }) + shape(ell(x, 430 + 50 * i, 32 - 8 * i, 32 - 8 * i, 12), SC.brass, { seed: 93503 + i, w: 2.6 })).join("");
  s += ink(pp(60, 530, 150, 552, 235, 585), { w: 15, col: PAL.ink }) + ink(pp(60, 530, 150, 552, 235, 585), { w: 9, col: "#d8d4cc" }) + [100, 140, 180, 210].map((x) => ink(pp(x, 1250, x, 540 + (x - 60) * 0.3), { w: 10, col: PAL.ink }) + ink(pp(x, 1250, x, 540 + (x - 60) * 0.3), { w: 6, col: "#d8d4cc" })).join("");
  // the body ridge R(x): shoulders, chest, hips, knees, the feet bump (150-190 px over the mattress line)
  const base = (x) => lerp(1170, 1130, clamp((x - 300) / 800)), amp = (x) => x < 430 ? 0 : 172 * G(x, 540, 85) + 150 * G(x, 680, 110) + 100 * G(x, 830, 90) + 118 * G(x, 975, 38) + 70 * G(x, 905, 70) + 20 * clamp((x - 430) / 60);
  const R = (x) => base(x) - amp(x) * (1 + 0.012 * br);
  const ax = (a) => lerp(-40, 1110, a), E = (a) => lerp(1600, 1520, a);
  const M = (a, b, lift = 0) => { const x = ax(a), r = R(x) - lift; if (b <= 1) return [x - 70 * b, r + (E(a) - r) * (1 - (1 - b) ** 2)]; return [x - 70 - 30 * (b - 1), lerp(E(a), 1990, b - 1)]; };
  const qc = ["#e8c070", "#f2e6cc", "#5a7aaa", "#7a9a5a", "#b84a4a"].map((c) => mix(c, "#34467a", 0.36));
  const quilt = (a0, a1) => { let q = ""; const NI = Math.round((a1 - a0) * 26), NJ = 8; for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) { const A0 = a0 + (a1 - a0) * i / NI, A1 = a0 + (a1 - a0) * (i + 1) / NI, B0 = 2 * j / NJ, B1 = 2 * (j + 1) / NJ, P = []; for (let k = 0; k <= 3; k++) P.push(M(lerp(A0, A1, k / 3), B0)); for (let k = 0; k <= 3; k++) P.push(M(A1, lerp(B0, B1, k / 3))); for (let k = 3; k >= 0; k--) P.push(M(lerp(A0, A1, k / 3), B1)); for (let k = 3; k >= 0; k--) P.push(M(A0, lerp(B0, B1, k / 3))); const ci = (Math.round(A0 * 26) + j * 2 + 40) % 5; q += `<path d="${pth(P)}Z" fill="${qc[ci]}" stroke="${PAL.ink}" stroke-width="2" stroke-opacity="0.55"/>`; } return q; };
  // the mattress + quilt under the pillow, the pillow, the dome, the rabbit, then the quilt over the body
  s += quilt(0, 0.36) + `<path d="${pth([M(0, 1), M(1, 1)])}" stroke="${PAL.ink}" stroke-width="3" fill="none" opacity="0.5"/>`;
  const pil = (x) => 1060 - 70 * Math.sin(clamp((x - 20) / 640) * PI) ** 0.5, dome = (x) => 120 * Math.max(0, 1 - ((x - 330) / 106) ** 2) ** 0.7;
  const PL = []; for (let x = 20; x <= 660; x += 20) PL.push([x, pil(x)]); s += shape([[20, 1210], ...PL, [660, 1200]], "#c4cce2", { seed: 93510, w: 3.4 }) + op_(shape(ell(330, 1120, 230, 46, 16), "#8a96bc", { line: false }), 0.5);
  const DM = []; for (let x = 222; x <= 438; x += 12) DM.push([x, pil(x) + 30 - dome(x)]); s += shape([...DM, [438, 1110], [222, 1110]], "#9a4a52", { seed: 93512, w: 3.2 }) + ink(DM.slice(2, 12).map(([x, y]) => [x + 6, y + 8]), { w: 5, col: "#e8c070", op: 0.6 });
  const tip = 10 * ease(ramp(560 - hx, 0, 130)); s += g(rabbit(), { x: 600, y: 1040, r: 4 + tip, sx: 0.8, sy: 0.8 });
  const TOP = []; for (let a = 0.38; a <= 1.0001; a += 0.01) TOP.push(M(a, 0));
  s += shape([M(0.36, 2), M(0.36, 0.6), ...TOP, M(1, 2)], qc[4], { seed: 93511, w: 3.6 }) + quilt(0.36, 1);
  s += `<path d="${pth([...TOP, ...TOP.slice().reverse().map(([x, y], i) => [x - 50, y + 95])])}Z" fill="${RIM}" opacity="0.13" style="mix-blend-mode:screen"/>`;
  { const P = []; for (let a = 0.36; a <= 1.0001; a += 0.02) P.push(M(a, 0.95)); for (let a = 1; a >= 0.36; a -= 0.02) P.push(M(a, 2)); s += `<path d="${pth(P)}Z" fill="#141a38" opacity="0.3"/>`; }
  // THE SHEET: right of the hem (a = ah), its surface 6 px over the quilt; over the pillow its top is the pillow + dome line
  const ah = (hx + 40) / 1150, cid = uid("sh"), HC = []; for (let b = 0; b <= 2.0001; b += 0.1) { const [x, y] = M(ah, b, 6); HC.push([x + 10 * Math.sin(b * 5), y]); }
  s += `<clipPath id="${cid}"><path d="${pth([[HC[0][0], -200], ...HC, [1300, 2100], [1300, -200]])}Z"/></clipPath>`;
  const STOP = []; for (let x = 20; x <= 1110; x += 10) { const a = (x + 40) / 1150, yp = x < 660 ? Math.min(pil(x) + 30 - dome(x), 1160) + sink * G(x, 330, 110) - 8 : 9999, yb = x > 430 ? M(a, 0, 6)[1] : 9999; STOP.push([x, Math.min(yp, yb)]); }
  const gid = uid("sg"), SO = [[-60, 1990], [-60, 1250], ...STOP, [1130, 1990]];
  let sh = `<linearGradient id="${gid}" x1="0" y1="900" x2="0" y2="1990" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${LIT}"/><stop offset="0.45" stop-color="${mix(LIT, SHD, 0.35)}"/><stop offset="1" stop-color="${SHD}"/></linearGradient>` + shape(SO, LIT, { seed: 93530, w: 3.6 }) + `<path d="${pth(SO)}Z" fill="url(#${gid})"/>`;
  { const P = []; for (let a = 0.36; a <= 1.0001; a += 0.02) P.push(M(a, 0.85, 6)); for (let a = 1; a >= 0.36; a -= 0.02) P.push(M(a, 2)); sh += `<path d="${pth([[-60, 1990], [-60, 1420], [300, 1400], ...P])}Z" fill="${SHD}" opacity="0.5"/>`; }
  sh += [[0.55, 0.25, 36], [0.68, 0.45, 30], [0.8, 0.3, 26], [0.45, 0.6, 22]].map(([a, b, w], i) => { const [x, y] = M(a, b, 6), [x2, y2] = M(a + 0.16, b + 0.5, 6); return `<path d="M${n(x - w)},${n(y)} Q${n((x + x2) / 2 - 30)},${n((y + y2) / 2)} ${n(x2)},${n(y2)} Q${n((x + x2) / 2 + 30)},${n((y + y2) / 2)} ${n(x + w)},${n(y)}Z" fill="${SHD}" opacity="0.5" style="filter:blur(5px)"/><path d="M${n(x + w)},${n(y)} Q${n((x + x2) / 2 + 30)},${n((y + y2) / 2)} ${n(x2)},${n(y2)}" stroke="#e8f0ff" stroke-width="3" fill="none" opacity="0.35"/>`; }).join("");
  sh += `<path d="${pth(STOP.map(([x, y]) => [x + 2, y + 3]))}" stroke="${RIM}" stroke-width="4" fill="none"/>`;
  { const P = STOP.filter(([x]) => x > 200 && x < 1000); sh += `<path d="${pth([...P.map(([x, y]) => [x, y + 10]), ...P.slice().reverse().map(([x, y]) => [x - 40, y + 130])])}Z" fill="#e8f0ff" opacity="0.22"/>`; }
  s += `<g clip-path="url(#${cid})">${sh}</g>`;
  // the hem: the turned band, 60 px, its underside, following the body's shape
  const HB = []; for (let b = 0; b <= 2.0001; b += 0.1) { const [x, y] = M(ah + 52 / 1150, b, 8); HB.push([x + 10 * Math.sin(b * 5 + 0.6), y]); }
  const H0 = hx < 470 ? [[hx, Math.min(pil(hx) + 30 - dome(hx), 1160) - 8 + sink * G(hx, 330, 110)], [hx + 60, Math.min(pil(hx + 60) + 30 - dome(hx + 60), 1160) - 10]] : [];
  s += `<path d="${pth([...(H0.length ? [H0[0]] : []), ...HC, ...HB.slice().reverse(), ...(H0.length ? [H0[1]] : [])])}Z" fill="${HEM}" stroke="${PAL.ink}" stroke-width="3"/>` + fine(HC.map(([x, y], i) => [(x + HB[i][0]) / 2, (y + HB[i][1]) / 2]), { w: 2, col: "#a89e8a", op: 0.7 });
  return s + `<rect width="1080" height="1920" fill="#3a5288" opacity="0.42" style="mix-blend-mode:multiply"/>`; }
CLOSE.sheet = sheetClose;
// S18: low on the boards at the bed's foot: the axe head on the floor (clean, a pale honed edge), the slab of bacon in its
// cloth beside it, a fly walking on the cloth, then lifting; the morning light from the blind in a stripe
function baconClose(t, o = {}) {
  const u = o.u ?? 0; let s = vgrad(["#e4dccc", "#d8ccb8", "#c8b8a0"]);
  s += wallpaperFlat("#e4e0cc", "#8a9a5a", "#b88a5a", 93600, 0, 820, 110) + `<rect y="700" width="1080" height="160" fill="#d8d0bc"/><path d="M0,700H1080M0,860H1080" stroke="${PAL.ink}" stroke-width="4"/>`;
  // the boards in perspective (vanishing to the wall), the light stripe, the bed's foot post + rail on the left
  s += poly(pp(-60, 860, 1140, 860, 1140, 1980, -60, 1980), "#a07a54", { seed: 93601, w: 3 });
  for (let i = -6; i <= 6; i++) s += ink(pp(540 + i * 90, 860, 540 + i * 360, 1980), { w: 4, col: "#6a4a30", op: 0.8 });
  s += `<path d="M300,860 L620,860 L1080,1700 L1080,1980 L700,1980Z" fill="#fff6dc" opacity="0.3" style="mix-blend-mode:screen"/>`;
  s += poly(pp(40, 180, 120, 180, 120, 1360, 40, 1360), "#6a4028", { seed: 93602, w: 3.4 }) + grain(50, 200, 60, 1100, { seed: 93603, ang: PI / 2 }) + poly(pp(120, 700, 1140, 640, 1140, 720, 120, 790), "#7a4a2a", { seed: 93604, w: 3 }) + shape(ell(80, 1376, 70, 18, 10), "#3a2418", { line: false });
  { const H = []; for (let x = 130; x <= 1140; x += 30) H.push([x, lerp(790, 720, (x - 120) / 1020) + 120 + 14 * Math.sin(x / 70) + 7 * Math.sin(x / 55 - t * 1.7) * ((x - 120) / 1020)]); s += `<path d="M120,${n(700 - 6)} L1140,634 ${pth(H.slice().reverse()).replace("M", "L")}Z" fill="#f2efe6" stroke="${PAL.ink}" stroke-width="3.4"/>` + [260, 480, 700, 920].map((x) => fine(pp(x, lerp(700, 640, (x - 120) / 1020) + 10, x + 14, lerp(790, 720, (x - 120) / 1020) + 110), { w: 3, col: "#cfc9bb" })).join(""); }
  s += `<rect x="62" y="1356" width="36" height="22" fill="#3a3a40" stroke="${PAL.ink}" stroke-width="3"/><circle cx="80" cy="1392" r="22" fill="#2a2a30" stroke="${PAL.ink}" stroke-width="3"/><circle cx="80" cy="1392" r="7" fill="#8a8a94"/>`;
  // the haft rising from the head up to the rail, the head on the boards
  s += g(axe({ shine: 0.8 }), { x: 395, y: 1530, r: 168, sx: 1.25, sy: 1.25 }) + shape(ell(400, 1560, 260, 36, 16), "#3a2418", { line: false, seed: 93605 }).replace("<path", '<path opacity="0.35"');
  s += g(bacon(), { x: 800, y: 1640, sx: 1.25, sy: 1.25 }) + shape(ell(810, 1648, 270, 30, 16), "#3a2418", { line: false, seed: 93606 }).replace("<path", '<path opacity="0.35"');
  // draft-2: the fly circles over the bacon (radius 60-90 px, a loop every 1.9 s), then eases down and lands on the cloth at u 0.7 and rubs its legs
  { const ph = 2 * PI * t / 1.9, r = 75 + 15 * Math.sin(t * 0.8), cxy = [740, 1500], lw = ease(ramp(u, 0.56, 0.7)), land = [800, 1585 + 3 * Math.sin(t * 9) * ramp(u, 0.7, 0.75)], loop = [cxy[0] + r * Math.cos(ph), cxy[1] + r * 0.62 * Math.sin(ph) - 14 * Math.abs(Math.sin(ph * 2.0))];
    s += g(fly(t), { x: lerp(loop[0], land[0], lw), y: lerp(loop[1], land[1], lw), sx: 3.6, sy: 3.6, r: lerp(18 * Math.cos(ph), 0, lw) }); }
  s += `<rect width="1080" height="1920" fill="#c8c0b0" opacity="0.08" style="mix-blend-mode:multiply"/>`;
  return g(s, { x: 540 - 540 * (1 + 0.05 * u), y: 960 - 960 * (1 + 0.05 * u), sx: 1 + 0.05 * u, sy: 1 + 0.05 * u }); }
CLOSE.bacon = baconClose;
Object.assign(CAMS, { S04b: { set: "lamp" }, S06: { set: "sheet" }, S18: { set: "bacon" } });
// ================================================================ THE FRONT HALL (door at the far end z1, stairs up the left wall, the
// hall mirror on the right wall covered with his coat (morning), the parlour door on the right: the reed organ, the family photo)
export const HL = { x0: -0.95, x1: 1.15, z0: -0.6, z1: 3.2, Y: 2.7, door: [-0.3, 0.6], mirror: [0.27, 1.12, 1.05, 2.05], pz: 1.0, parlour: [1.75, 2.6] };
const stairY = (z) => clamp((2.55 - z) / 2.3, 0, 1) * 2.7;   // the stair rises from z 2.55 (bottom) to z 0.25 (the landing)
function hall3(K, t, o = {}) {
  enter(); const Rm = HL, mode = o.mode || "moon", day = mode === "morning" || mode === "day", open = o.open || 0, [d0, d1] = Rm.door, lampK = o.lampK || 0;
  const outsideL = day ? "#fff6e0" : "#9ab8e8", Ls = [Lt(mode, [0.15, 1.6, Rm.z1 + 0.6], { R: day ? 2.2 + 2 * open : 1.6, k: day ? 0.5 + 1.0 * open : 0.6, hot: outsideL, gr: 420 }), Lt(mode, [0.3, 2.4, 0.6], { R: 2.4, k: 0.35, hot: day ? "#e8e0d0" : "#8aa0d0", glow: 0 })];
  if (lampK) Ls.push(Lt(mode, [0.35, 1.0, 2.7], { R: 1.6, k: 1.3 * lampK, hot: "#ffcf7a", gr: 320 }));
  const paper = { col: day ? "#d8d0b8" : lampK ? "#6a5a5a" : "#44547e", cover: "paper", flower: day ? "#9a6a5a" : "#5a6a98", leaf: day ? "#6a8a5a" : "#40587a", sp: 0.24 }, wain = { h: 0.9, col: day ? "#8a5a3a" : "#3a3e5a", cover: "panel", rail: day ? "#6a4028" : "#2a2e48" };
  let s = `<rect width="1080" height="1920" fill="${day ? "#d8d0c0" : SC.night}"/>`;
  // outside the front door: the porch boards, the street in daylight (or moon), the elm's trunk
  { const oz = Rm.z1 + 2.5; s += fq(K, Ls, [[-3, 0, oz], [3, 0, oz], [3, 3, oz], [-3, 3, oz]], [0, 0, -1], day ? "#e8f0f0" : "#3a5a8a", 93700, { flat: true, line: false, cull: false }) + fq(K, Ls, [[-3, -0.01, Rm.z1], [3, -0.01, Rm.z1], [3, -0.01, oz], [-3, -0.01, oz]], [0, 1, 0], day ? "#c8b890" : "#3a4a6a", 93701, { flat: true, line: false, cull: false });
    s += fq(K, Ls, [[-0.9, 0, oz - 0.3], [-0.5, 0, oz - 0.3], [-0.5, 3, oz - 0.3], [-0.9, 3, oz - 0.3]], [0, 0, -1], day ? "#7a6a5a" : "#1e2a48", 93702, { flat: true, w: 2, cull: false }) + fq(K, Ls, [[0.9, 0, oz - 1.2], [1.0, 0, oz - 1.2], [1.0, 2.6, oz - 1.2], [0.9, 2.6, oz - 1.2]], [0, 0, -1], day ? "#f4f0e6" : "#5a6a90", 93703, { flat: true, w: 2, cull: false }); }
  s += shell(K, Ls, Rm, [{ ...paper, wain, holes: [[d0 - Rm.x0, d1 - Rm.x0, 0, 2.15]] }, { ...paper, wain }, { ...paper, wain }, { ...paper, wain, holes: [[Rm.z1 - Rm.parlour[1], Rm.z1 - Rm.parlour[0] + 0.0, 0, 2.1].map((v, i) => (i < 2 ? v : v))] }], { floor: "boards", ceil: day ? "#e4dccc" : "#323e66", floorCol: day ? "#9a6a44" : "#5a4440" });
  const Fb = FrW(wallsOf(Rm)[0]), Fr = FrW(wallsOf(Rm)[3]);
  s += casing(K, Ls, Fb, d0 - Rm.x0, d1 - Rm.x0, 0, 2.15, { col: day ? "#e8e0d0" : "#56668e" }) + fq(K, Ls, [Fb.P(d0 - Rm.x0 - 0.1, 2.15, 0.01), Fb.P(d1 - Rm.x0 + 0.1, 2.15, 0.01), Fb.P(d1 - Rm.x0 + 0.1, 2.55, 0.01), Fb.P(d0 - Rm.x0 - 0.1, 2.55, 0.01)], [0, 0, -1], day ? "#f8f4e0" : "#7a9ac8", 93710, { flat: true, w: 2 });
  s += doorLeaf(K, Ls, [d1, 0, Rm.z1 - 0.004], [-1, 0, 0], [0, 0, -1], d1 - d0, 2.12, open * 1.45, day ? "#7a4a2a" : "#4a3a3a", 93711, { knob: true });
  if (day && open > 0.05) s += scrP(P3(K, [[d0 + 0.05, 0.003, Rm.z1 - 0.01], [d1 - 0.05, 0.003, Rm.z1 - 0.01], [d1 + 0.1, 0.003, Rm.z1 - 2.2 * open], [d0 - 0.2, 0.003, Rm.z1 - 2.2 * open]]), "#fff6dc", 0.4 * open);
  // the parlour beyond its doorway (right wall): the reed organ + the family photograph, warm or dark
  { const pz0 = Rm.parlour[0], pz1 = Rm.parlour[1], px = Rm.x1 + 1.5; s += fq(K, Ls, [[px, 0, pz0 - 0.6], [px, 0, pz1 + 0.6], [px, 2.4, pz1 + 0.6], [px, 2.4, pz0 - 0.6]], [-1, 0, 0], day ? "#c8b8a0" : "#2a3454", 93720, { flat: true, line: false, cull: false });
    s += fq(K, Ls, [[px - 0.02, 0, pz0 + 0.1], [px - 0.02, 0, pz1 - 0.1], [px - 0.02, 1.1, pz1 - 0.1], [px - 0.02, 1.1, pz0 + 0.1]], [-1, 0, 0], day ? "#5a3422" : "#22202e", 93721, { flat: true, w: 2, cull: false }) + fq(K, Ls, [[px - 0.03, 1.5, pz0 + 0.3], [px - 0.03, 1.5, pz1 - 0.3], [px - 0.03, 1.9, pz1 - 0.3], [px - 0.03, 1.9, pz0 + 0.3]], [-1, 0, 0], day ? "#c8a870" : "#4a4a5a", 93722, { flat: true, w: 2, cull: false });
    s += casing(K, Ls, Fr, Rm.z1 - pz1, Rm.z1 - pz0, 0, 2.1, { col: day ? "#e8e0d0" : "#56668e" }); }
  const S = bin(K);
  // THE STAIRS up the left wall: treads, risers, a stringer, the banister with turned balusters, the newel post
  { const x0 = Rm.x0, x1 = -0.08, N = 13, st = 2.3 / N; for (let i = 0; i < N; i++) { const z = 2.55 - i * st, y = (i + 1) * 2.7 / N, y0 = i * 2.7 / N; S.add([(x0 + x1) / 2, y, z - st / 2], bx(K, Ls, [x0, 0, z - st], [x1, y, z], i % 2 ? "#8a5a36" : "#7a4e30", 93730 + i, { cols: { top: day ? "#b88a5a" : "#6a5048" }, w: 2 }) + fq(K, Ls, [[-0.72, y + 0.004, z - st], [-0.3, y + 0.004, z - st], [-0.3, y + 0.004, z], [-0.72, y + 0.004, z]], [0, 1, 0], day ? "#8a3a3a" : "#5a3a52", 93760 + i, { w: 1.4 }) + fq(K, Ls, [[-0.72, y0, z + 0.004], [-0.3, y0, z + 0.004], [-0.3, y + 0.004, z + 0.004], [-0.72, y + 0.004, z + 0.004]], [0, 0, 1], day ? "#7a2e2e" : "#4a2e44", 93780 + i, { w: 1.4 })
      + (!day && i < 3 ? scrP(P3(K, [[-0.85, y + 0.006, z - st + 0.02], [-0.15, y + 0.006, z - st + 0.02], [-0.15, y + 0.006, z - 0.02], [-0.85, y + 0.006, z - 0.02]]), "#b9cdf0", 0.5) : ""), 0); }
    S.add([x1 + 0.01, 1.2, 1.4], fq(K, Ls, [[x1 + 0.012, 0, 2.6], [x1 + 0.012, 0.22, 2.6], [x1 + 0.012, 2.92, 0.25], [x1 + 0.012, 0, 0.25]], [1, 0, 0], day ? "#7a4a2a" : "#4a3a4a", 93749, { w: 2.6, cull: false }) + segs3(K, [[[x1 + 0.014, 0.12, 2.6], [x1 + 0.014, 2.82, 0.25]]], day ? "#5a3420" : "#2e2434", 0.03, 1), -0.2);
    const rail = (z) => [x1 + 0.02, stairY(z) + 0.85, z]; S.add([x1, 1.6, 1.4], R.ink3(K, [rail(2.6), rail(0.25)], { w: 9, col: PAL.ink }) + R.ink3(K, [rail(2.6), rail(0.25)], { w: 5.5, col: "#8a5a36" }) + segs3(K, Array.from({ length: 13 }, (_, i) => { const z = 2.5 - i * 0.18; return [[x1 + 0.02, stairY(z) + 0.1, z], rail(z)]; }), "#7a4a2a", 0.022, 1), -0.5);
    S.add([x1, 0.6, 2.62], bx(K, Ls, [x1 - 0.02, 0, 2.58], [x1 + 0.08, 1.05, 2.68], "#6a4028", 93745) + bx(K, Ls, [x1 - 0.04, 1.05, 2.56], [x1 + 0.1, 1.12, 2.7], "#7a4a2a", 93746), -0.6);
    // the landing at the top: a dark door ajar, a little mirror with a cloth over it
    S.add([-0.5, 2.9, 0.1], fq(K, Ls, [[x0, 2.7, 0.0], [x1, 2.7, 0.0], [x1, 4.6, 0.0], [x0, 4.6, 0.0]], [0, 0, 1], day ? "#b8b0a0" : "#2a3454", 93747, { w: 2, cull: false }) + fq(K, Ls, [[x0 + 0.15, 2.7, 0.01], [x0 + 0.6, 2.7, 0.01], [x0 + 0.6, 4.5, 0.01], [x0 + 0.15, 4.5, 0.01]], [0, 0, 1], "#141a30", 93748, { flat: true, w: 2, cull: false }) + fq(K, Ls, [[x0 + 0.6, 2.7, 0.012], [x0 + 0.75, 2.7, 0.2], [x0 + 0.75, 4.5, 0.2], [x0 + 0.6, 4.5, 0.012]], [1, 0, 0], day ? "#a88a6a" : "#3a3a5a", 93749, { w: 2, cull: false }) + fq(K, Ls, [[x1 - 0.32, 3.4, 0.012], [x1 - 0.06, 3.4, 0.012], [x1 - 0.06, 3.9, 0.012], [x1 - 0.32, 3.9, 0.012]], [0, 0, 1], "#e8e4dc", 93750, { w: 2, cull: false }), 1); }
  // THE HALL MIRROR (right wall) with his coat hung over it (o.coat), the hall tree with a hat, the runner on the floor
  { const pz = Rm.pz, xa = -0.08, xb = Rm.x1; S.add([0.55, 1.35, pz - 0.2], fq(K, Ls, [[xa, 0, pz], [xb, 0, pz], [xb, Rm.Y, pz], [xa, Rm.Y, pz]], [0, 0, 1], paper.col, 93755, { w: 2.4 }) + fq(K, Ls, [[xa, 0, pz + 0.01], [xb, 0, pz + 0.01], [xb, wain.h, pz + 0.01], [xa, wain.h, pz + 0.01]], [0, 0, 1], wain.col, 93756, { w: 2 }) + segs3(K, [[[xa, wain.h, pz + 0.02], [xb, wain.h, pz + 0.02]]], wain.rail, 0.04, 1) + segs3(K, [0.25, 0.6, 0.95].map((x) => [[x, 0.1, pz + 0.012], [x, wain.h - 0.08, pz + 0.012]]), mix(wain.col, "#000000", 0.3), 0.012, 0.8)
      + segs3(K, Array.from({ length: 5 }, (_, i) => [[xa + 0.05 + i * 0.26, 1.2 + 0.3 * (i % 2), pz + 0.012], [xa + 0.05 + i * 0.26, 1.24 + 0.3 * (i % 2), pz + 0.012]]), paper.flower, 0.05, 0.8), 0.5);
    const [m0, m1, my0, my1] = Rm.mirror, M = (x, y) => [x, y, pz + 0.03]; S.add(M((m0 + m1) / 2, 1.4), fq(K, Ls, [M(m0 - 0.06, my0 - 0.06), M(m1 + 0.06, my0 - 0.06), M(m1 + 0.06, my1 + 0.06), M(m0 - 0.06, my1 + 0.06)], [0, 0, 1], "#6a4028", 93760, { w: 2.6 }) + fq(K, Ls, [M(m0, my0), M(m1, my0), M(m1, my1), M(m0, my1)], [0, 0, 1], day ? "#c8d4dc" : "#5a6a98", 93761, { flat: true, w: 2 }) + segs3(K, [[M(m0 + 0.08, my1 - 0.1), M(m0 + 0.3, my1 - 0.32)]], "#f4f8ff", 0.03, 0.6), 0.3);
    if (o.coat) decalAt(S, K, Ls, M((m0 + m1) / 2, my1 + 0.1), [1, 0, 0], [0, -1, 0], 0.00098, () => coatHung2(), 0.1, { lo: 0.75 }); }
  S.add([0.4, 0.002, 1.6], fq(K, Ls, [[0.0, 0.004, 1.0], [0.75, 0.004, 1.0], [0.75, 0.004, 3.0], [0.0, 0.004, 3.0]], [0, 1, 0], day ? "#8a3a3a" : "#4a3048", 93770, { w: 1.8, cull: false }) + segs3(K, [[[0.06, 0.006, 1.0], [0.06, 0.006, 3.0]], [[0.69, 0.006, 1.0], [0.69, 0.006, 3.0]]], day ? "#d8b070" : "#8a7a5a", 0.02, 0.9), 3);
  if (o.hand) { const a = open * 1.57, w = d1 - d0, e_ = [d1 - w * Math.cos(a), 1.0, Rm.z1 - w * Math.sin(a)];
    cardAt(S, K, Ls, e_, 0.001, () => tube(pp(40, 0, 260, 40, 620, 120), [100, 112, 124], "#7a6a58", { seed: 93795, w: 3.4 }) + ink(pp(60, -46, 70, 50), { w: 4, col: "#e8e0d0" }) + g(simpleHand("grip", "#e0b090", 2.6), { x: -10, y: 0, r: 180, sx: 0.7, sy: 0.7 }) + ink(pp(-60, 30, -150, 40), { w: 12, col: "#b8903a" }) + `<circle cx="-165" cy="40" r="18" fill="none" stroke="#b8903a" stroke-width="9"/>`, -0.3, { lit: 0.8 }); }
  castIn(K, S, Ls, o.people || []);
  s += S.out() + grade(K, Ls, mode, o.amt ?? (day ? 0.1 : 0.45), []);
  s += motes(K, t, [0.15, 1.2, 2.6], [0.4, 0.8, 0.5], 18, 93780, day ? "#ffffff" : "#dfeeff");
  return leave(s); }
// his coat hung over the hall mirror (origin = the hook at the top middle), 1100 tall: collar, shoulders, sleeves hanging
function coatHung2() { const c = "#4a4038"; return shape(pp(-30, 0, -220, 60, -280, 300, -300, 1000, 300, 1000, 280, 300, 220, 60, 30, 0), c, { seed: 93790, w: 3.2 }) + shape(pp(-40, 0, -100, 140, -20, 180, 40, 140, 100, 140, 40, 0), mix(c, "#000000", 0.25), { seed: 93791, w: 2.4 })
  + tube(pp(-260, 160, -300, 600, -270, 900), [90, 80, 70], mix(c, "#000000", 0.1), { seed: 93792, w: 2.6 }) + tube(pp(260, 160, 300, 600, 270, 900), [90, 80, 70], mix(c, "#000000", 0.1), { seed: 93793, w: 2.6 }) + [0, 1, 2].map((i) => `<circle cx="20" cy="${260 + i * 180}" r="12" fill="#2a2420" stroke="${PAL.ink}" stroke-width="2"/>`).join("") + ink(pp(0, 140, 10, 980), { w: 3, op: 0.5 }); }
SETS.hall = hall3;
// S10b first half: the lock, close: Josiah's hand turns the key in the box lock, then slides the bolt home (night, his lantern)
function lockClose(t, o = {}) { const u = o.u ?? 0, tk = ease(ramp(u, 0.08, 0.4)), sl = ease(ramp(u, 0.55, 0.9)); let s = vgrad(["#6a4a3a", "#5a3a2e", "#4a3028"]);
  s += poly(pp(-40, -40, 1120, -40, 1120, 1960, -40, 1960), "#6a3e2a", { seed: 93800, w: 3 }) + [[80, 120, 480, 900], [580, 120, 1000, 900], [80, 1040, 480, 1860], [580, 1040, 1000, 1860]].map(([a, b, c, d], i) => poly(pp(a, b, c, b, c, d, a, d), "#74462e", { seed: 93801 + i, w: 3 }) + ink(pp(a + 10, b + 10, c - 10, b + 10), { w: 4, col: "#a8704a", op: 0.6 })).join("") + grain(0, 0, 1080, 1920, { seed: 93805, ang: PI / 2, dens: 0.5 });
  s += pool(620, 1100, 600, 700, "#ffcf7a", 0.42);
  // the box lock: a black iron case, a brass knob, the keyhole with the key; above, the slide bolt + its keeper on the jamb
  s += `<g transform="translate(620,1140) scale(0.6) translate(-620,-1140)">`;
  s += poly(pp(420, 980, 820, 980, 820, 1300, 420, 1300), "#24242c", { seed: 93810, w: 4 }) + [440, 800].map((x) => `<circle cx="${x}" cy="1000" r="8" fill="#5a5a66"/><circle cx="${x}" cy="1280" r="8" fill="#5a5a66"/>`).join("") + shape(ell(500, 1140, 56, 56, 14), SC.brass, { seed: 93811, w: 3 }) + `<circle cx="484" cy="1124" r="16" fill="#fff2c0"/>`;
  s += g(shape(pp(-16, -40, 16, -40, 10, 30, -10, 30), "#0a0a10", { seed: 93812, w: 2 }) + g(shape(pp(-8, 0, 8, 0, 8, -90, -8, -90), "#8a7a5a", { seed: 93813, w: 2.4 }) + shape(ell(0, -120, 34, 30, 12), "#a89a70", { seed: 93814, w: 2.6 }) + shape(ell(0, -120, 14, 12, 8), "#24242c", { line: false }), { r: -90 * tk }), { x: 700, y: 1150 });
  s += `</g>`;
  s += poly(pp(1000, 560, 1080, 560, 1080, 700, 1000, 700), "#2a2a32", { seed: 93815, w: 3 }) + poly(pp(560, 590, 920, 590, 920, 670, 560, 670), "#30303a", { seed: 93816, w: 3 }) + poly(pp(lerp(600, 760, sl), 608, lerp(900, 1060, sl), 608, lerp(900, 1060, sl), 652, lerp(600, 760, sl), 652), "#8a8a96", { seed: 93817, w: 2.6 }) + ink(pp(lerp(700, 860, sl), 652, lerp(700, 860, sl), 720), { w: 18, col: PAL.ink }) + ink(pp(lerp(700, 860, sl), 652, lerp(700, 860, sl), 716), { w: 11, col: "#9a9aa6" });
  // his hand (bare, the Sunday cuff): on the key bow, then on the bolt's knob
  // FIX 20: the fist follows the key bow round its quarter turn (the wrist turns with it), lets go, REACHES to the bolt tab (open hand, 0.14 s) and keeps its fingers on the tab while the bolt slides home
  const ka_ = -PI / 2 * tk, B1 = [620 + 0.6 * (80 + 120 * Math.sin(ka_)), 1140 + 0.6 * (10 - 120 * Math.cos(ka_))], tabX = lerp(700, 860, sl), B2 = [tabX + 6, 724], rm = ease(ramp(u, 0.4, 0.56)), rootAt = lerp(0.72, 0.5, rm);
  const Bh = [lerp(B1[0], B2[0], rm), lerp(B1[1], B2[1], rm) - 40 * Math.sin(PI * rm)], R0 = [1080, rootAt * 1920], dl = Math.hypot(Bh[0] - R0[0], Bh[1] - R0[1]) || 1, wr = { x: Bh[0] - 138 * (Bh[0] - R0[0]) / dl, y: Bh[1] - 138 * (Bh[1] - R0[1]) / dl };
  s += arm({ edge: "right", at: rootAt }, wr, { sleeve: "#2e3040", skin: "#e8b48e", scale: 1.15, frame: true, inkW: 4, pose: u < 0.4 ? "hold" : u < 0.56 ? "open" : "grip", bar: u < 0.4 ? { d: 50, fill: "#a89a70", bare: true } : null, side: 1, seed: 93818 });
  return s + `<rect width="1080" height="1920" fill="#3a4a7a" opacity="0.22" style="mix-blend-mode:multiply"/>`; }
CLOSE.lock = lockClose;
// S14 (FIX 7, Sol r1): the brother opens the front door from OUTSIDE. Starts on the CLOSED door (leaf fills the opening); his bare fist pinches the key's bow (the
// key seen end-on at the keyhole: a brass ring that turns a quarter turn, the fist turning with it); then the leaf swings INWARD about its left hinge (the latch edge
// sweeps left and shrinks with distance, a brass latch tongue on that edge, his palm on the leaf following it) and the dim hall (hall3, from the doorway) is
// exposed only as the leaf moves; the whole picture pans to keep the latch edge in the right half of the frame.
function doorOpenClose(t, o = {}) {
  enter(); const u = o.u ?? 0, tk = ease(ramp(u, 0.1, 0.4)), op = ease(ramp(u, 0.44, 0.92)), a = 1.2 * op, f = 1 / (1 + 0.55 * Math.sin(a));
  const HX = 70, RX = 1010, T0 = 60, B0 = 1900, xl = HX + (RX - HX) * Math.cos(a), tl = 980 - 920 * f, bl = 980 + 920 * f, pan = 0.62 * (RX - xl) + 20 * op;
  const Pt = (uu, vv) => { const x = HX + (xl - HX) * uu, top = lerp(T0, tl, uu), bot = lerp(B0, bl, uu); return [x, top + (bot - top) * vv]; }, sc = (uu) => lerp(1, f, uu);
  const K = mkCam([0.15, 1.3, lerp(3.08, 2.7, op)], [0.15, 1.25, -0.6], 800);
  let s = `<rect x="-600" y="-200" width="2300" height="2400" fill="#a8a090"/>` + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => `<path d="M-600,${n(i * 160 - 120)}H1700" stroke="#8a8272" stroke-width="3"/>`).join("");
  const cid = uid("dr");
  s += `<clipPath id="${cid}"><rect x="${HX}" y="${T0}" width="${RX - HX}" height="${B0 - T0}"/></clipPath><g clip-path="url(#${cid})">${hall3(K, t, { mode: "morning", coat: true, open: 1, amt: 0.14 })}</g>`;
  // the leaf (closed -> swung in), panels by bilinear mapping, lit darker as it turns away
  const shade = (c) => mix(c, "#1a1018", 0.38 * Math.sin(a)), q4 = (u0, u1, v0, v1) => [Pt(u0, v0), Pt(u1, v0), Pt(u1, v1), Pt(u0, v1)];
  s += poly([[HX, T0], Pt(1, 0), Pt(1, 1), [HX, B0]], shade("#6a3e2a"), { seed: 93830, w: 4 });
  for (const [v0, v1] of [[0.05, 0.45], [0.53, 0.95]]) for (const [u0, u1] of [[0.08, 0.47], [0.53, 0.92]]) { const Q = q4(u0, u1, v0, v1); s += poly(Q, shade("#74462e"), { seed: 93831 + u0 * 10 + v0 * 7, w: 3 }) + ink([Q[0], Q[1]], { w: 4, col: shade("#a8704a"), op: 0.6 }); }
  { const k = Pt(0.86, 0.5), z = sc(0.86), kn = Pt(0.86, 0.6);   // the lock plate, the keyhole, the knob
    s += `<g transform="translate(${n(kn[0])},${n(kn[1])}) scale(${ns(z * Math.cos(a) * 0.9 + 0.1)},${ns(z)})"><circle r="46" fill="${shade("#c9a64a")}" stroke="${PAL.ink}" stroke-width="4"/><circle cx="-12" cy="-12" r="14" fill="#fff2c0" opacity="0.7"/></g>`;
    s += `<g transform="translate(${n(k[0])},${n(k[1])}) scale(${ns(z * Math.cos(a) * 0.9 + 0.1)},${ns(z)})"><path d="M-30,-46 Q0,-64 30,-46 L30,46 Q0,64 -30,46Z" fill="${shade("#b8913a")}" stroke="${PAL.ink}" stroke-width="4"/><circle cy="-12" r="9" fill="#12101a"/><path d="M-5,-8 L5,-8 L8,24 L-8,24Z" fill="#12101a"/></g>`;
    // the key, end-on: a brass ring (the bow) on a round shaft, turning a quarter turn; a hand over its middle
    if (op < 0.2) { const th = tk * 90, kz = z; s += `<g transform="translate(${n(k[0])},${n(k[1] - 12 * z)}) rotate(${n(th)}) scale(${ns(kz)})"><ellipse rx="22" ry="76" fill="none" stroke="${PAL.ink}" stroke-width="20"/><ellipse rx="22" ry="76" fill="none" stroke="${SC.brass}" stroke-width="12"/><circle r="15" fill="${SC.brass}" stroke="${PAL.ink}" stroke-width="3"/></g>`; }
    if (u < 0.5) { const reach = ease(ramp(u, 0, 0.1)), out = ease(ramp(u, 0.4, 0.5)), B = [k[0] + 24 * Math.sin(tk * PI), k[1] - 12 * z], rootAt = lerp(0.62, 0.5, tk), R0 = [1080 + 460 * (1 - reach) + 460 * out, rootAt * 1920], dl = Math.hypot(B[0] - R0[0], B[1] - R0[1]) || 1, kk = 0.8, wr = { x: B[0] - 120 * kk * (B[0] - R0[0]) / dl, y: B[1] - 120 * kk * (B[1] - R0[1]) / dl };
      s += arm({ edge: "right", at: rootAt }, { x: wr.x + 460 * (1 - reach) + 460 * out, y: wr.y }, { sleeve: "#2e3040", skin: "#e8b48e", scale: kk, frame: true, inkW: 4, pose: "grip", side: 1, seed: 93832 }); }
    // the latch tongue on the leaf's free edge, brass (the edge shows as the leaf turns)
    const e0 = Pt(1, 0.48), e1 = Pt(1, 0.54); s += poly([[e0[0] - 10 * op, e0[1]], [e0[0] + 26 * f, e0[1] + 4], [e1[0] + 26 * f, e1[1] - 4], [e1[0] - 10 * op, e1[1]]], SC.brass, { seed: 93833, w: 2.6 }) + poly([Pt(1, 0), [Pt(1, 0)[0] - 22 * Math.sin(a) * f, Pt(1, 0)[1]], [Pt(1, 1)[0] - 22 * Math.sin(a) * f, Pt(1, 1)[1]], Pt(1, 1)], "#c8a07a", { seed: 93834, w: 3 });
    // his palm on the leaf, following the latch edge while it swings
    if (u >= 0.4) { const inn = ease(ramp(u, 0.4, 0.5)), P = Pt(0.78, 0.5), rootAt = 0.5, R0 = [1080, rootAt * 1920], B = [P[0], P[1]], dl = Math.hypot(B[0] - R0[0], B[1] - R0[1]) || 1, kk = 0.8, wr = { x: B[0] - 140 * kk * (B[0] - R0[0]) / dl, y: B[1] - 140 * kk * (B[1] - R0[1]) / dl };
      s += arm({ edge: "right", at: rootAt }, { x: wr.x + 500 * (1 - inn), y: wr.y }, { sleeve: "#2e3040", skin: "#e8b48e", scale: kk, frame: true, inkW: 4, pose: "open", side: 1, seed: 93835 }); } }
  s += `<path d="M${HX},${T0}V${B0}M${RX},${T0}V${B0}M${HX},${T0}H${RX}" stroke="${PAL.ink}" stroke-width="6" fill="none"/>`;
  s += `<rect x="${HX - 36}" y="${T0 - 36}" width="${RX - HX + 72}" height="36" fill="#d8ccb0" stroke="${PAL.ink}" stroke-width="4"/><rect x="${HX - 36}" y="${T0}" width="36" height="${B0 - T0}" fill="#d8ccb0" stroke="${PAL.ink}" stroke-width="4"/><rect x="${RX}" y="${T0}" width="36" height="${B0 - T0}" fill="#d8ccb0" stroke="${PAL.ink}" stroke-width="4"/>`;
  return leave(g(s, { x: pan, y: 0 }) + vignette(0.3)); }
CLOSE.doorOpen = doorOpenClose;
// S04a: inside the closet off the children's room, looking straight up: plank walls, the Sunday clothes on pegs, the
// ceiling with the attic hatch: it lifts a crack, the dark above, four gloved finger lobes curl over the edge
export const CLO = { x0: -0.55, x1: 0.55, z0: 0, z1: 1.0, Y: 2.3 };
function closet3(K, t, o = {}) {
  enter(); const Rm = CLO, up = o.up || 0, Ls = [Lt("moon", [0, 1.0, -0.4], { R: 2.2, k: 1.0, hot: "#a8c0f0", gr: 400 })]; let s = `<rect width="1080" height="1920" fill="#22304e"/>`;
  s += shell(K, Ls, Rm, [{ col: "#5a5a78", cover: "pine" }, { col: "#5a5a78", cover: "pine" }, { col: "#56567a", cover: "pine" }, { col: "#56567a", cover: "pine" }], { ceil: "#4e5274", floor: "boards", floorCol: "#5a4440" });
  // the hatch: a square of boards in the ceiling, hinged at its back edge; the gap opens black
  const hx0 = -0.3, hx1 = 0.3, hz0 = 0.25, hz1 = 0.8, a = up * 0.32, Y = Rm.Y - 0.003;
  s += fillP(P3(K, [[hx0, Y, hz0], [hx1, Y, hz0], [hx1, Y, hz1], [hx0, Y, hz1]]), "#0c0e18");
  const lid = [[hx0, Y - 0.002, hz1], [hx1, Y - 0.002, hz1], [hx1, Y - 0.002 + Math.sin(a) * (hz1 - hz0), hz1 - Math.cos(a) * (hz1 - hz0)], [hx0, Y - 0.002 + Math.sin(a) * (hz1 - hz0), hz1 - Math.cos(a) * (hz1 - hz0)]];
  s += fq(K, Ls, lid, [0, -1, 0], "#3e3c58", 93900, { w: 3, cull: false, flat: true }) + R.ink3(K, [lerp3(lid[0], lid[3], 0.5), lerp3(lid[1], lid[2], 0.5)], { w: 3, col: "#3a3a54" });
  s += R.ink3(K, [[hx0 - 0.04, Y - 0.004, hz0 - 0.04], [hx1 + 0.04, Y - 0.004, hz0 - 0.04], [hx1 + 0.04, Y - 0.004, hz1 + 0.04], [hx0 - 0.04, Y - 0.004, hz1 + 0.04], [hx0 - 0.04, Y - 0.004, hz0 - 0.04]], { w: 14, col: "#6a6a8a", taper: 0 });
  if (up > 0.45) { const e = lid[3], f = lid[2], k = ease(ramp(up, 0.45, 1)); for (let i = 0; i < 4; i++) { const p = proj(K, lerp3(e, f, 0.32 + i * 0.1)); if (p) s += `<g transform="translate(${n(p[0])},${n(p[1] + 30 * (1 - k))}) scale(${ns(0.75 * k)})"><ellipse cx="0" cy="-10" rx="44" ry="54" fill="${SC.glove}" stroke="${PAL.ink}" stroke-width="8"/></g>`; } }
  const S = bin(K);
  // the pegs + Sunday clothes: Katherine's white dress, Herman's small jacket, a straw boater on a shelf
  S.add([0, 1.9, 0.98], bx(K, Ls, [-0.55, 1.9, 0.9], [0.55, 1.95, 1.0], "#7a5a40", 93910), 0.5);
  decalAt(S, K, Ls, [-0.25, 1.85, 0.94], [1, 0, 0], [0, -1, 0], 0.0008, () => dress({ col: "#f6f2ea", dr: 1, sw: 20 * Math.sin(t * 1.3) * (0.3 + up) }), 0.1, { lo: 0.8 });
  decalAt(S, K, Ls, [0.28, 1.85, 0.92], [1, 0, 0], [0, -1, 0], 0.0008, () => coatPeg("#2e3040"), 0.05, { lo: 0.8 });
  s += S.out() + grade(K, Ls, "moon", 0.27, []);
  return leave(s); }
SETS.closet = closet3;
// ---- THE KITCHEN (morning after): the table with the checked oilcloth, the plate nobody touched (bread, cold meat, a
// fork), THE ENAMEL BASIN of dark rust-red water, one drip; the cold cookstove, the pump sink, a calendar (pictures only)
export const KT = { x0: -2.0, x1: 2.0, z0: 0, z1: 3.6, Y: 2.6, table: [-0.7, 0.6, 1.4, 2.3] };
function kitchen3(K, t, o = {}) {
  enter(); const Rm = KT, mode = "morning", Ls = [Lt(mode, [Rm.x1 - 0.2, 1.7, 2.2], { R: 3.2, k: 1.05, hot: "#fff4dc", gr: 480 })];
  let s = `<rect width="1080" height="1920" fill="#c8c0b0"/>`;
  s += shell(K, Ls, Rm, [{ col: "#d8d4c0", cover: "paper", flower: "#7a9a8a", leaf: "#9a8a5a", sp: 0.26, wain: { h: 1.0, col: "#6a8a7a", cover: "panel", rail: "#4a6a5a" } }, { col: "#d8d4c0", cover: "plain" }, { col: "#d8d4c0", cover: "paper", flower: "#7a9a8a", leaf: "#9a8a5a", sp: 0.26, wain: { h: 1.0, col: "#6a8a7a", cover: "panel", rail: "#4a6a5a" } }, { col: "#d8d4c0", cover: "paper", flower: "#7a9a8a", leaf: "#9a8a5a", sp: 0.26, holes: [[1.0, 2.0, 0.95, 2.0]] }], { floor: "boards", ceil: "#e4dccc", floorCol: "#9a7a54" });
  const Fr = FrW(wallsOf(Rm)[3]); s += winView(K, Ls, Fr, 1.0, 2.0, 0.95, 2.0, () => `<rect x="-200" y="-200" width="1500" height="2400" fill="#e8f0e0"/><rect x="-200" y="1100" width="1500" height="1200" fill="#9ab07a"/>`, { sky: "#e8f0e0" });
  const S = bin(K), [tx0, tx1, tz0, tz1] = Rm.table, TY = 0.76;
  // the table: four turned legs, the top, the checked oilcloth hanging over its edges
  S.add([(tx0 + tx1) / 2, 0.4, (tz0 + tz1) / 2], [[tx0 + 0.06, tz0 + 0.06], [tx1 - 0.06, tz0 + 0.06], [tx0 + 0.06, tz1 - 0.06], [tx1 - 0.06, tz1 - 0.06]].map(([x, z], i) => bx(K, Ls, [x - 0.03, 0, z - 0.03], [x + 0.03, TY - 0.1, z + 0.03], "#7a4a2a", 94000 + i)).join("") + bx(K, Ls, [tx0 - 0.05, TY - 0.18, tz0 - 0.05], [tx1 + 0.05, TY, tz1 + 0.05], "#e8e0d0", 94005, { cols: { front: "#d8d0c0" } }) + checkTop(K, Ls, tx0 - 0.05, tx1 + 0.05, tz0 - 0.05, tz1 + 0.05, TY + 0.002, "#c84a4a", 94006) + (() => { const L = []; for (let x = tx0; x <= tx1 + 0.01; x += 0.1) L.push([[x, TY - 0.002, tz0 - 0.051], [x, TY - 0.18, tz0 - 0.051]]); return segs3(K, L, "#c84a4a", 0.03, 0.5); })(), 0.3);
  // on the table: the plate (bread, cold meat, a fork), a cup, the salt; THE BASIN at the far side
  decalAt(S, K, Ls, [-0.35, TY + 0.004, 1.75], [1, 0, 0], [0, 0, 1], 0.0006, () => plateTop(), -0.05, { lo: 0.9 });
  cardAt(S, K, Ls, [0.15, TY, 2.05], 0.0006, () => basin({ t, drip: 1 }), -0.1, { lo: 0.9 });
  cardAt(S, K, Ls, [-0.55, TY, 2.1], 0.0006, () => shape(pp(-60, 0, -70, -100, 70, -100, 60, 0), "#eef0f0", { seed: 94010, w: 2.6 }) + shape(pp(70, -80, 110, -60, 100, -20, 66, -30), "#eef0f0", { seed: 94011, w: 2.2 }) + ink(pp(-66, -86, 66, -86), { w: 4, col: SC.enamelB }), -0.1, { lo: 0.9 });
  [[-0.85, 1.7, 1], [0.75, 2.0, 3]].forEach(([x, z, f], i) => S.add([x, 0.3, z], chair3(K, Ls, x, z, 94020 + i * 10, f), 0.2));
  // the cold cookstove (black iron, the oven door, the pipe up the wall, no fire), a woodbox, the pump sink, the calendar
  S.add([-1.5, 0.45, 3.3], bx(K, Ls, [-1.95, 0, 3.0], [-1.05, 0.82, 3.58], "#2a2a32", 94030, { w: 2.4 }) + bx(K, Ls, [-1.98, 0.82, 2.98], [-1.02, 0.86, 3.6], "#3a3a44", 94031) + bx(K, Ls, [-1.85, 0.2, 2.995], [-1.5, 0.6, 3.0], "#3a3a44", 94032) + bx(K, Ls, [-1.3, 0.86, 3.4], [-1.18, 2.6, 3.52], "#2a2a32", 94033), 0);
  S.add([1.4, 0.5, 3.35], bx(K, Ls, [0.95, 0, 3.1], [1.95, 0.85, 3.58], "#6a8a7a", 94040, { w: 2.4 }) + bx(K, Ls, [1.05, 0.85, 3.15], [1.85, 0.9, 3.55], "#e8eef0", 94041) + bx(K, Ls, [1.6, 0.9, 3.45], [1.68, 1.3, 3.53], "#3a5a4a", 94042) + R.ink3(K, [[1.64, 1.3, 3.49], [1.64, 1.38, 3.3], [1.64, 1.25, 3.25]], { w: 8, col: "#3a5a4a" }), 0);
  decalAt(S, K, Ls, [0.2, 1.75, Rm.z1 - 0.012], [1, 0, 0], [0, -1, 0], 0.0009, () => calendar(), 0.2, { lo: 0.75 });
  decalAt(S, K, Ls, [-0.45, 1.5, Rm.z1 - 0.012], [1, 0, 0], [0, -1, 0], 0.0009, () => ink(pp(-180, 0, 180, 0), { w: 30, col: "#6a4a2a" }) + [-120, 0, 120].map((x, i) => `<g transform="translate(${x},20)">${shape(pp(-40, 0, -50, 90, 50, 90, 40, 0), ["#e8eef0", "#c84a4a", "#3a5a8a"][i], { seed: 94050 + i, w: 2.4 })}</g>`).join(""), 0.2, { lo: 0.75 });
  s += S.out() + grade(K, Ls, mode, 0.08, []) + motes(K, t, [1.0, 1.4, 2.0], [0.8, 0.6, 0.8], 22, 94060, "#ffffff");
  return leave(s); }
function plateTop() { let s = shape(ell(0, 0, 220, 220, 30), "#f4f4f0", { seed: 94100, w: 3 }) + ink(ell(0, 0, 170, 170, 30), { w: 4, col: SC.enamelB, op: 0.6, closed: true });
  s += shape(pp(-120, -60, -20, -110, 40, -60, 20, 20, -100, 30), "#d8a860", { seed: 94101, w: 2.6 }) + shape(pp(-110, -50, -30, -96, 26, -56, 10, 10, -90, 20), "#f0dca8", { line: false }) + shape(pp(20, 40, 150, -10, 160, 80, 40, 120), "#b8645a", { seed: 94102, w: 2.6 }) + ink(pp(40, 60, 140, 20), { w: 4, col: "#f0d0c0", op: 0.8 });
  return s + ink(pp(-200, 180, 60, 120), { w: 10, col: "#c8c8d0" }) + ink(pp(-210, 182, -150, 170), { w: 14, col: "#a8a8b0" }); }
function calendar() { let s = poly(pp(-140, 0, 140, 0, 140, 420, -140, 420), "#f2ecdc", { seed: 94110, w: 2.6 }) + poly(pp(-120, 20, 120, 20, 120, 190, -120, 190), "#8ab0c8", { seed: 94111, w: 2 }) + shape(pp(-120, 190, -60, 120, 0, 160, 60, 100, 120, 190), "#6a8a5a", { seed: 94112, w: 1.6 }) + shape(ell(60, 70, 26, 26, 10), "#f2d070", { line: false });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) s += `<rect x="${-120 + c * 34}" y="${215 + r * 38}" width="28" height="30" fill="none" stroke="#a89880" stroke-width="2"/>`; return s + `<circle cx="0" cy="-6" r="6" fill="#3a3a3a"/>`; }
SETS.kitchen = kitchen3;
Object.assign(CAMS, {
  S02a: { set: "attic", from: C_([0.45, 0.55, 0.25], [0.02, 0.34, 1.05], 1000), to: C_([0.42, 0.52, 0.35], [0.02, 0.34, 1.05], 1050), o: { lampK: (u) => 1 - ease(ramp(u, 0.25, 0.55)), ember: 0.3, hand: 1, lift: 0 } },
  S11: { set: "attic", from: C_([-0.55, 0.3, 0.35], [0.0, 0.62, 1.5], 900), to: C_([-0.5, 0.31, 0.45], [0.0, 0.64, 1.5], 930), o: { stub: true, lampK: 0, handDX: -0.34, leg: 150, fadeTop: 70, hand: (u) => 1 - 0.8 * Math.sin(PI * ramp(u, 0.3, 0.7)), ember: (u, t) => 0.25 + 0.85 * Math.exp(-(((u - 0.5) / 0.12) ** 2)) } },
  S04a: { set: "closet", from: C_([0.1, 1.05, -0.55], [0.0, 2.3, 0.55], 1000), to: C_([0.08, 1.12, -0.45], [0.0, 2.3, 0.55], 1060), o: { up: (u) => ease(ramp(u, 0.15, 0.85)) } },
  S10b: { split: [0.55, "S10b1", "S10b2"] }, S10b1: { set: "lock" },
  S10b2: { set: "hall", from: C_([0.5, 1.45, 3.05], [-0.4, 1.3, 1.4], 900), to: C_([0.48, 1.5, 3.0], [-0.45, 2.6, 0.5], 900), o: { lampK: 0.8 } },
  S14: { set: "hall", from: C_([0.45, 0.62, 0.6], [0.12, 1.05, 3.2], 900), to: C_([0.42, 0.62, 1.1], [0.12, 1.1, 3.2], 950), o: { mode: "morning", coat: true, open: (u) => ease(ramp(u, 0.2, 0.75)), people: (u) => (u > 0.5 ? [{ who: "ross", back: false, q: 0.2, pos: [0.15, 0, HL.z1 + 0.55], lit: 0.55, lo: 0.5, e: { look: [0, 0.2], brow: -0.3, mouth: "line" } }] : []) } },
  S16: { set: "hall", from: C_([-0.45, 0.42, 3.35], [-0.5, 2.0, 1.2], 820), to: C_([-0.45, 0.5, 3.2], [-0.5, 2.4, 0.8], 840), o: { mode: "morning", coat: true, amt: 0.14, people: (u, t) => { const z = lerp(2.2, 1.55, u), y = stairY(z); return [{ who: "marshal", back: true, walk: (t * 0.9) % 1, pos: [-0.38, y, z], noShadow: true, lo: 0.7, armsW: [null, [-0.06, y + 0.85, z + 0.15]], armsPose: [null, "hold"] }]; } } },
  S17: { set: "kitchen", from: C_([-0.55, 1.15, 0.85], [-0.35, 0.78, 1.75], 1500), to: C_([-0.1, 1.05, 1.2], [0.15, 0.82, 2.05], 1750) },   // FIX 31: the push starts on the plate and ends close on the basin
});
// ================================================================ THE MOORE HOUSE OUTSIDE: a white clapboard two-storey front-gable house
// (front wall z 6, x -3..3, eaves 5.4, ridge 7.6), the front porch (floor 0.55, four turned posts, its own roof), the door +
// two windows below, two above; a picket fence at z 1.4, the plank sidewalk z 0.2..1.1, the dirt street, THE BIG ELM
// (left). Modes: night (moon, one upstairs window lamp-lit: o.upLamp), morning, day, dusk (today: porch light, a lit window)
export const EX = { fz: 6, x0: -3, x1: 3, eave: 5.4, ridge: 7.6, porch: [3.9, 6], pf: 0.55, fence: 1.4 };
const SKY = { night: ["#1c2450", "#26305e", "#323e70", "#3d4a80"], morning: ["#cfdcea", "#dce6ee", "#e8eee8", "#f2f0e0"], day: ["#9cc4e4", "#b4d4ec", "#cfe2ee", "#e8f0ea"], dusk: ["#3a2f5a", "#5a3e6a", "#a8586a", "#e07a4a"], dawn: ["#4a4a7a", "#8a7aa0", "#d8a0a0", "#f4c8a0"] };
function skyBg(mode, t, K) { const C = SKY[mode] || SKY.night, hz = proj(K, [K.C[0] + K.f[0] * 400, 0, K.C[2] + K.f[2] * 400]), hy = hz ? hz[1] : 900, gid = uid("sky"); let s = `<linearGradient id="${gid}" x1="0" y1="${n(hy - 1400)}" x2="0" y2="${n(hy)}" gradientUnits="userSpaceOnUse">${C.map((c, i) => `<stop offset="${n(i / 3)}" stop-color="${c}"/>`).join("")}</linearGradient><rect width="1080" height="1920" fill="url(#${gid})"/>`;
  { const cc = mode === "night" ? "#4a5688" : mode === "dusk" ? "#c87a7a" : "#ffffff", ca = mode === "night" ? 0.45 : mode === "dusk" ? 0.5 : 0.75, dr = (t * 4) % 300; for (const [cx, cy, w] of [[260, -980, 300], [800, -760, 240], [520, -520, 180]]) { let c = ""; for (let i = 0; i < 6; i++) c += `<ellipse cx="${n(cx + dr + (i - 2.5) * w * 0.28)}" cy="${n(hy + cy - 18 * Math.sin(i * 1.3) - (i > 0 && i < 5 ? 22 : 0))}" rx="${n(w * 0.24)}" ry="${n(w * 0.1)}" fill="${cc}"/>`; s += `<g opacity="${ca}" style="filter:blur(3px)">${c}</g>`; } }
  if (mode === "night") { for (let i = 0; i < 60; i++) s += `<circle cx="${n(h2(94200, i) * 1080)}" cy="${n(hy - 80 - h2(94200, i, 2) * 1400)}" r="${n(1.4 + 2 * h2(94200, i, 3) * (0.7 + 0.3 * Math.sin(t * 2 + i)))}" fill="#e8eeff" opacity="0.85"/>`; s += shape(ell(860, hy - 1080, 54, 54, 20), "#f4f6ff", { seed: 94201, w: 2 }) + pool(860, hy - 1080, 220, 220, "#cfe4ff", 0.35); }
  if (mode === "dusk") s += shape(ell(200, hy - 900, 30, 30, 14), "#fff6e0", { line: false }) + `<circle cx="212" cy="${n(hy - 908)}" r="26" fill="${C[1]}"/>`;
  return s; }
// a window in a wall quad (O = bottom-left, U = along, w x h): sash, panes, sill, a drawn blind (o.blind) or a warm glow
function winX(K, Ls, O, U, nr, w, h, o = {}) { const P = (u, y, d = 0.02) => vadd(vadd(vadd(O, U, u), [0, y, 0]), nr, d), q4 = (a, b, c, d, dd) => [P(a, c, dd), P(b, c, dd), P(b, d, dd), P(a, d, dd)]; let s = "";
  s += fq(K, Ls, q4(0, w, 0, h, 0.012), nr, o.glow || o.glass || "#2a3a5a", o.seed || 94300, { flat: true, w: 1.6 });
  if (o.blind) s += fq(K, Ls, q4(0.03, w - 0.03, h * (1 - o.blind), h - 0.02, 0.014), nr, o.blindCol || "#e8d8a8", (o.seed || 94300) + 1, { w: 1.4 });
  if (o.curt) s += fq(K, Ls, [P(0, h, 0.016), P(w * 0.3, h, 0.016), P(w * 0.1, h * 0.3, 0.016), P(0, h * 0.25, 0.016)], nr, o.curt, (o.seed || 94300) + 2, { flat: true, w: 1 }) + fq(K, Ls, [P(w, h, 0.016), P(w * 0.7, h, 0.016), P(w * 0.9, h * 0.3, 0.016), P(w, h * 0.25, 0.016)], nr, o.curt, (o.seed || 94300) + 3, { flat: true, w: 1 });
  s += segs3(K, [[P(w / 2, 0, 0.02), P(w / 2, h, 0.02)], [P(0, h / 2, 0.02), P(w, h / 2, 0.02)]], "#f4f0e4", 0.035, 1);
  s += fq(K, Ls, q4(-0.08, 0, -0.02, h + 0.08, 0.03), nr, "#f4f0e4", (o.seed || 94300) + 4, { w: 1.4 }) + fq(K, Ls, q4(w, w + 0.08, -0.02, h + 0.08, 0.03), nr, "#f4f0e4", (o.seed || 94300) + 5, { w: 1.4 }) + fq(K, Ls, q4(-0.12, w + 0.12, h, h + 0.12, 0.04), nr, "#f4f0e4", (o.seed || 94300) + 6, { w: 1.4 }) + fq(K, Ls, q4(-0.12, w + 0.12, -0.08, 0, 0.06), nr, "#f4f0e4", (o.seed || 94300) + 7, { w: 1.4 });
  if (o.glow && o.halo) s += halo3(K, P(w / 2, h / 2, 0.3), 0.9 * o.halo, o.glow, o.halo, 94310);
  return s; }
// the elm (card, 1 px = 1 cm): a thick forked trunk, a big dark vase-shaped canopy of leaf clumps, sway
function elm(t, mode, seed = 94400, kk = 1) { const day = mode === "morning" || mode === "day", col = day ? "#4a6a3a" : mode === "dusk" ? "#3a4060" : "#2a3e62", tr = day ? "#5a4a3a" : "#2a2a40", sw = Math.sin(t * 0.6 * (1 + (kk - 1) * 0.7)) * 6 * kk; let s = "";
  s += tube(pp(0, 0, -10, -300, 20, -600), [120, 90, 70], tr, { seed, w: 3 }) + tube(pp(10, -560, -180 + sw, -900), [60, 40], tr, { seed: seed + 1, w: 2.6 }) + tube(pp(20, -560, 200 + sw, -950), [60, 40], tr, { seed: seed + 2, w: 2.6 });
  for (let i = 0; i < 26; i++) { const a = h2(seed, i) * PI, r = 300 + 320 * h2(seed, i, 2), x = Math.cos(a) * r * 1.2 + sw * (1 + i % 3), y = -900 - Math.sin(a) * r * 0.9, rr = 130 + 90 * h2(seed, i, 3); s += shape(ell(x, y, rr, rr * 0.8, 12), mix(col, i % 3 ? "#000000" : "#ffffff", i % 3 ? 0.08 : day ? 0.12 : 0.06), { seed: seed + 10 + i, w: 2.4, col: mix(col, "#000000", 0.4) }); }
  return s; }
function elmFG(t, mode, o = {}) { const day = mode === "morning" || mode === "day", dusk = mode === "dusk", col = day ? "#4e7040" : dusk ? "#3e3a5c" : "#22365a", tr = day ? "#5a4a3a" : dusk ? "#3a2e3e" : "#26283e", sw = Math.sin(t * 0.6) * 5, x = o.x ?? 180, w = o.w ?? 128, seed = 94450; let s = "";
  s += tube(pp(x, 1990, x + 10, 1300, x - 14, 700, x + 20, 260), [w, w * 0.96, w * 0.86, w * 0.7], tr, { seed, w: 3.4 });
  for (let i = 0; i < 9; i++) { const y = 1900 - i * 170, xo = x + 10 * Math.sin(i); s += ink(pp(xo - w * 0.3, y, xo - w * 0.18, y - 60, xo - w * 0.26, y - 110), { w: 3, col: mix(tr, "#000000", 0.35), op: 0.7 }); }
  s += tube(pp(x + 10, 420, x + 200 + sw, 150, x + 420 + sw, 40), [70, 46, 30], tr, { seed: seed + 1, w: 2.6 }) + tube(pp(x, 380, x - 90 + sw, 120, x - 150 + sw, -20), [60, 40], tr, { seed: seed + 2, w: 2.6 });
  for (let i = 0; i < 14; i++) { const cx = 20 + 540 * h2(seed, i), cy = 40 + 560 * h2(seed, i, 2) * (1 - 0.4 * (cx / 560)), r = 90 + 70 * h2(seed, i, 3), sh = i % 3 === 0 ? 0.14 : 0;
    s += shape(ell(cx + sw * (1 + i % 3), cy, r, r * 0.78, 14), mix(col, day ? "#ffffff" : "#8a9ac8", sh), { seed: seed + 10 + i, w: 2.4 }) + `<path d="M${n(cx - r * 0.5)},${n(cy - r * 0.2)} q${n(r * 0.3)},${n(-r * 0.35)} ${n(r * 0.7)},${n(-r * 0.2)}" stroke="${mix(col, "#ffffff", 0.25)}" stroke-width="4" fill="none" opacity="0.6"/>`; }
  return s; }
const dapple = (seed, op = 0.16, clip = "") => { let s = ""; for (let i = 0; i < 22; i++) s += `<ellipse cx="${n(300 + 760 * h2(seed, i))}" cy="${n(420 + 900 * h2(seed, i, 2))}" rx="${n(40 + 60 * h2(seed, i, 3))}" ry="${n(14 + 20 * h2(seed, i, 4))}" fill="#1a1a3a" transform="rotate(${n(-20 + 40 * h2(seed, i, 5))} ${n(300 + 760 * h2(seed, i))} ${n(420 + 900 * h2(seed, i, 2))})"/>`; return clip ? `<g clip-path="url(#${clip})"><g opacity="${op}" style="mix-blend-mode:multiply;filter:blur(4px)">${s}</g></g>` : ""; };
function house3(K, t, o = {}) {
  enter(); const H = EX, mode = o.mode || "night", nt = mode === "night", day = mode === "morning" || mode === "day", dusk = mode === "dusk", fk = lampSlow(t, 8);
  const Ls = nt ? [Lt("moon", [14, 18, -10], { R: 40, k: 1.3, hot: "#cfe4ff", glow: 0, amb: 0.1 })] : [Lt(day ? "day" : "dusk", [-14, 20, -12], { R: 50, k: day ? 1.9 : 1.2, glow: 0, amb: day ? 0.3 : 0.14 })];
  if (o.porchLamp) Ls.push(Lt("dusk", [1.6, 2.6, 4.2], { R: 2.2, k: 1.2, hot: o.today ? "#e8f0ff" : "#ffd890", gr: 300 }));
  if (o.lantern) Ls.push(Lt("night", o.lantern, { R: 2.0, k: 1.1 * fk, hot: "#ffcf7a", gr: 300 }));
  let s = skyBg(mode, t, K);
  const gcol = day ? "#7a9a4a" : dusk ? "#3a4a5a" : "#2e4a58";
  s += R.litPlane(K, Ls, [[-60, 0, -30], [60, 0, -30], [60, 0, 60], [-60, 0, 60]], [0, 1, 0], gcol, 94500, { line: false });
  s += fq(K, Ls, [[-60, 0.01, -8], [60, 0.01, -8], [60, 0.01, 0.1], [-60, 0.01, 0.1]], [0, 1, 0], day ? "#b8a07a" : dusk ? "#5a5060" : "#4a4a5e", 94501, { w: 1.8, cull: false });
  // the plank sidewalk: boards across, a gap between each
  { const P = []; for (let x = -40; x < 40; x += 0.22) P.push([[x, 0.03, 0.2], [x, 0.03, 1.1]]); s += fq(K, Ls, [[-40, 0.025, 0.2], [40, 0.025, 0.2], [40, 0.025, 1.1], [-40, 0.025, 1.1]], [0, 1, 0], day ? "#a8865a" : dusk ? "#6a5a5a" : "#5a5060", 94502, { w: 2, cull: false }) + segs3(K, P, day ? "#6a4a30" : "#2a2230", 0.012, 0.7); }
  s += fq(K, Ls, [[-0.6, 0.02, 1.1], [0.6, 0.02, 1.1], [0.7, 0.02, H.porch[0]], [-0.7, 0.02, H.porch[0]]], [0, 1, 0], day ? "#c8b48a" : "#5a5262", 94503, { w: 1.4, cull: false });
  const S = bin(K);
  // the neighbours' houses beyond (simple), the elm, the fence
  for (const [x, z, c] of [[-11, 10, "#d8d0c0"], [11, 11, "#c8d0d8"], [-19, 9, "#e0d8c8"]]) S.add([x, 2, z], bx(K, Ls, [x - 2.5, 0, z], [x + 2.5, 4.8, z + 5], c, 94510 + x, { w: 2 }) + fq(K, Ls, [[x - 2.7, 4.8, z - 0.1], [x + 2.7, 4.8, z - 0.1], [x, 6.6, z - 0.1]], [0, 0, -1], mix(c, "#5a4a5a", 0.5), 94511 + x, { w: 2 }) + winX(K, Ls, [x - 1.2, 1.2, z - 0.01], [1, 0, 0], [0, 0, -1], 0.8, 1.3, { glass: nt ? "#1e2a48" : "#5a6a7a", seed: 94512 + x }) + winX(K, Ls, [x + 0.5, 1.2, z - 0.01], [1, 0, 0], [0, 0, -1], 0.8, 1.3, { glass: nt ? "#1e2a48" : "#5a6a7a", seed: 94513 + x }), 0);
  
  { for (let x = -3.5; x <= 3.5; x += 0.14) { if (x > -0.65 && x < 0.65) continue; const w = 0.035; S.add([x, 0.5, H.fence], fq(K, Ls, [[x - w, 0, H.fence], [x + w, 0, H.fence], [x + w, 0.9, H.fence], [x, 1.0, H.fence], [x - w, 0.9, H.fence]], [0, 0, -1], day ? "#f4f2ea" : dusk ? "#a8a0b0" : "#8a9ac0", 94505, { w: 2, cull: false }) + (Math.round(x / 0.14) % 2 ? "" : segs3(K, [[[x, 0.79, H.fence - 0.01], [x, 0.8, H.fence - 0.01]]], "#3a3a44", 0.02, 1)), -1.1); }
    S.add([0, 0.002, H.fence + 0.05], fq(K, Ls, [[-3.5, 0.004, H.fence], [-0.65, 0.004, H.fence], [-0.65, 0.004, H.fence + 0.25], [-3.5, 0.004, H.fence + 0.25]], [0, 1, 0], "#1a1a30", 94506, { flat: true, line: false, cull: false }).replace("<path", '<path opacity="0.25"') + fq(K, Ls, [[0.65, 0.004, H.fence], [3.5, 0.004, H.fence], [3.5, 0.004, H.fence + 0.25], [0.65, 0.004, H.fence + 0.25]], [0, 1, 0], "#1a1a30", 94507, { flat: true, line: false, cull: false }).replace("<path", '<path opacity="0.25"'), 3);
    const F = [], Pk = []; F.push([[-3.5, 0.8, H.fence], [-0.65, 0.8, H.fence]], [[0.65, 0.8, H.fence], [3.5, 0.8, H.fence]], [[-3.5, 0.3, H.fence], [-0.65, 0.3, H.fence]], [[0.65, 0.3, H.fence], [3.5, 0.3, H.fence]]);
    S.add([0, 0.5, H.fence + 0.02], segs3(K, F, day ? "#e8e4da" : "#7a88a8", 0.04, 1), -1); }
  for (const [x, z] of [[-11, 10], [11, 11], [-19, 9]]) S.add([x + 1.2, 6, z + 2], bx(K, Ls, [x + 1.0, 4.5, z + 1.8], [x + 1.5, 6.9, z + 2.3], "#7a4a3a", 94512 + x), 0);
  cardAt(S, K, Ls, [-8.5, 0, 14], 0.0028, () => elm(t, mode, 94460, o.elmK || 1), 0, { lo: 0.7 });
  cardAt(S, K, Ls, [-2.4, 0, 3.6], 0.0011, () => tube(pp(0, 0, 0, -700), [90, 80], "#3a3a44", { seed: 94470, w: 3 }) + shape(pp(-60, -700, 60, -700, 70, -820, -70, -820), "#3a3a44", { seed: 94471, w: 3 }) + tube(pp(40, -660, 260, -720, 300, -640), [24, 18], "#3a3a44", { seed: 94472, w: 2.4 }) + tube(pp(-40, -520, -160, -470, -170, -400), [40, 30], "#3a3a44", { seed: 94473, w: 2.4 }) + shape(ell(0, 0, 160, 34, 14), "#6a6a70", { seed: 94474, w: 2.4 }), 0, { lo: 0.75 }); S.add([-2.4, 0, 3.6], floorShadow(K, [-2.4, 0, 3.6], 0.3, 0.15, 0.35), 0.5);
  S.add([1.7, 0.5, 1.25], bx(K, Ls, [1.65, 0, 1.2], [1.75, 1.05, 1.3], day ? "#6a5040" : "#3a3448", 94475) + segs3(K, [[[1.75, 0.95, 1.25], [1.8, 0.92, 1.25]]], "#4a4a50", 0.03, 1), 0.5);
  { let tf = ""; for (let i = 0; i < 46; i++) { const x = -6 + 12 * h2(94480, i), z = 1.5 + 4.2 * h2(94480, i, 2); if (Math.abs(x) < 0.8 || (z > 3.8 && Math.abs(x) < 3.2)) continue; const p = proj(K, [x, 0, z]), c = toCam(K, [x, 0, z]); if (!p || c[2] < 0.5) continue; const k = clamp(K.f3 * 0.12 / c[2], 4, 40); tf += `<path d="M${n(p[0] - k)},${n(p[1])} L${n(p[0] - k * 0.6)},${n(p[1] - k * 1.2)} M${n(p[0])},${n(p[1])} L${n(p[0] + k * 0.1)},${n(p[1] - k * 1.6)} M${n(p[0] + k)},${n(p[1])} L${n(p[0] + k * 0.7)},${n(p[1] - k * 1.1)}" stroke="${day ? "#4a6a2a" : dusk ? "#2a3440" : "#1e3444"}" stroke-width="${n(clamp(k * 0.2, 1.4, 5))}" fill="none" stroke-linecap="round"/>`; } s += tf; }
  // the house: clapboard walls, the gable, the roof, chimney; the porch; doors + windows
  const wall = day ? "#f2f0e8" : dusk ? "#a8a4b8" : "#8a9cc0", side = mix(wall, "#3a3a6a", 0.3), roof = day ? "#5a5058" : dusk ? "#3a3448" : "#2a2e48";
  { const z = H.fz, L = []; S.add([0, 3, z], fq(K, Ls, [[H.x0, 0, z], [H.x1, 0, z], [H.x1, H.eave, z], [0, H.ridge, z], [H.x0, H.eave, z]], [0, 0, -1], wall, 94520, { w: 3 }), 2);
    for (let y = 0.18; y < H.ridge; y += 0.2) { const w = y < H.eave ? H.x1 : H.x1 * (H.ridge - y) / (H.ridge - H.eave); L.push([[-w, y, z - 0.006], [w, y, z - 0.006]]); } S.add([0, 3, z - 0.01], segs3(K, L, mix(wall, "#2a2a4a", 0.35), 0.012, 0.8), 2);
    S.add([H.x0, 3, z + 4], fq(K, Ls, [[H.x0, 0, z], [H.x0, 0, z + 8], [H.x0, H.eave, z + 8], [H.x0, H.eave, z]], [-1, 0, 0], side, 94521, { w: 3 }), 2.5);
    S.add([H.x1, 3, z + 4], fq(K, Ls, [[H.x1, 0, z], [H.x1, 0, z + 8], [H.x1, H.eave, z + 8], [H.x1, H.eave, z]], [1, 0, 0], side, 94522, { w: 3 }), 2.5);
    for (const sd of [-1, 1]) S.add([sd * 1.6, 6.5, z + 4], fq(K, Ls, [[sd * (H.x1 + 0.3), H.eave - 0.15, z - 0.3], [0, H.ridge + 0.1, z - 0.3], [0, H.ridge + 0.1, z + 8.3], [sd * (H.x1 + 0.3), H.eave - 0.15, z + 8.3]], vnorm([sd * 2.2, 3, 0]), roof, 94523 + sd, { w: 3 }), 2.2);
    S.add([1.6, 7.6, z + 3], bx(K, Ls, [1.3, 6.0, z + 2.8], [1.8, 8.4, z + 3.3], "#8a4a3a", 94525), 2.1);
    S.add([0, 7.0, z - 0.32], segs3(K, [[[H.x0 - 0.3, H.eave - 0.15, z - 0.31], [0, H.ridge + 0.1, z - 0.31]], [[0, H.ridge + 0.1, z - 0.31], [H.x1 + 0.3, H.eave - 0.15, z - 0.31]]], day ? "#f4f2ea" : "#b0bcd8", 0.09, 1), 1.5);
    // windows: upstairs two (the left one lamp-lit at night until it dims: o.upLamp), downstairs one + the door under the porch
    const up = o.upLamp ?? 0, gl = (k) => mix(nt ? "#1e2a48" : day ? "#4a5a6a" : "#2a2e48", "#f0b860", k);
    S.add([0, 3, z - 0.05], winX(K, Ls, [-1.85, 3.55, z], [1, 0, 0], [0, 0, -1], 0.9, 1.4, { glow: gl(up * fk), halo: up * 0.6, blind: o.blinds ? 0.85 : 0, seed: 94530 }) + winX(K, Ls, [0.95, 3.55, z], [1, 0, 0], [0, 0, -1], 0.9, 1.4, { glow: gl(o.up2 || 0), halo: (o.up2 || 0) * 0.6, blind: o.blinds ? 0.85 : 0, seed: 94531 }), 2);
    if (o.sil != null && o.sil > 0 && o.sil < 1) { const sx = 0.95 + 0.9 * o.sil, P_ = (dx, dy) => proj(K, [sx + dx, 3.55 + dy, z - 0.03]), pts = [[-0.26, 0], [-0.24, 0.3], [-0.12, 0.38], [-0.08, 0.46], [-0.1, 0.6], [0, 0.68], [0.1, 0.6], [0.08, 0.46], [0.12, 0.38], [0.24, 0.3], [0.26, 0]].map(([a, b]) => P_(a, b)); if (pts.every(Boolean)) S.add([sx, 3.3, z - 0.03], `<clipPath id="silw"><path d="${pth([P_(-sx + 0.95, 0), P_(-sx + 1.85, 0), P_(-sx + 1.85, 1.5), P_(-sx + 0.95, 1.5)])}Z"/></clipPath><path clip-path="url(#silw)" d="${pth(pts)}Z" fill="#2a1e2a"/>`, 1.3); }
    S.add([0, 3, z - 0.05], winX(K, Ls, [-2.1, 0.95, z], [1, 0, 0], [0, 0, -1], 1.0, 1.6, { glow: gl(o.downLamp || 0), blind: o.blinds ? 0.85 : 0, seed: 94532 }), 2);
    S.add([0, 3, z - 0.04], fq(K, Ls, [[0.65, 0.55, z - 0.01], [1.6, 0.55, z - 0.01], [1.6, 2.7, z - 0.01], [0.65, 2.7, z - 0.01]], [0, 0, -1], day ? "#6a4a3a" : "#2a2a3a", 94533, { w: 2.4 }) + winX(K, Ls, [0.85, 1.6, z - 0.01], [1, 0, 0], [0, 0, -1], 0.55, 0.8, { glass: o.blinds ? "#e8d8a8" : "#2a3a5a", seed: 94534 }), 2);
    if (o.doorDark) S.add([1.1, 1.6, z - 0.05], fq(K, Ls, [[0.7, 0.55, z - 0.03], [1.55, 0.55, z - 0.03], [1.55, 2.65, z - 0.03], [0.7, 2.65, z - 0.03]], [0, 0, -1], "#14111a", 94535, { flat: true, w: 2.6 }) + fq(K, Ls, [[0.72, 0.55, z - 0.035], [1.53, 0.55, z - 0.035], [1.53, 0.9, z - 0.035], [0.72, 0.9, z - 0.035]], [0, 0, -1], "#2a2026", 94536, { flat: true, line: false }), 1.9); }   // FIX 14: the front door stands open on a dark hall
  // the porch: floor, steps, posts, rail, its roof; a swing chair, a broom
  { const [pz0, pz1] = H.porch, pf = H.pf; S.add([0, pf / 2, (pz0 + pz1) / 2], bx(K, Ls, [H.x0 - 0.1, 0, pz0], [H.x1 + 0.1, pf, pz1], day ? "#d8d0c0" : "#6a7088", 94540, { w: 2.4 }), 1.0);
    for (let i = 0; i < 3; i++) S.add([0, 0.1, pz0 - 0.15 - i * 0.28], bx(K, Ls, [-0.75, 0, pz0 - 0.3 - i * 0.28], [0.75, pf - (i + 1) * 0.16, pz0 - i * 0.28], day ? "#c8b898" : "#5a6078", 94541 + i, { w: 2 }), 0.9);
    for (const x of [H.x0, -0.85, 0.85, H.x1]) S.add([x, 1.6, pz0 + 0.1], bx(K, Ls, [x - 0.07, pf, pz0 + 0.03], [x + 0.07, 2.75, pz0 + 0.17], day ? "#f4f2ea" : "#9aa8c8", 94545 + x, { w: 2 }), 0.6);
    S.add([0, 2.85, (pz0 + pz1) / 2], bx(K, Ls, [H.x0 - 0.25, 2.75, pz0 - 0.2], [H.x1 + 0.25, 2.9, pz1], day ? "#e8e4da" : "#7a86a6", 94550, { w: 2.4 }) + fq(K, Ls, [[H.x0 - 0.3, 2.9, pz0 - 0.25], [H.x1 + 0.3, 2.9, pz0 - 0.25], [H.x1 + 0.3, 3.35, pz1], [H.x0 - 0.3, 3.35, pz1]], vnorm([0, 1, -0.4]), roof, 94551, { w: 2.4 }), 0.5);
    S.add([0, 1, pz0 + 0.1], segs3(K, [[[H.x0, pf + 0.8, pz0 + 0.1], [-0.85, pf + 0.8, pz0 + 0.1]], [[0.85, pf + 0.8, pz0 + 0.1], [H.x1, pf + 0.8, pz0 + 0.1]]], day ? "#f4f2ea" : "#9aa8c8", 0.05, 1) + segs3(K, [-2.7, -2.4, -2.1, -1.8, -1.5, -1.2, 1.2, 1.5, 1.8, 2.1, 2.4, 2.7].map((x) => [[x, pf, pz0 + 0.1], [x, pf + 0.8, pz0 + 0.1]]), day ? "#f4f2ea" : "#9aa8c8", 0.025, 1), 0.55);
    if (o.porchLamp) { const pc = o.today ? "#e8f0ff" : "#ffd890"; S.add([1.6, 2.4, 5.9], halo3(K, [1.0, 2.3, 5.85], 0.8, pc, o.porchLamp, 94552) + pool3(K, [1.0, pf + 0.01, 5.2], [1, 0, 0], [0, 0, 1], 1.4, pc, 0.45 * o.porchLamp) + `<circle cx="0" cy="0" r="0"/>`, 0.4); } }
  // the yard: a wagon + a ball by the steps (the children's, untouched in the morning)
  cardAt(S, K, Ls, [2.2, 0, 2.9], 0.0012, () => wagon(), 0, { lo: 0.7 }); S.add([2.2, 0, 2.9], floorShadow(K, [2.2, 0, 2.9], 0.5, 0.2, 0.3), 0.5);
  cardAt(S, K, Ls, [-1.6, 0, 3.0], 0.0012, () => shape(ell(0, -110, 110, 110, 16), "#c84a3a", { seed: 94560, w: 3 }) + ink(pp(-80, -170, 0, -200, 70, -150), { w: 8, col: "#f2e6c8" }), 0, { lo: 0.75 });
  // the laundry line in the neighbour's yard (S12): posts, a line, sheets that billow; o.line = x offset of the near post
  if (o.laundry) { const L = o.laundry, LH = L.h || 1.9, SH = L.sheets || [[0.12, 0.36], [0.42, 0.66], [0.72, 0.96]], LI = L.lowI ?? 0, DR = L.drop ?? 1.3; S.add([L.x, 1.2, L.z], bx(K, Ls, [L.x - 0.05, 0, L.z - 0.05], [L.x + 0.05, LH + 0.1, L.z + 0.05], "#8a7a6a", 94570) + bx(K, Ls, [L.x2 - 0.05, 0, L.z2 - 0.05], [L.x2 + 0.05, LH + 0.1, L.z2 + 0.05], "#8a7a6a", 94571) + R.ink3(K, [[L.x, LH, L.z], [(L.x + L.x2) / 2, LH - 0.1, (L.z + L.z2) / 2], [L.x2, LH, L.z2]], { w: 3, col: "#4a4a4a" }), -2);
    SH.forEach(([u0, u1], i) => { const a = lerp3([L.x, LH - 0.02, L.z], [L.x2, LH - 0.02, L.z2], u0), b = lerp3([L.x, LH - 0.02, L.z], [L.x2, LH - 0.02, L.z2], u1), lo = i === LI ? (o.lower || 0) : 0, bil = 0.12 * Math.sin(t * 1.3 + i) * (1 - lo * 0.5), sh = L.sh || 1.25, swy = (L.sway || 0) * Math.sin(2 * PI * t / (1.6 + 0.2 * i) + i * 1.9);   // draft-2: the bottom corners swing sideways (L.sway m)
      S.add(lerp3(a, b, 0.5), fq(K, Ls, [vadd(a, [0, -lo * DR, 0]), vadd(b, [0, -lo * DR, 0]), vadd(b, [0.05 + swy, -sh, bil]), vadd(a, [-0.05 + swy * 0.8, -sh - 0.05, bil])], [0, 0, -1], i === 1 ? "#e8e0f0" : "#f6f4ee", 94575 + i, { w: 2.4, cull: false }) + (lo > 0.05 ? segs3(K, [[vadd(a, [0, -lo * DR, 0]), vadd(b, [0, -lo * DR, 0])]], "#d8d4cc", 0.02, 0.8) : ""), 0); });
    if (L.basket) { cardAt(S, K, Ls, L.basket, 0.0011, basket, 0, { lo: 0.8 }); S.add(L.basket, floorShadow(K, L.basket, 0.3, 0.16, 0.3), 0.5); } }
  if (o.lantern) S.add(o.lantern, pool3(K, [o.lantern[0], 0.035, o.lantern[2] - 0.05], [1, 0, 0], [0, 0, 1], 0.9, "#ffcf7a", 0.55), 1.5);
  if (o.today) { S.add([4.6, 4, 2], segs3(K, [[[4.6, 0, 2.0], [4.6, 7.2, 2.0]], [[4.0, 6.8, 2.0], [5.2, 6.8, 2.0]]], "#3a3440", 0.16, 1) + segs3(K, [[[4.4, 6.8, 2.0], [3.0, 5.0, 7.0]], [[4.8, 6.8, 2.0], [9, 6.6, 1.0]]], "#1a1a22", 0.025, 1), -1);
    S.add([3.0, 2, 7], bx(K, Ls, [3.0, 1.7, 6.6], [3.06, 2.0, 6.85], "#8a8e96", 94590), 1);
    S.add([-1.3, 0.6, 2.2], bx(K, Ls, [-1.36, 0, 2.17], [-1.24, 0.9, 2.23], "#4a4a50", 94591) + fq(K, Ls, [[-1.5, 0.9, 2.16], [-1.1, 0.9, 2.16], [-1.1, 1.3, 2.16], [-1.5, 1.3, 2.16]], [0, 0, -1], "#5a6a58", 94592, { w: 2.4 }), 0.6); }
  castIn(K, S, Ls, o.people || []);
  s += S.out();
  if (nt) s += grade(K, Ls, "moon", o.amt ?? 0.3, []);
  if (o.today) s += `<path d="M-40,1960 L-40,1820 Q60,1730 260,1716 L560,1712 Q720,1716 800,1790 L840,1960Z" fill="#1c1e2a" stroke="${PAL.ink}" stroke-width="4"/><path d="M80,1760 Q240,1736 520,1734" stroke="#8a90a8" stroke-width="5" fill="none" opacity="0.7"/>`;
  if (o.crickets !== false && nt) s += motes(K, t, [0, 1.0, 3], [5, 0.8, 2], 14, 94580, "#e8f0a0");
  if (o.elm !== false) { const q = P3(K, [[H.x0, 0, H.fz - 0.02], [H.x1, 0, H.fz - 0.02], [H.x1, H.eave, H.fz - 0.02], [0, H.ridge, H.fz - 0.02], [H.x0, H.eave, H.fz - 0.02]]), cid = uid("dp"); s += (q ? `<clipPath id="${cid}"><path d="${pth(q)}Z"/></clipPath>` + dapple(94490, nt ? 0.2 : 0.16, cid) : "") + elmFG(t, mode, o.elm || {}); }
  return leave(s); }
function wagon() { let s = poly(pp(-300, -260, 300, -260, 280, -120, -280, -120), "#b8402e", { seed: 94600, w: 3 }) + [-200, 200].map((x, i) => shape(ell(x, -80, 80, 80, 14), "#3a2a22", { seed: 94601 + i, w: 2.6 }) + `<circle cx="${x}" cy="-80" r="20" fill="#c8a060"/>`).join(""); return s + ink(pp(300, -200, 520, -60, 560, -20), { w: 14, col: "#5a3a2a" }); }
SETS.house = house3;
// the Moore family + the two girls walking home in profile (S10a): Josiah with the lantern, Sarah, the six children
const walkers = (u, t) => { const X = lerp(-1.2, 1.4, u), Z = 0.62, ph = (k) => ((t * 0.9 + k * 0.27) % 1);
  return [{ who: "herman", side: 1, walk: ph(1), pos: [X + 1.5, 0.03, Z + 0.12] }, { who: "lena", side: 1, walk: ph(2), pos: [X + 1.0, 0.03, Z + 0.25] }, { who: "katherine", side: 1, walk: ph(3), pos: [X + 0.55, 0.03, Z - 0.05] }, { who: "josiah", side: 1, walk: ph(0), pos: [X, 0.03, Z + 0.15], prop: `<g transform="translate(139,-465) scale(0.88)">${lantern({ t, sway: 8 * Math.sin(t * 5.6) })}</g>`, near: { to: [139, -483], pose: "hold", bar: { d: 12, fill: "#3a3a40" } } },
    { who: "boyd", side: 1, walk: ph(4), pos: [X - 0.4, 0.03, Z + 0.3] }, { who: "sarah", side: 1, walk: ph(5), pos: [X - 0.85, 0.03, Z], near: { to: [104, -329] } }, { who: "ina", side: 1, walk: ph(6), pos: [X - 1.25, 0.03, Z + 0.25] }, { who: "paul", side: 1, walk: ph(7), nod: 14, pos: [X - 0.55, 0.03, Z - 0.12] }]; };
Object.assign(CAMS, {
  S07: { set: "house", from: C_([2.6, 1.5, 0.6], [-0.4, 3.2, 6], 760), to: C_([2.5, 1.5, 0.75], [-0.6, 3.4, 6], 800), o: { mode: "night", upLamp: (u) => 0.9 * (1 - ease(ramp(u, 0.45, 0.8))) } },
  S10a: { set: "house", camAt: (u) => ({ C: [lerp(-0.6, 1.4, u), 1.1, -3.4], T: [lerp(-0.4, 1.6, u), 1.15, 1.0], f3: 1150 }), o: { mode: "night", lantern: (u) => [lerp(-1.2, 1.4, u) + 0.32, 0.85, 0.77], people: walkers } },
  S12: { set: "house", from: C_([7.4, 1.5, -1.0], [-0.5, 2.6, 6.5], 1000), to: C_([6.9, 1.5, -0.4], [-0.5, 2.7, 6.5], 1060), o: { mode: "morning", blinds: true, laundry: { x: 7.9, z: 1.4, x2: 4.4, z2: 4.4 }, lower: (u) => ease(ramp(u, 0.25, 0.6)),
    people: (u) => (u > 0.3 ? [{ who: "mary", q: -0.8, pos: [5.5, 0, 1.3], lo: 0.9, e: { look: [-0.8, -0.1], brow: -0.4 * ease(ramp(u, 0.5, 0.8)), mouth: "line" }, arms: [{ to: [-120, -620 + 300 * ease(ramp(u, 0.25, 0.6))], elbow: [-150, -480], pose: "hold", bar: { d: 14, fill: "#f6f4ee" } }, "down"] }] : []) } },
  S19: { set: "house", from: C_([4.8, 1.7, -3.0], [-0.2, 1.8, 5.0], 950), to: C_([3.8, 1.7, -2.6], [-0.6, 1.8, 5.0], 1000), o: { mode: "day", blinds: true, people: (u, t) => crowd(u, t) } },
  S27: { set: "house", from: C_([1.4, 1.4, -5.0], [0.0, 3.4, 6], 950), to: C_([1.2, 1.45, -3.9], [-0.2, 3.6, 6], 1000), o: { mode: "dusk", porchLamp: 1, up2: 0.85, upLamp: 0, people: (u, t) => [{ who: "manB", side: -1, walk: (t * 0.9) % 1, pos: [lerp(3.2, -1.8, u), 0.03, 0.62], lo: 0.12 }] } },
});
function crowd(u, t) { const P = [], who = ["manA", "manB", "womanA", "womanB"]; for (let i = 0; i < 13; i++) { const x = -3.6 + (i % 7) * 1.15 + 0.3 * h2(94700, i), z = i < 7 ? 2.4 + 0.5 * h2(94701, i) : 3.4 + 0.4 * h2(94702, i), w = who[i % 4], ph = (t * 0.8 + i * 0.37) % 1;
    P.push({ who: w, side: i % 3 === 0 ? 1 : 0, q: i % 3 === 1 ? 0.7 : -0.6, walk: i % 3 === 0 ? ph : undefined, pos: [x + (i % 3 === 0 ? (u * 1.4) % 2 : 0), 0, z], e: { look: [-0.4, -0.3], mouth: i % 4 === 0 ? "open" : "line" }, lo: 0.85 }); }
  for (let i = 0; i < 4; i++) P.push({ who: i % 2 ? "manB" : "manA", back: true, pos: [0.6 + i * 0.35, EX.pf, 5.3 + 0.12 * i], lo: 0.8 });
  P.push({ who: "marshal", q: 0.7, pos: [-1.4, EX.pf, 4.3], e: { mouth: "open", brow: -0.6, look: [0.6, 0] }, arms: ["hip", { to: [200, -700], elbow: [160, -560], pose: "palm" }], lo: 0.9 }); return P; }
// ================================================================ THE CHURCH (Presbyterian, small): pews either side of an aisle, oil lamps on
// brackets, tall windows (dusk outside), the reed organ, the children in white singing on the platform, paper fans
export const CH = { x0: -3.2, x1: 3.2, z0: 0, z1: 9.0, Y: 4.4, plat: [7.0, 9.0, 0.35] };
function church3(K, t, o = {}) {
  enter(); const Rm = CH, fk = lampSlow(t, 9), lamps = [[-3.1, 2.2, 2.5], [-3.1, 2.2, 5.5], [3.1, 2.2, 2.5], [3.1, 2.2, 5.5], [0, 3.0, 8.9]];
  const Ls = [Lt("church", [0, 3.4, 5], { R: 5, k: 0.8, hot: "#ffe0a0", gr: 300, glow: 0 }), ...lamps.map((p) => Lt("church", p, { R: 1.6, k: 0.9 * fk, hot: "#ffcf7a", gr: 260 }))];
  let s = `<rect width="1080" height="1920" fill="#5a3a3a"/>`;
  s += shell(K, Ls, Rm, [{ col: "#e8d8b8", cover: "plain", wain: { h: 1.1, col: "#8a5a36", cover: "panel", rail: "#6a4028" } }, { col: "#e8d8b8", cover: "plain", wain: { h: 1.1, col: "#8a5a36", cover: "panel", rail: "#6a4028" } }, { col: "#e8d8b8", cover: "plain", wain: { h: 1.1, col: "#8a5a36", cover: "panel", rail: "#6a4028" }, holes: [[1.5, 2.6, 1.4, 3.6], [4.5, 5.6, 1.4, 3.6]] }, { col: "#e8d8b8", cover: "plain", wain: { h: 1.1, col: "#8a5a36", cover: "panel", rail: "#6a4028" }, holes: [[3.4, 4.5, 1.4, 3.6], [6.4, 7.5, 1.4, 3.6]] }], { floor: "boards", ceil: "#d8c8a8", floorCol: "#9a6a44" });
  // tall arched windows: dusk violet outside, a cross of muntins
  for (const [W, a, b] of [[2, 1.5, 2.6], [2, 4.5, 5.6], [3, 3.4, 4.5], [3, 6.4, 7.5]]) { const Fw = FrW(wallsOf(Rm)[W]); s += winView(K, Ls, Fw, a, b, 1.4, 3.6, (K2) => `<rect x="-200" y="-200" width="1500" height="2400" fill="#7a6a9a"/><rect x="-200" y="1000" width="1500" height="1400" fill="#b88a8a"/>`, { sky: "#8a7aa8" }); }
  const S = bin(K);
  // the platform at the front, the pulpit, the reed organ, the hymn board (blank pegs, no numbers)
  const [pz0, pz1, ph] = Rm.plat; S.add([0, ph / 2, 8], bx(K, Ls, [Rm.x0, 0, pz0], [Rm.x1, ph, pz1], "#8a5a36", 95000, { w: 2.4 }), 2);
  S.add([2.2, 0.8, 8.4], bx(K, Ls, [1.7, ph, 8.1], [2.7, ph + 1.1, 8.7], "#5a3422", 95001, { grain: true }) + bx(K, Ls, [1.65, ph + 1.1, 8.05], [2.75, ph + 1.15, 8.75], "#6a4028", 95002) + bx(K, Ls, [1.8, ph + 1.15, 8.6], [2.6, ph + 1.6, 8.72], "#5a3422", 95003), 0);
  decalAt(S, K, Ls, [-0.75, 2.42, Rm.z1 - 0.012], [1, 0, 0], [0, -1, 0], 0.0011, () => poly(pp(-200, 0, 200, 0, 200, 500, -200, 500), "#5a3422", { seed: 95004, w: 3 }) + [0, 1, 2].map((i) => poly(pp(-160, 60 + i * 140, 160, 60 + i * 140, 160, 150 + i * 140, -160, 150 + i * 140), "#2a1a14", { seed: 95005 + i, w: 2 })).join(""), 0.2, { lo: 0.8 });
  decalAt(S, K, Ls, [0, 3.2, Rm.z1 - 0.012], [1, 0, 0], [0, -1, 0], 0.0012, () => poly(pp(-30, 0, 30, 0, 30, 600, -30, 600), "#c9a64a", { seed: 95008, w: 2.6 }) + poly(pp(-180, 150, 180, 150, 180, 210, -180, 210), "#c9a64a", { seed: 95009, w: 2.6 }), 0.2, { lo: 0.9 });
  // the pews: two blocks of 7 rows, a back + seat + end panels each
  for (let r = 0; r < 7; r++) { const z = 1.0 + r * 0.85; for (const [a, b] of [[-3.0, -0.6], [0.6, 3.0]]) S.add([(a + b) / 2, 0.5, z], bx(K, Ls, [a, 0.42, z - 0.2], [b, 0.47, z + 0.2], "#8a5a36", 95010 + r * 3 + a) + bx(K, Ls, [a, 0.47, z - 0.22], [b, 0.95, z - 0.16], "#7a4a2a", 95011 + r * 3 + a, { grain: true }) + bx(K, Ls, [a > 0 ? a - 0.04 : b - 0.04, 0, z - 0.22], [a > 0 ? a + 0.04 : b + 0.04, 0.98, z + 0.24], "#6a4028", 95012 + r * 3 + a), 0.3); }
  // the oil lamps on their brackets (glass chimney, a warm halo), the flame flutters
  for (const bx_ of [0.75, -1.9]) { const p = [bx_, 2.05, Rm.z1 - 0.14]; cardAt(S, K, Ls, vadd(p, [0, -0.33, 0]), 0.0008, () => keroLamp({ t: t + bx_, low: 0.8 }) + ink(pp(0, 10, 0, 40, 120, 40), { w: 14, col: "#2a2220" }), -0.2, { lit: 1 }); S.add(p, halo3(K, p, 0.55, "#ffcf7a", fk, 95031), -0.5); }
  for (const p of lamps.slice(0, 4)) { cardAt(S, K, Ls, vadd(p, [p[0] < 0 ? 0.12 : -0.12, -0.35, 0]), 0.0008, () => keroLamp({ t: t + p[2], low: 0.8 }), -0.2, { lit: 1 }); S.add(p, halo3(K, p, 0.6, "#ffcf7a", fk, 95030) + pool3(K, vadd(p, [p[0] < 0 ? 0.02 : -0.02, 0.2, 0]), [0, 0, 1], [0, 1, 0], 1.1, "#ffcf7a", 0.35, "screen"), -0.5); }
  castIn(K, S, Ls, o.people || []);
  s += S.out() + grade(K, Ls, "church", o.amt ?? 0.18, []) + motes(K, t, [0, 2.2, 5], [2.4, 1.4, 3], 30, 95040, "#fff0c8");
  if (o.memory) s += `<rect width="1080" height="1920" fill="#e8c890" opacity="${ns(0.22 * o.memory)}" style="mix-blend-mode:multiply"/>` + vignette(0.55 * o.memory);
  return leave(s); }
const vignette = (k) => { const id = uid("vn"); return `<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#2a1a10" stop-opacity="0"/><stop offset="1" stop-color="#2a1a10" stop-opacity="${ns(k)}"/></radialGradient><rect width="1080" height="1920" fill="url(#${id})"/>`; };
SETS.church = church3;
// a paper fan held in a hand (design px): a fold-fan of card on a stick, fluttering
const fanProp = (t, k = 1) => { const f = [-14, 0, 14][Math.floor(t * 7) % 3]; return g(`<rect x="-65" y="-240" width="130" height="150" rx="34" fill="#f1e4c0" stroke="${PAL.ink}" stroke-width="4"/><rect x="-57" y="-232" width="114" height="134" rx="27" fill="none" stroke="#7a5230" stroke-width="3.5"/>` + ink(pp(0, -92, 0, 0), { w: 12, col: PAL.ink }) + ink(pp(0, -92, 0, 0), { w: 7, col: "#b89060" }), { r: f, sx: k, sy: k }); };
const singers = (u, t) => { const ph = CH.plat[2], kids = [["lena", -1.4, 0.25], ["herman", -0.85, 0.15], ["katherine", -0.3, 0.1], ["boyd", 0.25, -0.1], ["ina", 0.8, -0.15], ["paul", 1.3, -0.25]];
  return kids.map(([w, x, q], i) => { const op = Math.sin(t * 3.2 + i) > 0; return { who: w, wear: "sunday", q, pos: [x, ph, 7.6 + 0.25 * (i % 2)], lo: 0.95, e: { mouth: op ? "o" : "open", brow: 0.3, lid: 0.34, look: [-0.5, -0.2 + 0.1 * Math.sin(t + i)] }, tilt: 6 * Math.sin(t * 1.6 + i) }; }); };
Object.assign(CAMS, {
  // S08: from the side near the front, across the singing children to the mother in the front pew; the preacher in the back row
  S08: { split: [0.68, "S08a", "S08b"] },
  S08b: { set: "church", from: C_([0.3, 1.2, 3.4], [-1.7, 1.05, 0.9], 1000), to: C_([0.0, 1.2, 3.0], [-1.7, 1.05, 0.9], 1350), o: { people: (u, t) => [{ who: "preacher", pose: "chair", seat: 210, q: 0.2, pos: [-1.7, 0, 0.95], lo: 0.95, still: true, e: { look: [0.55, 0.05], lid: 0.3, mouth: "line" }, arms: ["lap", "lap"] }, { who: "womanA", pose: "chair", seat: 210, q: -0.3, pos: [1.5, 0, 1.85], lo: 0.9, e: { look: [-0.2, -0.3], mouth: "smile" }, front: `<g transform="translate(90,-560)">${fanProp(t + 1, 0.8)}</g>` }] } },
  S08a: { set: "church", camAt: (u) => ({ C: [lerp(-0.35, 0.3, u), 1.22, 4.0], T: [lerp(-0.1, 0.25, u), 1.2, 8.0], f3: 1050 }), o: { people: (u, t) => [...singers(u, t), { who: "sarah", wear: "sunday", pose: "chair", seat: 210, q: 0.85, pos: [0.72, 0, 1.0 + 6 * 0.85 + 0.05], lo: 1, e: { mouth: "smile", look: [-0.7, -0.3] }, arms: ["lap", { to: [110, -560], elbow: [150, -430], pose: "hold", bar: { d: 10, fill: "#8a6a3a" } }], front: `<g transform="translate(110,-560)">${fanProp(t, 0.8)}</g>` },
    { who: "josiah", wear: "sunday", pose: "chair", seat: 210, back: true, pos: [1.65, 0, 1.0 + 6 * 0.85 + 0.05], lo: 1, arms: ["lap", "lap"] },
    { who: "womanB", pose: "chair", seat: 210, back: true, pos: [-1.3, 0, 1.0 + 4 * 0.85 + 0.05], lo: 0.9, arms: ["lap", "lap"] }, { who: "manA", pose: "chair", seat: 210, back: true, pos: [-1.9, 0, 1.0 + 4 * 0.85 + 0.05], lo: 0.9, arms: ["lap", "lap"] }] } },
  S09: { set: "church", from: C_([-0.15, 1.15, 2.9], [0.05, 1.0, 5.0], 1150), to: C_([-0.1, 1.15, 3.2], [0.05, 1.0, 5.0], 1200), o: { people: (u, t) => { const tug = Math.sin(t * 9) * (u < 0.55 ? 1 : 0), laugh = ease(ramp(u, 0.45, 0.65)); return [
    { who: "sarah", wear: "sunday", q: -0.6, pos: [0.3, 0, 5.15], lo: 1, tilt: lerp(0, 10, laugh) + (u > 0.65 ? 6 * Math.sin(t * 6) : 0), e: { mouth: laugh > 0.3 ? "smile" : "line", look: [-0.6, 0.6], brow: 0.4 * laugh, lid: laugh > 0.5 ? 0.6 : 0 } },
    { who: "lena", wear: "sunday", q: 0.7, pos: [-0.42, 0, 4.95], lo: 1, e: { mouth: "open", brow: 0.6, look: [0.7, -0.6] }, armsW: [[0.14, 1.0, 5.12 + 0.015 * tug], null], armsPose: ["hold"] },
    { who: "ina", wear: "sunday", q: 0.7, pos: [-0.12, 0, 4.55], lo: 1, e: { mouth: laugh > 0.5 ? "smile" : "o", brow: 0.7, look: [0.6, -0.7] }, tilt: 8 * Math.sin(t * 4) }]; } } },
  S20a: { set: "church", from: C_([-0.9, 1.2, 2.7], [-1.6, 1.1, 0.95], 1200), to: C_([-1.2, 1.18, 2.15], [-1.6, 1.1, 0.95], 1300), o: { memory: 1, people: (u, t) => [{ who: "preacher", pose: "chair", seat: 210, q: 0.3, pos: [-1.6, 0, 0.95], lo: 0.95, still: true, e: { look: [0.5, 0.1], lid: 0.35, mouth: "line", blink: (t % 4.1) < 0.12 ? 1 : 0 }, arms: ["lap", "lap"] }] } },
});
// S13: the porch, close: Mary knocks on the screen door (her fist taps), no answer; she turns to us, a hand over her mouth
{ const G = () => figGeo("mary", castH("mary"));
  CAMS.S13 = { set: "house", from: C_([2.0, 1.5, 4.25], [0.95, 1.4, 5.9], 1150), to: C_([1.9, 1.5, 4.45], [0.95, 1.42, 5.9], 1250), o: { mode: "morning", blinds: true, crickets: false, elm: false, people: (u, t) => { const g_ = G(), turn = ease(ramp(u, 0.4, 0.8)), hk = ease(ramp(u, 0.74, 0.92)), stp = ramp(u, 0.6, 0.8);
    // FIX 16: three separate knocks (knuckles on the brown door wood, a recoil after each); FIX 5: a slower turn (0.4 s -> 1 s) with one planted pivot foot and one visible step back, the door arm lowers, ONE bent arm lifts to her mouth
    const tap = (x) => (x < 0 || x > 1 ? 0 : x < 0.4 ? ease(x / 0.4) : x < 0.6 ? lerp(1, -0.35, ease((x - 0.4) / 0.2)) : lerp(-0.35, 0, ease((x - 0.6) / 0.4))), kn = tap((u - 0.04) / 0.1) + tap((u - 0.16) / 0.1) + tap((u - 0.28) / 0.1), lowD = ease(ramp(u, 0.36, 0.52));
    const fist = [lerp(204 + 26 * kn, 150, lowD), lerp(g_.shY + 118 - 5 * kn, g_.shY + 290, lowD)], hang0 = [-62, g_.shY + 292], mouth = [14, g_.chin + 6];
    return [{ who: "mary", pos: [1.05, EX.pf, lerp(5.45, 5.37, ease(stp))], headY: -20 * ramp(lerp(0.72, 0.12, turn), 0.3, 0.72), lo: 1, armsOver: turn > 0.7, turnK: lerp(0.72, 0.12, turn), walk: stp > 0 && stp < 1 ? 0.5 * stp : undefined, noBob: true, e: { look: turn > 0.6 ? [0.1, 0.1] : [0.8, -0.2], brow: lerp(0, 0.9, turn), lid: turn > 0.6 ? -0.3 : 0, mouth: turn > 0.7 ? "o" : "line" },
      arms: [{ to: [lerp(hang0[0], mouth[0], hk), lerp(hang0[1], mouth[1], hk)], elbow: [lerp(-70, -120, hk), g_.shY + 170], pose: hk > 0.5 ? "palm" : "open" }, { to: fist, elbow: [120, g_.shY + 170], pose: kn > 0.5 || lowD < 0.2 ? "fist" : "open" }] }]; } } }; }
// ================================================================ MAIN STREET 1912 (day): the street runs along +z; the big brick store (left, 2 storeys,
// corbelled cornice, an awning, stone steps), the smaller wooden hardware store with a false front across the street, plank sidewalks,
// a hitching rail, a parked buggy, telegraph poles. o.memory = a sepia flash (S23a)
function street3(K, t, o = {}) {
  enter(); const Ls = [Lt("day", [-20, 26, -10], { R: 60, k: 1.9, glow: 0, amb: 0.3 })]; let s = skyBg("day", t, K);
  s += R.litPlane(K, Ls, [[-80, 0, -20], [80, 0, -20], [80, 0, 120], [-80, 0, 120]], [0, 1, 0], "#c8ac80", 96000, { line: false });
  for (let i = 0; i < 30; i++) { const x = -3 + 6 * h2(96001, i), z = 1 + 50 * h2(96001, i, 2), q = proj(K, [x, 0, z]); if (q) s += shape(ell(q[0], q[1], 0.5 * K.f3 / Math.max(2, toCam(K, [x, 0, z])[2]), 0.1 * K.f3 / Math.max(2, toCam(K, [x, 0, z])[2]), 8), "#a88a60", { line: false, seed: 96002 + i }); }
  for (const x of [-1.1, -0.2, 0.9, 1.8]) s += fq(K, Ls, [[x - 0.12, 0.006, -10], [x + 0.12, 0.006, -10], [x + 0.12, 0.006, 90], [x - 0.12, 0.006, 90]], [0, 1, 0], "#9a7a52", 96003 + x, { flat: true, line: false, cull: false }) + segs3(K, [[[x - 0.12, 0.008, -10], [x - 0.12, 0.008, 90]]], "#7a5a3a", 0.015, 0.6);
  const S = bin(K), walk = (x0, x1) => { const P = []; for (let z = -10; z < 90; z += 0.3) P.push([[x0, 0.26, z], [x1, 0.26, z]]); return P; };
  for (const [a, b] of [[-6, -3.6], [3.6, 6]]) { S.add([(a + b) / 2, 0.1, 30], bx(K, Ls, [a, 0, -10], [b, 0.25, 90], "#a8865a", 96010 + a, { w: 2 }), 3); S.add([(a + b) / 2, 0.27, 30], segs3(K, walk(a, b), "#6a4a30", 0.01, 0.6), 2.9); }
  // facades: [side, z0, z1, h, col, kind]; kind brick = the big store, wood = false front, plain
  const B = [[-1, 3, 15, 8.4, "#a8523a", "brick"], [-1, 15.4, 21, 4.4, "#9ab8a8", "hard"], [-1, 21.4, 30, 6.6, "#8a5a4a", "brick2"], [1, 2, 9, 5.2, "#b8c8b0", "wood"], [1, 9.4, 17, 5.5, "#c8b490", "wood"], [1, 17.4, 26, 6.8, "#b06a4a", "brick2"], [-1, 30.4, 40, 5, "#d8c8a8", "wood"], [1, 26.4, 36, 5.4, "#c8d0c0", "wood"]];
  for (const [sd, z0, z1, h, col, kind] of B) { const x = sd * 6, xb = sd * 16, nr = [-sd, 0, 0], O = sd < 0 ? [x, 0, z1] : [x, 0, z0], U = sd < 0 ? [0, 0, -1] : [0, 0, 1], W = z1 - z0;
    let f = bx(K, Ls, [Math.min(x, xb), 0, z0], [Math.max(x, xb), h, z1], col, 96020 + z0, { w: 2.6, grain: kind === "wood" || kind === "hard" });
    if (kind.startsWith("brick")) { const L = []; for (let y = 0.3; y < h; y += 0.32) L.push([[x - sd * 0.005, y, z0], [x - sd * 0.005, y, z1]]); f += segs3(K, L, mix(col, "#2a1410", 0.4), 0.008, 0.5) + bx(K, Ls, [Math.min(x, x - sd * 0.35), h - 0.6, z0 - 0.1], [Math.max(x, x - sd * 0.35), h, z1 + 0.1], mix(col, "#e8d8c0", 0.4), 96030 + z0); }
    if (kind === "wood" || kind === "hard") f += fq(K, Ls, [vadd(O, [0, h, 0]), vadd(vadd(O, U, W), [0, h, 0]), vadd(vadd(O, U, W), [0, h + 1.2, 0]), vadd(O, [0, h + 1.2, 0])].map((p) => vadd(p, nr, 0.02)), nr, col, 96040 + z0, { w: 2.4 }) + bx(K, Ls, [Math.min(x, x - sd * 0.25), h + 1.1, z0 - 0.05], [Math.max(x, x - sd * 0.25), h + 1.3, z1 + 0.05], "#f4f0e4", 96041 + z0);
    // the shop window pair + door below, the windows above; the big store gets an awning + three stone steps
    const nW = Math.max(2, Math.floor(W / 2.6)), P_ = (u, y, d) => vadd(vadd(vadd(O, U, u), [0, y, 0]), nr, d); for (let i = 0; i < nW; i++) { const u = (i + 0.5) * W / nW - 0.6; f += winX(K, Ls, vadd(vadd(O, U, u), [0, 0.5, 0]), U, nr, 1.2, 1.8, { glass: "#5a6a7a", seed: 96050 + z0 * 10 + i, y0: 0 });
      for (let k = 0; k < 5; k++) { const a = u + 0.08 + k * 0.22, hh = 0.25 + 0.2 * h2(96055, z0 * 10 + i * 5 + k); f += fq(K, Ls, [P_(a, 0.56, 0.035), P_(a + 0.17, 0.56, 0.035), P_(a + 0.17, 0.56 + hh, 0.035), P_(a, 0.56 + hh, 0.035)], nr, ["#c84a3a", "#e8c070", "#4a6a9a", "#f2e6cc", "#6a8a5a"][(k + i) % 5], 96056 + k, { w: 1.4 }); }
      f += fq(K, Ls, [P_(u + 0.1, 1.2, 0.035), P_(u + 1.1, 1.2, 0.035), P_(u + 1.1, 1.24, 0.035), P_(u + 0.1, 1.24, 0.035)], nr, "#6a4a30", 96058, { w: 1 }) + fq(K, Ls, [P_(u + 0.2, 1.24, 0.035), P_(u + 0.5, 1.24, 0.035), P_(u + 0.45, 1.5, 0.035), P_(u + 0.25, 1.5, 0.035)], nr, "#c8b8d8", 96059, { w: 1.4 }); }
    { const du = W / 2 - 0.5; f += fq(K, Ls, [P_(du, 0.26, -0.3), P_(du + 1.0, 0.26, -0.3), P_(du + 1.0, 2.5, -0.3), P_(du, 2.5, -0.3)], nr, "#2a2228", 96060 + z0, { w: 2.4 }) + fq(K, Ls, [P_(du, 0.26, 0.01), P_(du, 0.26, -0.3), P_(du, 2.5, -0.3), P_(du, 2.5, 0.01)], U.map((v) => v), mix(col, "#000000", 0.3), 96061, { w: 2, cull: false }) + fq(K, Ls, [P_(du + 0.12, 0.4, -0.29), P_(du + 0.88, 0.4, -0.29), P_(du + 0.88, 2.3, -0.29), P_(du + 0.12, 2.3, -0.29)], nr, (kind === "hard" && o.hardOpen ? mix("#5a3a28", "#120e10", o.hardOpen) : "#5a3a28"), 96062, { w: 2 }) + fq(K, Ls, [P_(du + 0.25, 1.4, -0.28), P_(du + 0.75, 1.4, -0.28), P_(du + 0.75, 2.15, -0.28), P_(du + 0.25, 2.15, -0.28)], nr, (kind === "hard" && o.hardOpen ? mix("#6a7a8a", "#120e10", o.hardOpen) : "#6a7a8a"), 96063, { w: 1.6 }); }
    if (kind !== "brick") { const N = Math.round(W / 0.5); for (let i = 0; i < N; i++) { const a = 0.1 + i * (W - 0.2) / N, b = 0.1 + (i + 1) * (W - 0.2) / N; f += fq(K, Ls, [P_(a, 2.9, 0.02), P_(b, 2.9, 0.02), P_(b, 2.45, 1.7), P_(a, 2.45, 1.7)], vnorm([nr[0], 1, nr[2]]), i % 2 ? "#f2ece0" : "#b84a3a", 96064 + i, { w: 1.4, cull: false }); }
      f += fq(K, Ls, [P_(0.1, 0.262, 0.05), P_(W - 0.1, 0.262, 0.05), P_(W - 0.1, 0.262, 1.75), P_(0.1, 0.262, 1.75)], [0, 1, 0], "#3a2a28", 96066, { flat: true, line: false, cull: false }).replace("<path", '<path opacity="0.35"'); }
    if (h > 5) for (let i = 0; i < nW; i++) { const u = (i + 0.5) * W / nW - 0.4; f += winX(K, Ls, vadd(vadd(O, U, u), [0, h > 6 ? 4.6 : 3.4, 0]), U, nr, 0.8, 1.4, { glass: "#4a5a6a", blind: 0.4, blindCol: "#e8d8b0", seed: 96070 + z0 * 10 + i }); }
    if (kind === "brick") { f += fq(K, Ls, [[x, 3.3, z0 + 0.3], [x, 3.3, z1 - 0.3], [x + 1.8, 2.7, z1 - 0.3], [x + 1.8, 2.7, z0 + 0.3]], [0.3, 1, 0], "#3a6a5a", 96090, { w: 2.4 }); for (let i = 0; i < 12; i++) f += fq(K, Ls, [[x, 3.3, z0 + 0.3 + i * (W - 0.6) / 12], [x, 3.3, z0 + 0.3 + (i + 0.5) * (W - 0.6) / 12], [x + 1.8, 2.7, z0 + 0.3 + (i + 0.5) * (W - 0.6) / 12], [x + 1.8, 2.7, z0 + 0.3 + i * (W - 0.6) / 12]], [0.3, 1, 0], "#e8e0c8", 96091 + i, { w: 1, line: false }); }
    S.add([x, h / 2, (z0 + z1) / 2], f, 5); }
  S.add([-5.1, 0.27, 9], fq(K, Ls, [[-6, 0.262, 3.3], [-6, 0.262, 14.7], [-4.0, 0.262, 14.7], [-4.0, 0.262, 3.3]], [0, 1, 0], "#3a2a28", 96099, { flat: true, line: false, cull: false }).replace("<path", '<path opacity="0.35"'), 2.95);
  for (const sd of [-1, 1]) for (let z = 4; z < 40; z += 5) S.add([sd * 3.5, 0.5, z], segs3(K, [[[sd * 3.5, 0, z], [sd * 3.5, 1.0, z]], [[sd * 3.5, 0, z + 1.6], [sd * 3.5, 1.0, z + 1.6]], [[sd * 3.5, 0.92, z], [sd * 3.5, 0.92, z + 1.6]]], "#6a4a30", 0.08, 1), 1);
  // the steps of the big store (z 8..10), the hitching rail, telegraph poles, a buggy with its horse
  for (let i = 0; i < 3; i++) S.add([-5.7 + i * 0.3, 0.3, 9], bx(K, Ls, [-6, 0.25, 7.6], [-5.6 + i * 0.3, 0.25 + 0.18 * (3 - i), 10.4], "#c8c0b0", 96100 + i), 1);
  S.add([-3.4, 0.5, 13], segs3(K, [[[-3.4, 0.95, 11], [-3.4, 0.95, 15]], [[-3.4, 0, 11], [-3.4, 0.95, 11]], [[-3.4, 0, 15], [-3.4, 0.95, 15]]], "#6a4a30", 0.08, 1), 1);
  for (let z = 6; z < 80; z += 14) S.add([3.4, 4, z], segs3(K, [[[3.4, 0, z], [3.4, 8, z]], [[2.6, 7.4, z], [4.2, 7.4, z]]], "#5a4a3a", 0.16, 1), 0);
  { const P = []; for (let z = 6; z < 66; z += 14) P.push([[2.8, 7.4, z], [2.8, 7.1, z + 7], [2.8, 7.4, z + 14]]); S.add([3, 7, 40], segs3(K, P.flatMap((p) => [[p[0], p[1]], [p[1], p[2]]]), "#2a2a2a", 0.02, 0.7), -1); }
  cardAt(S, K, Ls, [2.6, 0, 20], 0.003, () => buggy() + horse(t), 0, { lo: 0.9 }); S.add([2.6, 0, 20], floorShadow(K, [2.6, 0, 20], 1.6, 0.5, 0.3), 1);
  castIn(K, S, Ls, o.people || []);
  s += S.out();
  if (o.memory) s += `<rect width="1080" height="1920" fill="#e8c890" opacity="${ns(0.3 * o.memory)}" style="mix-blend-mode:multiply"/>` + vignette(0.6 * o.memory);
  return leave(s); }
// a horse in profile between the shafts (head toward +x), resting a hind hoof, its tail swishing
function horse(t) { const sw = Math.sin(t * 1.4) * 14, c = "#6a4630", d = "#3a2418"; let s = "";
  s += tube(pp(860, -560, 760, -380, 780, -200), [44, 30, 20], d, { seed: 96301, w: 2.6 });
  for (const [x, k] of [[900, 0], [990, 1], [1300, 0], [1380, 1]]) s += tube(pp(x, -480, x + (k ? 14 : -10), -230, x + (k ? 6 : -4), 0), [56, 34, 30], k ? d : c, { seed: 96302 + x, w: 2.6 }) + shape(pp(x - 26 + (k ? 6 : -4), -10, x + 26 + (k ? 6 : -4), -10, x + 30 + (k ? 6 : -4), 10, x - 30 + (k ? 6 : -4), 10), "#2a1a12", { seed: 96303 + x, w: 2 });
  s += shape(pp(860, -700, 1000, -760, 1300, -760, 1420, -700, 1430, -520, 1360, -450, 920, -450, 850, -520), c, { seed: 96305, w: 3.2 });
  s += tube(pp(1360, -700, 1450, -880, 1500, -980), [120, 90, 70], c, { seed: 96306, w: 3 }) + shape(pp(1460, -1040, 1530, -1060, 1680, -940, 1690, -880, 1640, -860, 1480, -900), c, { seed: 96307, w: 3 }) + shape(pp(1480, -1040, 1500, -1100, 1520, -1040), c, { seed: 96308, w: 2.4 });
  s += `<circle cx="1560" cy="-990" r="9" fill="${PAL.ink}"/>` + ink(pp(1370, -760, 1430, -900, 1470, -1010), { w: 18, col: d }) + ink(pp(1660, -900, 1600, -760, 1360, -640, 900, -600), { w: 4, col: "#2a1a12" }) + ink(pp(1000, -720, 1100, -560, 1300, -720), { w: 10, col: "#2a1a12", op: 0.8 });
  return g(s, { x: -sw * 0 }); }
function buggy() { let s = poly(pp(-380, -520, 260, -520, 300, -330, -340, -330), "#2a2a30", { seed: 96200, w: 3 }) + poly(pp(-380, -520, -300, -820, 160, -820, 230, -520), "#3a3a44", { seed: 96201, w: 3 }) + ink(pp(260, -380, 900, -60), { w: 12, col: "#5a4a3a" });
  for (const x of [-260, 200]) { s += shape(ell(x, -230, 230, 230, 24), "none", { seed: 96202 + x, w: 8, col: "#3a2a20" }).replace(/fill="none"/, 'fill="none"'); for (let k = 0; k < 8; k++) s += ink(pp(x, -230, x + 220 * Math.cos(k * PI / 4), -230 + 220 * Math.sin(k * PI / 4)), { w: 5, col: "#5a4a3a" }); }
  return s; }
SETS.street = street3;
const senatorP = (u, t, turn = 0) => { const sh = Math.sin(t * 0.8), lift = ease(ramp(Math.sin(t * 0.55 - 0.4), 0.1, 0.9));   // draft-2: the weight shifts foot to foot (0.05 m, a lean), the fist lifts and falls
  return { who: "senator", pos: [-5.0 + 0.05 * sh, 0.79, 9.2], tilt: 2.5 * sh, lo: 1, turnK: lerp(0.42, 0.95, turn), turnDir: -1, e: { look: [0.8, 0.1], brow: -0.3, mouth: "line" }, arms: ["hip", { to: [60, -470 - 90 * lift], elbow: [120, -430 - 40 * lift], pose: "fist" }] }; };
Object.assign(CAMS, {
  S23a: { set: "street", camAt: (u) => ({ C: [lerp(-2.6, -2.9, u), 1.45, lerp(6.1, 6.5, u)], T: [-4.6, 1.75, 10.4], f3: 1000 }), o: { memory: 1, people: (u, t) => [senatorP(u, t)] } },
  S23b: { set: "street", from: C_([-1.8, 1.5, 11.0], [-4.7, 1.3, 16.2], 1000), to: C_([-2.0, 1.5, 11.6], [-4.7, 1.3, 16.2], 1080), o: { people: (u, t) => { const poke = Math.max(0, Math.sin(t * 7)) * (u > 0.2 ? 1 : 0.3); return [
    { who: "manA", q: 0.6, pos: [-4.8, 0.27, 14.3], lo: 1, e: { mouth: Math.sin(t * 8) > 0 ? "open" : "line", brow: -0.8, look: [0.7, 0] }, arms: ["fist", { to: [180 + 60 * poke, -560], elbow: [120, -470], pose: "point" }] },
    { who: "manB", q: -0.6, pos: [-4.2, 0.27, 14.8], lo: 1, tilt: -6 * poke, e: { mouth: "open", brow: -0.5, look: [-0.7, 0] }, arms: ["hip", "hip"] },
    { who: "womanA", q: 0.4, pos: [-5.3, 0.27, 15.4], lo: 0.95, e: { mouth: "line", brow: 0.5, look: [0.6, 0] }, arms: [{ to: [40, -560], elbow: [90, -460], pose: "palm" }, "down"] },
    { who: "manB", q: 0.2, pos: [-4.6, 0.27, 18.6], lo: 0.9, e: { mouth: Math.sin(t * 6 + 1) > 0 ? "open" : "line", brow: -0.6, look: [-0.4, 0] }, arms: [{ to: [-160, -600], elbow: [-120, -480], pose: "fist" }, "down"] },
    { who: "womanB", q: -0.3, pos: [-5.1, 0.27, 19.2], lo: 0.9, e: { mouth: "line", look: [0.6, 0] } }, { who: "manA", q: -0.5, pos: [-4.1, 0.27, 19.4], lo: 0.9, e: { mouth: "open", brow: -0.7, look: [-0.7, 0] }, arms: ["hip", "down"] },
    { ...senatorP(u, t, ease(ramp(u, 0.45, 0.8))), pos: [-4.4, 0.27, 25] }]; } } },
});
// ================================================================ 2D PAINTED INSERTS (second half): the depot, the table, the courthouse door, the track,
// the prairie from above, the modern ceiling. All in design px on the 1080x1920 frame.
// a side-view 1912 steam train facing LEFT, origin = rail level at the pilot's tip: 4-6-0 locomotive (pilot, smokebox, boiler, stack, domes,
// cab), tender, then o.cars coaches (clerestory roof, a row of windows: lit k, the shape at o.shapeAt = [car, window])
function train2(o = {}) { const { t = 0, cars = 2, lit = 0.8, night = true, roll = 0 } = o, body = night ? "#2a3850" : "#2a2a30", trim = night ? "#4a5a6a" : "#5a5a60", wh = (x, r) => { let s = shape(ell(x, -r - 10, r, r, 20), "#1a1a22", { seed: 97000 + x, w: 3 }) + `<circle cx="${n(x)}" cy="${n(-r - 10)}" r="${n(r * 0.7)}" fill="none" stroke="${trim}" stroke-width="4"/>`; for (let k = 0; k < 6; k++) { const a = roll + k * PI / 3; s += ink(pp(x, -r - 10, x + r * 0.7 * Math.cos(a), -r - 10 + r * 0.7 * Math.sin(a)), { w: 4, col: trim }); } return s; };
  let s = poly(pp(0, -10, 90, -10, 90, -130), "#3a3a44", { seed: 97010, w: 3 });
  s += poly(pp(80, -150, 560, -150, 560, -330, 80, -330), body, { seed: 97011, w: 3.4 }) + shape(ell(84, -240, 34, 92, 12), mix(body, "#ffffff", 0.08), { seed: 97012, w: 3 });
  s += poly(pp(130, -330, 180, -330, 196, -460, 114, -460), body, { seed: 97013, w: 3 }) + shape(ell(260, -340, 44, 30, 10), body, { seed: 97014, w: 3 }) + shape(ell(380, -340, 40, 26, 10), body, { seed: 97015, w: 3 });
  s += poly(pp(560, -120, 760, -120, 760, -500, 540, -500, 540, -470, 560, -460), body, { seed: 97016, w: 3.4 }) + poly(pp(590, -440, 660, -440, 660, -360, 590, -360), night ? mix("#2a3a5a", "#ffcf7a", lit * 0.8) : "#8a9aa8", { seed: 97017, w: 2.4 });
  s += `<circle cx="64" cy="-300" r="22" fill="${night ? "#fff0b0" : "#e8e0c0"}" stroke="${PAL.ink}" stroke-width="3"/>`;
  s += wh(170, 34) + wh(300, 72) + wh(450, 72) + wh(600, 72) + ink(pp(300, -82, 600, -82), { w: 10, col: trim });
  s += poly(pp(780, -110, 1180, -110, 1180, -360, 780, -360), body, { seed: 97020, w: 3.4 }) + wh(860, 40) + wh(1100, 40);
  for (let c = 0; c < cars; c++) { const x0 = 1210 + c * 1060, x1 = x0 + 1020; s += poly(pp(x0, -110, x1, -110, x1, -480, x0, -480), night ? "#34405e" : "#5a2a22", { seed: 97030 + c, w: 3.4 }) + poly(pp(x0 + 20, -480, x1 - 20, -480, x1 - 60, -540, x0 + 60, -540), night ? "#1a2030" : "#3a2018", { seed: 97031 + c, w: 3 }) + wh(x0 + 120, 38) + wh(x0 + 220, 38) + wh(x1 - 220, 38) + wh(x1 - 120, 38);
    for (let w = 0; w < 9; w++) { const wx = x0 + 90 + w * 96, k = (o.dark && o.dark(c, w)) ? 0 : lit; s += poly(pp(wx, -400, wx + 60, -400, wx + 60, -300, wx, -300), night ? mix("#2a3a5a", "#ffd890", k) : "#c8d8e0", { seed: 97040 + c * 10 + w, w: 2.2 });
      if (o.shapeAt && o.shapeAt[0] === c && o.shapeAt[1] === w) s += shape(pp(wx + 8, -300, wx + 12, -340, wx + 22, -352, wx + 18, -362, wx + 4, -366, wx + 56, -366, wx + 42, -362, wx + 38, -352, wx + 48, -340, wx + 52, -300), "#1a1824", { seed: 97060, w: 1.6 }) + poly(pp(wx + 2, -362, wx + 58, -362, wx + 50, -372, wx + 10, -372), "#1a1824", { seed: 97061, w: 1.4 }); }
    s += poly(pp(x1, -150, x1 + 40, -150, x1 + 40, -440, x1, -440), "#1a1a22", { seed: 97050 + c, w: 2 }); }
  return s; }
// steam puffs (from the stack, drifting back), k = density
const steam = (x, y, t, k = 1, col = "#e8e8f0", seed = 97100) => { let s = ""; for (let i = 0; i < 9; i++) { const a = ((t * 0.7 + i / 9) % 1), r = 40 + 160 * a; s += shape(ell(x + a * 520 + 40 * Math.sin(i * 2.1), y - a * 300 - 30 * h2(seed, i), r, r * 0.75, 14), col, { seed: seed + i, w: 2, col: mix(col, "#5a5a6a", 0.35) }).replace("<path", `<path opacity="${ns(k * (1 - a) * 0.9)}"`); } return s; };
const planks2 = (y0, y1, col, seed, vp = 540) => { let s = poly(pp(-80, y0, 1160, y0, 1160, y1, -80, y1), col, { seed, w: 3 }); for (let i = 0; i < 9; i++) { const y = y0 + (y1 - y0) * Math.pow(i / 9, 1.6); s += ink(pp(-80, y, 1160, y), { w: 3 + i * 0.6, col: mix(col, "#1a1218", 0.5), op: 0.8 }); } for (let i = -8; i <= 8; i++) s += ink(pp(vp + i * 60, y0, vp + i * 260, y1), { w: 2, col: mix(col, "#1a1218", 0.35), op: 0.45 }); return s; };
// the depot: board-and-batten wall with a deep eave on brackets, a bay window, a bench, a baggage cart, milk cans
function depotBack(mode, y, seed = 97200) { const day = mode !== "night", wall = day ? "#c8a060" : "#56688e", trim = day ? "#6a3a2a" : "#2a3048"; let s = poly(pp(-80, y - 760, 1160, y - 760, 1160, y, -80, y), wall, { seed, w: 3 });
  for (let x = -60; x < 1160; x += 48) s += ink(pp(x, y - 740, x, y), { w: 5, col: mix(wall, "#1a1218", 0.35) });
  s += poly(pp(-80, y - 800, 1160, y - 800, 1160, y - 720, -80, y - 720), trim, { seed: seed + 1, w: 3 }) + [100, 420, 740, 1060].map((x, i) => poly(pp(x, y - 720, x + 30, y - 720, x + 30, y - 640, x + 10, y - 600), trim, { seed: seed + 2 + i, w: 2.4 })).join("");
  s += poly(pp(380, y - 560, 700, y - 560, 700, y - 160, 380, y - 160), day ? "#8a9aa8" : mix("#2a3a5a", "#ffcf7a", 0.75), { seed: seed + 8, w: 3 }) + ink(pp(540, y - 560, 540, y - 160), { w: 8, col: trim }) + ink(pp(380, y - 360, 700, y - 360), { w: 8, col: trim }) + poly(pp(360, y - 160, 720, y - 160, 720, y - 130, 360, y - 130), trim, { seed: seed + 9, w: 2.4 });
  if (!day) s += pool(540, y - 300, 380, 300, "#ffcf7a", 0.45);
  s += poly(pp(780, y - 150, 1040, y - 150, 1040, y - 130, 780, y - 130), "#5a3a2a", { seed: seed + 10, w: 2.4 }) + ink(pp(800, y - 130, 800, y), { w: 8 }) + ink(pp(1020, y - 130, 1020, y), { w: 8 }) + poly(pp(780, y - 280, 1040, y - 280, 1040, y - 250, 780, y - 250), "#5a3a2a", { seed: seed + 11, w: 2 });
  for (const x of [130, 200]) s += poly(pp(x - 30, y, x + 30, y, x + 26, y - 130, x + 14, y - 150, x - 14, y - 150, x - 26, y - 130), day ? "#b8c0c0" : "#5a6a80", { seed: seed + x, w: 2.4 }) + ink(pp(x - 26, y - 90, x + 26, y - 90), { w: 4 });
  return s; }
// a passenger coach in side view (origin = rail level at its left end; 2400 long): clerestory roof with vents, paired
// arched windows over a belt rail, panelled sides, an end platform with steps + a grab iron, two four-wheel bogies with
// 150 px wheels, a truss rod. o.win(i) returns extra svg drawn inside window i (a head behind the glass); o.night
function coachSide(o = {}) { const L = 2400, nt = !!o.night, body = nt ? "#263a34" : "#2e4a3c", trim = nt ? "#8a7a4a" : "#c8a85a", gl = o.glass || (nt ? "#f0c070" : "#c8d4dc"); let s = "";
  // truss rod + queen posts under the floor
  s += ink(pp(260, -250, 700, -150, L - 700, -150, L - 260, -250), { w: 7, col: "#1a1a20" }) + [700, L - 700].map((x) => ink(pp(x, -250, x, -150), { w: 9, col: "#1a1a20" })).join("");
  // body, belt rail, lower panels
  s += poly(pp(0, -250, L, -250, L, -1000, 0, -1000), body, { seed: 97900, w: 3.4 }) + poly(pp(0, -640, L, -640, L, -600, 0, -600), mix(body, "#000000", 0.25), { seed: 97901, w: 2.4 }) + ink(pp(0, -622, L, -622), { w: 4, col: trim, op: 0.8 });
  for (let x = 60; x < L; x += 120) s += ink(pp(x, -580, x, -270), { w: 2.4, col: mix(body, "#000000", 0.4), op: 0.8 });
  // the roof: a low arc, the raised clerestory strip with its vents
  s += shape(pp(-30, -1000, L + 30, -1000, L + 10, -1050, L - 120, -1080, 120, -1080, -10, -1050), "#3a3a40", { seed: 97902, w: 3 }) + poly(pp(160, -1080, L - 160, -1080, L - 190, -1170, 190, -1170), "#46464e", { seed: 97903, w: 3 });
  for (let i = 0; i < 8; i++) { const x = 300 + i * (L - 600) / 7; s += poly(pp(x - 40, -1105, x + 40, -1105, x + 40, -1150, x - 40, -1150), "#c8b88a", { seed: 97904 + i, w: 2 }); }
  // paired arched windows (each 120 wide, 20 apart = 260 per pair)
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const x = 170 + i * 360 + j * 140, idx = i * 2 + j, W = `M${x},-660 L${x},-860 Q${x + 60},-920 ${x + 120},-860 L${x + 120},-660Z`;
    s += `<path d="${W}" fill="${trim}" stroke="${PAL.ink}" stroke-width="10" stroke-linejoin="round"/><path d="${W}" fill="${gl}" transform="translate(${x + 60},-760) scale(0.86) translate(${-x - 60},760)"/>`;
    if (o.win) { const c = uid("cw"); s += `<clipPath id="${c}"><path d="${W}" transform="translate(${x + 60},-760) scale(0.86) translate(${-x - 60},760)"/></clipPath><g clip-path="url(#${c})">${o.win(idx, x + 60, -760) || ""}</g>`; }
    s += `<path d="M${x + 14},-700 L${x + 40},-850" stroke="#ffffff" stroke-width="5" opacity="0.4"/>`; }
  // the end platform: floor, the end door, steps down, the grab iron
  s += poly(pp(L, -250, L + 220, -250, L + 220, -290, L, -290), "#2a2a30", { seed: 97910, w: 2.6 }) + poly(pp(L - 10, -300, L + 30, -300, L + 30, -900, L - 10, -900), mix(body, "#000000", 0.2), { seed: 97911, w: 2.4 });
  for (let i = 0; i < 3; i++) s += poly(pp(L + 60 + i * 20, -250 + i * 70, L + 220, -250 + i * 70, L + 220, -230 + i * 70, L + 60 + i * 20, -230 + i * 70), "#3a3a44", { seed: 97912 + i, w: 2.2 }) + ink(pp(L + 220, -250 + i * 70, L + 220, -180 + i * 70), { w: 4, col: "#1a1a20" });
  s += ink(pp(L + 200, -300, L + 200, -880), { w: 12, col: "#1a1a20" }) + ink(pp(L + 200, -300, L + 200, -880), { w: 6, col: "#b8a060" }) + ink(pp(L + 30, -560, L + 220, -560), { w: 8, col: "#1a1a20" });
  // bogies: a frame with springs and two 150 px wheels each
  for (const bx_ of [420, L - 420]) { s += poly(pp(bx_ - 230, -230, bx_ + 230, -230, bx_ + 210, -140, bx_ - 210, -140), "#1e1e26", { seed: 97920 + bx_, w: 2.6 }) + [-1, 1].map((k) => `<path d="M${bx_ + k * 40},-225 l0,70" stroke="#5a5a64" stroke-width="10" stroke-dasharray="6 6"/>`).join("");
    for (const k of [-1, 1]) { const wx = bx_ + k * 130, rr = o.roll || 0; s += shape(ell(wx, -75, 75, 75, 20), "#1a1a22", { seed: 97925 + wx, w: 3 }) + `<circle cx="${wx}" cy="-75" r="52" fill="none" stroke="#4a4a56" stroke-width="5"/>` + [0, 1, 2, 3, 4, 5].map((q) => ink(pp(wx, -75, wx + 52 * Math.cos(rr + q * PI / 3), -75 + 52 * Math.sin(rr + q * PI / 3)), { w: 4, col: "#4a4a56" })).join(""); } }
  return s; }
// S20b (v2): dawn at the depot, close on one coach window: his head behind the glass, steam rolling along the wheels; the
// coach slides 300 px out to the left; ahead of it, at the frame's left, the engine's plume climbs into the dawn
function depotDawn(t, o = {}) { const u = o.u ?? 0; let s = vgrad(["#4a4a7a", "#8a7aa0", "#d8a0a0", "#f4c8a0", "#f8dcb0"]);
  s += shape(ell(860, 380, 70, 70, 20), "#fff0c8", { line: false }) + pool(860, 380, 400, 300, "#ffd8a0", 0.5);
  s += poly(pp(-80, 520, 1160, 500, 1160, 600, -80, 600), "#6a5a7a", { seed: 97300, line: false });
  { let pl = ""; for (let i = 0; i < 9; i++) { const a = ((t * 0.5 + i / 9) % 1); pl += `<ellipse cx="${n(60 + a * 260 + 40 * Math.sin(i))}" cy="${n(520 - a * 420)}" rx="${n(50 + 110 * a)}" ry="${n(40 + 80 * a)}" fill="#f0e8f0" opacity="${ns(0.75 * (1 - a * 0.8))}"/>`; } s += `<g style="filter:blur(3px)">${pl}</g>`; }
  const slide = 300 * ease(ramp(u, 0.15, 1)), cx = -760 - slide, wy = 1480;
  // draft-3: the preacher gets a neck and shoulders (his head floated in the window with a gap above the coat): neck from the collar into the skull, the coat over its base
  const head_ = (idx, x, y) => { if (idx !== 7) return ""; const k_ = 150 / (2.15 * 60), pk = HD.preacher, nk = pk.hw * 0.46, sk_ = pk.sk || SK, hd_ = head("preacher", { turn: 0.35, look: [0.5, 0.1], lid: 0.35, mouth: "line" });
    const neckO = { base: { x: x + 6, y: y + 100 }, head: { x: x + 6, y: y - 30 }, rot: 0, scale: k_, jaw: pk.hh * 0.62, wTop: nk * 0.9 * k_, wBot: nk * 1.05 * k_, skin: sk_, skinS: mix(sk_, "#5a2a50", 0.4), lw: 3 }, coat = [[x - 24, y + 62], [x + 36, y + 62], [x + 80, y + 100], [x + 80, y + 160], [x - 80, y + 160], [x - 80, y + 100]];
    if (HC.on) HC.rec.push({ kind: "window", who: "preacher", tag: HC.tag, T: { x: x + 6, y: y - 30, r: 0, sx: k_ }, cur: HC.cur, neck: neckO, torso: coat, pose: "window" });
    return `<rect x="${x - 80}" y="${y - 160}" width="160" height="300" fill="#a89080"/>` + attachedNeck(neckO) + poly(pp(...coat.flat()), "#2a2228", { seed: 97350, w: 2 }) + poly(pp(x - 24, y + 62, x + 6, y + 96, x + 36, y + 62, x + 22, y + 60, x + 6, y + 80, x - 10, y + 60), "#f2eee4", { seed: 97351, w: 1.6 })
      + g(hd_, { x: x + 6, y: y - 30, sx: k_, sy: k_ }); };
  s += g(coachSide({ win: head_, roll: -slide / 75, glass: "#d8dce4" }), { x: cx, y: wy, sx: 1, sy: 1 });
  s += `<rect x="0" y="${wy - 900}" width="1080" height="660" fill="#ffd8b0" opacity="0.08" style="mix-blend-mode:screen"/>`;
  s += poly(pp(-80, wy, 1160, wy, 1160, wy + 30, -80, wy + 30), "#5a4a50", { seed: 97301, w: 2 }) + ink(pp(-80, wy + 12, 1160, wy + 12), { w: 6, col: "#c8b8b0" });
  s += steam(cx + 900, wy - 60, t, 1, "#f4eef4") + steam(cx + 1900, wy - 40, t + 1.3, 0.8, "#f4eef4");
  s += planks2(wy + 30, 1980, "#8a6a5a", 97302);
  return s + `<rect width="1080" height="1920" fill="#ffd8b0" opacity="0.1" style="mix-blend-mode:screen"/>`; }
const depotProps = (t) => poly(pp(700, 1700, 1040, 1700, 1040, 1740, 700, 1740), "#6a4a30", { seed: 97310, w: 3 }) + [740, 1000].map((x) => shape(ell(x, 1790, 52, 52, 14), "#3a2a20", { seed: 97311 + x, w: 3 })).join("") + poly(pp(760, 1540, 960, 1540, 960, 1700, 760, 1700), "#b89a6a", { seed: 97312, w: 3 }) + ink(pp(760, 1620, 960, 1620), { w: 4 }) + ink(pp(1040, 1720, 1120, 1640), { w: 10, col: "#5a3a2a" });
// S26 (v2): the depot platform at night, low. The coach (clerestory, paired arched windows, end platform with steps and a
// grab iron, a four-wheel bogie, a truss rod) stands at the left; the boot comes down onto its iron step (y 1100), then is
// planted on the planks at y 1690 heel first, dust puffing; the trouser bends at the knee (about y 580) and tapers to the
// ankle with a lamp rim. Planks across with gaps and nail heads; a 300 px warm lamp pool; a soft contact ellipse.
function depotNight(t, o = {}) { const u = o.u ?? 0; let s = vgrad(["#1e3260", "#2a4676", "#3a5a8a"]);
  s += depotBack("night", 1250);
  s += poly(pp(940, 300, 970, 300, 970, 1260, 940, 1260), "#2a2a3a", { seed: 97400, w: 3 }) + shape(ell(955, 290, 50, 60, 12), "#fff0b0", { seed: 97401, w: 3 }) + halo(955, 290, 260, "#ffcf7a", 1.2 * lampFlick(t, 5));
  const go = ease(ramp(u, 0.52, 1)), cx = 470 - 2400 - 900 * ramp(u, 0.5, 1);   // draft-2: the train pulls away from u 0.52 (was 0.58)
  s += g(coachSide({ night: true, roll: -go * 30 }), { x: cx, y: 1300 }) + (go > 0 ? steam(cx + 2300, 1260, t, 1 - go * 0.5, "#c8d0e0") : "");
  // planks running across, gaps every 150-170 px (closer = wider apart), nail heads
  s += poly(pp(-80, 1300, 1160, 1300, 1160, 1990, -80, 1990), "#6e6a84", { seed: 97402, w: 3 });
  { let y = 1300, i = 0; while (y < 1990) { const gp = lerp(60, 170, (y - 1300) / 690); s += ink(pp(-80, y, 1160, y), { w: 4, col: "#2a2638", op: 0.9 }); for (let x = 60 + (i % 2) * 120; x < 1080; x += 260) s += `<circle cx="${x}" cy="${n(y + gp * 0.5)}" r="${n(2 + 3 * (y - 1300) / 690)}" fill="#3a3648"/><circle cx="${x + 18}" cy="${n(y + gp * 0.5)}" r="${n(2 + 3 * (y - 1300) / 690)}" fill="#3a3648"/>`; y += gp; i++; } }
  const gid = uid("lp"); s += `<radialGradient id="${gid}"><stop offset="0" stop-color="#ffcf7a" stop-opacity="0.55"/><stop offset="0.6" stop-color="#ffcf7a" stop-opacity="0.2"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient><ellipse cx="560" cy="1700" rx="300" ry="160" fill="url(#${gid})" style="mix-blend-mode:screen"/>`;
  if (!o.hide) { const SY = 1128, m = ease(ramp(u, 0.2, 0.5)), mx = ease(ramp(u, 0.24, 0.5)), d2 = m, heel = Math.sin(PI * ramp(u, 0.2, 0.5)), d = 1;   // FIX 11: the sole bears weight on the carriage step (u 0-0.2), rolls off its edge with the heel up, the knee bends, then heel + toe plant on the planks
    if (u < 0.52) s += poly(pp(-80, SY + 2, 700, SY + 2, 700, SY + 40, -80, SY + 40), "#3a342e", { seed: 97430, w: 3.4 }) + poly(pp(40, SY + 40, 120, SY + 40, 140, 1260, 60, 1260), "#2a2622", { seed: 97431, w: 2.6 }) + poly(pp(520, SY + 40, 600, SY + 40, 620, 1260, 540, 1260), "#2a2622", { seed: 97432, w: 2.6 }) + ink(pp(-60, SY + 6, 690, SY + 6), { w: 4, col: "#6a645a", op: 0.8 });
    const by = lerp(SY, 1690, m), bx_ = lerp(330, 500, mx), sc = 1.45, ky = Math.min(580, by - 760), kx = bx_ - 90 - 0.14 * (by - 230 * sc - ky) - 150 * Math.sin(PI * ramp(u, 0.2, 0.5));
    // the contact shadow: a soft ellipse, 1.15 x the sole
    if (d2 > 0.6) s += `<ellipse cx="${n(bx_ + 10)}" cy="${n(by + 22)}" rx="${n(0.575 * 340 * sc * (d2 > 0 ? 1 : 0.7))}" ry="${n(26 * sc)}" fill="#0e0c18" opacity="${ns(d2 > 0 ? 0.5 * d2 : 0.35)}" style="filter:blur(6px)"/>`;
    // the trouser: thigh from out of frame, the knee bent ~25 deg, the shin tilted 8 deg, 270 -> 215 px, creases + a lamp rim
    const ax = bx_ - 90, ay = by - 230 * sc, hs = d2 > 0.95 ? 9 * Math.sin(t * 2.1) * ramp(u, 0.52, 0.6) : 0, P = pp(kx - 0.62 * (ky + 80) + hs * 0.5, -80, kx - 0.3 * (ky + 80) * 0.5 + hs * 0.8, ky - 0.5 * (ky + 80) * 0.5, kx + hs, ky, (kx + ax) / 2 + hs * 0.6, (ky + ay) / 2, ax, ay);   // draft-2: the trouser sways after the boot lands
    s += tube(P, [290, 280, 270, 245, 215], "#1e1c28", { seed: 97420, w: 3.6 });
    s += [[-30, 40], [10, 70], [-60, 90]].map(([dx, dy], i) => `<path d="M${n(kx + dx - 50)},${n(ky + dy)} L${n(kx + dx + 70)},${n(ky + dy - 30 - 8 * i)} L${n(kx + dx + 20)},${n(ky + dy + 12)}Z" fill="#0c0a14" opacity="0.6"/>`).join("") + fine(pp(ax - 90, ay - 30, ax, ay - 60, ax + 90, ay - 30), { w: 3, col: "#0c0a14", op: 0.8 });
    s += ink(pp(kx + 130, ky - 60, kx + 135, ky + 20, (kx + ax) / 2 + 120, (ky + ay) / 2, ax + 105, ay), { w: 3, col: "#c9a86a", op: 0.9 });
    s += g(boot({ lift: heel * 0.55, leg: 30, rim: 1.2, mud: 1, warm: 0.6 }), { x: bx_, y: by, sx: sc, sy: sc });
    if (d2 > 0.85) { const k = ramp(u, 0.48, 0.62); for (let i = 0; i < 9; i++) s += `<circle cx="${n(bx_ - 200 + i * 55 + 30 * k * (i - 4))}" cy="${n(by - 10 - 40 * k * Math.sin(i))}" r="${n(6 + 8 * k)}" fill="#a89a8a" opacity="${ns(0.6 * (1 - k))}"/>`; } }
  return s; }
// a simple hand seen from above (fingers up), one silhouette: thumb + three soft lobes; side -1 mirrors
const handTop = (col, side = 1) => g(shape(pp(-40, 0, -44, -40, -78, -66, -90, -92, -74, -104, -48, -88, -50, -130, -44, -178, -24, -190, -4, -182, 14, -190, 34, -180, 46, -140, 46, -96, 42, -40, 38, 0), col, { seed: 97500 + side, w: 3 }), { sx: side, sy: 1 });
const sleeve = (x0, y0, x1, y1, col = "#1e1c28", cuff = "#f0ece0") => tube(pp(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2 + 20, x1, y1), [120, 100, 86], col, { seed: 97510 + x0, w: 3 }) + shape(ell(x1, y1, 50, 20, 10), cuff, { seed: 97511 + x0, w: 2.4 });
// S21: a table in lamplight, from over his shoulder: his hands on a blank paper, the pen; he pushes it away; his head's shadow shakes no
function tableClose(t, o = {}) { const u = o.u ?? 0, k = 1 + 0.12 * u; let s = `<rect width="1080" height="1920" fill="#2a1c18"/>`, w = "";
  w += poly(pp(-200, 300, 1280, 300, 1280, 2200, -200, 2200), "#7a4a2e", { seed: 97600, w: 3 }) + grain(-200, 300, 1480, 1900, { seed: 97601, ang: 0.08 });
  w += pool(160, 520, 900, 700, "#ffcf7a", 0.7) + g(keroLamp({ t, low: 0.9 }), { x: 140, y: 760, sx: 1.6, sy: 1.6 });
  const push = ease(ramp(u, 0.42, 0.62)), back = ease(ramp(u, 0.66, 0.8)), px = 560 + 120 * push, py = 1180 - 420 * push, rot = -4 - 10 * push;
  w += g(poly(pp(-250, -330, 250, -330, 250, 330, -250, 330), "#f2ead6", { seed: 97602, w: 3 }) + Array.from({ length: 10 }, (_, i) => ink(pp(-200, -250 + i * 55, 200, -250 + i * 55), { w: 2, col: "#a8b0c8", op: 0.5 })).join(""), { x: px, y: py, r: rot });
  w += g(shape(ell(10, 26, 170, 10, 10), "#1a0e0a", { line: false }).replace("<path", '<path opacity="0.4"') + ink(pp(-160, 0, 160, 0), { w: 16, col: "#1a1a22" }) + shape(ell(160, 0, 14, 8, 8), "#c8a040", { line: false }), { x: 860, y: 1640, r: 30 });
  // FIX 18: the shadow's head shakes "no" on "took it back" (u 0.78-0.93): a turn of the head on its neck + a sway, clearly visible; the hands GRIP the sheet's lower corners
  // (palm under the edge, four fingers curled over it), the elbows bend out through the push, the hands let go on "took" (u 0.79) and slide back in
  const shA = ramp(u, 0.78, 0.93), shk = 34 * Math.sin(2 * PI * 2.5 * shA) * Math.sin(PI * shA), hsx = 1 - 0.16 * Math.abs(shk) / 34;
  w += `<g opacity="0.5"><path d="M${n(340 + shk * 0.3)},2000 L${n(360 + shk * 0.3)},1480 Q${n(400 + shk * 0.4)},1330 ${n(560 + shk * 0.5)},1300 Q${n(720 + shk * 0.4)},1330 ${n(760 + shk * 0.3)},1480 L${n(780 + shk * 0.3)},2000Z" fill="#5a3a22"/><g transform="translate(${n(560 + shk * 0.8)},1230) rotate(${n(shk * 0.5)}) translate(0,-120) scale(${ns(hsx)},1)"><ellipse cx="0" cy="0" rx="120" ry="150" fill="#5a3a22"/><ellipse cx="-138" cy="10" rx="44" ry="66" fill="#5a3a22"/><ellipse cx="138" cy="10" rx="44" ry="66" fill="#5a3a22"/><rect x="-60" y="120" width="120" height="110" fill="#5a3a22"/></g></g>`;
  { const rad = rot * PI / 180, cs = Math.cos(rad), sn = Math.sin(rad), cor = (lx, ly) => [px + lx * cs - ly * sn, py + lx * sn + ly * cs], rel = u >= 0.79, bk = ease(ramp(u, 0.79, 0.95));
    for (const sd of [-1, 1]) { const Gw = cor(sd * 170, 480), Ow = [sd < 0 ? 440 : 800, 1480], wr = rel ? [lerp(Gw[0], Ow[0], bk), lerp(Gw[1], Ow[1], bk)] : Gw, S0 = [sd < 0 ? 200 : 980, 2100], elb = sd * (40 + 110 * Math.sin(PI * push) * (1 - bk)) * (rel ? 1 : 1);
      const mx = (S0[0] + wr[0]) / 2 + elb, my = (S0[1] + wr[1]) / 2 + 20;
      w += tube(pp(S0[0], S0[1], mx, my, wr[0], wr[1] + 10), [120, 100, 86], "#1e1c28", { seed: 97510 + S0[0], w: 3 }) + shape(ell(wr[0], wr[1] + 10, 50, 20, 10), "#f0ece0", { seed: 97511 + S0[0], w: 2.4 });
      if (rel) w += g(handTop(SK, sd < 0 ? 1 : -1), { x: wr[0], y: wr[1] });
      else w += g(shape(pp(-54, 0, -58, -70, -40, -124, 40, -124, 58, -70, 54, 0), SK, { seed: 97520 + sd, w: 3 }) + [-39, -13, 13, 39].map((x, i) => shape(pp(x - 12, -108, x - 13, -160, x - 6, -172, x + 6, -172, x + 13, -160, x + 12, -108), SK, { seed: 97522 + i + sd * 7, w: 2.6 }) + ink(pp(x - 8, -150, x + 8, -150), { w: 2, col: mix(SK, "#7a3a50", 0.5), op: 0.6 })).join("") + shape(ell(-sd * 64, -86, 17, 34, 10), SK, { seed: 97530 + sd, w: 2.6 }), { x: wr[0], y: wr[1], r: rot * 0.6 }); } }
  s += g(w, { x: 540 - 540 * k, y: 960 - 960 * k, sx: k, sy: k });
  return s + vignette(0.6); }
// S22: the courthouse hall from inside: the tall double doors swing open on white daylight; he walks out small, his long shadow back to us
function courtDoor(t, o = {}) { const u = o.u ?? 0; let s = `<rect width="1080" height="1920" fill="#3a2418"/>`;
  s += poly(pp(-80, 1250, 1160, 1250, 1160, 1980, -80, 1980), "#6a4a3a", { seed: 97700, w: 3 }); for (let i = 0; i < 10; i++) { const y = 1250 + 730 * Math.pow(i / 10, 1.5); s += ink(pp(-80, y, 1160, y), { w: 3, col: "#3a2418", op: 0.7 }); } for (let i = -6; i <= 6; i++) s += ink(pp(540 + i * 70, 1250, 540 + i * 280, 1980), { w: 3, col: "#3a2418", op: 0.6 });
  s += poly(pp(-80, 300, 1160, 300, 1160, 1250, -80, 1250), "#8a6a4a", { seed: 97701, w: 3 }) + poly(pp(-80, 900, 1160, 900, 1160, 1250, -80, 1250), "#5a3a26", { seed: 97702, w: 3 }) + grain(-80, 900, 1240, 350, { seed: 97703 });
  const op = ease(ramp(u, 0, 0.3)); s += poly(pp(300, 420, 780, 420, 780, 1250, 300, 1250), "#fff8e0", { seed: 97704, w: 4 }) + poly(pp(300, 1000, 780, 1000, 780, 1250, 300, 1250), "#f0e0b0", { seed: 97705, line: false }) + poly(pp(380, 1000, 700, 1000, 660, 1080, 420, 1080), "#e8d8b0", { seed: 97706, line: false });
  s += poly(pp(300, 300, 780, 300, 780, 420, 300, 420), "#f0e8c8", { seed: 97707, w: 3 }) + ink(pp(540, 300, 540, 420), { w: 8, col: "#5a3a26" });
  for (const sd of [-1, 1]) { const hx = sd < 0 ? 300 : 780, w_ = 240 * (1 - op * 0.82); s += poly(pp(hx, 420, hx - sd * w_, 420 - 40 * op, hx - sd * w_, 1250 + 40 * op, hx, 1250), "#4a2c1c", { seed: 97708 + sd, w: 3.4 }) + (w_ > 80 ? poly(pp(hx - sd * w_ * 0.2, 520, hx - sd * w_ * 0.8, 520, hx - sd * w_ * 0.8, 860, hx - sd * w_ * 0.2, 860), "#5a3a26", { seed: 97710 + sd, w: 2 }) : ""); }
  s += `<path d="M300,1250 L780,1250 L1160,1980 L-80,1980Z" fill="#fff4d0" opacity="${ns(0.45 * op)}" style="mix-blend-mode:screen"/>` + halo(540, 840, 700, "#fff4d0", 0.8 * op);
  if (!o.hide) { const w2 = ramp(u, 0.22, 0.99), sc = lerp(0.62, 0.3, w2), fy = lerp(1560, 1120, w2);   // FIX 15: steady pace, alternating plants + arm swing, the last stride carries him past the sill (y 1250) into the light
    s += `<path d="M${n(540 - 50 * sc)},${n(fy)} L${n(540 + 50 * sc)},${n(fy)} L${n(600)},1980 L${n(480)},1980Z" fill="#2a1810" opacity="0.6"/>` + g(cast("preacher", { back: true, walk: w2 > 0 ? (w2 * 2.6) % 1 : 0, stride: w2 > 0 ? 10 : 0, armSw: 30, armBend: 10, noBob: false }), { x: 540, y: fy, sx: sc, sy: sc }); }
  return s; }
// S24b: the railroad track in moonlight, from between the rails: ties, gravel, the poles and wires, the moon, prairie grass
function trackMoon(t, o = {}) { const u = o.u ?? 0, k = 1 + 0.1 * u, hy = 1000; let s = vgrad(["#16234a", "#1e3260", "#2e4a7a", "#4a6a96"]), w = "";
  for (let i = 0; i < 70; i++) w += `<circle cx="${n(h2(97800, i) * 1080)}" cy="${n(h2(97800, i, 2) * 900)}" r="${n(1.5 + 2 * h2(97800, i, 3))}" fill="#e8eeff" opacity="${ns(0.5 + 0.4 * Math.sin(t * 2 + i))}"/>`;
  w += shape(ell(300, 520, 70, 70, 20), "#f4f6ff", { seed: 97801, w: 2 }) + halo(300, 520, 360, "#cfe4ff", 1);
  w += poly(pp(-200, hy, 1280, hy, 1280, 2100, -200, 2100), "#2a4a5a", { seed: 97802, line: false }) + poly(pp(500, hy, 580, hy, 1200, 2100, -120, 2100), "#4a5468", { seed: 97803, line: false });
  for (let i = 0; i < 26; i++) { const a = Math.pow(i / 26, 2.2), y = hy + 1100 * a, hw = 40 + 760 * a; w += poly(pp(540 - hw, y, 540 + hw, y, 540 + hw, y + 6 + 50 * a, 540 - hw, y + 6 + 50 * a), "#3a2e2e", { seed: 97810 + i, w: 1 + 2 * a }); }
  for (const sd of [-1, 1]) w += ink(pp(540 + sd * 14, hy, 540 + sd * 520, 2100), { w: 16, col: "#2a2a34" }) + ink(pp(540 + sd * 12, hy, 540 + sd * 505, 2100), { w: 5, col: "#cfe0ff", op: 0.85 });
  for (let i = 0; i < 6; i++) { const a = Math.pow((i + 0.6) / 6, 2), x = 600 + 760 * a, y = hy + 1000 * a, h = 40 + 900 * a; w += ink(pp(x, y, x, y - h), { w: 2 + 14 * a, col: "#1a1a2a" }) + ink(pp(x - 60 * a - 6, y - h * 0.92, x + 60 * a + 6, y - h * 0.92), { w: 2 + 8 * a, col: "#1a1a2a" }); }
  w += ink(pp(605, hy - 40, 700, hy - 70, 820, hy - 140, 1000, hy - 360, 1240, hy - 900), { w: 2, col: "#1a1a2a", op: 0.8 });
  for (let i = 0; i < 90; i++) { const sd = i % 2 ? 1 : -1, a = h2(97820, i), x = 540 + sd * (160 + 600 * a + 200 * h2(97820, i, 2)), y = hy + 60 + 860 * a; w += ink(pp(x, y, x + 10 * Math.sin(t * 1.4 + i), y - 30 - 60 * a), { w: 3 + 3 * a, col: "#1e3a48" }); }
  s += g(w, { x: 540 - 540 * k, y: 960 - 960 * k, sx: k, sy: k });
  return s; }
// S25 (v2): the night prairie seen 30 degrees down, 3/4: the line runs from lower left to the horizon at upper right; the
// train (engine + 3 coaches, 620 px) runs up it with lit windows, a headlamp and a 300 px plume; three towns along the line
// (5-7 lit windows each, an elevator or a spire) go dark one after the other as it passes. Grass as streaks.
function prairie(t, o = {}) { const u = o.u ?? 0, hy = 560;
  let s = `<linearGradient id="pr_sky" x1="0" y1="0" x2="0" y2="${hy}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1c2450"/><stop offset="1" stop-color="#3d4a80"/></linearGradient><rect width="1080" height="${hy + 4}" fill="url(#pr_sky)"/>`;
  for (let i = 0; i < 50; i++) s += `<circle cx="${n(h2(97800, i) * 1080)}" cy="${n(h2(97800, i, 2) * (hy - 60))}" r="${n(1.3 + 1.8 * h2(97800, i, 3))}" fill="#e8eeff" opacity="0.8"/>`;
  s += shape(ell(200, 170, 44, 44, 18), "#f4f6ff", { seed: 97801, w: 2 }) + pool(200, 170, 200, 200, "#cfe4ff", 0.3);
  for (const [cx, cy, w] of [[640, 220, 260], [900, 380, 180]]) { let c = ""; for (let i = 0; i < 5; i++) c += `<ellipse cx="${n(cx + (i - 2) * w * 0.28)}" cy="${n(cy - (i % 2) * 14)}" rx="${n(w * 0.24)}" ry="${n(w * 0.08)}" fill="#4a5688"/>`; s += `<g opacity="0.5" style="filter:blur(3px)">${c}</g>`; }
  s += `<linearGradient id="pr_gr" x1="0" y1="${hy}" x2="0" y2="1920" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#34466a"/><stop offset="1" stop-color="#3a5868"/></linearGradient><rect y="${hy}" width="1080" height="${1920 - hy}" fill="url(#pr_gr)"/>` + ink(pp(-20, hy, 1100, hy), { w: 3, col: "#4a5a88" });
  // grass: streaks, shorter toward the horizon
  for (let i = 0; i < 260; i++) { const y = hy + 10 + Math.pow(h2(97810, i), 1.6) * (1920 - hy), x = h2(97810, i, 2) * 1120 - 20, L = 6 + 60 * (y - hy) / (1920 - hy), a = -0.12 + 0.1 * h2(97810, i, 3) + 0.05 * Math.sin(t * 1.6 + i * 0.7); s += `<path d="M${n(x)},${n(y)} l${n(L)},${n(L * a)}" stroke="${i % 3 ? "#3a5a68" : "#1e3040"}" stroke-width="${n(1 + 3 * (y - hy) / (1920 - hy))}" stroke-linecap="round" opacity="0.8"/>`; }
  // the line: centre C(s) from (-80,1560) (s 0) to (1000,600) (s 1); gauge narrows with distance
  const C = (q) => { const k = Math.pow(q, 0.75); return [lerp(-80, 1100, k), lerp(1300, 640, k)]; }, G = (q) => lerp(90, 8, Math.pow(q, 0.75)), nrm = [0.49, 0.87];
  { let ties = ""; for (let q = 0; q < 1; q += 0.012) { const [x, y] = C(q), g_ = G(q); ties += `<path d="M${n(x - nrm[0] * g_ * 0.8)},${n(y - nrm[1] * g_ * 0.8)} L${n(x + nrm[0] * g_ * 0.8)},${n(y + nrm[1] * g_ * 0.8)}" stroke="#3a3040" stroke-width="${n(2 + 8 * (1 - q))}"/>`; } s += ties;
    for (const sd of [-0.5, 0.5]) { const P = []; for (let q = 0; q <= 1; q += 0.02) { const [x, y] = C(q), g_ = G(q); P.push([x + sd * nrm[0] * g_, y + sd * nrm[1] * g_]); } s += `<path d="${pth(P)}" stroke="#a8b4d8" stroke-width="6" fill="none"/>`; } }
  // the towns along the line: a few houses, a grain elevator or a spire, lit windows that go dark in turn
  const towns = [[0.2, 1, 1.0, "elev", 0.2], [0.52, -1, 0.62, "spire", 0.48], [0.86, -1, 0.42, "elev", 0.76]];
  for (const [q, side, k, kind, tq] of towns) { const [cx, cy] = C(q), ox = cx + side * 0.49 * 420 * k, oy = cy + side * 0.87 * 420 * k + (side < 0 ? 60 * k : 0), dark = ramp(u, tq, tq + 0.12); let tw = "";
    for (let i = 0; i < 5; i++) { const bx = ox + (i - 2) * 90 * k, bh = (90 + 50 * h2(97820, q * 100 + i)) * k, bw = 70 * k; tw += poly(pp(bx - bw / 2, oy, bx + bw / 2, oy, bx + bw / 2, oy - bh, bx, oy - bh - 40 * k, bx - bw / 2, oy - bh), "#1e2440", { seed: 97821 + i, w: 2.4 }); }
    if (kind === "elev") tw += poly(pp(ox + 230 * k, oy, ox + 310 * k, oy, ox + 310 * k, oy - 420 * k, ox + 270 * k, oy - 480 * k, ox + 230 * k, oy - 420 * k), "#242a48", { seed: 97830, w: 2.6 }) + poly(pp(ox + 310 * k, oy, ox + 380 * k, oy, ox + 380 * k, oy - 220 * k, ox + 310 * k, oy - 260 * k), "#1e2440", { seed: 97831, w: 2.4 });
    else tw += poly(pp(ox - 300 * k, oy, ox - 220 * k, oy, ox - 220 * k, oy - 220 * k, ox - 260 * k, oy - 420 * k, ox - 300 * k, oy - 220 * k), "#242a48", { seed: 97832, w: 2.6 });
    const nwin = 5 + Math.round(2 * h2(97840, q * 10)); for (let i = 0; i < nwin; i++) { const on = dark < (i + 1) / nwin ? 1 : 0, wx = ox + (i - nwin / 2) * 62 * k + 18 * k, wy = oy - (40 + 30 * (i % 2)) * k, ws = lerp(20, 26, k); tw += `<rect x="${n(wx)}" y="${n(wy - ws)}" width="${n(ws)}" height="${n(ws)}" fill="${on ? "#f0b860" : "#2a2e48"}" stroke="${PAL.ink}" stroke-width="2"/>` + (on ? pool(wx + ws / 2, wy - ws / 2, ws * 2.2, ws * 2, "#ffcf7a", 0.35) : ""); }
    s += tw; }
  // the train: engine + 3 coaches running up the line (flipped so the engine leads to the upper right), plume trailing
  const q0 = lerp(0.04, 0.93, u), [tx, ty] = C(q0), sc = lerp(0.3, 0.1, q0), ang = -27;   // draft-2: the train crosses the whole line, bigger at the start
  s += g(g(train2({ t, cars: 3, lit: 0.9, roll: t * 6 }), { sx: -sc, sy: sc }), { x: tx, y: ty, r: ang });
  { const hx = tx + 6, hy_ = ty - 70 * sc; s += pool(hx + 160, hy_ - 120, 260, 120, "#fff0c0", 0.35) + `<circle cx="${n(hx)}" cy="${n(hy_)}" r="${n(14 * sc / 0.3)}" fill="#fff4d0"/>`;
    let pl = ""; for (let i = 0; i < 8; i++) { const a = ((t * 0.6 + i / 8) % 1); pl += `<ellipse cx="${n(tx - 40 * sc - a * 300 * 0.75)}" cy="${n(ty - 520 * sc + a * 300 * 0.66 - 40 * Math.sin(a * 3))}" rx="${n(20 + 70 * a)}" ry="${n(14 + 40 * a)}" fill="#c8d0e8" opacity="${ns(0.6 * (1 - a))}"/>`; } s += `<g style="filter:blur(2px)">${pl}</g>`; }
  return s + vignette(0.35); }
// S28 (v2): the modern bedroom ceiling seen from the pillow, built from below: the NEAR edge of the ceiling is the top of
// the frame; the far wall sits at the bottom (the top of its window, the blind, the curtain rail: the stripes' source); the
// side walls come in from the lower corners. THE LOFT HATCH (near edge wider) in its trim, a ring pull, two hinges, a pull
// cord with a toggle that sways; a pendant shade from below. Late in the shot one side of the lid sinks: a black slot.
function ceiling(t, o = {}) { const u = o.u ?? 0, k = 1 + 0.06 * u; let w = "";
  const WL = "#3e4870", WR = "#48527c", FW = "#363e66";
  w += vgrad(["#525e86", "#5e6a92", "#6a769e", "#5e6a90"]);
  // the side walls (from the lower corners) and the far wall (y 1650 down)
  w += poly(pp(-40, 860, 0, 900, 180, 1650, 180, 1980, -40, 1980), WL, { seed: 97940, w: 3 }) + poly(pp(1120, 860, 1080, 900, 900, 1650, 900, 1980, 1120, 1980), WR, { seed: 97941, w: 3 });
  w += poly(pp(180, 1650, 900, 1650, 900, 1980, 180, 1980), FW, { seed: 97942, w: 3 }) + ink(pp(180, 1650, 900, 1650), { w: 5, col: "#c8d2ea", op: 0.6 });
  // the far window's top 300 px: the curtain rail, the frame, the blind (slats) with the streetlight behind it
  w += poly(pp(330, 1720, 750, 1720, 750, 1980, 330, 1980), "#dfe8ff", { seed: 97943, w: 3 }) + Array.from({ length: 9 }, (_, i) => `<rect x="334" y="${1724 + i * 28}" width="412" height="18" fill="#9aa6c8"/>`).join("") + poly(pp(312, 1704, 768, 1704, 768, 1722, 312, 1722), "#e8ecf4", { seed: 97944, w: 2.6 });
  w += ink(pp(250, 1688, 830, 1688), { w: 9, col: "#2a2e40" }) + [250, 830].map((x) => `<circle cx="${x}" cy="1688" r="11" fill="#8a8e9a" stroke="${PAL.ink}" stroke-width="3"/>`).join("") + [270, 300, 780, 810].map((x) => `<path d="M${x},1690 L${x - 6},1980" stroke="#6a5a7a" stroke-width="22" opacity="0.9"/>`).join("");
  // the blind's stripes of streetlight fanning up across the ceiling from the window
  for (let i = 0; i < 8; i++) { const x0 = 350 + i * 50, x1 = -260 + i * 220; w += `<path d="M${x0},1690 L${x0 + 22},1690 L${x1 + 120},-40 L${x1},-40Z" fill="#dfe8ff" opacity="0.13" style="mix-blend-mode:screen"/>`; }
  // a hairline plaster crack; the pendant shade from below (a ring with the bulb inside)
  w += ink(pp(120, 300, 170, 360, 160, 420, 220, 500, 230, 560), { w: 2, col: "#4a5270", op: 0.8 });
  { const cx = 560, cy = 1330; w += ink(pp(cx, 1250, cx, cy - 60), { w: 4, col: "#2a2e40" }) + shape(ell(cx, cy, 130, 112, 24), "#c8cede", { seed: 97945, w: 3.4 }) + shape(ell(cx, cy, 96, 82, 20), "#6a7090", { seed: 97946, w: 2.6 }) + shape(ell(cx, cy, 44, 40, 14), "#f4f0dc", { seed: 97947, w: 2.4 }) + `<circle cx="${cx - 12}" cy="${cy - 10}" r="12" fill="#ffffff"/>` + ""; }
  if (!o.hide) { const cy = 800, h = 380, T = cy - h / 2, B = cy + h / 2, tw = 700 / 2, bw = 560 / 2, tr = 40, sink = 34 * ease(ramp(u, 0.58, 0.9)), dk = ease(ramp(u, 0.58, 0.72)), ntw = tw * (1 - 0.06 * sink / 34);   // FIX 34: the lid pivots a few degrees on its far hinges: its near edge moves down and narrows (foreshortening), the black slot is what that edge uncovers
    // the trim (40 px), the lid (near edge wider), its panel line
    w += poly(pp(540 - tw - tr, T - tr, 540 + tw + tr, T - tr, 540 + bw + tr * 0.8, B + tr * 0.8, 540 - bw - tr * 0.8, B + tr * 0.8), "#c8d0e2", { seed: 97953, w: 3.4 }) + ink(pp(540 - tw - tr + 6, T - tr + 8, 540 + tw + tr - 6, T - tr + 8), { w: 4, col: "#ffffff", op: 0.6 });
    if (sink > 0.3) w += poly(pp(540 - tw, T, 540 + tw, T, 540 + bw, B, 540 - bw, B), "#0a0a1e", { seed: 97955, w: 2 }).replace("<path", `<path opacity="${ns(dk)}"`);
    w += poly(pp(540 - ntw, T + sink, 540 + ntw, T + sink, 540 + bw, B, 540 - bw, B), "#76829e", { seed: 97954, w: 3.4 }) + poly(pp(540 - ntw + 40, T + sink + 34 * (1 - sink / 60), 540 + ntw - 40, T + sink + 34 * (1 - sink / 60), 540 + bw - 32, B - 28, 540 - bw + 32, B - 28), "#808ca8", { seed: 97956, w: 1.8 }) + (sink > 0.5 ? ink(pp(540 - ntw, T + sink + 2, 540 + ntw, T + sink + 2), { w: 3, col: "#a8b4cc", op: 0.7 }) : "");
    // two hinges on the far edge, a ring pull on the near side, the pull cord + its toggle swaying toward the camera
    w += [-150, 150].map((dx) => poly(pp(540 + dx - 34, B - 6, 540 + dx + 34, B - 6, 540 + dx + 34, B + 16, 540 + dx - 34, B + 16), "#5a5e6a", { seed: 97960 + dx, w: 2.4 }) + `<circle cx="${540 + dx}" cy="${B + 5}" r="5" fill="#2a2e3a"/>`).join("");
    const kick = u > 0.58 ? 22 * Math.sin((u - 0.58) * 38) * Math.exp(-(u - 0.58) * 6) : 0, sw = 6 * Math.sin(t * 1.3) + kick, rx = 540 - 0.5 * sink * 0, ry = T + 60 + sink;
    w += `<ellipse cx="${rx}" cy="${ry}" rx="30" ry="24" fill="none" stroke="${PAL.ink}" stroke-width="10"/><ellipse cx="${rx}" cy="${ry}" rx="30" ry="24" fill="none" stroke="#b8a070" stroke-width="5"/>`;
    w += ink(pp(rx, ry + 24, rx + sw * 0.5, ry + 80, rx + sw, ry + 120), { w: 5, col: "#f4f4f0" }) + shape(ell(rx + sw, ry + 132, 11, 16, 10), "#f4f4f0", { seed: 97962, w: 2.4 });
    // a cobweb in the trim's corner
    { const cx = 540 + tw + tr - 4, cy_ = T - tr + 4; w += [0, 1, 2, 3].map((i) => ink(pp(cx, cy_, cx - 90 * Math.cos(i * 0.45), cy_ + 90 * Math.sin(i * 0.45 + 0.2)), { w: 1.4, col: "#dfe6f4", op: 0.7 })).join("") + [30, 55, 80].map((r) => `<path d="M${cx - r},${cy_ + 4} Q${cx - r * 0.7},${cy_ + r * 0.5} ${cx - r * 0.2},${cy_ + r * 0.98}" stroke="#dfe6f4" stroke-width="1.4" fill="none" opacity="0.6"/>`).join(""); } }
  return g(w, { x: 540 - 540 * k, y: 960 - 960 * k, sx: k, sy: k }) + vignette(0.4); }
Object.assign(CLOSE, { depotDawn, depotNight, table: tableClose, court: courtDoor, track: trackMoon, prairie, ceiling });
Object.assign(CAMS, { S20b: { set: "depotDawn" }, S26: { set: "depotNight" }, S21: { set: "table" }, S22: { set: "court" }, S24: { split: [1.01, "S24a", "S24b"] }, S24b: { set: "track" }, S25: { split: [0.28, "S24b", "S25p"] }, S25p: { set: "prairie" },   // FIX 24: the Kansas bedroom holds through all of L26 (to "With an axe."); the tracks start with L27 (S25)
   S28: { set: "ceiling" } });
// ================================================================ THE SHEET DATA: the props board, what a stranger would call each shot (A14),
// the sets in each light, and what the measuring pass hides to find the subject
function propBoard() { let s = `<rect width="1080" height="1920" fill="#e8dcc4"/>` + grain(0, 0, 1080, 1920, { seed: 98000, ang: 0.05 });
  // one prop per cell (4 x 6 cells of 270 x 320; THE AXE takes the whole left column), nothing overlaps; no lettering
  const CW = 270, CH_ = 320, cell = (c, r, svg, k = 1, dy = 0) => { const cx = c * CW + CW / 2, cy = r * CH_ + CH_ - 40 + dy; return `<rect x="${c * CW + 8}" y="${r * CH_ + 8}" width="${CW - 16}" height="${CH_ - 16}" rx="14" fill="#f2e8d4" stroke="#c8b898" stroke-width="3"/>` + shape(ell(cx, cy + 6, 100 * k, 12 * k, 12), "#8a7a60", { line: false }).replace("<path", '<path opacity="0.3"') + g(svg, { x: cx, y: cy, sx: k, sy: k }); };
  const hatch = (st) => { const lift = st > 0 ? 30 : 0; let h = poly(pp(-150, -260, 150, -260, 130, -40, -130, -40), "#6e78a2", { seed: 98010 + st, w: 3 }) + poly(pp(-120, -240, 120, -240, 104, -60 - lift, -104, -60 - lift), "#646e98", { seed: 98011 + st, w: 3 });
    if (lift) h += poly(pp(-100, -60 - lift, 100, -60 - lift, 104, -60, -104, -60), "#0a0a1e", { seed: 98012, w: 2 });
    if (st > 1) for (let i = 0; i < 4; i++) { const x = -54 + i * 36, y = -60 - lift + 10; h += shape(pp(x - 16, y - 26, x + 16, y - 26, x + 17, y + 20, x, y + 36, x - 17, y + 20), "#3a2a22", { seed: 98013 + i, w: 2.4 }); }
    return h + [-1, 1].map((k) => poly(pp(k * 60 - 22, -250, k * 60 + 22, -250, k * 60 + 22, -236, k * 60 - 22, -236), "#5a5e6a", { seed: 98020 + k, w: 2 })).join(""); };
  const coachStep = () => { let c = poly(pp(-140, -300, 140, -300, 140, -270, -140, -270), "#2a2a30", { seed: 98030, w: 3 }); for (let i = 0; i < 3; i++) c += poly(pp(-100 + i * 20, -240 + i * 80, 120, -240 + i * 80, 120, -220 + i * 80, -100 + i * 20, -220 + i * 80), "#3a3a44", { seed: 98031 + i, w: 2.4 }); return c + ink(pp(120, -270, 120, -60), { w: 5, col: "#1a1a20" }) + ink(pp(-120, -270, -120, -10), { w: 12, col: "#1a1a20" }) + ink(pp(-120, -270, -120, -10), { w: 6, col: "#b8a060" }); };
  const mirrorDress = () => poly(pp(-120, -440, 120, -440, 120, -100, -120, -100), "#6a4028", { seed: 98040, w: 3 }) + poly(pp(-100, -420, 100, -420, 100, -120, -100, -120), "#9aaccc", { seed: 98041, w: 2 }) + ink(pp(-110, -100, -110, 0), { w: 12, col: "#5a3420" }) + ink(pp(110, -100, 110, 0), { w: 12, col: "#5a3420" }) + g(dress({ col: "#5a3a60", dr: 1 }), { y: -440, sx: 0.36, sy: 0.3 });
  s += `<rect x="8" y="8" width="${CW - 16}" height="${2 * CH_ - 16}" rx="14" fill="#f2e8d4" stroke="#c8b898" stroke-width="3"/>` + g(axe({ shine: 0.7 }), { x: CW / 2 + 20, y: 2 * CH_ - 90, r: 180, sx: 0.42, sy: 0.42 });
  s += cell(1, 0, g(lantern({ t: 1.2 }), { y: -330 }), 0.62) + cell(2, 0, keroLamp({ t: 2, low: 0.5 }), 0.48) + cell(3, 0, boot({ leg: 120, rim: 1, mud: 1 }), 0.6);
  s += cell(1, 1, basin({ t: 1 }), 0.5) + cell(2, 1, bacon(), 0.6) + cell(3, 1, rabbit(), 0.8);
  s += cell(0, 2, feltHat(), 0.7) + cell(1, 2, mirrorDress(), 0.62) + cell(2, 2, glove("open", 1), 0.62) + cell(3, 2, glove("grip", 1), 0.62);
  s += cell(0, 3, hatch(0), 0.8) + cell(1, 3, hatch(1), 0.8) + cell(2, 3, hatch(2), 0.8) + cell(3, 3, coachStep(), 0.8);
  s += cell(0, 4, teddy(), 0.5) + cell(1, 4, toyHorse(), 0.42) + cell(2, 4, g(wallClock({ t: 3 }), { y: -560 }), 0.36) + cell(3, 4, g(photoFrame({ kind: 1 }), { y: -150 }), 0.6);
  s += cell(0, 5, g(fly(1.3), { y: -60, sx: 4, sy: 4 }), 1) + cell(1, 5, fanProp(0.1, 1), 0.9) + cell(2, 5, `<path d="M-70,0 Q-96,-110 -64,-230 Q-50,-300 -56,-420 L56,-420 Q50,-300 64,-230 Q96,-110 70,0Z" fill="#dfe8f4" opacity="0.6" stroke="${PAL.ink}" stroke-width="5"/>` + ink(pp(-48, -380, -40, -260, -70, -120), { w: 8, col: "#ffffff", op: 0.8 }), 0.6) + cell(3, 5, g(ember(1, 0.8), { y: -120 }), 1);
  return s; }
Object.assign(READ_AS, {
  S01a: "a dark man crouched in an attic, lamp light coming up through the floor, his boot in front", S01b: "a mother tucking children into bed by lamplight", S02a: "the attic again, the light below goes out",
  S03a: "four children asleep in iron beds, moonlight", S03b: "two girls asleep in a bed downstairs", S04a: "a ceiling hatch in a closet lifts, gloved fingers", S04b: "a gloved hand takes the glass off a lamp and turns it down",
  S05: "a dark shape in a bedroom mirror, then a dress thrown over it", S06: "someone small in bed, a sheet pulled over the head", S07: "a white house at night, an upstairs window goes dark",
  S08: "children in white singing in a small church; a man watching from the back row", S09: "two girls tug a mother's sleeve in church, she laughs yes", S10a: "a family walking home at night with a lantern",
  S10b: "a father locks the front door; the stairs go up into the dark", S11: "a boot on attic boards in the dark, an ember glows", S12: "a neighbour woman in the morning looks over her laundry at the silent house",
  S13: "an old woman knocks on a door, then covers her mouth", S14: "a man opens the front door into a dim hall", S15a: "a man in a doorway drops his hat", S15b: "a bed with two small shapes under a sheet, an axe at the foot",
  S16: "the marshal climbs the stairs", S17: "a kitchen table with a plate and a bowl, morning", S18: "an axe head on the floor next to a slab of bacon, a fly", S19: "a crowd of townspeople outside the house, the marshal shouting",
  S20a: "the man from the back row, remembered (sepia)", S20b: "a train leaves at dawn, a small figure at a window", S21: "hands push a paper away under a lamp, a head shakes no",
  S22: "a man walks out of big doors into bright daylight", S23a: "a well-dressed man on the steps of a brick store (memory)", S23a2: "a man with a moustache walks along a plank sidewalk and into a small hardware store (memory)", S23b: "townspeople arguing on a main street", S24: "another bedroom with a dress over the mirror, then a railroad track in moonlight",
  S25: "a night train crossing the prairie, town lights going out", S26: "a heavy boot steps down onto a station platform at night", S27: "the same house today at dusk, porch light on", S28: "a bedroom ceiling hatch at night, its edge goes dark",
});
SET_VIEWS.push(["attic-lamp-below", "S01a", 0.5, 1.0], ["attic-lamp-out", "S11", 0.5, 30], ["kids-room-lamp", "S01b", 0.2, 3], ["kids-room-moon", "S03a", 0.5, 8], ["parents-room-lamp-low", "S05", 0.1, 20, { shape: 0, fling: 0 }], ["kansas-room", "S24a", 0.5, 79],
  ["down-room-night", "S03b", 0.5, 9], ["down-room-morning", "S15a", 0.1, 50], ["hall-night", "S10b2", 0.5, 36], ["hall-morning", "S14", 0.2, 47], ["closet", "S04a", 0.2, 11], ["kitchen-morning", "S17", 0.5, 56],
  ["house-night", "S07", 0.1, 27], ["house-morning", "S12", 0.1, 39, { people: [] }], ["house-day", "S19", 0.5, 62, { people: [] }], ["house-dusk-today", "S27", 0.5, 95, { people: [] }], ["church-lamps", "S08a", 0.5, 30, { people: [] }], ["church-memory", "S20a", 0.5, 66],
  ["street-day", "S23b", 0.5, 75, { people: [] }], ["street-memory", "S23a", 0.5, 72, { people: [] }], ["depot-dawn", "S20b", 0.5, 67], ["depot-night", "S26", 0.9, 89, { hide: true }], ["table-lamp", "S21", 0.2, 69], ["courthouse-door", "S22", 0.2, 73],
  ["track-moon", "S24b", 0.5, 80], ["prairie-night", "S25", 0.5, 84], ["ceiling-today", "S28", 0.1, 98], ["lamp-close", "S04b", 0.2, 12], ["sheet-close", "S06", 0.1, 24], ["floor-close", "S18", 0.5, 58]);
export const HIDE = { S01a: { hide: true }, S05: { shape: 0, fling: 0, dressOn: false }, S06: { sheetA: 0, sleepA: [], rabbitA: null }, S15b: { sheet: 0, axe: false, sleepers: [] }, S26: { hide: true }, S28: { hide: true } };
VL.HIDE = HIDE;
// ================================================================ v2 CAMERAS (Fable r1 item 2): each set from the shot's read sentence, sized by A1,
// placed by A3 (height, distance, pitch); the people in true 3/4 doing the film's own action (item 3). These override v1.
const lanternAt = (t) => `<g transform="scale(0.95)">${lantern({ t, sway: 8 * Math.sin(t * 5.6) })}</g>`;
// FIX 13 (Sol r1): NO carry. Josiah walks in 3/4 with planted alternating steps (a 0.9 s cycle = a 0.45 s step, o.stride = half the
// stance travel in px), the lantern bail inside the fingers of his near hand, his free hand closed round Paul's (one clear clasp).
const JS = { hx: 118, hy: -300, pg: 90, cyc: 0.9 };   // the free hand (card px), how far behind Paul's body his hand is, the step cycle (s)
const carryJosiah = (x, z, t, ph) => { const G = geo("josiah"), lx = -110, ly = G.shY + 300;
  return { who: "josiah", wear: "sunday", q: 0.75, walk: ph, stride: 86, armK: 1.1, pos: [x, 0.03, z], lo: 1, e: { look: [0.5, 0.2], mouth: "line" },
  arms: [{ to: [lx, ly], elbow: [lx - 24, G.shY + 170], pose: "hold", bar: { d: 12, fill: "#3a3a40" } }, { to: [JS.hx, JS.hy], elbow: [70, G.shY + 190], pose: "grip" }],
  held: `<g transform="translate(${lx},${n(ly + 22)})">${lanternAt(t)}</g>` }; };
const walkers2 = (u, t) => { const X = lerp(-0.3, 1.5, u), Z = 0.62, ph = (k) => ((t * 0.9 + k * 0.27) % 1), jp = (t / JS.cyc) % 1, PX = X + (JS.hx + JS.pg) * MPP;
  // FIX 1: everyone walks on the sidewalk IN FRONT of the fence (bias -1.2 sorts them nearer than the pickets); the tail child (Ina) starts
  // hidden behind the elm trunk and walks out from behind it, Sarah walks beside Josiah on one clear path; the trunk is drawn over them all
  return [{ who: "herman", side: 1, walk: ph(1), pos: [X + 1.5, 0.03, Z + 0.15] }, { who: "lena", side: 1, walk: ph(2), pos: [X + 1.15, 0.03, Z + 0.3] }, { who: "katherine", side: 1, walk: ph(3), pos: [X + 0.8, 0.03, Z - 0.05] },
    { who: "paul", wear: "sunday", side: 1, walk: ((t / 0.75) + 0.5) % 1, pos: [PX, 0.03, Z + 0.2], near: { to: [-JS.pg, JS.hy], pose: "open" } },
    carryJosiah(X, Z + 0.15, t, jp), { who: "sarah", wear: "sunday", side: 1, walk: (jp + 0.15) % 1, pos: [X - 0.32, 0.03, Z] }, { who: "boyd", side: 1, walk: ph(4), pos: [X - 0.66, 0.03, Z + 0.32] }, { who: "ina", side: 1, walk: ph(6), pos: [X - 1.0, 0.03, Z + 0.28] }].map((p) => ({ bias: -1.2, ...p })); };
const basket = () => shape(pp(-200, 0, 200, 0, 230, -170, -230, -170), "#b8945a", { seed: 95500, w: 3 }) + [0, 1, 2, 3].map((i) => ink(pp(-214 + i * 4, -40 - i * 40, 214 - i * 4, -40 - i * 40), { w: 3, col: "#7a5a32", op: 0.7 })).join("") + shape(pp(-200, -170, -120, -230, 0, -210, 120, -240, 200, -170), "#f2f0ea", { seed: 95501, w: 2.6 });
Object.assign(CAMS, {
  S08a: { set: "church", camAt: (u) => ({ C: [lerp(-0.02, 0.04, u), 1.3, 6.3], T: [lerp(-0.02, 0.04, u), 1.34, 8.0], f3: lerp(1000, 1030, u) }), /* draft-2: slow push on the four middle children (Lena + Paul fully out); the old pan cut Lena then Herman at the left edge */ o: { people: (u, t) => { const kids = [["lena", -0.98, 0.25], ["herman", -0.5, 0.15], ["katherine", -0.17, 0.1], ["boyd", 0.16, -0.1], ["ina", 0.48, -0.15], ["paul", 0.98, -0.25]];
    return kids.map(([w, x, q], i) => { const op = Math.sin(t * 3.2 + i) > 0; return { who: w, wear: "sunday", q, pos: [x, CH.plat[2], 7.55 + 0.22 * (i % 2)], lo: 1, e: { mouth: op ? "o" : "open", brow: 0.3, look: [-0.3, -0.2 + 0.1 * Math.sin(t + i)] }, tilt: 5 * Math.sin(t * 1.6 + i),
      shoeSh: true, breathP: [3.1, 3.5, 2.8, 3.3, 3.6, 3.0][i], breathK: 3.6, armBend: [10, 13, 9, 12, 11, 10][i] }; }); } } },   // FIX 25: a contact shadow under each shoe, staggered breaths (2.8-3.6 s) lift the shoulders, relaxed bent arms
  S08b: { set: "church", from: C_([0.55, 1.2, 7.35], [0.1, 1.0, 2.0], 1100), to: C_([0.5, 1.2, 7.15], [0.1, 1.0, 2.0], 1200), o: { people: (u, t) => { const gl = ease(ramp(u, 0.2, 0.7)); return [
    { who: "sarah", wear: "sunday", pose: "chair", seat: 210, q: -0.45, pos: [0.85, 0, 6.05], lo: 1, e: { mouth: "smile", look: [-0.2, -0.4], brow: 0.3 }, arms: ["lap", { to: [130, -560], elbow: [170, -440], pose: "hold", bar: { d: 10, fill: "#8a6a3a" } }], front: `<g transform="translate(130,-560)">${fanProp(t, 0.8)}</g>` },
    { who: "josiah", wear: "sunday", pose: "chair", seat: 210, q: -0.6, pos: [1.6, 0, 6.05], lo: 1, e: { mouth: "smile", look: [-0.3, -0.3] }, arms: ["lap", "lap"] },
    { who: "womanB", pose: "chair", seat: 210, q: 0.3, pos: [-1.6, 0, 4.4], lo: 0.9, e: { look: [0.2, -0.3], mouth: "line" }, arms: ["lap", "lap"] }, { who: "manA", pose: "chair", seat: 210, q: 0.5, pos: [1.7, 0, 3.55], lo: 0.9, e: { look: [-0.2, -0.3] }, arms: ["lap", "lap"] },
    { who: "preacher", pose: "chair", seat: 210, q: lerp(0.15, -0.45, gl), pos: [-0.85, 0, 3.75], lo: 1, still: true, tilt: -3 * gl, e: { look: [lerp(0.25, -0.85, gl), lerp(0.05, -0.15, gl)], lid: lerp(0.3, 0.05, gl), mouth: "line", brow: -0.2 * gl }, arms: ["lap", "lap"] }]; } } },   // FIX 32: the preacher sits two rows in (not at the far end) and glances toward the family: head + eyes turn, lids open
  S09: { set: "church", from: C_([0.0, 1.25, 3.9], [0.05, 1.32, 5.1], 1150), to: C_([0.02, 1.25, 4.05], [0.05, 1.32, 5.1], 1200), o: { people: (u, t) => { const tug = Math.sin(t * 9) * (u < 0.55 ? 1 : 0), pull = Math.max(0, tug), laugh = ease(ramp(u, 0.45, 0.65)), nod = u > 0.65 ? Math.sin(t * 6) : 0; return [
    // FIX 6: Lena (her right arm is the one that reaches, her left hangs, both drawn in front of her back) pinches Sarah's cuff and pulls a fold in it, Sarah looks down at her and nods from the shoulders (lean about the hips), Ina reaches up with her own open hand
    { who: "sarah", wear: "sunday", q: -0.55, pos: [0.32, 0, 5.2], lo: 1, lean: -1.2 * (1 - laugh) * Math.sin(t * 4) - 2.2 * nod * laugh, tilt: 8 * laugh + 3 * nod, e: { mouth: laugh > 0.3 ? "smile" : "line", look: [-0.5, 0.8], brow: 0.4 * laugh, lid: laugh > 0.5 ? 0.6 : 0 }, arms: ["down", { to: [112 + 4 * pull, -338 + 8 * pull], elbow: [124, -456], pose: "open" }],
      front: `<path d="M${n(92 + 4 * pull)},-372 q${n(-12 - 8 * pull)},${n(14 + 6 * pull)} ${n(2)},${n(30 + 8 * pull)} M${n(112)},-386 q${n(-10 - 6 * pull)},${n(12)} ${n(0)},${n(26 + 6 * pull)}" fill="none" stroke="#9aa0b8" stroke-width="${n(2.4 + pull)}" stroke-linecap="round" opacity="${n(0.5 + 0.4 * pull)}"/>` },
    { who: "lena", wear: "sunday", turnK: 0.68, turnDir: 1, pos: [0.2, 0, 5.1], lo: 1, e: { mouth: "open", brow: 0.6 }, armsW: [null, [0.552 - 0.01 * pull, 0.71 + 0.012 * pull, 5.17]], armsPose: [null, "grip"], armsFront: true, armBend: 8 },
    { who: "ina", wear: "sunday", side: 1, pos: [-0.05, 0, 5.08], lo: 1, e: { mouth: laugh > 0.5 ? "open" : "o", brow: 0.7 }, near: { to: [96, -430 + 8 * Math.sin(t * 5)], pose: "open" } }]; } } },
  S10a: { set: "house", camAt: (u) => ({ C: [lerp(-0.5, 1.1, u), 1.2, -3.4], T: [lerp(-0.4, 1.2, u), 1.0, 1.0], f3: 1800 }), o: { mode: "night", lantern: (u) => [lerp(-1.0, 1.0, u) - 0.12, 0.62, 0.6], people: walkers2 } },
  S12: { set: "house", from: C_([7.0, 1.3, 1.0], [0.0, 1.3, 6.0], 1245), to: C_([6.95, 1.3, 1.05], [0.0, 1.32, 6.0], 1340), o: { mode: "morning", blinds: true, laundry: { x: 6.17, z: 4.67, x2: 3.27, z2: 0.6, h: 2.4, sh: 1.5, sheets: [[0.16, 0.37], [0.4, 0.65], [0.67, 0.88]], lowI: 1, drop: 0.6, basket: [5.85, 0, 2.75], sway: 0.09 }, elmK: 2.4, lower: (u) => ease(ramp(u, 0.0, 0.4)),
    people: (u, t) => { const lw = ease(ramp(u, 0.0, 0.4)), rel = ease(ramp(u, 0.42, 0.72)), top = 2.38 - 0.6 * lw;   // FIX 4: both hands hold the sheet's near edge (x 5.03) and ride down with it (the sheet's top edge = 2.38 - 0.6 lw), then she lets go, her elbows come down and she turns toward the house
      const e1 = [5.03, top - 0.34, 3.03], e2 = [4.86, top - 0.72, 2.84], h1 = [5.2, 0.8, 2.81], h2 = [5.64, 0.8, 2.81], mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
      return [{ who: "mary", turnK: lerp(0.3, 0.62, ease(ramp(u, 0.6, 0.95))), turnDir: -1, pos: [5.41, 0, 2.81], headY: -20, lo: 1, e: { brow: -0.4 * ease(ramp(u, 0.6, 0.9)), mouth: "line" }, armsW: [mix3(e1, h1, rel), mix3(e2, h2, rel)], armsPose: [rel > 0.4 ? "open" : "grip", rel > 0.4 ? "open" : "grip"], armsFront: true, held: "" }]; } } },
  S14: { set: "hall", from: C_([1.0, 1.2, 3.15], [1.3, 1.3, -0.6], 760), to: C_([1.0, 1.2, 3.0], [1.3, 1.3, -0.6], 780), o: { mode: "morning", coat: true, open: (u) => 0.55 + 0.45 * ease(ramp(u, 0.05, 0.3)), hand: 1,
    people: (u) => { const a = ease(ramp(u, 0.12, 0.6)) * 1.45, w = HL.door[1] - HL.door[0], ex = HL.door[1] - w * Math.cos(a), ez = HL.z1 - w * Math.sin(a); return u > 2 ? [{ who: "ross", q: -0.3, pos: [lerp(0.35, 0.15, ease(ramp(u, 0.5, 1))), 0, HL.z1 + lerp(0.45, 0.2, ease(ramp(u, 0.5, 1)))], lit: 0.6, lo: 0.55, e: { look: [0, 0.2], brow: -0.3, mouth: "line" }, armsW: [[ex + 0.02, 0.98, ez - 0.02], null], armsPose: ["grip"] }] : []; } } },
  S15a: { set: "down", from: C_([-1.0, 1.52, 2.05], [-2.05, 1.43, 2.62], 1420), to: C_([-1.05, 1.52, 2.15], [-2.05, 1.43, 2.62], 1460), o: { mode: "morning", sheet: 1, sleepers: [{ who: "lena", x: -0.92, hidden: true, h: 0.08 }, { who: "ina", x: -0.4, hidden: true, h: 0.07 }],
    people: (u, t) => { const G = geo("ross"), fr = ease(ramp(u, 0.15, 0.4)), drop = ramp(u, 0.48, 0.85);
      return [{ who: "ross", q: 0.6, pos: [-2.12, 0, 2.62], lo: 0.9, tilt: 3 * fr, contra: -1, e: { shock: 0.85 * fr, brow: 0.8 * fr, look: [0.6, 0.35 * fr], mouth: fr > 0.5 ? "o" : "line", blink: u > 0.3 && u < 0.32 ? 1 : 0 },
        arms: [{ to: [-120 - 30 * fr, G.shY + 330], elbow: [-150, G.shY + 170], pose: "open" }, { to: [150, G.shY + 300 + 30 * fr], elbow: [140, G.shY + 160], pose: u > 0.4 ? "open" : "grip" }],
        held: `<g transform="translate(${n(150 + 60 * drop)},${n(G.shY + 332 + 30 * fr + drop * drop * 520)}) rotate(${n(drop * 70)}) translate(-93,4) scale(0.62)">${feltHat()}</g>` }]; } } },   // FIX 19: no bar through the fist: the hat hangs from its brim (held = under the hand, so the fingers close over the brim), the fingers open first (u 0.4), then the hat tips about the grip and falls
  S16: { set: "hall", from: C_([-0.5, 0.5, 2.78], [-0.5, 5.6, 0.9], 640), to: C_([-0.5, 0.52, 2.74], [-0.5, 5.65, 0.85], 650), o: { mode: "morning", coat: true, amt: 0.14, people: (u, t) => {   // FIX 2: two distinct steps (right boot to the next tread, then left boot to the one above it), the rail-side hand (screen left) closes on the banister, the far arm hangs bent
    const ST = 2.3 / 13, TH = 2.7 / 13, pA = ease(ramp(u, 0.08, 0.42)), pB = ease(ramp(u, 0.52, 0.88)), pxT = TH / MPP, hR = pxT * pA + 26 * Math.sin(PI * pA) * (pA < 1 ? 1 : 0), hL = pxT * (pA * 0 + pB * 2) * 1 - 0 + 26 * Math.sin(PI * pB) * (pB < 1 ? 1 : 0);
    const hLw = hL, base = Math.min(hLw, hR), z = 1.4 - ST * (pA + pB), y = stairY(1.4) + (TH / 1) * 0 + base * MPP * 0 + 0, yB = 7 * TH + base * MPP, zh = z - 0.08, rail = [-0.06, stairY(zh) + 0.88, zh];
    return [{ who: "marshal", back: true, pos: [-0.38, yB, z], noShadow: true, lo: 0.8, feetH: [hLw - base, hR - base], walk: 0, noBob: true, armBend: 9, armsW: [rail, null], armsPose: ["grip"], armsFront: true }]; } } },
  S19: { set: "house", from: C_([1.2, 2.05, 5.75], [0.4, 1.25, 1.8], 1150), to: C_([1.18, 2.05, 5.6], [0.4, 1.25, 1.8], 1190), o: { mode: "day", blinds: true, people: (u, t) => { const P = [];
    for (let i = 0; i < 14; i++) P.push({ who: ["manA", "manB", "womanA", "womanB"][i % 4], q: (h2(95600, i) - 0.5) * 1.4, pos: [-2.2 + (i % 7) * 0.62 + 0.2 * h2(95601, i), 0, 1.0 + 1.1 * Math.floor(i / 7) + 0.3 * h2(95602, i)], lo: 0.9, e: { look: [0.1, -0.4], mouth: i % 3 ? "line" : "open" } });
    const push = 0.08 * Math.sin(t * 3);
    for (let i = 0; i < 6; i++) P.push({ who: ["manB", "manA", "womanA", "manA", "womanB", "manB"][i], q: [0.4, -0.3, 0.2, -0.5, 0.3, -0.2][i], pos: [-0.25 + (i % 3) * 0.48 + (i > 2 ? 0.22 : 0), i > 2 ? 0.16 : 0.39, (i > 2 ? 3.35 : 3.72) + push * (i % 2)], lo: 1, e: { look: [0.3, -0.5], brow: -0.5, mouth: i % 2 ? "open" : "line" }, arms: i % 2 ? [{ to: [-140, -600], elbow: [-130, -480], pose: "palm" }, "down"] : ["down", "down"] });
    P.push({ who: "marshal", q: -0.65, pos: [0.55, EX.pf, 4.6], lo: 1, e: { mouth: "open", brow: -0.7, look: [-0.6, 0.1] }, arms: [{ to: [-260, -640], elbow: [-170, -520], pose: "palm" }, "hip"] }); return P; } } },
  S20a: { set: "church", from: C_([-1.55, 1.16, 3.0], [-1.6, 1.08, 0.95], 2150), to: C_([-1.58, 1.24, 2.95], [-1.6, 1.08, 0.95], 2230), o: { memory: 1, people: (u, t) => [
    { who: "preacher", pose: "chair", seat: 210, q: 0.55, pos: [-1.6, 0, 0.95], lo: 0.95, still: true, tilt: -4, e: { look: [-0.7, 0.1], lid: 0.35, mouth: "line", brow: -0.2, blink: (t % 4.1) < 0.12 ? 1 : 0 }, arms: ["lap", "lap"] },
    { who: "manA", pose: "chair", seat: 210, back: true, pos: [-1.82, 0, 1.85], lo: 0.5, lit: 0.62, belt: null, arms: ["down", "down"] }, { who: "womanA", pose: "chair", seat: 210, back: true, pos: [-1.36, 0, 1.85], lo: 0.5, lit: 0.62, belt: null, arms: ["down", "down"] }] } },
  S23a: { set: "street", camAt: (u) => ({ C: [lerp(-2.9, -3.1, u), 1.0, lerp(7.2, 7.5, u)], T: [-4.8, 2.1, 9.7], f3: 1300 }), o: { memory: 1, people: (u, t) => [{ ...senatorP(u, t), q: 0.6, turnK: undefined }] } },   // FIX 27: the senator alone for "A detective blamed someone else. A rich state senator."
  S23a2: { set: "street", from: C_([-2.0, 1.4, 13.2], [-5.6, 1.45, 17.6], 1600), to: C_([-2.3, 1.4, 13.8], [-5.6, 1.45, 17.9], 1700), o: { memory: 1, hardOpen: (u) => ease(ramp(u, 0.6, 0.8)), people: (u, t) => {   // FIX 27: Josiah (moustache, as S10a) walks along the plank sidewalk to his own smaller store and in at the door
    const w = ease(ramp(u, 0.04, 0.8)), z = lerp(15.3, 18.25, w), inn = ease(ramp(u, 0.74, 0.92));
    return [{ who: "josiah", wear: "sunday", side: -1, walk: (t * 0.95) % 1, pos: [lerp(-5.1, -5.75, inn), 0.27, z], lo: 1, alpha: 1 - ramp(u, 0.86, 0.95), e: { look: [-0.4, 0], mouth: "line" } }]; } } },
  S23b: { set: "street", from: C_([-3.0, 1.5, 12.3], [-4.8, 1.45, 15.8], 1400), to: C_([-3.05, 1.5, 12.6], [-4.8, 1.45, 15.8], 1450), o: { people: (u, t) => {
    // FIX 8 + 12 (round C): the foreground pair turn 3/4 toward each other; the old man's pointing finger lands on the young man's sternum twice, on "paid a killer" (reach 0.3 s, contact 0.2 s, return 0.3 s)
    // and on "split in two"; the young man recoils (torso back 8 deg, one step back; he steps forward again between the pokes). Between pokes the old man's arm hangs bent at his side.
    const pk = (T0) => { const p = t - T0; return { rc: ease(ramp(p, 0, 0.3)), rt: ease(ramp(p, 0.5, 0.8)), hold: ramp(p, 0.28, 0.34) * (1 - ramp(p, 0.5, 0.56)), on: p >= 0 && p < 0.8 }; };
    const P1 = pk(82.86), P2 = pk(84.61), env = (q) => (q.on ? (q.rc * (1 - q.rt)) : 0), e = Math.max(env(P1), env(P2)), hit = Math.max(P1.on ? P1.hold : 0, P2.on ? P2.hold : 0);
    const b1 = ease(ramp(t, 83.14, 83.44)), f1 = ease(ramp(t, 83.85, 84.15)), b2 = ease(ramp(t, 84.89, 85.19)), back = 0.12 * (b1 - f1 + b2), Lw = 0.12 * (b1 + f1 + b2);
    const sp = [[83.14, 83.44], [83.85, 84.15], [84.89, 85.19]].map(([a, c]) => (t > a && t < c ? Math.sin(PI * (t - a) / (c - a)) : 0)).reduce((a, c) => Math.max(a, c), 0);
    const recoil = Math.max(hit * 0, ease(ramp(t, 83.12, 83.3)) * (1 - ease(ramp(t, 83.6, 83.95))), ease(ramp(t, 84.87, 85.05)) * (1 - ease(ramp(t, 85.3, 85.6))));
    const bx0 = -4.4 + back, bz = 14.5, ch = [bx0 - 0.04, 1.42, bz - 0.1], rest = [-4.88, 1.08, 14.36];
    const tgt = [lerp(rest[0], ch[0], e), lerp(rest[1], ch[1], e), lerp(rest[2], ch[2], e)];
    return [
    { who: "tm3", turnK: 0.27, turnDir: 1, lean: 0, pos: [-5.05, 0.27, 14.4], lo: 1, e: { mouth: Math.sin(t * 8) > 0 ? "open" : "line", brow: -0.8, look: [0.8, 0] }, armsW: [null, tgt], armsPose: [null, e > 0.05 ? "point" : "fist"], armsFront: true, armBend: e > 0.05 ? 0.16 : 14, arms: ["hip", "down"] },
    { who: "manB", turnK: 0.27, turnDir: -1, lean: 8 * recoil, walk: (Lw / 0.24) % 1, stride: 45 * sp, noBob: true, pos: [bx0, 0.27, bz], lo: 1, e: { mouth: recoil > 0.3 ? "o" : "open", brow: recoil > 0.3 ? 0.6 : -0.5, look: [-0.8, 0] }, arms: ["down", "hip"] },
    { who: "tw2", q: 0.55, pos: [-5.55, 0.27, 15.1], lo: 0.95, e: { mouth: "line", brow: 0.5, look: [0.6, 0] }, arms: [{ to: [40, -560], elbow: [90, -460], pose: "palm" }, "down"] },
    { who: "tm5", turnK: 0.27, turnDir: 1, pos: [-4.95, 0.27, 16.8], lo: 0.95, e: { mouth: Math.sin(t * 6 + 1) > 0 ? "open" : "line", brow: -0.6, look: [0.8, 0] }, arms: ["down", { to: [150, -560], elbow: [150, -440], pose: "fist" }] },
    { who: "tw4", turnK: 0.27, turnDir: -1, pos: [-4.25, 0.27, 17.0], lo: 0.95, e: { mouth: "line", brow: 0.4, look: [-0.8, 0] }, arms: ["down", "down"] },
    { who: "tm6", turnK: 0.27, turnDir: 1, pos: [-4.95, 0.27, 18.5], lo: 0.95, e: { mouth: Math.sin(t * 5) > 0 ? "open" : "line", brow: -0.5, look: [0.8, 0] }, arms: ["down", "down"] },
    { who: "tw3", turnK: 0.27, turnDir: -1, pos: [-4.25, 0.27, 18.4], lo: 0.95, e: { mouth: "open", brow: -0.4, look: [-0.8, 0] }, arms: [{ to: [-140, -540], elbow: [-150, -430], pose: "palm" }, "down"] },
    { ...senatorP(u, t, ease(ramp(u, 0.45, 0.8))), pos: [-5.3, 0.27, 22] }]; } } },
  S27: { set: "house", from: C_([1.3, 1.5, -2.6], [0.6, 3.5, 6], 1050), to: C_([1.25, 1.5, -2.2], [0.7, 3.6, 6], 1100), o: { mode: "dusk", today: true, porchLamp: 1, up2: 0.9, upLamp: 0, sil: (u) => ramp(u, 0.25, 0.75), people: [] } },
});

// S04a (v2): a shaft view up the closet, built from below: three board walls converge to the ceiling (560 x 420, centred
// y 620); the door side is at the bottom, a moon stripe from the door crack runs up the left wall. The hatch lid (400 x 300,
// two battens, a finger notch) in the ceiling. The rail crosses low with the Sunday dress and the father's coat seen from
// below (hems big, shoulders small); a shelf with two hat boxes. At u 0.6 the lid lifts 30 px: a black slot, then four
// gloved finger lobes over its edge.
function closetUp(t, o = {}) {
  const u = o.u ?? 0, lift = 30 * ease(ramp(u, 0.55, 0.65)) + 22 * ease(ramp(u, 0.74, 0.96)), fing = ease(ramp(u, 0.66, 0.84)), sw = 10 * Math.sin(t * 1.3);   // FIX 29: the lip keeps rising under the fingers (the hand pulls it)
  const C = [260, 410, 820, 830];   // the ceiling rect
  let s = `<rect width="1080" height="1920" fill="#3d426e"/>`;
  const wall = (P, col, seed, dir) => { let w = poly(P, col, { seed, w: 3 }); return w; };
  // left wall, back (top) wall, right wall; boards drawn as lines converging toward the ceiling
  s += poly(pp(-40, -40, C[0], C[1], C[0], C[3], -40, 1990), "#4a5282", { seed: 93950, w: 3 }) + poly(pp(-40, -40, 1120, -40, C[2], C[1], C[0], C[1]), "#555e8e", { seed: 93951, w: 3 }) + poly(pp(1120, -40, 1120, 1990, C[2], C[3], C[2], C[1]), "#434a78", { seed: 93952, w: 3 });
  for (let i = 1; i < 8; i++) { const k = i / 8; s += ink(pp(-40, lerp(-40, 1990, k), C[0], lerp(C[1], C[3], k)), { w: 2.4, col: "#2e3458", op: 0.8 }) + ink(pp(1120, lerp(-40, 1990, k), C[2], lerp(C[1], C[3], k)), { w: 2.4, col: "#2a3054", op: 0.8 }) + ink(pp(lerp(-40, 1120, k), -40, lerp(C[0], C[2], k), C[1]), { w: 2.4, col: "#30365c", op: 0.8 }); }
  // the floor/door side at the bottom: the doorway's dark, its crack of moonlight; the moon stripe up the left wall
  s += poly(pp(-40, 1990, C[0], C[3], C[2], C[3], 1120, 1990), "#3a3e66", { seed: 93953, w: 3 });
  s += `<path d="M120,1990 L200,1990 L${C[0] + 30},${C[3] - 40} L${C[0] + 14},${C[3] - 30}Z" fill="#8f9bd0" opacity="0.85"/><path d="M200,1990 L320,1990 L${C[0] + 60},${C[3] - 10} L${C[0] + 30},${C[3] - 40}Z" fill="#8f9bd0" opacity="0.25"/>`;
  // the ceiling and its hatch: trim, the opening, the lid (two battens, a finger notch); the slot when it lifts
  s += poly(pp(C[0], C[1], C[2], C[1], C[2], C[3], C[0], C[3]), "#5e6894", { seed: 93954, w: 3.4 });
  const L = [340, 470, 740, 770];
  s += poly(pp(L[0] - 26, L[1] - 26, L[2] + 26, L[1] - 26, L[2] + 26, L[3] + 26, L[0] - 26, L[3] + 26), "#6e78a2", { seed: 93955, w: 3 });
  if (lift > 0.5) s += poly(pp(L[0] + 10, L[3] - lift, L[2] - 10, L[3] - lift, L[2] - 10, L[3], L[0] + 10, L[3]), "#0a0a1e", { seed: 93956, w: 2 });
  { const sh = lift * 0.6; s += poly(pp(L[0] + sh * 0.3, L[1] + sh * 0.2, L[2] - sh * 0.3, L[1] + sh * 0.2, L[2] - sh * 0.3, L[3] - lift, L[0] + sh * 0.3, L[3] - lift), "#646e98", { seed: 93957, w: 3.4 });
    for (const y of [L[1] + 60, L[3] - lift - 60]) s += poly(pp(L[0] + 20, y - 18, L[2] - 20, y - 18, L[2] - 20, y + 18, L[0] + 20, y + 18), "#4e5680", { seed: 93958 + y, w: 2.4 });
    for (let i = 1; i < 5; i++) s += ink(pp(L[0] + i * 80, L[1] + 4, L[0] + i * 80, L[3] - lift - 4), { w: 2, col: "#3a4068", op: 0.7 });
    s += shape(pp(510, L[3] - lift - 4, 570, L[3] - lift - 4, 562, L[3] - lift - 22, 518, L[3] - lift - 22), "#2a2e48", { seed: 93959, w: 2 }); }
  // four gloved fingers, one at a time, curl up out of the slot and over the moving lip (FIX 29): each finger's own timing, its tip hooked onto the lid's face
  if (fing > 0) { let f = ""; const yl = L[3] - lift;
    for (let i = 0; i < 4; i++) { const a = ease(ramp(u, 0.62 + 0.032 * i, 0.8 + 0.032 * i)), x = 470 + i * 38, tipY = yl - 8 - 30 * a + (i === 0 || i === 3 ? 6 : 0), jx = x + (i - 1.5) * 3 * a, midY = yl + 18 * (1 - a * 0.5) + 6;
      if (a <= 0.01) { f += `<path d="M${x},${n(Math.min(yl + 80, L[3] - 3))} L${x},${n(yl + 36)}" stroke="${PAL.ink}" stroke-width="34" stroke-linecap="round" opacity="0.9"/><path d="M${x},${n(Math.min(yl + 80, L[3] - 3))} L${x},${n(yl + 36)}" stroke="#3a2a22" stroke-width="27" stroke-linecap="round"/>`; continue; }
      const yb = Math.min(yl + 90, L[3] - 3), d = `M${x},${n(yb)} L${x},${n(midY)} Q${n(jx)},${n(yl - 4)} ${n(jx)},${n(tipY)}`;
      f += `<path d="${d}" fill="none" stroke="${PAL.ink}" stroke-width="35" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#3a2a22" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x - 7},${n(Math.min(yl + 60, L[3] - 6))} L${x - 7},${n(midY - 4)}" stroke="#6a5040" stroke-width="5" stroke-linecap="round" opacity="0.8"/><path d="M${x - 12},${n(yl + 2)} L${x + 12},${n(yl + 2)}" stroke="${PAL.ink}" stroke-width="2.4" opacity="0.7"/>`; }
    s += `<g opacity="${ns(clamp(fing * 4))}">${f}</g>`; }
  // a shelf across the back wall with two hat boxes seen from below
  s += poly(pp(170, 905, 910, 905, 950, 950, 130, 950), "#6a5a50", { seed: 93961, w: 3 }) + [[330, "#b8a0b8"], [700, "#a8b8a0"]].map(([x, c], i) => shape(ell(x, 900, 110, 40, 18), mix(c, "#3d426e", 0.35), { seed: 93962 + i, w: 2.8 }) + ink(pp(x - 110, 900, x + 110, 900), { w: 3, col: "#2a2e48", op: 0.5 })).join("");
  // the rail (pole) across, and the clothes hanging toward us: Sarah's Sunday dress, the father's coat
  s += ink(pp(60, 1180, 1020, 1120), { w: 22, col: PAL.ink }) + ink(pp(60, 1180, 1020, 1120), { w: 14, col: "#8a6a4a" });
  const hang = (cx, top, col, seed, coat) => { const P = pp(cx - 40, top + 30, cx + 40, top + 30, cx + 150 + sw, top + 260, cx + 300 + sw * 1.6, 1990, cx - 300 + sw * 1.6, 1990, cx - 150 + sw, top + 260); let h = ink(pp(cx - 46, top + 30, cx, top - 10, cx + 46, top + 30), { w: 8, col: "#5a4a3a" }) + shape(P, col, { seed, w: 3.4 }) + ink(pp(cx, top - 10, cx, top - 40), { w: 6, col: "#8a8a94" });
    for (let i = -2; i <= 2; i++) h += `<path d="M${n(cx + i * 30)},${n(top + 80)} Q${n(cx + i * 70 + sw)},${n(top + 600)} ${n(cx + i * 110 + sw * 1.6)},1990" stroke="${mix(col, "#000000", 0.35)}" stroke-width="4" fill="none" opacity="0.7"/>`;
    if (coat) h += ink(pp(cx, top + 40, cx + sw * 1.4, 1990), { w: 6, col: mix(col, "#000000", 0.5) }) + [0.3, 0.5, 0.7].map((k) => `<circle cx="${n(cx + 14 + sw * k * 1.4)}" cy="${n(lerp(top + 40, 1990, k))}" r="${n(8 + 8 * k)}" fill="#8a7a5a"/>`).join("");
    else h += ink(pp(cx - 200 + sw * 1.2, 1500, cx + 200 + sw * 1.2, 1500), { w: 6, col: "#3a2244", op: 0.6 }) + ink(pp(cx - 280 + sw * 1.5, 1900, cx + 280 + sw * 1.5, 1900), { w: 10, col: "#cfd3e6", op: 0.8 });
    return h; };
  s += hang(330, 1170, "#5a3a60", 93970, false) + hang(760, 1135, "#3c4058", 93971, true);
  return s + `<rect width="1080" height="1920" fill="#4a5a9a" opacity="0.06" style="mix-blend-mode:multiply"/>`; }
CLOSE.closetUp = closetUp;
Object.assign(CAMS, { S04a: { set: "closetUp" } });
// ================================================================ v2 SHEETS: the acting row (the film's own poses, one per cell, the figure
// 60 % of the cell) and the faces at 450 px wide
const ACT = [
  ["S01b Sarah bends over the bed", () => { const S = geo("sarah"); const bed = `<rect x="-620" y="-344" width="560" height="150" rx="18" fill="#8a3a4a" stroke="#2a1a2a" stroke-width="5"/><rect x="-620" y="-194" width="560" height="194" fill="#5a3a24" stroke="#2a1a2a" stroke-width="5"/><ellipse cx="-500" cy="-372" rx="120" ry="50" fill="#f0e4cc" stroke="#2a1a2a" stroke-width="5"/><g transform="translate(-490,-392) rotate(-70)">${head("herman", { blink: 1, mouth: "line" })}</g><path d="M-600,-350 Q-420,-400 -240,-350 L-240,-300 L-610,-300Z" fill="#f0e4cc" stroke="#2a1a2a" stroke-width="5"/>`;
    return [["sarah", { wear: "sunday", pose: "chair", seat: 280, q: -0.8, tilt: -40, headX: -50, headY: 40, e: { lid: 0.6, mouth: "smile", look: [-0.7, 0.6] }, arms: [{ to: [-330, S.shY + 250], elbow: [-200, S.shY + 120], pose: "palm" }, "lap"] }, 330, { pre: bed }]]; }],
  ["S09 the girls tug her sleeve", () => { const S = geo("sarah"), L = geo("lena"); return [["sarah", { wear: "sunday", q: -0.55, tilt: 12, e: { mouth: "smile", look: [-0.5, 0.7], brow: 0.4, lid: 0.5 }, arms: [{ to: [-120, S.shY + 330], elbow: [-110, S.shY + 160], pose: "open" }, "down"] }, 170], ["lena", { wear: "sunday", q: 0.7, e: { mouth: "open", brow: 0.6, look: [0.6, -0.6] }, arms: ["down", { to: [170, L.shY + 40], elbow: [80, L.shY + 120], pose: "grip" }] }, -150], ["ina", { wear: "sunday", side: 1, e: { mouth: "o", brow: 0.7 } }, -300]]; }],
  ["S10a Josiah carries Paul", () => { const c = carryJosiah(0, 0, 1, 0.25); return [["josiah", { ...c, side: 0, walk: 0.25 }, 0]]; }],
  ["S12 Mary at the line (3/4 back)", () => { const M = geo("mary"); const ly = M.shY - 150, line = `<path d="M-700,${ly - 20} Q0,${ly + 14} 700,${ly - 30}" stroke="#4a3a2a" stroke-width="5" fill="none"/><path d="M90,${ly + 4} L560,${ly - 20} L540,${ly + 560} Q330,${ly + 600} 110,${ly + 540}Z" fill="#f2ece0" stroke="#2a1a2a" stroke-width="5"/><path d="M220,${ly} L240,${ly + 540} M400,${ly - 10} L380,${ly + 560}" stroke="#c8c0b0" stroke-width="4" fill="none"/>`;
    return [["mary", { back: true, e: { turn: -0.9 }, arms: [{ to: [-70, ly], elbow: [-190, M.shY + 10], pose: "grip" }, { to: [110, ly], elbow: [200, M.shY + 20], pose: "grip" }], squeeze: 0.8 }, 0, { pre: line }]]; }],
  ["S13 Mary's fist on the door", () => { const M = geo("mary"); return [["mary", { back: true, e: { turn: -0.8 }, arms: ["down", { to: [175, M.shY + 40], elbow: [120, M.shY + 170], pose: "fist" }], squeeze: 0.8 }, 0]]; }],
  ["S13 a hand over her mouth", () => { const M = geo("mary"); return [["mary", { q: 0.45, armsOver: true, e: { shock: 0.7, brow: 0.9, look: [0.1, 0.1], lid: -0.3, mouth: "o" }, arms: [{ to: [14, M.chin + 6], elbow: [-120, M.shY + 170], pose: "palm" }, "down"] }, 0]]; }],
  ["S15a Ross 3/4, the hat slips", () => { const R_ = geo("ross"); return [["ross", { q: 0.6, contra: -1, e: { shock: 0.85, brow: 0.8, look: [0.6, 0.35], mouth: "o" }, arms: [{ to: [-150, R_.shY + 330], elbow: [-150, R_.shY + 170], pose: "open" }, { to: [150, R_.shY + 330], elbow: [140, R_.shY + 160], pose: "open" }], front: `<g transform="translate(190,${n(R_.shY + 470)}) rotate(40) scale(0.62)">${feltHat()}</g>` }, 0]]; }],
  ["S20a the preacher seated, eyes left", () => [["preacher", { pose: "chair", seat: 210, q: 0.55, still: true, tilt: -4, e: { look: [-0.7, 0.1], lid: 0.35, mouth: "line", brow: -0.2 }, arms: ["lap", "lap"] }, 0, { post: `<rect x="-420" y="-330" width="840" height="330" fill="#6a4a2e" stroke="#2a1a14" stroke-width="6"/><rect x="-440" y="-360" width="880" height="40" rx="8" fill="#7a5638" stroke="#2a1a14" stroke-width="6"/><path d="M-380,-280 H380 M-380,-180 H380 M-380,-80 H380" stroke="#4a321e" stroke-width="5"/>` }]]],
];
export const ACT_LABELS = ACT.map((a) => a[0]);
export function actingCell(i) { const [, f] = ACT[i], P = f(); let s = `<rect width="1080" height="1920" fill="#e8dcc4"/><rect y="1700" width="1080" height="220" fill="#ded0b6"/>`;
  const hmax = Math.max(...P.map(([w, o]) => castH(w, o))), k = 0.6 * 1920 / hmax;
  for (const [w, o, dx, X] of P) { const { _sx, ...oo } = o; let f_ = cast(w, oo); if (_sx) f_ = `<g transform="scale(${_sx},1)">${f_}</g>`; s += `<ellipse cx="${540 + dx}" cy="1704" rx="${n(150 * k)}" ry="16" fill="#5a4a5a" opacity="0.28"/><g transform="translate(${540 + dx},1700) scale(${ns(k)})">${X?.pre || ""}${f_}${X?.post || ""}</g>`; }
  return s; }
// the faces at about 400 px wide, each on its own neck and shoulders (the film's rig, cropped): two panels of six
const FACES = [[["sarah", { e: { mouth: "smile", look: [0.4, 0.1], brow: 0.3 }, q: 0.4 }], ["josiah", { wear: "sunday", e: { mouth: "smile", look: [-0.3, 0.1] }, q: -0.35 }], ["lena", { e: { mouth: "open", brow: 0.6, look: [0.5, -0.4] }, q: 0.45 }], ["ina", { e: { mouth: "o", brow: 0.7, look: [-0.4, -0.5] }, q: -0.4 }], ["katherine", { e: { mouth: "grin", look: [0.2, 0] }, q: 0.2 }], ["herman", { e: { mouth: "line", look: [-0.6, 0.2], brow: -0.2 }, q: -0.5 }]],
  [["boyd", { e: { mouth: "grin", brow: 0.3, look: [0.3, -0.2] }, q: 0.3 }], ["paul", { wear: "night", e: { blink: 1, mouth: "sleep", brow: 0.1 }, q: -0.3, tilt: -12 }], ["mary", { e: { shock: 0.7, brow: 0.9, look: [-0.2, 0], mouth: "o" }, q: -0.3 }], ["ross", { e: { shock: 0.85, brow: 0.8, look: [0.5, 0.3], mouth: "o" }, q: 0.45 }], ["preacher", { e: { look: [-0.7, 0.1], lid: 0.35, mouth: "line" }, q: 0.4 }], ["senator", { e: { look: [0.6, 0.1], lid: 0.3, brow: -0.3, mouth: "line" }, q: 0.5 }]]];
export function facesCell(i = 0) { let s = `<rect width="1080" height="1920" fill="#e8dcc4"/>`;
  FACES[i].forEach(([w, o], j) => { const d = HD[w], k = 300 / (2 * d.hw), cx = 270 + (j % 2) * 540, cy = 300 + Math.floor(j / 2) * 640, G = figGeo(w, castH(w, o)), id = uid("fc"); AK = 1 / k;
    s += `<clipPath id="${id}"><rect x="${cx - 268}" y="${cy - 296}" width="536" height="632"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${cx},${n(cy + 34 - G.hc * k)}) scale(${ns(k)})">${cast(w, { ...o, still: true, e: { blink: 0, ...o.e } })}</g></g>`; AK = 1; });
  return s; }
// v3 (Fable r2 fix B) S06 "And every face": S03b's camera (it already reads as a child in bed) on the boys' iron bed with the
// S03a quilt (no red: nothing red within 300 px of the pillow). One small form under the quilt; on the pillow a soft dome
// that is the SHEET (#aebbe0 lit, #6f7fb4 shade), never skin or hair; the hem band (#d9d2c4) slides the last stretch to the
// head rail and the cloth sinks onto the dome; the rabbit by the pillow tips 10 degrees as the hem passes
{ const sk_ = (u) => ease(ramp(u, 0.12, 0.62));
  Object.assign(CAMS, { S06: { set: "kids", from: C_([-2.15, 1.25, 3.0], [-0.6, 0.6, 3.6], 1300), to: C_([-2.1, 1.22, 3.05], [-0.6, 0.6, 3.6], 1360), o: {
    sleepA: (u) => [{ who: "herman", x: -0.9, hidden: true, h: 0.24 - 0.016 * sk_(u), w: 0.2, len: 1.15, headH: 0.15 - 0.012 * sk_(u), headW: 0.115 }], sleepB: [], sheetZ0A: KR.A[3] - 0.58, sheetA: (u) => lerp(0.93, 1.0, sk_(u)), softA: true, sheetColA: ["#aebbe0"], sheetDarkA: "#6f7fb4", hemA: "#d9d2c4",
    qcA: ["#e8c070", "#f2e6cc", "#4a6a9a", "#7a9a5a", "#8aa0c8"], qcB: ["#5a8ab0", "#f0e0c8", "#8aa0c8", "#e8c070", "#6a8a6a"], rabbitA: (u) => -10 * ease(ramp(u, 0.4, 0.6)) } } }); }
Object.assign(CAMS, { S14: { set: "doorOpen" } });   // FIX 7: the door-opening close-up replaces the earlier hall camera
// S19 (FIX 14 + FIX 8): the house front from the lawn: the marshal on the porch in front of the open (dark) door, ONE raised palm, his head turning to each person as they go by;
// three townspeople, at different times (u 0.10 / 0.37 / 0.64, 0.3 of the shot each), leave the crowd, climb the three steps, step up onto the porch, squeeze past BEHIND him
// and across the threshold into the dark (dimmed, then faded). The crowd = nine different townspeople (TOWN lists), backs and 3/4 turns toward the porch.
{ const sm = (z, a, b) => ease(ramp(z, a, b)), sY = (z) => 0.07 * sm(z, 3.0, 3.1) + 0.16 * sm(z, 3.3, 3.4) + 0.16 * sm(z, 3.58, 3.68) + 0.16 * sm(z, 3.86, 3.96), PATH = [[0.1, 2.5], [0.25, 3.7], [0.55, 4.1], [1.5, 5.25], [1.55, 5.95], [1.55, 6.3]];
  const LEN = [0]; for (let i = 1; i < PATH.length; i++) LEN.push(LEN[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]));
  const along = (pr) => { const d = pr * LEN[LEN.length - 1]; let i = 1; while (i < PATH.length - 1 && LEN[i] < d) i++; const k = clamp((d - LEN[i - 1]) / (LEN[i] - LEN[i - 1])); return [lerp(PATH[i - 1][0], PATH[i][0], k), lerp(PATH[i - 1][1], PATH[i][1], k), d]; };
  const TRIPS = [{ who: "manB", t0: 0.1, sx: -0.3, hat: 0 }, { who: "tw4", t0: 0.37, sx: 0.5, hat: 0 }, { who: "tm2", t0: 0.64, sx: -0.6, hat: 0 }];
  const CROWD = [["tw1", 1.75, 2.9], ["manA", 2.25, 3.55], ["womanA", -0.55, 3.5], ["tm3", -1.0, 2.9], ["tw3", 2.65, 2.8], ["tm4", 2.7, 3.95], ["womanB", -1.45, 3.7], ["tm6", 3.05, 3.3], ["tw2", -1.9, 2.7]];
  Object.assign(CAMS, { S19: { set: "house", from: C_([1.15, 1.65, 1.0], [1.1, 1.45, 5.8], 960), to: C_([1.15, 1.65, 1.4], [1.1, 1.45, 5.8], 1040), o: { mode: "day", blinds: true, doorDark: true, people: (u, t) => {
    const P = [], G = geo("marshal"), pr = TRIPS.map((q) => ramp(u, q.t0, q.t0 + 0.3)), bump = (p, a, b) => Math.sin(PI * ramp(p, a, b));
    CROWD.forEach(([who, x, z], i) => P.push({ who, back: i % 2 === 0, q: i % 2 === 0 ? 0 : (x < 0.5 ? 0.75 : -0.75), pos: [x, 0, z], lo: 0.92, e: { look: [i % 2 ? 0.5 : 0, -0.3], mouth: i % 3 === 0 && Math.sin(t * 5 + i) > 0.2 ? "open" : "line" }, armBend: 8 }));
    TRIPS.forEach((q, i) => { const p = pr[i]; if (p >= 1) return; const [x0, z0, d] = along(p), x = x0 + q.sx * (1 - ramp(p, 0, 0.35)), zin = ramp(z0, 5.6, 6.0), fade = 1 - ramp(z0, 5.95, 6.25);
      P.push({ who: q.who, back: true, pos: [x, sY(z0), z0], walk: p > 0 ? (d / 1.5) % 1 : undefined, lo: 0.92, lit: lerp(0.95, 0.18, zin), alpha: fade, noShadow: z0 > 5.9, armBend: 8, armSw: p > 0 ? 18 : 0, e: { look: [0.3, -0.2], mouth: "line" } }); });
    const pulse = Math.max(...pr.map((p) => bump(p, 0.55, 0.95)));
    P.push({ who: "marshal", q: 0, pos: [1.1, EX.pf, 5.05], lo: 1, e: { turn: 0.6 * pulse, mouth: "open", brow: -0.7, look: [0.3 * pulse, 0.1] }, arms: [{ to: [-190, G.shY - 30 - 30 * pulse], elbow: [-200, G.shY + 130], pose: "palm" }, "hip"] });
    return P; } } } }); }
