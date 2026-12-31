// SomeOnesCrime: "The Gardner heist" (Boston, 17-18 March 1990, St Patrick's night): SETS, PROPS, ART and LIGHT (prefix GH).
// Spec: storyboards/series/crime/heist/DESIGN-SETS.md (Opus, 3 Dec 2026), typed in as written. Architecture = Villisca's: kit
// ./oldcel.mjs (ink) + ./oldcel3d.mjs (pinhole 3D) + ./crime-hk-rooms.mjs (lit-room kit). People are Fable's (crime-heist-people.mjs):
// here a person is only a thin grey floor mark (GH.mark). NO LETTERING anywhere (B12). Deterministic: h2() seeds + t only.
// USAGE (the director reads this, not the code)
//   GH.shot(id, u, t, over)  one shot of the v2 timeline: id "1","2","3a","3b","4","5".."38"; u = camera progress 0..1; t = seconds in the shot.
//   GH.SHOT_IDS, GH.CAMS (per shot: set, from/to {C,T,f3}, o = its state options), GH.shotCam(id, u), GH.MODES (12 light modes).
//   3D sets  fn(K, t, o) -> SVG for camera K (1080x1920 px):
//     GH.sets.lobby   o: state "night"|"open"|"empty" (default night), door 0..1 (leaf angle share of 95 deg), bell 0|1 (red pulse), feedT (s into shot 1),
//                        printsN 0..8 (wet boot prints), chairZ (5.15 in 22b), marks [[x,z],..] thin grey floor marks.
//     GH.sets.corridor (CR, shot 9: the lobby's right-wall mouth leads here; drawn by lobby with o.cr = 1)
//     GH.sets.street   o: state "open"(default) ; hatch 0..1 (hatch door), go 0..1 (car pulls away), exhaust 0|1, rolls 0|1
//     GH.sets.basement o: sway 0..1 (bulb swing, shot 16), torch 0|1 (shot 30 cold beam from the stairs), morning 0|1 (33a), topDoor 0..1, dust 0|1
//     GH.sets.courtyard o: loggia 0|1 (22a camera in the west loggia)
//     GH.sets.dutch    o: state "heist"|"today"|"morning", stir 0..1, frameOff 0|1, concertOn 0|1, poster 0|1, torch 0|1 (guard warm torch)
//     GH.sets.gallery  o: screws 0..8, hang 0..1, snap 0..1
//     GH.sets.blue     o: state "armed"|"gone"|"memory", blink 0|1
//     GH.sets.office   o: eject 0..1
//     GH.sets.graves   o: fade 0..1 (silhouettes 1 -> 0, stones 0 -> 1)
//     GH.sets.isabella o: flick (seeded by t)
//     GH.sets.plain    (35b backdrop)
//   v3 options (3 Dec, MISSING APIs 2-8, 10): dutch o.canvasLift 0..1 (the lifted canvas rises 0.70 -> 1.00 m, folds slide; with o.canvas), o.etchOff [dx,dy,dz] m (the etching leaves its nail, pale ghost stays);
//     gallery o.eagleOff (hides the finial, the pole stays); office o.tear 0..1 (printout hangs from the printer's tear bar, tears off up and to the right; 31b draws it hanging by default); plain o.keyX px (default 900, < 540 mirrors);
//     lobby: cinder lines are culled on walls that face away from the lens. GH.walletClose / GH.tapePOV take o.hand(x, y, rot, s) -> svg (the board's P.gloveArm) instead of the floating glove (GH.shot passes over.hand).
//     GH.props.keyRing({ drop 0..1, t }): ring + 5 keys, ORIGIN = the top of the ring (the fist's bar point), keys hang down, ~125 px tall; drop = tilt, slip, fall.
//   Close-ups fn(t, o) -> SVG in frame px: GH.cctvFeed, GH.sensorLog, GH.walletClose, GH.tapePOV.
//   Props (design px, 1 px = 1 mm unless said, origin named per prop): GH.props.{maglite, cuffs, tape, wallet, knife, vhs, ...}; GH.torch(K, from, dir, ...).
//   Art (design px, 1 px = 1 mm, origin = centre): GH.art.{giltFrame(w,h,border,o), cutEdges(w,h,o), shards(n,seed,area), storm, concert, selfPortrait,
//     etching, flinck, manet, flag, poster, eagle, emptyFrame}. Sheets: storyboards/series/crime/heist/gh-sets-sheet.mjs.
import { PAL, n, ns, lerp, clamp, mix, shade, rng, pp, ell, g, ink, shape, poly, tube, dots, glint, setInk, smooth, grain, ticks, shaft, DEPTH_DEFS } from "./oldcel.mjs";
import { mkCam, toCam, scrK, proj, P3, L3, onScr, pth, h2, cen, vsub, vdot, vnorm, vadd, vcross, face3, card, fillP, line3 } from "./oldcel3d.mjs";
import * as R from "./crime-hk-rooms.mjs";
import { beam3 } from "./crime-bus.mjs";
import { glow as sgGlow, castOn, DEFS as SG_DEFS } from "./crime-setagaya.mjs";
import { pegboard } from "./crime-walls.mjs";
import { paintCan } from "./crime-watcher.mjs";
import { wallClock as sgClock } from "./crime-setagaya.mjs";
import { glove } from "./crime-villisca.mjs";
PAL.ink = "#1c1a28";   // blue-plum ink (process-local, set after the imports so it wins)
export { mkCam };
const PI = Math.PI, D2R = PI / 180;
export const MODES = {
  lobby: { hot: "#ffd890", dark: "#1c2a4e", amb: 0.11, grade: "#46648e", amt: 0.46, glow: "#ffb35a" },
  street: { hot: "#e8f2ff", dark: "#1a2846", amb: 0.07, grade: "#3a5a8a", amt: 0.52, glow: "#cfe4ff" },
  basement: { hot: "#ffc070", dark: "#2a3a6a", amb: 0.05, grade: "#4a5a7a", amt: 0.40, glow: "#ffb050" },
  court: { hot: "#d8eaff", dark: "#1c3554", amb: 0.10, grade: "#3a6a92", amt: 0.50, glow: "#cfe4ff" },
  gallery: { hot: "#e6eeff", dark: "#241a34", amb: 0.07, grade: "#40507e", amt: 0.45, glow: "#ffc070" },
  blue: { hot: "#cfe0ff", dark: "#1a2650", amb: 0.09, grade: "#3a5a96", amt: 0.48, glow: "#cfe0ff" },
  memory: { hot: "#cfe0ff", dark: "#2a3456", amb: 0.12, grade: "#7a8ab0", amt: 0.55, glow: "#cfe0ff" },
  office: { hot: "#cfe0ff", dark: "#1e2640", amb: 0.09, grade: "#46648e", amt: 0.42, glow: "#ffcf7a" },
  morning: { hot: "#fff0d8", dark: "#6a7488", amb: 0.30, grade: "#c8c0b0", amt: 0.10, glow: "#fff0c8" },
  rain: { hot: "#cfe4ff", dark: "#18263e", amb: 0.08, grade: "#3a5a7a", amt: 0.55, glow: "#ff7a3a" },
  candle: { hot: "#ffcf7a", dark: "#1a1830", amb: 0.06, grade: "#3a4a72", amt: 0.50, glow: "#ffb35a" },
  plain: { hot: "#ffcf7a", dark: "#1e2638", amb: 0.10, grade: "#2e3a54", amt: 0.40, glow: null },
};
const COLD = "#e6eeff", WARM = "#fff0c4", INKC = "#1c1a28";
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const vs = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const tp = (p) => "M" + p.map((q) => `${n(q[0])},${n(q[1])}`).join("L") + "Z";
const sortB = (a, b) => [[Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])], [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])]];
const circ3 = (Cn, U, V, r, k = 18, ry = r) => Array.from({ length: k }, (_, i) => { const a = i / k * 2 * PI; return vadd(vadd(Cn, U, Math.cos(a) * r), V, Math.sin(a) * ry); });
let WID = 0, DEPTH = 0;
const uid = (p) => `gh${p}${WID++}`;
const enter = () => { if (DEPTH++ === 0) WID = 0; };
const leave = (s) => { DEPTH--; return s; };
const pxAt = (K, p) => { const c = toCam(K, p); return c[2] > 0.25 ? K.f3 / c[2] : 0; };
function bin(K) { const it = []; return { add(p, svg, bias = 0) { if (svg) it.push([toCam(K, p)[2] - bias, svg]); }, put(z, svg) { if (svg) it.push([z, svg]); }, out() { return it.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(""); } }; }
// lights (Villisca format): a world point, reach R, strength k, hot colour; the mode gives ambient + dark + the main hot
export const Lt = (mode, pos, o = {}) => R.light(pos, { R: 2.2, k: 1, amb: MODES[mode].amb, hot: MODES[mode].hot, dark: MODES[mode].dark, gr: 420, ...o });
const bx = (K, Ls, a, b, col, seed, o = {}) => R.boxL(K, Ls, ...sortB(a, b), col, seed, { w: o.w ?? 2.4, ...o });
const fq = (K, Ls, P, nr, col, seed, o = {}) => face3(K, P, o.flat ? col : R.tone(Ls, col, P, nr), { seed, nr: o.cull === false ? null : nr, w: o.w ?? 2.4, line: o.line ?? true });
// ---- light kit: soft radial pools (copied from crime-villisca, which does not export them; same 5-stop radial, no outline)
const radial = (id, col, op) => `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${ns(op)}"/><stop offset="0.25" stop-color="${col}" stop-opacity="${ns(op * 0.7)}"/><stop offset="0.5" stop-color="${col}" stop-opacity="${ns(op * 0.34)}"/><stop offset="0.78" stop-color="${col}" stop-opacity="${ns(op * 0.1)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
export const pool = (x, y, rx, ry, col, op = 0.5, blend = "screen") => { const id = uid("pl"); return radial(id, col, clamp(op, 0, 1)) + `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>`; };
function pool3(K, c, U, V, r, col, op = 0.5, blend = "screen", clipQ = null) {
  const q = proj(K, c), a = proj(K, vadd(c, U, r)), b = proj(K, vadd(c, V, r)); if (!q || !a || !b || toCam(K, c)[2] < 0.25) return "";
  const id = uid("pl"), M = `matrix(${ns((a[0] - q[0]) / 100)} ${ns((a[1] - q[1]) / 100)} ${ns((b[0] - q[0]) / 100)} ${ns((b[1] - q[1]) / 100)} ${n(q[0])} ${n(q[1])})`;
  let s = radial(id, col, clamp(op, 0, 1)) + `<g transform="${M}"><circle r="100" fill="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}/></g>`;
  if (clipQ) { const cid = uid("pc"); s = `<clipPath id="${cid}"><path d="${tp(clipQ)}"/></clipPath><g clip-path="url(#${cid})">${s}</g>`; }
  return s; }
const ctoneE = (c, e, L, hot) => (e < 0.45 ? mix(c, L.dark, clamp(0.74 - e * 1.64)) : mix(c, hot || L.hot, clamp((e - 0.45) * 0.95, 0, 0.62)));
// a lit plane: one flat tone at its darkest + a soft radial pool under each light that reaches it (Villisca softPlane)
function lit(K, Ls, P, nr, col, seed, o = {}) {
  if (vdot(nr, vsub(K.C, cen(P))) <= 0) return ""; const q = P3(K, P); if (!q) return "";
  let eMin = 1e9; for (const p of P.concat([cen(P)])) eMin = Math.min(eMin, R.lum(Ls, p, nr));
  const L0 = Ls[0], base = ctoneE(col, eMin, L0);
  let s = `<path d="${tp(q)}" fill="${base}"${o.w ? ` stroke="${PAL.ink}" stroke-width="${n(o.w)}" stroke-linejoin="round"` : ""}/>`;
  const U = vnorm(vsub(P[1], P[0])), V = vnorm(vcross(nr, U));
  for (const L of Ls) { if (L.k < 0.05) continue; const hg = vdot(vsub(L.pos, P[0]), nr); if (hg <= 0.01) continue; const F = vadd(L.pos, nr, -hg), e0 = R.lum(Ls, F, nr); if (e0 < eMin + 0.04) continue;
    let lo = 0, hi = 14; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (R.lum(Ls, vadd(F, U, m), nr) > eMin + 0.02) lo = m; else hi = m; }
    s += pool3(K, F, U, V, Math.max(0.2, lo * 1.25), ctoneE(col, e0, L0, L.hot), 1, "", q); }
  return s; }
// the grade: multiply everywhere except soft holes round the lights (+ a soft glow there)
function grade(K, Ls, mode, amt, holes = []) {
  const M = MODES[mode]; amt = amt ?? M.amt; if (amt <= 0) return "";
  const lights = R.gradeLights(K, Ls.filter((L) => L.k > 0.3)), id = uid("gr"); let mask = `<mask id="${id}"><rect width="1080" height="1920" fill="#fff"/>`, gl = "";
  lights.forEach((L) => { const gid = uid("gh"); mask += `<radialGradient id="${gid}"><stop offset="0" stop-color="#000" stop-opacity="${ns(L.k)}"/><stop offset="0.35" stop-color="#000" stop-opacity="${ns(0.75 * L.k)}"/><stop offset="0.65" stop-color="#000" stop-opacity="${ns(0.32 * L.k)}"/><stop offset="0.88" stop-color="#000" stop-opacity="${ns(0.08 * L.k)}"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><ellipse cx="${n(L.x)}" cy="${n(L.y)}" rx="${n(L.r)}" ry="${n(L.r * 0.92)}" fill="url(#${gid})"/>`; if (M.glow) gl += pool(L.x, L.y, L.r * 0.4, L.r * 0.37, M.glow, 0.3 * L.k, "soft-light"); });
  for (const [p, rM, k = 0.9] of holes) { const c = toCam(K, p); if (c[2] < 0.3) continue; const q = proj(K, p), r = rM * K.f3 / c[2], hid = uid("gh"); mask += `<radialGradient id="${hid}"><stop offset="0" stop-color="#000" stop-opacity="${k}"/><stop offset="0.4" stop-color="#000" stop-opacity="${k * 0.66}"/><stop offset="0.7" stop-color="#000" stop-opacity="${k * 0.28}"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r * 1.3)}" ry="${n(r * 1.6)}" fill="url(#${hid})"/>`; }
  return `<defs>${mask}</mask></defs><rect width="1080" height="1920" fill="${mix("#ffffff", M.grade, clamp(amt))}" mask="url(#${id})" style="mix-blend-mode:multiply"/>` + gl;
}
const halo3 = (K, p, rM, col, op = 0.5) => { const c = toCam(K, p); if (c[2] < 0.3) return ""; const q = proj(K, p), r = clamp(rM * K.f3 / c[2], 6, 1500); return pool(q[0], q[1], r, r * 0.92, col, op); };
const glowPx = (K, p, rPx, col, op) => { const q = proj(K, p); return q && toCam(K, p)[2] > 0.3 ? pool(q[0], q[1], rPx, rPx, col, op) : ""; };
// many world segments -> one stroked path
function segs3(K, S, col, wPx = 2, op = 1) { let d = ""; for (const [a, b] of S) { const l = L3(K, a, b); if (l) d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; } return d ? `<path d="${d}" stroke="${col}" stroke-width="${wPx}" fill="none" opacity="${op}" stroke-linecap="round"/>` : ""; }
const poly3 = (K, P, fill, op = 1, extra = "") => { const q = P3(K, P); return q ? `<path d="${tp(q)}" fill="${fill}" opacity="${op}" ${extra}/>` : ""; };
// design-px drawing laid on a world plane (O = design (0,0), U = design +x, V = design +y)
const onPlane = (K, O, U, V, mpp, build, o = {}) => { if (!proj(K, O)) return ""; /* decal origin behind the lens: proj null (23a throw, FIX-D1 1) */ const d = R.decal(K, O, U, V, mpp, build, { minZ: 0.4, ...o }); return d ? d.svg : ""; };
// wall frames: axis "z" = wall at z = c (u = x), "x" = wall at x = c (u = z); the quad, and a decal origin at its top-left
const WQ = (ax, c, u0, u1, y0, y1) => (ax === "z" ? [[u0, y0, c], [u1, y0, c], [u1, y1, c], [u0, y1, c]] : [[c, y0, u0], [c, y0, u1], [c, y1, u1], [c, y1, u0]]);
const onWall = (K, ax, c, u0, y1, mpp, build, o = {}) => onPlane(K, ax === "z" ? [u0, y1, c] : [c, y1, u0], ax === "z" ? [1, 0, 0] : [0, 0, c > 0 ? -1 : 1], [0, -1, 0], mpp, build, o);
const mark = (K, x, z, col = "#8a8a98", op = 0.55, y = 0) => { const P = P3(K, circ3([x, y + 0.004, z], [1, 0, 0], [0, 0, 1], 0.22, 20, 0.14)); return P ? `<path d="${tp(P)}" fill="none" stroke="${col}" stroke-width="2" opacity="${op}"/>` : ""; };
const marks = (K, list) => (list || []).map(([x, z, y]) => mark(K, x, z, undefined, undefined, y || 0)).join("");
// a lamp dome / bulb: a glowing disc with a glare
const bulb = (K, p, rM, col, op = 1) => { const c = toCam(K, p); if (c[2] < 0.3) return ""; const q = proj(K, p), r = clamp(rM * K.f3 / c[2], 2, 90); return `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r)}" fill="${col}" opacity="${op}"/>`; };
// a cylinder standing on y0 (cel flat): body polygon + top ellipse
function cyl(K, Ls, c, r, h, col, seed, o = {}) {
  const K_ = 16, bot = circ3([c[0], c[1], c[2]], [1, 0, 0], [0, 0, 1], r, K_), top = circ3([c[0], c[1] + h, c[2]], [1, 0, 0], [0, 0, 1], r, K_);
  const sil = []; const qb = bot.map((p) => proj(K, p)), qt = top.map((p) => proj(K, p)); if (qb.some((q) => !q) || qt.some((q) => !q)) return "";
  const e = R.lum(Ls, vadd(c, [0, h / 2, 0]), vnorm(vsub(K.C, c))), body = R.tone(Ls, col, vadd(c, [0, h / 2, 0]), vnorm(vsub(K.C, c)));
  const hull = (pts) => { const a = pts.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]), cr = (o_, p, q) => (p[0] - o_[0]) * (q[1] - o_[1]) - (p[1] - o_[1]) * (q[0] - o_[0]), lo = [], hi = []; for (const p of a) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of a.slice().reverse()) { while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); } return lo.slice(0, -1).concat(hi.slice(0, -1)); };
  let s = poly(hull(qb.concat(qt)), body, { seed, w: o.w ?? 2.4, over: 1 });
  s += `<path d="${tp(qt)}" fill="${mix(col, "#fff3dc", o.topK ?? 0.2)}" stroke="${PAL.ink}" stroke-width="2"/>`; return s; }
// ---- more 3D helpers
const hull2 = (pts) => { const a = pts.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]), cr = (o_, p, q) => (p[0] - o_[0]) * (q[1] - o_[1]) - (p[1] - o_[1]) * (q[0] - o_[0]), lo = [], hi = []; for (const p of a) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of a.slice().reverse()) { while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); } return lo.slice(0, -1).concat(hi.slice(0, -1)); };
const perp = (a) => { const t = Math.abs(a[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = vnorm(vcross(a, t)); return [u, vcross(a, u)]; };
// a cylinder from c along axis (unit) for length h, radius r (or [r0, r1]): hull of the two end rings + the cap
function cylA(K, Ls, c, axis, r, h, col, seed, o = {}) {
  const [u, v] = perp(axis), r0 = Array.isArray(r) ? r[0] : r, r1 = Array.isArray(r) ? r[1] : r, e = vadd(c, axis, h), k = o.k ?? 16;
  const a = circ3(c, u, v, r0, k).map((p) => proj(K, p)), b = circ3(e, u, v, r1, k).map((p) => proj(K, p)); if (a.some((q) => !q) || b.some((q) => !q)) return "";
  const mid = vadd(c, axis, h / 2), body = R.tone(Ls, col, mid, vnorm(vsub(K.C, mid)));
  let s = poly(hull2(a.concat(b)), body, { seed, w: o.w ?? 2.2, over: 1 });
  const capCol = o.cap ?? mix(body, "#fff3dc", 0.18), vis = vdot(axis, vsub(K.C, e)) > 0;
  if (vis) s += `<path d="${tp(b)}" fill="${capCol}" stroke="${PAL.ink}" stroke-width="1.8"/>`; else if (vdot(axis, vsub(K.C, c)) < 0) s += `<path d="${tp(a)}" fill="${capCol}" stroke="${PAL.ink}" stroke-width="1.8"/>`;
  return s; }
// an oriented box: centre c, yaw (rad about y), half sizes [hx, hy, hz] -> slab faces, culled, depth-sorted
function obx(K, Ls, c, yaw, hs, col, seed, o = {}) {
  const U = [Math.cos(yaw) * hs[0] * 2, 0, -Math.sin(yaw) * hs[0] * 2], V = [0, hs[1] * 2, 0], W = [Math.sin(yaw) * hs[2] * 2, 0, Math.cos(yaw) * hs[2] * 2];
  const O = vadd(vadd(vadd(c, U, -0.5), V, -0.5), W, -0.5);
  return slab(K, Ls, O, U, V, W, col, seed, o); }
function slab(K, Ls, O, U, V, Wv, col, seed, o = {}) {
  const c = vadd(vadd(vadd(O, U, 0.5), V, 0.5), Wv, 0.5), F = [[O, V, Wv], [vadd(O, U), V, Wv], [O, U, Wv], [vadd(O, V), U, Wv], [O, U, V], [vadd(O, Wv), U, V]];
  return F.map(([A, e1, e2], i) => { const P = [A, vadd(A, e1), vadd(vadd(A, e1), e2), vadd(A, e2)]; let nr = vnorm(vcross(e1, e2)); if (vdot(nr, vsub(cen(P), c)) < 0) nr = nr.map((v) => -v); return [toCam(K, cen(P))[2], fq(K, Ls, P, nr, (o.cols && o.cols[i]) || col, seed + i, o)]; }).sort((a, b) => b[0] - a[0]).map((f) => f[1]).join(""); }
// a rod between two world points, true diameter in metres
const rod = (K, a, b, dia, col, o = {}) => { const l = L3(K, a, b); if (!l) return ""; const c = toCam(K, vs(vadd(a, b), 0.5)); const w = clamp(dia * K.f3 / Math.max(0.3, c[2]), o.min ?? 1.4, 90); return `<path d="M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="${o.cap ?? "round"}" fill="none"${o.op ? ` opacity="${o.op}"` : ""}/>`; };
const rodI = (K, a, b, dia, col, o = {}) => { const l = L3(K, a, b); if (!l) return ""; const c = toCam(K, vs(vadd(a, b), 0.5)); const w = clamp(dia * K.f3 / Math.max(0.3, c[2]), 1.5, 90); return `<path d="M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}" stroke="${PAL.ink}" stroke-width="${n(w + 3)}" stroke-linecap="round" fill="none"/>` + rod(K, a, b, dia, col, o); };
const polyFlat = (K, P, fill, seed, o = {}) => { const q = P3(K, P); return q ? poly(q, fill, { seed, w: o.w ?? 2, over: 1, line: o.line ?? true }) : ""; };
// ---- grain for the CRT feed + dots
const gdots = (w, h, cnt, seed, col, op, r0 = 1.4) => { let s = ""; for (let i = 0; i < cnt; i++) s += `<circle cx="${n(h2(seed, i, 1) * w)}" cy="${n(h2(seed, i, 2) * h)}" r="${n(r0 * (0.6 + h2(seed, i, 3)))}" fill="${col}" opacity="${n(op * (0.4 + 0.6 * h2(seed, i, 4)))}"/>`; return s; };

// ================================================================ CCTV FEED (frame 0 screen): design box 500 x 380
const FD = { g0: "#2e3a34", g1: "#c8d4c0" };
function feedPic(t, o = {}) {
  const W_ = 500, H_ = 380, empty = !!o.empty; let s = `<rect width="${W_}" height="${H_}" fill="${mix(FD.g0, FD.g1, 0.60)}"/>`;
  // wet brick sidewalk, receding to the top; herringbone dashes; the curb strip at the top
  s += `<rect y="0" width="${W_}" height="46" fill="${mix(FD.g0, FD.g1, 0.14)}"/>`;
  for (let r = 0; r < 14; r++) { const y = 54 + r * 24; for (let c = 0; c < 12; c++) { const x = c * 44 + (r % 2) * 22 - 10, a = h2(r, c, 7); s += `<path d="M${n(x)},${n(y)}l${n(18 + 8 * a)},${n(r % 2 ? 6 : -6)}" stroke="${mix(FD.g0, FD.g1, 0.12 + 0.1 * a)}" stroke-width="3" opacity="0.7"/>`; } }
  s += `<ellipse cx="300" cy="120" rx="130" ry="26" fill="${mix(FD.g0, FD.g1, 0.62)}" opacity="0.5"/>`;   // a puddle shine
  // the door's hood at the bottom edge
  s += `<path d="M60,${H_}L110,306L390,306L440,${H_}Z" fill="${mix(FD.g0, FD.g1, 0.36)}"/><path d="M110,306L390,306L400,318L100,318Z" fill="${mix(FD.g0, FD.g1, 0.5)}"/>`;
  // the Boston lamp post top-left with a white glare
  s += `<rect x="38" y="0" width="14" height="70" fill="${mix(FD.g0, FD.g1, 0.12)}"/><circle cx="48" cy="38" r="64" fill="#e8f0e4" opacity="0.28"/><circle cx="48" cy="38" r="30" fill="#f4faf0" opacity="0.85"/>`;
  if (empty) { for (let i = 0; i < 26; i++) s += `<circle cx="${n(h2(3, i, 1) * 500)}" cy="${n(60 + h2(3, i, 2) * 300)}" r="${n(3 + 5 * h2(3, i, 3))}" fill="${FD.g1}" opacity="0.22"/>`; return s; }
  // F1: the set keeps the BACKGROUND only; the two cops are the people lib's monitor card, handed in as o.card (an svg string or fn(tt) in this 500 x 380 box) and clipped with everything else to the screen
  return s; }
export function cctvFeedBox(t, o = {}) {   // the feed in its 500 x 380 box (the screen decal calls this)
  const tq = Math.floor((o.tt ?? t) * 10 + 1e-6) / 10, id = uid("cf"), W_ = 500, H_ = 380, empty = !!o.empty;
  const bar = ((t * 0.35 * H_) % (H_ + 60)) - 60;
  let s = `<defs><clipPath id="${id}c"><rect width="${W_}" height="${H_}" rx="22"/></clipPath><filter id="${id}b" x="0" y="0" width="100%" height="100%"><feGaussianBlur stdDeviation="0.8"/></filter><radialGradient id="${id}v"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.6"/></radialGradient></defs>`;
  s += `<g filter="url(#${id}b)">${feedPic(tq, { tt: o.tt ?? t, empty })}</g>`;
  if (o.card) s += typeof o.card === "function" ? o.card(o.tt ?? t) : o.card;
  let sl = ""; for (let y = 0; y < H_; y += 4) sl += `M0,${y}h${W_}`; s += `<path d="${sl}" stroke="#000" stroke-width="2" opacity="0.18"/>`;
  s += gdots(W_, H_, 120, 1 + Math.floor(t * 10), "#e8f0e4", 0.3) + gdots(W_, H_, 80, 7 + Math.floor(t * 10), "#000", 0.25);
  s += `<rect y="${n(bar)}" width="${W_}" height="60" fill="#e8f0e4" opacity="0.1"/><rect width="${W_}" height="${H_}" fill="url(#${id}v)"/>`;
  return `<g clip-path="url(#${id}c)">${s.replace(/^<defs>[^]*?<\/defs>/, "")}</g>` + s.match(/^<defs>[^]*?<\/defs>/)[0]; }   // everything (feed, card, scanlines, grain, rolling bar) clipped to the screen
export const cctvFeed = (t, o = {}) => `<g transform="translate(40,500) scale(2)">${cctvFeedBox(t, o)}</g>`;   // full-frame: 1000 x 760 px

// ================================================================ SET 1: LOBBY (+ corridor)
const LB = { x0: -2.6, x1: 2.6, z1: 5.6, h: 2.9 }, DOOR = { x0: -0.5, x1: 0.5, h: 2.15 };
const LAMP = [-0.72, 0.95, 4.22], LAMPPT = [-0.70, 0.93, 4.22];   // gooseneck on the hand side (F1: screen right = world -x in shot 1)
function lobbyLights(o) { const open = o.state === "open", door = clamp(o.door ?? (open ? 0.8 : 0));
  return [Lt("lobby", [-1.5, 2.7, 2.0], { R: 2.8, k: 0.3, hot: "#d8e8ff", gr: 260, glow: 0 }), Lt("lobby", LAMPPT, { R: 1.5, k: 0.95, hot: "#ffcf7a", gr: 90 }), Lt("lobby", [-0.45, 1.0, 4.5], { R: 1.2, k: 0.3, hot: "#b8c8b0", gr: 240, glow: 0 }),
    Lt("street", [0.1, 1.3, 0.6], { R: 3.4, k: open ? 0.9 * Math.min(1, door * 1.5) : 0.3, hot: "#cfe4ff", gr: 300, glow: 0 }), Lt("lobby", [1.0, 1.6, 2.4], { R: 2.6, k: 0.12, hot: "#cfe0ff", glow: 0 })]; }
function cinder(K, ax, c, u0, u1, y0, y1, col, wpx = 1.6, op = 0.5, nr = null) {   // courses 0.2 m, joints 0.4 m, no cracks. nr (MISSING 8): the wall's inward normal; a wall facing away from the lens draws nothing (as lit() does), so no cinder lines cross faces from a camera behind the wall
  if (nr && vdot(nr, vsub(K.C, [ax === "z" ? (u0 + u1) / 2 : c, (y0 + y1) / 2, ax === "z" ? c : (u0 + u1) / 2])) <= 0) return "";
  const S = []; for (let y = y0 + 0.2; y < y1 - 0.01; y += 0.2) S.push([ax === "z" ? [u0, y, c] : [c, y, u0], ax === "z" ? [u1, y, c] : [c, y, u1]]);
  let r = 0; for (let y = y0; y < y1 - 0.01; y += 0.2, r++) for (let u = u0 + (r % 2 ? 0.2 : 0.4); u < u1; u += 0.4) S.push([ax === "z" ? [u, y, c] : [c, y, u], ax === "z" ? [u, y + 0.2, c] : [c, y + 0.2, u]]);
  return segs3(K, S, col, wpx, op); }
export function lobby3(K, t, o = {}) {
  enter(); const st = o.state || "night", open = st === "open", empty = st === "empty", door = clamp(o.door ?? (open ? 0.8 : 0)), bell = o.bell ? 1 : 0, Ls = lobbyLights(o), B = LB;
  const ink3 = (pts, oo = {}) => R.ink3(K, pts, oo);
  let s = `<rect width="1080" height="1920" fill="#1c2a4e"/>`;
  // floor: vinyl tiles in two tones, a worn paler path, the mat
  s += lit(K, Ls, [[B.x0, 0, 0], [B.x1, 0, 0], [B.x1, 0, B.z1], [B.x0, 0, B.z1]], [0, 1, 0], "#7a7a98", 1100);
  for (let i = 0; i < 17; i++) for (let j = 0; j < 19; j++) if (h2(i, j, 5) < 0.45) { const x = B.x0 + i * 0.3, z = j * 0.3; s += poly3(K, [[x, 0.001, z], [x + 0.3, 0.001, z], [x + 0.3, 0.001, z + 0.3], [x, 0.001, z + 0.3]], "#6a5c4c", 0.34); }
  s += poly3(K, [[-0.5, 0.002, 0.05], [0.4, 0.002, 0.05], [0.3, 0.002, 3.5], [-0.45, 0.002, 3.5]], "#fff0d0", 0.1);
  { const S = []; for (let x = B.x0; x <= B.x1 + 0.01; x += 0.3) S.push([[x, 0.002, 0], [x, 0.002, B.z1]]); for (let z = 0; z <= B.z1 + 0.01; z += 0.3) S.push([[B.x0, 0.002, z], [B.x1, 0.002, z]]); s += segs3(K, S, "#3a3040", 1.2, 0.3); }
  s += poly3(K, [[-0.6, 0.004, 0.05], [0.6, 0.004, 0.05], [0.6, 0.004, 0.95], [-0.6, 0.004, 0.95]], "#16141e", 0.92) + segs3(K, Array.from({ length: 12 }, (_, i) => [[-0.58, 0.006, 0.1 + i * 0.07], [0.58, 0.006, 0.1 + i * 0.07]]), "#3a3848", 2, 0.7);
  // walls: painted cinder block cream, dado stripe, skirting
  const walls = [["z", 0, B.x0, B.x1, [0, 0, 1]], ["z", B.z1, B.x0, B.x1, [0, 0, -1]], ["x", B.x0, 0, B.z1, [1, 0, 0]], ["x", B.x1, 0, B.z1, [-1, 0, 0]]];
  for (const [ax, c, u0, u1, nr] of walls) { s += lit(K, Ls, WQ(ax, c, u0, u1, 0, B.h), nr, "#7a96e0", 1200 + c * 3); s += cinder(K, ax, c, u0, u1, 0, B.h, "#2e3a66", 1.5, 0.42, nr);
    s += lit(K, Ls, WQ(ax, c, u0, u1, 0.9, 1.0), nr, "#6a5060", 1210) + lit(K, Ls, WQ(ax, c, u0, u1, 0, 0.1), nr, "#2a2a40", 1220); }
  // ceiling: 0.6 m tile grid, one panel OFF and one night panel ON at 25 %
  s += lit(K, Ls, [[B.x0, B.h, 0], [B.x1, B.h, 0], [B.x1, B.h, B.z1], [B.x0, B.h, B.z1]], [0, -1, 0], "#7e88b0", 1300);
  { const S = []; for (let x = B.x0; x <= B.x1 + 0.01; x += 0.6) S.push([[x, B.h - 0.002, 0], [x, B.h - 0.002, B.z1]]); for (let z = 0; z <= B.z1 + 0.01; z += 0.6) S.push([[B.x0, B.h - 0.002, z], [B.x1, B.h - 0.002, z]]); s += segs3(K, S, "#4a4a5a", 1.4, 0.45); }
  s += poly3(K, [[-1.8, 2.895, 1.4], [-1.2, 2.895, 1.4], [-1.2, 2.895, 2.6], [-1.8, 2.895, 2.6]], "#e4efff", 0.92) + poly3(K, [[0.6, 2.895, 1.4], [1.2, 2.895, 1.4], [1.2, 2.895, 2.6], [0.6, 2.895, 2.6]], "#6a6a7a", 0.7) + halo3(K, [-1.5, 2.8, 2.0], 0.9, "#d8e8ff", 0.2);
  // street wall: steel frame, the door (bottle green #2f5a4e), the red-box light over it
  const dq = WQ("z", 0.001, DOOR.x0, DOOR.x1, 0, DOOR.h);
  if (door > 0.02) { s += poly3(K, dq, "#1c2c4c"); const lq = proj(K, [0.4, 4.2, -9.5]);
    s += poly3(K, WQ("z", 0.0015, DOOR.x0, DOOR.x1, 0, 1.0), "#34486a", 0.8) + poly3(K, WQ("z", 0.0015, DOOR.x0, DOOR.x1, 0.3, 0.9), "#6a86b0", 0.35);   // wet road + its sheen
    if (lq) s += pool(lq[0], lq[1], 160, 150, "#e8f2ff", 0.8); }
  s += bx(K, Ls, [-0.56, 0, -0.02], [-0.5, 2.2, 0.12], "#8a8a94", 1400, { w: 2 }) + bx(K, Ls, [0.5, 0, -0.02], [0.56, 2.2, 0.12], "#8a8a94", 1410, { w: 2 }) + bx(K, Ls, [-0.56, 2.15, -0.02], [0.56, 2.22, 0.12], "#8a8a94", 1420, { w: 2 });
  s += bx(K, Ls, [-0.2, 2.5, 0], [0.2, 2.72, 0.12], "#9a2a2a", 1430, { w: 2 }) + halo3(K, [0, 2.6, 0.12], 0.3, "#ff5a3a", 0.12);
  const a = door * 95 * D2R, Hh = [-0.5, 0, 0.03], Uh = [Math.cos(a), 0, Math.sin(a)], Wn = [-Math.sin(a) * 0.045, 0, Math.cos(a) * 0.045], LP = (u, y, d = 0) => vadd(vadd(vadd(Hh, Uh, u), [0, y, 0]), Wn, d);
  const leaf = slab(K, Ls, Hh, vs(Uh, 1.0), [0, DOOR.h, 0], Wn, "#2f5a4e", 1500, { w: 2.6 });
  s += leaf;
  const faceN = vnorm(Wn);   // the room side of the leaf = +Wn
  const O2 = vadd(vadd(Hh, Uh, 0.2), [0, 1.85, 0], 0), Of = vadd(O2, Wn, 1);
  s += onPlane(K, Of, Uh, [0, -1, 0], 0.001, () => { const id = uid("wg"); let m = `<defs><radialGradient id="${id}" cx="0.5" cy="0.35" r="0.7"><stop offset="0" stop-color="#9ab6e0"/><stop offset="1" stop-color="#3a5688"/></radialGradient></defs><rect width="600" height="600" fill="url(#${id})" stroke="#1c1a28" stroke-width="6"/>`; let d = ""; for (let i = -600; i < 600; i += 25) d += `M${i},0l600,600M${i + 600},0l-600,600`; return m + `<path d="${d}" stroke="#1c1a28" stroke-width="3" opacity="0.35"/><circle cx="330" cy="200" r="46" fill="#f4f8ff" opacity="0.8"/>`; }, { nr: faceN });
  if (K.C[2] > 0.5) s += rodI(K, LP(0.88, 0.85, 1.4), LP(0.88, 1.25, 1.4), 0.025, "#5a5e70") + rodI(K, LP(0.88, 0.85, 1.4), LP(0.88, 0.85, 0.2), 0.012, "#4a4e5e") + rodI(K, LP(0.88, 1.25, 1.4), LP(0.88, 1.25, 0.2), 0.012, "#4a4e5e");   // pull handle
  { const dp = vadd(LP(0.9, 1.30, 1.2), [0, 0, 0]); s += (() => { const q = proj(K, dp); if (!q) return ""; const r = 0.022 * pxAt(K, dp); return `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r)}" fill="#d6a84a" stroke="${PAL.ink}" stroke-width="2"/><path d="M${n(q[0] - r * 0.8)},${n(q[1])}h${n(r * 1.6)}" stroke="${PAL.ink}" stroke-width="${n(Math.max(2, r * 0.5))}" transform="rotate(${o.turn ? 90 : 0} ${n(q[0])} ${n(q[1])})"/>`; })(); }
  s += polyFlat(K, [LP(0.05, 0, 1.3), LP(0.95, 0, 1.3), LP(0.95, 0.25, 1.3), LP(0.05, 0.25, 1.3)], "#b8923a", 1510) + polyFlat(K, [LP(0.7, 0, 1.4), LP(0.95, 0, 1.4), LP(0.95, 0.12, 1.4), LP(0.78, 0.2, 1.4)], "#6a5a2a", 1511, { line: false });   // kick plate + wear
  if (K.C[2] > 0.5) s += rodI(K, LP(0.1, 2.12, 1.4), LP(0.55, 2.0, 2.2), 0.018, "#6a6e78");   // door-closer arm
  if (door < 0.97) { const gl = [[-0.35, 0.4, 0.4], [0.35, 0.4, 0.4], [0.35, 0.4, 1.4], [-0.35, 0.4, 1.4]]; if (!open) s += poly3(K, gl.map((p) => [p[0], 0.002, p[2]]), "#b9cdf0", 0.34) + segs3(K, Array.from({ length: 6 }, (_, i) => [[-0.35 + i * 0.14, 0.003, 0.4], [-0.35 + i * 0.14 + 0.35, 0.003, 1.4]]), "#6a86b0", 1.2, 0.3); }
  if (open && door > 0.02) { const k = Math.min(1, door * 1.4), x0 = 0.5 * k, x4 = 0.75 * k + 0.5 * (1 - k) * 0, P = [[-0.5, 0.003, 0.0], [0.5, 0.003, 0.0], [0.7 * k + 0.5 * (1 - k), 0.003, 4], [-0.75 * k - 0.5 * (1 - k), 0.003, 4]]; s += poly3(K, P, "#cfe4ff", 0.45 * k); s += poly3(K, [[-0.4, 0.004, 0.2], [0.4, 0.004, 0.2], [0.4, 0.004, 3.0], [-0.4, 0.004, 3.0]], "#e8f2ff", 0.1 * k); }
  // wet boot prints from the mat to the console front
  { const N = Math.round(o.printsN ?? (open || st === "night" && o.prints ? 8 : 0)); for (let i = 0; i < N; i++) { const z = 1.0 + i * 0.32, x = (i % 2 ? 0.1 : -0.12) + 0.03 * Math.sin(i * 2.3); s += poly3(K, circ3([x, 0.006, z], [1, 0, 0], [0, 0, 1], 0.055, 10, 0.15), "#3a3448", 0.7) + poly3(K, circ3([x - 0.012, 0.007, z + 0.03], [1, 0, 0], [0, 0, 1], 0.02, 8, 0.07), "#cfe4ff", 0.25); } }
  const S = bin(K);
  // --- right wall fixtures + corridor mouth
  if (o.cr) { const mq = P3(K, WQ("x", 2.598, 4.0, 5.2, 0, 2.3)); if (mq) { const cid = uid("cm"), CL = [Lt("lobby", [8, 2.2, 4.6], { R: 8, k: 0.5, hot: "#d8e8ff", glow: 0 }), Lt("lobby", [3.6, 1.6, 4.6], { R: 4, k: 0.5, hot: "#ffcf7a", glow: 0 })], CB = { x0: 2.6, x1: 14, z0: 4, z1: 5.2, h: 2.7 };
      s += `<clipPath id="${cid}"><path d="${tp(mq)}"/></clipPath><g clip-path="url(#${cid})">` + shell(K, CL, CB, { floor: "#6a6a88", ceil: "#7a82a8", wz0: "#7a96e0", wz1: "#7a96e0", wx0: null, wx1: "#101c26" }) + poly3(K, [[2.6, 0.003, 4.4], [14, 0.003, 4.5], [14, 0.003, 4.7], [2.6, 0.003, 4.6]], "#e8f0ff", 0.25) + poly3(K, WQ("z", 4.002, 2.6, 14, 0.9, 1.0), "#7a5a3a", 1) + poly3(K, WQ("z", 5.198, 2.6, 14, 0.9, 1.0), "#7a5a3a", 1) + bx(K, CL, [5.8, 0.7, 5.0], [6.2, 1.1, 5.2], "#8a8e98", 1650) + bx(K, CL, [8.7, 0.4, 5.05], [9.3, 1.9, 5.2], "#b83228", 1651) + poly3(K, WQ("z", 5.19, 8.78, 9.22, 0.5, 1.8), "#8aa0b8", 0.5) + `</g>`; } }
  else s += poly3(K, WQ("x", 2.598, 4.0, 5.2, 0, 2.3), "#101c26", 1);
  S.add([2.59, 1.3, 1.3], bx(K, Ls, [2.5, 1.2, 1.2], [2.6, 1.4, 1.42], "#b83228", 1600), 0.2);
  S.add([2.5, 0.7, 1.0], cylA(K, Ls, [2.5, 0.4, 1.0], [0, 1, 0], 0.07, 0.55, "#b83228", 1610) + bx(K, Ls, [2.52, 0.4, 0.9], [2.6, 0.5, 1.1], "#3a3a44", 1611), 0.2);
  // --- left wall: bench, a canal print, hooks
  S.add([-2.2, 0.4, 1.8], bx(K, Ls, [-2.5, 0.0, 1.0], [-2.1, 0.46, 2.6], "#6a4a2e", 1620, { grain: "top" }) + bx(K, Ls, [-2.6, 0.46, 1.0], [-2.52, 1.0, 2.6], "#5e3e26", 1621), 0.2);
  s += onWall(K, "x", -2.598, 1.4, 2.1, 0.001, () => `<rect width="800" height="500" fill="#3a5a7a" stroke="#c89a3a" stroke-width="24"/><rect x="40" y="40" width="720" height="200" fill="#8aa8c8"/><path d="M40,300L760,260L760,460L40,460Z" fill="#2a4a6a"/><path d="M120,250l60,-90l60,90zM300,250l50,-70l50,70z" fill="#a85a44"/><path d="M60,360h680" stroke="#cfe0ff" stroke-width="6" opacity="0.5"/>`);
  for (let i = 0; i < 4; i++) S.add([-2.55, 1.7, 3.0 + i * 0.3], rod(K, [-2.58, 1.7, 3.0 + i * 0.3], [-2.5, 1.74, 3.0 + i * 0.3], 0.02, "#8a8a94"), 0);
  // --- back wall: clock, cork board + the Concert postcard, key cabinet, the denim jacket
  s += onWall(K, "z", 5.598, 0.9 - 0.16, 2.15 + 0.16, 0.16 / 192, () => sgClock({ hm: [1, 24], seed: 92000 }), { nr: [0, 0, -1] });
  s += onWall(K, "z", 5.598, -1.35, 1.85, 0.001, () => `<rect width="900" height="600" fill="#b8905c" stroke="#5e3e26" stroke-width="22"/><rect x="60" y="60" width="200" height="260" fill="#f2ecdc" transform="rotate(-3 160 190)"/><rect x="300" y="90" width="220" height="150" fill="#e8e0c8" transform="rotate(2 400 160)"/><rect x="560" y="50" width="240" height="300" fill="#f2ecdc" transform="rotate(-2 680 200)"/>${concertPC()}<circle cx="330" cy="326" r="8" fill="#b83228"/>`, { nr: [0, 0, -1] });
  S.add([-1.9, 1.4, 5.5], bx(K, Ls, [-2.2, 0.9, 5.45], [-1.6, 1.9, 5.6], "#6a7078", 1640), 0.2);
  s += onWall(K, "z", 5.598, 1.7, 1.7, 0.001, () => `<path d="M0,0L240,0L260,420L-20,420Z" fill="#2a4a7a"/><path d="M0,40h240M10,200h240" stroke="#6a8ab8" stroke-width="5" opacity="0.5"/><circle cx="120" cy="-10" r="12" fill="#2a2a32"/>`, { nr: [0, 0, -1] });
  // --- the console (1970s reception desk)
  const veneer = "#5a3a2c", lam = "#a89870";
  S.add([0, 0.6, 3.7], bx(K, Ls, [-1.3, 0, 3.55], [1.3, 1.08, 3.85], veneer, 1700, { cols: { top: lam } }), 0);
  S.add([0, 0.6, 3.548], onWall(K, "z", 3.548, -1.3, 1.08, 0.001, () => { let m = rc(0, 880, 2600, 200, "#1c1822", 0.7) + rc(0, 40, 2600, 40, "#8a6a3a", 0.8); for (let i = 0; i < 4; i++) { const x = 70 + i * 630; m += rc(x, 120, 560, 700, "#3a2418", 0.55) + rc(x + 24, 144, 512, 652, "#7a5236", 0.5) + `<path d="M${x},120H${x + 560}M${x},120V820" stroke="#c8986a" stroke-width="7" opacity="0.5"/>` + rc(x + 250, 200, 60, 16, "#d6a84a") + `<path d="M${x + 60},700l60,-40M${x + 400},300l50,60" stroke="#2a1810" stroke-width="5" opacity="0.6"/>`; } return m; }, { nr: [0, 0, -1] }), 0.2);   // F5 3b: the flat console front carries panels, a rail, pulls and a kick board
  S.add([0, 0.74, 4.15], bx(K, Ls, [-1.3, 0.72, 3.85], [1.3, 0.76, 4.45], veneer, 1710, { cols: { top: lam, bottom: "#3a2414" } }), -0.1);
  S.add([-1.28, 0.36, 4.15], bx(K, Ls, [-1.3, 0, 3.85], [-1.26, 0.72, 4.45], veneer, 1720), 0);
  S.add([0.26, 0.36, 4.15], bx(K, Ls, [0.25, 0, 3.85], [0.29, 0.72, 4.45], veneer, 1730), 0);
  S.put(toCam(K, [-0.15, 0.4, 3.86])[2] - 0.01, poly3(K, [[-0.55, 0, 3.851], [0.25, 0, 3.851], [0.25, 0.72, 3.851], [-0.55, 0.72, 3.851]], "#1c2440", 1));
  S.add([0.0, 0.72, 4.15], poly3(K, [[-0.55, 0.719, 3.85], [0.25, 0.719, 3.85], [0.25, 0.719, 4.45], [-0.55, 0.719, 4.45]], "#1c2038", 0.85), 0.02);
  // monitor: a 1990 CRT on a riser (warm grey #9a9a94, lit top, one shade side, tube taper behind), a dark inset bezel, the screen a TRUE perspective quad (feed clipped to it), 2 knobs, an amber power dot, a paper cup on top, the key ring on the riser's hand-side ledge
  const SZ = 4.2005, scr = (x, y, z = SZ) => [x, y, z];
  S.add([-0.45, 0.8, 4.0], bx(K, Ls, [-0.70, 0.76, 3.9], [-0.28, 0.86, 4.2], "#6a6a70", 1800), 0.1);
  S.add([-0.45, 1.0, 3.9], bx(K, Ls, [-0.56, 0.90, 3.76], [-0.34, 1.09, 4.0], "#8a8a84", 1805, { cols: { left: "#6a6a66" } }), 0.11);
  S.add([-0.45, 1.0, 4.0], bx(K, Ls, [-0.60, 0.86, 4.0], [-0.30, 1.13, 4.2], "#86867f", 1810, { cols: { left: "#6e6e6a", top: "#b0b0a6" } }), 0.12);
  const bezQ = [scr(-0.313, 1.101), scr(-0.587, 1.101), scr(-0.587, 0.899), scr(-0.313, 0.899)];
  S.add([-0.45, 1.0, 4.2], polyFlat(K, bezQ, "#24242a", 1815, { w: 2.2 }) + polyFlat(K, [scr(-0.317, 1.098), scr(-0.583, 1.098), scr(-0.583, 0.902), scr(-0.317, 0.902)], "#14141a", 1816, { w: 1.2, line: false }), 0.13);
  { const q = [scr(-0.325, 1.095, 4.201), scr(-0.575, 1.095, 4.201), scr(-0.325, 0.905, 4.201), scr(-0.575, 0.905, 4.201)].map((p) => proj(K, p));
    if (q.every(Boolean)) { const id = uid("sq"), [a, b, c, d] = q, M = `matrix(${n((b[0] - a[0]) / 500 * 1000) / 1000} ${n((b[1] - a[1]) / 500 * 1000) / 1000} ${n((c[0] - a[0]) / 380 * 1000) / 1000} ${n((c[1] - a[1]) / 380 * 1000) / 1000} ${n(a[0])} ${n(a[1])})`, gid = uid("sg");
      S.add([-0.45, 1.0, 4.2], `<clipPath id="${id}"><path d="${tp([a, b, d, c])}"/></clipPath><g clip-path="url(#${id})"><g transform="${M}">${cctvFeedBox(o.feedT ?? t, { tt: o.feedT ?? t, empty, card: o.feedCard })}</g><defs><radialGradient id="${gid}" cx="0.3" cy="0.22" r="0.6"><stop offset="0" stop-color="#e8f0e4" stop-opacity="0.22"/><stop offset="1" stop-color="#e8f0e4" stop-opacity="0"/></radialGradient></defs><path d="${tp([a, b, d, c])}" fill="url(#${gid})"/></g><path d="${tp([a, b, d, c])}" fill="none" stroke="#14141a" stroke-width="5" stroke-linejoin="round"/>`, 0.14); } }
  for (let i = 0; i < 2; i++) S.add([-0.5, 0.88, 4.2], cylA(K, Ls, [-0.545 + i * 0.04, 0.878, SZ], [0, 0, 1], 0.0105, 0.014, "#3a3a40", 1830 + i, { cap: "#5a5a60" }), 0.16);
  S.add([-0.36, 0.88, 4.2], bulb(K, [-0.36, 0.878, 4.205], 0.0055, "#ffb030") + glowPx(K, [-0.36, 0.878, 4.21], 26, "#ffb030", 0.5), 0.17);
  for (let i = 0; i < 6; i++) S.add([-0.45, 1.13, 4.0], rod(K, [-0.55 + i * 0.04, 1.131, 4.06], [-0.55 + i * 0.04, 1.131, 4.16], 0.006, "#3a3a40"), 0.2);
  // the paper cup on the monitor (white, a blue band, a dark rim)
  S.add([-0.48, 1.17, 3.98], cylA(K, Ls, [-0.48, 1.13, 3.98], [0, 1, 0], [0.030, 0.040], 0.09, "#4a5476", 1850, { cap: "#2a1a14" }) + cylA(K, Ls, [-0.48, 1.16, 3.98], [0, 1, 0], [0.0345, 0.037], 0.02, "#a8a490", 1851, { cap: "#a8a490" }), 0.2);
  // the key ring on the riser's hand-side ledge
  S.add([-0.65, 0.87, 4.1], R.ink3(K, circ3([-0.65, 0.866, 4.10], [1, 0, 0], [0, 0, 1], 0.034, 14), { w: 5, col: "#d6a84a" }) + [0, 1, 2].map((i) => polyFlat(K, [[-0.65 + 0.03 * Math.cos(i * 2.1 + 0.5), 0.866, 4.10 + 0.03 * Math.sin(i * 2.1 + 0.5)], [-0.65 + 0.075 * Math.cos(i * 2.1 + 0.2), 0.867, 4.10 + 0.075 * Math.sin(i * 2.1 + 0.2)], [-0.65 + 0.075 * Math.cos(i * 2.1 + 0.55), 0.867, 4.10 + 0.075 * Math.sin(i * 2.1 + 0.55)]], i % 2 ? "#d6a84a" : "#c8ccd4", 1860 + i, { w: 1.6 })).join(""), 0.2);
  // the paper shamrock taped to the monitor's top-left corner (out of love)
  S.add([-0.34, 1.1, 4.2], onPlane(K, [-0.332, 1.112, 4.2015], [-1, 0, 0], [0, -1, 0], 0.001, () => `<path d="M30,28c-18,-22,-4,-30,0,-18c4,-12,18,-4,0,18zM30,28c22,-18,30,-4,18,0c12,4,4,18,-18,0zM30,28c-22,-18,-30,-4,-18,0c-12,4,-4,18,18,0zM30,28l-4,26" fill="#3a9a4a" stroke="#1c1a28" stroke-width="2"/><rect x="40" y="2" width="26" height="9" fill="#e8e0c0" opacity="0.8" transform="rotate(20 50 6)"/>`, { nr: [0, 0, 1] }), 0.2);
  // buzzer panel IN FRONT of the monitor: sloped grey steel box, top y 0.84 (back, z 4.22) -> 0.80 (front, z 4.38). F1: BUZZER at x -0.53 (right of centre on screen: the camera looks toward -z), the BELL LAMP at x -0.36 (left)
  { const T = [[-0.62, 0.84, 4.22], [-0.28, 0.84, 4.22], [-0.28, 0.80, 4.38], [-0.62, 0.80, 4.38]]; const nT2 = vnorm(vcross(vsub(T[1], T[0]), vsub(T[3], T[0]))); const nu = nT2[1] < 0 ? nT2.map((v) => -v) : nT2;
    S.add([-0.45, 0.8, 4.3], fq(K, Ls, T, nu, "#2e3242", 1900, { w: 2.4 }) + fq(K, Ls, [[-0.62, 0.76, 4.38], [-0.28, 0.76, 4.38], [-0.28, 0.80, 4.38], [-0.62, 0.80, 4.38]], [0, 0, 1], "#2c3040", 1901) + fq(K, Ls, [[-0.62, 0.76, 4.22], [-0.62, 0.76, 4.38], [-0.62, 0.80, 4.38], [-0.62, 0.84, 4.22]], [-1, 0, 0], "#2c3040", 1902), 0.22);
    const U1 = [1, 0, 0], V1 = vnorm(vsub(T[3], T[0])), at = (x, z) => { const u = (z - 4.22) / 0.16; return [x, 0.84 - 0.04 * u, z]; };
    const lamp = at(-0.36, 4.26), btn = at(-0.53, 4.30), hot = bell ? 1 : 0;
    // the door buzzer: a black square bezel 190 px (0.069 m) with a cream mushroom button 105 px (r 0.0185), 0.015 high
    let b = polyFlat(K, [vadd(vadd(btn, U1, -0.0345), V1, -0.0345), vadd(vadd(btn, U1, 0.0345), V1, -0.0345), vadd(vadd(btn, U1, 0.0345), V1, 0.0345), vadd(vadd(btn, U1, -0.0345), V1, 0.0345)].map((p) => vadd(p, nu, 0.002)), "#16161c", 1920);
    b += cylA(K, Ls, vadd(btn, nu, 0.002), nu, 0.0185, 0.015, "#e8dcc0", 1921, { cap: "#f4ecd4" });
    // the bell: a LAMP, a faceted red jewel dome (80 px) in a 100 px chrome bezel, raised 0.02 m, a 6 px pale nick (no arrow)
    const c0 = vadd(lamp, nu, 0.004), ring = (r, h, k = 8) => circ3(vadd(lamp, nu, h), U1, V1, r, k), apex = vadd(lamp, nu, 0.02);
    b += polyFlat(K, circ3(c0, U1, V1, 0.018, 18), "#c8ccd4", 1910, { w: 2 }) + polyFlat(K, circ3(vadd(lamp, nu, 0.0055), U1, V1, 0.0155, 18), "#3a3a44", 1911, { line: false });
    const rg = ring(0.0143, 0.007, 8);
    const pal = hot ? ["#ff7a60", "#ee4a36", "#c8281e", "#e8402e", "#ff6a50", "#d8382a", "#b02018", "#e8503c"] : ["#a02c38", "#8a2230", "#6a1824", "#7e1e2c", "#982836", "#7a1c28", "#601420", "#862030"];
    for (let i = 0; i < 8; i++) b += polyFlat(K, [rg[i], rg[(i + 1) % 8], apex], pal[i], 1912 + i, { w: 1.1 });
    b += rod(K, vadd(vadd(apex, U1, -0.004), V1, -0.002), vadd(vadd(apex, U1, 0.0035), V1, -0.0075), 0.002, hot ? "#fff0e8" : "#e8b8b8", { min: 4 });
    for (let i = 0; i < 2; i++) { const tg = at(-0.305, 4.265 + i * 0.065); b += cylA(K, Ls, tg, nu, 0.011, 0.028, "#1c1c22", 1930 + i, { cap: "#3a3a44" }); }
    S.add([-0.45, 0.8, 4.3], b, 0.24); }
  // phone, gooseneck lamp, logbook, mug, radio, paperback, keys
  S.add([-0.95, 0.8, 4.15], bx(K, Ls, [-1.05, 0.76, 4.05], [-0.85, 0.82, 4.25], "#cbbf9f", 2000) + bx(K, Ls, [-1.04, 0.82, 4.07], [-1.0, 0.86, 4.11], "#a89c7c", 2001) + bx(K, Ls, [-0.90, 0.82, 4.07], [-0.86, 0.86, 4.11], "#a89c7c", 2002) + cylA(K, Ls, [-1.06, 0.885, 4.09], [1, 0, 0], 0.016, 0.22, "#cbbf9f", 2003, { cap: "#ddd2b4" }) + cylA(K, Ls, [-1.06, 0.885, 4.09], [0, 0, 1], 0.03, 0.001, "#bdb18f", 2004) + cylA(K, Ls, [-0.84, 0.885, 4.09], [0, 0, 1], 0.03, 0.001, "#bdb18f", 2005), 0.2);
  s += onPlane(K, [-0.88, 0.8205, 4.12], [-1, 0, 0], [0, 0, 1], 0.001, () => { let k = ""; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) k += `<rect x="${c * 24}" y="${r * 20}" width="18" height="14" fill="#f0e8d0" stroke="#1c1a28" stroke-width="1.5"/>`; return k; }, { nr: [0, 1, 0] });
  { let cord = ""; const pts = []; for (let i = 0; i < 60; i++) pts.push([-1.06 - i * 0.008 + 0.02 * Math.cos(i * 1.1), 0.78 + 0.02 * Math.sin(i * 1.1), 4.16 + i * 0.003]); S.add([-1.2, 0.78, 4.18], R.ink3(K, pts, { w: 4.2, col: "#8a7a5a", taper: 0.05 }), 0.2); }
  { const bz = [-0.90, 0.76, 4.05], stem = [[-0.90, 0.78, 4.05], [-0.95, 0.95, 4.08], [-0.90, 1.12, 4.15], [-0.78, 1.15, 4.21], [-0.72, 1.04, 4.22]]; S.add(bz, cylA(K, Ls, bz, [0, 1, 0], 0.06, 0.025, "#2a2a32", 2100) + R.ink3(K, stem, { w: 6, col: "#7a6a44", taper: 0.05 }) + cylA(K, Ls, [-0.72, 1.03, 4.22], [0, -1, 0], [0.025, 0.07], 0.10, "#46503e", 2101, { cap: "#5a6a50" }) + R.ink3(K, circ3([-0.72, 0.93, 4.22], [1, 0, 0], [0, 0, 1], 0.07, 14), { w: 3.4, col: "#ffd890" }) + glowPx(K, LAMPPT, 70, "#ffd890", 0.7), 0.22); }
  { const c = [-0.63, 0.765, 4.55], yw = 8 * D2R, U = [-Math.cos(yw), 0, Math.sin(yw)], V = [Math.sin(yw), 0, Math.cos(yw)], O = vadd(vadd(c, U, -0.21), V, -0.15);
    S.add(c, onPlane(K, O, U, V, 0.001, () => { let m = `<rect width="420" height="300" fill="#cfc8ae" stroke="#1c1a28" stroke-width="3"/><path d="M210,0v300" stroke="#8a7a5a" stroke-width="4"/>`; for (let i = 1; i < 12; i++) m += `<path d="M6,${i * 24}h198M216,${i * 24}h198" stroke="#9ab6e0" stroke-width="1.6" opacity="0.8"/>`; for (let i = 0; i < 8; i++) { let d = `M16,${i * 24 + 18}`; for (let k = 0; k < 7; k++) d += `l${10 + h2(i, k, 3) * 12},${(h2(i, k, 4) - 0.5) * 8}l-4,-9l8,9`; m += `<path d="${d}" stroke="#2a3a8a" stroke-width="2.2" fill="none" opacity="0.8"/>`; } m += `<circle cx="300" cy="190" r="26" fill="none" stroke="#7a4a2a" stroke-width="5" opacity="0.5"/><path d="M110,260l260,-30" stroke="#16161c" stroke-width="7" stroke-linecap="round"/><path d="M110,260l20,-2" stroke="#c83a2a" stroke-width="7"/>`; return m; }, { nr: [0, 1, 0] }), 0.2); }
  { const mc = [-0.32, 0.76, 4.42]; S.add(mc, cylA(K, Ls, mc, [0, 1, 0], 0.045, 0.095, "#6a4430", 2200, { cap: "#3a2418" }) + (() => { const q = proj(K, [-0.275, 0.84, 4.42]); const r = 0.012 * pxAt(K, mc); return q ? `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r)}" fill="#ad9a7a" opacity="0.7"/>` : ""; })() + (o.steam === false || empty ? "" : R.ink3(K, Array.from({ length: 12 }, (_, i) => [-0.32 + 0.014 * Math.sin(i * 0.8 + t * 2), 0.86 + i * 0.02, 4.42]), { w: 7, col: "#e8f0ff", op: 0.6, taper: 0.5 })), 0.2); }
  S.add([0.95, 0.9, 4.08], bx(K, Ls, [0.9, 0.76, 4.0], [1.0, 0.79, 4.16], "#2a2a34", 2300) + bx(K, Ls, [0.915, 0.79, 4.045], [0.985, 0.99, 4.09], "#16161c", 2301) + rodI(K, [0.97, 0.99, 4.07], [0.97, 1.14, 4.07], 0.008, "#16161c") + bulb(K, [0.95, 0.9, 4.092], 0.004, "#6aff8a"), 0.2);
  S.add([0.9, 1.1, 3.7], bx(K, Ls, [0.84, 1.08, 3.62], [0.96, 1.1, 3.8], "#7a2a3a", 2310), 0.2);
  S.add([-0.9, 1.1, 3.72], R.ink3(K, circ3([-0.9, 1.095, 3.72], [1, 0, 0], [0, 0, 1], 0.04, 12), { w: 3.2, col: "#c8ccd4" }) + R.ink3(K, [[-0.86, 1.095, 3.72], [-0.8, 1.095, 3.76]], { w: 3, col: "#d6a84a" }) + R.ink3(K, [[-0.9, 1.095, 3.76], [-0.88, 1.095, 3.82]], { w: 3, col: "#c8ccd4" }), 0.2);
  // the red alarm button under the guard-side lip (shots 6-7): box, red mushroom cap, conduit, a dust bunny, a gum blob
  S.add([0, 0.66, 4.4], bx(K, Ls, [-0.04, 0.62, 4.37], [0.04, 0.70, 4.43], "#6a6e78", 2400) + cylA(K, Ls, [0, 0.66, 4.43], [0, -0.2, 0.98], 0.025, 0.018, "#d02a2a", 2401, { cap: "#ff6a5a" }) + rodI(K, [-0.04, 0.68, 4.40], [-0.9, 0.7, 4.40], 0.012, "#5a5e68") + `<ellipse cx="${n((proj(K, [-0.3, 0.7, 4.4]) || [0, 0])[0])}" cy="${n((proj(K, [-0.3, 0.69, 4.4]) || [0, 0])[1])}" rx="${n(0.018 * pxAt(K, [-0.3, 0.7, 4.4]))}" ry="${n(0.01 * pxAt(K, [-0.3, 0.7, 4.4]))}" fill="#6a6a74" opacity="0.8"/>` + (() => { const g0 = [0.1, 0.718, 4.38], q = proj(K, g0); return q ? `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(0.016 * pxAt(K, g0))}" ry="${n(0.009 * pxAt(K, g0))}" fill="#5a4a5a"/>` : ""; })(), 0.25);
  // the chair (setagaya swivel3 takes a setagaya light, so this is a plain one: seat, back, post, five legs)
  { const cz = o.chairZ ?? (empty ? 5.15 : 4.95), cx = -0.25, yaw = (empty ? 70 : 0) * D2R, c = [cx, 0, cz];
    S.add([cx, 0.5, cz], obx(K, Ls, [cx, 0.46, cz], yaw, [0.22, 0.03, 0.22], "#2e3240", 2500) + obx(K, Ls, [cx + Math.sin(yaw) * 0.22, 0.78, cz + Math.cos(yaw) * 0.22], yaw, [0.2, 0.18, 0.025], "#2e3240", 2510) + rodI(K, [cx, 0.08, cz], [cx, 0.44, cz], 0.04, "#6a6e78") + Array.from({ length: 5 }, (_, i) => rodI(K, [cx, 0.08, cz], [cx + Math.sin(i * 1.2566 + yaw) * 0.3, 0.04, cz + Math.cos(i * 1.2566 + yaw) * 0.3], 0.03, "#3a3a44")).join(""), 0); }
  s += S.out();
  // light states: the monitor glow, the lamp pool + spill, the bell's red pulse, the cold wired-glass patch + the street light
  s += pool3(K, [-0.60, 0.82, 4.35], [1, 0, 0], [0, 0, 1], 0.2, "#ffcf7a", 0.85) + pool3(K, [-0.6, 0.77, 4.3], [1, 0, 0], [0, 0, 1], 0.5, "#ffcf7a", 0.3) + pool3(K, [-0.3, 0.002, 4.85], [1, 0, 0], [0, 0, 1], 0.9, "#ffcf7a", 0.22);   // the gooseneck pool (shot 1: centred on the buzzer and the hand)
  s += glowPx(K, [-0.45, 1.0, 4.35], 260 * (K.f3 / 1500), "#b8c8b0", 0.4);
  if (bell) s += glowPx(K, [-0.36, 0.855, 4.26], 90, "#ff3a2a", 0.5) + poly3(K, [[-0.31, 0.862, 4.2008], [-0.59, 0.862, 4.2008], [-0.59, 0.893, 4.2008], [-0.31, 0.893, 4.2008]], "#ff3a2a", 0.4, `style="mix-blend-mode:screen"`);
  if (!empty) s += marks(K, o.marks);
  if (o.topDark) { const id = uid("td"); s += `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1020" stop-opacity="${o.topDark}"/><stop offset="1" stop-color="#0a1020" stop-opacity="0"/></linearGradient></defs><rect width="1080" height="700" fill="url(#${id})"/>`; }   // the room's own falloff: the far wall sinks into the dark above the lamp's reach
  s += grade(K, Ls, o.mode || "lobby", o.amt ?? 0.55, [[[0.5, 1.2, 0.5], 1.4, open ? 0.5 : 0.2]]);
  return leave(s);
}
// ================================================================ THE ART (design px, 1 px = 1 mm, origin = top-left; painted look = flat shapes, no ink outlines)
const bl = (pts, fill, op = 1, k = 10) => `<path d="${tp(smooth(pts, true, k))}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
const rc = (x, y, w, h, fill, op = 1, rx = 0) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${rx ? ` rx="${rx}"` : ""}${op < 1 ? ` opacity="${op}"` : ""}/>`;
const el = (x, y, rx, ry, fill, op = 1, rot = 0) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ""}${rot ? ` transform="rotate(${rot} ${n(x)} ${n(y)})"` : ""}/>`;
const crackle = (w, h, seed, k = 22) => { let d = ""; for (let i = 0; i < k; i++) { let x = h2(seed, i, 1) * w, y = h2(seed, i, 2) * h; d += `M${n(x)},${n(y)}`; for (let j = 0; j < 4; j++) { x += (h2(seed, i, 3 + j) - 0.5) * 70; y += (h2(seed, i, 9 + j) - 0.5) * 70; d += `L${n(x)},${n(y)}`; } } return `<path d="${d}" stroke="#1c1a28" stroke-width="1.6" fill="none" opacity="0.15"/>`; };
function storm(o = {}) {   // 1280 x 1600: "a tiny boat on a giant wave"
  const W_ = 1280, H_ = 1600; let s = rc(0, 0, W_, H_, "#3a3a2e");
  s += bl([[0, 0], [760, 0], [700, 220], [560, 340], [380, 470], [180, 540], [0, 580]], "#f0dca0") + bl([[0, 560], [200, 520], [400, 450], [600, 330], [720, 230], [760, 120], [820, 240], [640, 400], [420, 520], [200, 600], [0, 640]], "#8a7a50", 0.8);
  s += bl([[760, 0], [1280, 0], [1280, 760], [1080, 560], [900, 420], [800, 300], [720, 200]], "#2a2820") + bl([[560, 0], [1000, 0], [1100, 220], [900, 300], [700, 160]], "#3a3a2e", 0.9);
  // F12: a LEANING WALL of water: dark body #2e4a4a, a concave face #4a6e62 under a curling lip, 6 streaks along the curl, an uneven scalloped foam band + spray, the boat (0.28 w) tipped 25 degrees ON the face under the lip
  s += bl([[0, 1100], [160, 1000], [380, 900], [640, 840], [900, 840], [1280, 900], [1280, 1600], [0, 1600]], "#1e3434");   // the far trough
  s += bl([[0, 1200], [120, 1020], [320, 800], [560, 640], [820, 560], [1040, 560], [1190, 640], [1280, 760], [1280, 1600], [0, 1600]], "#2e4a4a");   // the wave body, leaning
  s += bl([[210, 1010], [420, 800], [640, 700], [840, 690], [1000, 740], [1060, 960], [960, 1240], [700, 1460], [360, 1600], [0, 1600], [0, 1220]], "#4a6e62");   // the concave face
  s += bl([[430, 1080], [600, 900], [780, 820], [960, 840], [900, 1000], [740, 1160], [520, 1300], [330, 1500], [200, 1500]], "#3a5a54", 0.7);   // its shade, bowl-shaped
  s += bl([[820, 560], [980, 520], [1090, 580], [1000, 640], [800, 600], [620, 640], [520, 700], [610, 660]], "#2e4a4a");   // the lip, curling over to the left
  s += bl([[560, 690], [700, 620], [840, 600], [960, 630], [840, 690], [700, 720]], "#6a8e80");   // the lip's lit underside
  let streak = ""; for (let i = 0; i < 6; i++) streak += `<path d="M${1020 - i * 22},${600 + i * 26}q-150,-60 -330,${30 + i * 8}t-150,${60 + i * 10}" stroke="#8ab4a4" stroke-width="${4 + (i % 2) * 2}" fill="none" opacity="${0.7 - i * 0.07}" stroke-linecap="round"/>`; s += streak;
  let foam = ""; for (let i = 0, x = 90; x < 1180; i++) { const r = 20 + 40 * ((i * 37) % 7) / 6, y = 880 - 0.00035 * (x - 560) ** 2 + (i % 3) * 8; foam += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#e8e4cc"/>`; x += r * 1.5; }
  s += foam + bl([[90, 1000], [380, 900], [640, 870], [900, 880], [1180, 960], [940, 930], [640, 910], [380, 960]], "#e8e4cc", 0.9);
  let foam2 = ""; for (let i = 0, x = 520; x < 1010; i++) { const r = 14 + 26 * ((i * 53) % 5) / 4; foam2 += `<circle cx="${n(x)}" cy="${n(652 + 20 * Math.sin(x / 70))}" r="${n(r)}" fill="#e8e4cc"/>`; x += r * 1.6; } s += foam2;
  for (let i = 0; i < 40; i++) s += `<circle cx="${n(500 + h2(4, i, 1) * 600)}" cy="${n(500 + h2(4, i, 2) * 220)}" r="${n(3 + 7 * h2(4, i, 3))}" fill="#e8e4cc" opacity="${n(0.4 + 0.5 * h2(4, i, 4))}"/>`;   // spray
  const bx_ = 0.45 * W_, by_ = 0.62 * H_; s += `<g transform="translate(${bx_},${by_}) rotate(25)">` + bl([[-180, -10], [180, -30], [140, 50], [-130, 60]], "#3a2414") + rc(-180, -34, 360, 14, "#5a3a22") + `<path d="M-60,-30L-96,-300" stroke="#2a1a10" stroke-width="12"/><path d="M-96,-290L60,-60L-50,-40Z" fill="#c8b88a"/><path d="M-96,-290L-20,-180L-70,-120L-40,-60" stroke="#8a7a50" stroke-width="3" fill="none"/><path d="M-96,-300L120,-20" stroke="#2a1a10" stroke-width="3" fill="none"/>` + Array.from({ length: 7 }, (_, i) => el(-120 + i * 42, -22, 9, 15, "#1c1410")).join("") + `</g>`;
  s += bl([[480, 1120], [620, 1080], [760, 1090], [820, 1140], [620, 1170]], "#e8e4cc", 0.8);   // foam under the keel
  s += rc(0, 0, W_, H_, "#c88a2a", 0.13) + crackle(W_, H_, 3);
  return s; }
function concert(o = {}) {   // 650 x 730
  let s = rc(0, 0, 650, 730, "#9a8a6a") + rc(40, 60, 170, 80, "#b8c4a0") + rc(430, 50, 120, 170, "#3a2e26") + rc(0, 0, 650, 8, "#7a6a4a", 0.6);
  for (let r = 0; r < 7; r++) for (let c = -2; c < 9; c++) { const y0 = 420 + r * r * 4.6 + r * 18, y1 = 420 + (r + 1) * (r + 1) * 4.6 + (r + 1) * 18, k0 = 1 + r * 0.12, k1 = 1 + (r + 1) * 0.12, x0 = 325 + (c * 90 - 270) * k0, x1 = 325 + ((c + 1) * 90 - 270) * k0, x0b = 325 + (c * 90 - 270) * k1, x1b = 325 + ((c + 1) * 90 - 270) * k1; s += `<path d="M${n(x0)},${n(y0)}L${n(x1)},${n(y0)}L${n(x1b)},${n(y1)}L${n(x0b)},${n(y1)}Z" fill="${(r + c) % 2 ? "#2a2a2a" : "#e8e4d8"}"/>`; }
  s += bl([[40, 300], [300, 280], [320, 360], [60, 380]], "#4a3020") + bl([[40, 300], [160, 160], [320, 140], [300, 280]], "#6a8a52") + rc(70, 380, 20, 80, "#3a2414") + rc(260, 380, 20, 80, "#3a2414");   // harpsichord, lid + landscape
  s += bl([[90, 300], [180, 300], [200, 480], [80, 480]], "#e8d8a0") + el(135, 270, 28, 32, "#e8b898") + bl([[120, 240], [160, 236], [170, 262], [120, 266]], "#6a4a30");   // the girl
  s += bl([[300, 330], [380, 330], [400, 560], [290, 560]], "#7a6a3a") + el(340, 300, 30, 34, "#4a3a28");   // the man, back to us
  s += bl([[460, 300], [540, 300], [560, 560], [450, 560]], "#d8d0b8") + el(500, 268, 28, 32, "#e8b898") + rc(430, 380, 50, 60, "#f2ecdc");   // the singer + sheet
  s += bl([[0, 560], [260, 540], [300, 700], [0, 730]], "#8a2a30") + bl([[20, 580], [230, 565], [260, 680], [20, 700]], "#2a3a7a", 0.55) + bl([[520, 560], [560, 560], [570, 720], [500, 720]], "#6a4a2a") + el(535, 570, 30, 40, "#7a5a32");
  return s + rc(0, 0, 650, 730, "#ffb060", 0.06); }
function selfPortrait(o = {}) {   // 730 x 890
  let s = rc(0, 0, 730, 890, "#3a2e1e") + el(520, 300, 300, 330, "#7a5a30", 0.35) + el(520, 300, 190, 220, "#9a7240", 0.3);
  s += bl([[130, 890], [180, 640], [360, 560], [560, 600], [640, 890]], "#1e1814");
  for (let i = 0; i < 7; i++) { const a = i / 6, x = 250 + a * 230, y = 690 + 80 * Math.sin(a * Math.PI); s += `<circle cx="${n(x)}" cy="${n(y)}" r="15" fill="#d8a840"/>` + glint(x - 4, y - 5, 4, "#fff2b0"); }   // the gold chain: an arc of 7 dots
  const idS = uid("sp"); s += `<defs><filter id="${idS}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9"/></filter></defs>`;
  s += bl([[210, 400], [250, 250], [380, 190], [510, 250], [530, 400], [470, 520], [300, 520]], "#e0b080") + `<g filter="url(#${idS})">` + bl([[455, 225], [510, 250], [530, 400], [470, 520], [445, 520], [458, 400]], "#a8774e") + `</g>` + `<path d="M452,225Q462,400 446,518" stroke="#8a5e3c" stroke-width="4" fill="none" opacity="0.4" filter="url(#${idS})"/>`;
  s += el(320, 370, 24, 12, "#3a2418", 0.8) + el(430, 372, 24, 12, "#2a1810", 0.85) + `<path d="M320,470q50,16 100,0" stroke="#7a4a30" stroke-width="7" fill="none"/>` + `<path d="M330,458q40,-10 80,0" stroke="#3a2418" stroke-width="8" fill="none"/>`;
  s += bl([[200, 260], [260, 120], [400, 90], [520, 160], [540, 260], [400, 200]], "#2a2018") + `<path d="M470,130q80,-110 40,-60q-40,20 -10,60" fill="#e8e0c8" stroke="#e8e0c8" stroke-width="10"/>`;
  return s + crackle(730, 890, 5, 14); }
function etching(o = {}) {   // 500 x 450 (0.1 mm px): sepia hatching on cream, an oval face under a soft cap; strokes in clusters, never rows
  let s = rc(0, 0, 500, 450, "#ece0c4"), d = ""; const cl = (cx, cy, n_, a, len, sd) => { for (let i = 0; i < n_; i++) { const x = cx + (h2(sd, i, 1) - 0.5) * 50, y = cy + (h2(sd, i, 2) - 0.5) * 40, l = len * (0.5 + h2(sd, i, 3)); d += `M${n(x)},${n(y)}l${n(Math.cos(a + (h2(sd, i, 4) - 0.5) * 0.5) * l)},${n(Math.sin(a + (h2(sd, i, 4) - 0.5) * 0.5) * l)}`; } };
  s += el(250, 250, 110, 140, "#e8d4b0"); cl(300, 260, 26, 1.0, 40, 1); cl(320, 320, 18, 0.7, 30, 2); cl(180, 190, 10, 2.2, 26, 3); cl(250, 120, 22, 0.3, 50, 4); cl(200, 360, 12, 1.4, 28, 5); cl(330, 200, 14, 1.9, 24, 6);
  s += `<path d="${d}" stroke="#3a2a1e" stroke-width="3" fill="none"/>` + bl([[130, 170], [180, 80], [300, 60], [380, 120], [370, 180], [250, 140]], "#2a1e16") + el(215, 235, 18, 12, "#fff") + el(290, 235, 18, 12, "#fff") + el(215, 235, 8, 8, "#2a1e16") + el(290, 235, 8, 8, "#2a1e16") + `<path d="M230,330q22,12 46,0" stroke="#3a2a1e" stroke-width="4" fill="none"/>`;
  return s; }
function flinck(o = {}) {   // 710 x 550
  let s = rc(0, 0, 710, 550, "#8a8a98") + bl([[0, 0], [420, 0], [380, 120], [200, 220], [0, 260]], "#e8b860") + bl([[300, 0], [710, 0], [710, 140], [520, 180], [360, 100]], "#7a7a8a") + bl([[0, 260], [200, 230], [420, 250], [710, 230], [710, 400], [0, 400]], "#a8a0b8", 0.8);
  s += bl([[0, 150], [60, 60], [150, 90], [190, 250], [120, 400], [0, 420]], "#2a3a2a") + bl([[30, 250], [90, 180], [160, 240], [150, 400], [0, 400]], "#1e2a1e");
  s += bl([[430, 400], [470, 330], [560, 320], [600, 400]], "#5a5248") + `<path d="M520,330L532,150L544,330Z" fill="#e8dcc0"/><path d="M526,330L532,180L538,330Z" fill="#fff2d0"/>`;
  s += rc(0, 400, 710, 150, "#5a6a8a") + `<path d="M180,400L330,360L400,400" stroke="#6a6a70" stroke-width="22" fill="none"/>` + rc(60, 420, 360, 30, "#c8a860", 0.45) + el(250, 352, 4, 5, "#1c1a28");
  return s; }
function manet(o = {}) {   // 260 x 340
  let s = rc(0, 0, 260, 340, "#d8dcc8") + rc(212, 20, 48, 280, "#2a2a30") + rc(0, 230, 260, 110, "#b8a888", 0.5);
  s += bl([[60, 340], [70, 200], [120, 170], [170, 200], [190, 340]], "#1e1e22") + el(138, 150, 24, 26, "#e8c8a8") + rc(108, 62, 60, 66, "#1e1e22") + rc(92, 124, 92, 10, "#1e1e22") + `<path d="M150,160q18,6 34,-2" stroke="#3a2a1e" stroke-width="5" fill="none"/>`;
  s += rc(10, 246, 240, 14, "#ece8e0") + el(130, 250, 120, 14, "#ece8e0") + bl([[170, 252], [184, 190], [206, 190], [210, 252]], "#e8a830") + rc(170, 190, 36, 12, "#fff4d0", 0.9);
  return s; }
function flag(o = {}) {   // 650 x 750 faded silk tricolour, gold laurel (no letters)
  let s = rc(0, 0, 217, 750, "#5a6a90") + rc(217, 0, 216, 750, "#e6d8b8") + rc(433, 0, 217, 750, "#a8584a");
  for (let i = 0; i < 26; i++) s += `<path d="M${n(h2(8, i, 1) * 650)},${n(h2(8, i, 2) * 750)}l${n((h2(8, i, 3) - 0.5) * 60)},${n((h2(8, i, 4) - 0.5) * 40)}" stroke="#fff" stroke-width="2" opacity="0.2"/>`;
  let lw = ""; for (let i = 0; i < 18; i++) { const a = 0.4 + i / 17 * 5.4, x = 325 + Math.cos(a) * 130, y = 375 + Math.sin(a) * 160; lw += el(x, y, 24, 11, "#c8a040", 1, a * 57.3 + 90); }
  s += lw + `<circle cx="325" cy="375" r="70" fill="none" stroke="#c8a040" stroke-width="8"/>` + [[50, 50], [600, 50], [50, 700], [600, 700]].map(([x, y]) => `<path d="M${x},${y - 20}L${x + 6},${y - 6}L${x + 20},${y - 6}L${x + 9},${y + 4}L${x + 13},${y + 20}L${x},${y + 10}L${x - 13},${y + 20}L${x - 9},${y + 4}L${x - 20},${y - 6}L${x - 6},${y - 6}Z" fill="#c8a040"/>`).join("");
  for (let i = 0; i < 40; i++) s += rc(648 + (i % 2), 10 + i * 18.4, 14 + h2(2, i) * 10, 3, "#c8a040");
  s += bl([[130, 320], [190, 300], [200, 360], [150, 380]], "#e6d8b8", 1) + `<path d="M138,326l50,-12M142,346l50,-10" stroke="#a8584a" stroke-width="3" opacity="0.9"/>` + `<path d="M470,560l40,30l-30,40z" fill="#1e2438" opacity="0.8"/><path d="M60,600l30,-50l40,30" stroke="#1e2438" stroke-width="6" fill="none"/>`;   // darned patch + tears
  return s; }
function poster(o = {}) {   // 600 x 850 board: cream paper, red band, THE STORM, a gold seal with ribbon tails (no letters)
  return rc(0, 0, 600, 850, "#ece0c4", 1) + rc(0, 0, 600, 80, "#b83228") + `<g transform="translate(75,130) scale(0.352)">${storm()}</g>` + `<g transform="translate(300,742)"><path d="M-30,10l-24,64l24,-16l12,18z" fill="#b83228"/><path d="M30,10l24,64l-24,-16l-12,18z" fill="#b83228"/>` + `<circle r="52" fill="#d8a840"/><circle r="42" fill="#e8c460"/><circle r="30" fill="none" stroke="#b88a2a" stroke-width="5"/></g>`; }
function eagle(o = {}) {   // the bronze eagle finial: origin = the base centre of the plinth, ~250 tall; snap 0..1
  const sn = clamp(o.snap ?? 0), tilt = ease(clamp(sn / 0.5)) * 15, fall = ease(clamp((sn - 0.5) / 0.5));
  let s = rc(-30, -30, 60, 30, "#8a6a2a") + el(0, -52, 22, 22, "#d8a840");
  const top = `<g transform="translate(${n(fall * 40)},${n(fall * 70)}) rotate(${n(tilt + fall * 55)} 0 -50)">` + bl([[-16, -60], [-26, -140], [-10, -210], [14, -214], [26, -150], [14, -60]], "#c8923a") + bl([[-18, -150], [-110, -230], [-130, -170], [-70, -120]], "#b88230") + bl([[18, -150], [110, -232], [128, -170], [70, -120]], "#d8a840") + bl([[0, -210], [24, -232], [42, -218], [24, -204]], "#c8923a") + `<path d="M40,-220l22,6l-22,6z" fill="#8a6a2a"/>` + glint(-44, -170, 8, "#fff2b0") + `</g>`;
  s += top;
  if (sn > 0.4) s += `<path d="M-14,-62l28,0l-4,-8l-8,8l-8,-8z" fill="#e8e0c8"/>` + [0, 1, 2].map((i) => `<path d="M${-30 + i * 28},${-70 + fall * 150 * (1 + i * 0.2)}l8,-4l-3,10z" fill="#e8c460" opacity="${n(1 - fall)}"/>`).join("");
  return s; }
// gilt frame kit: outer bevel #6a4a1a, carved ridge #c89a3a with leaf bumps every 6 cm, clusters at corners + long-side middles, bright inner sight edge
export function giltFrame(w, h, border, o = {}) {
  const Wf = w + 2 * border, Hf = h + 2 * border, torch = o.torch ?? null, moon = !!o.moon; let s = "";
  s += `<path d="M0,0H${Wf}V${Hf}H0Z M${border},${border}V${Hf - border}H${Wf - border}V${border}Z" fill="#6a4a1a" fill-rule="evenodd"/>`;
  const r = border * 0.18, m = border * 0.5;
  s += `<path d="M${r},${r}H${Wf - r}V${Hf - r}H${r}Z M${border - r},${border - r}V${Hf - border + r}H${Wf - border + r}V${border - r}Z" fill="#c89a3a" fill-rule="evenodd"/>`;
  const bump = (x, y, k) => el(x, y, border * 0.1 * k, border * 0.1 * k, h2(x | 0, y | 0) < 0.5 ? "#e0b84a" : "#8a6420");
  for (let x = border; x < Wf - border; x += 60) { s += bump(x, m, 1) + bump(x, Hf - m, 1); } for (let y = border; y < Hf - border; y += 60) { s += bump(m, y, 1) + bump(Wf - m, y, 1); }
  for (const [cx, cy] of [[m, m], [Wf - m, m], [m, Hf - m], [Wf - m, Hf - m], [Wf / 2, m], [Wf / 2, Hf - m], [m, Hf / 2], [Wf - m, Hf / 2]]) for (let i = 0; i < 5; i++) s += el(cx + Math.cos(i * 1.26) * border * 0.22, cy + Math.sin(i * 1.26) * border * 0.22, border * 0.13, border * 0.1, i % 2 ? "#e0b84a" : "#8a6420", 1, i * 72);
  s += `<path d="M${border - 3},${border - 3}V${Hf - border + 3}H${Wf - border + 3}V${border - 3}Z" fill="none" stroke="#e8c868" stroke-width="${n(Math.max(4, border * 0.06))}"/>`;
  if (torch) for (const [fx, fy] of torch) s += glint(fx * Wf, fy * Hf, 22, "#fff6dc");
  if (moon) s += `<path d="M0,${n(border * 0.4)}H${Wf}" stroke="#b8c4e0" stroke-width="${n(border * 0.14)}" opacity="0.55"/>`;
  return s; }
export const framed = (paint, w, h, border, o = {}) => giltFrame(w, h, border, o) + `<svg x="${border}" y="${border}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden">${o.empty ? emptyWindow(w, h, o) : paint}</svg>`;
// F11: an EMPTY frame shows the wall's damask through it, in register (same motif + scale as the wall pattern in dutch3: 50 cm tiles), 12 % darker, with a 30 px soft inner shadow at top + left.
// The frame's hollow window is transparent in the set (the wall is behind it); on the art sheet (o.bg) the same wall is painted in. reg = the wall mm of the window's top-left corner.
const damaskBg = (w, h, reg = [1760, 1450]) => { const id = uid("dk"); return rc(0, 0, w, h, "#5e2a36") + `<defs><pattern id="${id}" width="500" height="500" patternUnits="userSpaceOnUse" patternTransform="translate(${-reg[0]},${-reg[1]})"><g transform="scale(10)"><path d="M25,6c12,6,16,22,0,38c-16,-16,-12,-32,0,-38z" fill="#74404a"/><circle cx="25" cy="3" r="3" fill="#74404a"/></g></pattern></defs><rect width="${w}" height="${h}" fill="url(#${id})" opacity="0.5"/>`; };
const emptyInside = (w, h, o = {}) => { const id = uid("es"); return (o.bg ? damaskBg(w, h, o.reg) : "") + rc(0, 0, w, h, "#0a0610", 0.12) + `<defs><linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0610" stop-opacity="0.55"/><stop offset="1" stop-color="#0a0610" stop-opacity="0"/></linearGradient><linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0a0610" stop-opacity="0.55"/><stop offset="1" stop-color="#0a0610" stop-opacity="0"/></linearGradient></defs><rect width="${w}" height="30" fill="url(#${id}t)"/><rect width="30" height="${h}" fill="url(#${id}l)"/>`; };
const emptyWindow = (w, h, o) => emptyInside(w, h, { bg: 1, ...o }) + cutEdges(w, h, { ...o, inner: 1 });
// cut edges: ragged shreds of linen along all four inner edges (the painting was cut out): 35-70 mm wide, torn inner edge, dark painted slivers, 8-14 thick threads, two curls that `stir`. No stretcher, no bar.
export function cutEdges(w, h, o = {}) {
  const stir = o.stir ?? 0, t = o.t ?? 0, sw = stir * Math.sin(t * 5.0) * 6; let s = o.inner ? "" : emptyInside(w, h, o);
  const strip = (x0, y0, x1, y1, side, sd) => { const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len, nx = -uy * side, ny = ux * side; const top = [], bot = []; let d = 0, k0 = 0;
    for (let i = 0; d <= len + 1; i++) { const k = 35 + 35 * h2(sd, i, 5), jag = (h2(sd, i, 7) - 0.5) * 16; top.push([x0 + ux * d, y0 + uy * d]); bot.push([x0 + ux * d + nx * (k + jag), y0 + uy * d + ny * (k + jag)]); d += 40 + h2(sd, i, 3) * 50; k0 = k; }
    let r = `<path d="${tp(top.concat(bot.slice().reverse()))}" fill="#c8b48a"/>`;
    for (let i = 0; i < top.length - 1; i += 2) { const a = top[i], b = bot[i], c = bot[Math.min(bot.length - 1, i + 1)]; r += `<path d="${tp([[a[0] * 0.5 + b[0] * 0.5, a[1] * 0.5 + b[1] * 0.5], b, c])}" fill="${h2(sd, i, 9) < 0.5 ? "#3a4a3a" : "#5a3a22"}" opacity="0.85"/>`; }   // painted slivers on the cut edge
    r += `<path d="M${bot.map((q) => `${n(q[0])},${n(q[1])}`).join("L")}" fill="none" stroke="#a8946a" stroke-width="4" opacity="0.8"/>`;
    for (let i = 0; i < 3; i++) { const dd = (0.15 + 0.3 * i + 0.1 * h2(sd, i, 11)) * len, l = 70 + 70 * h2(sd, i, 12), bx0 = x0 + ux * dd + nx * 45, by0 = y0 + uy * dd + ny * 45, wob = (h2(sd, i, 13) - 0.5) * 16 + sw * 2;
      r += `<path d="M${n(bx0)},${n(by0)}q${n(nx * l * 0.5 + ux * wob * 0.5)},${n(ny * l * 0.5 + uy * wob * 0.5)} ${n(nx * l + ux * wob)},${n(ny * l + uy * wob)}" stroke="#c8b48a" stroke-width="${n(14 + 7 * h2(sd, i, 14))}" stroke-linecap="round" fill="none"/>`; }
    return `<g transform="rotate(${n(sw * side * 0.5)} ${n(x0)} ${n(y0)})">${r}</g>`; };
  s += strip(0, 0, w, 0, 1, 1) + strip(w, 0, w, h, 1, 2) + strip(w, h, 0, h, 1, 3) + strip(0, h, 0, 0, 1, 4);
  const curl = (x, y, a, sd) => `<g transform="translate(${n(x)},${n(y)}) rotate(${n(a + sw * 4)})"><path d="M0,-18C40,-50 120,-40 150,10C150,40 120,50 100,36C120,10 70,-4 0,22Z" fill="#c8b48a" stroke="#6a5a3a" stroke-width="4"/><path d="M0,22C60,0 118,10 100,36" fill="none" stroke="#3a4a3a" stroke-width="9" opacity="0.8"/></g>`;
  return s + curl(w * 0.62, 60, 20, 1) + curl(w - 55, h * 0.55, 100, 2); }
export function shards(cnt = 50, seed = 1, area = [0, 0, 600, 300]) {
  let s = ""; const [x0, y0, ww, hh] = area;
  for (let i = 0; i < cnt; i++) { const x = x0 + h2(seed, i, 1) * ww, y = y0 + h2(seed, i, 2) * hh, r = 10 + 110 * h2(seed, i, 3), a = h2(seed, i, 4) * 6.28, k = 3 + (i % 2), P = []; for (let j = 0; j < k; j++) { const aa = a + j / k * 6.28 + (h2(seed, i, 5 + j) - 0.5) * 0.7; P.push([x + Math.cos(aa) * r * (0.5 + h2(seed, i, 9 + j) * 0.7), y + Math.sin(aa) * r * 0.5 * (0.5 + h2(seed, i, 14 + j) * 0.7)]); }
    s += `<path d="${tp(P)}" fill="#cfe0e8" opacity="0.55" stroke="#3a4a6a" stroke-width="12" stroke-linejoin="round"/><path d="${tp(P)}" fill="none" stroke="#f4fbff" stroke-width="6" stroke-linejoin="round"/>`; if (i % 3 === 0) s += glint(x, y, 12 + r * 0.12, "#ffffff"); }
  for (let i = 0; i < 14; i++) s += `<circle cx="${n(x0 + h2(seed, i, 21) * ww)}" cy="${n(y0 + h2(seed, i, 22) * hh)}" r="2.2" fill="#f4fbff" opacity="0.7"/>`; return s; }
export const art = { giltFrame, framed, cutEdges, shards, storm, concert, selfPortrait, etching, flinck, manet, flag, poster, eagle, emptyFrame: (w, h, b, o = {}) => framed("", w, h, b, { empty: 1, ...o }) };
const concertPC = () => `<g transform="translate(330,330) rotate(4) scale(0.05)"><rect x="-8" y="-8" width="666" height="746" fill="#f6f0e0"/>${concert()}</g>`;
// ================================================================ flashlight kit (GH.torch): thieves COLD #e6eeff, guards + the museum WARM #fff0c4
export function maglite(o = {}) {   // 1990 D-cell Maglite, lying toward +x, origin = the grip point (the knurl centre, 80 mm from the tail); 1 px = 1 mm; on = lens lit
  const on = o.on ?? 1; let s = rc(-80, -25, 250, 50, "#1e1e24") + rc(-80, -25, 250, 12, "#34343c", 0.7) + rc(-30, -25, 70, 50, "#2a2a30");
  for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) s += `<path d="M${-28 + (h2(r, i, 1)) * 66},${-16 + r * 16 + (h2(r, i, 2) - 0.5) * 6}l${3 + h2(r, i, 3) * 3},${3}" stroke="#08080c" stroke-width="2"/>`;
  s += rc(170, -30, 20, 60, "#c8ccd4") + rc(186, -28, 30, 56, "#a8acb4") + `<ellipse cx="216" cy="0" rx="8" ry="26" fill="${on ? "#fff6dc" : "#3a3a44"}"/>` + rc(-86, -14, 8, 28, "#101014");
  return s + `<rect x="-80" y="-25" width="250" height="50" fill="none" stroke="#08080c" stroke-width="3"/>`; }
export function torch(K, from, dir, len, t, o = {}) {
  const warm = !!o.warm, col = o.col ?? (warm ? WARM : COLD), ang = o.ang ?? (warm ? 0.18 : 0.16), d = vnorm(dir); let s = beam3(K, from, d, len, ang, t, { col, k: o.k ?? 1, motes: warm ? 28 : 34, seed: o.seed ?? 1 });
  for (let i = 0; i < 8; i++) { const u = (h2(o.seed ?? 1, i, 1) + t * 0.1) % 1, r = Math.sqrt(h2(o.seed ?? 1, i, 2)) * Math.tan(ang * 0.5) * len * u, a = h2(o.seed ?? 1, i, 3) * 6.28, [su, sv] = perp(d), p = vadd(vadd(vadd(from, d, u * len), su, Math.cos(a) * r), sv, Math.sin(a) * r + 0.02 * t * 20 % 0.3), c = toCam(K, p); if (c[2] > 0.3) { const q = proj(K, p); s += `<circle cx="${n(q[0])}" cy="${n(q[1] - (t * 20) % 40)}" r="${n(clamp(0.004 * K.f3 / c[2], 3, 5))}" fill="#fffbe8" opacity="0.5"/>`; } }
  if (o.hit) { const [nr, dd] = o.hit, den = vdot(nr, d); if (Math.abs(den) > 0.05) { const sdist = (dd - vdot(nr, from)) / den; if (sdist > 0.2) { const P = vadd(from, d, sdist), r = Math.tan(ang) * sdist, [U, V] = perp(nr), near = vnorm(vsub(from, P)), Pc = vadd(P, vadd(near, nr, -vdot(near, nr)), r * 0.1);
    s += pool3(K, Pc, U, V, r, "#fff6dc", warm ? 0.5 : 0.55) + pool3(K, P, U, V, r * 0.15, "#1c1a28", 0.08, "") + (warm ? pool3(K, P, U, V, r * 1.0, "#ff9a3a", 0.12) : ""); } } }
  const lq = proj(K, from), cz = toCam(K, from);
  if (lq && cz[2] > 0.3) { const toC = vnorm(vsub(K.C, from)); if (vdot(d, toC) > Math.cos(15 * D2R)) { s += `<circle cx="${n(lq[0])}" cy="${n(lq[1])}" r="30" fill="#fffbe8"/>` + pool(lq[0], lq[1], 110, 110, col, 0.55); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + 0.4; s += `<path d="M${n(lq[0])},${n(lq[1])}L${n(lq[0] + Math.cos(a) * (140 + 80 * h2(i, 3)))},${n(lq[1] + Math.sin(a) * (140 + 80 * h2(i, 3)))}" stroke="${col}" stroke-width="2.2" opacity="0.6"/>`; } } }
  return s; }
// ================================================================ shell for the box rooms
function shell(K, Ls, B, C, o = {}) {
  let s = lit(K, Ls, [[B.x0, 0, B.z0], [B.x1, 0, B.z0], [B.x1, 0, B.z1], [B.x0, 0, B.z1]], [0, 1, 0], C.floor, 3000);
  if (!o.noCeil) s += lit(K, Ls, [[B.x0, B.h, B.z0], [B.x1, B.h, B.z0], [B.x1, B.h, B.z1], [B.x0, B.h, B.z1]], [0, -1, 0], C.ceil, 3001);
  for (const [ax, c, u0, u1, nr, col] of [["z", B.z0, B.x0, B.x1, [0, 0, 1], C.wz0], ["z", B.z1, B.x0, B.x1, [0, 0, -1], C.wz1], ["x", B.x0, B.z0, B.z1, [1, 0, 0], C.wx0], ["x", B.x1, B.z0, B.z1, [-1, 0, 0], C.wx1]]) if (col) s += lit(K, Ls, WQ(ax, c, u0, u1, 0, B.h), nr, col, 3010 + c);
  return s; }
const floorLines = (K, B, step, col, wpx = 1.2, op = 0.3, y = 0.002) => { const S = []; for (let x = B.x0; x <= B.x1 + 0.01; x += step) S.push([[x, y, B.z0], [x, y, B.z1]]); for (let z = B.z0; z <= B.z1 + 0.01; z += step) S.push([[B.x0, y, z], [B.x1, y, z]]); return segs3(K, S, col, wpx, op); };
// ================================================================ SET 3: BASEMENT
const BS = { x0: -3, x1: 3, z0: 0, z1: 5, h: 2.45 }, BULB = [0.80, 2.10, 4.20];   // the bulb hangs between the two taped men (Q1: GUARD at the low pipe [0.35, 4.55], GUARD2 at the bench leg [1.25, 4.10])
export function basement3(K, t, o = {}) {
  enter(); const behindZ = K.C[2] > 4.99, behindPipe = K.C[2] > 4.8, mor = !!o.morning, sw = o.sway ?? 0, a = sw * 6 * D2R * Math.sin(t * 1.3 * 2 * PI) * Math.exp(-t / 2) * 1.0, bp = [BULB[0] + 0.35 * Math.sin(a), BULB[1] - 0.35 * (1 - Math.cos(a)), BULB[2]], fl = 0.85 + 0.15 * h2(Math.floor(t * 12), 4);
  const Ls = [Lt("basement", bp, { R: 1.5, k: 1.7, hot: "#ffc070", gr: 420 }), Lt("basement", [-1.9, 0.5, 2.1], { R: 0.9, k: 0.35 * fl, hot: "#ff8a3a", gr: 160, glow: 0 }), Lt("basement", [-2.95, 1.95, 3.95], { R: 1.8, k: 0.35, hot: "#8fa6d8", gr: 200, glow: 0 }), Lt("basement", [1.5, 1.8, 2.4], { R: 3.2, k: 0.25, hot: "#cfe0ff", glow: 0 })];
  if (o.torch) Ls.push(Lt("basement", [2.2, 2.0, 1.2], { R: 2.4, k: 0.8, hot: COLD, gr: 300, glow: 0 }));
  if (mor) Ls.push(Lt("morning", [2.35, 2.3, 0.5], { R: 3.4, k: 1.0, hot: "#ffd890", gr: 360 }), Lt("morning", [0.5, 1.5, 2.5], { R: 4, k: 0.5, hot: "#fff0d8", glow: 0 }));
  let s = `<rect width="1080" height="1920" fill="#1e2436"/>` + shell(K, Ls, BS, { floor: "#5a5a78", ceil: "#5a4a50", wz0: "#8a5040", wz1: "#8a5040", wx0: "#8a5040", wx1: "#8a5040" }, { noCeil: false });
  const brick = (ax, c, u0, u1) => { const S = []; let r = 0; for (let y = 0; y < 2.45; y += 0.075, r++) { S.push([ax === "z" ? [u0, y, c] : [c, y, u0], ax === "z" ? [u1, y, c] : [c, y, u1]]); for (let u = u0 + (r % 2) * 0.11; u < u1; u += 0.22) S.push([ax === "z" ? [u, y, c] : [c, y, u], ax === "z" ? [u, y + 0.075, c] : [c, y + 0.075, u]]); } return segs3(K, S, "#4a2a26", 1.2, 0.4); };
  s += (behindZ ? "" : brick("z", 5, -3, 3)) + brick("x", -3, 0, 5) + brick("x", 3, 0, 5) + brick("z", 0, -3, 3);
  for (const [ax, c, u0, u1, nr] of [...(behindZ ? [] : [["z", 4.998, -3, 3, [0, 0, -1]]]), ["x", -2.998, 0, 5, [1, 0, 0]], ["x", 2.998, 0, 5, [-1, 0, 0]]]) { const P = []; for (let i = 0; i <= 12; i++) P.push([u0 + (u1 - u0) * i / 12, 1.0 + 0.2 * h2(i, c * 7, 2)]); const q = P3(K, [...P.map(([u, y]) => (ax === "z" ? [u, y, c] : [c, y, u])), ...[...P].reverse().map(([u]) => (ax === "z" ? [u, 0, c] : [c, 0, u]))]); if (q) s += `<path d="${tp(q)}" fill="#d8ccb0" opacity="0.22"/>`; }   // whitewash flaking to y ~1.2
  s += poly3(K, [[-2.2, 0.002, 2.4], [-0.6, 0.002, 2.1], [1.2, 0.002, 2.6], [2.2, 0.002, 3.4], [1.4, 0.002, 4.4], [-0.5, 0.002, 4.7], [-2.0, 0.002, 4.0]], "#1c2038", 0.4) + poly3(K, circ3([-0.7, 0.003, 3.4], [1, 0, 0], [0, 0, 1], 0.55, 16, 0.32), "#5a78b8", 0.5) + poly3(K, circ3([-0.8, 0.004, 3.34], [1, 0, 0], [0, 0, 1], 0.22, 12, 0.1), "#cfe4ff", 0.45) + poly3(K, circ3([0.9, 0.003, 3.0], [1, 0, 0], [0, 0, 1], 0.2, 14), "#0c0e14", 0.95) + segs3(K, Array.from({ length: 5 }, (_, i) => [[0.9 - 0.16 + i * 0.08, 0.005, 2.88], [0.9 - 0.16 + i * 0.08, 0.005, 3.12]]), "#5a5e68", 3, 0.9) + poly3(K, circ3([BULB[0], 0.004, BULB[2] - 0.1], [1, 0, 0], [0, 0, 1], 0.9, 16, 0.6), "#ffc070", 0.22);
  for (let x = -2.95; x < 3; x += 0.4) s += bx(K, Ls, [x - 0.025, 2.25, 0], [x + 0.025, 2.45, 5], "#4a3624", 3100 + Math.round(x * 10), { w: 1.6 });
  for (let i = 0; i < 14; i++) s += poly3(K, [[-3 + i * 0.4 + 0.13, 2.451, 0], [-3 + i * 0.4 + 0.15, 2.451, 5], [-3 + i * 0.4 + 0.15, 2.451, 4.8], [-3 + i * 0.4 + 0.13, 2.451, 0.2]], "#101c26", 0.0);
  const S = bin(K);
  // steam pipes: the lagged main with two red rings, the riser, THE LOW RETURN PIPE (bare cast iron, rust), hangers that rattle, the gate valve, the leaking flange + the drip into a rusty coffee can
  S.add([0, 2.1, 4.6], cylA(K, Ls, [-3, 2.1, 4.6], [1, 0, 0], 0.075, 6, "#d8d2c4", 3200) + [-1.9, 1.3].map((x, i) => cylA(K, Ls, [x, 2.1, 4.6], [1, 0, 0], 0.08, 0.04, "#b83228", 3201 + i)).join("") + [-2.4, -1.0, 0.4, 1.8, 2.5].map((x, i) => cylA(K, Ls, [x, 2.1, 4.6], [1, 0, 0], 0.08, 0.02, "#8a8478", 3210 + i)).join(""), 0.4);
  S.add([-1.4, 1.0, 4.75], cylA(K, Ls, [-1.4, 0, 4.75], [0, 1, 0], 0.07, 2.1, "#d8d2c4", 3220), 0.3);
  const rat = o.rattle ?? 0, jit = (i) => rat * 0.012 * Math.sin(t * 60 + i * 2) * 1, hj = o.hanger ?? 0, jh = (i) => hj * 0.03 * Math.max(0, Math.sin(t * 22 + i)) * Math.exp(-t * 2.5);
  if (!behindPipe) S.add([-1, 0.42, 4.84], cylA(K, Ls, [-2.8, 0.42, 4.84], [1, 0, 0], 0.0375, 3.4, "#4a4a52", 3230) + [-2.0, -0.9, 0.3].map((x, i) => rodI(K, [x, 0.42 + jh(i), 4.9], [x, 0.9, 4.99], 0.02, "#2a2a30")).join("") + poly3(K, circ3([-1.6, 0.42, 4.8], [1, 0, 0], [0, 1, 0], 0.05, 6, 0.04), "#8a4a2a", 0.7) + cylA(K, Ls, [0.1, 0.5, 4.84], [0, 1, 0], 0.09, 0.012, "#c82a2a", 3231) + rodI(K, [0.1, 0.42, 4.84], [0.1, 0.5, 4.84], 0.02, "#2a2a30"), 0.4);
  { const ph = (t / 0.9) % 1, dy = 2.02 - 1.9 * ph * ph; S.add([-0.85, 1.0, 4.5], poly3(K, circ3([-0.85, 2.02, 4.6], [1, 0, 0], [0, 1, 0], 0.06, 8, 0.03), "#6a6e78", 1) + rod(K, [-0.85, dy, 4.55], [-0.85, dy - 0.07, 4.55], 0.006, "#cfe4ff", { op: 0.8 }) + cylA(K, Ls, [-0.85, 0, 4.45], [0, 1, 0], 0.07, 0.14, "#c8a02a", 3240, { cap: "#3a2a1a" }) + cylA(K, Ls, [-0.85, 0.06, 4.45], [0, 1, 0], 0.071, 0.025, "#1c1a22", 3241, { cap: "#1c1a22" }) + poly3(K, circ3([-0.85, 0.135, 4.45], [1, 0, 0], [0, 0, 1], 0.045 + 0.02 * ((t / 0.9) % 1), 12), "#cfe4ff", 0.35 * (1 - ((t / 0.9) % 1)) ), 0.4); }
  // workbench, vise, clamp lamp (OFF), can of screws, the screwdriver (rattles), the pegboard with one tool outline EMPTY, a shelf with paint cans + a fuse box
  const bench = [[1.05, 4.25], [2.55, 4.25], [1.05, 4.9], [2.55, 4.9]];
  S.add([1.8, 0.9, 4.6], bx(K, Ls, [1.0, 0.86, 4.2], [2.6, 0.90, 4.95], "#c8a066", 3300, { grain: "top" }) + bench.map(([x, z], i) => bx(K, Ls, [x - 0.025, 0, z - 0.025], [x + 0.025, 0.86, z + 0.025], "#4a4a52", 3301 + i)).join("") + bx(K, Ls, [0.95, 0.9, 4.3], [1.12, 1.0, 4.5], "#3a3a44", 3310) + rodI(K, [1.03, 0.97, 4.3], [1.03, 0.97, 4.14], 0.02, "#6a6e78"), 0.2);
  S.add([2.3, 0.95, 4.4], rodI(K, [2.4, 0.9, 4.5], [2.2, 1.2, 4.6], 0.02, "#6a6e78") + cylA(K, Ls, [2.2, 1.2, 4.6], [0, -0.3, 0.9], 0.07, 0.1, "#a8acb4", 3320) + cylA(K, Ls, [1.7, 0.9, 4.7], [0, 1, 0], 0.05, 0.1, "#c8a02a", 3321) + rodI(K, [1.75 + jit(3) * 3, 0.905, 4.24], [1.45, 0.905, 4.28], 0.014, "#c82a2a"), 0.3);
  if (!behindZ) s += onWall(K, "z", 4.99, 1.0, 1.9, 0.0016, () => pegboard({ seed: 54100 }) + `<path d="M300,280l120,-40l12,24l-110,50z" fill="none" stroke="#3a2a1e" stroke-width="6" stroke-dasharray="14 8" opacity="0.7"/>`, { nr: [0, 0, -1] });
  if (!behindZ) s += bx(K, Ls, [-1.2, 1.5, 4.9], [-0.2, 1.53, 5.0], "#6a4a2a", 3330) + onWall(K, "z", 4.99, -1.1, 1.78, 0.0009, () => [0, 1, 2, 3].map((i) => `<g transform="translate(${i * 170},0)">${paintCan({ seed: 477 + i })}</g>`).join(""), { nr: [0, 0, -1] }) + bx(K, Ls, [-0.1, 1.2, 4.88], [0.3, 1.6, 4.99], "#7a7e84", 3331);
  // boiler: cast-iron sections, green-black with rust; burner door facing +x with a glowing sight glass; gauge (ticks, a needle); flue; sand bucket
  S.add([-2.4, 0.8, 2.1], bx(K, Ls, [-3.0, 0, 1.2], [-1.9, 1.6, 3.0], "#2e3a34", 3400) + [0, 1, 2, 3, 4].map((i) => rc(0, 0, 0, 0, "#000") && bx(K, Ls, [-2.05, 0.1, 1.25 + i * 0.35], [-1.9, 1.5, 1.4 + i * 0.35], "#344038", 3401 + i, { w: 1.6 })).join("") + cylA(K, Ls, [-2.5, 1.6, 2.0], [0, 1, 0], 0.08, 0.85, "#3a3a44", 3410) + cylA(K, Ls, [-1.6, 0, 3.4], [0, 1, 0], 0.13, 0.28, "#b83228", 3411, { cap: "#c8a060" }), 0.3);
  s += onPlane(K, [-1.895, 0.5, 2.15], [0, 0, -1], [0, -1, 0], 0.001, () => { const id = uid("sg"); return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#ffd890"/><stop offset="0.5" stop-color="#ff8a3a"/><stop offset="1" stop-color="#8a2a10"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#${id})" stroke="#1c1a28" stroke-width="5"/>`; }, { nr: [1, 0, 0], op: 0.4 + 0.6 * fl }) + glowPx(K, [-1.9, 0.45, 2.1], 120, "#ff8a3a", 0.5 * fl) + onPlane(K, [-1.895, 1.43, 1.68], [0, 0, -1], [0, -1, 0], 0.001, () => `<circle cx="80" cy="80" r="80" fill="#e8e0d0" stroke="#1c1a28" stroke-width="5"/><path d="M80,80L40,44" stroke="#b83228" stroke-width="7"/>` + Array.from({ length: 9 }, (_, i) => `<path d="M${80 + Math.cos(2.4 + i * 0.6) * 62},${80 + Math.sin(2.4 + i * 0.6) * 62}l${Math.cos(2.4 + i * 0.6) * 12},${Math.sin(2.4 + i * 0.6) * 12}" stroke="#1c1a28" stroke-width="3"/>`).join(""), { nr: [1, 0, 0] });
  // the caged bulb on its cord: the warm practical (sways)
  s += S.out() + rodI(K, [BULB[0], 2.25, BULB[2]], bp, 0.008, "#16161c") + glowPx(K, bp, 90, "#ffc070", 0.7) + bulb(K, bp, 0.035, "#fff2c0") + R.ink3(K, circ3(bp, [1, 0, 0], [0, 1, 0], 0.05, 10), { w: 2, col: "#3a3a44" }) + R.ink3(K, circ3(bp, [0, 0, 1], [0, 1, 0], 0.05, 10), { w: 2, col: "#3a3a44" });
  // window well on the left wall (frosted, three bars, a cold patch) + the stairs (13 risers) with a handrail, the top door, and the stack of old empty frames
  s += poly3(K, WQ("x", -2.995, 3.5, 4.4, 1.75, 2.15), mor ? "#c8d4e0" : "#8aa0b8", 0.9) + [0, 1, 2].map((i) => rodI(K, [-2.99, 1.75, 3.65 + i * 0.3], [-2.99, 2.15, 3.65 + i * 0.3], 0.02, "#2a2a30")).join("") + (mor ? "" : poly3(K, [[-3, 0.002, 3.0], [-1.8, 0.002, 2.6], [-1.6, 0.002, 3.3], [-3, 0.002, 4.0]], "#8fa6d8", 0.3));
  for (let i = 0; i < 13; i++) { const zf = 2.9 - (i + 1) * 0.22; s += bx(K, Ls, [1.9, 0, zf], [2.8, 0.19 * (i + 1), zf + 0.22], "#7a5a38", 3500 + i, { w: 1.6, cols: { top: "#9a7a52" } }); }
  s += rodI(K, [1.88, 0.95, 2.9], [1.88, 3.0, 0.1], 0.05, "#8a6a42") + [0, 1, 2, 3, 4].map((i) => rodI(K, [1.88, 0.2 + 0.19 * i * 2.6, 2.7 - i * 0.55], [1.88, 0.9 + 0.19 * i * 2.6, 2.7 - i * 0.55], 0.04, "#6a4a2a")).join("");
  const td = o.topDoor ?? (mor ? 1 : 0); s += poly3(K, WQ("z", 0.01, 1.9, 2.8, 2.45, 4.4), td > 0.5 ? "#fff0d0" : "#6a4a2a", 1);
  if (td > 0.5 || o.torch) { const col = o.torch ? "#e6eeff" : "#ffd890"; s += shaft([...[[2.0, 3.0], [2.8, 3.0]].map(([x, y]) => proj(K, [x, y, 0.1])).filter(Boolean), ...[[2.9, 0.1], [1.9, 0.1]].map(([x, y]) => proj(K, [x, y, 3.0])).filter(Boolean)], 0.35); }
  for (let i = 0; i < 5; i++) s += bx(K, Ls, [2.88 - i * 0.04, 0, 3.4 + i * 0.12], [2.93 - i * 0.04, 1.0 - i * 0.04, 3.6 + i * 0.12], i % 2 ? "#8a7a4a" : "#6a5a3a", 3600 + i, { w: 1.6 });
  if (o.torch) s += torch(K, [2.35, 2.4, 0.2], [-0.4, -0.6, 1.0], 4.5, t, { seed: 5, hit: [[0, 1, 0], 0.02] });
  if (o.mTorch) s += torch(K, [2.30, 1.45, 2.80], [-2.0, -0.95, 1.75], 3.2, t, { warm: 1, seed: 8 });   // 33a: MORNING's warm beam lands on GUARD
  if (o.glare) s += torch(K, [0.62, 1.30, 3.50], [0, -0.05, 1], 2.5, t, { seed: 11 });   // 30: the cops' torches burn into the lens
  s += pool3(K, [BULB[0], 0.002, BULB[2]], [1, 0, 0], [0, 0, 1], 1.6, "#ffc070", 0.3);
  if (o.dust) for (let i = 0; i < 3; i++) s += R.dustFall(K, t, [1.0 + i * 0.4, 2.44, 4.2 - i * 0.2], { amt: 0.9, len: 1.4, seed: 7 + i, col: "#f6e2b8" });
  s += marks(K, o.marks) + grade(K, Ls, mor ? "morning" : "basement", o.amt ?? (mor ? 0.45 : 0.66), [[[0.8, 0.9, 4.3], 1.2, 0.5]]);
  return leave(s);
}
// ================================================================ SET 2: STREET (outside the side door; facade = the plane z = 0, outside z < 0)
export function street3(K, t, o = {}) {
  enter(); const Ls = [Lt("street", [3.4, 4.0, -2.3], { R: 7.0, k: 1.5, hot: "#e8f2ff", gr: 460 }), Lt("street", [0.4, 4.0, -9.5], { R: 7.0, k: 1.0, hot: "#e8f2ff", gr: 300, glow: 0 }), Lt("street", [0, 2.45, -0.4], { R: 2.4, k: 1.0, hot: "#ffcf7a", gr: 360 }), Lt("street", [-3, 3, -5], { R: 9, k: 0.8, hot: "#cfe4ff", glow: 0 })];
  const go = o.go ?? 0, hatch = o.hatch ?? 0;
  let s = `<rect width="1080" height="1920" fill="#1a2846"/>`;
  s += lit(K, Ls, [[-14, 0, -2.6], [8, 0, -2.6], [8, 0, 0], [-14, 0, 0]], [0, 1, 0], "#5a3a40", 4000) + lit(K, Ls, [[-14, 0, -10], [8, 0, -10], [8, 0, -2.6], [-14, 0, -2.6]], [0, 1, 0], "#2a3446", 4001);
  { const Sg = []; for (let z = -2.6; z < 0; z += 0.12) Sg.push([[-14, 0.002, z], [8, 0.002, z]]); for (let x = -14; x < 8; x += 0.24) Sg.push([[x, 0.002, -2.6], [x, 0.002, 0]]); s += segs3(K, Sg, "#2e1c24", 1.2, 0.4); }
  s += bx(K, Ls, [-14, 0, -2.75], [8, 0.15, -2.6], "#8a8a98", 4002, { w: 1.6 });
  for (const [px, pz, rr] of [[0.2, -1.2, 0.5], [-1.8, -0.8, 0.4], [2.2, -1.9, 0.35]]) s += poly3(K, circ3([px, 0.004, pz], [1, 0, 0], [0, 0, 1], rr, 14, rr * 0.5), "#6a86b0", 0.5) + (rr > 0.38 ? segs3(K, [0, 1, 2, 3].map((i) => [[px - rr * 0.3 + i * 0.06, 0.005, pz - 0.06 + i * 0.04], [px + rr * 0.3 + i * 0.05, 0.005, pz - 0.06 + i * 0.04]]), "#e8f2ff", 3, 0.5) : "");
  // road: long vertical reflection streaks under each light, a storm drain
  for (const lx of [3.4, 0.4]) for (let i = 0; i < 7; i++) s += poly3(K, [[lx - 0.05 + (i - 3) * 0.1, 0.003, -10], [lx + 0.05 + (i - 3) * 0.1, 0.003, -10], [lx + 0.04 + (i - 3) * 0.1, 0.003, -2.7], [lx - 0.04 + (i - 3) * 0.1, 0.003, -2.7]], "#cfe4ff", 0.12 + 0.05 * h2(i, lx));
  s += bx(K, Ls, [1.1, 0, -4.5], [1.4, 0.004, -3.9], "#14181c", 4003, { w: 1.4 }) + segs3(K, Array.from({ length: 5 }, (_, i) => [[1.12 + i * 0.06, 0.006, -4.5], [1.12 + i * 0.06, 0.006, -3.9]]), "#6a6e78", 2, 0.6);
  s += segs3(K, Array.from({ length: 22 }, (_, i) => [[-14 + i * 1.0, 0.003, -6.2], [-14 + i * 1.0 + 0.55, 0.003, -6.2]]), "#e8e0c0", 4, 0.4) + poly3(K, circ3([-4.5, 0.003, -5.0], [1, 0, 0], [0, 0, 1], 0.4, 14, 0.4), "#14181c", 0.8) + poly3(K, [[-14, 0.003, -5.4], [8, 0.003, -5.2], [8, 0.003, -4.9], [-14, 0.003, -5.1]], "#cfe4ff", 0.1) + poly3(K, [[-14, 0.003, -8.2], [8, 0.003, -8.0], [8, 0.003, -7.7], [-14, 0.003, -7.9]], "#6a86b0", 0.18) + segs3(K, Array.from({ length: 16 }, (_, i) => [[-14 + i * 1.4, 0.003, -2.7], [-14 + i * 1.4 + 0.02, 0.003, -2.6]]), "#1c1a28", 3, 0.5);
  // the far side: iron fence, bare trees (ink silhouettes), a mist band, a far window with a garland
  s += segs3(K, Array.from({ length: 60 }, (_, i) => [[-14 + i * 0.4, 0, -11], [-14 + i * 0.4, 1.0, -11]]), "#1c1a28", 2.2, 0.9) + segs3(K, [[[-14, 0.9, -11], [8, 0.9, -11]]], "#1c1a28", 3, 0.9);
  for (let i = 0; i < 7; i++) { const x = -12 + i * 3.1, b = [x, 0, -11.8]; for (let j = 0; j < 6; j++) { const a = h2(i, j, 3) * 1.4 - 0.7, top = [x + a * 2.4, 3.2 + 2 * h2(i, j, 4), -11.8]; s += rod(K, vadd(b, [0, 0.8 * j * 0.4, 0]), top, 0.07 - j * 0.008, "#16161e", { min: 2 }); } }
  s += poly3(K, WQ("z", -11.5, -14, 8, 0.5, 1.6), "#8aa0c0", 0.35) + poly3(K, WQ("z", -11.4, -2, 2, 2.0, 3.6), "#2a2a44", 1) + poly3(K, WQ("z", -11.39, -1.6, -0.6, 2.4, 3.2), "#e8b050", 0.8);
  // facade: brick in Flemish bond, a granite surround, the door (a green steel leaf), the verdigris hood, the caged bulb
  s += lit(K, Ls, WQ("z", 0, -14, 8, 0, 6), [0, 0, -1], "#6a4a48", 4010); { const Sg = []; let r = 0; for (let y = 0; y < 6; y += 0.075, r++) { Sg.push([[-14, y, -0.001], [8, y, -0.001]]); for (let x = -14 + (r % 2) * 0.11; x < 8; x += 0.22) Sg.push([[x, y, -0.001], [x, y + 0.075, -0.001]]); } s += segs3(K, Sg, "#2e1c24", 1.1, 0.35); }
  s += bx(K, Ls, [-0.68, 0, -0.08], [-0.5, 2.4, 0], "#8a8678", 4020) + bx(K, Ls, [0.5, 0, -0.08], [0.68, 2.4, 0], "#8a8678", 4021) + bx(K, Ls, [-0.68, 2.2, -0.08], [0.68, 2.4, 0], "#8a8678", 4022);
  { const dA = o.doorA ?? 0;   // FIX-D1 12 (28b): o.doorA = the door leaf's opening in degrees (0 closed, flat on the facade); open it swings out into the street about its left hinge, the doorway behind it dark
    if (dA > 0.5) { const an = dA * D2R, hg = [-0.5, 0, -0.01], en = [-0.5 + Math.cos(an), 0, -0.01 - Math.sin(an)], wq = (a0, a1, h0, h1) => [[hg[0] + (en[0] - hg[0]) * a0, h0, hg[2] + (en[2] - hg[2]) * a0], [hg[0] + (en[0] - hg[0]) * a1, h0, hg[2] + (en[2] - hg[2]) * a1], [hg[0] + (en[0] - hg[0]) * a1, h1, hg[2] + (en[2] - hg[2]) * a1], [hg[0] + (en[0] - hg[0]) * a0, h1, hg[2] + (en[2] - hg[2]) * a0]];
      s += poly3(K, WQ("z", -0.009, -0.5, 0.5, 0, 2.15), "#0c1018", 1) + poly3(K, wq(0, 1, 0, 2.15), "#2f5a4e", 1) + poly3(K, wq(0.2, 0.8, 1.25, 1.85), "#e8b050", 0.55) + R.ink3(K, [hg, [hg[0], 2.15, hg[2]], [en[0], 2.15, en[2]], en], { w: 3, col: "#1c1a28"}); }
    else s += poly3(K, WQ("z", -0.01, -0.5, 0.5, 0, 2.15), "#2f5a4e", 1) + poly3(K, WQ("z", -0.012, -0.3, 0.3, 1.25, 1.85), "#e8b050", 0.55); }
  s += rod(K, [0.38, 0.85, -0.04], [0.38, 1.25, -0.04], 0.025, "#b8bcc4") + bx(K, Ls, [-0.2, 0, -0.01], [0.2, 0.01, 0], "#8a8678", 4023);
  s += poly3(K, [[-0.6, 2.4, 0], [0.6, 2.4, 0], [0.5, 2.55, -0.4], [-0.5, 2.55, -0.4]], "#4a7a6a", 1) + poly3(K, [[-0.6, 2.4, 0], [-0.5, 2.55, -0.4], [-0.5, 2.5, -0.4], [-0.6, 2.35, 0]], "#2a4a3e", 1);
  s += rodI(K, [0, 2.45, 0], [0, 2.45, -0.12], 0.03, "#2a2a32") + glowPx(K, [0, 2.45, -0.12], 150, "#ffcf7a", 0.7) + bulb(K, [0, 2.4, -0.14], 0.045, "#fff2c0") + R.ink3(K, circ3([0, 2.4, -0.14], [1, 0, 0], [0, 1, 0], 0.07, 10), { w: 2, col: "#3a3a44" });
  s += pool3(K, [0, 0.004, -1.0], [1, 0, 0], [0, 0, 1], 1.6, "#ffcf7a", 0.3);
  // Boston lamp posts (cast-iron fluted base, a slim shaft, four-pane lantern head, cold mercury light), a parking meter (red flag), the party hat + paper cup in the gutter
  const post = (x, z, lamp = true) => rodI(K, [x, 0, z], [x, 0.9, z], 0.2, "#2a2a32") + rodI(K, [x, 0.9, z], [x, 4.0, z], 0.08, "#2a2a32") + bx(K, Ls, [x - 0.17, 4.0, z - 0.17], [x + 0.17, 4.35, z + 0.17], "#e8f2ff", 4100 + Math.round(x * 3), { flat: 1 }) + bx(K, Ls, [x - 0.2, 4.35, z - 0.2], [x + 0.2, 4.4, z + 0.2], "#1c1a28", 4101 + Math.round(x)) + glowPx(K, [x, 4.2, z], 160, "#e8f2ff", 0.8);
  s += post(3.4, -2.3) + post(0.4, -9.5);
  s += rodI(K, [1.8, 0, -2.45], [1.8, 1.25, -2.45], 0.05, "#5a5e68") + bx(K, Ls, [1.7, 1.25, -2.52], [1.9, 1.45, -2.38], "#7a7e88", 4110) + bx(K, Ls, [1.9, 1.35, -2.46], [1.98, 1.41, -2.44], "#c82a2a", 4111);
  s += poly3(K, [[-0.8, 0.01, -2.62], [-0.65, 0.01, -2.6], [-0.7, 0.12, -2.61]], "#3a9a4a", 1) + poly3(K, circ3([-1.1, 0.012, -2.58], [1, 0, 0], [0, 0, 1], 0.045, 8, 0.03), "#e8e0c8", 0.9);
  // the hatchback (early-80s, maroon): a profile extruded to hw 0.82; wheels; tail lights + red streaks; hatch door on two struts; go + exhaust
  const prof = [[0, 0.36], [0, 0.98], [0.08, 1.06], [0.55, 1.33], [1.95, 1.36], [2.50, 1.02], [3.85, 0.90], [3.95, 0.75], [3.95, 0.36]], gx = go ? -14 * ease(go) * 0.86 : 0, rearX = -0.22 + (go ? gx : 0) * 1;
  const cp = (u, v, side) => [rearX - u, v, -3.5 + side * 0.82];   // nose toward -x: u runs from the rear toward -x
  const carD = prof.map(([u, v]) => cp(u + 0, v, 0)).map((p) => toCam(K, p)[2]).reduce((a, b) => a + b, 0) / prof.length;
  { const near = vdot([0, 0, 1], vsub(K.C, [0, 0, -3.5])) > 0 ? 1 : -1, hw = 0.82; let c = ""; const side = (sd) => polyFlat(K, prof.map(([u, v]) => cp(u, v, sd)), "#5e2a30", 4200 + sd, { w: 2.6 });
    c += side(-1) + side(1) + polyFlat(K, [cp(0, 0.98, -1), cp(0.08, 1.06, -1), cp(0.08, 1.06, 1), cp(0, 0.98, 1)], "#4a2028", 4203) + polyFlat(K, [cp(0.08, 1.06, -1), cp(0.55, 1.33, -1), cp(0.55, 1.33, 1), cp(0.08, 1.06, 1)], hatch > 0.5 ? "#101c26" : "#3a4a68", 4204) + polyFlat(K, [cp(0.55, 1.33, -1), cp(1.95, 1.36, -1), cp(1.95, 1.36, 1), cp(0.55, 1.33, 1)], "#6a2e36", 4205);
    c += polyFlat(K, [cp(0, 0.36, -1), cp(0, 0.98, -1), cp(0, 0.98, 1), cp(0, 0.36, 1)], "#4a2028", 4206) + polyFlat(K, [cp(0, 0.36, -1), cp(0, 0.5, -1), cp(0, 0.5, 1), cp(0, 0.36, 1)], "#16161c", 4207);
    for (const sd of [-1, 1]) for (const [tu, tz] of [[0.15, 0]]) { const a0 = cp(0, 0.88, sd * 0.97), tl = [cp(-0.02, 0.9, sd * 0.84), cp(-0.02, 0.9, sd * 0.69), cp(-0.02, 0.82, sd * 0.69), cp(-0.02, 0.82, sd * 0.84)]; c += polyFlat(K, tl, "#ff3a2a", 4208 + sd) + glowPx(K, cp(0, 0.86, sd * 0.76), 60, "#ff3a2a", 0.8) + (go < 1 ? poly3(K, [[rearX - 0.0 + 0.0, 0.003, -3.5 + sd * 0.76 - 0.04], [rearX + 0.02, 0.003, -3.5 + sd * 0.76 + 0.04], [rearX + 0.02 + 3.0, 0.003, -3.5 + sd * 0.76 + 0.04], [rearX + 3.0, 0.003, -3.5 + sd * 0.76 - 0.04]], "#ff3a2a", 0.3) : ""); }
    for (const u of [0.65, 3.25]) for (const sd of [-1, 1]) c += poly3(K, circ3(cp(u, 0.29, sd), [1, 0, 0], [0, 1, 0], 0.29, 14), "#14141a", 1) + poly3(K, circ3(cp(u, 0.29, sd), [1, 0, 0], [0, 1, 0], 0.15, 10), "#6a6e78", 1);
    if (hatch > 0.02) { const a = hatch * 85 * D2R, H0 = cp(0.55, 1.33, 0); c += polyFlat(K, [cp(0.08, 1.06, -0.8), cp(0.55, 1.33, -0.8), cp(0.55, 1.33, 0.8), cp(0.08, 1.06, 0.8)].map((p) => p), "#101c26", 4220) + poly3(K, [cp(0.1, 0.99, -0.78), cp(0.1, 0.99, 0.78), cp(0.5, 0.99, 0.78), cp(0.5, 0.99, -0.78)], "#a8a090", 0.7); const th = a; const tipv = [Math.cos(th) * 0.6, Math.sin(th) * 0.6, 0]; c += polyFlat(K, [vadd(H0, [0, 0, -0.8]), vadd(H0, [0, 0, 0.8]), vadd(vadd(H0, tipv), [0, 0, 0.8]), vadd(vadd(H0, tipv), [0, 0, -0.8])], "#5e2a30", 4221) + polyFlat(K, [vadd(vadd(H0, tipv, 0.15), [0, 0, -0.65]), vadd(vadd(H0, tipv, 0.15), [0, 0, 0.65]), vadd(vadd(H0, tipv, 0.8), [0, 0, 0.6]), vadd(vadd(H0, tipv, 0.8), [0, 0, -0.6])], "#101c26", 4222, { line: false }); }
    s += c; }
  // F13: the hatchback from its side profile: GLASS (a side window row + a rear hatch pane with a reflection), door seams + a handle, wheels sitting in black arches, two RECTANGULAR tail lights with 200-300 px red streaks, a puddle with the lamp's reflection
  { const sdv = K.C[2] > -3.5 ? 1 : -1, cs = (u, v) => cp(u, v, sdv); let c = "";
    c += polyFlat(K, [cs(0.62, 1.07), cs(0.72, 1.27), cs(1.95, 1.30), cs(2.35, 1.03)], "#24344e", 4240, { w: 2.2 }) + polyFlat(K, [cs(0.8, 1.09), cs(0.86, 1.2), cs(1.2, 1.22), cs(1.1, 1.09)], "#6a86b0", 4241, { line: false }) + R.ink3(K, [cs(1.45, 1.03), cs(1.45, 1.30)], { w: 2.4, col: "#1c1a28" }) + R.ink3(K, [cs(2.2, 0.62), cs(2.2, 1.03)], { w: 2.4, col: "#1c1a28" }) + R.ink3(K, [cs(1.15, 0.78), cs(1.35, 0.78)], { w: 3.2, col: "#c8ccd4" });
    for (const u of [0.65, 3.25]) c += poly3(K, circ3(cp(u, 0.29, sdv), [1, 0, 0], [0, 1, 0], 0.37, 16), "#06060a", 1);
    // FIX-D1 9: glass with the two shapes inside (a head + shoulders each, driver and passenger) in the side window and the hatch glass, wheel arches (a dark lip over each wheel), the headlights lit with a warm beam on the road ahead
    for (const u of [0.65, 3.25]) c += poly3(K, circ3(cp(u, 0.29, sdv), [1, 0, 0], [0, 1, 0], 0.42, 16, 0.5), "#0c0c12", 1);
    { const nx = rearX - 3.95; for (const sd of [-1, 1]) { const zc = -3.5 + sd * 0.55; c += (K.C[0] < nx ? polyFlat(K, [[nx - 0.01, 0.6, zc - 0.14], [nx - 0.01, 0.6, zc + 0.14], [nx - 0.01, 0.5, zc + 0.14], [nx - 0.01, 0.5, zc - 0.14]], "#fff4c8", 4254 + sd, { w: 2 }) + glowPx(K, [nx - 0.02, 0.55, zc], 70, "#fff0c0", 0.7) : "") + poly3(K, [[nx, 0.003, zc - 0.1], [nx, 0.003, zc + 0.1], [nx - 4.5, 0.003, zc + 0.9], [nx - 4.5, 0.003, zc - 0.9]], "#fff0c0", 0.16); } }
    for (const u of [0.65, 3.25]) c += poly3(K, circ3(cp(u, 0.29, sdv), [1, 0, 0], [0, 1, 0], 0.30, 16), "#14141a", 1) + poly3(K, circ3(cp(u, 0.29, sdv), [1, 0, 0], [0, 1, 0], 0.17, 12), "#8a8e98", 1) + poly3(K, circ3(cp(u, 0.29, sdv), [1, 0, 0], [0, 1, 0], 0.05, 8), "#3a3a44", 1);
    c += polyFlat(K, [cp(0.08, 1.06, -0.78), cp(0.55, 1.33, -0.78), cp(0.55, 1.33, 0.78), cp(0.08, 1.06, 0.78)], "#2c4060", 4242, { w: 2.2 }) + polyFlat(K, [cp(0.2, 1.12, -0.5), cp(0.4, 1.26, -0.5), cp(0.4, 1.26, -0.2), cp(0.2, 1.12, -0.2)], "#6a86b0", 4243, { line: false });
    if (o.inside) { for (const u of [1.0, 1.75]) c += polyFlat(K, [cs(u - 0.17, 1.05), cs(u - 0.11, 1.15), cs(u + 0.11, 1.15), cs(u + 0.17, 1.05)], "#05070c", 4250, { line: false }) + poly3(K, circ3(cs(u, 1.2), [1, 0, 0], [0, 1, 0], 0.075, 12), "#05070c", 1);
      for (const sd of [-0.3, 0.3]) c += poly3(K, circ3(cp(0.3, 1.19, sd), [0, 0, 1], [-0.87, 0.5, 0], 0.1, 12), "#05070c", 1) + poly3(K, [cp(0.2, 1.1, sd - 0.15), cp(0.2, 1.1, sd + 0.15), cp(0.12, 1.07, sd + 0.2), cp(0.12, 1.07, sd - 0.2)], "#05070c", 1); }
    for (const sd of [-1, 1]) { c += polyFlat(K, [cp(-0.012, 0.93, sd * 0.86), cp(-0.012, 0.93, sd * 0.56), cp(-0.012, 0.8, sd * 0.56), cp(-0.012, 0.8, sd * 0.86)], "#ff3a2a", 4244 + sd, { w: 2.4 }) + polyFlat(K, [cp(-0.014, 0.9, sd * 0.84), cp(-0.014, 0.9, sd * 0.78), cp(-0.014, 0.83, sd * 0.78), cp(-0.014, 0.83, sd * 0.84)], "#ffb0a0", 4246 + sd, { line: false }); }
    if (go < 1) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) c += poly3(K, [[rearX + 0.1, 0.004, -3.5 + sd * 0.7 - 0.05 + i * 0.03], [rearX + 4.2, 0.004, -3.5 + sd * 0.7 - 0.15 + i * 0.1], [rearX + 4.2, 0.004, -3.5 + sd * 0.7 + 0.15 - i * 0.1], [rearX + 0.1, 0.004, -3.5 + sd * 0.7 + 0.05 - i * 0.03]], "#ff3a2a", 0.22);
    c += poly3(K, circ3([-2.4, 0.003, -3.0], [1, 0, 0], [0, 0, 1], 0.9, 18, 0.45), "#2a3a5a", 0.7) + poly3(K, circ3([-2.4, 0.004, -3.0], [1, 0, 0], [0, 0, 1], 0.5, 14, 0.2), "#cfe4ff", 0.35);
    s += c; }
  if (o.exhaust) s += poly3(K, circ3([rearX + 0.3 + go * -3, 0.3 + 0.55 * ((t * 1.6) % 1), -3.2], [1, 0, 0], [0, 1, 0], 0.12 + 0.08 * ((t * 1.6) % 1), 10), "#c8d4e8", 0.3 * (1 - (t * 1.6) % 1));
  if (o.rolls) for (let i = 0; i < 3; i++) { const z = -3.5 + (i - 1) * 0.3, a = [rearX - 0.45, 1.0 + 0.05 * i, z], b = [rearX + 0.55, 1.34 + 0.06 * i, z]; s += rodI(K, a, b, 0.14, "#d8c8a0") + rod(K, vadd(b, vnorm(vsub(b, a)), -0.01), vadd(b, vnorm(vsub(b, a)), 0.005), 0.14, "#3a4a3a"); }   // rolls poking out of the open hatch
  s += poly3(K, [[-14, 0.5, -10], [8, 0.5, -10], [8, 1.6, -10], [-14, 1.6, -10]], "#8aa0c0", 0.2);
  s += marks(K, o.marks) + grade(K, Ls, "street", o.amt ?? 0.42, [[[0, 1.4, -1.0], 1.8, 0.5]]);
  return leave(s);
}
// ================================================================ SET 4: THE COURTYARD
const CYB = { x0: -7, x1: 7, z0: 0, z1: 20, h: 16.5 };
const pointedWin = (w = 100, h = 260) => `<path d="M0,${h}V${h * 0.4}Q0,${h * 0.1} ${w / 2},0Q${w},${h * 0.1} ${w},${h * 0.4}V${h}Z" fill="#14182c" stroke="#ece6da" stroke-width="8"/><path d="M${w / 2},${h * 0.08}v${h * 0.9}M0,${h * 0.45}h${w}" stroke="#2a3050" stroke-width="3"/><circle cx="${w / 2}" cy="${h * 0.2}" r="${w * 0.12}" fill="none" stroke="#ece6da" stroke-width="4"/>`;
export function courtyard3(K, t, o = {}) {
  enter(); const B = CYB, loggia = !!o.loggia, sweepA = 12 * D2R * Math.sin(t * 0.4 * 2 * PI), sweepB = 10 * D2R * Math.sin(t * 0.4 * 2 * PI + 2.2);
  const Ls = [Lt("court", [3, 15, 8], { R: 14, k: 0.95, hot: "#d8eaff", gr: 700, glow: 0 }), Lt("court", [5.9, 3.0, 4.0], { R: 4.5, k: 1.0, hot: "#ffcf7a", gr: 300 }), Lt("court", [0, 5, 11], { R: 7, k: 0.5, hot: COLD, gr: 500, glow: 0 })];
  let s = `<rect width="1080" height="1920" fill="#1c3554"/>` + shell(K, Ls, B, { floor: "#a8a8b0", ceil: "#5a6a98", wz0: "#9a7a8a", wz1: "#e0a898", wx0: "#e0a898", wx1: "#e0a898" }, { noCeil: true });
  const rot = (d, a) => [d[0] * Math.cos(a) + d[2] * Math.sin(a), d[1], -d[0] * Math.sin(a) + d[2] * Math.cos(a)];
  s += onPlane(K, [-2.2, 0.003, 12.2], [1, 0, 0], [0, 0, -1], 0.01, () => { let m = ""; [["#2a2224", 220], ["#d8cdb0", 190], ["#a8583a", 160], ["#2a2224", 130], ["#d8cdb0", 108], ["#a8583a", 88]].forEach(([c, r]) => { m += `<circle cx="220" cy="220" r="${r}" fill="${c}"/>`; }); m += `<path d="${Array.from({ length: 40 }, (_, i) => `${i ? "L" : "M"}${220 + Math.cos(i / 40 * 6.28) * (120 + 8 * Math.sin(i * 1.57))},${220 + Math.sin(i / 40 * 6.28) * (120 + 8 * Math.sin(i * 1.57))}`).join("")}Z" fill="none" stroke="#2a2224" stroke-width="6"/>`; for (let i = 0; i < 8; i++) m += `<ellipse cx="${220 + Math.cos(i * 0.785) * 36}" cy="${220 + Math.sin(i * 0.785) * 36}" rx="26" ry="12" fill="#d8cdb0" transform="rotate(${i * 45} ${220 + Math.cos(i * 0.785) * 36} ${220 + Math.sin(i * 0.785) * 36})"/>`; return m + `<circle cx="220" cy="220" r="12" fill="#a8583a"/>`; });
  // flagstones + the roof grid cast on the floor (a pale lattice)
  s += floorLines(K, { x0: -7, x1: 7, z0: 0, z1: 20 }, 1.0, "#5a5a6a", 1.4, 0.35) + segs3(K, Array.from({ length: 9 }, (_, i) => [[-6 + i * 1.5, 0.004, 3], [-4.2 + i * 1.5, 0.004, 17]]).concat(Array.from({ length: 8 }, (_, i) => [[-6, 0.004, 3 + i * 2], [5, 0.004, 3.8 + i * 2]])), "#d8eaff", 2.4, 0.22);
  // upper walls: floors at 4.8 and 9.4 (balconies project 0.6), Gothic window pairs, small square windows on the fourth floor, the cornice at 16.5
  for (const [ax, c, u0, u1] of [["z", 20, -7, 7], ["x", -7, 0, 20], ["x", 7, 0, 20]]) {
    if (ax === "x" && c < 0 && K.C[0] < -7) continue;   // 22a looks from the inner wall side: the west wall is not drawn
    for (const y of [3.2, 4.8, 9.4, 13.9, 16.4]) s += poly3(K, WQ(ax, c + (ax === "z" ? -0.01 : c < 0 ? 0.01 : -0.01), u0, u1, y, y + 0.28), "#ece6da", 0.8);
    for (let u = u0 + 1.6; u < u1 - 1.2; u += 2.4) for (const [y0] of [[5.3], [9.9]]) s += onWall(K, ax, c + (ax === "z" ? -0.012 : c < 0 ? 0.012 : -0.012), ax === "x" && c > 0 ? u + 1.0 : u, y0 + 2.6, 0.01, () => pointedWin(100, 260) + `<g transform="translate(130,0)">${pointedWin(100, 260)}</g>`);
    for (let u = u0 + 1.2; u < u1 - 1; u += 1.6) s += onWall(K, ax, c + (ax === "z" ? -0.012 : c < 0 ? 0.012 : -0.012), ax === "x" && c > 0 ? u + 0.5 : u, 15.6, 0.01, () => `<rect width="60" height="70" fill="#14182c" stroke="#ece6da" stroke-width="5"/>`);
  }
  for (const y of [4.8, 9.4]) { s += bx(K, Ls, [-7, y - 0.12, 19.4], [7, y, 20], "#ece6da", 5000 + y, { w: 1.6 }); s += bx(K, Ls, [-7, y, 19.4], [7, y + 0.9, 19.45], "#c8d4ee", 5010 + y, { w: 1.2, cols: {} }); }
  // ground-floor cloister: columns every 2.5 m with round arches (springing 3.2, crowns 4.0)
  const colX = []; for (let z = 1.2; z <= 20; z += 2.5) { if (!loggia) colX.push([-6.2, z]); colX.push([6.2, z]); } for (let x = -5; x <= 5; x += 2.5) colX.push([x, 1.2]);
  const Sc = bin(K); for (const [x, z] of colX) { Sc.add([x, 1.6, z], cylA(K, Ls, [x, 0, z], [0, 1, 0], 0.15, 3.2, "#d8d2c4", 5100 + Math.round(x * 3 + z), { cap: "#ece6da", k: 10 }) + bx(K, Ls, [x - 0.2, 3.2, z - 0.2], [x + 0.2, 3.4, z + 0.2], "#ece6da", 5101, { w: 1.4 }), 0); }
  for (const x of (loggia ? [6.2] : [-6.2, 6.2])) for (let z = 1.2; z < 19; z += 2.5) s += R.ink3(K, Array.from({ length: 12 }, (_, i) => { const a = i / 11 * PI; return [x, 3.4 + Math.sin(a) * 0.6, z + 1.25 - Math.cos(a) * 1.25]; }), { w: 4, col: "#ece6da" });
  s += (loggia ? "" : poly3(K, WQ("x", -6.9, 0, 20, 0, 3.2), "#3a2a3a", 0.5)) + poly3(K, WQ("x", 6.9, 0, 20, 0, 3.2), "#3a2a3a", 0.5);
  // the glass roof: pitched iron-and-glass skylight from the cornice (16.5) to the ridge (19), mullions, the moon + 4 shafts
  for (const sd of [-1, 1]) { const P = [[sd * 7, 16.5, 0], [0, 19, 0], [0, 19, 20], [sd * 7, 16.5, 20]]; s += poly3(K, P, "#6a80b0", 0.9); const Sg = []; for (let i = 0; i <= 12; i++) Sg.push([[sd * 7 * (1 - i / 12), 16.5 + 2.5 * i / 12, 0], [sd * 7 * (1 - i / 12), 16.5 + 2.5 * i / 12, 20]]); for (let z = 0; z <= 20; z += 0.9) Sg.push([[sd * 7, 16.5, z], [0, 19, z]]); s += segs3(K, Sg, "#2a3050", 1.6, 0.8); }
  { const mq = proj(K, [3.5, 18, 10]); if (mq) s += pool(mq[0], mq[1], 150, 150, "#cfe4ff", 0.9) + `<circle cx="${n(mq[0])}" cy="${n(mq[1])}" r="${n(clamp(120 * (K.f3 / 800), 60, 220))}" fill="#e8f2ff" opacity="0.7"/>`; for (let i = 0; i < 4; i++) { const a = proj(K, [2.5 + i * 0.8, 17.5, 9 + i * 1]), b = proj(K, [-2.5 + i * 1.5, 0.2, 5 + i * 2]); if (a && b) s += shaft([[a[0] - 20, a[1]], [a[0] + 20, a[1]], [b[0] + 60, b[1]], [b[0] - 60, b[1]]], 0.18); } }
  // plants, statues, the fountain, the cloister lantern
  const frond = (x, z, h, k) => { let f = rodI(K, [x, 0, z], [x, h, z], 0.12, "#6a5238"); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, e = [x + Math.cos(a) * 1.3, h + 0.2 - 0.5 * (i % 2), z + Math.sin(a) * 1.3]; f += R.ink3(K, [[x, h, z], [x + Math.cos(a) * 0.7, h + 0.55, z + Math.sin(a) * 0.7], e], { w: 7, col: k }); } return f; };
  Sc.add([-2.8, 1.5, 12], frond(-2.8, 12, 2.3, "#3a6a4a"), 0); Sc.add([3.0, 1.5, 7], frond(3.0, 7, 2.3, "#3a6a4a"), 0);
  for (let i = 0; i < 16; i++) { const x = (i % 2 ? 1 : -1) * (4.2 + h2(i, 1) * 1.4), z = 2 + h2(i, 2) * 17; Sc.add([x, 0.3, z], R.ink3(K, [[x, 0, z], [x + 0.2, 0.5, z], [x + 0.5, 0.35, z + 0.1]], { w: 6, col: "#3a6a4a" }), 0); }
  const statue = (x, z, sc = 1) => bx(K, Ls, [x - 0.4, 0, z - 0.4], [x + 0.4, 1.0, z + 0.4], "#d8d2c4", 5200 + Math.round(x)) + cylA(K, Ls, [x, 1.0, z], [0, 1, 0], [0.28 * sc, 0.15 * sc], 1.3 * sc, "#e8e2d4", 5201 + Math.round(x), { cap: "#f2ece0" }) + bulb(K, [x, 2.45 * sc, z], 0.12 * sc, "#e8e2d4");
  Sc.add([-1.6, 1, 3.8], statue(-1.6, 3.8), 0.1); Sc.add([3.4, 1, 8], bx(K, Ls, [3.1, 0, 7.7], [3.7, 0.8, 8.3], "#d8d2c4", 5210) + cylA(K, Ls, [3.4, 0.8, 8], [0, 1, 0], [0.25, 0.33], 0.7, "#e8e2d4", 5211), 0.1);
  Sc.add([0, 0.5, 19.4], cylA(K, Ls, [0, 0, 19.2], [0, 1, 0], 1.1, 0.5, "#d8d2c4", 5220, { cap: "#6a86b0" }) + glint(...(proj(K, [0.3, 0.52, 19.0]) || [0, 0]), 8, "#fff6dc") + statue(0, 19.7, 1.2), 0);
  const lp = [5.9, 3.0, 4.0]; Sc.add(lp, rodI(K, [6.3, 3.0, 4.0], lp, 0.03, "#2a2a32") + bx(K, Ls, [5.78, 2.88, 3.88], [6.02, 3.14, 4.12], "#2a2a32", 5230) + glowPx(K, lp, 90, "#ffcf7a", 0.9) + bulb(K, lp, 0.07, "#ffe6a0"), 0.2);
  s += Sc.out();
  if (o.cones !== false && !loggia) { const dA = rot(vnorm([0.75, -0.25, 0.60]), sweepA), dB = rot(vnorm([-0.80, -0.20, -0.30]), sweepB); s += torch(K, [-5.6, 6.4, 8.5], dA, 7, t, { seed: 3, hit: [[-1, 0, 0], 7] }) + torch(K, [5.4, 6.4, 13.0], dB, 7, t, { seed: 4 }); }
  // the second-floor loggia walkway on the west side (shot 22a): arched openings with pale moonlit arches behind anyone walking there
  if (loggia) { const y = 4.8; s += lit(K, Ls, [[-7, y, 0], [-5.2, y, 0], [-5.2, y, 20], [-7, y, 20]], [0, 1, 0], "#8a7a8a", 5300) + lit(K, Ls, [[-7, 8.4, 0], [-5.2, 8.4, 0], [-5.2, 8.4, 20], [-7, 8.4, 20]], [0, -1, 0], "#4a3a3a", 5301) + lit(K, Ls, WQ("x", -7, 0, 20, y, 8.4), [1, 0, 0], "#7a5a52", 5302);
    for (let z = 1; z < 20; z += 1.6) { s += poly3(K, WQ("x", -5.2, z, z + 1.1, y + 0.9, y + 2.4), "#c8d4ee", 0.95) + poly3(K, [[-5.2, y + 2.4, z], [-5.2, y + 2.4, z + 1.1], [-5.2, y + 2.9, z + 0.55]], "#c8d4ee", 0.95) + poly3(K, [[-6.9, y, z + 0.3], [-5.3, y, z + 0.3], [-5.3, y, z + 1.0], [-6.9, y, z + 1.0]], "#b9cdf0", 0.25); s += rodI(K, [-5.2, y, z + 1.3], [-5.2, y + 0.9, z + 1.3], 0.1, "#c8d4ee"); }
    s += bx(K, Ls, [-5.25, y + 0.85, 0], [-5.15, y + 0.92, 20], "#c8d4ee", 5310) + (K.C[0] < -7 ? "" : [4, 9, 14].map((z, i) => bx(K, Ls, [-7, y, z], [-6.92, y + 2.2, z + 1.0], "#3a2a22", 5320 + i)).join(""));
    if (o.torches !== false) s += pool3(K, [-6.0, y + 0.005, 9.0], [1, 0, 0], [0, 0, 1], 0.9, "#e6eeff", 0.45) + pool3(K, [-6.4, y + 0.005, 8.6], [1, 0, 0], [0, 0, 1], 0.8, "#e6eeff", 0.4); }
  s += marks(K, o.marks) + grade(K, Ls, "court", o.amt ?? 0.64, [[[0, 5, 11], 4.0, 0.7]]);
  return leave(s);
}
// ================================================================ SET 5: THE DUTCH ROOM
const DR = { x0: -4, x1: 4, z0: 0, z1: 9, h: 4.4 };
// F8: the cut canvas, peeled up off its stretcher by two gloves (18a/c/e). A billboard 900 screen px wide at the pool point (the Storm's 4:5 sheet), 5 bend bands, the top-right corner folded back to show the painted side,
// the stretcher bars below. paint = 1: the painted side faces us (18e: the boat ~250 px). The gloves are the people lib's: top-right corner (peeled) and top-left corner (the torch glove).
function liftedCanvas(K, c, wPx, paint, lift = null) {   // lift = null: the old picture. lift 0..1 (dutch3 canvasLift): c is the TOP of the lift, the centre y = c[1] - 0.30 * (1 - lift) (0.70 -> 1.00), the fold bands slide down 40 px * lift
  if (lift != null) c = [c[0], c[1] - 0.30 * (1 - lift), c[2]]; const ph = 40 * (lift ?? 0), k = pxAt(K, c); if (!k) return ""; const wM = wPx / k, mpp = wM / 1280, O = vadd(vadd(c, K.r, -wM / 2), K.u, 1600 * mpp / 2);
  return onPlane(K, O, K.r, vs(K.u, -1), mpp, () => { const id = uid("lc"), ids = uid("lb"), poly = [[-20, -140], [330, -90], [640, -70], [960, -100], [1300, -160], [1290, 1600], [0, 1600]];
    let m = rc(-40, 1500, 1360, 140, "#5a3e22") + rc(-40, 40, 70, 1600, "#5a3e22") + rc(1250, 40, 70, 1600, "#5a3e22");   // the stretcher's bars show at the bottom and the sides
    m += `<clipPath id="${id}"><path d="${tp(poly)}"/></clipPath><g clip-path="url(#${id})">` + (paint ? storm() : rc(0, -200, 1300, 1900, "#bcab82") + rc(0, 0, 36, 1600, "#3a4a3a") + rc(1244, 0, 36, 1600, "#3a4a3a"));
    for (let i = 0; i < 5; i++) { const y = 150 + i * 300 + (i % 2) * 30 + ph; m += `<defs><linearGradient id="${ids}${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0610" stop-opacity="0"/><stop offset="0.45" stop-color="#0a0610" stop-opacity="0.34"/><stop offset="0.55" stop-color="#fff6dc" stop-opacity="0.2"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></linearGradient></defs><path d="M-20,${y}Q640,${y + (i % 2 ? 40 : -40)} 1300,${y + 8}V${y + 120}Q640,${y + 150 + (i % 2 ? 40 : -40)} -20,${y + 112}Z" fill="url(#${ids}${i})"/>`; }
    m += `</g><path d="${tp(poly)}" fill="none" stroke="#1c1a28" stroke-width="6"/>`;
    m += `<path d="M1300,-160L1000,-98L1260,230Z" fill="#46503a" stroke="#1c1a28" stroke-width="6"/><path d="M1290,-120L1060,-90L1250,170Z" fill="#6a7a5a"/>`;   // the corner peeled back: the painted side shows
    return m; }, { minZ: 0.3 }); }
export function dutch3(K, t, o = {}) {
  enter(); const st = o.state || "today", B = DR, mor = st === "morning", heist = st === "heist", fOff = !!(o.frameOff ?? heist), sc = mor ? 1 : 0.25;
  const Ls = [Lt(mor ? "morning" : "gallery", [-1.0, 3.9, 4.0], { R: 7, k: mor ? 1.7 : 0.5, hot: mor ? "#fff0d8" : "#b9cdf0", gr: 520, glow: 0 }), Lt("gallery", [-3.3, 2.4, 8.7], { R: 2.4, k: 0.9 * sc + 0.2, hot: "#ffcf7a", gr: 260 }), Lt("gallery", [2.9, 2.4, 8.7], { R: 2.4, k: 0.9 * sc + 0.2, hot: "#ffcf7a", gr: 260 })];
  if (mor) Ls.push(Lt("morning", [-3.6, 2.6, 4.0], { R: 6, k: 1.6, hot: "#ffd890", gr: 380 }));
  let s = `<rect width="1080" height="1920" fill="#241a34"/>` + shell(K, Ls, B, { floor: "#a8a296", ceil: "#3a2a20", wz0: "#5e2a36", wz1: "#5e2a36", wx0: "#5e2a36", wx1: "#5e2a36" });
  { const Sd = []; for (let i = 0; i < 14; i++) for (let j = 0; j < 15; j++) if ((i + j) % 2) s += poly3(K, [[-4 + i * 0.6, 0.002, j * 0.6], [-3.4 + i * 0.6, 0.002, j * 0.6], [-3.4 + i * 0.6, 0.002, 0.6 + j * 0.6], [-4 + i * 0.6, 0.002, 0.6 + j * 0.6]], "#d8d0c2", 0.55); }
  s += floorLines(K, B, 0.6, "#4a4a5a", 1.2, 0.3);
  for (const [ax, c, u0, u1, nr] of [["z", 9, -4, 4, 1], ["z", 0, -4, 4, 1], ["x", -4, 0, 9, 1], ["x", 4, 0, 9, 1]]) { const off = ax === "z" ? (c > 0 ? -0.004 : 0.004) : (c < 0 ? 0.004 : -0.004);
    s += onWall(K, ax, c + off, ax === "x" && c > 0 ? u1 : u0, 4.4, 0.01, () => { const id = uid("dm"); return `<defs><pattern id="${id}" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M25,6c12,6,16,22,0,38c-16,-16,-12,-32,0,-38z" fill="#74404a"/><circle cx="25" cy="3" r="3" fill="#74404a"/></pattern></defs><rect width="${(u1 - u0) * 100}" height="440" fill="url(#${id})" opacity="0.5"/>`; });
    s += lit(K, Ls, WQ(ax, c, u0, u1, 0, 0.9), ax === "z" ? [0, 0, c > 0 ? -1 : 1] : [c < 0 ? 1 : -1, 0, 0], "#4a3020", 5400 + c) + poly3(K, WQ(ax, c + off * 2, u0, u1, 3.55, 3.65), "#c89a3a", 1); }
  for (let z = 0.45; z < 9; z += 0.9) s += bx(K, Ls, [-4, 4.15, z - 0.125], [4, 4.4, z + 0.125], "#3a2414", 5420 + Math.round(z * 3), { w: 1.4 });
  // windows (left wall): leaded bullseye roundels, green velvet curtains, the moon's roundel patches on the floor
  for (const [z0, z1] of [[2.0, 3.2], [5.4, 6.6]]) { s += poly3(K, WQ("x", -3.995, z0, z1, 0.9, 3.4), mor ? "#e8d4a0" : "#2a3a5e", 1) + onWall(K, "x", -3.99, z0, 3.4, 0.01, () => { let m = ""; for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) m += `<circle cx="${15 + c * 30}" cy="${12 + r * 21}" r="${10}" fill="none" stroke="#2a2a32" stroke-width="3"/>`; return m; }) + bx(K, Ls, [-4, 0.8, z0 - 0.3], [-3.85, 3.5, z0 - 0.05], "#2e4a3a", 5430, { w: 1.6 }) + bx(K, Ls, [-4, 0.8, z1 + 0.05], [-3.85, 3.5, z1 + 0.3], "#2e4a3a", 5431, { w: 1.6 });
    if (!mor) { s += poly3(K, [[-3.4, 0.004, z0 + 0.5], [-0.8, 0.004, z0 + 1.1], [-0.8, 0.004, z1 + 1.1], [-3.4, 0.004, z1 + 0.5]], "#b9cdf0", 0.36); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) s += poly3(K, circ3([-3.0 + c * 0.8, 0.006, z0 + 0.9 + r * 0.3 + c * 0.1], [1, 0, 0], [0, 0, 1], 0.06, 8), "#e8f2ff", 0.35); } else s += poly3(K, [[-3.4, 0.004, z0 + 0.5], [-0.4, 0.004, z0 + 1.6], [-0.4, 0.004, z1 + 1.6], [-3.4, 0.004, z1 + 0.5]], "#ffd890", 0.4) + shaft([proj(K, [-3.9, 3.2, z0 + 0.1]), proj(K, [-3.9, 3.2, z1 - 0.1]), proj(K, [-0.6, 0.01, z1 + 1.6]), proj(K, [-0.6, 0.01, z0 + 1.0])].filter(Boolean), 0.3); }
  const S = bin(K), W9 = 8.97;
  // back wall: THE STORM's frame (outer 1.60 x 1.92, centre [-1.6, 2.15]) or its states; the sensor, the brass plaque, the fireplace + Delft vases, the sconces
  const sx = -1.6 - 0.8, sy = 2.15 + 0.96;
  if (fOff) s += onWall(K, "z", W9 - 0.002, sx, sy, 0.001, () => rc(160, 160, 1280, 1600, "#c8a0a8", 0.14) + `<path d="M800,60l0,-30M780,40q20,30 40,0" stroke="#c89a3a" stroke-width="6" fill="none"/><path d="M800,40q-40,100 -30,260" stroke="#1c1a28" stroke-width="3" fill="none" opacity="0.8"/>`);
  else { const empty = st !== "heist" && !o.storm; s += onWall(K, "z", W9 - 0.004, sx, sy, 0.001, () => giltFrame(1280, 1600, 160, { torch: o.glints ? [[0.1, 0.1], [0.9, 0.1], [0.95, 0.5]] : null, moon: !o.torch }) + `<g transform="translate(160,160)">${empty ? emptyInside(1280, 1600) + cutEdges(1280, 1600, { stir: o.stir ?? 0, t, inner: 1 }) : storm()}</g>`, { nr: [0, 0, -1] }); }
  s += onWall(K, "z", W9 - 0.005, -0.45 - 0.07, 2.85 + 0.05, 0.001, () => sensorPIR({ blink: o.blink }), {});
  s += onWall(K, "z", W9 - 0.005, -0.55 - 0.07, 1.385, 0.001, () => `<rect width="140" height="70" fill="#c8a040" stroke="#1c1a28" stroke-width="3"/><rect x="10" y="10" width="120" height="50" fill="#d8b858"/><circle cx="14" cy="35" r="4" fill="#6a5a2a"/><circle cx="126" cy="35" r="4" fill="#6a5a2a"/>`);
  S.add([1.4, 0.8, 8.8], bx(K, Ls, [0.4, 0, 8.75], [2.4, 1.6, 9], "#a8a296", 5500) + bx(K, Ls, [0.3, 1.6, 8.7], [2.5, 1.68, 9], "#c8c0b0", 5501) + poly3(K, WQ("z", 8.745, 0.8, 2.0, 0.2, 1.3), "#14121a", 1) + bx(K, Ls, [0.7, 0.0, 8.5], [2.1, 0.08, 8.74], "#c8a040", 5502) + [0.8, 1.9].map((x, i) => cylA(K, Ls, [x, 1.68, 8.85], [0, 1, 0], 0.07, 0.22, "#d8e0f0", 5510 + i, { cap: "#3a5a9a" })).join(""), 0.1);
  for (const x of [-3.3, 2.9]) S.add([x, 2.4, 8.9], bx(K, Ls, [x - 0.08, 2.3, 8.88], [x + 0.08, 2.6, 8.97], "#c89a3a", 5520, { w: 1.4 }) + [-0.08, 0.08].map((d) => bulb(K, [x + d * 2, 2.62, 8.82], 0.025, "#fff0c0")).join("") + glowPx(K, [x, 2.6, 8.8], 100, "#ffcf7a", 0.6 * sc + 0.2), 0.2);
  // right wall: the Self-Portrait (outer 1.13 x 1.29) + the etching under it, the walnut cabinet; shot 21 leans the portrait on the cabinet
  const spx = 3.98, eo = Array.isArray(o.etchOff) ? o.etchOff : null;   // etchOff [dx, dy, dz] (MISSING 5, metres, world axes): the etching leaves its nail in the glove; the wall keeps a pale ghost of the frame
  const etchS = (build) => eo ? onWall(K, "x", spx - 0.005, 6.2 + 0.09, 1.2 + 0.1, 0.001, () => `<rect width="180" height="200" fill="#7a4650" opacity="0.5"/><circle cx="90" cy="14" r="4" fill="#1c1a28"/>`) + onPlane(K, [spx - 0.005 + eo[0], 1.3 + eo[1], 6.29 + eo[2]], [0, 0, -1], [0, -1, 0], 0.001, build, { nr: [-1, 0, 0] }) : onWall(K, "x", spx - 0.005, 6.2 + 0.09, 1.2 + 0.1, 0.001, build);
  if (!o.spOff) { s += onWall(K, "x", spx - 0.005, 6.2 + 0.565, 2.0 + 0.645, 0.001, () => giltFrame(730, 890, 200, { moon: true }) + `<g transform="translate(200,200)">${selfPortrait()}</g>`); s += etchS(() => `<rect width="180" height="200" fill="#16161c"/><rect x="10" y="10" width="160" height="180" fill="none" stroke="#c8a040" stroke-width="3"/><rect x="25" y="25" width="130" height="150" fill="#ece0c4"/><g transform="translate(60,70) scale(0.1)">${etching()}</g>`); }
  else { s += etchS(() => `<rect width="180" height="200" fill="#16161c"/><rect x="25" y="25" width="130" height="150" fill="#ece0c4"/><g transform="translate(60,70) scale(0.1)">${etching()}</g>`) + onPlane(K, [3.35 + 0.29, 1.26, 8.465], [0, 0, -1], [-Math.sin(13 * D2R), -Math.cos(13 * D2R), 0], 0.001, () => giltFrame(730, 890, 200, { moon: true }) + `<g transform="translate(200,200)">${selfPortrait()}</g>`); }
  S.add([3.7, 0.95, 7.9], bx(K, Ls, [3.45, 0, 7.2], [4.0, 1.9, 8.6], "#5a3a22", 5600, { grain: "left" }) + bx(K, Ls, [3.42, 1.9, 7.2], [4.0, 1.95, 8.6], "#4a2e1a", 5601) + cylA(K, Ls, [3.7, 1.95, 7.8], [0, 1, 0], 0.01, 0.2, "#c8a040", 5602), 0.1);
  // the display easel table + the double-sided easel: THE CONCERT (faces +x), Flinck behind; two Italian chairs; the arch door
  S.add([-3.0, 0.4, 4.3], bx(K, Ls, [-3.3, 0.74, 3.7], [-2.7, 0.78, 4.9], "#4a3020", 5700) + [[-3.28, 3.72], [-2.72, 3.72], [-3.28, 4.88], [-2.72, 4.88]].map(([x, z], i) => bx(K, Ls, [x - 0.03, 0, z - 0.03], [x + 0.03, 0.74, z + 0.03], "#3a2414", 5701 + i)).join("") + bx(K, Ls, [-3.04, 0.78, 3.9], [-2.96, 1.9, 4.7], "#4a3020", 5710), 0.1);
  const lift = o.lift ?? 0; S.add([-2.955, 1.35, 4.3], onWall(K, "x", -2.955, 4.3 - 0.445, 1.35 + 0.485, 0.001, () => giltFrame(650, 730, 120, { torch: o.glints ? [[0.1, 0.1]] : null }) + `<g transform="translate(120,${120 - lift * 380})">${o.concertOn === false || st === "today" || mor ? rc(0, 0, 650, 730, "#74404a") : concert()}</g>`), 0.1);
  s += onWall(K, "x", -3.045, 4.3 - 0.4, 1.3 + 0.35, 0.001, () => giltFrame(710, 550, 120) + `<g transform="translate(120,120)">${o.flinckOn === false ? rc(0, 0, 710, 550, "#74404a") : flinck()}</g>`) .replace(/^/, "");
  for (const [cx, cz] of [[-0.5, 3.5], [1.2, 5.0]]) S.add([cx, 0.5, cz], obx(K, Ls, [cx, 0.46, cz], 0.4, [0.24, 0.04, 0.24], "#8a2a30", 5800) + obx(K, Ls, [cx, 1.0, cz + 0.22], 0.4, [0.22, 0.5, 0.04], "#8a2a30", 5801) + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => rod(K, [cx + a * 0.2, 0, cz + b * 0.2], [cx + a * 0.2, 0.44, cz + b * 0.2], 0.04, "#3a2414")).join(""), 0);
  s += poly3(K, [[1.5, 0, 0.004], [2.7, 0, 0.004], [2.7, 2.3, 0.004], [2.1, 2.9, 0.004], [1.5, 2.3, 0.004]], "#14121a", 0.9);
  if (o.poster) s += onPlane(K, [-2.7 - 0.3, 1.75, 7.6], [1, 0, 0], [0, -1, 0], 0.001, () => `<rect x="-20" y="0" width="640" height="900" fill="#6a4a2a"/>` + poster()) + rodI(K, [-3.0, 0, 7.7], [-2.7, 1.5, 7.62], 0.04, "#6a4a2a") + rodI(K, [-2.4, 0, 7.7], [-2.7, 1.5, 7.62], 0.04, "#6a4a2a");
  if (mor || st === "heist") { s += poly3(K, [[-1.9, 0.004, 7.9], [-1.2, 0.004, 7.9], [-1.2, 0.004, 7.3], [-1.9, 0.004, 7.3]], "#3a2a1e", 0.9) + onPlane(K, [-2.2, 0.006 + (o.shardFall ? 0.6 * (1 - clamp(t / o.shardFall) ** 2) : 0), 8.1], [1, 0, 0], [0, 0, -1], 0.001, () => (mor ? shards(56, 7, [0, 0, 1700, 800]) : shards(56, 7, [0, 0, 1400, 1100])), { nr: [0, 1, 0] }); }
  s += S.out();
  if (o.canvas) s += liftedCanvas(K, [-1.5, 1.0, 7.4], 900, o.canvas === 2, o.canvasLift == null ? null : Math.max(0, Math.min(1, o.canvasLift)));   // canvasLift 0..1 (MISSING 2): centre y 0.70 -> 1.00 (omitted = 1.00, the old picture)
  for (const p of o.pools || []) s += pool3(K, p.p, p.U || [1, 0, 0], p.V || [0, 1, 0], p.r ?? 0.9, p.warm ? WARM : "#e6eeff", p.op ?? 0.55);
  if (o.torch) s += torch(K, o.torchFrom || [-3.0, 1.5, 4.0], o.torchDir || [0.4, 0.2, 1], 6, t, { warm: true, seed: 9 });
  s += marks(K, o.marks) + grade(K, Ls, mor ? "morning" : "gallery", o.amt ?? (mor ? 0.04 : 0.5), [[[-1.5, 2.2, 8.5], 1.8, 0.45]]);
  return leave(s);
}
// ================================================================ SET 6: THE SHORT GALLERY
export function gallery3(K, t, o = {}) {
  enter(); const B = { x0: -1.2, x1: 1.2, z0: 0, z1: 12, h: 3.6 }, hang = (o.hang ?? 0) * 7, scr = o.screws ?? 0, Ls = [Lt("gallery", [0, 3.3, 5.0], { R: 5, k: 0.55, hot: "#b9cdf0", gr: 400, glow: 0 }), Lt("gallery", [0.2, 1.4, 5.5], { R: 3.4, k: 1.4, hot: COLD, gr: 300, glow: 0 })];
  let s = `<rect width="1080" height="1920" fill="#241a34"/>` + shell(K, Ls, B, { floor: "#c8c4b8", ceil: "#3a3a46", wz0: "#3e5a4e", wz1: "#3e5a4e", wx0: "#3e5a4e", wx1: "#3e5a4e" });
  s += floorLines(K, B, 0.4, "#6a6a7a", 1.2, 0.35) + lit(K, Ls, WQ("x", 1.195, 0, 12, 0, 0.9), [-1, 0, 0], "#5a3a22", 6000) + lit(K, Ls, WQ("x", -1.195, 0, 12, 0, 0.9), [1, 0, 0], "#5a3a22", 6001);
  s += poly3(K, [[-0.9, 3.59, 3], [0.9, 3.59, 3], [0.9, 3.59, 9], [-0.9, 3.59, 9]], "#b9cdf0", 0.5);   // the clerestory moon
  for (let i = 0; i < 4; i++) s += bx(K, Ls, [-1.19, 0.4, 1.5 + i * 2.2], [-1.0, 2.3, 2.5 + i * 2.2], "#5a3a22", 6010 + i, { w: 1.6 }) + onWall(K, "x", -1.0, 1.55 + i * 2.2, 1.9, 0.001, () => `<rect width="400" height="480" fill="#e8dcc0"/><path d="M60,320c60,-120 120,-40 180,-110s60,70 100,120" stroke="#6a4a2a" stroke-width="5" fill="none"/>`);
  s += bx(K, Ls, [-0.35, 0, 8.5], [0.35, 0.45, 9.4], "#2a1a2a", 6020);
  const fx = 1.18, fy = 1.75, fz = 6.0, fw = 0.90, fh = 1.05;
  s += onPlane(K, [fx - 0.0, fy + fh / 2, fz + fw / 2], [0, 0, -1], [0, -1, 0], 0.001, () => `<g transform="rotate(${n(hang)} ${fw * 500} ${fh * 500})">` + giltFrame(650, 750, 125, { moon: true }) + `<g transform="translate(125,125)">${flag()}</g>` + `</g>`, { nr: [-1, 0, 0], minZ: 0.05 });
  [[0.08, 0.1], [0.08, 0.9], [0.92, 0.1], [0.92, 0.9], [0.5, 0.04], [0.5, 0.96], [0.04, 0.5], [0.96, 0.5]].forEach(([a, b], i) => {   // F13: 8 stage-size mirror plates (6 cm screw head, slot, glint), each its own small decal so a close camera still draws them
    const th = hang * D2R / 7 * 7, dx0 = a * fw * 1000 - fw * 500, dy0 = b * fh * 1000 - fh * 500, dx = dx0 * Math.cos(th) - dy0 * Math.sin(th), dy = dx0 * Math.sin(th) + dy0 * Math.cos(th), pu = fw * 500 + dx, pv = fh * 500 + dy;
    const P = [fx - 0.001, fy + fh / 2 - pv / 1000 + 0.03, fz + fw / 2 - pu / 1000 + 0.048];
    s += onPlane(K, [P[0], P[1] + 0.05, P[2] + 0.08], [0, 0, -1], [0, -1, 0], 0.001, () => (toCam(K, P)[2] < 1.2 ? `<rect x="0" y="0" width="256" height="160" fill="#c89a3a"/><path d="M0,24H256M0,136H256" stroke="#8a6420" stroke-width="6" opacity="0.7"/>` : "") + (toCam(K, P)[2] < 1.2 ? Array.from({ length: 5 }, (_, k) => `<circle cx="${20 + k * 54}" cy="${k % 2 ? 140 : 18}" r="9" fill="#e0b84a"/>`).join("") : "") + `<g transform="translate(128,80) rotate(${n(hang)})"><rect x="-48" y="-30" width="96" height="60" rx="6" fill="#d6a84a" stroke="#1c1a28" stroke-width="4"/><rect x="-42" y="-24" width="84" height="12" fill="#f0d07a" opacity="0.55"/>${i >= scr ? `<circle r="30" fill="#c8923a" stroke="#1c1a28" stroke-width="4"/><circle r="22" fill="#e0b050"/><path d="M-26,-2H26" stroke="#1c1a28" stroke-width="8" stroke-linecap="round"/><circle cx="-12" cy="-14" r="5" fill="#fff6dc"/>` : `<circle r="22" fill="#16161c" stroke="#6a4a1a" stroke-width="4"/>`}</g>`, { nr: [-1, 0, 0], minZ: 0.05 }); });
  s += rodI(K, [1.17, 2.28, 6.0], [1.15, 2.62, 6.0], 0.025, "#c8923a") + (o.eagleOff ? "" : onPlane(K, [1.15, 2.42, 6.0 + 0.125], [0, 0, -1], [0, -1, 0], 0.001, () => eagle({ snap: o.snap ?? 0 }), { nr: [-1, 0, 0], minZ: 0.05 }));   // eagleOff (MISSING 6): the finial is in the glove (the board draws GH.props.eagle in the palm); its pole stays
  s += pool3(K, [1.15, 1.75, 6.0], [0, 0, 1], [0, 1, 0], 0.9, COLD, 0.2) + pool3(K, [0.5, 0, 5.8], [1, 0, 0], [0, 0, 1], 0.9, "#b9cdf0", 0.25);
  if (o.screwsOnFloor) for (let i = 0; i < o.screwsOnFloor; i++) s += `${(() => { const q = proj(K, [0.9 - i * 0.1, 0.01, 5.7 + i * 0.12]); return q ? glint(q[0], q[1], 30, "#fff6dc") + `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="24" ry="12" fill="#d6a84a" stroke="#1c1a28" stroke-width="3"/><path d="M${n(q[0] - 16)},${n(q[1])}h32" stroke="#1c1a28" stroke-width="4"/>` : ""; })()}`;
  if (o.screwdriver) { const tip = [1.172, 1.33, 5.622], tw = 0.4 * Math.sin(t * 5), dir = vnorm([-0.9, 0.4 + tw * 0.1, -0.2]), sh = vadd(tip, dir, 0.11), hd = vadd(sh, dir, 0.1); s += rodI(K, tip, sh, 0.006, "#c8ccd4") + rodI(K, sh, hd, 0.032, "#e8742a") + rod(K, vadd(sh, dir, 0.02), vadd(sh, dir, 0.09), 0.012, "#ffb070", { op: 0.6 }); }   // 23a: the driver in the slot of the lower plate
  s += marks(K, o.marks) + grade(K, Ls, "gallery", o.amt ?? 0.6, [[[1.0, 1.8, 6], 1.2, 0.5]]);
  return leave(s);
}
// ================================================================ SET 7: THE BLUE ROOM
export function sensorPIR(o = {}) {   // design px, 1 px = 1 mm, 140 x 100, origin top-left; blink 0|1 (100 % + a bigger halo), armed = steady 70 %
  const b = o.blink ? 1 : 0.7, id = uid("pr"); return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#ff2a1e" stop-opacity="${0.55 * b}"/><stop offset="1" stop-color="#ff2a1e" stop-opacity="0"/></radialGradient></defs><path d="M10,0H130L140,100H0Z" fill="#d8cfb8" stroke="#1c1a28" stroke-width="3"/><path d="M30,14H110L118,80H22Z" fill="#f2f0e8" stroke="#1c1a28" stroke-width="2"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${30 + i * 16},14L${22 + i * 16.5},80" stroke="#b8b4a8" stroke-width="1.6"/>`).join("")}<circle cx="104" cy="74" r="${o.blink ? 44 : 28}" fill="url(#${id})" style="mix-blend-mode:screen"/><circle cx="104" cy="74" r="4" fill="#ff2a1e" opacity="${b}"/>`; }
export function blue3(K, t, o = {}) {
  enter(); const st = o.state || "armed", mem = st === "memory", B = { x0: -2.5, x1: 2.5, z0: 0, z1: 5.5, h: 3.4 }, gone = st === "gone", md = mem ? "memory" : "blue";
  const Ls = [Lt(md, [-1.2, 2.4, 2.6], { R: 4.4, k: 0.6, hot: "#cfe0ff", gr: 420, glow: 0 }), Lt(md, [-2.0, 1.15, 2.6], { R: 1.5, k: 0.9, hot: "#ffcf7a", gr: 240 }), Lt(md, [0, 1.8, 4.6], { R: 3, k: 0.3, hot: "#cfe0ff", glow: 0 })];
  let s = `<rect width="1080" height="1920" fill="#1a2650"/>` + shell(K, Ls, B, { floor: "#8a6040", ceil: "#c8c8d0", wz0: "#4a6aa8", wz1: "#4a6aa8", wx0: "#4a6aa8", wx1: "#4a6aa8" });
  for (const [ax, c, u0, u1] of [["z", 5.5, -2.5, 2.5], ["x", -2.5, 0, 5.5], ["x", 2.5, 0, 5.5]]) { const off = ax === "z" ? -0.004 : c < 0 ? 0.004 : -0.004; s += onWall(K, ax, c + off, ax === "x" && c > 0 ? u1 : u0, 3.4, 0.01, () => { const id = uid("bf"); return `<defs><pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="2.2" fill="#6a86c8"/><circle cx="0" cy="0" r="1.6" fill="#6a86c8"/></pattern></defs><rect width="${(u1 - u0) * 100}" height="340" fill="url(#${id})" opacity="0.5"/>`; }) + poly3(K, WQ(ax, c + off * 2, u0, u1, 2.88, 2.94), "#c89a3a", 1); }
  { const S2 = []; for (let i = 0; i < 24; i++) { S2.push([[-2.5 + i * 0.22, 0.002, 0], [-2.5 + i * 0.22 + 1.0, 0.002, 5.5]]); S2.push([[-2.5 + i * 0.22 + 1.0, 0.002, 0], [-2.5 + i * 0.22, 0.002, 5.5]]); } s += segs3(K, S2.filter((_, i) => i % 2 === 0), "#5a3a22", 1.4, 0.3) + poly3(K, [[-1.4, 0.004, 1.2], [1.4, 0.004, 1.2], [1.4, 0.004, 4.6], [-1.4, 0.004, 4.6]], "#7a2a3a", 0.9) + poly3(K, [[-1.2, 0.005, 1.4], [1.2, 0.005, 1.4], [1.2, 0.005, 4.4], [-1.2, 0.005, 4.4]], "#2a3a7a", 0.45); }
  s += poly3(K, WQ("x", -2.495, 2.0, 3.2, 0.9, 3.0), "#2a3a68", 1) + bx(K, Ls, [-2.5, 0.8, 1.7], [-2.4, 3.1, 2.0], "#3a5a96", 6100) + bx(K, Ls, [-2.5, 0.8, 3.2], [-2.4, 3.1, 3.5], "#3a5a96", 6101);
  s += poly3(K, [[-2.0, 1.6, 5.498], [2.5, 2.1, 5.498], [2.5, 2.4, 5.498], [-2.0, 1.9, 5.498]].map((p) => [p[0], p[1] - 0.15, p[2]]), "#b9cdf0", 0.38);
  // the Manet (outer 0.56 x 0.66, centre [0.25, 1.40]) in its wide gilt frame + deep cream linen mat, or the unfaded ghost rectangle, the brass hook, the cut wire
  if (!gone) s += onWall(K, "z", 5.49, 0.25 - 0.28, 1.40 + 0.33, 0.001, () => giltFrame(260, 360, 150, { moon: true }) + `<rect x="150" y="150" width="260" height="360" fill="#e8dcc0"/><g transform="translate(150,160)">${manet()}</g>`, { nr: [0, 0, -1] }) + rodI(K, [0.25, 1.9, 5.48], [0.25, 1.7, 5.48], 0.004, "#8a8e98");
  else s += poly3(K, WQ("z", 5.495, -0.03, 0.53, 1.07, 1.73), "#c8dcff", 1) + poly3(K, WQ("z", 5.4955, -0.03, 0.53, 1.715, 1.73), "#dfe8ff", 0.85) + poly3(K, [[-0.03, 1.2, 5.4956], [0.53, 1.36, 5.4956], [0.53, 1.44, 5.4956], [-0.03, 1.28, 5.4956]], "#d8e4ff", 0.4) + rodI(K, [0.25, 1.80, 5.48], [0.25, 1.77, 5.46], 0.05, "#d6a84a") + R.ink3(K, [[0.25, 1.77, 5.47], [0.30, 1.70, 5.47], [0.34, 1.63, 5.47], [0.26, 1.58, 5.47], [0.22, 1.64, 5.47]], { w: 9, col: "#9a9ea8" });   // F13: the ghost patch +25 % value, a dust line on top, the hook, the cut wire curl, the moon stripe across
  s += onWall(K, "z", 5.49, -0.55 - 0.07, 2.05 + 0.05, 0.001, () => sensorPIR({ blink: o.blink }), { nr: [0, 0, -1] }) + R.ink3(K, [[-0.5, 2.0, 5.49], [-0.45, 2.4, 5.49], [-0.42, 2.8, 5.49], [-0.4, 2.89, 5.49]], { w: 1.6, col: "#1c1a28", op: 0.7 });
  const S = bin(K); S.add([-2.0, 0.4, 2.6], bx(K, Ls, [-2.3, 0.72, 2.2], [-1.7, 0.76, 3.0], "#5a3a22", 6200) + [[-2.28, 2.22], [-1.72, 2.22], [-2.28, 2.98], [-1.72, 2.98]].map(([x, z], i) => bx(K, Ls, [x - 0.03, 0, z - 0.03], [x + 0.03, 0.72, z + 0.03], "#4a2e1a", 6201 + i)).join("") + cylA(K, Ls, [-2.0, 0.78, 2.6], [0, 1, 0], 0.025, 0.2, "#d6a84a", 6210) + cylA(K, Ls, [-2.0, 0.98, 2.6], [0, 1, 0], [0.04, 0.11], 0.14, "#e8d0a0", 6211, { cap: "#fff0c0" }) + glowPx(K, [-2.0, 1.05, 2.6], 110, "#ffcf7a", 0.6) + bx(K, Ls, [-2.2, 0.76, 2.3], [-2.08, 0.77, 2.5], "#e8e4d4", 6212), 0.2);
  S.add([1.0, 0.5, 5.0], bx(K, Ls, [0.2, 0, 5.1], [1.1, 1.0, 5.4], "#6a4a2a", 6220) + cylA(K, Ls, [1.6, 0, 5.1], [0, 1, 0], [0.1, 0.14], 0.45, "#7aa0c8", 6221, { cap: "#8ab0d8" }) + [0, 1, 2, 3].map((i) => R.ink3(K, [[1.6, 0.45, 5.1], [1.6 + (i - 1.5) * 0.08, 0.7, 5.1]], { w: 5, col: "#d8c8d8" })).join("") + obx(K, Ls, [-0.8, 0.45, 4.4], 0.3, [0.22, 0.04, 0.22], "#3a5a96", 6230) + obx(K, Ls, [-0.8, 0.9, 4.58], 0.3, [0.2, 0.4, 0.04], "#3a5a96", 6231), 0.1);
  s += poly3(K, WQ("x", 2.495, 0.8, 1.8, 0, 2.2), "#ece6da", 0.9) + S.out();
  s += grade(K, Ls, md, o.amt ?? 0.68, [[[0.25, 1.5, 5.4], 1.6, 0.5]]) + marks(K, o.marks);
  return leave(s);
}
// ================================================================ props that live on set planes (design px, 1 px = 1 mm)
export function vcr(o = {}) {   // 1990 front-loader 430 x 90: silver-grey front, a black tape flap with a tape window (two reel hints, a glass glint), a dark display with a green glow bar (NO digits), 4 buttons; eject 0..1
  const e = clamp(o.eject ?? 0); let s = rc(0, 0, 430, 90, "#b4b4b0") + rc(0, 0, 430, 10, "#d0d0cc", 0.9) + rc(0, 78, 430, 12, "#7a7a78") + rc(6, 14, 8, 60, "#8a8a88");
  s += rc(24, 18, 226, 58, "#101014") + rc(30, 24, 214, 46 * (e > 0.1 ? 0.5 : 1), "#1c1c24") + (e > 0.1 ? rc(30, 24 + 23, 214, 23 * e, "#050508") : "");
  s += `<g opacity="${e > 0.1 ? 0.5 : 1}"><rect x="52" y="34" width="170" height="26" rx="4" fill="#2a2a32" stroke="#4a4a54" stroke-width="2"/><circle cx="88" cy="47" r="10" fill="#0a0a0e" stroke="#8a8a94" stroke-width="2"/><circle cx="186" cy="47" r="10" fill="#0a0a0e" stroke="#8a8a94" stroke-width="2"/></g><path d="M34,26L110,26L96,70L34,70Z" fill="#fff" opacity="0.07"/><path d="M24,46H250" stroke="#2a2a30" stroke-width="2" opacity="0.8"/>`;
  s += rc(266, 26, 92, 34, "#06080c") + rc(276, 38, 50, 8, "#3aff7a", 0.95) + `<circle cx="344" cy="43" r="4" fill="#ff3a2a"/>`;
  s += [0, 1, 2, 3].map((i) => `<rect x="${372 + (i % 2) * 28}" y="${24 + Math.floor(i / 2) * 22}" width="22" height="16" rx="3" fill="#6a6a72" stroke="#1c1a28" stroke-width="2"/>`).join("") + `<path d="M0,0H430V90H0Z" fill="none" stroke="#1c1a28" stroke-width="3"/>`;
  return s; }
export function vhs(o = {}) {   // the black cassette 187 x 103 (lying flat, seen from the top): two reels through the window, a blank white label with a faint coffee ring
  return rc(0, 0, 187, 103, "#1c1c22") + rc(0, 0, 187, 103, "none", 1) + rc(14, 34, 160, 56, "#2a2a32") + el(54, 62, 18, 18, "#e8e4d8") + el(134, 62, 18, 18, "#e8e4d8") + el(54, 62, 7, 7, "#16161c") + el(134, 62, 7, 7, "#16161c") + rc(20, 6, 147, 24, "#f0ece0") + `<circle cx="120" cy="18" r="9" fill="none" stroke="#a8844a" stroke-width="2" opacity="0.5"/>` + `<rect width="187" height="103" fill="none" stroke="#08080c" stroke-width="3"/>`; }
export function cuffs(o = {}) {   // 200 across: chrome, 3 chain links, a glint; open = 0 closed round a wrist bar
  const op = o.open ?? 0, b = (cx) => `<circle cx="${cx}" cy="100" r="46" fill="#c8ccd4" stroke="#1c1a28" stroke-width="4"/><circle cx="${cx}" cy="100" r="26" fill="${o.bar ? "#5a3a2a" : "#2a2a34"}" stroke="#1c1a28" stroke-width="3"/>`;
  return b(40) + b(160) + [0, 1, 2].map((i) => `<ellipse cx="${74 + i * 26}" cy="100" rx="16" ry="9" fill="none" stroke="#c8ccd4" stroke-width="7"/><ellipse cx="${74 + i * 26}" cy="100" rx="16" ry="9" fill="none" stroke="#1c1a28" stroke-width="2"/>`).join("") + (op ? `<path d="M40,54a46,46 0 0,1 40,0" fill="none" stroke="#c8ccd4" stroke-width="10"/>` : "") + glint(26, 78, 12, "#ffffff") + glint(150, 76, 9, "#ffffff"); }
export function tape(o = {}) {   // a roll (200 across) + a torn strip: grey #9a9a98, a woven fibre cloth, a silver sheen band, TORN zigzag ends with loose fibres (no ticks, not a ruler)
  let s = `<circle cx="100" cy="100" r="96" fill="#9a9a98" stroke="#1c1a28" stroke-width="4"/><circle cx="100" cy="100" r="46" fill="#3a3a3e" stroke="#1c1a28" stroke-width="4"/><path d="M30,60A84,84 0 0,1 120,22" fill="none" stroke="#e8e8ec" stroke-width="8" opacity="0.6"/>`;
  const zz = (x, dir) => Array.from({ length: 9 }, (_, i) => `${n(x + dir * (6 + 12 * h2(i, 5, 1)))},${n(i * 10)}`).join("L");
  s += `<g transform="translate(240,50)"><path d="M0,0L${zz(0, -1)}L0,80L320,80L${zz(320, 1).split("L").reverse().join("L")}L320,0Z" fill="#9a9a98" stroke="#1c1a28" stroke-width="3" stroke-linejoin="round"/>`;
  s += Array.from({ length: 11 }, (_, i) => `<path d="M0,${4 + i * 7}H320" stroke="#7a7a78" stroke-width="1.4" opacity="0.35"/>`).join("") + `<path d="M20,0L120,80M100,0L200,80M180,0L280,80M260,0L330,70" stroke="#8a8a88" stroke-width="1.4" opacity="0.3"/>`;
  s += `<path d="M0,16L320,6V30L0,40Z" fill="#e8e8ec" opacity="0.38"/><path d="M0,50L320,44V52L0,58Z" fill="#fff" opacity="0.22"/>`;
  s += Array.from({ length: 7 }, (_, i) => `<path d="M${322 + (i % 2) * 4},${6 + i * 11}q${8 + h2(i, 1) * 14},${(h2(i, 2) - 0.5) * 10} ${12 + h2(i, 3) * 14},${(h2(i, 4) - 0.5) * 14}" stroke="#c8c8cc" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M${-2 - (i % 2) * 4},${8 + i * 11}q${-8 - h2(i, 5) * 12},${(h2(i, 6) - 0.5) * 10} ${-12 - h2(i, 7) * 12},${(h2(i, 8) - 0.5) * 12}" stroke="#c8c8cc" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join("") + `</g>`;
  return s; }
export function wallet(o = {}) {   // 1990 bifold, open: two leather halves, stitching, an ID with the young guard's photo blob, a blue header band, two grey bars, a dollar's green corner, a red stub; 560 x 380
  let s = rc(0, 0, 270, 380, "#4a2e1e") + rc(290, 0, 270, 380, "#4a2e1e") + rc(268, 0, 24, 380, "#2a1a10") + `<path d="M12,12H258V368H12Z M302,12H548V368H302Z" fill="none" stroke="#c8a870" stroke-width="3" stroke-dasharray="8 6"/>`;
  s += `<g transform="translate(${n(302 + (o.id ?? 0) * 0)},${n(60 - (o.id ?? 0) * 20)})">` + rc(0, 0, 230, 150, "#f0ecdc", 1, 6) + rc(0, 0, 230, 34, "#2a4a8a") + rc(14, 48, 70, 84, "#d8b898") + el(49, 82, 20, 24, "#b88a6a") + rc(100, 52, 110, 12, "#aab0b8") + rc(100, 78, 80, 12, "#aab0b8") + `<rect width="230" height="150" rx="6" fill="none" stroke="#1c1a28" stroke-width="3"/></g>`;
  s += `<path d="M20,250L120,230L130,300L30,320Z" fill="#6a9a5a" stroke="#1c1a28" stroke-width="3"/>` + `<g transform="translate(60,310) rotate(-6)">${rc(0, 0, 110, 50, "#c83a2a")}${rc(0, 0, 14, 50, "#a82a1a")}</g>`;
  return s; }
export function knife(o = {}) {   // folding lockback, blade 90 mm with a pale honed bevel and one glint, dark wood handle; origin = the pivot; open pointing +x
  return bl([[-110, -18], [-20, -22], [0, 20], [-110, 22]], "#3a2418") + bl([[-4, -14], [96, -4], [92, 4], [-4, 14]], "#c8ccd4") + `<path d="M-2,8L92,4L96,-2Z" fill="#e8ecf2"/><path d="M0,6L90,2" stroke="#f4f8ff" stroke-width="5"/>` + glint(48, -3, 9, "#ffffff") + `<circle cx="-8" cy="0" r="6" fill="#8a8e98" stroke="#1c1a28" stroke-width="2"/>` + `<path d="M-110,-18L-20,-22L0,20L-110,22Z" fill="none" stroke="#1c1a28" stroke-width="3"/>`; }
export function canvasRoll(o = {}) {   // a rolled canvas 1.2 m x 0.14, painted side IN: pale raw linen outside #d8c8a0 shaded as a cylinder, a dark painted rim at the open end, a SPIRAL cut edge up the body, two ties; 1200 x 140
  let s = rc(0, 0, 1200, 140, "#d8c8a0") + rc(0, 0, 1200, 34, "#ece0c0", 0.6) + rc(0, 104, 1200, 36, "#8a7a56", 0.55) + rc(0, 118, 1200, 22, "#5a4a30", 0.4);
  s += `<path d="M60,140L190,0M220,140L350,0M380,140L510,0M540,140L670,0M700,140L830,0M860,140L990,0M1020,140L1150,0" stroke="#bfa97c" stroke-width="3" opacity="0.5"/>`;
  s += `<path d="M0,126C300,110 600,40 1200,22" stroke="#6a5a3a" stroke-width="5" fill="none"/><path d="M0,132C300,116 600,46 1200,28" stroke="#fff6dc" stroke-width="3" fill="none" opacity="0.7"/>`;   // the spiral cut edge
  s += `<ellipse cx="1190" cy="70" rx="26" ry="70" fill="#3a4a3a" stroke="#1c1a28" stroke-width="4"/><ellipse cx="1190" cy="70" rx="17" ry="47" fill="#d8c8a0"/><ellipse cx="1190" cy="70" rx="9" ry="25" fill="#3a4a3a"/><ellipse cx="1190" cy="70" rx="3" ry="9" fill="#d8c8a0"/>`;
  s += rc(300, -4, 16, 148, "#5a4a30") + rc(860, -4, 16, 148, "#5a4a30");
  return s + `<rect width="1200" height="140" rx="10" fill="none" stroke="#1c1a28" stroke-width="4"/>`; }
export function walkie(o = {}) { return rc(0, 0, 70, 200, "#16161c") + rc(8, 18, 54, 60, "#2a2a34") + rc(8, 90, 54, 90, "#0e0e12") + `<circle cx="56" cy="190" r="4" fill="#6aff8a"/>` + rc(54, -150, 6, 150, "#16161c") + `<rect width="70" height="200" fill="none" stroke="#08080c" stroke-width="3"/>`; }
export function phone(o = {}) {   // 1970s desk phone 200 x 80 base: a sloped body, 12 blank keys, the HANDSET lying in its cradle (ear + mouth caps), a COILED cord to the wall; origin = the base's top-left
  let s = `<path d="M0,80L16,14H184L200,80Z" fill="#cbbf9f" stroke="#1c1a28" stroke-width="4" stroke-linejoin="round"/>` + Array.from({ length: 12 }, (_, i) => `<rect x="${58 + (i % 3) * 30}" y="${28 + Math.floor(i / 3) * 12}" width="24" height="9" rx="2" fill="#f0e8d0" stroke="#1c1a28" stroke-width="1.5"/>`).join("");
  s += `<rect x="40" y="-6" width="14" height="26" fill="#a89c7c" stroke="#1c1a28" stroke-width="2"/><rect x="146" y="-6" width="14" height="26" fill="#a89c7c" stroke="#1c1a28" stroke-width="2"/>`;
  s += `<path d="M-14,-26Q-14,-40 8,-40H192Q214,-40 214,-26V-18Q214,-8 192,-8H8Q-14,-8 -14,-18Z" fill="#cbbf9f" stroke="#1c1a28" stroke-width="4"/><path d="M-4,-33H204" stroke="#fff6dc" stroke-width="4" opacity="0.6"/><ellipse cx="8" cy="-24" rx="22" ry="20" fill="#bdb18f" stroke="#1c1a28" stroke-width="3"/><ellipse cx="192" cy="-24" rx="22" ry="20" fill="#bdb18f" stroke="#1c1a28" stroke-width="3"/>`;
  let d = ""; for (let i = 0; i < 12; i++) { const x = -20 - i * 9, y = 60 + i * 2.5; d += `<ellipse cx="${x}" cy="${y}" rx="12" ry="7" fill="none" stroke="#1c1a28" stroke-width="7"/><ellipse cx="${x}" cy="${y}" rx="12" ry="7" fill="none" stroke="#8a7a5a" stroke-width="3.6"/>`; }
  return s + d; }
export function keyRing(o = {}) {   // MORNING's keys (33a): a steel split ring 44 mm across + 5 keys hanging 62-78 mm (brass, steel, one with a red plastic head, one flat dark). ~125 px tall in all.
  // ORIGIN = the TOP of the ring, the point the fingers close on: put it on the fist's bar point (hand space (0, -120) of the glove / skin hand, see limbs.barAt), the keys hang down (+y) under the fist.
  // o.drop 0..1 (default 0 = held, hanging, swaying a hair): 0-0.2 the ring tilts and the keys slide off the fingers, 0.2-1 they FALL (gravity ease, 900 px = 0.9 m, turning 42 deg, the fan opening), no resting pose.
  const dr = clamp(o.drop ?? 0), u2 = clamp((dr - 0.2) / 0.8), fall = 900 * u2 * u2, tilt = ease(clamp(dr / 0.2)) * 14 + 42 * u2, open = 1 + 0.45 * u2, sw = dr < 0.2 ? Math.sin((o.t ?? 0) * 3) * 1.2 : 0;
  const ink = "#1c1a28", key = (a, len, col, head, i) => `<g transform="rotate(${n(a * open)} 0 44)"><g transform="translate(0,58)"><rect x="-5" y="0" width="10" height="${len - 20}" rx="2" fill="${col}" stroke="${ink}" stroke-width="2.4"/><path d="M5,${len - 34}h7v5h-7zM5,${len - 24}h5v5h-5z" fill="${col}" stroke="${ink}" stroke-width="2"/><path d="M-3,2V${len - 26}" stroke="#ffffff" stroke-width="1.6" opacity="0.5"/>${head}</g></g>`;
  const rnd = (col, rr = 12) => `<circle cx="0" cy="-8" r="${rr}" fill="${col}" stroke="${ink}" stroke-width="2.6"/><circle cx="0" cy="-8" r="${rr * 0.36}" fill="#2a2a34"/>`, cap = `<rect x="-11" y="-20" width="22" height="26" rx="6" fill="#b83228" stroke="${ink}" stroke-width="2.6"/><rect x="-7" y="-16" width="6" height="14" rx="2" fill="#e86a5a" opacity="0.6"/>`, flat = `<path d="M-12,-18h24l4,14h-32z" fill="#3a3a44" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>`;
  const keys = key(-26, 70, "#d6a84a", rnd("#d6a84a"), 0) + key(-12, 78, "#c9ced6", rnd("#c9ced6", 13), 1) + key(2, 66, "#3a3a44", flat, 2) + key(15, 74, "#d6a84a", cap, 3) + key(28, 62, "#c9ced6", rnd("#c9ced6", 11), 4);
  return `<g transform="translate(${n(sw)},${n(fall)}) rotate(${n(tilt)} 0 22)"><circle cx="0" cy="22" r="22" fill="none" stroke="${ink}" stroke-width="9"/>` + keys + `<circle cx="0" cy="22" r="22" fill="none" stroke="#c9ced6" stroke-width="5"/><path d="M-14,10a22,22 0 0,1 12,-10" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.7"/></g>`; }
export function mug(o = {}) { return rc(0, 0, 90, 95, "#6a4430") + el(45, 0, 45, 11, "#2a1a12") + `<path d="M90,20q40,5 0,50" fill="none" stroke="#6a4430" stroke-width="12"/>` + `<path d="M70,0l14,-4l-6,10z" fill="#ece0c8"/>`; }
export function torchere(o = {}) {   // Venetian iron torchere 1.9 m tall: scrolled stem, a drip tray, a thick beeswax candle; origin = the floor centre; flame 0.92-1.0 seeded
  const f = o.flick ?? 1; let s = `<path d="M0,0q-80,-40 0,-110t0,-110M0,-220q80,-40 0,-110" stroke="#1c1a28" stroke-width="12" fill="none"/><path d="M-70,0h140l-20,-24h-100z" fill="#2a2a32" stroke="#1c1a28" stroke-width="4"/><rect x="-6" y="-1600" width="12" height="1580" fill="#2a2a32"/>`;
  for (let i = 0; i < 4; i++) s += `<path d="M0,${-400 - i * 280}q60,-30 0,-90q-60,30 0,90" stroke="#1c1a28" stroke-width="7" fill="none"/>`;
  s += `<ellipse cx="0" cy="-1600" rx="64" ry="14" fill="#2a2a32" stroke="#1c1a28" stroke-width="4"/><rect x="-24" y="-1700" width="48" height="100" fill="#f0e6c8" stroke="#1c1a28" stroke-width="3"/><path d="M-12,-1650q-4,40 0,60M14,-1640q4,30 0,44" stroke="#e8dcb0" stroke-width="7"/>`;
  return o.noFlame ? s : s + `<path d="M0,${-1700 - 70 * f}q18,36 0,70q-18,-34 0,-70z" fill="#ffd060"/><path d="M0,${-1700 - 40 * f}q8,20 0,40q-8,-20 0,-40z" fill="#fff6dc"/>`; }
// the alarm printout (office3 tear): a pale fanfold strip 0.12 x 0.40 m (green bars, punched holes, no lettering) hanging over the printer's front lip from the serrated tear bar [-1.56..-1.44, 0.88, 1.28].
// tear 0: hangs, swaying a little. tear 0..1: the strip tears along the bar (a jagged edge shows on the strip's top and on the stub left at the bar), lifts away up and to the right (0.14 m up, 0.08 m right, 0.06 m back) and turns 28 deg.
// The torn end's top-left corner is at world [-1.56 + 0.08 e, 0.88 + 0.14 e, 1.28 + 0.06 e] (e = ease(tear)): the board's glove pinches there.
function printout(K, t, tear) {
  const e = ease(tear), sw = Math.sin(t * 2.2) * (1 - e) * 5, W = 120, Hh = 400, zig = (y) => { let d = ""; for (let i = 0; i <= 6; i++) d += `L${n(i * W / 6)},${n(y + (i % 2 ? 14 : -4))}`; return d; };
  const strip = (hh, torn) => { let d = `M0,0` + (torn ? zig(0) : `H${W}`).replace(/^L/, "L") + `V${n(hh)}Q${n(W * 0.5 + sw)},${n(hh + 10)} 0,${n(hh - 4)}Z`; return `<path d="${d}" fill="#eef0e2" stroke="#1c1a28" stroke-width="4" stroke-linejoin="round"/>` + Array.from({ length: Math.floor(hh / 40) }, (_, i) => (i % 2 ? "" : `<rect x="12" y="${n(26 + i * 40)}" width="${W - 24}" height="26" fill="#cfe0c8"/>`) + `<circle cx="7" cy="${n(40 + i * 40)}" r="3.4" fill="#2a2a34"/><circle cx="${W - 7}" cy="${n(40 + i * 40)}" r="3.4" fill="#2a2a34"/>`).join("") + Array.from({ length: Math.floor(hh / 80) }, (_, i) => `<path d="M26,${n(46 + i * 80)}h${n(20 + 40 * h2(i, 7))}M26,${n(56 + i * 80)}h${n(30 + 30 * h2(i, 8))}" stroke="#4a4a58" stroke-width="5" stroke-linecap="round"/>`).join(""); };
  const O = [-1.56, 0.88, 1.28], bar = onPlane(K, [-1.6, 0.9, 1.275], [1, 0, 0], [0, -1, 0], 0.001, () => `<rect width="200" height="26" fill="#c9ced6" stroke="#1c1a28" stroke-width="4"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${6 + i * 14},26l7,12l7,-12z" fill="#8b93a3" stroke="#1c1a28" stroke-width="1.6"/>`).join("")}`);
  if (e <= 0) return onPlane(K, O, [1, 0, 0], [0, -1, 0], 0.001, () => `<g transform="translate(0,0)">${strip(Hh, false)}</g>`) + bar;
  const stub = onPlane(K, [O[0], O[1] + 0.012, O[2]], [1, 0, 0], [0, -1, 0], 0.001, () => `<path d="M0,0H${W}V14L${W},14${Array.from({ length: 7 }, (_, i) => `L${n(W - i * W / 6)},${i % 2 ? 4 : 18}`).join("")}Z" fill="#eef0e2" stroke="#1c1a28" stroke-width="4" stroke-linejoin="round"/>`);
  const P0 = [O[0] + 0.08 * e, O[1] + 0.14 * e - 0.02 * Math.sin(Math.PI * e), O[2] + 0.06 * e];
  return bar + stub + onPlane(K, P0, [1, 0, 0], [0, -1, 0], 0.001, () => `<g transform="rotate(${n(28 * e)} 0 0)">${strip(Hh, true)}</g>`); }
// ================================================================ SET 8: SECURITY OFFICE
export function office3(K, t, o = {}) {
  enter(); const B = { x0: -1.8, x1: 1.8, z0: 0, z1: 3.4, h: 2.5 }, Ls = [Lt("office", [0, 2.35, 1.8], { R: 3.6, k: 0.5, hot: "#cfe0ff", gr: 300, glow: 0 }), Lt("office", [1.4, 1.1, 3.15], { R: 2.4, k: 1.3, hot: "#ffcf7a", gr: 300 }), Lt("office", [-0.9, 1.5, 3.2], { R: 1.6, k: 0.5, hot: "#b8c8b0", gr: 260, glow: 0 })];
  let s = `<rect width="1080" height="1920" fill="#1e2640"/>` + shell(K, Ls, B, { floor: "#6a6a72", ceil: "#aaa8a0", wz0: "#b8ae98", wz1: "#b8ae98", wx0: "#b8ae98", wx1: "#b8ae98" }) + floorLines(K, B, 0.5, "#3a3a44", 1.2, 0.4);
  const S = bin(K);
  S.add([-0.9, 1.2, 3.3], bx(K, Ls, [-1.6, 0.9, 3.0], [-0.2, 0.95, 3.4], "#6a6e78", 7000) + [[-1.6], [-0.2]].map(([x], i) => bx(K, Ls, [x - 0.02, 0, 3.0], [x + 0.02, 2.0, 3.04], "#6a6e78", 7001 + i)).join(""), 0);
  for (let i = 0; i < 4; i++) { const x = -1.5 + (i % 2) * 0.62, y = 1.35 + Math.floor(i / 2) * 0.45; S.add([x, y, 3.0], bx(K, Ls, [x, y, 3.05], [x + 0.3, y + 0.3, 3.35], "#9a9a94", 7010 + i) + onPlane(K, [x + 0.27, y + 0.27, 3.049], [-1, 0, 0], [0, -1, 0], 0.54 / 300, () => `<rect width="300" height="300" rx="14" fill="#2e3a34"/>` + rc(30, 60 + i * 20, 240, 120, "#4a5a50") + gdots(300, 300, 50, 20 + i + Math.floor(t * 10), "#c8d4c0", 0.3), { nr: [0, 0, -1] }) + bulb(K, [x + 0.15, y + 0.15, 3.05], 0.1, "#9ab0a0", 0.12), 0.2); }
  for (let i = 0; i < 2; i++) { const x = -1.165 + i * 0.55; S.add([x + 0.2, 0.95, 3.2], bx(K, Ls, [x, 0.95, 3.1], [x + 0.43, 1.04, 3.4], "#a8a8a8", 7020 + i, { w: 1.8 }) + onPlane(K, [x + 0.43, 1.04, 3.095], [-1, 0, 0], [0, -1, 0], 0.001, () => vcr({ eject: i === 0 ? o.eject ?? 0 : 0 }), { nr: [0, 0, -1] }), 0.1); }
  if ((o.eject ?? 0) > 0.05) S.add([-1.0, 0.98, 2.9], onPlane(K, [-0.85 - 0.30 * ease(o.draw ?? 0), 1.0, 3.04 - 0.06 * ease(o.eject)], [-1, 0, 0], [0, 0, -1], 0.001, () => vhs()), 0.2);
  S.add([0.7, 0.4, 2.95], bx(K, Ls, [-0.2, 0, 2.6], [1.6, 0.74, 3.3], "#8a6a48", 7100, { grain: "top", cols: { top: "#8a6a48" } }) + poly3(K, [[0.0, 0.742, 2.7], [1.4, 0.742, 2.7], [1.4, 0.742, 3.2], [0.0, 0.742, 3.2]], "#3a5a3a", 1), 0);
  S.add([0.7, 0.75, 2.95], onPlane(K, [0.7 - 0.28, 0.745, 2.95 + 0.33], [1, 0, 0], [0, 0, -1], 0.001, () => giltFrame(260, 360, 150, { torch: o.torchPass ? [[0.2, 0.2], [0.8, 0.8]] : [], moon: false }) + rc(150, 150, 260, 360, "#3a5a3a", 1), { nr: [0, 1, 0] }), 0.2);
  S.add([1.0, 0.8, 3.0], cylA(K, Ls, [1.4, 0.74, 3.15], [0, 1, 0], 0.07, 0.02, "#d6a84a", 7110) + R.ink3(K, [[1.4, 0.76, 3.15], [1.4, 0.95, 3.15], [1.38, 1.08, 3.15]], { w: 4, col: "#d6a84a" }) + cylA(K, Ls, [1.36, 1.12, 3.15], [0, -1, 0], [0.03, 0.09], 0.1, "#2f6a4a", 7111, { cap: "#fff0c0" }) + glowPx(K, [1.36, 1.0, 3.15], 120, "#ffcf7a", 0.7) + bx(K, Ls, [0.1, 0.742, 2.7], [0.3, 0.77, 2.9], "#cbbf9f", 7112) + cylA(K, Ls, [0.45, 0.742, 2.7], [0, 1, 0], 0.05, 0.04, "#3a3a44", 7113) + cylA(K, Ls, [0.9, 0.742, 2.7], [0, 1, 0], 0.04, 0.09, "#ece8e0", 7114) + bx(K, Ls, [1.0, 0.742, 2.85], [1.25, 0.76, 3.1], "#d8c890", 7115) + cylA(K, Ls, [0.62, 0.742, 2.72], [0, 1, 0], 0.05, 0.012, "#e8e4d4", 7116, { cap: "#d8a860" }), 0.3);
  S.add([-1.5, 0.35, 1.6], bx(K, Ls, [-1.7, 0, 1.3], [-1.3, 0.7, 1.9], "#6a6e78", 7200) + bx(K, Ls, [-1.65, 0.7, 1.35], [-1.35, 0.88, 1.85], "#cbbf9f", 7201) + bx(K, Ls, [-1.45, 0.0, 1.9], [-1.15, 0.04, 2.3], "#ece8e0", 7202) + bx(K, Ls, [-1.62, 0.88, 1.5], [-1.38, 0.9, 1.7], "#f0ece0", 7203) + segs3(K, Array.from({ length: 6 }, (_, i) => [[-1.45, 0.045, 1.95 + i * 0.06], [-1.15, 0.045, 1.95 + i * 0.06]]), "#8aa0c8", 1.4, 0.7), 0.2);
  S.add([0.7, 0.5, 2.2], obx(K, Ls, [0.7, 0.46, 2.2], 40 * D2R, [0.22, 0.03, 0.22], "#2e3240", 7300) + obx(K, Ls, [0.7 + Math.sin(40 * D2R) * 0.22, 0.78, 2.2 + Math.cos(40 * D2R) * 0.22], 40 * D2R, [0.2, 0.18, 0.025], "#2e3240", 7301) + rodI(K, [0.7, 0.08, 2.2], [0.7, 0.44, 2.2], 0.04, "#6a6e78"), 0);
  s += onWall(K, "z", 3.398, 0.2, 1.95, 0.001, () => `<rect width="500" height="320" fill="#b8905c" stroke="#5e3e26" stroke-width="14"/><rect x="40" y="40" width="130" height="170" fill="#f2ecdc"/><rect x="200" y="60" width="140" height="120" fill="#e8e0c8"/>`) + onWall(K, "z", 3.398, -0.4, 1.9, 0.001, () => `<rect width="300" height="380" fill="#f2ecdc" stroke="#1c1a28" stroke-width="4"/><rect x="20" y="20" width="260" height="170" fill="#4a7ab0"/><path d="M110,160l40,-90l40,90z" fill="#f2ecdc"/><rect x="60" y="164" width="180" height="22" fill="#8a5a34"/>${Array.from({ length: 28 }, (_, i) => `<rect x="${20 + (i % 7) * 38}" y="${210 + Math.floor(i / 7) * 40}" width="34" height="34" fill="none" stroke="#1c1a28" stroke-width="1.6"/>`).join("")}`) + bx(K, Ls, [1.0, 1.2, 3.3], [1.3, 1.5, 3.4], "#6a6e78", 7400);
  s += S.out();
  if (o.tear != null || o.printout) s += printout(K, t, clamp(o.tear ?? 0));   // MISSING 7: the alarm printout hangs from the printer's tear bar; tear 0..1 tears it off along the bar and the strip leaves up and to the right
  s += torch(K, [0.0, 1.6, 0.8], [0.5, -0.5, 1.0], 3.0, t, { seed: 6, hit: [[0, 1, 0], 0.745], k: o.torchPass ? 1 : 0.0 });
  s += marks(K, o.marks) + grade(K, Ls, "office", o.amt ?? 0.62, [[[0.7, 0.9, 2.9], 1.2, 0.5]]);
  return leave(s);
}
// ================================================================ SET 9: GRAVES
export function graves3(K, t, o = {}) {
  enter(); const fade = clamp(o.fade ?? 1), Ls = [Lt("rain", [0.3, 3.0, 8.0], { R: 9, k: 1.0, hot: "#cfe4ff", gr: 500, glow: 0 }), Lt("rain", [-0.55, 0.12, 2.75], { R: 1.6, k: 1.0, hot: "#ff7a3a", gr: 260 })];
  let s = `<defs><linearGradient id="gvs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3a5e"/><stop offset="1" stop-color="#1a2a46"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#gvs)"/>`;
  s += lit(K, Ls, [[-14, 0, -3], [14, 0, -3], [14, 0, 24], [-14, 0, 24]], [0, 1, 0], "#2e4a40", 8000) + segs3(K, Array.from({ length: 30 }, (_, i) => [[-8 + i * 0.6, 0.004, 3.4 + h2(i, 1) * 5], [-8 + i * 0.6 + 0.04, 0.004, 3.5 + h2(i, 1) * 5]]), "#6a8a50", 4, 0.5);
  s += segs3(K, Array.from({ length: 70 }, (_, i) => [[-14 + i * 0.4, 0, 12], [-14 + i * 0.4, 1.3, 12]]), "#16161e", 2.4, 0.9) + segs3(K, [[[-14, 1.2, 12], [14, 1.2, 12]]], "#16161e", 3, 0.9);
  for (let i = 0; i < 7; i++) { const x = -9 + i * 3, b = [x, 0, 13.5]; for (let j = 0; j < 7; j++) { const a = h2(i, j, 3) * 1.4 - 0.7; s += rod(K, vadd(b, [0, 0.5 * j * 0.3, 0]), [x + a * 2.6, 3.4 + 2.4 * h2(i, j, 4), 13.5], 0.09 - j * 0.01, "#12121a", { min: 2 }); } }
  s += poly3(K, [[-14, 0.3, 14], [14, 0.3, 14], [14, 2.0, 14], [-14, 2.0, 14]], "#6a86b0", 0.28) + glowPx(K, [2.5, 3.5, 14], 100, "#cfe4ff", 0.7) + bulb(K, [2.5, 3.5, 14], 0.1, "#e8f2ff");
  s += poly3(K, circ3([0.0, 0.004, 1.9], [1, 0, 0], [0, 0, 1], 1.0, 18, 0.55), "#2a3a5a", 0.85);
  const stone = (cx, w, h, z, seed) => { const x0 = cx - w / 2; return onPlane(K, [x0, h, z - 0.075], [1, 0, 0], [0, -1, 0], 0.001, () => { const W_ = w * 1000, H_ = h * 1000; return `<path d="M0,${H_}V${W_ / 2}A${W_ / 2},${W_ / 2} 0 0,1 ${W_},${W_ / 2}V${H_}Z" fill="#6a7488" stroke="#1c1a28" stroke-width="4"/><path d="M${W_ * 0.1},${H_ * 0.96}V${W_ * 0.5}A${W_ * 0.4},${W_ * 0.4} 0 0,1 ${W_ * 0.9},${W_ * 0.5}V${H_ * 0.96}Z" fill="none" stroke="#1c1a28" stroke-width="5" opacity="0.7"/><path d="M0,${W_ / 2}A${W_ / 2},${W_ / 2} 0 0,1 ${W_},${W_ / 2}" fill="none" stroke="#cfe4ff" stroke-width="6" opacity="0.9"/>` + Array.from({ length: 10 }, (_, i) => `<circle cx="${W_ * 0.1 + h2(seed, i, 1) * W_ * 0.8}" cy="${H_ * 0.92 + (h2(seed, i, 2) - 0.5) * 20}" r="${5 + 6 * h2(seed, i, 3)}" fill="#4a6a3a" opacity="0.7"/>`).join("") + `<path d="M${W_ * 0.2},${H_ * 0.5}l40,60M${W_ * 0.7},${H_ * 0.7}l-30,40" stroke="#8a4a1a" stroke-width="12" opacity="0.5"/>`; }, { op: clamp(fade) }) + bx(K, Ls, [x0 + w, 0, z - 0.075], [x0 + w + 0.01, h * 0.9, z + 0.075], "#4a5468", 8010 + seed, { w: 1.4 }); };
  s += stone(-0.55, 0.62, 0.92, 3.0, 1) + stone(0.65, 0.58, 0.80, 3.3, 2);
  s += R.ink3(K, [[-0.9, 0.0, 2.9], [-0.8, 0.0, 2.7]], { w: 1, col: "#000", op: 0 }) + cylA(K, Ls, [-0.55, 0, 2.7], [0, 1, 0], 0.045, 0.12, "#b8282a", 8020, { cap: "#ff8a5a" }) + glowPx(K, [-0.55, 0.1, 2.7], 120, "#ff7a3a", 0.8) + pool3(K, [-0.5, 0.004, 2.6], [1, 0, 0], [0, 0, 1], 0.7, "#ff7a3a", 0.4);
  for (let i = 0; i < 9; i++) s += poly3(K, circ3([-1.6 + h2(i, 4) * 3.2, 0.006, 2.2 + h2(i, 5) * 1.6], [1, 0, 0], [0, 0, 1], 0.05, 6, 0.03), i % 2 ? "#8a4a1a" : "#a8601a", 0.9);
  for (let i = 0; i < 120; i++) { const x = (h2(i, 1) * 1400 - 150 + (t * 120) % 1400) % 1400 - 150, y = (h2(i, 2) * 2100 + t * 900 * (0.8 + 0.4 * h2(i, 3))) % 2100 - 100, l = 18 + 22 * h2(i, 4); s += `<path d="M${n(x)},${n(y)}l${n(-l * 0.14)},${n(l)}" stroke="#b8c8e0" stroke-width="${3 + (i % 2)}" opacity="0.35"/>`; }
  for (let i = 0; i < 10; i++) { const q = proj(K, [-0.6 + h2(i, 7) * 1.8, 0.004, 1.5 + h2(i, 8) * 0.8]); if (q) { const ph = (t * 1.5 + h2(i, 9)) % 1; s += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(14 + 40 * ph)}" ry="${n(4 + 12 * ph)}" fill="none" stroke="#cfe4ff" stroke-width="2" opacity="${n(0.5 * (1 - ph))}"/>`; } }
  s += pool(540, 1900, 700, 160, "#8aa0c0", 0.2) + marks(K, o.marks) + grade(K, Ls, "rain", o.amt ?? 0.38, [[[0, 0.6, 3.2], 1.8, 0.5]]);
  return leave(s);
}
// ================================================================ SET 10: ISABELLA'S PORTRAIT + SET 11: PLAIN DARK
export function isabella3(K, t, o = {}) {
  enter(); const fl = 0.92 + 0.08 * h2(Math.floor(t * 14), 3) + (o.draft && t > 0.8 && t < 1.1 ? -0.1 : 0), cp = [-0.95, 2.30, 3.6], Ls = [Lt("candle", cp, { R: 2.3, k: 1.25 * fl, hot: "#ffcf7a", gr: 400 }), Lt("candle", [0.5, 2.2, 1.2], { R: 4, k: 0.25, hot: "#8fa6d8", glow: 0 })];
  let s = `<rect width="1080" height="1920" fill="#1a1830"/>` + shell(K, Ls, { x0: -3, x1: 3, z0: 0, z1: 4, h: 3.6 }, { floor: "#4a4a52", ceil: "#2a2020", wz0: "#3a2a2a", wz1: "#3a2a2a", wx0: "#3a2a2a", wx1: "#3a2a2a" });
  for (let x = -3; x < 3; x += 0.5) s += poly3(K, WQ("z", 3.995, x, x + 0.46, 0.2, 3.3), "#2e2020", 0.6);
  s += onPlane(K, [-0.545 - 0.0, 3.08, 3.985], [1, 0, 0], [0, -1, 0], 0.001, () => giltFrame(810, 1900, 140, { torch: [[0.15, 0.1], [0.5, 0.5]] }) + `<g transform="translate(140,140)">${rc(0, 0, 810, 1900, "#6a5028")}${Array.from({ length: 22 }, (_, i) => `<path d="M${40 + (i % 4) * 200},${60 + Math.floor(i / 4) * 340}q40,40 0,90q-40,-50 0,-90" fill="#c8a040" opacity="0.5"/>`).join("")}</g>`, { nr: [0, 0, -1] });
  const S = bin(K); S.add([0, 0.3, 3.7], bx(K, Ls, [-0.7, 0, 3.35], [0.7, 0.65, 3.9], "#4a3020", 8100, { grain: "top" }) + cylA(K, Ls, [0.4, 0.65, 3.6], [0, 1, 0], 0.04, 0.1, "#7aa0c8", 8101) + [0, 1, 2].map((i) => `<circle cx="${n((proj(K, [0.4 + (i - 1) * 0.03, 0.78 + (i % 2) * 0.02, 3.6]) || [0, 0])[0])}" cy="${n((proj(K, [0.4 + (i - 1) * 0.03, 0.78 + (i % 2) * 0.02, 3.6]) || [0, 0])[1])}" r="${n(0.014 * pxAt(K, [0.4, 0.78, 3.6]))}" fill="#8a5ac8"/>`).join(""), 0.1);
  S.add([-0.95, 1.0, 3.6], onPlane(K, [-0.95, 0, 3.6], [1, 0, 0], [0, -1, 0], 0.001, () => torchere({ flick: fl, noFlame: 1 }), { nr: [0, 0, -1] }), 0.2);
  s += S.out() + (() => { const q = proj(K, cp); if (!q) return ""; const r = 0.05 * pxAt(K, cp); return `<path d="M${n(q[0])},${n(q[1] - r * 2.2)}q${n(r * 1.1)},${n(r * 2)} 0,${n(r * 3.6)}q${n(-r * 1.1)},${n(-r * 1.6)} 0,${n(-r * 3.6)}z" fill="#ffd060" transform="rotate(${o.draft && t > 0.7 && t < 1.2 ? 14 : 0} ${n(q[0])} ${n(q[1])})"/><path d="M${n(q[0])},${n(q[1] - r * 1.1)}q${n(r * 0.5)},${n(r * 1.0)} 0,${n(r * 1.8)}q${n(-r * 0.5)},${n(-r * 0.8)} 0,${n(-r * 1.8)}z" fill="#fff6dc"/>` + pool(q[0], q[1], 70, 70, "#ffcf7a", 0.7); })();
  s += pool3(K, [-0.95, 2.30, 3.97], [1, 0, 0], [0, 1, 0], 1.1, "#ffcf7a", 0.55 * fl, "screen", [[-0.405, 2.94, 3.97], [0.405, 2.94, 3.97], [0.405, 1.04, 3.97], [-0.405, 1.04, 3.97]]) +   // the candle: a soft pool from the left, clipped to the canvas (the people lib paints the full-length figure on it)
   grade(K, Ls, "candle", o.amt ?? 0.5, [[[0, 2.5, 3.9], 0.9, 0.4]]);
  return leave(s);
}
export function plain3(K, t, o = {}) {   // keyX (MISSING 3): the key light's x in frame px, default 900 (key from screen right). Below 540 the gradient, the rim line and the pool mirror: key from screen left (pool at keyX, rim at the right edge)
  enter(); const id = uid("pg"), kx = o.keyX ?? 900, fl = kx < 540, c0 = fl ? "#2e3a54" : "#1e2638", c1 = fl ? "#1e2638" : "#2e3a54";
  return leave(`<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#${id})"/>` + pool(kx, 800, 800, 1000, "#ffcf7a", 0.42) + `<rect x="${fl ? 1077 : 0}" width="3" height="1920" fill="#8fa6d8" opacity="0.5"/>` + `<rect width="1080" height="1920" fill="none"/>`);
}
// ================================================================ CLOSE-UPS (frame px)
export function sensorLog(t, o = {}) {   // shot 26: the beige printer's platen + 9.5-inch tractor-feed paper scrolling UP, a flat trace, then two blips each with a pair of footprints (no word, no digits)
  const k = o.push ?? 1, sc = 40 * t * (o.scroll ?? 1) + (o.off ?? 0), pw = 820 * k, x0 = 540 - pw / 2, pitch = 43 * k; let s = `<rect width="1080" height="1920" fill="#2a2a34"/>` + rc(0, 0, 1080, 1920, "#1e2236", 0.5);
  s += `<g transform="translate(540,${n(560 - (k - 1) * 360)}) scale(${k}) translate(-540,-560)">`;
  s += rc(60, 420, 960, 170, "#d8cfb8") + rc(60, 420, 960, 22, "#e8e2d0") + rc(60, 560, 960, 30, "#b8ae98") + rc(110, 462, 860, 70, "#8a8472") + `<rect x="${n(130 + 640 * (0.5 + 0.5 * Math.sin(t * 38)))}" y="450" width="70" height="90" fill="#2a2a32" stroke="#1c1a28" stroke-width="4"/>` + `<path d="M110,520H970" stroke="#1c1a28" stroke-width="5"/>`;
  const px0 = 130, W_ = 820; s += rc(px0, 590, W_, 1400, "#f0ece0");
  for (let i = -2; i < 40; i++) { const y = 590 + i * 43 - (sc % 86); if (i % 2 === 0) s += rc(px0, y, W_, 43, "#cfe0c8"); s += `<circle cx="${px0 + 20}" cy="${n(y + 21)}" r="6" fill="#2a2a34"/><circle cx="${px0 + W_ - 20}" cy="${n(y + 21)}" r="6" fill="#2a2a34"/>`; }
  s += `<path d="M${px0 + 44},590V1990M${px0 + W_ - 44},590V1990" stroke="#9a9a90" stroke-width="2" stroke-dasharray="6 6"/>`;
  const by = (y0) => y0 - sc; let d = `M540,590`; const b1 = by(o.blip1 ?? 1450), b2 = by((o.blip1 ?? 1450) + 52);   // two blips 1.2 cm apart
  d += `V${n(b1 - 20)}h60V${n(b1 + 12)}h-60`.replace(/h-60$/, "") + ``;
  d = `M540,590V${n(b1 - 16)}L${n(540 + 70)},${n(b1 - 6)}L540,${n(b1 + 10)}V${n(b2 - 16)}L${n(540 + 70)},${n(b2 - 6)}L540,${n(b2 + 10)}V2000`;
  s += `<path d="${d}" stroke="#2a2a32" stroke-width="7" fill="none" stroke-linejoin="round"/>`;
  const foot = (x, y, a) => `<g transform="translate(${x},${y}) rotate(${a})"><path d="M-30,0q-8,-30 6,-40q18,6 10,34q-4,8 -16,6z" fill="#2a2a32"/><path d="M14,-8q-4,-26 12,-30q14,8 4,30q-4,8 -16,0z" fill="#2a2a32" transform="translate(10,22)"/></g>`;
  s += foot(740, b1 - 4, -20) + foot(740, b2 - 4, 8);
  return s + `</g>` + `<rect width="1080" height="1920" fill="none"/>`; }
export function walletClose(t, o = {}) {   // shot 13: top-down 70 deg on concrete in a cold torch pool; the glove flips the wallet open 0.2-0.6 s, its thumb slides the ID out 1 cm at 1.0-1.4 s; push 1.0 -> 1.12
  const push = 1 + 0.12 * clamp(t / 2.5), open = ease((t - 0.2) / 0.4), sl = ease((t - 1.0) / 0.4), id = uid("wc");
  let s = `<rect width="1080" height="1920" fill="#2e3a4e"/>` + pool(540, 960, 520, 700, "#e6eeff", 0.55) + `<g transform="translate(540,960) scale(${push}) translate(-540,-960)">`;
  for (let i = 0; i < 40; i++) s += `<circle cx="${n(h2(i, 1) * 1080)}" cy="${n(h2(i, 2) * 1920)}" r="${n(2 + 5 * h2(i, 3))}" fill="#1c2434" opacity="0.5"/>`;
  s += `<g transform="translate(${n(540 - 0.65 * 560 * 0.5 * 1.25)},760) scale(1.25,${n(1.25 * 0.94)})">` + `<g transform="translate(${n(280 * (1 - open))},0) scale(${ns(0.001 + open)},1)">${rc(0, 0, 270, 380, "#4a2e1e")}</g>` + wallet({ id: sl }) + `</g>`;
  const hx = 760 - 40 * open, hy = 980 + 40 * (1 - open) - 60 * sl, hr = -12 - 8 * sl;   // the glove's wrist (frame px, before the push), its turn (deg) and scale; o.hand(x, y, rot, s) -> svg replaces the floating glove (it sits inside the push group, so it scales with the wallet)
  s += (o.hand ? o.hand(n(hx), n(hy), n(hr), 1.6) : `<g transform="translate(${n(hx)},${n(hy)}) scale(1.6) rotate(${n(hr)})">${glove("open", 1)}</g>`) + `</g>`;
  return s; }
export function tapePOV(t, o = {}) {   // shot 11: the roll in a glove + three screen-space tape bands (-6, +4, -2 deg), woven, silver sheen, frayed ends; a thin light sliver stays after band 3
  let s = o.bg || `<rect width="1080" height="1920" fill="#1c2a4e"/>`;
  s += `<g transform="translate(540,1440) scale(2.15)"><g transform="translate(-100,-100)">${tape()}</g></g>` + (o.hand ? o.hand(700, 1560, 0, 1.4) : `<g transform="translate(700,1560) scale(1.4)">${glove("open", 1)}</g>`);   // o.hand(x, y, rot, s) -> svg: the board's gloveArm instead of the floating glove (wrist at x, y frame px)
  [[0.2, 0.5, 0.5, 520, -6], [0.7, 1.0, 0.5, 1050, 4], [1.2, 1.5, 0.5, 780, -2]].forEach(([a, b, , y, ang], i) => { const w = ease((t - a) / (b - a)) * 1240; if (w < 4) return; const id = uid("tb");
    s += `<g transform="translate(540,${y}) rotate(${ang}) translate(${n(-620)},-70)"><defs><pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0,0h14M0,7h14M0,0v14M7,0v14" stroke="#7a7a78" stroke-width="1.4" opacity="0.6"/></pattern></defs><path d="M0,0H${n(w)}l${n(-14 * h2(i, 1))},35l${n(10)},35l${n(-12)},35l${n(8)},35H0Z" fill="#9a9a98" stroke="#1c1a28" stroke-width="4"/><rect width="${n(w)}" height="140" fill="url(#${id})"/><rect y="14" width="${n(w)}" height="26" fill="#e8e8ec" opacity="0.4"/><rect y="-6" width="${n(w)}" height="6" fill="#fff6dc" opacity="0.45"/><rect y="140" width="${n(w)}" height="6" fill="#fff6dc" opacity="0.4"/></g>`; });
  if (t > 1.5) s += `<rect x="0" y="0" width="1080" height="9" fill="#f4f0e0" opacity="0.8"/>`;
  return s; }
// ================================================================ CAMS + shot() (as crime-villisca l.1147-1160)
export const CAMS = {};
const cam = (id, set, from, to, o = {}) => { CAMS[id] = { set, from, to: to || from, o }; };
const V3 = (C, T, f3) => ({ C, T, f3 });
const pulse = (t) => ((t % 0.5) < 0.25 && t < 1.25 ? 1 : 0);
cam("1", "lobby", V3([-0.60, 1.17, 4.74], [-0.45, 0.89, 4.06], 1500), V3([-0.58, 1.15, 4.68], [-0.45, 0.89, 4.06], 1580), { bell: (u, t) => pulse(t), feedT: (u, t) => t, amt: 0.40, topDark: 0.5 });
cam("2", "lobby", V3([0.55, 0.32, 3.10], [-0.05, 1.35, 0.0], 1000), V3([0.50, 0.30, 2.80], [-0.05, 1.35, 0.0], 1000), { state: "open", door: (u, t) => (15 + 65 * ease(t / 0.6)) / 95, printsN: 3, marks: (u) => [[lerp(-0.05, 0.05, u), lerp(-0.40, 0.60, u)], [lerp(0.35, 0.40, u), lerp(-0.90, 0.20, u)]] });
cam("3a", "lobby", V3([0.55, 1.30, 0.95], [0.20, 1.05, 0.05], 1500), null, { state: (u, t) => (t < 1.0 ? "open" : "night"), door: (u, t) => 0.84 * (1 - ease((t - 0.2) / 0.8)), printsN: 8, turn: (u, t) => t > 1.0 });
cam("3b", "lobby", V3([0.62, 1.70, 0.10], [-0.20, 1.55, 4.85], 1300), V3([0.20, 1.62, 2.90], [-0.20, 1.55, 4.85], 1800), { printsN: 8, marks: () => [[0.35, 0.5], [-0.25, 4.95]] });
cam("4", "dutch", V3([-1.60, 1.75, 5.60], [-1.60, 2.15, 9.0], 1200), V3([-1.45, 1.95, 7.30], [-1.20, 2.40, 9.0], 1500), { state: "today", stir: 0.6, pools: (u, t) => [{ p: [lerp(-3.4, -0.9, ease((t - 0.3) / 1.3)), 2.6, 8.95], r: 0.95, warm: 1 }] });
cam("5", "lobby", V3([0.25, 1.55, 5.20], [-0.35, 1.45, 3.35], 1500), V3([0.22, 1.56, 5.05], [-0.35, 1.45, 3.35], 1500), { printsN: 8, marks: () => [[-0.30, 3.22], [0.35, 0.90]] });
cam("6", "lobby", V3([0.35, 0.50, 4.95], [0.02, 0.69, 4.42], 1500), V3([0.32, 0.51, 4.85], [0.02, 0.69, 4.42], 1500), { printsN: 8, amt: 0.42, lift: 0.34 });
cam("7", "lobby", V3([0.32, 0.51, 4.85], [0.02, 0.69, 4.42], 1500), V3([0.50, 0.46, 5.15], [0.02, 0.69, 4.42], 1250), { printsN: 8, chairZ: (u) => lerp(4.95, 5.25, u) });
cam("8", "lobby", V3([1.45, 1.35, 1.45], [2.45, 1.50, 2.30], 1200), V3([1.45, 1.35, 1.45], [2.32, 1.15, 2.30], 1500), { printsN: 8, marks: () => [[2.36, 2.30], [1.95, 2.15]] });
cam("9", "lobby", V3([1.00, 1.50, 4.60], [6.0, 1.15, 4.60], 1100), V3([1.00, 1.50, 4.60], [2.50, 1.35, 2.80], 1100), { dim: 0.02, cr: 1, amt: 0.52, printsN: 8, marks: (u) => [[lerp(5.2, 3.1, clamp(u / 0.6)), 4.55], [2.0, 3.9], [2.36, 2.30]] });
cam("10", "lobby", V3([2.50, 2.05, 2.78], [1.85, 1.55, 2.80], 1100), V3([2.50, 2.05, 2.78], [1.85, 1.55, 2.80], 1250), { printsN: 8, marks: () => [[1.65, 2.80], [2.36, 2.30], [2.36, 3.25]] });
cam("11", "lobby", V3([2.25, 1.66, 2.35], [0.2, 1.45, 3.0], 1000), null, { printsN: 8, marks: () => [[2.36, 2.30]] });
cam("12", "basement", V3([0.80, 1.40, 2.75], [0.78, 0.70, 4.40], 1300), V3([0.75, 1.35, 2.95], [0.78, 0.70, 4.40], 1370), { marks: () => [[0.35, 4.55], [1.25, 4.10]] });
cam("13", "insert", null, null, { fn: "walletClose" });
cam("14", "basement", V3([0.35, 0.98, 3.90], [0.35, 0.92, 4.55], 1400), V3([0.35, 0.97, 4.05], [0.35, 0.92, 4.55], 2100), { dim: 0.14, marks: () => [[0.35, 4.55]] });
cam("15a", "courtyard", V3([1.2, 1.2, 0.8], [-0.6, 6.0, 12.0], 800), V3([1.0, 2.0, 1.4], [-0.4, 6.8, 12.0], 800), {});
cam("15b", "courtyard", V3([1.0, 2.0, 1.4], [-0.4, 6.8, 12.0], 800), V3([1.0, 2.0, 1.4], [-0.2, 7.4, 12.5], 1150), {});
cam("16", "basement", V3([0.75, 0.60, 3.80], [0.40, 1.55, 4.55], 1100), V3([0.75, 0.60, 3.80], [0.35, 1.85, 4.55], 1100), { sway: 1, dust: 1, marks: () => [[0.35, 4.55]] });
cam("17a", "dutch", V3([-1.00, 0.38, 6.20], [-1.50, 0.0, 7.60], 1000), V3([-1.15, 0.45, 6.60], [-1.50, 0.0, 7.60], 1000), { lift: 0.07, state: "heist", frameOff: 1, glints: 1, pools: [{ p: [-1.55, 0.02, 7.6], U: [1, 0, 0], V: [0, 0, 1], r: 0.8 }] });
cam("17b", "dutch", V3([-1.30, 0.75, 7.20], [-1.30, 0.06, 7.45], 1500), null, { state: "heist", frameOff: 1, pools: [{ p: [-1.3, 0.02, 7.45], U: [1, 0, 0], V: [0, 0, 1], r: 0.6 }] });
cam("18a", "dutch", V3([-0.60, 1.20, 6.00], [-1.50, 0.75, 7.40], 1100), null, { state: "heist", frameOff: 1, canvas: 1, dim: 0.14, pools: [{ p: [-1.5, 1.0, 7.4], U: [1, 0, 0], V: [0, 0, 1], r: 0.8 }] });
cam("18b", "basement", V3([0.75, 0.95, 4.00], [0.35, 0.95, 4.55], 1400), null, { lift: 0.14, hanger: 1, marks: () => [[0.35, 4.55]] });
cam("18c", "dutch", V3([-0.90, 1.10, 6.60], [-1.45, 0.90, 7.50], 1200), null, { state: "heist", frameOff: 1, canvas: 1 });
cam("18d", "basement", V3([0.75, 0.50, 3.45], [1.25, 0.45, 4.10], 1300), null, { rattle: 1, marks: () => [[1.25, 4.10]] });
cam("18e", "dutch", V3([-1.10, 1.05, 6.40], [-1.45, 1.15, 7.50], 1100), null, { state: "heist", frameOff: 1, canvas: 2 });
cam("20", "dutch", V3([-1.20, 1.45, 3.40], [-2.55, 1.35, 4.30], 1300), V3([-1.20, 1.45, 3.40], [-2.55, 1.60, 4.30], 1450), { dim: 0.16, state: "heist", lift: (u) => ease(u), glints: 1, amt: 0.4, pools: [{ p: [-2.9, 1.35, 4.3], U: [0, 0, 1], V: [0, 1, 0], r: 0.7, op: 0.3 }, { lift: 0.07, p: [-2.0, 0.01, 3.9], U: [1, 0, 0], V: [0, 0, 1], r: 1.4, op: 0.4 }] });
cam("21a", "dutch", V3([1.40, 1.50, 4.60], [3.90, 1.55, 6.90], 1100), V3([1.40, 1.50, 4.60], [3.60, 0.90, 7.80], 1100), { state: "heist", frameOff: 1, spOff: 1 });
cam("21b", "dutch", V3([3.25, 1.25, 5.85], [3.98, 1.20, 6.20], 1500), V3([3.25, 1.25, 5.85], [3.98, 1.20, 6.20], 1800), { state: "heist", frameOff: 1, spOff: 1 });
cam("22a", "courtyard", V3([-9.2, 6.25, 9.0], [-5.2, 6.0, 9.0], 1200), V3([-9.2, 6.25, 9.5], [-5.2, 6.0, 9.5], 1200), { dim: 0.05, loggia: 1, marks: (u) => [[-5.9, lerp(10.5, 8.0, u), 4.8], [-6.3, lerp(10.5, 8.0, u), 4.8]] });
cam("22b", "lobby", V3([-0.60, 1.20, 4.90], [-0.75, 0.82, 4.10], 1300), V3([-0.62, 1.15, 4.75], [-0.75, 0.82, 4.10], 1300), { state: "empty", steam: false });
cam("23a", "gallery", V3([0.85, 1.20, 5.65], [1.18, 1.25, 5.55], 1500), V3([0.85, 1.20, 5.65], [1.10, 0.20, 5.80], 1500), { lift: 0.32, screws: 2, screwsOnFloor: 2, screwdriver: (u) => (u < 0.5 ? 1 : 0) });
cam("23b", "gallery", V3([0.10, 2.15, 5.30], [1.15, 2.30, 6.0], 1400), null, { dim: 0.15, hang: 1, screws: 8, snap: (u, t) => ease((t - 0.7) / 0.3) });
cam("24", "blue", V3([0.10, 1.62, 3.55], [-0.05, 1.68, 5.50], 1500), V3([0.10, 1.64, 3.75], [-0.05, 1.68, 5.50], 1500), { dim: 0.12, state: "armed" });
cam("25", "blue", V3([0.10, 1.64, 3.75], [-0.05, 1.68, 5.50], 1500), V3([0.10, 1.66, 3.95], [-0.05, 1.72, 5.50], 1650), { dim: 0.22, state: "gone" });
cam("26", "insert", null, null, { fn: "sensorLog" });
cam("27a", "blue", V3([-2.00, 1.50, 0.50], [0.50, 1.30, 4.60], 950), V3([-2.00, 1.50, 0.50], [-0.20, 1.30, 4.60], 950), { state: "memory", blink: (u, t) => (t > 0.4 && t < 0.58 ? 1 : 0), marks: (u) => [[lerp(0.9, 0.2, u), lerp(2.6, 3.6, u)]] });
cam("27b", "blue", V3([-0.90, 1.60, 2.40], [0.25, 1.50, 5.0], 1300), null, { state: "memory", blink: (u, t) => (t > 1.2 && t < 1.38 ? 1 : 0), marks: () => [[0.2, 3.6]] });
cam("28a", "lobby", V3([0.90, 1.60, 2.60], [-0.10, 1.30, -3.0], 1100), null, { state: "open", door: (u, t) => 70 / 95 * ease(t / 1.0), mode: "memory", marks: () => [[0.0, 0.45]] });
cam("28b", "street", V3([0.50, 1.55, -1.90], [0.0, 1.62, 0.20], 1800), null, { dim: 0.12, mode: "memory", marks: () => [[0.0, 0.0]] });
cam("29", "basement", V3([0.50, 0.95, 3.75], [0.30, 0.90, 4.55], 1200), V3([0.45, 0.93, 4.00], [0.30, 0.90, 4.55], 1400), { marks: () => [[0.35, 4.55], [1.25, 4.10]] });
cam("30", "basement", V3([0.62, 0.85, 5.30], [0.62, 1.55, 3.70], 1300), null, { dim: 0.09, torch: 1, glare: 1, marks: () => [[0.35, 4.55], [1.25, 4.10], [0.30, 3.55], [0.95, 3.45]] });
cam("31a", "office", V3([-0.95, 1.05, 2.50], [-0.95, 0.95, 3.35], 1500), null, { lift: 0.18, eject: (u, t) => ease(t / 1.2) });
cam("31b", "office", V3([-1.20, 1.10, 1.00], [-1.50, 0.85, 1.60], 1400), null, { printout: 1 });
cam("31c", "office", V3([0.70, 1.85, 2.20], [0.70, 0.75, 2.95], 1300), V3([0.70, 1.70, 2.45], [0.70, 0.75, 2.95], 1300), { dim: 0.16, torchPass: 1 });
cam("32a", "street", V3([1.40, 1.15, -5.40], [-0.90, 1.05, -2.20], 1200), null, { lift: 0.14, hatch: 1, rolls: 1, marks: () => [[-0.9, -2.6], [-1.5, -2.6]] });
cam("32b", "street", V3([1.00, 0.30, -4.00], [-8.0, 0.45, -4.20], 1100), null, { lift: 0.32, hatch: 0.6, inside: 1, go: (u) => u, exhaust: 1 });
cam("33a", "basement", V3([-0.55, 1.30, 4.95], [1.60, 1.00, 3.60], 1500), V3([-0.55, 1.30, 4.95], [1.60, 1.00, 3.60], 1900), { dim: 0.30, morning: 1, topDoor: 1, mTorch: 1, marks: () => [[0.35, 4.55], [1.25, 4.10], [2.35, 2.75, 0.19], [1.95, 3.40]] });
cam("33b", "dutch", V3([0.50, 1.60, 4.00], [-1.60, 2.00, 9.0], 1000), V3([0.30, 1.60, 4.40], [-1.60, 2.00, 9.0], 1000), { state: "morning", frameOff: 1, spOff: 0 });
cam("35", "graves", V3([0.10, 1.50, -1.80], [0.05, 1.10, 3.20], 1100), V3([0.05, 1.05, 1.20], [0.05, 0.55, 3.20], 1300), { lift: 0.1, fade: (u) => ease((u * 3.4 - 0.6) / 1.8), marks: (u) => (u < 0.7 ? [[-0.55, 3.05], [0.65, 3.35]] : []) });
cam("35b", "plain", V3([0, 1.62, 3.9], [0, 1.60, 5.4], 1500), V3([0, 1.62, 4.1], [0, 1.60, 5.4], 1500), {});
cam("36a", "dutch", V3([-0.60, 1.50, 4.40], [-2.00, 1.70, 8.60], 1000), V3([-0.80, 1.52, 4.90], [-2.00, 1.70, 8.60], 1000), { state: "today", poster: 1 });
cam("36b", "dutch", V3([-0.80, 1.52, 4.90], [-2.00, 1.70, 8.60], 1000), V3([-1.00, 1.55, 5.40], [-2.30, 1.50, 7.80], 1250), { state: "today", poster: 1 });
cam("37a", "isabella", V3([0.20, 1.90, 1.20], [0, 2.20, 4.0], 1100), V3([0.15, 2.10, 2.00], [0, 2.20, 4.0], 1100), {});
cam("37b", "isabella", V3([0.15, 2.10, 2.00], [0, 2.20, 4.0], 1400), V3([0.10, 2.40, 2.80], [0, 2.52, 4.0], 1800), { lift: 0.12, draft: 1 });
cam("38", "dutch", V3([-1.25, 1.80, 5.00], [-1.25, 2.30, 9.0], 1100), V3([-1.35, 2.20, 6.60], [-1.20, 2.45, 9.0], 1350), { state: "today", stir: 0.6, blink: (u, t) => (t > 1.8 && t < 1.98 ? 1 : 0), pools: (u, t) => (t > 0.6 && t < 1.6 ? [{ p: [lerp(-3.0, 0.5, (t - 0.6)), 2.5, 8.95], r: 0.95, warm: 1 }] : []) });
export const SHOT_IDS = Object.keys(CAMS);
const SETS = { lobby: lobby3, basement: basement3, courtyard: courtyard3, dutch: dutch3, gallery: gallery3, blue: blue3, office: office3, graves: graves3, isabella: isabella3, plain: plain3, street: street3 };
export const shotCam = (id, u = 0) => { const P = CAMS[id]; if (!P || !P.from) return null; return mkCam(lerp3(P.from.C, P.to.C, u), lerp3(P.from.T, P.to.T, u), lerp(P.from.f3, P.to.f3, u)); };
export function shot(id, u = 0, t = 0, over = {}) {
  const P = CAMS[id]; if (!P) throw new Error(`crime-heist-sets: no shot ${id}`);
  if (P.set === "insert") return (P.o.fn === "walletClose" ? walletClose(t, { hand: over.hand }) : sensorLog(t, { push: 1 + 0.6 * ease(u), off: 0, blip1: 1560 }));
  const o = { ...P.o, ...over }, oo = { u, t }, K = over.cam ? mkCam(over.cam.C, over.cam.T, over.cam.f3) : shotCam(id, u);
  for (const k of Object.keys(o)) { const v = o[k]; oo[k] = typeof v === "function" ? v(u, t, oo, K) : v; }
  if (id === "11") return tapePOV(t, { bg: lobby3(K, t, oo), hand: over.hand });
  const body = SETS[P.set](K, t, oo);   // dim / lift = the per-shot measured trim toward the A8 band (a multiply / screen veil), recorded in measure-v1.txt
  return body + (oo.dim ? `<rect width="1080" height="1920" fill="#0a1020" opacity="${oo.dim}"/>` : "") + (oo.lift ? `<rect width="1080" height="1920" fill="#4a5a7a" opacity="${oo.lift}" style="mix-blend-mode:screen"/>` : "");
}
export const sets = { lobby: lobby3, corridor: (K, t, o = {}) => lobby3(K, t, { ...o, cr: 1 }), street: street3, basement: basement3, courtyard: courtyard3, dutch: dutch3, gallery: gallery3, blue: blue3, office: office3, graves: graves3, isabella: isabella3, plain: plain3 };
export const props = { maglite, cuffs, tape, wallet, knife, vcr, vhs, canvasRoll, walkie, phone, mug, torchere, sensorPIR, eagle, keyRing };
export { cctvFeedBox as cctvFeedBoxX };
export const GH = { shot, shotCam, SHOT_IDS, CAMS, MODES, sets, props, art, torch, cctvFeed, sensorLog, walletClose, tapePOV, mark, DEFS: SG_DEFS + DEPTH_DEFS };
