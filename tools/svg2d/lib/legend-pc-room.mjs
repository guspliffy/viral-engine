// Pesta, the plague child: THE KITCHEN. One room in cm, a small camera per view. R1 (Opus 5.6), 28 Dec 2026. Views = legend-pc-plan.mjs, colours = legend-pc-look.mjs, things = legend-pc-props.mjs.
// ============================== USAGE ==============================
//   import * as RM from "./legend-pc-room.mjs";   per frame: PC.resetIds(); PC.mood(V.mood) FIRST; const R = RM.room("QUESTION", { t, fire, ... });
//   draw order:  R.back -> (a spoon in the pot) -> R.mid -> people, broom, rake -> R.front -> R.light -> PC.vignette() + PC.grain().  One <g transform=PP.push(..)> round all of it: 120 px spare past every edge.
//   o (all optional)   t   fire 0..1 (default PP.STATE.fire of the mood; flame size AND how far its light reaches, .12 = only embers; drive it slowly, it may change every frame)   flick (default: its own breath from t)
//      shadows [svg, ...] dark silhouettes in screen px, clipped to walls + ceiling, behind hearth, bed and people (the claw)   shadowA (default .62)
//      doorOpen 0..1 (default 1 in OPEN, COMEIN, SKIP; night, snow blowing in; SKIP 19: 1 -> 0 is the door closing)   bolt 0..1 (default 1 in LEAN, BEHIND, SHUT; else 0)   jam 0..1 chair + bench against the door (same default)
//      knock 0..1 how hard the planks jump now, or knocks [t0, t1, ...] = the times of the blows (the jump and the falling snow dust come by themselves)
//      pot false = none   pots own steam: steam 0..1 (default .8)   sun 0..1 (STOVE, TURN; default 1)   quilt false (STOVE: leave out the quilt in front)   chairs / table: always there where the plan has them
//   returns { back, mid, front, light, at }   mid = pot's front wall, stool, chair, table, the jam, the line of light under the twigs   front = table things, arm rests, quilt + bed curtain (STOVE), snow blowing in   light = fire light and cold corners over people
//   at (px): fire [x, y] (the heart of the flames; light people from HERE)   pot { x, y, w } rim   door [x, y, w, h]   latch [x, y]   bolt { x, y, w } + boltKnob [x, y]   window [x, y, w, h] glass   bed { seat y, x0 }   table (PR.table().at)   chair / stool { x, y, w } seat
//      wall y (where floor and wall meet)   feet(k, head = 24) -> y of the floor under somebody drawn at k px per head (girl 24, Elsa 25, Mom 26.5)   pt(a, y, b) -> [x, y] cm to px (a along the wall, y up, b out from the wall)
//   VIEWS  back wall: BUN ASK SPOON PULL TABLE RIBBON CHAIR BASKET GOWN TAKE CHANGE QUESTION BEHIND | door: LATCH OPEN COMEIN SKIP BOLT LEAN SHUT | towards the hearth from the right (window, hanging, hearth): JAW FLAMES, morning STOVE TURN | bench-bed from the front: RAKE WHO TWO
//          near, quiet: FACE STARE FINGER (plaster, the hearth's warm edge left) NOD YES (log wall + bed curtain) MAMA TEETH (dark logs) | grounds: HANDS13 WRIST (fire, near) LASH (dark) HAIR (floor from floor level, the line of light under y 1240)
//   STOVE: the quilt is in front (from y 1600): Mom's hand goes AFTER R.front.   LEAN, SHUT, BEHIND: Elsa / the girl stand in front of the jam (mid).   CHAIR: Elsa sits low in FRONT of the chair, draw her after R.front.   Bed views: Mom sits on at.bed.seat.
//   Cheats: hearth, hanging and bed slide along their wall per view so that the narrow frame holds them; their order never changes. The hearth ledge is 62 cm high (plan: 45), in RIBBON, GOWN, STOVE lower: it follows the plan's pot.
//   Still parts are cached per view + mood; fire, light, snow, steam are drawn each frame. Sheets: node legend-pc-room-proof.mjs
import * as PC from "./legend-pc-look.mjs";
import * as PP from "./legend-pc-plan.mjs";
import * as PR from "./legend-pc-props.mjs";
import { P, C, oval, quad, fill, line, lens, brush, clipTo, cut, g, op, grit, glow, noise, nid, withIds, cached, slug, rnd, jit } from "./legend-pc-props.mjs";
const { M, E, INK, mix, hash, lerp, clamp } = PC;
const B = "back", L = "left", R = "right", FR = quad(-130, -130, 1210, 2050);
// ---------------------------------------------------------------- the views. s = px per cm at the wall (up), q = width / height, hor = eye line, fl = y where floor meets wall, D = cm from us to the wall, at = [cm along the wall, its x], hearth / bed = x of their near / far edge, hang = [x0, x1]
const door = (n, hor, D = 420, more = {}) => { const [x, y, w, h] = PP.VIEWS[n].door, s = h / 185; return { dir: B, s, q: w / 90 / s, hor, fl: y + h, D, at: [375, x], ceil: 250, ...more }; };
const K = { dir: B, s: 4.9, q: 0.78, hor: 920, fl: 1400, D: 400, at: [285, 785], hearth: 335, hang: [418, 712], ceil: 250 };
const N = { dir: B, s: 8.2, q: 0.85, hor: 800, fl: 1690, D: 420, at: [285, 1130], hearth: 70, quiet: 0.3, ceil: 260 };
const Q = { dir: R, s: 9, q: 0.8, hor: 800, fl: 1790, D: 420, at: [-220, 540], quiet: 0.35, ceil: 260 };
const VW = {
  BUN: K, CHAIR: { ...K, chair: true }, BASKET: K, TAKE: K, CHANGE: K,
  TABLE: { ...K, hor: 800, fl: 1390, hearth: 315, table: true, den: 0.66 }, ASK: { ...K, s: 4.6, hor: 690, fl: 1190, hearth: 430, hang: [500, 770], at: [285, 850] },
  SPOON: { ...K, s: 5.5, q: 0.8, hor: 843, fl: 1448, D: 450, hearth: 480, hang: [560, 880], at: [285, 1000], ledge: 74 }, RIBBON: { ...K, s: 5, hor: 1010, fl: 1455, hearth: 385, hang: [465, 760], at: [285, 840], stool: true, ledge: 40 }, GOWN: { ...K, s: 5, hor: 1000, fl: 1450, hearth: 370, hang: [455, 750], at: [285, 830], ledge: 40 },
  PULL: { dir: B, s: 6.1, q: 0.83, hor: 665, fl: 1517, D: 420, at: [285, 60], ceil: 250, frieze: false },
  QUESTION: { dir: B, s: 5.5, q: 0.63, hor: 985, fl: 1335, D: 330, at: [285, 712], hearth: 236, bed: 872, hang: [285, 628], ceil: 236, gap: true, noDoor: true },
  BEHIND: door("BEHIND", 771, 420, { hearth: 190, bed: 960, table: "front", ceil: 262, frieze: true, den: 0.42 }),
  LATCH: door("LATCH", 566, 420, { noWin: true }), OPEN: door("OPEN", 951), COMEIN: door("COMEIN", 800), SKIP: door("SKIP", 940), BOLT: door("BOLT", 800), LEAN: door("LEAN", 850), SHUT: door("SHUT", 800),
  JAW: { dir: L, s: 5.3, q: 0.72, hor: 724, fl: 1360, D: 600, at: [150, 0], hearth: 585, hang: [290, 580], hangY: [194, 142], ceil: 240, stool: true, table: "front" }, FLAMES: { dir: L, s: 9.4, q: 0.8, hor: 760, fl: 1794, D: 400, at: [215, -40], hearth: 250, ceil: 270, noWin: true },
  STOVE: { dir: L, s: 4.4, q: 0.664, hor: 872, fl: 1268, D: 750, at: [150, 230], hearth: 640, hang: [205, 655], hangY: [252, 199], ledge: 37, ceil: 290, sun: true, den: 0.5, rug: true, table: true, quilt: true }, TURN: { dir: L, s: 7.6, q: 0.75, hor: 860, fl: 1540, D: 700, at: [150, 60], hearth: 700, ceil: 290, sun: true, quiet: 0.12 },
  RAKE: { ...Q, s: 9.4, hor: 770, fl: 1804, quiet: 0.1, curt: [150, 890] }, WHO: { ...Q, s: 7.5, hor: 848, fl: 1673, quiet: 0.08, curt: [120, 940] }, TWO: { ...Q, hor: 820, fl: 1810, quiet: 0.15, curt: [70, 930] },
  NOD: { ...Q, curt: [-60, 840], hor: 700, fl: 1790 }, YES: { ...Q, s: 10, curt: [-60, 850], hor: 700, fl: 1900 }, MAMA: { ...Q, s: 11, hor: 700, fl: 2000, quiet: 0.5, curt: [-60, 1010] }, TEETH: { ...Q, s: 11, hor: 760, fl: 2060, quiet: 0.45, curt: [60, 1090] },
  FACE: N, STARE: { ...N, s: 9, hearth: 10, fl: 1760 }, FINGER: { ...N, hearth: 110 },
};
function camera(v) {
  const px = v.px ?? 540, s = v.s, D = v.D, cy = (v.fl - v.hor) / s, fy = s * D, fx = fy * v.q, ca = v.at[0] - (v.at[1] - px) / (v.q * s);
  const pt = (a, y, b = 0) => { const d = Math.max(6, D - b); return [px + fx * (a - ca) / d, v.hor - fy * (y - cy) / d]; };
  return { ...v, px, cy, fx, fy, ca, pt, aAt: (X, b = 0) => ca + (X - px) * (D - b) / fx, sAt: (b) => fy / (D - b), bFloor: D - fy * cy / (2110 - v.hor), bCeil: D - fy * Math.max(5, v.ceil - cy) / (v.hor + 140) };
}
// ---------------------------------------------------------------- painted wood. F(u, v) -> [x, y]; u = across the boards, v = along them; us = the edges; vf(0..1) -> v
const ACC = () => { const m = new Map(); return { add: (c, d) => m.set(c, (m.get(c) ?? "") + d), out: (o = {}) => [...m].map(([c, d]) => fill(d, c, o[c] ?? 1)).join("") }; };
function boards(F, us, vf, { cols, seed = 1, den = 1, round = 0, joint = 0.5, knots = 0.5, inkW = 1, box = [-125, -125, 1205, 2045], seg = 6 } = {}) {
  const [d, c, l] = cols, base = ACC(), sh = ACC(), T = [mix(c, d, 0.3), mix(c, d, 0.14), c, mix(c, l, 0.14), mix(c, d, 0.05)], dd = mix(d, INK, 0.35); let hi = "", hi2 = "", gr = "", gap = "", kn = "", kl = "", kd = "";
  const vis = (p) => p[0] > box[0] - 60 && p[0] < box[2] + 60 && p[1] > box[1] - 60 && p[1] < box[3] + 60;
  for (let i = 0; i < us.length - 1; i++) {
    const u0 = us[i], u1 = us[i + 1], id = seed + i * 13.7, pt = (s, t) => F(lerp(u0, u1, s), vf(t)), wid = (t) => { const a = pt(0, t), b = pt(1, t); return Math.hypot(b[0] - a[0], b[1] - a[1]); };
    const cuts = [0, ...(hash(id + 1) < joint ? [0.25 + 0.5 * hash(id + 2)] : []), 1];
    for (let j = 0; j < cuts.length - 1; j++) {
      const t0 = cuts[j], t1 = cuts[j + 1], e0 = [], e1 = [], m0 = []; for (let q = 0; q <= seg; q++) { const t = lerp(t0, t1, q / seg), w = jit(id + q * 3.1 + j, round ? 0.045 : 0.012); e0.push(pt(w, t)); e1.push(pt(1 + jit(id + 13.7 + q * 3.1 + j, round ? 0.045 : 0.012), t)); m0.push(pt((round ? 0.3 : 0.12) + jit(id + q * 5.3, round ? 0.07 : 0.04), t)); }
      base.add(T[Math.floor(hash(id + j * 7 + 3) * 5) % 5], P([...e0, ...e1.slice().reverse()])); sh.add(round ? d : mix(c, d, 0.6), P([...e0, ...m0.slice().reverse()]));
      const A = pt(0.5, t0), Z = pt(0.5, t1), len = Math.hypot(Z[0] - A[0], Z[1] - A[1]), W = wid((t0 + t1) / 2); if (j) { const a = pt(0.02, t0), b = pt(0.98, t0); gap += lens(...a, ...b, Math.max(1.4, W * 0.03) * inkW); for (const s of [0.25, 0.75]) for (const o of [-1, 1]) { const n = pt(s, clamp(t0 + o * 0.012)); kd += oval(n[0], n[1], clamp(W * 0.028, 1, 4)); } }
      const n = Math.round(clamp(len / 155 * clamp(W / 40, 0.5, 2.6), 1, 34) * den * 0.82);
      for (let q = 0; q < n; q++) { const h = (k) => hash(id + j * 50 + q * 2.9 + k), a = lerp(t0, t1, h(1) * 0.9), b = Math.min(t1, a + (t1 - t0) * (0.06 + 0.28 * h(2) * h(3))), s = 0.16 + 0.76 * h(4), p = pt(s, a), z = pt(s + jit(id + q * 7, 0.03), b); if (!vis(p) && !vis(z)) continue; const w = clamp(wid((a + b) / 2) * 0.022, 0.7, 3.6), be = jit(id + q * 3 + 5, wid(a) * 0.05); if (q % 5 === 0) hi += lens(...p, ...z, w * 1.5, be); else if (q % 5 === 3) hi2 += lens(...p, ...z, w * 1.1, be); else gr += lens(...p, ...z, w * (0.6 + 0.6 * h(6)), be); }
      { const a = pt(round ? 0.86 : 0.94, t0 + 0.02 * (t1 - t0)), b = pt(round ? 0.86 : 0.94, lerp(t0, t1, 0.35 + 0.4 * hash(id + 8))); hi += lens(...a, ...b, clamp(W * (round ? 0.045 : 0.025), 0.8, 5), jit(id, 2)); }
    }
    if (hash(id + 21) < knots) { const kt = 0.12 + 0.76 * hash(id + 22), ks = 0.35 + 0.3 * hash(id + 23), o = pt(ks, kt), e = pt(ks + 0.13, kt), f = pt(ks, Math.min(1, kt + 0.004)); if (vis(o)) { const r = Math.hypot(e[0] - o[0], e[1] - o[1]), al = Math.hypot(f[0] - o[0], f[1] - o[1]) || 1, ax = [(f[0] - o[0]) / al, (f[1] - o[1]) / al], ac = [(e[0] - o[0]) / r, (e[1] - o[1]) / r], el = (k, sx) => { const p = []; for (let q = 0; q < 9; q++) { const an = q / 9 * 6.283; p.push([o[0] + ax[0] * Math.cos(an) * k * r * sx + ac[0] * Math.sin(an) * k * r, o[1] + ax[1] * Math.cos(an) * k * r * sx + ac[1] * Math.sin(an) * k * r]); } return C(p); }; if (r > 2.5) { kn += el(1, 1.5); kl += el(0.68, 1.4); kd += el(0.32, 1.3); for (const s of [-1, 1]) for (const z of [1.5, 2.1]) { const q0 = [o[0] - ax[0] * r * 4.5 + ac[0] * r * z * 0.45 * s, o[1] - ax[1] * r * 4.5 + ac[1] * r * z * 0.45 * s], q1 = [o[0] + ax[0] * r * 4.5 + ac[0] * r * z * 0.45 * s, o[1] + ax[1] * r * 4.5 + ac[1] * r * z * 0.45 * s]; const cr = ((q1[0] - q0[0]) * ac[1] - (q1[1] - q0[1]) * ac[0]) > 0 ? 1 : -1; gr += lens(...q0, ...q1, r * 0.13, cr * s * r * z * 1.1); } } } }
    if (i) { const pts = []; for (let q = 0; q <= seg * 2; q++) pts.push(pt(jit(id + (q >> 1) * 3.1, round ? 0.045 : 0.012), q / seg / 2)); const w = wid(0.5) * (round ? 0.09 : 0.055) * inkW; gap += brush(pts, clamp(w, 2, round ? 13 : 9), { seed: id, vary: 0.8, ends: 0.8 }); }
  }
  return base.out() + sh.out() + fill(hi2, mix(c, l, 0.55), 0.8) + fill(gr, dd, 0.75) + fill(kn, d) + fill(kl, mix(c, l, 0.2)) + fill(kd, dd) + fill(hi, l, 0.8) + fill(gap, INK);
}
const range = (a, b, st, seed, j = 0.14) => { const n = Math.max(1, Math.round((b - a) / st)), o = [a]; for (let i = 1; i < n; i++) o.push(lerp(a, b, i / n) + jit(seed + i * 3.3, st * j)); return [...o, b]; };
const deep = (D, b0, b1) => (t) => D - 1 / lerp(1 / (D - b0), 1 / (D - b1), t);
const rect4 = (c, a0, y0, a1, y1, b = 0) => P([c.pt(a0, y0, b), c.pt(a1, y0, b), c.pt(a1, y1, b), c.pt(a0, y1, b)]);
// svg drawn in cm (up = -y) laid on a plane
const onPlane = (F, u, y, s) => { const o = F(u, y), a = F(u + 1, y), b = F(u, y - 1); return `<g transform="matrix(${[a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], o[0], o[1]].map((v) => Math.round(v * 1000) / 1000).join(" ")})">${s}</g>`; };
const wallCol = () => mix(mix(M.plasD, M.log, 0.5), M.plas, 0.12);
// lime wash on old timber
function plaster(d, box, seed, den = 1) {
  const c = wallCol(), l = mix(c, M.plas, 0.3), k = mix(c, M.logD, 0.45), [x0, y0, x1, y1] = box, w = x1 - x0, h = y1 - y0; let a = "", b = "", s1 = "", s2 = "", cr = "";
  const blob = (x, y, rx, ry, sd) => { const p = []; for (let i = 0; i < 11; i++) { const an = i / 11 * 6.283, r = 0.7 + 0.5 * hash(sd + i * 3.1); p.push([x + Math.cos(an) * rx * r, y + Math.sin(an) * ry * r]); } return C(p); };
  for (let i = 0; i < 7; i++) { const x = x0 + w * hash(seed + i * 3.7), y = y0 + h * hash(seed + i * 5.9); if (i % 2) a += blob(x, y, 60 + 90 * hash(seed + i), 40 + 70 * hash(seed + i + 9), seed + i * 11); else b += blob(x, y, 70 + 110 * hash(seed + i), 30 + 60 * hash(seed + i + 9), seed + i * 13); }
  for (let i = 0; i < 46 * den; i++) { const x = x0 + w * hash(seed + i * 1.37), y = y0 + h * hash(seed + i * 2.11), q = 26 + 60 * hash(seed + i * 3), r = jit(seed + i * 4.4, 0.5) - 0.25; const m = lens(x, y, x + q * Math.cos(r), y + q * Math.sin(r), 1.2 + 2.6 * hash(seed + i * 7), jit(i, 6)); if (i % 2) s1 += m; else s2 += m; }
  for (let i = 0; i < 4 * den; i++) { let p = [x0 + w * hash(seed + i * 9.3), y0 + h * hash(seed + i * 8.1)], L2 = [p], an = 1.2 + jit(seed + i, 0.8); for (let j = 0; j < 6; j++) { an += jit(seed + i * 7 + j * 3.3, 0.7); p = [p[0] + Math.cos(an) * 20, p[1] + Math.sin(an) * 22]; L2.push(p); } cr += brush(L2, 3, { seed: i, ends: 0.1 }); }
  return clipTo(d, fill(d, c) + fill(b, k, 0.35) + fill(a, l, 0.35) + fill(s1, l, 0.55) + fill(s2, k, 0.5) + fill(cr, mix(k, INK, 0.5), 0.8) + grit(d, 0.55, seed));
}
// ---------------------------------------------------------------- the night outside
const fir = (x, y, h, c, sn, seed = 1) => { let a = "", b = ""; for (let i = 0; i < 5; i++) { const v = i / 5, w = h * (0.27 - 0.045 * i), yy = y - h * v * 0.86, t = yy - h * 0.34; a += `M${rnd(x - w)} ${rnd(yy)}Q${rnd(x - w * 0.3)} ${rnd(yy - h * 0.1)} ${rnd(x + jit(seed + i, 2))} ${rnd(t)}Q${rnd(x + w * 0.3)} ${rnd(yy - h * 0.1)} ${rnd(x + w)} ${rnd(yy)}Q${rnd(x)} ${rnd(yy - h * 0.05)} ${rnd(x - w)} ${rnd(yy)}z`; b += lens(x - w * 0.86, yy - h * 0.012, x - w * 0.05, yy - h * 0.2, h * 0.032, h * 0.03) + (i % 2 ? lens(x + w * 0.2, yy - h * 0.09, x + w * 0.8, yy - h * 0.015, h * 0.026, h * 0.01) : ""); } return [a, b].map((d, i) => fill(d, i ? sn : c)).join(""); };
const deadHouse = (x, y, w) => { const k = w / 100, D = mix(M.black, M.sky, 0.28), li = clamp(w * 0.02, 1.4, 5) / k; return g(cut("M-40 0V-34H40V0z", D, li, line("M-40-8H40M-40-16H40M-40-24H40", M.black, 1.6)) + cut("M26-58H36V-78H26z", D, li) + cut("M-52-30L-30-66H32L53-30z", M.snow, li, fill("M-52-30L-44-43C-10-38 20-46 47-41L55-28z", M.snowD) + fill(lens(-28, -62, 28, -62, 1.8), M.snowL)) + cut("M24-77Q31-86 38-77z", M.snowL, li) + fill(quad(-31, -26, -18, -11) + quad(18, -26, 31, -11) + quad(-8, -28, 8, 0), M.black) + line("M-24.5-26V-11M-31-18.5H-18M24.5-26V-11M18-18.5H31", D, 1.6) + fill("M-62 4C-40-6-20-1 0-2S44-8 62 4z", M.snowL), x, y, k); };
function night(x0, y0, x1, y1, hy, k, { house = 0, track = false } = {}) {
  const w = x1 - x0; let s = fill(quad(x0, y0, x1, y1), M.sky) + fill(`M${rnd(x0)} ${rnd(hy)}V${rnd(hy - k * 1.5)}Q${rnd(x0 + w * 0.4)} ${rnd(hy - k * 2.1)} ${rnd(x1)} ${rnd(hy - k * 1.2)}V${rnd(hy)}z`, M.skyL, 0.6);
  for (let i = 0; i < 9; i++) s += fir(x0 + w * (i + 0.5 + jit(i * 3, 0.3)) / 9, hy + k * 0.05, k * (0.75 + 0.6 * hash(i * 5.1)), M.tree, M.snowD, i);
  s += fill(`M${rnd(x0)} ${rnd(hy)}Q${rnd(x0 + w * 0.3)} ${rnd(hy - k * 0.12)} ${rnd(x0 + w * 0.55)} ${rnd(hy + k * 0.02)}T${rnd(x1)} ${rnd(hy - k * 0.06)}V${rnd(y1)}H${rnd(x0)}z`, M.snow) + fill(lens(x0, hy + k * 0.3, x0 + w * 0.7, hy + k * 0.22, k * 0.05, 6) + lens(x0 + w * 0.4, hy + k * 0.75, x1, hy + k * 0.6, k * 0.07, 8) + lens(x0, hy + k * 1.5, x0 + w * 0.6, hy + k * 1.35, k * 0.08, 8), M.snowD, 0.8) + fill(lens(x0 + w * 0.1, hy + k * 0.12, x0 + w * 0.6, hy + k * 0.1, k * 0.03, 3) + lens(x0 + w * 0.45, hy + k * 0.95, x1, hy + k * 0.86, k * 0.03, 5), M.snowL, 0.8);
  if (track) s += fill(`M${rnd(house + k * 0.02)} ${rnd(hy + k * 0.1)}C${rnd(house + k * 0.3)} ${rnd(lerp(hy, y1, 0.3))} ${rnd(house - k * 0.4)} ${rnd(lerp(hy, y1, 0.6))} ${rnd(lerp(x0, x1, 0.38))} ${rnd(y1)}H${rnd(lerp(x0, x1, 0.62))}C${rnd(house)} ${rnd(lerp(hy, y1, 0.6))} ${rnd(house + k * 0.44)} ${rnd(lerp(hy, y1, 0.3))} ${rnd(house + k * 0.1)} ${rnd(hy + k * 0.1)}z`, M.snowD);
  if (house) s += deadHouse(house, hy + k * 0.12, k * 1.5);
  return s;
}
function flakes(x0, y0, x1, y1, t, n, seed, v = 90, wind = 20, q = 1) { let s = "", H = y1 - y0 + 30, W = x1 - x0 + 40; for (let i = 0; i < n; i++) { const z = 0.5 + hash(seed + i * 3.3), y = y0 - 15 + (hash(seed + i * 5.1) * H + t * v * z) % H, xr = hash(seed + i * 7.7) * W + t * wind * z + Math.sin(t * 1.1 + i) * 7, x = x0 - 20 + ((xr % W) + W) % W; s += oval(x, y, q * 3.1 * z); } return fill(s, E.flake, 0.85); }
// window: X, Y, w, h = the glass
function windowBack(X, Y, w, h, { sun = false } = {}) {
  const li = clamp(w * 0.022, 3, 7), f = w * 0.11, W0 = mix(M.wood, M.woodD, 0.35), hy = Y + h * 0.66;
  const wood = (x0, y0, x1, y1, sd) => { const v = y1 - y0 > x1 - x0, F = v ? (u, z) => [lerp(x0, x1, u), lerp(y0, y1, z)] : (u, z) => [lerp(x0, x1, z), lerp(y0, y1, u)]; const d = quad(x0, y0, x1, y1); return cut(d, W0, li, boards(F, [0, 1], (t) => t, { cols: [M.woodD, W0, M.woodL], seed: sd, den: 1.2, knots: 0.3, joint: 0 })); };
  let out;
  if (sun) { const sk = "#fff0cc"; let fi = ""; for (let i = 0; i < 5; i++) fi += fir(X + w * (i + 0.5) / 5, Y + h * (i % 2 ? 0.86 : 0.97), h * (0.62 + 0.2 * hash(i * 3)), mix(M.snowD, M.treeD, 0.2), E.flake, i); out = fill(quad(X, Y, X + w, Y + h), sk) + fi + fill(`M${X} ${rnd(Y + h * 0.84)}Q${X + w / 2} ${rnd(Y + h * 0.75)} ${X + w} ${rnd(Y + h * 0.86)}V${Y + h}H${X}z`, mix(M.snowL, "#fff4dc", 0.5)); }
  else out = night(X, Y, X + w, Y + h, hy, h * 0.3, { house: X + w * 0.47 });
  const inn = quad(X, Y, X + w, Y + h);
  return wood(X - f * 1.5, Y - f * 1.9, X + w + f * 1.5, Y - f * 0.4, 3) + wood(X - f * 1.4, Y - f * 0.6, X - f * 0.1, Y + h + f * 0.4, 5) + wood(X + w + f * 0.1, Y - f * 0.6, X + w + f * 1.4, Y + h + f * 0.4, 7) + cut(inn, M.glass, li, out + (sun ? "" : fill(`M${X} ${Y}H${X + w}V${rnd(Y + h * 0.1)}H${rnd(X + w * 0.1)}V${Y + h}H${X}z`, INK, 0.35)));
}
function windowBars(X, Y, w, h, { sun = false } = {}) {
  const li = clamp(w * 0.018, 2.4, 6), b = w * 0.034, W0 = mix(M.wood, M.woodD, 0.3), f = w * 0.11; let s = "", ice = "", dk = "", ref = "";
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const x0 = X + c * w / 2 + b * 0.6, x1 = X + (c + 1) * w / 2 - b * 0.6, y1 = Y + (r + 1) * h / 3 - b * 0.6, y0 = Y + r * h / 3 + b * 0.6, q = w * (0.09 + 0.07 * hash(r * 3 + c * 7)); ice += `M${rnd(x0)} ${rnd(y1)}V${rnd(y1 - q * 1.5)}Q${rnd(x0 + q * 0.25)} ${rnd(y1 - q * 0.5)} ${rnd(x0 + q * 1.5)} ${rnd(y1 - q * 0.32)}T${rnd(x1 - q)} ${rnd(y1 - q * 0.25)}Q${rnd(x1 - q * 0.2)} ${rnd(y1 - q * 0.35)} ${rnd(x1)} ${rnd(y1 - q * 1.1)}V${rnd(y1)}z`; dk += lens(x0 + q, y1 - 1, x1 - q * 0.8, y1 - 2, q * 0.1); ref += lens(x0 + w * 0.05, y0 + h * 0.13, x0 + w * 0.17, y0 + h * 0.03, w * 0.012); }
  s += fill(ice, sun ? "#ffffff" : mix(M.snowL, E.flake, 0.35), sun ? 0.8 : 0.95) + fill(dk, M.snowD, 0.8) + fill(ref, sun ? "#ffffff" : M.glassL, 0.6);
  s += cut(quad(X + w / 2 - b, Y, X + w / 2 + b, Y + h), W0, li, fill(quad(X + w / 2 - b, Y, X + w / 2 - b * 0.4, Y + h), M.woodL)); for (const v of [1, 2]) s += cut(quad(X, Y + v * h / 3 - b, X + w, Y + v * h / 3 + b), W0, li, fill(quad(X, Y + v * h / 3 - b, X + w, Y + v * h / 3 - b * 0.4), M.woodL));
  s += line(quad(X, Y, X + w, Y + h), INK, li) + cut(P([[X - f * 1.9, Y + h + f * 0.3], [X + w + f * 1.9, Y + h + f * 0.3], [X + w + f * 2.1, Y + h + f * 1.3], [X - f * 2.1, Y + h + f * 1.3]]), M.wood, li * 1.15, fill(quad(X - f * 3, Y + h + f * 0.3, X + w + f * 3, Y + h + f * 0.66), M.woodL) + fill(lens(X, Y + h + f, X + w * 0.7, Y + h + f * 1.05, 1.6), M.woodD));
  return s;
}
// ---------------------------------------------------------------- the door. open 0..1, hinge at the right
const DOOR = { a0: 375, a1: 465, h: 185 };
function doorScene(c, d, t) { const [x, y, w, h] = d, hy = Math.min(c.hor + 60, y + h * 0.62), arch = quad(x, y, x + w, y + h); return clipTo(arch, cached(`night|${c.name}`, () => withIds("dn" + slug(c.name + JSON.stringify(PC.moodNow())), () => night(x - 10, y, x + w + 10, y + h, hy, w * 0.42, { house: x + w * 0.62, track: true }) + fill(`M${rnd(x)} ${rnd(y + h)}V${rnd(y + h * 0.94)}Q${rnd(x + w * 0.3)} ${rnd(y + h * 0.9)} ${rnd(x + w * 0.6)} ${rnd(y + h * 0.95)}T${rnd(x + w)} ${rnd(y + h * 0.92)}V${rnd(y + h)}z`, mix(M.snow, M.snowW, 0.3))) ) + flakes(x, y, x + w, y + h, t, 46, 3, 150, 60, w / 620)); }
function doorLeaf(c, d, open, o, latch, mv) {
  const [x, y, w, h] = d, li = clamp(w * 0.012, 3.5, 8), th = open * 1.72, W0 = mix(M.wood, M.woodD, 0.42), IR = mix(M.iron, INK, 0.45);
  const F = open > 0.001 ? (u, v) => c.pt(DOOR.a1 - 90 * (1 - u) * Math.cos(th), DOOR.h * (1 - v), 90 * (1 - u) * Math.sin(th)) : (u, v) => [x + u * w, y + v * h];
  const key = open > 0.001 ? null : `leaf|${c.name}|${latch}`, make = () => {
    const out = P([F(0, 0), F(1, 0), F(1, 1), F(0, 1)]); let s = cut(out, W0, li, boards(F, [0, 0.19, 0.41, 0.6, 0.79, 1], (q) => q, { cols: [M.woodD, W0, mix(M.wood, M.woodL, 0.4)], seed: 21, den: c.quiet ? 0.6 : 1, knots: 0.9, joint: 0, inkW: 1.1 }));
    const poly = (pts) => P(pts.map(([u, v]) => F(u, v)), true, 1);
    for (const v of [0.13, 0.86]) { const z = 0.017; s += cut(poly([[1.02, v - z], [0.4, v - z * 0.8], [0.3, v - z * 2.2], [0.24, v], [0.3, v + z * 2.2], [0.4, v + z * 0.8], [1.02, v + z]]), IR, li * 0.8, fill(poly([[1, v - z], [0.4, v - z * 0.8], [0.3, v - z * 2.2], [0.27, v - z], [0.4, v - z * 0.2], [1, v - z * 0.3]]), M.ironL, 0.7)); for (const u of [0.9, 0.66, 0.44]) { const p = F(u, v); s += fill(oval(p[0], p[1], w * 0.011 * (open ? 0.7 : 1)), INK) + fill(oval(p[0] - 1, p[1] - 1.5, w * 0.005), M.ironL); } }
    // the latch: plate, thumb lift, ring
    const lu = (latch[0] - x) / w, lv = (latch[1] - y) / h, q = 0.028 * w, p = F(lu, lv); const sq = open ? Math.abs(Math.cos(th)) * 0.8 + 0.2 : 1;
    s += g(cut("M-1.4-4.5Q0-6 1.4-4.5L1.6 4.5Q0 6-1.6 4.5z", IR, li * 0.8 / q, fill(lens(-0.8, -4, -0.8, 4, 0.25), M.ironL)) + cut("M-6.5-1.1L5-0.8Q6.4 0 5 1L-6.5 1.1z", IR, li * 0.8 / q, fill(quad(-7, -1.1, 6, -0.3), M.ironL, 0.8)) + line("M0 2.6A2.6 2.8 0 1 0 0.1 2.6", INK, 1.5) + line("M0 2.6A2.6 2.8 0 1 0 0.1 2.6", M.ironL, 0.6), p[0], p[1], [q * sq, q]);
    return s + (key ? grit(out, 0.4, 4) : ""); };
  const s = key ? cached(key, () => withIds("lf" + slug(key + JSON.stringify(PC.moodNow())), make)) : make();
  return mv ? g(s, mv[0], mv[1]) : s;
}
function doorFrame(c, d) {
  const [x, y, w, h] = d, li = clamp(w * 0.013, 3.5, 8), f = w * 0.105, W0 = mix(M.wood, M.logD, 0.3), col = [M.woodD, W0, M.woodL];
  const post = (x0, x1, sd) => cut(quad(x0, y - f * 0.2, x1, y + h + 6), W0, li, boards((u, v) => [lerp(x0, x1, u), lerp(y - f * 0.2, y + h, v)], [0, 1], (q) => q, { cols: col, seed: sd, den: 1.3, knots: 1, joint: 0 }));
  return post(x - f, x, 31) + post(x + w, x + w + f, 33) + cut(P([[x - f * 1.5, y - f * 1.35], [x + w + f * 1.5, y - f * 1.45], [x + w + f * 1.45, y], [x - f * 1.45, y]]), W0, li * 1.1, boards((u, v) => [lerp(x - f * 1.5, x + w + f * 1.5, v), lerp(y, y - f * 1.45, u)], [0, 1], (q) => q, { cols: col, seed: 35, den: 1.2, knots: 1, joint: 0 })) + cut(quad(x - f * 0.4, y + h - f * 0.1, x + w + f * 0.4, y + h + f * 0.5), M.wood, li, fill(quad(x - f, y + h - f * 0.1, x + w + f, y + h + f * 0.12), M.woodL));
}
// ---------------------------------------------------------------- the hearth: a' = cm from its corner, b = out from the wall
const HE = { w: 150, d: 140, ledge: 62, top: 138 };
function hearthGeo(c) {
  const sg = c.dir === L ? -1 : 1, LG = c.ledge ?? HE.ledge, org = c.aAt(c.hearth, HE.d) - sg * HE.w, pt = (ap, y, b = HE.d) => c.pt(org + sg * ap, y, b);
  const ring = (y, A = HE.w, Bb = HE.d, r = 42) => { const o = [pt(-150, y, Bb), pt(A - r, y, Bb)]; for (let i = 1; i <= 10; i++) { const a = i / 10 * Math.PI / 2; o.push(pt(A - r + Math.sin(a) * r, y, Bb - r + Math.cos(a) * r)); } o.push(pt(A, y, 0)); return o; };
  const arch = (b, i = 0) => { const p = [pt(8 + i, LG + 5, b), pt(8 + i, 112, b)]; for (let j = 0; j <= 10; j++) { const a = Math.PI * (1 - j / 10); p.push(pt(70 + Math.cos(a) * (62 - i), 112 + Math.sin(a) * (24 - i * 0.5), b)); } p.push(pt(132 - i, LG + 5, b)); return P(p); };
  const v = PP.VIEWS[c.name], wx = v.pot?.[0] ?? v.fireAt?.[0] ?? 60, a0 = Math.abs(((wx - c.px) * (c.D - 82) / c.fx + c.ca) - org), ap = clamp((wx - pt(0, 0, 82)[0]) / (pt(1, 0, 82)[0] - pt(0, 0, 82)[0]), 42, 108), foot = pt(ap, LG + 7, 82), s = c.sAt(82);
  return { LG, pt, ring, arch, sg, ap, foot, s, heart: [foot[0], foot[1] - 17 * s], a0, hole: arch(HE.d), inner: arch(HE.d - 20, 0) };
}
function hearthStill(c, H) {
  const { pt, ring, sg, LG } = H, li = clamp(c.sAt(HE.d) * 0.95, 4.5, 9), MI = c.sun ? mix(mix(M.plas, M.linenS, 0.42), M.curtL, 0.08) : M.plas, LI = mix(MI, M.plasL, c.sun ? 0.5 : 0.35), SH = mix(MI, M.plasD, 0.55), DS = mix(M.plasD, M.logD, 0.25);
  const mass = (y0, y1, r0, r1, sd, tone = 0) => { const lo = ring(y0, ...r0), hi = ring(y1, ...r1), d = P([...lo, ...hi.slice().reverse()]); let inn = ""; for (let i = 1; i < lo.length - 1; i++) { const q = P([lo[i], lo[i + 1], hi[i + 1], hi[i]]), col = i < 3 ? null : i < 7 ? mix(MI, SH, (i - 2) / 4) : mix(SH, DS, (i - 6) / 5); if (col) inn += fill(q, col); } inn += fill(P([lo[lo.length - 2], lo[lo.length - 1], hi[hi.length - 1], hi[hi.length - 2]]), DS);
    let st = "", sl = ""; for (let i = 0; i < 20; i++) { const v = hash(sd + i * 3.1), ap = lerp(-10, 118, hash(sd + i * 1.7)), y = lerp(y0, y1, v), rr = [lerp(r0[0] ?? 150, r1[0] ?? 150, v), lerp(r0[1] ?? 140, r1[1] ?? 140, v)], p = pt(ap * rr[0] / 150, y, rr[1]), z = pt((ap + 8 + 16 * hash(i + sd)) * rr[0] / 150, y + jit(i + sd, 3), rr[1]), m = lens(...p, ...z, 1 + 2.4 * hash(i * 3), jit(i, 5)); if (i % 2) st += m; else sl += m; }
    return cut(d, tone ? mix(MI, SH, tone) : MI, li, inn + fill(sl, LI, 0.6) + fill(st, SH, 0.7) + grit(d, 0.4, sd)); };
  const r = [150, 140], face = [148, 138, 24];
  let s = mass(154, c.ceil + 30, [126, 116, 40], [92, 84, 34], 41, 0.35);
  { // bands on the hood, crocks on its shelf
    s += line(P(ring(c.ceil - 34, 104.5, 96, 36), false), SH, li * 0.8);
    s += mass(138, 156, [150, 140, 42], [158, 148, 46], 47, 0.1); s += fill(P([...ring(156, 158, 148, 46), ...ring(152, 158, 148, 46).reverse()]), LI, 0.9) + fill(P([...ring(142, 152, 142, 43), ...ring(138, 150, 140, 42).reverse()]), SH) + line(P(ring(151.5, 158, 148, 46), false), INK, li * 0.45);
    const S = c.sAt(134), cr = (ap, w, h, col, sd) => { const p = pt(ap, 156, 134); return PR.crock({ x: p[0], y: p[1] + 2, w: w * S * Math.min(1, c.q * 1.25), h: h * S, col, ear: sd !== 2 }); };
    s += cr(66, 15, 19, M.clayD, 2) + cr(86, 14, 21, mix(M.brick, M.woodD, 0.3), 1) + cr(105, 12, 15, M.clay, 2) + cr(44, 16, 22, mix(M.brick, M.woodD, 0.2), 1);
  }
  s += mass(LG, 139, face, face, 43);
  // soot over the mouth
  const so = [pt(18, 112), pt(36, 128), pt(70, 139), pt(104, 129), pt(123, 114), pt(110, 139), pt(92, 152, 148), pt(70, 158, 148), pt(48, 151, 148), pt(30, 139)]; s += fill(C(so), M.soot, 0.3) + fill(C(so.map(([a, b], i) => (i > 4 ? [a, lerp(b, so[2][1], 0.5)] : [a, b]))), M.soot, 0.35);
  // the mouth
  const bk = (ap, y) => pt(ap, y, 22); let br = "", bl = ""; for (let j = 0; j < 12; j++) for (let i = 0; i < 9; i++) { const a0 = 4 + i * 15 + (j % 2) * 7, y0 = LG + 4 + j * 8.4, k = [bk(a0 + 0.8, y0 + 0.8), bk(a0 + 14, y0 + 0.8), bk(a0 + 14, y0 + 7.6), bk(a0 + 0.8, y0 + 7.6)]; if (k[1][0] < -130 || k[0][0] > 1210) continue; if (hash(i * 3 + j * 7) < 0.55) br += P(k); else bl += P(k); }
  const far = P([bk(0, LG + 5), bk(140, LG + 5), bk(140, 150), bk(0, 150)]), jamb = mix(M.brick, M.plasL, 0.35);
  s += cut(H.hole, jamb, li * 1.1, fill(H.inner, INK) + clipTo(H.inner, fill(FR, mix(M.brick, M.soot, 0.6)) + fill(far, mix(M.soot, INK, 0.4)) + fill(br, mix(M.brick, M.soot, 0.35)) + fill(bl, mix(M.brick, M.soot, 0.6)) + fill(P([pt(0, LG + 5, 118), pt(140, LG + 5, 118), bk(140, LG + 5), bk(0, LG + 5)]), mix(M.plasD, M.soot, 0.5)) + fill(P([pt(0, 150, 60), pt(140, 150, 60), pt(140, 122, 60), pt(90, 128, 60), pt(40, 124, 60), pt(0, 118, 60)]), INK, 0.7) + fill(P([bk(-10, 104), bk(20, 112), bk(60, 100), bk(100, 110), bk(150, 102), bk(150, 160), bk(-10, 160)]), INK, 0.45)) + line(H.inner, INK, li * 0.6));
  s += mass(-1, LG - 5, r, r, 53, 0.2) + mass(LG - 6, LG + 5, [155, 146, 44], [157, 148, 45], 57);
  s += fill(P([...ring(LG + 5, 157, 148, 45), ...ring(LG + 5, 146, 136, 40).reverse()]), LI) + line(P(ring(LG + 5, 157, 148, 45), false), INK, li * 0.8);
  // fallen plaster shows brick
  const q0 = pt(118, 26), S = c.sAt(140); s += g(cut("M-9-3C-6-9 4-10 9-6C12 0 8 7 2 8C-4 10-11 4-9-3z", M.brick, li * 0.5 / S, line("M-12-3H13M-12 3H13M-3-10V-3M4-3V3M-5 3V10", mix(M.brick, INK, 0.5), 0.8)), q0[0], q0[1], [S * c.q, S]);
  return s;
}
// ---------------------------------------------------------------- the bench-bed. F(u, y): its front face, u in cm along it
function bed(c) {
  const li = clamp(c.sAt(90) * 0.75, 4.5, 8), front = c.dir === R, bx = front ? 0 : c.aAt(c.bed, 110), F = front ? (u, y) => c.pt(c.aAt(540, 90) + u, y, 90) : (u, y) => c.pt(bx + u * 0.42, y, 110 + u * 0.8), IN = front ? (u, y) => c.pt(c.aAt(540, 90) + u, y, 0) : (u, y) => c.pt(bx + 90 + u * 0.42, y, 110 + u * 0.8);
  const uMax = front ? 200 : Math.min(260, c.D - 150), u0 = front ? -200 : 0, top = 200, q = (a, y0, b, y1, G = F) => P([G(a, y0), G(b, y0), G(b, y1), G(a, y1)], true, 1), blue = M.paintB, bL = M.paintBL, Wd = mix(M.wood, M.woodD, 0.3); let s = "";
  // the dark inside, its log wall, the bedding
  s += cut(q(u0, 40, uMax, top), mix(M.logD, INK, 0.3), li, front ? boards((y, a) => c.pt(a, y, 0), range(50, 210, 24, 71), (t) => lerp(c.aAt(-130), c.aAt(1210), t), { cols: [mix(M.logD, INK, 0.45), mix(M.logD, INK, 0.1), mix(M.logD, M.log, 0.6)], seed: 71, round: 1, den: 0.8, joint: 0.3 }) + fill(q(u0, 160, uMax, 215), INK, 0.35) : fill(q(u0, 66, uMax, 210, IN), mix(M.logD, INK, 0.45)));
  if (front && !(c.quiet > 0.4)) { const p0 = c.pt(c.aAt(540, 40), 62, 40), S = c.sAt(40), pil = (x, w, h, r) => g(cut(`M${-w / 2} 0C${-w * 0.56} ${-h * 0.5} ${-w * 0.5} ${-h} ${-w * 0.36} ${-h * 0.96}C${-w * 0.1} ${-h * 1.1} ${w * 0.2} ${-h * 1.05} ${w * 0.4} ${-h * 0.95}C${w * 0.54} ${-h * 0.9} ${w * 0.56} ${-h * 0.3} ${w * 0.48} 0z`, M.linen, li, fill(`M${-w * 0.6} 0C${-w * 0.2} ${-h * 0.5} ${w * 0.2} ${-h * 0.2} ${w * 0.6} ${-h * 0.6}V${h * 0.2}H${-w * 0.6}z`, M.linenS) + fill(lens(-w * 0.35, -h * 0.75, w * 0.1, -h * 0.9, h * 0.06), M.linenL) + line(`M${-w * 0.3} 4L${-w * 0.36} ${-h * 1.1}M${-w * 0.25} 4L${-w * 0.31} ${-h * 1.1}M${w * 0.34} 4L${w * 0.3} ${-h * 1.1}`, M.hangB, h * 0.03)), x, p0[1] + S * 5, 1, r); s += pil(c.curt[1] - 190, S * 42, S * 25, -4) + pil(c.curt[0] + 150, S * 36, S * 20, 5); }
  // mattress with linen edge and the folded quilt
  { const n = 14, a = [], b = []; for (let i = 0; i <= n; i++) { const u = lerp(u0, uMax, i / n); a.push(F(u, 59 + jit(i * 3, 1.3))); b.push(F(u, 44)); } if (!front) { const p = IN(uMax, 60), z = IN(u0, 60); s += fill(P([...a, p, z]), M.quilt) + fill(P([F(uMax * 0.3, 60), F(uMax, 60), IN(uMax, 60), IN(uMax * 0.45, 60)]), M.quiltS); } else s += cut(P([[-140, F(0, 60)[1] - 30], [1220, F(0, 60)[1] - 34], [1220, F(0, 58)[1] + 10], [-140, F(0, 58)[1] + 10]]), M.quilt, li, line(`M-140 ${rnd(F(0, 60)[1] - 18)}H1220M-140 ${rnd(F(0, 60)[1] - 8)}H1220`, M.quiltS, 5));
    let st = "", fo = ""; for (let i = 0; i < 26; i++) { const u = lerp(u0, uMax, (i + 0.3 + 0.4 * hash(i)) / 26); fo += lens(...F(u, 57), ...F(u + jit(i, 3), 47), clamp(c.sAt(90) * 0.3, 1, 4), 2); } for (const y of [49, 51]) st += P([F(u0, y), F(uMax, y)], false); s += cut(P([...a, ...b.reverse()]), M.linen, li, fill(P([F(u0, 50), F(uMax, 50.5), F(uMax, 40), F(u0, 40)]), M.linenS) + fill(fo, M.linenS) + line(st, M.hangB, c.sAt(90) * 0.45)); }
  // the painted chest
  s += cut(q(u0, 0, uMax, 46), blue, li, fill(q(u0, 0, uMax, 6), mix(blue, INK, 0.5)) + fill(q(u0, 40, uMax, 46), mix(blue, bL, 0.5)) + line(P([F(u0, 40), F(uMax, 40)], false) + P([F(u0, 6), F(uMax, 6)], false), INK, li * 0.6));
  const pw = 46; for (let u = front ? -138 - pw / 2 : 9; u + 4 < uMax; u += pw) { const e = Math.min(u + pw - 6, uMax); if (F(u, 20)[0] > 1230 || F(e, 20)[0] < -140) continue; const gd = mix(M.hang, M.clayD, 0.35); s += cut(q(u, 9, e, 37), gd, li * 0.8, onPlane(F, (u + e) / 2, 11, PR.flower({ h: 25, w: 1.15, fl: M.hangR, fl2: M.hangL, st: M.hangG, lf: M.hangB }) + PR.flower({ x: -15, h: 13, fl: M.hangB, fl2: M.hangL, buds: 0 }) + PR.flower({ x: 15, h: 13, fl: M.hangB, fl2: M.hangL, buds: 0 })) + fill(q(u, 9, e, 11), M.clayD, 0.6)) + line(q(u - 1.4, 7.6, e + 1.4, 38.4), bL, li * 0.4); }
  // curtains: dull wine, hanging folds, small light flowers
  const curtain = (a0t, a1t, a0b, a1b, sd) => { const n = 7, y0 = 48, y1 = 198, eL = [], eR = []; for (let i = 0; i <= 10; i++) { const v = i / 10, k = v < 0.62 ? Math.sin(v / 0.62 * Math.PI / 2) : 1; eL.push(F(lerp(a0t, a0b, k), lerp(y1, y0, v))); eR.push(F(lerp(a1t, a1b, k) + jit(sd + i, 0.5), lerp(y1, y0, v))); }
    const at = (p, v) => { const i = Math.min(9, Math.floor(v * 10)), f = v * 10 - i, l = [lerp(eL[i][0], eL[i + 1][0], f), lerp(eL[i][1], eL[i + 1][1], f)], r = [lerp(eR[i][0], eR[i + 1][0], f), lerp(eR[i][1], eR[i + 1][1], f)]; return [lerp(l[0], r[0], p), lerp(l[1], r[1], p)]; }; let dk = "", lt = "", fl = "", W = Math.abs(eL[0][0] - eR[0][0]);
    for (let i = 0; i < n; i++) { const p = (i + 0.35 + 0.3 * hash(sd + i)) / n, w = 0.32 / n, a = [], b = []; for (let j = 0; j <= 8; j++) { const v = j / 8; a.push(at(p - w * (0.35 + 0.65 * v) + jit(sd + i * 9 + j, 0.008), v)); b.push(at(p + w * (0.25 + 0.4 * v), v)); } dk += C([...a, ...b.reverse()], true, 0.9); lt += lens(...at(p - 0.55 / n, 0.03), ...at(p - 0.6 / n, 0.5 + 0.4 * hash(i + sd)), clamp(W * 0.01, 1, 5), 3); }
    const S = c.sAt(90) * 1.3; for (let i = 0; i < 16; i++) { const o = at((i * 0.37 + 0.12) % 1, (i + 0.5) / 16); fl += lens(o[0], o[1] + S * 2, o[0], o[1] - S * 2, S * 0.7) + lens(o[0], o[1] + S, o[0] - S * 2, o[1] - S, S * 0.5, 1) + lens(o[0], o[1] + S, o[0] + S * 2, o[1] - S, S * 0.5, -1); }
    return cut(C([...eL, ...eR.slice().reverse()], true, 0.6), M.curt, li, fill(fl, M.curtL, 0.8) + fill(dk, M.curtD, 0.9) + fill(lt, M.curtL, 0.8)); };
  if (front) { const a = (X) => (X - 540) * (c.D - 90) / c.fx; if (c.curt[0] > 0) s += curtain(a(-190), a(c.curt[0] + 70), a(-190), a(c.curt[0]), 5); s += curtain(a(c.curt[1] - 80), a(1290), a(c.curt[1]), a(1290), 9); } else s += curtain(4, 52, 4, 34, 5);
  // cornice with a cut edge, post
  const sc = []; const n = front ? 26 : 15; for (let i = 0; i <= n; i++) { const u = lerp(u0, uMax, i / n); sc.push(F(u, 193)); if (i < n) sc.push(F(lerp(u0, uMax, (i + 0.5) / n), 187)); } s += cut(P([...sc, F(uMax, 200), F(u0, 200)], true, 1), blue, li * 0.8, "") + cut(q(u0 - (front ? 0 : 4), 197, uMax, 214), Wd, li, boards((y, u) => F(u, y), [197, 214], (t) => lerp(u0, uMax, t), { cols: [M.woodD, Wd, M.woodL], seed: 81, joint: 0, knots: 0.6 }) + line(P([F(u0, 202), F(uMax, 202)], false), INK, li * 0.5));
  if (!front) s += cut(q(-2, 0, 9, 206), Wd, li, boards(F, [-2, 9], (t) => lerp(206, 0, t), { cols: [M.woodD, Wd, M.woodL], seed: 83, joint: 0, knots: 1, den: 1.5 })) + cut(q(-4, 204, 11, 212), M.wood, li);
  return { s, seat: F(front ? 0 : 60, 59)[1], x0: front ? c.curt[0] : c.bed };
}
// ---------------------------------------------------------------- walls, ceiling, floor
function shell(c, H) {
  const w0 = c.aAt(-130), w1 = c.aAt(1210), den = (c.quiet > 0.2 ? 0.45 : 1) * (c.den ?? 1); let s = "";
  const log = [mix(M.logD, INK, 0.25), mix(M.log, M.logD, 0.62), mix(M.log, M.logL, 0.3)], Fl = (y, a) => c.pt(a, y), lin = (t) => lerp(w0, w1, t);
  if (c.dir === B) { const yT = c.pt(0, c.ceil)[1], y1 = c.pt(0, 68)[1]; s += plaster(quad(-130, yT - 5, 1210, y1 + 10), [-130, Math.max(-130, yT), 1210, y1], 17, den) + boards(Fl, [0, 22, 45, 69], lin, { cols: log, seed: 11, round: 1, den, joint: 0.4 }) + boards(Fl, [c.ceil - 26, c.ceil + 2], lin, { cols: log, seed: 14, round: 1, den, joint: 0 }) + line(P([c.pt(w0, 69), c.pt(w1, 69)], false) + P([c.pt(w0, c.ceil - 26), c.pt(w1, c.ceil - 26)], false), INK, clamp(c.s * 0.9, 3.5, 8)) + fill(P([c.pt(w0, c.ceil - 26), c.pt(w1, c.ceil - 26), c.pt(w1, c.ceil - 38), c.pt(lerp(w0, w1, 0.4), c.ceil - 36), c.pt(w0, c.ceil - 39)]), mix(M.logD, INK, 0.3), 0.55); }
  else s += boards(Fl, range(0, c.ceil + 2, 24, 12, 0.08), lin, { cols: log, seed: 12, round: 1, den, joint: 0.35 }) + grit(FR, 0.4, 9);
  const hx = c.hang; if (hx && !c.quiet) { const [t0, t1] = c.hangY ?? [186, 132], a = c.pt(0, t0)[1], b = c.pt(0, t1)[1]; s += PR.hanging({ x: hx[0], y: a, w: hx[1] - hx[0], h: b - a }); }
  return s;
}
function ceiling(c) {
  const y = c.ceil, b1 = clamp(c.bCeil, 0, c.D - 30); if (c.pt(0, y)[1] < -120 && b1 < 5) return { s: "", d: "" }; const w0 = c.aAt(-130), w1 = c.aAt(1210), Y0 = c.pt(0, y)[1], d = quad(-130, -130, 1210, Y0 + 2), cols = [mix(M.woodD, INK, 0.45), mix(M.woodD, INK, 0.15), M.woodD], li = clamp(c.s, 4, 8); let s = fill(d, cols[1]);
  s += boards((b, a) => c.pt(a, y, b), (() => { const o = []; for (let i = 0; i <= 9; i++) o.push(deep(c.D, 0, Math.max(10, b1))(i / 9)); return o; })(), (t) => lerp(w0, w1, t), { cols, seed: 61, den: 0.28, knots: 0.3, joint: 0.5 });
  const beam = (Q0, Q1, S0, S1, sd) => { const low = P([...Q0, ...Q1.slice().reverse()]), W = mix(M.wood, M.woodD, 0.35); return (S0 ? cut(P([...S0, ...S1.slice().reverse()]), mix(M.woodD, INK, 0.25), li) : "") + cut(low, W, li, boards((u, v) => { const a = [lerp(Q0[0][0], Q0[1][0], v), lerp(Q0[0][1], Q0[1][1], v)], b = [lerp(Q1[0][0], Q1[1][0], v), lerp(Q1[0][1], Q1[1][1], v)]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; }, [0, 1], (t) => t, { cols: [M.woodD, W, mix(M.wood, M.woodL, 0.5)], seed: sd, joint: 0, knots: 1, den: 0.6 })); };
  if (c.dir === B) { const near = Math.max(12, b1 + 30), nb = Math.min(near, c.D - 25), L2 = []; for (let i = -6; i < 14; i++) L2.push(i * 82 + 24); L2.sort((a, b) => Math.abs(b - c.ca) - Math.abs(a - c.ca)); for (const a of L2) { const x = c.pt(a, y, 0)[0]; if (x < -260 || x > 1340) continue; const yb = y - 15, sd = a > c.ca ? a - 9 : a + 9, xs = a > c.ca ? a + 9 : a - 9; s += beam([c.pt(a - 9, yb, 0), c.pt(a - 9, yb, nb)], [c.pt(a + 9, yb, 0), c.pt(a + 9, yb, nb)], [c.pt(sd, y, 0), c.pt(sd, y, nb)], [c.pt(sd, yb, 0), c.pt(sd, yb, nb)], 90 + Math.abs(a)); } }
  else for (const b of [0, 70, 150, 240, 330]) { if (b + 16 > c.D - 40) continue; const Y1 = c.pt(0, y - 15, b + 16)[1]; if (Y1 < -130) break; s = s + beam([c.pt(w0, y - 15, b), c.pt(w1, y - 15, b)].map((p, i) => [i ? 1215 : -135, p[1]]), [0, 1].map((i) => [i ? 1215 : -135, c.pt(0, y - 15, b + 16)[1]]), [0, 1].map((i) => [i ? 1215 : -135, c.pt(0, y - 15, b + 16)[1]]), [0, 1].map((i) => [i ? 1215 : -135, c.pt(0, y, b + 16)[1]]), 95 + b); }
  return { s, d };
}
function floorOf(c) {
  const b1 = Math.min(c.D - 8, c.bFloor), den = (c.quiet > 0.2 ? 0.5 : 1) * (c.den ?? 1); if (c.fl > 2060) return ""; const cols = [M.floorD, mix(M.floor, E.flameO, 0.08), M.floorL], d = quad(-130, c.fl, 1210, 2050); let s;
  if (c.dir === B) { const lim = Math.max(...[-140, 1220].map((X) => Math.abs(c.aAt(X, 0) - c.ca))), us = [], ST = c.name === "HAIR" ? 17 : 32; for (let a = -Math.ceil(lim / ST) * ST; a <= lim + ST; a += ST) us.push(c.ca + 7 + a + jit(a * 1.3, 3)); s = boards((u, b) => c.pt(u, 0, b), us, deep(c.D, 0, b1), { cols, seed: 51, den: (c.name === "HAIR" ? 3 : 1.25) * den, joint: c.name === "HAIR" ? 0 : 0.75, knots: c.name === "HAIR" ? 0 : 0.6 }); }
  else { const n = 10, bs = [0]; while (bs[bs.length - 1] < b1 && bs.length < 26) bs.push(bs[bs.length - 1] + 26 + jit(bs.length, 3)); s = boards((b, a) => c.pt(a, 0, Math.min(b, c.D - 12)), bs, (t) => lerp(c.aAt(-160), c.aAt(1240), t), { cols, seed: 52, den: 0.85 * den, joint: 0.7, knots: 0.7 }); }
  return clipTo(d, fill(d, M.floor) + s + grit(d, 0.45, 6) + fill(`M-130 ${rnd(c.fl)}H1210V${rnd(c.fl + c.s * 2.4)}Q540 ${rnd(c.fl + c.s * 4)}-130 ${rnd(c.fl + c.s * 2.6)}z`, INK, 0.4)) + fill(brush([[-130, c.fl], [200, c.fl + 1], [600, c.fl - 1], [900, c.fl + 1], [1210, c.fl]], clamp(c.s * 1.4, 5, 11), { seed: 3, ends: 1 }), INK);
}
// ---------------------------------------------------------------- light
const cold = () => { const { a, b, u } = PC.moodNow(), T = { yard: "#6468c4", warm: "#5c5c80", uneasy: "#3e7482", cold: "#4c568a", ember: "#5a5090", bed: "#34508c", morning: "#8088b8" }; return mix(T[a] ?? T.uneasy, T[b] ?? T.uneasy, u); };
const rad = (x, y, r, col, st, bl, ry = 1) => { const i = nid(); return `<radialGradient id="${i}" gradientUnits="userSpaceOnUse" cx="${Math.round(x)}" cy="${Math.round(y)}" r="${Math.round(r)}"${ry === 1 ? "" : ` gradientTransform="translate(0 ${rnd(y * (1 - ry))}) scale(1 ${ry})"`}>${st.map(([o, a]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${Math.round(clamp(a) * 1000) / 1000}"/>`).join("")}</radialGradient><rect x="-130" y="-130" width="1340" height="2180" fill="url(#${i})" style="mix-blend-mode:${bl}"/>`; };
function roomLight(c, at, F, fk, kd, kw = kd) { // kd = how dark the corners, kw = how strong the fire
  const [x, y] = at, r = lerp(950, 1800, Math.pow(F, 0.6)) * (c.quiet ? 1.05 : 1), dk = lerp(0.9, 0.66, Math.pow(F, 0.6)) * kd, w = fk * kw, f = Math.pow(F, 0.32), am = mix(E.pool, E.flameO, 0.55);
  return rad(x, y, r, cold(), [[0, 0], [0.28, dk * 0.05], [0.52, dk * 0.38], [0.8, dk * 0.85], [1, dk]], "multiply") + rad(x, y, r * 1.02, am, [[0, lerp(0.95, 0.8, F) * w * f], [0.3, lerp(0.74, 0.5, F) * w * f], [0.6, lerp(0.42, 0.22, F) * w * f], [0.85, 0.06 * w * f], [1, 0]], "overlay") + rad(x, y, r * 0.74, E.flameO, [[0, 0.36 * w * f], [0.3, 0.13 * w * f], [0.6, 0.03 * w * f], [1, 0]], "screen");
}
// the light that falls out of the hearth onto the floor, hard edges along the boards
function floorLight(c, H, F, fk) {
  const o = c.dir === B ? [H.pt(18, 0, 150), H.pt(128, 0, 150)] : [H.pt(126, 0, 156), H.pt(10, 0, 156)], x0 = Math.min(o[0][0], o[1][0]), x1 = Math.max(o[0][0], o[1][0]), y0 = o[0][1], len = lerp(90, 760, F), Y = Math.min(2050, y0 + len), sp = lerp(60, 520, F), sl = c.dir === B ? 1 : -1, L2 = [], n = 10;
  for (let i = 0; i <= n; i++) { const v = i / n; L2.push([lerp(x0 - (sl < 0 ? sp : 60), x1 + (sl > 0 ? sp : 60), v), y0 + len * (0.55 + 0.5 * hash(i * 3.7)) * (0.5 + 0.7 * Math.sin(Math.PI * clamp(v, 0.12, 0.95)))]); } const d = P([[x0, y0], ...L2, [x1, y0]]); let st = ""; for (let i = 0; i < 16; i++) { const v = hash(i * 2.3), px = lerp(x0, x1 + sl * sp * 0.6, hash(i * 5.7)), py = y0 + len * v * 0.8; st += lens(px, py, px + 60 + 90 * hash(i), py + jit(i, 4), 2 + 3 * hash(i * 9)); }
  return clipTo(quad(-130, y0 - 4, 1210, 2050), fill(d, E.pool, 0.34 * fk * Math.pow(F, 0.6), "soft-light") + fill(P([[x0 + 10, y0], ...L2.map(([a, b]) => [lerp((x0 + x1) / 2, a, 0.72), y0 + (b - y0) * 0.55]), [x1 - 10, y0]]), E.pool, 0.2 * fk * F, "screen") + fill(st, E.flame, 0.35 * fk * F, "screen"));
}
// ---------------------------------------------------------------- the quiet grounds
function ground(name, o) {
  const F = o.fire, t = o.t, fk = o.flick, v = PP.VIEWS[name]; let back = "", mid = "", light = "", fx = v.fireAt ?? [100, 1300], at = {};
  const bricks = (seed, S) => { let a = "", b = "", d = ""; for (let j = -1; j < 1920 / S + 2; j++) for (let i = -1; i < 1080 / S / 2.2 + 2; i++) { const x = i * S * 2.2 + (j % 2) * S * 1.1 - 100, y = j * S - 60, q = P([[x + 4 + jit(i + j * 9, 3), y + 5], [x + S * 2.2 - 5, y + 4 + jit(i * 3 + j, 4)], [x + S * 2.2 - 6 + jit(i + j, 3), y + S - 5], [x + 5, y + S - 4 + jit(i * 7 + j, 4)]]), h = hash(seed + i * 3.1 + j * 7.7); if (h < 0.4) a += q; else if (h < 0.75) b += q; else d += q; } return fill(FR, mix(M.soot, INK, 0.55)) + fill(a, mix(M.brick, M.soot, 0.45)) + fill(b, mix(M.brick, M.soot, 0.6)) + fill(d, mix(M.brick, M.soot, 0.75)) + grit(FR, 0.6, seed); };
  if (name === "HAIR") {
    const c = camera({ name, dir: B, s: 13, q: 0.95, hor: 1040, fl: 1196, D: 220, at: [285, 900], ceil: 250 }), fl = v.floor, gp = v.gap;
    back = cached("g|HAIR", () => withIds("gh" + slug(JSON.stringify(PC.moodNow())), () => { const wall = boards((y, a) => c.pt(a, y), [0, 24, 48, 72, 96, 120], (q) => lerp(c.aAt(-130), c.aAt(1210), q), { cols: [mix(M.logD, INK, 0.5), mix(M.logD, INK, 0.25), mix(M.logD, M.log, 0.4)], seed: 12, round: 1, den: 0.6 }); return wall + fill(quad(-130, -130, 1210, 1200), INK, 0.35) + floorOf(c); }));
    back += roomLight(c, fx, Math.max(F, 0.3), fk, 1) + glow(140, 1010, 460, 330, E.flameO, 0.5 * fk * Math.pow(F, 0.5));
    // the line of light, and how it spills over the boards towards us
    mid = fill(`M-130 ${fl - 5}Q540 ${fl - 11} 1210 ${fl - 3}V${fl + gp}Q540 ${fl + gp + 9}-130 ${fl + gp + 2}z`, E.flame, 0.9 * fk) + fill(`M-130 ${fl}Q480 ${fl - 5} 1100 ${fl + 3}V${fl + gp * 0.55}Q480 ${fl + gp * 0.7}-130 ${fl + gp * 0.6}z`, E.flameL, 0.95 * fk) + clipTo(quad(-130, fl, 1210, 2050), glow(420, fl + 10, 900, 330, E.pool, 0.75 * fk) + fill((() => { let d = ""; for (let i = 0; i < 15; i++) { const x = -60 + i * 82 + jit(i, 20), l = 90 + 170 * hash(i * 3.1); d += `M${rnd(x)} ${fl + gp}L${rnd(x + 34)} ${fl + gp}L${rnd(540 + (x + 30 - 540) * (1 + l / 300))} ${rnd(fl + gp + l)}L${rnd(540 + (x + 12 - 540) * (1 + l / 300))} ${rnd(fl + gp + l * 0.94)}z`; } return d; })(), E.flame, 0.22 * fk, "screen"));
    light = PR.dust({ x: 500, y: fl - 160, w: 900, h: 150, u: 0.2 + 0.5 * noise(t * 0.7, 4), n: 18, col: E.flame });
  } else {
    const S = { HANDS13: 92, WRIST: 104, LASH: 150 }[name] ?? 100, dim = name === "LASH" ? 0.72 : name === "HANDS13" ? 0.35 : 0.2;
    back = cached("g|" + name, () => withIds("gb" + name + slug(JSON.stringify(PC.moodNow())), () => bricks(3, S) + fill(FR, INK, dim))) + glow(fx[0], fx[1], 900, 1000, E.flameO, (name === "LASH" ? 0.3 : 0.6) * fk * Math.pow(F, 0.5));
    if (name !== "LASH") back += PR.flames({ x: fx[0] + (name === "WRIST" ? 160 : 60), y: name === "WRIST" ? 1880 : 2010, w: name === "WRIST" ? 1150 : 900, h: name === "WRIST" ? 1500 : 900, t: t * 0.9, fire: Math.max(F, name === "WRIST" ? 0.6 : F), logs: true, seed: 4 }) + PR.embers({ x: fx[0] + 200, y: 1700, w: 700, h: 1200, t, n: 14, a: 0.9 });
    back += roomLight({ quiet: 1 }, fx, Math.max(F, 0.45), fk, 0.85); if (name === "HANDS13") { const [x, y, w] = v.pot, pt = PR.pot({ x, y, w, hot: Math.pow(F, 0.6), e: 0.26 }); back += pt.back; mid = pt.front; at = { pot: { x, y, w } }; } if (name === "HANDS13") light = PR.steam({ x: 540, y: 1480, w: 760, h: 1100, t, a: 0.32, n: 6 }); light += rad(fx[0], fx[1], 1300, E.pool, [[0, 0.3 * fk], [0.5, 0.1 * fk], [1, 0]], "soft-light");
  }
  return { back, mid, front: "", light, at: { ...at, fire: fx, floor: v.floor, feet: () => 2300 } };
}
// ---------------------------------------------------------------- THE ROOM
export function room(view, o = {}) {
  const pv = PP.VIEWS[view]; if (!pv) throw new Error(`kitchen: no view "${view}"`); const t = o.t ?? 0, m = PC.moodNow(), SF = (q) => PP.STATE.fire[q] ?? 0.8, F = clamp(o.fire ?? lerp(SF(m.a), SF(m.b), m.u), 0, 1.1), fk = (o.flick ?? 1) * (0.93 + 0.14 * noise(t * 5.3, 7) - 0.05 * noise(t * 11.7, 9));
  if (!VW[view]) return ground(view, { ...o, t, fire: F, flick: fk });
  const c = camera({ ...VW[view], name: view }), H = c.hearth !== undefined ? hearthGeo(c) : null, isDoor = !!pv.door && pv.set === "room", hasDoor = c.dir === B && !c.noDoor && c.pt(DOOR.a0, 0)[0] < 1150, at = { wall: c.fl, feet: (k, head = 24) => c.hor + c.cy * k / head, pt: c.pt };
  const open = clamp(o.doorOpen ?? (["OPEN", "COMEIN", "SKIP"].includes(view) ? 1 : 0)), shut = ["LEAN", "BEHIND", "SHUT"].includes(view), jam = o.jam ?? (shut ? 1 : 0), blt = o.bolt ?? (shut ? 1 : 0), KEY = `${view}|`, id = (p) => p + slug(KEY + JSON.stringify(m));
  // the things on the wall
  const dp = c.pt(DOOR.a0, DOOR.h), dq = c.pt(DOOR.a1, 0), d = [dp[0], dp[1], dq[0] - dp[0], dq[1] - dp[1]], latch = pv.latch ?? c.pt(389, 101), wa = c.dir === B ? [285, 350] : c.dir === L ? [150, 215] : null, wp = wa && c.pt(wa[0], 170), wq = wa && c.pt(wa[1], 95), W = wp && !c.noWin && wq[0] > -100 && wp[0] < 1180 ? [wp[0], wp[1], wq[0] - wp[0], wq[1] - wp[1]] : null;
  const A = cached("A" + KEY, () => withIds(id("ra"), () => shell(c, H) + (W ? windowBack(...W, { sun: c.sun }) : ""))), roof = cached("C" + KEY, () => withIds(id("rc"), () => ceiling(c)));
  let back = A; if (W && !c.sun) back += clipTo(quad(W[0], W[1], W[0] + W[2], W[1] + W[3]), flakes(W[0], W[1], W[0] + W[2], W[1] + W[3], t, Math.round(clamp(W[2] / 12, 10, 26)), 5, 46, 9, clamp(W[2] / 260, 0.55, 1.3))); if (W) { back += cached("W" + KEY, () => withIds(id("rw"), () => windowBars(...W, { sun: c.sun }))); at.window = W; }
  // knocks
  let kn = o.knock ?? 0, puffs = []; for (const k0 of o.knocks ?? []) { const q = t - k0; if (q >= 0 && q < 0.35) kn = Math.max(kn, Math.exp(-q * 13)); if (q >= 0 && q < 1.4) puffs.push([q / 1.4, k0]); } if (o.knock > 0 && !o.knocks) puffs.push([clamp(0.15 + 0.5 * (1 - o.knock), 0.01, 0.99), 1]); const mv = kn > 0.01 ? [kn * 7, -kn * 4] : null; let mid = "", front = "", light = "";
  if (hasDoor) {
    if (open > 0.001) back += doorScene(c, d, t); if (open <= 0.001) back += doorLeaf(c, d, 0, o, latch, mv);
    back += cached("D" + KEY, () => withIds(id("rd"), () => doorFrame(c, d))); if (open > 0.001) back += doorLeaf(c, d, open, o, latch, null);
    if (c.frieze !== false && isDoor) { const f0 = c.pt(DOOR.a0 - 20, DOOR.h + 58), f1 = c.pt(DOOR.a1 + 14, DOOR.h + 20); if (f1[1] > 40 && c.frieze) back += cached("F" + KEY, () => withIds(id("rf"), () => PR.frieze({ x: f0[0], y: f0[1], w: f1[0] - f0[0], h: f1[1] - f0[1] }))); }
    at.door = d; at.latch = latch; const bv = pv.bolt ?? [...c.pt(414, 122), 62 * c.s * c.q]; at.bolt = { x: bv[0], y: bv[1], w: bv[2] }; at.boltKnob = PR.boltKnob({ x: bv[0], y: bv[1], w: bv[2], u: blt }); if (open <= 0.001 && view !== "LATCH" && view !== "PULL") back += g(PR.bolt({ x: bv[0], y: bv[1], w: bv[2], u: blt }), mv?.[0] ?? 0, mv?.[1] ?? 0);
    for (const [u, sd] of puffs) back += PR.dust({ x: d[0] + d[2] * 0.5, y: d[1] + 6, w: d[2] * 0.95, h: d[3] * 0.7, u, n: 34, seed: sd * 7 }) + PR.dust({ x: d[0] + d[2] * 0.41, y: d[1] + d[3] * 0.1, w: 14, h: d[3] * 0.6, u, n: 14, seed: sd * 3 + 1 }) + PR.dust({ x: d[0] + d[2] * 0.79, y: d[1] + d[3] * 0.2, w: 14, h: d[3] * 0.6, u, n: 12, seed: sd * 5 + 2 });
  }
  back += roof.s;
  if (o.shadows?.length) back += clipTo(quad(-130, -130, 1210, c.fl), `<g opacity="${o.shadowA ?? 0.62}" style="mix-blend-mode:multiply" fill="#1c1026">${o.shadows.join("")}</g>`);
  back += cached("B" + KEY, () => withIds(id("rb"), () => floorOf(c) + (c.rug ? rug(c) : "")));
  // embers, snow and snow light on the floor
  if (open > 0.02 && hasDoor) back += fill(P([[d[0] + 8, d[1] + d[3] + 6], [d[0] + d[2] - 8, d[1] + d[3] + 6], [d[0] + d[2] + 70, 2050], [d[0] - 150, 2050]]), M.snow, 0.32 * open, "screen") + fill(C([[d[0], d[1] + d[3] + 2], [d[0] + d[2] * 0.3, d[1] + d[3] - 12], [d[0] + d[2] * 0.7, d[1] + d[3] - 8], [d[0] + d[2], d[1] + d[3] + 2], [d[0] + d[2] * 0.8, d[1] + d[3] + 34], [d[0] + d[2] * 0.45, d[1] + d[3] + 22], [d[0] + d[2] * 0.15, d[1] + d[3] + 40]]), E.flake, 0.9 * open);
  let fire = pv.fireAt ?? (isDoor ? [-60, 1350] : [40, 1100]);
  if (c.bed !== undefined || c.dir === R) { const bd = cached("E" + KEY, () => withIds(id("re"), () => bed(c))); back += bd.s; at.bed = { seat: bd.seat, x0: bd.x0 }; }
  if (H) {
    back += cached("H" + KEY, () => withIds(id("rh"), () => hearthStill(c, H) + (c.quiet ? "" : (() => { const p = H.pt(c.dir === B ? 164 : 160, 0, 118), S = c.sAt(118); return PR.shoes({ x: p[0] + H.sg * 9 * S * c.q, y: p[1] + 4, w: 22 * S * Math.min(1, c.q * 1.2) }); })())));
    if (c.dir === B || c.sun || view === "JAW" || view === "FLAMES") fire = H.heart; const S = H.s, pw = S * 40 * Math.min(1, c.q * 1.2), pp = pv.pot ? { x: pv.pot[0], y: pv.pot[1], w: pv.pot[2] } : { x: H.foot[0], y: H.pt(H.ap, 111, 82)[1], w: pw }, hasPot = o.pot !== false && view !== "FLAMES" && !c.quiet, fp = [H.foot[0], H.foot[1]];
    back += floorLight(c, H, F, fk); let ins = glow(fp[0], fp[1] - 20 * S, 95 * S, 75 * S, E.flameO, 0.95 * fk * Math.pow(F, 0.55)) + glow(fp[0], fp[1] - 14 * S, 55 * S, 45 * S, E.flame, 0.75 * fk * Math.pow(F, 0.8)); const pt = hasPot ? PR.pot({ ...pp, chain: Math.max(20, 60 * S), hot: Math.pow(F, 0.6) }) : null;
    ins += PR.flames({ x: fp[0], y: fp[1] + 3 * S, w: 68 * S * Math.min(1, c.q * 1.25), h: 56 * S, t, fire: F, seed: 3 }) + PR.embers({ x: fp[0], y: fp[1] - 16 * S, w: 50 * S, h: 55 * S, t, n: 8, a: 0.8 * F + 0.2 });
    if (hasPot) { ins += `<g>${pt.back}</g>` + (pv.pot ? "" : pt.front); at.pot = { ...pp }; } back += clipTo(H.hole, ins) + line(H.hole, E.rimFire, clamp(S * 0.5, 2, 5), 0.8 * fk * Math.pow(F, 0.7)); if (hasPot) { if (pv.pot) back += clipTo(quad(-130, pp.y - pp.w * 0.3, 1210, 2050), PR.pot({ ...pp, chain: 0, hot: Math.pow(F, 0.6) }).back); if (pv.pot) mid += pt.front + PR.flames({ x: pp.x + pp.w * 0.06, y: pp.y + pp.w * 0.86, w: pp.w * 0.95, h: pp.w * 0.36, t: t + 5, fire: F * 0.9, logs: false, seed: 9 }); if ((o.steam ?? 0.8) > 0) mid += PR.steam({ x: pp.x, y: pp.y, w: pp.w * 0.8, h: pp.w * 1.5, t, a: 0.42 * (o.steam ?? 0.8) }); }
  }
  at.fire = fire; back += c.sun ? roomLight(c, fire, F, fk, 0.7, 0.3) : roomLight(c, fire, F, fk, c.dir === R && F < 0.3 ? 0.72 : 1, 1);
  if (c.quiet) back += fill(FR, mix(cold(), INK, 0.35), c.quiet * 0.4, "multiply");
  if (c.sun) { const k = o.sun ?? 1, s = sunIn(c, W, H); back += op(s.back, k); light += op(s.light, k); }
  // things people sit on or stand behind
  const px = (y) => (y - c.hor) / 1; // px under the eye line
  if (c.chair) { const [x, y, w] = pv.chair, ch = PR.chair({ x, y, w, h: 45 * px(y) / (c.cy - 45) }); mid += ch.back; front += ch.front; at.chair = { x, y, w }; }
  if (c.stool) { const p = view === "JAW" ? [pv.who.girl.x, pv.stool, 300] : [pv.who.elsa.x, c.hor + (c.cy - 45) * pv.who.elsa.k / 25, 330]; mid += PR.stool({ x: p[0], y: p[1], w: p[2], h: 45 * px(p[1]) / (c.cy - 45) }); at.stool = { x: p[0], y: p[1], w: p[2] }; }
  if (c.table) { const [x, y, w] = pv.table ?? [1010, 1640, 640], tb = PR.table({ x, y, w, h: 72 * px(y) / Math.max(12, c.cy - 72), things: c.sun ? "morning" : view === "BEHIND" ? "candle" : "all", flick: fk * 0.95, t }); if (c.table === "front") { front += tb.back + tb.front; light += tb.light; } else { mid += (c.sun ? benchFleece(x + 40, y + 210, 300) : "") + tb.back + tb.front + tb.light; } at.table = tb.at; }
  if (jam > 0 && hasDoor) { const [x, y, w] = pv.chair && !c.chair ? pv.chair : [c.pt(425, 0)[0], c.pt(0, 34)[1], 80 * c.s * c.q]; mid += g(PR.chairJam({ x, y, w, u: jam }), kn * 5, -kn * 5); }
  if (c.gap) { const y = pv.floor, gp = pv.gap; mid += glow(330, y - 6, 640, 120, E.pool, 0.85 * fk) + fill(`M-130 ${y - gp * 0.7}Q300 ${y - gp * 1.15} 800 ${y - gp * 0.35}Q860 ${y} 790 ${y + 4}Q300 ${y + 16}-130 ${y + 8}z`, E.flame, 0.5 * fk, "screen") + fill(`M-130 ${y - gp * 0.4}Q240 ${y - gp * 0.75} 690 ${y - gp * 0.2}Q240 ${y + 4}-130 ${y + 1}z`, E.flameL, 0.85 * fk); }
  if (c.quilt && o.quilt !== false) front += cached("Q" + KEY, () => withIds(id("rq"), () => quiltFront(pv.quilt)));
  if (open > 0.05 && hasDoor) front += op(clipTo(quad(d[0] - 330, -130, d[0] + d[2] + 200, 2050), flakes(d[0] - 330, 100, d[0] + d[2] + 200, 2050, t, 20, 91, 210, -70, 2.1)), open);
  light = rad(fire[0], fire[1], lerp(900, 1700, F), cold(), [[0, 0], [0.4, 0], [1, c.sun ? 0.04 : lerp(0.34, 0.2, F)]], "multiply") + rad(fire[0], fire[1], lerp(700, 1250, F), E.pool, [[0, 0.42 * fk * Math.pow(F, 0.5)], [0.5, 0.14 * fk * Math.pow(F, 0.6)], [1, 0]], "soft-light") + light;
  return { back, mid, front, light, at };
}
function rug(c) { const F = (a, b) => c.pt(a, 0, b), a0 = c.aAt(-160, 330), a1 = c.aAt(400, 330), b0 = 250, b1 = 455, li = 6; let s = "", N2 = 22; for (let i = 0; i < N2; i++) { const v0 = lerp(b0, b1, i / N2), v1 = lerp(b0, b1, (i + 1) / N2), col = [M.rug, M.hangB, M.rugL, M.rugD, M.hangR, M.rug, M.rugL][i % 7]; s += fill(P([F(a0, v0), F(a1, v0), F(a1, v1), F(a0, v1)]), mix(col, INK, 0.08)); let w = ""; for (let j = 0; j < 11; j++) { const a = lerp(a0, a1, (j + (i % 2) * 0.5) / 11), p = F(a, lerp(v0, v1, 0.5)); w += lens(p[0] - 9, p[1], p[0] + 9, p[1], 2.2, 2); } s += fill(w, i % 3 ? M.rugD : M.rugL, 0.55); } let fr = ""; for (let i = 0; i < 26; i++) { const p = F(a1, lerp(b0, b1, (i + 0.5) / 26)); fr += lens(p[0] - 2, p[1], p[0] + 16 + jit(i, 4), p[1] + jit(i, 4), 2.4); } return line(fr, INK, 2) + fill(fr, M.rugL) + cut(P([F(a0, b0), F(a1, b0), F(a1, b1), F(a0, b1)]), M.rug, li, s); }
function benchFleece(x, y, w) { const s = cut(P([[-w / 2, 0], [w / 2, -8], [w / 2 + 14, 16], [-w / 2, 24]]), M.wood, 5, fill(quad(-w, -10, w, 6), M.woodL)) + cut(P([[-w / 2, 24], [w / 2 + 14, 16], [w / 2 + 14, 34], [-w / 2, 44]]), M.woodD, 5) + cut(P([[w * 0.28, 36], [w * 0.4, 34], [w * 0.46, 130], [w * 0.34, 130]]), M.wood, 5) + cut(P([[-w * 0.4, 42], [-w * 0.28, 40], [-w * 0.34, 134], [-w * 0.46, 134]]), M.wood, 5); const p = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = i % 2 ? 1 : 0.86; p.push([w * 0.2 + Math.cos(a) * w * 0.27 * r, 26 + Math.sin(a) * 46 * r]); } let cu = ""; for (let i = 0; i < 22; i++) cu += lens(w * 0.2 + jit(i * 3, w * 0.2), 26 + jit(i * 7, 32), w * 0.2 + jit(i * 3, w * 0.2) + 14, 30 + jit(i * 7, 32), 2.6, 7); return g(s + cut(C(p), M.linen, 5, fill(quad(-w, 40, w, 100), M.linenS, 0.7) + fill(cu, M.linenS)), x, y); }
// the sheet, the pillow with its hollow and the bed curtain in front of us
function quiltFront(y) {
  const li = 7, S = M.linenS, S2 = mix(M.linenS, M.quiltS, 0.35), fold = (L2) => L2.map(([x0, y0, x1, y1, w, b]) => lens(x0, y + y0, x1, y + y1, w, b)).join("");
  const q = cut(`M330 2060C360 ${y + 120} 380 ${y + 40} 460 ${y + 22}C560 ${y - 6} 640 ${y + 14} 740 ${y - 6}S960 ${y + 26} 1220 ${y - 20}V2060z`, M.linen, li, fill(fold([[520, 70, 900, 40, 13, -16], [560, 150, 1010, 96, 20, 26], [760, 200, 1230, 90, 16, -20], [520, 236, 860, 222, 15, 18], [840, 300, 1230, 190, 22, 30], [600, 340, 1000, 330, 17, -22], [900, 400, 1230, 330, 18, 16]]), S, 0.85) + fill(`M330 2060C360 ${y + 160} 430 ${y + 90} 540 ${y + 50}C500 ${y + 180} 520 ${y + 300} 560 2060z`, S, 0.8) + fill(fold([[560, 46, 860, 22, 5, -10], [620, 122, 960, 78, 6, 18], [820, 172, 1180, 84, 5, -12], [880, 268, 1200, 176, 6, 20], [640, 316, 930, 306, 5, -14]]), M.linenL) + line(`M600 ${y + 440}C820 ${y + 380} 1000 ${y + 320} 1220 ${y + 240}M612 ${y + 462}C830 ${y + 402} 1010 ${y + 342} 1220 ${y + 264}M628 ${y + 484}C840 ${y + 424} 1020 ${y + 364} 1220 ${y + 288}`, M.hangB, 5, 0.85) + grit(FR, 0.4, 5));
  // the hollow: long soft folds that all run into one low place, nothing round
  const cx = 226, cy = y + 196, at = (a, r) => [cx + Math.cos(a) * 170 * r, cy + Math.sin(a) * 104 * r]; let ra = "", rb = "", rl = ""; for (const [a, r1, w, b] of [[-2.86, 1.75, 17, 26], [-2.3, 1.45, 12, 18], [-1.62, 1.5, 15, -16], [-0.95, 1.2, 9, -14], [-0.42, 1.7, 17, -26], [0.28, 1.35, 13, 20], [2.72, 1.5, 14, -22]]) { ra += lens(...at(a + 0.2, 0.1), ...at(a, r1), w, b); rb += lens(...at(a + 0.2, 0.05), ...at(a, 0.62), w * 0.8, b * 0.4); rl += lens(...at(a + 0.34, 0.5), ...at(a + 0.16, r1 * 0.95), 3.4, b); }
  const p = cut(`M-140 ${y + 66}C-60 ${y - 14} 100 ${y + 8} 200 ${y - 8}C300 ${y - 30} 380 ${y + 6} 430 ${y + 44}C520 ${y + 90} 560 ${y + 230} 506 ${y + 330}C420 ${y + 410}-20 ${y + 420}-140 ${y + 400}z`, M.linen, li, fill(`M-140 ${y + 320}C60 ${y + 282} 200 ${y + 350} 330 ${y + 310}S500 ${y + 220} 560 ${y + 130}V2060H-140z`, S, 0.7) + fill(ra, S, 0.9) + fill(rb, S2, 0.8) + fill(rl, M.linenL) + line(`M-140 ${y + 338}C60 ${y + 322} 330 ${y + 376} 524 ${y + 280}M-140 ${y + 360}C60 ${y + 344} 330 ${y + 398} 516 ${y + 306}M-140 ${y + 382}C60 ${y + 366} 330 ${y + 420} 500 ${y + 332}`, M.hangB, 5, 0.85) + grit(FR, 0.4, 6));
  let dk = "", lt = ""; for (let i = 0; i < 4; i++) { dk += lens(-120 + i * 42, -130, -120 + i * 30, 1500, 10, 8); lt += lens(-98 + i * 42, -130, -100 + i * 30, 1200, 4, 6); }
  return q + p + cut("M-140-140H92C82 160 66 480 34 700C8 900-4 1200 4 1560C-30 1590-80 1580-140 1586z", M.curt, li, fill(lt, M.curtL, 0.8) + fill(dk, M.curtD, 0.9));
}
// sun through the left window: six panes of light on the floor and on the hearth, and the beam in the air
function sunIn(c, W, H) {
  if (!W) return { back: "", light: "" }; const fall = (a, y) => c.pt(a - 6 + y * 0.32, 0, 40 + y * 1.9); let fl = "", be = ""; const as = [150, 182.5, 215], ys = [95, 120, 145, 170];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) fl += P([fall(as[i] + 2, ys[j] + 1.6), fall(as[i + 1] - 2, ys[j] + 1.6), fall(as[i + 1] - 2, ys[j + 1] - 1.6), fall(as[i] + 2, ys[j + 1] - 1.6)]);
  const w0 = c.pt(150, 170), w1 = c.pt(215, 170), w2 = c.pt(215, 95), f0 = fall(150, 170), f1 = fall(215, 170), f2 = fall(215, 95), f3 = fall(150, 95), w3 = c.pt(150, 95), i = nid(); be = P([w0, w1, f2, f1, f0, w3]);
  const he = H ? P([H.pt(143, 2, 137), H.pt(128, 2, 140), H.pt(124, H.LG - 7, 140), H.pt(140, H.LG - 7, 138)]) + P([H.pt(116, 2, 140), H.pt(98, 2, 140), H.pt(95, H.LG - 7, 140), H.pt(112, H.LG - 7, 140)]) + P([H.pt(146, H.LG + 8, 132), H.pt(135, H.LG + 8, 138), H.pt(135, 118, 138), H.pt(146, 128, 132)]) : "";
  const hd = H ? P([H.pt(112, 160, 124), H.pt(96, 160, 126), H.pt(66, c.ceil, 96), H.pt(78, c.ceil, 96)]) + P([H.pt(152, 141, 128), H.pt(139, 141, 140), H.pt(136, 153, 146), H.pt(150, 153, 138)]) : "", wl = P([c.pt(222, 92), c.pt(238, 88), c.pt(262, 20), c.pt(236, 20)]);
  return { back: fill(fl, E.pool, 0.75, "overlay") + fill(fl, E.sun, 0.5, "screen") + fill(he + wl + hd, E.pool, 0.6, "overlay") + fill(he + hd, E.sun, 0.42, "screen") + fill(wl, E.pool, 0.22, "screen") + glow(W[0] + W[2] / 2, W[1] + W[3] / 2, W[2] * 1.7, W[3] * 1.2, E.pool, 0.4) + rad(W[0], W[1] + 300, 1100, E.pool, [[0, 0.4], [0.5, 0.16], [1, 0]], "overlay"), light: `<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${rnd(w1[0])}" y1="${rnd(w1[1])}" x2="${rnd(f1[0])}" y2="${rnd(f1[1])}"><stop offset="0" stop-color="${E.sun}" stop-opacity=".24"/><stop offset="1" stop-color="${E.sun}" stop-opacity=".05"/></linearGradient><path d="${be}" fill="url(#${i})" style="mix-blend-mode:screen"/>` };
}
