// The Pied Piper (new film): pictures 1, 2, 4, 5, 6. Opus 5.6, 30 Dec 2026. From the knee down two happy strangers, from the knee up a frightened child.
import * as PP from "./legend-pp-look.mjs";
import * as S from "./legend-pp-set.mjs";
import * as A from "./legend-pp-acts.mjs";
const { M, R, INK, lerp, clamp, mix, R1, brush, tube, ln, ss, sm, B, L2, glow, shade, cam, rect, K, TAU, hit, shake, oval, poly, gradV, spring } = PP, { person, head, armTo, foot, stand, up, steps, kick, tapU, cloth, tap3, hemBand } = A;
export const HAS = [1, 2, 4, 5, 6];
export const draw = (n, t, x) => ({ 1: (t, x) => (x.framing === "B" ? cam(s1(t, x), [570, 1010], 1.36 + .05 * x.fu) : s1(t, x)), 2: (t, x) => (x.framing === "A" ? cam(s2(t, x), [520, 800], 1.3 + .05 * x.fu) : s2(t, x)), 4: (t, x) => (x.framing === "B" ? cam(s4(t, x), [540, 960], 1.42 + .06 * x.fu) : s4(t, x)), 5: s5, 6: s6 })[n](t, x);
const night = () => rect(-400, -400, 1880, 2720, "#0c2836");
// the street through the small window: houses, a lantern, far down a flat red hat
const outStreet = (t, hat = 1, hx = 0) => (g) => { const p = g(.5, .5), k = Math.abs(g(0, 1)[1] - g(0, 0)[1]) / 3; let s = gradV(p[1] - 300, p[1] + 260, [[0, "#0e2f42"], [1, "#2f6a7a"]]); s += S.house(p[0] - 80, p[1] + 170, k * .55, { seed: 3, lit: [0], lean: .3 }) + S.house(p[0] + 105, p[1] + 175, k * .5, { seed: 5, lean: -.3 }) + S.lantern(p[0] - 4, p[1] + 190, k * .62, 1, t); if (hat) s += `<g opacity="${hat}">` + brush([[p[0] + 34 + hx, p[1] + 178], [p[0] + 35 + hx, p[1] + 120], [p[0] + 37 + hx, p[1] + 74]], [26, 20, 9], "#122029") + oval(p[0] + 37 + hx, p[1] + 72, 26, 5.5, PP.C.hat) + oval(p[0] + 37 + hx, p[1] + 66, 12, 8, PP.C.hat) + "</g>"; return s + S.fogBand(p[1] + 170, 90, "#5a929c", .7, t); };
const kidMouth = (x, id, t) => x.talk(id, t);

// ---------- 1: the two soles, huge, dance on their own; Mama is dragged about; Lena lies quite still
function s1(t, x) {
  const q = [kick(t, 0), kick(t, 1)], kz = 410, F = [[262 + q[0].dx * kz, 1375 + q[0].dy * kz], [640 + q[1].dx * kz, 1625 + q[1].dy * kz]], pull = [(q[0].dx + q[1].dx) * .5, (q[0].dy + q[1].dy) * .5], j = shake(t, 5), z = 1.02 + .03 * ss(x.s / x.d);
  let s = S.attic({ t, turned: 0, out: outStreet(t), P: S.view({ cx: 560, hy: 640, s: 1000, eye: 1.55 }) });
  s += S.candle(985, 905, 105, t); s += S.beam([890, 912], [1100, 912], 26, { seed: 4 });
  // the bed
  s += S.beam([318, 520], [318, 900], 46, { seed: 51 }) + S.beam([842, 520], [842, 900], 46, { seed: 52 }) + poly([[336, 560], [440, 530], [580, 518], [720, 530], [824, 560], [824, 860], [336, 860]], R.beam, 6, [600, 660, 730].map((y) => ln([[336, y], [824, y - 4]], 5, R.beamS)).join("") + tap3([[380, 580], [580, 545], [790, 580]], 16, R.beamL)) + oval(318, 512, 34, 32, INK) + oval(318, 512, 28, 26, R.beam) + oval(842, 512, 34, 32, INK) + oval(842, 512, 28, 26, R.beam);
  s += S.pillow(578, 760, 400, 220, -2) + S.quilt([[-90, 1830], [1170, 1830], [800, 850], [356, 850]], { n: 7, m: 8, persp: 2.4, bulge: 40, w: 4 });
  // Lena: still, hands clawed into the sheet, she stares at her own feet
  const L = { x: 580, y: 726, k: 176 }, hd = head({ who: "le", ...L, yaw: -8 + 26 * q[0].dx, pitch: 30, roll: -5, expr: "feet", look: [-.35 + .5 * q[0].dx, 1.25], talk: kidMouth(x, "L01", t), t, tear: .3, blink: 0 });
  // narrow shoulders, a waist, then the shift spreads over her drawn-up legs; both arms bent, fists in the sheet
  const px = pull[0] * 60, py = pull[1] * 50, shirt = [[536, 852], [580, 846], [624, 852], [672, 876], [690, 940], [672, 1040], [704, 1110], [764 + px, 1196 + py], [726 + px, 1246 + py], [600 + px, 1262 + py], [462 + px, 1236 + py], [410 + px, 1190 + py], [460, 1110], [486, 1040], [468, 940], [488, 876]];
  s += hd.back + rect(552, 800, 56, 70, M.skLeS); const fist = 4 * Math.sin(t * 19), aL = armTo({ who: "le", a: [492, 906], b: [398, 1092], k: 176, wide: .86, round: true, elbow: [420, 990], hand: { ang: 118 + fist, pose: "grip", view: "back", side: 1 }, patch: false }), aR = armTo({ who: "le", a: [668, 906], b: [752, 1080], k: 176, wide: .86, round: true, elbow: [744, 982], hand: { ang: 66 - fist, pose: "grip", view: "back", side: -1 }, patch: true });
  s += cloth(shirt, "cream", 5, [[[530, 900], [524, 1010], [506, 1060], 16], [[640, 900], [650, 1000], [640, 1060], 18], [[520, 1090], [480 + px * .5, 1160], [452 + px, 1220 + py], 26], [[584, 1080], [580 + px * .5, 1160], [570 + px, 1246 + py], 22], [[650, 1090], [690 + px * .5, 1160], [710 + px, 1226 + py], 26], [[486, 1050], [580, 1074], [672, 1050], 12], [[566, 900], [566, 980], [560, 1040], 12, 1], [[548, 1100], [530 + px * .5, 1170], [516 + px, 1240 + py], 14, 1]], [0, 2, 7, 11]) + hemBand([[416 + px, 1176 + py], [470 + px, 1214 + py], [600 + px, 1238 + py], [722 + px, 1222 + py], [752 + px, 1184 + py]], 9) + aL.svg + aR.svg + cloth([[528, 850], [580, 874], [632, 850], [622, 822], [580, 838], [538, 822]], "cream", 4) + hd.front;
  // the shins and the soles
  const legs = [0, 1].map((i) => foot({ x: F[i][0], y: F[i][1], k: kz * (1 + .06 * q[i].tip / 30), ...up(q[i].roll, q[i].tip, q[i].yaw), pin: "ankle", side: i ? 1 : -1, curl: q[i].curl, spread: .5, knee: i ? [660 + pull[0] * 50, 1175] : [505 + pull[0] * 50, 1165], kneeR: .15, child: true, dust: .8, rope: .0, light: [-.6, -.7], persp: .3 }));
  // Mama, thrown across the shins, shaken by every kick
  const mx = 712 + pull[0] * 230 + j[0], my = 1062 + pull[1] * 170 + j[1], roll = -26 + pull[0] * 40, mh = head({ who: "ma", x: mx, y: my, k: 236, yaw: -34, pitch: 12, roll, expr: "heaves", t, plaitSide: [1], plaitLen: .9, blink: 0 });
  const back = cloth([[mx + 40, my + 40], [mx + 170, my - 50], [mx + 330, my + 10], [1170, 1130 + pull[1] * 40], [1240, 1500], [1180, 1800], [980, 1690 + pull[1] * 30], [mx + 220, my + 450], [mx + 84, my + 270]], "moss", 7, [[[mx + 180, my], [mx + 300, my + 130], [1020, 1480], 34], [[mx + 280, my + 20], [1000, 1200], [1120, 1420], 26], [[mx + 120, my + 130], [mx + 220, my + 280], [980, 1600], 30], [[mx + 230, my + 0], [mx + 360, my + 90], [1090, 1290], 20, 1]]);
  let fr = ""; for (let i = 0; i < 15; i++) { const u = i / 14, p = [lerp(mx + 100, 980, u), lerp(my + 300, 1692, u) + 24 * Math.sin(u * 3)]; fr += brush([p, [p[0] - 8, p[1] + 24], [p[0] - 10 + 6 * Math.sin(i * 2 + t * 20), p[1] + 50]], [12, 12, 5], INK) + brush([p, [p[0] - 8, p[1] + 24], [p[0] - 10 + 6 * Math.sin(i * 2 + t * 20), p[1] + 46]], [7, 7, 2], M.moss); }
  const skirt = cloth([[930, 1560], [1200, 1500], [1240, 1990], [860, 1990], [880, 1720]], "lin", 7, [[[960, 1620], [950, 1780], [930, 1960], 30], [[1040, 1600], [1040, 1780], [1050, 1970], 26]]);
  const wr = [[F[0][0] + 118, F[0][1] - 110], [F[1][0] + 66, F[1][1] - 150]], a1 = armTo({ who: "ma", a: [mx + 90, my + 170], b: wr[0], k: 236, bend: 1, round: true, wide: .92, hand: { ang: 205, pose: "grip", view: "back", side: -1, more: {} } }), a2 = armTo({ who: "ma", a: [mx + 330, my + 350], b: wr[1], k: 236, elbow: [lerp(wr[1][0], mx + 330, .62), lerp(wr[1][1], my + 350, .5) + 46], sleeve: .5, wide: .92, hand: { ang: 196, pose: "grip", view: "back", side: -1 } });
  s += legs[0].svg + legs[1].svg.replace(/^/, ""); s += a2.svg + a1.svg + skirt + mh.back + back + fr + A.heart(mx + 300, my + 130, 36, 4, 20) + mh.front;
  // soles in front of her hands
  const toes = [0, 1].map((i) => foot({ x: F[i][0], y: F[i][1], k: kz * (1 + .06 * q[i].tip / 30), ...up(q[i].roll, q[i].tip, q[i].yaw), pin: "ankle", side: i ? 1 : -1, curl: q[i].curl, spread: .5, child: true, dust: .8, light: [-.6, -.7], persp: .3 })); s += toes[0].svg + toes[1].svg;
  // the bed's foot board, nearest to us
  s += S.beam([-80, 1980], [1160, 1980], 120, { seed: 61 }) + S.beam([-80, 1868], [1160, 1868], 150, { seed: 60, grain: 10 });
  const m0 = legs[0].at.ball, m1 = legs[1].at.ball; s = cam(s, [540, 1010], z, j[0] * .7, j[1] * .7);
  return night() + s + shade(.3, [500, 1300, 620, 1350], "#04101c") + glow(360, 1330, 760, PP.LIT.cool, .42) + glow(985, 830, 420, PP.LIT.warm, .5) + (void m0, void m1, "");
}
// ---------- 2: she presses the feet to her chest and smiles at Lena. At the lower right, in a patch of light: one toe
function s2(t, x) {
  const e = ss(x.s / .8), z = lerp(1.2, 1.08, e), w = .5 * (1 - .45 * e), q = [kick(t, 0, w), kick(t, 1, w)], hx = q[0].dx * 60, hy = q[0].dy * 50;
  let s = S.attic({ t, P: S.view({ cx: 430, hy: 560, s: 1120, eye: 1.6 }), window: false }) + S.floorOf(S.view({ cx: 430, hy: 560, s: 1120, eye: 1.6 }), { x0: -1.35, x1: 1.5, z0: .8, z1: 4, n: 11, seed: 6 });
  s += glow(880, 1800, 360, "#ffd88a", .55, .38);
  // the bed from the side, Lena half sitting in it
  s += S.beam([40, 780], [40, 1640], 66, { seed: 70 }) + oval(40, 770, 46, 44, INK) + oval(40, 770, 39, 37, R.beam) + S.pillow(150, 1020, 250, 270, 62) + poly([[60, 1220], [640, 1200], [648, 1330], [60, 1350]], R.sheet, 5, tap3([[90, 1290], [350, 1270], [630, 1280]], 26, R.sheetS));
  const lh = { x: 262, y: 912, k: 190 }, lk = x.s < .5 ? "small" : { from: "small", to: "love", u: ss((x.s - .5) / .9) }, hd = head({ who: "le", ...lh, yaw: 48, pitch: 2, roll: -8, expr: lk, look: [.8, -.25], t, blink: undefined });
  s += hd.back + cloth([[196, 1030], [290, 1004], [370, 1060], [430, 1140], [640 + hx, 1046 + hy], [668 + hx, 1130 + hy], [560, 1235], [380, 1262], [190, 1258], [170, 1130]], "cream", 5, [[[330, 1060], [420, 1170], [620 + hx, 1090 + hy], 24], [[230, 1080], [240, 1170], [330, 1240], 20], [[400, 1200], [500, 1200], [600 + hx, 1140 + hy], 16]], [4, 5]) + hemBand([[628 + hx, 1050 + hy], [646 + hx, 1092 + hy], [650 + hx, 1140 + hy]], 8);
  const legs = [1, 0].map((i) => foot({ x: 716 + hx + i * 18 + q[i].dx * 26, y: 1068 + hy + i * 34 + q[i].dy * 26, k: 178, toe: [-.1 + .5 * q[i].roll / 60, -1, .12 + i * .1], sole: [1, -.05, .3], side: i ? 1 : -1, child: true, dust: .7, curl: q[i].curl, knee: [600 + hx, 1088 + hy + i * 26], kneeR: .2 }).svg).join("");
  const hands = armTo({ who: "le", a: [262, 1072], b: [398, 1196 - 14 * ss((x.s - .6) / .5)], k: 176, bend: -1, patch: true, hand: { ang: 24, pose: x.s < .8 ? "grip" : "rest", view: "back", side: 1 } });
  // Mama bows over the bed's foot, both arms round the feet
  const mh = { L: { at: [652 + hx, 1118 + hy], z: 1.1, pose: "cover", aim: [-.75, -.5, .3], palm: "down", pole: [-.6, 1, .2] }, R: { at: [700 + hx, 1146 + hy], z: 1.25, pose: "cover", aim: [-.95, .1, .2], palm: "down", pole: [.7, 1, .1] } }, mama = (hands) => person({ who: "ma", x: 800 + 5 * Math.sin(t * 1.9), y: 742 + 6 * Math.sin(t * 5) * (1 - e) + 5 * Math.sin(t * 2.6), k: 186, yaw: -46, headYaw: -58, bow: 20, pitch: 8, roll: -8, t, expr: { from: "grips", to: "love", u: ss((x.s - .25) / .5) }, look: [-.8, .1], talk: x.talk("L02", t), plaitSide: [1], plaitLen: 1.1, feet: { mode: "tap", t, tapFoot: 0, yaw: -30, gap: .7 }, hands }), P = mama({ L: { free: true }, R: mh.R }), far = mama({ L: mh.L, R: { free: true } }); // the far arm lies behind the feet, so the feet stay in sight
  s += P.front + far.hands + legs + P.hands + hands.svg + hd.front;
  // the bed's near side
  s += S.quilt([[30, 1500], [610, 1500], [590, 1240], [60, 1256]], { n: 6, m: 3, w: 4 }) + S.beam([20, 1548], [640, 1548], 74, { seed: 72 }) + S.beam([640, 1330], [640, 1790], 60, { seed: 73 }) + oval(640, 1322, 42, 40, INK) + oval(640, 1322, 35, 33, R.beam);
  void sm; return night() + cam(s, [560, 1130], z, 0, 60) + shade(.3, [600, 1010, 560, 1300], "#04101c") + glow(200, 760, 620, PP.LIT.cool, .22) + glow(820, 1750, 300, "#ffcf80", .4, .5) + glow(1000, 820, 460, PP.LIT.warm, .35);
}
// ---------- 4: the kitchen in the morning. Hands on her ears; the milk trembles in time; she looks down past the table
function s4(t, x) {
  const dn = ss((t - x.cue.down4) / .5), z = lerp(1.0, 1.09, ss(x.s / x.d)), k = 292, b = PP.beat(t);
  let s = S.kitchen({ t, P: S.view({ cx: 560, hy: 800, s: 1080, eye: 1.5 }) }) + glow(880, 420, 900, "#ffdc90", .5);
  s += S.beam([310, 1100], [310, 1600], 44, { seed: 80 }) + S.beam([780, 1100], [780, 1600], 44, { seed: 81 }) + S.beam([300, 1120], [790, 1120], 58, { seed: 82 });
  const L = person({ who: "le", x: 540, y: 900, k: 292, yaw: -6, headYaw: lerp(-6, 8, dn), pitch: lerp(4, 17, dn), roll: lerp(0, 5, dn), t, expr: { from: "shame", to: "feet", u: dn }, look: [lerp(-.5, .45, dn), lerp(.2, 1, dn)], talk: x.talk("L04", t), feet: { mode: "none" }, hands: { L: { p: [-.47, .12], z: .7, pose: "cover", aim: [.1, -1, .2], palm: [.9, .1, -.3], pole: [-1, .5, .3] }, R: { p: [.47, .12], z: .7, pose: "cover", aim: [-.1, -1, .2], palm: [-.9, .1, -.3], pole: [1, .5, .3] } } });
  s += L.svg; const q = .35 + .65 * b.hit;
  s += S.tableTop(-60, 1140, 1720, 300, { inset: 70, legs: false, th: 70 }) + S.jug(960, 1500, 270) + S.loaf(800, 1610, 250) + S.cup(290, 1650, 250, { shiver: q, t }) + (() => { const u = b.u; return [0, 1, 2].map((i) => { const g = (i - 1) * .7; return oval(290 + g * 54, 1650 - 180 - 54 * Math.sin(Math.PI * clamp(u * 1.5)) * (1 - .3 * Math.abs(g)), 7, 8, M.milkL, clamp(1.4 - u * 1.6)); }).join(""); })();
  s += poly([[-60, 1790], [1140, 1790], [1140, 1990], [-60, 1990]], mix(M.oakS, INK, .45), 0) + cloth([[60, 1300], [1030, 1300], [1130, 1545], [1090, 1640], [930, 1600], [760, 1652], [560, 1604], [360, 1650], [180, 1602], [30, 1640], [-40, 1545]], "cloth", 5).replace(/^/, "").slice(0, 0);
  return cam(s, [548, 980], z, 0, 0) + shade(.42, [540, 1000, 620, 1300], "#2a1206");
}
// ---------- 5: under the table. One toe. Then its neighbour
function s5(t, x) {
  const P = S.view({ cx: 540, hy: 330, s: 1500, eye: 1.05 }), T = x.cue.tap5, k = 590, big = (a) => { const u = (t - a) / .3; return u < -.8 || u > 1 ? 0 : u < 0 ? ss((u + .8) / .8) : u < .2 ? 1 - u / .2 : 0; }, a = Math.max(big(T[0]), big(T[1]), big(T[2])), b = Math.max(big(T[2] - .02) * .9, big(T[2] + .27)), imp = Math.max(...T.map((q) => hit(t, q, .2)));
  let s = S.floorOf(P, { x0: -1.4, x1: 1.4, z0: .85, z1: 6, n: 9, seed: 12, seam: 10 }); s += rect(-20, -20, 1120, 560, "#1c0e08") + shade(.0, [0, 0, 1, 2]) + gradV(300, 900, [[0, "#1c0e08"], [1, "#1c0e08", 0]]);
  s += S.beam([90, -20], [70, 830], 92, { seed: 90 }) + S.beam([1000, -20], [1015, 830], 92, { seed: 91 });
  s += oval(330, 1412, 210, 40, "#1c0c06", .5) + oval(760, 1412, 210, 40, "#1c0c06", .5);
  const L = foot({ x: 340, y: 1420, k, ...stand(-13, { tilt: 30 }), pin: "ball", side: -1, child: true, dust: .5, knee: [430, 360], kneeR: .16, light: [.5, -.8] }), Rr = foot({ x: 750, y: 1420, k, ...stand(13, { tilt: 30 }), pin: "ball", side: 1, child: true, dust: .5, curl: [-1.25 * a, -1.15 * b, -.2 * b, 0, 0], knee: [660, 360], kneeR: .16, light: [.5, -.8] });
  s += L.svg + Rr.svg + poly([[170, -20], [920, -20], [960, 470], [820, 520], [560, 494], [330, 524], [130, 470]], M.cream, 7, tap3([[330, -20], [320, 250], [300, 510]], 40, M.creamS) + tap3([[560, -20], [570, 250], [590, 490]], 34, M.creamS) + tap3([[760, -20], [790, 260], [810, 510]], 40, M.creamS) + hemBand([[110, 420], [330, 474], [560, 446], [820, 470], [980, 420]], 16) + hemBand([[110, 380], [330, 436], [560, 406], [820, 430], [980, 380]], 11));
  if (imp > 0) for (let i = 0; i < 7; i++) { const g = i / 6 * Math.PI, r = 60 + 70 * (1 - imp); s += oval(664 + Math.cos(g) * r * 1.4, 1546 - Math.sin(g) * r * .4, 7 * imp + 2, 5 * imp + 1, M.creamL, .7 * imp); }
  const z = lerp(1.0, 1.1, ss(x.s / x.d)); return cam(s, [640, 1300], z, lerp(0, 0, 0), 0).replace("translate(540 960)", "translate(620 1240)") + glow(760, 1420, 620, "#ffd890", .42, .6) + shade(.6, [640, 1360, 420, 1200], "#180a04");
}
// ---------- 6: the feet pull her off the chair; the whole table comes down with her; Mama jumps after her
function s6(t, x) {
  const c = x.cue, u = clamp((t - c.pull6) / (c.catch6 - c.pull6)), run = ss(u), got = ss((t - c.catch6) / .35), z = lerp(1, 1.06, ss(x.s / x.d)), lx = lerp(640, 305, run) - 26 * got + 8 * Math.sin(t * 25) * (1 - got), ly = 900 - 50 * Math.sin(Math.PI * clamp(u * 2) ) , k = 172, j = shake(t, 3 * (hit(t, c.crash6[0]) + hit(t, c.crash6[1]) + hit(t, c.crash6[2])) * 2);
  let s = S.kitchen({ t, doorX: -1.2, hearthX: 1.45, shelfX: .3, P: S.view({ cx: 560, hy: 760, s: 1040, eye: 1.6 }) }) + glow(200, 500, 800, "#ffdc90", .4);
  // the table, its cloth slides off towards her
  s += S.tableTop(560, 1130, 1290, 120, { leg: 420, inset: 40 }); const sl = ss(u * 1.15), hx = lx + 128, hy = ly + 320;
  // Mama behind the table's end, jumps
  const mu = ss((t - c.pull6 - .35) / (c.catch6 - c.pull6 - .2)), mx = lerp(960, 566, mu) - 18 * got, my = 745 - 90 * Math.sin(Math.PI * clamp(mu)) + 80 * got, P = person({ who: "ma", x: mx, y: my, k: 188, yaw: -62, headYaw: -64, bow: lerp(6, 26, mu), t, pose: "walk", step: .15 + 1.3 * mu, stride: 1.15, expr: mu < .05 ? "gasp" : got > .4 ? "worry" : "panic", look: [-.9, .3], plaitSide: [1], plaitLen: 1.1, hands: { L: { at: got > 0 ? [lerp(mx - 216, lx + 58, got), lerp(my + 372, ly + 236, got)] : [mx - 216, my + 372], z: 1.2, pose: got > .3 ? "cover" : "spread", aim: [-1, .1, .2], palm: "down" }, R: { at: got > 0 ? [lerp(mx - 176, lx + 72, got), lerp(my + 440, ly + 330, got)] : [mx - 176, my + 440], z: .8, pose: got > .3 ? "cover" : "spread", aim: [-1, .2, .2], palm: "down" } } });
  const cl = [[hx, hy - 14], [lerp(560, hx + 160, .3), lerp(1180, hy, .5) - 10], [lerp(620, 700, sl), 1180 + 60 * sl], [lerp(1090, 860, sl), 1178 + 40 * sl], [lerp(1130, 900, sl), lerp(1300, 1420, sl)], [lerp(860, 700, sl), lerp(1330, 1560, sl)], [lerp(580, 520, sl), lerp(1340, 1480, sl)], [hx + 40, hy + 120], [hx - 10, hy + 26]];
  // caught: she lets the cloth go, it sinks onto the boards in a heap
  const dr = clamp((t - c.catch6 - .1) / .42) ** 2; if (dr > 0) { const heap = [[424, 1790], [500, 1752], [590, 1766], [690, 1748], [772, 1786], [790, 1836], [700, 1866], [560, 1858], [440, 1838]]; cl.forEach((p, i) => { p[0] = lerp(p[0], heap[i][0], dr); p[1] = lerp(p[1], heap[i][1], dr); }); }
  const held = 1 - ss((t - c.catch6 - .05) / .2);
  // Lena: feet first, everything else holds on
  const L = person({ who: "le", x: lx, y: ly, k, yaw: -30, headYaw: 16, lean: 24 * (1 - got) * ss(u * 4), bow: -6, t, expr: "panic", look: [-.4, .9], roll: 8, tear: .3, feet: { mode: "dance", wild: 1.1, t, dx: -.35 * ss(u * 4), yaw: -55, hop: .5 }, hands: { L: { at: [lerp(lx + 36, hx - 34, held), lerp(ly + 300, hy - 26, held)], z: 1.25, pose: "grip", aim: [.8, .5, .3], palm: "down" }, R: { at: [lerp(lx + 70, hx, held), lerp(ly + 340, hy + 14, held)], z: 1.25, pose: "grip", aim: [.9, .3, .3], palm: "down" } } });
  const hp = (P, Q) => P.map((p, i) => (typeof p === "number" ? p : [lerp(p[0], Q[i]?.[0] ?? p[0], dr), lerp(p[1], Q[i]?.[1] ?? p[1], dr)]));
  s += P.front; const tablecloth = cloth(cl, "cloth", 5, [hp([[hx + 30, hy + 10], [lerp(700, 640, sl), 1260 + 60 * sl], [lerp(900, 760, sl), 1300 + 60 * sl], 24], [[470, 1800], [560, 1790], [650, 1810]]), hp([[hx + 20, hy + 40], [600, 1380], [lerp(800, 640, sl), 1420 + 60 * sl], 20], [[540, 1840], [640, 1826], [740, 1840]]), hp([[hx + 40, hy], [700, 1210], [880, 1230], 14, 1], [[500, 1776], [600, 1782], [700, 1768]])]); if (dr < .5) s += tablecloth;
  if (t > c.crash6[0]) s += oval(300, 1826, 110 * ss((t - c.crash6[0]) / .4), 22, M.milk) + oval(280, 1822, 50, 9, M.milkL);
  // what stood on it falls
  const fall = (a, x0, y0, x1, y1, fn) => { const v = clamp((t - a + .45) / .45), w = clamp((t - a) / .5), X = lerp(x0, x1, v) + 40 * w * (1 - (1 - w)), Y = t < a - .45 ? y0 : lerp(y0, y1, v * v) - (t > a ? 26 * Math.sin(Math.PI * clamp(w * 1.6)) * (1 - w) : 0); return fn(X, Y, v); };
  s += L.svg + P.hands; if (dr >= .5) s += tablecloth; s += fall(c.crash6[0], 700, 1240, 400, 1800, (X, Y, v) => S.cup(X, Y, 120, { roll: -115 * v, empty: v > .3 }) + (v > .3 && t < c.crash6[0] + .2 ? brush([[X - 20, Y - 60], [X - 60 - 60 * v, Y - 40 + 40 * v], [X - 90 - 70 * v, Y + 6]], [20, 26, 8], M.milk) : "")) + fall(c.crash6[1], 850, 1230, 910, 1850, (X, Y, v) => `<g transform="rotate(${R1(-84 * v)} ${R1(X)} ${R1(Y - 60)}) translate(0 ${R1(-28 * v)})">` + S.jug(X, Y, 150 * (1 + .1 * v)) + "</g>") + fall(c.crash6[2], 960, 1230, 1010, 1730, (X, Y, v) => S.loaf(X, Y - 20 * Math.sin(v * 3), 150));
  return cam(s, [540, 1060], z, j[0], j[1]) + shade(.4, [480, 1080, 560, 1300], "#2a1206");
}
void spring; void K; void TAU; void tube; void L2; void tapU; void steps; void R1;
