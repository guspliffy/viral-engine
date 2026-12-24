// Godfather Death: JAKOB's bodies drawn for one camera each (P2). Use gd-people.mjs. Units 1/100 hh round the head centre.
import * as GD from "../../legend-gd-look.mjs";
import * as GP from "../../legend-gd-plan.mjs";
import { M, E, D, TAU, clamp, lerp, mix, f1, ease, ss, over, l2, dist, keys, rotW, shiftW, chestW, rig, sliver, form, limbShape, tubeOf, path, armOf, legOf, bootAt, headAt, neckOf, vest, shirt, nshirt, trou, seamL, stitch, button, collar, mir, folds, night, clothOf, skinOf, hand, swing } from "./gd-people-kit.mjs";
export const J = {};
const BR = [E.brass, E.brassL], SZ = 0.58;
const sg = (L, m) => mir(L, m), NF = () => mix(M.nshirt, M.nshirtS, 0.72);

// ---------- clothes
// front: the green waistcoat with narrow lapels over the open shirt | the nightshirt with its short laced slit
export function front(R, o = {}) {
  const neck = neckOf(R, [[-27, 14], [27, 14], [28, 52], [38, 84], [22, 122], [0, 146], [-22, 122], [-38, 84], [-28, 52]], [[-30, 36], [30, 36], [30, 60], [0, 70], [-30, 60]]);
  if (night(R)) {
    const id = {}, b = nshirt(R, [[-30, 64], [-58, 74], [-82, 92], [-92, 122], [-90, 180], [-96, 300], [96, 300], [90, 180], [92, 122], [82, 92], [58, 74], [30, 64], [20, 88], [4, 126, 1], [-4, 126, 1], [-20, 88]],
      folds(R, [[[[-60, 122], [-50, 160], [-56, 206]], 0.05], [[[-36, 126], [-30, 148], [-32, 176]], 0.028], [[[-26, 170], [-24, 210], [-34, 280]], 0.05], [[[34, 124], [36, 150], [32, 186]], 0.03], [[[64, 118], [54, 170], [62, 240]], 0.055], [[[22, 190], [28, 230], [24, 290]], 0.04]], NF()) + R.line([[0, 126], [1, 160], [-1, 196]], 0.6) + R.line([[-88, 112], [-50, 118], [-20, 108]], 0.3, M.nshirtS) + R.line([[88, 112], [50, 118], [20, 108]], 0.3, M.nshirtS), { out: id });
    const c = sg, col = (m) => nshirt(R, c([[25, 56], [33, 60], [30, 82], [10, 122, 1], [2, 118, 1], [18, 86]], m), "", { sh: 0.03 });
    const lace = [[96, 13], [108, 9]].map(([y, w]) => R.line([[-w, y], [0, y + 5], [w, y]], 0.5, M.nshirtS)).join("") + R.line([[2, 126], [-8, 146], [-6, 160]], 0.5, M.nshirtS) + R.line([[2, 126], [10, 142], [16, 158]], 0.5, M.nshirtS);
    return { svg: neck + b + col(1) + col(-1) + lace, id };
  }
  const v = {}, sh = shirt(R, [[-28, 66], [-16, 98], [0, 128], [16, 98], [28, 66], [54, 84], [66, 120], [70, 300], [-70, 300], [-66, 120], [-54, 84]], R.S([[-12, 130], [-14, 170], [-10, 210]], 0.03, M.shirtS) + R.S([[12, 130], [18, 168], [12, 210]], 0.03, M.shirtS) + R.line([[0, 126], [2, 170], [0, 250]], 0.6) + [146, 176].map((y) => button(R, 5, y, 2, [M.shirt, M.shirtS])).join(""));
  const half = (m) => vest(R, sg([[34, 68], [54, 74], [76, 88], [87, 112], [82, 150], [78, 200], [80, 300], [-3, 300, 1], [-2, 214, 1], [14, 164], [28, 112]], m), R.S(sg([[70, 100], [62, 150], [66, 230]], m), 0.055, M.vestD) + R.S(sg([[78, 118], [73, 160], [70, 210]], m), 0.018, M.vestL) + R.S(sg([[20, 230], [40, 210], [62, 214]], m), 0.035, M.vestD) + seamL(R, sg([[62, 82], [68, 110], [62, 150], [58, 220]], m), 0.4), { out: m > 0 ? v : undefined });
  const lapel = (m) => form(R, sg([[35, 68], [47, 72], [48, 104, 1], [40, 108, 1], [43, 120, 1], [22, 166], [-1, 214, 1], [14, 162], [27, 112]], m), mix(M.vest, M.vestL, 0.45), M.vestD, "", { sh: 0.03, w: 0.8 });
  const col = (m) => collar(R, sg([[22, 57], [33, 60], [40, 76], [34, 108, 1], [8, 130, 1], [9, 112], [19, 88]], m), sg([[31, 72], [26, 98], [14, 116]], m));
  return { svg: neck + sh + half(-1) + half(1) + lapel(-1) + lapel(1) + [232, 262].map((y) => button(R, 2, y, 3.4, BR)).join("") + col(-1) + col(1), id: v };
}
// 3/4 to the right (from ug-bodies half34, new cut) | nightshirt to the floor
export function half34(R, st, o = {}) {
  const neck = neckOf(R, [[-27, 12], [16, 24], [20, 60], [30, 84], [28, 120], [18, 148], [0, 120], [-14, 88], [-28, 60]], [[-26, 38], [16, 40], [22, 62], [6, 66], [-20, 54]]);
  if (night(R)) {
    const sw = swing(st.t ?? 0, st.seed ?? 1, 2.2) + (st.sway ?? 0) * 12, H = o.hem ?? 520, w = (y) => sw * ss(160, H, y);
    const L = [[-28, 62], [-48, 74], [-66, 96], [-74, 132], [-74, 190], [-80, 262], [-90, 380], [-96, H, 1], [-30, H + 8], [30, H + 4], [84, H - 6, 1], [82, 380], [70, 262], [60, 190], [59, 140], [51, 102], [40, 82], [26, 68], [22, 100], [18, 130, 1], [12, 126, 1], [2, 104], [-12, 80]].map(([x, y, c]) => [x + w(y), y, ...(c ? [1] : [])]);
    const f = (a) => a.map(([x, y]) => [x + w(y), y]);
    const b = nshirt(R, L, folds(R, [[f([[-50, 122], [-42, 160], [-46, 214]]), 0.05], [f([[-56, 220], [-58, 330], [-74, 470]]), 0.07], [f([[-24, 128], [-18, 170], [-24, 220]]), 0.035], [f([[-22, 250], [-30, 360], [-34, 500]]), 0.06], [f([[34, 122], [40, 170], [34, 226]]), 0.045], [f([[42, 240], [40, 360], [54, 490]]), 0.06], [f([[8, 210], [12, 300], [8, 420]]), 0.045]], NF()) + R.line([[17, 130], [22, 160], [20, 194]], 0.6) + R.line([[-70, 112], [-36, 116], [-6, 104]], 0.3, M.nshirtS) + R.line(f([[-92, H - 18], [-30, H - 10], [30, H - 13], [82, H - 24]]), 0.4, M.nshirtS), { out: o.out });
    const col = nshirt(R, [[-29, 54], [-20, 58], [-8, 78], [6, 102], [17, 128, 1], [6, 130, 1], [-12, 100], [-30, 72]], "", { sh: 0.03 }) + nshirt(R, [[20, 60], [28, 66], [31, 86], [27, 112, 1], [19, 128, 1], [18, 108], [22, 84]], "", { sh: 0.03 });
    return neck + b + col + R.line([[6, 112], [16, 116], [24, 110]], 0.5, M.nshirtS) + R.line([[18, 130], [14, 150], [17, 166]], 0.5, M.nshirtS) + R.line([[18, 130], [28, 144], [30, 162]], 0.5, M.nshirtS);
  }
  const sh = shirt(R, [[-20, 66], [0, 98], [18, 134], [28, 104], [28, 72], [44, 90], [54, 130], [50, 236], [-36, 240], [-50, 90]], R.S([[12, 118], [16, 160], [14, 230]], 0.03, M.shirtS) + R.S([[30, 110], [36, 160], [30, 220]], 0.03, M.shirtS) + R.line([[18, 132], [22, 190], [19, 258]], 0.6), { out: o.out });
  const nr = vest(R, [[-26, 66], [-46, 78], [-64, 98], [-70, 130], [-67, 172], [-61, 220], [-60, 256, 1], [-20, 266], [20, 274, 1], [21, 200], [17, 150, 1], [4, 108], [-12, 78]], R.S([[-62, 236], [-40, 214], [-10, 208]], 0.045, M.vestD) + R.S([[-52, 110], [-46, 160], [-54, 210]], 0.055, M.vestD) + R.S([[-60, 112], [-61, 150], [-58, 200]], 0.018, M.vestL) + seamL(R, [[-34, 212], [-16, 218], [2, 212]], 0.6) + seamL(R, [[-38, 80], [-44, 120], [-38, 190], [-42, 256]], 0.4) + [172, 198, 224, 250].map((y) => button(R, 14, y, 3.2, BR)).join(""));
  const fr = vest(R, [[30, 74], [42, 84], [53, 104], [57, 140], [56, 190], [51, 248, 1], [32, 266], [20, 274, 1], [21, 200], [18, 150, 1], [28, 112]], R.S([[50, 130], [46, 180], [48, 230]], 0.04, M.vestD));
  const lap = form(R, [[-26, 66], [-12, 78], [4, 108], [17, 150, 1], [20, 176, 1], [2, 152], [-6, 126, 1], [-15, 126, 1], [-16, 110, 1], [-30, 84]], mix(M.vest, M.vestL, 0.45), M.vestD, "", { sh: 0.03, w: 0.8 }) + form(R, [[31, 75], [39, 84], [38, 112, 1], [33, 118, 1], [34, 126, 1], [22, 170, 1], [18, 150, 1], [28, 112]], mix(M.vest, M.vestL, 0.45), M.vestD, "", { sh: 0.03, w: 0.8 });
  const col = collar(R, [[-29, 54], [-20, 58], [-8, 78], [6, 104], [17, 132, 1], [-2, 124, 1], [-16, 98], [-30, 72]], [[-22, 70], [-6, 96], [6, 116]]) + collar(R, [[20, 60], [28, 66], [31, 86], [28, 118, 1], [18, 132, 1], [18, 108], [22, 84]]);
  return neck + sh + fr + nr + lap + col;
}
const hips34 = (R) => trou(R, [[-60, 240], [-10, 250], [52, 236], [58, 290], [60, 360], [58, 520], [14, 520], [4, 330, 1], [-6, 520], [-62, 520], [-66, 350]], R.S([[4, 270], [2, 310], [4, 340]], 0.03, E.ink) + R.S([[-40, 280], [-44, 360], [-38, 460]], 0.05, M.trouD) + R.S([[44, 280], [40, 340], [46, 440]], 0.04, M.trouD));
// from behind, 3/4, looking away to the right
export function back34(R, st, o = {}) {
  const nk = neckOf(R, [[-24, 20], [24, 14], [30, 56], [36, 80], [0, 92], [-36, 78], [-28, 52]], [[-26, 40], [28, 36], [30, 58], [0, 70], [-28, 60]]);
  if (night(R)) return nk + nshirt(R, [[-32, 62], [-62, 76], [-88, 98], [-96, 134], [-94, 190], [-98, 300], [90, 300], [84, 190], [84, 130], [76, 98], [54, 76], [32, 60], [0, 72]], folds(R, [[[[-60, 120], [-48, 160], [-54, 220]], 0.055], [[[-30, 110], [-24, 136], [-28, 172]], 0.03], [[[-20, 170], [-18, 220], [-28, 290]], 0.05], [[[18, 112], [22, 140], [18, 178]], 0.03], [[[52, 120], [44, 170], [52, 240]], 0.055]], NF()) + R.line([[-90, 116], [-40, 106], [2, 110], [40, 104], [80, 114]], 0.45, M.nshirtS), o) + nshirt(R, [[-33, 54], [0, 66], [33, 52], [35, 68], [0, 84], [-36, 72]], "", { sh: 0.03 });
  return nk + vest(R, [[-34, 66], [-60, 76], [-84, 94], [-90, 122], [-84, 160], [-82, 220], [-84, 300], [78, 300], [74, 220], [74, 156], [78, 120], [70, 92], [52, 76], [32, 62], [0, 76]], R.S([[-70, 106], [-62, 160], [-66, 240]], 0.06, M.vestD) + R.S([[62, 104], [56, 160], [62, 240]], 0.05, M.vestD) + R.S([[-78, 108], [-76, 150], [-74, 220]], 0.018, M.vestL) + seamL(R, [[6, 78], [10, 150], [6, 290]], 0.55) + seamL(R, [[-52, 80], [-46, 150], [-50, 280]], 0.4) + seamL(R, [[52, 78], [50, 150], [52, 280]], 0.4)
      + form(R, [[-48, 226], [8, 232], [50, 226], [50, 240], [8, 247], [-48, 241]], mix(M.vest, M.vestL, 0.3), M.vestD, "", { sh: 0.02, w: 0.7 }) + button(R, 8, 239, 5, BR)) + collar(R, [[-34, 52], [0, 64], [34, 50], [40, 68, 1], [0, 90], [-40, 72, 1]], [[-30, 66], [0, 78], [32, 64]]);
}
// side view, facing right
const sideNeck = (R) => neckOf(R, [[-27, 10], [12, 22], [15, 58], [19, 80], [-6, 86], [-27, 66]], [[-14, 40], [14, 34], [16, 60], [-2, 58]]);

// ---------- close poses
// 2: behind the headboard
J.pullHead = (st) => {
  const u = clamp(st.pull ?? 0), p = ease(u), hv = Math.sin(Math.PI * u), trm = p * Math.sin((st.t ?? 0) * 31) * 0.7, z = 1 - 0.07 * p, st1 = { ...st, sh: (st.sh ?? 0) + 0.9 * p };
  const R = rig(st1, [chestW(0, 90, 70, { ...st1, breath: st.breath ?? 1.4 }), ([x, y]) => [x * z, 260 + (y - 260) * z], rotW(0, 260, 200, (st.lean ?? 0) - 18 * p + trm), shiftW(-8 * p, 5 * hv - 9 * p, 160, 90)]);
  const neck = neckOf(R, [[-28, 12], [28, 12], [30, 40], [42, 58], [20, 92], [0, 108], [-20, 92], [-42, 58], [-30, 40]], [[-32, 34], [32, 34], [32, 50], [0, 62], [-32, 50]]);
  const sh = shirt(R, [[-32, 46], [-14, 78], [0, 100], [14, 78], [32, 46], [60, 60], [70, 240], [-70, 240], [-60, 60]], R.S([[-8, 104], [-12, 140], [-6, 190]], 0.03, M.shirtS) + R.line([[0, 98], [1, 140], [0, 200]], 0.6));
  const half = (m) => vest(R, sg([[36, 46], [58, 48], [80, 58], [90, 80], [84, 130], [82, 250], [-2, 250, 1], [-2, 170, 1], [16, 128], [30, 86]], m), R.S(sg([[70, 74], [62, 120], [66, 200]], m), 0.055, M.vestD) + R.S(sg([[80, 78], [76, 120], [72, 170]], m), 0.018, M.vestL));
  const lap = (m) => form(R, sg([[37, 47], [48, 50], [48, 78, 1], [40, 82, 1], [42, 92, 1], [20, 134], [-1, 172, 1], [14, 126], [29, 84]], m), mix(M.vest, M.vestL, 0.45), M.vestD, "", { sh: 0.03, w: 0.8 });
  const col = (m) => collar(R, sg([[24, 38], [35, 40], [42, 54], [36, 84, 1], [9, 104, 1], [10, 88], [20, 66]], m), sg([[33, 52], [28, 74], [15, 92]], m));
  // hands on the board's edge: they ride with it (board = [dx, dy, turn in deg round 540, 1500]); elbows wide and high over the edge at rest; hauling, the screen-right arm rolls over its hand and pulls out long, the other one stays bent
  const k = st.k, bd = st.board ?? [0, 0], ro = (bd[2] ?? 0) * D, ride = ([x, y]) => { const X = x - 540, Y = y - 1500; return [540 + X * Math.cos(ro) - Y * Math.sin(ro) + bd[0], 1500 + X * Math.sin(ro) + Y * Math.cos(ro) + (bd[1] ?? 0)]; }, Q = (x, y) => [st.x + x * k / 100, st.y + y * k / 100];
  const arc = (a, b, c) => { const q = 1 - p; return [0, 1].map((i) => q * q * a[i] + 2 * q * p * b[i] + p * p * c[i]); }, hL = ride(Q(68, 88)), hR = ride(Q(-62, 88)), S1 = R.T([lerp(74, 66, p), 66]);
  const arm = (nm, m, o, d) => armOf(R, nm, { pose: "rest", by: "palm", side: -m, bend: -m, touch: { id: "headboard", at: [0, 0] }, holds: "headboard", w: 0.84, ...d }, o);
  const palm = 0.34 * SZ * k, armTo = (nm, m, o, h, ang, E0) => { const W = [h[0] - palm * Math.cos(ang * D), h[1] - palm * Math.sin(ang * D)], e = E0(W), l = dist(e, W) || 1, n = Math.max(l, lerp(0.44, 0.35, p) * k), El = l2(W, e, n / l); return arm(nm, m, o, { S: [m * lerp(74, m > 0 ? 66 : 74, p), 66], px: h, ang, elPx: El, midRoll: clamp(1 - 0.29 * k / n, 0.1, 0.42) }); };      // the bare forearm never gets shorter than a hand is wide
  const l = armTo("L", 1, st.L, hL, lerp(138, 50, p), (W) => arc([hL[0] + 0.42 * k, hL[1] - 0.25 * k], [hL[0] + 0.36 * k, hL[1] - 0.44 * k], l2(S1, W, 0.4).map((v, i) => v - (i ? 0.07 * k : 0))));
  const r = armTo("R", -1, st.R, hR, lerp(42, 24, p), () => l2([hR[0] - 0.42 * k, hR[1] - 0.25 * k], [hR[0] - 0.66 * k, hR[1] - 0.14 * k], p));
  return { body: neck + sh + half(-1) + half(1) + lap(-1) + lap(1) + col(-1) + col(1), arms: r.arm + l.arm, hands: r.under + r.over + l.under + l.over, tune: { strain: { open: lerp(1.16, 0.7, p), low: lerp(0.04, 0.32, p), bi: lerp(0.042, 0.012, p), bo: lerp(0.004, -0.032, p), kn: lerp(0.006, 0.024, p), ms: lerp(-0.5, -1.25, p), mw: lerp(0.85, 1.5, p), mo: lerp(0.016, 0.034, p), iris: lerp(0.84, 0.92, p), crow: p, press: 0, bl: lerp(0, 0.9, p) } },
    at: { headAt: { ...headAt(R, st, { yaw: 4, pitch: 6, dr: -1 * p }), k: k * z }, handR: r.at, handL: l.at, neck: R.T([0, 50]), chest: R.T([0, 110]) }, miss: [r.miss, l.miss] };
};
// 6: beside the bed, stares. u = the far hand comes up, open
J.bedsideStare = (st) => {
  const u = over(st.u ?? 1), R = rig(st, [chestW(-6, 130, 80, st), rotW(-6, 300, 220, (st.lean ?? 0) - 3 * u)]);
  const near = armOf(R, "R", { S: [-54, 116], to: [-70, 318], pose: "rest", by: "palm", ang: 96, side: -1, bend: 1, taut: 1.03 }, st.R), far = armOf(R, "L", { S: [42, 110], to: l2([70, 290], [100, 160], u), pose: "rest", to2: "shake", u: u, by: "palm", ang: lerp(80, -58, u), side: 1, bend: 1, taut: lerp(1.04, 1.45, u) }, st.L);
  return { back: hips34(R) + far.arm + far.under + far.over, body: half34(R, st), arms: near.arm + near.under + near.over, hands: "", at: { headAt: headAt(R, st, { yaw: 48, pitch: -6 }), handR: near.at, handL: far.at, neck: R.T([0, 70]), chest: R.T([15, 150]) }, miss: [near.miss, far.miss] };
};
// 8 / 9A, 14, 24B, 26A, 22B
J.bust = (st) => {
  if (st.lie) return lieBust(st); if (st.over) return overBust(st);
  const R = rig(st, [chestW(0, 120, 80, st), rotW(0, 260, 200, st.lean ?? 0)]), f = front(R), c = clamp(st.chest ?? 0);
  const arm = (m, nm, o) => armOf(R, nm, { S: [(night(R) ? 76 : 86) * m, night(R) ? 111 : 124], to: [98 * m, 356], ang: 90, by: "tip", side: -m, bend: -m, edge: true, seam: night(R) ? f.id.id : undefined }, o);
  const l = arm(1, "L", st.L), r = c > 0 ? armOf(R, "R", { S: [-86, 124], to: l2([-98, 330], [-8, 176], ease(c)), pose: "rest", to2: "push", u: c, by: "palm", ang: lerp(90, -14, ease(c)), side: lerp(1, 1, c), bend: 1, taut: lerp(1.05, 1.3, c), elbow: l2([-104, 236], [-108, 222], c) }, st.R) : arm(-1, "R", st.R);
  return { body: f.svg, arms: l.arm + l.under + l.over + r.arm, hands: r.under + r.over, at: { headAt: headAt(R, st, { yaw: 0 }), handR: r.at, handL: l.at, neck: R.T([0, 60]), chest: R.T([0, 150]), shoulderR: R.T([-82, 96]), shoulderL: R.T([82, 96]) }, miss: [0, 0] };
};
// 26A: he walks off to the left and looks back: the chest turned to screen left (far side short, near side wide), the open V collar of 24B turned with it
function overBust(st) {
  const oi = {}, R = rig({ ...st, wear: "night" }, [chestW(4, 130, 80, st), rotW(0, 260, 200, (st.lean ?? 0) - 3)]), v = (L) => L.map(([x, y, c]) => [x * (x < 0 ? 0.8 : 1) - 17 * ss(50, 126, y), y, ...(c ? [1] : [])]);      // v = the front's cut, turned
  const neck = neckOf(R, v([[-30, 14], [27, 14], [28, 52], [38, 84], [22, 122], [0, 146], [-22, 122], [-38, 84], [-30, 52]]), v([[-32, 36], [30, 36], [30, 60], [0, 70], [-32, 60]]));
  const body = nshirt(R, [...v([[-30, 64]]), [-52, 76], [-68, 94], [-76, 124], [-73, 180], [-78, 300], [98, 300], [92, 180], [93, 122], [82, 92], [58, 74], ...v([[30, 64], [20, 88], [4, 126, 1], [-4, 126, 1], [-20, 88]])], folds(R, [[[[-54, 122], [-48, 160], [-54, 206]], 0.045], [[[-38, 168], [-36, 210], [-46, 280]], 0.045], [[[26, 124], [26, 150], [18, 186]], 0.035], [[[62, 118], [50, 170], [56, 240]], 0.055], [[[6, 190], [12, 230], [6, 290]], 0.04]], NF()) + R.line([[-17, 126], [-18, 160], [-22, 196]], 0.6) + R.line([[88, 112], [46, 118], [10, 108]], 0.3, M.nshirtS), { out: oi });
  const col = (m) => nshirt(R, v(sg([[25, 56], [33, 60], [30, 82], [10, 122, 1], [2, 118, 1], [18, 86]], m)), "", { sh: 0.03 }), lace = [[96, 13], [108, 9]].map(([y, w]) => R.line(v([[-w, y], [0, y + 5], [w, y]]), 0.5, M.nshirtS)).join("");
  const a = armOf(R, "L", { S: [77, 111], to: [96, 356], ang: 92, by: "tip", side: -1, bend: -1, edge: true, seam: oi.id }, st.L);
  return { body: neck + body + col(1) + col(-1) + lace, arms: a.arm, hands: "", at: { headAt: headAt(R, st, { yaw: 10, pitch: 8, dr: 4 }), neck: R.T([0, 60]), chest: R.T([0, 150]) }, miss: [0, 0] };
}
// 22B: cheek on the quilt over her feet, the arms round them; the quilt (room front) covers him from y + 0.9 k down
function lieBust(st) {
  const oi = {}, R = rig(st, [chestW(10, 120, 90, st)]), S = (L, w) => [L, w];
  const body = nshirt(R, [[-34, 40], [-66, 34], [-98, 50], [-112, 86], [-110, 140], [-104, 240], [118, 240], [120, 150], [116, 96], [92, 62], [56, 48], [30, 52], [0, 72]], folds(R, [S([[-84, 66], [-70, 110], [-78, 180]], 0.07), S([[-40, 70], [-28, 120], [-36, 190]], 0.05), S([[76, 76], [68, 130], [80, 200]], 0.06), S([[30, 80], [34, 130], [28, 200]], 0.045)], NF()), { out: oi });
  const col = nshirt(R, [[-34, 40], [-20, 52], [0, 64], [30, 54], [38, 62], [24, 82], [0, 88], [-26, 78], [-40, 58]], "", { sh: 0.03 });
  const l = armOf(R, "L", { S: [92, 86], to: [-10, 74], pose: "stroke", by: "palm", ang: 176, side: 1, bend: 1, elbow: [122, 104], flat: true, l: [0.7, 1.05], fore: 0.8, seam: oi.id, touch: { id: "quilt", at: [0, 0] } }, st.L), r = armOf(R, "R", { S: [-88, 80], to: [20, 100], pose: "stroke", by: "palm", ang: 4, side: 1, bend: 1, elbow: [-118, 118], flat: true, l: [0.7, 1.05], fore: 0.8, seam: oi.id, touch: { id: "quilt", at: [0, 0] } }, st.R);
  return { back: neckOf(R, [[-30, 10], [26, 20], [30, 60], [0, 80], [-34, 60]]), body: body + col, arms: "", hands: l.arm + l.under + l.over + r.arm + r.under + r.over, at: { headAt: headAt(R, st, { roll: 12 }), handR: r.at, handL: l.at, neck: R.T([0, 60]), chest: R.T([0, 130]) }, miss: [0, 0] };
}
// 3: from above. He stands beyond the headboard, faces the bed, pulls its end round clockwise. deg = the bed's turn (GP.TOP), strain 0..1 = his weight hangs in it. x, y left out: his place at the bed's end by GP
export const topAt = (deg, b = GP.VIEWS.TOP.at.bed, k = GP.VIEWS.TOP.at.k) => { const d = b.h / 2 + 0.6 * k, a = deg * D; return { x: b.x + Math.sin(a) * d, y: b.y - Math.cos(a) * d }; };
J.top = (st0) => {
  const deg = st0.deg ?? 0, k = st0.k ?? GP.VIEWS.TOP.at.k, g = st0.x === undefined ? topAt(deg, st0.bed, k) : {}, q = clamp(st0.strain ?? 0), st = { light: 1, ...st0, ...g, k, rot: deg }, R = rig(st, [chestW(0, -40, 60, st), ([x, y]) => { const v = ss(-110, -10, y); return [x + 15 * q * v, y]; }]);
  const ph = deg / 26, w = (o) => { const u = ((ph + o) % 1 + 1) % 1; return u < 0.6 ? lerp(1, -1, u / 0.6) : lerp(-1, 1, ease((u - 0.6) / 0.4)); }, mv = clamp(q * 3), foot = (m, o) => { const x = m * 24 - 26 * q + 24 * w(o) * mv, y = -72 + 3 * m, F = (L) => L.map(([a, b, c]) => [x + a, y + b, ...(c ? [1] : [])]); return form(R, F([[-13, -28], [12, -28], [16, 0], [15, 30], [3, 42], [-12, 34], [-16, 4]]), M.boot, M.bootD, R.line(F([[-9, 14], [2, 18], [12, 12]]), 0.6), { sh: 0.04 }) + limbShape(R, [path(tubeOf(R.T([m * 22, -58]), R.T([x, y - 8]), [0.24, 0.23, 0.2], R.k, 0.16, 0.14))], M.trou, M.trouD, "", { sh: 0.05 }); };
  const seat = trou(R, [[-46, -44], [-50, -74], [-30, -92], [30, -92], [50, -74], [46, -44]], "", { sh: 0.05 });
  const back = vest(R, [[-34, 14], [-62, 4], [-76, -18], [-64, -44], [-52, -72], [-24, -82], [24, -82], [52, -72], [64, -44], [76, -18], [62, 4], [34, 14], [0, 20]], R.S([[-50, -14], [-44, -44], [-36, -70]], 0.05, M.vestD) + R.S([[50, -14], [44, -44], [36, -70]], 0.05, M.vestD) + seamL(R, [[0, 10], [1, -40], [0, -80]], 0.6) + form(R, [[-34, -60], [34, -60], [34, -52], [-34, -52]], mix(M.vest, M.vestL, 0.4), M.vestD, "", { sh: 0.02, w: 0.6 })), col = collar(R, [[-24, -26], [0, -34], [24, -26], [32, -4], [0, 4], [-32, -4]], "");
  const hx = st0.hands ?? 50, arm = (m, nm, o) => armOf(R, nm, { S: [70 * m, -14], to: [hx * m, 60], pose: "rest", by: "palm", ang: 90 + 6 * m, side: -m, bend: -m, elbow: [m * lerp(96, m > 0 ? 82 : 92, q) + 8 * q, lerp(34, 26, q)], fore: 0.8, touch: { id: "headboard", at: [0, 0] }, holds: "headboard" }, o), r = arm(-1, "R", st0.R), l = arm(1, "L", st0.L);
  return { back: foot(-1, 0) + foot(1, 0.5) + seat, body: back + col + r.arm + l.arm + r.under + r.over + l.under + l.over, arms: "", hands: "", head: { view: "top" }, at: { headAt: { x: R.T([4 * q, 0])[0], y: R.T([4 * q, 0])[1], k: R.k, yaw: 0, pitch: st0.pitch ?? 66, roll: deg + 8 * q }, handR: r.at, handL: l.at, neck: R.T([0, -14]), chest: R.T([0, -30]) }, miss: [r.miss, l.miss] };
};
// 19: the card's other face: his head on her feet, chin on his folded arms. The arms come out from under the chin, lie over the quilt's edge and cross; each hand rests on the quilt beside the beard. Arms + head = layer hands (over the quilt), the body under it
J.topCard = (st0) => {
  const st = { ...st0, wear: "night" }, R = rig(st, [chestW(0, 120, 80, st)]), f = front(R), arm = (m, nm, o) => armOf(R, nm, { S: [7 * m, 64], to: [-62 * m, m > 0 ? 116 : 112], pose: "stroke", by: "palm", ang: m > 0 ? 168 : 12, side: m > 0 ? -1 : 1, bend: m, elbow: [96 * m, 74], flat: true, l: [0.7, 1.05], fore: 0.8, touch: { id: "anna.feet", at: [0, 0] } }, o), r = arm(-1, "R", st.R), l = arm(1, "L", st.L);
  return { body: f.svg, headHands: true, handsFirst: l.arm + l.under + l.over + r.arm + r.under + r.over, hands: "", at: { headAt: headAt(R, st, { yaw: 0 }), handR: r.at, handL: l.at, neck: R.T([0, 60]), chest: R.T([0, 130]) }, miss: [r.miss, l.miss] };
};
// 9B: his back. drop 0..1 = the shoulders let go
J.backBust = (st) => {
  const d = ease(st.drop ?? 0), R = rig({ ...st, sh: (st.sh ?? 0) + 1.1 * (1 - d) }, [chestW(0, 110, 90, { ...st, sh: 1.1 * (1 - d) }), rotW(0, 260, 200, (st.lean ?? 0) + 2 * d)]);
  const a = armOf(R, "L", { S: [-86, 124], to: [-102, 356], ang: 92, by: "tip", side: 1, bend: 1, edge: true }, st.L), b = armOf(R, "R", { S: [78, 120], to: [88, 350], ang: 90, by: "tip", side: -1, bend: -1, edge: true }, st.R);
  return { back: b.arm + b.under + b.over, body: back34(R, st), arms: a.arm + a.under + a.over, hands: "", at: { headAt: headAt(R, st, { yaw: 150, dp: 4 * d }), neck: R.T([0, 60]), chest: R.T([0, 150]), shoulderL: R.T([-84, 96]) }, miss: [0, 0] };
};
// 10B: down behind the foot of the bed, his back to it. He holds his own mouth shut: near hand flat over it (drawn over the head), the other arm goes down to his knee, out of the picture. flinch 0..1 = shoulders jump, head ducks. relief 0..1: the hand sinks to his chest, breath out
J.crouch = (st) => {
  const r = ease(st.relief ?? 0), fl = clamp(st.flinch ?? 0), up = 1.2 * (1 - r) + 1.1 * fl, R = rig({ ...st, sh: (st.sh ?? 0) + up }, [chestW(-6, 130, 80, { ...st, sh: up, breath: st.breath ?? 1.6 }), rotW(-6, 240, 190, (st.lean ?? 0) + 8 - 4 * r + 3 * fl), shiftW(0, 7 * fl, 190, 120)]);
  const knee = trou(R, [[-120, 176], [-60, 150], [10, 150], [64, 168], [84, 206], [76, 300], [-130, 300]], R.S([[60, 180], [20, 176], [-30, 190]], 0.05, M.trouD) + R.S([[70, 210], [40, 230], [30, 280]], 0.06, M.trouD));
  const far = armOf(R, "L", { S: [44, 112], to: [72, 330], pose: "rest", by: "palm", ang: 92, side: 1, bend: -1, elbow: [68, 206], edge: true }, st.L);
  const near = armOf(R, "R", { S: [-54, 116], to: l2([15, 34], [14, 142], r), pose: "stroke", by: "palm", ang: lerp(-26, -16, r), side: 1, bend: 1, elbow: l2([-34, 168], [-44, 206], r), fix: true, touch: { id: "jakob.face", at: [0, 0] } }, st.R);
  return { back: far.arm + far.under + far.over, body: half34(R, st) + knee, arms: "", hands: near.arm + near.under + near.over, at: { headAt: headAt(R, st, { yaw: 55, dp: -10 * r, dr: -4 * r }), handR: near.at, handL: far.at, neck: R.T([0, 70]), chest: R.T([15, 150]) }, miss: [near.miss, far.miss] };
};
// 13A: at the left rail; u 0 grips, bent over it .. 1 thrown back with straight arms
J.rip = (st) => {
  const u = over(st.u ?? 0), R = rig(st, [chestW(-6, 130, 80, { ...st, breath: 2 }), rotW(10, 300, 230, (st.lean ?? 0) + lerp(-1, -6, u)), shiftW(lerp(8, 4, u), lerp(-8, 16, u), 260, 80)]);
  // both hands come up from our side and hook over the rail's top edge: rail = the points of that edge under the palms; reachL, reachR 0..1 = each hand on its way there (from above, open)
  const g = st.rail ?? [[336, 1186], [452, 1160]], hd = (nm, p, v, o) => { const q = ease(v), c = [lerp(p[0] - 1.1 * st.k, p[0], q), p[1] + 0.05 * st.k - (0.62 * (1 - q) + 0.3 * Math.sin(Math.PI * q)) * st.k]; return armOf(R, nm, { px: c, pose: "push", to2: "fist", u: ss(0.7, 1, v), by: "palm", side: 1, bend: 1, l: [1.2, 1.05], holds: "rail", ...o }, st[nm]); };
  const near = hd("R", g[0], st.reachR ?? 1, { S: [-50, 114], ang: -52, taut: lerp(1.12, 1.04, u) }), far = hd("L", g[1], st.reachL ?? 1, { S: [42, 108], ang: -46, taut: lerp(1.14, 1.04, u) });
  return { back: hips34(R) + far.arm, body: half34(R, st), arms: near.arm, hands: far.under + far.over + near.under + near.over, at: { headAt: headAt(R, st, { yaw: 40, dp: lerp(10, -10, u), dr: lerp(0, -8, u) }), handR: near.at, handL: far.at, neck: R.T([0, 70]), chest: R.T([15, 150]) }, miss: [near.miss, far.miss] };
};
// 15, 17: sits on the edge of the bed; his right forearm lies across, she holds it: at.sleeve
J.edge = (st) => {
  const tg = clamp(st.tug ?? 0), R = rig(st, [chestW(-6, 130, 80, st), rotW(-6, 250, 190, (st.lean ?? 0) + 4 * tg)]);
  // two thighs toward us, a valley between them, a round knee each (x 560 and 700 at the plan's place), the shins hang out of the picture
  const farLeg = trou(R, [[-10, 226], [40, 222], [84, 232], [114, 250], [124, 276], [122, 330], [118, 420], [60, 420], [56, 320], [30, 270]], R.S([[70, 244], [100, 256], [108, 286]], 0.045, M.trouD) + R.S([[116, 300], [108, 330], [108, 400]], 0.05, M.trouD) + R.S([[84, 262], [74, 280], [76, 310]], 0.03, mix(M.trouD, E.ink, 0.3)));
  const nearLeg = trou(R, [[-90, 230], [-50, 224], [0, 230], [42, 244], [72, 264], [83, 292], [81, 340], [76, 420], [2, 420], [-4, 350], [-30, 330], [-96, 350], [-100, 280]], R.S([[-20, 252], [26, 262], [58, 284]], 0.05, M.trouD) + R.S([[4, 330], [22, 316], [44, 318]], 0.05, M.trouD) + R.S([[74, 312], [66, 344], [66, 410]], 0.05, M.trouD) + R.S([[-84, 262], [-54, 268], [-28, 286]], 0.035, mix(M.trouD, E.ink, 0.35)) + R.S([[-90, 280], [-66, 288], [-50, 304]], 0.03, M.trouD));
  const seat = trou(R, [[-92, 236], [-40, 226], [10, 236], [0, 420], [-110, 420], [-104, 300]], "");
  const near = armOf(R, "R", { S: [-54, 116], to: [80 + 6 * tg, 170 - 4 * tg], pose: "rest", by: "tip", ang: -4, side: 1, bend: 1, elbow: [-50 + 8 * tg, 208], roll: false, holds: "anna" }, st.R), hid = st.farHand === undefined ? st.tug !== undefined : !st.farHand, far = armOf(R, "L", hid ? { S: [44, 112], to: [52, 258], pose: "rest", by: "palm", ang: 96, side: 1, bend: -1, elbow: [66, 186], w: 0.86, roll: false, touch: { id: "thigh", at: [0, 0] }, cover: true } : { S: [44, 112], to: [92, 250], pose: "rest", by: "palm", ang: 52, side: 1, bend: 1, taut: 1.16, w: 0.9, roll: false, touch: { id: "thigh", at: [0, 0] } }, st.L);
  const sl = near.elbow ? l2(near.elbow, near.W, 0.62) : null;
  const legs = seat + farLeg + nearLeg, FA = far.arm + far.under + far.over;
  return { body: hid ? FA + legs + half34(R, st) : legs + half34(R, st) + FA, arms: near.arm + near.under + near.over, hands: "", at: { headAt: headAt(R, st, { yaw: 44 }), handR: near.at, handL: far.at, sleeve: sl, sleeveDir: near.dir, neck: R.T([0, 70]), chest: R.T([15, 150]) }, miss: [near.miss, far.miss] };
};
// 20: lies on her feet, face to the wall (right). u unused; laugh 0..1 shakes the shoulders
J.noseLie = (st) => {
  const oi = {}, l = clamp(st.laugh ?? 0), sk = l * (0.5 + 0.5 * Math.sin(TAU * (st.t ?? 0) / 0.32)), R = rig(st, [chestW(-120, 40, 110, st), ([x, y]) => { const v = ss(-20, -110, x); return [x, y - 5 * sk * v]; }]), S = (L, w) => [L, w];
  const neck = neckOf(R, [[-40, -6], [-12, 20], [2, 52], [-16, 76], [-60, 70], [-70, 20]], [[-34, 30], [0, 44], [0, 66], [-40, 70]]);
  const body = nshirt(R, [[-56, 6], [-86, -14], [-130, -22], [-190, -14], [-190, 160], [-20, 160], [-6, 110], [-18, 70], [-44, 40]], folds(R, [S([[-86, 6], [-120, 40], [-130, 100]], 0.07), S([[-140, -4], [-170, 40], [-176, 110]], 0.06), S([[-50, 60], [-70, 90], [-74, 140]], 0.05)], NF()), { out: oi });
  const col = nshirt(R, [[-62, 0], [-46, 6], [-26, 34], [-8, 66], [-14, 84, 1], [-38, 62], [-60, 30]], "", { sh: 0.03 });
  const near = armOf(R, "R", { S: [-92, 62], to: [26, 98], pose: "stroke", by: "palm", ang: -4, side: 1, bend: 1, elbow: [-64, 126], l: [0.95, 0.95], fore: 0.85, seam: oi.id, touch: { id: "quilt", at: [0, 0] } }, st.R);
  return { back: neck, body: body + col, arms: "", hands: near.arm + near.under + near.over, at: { headAt: headAt(R, st, { yaw: 80, roll: -16 }), handR: near.at, neck: R.T([-30, 40]), chest: R.T([-100, 60]) }, miss: [near.miss, 0] };
};
// 18: from behind the bed (sits on his heels, the quilt hides him from the chest down) he bows over, lies down along the far side, head on her feet at the wall, both arms round them. u 0..1; x, y = GP j0 -> to = GP j1. Body BEHIND the quilt; head and arms (layer hands) on top of it
J.lieDown = (st0) => {
  const st = { ...st0, wear: "night" }, u = clamp(st.u ?? 0), J1 = st.to ?? GP.VIEWS.SIDEBED.at.j1, k = st.k, X1 = (J1.x - st.x) / k * 100, Y1 = (J1.y - st.y) / k * 100, oi = {}, t = st.t ?? 0;
  const a = ease(u / 0.42), b = ss(0.14, 0.86, u), c = ss(0.3, 0.97, u), set = 5 * Math.sin(Math.PI * ss(0.84, 1, u)), br = Math.sin(TAU * t / 3.6), R = rig(st, []);
  const arc = 20 * Math.sin(Math.PI * b), hd = [lerp(0, X1, b) + arc * 0.5, lerp(0, Y1, b ** 1.25) + set - 0.5 * br], roll = lerp(st.roll ?? 12, J1.roll ?? 78, c), dn = [-Math.sin(roll * D), Math.cos(roll * D)];
  const N = [hd[0] + dn[0] * 60 - 6 * (1 - b), hd[1] + dn[1] * 58 + 6 * b], H = [lerp(-30, X1 - 262, b), lerp(226, Y1 + 58, b)], mid = [lerp(-46, (N[0] + H[0]) / 2 + 10, b), lerp(140, Math.min(N[1], H[1]) - 6, b)];
  const bz = (s) => { const q = 1 - s; return [q * q * N[0] + 2 * q * s * mid[0] + s * s * H[0], q * q * N[1] + 2 * q * s * mid[1] + s * s * H[1]]; };
  const pt = (s, v) => { const p = bz(s), q = bz(s + 0.02), o = bz(s - 0.02), l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, nx = (q[1] - o[1]) / l, ny = -(q[0] - o[0]) / l; return [p[0] + nx * v, p[1] + ny * v]; };      // s 0 neck .. 1 hip, v + = his front
  const bw = 1 + 0.03 * br, body = nshirt(R, [pt(0.0, -19), pt(0.1, -34), pt(0.28, -46 * bw), pt(0.55, -45), pt(0.85, -46), pt(1.02, -50), pt(1.03, 52), pt(0.85, 50), pt(0.55, 46), pt(0.3, 42 * bw), pt(0.12, 32), pt(0.0, 21)],
    folds(R, [[[pt(0.16, -24), pt(0.4, -30), pt(0.72, -22)], 0.055], [[pt(0.3, 24), pt(0.52, 30), pt(0.8, 22)], 0.05], [[pt(0.5, -8), pt(0.74, -4), pt(1.02, -10)], 0.05]], NF()) + R.line([pt(0.06, 6), pt(0.2, -6), pt(0.32, -10)], 0.4, M.nshirtS), { out: oi });
  const nb = (d, w) => [hd[0] + dn[0] * d + dn[1] * w, hd[1] + dn[1] * d - dn[0] * w], neck = neckOf(R, [nb(20, -22), nb(24, 17), nb(46, 19), pt(0.06, 20), pt(0.1, 0), pt(0.05, -20), nb(44, -22)], [nb(20, -4), nb(28, 18), nb(48, 20), nb(52, 2)]);
  const col = nshirt(R, [pt(-0.05, -21), pt(-0.075, 0), pt(-0.045, 20), pt(0.02, 27), pt(0.13, 20, 1), pt(0.09, 0), pt(0.09, -26), pt(0.02, -27)], R.line([pt(0.055, -22), pt(0.05, 0), pt(0.07, 18)], 0.4, M.nshirtS), { sh: 0.03 });
  const f0 = st.feet ? R.un(st.feet) : [X1 + 6, Y1 + 44], nr = l2(l2([62, 158], [f0[0] - 8, f0[1] - 6], a), f0, c), fr = l2(l2([88, 142], [f0[0] - 4, f0[1] - 40], a), [f0[0] - 46, f0[1] - 2], c), S1 = pt(0.2, 4), S2 = pt(0.18, 14);
  const near = armOf(R, "R", { S: S1, to: nr, pose: "stroke", to2: "hold", u: 0.3 * c, by: "palm", ang: lerp(16, -10, c), side: 1, bend: 1, taut: 1.2, l: [1.0, 0.95], seam: oi.id, seamR: 0.2, holds: "anna.feet" }, st.R), far = armOf(R, "L", { S: S2, to: fr, pose: "stroke", by: "palm", ang: lerp(8, 4, c), side: 1, bend: 1, taut: 1.14, l: [1.0, 0.95], holds: "anna.feet" }, st.L);
  const p = R.T(hd);
  return { body, headHands: true, handsFirst: far.arm + neck + far.under + far.over, hands: col + near.arm + near.under + near.over, at: { headAt: { x: p[0], y: p[1], k, yaw: lerp(st.yaw ?? 84, J1.yaw ?? 30, c), pitch: (st.pitch ?? 0) + 10 * Math.sin(Math.PI * b), roll }, handR: near.at, handL: far.at, neck: R.T(N), chest: R.T(bz(0.35)) }, miss: [near.miss, far.miss] };
};
// 23: tiny, from behind, three quarters: yaw 140 = away from us to the right (the plan's 40 = towards us is read as 140), nod < 0 looks up, headTurn
J.tiny = (st0) => {
  const st = { frost: 1, ...st0, wear: "night" }, t = st.t ?? 0, R = rig(st, [chestW(0, 130, 90, { ...st, breath: 1.6 }), rotW(0, 590, 590, 0.7 * Math.sin(t * 0.9))]), sk = skinOf(R), sw = (y) => 5 * Math.sin(TAU * t / 3.3 - 0.6) * ss(240, 470, y), F = (L) => L.map(([x, y, c]) => [x + sw(y), y, ...(c ? [1] : [])]);
  const leg = (x, d) => { const a = R.T([x, 440]), b = R.T([x + d, 572]); return form(R, [[x + d - 15, 566], [x + d + 12, 562], [x + d + 34, 580], [x + d + 46, 594], [x + d + 38, 604], [x + d - 12, 604], [x + d - 20, 590]], sk[0], sk[1], "", { sh: 0.04 }) + limbShape(R, [path(tubeOf(a, b, [0.2, 0.19, 0.14, 0.125], R.k, 0, 0.1))], sk[0], sk[1], "", { sh: 0.06 }); };
  const oi = {}, body = nshirt(R, F([[-24, 50], [-48, 64], [-64, 92], [-66, 140], [-60, 236], [-70, 350], [-82, 470, 1], [0, 480], [72, 472, 1], [62, 350], [52, 236], [56, 140], [54, 92], [42, 64], [22, 50]]), folds(R, [[F([[-40, 110], [-30, 170], [-38, 230]]), 0.06], [F([[-46, 250], [-50, 350], [-62, 462]]), 0.08], [F([[6, 240], [2, 350], [10, 468]]), 0.07], [F([[40, 260], [40, 360], [54, 460]]), 0.07], [F([[18, 100], [22, 150], [14, 200]]), 0.045]], NF()), { out: oi });
  const col = nshirt(R, [[-26, 42], [0, 48], [26, 42], [36, 58], [30, 74], [0, 80], [-32, 72], [-36, 56]], "", { sh: 0.04 }), arm = (m, nm, o) => armOf(R, nm, { S: [m > 0 ? 44 : -54, 96], to: [(m > 0 ? 66 : -76) + 2 * Math.sin(t * 0.9 + m), 308], pose: "rest", by: "palm", ang: 90 - 6 * m, side: -m, bend: -m, taut: 1.02, seam: oi.id }, o), r = arm(1, "R", st.R), l = arm(-1, "L", st.L);
  return { back: l.under + leg(-26, 2) + leg(22, 4), body: neckOf(R, [[-20, 20], [22, 20], [24, 56], [0, 66], [-24, 56]]) + body + col, arms: l.arm + l.over + r.arm + r.under + r.over, hands: "", headUnder: false, at: { headAt: { ...headAt(R, st, { pitch: st.nod ?? -24, roll: 3 * Math.sin(t * 0.9) }), yaw: (st.yaw === undefined || st.yaw === 40 ? 140 : st.yaw) + (st.headTurn ?? 0) }, handR: r.at, handL: l.at, neck: R.T([0, 60]), chest: R.T([0, 150]), feet: R.T([0, 600]) }, miss: [r.miss, l.miss] };
};
// 25: reaches for the tall candle, takes it with both hands, turns away with it. One nightshirt torso, typed 3/4 right, morphs through the front to 3/4 left (tn 0..1).
//     neck side points mirror each other: [left 7][hem 4][right 7][opening 5]
const TL = [[-28, 62], [-50, 76], [-68, 98], [-76, 134], [-76, 190], [-82, 262], [-92, 520], [-30, 526], [30, 524], [84, 516], [72, 262], [61, 190], [59, 138], [51, 102], [41, 82], [27, 66], [23, 96], [18, 126, 1], [13, 124, 1], [2, 104], [-12, 80]];
const MI = (() => { const n = TL.length, L = [], hemEnd = 9, neckL = 0, neckR = 15; for (let i = 0; i < n; i++) L.push(i <= neckR ? neckR - i : neckR + 1 + (n - 1 - i)); void hemEnd; void neckL; return L; })(), mirP = (L) => MI.map((j) => [-L[j][0], L[j][1], ...(L[j][2] ? [1] : [])]);
const mo = (a, b, u) => a.map((p, i) => [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u), ...(p[2] || b[i][2] ? [1] : [])]), TR = mirP(TL);
J.takes = (st0) => {
  const oi = {}, V = GP.VIEWS.CAVETWO.at, tk = over(st0.take ?? 0), tn = ease(st0.turn ?? 0), J1 = st0.to ?? V.j1, x = lerp(st0.x, J1.x, tn), k = lerp(st0.k, J1.k, tn), y = lerp(st0.y, J1.y, tn) - 0.04 * k * Math.sin(Math.PI * tn), st = { ...st0, x, y, k, wear: "night" };
  const v = ss(0.1, 1, tn), hv = ss(0, 0.85, tn), lean = 4.4 * tk * (1 - tn) - 5 * Math.sin(Math.PI * tn), t = st.t ?? 0, lag = 13 * Math.sin(Math.PI * clamp(tn * 1.1 - 0.15)) * (tn < 1 ? 1 : 0), sw = (yy) => (swing(t, st.seed ?? 1, 2.2) - lag) * ss(170, 520, yy);
  const R = rig(st, [chestW(0, 130, 80, st), rotW(0, 300, 230, lean)]), F = (L) => L.map(([a, b, c]) => [a + sw(b), b, ...(c ? [1] : [])]), m2 = (L, u = v) => L.map(([a, b, c]) => [lerp(a, -a, u), b, ...(c ? [1] : [])]);
  const nk = [[-27, 12], [16, 24], [20, 60], [30, 84], [28, 120], [18, 148], [0, 120], [-14, 88], [-28, 60]], nm = [[-16, 24], [27, 12], [28, 60], [14, 88], [0, 120], [-18, 148], [-28, 120], [-30, 84], [-20, 60]], neck = neckOf(R, mo(nk, nm, v), mo([[-26, 38], [16, 40], [22, 62], [6, 66], [-20, 54]], [[-16, 40], [26, 38], [20, 54], [-6, 66], [-22, 62]], v));
  const cx = lerp(16, -16, v), body = nshirt(R, F(mo(TL, TR, v)), folds(R, [[F(m2([[-50, 122], [-42, 160], [-46, 214]])), 0.05], [F(m2([[-56, 220], [-58, 330], [-74, 470]])), 0.07], [F(m2([[-24, 128], [-18, 170], [-24, 220]])), 0.035], [F(m2([[-22, 250], [-30, 360], [-34, 500]])), 0.055], [F(m2([[34, 122], [40, 170], [34, 226]])), 0.045], [F(m2([[42, 240], [40, 360], [54, 490]])), 0.06], [F([[lerp(6, -6, v), 210], [lerp(10, -10, v), 300], [0, 420]]), 0.04]], NF()) + R.line([[cx, 128], [cx * 1.25, 160], [cx * 1.2, 196]], 0.6) + R.line(m2([[-70, 112], [-36, 116], [-6, 104]]), 0.3, M.nshirtS), { out: oi });
  const cA = [[-29, 54], [-20, 58], [-8, 78], [6, 102], [17, 128, 1], [6, 130, 1], [-12, 100], [-30, 72]], cB = [[-20, 60], [-26, 64], [-31, 84], [-27, 112, 1], [-19, 128, 1], [-14, 122, 1], [-18, 100], [-22, 84]], col = nshirt(R, mo(cA, cB, v), "", { sh: 0.03 }) + nshirt(R, mo(cB, cA, v).map(([a, b, c]) => [a, b, ...(c ? [1] : [])]).map((p, i) => [lerp(-cB[i][0], -cA[i][0], v), lerp(cB[i][1], cA[i][1], v), ...(p[2] ? [1] : [])]), "", { sh: 0.03 });
  const lace = [[104, 9], [114, 6]].map(([yy, w]) => R.line([[cx - w, yy], [cx, yy + 4], [cx + w * 0.8, yy - 2]], 0.5, M.nshirtS)).join("") + R.line([[cx + 1, 129], [cx - 7, 148], [cx - 5, 164]], 0.5, M.nshirtS) + R.line([[cx + 1, 129], [cx + 9, 143], [cx + 13, 160]], 0.5, M.nshirtS);
  // the candle (g = its grip point, 250 px over its foot) stands still while it changes hands, then comes to his own chest. Both hands come from the left, one above the other, on the upper half; as he turns, the upper one slides round to its own side
  const c0 = st.candle ?? [V.candle.x + 60, V.candle.y + 40], own = R.T([lerp(74, -14, v), 178]), g = l2(c0, own, tn > 0 ? ss(0, 0.6, tn) : 0), hi = [g[0], g[1] - 0.24 * k], lo = [g[0], g[1] + 0.05 * k], ctk = clamp(tk), sw2 = ss(0.12, 0.8, tn), hd = { pose: "rest", to2: "wrap", u: ss(0.25, 0.7, st.take ?? 0), by: "grip", holds: tk > 0.9 ? "candle" : undefined };
  const rA = armOf(R, "R", { ...hd, side: 1, seam: oi.id, S: [lerp(-56, -50, v), 118], px: l2(R.T([-64, 330]), lo, tk), ang: lerp(lerp(92, -10, ctk), 6, v), bend: 1, taut: lerp(1.03, 1.2, ctk), l: [1.15, 1.02] }, st.R), lA = armOf(R, "L", { ...hd, side: 1, seam: oi.id, S: [lerp(47, 56, v), lerp(114, 118, v)], px: l2(R.T([58, 330]), hi, tk), ang: lerp(lerp(92, -22, ss(0.35, 1, ctk)), -172, sw2), bend: tn > 0.5 ? -1 : 1, elbow: l2([lerp(74, 52, ctk), lerp(218, 176, ctk)], [96, 214], sw2), l: [1.15, 1.02] }, st.L);
  const farL = tn < 0.5, fr = farL ? lA : rA, ne = farL ? rA : lA;
  return { back: "", body: neck + body + col + lace, arms: fr.arm + ne.arm + fr.under + ne.under, hands: fr.over + ne.over, at: { headAt: { x: R.T([0, 0])[0], y: R.T([0, 0])[1], k, yaw: lerp(st0.yaw ?? 46, J1.yaw ?? -30, hv), pitch: lerp(st0.pitch ?? -8, 10, tn), roll: (st0.roll ?? 0) + R.rot([0, 30]) - 4 * Math.sin(Math.PI * tn) }, handL: lA.at, handR: rA.at, candle: g, neck: R.T([0, 60]), chest: R.T([0, 150]) }, miss: [rA.miss, lA.miss] };
};
// 27: only his two forearms from the left edge. st.x, y = the point of the candle between his hands; u 0..1 comes in and sets it down (the candle moves with at.candle); hold false: rest 0..1 = the right hand lies beside the little flame, frost 0..1, away 0..1 leaves
J.puts = (st) => {
  const R = rig({ ...st, wear: "night" }, []), u = ease(st.u ?? 1), aw = ease(st.away ?? 0), rs = ease(st.rest ?? 0), k = st.k, c = [st.x - (1 - u) * 1.1 * k, st.y - Math.sin(Math.PI * u) * 0.12 * k - (1 - u) * 0.35 * k], fr = clamp(st.frost ?? 0);
  const go = Math.max(aw, rs), little = st.little ?? [st.x + 0.62 * k, st.y + 0.75 * k], by = [little[0] - 0.27 * k, little[1] + 0.03 * k], hi = [c[0] - 2.4 * k * go, c[1] - 0.12 * k + 0.5 * k * go], lo = l2(l2([c[0], c[1] + 0.42 * k], by, rs), [by[0] - 3.4 * k, by[1] + 0.3 * k], aw);
  // the shoulders stay outside the left edge: long, nearly straight arms, the elbow sags a little. Both hands show their backs, 90 px of hand before the candle
  const S0 = (p, dy) => R.un([p[0] - 2.62 * k, p[1] + dy * k]), L0 = { by: "grip", side: 1, holds: rs > 0.02 || aw > 0.02 ? undefined : "candle", l: [1.3, 1.12], fix: true, edge: true, frost: fr, size: 1.18, pose: "wrap", bend: 1 };
  const a = armOf(R, "L", { ...L0, S: S0(hi, 0.62), px: hi, ang: -10 }, st.L), b = armOf(R, "R", { ...L0, to2: "lay", u: rs, S: S0(lo, 0.8), px: lo, ang: lerp(-12, -2, rs) }, st.R);
  return { back: a.under + b.under, body: "", arms: a.arm, hands: a.over + b.arm + b.over, at: { headAt: null, candle: c, handL: a.at, handR: b.at }, miss: [a.miss, b.miss] };
};
void [GD, dist, keys, limbShape, tubeOf, path, legOf, bootAt, sideNeck, clothOf, skinOf, hand, f1, sliver, stitch];
