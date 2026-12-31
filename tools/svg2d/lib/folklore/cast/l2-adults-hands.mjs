// Lock it twice: THE BIG HANDS of Bruno and Mama (designer P, 25 Dec 2026). Usage: header of l2-adults.mjs, which hands them on. One clear shape + a thumb, at most three soft lobes, no knuckles, no nails.
import * as LB from "../../legend-lb-look.mjs";
import * as PR from "../../legend-lb-props.mjs";
import { bigHand } from "./lb-boys.mjs";
import { path, sample, taperLine, f1, form, P0, L2p, sm, sst, bandOn } from "./l2-adults-kit.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { M, E, lerp, clamp, mix, hash } = LB, D = Math.PI / 180;
const lineW = (k) => (k < 400 ? Math.max(3.5, 0.02 * k) : 8 + (k - 400) * 0.004), skinOf = (who) => (who === "mama" ? { f: M.mskin, s: M.mskinS, l: M.mskinL } : { f: M.skin, s: M.skinS, l: M.skinL }), clothOf = (who) => (who === "mama" ? { f: M.dress, s: M.dressD, l: M.dressL } : { f: M.linen, s: M.linenD, l: M.linenL });
const place = (x, y, ang, L, flip = 1) => { const c = Math.cos(ang * D), s = Math.sin(ang * D); return (P) => P.map(([a, b, z]) => { const v = b * flip; return [x + (a * c - v * s) * L, y + (a * s + v * c) * L, z]; }); };
function part(P, c, w, o = {}) { const d = path(P), id = LB.uid("q"); return (o.ink === false ? P0(d, c.f) : form([d], c.f, w)) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">` + (o.sh ?? []).map((q) => P0(path(q), c.s, ' opacity=".62"')).join("") + (o.li ?? []).map((q) => P0(path(q), c.l, ' opacity=".6"')).join("") + (o.art ?? "") + rimIn(d, o.rim, w) + `</g>` + (o.lines ?? []).map((q) => taperLine(q, w * 0.85, { a: 0.1, b: 0.7 })).join(""); }
// lamp or moon light: a thin hand-cut edge inside the ink
const rimIn = (d, r, w) => { if (!(r?.a > 0)) return ""; const z = w * 1.5; return `<path d="${d}M-9000 -9000H9000V9000H-9000Z" fill-rule="evenodd" fill="${r.col}" opacity="${f1(r.a * 8) / 10}" transform="translate(${f1(-(r.side ?? 1) * z)} ${f1((r.up ?? 0.45) * z)})"/>`; };
const log = (own, from, wr, tip, L) => { logArm({ owner: own, shoulder: from, elbow: L2p(from, wr, 0.5), wrist: wr, k: 1, headH: L * 1.85, headW: 1.5 * L, handLen: L, sleeveW: 0.6 * L, cuff: wr, glove: wr, side: true, midX: from[0], fore: 0.9, holding: true }); logHand({ owner: own, wrist: wr, tip, grip: tip, pose: "cover", headH: L * 1.85, big: true }); };
// forearm + sleeve from the wrist back to a point. cuff = bare skin before the cloth begins (hand lengths); torn = the cloth ends ragged
function sleeve(who, from, wrist, L, w, o = {}) {
  const a = Math.atan2(wrist[1] - from[1], wrist[0] - from[0]) / D, l = Math.hypot(wrist[0] - from[0], wrist[1] - from[1]) / L, q = place(wrist[0], wrist[1], a, L), sk = skinOf(who), c = clothOf(who), x = -l - 0.4, cu = -(o.cuff ?? 0.42), rim = o.rim;
  const fore = part(q([[0.06, -0.17], [0.0, -0.178], [-0.3, -0.19], [cu - 0.5, -0.235], [cu - 0.5, 0.235], [-0.3, 0.2], [0.0, 0.178], [0.06, 0.17]]), sk, w, { rim, sh: [q([[0.2, 0.05], [-0.3, 0.07], [cu - 0.6, 0.08], [cu - 0.6, 0.3], [0.2, 0.3]])] });
  const end = o.torn ? [[cu + 0.1, -0.27, 1], [cu - 0.12, -0.17, 1], [cu + 0.04, -0.08, 1], [cu - 0.16, 0.03, 1], [cu + 0.12, 0.13, 1], [cu - 0.06, 0.2, 1], [cu + 0.02, 0.285, 1]] : [[cu, -0.262, 1], [cu + 0.05, -0.12], [cu + 0.055, 0.1], [cu + 0.015, 0.268, 1]], roll = who === "bruno" && !o.torn;
  return fore + part(q([...end, [cu - 0.5, 0.3], [x, 0.44, 1], [x, -0.42, 1], [cu - 0.5, -0.29]]), c, w, { rim, sh: [q([[cu + 0.2, 0.09], [cu - 0.4, 0.1], [x, 0.14], [x, 0.6], [cu + 0.2, 0.5]]), q([[cu - 0.2, -0.12], [cu - 0.55, -0.06], [cu - 0.95, -0.16], [cu - 0.5, -0.13]])], li: [q([[cu - 0.1, -0.2], [cu - 0.7, -0.22], [cu - 1.3, -0.3], [cu - 0.7, -0.16]])],
    lines: [...(o.torn ? [] : [q([[cu - (roll ? 0.17 : 0.055), -0.26], [cu - (roll ? 0.11 : 0.02), 0.0], [cu - (roll ? 0.15 : 0.045), 0.265]])]), q([[cu - 0.22, 0.17], [cu - 0.4, 0.06], [cu - 0.65, 0.04]]), q([[cu - 0.34, -0.24], [cu - 0.58, -0.1], [cu - 0.88, -0.08]])] }) + (o.torn ? [[-0.14, 0.32, 0.05], [0.1, 0.26, 0.1]].map(([v, len, g]) => part(q([[cu - 0.06, v - 0.045, 1], [cu + len * 0.6, v - 0.02 + g * 0.4], [cu + len, v + g, 1], [cu + len * 0.5, v + 0.05 + g * 0.4], [cu - 0.06, v + 0.05, 1]]), c, w * 0.7)).join("") : "");
}
// a hand that pinches or grips: closed fingers (one mitten, three soft lobes), the thumb lies over them. x, y = the pinch between thumb and first finger
const FIST = [[-0.03, -0.18], [0.14, -0.235], [0.32, -0.295], [0.52, -0.3], [0.68, -0.245], [0.76, -0.14], [0.765, -0.04], [0.735, 0.015], [0.765, 0.08], [0.745, 0.165], [0.69, 0.195], [0.67, 0.265], [0.54, 0.305], [0.36, 0.295], [0.16, 0.24], [-0.03, 0.18]], THUMB = [[0.08, -0.13], [0.2, -0.285], [0.38, -0.385], [0.58, -0.405], [0.76, -0.365], [0.835, -0.295], [0.8, -0.225], [0.68, -0.22], [0.5, -0.235], [0.34, -0.16], [0.22, -0.05]], PINCH = [0.8, -0.26];
function fistHand(who, o) {
  const { x, y, ang, L, flip = 1, from, open = 0, rim, under = "" } = o, sk = skinOf(who), w = lineW(L), c = Math.cos(ang * D), s = Math.sin(ang * D), px = PINCH[0] * L, py = PINCH[1] * L * flip, wr = [x - (px * c - py * s), y - (px * s + py * c)], Q = place(wr[0], wr[1], ang, L, flip), th = THUMB.map(([a, b]) => [a, b - 0.06 * open * clamp(a * 1.6)]);
  const svg = sleeve(who, from, wr, L, w, { cuff: o.cuff, torn: o.torn, rim }) + part(Q(FIST.map(([a, b]) => [a + 0.05 * open * clamp(a), b])), sk, w, { rim, sh: [Q([[-0.1, 0.07], [0.3, 0.12], [0.6, 0.1], [0.72, 0.0], [0.9, 0.1], [0.8, 0.45], [-0.1, 0.45]])], li: [Q([[0.1, -0.13], [0.3, -0.2], [0.5, -0.2], [0.36, -0.12]])], lines: [Q([[0.735, 0.015], [0.62, 0.01], [0.5, 0.03]]), Q([[0.69, 0.195], [0.59, 0.17], [0.48, 0.17]])] }) + under
    + part(Q(th), sk, w, { rim, sh: [Q([[0.2, -0.14], [0.42, -0.24], [0.62, -0.27], [0.85, -0.25], [0.8, -0.1], [0.2, 0.0]])] }) + P0(path(Q([[0.04, -0.12], [0.1, -0.2], [0.22, -0.26], [0.32, -0.2], [0.26, -0.06], [0.1, -0.02]])), sk.f);
  log(`${who}.${o.S ?? "R"}`, from, wr, [x, y], L); return { svg, wrist: wr, Q };
}

// ---------------------------------------------------------------- KEY IN THE LOCK
export const keySwing = (turn = 0) => { const f = ((turn % 1) + 1) % 1; return f < 0.72 ? lerp(-16, 58, sm(f / 0.72)) : lerp(58, -16, sst(0.76, 1, f)); };
export function keyHand(o = {}) {
  const { who = "bruno", turn = 0, x = 440, y = 985, k = 380, t = 0, stir = 0 } = o, f = ((turn % 1) + 1) % 1, a = keySwing(turn), open = sst(0.74, 0.82, f) * (1 - sst(0.93, 1, f)), br = 2.2 * Math.sin(t * 1.9), from = o.from ?? [x + 0.62 * k, y + 3.1 * k], ang = (o.ang ?? -106) + a * 0.55, X = x + br * 0.4, Y = y + br;
  const bow = o.key === false ? "" : keyBow(X, Y, k * 0.3, a), h = fistHand(who, { x: X + 0.02 * k, y: Y + 2 * stir, ang, L: k * 1.06, flip: 1, from, open: open + 0.12 * stir, torn: who === "mama", cuff: who === "mama" ? 0.5 : 0.62, rim: o.rim, S: "R", under: bow }); return { svg: h.svg, at: { hand: [X, Y], wrist: h.wrist, ang: a } };
}
// the key's ring seen from its end, a flat iron loop between thumb and finger
const keyBow = (x, y, r, a) => { const w = clamp(r * 0.07, 3, 8), P = place(x, y, a - 90, r), out = [[-0.55, -0.2], [-0.1, -0.3], [0.4, -0.52], [0.9, -0.5], [1.25, -0.2], [1.3, 0.12], [1.05, 0.44], [0.55, 0.52], [0.0, 0.3], [-0.55, 0.2]], hole = [[0.35, -0.2], [0.75, -0.26], [1.0, -0.08], [1.0, 0.1], [0.75, 0.24], [0.35, 0.18], [0.2, 0.0]], dO = path(P(out)), dH = path(P(hole)); return `<path fill-rule="evenodd" d="${dO}${dH}" fill="${M.key}" stroke="${E.ink}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round" paint-order="stroke"/>` + taperLine(P([[0.3, -0.36], [0.8, -0.4], [1.12, -0.12]]), w * 0.9, { col: M.keyL }) + taperLine(P([[0.3, 0.33], [0.8, 0.38], [1.12, 0.16]]), w * 0.9, { col: M.keyD }); };

// ---------------------------------------------------------------- 6b: her two hands pull the blanket up; y = its upper edge
export function blanketHands(o = {}) {
  const { y = 1330, t = 0, k = 262, xs = [352, 742], rim } = o, br = 2 * Math.sin(t * 1.75); const A = fistHand("mama", { x: xs[0], y: y + 8 + br, ang: 158, L: k, flip: -1, from: [1230, y - 330], cuff: 0.5, S: "R", rim }), B2 = fistHand("mama", { x: xs[1], y: y + 14 + br, ang: 150, L: k * 1.04, flip: -1, from: [1290, y - 60], cuff: 0.5, S: "L", rim }); return { svg: A.svg + B2.svg, at: { left: [xs[0], y], right: [xs[1], y] } };
}

// ---------------------------------------------------------------- 9b: Bruno's hand jerks away (u 0..1) and his shadow on the earth (draw `shadow` under the arm)
export function backHand(o = {}) {
  const u = clamp(o.u ?? 0), j = sst(0, 0.55, u) + 0.05 * Math.sin(Math.PI * sst(0.5, 1, u)), k = o.k ?? 620, x = lerp(842, 1130, j), y = lerp(860, 520, j), op = sst(0, 0.3, u);
  const h = bigHand("bruno", { x, y, ang: lerp(148, 196, j), side: -1, k, pose: "relax", to: "palm", u: op, from: [x + 1.25 * k, y - 0.62 * k], bare: 0.24 });
  const sx = lerp(0, 470, j), sy = lerp(0, -260, j), P = (L) => L.map(([a, b, z]) => [a + sx, b + sy, z]), a0 = -38 * D, put = (L) => P(L.map(([a, b, z]) => [850 + a * Math.cos(a0) - b * Math.sin(a0), 1215 + a * Math.sin(a0) + b * Math.cos(a0), z])), sh = path(put([[-92, 0], [-150, -26], [-172, -76], [-120, -124], [-18, -146], [-14, -178, 1], [12, -178, 1], [14, -146], [116, -124], [170, -72], [146, -24], [94, 2], [86, 74], [52, 122], [54, 164], [150, 206], [250, 282], [300, 700], [-300, 700], [-240, 292], [-146, 206], [-52, 164], [-50, 122], [-84, 74]]));
  return { svg: h.svg, shadow: `<path d="${sh}" fill="${M.earthDD}" opacity=".55"/>`, at: h.at };
}

// ---------------------------------------------------------------- 16b: her arm out of the ripping sleeve
const AX = [-60, 1196], AA = -12.7;
export function sleeveArm(o = {}) {
  const pl = sm(o.pull ?? 0), te = clamp(o.tear ?? 0), t = o.t ?? 0, rip = sst(0, 0.34, te), go = clamp((te - 0.14) / 0.86), slide = -46 * pl - 1330 * (go * go * (1.6 - 0.6 * go)), drop = sst(0.3, 1, te), w = 9, sk = skinOf("mama"), c = clothOf("mama"), rim = o.rim, tr = (1 - te) * pl * 2.4 * Math.sin(t * 41);
  const ca = Math.cos(AA * D), sa = Math.sin(AA * D), G = (P) => P.map(([s, v, z]) => [AX[0] + s * ca - v * sa, AX[1] + s * sa + v * ca, z]), S = (P, d = slide) => G(P.map(([s, v, z]) => [s + d + tr, v, z]));
  // the arm: forearm, wrist, a tired open hand
  const arm = S([[-900, -112], [0, -98], [420, -92], [760, -72], [930, -58], [1010, -64], [1090, -82], [1170, -72], [1235, -34], [1262, 14], [1238, 44], [1246, 78], [1200, 106], [1120, 112], [1030, 92], [940, 66], [760, 80], [420, 98], [0, 104], [-900, 116]]), th = S([[985, -40], [1010, -92], [1062, -142], [1122, -160], [1142, -134], [1108, -98], [1078, -52], [1040, -18]]);
  let under = part(th, sk, w, { rim }) + part(arm, sk, w, { rim, sh: [S([[-900, 40], [0, 34], [500, 36], [900, 26], [1100, 50], [1280, 60], [1280, 200], [-900, 200]])], li: [S([[100, -70], [500, -70], [860, -46], [500, -48]])], lines: [S([[1238, 44], [1190, 36], [1140, 38]])] }) + P0(path(S([[990, -36], [1012, -66], [1050, -70], [1066, -40], [1030, -6]])), sk.f);
  // one cloth, two pieces: the seam runs down a crooked line; the gap opens from above
  const Z = [[548, -116], [580, -88], [540, -60], [572, -30], [534, 2], [574, 34], [546, 66], [580, 94], [556, 122]], gap = Z.map((_, i) => 92 * clamp(rip * 1.9 - i / 8 * 0.9) ** 1.3), wr = pl * 5;
  const L = [[-900, -150], [0, -134], [300, -124 + wr], [460, -119 + wr * 1.6], ...Z.map(([s, v], i) => [s - gap[i] * 0.55, v, 1]), [440, 122 - wr], [200, 132 - wr], [0, 140], [-900, 160]], left = S(L);
  // the rag in the claws: at first the end of the sleeve, then it falls together and hangs
  const R0 = [...Z.slice().reverse().map(([s, v], i) => [s + gap[8 - i] * 0.35 + 0, v, 1]), [680, -112 + wr], [790, -92 + wr * 2], [900, -88], [918, -40], [922, 20], [908, 92, 1], [790, 98 - wr * 2], [670, 116 - wr]], R1 = [[822, 262, 1], [806, 322, 1], [780, 284, 1], [752, 356, 1], [728, 306, 1], [704, 322, 1], [682, 376, 1], [664, 312, 1], [650, 262, 1], [676, 150], [716, -70], [790, -92], [856, -74], [880, -20], [882, 64], [868, 150], [842, 214]];
  void 0; const sw = drop * 9 * Math.sin(t * 3.1) * (1 - 0.5 * sst(0.8, 1, te)), RR = R0.map((p, i) => { const q = R1[i], u = drop, m = [lerp(p[0], q[0], u), lerp(p[1], q[1], u)]; return [m[0] + sw * clamp(m[1] / 300), m[1], p[2] ?? q[2]]; }), rag = G(RR);
  const joined = te <= 0.001, inkd = (P) => `<path d="${path(P)}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/>`, gone = slide < -1150, uL = slide, li2 = mix(c.s, E.ink, 0.45), ln = (P, z = 0.8) => taperLine(P, w * z, { a: 0.25, b: 0.6, col: li2 });
  const inL = [S([[-900, 40], [0, 44], [300, 40], [620, 52], [620, 220], [-900, 220]], uL)], tens = pl * (1 - rip);
  under += (gone ? "" : inkd(left)) + inkd(rag) + (gone ? "" : part(left, c, w, { ink: false, rim, sh: inL, li: [S([[-200, -104], [200, -96], [480, -94], [200, -74]])], art: ln(S([[500, -84], [380, -40 - 20 * pl], [220, -30]])) + ln(S([[520, 70], [360, 40 + 22 * pl], [160, 60]])) + (tens > 0.05 ? ln(S([[560, -20], [400, -8], [230, 10]]), 0.8 * tens) + ln(S([[560, 20], [430, 22], [300, 34]]), 0.7 * tens) : "") }))
    + part(rag, c, w, { ink: false, sh: [G([[540, 46], [700, 44], [930, 36], [930, 420], [540, 420]])], art: ln(G([[lerp(600, 690, drop), lerp(-60, 200, drop)], [700, lerp(-30, 60, drop)], [770, -10]])) + ln(G([[lerp(600, 760, drop), lerp(60, 250, drop)], [710, lerp(34, 90, drop)], [790, 20]])) + ln(G([[900, -60], [908, 0], [896, 76]]), 0.6) });
  if (!joined && rip < 0.98 && !gone) under += [1, 3, 5, 7].map((i) => { const g = gap[i]; if (g < 8 || g > 80) return ""; const a = S([[Z[i][0] - g * 0.55, Z[i][1]]])[0], b = G([[Z[i][0] + g * 0.35, Z[i][1] + 4]])[0]; return taperLine([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 7], b], 3, { a: 0.1, b: 0.1, col: c.f }); }).join("");
  // the black band on it, until the claw has it (then the caller draws the wolf's own `band`)
  const bp = G([[lerp(704, 742, sst(0, 0.3, te)), 0]])[0], bn = o.band ?? (te < 0.34 ? 1 : 0); if (bn) under += bandOn({ x: bp[0], y: bp[1], ang: AA, w: 226 - 2 * wr, t, side: 1, slide: 0.35 }).svg;
  // Bruno's hand round her arm at the left edge
  const hx = S([[190, 6]])[0], K = 560, H = slide < -520 ? "" : bigHand("bruno", { x: hx[0], y: hx[1], ang: -48, side: -1, k: K, pose: "cover", from: [hx[0] - 0.85 * K, hx[1] + 1.25 * K], bare: 0.7 }).svg;
  log("mama.L", S([[-300, 0]])[0].slice(0, 2), S([[930, 0]])[0].slice(0, 2), S([[1240, 10]])[0].slice(0, 2), 300); void hash; void sample; void PR;
  return { svg: under + H, under, over: H, at: { band: bp.slice(0, 2), rag: G([[790, 0]])[0].slice(0, 2), wrist: S([[930, 0]])[0].slice(0, 2), slide } };
}
