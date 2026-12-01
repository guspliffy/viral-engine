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
  lights.forEach((L, i) => { const gid = uid("gh"); mask += `<radialGradient id="${gid}"><stop offset="0" stop-color="#000" stop-opacity="${n(L.k)}"/><stop offset="0.35" stop-color="#000" stop-opacity="${n(0.75 * L.k)}"/><stop offset="0.65" stop-color="#000" stop-opacity="${n(0.32 * L.k)}"/><stop offset="0.88" stop-color="#000" stop-opacity="${n(0.08 * L.k)}"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><ellipse cx="${n(L.x)}" cy="${n(L.y)}" rx="${n(L.r)}" ry="${n(L.r * 0.92)}" fill="url(#${gid})"/>`; gl += pool(L.x, L.y, L.r * 0.4, L.r * 0.37, M.glow, 0.3 * L.k, "soft-light"); });
  for (const [p, rM] of holes) { const c = toCam(K, p); if (c[2] < 0.3) continue; const q = proj(K, p), r = rM * K.f3 / c[2]; { const hid = uid("gh"); mask += `<radialGradient id="${hid}"><stop offset="0" stop-color="#000" stop-opacity="0.9"/><stop offset="0.4" stop-color="#000" stop-opacity="0.6"/><stop offset="0.7" stop-color="#000" stop-opacity="0.25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r * 1.3)}" ry="${n(r * 1.6)}" fill="url(#${hid})"/>`; } }
  return `<defs>${mask}</mask></defs><rect width="1080" height="1920" fill="${mix("#ffffff", M.grade, clamp(amt))}" mask="url(#${id})" style="mix-blend-mode:multiply"/>` + gl;
}
// v2: every light pool is a soft radial (5 stops, no outline, no facets)
const radial = (id, col, op) => `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${n(op)}"/><stop offset="0.25" stop-color="${col}" stop-opacity="${n(op * 0.7)}"/><stop offset="0.5" stop-color="${col}" stop-opacity="${n(op * 0.34)}"/><stop offset="0.78" stop-color="${col}" stop-opacity="${n(op * 0.1)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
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
  const ix = x + lk[0] * r * 0.45, iy = y + ry * 0.1 + lk[1] * ry * 0.48, ir = r * (0.52 - 0.12 * sh);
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
  if (o.noKit) return h;   // v3 close-ups: the rounded kit (roundKit) draws nose, moustache and mouth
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

// ---- THE CAST's heads. One parametric head: skull + ears (headBase), the face (faceF: eyes with lids + lashes + iris,
// brows, nose, lips; mouths incl. the gap-tooth "grin"), then the hair by style, age lines, the fire's under-light.
const HD = {   // 1912 Villisca. Adults 1 : 6.2-6.4 (head = 2.15 hh), children 1 : 4.6-5.2 (A4.1)
  josiah: { hw: 50, hh: 61, hair: "#3a2a22", style: "side", seed: 61300, bags: 1, iris: "#4a3a2a", mous: 1, sk: "#e8b48e", jaw: 0.88, lipK: 0.3 },
  sarah: { hw: 45, hh: 57, hair: "#4a2a1e", style: "pin", seed: 61200, lashes: 2, bags: 1, iris: "#4a6a52", lipK: 0.48, jaw: 0.8, sk: "#efc0a0" },
  herman: { hw: 45, hh: 56, hair: "#5a3a24", style: "side", seed: 61610, bags: 0, iris: "#4a3626", blush: true, freckles: true, lipK: 0.36, jaw: 0.8, browW: 3.2 },
  katherine: { hw: 44, hh: 55, hair: "#7a4a2a", style: "long", seed: 61510, lashes: 2, bags: 0, iris: "#4a6a52", blush: true, lipK: 0.45, jaw: 0.77, browW: 3 },
  boyd: { hw: 43, hh: 54, hair: "#9a6a36", style: "cow", seed: 61620, bags: 0, iris: "#3a4a6a", blush: true, freckles: true, lipK: 0.36, jaw: 0.78, browW: 3.2, cow: 0.6 },
  paul: { hw: 42, hh: 53, hair: "#c8984e", style: "cow", seed: 61630, bags: 0, iris: "#3a5a7a", blush: true, lipK: 0.4, jaw: 0.76, browW: 3, cow: 0.9 },
  lena: { hw: 45, hh: 56, hair: "#6a4a2a", style: "braids", seed: 61520, lashes: 2, bags: 0, iris: "#4a3a2a", blush: true, lipK: 0.45, jaw: 0.78, browW: 3 },
  ina: { hw: 43, hh: 54, hair: "#b8864a", style: "braids", seed: 61530, lashes: 2, bags: 0, iris: "#4a6a8a", blush: true, freckles: true, lipK: 0.45, jaw: 0.76, browW: 3 },
  mary: { hw: 46, hh: 58, hair: "#b0aaa4", style: "pin", seed: 62010, lashes: 1, bags: 2, iris: "#5a4030", age: 2, sk: "#efc4a6", lipK: 0.36, jaw: 0.82, specs: true },
  ross: { hw: 50, hh: 61, hair: "#5a4232", style: "side", seed: 61410, bags: 1, iris: "#3a4a5a", mous: 1, sk: "#e2a882", jaw: 0.9, lipK: 0.3, age: 1, bones: true },
  marshal: { hw: 51, hh: 62, hair: "#4a3a30", style: "hat", seed: 61710, bags: 1, iris: "#3a4a5a", mous: 1, sk: "#e6ac88", jaw: 0.92, lipK: 0.28, age: 1 },
  preacher: { hw: 42, hh: 60, hair: "#2a2224", style: "side", seed: 61810, bags: 1, iris: "#3a3a3a", sk: "#ecc8ac", jaw: 0.74, lipK: 0.26, bones: true, ears: 1.4 },
  senator: { hw: 56, hh: 62, hair: "#e4e0d8", style: "short", seed: 61910, bags: 2, iris: "#4a4a5a", mous: 1, sk: "#f0bca0", jaw: 0.98, lipK: 0.32, age: 2 },
  // townspeople (mid-ground; the same rig, simpler dress)
  manA: { hw: 50, hh: 61, hair: "#2a2024", style: "hat", seed: 62200, bags: 1, iris: "#3a2a20", mous: 1, sk: "#d89a74", jaw: 0.86, lipK: 0.3 },
  manB: { hw: 50, hh: 61, hair: "#5a4030", style: "short", seed: 62310, bags: 0, iris: "#3a4a5a", sk: "#f0c4a2", jaw: 0.84, lipK: 0.3 },
  womanA: { hw: 45, hh: 57, hair: "#2a2026", style: "pin", seed: 62400, lashes: 2, bags: 0, iris: "#4a3020", sk: "#e8b08a", lipK: 0.5, jaw: 0.78 },
  womanB: { hw: 45, hh: 57, hair: "#a8743a", style: "pin", seed: 62500, lashes: 2, bags: 0, iris: "#4a6a8a", lipK: 0.5, jaw: 0.78, blush: true },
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
// v3 (Fable r2 fix 1): the rounded face kit for big close-ups: a soft bulb nose, a two-lobe moustache, an open mouth
// (smooth curves, no facets at 2.5x), in faceF's space
function roundKit(hw, hh, sk, lip, mous, e = {}) {
  const ik = PAL.ink, ny = hh * 0.27, skL = mix(sk, "#ffffff", 0.12), skS = mix(sk, "#8a4a60", 0.35), my = mous ? hh * 0.68 : hh * 0.6, P = (d, f, w = 2.4, x = "") => `<path d="${d}" fill="${f}" stroke="${ik}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;
  let s = `<path d="M${n(hw * 0.05)},${n(-hh * 0.04)} Q${n(hw * 0.09)},${n(ny - hh * 0.06)} ${n(hw * 0.12)},${n(ny)}" fill="none" stroke="${ik}" stroke-width="1.6" opacity="0.5"/>`;
  s += P(`M${n(-hw * 0.06)},${n(ny - hh * 0.07)} C${n(-hw * 0.2)},${n(ny + hh * 0.0)} ${n(-hw * 0.2)},${n(ny + hh * 0.12)} ${n(-hw * 0.07)},${n(ny + hh * 0.12)} Q0,${n(ny + hh * 0.15)} ${n(hw * 0.07)},${n(ny + hh * 0.12)} C${n(hw * 0.2)},${n(ny + hh * 0.12)} ${n(hw * 0.2)},${n(ny + hh * 0.0)} ${n(hw * 0.06)},${n(ny - hh * 0.07)}`, skL, 2.2);
  s += `<path d="M${n(hw * 0.02)},${n(ny - hh * 0.02)} C${n(hw * 0.14)},${n(ny + hh * 0.0)} ${n(hw * 0.16)},${n(ny + hh * 0.1)} ${n(hw * 0.06)},${n(ny + hh * 0.115)}" fill="${skS}" opacity="0.45"/>`;
  for (const sd of [-1, 1]) s += `<ellipse cx="${n(sd * hw * 0.065)}" cy="${n(ny + hh * 0.1)}" rx="${n(hw * 0.035)}" ry="${n(hh * 0.016)}" fill="${mix(skS, "#2a1018", 0.45)}"/>`;
  // the mouth: open 10 units (25 px at the close-up's 2.5x), dark red inside, soft lips
  const mw = hw * 0.2, mh = 5;
  s += P(`M${n(-mw)},${n(my)} Q${n(-mw * 0.5)},${n(my - mh - 3)} 0,${n(my - mh - 1)} Q${n(mw * 0.5)},${n(my - mh - 3)} ${n(mw)},${n(my)} Q${n(mw * 0.5)},${n(my + mh + 5)} 0,${n(my + mh + 5)} Q${n(-mw * 0.5)},${n(my + mh + 5)} ${n(-mw)},${n(my)}Z`, lip, 2);
  s += `<path d="M${n(-mw * 0.78)},${n(my)} Q0,${n(my - mh - 0.5)} ${n(mw * 0.78)},${n(my)} Q0,${n(my + mh + 1)} ${n(-mw * 0.78)},${n(my)}Z" fill="#6a2a2a"/>`;
  s += `<path d="M${n(-mw * 0.3)},${n(my + mh + 2.5)} Q0,${n(my + mh + 3.5)} ${n(mw * 0.3)},${n(my + mh + 2.5)}" stroke="${mix(lip, "#ffffff", 0.45)}" stroke-width="1.6" fill="none" opacity="0.7"/>`;
  if (mous) { const y0 = ny + hh * 0.15; s += P(`M0,${n(y0 + hh * 0.02)} C${n(-hw * 0.1)},${n(y0 - hh * 0.02)} ${n(-hw * 0.34)},${n(y0)} ${n(-hw * 0.42)},${n(y0 + hh * 0.13)} C${n(-hw * 0.3)},${n(y0 + hh * 0.16)} ${n(-hw * 0.12)},${n(y0 + hh * 0.14)} 0,${n(y0 + hh * 0.1)} C${n(hw * 0.12)},${n(y0 + hh * 0.14)} ${n(hw * 0.3)},${n(y0 + hh * 0.16)} ${n(hw * 0.42)},${n(y0 + hh * 0.13)} C${n(hw * 0.34)},${n(y0)} ${n(hw * 0.1)},${n(y0 - hh * 0.02)} 0,${n(y0 + hh * 0.02)}Z`, mous, 2.2);
    for (let i = 0; i < 6; i++) { const sd = i < 3 ? -1 : 1, k = (i % 3) / 2; s += `<path d="M${n(sd * hw * (0.06 + 0.1 * k))},${n(y0 + hh * 0.04)} Q${n(sd * hw * (0.12 + 0.12 * k))},${n(y0 + hh * 0.08)} ${n(sd * hw * (0.16 + 0.16 * k))},${n(y0 + hh * 0.12)}" stroke="${mix(mous, "#000000", 0.35)}" stroke-width="1.4" fill="none" opacity="0.7"/>`; } }
  return s;
}
// the end of a plait: a small ribbon bow and a short loose tuft (no bobble)
const plaitEnd = (x, y, w, a, hair) => g(`<path d="M${n(-w)},0 L${n(-w * 2.2)},${n(-w * 0.9)} L${n(-w * 2.2)},${n(w * 0.9)}Z M${n(w)},0 L${n(w * 2.2)},${n(-w * 0.9)} L${n(w * 2.2)},${n(w * 0.9)}Z" fill="#7a5a8a" stroke="${PAL.ink}" stroke-width="2"/><rect x="${n(-w)}" y="${n(-w * 0.5)}" width="${n(w * 2)}" height="${n(w)}" fill="#8a6a9a" stroke="${PAL.ink}" stroke-width="2"/><path d="M${n(-w * 0.7)},${n(w * 0.5)} Q${n(-w * 0.9)},${n(w * 2)} ${n(-w * 0.3)},${n(w * 2.6)} M0,${n(w * 0.5)} Q0,${n(w * 2.2)} ${n(w * 0.2)},${n(w * 2.8)} M${n(w * 0.7)},${n(w * 0.5)} Q${n(w * 0.9)},${n(w * 2)} ${n(w * 0.5)},${n(w * 2.5)}" stroke="${hair}" stroke-width="${n(w * 0.45)}" stroke-linecap="round" fill="none"/>`, { x, y, r: a });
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
    if (st === "pin") { for (let i = 0; i < 7; i++) { const sd = i < 3 ? -1 : i > 3 ? 1 : 0, k = Math.abs(i - 3) / 3; if (!sd) continue; h += fine(pp(sd * hw * 0.04, -hh * 0.98, sd * hw * (0.3 + 0.55 * k), -hh * (0.7 - 0.3 * k), sd * hw * (0.2 + 0.4 * k), hh * 0.36), { w: 2, col: i % 2 ? hd : mix(hair, "#ffffff", 0.35), op: 0.8 }); }
      h += ink(pp(0, -hh * 1.0, 0, -hh * 0.5), { w: 2.2, col: mix(hair, "#000000", 0.5), op: 0.8 });
      h += shape(ell(0, hh * 0.5, hw * 0.48, hh * 0.3, 13), mix(hair, "#ffffff", 0.08), { seed: seed + 8, w: 3 }) + [0.72, 0.46, 0.22].map((k) => `<path d="M${n(-hw * 0.4 * k)},${n(hh * 0.5)} A${n(hw * 0.42 * k)},${n(hh * 0.26 * k)} 0 1 1 ${n(hw * 0.4 * k)},${n(hh * 0.52)}" stroke="${hd}" stroke-width="2" fill="none" opacity="0.8"/>`).join("") + ink(pp(hw * 0.3, hh * 0.32, hw * 0.62, hh * 0.22), { w: 3, col: "#8a8070" }); }
    if (st === "cow") h += cowlick(hw, hh, hair, hd, seed, sw, d.cow ?? 0.8);
    if (st === "hat") h += hat(hw, hh, seed, true);
    if (st === "cap" || st === "visor" || st === "flat") h += capHat(st, hw, hh, seed, true, sw);
    if (st === "braid") h += tube(pp(0, -hh * 0.4, sw * 0.5, hh * 0.9, sw, hh * 2.4), [hw * 0.5, hw * 0.44, hw * 0.3], hair, { seed: seed + 70, w: 3 }) + [0, 1, 2, 3, 4, 5].map((i) => fine(pp(-hw * 0.16 + sw * i / 6, hh * (0.1 + i * 0.36), sw * i / 6, hh * (0.2 + i * 0.36), hw * 0.16 + sw * i / 6, hh * (0.1 + i * 0.36)), { w: 1.8, col: mix(hair, "#ffffff", 0.2) })).join("");
    if (st === "long") h += shape(pp(-hw * 1.1, -hh * 0.5, -hw * 1.24 + sw, hh * 1.7, 0, hh * 1.9 + sw, hw * 1.24 + sw, hh * 1.7, hw * 1.1, -hh * 0.5), hair, { seed: seed + 71, w: 3.2 }) + strands((u) => pp(-hw + u * 2 * hw, -hh * 0.6, -hw * 1.1 + u * 2.2 * hw + sw, hh * 1.7), (u) => (u > 0.3 && u < 0.6 ? "#4a4048" : mix(hair, "#ffffff", 0.3)), seed + 72, 6);
    if (d.grey) for (const sd of [-1, 1]) h += ink(pp(sd * hw * 0.98, -hh * 0.4, sd * hw * 0.94, hh * 0.1), { w: 5, col: "#a8a0a0", op: 0.8 });
    return h;
  }
  const trn = clamp(e.turn || 0, -1, 1);
  if (e.puff) for (const sd of [-1, 1]) h += g(`<ellipse cx="${n(sd * hw * 0.62)}" cy="${n(hh * 0.5)}" rx="${n(hw * 0.4)}" ry="${n(hh * 0.27)}" fill="${sk}"/><path d="M${n(sd * hw * 0.86)},${n(hh * 0.3)} Q${n(sd * hw * 1.1)},${n(hh * 0.56)} ${n(sd * hw * 0.74)},${n(hh * 0.76)}" stroke="${PAL.ink}" stroke-width="2.6" fill="none"/><ellipse cx="${n(sd * hw * 0.5)}" cy="${n(hh * 0.44)}" rx="${n(hw * 0.16)}" ry="${n(hh * 0.08)}" fill="#e88a8a" opacity="0.4"/>`, { x: trn * hw * 0.56 });
  h += g(faceF(e, hw, hh, seed + 10, { sk, blush: d.blush, bags: d.bags ?? 0, lashes: d.lashes || 0, iris: d.iris, lip, noKit: e.noKit, lines: d.age > 1 || !!d.mous, browW: d.browW ?? (d.lashes ? 2.1 : 4.2), bones: d.bones, gap: d.gap, grinK: e.grinK, my: d.mous ? hh * 0.66 : undefined }), { x: trn * hw * 0.56, sx: 1 - 0.2 * Math.abs(trn) });
  if (d.age) { for (const sd of [-1, 1]) for (let i = 0; i < d.age + 1; i++) h += fine(pp(sd * hw * 0.74, -hh * 0.1 + i * 7, sd * hw * 0.86, -hh * 0.06 + i * 10), { w: 1.4, op: 0.5 }); for (let i = 0; i < d.age; i++) h += fine(pp(-hw * 0.4, -hh * (0.5 - i * 0.09), 0, -hh * (0.54 - i * 0.09), hw * 0.4, -hh * (0.5 - i * 0.09)), { seed: seed + 30 + i, w: 1.6, op: 0.5 }); }
  if (d.age > 1) for (const sd of [-1, 1]) h += fine(pp(sd * hw * 0.5, hh * 0.52, sd * hw * 0.46, hh * 0.78), { w: 1.6, op: 0.5 }) + fine(pp(sd * hw * 0.2, hh * 0.06, sd * hw * 0.42, hh * 0.2, sd * hw * 0.6, hh * 0.22), { w: 1.4, op: 0.4 });
  const fx_ = trn * hw * 0.56;
  if (d.freckles) h += g(dots(-hw * 0.66, hh * 0.1, hw * 1.32, hh * 0.18, 18, { seed: seed + 11, col: "#b87050", r0: 1.5, op: 0.7 }), { x: fx_ });
  if (e.noKit) h += g(roundKit(hw, hh, sk, lip, d.mous ? mix(hair, "#8a8088", 0.45) : null, e), { x: fx_ }); else if (d.mous) h += g(shape(pp(-hw * 0.46, hh * 0.58, -hw * 0.12, hh * 0.42, 0, hh * 0.46, hw * 0.12, hh * 0.42, hw * 0.46, hh * 0.58, hw * 0.3, hh * 0.63, 0, hh * 0.55, -hw * 0.3, hh * 0.63), mix(hair, "#8a8088", 0.3), { seed: seed + 32, w: 2.6 }) + strands((u) => pp(-hw * 0.36 + u * hw * 0.72, hh * 0.46, -hw * 0.4 + u * hw * 0.8, hh * 0.6), hd, seed + 34, 6), { x: fx_ });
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
  } else if (st === "greybraid") {   // v2 S20: parted grey hair drawn back, the ears free, 5-6 lighter streaks, a loose braid over one shoulder
    h += shape(capPts(hw, hh, [hw * 0.98, -hh * 0.2, hw * 0.62, -hh * 0.52, hw * 0.1, -hh * 0.7, -hw * 0.22, -hh * 0.86, -hw * 0.5, -hh * 0.66, -hw * 0.98, -hh * 0.2]), hair, { seed: seed + 33, jit: 1.2, w: 3.4 }) + ink(pp(-hw * 0.24, -hh * 1.16, -hw * 0.22, -hh * 0.86), { w: 2.4, col: hd });
    for (let i = 0; i < 6; i++) { const u = i / 5, sd = u < 0.34 ? -1 : 1, x0 = -hw * 0.24 + sd * hw * 0.06; h += ink(pp(x0, -hh * (1.12 - 0.03 * i), lerp(-hw * 0.7, hw * 0.75, u), -hh * (1.0 - 0.06 * Math.abs(u - 0.3)), lerp(-hw * 0.98, hw * 0.98, u), -hh * (0.28 + 0.12 * Math.sin(u * PI))), { w: 2.2, col: mix(hair, "#ffffff", 0.45), op: 0.8, taper: 0.3 }); }
    if (!e.noBraid) { h += tube(pp(hw * 0.8, hh * 0.05, hw * 1.02 + sw, hh * 0.6, hw * 0.9 + sw, hh * 1.3, hw * 0.7 + sw * 1.4, hh * 1.9), [hw * 0.3, hw * 0.28, hw * 0.24, hw * 0.16], hair, { seed: seed + 37, w: 2.8 });
    for (let i = 0; i < 6; i++) { const y = hh * (0.3 + i * 0.27), x = hw * (0.98 - 0.05 * i) + sw * i / 5; h += fine(pp(x - hw * 0.13, y - 8, x + hw * 0.1, y + 8), { w: 1.8, op: 0.6 }); }
    h += plaitEnd(hw * 0.7 + sw * 1.4, hh * 1.9, hw * 0.16, 0, hair); }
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
    if (st !== "visor") h += shape(capPts(hw, hh, [hw * 0.9, -hh * 0.5, hw * 0.3, -hh * 0.66, -hw * 0.3, -hh * 0.66, -hw * 0.88, -hh * 0.46]), hair, { seed: seed + 33, jit: 1.5, w: 3.4 });
    if (d.grey || d.age > 1) for (const sd of [-1, 1]) h += ink(pp(sd * hw * 0.99, -hh * 0.5, sd * hw * 0.96, -hh * 0.12), { w: 5, col: "#c8c0b8", op: 0.85 });
    h += capHat(st, hw, hh, seed, false, sw);
  } else if (st === "hat") h += hat(hw, hh, seed, false);
  // loose wisps at the temples + a flyaway on the crown (they sway with the head)
  if (d.specs) { const sx_ = trn * hw * 0.56, ey = -hh * 0.06, er = hw * 0.2; for (const sd of [-1, 1]) h += ink(ell(sx_ + sd * hw * 0.37 * (1 - 0.16 * Math.abs(trn)), ey, er * 1.45, er * 1.25, 14), { w: 3, closed: true, col: "#5a4a3a", seed: seed + 80 + sd }) + `<ellipse cx="${n(sx_ + sd * hw * 0.37 - er * 0.5)}" cy="${n(ey - er * 0.5)}" rx="${n(er * 0.35)}" ry="${n(er * 0.2)}" fill="#ffffff" opacity="0.55"/>`; h += ink(pp(sx_ - hw * 0.12, ey - 3, sx_, ey - 7, sx_ + hw * 0.12, ey - 3), { w: 2.6, col: "#5a4a3a" }) + (Math.abs(trn) < 0.3 ? ink(pp(-hw * 0.66, ey - 4, -hw * 1.0, ey - 10), { w: 2.4, col: "#5a4a3a" }) + ink(pp(hw * 0.66, ey - 4, hw * 1.0, ey - 10), { w: 2.4, col: "#5a4a3a" }) : ""); }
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
    // v3: a bald skin crown with 5 combed-over grey strands, grey tufts above the ears (no skullcap)
    for (let i = 0; i < 5; i++) { const y0 = -hh * (0.7 + 0.06 * i), c = -hh * (0.86 + 0.04 * Math.min(i, 4 - i)); s += `<path d="M${n(-hw * 0.86)},${n(y0)} Q${n(-hw * 0.1)},${n(c - hh * 0.06)} ${n(hw * 0.84)},${n(y0 + hh * 0.06)}" stroke="#b8b2aa" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.95"/>`; }
    for (const sd of [-1, 1]) for (const [x, y, r] of [[0.98, -0.36, 0.11], [1.06, -0.22, 0.12], [1.0, -0.08, 0.1], [0.9, -0.28, 0.09]]) s += `<circle cx="${n(sd * hw * x)}" cy="${n(hh * y)}" r="${n(hw * r)}" fill="#cfc9c0" stroke="#6a645e" stroke-width="1.6"/>`;
    s += ink(pp(-hw * 1.02, -hh * 0.66, 0, -hh * 0.72, hw * 1.02, -hh * 0.66), { w: 5, col: "#1a4a2a" });   // the thin band
    if (!back) s += `<path d="${pth(pp(-hw * 1.0, -hh * 0.66, hw * 1.0, -hh * 0.66, hw * 1.15, -hh * 0.5, 0, -hh * 0.34, -hw * 1.15, -hh * 0.5))}Z" fill="#4ab070" opacity="0.38"/>` + ink(pp(-hw * 1.2, -hh * 0.34, 0, -hh * 0.22, hw * 1.2, -hh * 0.34), { w: 3, col: "#1a4a2a" }) + ink(pp(-hw * 1.0, -hh * 0.62, -hw * 1.2, -hh * 0.34), { w: 2.4, col: "#1a4a2a" }) + ink(pp(hw * 1.0, -hh * 0.62, hw * 1.2, -hh * 0.34), { w: 2.4, col: "#1a4a2a" }) + ink(pp(-hw * 0.6, -hh * 0.44, hw * 0.2, -hh * 0.5), { w: 3, col: "#d8ffe0", op: 0.5 });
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
  if (!back) s += `<g opacity="${lite ? 0.3 : 0.32}">` + (op_(shape(pp(-hw * 1.0, -hh * 0.5, hw * 1.0, -hh * 0.5, hw * 0.96, hh * 0.1, hw * 0.7, hh * 0.44, 0, hh * 0.36, -hw * 0.7, hh * 0.44, -hw * 0.96, hh * 0.1), "#241a38", { line: false }), 0.86) + op_(shape(pp(-hw * 0.9, hh * 0.3, 0, hh * 0.3, hw * 0.9, hh * 0.3, hw * 0.6, hh * 0.9, 0, hh * 1.02, -hw * 0.6, hh * 0.9), "#3a2a50", { line: false }), 0.3)) + "</g>";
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
let Q3ID = 0;
export function fig(o) {
  const d = HD[o.who], seed = o.seed || d.seed + 500, { H = 760, bw = 112, kind = "skirt", col = "#7a8a6a", back = false, walk = 0 } = o, hh = d.hh, hw = d.hw;
  const L = idle(seed), br = o.still ? 0 : L.breath, sit = o.pose === "sit", sw = walk ? Math.sin(walk * 2 * PI) : 0, sway = o.still ? 0 : L.sway;
  const chair = o.pose === "chair", seat = o.seat ?? 215, w0 = -(H - hh * 1.13) + hh * 1.02 + 20 + H * 0.29;
  const dy = sit ? H * 0.4 : chair ? -w0 - seat - 64 : 0, bob = walk ? Math.abs(Math.cos(walk * 2 * PI)) * 11 : 0;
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
    const knY = -seat + 36, pants = kind === "pants", spread = o.knees ?? (pants ? 0.32 : 0.3), sh = mix(pants ? legs : skc, "#1a1440", 0.4);
    // the bentwood chair he sits on, drawn behind him: the back hoop round his shoulders, the seat's rim at his hips, four legs
    if (o.chairDraw === false && o.seatCol) { const cw = bw * (o.seatW || 1.25), sy = -seat - 8; s += shape(pp(-cw, sy - 14, cw, sy - 14, cw * 1.02, sy + 50, -cw * 1.02, sy + 50), o.seatCol, { seed: seed + 85, w: 2.6 }) + op_(shape(pp(-cw, sy + 20, cw, sy + 20, cw * 1.02, sy + 50, -cw * 1.02, sy + 50), mix(o.seatCol, "#1a1030", 0.5), { line: false }), 0.5); }
    if (o.chairDraw !== false) { const cc = o.chairCol || "#6a3e22", cw = bw * 0.82, sy = -seat - 8, by = shY + tH * 0.22;
      for (const sd of [-1, 1]) s += tube(pp(sd * cw * 0.86, 0, sd * cw * 0.9, sy), [14, 12], cc, { seed: seed + 80 + sd, w: 2.6 }) + tube(pp(sd * cw * 0.55, -14, sd * cw * 0.6, sy), [11, 10], mix(cc, "#1a1030", 0.35), { seed: seed + 82 + sd, w: 2.2 });
      s += ink(pp(-cw * 0.86, by + 60, -cw * 0.9, by, -cw * 0.6, by - 40, 0, by - 52, cw * 0.6, by - 40, cw * 0.9, by, cw * 0.86, by + 60, cw * 0.9, sy), { w: 15, col: PAL.ink }) + ink(pp(-cw * 0.86, by + 60, -cw * 0.9, by, -cw * 0.6, by - 40, 0, by - 52, cw * 0.6, by - 40, cw * 0.9, by, cw * 0.86, by + 60, cw * 0.9, sy), { w: 9.5, col: cc });
      s += ink(pp(-cw * 0.9, sy, -cw * 0.88, by + 60), { w: 15, col: PAL.ink }) + ink(pp(-cw * 0.9, sy, -cw * 0.88, by + 60), { w: 9.5, col: cc });
      s += shape(pp(-cw * 0.74, sy - 10, cw * 0.74, sy - 10, cw * 0.78, sy + 12, -cw * 0.78, sy + 12), cc, { seed: seed + 84, w: 2.6 }) + ink(pp(-cw * 0.7, -70, cw * 0.7, -70), { w: 7, col: mix(cc, "#1a1030", 0.3) }); }
    const qk = (o.back ? 0 : clamp(o.q || 0, -1, 1)) * bw * 0.34;   // 3/4: the knees swing toward the side he faces
    // v4 o.dangle: a child's feet hang short of the floor (shin = dangle px below the knee); o.bench (from behind): a piano bench,
    // the shins beyond it, one knee out to the side (Sol r1 fixes 7, 18)
    if (o.bench && o.back) { const sy = -seat - 4, bc = o.bench, bwid = bw * 0.82, dk = mix(legs, "#0a0818", 0.3), ks = o.bench.knee || -1;
      for (const sd of [-1, 1]) s += tube(pp(sd * bw * 0.24, sy + 20, sd * bw * 0.27, -46), [bw * 0.26, bw * 0.22], dk, { seed: seed + 10 + sd, w: 2.8 }) + g(foot(0, 0, sd), { x: sd * bw * 0.27, y: -36, sx: 0.8 });
      s += tube(pp(ks * bw * 0.4, sy - 10, ks * bw * 0.86, sy - 2, ks * bw * 1.02, sy + 18), [bw * 0.42, bw * 0.38, bw * 0.34], legs, { seed: seed + 13, w: 3 }) + tube(pp(ks * bw * 1.0, sy + 16, ks * bw * 1.04, -40), [bw * 0.33, bw * 0.28], legs, { seed: seed + 14, w: 3 }) + g(foot(0, 0, ks), { x: ks * bw * 1.05, y: 0, sx: 0.9 }) + fine(pp(ks * bw * 0.9, sy - 6, ks * bw * 1.06, sy + 12), { w: 2, op: 0.6 });
      for (const sd of [-1, 1]) s += tube(pp(sd * bwid * 0.9, sy + 30, sd * bwid * 0.92, 0), [16, 14], bc.col, { seed: seed + 80 + sd, w: 2.4 });
      s += poly(pp(-bwid, sy - 4, bwid, sy - 4, bwid, sy + 34, -bwid, sy + 34), bc.col, { seed: seed + 84, w: 2.6 }) + poly(pp(-bwid, sy - 4, bwid, sy - 4, bwid * 0.92, sy - 26, -bwid * 0.92, sy - 26), mix(bc.col, "#ffffff", 0.16), { seed: seed + 85, w: 2.2 }); }
    else for (const sd of [-1, 1]) { const kx = sd * bw * spread + qk, fx = sd * bw * (spread + 0.04) + qk * 1.2, fy = o.dangle ? knY + o.dangle : -30, lf = o.dangle ? -fy - 30 : 0; s += (pants ? tube(pp(kx, knY + 10, fx, fy), [bw * 0.42, bw * 0.34], legs, { seed: seed + 10 + sd, w: 3.2 }) : tube(pp(kx * 0.9, knY + 20, fx * 0.9, fy), [bw * 0.24, bw * 0.18], legs, { seed: seed + 10 + sd, w: 2.8 })) + foot(pants ? fx : fx * 0.9, lf, sd); }
    if (pants) { const lap = pp(-hip, waist - 6, hip, waist - 6, bw * (spread + 0.24) + qk, knY - 18, bw * (spread + 0.22) + qk, knY + 24, bw * 0.06 + qk, knY + 14, qk, knY - 4, -bw * 0.06 + qk, knY + 14, -bw * (spread + 0.22) + qk, knY + 24, -bw * (spread + 0.24) + qk, knY - 18);
      s += shape(lap, legs, { seed: seed + 9, w: 3.2 }) + op_(shape(pp(-bw * (spread + 0.2), knY + 6, bw * (spread + 0.2), knY + 6, bw * (spread + 0.2), knY + 26, -bw * (spread + 0.2), knY + 26), sh, { line: false }), 0.5);
      if (!o.back) for (const sd of [-1, 1]) s += op_(shape(ell(sd * bw * spread, knY - 14, bw * 0.17, bw * 0.11, 10), mix(legs, "#ffffff", 0.3), { line: false }), 0.55);   // v3: no knee highlights from behind
      for (const sd of [-1, 1]) s += fine(pp(sd * bw * (spread - 0.12), knY + 4, sd * bw * spread, knY - 8, sd * bw * (spread + 0.12), knY + 4), { w: 1.8, op: 0.55 }) + fine(pp(sd * hip * 0.6, waist + 6, sd * bw * spread, knY - 14), { w: 1.6, op: 0.4 }); }
    else { const hemY = kind === "long" ? -26 : knY + (o.sag ? 64 : 110), P = pp(-hip, waist - 6, hip, waist - 6, bw * (spread + 0.3), knY - 10, bw * (spread + 0.34) + sway * 3, hemY, 0, hemY + 6 + (o.sag ? 74 : 0), -bw * (spread + 0.34) + sway * 3, hemY, -bw * (spread + 0.3), knY - 10);
      if (o.sag) for (const sd of [-1, 1]) s += "";
      s += cloth(P.map(([x, y]) => [x + qk * clamp((y - waist) / (knY - waist)), y]), skc, { seed: seed + 30, pat: o.skirtPat ?? o.pat, w: 3.4 }) + op_(shape(pp(-bw * 0.6 + qk, knY + 10, bw * 0.6 + qk, knY + 10, bw * 0.62 + qk, hemY, -bw * 0.62 + qk, hemY), sh, { line: false }), 0.42) + foldsV(-bw * 0.4 + qk, bw * 0.4 + qk, knY + 30, hemY, 4, seed + 32, sway * 3);
      // the lap: the top of the thighs catches the light, the knees two soft bumps, a shadow line under them
      if (!o.back) s += op_(shape(pp(-hip * 0.92, waist + 6, hip * 0.92, waist + 6, bw * (spread + 0.26) + qk, knY - 12, -bw * (spread + 0.26) + qk, knY - 12), mix(skc, "#ffffff", 0.45), { line: false }), 0.4);
      if (o.sag) for (const sd of [-1, 1]) { const kx = sd * bw * spread + qk; s += op_(shape(ell(kx, knY - 14, bw * 0.2, bw * 0.13, 10), mix(skc, "#ffffff", 0.6), { line: false }), 0.7) + ink(pp(kx - sd * bw * 0.06, knY + 4, kx * 0.45, knY + 50, qk * 0.6, knY + 120), { w: 3, col: mix(skc, "#3a2a50", 0.45), op: 0.6, seed: seed + 50 + sd }); }
      for (const sd of [-1, 1]) s += fine(pp(sd * bw * (spread + 0.16) + qk, knY + 2, sd * bw * spread * 0.6 + qk, knY + 12, sd * bw * 0.04 + qk, knY + 2), { w: 2.2, op: 0.7 }); }
  } else for (const sd of [-1, 1]) {
    // v4 o.contra = the side of the RELAXED leg (Sol r1 fix 3): its knee bends in and down, its foot steps out on the toe; the
    // standing leg goes straight under the body
    const rl = o.contra === sd, sl = o.contra === -sd, st = sd * sw * bw * 0.36, lift = (walk ? Math.max(0, -sd * sw) * 34 : 0) + (o.step && o.step.sd === sd ? o.step.lift : 0) + (rl ? 10 : 0), fx = sd * bw * (kind === "pants" ? 0.3 : 0.2) + st + (rl ? sd * bw * 0.12 : sl ? -sd * bw * 0.1 : 0);
    if (kind === "pants") { const kx = sd * bw * 0.3 + st * 0.5 + (rl ? -sd * bw * 0.14 : sl ? -sd * bw * 0.04 : 0), ky = waist * 0.5 - lift * 0.5 + (rl ? 30 : 0); s += tube(pp(sd * bw * 0.27, waist + 10, kx, ky, fx, -28 - lift), o.knee ? [bw * 0.4, bw * 0.34, bw * 0.28] : [bw * 0.5, bw * 0.43, bw * 0.35], legs, { seed: seed + 10 + sd, w: 3.2 }) + (o.knee ? tube(pp(sd * bw * 0.27, waist + 6, (sd * bw * 0.27 + kx) / 2, (waist + ky) / 2, kx, ky + 26), [bw * 0.52, bw * 0.5, bw * 0.46], o.knee, { seed: seed + 14 + sd, w: 3.2 }) + ink(pp(kx - bw * 0.22, ky + 20, kx + bw * 0.22, ky + 22), { w: 3, op: 0.6 }) : "") + op_(shape(pp(kx + sd * bw * 0.04, ky + waist * 0.3, kx + sd * bw * 0.2, ky - 10, fx + sd * bw * 0.16, -60 - lift, fx + sd * bw * 0.06, -60 - lift, kx + sd * bw * 0.04, ky), mix(legs, "#0a0818", 0.4), { line: false }), 0.35) + fine(pp(kx - bw * 0.1, ky - 8, kx, ky - 2, kx + bw * 0.1, ky - 10), { seed: seed + 15 + sd, w: 1.8, op: 0.55 }) + fine(pp(fx - bw * 0.14, -70 - lift, fx, -62 - lift, fx + bw * 0.14, -72 - lift), { w: 1.6, op: 0.5 }) + fine(pp(sd * bw * 0.3, waist + 60, kx + sd * 4, ky - 40), { w: 1.6, op: 0.4 }); }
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
    let a = spec[i]; const S0 = { x: sd * sho * 0.9, y: shY + 30 }; let W_, E_ = null, pose = "open";
    if (a && a.to) { W_ = { x: a.to[0], y: a.to[1] }; pose = a.pose || "open"; if (a.elbow) E_ = { x: a.elbow[0], y: a.elbow[1] }; else if (a.bend !== 0) { a = { ...a, bend: a.bend ?? 0.1 }; const dx = W_.x - S0.x, dy_ = W_.y - S0.y, L_ = Math.hypot(dx, dy_) || 1; let px = -dy_ / L_, py = dx / L_; if (py < 0) { px = -px; py = -py; } E_ = { x: (S0.x + W_.x) / 2 + px * a.bend * L_, y: (S0.y + W_.y) / 2 + py * a.bend * L_ }; } }
    else if (a === "lap") { const kn = chair ? -seat + 36 : waist + 30; E_ = { x: sd * (sho + 14), y: shY + 30 + ak * 0.52 }; W_ = chair ? { x: sd * bw * 0.44, y: kn - 34 } : { x: sd * bw * 0.34, y: kn }; pose = "palm"; }
    else if (a === "hip") { E_ = { x: sd * (sho + ak * 0.3), y: shY + ak * 0.56 }; W_ = { x: sd * hip * 0.92, y: waist + 4 }; pose = "grip"; }
    else { const lf = Math.abs(sw) * 12; E_ = { x: sd * (sho + 20) - sd * sw * 10, y: shY + 30 + ak * 0.5 }; W_ = { x: sd * (sho + 10) + sd * sw * sd * 20, y: shY + 30 + ak - lf }; }
    const behind = a == null || a === "down" || !!(a && a.behind) || (back && a !== "down" && Math.abs(W_.x) < sho);
    const ao = { sleeve: (a && a.sleeve) || sleeve, skin: sk, pose, scale: hsc, seed: seed + 40 + sd, stain: o.cut === i ? 260 : 0, side: back ? -sd : sd, handCol: o.handCol, garter: o.garter, bar: a && a.bar, mirror: a && a.mirror };
    const P2 = E_ ? arm2p(S0, E_, W_, ao) : { up: "", low: arm(S0, W_, ao) };
    return { behind, sd, svg: P2.up + P2.low, up: P2.up, low: P2.low };
  });
  if (o.part === "arms") return arms.map((A) => A.svg).join("");
  for (const A of arms) if (o.part !== "body") s += A.behind ? A.svg : A.up;   // front arms: the sleeve's top under the torso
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
  for (const A of arms) if (!A.behind && o.part !== "body" && !o.armsOver) s += A.low;
  // ---- a true 3/4 (o.q -1..1, + = turned to screen right): the body narrows (far shoulder ~70 %), the far side in shade,
  // the head turns with it
  const q = back ? 0 : clamp(o.q || 0, -1, 1), qsx = 1 - 0.3 * Math.abs(q), qtx = q * bw * 0.08;
  // TRUE 3/4: the near half of the body stays full width, the far half is squeezed (far shoulder ~65-70 %), so the button
  // line and the neck sit off centre toward the far side; a soft shade on the far flank
  const kf = 1 - 0.6 * Math.abs(q), q3 = (x, shade = "") => { if (Math.abs(q) <= 0.02) return x; const fs = Math.sign(q), id = `q3c${++Q3ID}`;
    return `<clipPath id="${id}n"><rect x="${fs > 0 ? 0 : -3000}" y="-3000" width="3000" height="4200"/></clipPath><clipPath id="${id}f"><rect x="${fs > 0 ? -3000 : 0}" y="-3000" width="3000" height="4200"/></clipPath><g clip-path="url(#${id}n)">${x}</g><g transform="scale(${ns(kf)},1)"><g clip-path="url(#${id}f)">${x}${shade}</g></g>`; };
  if (Math.abs(q) > 0.02) { const fs = -Math.sign(q); s = q3(s, op_(shape(pp(fs * sho * 0.55, shY + 4, fs * (sho + 4), shY + 30, fs * bw * 0.53, shY + tH * 0.3, fs * hip * 1.02, waist + 18, fs * hip * 0.6, waist + 18, fs * bw * 0.34, shY + tH * 0.35), shd, { line: false }), 0.3 * Math.abs(q) + 0.1)); }
  // ---- the head on the neck (tilt about the chin)
  const e = lifeE(seed, { ...(o.e || {}), fire: (o.e && o.e.fire) ?? o.fire }, o);
  s += g(head(o.who, { ...e, back, turn: (o.e && o.e.turn != null) ? o.e.turn : q * 0.85 }), { x: HX - q * hw * 0.1, y: HY, r: HR, px: 0, py: 0, sx: o.hs || 1 });
  if (o.collarUp) for (const sd of [-1, 1]) s += shape(pp(sd * bw * 0.08, shY + 30, sd * bw * 0.16, shY - 70, sd * bw * 0.44, shY - 40, sd * bw * 0.5, shY + 10, sd * bw * 0.32, shY + 44), mix(col, "#ffffff", 0.05), { seed: seed + 96 + sd, w: 3 }) + fine(pp(sd * bw * 0.2, shY - 50, sd * bw * 0.3, shY + 20), { w: 1.8, op: 0.5 });
  if (o.mid) s += o.mid;
  { let ov = ""; if (o.armsOver) for (const A of arms) if (!A.behind && o.part !== "body") ov += A.low; if (o.front) ov += o.front;
    s += ov ? q3(ov) : ""; }
  return o.fire ? underLit(s, o.fire * (o.flick ?? 1), -H * (o.fireFrom || 0), -H * (o.fireFrom ? 1.6 : 1)) : s;
}
// geometry of a figure (card px): head centre, shoulder y, waist y, for props + reach targets
export const figGeo = (who, H = 760, sit = false, seat = 215) => { const d = HD[who], w0 = -(H - d.hh * 1.13) + d.hh * 1.02 + 20 + H * 0.29, hc = -(H - d.hh * 1.13) + (sit === "chair" ? -w0 - seat - 64 : sit ? H * 0.4 : 0), chin = hc + d.hh * 1.02, shY = chin + 20, tH = H * (sit && sit !== "chair" ? 0.27 : 0.29); return { hc, chin, shY, waist: shY + tH, tH, hw: d.hw, hh: d.hh, H }; };

// ---- wardrobe: who -> fig options (o.wear picks the outfit)
const W_ = {   // o.wear: "night" (nightclothes) | "sunday" (church) | default (the day's clothes)
  josiah: (o) => (o.wear === "night" ? { H: 790, bw: 128, kind: "long", hem: 0.05, col: "#ece6d8", henley: true, shoe: "bare", sleeve: "#ece6d8" }
    : { H: 790, bw: 130, kind: "pants", col: "#2e3040", coat: true, under: "#f2eee4", collar: "shirt", tie: "#5a2a2a", legs: "#2a2c3a", shoe: "#1e1a1a", sleeve: "#2e3040", buttons: "#4a4a58" }),
  sarah: (o) => (o.wear === "night" ? { H: 735, bw: 108, kind: "long", col: "#f4eee2", pat: { kind: "dots", gap: 30, b: "#c8b0c0", r: 2 }, collar: "peter", shoe: "bare" }
    : { H: 735, bw: 108, kind: "long", hem: 0.04, col: "#f2ece0", skirtCol: "#3e3858", collar: "peter", belt: "#2a2440", legs: "#2a2440", shoe: "#1e1a1a", sleeve: "#f2ece0", buttons: "#c8b8a8" }),
  herman: (o) => (o.wear === "night" ? { H: 600, bw: 92, kind: "long", hem: 0.05, col: "#e6e2d6", shoe: "bare", henley: true, sleeve: "#e6e2d6" }
    : { H: 600, bw: 92, kind: "pants", col: "#f4f0e6", collar: "shirt", tie: "#2a3a6a", legs: "#26262e", knee: "#4a4e64", socks: "#2a2a34", shoe: "#2a1e1a", sleeve: "#f4f0e6", buttons: "#e8e0d0" }),
  katherine: (o) => (o.wear === "night" ? { H: 580, bw: 88, kind: "long", col: "#f4ece6", pat: { kind: "dots", gap: 22, b: "#e0b0b8", r: 2 }, collar: "peter", shoe: "bare" }
    : { H: 580, bw: 88, kind: "skirt", hem: 0.2, col: "#f8f4ec", collar: "peter", belt: "#c86a7a", legs: "#f0ece2", shoe: "#2a1e1a" }),
  boyd: (o) => (o.wear === "night" ? { H: 540, bw: 84, kind: "long", hem: 0.05, col: "#e8e4d8", shoe: "bare", henley: true, sleeve: "#e8e4d8" }
    : { H: 540, bw: 84, kind: "pants", col: "#f4f0e6", collar: "peter", legs: "#26262e", knee: "#5a5040", socks: "#2a2a34", shoe: "#2a1e1a", sleeve: "#f4f0e6", buttons: "#e8e0d0" }),
  paul: (o) => (o.wear === "night" ? { H: 490, bw: 80, kind: "long", hem: 0.05, col: "#eae6dc", pat: { kind: "stripe", gap: 16, w: 3, a: "#a8b8d0" }, shoe: "bare", sleeve: "#eae6dc" }
    : { H: 490, bw: 80, kind: "pants", col: "#f4f0e6", collar: "peter", legs: "#26262e", knee: "#4a5a7a", shoe: "#2a1e1a", sleeve: "#f4f0e6", buttons: "#e8e0d0" }),
  lena: (o) => (o.wear === "night" ? { H: 610, bw: 90, kind: "long", col: "#f2eee6", pat: { kind: "dots", gap: 24, b: "#b0c0d8", r: 2 }, collar: "peter", shoe: "bare" }
    : { H: 610, bw: 90, kind: "skirt", hem: 0.18, col: "#f8f4ec", collar: "peter", belt: "#6a8ac0", legs: "#f0ece2", shoe: "#2a1e1a" }),
  ina: (o) => (o.wear === "night" ? { H: 540, bw: 84, kind: "long", col: "#f4eee8", pat: { kind: "dots", gap: 22, b: "#e8c0a0", r: 2 }, collar: "peter", shoe: "bare" }
    : { H: 540, bw: 84, kind: "skirt", hem: 0.2, col: "#f8f4ec", collar: "peter", belt: "#e0a040", legs: "#f0ece2", shoe: "#2a1e1a" }),
  mary: (o) => ({ H: 720, bw: 112, kind: "long", hem: 0.04, col: "#6e7c94", pat: { kind: "dots", gap: 26, b: "#a8b4c8", r: 2 }, collar: "peter", apron: "#f2ecdc", legs: "#3a3a44", shoe: "#2a1e1a", sleeve: "#6e7c94" }),
  ross: (o) => ({ H: 795, bw: 132, kind: "pants", col: "#c8b890", collar: "shirt", braces: "on", legs: "#4a4234", shoe: "#2a2018", sleeve: "#c8b890", vest: "#5a4a3a" }),
  marshal: (o) => ({ H: 805, bw: 136, kind: "pants", col: "#efe8da", collar: "shirt", vest: "#3a3028", vestPat: { kind: "stripe", gap: 10, w: 2, a: "#2a2018" }, tie: "#1e1a1a", legs: "#3a3a44", shoe: "#1a1614", sleeve: "#efe8da", badge: true }),
  preacher: (o) => ({ H: 745, bw: 104, kind: "pants", col: "#22222c", coat: true, under: "#eeeae0", collar: "shirt", tie: "#14141a", legs: "#22222c", shoe: "#141418", sleeve: "#22222c", buttons: "#3a3a44" }),
  senator: (o) => ({ H: 800, bw: 152, kind: "pants", col: "#3a3a4c", coat: true, under: "#f4f0e6", collar: "shirt", vest: "#6a5a3a", tie: "#7a2a2a", legs: "#3a3a4c", shoe: "#141418", sleeve: "#3a3a4c", buttons: "#c9a64a", chain: true }),
  manA: () => ({ H: 795, bw: 130, kind: "pants", col: "#f0eadc", collar: "shirt", vest: "#3a4a5a", tie: "#8a2a2a", legs: "#3a3a44", shoe: "#2a2220", sleeve: "#f0eadc" }),
  manB: () => ({ H: 790, bw: 128, kind: "pants", col: "#c8b890", collar: "shirt", braces: "on", legs: "#5a4a3a", shoe: "#2a2220", tie: "#2a4a3a" }),
  womanA: () => ({ H: 735, bw: 106, kind: "long", hem: 0.04, col: "#f0e8dc", skirtCol: "#5a3a4a", collar: "peter", belt: "#3a2030", legs: "#3a2a30", shoe: "#2a1a1a" }),
  womanB: () => ({ H: 735, bw: 106, kind: "long", hem: 0.04, col: "#e8eef0", skirtCol: "#3a5a6a", collar: "peter", belt: "#1e3a4a", legs: "#2a3a4a", shoe: "#2a1a1a" }),
};
export function cast(who, o = {}) { if (o.side) { const sf = sideFig({ who, ...o }); return o.side < 0 ? g(sf, { sx: -1, sy: 1 }) : sf; }   // a profile figure (side 1 faces screen right, -1 left)
  const w = W_[who](o); let front = o.front || "";
  if ((w.badge || w.chain) && !o.back) { const G = figGeo(who, w.H, o.pose === "chair" ? "chair" : o.pose === "sit", o.seat ?? 215), bx_ = w.bw * 0.27, by_ = G.shY + G.tH * 0.34;
    if (w.badge) front += g(shape(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 2 * PI - PI / 2, r = i % 2 ? 9 : 22; return [Math.cos(a) * r, Math.sin(a) * r]; }), "#d8c070", { seed: 63901, w: 2.2 }) + `<circle cx="-5" cy="-6" r="4" fill="#fff6c8"/>`, { x: -bx_, y: by_ });
    if (w.chain) front += ink(pp(-bx_ * 0.9, G.shY + G.tH * 0.62, -bx_ * 0.3, G.shY + G.tH * 0.72, bx_ * 0.4, G.shY + G.tH * 0.64), { w: 4, col: "#e8c860" }) + `<circle cx="${n(bx_ * 0.4)}" cy="${n(G.shY + G.tH * 0.64)}" r="7" fill="#e8c860" stroke="${PAL.ink}" stroke-width="2"/>`; }
  return fig({ who, ...w, ...o, front, e: { ...(w.e || {}), ...(o.e || {}) } }); }
export const castH = (who, o = {}) => W_[who](o).H;


function castIn(K, S, Ls, list, def = {}) {
  const out = [];
  for (const p0 of list || []) { const p = { ...def, ...p0 }, o = { ...p };
    if (p.armsW) { const A = o.arms || ["down", "down"]; o.arms = p.armsW.map((w, i) => { const r = w && toCardPx(K, p.pos, MPP, w); return r ? { to: r, pose: (p.armsPose && p.armsPose[i]) || "palm", bend: p.armsBend ?? 0.16 } : A[i]; }); }
    let sxk = 1;   // turnK 0..1: a turn on the spot, front -> profile (the card narrows, the face slides to the side) -> back
    if (p.turnK != null) { const a = clamp(p.turnK), dir = p.turnDir || 1; o.back = a > 0.5; o.e = { ...(o.e || {}), turn: dir * Math.sin(a * PI) * (a > 0.5 ? 1 : 1) }; sxk = Math.max(0.5, Math.abs(Math.cos(a * PI))); }
    if (!p.noShadow && Math.abs(p.pos[1] || 0) < 0.02) { if (p.pose === "sit") { const dx = p.pos[0] - K.C[0], dz = p.pos[2] - K.C[2], dl = Math.hypot(dx, dz) || 1, q = vadd(p.pos, [dx / dl * 0.07, 0, dz / dl * 0.07]); S.add(p.pos, floorShadow(K, q, 0.36, 0.13, 0.36) + floorShadow(K, q, 0.24, 0.08, 0.5), 2.5); } else S.add(p.pos, floorShadow(K, p.pos, 0.26, 0.15, 0.28), 2.5); }
    const c = cardAt(S, K, Ls, p.pos, MPP, () => { let s = p.side && p.who !== "axeman" ? `<g transform="scale(${p.side < 0 ? -1 : 1},1)">${sideFig(o)}</g>` : cast(p.who, p.side && p.who === "axeman" ? { ...o, view: 1 } : o); if (p.side < 0 && p.who === "axeman") s = `<g transform="scale(-1,1)">${s}</g>`; if (sxk < 0.999) s = `<g transform="scale(${ns(sxk)},1)">${s}</g>`; if (p.k) s = `<g transform="scale(${p.k})">${s}</g>`; return p.blur ? `<g style="filter:blur(${n(p.blur * AK)}px)">${s}</g>` : s; }, p.bias || 0, { lit: p.lit, lo: p.lo ?? 0.7, flip: p.flip ? -1 : 1 });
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
const mulP = (P, col, op) => (P ? `<path d="${pth(P)}Z" fill="${col}" opacity="${n(op)}" style="mix-blend-mode:multiply"/>` : "");
const scrP = (P, col, op) => (P ? `<path d="${pth(P)}Z" fill="${col}" opacity="${n(op)}" style="mix-blend-mode:screen"/>` : "");
const clipTo = (P, inner) => { if (!P) return ""; const id = uid("cl"); return `<clipPath id="${id}"><path d="${pth(P)}Z"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const lampFlick = (t, seed = 0) => 0.9 + 0.06 * Math.sin(t * 9.1 + seed) * Math.sin(t * 2.7 + seed) + 0.04 * Math.sin(t * 23.3 + seed * 3);

// ---- SIDE VIEW (profile) of any cast member, design px, feet at 0, facing +x. o: walk (phase), near / far ({ to, pose }), nod, tilt
export function sideFig(o = {}) {
  const who = o.who || "manA", Wd = W_[who](o), hd = HD[who], H = Wd.H, sk = hd.sk || SK, col = Wd.col, pants = Wd.kind === "pants", legC = Wd.legs || "#3a3640", shoe = Wd.shoe === "bare" ? sk : (Wd.shoe || "#2a2220"), seed = hd.seed + 900, L_ = idle(seed);
  const ph = o.walk, wk = ph != null, f = wk ? ph * 2 * PI : 0, A = 0.36, bob = wk ? -9 * Math.abs(Math.cos(f)) : 0, br = L_.breath * 2;
  const hem = pants ? -430 : Wd.kind === "long" ? -26 : -170, kid = H < 700, K8 = 850 / H, G_ = figGeo(who, H), SY = G_.shY * K8, dT = SY + 700, hs = 2.13 * hd.hh / 126 * K8;
  // v4 (Sol r2): o.stance = an offset stance (the far leg back + straight under the weight, the near one forward, its knee soft)
  const leg = (phi, dark) => { const th = wk ? A * Math.sin(phi) : o.stance ? (dark ? -0.13 : 0.13) : (dark ? -0.05 : 0.04), kb = wk ? 0.75 * Math.max(0, Math.cos(phi)) * (Math.sin(phi) < 0.6 ? 1 : 0.4) : o.stance && !dark ? 0.16 : 0, hp = [dark ? 6 : -4, -440], kn = [hp[0] + 205 * Math.sin(th), hp[1] + 205 * Math.cos(th)], ft = [kn[0] + 222 * Math.sin(th - kb), kn[1] + 222 * Math.cos(th - kb)], c = dark ? mix(legC, "#000000", 0.2) : legC;
    return tube([hp, kn], pants ? [112, 92] : [70, 60], c, { seed: seed + (dark ? 1 : 2), w: 3.2 }) + tube([kn, ft], pants ? [88, 66] : [56, 44], c, { seed: seed + (dark ? 3 : 4), w: 3.2 }) + shape(pp(ft[0] - 30, ft[1] - 16, ft[0] + 50, ft[1] - 18, ft[0] + 84, ft[1] + 4, ft[0] + 80, ft[1] + 16, ft[0] - 32, ft[1] + 16), shoe, { seed: seed + (dark ? 5 : 6), w: 2.8 }); };
  const armS = (spec, dark) => { const S0 = [dark ? 10 : -6, -650 + br + dT], sw = wk ? 0.5 * Math.sin(f + (dark ? 0 : PI)) : 0, T = spec && spec.to ? spec.to : [S0[0] + 310 * Math.sin(sw) + (dark ? 14 : 30), S0[1] + 312 * Math.cos(sw)], a = 168, b = 160;
    const dx = T[0] - S0[0], dy = T[1] - S0[1], dl = Math.hypot(dx, dy) || 1, d = Math.min(dl, a + b - 2), ux = dx / dl, uy = dy / dl, x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
    let E = [S0[0] + ux * x - uy * h, S0[1] + uy * x + ux * h]; const E2 = [S0[0] + ux * x + uy * h, S0[1] + uy * x - ux * h]; if (E2[1] > E[1] || (Math.abs(E2[1] - E[1]) < 4 && E2[0] < E[0])) E = E2;
    const Hn = [S0[0] + ux * d, S0[1] + uy * d], c = dark ? mix(Wd.sleeve || col, "#000000", 0.22) : mix(Wd.sleeve || col, "#000000", 0.04), fx = (Hn[0] - E[0]) / b, fy = (Hn[1] - E[1]) / b, hc = Wd.handCol || sk;
    const Em = [(S0[0] + E[0]) / 2 * 0.5 + E[0] * 0.5, (S0[1] + E[1]) / 2 * 0.5 + E[1] * 0.5], Ef = [(E[0] + Hn[0]) / 2 * 0.5 + E[0] * 0.5, (E[1] + Hn[1]) / 2 * 0.5 + E[1] * 0.5];
    let r = tube([S0, Em, Ef, Hn], [72, 64, 58, 48], c, { seed: seed + (dark ? 10 : 11), w: 3.2 }) + fine(pp(E[0] - 18, E[1] - 8, E[0] + 4, E[1] + 2, E[0] + 22, E[1] - 4), { w: 2.2, op: 0.45 }) + fine(pp(E[0] - 14, E[1] + 12, E[0] + 4, E[1] + 18), { w: 2, op: 0.35 }) + shape(ell(Hn[0], Hn[1], 26, 12, 10), mix(c, "#ffffff", 0.12), { seed: seed + 18, w: 2.4 });
    if (spec && spec.pose === "point") r += tube([[Hn[0] + fx * 20, Hn[1] + fy * 20], [Hn[0] + fx * 74, Hn[1] + fy * 74]], [22, 18], hc, { seed: seed + 14, w: 2.4 });
    const ang = Math.atan2(fy, fx) * 180 / PI - 90; return r + g(simpleHand(spec && spec.pose === "fist" ? "grip" : "open", hc, 2.6), { x: Hn[0] + fx * 8, y: Hn[1] + fy * 8, r: ang + 180, sx: 0.25 * (dark ? -1 : 1) * -1, sy: 0.25 }); };
  // v4 (Sol r2, the design guide's seated rules): o.sit = { h } = SEATED in profile: the hips on a seat h units up, the thighs
  // level and forward to the knee, the shins down to the feet planted flat; the upper body drops by 440 - h. Arm targets
  // (near/far .to) stay in the final (seated) coordinates.
  if (o.sit) { const sh = o.sit.h ?? 238, dy = 440 - sh, up = { ...o, sit: null, walk: undefined, stance: false, prop: o.lapProp ? g(o.lapProp, { y: -dy }) : o.prop, near: o.near && o.near.to ? { ...o.near, to: [o.near.to[0], o.near.to[1] - dy] } : o.near, far: o.far && o.far.to ? { ...o.far, to: [o.far.to[0], o.far.to[1] - dy] } : o.far, noLegs: true, hemSit: sh };
    const sL = (dark) => { const c = dark ? mix(legC, "#000000", 0.2) : legC, hp = [dark ? 4 : -6, -sh], kn = [hp[0] + 214 + (dark ? -18 : 0), -sh - 4], ft = [kn[0] + 12, -16];
      return (pants ? tube([hp, kn], [112, 96], c, { seed: seed + (dark ? 1 : 2), w: 3.2 }) : "") + tube([kn, ft], pants ? [88, 66] : [54, 42], pants ? c : (dark ? mix(sk, "#000000", 0.15) : sk), { seed: seed + (dark ? 3 : 4), w: 3.2 }) + shape(pp(ft[0] - 30, ft[1] - 16, ft[0] + 50, ft[1] - 18, ft[0] + 84, ft[1] + 4, ft[0] + 80, ft[1] + 16, ft[0] - 32, ft[1] + 16), shoe, { seed: seed + (dark ? 5 : 6), w: 2.8 }); };
    let q = `<ellipse cx="${n(120)}" cy="4" rx="190" ry="14" fill="#1a1030" opacity="0.3"/>`;
    if (o.chairSide || o.benchSide) { const cc = o.chairSide || o.benchSide, sy = -sh + 50;   // a plain kitchen chair in profile: back posts + rail behind him, the seat under the thighs, two legs
      if (o.chairSide) q += tube(pp(-104, sy + 10, -112, sy - 330), [22, 18], mix(cc, "#000000", 0.25), { seed: seed + 70, w: 2.6 }) + shape(pp(-122, sy - 300, -60, sy - 296, -60, sy - 250, -122, sy - 254), mix(cc, "#000000", 0.2), { seed: seed + 71, w: 2.4 });
      q += tube(pp(-92, sy + 16, -98, 0), [20, 18], mix(cc, "#000000", 0.3), { seed: seed + 72, w: 2.6 }) + tube(pp(150, sy + 16, 156, 0), [20, 18], cc, { seed: seed + 73, w: 2.6 }) + ink(pp(-94, -110, 152, -110), { w: 10, col: mix(cc, "#000000", 0.35) });
      q += shape(pp(-118, sy, 172, sy, 176, sy + 26, -120, sy + 26), cc, { seed: seed + 74, w: 2.6 }) + ink(pp(-110, sy + 3, 166, sy + 3), { w: 3, col: mix(cc, "#ffffff", 0.3), op: 0.7 }); }
    q += sL(true) + sL(false);
    const body = sideFig(up), inner = body.replace(/^<g transform="[^"]*"\s*>/, "").replace(/<\/g>$/, "");
    q += `<g transform="translate(0 ${n(dy)})">${inner}</g>`;
    if (!pants) { const kx = 214, hs_ = Wd.kind === "long" ? -40 : -sh + 150, sx2 = L_.sway * 3;   // the shirt / gown over the lap: thigh top, the knee, falling to the shin
      q += cloth(pp(-70, -sh - 46, kx - 10, -sh - 34, kx + 44, -sh - 8, kx + 48 + sx2, hs_, kx - 46, hs_ + 8, kx - 56, -sh + 40, -66, -sh + 34), Wd.skirtCol || col, { seed: seed + 24, w: 3.4, pat: Wd.pat }) + fine(pp(40, -sh - 30, kx - 20, -sh - 22), { w: 2, op: 0.45 }) + fine(pp(kx - 10, -sh + 10, kx - 6, hs_ - 10), { w: 1.8, op: 0.4 }); }
    return g(q, { sx: (kid ? H / 760 : H / 850), sy: H / 850, r: o.tilt || 0 }); }
  let s = armS(o.far, true);
  if (o.noLegs) s += ""; else if (pants || Wd.kind === "skirt") s += leg(f + PI, true) + leg(f, false); else s += [[-30, true], [8, false]].map(([x, dk]) => shape(pp(x - 20, -40, x + 74, -40, x + 80, 0, x - 26, 0), shoe, { seed: seed + (dk ? 5 : 6), w: 2.8 })).join("");
  // the body: chest forward, the back straight; a skirt / gown / long coat below the waist
  const sx = L_.sway * 4 + (wk ? 10 * Math.sin(f) : 0), bk = Wd.skirtCol || col;
  s += shape(pp(-70, -612 + br + dT, -62, -690 + br + dT, -18, -708 + br + dT, 40, -694 + br + dT, 66, -640 + br + dT, 64, -520 + dT * 0.5, 60, -430, -64, -430), col, { seed: seed + 20, w: 3.4 });
  if (!pants && !o.noLegs) s += cloth(pp(-66, -440, 62, -440, 72 + sx, hem, -70 + sx * 0.6, hem), bk, { seed: seed + 24, w: 3.4, pat: Wd.pat }) + foldsV(-50, 60, -400, hem, 3, seed + 25, sx);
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
  else if (st === "hat") h += shape(pp(-60, 0, -58, -40, -30, -30, -30, 22, -52, 26), hair, { seed: seed + 34, w: 2.8 }) + shape(pp(-50, -40, -52, -92, -30, -112, 20, -110, 44, -96, 48, -40), "#3a3440", { seed: seed + 50, w: 3.2 }) + shape(pp(-50, -42, 48, -44, 48, -56, -50, -54), "#18141c", { seed: seed + 52, w: 2.2 }) + shape(pp(-86, -30, -60, -44, 40, -46, 92, -40, 96, -30, 40, -34, -60, -32), "#3a3440", { seed: seed + 51, w: 3 });
  else {
    h += shape(pp(-60, 0, -58, -48, -22, -72, 26, -68, 46, -46, 22, -50, -8, -40, -22, -12, -30, 22, -52, 26), hair, { seed: seed + 34, w: 2.8 });
    if (st === "pin") h += shape(ell(-48, -50, 26, 24, 10), hair, { seed: seed + 36, w: 2.6 }) + fine(ell(-48, -50, 12, 10, 8).slice(0, 6), { w: 1.6, col: hdk });
    if (st === "visor") h += shape(pp(-40, -52, 30, -56, 34, -44, -40, -40), "#2a5a3a", { seed: seed + 37, w: 2.2 }) + `<path d="${pth(pp(28, -54, 92, -40, 90, -30, 30, -42))}Z" fill="#3a9a5a" opacity="0.6"/>` + ink(pp(28, -54, 92, -40, 90, -30), { w: 2.6, col: "#1a4a2a" });
    if (st === "cow") h += shape(pp(-6, -66, 6, -100, 20, -70), hair, { seed: seed + 38, w: 2.4 });
  }
  if (o.bandage) h += shape(pp(-60, -40, -40, -60, 30, -62, 50, -40, 44, -24, -56, -20), "#f6f4ee", { seed: seed + 60, w: 2.6 });
  s += g(h, { x: 8, y: hy, r: nod, sx: hs });
  // v4 (Sol r2 fix 1): o.horn = { flare, up } the cornet AT the lips (the mouthpiece on the profile mouth), the bell forward and
  // up; the near hand on the valves, the far hand under the tubing (unless the arms are given)
  let near = o.near, far = o.far;
  if (o.horn) { const ra = nod * PI / 180, M = [8 + hs * (47 * Math.cos(ra) - 46 * Math.sin(ra)), hy + hs * (47 * Math.sin(ra) + 46 * Math.cos(ra))], ck = o.horn.k ?? 1.0, ca = -(o.horn.up ?? 8) * PI / 180;
    const P_ = (lx, ly) => [M[0] + ck * (lx * Math.cos(ca) - ly * Math.sin(ca)), M[1] + ck * (lx * Math.sin(ca) + ly * Math.cos(ca))];
    s += `<g transform="translate(${n(M[0])},${n(M[1])}) rotate(${n(ca * 180 / PI)}) scale(${ck},${ck})">${cornet({ flare: o.horn.flare ?? 0.5 })}</g>`;
    if (!near) { const V = P_(84, 10); near = { to: [V[0] - 4, V[1] + 26] }; } if (!far) { const U = P_(120, 70); far = { to: [U[0], U[1] + 18] }; }
    s = armS(far, true) + s.replace(armS(o.far, true), ""); }
  s += (o.prop || "") + armS(near, false) + (o.over || "");
  return g(s, { y: bob, sx: (kid ? H / 760 : H / 850), sy: H / 850, r: o.tilt || 0 });
}
// a 3/4 or side or front pose of any cast member for the turnaround sheet: view 0 front, 0.5 three-quarter, 1 profile
export function turnaround(who, view, o = {}) {
  if (view >= 2) return cast(who, { ...o, back: true });
  if (view >= 1) return sideFig({ who, ...o });
  if (view <= 0) return cast(who, o);
  return cast(who, { ...o, q: 1, e: { ...(o.e || {}), look: [0.5, 0] } });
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
export const hook = (o = {}) => { const { seed = 80050, swing = 0, lit = 0 } = o; if (lit > 0.01) return `<ellipse cx="-70" cy="76" rx="130" ry="90" fill="#9ab8d8" opacity="${n(0.32 * lit)}" style="filter:blur(18px)"/>` + poly(pp(-60, 40, -10, 40, -10, 120, -60, 120), "#2e2e38", { seed, w: 2.6 }) + `<circle cx="-35" cy="58" r="5" fill="#b8c0cc"/><circle cx="-35" cy="102" r="5" fill="#b8c0cc"/>` + g(ink(pp(-35, 82, -60, 76, -112, 68, -120, 40), { w: 18, col: "#16161e", seed: seed + 1, taper: 0.05 }) + ink(pp(-38, 74, -62, 69, -108, 61, -113, 42), { w: 4.4, col: "#e4ecf8", op: lit, seed: seed + 2, taper: 0.1 }) + glint(-115, 42, 12 * lit, "#f4f8ff"), { x: -35, y: 80, r: swing, px: -35, py: 80 });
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
    for (let i = 0; i < 3; i++) { const r = 70 + i * 26, a0 = a + i * 0.5; G.push(`<path d="M${n(Math.cos(a0) * r)},${n(-180 + Math.sin(a0) * r * 0.227)} A${n(r)},${n(r * 0.227)} 0 0 1 ${n(Math.cos(a0 + 0.9) * r)},${n(-180 + Math.sin(a0 + 0.9) * r * 0.227)}" stroke="#f0e4c8" stroke-width="${n(5 - i)}" fill="none" opacity="${n(0.55 - i * 0.1)}" stroke-linecap="round"/>`); }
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
export function sleeper(who, o = {}) {
  const d = HD[who], seed = d.seed + 700, L = idle(seed), e = lifeE(seed, { blink: 1, mouth: "line", ...(o.e || {}) }, o), sk = d.sk || SK, col = W_[who](o).col, br = L.breath * (o.breathK ?? 2.2);
  let s = shape(pp(-170, 50, -140, -12, -50, -34 - br, 50, -34 - br, 140, -12, 170, 50, 130, 90, -130, 90), col, { seed: seed + 1, w: 3.2 }) + (who === "grocer" ? fine(pp(0, -30, 0, 40), { w: 2, op: 0.5 }) + [0, 1].map((i) => `<circle cx="5" cy="${-10 + i * 24}" r="4" fill="#e8e0d0" stroke="${PAL.ink}" stroke-width="1"/>`).join("") : shape(pp(-44, -36 - br, 0, -20 - br, 44, -36 - br, 34, -10, 0, 4, -34, -10), "#fffaf0", { seed: seed + 2, w: 2 }));
  const tilt = o.tilt ?? 0, hy = -d.hh * 1.05 - br * 0.7;
  s += attachedNeck({ base: { x: 0, y: -18 - br }, head: { x: 0, y: hy }, rot: tilt, jaw: d.hh * 0.92, wTop: 17, wBot: 19, skin: sk, lw: 3 * AK });
  const tl = tilt + (tilt >= 0 ? 6 : -6), pc = o.pillow || "#dfe4f0";   // v2: the head 30 % sunk in a dented pillow, tilted 15-25 deg
  s = shape(ell(tl * 0.6, hy - 10, d.hw * 1.7, d.hh * 1.0, 18), mix(pc, "#1a2040", 0.4), { seed: seed + 5, line: false }) + s;
  s += g(head(who, e), { x: 0, y: hy, r: tl });
  for (const sd of [-1, 1]) { const x = (k) => sd * d.hw * k + tl * 0.8; s += shape(pp(x(0.86), hy + d.hh * 0.15, x(1.04), hy + d.hh * 0.02, x(1.5), hy + d.hh * 0.1, x(2.3), hy + d.hh * 0.3, x(2.3), hy + d.hh * 0.8, x(0.9), hy + d.hh * 0.85, x(0.7), hy + d.hh * 0.6), pc, { seed: seed + 6 + sd, w: 2 }) + fine(pp(x(1.1), hy + d.hh * 0.3, x(1.6), hy + d.hh * 0.45), { w: 1.6, op: 0.35 }); }
  s += ink(pp(-26, -20 - br, -4, -2 - br, 0, 8 - br), { w: 2.2, op: 0.7 }) + ink(pp(26, -20 - br, 4, -2 - br, 0, 8 - br), { w: 2.2, op: 0.7 });   // the nightshirt collar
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
function quiltDrape(K, Ls, x0, x1, z0, z1, y0, bodies, qc, seed, br = 0, so = {}) {
  const soft = !!so.soft, NX = soft ? 36 : 22, NZ = soft ? 32 : 20, hx = (x) => (x < x0 + 0.06 ? -0.16 * (1 - (x - x0) / 0.06) : x > x1 - 0.06 ? -0.16 * (1 - (x1 - x) / 0.06) : 0);
  const H = (x, z) => { let h = 0; for (const b of bodies) { const zs = b.len ? (b.head ?? z1) - b.len : z0, g_ = Math.exp(-(((x - b.x) / (b.w || 0.17)) ** 2)), pz = ramp(z, zs + 0.05, zs + 0.35) * (0.72 + 0.28 * ramp(z, zs + 0.9, z1)), feet = 0.35 * Math.exp(-(((z - zs - 0.2) / 0.12) ** 2)) * (b.len ? 1.6 : 1); h += (b.h || 0.13) * g_ * (pz + feet) * (1 + (b.br || 0) * ramp(z, z1 - 0.5, z1)) * (b.head ? 1 - 0.6 * ramp(z, b.head - 0.32, b.head - 0.18) : 1);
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
    for (const [zc, k] of (so.stripes || [])) { const pts = []; for (let i = 0; i <= NX; i++) { const x = lerp(x0, x1, i / NX), zz = zc + (x - x0) * (so.skew || 0); pts.push([x, H(x, zz) + 0.005, zz]); } for (let i = NX; i >= 0; i--) { const x = lerp(x0, x1, i / NX), zz = zc + 0.07 + (x - x0) * (so.skew || 0); pts.push([x, H(x, zz) + 0.005, zz]); } const q = P3(K, pts); if (q) s += `<path d="${pth(q)}Z" fill="#fffbe8" opacity="${n(0.5 * k)}"/>` + `<path d="${pth(q)}Z" fill="#e8d8a8" opacity="${n(0.25 * k)}" style="mix-blend-mode:multiply"/>`; }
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
  if (P.length < 8) return ""; return `<g style="mix-blend-mode:multiply"><path d="${pth(P)}Z" fill="#2a2a5a" opacity="${n(op * 0.35)}" stroke="#2a2a5a" stroke-width="22" stroke-linejoin="round" stroke-opacity="${n(op * 0.25)}"/><path d="${pth(P)}Z" fill="#1a1840" opacity="${n(op)}"/></g>`; }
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
  const legS = shape(pp(-136, -200, -146, kn + 120, -150, kn + 20, -120, kn - 40, -60, kn - 60, 0, kn - 40, 40, kn + 10, 44, kn + 120, 34, -260, 12, -196, -20, -180, -70, -186), "#1e1c28", { seed: seed + 5, w: 3.4 })
    + ink(pp(30, -240, 40, kn + 40, 0, kn - 40), { w: 3.4, col: "#ffb860", op: 0.55 * rim }) + ink(pp(-148, kn + 60, -120, kn - 40, -40, kn - 62), { w: 3, col: "#5d7fa8", op: 0.8 })
    + fine(pp(-100, -230, -60, -250, -20, -226), { w: 2.6, col: "#0c0a12", op: 0.8 }) + fine(pp(-110, kn + 40, -70, kn + 10, -30, kn + 30), { w: 2.4, col: "#0c0a12", op: 0.7 });
  // v2: o.fadeTop = the shin dissolves upward into the room's shadow (no knee cap, no outline at the top)
  if (o.fadeTop) { const id = uid("bf"); f = `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="${n(kn - 40)}" x2="0" y2="${n(kn + o.fadeTop)}"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="-400" y="${n(kn - 200)}" width="800" height="${n(-kn + 400)}"><rect x="-400" y="${n(kn - 200)}" width="800" height="${n(-kn + 400)}" fill="url(#${id}g)"/></mask><g mask="url(#${id})">${legS}</g>` + f; } else f = legS + f;
  s += g(f, { x: -150, y: hl, r: ang, px: -150, py: 18 });
  return s; }
// the cigarette ember + its smoke (origin = the ember), glow k 0..1 (an inhale brightens it)
export function ember(t, k = 0.5, o = {}) { const r = 14 + 9 * k; let s = pool(0, 0, (90 + 110 * k) * (o.poolR ?? 1), (80 + 90 * k) * (o.poolR ?? 1), "#ff8a3a", (0.4 + 0.5 * k) * (o.poolK ?? 1));
  s += `<path d="M-26,4 L18,-2" stroke="#e8e0d0" stroke-width="7" stroke-linecap="round" opacity="${o.paper ?? 0.5}"/>`;
  s += `<circle cx="20" cy="-2" r="${n(r)}" fill="#ff7a2a"/><circle cx="20" cy="-2" r="${n(r * 0.55)}" fill="#fff0b0" opacity="${n(0.4 + 0.6 * k)}"/>`;
  for (let i = 0; i < 3; i++) { const ph = (t * 0.35 + i / 3) % 1, y = -20 - ph * 260, x = 20 + Math.sin(ph * 6 + i) * (20 + ph * 50); s += `<path d="M${n(x - 12)},${n(y + 30)} Q${n(x + 22)},${n(y + 10)} ${n(x)},${n(y - 20)} Q${n(x - 24)},${n(y - 44)} ${n(x + 8)},${n(y - 64)}" fill="none" stroke="#c8d4e8" stroke-width="${n(5 + ph * 8)}" stroke-linecap="round" opacity="${n(0.4 * (1 - ph))}"/>`; }
  return s; }
// the gloved hand (simple silhouette, a cuff of dark wool + a wrist band), for the inserts: pose, k (1 = 236 px palm span)
export const glove = (pose = "open", k = 1) => simpleHand(pose, SC.glove, 1 / k);
// the enamel basin of dark rust-red water (no splashes): white enamel, a blue rim, a chip (origin = base centre), 480 wide
export function basin(o = {}) { const { seed = 90200, t = 0, drip = 0 } = o; let s = "";
  s += shape(pp(-240, -150, 240, -150, 180, -10, 140, 0, -140, 0, -180, -10), SC.enamel, { seed, w: 3.2 }) + op_(shape(pp(80, -146, 236, -146, 176, -12, 120, -4), "#b8c4cc", { line: false }), 0.6);
  s += shape(ell(0, -150, 240, 46, 30), SC.enamelB, { seed: seed + 1, w: 3 }) + shape(ell(0, -148, 222, 38, 30), "#6a2a24", { seed: seed + 2, w: 2 });
  s += shape(ell(-30, -152, 150, 20, 22), "#8a3a30", { line: false }) + `<path d="M-160,-150 Q-60,-166 60,-160" stroke="#e8b0a0" stroke-width="4" fill="none" opacity="0.45"/>`;
  s += shape(pp(150, -110, 172, -112, 168, -92, 152, -94), "#2a2a30", { seed: seed + 3, w: 1.6 }) + ink(pp(-200, -120, -160, -24), { w: 6, col: "#ffffff", op: 0.6 });
  const rp = (t * 0.7) % 1; s += `<ellipse cx="60" cy="-150" rx="${n(20 + rp * 70)}" ry="${n(4 + rp * 12)}" fill="none" stroke="#c87060" stroke-width="2.4" opacity="${n(0.7 * (1 - rp))}"/>`;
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
  enter(); const A = ATT, lk = clamp(o.lampK ?? 1), fk = lampFlick(t, 5), LK = lk * fk, hide = !!o.hide;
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
  cardAt(S, K, Ls, [1.9, 0.42, 3.2], 0.0008, () => jarsRow(), -0.1, { lo: 0.7 });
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
    cardAt(S, K, Ls, bp, 0.001, () => boot({ lift, leg: o.leg ?? 400, rim: 0.4 + 0.6 * LK, warm: 0.9 * LK + 0.1, fadeTop: o.fadeTop ?? 110 }) + (o.dust ? Array.from({ length: 10 }, (_, i) => `<circle cx="${n(-150 + i * 34 + 10 * Math.sin(i * 3))}" cy="${n(-10 - o.dust * (30 + 60 * h2(91900, i)))}" r="${n(4 + 3 * h2(91901, i))}" fill="#ffc070" opacity="${n(0.8 * o.dust)}"/>`).join("") : ""), -0.05, { lit: 1 }); }
  s += grade(K, Ls, "attic", (o.amt ?? 0.26) - 0.14 * (1 - lk), [], true);
  // THE GAPS: each finger-wide gap between the boards glows amber over the lamp below (crisp lines, brightest at the
  // lamp, fading to nothing 2 m away); a thin warm wash on the board edges beside them
  if (LK > 0.02) { let d = ""; const segs = []; for (let x = A.x0 + 0.14; x < A.x1 - 0.01; x += 0.14) for (let z = A.z0; z < A.z1 - 0.01; z += 0.12) { const zc = z + 0.06, e = LK * Math.exp(-(((x - A.lamp[0]) / 1.5) ** 2 + ((zc - A.lamp[1]) / 1.7) ** 2)); if (e < 0.04) continue; const l = L3(K, [x - 0.0055, 0.003, z], [x - 0.0055, 0.003, z + 0.12]); if (!l) continue; const cz = toCam(K, [x, 0, zc])[2], nb = Math.hypot(x - A.boot[0], zc - A.boot[2]) < 0.32, w = clamp((nb ? 0.03 : 0.012) * K.f3 / cz, 1.6, 14); segs.push([nb ? Math.max(e, 0.75 * LK) : e, l, w]); }
    for (const [e, l, w] of segs) d += `<path d="M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}" stroke="${mix("#ff8a2a", "#fff2c0", clamp(e - 0.35))}" stroke-width="${n(w)}" opacity="${n(clamp(e * 1.4, 0, 1))}" stroke-linecap="butt"/>`;
    for (const [e, l, w] of segs) if (e > 0.3) d += `<path d="M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}" stroke="#ffb050" stroke-width="${n(w * 5)}" opacity="${n(0.14 * e)}" style="mix-blend-mode:screen"/>`;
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
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}"><stop offset="0" stop-color="${col}" stop-opacity="${n(op)}"/><stop offset="0.5" stop-color="${col}" stop-opacity="${n(op * 0.4)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient><path d="${pth(q)}Z" fill="url(#${id})" style="mix-blend-mode:screen"/>`; }
// the hunched man on the crate (origin = the floor under the crate's front middle; 1 px = 1 mm): no face, no hands shown;
// a slouch-hat brim, a coat mass, one knee forward, a moon rim on the far shoulder; the ember sits under the brim
// v2 (Fable r1 item 1): NOT a man. One soft shadow mass (no ink, no rim, a hair darker than the rafter shadow behind it), the
// gloved hand holding the ember (o.hand = 0 at the mouth .. 1 lowered to the knee), and the lit arc of a brim's underside.
// Black-blocking test: only the glove, the ember, a brim arc (and the boot + shin, drawn elsewhere) can be counted.
function shadowMan(t, ek = 0.4, hand = 0) { const hx = lerp(10, -90, hand), hy = lerp(-930, -640, hand), near = 1 - hand; let s = "";
  if (hand > 0.05) { const tr = clamp(hand * 1.4); s += `<path d="M${n(hx + 30)},${n(hy - 80)} Q${n(hx - 20)},${n(hy - 160)} ${n(hx + 40)},${n(hy - 240)} Q${n(hx + 90)},${n(hy - 320)} ${n(hx + 20)},${n(hy - 400)}" fill="none" stroke="#b8c0d8" stroke-width="5" stroke-linecap="round" opacity="${n(0.45 * tr)}"/>`; }
  const glow = clamp((ek - 0.55) / 0.45), gc = mix("#3a2a20", "#a8703c", 0.3 * glow), gd = mix(gc, "#120c0a", 0.35), sid = uid("sl"), A_ = -38 * PI / 180, K_ = 1.95;
  // v3 (Fable r2 fix A): a side-on gloved hand, wrist at (hx, hy), fingers up-right; the cuff and 100 px of dark sleeve run
  // down-left from the wrist into the stack's dark (a faint moon line on its top edge); ink + a warm rim only on the ember side
  const R_ = (x, y) => [hx + K_ * (x * Math.cos(A_) - y * Math.sin(A_)), hy + K_ * (x * Math.sin(A_) + y * Math.cos(A_))], T_ = `translate(${n(hx)},${n(hy)}) rotate(-38) scale(${K_})`;
  s += `<linearGradient id="${sid}" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#262a46"/><stop offset="0.75" stop-color="#20223a"/><stop offset="1" stop-color="#20223a" stop-opacity="0"/></linearGradient>`;
  s += `<g transform="${T_}"><path d="M-6,-30 L-96,-36 L-100,34 L-6,30Z" fill="url(#${sid})"/><path d="M-90,-35 L-8,-30" stroke="#4a4e78" stroke-width="2" opacity="0.8"/>`;
  s += `<path d="M-18,-33 L2,-34 L2,33 L-18,32Z" fill="#2a2636"/><path d="M2,-34 L2,33" stroke="#1a1620" stroke-width="2.4"/>`;
  s += `<path d="M2,-30 Q48,-42 84,-30 Q104,-10 96,18 Q60,38 2,30Z" fill="${gc}"/><ellipse cx="86" cy="-10" rx="17" ry="14" fill="${gc}"/><ellipse cx="92" cy="9" rx="16" ry="13" fill="${gd}"/><ellipse cx="82" cy="26" rx="14" ry="11" fill="${gd}"/>`;
  s += `<path d="M36,-34 Q62,-62 92,-60 Q100,-52 90,-46 Q66,-44 50,-28Z" fill="${gc}"/>`;
  s += `<path d="M36,-34 Q62,-62 92,-60 Q100,-52 90,-46 M96,-22 Q106,-8 100,6" stroke="${PAL.ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M50,-40 Q66,-56 90,-56 M92,-20 Q100,-8 96,4" stroke="#e8a050" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="${n(0.4 + 0.6 * ek)}"/></g>`;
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
  s += `<ellipse cx="50" cy="${n(-990 + br)}" rx="120" ry="20" fill="#ff9a50" opacity="${n(0.4 * ek)}" style="mix-blend-mode:screen"/>`;   // the ember's warmth on the brim's underside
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
export const SHOT_IDS = ["S01a", "S01b", "S02a", "S03a", "S03b", "S04a", "S04b", "S05", "S06", "S07", "S08", "S09", "S10a", "S10b", "S11", "S12", "S13", "S14", "S15a", "S15b", "S16", "S17", "S18", "S19", "S20a", "S20b", "S21", "S22", "S23a", "S23b", "S24", "S25", "S26", "S27", "S28"];
export const T0 = Object.fromEntries(SHOT_IDS.map((id, i) => [id, i * 2.8]));
export const READ_AS = {};
export const SET_VIEWS = [];
export function propSheet() { return propBoard(); }
export const VL = { actingCell: (i) => actingCell(i), facesCell: () => facesCell(), get ACT_LABELS() { return ACT_LABELS; }, get HEADS() { return HEADS; }, shot, shotCam, CAMS, SHOT_IDS, T0, READ_AS, SET_VIEWS, MODES, cast, castH, head, fig, sideFig, turnaround, setTime, geo, SETS, CLOSE, propSheet, get sleeper() { return sleeper; }, get props() { return { axe, lantern, boot, ember, glove, basin, bacon, fly, rabbit, dress, feltHat, keroLamp, wallClock, photoFrame, washstand }; } };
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
  for (const sl of b.sleepers || []) { if (sl.hidden) continue; const pos = [sl.x, 0.62, z1 - 0.27]; const c = card(K, pos, MPP, (S_, kk) => { AK = clamp(1 / kk, 0.3, 5); const r = sleeper(sl.who, { wear: "night", ...sl }); AK = 1; return r; }); if (c) mid += dimG(c.svg, sl.lit ?? clamp(litK(Ls, pos, 0.7) + 0.05, 0.7, 1.08)); }
  const qz1 = b.qz1 ?? z1 - 0.56, qc = b.qc || ["#c85a5a", "#e8c070", "#7a9ac8", "#f0e0c8", "#6a8a5a"], bodies = (b.sleepers || []).map((sl) => ({ x: sl.x, w: sl.w ?? 0.15, h: sl.h ?? 0.1, br: 0.03 * idle(HD[sl.who]?.seed ?? 1).breath, head: sl.hidden ? z1 - 0.27 : null }));
  mid += quiltDrape(K, Ls, x0 - 0.05, x1 + 0.05, z0 + 0.04, qz1, 0.54, bodies, qc, seed + 30);
  mid += dashRow3(K, [[x0 - 0.05, 0.6, z0 + 0.04], [x0 - 0.05, 0.6, qz1]], seed + 32);
  if (b.sheet) { const zt = lerp(z0 + 0.1, z1 - 0.06, clamp(b.sheet)); mid += b.softSheet ? quiltDrape(K, Ls, x0 - 0.07, x1 + 0.07, b.sheetZ0 ?? z0 + 0.02, zt, 0.565, (b.sleepers || []).map((sl) => ({ x: sl.x, w: (sl.w ?? 0.15) * 1.1, h: (sl.h ?? 0.1) + 0.05, head: z1 - 0.27, pillow: 0.09, len: sl.len, headH: sl.headH, headW: sl.headW })), b.sheetCol || ["#f2efe6"], seed + 40, 0, { soft: true, dark: b.sheetDark || "#cfc9bb", stripes: b.stripes || [], skew: 0.5 })
      + (b.hem ? quiltDrape(K, Ls, x0 - 0.075, x1 + 0.075, Math.max(z0 + 0.02, zt - 0.045), zt + 0.004, 0.568, (b.sleepers || []).map((sl) => ({ x: sl.x, w: (sl.w ?? 0.15) * 1.1, h: (sl.h ?? 0.1) + 0.053, head: z1 - 0.27, pillow: 0.09, len: sl.len, headH: sl.headH && sl.headH + 0.004, headW: sl.headW })), [b.hem], seed + 44, 0, { soft: true, dark: mix(b.hem, "#6f7fb4", 0.5), stripes: [], skew: 0.5 }) : "")
    : quiltDrape(K, Ls, x0 - 0.07, x1 + 0.07, z0 + 0.02, zt, 0.565, (b.sleepers || []).map((sl) => ({ x: sl.x, w: (sl.w ?? 0.15) * 1.1, h: (sl.h ?? 0.1) + 0.05, head: z1 - 0.27, pillow: 0.09 })), ["#eef0f2", "#e6e8ee"], seed + 40); }
  S.add([(x0 + x1) / 2, 0.5, (z0 + z1) / 2], K.C[2] < z1 ? hb + mid + fb : fb + mid + hb, b.bias || 0);
  S.add([(x0 + x1) / 2, 0, (z0 + z1) / 2], shadowRect(K, x0, x1, z0, z1, 0.3), 3);
}
// a lace curtain panel pair on a window (wall frame Fr), its scallops + a net pattern, breathing in the night air
function laceWin(K, Ls, Fr, win, t, col = "#f2eee4", op = 0.75) { const [u0, u1, y0, y1] = win, sw = 0.025 * Math.sin(t * 0.8) + 0.012 * Math.sin(t * 2.3); let s = "";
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
const kidsSleep = (t, oo = {}) => ({ A: [{ who: "herman", x: -1.16, tilt: 12, e: oo.hE }, { who: "boyd", x: -0.65, tilt: -16, e: oo.bE }], B: [{ who: "katherine", x: 0.34, tilt: oo.kTilt ?? 14, h: oo.kH }, { who: "paul", x: 0.85, tilt: oo.pTilt ?? -14 }] });
function kids3(K, t, o = {}) {
  enter(); const Rm = KR, mode = o.mode || "moon", lampK = o.lampK ?? 0, fk = lampFlick(t, 2), [w0, w1, wy0, wy1] = Rm.win;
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
    people: (u, t, oo, K) => { const kiss = Math.sin(clamp(ramp(u, 0.4, 0.95)) * PI), tuck = Math.sin(t * 4) * (1 - ramp(u, 0.3, 0.45)); return [{ who: "sarah", q: -0.8, pose: "chair", seat: 280, pos: [1.2, 0, 3.25], bias: -1.0, noShadow: true, tilt: -24 - 16 * kiss, headX: -50 * kiss, headY: 40 * kiss, e: { mouth: "smile", look: [-0.7, 0.6], lid: kiss > 0.4 ? 1 : 0.4 }, armsW: [[1.0 + 0.02 * tuck, 0.66, 3.3], null], armsPose: ["palm"], arms: ["lap", "lap"] }]; } } },
  S03a: { set: "kids", from: C_([-0.3, 1.3, 0.5], [-0.15, 0.2, 3.5], 1250), to: C_([0.0, 1.3, 0.62], [-0.15, 0.2, 3.5], 1280), o: { pTilt: (u) => lerp(-14, 18, ease(ramp(u, 0.35, 0.75))) } },
});
// ---- the parents' room (upstairs): the brass bed (left), THE DRESSER WITH ITS TALL MIRROR on the back wall (S05), the
// kerosene lamp on it (S04b), the washstand + pitcher, the wardrobe, his shoes by the bed. o.kansas = the Kansas farmhouse
// room of S24 (green paper, a wooden bed made up flat, a vanity with a dress over its glass, the lamp turned low)
export const PR = { x0: -2.2, x1: 2.2, z0: 0, z1: 4.0, Y: 2.5, bed: [-2.0, -0.62, 1.95, 3.95], dresser: [0.3, 1.4, 3.5], mirror: [0.52, 1.18, 0.98, 1.92], lamp: [0.46, 0.82, 3.72], win: [1.4, 2.3, 0.85, 1.95] };
function parents3(K, t, o = {}) {
  enter(); const Rm = PR, ks = !!o.kansas, mode = o.mode || "moon", lampK = o.lampK ?? 0.12, fk = lampFlick(t, 4), [w0, w1, wy0, wy1] = Rm.win, [mx0, mx1, my0, my1] = Rm.mirror, MZ = Rm.dresser[2] + 0.06;
  const winP = [Rm.x1 - 0.1, 1.5, Rm.z1 - (w0 + w1) / 2], Ls = [Lt(mode, winP, { R: 3.0, k: 1.0, hot: SC.moon, gr: 480 }), Lt(mode, vadd(Rm.lamp, [0, 0.3, -0.1]), { R: 1.4, k: 1.3 * lampK * fk, hot: lampK > 0.3 ? "#ffcf7a" : "#9ab8ff", gr: 320 })];
  const paper = paperOf(mode, ks ? "kansas" : "parents"), wain = { h: 0.85, col: ks ? "#3a5260" : "#3e4a78", cover: "panel", rail: "#2e3a5a" };
  let s = `<rect width="1080" height="1920" fill="${SC.night}"/>`;
  s += shell(K, Ls, Rm, [{ ...paper, wain }, { ...paper, wain }, { ...paper, wain }, { ...paper, wain, holes: [[w0, w1, wy0, wy1]] }], { floor: "boards", ceil: "#323e66", floorCol: "#5a4440" });
  const Fr = FrW(wallsOf(Rm)[3]); s += winView(K, Ls, Fr, w0, w1, wy0, wy1, (K2) => moonSky(K2, t), { sky: "#2a4a72" }) + laceWin(K, Ls, Fr, Rm.win, t, ks ? "#e8e4d0" : "#f2eee4");
  s += moonStripes(K, [Rm.x1, wy0, Rm.z1 - w1], [Rm.x1, wy1, Rm.z1 - w0], [-0.95, -0.6, 0.1], 6, 0.16, 93100, 0.3);
  s += ragRug(K, Ls, [0.4, 0, 2.4], 0.55, 0.7, (ks ? ["#6a7a5a", "#c8a060", "#5a6a8a", "#d8c8a8"] : ["#8a5a7a", "#d8c090", "#5a7aa8", "#a86a5a"]).map((c) => mix(c, "#34467a", 0.3)));
  const S = bin(K), [bx0, bx1, bz0, bz1] = Rm.bed;
  bedAt(K, Ls, S, { x0: bx0, x1: bx1, z0: bz0, z1: bz1, frame: ks ? "wood" : "brass", hb: ks ? 1.15 : 1.35, fb: ks ? 0.7 : 1.0, sleepers: o.sleepers ?? (ks ? [] : [{ who: "sarah", x: -1.62, tilt: 14 }, { who: "josiah", x: -1.0, tilt: -10, h: 0.13 }]), qc: NIGHTQ(ks ? ["#7a8a6a", "#e8dcc0", "#a85a4a", "#5a6a8a"] : ["#8a3a4a", "#e8d0a0", "#3a5a8a", "#f0e4cc", "#5a7a4a"], 0.3), seed: 93200, wood: "#5a3a24", sheet: o.sheet }, t);
  // the dresser (walnut, three drawers, brass pulls), its tall mirror on two posts, the lamp, a hairbrush + a photo
  const [dx0, dx1, dz] = Rm.dresser; S.add([(dx0 + dx1) / 2, 0.4, dz + 0.24], bx(K, Ls, [dx0, 0, dz], [dx1, 0.8, Rm.z1 - 0.02], ks ? "#8a6a48" : "#5a3422", 93210, { grain: true, w: 2.4 }) + bx(K, Ls, [dx0 - 0.03, 0.8, dz - 0.03], [dx1 + 0.03, 0.84, Rm.z1 - 0.01], ks ? "#9a7a58" : "#6a4028", 93211) + segs3(K, [0.25, 0.5].map((y) => [[dx0 + 0.04, y, dz - 0.003], [dx1 - 0.04, y, dz - 0.003]]), "#2a1810", 0.01, 0.9), 0.3);
  for (const [x, y] of [[0.6, 0.66], [1.1, 0.66], [0.6, 0.38], [1.1, 0.38], [0.6, 0.14], [1.1, 0.14]]) { const q = proj(K, [x, y, dz - 0.01]); if (q) S.add([x, y, dz - 0.02], `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(clamp(0.018 * K.f3 / toCam(K, [x, y, dz])[2], 1.5, 22))}" fill="${SC.brass}" stroke="${PAL.ink}" stroke-width="1.6"/>`, -0.1); }
  S.add([(mx0 + mx1) / 2, 1.4, MZ + 0.05], bx(K, Ls, [mx0 - 0.06, 0.84, MZ], [mx0 - 0.02, my1 + 0.1, MZ + 0.04], ks ? "#8a6a48" : "#5a3422", 93212) + bx(K, Ls, [mx1 + 0.02, 0.84, MZ], [mx1 + 0.06, my1 + 0.1, MZ + 0.04], ks ? "#8a6a48" : "#5a3422", 93213) + bx(K, Ls, [mx0 - 0.03, my0 - 0.03, MZ + 0.005], [mx1 + 0.03, my1 + 0.06, MZ + 0.035], ks ? "#9a7a58" : "#6a4028", 93214, { w: 2.4 }), 0.25);
  // THE GLASS: what it reflects (the dark room behind us, the window's blue, and for a few frames HIM: a hat-brim + shoulder sliver)
  { const G = [[mx0, my0, MZ - 0.002], [mx1, my0, MZ - 0.002], [mx1, my1, MZ - 0.002], [mx0, my1, MZ - 0.002]], gq = P3(K, G);
    if (gq) { const id = uid("mr"); let r = `<path d="${pth(gq)}Z" fill="#3a4c78"/>`;
      const P = (u, v) => proj(K, [lerp(mx0, mx1, u), lerp(my0, my1, v), MZ - 0.003]), W1 = [P(0.62, 0.3), P(0.92, 0.3), P(0.92, 0.75), P(0.62, 0.75)];
      if (W1.every(Boolean)) r += `<path d="${pth(W1)}Z" fill="#9ab8e8"/><path d="M${n((W1[0][0] + W1[1][0]) / 2)},${n(W1[0][1])}V${n(W1[2][1])}M${n(W1[0][0])},${n((W1[0][1] + W1[2][1]) / 2)}H${n(W1[1][0])}" stroke="#2a3a5a" stroke-width="5"/>`;
      const B = [P(0, 0), P(1, 1)];
      if (o.shape > 0.01 && B[0] && B[1]) { const w = B[1][0] - B[0][0], h = B[0][1] - B[1][1], x0 = B[0][0], y0 = B[1][1], k = o.shape; r += `<g opacity="${n(k)}" transform="translate(${n(-w * 0.3)},0)">` + shape(pp(x0 - 10, y0 + h * 1.05, x0 - 10, y0 + h * 0.32, x0 + w * 0.12, y0 + h * 0.2, x0 + w * 0.3, y0 + h * 0.25, x0 + w * 0.42, y0 + h * 0.4, x0 + w * 0.46, y0 + h * 1.05), "#0e1018", { seed: 93220, w: 3 }) + shape(pp(x0 - 10, y0 + h * 0.13, x0 + w * 0.06, y0 + h * 0.05, x0 + w * 0.2, y0 + h * 0.035, x0 + w * 0.3, y0 + h * 0.07, x0 + w * 0.3, y0 + h * 0.12, x0 - 10, y0 + h * 0.15), "#12141c", { seed: 93222, w: 2.4 }) + shape(pp(x0 - 10, y0 + h * 0.19, x0 + w * 0.12, y0 + h * 0.12, x0 + w * 0.36, y0 + h * 0.115, x0 + w * 0.52, y0 + h * 0.2, x0 + w * 0.42, y0 + h * 0.215, x0 + w * 0.2, y0 + h * 0.19, x0 - 10, y0 + h * 0.25), "#12141c", { seed: 93221, w: 2.6 }) + ink(pp(x0 + w * 0.12, y0 + h * 0.2, x0 + w * 0.3, y0 + h * 0.25, x0 + w * 0.42, y0 + h * 0.4), { w: 4, col: "#6a8ac0", op: 0.9 }) + ink(pp(x0, y0 + h * 0.13, x0 + w * 0.4, y0 + h * 0.105), { w: 3, col: "#6a8ac0", op: 0.8 }) + "</g>"; }
      S.add([(mx0 + mx1) / 2, 1.4, MZ], `<clipPath id="${id}"><path d="${pth(gq)}Z"/></clipPath><g clip-path="url(#${id})">${r}</g>`, 0.2); } }
  // the dress over the glass (landed): hanging from the frame's top, its skirt over the lower frame (o.dressK 0..1 = landed)
  if (o.dressOn) { const sw = o.dressSw || 0; decalAt(S, K, Ls, [(mx0 + mx1) / 2 - 0.02, my1 + 0.09, MZ - 0.03], [1.5, 0, 0], [0, -1, 0], 0.00098, () => dress({ col: ks ? "#6a4a5a" : "#5a3a60", dr: 1, sw }), -0.2, { lo: 0.85 }); }
  // the lamp on the dresser (S04b leaves its wick at a blue bead)
  const bead = !ks && lampK < 0.2; cardAt(S, K, Ls, [Rm.lamp[0], 0.84, Rm.lamp[2]], 0.0007, () => keroLamp({ t, low: lampK, bare: bead, bead }), -0.15, { lit: 1 });
  S.add(Rm.lamp, halo3(K, vadd(Rm.lamp, [0, 0.22, 0]), bead ? 0.42 : 0.12 + 0.3 * lampK, lampK > 0.3 ? "#ffcf7a" : "#6fa8ff", bead ? 1.1 : 0.4 + lampK, 93230), -0.4);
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
  if (o.fling != null && o.fling < 1) { const f = o.fling, top = proj(K, [(mx0 + mx1) / 2, my1 + 0.07, MZ - 0.05]); if (top) { const W2 = (proj(K, [mx1, my1, MZ])[0] - proj(K, [mx0, my1, MZ])[0]);
      const x = lerp(1250, top[0] + W2 * 0.05, ease(f)), y = lerp(top[1] + 500, top[1] - 40, Math.sin(f * PI * 0.5)) + (f > 0.8 ? (f - 0.8) * 200 : 0), sc = W2 / 600;
      s += `<g transform="translate(${n(x)},${n(y)}) rotate(${n(lerp(-50, 0, f))}) scale(${n(sc)})">${dress({ col: ks ? "#6a4a5a" : "#5a3a60", dr: ease(ramp(f, 0.35, 1)), sw: (1 - f) * 120 })}</g>`;
      if (f < 0.75) { const hx = x + 170 * sc + 300 * (ramp(f, 0.5, 0.75)), hy = y - 10; s += arm({ edge: "right", at: clamp(hy / 1920 + 0.04, 0.1, 0.9) }, { x: hx + 60, y: hy + 40 }, { sleeve: "#1b1a26", handCol: SC.glove, skin: SC.glove, scale: 0.3 * sc / 0.4, frame: true, inkW: 3.4, pose: f < 0.4 ? "grip" : "open", side: 1, seed: 93260 }); } } }
  return leave(s); }
SETS.parents = parents3;
Object.assign(CAMS, {
  // S05: push on the dresser mirror; the dark shape shows in the glass while the dress is in the air, then the dress lands
  S05: { set: "parents", from: C_([0.98, 1.46, 2.45], [0.92, 1.58, 4.0], 1100), to: C_([0.98, 1.47, 2.7], [0.92, 1.6, 4.0], 1150), o: { lampK: 0.04, pane: true, shape: (u) => (u >= 0.25 && u < 0.29 ? 1 : 0), fling: (u) => ramp(u, 0.26, 0.4), dressOn: (u) => u >= 0.4, dressSw: (u, t) => 40 * Math.exp(-(u - 0.56) * 8) * Math.sin(t * 9) } },
  S24a: { set: "parents", from: C_([1.4, 1.45, 0.6], [-0.4, 0.95, 3.6], 900), to: C_([1.3, 1.42, 0.95], [-0.4, 0.95, 3.6], 950), o: { kansas: 1, lampK: 0.08, dressOn: true, sheet: 0 } },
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
  bedAt(K, Ls, S, { x0: bx0, x1: bx1, z0: bz0, z1: bz1, frame: "wood", wood: "#6a4028", hb: 1.1, fb: 0.78, sleepers: o.sleepers ?? [{ who: "lena", x: -0.92, tilt: 10, w: 0.15 }, { who: "ina", x: -0.4, tilt: -14, w: 0.14, h: 0.09 }], qc: day ? ["#f0ece4", "#e8e4dc"] : NIGHTQ(["#c84a4a", "#f2ece0", "#c84a4a", "#f2ece0", "#e8c070"], 0.3), pillow: "#f2f0ea", band: day ? "#f6f4ee" : "#e8eef4", seed: 93330, sheet: o.sheet, softSheet: day, stripes: [[bz0 + 0.35, 1], [bz0 + 0.7, 0.9], [bz0 + 1.05, 0.8], [bz0 + 1.4, 0.7]] }, t);
  // the chair with the girls' two white Sunday dresses, their shoes side by side; a dresser with a pitcher, a clock
  S.add([0.95, 0.3, 3.25], chair3(K, Ls, 0.95, 3.25, 93340, 0)); cardAt(S, K, Ls, [0.95, 0.5, 3.2], 0.0009, () => g(dress({ col: "#f6f2ea", dr: 1 }), { sx: 0.5, sy: 0.4, r: 80, y: -200 }) + g(dress({ col: "#f8f4ec", dr: 1 }), { sx: 0.42, sy: 0.34, r: 70, y: -260, x: 40 }), -0.2, { lo: 0.8 });
  for (const [dx, c] of [[0, "#2a1e1a"], [0.12, "#2a1e1a"], [0.3, "#3a2a22"], [0.4, "#3a2a22"]]) cardAt(S, K, Ls, [0.55 + dx, 0, 3.0 + dx * 0.2], 0.0008, () => shape(pp(-44, 0, -50, -40, -20, -60, 30, -54, 52, -20, 46, 0), c, { seed: 93350, w: 2.4 }) + ink(pp(-20, -50, 20, -56), { w: 4, col: "#5a4a3a" }), 0, { lo: 0.6 });
  S.add([1.5, 0.4, 0.6], bx(K, Ls, [1.25, 0, 0.3], [1.78, 0.82, 0.95], "#6a4028", 93360, { grain: true }) + bx(K, Ls, [1.22, 0.82, 0.27], [1.8, 0.86, 0.98], "#7a4a2a", 93361), 0);
  cardAt(S, K, Ls, [1.52, 0.86, 0.62], 0.0009, () => g(washstand(), { y: 450, sx: 0.001 }) + shape(pp(-60, 0, -80, -120, -50, -200, 50, -200, 70, -150, 110, -170, 90, -120, 70, -60, 60, 0), "#eef0f0", { seed: 93362, w: 2.6 }) + ink(pp(-60, -100, 60, -100), { w: 4, col: "#3a6a9a", op: 0.8 }), -0.1, { lo: 0.7 });
  decalAt(S, K, Ls, [0.3, 1.75, Rm.z1 - 0.012], [1, 0, 0], [0, -1, 0], 0.0009, () => wallClock({ t, hm: day ? [7, 40] : [0, 20] }), 0.2, { lo: 0.7 });
  // THE AXE leaning against the bed's foot (head on the boards, blade away from the camera, no blood) + the bacon by it
  if (o.axe) { const [ax, , az] = Rm.axe; cardAt(S, K, Ls, [ax, 0.02, az], 0.00125, () => g(axe({ shine: 0.6 }), { r: 162, y: -60 }), -0.25, { lo: 0.85 }); S.add([ax, 0, az], floorShadow(K, [ax - 0.05, 0, az], 0.16, 0.05, 0.5), 0.2); }
  if (o.bacon) { cardAt(S, K, Ls, [Rm.axe[0] + 0.3, 0, Rm.axe[2] - 0.12], 0.0009, () => bacon(), -0.2, { lo: 0.8 }); S.add([Rm.axe[0] + 0.3, 0, Rm.axe[2] - 0.12], floorShadow(K, [Rm.axe[0] + 0.3, 0, Rm.axe[2] - 0.12], 0.2, 0.06, 0.45), 0.2); }
  castIn(K, S, Ls, o.people || []);
  s += S.out() + grade(K, Ls, mode, o.amt ?? (day ? 0.08 : 0.46), [[[-0.66, 0.7, 3.3], 0.4]]);
  s += motes(K, t, [1.0, 1.2, 2.2], [0.5, 0.7, 0.8], 18, 93370, day ? "#ffffff" : "#dfeeff");
  if (o.hatFall != null) s += o.hatFall(K);
  return leave(s); }
SETS.down = down3;
Object.assign(CAMS, {
  // S03b: pillow height, 3/4 from the side, the open door to the dark hall behind the girls
  S03b: { set: "down", from: C_([0.55, 0.98, 2.35], [-0.85, 0.72, 3.25], 1150), to: C_([0.4, 0.95, 2.6], [-0.85, 0.72, 3.25], 1250), o: { sleepers: (u, t) => [{ who: "lena", x: -0.92, tilt: 10 + 3 * Math.sin(t * 0.4) }, { who: "ina", x: -0.4, tilt: -14, w: 0.14, h: 0.09 }] } },
  // S15a: Ross in the doorway in the morning: his face freezes, the hat slips out of his hand
  S15a: { set: "down", from: C_([0.4, 1.45, 1.7], [-1.9, 1.32, 2.58], 1350), to: C_([0.25, 1.45, 1.85], [-1.9, 1.34, 2.58], 1450), o: { mode: "morning", sheet: 1, sleepers: [{ who: "lena", x: -0.92, hidden: true, h: 0.08 }, { who: "ina", x: -0.4, hidden: true, h: 0.07 }],
    people: (u, t) => { const G = geo("ross"), fr = ease(ramp(u, 0.2, 0.45)), drop = ramp(u, 0.45, 0.85), hy = G.shY + 300 + drop * drop * (-G.shY - 300 + 20 - G.shY * 0) , hx = 150 + 40 * drop;
      return [{ who: "ross", q: 0.45, pos: [-2.05, 0, 2.58], lo: 0.85, e: { shock: 0.85 * fr, brow: -0.8 * fr, look: [0.5, 0.4 * fr], mouth: fr > 0.5 ? "o" : "line", blink: u > 0.3 && u < 0.33 ? 1 : 0 }, arms: ["down", { to: [150, G.shY + 300 + 40 * fr], elbow: [140, G.shY + 160], pose: drop > 0 ? "open" : "hold", bar: { d: 12, fill: "#4a4038" } }],
        front: `<g transform="translate(${n(hx)},${n(lerp(G.shY + 300, -60, drop * drop))}) rotate(${n(drop * 160)}) scale(0.7)">${feltHat()}</g>` }]; } } },
  // S15b: the reverse: from the door, the bed in pale light: two small shapes under a sheet, the axe leaning at the foot
  S15b: { set: "down", from: C_([0.45, 1.45, 1.0], [-0.65, 0.5, 2.75], 1000), to: C_([0.42, 1.43, 1.08], [-0.65, 0.5, 2.75], 1040), o: { mode: "morning", sheet: 1, axe: true, sleepers: [{ who: "lena", x: -0.9, hidden: true, h: 0.19, w: 0.18, len: 1.5 }, { who: "ina", x: -0.38, hidden: true, h: 0.17, w: 0.16, len: 1.25 }] } },
});
// ================================================================ 2D INSERTS (frame px, drawn for their one read)
// a soft vertical gradient background
const vgrad = (cols) => { const id = uid("vg"); return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${cols.map((c, i) => `<stop offset="${n(i / (cols.length - 1))}" stop-color="${c}"/>`).join("")}</linearGradient><rect width="1080" height="1920" fill="url(#${id})"/>`; };
const wallpaperFlat = (col, fl, leaf, seed, y0 = 0, y1 = 1920, sp = 90) => { let s = `<rect y="${y0}" width="1080" height="${y1 - y0}" fill="${col}"/>`; for (let y = y0 + 30, r = 0; y < y1; y += sp, r++) for (let x = (r % 2) * sp / 2 + 20; x < 1100; x += sp) s += `<g transform="translate(${n(x)},${n(y)})">` + [0, 1, 2, 3].map((i) => `<circle cx="${[0, 9, 0, -9][i]}" cy="${[-9, 0, 9, 0][i]}" r="6" fill="${fl}"/>`).join("") + `<path d="M4,8 q10,10 18,6" stroke="${leaf}" stroke-width="4" fill="none"/></g>`; return s; };
// S04b: THE LAMP on the dresser, close. The gloved hand lifts the glass chimney off (u 0-0.45), then turns the wick knob
// down: the flame sinks to a blue bead and the room's warm pool goes with it (u 0.45-1)
function lampClose(t, o = {}) {
  const u = o.u ?? 0, lift = ease(ramp(u, 0.05, 0.42)), turn = ease(ramp(u, 0.5, 0.92)), fl = lampFlick(t, 6), fk = (1 - 0.92 * turn) * fl, warm = 1 - 0.85 * turn;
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
  const kn = L(150, -470), ka = turn * 260; s += ink(pp(kn[0] - 60, kn[1], kn[0], kn[1]), { w: 10, col: SC.brass }) + g(shape(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 2 * PI, r = i % 2 ? 34 : 42; return [Math.cos(a) * r * 0.4, Math.sin(a) * r]; }), SC.brass, { seed: 93415, w: 2.6 }) + ink(pp(0, -36, 0, 36), { w: 4, col: "#8a6a20" }), { x: kn[0] + 8, y: kn[1], r: ka * 0.1 });
  // the wick + flame: a tall tulip of flame -> a blue bead
  const fh = lerp(170, 18, turn) * fl, fw = lerp(46, 14, turn), fc = mix("#ffd060", "#5a8aff", turn), fx = 540, fy = 1000;
  s += poly(pp(fx - 40, fy, fx + 40, fy, fx + 36, fy - 10, fx - 36, fy - 10), "#2a2220", { seed: 93416, w: 2 }) + pool(fx, fy - fh * 0.5, 160 * fk + 30, 180 * fk + 30, turn > 0.6 ? "#8ab0ff" : "#ffd070", 0.6);
  s += `<path d="M${fx - fw},${fy - 8} Q${fx - fw * 1.2},${n(fy - fh * 0.5)} ${fx},${n(fy - fh)} Q${fx + fw * 1.2},${n(fy - fh * 0.5)} ${fx + fw},${fy - 8}Z" fill="${fc}"/><path d="M${fx - fw * 0.5},${fy - 8} Q${fx - fw * 0.5},${n(fy - fh * 0.4)} ${fx},${n(fy - fh * 0.65)} Q${fx + fw * 0.5},${n(fy - fh * 0.4)} ${fx + fw * 0.5},${fy - 8}Z" fill="${turn > 0.7 ? "#cfe0ff" : "#fff6d8"}"/>`;
  // the glass chimney: on its gallery, then lifted up and away by the gloved hand from the right edge
  const out = ease(ramp(u, 0.4, 0.52)), cx = 540 + 220 * lift + 700 * out, cy = 990 - 520 * lift - 200 * out, cr = -8 * lift - 20 * out;
  const chim = `<path d="M-70,0 Q-96,-110 -64,-230 Q-50,-300 -56,-420 L56,-420 Q50,-300 64,-230 Q96,-110 70,0Z" fill="#f2f8ff" opacity="0.32" stroke="${PAL.ink}" stroke-width="4"/>` + ink(pp(-48, -380, -40, -260, -70, -120), { w: 7, col: "#ffffff", op: 0.75 }) + ink(pp(40, -400, 46, -300), { w: 4, col: "#ffffff", op: 0.5 }) + shape(ell(0, -420, 56, 12, 14), "#e8f0f8", { seed: 93417, w: 2.4 });
  s += g(chim, { x: cx, y: cy, r: cr });
  if (u < 0.53) { const hx = cx + 70, hy = cy - 170, rk = ease(ramp(u, 0, 0.06)); s += arm({ edge: "right", at: clamp((hy + 60) / 1920, 0.05, 0.9) }, { x: hx + 60 + (1 - rk) * 420, y: hy }, { sleeve: "#1b1a26", handCol: SC.glove, skin: SC.glove, scale: 1.6, frame: true, inkW: 4, pose: "hold", side: 1, bar: { d: 110, fill: "#e8f0f8", bare: true }, seed: 93418 }); }
  if (u > 0.44) { const rk = ease(ramp(u, 0.44, 0.52)), hx = kn[0] + 70 + (1 - rk) * 500, hy = kn[1] + 30; s += arm({ edge: "right", at: 0.86 }, { x: hx, y: hy + 40 }, { sleeve: "#1b1a26", handCol: SC.glove, skin: SC.glove, scale: 1.4, frame: true, inkW: 4, pose: u > 0.5 ? "pinch" : "open", side: 1, seed: 93419 }); }
  s += `<rect width="1080" height="1920" fill="#2a3c70" opacity="${n(0.38 * turn)}" style="mix-blend-mode:multiply"/>`;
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
  { const H = []; for (let x = 130; x <= 1140; x += 30) H.push([x, lerp(790, 720, (x - 120) / 1020) + 120 + 14 * Math.sin(x / 70)]); s += `<path d="M120,${n(700 - 6)} L1140,634 ${pth(H.slice().reverse()).replace("M", "L")}Z" fill="#f2efe6" stroke="${PAL.ink}" stroke-width="3.4"/>` + [260, 480, 700, 920].map((x) => fine(pp(x, lerp(700, 640, (x - 120) / 1020) + 10, x + 14, lerp(790, 720, (x - 120) / 1020) + 110), { w: 3, col: "#cfc9bb" })).join(""); }
  s += `<rect x="62" y="1356" width="36" height="22" fill="#3a3a40" stroke="${PAL.ink}" stroke-width="3"/><circle cx="80" cy="1392" r="22" fill="#2a2a30" stroke="${PAL.ink}" stroke-width="3"/><circle cx="80" cy="1392" r="7" fill="#8a8a94"/>`;
  // the haft rising from the head up to the rail, the head on the boards
  s += g(axe({ shine: 0.8 }), { x: 430, y: 1530, r: 168, sx: 1.25, sy: 1.25 }) + shape(ell(400, 1560, 260, 36, 16), "#3a2418", { line: false, seed: 93605 }).replace("<path", '<path opacity="0.35"');
  s += g(bacon(), { x: 760, y: 1640, sx: 1.25, sy: 1.25 }) + shape(ell(770, 1648, 270, 30, 16), "#3a2418", { line: false, seed: 93606 }).replace("<path", '<path opacity="0.35"');
  const fx = 700 + 120 * Math.sin(t * 0.9) * (u > 0.6 ? 1 : 0.2), fy = 1560 - (u > 0.6 ? 120 * Math.abs(Math.sin(t * 2.2)) : 0); s += g(fly(t), { x: fx, y: fy, sx: 3.6, sy: 3.6 });
  return s + `<rect width="1080" height="1920" fill="#c8c0b0" opacity="0.08" style="mix-blend-mode:multiply"/>`; }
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
  const kx = 700 + 120 * Math.cos(-PI / 2 * (1 + tk)) * 0, hk = u < 0.48 ? { x: 668 + 110, y: 1140 + 50 } : { x: lerp(700, 860, sl) + 40 + (1 - ease(ramp(u, 0.45, 0.55))) * 120, y: 720 + 70 };
  s += arm({ edge: "right", at: u < 0.48 ? 0.72 : 0.5 }, hk, { sleeve: "#2e3040", skin: "#e8b48e", scale: 1.15, frame: true, inkW: 4, pose: u < 0.48 ? "hold" : "grip", bar: u < 0.48 ? { d: 50, fill: "#a89a70", bare: true } : null, side: 1, seed: 93818 });
  return s + `<rect width="1080" height="1920" fill="#3a4a7a" opacity="0.22" style="mix-blend-mode:multiply"/>`; }
CLOSE.lock = lockClose;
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
  if (up > 0.45) { const e = lid[3], f = lid[2], k = ease(ramp(up, 0.45, 1)); for (let i = 0; i < 4; i++) { const p = proj(K, lerp3(e, f, 0.32 + i * 0.1)); if (p) s += `<g transform="translate(${n(p[0])},${n(p[1] + 30 * (1 - k))}) scale(${n(0.75 * k)})"><ellipse cx="0" cy="-10" rx="44" ry="54" fill="${SC.glove}" stroke="${PAL.ink}" stroke-width="8"/></g>`; } }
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
  S02a: { set: "attic", from: C_([0.45, 0.55, 0.25], [0.02, 0.1, 1.05], 1000), to: C_([0.42, 0.52, 0.35], [0.02, 0.1, 1.05], 1050), o: { lampK: (u) => 1 - ease(ramp(u, 0.25, 0.55)), ember: 0.3, hand: 1, lift: 0 } },
  S11: { set: "attic", from: C_([-0.55, 0.3, 0.35], [0.0, 0.62, 1.5], 900), to: C_([-0.5, 0.31, 0.45], [0.0, 0.64, 1.5], 930), o: { lampK: 0, handDX: -0.34, leg: 150, fadeTop: 70, hand: (u) => 1 - 0.8 * Math.sin(PI * ramp(u, 0.3, 0.7)), ember: (u, t) => 0.25 + 0.85 * Math.exp(-(((u - 0.5) / 0.12) ** 2)) } },
  S04a: { set: "closet", from: C_([0.1, 1.05, -0.55], [0.0, 2.3, 0.55], 1000), to: C_([0.08, 1.12, -0.45], [0.0, 2.3, 0.55], 1060), o: { up: (u) => ease(ramp(u, 0.15, 0.85)) } },
  S10b: { split: [0.55, "S10b1", "S10b2"] }, S10b1: { set: "lock" },
  S10b2: { set: "hall", from: C_([0.5, 1.45, 3.05], [-0.4, 1.3, 1.4], 900), to: C_([0.48, 1.5, 3.0], [-0.45, 2.6, 0.5], 900), o: { lampK: 0.8 } },
  S14: { set: "hall", from: C_([0.45, 0.62, 0.6], [0.12, 1.05, 3.2], 900), to: C_([0.42, 0.62, 1.1], [0.12, 1.1, 3.2], 950), o: { mode: "morning", coat: true, open: (u) => ease(ramp(u, 0.2, 0.75)), people: (u) => (u > 0.5 ? [{ who: "ross", back: false, q: 0.2, pos: [0.15, 0, HL.z1 + 0.55], lit: 0.55, lo: 0.5, e: { look: [0, 0.2], brow: -0.3, mouth: "line" } }] : []) } },
  S16: { set: "hall", from: C_([-0.45, 0.42, 3.35], [-0.5, 2.0, 1.2], 820), to: C_([-0.45, 0.5, 3.2], [-0.5, 2.4, 0.8], 840), o: { mode: "morning", coat: true, amt: 0.14, people: (u, t) => { const z = lerp(2.2, 1.55, u), y = stairY(z); return [{ who: "marshal", back: true, walk: (t * 0.9) % 1, pos: [-0.38, y, z], noShadow: true, lo: 0.7, armsW: [null, [-0.06, y + 0.85, z + 0.15]], armsPose: [null, "hold"] }]; } } },
  S17: { set: "kitchen", from: C_([-0.3, 1.05, 0.55], [0.0, 0.85, 2.3], 1000), to: C_([-0.2, 1.05, 0.8], [0.05, 0.85, 2.3], 1080) },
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
function elm(t, mode, seed = 94400) { const day = mode === "morning" || mode === "day", col = day ? "#4a6a3a" : mode === "dusk" ? "#3a4060" : "#2a3e62", tr = day ? "#5a4a3a" : "#2a2a40", sw = Math.sin(t * 0.6) * 6; let s = "";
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
  enter(); const H = EX, mode = o.mode || "night", nt = mode === "night", day = mode === "morning" || mode === "day", dusk = mode === "dusk", fk = lampFlick(t, 8);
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
  cardAt(S, K, Ls, [-8.5, 0, 14], 0.0028, () => elm(t, mode, 94460), 0, { lo: 0.7 });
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
    S.add([0, 3, z - 0.04], fq(K, Ls, [[0.65, 0.55, z - 0.01], [1.6, 0.55, z - 0.01], [1.6, 2.7, z - 0.01], [0.65, 2.7, z - 0.01]], [0, 0, -1], day ? "#6a4a3a" : "#2a2a3a", 94533, { w: 2.4 }) + winX(K, Ls, [0.85, 1.6, z - 0.01], [1, 0, 0], [0, 0, -1], 0.55, 0.8, { glass: o.blinds ? "#e8d8a8" : "#2a3a5a", seed: 94534 }), 2); }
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
    SH.forEach(([u0, u1], i) => { const a = lerp3([L.x, LH - 0.02, L.z], [L.x2, LH - 0.02, L.z2], u0), b = lerp3([L.x, LH - 0.02, L.z], [L.x2, LH - 0.02, L.z2], u1), lo = i === LI ? (o.lower || 0) : 0, bil = 0.12 * Math.sin(t * 1.3 + i) * (1 - lo), sh = L.sh || 1.25;
      S.add(lerp3(a, b, 0.5), fq(K, Ls, [vadd(a, [0, -lo * DR, 0]), vadd(b, [0, -lo * DR, 0]), vadd(b, [0.05, -sh, bil]), vadd(a, [-0.05, -sh - 0.05, bil])], [0, 0, -1], i === 1 ? "#e8e0f0" : "#f6f4ee", 94575 + i, { w: 2.4, cull: false }) + (lo > 0.05 ? segs3(K, [[vadd(a, [0, -lo * DR, 0]), vadd(b, [0, -lo * DR, 0])]], "#d8d4cc", 0.02, 0.8) : ""), 0); });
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
  return [{ who: "herman", side: 1, walk: ph(1), pos: [X + 1.5, 0.03, Z + 0.12] }, { who: "lena", side: 1, walk: ph(2), pos: [X + 1.0, 0.03, Z + 0.25] }, { who: "katherine", side: 1, walk: ph(3), pos: [X + 0.55, 0.03, Z - 0.05] }, { who: "josiah", side: 1, walk: ph(0), pos: [X, 0.03, Z + 0.15], prop: `<g transform="translate(150,-500) scale(0.95)">${lantern({ t, sway: 8 * Math.sin(t * 5.6) })}</g>`, near: { to: [150, -520] } },
    { who: "boyd", side: 1, walk: ph(4), pos: [X - 0.4, 0.03, Z + 0.3] }, { who: "sarah", side: 1, walk: ph(5), pos: [X - 0.85, 0.03, Z], near: { to: [120, -380] } }, { who: "ina", side: 1, walk: ph(6), pos: [X - 1.25, 0.03, Z + 0.25] }, { who: "paul", side: 1, walk: ph(7), nod: 14, pos: [X - 0.55, 0.03, Z - 0.12] }]; };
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
  P.push({ who: "marshal", q: 0.7, pos: [-1.4, EX.pf, 4.3], e: { mouth: "open", brow: -0.6, look: [0.6, 0] }, arms: [{ to: [200, -700], elbow: [160, -560], pose: "palm" }, "hip"], lo: 0.9 }); return P; }
// ================================================================ THE CHURCH (Presbyterian, small): pews either side of an aisle, oil lamps on
// brackets, tall windows (dusk outside), the reed organ, the children in white singing on the platform, paper fans
export const CH = { x0: -3.2, x1: 3.2, z0: 0, z1: 9.0, Y: 4.4, plat: [7.0, 9.0, 0.35] };
function church3(K, t, o = {}) {
  enter(); const Rm = CH, fk = lampFlick(t, 9), lamps = [[-3.1, 2.2, 2.5], [-3.1, 2.2, 5.5], [3.1, 2.2, 2.5], [3.1, 2.2, 5.5], [0, 3.0, 8.9]];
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
  if (o.memory) s += `<rect width="1080" height="1920" fill="#e8c890" opacity="${n(0.22 * o.memory)}" style="mix-blend-mode:multiply"/>` + vignette(0.55 * o.memory);
  return leave(s); }
const vignette = (k) => { const id = uid("vn"); return `<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#2a1a10" stop-opacity="0"/><stop offset="1" stop-color="#2a1a10" stop-opacity="${n(k)}"/></radialGradient><rect width="1080" height="1920" fill="url(#${id})"/>`; };
SETS.church = church3;
// a paper fan held in a hand (design px): a fold-fan of card on a stick, fluttering
const fanProp = (t, k = 1) => { const f = [-14, 0, 14][Math.floor(t * 7) % 3]; return g(`<rect x="-65" y="-240" width="130" height="150" rx="34" fill="#f2e6c8" stroke="${PAL.ink}" stroke-width="5"/><rect x="-48" y="-222" width="96" height="100" rx="16" fill="#c8d4c0" opacity="0.8"/><path d="M-40,-140 Q-10,-190 20,-160 Q34,-150 44,-170 L44,-128 L-40,-128Z" fill="#7a9a6a" opacity="0.8"/><circle cx="20" cy="-198" r="12" fill="#e8b070" opacity="0.8"/>` + ink(pp(0, -92, 0, 0), { w: 12, col: PAL.ink }) + ink(pp(0, -92, 0, 0), { w: 7, col: "#b89060" }), { r: f, sx: k, sy: k }); };
const singers = (u, t) => { const ph = CH.plat[2], kids = [["lena", -1.4, 0.25], ["herman", -0.85, 0.15], ["katherine", -0.3, 0.1], ["boyd", 0.25, -0.1], ["ina", 0.8, -0.15], ["paul", 1.3, -0.25]];
  return kids.map(([w, x, q], i) => { const op = Math.sin(t * 3.2 + i) > 0; return { who: w, wear: "sunday", q, pos: [x, ph, 7.6 + 0.25 * (i % 2)], lo: 0.95, e: { mouth: op ? "o" : "open", brow: 0.3, look: [-0.5, -0.2 + 0.1 * Math.sin(t + i)] }, tilt: 6 * Math.sin(t * 1.6 + i) }; }); };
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
  CAMS.S13 = { set: "house", from: C_([2.0, 1.5, 4.25], [0.95, 1.4, 5.9], 1150), to: C_([1.9, 1.5, 4.45], [0.95, 1.42, 5.9], 1250), o: { mode: "morning", blinds: true, crickets: false, elm: false, people: (u, t) => { const turn = ease(ramp(u, 0.5, 0.62)), knock = u < 0.48 ? Math.max(0, Math.sin(t * 11)) : 0, g_ = G();
    return [{ who: "mary", pos: [1.05, EX.pf, 5.45], lo: 1, armsOver: turn > 0.5, turnK: lerp(0.72, 0.12, turn), e: { look: turn > 0.5 ? [0.1, 0.1] : [0.8, -0.2], brow: lerp(0, 0.9, turn), lid: turn > 0.5 ? -0.3 : 0, mouth: turn > 0.5 ? "o" : "line" },
      arms: turn > 0.5 ? [{ to: [14, g_.chin + 6], elbow: [-120, g_.shY + 170], pose: "palm" }, "down"] : ["down", { to: [175 + 26 * knock, g_.shY + 40], elbow: [120, g_.shY + 170], pose: "fist" }] }]; } } }; }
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
    { const du = W / 2 - 0.5; f += fq(K, Ls, [P_(du, 0.26, -0.3), P_(du + 1.0, 0.26, -0.3), P_(du + 1.0, 2.5, -0.3), P_(du, 2.5, -0.3)], nr, "#2a2228", 96060 + z0, { w: 2.4 }) + fq(K, Ls, [P_(du, 0.26, 0.01), P_(du, 0.26, -0.3), P_(du, 2.5, -0.3), P_(du, 2.5, 0.01)], U.map((v) => v), mix(col, "#000000", 0.3), 96061, { w: 2, cull: false }) + fq(K, Ls, [P_(du + 0.12, 0.4, -0.29), P_(du + 0.88, 0.4, -0.29), P_(du + 0.88, 2.3, -0.29), P_(du + 0.12, 2.3, -0.29)], nr, "#5a3a28", 96062, { w: 2 }) + fq(K, Ls, [P_(du + 0.25, 1.4, -0.28), P_(du + 0.75, 1.4, -0.28), P_(du + 0.75, 2.15, -0.28), P_(du + 0.25, 2.15, -0.28)], nr, "#6a7a8a", 96063, { w: 1.6 }); }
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
  if (o.memory) s += `<rect width="1080" height="1920" fill="#e8c890" opacity="${n(0.3 * o.memory)}" style="mix-blend-mode:multiply"/>` + vignette(0.6 * o.memory);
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
const senatorP = (u, t, turn = 0) => ({ who: "senator", pos: [-5.0, 0.79, 9.2], lo: 1, turnK: lerp(0.42, 0.95, turn), turnDir: -1, e: { look: [0.8, 0.1], brow: -0.3, mouth: "line" }, arms: ["hip", { to: [60, -470], elbow: [120, -430], pose: "fist" }] });
Object.assign(CAMS, {
  S23a: { set: "street", camAt: (u) => ({ C: [lerp(-2.6, -2.9, u), 1.45, lerp(6.1, 6.5, u)], T: [-4.6, 1.75, 10.4], f3: 1000 }), o: { memory: 1, people: (u, t) => [senatorP(u, t)] } },
  S23b: { set: "street", from: C_([-1.8, 1.5, 11.0], [-4.7, 1.3, 16.2], 1000), to: C_([-2.0, 1.5, 11.6], [-4.7, 1.3, 16.2], 1080), o: { people: (u, t) => { const poke = Math.max(0, Math.sin(t * 7)) * (u > 0.2 ? 1 : 0.3); return [
    { who: "manA", q: 0.6, pos: [-4.8, 0.27, 14.3], lo: 1, e: { mouth: Math.sin(t * 8) > 0 ? "open" : "line", brow: -0.8, look: [0.7, 0] }, arms: [{ to: [180 + 60 * poke, -560], elbow: [120, -470], pose: "point" }, "fist"] },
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
const steam = (x, y, t, k = 1, col = "#e8e8f0", seed = 97100) => { let s = ""; for (let i = 0; i < 9; i++) { const a = ((t * 0.7 + i / 9) % 1), r = 40 + 160 * a; s += shape(ell(x + a * 520 + 40 * Math.sin(i * 2.1), y - a * 300 - 30 * h2(seed, i), r, r * 0.75, 14), col, { seed: seed + i, w: 2, col: mix(col, "#5a5a6a", 0.35) }).replace("<path", `<path opacity="${n(k * (1 - a) * 0.9)}"`); } return s; };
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
  { let pl = ""; for (let i = 0; i < 9; i++) { const a = ((t * 0.5 + i / 9) % 1); pl += `<ellipse cx="${n(60 + a * 260 + 40 * Math.sin(i))}" cy="${n(520 - a * 420)}" rx="${n(50 + 110 * a)}" ry="${n(40 + 80 * a)}" fill="#f0e8f0" opacity="${n(0.75 * (1 - a * 0.8))}"/>`; } s += `<g style="filter:blur(3px)">${pl}</g>`; }
  const slide = 300 * ease(ramp(u, 0.15, 1)), cx = -760 - slide, wy = 1480;
  const head_ = (idx, x, y) => idx === 7 ? `<rect x="${x - 80}" y="${y - 160}" width="160" height="300" fill="#a89080"/>` + g(head("preacher", { turn: 0.35, look: [0.5, 0.1], lid: 0.35, mouth: "line" }), { x: x + 6, y: y - 30, sx: 150 / (2.15 * 60), sy: 150 / (2.15 * 60) }) + poly(pp(x - 70, y + 60, x + 70, y + 60, x + 80, y + 160, x - 80, y + 160), "#2a2228", { seed: 97350, w: 2 }) : "";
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
  s += poly(pp(940, 300, 970, 300, 970, 1260, 940, 1260), "#2a2a3a", { seed: 97400, w: 3 }) + shape(ell(955, 290, 50, 60, 12), "#fff0b0", { seed: 97401, w: 3 }) + halo(955, 290, 260, "#ffcf7a", 1.2);
  const go = ease(ramp(u, 0.58, 1)), cx = 470 - 2400 - 2600 * go;
  s += g(coachSide({ night: true, roll: -go * 30 }), { x: cx, y: 1300 }) + (go > 0 ? steam(cx + 2300, 1260, t, 1 - go * 0.5, "#c8d0e0") : "");
  // planks running across, gaps every 150-170 px (closer = wider apart), nail heads
  s += poly(pp(-80, 1300, 1160, 1300, 1160, 1990, -80, 1990), "#6e6a84", { seed: 97402, w: 3 });
  { let y = 1300, i = 0; while (y < 1990) { const gp = lerp(60, 170, (y - 1300) / 690); s += ink(pp(-80, y, 1160, y), { w: 4, col: "#2a2638", op: 0.9 }); for (let x = 60 + (i % 2) * 120; x < 1080; x += 260) s += `<circle cx="${x}" cy="${n(y + gp * 0.5)}" r="${n(2 + 3 * (y - 1300) / 690)}" fill="#3a3648"/><circle cx="${x + 18}" cy="${n(y + gp * 0.5)}" r="${n(2 + 3 * (y - 1300) / 690)}" fill="#3a3648"/>`; y += gp; i++; } }
  const gid = uid("lp"); s += `<radialGradient id="${gid}"><stop offset="0" stop-color="#ffcf7a" stop-opacity="0.55"/><stop offset="0.6" stop-color="#ffcf7a" stop-opacity="0.2"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient><ellipse cx="560" cy="1700" rx="300" ry="160" fill="url(#${gid})" style="mix-blend-mode:screen"/>`;
  if (!o.hide) { const d = ease(ramp(u, 0.08, 0.26)), d2 = ease(ramp(u, 0.34, 0.5)), heel = d2 > 0 && d2 < 1 ? 1 - d2 : 0;
    const by = d2 > 0 ? lerp(1120, 1690, d2) : lerp(560, 1120, d), bx_ = d2 > 0 ? lerp(330, 500, d2) : 330, sc = 1.45, ky = Math.min(580, by - 760), kx = bx_ - 90 - 0.14 * (by - 230 * sc - ky);
    // the contact shadow: a soft ellipse, 1.15 x the sole
    if (d2 > 0.6 || d < 1) s += `<ellipse cx="${n(bx_ + 10)}" cy="${n(by + 22)}" rx="${n(0.575 * 340 * sc * (d2 > 0 ? 1 : 0.7))}" ry="${n(26 * sc)}" fill="#0e0c18" opacity="${n(d2 > 0 ? 0.5 * d2 : 0.35)}" style="filter:blur(6px)"/>`;
    // the trouser: thigh from out of frame, the knee bent ~25 deg, the shin tilted 8 deg, 270 -> 215 px, creases + a lamp rim
    const ax = bx_ - 90, ay = by - 230 * sc, P = pp(kx - 0.62 * (ky + 80), -80, kx - 0.3 * (ky + 80) * 0.5, ky - 0.5 * (ky + 80) * 0.5, kx, ky, (kx + ax) / 2, (ky + ay) / 2, ax, ay);
    s += tube(P, [290, 280, 270, 245, 215], "#1e1c28", { seed: 97420, w: 3.6 });
    s += [[-30, 40], [10, 70], [-60, 90]].map(([dx, dy], i) => `<path d="M${n(kx + dx - 50)},${n(ky + dy)} L${n(kx + dx + 70)},${n(ky + dy - 30 - 8 * i)} L${n(kx + dx + 20)},${n(ky + dy + 12)}Z" fill="#0c0a14" opacity="0.6"/>`).join("") + fine(pp(ax - 90, ay - 30, ax, ay - 60, ax + 90, ay - 30), { w: 3, col: "#0c0a14", op: 0.8 });
    s += ink(pp(kx + 130, ky - 60, kx + 135, ky + 20, (kx + ax) / 2 + 120, (ky + ay) / 2, ax + 105, ay), { w: 3, col: "#c9a86a", op: 0.9 });
    s += g(boot({ lift: heel * 0.5, leg: 30, rim: 1.2, mud: 1, warm: 0.6 }), { x: bx_, y: by, sx: sc, sy: sc });
    if (d2 > 0.85) { const k = ramp(u, 0.48, 0.62); for (let i = 0; i < 9; i++) s += `<circle cx="${n(bx_ - 200 + i * 55 + 30 * k * (i - 4))}" cy="${n(by - 10 - 40 * k * Math.sin(i))}" r="${n(6 + 8 * k)}" fill="#a89a8a" opacity="${n(0.6 * (1 - k))}"/>`; } }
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
  const shk = 25 * Math.sin(2 * PI * 2 * ramp(u, 0.62, 0.92)), hsx = 1 - 0.12 * Math.abs(shk) / 25;
  w += `<g opacity="0.45"><path d="M${n(340 + shk * 0.3)},2000 L${n(360 + shk * 0.3)},1480 Q${n(400 + shk * 0.4)},1330 ${n(560 + shk * 0.5)},1300 Q${n(720 + shk * 0.4)},1330 ${n(760 + shk * 0.3)},1480 L${n(780 + shk * 0.3)},2000Z" fill="#5a3a22"/><g transform="translate(${n(560 + shk)},1110) scale(${n(hsx)},1)"><ellipse cx="0" cy="0" rx="120" ry="150" fill="#5a3a22"/><ellipse cx="-138" cy="10" rx="44" ry="66" fill="#5a3a22"/><ellipse cx="138" cy="10" rx="44" ry="66" fill="#5a3a22"/><rect x="-60" y="120" width="120" height="110" fill="#5a3a22"/></g></g>`;
  const hy = 1340 - 380 * push + 330 * back, hx = 120 * push - 80 * back; w += sleeve(200, 2100, 400 + hx, hy + 200) + g(handTop(SK), { x: 400 + hx, y: hy + 190 }) + sleeve(980, 2100, 760 + hx, hy + 220) + g(handTop(SK, -1), { x: 760 + hx, y: hy + 210 });
  s += g(w, { x: 540 - 540 * k, y: 960 - 960 * k, sx: k, sy: k });
  return s + vignette(0.6); }
// S22: the courthouse hall from inside: the tall double doors swing open on white daylight; he walks out small, his long shadow back to us
function courtDoor(t, o = {}) { const u = o.u ?? 0; let s = `<rect width="1080" height="1920" fill="#3a2418"/>`;
  s += poly(pp(-80, 1250, 1160, 1250, 1160, 1980, -80, 1980), "#6a4a3a", { seed: 97700, w: 3 }); for (let i = 0; i < 10; i++) { const y = 1250 + 730 * Math.pow(i / 10, 1.5); s += ink(pp(-80, y, 1160, y), { w: 3, col: "#3a2418", op: 0.7 }); } for (let i = -6; i <= 6; i++) s += ink(pp(540 + i * 70, 1250, 540 + i * 280, 1980), { w: 3, col: "#3a2418", op: 0.6 });
  s += poly(pp(-80, 300, 1160, 300, 1160, 1250, -80, 1250), "#8a6a4a", { seed: 97701, w: 3 }) + poly(pp(-80, 900, 1160, 900, 1160, 1250, -80, 1250), "#5a3a26", { seed: 97702, w: 3 }) + grain(-80, 900, 1240, 350, { seed: 97703 });
  const op = ease(ramp(u, 0, 0.3)); s += poly(pp(300, 420, 780, 420, 780, 1250, 300, 1250), "#fff8e0", { seed: 97704, w: 4 }) + poly(pp(300, 1000, 780, 1000, 780, 1250, 300, 1250), "#f0e0b0", { seed: 97705, line: false }) + poly(pp(380, 1000, 700, 1000, 660, 1080, 420, 1080), "#e8d8b0", { seed: 97706, line: false });
  s += poly(pp(300, 300, 780, 300, 780, 420, 300, 420), "#f0e8c8", { seed: 97707, w: 3 }) + ink(pp(540, 300, 540, 420), { w: 8, col: "#5a3a26" });
  for (const sd of [-1, 1]) { const hx = sd < 0 ? 300 : 780, w_ = 240 * (1 - op * 0.82); s += poly(pp(hx, 420, hx - sd * w_, 420 - 40 * op, hx - sd * w_, 1250 + 40 * op, hx, 1250), "#4a2c1c", { seed: 97708 + sd, w: 3.4 }) + (w_ > 80 ? poly(pp(hx - sd * w_ * 0.2, 520, hx - sd * w_ * 0.8, 520, hx - sd * w_ * 0.8, 860, hx - sd * w_ * 0.2, 860), "#5a3a26", { seed: 97710 + sd, w: 2 }) : ""); }
  s += `<path d="M300,1250 L780,1250 L1160,1980 L-80,1980Z" fill="#fff4d0" opacity="${n(0.45 * op)}" style="mix-blend-mode:screen"/>` + halo(540, 840, 700, "#fff4d0", 0.8 * op);
  if (!o.hide) { const w2 = ease(ramp(u, 0.25, 1)), sc = lerp(0.62, 0.34, w2), fy = lerp(1560, 1240, w2);
    s += `<path d="M${n(540 - 50 * sc)},${n(fy)} L${n(540 + 50 * sc)},${n(fy)} L${n(600)},1980 L${n(480)},1980Z" fill="#2a1810" opacity="0.6"/>` + g(cast("preacher", { back: true, walk: (t * 0.9) % 1 }), { x: 540, y: fy, sx: sc, sy: sc }); }
  return s; }
// S24b: the railroad track in moonlight, from between the rails: ties, gravel, the poles and wires, the moon, prairie grass
function trackMoon(t, o = {}) { const u = o.u ?? 0, k = 1 + 0.1 * u, hy = 1000; let s = vgrad(["#16234a", "#1e3260", "#2e4a7a", "#4a6a96"]), w = "";
  for (let i = 0; i < 70; i++) w += `<circle cx="${n(h2(97800, i) * 1080)}" cy="${n(h2(97800, i, 2) * 900)}" r="${n(1.5 + 2 * h2(97800, i, 3))}" fill="#e8eeff" opacity="${n(0.5 + 0.4 * Math.sin(t * 2 + i))}"/>`;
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
  for (let i = 0; i < 260; i++) { const y = hy + 10 + Math.pow(h2(97810, i), 1.6) * (1920 - hy), x = h2(97810, i, 2) * 1120 - 20, L = 6 + 60 * (y - hy) / (1920 - hy), a = -0.12 + 0.1 * h2(97810, i, 3); s += `<path d="M${n(x)},${n(y)} l${n(L)},${n(L * a)}" stroke="${i % 3 ? "#3a5a68" : "#1e3040"}" stroke-width="${n(1 + 3 * (y - hy) / (1920 - hy))}" stroke-linecap="round" opacity="0.8"/>`; }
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
  const q0 = lerp(0.1, 0.8, u), [tx, ty] = C(q0), sc = lerp(0.24, 0.1, q0), ang = -27;
  s += g(g(train2({ t, cars: 3, lit: 0.9, roll: t * 6 }), { sx: -sc, sy: sc }), { x: tx, y: ty, r: ang });
  { const hx = tx + 6, hy_ = ty - 70 * sc; s += pool(hx + 160, hy_ - 120, 260, 120, "#fff0c0", 0.35) + `<circle cx="${n(hx)}" cy="${n(hy_)}" r="${n(14 * sc / 0.3)}" fill="#fff4d0"/>`;
    let pl = ""; for (let i = 0; i < 8; i++) { const a = ((t * 0.6 + i / 8) % 1); pl += `<ellipse cx="${n(tx - 40 * sc - a * 300 * 0.75)}" cy="${n(ty - 520 * sc + a * 300 * 0.66 - 40 * Math.sin(a * 3))}" rx="${n(20 + 70 * a)}" ry="${n(14 + 40 * a)}" fill="#c8d0e8" opacity="${n(0.6 * (1 - a))}"/>`; } s += `<g style="filter:blur(2px)">${pl}</g>`; }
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
  if (!o.hide) { const cy = 800, h = 380, T = cy - h / 2, B = cy + h / 2, tw = 700 / 2, bw = 560 / 2, tr = 40, sink = 25 * ease(ramp(u, 0.6, 0.85)), dk = ease(ramp(u, 0.6, 0.8));
    // the trim (40 px), the lid (near edge wider), its panel line
    w += poly(pp(540 - tw - tr, T - tr, 540 + tw + tr, T - tr, 540 + bw + tr * 0.8, B + tr * 0.8, 540 - bw - tr * 0.8, B + tr * 0.8), "#c8d0e2", { seed: 97953, w: 3.4 }) + ink(pp(540 - tw - tr + 6, T - tr + 8, 540 + tw + tr - 6, T - tr + 8), { w: 4, col: "#ffffff", op: 0.6 });
    w += poly(pp(540 - tw, T, 540 + tw, T, 540 + bw, B, 540 - bw, B), "#76829e", { seed: 97954, w: 3.4 }) + poly(pp(540 - tw + 40, T + 34, 540 + tw - 40, T + 34, 540 + bw - 32, B - 28, 540 - bw + 32, B - 28), "#808ca8", { seed: 97956, w: 1.8 });
    // the slot: the near side of the lid sinks (lifted from above): 520 x 34, near-black
    if (sink > 0.5) w += poly(pp(540 - 260, T + 2, 540 + 260, T + 2, 540 + 260, T + 2 + 34 * sink / 25, 540 - 260, T + 2 + 34 * sink / 25), "#0a0a1e", { seed: 97955, w: 2 }).replace("<path", `<path opacity="${n(dk)}"`);
    // two hinges on the far edge, a ring pull on the near side, the pull cord + its toggle swaying toward the camera
    w += [-150, 150].map((dx) => poly(pp(540 + dx - 34, B - 6, 540 + dx + 34, B - 6, 540 + dx + 34, B + 16, 540 + dx - 34, B + 16), "#5a5e6a", { seed: 97960 + dx, w: 2.4 }) + `<circle cx="${540 + dx}" cy="${B + 5}" r="5" fill="#2a2e3a"/>`).join("");
    const sw = 6 * Math.sin(t * 1.3), rx = 540, ry = T + 60 + sink;
    w += `<ellipse cx="${rx}" cy="${ry}" rx="30" ry="24" fill="none" stroke="${PAL.ink}" stroke-width="10"/><ellipse cx="${rx}" cy="${ry}" rx="30" ry="24" fill="none" stroke="#b8a070" stroke-width="5"/>`;
    w += ink(pp(rx, ry + 24, rx + sw * 0.5, ry + 80, rx + sw, ry + 120), { w: 5, col: "#f4f4f0" }) + shape(ell(rx + sw, ry + 132, 11, 16, 10), "#f4f4f0", { seed: 97962, w: 2.4 });
    // a cobweb in the trim's corner
    { const cx = 540 + tw + tr - 4, cy_ = T - tr + 4; w += [0, 1, 2, 3].map((i) => ink(pp(cx, cy_, cx - 90 * Math.cos(i * 0.45), cy_ + 90 * Math.sin(i * 0.45 + 0.2)), { w: 1.4, col: "#dfe6f4", op: 0.7 })).join("") + [30, 55, 80].map((r) => `<path d="M${cx - r},${cy_ + 4} Q${cx - r * 0.7},${cy_ + r * 0.5} ${cx - r * 0.2},${cy_ + r * 0.98}" stroke="#dfe6f4" stroke-width="1.4" fill="none" opacity="0.6"/>`).join(""); } }
  return g(w, { x: 540 - 540 * k, y: 960 - 960 * k, sx: k, sy: k }) + vignette(0.4); }
Object.assign(CLOSE, { depotDawn, depotNight, table: tableClose, court: courtDoor, track: trackMoon, prairie, ceiling });
Object.assign(CAMS, { S20b: { set: "depotDawn" }, S26: { set: "depotNight" }, S21: { set: "table" }, S22: { set: "court" }, S24: { split: [0.6, "S24a", "S24b"] }, S24b: { set: "track" }, S25: { set: "prairie" }, S28: { set: "ceiling" } });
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
  S22: "a man walks out of big doors into bright daylight", S23a: "a well-dressed man on the steps of a brick store (memory)", S23b: "townspeople arguing on a main street", S24: "another bedroom with a dress over the mirror, then a railroad track in moonlight",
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
// Josiah carrying Paul asleep on his arm (Paul's head on his shoulder), the lantern in the other hand; 3/4, walking
const carryJosiah = (x, z, t, ph) => { const G = geo("josiah"); return { who: "josiah", wear: "sunday", q: 0.75, walk: ph, pos: [x, 0.03, z], lo: 1, e: { look: [0.5, 0.2], mouth: "line" },
  arms: [{ to: [-150, G.shY + 300], elbow: [-170, G.shY + 160], pose: "hold", bar: { d: 12, fill: "#3a3a40" } }, { to: [70, G.shY + 250], elbow: [130, G.shY + 190], pose: "open" }],
  held: `<g transform="translate(-150,${n(G.shY + 300)})">${lanternAt(t)}</g>`,
  front: `<g transform="translate(40,${n(G.shY + 290)}) rotate(-18)">${cast("paul", { wear: "sunday", pose: "sit", q: -0.5, e: { blink: 1, mouth: "line" }, arms: ["lap", { to: [-30, -330], elbow: [20, -280], pose: "open" }], still: true })}</g>` }; };
const walkers2 = (u, t) => { const X = lerp(-1.0, 1.0, u), Z = 0.62, ph = (k) => ((t * 0.9 + k * 0.27) % 1);
  return [{ who: "herman", side: 1, walk: ph(1), pos: [X + 1.55, 0.03, Z + 0.15] }, { who: "lena", side: 1, walk: ph(2), pos: [X + 1.1, 0.03, Z + 0.3] }, { who: "katherine", side: 1, walk: ph(3), pos: [X + 0.62, 0.03, Z - 0.05] },
    carryJosiah(X, Z + 0.15, t, ph(0)), { who: "boyd", side: 1, walk: ph(4), pos: [X - 0.45, 0.03, Z + 0.32] }, { who: "sarah", wear: "sunday", side: 1, walk: ph(5), pos: [X - 0.85, 0.03, Z] }, { who: "ina", side: 1, walk: ph(6), pos: [X - 1.3, 0.03, Z + 0.28] }]; };
const basket = () => shape(pp(-200, 0, 200, 0, 230, -170, -230, -170), "#b8945a", { seed: 95500, w: 3 }) + [0, 1, 2, 3].map((i) => ink(pp(-214 + i * 4, -40 - i * 40, 214 - i * 4, -40 - i * 40), { w: 3, col: "#7a5a32", op: 0.7 })).join("") + shape(pp(-200, -170, -120, -230, 0, -210, 120, -240, 200, -170), "#f2f0ea", { seed: 95501, w: 2.6 });
Object.assign(CAMS, {
  S08a: { set: "church", camAt: (u) => ({ C: [lerp(-0.45, 0.45, u), 1.3, 6.3], T: [lerp(-0.45, 0.45, u), 1.34, 8.0], f3: 1350 }), o: { people: (u, t) => { const kids = [["lena", -0.82, 0.25], ["herman", -0.5, 0.15], ["katherine", -0.17, 0.1], ["boyd", 0.16, -0.1], ["ina", 0.48, -0.15], ["paul", 0.8, -0.25]];
    return kids.map(([w, x, q], i) => { const op = Math.sin(t * 3.2 + i) > 0; return { who: w, wear: "sunday", q, pos: [x, CH.plat[2], 7.55 + 0.22 * (i % 2)], lo: 1, e: { mouth: op ? "o" : "open", brow: 0.3, look: [-0.3, -0.2 + 0.1 * Math.sin(t + i)] }, tilt: 5 * Math.sin(t * 1.6 + i) }; }); } } },
  S08b: { set: "church", from: C_([0.55, 1.2, 7.35], [0.1, 1.0, 2.0], 1000), to: C_([0.5, 1.2, 7.15], [0.1, 1.0, 2.0], 1050), o: { people: (u, t) => [
    { who: "sarah", wear: "sunday", pose: "chair", seat: 210, q: -0.45, pos: [0.85, 0, 6.05], lo: 1, e: { mouth: "smile", look: [-0.2, -0.4], brow: 0.3 }, arms: ["lap", { to: [130, -560], elbow: [170, -440], pose: "hold", bar: { d: 10, fill: "#8a6a3a" } }], front: `<g transform="translate(130,-560)">${fanProp(t, 0.8)}</g>` },
    { who: "josiah", wear: "sunday", pose: "chair", seat: 210, q: -0.6, pos: [1.6, 0, 6.05], lo: 1, e: { mouth: "smile", look: [-0.3, -0.3] }, arms: ["lap", "lap"] },
    { who: "womanB", pose: "chair", seat: 210, q: 0.3, pos: [-1.6, 0, 4.4], lo: 0.9, e: { look: [0.2, -0.3], mouth: "line" }, arms: ["lap", "lap"] }, { who: "manA", pose: "chair", seat: 210, q: 0.5, pos: [1.7, 0, 3.55], lo: 0.9, e: { look: [-0.2, -0.3] }, arms: ["lap", "lap"] },
    { who: "preacher", pose: "chair", seat: 210, q: 0.15, pos: [-0.15, 0, 0.95], lo: 0.95, still: true, e: { look: [0.25, 0.05], lid: 0.3, mouth: "line" }, arms: ["lap", "lap"] }] } },
  S09: { set: "church", from: C_([0.0, 1.25, 3.9], [0.05, 1.32, 5.1], 1150), to: C_([0.02, 1.25, 4.05], [0.05, 1.32, 5.1], 1200), o: { people: (u, t) => { const tug = Math.sin(t * 9) * (u < 0.55 ? 1 : 0), laugh = ease(ramp(u, 0.45, 0.65)), nod = u > 0.65 ? 7 * Math.sin(t * 6) : 0; return [
    { who: "sarah", wear: "sunday", q: -0.55, pos: [0.32, 0, 5.2], lo: 1, tilt: 12 * laugh + nod, e: { mouth: laugh > 0.3 ? "smile" : "line", look: [-0.5, 0.7], brow: 0.4 * laugh, lid: laugh > 0.5 ? 0.6 : 0 }, arms: [{ to: [-120, -420 + 8 * tug], elbow: [-110, -560], pose: "open" }, "down"] },
    { who: "lena", wear: "sunday", turnK: 0.68, turnDir: 1, pos: [0.04, 0, 5.1], lo: 1, e: { mouth: "open", brow: 0.6 }, armsW: [[0.17, 1.02 + 0.01 * tug, 5.15], null], armsPose: ["grip"] },
    { who: "ina", wear: "sunday", side: 1, pos: [-0.26, 0, 5.08], lo: 1, e: { mouth: laugh > 0.5 ? "open" : "o", brow: 0.7 }, near: { to: [150, -470 + 10 * tug], pose: "fist" } }]; } } },
  S10a: { set: "house", camAt: (u) => ({ C: [lerp(-0.5, 1.1, u), 1.2, -3.4], T: [lerp(-0.4, 1.2, u), 1.0, 1.0], f3: 1800 }), o: { mode: "night", lantern: (u) => [lerp(-1.0, 1.0, u) - 0.12, 0.62, 0.6], people: walkers2 } },
  S12: { set: "house", from: C_([7.0, 1.3, 1.0], [0.0, 1.3, 6.0], 1175), to: C_([6.95, 1.3, 1.05], [0.0, 1.32, 6.0], 1190), o: { mode: "morning", blinds: true, laundry: { x: 6.17, z: 4.67, x2: 3.27, z2: 0.6, h: 2.4, sh: 1.5, sheets: [[0.16, 0.37], [0.4, 0.65], [0.67, 0.88]], lowI: 1, drop: 0.6, basket: [5.85, 0, 2.75] }, lower: (u) => ease(ramp(u, 0.3, 0.65)),
    people: (u, t) => { const lw = ease(ramp(u, 0.3, 0.65)); return [{ who: "mary", turnK: 0.62, turnDir: -1, pos: [5.41, 0, 2.81], lo: 1, e: { brow: -0.4 * ease(ramp(u, 0.6, 0.9)), mouth: "line" }, armsW: [[4.83, 1.95 - 0.55 * lw, 2.78], [4.98, 1.95 - 0.55 * lw, 3.0]], armsPose: ["grip", "grip"], held: "" }]; } } },
  S14: { set: "hall", from: C_([1.0, 1.2, 3.15], [1.3, 1.3, -0.6], 760), to: C_([1.0, 1.2, 3.0], [1.3, 1.3, -0.6], 780), o: { mode: "morning", coat: true, open: (u) => 0.55 + 0.45 * ease(ramp(u, 0.05, 0.3)), hand: 1,
    people: (u) => { const a = ease(ramp(u, 0.12, 0.6)) * 1.45, w = HL.door[1] - HL.door[0], ex = HL.door[1] - w * Math.cos(a), ez = HL.z1 - w * Math.sin(a); return u > 2 ? [{ who: "ross", q: -0.3, pos: [lerp(0.35, 0.15, ease(ramp(u, 0.5, 1))), 0, HL.z1 + lerp(0.45, 0.2, ease(ramp(u, 0.5, 1)))], lit: 0.6, lo: 0.55, e: { look: [0, 0.2], brow: -0.3, mouth: "line" }, armsW: [[ex + 0.02, 0.98, ez - 0.02], null], armsPose: ["grip"] }] : []; } } },
  S15a: { set: "down", from: C_([-1.0, 1.52, 2.05], [-2.05, 1.43, 2.62], 1420), to: C_([-1.05, 1.52, 2.15], [-2.05, 1.43, 2.62], 1460), o: { mode: "morning", sheet: 1, sleepers: [{ who: "lena", x: -0.92, hidden: true, h: 0.08 }, { who: "ina", x: -0.4, hidden: true, h: 0.07 }],
    people: (u, t) => { const G = geo("ross"), fr = ease(ramp(u, 0.15, 0.4)), drop = ramp(u, 0.42, 0.8);
      return [{ who: "ross", q: 0.6, pos: [-2.12, 0, 2.62], lo: 0.9, tilt: 3 * fr, contra: -1, e: { shock: 0.85 * fr, brow: -0.8 * fr, look: [0.6, 0.35 * fr], mouth: fr > 0.5 ? "o" : "line", blink: u > 0.3 && u < 0.32 ? 1 : 0 },
        arms: [{ to: [-120 - 30 * fr, G.shY + 330], elbow: [-150, G.shY + 170], pose: "open" }, { to: [150, G.shY + 300 + 30 * fr], elbow: [140, G.shY + 160], pose: drop > 0 ? "open" : "hold", bar: { d: 12, fill: "#4a4038" } }],
        front: `<g transform="translate(${n(150 + 60 * drop)},${n(G.shY + 300 + 30 * fr + drop * drop * 520)}) rotate(${n(drop * 70)}) scale(0.62)">${feltHat()}</g>` }]; } } },
  S16: { set: "hall", from: C_([-0.5, 0.5, 2.78], [-0.5, 5.6, 0.9], 640), to: C_([-0.5, 0.52, 2.74], [-0.5, 5.65, 0.85], 650), o: { mode: "morning", coat: true, amt: 0.14, people: (u, t) => { const z = lerp(1.45, 1.22, u), y = stairY(z); return [{ who: "marshal", back: true, walk: (t * 0.9) % 1, pos: [-0.38, y, z], noShadow: true, lo: 0.8, armsW: [null, [-0.1, y + 0.9, z - 0.1]], armsPose: [null, "palm"] }]; } } },
  S19: { set: "house", from: C_([1.2, 2.05, 5.75], [0.4, 1.25, 1.8], 1150), to: C_([1.18, 2.05, 5.6], [0.4, 1.25, 1.8], 1190), o: { mode: "day", blinds: true, people: (u, t) => { const P = [];
    for (let i = 0; i < 14; i++) P.push({ who: ["manA", "manB", "womanA", "womanB"][i % 4], q: (h2(95600, i) - 0.5) * 1.4, pos: [-2.2 + (i % 7) * 0.62 + 0.2 * h2(95601, i), 0, 1.0 + 1.1 * Math.floor(i / 7) + 0.3 * h2(95602, i)], lo: 0.9, e: { look: [0.1, -0.4], mouth: i % 3 ? "line" : "open" } });
    const push = 0.08 * Math.sin(t * 3);
    for (let i = 0; i < 6; i++) P.push({ who: ["manB", "manA", "womanA", "manA", "womanB", "manB"][i], q: [0.4, -0.3, 0.2, -0.5, 0.3, -0.2][i], pos: [-0.25 + (i % 3) * 0.48 + (i > 2 ? 0.22 : 0), i > 2 ? 0.16 : 0.39, (i > 2 ? 3.35 : 3.72) + push * (i % 2)], lo: 1, e: { look: [0.3, -0.5], brow: -0.5, mouth: i % 2 ? "open" : "line" }, arms: i % 2 ? [{ to: [-140, -600], elbow: [-130, -480], pose: "palm" }, "down"] : ["down", "down"] });
    P.push({ who: "marshal", q: -0.65, pos: [0.55, EX.pf, 4.6], lo: 1, e: { mouth: "open", brow: -0.7, look: [-0.6, 0.1] }, arms: [{ to: [-260, -640], elbow: [-170, -520], pose: "palm" }, "hip"] }); return P; } } },
  S20a: { set: "church", from: C_([-1.55, 1.05, 2.85], [-1.6, 1.08, 0.95], 2050), to: C_([-1.58, 1.05, 2.7], [-1.6, 1.08, 0.95], 2140), o: { memory: 1, people: (u, t) => [
    { who: "preacher", pose: "chair", seat: 210, q: 0.55, pos: [-1.6, 0, 0.95], lo: 0.95, still: true, tilt: -4, e: { look: [-0.7, 0.1], lid: 0.35, mouth: "line", brow: -0.2, blink: (t % 4.1) < 0.12 ? 1 : 0 }, arms: ["lap", "lap"] },
    { who: "manA", pose: "chair", seat: 210, back: true, pos: [-1.82, 0, 1.85], lo: 0.5, lit: 0.62, arms: ["lap", "lap"] }, { who: "womanA", pose: "chair", seat: 210, back: true, pos: [-1.36, 0, 1.85], lo: 0.5, lit: 0.62, arms: ["lap", "lap"] }] } },
  S23a: { set: "street", camAt: (u) => ({ C: [lerp(-2.9, -3.1, u), 1.0, lerp(7.2, 7.5, u)], T: [-4.8, 2.1, 9.7], f3: 1300 }), o: { memory: 1, people: (u, t) => [{ ...senatorP(u, t), q: 0.6, turnK: undefined }] } },
  S23b: { set: "street", from: C_([-3.0, 1.5, 12.3], [-4.8, 1.45, 15.8], 1400), to: C_([-3.05, 1.5, 12.6], [-4.8, 1.45, 15.8], 1450), o: { people: (u, t) => { const poke = Math.max(0, Math.sin(t * 7)) * (u > 0.15 ? 1 : 0.3); return [
    { who: "manA", q: 0.6, pos: [-5.0, 0.27, 14.4], lo: 1, e: { mouth: Math.sin(t * 8) > 0 ? "open" : "line", brow: -0.8, look: [0.7, 0] }, armsW: [[-4.6, 1.5, 14.45], null], armsPose: ["point"] },
    { who: "manB", q: -0.6, pos: [-4.45, 0.27, 14.55], lo: 1, tilt: -5 * poke, e: { mouth: "open", brow: -0.5, look: [-0.7, 0] }, arms: ["hip", "down"] },
    { who: "womanA", q: 0.3, pos: [-5.25, 0.27, 14.9], lo: 0.95, e: { mouth: "line", brow: 0.5, look: [0.6, 0] }, arms: [{ to: [40, -560], elbow: [90, -460], pose: "palm" }, "down"] },
    { who: "manB", q: 0.4, pos: [-5.2, 0.27, 16.9], lo: 0.95, e: { mouth: Math.sin(t * 6 + 1) > 0 ? "open" : "line", brow: -0.6, look: [0.4, 0] }, arms: [{ to: [160, -600], elbow: [120, -480], pose: "fist" }, "down"] },
    { who: "womanB", q: -0.3, pos: [-4.4, 0.27, 17.2], lo: 0.95, e: { mouth: "line", look: [-0.6, 0] } }, { who: "manA", q: -0.5, pos: [-4.8, 0.27, 17.5], lo: 0.95, e: { mouth: "open", brow: -0.7, look: [-0.7, 0] }, arms: ["hip", "down"] },
    { ...senatorP(u, t, ease(ramp(u, 0.45, 0.8))), pos: [-5.3, 0.27, 22] }]; } } },
  S27: { set: "house", from: C_([1.3, 1.5, -2.6], [0.6, 3.5, 6], 1050), to: C_([1.25, 1.5, -2.2], [0.7, 3.6, 6], 1100), o: { mode: "dusk", today: true, porchLamp: 1, up2: 0.9, upLamp: 0, sil: (u) => ramp(u, 0.25, 0.75), people: [] } },
});

// S04a (v2): a shaft view up the closet, built from below: three board walls converge to the ceiling (560 x 420, centred
// y 620); the door side is at the bottom, a moon stripe from the door crack runs up the left wall. The hatch lid (400 x 300,
// two battens, a finger notch) in the ceiling. The rail crosses low with the Sunday dress and the father's coat seen from
// below (hems big, shoulders small); a shelf with two hat boxes. At u 0.6 the lid lifts 30 px: a black slot, then four
// gloved finger lobes over its edge.
function closetUp(t, o = {}) {
  const u = o.u ?? 0, lift = 30 * ease(ramp(u, 0.55, 0.65)), fing = ease(ramp(u, 0.66, 0.84)), sw = 10 * Math.sin(t * 1.3);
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
  // four gloved finger lobes come over the slot's edge (150 px across)
  if (fing > 0) { let f = ""; for (let i = 0; i < 4; i++) { const x = 468 + i * 38, y = L[3] - lift + 10 * fing; f += shape(pp(x - 18, y - 30, x + 18, y - 30, x + 19, y + 4 + 22 * fing, x, y + 18 + 26 * fing, x - 19, y + 4 + 22 * fing), "#3a2a22", { seed: 93960 + i, w: 2.6 }) + ink(pp(x - 10, y + 6 + 16 * fing, x + 8, y + 6 + 16 * fing), { w: 2, col: "#6a5040", op: 0.8 }); } s += `<g opacity="${n(clamp(fing * 3))}">${f}</g>`; }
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
  ["S09 the girls tug her sleeve", () => { const S = geo("sarah"), L = geo("lena"); return [["sarah", { wear: "sunday", q: -0.55, tilt: 12, e: { mouth: "smile", look: [-0.5, 0.7], brow: 0.4, lid: 0.5 }, arms: [{ to: [-120, S.shY + 330], elbow: [-110, S.shY + 160], pose: "open" }, "down"] }, 170], ["lena", { wear: "sunday", q: 0.7, e: { mouth: "open", brow: 0.6, look: [0.6, -0.6] }, arms: [{ to: [170, L.shY + 40], elbow: [80, L.shY + 120], pose: "grip" }, "down"] }, -150], ["ina", { wear: "sunday", side: 1, e: { mouth: "o", brow: 0.7 } }, -300]]; }],
  ["S10a Josiah carries Paul", () => { const c = carryJosiah(0, 0, 1, 0.25); return [["josiah", { ...c, side: 0, walk: 0.25 }, 0]]; }],
  ["S12 Mary at the line (3/4 back)", () => { const M = geo("mary"); const ly = M.shY - 150, line = `<path d="M-700,${ly - 20} Q0,${ly + 14} 700,${ly - 30}" stroke="#4a3a2a" stroke-width="5" fill="none"/><path d="M90,${ly + 4} L560,${ly - 20} L540,${ly + 560} Q330,${ly + 600} 110,${ly + 540}Z" fill="#f2ece0" stroke="#2a1a2a" stroke-width="5"/><path d="M220,${ly} L240,${ly + 540} M400,${ly - 10} L380,${ly + 560}" stroke="#c8c0b0" stroke-width="4" fill="none"/>`;
    return [["mary", { back: true, e: { turn: -0.9 }, arms: [{ to: [-70, ly], elbow: [-190, M.shY + 10], pose: "grip" }, { to: [110, ly], elbow: [200, M.shY + 20], pose: "grip" }], _sx: 0.8 }, 0, { pre: line }]]; }],
  ["S13 Mary's fist on the door", () => { const M = geo("mary"); return [["mary", { back: true, e: { turn: -0.8 }, arms: ["down", { to: [175, M.shY + 40], elbow: [120, M.shY + 170], pose: "fist" }], _sx: 0.8 }, 0]]; }],
  ["S13 a hand over her mouth", () => { const M = geo("mary"); return [["mary", { q: 0.45, armsOver: true, e: { shock: 0.7, brow: 0.9, look: [0.1, 0.1], lid: -0.3, mouth: "o" }, arms: [{ to: [14, M.chin + 6], elbow: [-120, M.shY + 170], pose: "palm" }, "down"] }, 0]]; }],
  ["S15a Ross 3/4, the hat slips", () => { const R_ = geo("ross"); return [["ross", { q: 0.95, contra: -1, e: { shock: 0.85, brow: -0.8, look: [0.6, 0.35], mouth: "o" }, arms: [{ to: [-150, R_.shY + 330], elbow: [-150, R_.shY + 170], pose: "open" }, { to: [150, R_.shY + 330], elbow: [140, R_.shY + 160], pose: "open" }], front: `<g transform="translate(190,${n(R_.shY + 470)}) rotate(40) scale(0.62)">${feltHat()}</g>` }, 0]]; }],
  ["S20a the preacher seated, eyes left", () => [["preacher", { pose: "chair", seat: 210, q: 0.55, still: true, tilt: -4, e: { look: [-0.7, 0.1], lid: 0.35, mouth: "line", brow: -0.2 }, arms: ["lap", "lap"] }, 0, { post: `<rect x="-420" y="-330" width="840" height="330" fill="#6a4a2e" stroke="#2a1a14" stroke-width="6"/><rect x="-440" y="-360" width="880" height="40" rx="8" fill="#7a5638" stroke="#2a1a14" stroke-width="6"/><path d="M-380,-280 H380 M-380,-180 H380 M-380,-80 H380" stroke="#4a321e" stroke-width="5"/>` }]]],
];
export const ACT_LABELS = ACT.map((a) => a[0]);
export function actingCell(i) { const [, f] = ACT[i], P = f(); let s = `<rect width="1080" height="1920" fill="#e8dcc4"/><rect y="1700" width="1080" height="220" fill="#ded0b6"/>`;
  const hmax = Math.max(...P.map(([w, o]) => castH(w, o))), k = 0.6 * 1920 / hmax;
  for (const [w, o, dx, X] of P) { const { _sx, ...oo } = o; let f_ = cast(w, oo); if (_sx) f_ = `<g transform="scale(${_sx},1)">${f_}</g>`; s += `<ellipse cx="${540 + dx}" cy="1704" rx="${n(150 * k)}" ry="16" fill="#5a4a5a" opacity="0.28"/><g transform="translate(${540 + dx},1700) scale(${n(k)})">${X?.pre || ""}${f_}${X?.post || ""}</g>`; }
  return s; }
export function facesCell() { let s = `<rect width="1080" height="1920" fill="#e8dcc4"/>`;
  const F = [["sarah", { turn: 0.35, mouth: "smile", look: [0.4, 0.1], brow: 0.3 }], ["mary", { turn: -0.3, shock: 0.6, brow: 0.9, look: [-0.2, 0], mouth: "o" }], ["ross", { turn: 0.4, shock: 0.8, brow: -0.8, look: [0.5, 0.3], mouth: "o" }], ["preacher", { turn: 0.4, look: [-0.7, 0.1], lid: 0.35, mouth: "line", brow: -0.2 }]];
  F.forEach(([w, e], i) => { const d = HD[w], k = 450 / (2 * d.hw), cx = 280 + (i % 2) * 520, cy = 520 + Math.floor(i / 2) * 900; s += `<g transform="translate(${cx},${cy}) scale(${n(k)})">${head(w, e)}</g>`; });
  return s; }
// v3 (Fable r2 fix B) S06 "And every face": S03b's camera (it already reads as a child in bed) on the boys' iron bed with the
// S03a quilt (no red: nothing red within 300 px of the pillow). One small form under the quilt; on the pillow a soft dome
// that is the SHEET (#aebbe0 lit, #6f7fb4 shade), never skin or hair; the hem band (#d9d2c4) slides the last stretch to the
// head rail and the cloth sinks onto the dome; the rabbit by the pillow tips 10 degrees as the hem passes
{ const sk_ = (u) => ease(ramp(u, 0.12, 0.62));
  Object.assign(CAMS, { S06: { set: "kids", from: C_([-2.15, 1.25, 3.0], [-0.6, 0.6, 3.6], 1300), to: C_([-2.1, 1.22, 3.05], [-0.6, 0.6, 3.6], 1360), o: {
    sleepA: (u) => [{ who: "herman", x: -0.9, hidden: true, h: 0.24 - 0.016 * sk_(u), w: 0.2, len: 1.15, headH: 0.15 - 0.012 * sk_(u), headW: 0.115 }], sleepB: [], sheetZ0A: KR.A[3] - 0.58, sheetA: (u) => lerp(0.93, 1.0, sk_(u)), softA: true, sheetColA: ["#aebbe0"], sheetDarkA: "#6f7fb4", hemA: "#d9d2c4",
    qcA: ["#e8c070", "#f2e6cc", "#4a6a9a", "#7a9a5a", "#8aa0c8"], qcB: ["#5a8ab0", "#f0e0c8", "#8aa0c8", "#e8c070", "#6a8a6a"], rabbitA: (u) => -10 * ease(ramp(u, 0.4, 0.6)) } } }); }
