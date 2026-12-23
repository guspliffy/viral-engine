// Teke Teke, home: UNDER THE TABLE (A4), typed from key-I5. Called by legend-tt-home.mjs only (header there).
import { TT, INK, E, K, mix, hash, lerp, clamp, r1, j, P, S, R, fill, line, ink, clip, blob, linear, radial, face, wood, boards, mats, quilt } from "./legend-tt-home-kit.mjs";
// the heater's light: trembles a little, always; o.flicker 1 = it ducks (use a short 0 -> 1 -> 0)
export const heat = (t, o = {}) => clamp((o.lamp ?? 1) * (1 - 0.72 * (o.flicker ?? 0)) * (0.95 + 0.03 * Math.sin(t * 7.3) + 0.025 * Math.sin(t * 17.1 + 1)), 0, 1);
export function under(X, t, o) {
  const h = heat(t, o), hot = mix("#5a2420", E.heat, h), hotL = mix("#7c3420", E.heatL, h), dark = "#1a0e1e", br = (c, u) => mix(c, "#24101f", (1 - h) * (u ?? 0.62));
  let s = fill(R(-120, -120, 1200, 2040), dark);
  // the far quilt behind the dark: only a hint, so that two eyes can stand in it
  s += fill(S([[250, 440], [420, 470], [560, 452], [520, 500], [430, 540], [330, 590]]), mix(dark, K.qRose, 0.35 * h)) + fill(S([[1000, 440], [890, 462], [905, 520], [960, 575]]), mix(dark, K.qRose, 0.3 * h)) + line(X, P([[330, 470], [310, 640], [318, 800]], false) + P([[470, 500], [452, 650], [470, 790]], false) + P([[640, 480], [650, 640], [636, 800]], false), mix(dark, K.qPur, 0.45), 4, 0.7);
  // mats
  const q = [[180, 745], [1000, 745], [1900, 2060], [-700, 2060]], f = face(q);
  s += mats(X, f, { us: [0, 0.34, 0.8, 1], vs: [0, 0.3, 0.66, 1], rows: 66, cols: 74, lw: 1.5, bw: 0.013, bv: 0.012 });
  s += fill(R(-120, 720, 1200, 1500), linear(X, 0, 740, 0, 1290, [[0, dark, 0.97], [0.18, dark, 0.74], [0.42, "#3a1220", 0.34], [0.75, "#3a1220", 0]]));
  s += fill(blob(560, 1330, 520, 210, 5, 0.05), E.heat, 0.16 * h, "screen") + fill(blob(560, 1350, 330, 125, 9, 0.06), E.heatL, 0.13 * h, "screen");
  // the table from below: boards, frame, beam
  s += boards(X, face([[-140, -40], [1220, -40], [1010, 300], [230, 300]]), 13, { col: br(K.wood, 0.3), lit: br(K.woodL, 0.3), dark: br(K.woodD, 0.4), seed: 4 });
  const side = (m, sd) => { const x = (v) => (m ? 1236 - v : v), W = (pts) => pts.map(([a, b]) => [x(a), b]); const fr = face(W([[-20, 95], [138, 218], [272, 398], [318, 450]])); void fr; let g = ""; for (const [a, b, c, d] of [[8, 150, 118, 268], [60, 172, 196, 330], [150, 282, 246, 406], [36, 120, 98, 190]]) g += P([[x(a), b], [x((a + c) / 2 + 6), (b + d) / 2], [x(c), d]], false);
    const main = W([[-130, -20], [98, 205], [135, 215], [278, 400], [276, 446], [250, 446], [-130, 60]]), low = W([[135, 215], [292, 212], [316, 396], [278, 400]]), foot = W([[278, 402], [324, 402], [330, 450], [274, 448]]);
    return fill(P(low), br(K.woodD)) + line(X, P([[x(180), 226], [x(252), 330], [x(300), 384]], false) + P([[x(232), 224], [x(284), 300]], false), br(K.grain), 4) + ink(X, P(low), 7, sd) + fill(P(main), br(K.woodL, 0.3)) + clip(P(main), fill(P(W([[-130, 20], [250, 446], [276, 446], [-130, -5]])), br(K.woodD), 0.38) + line(X, P(W([[98, 208], [135, 218], [276, 402]]), false), hotL, 7, 0.85)) + line(X, g, br(K.grain), 3.4, 0.85) + ink(X, P(main), 8, sd + 1) + fill(P(foot), hot) + ink(X, P(foot), 7, sd + 2); };
  s += side(0, 3) + side(1, 8);
  const beam = [[108, 84], [1200, 68], [1200, 196], [100, 212]]; let bg = "";
  for (const [x, y, l] of [[150, 100, 130], [215, 134, 210], [130, 152, 170], [440, 104, 170], [480, 126, 330], [520, 150, 270], [390, 178, 380], [690, 98, 330], [820, 148, 160], [900, 114, 170], [560, 174, 90], [930, 172, 150], [250, 184, 90]]) bg += `M${x},${y}q${r1(l * 0.25)},${r1(-9)} ${r1(l * 0.5)},${r1(-2)}t${r1(l * 0.5)},${r1(-3)}`;
  s += fill(P(beam), br(mix(K.woodD, K.qPur, 0.12))) + clip(P(beam), fill(R(90, 120, 1200, 214), linear(X, 0, 120, 0, 208, [[0, hot, 0], [1, hot, 0.42]])) + line(X, bg, br(K.grain, 0.3), 5)) + fill(P([[100, 200], [1200, 184], [1200, 201], [100, 213]]), hot) + ink(X, P(beam), 9, 11);
  // the heater: housing with three leaf sprays, frame, slats
  const hs = [[296, 210], [1024, 206], [1018, 330], [316, 330]]; let lv = ""; for (const cx of [457, 664, 870]) for (const [a, l, w] of [[-2.95, 92, 11], [-2.32, 78, 13], [-1.571, 54, 13], [-0.82, 78, 13], [-0.19, 92, 11]]) { const x = cx + Math.cos(a) * 14, y = 278, c = Math.cos(a), n = Math.sin(a); lv += S([[x, y], [x + c * l * 0.6 - n * w, y + n * l * 0.6 + c * w], [x + c * l, y + n * l], [x + c * l * 0.6 + n * w, y + n * l * 0.6 - c * w]], true, 0.9); }
  s += fill(P(hs), linear(X, 0, 205, 0, 330, [[0, br(K.woodD)], [1, mix(br(K.wood), hot, 0.4)]])) + ink(X, P(hs), 7, 14) + fill(lv, mix(K.wood, "#f28a34", 0.2 + 0.72 * h));
  const fo = S([[318, 296], [660, 293], [1000, 296], [1018, 312], [960, 432], [925, 456], [660, 458], [385, 458], [346, 434], [304, 316]], true, 0.35), fi = P([[338, 322], [982, 320], [908, 442], [384, 443]]);
  s += fill(fo, mix(K.woodL, hot, 0.45 * h)) + fill(P([[318, 293], [1000, 293], [1008, 304], [312, 304]]), hotL) + fill(P([[362, 446], [946, 444], [926, 457], [384, 458]]), hotL) + fill(fi, mix("#4c1a1c", "#a8301c", h));
  const slot = (v0, v1) => { let d = "", n = 17; for (let i = 0; i < n; i++) { const F = (u, v) => [lerp(lerp(357, 392, v), lerp(968, 908, v), u), lerp(321, 428, v)], a = (i + 0.16) / n, b = (i + 0.82) / n; d += P([F(a, v0), F(b, v0), F(b, v1), F(a, v1)]); } return d; };
  s += fill(slot(0, 0.53) + slot(0.76, 0.99), linear(X, 340, 0, 985, 0, [[0, mix("#8a3018", "#ff9a24", h)], [0.3, mix("#a04020", "#ffc63c", h)], [0.6, mix("#a04020", "#ffd24a", h)], [1, mix("#8a3018", "#ff8a20", h)]])) + fill(P([[372, 381], [944, 379], [932, 398], [380, 400]]), mix("#7a2418", "#ee5a20", h)) + line(X, fi, INK, 4.5) + ink(X, fo, 8, 17);
  s += fill(P([[384, 460], [926, 458], [1010, 640], [300, 640]]), linear(X, 0, 458, 0, 640, [[0, E.heat, 0.5 * h], [0.5, E.heat, 0.14 * h], [1, E.heat, 0]]));
  // quilts that hang left and right
  const mL = (u, v) => { const xo = lerp(-150, -170, v), top = lerp(108, 470, u), yb = lerp(1230, 600, Math.max(0, u) ** 1.7), wv = 26 * Math.sin(u * 10 + 0.6) * v; return [lerp(-150, lerp(262, 118, v) + 40 * Math.sin(v * 3), u) + wv + (xo + 150), lerp(top, yb, v)]; };
  const mL2 = (u, v) => [lerp(190, 418, u) - v * lerp(150, 60, u) + 20 * Math.sin(u * 7 + v * 3), lerp(446, 455, u) + v * lerp(330, 215, u)];
  const mR = (u, v) => [lerp(958, 1250, u) + 38 * v * (1 - u) + 14 * Math.sin(v * 5 + u * 5), lerp(438, 380, u) + v * lerp(760, 900, u)];
  s += fill(S([[-140, 560], [120, 520], [250, 640], [190, 800], [60, 980], [-140, 1180]]), mix(K.qMar, dark, 0.62)) + line(X, P([[150, 560], [96, 780], [20, 960]], false) + P([[220, 600], [170, 760]], false), mix(K.qMar, dark, 0.85), 7);
  s += quilt(X, mL2, 2, 1, { seed: 4, cells: [3, 13], shade: [[0.72, 0.09, 0.45], [0.2, 0.06, 0.4]], lit: [[0.9, 0.05, 0.35]], w: 8 }) + quilt(X, mL, 2, 3, { seed: 3, cells: [2, 6, 13, 3, 11, 9], shade: [[0.5, 0.05, 0.4], [0.1, 0.1, 0.5]], lit: [[0.86, 0.05, 0.3]], w: 8 }) + quilt(X, mR, 2, 4, { seed: 8, cells: [7, 6, 13, 3, 12, 8, 3, 13], shade: [[0.3, 0.06, 0.45], [0.7, 0.06, 0.4]], lit: [[0.05, 0.04, 0.4]], w: 8 });
  // light of the room through the stitches of the left quilt: a few tiny warm slits
  let sl = ""; for (let i = 0; i < 9; i++) { const p = mL(0.5 + 0.004, 0.08 + i * 0.1), e = mL(0.5 + 0.004, 0.115 + i * 0.1); sl += P([p, e], false); } s += line(X, sl, "#ffe9b0", 4.5, 0.9);
  const back = s;
  // the near hem: lies across the bottom; o.lift heaves its right half up, the light of the room falls in under it
  const l = clamp(o.lift ?? 0), lx = o.liftX ?? 0.66, hump = (u) => l * 190 * Math.exp(-(((u - lx) / 0.2) ** 2)), top = (u) => 1722 + 58 * Math.sin(u * 4.4 + 0.3) * (1 - u) - 420 * Math.max(0, u - 0.4) ** 1.3 - hump(u), mF = (u, v) => [lerp(-140, 1230, u) + (v - 0.2) * 60 * (u - 0.3), top(u) + v * lerp(400, 560, u) + 12 * Math.sin(u * 15) * (1 - v)];
  let fr = ""; const E0 = []; for (let i = 0; i <= 24; i++) E0.push(mF(i / 24, 0));
  fr += fill(S([...E0.map(([x, y]) => [x + 6, y - 20 - hump((x + 140) / 1370) * 0.12]), ...E0.slice().reverse().map(([x, y]) => [x, y + 30])], true, 0.5), "#2a0e18", 0.55);
  if (l > 0.01) { const a = [], b = []; for (let i = 0; i <= 14; i++) { const u = lx - 0.3 + 0.6 * i / 14, p = mF(u, 0); a.push([p[0], p[1] + 6]); b.push([p[0], p[1] + hump(u) * 0.62 + 6]); } X.gap = [a, b]; }
  fr += quilt(X, mF, 5, 2, { seed: 9, cells: [7, 6, 5, 13, 3, 3, 8, 6, 7, 13], res: 24, vs: (b) => [0, 0.72, 1][b], shade: [[0.36, 0.035, 0.4], [0.62, 0.05, 0.45], [0.9, 0.03, 0.4]], lit: [[0.45, 0.035, 0.28], [0.78, 0.05, 0.28]], w: 8 });
  if (X.gap) { const [a, b] = X.gap, d = S(a.concat(b.reverse()), true, 0.6); fr += fill(d, "#160a18") + clip(d, fill(S(b.map(([x, y]) => [x, y - 34]).concat(b.slice().reverse().map(([x, y]) => [x, y + 40])), true, 0.6), "#ffb45c", 0.8 * l)) + ink(X, d, 7, 23); }
  // a lost thing: a wooden top (somebody small once played here)
  const tp = (x, y, k) => { const V = (a, b) => [x + (a * 0.94 - b * 0.34) * k, y + (a * 0.34 + b * 0.94) * k], d = S([V(-0.5, -0.16), V(0, -0.3), V(0.5, -0.16), V(0.42, 0.06), V(0.06, 0.46), V(-0.06, 0.46), V(-0.42, 0.06)], true, 0.7); return fill(blob(x + 4, y + k * 0.42, k * 0.62, k * 0.13, 3), "#3a1220", 0.6) + fill(P([V(-0.05, -0.62), V(0.05, -0.62), V(0.05, -0.2), V(-0.05, -0.2)]), K.qTan) + fill(d, K.qOr) + clip(d, fill(P([V(0.1, -0.4), V(0.7, -0.4), V(0.5, 0.6), V(0, 0.6)]), K.qRose, 0.8) + line(X, P([V(-0.6, -0.02), V(0.6, -0.02)], false), K.thread, 6)) + ink(X, d, 5, 4); };
  X.at.table = [540, 140]; X.at.heater = [660, 380]; X.at.eyes = [845, 700]; X.at.lift = mF(lx, 0); X.at.mat = [560, 1330];
  const light = fill(R(-120, -120, 1200, 2040), radial(X, 560, 1080, 900, 1180, [[0, "#1c0a1c", 0], [0.62, "#1c0a1c", 0], [1, "#1c0a1c", 0.36]])) + (h < 0.9 ? fill(R(-120, -120, 1200, 2040), "#1c0a1c", (0.9 - h) * 0.62) : "");
  return { back: back + tp(958, 1452, 74), mid: "", front: fr, light, rim: { x: 660, y: 420, col: E.rimWarm, a: h } };
}
