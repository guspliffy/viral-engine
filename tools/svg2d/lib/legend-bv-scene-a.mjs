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
  const u = t - t0; if (u <= 0 || u > 1.6) return ""; let a = "", b = "";
  for (let i = 0; i < n; i++) { const q = u - 0.22 * hash(i, 3); if (q <= 0) continue; const px = x + (hash(i, 1) - 0.5) * w + 10 * k * Math.sin(q * 5 + i), py = y + (26 * q + 150 * q * q) * k * (0.7 + 0.6 * hash(i, 2)), r = k * (1.6 + 4.6 * hash(i, 4) ** 2) * clamp(2.6 - 1.7 * q), d = `M${f1(px)},${f1(py)}h.1`; if (r < 0.4) continue; if (r > 3 * k) a += d; else b += d; }
  const fade = clamp(3 - 2 * u).toFixed(2); return `<g fill="none" stroke-linecap="round" stroke="${M.snowL}" opacity="${fade}"><path d="${a}" stroke-width="${f1(9 * k)}"/><path d="${b}" stroke-width="${f1(4.4 * k)}"/></g>`;
}
// needles of ice from under his fingertip over the upper left of the dial
export function icePrint({ x, y, r, rot = 0, u = 1 }) {
  if (u <= 0.01) return ""; const id = BV.uid("ice"), g = (a, d) => { const b = a * D2R; return [Math.cos(b) * d, Math.sin(b) * d]; }, c = [-0.36, -0.42], w = Math.max(1.2, r * 0.013); let L = "", S = "", F = "";
  for (let i = 0; i < 15; i++) { const a = i * 24 + 14 * (hash(i, 1) - 0.5), len = (0.34 + 0.32 * hash(i, 2)) * clamp(u * 1.5 - 0.5 * hash(i, 3)), e = g(a, len), p = [c[0] + e[0], c[1] + e[1]]; if (len < 0.04) continue; L += `M${f1(c[0] * r)} ${f1(c[1] * r)}L${f1(p[0] * r)} ${f1(p[1] * r)}`;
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
function hookFingers(u, t, edge) {   // u 0: they hang over the glass, half curled; 1: stretched out to her watch
  const cu = [0, 1, 2, 3].map((i) => { const v = st(0.1 * (3 - i), 0.1 * (3 - i) + 0.7, u, 4); return lerp([0.5, 0.42, 0.38, 0.5][i], [0.03, 0, 0.02, 0.05][i], v); });
  return DR.hand({ pose: "over", x: lerp(415, 432, DR.step(u, 5)), y: edge, w: 185, L: lerp(385, 430, DR.step(u, 6)), ang: lerp(84, 66, DR.step(u, 6)), curl: cu, side: -1 });
}
function shot1(t, x) {
  const c0 = x.cues, up = x.shot === "21", l = t - x.t0, q = up ? 1.6 + l : l, cu = c0.unroll;
  const { s, c } = hookSet(q, x, { open: 0.16, church: BP.TIME[1].church, dialZoom: up ? lerp(1, 3.2, ss(c0.up[0], c0.up[1], t)) : 1 });
  const fu = up ? 1 : lin(cu, cu + 0.95, t), h = hookFingers(fu, q, c.at.edge);
  const look = up ? [-0.85, -0.05] : at2(t, [[0.42, [-0.62, 0.8]], [0.58, [-1, 0.0]]]);
  const p = place("lena", null, 3 + q, "HOOK", { snow: 0.7, look, headYaw: up ? 0 : keys(t, [[0.5, 3], [0.9, 0]]), headPitch: up ? 0 : keys(t, [[0.5, 4], [0.95, 0]]), rim: { side: -1, col: E.ice, a: 0.7 } });
  const w = worn(time(BP.TIME[1].watch, q), p.at, 70), sh = fill([[300, 1330], [470, 1300], [640, 1380], [800, 1560], [860, 1990], [560, 1990], [520, 1640], [430, 1430]], M.carDD, 0.6);
  const all = s.back + s.mid + air(q, { layer: "far", lamps: s.at.lamp ? [{ ...s.at.lamp, r: 230, col: M.lampL }] : [] }) + c.inside + h.back + c.glass + c.body + sh + h.front + p.svg + w + breath(q, { x: p.at.mouth[0] - 8, y: p.at.mouth[1], t0: up ? 0.9 : 0.15, dur: 1.5, size: 130, up: 0.9 }) + s.front + s.light + dust(t, { x: 845, y: 402, w: 170, t0: c0.bell2, k: 0.42, n: 60 });
  if (!up) return cam(1.012 + 0.04 * ss(0, 1.9, l), [560, 1090], [0, 0], all) + air(q, { layer: "mid", seed: 5, skip: face(p, 1.05) }) + air(q, { layer: "near", seed: 5, skip: face(p, 1.05) });
  const u = ss(c0.up[0], c0.up[1], t), z = Math.exp(lerp(Math.log(1.05), Math.log(3.2), u)) * (1 + 0.03 * lin(c0.up[1], x.t1, t)), y = (px, a, b) => lerp(a, b, u);
  const px = lerp(560, 845, Math.min(1, u * 1.25)), py = lerp(1090, 300, u), sx = lerp(560, 540, u), sy = lerp(1090, 930, u); void y;
  return cam(z, [px, py], [sx - px, sy - py], all) + `<g transform="translate(0 ${f1(620 * u)})">${air(q, { box: [0, -700, 1080, 1920], seed: 5 })}</g>`;
}
const face = (p, k = 1) => [{ x: p.at.head[0], y: p.at.head[1], rx: p.at.k * 0.36 * k, ry: p.at.k * 0.46 * k }];
function shot31(t, x) {
  const C = x.cues, l = t - x.t0, d = st(C.down[0], C.down[1], t, 12), open = d, talk = x.talk("L26", t), w0 = x.LINE.L26.at;
  const { s, c } = hookSet(l, x, { open, dials: lerp(0.35, 1, d), church: time(BP.TIME[31].church, 0) });
  const f = open > 0.03 ? DR.face({ x: 388, top: HK.win.y0, bottom: c.at.edge, open, full: 545, talk, cog: Math.floor((t - C.down[0]) * 2.5) + (t > w0 ? 1 : 0), t: l, look: [keys(t, [[C.down[1], 0.1], [C.down[1] + 0.2, 0.75]]), 0.25], dials: d }) : "";
  const a = DR.arm({ ...HK.arm31, slip: 1, wear: "hers", t: l, hand: { pose: "hang", side: -1, ang: 97 } });
  const lk = C.looks, p = place("boy", null, 3 + l, "HOOK", { snow: 0.35, look: at2(t, [[0, [-0.95, -0.35]], [C.down[0] + 0.5, [-0.95, -0.35]], [C.down[1], [-0.95, 0.35]], [lk - 0.12, [-0.95, 0.3]], [lk + 0.08, [-0.45, 0.95]]]), expr: { from: "wonder", to: "polite", u: ss(lk - 0.1, lk + 0.35, t) }, headPitch: keys(t, [[lk, -7], [lk + 0.5, 6]]), headYaw: keys(t, [[lk, -4], [lk + 0.5, 6]]), bare: true, reachU: ss(lk - 0.35, lk + 0.25, t), rim: { side: -1, col: E.ice, a: 0.8 } });
  const z = lerp(1.0, 1.28, ss(x.t0, C.looks - 0.4, t));
  const all = s.back + s.mid + air(l, { layer: "far", lamps: s.at.lamp ? [{ ...s.at.lamp, r: 230, col: M.lampL }] : [] }) + c.inside + f + a.back + c.glass + c.body + a.front + p.svg + breath(l, { x: p.at.mouth[0] - 6, y: p.at.mouth[1], t0: 0.5, size: 110, up: 0.9 }) + s.front + s.light;
  return cam(z, [400, 1000], [40 * (z - 1) / 0.28, -20 * (z - 1) / 0.28], all) + air(l, { layer: "mid", seed: 5, skip: face(p) }) + air(l, { layer: "near", seed: 5, skip: [...face(p), { x: 420, y: 960, rx: 170, ry: 330 }] });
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
  const l = t - x.t0, w1 = x.word("L03", 1), s = yard("GAP", l), c = car({ win: V.GAP.win, open: 0.2, t: l, curtains: 0.5 + 0.5 * Math.sin(l * 2), roof: null }), h = DR.hand({ pose: "over", x: 176, y: c.at.edge, w: 250, L: 400, curl: [0, 1, 2, 3].map((i) => 0.62 + 0.05 * (i % 2) - 0.25 * st(0.15 + i * 0.12, 0.5 + i * 0.12, l, 2)), ang: 78 });
  const p = place("lena", null, 0.4 + l, "GAP", { snow: 0.6, expr: { from: "helpful", to: "stopped", u: ss(w1 - 0.35, w1 + 0.15, t) }, look: at2(t, [[w1 - 0.2, [-0.85, -0.2]], [w1 + 0.1, [-1, -0.3]]]), blink: 0, headYaw: keys(t, [[w1 - 0.1, 0], [w1 + 0.5, 5]]), headPitch: keys(t, [[w1 - 0.1, 0], [w1 + 0.4, -3]]), rim: { side: -1, col: E.ice, a: 0.85 } });
  return cam(1.0 + 0.06 * ss(0, 1.5, l), [420, 940], [0, 0], s.back + s.mid + air(l, { layer: "far" }) + c.inside + h.back + c.glass + c.body + h.front + p.svg + breath(t, { x: p.at.mouth[0] - 20, y: p.at.mouth[1], t0: x.t0 - 0.35, dur: 0.95, size: 260, up: 0.5 }) + s.front + s.light) + air(l + 3, { layer: "front", seed: 5, skip: face(p) });
}
function shot13b(t, x) {
  const l = t - x.t0, L = x.LINE.L13, s = yard("GAP", 0.6, { behind: "window" }), go = ss(L.at + 0.05, L.at + 0.3, t);
  const p = place("lena", "stand", 0.4 + l * 0.25, "GAP", { wear: "open", cap: false, expr: { from: "shout", to: "stopped", u: 1 }, blink: 0, look: [lerp(-0.7, 1, go), lerp(0.15, -0.02, go)], rim: { side: 1, col: E.ice, a: 0.35 + 0.6 * ss(0, 1.6, l) } });
  // nothing but black behind her ear
  const dark = `<path d="${P([[840, -90], [1180, -90], [1180, 2010], [900, 2010], [820, 1500], [770, 1000], [780, 480]])}" fill="${M.hole}"/>` + fill([[690, -90], [900, -90], [860, 700], [840, 1500], [780, 1300], [730, 700]], M.hole, 0.6);
  const k = p.at.k, ear = [p.at.head[0] + 0.30 * k, p.at.head[1] + 0.06 * k];
  return cam(1.0 + 0.07 * ss(0, 2.3, l), [700, 950], [0, 0], s.back + s.mid + dark + p.svg + frost(ear, k, lin(0.1, 1.9, l)) + s.front + s.light);
}
// frost that creeps along the hair from the ear up and forward
function frost(e, k, u) {
  if (u <= 0) return ""; let a = "", b = ""; const N = 26;
  for (let i = 0; i < N; i++) { const v = i / (N - 1); if (v > u * 1.05) break; const g = clamp((u * 1.05 - v) * 5), ang = (-28 - 118 * v) * D2R, R = k * (0.3 + 0.05 * Math.sin(v * 9)), px = e[0] - 0.29 * k + Math.cos(ang) * R * 1.02, py = e[1] - 0.02 * k + Math.sin(ang) * R * 1.2;
    for (let j = 0; j < 3; j++) { const q = ang + (hash(i, j) - 0.5) * 2.4, r = k * 0.045 * (0.5 + hash(i, j + 5)) * g; a += `M${f1(px)} ${f1(py)}l${f1(Math.cos(q) * r)} ${f1(Math.sin(q) * r)}`; } b += `M${f1(px)} ${f1(py)}h.1`; }
  return `<g fill="none" stroke-linecap="round"><path d="${a}" stroke="${E.ice}" stroke-width="${f1(k * 0.011)}" opacity=".7"/><path d="${a}" stroke="${E.iceL}" stroke-width="${f1(k * 0.006)}"/><path d="${b}" stroke="${E.iceL}" stroke-width="${f1(k * 0.012)}"/></g>`;
}
// ---------------------------------------------------------------- 3b the ring
function shot3b(t, x) {
  const l = t - x.t0, R = x.cues.ring, off = x.cues.letgo, die = x.word("L03", "die"), v = V.WRIST.watch, tight = ss(die - 0.08, die + 0.05, t), tr = tight * 3.2 * Math.sin(t * 61) * (0.6 + 0.4 * Math.sin(t * 17));
  const cl = (i) => Math.min(st(R[i] - 0.02, R[i] + 0.24, t, 3), 1 - 0.75 * st(off, off + 0.12, t, 2)), q = { ...v, y: v.y + tr * 0.4, rot: v.rot + tr * 0.25 }, a = wristArm({ ...q, t: l, pull: 0.75 }), d = door(l, 330);
  const h = DR.hand({ pose: "ring", x: q.x, y: q.y, rot: q.rot, R: (a.at.strap ?? 125) * 0.86 - 3 * tight, L: 640, close: [0, 1, 2, 3].map(cl), thumb: cl(4) });
  return cam(1.0 + 0.09 * ss(0, 2.7, l), [560, 1060], [0, 0], d.back + d.front + h.back + a.back + watch(...time(BP.TIME[3].watch, l + 1.4), { ...q, len: a.at.strap, curl: 1 }) + icePrint({ ...q, u: 1 }) + a.front + h.front) + air(l + 5, { layer: "front", seed: 5, dens: 0.5 }) + air(l + 5, { layer: "mid", seed: 6, dens: 0.3 });
}
// ---------------------------------------------------------------- 4 he drives off
function shot4(t, x) {
  const l = t - x.t0, s = yard("PASS", l), Wc = 2250, cx = 905 - 1330 * l, K = carSide({ x: cx, y: 1600, w: Wc, flip: -1, t: l, lights: 1, roll: 1330 * l / (Wc / 1000), open: 0.35, snow: 1, curtains: 0.8 }), w = K.at.win;
  const H = { y: 850, k: 122 }, p = place("lena", null, l + 0.05, "PASS", { ...H, x: 700, T: { turn: 0.75, over: 1.15 }, snow: 0.6, look: [-1, 0.1], wind: -0.7 * Math.max(0, 1 - Math.abs(l - 0.7) * 1.2), rim: { side: 1, col: M.lampL, a: 0.4 } });
  const hx = lerp(w.x0, w.x1, 0.62), hy = 1235 + 14 * Math.sin(l * 9), h = l < 1.5 ? DR.hand({ pose: "trail", x: hx, y: hy, ang: 24, L: 215, side: 1, from: [hx - 120, K.at.edge + 6], dark: 0.4 }) : { back: "", front: "" };
  const foot = p.at.ground ?? 1640, sh = fill([[520, foot - 14], [700, foot - 26], [880, foot - 10], [820, foot + 22], [600, foot + 24]], M.snowDD, 0.75);
  return cam(1.0 + 0.05 * ss(0, 2.4, l), [640, 1000], [0, 0], s.back + s.mid + air(l, { layer: "far", lamps: s.at.lamp ? [{ ...s.at.lamp, r: 220, col: M.lampL }] : [] }) + K.svg + sh + p.svg + h.back + h.front + breath(l, { x: p.at.mouth[0], y: p.at.mouth[1], t0: 1.55, dur: 1.2, size: 80 }) + s.front + s.light) + air(l + 2, { layer: "front", seed: 5 }) + air(l + 2, { layer: "mid", seed: 6, dens: 0.6, skip: face(p, 1.2) });
}
// ---------------------------------------------------------------- 5 the school
const tapsAt = (C, t) => { const T = C.taps, o = [0, 0, 0, 0]; T.forEach((q, i) => { const f = i % 4; o[f] = Math.max(o[f], t < q ? st(q - 0.14, q - 0.05, t, 2) : 1 - lin(q, q + 0.034, t)); }); return o; };
function shot5a(t, x) {
  const l = t - x.t0, C = x.cues, s = school("INCAR", l), c = inCar({ win: V.INCAR.win, open: 0.42, t: l, dials: 0.5, curtains: 0.4 }), tn = C.turnHead;
  const p = place("lena", null, l, "INCAR", { yaw: -78, look: [keys(t, [[tn - 0.12, -0.6], [tn + 0.05, 0.75], [tn + 0.6, 0.1]]), 0.1], headYaw: keys(t, [[tn, 0], [tn + 0.42, 72], [tn + 0.6, 68]]), expr: { from: "calm", to: "afraid", u: ss(tn + 0.35, tn + 0.7, t) } });
  const h = DR.hand({ pose: "over", x: 560, y: c.at.edge, w: 330, L: 560, tap: tapsAt(C, t), black: false });
  return cam(1.0 + 0.05 * lin(x.t0, x.t1, t), [580, 800], [0, 0], s.back + inWin(s.at, p.svg) + s.mid + s.front + s.light + air(l, { power: 0.45, layer: "back" })) + cam(1.0 + 0.02 * lin(x.t0, x.t1, t), [540, 1000], [0, 0], c.glass + c.body + h.front);
}
function shot5b(t, x) {
  const l = t - x.t0, s = school("SCHOOL", l, { car: 1 }), dn = ss(0.3, 0.75, l), wr = (1 - ss(0.05, 0.25, l)) * 9;
  const p = place("lena", null, 0.4 + l, "SCHOOL", { grips: { R: [400 + wr * Math.sin(l * 26), 1330 + 90 * dn], L: [760, 1420] }, look: at2(l, [[0.12, [-0.3, 0.9]], [0.3, [-0.55, 0.1]]]), headPitch: keys(l, [[0.15, 9], [0.55, 0]]), expr: { from: "listen", to: "afraid", u: ss(0.3, 0.8, l) }, blink: l > 0.12 && l < 0.22 ? 1 : 0, rim: { side: -1, col: E.ice, a: 0.8 } });
  return cam(1.0 + 0.045 * lin(0, 1.2, l), [560, 900], [0, 0], s.back + inWin(s.at, p.svg) + s.mid + s.front + s.light) + air(l + 2, { power: 0.4, layer: "front", dens: 0.8 }) + air(l + 2, { power: 0.4, layer: "mid", dens: 0.4, seed: 8, skip: face(p, 1.1) });
}
// ---------------------------------------------------------------- 6, 7 the arm
function shot6(t, x) {
  const l = t - x.t0, C = x.cues, s = yard("ARM", l), c = car({ win: V.ARM.win, open: 0.5, t: l, dials: 0.6 }), out = st(C.armOut, C.armOut + 2.55, t, 12), sl = st(C.slip, C.slip + 0.9, t, 6);
  const a = DR.arm({ ...V.ARM.arm, out: 0.1 + 0.9 * out, slip: sl, t: l, hand: { pose: "hang", to: "still", u: st(C.armOut + 0.9, C.armOut + 2.4, t, 6) * 0.5 } });
  return cam(1.0 + 0.06 * ss(0, 2.9, l), [520, 1240], [0, 0], s.back + s.mid + air(l, { layer: "far", power: 0.5 }) + c.inside + a.back + c.glass + c.body + a.front + s.front + s.light) + air(l + 1, { layer: "front", seed: 5, power: 0.5 });
}
function shot7(t, x) {
  const l = t - x.t0, C = x.cues, A = V.ARMBIG.arm, pu = st(C.push, C.push + 0.5, t, 3), g = door(l, -200);
  const a = DR.arm({ from: A.from, wrist: A.wrist, w: A.w, push: pu, t: l, hand: { pose: "hang", ang: 150, L: 1200 } }), h = DR.hand({ pose: "push", L: 1000, ang: -58, side: -1, tipAt: { f: 1, x: 500 + 90 * pu, y: 1330 - 70 * pu } });
  return cam(1.03, [540, 960], [lerp(26, -26, lin(x.t0, x.t1, t)), lerp(-20, 20, lin(x.t0, x.t1, t))], g.back + g.front + a.back + a.front + h.front);
}
// ---------------------------------------------------------------- 8 her front door
function shot8a(t, x) {
  const l = t - x.t0, s = facade("DOORWAY", l, { lamp: 1 }), K = carSide({ x: 215, y: 1640, w: 1560, flip: 1, t: l, lights: 0, open: 0.6, snow: 1, curtains: 0.3 }), stop = x.cues.stop - x.t0;
  const p = place("lena", null, l + 0.02, "DOORWAY", { y: 985, k: 128, T: { stop }, snow: 0.5, look: [-1, 0.1], expr: { from: "run", to: "afraid", u: ss(stop, stop + 0.25, l) }, rim: { side: -1, col: M.lampL, a: 0.5 } }), g = p.at.ground ?? 1800, fx = p.at.head[0];
  const w = K.at.win, h = DR.hand({ pose: "over", x: lerp(w.x0, w.x1, 0.66), y: K.at.edge, w: 78, L: 130, lod: 1 });
  return cam(1.0 + 0.05 * ss(0, 1.2, l), [600, 1200], [0, 0], s.back + s.mid + air(l, { layer: "far", lamps: s.at.lamp ? [{ ...s.at.lamp, r: 260, col: M.lampL }] : [] }) + K.svg + h.back + h.front + fill([[fx - 120, g - 12], [fx + 20, g - 26], [fx + 170, g - 6], [fx + 100, g + 24], [fx - 60, g + 22]], M.snowDD, 0.75) + p.svg + breath(l, { x: p.at.mouth[0], y: p.at.mouth[1], t0: stop - 0.02, dur: 0.9, size: 90 }) + s.front + s.light) + air(l + 2, { layer: "front", seed: 5 }) + air(l + 2, { layer: "mid", seed: 6, dens: 0.6, skip: face(p, 1.2) });
}
function shot8b(t, x) {
  const l = t - x.t0, s = facade("SQUEEZE", l), c = car({ win: V.SQUEEZE.win, open: 0.6, t: l, right: 640, curtains: 0.3, dials: 0.5 }), sp = 0.62, n = Math.floor(l / sp), go = (n + ss(0, 0.75, (l / sp) % 1)) * 26;
  const p = place("lena", null, l, "SQUEEZE", { x: 715 - go, step: sp, snow: 0.5, look: [-1, 0.45], blink: 0, expr: "held", rim: { side: -1, col: E.ice, a: 0.8 } }), h = DR.hand({ pose: "over", x: 285, y: c.at.edge, w: 180, L: 280, ang: lerp(66, 88, st(0.1, 1.9, l, 9)), curl: [0.25, 0.18, 0.2, 0.3], black: true });
  return cam(1.0 + 0.05 * lin(0, 1.95, l), [560, 960], [0, 0], s.back + s.mid + air(l, { layer: "far" }) + p.svg + c.inside + h.back + c.glass + c.body + h.front + s.front + s.light) + air(l + 2, { layer: "front", seed: 5, skip: face(p) });
}
// ---------------------------------------------------------------- 9 he checks
function shot9(t, x) {
  const l = t - x.t0, C = x.cues, s = facade("SLEEVE", l), c = car({ win: V.SLEEVE.win, open: 0.75, t: l, roof: null, dials: 0.7, curtains: 0.2 }), talk = x.talk("L09", t);
  const down = st(C.sleeveUp + 0.1, C.sleeveUp + 0.85, t, 6) - st(C.release + 0.12, C.release + 0.6, t, 3), ch = DR.chin({ x: 350, y: 640 - 330 * (1 - down), k: 700, talk: talk * 0.4, flip: 1, t: l });
  const up = st(C.sleeveUp, C.sleeveUp + 0.6, t, 4), rel = st(C.release, C.release + 0.12, t, 2), tr = 1.6 * Math.sin(t * 47) * (1 - rel);
  const p = place("lena", null, l, "SLEEVE", { watch: [610, 1330 + tr], snow: 0.4, look: at2(t, [[C.sleeveUp + 0.2, [-0.6, 0.9]], [C.sleeveUp + 0.6, [-1, -0.1]]]), blink: 0, rim: { side: -1, col: E.ice, a: 0.8 } });
  const W0 = p.at.wrists.L, El = p.at.elbows.L, d = Math.hypot(El[0] - W0[0], El[1] - W0[1]), ux = [(El[0] - W0[0]) / d, (El[1] - W0[1]) / d], nx = [-ux[1], ux[0]], aw = p.at.armW * 0.62, on = (v, q) => [W0[0] + ux[0] * v + nx[0] * q, W0[1] + ux[1] * v + nx[1] * q];
  const cf = lerp(-10, 210, up), cuff = up < 0.98 ? sleevePiece(on, cf, 300, aw) : "", pin = on(cf + 16, -aw * 0.9);
  const g = st(C.grip - 0.18, C.grip, t, 3), h = DR.hand({ pose: "pinch", L: 430, ang: 58, side: 1, from: [220, 960], tipAt: { f: "pinch", x: lerp(pin[0] - 120, pin[0], g) - 150 * rel, y: lerp(pin[1] - 190, pin[1], g) - 190 * rel } });
  return cam(1.0 + 0.05 * lin(x.t0, x.t1, t), [560, 1120], [0, 0], s.back + s.mid + c.inside + ch + h.back + c.glass + c.body + p.svg + worn(time(BP.TIME[9].watch, l), p.at, 100) + icePrint({ x: p.at.watch[0], y: p.at.watch[1], r: 100, rot: p.at.watchRot, u: 1 }) + cuff + h.front + s.front + s.light) + air(l + 2, { layer: "front", seed: 5, dens: 0.7, skip: face(p) });
}
// a piece of her green sleeve that still lies over the watch: from v0 (cuff) to v1 along the arm
function sleevePiece(on, v0, v1, w) { const e = 6, pts = [on(v0, -w), on((v0 + v1) / 2, -w * 1.06), on(v1, -w), on(v1, w), on((v0 + v1) / 2, w * 1.07), on(v0, w)], d = `M${pts.slice(0, 3).map((q) => q.map(f1).join(" ")).join("L")}L${pts.slice(3).map((q) => q.map(f1).join(" ")).join("L")}Z`; return `<path d="${d}" fill="${M.green}" stroke="${INK}" stroke-width="${e}" stroke-linejoin="round"/>` + fill([on(v0 + 8, w * 0.35), on((v0 + v1) / 2, w * 0.5), on(v1, w * 0.4), on(v1, w * 0.95), on(v0 + 8, w * 0.95)], M.greenD, 0.9) + `<path d="M${on(v0 + 34, -w * 0.95).map(f1).join(" ")}L${on(v0 + 34, w * 0.95).map(f1).join(" ")}" stroke="${INK}" stroke-width="3.5" fill="none"/>` + fill([on(v0 - 12, -w * 0.92), on(v0 + 8, -w * 0.96), on(v0 + 8, w * 0.96), on(v0 - 12, w * 0.92)], M.red); }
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
  const thr = 0.45, b = place("boy", null, l + 0.2, "YARDDAY", { x: 190 }), k2 = place("kid2", null, l, "YARDDAY", { x: 915, T: { back: 0.05, throw: thr } }), k3 = place("kid3", null, l + 0.35, "YARDDAY", { x: 60, y: 1290, k: 88, yaw: 72 });
  const f = lin(thr + 0.08, thr + 0.5, l), sb = f > 0 && f < 1 ? `<circle cx="${f1(lerp(860, 690, f))}" cy="${f1(lerp(1190, 1230, f) - 90 * Math.sin(f * Math.PI))}" r="13" fill="${M.snowL}" stroke="${INK}" stroke-width="4"/>` : "", spl = splat(l - thr - 0.5, 688, 1232);
  const sh = [b, k2, k3].map((q) => fill([[q.at.head[0] - 60, q.at.ground - 6], [q.at.head[0], q.at.ground - 14], [q.at.head[0] + 70, q.at.ground - 4], [q.at.head[0], q.at.ground + 12]], M.snowDD, 0.7)).join("");
  return cam(1.0 + 0.06 * ss(0, 1.7, l), [620, 1050], [0, 0], s.back + inWin(s.at, p.svg) + s.mid + air(l, { layer: "far", power: 0.45 }) + K + spl + sh + b.svg + k2.svg + k3.svg + sb + s.front + s.light) + air(l + 1, { layer: "front", seed: 5, power: 0.45 }) + air(l + 1, { layer: "mid", seed: 6, power: 0.45, dens: 0.6 });
}
function splat(u, x, y, k = 1) { if (u <= 0) return ""; const o = clamp(1.6 - u * 0.4); let s = `<path d="${P(Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.283, r = 26 * k * (0.6 + 0.8 * hash(i, 5)) * Math.min(1, u * 9 + 0.3); return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8]; }))}" fill="${M.snowL}" stroke="${mix(M.snowDD, INK, 0.3)}" stroke-width="3"/>`; if (u < 0.45) for (let i = 0; i < 9; i++) { const a = -0.2 - 2.7 * hash(i, 1), v = 240 * k * (0.5 + hash(i, 2)); s += `<circle cx="${f1(x + Math.cos(a) * v * u)}" cy="${f1(y + Math.sin(a) * v * u + 420 * u * u)}" r="${f1(k * (3 + 5 * hash(i, 3)))}" fill="${M.snowL}"/>`; } return `<g opacity="${clamp(o).toFixed(2)}">${s}</g>`; }
function shot27b(t, x) {
  const l = t - x.t0, s = yard("MITTEN", l), G = V.MITTEN.gap, S = snowSlit({ ...G, t: l }), bd = st(0.95, 1.6, l, 1), end = x.t1 - x.t0;
  const h = DR.hand({ pose: "over", x: 470, y: G.y1, w: 340, L: 470, curl: [0.1, 0.06, 0.05 + 0.0 * bd, 0.16], ang: lerp(90, 82, bd) });
  const tip = [596, 1332], aw = ss(end - 0.24, end + 0.12, l), u = ss(0.1, 1.05, l), m0 = mitten({ x: 700, y: 1290, k: 1, u: 1, t: l }), dx = tip[0] - m0.at.tip[0], dy = tip[1] - m0.at.tip[1], m = mitten({ x: 700 + dx + 260 * aw, y: 1290 + dy + 190 * aw + 5 * Math.sin(l * 7), k: 1, u, t: l });
  return cam(1.0 + 0.05 * lin(x.t0, x.t1, t), [560, 1150], [0, 0], s.back + s.mid + S.back + h.back + S.front + h.front + m.svg + splat(l - (end - 0.27), 905, 1420, 2.2) + s.front + s.light) + air(l + 1, { layer: "front", seed: 5, power: 0.45 }) + air(l + 1, { layer: "mid", seed: 6, power: 0.45, dens: 0.5 });
}
// ---------------------------------------------------------------- 30 dusk
function shot30(t, x) {
  const l = t - x.t0, C = x.cues, kl = 1 - lin(C.kitchenOut, C.kitchenOut + 0.05, t), s = facade("DUSK", l, { kitchenLight: kl, prints: 1, lamp: 1 }), K = carSide({ x: -40, y: 1660, w: 1180, flip: 1, t: l, lights: 0, open: 0, snow: 0.35, curtains: 0.2 });
  const hop = l > 1.75 && l < 2.1 ? Math.sin((l - 1.75) / 0.35 * Math.PI) : 0, p = place("boy", null, l + 0.05, "DUSK", { x: 640, y: 1130 - 26 * hop, k: 124, T: { stop: 1.15 }, snow: 0.25, look: [keys(l, [[1.2, 0], [1.6, -0.5], [2.2, 0.2]]), -0.1], rim: { side: 1, col: E.rimW, a: 0.6 } }), g = (p.at.ground ?? 1760) , fx = p.at.head[0];
  return cam(1.0 + 0.05 * ss(0, 2.6, l), [560, 1050], [0, 0], s.back + s.mid + air(l, { layer: "far", lamps: s.at.lamp ? [{ ...s.at.lamp, r: 240, col: M.lampL }] : [] }) + K.svg + fill([[fx - 80, g - 8], [fx, g - 18], [fx + 90, g - 4], [fx, g + 18]], M.snowDD, 0.75) + p.svg + breath(l, { x: p.at.mouth[0], y: p.at.mouth[1], t0: 1.35, dur: 1.1, size: 70 }) + s.front + s.light) + air(l + 1, { layer: "front", seed: 5 }) + air(l + 1, { layer: "mid", seed: 6, dens: 0.6, skip: face(p, 1.2) });
}

const SHOTS = { 1: shot1, 21: shot1, 31: shot31, 2: shot2, "3a": shot3a, "13b": shot13b, "3b": shot3b, 4: shot4, "5a": shot5a, "5b": shot5b, 6: shot6, 7: shot7, "8a": shot8a, "8b": shot8b, 9: shot9, 12: shot12, "13a": shot12, "27a": shot27a, "27b": shot27b, 30: shot30 };
export const draw = (shot, t, x) => SHOTS[shot](t, x);
export const NAMES = Object.keys(SHOTS);
export const hits = (x) => ({});
