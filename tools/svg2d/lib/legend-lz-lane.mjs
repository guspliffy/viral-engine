// La Lechuza, new version: THE LANE and the neighbour's shutter (shots 21b, 22a, 22b, 23 = THE LAST PICTURE). E (Opus 5.6), 22 Dec 2026. Target of NEIGH = key-I8.
import * as LZ from "./legend-lz-look.mjs";
import * as LP from "./legend-lz-plan.mjs";
import * as Y from "./legend-lz-yard.mjs";
import { path, sample, tubePts } from "./folklore/cast/kun-hands.mjs";
const { M, E, hash, mix, clamp, lerp } = LZ;
const { r1, F, L, C, poly, cur, crn, form, on, oval, quad, planks, viga, tiles, ristra, nopal, pot, agave, adobe, house, wallTop, ground, sky, mesquite, laneHouse, tuft, stone, dust, moths, ease, jj, sw, ink } = Y;
const PI = Math.PI;
// ================================================================= the neighbour's shutter, two leaves. q = the window's corners (TL TR BR BL); j = u of the joint between the leaves
// lit 0..1, crack 0..1 (the right leaf opens a finger), panel [u0, v0, u1, v1] = the light cloth panel low in the left leaf (the shadow falls on it), latch 0..1
export function neighShutter(q, t, o = {}) {
  const P = quad(q), lit = clamp(o.lit ?? 1), cr = ease(o.crack ?? 0), j = o.joint ?? 0.65, w = o.w ?? 7, W = q[1][0] - q[0][0], H = q[3][1] - q[0][1], fl = 0.93 + 0.07 * Math.sin(t * 6.3) * Math.sin(t * 2.1 + 1), am = lit * fl, [a0, b0, a1, b1] = o.panel ?? [0.075, 0.595, 0.62, 0.945], gapW = 0.075 * cr;
  const sub = (u0, v0, u1, v1) => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)], fr = W * 0.052, bars = o.bars ?? [0.085, 0.555];
  let s = F(poly(q), lit ? mix(M.shutterD, M.litL, lit) : mix(M.shutterD, E.ink, 0.5));
  const leaf = (u0, u1, n0, sd) => planks(sub(u0, 0, u1, 1), { n: n0, w: w * 0.75, bars, barH: 0.062, seed: sd, lit: am, edge: 1 });
  s += leaf(0, j, 3, 3) + leaf(j + gapW, 1, 2, 9);
  // light between the leaves
  s += L(poly([P(j, 0.01), P(j, 0.99)], false), mix(E.ink, M.lit, am * 0.9), w * 0.8) + (cr > 0.01 ? F(poly(sub(j, 0.004, j + gapW, 0.996)), M.litL) + F(poly(sub(j + gapW * 0.35, 0.004, j + gapW * 0.7, 0.996)), E.flameL) + L(poly([P(j, 0), P(j, 1)], false) + poly([P(j + gapW, 0), P(j + gapW, 1)], false), E.ink, w * 0.7) : "");
  // the panel: a frame with old linen in it; the lamp is right behind it
  const pq = sub(a0, b0, a1, b1), pd = poly(pq), pp = quad(pq), lin = lit ? mix(mix(M.shutterD, M.sheetD, 0.35), mix(M.litL, M.sheet, 0.25), am) : mix(M.shutterD, M.sheetD, 0.35), fold = (u, k) => path([[...pp(u - k * 0.4, 0), 1], [...pp(u + k * 0.4, 0), 1], pp(u + k * 0.9, 0.5), [...pp(u + k * 1.3, 1), 1], [...pp(u - k, 1), 1], pp(u - k * 0.5, 0.5)]);
  const sag = 0.004 * Math.sin(t * 1.3), lid = LZ.uid("p");
  s += F(pd, lin) + `<clipPath id="${lid}"><path d="${pd}"/></clipPath><g clip-path="url(#${lid})">` + F(path(oval(...pp(0.56, 0.5), W * 0.2, H * 0.17, 3, 11, 0.07)), E.flameL, 0.5 * am) + F(path(oval(...pp(0.54, 0.52), W * 0.12, H * 0.11, 8, 10, 0.08)), E.flameL, 0.45 * am) + F([0.1, 0.33, 0.7, 0.92].map((u, i) => fold(u + sag, 0.05 + 0.02 * (i % 2))).join(""), lit ? mix(M.lit, M.litD, 0.25) : M.shutterD, 0.42) + (o.shadow && lit > 0.02 ? `<g style="mix-blend-mode:multiply"${lit < 0.99 ? ` opacity="${Y.r2(lit)}"` : ""}>${o.shadow}</g>` : "") + L([0.18, 0.44, 0.8].map((u) => cur([pp(u, 0), pp(u + 0.012 + sag, 0.5), pp(u - 0.01, 1)])).join(""), lit ? M.litD : M.shutterD, 3, 0.5) + F(poly([pp(0, 0), pp(1, 0), pp(1, 0.07), pp(0, 0.05)]), mix(M.litD, M.shutterD, 0.5), 0.55) + `</g>` + ink(pd, w * 0.8);
  if (o.shadow && lit > 0.02 && o.onPlanks) s += "";
  // frame: heavy lintel, jambs, sill
  const out = (u, v, du, dv) => { const [x, y] = P(u, v); return [x + du * fr, y + dv * fr]; };
  s += form(crn([out(0, 0, -1, 0), out(0, 0, 0.12, 0), out(0, 1, 0.12, 0), out(0, 1, -1, 0)]), mix(M.shutter, M.shutterD, 0.25), L(poly([out(0, 0, -0.72, 0), out(0, 1, -0.72, 0)], false), M.shutterL, fr * 0.16, 0.8), w) + form(crn([out(1, 0, -0.12, 0), out(1, 0, 1, 0), out(1, 1, 1, 0), out(1, 1, -0.12, 0)]), M.shutterD, "", w);
  s += form(crn([out(0, 0, -1.6, -2.1), out(1, 0, 1.5, -1.9), out(1, 0, 1.5, 0.25), out(0, 0, -1.6, 0.35)]), M.shutter, F(poly([out(0, 0, -2, -2.4), out(1, 0, 2, -2.2), out(1, 0, 2, -1.45), out(0, 0, -2, -1.6)]), M.shutterL, 0.65) + L(poly([out(0.05, 0, 0, -0.75), out(0.42, 0, 0, -0.72)], false) + poly([out(0.55, 0, 0, -0.4), out(0.92, 0, 0, -0.42)], false), M.shutterD, w * 0.5, 0.9) + F(poly([out(0, 0, -2, -0.15), out(1, 0, 2, -0.2), out(1, 0, 2, 0.6), out(0, 0, -2, 0.6)]), M.shutterD, 0.8), w) + form(crn([out(0, 1, -1.6, -0.3), out(1, 1, 1.5, -0.3), out(1, 1, 1.5, 1), out(0, 1, -1.6, 1)]), mix(M.shutter, M.shutterL, 0.25), F(poly([out(0, 1, -2, 0.3), out(1, 1, 2, 0.3), out(1, 1, 2, 1.4), out(0, 1, -2, 1.4)]), M.shutterD, 0.8), w);
  s += [0.075, 0.9].map((v) => { const [x, y] = P(-0.012, v); return form(on(x, y, fr * 1.15)([[-0.5, -0.7], [0.4, -0.75, 1], [0.5, 0.7, 1], [-0.45, 0.75]]), M.vigaL, F(path(on(x, y, fr * 1.15)([[0, -0.8], [0.6, -0.8], [0.6, 0.9], [-0.1, 0.9]])), M.vigaD, 0.7), w * 0.7); }).join("");
  // latch: a plate on each leaf, the bar lies in the hook of the right one and goes up on its left end
  const lx = o.latchAt ?? P(j - 0.17, 0.545), k = o.latchK ?? W / 430, up = ease(o.latch ?? 0) * 34 + (o.latch > 0 && o.latch < 1 ? Math.sin(t * 40) * 1.2 : 0), B = on(lx[0], lx[1], k), R = on(...B([[-62, 0]])[0], k, -up * PI / 180), ir = mix(M.iron, M.ironL, 0.2);
  let la = form(crn(B([[-84, -25], [-20, -23], [-20, 27], [-84, 25]])), M.iron, "", w * 0.75) + form(crn(B([[62, -21], [98, -21], [98, 31], [62, 31]])), M.iron, "", w * 0.75) + form(B([[64, -4], [70, -30], [90, -30], [96, -4], [94, 26, 1], [84, 26, 1], [84, 2], [74, 2], [74, 26, 1], [64, 26, 1]]), M.iron, "", w * 0.6);
  la += form(R([[-12, -11, 1], [150, -9, 1], [158, 0], [150, 10, 1], [-12, 11, 1], [-22, 0]]), ir, F(path(R([[-30, 2], [170, 3], [170, 20], [-30, 20]])), mix(M.iron, E.ink, 0.35), 0.8) + L(poly(R([[-6, -5], [144, -4]]), false), M.ironL, 4 * k, 0.9), w * 0.75) + F(path(R(oval(-2, 0, 6, 6, 1, 7))) + path(B(oval(-70, 14, 4, 4, 2, 6))) + path(B(oval(-32, 15, 4, 4, 3, 6))), E.ink, 0.8);
  const joint = [P(j + gapW / 2, 0), P(j + gapW / 2, 1)];
  return { svg: s + la, panel: { x0: pq[0][0], y0: pq[0][1], x1: pq[2][0], y1: pq[2][1], pts: pq }, latch: { x: lx[0], y: lx[1] }, latchTip: { x: R([[150, 0]])[0][0], y: R([[150, 0]])[0][1] }, joint, P, glow: am };
}
// amber on the stones: patches of single flags that catch the light of a window
const warmStones = (Q, a) => (a > 0.01 ? Q.map(([x, y, w, h], i) => { const T = on(x, y, 1); return F(path(crn(T([[-w * 0.5, -h * 0.1], [-w * 0.12, -h * 0.5 + jj(i, 4)], [w * 0.5, -h * 0.28], [w * 0.36, h * 0.42], [-w * 0.3, h * 0.5]]))), mix(M.lit, M.ground, 0.38), 0.72 * a) + L(poly(T([[-w * 0.36, -h * 0.1], [w * 0.2, -h * 0.26]]), false), M.litL, 3.4, 0.5 * a); }).join("") : "");
// ================================================================= THE VIEWS
const VIEW = {
  NEIGH(V, t, o) {
    const w = V.window, gy = V.ground, lit = o.lit, q = [[w.x0, w.y0 + 14], [w.x1, w.y0 + 84], [w.x1, w.y1 - 28], [w.x0, w.y1 - 4]];
    const roof = [[96, -130, 1], [150, -30], [262, 66], [430, 118], [560, 178], [700, 236], [800, 288], [832, 350, 1]], wall = [[-140, -160, 1], ...roof, [834, 900], [838, 1520, 1], [-140, 1780, 1]];
    let back = sky(t, { moon: V.moon, y1: 760, n: 13, seed: 4 }) + mesquite(1010, 420, 210, { t, wind: o.w, dark: 0.7, seed: 6 });
    back += laneHouse(944, 366, 330, 1180, t, { win: [[0.32, 0.075]], ww: 52, seed: 4, dark: 0.06, vk: 9, w: 6, on: o.others }) + laneHouse(828, 610, 130, 900, t, { win: [], seed: 9, dark: 0.3 });
    back += adobe(wall, { top: roof, w: 8, seed: 45, n: 70, k: 1.4, cracks: [[[30, 40], [84, 72], [70, 130], [120, 160]], [[700, 640], [736, 706], [716, 780], [752, 850]], [[640, 1240], [676, 1290], [660, 1350]]], inside: F(path([[590, 320], [838, 420], [838, 1560], [700, 1560], [640, 900]]), M.owallD, 0.4) + F(path([[60, 150], [330, 120], [640, 250], [690, 640], [660, 1130], [420, 1220], [40, 1200]]), M.lit, 0.1 * lit) + L(cur([[104, -110], [160, -10], [268, 90], [436, 144], [566, 204], [704, 262], [806, 316]]), mix(M.owallL, E.moonRim, 0.3), 7, 0.8) });
    back += viga(286, 116, 40, 158, 2, 7.5, 1) + viga(546, 228, 35, 118, -4, 7, 2) + ristra(43, 210, 580, 104, t, { wind: o.w, iw: 4.5 });
    const S = neighShutter(q, t, { ...o, latchAt: [V.latch.x, V.latch.y], latchK: 0.86, w: 7.5 });
    back += tiles(-60, 838, V.tiles.y0 + 6, V.tiles.y1 + 8, { kind: "star", k: 116, w: 6, skew: -0.7, dx: -30 }) + S.svg;
    // the flagstones run past the corner of the house into the lane
    back += ground([[-140, 1716], [300, 1640], [838, 1492], [944, 1470], [1240, 1476]], { hz: 1010, w: 7, seed: 21, rows: 8, cell: 360, inside: warmStones([[930, 1610, 190, 40], [1010, 1700, 230, 54], [820, 1770, 250, 62], [650, 1850, 280, 70], [430, 1760, 220, 50], [990, 1880, 260, 70], [300, 1868, 210, 56]], 0.95 * lit) });
    back += pot(66, 1784, 212, 262, { w: 7.5 }) + nopal(66, 1536, 150, { w: 6.5, n: 7, sway: sw(t, 1) * 0.5 });
    const jx = (y) => { const u = (y - S.joint[0][1]) / (S.joint[1][1] - S.joint[0][1]); return lerp(S.joint[0][0], S.joint[1][0], u); }, c = ease(o.crack);
    // the finger of light: over whatever stands in front of the joint (her cheek)
    const beam = c > 0.01 ? `<g style="mix-blend-mode:screen">${F(path(crn([[jx(300) - 7 * c, 300], [jx(300) + 14 * c, 296], [jx(760) + 58 * c, 770], [jx(760) + 6 * c, 790]])), M.lit, 0.62 * c) + F(path(crn([[jx(300) + 1, 300], [jx(300) + 9 * c, 298], [jx(760) + 38 * c, 760], [jx(760) + 16 * c, 772]])), M.litL, 0.6 * c)}</g>` : "";
    return { back, mid: "", front: agave(60, 1990, 230, { n: 7, t, wind: o.w, seed: 3, w: 7 }) + agave(1010, 2000, 280, { n: 8, t, wind: o.w, seed: 8, w: 7 }), light: beam + moths(t, [[250, 640, 15], [330, 1010, 12]].slice(0, lit > 0.5 ? 2 : 0), { col: M.litL }), at: { window: w, lit: S.panel, latch: S.latch, latchTip: S.latchTip, joint: { x: jx(552), y: 552 }, wall: { x: 700, y: 900 } } };
  },
  ACROSS(V, t, o) {
    const w = V.window, lit = o.lit, q = [[w.x0, w.y0], [w.x1, w.y0 + 4], [w.x1, w.y1], [w.x0, w.y1]], roof = [[60, 520], [360, 486], [720, 492], [1010, 530]], g = 1330;
    let back = sky(t, { moon: { x: 690, y: 236, r: 62 }, y1: 700, n: 12, seed: 7 }) + mesquite(420, 520, 260, { t, wind: o.w, dark: 0.7, seed: 6 }) + laneHouse(880, 640, 330, 760, t, { win: [], seed: 4 });
    back += house(wallTop(roof, g + 30), roof, { seed: 45, n: 50, w: 6.5, cracks: [[[690, 900], [716, 950], [702, 1010], [728, 1060]]], inside: F(path([[330, 700], [560, 640], [760, 720], [790, 1010], [700, 1200], [420, 1210], [320, 1000]]), M.lit, 0.24 * lit) }) + [[170, 580], [340, 566], [510, 560], [680, 564], [850, 576]].map(([x, y], i) => viga(x, y, 23, 20, 16, 5, i)).join("") + tiles(60, 1010, 1118, 1176, { kind: "star", k: 58, w: 4.5 }) + ristra(372, 760, 280, 54, t, { wind: o.w });
    const S = neighShutter(q, t, { ...o, w: 5, latchK: 0.5 }); back += S.svg;
    back += ground([[-120, g + 12], [540, g], [1200, g + 8]], { hz: 1020, w: 6, seed: 17, rows: 8, inside: (lit > 0.01 ? F(path(crn([[w.x0 + 14, g + 6], [w.x1 - 14, g + 6], [w.x1 + 96, 1690], [w.x0 - 60, 1700]])), M.lit, 0.24 * lit) : "") + warmStones([[540, 1385, 170, 30], [470, 1450, 180, 38], [630, 1470, 190, 40], [540, 1560, 230, 54], [700, 1640, 220, 60]], 0.85 * lit) }) + pot(352, g + 26, 86, 104, { w: 5 }) + nopal(352, g - 68, 56, { w: 4, n: 7 });
    // our own two leaves, very close and dark: the slit opens between them
    const u = ease(o.ourSlit), xL = lerp(560, V.slit.x0, u), xR = lerp(566, V.slit.x1, u), dark = mix(M.shutterD, E.ink, 0.42), edge = (x, s) => { const P = s < 0 ? [[-160, -160], [x, -160], [x + 6, 700], [x - 2, 2080], [-160, 2080]] : [[1240, -160], [x, -160], [x - 5, 760], [x + 3, 2080], [1240, 2080]]; let g2 = "", gr = ""; for (let i = 1; i < 5; i++) { const gx = x + s * i * 128; g2 += `M${r1(gx)}-160L${r1(gx + jj(i, 6))} 2080`; for (let j = 0; j < 6; j++) { const yy = 1900 * hash(i * 7 + j * 3); gr += `M${r1(gx - s * (30 + 60 * hash(i + j)))} ${r1(yy)}q${r1(jj(i + j, 6))} 60 0 ${r1(90 + 120 * hash(j * 5 + i))}`; } }
      return form(crn(P), dark, L(gr, mix(dark, E.ink, 0.45), 5, 0.8) + L(g2, E.ink, 8) + F(poly([[x + s * 34, -160], [x + s * 46, -160], [x + s * 44, 2080], [x + s * 32, 2080]]), mix(dark, E.ink, 0.5)) + F(poly([[x, -160], [x + s * 32, -160], [x + s * 30, 2080], [x, 2080]]), mix(M.shutter, M.shutterD, 0.4)) + L(`M${r1(x + s * 7)}-160V2080`, E.moonRim, 6, 0.65) + (lit > 0.01 ? L(`M${r1(x + s * 10)} 700V1240`, M.lit, 8, 0.5 * lit) : ""), 9) + form(crn([[s < 0 ? -160 : 1240, 330], [x + s * 50, 330], [x + s * 50, 430], [s < 0 ? -160 : 1240, 430]]), mix(dark, M.shutterD, 0.4), F(poly([[-160, 404], [1240, 404], [1240, 450], [-160, 450]]), E.ink, 0.4), 8) + form(crn([[s < 0 ? -160 : 1240, 1410], [x + s * 50, 1410], [x + s * 50, 1510], [s < 0 ? -160 : 1240, 1510]]), mix(dark, M.shutterD, 0.4), F(poly([[-160, 1484], [1240, 1484], [1240, 1540], [-160, 1540]]), E.ink, 0.4), 8); };
    return { back, mid: "", front: edge(xL, -1) + edge(xR, 1), light: "", at: { window: w, lit: S.panel, latch: S.latch, buttress: { x: 712, y: 1340 }, slit: { x0: xL, x1: xR } } };
  },
  OURS(V, t, o) {
    const x0 = V.slit.x0, x1 = V.slit.x1, y0 = 330, y1 = 1420, u = clamp(o.leaf, 0, 1.1), roof = [[-120, 150], [420, 128], [1200, 96]], fl = 0.92 + 0.08 * Math.sin(t * 7.1) * Math.sin(t * 2.7), { q, nx } = Y.leafQuad({ x0, x1, y0, y1, leafW: 236, persp: 0.07 }, u), open = clamp(u * 2.2);
    let back = sky(t, { moon: null, y1: 300, n: 5 }) + house(wallTop(roof, 1960), roof, { seed: 52, n: 60, k: 1.5, w: 8, cracks: [[[930, 1500], [972, 1560], [950, 1640], [1000, 1700]]], inside: F(path([[240, 1420], [820, 1420], [960, 1700], [900, 1960], [180, 1960]]), M.lit, 0.2 * open * fl) }) + [[80, 232], [370, 220], [670, 208], [960, 194]].map(([x, y], i) => viga(x, y, 36, 40, 26, 7, i)).join("") + tiles(-60, 1160, 1512, 1624, { kind: "fan", k: 112, w: 6 }) + ground([[-120, 1850], [1200, 1838]], { hz: 1480, w: 7, seed: 5, cell: 400 });
    // the candle-lit room behind her
    const d = poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); back += F(d, M.wall) + C(d, F(path(oval(640, 760, 330, 470, 4, 12, 0.07)), M.wallL, 0.75 * fl) + F(path(oval(690, 700, 190, 280, 7, 11, 0.08)), M.lit, 0.6 * fl) + F(path(oval(712, 680, 96, 140, 9, 10, 0.08)), M.litL, 0.5 * fl) + F(poly([[x0, 1210], [x1, 1200], [x1, 1290], [x0, 1300]]), M.tileB, 0.55) + F(poly([[x0, y0], [x1, y0], [x1, y0 + 90], [x0, y0 + 60]]), M.wallD, 0.7) + F(poly([[x0, y0], [x0 + 70, y0], [x0 + 40, y1], [x0, y1]]), M.wallD, 0.6)) + ink(d, 8);
    // the shut left leaf, the frame, the sill
    let fr = planks([[44, y0], [x0, y0], [x0, y1], [44, y1]], { n: 3, w: 7, bars: [0.1, 0.52, 0.9], seed: 5, lit: 0.6 * fl }) + form(crn([[4, y0 - 60], [1076, y0 - 72], [1076, y0], [4, y0]]), M.shutter, F(poly([[0, y0 - 80], [1090, y0 - 80], [1090, y0 - 50], [0, y0 - 40]]), M.shutterL, 0.65) + F(poly([[0, y0 - 16], [1090, y0 - 16], [1090, y0 + 10], [0, y0 + 10]]), M.shutterD, 0.8), 8) + form(crn([[4, y0], [44, y0], [44, y1], [4, y1]]), M.shutterD, "", 7) + form(crn([[x1, y0], [x1 + 34, y0], [x1 + 34, y1], [x1, y1]]), M.shutterD, F(poly([[x1, y0], [x1 + 12, y0], [x1 + 12, y1], [x1, y1]]), M.lit, 0.6 * fl), 7);
    const sill = form(crn([[-10, y1 - 4], [1090, y1 - 8], [1090, y1 + 62], [-10, y1 + 62]]), mix(M.owall, M.owallL, 0.5), F(poly([[-10, y1 + 30], [1090, y1 + 26], [1090, y1 + 80], [-10, y1 + 80]]), M.owallD, 0.6) + F(poly([[x0, y1 - 10], [x1, y1 - 10], [x1 + 30, y1 + 28], [x0 - 20, y1 + 28]]), M.lit, 0.6 * open * fl), 8);
    // the leaf that is pushed open, hinge right: shut it hides her
    const Lf = Math.abs(nx - x1) < 3 ? "" : planks(q, { n: 4, w: 8, bars: [0.1, 0.52, 0.9], seed: 8, lit: nx < x1 ? 0.7 * fl : 0, inside: nx > x1 ? F(poly([q[0], [lerp(q[0][0], q[1][0], 0.3), q[0][1] - 20], [lerp(q[0][0], q[1][0], 0.22), q[3][1] + 20], q[3]]), M.lit, 0.5 * fl) : "" }), hid = nx < x1;
    return { back: back + fr + (hid ? "" : sill + Lf), mid: "", front: (hid ? sill + Lf : "") + agave(990, 2010, 260, { n: 8, t, wind: o.w, seed: 8, w: 7 }), light: "", at: { opening: { x0, x1, y0, y1 }, sill: { x: 560, y: y1 }, leafEdge: { x: nx, y: 960, y0: hid ? q[0][1] : q[1][1], y1: hid ? q[3][1] : q[2][1] }, candle: { x: 712, y: 680 } } };
  },
};
export function lane(view, t = 0, o0 = {}) {
  const V = LP.VIEWS[view]; if (!V || V.set !== "lane") throw new Error(`lz lane: no view "${view}"`);
  const o = { lit: 1, latch: 0, crack: 0, ourSlit: 1, leaf: 1, wind: 0.4, dust: 0.5, others: 1, ...o0 }; o.w = clamp(o.wind); for (const k of ["lit", "latch", "crack", "ourSlit"]) o[k] = clamp(o[k]);
  const R = VIEW[view](V, t, o), pts = { ...R.at }; if (V.moon) pts.moon = V.moon;
  return { back: R.back, mid: R.mid, front: R.front, light: R.light + dust(t, Math.round(26 * o.dust), [-20, 200, 1100, 1900], 0.35, M.sheetL), points: pts, at: (n) => { const p = pts[n]; if (!p) throw new Error(`lz lane ${view}: no point "${n}" (have ${Object.keys(pts).join(", ")})`); return p; } };
}
