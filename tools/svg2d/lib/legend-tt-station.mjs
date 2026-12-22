// Teke Teke: THE SNOWY PLATFORM at night (shots 1-7, 9). A3 (Opus 5.6), 22 Dec 2026. Framings = legend-tt-plan.mjs, colours = legend-tt-look.mjs, marks = legend-tt-out-kit.mjs.
// ============================== USAGE ==============================
//   import * as OUT from "./legend-tt-out.mjs";      per frame: TT.resetIds(); TT.mood("night") FIRST; const S = OUT.station("LOW", t, { wind: 0 });
//   draw order:  TT.defs() -> S.back -> S.mid -> monster's sheet, people, monster -> S.front -> S.light -> TT.grade() TT.vignette() TT.grain()
//     back  sky, trees, shelter, lamp, floor, small far snow      mid  things on the floor BEHIND the people (snowman, prints, trampled snow, small flakes)      front  what lies before them (snow round the soles, humps, big flakes)      light  the lamp's air (screen, very soft)
//   views  LOW | FACE_M | FACE_T | FACE_H | ANKLE | STEPS | EMPTY   (heads, ankles, boots: TP.VIEWS; captions sit on calm dark there)
//   at(name) -> { x, y }: "lamp" (bulb) everywhere it is seen; LOW: snowman mirror bench post floor | ANKLE: soleL soleR (where the two boots stand) | STEPS: foot (Hana's soles) top (Mika's step) | EMPTY: boot (its dent in the snow)
//   trail(u, side) (EMPTY) -> { x, y, s }: the place of a dot, u 0 (beside the boot) .. 1 (gone in the dark), side -1 | 1 = Teke Teke's row | the second row, s = px size of a dot there. The wide flat drag mark between the rows is already drawn.
//   o: wind 0..1 or (time) => 0..1 (a gust: pass a FUNCTION of the same t, see the kit)     trampled 0..1 (how much the snow round the feet is trodden, default .4)     lamp 0..1 (default 1)     sway 0..1 (how much the lamp swings, default .25; with wind more)
//      snow 0..1.5 (how much falls, default 1)     fresh 0..1 (EMPTY: the drag mark snows in)
//   A camera wraps set + people together: <g transform={TP.cam(...)}>; the sets bleed 60 px over every edge (zoom >= 1).
// Never any lettering, no moon, no red. t moves snow, lamp, branches. Pure function of (view, t, o). 60-170 KB a view. Proof: legend-tt-out-proof.mjs station.
import * as TT from "./legend-tt-look.mjs";
import * as TP from "./legend-tt-plan.mjs";
import * as KIT from "./legend-tt-out-kit.mjs";
const { M, E, hash, mix, lerp, clamp } = TT, { r1, j, sm, P, pathS, fill, line, clip, g, ink, cut, box, shape, planks, snowOn, icicles, cedar, prints, glow, humps, fall } = KIT;
export const K = TT.palette({
  wood: { night: "#2f2950", all: "#6b5a50" }, woodB: { night: "#292347", all: "#5f4f48" }, woodC: { night: "#383058", all: "#786658" }, woodD: { night: "#19163a", all: "#3a2f30" }, woodL: { night: "#544878", all: "#94806c" },
  lit: { night: "#6d5564", all: "#a88a64" }, litB: { night: "#7c6066", all: "#b89a70" }, litC: { night: "#604c62", all: "#98795c" }, litL: { night: "#b78f74", all: "#e0c090" }, litS: { night: "#40325a", all: "#6a5148" },
  iron: { night: "#2b3158", all: "#4a5568" }, ironD: { night: "#171b3c", all: "#2c3444" }, ironL: { night: "#6c7ab4", all: "#8b98ac" }, rust: { night: "#5c3a4c", all: "#8a5440" },
  enamel: { night: "#2c4a52", all: "#3d6a62" }, enamelD: { night: "#182c3c", all: "#234440" }, enamelL: { night: "#6fa098", all: "#8fc0ac" }, inside: { night: "#ffeec2", all: "#fff2d0" },
  snowW: { night: "#e0c4a6", all: "#f4e4cc" }, snowWL: { night: "#ffe7b4", all: "#fff4dc" }, snowWS: { night: "#8f7f9c", all: "#c4b4b0" }, cushA: { night: "#5a4a78", all: "#7a5a80" }, cushB: { night: "#3c5a70", all: "#5a7a80" }, umb: { night: "#a08a4c", all: "#d8b048" }, umbD: { night: "#5e4c44", all: "#8a6a30" },
  sL: { night: "#c4cfee", all: "#eef2fc" }, s: { night: "#7f8cc2", all: "#c6cfec" }, sS: { night: "#434f8e", all: "#8f9ac8" }, sD: { night: "#252d64", all: "#5c669c" },
  dark: { night: "#0b0d2c", all: "#1c1c30" }, dark2: { night: "#12143a", all: "#26263c" }, pane: { night: "#1c2a66", all: "#7a94b4" }, coal: { night: "#0e0c20", all: "#1a1620" }, bark: { night: "#1a1838", all: "#3a3038" },
});
const wall3 = () => [K.wood, K.woodB, K.woodC], lit3 = () => [K.lit, K.litB, K.litC], nightSnow = () => [K.s, K.sS, mix(K.sS, K.sD, 0.55)], litSnow = () => [K.snowWL, K.snowW, K.snowWS];
const flick = (t) => 1 + 0.03 * Math.sin(t * 9.1) * Math.sin(t * 2.3) + 0.02 * Math.sin(t * 23);

// lamp light lying on snow: three tones, an edge that breaks up into strokes. (x, y) middle, rx ry half sizes
function pool(x, y, rx, ry, on, seed = 1) {
  const ring = (k, n, a) => pathS(Array.from({ length: n }, (_, i) => { const an = i / n * 6.283, r = k * (1 + j(seed + i * 3.7 + k, a)); return [x + Math.cos(an) * rx * r, y + Math.sin(an) * ry * r]; }), true, 0.85), c = [mix(K.sS, K.snowW, 0.34 * on), mix(K.sS, K.snowW, 0.68 * on), mix(K.sS, K.snowW, on), mix(K.sS, K.snowWL, on)]; let T = ["", "", ""];
  for (let i = 0; i < 46; i++) { const an = hash(seed + i * 1.9) * 6.283, z = i % 3, k = [1.0, 0.72, 0.46][z] * (1 + j(seed + i * 2.3, 0.09)), l = rx * (0.05 + 0.13 * hash(seed + i * 4.1)), h = ry * (0.018 + 0.03 * hash(i)), a = x + Math.cos(an) * rx * k, q = y + Math.sin(an) * ry * k; T[z] += `M${r1(a - l)},${r1(q)}Q${r1(a - l * 0.2)},${r1(q - h * 1.6)} ${r1(a + l)},${r1(q + j(i, h))}Q${r1(a + l * 0.1)},${r1(q + h * 1.5)} ${r1(a - l)},${r1(q)}Z`; }
  return fill(ring(1, 15, 0.08) + T[0], c[0]) + fill(ring(0.74, 13, 0.1) + T[1], c[1]) + fill(ring(0.46, 11, 0.12) + T[2], c[2]) + fill(pathS([[x - rx * 0.2, y - ry * 0.1], [x + rx * 0.05, y - ry * 0.16], [x + rx * 0.24, y - ry * 0.05], [x + rx * 0.02, y + ry * 0.03]], true, 0.9), c[3], 0.7);
}
// ---------------------------------------------------------------- things
// enamel lamp from below: (x, y) = middle of the rim, w = rim width; chipped, with a dead moth on the glass
export function lampShade(x, y, w, o = {}) {
  const a = o.ang ?? 0, on = o.on ?? 1, p = (u, v) => [x + u * w, y + v * w], ry = o.open ?? 0.13, top = [[-0.13, -0.42], [-0.16, -0.36], [-0.3, -0.2], [-0.5, -0.02]].map((q) => p(...q)), R = [[0.5, -0.02], [0.3, -0.2], [0.16, -0.36], [0.13, -0.42]].map((q) => p(...q)), iw = clamp(w * 0.022, 3.5, 8);
  const rim = `M${r1(x - w / 2)},${r1(y)}Q${r1(x - w * 0.48)},${r1(y + w * ry)} ${r1(x)},${r1(y + w * ry)}Q${r1(x + w * 0.48)},${r1(y + w * ry)} ${r1(x + w / 2)},${r1(y)}Q${r1(x + w * 0.46)},${r1(y - w * ry * 0.9)} ${r1(x)},${r1(y - w * ry * 0.9)}Q${r1(x - w * 0.46)},${r1(y - w * ry * 0.9)} ${r1(x - w / 2)},${r1(y)}Z`;
  const shell = pathS([...top, p(-0.46, 0.05), p(0, 0.1), p(0.46, 0.05), ...R], true, 0.45);
  let s = o.cord ? line(`M${r1(x + (o.cordX ?? 0))},${r1(o.cord)}Q${r1(x + (o.cordX ?? 0) * 0.4)},${r1((o.cord + y - w * 0.5) / 2)} ${r1(x)},${r1(y - w * 0.55)}`, E.ink, iw * 1.7) : "";
  s += shape([p(-0.07, -0.62), p(0.07, -0.62), p(0.1, -0.4), p(-0.1, -0.4)], K.ironD, { w: iw, wob: 0 }) + fill(shell, K.enamel) + clip(shell, fill(pathS([p(0.05, -0.5), p(0.6, -0.5), p(0.6, 0.1), p(0.3, 0.1), p(0.22, -0.18)], true, 0.5), K.enamelD) + line(pathS([p(-0.12, -0.36), p(-0.25, -0.21), p(-0.43, -0.04)]), K.enamelL, w * 0.028) + fill(pathS([p(-0.3, -0.12), p(-0.22, -0.15), p(-0.2, -0.08), p(-0.27, -0.05)], true, 0.8) + pathS([p(0.18, -0.06), p(0.23, -0.1), p(0.26, -0.05)], true, 0.8), K.rust)) + ink(shell, iw, 3);
  s += fill(rim, on ? mix("#6b6a78", K.inside, on) : "#4b4a60") + clip(rim, fill(pathS([p(-0.5, -0.12), p(0.5, -0.12), p(0.42, -0.02), p(0, -0.055), p(-0.42, -0.02)], true, 0.5), mix("#4b4a60", "#d99c50", on))) + ink(rim, iw, 5);
  const bw = w * 0.115, bd = pathS([[x - bw * 0.55, y - w * 0.03], [x - bw, y + w * 0.075], [x - bw * 0.5, y + w * 0.17], [x + bw * 0.55, y + w * 0.17], [x + bw, y + w * 0.07], [x + bw * 0.5, y - w * 0.03]], true, 0.95);
  s += fill(bd, mix("#8a8a98", "#fffbe8", on)) + line(bd, mix("#4b4a60", "#e09a3c", on), iw * 0.7) + (w > 150 ? fill(P([p(0.23, 0.05), p(0.27, 0.035), p(0.31, 0.055), p(0.27, 0.07)]), "#7a5a40") : "");
  return `<g transform="rotate(${r1(a)} ${r1(x)} ${r1(o.cord ?? y - w)})">${s}</g>`;
}
// a snowman somebody made: no face. (x, y) = foot, h = height
export function snowman(x, y, h, o = {}) {
  const p = (u, v) => [x + u * h, y - v * h], c = o.cols ?? nightSnow(), iw = clamp(h * 0.02, 3, 6);
  const ball = (cx, cy, rx, ry, sd) => { const q = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283; return p(cx + Math.cos(a) * rx * (1 + j(sd + i, 0.05)), cy + Math.sin(a) * ry * (1 + j(sd + i * 3, 0.05))); }), d = pathS(q, true, 0.98); return fill(d, c[1]) + clip(d, fill(pathS(q.map((v) => [v[0] + rx * h * 0.42, v[1] - ry * h * 0.34]), true, 0.98), c[0]) + fill(pathS([p(cx - rx * 1.1, cy - ry * 0.2), p(cx - rx * 0.4, cy - ry * 0.55), p(cx + rx, cy - ry * 0.6), p(cx + rx, cy - ry * 1.3), p(cx - rx, cy - ry * 1.3)], true, 0.6), c[2]) + line(pathS([p(cx + rx * 0.2, cy + ry * 0.75), p(cx + rx * 0.6, cy + ry * 0.55), p(cx + rx * 0.8, cy + ry * 0.2)]), K.sL, h * 0.025, 0.8)) + ink(d, iw, sd); };
  return fill(pathS([p(-0.42, 0.02), p(-0.2, 0.07), p(0.24, 0.06), p(0.44, 0.0), p(0.2, -0.05), p(-0.2, -0.05)], true, 0.8), K.sD, 0.7) + line(pathS([p(-0.24, 0.44), p(-0.42, 0.6), p(-0.52, 0.58)]) + P([p(-0.42, 0.6), p(-0.46, 0.7)], false), K.bark, iw * 1.8) + ball(0, 0.27, 0.32, 0.28, 11) + ball(0.015, 0.72, 0.225, 0.215, 27)
    + (o.mitten === false ? "" : line(pathS([p(0.24, 0.42), p(0.42, 0.52), p(0.5, 0.66)]), K.bark, iw * 1.8) + shape([p(0.45, 0.62), p(0.42, 0.76), p(0.48, 0.85), p(0.56, 0.82), p(0.57, 0.7), p(0.55, 0.62)], K.umb, { smooth: 1, w: iw }) + line(P([p(0.445, 0.665), p(0.56, 0.665)], false), K.umbD, iw));
}
// the round mirror on its post, the lamp very small in it
function mirror(x, y, r, foot, o = {}) {
  const e = (k, dx = 0, dy = 0) => pathS(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283; return [x + dx + Math.cos(a) * r * k * (1 + j(i + 3, 0.012)), y + dy + Math.sin(a) * r * k * 1.04]; }), true, 1);
  return shape(box(x - r * 0.1, y + r * 0.8, x + r * 0.1, foot), K.iron, { w: 4, wob: 0 }) + line(`M${r1(x - r * 0.04)},${r1(y + r)}V${foot}`, K.ironL, 3, 0.7) + fill(e(1.13), K.rust) + ink(e(1.13), 4.5, 4) + fill(e(0.93), mix(M.sky2, K.sS, 0.25)) + clip(e(0.93), fill(P(box(x - r, y + r * 0.35, x + r, y + r)), K.sS) + fill(P([[x - r * 0.1, y + r * 0.4], [x - r * 0.05, y - r * 0.3], [x + r * 0.7, y - r * 0.36], [x + r * 0.75, y + r * 0.5]]), K.woodD) + fill(pathS([[x + r * 0.2, y - r * 0.1], [x + r * 0.34, y - r * 0.24], [x + r * 0.5, y - r * 0.08], [x + r * 0.34, y + r * 0.02]], true, 1), E.lamp) + line(pathS([[x - r * 0.7, y - r * 0.1], [x - r * 0.5, y - r * 0.5], [x - r * 0.15, y - r * 0.74]]), K.sL, r * 0.09, 0.75)) + line(e(0.93), E.ink, 3) + snowOn([x - r * 0.72, y - r * 0.94], [x + r * 0.72, y - r * 0.94], r * 0.3, { seed: 8, cols: nightSnow(), w: 3.5 });
}
function snowFence(x0, x1, y0, y1, h, o = {}) {       // board fence against drifts, far
  const n = o.n ?? 5; let s = ""; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); s += fill(P([[x - h * 0.05, y], [x + h * 0.05, y], [x + h * 0.04, y - h * 1.12], [x - h * 0.04, y - h * 1.12]]), K.woodD); }
  for (let k = 0; k < 3; k++) { const v = 0.24 + k * 0.33, q = [[x0, y0 - h * v], [x1, y1 - h * v], [x1, y1 - h * (v + 0.17)], [x0, y0 - h * (v + 0.17)]]; s += shape(q, K.woodB, { w: 3, seed: k + 2, wob: 1.5 }) + (k === 2 || o.snowAll ? snowOn(q[3], q[2], h * 0.13, { seed: k + 5, cols: nightSnow(), w: 2.5 }) : ""); }
  return s;
}
// three small far houses, one window lit in each
function hamlet(x, y, s, t) { let o = ""; [[0, 1, 0.9], [1.25, 0.82, -0.6], [2.2, 0.66, 0.2]].forEach(([dx, k, dy], i) => { const w = s * k, X = x + dx * s, Y0 = y + dy * s * 0.1; o += fill(P([[X - w * 0.42, Y0], [X - w * 0.42, Y0 - w * 0.34], [X + w * 0.42, Y0 - w * 0.34], [X + w * 0.42, Y0]]), M.sky) + fill(pathS([[X - w * 0.56, Y0 - w * 0.3], [X - w * 0.1, Y0 - w * 0.72], [X + w * 0.12, Y0 - w * 0.72], [X + w * 0.56, Y0 - w * 0.3], [X, Y0 - w * 0.36]], true, 0.4), K.sS) + fill(P(cut(box(X - w * 0.12, Y0 - w * 0.25, X + w * 0.1, Y0 - w * 0.06), i, 1)), i === 1 ? E.lampL : E.lamp) + glow(X, Y0 - w * 0.15, w * 0.5, E.lamp, 0.12, i + 2); }); return o; }
const skyNight = (yb, seed = 1) => `<rect x="-80" y="-80" width="1240" height="2080" fill="${M.sky}"/>` + fill(pathS([[-90, yb - 420], [200, yb - 470], [520, yb - 400], [860, yb - 450], [1170, yb - 390], [1170, yb + 60], [-90, yb + 60]], true, 0.6), mix(M.sky, M.sky2, 0.4)) + fill(pathS([[-90, yb - 190], [240, yb - 170], [560, yb - 215], [900, yb - 160], [1170, yb - 200], [1170, yb + 60], [-90, yb + 60]], true, 0.6), mix(M.sky, M.sky2, 0.85));
// trodden snow: prints + dirty patches in a box, seeded, u = how much
function tread(b, u, s, o = {}) { const n = Math.round((o.n ?? 26) * u), L = []; for (let i = 0; i < n; i++) { const v = hash(s + i * 3.1), y = lerp(b[1], b[3], v); L.push([lerp(b[0], b[2], hash(s + i * 1.7)), y, (o.s ?? 70) * lerp(0.7, 1.15, v), { ang: j(s + i * 5, 70) + (o.ang ?? 0), sq: o.sq ?? 0.34 }]); } return prints(L, o); }
function bench(x0, x1, y, h, o = {}) {      // y = seat front edge, h = seat height; two worn cushions
  const D = h * 0.34, c = o.lit ? lit3() : wall3(), iw = o.w ?? 5; let s = "";
  for (const x of [x0 + h * 0.2, x1 - h * 0.2]) s += shape(box(x - h * 0.07, y, x + h * 0.07, y + h), K.woodD, { w: iw, seed: 4 });
  s += shape([[x0 + D * 0.5, y - D], [x1 - D * 0.3, y - D], [x1, y], [x0, y]], c[0], { w: iw, inner: planks([[x0, y - D], [x0, y], [x1, y], [x1, y - D]].map((q, i) => [q[0], q[1]]), 3, { cols: c, seam: K.woodD, seed: 7, sw: 3 }) }) + shape(box(x0 - 3, y, x1 + 3, y + h * 0.13), K.woodB, { w: iw, seed: 3 });
  const cu = (cx, w, col, sd) => { const d = [[cx - w / 2, y - D * 0.32], [cx - w * 0.46, y - D * 0.62], [cx - w * 0.2, y - D * 0.8], [cx + w * 0.22, y - D * 0.78], [cx + w * 0.47, y - D * 0.6], [cx + w / 2, y - D * 0.3], [cx + w * 0.2, y - D * 0.16], [cx - w * 0.2, y - D * 0.18]]; return shape(d, col, { smooth: 1, w: iw * 0.9, seed: sd, inner: fill(pathS([[cx - w * 0.3, y - D * 0.5], [cx, y - D * 0.62], [cx + w * 0.26, y - D * 0.48], [cx, y - D * 0.36]], true, 0.9), mix(col, K.dark, 0.35)) + line(P([[cx + w * 0.3, y - D * 0.7], [cx + w * 0.4, y - D * 0.3]], false) + P([[cx + w * 0.24, y - D * 0.52], [cx + w * 0.46, y - D * 0.5]], false), mix(col, K.sL, 0.5), iw * 0.7) }); };
  return s + cu(lerp(x0, x1, 0.3), h * 0.92, K.cushA, 3) + cu(lerp(x0, x1, 0.68), h * 0.88, K.cushB, 9);
}
function umbrella(x, y, h) { const p = (u, v) => [x + u * h, y + v * h]; return line(pathS([p(0, 0.08), p(0.012, -0.01), p(0.05, -0.02), p(0.06, 0.05)]), K.bark, h * 0.032) + shape([p(-0.02, 0.1), p(0.03, 0.1), p(0.075, 0.42), p(0.06, 0.78), p(0.012, 0.98), p(-0.05, 0.76), p(-0.06, 0.4)], K.umb, { smooth: 1, w: 4.5, seed: 5, inner: fill(pathS([p(0.02, 0.1), p(0.1, 0.4), p(0.08, 0.8), p(0.01, 1), p(0.02, 0.5)], true, 0.6), K.umbD) + line(P([p(-0.07, 0.46), p(0.08, 0.5)], false), K.umbD, 5) + line(P([p(-0.03, 0.2), p(-0.035, 0.72)], false), mix(K.umb, "#fff2c0", 0.4), 3) }) + line(P([p(0.012, 0.98), p(0.012, 1.05)], false), K.ironL, 5); }

// ---------------------------------------------------------------- views
const V = {};
V.LOW = (t, o, X) => {
  const v = TP.VIEWS.LOW, L = v.lamp, on = X.on, lx = L.x + X.sw * 14, yW = 1466; let b = skyNight(1240), m = "", f = "";
  // left strip: the country behind the rails
  b += fill(pathS([[-90, 1120], [30, 1060], [130, 1092], [270, 1040], [420, 1080], [420, 1300], [-90, 1300]], true, 0.6), M.far) + hamlet(14, 1206, 66, t);
  b += cedar(196, 1290, 640, { seed: 4, col: mix(M.far, M.sky, 0.2), snowCol: mix(K.sS, K.sD, 0.4), wide: 0.17 }) + cedar(28, 1300, 830, { seed: 9, col: mix(M.sky, M.dark ?? M.sky, 0.3), snowCol: mix(K.sS, K.sD, 0.2), wide: 0.15 });
  b += fill(pathS([[-90, 1262], [60, 1250], [300, 1268], [420, 1262], [420, 1440], [-90, 1440]], true, 0.4), mix(K.sS, K.sD, 0.35)) + snowFence(-40, 262, 1322, 1306, 74, { n: 4 }) + fill(P([[-90, 1352], [420, 1338], [420, 1460], [-90, 1470]]), mix(K.sD, M.sky, 0.35)) + line(P([[-90, 1388], [420, 1368]], false) + P([[-90, 1424], [420, 1398]], false), K.ironD, 13) + line(P([[-90, 1384], [420, 1364]], false) + P([[-90, 1420], [420, 1394]], false), K.ironL, 4);
  b += mirror(112, 720, 62, 1450);
  // shelter: back wall with the hand-cut light of the lamp
  const wl = [[250, 236], [1160, 214], [1160, yW], [250, yW]]; b += planks(wl, 13, { cols: wall3(), seam: K.woodD, hi: K.woodL, seed: 3, grain: 4, ha: 0.25 });
  const wallPool = P(cut([[700, 230], [1160, 214], [1160, 1010], [1010, 1130], [870, 1000], [760, 720], [690, 440]], 5, 26, 120)), pool2 = P(cut([[812, 226], [1160, 214], [1160, 800], [1010, 860], [900, 700], [826, 470]], 8, 18, 110));
  b += clip(wallPool, planks(wl, 13, { cols: lit3().map((c) => mix(K.wood, c, 0.55 * on)), seam: K.litS, seed: 3, grain: 4 })) + clip(pool2, planks(wl, 13, { cols: lit3().map((c) => mix(K.wood, c, on)), seam: K.litS, hi: K.litL, seed: 3, grain: 4, ha: 0.45 }));
  b += shape([[250, 905], [1160, 912], [1160, 952], [250, 943]], K.woodB, { w: 5, seed: 9, inner: fill(P([[860, 900], [1160, 900], [1160, 960], [900, 960]]), mix(K.wood, K.litB, on)) }) + bench(300, 1150, 1150, 270, { lit: 0 });
  // umbrella somebody forgot, on its nail, and its shadow away from the lamp
  b += g(fill(pathS([[1050, 640], [1072, 760], [1062, 890], [1040, 905], [1030, 760]], true, 0.6), K.litS), 0.8) + umbrella(1022, 590, 300) + line("M1020,602l12,-8", K.ironL, 7);
  // roof from below: rafters, front beam, thick snow, icicles
  const roof = [[100, -80], [1170, -80], [1170, 232], [262, 262]]; b += planks([[100, -80], [1170, -80], [1170, 236], [250, 262]].map((q) => q), 6, { cols: [K.woodD, mix(K.woodD, K.woodB, 0.4)], seam: K.dark, seed: 12, grain: 1 });
  for (let i = 0; i < 6; i++) { const x0 = 130 + i * 196, x1 = 290 + i * 168; b += shape([[x0, 40], [x0 + 46, 40], [x1 + 34, 246], [x1, 246]], mix(K.woodB, K.lit, i > 3 ? 0.45 * on : 0), { w: 4, seed: i + 2 }); }
  b += shape([[212, 238], [1160, 206], [1160, 262], [212, 292]], K.woodC, { w: 6, seed: 6, inner: line(P([[212, 252], [1160, 219]], false), K.woodL, 4, 0.6) + fill(P([[640, 262], [1160, 236], [1160, 270], [620, 296]]), mix(K.wood, K.litL, 0.7 * on)) + line(pathS([[300, 270], [420, 262], [520, 268]]) + pathS([[760, 236], [860, 240], [960, 230]]), K.woodD, 3, 0.6) });
  b += shape([[76, 22], [1170, -8], [1170, 34], [84, 70]], K.woodB, { w: 6, seed: 8 }) + icicles([110, 66], [1140, 34], 30, { seed: 6, len: 78, col: mix(M.ice, K.sS, 0.35) }) + snowOn([58, 24], [1170, -14], 78, { seed: 3, cols: nightSnow(), open: false, w: 6 });
  // post with brace
  b += shape([[352, 268], [380, 266], [296, 420], [290, 384]], K.woodB, { w: 5, seed: 2 }) + shape([[236, 284], [298, 281], [300, 1520], [234, 1522]], K.wood, { w: 6.5, seed: 5, per: 160, inner: planks([[236, 280], [300, 280], [300, 1530], [234, 1530]], 2, { cols: [K.wood, K.woodC], seam: K.woodB, seed: 21, grain: 6, sw: 2, knots: 0.9 }) + fill(P([[280, 280], [302, 280], [302, 1150], [288, 1080], [284, 600]]), mix(K.wood, K.litL, 0.55 * on)) }) + line("M262,640l-14,4M262,662l-20,5M264,690l-24,4M264,722l-30,6", K.woodL, 4, 0.8);      // four cuts in the post: a child measured itself
  b += lampShade(lx, L.y - 34, 176, { cord: 232, cordX: -X.sw * 14, ang: X.sw * -2.2, on });
  // floor
  const fl = P([[-90, 1474], [420, 1452], [1170, 1456], [1170, 2000], [-90, 2000]]); b += fill(fl, mix(K.sS, K.sD, 0.25)) + clip(fl, fill(pathS([[-90, 1560], [240, 1500], [640, 1490], [1170, 1520], [1170, 1640], [700, 1610], [300, 1640], [-90, 1660]], true, 0.6), K.sS)
    + pool(690, 1660, 520, 172, on, 4) + fill(pathS([[-90, 1830], [300, 1862], [700, 1850], [1170, 1816], [1170, 2010], [-90, 2010]], true, 0.6), mix(K.sD, K.sS, 0.35)) + TT.dabs([-20, 1480, 1100, 1900], 60, 14, [K.s, K.sD, K.sL], 46, 5, 0.4))
    + snowOn([-80, 1476], [232, 1468], 24, { seed: 14, cols: nightSnow(), open: true, w: 4 });
  // a skirting of blown snow at the wall
  b += snowOn([304, 1462], [1170, 1460], 26, { seed: 31, cols: nightSnow(), open: true, w: 4 });
  m += fill(pathS([[180, 1850], [330, 1800], [420, 1830], [330, 1890]], true, 0.8) , K.sD, 0.35) + tread([240, 1520, 1000, 1800], 0.35 + X.tr, 40, { n: 34, s: 74, col: mix(K.sD, K.sS, 0.15), lit: mix(K.sL, K.snowWL, 0.5 * on), a: 0.7 });
  m += snowman(100, 1556, 210) + snowOn([10, 1566], [190, 1566], 15, { seed: 4, cols: nightSnow(), w: 0 });
  f += humps(-80, 430, 1890, 62, { sink: 1, seed: 3, cols: nightSnow(), per: 110 }) + humps(590, 1170, 1905, 58, { sink: -1, seed: 12, cols: nightSnow(), per: 120 });
  X.places = { lamp: [lx, L.y], snowman: [100, 1556], mirror: [112, 720], bench: [700, 1150], post: [268, 900], floor: [540, v.floorY] };
  return { b, m, f, light: glow(lx, L.y + 10, 430, E.lamp, 0.1 * on, 4) + fill(P(cut([[lx - 80, L.y], [lx + 80, L.y], [1170, 1480], [330, 1600]], 6, 20, 200)), E.lamp, 0.07 * on).replace("/>", ` style="mix-blend-mode:screen"/>`), lanes: [[-60, 250], [840, 1140]] };
};
// a face-close backdrop: big quiet shapes without ink
function closeWall(x0, on, seed, litFrom) {
  const q = [[x0, -80], [1170, -80], [1170, 2000], [x0, 2000]], c = wall3(); return planks(q, 6, { cols: c.map((z) => mix(z, K.dark, 0.16)), seam: mix(K.woodD, K.wood, 0.3), seed, grain: 6, gw: 5, ga: 0.35, sw: 8, knots: 0.6 }) + clip(P(cut(litFrom, seed + 3, 24, 150)), planks(q, 6, { cols: lit3().map((z) => mix(K.wood, z, 0.62 * on)), seam: K.litS, seed, grain: 6, gw: 5, ga: 0.35, sw: 8, knots: 0.6 }));
}
V.FACE_M = (t, o, X) => {
  const on = X.on, lx = 1000 + X.sw * 20; let b = skyNight(1500) + cedar(20, 1500, 1500, { seed: 6, col: mix(M.far, M.sky, 0.4), snowCol: mix(K.sS, K.sD, 0.55), wide: 0.13 });
  b += closeWall(120, on, 5, [[640, -90], [1180, -90], [1180, 900], [980, 960], [800, 640], [690, 260]]) + shape([[96, -90], [214, -90], [218, 2000], [92, 2000]], K.woodB, { w: 0, inner: planks([[96, -80], [214, -80], [218, 2000], [92, 2000]], 2, { cols: [K.woodB, K.wood], seam: K.woodD, seed: 8, grain: 8, gw: 4, sw: 3 }) + fill(P([[186, -80], [220, -80], [220, 1200], [200, 900]]), mix(K.wood, K.litL, 0.4 * on)) });
  b += shape([[60, -90], [1170, -90], [1170, 62], [60, 92]], K.woodD, { w: 0 }) + line(P([[60, 92], [1170, 62]], false), K.dark, 9) + snowOn([-90, 40], [92, 30], 70, { seed: 5, cols: nightSnow().map((c) => mix(c, K.sD, 0.2)), w: 0, open: true }) + lampShade(lx, 196, 330, { on, cord: -60, ang: X.sw * -2, open: 0.16 });
  X.places = { lamp: [lx, 210] }; return { b, m: "", f: "", light: glow(lx, 220, 520, E.lamp, 0.12 * on, 7), lanes: [[-60, 130], [930, 1140]] };
};
V.FACE_H = (t, o, X) => {
  const on = X.on, lx = 905 + X.sw * 22; let b = skyNight(1300) + fill(pathS([[-90, 1130], [120, 1080], [330, 1110], [560, 1060], [560, 1500], [-90, 1500]], true, 0.6), M.far);
  b += cedar(330, 1420, 1180, { seed: 13, col: mix(M.far, M.sky, 0.5), snowCol: mix(K.sS, K.sD, 0.6), wide: 0.17 }) + cedar(120, 1500, 1500, { seed: 3, col: M.sky, snowCol: mix(K.sS, K.sD, 0.45), wide: 0.13 });
  b += closeWall(520, on, 9, [[610, -90], [1180, -90], [1180, 1150], [940, 1050], [760, 760], [640, 380]]) + shape([[470, -90], [590, -90], [592, 2000], [468, 2000]], K.woodB, { w: 0, inner: planks([[470, -80], [590, -80], [592, 2000], [468, 2000]], 2, { cols: [K.woodB, K.wood], seam: K.woodD, seed: 18, grain: 8, gw: 4, sw: 3 }) + fill(P([[556, -80], [596, -80], [596, 1300], [572, 900]]), mix(K.wood, K.litL, 0.5 * on)) });
  b += shape([[-90, -90], [1170, -90], [1170, 50], [-90, 110]], K.woodD, { w: 0 }) + line(P([[-90, 110], [1170, 50]], false), K.dark, 9) + icicles([-60, 108], [470, 84], 11, { seed: 8, len: 130, w: 0, col: mix(M.ice, K.sS, 0.6) }) + lampShade(lx, 178, 380, { on, cord: -60, ang: X.sw * -2, open: 0.16 });
  X.places = { lamp: [lx, 200] }; return { b, m: "", f: "", light: glow(lx, 210, 600, E.lamp, 0.13 * on, 5), lanes: [[-60, 170], [930, 1140]] };
};
V.FACE_T = (t, o, X) => {      // head-on from the floor: behind her only the girls' coats and boots, dark; the lamp far above
  const on = X.on, c = [mix(M.coat, K.dark, 0.42), mix(M.coatD, K.dark, 0.35), mix(M.coatL, K.dark, 0.35)]; let b = skyNight(1180) + closeWall(-90, 0.35 * on, 14, [[420, -90], [900, -90], [980, 420], [700, 700], [420, 520]]);
  b += bench(-60, 1140, 1060, 210, { w: 4 });
  const fl = P([[-90, 1240], [1170, 1240], [1170, 2000], [-90, 2000]]); b += fill(fl, mix(K.sD, K.sS, 0.35)) + clip(fl, pool(560, 1370, 520, 116, 0.5 * on, 8) + TT.dabs([-20, 1250, 1100, 1900], 46, 8, [K.sS, K.sD, K.s], 80, 8, 0.4)) + snowOn([-80, 1246], [1170, 1246], 24, { seed: 9, cols: nightSnow(), w: 0, open: true });
  const coat = (x, sd, flip) => { const s = (u) => x + u * (flip ? -1 : 1); return [[-92, 40], [88, 40]].map(([u]) => shape([[s(u - 48), 760], [s(u + 48), 760], [s(u + 40), 1240], [s(u - 40), 1240]], mix(M.tights, K.dark, 0.4), { w: 5, seed: sd }) + shape([[s(u - 62), 1130], [s(u + 58), 1130], [s(u + 58), 1300], [s(u + 70), 1376], [s(u - 74), 1380], [s(u - 66), 1270]], mix(M.boot, K.dark, 0.42), { w: 5, seed: sd + 3, inner: fill(P(box(s(u - 90), 1346, s(u + 90), 1390).map((q) => q)), mix(M.bootD, K.dark, 0.5)) }) + shape([[s(u - 70), 1104], [s(u - 20), 1092], [s(u + 40), 1100], [s(u + 68), 1112], [s(u + 64), 1156], [s(u), 1166], [s(u - 68), 1154]], mix(M.fur, K.dark, 0.5), { w: 5, smooth: 1, seed: sd })).join("")
    + shape([[s(-168), -90], [s(172), -90], [s(214), 520], [s(224), 846], [s(60), 868], [s(-110), 862], [s(-226), 838], [s(-206), 420]], c[0], { w: 6, seed: sd, inner: fill(P([[s(70), -90], [s(240), -90], [s(240), 900], [s(150), 900], [s(110), 420]]), c[1]) + line(P([[s(8), -90], [s(16), 420], [s(10), 866]], false), E.ink, 4) + line(P([[s(-120), 260], [s(-150), 852]], false) + P([[s(110), 300], [s(140), 852]], false), c[1], 9) + line(P([[s(-218), 814], [s(-60), 838], [s(222), 820]], false), c[2], 5, 0.7) + [90, 300, 510].map((y) => fill(pathS([[s(-30), y - 15], [s(-14), y - 2], [s(-28), y + 16], [s(-46), y + 2]], true, 1), mix(M.button, K.dark, 0.45))).join("") }); };
  b += coat(800, 6, true) + coat(292, 3, false) + shape([[452, -90], [574, -90], [596, 210], [588, 300], [470, 306], [462, 160]], mix(M.scarf, K.dark, 0.4), { w: 5, seed: 7, inner: line([500, 530, 560].map((x) => P([[x, -90], [x + 14, 310]], false)).join(""), mix(M.scarfDD, K.dark, 0.3), 6) }) + line([478, 500, 522, 544, 566, 584].map((x, i) => `M${x},300l${j(i, 6)},${46 + 12 * hash(i)}`).join(""), mix(M.scarfD, K.dark, 0.3), 10);
  b += fill(`M-90,-90H1170V2000H-90Z`, K.dark, 0.18); X.places = { lamp: [905, 40] };
  return { b, m: tread([-20, 1300, 1100, 1800], 0.3 + X.tr, 71, { n: 30, s: 130, col: mix(K.sD, M.sky, 0.25), lit: K.sS, a: 0.75, lw: 5 }), f: "", light: glow(1010, -40, 560, E.lamp, 0.09 * on, 5), lanes: [[-60, 190], [900, 1140]] };
};
V.ANKLE = (t, o, X) => {
  const v = TP.VIEWS.ANKLE, on = X.on, SL = [v.ankle.x - 20, 1404], SR = [v.boot2.x - 20, 1404]; let b = `<rect x="-80" y="-80" width="1240" height="2080" fill="${K.dark}"/>` + planks([[-90, -80], [1170, -80], [1170, 700], [-90, 700]], 7, { cols: wall3().map((c) => mix(c, K.dark, 0.35)), seam: K.woodD, seed: 8, grain: 4, gw: 5, sw: 8 });
  b += shape(box(610, -80, 700, 742), K.woodD, { w: 0 }) + shape([[-90, 60], [1170, 40], [1170, 118], [-90, 138]], mix(K.woodB, K.dark, 0.3), { w: 0 }) + line(P([[-90, 138], [1170, 118]], false), K.dark, 10);       // the bench's leg and rail, far too close to the floor
  b += snowOn([-90, 742], [1170, 736], 58, { seed: 9, cols: nightSnow().map((c) => mix(c, K.sD, 0.25)), w: 0, open: true });
  const fl = P([[-90, 735], [1170, 735], [1170, 2000], [-90, 2000]]); b += fill(fl, mix(K.sS, K.sD, 0.3)) + clip(fl, fill(pathS(cut([[-90, 900], [240, 800], [700, 790], [1170, 880], [1170, 1090], [-90, 1100]], 4, 14, 140), true, 0.6), K.sS)
    + pool(570, 1270, 620, 330, on, 5) + fill(pathS([[-90, 1640], [300, 1690], [760, 1650], [1170, 1700], [1170, 2010], [-90, 2010]], true, 0.6), mix(K.sD, K.sS, 0.5)) + TT.dabs([-20, 800, 1100, 1900], 90, 22, [K.sL, K.sD, K.s, K.snowWL], 90, 9, 0.42));
  // crystals: small four-pointed glints that come and go one by one
  let cr = ""; for (let i = 0; i < 34; i++) { const y = lerp(830, 1840, hash(i * 3.7)), x = hash(i * 9.1) * 1080, a = Math.max(0, Math.sin(t * 1.4 + i * 2.1)), r = (7 + 15 * hash(i * 2.2)) * (0.45 + 0.55 * a) * lerp(0.6, 1.1, (y - 830) / 1000); cr += `M${r1(x)},${r1(y - r)}l${r1(r * 0.16)},${r1(r * 0.84)}l${r1(r * 0.84)},${r1(r * 0.16)}l${r1(-r * 0.84)},${r1(r * 0.16)}l${r1(-r * 0.16)},${r1(r * 0.84)}l${r1(-r * 0.16)},${r1(-r * 0.84)}l${r1(-r * 0.84)},${r1(-r * 0.16)}l${r1(r * 0.84)},${r1(-r * 0.16)}Z`; }
  // the hollows the boots stand in, long shadows away from the lamp (up right)
  const dent = (x, y, w, sd) => fill(pathS([[x - w * 0.6, y + 10], [x - w * 1.5, y + 90], [x - w * 1.75, y + 150], [x - w * 0.7, y + 120], [x + w * 0.3, y + 50]], true, 0.7), K.sD, 0.5) + fill(pathS(cut([[x - w * 0.86, y - 16], [x - w * 0.3, y - 62], [x + w * 0.44, y - 58], [x + w * 0.78, y - 4], [x + w * 0.4, y + 46], [x - w * 0.46, y + 48]], sd, 6, 60), true, 0.8), K.sD);
  const m = tread([-20, 830, 1100, 1700], 0.45 + X.tr, 12, { n: 15, s: 190, sq: 0.36, col: mix(K.sD, K.sS, 0.2), lit: K.snowWL, a: 0.7, lw: 7 }) + dent(SL[0], SL[1], 190, 4) + dent(SR[0], SR[1], 180, 8) + fill(cr, E.lampL, 0.85);
  const lip = (x, y, w, sd) => humps(x - w, x + w, y + 34, 40, { seed: sd, cols: litSnow(), per: w * 0.36, taper: 1, yb: y + 48, w: 0 }) + ink(pathS([[x - w * 0.9, y + 32], [x - w * 0.5, y + 16], [x - w * 0.1, y + 22], [x + w * 0.4, y + 10], [x + w * 0.9, y + 30]], false, 0.8), 3.5, sd, mix(E.ink, K.sD, 0.45));
  const f = lip(SL[0], SL[1], 176, 5) + lip(SR[0], SR[1], 168, 9) + humps(-90, 550, 1880, 110, { sink: 1, seed: 7, cols: nightSnow(), per: 170 }) + humps(450, 1170, 1905, 96, { sink: -1, seed: 15, cols: nightSnow(), per: 170 });
  X.places = { soleL: SL, soleR: SR, lamp: [1010, -200] }; return { b, m, f, light: glow(900, 700, 560, E.lamp, 0.05 * on, 3), lanes: [[-60, 120], [980, 1140]] };
};
V.STEPS = (t, o, X) => {      // from the road, down the iron steps
  const v = TP.VIEWS.STEPS, on = X.on, L = v.lamp, lx = L.x + X.sw * 8, F = [720, 1352]; let b = skyNight(470);
  b += fill(pathS([[-90, 400], [200, 350], [420, 380], [760, 330], [1170, 370], [1170, 640], [-90, 640]], true, 0.6), M.far) + hamlet(70, 480, 52, t); for (const [x, y, h, s] of [[330, 590, 330, 4], [250, 600, 420, 7], [20, 620, 520, 2], [420, 575, 300, 9]]) b += cedar(x, y, h, { seed: s, col: mix(M.far, M.sky, 0.35), snowCol: mix(K.sS, K.sD, 0.35) });
  // field, track, platform seen from above
  b += fill(P([[-90, 560], [1170, 520], [1170, 2000], [-90, 2000]]), mix(K.sD, K.sS, 0.32)) + snowFence(-60, 470, 676, 590, 44, { n: 9 }) + fill(P([[-90, 720], [600, 566], [660, 580], [-90, 850]]), mix(K.sD, M.sky, 0.4)) + line(P([[-90, 760], [620, 572]], false) + P([[-90, 812], [646, 577]], false), K.ironD, 10) + line(P([[-90, 756], [620, 570]], false) + P([[-90, 808], [646, 575]], false), K.ironL, 4);
  const pf = [[-90, 940], [560, 610], [1170, 560], [1170, 2010], [-90, 2010]]; b += fill(P(pf), K.sS) + fill(P([[-90, 900], [560, 596], [560, 616], [-90, 950]]), K.ironD) + snowOn([-90, 916], [560, 602], 16, { seed: 4, cols: nightSnow(), w: 3, open: true, per: 60 });
  b += pool(790, 1310, 380, 230, on, 6) + tread([440, 900, 1080, 1480], 0.3 + X.tr, 33, { n: 30, s: 46, sq: 0.6, col: K.sD, lit: K.sL, lw: 3 });
  // the shelter behind Hana, its snow roof from above
  const w = [[560, 470], [1170, 452], [1170, 1120], [560, 1060]]; b += planks(w, 10, { cols: lit3().map((c) => mix(K.wood, c, 0.55 * on)), seam: K.litS, seed: 5, grain: 2, sw: 3, gw: 2 }) + clip(P(cut([[560, 470], [760, 460], [720, 700], [640, 860], [560, 940]], 3, 12, 80)), planks(w, 10, { cols: wall3(), seam: K.woodD, seed: 5, grain: 2, sw: 3, gw: 2 }));
  b += bench(610, 1010, 990, 100, { w: 3.5, lit: 1 }) + snowOn([556, 1064], [1170, 1124], 15, { seed: 11, cols: nightSnow(), w: 0, open: true }) + shape([[548, 420], [580, 420], [582, 1130], [546, 1130]], K.wood, { w: 4.5, seed: 4, inner: fill(P(box(570, 420, 590, 1130)), mix(K.wood, K.litL, 0.5 * on)) }) + umbrella(1034, 640, 190);
  b += shape([[500, 392], [1170, 366], [1170, 418], [500, 440]], K.woodB, { w: 5, seed: 3 }) + icicles([520, 436], [1150, 414], 20, { seed: 4, len: 44, w: 2.5, col: mix(M.ice, K.sS, 0.3) }) + shape([[486, 396], [650, 176], [1170, 150], [1170, 372]], K.s, { w: 6, seed: 6, per: 70, wob: 7, inner: fill(pathS([[470, 400], [560, 330], [760, 350], [960, 316], [1180, 340], [1180, 420], [470, 430]], true, 0.6), K.sS) + fill(pathS([[640, 190], [860, 160], [1180, 140], [1180, 200], [900, 214], [660, 226]], true, 0.6), K.sL, 0.8) + TT.dabs([560, 190, 1160, 350], 18, 5, [K.sS, K.sL], 60, 6, 0.5) });
  b += lampShade(lx, L.y + 120, 104, { on, cord: 400, ang: X.sw * -2 });
  // bank on the right, then the flight of steps
  const N = 12, S = (u) => { const q = (1 - u) ** 1.35, y = 1340 + 640 * q; return { y, xl: lerp(190, -40, q), xr: lerp(520, 830, q) }; }; let st = fill(P([[S(1).xl - 8, S(1).y], [S(1).xr + 8, S(1).y], [S(0).xr + 30, 2010], [S(0).xl - 30, 2010]]), K.dark);
  for (let i = N - 1; i >= 0; i--) { const a = S((i + 0.92) / N), c = S((i + 0.12) / N), q = [[a.xl, a.y], [a.xr, a.y], [c.xr, c.y], [c.xl, c.y]], h = c.y - a.y; st += shape(q, K.iron, { w: 4, seed: i, wob: 1, inner: line(Array.from({ length: 14 }, (_, k) => P([[lerp(a.xl, a.xr, k / 13), a.y], [lerp(c.xl, c.xr, k / 13), c.y]], false)).join(""), K.ironD, 4, 0.8) + fill(pathS([[a.xl - 10, a.y - 8], [lerp(a.xl, a.xr, 0.3), a.y - 6], [lerp(a.xl, a.xr, 0.7), a.y - 6], [a.xr + 10, a.y - 8], [c.xr + 10, c.y - h * 0.3], [lerp(c.xl, c.xr, 0.74), c.y - h * (0.2 + 0.3 * hash(i))], [lerp(c.xl, c.xr, 0.5), c.y - h * 0.6], [lerp(c.xl, c.xr, 0.3), c.y - h * (0.2 + 0.3 * hash(i + 4))], [c.xl - 10, c.y - h * 0.3]], true, 0.5), i > 6 ? mix(K.sS, K.snowW, 0.4 * on) : K.sS) }) + line(P([[c.xl, c.y], [c.xr, c.y]], false), K.ironL, 5) ; }
  const pr = []; for (let i = 0; i < 9; i++) { const u = (Math.floor(i * 1.25) + 0.45) / N, q = S(u); pr.push([lerp(q.xl, q.xr, i % 2 ? 0.62 : 0.4), q.y, lerp(60, 120, (1 - u) ** 1.3), { sq: 0.36, ang: 180 + j(i, 9) }]); }
  st += prints(pr, { col: K.sD, lit: K.sL });
  // rail on the left only (Hana stays free)
  const rail = (dy, w0) => { const a = S(1), c = S(-0.02); return P([[a.xl - 14, a.y - 262 * dy], [c.xl - 90, c.y - 520 * dy]], false); }; for (const u of [1, 0.72, 0.42, 0.1]) { const q = S(u), h = lerp(520, 262, u); st += line(P([[q.xl - lerp(50, 14, u), q.y + 6], [q.xl - lerp(64, 14, u), q.y - h]], false), E.ink, lerp(26, 15, u)) + line(P([[q.xl - lerp(50, 14, u), q.y + 6], [q.xl - lerp(64, 14, u), q.y - h]], false), K.iron, lerp(16, 8, u)); }
  for (const d of [0.52, 1]) st += line(rail(d), E.ink, d === 1 ? 24 : 16) + line(rail(d), K.iron, d === 1 ? 14 : 8) + (d === 1 ? line(rail(d + 0.012), K.ironL, 4) : ""); { const a = S(1), c = S(0); st += snowOn([c.xl - 90, c.y - 526], [a.xl - 14, a.y - 266], 15, { seed: 6, cols: nightSnow(), w: 3, per: 54 }); }
  b += st; const f = humps(690, 1180, 1760, 130, { sink: -1, seed: 5, cols: nightSnow(), per: 120, yb: 2010 }) + line("M960,1700l-14,-120M948,1620l-34,-46M954,1650l36,-58", K.bark, 9) + line("M912,1572l6,-6M990,1590l6,-4M945,1578l0,-6", K.sL, 12, 0.9);
  X.places = { lamp: [lx, L.y + 128], foot: F, top: [430, 1960] }; return { b, m: fill(pathS([[600, 1366], [700, 1330], [830, 1344], [860, 1382], [720, 1398]], true, 0.8), K.sD, 0.5), f, light: glow(lx, L.y + 140, 330, E.lamp, 0.12 * on, 4) + glow(760, 1300, 380, E.lamp, 0.05 * on, 6, 0.5), lanes: [[-60, 200], [920, 1140]] };
};
// EMPTY: the ground from a little above. ground point (u -1..1 across, d 0 near .. 1 far) on the drag mark's own curve
const TRK = (u) => { const q = clamp(u) ** 0.62, z = 1 - q; return { x: 470 + 330 * Math.sin(q * 1.9) * 0.9 - 40 * q, y: lerp(1330, 640, q), k: lerp(1, 0.17, q) }; };
export function trail(u, side = -1) { const a = TRK(u); return { x: r1(a.x + side * 178 * a.k), y: r1(a.y + side * 8 * a.k), s: r1(58 * a.k) }; }
V.EMPTY = (t, o, X) => {
  const v = TP.VIEWS.EMPTY, on = X.on, fr = clamp(o.fresh ?? 0), lx = 928 + X.sw * 10; let b = skyNight(560);
  b += fill(pathS([[-90, 520], [160, 470], [480, 500], [800, 455], [1170, 500], [1170, 700], [-90, 700]], true, 0.6), M.far) + hamlet(330, 590, 50, t); for (const [x, y, h, s] of [[60, 640, 480, 3], [210, 630, 330, 7], [610, 620, 340, 5], [720, 640, 430, 8], [500, 616, 250, 6]]) b += cedar(x, y, h, { seed: s, col: mix(M.far, M.sky, 0.4), snowCol: mix(K.sS, K.sD, 0.4) });
  const fl = P([[-90, 612], [1170, 612], [1170, 2000], [-90, 2000]]); b += fill(fl, mix(K.sD, K.sS, 0.28));
  // the line on the left, fresh from the train: blown bare
  b += fill(P([[-90, 1130], [420, 612], [500, 612], [-90, 1420]]), mix(M.sky, K.sD, 0.5)) + line(Array.from({ length: 15 }, (_, i) => { const q = (i / 15) ** 1.8, a = [lerp(478, -190, q * 1.12), lerp(620, 1330, q * 1.12)], w = lerp(16, 210, q); return P([[a[0] - w * 0.55, a[1] - w * 0.05], [a[0] + w * 0.4, a[1] + w * 0.12]], false); }).join(""), K.woodD, 12) + line(P([[-90, 1180], [432, 614]], false), K.ironD, 12) + line(P([[-90, 1348], [482, 614]], false), K.ironD, 14) + line(P([[-90, 1174], [430, 614]], false) + P([[-90, 1341], [480, 614]], false), K.ironL, 5);
  const pl = [[-90, 1462], [520, 612], [1170, 612], [1170, 2000], [-90, 2000]]; b += fill(P(pl), K.sS) + clip(P(pl), pool(620, 1290, 640, 420, on, 7) + fill(pathS([[-90, 1800], [400, 1830], [800, 1790], [1170, 1830], [1170, 2010], [-90, 2010]], true, 0.6), mix(K.sD, K.sS, 0.45)) + TT.dabs([0, 700, 1100, 1900], 80, 31, [K.s, K.sD, K.sL], 70, 7, 0.38))
    + line(P([[-90, 1484], [514, 622]], false), K.ironD, 16) + snowOn([-90, 1456], [520, 606], 20, { seed: 4, cols: nightSnow(), w: 3.5, open: true, per: 64 });
  // shelter corner on the right, bench with its two cushions: nobody
  const w = [[840, 380], [1170, 330], [1170, 1010], [840, 880]]; b += planks(w, 6, { cols: lit3().map((c) => mix(K.wood, c, 0.65 * on)), seam: K.litS, seed: 6, grain: 3, sw: 3.5 }) + bench(862, 1250, 838, 130, { w: 4, lit: 1 }) + snowOn([836, 884], [1170, 1012], 18, { seed: 3, cols: nightSnow(), w: 0, open: true })
    + shape([[812, 340], [850, 336], [854, 960], [808, 962]], K.wood, { w: 5, seed: 8, inner: fill(P(box(838, 330, 860, 980)), mix(K.wood, K.litL, 0.55 * on)) }) + shape([[720, 330], [1170, 240], [1170, 300], [720, 376]], K.woodB, { w: 5, seed: 5 }) + icicles([740, 372], [1150, 300], 13, { seed: 14, len: 56, w: 2.5, col: mix(M.ice, K.sS, 0.3) }) + snowOn([704, 330], [1175, 236], 62, { seed: 6, cols: nightSnow(), w: 5 }) + lampShade(lx, 474, 128, { on, cord: 320, ang: X.sw * -3 }) + snowman(660, 800, 118);
  // the drag mark: wide, flat, its two edges pushed up
  const n = 22, L = [], R = []; for (let i = 0; i <= n; i++) { const a = TRK(i / n), h = 104 * a.k; L.push([a.x - h * (1 + j(i * 3, 0.06)), a.y]); R.push([a.x + h * (1 + j(i * 5, 0.06)), a.y + 4 * a.k]); }
  L.unshift([L[0][0] + 30, L[0][1] + 62]); R.unshift([R[0][0] - 24, R[0][1] + 66]);
  const dm = pathS(L.concat(R.slice().reverse()), true, 0.6); let fold = ""; for (let i = 1; i < 26; i++) { const u = i / 26, a = TRK(u), q = (hash(i * 3.3) * 1.5 - 0.75) * 104 * a.k, c = TRK(Math.min(1, u + 0.09 * (0.6 + hash(i)))); fold += P([[a.x + q, a.y], [c.x + q * c.k / a.k, c.y]], false); }
  const inL = P(cut([[-90, 1700], [130, 1040], [520, 905], [900, 880], [1170, 1000], [1170, 1700]], 3, 14, 90)), press = (a, c) => mix(a, c, 0.5 * fr);
  const sideL = pathS([...L.map((p) => [p[0] - 14, p[1]]), ...L.slice().reverse().map((p, i) => { const a = TRK((L.length - 1 - i) / n); return [p[0] + (26 + 22 * hash(i * 3)) * a.k, p[1]]; })], true, 0.5);
  let m = fill(dm, press(mix(K.sS, K.sD, 0.42), K.sS)) + clip(dm, clip(inL, fill(dm, press(mix(K.snowWS, K.snowW, 0.3 * on), K.snowW))) + fill(sideL, K.sD, 0.7 * (1 - 0.6 * fr)) + line(fold, mix(K.snowW, K.s, 0.4), 4, 0.5 * (1 - 0.5 * fr))); let cL = "", cS = ""; for (const [E1, sd] of [[-1, 3], [1, 40]]) for (let i = 0; i < 30; i++) { const u = (i / 30) ** 1.25, a = TRK(u), h = 104 * a.k * (1 + j(sd + i, 0.05)), r = a.k * (9 + 34 * hash(sd + i * 3.1) ** 2), x = a.x + E1 * (h + r * 0.4), y = a.y + (1 - u) * 30 * j(sd + i * 7, 1); if (hash(sd + i * 1.3) < 0.22) continue; cS += pathS([[x - r, y + r * 0.42], [x - r * 0.5, y - r * 0.4], [x + r * 0.5, y - r * 0.45], [x + r * 1.05, y + r * 0.4], [x, y + r * 0.62]], true, 0.9); cL += pathS([[x - r * 0.62, y + r * 0.02], [x - r * 0.1, y - r * 0.42], [x + r * 0.62, y - r * 0.12], [x + r * 0.1, y + r * 0.12]], true, 0.9); }
  m += fill(cS, mix(K.sS, K.snowWS, 0.5 * on), 1 - 0.5 * fr) + fill(cL, mix(K.sL, K.snowWL, 0.7 * on), 0.95);
  // the boot's dent, two pairs of prints that stop
  m += fill(pathS(cut([[v.boot.x - 232, v.boot.y + 66], [v.boot.x - 110, v.boot.y + 20], [v.boot.x + 150, v.boot.y + 24], [v.boot.x + 226, v.boot.y + 66], [v.boot.x + 110, v.boot.y + 106], [v.boot.x - 130, v.boot.y + 110]], 5, 8, 80), true, 0.75), mix(K.sD, K.snowWS, 0.35)) + prints([[150, 1500, 110], [236, 1530, 112], [742, 1470, 104, { ang: 20 }], [840, 1500, 106, { ang: 14 }], [890, 1370, 92, { ang: 40 }], [120, 1640, 118, { ang: -8 }], [216, 1690, 120, { ang: -4 }]].map(([x, y, s, q]) => [x, y, s, { sq: 0.5, ...q }]), { col: K.sD, lit: K.snowWL, lw: 5 });
  X.places = { lamp: [lx, 480], boot: [v.boot.x, v.boot.y], snowman: [660, 800] };
  return { b, m, f: humps(-90, 510, 1905, 90, { sink: 1, seed: 23, cols: nightSnow(), per: 150 }) + humps(610, 1170, 1912, 84, { sink: -1, seed: 29, cols: nightSnow(), per: 150 }), light: glow(lx, 500, 380, E.lamp, 0.12 * on, 4) + glow(620, 1290, 480, E.lamp, 0.045 * on, 8, 0.55), lanes: [[-60, 1140]] };
};
export const STATION_VIEWS = Object.keys(V);
export function station(view, t = 0, o = {}) {
  if (!V[view]) throw new Error(`tt station: no view "${view}" (have ${STATION_VIEWS.join(", ")})`);
  const w = typeof o.wind === "function" ? clamp(o.wind(t)) : o.wind ?? 0, on = clamp(o.lamp ?? 1) * flick(t);
  const X = { on: Math.min(1, on), tr: clamp(o.trampled ?? 0.4), sw: (o.sway ?? 0.25) * (1 + 3 * w) * Math.sin(t * 1.5) + 0.5 * w * Math.sin(t * 3.7), places: {} };
  const q = V[view](t, o, X), F = fall(t, { wind: o.wind ?? 0, amt: o.snow ?? 1, lanes: q.lanes, seed: 5 + STATION_VIEWS.indexOf(view) * 17, dir: view === "FACE_T" ? 1 : -1 });
  return { back: q.b + F.far, mid: q.m + (view.startsWith("FACE") ? F.mid : ""), front: q.f + (view.startsWith("FACE") ? "" : F.mid) + F.near, light: q.light, at: (nm) => { const p = X.places[nm]; if (!p) throw new Error(`tt station ${view}: no place "${nm}" (have ${Object.keys(X.places).join(", ")})`); return { x: p[0], y: p[1] }; }, places: Object.keys(X.places) };
}
