// What time is it? (the black car): THE SCENES OUTSIDE (composer SA, creative director, 24 Dec 2026): shots 1 2 3a 3b 4 5a 5b 6 7 8a 8b 9 12 13a 13b 21 27a 27b 30 31.
// ============================== USAGE ==============================
//   import * as A from "./legend-bv-scene-a.mjs";      A.draw(shot, t, x) -> svg (without grade, vignette, grain: the board adds them); t = board seconds, x = the board's kit
//   A.hits(x) -> { name: board seconds } of everything in these pictures that makes a sound
//   icePrint({ x, y, r, rot, u }) -> svg    the ice print of his fingertip on her watch (upper left of the dial; u 0..1 grows). Draw it right after watch(.., same x, y, r, rot). SB: shots 10-20.
//   breath(t, { x, y, t0, dur, size, dir }) -> svg    one breath cloud
// HIS moves go through DR.step (move, stop, move, stop), people ease.
// ===================================================================
import * as BV from "./legend-bv-look.mjs";
import * as BP from "./legend-bv-plan.mjs";
import { yard, facade, school, inWin } from "./legend-bv-yard.mjs";
import { car, inCar, carSide, carSnowed, snowSlit } from "./legend-bv-car.mjs";
import { watch } from "./legend-bv-clock.mjs";
import * as DR from "./folklore/cast/bv-driver.mjs";
import { place, wristArm, mitten } from "./folklore/cast/bv-people.mjs";
import { snow } from "./folklore/elements/weather.mjs";
const { M, E, lerp, clamp, mix, hash, INK } = BV, V = BP.VIEWS, D2R = Math.PI / 180;
const f1 = (v) => Math.round(v * 10) / 10, lin = (a, b, t) => clamp((t - a) / ((b - a) || 1e-6)), ss = (a, b, t) => { const u = lin(a, b, t); return u * u * (3 - 2 * u); }, st = (a, b, t, n) => DR.step(lin(a, b, t), n);
// eased keys: [[t, v], ...]
const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], ss(K[i - 1][0], K[i][0], t)); return K[K.length - 1][1]; };
const at2 = (t, K) => [keys(t, K.map((k) => [k[0], k[1][0]])), keys(t, K.map((k) => [k[0], k[1][1]]))];
const P = (pts, closed = true) => BV.smoothPath(pts, closed, 0.5), fill = (pts, c, a = 1) => `<path d="${P(pts)}" fill="${c}"${a < 1 ? ` opacity="${f1(a * 100) / 100}"` : ""}/>`;
const cam = (z, p, d, svg, rot = 0) => `<g transform="${BP.cam(z, p, d, rot)}">${svg}</g>`;
const time = (T, dt) => [T[0], T[1], T[2] + dt];

// ---------------------------------------------------------------- air
const air = (t, o = {}) => snow(t, { power: 0.55, seed: 3, wind: -0.12, ...o, scene: { dark: M.sky, mid: M.sky2, light: M.snowL, lamps: o.lamps ?? [] } });
export function breath(t, { x, y, t0, dur = 1.3, size = 150, dir = -1, up = 0.35, a = 0.34 }) {
  const u = (t - t0) / dur; if (u <= 0 || u >= 1) return ""; const al = a * Math.min(1, u * 5) * (1 - u) ** 0.9; let s = "";
  [[0.25, 0.32, 1], [0.62, 0.46, 2], [1.0, 0.36, 3]].forEach(([d, r, sd]) => { const g = 1 - (1 - u) ** 2, cx = x + dir * size * d * (0.25 + 1.1 * g), cy = y - size * up * d * g + size * 0.05 * Math.sin(sd * 2 + t * 2), R = size * r * (0.35 + 0.75 * g);
    s += `<path d="${P(Array.from({ length: 9 }, (_, i) => { const b = i / 9 * Math.PI * 2 + sd + u * 0.5, q = R * (0.84 + 0.3 * hash(sd * 7.1, i)); return [cx + Math.cos(b) * q * 1.15, cy + Math.sin(b) * q * 0.74]; }))}" fill="${E.breath}" opacity="${(al * (1 - 0.16 * sd)).toFixed(3)}"/>`; });
  return s;
}
// snow dust that breaks off a ledge at t0: x, y = the ledge's middle, w its width, k its size
function dust(t, { x, y, w, t0, k = 1, n = 34 }) {
  const u = t - t0; if (u <= 0 || u > 1.6) return ""; let a = "", b = ""; const hash = (i, k) => BV.hash(i * 3.17 + k * 41.3);
  for (let i = 0; i < n; i++) { const q = u - 0.22 * hash(i, 3); if (q <= 0) continue; const px = x + (hash(i, 1) - 0.5) * w + 10 * k * Math.sin(q * 5 + i), py = y + (26 * q + 150 * q * q) * k * (0.7 + 0.6 * hash(i, 2)), r = k * (1.6 + 4.6 * hash(i, 4) ** 2) * clamp(2.6 - 1.7 * q), d = `M${f1(px)},${f1(py)}h.1`; if (r < 0.4) continue; if (r > 3 * k) a += d; else b += d; }
  const fade = clamp(3 - 2 * u).toFixed(2); return `<g fill="none" stroke-linecap="round" stroke="${M.snowL}" opacity="${fade}"><path d="${a}" stroke-width="${f1(9 * k)}"/><path d="${b}" stroke-width="${f1(4.4 * k)}"/></g>`;
}
// needles of ice from under his fingertip over the upper left of the dial
export function icePrint({ x, y, r, rot = 0, u = 1 }) {
  if (u <= 0.01) return ""; const id = BV.uid("ice"), g = (a, d) => { const b = a * D2R; return [Math.cos(b) * d, Math.sin(b) * d]; }, c = [-0.36, -0.42], w = Math.max(1.2, r * 0.013); let L = "", S = "", F = "";
  for (let i = 0; i < 15; i++) { const a = i * 24 + 14 * (hash(i, 1) - 0.5), len = (0.42 + 0.4 * hash(i, 2)) * clamp(u * 1.5 - 0.5 * hash(i, 3)), e = g(a, len), p = [c[0] + e[0], c[1] + e[1]]; if (len < 0.04) continue; L += `M${f1(c[0] * r)} ${f1(c[1] * r)}L${f1(p[0] * r)} ${f1(p[1] * r)}`;
    for (const k of [0.45, 0.66, 0.84]) for (const s of [-1, 1]) { const q = [c[0] + e[0] * k, c[1] + e[1] * k], b = g(a + s * 52, len * 0.3 * (1.15 - k)); S += `M${f1(q[0] * r)} ${f1(q[1] * r)}L${f1((q[0] + b[0]) * r)} ${f1((q[1] + b[1]) * r)}`; } }
  F = P(Array.from({ length: 12 }, (_, i) => { const e = g(i * 30, (0.2 + 0.1 * hash(i, 7)) * (0.4 + 0.6 * u)); return [(c[0] + e[0]) * r, (c[1] + e[1] * 1.2) * r]; }));
  return `<clipPath id="${id}"><circle r="${f1(r * 0.86)}"/></clipPath><g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})"><g clip-path="url(#${id})" stroke-linecap="round"><path d="${F}" fill="${E.iceL}" opacity=".5"/><path d="${L}${S}" fill="none" stroke="${E.iceD}" stroke-width="${f1(w * 1.9)}" opacity=".5"/><path d="${L}" fill="none" stroke="${E.iceL}" stroke-width="${f1(w * 1.25)}"/><path d="${S}" fill="none" stroke="${E.iceL}" stroke-width="${f1(w * 0.8)}"/></g></g>`;
}
const worn = (T, at, r, o = {}) => watch(...T, { x: at.watch[0], y: at.watch[1], r, rot: at.watchRot, len: at.armW * 0.62, curl: 1, ...o });
// the black door of the car close behind a hand: 2, 3b, 7
const door = (t, y1 = 250) => { const c = car({ win: { x0: -420, y0: y1 - 900, x1: 1240, y1 }, open: 0.16, t, roof: null, snow: 1 }); return { c, back: `<rect x="-90" y="-90" width="1260" height="2100" fill="${M.car}"/>` + c.inside, front: c.glass + c.body }; };

// ---------------------------------------------------------------- 1, 21, 31: ONE picture
const HK = V.HOOK, WY = (o) => HK.win.y0 + o * (HK.win.y1 - HK.win.y0);
function hookSet(t, x, { open, dials = 0.5, church, dialZoom = 1, curtains = 0.4 }) {
  const s = yard("HOOK", t, { time: church, dialZoom }), c = car({ win: HK.win, open, t, roof: HK.roof, dials, curtains, snow: 1 });
  return { s, c };
}
function hookFingers(u, t, still = false) {   // u 0: the hand hangs out of the gap, half curled; 1: stretched out, a finger's width before her watch
  const cu = [0, 1, 2, 3, 4].map((i) => { const j = i === 4 ? 0 : 3 - i, v = st(0.1 * j, 0.1 * j + 0.6, u, 4); return lerp([0.2, 0.16, 0.14, 0.2, 0.25][i], 0, v); }), w = still ? 0 : 1;
  return DR.hand({ pose: "hang", to: "unroll", u: DR.step(u, 6), x: lerp(306, 318, DR.step(u, 6)) + w * 1.5 * Math.sin(t * 2.1), y: lerp(748, 742, DR.step(u, 6)), L: lerp(425, 446, DR.step(u, 6)), ang: lerp(76, 58, DR.step(u, 6)), side: -1, curl: cu, from: [40, 772] });
}
function shot1(t, x) {
  const c0 = x.cues, up = x.shot === "21", l = t - x.t0, q = up ? 1.6 + l : l, cu = c0.unroll;
  const { s, c } = hookSet(q, x, { open: 0.16, church: BP.TIME[1].church, dialZoom: up ? lerp(1, 3.2, ss(c0.up[0], c0.up[1], t)) : 1 });
  const fu = up ? 1 : lin(cu, cu + 0.95, t), h = hookFingers(fu, q);
  const look = up ? [-0.85, -0.05] : at2(t, [[0.42, [-0.62, 0.8]], [0.58, [-1, 0.0]]]);
  const p = place("lena", null, 3 + q, "HOOK", { snow: 0.7, look, blink: up ? 0 : clamp(1 - Math.abs(l - 0.47) / 0.07), headYaw: up ? 0 : keys(t, [[0.5, 3], [0.9, 0]]), headPitch: up ? 0 : keys(t, [[0.5, 4], [0.95, 0]]), rim: { side: -1, col: E.ice, a: 0.7 } });
  const w = worn(time(BP.TIME[1].watch, q), p.at, 70), sh = fill([[300, 1335], [470, 1310], [640, 1390], [760, 1520], [770, 1660], [600, 1650], [520, 1540], [420, 1420]], M.carDD, 0.6);
  const all = s.back + s.mid + air(q, { layer: "far", lamps: s.at.lamp ? [{ ...s.at.lamp, r: 230, col: M.lampL }] : [] }) + c.inside + h.back + c.glass + c.body + sh + h.front + p.svg + w + breath(q, { x: p.at.mouth[0] - 8, y: p.at.mouth[1], t0: up ? 0.9 : 0.15, dur: 1.5, size: 130, up: 0.9 }) + s.front + s.light + dust(t, { x: 845, y: 402, w: 170, t0: c0.bell2, k: 0.42, n: 60 });
  if (!up) return cam(1.07 + 0.05 * ss(0, 1.9, l), [500, 1010], [0, 0], all) + air(q, { layer: "mid", seed: 5, skip: face(p, 1.05) }) + air(q, { layer: "near", seed: 5, skip: face(p, 1.05) });
  const u = ss(c0.up[0], c0.up[1], t), z = Math.exp(lerp(Math.log(1.12), Math.log(3.2), u)) * (1 + 0.03 * lin(c0.up[1], x.t1, t)), y = (px, a, b) => lerp(a, b, u);
  const px = lerp(500, 845, Math.min(1, u * 1.25)), py = lerp(1010, 300, u), sx = lerp(500, 540, u), sy = lerp(1010, 930, u); void y;
  return cam(z, [px, py], [sx - px, sy - py], all) + `<g transform="translate(0 ${f1(620 * u)})">${air(q, { box: [0, -700, 1080, 1920], seed: 5 })}</g>`;
}
const face = (p, k = 1) => [{ x: p.at.head[0], y: p.at.head[1], rx: p.at.k * 0.36 * k, ry: p.at.k * 0.46 * k }];
// his arm lies over the sill at the right of the mouth and hangs down to the left before the door: seven watches between the sill and the hand, Lena's brown strap last
const ARM31 = { from: [578, 1150], elbow: [545, 1252], wrist: [256, 1398], shoulder: [592, 900], inside: 4.4, w: 62, w1: 66, dial: 0.43, hers: 0.5, bridge: true };
function shot31(t, x) {
  const C = x.cues, l = t - x.t0, d = st(C.down[0], C.down[1], t, 12), open = d, w0 = x.LINE.L26.at, v1 = x.LINE.L26.voEnd, hold = ss(v1 - 0.16, v1 + 0.06, t), talk = Math.max(x.talk("L26", t), 0.74 * hold);   // after "is it?" the mouth stays open: he waits. One notch of the wheels every 0.55 s
  const { s, c } = hookSet(l, x, { open, dials: lerp(0.35, 1, d), church: time(BP.TIME[31].church, 0) });
  const f = open > 0.03 ? DR.face({ x: 388, top: HK.win.y0, bottom: c.at.edge, open, full: 545, talk, cog: Math.floor((Math.min(t, v1) - C.down[0]) * 2.5) + (t > w0 ? 1 : 0) + st(v1 + 0.1, v1 + 0.1 + 0.55 * 6, t, 6) * 6, t: l, look: [keys(t, [[C.down[1], 0.1], [C.down[1] + 0.2, 0.75]]), 0.25], dials: d }) : "";
  const a0 = C.down[1] - 0.14, ao = 0.1 + 0.9 * st(a0 + 0.42, a0 + 1.1, t, 8), sl = st(a0, a0 + 0.42, t, 8), a = sl > 0 ? DR.arm({ ...ARM31, out: ao, slip: 1, wear: "hers", t: l, ...(sl >= 1 ? { shade: { dx: 62, dy: 40, y0: 1246, y1: 1700, a: 0.9 * ss(a0 + 0.4, a0 + 0.8, t) } } : {}), hand: { plain: true, pose: "hang", to: "reach", u: 0.5 * st(C.down[1] + 0.5, C.down[1] + 1.1, t, 4), L: 268, side: -1, ang: 92, spread: 0.85, broad: 1.5 } }) : { back: "", front: "" };
  // the hand comes over the sill finger tips first: the whole arm slides down out of the car, then it grows
  if (sl > 0 && sl < 1) { const id = BV.uid("sl"), g = (q) => `<g mask="url(#${id})"><g transform="translate(0 ${f1(-470 * (1 - sl))})">${q}</g></g>`; a.back = g(a.back); a.front = `<linearGradient id="${id}g" x1="0" y1="1070" x2="0" y2="1200" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="400" width="1080" height="1600"><rect y="400" width="1080" height="1600" fill="url(#${id}g)"/></mask>` + g(a.front); }
  const lk = C.looks, p = place("boy", null, 3 + l, "HOOK", { watch: at2(t, [[lk - 0.25, [742, 1540]], [lk + 0.2, [690, 1395]]]), look: at2(t, [[0, [-0.95, -0.35]], [C.down[0] + 0.5, [-0.95, -0.35]], [C.down[1], [-0.95, 0.35]], [lk - 0.12, [-0.95, 0.3]], [lk + 0.08, [-0.45, 0.95]]]), expr: { from: "wonder", to: "polite", u: ss(lk - 0.1, lk + 0.35, t) }, headPitch: keys(t, [[lk, -7], [lk + 0.5, 6]]), headYaw: keys(t, [[lk, -4], [lk + 0.5, 6]]), bare: true, reachU: 0.972 * ss(lk - 0.35, lk + 0.25, t), ...(t < lk - 0.1 ? { rim: { side: -1, col: E.ice, a: 0.8 * (1 - lin(lk - 0.35, lk - 0.1, t)) } } : {}) });   // no rim on the bent head: it would run across the cap
  // his own little watch comes out from under the sleeve
  const on = along(p), up = ss(lk + 0.12, lk + 0.5, t), own = up <= 0 ? "" : worn([15, 45, 4 + l], p.at, 48, { kind: "steel", strap: "K", len: p.at.armW * 0.53 }) + (up < 0.98 ? sleevePiece(on, lerp(-26, 88, up), 135, p.at.armW * 0.54, [M.jack, M.jackD, M.jackD]) : "");
  // the snow throws a little light on the door: his hand and its shadow stand out against it
  const gl = BV.uid("gl"), glow = `<radialGradient id="${gl}"><stop offset="0" stop-color="${mix(M.carL, E.ice, 0.3)}" stop-opacity=".62"/><stop offset=".55" stop-color="${M.carL}" stop-opacity=".4"/><stop offset="1" stop-color="${M.carL}" stop-opacity="0"/></radialGradient><ellipse cx="290" cy="1530" rx="300" ry="190" fill="url(#${gl})"/>`;
  const z = lerp(1.0, 1.27, ss(x.t0, C.looks - 0.4, t));
  const all = s.back + s.mid + air(l, { layer: "far", lamps: s.at.lamp ? [{ ...s.at.lamp, r: 230, col: M.lampL }] : [] }) + c.inside + f + a.back + c.glass + c.body + glow + a.front + p.svg + own + breath(l, { x: p.at.mouth[0] - 6, y: p.at.mouth[1], t0: 0.5, size: 110, up: 0.9 }) + s.front + s.light;
  return cam(z, [440, 1000], [0, 0], all) + air(l, { layer: "mid", seed: 5, skip: face(p) }) + air(l, { layer: "near", seed: 5, skip: [...face(p), { x: 420, y: 960, rx: 170, ry: 330 }] });
}

// ---------------------------------------------------------------- 2 the watch
function shot2(t, x) {
  const l = t - x.t0, v = V.WATCH.watch, lay = x.cues.lay, rot = v.rot + keys(l, [[0, 7], [0.55, 0]]) + 1.2 * Math.sin(l * 2.2), q = { ...v, rot, t: l }, a = wristArm({ ...q, pull: 0.55 }), d = door(l);
  const pr = st(lay - 0.42, lay + 0.02, t, 2), ice = lin(lay + 0.06, lay + 0.75, t);
  const h = t > lay - 0.75 ? DR.hand({ pose: "lay", x: lerp(300, 452, st(lay - 0.72, lay - 0.3, t, 3)), y: lerp(640, 896, st(lay - 0.72, lay - 0.3, t, 3)), w: 235, ang: 44, press: pr }) : { back: "", front: "" };
  return cam(1.0 + 0.05 * lin(x.t0, x.t1, t), [540, 1080], [0, 0], d.back + d.front + a.back + watch(...time(BP.TIME[2].watch, l), { ...v, rot, len: a.at.strap, curl: 1 }) + icePrint({ ...v, rot, u: ice }) + a.front + (h.back ?? "") + h.front) + air(l + 1.8, { layer: "front", seed: 5, dens: 0.6 }) + air(l + 1.8, { layer: "mid", seed: 6, dens: 0.35 });
}
// ---------------------------------------------------------------- 3a her face at the gap, 13b the voice at her ear
function shot3a(t, x) {
  const l = t - x.t0, w1 = x.word("L03", 1), s = yard("GAP", l), c = car({ win: V.GAP.win, open: 0.2, t: l, curtains: 0.5 + 0.5 * Math.sin(l * 2), roof: null }), h = DR.hand({ pose: "hang", x: 20, y: c.at.edge - 62, L: 700, ang: 74, side: -1, curl: [0, 1, 2, 3, 4].map((i) => 0.22 - 0.16 * st(0.15 + i * 0.13, 0.5 + i * 0.13, l, 3)), from: [-420, c.at.edge - 10] });
  const p = place("lena", null, 0.4 + l, "GAP", { snow: 0.6, expr: { from: "helpful", to: "stopped", u: ss(w1 - 0.35, w1 + 0.15, t) }, look: at2(t, [[w1 - 0.2, [-0.85, -0.2]], [w1 + 0.1, [-1, -0.3]]]), blink: 0, headYaw: keys(t, [[w1 - 0.1, 0], [w1 + 0.5, 5]]), headPitch: keys(t, [[w1 - 0.1, 0], [w1 + 0.4, -3]]), rim: { side: -1, col: E.ice, a: 0.85 } });
  return cam(1.0 + 0.06 * ss(0, 1.5, l), [420, 940], [0, 0], s.back + s.mid + air(l, { layer: "far" }) + c.inside + h.back + c.glass + c.body + h.front + p.svg + breath(t, { x: p.at.mouth[0] - 20, y: p.at.mouth[1], t0: x.t0 - 0.35, dur: 0.95, size: 260, up: 0.5 }) + s.front + s.light) + air(l + 3, { layer: "front", seed: 5, skip: face(p) });
}
function shot13b(t, x) {
  const l = t - x.t0, L = x.LINE.L13, s = yard("GAP", 0.6, { behind: "window" }), go = ss(L.at + 0.05, L.at + 0.3, t);
  const p = place("lena", "stand", 0.4 + l * 0.25, "GAP", { wear: "open", cap: false, expr: { from: "shout", to: "stopped", u: 1 }, blink: 0, look: [lerp(-0.7, 1, go), lerp(0.15, -0.02, go)] });
  // nothing but black behind her ear
  const dark = `<path d="${P([[840, -90], [1180, -90], [1180, 2010], [900, 2010], [820, 1500], [770, 1000], [780, 480]])}" fill="${M.hole}"/>` + fill([[690, -90], [900, -90], [860, 700], [840, 1500], [780, 1300], [730, 700]], M.hole, 0.6);
  const k = p.at.k, ear = [p.at.head[0] + 0.325 * k, p.at.head[1] + 0.03 * k];
  return cam(1.0 + 0.07 * ss(0, 2.3, l), [700, 950], [0, 0], s.back + s.mid + dark + p.svg + frost(ear, k, lin(0.1, 1.9, l)) + s.front + s.light);
}
// frost that creeps out of the black over her ear and her hair: feathers of ice, long and short, no two alike
function frost(e, k, u) {
  if (u <= 0) return ""; let a = "", b = "", rim = [];
  for (let i = 0; i < 21; i++) { const an0 = lerp(-196, 60, (i + 0.8 * hash(i, 6)) / 21), an = an0 * D2R, reach = (an0 < -70 && an0 > -165 ? 0.13 + 0.21 * hash(i, 1) : 0.05 + 0.06 * hash(i, 1)) * k, L = reach * clamp(u * 1.35 - 0.35 * hash(i, 2)), bend = (hash(i, 3) - 0.5) * 0.7, P0 = (v) => [e[0] + Math.cos(an + bend * v) * L * v, e[1] + Math.sin(an + bend * v) * L * v]; rim.push([e[0] + Math.cos(an) * L * 0.55, e[1] + Math.sin(an) * L * 0.55]); if (L < 4) continue;
    a += "M" + [0.1, 0.4, 0.7, 1].map((v) => P0(v).map(f1).join(" ")).join("L");
    for (let j = 1; j < 7; j++) for (const s of [-1, 1]) { const v = 0.22 + j * 0.115 + 0.03 * s, q = P0(v), w = an + bend * v + s * 0.95, r = L * 0.3 * (1.08 - v) * (0.7 + 0.6 * hash(i * 9 + j, s + 3)); b += `M${q.map(f1).join(" ")}l${f1(Math.cos(w) * r)} ${f1(Math.sin(w) * r)}`; } }
  return `<path d="${P(rim)}" fill="${E.iceL}" opacity=".34"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${a}${b}" stroke="${E.iceD}" stroke-width="${f1(k * 0.009)}" opacity=".45"/><path d="${a}" stroke="${E.iceL}" stroke-width="${f1(k * 0.006)}"/><path d="${b}" stroke="${E.iceL}" stroke-width="${f1(k * 0.0042)}"/></g>`;
}
// ---------------------------------------------------------------- 3b the ring
function shot3b(t, x) {
  const l = t - x.t0, R = x.cues.ring, off = x.cues.letgo, die = x.word("L03", "die"), v = V.WRIST.watch, tight = ss(die - 0.08, die + 0.05, t), tr = tight * 3.2 * Math.sin(t * 61) * (0.6 + 0.4 * Math.sin(t * 17));
  const cl = (i) => Math.min(st(R[i] - 0.02, R[i] + 0.24, t, 3), 1 - 0.9 * st(off - 0.11, off + 0.07, t, 4)), q = { ...v, y: v.y + tr * 0.4, rot: v.rot + tr * 0.25 }, a = wristArm({ ...q, t: l, pull: 0.75 }), d = door(l, 330);
  // it goes on closing, a little every half second, and her pulse beats under it
  const creep = 2.6 * st(R[4] + 0.42, R[4] + 0.42 + 0.5 * 6, t, 6) * 6 + 3 * tight, pulse = (q2) => Math.max(0, Math.sin((l + q2) * 2 * Math.PI * 2.1)) ** 6, bt = 1.6 * (pulse(0) + 0.5 * pulse(-0.12)) * (t < off ? 1 : 0);
  const h = DR.hand({ pose: "ring", x: q.x, y: q.y - bt, rot: q.rot, R: (a.at.strap ?? 125) * 0.86 - 1.5 * tight, L: 880, close: [0, 1, 2, 3].map(cl), thumb: cl(4), creep });
  return cam(1.5 + 0.09 * ss(0, 2.7, l), [560, 1080], [-52, 96], d.back + d.front + h.back + a.back + watch(...time(BP.TIME[3].watch, l + 1.4), { ...q, len: a.at.strap, curl: 1 }) + icePrint({ ...q, u: 1 }) + a.front + h.front) + air(l + 5, { layer: "front", seed: 5, dens: 0.8 }) + air(l + 5, { layer: "mid", seed: 6, dens: 0.6 });
}
// ---------------------------------------------------------------- 4 he drives off
function shot4(t, x) {
  const l = t - x.t0, s = yard("PASS", l), Wc = 2250, cx = 905 - 1330 * l, K = carSide({ x: cx, y: 1600, w: Wc, flip: -1, t: l, lights: 1, roll: 1330 * l / (Wc / 1000), open: 0.35, snow: 1, curtains: 0.8 }), w = K.at.win;
  const H = { y: 850, k: 122 }, p = place("lena", null, l + 0.05, "PASS", { ...H, x: 700, T: { turn: 0.75, over: 1.15 }, snow: 0.6, look: [-1, 0.1], wind: -0.7 * Math.max(0, 1 - Math.abs(l - 0.7) * 1.2), rim: { side: 1, col: M.lampL, a: 0.4 } });
  const hx = lerp(w.x0, w.x1, 0.62), hy = 1235 + 14 * Math.sin(l * 9), h = l < 1.5 ? DR.hand({ pose: "trail", x: hx, y: hy, ang: 24, L: 215, side: 1, from: [hx - 120, K.at.edge + 6], dark: 0.4 }) : { back: "", front: "" };
  const foot = p.at.ground ?? 1640, sh = fill([[520, foot - 14], [700, foot - 26], [880, foot - 10], [820, foot + 22], [600, foot + 24]], M.snowDD, 0.75);
  return cam(1.0 + 0.05 * ss(0, 2.4, l), [640, 1000], [0, 0], s.back + s.mid + air(l, { layer: "far", lamps: s.at.lamp ? [{ ...s.at.lamp, r: 220, col: M.lampL }] : [] }) + K.svg + sh + p.svg + h.back + h.front + breath(l, { x: p.at.mouth[0], y: p.at.mouth[1], t0: 1.55, dur: 1.2, size: 80 }) + dust(t, { x: 268, y: 516, w: 215, t0: x.cues.bell, k: 1, n: 110 }) + s.front + s.light) + air(l + 2, { layer: "front", seed: 5 }) + air(l + 2, { layer: "mid", seed: 6, dens: 0.6, skip: face(p, 1.2) });
}
// ---------------------------------------------------------------- 5 the school
const tapsAt = (C, t) => { const T = C.taps, o = [0, 0, 0, 0]; T.forEach((q, i) => { const f = i % 4; o[f] = Math.max(o[f], t < q ? st(q - 0.14, q - 0.05, t, 2) : 1 - lin(q, q + 0.034, t)); }); return o; };
function shot5a(t, x) {
  const l = t - x.t0, C = x.cues, s = school("INCAR", l), c = inCar({ win: V.INCAR.win, open: 0.6, t: l, dials: 0.5, curtains: 0.4 }), tn = C.turnHead;
  const p = place("lena", null, l, "INCAR", { yaw: -78, look: [keys(t, [[tn - 0.12, -0.6], [tn + 0.05, 0.75], [tn + 0.6, 0.1]]), 0.1], headYaw: keys(t, [[tn, 0], [tn + 0.42, 72], [tn + 0.6, 68]]), expr: { from: "calm", to: "afraid", u: ss(tn + 0.35, tn + 0.7, t) } });
  const h = DR.hand({ pose: "over", x: 560, y: c.at.edge, w: 330, L: 560, tap: tapsAt(C, t), black: false });
  return cam(1.0 + 0.05 * lin(x.t0, x.t1, t), [580, 800], [0, 0], s.back + inWin(s.at, p.svg) + s.mid + s.front + s.light + air(l, { power: 0.45, layer: "back" })) + cam(1.0 + 0.02 * lin(x.t0, x.t1, t), [540, 1000], [0, 0], c.glass + c.body + h.front);
}
function shot5b(t, x) {
  const l = t - x.t0, s = school("SCHOOL", l, { car: 1 }), dn = ss(0.3, 0.75, l), wr = (1 - ss(0.05, 0.25, l)) * 9;
  const p = place("lena", null, 0.4 + l, "SCHOOL", { grips: { R: [372 + wr * Math.sin(l * 26), 1195 + 80 * dn], L: [760, 1420] }, look: at2(l, [[0.12, [-0.3, 0.9]], [0.3, [-0.55, 0.1]]]), headPitch: keys(l, [[0.15, 9], [0.55, 0]]), expr: { from: "listen", to: "afraid", u: ss(0.3, 0.8, l) }, blink: l > 0.12 && l < 0.22 ? 1 : 0, rim: { side: -1, col: E.ice, a: 0.8 } });
  const g = p.at.hands.R, pa = (-113 + (wr ? 5 * Math.sin(l * 26 + 1) : 0) - 30 * dn) * D2R, pn = (v, q) => [g[0] + Math.cos(pa) * v - Math.sin(pa) * q, g[1] - 6 + Math.sin(pa) * v + Math.cos(pa) * q].map(f1).join(" ");
  const pencil = `<path d="M${pn(-122, 0)}L${pn(-92, -11)}L${pn(205, -11)}L${pn(205, 11)}L${pn(-92, 11)}Z" fill="${M.yel}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M${pn(-122, 0)}L${pn(-104, -7)}L${pn(-104, 7)}Z" fill="${INK}"/><path d="M${pn(180, -11)}L${pn(205, -11)}L${pn(205, 11)}L${pn(180, 11)}Z" fill="${M.red}" stroke="${INK}" stroke-width="5"/><path d="M${pn(-88, 4)}L${pn(178, 4)}" stroke="${M.yelD}" stroke-width="7" fill="none"/>`;
  return cam(1.0 + 0.045 * lin(0, 1.2, l), [560, 900], [0, 0], s.back + inWin(s.at, pencil + p.svg) + s.mid + s.front + s.light) + air(l + 2, { power: 0.4, layer: "front", dens: 0.8 }) + air(l + 2, { power: 0.4, layer: "mid", dens: 0.4, seed: 8, skip: face(p, 1.1) });
}
// ---------------------------------------------------------------- 6, 7 the arm
function shot6(t, x) {
  const l = t - x.t0, C = x.cues, s = yard("ARM", l), c = car({ win: V.ARM.win, open: 0.5, t: l, dials: 0.6 }), out = st(C.armOut, C.armOut + 2.55, t, 12), sl = st(C.slip, C.slip + 0.9, t, 6);
  // over the upper edge of the glass (y 720): the sleeve hangs over it, the arm comes down in front of the pane and of the door
  const v = st(C.armOut + 1.1, C.armOut + 2.45, t, 8), a = DR.arm({ ...V.ARM.arm, from: [452, c.at.edge - 6], shoulder: [470, 420], inside: 1.5, elbow: [262, 1290], bridge: true, out: 0.08 + 0.92 * out, slip: sl, t: l, hand: { plain: true, pose: "hang", to: "reach", u: v, L: 600, broad: 1.6, grow: 1.35, ang: lerp(112, 50, v) } });
  return cam(1.0 + 0.15 * ss(0.3, 2.9, l), [540, 1520], [0, 0], s.back + s.mid + air(l, { layer: "far", power: 0.5 }) + c.inside + a.back + c.glass + c.body + a.front + s.front + s.light) + air(l + 1, { layer: "front", seed: 5, power: 0.5 });
}
function shot7(t, x) {
  const l = t - x.t0, C = x.cues, A = V.ARMBIG.arm, pu = st(C.push, C.push + 0.5, t, 3), g = door(l, -200);
  const a = DR.arm({ ...A, push: pu, t: l + 2.9, bridge: true, hand: { plain: true, pose: "hang", ang: 122, L: 1350, broad: 1.6 } }), q = a.at.dials[0], far = 1 - st(C.push - 0.3, C.push - 0.02, t, 6), h = DR.hand({ plain: true, pose: "push", L: 1150, ang: 214, side: 1, spread: 0.3, tipAt: { f: 1, x: q.x - q.r * 0.1 + 150 * far, y: q.y + q.r * 0.98 + 110 * far } });
  return cam(1.03, [540, 960], [lerp(26, -26, lin(x.t0, x.t1, t)), lerp(-20, 20, lin(x.t0, x.t1, t))], g.back + g.front + a.back + a.front + h.front) + air(l + 1, { layer: "front", seed: 5, power: 0.5, dens: 0.5 });
}
// ---------------------------------------------------------------- 8 her front door
function shot8a(t, x) {
  const l = t - x.t0, s = facade("DOORWAY", l, { lamp: 1 }), K = carSide({ x: 200, y: 1640, w: 1560, flip: 1, t: l, lights: 0, open: 0.6, snow: 1, curtains: 0.3 }), stop = x.cues.stop - x.t0;
  const p = place("lena", null, l + 0.02, "DOORWAY", { x: 745, y: 985, k: 128, step: 0.4, T: { stop: stop - 0.14 }, snow: 0.5, look: [-1, 0.1], expr: { from: "run", to: "afraid", u: ss(stop, stop + 0.25, l) }, rim: { side: -1, col: M.lampL, a: 0.5 } }), g = p.at.ground ?? 1800, fx = p.at.head[0];
  const w = K.at.win, h = DR.hand({ pose: "over", x: lerp(w.x0, w.x1, 0.66), y: K.at.edge, w: 78, L: 130, lod: 1 });
  return cam(1.0 + 0.05 * ss(0, 1.2, l), [600, 1200], [0, 0], s.back + s.mid + air(l, { layer: "far", lamps: s.at.lamp ? [{ ...s.at.lamp, r: 260, col: M.lampL }] : [] }) + K.svg + h.back + h.front + fill([[fx - 120, g - 12], [fx + 20, g - 26], [fx + 170, g - 6], [fx + 100, g + 24], [fx - 60, g + 22]], M.snowDD, 0.75) + p.svg + breath(l, { x: p.at.mouth[0], y: p.at.mouth[1], t0: stop - 0.02, dur: 0.9, size: 90 }) + s.front + s.light) + air(l + 2, { layer: "front", seed: 5 }) + air(l + 2, { layer: "mid", seed: 6, dens: 0.6, skip: face(p, 1.2) });
}
function shot8b(t, x) {
  const l = t - x.t0, s = facade("SQUEEZE", l), c = car({ win: V.SQUEEZE.win, open: 0.6, t: l, right: 640, curtains: 0.3, dials: 0.5 }), sp = 0.62, n = Math.floor(l / sp), go = (n + ss(0, 0.75, (l / sp) % 1)) * 26;
  const p = place("lena", null, l, "SQUEEZE", { x: 735 - go, step: sp, snow: 0.5, look: [-1, 0.45], blink: 0, expr: "held", rim: { side: -1, col: E.ice, a: 0.8 } }), h = DR.hand({ pose: "over", x: 285, y: c.at.edge, w: 180, L: 280, ang: lerp(76, 94, st(0.1, 1.9, l, 9)), curl: 0, black: true });
  return cam(1.0 + 0.05 * lin(0, 1.95, l), [560, 960], [0, 0], s.back + s.mid + air(l, { layer: "far" }) + p.svg + c.inside + h.back + c.glass + c.body + h.front + s.front + s.light) + air(l + 2, { layer: "front", seed: 5, skip: face(p) });
}
// ---------------------------------------------------------------- 9 he checks
function shot9(t, x) {
  const l = t - x.t0, C = x.cues, s = facade("SLEEVE", l), c = car({ win: V.SLEEVE.win, open: 0.75, t: l, roof: null, dials: 0.7, curtains: 0.2 }), talk = x.talk("L09", t);
  const down = st(C.sleeveUp + 0.1, C.sleeveUp + 0.85, t, 6) - st(C.release + 0.12, C.release + 0.6, t, 3), ch = fromBlack(V.SLEEVE.win, DR.chin({ x: 340, y: 628 - 700 * (1 - down), k: 700, up: 380, talk: 0.9 * talk, cog: Math.floor((t - C.sleeveUp) * 3), flip: 1, t: l }));
  const up = st(C.sleeveUp, C.sleeveUp + 0.6, t, 4), rel = st(C.release, C.release + 0.12, t, 2), tr = 1.6 * Math.sin(t * 47) * (1 - rel);
  const p = place("lena", null, l, "SLEEVE", { watch: [610, 1330 + tr], snow: 0.4, look: at2(t, [[C.sleeveUp + 0.2, [-0.6, 0.9]], [C.sleeveUp + 0.6, [-1, -0.1]]]), blink: 0, rim: { side: -1, col: E.ice, a: 0.8 } });
  const aw = p.at.armW * 0.62, on = along(p);
  const cf = lerp(-20, 172, up), cuff = up < 0.98 ? sleevePiece(on, cf, 250, aw) : "", pin = on(cf + 16, -aw * 0.9);
  const g = st(C.grip - 0.25, C.grip, t, 5), h = DR.hand({ plain: true, pose: "pinch", L: 430, ang: 58, side: 1, from: [220, 960], tipAt: { f: "pinch", x: lerp(pin[0] - 120, pin[0], g) - 150 * rel, y: lerp(pin[1] - 190, pin[1], g) - 190 * rel } });
  return cam(1.0 + 0.05 * lin(x.t0, x.t1, t), [560, 1120], [0, 0], s.back + s.mid + c.inside + ch + h.back + c.glass + c.body + p.svg + worn(time(BP.TIME[9].watch, l), p.at, 100) + icePrint({ x: p.at.watch[0], y: p.at.watch[1], r: 100, rot: p.at.watchRot, u: 1 }) + cuff + h.front + s.front + s.light) + air(l + 2, { layer: "front", seed: 5, dens: 0.7, skip: face(p) });
}
// something that hangs down into the black of a window: clipped to the opening, at the upper edge a quarter of it is left, a third of the way down it is all there
function fromBlack(w, svg) { const a = BV.uid("fb"), b = BV.uid("fg"), y1 = w.y0 + (w.y1 - w.y0) * 0.42; return `<clipPath id="${a}"><rect x="${w.x0}" y="${w.y0}" width="${w.x1 - w.x0}" height="${w.y1 - w.y0}"/></clipPath><linearGradient id="${b}" x1="0" y1="${w.y0}" x2="0" y2="${f1(y1)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${M.hole}" stop-opacity=".78"/><stop offset=".5" stop-color="${M.hole}" stop-opacity=".46"/><stop offset="1" stop-color="${M.hole}" stop-opacity="0"/></linearGradient><g clip-path="url(#${a})">${svg}<path d="M110 ${w.y0}H590V${f1(y1)}H110Z" fill="url(#${b})"/></g>`; }
// a piece of her green sleeve that still lies over the watch: from v0 (cuff) to v1 along the arm
const along = (p) => { const W0 = p.at.wrists.L, El = p.at.elbows.L, d = Math.hypot(El[0] - W0[0], El[1] - W0[1]), ux = [(El[0] - W0[0]) / d, (El[1] - W0[1]) / d], nx = [-ux[1], ux[0]]; return (v, q) => [W0[0] + ux[0] * v + nx[0] * q, W0[1] + ux[1] * v + nx[1] * q]; };   // (px from the left wrist towards the elbow, px across) -> screen
function sleevePiece(on, v0, v1, w, [cf, cd, cb] = [M.green, M.greenD, M.red]) { const e = 6, pts = [on(v0, -w), on((v0 + v1) / 2, -w * 1.06), on(v1, -w), on(v1, w), on((v0 + v1) / 2, w * 1.07), on(v0, w)], d = `M${pts.slice(0, 3).map((q) => q.map(f1).join(" ")).join("L")}L${pts.slice(3).map((q) => q.map(f1).join(" ")).join("L")}Z`; return `<path d="${d}" fill="${cf}" stroke="${INK}" stroke-width="${e}" stroke-linejoin="round"/>` + fill([on(v0 + 8, w * 0.35), on((v0 + v1) / 2, w * 0.5), on(v1, w * 0.4), on(v1, w * 0.95), on(v0 + 8, w * 0.95)], cd, 0.9) + `<path d="M${on(v0 + 34, -w * 0.95).map(f1).join(" ")}L${on(v0 + 34, w * 0.95).map(f1).join(" ")}" stroke="${INK}" stroke-width="3.5" fill="none"/>` + fill([on(v0 - 12, -w * 0.92), on(v0 + 8, -w * 0.96), on(v0 + 8, w * 0.96), on(v0 - 12, w * 0.92)], cb); }
// ---------------------------------------------------------------- 12, 13a the shout
function shot12(t, x) {
  const C = x.cues, still = x.shot === "13a", T0 = x.T["12"], q = Math.min(t, C.silence) - T0, tear = C.tear - T0, open = ss(tear - 0.06, tear + 0.2, q), pan = still ? ss(C.silence + 0.06, C.silence + 0.62, t) : 0;
  const s = facade("SHOUT", q, { open, gust: still ? 0.35 : ss(tear, tear + 0.25, q), pan }), talk = x.talk("L12", t), at = (g) => (s.at.cam ? `<g transform="${s.at.cam}">${g}</g>` : g);
  const p = place("lena", null, q, "SHOUT", { T: { out: tear - 0.02 }, talk, expr: { from: "shout", to: "stopped", u: still ? 1 : 0 }, wind: still ? 0 : 0.8 * Math.sin(q * 5) * open, look: [keys(q, [[0, 0], [1, -0.15]]), 0.85], rim: { side: 1, col: E.rimW, a: 0.7 } });
  const sk = C.sink, op = 0.5 + 0.25 * st(sk[0] + 0.35, sk[1] - 0.02, t, 3), K = carSide({ x: 520, y: 1720, w: 460, flip: -1, t: q, lights: 1, open: op, snow: 1 });
  const inn = open < 0.4 ? inWin(s.at, p.svg) : "", outp = open < 0.4 ? "" : at(p.svg);
  return s.back + (open < 0.4 ? at(inn) : "") + s.mid + at(K.svg) + outp + s.front + s.light + air(q + 2, { power: 0.75, wind: 0.35, layer: "back", dens: 0.7 }) + air(q + 2, { power: 0.75, wind: 0.35, layer: "front", seed: 5 });
}
// ---------------------------------------------------------------- 27 many winters
function shot27a(t, x) {
  const l = t - x.t0, s = yard("YARDDAY", l), p = place("old", null, l, "YARDDAY", { expr: "know", look: [-0.6, 0.6] }), g = V.YARDDAY.gap, K = carSnowed({ x: 520, y: 1420, w: 980, gap: g, t: l });
  const thr = 0.9, b = place("boy", null, l + 0.2, "YARDDAY", { x: -400 }), k2 = place("kid2", null, l, "YARDDAY", { x: 915, T: { back: 0.4, throw: thr } }), k3 = place("kid3", null, l + 0.35, "YARDDAY", { x: -1010, y: 1300, k: 90, yaw: 72 });
  const f = lin(thr + 0.08, thr + 0.5, l), sb = f > 0 && f < 1 ? `<circle cx="${f1(lerp(860, 690, f))}" cy="${f1(lerp(1190, 1230, f) - 90 * Math.sin(f * Math.PI))}" r="13" fill="${M.snowL}" stroke="${INK}" stroke-width="4"/>` : "", spl = splat(l - thr - 0.5, 688, 1232);
  const sh = [b, k2, k3].map((q) => fill([[q.at.head[0] - 60, q.at.ground - 6], [q.at.head[0], q.at.ground - 14], [q.at.head[0] + 70, q.at.ground - 4], [q.at.head[0], q.at.ground + 12]], M.snowDD, 0.7)).join("");
  return cam(lerp(2.5, 1.0, ss(0.4, 1.35, l)), [860, 520], [lerp(-300, 0, ss(0.4, 1.35, l)), lerp(400, 0, ss(0.4, 1.35, l))], s.back + inWin(s.at, p.svg) + s.mid + air(l, { layer: "far", power: 0.45 }) + K + spl + sh + b.svg + k2.svg + k3.svg + sb + s.front + s.light) + air(l + 1, { layer: "front", seed: 5, power: 0.45 }) + air(l + 1, { layer: "mid", seed: 6, power: 0.45, dens: 0.6 });
}
function splat(u, x, y, k = 1) { if (u <= 0) return ""; const o = clamp(1.6 - u * 0.4); let s = `<path d="${P(Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.283, r = 26 * k * (0.6 + 0.8 * hash(i, 5)) * Math.min(1, u * 9 + 0.3); return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8]; }))}" fill="${M.snowL}" stroke="${mix(M.snowDD, INK, 0.3)}" stroke-width="3"/>`; if (u < 0.45) for (let i = 0; i < 9; i++) { const a = -0.2 - 2.7 * hash(i, 1), v = 240 * k * (0.5 + hash(i, 2)); s += `<circle cx="${f1(x + Math.cos(a) * v * u)}" cy="${f1(y + Math.sin(a) * v * u + 420 * u * u)}" r="${f1(k * (3 + 5 * hash(i, 3)))}" fill="${M.snowL}"/>`; } return `<g opacity="${clamp(o).toFixed(2)}">${s}</g>`; }
function shot27b(t, x) {
  const l = t - x.t0, s = yard("MITTEN", l), G = V.MITTEN.gap, S = snowSlit({ ...G, t: l }), bd = st(0.95, 1.6, l, 1), end = x.t1 - x.t0;
  const h = DR.hand({ pose: "hang", x: 330, y: 872, L: 640, ang: 74, side: -1, curl: [0.02 - 0.1 * bd, 0.03, 0.05, 0.1, 0.12], from: [-60, 905] });
  const tip = [h.at.tips[0][0] + 20, h.at.tips[0][1] + 34], aw = ss(end - 0.24, end + 0.12, l), u = ss(0.1, 1.05, l), m0 = mitten({ x: 700, y: 1290, k: 1, u: 1, t: l }), dx = tip[0] - m0.at.tip[0], dy = tip[1] - m0.at.tip[1], m = mitten({ x: 700 + dx + 260 * aw, y: 1290 + dy + 190 * aw + 5 * Math.sin(l * 7), k: 1, u, t: l });
  return cam(1.0 + 0.05 * lin(x.t0, x.t1, t), [560, 1150], [0, 0], s.back + s.mid + S.back + h.back + S.front + h.front + m.svg + splat(l - (end - 0.27), 905, 1420, 2.2) + s.front + s.light) + air(l + 1, { layer: "front", seed: 5, power: 0.45 }) + air(l + 1, { layer: "mid", seed: 6, power: 0.45, dens: 0.5 });
}
// ---------------------------------------------------------------- 30 dusk
function shot30(t, x) {
  const l = t - x.t0, C = x.cues, kl = 1 - lin(C.kitchenOut, C.kitchenOut + 0.05, t), s = facade("DUSK", l, { kitchenLight: kl, prints: 1, lamp: 1 }), K = carSide({ x: -235, y: 1690, w: 1180, flip: 1, t: l, lights: 0, open: 0, snow: 0.35, curtains: 0.2 });
  const hop = l > 1.75 && l < 2.1 ? Math.sin((l - 1.75) / 0.35 * Math.PI) : 0, w = 1 - ss(0, 1.25, l), p = place("boy", null, l + 0.05, "DUSK", { x: 822 - 30 * w, y: 1165 - 28 * hop - 62 * w, k: 132 - 14 * w, yaw: 24, T: { stop: 1.15 }, snow: 0.25, look: [keys(l, [[1.2, 0], [1.6, -0.5], [2.2, 0.2]]), -0.1], rim: { side: 1, col: E.rimW, a: 0.6 } }), g = (p.at.ground ?? 1760) , fx = p.at.head[0];
  return cam(1.0 + 0.05 * ss(0, 2.6, l), [560, 1050], [0, 0], s.back + s.mid + air(l, { layer: "far", lamps: s.at.lamp ? [{ ...s.at.lamp, r: 240, col: M.lampL }] : [] }) + K.svg + fill([[fx - 80, g - 8], [fx, g - 18], [fx + 90, g - 4], [fx, g + 18]], M.snowDD, 0.75) + p.svg + breath(l, { x: p.at.mouth[0], y: p.at.mouth[1], t0: 1.35, dur: 1.1, size: 70 }) + s.front + s.light) + air(l + 1, { layer: "front", seed: 5 }) + air(l + 1, { layer: "mid", seed: 6, dens: 0.6, skip: face(p, 1.2) });
}

const SHOTS = { 1: shot1, 21: shot1, 31: shot31, 2: shot2, "3a": shot3a, "13b": shot13b, "3b": shot3b, 4: shot4, "5a": shot5a, "5b": shot5b, 6: shot6, 7: shot7, "8a": shot8a, "8b": shot8b, 9: shot9, 12: shot12, "13a": shot12, "27a": shot27a, "27b": shot27b, 30: shot30 };
export const draw = (shot, t, x) => SHOTS[shot](t, x);
export const NAMES = Object.keys(SHOTS);
// board seconds of every sound in these pictures, from the same constants as the drawings. Arrays = one after the other.
export const hits = (x) => {
  const C = x.cues, T = x.T, at = (a, b, n) => Array.from({ length: n }, (_, i) => +(a + (b - a) * (i + 0.5) / n).toFixed(3));   // DR.step(u, n): the moments of the n small steps
  return {
    unroll: [3, 2, 1, 0].map((i) => +(C.unroll + 0.95 * (0.1 * (3 - i) + 0.3)).toFixed(3)), fingerDown: C.lay, ice2: [C.lay + 0.06, C.lay + 0.75], breathStops: x.word("L03", 1),
    ring: C.ring.map((q) => q + 0.2), tighten: x.word("L03", "die") - 0.02, letgo: C.letgo - 0.04, carPass: [T["4"], T["4"] + 1.6], carNear: T["4"] + 0.42, trail: [T["4"] + 0.25, T["4"] + 0.75],
    taps: C.taps, turnHead: C.turnHead, pencilStops: T["5b"] + 0.27, armSteps: at(C.armOut, C.armOut + 2.55, 12), sleeveSlip: at(C.slip, C.slip + 0.9, 6), push: at(C.push, C.push + 0.5, 3),
    run8: [T["8a"], C.stop - 0.14], stop8: C.stop - 0.14, squeezeSteps: at(T["8b"], T["8b"] + 1.86, 3), grip: C.grip, sleeveUp: at(C.sleeveUp, C.sleeveUp + 0.6, 4), chinDown: [C.sleeveUp + 0.1, C.sleeveUp + 0.85], release: C.release,
    casements: [C.tear, C.tear + 0.2], panDown: [C.silence + 0.06, C.silence + 0.62], sink: at(C.sink[0] + 0.35, C.sink[1] - 0.02, 3), frost: [T["13b"] + 0.1, T["13b"] + 1.9], up: C.up, ledgeSnow: C.bell2,
    snowballThrow: T["27a"] + 0.98, snowballHit: T["27a"] + 1.4, fingerBend: T["27b"] + 1.28, snowballHit2: x.T["28"] - 0.27, stamps: [0.3, 0.72, 1.15].map((q) => T["30"] + q), hop: T["30"] + 2.1, kitchenOut: C.kitchenOut,
    windowSteps: at(C.down[0], C.down[1], 12), armOut31: at(C.down[1] - 0.14, C.down[1] + 0.96, 15), boySleeve: C.looks, black: C.black,
  };
};
