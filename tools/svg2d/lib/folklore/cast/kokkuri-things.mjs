// WHAT HANGS IN KOKKURI'S FUR (the coin game, C1): each belonged to a child. Unit: s = px size of the thing. All hang from (x, y), ang = degrees they swing (0 = straight down), lie = degrees they lie turned on the fur.
//   badge({ x, y (its pin, top middle), w (width px), ang, clean = true, seed, t }) -> svg     clean: new white cloth with the name Yui in black brush strokes, a safety pin; else an old one: faded, frayed, strokes nobody can read. Readable from w 80 up.
//   bow({ x, y, s, ang, c 0 | 1 (pink | blue), seed })   plaster({ x, y, s, lie })   pin({ x, y, s, lie, seed })   redHand({ x, y, s, ang, t })  a torn red child's sleeve, a small grey hand hangs out of it
import * as KL from "../../legend-ko-look.mjs";
import { rnd, fill, line, inked, soft, brush, lensD, r1, r2, mix, E, M } from "./kokkuri-kit.mjs";
const at = (x, y, a, k, s) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r2(a)}) scale(${(k / 1000).toFixed(4)})">${s}</g>`;      // drawn 1000 units big
const crisp = (P) => "M" + P.map((p) => Math.round(p[0]) + " " + Math.round(p[1])).join("L") + "Z";
const cloth = (w, h, sd, amp, n = 7) => { const P = [], e = (a, b, i0) => { for (let i = 0; i < n; i++) { const u = i / n; P.push([a[0] + (b[0] - a[0]) * u + (rnd(sd, i0 + i) - 0.5) * amp, a[1] + (b[1] - a[1]) * u + (rnd(sd + 1, i0 + i) - 0.5) * amp]); } }; e([-w, 0], [w, 0], 0); e([w, 0], [w, h], 20); e([w, h], [-w, h], 40); e([-w, h], [-w, 0], 60); return P; };
export function badge({ x = 540, y = 960, w = 120, ang = 0, clean = true, seed = 1 } = {}) {
  const iw = Math.max(16, 3400 / w), P = cloth(500, 640, seed, clean ? 14 : 46), d = crisp(P); let s = "";
  if (clean) {
    s += inked(d, M.new, iw * 1.15) + fill(crisp([[-496, 520], [-120, 575], [300, 540], [496, 500], [496, 638], [-496, 638]]), M.newS, 0.55) + fill(crisp([[400, 12], [496, 6], [496, 520], [430, 540]]), M.newS, 0.7);
    let st = ""; for (let i = 0; i < 9; i++) st += lensD([-440 + i * 100, 52], [-396 + i * 100, 50], 9) + lensD([-440 + i * 100, 592], [-396 + i * 100, 594], 9); for (let i = 0; i < 5; i++) st += lensD([-448, 110 + i * 100], [-450, 152 + i * 100], 9) + lensD([448, 110 + i * 100], [450, 152 + i * 100], 9); s += fill(st, M.newS);
    // Y u i, written by a mother with a brush pen
    s += line("M-330 170Q-262 250-214 318M-88 158Q-150 262-214 330Q-226 410-232 500", 74, M.newT) + line("M-26 300Q-40 430 14 474Q80 500 124 420M132 296Q122 400 158 494", 66, M.newT) + line("M284 312Q276 400 290 492", 70, M.newT) + `<circle cx="282" cy="196" r="46" fill="${M.newT}"/>`;
  } else {
    let st = "", fr = ""; for (let i = 0; i < 12; i++) fr += lensD([-470 + i * 84, 630], [-480 + i * 84 + 40 * rnd(seed, i), 700 + 50 * rnd(seed, i + 9)], 9);
    s += fill(fr, M.badgeS) + inked(d, M.badge, iw) + fill(crisp([[-500, 380], [-260, 470], [40, 420], [500, 520], [500, 640], [-500, 640]]), M.badgeS, 0.75) + fill(soft([[120, 60], [330, 30], [440, 180], [300, 300], [140, 220]]), M.badgeS, 0.6);
    for (let i = 0; i < 3; i++) { const cx = -250 + i * 250, q = rnd(seed, i + 30); st += brush([[cx - 70, 180 + 60 * q], [cx, 220 + 30 * q], [cx + 60, 170]], 34) + (q > 0.35 ? brush([[cx, 150], [cx - 14, 300], [cx - 40 * q, 410]], 38, 0.4, 0) : "") + (q < 0.7 ? lensD([cx - 60, 330], [cx + 70, 350 + 40 * q], 16) : ""); } s += fill(st, M.badgeT, 0.55);
  }
  const hx = seed % 2 ? 30 : -30; s += line(`M${hx - 150} 40Q${hx} -34 ${hx + 160} 30`, iw * 1.5, E.ink) + line(`M${hx - 150} 40Q${hx} -34 ${hx + 160} 30`, iw * 0.8, clean ? M.newS : M.pin);
  return at(x, y, ang, w, s);
}
export function bow({ x, y, s = 90, ang = 0, c = 0, seed = 1 }) {
  const A = c ? M.rib2 : M.rib, B = c ? M.rib2S : M.ribS, iw = Math.max(15, 3000 / s), k = 0.9 + 0.2 * rnd(seed, 1);
  const tail = (sx, L, a) => { const P = [[sx * 20, 20], [sx * (110 + a), 260], [sx * (90 + a * 1.4), L * 0.7], [sx * (170 + a), L], [sx * (90 + a), L - 60], [sx * (30 + a * 0.8), L + 30], [sx * (-4 + a), L * 0.62], [sx * 10, 240]]; return inked(soft(P), A, iw) + fill(soft([[sx * 14, 60], [sx * (60 + a), 280], [sx * (30 + a), L * 0.66], [sx * (36 + a), L - 20], [sx * 0, L * 0.6], [0, 240]]), B); };
  const loop = (sx, w, h) => { const P = [[0, -10], [sx * w * 0.5, -h], [sx * w, -h * 0.75], [sx * w * 1.04, h * 0.2], [sx * w * 0.8, h * 0.62], [sx * w * 0.4, h * 0.42], [0, 30]]; return inked(soft(P), A, iw) + fill(soft([[sx * 40, 10], [sx * w * 0.5, -h * 0.3], [sx * w * 0.86, -h * 0.34], [sx * w * 0.86, h * 0.3], [sx * w * 0.45, h * 0.26]]), B) + fill(lensD([sx * w * 0.3, -h * 0.6], [sx * w * 0.85, -h * 0.62], 20, sx * -0.12), M.boneL, 0.35) + fill(lensD([sx * 50, 0], [sx * w * 0.55, -h * 0.12], 13) + lensD([sx * 50, 18], [sx * w * 0.5, h * 0.2], 11), E.ink, 0.6); };
  return at(x, y, ang, s, tail(-1, 640 * k, 30) + tail(1, 760, 70) + loop(-1, 500, 250) + loop(1, 440 * k, 220) + inked(soft([[-90, -80], [80, -90], [100, 60], [0, 100], [-96, 70]]), A, iw) + fill(soft([[-20, 10], [80, -10], [84, 60], [0, 86], [-60, 66]]), B));
}
export function plaster({ x, y, s = 90, lie = 0 }) {
  const iw = Math.max(15, 2700 / s), d = soft([[-500, -40], [-470, -140], [-300, -160], [300, -160], [470, -140], [500, -20], [480, 120], [320, 158], [-300, 160], [-466, 140]]); let h = ""; for (const X of [-390, -330, 330, 390]) for (const Y of [-70, 0, 70]) h += lensD([X - 14, Y], [X + 14, Y], 13);
  return at(x, y, lie, s, inked(d, M.plast, iw) + fill(soft([[-480, 60], [0, 90], [480, 40], [470, 130], [300, 156], [-300, 158], [-460, 138]]), M.plastS, 0.8) + `<path d="M-190-158h380v316h-380z" fill="${mix(M.plast, M.boneL, 0.35)}" stroke="${M.plastS}" stroke-width="${r1(iw * 0.7)}"/>` + fill(soft([[-90, -50], [40, -80], [110, 10], [30, 90], [-80, 60]]), M.plastS, 0.75) + fill(h, M.plastS) + fill(soft([[500, -20], [410, -90], [380, 40], [480, 120]]), M.boneL, 0.4));
}
export function pin({ x, y, s = 80, lie = 0, seed = 1 }) {
  const iw = Math.max(15, 2700 / s), d = soft([[-480, 0], [-330, -130], [0, -150], [330, -84], [500, -10], [340, 78], [0, 142], [-330, 130]]);
  return at(x, y, lie, s, inked(d, M.pin, iw) + `<path d="${soft([[-300, 0], [-200, -62], [30, -72], [260, -26], [300, 4], [200, 34], [0, 66], [-200, 62]])}" fill="${M.furD}" stroke="${E.ink}" stroke-width="${r1(iw * 0.6)}"/>` + fill(lensD([-250, 0], [330, 0], 26), M.pin) + fill(soft([[-420, 50], [0, 100], [340, 50], [0, 138], [-330, 126]]), M.pinS) + fill(lensD([-360, -76], [60, -112], 16, 0.05), M.boneL, 0.8) + (seed % 2 ? inked(soft([[-470, -40], [-560, -120], [-440, -190], [-350, -130], [-300, -230], [-210, -130], [-250, -30], [-180, 60], [-300, 110], [-380, 30], [-500, 90]]), M.rib, iw * 0.8) + `<circle cx="-352" cy="-50" r="50" fill="${M.badge}"/>` : ""));
}
export function redHand({ x, y, s = 200, ang = 0, t = 0 }) {      // s = length of sleeve + hand
  const iw = Math.max(9, 3400 / s), b = Math.sin(t * 1.3) * 10; let fold = "";
  // the hand: one smooth shape, four short round fingers half curled, a thumb
  const hand = [[-60, 560], [-86, 640], [-104, 700], [-150, 742], [-164, 792], [-134, 806], [-92, 772], [-84, 830], [-96, 900], [-84, 944], [-56, 940], [-44, 884], [-36, 936], [-34, 978], [-6, 984], [8, 942], [8, 890], [22, 938], [38, 966], [62, 956], [62, 914], [54, 868], [76, 898], [98, 912], [112, 890], [100, 836], [84, 760], [84, 690], [66, 620], [62, 560]].map(([a, c]) => [a * 1.3 + 8 + b * (c - 560) / 400, 560 + (c - 560) * 1.08]);
  const hd = soft(hand), sl = [[-90, -20], [-150, 120], [-168, 330], [-150, 470], [-176, 560], [-120, 590], [-96, 640], [-60, 588], [-20, 612], [8, 700], [40, 604], [88, 620], [110, 580], [168, 566], [140, 440], [146, 260], [120, 80], [80, -30]];
  for (const [a, c, e, f] of [[-60, 40, -110, 260], [20, 60, -10, 300], [70, 120, 90, 380], [-90, 330, -60, 500], [30, 380, 10, 540]]) fold += lensD([a, c], [e, f], 12, 0.08);
  return at(x, y, ang, s, inked(hd, M.ghand, iw) + fill(soft([[30, 560], [20, 700], [40, 800], [20, 880], [60, 916], [108, 900], [92, 780], [84, 690], [64, 600]].map(([a, c]) => [a * 1.3 + 8 + b * (c - 560) / 400, 560 + (c - 560) * 1.08])), M.ghandS) + fill(lensD([-78, 660], [-82, 800], 15, 0.04), M.ghandL) + fill(soft([[-80, 560], [80, 560], [76, 650], [0, 690], [-90, 650]]), M.ghandS)
    + inked(crisp(sl), M.rag, iw * 1.1) + fill(crisp([[20, -20], [80, -30], [120, 80], [146, 260], [140, 440], [168, 566], [110, 580], [88, 620], [40, 604], [64, 400], [30, 200]]), M.ragS) + fill(crisp([[-168, 330], [-150, 470], [-176, 560], [-120, 590], [-96, 640], [-60, 588], [-20, 612], [8, 700], [40, 604], [20, 540], [-90, 520]]), M.ragD, 0.75) + fill(fold, M.ragD) + line("M-138 200Q0 236 138 200", iw * 0.7, M.ragD, 0.8) + fill(lensD([-120, 130], [-132, 320], 12, -0.05), mix(M.rag, M.boneL, 0.35), 0.8));
}
