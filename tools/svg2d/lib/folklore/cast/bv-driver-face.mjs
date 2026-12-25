// The driver's face (31) and chin (9). Usage: bv-driver.mjs header.
// Own units: skull width 390, y 0 = the upper window edge, 980 = the sill of the wholly open window. The skull (0 .. 365) hangs at the top, the mouth block (810 .. 980) at the bottom;
// map() stretches everything between them, so the face grows with the window and nothing else changes size.
import * as BV from "../../legend-bv-look.mjs";
import { logHead } from "../../limbs.mjs";
import { sp, fill, inkP, brush, f1 } from "./bv-driver-kit.mjs";
const { mix, clamp, lerp, hash } = BV, S0 = 365, S1 = 800, UP = 44;   // UP: so much of the skull is over the window edge
const smax = (a, b, k) => { const h = clamp(0.5 + (a - b) / (2 * k)); return lerp(b, a, h) + k * h * (1 - h); };
// a small worn brass wheel; rot in notches
function cogWheel(x, y, r, teeth, notch, seed, dim = 0) {
  const M = BV.M, a0 = notch / teeth * Math.PI * 2 + seed, p = [], C = (c) => mix(c, M.hole, dim);
  for (let i = 0; i < teeth; i++) { const wear = 1 - 0.09 * hash(seed * 9 + i), a = a0 + i / teeth * Math.PI * 2, d = Math.PI / teeth; for (const [q, e] of [[-0.62, 0.76], [-0.36, wear], [0.36, wear], [0.62, 0.76]]) p.push(`${f1(x + Math.cos(a + d * q) * r * e)} ${f1(y + Math.sin(a + d * q) * r * e)}`); }
  const spoke = [0, 1, 2, 3].map((i) => { const a = a0 + i * Math.PI / 2 + 0.4; return `<ellipse cx="${f1(x + Math.cos(a) * r * 0.42)}" cy="${f1(y + Math.sin(a) * r * 0.42)}" rx="${f1(r * 0.13)}" ry="${f1(r * 0.13)}"/>`; }).join("");
  const arc = Array.from({ length: 7 }, (_, i) => { const a = 3.3 + i * 0.27; return [x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66]; });
  return `<path d="M${p.join("L")}Z" fill="${C(M.cog)}" stroke="${BV.INK}" stroke-width="3.4" stroke-linejoin="round"/>` + brush(arc, 2, 2, C(M.cogL), 0.95, 5) + `<g fill="${M.cogD}">${spoke}</g><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.17)}" fill="${C(M.cogL)}" stroke="${BV.INK}" stroke-width="2.6"/>`;
}
// his skin in this light: far darker than a person's; hl only in a few small places
const pal = () => { const M = BV.M; return { b: mix(M.wax, M.waxD, 0.46), l: mix(M.waxL, M.wax, 0.62), hl: mix(M.waxL, M.wax, 0.18), m: mix(M.waxD, M.wax, 0.24), d: mix(M.waxD, M.waxDD, 0.42), dd: mix(M.waxDD, M.hole, 0.28), k: mix(M.waxDD, M.hole, 0.68), lip: mix(mix(M.waxD, M.waxDD, 0.55), "#5a3a3c", 0.32) }; };
// the mouth: line at y; width from xa to xb (wider than the jaw); open 0..1. Thin lips without colour, two rows of small worn wheels instead of teeth
function mouth(xa, xb, y, open, notch, seed = 1) {
  const M = BV.M, C = pal(), W = xb - xa, up = 2 + 44 * open, dn = 2 + 62 * open, X = (u) => xa + W * u, sag = 10 - 5 * open;
  const U = [[X(0), y + 20], [X(0.07), y + sag * 0.5 - up * 0.5], [X(0.22), y - up * 0.86], [X(0.42), y - up * 0.92], [X(0.56), y - up * 0.9], [X(0.78), y - up * 0.88], [X(0.93), y + 1 - up * 0.52], [X(1), y + 16]];
  const D = [[X(0.92), y + dn * 0.46 + 16], [X(0.74), y + dn * 0.9 + 4], [X(0.5), y + dn + 3], [X(0.27), y + dn * 0.94 + 5], [X(0.09), y + dn * 0.5 + 18]];
  const hole = U.concat(D), id = BV.uid("m"), lu = 7, ld = 17; let s = "";
  const O = [[X(-0.025), y + 27], [X(0.05), y + sag * 0.4 - up * 0.56 - lu * 0.5], [X(0.21), y - up * 0.92 - lu], [X(0.42), y - up * 0.97 - lu], [X(0.56), y - up * 0.95 - lu], [X(0.79), y - up * 0.94 - lu], [X(0.95), y - up * 0.6 - lu * 0.6], [X(1.025), y + 21], [X(0.94), y + dn * 0.52 + 15 + ld * 0.7], [X(0.75), y + dn * 0.94 + ld + 4], [X(0.49), y + dn + ld + 7], [X(0.25), y + dn * 0.97 + ld + 5], [X(0.06), y + dn * 0.55 + 18 + ld * 0.6]];
  // the skin is gathered round it like a sack that is tied
  for (let i = 0; i < 13; i++) { const u = 0.04 + i * 0.077, b = Math.sin(Math.PI * clamp(u, 0.05, 0.95)), h = 22 + 26 * hash(seed + i); s += brush([[X(u) + (u - 0.5) * 16, y - up * b - lu - h], [X(u) + (u - 0.5) * 7, y - up * b - lu - h * 0.4], [X(u), y - up * b * 0.95 - 4]], 0.4, 4, C.dd, 0.75, 3); if (i % 2) s += brush([[X(u), y + dn * b + ld], [X(u) + (u - 0.5) * 9, y + dn * b + ld + h * 0.5], [X(u) + (u - 0.5) * 14, y + dn * b + ld + h]], 5, 0.4, C.dd, 0.75, 2); }
  s += fill(O, C.lip) + fill([[X(0.0), y + 27], ...D.slice().reverse(), [X(0.97), y + 23], [X(0.9), y + dn * 0.55 + 15 + ld * 0.4], [X(0.73), y + dn * 0.94 + ld * 0.7], [X(0.48), y + dn + ld * 0.75], [X(0.24), y + dn * 0.97 + ld * 0.7]], mix(C.lip, C.b, 0.38));
  s += brush([[X(0.16), y + dn * 0.86 + ld * 0.7], [X(0.3), y + dn + ld * 0.75], [X(0.46), y + dn + ld * 0.9]], 1, 1, C.l, 0.75, 4);
  for (let i = 0; i < 12; i++) { const u = 0.08 + i * 0.077, b = Math.sin(Math.PI * u); s += brush([[X(u), y - up * b * 0.95 - 1], [X(u) + (u - 0.5) * 4, y - up * b - lu * b]], 3, 0.6, C.k, 0.8) + brush([[X(u + 0.02), y + dn * b + 4], [X(u) + (u - 0.5) * 8, y + dn * b + ld * b + 3]], 3.2, 0.6, C.k, 0.75); }
  s += `<clipPath id="${id}"><path d="${sp(hole, true, 0.9)}"/></clipPath>` + fill(hole, M.hole, 1, 0.9);
  if (open > 0.03) {
    let g = ""; const r = W * 0.086, bow = (u) => Math.sin(Math.PI * u);
    for (let i = 0; i < 6; i++) { const u = 0.17 + i * 0.132; g += cogWheel(X(u), y + 8 + (i % 2 ? 6 : -6), r * 0.86, 8, (i % 2 ? -1 : 1) * notch * 0.5, 2 + i, 0.76); }
    for (let i = 0; i < 7; i++) { const u = 0.08 + i * 0.14; g += cogWheel(X(u), y - up * (0.12 + 0.62 * bow(u)) + 4 + 4 * hash(i + 3), r * (0.94 + 0.2 * hash(i)), 8 + (i % 2), (i % 2 ? 1 : -1) * notch, i * 0.7, [0.62, 0.45, 0.12, 0.4, 0.3, 0.55, 0.72][i]); }
    for (let i = 0; i < 6; i++) { const u = 0.15 + i * 0.14; g += cogWheel(X(u), y + dn * (0.2 + 0.6 * bow(u)) + 6 - 4 * hash(i + 9), r * (0.98 + 0.2 * hash(i + 7)), 8 + (i % 2), (i % 2 ? -1 : 1) * notch, i * 0.9 + 0.3, [0.5, 0.2, 0.36, 0.1, 0.48, 0.7][i]); }
    s += `<g clip-path="url(#${id})">${g}${fill([[xa - 9, y - up * 1.4], [xb + 9, y - up * 1.4], ...U.slice().reverse().map(([a, b]) => [a, b + 13 * open])], M.hole, 0.7, 0.6)}${fill([[X(0.74), y - 90], [X(1.1), y - 90], [X(1.1), y + 120], [X(0.8), y + 120], [X(0.86), y + 10]], M.hole, 0.5, 0.6)}</g>`;
  }
  s += inkP(sp(hole, true, 0.9), 4.6, seed + 3) + inkP(sp(O, true, 1), 2, seed);
  // the corners are pulled down by the weight
  return s + brush([[X(0.02), y + 24], [X(-0.03), y + 40], [X(-0.02), y + 72 + dn * 0.4]], 7, 0.6, BV.INK, 0.95) + brush([[X(0.98), y + 18], [X(1.025), y + 36], [X(1.0), y + 70 + dn * 0.4]], 7, 0.6, BV.INK, 0.95);
}
// a socket: long, sagging, black. In it only the wet lower curve of a ball, a pinpoint of a pupil and one cold spark. sd: 1 = the side towards the light
function eye(x, y, rx, ry, tilt, look, lid, seed, lit = 1) {
  const M = BV.M, C = pal(), ct = Math.cos(tilt), st = Math.sin(tilt), R = (a, b) => [x + a * ct - b * st, y + a * st + b * ct], Q = (l) => l.map(([a, b]) => R(a * rx, b * ry)), id = BV.uid("e"); let s = "";
  s += fill(Q([[-1.36, 0.1], [-1.1, -0.86], [-0.4, -1.3], [0.42, -1.34], [1.12, -0.9], [1.4, -0.02], [1.3, 1.0], [0.78, 1.86], [0, 2.14], [-0.76, 1.84], [-1.26, 1.1]]), C.d, 1, 1);
  // loose bags hang under it, one below the other
  for (let i = 0; i < 4; i++) { const g = 1.34 + i * 0.27, e = 1.2 - i * 0.1; s += brush(Q([[-e, g * 0.36], [-0.66, g * 0.86], [0.02, g * 1.04], [0.7, g * 0.84], [e * 1.02, g * 0.3]]), 0.6, 0.6, i % 2 ? (lit ? C.b : C.m) : C.dd, i % 2 ? 0.8 : 0.95, i % 2 ? 6 : 8); }
  s += fill(Q([[-1.22, 0.16], [-1.0, -0.72], [-0.36, -1.12], [0.42, -1.16], [1.04, -0.76], [1.26, 0.02], [1.12, 0.78], [0.6, 1.3], [-0.04, 1.42], [-0.68, 1.2], [-1.08, 0.78]]), C.k, 1, 1);
  s += fill(Q([[-1.1, 0.14], [-0.88, -0.66], [-0.3, -1.04], [0.4, -1.08], [0.96, -0.7], [1.14, 0.0], [0.98, 0.66], [0.5, 1.08], [-0.04, 1.18], [-0.58, 1.0], [-0.96, 0.64]]), M.sock, 1, 1);
  // the ball
  const ox = look[0] * 0.2, oy = look[1] * 0.1, ball = Q([[-0.78, 0.18], [-0.52, -0.4], [0.06, -0.58], [0.62, -0.36], [0.82, 0.2], [0.58, 0.72], [0.04, 0.94], [-0.52, 0.74]]);
  s += `<clipPath id="${id}"><path d="${sp(ball, true, 1)}"/></clipPath><g clip-path="url(#${id})">` + fill(ball, mix(M.wet, M.sock, lit ? 0.94 : 0.96)) + fill(Q([[-0.6, 0.42], [-0.3, 0.7], [0.1, 0.78], [0.5, 0.62], [0.7, 0.36], [0.66, 0.9], [0, 1.1], [-0.6, 0.9]]), mix(M.wet, M.sock, lit ? 0.87 : 0.91));
  for (let i = 0; i < 4; i++) { const g = i % 2 ? 1 : -1; s += brush(Q([[g * 0.76, 0.2 + 0.14 * i], [g * 0.5, 0.26 + 0.1 * i], [g * 0.3 + ox, 0.14 + 0.13 * i]]), 2.4, 0.3, mix(M.lipD, "#5a2c30", 0.5), 0.6); }
  s += fill(Q([[-1.2, -1.2], [1.2, -1.2], [1.1, 0.16], [0.5 + ox, 0.2 + lid + oy], [-0.05 + ox, 0.3 + lid + oy], [-0.5 + ox, 0.32 + lid + oy], [-1.1, 0.44]]), M.sock, 0.94, 0.8) + fill(Q([[-0.3, 0.06], [-0.1, -0.2], [0.14, -0.2], [0.3, 0.06], [0.14, 0.34], [-0.1, 0.34]].map(([a, b]) => [a + ox * 1.6, b + oy * 2])), M.sock) + `</g>`;
  s += brush(Q([[-0.62, 0.66], [-0.3, 0.88], [0.08, 0.94], [0.46, 0.8]]), 0.6, 0.6, mix(M.wet, BV.E.iceL, 0.5), lit ? 0.62 : 0.34, 3.4);
  const g = R((ox * 1.6 - 0.05) * rx, (oy * 2 - 0.02) * ry); s += `<circle cx="${f1(g[0])}" cy="${f1(g[1])}" r="6" fill="${BV.E.iceL}"/>`;
  // the upper lid is only an edge that hangs over the black
  return s + brush(Q([[-1.24, 0.24], [-0.94, -0.56], [-0.34, -0.96], [0.4, -1.0], [0.98, -0.64], [1.24, 0.1]]), 1, 1, C.dd, 1, 9) + brush(Q([[-1.3, 0.0], [-1.02, -0.76], [-0.38, -1.16], [0.36, -1.2]]), 1, 1, lit ? C.l : C.m, 0.8, 4);
}
// the hanging skin: 26 strands from the cheekbones to the mouth, each with its own start, end, weight. [x at the top, x at the mouth, thickness, tone, from, to, belly]
const FOLD = (() => { const o = [], T = ["dd", "l", "m", "l", "d", "hl", "m", "l", "dd", "l", "m", "b"]; for (let i = 0; i < 26; i++) { const u = i / 25, a = lerp(-104, 134, u), b = lerp(-62, 138, u) + 5 * (hash(i + 2) - 0.5); let c = T[i % 12]; const dark = c === "dd" || c === "d" || c === "m"; if (u > 0.62 && !dark) c = u > 0.78 ? "d" : "m"; if (u > 0.78 && dark) c = "k"; o.push([a, b, (dark ? 5 : 7) + 7 * hash(i * 3 + 1), c, dark ? -0.1 + 0.24 * hash(i + 8) : 0.04 + 0.2 * hash(i + 8), dark ? 0.98 + 0.12 * hash(i + 4) : 0.9 + 0.2 * hash(i + 4), 9 * (hash(i + 21) - 0.5)]); } return o; })();
function strands(list, w, col, t, amp) { return list.map((p, i) => { const sw = amp * Math.sin(t * 0.9 + i * 1.9); return brush(p.map(([x, y], j) => [x + sw * j * j * 0.5, y]), w * (0.7 + 0.6 * hash(i * 3 + 1)), 0.5, col, 1, w * 0.4); }).join(""); }
export function face({ x = 380, top = 690, bottom = 1235, w = 240, open = 1, talk = 0, cog = 0, look = [0.5, 0.6], t = 0, flip = 1, full = null, dials = 0.6, owner = "driver", bare = false } = {}) {
  const M = BV.M, E = BV.E, C = pal(), s = w / 390, H = (bottom - top) / s + UP, F = (full ?? (bottom - top) / Math.max(0.05, open)) / s, D = smax(H - 980, -425, 24), Z = clamp((D + 425) / 425), ks = (S1 - S0 + D) / (S1 - S0), br = Math.sin(t * 1.75) * 2.2;
  const Y = (y) => y <= S0 ? y : y >= S1 ? y + D : S0 + (y - S0) * ks, m = ([a, b]) => { const v = clamp((b - S0) / 90) * (1 - clamp((b - 850) / 60)); return [a + (a < 40 ? -1 : 1) * (1 - Z) * v * (a < 40 ? 62 : 16), Y(b)]; }, P = (l) => l.map(m), c = clamp;
  logHead({ owner, head: [x, top + 200 * s], jaw: [x + flip * 30 * s, top + 420 * s], neckBase: [x + flip * 90 * s, top + 620 * s], neckTop: [x + flip * 30 * s, top + 380 * s], headH: 545 * (w / 215), rot: 0, hidden: true, creature: true });
  if (H < UP + 8) return "";
  const yF = (b) => b * F / 980; let o = "";
  // ------- behind him: coat, far shoulder, the knee that does not fit anywhere
  const coat = [[-150, yF(420)], [-205, yF(500)], [-236, yF(640)], [-228, yF(860)], [-200, yF(1010)], [470, yF(1010)], [452, yF(700)], [408, yF(430)], [345, yF(292)], [250, yF(232)], [150, yF(250)], [20, yF(330)]];
  if (!bare) {
    o += fill(coat, M.coat2D, 1, 0.8) + fill([[210, yF(280)], [262, yF(250)], [338, yF(300)], [398, yF(440)], [436, yF(720)], [444, yF(1010)], [250, yF(1010)], [300, yF(760)], [282, yF(560)], [220, yF(400)]], M.coat2, 1, 0.9);
    o += fill([[-198, yF(520)], [-150, yF(440)], [-118, yF(520)], [-150, yF(640)], [-120, yF(700)], [-172, yF(860)], [-216, yF(860)], [-224, yF(650)]], M.coat2, 1, 0.8);
    // lapels, folds, a little shine: old wet cloth
    const cl = (p) => p.map(([a, b]) => [a, yF(b)]), lap = cl([[206, 262], [262, 268], [306, 340], [322, 470], [276, 500], [312, 548], [262, 700], [218, 860], [206, 700], [212, 480]]), lin = cl([[206, 262], [262, 268], [306, 340], [322, 470], [276, 500], [312, 548], [262, 700], [218, 860]]);
    o += fill(lap, mix(M.coat2, M.coat2L, 0.2), 1, 0.35) + fill(cl([[208, 300], [244, 330], [262, 470], [240, 620], [214, 800], [208, 600]]), M.coat2D, 1, 0.8) + `<path d="${sp(lin, false, 0.35)}" fill="none" stroke="${BV.INK}" stroke-width="6" stroke-linejoin="round"/>` + brush(cl([[268, 276], [312, 346], [328, 462]]), 1, 1, M.coat2L, 0.8, 4) + brush(cl([[316, 556], [268, 704], [226, 850]]), 1, 1, M.coat2L, 0.6, 4);
    o += fill(cl([[-120, 430], [-152, 470], [-176, 560], [-140, 580], [-166, 620], [-130, 800], [-112, 640]]), mix(M.coat2, M.coat2L, 0.2), 1, 0.35) + brush(cl([[-150, 474], [-172, 556]]), 1, 1, M.coat2L, 0.7, 4);
    for (const [a, b, q] of [[[330, 330], [372, 470], [388, 640]], [[352, 420], [366, 560], [350, 720]], [[402, 520], [418, 700], [404, 880]], [[300, 700], [340, 800], [338, 960]], [[250, 800], [286, 880], [282, 990]]]) o += brush([[a[0], yF(a[1])], [b[0], yF(b[1])], [q[0], yF(q[1])]], 1, 1, M.coat2L, 0.5, 6);
    o += brush([[250, yF(236)], [345, yF(290)], [410, yF(430)], [454, yF(700)], [468, yF(960)]], 1.5, 1.5, M.carL, 0.75, 4) + brush([[-152, yF(424)], [-208, yF(502)], [-238, yF(640)], [-230, yF(850)]], 2, 1, E.iceD, 0.75, 4);
    const kn = [[-312, yF(1010)], [-318, yF(890)], [-282, yF(800)], [-212, yF(764)], [-134, yF(786)], [-84, yF(870)], [-72, yF(1010)]];
    o += fill(kn, M.coat2, 1, 0.8) + fill([[-196, yF(1010)], [-150, yF(880)], [-160, yF(800)], [-120, yF(800)], [-84, yF(880)], [-72, yF(1010)]], M.coat2D, 1, 0.8);
    o += brush([[-300, yF(900)], [-272, yF(820)], [-212, yF(780)], [-150, yF(792)]], 1, 1, E.iceD, 0.8, 6); for (let i = 0; i < 4; i++) o += brush([[-250 + i * 34, yF(850 + i * 8)], [-236 + i * 36, yF(910)], [-244 + i * 40, yF(990)]], 1, 1, M.coat2L, 0.5, 5);
    o += inkP(sp(kn, false, 0.8), 6, 5);
  }
  // hair at the back
  o += fill([[-120, -40], [-176, 40], [-208, 150], [-206, 260], [-214, 372], [-196, 430], [-178, 380], [-150, 300], [150, 260], [214, 330], [222, 452], [240, 396], [262, 300], [262, 160], [228, 40], [150, -40]], M.hairW, 1, 0.9);
  o += strands([[[-196, 220], [-214, 330], [-204, 420], [-222, 520]], [[-186, 260], [-196, 380], [-178, 470], [-186, 540]], [[232, 260], [236, 380], [222, 480], [230, 580]], [[214, 300], [212, 420], [198, 520], [202, 600]], [[252, 230], [258, 330], [246, 420]]], 7, M.hairW, t, 2.2) + strands([[[240, 130], [250, 220], [244, 320]], [[-196, 130], [-203, 230], [-204, 320]]], 4, M.hairWL, t, 1);
  // ear
  const ear = [[190, 176], [212, 148], [238, 152], [244, 196], [228, 256], [204, 292], [188, 270]];
  o += fill(ear, M.waxD, 1, 1) + fill([[204, 180], [224, 168], [232, 200], [216, 244], [204, 250]], M.waxDD) + brush([[206, 172], [230, 172], [226, 226], [208, 262]], 1.5, 1.5, M.wax, 0.7, 3) + inkP(sp(ear, true, 1), 4.6, 3);
  // ------- the head and the long skin, one outline
  const L = [[-104, -30], [-150, 60], [-178, 150], [-184, 222], [-192, 284], [-180, 326], [-146, 356], [-124, 400], [-106, 480], [-90, 600], [-80, 720], [-74, 806], [-74, 868], [-66, 930], [-46, 990], [-20, 1030]], RR = [[150, 1030], [160, 960], [168, 900], [164, 812], [160, 700], [160, 560], [166, 440], [176, 372], [194, 318], [198, 240], [192, 150], [168, 50], [124, -30]];
  const out = P(L.concat(RR)).map(([a, b]) => [a, b + br * clamp((b - S0) / 300)]), d = sp(out, true, 0.95), id = BV.uid("f");
  o += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${C.b}"/><g clip-path="url(#${id})">`;
  // light: only the brow, the cheekbone, the bridge and one long streak of the skin
  o += fill(P([[-104, 30], [-60, 2], [10, -6], [44, 24], [30, 66], [-20, 84], [-80, 92], [-124, 90]]), C.l) + fill(P([[-88, 34], [-44, 16], [-4, 22], [-20, 48], [-66, 58]]), C.hl, 0.8) + fill(P([[-182, 300], [-150, 312], [-104, 326], [-66, 346], [-84, 362], [-140, 350], [-176, 330]]), C.l) + fill(P([[-172, 308], [-140, 320], [-108, 332], [-128, 340], [-164, 328]]), C.hl, 0.8) + fill(P([[-40, 196], [-16, 190], [-12, 256], [-22, 280], [-38, 270]]), C.l) + fill(P([[-28, 384], [8, 380], [28, 420], [32, 560], [26, 720], [10, 790], [-22, 790], [-32, 660], [-34, 500]]), C.l) + fill(P([[-14, 420], [2, 410], [10, 520], [6, 640], [-6, 690], [-14, 580]]), C.hl, 0.85);
  // the shadow side: three steps and then he is not there any more
  o += fill(P([[40, -40], [34, 40], [52, 92], [22, 150], [16, 250], [44, 330], [40, 372], [46, 470], [40, 620], [46, 760], [66, 830], [74, 900], [60, 960], [56, 1040], [260, 1040], [260, -40]]), C.m, 1, 0.8);
  o += fill(P([[82, -40], [74, 56], [98, 122], [104, 220], [112, 296], [84, 346], [72, 420], [78, 560], [70, 700], [82, 800], [104, 850], [100, 940], [86, 1040], [260, 1040], [260, -40]]), C.d, 1, 0.8);
  o += fill(P([[118, -40], [112, 70], [134, 140], [134, 224], [140, 306], [116, 356], [102, 440], [108, 580], [100, 730], [116, 822], [128, 900], [112, 1040], [260, 1040], [260, -40]]), C.k, 1, 0.8);
  o += fill(P([[150, -40], [146, 90], [164, 150], [162, 240], [170, 312], [142, 360], [128, 460], [134, 600], [126, 740], [140, 822], [152, 900], [138, 1040], [260, 1040], [260, -40]]), M.hole, 0.85, 0.8);
  // hanging folds
  for (const [i, [x0, x1, wd, tone, a, b, bel]] of FOLD.entries()) { const p = []; for (let j = 0; j <= 5; j++) { const v = lerp(a, b, j / 5); p.push([lerp(x0, x1, Math.pow(clamp(v), 0.8)) + bel * Math.sin(Math.PI * v) + Math.sin(v * 7 + i * 2 + t * 0.5) * 1.8, lerp(372, 800, v)]); } o += brush(P(p), 1, 0.6, C[tone], 1, wd * (0.55 + 0.45 * Z)); }
  // under the cheekbones there is nothing: black between strands of skin
  o += fill(P([[-172, 340], [-138, 352], [-104, 362], [-86, 390], [-76, 470], [-74, 590], [-84, 690], [-92, 590], [-104, 490], [-128, 404]]), C.dd, 1, 0.8);
  for (const h of [[[-150, 354], [-126, 362], [-110, 410], [-100, 500], [-94, 610], [-104, 520], [-122, 430]], [[-112, 364], [-90, 370], [-80, 430], [-76, 540], [-78, 650], [-88, 540], [-98, 440]], [[-74, 372], [-60, 372], [-54, 440], [-54, 560], [-60, 610], [-66, 500]], [[54, 372], [74, 352], [80, 420], [76, 540], [70, 640], [64, 520]], [[88, 352], [122, 336], [116, 420], [108, 540], [98, 620], [94, 480]]]) o += fill(P(h), M.sock, 1, 0.8);
  for (const [q, c, wd] of [[[[-134, 356], [-114, 420], [-98, 540], [-86, 680], [-78, 800]], C.b, 8], [[[-98, 362], [-84, 440], [-76, 560], [-70, 690], [-62, 790]], C.l, 7], [[[-66, 366], [-58, 450], [-56, 570], [-50, 700]], C.m, 6], [[[82, 356], [86, 440], [84, 560], [80, 700], [92, 800]], C.d, 7], [[[42, 366], [54, 450], [54, 580], [50, 720]], C.b, 6], [[[126, 336], [116, 440], [112, 580], [110, 720]], C.d, 5]]) o += brush(P(q), 5, 1, c, 1, wd);
  // the jaw and the roots of the teeth press through from inside
  o += brush(P([[-84, 668], [-66, 730], [-58, 786], [-66, 846]]), 1, 1, C.dd, 0.9, 12) + brush(P([[-74, 690], [-72, 760], [-72, 830]]), 1, 1, C.l, 1, 9) + brush(P([[104, 690], [116, 750], [122, 830]]), 1, 1, C.k, 1, 14) + brush(P([[92, 700], [102, 760], [106, 810]]), 1, 1, C.m, 0.8, 5);
  for (let i = 0; i < 6; i++) { const a = -44 + i * 25, b = 748 + 6 * hash(i) - (i === 2 || i === 3 ? 8 : 0); o += brush(P([[a, b - 84], [a + 3, b - 22], [a - 1, b + 46]]), 0.4, 0.4, i > 3 ? C.k : C.dd, 0.4, 7) + brush(P([[a + 12, b - 76], [a + 14, b - 12], [a + 11, b + 44]]), 0.4, 0.4, i > 3 ? C.d : i > 2 ? C.m : C.l, 0.7, 7); }
  for (let i = 0; i < 18; i++) { const a = -60 + 130 * hash(i + 60), b = 410 + 360 * hash(i + 81); o += brush(P([[a, b], [a + 2, b + 14], [a + 1, b + 40 + 40 * hash(i)]]), 0.5, 0.5, i % 3 ? C.dd : C.k, 0.5, 3); }
  // blotches of old skin, brow, frown, wrinkles
  for (let i = 0; i < 9; i++) { const a = -130 + 190 * hash(i + 5), b = 40 + 70 * hash(i + 14), r = 3 + 4 * hash(i); o += fill([[a - r, b], [a, b - r * 0.7], [a + r * 1.2, b], [a, b + r * 0.8]], C.m, 0.7); }
  o += fill(P([[-150, 150], [-128, 118], [-88, 104], [-48, 116], [-32, 146], [-46, 160], [-88, 140], [-130, 156]]), C.l) + fill(P([[-24, 120], [0, 106], [12, 132], [4, 160], [-14, 158]]), C.l, 0.9) + fill(P([[34, 112], [76, 94], [116, 106], [138, 132], [88, 122], [40, 138]]), C.b);
  for (const q of [[[-108, 78], [-60, 66], [-8, 78], [44, 60], [80, 66]], [[-100, 56], [-46, 42], [4, 54], [52, 38], [76, 44]], [[-106, 100], [-60, 86], [-10, 98], [30, 84], [70, 88]], [[-66, 28], [-16, 20], [30, 30]]]) o += brush(P(q), 0.8, 0.8, C.d, 1, 5.4);
  o += brush(P([[-42, 100], [-32, 134], [-42, 164]]), 1, 1, C.dd, 1, 7) + brush(P([[-6, 92], [-16, 128], [-6, 164]]), 1, 1, C.dd, 1, 7) + brush(P([[-60, 174], [-34, 160], [-8, 172], [18, 158]]), 1, 1, C.d, 1, 6);
  o += brush(P([[-50, 196], [-38, 250], [-52, 306], [-66, 352]]), 1, 1, C.dd, 0.9, 9) + brush(P([[6, 196], [4, 250], [22, 300], [46, 346]]), 1, 1, C.dd, 0.9, 9) + brush(P([[66, 312], [96, 322], [124, 312], [154, 280]]), 1, 1, C.k, 1, 7);
  // veins at the temple
  o += brush([[-150, 130], [-140, 104], [-146, 78], [-128, 52]], 0.8, 0.5, mix(C.d, M.waxB, 0.35), 0.9, 3) + brush([[-140, 104], [-122, 96], [-114, 78]], 0.8, 0.4, mix(C.d, M.waxB, 0.35), 0.8, 2.4);
  o += eye(-104, 210, 56, 48, -0.12, look, 0, 11, 1) + eye(76, 190, 60, 50, 0.08, look, 0.02, 23, 0);
  // nose: two long holes, nothing round them
  o += fill([[-46, 336], [-38, 280], [-18, 250], [6, 272], [24, 322], [32, 356], [10, 374], [-10, 356], [-28, 372], [-46, 358]], C.d) + fill([[-41, 352], [-37, 298], [-20, 262], [-13, 298], [-14, 344], [-26, 366]], M.sock) + fill([[-8, 302], [-7, 266], [12, 302], [26, 348], [10, 366], [-4, 342]], M.sock) + brush([[-13, 258], [-10, 310], [-9, 356]], 2, 2.5, C.l, 0.9, 2) + brush([[-50, 334], [-50, 362], [-30, 382], [-8, 368], [12, 386], [38, 364], [32, 334]], 1, 1, C.k, 0.95, 5);
  // the mouth block
  const my = 872 + D + br;
  o += fill([[-70, my + 66], [-20, my + 84 + talk * 40], [40, my + 94 + talk * 40], [104, my + 82 + talk * 40], [150, my + 60], [150, my + 170], [-60, my + 170]], C.d, 0.9, 0.9) + brush([[0, my + 100 + talk * 30], [40, my + 108 + talk * 30], [84, my + 98 + talk * 30]], 1, 1, C.dd, 0.9, 7);
  // light from the dials, from below; it dies upwards in three hard steps
  if (dials > 0) for (const [h, a] of [[300, 0.1], [190, 0.12], [96, 0.16]]) o += fill([[-120, H - h * 0.6], [-30, H - h], [30, H - h * 0.7], [70, H - h * 1.05], [104, H - h * 0.5], [112, H + 90], [-120, H + 90]], M.dialG, a * dials * (0.12 + 0.88 * Z), 0.8);
  // ice-blue rim down the snow side
  o += brush(P([[-184, 214], [-189, 284], [-175, 330], [-138, 356]]), 1.5, 2, E.ice, 0.75, 4) + brush(P([[-124, 372], [-106, 440], [-92, 540], [-80, 660], [-71, 780], [-68, 850], [-64, 925], [-44, 988]]).map(([a, b]) => [a + 5, b]), 2, 3, E.ice, 0.95, 7);
  o += `</g>` + inkP(sp(P(L), false, 0.95), 6.2, 8) + inkP(sp(P(RR), false, 0.95), 5, 9);
  o += mouth(-76, 162, my, talk, cog, 4);
  // wet hair flat on the skull
  o += fill([[-130, -50], [-152, 40], [-184, 140], [-196, 190], [-168, 110], [-132, 40], [-96, -4], [-40, -26], [40, -20], [104, 14], [140, 70], [160, 150], [178, 250], [186, 180], [222, 210], [236, 120], [200, 20], [150, -50]], M.hairW, 1, 0.8);
  o += strands([[[-96, -10], [-98, 60], [-122, 120], [-134, 168]], [[-60, -20], [-72, 50], [-100, 100], [-104, 150], [-116, 178]], [[12, -20], [18, 50], [12, 90], [26, 134], [20, 172]], [[24, -20], [34, 40], [52, 78], [60, 96]], [[92, 0], [110, 70], [134, 120], [138, 176], [152, 216]], [[112, 10], [146, 100], [152, 190], [172, 260], [168, 330]]], 5.4, M.hairW, t, 0.8);
  o += strands([[[-140, 30], [-164, 90], [-180, 150]], [[130, 0], [170, 80], [190, 160]], [[160, 0], [202, 90], [214, 180]], [[60, -14], [106, 24], [134, 76]], [[-88, -14], [-120, 24], [-146, 80]]], 2.6, M.hairWL, t, 0);
  const LONG = [[[-70, -40], [-92, 40], [-84, 120], [-112, 196], [-104, 262]], [[-40, -40], [-46, 40], [-64, 100], [-58, 150]], [[-6, -40], [4, 50], [-10, 110], [2, 176], [-4, 214]], [[44, -40], [40, 30], [62, 90], [54, 150], [74, 214], [70, 268]], [[88, -30], [112, 60], [106, 130], [130, 200], [124, 290], [136, 352]], [[-128, -20], [-158, 90], [-176, 190], [-168, 300], [-184, 400], [-176, 520], [-188, 610]], [[-108, -30], [-140, 60], [-168, 150], [-196, 260], [-190, 380], [-204, 470]]];
  o += strands(LONG, 8.5, M.hairW, t, 0.9) + strands(LONG.filter((_, i) => i % 2 === 0).map((l) => l.slice(0, 4).map(([a, b]) => [a - 1.5, b])), 1.8, M.hairWL, t, 0.9);
  return `<g transform="translate(${f1(x)} ${f1(top - UP * s)}) scale(${Math.round(s * flip * 1e4) / 1e4} ${Math.round(s * 1e4) / 1e4})">${o}</g>`;
}
// SLEEVE: the stretched skin comes down from over the window's upper edge, at its end the mouth and the chin. The mouth lies at y + 0.21 k, the chin's tip at y + 0.45 k.
// up = px of skin over y (it must reach the window's upper edge at every height); talk 0..1 opens the lips up to 26 px (k 700), a glint of brass in the gap
export function chin({ x = 360, y = 860, k = 700, up = 1100, talk = 0, flip = 1, t = 0, cog = 0, owner = "driver" } = {}) {
  const M = BV.M, E = BV.E, C = pal(), s = k / 700, br = Math.sin(t * 1.75) * 2, my = 150 + br, T = -up / s, id = BV.uid("c"), W = (q) => lerp(0, 58, clamp(-q / 560)); let o = "";   // W: it gets wider upwards
  logHead({ owner, head: [x, y - k * 0.3], jaw: [x, y], neckBase: [x, y - k * 0.2], neckTop: [x, y - k * 0.05], headH: k, rot: 0, hidden: true, creature: true });
  const ys = [T, -760, -520, -330, -160, -20].filter((q) => q >= T), dr = 13 * talk;
  const L = [...ys.map((q) => [-104 - W(q) + 5 * Math.sin(q / 90), q]), [-112, 70], [-138, 128], [-140, 168], [-112, 206], [-104, 244 + dr], [-78, 288 + dr], [-34, 313 + dr], [14, 318 + dr]], R = [[62, 308 + dr], [102, 280 + dr], [126, 238 + dr], [134, 204], [164, 168], [160, 128], [136, 66], ...ys.slice().reverse().map((q) => [128 + W(q) + 5 * Math.sin(q / 80 + 1), q])];
  const d = sp(L, false, 0.9) + sp(R, false, 0.9).replace("M", "L") + "Z";
  o += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${C.b}"/><g clip-path="url(#${id})">`;
  // three broad tones; the side away from the snow is lost in the black
  const V = (f, f1a = f) => [...ys, 60, 120].map((q) => [lerp(12, f > 0 ? 128 + W(q) : -104 - W(q), Math.abs(lerp(f1a, f, clamp(-q / 500)))), q]), side = (f, g, col, a) => fill([...V(f, g), [lerp(12, 160, g), 210], [lerp(12, 120, g), 300], [lerp(12, 80, g), 350], [280, 350], [280, T]], col, a, 0.7);
  o += fill([...ys.map((q) => [-62 - W(q) * 0.5, q]), [-66, 40], [-58, 92], [-48, 30], [-40, -40], [-26, 40], [-16, 104], [-4, 30], [4, -70], ...ys.slice(0, -1).reverse().map((q) => [16 + W(q) * 0.1, q])], C.l, 1, 0.7) + side(0.34, 0.42, C.m) + side(0.6, 0.66, C.d) + side(0.84, 0.9, C.k);
  // the stretched skin: long folds that run together over the lip, no two alike
  for (const [i, [a, b, w, c]] of [[-0.93, -96, 9, "dd"], [-0.8, -84, 5, "l"], [-0.7, -70, 8, "d"], [-0.52, -58, 5, "dd"], [-0.4, -38, 9, "hl"], [-0.26, -26, 5, "d"], [-0.1, -10, 6, "l"], [0.02, 6, 6, "d"], [0.16, 22, 5, "dd"], [0.3, 40, 7, "m"], [0.42, 52, 5, "dd"], [0.56, 72, 8, "k"], [0.72, 92, 6, "dd"], [0.84, 108, 9, "k"]].entries()) {
    const X = (q) => lerp(12, a > 0 ? 128 + W(q) : -104 - W(q), Math.abs(a)), e = 62 + 34 * hash(i * 3 + 1), m = -260 - 200 * hash(i + 9);
    o += brush([[X(T), T], [X(-520) + 5, -520], [X(m) - 4, m], [lerp(X(-60), b, 0.6) + 3, -60], [b, e]], 3, 0.5, C[c], 0.95, w); }
  // hollows where there is no flesh between the folds
  for (const [a, y0, y1, w] of [[-86, -330, 40, 17], [-30, -500, -210, 10], [62, -420, 20, 20], [98, -260, 60, 18]]) o += brush([[a, y0], [a - 3, lerp(y0, y1, 0.4)], [a + 3, lerp(y0, y1, 0.75)], [a + 1, y1]], 0.6, 0.6, a > 0 ? M.sock : C.dd, a > 0 ? 0.85 : 0.9, w);
  // the chin itself: a small bony knob, light from the snow on its left, dark under the lip
  o += fill([[-96, 196 + dr], [-30, 204 + dr], [40, 206 + dr], [120, 196 + dr], [92, 222 + dr], [40, 236 + dr], [0, 230 + dr], [-44, 234 + dr]], C.d, 1, 0.9) + fill([[-72, 262 + dr], [-36, 252 + dr], [8, 260 + dr], [16, 288 + dr], [-18, 303 + dr], [-56, 290 + dr]], C.l, 1, 1) + brush([[14, 262 + dr], [8, 282 + dr], [16, 304 + dr]], 1, 1, C.d, 1, 8);
  o += brush([...ys.map((q) => [-104 - W(q) + 5 * Math.sin(q / 90) + 5, q]), [-107, 70], [-133, 128], [-134, 168], [-107, 206], [-98, 244 + dr], [-73, 288 + dr], [-32, 312 + dr]], 5, 3, E.ice, 0.95, 5) + `</g>`;
  o += inkP(sp(L, false, 0.9), 6, 4) + inkP(sp([L[L.length - 1], ...R], false, 0.9), 6, 7) + lips(-132, 156, my, talk, cog);
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${Math.round(s * flip * 1e4) / 1e4} ${Math.round(s * 1e4) / 1e4})">${o}</g>`;
}
// a thin wide mouth in skin that is far too long: two lips, a black slit between them, the corners hang. open 0..1 = 6 .. 32 px
function lips(xa, xb, y, open, notch) {
  const M = BV.M, C = pal(), W = xb - xa, X = (u) => xa + W * u, id = BV.uid("m"), up = 3 + 9 * open, dn = 3 + 17 * open, lp = mix(C.lip, "#6b4348", 0.35), lpL = mix(lp, C.l, 0.42), lpD = mix(lp, M.hole, 0.45);
  const top = [[X(0), y + 12], [X(0.12), y + 1 - up * 0.5], [X(0.3), y - 3 - up], [X(0.48), y + 1 - up], [X(0.66), y - 3 - up], [X(0.86), y + 1 - up * 0.5], [X(1), y + 10]], bot = [[X(0.88), y + 8 + dn * 0.6], [X(0.68), y + 5 + dn], [X(0.48), y + 7 + dn], [X(0.28), y + 5 + dn], [X(0.1), y + 9 + dn * 0.6]];
  const U = [[X(0.01), y + 9], [X(0.12), y - 10 - up], [X(0.29), y - 19 - up], [X(0.4), y - 20 - up], [X(0.48), y - 17 - up], [X(0.57), y - 20 - up], [X(0.69), y - 18 - up], [X(0.87), y - 9 - up], [X(0.99), y + 7]], Lo = [[X(0.9), y + 19 + dn], [X(0.7), y + 29 + dn], [X(0.48), y + 33 + dn], [X(0.27), y + 29 + dn], [X(0.09), y + 20 + dn]];
  let s = brush([[X(0.02), y + 8], [X(-0.02), y + 26], [X(0.0), y + 58]], 8, 0.6, BV.INK, 0.95) + brush([[X(0.98), y + 6], [X(1.02), y + 24], [X(1.0), y + 56]], 8, 0.6, BV.INK, 0.95);
  s += fill(U.concat(Lo), lp, 1, 0.9) + fill([...U.slice(1, 8), [X(0.8), y - 3 - up], [X(0.48), y - 5 - up], [X(0.16), y - 2 - up]], lpD, 0.75, 0.8) + fill([[X(0.16), y + 15 + dn], [X(0.3), y + 12 + dn], [X(0.46), y + 15 + dn], [X(0.52), y + 20 + dn], [X(0.38), y + 24 + dn], [X(0.22), y + 21 + dn]], lpL, 1, 1) + fill([[X(0.7), y + 8 + dn], [X(0.96), y + 10], [X(0.9), y + 20 + dn], [X(0.7), y + 30 + dn], [X(0.5), y + 34 + dn], [X(0.66), y + 22 + dn]], lpD, 0.8, 0.9);
  for (let i = 0; i < 10; i++) { const u = 0.13 + i * 0.082 + 0.02 * hash(i), b = Math.sin(Math.PI * u); s += brush([[X(u), y - 5 - up], [X(u) + (u - 0.5) * 6, y - 7 - up - 9 * b]], 3, 0.5, C.k, 0.7) + brush([[X(u + 0.03), y + 9 + dn], [X(u + 0.03) + (u - 0.5) * 8, y + 9 + dn + 12 * b]], 3, 0.5, C.k, 0.6); }
  const h = top.concat(bot); s += `<clipPath id="${id}"><path d="${sp(h, true, 0.9)}"/></clipPath>` + fill(h, M.hole, 1, 0.9);
  if (open > 0.04) s += `<g clip-path="url(#${id})">` + cogWheel(X(0.36), y + 16, 25, 9, notch, 1.2, 0.5) + cogWheel(X(0.53), y + 14, 24, 8, -notch, 0.4, 0.1) + cogWheel(X(0.69), y + 17, 23, 9, notch, 2.1, 0.62) + brush([[X(0.49), y + 3], [X(0.53), y + 1], [X(0.57), y + 4]], 0.6, 0.6, M.brassL ?? M.cogL, 1, 5) + `</g>`;
  return s + inkP(sp(h, true, 0.9), 4.4, 6) + inkP(sp(U.concat(Lo), true, 0.9), 2.6, 3);
}
