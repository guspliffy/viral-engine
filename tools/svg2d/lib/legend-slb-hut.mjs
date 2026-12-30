import * as LL from "./legend-slb-look.mjs";
import * as T from "./legend-slb-hut-things.mjs";
const { N, M, cv, fillP, oval, mix, lerp, clamp, hash, uid, R1, R2, ss, glow } = LL;
const { INK, X0, X1, Y0, Y1, keep, clipS, P2, bag, st, wood, woodS, bark, pole, blob, hatch, crack, clay, earth, thatchIn, fringe, night, lampOf, moths, dust, wash, warm, poolOf, breathe, inkD, jit, nz, fray, op, pen } = T;
export * from "./legend-slb-hut-things.mjs";

// ===================== 1. THE ROOM (k01) =====================
const V1 = [1952, 740], V2 = [-1822, 740], C0 = 504;                                    // left wall runs to V1, door wall to V2; eyes at y 740
const wl = (x, y0) => lerp(V1[1], y0, (x - V1[0]) / (C0 - V1[0])), wr = (x, y0) => lerp(V2[1], y0, (x - V2[0]) / (C0 - V2[0]));   // height of the line that is at y0 in the corner
const slope = (E1, R1p) => (s, v) => [lerp(V1[0], lerp(E1[0], R1p[0], v), s), lerp(V1[1], lerp(E1[1], R1p[1], v), s)];
export const ROOM = { lamp: [806, 1236, 236], door: { x0: 745, x1: 1000, y0: 374, y1: 1000 }, moon: [930, 446, 32], floor: (x) => (x < C0 ? wl(x, 965) : wr(x, 965)), beam: (x) => wl(x, 317) };
const DR = { l: 745, r: 1000 }, dTop = (x) => wr(x, 385), dBot = (x) => wr(x, 965) + 2;
const wallL = P2([[X0, wl(X0, 317)], [C0, 317], [C0, 965], [X0, wl(X0, 965)]]), roofL = P2([[X0, Y0], [573, Y0], [800, 10], [C0, 320], [X0, wl(X0, 320)]]), floorD = P2([[X0, wl(X0, 963)], [C0, 963], [X1, wr(X1, 963)], [X1, Y1], [X0, Y1]]);
const wallRD = P2([[C0 - 2, 305], [X1, wr(X1, 305)], [X1, wr(X1, 968)], [DR.r, wr(DR.r, 968)], [DR.r, dTop(DR.r)], [DR.l, dTop(DR.l)], [DR.l, wr(DR.l, 968)], [C0 - 2, 968]]);
const WALL = () => mix(N.clay, N.clayS, .24);
const ROOMD = [wallL, wallRD, floorD, roofL, P2([[800, 6], [X1, 216], [X1, Y0], [570, Y0]]), P2([[480, 330], [800, -14], [X1, 190], [X1, 200]])];
function roomBack() {
  const L = slope([C0, 317], [800, 10]), R = slope([1400, 303], [800, 10]), S = [1, 1.1, 1.22, 1.36, 1.53, 1.74], us = (u) => lerp(1, 1.78, u); let s = "";
  s += clay(wallL, [X0, 130, C0, 1070], { seed: 4, dens: 1.1, rot: .12, f: WALL(), bare: [[62, 742, 214, 196, 3], [446, 868, 104, 128, 8]], cracks: [[322, 340, 210, 1.5, 7], [236, 640, 190, 2.4, 6], [30, 330, 200, 1.2, 6], [470, 470, 180, 1.9, 5], [150, 860, 150, -.4, 5], [380, 700, 120, .6, 4]] });
  s += clay(wallRD, [C0, 190, X1, 1040], { seed: 9, dens: .9, f: WALL(), bare: [[1096, 880, 170, 170, 5]], cracks: [[640, 300, 130, 1.3, 5], [1060, 320, 220, 1.4, 6], [690, 960, 150, -1.9, 5], [1130, 560, 190, 1.9, 6], [560, 560, 120, 1.2, 4]] });
  // shade of the hand: under the beams, in the corner, along the floor
  const B = bag(), sh = mix(N.clayS, INK, .3); B.add(sh, st([[C0, 300], [C0 - 6, 640], [C0 + 2, 975]], 46, [1, .7, 1]), .5); for (let i = 0; i < 34; i++) { const x = lerp(X0, X1, i / 33), y = x < C0 ? wl(x, 317) : wr(x, 305), h = 46 + 40 * hash(i * 3); B.add(sh, st([[x, y], [x - 8, y + h * .6], [x - 14, y + h]], 13, [1, .8, .1]), .7); if (x < DR.l - 40 || x > DR.r + 40) { const q = ROOM.floor(x); B.add(sh, st([[x, q + 6], [x + 5, q - 26], [x + 9, q - 44 * hash(i * 7)]], 12, [1, .8, .1]), .65); } }
  B.add(mix(N.clayS, INK, .5), hatch(C0 - 30, 520, 50, 380, 1.35, 16, 70, 4.5, 3) + hatch(C0 + 26, 640, 40, 520, 1.75, 18, 66, 4.5, 6), .75); s += B.svg();
  // scratches: somebody counted, somebody played with a nail
  let c = ""; for (let i = 0; i < 7; i++) c += st([[262 + i * 15, 768 - i * 2 + 5 * jit(i)], [265 + i * 15, 800 - i * 2], [262 + i * 15 + 3 * jit(i), 822 - i * 2 + 6 * jit(i * 3)]], 5); c += st([[254, 806], [310, 786], [372, 774]], 5); s += fillP(c, mix(N.clayS, INK, .5), .85) + fillP(st([[262, 812], [318, 792], [374, 780]], 3), N.clayL, .7);
  // roof, left slope and right slope
  s += clipS(roofL, thatchIn((u, v) => L(us(u), v), { rows: 6, cols: 9, n: 9, seed: 2, dim: .2 })) + clipS(P2([[800, 6], [X1, 216], [X1, Y0], [570, Y0]]), thatchIn((u, v) => R(us(u), v * 1.0), { rows: 6, cols: 7, n: 6, seed: 5, dim: .5 }));
  const wo = { f: mix(N.wood, N.woodS, .12), lines: 2000 };
  for (let j = 1; j < 6; j++) { const a = L(1.8, j / 6 + .012 * jit(j)), b = L(1, j / 6); s += pole(a, b, 21, { ...wo, w1: .62, seed: j + 3, w: 4 }); } for (let j = 1; j < 6; j++) s += pole(R(1.8, j / 6), R(1, j / 6), 20, { ...wo, dim: 1, f: mix(N.wood, N.woodS, .5), l: mix(N.woodL, N.woodS, .5), w1: .7, seed: j + 13, w: 4 });
  for (let i = S.length - 1; i > 0; i--) { const z = S[i]; s += pole(L(z, -.04), L(z, 1.03), 34 * z ** 1.5, { ...wo, seed: i + 21, side: -1 }); }
  // the gable: rafters, king post, braces, tie beam
  s += fringe([[506, 330], [650, 176], [798, 26]], 62, { n: 44, a: 1.25, seed: 4, w: 9 }) + fringe([[802, 26], [1000, 128], [1230, 238]], 70, { n: 56, a: 1.9, seed: 7, w: 9 });
  s += pole([850, 246], [848, 20], 34, { ...wo, seed: 5 }) + pole([872, 216], [990, 92], 22, { ...wo, seed: 6 }) + pole([828, 220], [712, 106], 22, { ...wo, seed: 7 }) + pole([492, 332], [812, -4], 38, { ...wo, seed: 8 }) + pole([788, -2], [1240, 224], 38, { ...wo, seed: 9 }) + pole([1240, wr(1240, 303)], [496, 306], 40, { ...wo, seed: 10, side: -1 }) + pole([X0 - 10, wl(X0, 312)], [522, 322], 54, { ...wo, w1: .72, seed: 11 });
  s += T.rope([[486, 296], [520, 344]], 15, 4) + T.rope([[828, 232], [874, 222]], 11, 3) + T.rope([[826, 214], [872, 238]], 11, 3);
  // floor
  s += earth(floorD, [X0, 965, X1, Y1], { seed: 3 }); const F = bag(); for (let i = 0; i < 30; i++) { const x = lerp(X0, X1, hash(i * 3.7)), y = ROOM.floor(x) + 2; F.add(mix(N.floorS, INK, .45), T.sl(x, y + 8 * hash(i), 60, 9), .5); } F.add(mix(N.floor, N.clayL, .3), Array.from({ length: 16 }, (_, i) => { const x = lerp(X0, X1, hash(i * 5.1)); return x > 720 && x < 1030 ? "" : T.crumb(x, ROOM.floor(x) + 4, 12 + 16 * hash(i), 7 + 5 * hash(i * 2), i); }).join(""), 1); s += F.svg();
  // footprints of bare feet, small and big, from the door in
  let f = ""; for (const [x, y, k, a] of [[846, 1056, .62, .1], [792, 1098, .7, -.1], [900, 1110, .5, .2], [858, 1162, .55, 0], [300, 1330, 1.1, -.6], [200, 1262, 1, -.7], [470, 1396, .7, -.5]]) f += T.footprint(x, y, k, a); s += fillP(f, mix(N.floorS, INK, .3), .55);
  // moonlight over the sill
  s += fillP(P2([[752, 992], [1000, 1016], [1130, 1150], [860, 1118]]), mix(N.moon, N.low, .45), .2);
  return s;
}
// the plank door. open 1 = swung in, against the wall like in the painting; 0 = shut
const leafQuad = (open) => { const a = open * 2.27, X = DR.l + 262 * Math.cos(a), z = 1 + .3 * Math.sin(a), q = Math.max(X, DR.l); return P2([[DR.l, dTop(DR.l)], [X, 740 - (740 - dTop(q)) * z], [X, 740 + (dBot(q) - 740) * z], [DR.l, dBot(DR.l)]]); };
function leafOf(open) { const a = open * 2.27, w = 262, X = DR.l + w * Math.cos(a), z = 1 + .3 * Math.sin(a), y0 = 740 - (740 - dTop(X > DR.l ? X : DR.l)) * z, y1 = 740 + (dBot(X > DR.l ? X : DR.l) - 740) * z - 8, a0 = dTop(DR.l) + 6, a1 = dBot(DR.l) - 6, at = (u, v) => { const q = u * z / (u * z + (1 - u)) * .0 + u; return [lerp(DR.l + 2, X, q), lerp(lerp(a0, y0, q), lerp(a1, y1, q), v)]; }, sd = X > DR.l; let s = "";
  s += fillP(P2([at(0, 1), at(1, 1), [at(1, 1)[0] - 60, at(1, 1)[1] + 18], [at(0, 1)[0] - 40, at(0, 1)[1] + 10]]), INK, .4); const U = [0, .22, .47, .73, 1]; for (let i = 0; i < 4; i++) { const g = .012, r = .008 * jit(i * 3), v1 = 1 + .01 * jit(i * 7); s += woodS(at(U[i] + g, r), at(U[i] + g, v1), at(U[i + 1] - g, v1), at(U[i + 1] - g, r), { seed: i * 3 + 2, w: 4.4, grain: 9, f: mix(N.wood, N.woodL, .1 * (i % 3)) }); }
  for (const [v, k] of [[.14, 1], [.56, 5], [.86, 3]]) { s += woodS(at(.04, v), at(.97, v), at(.97, v + .075), at(.04, v + .07), { seed: k + 11, w: 4.6, knots: [], grain: 6, f: mix(N.wood, N.woodL, .25) }); for (const u of [.12, .36, .6, .86]) { const p = at(u, v + .036); s += oval(p[0], p[1], 5, 6.5, INK) + oval(p[0] - 1, p[1] - 1.5, 2.6, 3, mix(N.woodL, N.woodS, .3)); } }
  const p = at(.9, .47); return s + fillP(st([[p[0], p[1]], [p[0] + 6, p[1] + 26], [p[0] - 3, p[1] + 58]], 11, [1, 1, .8]), INK) + fillP(st([[p[0], p[1]], [p[0] + 6, p[1] + 26], [p[0] - 3, p[1] + 56]], 6, [1, 1, .8]), M.rope); }
const frameOf = () => { const a = dTop(DR.l), b = dTop(DR.r), f = mix(N.wood, N.woodL, .12); return woodS([DR.l - 26, a - 16], [DR.l - 22, dBot(DR.l) + 6], [DR.l + 8, dBot(DR.l) + 4], [DR.l + 6, a - 14], { seed: 31, f, knots: [[.4, .5, 7]] }) + woodS([DR.r - 8, b - 14], [DR.r - 6, dBot(DR.r) + 6], [DR.r + 34, dBot(DR.r) + 14], [DR.r + 32, b - 20], { seed: 32, f }) + woodS([DR.l - 44, a - 34], [DR.r + 54, b - 40], [DR.r + 56, b + 2], [DR.l - 42, a + 4], { seed: 33, f }) + woodS([DR.l - 20, dBot(DR.l) - 6], [DR.r + 14, dBot(DR.r) - 8], [DR.r + 20, dBot(DR.r) + 14], [DR.l - 24, dBot(DR.l) + 12], { seed: 34, f: mix(N.wood, N.clay, .35), knots: [] }); };
// his shadow climbs the wall and bends over the roof: the same drawing twice, folded along the beam
export function foldShadow(svg, a = .62) { if (!svg) return ""; const id = uid("fs"), k = (wl(C0, 317) - wl(0, 317)) / C0, y0 = wl(0, 317), kx = .75, ky = -.1; return `<clipPath id="${id}a"><path d="${wallL}"/><path d="${wallRD}"/></clipPath><clipPath id="${id}b"><path d="${roofL}"/></clipPath><g opacity="${a}" style="mix-blend-mode:multiply"><g clip-path="url(#${id}a)">${svg}</g><g clip-path="url(#${id}b)"><g transform="matrix(${(1 + kx * k).toFixed(4)} ${(ky * k).toFixed(4)} ${-kx} ${1 - ky} ${R1(kx * y0)} ${R1(ky * y0)})">${svg}</g></g></g>`; }
export function room(wt = 0, o = {}) {
  const [lx, ly, ls] = o.lamp ?? ROOM.lamp, open = o.doorOpen ?? 1, b = breathe(wt), d = ROOM.door, li = o.light ?? 1;
  const sky = keep("roomSky", () => { const [g, gu] = T.grad(0, 0, 0, 260, [[0, N.top], [1, mix(N.top, "#3a2a72", .5)]]); let s = ""; for (let i = 0; i < 46; i++) { const X = 540 + 680 * hash(i * 3.1), Y = 20 + 250 * hash(i * 7.3), r = 1.2 + 2.2 * hash(i * 2) ** 2; s += `M${R1(X - r)} ${R1(Y)}l${R1(r)} ${R1(-r)} ${R1(r)} ${R1(r)} ${R1(-r)} ${R1(r)}z`; } return g + `<path d="M500 0h720v320h-720z" fill="${gu}"/>` + fillP(s, N.dot, .85); });
  const cid = uid("dr"), doorClip = (s) => `<clipPath id="${cid}"><path d="M${d.x0 - 8} ${d.y0 - 70}H${d.x1 + 8}V${d.y1 + 26}H${d.x0 - 8}Z"/></clipPath><g clip-path="url(#${cid})">${s}</g>`;
  const out = (svg = "") => sky + doorClip(night(wt, { x0: d.x0 - 14, x1: d.x1 + 14, y0: 296, y1: 1020, hy: 728, k: .8, moon: ROOM.moon, fire: 62, palm: [800, 92], rows: 6, gh: 120, fseed: 2.2 }) + LL.ash(wt, { n: 30, box: [d.x0 - 14, 330, d.x1 + 14, 990], s: .85 }) + svg);
  const back = keep("roomBack", roomBack) + keep("roomFrame", frameOf) + (open > .995 ? keep("leaf1", () => leafOf(1)) : leafOf(open));
  const light = `<g opacity="${R2(.82 + .18 * b)}" style="mix-blend-mode:soft-light">${keep(`roomWarm${lx},${ly},${R2(open)}`, () => clipS([wallL, wallRD, floorD, leafQuad(open)], warm([lx - 130, ly - 260, 700], N.lamp, .95, .95)))}</g>` + poolOf(lx, ly + 6, ls, wt) + op(1 - li, LL.rect(X0, Y0, X1 - X0, Y1 - Y0, "#120a20"));
  const dark = keep(`roomDark${lx},${R2(open)}`, () => clipS([...ROOMD, leafQuad(open)], wash([lx - 120, ly - 160, 260, 1330], mix(N.top, "#1a0c20", .6), .88, 1.08)));
  const lamp = oval(lx, ly + 4, ls * .42, ls * .075, INK, .55) + lampOf(lx, ly, ls, wt, { light: li }) + moths(wt, lx, ly - ls * .6, ls * .55, 3, ls / 240);
  const front = dust(wt, [X0, 300, X1, 1500], 30, N.lamp, .55);
  const L = { back, light, dark, lamp, front, outside: out };
  L.all = (q = {}) => out(q.outside) + back + (q.shadow ? foldShadow(q.shadow, q.shadowA) : "") + light + dark + (q.behindLamp ?? "") + (o.lampBefore ? "" : lamp) + (q.people ?? "") + (o.lampBefore ? lamp : "") + front + (q.front ?? ""); return L;
}
