// Only in the mirror: THE PHONE and all it shows: the ringing screen, the girl's warm room, the small picture of the taxi. A3, 23 Dec 2026.
// ============================== USAGE ==============================
//   import { phone, girlRoom, smallPicture, holder, SCREEN } from "./legend-bd-phone.mjs";      numbers = BP.VIEWS.PHONE / SMALL.  Per frame first: BD.resetIds(); resetIds() of base/figure.mjs; BD.mood()
//   phone(t, o) -> { back, front, spill, at }      draw: ... dash, back (holder + phone + picture + glare), front (the jaws that hold it), ... , spill (warm light on the dash, screen-blended; LAST, before grade)
//     o.state   "ring" (13: face in a circle, two round buttons, no lettering) | "call" (13-17) | "frozen" (17-29: a blocky still, dim, a ring of dots turns) | "awake" (30 = call without the small picture unless you give one)
//     o.lit 0..1 (default 1) screen brightness; 0 = black glass          o.ring 0..1 = how hard it buzzes (the whole phone trembles, two sound arcs beside it)
//     o.girl    what girlBody gets: { pose, u, expr, look, talk, blink, near, yaw, pitch, x, y, k }   (default "bed", happy; x, y, k from the plan)
//     o.small   smallPicture's options | null (no small picture)        o.frozenAt: the second at which everything stops (needed for "frozen": give girl + small exactly as they were then; hand up = pose "wave", u 1)
//     o.froze 0..1  how far the freeze has gone (default 1; ramp it over 0.2 s)
//     at = { screen, small, sticker, girl (girlBody's at), smallAt }
//     small into another view (POV 26): `<g transform="translate(x y) scale(s)">${p.back + p.front}</g>` (phone centre = 541, 1154)
//   girlRoom(t, { rect: [x0, y0, x1, y1] }) -> { back, front }     back = wall, lamp, window, bed; front = the quilt over her legs. Drawn for the plan's screen, moved into rect as a whole
//   smallPicture(t, { frame: "small" | "full", driver, woman, lady, true: 0..1, womanOpts, drive 0..1 }) -> { svg, at }      "full" = the same picture on 1080 x 1920 (view SMALL)
//     driver, woman, lady = SLOTS: (p) => svg, called with p = { x, y, k, yaw } from the plan; woman left out = womanBody("behindHim", { ...p, t, ...womanOpts }); true >= .5 shows lady instead of woman (hard switch, no in-between)
//     drive 1 = lights pass behind the window, a small shake
// ===================================================================
import * as BD from "./legend-bd-look.mjs";
import * as BP from "./legend-bd-plan.mjs";
import { domeLamp } from "./legend-bd-props.mjs";
import { girlBody, womanBody } from "./folklore/cast/bd-women.mjs";
import { girlHead } from "./folklore/cast/bd-women-heads.mjs";
import { curve, brush } from "./folklore/cast/kun-heads.mjs";
const { M, E, hash, mix, lerp, clamp } = BD, V = BP.VIEWS.PHONE, TAU = Math.PI * 2;
export const SCREEN = V.screen;
const K = BD.palette({ shell: { all: "#1f3639", past: "#3a3a2c" }, shellS: { all: "#101f22" }, shellL: { all: "#5d827e" }, metal: { all: "#36444a" }, metalS: { all: "#151d21" }, metalL: { all: "#7b9293" }, glass: { all: "#0a1013" }, wood: { all: "#a8683a" }, woodS: { all: "#6e3f28" }, woodL: { all: "#cf9058" }, pot: { all: "#c9673f" }, potS: { all: "#8a3f2c" }, pane: { all: "#1b3a4c" }, paneL: { all: "#3e6e80" }, go: { all: "#4fae72" }, stop: { all: "#cf5a48" }, paper: { all: "#f7ecd2" }, g1: { all: "#d2604e" }, g2: { all: "#4f9c98" }, g3: { all: "#f0c04a" }, q2: { all: "#edb98c" }, q3: { all: "#8fb59a" }, ringBg: { all: "#5b3a2e" } });
const r1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; }, r2 = (v) => Math.round(v * 100) / 100, W = 5.2;
const F = (d, c, op = 1) => op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${r2(op)}"` : ""}/>`;
const I = (d, w = W, c = E.ink, op = 1) => { const id = BD.uid("k"); return `<g${op < 1 ? ` opacity="${r2(op)}"` : ""}><path id="${id}" d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"/>${w > 2.5 ? `<use href="#${id}" x="${r1(w * .18)}" y="${r1(w * .2)}"/>` : ""}</g>`; };   // swells down right
const P = (pts, shut = true) => "M" + pts.map((p) => `${r1(p[0])} ${r1(p[1])}`).join("L") + (shut ? "Z" : "");
const S = (pts, cor = [], shut = true) => curve(pts, cor, shut);
const box = (x0, y0, x1, y1, r = 0) => { r = Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2); return r ? `M${r1(x0 + r)} ${r1(y0)}H${r1(x1 - r)}Q${r1(x1)} ${r1(y0)} ${r1(x1)} ${r1(y0 + r)}V${r1(y1 - r)}Q${r1(x1)} ${r1(y1)} ${r1(x1 - r)} ${r1(y1)}H${r1(x0 + r)}Q${r1(x0)} ${r1(y1)} ${r1(x0)} ${r1(y1 - r)}V${r1(y0 + r)}Q${r1(x0)} ${r1(y0)} ${r1(x0 + r)} ${r1(y0)}Z` : `M${r1(x0)} ${r1(y0)}H${r1(x1)}V${r1(y1)}H${r1(x0)}Z`; };
const clip = (d, inner) => { const id = BD.uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const oval = (x, y, rx, ry, n = 8, seed = 0, amp = 0) => S(Array.from({ length: n }, (_, i) => { const a = i / n * TAU, q = 1 + (amp ? (hash(seed + i * 3.3) - .5) * amp : 0); return [x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]; }));
const lin = (x0, y0, x1, y1, ...st) => { const id = BD.uid("g"); return [`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}">${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? "" : ` stop-opacity="${a}"`}/>`).join("")}</linearGradient>`, `url(#${id})`]; };
const rad = (x, y, r, ...st) => { const id = BD.uid("g"); return [`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}">${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</radialGradient>`, `url(#${id})`]; };

// ================= HER ROOM (screen px of the plan: 275..806 x 598..1716)
export function girlRoom(t, o = {}) {
  const { x0, y0, x1, y1 } = SCREEN, R = o.rect ?? [x0, y0, x1, y1], ink2 = mix(M.wallS, E.ink, .45); let b = "";
  // wall: lamp light in three hand-cut rings, a strip pattern so faint that it is only felt, a corner
  b += F(box(x0, y0, x1, 1180), mix(M.wall, M.wallS, .42)) + F(oval(330, 800, 330, 300, 11, 3, .16), mix(M.wall, M.wallS, .16)) + F(oval(326, 800, 215, 200, 10, 7, .2), M.wall) + F(oval(322, 806, 128, 122, 9, 9, .2), mix(M.wall, M.lampW, .55));
  for (let i = 0; i < 9; i++) { const x = 300 + i * 61; b += F(P([[x, 598], [x + 14, 598], [x + 13, 1100], [x + 1, 1100]]), M.wallS, .1); }
  for (let i = 0; i < 26; i++) { const x = x0 + hash(i * 3.1) * 531, y = y0 + hash(i * 5.7 + 1) * 470, l = 14 + 26 * hash(i + 4); b += brush([[x, y], [x + l * .5, y - 2], [x + l, y + 1]], [.3, 3, .3], i % 2 ? M.wallS : M.lampW, .22); }
  // window at the right edge: night, rain, a far street light; the curtain
  const wx = 668, wy = 676, wy1 = 916; b += F(box(wx - 14, wy - 14, x1 + 20, wy1 + 4), K.woodL) + F(box(wx, wy, x1 + 20, wy1), K.pane) + F(oval(770, 790, 62, 54, 9, 5, .2), K.paneL, .5) + F(oval(772, 784, 15, 14), M.lampW, .8) + F(P([[wx, 850], [710, 838], [724, 852], [764, 846], [x1, 858], [x1, wy1], [wx, wy1]]), mix(K.pane, E.ink, .45));
  let rn = ""; for (let i = 0; i < 13; i++) { const v = (t * (1.5 + .5 * hash(i)) + hash(i * 3.7)) % 1, x = wx + 6 + i * 11.5 + 7 * hash(i * 9), y = wy - 40 + v * (wy1 - wy + 50); rn += `M${r1(x)} ${r1(y)}l-6 ${r1(26 + 16 * hash(i + 5))}`; } b += clip(box(wx, wy, x1 + 4, wy1), `<path d="${rn}" stroke="${E.drop}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>` + [[690, .37, 8], [742, .23, 6], [785, .31, 7]].map(([x, sp, z], i) => { const y = wy + ((t * sp * 60 + 90 * i) % 260); return brush([[x, y - 46], [x + 2, y - 20], [x, y]], [.3, 2.5, z * .6], E.drop, .5) + F(oval(x, y, z * .5, z * .7), E.drop, .8); }).join(""));
  b += I(box(wx, wy, x1 + 20, wy1), 3.6) + F(box(742, wy, 751, wy1), K.woodL) + I(`M742 ${wy}V${wy1}M751 ${wy}V${wy1}`, 2.6);
  // the sill with seven small candles, all burning
  b += F(box(wx - 26, wy1, x1 + 20, wy1 + 20, 4), K.woodL) + F(box(wx - 26, wy1 + 12, x1 + 20, wy1 + 20), K.woodS, .7) + I(box(wx - 26, wy1, x1 + 20, wy1 + 20, 4), 4);
  for (let i = 0; i < 7; i++) { const x = 697 + i * 16.6, h = 22 + 7 * hash(i * 2.3 + 1), top = wy1 - h, fl = Math.sin(t * (7 + i * .6) + i * 2) * 1.5 + Math.sin(t * 3.1 + i) * 1, c = [K.g1, K.paper, K.g2, K.g3, K.paper, K.g1, K.g2][i]; b += F(oval(x, top - 8, 17, 18), M.lampW, .28) + F(box(x - 4, top, x + 4, wy1, 2), c) + F(box(x + 1.4, top + 1, x + 4, wy1), E.ink, .22) + I(box(x - 4, top, x + 4, wy1, 2), 2.2) + F(S([[x + fl, top - 20], [x + 4.4, top - 7], [x, top - 2], [x - 4.4, top - 7]], [0]), E.yellow) + F(S([[x + fl * .6, top - 13], [x + 2.1, top - 6], [x, top - 3], [x - 2.1, top - 6]], [0]), E.yellowL); }
  // curtain: hangs left of the window, breathes a little
  const sw = (y) => 3.5 * Math.sin(t * .9 + y * .006) * clamp((y - 660) / 300), cx = (x, y) => [x + sw(y), y], cu = [cx(628, 650), cx(716, 648), cx(708, 740), cx(694, 830), cx(706, 930), cx(712, 1046), cx(690, 1054), cx(668, 1046), cx(650, 1056), cx(624, 1048), cx(630, 900), cx(626, 770)], cd = S(cu, [0, 1, 5, 9]);
  b += F(cd, M.curtainR) + clip(cd, [[652, 12], [676, 9], [698, 14]].map(([x, w], i) => brush([cx(x, 650), cx(x - 4, 780), cx(x - 6 + 3 * i, 900), cx(x + 2, 1060)], [w * .5, w, w * .8, w * 1.3], mix(M.curtainR, E.ink, .42), .5)).join("") + brush([cx(638, 660), cx(637, 800), cx(638, 1040)], [2, 9, 5], mix(M.curtainR, M.lampW, .5), .7)) + I(cd, 4.6) + F(box(606, 640, x1 + 10, 651, 5), K.wood) + I(box(606, 640, x1 + 10, 651, 5), 3.6) + F(oval(606, 645, 9, 9), K.wood) + I(oval(606, 645, 9, 9), 3.4);
  // the drawing: her father's taxi in crayon, taped to the wall
  b += `<g transform="rotate(-4 352 700)">` + F(box(290, 664, 412, 742), M.wallS, .5) + F(box(286, 658, 408, 736), K.paper) + I(box(286, 658, 408, 736), 3.2) + F(S([[302, 712], [306, 698], [324, 696], [334, 680], [366, 680], [376, 696], [392, 700], [394, 713]], [0, 7]), "#ffffff") + I(S([[302, 712], [306, 698], [324, 696], [334, 680], [366, 680], [376, 696], [392, 700], [394, 713]], [0, 7]), 2.6, "#3c5a86") + I("M330 696H372M349 681V711", 2, "#3c5a86") + F(oval(322, 713, 8, 8), "#3a3a44") + F(oval(374, 713, 8, 8), "#3a3a44") + F(oval(391, 706, 5, 5), E.yellow) + brush([[396, 706], [402, 704], [406, 700]], [2, 4, 5], E.yellow, .8) + I("M292 723C310 720 330 725 350 722S390 724 402 721", 2.6, "#6fae78") + F(oval(304, 672, 7, 7), E.yellow) + F(P([[338, 652], [358, 650], [359, 662], [339, 664]]), "#d8e6e0", .85) + `</g>`;
  // paper garland along the ceiling, moves in the draught
  const G1 = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [x0 - 6 + u * 548, 606 + 34 * Math.sin(Math.PI * ((u * 2) % 1 || (i === 12 ? 1 : 0))) + 1.6 * Math.sin(t * 1.3 + i)]; }); b += I(S(G1, [6], false), 2.4, ink2);
  G1.slice(0, 12).forEach((p, i) => { const q = G1[i + 1], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], a = Math.sin(t * 1.5 + i * 1.1) * 3.5, T = [[p[0] + 4, p[1] + 1], [q[0] - 4, q[1] + 1], [m[0] + a, m[1] + 33]], c = [K.g1, K.paper, K.g2, K.g3][i % 4]; b += F(P(T), c) + F(P([[m[0] + 3, m[1]], T[1], T[2]]), E.ink, .14) + I(P(T), 3); });
  // headboard, bedside table, lamp
  b += F(box(392, 940, 806, 1100, 10), K.wood) + F(box(392, 1000, 806, 1100), K.woodS, .5) + [430, 700, 770].map((x) => brush([[x, 950], [x + 3, 1000], [x, 1070]], [.4, 4, .4], K.woodS, .7)).join("") + I(box(392, 940, 830, 1100, 10), 4.6) + F(box(x0 - 10, 930, 384, 1100), K.wood) + F(box(x0 - 10, 946, 384, 1100), K.woodS, .55) + F(box(x0 - 10, 922, 394, 944, 4), K.woodL) + I(box(x0 - 10, 922, 394, 944, 4), 4.6) + I("M384 944V1100", 4.6) + I(box(292, 962, 370, 1008, 4), 3) + F(oval(331, 985, 6, 6), K.woodL) + I(oval(331, 985, 6, 6), 2.6);
  const pot = S([[312, 922], [298, 900], [297, 872], [316, 852], [332, 852], [350, 872], [350, 900], [337, 922]], [0, 7]), sh = P([[300, 752], [348, 752], [378, 848], [272, 848]]), fk = .92 + .05 * Math.sin(t * 5.3) * Math.sin(t * 1.7);
  b += F(pot, K.pot) + clip(pot, F(oval(346, 892, 20, 44), K.potS, .8) + F(oval(309, 880, 6, 14), M.lampW, .7)) + I(pot, 4.4) + F(sh, M.lampW, 1) + clip(sh, F(P([[336, 748], [382, 748], [382, 850], [352, 850]]), M.wall, .7) + F(P([[270, 834], [380, 834], [380, 850], [270, 850]]), M.wall, .8)) + I(sh, 4.4) + F(oval(324, 806, 104, 98, 9, 2, .12), M.lampW, .2 * fk);
  // the bed: wall side, pillow, sheet; small folds
  const bed = S([[x0 - 10, 1092], [360, 1078], [470, 1072], [600, 1074], [720, 1066], [x1 + 14, 1072], [x1 + 14, 1730], [x0 - 10, 1730]], [0, 5, 6, 7]); b += F(bed, M.bedW) + F(S([[x0 - 10, 1240], [400, 1180], [560, 1210], [700, 1168], [x1 + 14, 1190], [x1 + 14, 1730], [x0 - 10, 1730]], [0, 4, 5, 6]), M.bedS, .55) + I(bed, 4.6);
  const pil = S([[266, 1012], [300, 990], [352, 1000], [398, 996], [414, 1034], [402, 1090], [352, 1104], [300, 1116], [264, 1112]], [3, 8]); b += F(pil, M.bedW) + clip(pil, F(S([[262, 1080], [330, 1072], [398, 1040], [420, 1040], [410, 1110], [262, 1126]], [0, 4, 5]), M.bedS, .7) + brush([[396, 1002], [372, 1022], [362, 1048]], [4, 5, .4], M.bedS) + brush([[290, 1000], [318, 1020], [326, 1046]], [.4, 4, .4], M.bedS, .8)) + I(pil, 4.6);
  for (const L of [[[286, 1150], [330, 1140], [372, 1150]], [[640, 1106], [676, 1118], [700, 1142]], [[430, 1108], [452, 1124], [458, 1150]]]) b += brush(L, [.4, 4.5, .4], mix(M.bedS, E.ink, .3), .8);
  // ---- in front of her: the patchwork quilt over legs and lap, down over the edge of the bed
  const q = S([[x0 - 12, 1330], [330, 1306], [400, 1312], [476, 1296], [560, 1300], [640, 1262], [700, 1196], [756, 1166], [x1 + 14, 1172], [x1 + 14, 1730], [x0 - 12, 1730]], [0, 8, 9, 10]); let c = "";
  for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const X = (a, z) => [x0 - 30 + a * 104 + 10 * Math.sin(z * 1.3 + a), 1150 + z * 92 - 70 * clamp((a - 3.2) / 2) * (1 - z * .12) + 7 * Math.sin(a * 1.7 + z)], T = [X(i, j), X(i + 1, j), X(i + 1, j + 1), X(i, j + 1)], h = Math.floor(hash(i * 7 + j * 3) * 4); c += F(P(T), [M.quilt, K.q2, mix(M.quilt, M.quiltS, .4), K.q3][h]); if (h % 2) for (let d = 0; d < 4; d++) { const m = X(i + .28 + .44 * (d % 2), j + .28 + .44 * (d >> 1)); c += F(oval(m[0], m[1], 5, 5, 6), h === 1 ? M.quiltS : K.paper, .55); } }
  for (let i = 0; i <= 6; i++) c += `<path d="${S(Array.from({ length: 8 }, (_, z) => [x0 - 30 + i * 104 + 10 * Math.sin(z * 1.3 + i), 1150 + z * 92 - 70 * clamp((i - 3.2) / 2) * (1 - z * .12)]), [], false)}" fill="none" stroke="${M.quiltS}" stroke-width="2.6" stroke-dasharray="9 6"/>`;
  c += F(S([[x0 - 12, 1420], [420, 1390], [600, 1396], [720, 1330], [x1 + 14, 1300], [x1 + 14, 1730], [x0 - 12, 1730]], [0, 4, 5, 6]), M.quiltS, .34) + [[[700, 1204], [676, 1270], [690, 1350]], [[756, 1176], [742, 1260], [760, 1370]], [[476, 1300], [462, 1360], [480, 1440]], [[356, 1312], [344, 1370], [352, 1430]]].map((L) => brush(L, [.5, 8, .5], mix(M.quiltS, E.ink, .3), .6)).join("");
  const front = F(q, M.quilt) + clip(q, c) + I(q, 5) + brush([[660, 1244], [710, 1196], [752, 1176], [800, 1180]], [.4, 6, 6, .4], mix(M.quilt, M.lampW, .6), .8);
  const sx = (R[2] - R[0]) / (x1 - x0), sy = (R[3] - R[1]) / (y1 - y0), wrap = (s) => sx === 1 && sy === 1 && R[0] === x0 && R[1] === y0 ? s : `<g transform="translate(${r1(R[0] - x0 * sx)} ${r1(R[1] - y0 * sy)}) scale(${r2(sx * 100) / 100} ${r2(sy * 100) / 100})">${s}</g>`;
  return { back: wrap(b), front: wrap(front) };
}

// ================= THE SMALL PICTURE: the dark taxi behind him, seen by the phone's own camera. Drawn in heads round HIS head, so both sizes are one picture
export function smallPicture(t, o = {}) {
  const full = o.frame === "full", D = full ? BP.VIEWS.SMALL : V, b = full ? { x0: 0, x1: 1080, y0: 0, y1: 1920, r: 0 } : V.small, H = D.heads, h = H.driver, k = h.k, dr = clamp(o.drive ?? 1), sh = BP.road(t, dr), z = k / 410;
  const X = (x, y) => [h.x + x * k + sh.x * z * .5, h.y + y * k + sh.y * z * .5], pp = (L) => L.map(([x, y]) => X(x, y)), w = Math.max(3, .019 * k), cold = (c, u = .3) => mix(c, "#0b1d20", u); let s = "";
  s += F(box(b.x0, b.y0, b.x1, b.y1), cold(M.roof, .1));
  // roof lining, rear window with the street running away in it
  s += F(P(pp([[-2.4, -3], [2, -3], [2, -1.02], [.9, -1.08], [-1.7, -1.08], [-2.4, -1]])), cold(M.roofS, .1)) + F(P(pp([[-2.4, -1.16], [2, -1.16], [2, -1.08], [-2.4, -1.08]])), M.roofL, .35) + (full ? I("M-20,300Q540,246 1100,300", 6) + `<path d="M-20,312Q540,258 1100,312" fill="none" stroke="${M.roofL}" stroke-width="5" opacity=".6"/>` + domeLamp(470, 130, 250, .25) + F(oval(830, 170, 110, 60, 9, 7, .2), M.roofL, .22) : "");
  const rw = P(pp([[-1.62, -.86], [-1.45, -.98], [.62, -.98], [.76, -.86], [.8, -.3], [-1.66, -.3]])); let g = F(rw, cold(M.win, .1)) + F(S(pp([[-1.7, -.55], [-1.2, -.7], [-.6, -.62], [0, -.72], [.9, -.6], [.9, -.2], [-1.7, -.2]]), [0, 4, 5, 6]), cold(M.sky, .2), .8);
  for (let i = 0; i < 4; i++) { const v = (t * .32 * dr + i / 4 + .1) % 1, e = v * v, sd = i % 2 ? 1 : -1, p = X(-.42 + sd * (1.15 - 1.02 * e), -.62 - .16 * (1 - e)); g += F(oval(p[0], p[1], k * .15 * (1.1 - e), k * .13 * (1.1 - e), 8, i, .2), E.street, .28 * Math.sin(Math.PI * v)) + F(oval(p[0], p[1], k * .045 * (1.2 - e), k * .045 * (1.2 - e)), mix(E.street, "#ffffff", .4), .8 * Math.sin(Math.PI * v)); }
  let rn = ""; for (let i = 0; i < 16; i++) { const v = (t * (1.3 + .5 * hash(i)) + hash(i * 4.1)) % 1, p = X(-1.6 + i * .155 + .08 * hash(i * 7), -1.1 + v * .95); rn += `M${r1(p[0])} ${r1(p[1])}l${r1(-.03 * k)} ${r1(.12 * k)}`; } g += `<path d="${rn}" stroke="${E.drop}" stroke-width="${r1(.009 * k)}" opacity=".45" stroke-linecap="round"/>`; s += clip(rw, g) + I(rw, w * .8);
  // the back seat under its clear plastic; the window on his side, its post
  const seat = S(pp([[-2.4, -.22], [-1.5, -.3], [-.4, -.27], [.6, -.3], [2, -.2], [2, 3], [-2.4, 3]]), [0, 4, 5, 6]); s += F(seat, cold(M.seat, .36)) + clip(seat, F(P(pp([[-2.4, .25], [2, .2], [2, 3], [-2.4, 3]])), M.seatD, .6) + [-1.5, -1.18, -.86, -.54, .5].map((x, i) => brush(pp([[x, -.28], [x + .02, .2], [x - .02, .9]]), [w * .3, w * .8, w * .4], M.seatD, .8) + brush(pp([[x + .06, -.24], [x + .07, .0], [x + .05, .22]]), [.3, w * (1 + .5 * (i % 2)), .3], M.plastic, .3)).join("") + brush(pp([[-2.2, -.17], [-1.2, -.235], [-.3, -.205], [.7, -.23]]), [.4, w, w, .4], M.plastic, .5)) + I(seat, w * .8);
  const sd = P(pp([[.94, -.92], [1.8, -1], [1.8, .34], [1.02, .3]])); s += F(P(pp([[.7, -1.1], [.93, -1.04], [1.03, .4], [1.1, 3], [.84, 3], [.82, .2]])), cold(M.roof, .1)) + F(sd, cold(M.win, .05)) + clip(sd, F(oval(...X(1.3, -.2 + .0 * t), k * .3, k * .3, 8, 4, .2), E.street, .16) + `<path d="${Array.from({ length: 7 }, (_, i) => { const v = (t * 1.6 + hash(i * 3)) % 1, p = X(.95 + i * .09, -1 + v * 1.4); return `M${r1(p[0])} ${r1(p[1])}l${r1(-.05 * k)} ${r1(.13 * k)}`; }).join("")}" stroke="${E.drop}" stroke-width="${r1(.009 * k)}" opacity=".5"/>`) + I(sd, w * .8) + I(P(pp([[.7, -1.1], [.82, .2], [.84, 3]]), false), w * .7);
  // his own headrest and seat, right behind him
  const hr = S(pp([[-.5, .28], [-.56, -.1], [-.4, -.34], [.0, -.4], [.42, -.34], [.58, -.1], [.52, .28]]), [0, 6]), bk = S(pp([[-.86, 3], [-.84, .9], [-.62, .46], [0, .36], [.64, .46], [.86, .9], [.88, 3]]), [0, 6]);
  const seatHis = F(P(pp([[-.2, .2], [-.12, .2], [-.12, .5], [-.2, .5]])), M.dashL) + F(P(pp([[.12, .2], [.2, .2], [.2, .5], [.12, .5]])), M.dashL) + F(bk, cold(M.seat, .25)) + clip(bk, F(P(pp([[-.9, .3], [-.5, .3], [-.62, 3], [-.9, 3]])), M.seatD, .6)) + I(bk, w * .85) + F(hr, cold(M.seat, .12)) + clip(hr, F(P(pp([[-.6, -.4], [-.38, -.4], [-.44, .3], [-.6, .3]])), M.seatD, .6) + brush(pp([[.0, -.36], [.34, -.29], [.49, -.06]]), [.4, w * 1.6, .4], M.seatL, .8)) + I(hr, w * .85);
  const who = (o.true ?? 0) >= .5 ? o.lady?.(H.lady) ?? "" : o.woman?.(H.woman) ?? womanBody("behindHim", { ...H.woman, t, whole: full, ...(o.womanOpts ?? {}) }).svg;
  s += seatHis + `<g>${who}</g>` + (o.driver?.(H.driver) ?? "");
  // cheap front camera: a cold veil, darker corners; the white frame
  const [d1, u1] = rad((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.y1 - b.y0) * .72, [.45, "#04100f", 0], [1, "#04100f", .5]); s += d1 + F(box(b.x0, b.y0, b.x1, b.y1), u1) + (full ? F(P([[0, 0], [1080, 0], [1080, 300], [0, 900]]), M.plastic, .035) : "");
  const d = box(b.x0, b.y0, b.x1, b.y1, b.r); return { svg: clip(d, s) + (full ? "" : F(box(b.x0 + 5, b.y0 + 7, b.x1 + 7, b.y1 + 9, b.r) + d, E.ink, .3).replace("<path", '<path fill-rule="evenodd"') + I(d, 10, E.ink) + `<path d="${d}" fill="none" stroke="#f4f1e4" stroke-width="5.5"/>`), at: { X } };
}

// ================= THE HOLDER ON THE DASH: arm and plate behind the phone, two jaws and two feet in front
export function holder() {
  const B = V.phone, c = (B.x0 + B.x1) / 2; let b = "";
  const arm = S([[c - 74, 1660], [c - 58, 1780], [c - 120, 1836], [c - 128, 1870], [c + 128, 1870], [c + 120, 1836], [c + 58, 1780], [c + 74, 1660]], [0, 3, 4, 7]); b += F(arm, K.metal) + clip(arm, F(box(c + 10, 1650, c + 140, 1880), K.metalS, .7) + brush([[c - 60, 1690], [c - 44, 1786], [c - 104, 1846]], [2, 6, 1], K.metalL, .6)) + I(arm, 6.5) + I(S([[c - 120, 1838], [c, 1850], [c + 120, 1838]], [], false), 3.4);
  const plate = box(B.x0 - 34, 1180, B.x1 + 34, 1400, 26); b += F(plate, K.metalS) + I(plate, 6.5);
  const jaw = (x, g) => { const q = (u, y) => [x + g * u, y], d = S([q(-34, 1150), q(6, 1158), q(16, 1186), q(14, 1378), q(4, 1412), q(-34, 1420), q(-46, 1390), q(-46, 1180)], [0, 1, 4, 5]); return F(d, K.metal) + clip(d, F(P([q(-8, 1140), q(24, 1140), q(24, 1430), q(-8, 1430)]), K.metalS, .75) + brush([q(-36, 1176), q(-37, 1290), q(-34, 1404)], [1, 6, 1], K.metalL, .7) + [1210, 1240, 1270, 1300, 1330, 1360].map((y) => brush([q(-4, y), q(6, y + 3), q(15, y)], [4, 5, 3], E.ink, .7)).join("")) + I(d, 6.5) + F(oval(...q(-26, 1290), 7, 9), K.metalS) + I(oval(...q(-26, 1290), 7, 9), 2.8); };
  const foot = (x) => { const d = S([[x - 34, 1716], [x - 26, 1708], [x + 26, 1708], [x + 34, 1716], [x + 38, 1768], [x + 24, 1782], [x - 24, 1782], [x - 38, 1768]], [0, 3]); return F(d, K.metal) + clip(d, F(box(x - 44, 1748, x + 44, 1790), K.metalS, .8) + brush([[x - 22, 1720], [x, 1718], [x + 22, 1722]], [1, 5, 1], K.metalL, .7)) + I(d, 6); };
  return { back: b, front: jaw(B.x0, -1).replace(/^/, "") + jaw(B.x1, 1) + foot(c - 122) + foot(c + 122) };
}

// ================= THE PHONE
export function phone(t0, o = {}) {
  const st = o.state ?? "call"; if (!["ring", "call", "frozen", "awake"].includes(st)) throw new Error(`bd-phone: no state "${st}" (have ring, call, frozen, awake)`);
  const B = V.phone, C = V.screen, fro = st === "frozen" ? clamp(o.froze ?? 1) : 0, t = st === "frozen" ? o.frozenAt ?? 0 : t0, lit = clamp(o.lit ?? 1), ring = clamp(o.ring ?? 0), cx = (C.x0 + C.x1) / 2, at = { screen: C, small: V.small, sticker: { x: 786, y: 1722 } };
  const scr = box(C.x0, C.y0, C.x1, C.y1, 44), H = holder(); let inn = "";
  if (lit > .01) {
    if (st === "ring") inn = ringing(t, cx, ring);
    else { const g = girlRoom(t), G = girlBody(o.girl?.pose ?? "bed", { ...V.heads.girl, t, ...(o.girl ?? {}) }), sm = o.small === null || (st === "awake" && !o.small) ? null : smallPicture(t, o.small ?? {}); at.girl = G.at; at.smallAt = sm?.at; inn = g.back + G.svg + g.front + (sm?.svg ?? ""); }
    if (fro) inn = frozen(inn, t0, fro, cx);
    if (lit < 1) inn += F(box(C.x0, C.y0, C.x1, C.y1), K.glass, 1 - lit);
  }
  // the body: a worn rubber case with a lighter lip, chewed at two corners; black glass; ear slit and camera; side keys
  const cs = box(B.x0 - 7, B.y0 - 7, B.x1 + 7, B.y1 + 9, B.r + 6), gl = box(B.x0 + 9, B.y0 + 9, B.x1 - 9, B.y1 - 8, B.r - 12); let s = F(box(B.x1 + 4, 790, B.x1 + 15, 896, 5) + box(B.x0 - 15, 760, B.x0 - 4, 830, 5) + box(B.x0 - 15, 850, B.x0 - 4, 920, 5), K.shellS) + I(box(B.x1 + 4, 790, B.x1 + 15, 896, 5) + box(B.x0 - 15, 760, B.x0 - 4, 830, 5) + box(B.x0 - 15, 850, B.x0 - 4, 920, 5), 5);
  s += F(cs, K.shell) + clip(cs, F(P([[B.x1 - 12, B.y0 + 60], [B.x1 + 20, B.y0 + 20], [B.x1 + 20, B.y1 + 20], [B.x0 + 60, B.y1 + 20], [B.x0 + 90, B.y1 - 2], [B.x1 - 40, B.y1 - 6]]), K.shellS, .8) + brush([[B.x0 - 1, 1100], [B.x0 - 1, 800], [B.x0 + 1, B.y0 + 74], [B.x0 + 24, B.y0 + 22], [B.x0 + 78, B.y0], [560, B.y0 - 1]], [1, 5, 6, 7, 5, 1], K.shellL, .85)
    + [[B.x0 - 4, 1010, 5, 22], [B.x0 - 2, 1062, 3, 9], [B.x1 + 3, 690, 4, 15], [B.x1 + 2, 1500, 5, 26], [470, B.y1 + 5, 30, 4], [340, B.y0 - 4, 18, 3]].map(([x, y, a, b], i) => F(oval(x, y, a, b, 7, i, .5), i % 2 ? K.shellL : K.metalS, .75)).join("")) + F(S([[B.x0 - 12, B.y1 - 52], [B.x0 + 4, B.y1 - 40], [B.x0 + 2, B.y1 - 24], [B.x0 + 16, B.y1 - 12], [B.x0 + 10, B.y1 + 2], [B.x0 - 14, B.y1 + 4]], [0, 1, 3]), K.metalS, .8) + I(cs, 7);
  s += F(gl, K.glass) + I(gl, 3.4) + clip(scr, F(scr, K.glass) + (inn || "") + glare(t0, lit)) + I(scr, 3) + F(box(cx - 42, 583, cx + 26, 589, 3), K.metalS) + F(oval(cx + 52, 586, 6, 6), K.metalS) + F(oval(cx + 51, 585, 2.4, 2.4), K.metalL);
  // the star sticker: hers. One arm of it already curls up
  const star = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + .22 + i * Math.PI / 5, r = i % 2 ? 11.5 : 25; return [786 + Math.cos(a) * r, 1722 + Math.sin(a) * r]; }), sd = S(star, star.map((_, i) => i), true); s += `<path d="${P(star)}" fill="${E.ink}" stroke="${E.ink}" stroke-width="9" stroke-linejoin="round" opacity=".55" transform="translate(2 4)"/><path d="${P(star)}" fill="${E.yellow}" stroke="${E.yellow}" stroke-width="5" stroke-linejoin="round"/>` + F(P([star[2], star[3], [786, 1722], star[1]]), E.yellowL, .7) + F(P([star[4], star[5], star[6], [786, 1722]]), E.yellowD, .5) + I(P(star), 2.6); void sd;
  // buzzing: a tremble you see from frame to frame + two arcs on each side
  const bz = ring * (st === "ring" ? 1 : .6), on = (t0 * 1.02) % 1 < .62 ? 1 : 0, j = bz * on, tr = j > .01 ? ` transform="translate(${r1(Math.sin(t0 * 83) * 4.2 * j)} ${r1(Math.cos(t0 * 97) * 1.6 * j)}) rotate(${r2(Math.sin(t0 * 71) * .28 * j)} 541 1600)"` : ""; let arcs = "";
  if (j > .01) for (const g of [-1, 1]) for (const n of [0, 1]) { const x = (g < 0 ? B.x0 : B.x1) + g * (44 + n * 32 + 6 * Math.sin(t0 * 40 + n)), y = 760, l = 48 + n * 30; arcs += brush([[x, y - l], [x + g * 16, y], [x, y + l]], [.5, 8, .5], M.lampW, j * (n ? .5 : .85)); }
  // the light that falls out of it onto dash, jaws, wheel
  const warm = st === "frozen" ? mix(M.wall, "#7f9a90", .6) : mix(M.wall, "#f08a3c", .4), a = lit * (st === "frozen" ? .14 : .32) * (.97 + .03 * Math.sin(t0 * 2.3)), [g1, u1] = rad(541, 1130, 640, [0, warm, r2(a * .8)], [.46, warm, r2(a * .62)], [.7, warm, r2(a * .24)], [1, warm, 0]);
  // the screen's light catches the inner lips of jaws and feet
  const lip = lit < .05 ? "" : [-1, 1].map((g) => { const x = g < 0 ? B.x0 + 14 : B.x1 - 14; return brush([[x, 1176], [x + g, 1290], [x, 1392]], [.5, 5, .5], warm, .75 * lit); }).join("") + [419, 663].map((x) => brush([[x - 24, 1712], [x, 1710], [x + 24, 1712]], [.5, 4.5, .5], warm, .7 * lit)).join("");
  return { back: `<g${tr}>${H.back + s}</g>` + arcs, front: `<g${tr}>${H.front}${lip}</g>`, spill: a > .02 ? `<g style="mix-blend-mode:screen">${g1}<path fill-rule="evenodd" d="M-60 300H1140V1980H-60Z${cs}${[-1, 1].map((g) => { const x = g < 0 ? B.x0 : B.x1; return P([[x + g * 7, 1156], [x + g * 35, 1149], [x + g * 47, 1180], [x + g * 47, 1390], [x + g * 35, 1421], [x + g * 7, 1414]]); }).join("")}" fill="${u1}"/></g>` : "", at };
}
// glass: two slanting bands of the night, a thumb smear
function glare(t, lit) { const x = 6 * Math.sin(t * .7), a = lerp(.13, .06, lit); return F(P([[640 + x, 598], [742 + x, 598], [430 + x, 1716], [300 + x, 1716]]), M.plastic, a) + F(P([[770 + x, 598], [792 + x, 598], [500 + x, 1716], [470 + x, 1716]]), M.plastic, a) + F(oval(708, 1702, 40, 16, 8, 5, .3), M.plastic, .07); }
// 13: it rings. Her face in a circle on warm brown, two round keys (a lifted and a laid down handset), rings of light go out from the picture
function ringing(t, cx, ring) {
  const C = V.screen, y = 960, p = (t * 1.02) % 1, id = BD.uid("r"); let s = F(box(C.x0, C.y0, C.x1, C.y1), K.ringBg) + F(oval(cx, y, 380, 430, 10, 3, .15), mix(K.ringBg, M.wall, .28)) + F(oval(cx, y, 260, 280, 10, 8, .12), mix(K.ringBg, M.wall, .5)); void ring; void id;
  for (const q of [0, .33]) { const u = (p + q) % 1, r = 158 + 92 * u; s += `<circle cx="${cx}" cy="${y}" r="${r1(r)}" fill="none" stroke="${M.lampW}" stroke-width="${r1(7 * (1 - u) + 1)}" opacity="${r2((1 - u) * .8)}"/>`; }
  const c = oval(cx, y, 156, 156, 12), g = girlHead({ x: cx, y: y + 6, k: 196, yaw: -8, roll: -4, expr: "happy", t: 1, crown: 0 }); s += F(c, M.wall) + clip(c, F(oval(cx - 70, y - 40, 120, 120), M.lampW, .6) + g.back + F(S([[cx - 170, y + 200], [cx - 120, y + 126], [cx - 30, y + 104], [cx + 34, y + 104], [cx + 124, y + 126], [cx + 170, y + 200]], [0, 5]), M.pj) + g.front) + I(c, 7) + `<circle cx="${cx}" cy="${y}" r="152" fill="none" stroke="${K.paper}" stroke-width="5"/>`;
  const hand = "M-34 8C-30 -10 -14 -17 0 -17S30 -10 34 8L31 15C29 19 16 17 14 13L12 2C4 -1 -4 -1 -12 2L-14 13C-16 17 -29 19 -31 15Z", hop = -9 * Math.max(0, Math.sin(t * 7)) * (p < .62 ? 1 : 0);
  for (const [x, col, rot, dy] of [[cx - 122, K.stop, 0, 0], [cx + 122, K.go, -128, hop]]) { const d = oval(x, 1462 + dy, 66, 66, 12); s += F(oval(x + 4, 1470, 68, 66, 12), E.ink, .35) + F(d, col) + clip(d, F(oval(x + 26, 1492 + dy, 66, 62), E.ink, .2) + F(oval(x - 24, 1430 + dy, 24, 14), "#ffffff", .25)) + I(d, 5.5) + `<path d="${hand}" transform="translate(${r1(x)} ${r1(1462 + dy)}) rotate(${rot})" fill="${K.paper}"/>`; }
  return s;
}
// the call has stopped: strips slipped sideways, blocks where the picture broke, a dim veil, a ring of dots that still turns
function frozen(inn, t, u, cx) {
  const C = V.screen, id = BD.uid("f"); let s = `<g id="${id}">${inn}</g>`;
  [[676, 34, 22], [806, 22, -30], [872, 46, 14], [1016, 26, -18], [1330, 40, 26], [1492, 24, -20], [1600, 38, 12]].forEach(([y, h, dx]) => { const c = BD.uid("s"); s += `<clipPath id="${c}"><rect x="${C.x0}" y="${y}" width="531" height="${h}"/></clipPath><g clip-path="url(#${c})"><use href="#${id}" x="${r1(dx * u)}"/></g>`; });
  const q = 38; let a = "", b = ""; for (let j = 0; j < 30; j++) for (let i = 0; i < 14; i++) { const h = hash(i * 13.7 + j * 5.1), n = hash(Math.floor(i / 3) * 7.7 + Math.floor(j / 2) * 3.3); if (n < .56 || h < .42) continue; const d = `M${C.x0 + i * q} ${C.y0 + j * q}h${q}v${q}h-${q}z`; if (h > .72) a += d; else b += d; } s += F(a, M.wall, .2 * u) + F(b, "#0c2224", .2 * u);
  s += F(box(C.x0, C.y0, C.x1, C.y1), "#0a1c1e", .4 * u); const k = Math.floor(t * 9); for (let i = 0; i < 8; i++) { const g = i / 8 * TAU, e = ((k - i) % 8 + 8) % 8; s += F(oval(cx + Math.cos(g) * 50, 1130 + Math.sin(g) * 50, 11, 11), K.paper, u * (.95 - .1 * e)); } return s;
}
