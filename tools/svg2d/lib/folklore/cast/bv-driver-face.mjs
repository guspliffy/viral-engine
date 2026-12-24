// The driver's face (31) and chin (9). Usage: bv-driver.mjs header.
// Own units: skull width 390, y 0 = the upper window edge, 980 = the sill of the wholly open window. The skull (0 .. 365) hangs at the top, the mouth block (810 .. 980) at the bottom;
// map() stretches everything between them, so the face grows with the window and nothing else changes size.
import * as BV from "../../legend-bv-look.mjs";
import { logHead } from "../../limbs.mjs";
import { sp, fill, inkP, brush, f1 } from "./bv-driver-kit.mjs";
const { mix, clamp, lerp, hash } = BV, S0 = 365, S1 = 810;
const smax = (a, b, k) => { const h = clamp(0.5 + (a - b) / (2 * k)); return lerp(b, a, h) + k * h * (1 - h); };
// a small worn brass wheel; rot in notches
function cogWheel(x, y, r, teeth, notch, seed, dim = 0) {
  const M = BV.M, a0 = notch / teeth * Math.PI * 2 + seed, p = [], C = (c) => mix(c, M.hole, dim);
  for (let i = 0; i < teeth; i++) { const wear = 1 - 0.09 * hash(seed * 9 + i), a = a0 + i / teeth * Math.PI * 2, d = Math.PI / teeth; for (const [q, e] of [[-0.62, 0.76], [-0.36, wear], [0.36, wear], [0.62, 0.76]]) p.push(`${f1(x + Math.cos(a + d * q) * r * e)} ${f1(y + Math.sin(a + d * q) * r * e)}`); }
  const spoke = [0, 1, 2, 3].map((i) => { const a = a0 + i * Math.PI / 2 + 0.4; return `<ellipse cx="${f1(x + Math.cos(a) * r * 0.42)}" cy="${f1(y + Math.sin(a) * r * 0.42)}" rx="${f1(r * 0.13)}" ry="${f1(r * 0.13)}"/>`; }).join("");
  const arc = Array.from({ length: 7 }, (_, i) => { const a = 3.3 + i * 0.27; return [x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66]; });
  return `<path d="M${p.join("L")}Z" fill="${C(M.cog)}" stroke="${BV.INK}" stroke-width="3.4" stroke-linejoin="round"/>` + brush(arc, 2, 2, C(M.cogL), 0.95, 5) + `<g fill="${M.cogD}">${spoke}</g><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.17)}" fill="${C(M.cogL)}" stroke="${BV.INK}" stroke-width="2.6"/>`;
}
// the mouth: line at y; width from xa to xb; open 0..1 -> a finger wide
function mouth(xa, xb, y, open, notch, seed = 1) {
  const M = BV.M, cx = (xa + xb) / 2, W = xb - xa, up = 3 + 42 * open, dn = 3 + 58 * open, lipU = mix(mix(M.waxD, M.lipD, 0.6), M.lip, 0.16), lipL = mix(mix(M.waxD, M.lipD, 0.25), M.lip, 0.2), X = (u) => xa + W * u;
  const sag = 9 - 6 * open, U = [[X(0), y + 12], [X(0.12), y + sag - up * 0.42], [X(0.3), y - up * 0.86], [X(0.46), y - up * 0.93], [X(0.55), y - up * 0.86], [X(0.7), y - up * 1.0], [X(0.88), y - up * 0.55], [X(1), y + 4]];
  const D = [[X(0.9), y + dn * 0.5 + 6], [X(0.72), y + dn * 0.92 + 3], [X(0.5), y + dn + 4], [X(0.28), y + dn * 0.95 + 5], [X(0.1), y + dn * 0.55 + 9]];
  const hole = U.concat(D), id = BV.uid("m"); let s = "";
  // lips round the hole, thin and without colour
  const O = [[X(-0.05), y + 14], [X(0.08), y + sag - up * 0.5 - 13], [X(0.28), y - up * 0.9 - 21], [X(0.44), y - up - 23], [X(0.53), y - up - 17], [X(0.64), y - up - 24], [X(0.84), y - up * 0.75 - 18], [X(1.05), y + 3], [X(0.93), y + dn * 0.6 + 20], [X(0.72), y + dn + 26], [X(0.48), y + dn + 32], [X(0.24), y + dn + 27], [X(0.06), y + dn * 0.6 + 22]];
  s += fill(O, lipU) + fill([[X(0.0), y + 14], ...D.slice().reverse(), [X(0.97), y + 10], [X(0.9), y + dn * 0.6 + 17], [X(0.7), y + dn + 21], [X(0.45), y + dn + 26], [X(0.22), y + dn + 21]], lipL);
  s += brush([[X(0.2), y + dn + 13], [X(0.38), y + dn + 18], [X(0.55), y + dn + 17]], 1, 1, M.wax, 0.7, 6);
  for (let i = 0; i < 11; i++) { const u = 0.1 + i * 0.08, b = Math.sin(Math.PI * u); s += brush([[X(u), y - up * b * 0.95 - 2], [X(u) + (u - 0.5) * 5, y - up * b - 15 * b]], 3.4, 0.4, M.waxDD, 0.75) + brush([[X(u + 0.02), y + dn * b + 6], [X(u) + (u - 0.5) * 12, y + dn * b + 22 * b + 3]], 3.6, 0.4, M.waxDD, 0.7); }
  s += `<clipPath id="${id}"><path d="${sp(hole, true, 0.9)}"/></clipPath>` + fill(hole, M.hole, 1, 0.9);
  if (open > 0.03) {
    let g = ""; const r = W * 0.135;
    for (let i = 0; i < 6; i++) g += cogWheel(X(0.1 + i * 0.165), y + 6 + (i % 2 ? 4 : -5), r * 0.95, 9, (i % 2 ? -1 : 1) * notch * 0.5, 2 + i, 0.62);
    for (let i = 0; i < 5; i++) g += cogWheel(X(0.07 + i * 0.217), y - up * (0.3 + 0.42 * Math.sin(Math.PI * (0.07 + i * 0.217))) + 2 + (i === 2 ? 3 : 0), r * (0.98 + 0.12 * hash(i)), 9 + (i % 2), (i % 2 ? 1 : -1) * notch, i * 0.7, 0.05 + 0.16 * Math.abs(i - 2) / 3);
    for (let i = 0; i < 4; i++) g += cogWheel(X(0.18 + i * 0.217), y + dn * (0.42 + 0.4 * Math.sin(Math.PI * (0.18 + i * 0.217))) + 10 - (i === 3 ? 4 : 0), r * (1.02 + 0.1 * hash(i + 7)), 9 + (i % 2), (i % 2 ? -1 : 1) * notch, i * 0.9 + 0.3, 0.16 * Math.abs(i - 1.5) / 3);
    s += `<g clip-path="url(#${id})">${g}${fill([[xa - 9, y - up * 1.3], [xb + 9, y - up * 1.3], ...U.slice().reverse().map(([a, b]) => [a, b + 9 * open])], M.hole, 0.6, 0.6)}</g>`;
  }
  s += inkP(sp(hole, true, 0.9), 4.4, seed + 3) + inkP(sp(O, true, 1).replace("Z", ""), 2.6, seed);
  // the corners are pulled down
  return s + brush([[X(-0.03), y + 10], [X(-0.075), y + 26], [X(-0.06), y + 54 + dn * 0.4]], 6, 0.6, BV.INK, 0.9) + brush([[X(1.02), y + 2], [X(1.06), y + 22], [X(1.04), y + 52 + dn * 0.4]], 7, 0.6, BV.INK, 0.9);
}
function eye(x, y, rx, ry, tilt, look, lid, seed) {
  const M = BV.M, R = (a, b) => { const c = Math.cos(tilt), q = Math.sin(tilt); return [x + a * c - b * q, y + a * q + b * c]; }, E = (n, f) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return R(...f(Math.cos(a), Math.sin(a), i)); });
  const id = BV.uid("e"); let s = "";
  // the socket: black, drawn long downwards; rings of loose skin under it
  s += fill(E(14, (c, q, i) => [c * rx * (1.42 + 0.06 * hash(seed + i)), q > 0 ? q * ry * 2.5 : q * ry * 1.85]), M.waxDD, 1, 1) + fill(E(14, (c, q, i) => [c * rx * (1.26 + 0.07 * hash(seed + i + 5)), q > 0 ? q * ry * 2.0 : q * ry * 1.62]), M.sock, 1, 1);
  for (let i = 0; i < 3; i++) { const g = 1.62 + i * 0.36; s += brush([R(-rx * (1.0 - i * 0.05), ry * g * 0.55), R(-rx * 0.55, ry * g * 0.98), R(rx * 0.1, ry * g * 1.13), R(rx * 0.75, ry * g * 0.86), R(rx * 1.12, ry * g * 0.4)], 0.6, 0.6, i === 1 ? M.waxD : mix(M.waxD, M.waxDD, 0.55), 0.95, 6 - i); }
  const ball = E(12, (c, q) => [c * rx * 0.92, q * ry * (q > 0 ? 1.02 : 0.98)]);
  s += `<clipPath id="${id}"><path d="${sp(ball, true, 1)}"/></clipPath><g clip-path="url(#${id})">` + fill(ball, mix(M.wet, M.sock, 0.76));
  const px = look[0] * rx * 0.34, py = look[1] * ry * 0.4 + ry * 0.12;
  s += fill(E(10, (c, q) => [c * rx * 0.72 - rx * 0.1, q * ry * 0.6 + ry * 0.38]), mix(M.wet, M.sock, 0.56)) + brush([R(-rx * 0.7, ry * 0.72), R(-rx * 0.05, ry * 0.92), R(rx * 0.66, ry * 0.62)], 1, 1, mix(M.wet, BV.E.iceL, 0.4), 0.6, 3.6);
  for (let i = 0; i < 4; i++) s += brush([R((i % 2 ? 1 : -1) * rx * 0.9, ry * (0.1 + 0.2 * i)), R((i % 2 ? 1 : -1) * rx * 0.6, ry * (0.16 + 0.12 * i)), R((i % 2 ? 1 : -1) * rx * 0.42, ry * (0.02 + 0.2 * i))], 2.6, 0.3, M.lipD, 0.8);
  s += fill(E(8, (c, q) => [px + c * ry * 0.3, py + q * ry * 0.32]), M.sock);
  s += fill([R(-rx * 1.1, -ry * 1.2), R(rx * 1.1, -ry * 1.2), R(rx * 1.05, ry * 0.05), R(rx * 0.4, -ry * (0.34 - 0.5 * lid)), R(-rx * 0.35, -ry * (0.28 - 0.5 * lid)), R(-rx * 1.05, ry * 0.18)], M.sock, 0.93, 0.7) + `</g>`;
  const g = R(px - ry * 0.05, py - ry * 0.06); s += `<circle cx="${f1(g[0])}" cy="${f1(g[1])}" r="${f1(ry * 0.17)}" fill="${BV.E.iceL}"/>`;
  // heavy lid over it, wet lower lid
  s += brush([R(-rx * 1.12, ry * 0.2), R(-rx * 0.5, -ry * (0.66 - 0.5 * lid)), R(rx * 0.25, -ry * (0.76 - 0.5 * lid)), R(rx * 1.1, -ry * 0.05)], 2, 2, mix(M.waxD, M.waxDD, 0.6), 1, 8) + brush([R(-rx * 0.95, ry * 0.45), R(-rx * 0.3, ry * 1.12), R(rx * 0.45, ry * 1.02), R(rx * 1.0, ry * 0.3)], 1.5, 1.5, M.waxD, 1, 5);
  return s;
}
const FOLD = [   // the hanging skin: x at the cheekbone, x at the mouth, thickness, tone, where it starts, where it ends (0..1), belly to the side
  [-92, -46, 11, "waxDD", 0, 0.9, 5], [-72, -34, 6, "waxD", -0.02, 0.72, 4], [-58, -20, 9, "waxD", -0.06, 1, 6], [-40, -14, 4, "waxDD", 0.02, 0.62, 3], [-24, 0, 7, "waxD", 0.06, 0.95, -4], [-8, 16, 4, "waxDD", 0.5, 1.02, 3], [4, 20, 9, "waxL", 0.03, 0.6, -3], [20, 36, 6, "waxD", 0.0, 0.93, -4], [30, 34, 4, "waxDD", 0.58, 1.02, -5], [40, 54, 10, "waxL", 0.05, 0.78, 3],
  [58, 66, 7, "waxD", -0.03, 0.86, 5], [66, 74, 4, "waxDD", 0.3, 1.02, 4], [84, 92, 13, "waxD", -0.06, 1, 7], [100, 104, 8, "waxDD", -0.08, 1.02, 6], [118, 122, 6, "waxD", 0.1, 0.8, 4], [128, 132, 13, "waxDD", -0.1, 1, 8], [146, 146, 7, "waxDD", 0.0, 1, 5],
];
function strands(list, w, col, t, amp) { return list.map((p, i) => { const sw = amp * Math.sin(t * 0.9 + i * 1.9); return brush(p.map(([x, y], j) => [x + sw * j * j * 0.5, y]), w * (0.7 + 0.6 * hash(i * 3 + 1)), 0.5, col, 1, w * 0.4); }).join(""); }
export function face({ x = 380, top = 690, bottom = 1235, w = 215, open = 1, talk = 0, cog = 0, look = [0.5, 0.6], t = 0, flip = 1, full = null, dials = 0.6, owner = "driver", bare = false } = {}) {
  const M = BV.M, E = BV.E, s = w / 390, H = (bottom - top) / s, F = (full ?? (bottom - top) / Math.max(0.05, open)) / s, D = smax(H - 980, -425, 24), Z = clamp((D + 425) / 425), ks = (S1 - S0 + D) / (S1 - S0), br = Math.sin(t * 1.75) * 2.2;
  const Y = (y) => y <= S0 ? y : y >= S1 ? y + D : S0 + (y - S0) * ks, m = ([a, b]) => { const v = clamp((b - S0) / 90) * (1 - clamp((b - 850) / 60)); return [a + (a < 40 ? -1 : 1) * (1 - Z) * v * (a < 40 ? 62 : 16), Y(b)]; }, P = (l) => l.map(m), c = clamp;
  logHead({ owner, head: [x, top + 200 * s], jaw: [x + flip * 30 * s, top + 420 * s], neckBase: [x + flip * 90 * s, top + 620 * s], neckTop: [x + flip * 30 * s, top + 380 * s], headH: 545 * (w / 215), rot: 0, hidden: true, creature: true });
  if (H < 8) return "";
  const yF = (b) => b * F / 980; let o = "";
  // ------- behind him: coat, far shoulder, the knee that does not fit anywhere
  const coat = [[-150, yF(420)], [-205, yF(500)], [-236, yF(640)], [-228, yF(860)], [-200, yF(1010)], [470, yF(1010)], [452, yF(700)], [408, yF(430)], [345, yF(292)], [250, yF(232)], [150, yF(250)], [20, yF(330)]];
  if (!bare) {
    o += fill(coat, M.coat2D, 1, 0.8) + fill([[210, yF(280)], [262, yF(250)], [338, yF(300)], [398, yF(440)], [436, yF(720)], [444, yF(1010)], [250, yF(1010)], [300, yF(760)], [282, yF(560)], [220, yF(400)]], M.coat2, 1, 0.9);
    o += fill([[-198, yF(520)], [-150, yF(440)], [-118, yF(520)], [-150, yF(640)], [-120, yF(700)], [-172, yF(860)], [-216, yF(860)], [-224, yF(650)]], M.coat2, 1, 0.8);
    // lapels, folds, a little shine: old wet cloth
    o += brush([[212, yF(300)], [250, yF(420)], [312, yF(500)], [236, yF(556)], [292, yF(640)], [262, yF(760)], [214, yF(930)]], 2, 2, M.coat2L, 0.85, 3) + brush([[-140, yF(470)], [-166, yF(600)], [-128, yF(668)], [-150, yF(790)]], 2, 1, M.coat2L, 0.7, 2.5);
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
  const L = [[-104, -30], [-150, 60], [-178, 150], [-184, 222], [-190, 284], [-176, 330], [-138, 356], [-116, 392], [-100, 480], [-84, 600], [-74, 720], [-68, 812], [-72, 868], [-66, 930], [-44, 990], [-20, 1030]], RR = [[150, 1030], [160, 960], [172, 900], [168, 812], [166, 700], [166, 560], [170, 440], [176, 372], [192, 318], [198, 240], [192, 150], [168, 50], [124, -30]];
  const out = P(L.concat(RR)).map(([a, b]) => [a, b + br * clamp((b - S0) / 300)]), d = sp(out, true, 0.95), id = BV.uid("f");
  o += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.wax}"/><g clip-path="url(#${id})">`;
  const T1 = mix(M.wax, M.waxD, 0.62), dark = mix(M.waxDD, M.hole, 0.45);
  // light: the brow, the bridge, the middle of the long skin
  o += fill(P([[-96, 20], [-20, -14], [58, 6], [72, 60], [20, 92], [-70, 96], [-116, 80]]), M.waxL) + fill(P([[-178, 306], [-150, 316], [-100, 330], [-64, 350], [-84, 366], [-140, 352], [-176, 332]]), M.waxL) + fill(P([[-44, 190], [-16, 186], [-10, 270], [-22, 300], [-40, 290]]), M.waxL) + fill(P([[-14, 380], [30, 376], [58, 400], [66, 560], [60, 740], [44, 800], [14, 800], [2, 700], [-8, 540]]), M.waxL);
  // shadow side, two flat tones and then nothing
  o += fill(P([[66, -40], [58, 40], [84, 96], [40, 150], [30, 250], [66, 330], [62, 372], [66, 470], [58, 620], [62, 760], [86, 830], [96, 900], [80, 960], [76, 1040], [260, 1040], [260, -40]]), T1, 1, 0.8);
  o += fill(P([[104, -40], [98, 60], [124, 130], [130, 230], [136, 300], [98, 352], [86, 420], [92, 560], [86, 700], [96, 800], [120, 850], [116, 940], [100, 1040], [260, 1040], [260, -40]]), M.waxD, 1, 0.8);
  o += fill(P([[140, -40], [136, 80], [156, 150], [152, 230], [154, 310], [124, 372], [112, 470], [120, 600], [112, 740], [130, 822], [142, 900], [126, 1040], [260, 1040], [260, -40]]), dark, 1, 0.8);
  // the hollows under the cheekbones: jaw and teeth roots press through
  o += fill(P([[-186, 336], [-142, 350], [-96, 366], [-70, 392], [-62, 470], [-72, 560], [-66, 690], [-86, 640], [-110, 500], [-150, 400]]), M.waxD, 1, 0.8) + fill(P([[-160, 352], [-112, 364], [-88, 390], [-82, 452], [-88, 530], [-108, 470], [-134, 390]]), M.waxDD, 1, 0.8);
  o += fill(P([[70, 372], [96, 334], [150, 316], [186, 300], [186, 420], [140, 440], [112, 520], [98, 440]]), M.waxDD, 0.85, 0.8);
  // hanging folds
  for (const [i, [x0, x1, wd, tone, a, b, bel]] of FOLD.entries()) { const p = []; for (let j = 0; j <= 5; j++) { const v = lerp(a, b, j / 5); p.push([lerp(x0, x1, v) + bel * Math.sin(Math.PI * v) + Math.sin(v * 7 + i * 2 + t * 0.5) * 1.6, lerp(372, 806, v)]); } o += brush(P(p), 1, 0.6, M[tone], tone === "waxDD" ? 0.72 : 0.9, wd * (0.55 + 0.45 * Z)); }
  for (let i = 0; i < 6; i++) { const a = -34 + i * 24, b = 762 + 6 * hash(i) - (i === 2 || i === 3 ? 8 : 0); o += brush(P([[a, b - 42], [a + 3, b - 16], [a - 1, b + 20]]), 1, 1, i > 3 ? M.waxDD : M.waxD, 0.8, 7) + brush(P([[a + 11, b - 30], [a + 13, b - 8], [a + 11, b + 14]]), 1, 1, i > 3 ? M.waxD : M.waxL, 0.9, 7); }
  o += brush(P([[-70, 640], [-50, 700], [-44, 760], [-54, 812]]), 1, 1, M.waxDD, 0.6, 8) + brush(P([[-66, 700], [-58, 760], [-66, 830]]), 1, 1, M.wax, 0.9, 6);
  for (let i = 0; i < 16; i++) { const a = -60 + 120 * hash(i + 60), b = 420 + 360 * hash(i + 81); o += brush(P([[a, b], [a + 2, b + 10], [a + 1, b + 26 + 20 * hash(i)]]), 0.5, 0.5, i % 2 ? M.waxD : M.waxDD, 0.4, 3); }
  for (let i = 0; i < 12; i++) { const a = -120 + 170 * hash(i + 5), b = 20 + 90 * hash(i + 14); o += brush([[a, b], [a + 8, b + 2], [a + 15, b]], 0.5, 0.5, M.waxD, 0.6, 2.6); }
  // brow, frown, wrinkles
  o += fill(P([[-128, 128], [-92, 108], [-52, 116], [-34, 146], [-46, 166], [-88, 146], [-134, 160]]), M.waxL) + fill(P([[-26, 122], [6, 104], [22, 132], [10, 158], [-14, 156]]), M.waxL, 0.9) + fill(P([[40, 116], [86, 104], [126, 118], [140, 140], [88, 134], [44, 146]]), mix(M.waxL, M.wax, 0.45));
  for (const q of [[[-108, 78], [-60, 66], [-8, 76], [44, 62], [80, 68]], [[-100, 54], [-46, 42], [4, 52], [52, 40]], [[-92, 98], [-50, 88], [-10, 98], [30, 88], [70, 92]], [[-66, 26], [-16, 20], [30, 28]]]) o += brush(P(q), 0.8, 0.8, M.waxD, 1, 4.6);
  o += brush(P([[-40, 104], [-32, 134], [-40, 160]]), 1, 1, M.waxDD, 0.9, 5) + brush(P([[-8, 96], [-16, 128], [-8, 160]]), 1, 1, M.waxDD, 0.9, 5) + brush(P([[-58, 172], [-34, 160], [-10, 170], [16, 158]]), 1, 1, M.waxD, 1, 5);
  o += brush(P([[-52, 200], [-40, 250], [-52, 306], [-62, 350]]), 1, 1, M.waxD, 1, 8) + brush(P([[2, 200], [2, 250], [20, 300], [42, 344]]), 1, 1, M.waxD, 1, 8) + brush(P([[-150, 316], [-110, 322], [-76, 344], [-56, 384]]), 1, 1, M.waxDD, 0.7, 5) + brush(P([[66, 300], [96, 312], [120, 304], [150, 276]]), 1, 1, M.waxDD, 0.8, 5);
  // veins at the temple
  o += brush([[-150, 130], [-140, 104], [-146, 78], [-128, 52]], 0.8, 0.5, mix(M.waxD, M.waxB, 0.45), 0.9, 2.6) + brush([[-140, 104], [-122, 96], [-114, 78]], 0.8, 0.4, mix(M.waxD, M.waxB, 0.45), 0.8, 2);
  o += eye(-104, 216, 44, 31, -0.16, look, 0.1, 11) + eye(70, 194, 52, 34, 0.1, look, 0.14, 23);
  // nose: two long holes, nothing round them
  o += fill([[-40, 330], [-34, 282], [-16, 262], [4, 280], [18, 322], [26, 352], [8, 368], [-10, 352], [-26, 366], [-40, 352]], mix(M.waxD, M.waxDD, 0.35)) + fill([[-34, 346], [-32, 300], [-18, 272], [-13, 300], [-14, 340], [-24, 360]], M.sock) + fill([[-8, 304], [-6, 276], [8, 304], [20, 344], [8, 358], [-4, 338]], M.sock) + brush([[-12, 268], [-10, 310], [-9, 352]], 2, 2.5, M.wax, 0.9, 1.5) + brush([[-44, 326], [-44, 356], [-28, 374], [-8, 362], [10, 378], [32, 360], [26, 330]], 1, 1, M.waxDD, 0.85, 4);
  // the mouth block
  const my = 872 + D + br;
  o += fill([[-64, my - 60], [-30, my - 34], [40, my - 52], [110, my - 38], [160, my - 60], [150, my - 20], [-60, my - 10]], M.waxD, 0.6, 0.9);
  o += fill([[-60, my + 60], [-20, my + 84 + talk * 30], [40, my + 94 + talk * 30], [104, my + 82 + talk * 30], [140, my + 60], [130, my + 130], [-40, my + 130]], M.waxD, 0.85, 0.9) + brush([[0, my + 104 + talk * 20], [40, my + 112 + talk * 20], [84, my + 102 + talk * 20]], 1, 1, M.waxDD, 0.8, 6);
  o += mouth(-54, 146, my, talk, cog, 4);
  // light from the dials, from below; it dies upwards in three hard steps
  if (dials > 0) for (const [h, a] of [[215, 0.07], [130, 0.08], [62, 0.1]]) o += fill([[-120, H - h * 0.6], [-30, H - h], [30, H - h * 0.7], [90, H - h * 1.1], [230, H - h * 0.75], [230, H + 90], [-120, H + 90]], M.dialG, a * dials, 0.8);
  // ice-blue rim down the snow side
  o += brush(P([[-184, 214], [-189, 284], [-175, 330], [-138, 356]]), 1.5, 2, E.ice, 0.75, 4) + brush(P([[-124, 372], [-106, 440], [-92, 540], [-80, 660], [-71, 780], [-68, 850], [-64, 925], [-44, 988]]).map(([a, b]) => [a + 5, b]), 2, 3, E.ice, 0.95, 7);
  o += `</g>` + inkP(sp(P(L), false, 0.95), 6.2, 8) + inkP(sp(P(RR), false, 0.95), 5, 9);
  // wet hair flat on the skull
  o += fill([[-130, -50], [-152, 40], [-184, 140], [-196, 190], [-168, 110], [-132, 40], [-96, -4], [-40, -26], [40, -20], [104, 14], [140, 70], [160, 150], [178, 250], [186, 180], [222, 210], [236, 120], [200, 20], [150, -50]], M.hairW, 1, 0.8);
  o += strands([[[-96, -10], [-98, 60], [-122, 120], [-134, 168]], [[-60, -20], [-72, 50], [-100, 100], [-104, 150], [-116, 178]], [[12, -20], [18, 50], [12, 90], [26, 134], [20, 172]], [[24, -20], [34, 40], [52, 78], [60, 96]], [[92, 0], [110, 70], [134, 120], [138, 176], [152, 216]], [[112, 10], [146, 100], [152, 190], [172, 260], [168, 330]]], 5.4, M.hairW, t, 0.8);
  o += strands([[[-140, 30], [-164, 90], [-180, 150]], [[130, 0], [170, 80], [190, 160]], [[160, 0], [202, 90], [214, 180]], [[60, -14], [106, 24], [134, 76]], [[-88, -14], [-120, 24], [-146, 80]]], 2.6, M.hairWL, t, 0);
  return `<g transform="translate(${f1(x)} ${f1(top)}) scale(${Math.round(s * flip * 1e4) / 1e4} ${Math.round(s * 1e4) / 1e4})">${o}</g>`;
}
// SLEEVE: only the long chin and the shut mouth come down out of the black
export function chin({ x = 360, y = 860, k = 700, talk = 0, flip = 1, t = 0, cog = 0, owner = "driver" } = {}) {
  const M = BV.M, E = BV.E, s = k / 700, br = Math.sin(t * 1.75) * 2, my = 150 + br, id = BV.uid("c"); let o = "";
  logHead({ owner, head: [x, y - k * 0.3], jaw: [x, y], neckBase: [x, y - k * 0.2], neckTop: [x, y - k * 0.05], headH: k, rot: 0, hidden: true, creature: true });
  const L = [[-118, -352], [-104, -200], [-98, -40], [-104, 80], [-118, 168], [-110, 236], [-82, 300], [-34, 344], [16, 352]], R = [[70, 340], [118, 292], [146, 220], [152, 150], [138, 50], [136, -80], [150, -220], [164, -352]], d = sp(L.concat(R), true, 0.95);
  o += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.wax}"/><g clip-path="url(#${id})">`;
  o += fill([[-54, -352], [24, -352], [34, 40], [10, 92], [-44, 84], [-60, -60]], M.waxL, 1, 0.8) + fill([[-70, 232], [-30, 214], [24, 222], [44, 262], [10, 306], [-44, 290]], M.waxL, 1, 1);
  o += fill([[56, -360], [62, -60], [54, 60], [96, 120], [104, 190], [70, 250], [66, 310], [20, 360], [240, 360], [240, -360]], mix(M.wax, M.waxD, 0.6), 1, 0.8) + fill([[92, -360], [98, -60], [92, 70], [124, 140], [126, 220], [96, 280], [80, 360], [240, 360], [240, -360]], M.waxD, 1, 0.8) + fill([[124, -360], [122, -60], [116, 60], [142, 150], [138, 230], [110, 300], [120, 360], [240, 360], [240, -360]], M.waxDD, 1, 0.8);
  for (const [i, [a, b, w, c]] of [[-98, -86, 12, "waxDD"], [-76, -66, 6, "waxD"], [-58, -44, 8, "waxD"], [-36, -30, 4, "waxDD"], [-14, -12, 7, "waxD"], [10, 4, 5, "waxD"], [30, 24, 4, "waxDD"], [50, 48, 9, "waxD"], [72, 70, 6, "waxDD"], [96, 92, 10, "waxDD"], [116, 116, 8, "waxDD"]].entries()) o += brush([[a, -352], [lerp(a, b, 0.4) + 5, -180], [lerp(a, b, 0.7) - 3, -20], [b, 70 + 26 * hash(i)]], 2, 0.6, M[c], 0.8, w);
  o += brush([[-84, 200], [-70, 236], [-78, 282]], 1, 1, M.waxDD, 0.7, 6) + brush([[-34, 240], [0, 256], [36, 244]], 1, 1, M.waxD, 1, 7) + brush([[-52, 316], [-6, 328], [44, 314]], 1, 1, M.waxDD, 0.7, 8) + brush([[8, 268], [2, 292], [10, 318]], 1, 1, M.waxD, 1, 7);
  o += mouth(-100, 134, my, talk, cog, 6);
  // it sinks into the black in hand-cut steps
  o += fill([[-240, -380], [240, -380], [240, 30], [120, -20], [60, -70], [0, -56], [-60, -92], [-110, -60], [-240, -80]], M.waxDD, 0.55, 0.7) + fill([[-240, -380], [240, -380], [240, -70], [110, -130], [40, -176], [-30, -160], [-110, -200], [-240, -170]], mix(M.waxDD, M.hole, 0.5), 0.85, 0.7) + fill([[-240, -380], [240, -380], [240, -200], [90, -238], [10, -270], [-60, -252], [-240, -290]], M.hole, 1, 0.7);
  o += brush([[-101, -120], [-98, -40], [-104, 80], [-117, 168], [-109, 236], [-81, 300], [-34, 342]].map(([a, b]) => [a + 6, b]), 1, 2, E.ice, 0.95, 7) + `</g>` + inkP(sp([[-100, -190], ...L.slice(2), ...R.slice(0, 6)], false, 0.95), 6, 4);
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${Math.round(s * flip * 1e4) / 1e4} ${Math.round(s * 1e4) / 1e4})">${o}</g>`;
}
