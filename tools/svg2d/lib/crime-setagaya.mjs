// SomeOnesCrime: the Setagaya family murder (Tokyo, 30 Dec 2000). Set + prop + people design in the old hand-inked cel
// look (Opus sets, props and light; people (heads, faces, hair) by Fable 5.2, v5, 1 Dec 2026).
// Brief: storyboards/series/crime/setagaya/SHOTS.md + the story v2 table (shot S<nn> = line L<nn>).
// Kit: ./oldcel.mjs (ink) + ./oldcel3d.mjs (pinhole 3D, cards) + ./limbs.mjs (attachedArm for arms from a frame edge,
// attachedNeck for every neck) + a few home props of ./crime-closet.mjs (kettle, rice cooker, magnets, bottles, towel).
// Every set is fn(K, t, o) -> SVG for camera K (mkCam). People are flat cards in design mm (feet at 0,0; MPP 0.001).
// RULES drawn in: no gore (no blood, no bodies, the family only in the fridge photo), THE MAN's face is never seen (hat
// brim shadow + handkerchief mask, no profile in any view), night = deep blue moon + one warm motivated pool per room
// (bath panel + hall spill, range-hood lamp, fridge light, CRT glow, night light), no lettering except clock faces and
// the calendar's 30. Hands: one clean silhouette, a thumb, 3-4 short joined lobes (the limbs.mjs 'simple' look).
// Deterministic: seeds + h2() + t only (no Math.random, no wall clock).
import { PAL, n, lerp, clamp, mix, rng, pp, ell, g, ink, fine, shape, poly, tube, dots, ticks, glint, setInk, setInkStable, smooth, ns } from "./oldcel.mjs";
import { mkCam, toCam, proj, P3, L3, onScr, pth, h2, cen, vsub, vdot, vnorm, vadd, vcross, face3, line3, card } from "./oldcel3d.mjs";
import { attachedArm, attachedNeck } from "./limbs.mjs";
import { kettle, riceCooker, magnet, teapot, pottedPlant } from "./crime-closet.mjs";
export { mkCam };
PAL.ink = "#1b1826";   // this episode: a blue-black ink (process-local, set after the imports so it wins)
const PI = Math.PI, abs = Math.abs, NEAR_P = 0.25;   // NEAR_P = the near plane of oldcel3d.mjs (NEAR)
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ramp = (v, a, b) => clamp((v - a) / (b - a));
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (c, L) => toHex(hex(c).map((v, i) => v * L[i]));
const op_ = (svg, o) => `<g opacity="${n(o * 100) / 100}">${svg}</g>`;
let UID = 0; const uid = (p) => `sg${p}${UID++}`;
export const resetIds = () => { UID = 0; };
// cue times (shot-relative seconds), set by the board from the voice words (setagaya.mjs), read by the shots below
export const CUE = {};

// ================================================================ palette (day colours; night is the light model below)
export const SG = {
  wall: "#ece6d8", wallB: "#e3dccb", ceil: "#efeae0", floor: "#b8875a", floorD: "#9a6c44", tatami: "#c9c48a",
  cab: "#dcc29a", cabD: "#b89a72", counter: "#d9d6cf", steel: "#c4c8cc", fridge: "#e9e5d8", trim: "#f4f0e6",
  tub: "#eeeae0", tile: "#dfe4e2", tileJ: "#c7ccca", glass: "#cdd8e6", rail: "#a87a4e",
  coat: "#1d1e28", coatL: "#3a3d52", coatR: "#7f9ad0", hat: "#8c8b8e", hatD: "#6c6b70", band: "#17161c",
  scarf: "#2f5a3c", sweat: "#c9c9cc", sleeve: "#b7a3d9", glove: "#241f26", bag: "#23242c", jeans: "#2d3550", shoe: "#f2f1ec",
  hanky: "#a9acb8", mask: "#6f7690", skin: "#f0c6a3", skinS: "#d49c7e", skinH: "#f8dcc4", blush: "#eba08c", lip: "#a85c55", iris: "#3a2418",
  moon: "#cfe0ff", moonD: "#8fa6d8", night: "#1f2d52", warm: "#ffc27a", fridgeL: "#f6f2e2", crt: "#f2ead0",
  ice: "#f6efe0", tea: "#c88a3a", melon: "#b9d77a", melonR: "#5f8a3a", red: "#d8433a", pine: "#3f6a3a", bamboo: "#8fb06a",
};
// ================================================================ light model
// LS = { amb: [r,g,b] multipliers, moon: { dir: unit vector TOWARD the moon, col }, pts: [{ pos, col, R, k }] }. A face is
// its day colour multiplied by the light that reaches it: the blue ambient + the moon on faces turned to it + warm points.
const LIGHTS = {
  blue: [0.34, 0.39, 0.62],   // night ambient indoors (shadow wall #3d426e-ish on an off-white wall)
  moon: [0.36, 0.43, 0.62], warm: [1.0, 0.72, 0.42], fridge: [0.98, 0.96, 0.86], crt: [0.92, 0.9, 0.82], night: [1.0, 0.62, 0.36],
};
export function lightAt(LS, p, nr) {
  const e = LS.amb.slice();
  if (LS.moon && nr) { const l = Math.max(0, vdot(nr, LS.moon.dir)); for (let i = 0; i < 3; i++) e[i] += LS.moon.col[i] * l * (LS.moon.k ?? 1); }
  for (const L of LS.pts || []) {
    if (!L.k) continue; const d = vsub(L.pos, p), dist = Math.hypot(d[0], d[1], d[2]) || 1e-3, lam = nr ? Math.max(0, vdot(nr, d) / dist) : 0.7;
    const f = L.k * (0.25 + 0.75 * lam) / (1 + (dist / L.R) ** 2); for (let i = 0; i < 3; i++) e[i] += L.col[i] * f;
  }
  return e;
}
export const lit = (LS, c, p, nr) => (LS ? mul(c, lightAt(LS, Array.isArray(p[0]) ? cen(p) : p, nr)) : c);
// a figure / card toned as a whole: the light at its chest, as a colour function (every fill of the card goes through it)
export const toneFn = (LS, p, nr = null, lo = 0.0) => (LS ? ((c) => mul(c, lightAt(LS, p, nr).map((v) => Math.max(v, lo)))) : (c) => c);

// ================================================================ 3D helpers
export function bin(K) { const L = []; return { add(p, svg, bias = 0) { if (!svg) return; const c = toCam(K, p); if (c[2] < 0.2) return; L.push([c[2] + bias, svg]); }, out() { return L.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(""); } }; }
export const F = (K, LS, P, nr, col, seed, o = {}) => face3(K, P, o.flat ? col : lit(LS, col, P, nr), { seed, nr: o.cull === false ? null : nr, w: o.w ?? 2.6, line: o.line ?? true });
// an axis-aligned box a..b (min, max corners). o.cols = { top, front (-z), back (+z), left (-x), right (+x), bottom }
export function box(K, LS, a, b, col, seed, o = {}) {
  const [x0, y0, z0] = a, [x1, y1, z1] = b, c = o.cols || {}, sk = o.skip || "";
  const fs = [
    ["top", [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0]], ["bottom", [[x0, y0, z0], [x0, y0, z1], [x1, y0, z1], [x1, y0, z0]], [0, -1, 0]],
    ["front", [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1]], ["back", [[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]], [0, 0, 1]],
    ["left", [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]], [-1, 0, 0]], ["right", [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0]],
  ];
  return fs.filter(([k]) => !sk.includes(k)).map(([k, P, nr], i) => F(K, LS, P, nr, c[k] || col, seed + i, o)).join("");
}
export const boxC = (K, LS, c, s, col, seed, o) => box(K, LS, [c[0] - s[0] / 2, c[1], c[2] - s[2] / 2], [c[0] + s[0] / 2, c[1] + s[1], c[2] + s[2] / 2], col, seed, o);
const circ3 = (C, U, V, r, k = 24, ry = r) => Array.from({ length: k }, (_, i) => { const a = i / k * 2 * PI; return vadd(vadd(C, U, Math.cos(a) * r), V, Math.sin(a) * ry); });
// a soft light pool on a plane through c (U, V span it): radial gradient (5 stops) mapped to the projected ellipse
export function pool3(K, c, U, V, r, col, op = 0.5, blend = "screen", clipQ = null, ry = r) {
  const C = proj(K, c), A = proj(K, vadd(c, U, r)), B = proj(K, vadd(c, V, ry)); if (!C || !A || !B) return "";
  // Sol pre-check fix 6 (S35 SNAP): a pool whose edge point reaches the near plane used to vanish in one frame; it now eases out over the last ~8 frames before
  op *= ease(clamp((Math.min(toCam(K, c)[2], toCam(K, vadd(c, U, r))[2], toCam(K, vadd(c, V, ry))[2]) - NEAR_P) / 0.025));
  if (op < 0.004) return "";
  const id = uid("pl"), m = [A[0] - C[0], A[1] - C[1], B[0] - C[0], B[1] - C[1], C[0], C[1]].map(n).join(",");
  const shp = clipQ || P3(K, circ3(c, U, V, r * 1.02, 28, ry * 1.02)); if (!shp) return "";
  return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="matrix(${m})"><stop offset="0" stop-color="${col}" stop-opacity="${n(op * 100) / 100}"/><stop offset="0.3" stop-color="${col}" stop-opacity="${n(op * 70) / 100}"/><stop offset="0.55" stop-color="${col}" stop-opacity="${n(op * 36) / 100}"/><stop offset="0.8" stop-color="${col}" stop-opacity="${n(op * 11) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><path d="${pth(shp)}Z" fill="url(#${id})" style="mix-blend-mode:${blend}"/>`;
}
// screen-space soft glow (a lamp's halo in the air, a screen's bloom)
export function glow(x, y, rx, ry, col, op = 0.5, blend = "screen") { const id = uid("gw"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${n(op * 100) / 100}"/><stop offset="0.35" stop-color="${col}" stop-opacity="${n(op * 55) / 100}"/><stop offset="0.7" stop-color="${col}" stop-opacity="${n(op * 15) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#${id})" style="mix-blend-mode:${blend}"/>`; }
// a crisp moon patch: a window polygon cast along the moon direction onto a plane (nrm . p = d)
export function castOn(pts, dir, nrm, d) { return pts.map((p) => { const t = (vdot(nrm, p) - d) / (vdot(nrm, dir) || 1e-6); return vadd(p, dir, -t); }); }
// a dark soft cast shadow (normal blend, unlike patch() which is a screen-blended light)
export function shade3(K, pts3, op = 0.5, blur = 2, col = "#05071a") { const q = P3(K, pts3); if (!q) return ""; return `<path d="${pth(q)}Z" fill="${col}" opacity="${n(op * 100) / 100}"${blur ? ` filter="url(#sgb${blur})"` : ""}/>`; }
export function patch(K, pts3, col = SG.moon, op = 0.5, blur = 2) { const q = P3(K, pts3); if (!q) return ""; return `<path d="${pth(q)}Z" fill="${col}" opacity="${n(op * 100) / 100}" style="mix-blend-mode:screen"${blur ? ` filter="url(#sgb${blur})"` : ""}/>`; }
// contact shadow: two soft ellipses on the floor (y) under an object
export function contact(K, c, rx, rz, op = 0.35, y = 0.003) { let s = ""; for (const [k, o] of [[1.5, 0.45], [1, 1]]) { const q = P3(K, circ3([c[0], (c[1] ?? 0) + y, c[2]], [1, 0, 0], [0, 0, 1], rx * k, 20, rz * k)); if (q) s += `<path d="${pth(q)}Z" fill="#0c0a1c" opacity="${n(op * o * 100) / 100}" filter="url(#sgb4)"/>`; } return s; }
export const DEFS = [2, 4, 8, 16].map((b) => `<filter id="sgb${b}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${b}"/></filter>`).join("")
  + `<filter id="sgsil" x="-30%" y="-30%" width="160%" height="160%"><feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.06  0 0 0 0 0.16  0 0 0 0.85 0"/><feGaussianBlur stdDeviation="5"/></filter>`;
// a flat card (design px) on a world plane: origin O, U = the card's +x direction, V = the card's -y direction (up)
export function decal(K, O, U, V, mpp, build) {
  const o = proj(K, O), a = proj(K, vadd(O, U, mpp * 100)), b = proj(K, vadd(O, V, mpp * 100)); if (!o || !a || !b) return "";
  const m = [(a[0] - o[0]) / 100, (a[1] - o[1]) / 100, -(b[0] - o[0]) / 100, -(b[1] - o[1]) / 100, o[0], o[1]];
  const k = Math.sqrt(abs(m[0] * m[3] - m[1] * m[2])); setInk(clamp(1 / k, 0.3, 6)); const inner = build(k); setInk(1);
  return `<g transform="matrix(${m.map((v) => Math.round(v * 1e4) / 1e4).join(",")})">${inner}</g>`;
}
// a card standing at a world point, kept upright and facing the camera, with its light (build(T) gets the tone fn)
export function standee(K, S, LS, pos, mpp, build, o = {}) {
  const T = o.T || toneFn(LS, vadd(pos, [0, o.ly ?? 1.2, 0]), o.nr || null, o.lo ?? 0); const c = card(K, pos, mpp, () => build(T), { minZ: 0.3, ...o }); if (c) S.add(pos, c.svg, o.bias || 0); return c;
}

// ================================================================ hands (the limbs.mjs 'simple' look, in the arm's frame)
// wrist at (0,0), fingers up (-y), 180 units palm width; ONE silhouette: all ink first, then all fill; a thumb; 4 short
// joined lobes; a fist folds the thumb over the front. 'hold': the closed fist round a bar (d = its thickness, units).
const HPOSE = { open: [86, 104, 96, 72], palm: [100, 112, 106, 88], grip: [20, 28, 24, 14], point: [158, 24, 22, 12], relax: [64, 80, 74, 54] };
export function handShape(pose, fill, o = {}) {
  const INK = PAL.ink, sh = o.shade || mix(fill, "#2a1a20", 0.35), FW = 48;
  if (pose === "hold") {
    const d = o.d ?? 34, t = -120 - d / 2, b = -120 + d / 2;
    let s = `<path d="M-88,6 Q-102,-80 -94,${n(t - 40)} Q0,${n(t - 70)} 94,${n(t - 40)} Q104,-80 86,6 Q0,34 -88,6 Z" fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    if (o.bar) s += `<rect x="-130" y="${n(t)}" width="260" height="${n(d)}" fill="${o.bar}" stroke="${INK}" stroke-width="3"/>`;
    const band = [[-66, 4], [-22, 12], [22, 9], [66, 0]].map(([fx, dl]) => `M${fx},${n(t - 14)} L${fx},${n(b - 12 + dl)}`).join(" ");
    s += `<path d="${band}" fill="none" stroke="${INK}" stroke-width="${FW + 8}" stroke-linecap="round"/><path d="${band}" fill="none" stroke="${fill}" stroke-width="${FW}" stroke-linecap="round"/>`;
    const th = `M-76,-24 Q-108,${n(b + 14)} -70,${n(b + 6)} L-30,${n(b + 2)}`;
    return s + `<path d="${th}" fill="none" stroke="${INK}" stroke-width="50" stroke-linecap="round" stroke-linejoin="round"/><path d="${th}" fill="none" stroke="${fill}" stroke-width="42" stroke-linecap="round"/>` + `<path d="M-58,-30 Q-4,-8 46,-28" fill="none" stroke="${sh}" stroke-width="4" opacity="0.6"/>`;
  }
  const lens = HPOSE[pose] || HPOSE.relax, fist = pose === "grip" || pose === "point", fan = pose === "open" ? [-6, -2, 2, 7] : [0, 0, 0, 0], th = pose === "palm" || pose === "open" ? 0.75 : 0.35;
  const parts = [`M-88,6 Q-102,-80 -89,-170 L89,-170 Q104,-80 86,6 Q0,34 -88,6 Z`];
  [-66, -22, 22, 66].forEach((fx, i) => parts.push([`M${fx},-160 L${fx + fan[i]},${-170 - lens[i]}`, FW]));
  const thumb = fist ? [`M-74,-34 Q-106,-116 -52,-120 L-6,-114`, 44] : [`M-62,-36 Q-122,-58 ${n(-112 - 50 * th)},${n(-160 + 40 * th)}`, 48];
  if (!fist) parts.push(thumb);
  const inkP = ([d, w]) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 8}" stroke-linecap="round" stroke-linejoin="round"/>`, fillP = ([d, w]) => `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let s = `<path d="${parts[0]}" fill="${INK}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` + parts.slice(1).map(inkP).join("") + `<path d="${parts[0]}" fill="${fill}"/>` + parts.slice(1).map(fillP).join("");
  if (fist) s += `<path d="M-30,-164 Q24,-150 80,-166" fill="none" stroke="${sh}" stroke-width="5" stroke-linecap="round" opacity="0.6"/>` + inkP(thumb) + fillP(thumb);
  else s += `<path d="M-56,-30 Q-4,-6 48,-28" fill="none" stroke="${sh}" stroke-width="4" stroke-linecap="round" opacity="0.55"/>`;
  if (o.glove) s += `<path d="M-70,-120 Q-20,-150 40,-128" fill="none" stroke="${o.glove}" stroke-width="7" stroke-linecap="round" opacity="0.55"/>`;   // the glove's sheen
  return s;
}
// a hand at the wrist w, pointing along angle ang (deg, 0 = fingers up), scale k (1 = 180 units palm)
export const handAt = (w, ang, k, pose, fill, o = {}) => `<g transform="translate(${n(w[0])},${n(w[1])}) rotate(${n(ang)}) scale(${n((o.flip ? -k : k) * (o.sx ?? 1) * 1000) / 1000},${k})">${handShape(pose, fill, o)}</g>`;   // o.sx < 1: the palm seen edge-on (a flat hand under a thing)

// ================================================================ the people rig
// Design units = mm, feet at (0,0), up = -y. Card scale MPP = 0.001. Proportions (guide A4): head 1 : 6.4 of height,
// legs about half, trunk <= 2.5 head heights, fingertips at mid-thigh with the elbow at the waist, arms by 2-bone IK so a
// reaching arm is as long as a hanging one. View: yaw 0 front, 0.5 true 3/4 (far shoulder 70 %), 1 side; back = true.
export const MPP = 0.001;
export const WHO = {
  man: { H: 1700, sh: 445, hip: 330, coat: SG.coat, hem: 190, legs: SG.jeans, shoe: SG.shoe, skin: SG.skin, hand: SG.glove, glove: true, kind: "man" },
  grandma: { H: 1520, sh: 410, hip: 340, legK: 0.44, coat: "#7a3a4a", hem: 430, legs: "#4a4048", shoe: "#2a2228", skin: "#f2cbb0", hand: "#f2cbb0", kind: "grandma" },
  detA: { H: 1690, sh: 470, hip: 330, coat: "#5a5048", hem: 380, legs: "#3a3a40", shoe: "#2a2020", skin: "#e8b896", hand: "#e8b896", kind: "detA", open: true, suit: "#3c3e46", tie: "#8a3a3a" },
  detB: { H: 1750, sh: 470, hip: 320, coat: "#262c40", hem: 110, legs: "#262c40", shoe: "#1e1a1a", skin: "#efc09c", hand: "#efc09c", kind: "detB", suit: "#262c40", tie: "#3a5a8a", shirtSleeve: false, hem2: 1 },
  forensic: { H: 1700, sh: 460, hip: 320, coat: "#2f4878", hem: 20, legs: "#2f4878", shoe: "#22222a", skin: "#eec3a0", hand: "#6f8fc8", kind: "forensic", glove: true },
  officer: { H: 1720, sh: 490, hip: 330, coat: "#1e2638", hem: 470, legs: "#1e2638", shoe: "#141418", skin: "#eec3a0", hand: "#f4f2ee", kind: "officer", glove: true },
  father: { H: 1720, sh: 480, hip: 330, coat: "#6a7a8c", hem: 60, legs: "#7d8796", shoe: "#f0ece4", skin: "#eec3a0", hand: "#eec3a0", kind: "father" },
};
export function geo(who, o = {}) {
  const W0 = WHO[who], H = W0.H, hh = H / 6.4, hw = hh * 0.4, leg = H * (W0.legK ?? 0.475), th = leg * 0.5, shn = leg * 0.42, ank = leg * 0.08;
  const neck = hh * 0.12, trunk = H - leg - neck - hh, ua = who === "man" ? hh * 1.4 : H * 0.18, fa = who === "man" ? hh * 1.4 : H * 0.16;   // THE MAN (Sol r1 arm spec): upper arm and forearm 1.4 head heights each
  return { ...W0, hh, hw, leg, th, shn, ank, trunk, neck, ua, fa, hipY: -leg };
}
// 2-bone IK: from a to target t with lengths l1, l2; bend = +1 / -1 picks the side the joint goes to (screen)
export function ik(a, t, l1, l2, bend = 1) {
  let dx = t[0] - a[0], dy = t[1] - a[1], d = Math.hypot(dx, dy) || 1; const mx = (l1 + l2) * 0.999; if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; }
  const ca = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), ang = Math.atan2(dy, dx) + bend * Math.acos(ca);
  return { j: [a[0] + Math.cos(ang) * l1, a[1] + Math.sin(ang) * l1], e: [a[0] + dx, a[1] + dy] };
}
// the idle acting layer: breath (3.6 s), blink (every ~3.3 s, 0.13 s), a slow weight sway, small head drift
export function idle(t, seed = 1) {
  const ph = h2(seed, 3) * 6.28, br = Math.sin(t * 2 * PI / 3.6 + ph), bp = (t + h2(seed, 5) * 3) % 3.3;
  return { breath: br, blink: bp < 0.13 ? Math.sin(bp / 0.13 * PI) : 0, sway: Math.sin(t * 0.7 + ph) * 0.5 + Math.sin(t * 1.7 + ph * 2) * 0.15, drift: Math.sin(t * 0.45 + ph) };
}
// a limb: one continuous tube root -> joint -> end, the bend creases, an optional cuff band at the end
function limb(a, j, e, w0, w1, w2, col, seed, o = {}) {
  let s = tube([a, j, e], [w0, (w0 + w1) / 2, w1, (w1 + w2) / 2, w2], col, { seed, w: o.w ?? 4.2 });
  const v1 = [j[0] - a[0], j[1] - a[1]], v2 = [e[0] - j[0], e[1] - j[1]], cr = v1[0] * v2[1] - v1[1] * v2[0], L1 = Math.hypot(...v1) || 1, L2 = Math.hypot(...v2) || 1, bendA = Math.asin(clamp(cr / L1 / L2, -1, 1));
  if (abs(bendA) > 0.25 && o.creases !== false) {   // 2-3 soft crease lines on the inside of the bend
    const sd = bendA > 0 ? 1 : -1, nx = -(v1[1] / L1 + v2[1] / L2), ny = v1[0] / L1 + v2[0] / L2, m = Math.hypot(nx, ny) || 1, ux = nx / m * sd, uy = ny / m * sd;
    for (let i = 0; i < 3; i++) { const k = (i - 1) * w1 * 0.22, cx = j[0] + ux * w1 * 0.18 + (v1[0] / L1) * k, cy = j[1] + uy * w1 * 0.18 + (v1[1] / L1) * k; s += fine(pp(cx - uy * w1 * 0.2, cy + ux * w1 * 0.2, cx + ux * w1 * 0.06, cy + uy * w1 * 0.06, cx + uy * w1 * 0.2, cy - ux * w1 * 0.2), { seed: seed + 9 + i, w: 3.4, col: o.crease || mix(col, "#000000", 0.45), op: 0.8 }); }
  }
  return s;
}
// the form shadow on a limb: a narrower soft tube offset to the shadow side (no ink line)
function shadeTube(axis, w, col, side) { const a = axis[0], b = axis[axis.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ox = -dy / L * w * 0.3 * side, oy = dx / L * w * 0.3 * side;
  const off = axis.map((q) => [q[0] + ox * Math.sign(dy || 1), q[1] + oy * Math.sign(dy || 1)]); return `<g opacity="0.5" filter="url(#sgb4)">${tube(off, [w * 0.34, w * 0.3, w * 0.26], mix(col, "#1a1440", 0.45), { line: false })}</g>`; }
// ------------------------------------------------ heads v5 (FABLE PEOPLE DESIGN, 1 Dec 2026; Jonny: "the humans look weird,
// especially the faces"). Local frame: origin = head centre, hh = half height, hw = half width, up = -y. One face kit
// for everyone on screen (grandma, the detectives, the forensic officer, the memorial officers, the family in the
// photo): a head outline with its own jaw and chin per person, dark almond eyes with a lash line and a lid (they read
// at phone size as eyes, not dots), shaped brows, a small soft nose, muted lips, real hairlines with strands, ears,
// and age marks for the older faces. Small features are drawn in head units (no fixed pixel widths), so a face is the
// same drawing at 60 px and at 600 px. THE MAN keeps manHead (face never seen).
const U = (hw, hh, a) => a.map(([x, y]) => [x * hw, y * hh]);
function smF(p, closed = false, k = 7) {   // Catmull-Rom with a fixed subdivision (independent of the ink scale)
  const N = p.length; if (N < 3) return p.slice(); const out = [], at = (i) => (closed ? p[((i % N) + N) % N] : p[clamp(i, 0, N - 1)]), segs = closed ? N : N - 1;
  for (let i = 0; i < segs; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t, f = (q) => 0.5 * (2 * b[q] + (-a[q] + c[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (-a[q] + 3 * b[q] - 3 * c[q] + d[q]) * t3); out.push([f(0), f(1)]); } }
  if (!closed) out.push(p[N - 1].slice()); return out; }
const n2 = (v) => Math.round(v * 100) / 100;
const dOf = (p, closed) => "M" + smF(p, closed).map((q) => `${n2(q[0])},${n2(q[1])}`).join("L") + (closed ? "Z" : "");
const opA = (op) => (op != null && op < 1 ? ` opacity="${n2(op)}"` : "");
const blob = (p, col, op) => `<path d="${dOf(p, true)}" fill="${col}"${opA(op)}/>`;
const lineV = (p, w, col, op) => `<path d="${dOf(p, false)}" fill="none" stroke="${col}" stroke-width="${n2(w)}" stroke-linecap="round" stroke-linejoin="round"${opA(op)}/>`;
function strokeV(p, wf, col, op) {   // a tapered stroke as a filled shape: wf(u) = width at u (0..1)
  const d = smF(p, false), N = d.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = d[Math.max(0, i - 1)], b = d[Math.min(N - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m; const w = wf(i / (N - 1)) / 2; A.push([d[i][0] - ty * w, d[i][1] + tx * w]); B.push([d[i][0] + ty * w, d[i][1] - tx * w]); }
  return `<path d="M${A.concat(B.reverse()).map((q) => `${n2(q[0])},${n2(q[1])}`).join("L")}Z" fill="${col}"${opA(op)}/>`; }
const bell = (w, lo = 0.4) => (u) => w * (lo + (1 - lo) * Math.sin(PI * clamp(u)));
// who is who: jw / cw = jaw and chin half widths (share of hw), er / eh = eye half width / half height (of hw / hh),
// lid = how far the upper lid hangs (0 open .. 0.5 hooded), up = outer corner lift, brow colour + weight, lipW, age 0-2
export const FACE = {
  grandma: { jw: 0.83, cw: 0.44, er: 0.225, eh: 0.1, lid: 0.3, up: 0.02, fold: 1, brow: "#8f8880", bw: 0.05, by: 0.215, arch: 0.05, lipW: 0.25, lip: "#a8645c", lips: 1, lipT: 0.1, age: 2, blush: 0.2, nose: 0.9, hair: { style: "perm", col: "#b3afb2", hi: "#e3e1e2", lo: "#85818a" } },
  detA: { jw: 0.92, cw: 0.52, er: 0.205, eh: 0.082, lid: 0.32, up: 0.04, fold: 1, brow: "#4e4846", bw: 0.085, by: 0.19, arch: 0.02, lipW: 0.3, lip: "#8a4f48", lipT: 0.1, age: 1, blush: 0.08, nose: 1.15, glasses: 1, hair: { style: "thin", col: "#77747a", hi: "#c9c7ca", lo: "#4c4a52" } },
  detB: { jw: 0.8, cw: 0.42, er: 0.215, eh: 0.092, lid: 0.2, up: 0.1, brow: "#1e1816", bw: 0.08, by: 0.19, arch: 0.025, lipW: 0.27, lip: "#8f524a", lipT: 0.1, age: 0, blush: 0.1, nose: 1, hair: { style: "short", col: "#1f1a1d", hi: "#5b525c", lo: "#0f0c0e" } },
  forensic: { jw: 0.86, cw: 0.46, er: 0.225, eh: 0.1, lid: 0.12, up: 0.12, brow: "#1e1816", bw: 0.07, by: 0.2, arch: 0.06, lipW: 0.26, lip: "#96584e", lipT: 0.1, age: 0, blush: 0.14, nose: 0.9, cap: { col: "#2f4878", peak: 0 }, hair: { style: "short", col: "#1f1a1d", hi: "#5b525c", lo: "#0f0c0e" } },
  officer: { jw: 0.88, cw: 0.48, er: 0.21, eh: 0.09, lid: 0.2, up: 0.1, brow: "#1e1816", bw: 0.08, by: 0.2, arch: 0.03, lipW: 0.28, lip: "#8f524a", lipT: 0.1, age: 0, blush: 0.1, nose: 1, cap: { col: "#1e2638", peak: 1 }, hair: { style: "short", col: "#1f1a1d", hi: "#5b525c", lo: "#0f0c0e" } },
  father: { jw: 0.86, cw: 0.48, er: 0.22, eh: 0.1, lid: 0.2, up: 0.1, brow: "#1e1816", bw: 0.08, by: 0.21, arch: 0.06, lipW: 0.32, lip: "#96584e", lipT: 0.1, age: 0.5, blush: 0.16, nose: 1.05, glasses: 2, hair: { style: "short", col: "#231c1c", hi: "#62585c", lo: "#120e0e" } },
  mother: { jw: 0.8, cw: 0.4, er: 0.235, eh: 0.115, lid: 0.14, up: 0.16, brow: "#3a2a24", bw: 0.05, by: 0.23, arch: 0.08, lipW: 0.28, lip: "#b85a58", lips: 1, lipT: 0.09, age: 0, blush: 0.26, nose: 0.8, hair: { style: "bob", col: "#33221e", hi: "#7a5a4c", lo: "#1c1210" } },
  girl: { kid: 1, jw: 0.86, cw: 0.4, er: 0.25, eh: 0.14, lid: 0.08, up: 0.14, brow: "#2a1c18", bw: 0.045, by: 0.25, arch: 0.08, lipW: 0.3, lip: "#b85a58", lipT: 0.09, age: 0, blush: 0.3, nose: 0.6, hair: { style: "pigtails", col: "#2a1c18", hi: "#6e5046", lo: "#170f0d" } },
  boy: { kid: 1, jw: 0.9, cw: 0.42, er: 0.25, eh: 0.14, lid: 0.08, up: 0.1, brow: "#221816", bw: 0.05, by: 0.25, arch: 0.06, lipW: 0.3, lip: "#b0605a", lipT: 0.09, age: 0, blush: 0.3, nose: 0.6, hair: { style: "bowl", col: "#221816", hi: "#62504a", lo: "#120c0b" } },
};
const faceOf = (who) => ({ ...(FACE[who] || FACE.detB), skin: WHO[who]?.skin || SG.skin });
function headPts(hw, hh, y, F = {}) {   // front -> 3/4 outline: the far cheek pulls in, the chin moves toward the turn
  const s = y, a = abs(y), jw = F.jw ?? 0.76, cw = F.cw ?? 0.38, far = (v) => (s >= 0 ? v * (1 - 0.18 * a) : v), near = (v) => (s >= 0 ? v : v * (1 - 0.18 * a)), sh = hw * 0.22 * s, k = F.kid ? 1.04 : 1;
  return pp(0, -hh, hw * 0.56, -hh * 0.95, far(hw * 0.93), -hh * 0.62, far(hw * 1.0 * k), -hh * 0.18, far(hw * 0.98 * k), hh * 0.22, far(hw * jw) + hw * 0.08 * s, hh * 0.6, hw * cw + sh, hh * 0.9, sh * 1.1, hh * 1.0, -hw * cw + sh, hh * 0.9, -near(hw * jw) + hw * 0.08 * s, hh * 0.6, -near(hw * 0.98 * k), hh * 0.22, -near(hw * 1.0 * k), -hh * 0.18, -near(hw * 0.93), -hh * 0.62, -hw * 0.56, -hh * 0.95);
}
// where the two eyes sit for a head turned y: d = -1 screen-left eye, +1 screen-right eye; the far eye is narrower
function eyeGeo(F, hw, hh, y) { const a = abs(y), sd = y >= 0 ? 1 : -1, cx = hw * 0.6 * y, ex = hw * (F.kid ? 0.42 : 0.4);
  return { cx, ey: hh * (F.kid ? 0.2 : 0.06), rx: hw * F.er, ry: hh * F.eh, pos: (d) => cx + d * ex * (d * sd > 0 ? 1 - 0.62 * a : 1 - 0.12 * a), kx: (d) => (d * sd > 0 ? 1 - 0.42 * a : 1) }; }
// one eye: d = +1 when its outer corner points to +x. e: blink, wide, look [x, y]; o: lid, up, fold, smile, skin
function eyeV(x, y, rx, ry, e, T, o = {}) {
  const bl = clamp(e.blink || 0), wide = e.wide || 0, d = o.dir || 1, sm = o.smile || 0, lidK = clamp((o.lid ?? 0.15) - 0.4 * wide + 0.2 * sm, 0, 0.6);
  const up = ry * (1 - lidK) * (1 + 0.4 * wide) * (1 - bl), lo = ry * 0.62 * (1 + 0.2 * wide) * (1 - bl) * (1 - 0.6 * sm), oc = -ry * (o.up ?? 0.14) * 1.6;
  const xi = x - d * rx, xo = x + d * rx, lash = T(o.lash || "#1c1412"), lw = ry * 0.36, skS = T(mix(o.skin || SG.skin, "#8a4a3a", 0.42));
  if (up + lo < ry * 0.34) { const dip = ry * (sm > 0.5 ? -0.3 : 0.32); return strokeV(pp(xi, y + ry * 0.12, x, y + ry * 0.12 + dip, xo + d * rx * 0.08, y + ry * 0.12 + oc * 0.4), bell(lw * 1.1, 0.45), lash) + (o.fold ? lineV(pp(x - d * rx * 0.7, y - ry * 0.3, x + d * rx * 0.1, y - ry * 0.5, xo, y - ry * 0.25 + oc), ry * 0.1, skS, 0.5) : ""); }
  const P = pp(xi, y + ry * 0.14, x - d * rx * 0.5, y - up * 0.9, x + d * rx * 0.25, y - up, xo, y + oc, x + d * rx * 0.45, y + lo * 0.85, x - d * rx * 0.35, y + lo);
  const cid = uid("ey"), lk = e.look || [0, 0], ir = ry * 1.02, ix = x + lk[0] * rx * 0.36, iy = y + ry * 0.04 + lk[1] * ry * 0.32;
  let s = `<clipPath id="${cid}"><path d="${dOf(P, true)}"/></clipPath>` + blob(P, T("#f4ede3"));
  s += `<g clip-path="url(#${cid})"><circle cx="${n2(ix)}" cy="${n2(iy)}" r="${n2(ir)}" fill="${T(o.iris || "#3d2618")}"/><circle cx="${n2(ix)}" cy="${n2(iy)}" r="${n2(ir * 0.56)}" fill="${T("#140d0b")}"/><circle cx="${n2(ix - ir * 0.34)}" cy="${n2(iy - ir * 0.38)}" r="${n2(ir * 0.24)}" fill="#fff8ee"/><path d="${dOf(pp(xi, y - up * 0.2, x, y - up * 1.1, xo, y + oc - up * 0.1), false)}" fill="none" stroke="${T("#2a1a18")}" stroke-width="${n2(ry * 0.3)}" opacity="0.28"/></g>`;
  s += strokeV(pp(xi - d * rx * 0.03, y + ry * 0.16, x - d * rx * 0.5, y - up * 0.93, x + d * rx * 0.25, y - up * 1.04, xo + d * rx * 0.13, y + oc - ry * 0.05), (u) => lw * (0.4 + 0.8 * Math.sin(PI * Math.pow(u, 1.5) * 0.92 + 0.08)), lash);
  s += lineV(pp(x - d * rx * 0.25, y + lo * 1.02, x + d * rx * 0.45, y + lo * 0.9, xo, y + oc), ry * 0.09, skS, 0.7);
  if (o.fold) s += lineV(pp(x - d * rx * 0.75, y - up * 0.8 - ry * 0.3, x + d * rx * 0.15, y - up - ry * 0.38, xo + d * rx * 0.05, y + oc - ry * 0.3), ry * 0.09, skS, 0.6);
  return s;
}
// the brow: thick at the nose end, thin tail; worry lifts the inner end, knit pulls it down and in
function browV(x, y, w, hgt, d, e, T, col, F) { const lift = (e.brow || 0) * hgt * 0.06 + (e.wide || 0) * hgt * 0.035, wy = e.worry ? -hgt * 0.065 * e.worry : e.knit ? hgt * 0.05 : 0, kx = e.knit ? 0.9 : 1, th = hgt * (F.bw ?? 0.07);
  return strokeV(pp(x - d * w * 1.05 * kx, y + hgt * 0.02 + wy - lift, x - d * w * 0.2, y - hgt * (F.arch ?? 0.05) + wy * 0.35 - lift, x + d * w * 0.55, y - hgt * (F.arch ?? 0.05) * 0.8 - lift, x + d * w * 1.2, y + hgt * 0.035 - (e.worry ? -hgt * 0.02 : 0) - lift * 0.7), (u) => th * (u < 0.12 ? 0.6 + u / 0.3 : 1 - 0.72 * (u - 0.12) / 0.88), T(col)); }
function mouthV(x, y, w, kind, F, T, o = {}) {
  const lip = T(F.lip || SG.lip), lipD = T(mix(F.lip || SG.lip, "#4a1c1c", 0.5)), skS = T(mix(F.skin || SG.skin, "#8a4a3a", 0.42)), th = w * (F.lipT ?? 0.1) * 1.5; let s = "";
  if (kind === "grin") { const d = w * (o.open ?? 0.55), P = pp(x - w, y - w * 0.18, x - w * 0.5, y - w * 0.04, x, y, x + w * 0.5, y - w * 0.04, x + w, y - w * 0.18, x + w * 0.66, y + d * 0.6, x, y + d, x - w * 0.66, y + d * 0.6), cid = uid("mo");
    s += `<clipPath id="${cid}"><path d="${dOf(P, true)}"/></clipPath>` + blob(P, T("#6e2428")) + `<g clip-path="url(#${cid})"><ellipse cx="${n2(x)}" cy="${n2(y + d * 1.02)}" rx="${n2(w * 0.5)}" ry="${n2(d * 0.38)}" fill="${T("#c9645e")}"/><path d="${dOf(pp(x - w, y - w * 0.3, x - w, y + d * 0.2, x, y + d * 0.42, x + w, y + d * 0.2, x + w, y - w * 0.3), true)}" fill="${T("#fbf6ee")}"/>${o.gap ? `<rect x="${n2(x + w * 0.04)}" y="${n2(y - w * 0.2)}" width="${n2(w * 0.24)}" height="${n2(d)}" fill="${T("#6e2428")}"/>` : ""}</g>`;
    return s + `<path d="${dOf(P, true)}" fill="none" stroke="${lipD}" stroke-width="${n2(th * 0.55)}" stroke-linejoin="round"/>`; }
  if (kind === "open" || kind === "o") { const ow = w * (kind === "o" ? 0.42 : 0.56), oh = Math.max(w * 0.07, (o.open ?? 1) * w * (kind === "o" ? 0.5 : 0.4));
    s += blob(pp(x - ow, y, x - ow * 0.5, y - oh * 0.3, x, y - oh * 0.2, x + ow * 0.5, y - oh * 0.3, x + ow, y, x + ow * 0.6, y + oh * 0.8, x, y + oh, x - ow * 0.6, y + oh * 0.8), T("#5e2226"));
    s += strokeV(pp(x - ow * 1.12, y + oh * 0.06, x - ow * 0.5, y - oh * 0.32, x, y - oh * 0.22, x + ow * 0.5, y - oh * 0.32, x + ow * 1.12, y + oh * 0.06), bell(th, 0.4), lipD);
    return s + lineV(pp(x - ow * 0.7, y + oh * 0.85, x, y + oh * 1.08, x + ow * 0.7, y + oh * 0.85), th * 0.7, lip, 0.85); }
  const c = ({ line: 0.03, soft: 0.1, smile: 0.3, frown: -0.14 })[kind] ?? 0.03, cy = y + c * w * 0.55;
  if (F.lips) s += blob(pp(x - w * 0.66, y + c * w * 0.1, x, cy, x + w * 0.66, y + c * w * 0.1, x + w * 0.34, cy + w * 0.2, x - w * 0.34, cy + w * 0.2), lip, 0.8);
  s += strokeV(pp(x - w, y - c * w, x - w * 0.45, y + c * w * 0.3, x, cy, x + w * 0.45, y + c * w * 0.3, x + w, y - c * w), bell(th, 0.4), lipD);
  if (!F.lips) s += lineV(pp(x - w * 0.3, cy + w * 0.26, x + w * 0.3, cy + w * 0.26), th * 0.5, skS, 0.55);
  if (kind === "smile") for (const d of [-1, 1]) s += lineV(pp(x + d * w * 1.06, y - c * w - w * 0.1, x + d * w * 1.14, y - c * w + w * 0.04), th * 0.5, skS, 0.7);
  return s;
}
// the face for a head turned y (|y| <= 0.8): cheeks, eyes, brows, nose, mouth, age marks
function faceV(F, hw, hh, y, e, T) {
  const sk = F.skin, skS = T(mix(sk, "#8a4a3a", 0.42)), skD = T(mix(sk, "#5a2a20", 0.55)), a = abs(y), sd = y >= 0 ? 1 : -1, E = eyeGeo(F, hw, hh, y), { cx, ey, rx, ry } = E;
  const smile = e.mouth === "smile" || e.mouth === "grin" ? (e.mouth === "grin" ? 0.75 : 0.45) : 0, kd = F.kid ? 1 : 0;
  let s = "";
  for (const d of [-1, 1]) s += `<ellipse cx="${n2(E.pos(d) + d * hw * 0.1 * E.kx(d))}" cy="${n2(ey + hh * (0.34 - 0.04 * kd))}" rx="${n2(hw * 0.2 * E.kx(d))}" ry="${n2(hh * 0.1)}" fill="${T(SG.blush)}" opacity="${n2((F.blush ?? 0.15) * (1 + smile * 0.5))}"/>`;
  const look = e.look || [y * 0.5, 0], ee = { ...e, look };
  for (const d of [-1, 1]) { const x = E.pos(d), k = E.kx(d);
    s += eyeV(x, ey, rx * k, ry, ee, T, { dir: d, lid: F.lid, up: F.up, fold: F.fold, smile, skin: sk });
    s += browV(x, ey - hh * (F.by ?? 0.2) - ry * 0.3, rx * k, hh, d, e, T, F.brow, F); }
  // nose: a faint bridge on the far side, a soft tip shadow with the two wings; it points toward the turn
  const nx = cx + hw * 0.12 * y, ny = hh * (F.kid ? 0.48 : 0.4), nk = F.nose ?? 1, bs = a < 0.08 ? 1 : sd;
  s += lineV(pp(cx + bs * hw * 0.09, ey + ry * 0.2, nx + bs * hw * 0.08, ny - hh * 0.16, nx + bs * hw * 0.13 * nk, ny - hh * 0.03), hh * 0.02, skS, 0.3 + 0.5 * a);
  s += lineV(pp(nx - hw * 0.12 * nk, ny - hh * 0.01, nx - hw * 0.07 * nk, ny + hh * 0.035, nx, ny + hh * 0.05, nx + hw * 0.07 * nk, ny + hh * 0.035, nx + hw * 0.12 * nk, ny - hh * 0.01), hh * 0.024, skD, 0.75);
  const my = hh * (F.kid ? 0.68 : 0.63), mx = cx + hw * 0.1 * y, mw = hw * F.lipW * (1 - 0.22 * a), mk = e.mouth || "line";
  s += mouthV(mx, my, mw, mk, F, T, { open: e.open, gap: e.gap });
  if (F.age >= 0.5) {   // smile folds + a line under each eye (light, never a block)
    const op = 0.3 + 0.16 * F.age + smile * 0.2;
    for (const d of [-1, 1]) { const k = E.kx(d); s += lineV(pp(nx + d * hw * 0.17 * k, ny - hh * 0.02, nx + d * hw * 0.27 * k, ny + hh * 0.1, mx + d * mw * 1.25, my - hh * 0.0, mx + d * mw * 1.22, my + hh * 0.07), hh * 0.018, skS, op);
      if (F.age >= 1) s += lineV(pp(E.pos(d) - d * rx * 0.7 * k, ey + ry * 1.25, E.pos(d), ey + ry * 1.55, E.pos(d) + d * rx * 0.75 * k, ey + ry * 1.3), hh * 0.015, skS, 0.42); } }
  if (F.age >= 1) s += lineV(pp(cx - hw * 0.32, -hh * 0.4, cx, -hh * 0.43, cx + hw * 0.32, -hh * 0.4), hh * 0.014, skS, 0.3);
  if (F.age >= 2) {   // 70: crow's feet, a second forehead line, soft jowls beside the chin
    for (const d of [-1, 1]) { const k = E.kx(d), x = E.pos(d) + d * rx * 1.12 * k; for (const j of [-1, 1]) s += lineV(pp(x, ey + j * ry * 0.3 - ry * 0.1, x + d * hw * 0.09 * k, ey + j * ry * 0.85 - ry * 0.1), hh * 0.014, skS, 0.5);
      s += lineV(pp(mx + d * mw * 1.5, my + hh * 0.08, mx + d * mw * 1.45, my + hh * 0.2, mx + d * mw * 1.0, my + hh * 0.27), hh * 0.016, skS, 0.42); }
    s += lineV(pp(cx - hw * 0.26, -hh * 0.5, cx + hw * 0.04, -hh * 0.52, cx + hw * 0.28, -hh * 0.5), hh * 0.013, skS, 0.26);
  }
  return s;
}
function earV(x, y, hw, hh, d, T, sk, seed, k = 1) {   // d = +1: an ear on the +x side of the head
  return shape(pp(x - d * hw * 0.03 * k, y - hh * 0.15, x + d * hw * 0.1 * k, y - hh * 0.19, x + d * hw * 0.15 * k, y - hh * 0.04, x + d * hw * 0.1 * k, y + hh * 0.14, x + d * hw * 0.02 * k, y + hh * 0.2, x - d * hw * 0.04 * k, y + hh * 0.1), T(sk), { seed, w: 2.6 }) + lineV(pp(x + d * hw * 0.03 * k, y - hh * 0.1, x + d * hw * 0.09 * k, y - hh * 0.06, x + d * hw * 0.05 * k, y + hh * 0.07), hh * 0.016, T(mix(sk, "#8a4a3a", 0.5)), 0.7); }
// a true profile facing +x: forehead, brow, a small nose, lips, chin, jaw, the back of the skull
function profileV(F, hw, hh, e, T, seed) {
  const sk = F.skin, skS = T(mix(sk, "#8a4a3a", 0.42)), skD = T(mix(sk, "#5a2a20", 0.55)), nz = F.nose ?? 1, old = F.age >= 2 ? 1 : 0;
  let s = shape(U(hw, hh, [[-0.1, -1.0], [0.42, -0.95], [0.78, -0.68], [0.91, -0.34], [0.92, -0.13], [0.87, 0.0], [0.94, 0.18], [1.0 + 0.07 * nz, 0.31], [1.0 + 0.08 * nz, 0.39], [0.93, 0.455], [0.97, 0.53], [0.91, 0.605], [0.95, 0.68], [0.87, 0.76], [0.9 - 0.03 * old, 0.9], [0.68, 1.0], [0.26, 0.91 + 0.03 * old], [-0.16, 0.7], [-0.5, 0.5], [-1.02, 0.28], [-1.2, -0.18], [-1.1, -0.62], [-0.66, -0.93]]), T(sk), { seed, w: 3 });
  s += `<ellipse cx="${n2(hw * 0.5)}" cy="${n2(hh * 0.4)}" rx="${n2(hw * 0.22)}" ry="${n2(hh * 0.1)}" fill="${T(SG.blush)}" opacity="${n2(F.blush ?? 0.15)}"/>`;
  // the eye from the side: a wedge open to the front, the iris at its front, a lash line over it
  const bl = clamp(e.blink || 0), wide = e.wide || 0, ex = hw * 0.6, ey = hh * 0.05, rx = hw * 0.17, ry = hh * F.eh * (1 - clamp(F.lid, 0, 0.5) * 0.6) * (1 + 0.4 * wide) * (1 - bl), lash = T("#1c1412"), lw = hh * F.eh * 0.36;
  if (ry < hh * F.eh * 0.25) s += strokeV(pp(ex - rx * 1.05, ey + hh * 0.012, ex, ey + hh * 0.04, ex + rx * 0.95, ey + hh * 0.015), bell(lw * 1.1, 0.45), lash);
  else { const P = pp(ex - rx, ey + ry * 0.2, ex - rx * 0.2, ey - ry * 0.85, ex + rx * 0.7, ey - ry * 0.9, ex + rx * 0.95, ey - ry * 0.1, ex + rx * 0.7, ey + ry * 0.7, ex - rx * 0.2, ey + ry * 0.6), cid = uid("ey"), lk = e.look || [0.6, 0];
    s += `<clipPath id="${cid}"><path d="${dOf(P, true)}"/></clipPath>` + blob(P, T("#f4ede3")) + `<g clip-path="url(#${cid})"><ellipse cx="${n2(ex + rx * (0.42 + 0.2 * clamp(lk[0], -1, 1)))}" cy="${n2(ey + ry * 0.3 * (lk[1] || 0))}" rx="${n2(rx * 0.5)}" ry="${n2(hh * F.eh * 1.0)}" fill="${T("#2a1a12")}"/><circle cx="${n2(ex + rx * 0.3)}" cy="${n2(ey - ry * 0.4)}" r="${n2(rx * 0.14)}" fill="#fff8ee"/></g>`;
    s += strokeV(pp(ex - rx * 1.15, ey + ry * 0.3, ex - rx * 0.2, ey - ry * 0.95, ex + rx * 0.72, ey - ry * 1.02, ex + rx * 1.12, ey - ry * 0.35), (u) => lw * (0.45 + 0.75 * Math.sin(PI * Math.pow(u, 1.4) * 0.9 + 0.1)), lash) + lineV(pp(ex - rx * 0.3, ey + ry * 0.75, ex + rx * 0.7, ey + ry * 0.8), hh * 0.012, skS, 0.7);
    if (F.fold) s += lineV(pp(ex - rx * 0.9, ey - ry * 0.9 - hh * 0.02, ex, ey - ry * 1.2 - hh * 0.035, ex + rx * 0.9, ey - ry * 1.1 - hh * 0.02), hh * 0.012, skS, 0.6); }
  const by = ey - hh * (F.by ?? 0.2) - hh * F.eh * 0.3 - (e.brow || 0) * hh * 0.06 - wide * hh * 0.035, wy = e.worry ? hh * 0.05 * e.worry : e.knit ? -hh * 0.04 : 0, th = hh * (F.bw ?? 0.07);
  s += strokeV(pp(hw * 0.4, by + hh * 0.035 + wy * 0.4, hw * 0.6, by - hh * 0.02, hw * 0.87, by + hh * 0.01 - wy), (u) => th * (0.35 + 0.65 * u), T(F.brow));
  s += lineV(pp(hw * 0.86, hh * 0.33, hw * 0.82, hh * 0.4, hw * 0.87, hh * 0.455), hh * 0.018, skS, 0.75) + lineV(pp(hw * 0.92, hh * 0.425, hw * 0.98, hh * 0.415), hh * 0.022, skD, 0.8);   // the wing + the nostril
  const mk = e.mouth || "line", c = ({ soft: 0.012, smile: 0.045, frown: -0.03 })[mk] ?? 0, lipD = T(mix(F.lip || SG.lip, "#4a1c1c", 0.5));
  if (mk === "open" || mk === "o" || mk === "grin") s += blob(pp(hw * 0.94, hh * 0.57, hw * 0.74, hh * 0.6, hw * 0.93, hh * (0.63 + 0.05 * (e.open ?? 1))), T("#5e2226"));
  s += strokeV(pp(hw * 0.95, hh * 0.605, hw * 0.84, hh * 0.615, hw * 0.7, hh * (0.61 - c)), (u) => hh * 0.03 * (1 - 0.6 * u), lipD);
  if (F.lips) s += lineV(pp(hw * 0.94, hh * 0.655, hw * 0.86, hh * 0.665), hh * 0.03, T(F.lip), 0.8);
  s += lineV(pp(hw * 0.3, hh * 0.9, hw * -0.02, hh * 0.76, hw * -0.14, hh * 0.52), hh * 0.016, skS, 0.4);   // the jaw
  if (F.age >= 0.5) s += lineV(pp(hw * 0.8, hh * 0.44, hw * 0.72, hh * 0.56, hw * 0.74, hh * 0.68), hh * 0.016, skS, 0.3 + 0.14 * F.age);
  if (F.age >= 1) s += lineV(pp(ex - rx * 0.6, ey + hh * 0.12, ex + rx * 0.2, ey + hh * 0.15, ex + rx * 0.8, ey + hh * 0.12), hh * 0.014, skS, 0.42);
  if (F.age >= 2) { for (const j of [-1, 1]) s += lineV(pp(ex - rx * 1.25, ey + j * hh * 0.03, ex - rx * 1.8, ey + j * hh * 0.075), hh * 0.014, skS, 0.5); s += lineV(pp(hw * 0.62, hh * 0.84, hw * 0.5, hh * 0.92, hw * 0.3, hh * 0.9), hh * 0.015, skS, 0.4); }
  return s;
}
function ear(x, y, hw, hh, T, sk, seed) { return shape(pp(x - hw * 0.1, y - hh * 0.14, x + hw * 0.08, y - hh * 0.16, x + hw * 0.1, y + hh * 0.08, x - hw * 0.02, y + hh * 0.2, x - hw * 0.12, y + hh * 0.06), T(sk), { seed, w: 3 }) + fine(pp(x - hw * 0.03, y - hh * 0.08, x + hw * 0.04, y, x - hw * 0.02, y + hh * 0.1), { seed: seed + 1, w: 2.4, op: 0.5 }); }
// knitted texture: short vertical stitch ticks in rows (the wool hat, the scarf)
const knit = (x, y, w, h, col, seed, k = 1) => ticks(x, y, w, h, Math.round(w * h / 900 * k), { seed, len: 16, ang: PI / 2, angVar: 0.15, col, tw: 3.2, op: 0.5 });
// THE MAN's head: knitted grey crusher hat with a black band, brim pulled low; under it the brim's shadow, then the
// handkerchief over nose and mouth, knotted behind. No eyes, no profile: from the side the brim and the scarf collar
// meet; from the back: hat, band, the knot ends.
// the brim's shadow on THE MAN's handkerchief: a dark gradient from y0 (opaque) to y1 (clear), clipped to the cloth
function maskShade(pts, y0, y1, T) { const id = uid("ms"), gid = uid("mg"), d = smooth(pts, true).map((q) => q.map(n).join(",")).join("L");
  return `<clipPath id="${id}"><path d="M${d}Z"/></clipPath><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(y0)}" x2="0" y2="${n(y1)}"><stop offset="0" stop-color="${T("#0c0b16")}" stop-opacity="0.85"/><stop offset="0.55" stop-color="${T("#0c0b16")}" stop-opacity="0.35"/><stop offset="1" stop-color="${T("#0c0b16")}" stop-opacity="0"/></linearGradient><g clip-path="url(#${id})"><rect x="-4000" y="${n(y0 - 40)}" width="8000" height="${n(y1 - y0 + 40)}" fill="url(#${gid})"/></g>`; }
function manHead(hw, hh, y, back, T, seed, o = {}) {
  let s = ""; const a = abs(y), sd = y >= 0 ? 1 : -1, side = a > 0.8;
  const crownW = hw * 1.1, bw = hw * (side ? 1.64 : 1.54), by = -hh * 0.08, droop = hh * 0.3;
  if (back) {
    s += [-1, 1].map((d) => ear(d * hw * 0.97, hh * 0.1, hw, hh, T, mix(SG.skin, "#2a2a40", 0.25), seed + 10 + d)).join("");
    s += shape(pp(-hw * 0.98, -hh * 0.5, hw * 0.98, -hh * 0.5, hw * 0.9, hh * 0.3, hw * 0.5, hh * 0.62, hw * 0.2, hh * 0.84, -hw * 0.2, hh * 0.84, -hw * 0.5, hh * 0.62, -hw * 0.9, hh * 0.3), T("#352c34"), { seed: seed + 1, w: 3 });   // the back of the head is hair, tapering into the nape
    for (let i = 0; i < 5; i++) s += fine(pp(-hw * 0.6 + i * hw * 0.3, hh * 0.3, -hw * 0.55 + i * hw * 0.28, hh * 0.62), { seed: seed + 30 + i, w: 2.4, op: 0.4, col: T("#6a5a64") });
    s += ink(pp(-hw * 0.95, hh * 0.1, 0, hh * 0.16, hw * 0.95, hh * 0.1), { w: 5, col: T(mix(SG.hanky, "#000000", 0.55)), seed: seed + 2 });   // the tie, round the back of the head
    s += shape(pp(hw * 0.32, hh * 0.12, hw * 0.44, hh * 0.1, hw * 0.48, hh * 0.3, hw * 0.36, hh * 0.32), T(mix(SG.hanky, "#000000", 0.55)), { seed: seed + 3, w: 2.6 });   // one short knot end, off centre (never a nose)
  } else if (side) {
    s += shape(pp(-hw * 0.9, -hh * 0.3, hw * 0.7, -hh * 0.4, hw * 0.92, hh * 0.3, hw * 0.7, hh * 0.86, -hw * 0.3, hh * 0.9, -hw * 0.98, hh * 0.3), T("#14131f"), { seed, w: 3 });   // Sol r1 #5: no skin anywhere under the brim (the head is in its shadow)
    const mkS = pp(-hw * 0.2, -hh * 0.3, hw * 0.98, -hh * 0.3, hw * 1.02, hh * 0.62, hw * 0.7, hh * 0.92, -hw * 0.3, hh * 0.9, -hw * 0.3, hh * 0.3);
    s += shape(mkS, T(SG.mask), { seed: seed + 5, w: 3 }) + maskShade(mkS, -hh * 0.3, hh * 0.55, T);   // the handkerchief carried across the whole cheek plane to the brim, the brim's shadow on it
    s += fine(pp(hw * 0.2, hh * 0.05, hw * 0.45, hh * 0.5, hw * 0.62, hh * 0.86), { seed: seed + 9, w: 3, op: 0.6, col: T("#3a3f58") }) + fine(pp(hw * 0.7, hh * 0.1, hw * 0.82, hh * 0.5), { seed: seed + 10, w: 2.6, op: 0.5, col: T("#3a3f58") });   // two soft folds
    s += shape(pp(-hw * 0.95, -hh * 0.3, -hw * 0.3, -hh * 0.36, -hw * 0.3, hh * 0.5, -hw * 0.9, hh * 0.56), T("#2a2228"), { seed: seed + 6, w: 3 });
    s += ear(-hw * 0.1, hh * 0.1, hw, hh, T, mix(SG.skin, "#3a3050", 0.4), seed + 7);
    s += ink(pp(-hw * 0.1, -hh * 0.02, hw * 0.4, -hh * 0.04), { w: 4, seed: seed + 8, col: T("#b8b2a4") });   // the tie line to the knot
  } else {
    s += shape(headPts(hw, hh, y * 0.8), T("#14131f"), { seed, w: 3 });   // Sol r1 #5: the head under the brim is in shadow, never skin
    const cx = hw * 0.3 * y;
    // the brim's shadow: a dark band (30 % of the face) right under the brim, then the handkerchief from the nose
    // bridge down (straight top edge, a soft triangle to under the chin, two fold wedges); never lighter than the hat
    s += shape(pp(-hw * 0.99, -hh * 0.2, hw * 0.99, -hh * 0.2, hw * 0.97, hh * 0.36, -hw * 0.97, hh * 0.36), T("#14131f"), { seed: seed + 4, w: 2.4 });
    const MK = SG.mask, mkF = pp(-hw * 0.99 + cx * 0.3, hh * 0.3, hw * 0.99 + cx * 0.3, hh * 0.3, hw * 0.92, hh * 0.66, cx + hw * 0.1, hh * 1.24, -hw * 0.86, hh * 0.68); s += shape(mkF, T(MK), { seed: seed + 5, w: 3.2 }) + maskShade(mkF, hh * 0.3, hh * 0.78, T);   // the brim's shadow deepens the top of the cloth
    s += fine(pp(-hw * 0.7 + cx * 0.3, hh * 0.4, -hw * 0.35 + cx * 0.6, hh * 0.72, cx, hh * 1.1), { seed: seed + 11, w: 3, op: 0.55, col: T("#3a3f58") }) + fine(pp(hw * 0.75 + cx * 0.3, hh * 0.4, hw * 0.45 + cx * 0.6, hh * 0.7, cx + hw * 0.14, hh * 1.05), { seed: seed + 12, w: 3, op: 0.55, col: T("#3a3f58") });   // the drape: folds from both tie points to the point under the chin
    s += shape(pp(cx - hw * 0.05, hh * 0.32, cx + hw * 0.16, hh * 0.32, cx + hw * 0.08, hh * 0.7), T(mix(MK, "#000000", 0.25)), { seed: seed + 6, line: false });   // fold wedge over the nose
    s += shape(pp(-hw * 0.55 + cx, hh * 0.62, -hw * 0.2 + cx, hh * 0.64, -hw * 0.3 + cx, hh * 0.86), T(mix(MK, "#000000", 0.22)), { seed: seed + 7, line: false });
    s += ink(pp(-hw * 0.99 + cx * 0.3, hh * 0.3, hw * 0.99 + cx * 0.3, hh * 0.3), { w: 4, col: T(mix(MK, "#000000", 0.35)), seed: seed + 9 });
    if (a < 0.6) s += ear((y > 0 ? -1 : 1) * hw * 0.98, hh * 0.08, hw, hh, T, mix(SG.skin, "#3a3050", 0.4), seed + 8).replace(/<path/g, '<path opacity="0.9"');
  }
  // the hat: crown with a soft crease, black band, brim drooping all round (pulled low over the eyes)
  const crown = side ? pp(-crownW * 0.92, by, -crownW * 0.95, -hh * 0.8, -crownW * 0.4, -hh * 1.14, crownW * 0.5, -hh * 1.1, crownW * 0.92, -hh * 0.78, crownW * 0.9, by) : pp(-crownW, by, -crownW * 0.96, -hh * 0.72, -crownW * 0.6, -hh * 1.04, 0, -hh * 0.96, crownW * 0.6, -hh * 1.04, crownW * 0.96, -hh * 0.72, crownW, by);
  const brim = side ? pp(-bw * 0.86, by - hh * 0.02, bw * 0.9, by - hh * 0.04, bw * 1.0, by + droop * 0.9, bw * 0.6, by + droop * 0.45, -bw * 0.55, by + droop * 0.4, -bw * 0.95, by + droop * 0.85)
    : pp(-bw, by + droop * 0.9, -bw * 0.7, by - hh * 0.04, 0, by - hh * 0.1, bw * 0.7, by - hh * 0.04, bw, by + droop * 0.9, bw * 0.55, by + droop * (back ? 0.4 : 1.25), 0, by + droop * (back ? 0.5 : 1.4), -bw * 0.55, by + droop * (back ? 0.4 : 1.25));
  const hc = T(SG.hat), hd = T(SG.hatD);
  if (!back) s += shape(brim, hd, { seed: seed + 20, w: 3.4 });   // under side of the brim (front + side)
  s += shape(crown, hc, { seed: seed + 21, w: 3.6 }) + knit(-crownW, -hh * 1.1, crownW * 2, hh * 0.8, T("#5a5a62"), seed + 22, 0.7);
  s += fine(pp(-crownW * 0.2, -hh * 1.04, 0, -hh * 0.8, crownW * 0.15, -hh * 1.0), { seed: seed + 23, w: 3, op: 0.5 });   // the crown's pinch
  s += shape(pp(-crownW * 1.0, by - hh * 0.16, crownW * 1.0, by - hh * 0.16, crownW, by + hh * 0.02, -crownW, by + hh * 0.02), T(SG.band), { seed: seed + 24, w: 3 });
  if (back) s += shape(brim, hc, { seed: seed + 25, w: 3.4 });
  else s += shape(pp(...brim.slice(0, 5).flat()), hc, { seed: seed + 26, w: 3.4 });   // the top of the brim
  s += knit(-bw, by - hh * 0.06, bw * 2, droop, T("#5a5a62"), seed + 27, 0.6);
  if (o.rim) s += ink(o.rim > 0 ? pp(crownW * 0.6, -hh * 1.08, crownW * 0.98, -hh * 0.78, bw * 0.98, by + droop * 0.8) : pp(-crownW * 0.6, -hh * 1.08, -crownW * 0.98, -hh * 0.78, -bw * 0.98, by + droop * 0.8), { w: 6, col: SG.coatR, op: 0.85, seed: seed + 28 });
  return s;
}
// ------------------------------------------------ hair v5: a real hairline (parting, temples, sideburns), strands, the nape
const strands = (hw, hh, L, w, col, op) => L.map((p) => lineV(U(hw, hh, p), hh * w, col, op)).join("");
// hair that lies BEHIND the head (drawn before it): the perm's volume, the bob, the pigtails
function hairUnderV(F, hw, hh, y, T, seed) { const H = F.hair, st = H.style, col = T(H.col), lo = T(H.lo), t = -0.12 * y;
  if (st === "perm") return shape(U(hw, hh, [[-1.14 + t, 0.3], [-1.2 + t, -0.3], [-0.9 + t, -0.95], [t, -1.2], [0.9 + t, -0.95], [1.2 + t, -0.3], [1.14 + t, 0.3], [0.86 + t, 0.5], [-0.86 + t, 0.5]]), T(mix(H.col, H.lo, 0.6)), { seed, w: 3 });
  if (st === "bob") return shape(U(hw, hh, [[-1.1, -0.5], [-1.22, 0.2], [-1.16, 0.74], [-0.86, 0.94], [-0.5, 0.8], [0.5, 0.8], [0.86, 0.94], [1.16, 0.74], [1.22, 0.2], [1.1, -0.5], [0, -1.12]]), T(mix(H.col, H.lo, 0.5)), { seed, w: 2.6 });
  if (st === "pigtails") { let s = ""; for (const d of [-1, 1]) s += shape(U(hw, hh, [[d * 0.92, 0.12], [d * 1.3, 0.14], [d * 1.52, 0.6], [d * 1.4, 1.1], [d * 1.14, 1.22], [d * 1.02, 0.8], [d * 0.96, 0.45]]), col, { seed: seed + d, w: 2.6 }) + strands(hw, hh, [[[d * 1.18, 0.3], [d * 1.3, 0.7], [d * 1.22, 1.08]], [[d * 1.06, 0.4], [d * 1.14, 0.8], [d * 1.12, 1.1]]], 0.02, T(H.hi), 0.45) + blob(U(hw, hh, [[d * 0.98, 0.1], [d * 1.2, 0.04], [d * 1.26, 0.2], [d * 1.02, 0.26]]), T("#e8504a")); return s; }
  return ""; }
function hairFrontV(F, hw, hh, y, T, seed) {
  const H = F.hair, st = H.style, a = abs(y), sd = y >= 0 ? 1 : -1, t = 0.5 * y, fr = (x) => (x * y > 0 ? x * (1 - 0.18 * a) : x), col = T(H.col), hi = T(H.hi), lo = T(H.lo);
  const lim = (x) => clamp(x, -0.9 * (y < 0 ? 1 - 0.2 * a : 1), 0.9 * (y > 0 ? 1 - 0.2 * a : 1)), nearE = 0.92 - 0.3 * a, farE = 0.92 * (1 - 0.18 * a), eR = sd > 0 ? farE : nearE, eL = sd > 0 ? nearE : farE;
  const mk = (outer, inner, endY = 0.03) => shape(U(hw, hh, [...outer.map(([x, yy]) => [fr(x), yy]), [eR, endY], ...inner.map(([x, yy]) => [lim(x + t), yy]), [-eL, endY]]), col, { seed, w: 3 });
  const top = [[-1.04, 0.08], [-1.09, -0.38], [-0.94, -0.84], [-0.5, -1.1], [0.04, -1.17], [0.58, -1.08], [0.96, -0.8], [1.08, -0.38], [1.03, 0.08]]; let s = "";
  if (st === "perm") {   // grandma: short, soft, set waves, a side parting on her left; the outline is a few gentle lobes
    const outer = []; for (let i = 0; i <= 12; i++) { const an = PI * (0.96 + i / 12 * 1.08), r = 1.12 + (i % 2 ? 0.045 : -0.01); outer.push([Math.cos(an) * r, -0.14 + Math.sin(an) * r * 0.98]); }
    s += mk(outer, [[0.84, -0.3], [0.68, -0.52], [0.44, -0.64], [0.26, -0.74], [0.08, -0.6], [-0.24, -0.5], [-0.58, -0.44], [-0.82, -0.26]], 0.06);
    const px = lim(0.26 + t);
    s += strands(hw, hh, [[[px, -0.76], [px - 0.3, -0.84], [px - 0.72, -0.62], [-0.98, -0.3]], [[px - 0.05, -0.66], [px - 0.4, -0.7], [px - 0.8, -0.48]], [[px + 0.04, -0.78], [px + 0.3, -0.9], [0.9, -0.62]], [[px + 0.1, -0.68], [0.72, -0.66], [0.98, -0.3]], [[-0.6, -0.98], [-0.9, -0.74], [-1.06, -0.4]]], 0.02, lo, 0.55);
    s += strands(hw, hh, [[[px - 0.1, -0.86], [px - 0.5, -0.92], [-0.86, -0.66]], [[px - 0.16, -0.74], [px - 0.5, -0.78], [-0.9, -0.5]], [[px + 0.12, -0.9], [0.6, -0.92], [0.94, -0.66]], [[-0.2, -1.04], [-0.6, -1.0], [-0.9, -0.82]], [[0.3, -1.06], [0.7, -0.96], [0.96, -0.74]], [[-1.0, -0.2], [-1.04, 0.0]]], 0.022, hi, 0.75);
    return s + lineV(U(hw, hh, [[px + 0.02, -1.06], [px, -0.76]]), hh * 0.016, lo, 0.7); }
  if (st === "thin") {   // detective A: grey, combed back, the temples gone
    s += mk([[-1.03, 0.08], [-1.07, -0.38], [-0.92, -0.82], [-0.5, -1.06], [0.04, -1.11], [0.56, -1.04], [0.93, -0.78], [1.06, -0.38], [1.02, 0.08]], [[0.86, -0.32], [0.78, -0.6], [0.56, -0.82], [0.26, -0.72], [-0.02, -0.67], [-0.3, -0.73], [-0.56, -0.84], [-0.78, -0.6], [-0.86, -0.32]]);
    const L = []; for (let i = 0; i < 6; i++) { const x = lim(-0.5 + i * 0.2 + t); if (i % 2) L.push([[x, -0.74 - 0.05 * Math.sin(i * 1.3)], [x * 0.9 - 0.1, -0.92], [x * 0.7 - 0.24, -1.02]]); }
    return s + strands(hw, hh, L, 0.02, hi, 0.45) + strands(hw, hh, [[[-0.9, -0.5], [-0.98, -0.2], [-0.96, 0.02]], [[0.9, -0.5], [0.98, -0.2], [0.96, 0.02]].map(([x, yy]) => [fr(x), yy])], 0.02, hi, 0.6); }
  if (st === "bob") {
    s += shape(U(hw, hh, [[-0.98, 0.76], [-1.16, 0.3], [-1.1, -0.4], [-0.92, -0.86], [-0.46, -1.1], [0.04, -1.16], [0.56, -1.08], [0.93, -0.84], [1.1, -0.4], [1.16, 0.3], [0.98, 0.76], [0.82, 0.68], [0.9, 0.2], [0.86, -0.14], [0.72, -0.4], [0.3, -0.52], [-0.05, -0.62], [-0.3, -0.76], [-0.52, -0.6], [-0.8, -0.42], [-0.9, -0.1], [-0.92, 0.2], [-0.82, 0.68]]), col, { seed, w: 2.6 });
    return s + strands(hw, hh, [[[-0.3, -0.76], [0.1, -0.7], [0.6, -0.46], [0.84, -0.2]], [[-0.3, -0.9], [0.3, -0.84], [0.8, -0.56], [1.0, -0.1]], [[-0.4, -0.8], [-0.8, -0.56], [-1.0, -0.1], [-1.04, 0.4]], [[1.04, 0.0], [1.06, 0.5]]], 0.022, hi, 0.55); }
  if (st === "pigtails") { s += mk(top, [[0.86, -0.26], [0.6, -0.3], [0.34, -0.36], [0.12, -0.3], [-0.14, -0.36], [-0.4, -0.3], [-0.64, -0.34], [-0.86, -0.26]], 0.12);
    return s + strands(hw, hh, [[[0.0, -1.1], [0.02, -0.7], [0.12, -0.36]], [[-0.2, -1.06], [-0.3, -0.7], [-0.4, -0.36]], [[0.3, -1.04], [0.5, -0.7], [0.6, -0.36]], [[-0.6, -0.96], [-0.8, -0.6]], [[0.7, -0.94], [0.88, -0.6]]], 0.022, hi, 0.5); }
  if (st === "bowl") { s += mk(top, [[0.86, -0.24], [0.56, -0.4], [0.2, -0.36], [-0.16, -0.44], [-0.54, -0.36], [-0.86, -0.24]], 0.06) + shape(U(hw, hh, [[-0.1, -1.1], [0.06, -1.3], [0.2, -1.12]]), col, { seed: seed + 3, w: 2.4 });
    return s + strands(hw, hh, [[[0.05, -1.1], [0.0, -0.7], [-0.14, -0.46]], [[0.3, -1.04], [0.4, -0.7], [0.3, -0.42]], [[-0.3, -1.04], [-0.46, -0.7], [-0.5, -0.4]], [[0.66, -0.94], [0.82, -0.56]]], 0.022, hi, 0.5); }
  // short, a parting on his right (screen left), the fringe swept across and up off the forehead
  s += mk(top, [[0.84, -0.3], [0.7, -0.52], [0.38, -0.6], [0.02, -0.64], [-0.3, -0.76], [-0.44, -0.6], [-0.72, -0.5], [-0.85, -0.3]]);
  const px = lim(-0.32 + t);
  s += strands(hw, hh, [[[px, -0.8], [px + 0.4, -0.86], [0.84, -0.62]], [[px + 0.04, -0.94], [px + 0.5, -1.0], [0.96, -0.7]], [[px - 0.06, -0.86], [-0.7, -0.76], [-0.96, -0.44]]], 0.022, hi, 0.5);
  return s + lineV(U(hw, hh, [[px - 0.04, -1.06], [px, -0.78]]), hh * 0.016, lo, 0.8);
}
function hairBackV(F, hw, hh, T, seed) {   // the back of the head: the hair follows the skull and tapers into the nape
  const H = F.hair, col = T(H.col), hi = T(H.hi), lo = T(H.lo); let s = "";
  if (H.style === "perm") { const outer = []; for (let i = 0; i < 18; i++) { const an = i / 18 * 2 * PI, r = 1.13 + (i % 2 ? 0.04 : -0.01); outer.push([Math.cos(an) * r, -0.3 + Math.sin(an) * r * 0.86]); }
    s += shape(U(hw, hh, outer), col, { seed, w: 3 });
    const L = [], M = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { const x = -0.72 + i * 0.46 + (r % 2) * 0.2, yy = -0.92 + r * 0.36; (((r + i) % 2) ? L : M).push([[x - 0.16, yy + 0.06], [x - 0.04, yy - 0.08], [x + 0.14, yy - 0.02], [x + 0.2, yy + 0.1]]); }
    return s + strands(hw, hh, L, 0.02, lo, 0.55) + strands(hw, hh, M, 0.022, hi, 0.7); }
  s += shape(U(hw, hh, [[-1.02, 0.1], [-1.07, -0.4], [-0.92, -0.86], [-0.46, -1.1], [0, -1.15], [0.46, -1.1], [0.92, -0.86], [1.07, -0.4], [1.02, 0.1], [0.86, 0.38], [0.5, 0.56], [0, 0.62], [-0.5, 0.56], [-0.86, 0.38]]), col, { seed, w: 3 });
  const L = [[[0.3, -0.7], [0.74, -0.4], [0.84, 0.1]], [[0.0, -0.5], [0.4, -0.1], [0.5, 0.36]], [[-0.1, -0.8], [-0.66, -0.5], [-0.86, 0.0]], [[-0.1, -0.44], [-0.36, 0.0], [-0.3, 0.4]]];
  s += strands(hw, hh, L, 0.022, hi, H.style === "thin" ? 0.5 : 0.4) + lineV(U(hw, hh, [[0.02, -0.74], [0.2, -0.7], [0.22, -0.58], [0.1, -0.56]]), hh * 0.016, lo, 0.8);
  return s; }
function hairSideV(F, hw, hh, T, seed) {   // the hair in profile (facing +x): hairline, temple, sideburn, round the ear, the nape
  const H = F.hair, st = H.style, col = T(H.col), hi = T(H.hi), lo = T(H.lo); let s = "";
  if (st === "perm") {
    s += shape(U(hw, hh, [[0.86, -0.6], [0.78, -0.86], [0.5, -1.08], [0.12, -1.12], [-0.3, -1.18], [-0.74, -1.06], [-1.06, -0.86], [-1.26, -0.5], [-1.3, -0.08], [-1.2, 0.3], [-0.9, 0.5], [-0.62, 0.44], [-0.48, 0.26], [-0.4, 0.1], [-0.3, -0.1], [-0.12, -0.16], [0.0, -0.1], [0.04, 0.02], [0.12, 0.0], [0.18, -0.2], [0.34, -0.42], [0.6, -0.56]]), col, { seed, w: 3 });
    s += strands(hw, hh, [[[0.74, -0.62], [0.4, -0.86], [-0.1, -0.8], [-0.4, -0.5]], [[0.3, -0.5], [-0.1, -0.56], [-0.5, -0.3], [-0.6, 0.1]], [[-0.4, -1.04], [-0.86, -0.8], [-1.1, -0.4]], [[-0.7, -0.5], [-1.0, -0.2], [-1.04, 0.2]]], 0.02, lo, 0.55);
    return s + strands(hw, hh, [[[0.7, -0.8], [0.3, -1.0], [-0.2, -0.96]], [[0.5, -0.56], [0.0, -0.7], [-0.5, -0.56], [-0.8, -0.2]], [[-0.6, -0.9], [-1.0, -0.6], [-1.16, -0.2]], [[-0.5, -0.1], [-0.76, 0.1], [-0.86, 0.36]], [[0.1, -0.3], [0.08, -0.1]]], 0.022, hi, 0.75); }
  const thin = st === "thin";
  s += shape(U(hw, hh, [thin ? [0.6, -0.84] : [0.8, -0.62], thin ? [0.4, -1.0] : [0.62, -0.98], [0.0, -1.1], [-0.56, -1.04], [-1.0, -0.8], [-1.24, -0.4], [-1.24, 0.0], [-1.06, 0.3], [-0.74, 0.44], [-0.5, 0.3], [-0.42, 0.1], [-0.32, -0.1], [-0.12, -0.17], [0.0, -0.12], [0.03, 0.0], [0.11, -0.02], [0.17, -0.22], [0.32, -0.42], thin ? [0.42, -0.66] : [0.58, -0.56]]), col, { seed, w: 3 });
  s += strands(hw, hh, [[thin ? [0.5, -0.8] : [0.7, -0.66], [0.2, -0.92], [-0.4, -0.86], [-0.9, -0.5]], [[0.4, -0.5], [-0.1, -0.62], [-0.7, -0.4], [-1.0, 0.0]], [[-0.5, -0.2], [-0.8, 0.0], [-0.86, 0.3]]], 0.022, hi, thin ? 0.7 : 0.45);
  return s; }
// caps: the forensic officer's soft blue work cap, the memorial officers' peaked uniform cap (band, black visor, a
// plain gold badge). view: "front" (turned y), "side" (facing +x), "back"
function capV(F, hw, hh, y, view, T, seed) { const C = F.cap, col = T(C.col), dk = T(mix(C.col, "#000000", 0.35)), t = 0.5 * y; let s = "";
  if (C.peak) {
    if (view === "side") { s += shape(U(hw, hh, [[-1.2, -0.6], [-1.34, -0.84], [-1.16, -1.1], [-0.3, -1.22], [0.6, -1.24], [1.08, -1.08], [0.98, -0.62]]), col, { seed, w: 3.2 }) + shape(U(hw, hh, [[-1.2, -0.64], [0.98, -0.68], [0.98, -0.5], [-1.2, -0.44]]), T("#12131a"), { seed: seed + 1, w: 2.6 });
      return s + shape(U(hw, hh, [[0.7, -0.52], [1.0, -0.5], [1.44, -0.36], [1.42, -0.29], [0.96, -0.4], [0.7, -0.42]]), T("#0e0e14"), { seed: seed + 2, w: 2.6 }) + blob(U(hw, hh, [[0.86, -0.98], [1.0, -0.94], [1.0, -0.76], [0.88, -0.78]]), T("#d8b04a")); }
    s += shape(U(hw, hh, [[-1.04, -0.6], [-1.24, -0.86], [-1.1, -1.14], [-0.5, -1.25], [0.5, -1.25], [1.1, -1.14], [1.24, -0.86], [1.04, -0.6]]), col, { seed, w: 3.2 }) + shape(U(hw, hh, [[-1.05, -0.66], [0, -0.7], [1.05, -0.66], [1.04, -0.48], [0, -0.5], [-1.04, -0.48]]), T("#12131a"), { seed: seed + 1, w: 2.6 });
    if (view === "back") return s;
    return s + shape(U(hw, hh, [[clamp(-0.86 + t, -1, 1), -0.5], [t * 0.6, -0.53], [clamp(0.86 + t, -1, 1), -0.5], [clamp(0.94 + t, -1.08, 1.08), -0.4], [t, -0.33], [clamp(-0.94 + t, -1.08, 1.08), -0.4]]), T("#0e0e14"), { seed: seed + 2, w: 2.6 }) + shape(U(hw, hh, [[t * 1.6 - 0.11, -0.94], [t * 1.6, -1.03], [t * 1.6 + 0.11, -0.94], [t * 1.6 + 0.07, -0.8], [t * 1.6 - 0.07, -0.8]]), T("#d8b04a"), { seed: seed + 3, w: 2 }); }
  if (view === "side") return shape(U(hw, hh, [[-1.22, -0.44], [-1.2, -0.84], [-0.76, -1.14], [-0.1, -1.22], [0.5, -1.14], [0.9, -0.84], [0.96, -0.5]]), col, { seed, w: 3.2 }) + shape(U(hw, hh, [[0.7, -0.52], [1.44, -0.42], [1.5, -0.34], [0.9, -0.36], [0.7, -0.4]]), dk, { seed: seed + 2, w: 2.6 }) + lineV(U(hw, hh, [[-1.2, -0.5], [0.94, -0.56]]), hh * 0.02, dk, 0.8);
  s += shape(U(hw, hh, [[-1.07, -0.42], [-1.06, -0.84], [-0.62, -1.16], [0, -1.24], [0.62, -1.16], [1.06, -0.84], [1.07, -0.42], [0, -0.5]]), col, { seed, w: 3.2 }) + strands(hw, hh, [[[t - 0.5, -0.56], [t * 1.2 - 0.3, -1.0], [t * 1.3, -1.22]], [[t + 0.5, -0.56], [t * 1.2 + 0.3, -1.0], [t * 1.3, -1.22]]], 0.016, dk, 0.6);
  if (view === "back") return s + shape(U(hw, hh, [[-0.2, -0.5], [0.2, -0.5], [0.16, -0.38], [-0.16, -0.38]]), dk, { seed: seed + 4, w: 2 });
  return s + shape(U(hw, hh, [[clamp(-0.86 + t, -1, 1), -0.46], [t * 0.6, -0.5], [clamp(0.86 + t, -1, 1), -0.46], [clamp(0.94 + t, -1.1, 1.1), -0.3], [t, -0.2], [clamp(-0.94 + t, -1.1, 1.1), -0.3]]), dk, { seed: seed + 2, w: 2.6 });
}
// glasses: 1 = thin metal ovals (detective A), 2 = dark plastic rectangles (the father in the photo)
function glassesV(F, hw, hh, y, T) { const E = eyeGeo(F, hw, hh, y), c = T(F.glasses === 2 ? "#2e221e" : "#5a4a3e"), sw = hh * (F.glasses === 2 ? 0.038 : 0.026), sd = y >= 0 ? 1 : -1, a = abs(y); let s = "";
  const gy = E.ey + E.ry * 0.15, gh = Math.max(E.ry * 1.9, hh * 0.17), X = [-1, 1].map((d) => [E.pos(d), E.rx * 1.38 * E.kx(d), d]);
  for (const [x, w] of X) s += `<rect x="${n2(x - w)}" y="${n2(gy - gh)}" width="${n2(w * 2)}" height="${n2(gh * 2)}" rx="${n2(Math.min(w, gh) * (F.glasses === 2 ? 0.35 : 0.7))}" fill="#eaf2f8" fill-opacity="0.16" stroke="${c}" stroke-width="${n2(sw)}"/>` + lineV(pp(x - w * 0.5, gy - gh * 0.55, x - w * 0.15, gy - gh * 0.75), sw * 0.8, "#ffffff", 0.55);
  s += lineV(pp(X[0][0] + X[0][1], gy - gh * 0.3, (X[0][0] + X[0][1] + X[1][0] - X[1][1]) / 2, gy - gh * 0.5, X[1][0] - X[1][1], gy - gh * 0.3), sw, c);
  const nearD = -sd, nx = E.pos(nearD) + nearD * E.rx * 1.38 * E.kx(nearD); s += lineV(pp(nx, gy - gh * 0.4, nearD * hw * (0.97 - 0.25 * a), gy - gh * 0.5), sw, c);
  if (a < 0.2) { const fx = E.pos(sd) + sd * E.rx * 1.38 * E.kx(sd); s += lineV(pp(fx, gy - gh * 0.4, sd * hw * 0.96, gy - gh * 0.5), sw, c); }
  return s; }
// a whole head for a face F, in its own frame (centre 0,0): any turn y, the back, any expression e
function headV(F, hw, hh, y, back, e, T, seed, o = {}) {
  const sk = F.skin, a = abs(y), side = a > 0.8, sd = y >= 0 ? 1 : -1, H = F.hair, noEar = H.style === "bob"; let s = "";
  if (back) {
    s += shape(U(hw, hh, [[0, -1], [0.6, -0.93], [0.95, -0.6], [1.0, -0.15], [0.94, 0.3], [0.7, 0.66], [0.44, 0.9], [-0.44, 0.9], [-0.7, 0.66], [-0.94, 0.3], [-1, -0.15], [-0.95, -0.6], [-0.6, -0.93]]), T(sk), { seed, w: 3 });
    s += hairBackV(F, hw, hh, T, seed + 80); for (const d of [-1, 1]) s += earV(d * hw * 0.99, hh * 0.1, hw, hh, d, T, sk, seed + 5 + d);
    return s + (F.cap ? capV(F, hw, hh, 0, "back", T, seed + 90) : ""); }
  if (side) { let p = profileV(F, hw, hh, e, T, seed) + hairSideV(F, hw, hh, T, seed + 80) + earV(-hw * 0.2, hh * 0.1, hw, hh, -1, T, sk, seed + 6, 1.5);
    if (F.glasses) { const c = T("#5a4a3e"), sw = hh * 0.026; p += `<ellipse cx="${n2(hw * 0.8)}" cy="${n2(hh * 0.07)}" rx="${n2(hw * 0.06)}" ry="${n2(hh * 0.17)}" fill="#eaf2f8" fill-opacity="0.2" stroke="${c}" stroke-width="${n2(sw)}"/>` + lineV(pp(hw * 0.78, -hh * 0.02, -hw * 0.22, hh * 0.0), sw, c); }
    if (F.cap) p += capV(F, hw, hh, 0, "side", T, seed + 90);
    return g(p, { sx: sd, sy: 1 }); }
  s += hairUnderV(F, hw, hh, y, T, seed + 70) + shape(headPts(hw, hh, y, F), T(sk), { seed, w: 3 });
  const gid = uid("fg"), gs = o.lightSide ?? -1, gc = T(mix(sk, "#a8604a", 0.45));
  s += `<linearGradient id="${gid}" x1="${gs < 0 ? 0 : 1}" y1="0" x2="${gs < 0 ? 1 : 0}" y2="0.3"><stop offset="0.45" stop-color="${gc}" stop-opacity="0"/><stop offset="1" stop-color="${gc}" stop-opacity="0.4"/></linearGradient><path d="M${headPts(hw * 0.97, hh * 0.97, y, F).map((q) => q.map(n).join(",")).join("L")}Z" fill="url(#${gid})"/>`;
  s += faceV(F, hw, hh, y, e, T) + hairFrontV(F, hw, hh, y, T, seed + 80);
  if (!noEar) { s += earV(-sd * hw * (0.99 - 0.25 * a), hh * 0.1, hw, hh, -sd, T, sk, seed + 5); if (a < 0.2) s += earV(sd * hw * 0.98, hh * 0.1, hw, hh, sd, T, sk, seed + 6, 1 - a * 4); }
  if (F.glasses) s += glassesV(F, hw, hh, y, T);
  if (F.cap) s += capV(F, hw, hh, y, "front", T, seed + 90);
  return s;
}
export function headOf(who, G, y, back, e, T, seed, o = {}) {
  const hw = G.hw, hh = G.hh / 2;
  if (who === "man") return manHead(hw, hh, y, back, T, seed, o);
  return headV(faceOf(who), hw, hh, y, back, e, T, seed, o);
}
// ------------------------------------------------ check cloth: the scarf (green check with red / black / orange / dark blue)
function checkCloth(ptsS, base, T, seed, o = {}) {
  const id = uid("ck"), d = smooth(ptsS, true), gap = o.gap ?? 46; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of d) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const lines = [[T("#c43a2e"), 0.18, 0.9], [T("#1a1a1e"), 0.5, 0.7], [T("#e8902e"), 0.72, 0.85], [T("#24305a"), 0.86, 0.8]];
  let s = `<clipPath id="${id}"><path d="M${d.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z"/></clipPath><path d="M${d.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z" fill="${T(base)}"/><g clip-path="url(#${id})" transform="rotate(${o.ang ?? 0} ${n((x0 + x1) / 2)} ${n((y0 + y1) / 2)})">`;
  const ex = (x1 - x0) * 0.6, ey = (y1 - y0) * 0.6;
  for (let x = x0 - ex; x < x1 + ex; x += gap) for (const [c, f, op] of lines) s += `<rect x="${n(x + f * gap)}" y="${n(y0 - ey)}" width="${n(gap * (c === lines[1][0] ? 0.16 : 0.08))}" height="${n(y1 - y0 + 2 * ey)}" fill="${c}" opacity="${op}"/>`;
  for (let y = y0 - ey; y < y1 + ey; y += gap) for (const [c, f, op] of lines) s += `<rect x="${n(x0 - ex)}" y="${n(y + f * gap)}" width="${n(x1 - x0 + 2 * ex)}" height="${n(gap * (c === lines[1][0] ? 0.16 : 0.08))}" fill="${c}" opacity="${op * 0.8}"/>`;
  return s + `</g>` + ink(d, { closed: true, raw: true, w: 3.4, seed });
}
// ------------------------------------------------ THE FIGURE
// figure(who, o): o.view yaw (-1..1; + = turned to screen right), o.back, o.t + o.seed (idle acting), o.e (expression:
// blink, look, brow, worry, knit, wide, mouth 'line'|'soft'|'smile'|'open'|'o'|'frown', open), o.head = { turn, tilt, nod },
// o.lean (deg, forward), o.weight (-1 left leg / +1 right leg carries), o.pose 'stand'|'sit'|'bow'|'walk',
// o.arms = { L, R } (screen sides): 'down' | 'hip' | 'pocket' | { wr: [x, y] (figure mm), pose, ang, bend, front, held, over },
// o.legs = { L: { ank, bend }, R }, o.seat (mm), o.T (tone fn), o.rim (+1 / -1: a moon rim on that side), o.walk (phase).
export function figure(who, o = {}) {
  const G0 = geo(who), G = who === "officer" && o.vary != null ? { ...G0, hw: G0.hw * (0.92 + 0.08 * o.vary), sh: G0.sh * (0.96 + 0.04 * o.vary) } : G0, T = o.T || ((c) => c), seed = o.seed ?? (who.length * 1000 + 7), t = o.t ?? 0, A = o.still ? { breath: 0, blink: 0, sway: 0, drift: 0 } : idle(t, seed);
  const y = clamp(o.view ?? 0, -1, 1), ab = abs(y), sd = y >= 0 ? 1 : -1, back = !!o.back, side = ab > 0.8, pose = o.pose || "stand";
  const e = { blink: A.blink, ...(o.e || {}) }; if (o.e && o.e.blink != null) e.blink = Math.max(o.e.blink, A.blink);
  const shS = o.shadeSide ?? (o.rim ? -o.rim : 1);
  const half = G.sh / 2, dep = G.sh * 0.27, hn = ab <= 0.5 ? half : lerp(half, dep, (ab - 0.5) * 2), hf = ab <= 0.5 ? half * (1 - 0.6 * ab) : lerp(half * 0.7, dep, (ab - 0.5) * 2);
  const hL = sd > 0 ? hn : hf, hR = sd > 0 ? hf : hn, wt = o.weight ?? 0.6;
  // ---- pelvis + spine
  const lean = (o.lean ?? (pose === "bow" ? 38 : 0)) + (o.head?.lean || 0), sLean = lean * sd * Math.sin(ab * PI / 2) * (back ? -1 : 1), cosF = Math.cos(lean * PI / 180);
  const seat = pose === "sit" ? -(o.seat ?? 440) : null;
  const P = [wt * 16 + A.sway * 6 + (o.dx || 0), (seat ?? G.hipY) + A.breath * 1.5 + (pose === "walk" ? -Math.abs(Math.cos((o.walk || 0) * 2 * PI)) * 14 : 0)];
  const bowB = pose === "bow" ? -sd * Math.sin(ab * PI / 2) * G.trunk * Math.sin(abs(lean) * PI / 180) * 0.22 : 0; P[0] += bowB;   // Sol r1 #37: a bow hinges at the hip joint, the hips go back over the feet
  const trunk = G.trunk * (1 - (1 - cosF) * Math.cos(ab * PI / 2)), ra = sLean * PI / 180, up = [Math.sin(ra), -Math.cos(ra)], acr = [Math.cos(ra), Math.sin(ra)];
  const at = (u, v) => [P[0] + acr[0] * u + up[0] * v, P[1] + acr[1] * u + up[1] * v];
  const N = at(0, trunk + A.breath * 3);
  const shK = lerp(0.8, 0.12, ab), SL = at(-hL * shK, trunk - 40 + A.breath * 3), SR = at(hR * shK, trunk - 40 + A.breath * 3);
  const tilt = (o.head?.tilt || 0) + A.drift * 1.2, hy = clamp(y + (o.head?.turn || 0) + (o.still ? 0 : A.drift * 0.03), -1, 1);
  const Hc = at((o.head?.dx || 0), trunk + G.neck + G.hh * 0.5 - (o.head?.nod || 0) * 0.3);
  // ---- legs
  const hipH = G.hip * (who === "grandma" ? 0.24 : 0.3) * lerp(1, 0.3, ab), HL = at(-hipH, 0), HR = at(hipH, 0), legs = o.legs || {};
  const legPose = (s) => {   // s = -1 left / +1 right
    const H0 = s < 0 ? HL : HR, sup = (s < 0 ? -1 : 1) === Math.sign(wt || 1), L = legs[s < 0 ? "L" : "R"] || {};
    if (L.ank) return { H0, ank: L.ank, bend: L.bend ?? (side ? -sd : -s) };
    if (pose === "sit") { if (side) return { H0, knee: [H0[0] + sd * G.th * 0.95, H0[1] - 10], ank: [H0[0] + sd * G.th * 1.0 + s * 10, -G.ank], bend: -sd };
      return { H0, knee: [H0[0] + s * 28, H0[1] + G.th * 0.38], ank: [H0[0] + s * 34, -G.ank], bend: -s }; }
    if (pose === "walk") { const ph = (o.walk || 0) * 2 * PI + (s < 0 ? 0 : PI), sw = Math.sin(ph); return { H0, ank: [H0[0] + (side ? sd * sw * 230 : s * 20), -G.ank - Math.max(0, Math.cos(ph)) * 70], bend: side ? -sd : -s }; }
    const ax = (side ? H0[0] + sd * (sup ? -10 : 40) : H0[0] + s * (sup ? 8 : 30)) - bowB;
    return { H0, ank: [ax, -G.ank - (sup ? 0 : 14)], bend: side ? -sd : -s };
  };
  const legSvg = (s) => {
    const L = legPose(s), knee = L.knee || ik(L.H0, L.ank, G.th, G.shn, L.bend).j, w0 = G.hip * 0.54, w1 = G.hip * 0.42, w2 = G.hip * 0.36;
    let out = limb(L.H0, knee, L.ank, w0, w1, w2, T(G.legs), seed + 300 + s * 10, { creases: pose !== "stand" }) + shadeTube([L.H0, knee, L.ank], w1, T(G.legs), shS);
    if (who === "grandma") out = limb(L.H0, knee, L.ank, w0 * 0.62, w1 * 0.66, w2 * 0.6, T("#5a4c56"), seed + 300 + s * 10, { creases: false });   // dark tights
    const fwd = side ? sd : back ? 0 : 0.0001, fl = side ? 1 : ab * 0.6, sh = T(G.shoe), shD = T(mix(G.shoe, "#556070", 0.35)), k = 0.75 * G.hh / 236 * (who === "man" ? 1.1 : 1);
    const ax = L.ank[0], ay = L.ank[1], len = 140 * k * (0.35 + 0.65 * fl), dir = side ? sd : sd * (ab > 0.2 ? 1 : 0), wdt = 62 * k * (1 - 0.3 * fl);
    if (side || ab > 0.2) out += shape(pp(ax - dir * 70 * k, ay - 10, ax + dir * len * 0.55, ay + 4, ax + dir * len, ay + 40, ax + dir * len * 0.95, ay + 76, ax - dir * 90 * k, ay + 76, ax - dir * 96 * k, ay + 30), sh, { seed: seed + 320 + s, w: 3.6 }) + ink(pp(ax - dir * 92 * k, ay + 62, ax + dir * len * 0.97, ay + 62), { w: 3, col: shD, seed: seed + 325 + s }) + (who !== "man" ? shape(pp(ax - dir * 92 * k, ay + 62, ax - dir * 40 * k, ay + 62, ax - dir * 40 * k, ay + 78, ax - dir * 90 * k, ay + 78), shD, { seed: seed + 326 + s, w: 2.4 }) : "");
    else out += shape(pp(ax - wdt, ay + 60, ax - wdt * 0.9, ay - 6, ax + wdt * 0.9, ay - 6, ax + wdt, ay + 60, ax + wdt * 0.7, ay + 78, ax - wdt * 0.7, ay + 78), sh, { seed: seed + 320 + s, w: 3.6 }) + ink(pp(ax - wdt * 0.95, ay + 62, ax + wdt * 0.95, ay + 62), { w: 3, col: shD, seed: seed + 325 + s });
    if (who === "man") { if (side || ab > 0.2) { for (let i = 0; i < 4; i++) out += ink(pp(ax + dir * (10 + i * 22), ay + 2 + i * 6, ax + dir * (24 + i * 22), ay + 14 + i * 6), { w: 4, col: T("#aeb6d6"), seed: seed + 360 + i }); out += ink(pp(ax + dir * len * 0.7, ay + 30, ax + dir * len * 0.78, ay + 70), { w: 3, col: shD, seed: seed + 365 }) + ink(pp(ax - dir * 92, ay + 10, ax - dir * 98, ay + 40), { w: 6, col: shD, seed: seed + 366 }); } else for (let i = 0; i < 3; i++) out += ink(pp(ax - wdt * 0.35, ay + 6 + i * 12, ax + wdt * 0.35, ay + 6 + i * 12), { w: 4, col: T("#aeb6d6"), seed: seed + 360 + i }); }
    if (who === "man" || who === "father") out += ink(pp(ax - (side ? dir * 90 : wdt * 0.95), ay + 62, ax + (side ? dir * len * 0.98 : wdt * 0.95), ay + 62), { w: 5, col: shD, seed: seed + 330 + s }) + (side || ab > 0.2 ? ink(pp(ax - dir * 30, ay + 10, ax + dir * 50, ay + 44), { w: 7, col: T("#a9b6c8"), seed: seed + 340 + s }) : "");   // the sole line + a plain side stripe (no logo)
    return out;
  };
  const seatSvg = () => { if (who === "grandma") return ""; const w0 = G.hip * 0.27; return poly(pp(...atH(-hipH - w0 * 0.85, 80), ...atH(hipH + w0 * 0.85, 80), ...atH(hipH + w0 * 0.8, -30), ...atH(0, -110), ...atH(-hipH - w0 * 0.8, -30)), T(G.legs), { seed: seed + 350, w: 3.4 }); };
  // ---- arms
  const ARM = (s) => {
    const S = s < 0 ? SL : SR, spec0 = (o.arms || {})[s < 0 ? "L" : "R"] ?? "down", spec = typeof spec0 === "string" ? { kind: spec0 } : spec0, k = spec.kind;
    if (k === "none") return { svg: "", front: false, S };   // the caller draws this arm itself (in 3D, through a window gap)
    let wr, bend = spec.bend ?? -s, pz = spec.pose || (who === "man" ? "relax" : "relax"), hide = false;
    if (spec.wr) wr = spec.wr;
    else if (k === "hip") { wr = [S[0] + s * 30, S[1] + G.ua * 0.98]; bend = -s; pz = "grip"; }
    else if (k === "pocket") { wr = [S[0] - s * 10 + (side ? sd * 40 : 0), S[1] + G.ua + G.fa * 0.6]; hide = true; }
    else if (k === "bow") { const nr = s === -sd; wr = nr ? [S[0] + sd * 95, S[1] + G.ua + G.fa - 40] : [S[0] - sd * 75, S[1] + G.ua + G.fa - 95]; bend = sd; pz = "relax"; }   // Sol r1 #37: each arm hangs from its own sleeve, the near glove ahead of the far one
    else { const sw = o.still ? 0 : A.sway * 6; wr = [S[0] + s * (side ? 0 : 26) + sd * (side ? 30 : 0) + sw, S[1] + G.ua + G.fa - 30]; }
    const lf = spec.len ?? 1;   // spec.len < 1: the arm points at the camera (foreshortened)
    let J = ik(S, wr, G.ua * lf, G.fa * lf, bend); if (who === "man" && !spec.up && J.j[1] < S[1] + 40) { const J2 = ik(S, wr, G.ua * lf, G.fa * lf, -bend); if (J2.j[1] > J.j[1]) J = J2; }   // THE MAN: an elbow bends forward / down, never over the shoulder line (spec.up: a reach up)
    const E = J.j, Wr = J.e, ang = spec.ang ?? Math.atan2(Wr[0] - E[0], -(Wr[1] - E[1])) * 180 / PI;
    const slv = T(spec.sleeve || (who === "detB" && G.shirtSleeve ? "#f2f0ea" : G.coat)), wS = who === "man" ? G.hh * 0.55 : who === "grandma" ? 116 : 126, wC = who === "man" ? G.hh * 0.4 / wS : 0.72;   // THE MAN: sleeve 0.55 head at the shoulder -> 0.4 head at the cuff
    let out = limb(S, E, Wr, wS, wS * (1 + wC) / 2, wS * wC, slv, seed + 400 + s * 20) + shadeTube([S, E, Wr], wS * 0.8, slv, shS);
    if (E[1] > S[1] - 10) {   // no shoulder cap: the sleeve is clipped under the torso's own sloped shoulder line (guide A4.2)
      const A = s < 0 ? at(-hL * 0.42, trunk + 12) : at(hR * 0.42, trunk + 12), B = s < 0 ? at(-hL, trunk - 70) : at(hR, trunk - 70), dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      const A2 = [A[0] - ux * 60, A[1] - uy * 60], B2 = [B[0] + ux * 400, B[1] + uy * 400], cid = uid("sh");
      out = `<clipPath id="${cid}"><path d="M${n(A2[0])},${n(A2[1])} L${n(B2[0])},${n(B2[1])} L${n(B2[0])},${n(B2[1] + 4000)} L${n(A2[0])},${n(A2[1] + 4000)}Z"/><rect x="${n(S[0] + wS * 0.9)}" y="-4000" width="8000" height="8000"/><rect x="${n(S[0] - wS * 0.9 - 8000)}" y="-4000" width="8000" height="8000"/></clipPath><g clip-path="url(#${cid})">${out}</g>`;
      const tO = Math.max(0, (Math.abs(S[0] - A[0]) + wS * 0.55) / Math.max(0.2, Math.abs(ux))); out += ink(pp(A[0] + ux * L * 0.5, A[1] + uy * L * 0.5, A[0] + ux * Math.min(tO, L + wS), A[1] + uy * Math.min(tO, L + wS)), { w: 3.6, seed: seed + 405 + s, taper: 0.2 }); }
    if (who === "man") out += tube(pp(Wr[0] - (Wr[0] - E[0]) * 0.1, Wr[1] - (Wr[1] - E[1]) * 0.1, Wr[0] + (Wr[0] - E[0]) * 0.04, Wr[1] + (Wr[1] - E[1]) * 0.04), [wS * 0.6, wS * 0.58], T(SG.sleeve), { seed: seed + 430 + s, w: 3 });   // the purple sweatshirt cuff
    if (who === "forensic") { const m = [lerp(S[0], E[0], 0.45), lerp(S[1], E[1], 0.45)], q = [lerp(S[0], E[0], 0.7), lerp(S[1], E[1], 0.7)]; out += tube([m, q], [wS * 0.98, wS * 0.94], T("#e8c43a"), { seed: seed + 440 + s, w: 3 }); }   // the armband (plain, no letters)
    if (who === "officer" || who === "grandma") { const c0 = [lerp(E[0], Wr[0], 0.8), lerp(E[1], Wr[1], 0.8)]; out += tube([c0, Wr], [wS * 0.76, wS * 0.74], T(mix(G.coat, "#000000", 0.2)), { seed: seed + 450 + s, w: 3 }); }   // a turned cuff
    if (spec.held) out += spec.held;
    if (spec.prop && !spec.propOver) out += spec.prop(Wr, ang, T);
    if (!hide && !spec.noHand) out += handAt(Wr, ang + (spec.rot || 0), (G.glove ? 0.6 : 0.52) * (who === "grandma" ? 0.9 : 1), pz, T(G.hand), { flip: s > 0, sx: spec.sx, d: spec.d, bar: spec.bar ? T(spec.bar) : null, glove: G.glove ? T("#5a5e74") : null });
    if (spec.prop && spec.propOver) out += spec.prop(Wr, ang, T);   // a thing resting ON the hand (a cup on the palm)
    if (spec.over) out += spec.over;
    return { svg: out, front: spec.front, E, Wr, S };
  };
  // ---- torso
  const hemV = pose === "sit" && who === "man" ? -Math.min(G.hem, 30) : -(G.hem), hemHalf = (s) => (who === "grandma" ? 0.94 : who === "officer" || who === "detA" ? 0.92 : who === "man" ? 0.86 : 0.88) * (s < 0 ? hL : hR);
  const waist = (s) => (who === "man" ? 0.93 : who === "grandma" ? 0.94 : 0.84) * (s < 0 ? hL : hR);
  const atH = (u, v) => (abs(sLean) < 1 ? at(u, v) : pose === "bow" ? (v >= 0 ? at(u, v) : [at(u, 0)[0], at(u, 0)[1] - v]) : [P[0] + u, P[1] - v]);   // a bow: rigid down to the hip joint, the skirt hangs from the hip line   // below the waist the cloth hangs straight down
  const atD = (u, v) => { const v0 = trunk * 0.38, v1 = trunk - 250; if (v <= v0) return atH(u, v); if (v >= v1) return at(u, v); const k = (v - v0) / (v1 - v0), a = atH(u, v), b = at(u, v); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };   // details at or below the waist follow the hanging cloth (belts, buttons, the bag in a bow)
  const torsoPts = () => pp(...at(-hL * 0.42, trunk + 12), ...at(-hL * 0.86, trunk - 6), ...at(-hL, trunk - 70), ...at(-hL * 0.97, trunk - 250), ...atH(-waist(-1), trunk * 0.38), ...(pose === "bow" ? at(-hemHalf(-1), 0) : []), ...atH(-hemHalf(-1), hemV), ...atH(-hemHalf(-1) * 0.4, hemV + 6), ...atH(hemHalf(1) * 0.4, hemV + 6), ...atH(hemHalf(1), hemV), ...(pose === "bow" ? at(hemHalf(1), 0) : []), ...atH(waist(1), trunk * 0.38), ...at(hR * 0.97, trunk - 250), ...at(hR, trunk - 70), ...at(hR * 0.86, trunk - 6), ...at(hR * 0.42, trunk + 12));
  const zipU = side ? sd * dep * 0.92 : (hR - hL) / 2 + sd * Math.min(ab, 0.5) * half * 0.36;
  const torso = () => {
    const tp = torsoPts(); let s = shape(tp, T(G.coat), { seed: seed + 500, w: 4 });
    { const cid = uid("tc"), ss = shS, xs = tp.map((q) => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), wdt = x1 - x0, ys = tp.map((q) => q[1]);   // the form shadow: the side away from the light, soft-edged inside the outline
      s += `<clipPath id="${cid}"><path d="M${smooth(tp, true).map((q) => q.map(n).join(",")).join("L")}Z"/></clipPath><g clip-path="url(#${cid})"><rect x="${n(ss > 0 ? x1 - wdt * 0.3 : x0 - 20)}" y="${n(Math.min(...ys) - 20)}" width="${n(wdt * 0.3 + 20)}" height="${n(Math.max(...ys) - Math.min(...ys) + 40)}" fill="${T(mix(G.coat, "#1a1440", 0.4))}" opacity="0.55" filter="url(#sgb8)"/></g>`; }
    const zx = (v) => atD(zipU, v);
    if (who === "man") {
      for (let i = 1; i <= 4; i++) { const v = trunk - 40 - i * 112; if (v < hemV + 30) break; s += fine(pp(...atD(-hL * 0.94, v + 6), ...atD(zipU * 0.5, v - 10), ...atD(hR * 0.94, v + 6)), { seed: seed + 510 + i, w: 3.4, col: T(SG.coatL), op: 0.9 }); }   // the padding baffles
      if (!back) { s += ink(pp(...zx(trunk - 10), ...zx(hemV + 8)), { w: 5, col: T("#5a5c6a"), seed: seed + 520 }); if (!side) s += ink(pp(...atD(zipU + sd * 40 - 90, trunk * 0.3), ...atD(zipU + sd * 40 - 30, trunk * 0.16)), { w: 4, col: T("#14131f"), seed: seed + 521 }); }   // a welt pocket: one slit, attached to the jacket
      s += shape(pp(...atD(-hemHalf(-1) * 0.98, hemV + 50), ...atD(hemHalf(1) * 0.98, hemV + 50), ...atD(hemHalf(1), hemV), ...atD(-hemHalf(-1), hemV)), T(mix(G.coat, "#000000", 0.25)), { seed: seed + 522, w: 2.6 });   // the elastic hem band
      // the hip bag: a small black waist pouch on its strap (front / 3/4: on the hip; back: the strap only)
      if (!back) { const bx = side ? sd * dep * 0.1 : (ab > 0.2 ? zipU - sd * 150 : -130); if (!side || sd > 0) s += shape(pp(...atD(bx - 72, 10), ...atD(bx + 72, 10), ...atD(bx + 80, -70), ...atD(bx + 54, -104), ...atD(bx - 54, -104), ...atD(bx - 80, -70)), T(SG.bag), { seed: seed + 530, w: 3.4 }) + ink(pp(...atD(bx - 60, -30), ...atD(bx + 60, -30)), { w: 4, col: T("#4a4c5a"), seed: seed + 531 }); }
      if (o.rim) { const sg = o.rim; s += ink(sg > 0 ? pp(...atD(hR * 0.86, trunk - 10), ...atD(hR, trunk - 70), ...atD(hR * 0.97, trunk - 250), ...atD(waist(1), trunk * 0.38), ...atD(hemHalf(1), hemV)) : pp(...atD(-hL * 0.86, trunk - 10), ...atD(-hL, trunk - 70), ...atD(-hL * 0.97, trunk - 250), ...atD(-waist(-1), trunk * 0.38), ...atD(-hemHalf(-1), hemV)), { w: 7, col: SG.coatR, op: 0.85, seed: seed + 540 }); }
    } else if (who === "grandma") {
      if (!back) { s += ink(pp(...zx(trunk - 40), ...zx(hemV + 10)), { w: 3.4, seed: seed + 520, col: T(mix(G.coat, "#000000", 0.4)) }); for (let i = 0; i < 3; i++) s += shape(ell(...atD(zipU + sd * 22, trunk - 170 - i * 170), 14, 14, 8), T("#2a1a1e"), { seed: seed + 523 + i, w: 2.2 }); if (!side) for (const d of [-1, 1]) { if (ab > 0.3 && d === sd) continue; const fx = zipU + d * 150 * (1 - 0.35 * ab); s += shape(pp(...atD(fx - 60, 120), ...atD(fx + 60, 120), ...atD(fx + 60, 90), ...atD(fx - 60, 90)), T(mix(G.coat, "#000000", 0.18)), { seed: seed + 527 + d, w: 2.4 }); } }
      else s += fine(pp(...atD(0, trunk - 60), ...atD(0, hemV + 20)), { seed: seed + 529, w: 3, op: 0.5 });
    } else if (who === "officer") {
      if (!back) { for (let i = 0; i < 4; i++) for (const d of [-1, 1]) s += shape(ell(...atD(zipU + d * 70 * Math.cos(ab * PI / 2) - sd * 40 * Math.sin(ab * PI / 2), trunk - 140 - i * 120), 13, 13, 8), T("#d8dce4"), { seed: seed + 523 + i * 2 + d, w: 2 }); }
      s += shape(pp(...atD(-waist(-1) * 1.02, trunk * 0.4), ...atD(waist(1) * 1.02, trunk * 0.4), ...atD(waist(1) * 1.02, trunk * 0.4 - 60), ...atD(-waist(-1) * 1.02, trunk * 0.4 - 60)), T("#141418"), { seed: seed + 530, w: 2.6 });
    } else if (who === "detA" || who === "detB") {
      if (!back && side) s += ink(pp(...atD(sd * dep * 0.92, trunk - 20), ...atD(sd * dep * 0.96, trunk * 0.45)), { w: 10, col: T(G.tie), seed: seed + 519 });   // side: the tie lies on the chest
      if (!back && !side) { const vb = trunk * (who === "detA" ? 0.3 : 0.5), sh = T("#f2f0ea"), wv = who === "detA" ? 120 : 85;
        s += shape(pp(...atD(zipU - wv, trunk - 8), ...atD(zipU + wv, trunk - 8), ...atD(zipU + 8, vb), ...atD(zipU - 8, vb)), sh, { seed: seed + 520, w: 2.6 });
        for (const d of [-1, 1]) s += shape(pp(...atD(zipU + d * 6, trunk - 10), ...atD(zipU + d * 46, trunk - 4), ...atD(zipU + d * 30, trunk - 40)), sh, { seed: seed + 527 + d, w: 2.2 });   // two collar points
        s += shape(pp(...atD(zipU - 22, trunk - 14), ...atD(zipU + 22, trunk - 14), ...atD(zipU + 30, vb + 40), ...atD(zipU, vb + 10), ...atD(zipU - 30, vb + 40)), T(G.tie), { seed: seed + 522, w: 2.4 });
        for (const d of [-1, 1]) s += shape(pp(...atD(zipU + d * wv, trunk - 6), ...atD(zipU + d * (wv + 60), trunk - 30), ...atD(zipU + d * 20, vb - 10), ...atD(zipU + d * 10, vb)), T(mix(G.coat, "#000000", 0.12)), { seed: seed + 524 + d, w: 2.6 }); }
    } else if (who === "forensic") {
      if (!back) { s += ink(pp(...zx(trunk - 10), ...zx(hemV + 10)), { w: 4, col: T("#1e2e52"), seed: seed + 520 }); s += shape(pp(...atD(zipU - sd * 30 - 150, trunk - 120), ...atD(zipU - sd * 30 - 40, trunk - 120), ...atD(zipU - sd * 30 - 40, trunk - 220), ...atD(zipU - sd * 30 - 150, trunk - 220)), T("#3a568a"), { seed: seed + 521, w: 2.4 }); }
      s += shape(pp(...atD(-waist(-1), trunk * 0.32), ...atD(waist(1), trunk * 0.32), ...atD(waist(1), trunk * 0.32 - 50), ...atD(-waist(-1), trunk * 0.32 - 50)), T("#1e2e52"), { seed: seed + 530, w: 2.4 });
    } else if (who === "father") {
      if (!back) s += ink(pp(...atD(-hL * 0.4, trunk - 10), ...atD(0, trunk - 60), ...atD(hR * 0.4, trunk - 10)), { w: 4, col: T("#4a5868"), seed: seed + 520 });
    }
    return s;
  };
  // collars + scarves (over the torso, under the head)
  const collar = () => {
    const nw = G.hw * 0.78;
    if (who === "man") {   // stand collar, then the scarf: a wrapped band + one end hanging in front (front/3/4) or behind (back)
      let s = shape(pp(...atD(-nw * 1.15, trunk - 20), ...atD(-nw * 1.05, trunk + 70), ...atD(nw * 1.05, trunk + 70), ...atD(nw * 1.15, trunk - 20)), T(G.coat), { seed: seed + 600, w: 3 });
      const band = pp(...atD(-nw * 1.25, trunk + 70), ...atD(-nw * 1.3, trunk - 10), ...atD(-nw * 0.8, trunk - 52), ...atD(nw * 0.8, trunk - 52), ...atD(nw * 1.3, trunk - 10), ...atD(nw * 1.25, trunk + 70), ...atD(0, trunk + 92));
      s += checkCloth(band, SG.scarf, T, seed + 610, { gap: 34, ang: 8 });
      if (!back && !side) { const ex = zipU * 0.6 - sd * 60; s += checkCloth(pp(...atD(ex - 70, trunk - 30), ...atD(ex + 64, trunk - 40), ...atD(ex + 74 + A.sway * 4, trunk - 330), ...atD(ex + 6 + A.sway * 6, trunk - 352), ...atD(ex - 62 + A.sway * 4, trunk - 324)), SG.scarf, T, seed + 620, { gap: 34, ang: -4 }); s += ink(pp(...atD(ex - 56 + A.sway * 4, trunk - 340), ...atD(ex + 70 + A.sway * 6, trunk - 352)), { w: 6, col: T("#2c4c34"), seed: seed + 621 }); }
      if (side) s += checkCloth(pp(...atD(-sd * dep * 0.95, trunk - 20), ...atD(-sd * dep * 0.6, trunk - 30), ...atD(-sd * dep * 0.7 + A.sway * 5, trunk - 260), ...atD(-sd * dep * 1.05 + A.sway * 6, trunk - 250)), SG.scarf, T, seed + 630, { gap: 34 });
      if (back) s += checkCloth(pp(...atD(30, trunk - 20), ...atD(140, trunk - 30), ...atD(150 + A.sway * 5, trunk - 300), ...atD(40 + A.sway * 6, trunk - 290)), SG.scarf, T, seed + 630, { gap: 34, ang: 5 });
      return s;
    }
    if (who === "grandma") { const sc = T("#d9a43a"), scD = T("#b07e24"); let s = shape(pp(...atD(-nw * 1.25, trunk + 46), ...atD(-nw * 1.3, trunk - 16), ...atD(-nw * 0.4, trunk - 44), ...atD(nw * 0.4, trunk - 44), ...atD(nw * 1.3, trunk - 16), ...atD(nw * 1.25, trunk + 46), ...atD(0, trunk + 60)), sc, { seed: seed + 600, w: 3 });
      for (let i = 0; i < 9; i++) { const u = -nw * 1.1 + i * nw * 0.275; s += fine(pp(...atD(u, trunk + 40), ...atD(u * 1.02, trunk - 18)), { seed: seed + 605 + i, w: 3, col: scD, op: 0.6 }); }   // knit ribs
      if (!back) { const ex = zipU + sd * (ab > 0.75 ? -28 : 40); s += shape(pp(...atD(ex - 34, trunk - 20), ...atD(ex + 30, trunk - 24), ...atD(ex + 36 + A.sway * 3, trunk - 190), ...atD(ex - 30 + A.sway * 3, trunk - 186)), sc, { seed: seed + 602, w: 3 });
        for (let i = 0; i < 4; i++) s += ink(pp(...atD(ex - 24 + i * 18 + A.sway * 3, trunk - 188), ...atD(ex - 26 + i * 18 + A.sway * 4, trunk - 222)), { w: 4, col: scD, seed: seed + 640 + i });   // the fringe
        for (let i = 0; i < 3; i++) s += fine(pp(...atD(ex - 26, trunk - 50 - i * 45), ...atD(ex + 28, trunk - 52 - i * 45)), { seed: seed + 650 + i, w: 2.6, col: scD, op: 0.6 }); }
      return s; }
    if (who === "officer") return shape(pp(...atD(-nw * 1.2, trunk - 40), ...atD(-nw * 1.1, trunk + 60), ...atD(nw * 1.1, trunk + 60), ...atD(nw * 1.2, trunk - 40), ...atD(0, trunk - 10)), T(mix(G.coat, "#000000", 0.2)), { seed: seed + 600, w: 3 });
    return "";
  };
  // ---- assemble (back to front)
  const neckSvg = attachedNeck({ base: { x: N[0], y: N[1] + 20 }, head: { x: Hc[0], y: Hc[1] }, rot: tilt + sLean, scale: 1, jaw: G.hh * 0.38, wTop: G.hw * 0.5, wBot: G.hw * 0.62, skin: T(who === "man" ? mix(SG.mask, "#14131f", 0.55) : G.skin), lw: 4 });   // THE MAN: the neck is the shadowed fall of the handkerchief into the collar
  const head = `<g transform="translate(${n(Hc[0])},${n(Hc[1])}) rotate(${n(tilt + sLean)})">${headOf(who, G, hy, back, e, T, seed + 700, { rim: o.rim, lightSide: -shS })}</g>`;
  const aL = ARM(-1), aR = ARM(1), farA = sd > 0 ? aR : aL, nearA = sd > 0 ? aL : aR, behind = ab > 0.15 && !back;
  let s = "";
  if (back) { for (const a of [aL, aR]) if (a.front) s += a.svg; }
  if (o.only === "legs") return legSvg(-1) + legSvg(1);
  if (behind && !farA.front) s += farA.svg;
  const legOrder = sd > 0 ? [1, -1] : [-1, 1]; for (const k of legOrder) s += legSvg(k);
  s += seatSvg() + neckSvg + torso() + collar();
  s += head;
  if (!(behind && !farA.front) && !(back && farA.front)) s += farA.svg;
  if (!(back && nearA.front)) s += nearA.svg;
  if (o.front) s += o.front;
  return s;
}
export const figH = (who) => WHO[who].H;
// a turnaround cell: front, true 3/4, side, back (THE MAN's side has no profile: brim, collar and scarf meet)
export const turnaround = (who, v, o = {}) => figure(who, { still: true, ...(v === 2 ? { view: 0.35, back: true } : { view: v }), ...o });
// ------------------------------------------------ things held (figure mm, drawn at the wrist w along the hand angle a)
const atW = (w, a, svg, dy = -120 * 0.55) => `<g transform="translate(${n(w[0])},${n(w[1])}) rotate(${n(a)}) translate(0,${n(dy)})">${svg}</g>`;
export const HELD = {
  key: (T) => (w, a) => atW(w, a, shape(ell(0, -60, 24, 22, 10), T("#d8b04a"), { seed: 91001, w: 3 }) + `<circle cx="0" cy="-60" r="9" fill="${T("#6a5020")}"/>` + poly(pp(-7, -38, 7, -38, 7, 30, -7, 30), T("#d8b04a"), { seed: 91002, w: 2.6 }) + poly(pp(7, 8, 22, 8, 22, 26, 7, 26), T("#d8b04a"), { seed: 91003, w: 2.4 }), -150),
  bag: (T) => (w, a) => `<g transform="translate(${n(w[0] - 20)},${n(w[1] - 60)})">${ink(pp(-40, 0, -60, 90, -20, 160), { w: 9, col: T("#4a2c1e"), seed: 91010 }) + ink(pp(40, 0, 60, 90, 20, 160), { w: 9, col: T("#4a2c1e"), seed: 91011 }) + shape(pp(-130, 150, 130, 150, 150, 330, 120, 360, -120, 360, -150, 330), T("#6a4430"), { seed: 91012, w: 3.4 }) + shape(pp(-150, 160, 150, 160, 140, 230, -140, 230), T("#7a5038"), { seed: 91013, w: 3 }) + shape(ell(0, 230, 16, 12, 8), T("#d8b04a"), { seed: 91014, w: 2.4 })}</g>`,
  mug: (T) => (w, a) => `<g transform="translate(${n(w[0])},${n(w[1] - 70)})">${shape(pp(-60, -80, 60, -80, 56, 60, -56, 60), T("#e8e4dc"), { seed: 91020, w: 3.4 }) + shape(ell(0, -80, 60, 14, 12), T("#5a3a26"), { seed: 91021, w: 2.6 }) + ink(pp(60, -50, 96, -30, 96, 10, 58, 30), { w: 12, col: T("#e8e4dc"), seed: 91022 }) + ink(pp(-60, -30, 56, -30), { w: 8, col: T("#7a9ab8"), seed: 91023 })}</g>`,
  steam: (t) => [0, 1, 2].map((i) => ink(pp(-20 + i * 20, -100, -30 + i * 20 + 14 * Math.sin(t * 2 + i), -170, -10 + i * 20 - 14 * Math.sin(t * 2.3 + i), -240), { w: 7, col: "#ffffff", op: 0.5 - i * 0.1, seed: 91030 + i })).join(""),
  hanky: (T) => (w, a) => atW(w, a, `<g transform="rotate(${n(-a * 0.85)})">` + shape(pp(-92, -26, -40, -40, 20, -42, 84, -32, 96, -4, 90, 30, 50, 46, -10, 48, -70, 42, -96, 14), T("#b8bccc"), { seed: 91040, w: 3 }) + ink(pp(-84, 30, -20, 40, 50, 38, 86, 24), { w: 5, col: T("#8a90a8"), seed: 91043, taper: 0.2 }) + fine(pp(-80, -2, -10, 4, 84, -6), { seed: 91041, w: 2.6, op: 0.7 }) + fine(pp(-6, -38, 0, 2, 6, 44), { seed: 91044, w: 2.4, op: 0.55 }) + "</g>", -150),   // a soft folded cloth: 2 fold lines, a darker border stripe, no dots
  // Sol r1 #34: the handkerchief pinched by ONE folded corner (thumb + index), the cloth hanging soft below the fingertips in screen
  // space (it does not turn with the hand): two folds from the pinch, a darker border stripe; drawn before the hand
  hankyPinch: (T) => (w, a) => atW(w, a, `<g transform="rotate(${n(-a)})">` + shape(pp(0, 0, -46, 26, -88, 96, -92, 160, -40, 214, 24, 222, 78, 178, 84, 104, 48, 30), T("#b8bccc"), { seed: 91045, w: 3 }) + ink(pp(-84, 150, -36, 204, 22, 214, 74, 172), { w: 6, col: T("#8a90a8"), seed: 91046, taper: 0.2 }) + fine(pp(0, 6, -30, 90, -46, 180), { seed: 91047, w: 2.6, op: 0.7 }) + fine(pp(4, 8, 30, 96, 50, 160), { seed: 91048, w: 2.4, op: 0.6 }) + shape(pp(-6, -6, 8, -8, 10, 14, -8, 14), T("#a4a8b8"), { seed: 91049, w: 2 }) + "</g>", -103),
  brush: (T) => (w, a) => atW(w, a, poly(pp(-8, -40, 8, -40, 8, 120, -8, 120), T("#2a2a30"), { seed: 91050, w: 2.4 }) + shape(pp(-26, -40, 26, -40, 34, -110, 0, -140, -34, -110), T("#e8d8b0"), { seed: 91051, w: 2.6 }), -120),
  swab: (T) => (w, a) => atW(w, a, ink(pp(0, 40, 0, -170), { w: 8, col: T("#f2f0ea"), seed: 91060 }) + shape(ell(0, -180, 14, 26, 10), T("#ffffff"), { seed: 91061, w: 2.4 }), -150),
  jar: (T) => (w, a) => `<g transform="translate(${n(w[0] + 60)},${n(w[1] - 40)}) rotate(-60)">${shape(pp(-60, -90, 60, -90, 64, 90, -64, 90), T("#d8e4e8"), { seed: 91070, w: 3 }) + shape(pp(-56, 0, 56, 0, 60, 86, -60, 86), T("#d8b07a"), { seed: 91071, w: 2.4 }) + poly(pp(-64, -110, 64, -110, 64, -90, -64, -90), T("#8a8a90"), { seed: 91072, w: 2.4 })}</g>`,
  flowers: (T) => (w, a) => `<g transform="translate(${n(w[0] + 40)},${n(w[1] - 120)}) rotate(${n(a - 10)})">${[[-40, -150, "#f2f0ea"], [10, -180, "#f6e88a"], [50, -140, "#f2f0ea"], [-10, -120, "#e8a0b8"], [30, -210, "#f2f0ea"]].map(([x, y, c], i) => ink(pp(x * 0.3, 60, x, y), { w: 6, col: T("#4a7a3a"), seed: 91080 + i }) + shape(ell(x, y, 34, 30, 10), T(c), { seed: 91090 + i, w: 2.6 }) + `<circle cx="${x}" cy="${y}" r="9" fill="${T("#e8c04a")}"/>`).join("") + shape(pp(-60, -40, 60, -40, 30, 120, -30, 120), T("#f2ecdc"), { seed: 91099, w: 3 })}</g>`,
  photo: (T) => (w, a) => atW(w, a, poly(pp(-110, -150, 110, -150, 110, 10, -110, 10), T("#f4f2ea"), { seed: 91100, w: 3 }) + poly(pp(-96, -136, 96, -136, 96, -4, -96, -4), T("#7a8aa0"), { seed: 91101, w: 2 }) + poly(pp(-60, -4, -60, -70, 0, -110, 60, -70, 60, -4), T("#d8cfbe"), { seed: 91102, w: 2 }), -40),
};

// ================================================================ room kit
// tint a whole drawn card by a light multiplier (night blue, warm pool) with an SVG colour matrix
export function tintG(svg, L) { const id = uid("tn"), m = L.map((v) => n(v * 100) / 100); return `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${m[0]} 0 0 0 0  0 ${m[1]} 0 0 0  0 0 ${m[2]} 0 0  0 0 0 1 0"/></filter><g filter="url(#${id})">${svg}</g>`; }
// a world quad from origin O along U (width w) and up V (height h)
const quad = (O, U, V, w, h) => [O, vadd(O, U, w), vadd(vadd(O, U, w), V, h), vadd(O, V, h)];
// grid lines on a wall / floor (tiles, boards): lines along A every step across B
function grid3(K, O, A, B, la, lb, step, col, w = 2, op = 0.5, seed = 1) { let s = ""; for (let k = step; k < lb - 1e-6; k += step) { const l = L3(K, vadd(O, B, k), vadd(vadd(O, B, k), A, la)); if (l) s += `<path d="M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}" stroke="${col}" stroke-width="${w}" opacity="${op}"/>`; } return s; }
// floor boards with staggered end joints and a little tone variation per board
function boards3(K, LS, x0, x1, z0, z1, col, seed, o = {}) { const bw = o.bw ?? 0.13; let s = "";
  for (let x = x0, i = 0; x < x1 - 1e-6; x += bw, i++) { const xe = Math.min(x1, x + bw), c = mix(col, i % 3 === 0 ? "#7a5030" : "#d8a878", 0.08 + 0.06 * h2(seed, i)); let z = z0 - h2(seed, i, 2) * 1.6;
    while (z < z1) { const ze = Math.min(z1, z + 1.8); const za = Math.max(z0, z); if (ze > za) { const P = [[x, 0, za], [xe, 0, za], [xe, 0, ze], [x, 0, ze]]; const q = P3(K, P); if (q && onScr(q, 50)) s += `<path d="${pth(q)}Z" fill="${lit(LS, c, P, [0, 1, 0])}" stroke="${lit(LS, mix(col, "#2a1a10", 0.45), P, [0, 1, 0])}" stroke-width="2"/>`; } z = ze; } }
  return s; }
// a room shell: floor, ceiling, four walls (each lit per face), then the pools. R = { x0, x1, z0, z1, h }, cols
export function shell(K, LS, R, o = {}) {
  const { x0, x1, z0, z1, h } = R, c = o.cols || {}; let s = "";
  const W = [
    ["back", [[x0, 0, z1], [x1, 0, z1], [x1, h, z1], [x0, h, z1]], [0, 0, -1]], ["front", [[x1, 0, z0], [x0, 0, z0], [x0, h, z0], [x1, h, z0]], [0, 0, 1]],
    ["left", [[x0, 0, z0], [x0, 0, z1], [x0, h, z1], [x0, h, z0]], [1, 0, 0]], ["right", [[x1, 0, z1], [x1, 0, z0], [x1, h, z0], [x1, h, z1]], [-1, 0, 0]],
    ["ceil", [[x0, h, z0], [x0, h, z1], [x1, h, z1], [x1, h, z0]], [0, -1, 0]],
  ];
  for (const [k, P, nr] of W) s += F(K, LS, P, nr, c[k] || SG.wall, 5000 + k.length, { w: 2.4 });
  s += o.floor === "tile" ? F(K, LS, [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], [0, 1, 0], c.floor || SG.tile, 5010) + grid3(K, [x0, 0.001, z0], [1, 0, 0], [0, 0, 1], x1 - x0, z1 - z0, 0.15, lit(LS, SG.tileJ, [0, 0, (z0 + z1) / 2], [0, 1, 0]), 2, 0.8) + grid3(K, [x0, 0.001, z0], [0, 0, 1], [1, 0, 0], z1 - z0, x1 - x0, 0.15, lit(LS, SG.tileJ, [0, 0, (z0 + z1) / 2], [0, 1, 0]), 2, 0.8)
    : o.floor === "tatami" ? F(K, LS, [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], [0, 1, 0], SG.tatami, 5010)
    : boards3(K, LS, x0, x1, z0, z1, c.floor || SG.floor, 5020);
  // skirting boards
  if (o.skirt !== false) for (const [a, b, nr] of [[[x0, 0, z1 - 0.012], [x1, 0.07, z1], [0, 0, -1]], [[x0, 0, z0], [x0 + 0.012, 0.07, z1], [1, 0, 0]], [[x1 - 0.012, 0, z0], [x1, 0.07, z1], [-1, 0, 0]]]) s += box(K, LS, a, b, o.skirtCol || SG.trim, 5030, { w: 1.6 });
  return s;
}
// light pools on the shell: a warm point light paints soft pools on the floor and the nearest walls
export function pools(K, R, L, o = {}) {
  const col = o.col || "#ffb066", r = o.r ?? 1.4, op = o.op ?? 0.55; let s = "";
  s += pool3(K, [L.pos[0], 0.004, L.pos[2]], [1, 0, 0], [0, 0, 1], r * (0.6 + L.pos[1] * 0.35), col, op * 0.9);
  for (const [axis, v, nr] of [["x", R.x0 + 0.003, [1, 0, 0]], ["x", R.x1 - 0.003, [-1, 0, 0]], ["z", R.z1 - 0.003, [0, 0, -1]], ["z", R.z0 + 0.003, [0, 0, 1]]]) {
    const d = axis === "x" ? abs(L.pos[0] - v) : abs(L.pos[2] - v); if (d > r * 1.2) continue; const k = 1 - d / (r * 1.2);
    const c = axis === "x" ? [v, L.pos[1], L.pos[2]] : [L.pos[0], L.pos[1], v], U = axis === "x" ? [0, 0, 1] : [1, 0, 0];
    s += pool3(K, c, U, [0, 1, 0], r * (0.8 + 0.4 * k), col, op * k);
  }
  return s;
}
// a wall clock: face with 12 ticks and dark hands (hour 9 px, minute 6 px at the design size: a 340 px face)
export function wallClock(o = {}) { const { hm = [12, 5], seed = 92000, rim = "#e8e2d4", face = "#fbf8ef", sec = null } = o, [hh, mm] = hm, R = 170; let s = shape(ell(0, 0, R + 22, R + 22, 28), rim, { seed, w: 4 }) + shape(ell(0, 0, R, R, 28), face, { seed: seed + 1, w: 3 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, l = i % 3 === 0 ? 30 : 18; s += ink(pp(Math.sin(a) * (R - 12), -Math.cos(a) * (R - 12), Math.sin(a) * (R - 12 - l), -Math.cos(a) * (R - 12 - l)), { w: i % 3 === 0 ? 10 : 6, seed: seed + 10 + i, taper: 0.05 }); }
  const ah = ((hh % 12) + mm / 60) / 12 * 2 * PI, am = mm / 60 * 2 * PI;
  s += ink(pp(-Math.sin(ah) * 18, Math.cos(ah) * 18, Math.sin(ah) * R * 0.55, -Math.cos(ah) * R * 0.55), { w: 18, seed: seed + 30, taper: 0.08 }) + ink(pp(-Math.sin(am) * 22, Math.cos(am) * 22, Math.sin(am) * R * 0.85, -Math.cos(am) * R * 0.85), { w: 11, seed: seed + 31, taper: 0.06 });
  if (sec != null) { const as = sec / 60 * 2 * PI; s += ink(pp(-Math.sin(as) * 30, Math.cos(as) * 30, Math.sin(as) * R * 0.86, -Math.cos(as) * R * 0.86), { w: 4, col: "#c8402e", seed: seed + 32, taper: 0.02 }); }
  return s + `<circle r="14" fill="${PAL.ink}"/>`; }

// ================================================================ props (design px, base at 0,0 unless noted)
// the cup of FOUR toothbrushes: a clear blue tumbler, two big brushes (blue, green), two small ones (pink, yellow with a
// little bear on the handle); bristles white. ~ 0.1 m cup: 1 px = 0.5 mm at the design size (cup 200 px tall)
export function brushCup(o = {}) { const { seed = 93000, sway = 0, T = (c) => c } = o; let s = "";
  const brush = (x0, y0, x1, y1, w, col, head, i, sd) => { const a = Math.atan2(x1 - x0, -(y1 - y0)) * 180 / PI;
    return tube(pp(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2, x1, y1), [w, w * 0.95, w * 0.7], T(col), { seed: seed + i, w: 3 }) + g(poly(pp(-w * 0.35, 4, w * 0.35, 4, w * 0.42, -head, -w * 0.42, -head), T(col), { seed: seed + 5 + i, w: 2.6 }) + poly(pp(sd * w * 0.38, -head * 0.12, sd * w * 1.05, -head * 0.1, sd * w * 1.05, -head * 0.95, sd * w * 0.38, -head * 0.98), T("#f4f6f8"), { seed: seed + 10 + i, w: 2.4 }) + [0.3, 0.55, 0.8].map((f) => ink(pp(sd * w * 0.42, -head * f, sd * w * 1.0, -head * f), { w: 2.4, col: T("#a8b8cc"), seed: seed + 20 + i })).join(""), { x: x1, y: y1, r: a }); };
  s += brush(-30, -60, -74 + sway, -330, 28, "#3a6ad8", 74, 0, -1) + brush(20, -60, 64 + sway * 0.8, -320, 28, "#2e9a5a", 74, 1, 1);
  s += brush(-6, -60, -30 + sway * 1.2, -250, 24, "#f07aa0", 54, 2, -1) + brush(10, -60, 34 + sway * 1.1, -244, 24, "#f2c53a", 54, 3, 1);
  s += shape(ell(32 + sway * 1.1, -205, 14, 13, 10), T("#c88a4a"), { seed: seed + 30, w: 2.2 }) + `<circle cx="${n(24 + sway * 1.1)}" cy="-216" r="6" fill="${T("#c88a4a")}"/><circle cx="${n(40 + sway * 1.1)}" cy="-216" r="6" fill="${T("#c88a4a")}"/>`;   // the bear charm on the small yellow brush
  s += shape(pp(-82, -200, 82, -200, 70, 0, -70, 0), T("#9fc8e8"), { seed: seed + 40, w: 3.4 }).replace('<path', '<path fill-opacity="0.78"');
  s += shape(ell(0, -200, 82, 16, 14), T("#cfe6f6"), { seed: seed + 41, w: 2.6 }) + ink(pp(-56, -180, -48, -20), { w: 9, col: "#ffffff", op: 0.55, seed: seed + 42 }) + ink(pp(-40, -60, 40, -60), { w: 4, col: T("#6a9ac0"), op: 0.6, seed: seed + 43 });
  return s; }
// a rubber duck (bath toy)
export function duck(o = {}) { const { seed = 93100, T = (c) => c } = o; return shape(pp(-120, 0, -130, -60, -90, -100, 40, -100, 110, -70, 120, 0), T("#f2c53a"), { seed, w: 3.4 }) + shape(ell(40, -150, 64, 60, 14), T("#f2c53a"), { seed: seed + 1, w: 3.4 }) + shape(pp(96, -150, 150, -140, 100, -126), T("#e8783a"), { seed: seed + 2, w: 2.6 }) + `<circle cx="60" cy="-166" r="9" fill="${T("#1b1826")}"/>` + fine(pp(-60, -60, -10, -40, 30, -70), { seed: seed + 3 }); }
// a toothpaste tube (plain stripes, no text) and a soap dish
export const paste = (o = {}) => { const T = o.T || ((c) => c); return shape(pp(-160, -30, 120, -40, 150, 0, 120, 40, -160, 30), T("#f4f2ec"), { seed: 93200, w: 3 }) + poly(pp(-80, -34, 20, -36, 20, 36, -80, 34), T("#3a8ad8"), { seed: 93201, w: 2 }) + shape(pp(150, -20, 190, -16, 190, 16, 150, 20), T("#d84a3a"), { seed: 93202, w: 2.6 }); };
// the hanky-print valance curtain on the bath window (small blue waves), stirring by sw
export function valance(w, h, sw = 0, T = (c) => c, seed = 93300) { let s = ""; const k = 9, pts = [[0, 0], [w, 0]];
  for (let i = k; i >= 0; i--) { const x = i / k * w + sw * 5 * Math.sin(i * 1.3 + 0.5); pts.push([x, h + sw * 9 * Math.sin(i * 0.9 + 1)]); if (i > 0) pts.push([x - w / k / 2, h - 16 + sw * 9 * Math.sin(i * 0.9 + 0.5)]); }
  s += poly(pts, T("#e6eaf0"), { seed, w: 3 });
  for (let i = 0; i < k; i++) { const x = (i + 0.5) / k * w; s += `<path d="M${n(x - w / k * 0.22)},4 L${n(x + w / k * 0.22)},4 L${n(x + w / k * 0.3 + sw * 5)},${n(h - 14)} L${n(x - w / k * 0.14 + sw * 5)},${n(h - 10)}Z" fill="${T("#b8c2d4")}" opacity="0.55"/>`; }   // the gathered folds
  for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { const x = 24 + i * w / 8 + (j % 2) * w / 16, y = 34 + j * h * 0.36 + sw * 4 * Math.sin(i); s += ink(pp(x, y + 8, x + 13, y, x + 26, y + 8), { w: 5, col: T("#4a7ac0"), seed: seed + i * 3 + j }); }   // small blue waves
  return s; }

// ================================================================ SET 1: the upstairs bathroom (HERO: frame 0, S01b, S17, S35)
// Unit bath, 1.7 x 1.6 m, tiled pale blue-grey. Back wall z 1.6: the small sliding frosted window (x -0.35..0.25, y 1.15..1.6)
// right over the vanity (counter x -0.45..0.35, z 1.1..1.6, top 0.82) with the cup of four toothbrushes at its front right.
// Bath (lid on) along the left wall x -0.85..-0.45. Towel rail on the right wall, the water-heater panel (warm display).
// Light: the moon outside (the frosted panes glow, the open gap throws a crisp slit); warm: the hall light spilling through
// the door behind the camera onto the counter + the panel's amber display. o.open 0..1 (the inner pane slides left),
// o.hat 0..1 (his hat brim rises into the gap), o.glove (0 none .. 1 the glove on the sill), o.leg (S01b: his sneaker
// stepping down onto the counter), o.papers (S17), o.lid (1 lid on), o.sway (curtain).
export const BATH = { x0: -0.85, x1: 0.85, z0: -0.4, z1: 1.6, h: 2.2, win: [-0.35, 0.25, 1.15, 1.6], counter: [-0.45, 0.35, 1.02, 1.6, 0.82], cup: [0.2, 0.82, 1.1] };
export function bathLights(o = {}) { return { amb: [0.12, 0.17, 0.42], moon: { dir: vnorm([0.3, 0.5, -1]), col: [0.1, 0.13, 0.22], k: 1 }, pts: [{ pos: [0.75, 1.25, 0.55], col: LIGHTS.warm, R: 0.55, k: o.hall ?? 0.85 }, { pos: [-0.05, 1.38, 1.62], col: [0.3, 0.46, 0.95], R: 0.5, k: 0.5 + 0.5 * (o.open || 0) }] }; }
export function bath3(K, t = 0, o = {}) {
  const LS = bathLights(o), R = BATH, [wx0, wx1, wy0, wy1] = R.win, zb = R.z1, S = bin(K); let s = `<rect width="1080" height="1920" fill="#1c2340"/>`;
  s += shell(K, LS, R, { cols: { back: SG.tile, left: SG.tile, right: SG.tile, front: SG.tile, ceil: "#e8ecec" }, floor: "tile", skirt: false });
  // wall tiles: 0.2 m grid on the back + side walls
  for (const [O, A, B, la, lb] of [[[R.x0, 0, zb - 0.002], [1, 0, 0], [0, 1, 0], R.x1 - R.x0, R.h], [[R.x0 + 0.002, 0, R.z0], [0, 0, 1], [0, 1, 0], R.z1 - R.z0, R.h], [[R.x1 - 0.002, 0, R.z0], [0, 0, 1], [0, 1, 0], R.z1 - R.z0, R.h]]) { const c = lit(LS, SG.tileJ, vadd(O, A, la / 2), [0, 0, -1]); s += grid3(K, O, A, B, la, lb, 0.2, c, 2, 0.75) + grid3(K, O, B, A, lb, la, 0.2, c, 2, 0.75); }
  // the window: aluminium frame, two frosted panes; the inner (left) pane slides left by open
  const op = clamp(o.open || 0), gap = 0.27 * op, mid = (wx0 + wx1) / 2;
  s += box(K, LS, [wx0 - 0.04, wy0 - 0.06, zb - 0.09], [wx1 + 0.04, wy0, zb], "#d6dadf", 5100, { w: 2.4 });   // the sill (inner ledge)
  const sky = (x0, x1) => { const P = [[x0, wy0, zb + 0.03], [x1, wy0, zb + 0.03], [x1, wy1, zb + 0.03], [x0, wy1, zb + 0.03]], q = P3(K, P); if (!q) return ""; const id = uid("sk"), a = proj(K, [x0, wy1, zb]), b = proj(K, [x0, wy0, zb]); return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(a[1])}" x2="0" y2="${n(b[1])}"><stop offset="0" stop-color="${o.crack ? "#080c22" : "#3c5590"}"/><stop offset="1" stop-color="${o.crack ? "#141c42" : "#5f7cb8"}"/></linearGradient><path d="${pth(q)}Z" fill="url(#${id})"/>`; };
  if (gap > 0.005) {   // the opened gap: the night outside, a few stars, the eaves edge of the roof next door, the moon glow
    s += sky(wx0, wx0 + gap); { const q = P3(K, [[wx0, wy0, zb + 0.06], [wx0 + gap, wy0, zb + 0.06], [wx0 + gap, wy1, zb + 0.06], [wx0, wy1, zb + 0.06]]); if (q) s += `<path d="${pth(q)}Z" fill="#40557a" opacity="${o.crack ? 0 : 0.55}"/>`; } for (let i = 0; i < 5; i++) { const p = proj(K, [wx0 + gap * h2(i, 7), wy0 + 0.1 + 0.33 * h2(i, 9), zb + 0.04]); if (p) s += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(2 + 2 * h2(i, 3))}" fill="#e8eeff" opacity="0.85"/>`; }
    const gp = proj(K, [wx0 + gap * 0.7, wy1 - 0.05, zb + 0.5]); if (gp) s += glow(gp[0], gp[1], 260, 260, "#cfe0ff", 0.35);
  }
  // HIM, outside: his hatted head + shoulders and his pressed palm, dark and soft through the frosted glass; when his
  // head moves into the open gap (o.hat) it is sharp there: the crown, the band, the drooping brim, the moon on its rim
  const hk = ease(o.hat || 0), hx = wx0 + gap + 0.2 - 0.32 * hk, hy = wy1 - 1.68 + 0.006 * Math.sin(t * 1.3), hz = zb + 0.12, Tn = (x) => mix(x, "#1b1a26", 0.86);
  // ONE body at every frame (Sol pre-check fix 2): while the sash opens (o.hat set) the frosted-glass shadow fades out over 0.70-0.77 s as the figure card in the open gap fades in
  const gA = o.hat != null ? ramp(t, 0.70, 0.77) : 1, shA = o.hat != null ? 1 - gA : 1;
  // Sol r1 #1: the palm on the pane is HIS hand at his own size, on his own (foreshortened, toward the glass) arm from the screen-left
  // shoulder through an elbow below it; it rides the pane's leading edge as he pushes it open
  const silArm = { wr: [(wx0 + gap + 0.04 - hx) * 1000, -(wy0 + 0.1 - hy) * 1000], pose: "palm", ang: 0, len: 0.62, front: true };
  const himSil = (blur) => { if (o.empty) return ""; const c = card(K, [hx, hy, hz], 0.001, () => figure("man", { still: true, view: 0.1, head: { nod: 30, tilt: -4 + 8 * hk }, T: () => "#3a3c66", arms: { L: silArm } }), { minZ: 0.3 }); return c && shA > 0.003 ? `<g filter="url(#sgb4)" opacity="${n(0.85 * shA * 100) / 100}">${c.svg}</g>` : ""; };
  const palm = (ox) => { if (o.empty) return ""; const pp0 = proj(K, [ox, wy0 + 0.2, zb + 0.02]), k = K.f3 / toCam(K, [ox, wy0, zb])[2] * 0.00095; return pp0 ? `<g filter="url(#sgb4)" opacity="${n(0.85 * shA * (1 - ease(ramp(o.glove || 0, 0.05, 0.3))))}">${handAt([pp0[0], pp0[1] + 60 * k * 1.4], 8, k, "open", "#141a30", { flip: true })}</g>` : ""; };
  const winQ = (x0, x1, z) => P3(K, [[x0, wy0, z], [x1, wy0, z], [x1, wy1, z], [x0, wy1, z]]);
  const clipQ = (q, inner) => { if (!q) return ""; const id = uid("wc"); return `<clipPath id="${id}"><path d="${pth(q)}Z"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  if (gap > 0.04 && !o.empty && gA > 0.003) s += clipQ(winQ(wx0, wx0 + gap, zb + 0.03), (() => { const c = card(K, [hx, hy, hz], 0.001, () => figure("man", { still: true, view: 0.1, head: { nod: 30, tilt: -4 + 8 * hk }, T: Tn, rim: 1, arms: { L: { wr: [-120, -(1.68 - (wy1 - wy0) - 0.04) * 1000], len: 0.5, noHand: true, front: true } } }), { minZ: 0.3 }); return c ? (gA < 0.997 ? `<g opacity="${n(gA * 100) / 100}">${c.svg}</g>` : c.svg) : ""; })());
  // frosted panes: the moon makes them glow pale blue (brighter toward the top); his silhouette shows through them
  const pane = (x0, x1, z, seed) => { const q = winQ(x0, x1, z); if (!q) return ""; const id = uid("fr"), a = proj(K, [x0, wy1, z]), b = proj(K, [x0, wy0, z]);
    return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(a[1])}" x2="0" y2="${n(b[1])}"><stop offset="0" stop-color="#d2e0fa"/><stop offset="0.55" stop-color="#a9bde6"/><stop offset="1" stop-color="#8aa0d2"/></linearGradient><path d="${pth(q)}Z" fill="url(#${id})"/>` + clipQ(q, himSil(8)) + dots(Math.min(q[0][0], q[2][0]), Math.min(q[0][1], q[2][1]), abs(q[2][0] - q[0][0]), abs(q[2][1] - q[0][1]), 70, { seed, r0: 2.2, col: "#eef4ff", op: 0.35 }) + poly(q, "none", { seed, w: 2.6 }); };
  s += pane(mid, wx1, zb + 0.015, 5110) + pane(wx0 + gap, mid + gap, zb - 0.005, 5111);
  for (const [x0, x1, z] of [[mid, wx1, zb + 0.015], [wx0 + gap, mid + gap, zb - 0.005]]) for (const [a, b] of [[[x0, wy0, z], [x1, wy0 + 0.025, z]], [[x0, wy1 - 0.025, z], [x1, wy1, z]], [[x0, wy0, z], [x0 + 0.025, wy1, z]], [[x1 - 0.025, wy0, z], [x1, wy1, z]]]) s += box(K, LS, a, [b[0], b[1], z + 0.012], "#b9c0c8", 5120, { w: 1.6, skip: "back" });
  // Sol r1 #40 (S35, o.crack): the crack is one dark continuous strip the full height of the window, and the sash's leading stile stands clearly proud of the rear glass (a wider light stile, its dark drop shadow on the opening)
  if (o.crack && gap > 0.02) { const xs = wx0 + gap;
    s += shade3(K, [[wx0, wy0, zb + 0.032], [xs, wy0, zb + 0.032], [xs, wy1, zb + 0.032], [wx0, wy1, zb + 0.032]], 0.25, 0) + box(K, LS, [xs, wy0, zb - 0.012], [xs + 0.05, wy1, zb + 0.004], "#e2e6ec", 5130, { w: 2, skip: "back" }) + shade3(K, [[xs - 0.012, wy0, zb + 0.02], [xs, wy0, zb + 0.02], [xs, wy1, zb + 0.02], [xs - 0.012, wy1, zb + 0.02]], 0.6, 2); }
  for (const [a, b] of [[[wx0 - 0.03, wy0, zb + 0.03], [wx0, wy1, zb + 0.05]], [[wx1, wy0, zb + 0.03], [wx1 + 0.03, wy1, zb + 0.05]], [[wx0 - 0.03, wy1, zb + 0.03], [wx1 + 0.03, wy1 + 0.03, zb + 0.05]]]) s += box(K, LS, a, b, "#c9ced6", 5125, { w: 1.6 });   // the outer frame
  { const p = proj(K, [wx0 + gap + 0.03, (wy0 + wy1) / 2, zb - 0.012]); if (p) s += `<rect x="${n(p[0] - 9)}" y="${n(p[1] - 26)}" width="18" height="52" rx="6" fill="${lit(LS, "#9aa2ac", [mid, 1.4, zb], [0, 0, -1])}" stroke="${PAL.ink}" stroke-width="2.6"/>`; }   // the pull handle
  // the glow of the frosted window on the tiles + the crisp slit through the gap (onto the counter and the wall)
  s += pool3(K, [mid, (wy0 + wy1) / 2, zb - 0.004], [1, 0, 0], [0, 1, 0], 0.75, "#8fa8e0", 0.45);
  if (gap > 0.02) { const dir = vnorm([-0.15, 0.55, 1]), W = [[wx0, wy0, zb], [wx0 + gap, wy0, zb], [wx0 + gap, wy1, zb], [wx0, wy1, zb]]; s += patch(K, castOn(W, dir, [0, 1, 0], 0.823).map((p) => [clamp(p[0], R.counter[0], R.counter[1]), p[1], clamp(p[2], R.counter[2], R.counter[3])]), SG.moon, 0.3 * op, 8); }
  // the valance (small blue waves) on its tension rod over the window
  { const sw = Math.sin(t * 1.9) * 0.6 + (o.sway || 0) * Math.sin(t * 3.1); s += decal(K, [wx0 - 0.04, wy1 + 0.08, zb - 0.03], [1, 0, 0], [0, 1, 0], 0.001, () => valance((wx1 - wx0 + 0.08) * 1000, 120, sw, (c) => lit(LS, c, [mid, 1.65, zb - 0.05], [0, 0, -1]))); s += line3(K, [wx0 - 0.07, wy1 + 0.085, zb - 0.03], [wx1 + 0.07, wy1 + 0.085, zb - 0.03], { w: 7, col: lit(LS, "#c0c4cc", [0, 1.7, zb], [0, 0, -1]) }); }
  // the vanity: cabinet + counter + basin + mixer tap; the mirror cabinet on the right wall
  const [cx0, cx1, cz0, cz1, ch] = R.counter;
  S.add([0, 0.4, cz0], box(K, LS, [cx0, 0, cz0 + 0.04], [cx1, ch - 0.03, cz1], SG.cab, 5200, { w: 2.6 }) + F(K, LS, [[cx0 + 0.02, 0.05, cz0 + 0.035], [(cx0 + cx1) / 2 - 0.005, 0.05, cz0 + 0.035], [(cx0 + cx1) / 2 - 0.005, ch - 0.06, cz0 + 0.035], [cx0 + 0.02, ch - 0.06, cz0 + 0.035]], [0, 0, -1], mix(SG.cab, "#ffffff", 0.1), 5201) + F(K, LS, [[(cx0 + cx1) / 2 + 0.005, 0.05, cz0 + 0.035], [cx1 - 0.02, 0.05, cz0 + 0.035], [cx1 - 0.02, ch - 0.06, cz0 + 0.035], [(cx0 + cx1) / 2 + 0.005, ch - 0.06, cz0 + 0.035]], [0, 0, -1], mix(SG.cab, "#ffffff", 0.1), 5202), 0.2);
  { let top = box(K, LS, [cx0 - 0.02, ch - 0.03, cz0], [cx1 + 0.02, ch, cz1], "#e8e8e4", 5210, { w: 2.6 }); const bc = [-0.1, ch + 0.002, 1.3], q = P3(K, circ3(bc, [1, 0, 0], [0, 0, 1], 0.19, 28, 0.13)), q2 = P3(K, circ3([bc[0], ch - 0.03, bc[2] + 0.01], [1, 0, 0], [0, 0, 1], 0.15, 28, 0.1)), dr = proj(K, [bc[0], ch - 0.06, bc[2] + 0.03]);
    if (q) top += shape(q, lit(LS, "#f2f2ee", bc, [0, 1, 0]), { seed: 5220, w: 3 }) + (q2 ? `<path d="${pth(q2)}Z" fill="${lit(LS, "#b4bac6", bc, [0, 0.4, -1])}"/>` : "") + (dr ? `<ellipse cx="${n(dr[0])}" cy="${n(dr[1])}" rx="14" ry="6" fill="#3a3e50"/>` : "");
    const tp = [-0.1, ch, 1.53], chrome = lit(LS, "#d4d8e0", tp, [0.3, 0.4, -1]), qb = P3(K, circ3(vadd(tp, [0, 0.004, 0]), [1, 0, 0], [0, 0, 1], 0.035, 16, 0.035)); if (qb) top += shape(qb, chrome, { seed: 5229, w: 2.4 });   // a chrome mixer: round base, body, curved spout, lever, one highlight
    top += tube3(K, [tp, vadd(tp, [0, 0.1, 0])], 0.022, chrome, 5230) + tube3(K, [vadd(tp, [0, 0.085, 0]), vadd(tp, [0, 0.15, -0.02]), vadd(tp, [0, 0.155, -0.08]), vadd(tp, [0, 0.125, -0.13])], 0.011, chrome, 5231) + tube3(K, [vadd(tp, [0, 0.1, 0.005]), vadd(tp, [0, 0.125, 0.07])], 0.007, chrome, 5232) + line3(K, vadd(tp, [-0.012, 0.01, -0.02]), vadd(tp, [-0.012, 0.09, -0.02]), { w: 3, col: "#ffffff", op: 0.8 });
    const sd = [-0.36, ch + 0.004, 1.45], q3 = P3(K, circ3(sd, [1, 0, 0], [0, 0, 1], 0.06, 16, 0.04)); if (q3) top += shape(q3, lit(LS, "#9ad0c0", sd, [0, 1, 0]), { seed: 5232, w: 2.4 }) + (P3(K, circ3(vadd(sd, [0, 0.02, 0]), [1, 0, 0], [0, 0, 1], 0.04, 12, 0.025)) ? shape(P3(K, circ3(vadd(sd, [0, 0.02, 0]), [1, 0, 0], [0, 0, 1], 0.04, 12, 0.025)), lit(LS, "#f4e8d0", sd, [0, 1, 0]), { seed: 5233, w: 2 }) : "");   // the soap dish, a cake of soap
    S.add([0, ch, cz0 + 0.05], top + pool3(K, [0.3, ch + 0.002, 1.15], [1, 0, 0], [0, 0, 1], 0.38, "#ffb060", 0.55), 0.1); }
  // on the counter: the cup (front right), the toothpaste, a soap dish, a pump bottle; wear: the counter edge rubbed pale
  const [ux, uy, uz] = R.cup, cupT = (c) => lit(LS, c, [ux, uy + 0.1, uz], [0.4, 0.3, -1]);
  S.add([ux, uy, uz], contact(K, [ux, uy, uz], 0.05, 0.035, 0.45) + (card(K, [ux, uy, uz], 0.0005, () => brushCup({ T: cupT, sway: Math.sin(t * 2.2) * (o.brushSway ?? 0.5) * 3 }), { minZ: 0.2 })?.svg || ""), -0.2);
  S.add([-0.32, ch, 1.35], decal(K, [-0.3, ch + 0.012, 1.25], [0.7, 0, -0.7], [0, 0, 1], 0.0005, () => paste({ T: (c) => lit(LS, c, [-0.3, ch, 1.25], [0, 1, 0]) })), 0);
  S.add([0.22, ch, 1.5], boxC(K, LS, [0.22, ch, 1.5], [0.07, 0.17, 0.07], "#e8b8c8", 5240) + boxC(K, LS, [0.22, ch + 0.17, 1.5], [0.03, 0.04, 0.03], "#f4f2ec", 5241), 0);   // a pump bottle (the mother's)
  // the bath along the left wall: apron + rim + lid slats (o.lid) or the open water-less tub with o.papers
  const bx0 = R.x0, bx1 = -0.48, bz0 = 0.05, bz1 = 1.6;
  S.add([bx1, 0.3, 0.8], box(K, LS, [bx0, 0, bz0], [bx1, 0.55, bz1], SG.tub, 5300, { w: 2.6 }), 0.3);
  if ((o.lid ?? 1) > 0.5) for (let i = 0; i < 7; i++) { const z0 = bz0 + i * (bz1 - bz0) / 7; S.add([bx0 + 0.18, 0.57, z0 + 0.1], box(K, LS, [bx0 + 0.01, 0.55, z0 + 0.004], [bx1 - 0.01, 0.585, z0 + (bz1 - bz0) / 7 - 0.004], i % 2 ? "#dad2bc" : "#e2dac4", 5310 + i, { w: 1.8 }), 0.2); }
  else { const q = P3(K, [[bx0 + 0.06, 0.552, bz0 + 0.06], [bx1 - 0.06, 0.552, bz0 + 0.06], [bx1 - 0.06, 0.552, bz1 - 0.06], [bx0 + 0.06, 0.552, bz1 - 0.06]]); if (q) S.add([bx0 + 0.2, 0.56, 0.8], tubOpen(K, LS, t, [bx0, bx1, bz0, bz1], o), 0.2); }
  if ((o.lid ?? 1) > 0.5) S.add([bx0 + 0.1, 0.6, 1.45], card(K, [bx0 + 0.12, 0.585, 1.45], 0.0003, () => tintG(duck(), lightAt(LS, [bx0, 0.6, 1.4], [0.5, 0.5, -0.5])), { minZ: 0.2 })?.svg || "", -0.1);
  // the bath control panel on the back wall right of the window: amber display = the frame's warm source + its pool
  { const pz = R.z1 - 0.004, q = P3(K, quad([0.3, 1.2, pz], [1, 0, 0], [0, 1, 0], 0.12, 0.12)), d = P3(K, quad([0.32, 1.26, pz - 0.002], [1, 0, 0], [0, 1, 0], 0.07, 0.035)); if (q) { s += pool3(K, [0.36, 1.25, pz], [1, 0, 0], [0, 1, 0], 0.3, "#f0a060", 0.55) + poly(q, lit(LS, "#e8e8e4", [0.48, 1.25, pz], [0, 0, -1]), { seed: 5460, w: 2.4 }); if (d) s += `<path d="${pth(d)}Z" fill="#f0a060"/>` + glow((d[0][0] + d[2][0]) / 2, (d[0][1] + d[2][1]) / 2, 110, 80, "#ffb060", 0.7); for (let i = 0; i < 3; i++) { const c = proj(K, [0.32 + i * 0.035, 1.225, pz - 0.002]); if (c) s += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="7" fill="${lit(LS, "#b8bcc4", [0.48, 1.2, pz], [0, 0, -1])}" stroke="${PAL.ink}" stroke-width="2"/>`; } } }
  // right wall: the towel rail with two towels (a big blue one, a small one with a bear), the heater panel (warm display)
  for (const [z, w, col] of [[0.55, 0.34, "#6a9ad0"], [0.95, 0.22, "#f2c0c8"]]) S.add([R.x1 - 0.05, 1.1, z], F(K, LS, [[R.x1 - 0.04, 0.85, z - w / 2], [R.x1 - 0.04, 0.85, z + w / 2], [R.x1 - 0.04, 1.32, z + w / 2], [R.x1 - 0.04, 1.32, z - w / 2]], [-1, 0, 0], col, 5400 + z * 10) + line3(K, [R.x1 - 0.04, 1.3, 0.3], [R.x1 - 0.04, 1.3, 1.15], { w: 6, col: lit(LS, "#c8ccd4", [R.x1, 1.3, 0.7], [-1, 0, 0]) }), 0.1);
  { const pc = [R.x1 - 0.005, 1.25, 1.35], q = P3(K, quad([R.x1 - 0.006, 1.18, 1.28], [0, 0, 1], [0, 1, 0], 0.16, 0.12)); if (q) { S.add(pc, poly(q, lit(LS, "#e6e8ea", pc, [-1, 0, 0]), { seed: 5450, w: 2.2 }), 0); const d = P3(K, quad([R.x1 - 0.008, 1.24, 1.31], [0, 0, 1], [0, 1, 0], 0.07, 0.035)); if (d) S.add(pc, `<path d="${pth(d)}Z" fill="#ffb24a"/>` + glow((d[0][0] + d[2][0]) / 2, (d[0][1] + d[2][1]) / 2, 120, 90, "#ffa040", 0.5), -0.01); } }
  // S01b: his white sneaker + jeans + jacket hem stepping down from the window onto the counter edge
  let legOver = "";
  if (o.legV2 != null) {   // the thigh comes out of the OPEN gap toward the camera: the part beyond the wall is seen only through the gap
    const u = o.legV2, zb0 = R.z1, [wx0_, , wy0_, wy1_] = R.win, gR = wx0_ + 0.27 * clamp(o.open || 0), hip = [-0.3, 1.36, zb0 + 0.16], knee = [-0.2, 1.08, 1.26], hipFar = lerp3(knee, hip, 1.8);
    const ft = [lerp(-0.18, -0.21, u), lerp(1.0, ch + 0.062, u), lerp(1.3, 1.5, u)], tz = (zb0 - hip[2]) / (knee[2] - hip[2]), C = lerp3(hip, knee, tz);
    const gq = P3(K, [[wx0_, wy0_, zb0], [gR, wy0_, zb0], [gR, wy1_, zb0], [wx0_, wy1_, zb0]]);
    const shoeT = (c) => mix(c, lit(LS, c, ft, [0.3, 0.6, -0.7]), 0.12);
    if (gq) { const cid = uid("lg"); legOver += `<clipPath id="${cid}"><path d="${pth(gq)}Z"/></clipPath><g clip-path="url(#${cid})">`;
      const hq = P3(K, [[wx0_ - 0.1, wy0_ - 0.1, zb0 + 0.3], [gR + 0.1, wy0_ - 0.1, zb0 + 0.3], [gR + 0.1, wy0_ + 0.34, zb0 + 0.3], [wx0_ - 0.1, wy0_ + 0.3, zb0 + 0.3]]);   // his hip + the jacket hem behind the leg
      if (hq) { legOver += poly(hq, "#1b1a26", { seed: 5470, w: 2 }); const a = proj(K, [wx0_, wy0_ + 0.3, zb0 + 0.3]), b = proj(K, [gR + 0.1, wy0_ + 0.34, zb0 + 0.3]); if (a && b) legOver += ink([a, b], { w: 3, col: "#8fa6d8", seed: 5471 }); }
      legOver += leg3(K, LS, hipFar, knee, ft, { dir: -1, noShoe: true, noCrease: true }) + "</g>"; }
    legOver += (u > 0.98 ? contact(K, [ft[0], ch, ft[2]], 0.13, 0.04, 0.6, 0.002) : "") + leg3(K, LS, C, knee, ft, { dir: -1, shoeK: 0.00062, shoeT, w0: 0.135, noCrease: true });
  }
  if (o.leg != null) { const u = ease(o.leg), ft = [0.08, lerp(1.25, ch + 0.005, u), lerp(1.58, 1.42, u)], c = card(K, ft, 0.00072, () => legStep(u, (c) => lit(LS, c, ft, [0.3, 0.4, -1])), { minZ: 0.2 }); if (c) S.add(ft, contact(K, [ft[0], ch, ft[2]], 0.12 * u, 0.05 * u, 0.4 * u) + c.svg, -0.3); }
  s += pools(K, R, { pos: [0.6, 1.3, -0.1] }, { col: "#ffb060", r: 1.0, op: 0.45 });
  s += S.out() + legOver;
  // his glove: first four fingertips hooked round the pane's edge in the crack (frame 0 holds the question), then the
  // glove lands flat on the sill (back of the glove up, fingers over the inner edge) with the forearm out through the gap
  // Sol r1 #1: ONE arm from his screen-left shoulder (the figure in the gap) through an elbow on the outer sill to the glove: the glove
  // shows with the sharp figure (in the gap, at the height the palm had on the pane), then lands on the sill; the same cuff all the way
  const gk = ease(o.glove || 0), dk = (p) => K.f3 / Math.max(0.2, toCam(K, p)[2]);
  if (!o.empty && gA > 0.003 && gap > 0.06) { const gx = wx0 + gap * 0.42, wp = lerp3([wx0 + gap - 0.07, wy0 + 0.1, zb + 0.1], [gx + 0.03, wy0 + 0.03, zb - 0.02], gk), ep = [hx - 0.12, wy0 - 0.04, zb + 0.15], shp = [hx - 0.153, hy + 1.362, hz];
    const hw2 = proj(K, [wp[0], wp[1] - 0.01, wp[2] - 0.055]), w = hw2 && [hw2[0], hw2[1] - 40 * dk(wp) * 0.001 + 10], el = proj(K, ep), sh = proj(K, shp), sl = proj(K, [wx0 - 0.2, wy0 + 0.002, zb + 0.06]), sr = proj(K, [wx1, wy0 + 0.002, zb + 0.06]), gq = winQ(wx0, wx0 + gap, zb + 0.03);
    if (w && el && sh && sl && sr && gq) { const k = dk(wp) * 0.001, kE = dk(ep) * 0.001, kS = dk(shp) * 0.001, slv = mul(SG.coat, [0.7, 0.8, 1.2]);
      const cid = uid("ac"), above = `<path d="M${n(sl[0])},${n(sl[1])} L${n(sr[0])},${n(sr[1])} L${n(sr[0])},-10 L${n(sl[0])},-10Z"/>`, cf = [lerp(el[0], w[0], 0.86), lerp(el[1], w[1], 0.86)];
      let arm = tube([el, w], [126 * kE, 106 * k], slv, { seed: 5600, w: 4 }) + ink([[el[0] + 40 * kE, el[1]], [w[0] + 40 * k, w[1]]], { w: 6, col: SG.coatR, op: 0.85, seed: 5601 });
      s += `<g opacity="${n(gA * 100) / 100}"><clipPath id="${cid}">${above}</clipPath><g clip-path="url(#${cid})">${arm}</g>`;
      s += tube([cf, w], [92 * k, 88 * k], mul(SG.sleeve, [0.6, 0.66, 0.95]), { seed: 5602, w: 3 });
      s += `<g transform="translate(${n(hw2[0])},${n(hw2[1] - 40 * k)}) rotate(${n(178 + 6 * Math.sin(t * 2))}) scale(${ns(k * 0.62)},${ns(k * 0.62 * lerp(0.9, 0.62, gk))})">${handShape("relax", SG.glove, { glove: "#6a7494" })}</g>`;   // gripping the sill: back of the glove on top, the fingers over the inner edge
      s += (gk > 0.95 ? contact(K, [wp[0], wy0 + 0.001, wp[2] - 0.03], 0.05, 0.025, 0.5) : "") + "</g>"; } }
  if (o.dump != null) s += dumpHand(K, LS, t, o.dump);
  return s;
}
// S01b: his leg stepping down, from the knee: jeans, the white sneaker (sole, toe cap, laces), the jacket hem above
export function legStep(u, T = (c) => c) { let s = ""; const ft = [0, 0], kn = [-60, -420 + 40 * u];
  s += tube([[-120, -980], [-80, -700], kn], [200, 190, 170], T(SG.jeans), { seed: 93600, w: 4 }) + tube([kn, [-20, -200], [0, -60]], [170, 150, 130], T(SG.jeans), { seed: 93601, w: 4 });
  s += fine(pp(-70, -560, -40, -470, -60, -380), { seed: 93602, w: 3, op: 0.5 }) + ink(pp(-40, -120, 30, -110), { w: 4, col: T("#5a6a90"), op: 0.7, seed: 93603 });   // the hem stitching
  s += shape(pp(-110, -60, 80, -70, 200, -40, 250, 0, 240, 40, -120, 40, -130, -10), T(SG.shoe), { seed: 93610, w: 4 }) + ink(pp(-125, 20, 245, 20), { w: 6, col: T("#9aa4b4"), seed: 93611 }) + shape(pp(150, -50, 230, -20, 245, 10, 160, 10), T("#e4e2da"), { seed: 93612, w: 2.6 });
  for (let i = 0; i < 4; i++) s += ink(pp(-10 + i * 36, -66 + i * 6, 20 + i * 36, -52 + i * 6), { w: 5, col: T("#c8ccd4"), seed: 93620 + i });
  s += ink(pp(-60, -20, 80, -30, 150, 0), { w: 8, col: T("#a9b6c8"), seed: 93630 });   // the plain side stripe
  return s; }
// S17 (Sol r1 #23): HIS hand over the tub holding the stack of papers from the drawer: the arm from the shoulder (off the right
// edge) through a bent elbow beside the tub to a short forearm, the purple cuff, the glove round the stack; at rel (0..1, on
// "dumped") the fingers open, the sheets slide off and fall into the tub one after another, the hand lifts a little, empty
export function dumpHand(K, LS, t, rel) { let s = ""; const dk = (p) => K.f3 / Math.max(0.2, toCam(K, p)[2]), up = 0.05 * ease(ramp(rel, 0.5, 1)) + 0.006 * Math.sin(t * 2.3);
  const Hw = [-0.62, 1.0 + up, 0.75], Ew = [-0.3, 0.95 + up * 0.5, 0.5], Sw = [-0.12, 1.35, 0.4], H = proj(K, Hw), E = proj(K, Ew), S = proj(K, Sw); if (!H || !E || !S) return "";
  const kH = dk(Hw) / 1000, kE = dk(Ew) / 1000, kS = dk(Sw) / 1000, T = (c, p) => lit(LS, c, p, [0.3, 0.6, -0.7]), sheetQ = (c, a, tilt, col, seed) => { const U = [Math.cos(a) * 0.21, tilt, Math.sin(a) * 0.21], V = [-Math.sin(a) * 0.15, 0, Math.cos(a) * 0.15], P = [c, vadd(c, U), vadd(vadd(c, U), V), vadd(c, V)].map((q) => vadd(q, U, -0.5)).map((q) => vadd(q, V, -0.5)), q = P3(K, P); return q ? poly(q, lit(LS, col, c, [0, 1, 0]), { seed, w: 2.2 }) + ink([q[0], q[1]], { w: 3, col: lit(LS, "#9ab0d0", c, [0, 1, 0]), op: 0.7 }) : ""; };
  const cols = ["#f4f2ea", "#f2ead6", "#e8eef6", "#f6e2c8", "#f4f2ea"], N = 5;
  for (let i = 0; i < N; i++) { const st = 0.2 + i * 0.14, f = clamp((rel - st) / 0.5);   // sheet i leaves the hand at rel = st and lands on the water
    if (f <= 0) { if (rel < st) s += sheetQ([Hw[0] - 0.01 * i, Hw[1] - 0.035 - 0.006 * i, Hw[2] + 0.004 * i], 0.4 + 0.05 * i, 0, cols[i], 5780 + i); continue; }
    const c = [lerp(Hw[0], -0.7 + 0.05 * h2(i, 3), f) + 0.04 * Math.sin(f * 5 + i), lerp(Hw[1] - 0.04, 0.302 + 0.002 * i, f * f), lerp(Hw[2], 0.6 + 0.45 * h2(i, 5), f)];
    s += sheetQ(c, 0.4 + 0.05 * i + f * (1.2 + 0.4 * h2(i, 7)), 0.08 * Math.sin(f * 7 + i) * (1 - f), cols[i], 5780 + i); }
  const slv = T(SG.coat, Ew), ang = Math.atan2(H[0] - E[0], -(H[1] - E[1])) * 180 / PI;
  s += limb(S, E, H, 146 * kS, 126 * kE, 106 * kH, slv, 5790) + tube([[H[0] - (H[0] - E[0]) * 0.08, H[1] - (H[1] - E[1]) * 0.08], [H[0] + (H[0] - E[0]) * 0.03, H[1] + (H[1] - E[1]) * 0.03]], [90 * kH, 86 * kH], T(SG.sleeve, Hw), { seed: 5791, w: 3 });   // the arm, the purple cuff
  s += handAt(H, ang, 0.6 * kH, rel > 0.25 ? "open" : "grip", T(SG.glove, Hw), { flip: true, glove: T("#5a5e74", Hw) });   // the glove round the stack, then open
  return s; }
// papers drifting down into the empty tub (S17): plain sheets with ruled lines + a few coloured forms, no letters
// the open tub (S17): a 9 cm rim round the opening, inner walls, water with ripple highlights, tap + plug chain, the duck
// afloat; 7 sheets (3 on the water with a wet edge, 2 falling, 1 over the rim, 1 on the mat); the drawer upside down on
// the mat; a window-shaped moon patch on the floor
function tubOpen(K, LS, t, [x0, x1, z0, z1], o = {}) { const r = 0.09, yt = 0.585, wy = 0.3, a = [x0 + r, z0 + r], b = [x1 - 0.02, z1 - r]; let s = "";
  s += F(K, LS, [[a[0], 0.12, a[1]], [b[0], 0.12, a[1]], [b[0], 0.12, b[1]], [a[0], 0.12, b[1]]], [0, 1, 0], "#7a88a8", 5720, { cull: false });
  for (const [P, nr] of [[[[a[0], 0.12, b[1]], [b[0], 0.12, b[1]], [b[0], yt, b[1]], [a[0], yt, b[1]]], [0, 0, -1]], [[[a[0], 0.12, a[1]], [a[0], 0.12, b[1]], [a[0], yt, b[1]], [a[0], yt, a[1]]], [1, 0, 0]], [[[b[0], 0.12, b[1]], [b[0], 0.12, a[1]], [b[0], yt, a[1]], [b[0], yt, b[1]]], [-1, 0, 0]], [[[b[0], 0.12, a[1]], [a[0], 0.12, a[1]], [a[0], yt, a[1]], [b[0], yt, a[1]]], [0, 0, 1]]]) s += F(K, LS, P, nr, "#c8d0e0", 5721, { w: 2 });
  const wq = P3(K, [[a[0], wy, a[1]], [b[0], wy, a[1]], [b[0], wy, b[1]], [a[0], wy, b[1]]]); if (wq) s += `<path d="${pth(wq)}Z" fill="${lit(LS, "#8aaee0", [x0, wy, 0.8], [0, 1, 0])}" opacity="0.85"/>`;
  for (let i = 0; i < 2; i++) { const zc = lerp(a[1], b[1], 0.35 + 0.3 * i), xc = (a[0] + b[0]) / 2; s += line3(K, [xc - 0.08, wy + 0.002, zc + 0.02 * Math.sin(t * 2 + i)], [xc + 0.06, wy + 0.002, zc + 0.02 * Math.sin(t * 2 + i) + 0.03], { w: 4, col: "#dfe8ff", op: 0.8 }); }
  // the rim: four boxes 9 cm wide, the bath colour lit by the moon
  for (const [p0, p1] of [[[x0, 0.55, z0], [x1, yt, z0 + r]], [[x0, 0.55, z1 - r], [x1, yt, z1]], [[x0, 0.55, z0], [x0 + r, yt, z1]], [[x1 - 0.02, 0.55, z0], [x1, yt, z1]]]) s += box(K, LS, p0, p1, "#8f9bd0", 5730, { w: 2.2 });
  // tap + plug chain at the far end
  s += tube3(K, [[x0 + 0.02, 0.75, z1 - 0.15], [x0 + 0.14, 0.75, z1 - 0.15], [x0 + 0.16, 0.7, z1 - 0.15]], 0.015, lit(LS, "#d8dce4", [x0, 0.7, z1], [1, 0, 0]), 5735) + line3(K, [x0 + 0.1, yt, z1 - r], [x0 + 0.13, 0.12, z1 - 0.2], { w: 3, col: "#b8bcc4" });
  // the duck afloat (130 px), the sheets
  { const dp = [x0 + 0.2, wy, lerp(a[1], b[1], 0.7)]; s += card(K, dp, 0.0006, () => tintG(duck(), lightAt(LS, [x0, 0.6, 1.4], [0.5, 0.5, -0.5])), { minZ: 0.2 })?.svg || ""; }
  const k = clamp(o.papers ?? 1), sheet = (P, col, seed, wet) => { const q = P3(K, P); return q ? poly(q, lit(LS, col, P[0], [0, 1, 0]), { seed, w: 2.2 }) + (wet ? `<path d="M${n(q[0][0])},${n(q[0][1])} L${n(q[1][0])},${n(q[1][1])}" stroke="#5a6a90" stroke-width="7" opacity="0.6"/>` : "") : ""; };
  [[0.0, 0.32, 0.3], [0.05, 0.6, -0.4], [-0.02, 0.9, 0.9]].forEach(([dx, u, ang], i) => { const c = [a[0] + 0.03 + dx, wy + 0.003, lerp(a[1], b[1], u)], U = [Math.cos(ang) * 0.2, 0, Math.sin(ang) * 0.2], V = [-Math.sin(ang) * 0.15, 0, Math.cos(ang) * 0.15]; s += sheet([c, vadd(c, U), vadd(vadd(c, U), V), vadd(c, V)], ["#f4f2ea", "#e8eef6", "#f2ead6"][i], 5740 + i, true); });
  if (o.dump == null) [[0.45, 1.1, 0.5], [0.7, 0.85, 1.0]].forEach(([u, y0, ang], i) => { const y = lerp(y0 + 0.4, y0, k) - (t * 0.15 % 0.2), c = [x0 + 0.15, y, lerp(a[1], b[1], u)], U = [0.2 * Math.cos(ang), 0.2 * Math.sin(0.5 + i * 0.4), 0], V = [0, 0.05, 0.15]; s += sheet([c, vadd(c, U), vadd(vadd(c, U), V), vadd(c, V)], "#f6e2c8", 5750 + i, false); });
  { const c = [x1 - 0.02, yt + 0.002, lerp(z0, z1, 0.45)]; s += sheet([vadd(c, [-0.12, -0.002, 0]), c, vadd(c, [0, 0, 0.16]), vadd(c, [-0.12, -0.002, 0.16])], "#f4f2ea", 5760, false) + sheet([c, vadd(c, [0.02, -0.16, 0]), vadd(c, [0.02, -0.16, 0.16]), vadd(c, [0, 0, 0.16])], "#f4f2ea", 5761, false); }
  { const c = [x1 + 0.2, 0.012, 0.75]; s += sheet([c, vadd(c, [0.2, 0, 0.04]), vadd(c, [0.17, 0, 0.19]), vadd(c, [-0.03, 0, 0.15])], "#e8eef6", 5765, false); }
  // the bath mat, the pulled drawer upside down on it, a window-shaped moon patch
  s = F(K, LS, [[x1 + 0.05, 0.004, 0.4], [x1 + 0.55, 0.004, 0.4], [x1 + 0.55, 0.004, 1.2], [x1 + 0.05, 0.004, 1.2]], [0, 1, 0], "#6aa0c8", 5770, { w: 2 }) + patch(K, [[x1 + 0.1, 0.006, 0.9], [x1 + 0.5, 0.006, 0.95], [x1 + 0.45, 0.006, 1.35], [x1 + 0.05, 0.006, 1.3]], SG.moon, 0.35, 2) + s + box(K, LS, [x1 + 0.12, 0.004, 0.45], [x1 + 0.5, 0.12, 0.75], "#e0d4b8", 5771, { w: 2.4 }) + (o.dump != null ? F(K, LS, [[x1 + 0.14, 0.121, 0.47], [x1 + 0.48, 0.121, 0.47], [x1 + 0.48, 0.121, 0.73], [x1 + 0.14, 0.121, 0.73]], [0, 1, 0], "#6a5a44", 5772, { w: 2 }) + sheet([[x1 + 0.17, 0.123, 0.5], [x1 + 0.33, 0.123, 0.52], [x1 + 0.33, 0.123, 0.66], [x1 + 0.17, 0.123, 0.64]], "#f4f2ea", 5773, false) : line3(K, [x1 + 0.12, 0.06, 0.448], [x1 + 0.5, 0.06, 0.448], { w: 2, col: "#8a7a5a" }));   // S17: the pulled drawer stands OPEN on the mat (its inside dark, one sheet left), the papers' source
  return s; }
export function papersIn(K, LS, t, k = 1) { let s = ""; for (let i = 0; i < 12; i++) { const fall = (t * 0.35 + h2(i, 4)) % 1, y = lerp(1.6, 0.56, i < 7 ? 1 : fall), x = -0.8 + 0.3 * h2(i, 1) + 0.04 * Math.sin(t + i), z = 0.25 + 1.2 * h2(i, 2), a = h2(i, 3) * 6.28 + (i < 7 ? 0 : t * 1.5);
  const U = [Math.cos(a) * 0.9, i < 7 ? 0 : 0.3 * Math.sin(a * 2), Math.sin(a) * 0.9], V = vnorm(vcross(U, [0, i < 7 ? 1 : 0.6, i < 7 ? 0 : 0.8])), P = [[x, y, z], vadd([x, y, z], U, 0.21), vadd(vadd([x, y, z], U, 0.21), V, 0.15), vadd([x, y, z], V, 0.15)], q = P3(K, P);
  if (!q) continue; const col = ["#f4f2ea", "#f2ead6", "#e8eef6", "#f4f2ea", "#f6e2c8"][i % 5]; s += poly(q, lit(LS, col, P, [0, 1, 0]), { seed: 5700 + i, w: 2.2 });
  for (let j = 1; j < 5; j++) { const l = L3(K, vadd(vadd([x, y, z], V, 0.03 * j), U, 0.02), vadd(vadd([x, y, z], V, 0.03 * j), U, 0.19)); if (l) s += `<path d="M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}" stroke="${lit(LS, "#9ab0d0", P, [0, 1, 0])}" stroke-width="2"/>`; } }
  return s; }
export function tube3(K, pts, r, col, seed) { const q = pts.map((p) => proj(K, p)); if (q.some((x) => !x) || pts.some((p) => toCam(K, p)[2] < 0.15)) return ""; const k = K.f3 / toCam(K, pts[0])[2]; return tube(q, q.map(() => 2 * r * k), col, { seed, w: 2.6 }); }

// ================================================================ SHOTS: camera presets + the shot function
// CAM[id] = { set, C: [from, to], T: [from, to], f3, o: (u, t) => set options }. shot(id, u, t) -> full-frame SVG body.
const cam = (C, T, f3 = 1500) => ({ C, T, f3 });
export const SHOTS = {};
export function shot(id, u = 0.5, t = 0, ov = null) {   // ov: option overrides (the measuring pass renders a shot with and without its subject)
  const D = SHOTS[id]; if (!D) return `<rect width="1080" height="1920" fill="#333"/>`;
  if (D.draw) return D.draw(u, t);
  const a = D.cam[0], b = D.cam[1] || a, e = ease(u), K = mkCam(lerp3(a.C, b.C, e), lerp3(a.T, b.T, e), lerp(a.f3, b.f3, e));
  return D.set(K, t, { ...(D.o ? D.o(u, t) : {}), ...(ov || {}) }) + (D.over && !(ov && ov.noOver) ? D.over(K, u, t) : "");
}
// S01a: frame 0. The sash slides open from 0.3 s, the glove lands on the sill (0.5-1.1 s), the brim rises into the gap.
SHOTS.S01a = { set: bath3, cam: [cam([0.24, 1.2, 0.64], [-0.06, 1.1, 1.6], 1150), cam([0.22, 1.2, 0.7], [-0.07, 1.11, 1.6], 1150)], o: (u, t) => ({ open: 0.2 + 0.8 * ease(ramp(t, 0.3, 0.8)), glove: ramp(t, 0.8, 1.15), hat: ramp(t, 0.45, 1.15) }) };
SHOTS.S35 = { set: bath3, cam: [cam([0.24, 1.2, 0.64], [-0.06, 1.1, 1.6], 1150), cam([0.22, 1.18, 0.76], [-0.06, 1.1, 1.6], 1150)], o: (u, t) => ({ open: 0.45, crack: true, sway: 1, fingers: 0, empty: true }) };

// ================================================================ kitchen props (design px)
// the family photo (S03, S05, S26, S35 echo): a 4x6 print in a thin white border, held by a red flower magnet. Father 44,
// mother 41, girl 8, boy 6 at a summer outing: blue sky, green hill, the sea line. Big heads (the photo reads at 360 px
// wide): father tall at the back left, mother right, the girl in front of her, the boy on the father's shoulders? no: the
// boy in front, grinning with a missing tooth; the girl's two pigtails; the mother's bob; the father's glasses.
export function familyPhoto(o = {}) { const T = o.T || ((c) => c), W = 600, Hh = 420; let s = poly(pp(-W / 2 - 18, -Hh - 18, W / 2 + 18, -Hh - 18, W / 2 + 18, 18, -W / 2 - 18, 18), T("#fbfaf4"), { seed: 94000, w: 3 });
  const id = uid("ph"); s += `<clipPath id="${id}"><rect x="${-W / 2}" y="${-Hh}" width="${W}" height="${Hh}"/></clipPath><g clip-path="url(#${id})">`;
  s += `<rect x="${-W / 2}" y="${-Hh}" width="${W}" height="${Hh}" fill="${T("#8fc4ea")}"/><rect x="${-W / 2}" y="${-Hh * 0.52}" width="${W}" height="30" fill="${T("#4a8ac0")}"/>` + shape(pp(-W / 2 - 20, -Hh * 0.44, -100, -Hh * 0.56, 120, -Hh * 0.5, W / 2 + 20, -Hh * 0.6, W / 2 + 20, 20, -W / 2 - 20, 20), T("#7ab45a"), { seed: 94001, line: false });
  s += shape(ell(220, -Hh + 70, 40, 40, 12), T("#fff4c0"), { line: false });
  // the four, drawn with the film's face kit: necks + shoulders, open eyes, four different expressions
  const body = (x, y, r, skin, shirt, i) => shape(pp(x - r * 1.55, y + r * 3.2, x - r * 1.5, y + r * 1.45, x - r * 1.1, y + r * 1.08, x + r * 1.1, y + r * 1.08, x + r * 1.5, y + r * 1.45, x + r * 1.55, y + r * 3.2), T(shirt), { seed: 94010 + i, w: 2.6 })
    + shape(pp(x - r * 0.3, y + r * 0.7, x + r * 0.3, y + r * 0.7, x + r * 0.34, y + r * 1.15, x - r * 0.34, y + r * 1.15), T(skin), { seed: 94015 + i, w: 2.2 }) + ink(pp(x - r * 0.4, y + r * 1.12, x, y + r * 1.3, x + r * 0.4, y + r * 1.12), { w: 2.6, col: T(mix(shirt, "#000000", 0.4)) });
  // v5 (Fable people design): the four are drawn with the film's own head kit (headV): real head shapes, eyes with
  // lids, brows, hairlines; four different smiles, each head tilted a little toward the family
  const PH = { father: [0.1, 3, { mouth: "smile", look: [0, 0.05] }], mother: [-0.14, -5, { mouth: "grin", open: 0.34, look: [0.05, 0.05] }], girl: [0.1, -9, { mouth: "grin", open: 0.6, look: [0, 0] }], boy: [0.06, 7, { mouth: "grin", open: 0.52, gap: 1, look: [0.05, 0] }] };
  const head = (x, y, r, skin, hair, kind, i) => { const [yaw, tilt, e] = PH[kind], F = { ...FACE[kind], skin }, kid = F.kid ? 1 : 0;
    return `<g transform="translate(${n(x)},${n(y)}) rotate(${tilt})">${headV(F, r * (kid ? 0.93 : 0.86), r * 1.04, yaw, false, { blink: 0, ...e }, T, 94030 + i * 40, { lightSide: -1 })}</g>`; };
  const fam = [[-130, -275, 60, "#efc39e", "#231a18", "#3a6aa0", "father"], [115, -262, 54, "#f2caa8", "#3a2420", "#e8e2d0", "mother"], [45, -150, 44, "#f2caa8", "#2a1c18", "#e86a7a", "girl"], [-150, -128, 40, "#efc39e", "#221816", "#f2c53a", "boy"]];
  fam.forEach(([x, y, r, sk, , sh], i) => { s += body(x, y, r, sk, sh, i); });
  s += tube(pp(150, -150, 120, -95, 70, -80), [26, 24, 22], T("#e8e2d0"), { w: 2.2 }) + shape(ell(70, -82, 16, 13, 8), T("#f2caa8"), { seed: 94070, w: 2 });   // the mother's arm round the girl
  s += tube(pp(-196, -182, -150, -150, -100, -88), [26, 24, 22], T("#3a6aa0"), { w: 2.2 });   // the father's forearm behind the boy's head
  fam.forEach(([x, y, r, sk, hr, , k], i) => { s += head(x, y, r, sk, hr, k, i); });
  s += shape(ell(-96, -80, 19, 14, 8), T("#efc39e"), { seed: 94071, w: 2 });   // his hand on the boy's far shoulder, clear of every face
  s += `</g>` + poly(pp(-W / 2, -Hh, W / 2, -Hh, W / 2, 0, -W / 2, 0), "none", { seed: 94090, w: 2.4 });
  s += `<path d="M${-W / 2},${-Hh} L${W / 2 - 120},${-Hh} L${-W / 2},${-Hh + 240}Z" fill="#ffffff" opacity="0.12"/>`;   // a soft sheen on the print
  return s + g(magnet("flower", T("#e8504a")), { x: W / 2 - 30, y: -Hh + 10, sx: 0.9 }); }
// ice cream cup (vanilla cup: a cream paper cup with a blue band, foil lid; eaten = empty, the wooden spoon inside)
export function iceCup(o = {}) { const { T = (c) => c, lid = 1, peel = 0, empty = false, seed = 94100 } = o; let s = shape(pp(-80, -150, 80, -150, 64, 0, -64, 0), T("#f6f0e2"), { seed, w: 3 }) + poly(pp(-76, -116, 76, -116, 72, -80, -72, -80), T("#3a6ad0"), { seed: seed + 1, w: 2 });
  s += shape(ell(0, -150, 80, 18, 16), T(empty ? "#e8dcc4" : "#f4ead0"), { seed: seed + 2, w: 2.6 });
  if (lid > 0) s += g(shape(ell(0, 0, 84, 19, 16), T("#d8dee8"), { seed: seed + 3, w: 2.6 }), { x: -peel * 70, y: -152 - peel * 40, r: -peel * 40 });
  if (empty) s += poly(pp(-10, -150, 10, -150, 30, -250, 14, -256), T("#d8b07a"), { seed: seed + 4, w: 2.2 });
  return s; }
// a wooden spoon, grip point at the origin, handle up (-y): the handle runs on past the grip into the glove, the bowl at the top
export function woodSpoon(o = {}) { const T = o.T || ((c) => c), sc = o.scoop ?? 1; return tube(pp(0, 50, 0, -170), [22, 26], T("#d8b07a"), { seed: 94300, w: 3 }) + shape(ell(0, -225, 36, 50, 16), T("#c99a62"), { seed: 94301, w: 3 }) + (sc > 0 ? shape(ell(0, -233, 27, 34, 14), "#fbf3df", { seed: 94302, w: 2 }) : ""); }
// barley tea bottle (500 ml PET, amber tea, a plain green-gold band, white cap). level 0..1
export function teaBottle(o = {}) { const { T = (c) => c, level = 1, seed = 94200 } = o, top = -360; let s = shape(pp(-56, 0, -60, -220, -36, -300, -22, top, 22, top, 36, -300, 60, -220, 56, 0), T("#d8e6ee"), { seed, w: 3 }).replace("<path", '<path fill-opacity="0.85"');
  if (level > 0.02) s += shape(pp(-54, -4, -58, -220 * level, 58, -220 * level, 54, -4), T("#c8843a"), { seed: seed + 1, line: false }).replace("<path", '<path fill-opacity="0.85"');
  return s + poly(pp(-60, -200, 60, -200, 60, -120, -60, -120), T("#5a8a3a"), { seed: seed + 2, w: 2.4 }) + poly(pp(-60, -170, 60, -170, 60, -150, -60, -150), T("#e8c860"), { seed: seed + 3, line: false }) + poly(pp(-26, top - 40, 26, top - 40, 26, top, -26, top), T("#f4f2ec"), { seed: seed + 4, w: 2.4 }) + ink(pp(-36, -280, -40, -30), { w: 6, col: "#ffffff", op: 0.5 }); }
// melon rind on a plate: two green crescents with the pale flesh line, seeds
export function melonPlate(o = {}) { const { T = (c) => c, seed = 94300, noPlate = false } = o; let s = noPlate ? "" : shape(ell(0, 0, 240, 60, 20), T("#f4f4f0"), { seed, w: 3 }) + shape(ell(0, -4, 190, 44, 20), T("#e8eaec"), { seed: seed + 1, line: false });
  for (const [x, r] of [[-60, -10], [60, 14]]) s += g(shape(pp(-120, 0, -80, -46, 0, -60, 80, -46, 120, 0, 80, -24, 0, -34, -80, -24), T(SG.melonR), { seed: seed + 2 + x, w: 3 }) + ink(pp(-100, -10, -60, -34, 0, -42, 60, -34, 100, -10), { w: 7, col: T("#d8e8a0"), seed: seed + 5 + x }) + ticks(-90, -40, 180, 20, 9, { seed: seed + 9 + x, len: 10, col: T("#3a5a2a"), tw: 3 }), { x, y: -20, r, sx: 0.8 });
  return s + ink(pp(110, -26, 150, -44, 230, -84), { w: 12, col: T("#c8ccd4") }) + shape(ell(100, -22, 26, 12, 10), T("#d8dce2"), { seed: seed + 30, w: 2 }); }
// first aid kit: a white plastic box with a red cross (a cross, not lettering), lid open, plasters, a bandage roll, scissors
export function aidKit(o = {}) { const { T = (c) => c, open = 1, seed = 94400 } = o; let s = "";
  s += poly(pp(-220, 0, 220, 0, 220, -150, -220, -150), T("#f2f0ea"), { seed, w: 3.4 }) + poly(pp(-200, -150, 200, -150, 190, -170, -190, -170), T("#d8d4cc"), { seed: seed + 1, w: 2.4 });
  const cross = (x, y, k) => poly(pp(x - 14 * k, y - 44 * k, x + 14 * k, y - 44 * k, x + 14 * k, y - 14 * k, x + 44 * k, y - 14 * k, x + 44 * k, y + 14 * k, x + 14 * k, y + 14 * k, x + 14 * k, y + 44 * k, x - 14 * k, y + 44 * k, x - 14 * k, y + 14 * k, x - 44 * k, y + 14 * k, x - 44 * k, y - 14 * k, x - 14 * k, y - 14 * k), T("#d8433a"), { seed: seed + 2, w: 2.4 });
  s += cross(0, -75, 1);
  if (open > 0.02 && open < 0.999) { const ly = -150 - 270 * open; s += poly(pp(-220, -150, 220, -150, 220 + 20 * open, ly, -220 - 20 * open, ly), T("#f6f4ee"), { seed: seed + 3, w: 3.4 }) + cross(0, (-150 + ly) / 2, 1.3 * Math.max(0.15, open)); }   // the lid swinging up on its hinge (S16)
  if (open >= 0.999) { s += poly(pp(-220, -150, 220, -150, 240, -420, -240, -420), T("#f6f4ee"), { seed: seed + 3, w: 3.4 }) + cross(0, -290, 1.3); }
  if (open > 0.5) {
    s += poly(pp(-190, -160, -60, -160, -60, -150, -190, -150), T("#e8c8a8"), { seed: seed + 4, w: 2 }) + shape(ell(80, -170, 60, 24, 12), T("#ffffff"), { seed: seed + 5, w: 2.6 }) + ink(pp(140, -170, 210, -186), { w: 10, col: T("#ffffff") }) + ink(pp(-40, -170, 20, -200), { w: 8, col: T("#c8ccd4") }) + shape(ell(30, -204, 12, 12, 8), "none", { w: 4, col: T("#c8ccd4") }); }
  return s; }
// knife block: a pale wood block on the counter with handles; o.empty = which slot is empty (S13: one goes empty)
const KNIFE_PULL = 0.62;   // S13: how far (m) the hand lifts the knife: the blade (0.19) clears the slot, then hand + knife leave the frame top
export function knifeBlock3(K, LS, c, o = {}) { const [x, y, z] = c; let s = box(K, LS, [x - 0.075, y, z - 0.08], [x + 0.075, y + 0.2, z + 0.06], "#c8a070", 6100, { w: 2.4 });
  const slots = [-0.052, -0.026, 0, 0.026, 0.052]; slots.forEach((dx, i) => { const p = [x + dx, y + 0.2, z - 0.01]; const q = P3(K, [[p[0] - 0.008, p[1] + 0.001, p[2] - 0.035], [p[0] + 0.008, p[1] + 0.001, p[2] - 0.035], [p[0] + 0.008, p[1] + 0.001, p[2] + 0.035], [p[0] - 0.008, p[1] + 0.001, p[2] + 0.035]]); if (q) s += `<path d="${pth(q)}Z" fill="#1e1810"/>`;
    const out = i === (o.empty ?? -1) ? (o.pull ?? 1) : 0; if (o.pullFar || out < 0.999) { const lift = out * (o.pullFar ?? 0.25), hc = i % 2 ? "#2a2420" : "#3a2e26", nr = [0, 0, -1];
      if (lift > 0.005) { const bl = 0.19, yb = p[1] + lift, y0 = yb - bl, tip = Math.max(p[1], y0), w0 = y0 >= p[1] ? 0 : 0.012 * (p[1] - y0) / bl + 0.0, B = [[p[0] - 0.003, yb, p[2] - 0.022], [p[0] - 0.003, yb, p[2] + 0.022], [p[0] - 0.003, tip, p[2] + (y0 >= p[1] ? -0.02 : 0.022)], [p[0] - 0.003, tip, p[2] - 0.022]];
        const qb = P3(K, B); if (qb) s += poly(qb, lit(LS, "#dfe4ea", p, [-1, 0, 0]), { seed: 6125 + i, w: 2 }) + line3(K, [p[0] - 0.004, yb, p[2] + 0.012], [p[0] - 0.004, tip, p[2] + (y0 >= p[1] ? -0.008 : 0.012)], { w: 2, col: "#9aa2ae" }) + glint(...(proj(K, [p[0] - 0.004, yb - 0.04, p[2] - 0.01]) || [-99, -99]), 5); }
      s += box(K, LS, [p[0] - 0.009, p[1] + lift + 0.012, p[2] - 0.016], [p[0] + 0.009, p[1] + lift + 0.12, p[2] + 0.016], hc, 6110 + i, { w: 2 }) + box(K, LS, [p[0] - 0.011, p[1] + lift, p[2] - 0.018], [p[0] + 0.011, p[1] + lift + 0.014, p[2] + 0.018], "#c8ccd4", 6120 + i, { w: 1.6 });
      for (const yy of [0.045, 0.09]) { const r = proj(K, [p[0] - 0.0095, p[1] + lift + yy, p[2]]); if (r) s += `<circle cx="${n(r[0])}" cy="${n(r[1])}" r="${n(Math.max(2, K.f3 / toCam(K, p)[2] * 0.004))}" fill="#c8ccd4" stroke="#1b1826" stroke-width="1.2"/>`; } } });
  return s; }
// the New Year table decoration: kagami mochi (two white rice cakes, a mandarin on top, on a little stand with white paper)
// and a pine + bamboo arrangement in a pot beside it
export function newYear(o = {}) { const { T = (c) => c, seed = 94500 } = o; let s = poly(pp(-150, 0, 150, 0, 130, -60, -130, -60), T("#c8a060"), { seed, w: 3 }) + poly(pp(-140, -60, 140, -60, 110, -80, -110, -80), T("#f6f4ee"), { seed: seed + 1, w: 2.4 });
  s += shape(ell(0, -130, 120, 54, 16), T("#f8f6ee"), { seed: seed + 2, w: 3 }) + shape(ell(0, -196, 90, 40, 16), T("#fbfaf4"), { seed: seed + 3, w: 3 }) + shape(ell(0, -250, 44, 36, 14), T("#f29a2e"), { seed: seed + 4, w: 3 }) + shape(pp(-6, -284, 30, -310, 40, -290), T("#3f7a3a"), { seed: seed + 5, w: 2 });
  let p = poly(pp(220, 0, 380, 0, 400, -150, 200, -150), T("#5a4a3a"), { seed: seed + 6, w: 3 });
  for (const [x, h, a] of [[270, 420, -6], [300, 520, 0], [330, 380, 6]]) p += g(poly(pp(-20, 0, 20, 0, 20, -h + 40, -20, -h), T(SG.bamboo), { seed: seed + 10 + x, w: 2.6 }) + `<ellipse cx="0" cy="${-h + 20}" rx="18" ry="10" fill="${T("#e8f0c8")}"/>` + ink(pp(-20, -h * 0.5, 20, -h * 0.5), { w: 3, col: T("#5a7a3a") }), { x, y: -150, r: a });
  for (let i = 0; i < 6; i++) { const x = 240 + i * 30, y = -230 - (i % 3) * 60; p += shape(ell(x, y, 60, 30, 12), T(SG.pine), { seed: seed + 30 + i, w: 2.4 }) + ticks(x - 50, y - 26, 100, 52, 14, { seed: seed + 40 + i, len: 14, col: T("#2a4a2a"), tw: 3 }); }
  p += ink(pp(210, -120, 390, -120), { w: 10, col: T("#d8433a") }) + ink(pp(210, -100, 390, -100), { w: 6, col: T("#f6f4ee") });   // red + white cord
  return s + p; }
// the kitchen calendar: a December page (winter picture: snow on a red bridge + pine), a day grid of blank squares, the
// 30th drawn with its two numerals and crossed with red marker (the one number allowed); o.cross 0..1 draws the cross
export function calendarPage(o = {}) { const { T = (c) => c, cross = 1, seed = 94600 } = o; let s = poly(pp(-180, -300, 180, -300, 180, 300, -180, 300), T("#fbf9f2"), { seed, w: 3 });
  s += poly(pp(-160, -280, 160, -280, 160, -30, -160, -30), T("#a8c8e0"), { seed: seed + 1, w: 2.4 }) + shape(pp(-160, -30, -160, -90, -40, -110, 60, -70, 160, -100, 160, -30), T("#f2f4f8"), { seed: seed + 2, line: false }) + shape(pp(-110, -100, -60, -150, 60, -150, 110, -100, 90, -96, 0, -134, -90, -96), T("#c8433a"), { seed: seed + 3, w: 2.4 }) + shape(pp(80, -40, 110, -200, 140, -40), T(SG.pine), { seed: seed + 4, w: 2.4 });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const x = -158 + c * 45, y = -14 + r * 60; s += poly(pp(x + 2, y + 2, x + 43, y + 2, x + 43, y + 58, x + 2, y + 58), T(c === 0 ? "#f8e4de" : "#f4f2ea"), { seed: seed + 10 + r * 7 + c, w: 1.2, col: T("#b9b0a0") }); if (r * 7 + c < 29) s += ink(pp(x + 10, y + 46, x + 34, y + 12), { w: 3.6, col: T("#d8433a"), op: 0.55, seed: seed + 60 + r * 7 + c }); }
  { const x = -158 + 1 * 45, y = -14 + 4 * 60; // the 30th (Saturday column 1 in row 5): the numerals 3 and 0 as pen strokes
    s += ink(pp(x + 8, y + 14, x + 16, y + 9, x + 21, y + 16, x + 14, y + 27, x + 22, y + 36, x + 15, y + 46, x + 7, y + 41), { w: 3.6, seed: seed + 90 }) + shape(ell(x + 32, y + 28, 7, 15, 10), "none", { w: 3.6, seed: seed + 91 });
    if (cross > 0) s += ink(pp(x - 2, y - 2, lerp(x - 2, x + 46, cross), lerp(y - 2, y + 62, cross)), { w: 7, col: T("#e03a2e"), seed: seed + 92 }) + (cross > 0.5 ? ink(pp(x + 46, y - 2, lerp(x + 46, x - 2, (cross - 0.5) * 2), lerp(y - 2, y + 62, (cross - 0.5) * 2)), { w: 7, col: T("#e03a2e"), seed: seed + 93 }) : ""); }
  return s + ink(pp(0, -320, 0, -300), { w: 4 }) + shape(ell(0, -326, 9, 9, 8), T("#6a6a72"), { line: false }); }

// ================================================================ SET 3: the kitchen-dining (HERO: S03, S04, S07, S13, S16, S18, S23, S24, S26)
// 4.4 x 4.0 m, h 2.4. Back wall z 4.0: the counter run (x -2.2..0.45, top 0.85) with the sink under the window (x -1.6..-0.8,
// y 1.1..1.85), the gas hob + range hood (its small lamp = the warm pool at night), the knife block, rice cooker, kettle.
// The cream four-door fridge at x 0.6..1.3, z 3.32..4.0 (top door hinged on its LEFT, o.fridge = open angle 0..1; the
// family photo + magnets on the vegetable drawer front). Table x -0.55..0.55, z 1.55..2.35 (top 0.72), four chairs.
// Right wall x 2.2: the calendar (30 crossed), the wall clock, the low sideboard with the New Year decoration.
// Front wall z 0: the door to the hall at x 1.3..2.1 (o.tape: police tape across it).
export const KIT = { x0: -2.2, x1: 2.2, z0: 0, z1: 4.0, h: 2.4, table: [-0.55, 0.55, 1.55, 2.35, 0.72], fridge: [0.6, 1.3, 3.32, 4.0, 1.8], hood: [-0.4, 1.72, 3.75] };
export function kitLights(o = {}) {
  if (o.day) return { amb: [0.78, 0.8, 0.88], moon: { dir: vnorm([0.5, 0.6, -1]), col: [0.25, 0.22, 0.18], k: 1 }, pts: [{ pos: [-1.2, 1.6, 4.2], col: [1.0, 0.92, 0.78], R: 1.6, k: 0.6 }] };
  const f = clamp(o.fridge || 0); return { amb: o.amb || [0.22, 0.27, 0.56], moon: { dir: vnorm([0.4, 0.6, -1]), col: [0.12, 0.15, 0.26], k: 1 },
    pts: [{ pos: [-0.4, 1.6, 3.6], col: [1.0, 0.62, 0.28], R: 0.6, k: 0.8 * (o.hood ?? 1.0) }, { pos: [0.95, 1.3, 3.1], col: [0.95, 0.95, 0.85], R: 1.0, k: 1.6 * f }, { pos: [-1.2, 1.5, 4.2], col: [0.3, 0.42, 0.85], R: 0.8, k: 0.35 }] };
}
export function kitchen3(K, t = 0, o = {}) {
  const LS = kitLights(o), R = KIT, S = bin(K), day = !!o.day; let s = `<rect width="1080" height="1920" fill="${day ? "#c8c4bc" : "#151c36"}"/>`;
  s += shell(K, LS, R, { cols: day ? { back: "#efe9dc", left: SG.wall, right: SG.wall, front: SG.wall, ceil: SG.ceil } : { back: "#7a8098", left: "#7e849c", right: "#7e849c", front: "#7e849c", ceil: "#6a6e84" }, floor: "#b4845a" });
  // the window over the sink: the night (or the winter morning) outside, the moon patch on the counter + floor
  const [wx0, wx1, wy0, wy1] = [-1.6, -0.8, 1.1, 1.85], zb = R.z1 - 0.004;
  { const q = P3(K, [[wx0, wy0, zb], [wx1, wy0, zb], [wx1, wy1, zb], [wx0, wy1, zb]]); if (q) { const id = uid("ks"); s += `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${day ? "#c8dcf0" : "#2a3e78"}"/><stop offset="1" stop-color="${day ? "#eef2f4" : "#4a64a8"}"/></linearGradient><path d="${pth(q)}Z" fill="url(#${id})"/>`; if (!day) { const p = proj(K, [-1.35, 1.65, zb]); if (p) s += glow(p[0], p[1], 90, 90, "#e8f0ff", 0.6); } }
    for (const [a, b] of [[[wx0 - 0.04, wy0 - 0.04, zb - 0.03], [wx1 + 0.04, wy0, zb]], [[wx0 - 0.04, wy1, zb - 0.03], [wx1 + 0.04, wy1 + 0.04, zb]], [[wx0 - 0.04, wy0, zb - 0.03], [wx0, wy1, zb]], [[wx1, wy0, zb - 0.03], [wx1 + 0.04, wy1, zb]], [[(wx0 + wx1) / 2 - 0.015, wy0, zb - 0.02], [(wx0 + wx1) / 2 + 0.015, wy1, zb]]]) s += box(K, LS, a, b, "#d8dce0", 6200, { w: 1.8 });
    const dir = vnorm(day ? [0.3, 0.7, -1] : [0.25, 0.55, -1]); s += patch(K, castOn([[wx0, wy0, zb], [wx1, wy0, zb], [wx1, wy1, zb], [wx0, wy1, zb]], dir, [0, 1, 0], 0.0).map((p) => [clamp(p[0], R.x0, R.x1), 0.002, clamp(p[2], R.z0, R.z1)]), day ? "#fff0d0" : SG.moon, day ? 0.35 : 0.3, 4); }
  // the counter run, the sink, the hob, the hood (its lamp), the wall cabinets
  const cz = R.z1 - 0.65, ch = 0.85;
  S.add([-0.9, 0.4, cz], box(K, LS, [R.x0, 0, cz], [0.45, ch - 0.04, R.z1], "#e6dccb", 6300, { w: 2.4 }) + [-2.15, -1.6, -1.05, -0.5, 0.0].map((x, i) => F(K, LS, quad([x + 0.02, 0.1, cz - 0.003], [1, 0, 0], [0, 1, 0], 0.51, ch - 0.18), [0, 0, -1], i % 2 ? "#ece4d4" : "#e8dfcd", 6310 + i, { w: 1.8 }) + boxC(K, LS, [x + 0.27, ch - 0.13, cz - 0.014], [0.16, 0.016, 0.018], "#9a9ca6", 6315 + i)).join(""), 0.6);
  S.add([-0.9, ch, cz + 0.3], box(K, LS, [R.x0, ch - 0.04, cz - 0.02], [0.45, ch, R.z1], SG.counter, 6320, { w: 2.4 }) + F(K, LS, [[-1.5, ch + 0.002, cz + 0.12], [-0.9, ch + 0.002, cz + 0.12], [-0.9, ch + 0.002, R.z1 - 0.1], [-1.5, ch + 0.002, R.z1 - 0.1]], [0, 1, 0], "#9aa2ac", 6321) + tube3(K, [[-1.2, ch, R.z1 - 0.08], [-1.2, ch + 0.28, R.z1 - 0.08], [-1.2, ch + 0.3, R.z1 - 0.26]], 0.016, lit(LS, "#c8ccd4", [-1.2, 1, 3.9], [0, 0, -1]), 6322)
    + F(K, LS, [[-0.7, ch + 0.003, cz + 0.08], [-0.1, ch + 0.003, cz + 0.08], [-0.1, ch + 0.003, R.z1 - 0.06], [-0.7, ch + 0.003, R.z1 - 0.06]], [0, 1, 0], "#2a2a30", 6323) + [[-0.55, 3.55], [-0.25, 3.55], [-0.4, 3.85]].map(([x, z], i) => { const q = P3(K, circ3([x, ch + 0.01, z], [1, 0, 0], [0, 0, 1], 0.09, 14, 0.09)); return q ? shape(q, "none", { w: 3, col: lit(LS, "#6a6a74", [x, 1, z], [0, 1, 0]), seed: 6330 + i }) : ""; }).join(""), 0.4);
  const [hx, hy, hz] = R.hood; S.add([hx, hy + 0.2, hz], box(K, LS, [hx - 0.38, hy, R.z1 - 0.5], [hx + 0.38, hy + 0.22, R.z1], "#d4d8dc", 6340, { w: 2.4 }) + box(K, LS, [hx - 0.15, hy + 0.22, R.z1 - 0.25], [hx + 0.15, R.h, R.z1], "#d4d8dc", 6341, { w: 2.2 }), 0.2);
  if (!day && (o.hood ?? 1) > 0) { const lp = proj(K, [hx, hy - 0.005, hz]); S.add([hx, hy - 0.01, R.z1 - 0.45], line3(K, [hx - 0.26, hy - 0.006, R.z1 - 0.44], [hx + 0.26, hy - 0.006, R.z1 - 0.44], { w: 14 * Math.min(2.5, K.f3 / Math.max(0.5, toCam(K, [hx, hy, R.z1 - 0.44])[2]) / 600), col: "#ffd9a0" }) + (lp ? glow(lp[0], lp[1], 120, 50, "#ffcf80", 0.55) : ""), 0.25); if (lp) s += pool3(K, [hx, ch + 0.004, hz - 0.05], [1, 0, 0], [0, 0, 1], 0.7, "#f0b860", 0.6) + pool3(K, [hx, 1.25, R.z1 - 0.003], [1, 0, 0], [0, 1, 0], 0.55, "#f0b860", 0.4); }
  for (const [x0, x1] of [[R.x0, -1.7], [-0.75 + 0.0, -0.4 - 0.38], [0.0, 0.45]]) if (x1 - x0 > 0.1) S.add([(x0 + x1) / 2, 1.9, R.z1 - 0.2], box(K, LS, [x0, 1.5, R.z1 - 0.36], [x1, 2.3, R.z1], "#ece4d4", 6350 + x0 * 10, { w: 2.2 }), 0.3);
  // on the counter: rice cooker, kettle on the hob, the knife block (S13), a dish rack by the sink
  S.add([-1.95, ch, 3.65], standee(K, bin(K), null, [-1.95, ch, 3.62], 0.00055, () => tintG(riceCooker(), lightAt(LS, [-1.95, 1.0, 3.6], [0, 0, -1])), { minZ: 0.2 })?.svg || "", -0.05);
  S.add([-0.55, ch, 3.6], card(K, [-0.55, ch + 0.02, 3.58], 0.00055, () => tintG(kettle(), lightAt(LS, [-0.55, 1.0, 3.6], [0, 0.5, -1])), { minZ: 0.2 })?.svg || "", -0.05);
  S.add([0.1, ch, 3.62], knifeBlock3(K, LS, [0.1, ch, 3.62], { empty: o.knifeEmpty ?? -1, pull: o.knifePull ?? 1, pullFar: o.knifeHand ? KNIFE_PULL : null }), -0.05);
  // the fridge: body, the top door (open by o.fridge), the drawers with the photo + magnets; open = its interior light
  S.add([0.95, 0.9, 3.4], fridge3(K, LS, t, o), 0.3);
  // the dining table + four chairs; on the table what the night left (o.cups 0..4, o.bottles 0..4, o.melon, o.kit)
  const [tx0, tx1, tz0, tz1, th] = R.table; S.add([0, th, (tz0 + tz1) / 2], box(K, LS, [tx0, th - 0.035, tz0], [tx1, th, tz1], "#a8784a", 6400, { w: 2.6 }), 0.2); s += contact(K, [0, 0, (tz0 + tz1) / 2], 0.6, 0.45, 0.22);   // the table's floor shadow goes under everything
  for (const [x, z] of [[tx0 + 0.05, tz0 + 0.05], [tx1 - 0.05, tz0 + 0.05], [tx0 + 0.05, tz1 - 0.05], [tx1 - 0.05, tz1 - 0.05]]) S.add([x, 0.35, z], box(K, LS, [x - 0.025, 0, z - 0.025], [x + 0.025, th - 0.035, z + 0.025], "#8a5e38", 6410 + x * 10, { w: 2 }), 0.25);
  for (const [x, z, f] of [[-0.3, tz0 - 0.25, 1], [0.3, tz0 - 0.25, 1], [-0.3, tz1 + 0.25, -1], [0.3, tz1 + 0.25, -1]]) { if (o.noFrontChairs && f > 0) continue; S.add([x, 0.45, z], chair3(K, LS, [x, 0, z], f), f > 0 ? -0.1 : 0.3); }
  const T0 = (p) => (c) => lit(LS, c, p, [0.3, 0.6, -0.7]);
  const cupsN = o.ots ? Math.min(3, Math.floor(o.ots.t / 0.55)) : o.cups ?? 0; for (let i = 0; i < cupsN; i++) { const p = [-0.36 + i * 0.13, th, 1.82 + 0.02 * Math.sin(i * 2)]; S.add(p, contact(K, p, 0.045, 0.035, 0.4, 0.003) + (card(K, p, 0.00055, () => iceCup({ T: T0(p), lid: 0, empty: true, seed: 94100 + i * 7 }), { minZ: 0.2 })?.svg || ""), -0.01); }   // S04 (o.ots): the newest cup is drawn with his hand
  if (o.peelCup) { const p = o.peelCup; S.add(p, card(K, p, 0.00045, () => iceCup({ T: T0(p), lid: 1, peel: o.peel || 0 }), { minZ: 0.2 })?.svg || "", -0.02); }
  for (let i = 0; i < (o.bottles ?? 0); i++) { const p = [0.12 + (i % 2) * 0.1, th, 2.08 + Math.floor(i / 2) * 0.1 + 0.02 * i]; S.add(p, contact(K, p, 0.035, 0.03, 0.4, 0.003) + (card(K, p, 0.00045, () => teaBottle({ T: T0(p), level: i === 3 ? 0.15 : 0, seed: 94200 + i * 5 }), { minZ: 0.2 })?.svg || ""), -0.01); }
  // Sol r1 #24/#25: the rind plate lies FLAT on the table (a disc in the table plane, a tight contact shadow round its rim), the rind pieces + spoon stand on it;
  // o.melonOp fades it in on "And ate a melon" (S18)
  if (o.melon && (o.melonOp ?? 1) > 0.01) { const p = [-0.12, th, 2.12], p1 = [p[0], th + 0.004, p[2]]; S.add(p, op_(shade3(K, circ3([p[0] + 0.005, th + 0.0015, p[2] + 0.006], [1, 0, 0], [0, 0, 1], 0.106, 28), 0.6, 2) + decal(K, [p[0], th + 0.002, p[2]], [1, 0, 0], [0, 0, 1], 0.00042, () => shape(ell(0, 0, 240, 240, 26), T0(p)("#f4f4f0"), { seed: 94300, w: 3 }) + shape(ell(0, 0, 190, 190, 26), T0(p)("#e8eaec"), { seed: 94301, line: false })) + (card(K, p1, 0.00042, () => melonPlate({ T: T0(p), noPlate: true }), { minZ: 0.2 })?.svg || ""), o.melonOp ?? 1), -0.01); }
  if (o.kit) { const p = o.kitAt || [0.25, th + 0.002, 1.75]; S.add(p, card(K, p, 0.0006, () => aidKit({ T: T0(p), open: o.kit }), { minZ: 0.2 })?.svg || "", 0.0); }
  // right wall: the calendar, the clock, the sideboard + New Year decoration; front wall: the door to the hall
  const wr = R.x1 - 0.003; s += decal(K, [wr, 1.62, 2.6], [0, 0, -1], [0, 1, 0], 0.001, () => calendarPage({ T: (c) => lit(LS, c, [wr, 1.5, 2.6], [-1, 0, 0]), cross: o.cross ?? 1 }));
  if (o.calPool && !day) s += pool3(K, [wr, 1.45, 2.95], [0, 0, 1], [0, 1, 0], 0.8, "#f0b860", 0.45);
  s += decal(K, [wr, 1.98, 3.15], [0, 0, -1], [0, 1, 0], 0.00058, () => tintG(wallClock({ hm: o.clock || [23, 50], sec: o.sec }), lightAt(LS, [wr, 1.9, 3.15], [-1, 0, 0])));
  S.add([2.0, 0.4, 2.8], box(K, LS, [1.82, 0, 2.2], [R.x1, 0.82, 3.4], "#9a6a44", 6500, { w: 2.4 }) + F(K, LS, quad([1.818, 0.08, 2.25], [0, 0, 1], [0, 1, 0], 1.1, 0.66), [-1, 0, 0], "#a8784e", 6501), 0.3);
  S.add([2.0, 0.82, 2.7], card(K, [2.0, 0.82, 2.62], 0.00058, () => newYear({ T: (c) => lit(LS, c, [2.0, 1.0, 2.6], [-1, 0.3, 0]) }), { minZ: 0.2 })?.svg || "", -0.1);
  { const P = [[2.1, 0, R.z0 + 0.003], [1.3, 0, R.z0 + 0.003], [1.3, 2.05, R.z0 + 0.003], [2.1, 2.05, R.z0 + 0.003]]; s += F(K, LS, P, [0, 0, 1], day ? "#b8b0a0" : "#1a1e34", 6510, { flat: !day }); }
  // a child's crayon drawing taped on the fridge side + the kids' cups on the dish rack: who lives here
  s += pools(K, R, { pos: [hx, 1.5, hz] }, { col: "#ffa850", r: 1.1, op: day ? 0 : 0.45 });
  if (o.fridge > 0.05 && !day) s += pool3(K, [0.9, 0.004, 2.9], [1, 0, 0], [0, 0, 1], 1.3 * o.fridge, "#f4f2e0", 0.5) ;
  for (const a of o.actors || []) actor(K, S, LS, a);
  s += S.out();
  if (o.tape) s += Array.isArray(o.tape) ? policeTape(K, o.tape[0], o.tape[1]) : policeTape(K, [1.3, 1.1, 0.02], [2.1, 0.95, 0.02]);
  // S13 (Sol r1 #19): the glove CLOSED ROUND the one handle ('hold', the handle is its bar), the forearm level from the right edge
  // (elbow off screen), a straight wrist; hand and knife (fixed length) rise together until both are out of the frame top
  if (o.knifeHand && (o.handIn ?? 1) > 0.001) { const lift = (o.knifePull ?? 1) * KNIFE_PULL, p = [0.1 - 0.026, ch + 0.2 + lift + 0.066, 3.61], wp = proj(K, p), c0 = toCam(K, p);
    if (wp && c0[2] > 0.15) { const kk = 0.9, d = 0.018 * K.f3 / c0[2], wr = [wp[0] + 120 * kk + (1 - (o.handIn ?? 1)) * 1100, wp[1]], tone = [0.3, 0.6, -0.7];
      s += attachedArm({ root: { edge: "right", at: clamp(wp[1] / 1920, 0.02, 0.98) }, hand: { x: wr[0], y: wr[1] }, pose: "hold", bar: { d, fill: lit(LS, "#2a2420", p, [-1, 0, 0]) }, sleeve: lit(LS, SG.coat, p, tone), skin: lit(LS, SG.glove, p, tone), scale: kk }); } }
  if (o.bandage) s += pool3(K, [0.05, th + 0.003, 2.02], [1, 0, 0], [0, 0, 1], 0.75, "#f4efd8", 0.6);
  // S16 (Sol r1 #22): his BARE forearm (sleeve pushed up at the top edge, elbow off screen) rests flat on the table, the cut palm up;
  // the gloved hand comes in on a bent arm (shoulder off the top right, the elbow low by the table), takes the bandage end from the
  // opened kit and draws ONE turn round the bare hand (0.9-2.4 s), the band growing as it goes; the kit lid swings up first (o.kit)
  if (o.bandage) { const b = o.bandage, pa = [0.0, th + 0.03, 2.02], A = proj(K, pa), wind = b.t ?? 0, wv = ease(ramp(wind, 0.9, 2.4)), sk = lit(LS, SG.skin, pa, [0, 1, 0]), slv = lit(LS, SG.coat, pa, [0, 1, 0]), gl = lit(LS, SG.glove, pa, [0, 1, 0]), BW = "#f6f6f0";
    const gp = [-0.13, th + 0.004, 1.9]; s += decal(K, gp, [0.8, 0, -0.6], [0.6, 0, 0.8], 0.0005, () => handShape("open", lit(LS, SG.glove, gp, [0, 1, 0]), { d: 44 })) + contact(K, gp, 0.06, 0.05, 0.35, 0.003);
    if (A) { const R0 = [0.04 * 1080, -170], dx = A[0] - R0[0], dy = A[1] - R0[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, ang = Math.atan2(dx, -dy) * 180 / PI, hk = 1.15 * 190 / 180, pc = [A[0] + ux * 95 * hk, A[1] + uy * 95 * hk];   // pc: the palm centre
      s += `<g opacity="0.35" filter="url(#sgb8)">${tube([[R0[0] + 30, R0[1] + 40], [A[0] + 30, A[1] + 40]], [190, 150], "#0c0a1c", { line: false })}</g>`;   // its shadow on the table: the arm lies ON it
      s += tube([R0, A], [196, 150], sk, { seed: 6970, w: 3.4 }) + tube([[R0[0] + ux * 170, R0[1] + uy * 170], [R0[0] + ux * 260, R0[1] + uy * 260]], [236, 226], slv, { seed: 6971, w: 3.4 });   // the bare forearm, the pushed-up sleeve
      s += handAt(A, ang, hk, "relax", sk, {}) + `<g transform="translate(${n(pc[0])},${n(pc[1])}) rotate(${n(ang)})"><path d="M-60,10 Q0,-6 58,-30" fill="none" stroke="#5a2a2a" stroke-width="6" stroke-linecap="round" opacity="0.7"/></g>`;   // the open palm, the cut (a dark line, no blood)
      // one turn: hand B goes round the hand (behind it first: the band runs under the hand, then back across the palm), the band
      // across the palm grows behind hand B on the second half; a short free strip joins the band end to the roll in hand B
      const ax = [uy, -ux], hw = 92 * hk, th0 = -wv * 2 * PI, pAw = ease(ramp(wind, 2.4, 2.9)), Bh = wv > 0 ? [pc[0] + Math.cos(th0) * 210 + 190 * pAw, pc[1] + Math.sin(th0) * 120 - 70 * pAw] : [pc[0] + 430, pc[1] - 170 + 110 * ease(ramp(wind, 0.4, 0.9))];   // after the turn the hand draws the band tight (2.4-2.9 s), the wrapped palm shows
      const along = clamp((Bh[0] - pc[0]) * ax[0] + (Bh[1] - pc[1]) * ax[1], -hw, hw), p2 = th0 < -PI, e0 = [pc[0] - ax[0] * hw, pc[1] - ax[1] * hw], eB = p2 ? [pc[0] + ax[0] * along, pc[1] + ax[1] * along] : [pc[0] + ax[0] * hw, pc[1] + ax[1] * hw];
      const strip = (a, b, w) => `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="#1b1826" stroke-width="${w + 6}" stroke-linecap="butt" opacity="0.65"/><path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="${BW}" stroke-width="${w}" stroke-linecap="butt"/>`;
      if (p2) s += strip(e0, eB, 58) + `<path d="M${n(e0[0] + ux * 22)},${n(e0[1] + uy * 22)} L${n(eB[0] + ux * 22)},${n(eB[1] + uy * 22)}" stroke="#d8d8cc" stroke-width="3"/>`;   // the band across the palm
      if (wv > 0.001) s += strip(eB, [Bh[0] - 20, Bh[1] - 40], 40);
      const E = [pc[0] + 490, pc[1] - 300], R1 = [0.97 * 1080, -170], fa = Math.atan2(Bh[0] - E[0], -(Bh[1] - E[1])) * 180 / PI;
      s += limb(R1, E, Bh, 220, 196, 170, slv, 6975) + handAt(Bh, fa, 1.1 * 190 / 180, "grip", gl, { flip: true, glove: mix(gl, "#ffffff", 0.25) }) + shape(ell(Bh[0] - 20, Bh[1] - 40, 46, 34, 14), "#f2f2ea", { seed: 6990, w: 2.6 }) + shape(ell(Bh[0] - 20, Bh[1] - 40, 14, 11, 8), "#d8d8cc", { seed: 6991, w: 2 }); }   // the bent arm, the glove holding the roll
    for (const [x, dx] of [[0.34, -1], [0.5, 1]]) s += `<path d="M${n(x * 1080)},-10 q${n(dx * 30)},120 ${n(dx * 10)},${n(220 + 20 * Math.sin(wind * 3 + x * 9))}" fill="none" stroke="${lit(LS, "#7d6c44", pa, [0, 1, 0])}" stroke-width="54" stroke-linecap="round"/>`; }
  // his hand puts the cups down (S04; Sol r1 #7): the forearm enters from the right frame edge (the elbow just outside it) and tapers
  // into the cuff; the glove's fingers curl round the cup's right side (drawn over the cup, a shadow where they press), the hand
  // lowers it onto the table, opens and lifts clear (0.32-0.47 s), then carries the next cup in from there (no jump)
  if (o.ots) { const i = Math.min(3, Math.floor(o.ots.t / 0.55)), tt = o.ots.t - i * 0.55, lift = 1 - ease(ramp(tt, 0, 0.3)), rel = ease(ramp(tt, 0.32, 0.47)), cpAt = (j, lf) => [-0.36 + j * 0.13, th + 0.06 * lf, 1.82 + 0.02 * Math.sin(j * 2)];
    const grip = (c) => [c[0] + 0.11, c[1] + 0.045, c[2] - 0.045], relP = (j) => vadd(grip(cpAt(j, 0)), [0.07, 0.07, 0]), app = ease(ramp(tt, 0, 0.12));
    const cp = cpAt(i, lift), from = i ? relP(i - 1) : vadd(grip(cpAt(0, 1)), [0.25, 0.05, 0]), held = tt < 0.32;
    const cupP = held ? [lerp(from[0] - 0.11, cp[0], app), cp[1], lerp(from[2] + 0.045, cp[2], app)] : cp;   // the cup rides in the hand until it is set down
    const wp = held ? grip(cupP) : lerp3(grip(cp), relP(i), rel), sl = lit(LS, SG.coat, cupP, [0.3, 0.6, -0.7]), gl = lit(LS, mix(SG.glove, "#5a5468", 0.3), cupP, [0.3, 0.6, -0.7]);
    s += contact(K, [cupP[0], th, cupP[2]], 0.045 * (1 - 0.5 * lift), 0.035 * (1 - 0.5 * lift), 0.4, 0.003) + (card(K, cupP, 0.00055, () => iceCup({ T: (c) => lit(LS, c, cupP, [0.3, 0.4, -1]), lid: 0, empty: true, seed: 94100 + i * 7 }), { minZ: 0.2 })?.svg || "");
    const w = proj(K, wp), c0 = toCam(K, wp);
    if (w && c0[2] > 0.15) { const sc = 0.0006 * K.f3 / c0[2], root = { edge: "right", at: clamp((w[1] + 120 * sc) / 1920, 0.02, 0.98) }, ph = held ? 1 : 1 - rel;
      if (ph > 0.3) { const q = proj(K, [cupP[0] + 0.02, cupP[1] + 0.045, cupP[2] - 0.045]); if (q) s += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(60 * sc * ph)}" ry="${n(90 * sc * ph)}" fill="#000" opacity="0.22" filter="url(#sgb4)"/>`; }   // where the fingers press the cup
      s += attachedArm({ root, hand: { x: w[0], y: w[1] }, pose: held || rel < 0.35 ? "grip" : "open", sleeve: sl, skin: gl, scale: sc }); } }
  return s;
}
export function chair3(K, LS, p, f) { const [x, , z] = p, c = "#8a5e38", sh = 0.44; let s = box(K, LS, [x - 0.2, sh - 0.04, z - 0.2], [x + 0.2, sh, z + 0.2], "#9a6a40", 6600, { w: 2.2 }) + F(K, LS, [[x - 0.19, sh + 0.002, z - 0.19], [x + 0.19, sh + 0.002, z - 0.19], [x + 0.19, sh + 0.002, z + 0.19], [x - 0.19, sh + 0.002, z + 0.19]], [0, 1, 0], "#c8a87a", 6601, { w: 1.6 });
  for (const [dx, dz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) s = box(K, LS, [x + dx - 0.02, 0, z + dz - 0.02], [x + dx + 0.02, sh - 0.04, z + dz + 0.02], c, 6610, { w: 1.8 }) + s;
  const bz = z - f * 0.19; s += box(K, LS, [x - 0.19, sh, bz - 0.02], [x - 0.15, sh + 0.42, bz + 0.02], c, 6620, { w: 1.8 }) + box(K, LS, [x + 0.15, sh, bz - 0.02], [x + 0.19, sh + 0.42, bz + 0.02], c, 6621, { w: 1.8 }) + box(K, LS, [x - 0.19, sh + 0.3, bz - 0.015], [x + 0.19, sh + 0.42, bz + 0.015], c, 6622, { w: 1.8 });
  return s; }
// the fridge (3D): cream body, the top door hinged on its left edge (o.fridge 0..1 = 0..110 deg), the vegetable + freezer
// drawers, the photo + magnets + a child's drawing on the drawer fronts; the lit interior (shelves, milk, eggs, bottles)
export function fridge3(K, LS, t, o = {}) {
  const [x0, x1, z0, z1, hgt] = KIT.fridge, f = clamp(o.fridge || 0), a = f * 1.9, yd = 0.98; let s = box(K, LS, [x0, 0, z0], [x1, hgt, z1], SG.fridge, 6700, { w: 2.6, skip: f > 0.02 ? "" : "" });
  if (f > 0.02) { const q = P3(K, [[x0 + 0.03, yd + 0.02, z0 - 0.001], [x1 - 0.03, yd + 0.02, z0 - 0.001], [x1 - 0.03, hgt - 0.03, z0 - 0.001], [x0 + 0.03, hgt - 0.03, z0 - 0.001]]); if (q) { s += `<path d="${pth(q)}Z" fill="#fbf6e6"/>`;
      for (const y of [1.2, 1.42, 1.62]) s += line3(K, [x0 + 0.04, y, z0], [x1 - 0.04, y, z0], { w: 4, col: "#c8ccd0" });
      // what is inside, each thing outlined: milk carton, the melon, a lidded pot, eggs in their tray, a jam jar, tofu pack
      const FI = { milk: () => poly(pp(-35, 0, 35, 0, 35, -150, 0, -185, -35, -150), "#f8f6f0", { seed: 6711, w: 2.4 }) + poly(pp(-35, -60, 35, -60, 35, -95, -35, -95), "#3a6ad0", { seed: 6712, w: 1.6 }) + ink(pp(-35, -150, 35, -150), { w: 2 }),
        melon: () => shape(ell(0, -70, 80, 70, 18), "#b8cc78", { seed: 6713, w: 2.6 }) + [-40, 0, 40].map((x) => ink(pp(x - 10, -135, x + 12, -70, x - 6, -5), { w: 2, col: "#e8efc8" })).join("") + ink(pp(0, -140, 6, -162), { w: 5, col: "#6a7a3a" }),
        pot: () => shape(pp(-95, 0, 95, 0, 100, -80, -100, -80), "#c8ccd4", { seed: 6714, w: 2.6 }) + shape(ell(0, -84, 104, 18, 16), "#dfe2e8", { seed: 6715, w: 2.2 }) + shape(ell(0, -100, 16, 10, 10), "#3a3a44", { seed: 6716, w: 2 }) + ink(pp(-118, -60, -100, -60), { w: 8 }) + ink(pp(100, -60, 118, -60), { w: 8 }),
        eggs: () => poly(pp(-100, 0, 100, 0, 100, -18, -100, -18), "#e0d8c8", { seed: 6717, w: 2 }) + [-75, -45, -15, 15, 45, 75].map((x, i) => shape(ell(x, -30, 14, 19, 10), "#f2e8d4", { seed: 6718 + i, w: 1.8 })).join(""),
        lid: () => `<ellipse cx="0" cy="3" rx="56" ry="13" fill="#1b1826" opacity="0.35"/>` + shape(ell(0, -6, 52, 14, 14), "#d8dee8", { seed: 6728, w: 2.4 }) + ink(pp(-24, -8, 10, -10), { w: 3, col: "#ffffff" }),
        jar: () => shape(pp(-30, 0, 30, 0, 32, -70, -32, -70), "#c8443a", { seed: 6725, w: 2.2 }) + poly(pp(-32, -70, 32, -70, 32, -86, -32, -86), "#f2c53a", { seed: 6726, w: 2 }) };
      for (const [x, y, k] of [[0.74, 1.0, "milk"], [1.03, 1.0, "melon"], [0.88, 1.21, "pot"], [1.16, 1.21, "jar"], [0.82, 1.43, "eggs"], ...(o.lid ? [[1.025, 1.21, "lid"]] : [])]) { const p = [x, y, z0 - 0.004], dz = toCam(K, p)[2]; if (dz > 0.15) { const c = proj(K, p); if (c) s += g(FI[k](), { x: c[0], y: c[1], sx: K.f3 / dz * 0.001, sy: K.f3 / dz * 0.001 }); } }
      const gp = proj(K, [(x0 + x1) / 2, 1.4, z0 - 0.05]); if (gp) s += glow(gp[0], gp[1], 420 * f, 520 * f, "#fff8e0", 0.45); } }
  // the door: hinged at x0, swings toward -z
  const hp = [x0, 0, z0], U = [Math.cos(a), 0, -Math.sin(a)], dw = x1 - x0, P = [vadd([x0, yd, z0 - 0.002], U, 0), vadd([x0, yd, z0 - 0.002], U, dw), vadd([x0, hgt, z0 - 0.002], U, dw), vadd([x0, hgt, z0 - 0.002], U, 0)], nrm = [Math.sin(a), 0, Math.cos(a)].map((v) => -v);
  const dcol = SG.fridge; s += face3(K, P, lit(LS, dcol, P, nrm), { seed: 6720, w: 2.6 }) + face3(K, [...P].reverse(), lit(LS, "#f4f2ea", P, nrm.map((v) => -v)), { seed: 6721, w: 2.6, nr: nrm.map((v) => -v) });
  if (o.doorSwing ? (f > 0.02 && vdot(nrm.map((v) => -v), vsub(K.C, [x0, yd, z0])) > 0) : f > 0.25) { for (let j = 0; j < 4; j++) { const bp = vadd(vadd([x0, yd + 0.33, z0 - 0.002], U, dw * (0.17 + 0.22 * j)), [-Math.sin(a) * 0, 0, 0], 0), dz = toCam(K, bp)[2]; const c = proj(K, bp); if (c && dz > 0.15) s += g(teaBottle({ T: (c2) => mix(c2, "#fff4d8", 0.15), level: j === 3 ? 0.3 : 1, seed: 6740 + j }), { x: c[0], y: c[1], sx: K.f3 / dz * 0.00055, sy: K.f3 / dz * 0.00055 }); }
    const r0 = vadd([x0, yd + 0.33, z0 - 0.002], U, 0.03), r1 = vadd([x0, yd + 0.33, z0 - 0.002], U, dw - 0.03); s += line3(K, vadd(r0, [0, 0.07, 0], 1), vadd(r1, [0, 0.07, 0], 1), { w: 6, col: "#d8dce0" }); }
  const hd = [vadd([x0, yd + 0.05, z0 - 0.02], U, dw - 0.04), vadd([x0, yd + 0.4, z0 - 0.02], U, dw - 0.04)]; s += line3(K, hd[0], hd[1], { w: 9, col: lit(LS, "#c8c4b8", hd[0], nrm) });
  // drawers
  for (const [ya, yb] of [[0.56, 0.95], [0.06, 0.53]]) { const Q = quad([x0 + 0.01, ya, z0 - 0.003], [1, 0, 0], [0, 1, 0], dw - 0.02, yb - ya); s += F(K, LS, Q, [0, 0, -1], SG.fridge, 6730 + ya * 10, { w: 2.2 }) + line3(K, [x0 + 0.1, yb - 0.04, z0 - 0.008], [x1 - 0.1, yb - 0.04, z0 - 0.008], { w: 7, col: lit(LS, "#c8c4b8", [0.9, yb, z0], [0, 0, -1]) }); }
  const DT = (c) => lit(LS, c, [0.95, 0.75, z0], [0, 0, -1]);
  s += decal(K, [0.95, 0.66, z0 - 0.006], [1, 0, 0], [0, 1, 0], 0.00022, () => familyPhoto({ T: (c) => mix(DT(c), c, 0.62) }));
  s += decal(K, [0.835, 0.7, z0 - 0.006], [1, 0, 0], [0, 1, 0], 0.0002, () => poly(pp(-130, -380, 130, -380, 130, 0, -130, 0), DT("#fbf8ee"), { seed: 6760, w: 2.4 }) + [0, 1, 2, 3, 4, 5, 6].map((j) => ink(pp(-100, -330 + j * 46, -30 + 40 * h2(j, 3), -334 + j * 46, 40 + 50 * h2(j, 4), -328 + j * 46), { w: 5, col: DT("#4a5a8a") })).join("") + g(magnet("fish", DT("#3aa05a")), { x: 0, y: -380, sx: 0.8 }));
  s += decal(K, [1.07, 0.7, z0 - 0.006], [1, 0, 0], [0, 1, 0], 0.0002, () => poly(pp(-140, -360, 140, -360, 140, 0, -140, 0), DT("#fbf8ee"), { seed: 6761, w: 2.4 }) + Array.from({ length: 20 }, (_, j) => `<rect x="${-120 + (j % 5) * 48}" y="${-320 + Math.floor(j / 5) * 76}" width="40" height="60" fill="${DT(["#e86a7a", "#f2c53a", "#7ab04a", "#7ab0e8", "#f0a060"][(j * 3 + Math.floor(j / 5)) % 5])}" stroke="#2a2a40" stroke-width="3"/>`).join("") + g(magnet("flower", DT("#e8504a")), { x: 0, y: -360, sx: 0.8 }));
  for (const [x, y, k, c] of [[0.7, 0.88, "fish", "#3a8ad0"], [1.2, 0.84, "flower", "#f2c53a"], [0.72, 0.3, "note", "#fbf0b8"], [1.17, 0.46, "fish", "#e86a7a"]]) s += decal(K, [x, y, z0 - 0.006], [1, 0, 0], [0, 1, 0], 0.00028, () => magnet(k, DT(c)));
  s += decal(K, [1.0, 0.42, z0 - 0.006], [1, 0, 0], [0, 1, 0], 0.0004, () => crayonDrawing({ T: DT }));
  return s;
}
// a child's crayon drawing: a house, a sun, four stick people holding hands (no letters)
export function crayonDrawing(o = {}) { const T = o.T || ((c) => c); let s = poly(pp(-200, -280, 200, -280, 200, 0, -200, 0), T("#fbfaf2"), { seed: 94700, w: 2.6 });
  s += shape(ell(140, -220, 34, 34, 10), T("#f6c23a"), { seed: 94701, w: 2.4 }) + poly(pp(-170, -40, -170, -150, -110, -200, -50, -150, -50, -40), T("#e8a0a0"), { seed: 94702, w: 3 });
  [[0, "#3a6ad0", 1], [50, "#e04a5a", 1], [95, "#e8a03a", 0.7], [130, "#3aa05a", 0.6]].forEach(([x, c, k], i) => { s += `<circle cx="${x}" cy="${n(-120 + (1 - k) * 60)}" r="${n(16 * k + 6)}" fill="none" stroke="${T(c)}" stroke-width="5"/>` + ink(pp(x, -100 + (1 - k) * 60, x, -40), { w: 5, col: T(c), seed: 94710 + i }) + ink(pp(x - 22, -80 + (1 - k) * 50, x + 22, -80 + (1 - k) * 50), { w: 5, col: T(c), seed: 94720 + i }); });
  return s + ink(pp(-190, -20, 190, -22), { w: 6, col: T("#5ab04a") }); }
// police tape (no letters): yellow with black diagonal bars, sagging between two points (screen-projected)
export function policeTape(K, a, b) { const A = proj(K, a), B = proj(K, b); if (!A || !B) return ""; const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 40], w = 46; const id = uid("tp");
  return `<pattern id="${id}" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(${n(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / PI + 45)})"><rect width="60" height="60" fill="#f2c82a"/><rect width="22" height="60" fill="#1b1826"/></pattern>` + tube([A, m, B], [w, w, w], `url(#${id})`, { w: 4 }); }
SHOTS.S03 = { set: kitchen3, cam: [cam([1.85, 1.3, 2.25], [0.85, 1.12, 3.3], 1250), cam([1.75, 1.28, 2.38], [0.85, 1.12, 3.3], 1250)], o: (u, t) => ({ fridge: 0.62, peel: ramp(t, 0.6, 2.0) }), over: null };
SHOTS.S04 = { set: kitchen3, cam: [cam([0.6, 1.5, 0.95], [-0.08, 0.72, 2.0], 1300), cam([0.55, 1.45, 1.05], [-0.08, 0.72, 2.0], 1300)], o: (u, t) => ({ fridge: 0.62, cups: 1 + Math.min(3, Math.floor(t / 0.55)) }) };
SHOTS.S07 = { set: kitchen3, cam: [cam([1.15, 1.6, 2.78], [2.2, 1.68, 2.86], 1080), cam([1.22, 1.6, 2.78], [2.2, 1.68, 2.86], 1080)], o: (u, t) => ({ amb: [0.42, 0.46, 0.78], calPool: 1, clock: [23, 50], sec: (t * 6) % 60 }) };
SHOTS.S13 = { set: kitchen3, cam: [cam([0.36, 1.2, 3.0], [0.08, 1.0, 3.62], 1450), cam([0.34, 1.18, 3.05], [0.08, 1.0, 3.62], 1450)], o: (u, t) => ({ knifeEmpty: 1, knifePull: ease(ramp(t, 0.4, 1.6)), knifeHand: true, fridge: 0 }) };
SHOTS.S16 = { set: kitchen3, cam: [cam([0.55, 1.35, 1.25], [0.15, 0.72, 1.85], 1300)], o: (u, t) => ({ kit: 1, cups: 4, fridge: 0.62 }) };
SHOTS.S18 = { set: kitchen3, cam: [cam([0.22, 1.25, 1.42], [-0.06, 0.72, 2.05], 1150), cam([0.2, 1.24, 1.46], [-0.06, 0.72, 2.05], 1150)], o: (u, t) => ({ cups: 4, bottles: 4, melon: true, melonOp: ramp(t, (CUE.melon ?? 2.6) - 0.1, (CUE.melon ?? 2.6) + 0.25), kit: 1, kitAt: [0.4, 0.722, 2.3], fridge: 0.62, noFrontChairs: true }) };
SHOTS.S23 = { set: kitchen3, cam: [cam([0.6, 1.45, 1.12], [-0.1, 0.74, 1.95], 2050), cam([0.58, 1.45, 1.16], [-0.1, 0.74, 1.95], 2050)], o: () => ({ day: true, cups: 4, bottles: 4, melon: true, kit: 1, kitAt: [0.42, 0.722, 2.25], fridge: 0, noFrontChairs: true }) };
SHOTS.S24 = { set: kitchen3, cam: [cam([1.5, 2.15, 0.25], [0.0, 0.72, 2.0], 1150), cam([1.35, 2.05, 0.4], [0.0, 0.72, 2.0], 1150)], o: () => ({ day: true, cups: 4, bottles: 4, melon: true, kit: 1, kitAt: [0.42, 0.722, 2.25], tape: [[0.2, 1.75, 0.8], [1.7, 1.45, 0.75]] }) };

// ================================================================ people in sets
// actor(K, S, LS, { who, pos, f: figure options, bias, lo }): a figure card at its feet, lit by the set's light at chest
// height (o.lo = a floor on the light so a figure never sinks into black); a soft contact shadow under the feet
export function actor(K, S, LS, a) { const lo = a.lo ?? 0.3, p = a.pos, T = a.T || toneFn(LS, vadd(p, [0, 1.1, 0]), null, lo);
  // an arm spec with wrW (a world point: a pane edge, a rail) gets its wrist there: the card's own mapping (S, k) turns it into figure mm
  const atWorld = (f, S, k) => { if (!f || !f.arms) return f || {}; const arms = {}; for (const [side, A] of Object.entries(f.arms)) { if (A && typeof A === "object" && A.wrW) { const q = proj(K, A.wrW); arms[side] = q ? { ...A, wr: [(q[0] - S[0]) / k * (a.flip || 1) + (A.wrD?.[0] || 0), (q[1] - S[1]) / k + (A.wrD?.[1] || 0)] } : A; } else arms[side] = A; } return { ...f, arms }; };
  const c = card(K, p, MPP, (S, k) => figure(a.who, { T, ...atWorld(a.f, S, k) }), { minZ: 0.3, flip: a.flip || 1 }); if (!c) return null;
  S.add(p, (a.noContact ? "" : contact(K, p, 0.26, 0.16, 0.4)) + (a.under ? a.under(K) : "") + c.svg, a.bias ?? 0); return c; }   // a.noContact: no floor under the feet (sitting on a wall); a.under(K): his own contact shadows
// a door on a wall: O = bottom hinge corner on the wall plane, U = along the wall (unit), N = into the viewer's room.
// o.ajar 0..1 swings the leaf away from the viewer (into the far room); o.gap = warm light under it (0..1); o.plate =
// a picture plate (train) for the boy's door; o.col
export function door3(K, LS, O, U, N, o = {}) { const w = o.w ?? 0.78, h = o.h ?? 2.0, col = o.col || "#d8c4a0", seed = o.seed ?? 7000; let s = "";
  const at = (u, v, d = 0) => vadd(vadd(vadd(O, U, u), [0, 1, 0], v), N, d);
  // the opening (the far room's dark, or its glow); the frame casing
  s += F(K, LS, [at(0, 0, 0.002), at(w, 0, 0.002), at(w, h, 0.002), at(0, h, 0.002)], N, o.hole || "#141a30", seed, { flat: true, w: 2 });
  for (const [a, b] of [[at(-0.06, 0, 0.003), at(0, h + 0.06, 0.03)], [at(w, 0, 0.003), at(w + 0.06, h + 0.06, 0.03)], [at(-0.06, h, 0.003), at(w + 0.06, h + 0.06, 0.03)]]) s += box(K, LS, [Math.min(a[0], b[0]), a[1], Math.min(a[2], b[2])], [Math.max(a[0], b[0]), b[1], Math.max(a[2], b[2])], SG.trim, seed + 1, { w: 1.8 });
  if (o.glowIn) s += o.glowIn;
  const ang = (o.ajar || 0) * 1.25, Ud = vadd(vnorm(U).map((v) => v * Math.cos(ang)), N, -Math.sin(ang)), Nd = vadd(N.map((v) => v * Math.cos(ang)), vnorm(U), Math.sin(ang));
  const H0 = at(0, 0.01, 0.004), Q = (u, v) => vadd(vadd(H0, Ud, u), [0, 1, 0], v);
  s += F(K, LS, [Q(0, 0), Q(w - 0.01, 0), Q(w - 0.01, h - 0.02), Q(0, h - 0.02)], Nd, col, seed + 2, { w: 2.6, cull: false });
  for (const [v0, v1] of [[0.12, 0.88], [1.06, 1.86]]) s += F(K, LS, [vadd(Q(0.12, v0), Nd, 0.004), vadd(Q(w - 0.13, v0), Nd, 0.004), vadd(Q(w - 0.13, v1), Nd, 0.004), vadd(Q(0.12, v1), Nd, 0.004)], Nd, mix(col, "#ffffff", 0.12), seed + 3 + v0, { w: 1.6, cull: false });
  const kn = vadd(Q(w - 0.08, 0.95), Nd, 0.03), kp = proj(K, kn); if (kp) { const r = K.f3 / Math.max(0.3, toCam(K, kn)[2]) * 0.03; s += shape(ell(kp[0], kp[1], r, r, 10), lit(LS, "#c8a858", kn, Nd), { seed: seed + 5, w: 2.2 }) + glint(kp[0] - r * 0.3, kp[1] - r * 0.3, r * 0.35); }
  if (o.plate) s += decal(K, vadd(Q(w / 2, 1.5), Nd, 0.006), Ud, [0, 1, 0], 0.0004, () => trainPlate({ T: (c) => lit(LS, c, kn, Nd) }));
  if (o.gap > 0.01) { const a = proj(K, at(0.02, 0.006, 0.01)), b = proj(K, at(w - 0.02, 0.006, 0.01)); if (a && b) s += ink([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], { w: 7, col: "#ffc070", taper: 0.02 }) + glow((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) * 0.7 + 40, 60, "#ffb060", 0.55 * o.gap) + pool3(K, at(w / 2, 0.004, 0.25), U, N, 0.45, "#ffb060", 0.4 * o.gap, "screen", null, 0.22); }
  return s; }
// the boy's door plate: a wooden oval with a painted blue train (a picture, no name)
export function trainPlate(o = {}) { const T = o.T || ((c) => c); let s = shape(ell(0, 0, 240, 150, 20), T("#e8c890"), { seed: 95000, w: 3 });
  return s + toyTrain({ T, k: 0.55, y: 60 }) + ink(pp(-180, 70, 180, 70), { w: 5, col: T("#8a6a4a") }); }
// a wooden toy train: engine with a chimney + two wagons on round wheels (red, blue, yellow)
export function toyTrain(o = {}) { const { T = (c) => c, k = 1, y = 0, seed = 95010 } = o; let s = "";
  const car = (x, w, h, c, i) => poly(pp(x - w / 2, y - 40 * k, x + w / 2, y - 40 * k, x + w / 2, y - (40 + h) * k, x - w / 2, y - (40 + h) * k), T(c), { seed: seed + i, w: 3 }) + [-0.3, 0.3].map((d, j) => shape(ell(x + d * w, y - 26 * k, 26 * k, 26 * k, 10), T("#2a2a32"), { seed: seed + 10 + i * 2 + j, w: 2.4 }) + `<circle cx="${n(x + d * w)}" cy="${n(y - 26 * k)}" r="${n(9 * k)}" fill="${T("#e8c860")}"/>`).join("");
  s += car(-210 * k, 150 * k, 110, "#3a6ad0", 0) + poly(pp(-260 * k, y - 150 * k, -200 * k, y - 150 * k, -200 * k, y - 200 * k, -260 * k, y - 200 * k), T("#2a2a32"), { seed: seed + 3, w: 2.4 }) + poly(pp(-150 * k, y - 150 * k, -280 * k, y - 150 * k, -280 * k, y - 110 * k, -150 * k, y - 110 * k), T("#d8433a"), { seed: seed + 4, w: 2.4 });
  s += car(-10 * k, 160 * k, 80, "#d8433a", 1) + car(190 * k, 160 * k, 80, "#f2c53a", 2);
  for (const x of [-120, 90]) s += ink(pp(x * k, y - 60 * k, (x + 40) * k, y - 60 * k), { w: 6 * k + 2, col: T("#5a4a3a") });
  return s; }
// a plug-in night light: a small moon-and-star shade glowing amber (o.on)
export function nightLight(o = {}) { const { T = (c) => c, on = 1 } = o; let s = poly(pp(-60, 0, 60, 0, 60, -120, -60, -120), T("#f4f2ea"), { seed: 95030, w: 3 });
  s += shape(pp(-80, -120, -90, -300, 0, -340, 90, -300, 80, -120), on ? "#ffd890" : T("#e8e0c8"), { seed: 95031, w: 3 }) + shape(pp(-10, -290, 40, -250, 30, -190, -20, -160, 10, -220), on ? "#ffb85a" : T("#d8c8a0"), { seed: 95032, w: 2 });
  return s; }

// ================================================================ SET 2: the upstairs hall (S02, S11, S14)
// 1.2 m wide, 4.2 m long. Left wall x -0.6: the bathroom door open at z 0.3..1.0 (its moonlight spills across the floor
// and up the right wall, where his shadow passes), the stairwell at z 2.3..3.9 behind a banister. Right wall x 0.6: the
// boy's door (plate, slipper, night light under it), the hall clock, the parents' door (warm gap that goes out in S14).
// Back wall: a small high window. Light states: night (moon + door gaps), the gap out (S14), the hall lamp dimming (S11).
export const HALL = { x0: -0.6, x1: 0.6, z0: 0, z1: 4.2, h: 2.4 };
export function hallLights(o = {}) { return { amb: [0.2, 0.25, 0.54], moon: { dir: vnorm([1, 0.4, 0.35]), col: [0.12, 0.14, 0.24], k: 1 }, pts: [{ pos: [0.5, 0.2, 3.0], col: [1.0, 0.7, 0.4], R: 0.6, k: 0.6 * (o.gap ?? 1) }, { pos: [0.4, 0.15, 1.6], col: [1.0, 0.62, 0.36], R: 0.5, k: 0.45 * (o.flick ?? 1) }, { pos: [-0.5, 1.2, 0.65], col: [0.36, 0.48, 0.9], R: 0.9, k: 0.7 }] }; }
export function hall3(K, t = 0, o = {}) {
  const LS = hallLights(o), R = HALL, S = bin(K); let s = `<rect width="1080" height="1920" fill="#141a34"/>` + shell(K, LS, R, { floor: SG.floorD });
  // bathroom doorway (open): its blue-lit inside; the moon spill on the floor + right wall
  s += F(K, LS, [[R.x0 + 0.002, 0, 0.3], [R.x0 + 0.002, 0, 1.0], [R.x0 + 0.002, 2.0, 1.0], [R.x0 + 0.002, 2.0, 0.3]], [1, 0, 0], "#3a4a80", 7100, { flat: true });
  s += patch(K, [[R.x0, 0.003, 0.3], [R.x0, 0.003, 1.0], [R.x1, 0.003, 1.5], [R.x1, 0.003, 0.7]], SG.moon, 0.35, 4) + patch(K, [[R.x1 - 0.003, 0, 0.7], [R.x1 - 0.003, 0, 1.5], [R.x1 - 0.003, 1.7, 2.1], [R.x1 - 0.003, 1.7, 1.2]], SG.moon, 0.2, 16);
  // HIS shadow on the right wall (S02): a blurred long silhouette sliding toward the stairs (o.shadow = its z)
  if (o.shadow != null) { const z = o.shadow; s += `<g filter="url(#sgb2)" opacity="0.62">${decal(K, [R.x1 - 0.004, -0.05, z], [0, 0, -1.25], [0, 1.1, 0], 0.001, () => figure("man", { view: 1, pose: "walk", walk: (t * 0.9) % 1, t, T: () => "#1a1a3e" }))}</g>`; }
  // stairwell + banister
  s += F(K, LS, [[R.x0, 0.002, 2.3], [-0.12, 0.002, 2.3], [-0.12, 0.002, 3.9], [R.x0, 0.002, 3.9]], [0, 1, 0], "#0e1228", 7110, { flat: true });
  for (let z = 2.3; z <= 3.91; z += 0.2) S.add([-0.1, 0.45, z], box(K, LS, [-0.12, 0, z - 0.015], [-0.09, 0.85, z + 0.015], SG.rail, 7120 + z * 10, { w: 1.6 }), 0.05);
  S.add([-0.1, 0.88, 3.1], box(K, LS, [-0.14, 0.84, 2.28], [-0.07, 0.9, 3.92], SG.rail, 7130, { w: 2 }), 0.0);
  S.add([-0.1, 0.5, 2.3], box(K, LS, [-0.15, 0, 2.24], [-0.06, 1.0, 2.33], "#9a6c44", 7131, { w: 2 }), -0.02);
  // right wall: the boy's door (ajar in S11: night light glow from inside), the clock, the parents' door
  s += door3(K, LS, [R.x1 - 0.001, 0, 1.17], [0, 0, 1], [-1, 0, 0], { plate: true, ajar: o.ajar || 0, gap: 0.5, hole: "#3a2a28", seed: 7200, glowIn: o.ajar ? boyRoomThrough(K, t, o) : "" });
  if (o.ajar) s += pool3(K, [0.35, 0.004, 1.75], [1, 0, 0], [0, 0, 1], 0.55, "#ffb060", 0.5 * (o.flick ?? 1));
  s += decal(K, [R.x1 - 0.004, 1.62, 2.25], [0, 0, -1], [0, 1, 0], 0.00072, () => tintG(wallClock({ hm: o.clock || [0, 5], sec: o.sec }), lightAt(LS, [R.x1, 1.6, 2.25], [-1, 0, 0]).map((v) => Math.max(v, 0.42))));
  s += door3(K, LS, [R.x1 - 0.001, 0, 3.35], [0, 0, -1], [-1, 0, 0], { gap: o.gap ?? 1, seed: 7300 });
  // back wall: small high window with the moon; the slipper by the boy's door
  { const zb = R.z1 - 0.003, q = P3(K, [[-0.3, 1.5, zb], [0.3, 1.5, zb], [0.3, 2.0, zb], [-0.3, 2.0, zb]]); if (q) { s += poly(q, "#3e5aa0", { seed: 7400, w: 2.4 }) + (proj(K, [0, 1.75, zb]) ? glow(...proj(K, [0, 1.75, zb]), 120, 120, "#cfe0ff", 0.5) : ""); for (const [a, b] of [[[-0.34, 1.46, zb - 0.02], [0.34, 1.5, zb]], [[-0.34, 2.0, zb - 0.02], [0.34, 2.04, zb]], [[-0.34, 1.5, zb - 0.02], [-0.3, 2.0, zb]], [[0.3, 1.5, zb - 0.02], [0.34, 2.0, zb]], [[-0.015, 1.5, zb - 0.015], [0.015, 2.0, zb]]]) s += box(K, LS, a, b, "#d8dce0", 7401, { w: 1.6 }); const cq = P3(K, [[-0.33, 2.03, zb - 0.03], [-0.12, 2.03, zb - 0.03], [-0.16, 1.4, zb - 0.03], [-0.34, 1.38, zb - 0.03]]); if (cq) s += shape(cq, lit(LS, "#c8b8d8", [0, 1.7, zb], [0, 0, -1]), { seed: 7402, w: 2.4 }) + line3(K, [-0.25, 2.0, zb - 0.035], [-0.27, 1.42, zb - 0.035], { w: 2, col: "#8a7aa0", op: 0.7 }); } }
  S.add([0.42, 0.02, 1.25], decal(K, [0.42, 0.004, 1.32], [1, 0, 0.3], [-0.3, 0, 1], 0.0005, () => slipper({ T: (c) => lit(LS, c, [0.4, 0.1, 1.2], [0, 1, 0]) })), 0.1);
  // Sol r1 #18 (S13 insert): the sashimi knife that broke, the blade tip and the handle with its stump lying apart on the dark hall floor (no blood)
  if (o.knifeBits) { const T = (c, p) => lit(LS, c, p, [0, 1, 0]), pH = [0.05, 0.004, 1.0], pT = [-0.28, 0.004, 1.32];
    const handle = () => `<ellipse cx="90" cy="30" rx="150" ry="16" fill="#05071a" opacity="0.5"/>` + poly(pp(0, -15, 126, -15, 126, 15, 0, 15), T("#6a4a30", pH), { seed: 8300, w: 3 }) + ink(pp(8, -4, 120, -4), { w: 3, col: T("#8a6a48", pH) }) + poly(pp(126, -16, 148, -16, 148, 16, 126, 16), T("#2a2420", pH), { seed: 8301, w: 3 })
      + poly(pp(148, -13, 226, -13, 233, -5, 222, 1, 231, 8, 224, 13, 148, 13), T("#c8ced6", pH), { seed: 8302, w: 3 }) + ink(pp(150, -9, 222, -9), { w: 4, col: "#ffffff", op: 0.8 }) + `<circle cx="48" cy="0" r="4" fill="${T("#c8ccd4", pH)}" stroke="#1b1826" stroke-width="1.5"/>`;
    const tip = () => `<ellipse cx="80" cy="22" rx="86" ry="11" fill="#05071a" opacity="0.5"/>` + poly(pp(0, -14, 118, -12, 156, -2, 118, 12, 0, 14, 5, 6, -6, 0, 4, -7), T("#d2d8e0", pT), { seed: 8303, w: 3 }) + ink(pp(8, -9, 128, -7), { w: 4, col: "#ffffff", op: 0.85 }) + ink(pp(6, 9, 116, 8), { w: 2.5, col: "#9aa2ae", op: 0.9 });
    const place = (pc, ang, build) => { const a = ang * PI / 180; return decal(K, pc, [Math.cos(a), 0, Math.sin(a)], [-Math.sin(a), 0, Math.cos(a)], 0.0013, build); };
    s += place(pH, 20, handle) + place(pT, -32, tip) + "";
    const g1 = proj(K, [pT[0] + 0.12, 0.01, pT[2] - 0.05]); if (g1) s += glint(g1[0], g1[1], 9); }
  s += S.out();
  return s; }
// a kid's slipper (top view): blue with a yellow star, lying a bit crooked
export function slipper(o = {}) { const T = o.T || ((c) => c); return shape(pp(-70, -160, 0, -190, 70, -160, 80, 100, 40, 160, -40, 160, -80, 100), T("#4a7ad0"), { seed: 95040, w: 3 }) + shape(pp(-74, -60, 74, -60, 70, 40, -70, 40), T("#6a96e8"), { seed: 95041, w: 2.4 }) + shape(pp(0, -40, 12, -12, 40, -10, 18, 8, 26, 34, 0, 18, -26, 34, -18, 8, -40, -10, -12, -12), T("#f6d040"), { seed: 95042, w: 2 }); }
// the boy's room seen THROUGH his door gap (S11): drawn with the same camera, clipped to the opening. No child: the
// futon's edge with its quilt turned back, the night light's warm pool, the toy train on the tatami, a pillow
function boyRoomThrough(K, t, o) { const LS = { amb: [0.2, 0.22, 0.46], moon: { dir: [0, 1, 0], col: [0, 0, 0], k: 0 }, pts: [{ pos: [1.15, 0.25, 2.5], col: [1.0, 0.66, 0.36], R: 0.9, k: 1.4 }] };
  const R = { x0: 0.6, x1: 3.2, z0: 0.6, z1: 3.4, h: 2.4 }, S = bin(K), Q = P3(K, [[0.6, 0, 1.95], [0.6, 0, 1.17], [0.6, 2.0, 1.17], [0.6, 2.0, 1.95]]); if (!Q) return ""; const id = uid("br");
  let s = shell(K, LS, R, { floor: "tatami", cols: { left: SG.wall } });
  s += pools(K, R, { pos: [1.15, 0.25, 2.5] }, { col: "#f0a060", r: 1.2, op: 0.8 });
  S.add([1.15, 0.1, 2.5], card(K, [1.15, 0, 2.48], 0.0008, () => nightLight({ on: 1 }), { minZ: 0.2 })?.svg || "", 0);
  S.add([2.0, 0.1, 2.0], box(K, LS, [1.4, 0, 1.6], [3.2, 0.1, 2.8], "#e8eef4", 7500, { w: 2.4 }) + F(K, LS, [[1.6, 0.104, 1.6], [3.2, 0.104, 1.6], [3.2, 0.14, 2.8], [1.6, 0.14, 2.8]], [0, 1, 0], "#5a8ad8", 7501) + F(K, LS, [[1.4, 0.105, 1.65], [1.6, 0.105, 1.65], [1.6, 0.18, 2.75], [1.4, 0.18, 2.75]], [0, 1, 0], "#e8d8a0", 7502), 0.1);
  for (let i = 0; i < 5; i++) s += "";
  S.add([0.95, 0.01, 2.05], card(K, [0.95, 0, 2.0], 0.0008, () => toyTrain({ T: (c) => lit(LS, c, [0.95, 0.2, 2.0], [0, 1, 0]) }), { minZ: 0.2 })?.svg || "", -0.1);
  s += S.out();
  return `<clipPath id="${id}"><path d="${pth(Q)}Z"/></clipPath><g clip-path="url(#${id})">${s}</g>`; }

// ================================================================ the stairs (S05, S12, S15): ground hall y 0 to the upstairs landing y 2.7
// straight flight x -0.45..0.45 rising along +z from z 0.6 to 3.68 (14 steps), handrail on the right wall, the newel post
// at the bottom right; the landing z 3.68..5.0 with the two closed doors on its back wall and a small moon window;
// the warm kitchen spill on the bottom steps from behind the camera (o.kitchen), cold moon at the top
export const STAIR = { n: 14, rise: 2.7 / 14, run: 0.22, z0: 0.6, x0: -0.48, x1: 0.48 };
export function stairLights(o = {}) { return { amb: [0.21, 0.26, 0.55], moon: { dir: vnorm([-0.5, 0.6, -1]), col: [0.12, 0.14, 0.24], k: 1 }, pts: [{ pos: [0.2, 1.4, -0.6], col: [1.0, 0.68, 0.38], R: 1.3, k: o.kitchen ?? 1.0 }, { pos: [0.0, 3.6, 4.6], col: [0.32, 0.44, 0.92], R: 1.2, k: 0.8 }] }; }
export function stairs3(K, t = 0, o = {}) {
  const LS = stairLights(o), R = STAIR, S = bin(K), top = R.z0 + R.n * R.run; let s = `<rect width="1080" height="1920" fill="#141a34"/>`;
  s += F(K, LS, [[R.x0, 0, -1], [R.x0, 0, 5], [R.x0, 5.2, 5], [R.x0, 5.2, -1]], [1, 0, 0], SG.wall, 7600) + F(K, LS, [[R.x1, 0, 5], [R.x1, 0, -1], [R.x1, 5.2, -1], [R.x1, 5.2, 5]], [-1, 0, 0], SG.wallB, 7601);
  s += F(K, LS, [[R.x0, 0, -1], [R.x1, 0, -1], [R.x1, 0, R.z0], [R.x0, 0, R.z0]], [0, 1, 0], SG.floorD, 7602);
  s += F(K, LS, [[R.x0, 5.2, -1], [R.x1, 5.2, -1], [R.x1, 5.2, 5], [R.x0, 5.2, 5]], [0, -1, 0], SG.ceil, 7603);
  // Sol r1 #15 (S12): the long shadow of the stair rail slides along both walls (parallel to the flight, below the rail on the right wall) as the father runs
  if (o.railShadow != null) { const tq = o.railShadow, sway = 0.09 * Math.sin(tq * 20.9) + 0.3 * tq, y0 = (z, b) => b + sway + (z - R.z0) * R.rise / R.run, z0_ = -0.3, z1_ = top + 0.3;
    for (const [xw, b, hh_] of [[R.x1 - 0.004, 0.42, 0.075], [R.x0 + 0.004, 0.62, 0.1]]) s += shade3(K, [[xw, y0(z0_, b) - hh_, z0_], [xw, y0(z1_, b) - hh_, z1_], [xw, y0(z1_, b) + hh_, z1_], [xw, y0(z0_, b) + hh_, z0_]], 0.7, 4);
    for (const z of [1.0, 2.0, 3.0]) s += shade3(K, [[R.x1 - 0.004, y0(z, 0.42) - 0.07, z - 0.02], [R.x1 - 0.004, y0(z, 0.42) - 0.4, z - 0.02], [R.x1 - 0.004, y0(z, 0.42) - 0.4, z + 0.02], [R.x1 - 0.004, y0(z, 0.42) - 0.07, z + 0.02]], 0.6, 4); }
  // landing + its back wall with the two closed doors + a moon window
  s += F(K, LS, [[R.x0, 2.7, top], [R.x1, 2.7, top], [R.x1, 2.7, 5], [R.x0, 2.7, 5]], [0, 1, 0], SG.floorD, 7604) + F(K, LS, [[R.x0, 2.7, 4.999], [R.x1, 2.7, 4.999], [R.x1, 5.2, 4.999], [R.x0, 5.2, 4.999]], [0, 0, -1], SG.wall, 7605);
  s += door3(K, LS, [-0.42, 2.7, 4.998], [1, 0, 0], [0, 0, -1], { w: 0.72, h: 1.95, seed: 7610, gap: o.gapL ?? 0.6, plate: true }) + door3(K, LS, [R.x1 - 0.002, 2.7, 4.7], [0, 0, -1], [-1, 0, 0], { w: 0.72, h: 1.95, seed: 7620, gap: o.gapR ?? 0 });
  { const q = P3(K, [[R.x0 + 0.002, 4.2, 4.2], [R.x0 + 0.002, 4.2, 4.7], [R.x0 + 0.002, 4.8, 4.7], [R.x0 + 0.002, 4.8, 4.2]]); if (q) { s += poly(q, "#3e5aa0", { seed: 7630, w: 2.2 }); for (const [a, b] of [[[R.x0, 4.17, 4.17], [R.x0 + 0.04, 4.2, 4.73]], [[R.x0, 4.8, 4.17], [R.x0 + 0.04, 4.83, 4.73]], [[R.x0, 4.2, 4.17], [R.x0 + 0.04, 4.8, 4.2]], [[R.x0, 4.2, 4.7], [R.x0 + 0.04, 4.8, 4.73]], [[R.x0, 4.2, 4.435], [R.x0 + 0.03, 4.8, 4.465]]]) s += box(K, LS, a, b, "#d8dce0", 7631, { w: 1.6 }); } }
  // the steps (treads + risers), far ones first; the warm spill fading up the flight
  for (let i = R.n - 1; i >= 0; i--) { const y = i * R.rise, z = R.z0 + i * R.run; S.add([0, y, z], F(K, LS, [[R.x0, y, z], [R.x1, y, z], [R.x1, y + R.rise, z], [R.x0, y + R.rise, z]], [0, 0, -1], "#e8dcc4", 7700 + i, { w: 2 }) + F(K, LS, [[R.x0, y + R.rise, z - 0.02], [R.x1, y + R.rise, z - 0.02], [R.x1, y + R.rise, z + R.run], [R.x0, y + R.rise, z + R.run]], [0, 1, 0], SG.floor, 7730 + i, { w: 2 }), 0); }
  s += S.out(); const S2 = bin(K);
  if (toCam(K, [0, 0.4, R.z0 + 0.3])[2] > 0.6) s += pool3(K, [0, 0.4, R.z0 + 0.3], [1, 0, 0], [0, 0.5, 0.86], 0.9, "#ffa850", 0.45 * (o.kitchen ?? 1));
  // the handrail on the right wall (brackets), the newel post + rail at the bottom
  const rail = (z) => [R.x1 - 0.06, 0.88 + Math.max(0, (z - R.z0)) * R.rise / R.run, z];
  if (!o.railHand && !o.railClip) S2.add(rail(2), tube3(K, [rail(R.z0 - 0.1 + 0.0), rail(top)].map((p, i) => i ? p : [p[0], 1.12, 0.46]), 0.025, lit(LS, SG.rail, rail(1.5), [-1, 0.3, -0.3]), 7800), -0.3);
  if (o.railClip) {   // Sol r1 #8 (S05): the rail is clipped at a near depth instead of vanishing whole when its start passes the camera; width follows depth
    let a = [R.x1 - 0.06, 1.12, 0.46], b = rail(top); const da = toCam(K, a)[2], db = toCam(K, b)[2], NZ = 0.35, mixp = (u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    if (da < NZ && db >= NZ) a = mixp((NZ - da) / (db - da)); else if (db < NZ && da >= NZ) b = mixp((NZ - da) / (db - da));
    const qa = proj(K, a), qb = proj(K, b); if (qa && qb && toCam(K, a)[2] >= NZ - 1e-6 && toCam(K, b)[2] >= NZ - 1e-6) S2.add(rail(2), tube([qa, qb], [a, b].map((q) => clamp(0.05 * K.f3 / toCam(K, q)[2], 6, 150)), lit(LS, SG.rail, rail(1.5), [-1, 0.3, -0.3]), { seed: 7800, w: 2.6 }), -0.3);
  }
  for (const z of [1.0, 2.0, 3.0]) if (toCam(K, rail(z))[2] > 0.6) S2.add(rail(z), box(K, LS, [rail(z)[0] - 0.005, rail(z)[1] - 0.05, z - 0.012], [R.x1, rail(z)[1] - 0.025, z + 0.012], "#b8bcc4", 7805, { w: 1.6 }) + box(K, LS, [R.x1 - 0.012, rail(z)[1] - 0.08, z - 0.03], [R.x1, rail(z)[1], z + 0.03], "#b8bcc4", 7806, { w: 1.6 }), -0.2);
  [[1.3, 1.45, "#e8a0a0"], [2.2, 2.25, "#8ab0e0"], [3.1, 3.05, "#f2c53a"]].forEach(([z, y, c], i) => { s += decal(K, [R.x0 + 0.004, y, z], [0, 0, -1], [0, 1, 0], 0.0006, () => poly(pp(-180, -280, 180, -280, 180, 0, -180, 0), lit(LS, "#7a5232", [R.x0, y, z], [1, 0, 0]), { seed: 7900 + i, w: 3 }) + poly(pp(-150, -250, 150, -250, 150, -30, -150, -30), lit(LS, c, [R.x0, y, z], [1, 0, 0]), { seed: 7905 + i, w: 2 }) + shape(ell(0, -150, 50, 60, 12), lit(LS, "#f2caa8", [R.x0, y, z], [1, 0, 0]), { seed: 7910 + i, w: 2 })); });
  if (o.toy) { const tp = [-0.2, STAIR.rise * 3 + 0.002, STAIR.z0 + 2.5 * STAIR.run]; S2.add(tp, card(K, tp, 0.00042, () => toyTrain({ T: (c) => lit(LS, c, tp, [0, 1, 0]) }), { minZ: 0.2 })?.svg || "", -0.1); }
  if (toCam(K, [0.41, 0.6, 0.47])[2] > 0.35) S2.add([0.4, 0.6, 0.45], box(K, LS, [0.36, 0, 0.41], [0.46, 1.1, 0.51], "#8a5e38", 7810, { w: 2.2 }) + box(K, LS, [0.34, 1.1, 0.39], [0.48, 1.15, 0.53], "#7a5232", 7811, { w: 2 }), -0.1);
  for (const a of o.actors || []) actor(K, S2, LS, a);
  if (o.fist) { const p = o.fist.p, sq = 0.5 + 0.5 * Math.sin(o.fist.t * 3.2), e = [p[0] - 0.08, p[1] + 0.06, p[2] - 0.3], el = proj(K, e), wp = proj(K, p);
    let f = pool3(K, [0, 1.05, 0.98], [1, 0, 0], [0, 0.4, 0.92], 0.55, "#ffa850", 0.35);
    // Sol r1 #21: the forearm rises from the bottom edge (shoulder out of the crop, the elbow low, off screen) to the clenched fist; the
    // wrist turns it palm-up (0.25-0.65 s) and it flinches back once (a small recoil, 0.65-0.9 s): across the palm a dark slit in the
    // glove, no blood (no gore)
    if (wp) { const tt = o.fist.t, turn = ease(ramp(tt, 0.25, 0.65)), rc = Math.sin(PI * ramp(tt, 0.65, 0.9)), R = [0.86 * 1080, 1920 + 170];
      let dx = wp[0] - R[0], dy = wp[1] - R[1]; const L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, w = [wp[0] - ux * 36 * rc, wp[1] - uy * 36 * rc + 10 * rc], ang = Math.atan2(w[0] - R[0], -(w[1] - R[1])) * 180 / PI + 6 * rc;
      const sl = lit(LS, SG.coat, p, [-0.6, 0.3, -0.6]), gl = lit(LS, mix(SG.glove, "#5a5468", 0.3), p, [-0.6, 0.3, -0.6]), k = 1.32 + 0.03 * sq, sx = Math.cos(PI * turn), palmUp = sx < 0;
      f += tube([R, w], [300, 212], sl, { seed: 7820, w: 4 }) + tube([[w[0] - ux * 70, w[1] - uy * 70], [w[0] + ux * 6, w[1] + uy * 6]], [224, 214], mix(sl, "#ffffff", 0.06), { seed: 7821, w: 3 });   // the sleeve tapering to the cuff band
      f += `<g transform="translate(${n(w[0])},${n(w[1])}) rotate(${n(ang)}) scale(${n(k * (palmUp ? -1 : 1) * Math.max(0.28, abs(sx)) * 1000) / 1000},${n(k * 1000) / 1000})">${handShape(palmUp ? "relax" : "grip", gl, { glove: palmUp ? null : mix(gl, "#ffffff", 0.25) })}` +
        (palmUp ? `<path d="M-60,-70 Q-6,-92 54,-128" fill="none" stroke="#0e0a12" stroke-width="9" stroke-linecap="round" opacity="${n(clamp(-sx * 2, 0, 1) * 100) / 100}"/><path d="M-56,-62 Q-4,-84 52,-118" fill="none" stroke="${mix(gl, "#ffffff", 0.3)}" stroke-width="3" stroke-linecap="round" opacity="${n(clamp(-sx * 2, 0, 1) * 70) / 100}"/>` : "") + `</g>`; }
    S2.add(p, f, -0.6); }
  if (o.railHand) { const p = rail(o.railHand.z), wp = proj(K, [p[0], p[1] + 0.02, p[2]]), r0 = rail(o.railHand.z - 0.75), r1 = rail(top), q0 = proj(K, r0), q1 = proj(K, r1), rc = lit(LS, SG.rail, p, [-1, 0.3, -0.3]);
    const railSeg = q0 && q1 ? tube([q0, wp, q1], [r0, p, r1].map((q) => clamp(0.05 * K.f3 / toCam(K, q)[2], 40, 66)), rc, { seed: 7809, w: 3 }) + ink([q0, q1].map((q, i) => [q[0], q[1] - (i ? 0.012 * K.f3 / toCam(K, r1)[2] : 0.012 * K.f3 / toCam(K, r0)[2])]), { w: 4, col: mix(rc, "#ffffff", 0.35), seed: 7810 }) : "";
    // Sol r1 #16: the fist CLOSED ROUND the rail ('hold', the rail is its bar): the arm comes from the top edge square to the rail on
    // screen, the wrist set back so the bar lands on the rail point
    if (wp && q0 && q1) { const rl = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1; let nx = -(q1[1] - q0[1]) / rl, ny = (q1[0] - q0[0]) / rl; if (ny > 0) { nx = -nx; ny = -ny; }
      const tU = (-170 - wp[1]) / ny, rx = wp[0] + nx * tU, d = clamp(0.05 * K.f3 / toCam(K, p)[2], 40, 66), k = 1.0, wr = [wp[0] - nx * 120 * k, wp[1] - ny * 120 * k];
      S2.add(p, railSeg + attachedArm({ root: { x: rx, y: -170 }, hand: { x: wr[0], y: wr[1] }, pose: "hold", bar: { d, fill: rc }, sleeve: lit(LS, WHO.father.coat, p, [-1, 0, -0.3]), skin: lit(LS, SG.skin, p, [-1, 0, -0.3]), scale: k }), -0.4); } }
  if (o.hand) { const p = rail(o.hand.z), a = proj(K, rail(o.hand.z - 0.3)), b = proj(K, rail(o.hand.z + 0.3)); S2.add(p, hand3(K, [p[0] - 0.01, p[1] - 0.12, p[2]], "hold", lit(LS, SG.skin, p, [-1, 0, -0.3]), { mpp: 0.0008, r: a && b ? Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / PI : 0, d: 50 }), -0.35); }
  return s + S2.out() + (o.over ? o.over(K, LS) : ""); }
// a lone hand card (the simple hand) at a world point, rotated (deg) on screen; fill = skin or glove
export function hand3(K, p, pose, fill, o = {}) { const c = card(K, p, o.mpp ?? 0.00052, () => handShape(pose, fill, { d: o.d ?? 44, bar: o.bar }), { minZ: 0.2, r: o.r || 0, flip: o.flip || 1 }); return c ? c.svg : ""; }
// --- shots: the house that night (S02-S05, S11-S16)
const MANF = { peel: { view: -0.45, back: true, rim: 1, arms: { L: { wr: [-40, -1060], pose: "hold", d: 70, bar: "#f6efe0", bend: 1, front: true }, R: { wr: [90, -1110], pose: "pinch", bend: -1, front: true } } } };
SHOTS.S02 = { set: hall3, cam: [cam([-0.38, 0.32, 0.25], [0.6, 0.85, 2.4], 1050), cam([-0.36, 0.32, 0.4], [0.6, 0.85, 2.5], 1050)], o: (u, t) => ({ shadow: 0.9 + 1.5 * ramp(t, 0, 1.4), gap: 1, clock: [23, 52] }) };
SHOTS.S03 = { set: kitchen3, cam: [cam([0.75, 1.5, 1.35], [1.15, 1.08, 3.2], 1150), cam([1.0, 1.42, 2.0], [1.3, 1.15, 3.1], 1150)], o: (u, t) => ({ fridge: 0.62 * ease(ramp(t, 0, 0.9)), doorSwing: true, lid: true, amb: [0.11, 0.15, 0.37], actors: [{ who: "man", pos: [1.5, 0, 3.0], f: { view: -0.62, t, rim: -1, lean: 6, head: { nod: 15, turn: -0.15 }, arms: { R: { wr: [-180 + 60 * ramp(t, 0.5, 2.0), -1290], pose: "pinch", bend: 1, front: true, prop: (W, a, T) => { const cr = ease(ramp(t, (CUE.ate ?? 2) - 0.25, (CUE.ate ?? 2) + 0.1)); return cr < 0.02 ? "" : g(woodSpoon({ T }), { x: W[0] - 4, y: W[1] - 60, r: -48, sx: 0.9 * cr, sy: 0.9 * cr }); } }, L: { wr: [-380, -1090], pose: "relax", sx: 0.5, bend: -1, front: true, propOver: true, prop: (W, a, T) => { const r = a * PI / 180, dx = Math.sin(r), dy = -Math.cos(r); const cr = ease(ramp(t, (CUE.ate ?? 2) - 0.25, (CUE.ate ?? 2) + 0.1)); return cr < 0.02 ? "" : g(iceCup({ T, lid: 0 }), { x: W[0] + dx * 70, y: W[1] + dy * 70 - 26 + (1 - cr) * 120, sx: 0.95 * (0.6 + 0.4 * cr), sy: 0.95 * (0.6 + 0.4 * cr) }); } } } }, lo: 0.36 }] }) };   // Sol r1 #3: both upper arms hang from the shoulders, elbows at the waist; the cup ON the flat far hand, the spoon hand raised from its own elbow
SHOTS.S04 = { set: kitchen3, cam: [cam([-0.05, 1.07, 1.22], [-0.16, 0.74, 1.84], 1250), cam([-0.05, 1.06, 1.26], [-0.16, 0.74, 1.84], 1250)], o: (u, t) => ({ fridge: 0.62, noFrontChairs: true, cups: 1 + Math.min(3, Math.floor(t / 0.55)), ots: { t } }) };
SHOTS.S05 = { set: stairs3, cam: [cam([0.38, 0.95, -0.7], [-0.15, 2.1, 3.0], 1100), cam([0.3, 2.0, 0.5], [-0.1, 3.5, 4.9], 1100)], o: () => ({ kitchen: 1, gapL: 0, gapR: 0, toy: true, railClip: true }) };
// Sol r1 #15: the light under the boy's door flickers once (t 1.5-1.8 s), the creak cue follows at 2.35 s (sg-mix.mjs)
SHOTS.S11 = { set: hall3, cam: [cam([-0.05, 0.72, 0.95], [1.0, 0.25, 1.95], 950), cam([-0.02, 0.7, 1.0], [1.0, 0.25, 1.95], 950)], o: (u, t) => ({ ajar: 0.75, gap: 1, flick: 1 - 0.8 * Math.sin(PI * ramp(t, 1.5, 1.8)) }) };
//S12  moved
// Sol r1 #18: the S13 insert, 1.0 s on "the killer's own knife broke": the two broken halves of his sashimi knife on the hall floor (low, dark, no blood)
SHOTS.S13b = { set: hall3, cam: [cam([0.42, 0.46, 0.38], [0.0, 0.0, 1.16], 1200), cam([0.38, 0.42, 0.44], [0.0, 0.0, 1.16], 1200)], o: (u, t) => ({ knifeBits: true, ajar: 0 }) };
SHOTS.S14 = { set: hall3, cam: [cam([-0.1, 1.15, 1.55], [0.6, 1.02, 2.75], 1050), cam([-0.05, 1.15, 1.62], [0.6, 1.02, 2.75], 1050)], o: (u, t) => ({ clock: [0, 5], sec: (t * 6) % 60, gap: 1 - ramp(t, 1.0, 1.15) }) };
SHOTS.S15 = { set: stairs3, cam: [cam([-0.25, 0.95, -0.25], [0.3, 0.92, 0.75], 1300), cam([-0.22, 0.95, -0.15], [0.3, 0.92, 0.75], 1300)], o: (u, t) => ({ fist: { p: [0.24, 0.86, 0.38], t } }) };
SHOTS.S16 = { set: kitchen3, cam: [cam([0.06, 1.25, 1.72], [0.05, 0.72, 2.08], 1150), cam([0.06, 1.24, 1.75], [0.05, 0.72, 2.08], 1150)], o: (u, t) => ({ amb: [0.42, 0.46, 0.76], kit: Math.max(0.001, ease(ramp(t, 0.2, 0.7))), kitAt: [-0.2, 0.722, 2.24], fridge: 0.62, noFrontChairs: true, bandage: { t } }) };   // Sol r1 #22: the kit opens first, then the wrap

// ================================================================ SET 4: the study (S19, S20 = the HELD moment)
// 2.8 x 3.0 m, h 2.4. Back wall z 3.0: the desk (x -0.7..0.7, top 0.72) with the beige CRT, the tower, the modem with its
// green lights, the keyboard; the desk lamp (off); the blind window to the left (moon stripes); the bookshelf on the right
// wall; the clock above the desk (1:18 -> 1:23); a child's drawing pinned beside it. The swivel chair, empty, turned.
// Light states: dark (o.screen 0: the moon through the blind only) and screen on (o.screen 1: the cold-blue glow pool on
// the desk, the chair back, the floor; the room's ambient lifted a little).
export const STUDY = { x0: -1.4, x1: 1.4, z0: 0, z1: 3.0, h: 2.4 };
export function studyLights(o = {}) { const sc = o.screen ?? 1; return { amb: [0.27, 0.32, 0.64], moon: { dir: vnorm([-0.8, 0.45, -0.6]), col: [0.14, 0.16, 0.28], k: 1 }, pts: [{ pos: [0.0, 0.95, 2.35], col: [0.4, 0.7, 0.95], R: 0.6, k: 0.85 * sc }] }; }
export function crtScreen(o = {}) { const { T = (c) => c, on = 1, win = 1 } = o; // teal desktop, a cream window, a grey bar; no text
  if (!on) return poly(pp(-300, -230, 300, -230, 300, 230, -300, 230), T("#2a3440"), { seed: 96000, w: 2 });
  let s = `<rect x="-300" y="-230" width="600" height="460" rx="30" fill="#3ab0b0"/><rect x="-300" y="200" width="600" height="30" fill="#c8c8c0"/><rect x="-292" y="204" width="80" height="22" fill="#e8e8e0" stroke="#6a6a6a" stroke-width="3"/>`;
  for (let i = 0; i < 4; i++) s += `<rect x="-276" y="${-200 + i * 80}" width="44" height="40" fill="${["#f2d860", "#e8e8f0", "#7ab0e8", "#f0a060"][i]}" stroke="#2a3a40" stroke-width="3"/>`;
  if (win && o.net) {   // Sol r1 #26: a connect dialog (no words): globe, a blue connect button (power glyph), then a progress bar, then a green dot (grey when it drops); a mouse arrow does the click
    const N = o.net, dot = N.dot || 0, press = N.press || 0, prog = N.prog || 0, showBtn = prog <= 0 && dot === 0;
    s += `<rect x="-160" y="-170" width="380" height="300" fill="#f4f0e2" stroke="#2a2a40" stroke-width="5"/><rect x="-160" y="-170" width="380" height="36" fill="#2a3a9a"/><rect x="190" y="-164" width="24" height="24" fill="#d8d4c8" stroke="#10104a" stroke-width="3"/>`
      + `<circle cx="30" cy="-62" r="52" fill="#9ac8e8" stroke="#2a2a40" stroke-width="5"/><ellipse cx="30" cy="-62" rx="22" ry="52" fill="none" stroke="#2a2a40" stroke-width="3"/><path d="M-22,-62 H82 M-14,-92 H74 M-14,-32 H74" stroke="#2a2a40" stroke-width="3" fill="none"/>`;
    if (showBtn) s += `<rect x="-100" y="${n(32 + 4 * press)}" width="260" height="68" rx="16" fill="${press > 0.5 ? "#2a58a8" : "#3a7ad0"}" stroke="#1a2a6a" stroke-width="5"/><path d="M12,${n(52 + 4 * press)} A22,22 0 1 0 48,${n(52 + 4 * press)}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M30,${n(46 + 4 * press)} V${n(64 + 4 * press)}" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
    if (!showBtn && dot === 0) s += `<rect x="-110" y="50" width="280" height="34" rx="17" fill="#d8d4c8" stroke="#2a2a40" stroke-width="5"/><rect x="-104" y="56" width="${n(Math.max(0, 268 * prog))}" height="22" rx="11" fill="#3a7ad0"/>`;
    if (dot) s += `<circle cx="30" cy="66" r="40" fill="${dot === 1 ? "#38c85a" : "#9a9a9a"}" stroke="#2a2a40" stroke-width="5"/>` + (dot === 1 ? `<path d="M10,66 L26,82 L54,50" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M12,66 H48" stroke="#e8e8e8" stroke-width="9" stroke-linecap="round"/>`);
    if (dot || prog > 0) s += `<circle cx="248" cy="215" r="9" fill="${dot === 1 ? "#38c85a" : dot === 2 ? "#9a9a9a" : "#3a7ad0"}" stroke="#2a2a40" stroke-width="2"/>`;
  } else if (win) s += `<rect x="-160" y="-170" width="380" height="300" fill="#f4f0e2" stroke="#2a2a40" stroke-width="5"/><rect x="-160" y="-170" width="380" height="36" fill="#2a3a9a"/>` + [0, 1, 2, 3, 4].map((i) => `<rect x="-130" y="${-110 + i * 44}" width="${[300, 240, 280, 180, 220][i]}" height="16" rx="8" fill="#c8c4b8"/>`).join("");
  if (o.net && o.net.cur) { const [cx, cy] = o.net.cur; s += `<g transform="translate(${n(cx)},${n(cy)}) scale(1.5)"><path d="M0,0 L0,36 L9,28 L16,43 L24,39 L17,25 L29,25 Z" fill="#fff" stroke="#10101a" stroke-width="3" stroke-linejoin="round"/></g>`; }
  return s + `<rect x="-300" y="-230" width="600" height="460" rx="30" fill="none"/>` + Array.from({ length: 23 }, (_, i) => `<rect x="-300" y="${-230 + i * 20}" width="600" height="6" fill="#000" opacity="0.06"/>`).join(""); }
export function study3(K, t = 0, o = {}) {
  const LS = studyLights(o), R = STUDY, S = bin(K), sc = o.screen ?? 1; let s = `<rect width="1080" height="1920" fill="#141a34"/>` + shell(K, LS, R, { cols: { back: "#8a90a8", left: "#9a9eb4", right: "#9a9eb4", front: "#9a9eb4" } });
  // the blind window on the left of the back wall: slats; moon stripes on the floor + desk side
  const zb = R.z1 - 0.003; { const q = P3(K, [[-1.3, 1.0, zb], [-0.85, 1.0, zb], [-0.85, 1.9, zb], [-1.3, 1.9, zb]]); if (q) s += poly(q, "#2e4378", { seed: 8000, w: 2.4 }); for (let y = 1.03; y < 1.9; y += 0.06) s += line3(K, [-1.3, y, zb - 0.01], [-0.85, y, zb - 0.01], { w: 4, col: "#8a98bc" }); }
  for (let i = 0; i < 7; i++) s += patch(K, [[-1.25 + i * 0.05, 0.003, 2.4 - i * 0.12], [-0.85 + i * 0.05, 0.003, 2.4 - i * 0.12], [-0.85 + i * 0.05, 0.003, 2.43 - i * 0.12], [-1.25 + i * 0.05, 0.003, 2.43 - i * 0.12]], SG.moon, 0.35, 0);
  // bookshelf on the right wall
  S.add([1.25, 1.0, 1.7], box(K, LS, [1.1, 0, 1.2], [R.x1, 1.9, 2.3], "#9a6a44", 8100, { w: 2.4 }) + [0.35, 0.8, 1.25, 1.7].map((y, j) => Array.from({ length: 10 }, (_, i) => { const z = 1.24 + i * 0.1, h = 0.26 + 0.08 * h2(i, j); return F(K, LS, [[1.098, y, z], [1.098, y, z + 0.085], [1.098, y + h, z + 0.085], [1.098, y + h, z]], [-1, 0, 0], ["#c8433a", "#3a6aa0", "#e8c860", "#5a8a4a", "#e6e0d0", "#8a5aa0"][(i + j * 3) % 6], 8110 + i + j * 10, { w: 1.6 }); }).join("")).join(""), 0.1);
  // the desk, the CRT, the tower, the modem, keyboard, lamp (off), the clock + the child's drawing on the wall
  S.add([0, 0.7, 2.7], box(K, LS, [-0.75, 0.68, 2.35], [0.75, 0.72, R.z1], "#b08458", 8200, { w: 2.4 }) + box(K, LS, [0.35, 0, 2.4], [0.72, 0.68, R.z1], "#a47a50", 8201, { w: 2.2 }) + box(K, LS, [-0.72, 0, 2.4], [-0.68, 0.68, R.z1], "#a47a50", 8202, { w: 2 }), 0.3);
  S.add([0, 0.95, 2.75], box(K, LS, [-0.22, 0.72, 2.55], [0.22, 1.12, R.z1 - 0.05], "#d8cfb4", 8210, { w: 2.6 }), 0.0);
  { const Q = [[-0.17, 0.79, 2.548], [0.17, 0.79, 2.548], [0.17, 1.07, 2.548], [-0.17, 1.07, 2.548]], q = P3(K, Q); if (q) { s += ""; S.add([0, 0.93, 2.54], decal(K, [0, 0.93, 2.546], [1, 0, 0], [0, 1, 0], 0.00055, () => crtScreen({ on: sc, win: o.win ?? 1, net: o.net, T: sc ? (c) => c : (c) => c })) + (sc ? (() => { const p = proj(K, [0, 0.93, 2.5]); return p ? glow(p[0], p[1], 300, 260, "#9fe8ff", 0.45) : ""; })() : ""), -0.02); } }
  S.add([0.55, 0.9, 2.7], box(K, LS, [0.45, 0.72, 2.5], [0.65, 1.15, 2.95], "#d8cfb4", 8220, { w: 2.4 }) + (() => { const p = proj(K, [0.5, 1.05, 2.497]); return p ? `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="7" fill="#7aff8a"/>` : ""; })(), 0.0);
  // the modem: a flat box with a row of lights that blink with the data (t) once the screen is on
  S.add([-0.4, 0.75, 2.6], box(K, LS, [-0.6, 0.72, 2.5], [-0.32, 0.765, 2.72], "#3a3a44", 8230, { w: 2.2 }) + [0, 1, 2, 3, 4].map((i) => { const p = proj(K, [-0.57 + i * 0.05, 0.75, 2.497]); const on = sc && (i < 2 || h2(i, Math.floor(t * 8)) > 0.45); return p ? `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="6" fill="${on ? (i ? "#8aff6a" : "#ffb03a") : "#2a3a2a"}"/>` + (on ? glow(p[0], p[1], 20, 20, "#8aff6a", 0.6) : "") : ""; }).join(""), -0.05);
  S.add([0, 0.73, 2.45], box(K, LS, [-0.2, 0.72, 2.38], [0.2, 0.745, 2.5], "#d8cfb4", 8240, { w: 2 }) + [0, 1, 2].map((j) => line3(K, [-0.18, 0.747, 2.4 + j * 0.035], [0.18, 0.747, 2.4 + j * 0.035], { w: 2, col: "#8a8478", op: 0.7 })).join(""), -0.1);
  S.add([0.3, 0.73, 2.46], F(K, LS, [[0.24, 0.722, 2.38], [0.44, 0.722, 2.38], [0.44, 0.722, 2.56], [0.24, 0.722, 2.56]], [0, 1, 0], "#2a3a6a", 8241, { w: 2 }) + boxC(K, LS, [0.34, 0.722, 2.47], [0.035, 0.03, 0.06], "#d8cfb4", 8242), -0.08);
  S.add([-0.35, 0.8, 2.45], card(K, [-0.36, 0.722, 2.44], 0.0004, () => shape(pp(-110, 0, 110, 0, 120, -230, -120, -230), lit(LS, "#e8a0a0", [-0.36, 0.8, 2.44], [0, 0, -1]), { seed: 8243, w: 3 }) + ink(pp(120, -190, 190, -170, 190, -80, 118, -60), { w: 18, col: lit(LS, "#e8a0a0", [-0.36, 0.8, 2.44], [0, 0, -1]) }), { minZ: 0.2 })?.svg || "", -0.06);
  S.add([-0.15, 0.723, 2.42], F(K, LS, [[-0.62, 0.723, 2.36], [-0.44, 0.723, 2.38], [-0.45, 0.723, 2.6], [-0.63, 0.723, 2.58]], [0, 1, 0], "#f2f0e8", 8244, { w: 2 }) + [0, 1, 2, 3, 4].map((j) => line3(K, [-0.6, 0.725, 2.4 + j * 0.035], [-0.48 - 0.03 * (j % 2), 0.725, 2.41 + j * 0.035], { w: 2, col: "#6a6a7a", op: 0.8 })).join(""), -0.07);
  S.add([-0.55, 0.9, 2.85], tube3(K, [[-0.55, 0.72, 2.9], [-0.55, 1.05, 2.85], [-0.45, 1.15, 2.75]], 0.012, lit(LS, "#3a3a44", [-0.55, 1, 2.85], [0, 0, -1]), 8250) + boxC(K, LS, [-0.55, 0.72, 2.9], [0.14, 0.03, 0.12], "#3a3a44", 8251), 0.05);
  s += decal(K, [0.0, 1.62, zb], [1, 0, 0], [0, 1, 0], 0.001, () => tintG(wallClock({ hm: o.clock || [1, 18], sec: o.sec }), lightAt(LS, [0, 1.6, zb], [0, 0, -1]).map((v) => Math.max(v, 0.45))));
  s += decal(K, [0.55, 1.75, zb], [1, 0, 0], [0, 1, 0], 0.00055, () => crayonDrawing({ T: (c) => lit(LS, c, [0.55, 1.6, zb], [0, 0, -1]) }));
  // the swivel chair (empty), turned by o.chair (rad), still slowing (S19)
  { const cp = o.chairAt || [0.0, 0, 1.95]; S.add([cp[0], 0.5, cp[2]], swivel3(K, LS, cp, o.chair ?? 0.5, { glow: sc }), 0.2); }
  if (sc) s += pool3(K, [0, 0.004, 2.0], [1, 0, 0], [0, 0, 1], 0.8, "#bfe8f0", 0.32) + pool3(K, [0, 0.725, 2.45], [1, 0, 0], [0, 0, 1], 0.5, "#9fe8ff", 0.35);
  return s + S.out(); }
// an office swivel chair: 5-star base on castors, gas lift, seat, high back facing the screen (+z) turned by a (rad)
export function swivel3(K, LS, p, a, o = {}) { const [x, , z] = p, c = "#2e3240", r = (dx, dz) => [x + dx * Math.cos(a) + dz * Math.sin(a), 0, z - dx * Math.sin(a) + dz * Math.cos(a)]; let s = "";
  for (let i = 0; i < 5; i++) { const b = a + i / 5 * 2 * PI, e = [x + Math.sin(b) * 0.3, 0.06, z + Math.cos(b) * 0.3]; s += line3(K, [x, 0.08, z], e, { w: 10, col: lit(LS, "#3a3a44", e, [0, 1, 0]) }); const q = proj(K, [e[0], 0.03, e[2]]); if (q) s += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(K.f3 / toCam(K, e)[2] * 0.028)}" fill="#1e1e26"/>`; }
  s += line3(K, [x, 0.08, z], [x, 0.42, z], { w: 12, col: lit(LS, "#8a8a94", [x, 0.3, z], [0, 0, -1]) }) + line3(K, [x, 0.08, z], [x, 0.2, z], { w: 16, col: lit(LS, "#2a2a32", [x, 0.3, z], [0, 0, -1]) });
  const P = (dx, y, dz) => { const q = r(dx, dz); return [q[0], y, q[2]]; }, ex = vsub(r(1, 0), r(0, 0)), ez = vsub(r(0, 1), r(0, 0));
  // an oriented box in the chair's frame: the seat cushion (8 cm) and the back cushion (6 cm) on its bracket
  const ob = (X0, X1, Y0, Y1, Z0, Z1, col, seed) => { const N = (nx, ny, nz) => [nx * ex[0] + nz * ez[0], ny, nx * ex[2] + nz * ez[2]];
    return [[[P(X0, Y1, Z0), P(X1, Y1, Z0), P(X1, Y1, Z1), P(X0, Y1, Z1)], [0, 1, 0]], [[P(X0, Y0, Z0), P(X1, Y0, Z0), P(X1, Y1, Z0), P(X0, Y1, Z0)], N(0, 0, -1)], [[P(X1, Y0, Z1), P(X0, Y0, Z1), P(X0, Y1, Z1), P(X1, Y1, Z1)], N(0, 0, 1)], [[P(X0, Y0, Z1), P(X0, Y0, Z0), P(X0, Y1, Z0), P(X0, Y1, Z1)], N(-1, 0, 0)], [[P(X1, Y0, Z0), P(X1, Y0, Z1), P(X1, Y1, Z1), P(X1, Y1, Z0)], N(1, 0, 0)]]
      .map(([Q, nr], i) => F(K, LS, Q, nr, col, seed + i, { w: 2.4 })).join(""); };
  s += ob(-0.25, 0.25, 0.42, 0.5, -0.23, 0.23, c, 8300) + line3(K, P(-0.22, 0.505, -0.2), P(0.22, 0.505, -0.2), { w: 3, col: lit(LS, "#5a6070", p, [0, 1, 0]), op: 0.8 });
  s += line3(K, P(0, 0.44, 0.15), P(0, 0.5, 0.29), { w: 12, col: lit(LS, "#3a3a44", p, [0, 0, -1]) }) + line3(K, P(0, 0.5, 0.29), P(0, 0.64, 0.29), { w: 12, col: lit(LS, "#3a3a44", p, [0, 0, -1]) });
  s += ob(-0.22, 0.22, 0.6, 1.1, 0.27, 0.33, "#3a3e50", 8310) + line3(K, P(-0.18, 1.06, 0.268), P(0.18, 1.06, 0.268), { w: 3, col: lit(LS, "#5a6070", p, [0, 1, 0]), op: 0.7 });
  if (o.glow) { const gc = "#bfe8f0"; s += line3(K, P(-0.25, 0.5, 0.23), P(0.25, 0.5, 0.23), { w: 6, col: gc, op: 0.8 * o.glow }) + line3(K, P(-0.22, 1.1, 0.33), P(0.22, 1.1, 0.33), { w: 6, col: gc, op: 0.8 * o.glow }) + line3(K, P(0.22, 0.6, 0.33), P(0.22, 1.1, 0.33), { w: 5, col: gc, op: 0.6 * o.glow }); }
  return s; }

// ================================================================ SET 5: the living room (S21, the CALM)
// 4 x 3.6 m. The sofa against the left wall facing a CRT TV on a low cabinet (right); a low table between with a TV
// remote + the paper; the window on the back wall with lace + curtains going from night blue to dawn grey (o.dawn 0..1);
// the sofa cushion with HIS dent and the blanket thrown back; a wall clock; the family's things (kids' drawings, a plant)
export const LIV = { x0: -2.0, x1: 2.0, z0: 0, z1: 3.6, h: 2.4 };
export function livLights(o = {}) { const d = o.dawn || 0; return { amb: [lerp(0.28, 0.44, d), lerp(0.33, 0.48, d), lerp(0.66, 0.7, d)], moon: { dir: vnorm([0.2, 0.3, -1]), col: [0.14 + 0.2 * d, 0.16 + 0.2 * d, 0.28 + 0.1 * d], k: 1 }, pts: [] }; }
export function living3(K, t = 0, o = {}) { const LS = livLights(o), R = LIV, S = bin(K), d = o.dawn || 0, zb = R.z1 - 0.003; let s = `<rect width="1080" height="1920" fill="#141a34"/>` + shell(K, LS, R);
  { const q = P3(K, [[-0.8, 0.8, zb], [0.8, 0.8, zb], [0.8, 2.1, zb], [-0.8, 2.1, zb]]); if (q) { const id = uid("lw"); s += `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix("#2a3a74", "#9aa8c4", d)}"/><stop offset="1" stop-color="${mix("#3e5596", "#d8c8c0", d)}"/></linearGradient><path d="${pth(q)}Z" fill="url(#${id})"/>`;
    for (const x of [-0.8, 0, 0.8]) s += line3(K, [x, 0.8, zb - 0.01], [x, 2.1, zb - 0.01], { w: 6, col: "#d8dce0" }); s += line3(K, [-0.8, 1.45, zb - 0.01], [0.8, 1.45, zb - 0.01], { w: 6, col: "#d8dce0" }); }
    for (const [a, b] of [[-1.25, -0.72], [0.72, 1.25]]) s += F(K, LS, [[a, 0.6, zb - 0.06], [b, 0.6, zb - 0.06], [b, 2.25, zb - 0.06], [a, 2.25, zb - 0.06]], [0, 0, -1], "#8aa08a", 8400 + a * 10, { w: 2.2 });
    s += patch(K, castOn([[-0.8, 0.8, zb], [0.8, 0.8, zb], [0.8, 2.1, zb], [-0.8, 2.1, zb]], vnorm([0.1, 0.5, -1]), [0, 1, 0], 0).map((p) => [p[0], 0.003, clamp(p[2], 0, R.z1)]), mix(SG.moon, "#f0e8e0", d), 0.3 + 0.15 * d, 4); }
  // the sofa (left wall, facing +x): base, seat cushions (one with the dent), back, arms; the blanket thrown back
  const sx0 = -1.98, sx1 = -1.1, sz0 = 0.9, sz1 = 2.9;
  S.add([-1.5, 0.4, 1.9], box(K, LS, [sx0, 0, sz0], [sx1, 0.42, sz1], "#5a6a9a", 8500, { w: 2.6 }) + box(K, LS, [sx0, 0.42, sz0], [sx0 + 0.25, 0.9, sz1], "#5a6a9a", 8501, { w: 2.4 }) + box(K, LS, [sx0, 0.42, sz0], [sx1, 0.65, sz0 + 0.18], "#52608e", 8502, { w: 2.4 }) + box(K, LS, [sx0, 0.42, sz1 - 0.18], [sx1, 0.65, sz1], "#52608e", 8503, { w: 2.4 }), 0.3);
  for (let i = 0; i < 3; i++) { const z0 = sz0 + 0.19 + i * 0.54, z1 = z0 + 0.52, dent = i === 1 ? 0.05 : 0; S.add([-1.45, 0.5, (z0 + z1) / 2], F(K, LS, [[sx0 + 0.26, 0.5, z0], [sx1, 0.5, z0], [sx1, 0.5 - dent * 0.4, (z0 + z1) / 2], [sx1, 0.5, z1], [sx0 + 0.26, 0.5, z1], [sx0 + 0.26, 0.5 - dent, (z0 + z1) / 2]], [0, 1, 0], "#6878aa", 8510 + i, { w: 2.2 }) + box(K, LS, [sx1 - 0.06, 0.42, z0], [sx1, 0.5, z1], "#6070a0", 8520 + i, { w: 1.6 }) + (dent ? (() => { const c = [sx0 + 0.6, 0.5 - dent, (z0 + z1) / 2]; return [-1, 0, 1].map((j) => fine(pp(...[proj(K, [c[0] - 0.12, 0.49, c[2] + j * 0.1 - 0.04]), proj(K, [c[0] - 0.02, 0.455, c[2] + j * 0.07]), proj(K, [c[0] + 0.1, 0.49, c[2] + j * 0.1 + 0.04])].filter(Boolean).flat()), { seed: 8540 + j, w: 3.4, op: 0.7, col: "#2a3458" })).join("") + ink([proj(K, [sx0 + 0.4, 0.49, z0 + 0.1]), proj(K, [sx0 + 0.62, 0.46, c[2]]), proj(K, [sx0 + 0.4, 0.49, z1 - 0.1])].filter(Boolean), { w: 3, col: "#2a3460", op: 0.7 }); })() : ""), 0.05); }
  S.add([-1.55, 0.6, 2.4], F(K, LS, [[sx0 + 0.2, 0.75, 2.2], [sx1 + 0.02, 0.52, 2.15], [sx1 + 0.06, 0.2, 2.25], [sx1 + 0.04, 0.5, 2.85], [sx0 + 0.25, 0.85, 2.75]], [0.6, 0.8, 0], "#c86a5a", 8530, { w: 2.4, cull: false }) + grid3(K, [sx0 + 0.25, 0.8, 2.25], [0, 0, 1], [0.6, -0.4, 0], 0.5, 0.75, 0.12, lit(LS, "#f0d8a0", [-1.5, 0.6, 2.4], [0, 1, 0]), 2, 0.6), -0.05);
  for (let i = 0; i < 3; i++) { const z0 = sz0 + 0.2 + i * 0.54, z1 = z0 + 0.5, sq = i === 1 ? 0.07 : 0; S.add([sx0 + 0.3, 0.7, (z0 + z1) / 2], box(K, LS, [sx0 + 0.22, 0.5, z0], [sx0 + 0.4 - sq, 0.86 - sq, z1], "#6474a6", 8550 + i, { w: 2.2 }) + (sq ? line3(K, [sx0 + 0.4 - sq + 0.003, 0.62, z0 + 0.08], [sx0 + 0.4 - sq + 0.003, 0.7, z1 - 0.1], { w: 3, col: "#2a3458", op: 0.7 }) : ""), 0.25); }
  S.add([sx0 + 0.45, 0.62, sz1 - 0.3], box(K, LS, [sx0 + 0.3, 0.5, sz1 - 0.42], [sx0 + 0.7, 0.66, sz1 - 0.19], "#e8c86a", 8560, { w: 2.2 }) + fine(pp(...[proj(K, [sx0 + 0.38, 0.662, sz1 - 0.3]), proj(K, [sx0 + 0.5, 0.64, sz1 - 0.26]), proj(K, [sx0 + 0.62, 0.662, sz1 - 0.3])].filter(Boolean).flat()), { seed: 8561, w: 3.4, col: "#8a6a2a" }), 0.0);
  for (let j = 0; j < 4; j++) S.add([-1.55, 0.6, 2.4], fine(pp(...[proj(K, [sx0 + 0.3 + j * 0.1, 0.78 - j * 0.05, 2.25 + j * 0.12]), proj(K, [sx1 + 0.02, 0.45 - j * 0.03, 2.3 + j * 0.13]), proj(K, [sx1 + 0.05, 0.25, 2.33 + j * 0.13])].filter(Boolean).flat()), { seed: 8565 + j, w: 3.4, op: 0.7, col: "#7a3a30" }), -0.06);
  { const cq = P3(K, [[-0.86, 2.2, zb - 0.07], [-0.15, 2.2, zb - 0.07], [-0.3, 0.75, zb - 0.07], [-0.9, 0.72, zb - 0.07]]); if (cq) { s += shape(cq, lit(LS, "#e8e0d0", [-0.5, 1.4, zb], [0, 0, -1]), { seed: 8570, w: 2.4 }).replace("<path", '<path fill-opacity="0.85"'); for (let j = 0; j < 4; j++) s += fine(pp(...[proj(K, [-0.75 + j * 0.15, 2.18, zb - 0.075]), proj(K, [-0.78 + j * 0.13, 0.76, zb - 0.075])].filter(Boolean).flat()), { seed: 8571 + j, w: 2.6, op: 0.6, col: "#8a8478" }); } }
  // low table + remote; the TV cabinet + CRT TV (off: a dark curved glass with the window's reflection)
  S.add([-0.5, 0.3, 1.9], box(K, LS, [-0.85, 0.3, 1.45], [-0.15, 0.36, 2.35], "#9a6a44", 8600, { w: 2.4 }) + [[-0.82, 1.48], [-0.18, 1.48], [-0.82, 2.32], [-0.18, 2.32]].map(([x, z], i) => box(K, LS, [x - 0.02, 0, z - 0.02], [x + 0.02, 0.3, z + 0.02], "#8a5e38", 8610 + i, { w: 1.6 })).join("") + box(K, LS, [-0.55, 0.36, 1.8], [-0.4, 0.38, 1.86], "#2a2a34", 8620, { w: 1.6 }), 0.1);
  S.add([1.7, 0.6, 1.9], box(K, LS, [1.45, 0, 1.3], [R.x1, 0.5, 2.5], "#7a5434", 8700, { w: 2.4 }) + box(K, LS, [1.5, 0.5, 1.55], [1.95, 0.98, 2.25], "#d8cfb4", 8701, { w: 2.6 }) + F(K, LS, [[1.498, 0.55, 2.2], [1.498, 0.55, 1.6], [1.498, 0.93, 1.6], [1.498, 0.93, 2.2]], [-1, 0, 0], "#28303e", 8702, { flat: true }) + line3(K, [1.495, 0.88, 1.68], [1.495, 0.66, 1.88], { w: 8, col: mix("#506090", "#b0b8c8", d), op: 0.6 }), 0.1);
  s += decal(K, [R.x1 - 0.004, 1.85, 1.0], [0, 0, -1], [0, 1, 0], 0.0006, () => tintG(wallClock({ hm: o.clock || [5, 40], sec: o.sec }), lightAt(LS, [R.x1, 1.8, 1.0], [-1, 0, 0]).map((v) => Math.max(v, 0.45))));
  S.add([1.2, 0.0, 3.3], card(K, [1.2, 0, 3.3], 0.0007, () => pottedPlant(), { minZ: 0.2 })?.svg ? card(K, [1.2, 0, 3.3], 0.0007, () => tintG(pottedPlant(), lightAt(LS, [1.2, 0.6, 3.3], [0, 0, -1])), { minZ: 0.2 }).svg : "", 0);
  return s + S.out(); }

// Sol r1 #26 (S19): the mouse arrow travels to the connect button (arrives on "went"), clicks, the bar fills, the green dot lights ("online"); S20: the dot goes grey 0.5 s in (the 1:23 clock)
const netAt = (t) => { const A = CUE.went ?? 2.5, e = ease(ramp(t, A - 1.3, A - 0.05)), cur = t > A - 1.4 && t < A + 0.6 ? [lerp(230, 30, e) + 14 * Math.sin(PI * e), lerp(150, 62, e)] : null;
  return { cur, press: ramp(t, A, A + 0.05) * (1 - ramp(t, A + 0.1, A + 0.15)), prog: ease(ramp(t, A + 0.15, A + 0.95)), dot: t >= A + 0.95 ? 1 : 0 }; };
SHOTS.S19 = { set: study3, cam: [cam([0.5, 1.2, 1.55], [-0.08, 0.9, 2.5], 1000), cam([0.2, 1.02, 2.0], [-0.02, 0.93, 2.5], 1100)], o: (u, t) => ({ screen: t < 0.3 ? 0 : 1, win: t > 0.8 ? 1 : 0, net: netAt(t), clock: [1, 18], sec: (t * 6) % 60, chairAt: [-0.22, 0, 2.12], chair: -1.45 + 0.44 * Math.exp(-t * 1.2) * Math.cos(t * 2.2) }) };
SHOTS.S20 = { set: study3, cam: [cam([0.2, 1.02, 2.0], [-0.02, 0.93, 2.5], 1100), cam([0.19, 1.02, 2.02], [-0.02, 0.93, 2.5], 1100)], o: (u, t) => ({ screen: 1, net: { dot: t < 0.5 ? 1 : 2 }, clock: [1, 23], sec: (t * 6) % 60, chairAt: [-0.22, 0, 2.12], chair: -1.45 + 0.1 * Math.exp(-t) }) };
SHOTS.S21 = { set: living3, cam: [cam([-0.45, 1.25, 1.0], [-1.6, 0.5, 2.05], 1000), cam([-0.5, 1.22, 1.08], [-1.6, 0.5, 2.05], 1000)], o: (u, t) => ({ dawn: 0.3 + 0.3 * u, clock: [5, 40] }) };

// ================================================================ SET 6: the outside (S06, S08, S09, S10a-c, S22, S33)
// Their house: two storeys, 7 x 6 m (x -3.5..3.5, z 10..16), a grey tiled gable roof, cream walls, the front door with
// its New Year rope (shimekazari) at x 0.4..1.3, the gate + low block wall at z 8.6; the kitchen window lit at night (his
// shape in it); the bathroom window upstairs on the right side (x 3.5, z 13.6..14.2, y 4.1..4.6) with the outdoor AC unit
// on its bracket under it and the 1.9 m fence along x 4.3 he climbed. The dark park on the left (x < -6), the empty
// fenced lots, the four houses left (o.lit: how many of their windows still glow). Night (moon, sky gradient, stars) and
// winter day (pale sky, low sun) states.
// THE PLAN (one elevation, metres): the house x -3.5..3.5, z 10..16; upstairs floor 2.8; the bathroom window on the right
// wall (x 3.5) at z 13.6..14.2, sill 3.95, top 4.4 (= the bath set's window 1.15..1.6 above the upstairs floor); the AC
// unit on a steel bracket under it, 2.3..2.85 m (its top 1.1 m under the sill); the 1.9 m block fence 0.6 m from the wall.
export const PLAN = { win: [13.6, 14.2, 3.95, 4.4], ac: [3.5, 2.3, 13.9], fence: 4.1, fenceH: 1.9, floor2: 2.8 };
export const NEIGH = [[-11, 21, 6, 5, 0], [3, 24, 7, 6, 0], [9.5, 12, 6, 6, 0], [-3, 30, 8, 6, 0]];
export function extLights(o = {}) { return o.day ? { amb: [0.8, 0.82, 0.9], moon: { dir: vnorm([0.6, 0.5, -0.8]), col: [0.3, 0.26, 0.2], k: 1 }, pts: [] } : { amb: [0.34, 0.4, 0.74], moon: { dir: vnorm([-0.5, 0.7, -0.6]), col: [0.16, 0.19, 0.32], k: 1 }, pts: [] }; }
function sky(o = {}, t = 0) { const id = uid("sk"), d = !!o.day; let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d ? "#9ab8dc" : "#1e2c5c"}"/><stop offset="0.6" stop-color="${d ? "#d8e2ec" : "#3a4e92"}"/><stop offset="1" stop-color="${d ? "#eef0f0" : "#6276b4"}"/></linearGradient><rect width="1080" height="1920" fill="url(#${id})"/>`;
  if (!d) { for (let i = 0; i < 70; i++) { const x = h2(i, 1) * 1080, y = h2(i, 2) * 1100, r = 1.5 + h2(i, 3) * 2.5, tw = 0.5 + 0.5 * Math.sin(t * 2 + i); s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#e8eeff" opacity="${n((0.35 + 0.5 * tw) * 100) / 100}"/>`; } }
  return s; }
// a house volume: footprint x0..x1, z0..z1, walls h (2 storeys), gable along x, windows [{ face: 'front'|'left'|'right', u, v, w, h, lit }]
export function house3(K, LS, H, o = {}) { const { x0, x1, z0, z1, h = 5.6, ridge = 1.9, wall = "#e6dcc6", roof = "#5a6270", seed = 9000 } = H, zm = (z0 + z1) / 2; let s = "";
  const faces = [[[[x0, 0, z0], [x1, 0, z0], [x1, h, z0], [x0, h, z0]], [0, 0, -1]], [[[x1, 0, z0], [x1, 0, z1], [x1, h, z1], [x1, h + ridge, zm], [x1, h, z0]], [1, 0, 0]], [[[x0, 0, z1], [x0, 0, z0], [x0, h, z0], [x0, h + ridge, zm], [x0, h, z1]], [-1, 0, 0]], [[[x1, 0, z1], [x0, 0, z1], [x0, h, z1], [x1, h, z1]], [0, 0, 1]]];
  for (const [P, nr] of faces) s += F(K, LS, P, nr, wall, seed + nr[0] * 3 + nr[2], { w: 2.8 });
  s += F(K, LS, [[x0, h, z0], [x1, h, z0], [x1, h + ridge, zm], [x0, h + ridge, zm]], [0, 0, -1], "#f0e8d8", seed + 5, { w: 2, line: false });   // band under the eave (soffit read)
  const e = 0.45, rf = [[[x0 - e, h - 0.25, z0 - e], [x1 + e, h - 0.25, z0 - e], [x1 + e, h + ridge, zm], [x0 - e, h + ridge, zm]], vnorm([0, (zm - z0 + e), -(ridge + 0.25)])], rb = [[[x1 + e, h - 0.25, z1 + e], [x0 - e, h - 0.25, z1 + e], [x0 - e, h + ridge, zm], [x1 + e, h + ridge, zm]], vnorm([0, (z1 + e - zm), (ridge + 0.25)])];
  for (const [P, nr] of [rb, rf]) { s += F(K, LS, P, nr, roof, seed + 7, { w: 3 }); for (let k = 1; k < 8; k++) { const u = k / 8; s += line3(K, lerp3(P[0], P[3], u), lerp3(P[1], P[2], u), { w: 2, col: lit(LS, mix(roof, "#000000", 0.3), P[0], nr), op: 0.6 }); } }
  s += line3(K, [x0 - e, h + ridge + 0.03, zm], [x1 + e, h + ridge + 0.03, zm], { w: 6, col: lit(LS, "#3a404a", [0, h, zm], [0, 1, 0]) });
  for (const [P, nr] of [[[[x0, h - 0.4, z0 - 0.006], [x1, h - 0.4, z0 - 0.006], [x1, h - 0.25, z0 - 0.006], [x0, h - 0.25, z0 - 0.006]], [0, 0, -1]], [[[x0, h - 0.4, z1 + 0.006], [x1, h - 0.4, z1 + 0.006], [x1, h - 0.25, z1 + 0.006], [x0, h - 0.25, z1 + 0.006]], [0, 0, 1]]]) { if (vdot(nr, vsub(K.C, P[0])) <= 0) continue; const q = P3(K, P); if (q) s += `<path d="${pth(q)}Z" fill="#1a1c2a" opacity="0.35"/>`; }   // the eaves' shadow
  // the floor band between storeys + the windows
  for (const [f, a, b, nr] of [["front", [x0, 2.8, z0 - 0.01], [x1, 2.9, z0 - 0.01], [0, 0, -1]]]) s += F(K, LS, [a, [b[0], a[1], a[2]], b, [a[0], b[1], a[2]]], nr, mix(wall, "#8a7a6a", 0.3), seed + 9, { w: 1.6 });
  for (const W of o.windows || []) s += win3(K, LS, H, W);
  return s; }
export function win3(K, LS, H, W) { const { x0, x1, z0, z1 } = H; let O, U, nr;
  if (W.face === "front") { O = [x0 + W.u, W.v, z0 - 0.02]; U = [1, 0, 0]; nr = [0, 0, -1]; } else if (W.face === "right") { O = [x1 + 0.02, W.v, z0 + W.u]; U = [0, 0, 1]; nr = [1, 0, 0]; } else { O = [x0 - 0.02, W.v, z1 - W.u]; U = [0, 0, -1]; nr = [-1, 0, 0]; }
  const P = [O, vadd(O, U, W.w), vadd(vadd(O, U, W.w), [0, 1, 0], W.h), vadd(O, [0, 1, 0], W.h)]; if (vdot(nr, vsub(K.C, O)) <= 0) return "";
  const q = P3(K, P); if (!q) return ""; const lit_ = W.lit ?? 0; let s = poly(q, lit_ > 0 ? mix("#22305a", "#ffcf80", lit_) : (LS.amb[0] > 0.6 ? "#9aaabc" : "#1e2a4e"), { seed: 9100 + W.u * 10, w: 2.4 });
  if (W.in) s += W.in(P, K);
  if (!W.in) for (const [a, b] of [[0.04, 0.27], [0.73, 0.96]]) { const m = (a + b) / 2, cq = P3(K, [lerp3(P[0], P[1], a), lerp3(P[0], P[1], b), lerp3(lerp3(P[0], P[1], b), lerp3(P[3], P[2], b), 0.45).map((v, i) => v + (U[i] * (a < 0.5 ? -0.06 : 0.06))), lerp3(P[3], P[2], b), lerp3(P[3], P[2], a)].map((q) => vadd(q, [0, 0.04, 0], 0).map((v, i) => v - nr[i] * 0.01)).map((q, i) => i === 0 || i === 1 ? vadd(q, [0, 1, 0], 0.04) : i >= 3 ? vadd(q, [0, 1, 0], -0.04) : q)); const cc = lit_ > 0 ? "#f0c890" : (LS.amb[0] > 0.6 ? "#e8e4dc" : "#4a5680");
    if (cq) { s += poly(cq, cc, { seed: 9120 + W.u * 10 + a * 10, w: 2 }); const f0 = proj(K, lerp3(lerp3(P[0], P[1], m), lerp3(P[3], P[2], m), 0.15)), f1 = proj(K, lerp3(lerp3(P[0], P[1], m), lerp3(P[3], P[2], m), 0.85)); if (f0 && f1) s += ink([f0, f1], { w: 3, col: mix(cc, "#000000", 0.25), seed: 9125 + a * 10 }); } }   // curtains inside the frame: straight hems, a tie-back waist, one fold
  { const fr = LS.amb[0] > 0.6 ? "#f2f0ea" : "#8a90a8"; s += `<path d="${pth(q)}Z" fill="none" stroke="${PAL.ink}" stroke-width="${n(Math.max(8, 0.05 * K.f3 / toCam(K, O)[2]) + 5)}" stroke-linejoin="round"/><path d="${pth(q)}Z" fill="none" stroke="${fr}" stroke-width="${n(Math.max(8, 0.05 * K.f3 / toCam(K, O)[2]))}" stroke-linejoin="round"/>`; }   // the 5 cm window frame over the curtain edges
  s += line3(K, vadd(O, U, W.w / 2), vadd(vadd(O, U, W.w / 2), [0, 1, 0], W.h), { w: 4, col: LS.amb[0] > 0.6 ? "#e8e8e8" : "#8a8a9a" });
  if (lit_ > 0.05) { const c = proj(K, vadd(vadd(O, U, W.w / 2), [0, 1, 0], W.h / 2)); if (c) { const k = K.f3 / toCam(K, O)[2]; s += glow(c[0], c[1], W.w * k * 1.6 + 30, W.h * k * 1.6 + 30, "#ffc070", 0.55 * lit_); } }
  if (W.sill) s += box(K, LS, vadd(O, [0, -0.06, 0], 1).map((v, i) => v - (i === 2 && nr[2] ? 0.08 : 0) - (i === 0 && nr[0] ? -0.08 * nr[0] : 0)), vadd(vadd(O, U, W.w), [0, 0, 0]), "#c8c4bc", 9150, { w: 1.6 });
  return s; }
// a park tree (card): dark rounded canopy masses + a trunk; o.bare = a winter tree of branches
export function tree(o = {}) { const { T = (c) => c, seed = 9200, k = 1, bare = false } = o; let s = poly(pp(-50 * k, 0, 50 * k, 0, 30 * k, -1400 * k, -30 * k, -1400 * k), T("#3a3036"), { seed, w: 3 });
  if (bare) { for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22, y = -900 - h2(seed, i) * 500; s += ink(pp(0, y * k, Math.sin(a) * 700 * k, (y - 600) * k, Math.sin(a) * 900 * k, (y - 700 - h2(i, seed) * 300) * k), { w: 10 * k + 3, col: T("#3a3036") }); } return s; }
  for (let i = 0; i < 9; i++) { const x = (h2(seed, i) - 0.5) * 1300 * k, y = (-1500 - h2(i, seed) * 1100) * k, r = (380 + 200 * h2(i, 7)) * k; s += shape(ell(x, y, r, r * 0.82, 14), T(i % 3 ? "#26402e" : "#2e4c36"), { seed: seed + i, w: 3.4 }); }
  return s; }
export function fenceRun(K, LS, a, b, hgt, seed = 9300, o = {}) { let s = ""; const L = Math.hypot(b[0] - a[0], b[2] - a[2]), N = Math.max(2, Math.round(L / 1.8)), nr = vnorm([-(b[2] - a[2]), 0, b[0] - a[0]]), F_ = vdot(nr, vsub(K.C, a)) > 0 ? nr : nr.map((v) => -v);
  if (o.solid) { s += F(K, LS, [a, b, [b[0], hgt, b[2]], [a[0], hgt, a[2]]], F_, o.col || "#a8a49a", seed, { w: 2.6, cull: false }); const rows = Math.round(hgt / 0.2); for (let i = 1; i < rows; i++) { const y = hgt * i / rows; s += line3(K, [a[0], y, a[2]], [b[0], y, b[2]], { w: 2, col: lit(LS, "#7a766c", a, F_), op: 0.6 }); if (o.blocks) for (let j = 0; j < L / 0.4; j++) { const p = lerp3(a, b, Math.min(1, (j + (i % 2) * 0.5) * 0.4 / L)); s += line3(K, [p[0], y - hgt / rows, p[2]], [p[0], y, p[2]], { w: 2, col: lit(LS, "#7a766c", a, F_), op: 0.5 }); } } return s; }
  for (let i = 0; i <= N; i++) { const p = lerp3(a, b, i / N); s += line3(K, p, [p[0], hgt, p[2]], { w: 6, col: lit(LS, "#7a7a80", p, F_) }); }
  for (const y of [0.25, hgt * 0.55, hgt - 0.05]) s += line3(K, [a[0], y, a[2]], [b[0], y, b[2]], { w: 4, col: lit(LS, "#8a8a90", a, F_) });
  for (let i = 0; i < N * 6; i++) { const p = lerp3(a, b, (i + 0.5) / (N * 6)); s += line3(K, [p[0], 0.25, p[2]], [p[0], hgt - 0.05, p[2]], { w: 2, col: lit(LS, "#8a8a90", p, F_), op: 0.55 }); }
  return s; }
// the outdoor AC unit (3D): a pale box with the round fan grille, on a wall bracket
function acUnit3(K, LS, c, dip = 0) { const [x, y0, z] = c, y = y0 - dip * 0.012; let s = [-0.3, 0.3].map((dz) => line3(K, [x + 0.01, y0 - 0.25, z + dz], [x + 0.36, y0 - 0.01, z + dz], { w: 6, col: lit(LS, "#6a6a72", c, [1, 0, 0]) }) + line3(K, [x + 0.01, y0 - 0.01, z + dz], [x + 0.36, y0 - 0.01, z + dz], { w: 6, col: lit(LS, "#6a6a72", c, [1, 0, 0]) })).join("") + box(K, LS, [x, y, z - 0.4], [x + 0.3, y + 0.55, z + 0.4], "#e2e0d8", 9400, { w: 2.6 }); const g0 = [x + 0.302, y + 0.28, z - 0.1]; const q = P3(K, circ3(g0, [0, 0, 1], [0, 1, 0], 0.2, 20)); if (q) { s += shape(q, lit(LS, "#8a8e98", g0, [1, 0, 0]), { seed: 9401, w: 2.4 }) + shape(P3(K, circ3(g0, [0, 0, 1], [0, 1, 0], 0.05, 12)), lit(LS, "#4a4e58", g0, [1, 0, 0]), { seed: 9402, w: 2 }); for (let i = 0; i < 4; i++) s += line3(K, vadd(g0, [0, 0, 1], -0.2 + i * 0.13), vadd(g0, [0, 1, 0.0], 0.0).map((v, j) => j === 1 ? v + 0.19 : j === 2 ? v - 0.2 + i * 0.13 : v), { w: 2, col: "#8a8e98" }); }
  s += line3(K, [x, y - 0.02, z - 0.35], [x + 0.32, y - 0.02, z - 0.35], { w: 5, col: "#5a5a60" }) + line3(K, [x, y - 0.02, z + 0.35], [x + 0.32, y - 0.02, z + 0.35], { w: 5, col: "#5a5a60" }) + line3(K, [x, y + 0.25, z - 0.35], [x + 0.32, y - 0.02, z - 0.35], { w: 4, col: "#5a5a60" });
  return s; }
// the New Year rope on the front door: a twisted straw rope with white paper zigzags and a small orange (no letters)
export function shimekazari(o = {}) { const T = o.T || ((c) => c); let s = tube(pp(-200, 0, -100, 30, 0, 40, 100, 30, 200, 0), [50, 56, 60, 56, 50], T("#d8b860"), { seed: 9500, w: 3 });
  for (let i = -4; i <= 4; i++) s += ink(pp(i * 44 - 14, 10, i * 44 + 14, 50), { w: 3, col: T("#a88a40") });
  for (const x of [-90, 90]) s += poly(pp(x - 24, 50, x + 24, 50, x + 10, 110, x + 30, 110, x + 14, 170, x - 20, 170, x - 6, 110, x - 26, 110), T("#fbfaf4"), { seed: 9501 + x, w: 2.4 });
  s += shape(ell(0, 60, 38, 34, 12), T("#f29a2e"), { seed: 9503, w: 2.6 }) + shape(pp(-60, 50, -20, 10, 20, 10, 60, 50, 0, 70), T("#3f7a3a"), { seed: 9504, w: 2.4 });
  for (let i = 0; i < 7; i++) s += ink(pp(-60 + i * 20, 70, -70 + i * 22, 230 + (i % 2) * 20), { w: 5, col: T("#c8a850") });
  return s; }
export function bouquet(o = {}) { const T = o.T || ((c) => c); let s = poly(pp(-60, 0, 60, 0, 140, -260, -140, -260), T("#f4f2ea"), { seed: 9600, w: 3 });
  [["#f4f2f6", -70, -300], ["#f2d040", 0, -330], ["#f4f2f6", 70, -300], ["#e8b0c8", -30, -360], ["#f4f2f6", 40, -370]].forEach(([c, x, y], i) => { s += shape(ell(x, y, 46, 40, 10), T(c), { seed: 9610 + i, w: 2.6 }) + `<circle cx="${x}" cy="${y}" r="10" fill="${T("#e8c040")}"/>`; });
  return s + ink(pp(-50, -120, 50, -150), { w: 8, col: T("#5a8a4a") }); }
// Sol r1 #28: the front door cracks open inward (hinge on its left edge x 0.4): the dark hall in the gap, the panel turned away, a warm sliver on the jamb (open 0..1 = 0..30 deg)
function doorCrack(K, LS, open) { const a = open * 0.52, x0 = 0.4, x1 = 1.3, z = 9.98, fx = x0 + (x1 - x0) * Math.cos(a), fz = z + (x1 - x0) * Math.sin(a);
  return F(K, LS, [[x0, 0, z - 0.004], [x1, 0, z - 0.004], [x1, 2.1, z - 0.004], [x0, 2.1, z - 0.004]], [0, 0, -1], "#1c1618", 9965, { flat: true, w: 2 }) + F(K, LS, [[x0, 0, z - 0.006], [fx, 0, fz - 0.006], [fx, 2.1, fz - 0.006], [x0, 2.1, z - 0.006]], [0, 0, -1], "#7a5a3e", 9966, { w: 2.4, cull: false })
    + line3(K, [fx, 0.05, fz - 0.008], [fx, 2.05, fz - 0.008], { w: 5, col: "#e8c88a" }); }
export function ext3(K, t = 0, o = {}) {
  const LS = extLights(o), day = !!o.day, S = bin(K); let s = sky(o, t);
  if (!day) { const m = proj(K, vadd(K.C, [-30, 40, 60])); if (m) s += glow(m[0], m[1], 160, 160, "#dfe8ff", 0.5) + `<circle cx="${n(m[0])}" cy="${n(m[1])}" r="38" fill="#f4f4ea"/>`; }
  // the ground: the park (left), the lots (gravel), the road in front
  s += F(K, LS, [[-60, 0, -20], [-6, 0, -20], [-6, 0, 80], [-60, 0, 80]], [0, 1, 0], day ? "#7a8a5a" : "#5a6e62", 9700, { line: false }) + F(K, LS, [[-6, 0, 9.2], [60, 0, 9.2], [60, 0, 80], [-6, 0, 80]], [0, 1, 0], "#a89c88", 9701, { line: false }) + F(K, LS, [[-6, 0, -20], [60, 0, -20], [60, 0, 6], [-6, 0, 6]], [0, 1, 0], "#8a8a90", 9702, { line: false }) + F(K, LS, [[-6, 0, 6], [60, 0, 6], [60, 0, 9.2], [-6, 0, 9.2]], [0, 1, 0], "#6a6a72", 9703, { line: false });
  for (let i = 0; i < 40; i++) { const p = [-5 + h2(i, 11) * 40, 0.01, 10 + h2(i, 12) * 40]; const q = proj(K, p); if (q) s += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(Math.max(1, K.f3 / toCam(K, p)[2] * 0.15))}" fill="${lit(LS, "#7a8a5a", p, [0, 1, 0])}" opacity="0.6"/>`; }   // weed tufts in the empty lots
  // empty lots fenced off
  for (const [a, b] of [[[-5.5, 0, 9.0], [-5.5, 0, 40]], [[5.5, 0, 9.0], [10, 0, 9.0]], [[10, 0, 9.0], [10, 0, 20]], [[-5.5, 0, 20], [-0.5, 0, 20]], [[18, 0, 14], [30, 0, 14]]]) S.add(lerp3(a, b, 0.5), fenceRun(K, LS, a, b, 1.2, 9800), 0.5);
  // the neighbours: four houses; o.lit = how many still have a lit window
  NEIGH.forEach(([x0, z0, w, d], i) => { if ((o.noNeigh || []).includes(i)) return; const [x, z] = (o.neighAt && o.neighAt[i]) || [x0, z0]; const H = { x0: x, x1: x + w, z0: z, z1: z + d, seed: 9900 + i * 20, wall: ["#d8d0bc", "#cfd4d8", "#e0d4c0", "#d4ccc4"][i] }; S.add([x + w / 2, 3, z + d / 2], house3(K, LS, H, { windows: [{ face: "front", u: 1, v: 1.0, w: 1.3, h: 1.1, lit: !day && i < (o.lit ?? 4) ? 1 : 0 }, { face: "front", u: w - 2.4, v: 3.6, w: 1.1, h: 1.0, lit: 0 }] }), 0); });
  // their house + its windows; the kitchen window (front left) lit at night with HIS shape inside (o.him)
  const HH = { x0: -3.5, x1: 3.5, z0: 10, z1: 16, seed: 9000 }, kitLit = day ? 0 : 1;
  const himIn = (P) => { if (!o.him || day) return ""; const q = P3(K, P), id = uid("kw"); const c = card(K, vadd(cen(P), [0, -1.25, 0.6]), 0.001, () => figure("man", { still: true, view: 0.4, T: () => "#3a2a28" }), { minZ: 0.3 }); return q && c ? `<clipPath id="${id}"><path d="${pth(q)}Z"/></clipPath><g clip-path="url(#${id})" opacity="0.85">${c.svg}</g>` : ""; };
  S.add([0, 3, 13], house3(K, LS, HH, { windows: [{ face: "front", u: 1.2, v: 0.95, w: 1.5, h: 1.15, lit: kitLit, in: himIn }, { face: "front", u: 4.6, v: 0.95, w: 1.5, h: 1.15, lit: 0 }, { face: "front", u: 1.0, v: 3.7, w: 1.2, h: 1.0, lit: 0 }, { face: "front", u: 4.8, v: 3.7, w: 1.2, h: 1.0, lit: 0 }, { face: "right", u: PLAN.win[0] - 10, v: PLAN.win[2], w: PLAN.win[1] - PLAN.win[0], h: PLAN.win[3] - PLAN.win[2], lit: 0, in: o.winIn, sill: true }, { face: "left", u: 2.0, v: 1.0, w: 1.5, h: 1.1, lit: 0 }] })
    // the front door + the New Year rope; the gate + low block wall; the AC unit + fence on the right
    + F(K, LS, [[0.4, 0, 9.98], [1.3, 0, 9.98], [1.3, 2.1, 9.98], [0.4, 2.1, 9.98]], [0, 0, -1], "#6a4a32", 9950, { w: 2.6 }) + F(K, LS, [[0.25, 2.1, 9.97], [1.45, 2.1, 9.97], [1.45, 2.22, 9.97], [0.25, 2.22, 9.97]], [0, 0, -1], "#e8e2d4", 9951, { w: 1.6 })
    + decal(K, [0.85, 1.75, 9.96], [1, 0, 0], [0, 1, 0], 0.0011, () => shimekazari({ T: (c) => lit(LS, c, [0.85, 1.7, 9.9], [0, 0, -1]) }))
    + [[[0.33, 0, 9.96], [0.4, 2.17, 9.99]], [[1.3, 0, 9.96], [1.37, 2.17, 9.99]], [[0.33, 2.1, 9.96], [1.37, 2.17, 9.99]]].map(([a, b], i) => box(K, LS, a, b, "#4a3222", 9952 + i, { w: 1.8 })).join("")
    + [[0.25, 1.15], [1.25, 1.95]].map(([y0, y1], i) => F(K, LS, [[0.5, y0, 9.975], [1.2, y0, 9.975], [1.2, y1, 9.975], [0.5, y1, 9.975]], [0, 0, -1], "#7a5a3e", 9956 + i, { w: 2 })).join("")
    + box(K, LS, [1.13, 0.8, 9.968], [1.19, 0.95, 9.975], "#b89848", 9957, { w: 1.6 }) + line3(K, [1.16, 0.86, 9.95], [1.02, 0.86, 9.95], { w: 10, col: lit(LS, "#c8a858", [1, 1, 9.9], [0, 0, -1]) }) + (() => { const q = proj(K, [1.16, 1.0, 9.965]); return q ? `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(K.f3 / Math.max(0.3, toCam(K, [1.16, 1.0, 9.96])[2]) * 0.024)}" fill="${lit(LS, "#d8b048", [1, 1, 9.9], [0, 0, -1])}" stroke="#1b1826" stroke-width="2.4"/><circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(K.f3 / Math.max(0.3, toCam(K, [1.16, 1.0, 9.96])[2]) * 0.007)}" fill="#1b1826"/>` : ""; })()
    + box(K, LS, [1.55, 1.25 + (o.plateDy || 0), 9.97], [1.68, 1.45 + (o.plateDy || 0), 10], "#d8d4cc", 9958, { w: 1.8 }) + box(K, LS, [1.59, 1.38 + (o.plateDy || 0), 9.965], [1.64, 1.42 + (o.plateDy || 0), 9.97], "#3a3a44", 9959, { w: 1.2 })
    + (o.doorOpen > 0.01 ? doorCrack(K, LS, o.doorOpen) : "")
    + box(K, LS, [0.2, 0, 9.62], [1.5, 0.14, 9.98], "#b8b2a4", 9960, { w: 2 }), 0);
  S.add([0, 0.5, 8.6], fenceRun(K, LS, [-3.6, 0, 8.6], [0.2, 0, 8.6], 1.1, 9960, { solid: true }) + fenceRun(K, LS, [1.6, 0, 8.6], [4.4, 0, 8.6], 1.1, 9961, { solid: true }) + box(K, LS, [0.05, 0, 8.5], [0.3, 1.3, 8.7], "#9a968c", 9962) + box(K, LS, [1.5, 0, 8.5], [1.75, 1.3, 8.7], "#9a968c", 9963), -0.5);
  S.add([3.8, PLAN.ac[1] + 0.3, PLAN.ac[2]], acUnit3(K, LS, PLAN.ac, o.acDip || 0) + line3(K, [3.52, PLAN.ac[1] + 0.12, PLAN.ac[2] + 0.3], [3.5, PLAN.ac[1] + 0.12, PLAN.ac[2] + 0.45], { w: 7, col: lit(LS, "#d8d4c8", PLAN.ac, [1, 0, 0]) }) + line3(K, [3.52, PLAN.ac[1] + 0.06, PLAN.ac[2] + 0.3], [3.5, PLAN.ac[1] + 0.06, PLAN.ac[2] + 0.45], { w: 7, col: lit(LS, "#d8d4c8", PLAN.ac, [1, 0, 0]) }), -0.2);
  S.add([PLAN.fence, 1, 13.5], fenceRun(K, LS, [PLAN.fence, 0, 8.6], [PLAN.fence, 0, 17], PLAN.fenceH, 9970, { solid: true, blocks: true, col: "#b8b2a4" }) + box(K, LS, [PLAN.fence - 0.05, PLAN.fenceH, 8.6], [PLAN.fence + 0.05, PLAN.fenceH + 0.05, 17], "#8a8678", 9971, { w: 2 }), -0.3);
  // the park trees (left) and a few in the far lots
  for (let i = 0; i < 14; i++) { const p = [-7 - h2(i, 21) * 22, 0, -6 + i * 4 + h2(i, 22) * 2]; S.add(p, card(K, p, 0.004 + 0.002 * h2(i, 23), () => tree({ T: (c) => mul(c, day ? [0.9, 0.9, 0.95] : [0.55, 0.62, 0.95]), seed: 9200 + i * 13, bare: true }), { minZ: 0.5 })?.svg || "", 0); }
  // the horizon: a far band of houses and city lights, two dark pines in the park
  { const q = P3(K, [[-90, 0, 78], [90, 0, 78], [90, 2.6, 78], [60, 3.4, 78], [20, 2.4, 78], [-10, 3.8, 78], [-50, 2.8, 78], [-90, 3.2, 78]]); if (q) { s += poly(q, day ? "#a8b0c4" : "#262c4c", { seed: 9890, w: 2 }); if (!day) for (let i = 0; i < 110; i++) { const c = proj(K, [-80 + h2(i, 31) * 160, 0.3 + h2(i, 32) * 2.2, 77.9]); if (c) s += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(1.6 + h2(i, 33) * 2.2)}" fill="${h2(i, 34) > 0.4 ? "#ffd890" : "#e8eeff"}" opacity="0.85"/>`; } } }
  for (const [x, z] of [[-13, 36], [-8.5, 44]]) S.add([x, 0, z], card(K, [x, 0, z], 0.006, () => { const T = (c) => mul(c, day ? [0.85, 0.9, 0.9] : [0.45, 0.55, 0.85]); let p = poly(pp(-30, 0, 30, 0, 30, -260, -30, -260), T("#3a3036"), { seed: 9891, w: 3 }); for (let k = 0; k < 4; k++) p += shape(pp(-300 + k * 50, -200 - k * 260, 300 - k * 50, -200 - k * 260, 0, -560 - k * 260), T(k % 2 ? "#22402e" : "#1e3828"), { seed: 9892 + k, w: 3 }); return p; }, { minZ: 0.5 })?.svg || "", 0);
  // one street lamp at the park corner: pole, arm, head; its pool on the road and its reflection in a puddle
  S.add([-5.3, 2, 7.2], line3(K, [-5.3, 0, 7.2], [-5.3, 4.3, 7.2], { w: Math.max(3, K.f3 / Math.max(1, toCam(K, [-5.3, 2, 7.2])[2]) * 0.09), col: lit(LS, "#4a4e58", [-5.3, 2, 7.2], [1, 0, -1]) }) + line3(K, [-5.3, 4.3, 7.2], [-4.6, 4.4, 7.2], { w: Math.max(2, K.f3 / Math.max(1, toCam(K, [-5, 4, 7.2])[2]) * 0.06), col: "#4a4e58" }) + boxC(K, LS, [-4.55, 4.28, 7.2], [0.4, 0.1, 0.22], "#5a5e68", 9893) + (() => { const c = proj(K, [-4.55, 4.26, 7.2]); return c && !day ? glow(c[0], c[1] + 10, 90, 60, "#ffe6b0", 0.8) : ""; })(), 0.2);
  if (!day) s += pool3(K, [-4.6, 0.012, 7.3], [1, 0, 0], [0, 0, 1], 2.6, "#ffe0a0", 0.45);
  { const q = P3(K, circ3([-3.9, 0.014, 7.6], [1, 0, 0], [0, 0, 1], 0.38, 16, 0.2)); if (q) s += shape(q, day ? "#9aa0b0" : "#4a5282", { seed: 9894, w: 2 }) + (!day ? (() => { const a = proj(K, [-4.0, 0.016, 7.5]), b = proj(K, [-3.8, 0.016, 7.7]); return a && b ? ink([a, b], { w: 5, col: "#ffe6b0", op: 0.8 }) : ""; })() : ""); }
  if (!day) S.add([-1, 0.01, 9.4], pool3(K, [-0.75, 0.01, 9.4], [1, 0, 0], [0, 0, 1], 1.6, "#ffb060", 0.4, "screen", null, 0.9), 2);
  for (const a of o.actors || []) actor(K, S, LS, a);
  for (const f of o.flowers || []) S.add(f, contact(K, [f[0], f[1], f[2]], 0.1 * (o.flowerK ?? 0.0011) / 0.0011 * 0.75, 0.07 * (o.flowerK ?? 0.0011) / 0.0011 * 0.75, 0.55, 0.003) + (card(K, f, o.flowerK ?? 0.0011, () => bouquet({ T: (c) => lit(LS, c, f, [0, 0.5, -1]) }), { minZ: 0.3 })?.svg || ""), -0.1);
  s += S.out(); if (o.over) s += o.over(K, LS);
  return s; }
// --- shots outside
SHOTS.S06 = { set: ext3, cam: [cam([-4.6, 1.5, 4.6], [-1.55, 1.5, 10], 1300), cam([-4.3, 1.5, 4.9], [-1.55, 1.5, 10], 1300)], o: (u, t) => ({ him: true, lit: 4 }) };
SHOTS.S08 = { set: (K, t, o) => { setInkStable(true); try { return ext3(K, t, o); } finally { setInkStable(false); } },   // outline noise keyed on the seed only: it stays still while the camera drifts
   cam: [cam([7, 5.5, -1], [0.2, 2.0, 13], 1050), cam([7.3, 6.5, -1.8], [0.2, 2.0, 13], 1050)], o: () => ({ lit: 4 }) };
// Sol r1 #11: wider + higher so the roofs do not overlap: their house and three neighbours spread over the lots with empty ground between
SHOTS.S09 = { set: ext3, cam: [cam([0.5, 17, -3], [0.5, 0, 20], 760), cam([0.5, 17.6, -3.6], [0.5, 0, 20], 760)], o: (u, t) => ({ noNeigh: [2], neighAt: [[-14.5, 24], [9.5, 23], [-3.5, 35]], lit: 4 - Math.min(3, Math.floor(t / 0.7)) }) };
//S10a moved
//S10b moved
//S10c moved
SHOTS.S22 = { set: ext3, cam: [cam([1.95, 1.3, 8.55], [1.05, 1.15, 9.95], 1500), cam([1.92, 1.3, 8.62], [1.05, 1.15, 9.95], 1500)], o: (u, t) => ({ day: true, actors: [{ who: "grandma", pos: [1.42, 0.14, 9.68], f: { view: -0.72, t, e: { mouth: "soft", look: [-0.9, 0.1] }, arms: { R: { wr: [-200, -900], pose: "pinch", bend: 1, front: true, prop: HELD.key((c) => c) }, L: { wr: [120, -700], pose: "hold", d: 40, bar: "#4a2c1e", prop: HELD.bag((c) => c) } } }, bias: -0.3 }], over: (K) => breath(K, [1.27, 1.5, 9.82], t) }) };
// S33: the officers bow at the gate, seen from the side (a little in front) so the bent waists and the faces read; the
// legs stay straight; the white flowers lean on the near gate post, in clear view; both posts of the gate in frame.
// Sol r1 #39 (rest): the middle officer starts 0.35 s after the front one and bows 10 deg less than him; the back one stands 0.4 m to the camera's left of the middle one (clear of the fence post)
SHOTS.S33 = { set: ext3, cam: [cam([4.0, 1.35, 7.75], [0.6, 0.85, 8.0], 1000), cam([3.95, 1.35, 7.8], [0.6, 0.85, 8.0], 1000)], o: (u, t) => ({ day: true, flowerK: 0.0015, actors: [[2.402, 6.737], [1.1, 7.66], [-0.202, 7.26]].map(([x, z], i) => ({ who: "officer", pos: [x, 0, z], f: { vary: i, view: 0.88, pose: "bow", lean: [30, 20, 45][i] * ease(ramp(t, 0.2 + [0, 0.35, 0.7][i], 0.8 + [0, 0.35, 0.7][i])), t, e: { blink: 1 }, arms: { L: "bow", R: "bow" } } })), flowers: [[1.48, 0, 8.36], [1.4, 0, 8.4]] }) };
// breath in the cold: three soft puffs drifting up and out from a world point (her mouth), fading (deterministic in t)
// S22 (hero still): grandma from behind her right shoulder, 3/4 back, at the front door: elbow down at her waist, the
// forearm level, the key level with its tip in the brass lock at 1.0 m, the lever under it; her breath leaves her lips
// toward the door. Her head sits low in the frame (eyes below y 780), clear of the caption band.
SHOTS.S22 = { draw: (u, t) => { const e = ease(u), K = mkCam(lerp3([0.85, 1.3, 8.35], [0.9, 1.3, 8.42], e), [1.35, 1.2, 9.85], 1300), pos = [1.55, 0.0, 9.62], P0 = proj(K, pos), sc = K.f3 / toCam(K, pos)[2] * MPP;
    const lock = [1.16, 1.0, 9.962], Lk = proj(K, lock), ld = [(Lk[0] - P0[0]) / sc, (Lk[1] - P0[1]) / sc], turn = ease(ramp(t, 1.7, 2.4)), dOpen = ease(ramp(t, 2.45, 3.1));   // Sol r1 #28: the fingers turn the key on "Grandma came", the door cracks open before the cut
    const kx = ld[0] + 120 * dOpen, key = (W, a, T) => { const bx = kx + 95, by = ld[1]; return poly(pp(kx - 4, by - 7, bx - 20, by - 7, bx - 20, by + 7, kx - 4, by + 7), T("#d8b04a"), { seed: 91010, w: 2.6 }) + poly(pp(kx + 18, by + 7, kx + 36, by + 7, kx + 36, by + 20, kx + 18, by + 20), T("#d8b04a"), { seed: 91011, w: 2.2 }) + g(shape(ell(0, 0, 26 * (1 - 0.7 * turn), 22 + 8 * turn, 10), T("#d8b04a"), { seed: 91012, w: 3 }) + `<circle cx="${n(6 * (1 - turn))}" cy="0" r="8" fill="${T("#6a5020")}"/>`, { x: bx, y: by, r: -70 * turn }); };
    let s = ext3(K, t, { day: true, plateDy: 0.62, doorOpen: dOpen, actors: [{ who: "grandma", pos, f: { view: -0.92, t, rim: 1, e: { mouth: "soft", look: [-1, 0.15] }, arms: { L: { wr: [ld[0] + 150 + 120 * dOpen, ld[1] + 6 + 4 * turn], pose: "relax", rot: -34 * turn, bend: -1, front: true, prop: key }, R: { wr: [30, -660], pose: "hold", d: 40, bar: "#4a2c1e", prop: HELD.bag((c) => c) } } }, bias: -0.3 }] });
    const hd = proj(K, [pos[0] - 0.1, pos[1] + 1.36, pos[2] + 0.08]); if (hd) s += puff(K, [pos[0] - 0.09, pos[1] + 1.31, pos[2] + 0.05], t, [-0.8, 0, 0.6]);   // Sol r1 #27: ONE puff at a time, from her mouth
    return s; } };
// ONE breath puff at a time: it grows and drifts up and away from the mouth, fading in and out (period 1.8 s, deterministic in t)
export function puff(K, p, t, dir = [-0.7, 0, 0.7]) { const u = (t / 1.8) % 1, q = proj(K, [p[0] + dir[0] * (0.02 + u * 0.2), p[1] + 0.01 + u * 0.1, p[2] + dir[2] * (0.02 + u * 0.2)]); if (!q) return ""; const k = K.f3 / toCam(K, p)[2], r = (0.012 + u * 0.034) * k, op = Math.sin(PI * u) * 0.85;
  return `<g opacity="${n(op * 100) / 100}">` + shape(ell(q[0], q[1], r * 1.3, r, 12), "#f4f6fa", { seed: 9970, w: 2.2 }) + `</g>`; }
export function breath(K, p, t, dir = [-0.7, 0, 0.7]) { let s = ""; for (let i = 0; i < 3; i++) { const u = ((t * 0.6 + i / 3) % 1), q = proj(K, [p[0] + dir[0] * (0.03 + u * 0.15), p[1] + u * 0.08, p[2] + dir[2] * (0.03 + u * 0.15)]); if (!q) continue; const k = K.f3 / toCam(K, p)[2], r = (0.012 + u * 0.03) * k; s += `<g opacity="${n((1 - u * 0.8) * 0.85 * 100) / 100}">` + shape(ell(q[0], q[1], r * 1.3, r, 12), "#f4f6fa", { seed: 9970 + i, w: 2.2 }) + `</g>`; } return s; }

// ================================================================ SET 8: police (S25-S32, S34) and the evidence props (design px)
// a simplified world map (continents as soft blobs, no names); o.hi = { eu, ea, na, kr } highlights in red
export function worldMap(o = {}) { const { T = (c) => c, hi = {}, sea = "#cfe0ec", land = "#e8dcb8" } = o; let s = `<rect x="-500" y="-260" width="1000" height="520" fill="${T(sea)}"/>`;
  const C = { na: pp(-430, -200, -260, -230, -170, -150, -220, -60, -290, -10, -330, -90, -420, -120), sa: pp(-250, 20, -180, 30, -150, 120, -200, 230, -240, 140), eu: pp(-40, -200, 60, -210, 80, -150, 20, -110, -50, -130), af: pp(-50, -90, 60, -100, 110, 0, 60, 170, 0, 120, -60, 0), ea: pp(100, -210, 380, -220, 420, -120, 330, -40, 220, -30, 130, -100), au: pp(300, 100, 420, 90, 430, 170, 320, 180), jp: pp(400, -110, 420, -130, 430, -80, 410, -60) };
  for (const [k, P] of Object.entries(C)) s += shape(P, T(hi[k] ? "#e8734a" : land), { seed: 97000 + k.charCodeAt(0) + k.charCodeAt(1), w: 2.4 });
  return s + `<rect x="-500" y="-260" width="1000" height="520" fill="none" stroke="${T("#6a5a4a")}" stroke-width="6"/>`; }
// a pinned photo card: o.kind 'house' | 'shirt' | 'print' | 'sand' | 'hanky' | 'shoe' (pictures, no words)
export function photoCard(o = {}) { const { T = (c) => c, kind = "house", seed = 97100 } = o; let s = poly(pp(-120, -100, 120, -100, 120, 100, -120, 100), T("#fbfaf4"), { seed, w: 2.6 }) + `<rect x="-104" y="-86" width="208" height="150" fill="${T("#9aa8b8")}"/>`;
  if (kind === "house") s += poly(pp(-60, 60, 60, 60, 60, -10, 0, -60, -60, -10), T("#e6dcc6"), { seed: seed + 1, w: 2 }) + poly(pp(-70, -6, 0, -66, 70, -6), T("#5a6270"), { seed: seed + 2, w: 2 }) + `<rect x="-36" y="10" width="22" height="22" fill="${T("#ffcf80")}"/>`;
  if (kind === "shirt") s += g(sweatshirt({ T }), { y: 50, sx: 0.3, sy: 0.3 });
  if (kind === "shoe" || kind === "print") s += g(shoePrint({ T }), { y: 0, sx: 0.22, sy: 0.22, r: 70 });
  if (kind === "sand") s += shape(ell(0, 20, 70, 30, 12), T("#e0b880"), { seed: seed + 3, w: 2 }) + shape(pp(-40, 10, 0, -40, 40, 10), T("#d8a868"), { seed: seed + 4, w: 2 });
  if (kind === "hanky") s += g(hanky({ T }), { y: 20, sx: 0.4, sy: 0.4 });
  return s + shape(ell(0, -92, 12, 12, 8), T("#d8433a"), { seed: seed + 9, w: 2 }); }
// the sweatshirt: light grey body, light purple sleeves, ribbed cuffs + hem (on a hanger with o.hanger)
export function sweatshirt(o = {}) { const { T = (c) => c, hanger = false, body = SG.sweat, sleeve = SG.sleeve, seed = 97200 } = o, rib = (c) => T(mix(c, "#000000", 0.14)); let s = "";
  if (hanger) s += ink(pp(0, -400, 0, -455, 22, -478, 44, -458), { w: 7, col: T("#c8ccd4") }) + ink(pp(-240, -330, 0, -405, 240, -330), { w: 12, col: T("#b8a080") });
  // sleeves hang from the shoulder points, as long as the body, rib cuffs at the ends
  for (const d of [-1, 1]) { s += shape(pp(d * 175, -380, d * 290, -320, d * 330, 230, d * 330, 290, d * 205, 290, d * 215, -150), T(sleeve), { seed: seed + 1 + d, w: 3 });
    s += shape(pp(d * 205, 290, d * 330, 290, d * 325, 345, d * 210, 345), rib(sleeve), { seed: seed + 3 + d, w: 2.4 }) + [0, 1, 2, 3].map((k) => ink(pp(d * (225 + k * 28), 296, d * (225 + k * 28), 340), { w: 2, col: rib(sleeve) })).join(""); }
  s += shape(pp(-175, -380, -60, -410, 60, -410, 175, -380, 240, -300, 250, 300, -250, 300, -240, -300), T(body), { seed, w: 3.4 });
  for (const d of [-1, 1]) s += ink(pp(d * 62, -405, d * 160, -300, d * 230, -170), { w: 3, col: rib(body) });   // raglan seams
  s += shape(pp(-80, -412, 80, -412, 64, -370, 0, -350, -64, -370), rib(body), { seed: seed + 6, w: 2.4 }) + ink(pp(-60, -380, 0, -362, 60, -380), { w: 2, col: T(mix(body, "#000000", 0.3)) });   // rib collar
  s += shape(pp(-250, 300, 250, 300, 245, 360, -245, 360), rib(body), { seed: seed + 7, w: 2.4 }) + [-180, -90, 0, 90, 180].map((x) => ink(pp(x, 306, x, 354), { w: 2, col: T(mix(body, "#000000", 0.25)) })).join("");
  for (const [x, y] of [[-120, 40], [30, 120], [140, -60]]) s += fine(pp(x - 40, y - 30, x, y, x + 34, y + 40), { seed: seed + 10 + x, w: 3.4, op: 0.6, col: T(mix(body, "#000000", 0.35)) });   // fold wedges
  return s; }
// the shoe sole print (a plaster cast: off-white slab, the sole sunk in with its tread of chevrons + circles; no logo)
export function shoePrint(o = {}) { const { T = (c) => c, cast = false, seed = 97300 } = o; let s = "";
  if (cast) s += shape(pp(-260, -560, 240, -580, 270, 560, -250, 580), T("#ece8dc"), { seed, w: 3.4 });
  s += shape(pp(-120, -440, 0, -480, 120, -440, 150, -160, 110, 40, 90, 200, 110, 380, 60, 460, -60, 460, -110, 380, -90, 200, -110, 40, -150, -160), T(cast ? "#d8d2c2" : "#5a5450"), { seed: seed + 1, w: 3 });
  for (let i = 0; i < 9; i++) { const y = -400 + i * 60; s += ink(pp(-100, y + 20, 0, y, 100, y + 20), { w: 6, col: T(cast ? "#b8b0a0" : "#3a3430") }); }
  for (let i = 0; i < 6; i++) s += `<circle cx="${-50 + (i % 3) * 50}" cy="${260 + Math.floor(i / 3) * 80}" r="18" fill="none" stroke="${T(cast ? "#b8b0a0" : "#3a3430")}" stroke-width="6"/>`;
  return s; }
// the folded handkerchief: muted blue-grey with a darker border stripe, folded in four; o.open = a corner lifting
export function hanky(o = {}) { const { T = (c) => c, seed = 97400 } = o; let s = poly(pp(-200, -160, 200, -170, 210, 160, -190, 170), T(SG.hanky), { seed, w: 3 });
  s += poly(pp(-170, -130, 170, -138, 178, 130, -162, 138), "none", { seed: seed + 1, w: 5, col: T("#6a7088") }) + ink(pp(-200, 0, 210, -4), { w: 3, col: T("#8a8ea0"), op: 0.6 }) + shape(pp(210, 160, 120, 160, 210, 80), T(mix(SG.hanky, "#ffffff", 0.3)), { seed: seed + 2, w: 2.4 });
  return s; }
// evidence, laid flat: the black padded jacket, the grey hat, the gloves (pair), the broken knife (blade snapped, a clean
// break; no blood); each in design px, ~1 px = 1 mm
export function jacketFlat(o = {}) { const { T = (c) => c, seed = 97500 } = o, rid = T("#4a4658");   // the padded jacket laid out: body, sleeves, ridges, stand collar, zip, elastic cuffs + hem
  let s = "";
  for (const d of [-1, 1]) { s += shape(pp(d * 250, -360, d * 470, -240, d * 560, 200, d * 470, 250, d * 380, -60, d * 330, -40), T(SG.coat), { seed: seed + 5 + d, w: 4 }); for (let i = 0; i < 5; i++) { const u = (i + 1) / 6; s += ink(pp(d * lerp(270, 520, u) - d * 70, lerp(-330, 200, u) - 30, d * lerp(270, 520, u) + d * 60, lerp(-330, 200, u) + 10), { w: 6, col: rid }); }
    s += shape(pp(d * 470, 205, d * 560, 190, d * 590, 260, d * 490, 285), T(mix(SG.coat, "#000000", 0.25)), { seed: seed + 8 + d, w: 3 }) + [0, 1, 2].map((k) => ink(pp(d * (490 + k * 30), 270 - k * 6, d * (480 + k * 30), 205 - k * 5), { w: 2, col: rid })).join(""); }
  s += shape(pp(-300, -380, 300, -380, 330, 330, -330, 330), T(SG.coat), { seed, w: 4 });
  for (let i = 0; i < 6; i++) s += ink(pp(-318, -290 + i * 105, -8, -285 + i * 105 + 6, 318, -290 + i * 105), { w: 6, col: rid });
  s += shape(pp(-330, 330, 330, 330, 330, 380, -330, 380), T(mix(SG.coat, "#000000", 0.25)), { seed: seed + 2, w: 3 });   // the elastic hem
  s += shape(pp(-150, -430, 150, -430, 160, -370, -160, -370), T(mix(SG.coat, "#ffffff", 0.06)), { seed: seed + 3, w: 3 });   // stand collar
  s += ink(pp(0, -430, 0, 380), { w: 7, col: T("#7a7e90") }) + ticks(-8, -420, 16, 790, 40, { seed: seed + 4, len: 10, col: T("#9a9eb0"), tw: 2 });   // the zip
  return s + ink(pp(-250, 120, -130, 100), { w: 4, col: T("#14131f") }) + ink(pp(250, 120, 130, 100), { w: 4, col: T("#14131f") }); }
export function hatFlat(o = {}) { const { T = (c) => c, seed = 97520 } = o;   // the bucket hat lying on its side, 3/4: brim ellipse, crown, dent, band
  let s = shape(ell(0, 40, 260, 120, 24), T(SG.hat), { seed, w: 3.4 }) + shape(ell(0, 46, 200, 84, 20), T(SG.hatD), { seed: seed + 1, w: 2.4 });
  s += shape(pp(-170, 20, -160, -180, -100, -260, 20, -280, 130, -250, 175, -170, 170, 20), T(SG.hat), { seed: seed + 2, w: 3.4 }) + shape(pp(-172, -10, 172, -10, 172, 30, -172, 30), T(SG.band), { seed: seed + 3, w: 2.6 });
  s += ink(pp(-60, -255, -10, -200, 50, -250), { w: 4, col: T("#5a5a60") }) + ticks(-140, -230, 280, 200, 26, { seed: seed + 4, len: 10, col: T("#6a6a70"), tw: 3 });
  return s; }
export function glovesFlat(o = {}) { const { T = (c) => c } = o; return [-1, 1].map((d) => g(handShape("open", T(SG.glove), { glove: T("#5a5e74") }), { x: d * 130, y: 160, r: d * 12, sx: d * 1.1, sy: 1.1 })).join(""); }
export function knifeBroken(o = {}) { const { T = (c) => c, seed = 97540 } = o; let s = poly(pp(-300, -26, -80, -30, -80, 30, -300, 26), T("#2a2420"), { seed, w: 3 }) + [-250, -170].map((x) => `<circle cx="${x}" cy="0" r="8" fill="${T("#c8ccd4")}"/>`).join("");
  s += poly(pp(-80, -22, 60, -24, 74, -6, 66, 10, 80, 24, -80, 24), T("#d8dce4"), { seed: seed + 1, w: 3 });   // the stub of the blade, a jagged break
  s += poly(pp(130, -22, 330, -10, 420, 20, 136, 24, 124, 10, 138, -6), T("#d8dce4"), { seed: seed + 2, w: 3 }) + ink(pp(140, 4, 400, 14), { w: 3, col: "#ffffff", op: 0.6 });
  return s; }
// the evidence label tent (yellow, a number allowed? no: a plain tick mark per item, no digits)
export function tent(o = {}) { const { T = (c) => c, k = 1 } = o; return poly(pp(-60, 0, 60, 0, 40, -90, -40, -90), T("#f2c82a"), { seed: 97560 + k, w: 2.6 }) + Array.from({ length: k }, (_, i) => ink(pp(-24 + i * 16, -24, -24 + i * 16, -66), { w: 5 })).join(""); }
// lab things: the swab in its tube, the lifted print card (a fingerprint whorl on clear tape on a black card), the sand
// tray (o.pour 0..1: the heap grows), the DNA printout (band ladder + a map with one region in red)
export function swab(o = {}) { const { T = (c) => c } = o; return poly(pp(-20, 0, 20, 0, 20, -400, -20, -400), T("#e8eef4"), { seed: 97600, w: 2.6 }) + ink(pp(0, -40, 0, -330), { w: 6, col: T("#f4f2ea") }) + shape(ell(0, -340, 14, 24, 8), T("#f6f0e0"), { seed: 97601, w: 2.2 }) + poly(pp(-24, -400, 24, -400, 24, -440, -24, -440), T("#e8433a"), { seed: 97602, w: 2.4 }); }
export function printCard(o = {}) { const { T = (c) => c } = o; let s = poly(pp(-200, -140, 200, -140, 200, 140, -200, 140), T("#1e1e24"), { seed: 97610, w: 3 }) + `<rect x="-160" y="-110" width="220" height="220" fill="${T("#3a3a44")}" opacity="0.6"/>`;
  for (let i = 0; i < 9; i++) s += `<ellipse cx="-50" cy="0" rx="${16 + i * 10}" ry="${22 + i * 12}" fill="none" stroke="${T("#e8e8f0")}" stroke-width="4" stroke-dasharray="${18 + i * 2} 8" transform="rotate(${i * 7 - 20} -50 0)"/>`;
  return s + poly(pp(90, -100, 180, -100, 180, 100, 90, 100), T("#f4f2ea"), { seed: 97611, w: 2 }); }
export function sandTray(o = {}) { const { T = (c) => c, pour = 1 } = o; let s = poly(pp(-320, 0, 320, 0, 360, -70, -360, -70), T("#2a2e3a"), { seed: 97620, w: 3 }) + poly(pp(-330, -60, 330, -60, 350, -80, -350, -80), T("#f4f4f2"), { seed: 97621, w: 2.4 });
  const hgt = 30 + 90 * pour; s += shape(pp(-70 - 140 * pour, -74, -20, -74 - hgt, 30, -74 - hgt * 0.9, 80 + 140 * pour, -74), T("#e2bc84"), { seed: 97622, w: 2.6 }) + dots(-60 - 100 * pour, -90 - hgt * 0.4, 120 + 200 * pour, hgt * 0.4, 30, { seed: 97623, r: 4, col: T("#b8905a") });
  return s; }
export function dnaPrint(o = {}) { const { T = (c) => c, region = "eu", seed = 97640 } = o; let s = poly(pp(-260, -360, 260, -360, 260, 360, -260, 360), T("#fbfaf4"), { seed, w: 3 });
  for (let c = 0; c < 4; c++) for (let r = 0; r < 12; r++) if (h2(c + seed, r) > 0.35) s += `<rect x="${-220 + c * 60}" y="${-320 + r * 26}" width="44" height="${8 + h2(r, c) * 8}" fill="${T(c === 3 ? "#3a4aa0" : "#3a3a44")}" opacity="${n(0.4 + 0.6 * h2(c, r + seed))}"/>`;
  s += g(worldMap({ T, hi: { [region]: 1 } }), { x: 0, y: 160, sx: 0.46, sy: 0.46 });
  for (let i = 0; i < 4; i++) s += poly(pp(30, -320 + i * 40, 30 + 160 - i * 30, -320 + i * 40, 30 + 160 - i * 30, -306 + i * 40, 30, -306 + i * 40), T("#c8c4b8"), { line: false });
  return s; }
// the investigation board: cork, pinned photos + the map, red strings from each clue to the one empty card
export const BOARD_PINS = [["shirt", -0.95, 0.3], ["shoe", -0.55, -0.35], ["sand", 0.55, 0.38], ["hanky", 0.95, -0.25], ["house", -0.95, -0.38], ["print", 0.15, -0.42]];
export function board(o = {}) { const { T = (c) => c, strings = 1, pins = 6 } = o; let s = poly(pp(-1200, -620, 1200, -620, 1200, 620, -1200, 620), T("#8a6a44"), { seed: 97700, w: 4 }) + poly(pp(-1160, -580, 1160, -580, 1160, 580, -1160, 580), T("#c89a62"), { seed: 97701, w: 2.6 }) + dots(-1140, -560, 2280, 1120, 140, { seed: 97702, r: 5, col: T("#a87a48") });
  s += g(worldMap({ T, hi: { kr: 0, na: 1, ea: 1 } }), { x: 380, y: -230, sx: 0.62, sy: 0.62 }) + shape(ell(380 + 0.62 * 330, -230 + 0.62 * -120, 12, 12, 8), T("#d8433a"), { w: 2 }) + shape(ell(380 + 0.62 * -300, -230 + 0.62 * -120, 12, 12, 8), T("#d8433a"), { w: 2 });
  const card0 = [0, 120]; const ends = BOARD_PINS.slice(0, pins).map(([k, x, y]) => [x * 1000, y * 1000]).concat([[380 + 0.62 * 330, -230 - 74], [380 - 0.62 * 300, -230 - 74]]);
  for (const [x, y] of ends) { const u = clamp(strings); s += ink(pp(x, y - 90, lerp(x, card0[0], u * 0.5) , lerp(y - 90, card0[1] - 140, u * 0.5) + 30 * u, lerp(x, card0[0], u), lerp(y - 90, card0[1] - 140, u)), { w: 8, col: T("#c8362e"), taper: 0.02 }); }
  BOARD_PINS.slice(0, pins).forEach(([k, x, y], i) => { s += g(photoCard({ T, kind: k, seed: 97710 + i * 10 }), { x: x * 1000, y: y * 1000, r: (h2(i, 4) - 0.5) * 8, sx: 1.5, sy: 1.5 }); });
  s += poly(pp(-164, -14, 176, -14, 176, 266, -164, 266), "#000000", { line: false }).replace("<path", '<path opacity="0.18"');   // the card's own shadow on the cork
  s += poly(pp(-170, -20, 170, -20, 170, 200, 110, 260, -170, 260), T("#fbfbf8"), { seed: 97790, w: 3.4 }) + poly(pp(170, 200, 110, 260, 124, 196), T("#e2e0d8"), { seed: 97792, w: 2.4 });   // THE EMPTY CARD, one corner curled
  s += shape(ell(14, 4, 15, 9, 8), "#000000", { line: false }).replace("<path", '<path opacity="0.3"') + shape(ell(0, -10, 16, 16, 8), T("#d8433a"), { seed: 97791, w: 2.4 }) + `<circle cx="-5" cy="-15" r="5" fill="#ffffff" opacity="0.7"/>`;   // the pin + its shadow
  return s; }
// the office (S27, S29, S32, S34): steel desks, the board on the back wall, blinds with the night outside, fluorescent
// tubes (cool) + a desk lamp (warm). 6 x 5 m.
export const OFF = { x0: -3, x1: 3, z0: 0, z1: 5, h: 2.6 };
export function offLights(o = {}) { return { amb: [0.5, 0.54, 0.66], moon: { dir: vnorm([0, 1, -0.3]), col: [0.25, 0.26, 0.26], k: 1 }, pts: [{ pos: [1.4, 1.2, 2.2], col: [1.0, 0.75, 0.45], R: 0.9, k: 0.7 }] }; }
export function office3(K, t = 0, o = {}) { const LS = offLights(o), R = OFF, S = bin(K), zb = R.z1 - 0.004; let s = `<rect width="1080" height="1920" fill="#3a4050"/>` + shell(K, LS, R, { cols: { back: "#d8dcd0", left: "#d0d4c8", right: "#d0d4c8" }, floor: "tile" });
  s += decal(K, [0, 1.55, zb], [1, 0, 0], [0, 1, 0], 0.001, () => board({ T: (c) => lit(LS, c, [0, 1.5, zb], [0, 0, -1]), strings: o.strings ?? 1, pins: o.pins ?? 6 }));
  for (const x of [-2.4, 2.4]) { const q = P3(K, [[x - 0.4, 1.0, zb], [x + 0.4, 1.0, zb], [x + 0.4, 2.1, zb], [x - 0.4, 2.1, zb]]); if (q) { s += poly(q, "#1e2a50", { seed: 9800 + x, w: 2.4 }); for (let y = 1.03; y < 2.1; y += 0.07) s += line3(K, [x - 0.4, y, zb - 0.01], [x + 0.4, y, zb - 0.01], { w: 3, col: "#b8bcc4" }); } }
  for (const z of [1.5, 3.5]) { s += box(K, LS, [-1.2, R.h - 0.06, z - 0.08], [1.2, R.h - 0.01, z + 0.08], "#fbfbf6", 9810 + z, { w: 1.8 }); const p = proj(K, [0, R.h - 0.07, z]); if (p) s += glow(p[0], p[1], 300, 80, "#f4fbff", 0.4); }
  // two steel desks + chairs, papers, mugs (steam), the lamp
  for (const [x, z] of [[-1.3, 2.4], [1.3, 2.4]]) S.add([x, 0.7, z], box(K, LS, [x - 0.7, 0.7, z - 0.4], [x + 0.7, 0.74, z + 0.4], "#a8aeb4", 9820 + x, { w: 2.4 }) + box(K, LS, [x + 0.2, 0, z - 0.38], [x + 0.68, 0.7, z + 0.38], "#9aa0a8", 9821 + x, { w: 2.2 }) + box(K, LS, [x - 0.68, 0, z - 0.38], [x - 0.64, 0.7, z + 0.38], "#9aa0a8", 9822 + x, { w: 2 }) + F(K, LS, quad([x - 0.5, 0.742, z - 0.25], [1, 0, 0], [0, 0, 1], 0.42, 0.3), [0, 1, 0], "#f4f2ea", 9823 + x, { w: 1.6 }) + F(K, LS, quad([x - 0.45, 0.745, z - 0.2], [1, 0, 0], [0, 0, 1], 0.4, 0.3), [0, 1, 0], "#ece8d8", 9824 + x, { w: 1.6 }), 0.2);
  S.add([1.8, 0.74, 2.5], tube3(K, [[1.8, 0.74, 2.6], [1.8, 1.05, 2.55], [1.6, 1.15, 2.45]], 0.012, "#2a2a30", 9830) + boxC(K, LS, [1.8, 0.74, 2.6], [0.14, 0.03, 0.12], "#2a2a30", 9831), 0);
  if (o.plaster) { const p = [-1.1, 0.745, 2.25]; S.add(p, decal(K, p, [1, 0, 0], [0, 0, 1], 0.0005, () => shoePrint({ cast: true, T: (c) => lit(LS, c, p, [0, 1, 0]) })), 0); }
  s += pools(K, R, { pos: [1.6, 1.0, 2.45] }, { col: "#ffc070", r: 0.8, op: 0.35 });
  for (const a of o.actors || []) actor(K, S, LS, a);
  return s + S.out(); }
// the evidence room (S25a-d): a long table with a white sheet, seen from above; the items laid one per beat (o.n)
export function evidence3(K, t = 0, o = {}) { const LS = { amb: [0.62, 0.64, 0.72], moon: { dir: vnorm([0.2, 1, -0.3]), col: [0.3, 0.3, 0.28], k: 1 }, pts: [] }, S = bin(K); let s = `<rect width="1080" height="1920" fill="#4a505e"/>` + F(K, LS, [[-3, 0, -1], [3, 0, -1], [3, 0, 5], [-3, 0, 5]], [0, 1, 0], "#7a8088", 9900, { line: false });
  s += box(K, LS, [-0.9, 0.7, 0.5], [0.9, 0.76, 3.5], "#8a8e94", 9901, { w: 2.6 }) + F(K, LS, [[-0.85, 0.762, 0.55], [0.85, 0.762, 0.55], [0.85, 0.762, 3.45], [-0.85, 0.762, 3.45]], [0, 1, 0], "#f6f6f2", 9902, { w: 2.4 }) + grid3(K, [-0.85, 0.763, 0.55], [1, 0, 0], [0, 0, 1], 1.7, 2.9, 0.58, lit(LS, "#dcdcd8", [0, 0.76, 2], [0, 1, 0]), 2, 0.5);
  const T = (c) => lit(LS, c, [0, 0.76, 2], [0, 1, 0]), N = o.n ?? 4, items = [[jacketFlat, [0, 0.765, 2.75], 0.00075], [hatFlat, [-0.42, 0.765, 1.4], 0.00075], [glovesFlat, [0.4, 0.765, 1.65], 0.00062], [knifeBroken, [0.05, 0.765, 0.95], 0.00055]];
  items.slice(0, N).forEach(([fn, p, m], i) => { const drop = i === N - 1 ? 1 - ease(ramp(t, 0, 0.25)) : 0; s += `<g opacity="${n((1 - drop) * 100) / 100}">` + decal(K, vadd(p, [0, drop * 0.05, 0]), [1, 0, 0], [0, 0, 1], m, () => fn({ T })) + decal(K, vadd(p, [0.32, 0, -0.18]), [1, 0, 0], [0, 0.6, 0.8], 0.0004, () => tent({ T, k: i + 1 })) + `</g>`; });
  return s; }
// the lab bench (S26 card, S30 sand, S31 printouts): a dark bench, a hooded lamp's warm pool, the forensic officer
export function lab3(K, t = 0, o = {}) { const LS = { amb: [0.36, 0.4, 0.56], moon: { dir: vnorm([0, 1, -0.3]), col: [0.12, 0.12, 0.12], k: 1 }, pts: [{ pos: [0, 1.4, 2.0], col: [1.0, 0.82, 0.56], R: 0.7, k: 1.3 }] }, S = bin(K), R = { x0: -2, x1: 2, z0: 0, z1: 3, h: 2.5 };
  let s = `<rect width="1080" height="1920" fill="#2a3040"/>` + shell(K, LS, R, { cols: { back: "#c8ccd0", left: "#c0c4c8", right: "#c0c4c8" }, floor: "tile" });
  for (let i = 0; i < 4; i++) S.add([-1.5 + i * 0.3, 1.6, 2.9], box(K, LS, [-1.7 + i * 0.3, 1.4, 2.8], [-1.55 + i * 0.3, 1.4 + 0.18 + 0.05 * i, 2.95], ["#e8eef4", "#d8e8d8", "#e8e0d0", "#d0d8e8"][i], 9950 + i, { w: 2 }), 0);
  S.add([0, 0.85, 2.0], box(K, LS, [-1.4, 0.85, 1.6], [1.4, 0.9, 2.6], "#3a3e48", 9960, { w: 2.6 }) + box(K, LS, [-1.4, 0, 1.62], [1.4, 0.85, 2.6], "#5a6070", 9961, { w: 2.4 }), 0.3);
  S.add([0, 1.4, 2.0], boxC(K, LS, [0.5, 0.9, 2.4], [0.16, 0.03, 0.12], "#4a4e58", 9964) + tube3(K, [[0.5, 0.93, 2.4], [0.5, 1.5, 2.32]], 0.014, "#5a5e68", 9962) + tube3(K, [[0.5, 1.5, 2.32], [0.06, 1.52, 2.06]], 0.014, "#5a5e68", 9965) + (() => { const j = proj(K, [0.5, 1.5, 2.32]), p = proj(K, [0.06, 1.52, 2.06]); if (!p) return ""; const k = K.f3 / toCam(K, [0.06, 1.5, 2.06])[2]; return (j ? `<circle cx="${n(j[0])}" cy="${n(j[1])}" r="${n(k * 0.022)}" fill="#3a3e48" stroke="#1b1826" stroke-width="2.4"/>` : "") + shape(pp(p[0] - k * 0.03, p[1], p[0] + k * 0.03, p[1], p[0] + k * 0.11, p[1] + k * 0.1, p[0] - k * 0.11, p[1] + k * 0.1), "#5a5e68", { seed: 9963, w: 3 }) + shape(ell(p[0], p[1] + k * 0.1, k * 0.11, k * 0.025, 12), "#ffe8b0", { seed: 9966, w: 2.4 }) + glow(p[0], p[1] + k * 0.14, k * 0.25, k * 0.1, "#ffe0a0", 0.6); })(), -0.3);
  for (const a of o.actors || []) actor(K, S, LS, a);
  s += S.out(); const S2 = bin(K); s += pool3(K, [0, 0.905, 2.0], [1, 0, 0], [0, 0, 1], 0.55, "#ffd090", 0.55);
  const T0 = (p) => (c) => lit(LS, c, p, [0, 1, -0.3]);
  if (o.sand != null) { const p = [0, 0.9, 1.95]; S2.add(p, card(K, p, 0.00055, () => sandTray({ T: T0(p), pour: o.sand }), { minZ: 0.2 })?.svg || "", 0); }
  if (o.card) { const p = [-0.35, 0.905, 1.9]; S2.add(p, decal(K, p, [1, 0, 0], [0, 0.3, 0.95], 0.0005, () => printCard({ T: T0(p) })) + decal(K, [0.3, 0.905, 1.85], [0.9, 0, 0.3], [-0.1, 0.3, 0.95], 0.00045, () => swab({ T: T0(p) })), 0); }
  if (o.dna != null) { const u = o.dna; for (const [i, r] of [[0, "eu"], [1, "ea"]]) { const x = (i ? 1 : -1) * lerp(0.46, 0.19, ease(u)), p = [x, 0.905, 1.95]; S2.add(p, decal(K, p, [1, 0, 0], [0, 0.15, 0.99], 0.0006, () => dnaPrint({ T: T0(p), region: r, seed: 97640 + i * 7 })), -0.01 * i); } }
  return s + S2.out(); }
// the shop (S28): a clothes rail of sweatshirts in many colours; ONE grey with purple sleeves in the warm spot
export function shop3(K, t = 0, o = {}) { const LS = { amb: [0.62, 0.62, 0.66], moon: { dir: vnorm([0, 1, -0.4]), col: [0.25, 0.24, 0.22], k: 1 }, pts: [{ pos: [0.1, 1.6, 1.8], col: [1.0, 0.85, 0.6], R: 0.6, k: 0.7 }] }, S = bin(K), R = { x0: -2.5, x1: 2.5, z0: 0, z1: 3, h: 2.6 };
  let s = `<rect width="1080" height="1920" fill="#6a6a70"/>` + shell(K, LS, R, { cols: { back: "#efe8dc" } });
  s += tube3(K, [[-2.2, 1.6, 2.0], [2.2, 1.6, 2.0]], 0.016, "#d8dce4", 9700) + line3(K, [-2.2, 1.612, 1.992], [2.2, 1.612, 1.992], { w: 3, col: "#ffffff", op: 0.7 }); for (const x of [-1.9, 0, 1.9]) s += box(K, LS, [x - 0.015, 1.58, 2.0], [x + 0.015, 1.62, R.z1], "#b8bcc4", 9701, { w: 1.8 }) + box(K, LS, [x - 0.05, 1.5, R.z1 - 0.02], [x + 0.05, 1.68, R.z1], "#b8bcc4", 9702, { w: 1.8 });
  const cols = [["#2a3456", "#2a3456"], ["#3a3a40", "#3a3a40"], ["#6a4a32", "#6a4a32"], ["#2a3456", "#2a3456"], [SG.sweat, SG.sleeve], ["#3a3a40", "#3a3a40"], ["#6a4a32", "#6a4a32"], ["#2a3456", "#2a3456"], ["#3a3a40", "#3a3a40"]];
  cols.forEach(([b, sl], i) => { const x = -1.6 + i * 0.4, hero = i === 4, p = [x, 1.2, 2.0 - (hero ? 0.04 : 0)]; /* Sol r1 #32: hooks ON the rail (1.6 - 0.4 m), hems 0.9 m clear of the floor */ S.add(p, card(K, p, 0.00085, () => sweatshirt({ T: (c) => lit(LS, c, vadd(p, [0, 0.4, 0]), [0, 0, -1]), body: b, sleeve: sl, hanger: true, seed: 97200 + i * 9 }), { minZ: 0.2, ay: 0 })?.svg || "", hero ? -0.2 : 0); });
  s += S.out() + (() => { const p = proj(K, [0.0, 1.2, 1.9]); return p ? glow(p[0], p[1], 360, 520, "#fff0c8", 0.35) : ""; })();
  return s; }
// --- police shots
// S25: one item per beat; the camera looks down at the item just laid (it settles onto the sheet in 0.25 s)
[[1, [0, 0.76, 2.75]], [2, [-0.42, 0.76, 1.4]], [3, [0.4, 0.76, 1.65]], [4, [0.05, 0.76, 0.95]]].forEach(([k, p], i) => { SHOTS["S25" + "abcd"[i]] = { set: evidence3, cam: [cam([p[0] + 0.05, 1.55, p[2] - 0.5], p, i === 0 ? 760 : 1250), cam([p[0] + 0.05, 1.5, p[2] - 0.46], p, i === 0 ? 760 : 1250)], o: (u, t) => ({ n: k }) }; });
SHOTS.S26 = { set: lab3, cam: [cam([0.1, 1.4, 1.05], [0.05, 1.0, 2.2], 1150), cam([0.08, 1.38, 1.15], [0.05, 1.0, 2.2], 1150)], o: (u, t) => ({ card: true, actors: [{ who: "forensic", pos: [-0.5, 0, 2.75], f: { view: -0.4, t, e: { look: [-0.6, 0.6], mouth: "line" }, arms: { L: { wr: [-180, -1150], pose: "pinch", bend: 1, front: true, prop: HELD.swab((c) => c) }, R: "down" } } }] }) };
SHOTS.S27 = { set: office3, cam: [cam([0.25, 1.45, 2.75], [-0.1, 1.3, 5], 1000), cam([0.22, 1.45, 2.85], [-0.1, 1.3, 5], 1000)], o: (u, t) => ({ pins: 3, strings: 0, actors: [{ who: "detA", pos: [-0.75, 0, 4.35], f: { view: -0.55, t, e: { look: [-0.7, -0.5], mouth: "line" }, arms: { L: { wr: [-420, -1500], pose: "palm", bend: -1, prop: HELD.photo((c) => c) }, R: "pocket" } } }, { who: "detB", pos: [0.42, 0, 4.0], f: { view: -0.35, t, e: { mouth: "soft", look: [-0.6, -0.3] }, arms: { L: { wr: [60, -1090], pose: "hold", d: 60, bar: "#e8e4dc", bend: 1, front: true, prop: HELD.mug((c) => c) }, R: "pocket" } } }] }) };
SHOTS.S28 = { set: shop3, cam: [cam([0.35, 1.25, 0.2], [0.0, 0.9, 2.0], 1350), cam([0.25, 1.22, 0.45], [0.0, 0.9, 2.0], 1350)], o: () => ({}) };
SHOTS.S29 = { set: office3, cam: [cam([-0.62, 1.55, 2.05], [-1.0, 1.42, 3.05], 1250), cam([-0.64, 1.55, 2.12], [-1.0, 1.44, 3.05], 1250)], o: (u, t) => ({ plaster: false, actors: [{ who: "detA", pos: [-1.0, 0, 3.05], f: { view: 0.4, t, e: { knit: true, blink: 0.6, mouth: "frown" }, head: { tilt: 6 }, arms: { L: (() => { const lf = ease(ramp(t, 3.0, 3.5)), ang = -20, ra = ang * PI / 180, pin = [lerp(70, 58, lf), lerp(-1420, -1468, lf)]; return { wr: [pin[0] - 103 * Math.sin(ra), pin[1] + 103 * Math.cos(ra)], ang, pose: "pinch", bend: 1, front: true, prop: HELD.hankyPinch((c) => c) }; })(), R: "pocket" } } }] }) };   // Sol r1 #34: a folded corner pinched, the elbow a little forward, a small lift toward the nose on "smelled" (3.0-3.5 s into the shot)
// Sol r1 #33: S29 opens on the plaster cast of the shoe print on the table (the sole's tread of chevrons and circles), pushing in slowly
SHOTS.S29b = { set: office3, cam: [cam([-0.62, 1.5, 1.45], [-1.1, 0.75, 2.3], 1250), cam([-0.8, 1.3, 1.62], [-1.1, 0.75, 2.3], 1250)], o: (u, t) => ({ plaster: true }) };
SHOTS.S30 = { set: lab3, cam: [cam([0.25, 1.3, 1.15], [0.0, 0.95, 1.95], 1300), cam([0.22, 1.28, 1.25], [0.0, 0.95, 1.95], 1300)], o: (u, t) => ({ sand: 0.3 + 0.7 * ease(ramp(t, 0.1, 2.0)), actors: [{ who: "forensic", pos: [0.15, 0, 2.75], f: { view: 0.2, lean: 18, t, e: { look: [0.0, 0.8], mouth: "line" }, arms: { L: { wr: [-60, -1120], pose: "hold", d: 60, bar: "#d8d2c0", bend: 1, front: true, prop: HELD.jar((c) => c) }, R: { wr: [140, -1000], pose: "palm", bend: 1 } } } }] }) };
SHOTS.S31 = { set: lab3, cam: [cam([0.0, 1.62, 1.42], [0.0, 0.9, 1.98], 1100)], o: (u, t) => ({ dna: ramp(t, 0.2, 1.6) }) };
SHOTS.S32 = { set: office3, cam: [cam([0.0, 1.5, 3.25], [0, 1.5, 5], 1050), cam([0.0, 1.5, 3.4], [0, 1.5, 5], 1050)], o: () => ({ strings: 1 }) };
SHOTS.S34 = { set: office3, cam: [cam([0.0, 1.45, 3.3], [0, 1.45, 5], 1100), cam([0.0, 1.43, 4.35], [0, 1.43, 5], 1100)], o: () => ({ strings: 1 }) };
SHOTS.S26b = SHOTS.S26;
const tyvek = "#e8ecf2", blueG = "#3a6ad0";
export function s26insert(beat, t = 0) { let s = "";
  if (beat === 0) {   // a black powder print on the white fridge door under a lifting strip; the glove peels the strip from its far end back toward the print: what the strip lifts leaves the door and rides on the flap (Sol r1 #29)
    const A = [300, 1330], B = [760, 760], D = [B[0] - A[0], B[1] - A[1]], len = Math.hypot(D[0], D[1]), dir = [D[0] / len, D[1] / len], nn = [-dir[1], dir[0]], hw = 48, pp_ = 0.3 + 0.62 * ease(ramp(t, 0.15, 1.5));
    const L = [B[0] - D[0] * pp_, B[1] - D[1] * pp_], dl = [0.5, -0.86], flen = len * pp_ * 0.8, E = [L[0] + dl[0] * flen, L[1] + dl[1] * flen];   // peel line, flap direction (up the picture), flap tip
    const Q = (c, a, b) => `${n(c[0] + nn[0] * a + (b ? b[0] : 0))},${n(c[1] + nn[1] * a + (b ? b[1] : 0))}`, cid = uid("pk"), fid = uid("pf");
    const ridges = () => { let r = ""; for (let k = 0; k < 15; k++) { const rx = 22 + k * 10, ry = 30 + k * 12.5, per = 2 * PI * Math.sqrt((rx * rx + ry * ry) / 2); r += `<ellipse cx="540" cy="980" rx="${rx}" ry="${ry}" fill="none" stroke="#1b1a20" stroke-width="6" stroke-dasharray="${n(per * (0.2 + 0.2 * h2(k, 5)))} ${n(per * 0.035)} ${n(per * (0.15 + 0.2 * h2(k, 6)))} ${n(per * 0.03)}" transform="rotate(${n(-8 + 4 * h2(k, 7))} 540 980)"/>`; } return r; };
    let dots = ""; for (let i = 0; i < 260; i++) dots += `<circle cx="${n(540 + (h2(i, 1) - 0.5) * 560)}" cy="${n(980 + (h2(i, 2) - 0.5) * 620)}" r="${n(1 + h2(i, 3) * 2.5)}" fill="#2a2a30" opacity="${n(0.15 + 0.3 * h2(i, 4))}"/>`;
    s += `<rect width="1080" height="1920" fill="#e6e4dc"/><rect x="0" y="0" width="70" height="1920" fill="#c8c6be"/>` + ink(pp(70, 0, 70, 1920), { w: 4 }) + glow(560, 900, 600, 700, "#fffaf0", 0.5);
    // the door: the print, minus the strip's footprint beyond the peel line (that part is on the flap now)
    s += `<clipPath id="${cid}"><path clip-rule="evenodd" d="M0,0 H1080 V1920 H0 Z M${Q(L, hw)} L${Q(B, hw)} L${Q(B, -hw)} L${Q(L, -hw)} Z"/></clipPath><g clip-path="url(#${cid})"><g transform="translate(-110 200)">${dots}${ridges()}</g></g>`;
    // the strip still stuck: A .. peel line
    s += `<path d="M${Q(A, hw)} L${Q(L, hw)} L${Q(L, -hw)} L${Q(A, -hw)} Z" fill="#ffffff" opacity="0.35" stroke="#8a8a90" stroke-width="3"/>`;
    // the flap: peel line -> tip, carrying the ridges (the print mapped onto it: its length along the strip shortened 0.8 and turned up the picture)
    const a_ = dl[0] * dir[0] * 0.8 + nn[0] * nn[0], b_ = dl[1] * dir[0] * 0.8 + nn[1] * nn[0], c_ = dl[0] * dir[1] * 0.8 + nn[0] * nn[1], d_ = dl[1] * dir[1] * 0.8 + nn[1] * nn[1], e_ = L[0] - (a_ * L[0] + c_ * L[1]), f_ = L[1] - (b_ * L[0] + d_ * L[1]);
    s += `<clipPath id="${fid}"><path d="M${Q(L, hw)} L${Q(E, hw)} L${Q(E, -hw)} L${Q(L, -hw)} Z"/></clipPath><path d="M${Q(L, hw)} L${Q(E, hw)} L${Q(E, -hw)} L${Q(L, -hw)} Z" fill="#f4f4f0" opacity="0.88" stroke="#8a8a90" stroke-width="3"/>`
      + `<g clip-path="url(#${fid})"><g transform="matrix(${[a_, b_, c_, d_, e_, f_].map((v) => n(v * 1e4) / 1e4).join(",")})"><g transform="translate(-110 200)">${ridges()}</g></g></g>`;
    s += attachedArm({ root: { edge: "right", at: 0.3 }, hand: { x: E[0] + 40, y: E[1] - 20 }, pose: "pinch", sleeve: tyvek, skin: blueG, scale: 1.1 });
  } else if (beat === 1) {   // the swab (a red cap, a clean white tip) drops into a clear evidence bag with a coloured seal strip: no lettering (Sol r1 #30; director: no letters)
    const yc = lerp(180, 900, ease(ramp(t, 0.1, 0.95))), x = 540, rel = ease(ramp(t, 1.0, 1.28)), hy = yc - 200 - 320 * rel;
    s += `<rect width="1080" height="1920" fill="#2e323e"/>` + glow(540, 1200, 600, 500, "#ffd090", 0.35);
    s += poly(pp(270, 790, 810, 790, 800, 1560, 280, 1560), "#bcc6d0", { seed: 9980, w: 3 }).replace("<path", '<path fill-opacity="0.18"');   // the bag's back wall
    s += poly(pp(x - 12, yc - 200, x + 12, yc - 200, x + 12, yc + 540, x - 12, yc + 540), "#f2efe6", { seed: 9995, w: 3 }) + shape(ell(x, yc + 566, 26, 52, 12), "#fbf9f2", { seed: 9996, w: 2.6 }) + ink(pp(x - 4, yc + 50, x - 4, yc + 500), { w: 4, col: "#ffffff", op: 0.7 });   // the stick + the clean cotton tip
    s += poly(pp(x - 36, yc - 70, x + 36, yc - 70, x + 32, yc + 40, x - 32, yc + 40), "#d8433a", { seed: 9997, w: 3 }) + ink(pp(x - 20, yc - 56, x - 20, yc + 24), { w: 5, col: "#ff9a8a", op: 0.8 });   // the red cap
    s += poly(pp(270, 790, 810, 790, 800, 1560, 280, 1560), "#dfe8f0", { seed: 9983, w: 3.4 }).replace("<path", '<path fill-opacity="0.22"') + ink(pp(300, 840, 292, 1500), { w: 8, col: "#ffffff", op: 0.35 }) + ink(pp(300, 1480, 790, 1486), { w: 3, col: "#8a96a6", op: 0.7 });   // the clear front film, a highlight, the bottom weld
    s += poly(pp(262, 760, 818, 760, 818, 836, 262, 836), "#d8433a", { seed: 9984, w: 3.4 }) + Array.from({ length: 9 }, (_, k) => poly(pp(280 + k * 62, 760, 310 + k * 62, 760, 290 + k * 62, 836, 260 + k * 62, 836), "#f6d44a", { seed: 9985 + k, w: 1.6 })).join("") + ink(pp(262, 842, 818, 842), { w: 5, col: "#8a96a6" });   // the coloured seal strip, closed
    s += attachedArm({ root: { edge: "top", at: 0.62 }, hand: { x: x + 30, y: hy }, pose: "pinch", sleeve: tyvek, skin: blueG, scale: 1.0 });
  } else {   // the result: a card of band rows under the lamp
    s += `<rect width="1080" height="1920" fill="#2e323e"/>` + glow(540, 960, 700, 700, "#ffd090", 0.45);
    s += poly(pp(160, 560, 920, 540, 940, 1380, 140, 1400), "#fbfaf4", { seed: 9970, w: 3.4 });
    for (let c = 0; c < 6; c++) { const x0 = 220 + c * 115; s += ink(pp(x0 + 40, 600, x0 + 40, 1340), { w: 2, col: "#c8c4b8" }); for (let r = 0; r < 14; r++) if (h2(c + 3, r) > 0.4) s += `<rect x="${x0}" y="${640 + r * 50}" width="84" height="${n(9 + h2(r, c) * 6)}" fill="${c === 5 ? "#3a4aa0" : "#26262e"}" opacity="${n(0.5 + 0.5 * h2(c, r))}"/>`; }
    s += attachedArm({ root: { edge: "bottom", at: 0.85 }, hand: { x: 900, y: 1390 }, pose: "pinch", sleeve: tyvek, skin: blueG, scale: 0.9 });
  }
  return s; }
SHOTS.S26 = { draw: (u, t) => s26insert(u < 1 / 3 ? 0 : u < 2 / 3 ? 1 : 2, t) };
SHOTS.S26b = SHOTS.S26;
SHOTS.S30 = { set: lab3, cam: [cam([0.04, 1.45, 1.32], [0.0, 0.95, 1.95], 1150), cam([0.04, 1.44, 1.36], [0.0, 0.95, 1.95], 1150)], o: () => ({ sand: 0.02 }), over: (K, u, t) => { const tp = proj(K, [0, 0.905, 1.95]); if (!tp) return ""; const k = K.f3 / toCam(K, [0, 0.9, 1.95])[2], bx = tp[0] - 60, by = tp[1] - 380, hk = clamp(ease(ramp(t, 0.1, 2.0)) * 0.9 + 0.1);
    // Sol r1 #35: the heap sits INSIDE the tray (its base on the back edge of the white lip, 74 design units above the tray's origin), never in front of / through the lip
    const sc = k * 0.00055, yb = tp[1] - 74 * sc, hw = Math.min(160 * hk + 30, 300 * sc), hh = hw / 4; let s = "";
    s += shape(pp(tp[0] - hw, yb, tp[0] - hw * 0.6, yb - hh * 0.8, tp[0], yb - hh, tp[0] + hw * 0.6, yb - hh * 0.8, tp[0] + hw, yb), "#d8c08a", { seed: 9900, w: 3 });
    for (let i = 0; i < 40; i++) { const dx = (h2(i, 1) - 0.5) * hw * 1.7, up = h2(i, 2) * hh * 0.7 * (1 - Math.abs(dx) / (hw * 0.9)); s += `<circle cx="${n(tp[0] + dx)}" cy="${n(yb - 3 - Math.max(0, up))}" r="${n(2 + h2(i, 3) * 2)}" fill="#c8b07a"/>`; }
    for (let i = 0; i < 8; i++) s += glint(tp[0] + (h2(i, 5) - 0.5) * hw * 1.2, yb - hh * 0.6 + h2(i, 6) * hh * 0.4, 5);
    const mx = bx + 85, my = by + 107;   // the bag's mouth (the spout's end after the bag's 28 deg turn): a lit rim, the stream leaves from inside it
    s += ink(pp(mx, my, tp[0] - 4, (my + yb) / 2, tp[0], yb - hh), { w: 6, col: "#d8c08a", taper: 0.6 }) + Array.from({ length: 14 }, (_, i) => `<circle cx="${n(lerp(mx, tp[0] - 4, i / 14) + (h2(i, 8) - 0.5) * 8)}" cy="${n(lerp(my, yb - hh, i / 14))}" r="3" fill="#d8c08a"/>`).join("");
    s += `<g transform="rotate(28 ${n(bx)} ${n(by)})">` + shape(pp(bx - 110, by - 60, bx + 110, by - 66, bx + 120, by + 60, bx - 116, by + 64), "#1e1f26", { seed: 9901, w: 3.4 }) + ink(pp(bx - 100, by - 30, bx + 100, by - 34), { w: 4, col: "#5a5c6a" }) + shape(pp(bx + 100, by + 30, bx + 150, by + 50, bx + 120, by + 80), "#1e1f26", { seed: 9902, w: 3 }) + `</g>` + `<ellipse cx="${n(mx)}" cy="${n(my)}" rx="24" ry="11" transform="rotate(28 ${n(mx)} ${n(my)})" fill="#0c0c12" stroke="#8a8c9a" stroke-width="5"/>`;
    s = attachedArm({ root: { edge: "top", at: 0.2 }, hand: { x: bx - 150, y: by - 60 }, pose: "grip", sleeve: tyvek, skin: blueG, scale: 0.6 }) + attachedArm({ root: { edge: "top", at: 0.78 }, hand: { x: bx + 160, y: by + 40 }, pose: "pinch", sleeve: tyvek, skin: blueG, scale: 0.6 }) + s;
    return s; } };
SHOTS.S27 = { draw: (u, t) => { const e = ease(u), K = mkCam(lerp3([0.25, 1.45, 2.75], [0.22, 1.45, 2.85], e), [-0.1, 1.3, 5], 1000), zb = OFF.z1 - 0.004, pos = [-0.7, 0, 4.45], P0 = proj(K, pos), sc = K.f3 / toCam(K, pos)[2] * MPP, tgt = proj(K, [-0.95, 1.55 + 0.3 - 0.02, zb]);
    // Sol r1 #31: the rear detective's index TIP lands on the pin (the wrist is placed back from it along the hand: tip = wrist +
    // R(ang) * (-66, -328) * 0.52), 4 cm short before the press; the front detective's fist closes round the mug's HANDLE (the mug
    // mirrored, its handle on the hand's side, the handle is the fist's bar)
    const pin = [(tgt[0] - P0[0]) / sc, (tgt[1] - P0[1]) / sc], press = ease(ramp(t, 0.4, 1.0)), pa = -12, ra = pa * PI / 180, tip = [(-66 * Math.cos(ra) + 328 * Math.sin(ra)) * 0.52, (-66 * Math.sin(ra) - 328 * Math.cos(ra)) * 0.52], fd = [Math.sin(ra), -Math.cos(ra)];
    const wr = [pin[0] - tip[0] - fd[0] * 40 * (1 - press), pin[1] - tip[1] - fd[1] * 40 * (1 - press)];
    const mugAt = (W) => `<g transform="translate(${n(W[0] + 62 + 96)},${n(W[1] + 80)}) scale(-1,1)"><g transform="translate(0,-70)">${shape(pp(-60, -80, 60, -80, 56, 60, -56, 60), "#e8e4dc", { seed: 91020, w: 3.4 }) + shape(ell(0, -80, 60, 14, 12), "#5a3a26", { seed: 91021, w: 2.6 }) + ink(pp(60, -50, 96, -30, 96, 10, 58, 30), { w: 12, col: "#e8e4dc", seed: 91022 }) + ink(pp(-60, -30, 56, -30), { w: 8, col: "#7a9ab8", seed: 91023 })}</g></g>`;
    let s = office3(K, t, { pins: 3, strings: 0, actors: [{ who: "detA", pos, f: { view: 0.55, back: true, t, arms: { L: { wr, ang: pa, pose: "point", bend: -1, front: true }, R: "pocket" } } }, { who: "detB", pos: [0.42, 0, 4.0], f: { view: -0.35, pose: "stand", t, e: { mouth: "soft", look: [-0.6, -0.3] }, arms: { L: { wr: [60, -1090], ang: 90, pose: "hold", d: 30, bend: 1, front: true, prop: (W) => mugAt(W) }, R: "pocket" } } }] });
    s += shape(ell(tgt[0] + 6, tgt[1] - 4, 15, 15, 8), "#d8433a", { seed: 9905, w: 2.4 }) + shape(ell(tgt[0] + 14, tgt[1] + 4, 12, 7, 8), "#000000", { line: false }).replace("<path", '<path opacity="0.3"');
    return s; } };

// S01b: low by the cup of four toothbrushes, his sneaker steps down past it onto the counter (0-1.2 s of its own time)
//S01b moved
SHOTS.S17 = { set: bath3, cam: [cam([-0.5, 1.42, -0.15], [-0.68, 0.3, 0.85], 950), cam([-0.5, 1.4, -0.1], [-0.68, 0.3, 0.85], 950)], o: (u, t) => ({ open: 0.3, lid: 0, papers: 0.3 + 0.7 * ease(ramp(t, 0, 2.5)), empty: true, dump: ramp(t, 1.72, 2.9) }) };   // Sol r1 #23: the fingers open on "dumped" (1.72 s into the shot), the sheets fall till ~2.9 s
// every shot in story order, with what a stranger would call it (the phone sheet)
export const SHOT_LIST = [["S01a", "the window slides open, a glove on the sill"], ["S01b", "a sneaker steps down past the toothbrushes"], ["S02", "his shadow slides past two closed doors"], ["S03", "a masked man eats ice cream at the open fridge"], ["S04", "over his shoulder: four empty cups"], ["S05", "dark stairs up to the closed doors"], ["S05b", "the family photo on the fridge"], ["S06", "the house from the park, one lit window, a shape"], ["S07", "calendar, 30 crossed; clock 11:30; New Year pine"], ["S08", "the lone house among empty lots"], ["S09", "four lit houses, the lights go out"], ["S10a", "he climbs the fence"], ["S10b", "his shoe on the AC box"], ["S10c", "the bathroom window from outside, a glove"], ["S11", "the boy's door ajar, night light, toy train"], ["S12", "legs running up the stairs, hand on the rail"], ["S13", "the knife block, one knife lifts out"], ["S14", "hall clock 12:05, the light under a door goes out"], ["S15", "his gloved fist, clenched"], ["S16", "he patches himself from their first aid kit"], ["S17", "papers dumped in the bathtub"], ["S18", "the table: cups, tea bottles, melon rind"], ["S19", "the computer wakes in the dark study"], ["S20", "screen glow on the empty chair, 1:23"], ["S21", "dawn: the dent in the sofa"], ["S22", "grandma at the door with her key"], ["S23", "her view: the cups still on the table"], ["S24", "police tape, the table from above"], ["S25a", "evidence: his jacket"], ["S25b", "evidence: his hat"], ["S25c", "evidence: his gloves"], ["S25d", "evidence: his broken knife"], ["S26", "the lab: a lifted print, a swab"], ["S27", "detectives pin photos, coffee"], ["S28", "a rack of sweatshirts, one grey with purple sleeves"], ["S29", "a detective sniffs the handkerchief"], ["S30", "sand poured on a tray"], ["S31", "two DNA printouts slide together"], ["S32", "the board: every string ends at one empty card"], ["S33", "officers bow at the gate, flowers"], ["S34", "the empty card"], ["S35", "the window open a crack, the toothbrushes"]];
SHOTS.S05b = { set: kitchen3, cam: [cam([0.97, 0.72, 2.9], [0.95, 0.68, 3.32], 1500), cam([0.95, 0.71, 3.06], [0.95, 0.71, 3.32], 1500)], o: () => ({ fridge: 0 }) };

// ================================================================ v2: one leg (hip -> knee -> ankle in world metres), cropped
// only by the frame or a window, never cut: jeans with a moon side + rim, 3 crease wedges at the knee, the jacket hem
// over the hip; the white sneaker in 3/4 side view (upper, sole band, toe cap, 4 lace bars, heel tab, the hem bunching)
export function sneaker(o = {}) { const { T = (c) => c, d = 1, seed = 98000 } = o; let s = "";
  s += shape(pp(-200 * d, 10, -190 * d, -80, -120 * d, -120, -20 * d, -130, 80 * d, -90, 190 * d, -40, 215 * d, 0, 205 * d, 24, -200 * d, 26), T("#dfe3f2"), { seed, w: 4 });
  s += poly(pp(-205 * d, 2, 214 * d, 2, 206 * d, 30, -200 * d, 30), T("#aeb6d6"), { seed: seed + 1, w: 3 }) + ink(pp(110 * d, -70, 150 * d, -30, 160 * d, 0), { w: 4, col: T("#9aa4c4"), seed: seed + 2 });
  for (let i = 0; i < 4; i++) s += ink(pp((-40 + i * 34) * d, -128 + i * 10, (-20 + i * 34) * d, -104 + i * 10), { w: 6, col: T("#8a94b8"), seed: seed + 3 + i });
  s += poly(pp(-205 * d, -70, -185 * d, -76, -180 * d, -20, -202 * d, -16), T("#8a94b8"), { seed: seed + 8, w: 2.4 }) + ink(pp(-150 * d, -40, 60 * d, -36), { w: 5, col: T("#b8c0dc"), seed: seed + 9 });
  return s; }
// Sol r1 #2: a defined knee (the bend held in a short span round the knee point, creases inside it) and ankle (the shin narrows
// above it, the hem flares a little over the shoe) instead of one even tube
export function leg3(K, LS, hip, knee, ank, o = {}) { const P = [hip, knee, ank].map((p) => proj(K, p)); if (P.some((q) => !q)) return ""; const k = (p) => K.f3 / Math.max(0.2, toCam(K, p)[2]);
  const nr = [0.4, 0.3, -1], J = lit(LS, SG.jeans, knee, nr), W = [(o.w0 ?? 0.14) * k(hip), 0.12 * k(knee), 0.095 * k(ank)];
  const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], PP = [P[0], L2(P[0], P[1], 0.84), P[1], L2(P[1], P[2], 0.14), L2(P[1], P[2], 0.82), P[2]], WW = [W[0], W[1] * 1.04, W[1], W[1] * 0.97, W[2] * 0.9, W[2] * 1.06];
  let s = tube(PP, WW, J, { seed: 98100, w: 4 }) + ink(PP.map((q, i) => [q[0] + WW[i] * 0.38, q[1]]), { w: 5, col: mix(J, "#8fa6d8", 0.5), seed: 98101 });
  for (let i = 0; i < 3; i++) { const c = P[1], r = W[1] * 0.5; s += shape(pp(c[0] - r * 0.6, c[1] - r * (0.5 - i * 0.4), c[0] + r * 0.1, c[1] - r * (0.38 - i * 0.4), c[0] - r * 0.4, c[1] - r * (0.2 - i * 0.4)), mix(J, "#000000", 0.35), { seed: 98110 + i, line: false }); }
  const a = P[2], kk = k(ank) * (o.shoeK ?? 0.00075), dir = o.dir ?? 1;
  if (!o.noShoe) s += `<g transform="translate(${n(a[0] + dir * 30 * kk)},${n(a[1] + 70 * kk)}) scale(${ns(kk)})">${sneaker({ T: o.shoeT || ((c) => lit(LS, c, ank, [0.3, 0.6, -0.7])), d: dir })}</g>`;
  s += ink([[a[0] - W[2] * 0.6, a[1] - 6], [a[0], a[1] + 4], [a[0] + W[2] * 0.6, a[1] - 6]], { w: 5, col: mix(J, "#000000", 0.3), seed: 98120 });   // the hem bunching over the shoe
  return s; }
// S01b: low by the cup; his leg comes THROUGH the open pane: thigh foreshortened in the gap, knee over the sill, the
// shin down to the counter; the sneaker lands beside the cup (contact shadow), the cup jumps two frames after
SHOTS.S01b = { set: bath3, cam: [cam([0.28, 1.07, 0.62], [-0.1, 1.12, 1.55], 1100), cam([0.27, 1.06, 0.68], [-0.1, 1.12, 1.55], 1100)], o: (u, t) => ({ open: 1, glove: 0, hat: 1, empty: true, legV2: ease(ramp(t, 0.05, 0.75)), jump: t > 0.75 && t < 0.84 ? 1 : 0 }) };
// S10a: the fence from the side, he sits astride its top, both gloves on the coping, leaning in; moonlit wall behind
// Sol r1 #12: the seat ON the coping top (1.95 m), both gloves closed round the coping edge in front of the hip, elbows bent
// below the shoulders, no floor shadow under the hanging feet; the seat and the gloves cast tight shadows on the coping
SHOTS.S10a = { set: ext3, cam: [cam([6.6, 1.3, 13.0], [4.1, 1.95, 13.75], 1750), cam([6.5, 1.3, 13.1], [4.1, 1.95, 13.75], 1750)], o: (u, t) => ({ actors: [{ who: "man", pos: [PLAN.fence + 0.02, PLAN.fenceH + 0.05 - 0.44, 13.75], noContact: true, under: (K) => contact(K, [PLAN.fence, PLAN.fenceH + 0.05, 13.75], 0.09, 0.05, 0.55, 0.002) + contact(K, [PLAN.fence, PLAN.fenceH + 0.05, 13.75 + 0.55], 0.07, 0.04, 0.5, 0.002), f: { pose: "sit", view: 0.85, lean: 30, t, rim: 1, arms: { L: { wr: [600, -500], pose: "hold", d: 50, bar: "#8a8678", bend: 1 }, R: { wr: [500, -500], pose: "hold", d: 50, bar: "#8a8678", bend: 1, front: true } } }, lo: 0.36, bias: -0.6 }] }) };
// S10b: the AC unit big; his sneaker plants on its top, the casing dips and springs back; the leg leaves by the top edge
SHOTS.S10b = { set: ext3, cam: [cam([4.75, 3.05, 13.0], [3.62, 2.75, 13.9], 1200)], o: (u, t) => { const v = ease(ramp(t, 0.1, 0.7)), top = PLAN.ac[1] + 0.55, dip = t > 0.7 && t < 0.9 ? 1 : 0, ws = ease(ramp(t, 0.75, 1.2)), ty = top - dip * 0.012;   // Sol r1 #13: the sole lands FLUSH on the casing (sneaker sole 75 mm under the ankle), a tight contact shadow, then a small weight shift onto it (knee + hip forward over the foot)
    return { acDip: dip, over: (K, LS) => (v > 0.98 ? contact(K, [3.66, ty, 13.9], 0.15, 0.06, 0.6, 0.002) : "") + leg3(K, LS, [3.7 - 0.05 * ws, top + 1.2 - 0.02 * ws, 13.7], [3.95 - 0.05 * ws, top + 0.6 + 0.25 * (1 - v) - 0.04 * ws, 13.85], [3.66, ty + 0.075 + 0.3 * (1 - v), 13.95], { dir: -1 }) }; } };
// S10c: from below and behind, 3/4 back, he stands on the unit; one glove flat on the frosted pane slides it open
// Sol r1 #14: the working (screen-left) glove flat ON the sliding pane's leading edge and travelling with it (the same gap curve),
// its elbow low behind his back, below the wrist; the spare hand hangs
SHOTS.S10c = { set: ext3, cam: [cam([5.15, 3.05, 12.85], [3.6, 4.0, 14.0], 1250), cam([5.1, 3.08, 12.9], [3.6, 4.0, 14.0], 1250)], o: (u, t) => ({ actors: [{ who: "man", pos: [3.66, PLAN.ac[1] + 0.55, 14.12], f: { view: -0.75, back: true, t, rim: 1, lean: 6, weight: 1, arms: { L: { wrW: [3.52, 4.17, PLAN.win[0] + (PLAN.win[1] - PLAN.win[0]) * (0.15 + 0.35 * ease(ramp(t, 0.2, 1.2)))], wrD: [130, 40], pose: "relax", bend: -1, front: true }, R: "down" } }, lo: 0.4, bias: -0.5 }], winIn: (P, K) => { const gap = 0.15 + 0.35 * ease(ramp(t, 0.2, 1.2)); const q = P3(K, [P[0], lerp3(P[0], P[1], gap), lerp3(P[3], P[2], gap), P[3]]); let w = q ? poly(q, "#0e1226", { seed: 9990, w: 2 }) : ""; const q2 = P3(K, [lerp3(P[0], P[1], gap), P[1], P[2], lerp3(P[3], P[2], gap)]); if (q2) w += poly(q2, "#b9cdf0", { seed: 9991, w: 2 }); ["#3a6ad0", "#3aa05a", "#e86a7a", "#f2c53a"].forEach((c, i) => { const a = proj(K, lerp3(lerp3(P[0], P[1], 0.62 + i * 0.07), lerp3(P[3], P[2], 0.62 + i * 0.07), 0.15)), b = proj(K, lerp3(lerp3(P[0], P[1], 0.63 + i * 0.07), lerp3(P[3], P[2], 0.63 + i * 0.07), 0.45)); if (a && b) w += ink([a, b], { w: 6, col: c, op: 0.35 }); }); return w; } }) };
// S12: from behind and low on the stairs; the father's legs cropped mid-thigh by the top edge, running UP (plant /
// push-off), socks, a sole showing; the round rail on brackets, his hand ON it, the forearm leaving by the top edge
// S12 legs climbing, seen from behind: socked heels to the camera, feet on two different steps; the pushing foot tilts
// 40 degrees with its sole showing. Two key poses (A: left planted on step 4, right pushing on step 3; B: one step up).
export function climbLegs(K, LS, t) {
  const R = STAIR, tr = (i) => (i + 1) * R.rise, zc = (i) => R.z0 + (i + 0.5) * R.run, ph = ease(ramp(t, 0.85, 1.3)), lift = Math.sin(ph * PI);
  const pitch = 40 * PI / 180, FL = 0.24, foot = (x, i, push) => { if (!push) { const H = [x, tr(i), zc(i) - 0.02 + FL * 0.55 - FL]; return { H, Tp: [x, tr(i), H[2] + FL], a: 0 }; } const Tp = [x, tr(i), zc(i) - 0.02 + FL * 0.55]; return { H: [x, Tp[1] + FL * Math.sin(pitch), Tp[2] - FL * Math.cos(pitch)], Tp, a: pitch }; };
  // Sol r1 #16: the swinging foot lifts first, travels, then comes DOWN onto its tread (no skating past the nosings); the planted foot
  // keeps its toe on the tread (flat and pushing share the toe point) and only rolls its heel up
  const pv = ease(ramp(ph, 0, 0.55)), pz = ease(ramp(ph, 0.12, 0.85)), pd = ease(ramp(ph, 0.6, 1));
  const mixF = (A, B, up) => up ? { H: [lerp(A.H[0], B.H[0], pz), lerp(A.H[1], B.H[1], pv) + up * (pv - pd) * 0.8, lerp(A.H[2], B.H[2], pz)], Tp: [lerp(A.Tp[0], B.Tp[0], pz), lerp(A.Tp[1], B.Tp[1], pv) + up * (pv - pd) * 0.8, lerp(A.Tp[2], B.Tp[2], pz)], a: lerp(A.a, B.a, pd) } : { H: lerp3(A.H, B.H, ph), Tp: lerp3(A.Tp, B.Tp, ph), a: lerp(A.a, B.a, ph) };
  const fL = mixF(foot(-0.09, 4, false), foot(-0.09, 4, true), 0), fR = mixF(foot(0.1, 3, true), foot(0.1, 5, false), 0.16);
  const hipY = lerp(tr(4), tr(5), ph) + 0.8, hipZ = lerp(zc(4), zc(5), ph) - 0.1, sw = 0.02 * Math.sin(t * 5);
  const pant = (p) => lit(LS, WHO.father.legs, p, [0.2, 0.3, -1]), sock = (p) => lit(LS, "#f0ece4", p, [0, 0.5, -1]), k = (p) => K.f3 / Math.max(0.2, toCam(K, p)[2]);
  const leg = (hx, f, seed) => {
    const hip = [hx + sw, hipY, hipZ], ank = vadd(f.H, [0, 0.075 + 0.02 * Math.sin(f.a), 0.03]), d = vsub(ank, hip), Ld = Math.hypot(...d), th = 0.45, shn = 0.44, aa = clamp((th * th - shn * shn + Ld * Ld) / (2 * Ld), 0, th), hh = Math.sqrt(Math.max(0, th * th - aa * aa));
    const dn = d.map((v) => v / Ld), fw = vnorm(vsub([0, 0, 1], dn.map((v) => v * dn[2]))), knee = vadd(vadd(hip, dn, aa), fw, hh);
    const P = [hip, knee, ank].map((p) => proj(K, p)); if (P.some((q) => !q)) return ""; const W = [0.16 * k(hip), 0.12 * k(knee), 0.085 * k(ank)], C = pant(knee);
    let o = tube(P, W, C, { seed, w: 4 }) + ink([[P[0][0] + W[0] * 0.3, P[0][1]], [P[1][0] + W[1] * 0.3, P[1][1]], [P[2][0] + W[2] * 0.3, P[2][1]]], { w: 5, col: mix(C, "#c8d0e8", 0.35), seed: seed + 1 });
    for (let i = 0; i < 2; i++) o += ink([[P[1][0] - W[1] * 0.3, P[1][1] - 8 + i * 16], [P[1][0], P[1][1] - 2 + i * 16], [P[1][0] + W[1] * 0.3, P[1][1] - 8 + i * 16]], { w: 4, col: mix(C, "#000000", 0.35), seed: seed + 2 + i });   // the back of the knee
    const hs = proj(K, f.H), ts = proj(K, f.Tp), kk = k(f.H), sc = sock(f.H);
    if (f.a > 0.3) {   // the pushing foot: the sole faces the camera, heel up, toes on the tread
      const dx = ts[0] - hs[0], dy = ts[1] - hs[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, wH = 0.032 * kk, wB = 0.044 * kk, wA = 0.027 * kk;
      const arc = (c, r, a0) => Array.from({ length: 9 }, (_, i) => { const q = a0 + i / 8 * PI; return [c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r]; }), base = Math.atan2(ny, nx), at = (u, w) => [hs[0] + dx * u + nx * w, hs[1] + dy * u + ny * w];
      o += tube([P[2], hs], [W[2] * 0.8, wH * 1.7], sc, { seed: seed + 4, w: 3.2 });   // Sol r1 #16: the sock from the ankle into the heel, so the sole is joined to the leg
      o += shape([...arc(hs, wH, base), at(0.45, -wA), at(0.72, -wB), ...arc(ts, wB * 0.92, base + PI), at(0.72, wB), at(0.45, wA)], sc, { seed: seed + 5, w: 3.4 });   // the sock sole, foot-shaped (heel, arch, ball): round heel up, the ball on the tread
      o += shape(ell(hs[0] + dx * 0.12, hs[1] + dy * 0.12, wH * 0.6, wH * 0.5, 12), mix(sc, "#8a8478", 0.22), { seed: seed + 6, line: false }) + shape(ell(hs[0] + dx * 0.8, hs[1] + dy * 0.8, wB * 0.62, wB * 0.45, 12), mix(sc, "#8a8478", 0.22), { seed: seed + 7, line: false });   // worn heel + ball
    } else {   // the planted foot from behind: a rounded heel, the sock rising into the trouser hem
      const w = 0.05 * kk, h = 0.085 * kk; o += contact(K, [f.H[0], f.H[1], f.H[2] + 0.08], 0.07, 0.12, 0.5) + shape(pp(hs[0] - w, hs[1] - h, hs[0] - w * 1.05, hs[1] - h * 0.3, hs[0] - w * 0.7, hs[1], hs[0] + w * 0.7, hs[1], hs[0] + w * 1.05, hs[1] - h * 0.3, hs[0] + w, hs[1] - h), sc, { seed: seed + 5, w: 3.4 }) + ink(pp(hs[0] - w * 0.6, hs[1] - h * 0.25, hs[0], hs[1] - h * 0.12, hs[0] + w * 0.6, hs[1] - h * 0.25), { w: 3, col: mix(sc, "#8a8478", 0.4), seed: seed + 6 });
    }
    const a2 = P[2]; o += shape(pp(a2[0] - W[2] * 0.62, a2[1] - W[2] * 0.25, a2[0] + W[2] * 0.62, a2[1] - W[2] * 0.25, a2[0] + W[2] * 0.66, a2[1] + W[2] * 0.12, a2[0] - W[2] * 0.66, a2[1] + W[2] * 0.12), mix(C, "#000000", 0.12), { seed: seed + 8, w: 3 });   // the trouser hem over the heel
    return o; };
  const back = fL.H[2] > fR.H[2] ? [[-0.09, fL, 98400], [0.1, fR, 98420]] : [[0.1, fR, 98420], [-0.09, fL, 98400]];
  let s = back.map(([x, f, sd]) => leg(x, f, sd)).join("");
  const hl = proj(K, [-0.2 + sw, hipY + 0.05, hipZ]), hr = proj(K, [0.21 + sw, hipY + 0.05, hipZ]); if (hl && hr) s += shape(pp(hl[0], -20, hr[0], -20, hr[0] + 6, hr[1], (hl[0] + hr[0]) / 2, hr[1] + 30, hl[0] - 6, hl[1]), pant([0, hipY, hipZ]), { seed: 98440, w: 4 }) + ink(pp((hl[0] + hr[0]) / 2, -10, (hl[0] + hr[0]) / 2, hr[1] + 26), { w: 4, col: mix(pant([0, hipY, hipZ]), "#000000", 0.3), seed: 98441 });   // the seat of his trousers at the top edge
  return s; }
SHOTS.S12 = { set: stairs3, cam: [cam([0.0, 0.5, 0.5], [0.12, 1.3, 2.0], 1300), cam([0.0, 0.52, 0.56], [0.12, 1.32, 2.05], 1300)], o: (u, t) => { const ph = ease(ramp(t, 0.85, 1.3)), z = lerp(STAIR.z0 + 4.5 * STAIR.run, STAIR.z0 + 5.5 * STAIR.run, ph) + 0.12; return { railHand: { z, root: 0.6 }, railShadow: t, over: (K, LS) => climbLegs(K, LS, t) }; } };
