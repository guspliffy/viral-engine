// Lake Bodom HK restyle, B3 tent sheet (builder, 3 Dec 2026): every tent state outside (DAWN) + interior (NIGHT canvas from inside, frame 0) + the collapse as a 12 fps strip.
// The page draws ONE still: t = index * 100 + local seconds. Index 0-11 = the sheet, 20.. = the collapse strip (local = (index - 20) / 12 s).
//   node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-s3-tent-sheet.mjs out/bodom/sets3/tent/s.mp4 --stills 0.5,100.5,... --dir out/bodom/sets3/tent
import * as S from "../lib/crime-bodom-sets3.mjs";
import * as T from "../lib/bodom-s3-tent.mjs";
import { drawTeen, SETS } from "../lib/crime-bodom-hk-people.mjs";
import { reach, lieInBed, propOf } from "../lib/kit.mjs";
import { proj, toCam } from "../lib/oldcel3d.mjs";
import { shoreInto, shoreGrade } from "../lib/bodom-s3-shore.mjs";
import * as P from "../lib/bodom-s3-props.mjs";
import { closeHand, bareFoot } from "../lib/crime-bodom-hk-cast.mjs";
export const FPS = 30, DUR = 40, W = 1080, H = 1920;
const { LIGHT } = S;
const OUT = (name, t, C, Tg, f3, to, hull = true) => {
  S.resetIds(); T.resetTentIds();
  const K = S.mkCam(C, Tg, f3), Ls = S.lights(name, { lamp: 0 }), mat = LIGHT[name].mat, B = S.bin(K);
  let s = `<rect width="1080" height="1920" fill="${mat.grass.lit}"/>` + S.sky(K, name, t);
  s += S.litPlane(K, Ls, [[-120, 0, -9], [120, 0, -9], [120, 0, 160], [-120, 0, 160]], [0, 1, 0], mat.grass.lit, 11);
  if (hull && LIGHT[name].sun && name !== "NIGHT") { const v = []; for (const x of [-1.1, 1.1]) for (const [y, z] of [[1.45, 0], [0.35, 1.15], [0.35, -1.15], [0, 1.15], [0, -1.15]]) v.push([x, y, z]); s += S.castHull(K, name, v, { ground: mat.grass.lit }); }
  const r = T.tent(K, t, { light: name, ...to });
  B.add([0, 0.7, 0], r.svg, 0);
  s += B.out();
  return s + S.grade(K, name, { Ls: to.state === "LAMPLIT" ? S.lights(name, { lamp: 1 }) : Ls });
};
const CAM = [[2.9, 1.0, 3.5], [0, 0.65, 0.1], 1250], CAM2 = [[3.5, 1.5, 3.6], [0.3, 0.35, 0], 1150];
const SHEET = [
  (t) => OUT("DAWN", t, ...CAM, { state: "STANDING" }),                                                   // 0 STANDING
  (t) => OUT("NIGHT", t, ...CAM, { state: "LAMPLIT" }),                                                   // 1 LAMPLIT
  (t) => OUT("DAWN", t, ...CAM, { state: "STANDING", amp: 1 }),                                           // 2 SHAKE
  (t) => OUT("DAWN", t, ...CAM, { state: "STANDING", bulge: { p: 1, x: -0.4, z: 0.55 } }),                // 3 BULGE
  (t) => OUT("DAWN", t, [1.6, 0.9, 2.6], [-0.62, 0.8, 0.78], 1500, { state: "STANDING", slit: 0.6 }),     // 4 SLIT
  (t) => OUT("DAWN", t, ...CAM2, { u: 0.2 / 1.5 * 1.5 }),                                                 // 5 COLLAPSE u .2 (0.3 s)
  (t) => OUT("DAWN", t, ...CAM2, { u: 0.5 }),                                                             // 6 COLLAPSE u .5
  (t) => OUT("DAWN", t, ...CAM2, { u: 1 }),                                                               // 7 COLLAPSE u 1
  (t) => OUT("MORNING", t, [2.2, 1.9, 3.4], [0.2, 0.1, 0], 1100, { state: "FLAT" }, false),              // 8 FLAT
  (t) => { S.resetIds(); T.resetTentIds(); return T.tentInterior(S.mkCam([0.75, 0.85, -0.70], [-0.70, 0.50, 0.70], 1500), t, { light: "NIGHT", lantern: { on: true } }); },   // 9 interior NIGHT lamp on
  (t) => { S.resetIds(); T.resetTentIds(); return T.tentInterior(S.mkCam([0.75, 0.85, -0.70], [-0.70, 0.50, 0.70], 1500), t, { light: "DAWN", lantern: { on: false }, shadow: { pose: "bent", at: [-0.75, 1.55] }, blade: true, slit: t, slitAt: T.F0_SLIT, bagSkip: ["maila", "nils", "seppo", "anja"], figs: SLEEPERS(K, ["anja", "seppo", "nils", "maila"]) }); },   // 10 frame 0 DAWN (t = 0.9 for the hero)
  (t) => { S.resetIds(); T.resetTentIds(); return T.tentInterior(S.mkCam([0.75, 0.85, -0.70], [-0.70, 0.50, 0.70], 1500), t, { light: "NIGHT", lantern: { on: false } }); },       // 11 interior NIGHT lamp off
];
// ================================================================ B5 HERO STILLS (index 40+: 40/41 shot 1, 42/43 shot 2, 44/45 shot 3, 46/47 shot 18; local t = spec seconds)
const KEYS = {
  1: [{ at: 0, C: [0.75, 0.85, -0.70], T: [-0.70, 0.50, 0.70], f3: 1500 }, { at: 2.6, C: [0.55, 0.81, -0.50], T: [-0.72, 0.55, 0.78], f3: 1500 }],
  2: [{ at: 0, C: [1.6, 0.30, 3.85], T: [-0.3, 0.80, 1.0], f3: 1100 }, { at: 1.4, C: [0.7, 0.45, 3.55], T: [-0.5, 0.85, 1.0], f3: 1250 }],
  3: [{ at: 0, C: [3.4, 4.4, 3.0], T: [0.2, 0.15, 0.1], f3: 1000 }, { at: 2.4, C: [0.9, 1.3, 0.8], T: [0.15, 0.15, -0.25], f3: 1400 }],
  18: [{ at: 0, C: [3.9, 0.75, -3.2], T: [0, 0.5, 0], f3: 1300 }, { at: 2.2, C: [3.3, 0.9, -2.6], T: [0, 0.45, 0], f3: 1300 }],
};
const hCam = (id, t, sway = 0.6) => S.camKeys(KEYS[id], 1, t, { sway });
// a real HK teen asleep in the kit bag, laid along the 3D bag axis of its lane (head on the pillow at x -0.93 -> feet at x +0.6), scaled by the head's depth
const LANE = { maila: [0.84, "#c4562a", 70], nils: [0.28, "#4e7a3a", -20], seppo: [-0.28, "#2e4e8e", 25], anja: [-0.84, "#d0a032", 70] };
function sleeper(K, id, o = {}) {
  const [z, col, roll] = LANE[id], P = propOf(SETS[id]), Hp = proj(K, [-0.93, 0.17, z]), Fp = proj(K, [0.55, 0.2, z]); if (!Hp || !Fp) return null;
  const dep = toCam(K, [-0.93, 0.17, z])[2], hd = 0.25 * K.f3 / dep, k = hd / P.headK, ax = Fp[0] - Hp[0], ay = Fp[1] - Hp[1], phi = Math.atan2(-ax, ay) * 180 / Math.PI;
  const pose0 = lieInBed(0, { roll, blinks: [] }, SETS[id]), R_ = (base, hand, target, pose = "palm") => { const q = reach(0, { base, hand, target, t0: 0, dur: 0.5, pose, lean: 0 }, SETS[id]); q.head = pose0.head; q.blink = pose0.blink; return q; };
  let p = R_(R_(pose0, "R", [-0.5 * P.sw, P.hip - 0.1, 0.35]), "L", [0.5 * P.sw, P.hip - 0.1, 0.35]);
  const oo = { face: "sleep", bag: col, light: o.light ?? "tentDawn", ...(id === "seppo" ? { capOff: true } : {}), ...(id === "maila" ? { fallen: true } : {}) };
  const svg = drawTeen(id, p, { x: 0, y: P.head * k, k, yaw: 0, dz: 0, owner: id + ".sleep" }, oo);
  const sy = Math.hypot(ax, ay) / (6.2 * hd);   // along-the-bag foreshortening of the 2D figure (the bag is ~7 head heights from the pillow to the foot end)
  return `<g transform="translate(${Hp[0].toFixed(1)},${Hp[1].toFixed(1)}) rotate(${phi.toFixed(1)}) scale(1,${Math.min(1.3, Math.max(0.45, sy)).toFixed(3)})">${svg}</g>`;
}
const SLEEPERS = (K, ids) => ids.map((id) => ({ at: [-0.1, 0.15, LANE[id][0]], bias: -0.3, svg: () => sleeper(K, id) || "" }));
// outdoor hero composer: shore (B2) + tent (B3) + bikes (B4) + extras, one bin (like shots.mjs outdoor())
function outdoorH(K, t, o) {
  const name = o.light, B = S.bin(K), Ls = S.lights(name, { lamp: 0 });
  S.resetIds(); T.resetTentIds();
  let under = shoreInto(K, t, { light: name, lamp: 0, ...(o.shore || {}) }, B);
  const r = T.tent(K, t, { light: name, ...o.tent }); B.add([0, 0.7, 0], r.svg, 0);
  if (S.LIGHT[name].sun && (o.tent.state === "STANDING" || o.tent.amp)) { const v = []; for (const x of [-1.1, 1.1]) for (const [y, z] of [[1.45, 0], [0.35, 1.15], [0.35, -1.15], [0, 1.15], [0, -1.15]]) v.push([x, y, z]); under += S.castHull(K, name, v, { ground: S.LIGHT[name].mat.grass.lit }); }
  for (const b of o.bikes || []) { const q = P.bike(K, name, b.which, { t, lamp: 0, ...b }); under += q.shadow || ""; B.put(q.z, q.svg); }
  for (const e of o.extra || []) { const q = e(K, Ls, B, t); if (q) { if (q.svg) B.put(q.z ?? 0, q.svg); if (q.under) under += q.under; } }
  return under + B.out() + (o.after ? o.after(K, t) : "") + shoreGrade(K, { light: name, lamp: 0 });
}
const ez = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
// a bird: a dark gull silhouette, wings 6 Hz, span in metres -> px by depth (flat ink, one lit rim)
function birdAt(K, p, span, t, ph, col = "#1a1c28") {
  const q = proj(K, p), d = toCam(K, p)[2]; if (!q || d < 0.5) return "";
  const w = span * K.f3 / d / 2, f = Math.sin(TAU6 * t + ph), up = -0.55 * f * w, tip = [w, up - 0.15 * w * Math.abs(f)], n_ = (v) => v.toFixed(1);
  const L = `M0,${n_(w * 0.05)}Q${n_(-w * 0.45)},${n_(up * 0.6 - w * 0.22)} ${n_(-tip[0])},${n_(tip[1])}Q${n_(-w * 0.5)},${n_(up * 0.35 + w * 0.02)} 0,${n_(w * 0.12)}`, R = L.replace(/-?\d+\.\d/g, (m) => n_(-parseFloat(m))).replace(/,(-?)/g, (m, g) => m);
  const wing = (sg) => `M0,${n_(w * 0.05)}Q${n_(sg * w * 0.45)},${n_(up * 0.6 - w * 0.22)} ${n_(sg * tip[0])},${n_(tip[1])}Q${n_(sg * w * 0.5)},${n_(up * 0.35 + w * 0.02)} 0,${n_(w * 0.12)}Z`;
  return `<g transform="translate(${n_(q[0])},${n_(q[1])})"><path d="${wing(-1)}${wing(1)}" fill="${col}" stroke="#d6e0ee" stroke-width="${n_(Math.max(2, w * 0.07))}" stroke-linejoin="round" paint-order="stroke"/><path d="${wing(-1)}${wing(1)}" fill="${col}"/><ellipse cx="0" cy="${n_(w * 0.07)}" rx="${n_(w * 0.1)}" ry="${n_(w * 0.07)}" fill="${col}"/></g>`;
}
const TAU6 = 2 * Math.PI * 6;
const HERO = {
  1: (t) => { const K = hCam(1, t, 0.3); S.resetIds(); T.resetTentIds();
    return T.tentInterior(K, t, { light: "DAWN", lantern: { on: false }, shadow: { fig: T.frame0Fig(t), at: T.F0_SHADOW_AT, edge: 3, col: "#262c64" }, blade: true, slit: t, slitAt: T.F0_SLIT, bagSkip: ["maila", "nils", "seppo", "anja"], figs: SLEEPERS(K, ["anja", "seppo", "nils", "maila"]) }); },
};
HERO[2] = (t) => {
  const K = hCam(2, t, 0.8), birds = () => { let g = ""; const q = proj(K, [-0.3, 1.4, 0.4]);   // birds rise out of the tent's lee, fanning up and right across the trees (screen space, spec: 9+ dark cards, wings 6 Hz)
    for (let i = 0; i < 11; i++) { const dt = Math.max(0, t - 0.5 + 0.55 - 0.03 * i), j = ((i * 37) % 11) / 11 - 0.5, X = (q ? q[0] : 400) + 60 + (i % 5) * 120 * dt + j * 300, Y = (q ? q[1] : 600) - 60 - dt * (260 + 120 * (i % 4)) - (i % 3) * 90, sz = 0.18 + 0.1 * ((i * 5) % 3);
      const w = 70 + 35 * ((i * 5) % 3), f = Math.sin(TAU6 * t + i * 1.7), up = -0.5 * f * w, wing = (sg) => `M0,0Q${(sg * w * 0.45).toFixed(0)},${(up * 0.6 - w * 0.25).toFixed(0)} ${(sg * w).toFixed(0)},${(up - 0.12 * w * Math.abs(f)).toFixed(0)}Q${(sg * w * 0.5).toFixed(0)},${(up * 0.3 + w * 0.02).toFixed(0)} 0,${(w * 0.13).toFixed(0)}Z`;
      g += `<g transform="translate(${X.toFixed(0)},${Y.toFixed(0)}) rotate(${(-12 + j * 20).toFixed(0)})"><path d="${wing(-1)}${wing(1)}" fill="#14161f" stroke="#e2eaf4" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/></g>`; void sz; }
    return g; };
  return outdoorH(K, t, { light: "DAWN", tent: { state: "STANDING", amp: t >= 0.2 ? 1.3 : 0 }, bikes: [{ which: "B", key: "in" }, { which: "A", key: "in" }], after: birds });
};
HERO[18] = (t) => {
  const K = hCam(18, t, 0.5);
  const mist = () => { const a = ez((t - 0.6) / 1.6); let g = `<defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4ecf4" stop-opacity="0"/><stop offset="0.35" stop-color="#e4ecf4" stop-opacity="0.85"/><stop offset="1" stop-color="#dbe5f0" stop-opacity="0.95"/></linearGradient></defs>`;
    for (const [y0, h, sd, sp] of [[1020, 330, 3, 1], [1200, 420, 5, 1.4], [1450, 520, 8, 1.9]]) { const pts = [], ox = (t * 90 * sp) % 260; for (let i = -1; i <= 9; i++) { const x = i * 130 + ox - 130, y = y0 + h * (1 - a) - 40 * Math.sin(i * 1.3 + sd + t * 0.8 * sp) - 25 * Math.sin(i * 2.9 + sd); pts.push(`${x.toFixed(0)},${y.toFixed(0)}`); }
      g += `<path d="M${pts.join("L")}L1300,2000L-200,2000Z" fill="url(#mg)" opacity="${(0.25 + 0.65 * a).toFixed(2)}"/>`; }
    return g; };
  return outdoorH(K, t, { light: "DAWN", tent: { u: Math.min(1, t / 1.0) }, bikes: [], after: mist });
};
HERO[3] = (t) => {
  const K = hCam(3, t, 0.4);
  const hand = () => { const q = proj(K, [1.0, 0.07, 0.2]), d = toCam(K, [1.0, 0.07, 0.2])[2]; if (!q) return ""; const tw = Math.max(0, Math.min(1, (t - 1.85) / 0.1)) * Math.max(0, Math.min(1, (2.25 - t) / 0.15)), w = 0.2 * K.f3 / d;
    return `<g transform="translate(${q[0].toFixed(0)},${q[1].toFixed(0)})">` + closeHand({ w: w * 1.5, ang: -100 + 5 * tw, pose: tw > 0.4 ? "grip" : "open", forearm: w * 0.4, sleeve: { col: "#6a5a48", len: 30, cuff: "band" }, skin: "#f7a99d", owner: "boy.hand" }) + `</g>`; };
  return outdoorH(K, t, { light: "MORNING", tent: { state: "FLAT" }, bikes: [{ which: "B", key: "empty" }, { which: "A", key: "empty" }], after: hand });
};
export function draw(t) {
  const i = Math.floor(t / 100 + 1e-6), lt = t - i * 100;
  if (i >= 40) { const id = [1, 1, 2, 2, 3, 3, 18, 18][i - 40]; return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${S.DEPTH_DEFS}</defs>${HERO[id](lt)}</svg>`; }
  const f = i >= 20 ? (tt) => { const T0 = (i - 20) / 12; return OUT("DAWN", T0, ...CAM2, { u: T0 / 1.5 }); } : SHEET[i];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${S.DEPTH_DEFS}</defs>${f(lt)}</svg>`;
}
export const probe = () => null;
