//HEADER
import * as YW from "./legend-yw-look.mjs";
import * as YP from "./legend-yw-plan.mjs";
import * as K from "./legend-yw-church2.mjs";
const { M, E, INK, mix, hash, lerp, clamp } = YW;
const { P, C, O, oval, quad, seg, fill, line, form, pen, clip, g, grad, face, boards, beam, jit, r2, sm, DK, mid2 } = K;
const VIEWS = {};
const pts = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
// ================================================================ CUT: one geometry for everything that stands on this floor
export const CUT = {
  seatK: 2.67, legK: 1.23,                                            // head centre -> seat -> floor, in head heights k (the same 2.67 as BENCH: 850 -> 1450 at k 225)
  row: (r, u) => { const [x, y, k] = YP.seat("CUT", u, "teacher"); return [x + r * YP.VIEWS.CUT.rows, y + 0.05 * k, k]; },   // r 0 = the last bench .. 3
  seat: (r, u) => { const [x, y, k] = CUT.row(r, u); return [x, y + 2.67 * k, k]; },          // the wood under a person at seat number u
  floor: (r, u) => { const [x, y, k] = CUT.row(r, u); return [x, y + 3.9 * k, k]; },          // the floor under the bench there
  front: 1690,                                                        // the cut edge of the floor
};
const lerpDoor = (u, v) => { const f = face([[292, 640], [440, 585], [440, 1642], [292, 1494]]); return f(u, v); };
// outside: sky, moon, firs, snow field; everything left of the wall
function outside(X, x1) {
  const d = X.day; let [gd, gu] = grad("l", [0, -120, 0, 1040], [[0, mix(M.sky, INK, 0.12 * (1 - d))], [0.5, M.sky], [1, mix(M.sky, M.sky2, 0.75)]]), s = gd + fill(quad(-160, -160, x1, 1200), gu), st = "";
  for (let i = 0; i < 15; i++) st += oval(-20 + 330 * hash(i * 3 + 2), -20 + 760 * hash(i * 5 + 1), 1.4 + 1.8 * hash(i)); s += fill(st, M.snowL, 0.75 * (1 - d) * (0.92 + 0.08 * Math.sin(X.t * 3)));
  if (d < 1) { const [mx, my, r] = [86, 96, 58], [hd, hu] = grad("r", [mx, my, r * 3.4], [[0, M.sky2, 0.65], [0.3, M.sky2, 0.4], [1, M.sky2, 0]]); s += hd + fill(oval(mx, my, r * 3.4), hu, (1 - d)) + g(form(oval(mx, my, r), M.snowL, 4, fill(oval(mx + 12, my + 12, r * 0.98), mix(M.snow, M.snowS, 0.25)) + fill(oval(mx + 26, my + 24, r * 0.8), mix(M.snow, M.snowS, 0.45)) + fill(oval(mx - 18, my - 14, 13, 11) + oval(mx + 10, my + 14, 17, 13) + oval(mx + 24, my - 18, 8, 7) + oval(mx - 22, my + 18, 7, 6) + oval(mx - 4, my - 32, 6, 5), M.snowS, 0.7)), 0, 0); if (d > 0) s += ""; }
  if (d > 0) { let c = ""; for (const [x, y, l] of [[40, 250, 150], [150, 330, 190], [20, 470, 160], [170, 560, 140]]) c += C([[x - l, y], [x - l * 0.4, y - 16], [x + l * 0.2, y - 9], [x + l, y + 3], [x + l * 0.3, y + 14], [x - l * 0.5, y + 12]], true, 0.6); s += fill(c, mix(M.cloud, "#ffffff", 0.4), 0.7 * d); }
  // far wood: three layers of firs, darker and nearer
  const fir = (x, y, h, sd, c, dc, lc, sn, w) => { const N = 7, L = [], R = []; for (let i = 0; i <= N; i++) { const v = i / N, q = h * 0.24 * Math.pow(v, 0.85) * (0.85 + 0.3 * hash(sd + i)); L.push([x - q * 0.5, y - h + h * v * 0.94 - h * 0.05], [x - q * (1 + 0.1 * jit(sd + i)), y - h + h * v * 0.94 + h * 0.02]); R.push([x + q * 0.5, y - h + h * v * 0.94 - h * 0.05], [x + q * (1 + 0.1 * jit(sd + i * 2)), y - h + h * v * 0.94 + h * 0.02]); } const bd = P([[x, y - h * 1.02], ...R, [x, y + 6], ...L.reverse()]); let snw = ""; if (sn) for (let i = 1; i <= N; i++) { const v = i / N, q = h * 0.24 * Math.pow(v, 0.85), e = hash(sd + i * 9) < 0.5 ? -1 : 1, yy = y - h + h * v * 0.94; snw += C([[x + e * q * 0.15, yy - h * 0.05], [x + e * q * 0.6, yy - h * 0.035], [x + e * q * 1.02, yy + h * 0.014], [x + e * q * 0.66, yy + h * 0.004], [x + e * q * 0.4, yy - h * 0.006]], true, 0.5); }
    return w ? form(bd, c, w, fill(P([[x + h * 0.02, y - h * 1.1], [x + h, y - h], [x + h, y + 20], [x - h * 0.03, y + 20]]), dc, 0.75) + line(pts(8, (u) => [x - h * 0.2 * u, y - h * (0.85 - u * 0.75)]).map((p, i) => seg(p, [p[0] - 8, p[1] + 16 + i])).join(""), lc, 2.4, 0.5), sd) + line(snw, INK, 3) + fill(snw, M.snow) : fill(bd, c); };
  const far = mix(M.fir, mix(M.sky, M.sky2, 0.5), 0.62), mid = mix(M.firD, M.sky, 0.45); let a = ""; for (let i = 0; i < 11; i++) a += fir(-60 + i * 34 + jit(i, 10), 1010, 200 + 130 * hash(i * 7), i, far); for (let i = 0; i < 6; i++) a += fir(-40 + i * 52 + jit(i * 3, 12), 1026, 270 + 150 * hash(i * 5 + 1), 30 + i, mid); s += a;
  s += fir(-28, 1090, 640, 51, M.fir, M.firD, M.firL, 1, 4.5) + fir(118, 1052, 380, 57, M.fir, M.firD, M.firL, 1, 4);
  // the field, in long blue folds
  s += form(C([[-200, 1032], [-20, 1012], [90, 1024], [220, 1002], [420, 1010], [420, 2100], [-200, 2100]], true, 0.4), M.snow, 0) + line(O([[-200, 1032], [-20, 1012], [90, 1024], [220, 1002], [420, 1010]], 0.4), mix(M.snowD, INK, 0.4), 3, 0.7);
  s += fill(C([[-200, 1070], [-40, 1096], [110, 1076], [260, 1098], [420, 1080], [420, 1120], [250, 1136], [60, 1112], [-200, 1136]], true, 0.6), M.snowS, 0.8) + fill(C([[-200, 1232], [20, 1190], [170, 1216], [420, 1180], [420, 1270], [240, 1300], [60, 1262], [-200, 1330]], true, 0.6), M.snowS, 0.75) + fill(C([[-200, 1410], [0, 1392], [90, 1420], [-20, 1470], [-200, 1500]], true, 0.6), M.snowS, 0.7);
  s += fill(C([[300, 1300], [420, 1240], [420, 1660], [330, 1640], [170, 1560], [240, 1440]], true, 0.6), M.snowS, 0.95) + fill(C([[350, 1380], [420, 1330], [420, 1660], [350, 1650], [280, 1560]], true, 0.6), M.snowD, 0.6);
  let sp = ""; for (let i = 0; i < 34; i++) { const y = 1040 + 560 * hash(i * 3 + 1), l = 8 + 26 * hash(i * 5); sp += `M${Math.round(-60 + 340 * hash(i * 7))} ${Math.round(y)}q${Math.round(l / 2)} ${Math.round(-3 - 3 * hash(i))} ${Math.round(l)} 1`; } s += line(sp, M.snowL, 3, 0.85); let gl = ""; for (let i = 0; i < 16; i++) { const q = 0.5 + 0.5 * Math.sin(X.t * 2.2 + i * 2.1); gl += oval(-40 + 330 * hash(i * 11 + 4), 1050 + 520 * hash(i * 13 + 5), 1 + 2.6 * q); } return s + fill(gl, M.snowL);
}
// one plank bench of CUT, r = row; far end u0, near end u1. Trestles are boards with an arch cut out.
function benchCut(X, r, u0 = -0.58, u1 = 3.56) {
  const w = 5, hw = (k) => 0.38 * k, A = (u, e, dy = 0) => { const [x, y, k] = CUT.seat(r, u); return [x + e * hw(k), y + dy]; }, th = 25, sd = 40 + r * 9; let s = "";
  const sh = pts(6, (q) => { const [x, y, k] = CUT.floor(r, lerp(u0, u1, q)); return [x - 0.5 * k, y + 4]; }).concat(pts(6, (q) => { const [x, y, k] = CUT.floor(r, lerp(u1, u0, q)); return [x + 0.75 * k, y + 14]; })); s += fill(C(sh, true, 0.3), INK, 0.42);
  const leg = (u) => { const [x, y, k] = CUT.seat(r, u), f = CUT.floor(r, u)[1], h = f - y, q = 0.33 * k, c = mix(M.bench, M.benchS, 0.35); return form(P([[x - q * 0.86, y + 10], [x + q * 0.86, y + 10], [x + q * 0.92, y + h * 0.55], [x + q * 1.08, y + h * 0.8], [x + q * 1.06, f], [x + q * 0.52, f], ...pts(6, (z) => [x + q * 0.46 * Math.cos(z * 3.14), f - h * 0.1 - h * 0.34 * Math.sin(z * 3.14)]), [x - q * 0.52, f], [x - q * 1.06, f], [x - q * 1.08, y + h * 0.8], [x - q * 0.92, y + h * 0.55]]), c, w, fill(quad(x - q * 2, y, x + q * 2, y + h * 0.34), M.benchD, 0.75) + fill(P([[x + q * 0.35, y], [x + q * 2, y], [x + q * 2, f], [x + q * 0.6, f]]), M.benchS, 0.8) + line(Array.from({ length: 6 }, (_, i) => { const px = x - q * 0.75 + i * q * 0.28; return O([[px, y + h * (0.3 + 0.2 * hash(i))], [px + jit(i, 5), y + h * 0.55], [px + jit(i * 3, 5), y + h * (0.7 + 0.2 * hash(i * 5))]]); }).join(""), mix(M.benchD, INK, 0.3), 2.1, 0.8) + line(seg([x - q * 0.8, y + h * 0.4], [x - q * 0.94, f - 8]), M.benchL, 2.4, 0.6), 3 + r) + fill(oval(x, f + 3, q * 1.3, 7), INK, 0.3); };
  s += leg(u0 + 0.35) + leg(1.45) ;
  // the long side that we see from the door, then the near end, then the seat
  const side = P([A(u0, -1), A(u1, -1), A(u1, -1, th), A(u0, -1, th)]); s += form(side, M.benchS, w, fill(P([A(u0, -1, th * 0.6), A(u1, -1, th * 0.55), A(u1, -1, th), A(u0, -1, th)]), M.benchD), 2);
  s += leg(u1 - 0.12) + form(P([A(u1, -1), A(u1, 1), A(u1, 1, th), A(u1, -1, th)]), mix(M.bench, M.benchL, 0.25), w, line(oval(A(u1, 0)[0] - 8, A(u1, 0, 12)[1], 20, 8) + oval(A(u1, 0)[0] - 8, A(u1, 0, 12)[1], 9, 4), M.benchS, 2), 5);
  const f = face([A(u0, -1), A(u0, 1), A(u1, 1), A(u1, -1)]); s += boards(f, { n: 2, cuts: [0, 0.53, 1], seed: sd, c: mix(M.bench, M.benchL, 0.25), d: M.benchS, l: M.benchL, w: 3.6, gr: 12, gl: 0.8, knots: 1, kr: 0.012, over: X.frost > 0.01 && r === 0 ? K.frostOn(f, 34, 5, { L: 0.09, h: 0.02, a: 0.8 * X.frost }) : "" }) + pen(f.d, w, 6) + line(seg(A(u0, -1, 3), A(u1, -1, 3)), M.benchL, 3, 0.8);
  return s;
}
VIEWS.CUT = (X, o) => {
  const V = YP.VIEWS.CUT, F = CUT.front, dy = X.day, X0 = 440, W0 = 430, B0 = 1174, dk = DK(), dr = X.door;
  let b = outside(X, 520);
  // ---- the room. Back wall boards, the painted ceiling, floor
  const wallCol = { c: mix(M.wall, M.wallS, 0.35), d: M.wallS, l: M.wallL };
  let room = boards([[270, W0], [1220, W0], [1220, B0], [270, B0]], { dir: "h", n: 12, seed: 11, joints: 1, nails: 1, w: 4, gr: 7, knots: 0.8, kr: 0.012, ...wallCol, over: fill(quad(200, 1010, 1240, B0), M.wallD, 0.45) + fill(quad(200, W0, 1240, W0 + 46), dk, 0.42) });
  // tall shadows of the people climb the wall towards the ceiling (night only)
  if (dy < 1) { const br = 1 + 0.02 * (K.flicker(X.t, 5) - 0.97); let h = ""; for (const [x, w, y] of [[500, 92, 505], [612, 80, 470], [742, 88, 520], [905, 84, 480], [1010, 96, 515], [1130, 88, 488]]) { const Y = B0 - (B0 - y) * br; h += C([[x - w, B0 + 30], [x - w * 0.96, Y + 210], [x - w * 0.74, Y + 140], [x - w * 0.36, Y + 118], [x - w * 0.42, Y + 62], [x - w * 0.26, Y + 8], [x + w * 0.06, Y - 8], [x + w * 0.36, Y + 18], [x + w * 0.42, Y + 72], [x + w * 0.34, Y + 120], [x + w * 0.8, Y + 150], [x + w, Y + 220], [x + w * 1.02, B0 + 30]], true, 0.5); } room += fill(h, mix(M.wallD, INK, 0.25), 0.5 * (1 - dy) * (0.6 + 0.4 * X.lit)); }
  // ceiling: boards with the kurbits sprays
  const cq = face([[200, 28], [1400, 28], [1230, 384], [330, 384]]); const vines = K.kurbits(["matrix(1.25 0 -.1 .78 560 128)", "matrix(-1.05 0 0 .7 545 150)", "matrix(1.3 0 .16 .8 930 122)", "matrix(-1.2 0 .06 .78 912 140)", "matrix(.95 0 0 .6 640 286)", "matrix(-.95 0 0 .6 622 292)", "matrix(1 0 .1 .62 1010 280)", "matrix(-.95 0 .05 .6 985 288)"], lerp(0.72, 0.9, dy));
  room += boards(cq, { dir: "h", n: 7, seed: 23, joints: 1, nails: 0, w: 3.8, gr: 6, knots: 0.7, c: M.ceil, d: M.ceilS, l: mix(M.ceil, "#ffffff", 0.3), over: vines + fill(P([[200, 330], [1300, 330], [1300, 400], [200, 400]]), dk, 0.35) + (dy < 1 ? fill(C([[500, 384], [470, 260], [540, 190], [600, 250], [620, 384]], true, 0.6) + C([[690, 384], [700, 230], [776, 150], [850, 220], [838, 384]], true, 0.6) + C([[960, 384], [950, 250], [1040, 180], [1120, 250], [1100, 384]], true, 0.6), mix(M.wallD, INK, 0.2), 0.34 * (1 - dy)) : "") });
  // beams: tie beam at the top, plate on the wall, two coming towards us
  const bm = { c: mix(M.beam, M.beamS, 0.25), l: M.beamL, d: M.beamS };
  room += beam(200, 404, 1240, 404, 56, 56, { seed: 61, n: 16, knots: 3, under: 12, ...bm });
  room += form(P([[806, 440], [850, 440], [850, B0 + 4], [806, B0 + 4]]), M.beam, 0) + beam(828, 392, 828, B0 + 6, 48, 50, { seed: 66, n: 13, knots: 2, lit: 1, c: mix(M.post, M.postS, 0.35), l: M.postL, d: M.postS }) + fill(P([[852, 440], [884, 440], [872, B0], [852, B0]]), dk, 0.4);
  room += beam(818, 560, 706, 432, 38, 36, { seed: 68, n: 6, lit: 1, ...bm }) + beam(838, 560, 954, 432, 38, 36, { seed: 69, n: 6, ...bm });
  room += beam(836, 396, 1262, 44, 56, 82, { seed: 70, n: 12, knots: 2, lit: -1, under: 14, ...bm }) + beam(446, 396, 640, 60, 54, 72, { seed: 74, n: 9, lit: -1, under: 14, ...bm });
  room += beam(-100, 18, 1240, 18, 92, 92, { seed: 63, n: 18, knots: 4, under: 16, c: mix(M.beam, M.beamS, 0.35), l: M.beamL, d: M.beamS });
  // the altar at the east end, with its window
  const wf = "M928 636V524C928 470 962 446 988 432C1014 446 1048 470 1048 524V636Z", wy = "M944 632V528C944 486 968 464 988 452C1008 464 1032 486 1032 528V632Z", [wd, wu] = grad("l", [0, 450, 0, 640], [[0, mix(M.sky, INK, 0.1 * (1 - dy))], [1, mix(M.sky, M.sky2, lerp(0.8, 1, dy))]]);
  let win = form(wf, mix(M.beam, M.beamS, 0.4), 4.5, line("M936 640V528C936 480 966 456 988 444", M.beamL, 4, 0.7)) + wd + form(wy, wu, 4, line("M944 560H1032M944 604H1032M988 440V640", INK, 9) + line("M944 560H1032M944 604H1032M988 440V640", M.beamL, 4) + line(K.fern(946, 632, 44, -1, 3) + K.fern(1030, 632, 50, -2.2, 5) + K.fern(990, 602, 30, -1.8, 8), M.frostL, 2, 0.8)); room += win;
  const fc = [[270, B0], [1230, B0], [1300, F], [270, F]], ff = face(fc); room += boards(ff, { dir: "h", cuts: [0, 0.09, 0.2, 0.32, 0.45, 0.59, 0.73, 0.87, 1], seed: 31, joints: 1, w: 4.4, gr: 9, knots: 0.9, kr: 0.012, c: mix(M.floor, M.floorS, 0.25), d: M.floorS, l: M.floorL, over: fill(quad(200, B0, 1300, B0 + 34), INK, 0.4) + (X.frost > 0.01 ? K.frostOn(ff, 20, 71, { L: 0.05, h: 0.012, a: 0.7 * X.frost }) : "") });
  const ax = 906, ay = 640, al = [[ax, ay], [1230, ay], [1230, ay + 16], [ax, ay + 16]]; let alt = fill(P([[ax - 30, 1010], [1230, 1000], [1230, 1186], [ax - 46, 1186]]), INK, 0.3) + form(quad(ax + 14, ay + 10, 1230, 1172), mix(M.wall, M.beam, 0.4), 4.5, fill(quad(ax, 900, 1230, 1180), M.wallD, 0.6) + line(quad(ax + 34, 790, 1230, 1140), M.beamL, 4, 0.6));
  let hem = [], N = 14; for (let i = 0; i <= N; i++) hem.push([lerp(ax - 4, 1230, i / N), 764 + (i % 2 ? 13 : 0)]); let fold = ""; for (let i = 0; i < 11; i++) { const x = ax + 16 + i * 29 + jit(i, 6); fold += C([[x, 660], [x + 5, 700], [x + 3, 760], [x + 13, 762], [x + 12, 700], [x + 6, 662]], true, 0.4); } alt += form(P([[ax - 6, ay], [1230, ay], ...hem.reverse()]), M.altar, 4.5, fill(fold, mix(M.altar, M.wallS, 0.6), 0.75) + line(P([...hem].map(([x, y]) => [x, y - 16]), false), mix(M.vine2, M.altar, 0.25), 4, 0.8) + fill(quad(ax - 10, ay, 1240, ay + 12), mix(M.altar, "#ffffff", 0.45))) + pen(quad(ax - 8, ay - 7, 1240, ay + 6), 4) + fill(quad(ax - 8, ay - 7, 1240, ay + 6), mix(M.altar, "#ffffff", 0.35));
  room += alt; if (o.things !== false) room += K.candle(X, 930, ay - 6, 60, 17, 81) + K.candle(X, 1046, ay - 6, 60, 17, 83);
  // light on the room, before benches: cold pools (or morning) and a dark that starts at the edges
  const [cx, cy] = [628, 520], fc2 = K.fcol(X);
  room += K.gloom([[690, 760, 820, 1010, 0.42]], lerp(0.85, 0.25, dy), mix(mix(M.wallD, INK, 0.55), M.wallS, 0.3)) + K.halo(X, cx, cy - 30, 470, 0.85, 420) + (o.things === false ? "" : K.halo(X, 988, 560, 250, 0.7));
  for (let r = 3; r >= 0; r--) room += benchCut(X, r);
  if (dy > 0) { const q = 0.96 + 0.04 * Math.sin(X.t * 0.8); room += fill(P([[560, 1290], [700, 1262], [860, 1560], [660, 1612]]), E.sunRay, 0.34 * dy * q, "screen") + fill(P([[905, 1330], [1000, 1312], [1110, 1520], [980, 1560]]), E.sunRay, 0.3 * dy * q, "screen"); }
  b += clip(quad(286, -160, 1240, F + 4), room) + fill(quad(X0, -160, X0 + 34, F), INK, 0.26);
  if (o.things !== false) b += K.floorCandle(X, 512, 1600, 96, 0.95, 91) + K.floorCandle(X, 948, 1652, 92, 1, 93);
  const ch = K.chandelier(X, cx, 74, cy, 116, { n: 8, swing: 1.6 * Math.sin(X.t * 1.1) + X.swing }); b += ch.svg;
  // ---- what the cut shows under the floor: the floor's edge, the sill beam, snow, stones, earth
  let u = form(quad(300, F - 2, 1240, F + 20), mix(M.floorL, M.floor, 0.5), 5, fill(quad(300, F + 10, 1240, F + 30), M.floorS) + line(Array.from({ length: 13 }, (_, i) => seg([470 + i * 62 + jit(i, 16), F], [470 + i * 62 + jit(i, 16), F + 20])).join(""), INK, 3));
  u = fill(quad(-160, 1750, 1240, 2100), mix(M.trunkD, M.sky, 0.15 * (1 - dy))) + fill(C([[-200, 1836], [60, 1820], [330, 1848], [620, 1830], [900, 1850], [1300, 1832], [1300, 2100], [-200, 2100]], true, 0.6), mix(M.trunk, M.trunkD, 0.35)) + fill(C([[-200, 1846], [60, 1832], [330, 1860], [620, 1842], [900, 1862], [1300, 1844], [1300, 1872], [900, 1890], [620, 1870], [300, 1888], [-200, 1880]], true, 0.6), mix(M.trunk, M.trunkD, 0.75)) + earthBits() + fill(quad(440, 1700, 1240, 1800), mix(INK, M.trunkD, 0.35)) + stoneRow() + beam(420, 1738, 1260, 1738, 56, 56, { seed: 77, n: 16, knots: 3, c: mix(M.beam, M.beamS, 0.45), l: M.beamL, d: M.beamS }) + u;
  u += K.snowCap(pts(12, (q) => [lerp(446, 1250, q), 1800 + 10 * Math.sin(q * 9)]), 26, { seed: 15 });
  b += u;
  // ---- the cut wall and the door: nearer than the last bench, so it goes over the sitters
  const m = cutWall(X, o, dr);
  // the near snow bank left, cut like the house
  const lip = K.prec(1); void lip; const top = [[-200, 1600], [-60, 1588], [70, 1606], [190, 1596], [300, 1628], [376, 1668], [404, 1682]], bot = [[404, 1748], [280, 1752], [120, 1738], [-40, 1756], [-200, 1742]];
  const front = form(C([...top, ...bot], true, 0.4), M.snowS, 5, fill(C([...top.map(([x, y]) => [x, y + 34]), ...bot.map(([x, y]) => [x, y + 30])], true, 0.4), mix(M.snowS, M.snowD, 0.55)) + line(O(top.map(([x, y]) => [x, y + 8])), M.snowL, 8) + K.crumbs([-60, 1650, 380, 1740], 24, 9, { c: M.snow, a: 0.6 }), 7);
  // ---- light over everybody
  const kh = V.keyhole, bm0 = X.beam * (1 - dy) * (1 - dr); let L = K.halo(X, cx, cy - 34, 300, 0.62) + (o.things === false ? "" : K.halo(X, 512, 1420, 170, 0.6) + K.halo(X, 948, 1470, 170, 0.6) + K.halo(X, 930, 540, 90, 0.8) + K.halo(X, 1046, 540, 90, 0.8));
  if (bm0 > 0.01) L += K.ray([[kh[0] - 2, kh[1] - 4], [kh[0] - 2, kh[1] + 6], [282, 924], [282, 886]], E.greenL, 0.8 * bm0 * K.flicker(X.t, 4), [kh[0], kh[1], 262, 904]) + K.halo(X, kh[0], kh[1], 40, bm0);
  if (dy > 0) { const q = dy * (0.95 + 0.05 * Math.sin(X.t * 0.7)); L += K.ray([[944, 470], [1032, 470], [930, 1130], [640, 1130]], E.sunRay, 0.5 * q, [990, 460, 760, 1120]) + K.ray([[1030, 470], [1120, 440], [1110, 1240], [880, 1240]], E.sunRay, 0.3 * q, [1060, 460, 980, 1220]); if (dr > 0.01) L += K.ray([[300, 700], [440, 640], [600, 1560], [430, 1660]], E.sunRay, 0.24 * q * dr, [330, 900, 600, 1500]); }
  L += K.dust(X, [470, 420, 1070, 1500], 26, 7, { r: 2.6 }) + K.shower(X, [470, 80, 1070, 900], 60, 3);
  return { back: b, mid: m.svg, front, light: L, at: { keyhole: kh, ring: V.ring, chandelier: ch.flames, seat: CUT.seat, floorAt: CUT.floor, gap: CUT.seat(0, YP.SEATS.day.gap), doorway: m.hole, altar: [988, 640], floor: F } };
};
function earthBits() { let a = "", b = "", r = ""; for (let i = 0; i < 16; i++) { const x = -40 + 1160 * hash(i * 3 + 7), y = 1790 + 170 * hash(i * 5 + 3), k = 6 + 15 * hash(i * 7); if (x > 420 && y < 1830) continue; const p = C(Array.from({ length: 6 }, (_, j) => [x + Math.cos(j) * k * (1 + jit(i + j, 0.25)), y + Math.sin(j) * k * 0.7 * (1 + jit(i * 2 + j, 0.25))]), true, 0.6); a += p; b += oval(x - k * 0.25, y - k * 0.25, k * 0.35, k * 0.2); } for (let i = 0; i < 26; i++) r += oval(-40 + 1160 * hash(i * 13), 1770 + 180 * hash(i * 17), 2.2, 1.8); const root = "M250 1752q-8 24-30 34M250 1752q4 26 26 40M250 1752q0 30-6 52M244 1782q-16 8-22 26"; return fill(r, M.step, 0.6) + line(a, INK, 5) + fill(a, mix(M.step, M.trunk, 0.4)) + fill(b, M.snowS, 0.6) + line(root, mix(M.trunk, M.doorL, 0.4), 3.4, 0.8); }
const stoneRow = () => K.stones(P([[430, 1762], [1260, 1762], [1260, 1836], [1080, 1850], [820, 1838], [600, 1852], [430, 1842]]), [430, 1764, 1260, 1850], 70, { seed: 12, w: 5 });
// the outside wall seen at a slant, the log ends of the cut, the door in it
function cutWall(X, o, dr) {
  const V = YP.VIEWS.CUT, W = { c: M.ext, d: M.extS, l: M.extL }, wf = face([[214, 58], [366, -166], [366, 1584], [214, 1432]]); let s = "";
  const hole = P([lerpDoor(-0.02, -0.01), lerpDoor(1, -0.012), lerpDoor(1, 1), lerpDoor(-0.02, 1)]);
  const wall = P([[214, 452], [236, 392], [366, -70], [366, -180], [372, -180], [372, 1600], [214, 1440]]), notHole = `M-200-200H700V2100H-200Z${hole}`;
  // red-brown clapboards, their hard shadow from the roof
  s += clip(notHole, clip(wall, boards(wf, { dir: "h", n: 24, seed: 41, w: 4, gr: 4, gl: 2, knots: 0.35, kr: 0.05, lap: 0.24, ...W, over: fill(P([[214, 330], [214, 520], [246, 480], [366, 120], [366, -170]]), M.extD, 0.7) + fill(P([[330, -200], [380, -200], [380, 1700], [340, 1600], [336, 700]]), M.extD, 0.25) })) + pen("M214 440V1436", 5) + form(P([[208, 430], [230, 412], [230, 1452], [208, 1436]]), mix(M.ext, M.extL, 0.35), 4.5, fill(quad(220, 400, 240, 1470), M.extS, 0.8)), "e");
  // the log ends: this is where the house was cut
  const n = 9, y0 = -150, y1 = 512; for (let i = 0; i < n; i++) { const a = lerp(y0, y1, i / n), c = lerp(y0, y1, (i + 1) / n); s += logEndAt(i, a, c); }
  s += fill(quad(444, -160, 458, 640), INK, 0.3);
  // roof edge: barge boards with snow and icicles
  s += form(P([[336, -250], [430, -250], [212, 474], [150, 460]]), mix(M.roof, M.beam, 0.4), 5.5, fill(P([[396, -250], [440, -250], [212, 480], [186, 474]]), mix(M.roof, INK, 0.55)) + line([0, 1, 2, 3, 4].map((i) => O([[348 + i * 9, -230 + i * 30], [280 + i * 5, 10 + i * 30], [180 + i * 6, 400 - i * 24]])).join(""), mix(M.roof, INK, 0.5), 2.4, 0.8) + line(seg([336, -240], [154, 458]), M.beamL, 5, 0.7), 8);
  const rs = [[300, -250], [262, -90], [222, 60], [186, 200], [152, 330], [126, 432], [140, 470], [160, 462], [186, 372], [226, 220], [268, 62], [314, -110], [352, -250]]; s += K.icicles([[136, 462, 58, 7], [156, 468, 88, 9], [178, 470, 46, 6], [200, 474, 66, 7]]) + form(C(rs, true, 0.45), M.snow, 5, fill(C([[330, -250], [286, -80], [246, 70], [206, 214], [170, 344], [146, 440], [140, 500], [200, 470], [400, -250]], true, 0.4), M.snowS) + line(O([[296, -200], [258, -60], [224, 74], [186, 214], [152, 344], [134, 424]]), M.snowL, 5), 4);
  // the lintel: a beam end near us, running back over the door, snow on it
  s += form(P([[270, 596], [372, 540], [372, 606], [270, 652]]), M.beam, 5, fill(P([[270, 632], [372, 582], [372, 610], [270, 660]]), M.beamS, 0.9) + line(O([[280, 606], [320, 584], [368, 560]]) + O([[284, 622], [330, 600], [366, 584]]), mix(M.beamS, INK, 0.3), 2.2), 5) + K.logEnd([[366, 512], [452, 508], [453, 592], [368, 598]], { seed: 9, w: 5.5 }) + K.icicles([[448, 520, 74, 8], [464, 512, 46, 6]]) + K.snowCap([[262, 590], [300, 566], [340, 542], [376, 518], [420, 508], [466, 514]], 26, { seed: 31 });
  // jambs + threshold; the near post under the lintel is thin (the cut)
  const jf = form(P([lerpDoor(-0.13, -0.004), lerpDoor(0, -0.006), lerpDoor(0, 1.0), lerpDoor(-0.13, 1.0)]), mix(M.beam, M.beamS, 0.2), 5, line(seg(lerpDoor(-0.1, 0.02), lerpDoor(-0.1, 0.98)), M.beamL, 3, 0.7), 6);
  s += jf;
  const sill = form(P([[262, 1494], [292, 1490], [446, 1640], [446, 1676], [262, 1520]]), mix(M.step, M.beam, 0.5), 5, fill(P([[262, 1506], [446, 1656], [446, 1690], [262, 1530]]), M.beamS), 3);
  s += sill + leafCut(X, dr) + form(P([[437, 588], [453, 586], [453, 1662], [437, 1650]]), M.beam, 4.5, fill(quad(446, 560, 460, 1700), M.beamS), 3);
  // the post on its stone under the corner
  s += beam(434, 1660, 434, 1846, 66, 68, { seed: 88, n: 7, lit: -1, c: mix(M.beam, M.beamS, 0.3), l: M.beamL, d: M.beamS }) + form(C([[384, 1846], [396, 1832], [476, 1830], [492, 1844], [490, 1884], [470, 1896], [398, 1894], [382, 1880]], true, 0.4), mix(M.step, M.trunk, 0.25), 5, fill(quad(370, 1868, 500, 1910), mix(M.step, INK, 0.5), 0.7) + line("M398 1840L470 1838", M.snowS, 4, 0.7)) + K.snowCap([[398, 1664], [420, 1656], [446, 1654], [474, 1664]], 20, { seed: 44 });
  // snow the wind pushed through the crack, on the floor inside
  s += form(C([[452, 1650], [474, 1640], [510, 1660], [566, 1668], [628, 1682], [640, 1690], [452, 1692]], true, 0.5), M.snow, 4, fill(C([[452, 1674], [520, 1674], [600, 1684], [650, 1700], [452, 1700]], true, 0.5), M.snowS)) + K.crumbs([460, 1620, 720, 1690], 16, 5);
  return { svg: s, hole };
}
const logEndAt = (i, a, c) => K.logEnd([[366, a + 2], [444, a], [444, c - 1], [366, c + 1]], { seed: 20 + i * 3, w: 5 }) + (hash(i * 7) < 0.6 ? fill(C([[372, c - 5], [396, c - 8], [420, c - 3], [440, c - 6], [438, c + 5], [400, c + 6], [374, c + 4]], true, 0.6), mix(M.firL, M.beamS, 0.45)) : "");
// the plank door of CUT: hinge on the far post, lock near us. dr 0 shut .. 1 swung out into the snow
function leafCut(X, dr) {
  const a = sm(dr) * 1.72, H0 = lerpDoor(0, 0), H1 = lerpDoor(0, 1), c = Math.cos(a), s2 = Math.sin(a), E0 = lerpDoor(1, 0), E1 = lerpDoor(1, 1), k = 186, T = [H0[0] + (E0[0] - H0[0]) * c - k * s2, H0[1] + (E0[1] - H0[1]) * c + 4 * s2], B = [H1[0] + (E1[0] - H1[0]) * c - k * s2, H1[1] + (E1[1] - H1[1]) * c + 4 * s2], fl = T[0] < H0[0], q = [H0, T, B, H1], f = face(q); if (Math.abs(T[0] - H0[0]) < 5) return form(P([H0, [H0[0] + 9, H0[1]], [H1[0] + 9, H1[1]], H1]), M.doorS, 5);
  const wd = Math.abs(T[0] - H0[0]), w = 4.4, dkc = fl ? 0.25 : 0; let s = boards(f, { n: 5, seed: 45, w, gr: 7, knots: 0.9, kr: 0.01, c: mix(M.door, M.doorS, dkc), d: M.doorS, l: M.doorL, over: fill(f.rect(-0.02, -0.02, 1.02, 0.05), INK, 0.4) + fill(f.rect(0, 0.93, 1, 1.02), M.doorD, 0.5) + (X.frost > 0.01 ? K.frostOn(f, 12, 49, { L: 0.07, h: 0.02, a: 0.5 }) : "") });
  const strap = (v) => { const bar = f.rect(0, v - 0.032, 0.99, v + 0.032), e = P([f(0, v - 0.012), f(0.5, v - 0.012), f(0.5, v - 0.024), f(0.66, v), f(0.5, v + 0.024), f(0.5, v + 0.012), f(0, v + 0.012)]); let nl = ""; for (const u of [0.1, 0.34, 0.82]) { const p = f(u, v); nl += oval(p[0], p[1], Math.max(1.4, 3.4 * wd / 150), 3.4); } return form(bar, mix(M.door, M.doorL, 0.3), w, fill(f.rect(0, v + 0.008, 1, v + 0.04), M.doorS, 0.8) + line(seg(f(0.55, v - 0.016), f(0.95, v - 0.014)), M.doorL, 2.4, 0.8), 3) + form(e, M.iron, w * 0.85, fill(f.rect(0, v + 0.002, 0.7, v + 0.03), M.ironS), 4) + fill(nl, INK) + line(seg(f(0.03, v - 0.007), f(0.48, v - 0.007)), M.ironL, 1.8, 0.7); };
  s += strap(0.13) + strap(0.86) + K.snowCap([f(0.04, 0.826), f(0.4, 0.826), f(0.9, 0.826)], 9, { w: 3, seed: 5 }) + pen(f.d, 5.5, 8);
  if (!fl) { // lock plate, keyhole and ring at the plan's places
    const V = YP.VIEWS.CUT, z = c, kx = lerp(H0[0], V.keyhole[0], z), ky = V.keyhole[1], pl = P([[kx - 15 * z, ky - 32], [kx + 13 * z, ky - 36], [kx + 13 * z, ky + 44], [kx - 15 * z, ky + 42]]), rx = lerp(H0[0], V.ring[0] + 8, z), ry = V.ring[1];
    s += form(pl, M.iron, w, fill(quad(kx + 3 * z, ky - 60, kx + 40, ky + 60), M.ironS) + line(seg([kx - 12 * z, ky - 28], [kx - 12 * z, ky + 38]), M.ironL, 2, 0.8), 4) + fill(K.keyhole(kx - 1, ky - 6, 7, 28, z), mix(E.greenL, E.goldL, X.day), X.lit > 0.02 && X.beam > 0.02 ? 1 : 0) + line(K.keyhole(kx - 1, ky - 6, 7, 28, z), INK, 3.4) + (X.lit * X.beam > 0.02 ? "" : fill(K.keyhole(kx - 1, ky - 6, 7, 28, z), INK));
    s += form(oval(rx, ry - 32, 8 * z, 9), M.iron, w) + K.ironRing(rx - 2, ry + 2, 32, 8, { sx: 0.62 * z, w: 3 }) + line(seg([rx - 9 * z, ry - 28], [rx + 8 * z, ry - 26]), INK, 3); }
  return s;
}
// ================================================================ the call
const NAMES = () => Object.keys(VIEWS);
export const VIEW_NAMES = NAMES;
export function church(view, o = {}) {
  if (!VIEWS[view]) throw new Error(`church: no view "${view}" (have ${NAMES().join(", ")})`);
  const q = YW.moodNow(), dn = (m) => (m === "gold" || m === "morning" ? 1 : 0), day = o.day ?? lerp(dn(q.a), dn(q.b), q.u), t = o.t ?? 0, bell = clamp(o.bell ?? 0), sk = clamp(o.shake ?? 0);
  const X = { t, day, lit: clamp(o.lit ?? 1), bell, shake: sk, door: clamp(o.door ?? 0), frost: clamp(o.frost ?? 1 - day), beam: clamp(o.beam ?? 1) * clamp(o.lit ?? 1), swing: 6 * bell * Math.sin(t * 5.2) + 4 * sk * Math.sin(t * 23), gap: o.gap ?? null };
  const pr = K.prec(1), R = VIEWS[view](X, o); K.prec(pr); return { back: "", mid: "", front: "", light: "", ...R };
}
