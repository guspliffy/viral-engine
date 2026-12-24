// Was it like this? (Noppera-bo): SCENES, part A (composer SA): the water and the lane: 1-5, 25, 29, 30a. 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as A from "./legend-nb-scene-a.mjs";      A.draw(shot, t, x) -> svg of the whole picture (t = BOARD seconds, x = the kit of CLIP/board.mjs)
//   One function per framing takes a plain STATE and returns the layers in order: water1(s), sleeve(s), mouth(s), fist(s), laneBack(s), laneFwd(s), handFind(s), bench(s), clappers(s). All numbers in s are seconds since the shot began or 0..1.
//   lit(svg, marks) = light and shadow ON a finished figure only: marks are drawn through the figure's own shape (alpha mask, no blur).
//   Shot 25 = shot 1: water1() with the same camera; frame 0 of both has the same numbers.
// ===================================================================
import * as NB from "./legend-nb-look.mjs";
import * as NP from "./legend-nb-plan.mjs";
import * as WA from "./legend-nb-water.mjs";
import * as ST from "./legend-nb-stall.mjs";
import * as TH from "./legend-nb-things.mjs";
import * as SK from "./folklore/cast/nb-skin.mjs";
import { haruHead } from "./folklore/cast/nb-heads.mjs";
import { act, fistStrip, handFind } from "./folklore/base/people/noppera.mjs";
const { M, E, clamp, lerp, mix, uid } = NB, V = NP.VIEWS, r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (a, b, t) => ease((t - a) / (b - a)), hump = (a, b, t) => Math.sin(Math.PI * clamp((t - a) / (b - a)));
const world = (cam, s) => `<g transform="${cam}">${s}</g>`;

// ---------------------------------------------------------------- light on a figure
// lit(figure, marks): marks = rects with a gradient or hand-cut shapes, seen only where the figure is. MUL darkens (cold shade), the lamp warms (multiply too: white cloth turns honey, ink stays ink), GLOW lifts.
export function lit(svg, marks) { if (!svg || !marks) return svg; const g = uid("ft"), m = uid("fm"); return `<g id="${g}">${svg}</g><mask id="${m}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="2000" height="2320" style="mask-type:alpha"><use href="#${g}"/></mask>` + marks.map(([paint, a, blend = "multiply"]) => (a < 0.01 ? "" : `<g mask="url(#${m})" style="mix-blend-mode:${blend}" opacity="${r2(a)}">${paint}</g>`)).join(""); }
const FULL = `x="-200" y="-200" width="2000" height="2320"`, stops = (c, L) => L.map(([o, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("");
const ball = (x, y, r, c, L = [[0, 1], [0.45, 0.8], [1, 0]], sy = 1) => { const id = uid("rg"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r1(r)}" gradientTransform="translate(${r1(x)} ${r1(y)}) scale(1 ${sy})">${stops(c, L)}</radialGradient><rect ${FULL} fill="url(#${id})"/>`; };
const run = (x0, y0, x1, y1, c, L = [[0, 1], [1, 0]]) => { const id = uid("lg"); return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(x0)}" y1="${r1(y0)}" x2="${r1(x1)}" y2="${r1(y1)}">${stops(c, L)}</linearGradient><rect ${FULL} fill="url(#${id})"/>`; };
const cut = (pts, c) => `<path d="${smooth(pts)}" fill="${c}"/>`;
const smooth = (P) => { const N = P.length; let d = `M${r1(P[0][0])} ${r1(P[0][1])}`; for (let i = 0; i < N; i++) { const a = P[(i - 1 + N) % N], b = P[i], c = P[(i + 1) % N], e = P[(i + 2) % N], q = 0.17; d += `C${r1(b[0] + (c[0] - a[0]) * q)} ${r1(b[1] + (c[1] - a[1]) * q)} ${r1(c[0] - (e[0] - b[0]) * q)} ${r1(c[1] - (e[1] - b[1]) * q)} ${r1(c[0])} ${r1(c[1])}`; } return d + "z"; };
const COLD = () => mix(M.night2, M.fog, 0.25), HONEY = "#ffca8e", HOT = "#ffb35c";
// the lit ball of the lantern once more on top of the shade (its handle stays under the fist)
const again = (id, [x, y], R) => { const c = uid("lc"); return `<clipPath id="${c}"><path d="M${r1(x - R * 1.3)} ${r1(y - R * 0.98)}h${r1(R * 2.6)}v${r1(R * 2.4)}h${r1(-R * 2.6)}z"/></clipPath><g clip-path="url(#${c})"><use href="#${id}"/></g>`; };
// colours of the film changed for one drawing only (the dye by moon .. by lantern)
function withColours(over, f) { const old = {}; for (const k in over) { old[k] = M[k]; M[k] = over[k]; } try { return f(); } finally { Object.assign(M, old); } }
const moonDye = () => ({ dyeN: mix(M.dyeN, "#44587c", 0.3), dyeNL: mix(M.dyeNL, "#8fa6cc", 0.35) });
const dyeAt = (u) => ({ dyeB: mix(M.dyeN, M.dyeB, u), dyeBD: mix(M.dyeN, M.dyeBD, u), dyeBL: mix(M.dyeNL, M.dyeBL, u) });

// ---------------------------------------------------------------- WATER1: 1 and 25
// s = { t, w (time of the set), z, at, shiro, haru (states for act), dye 0..1 (25: her hands by moon .. by lantern), lamp 0..1 (how much of the lantern is still here) }
const W1 = V.WATER1;
export function water1(s) {
  const R = W1.lantern.r, rim = { side: 1, col: E.moonRim, a: 0.7 }; let L, lc = [W1.lantern.x, W1.lantern.y]; const lid = uid("lamp");
  const A = act("shiro", "WATER1", s.t, { rim, hold: { L: ([x, y]) => { L = TH.lantern({ x, y: y + R * 1.62, r: R, hold: [x, y], lit: 1, t: s.w }); lc = L.at.c; return `<g id="${lid}">${L.svg}</g>`; } }, ...s.shiro });
  const B = withColours(s.dye === undefined ? moonDye() : dyeAt(s.dye), () => act("haru", "WATER1", s.t, { rim: { ...rim, side: -1 }, ...s.haru })), on = s.lamp ?? 1, near = clamp(1 - (lc[0] - 900) / 500) * on, h = A.at.head;
  const w = WA.water("WATER1", s.w, { lamp: { x: lc[0], y: lc[1], r: R, a: near }, wind: 0.3, fog: 0.6 });
  const dx = h.mouth[0] - 716, dy = h.mouth[1] - 742, K = (P) => P.map(([x, y]) => [x + dx, y + dy]), C = COLD();
  const manBack = [[run(420, 0, 760, 0, C), 0.75], [run(0, 1920, 0, 1380, M.night, [[0, 1], [0.5, 0.75], [1, 0]]), 0.85], [cut(K([[724, 852], [790, 836], [846, 800], [872, 812], [860, 890], [838, 960], [806, 1016], [776, 950]]), M.skinS), 0.6], [ball(lc[0], lc[1] - 20, 560, HOT, [[0, 1], [0.3, 0.8], [0.62, 0.28], [1, 0]]), 0.5 * near, "soft-light"], [ball(lc[0], lc[1], 430, HOT, [[0, 0.9], [0.35, 0.75], [0.8, 0.1], [1, 0]]), 0.32 * near, "normal"]];
  const her = [[run(-20, 0, 330, 0, C), 0.5], [run(-100, 1980, 420, 1300, C, [[0, 1], [1, 0]]), 0.5], [ball(lc[0] - 40, lc[1] + 130, 640, HONEY, [[0, 1], [0.35, 0.9], [0.6, 0.35], [0.85, 0]]), 0.75 * near]];
  return world(NP.cam(s.z ?? 1, s.at ?? [400, 880]), w.back + lit(A.back, manBack) + again(lid, lc, R) + `<g style="mix-blend-mode:multiply">${ball(lc[0], lc[1], R, "#f2a850", [[0, 0.75], [0.75, 0.6], [0.95, 0.2], [1, 0]])}</g>` + w.mid + lit(B.back, her) + A.front + B.front + w.front + L.light + w.light);
}
// the two sides of every night picture: cold on the side of the dark, honey where the lantern stands
const nightOn = (o = {}) => [[run(...(o.from ?? [0, 1920]), ...(o.to ?? [0, 1300]), o.col ?? M.night, [[0, 1], [0.5, 0.7], [1, 0]]), o.a ?? 0.8]];
const warmOn = ([x, y], R, near = 1, a = 1) => [[ball(x, y - 10, 560 * R, HOT, [[0, 1], [0.3, 0.8], [0.62, 0.28], [1, 0]]), 0.5 * near * a, "soft-light"], [ball(x, y, 430 * R, HOT, [[0, 0.9], [0.35, 0.75], [0.8, 0.1], [1, 0]]), 0.32 * near * a, "normal"]];
const honeyOn = ([x, y], R, a = 0.8) => [[ball(x, y, 640 * R, HONEY, [[0, 1], [0.4, 0.95], [0.72, 0.4], [1, 0]]), a]];
const cool = ([x, y], r) => `<g style="mix-blend-mode:multiply">${ball(x, y, r, "#f2a850", [[0, 0.75], [0.75, 0.6], [0.95, 0.2], [1, 0]])}</g>`;
// his lantern in a hand: gives act's hold function and keeps what was drawn { L, c, id }
const carried = (r, w, o = {}) => { const q = { id: uid("lamp"), c: [0, 0], L: null }; q.hold = ([x, y]) => { q.L = TH.lantern({ x, y: y + r * 1.62, r, hold: [x, y], lit: 1, t: w, ...o }); q.c = q.L.at.c; q.svg = `<g id="${q.id}">${q.L.svg}</g>`; return q.svg; }; return q; };

// ---------------------------------------------------------------- SLEEVE: 2 and 4a
// s = { t, w, z, d (camera shake), swing, shiro, haru, burst: seconds since the first thread burst (4a) }
export function sleeve(s) {
  const R = V.SLEEVE.lantern.r, q = carried(R, s.w, { swing: s.swing ?? 0 }), rim = { col: E.moonRim, a: 0.7 };
  const A = act("shiro", "SLEEVE", s.t, { rim: { ...rim, side: 1 }, hold: { R: q.hold }, ...s.shiro }), B = act("haru", "SLEEVE", s.t, { rim: { ...rim, side: -1 }, ...s.haru }), C = COLD();
  const w = WA.water("SLEEVE", s.w, { lamp: { x: q.c[0], y: q.c[1], r: R, a: 1 }, wind: 0.5, fog: 0.6 });
  const man = [...nightOn({ to: [0, 1420] }), [run(480, 0, 760, 0, C), 0.4], ...warmOn(q.c, 1)], her = [[run(-40, 0, 260, 0, C), 0.55], [run(0, 1960, 0, 1300, C), 0.4], ...honeyOn([q.c[0] - 120, q.c[1]], 0.85, 0.55)];
  return world(NP.cam(s.z ?? 1, s.at ?? [540, 1050], s.d ?? [0, 0], s.rot ?? 0), w.back + lit(A.back, man) + again(q.id, q.c, R) + cool(q.c, R) + w.mid + lit(B.back, her) + A.front + B.front + (s.burst > 0 ? threads(s.burst, V.SLEEVE.grip) : "") + w.front + q.L.light + w.light);
}
// threads and small rags that jump out of the seam: each with its own start, arc and fall
function threads(u, g) { let d = "", e = "", h = ""; for (let i = 0; i < 22; i++) { const H = (n) => NB.hash(i * 7.3 + n), t0 = i < 7 ? H(1) * 0.3 : 0.3 + 0.06 * H(1), v = u - t0; if (v <= 0 || v > 0.75) continue; const a = (-168 + 156 * H(2)) * Math.PI / 180, sp = 700 + 1100 * H(3), x = g.x + 40 + 90 * (H(4) - 0.5) + Math.cos(a) * sp * v, y = g.y + 60 * (H(5) - 0.5) + Math.sin(a) * sp * v + 1500 * v * v, l = (26 + 46 * H(6)) * (1 - 0.5 * v), r = a + v * (9 * H(7) - 4), c = Math.cos(r), n = Math.sin(r), b = 10 * (H(8) - 0.5) * 2; const p = `M${r1(x - c * l / 2)} ${r1(y - n * l / 2)}Q${r1(x - n * b)} ${r1(y + c * b)} ${r1(x + c * l / 2)} ${r1(y + n * l / 2)}`; if (i % 4 === 0) { const z = 12 + 12 * H(9); h += `M${r1(x + c * z)} ${r1(y + n * z)}L${r1(x - n * z * 0.6)} ${r1(y + c * z * 0.6)}L${r1(x - c * z)} ${r1(y - n * z)}L${r1(x + n * z * 0.5)} ${r1(y - c * z * 0.8)}z`; } else { d += p; e += p; } } return `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="5.6" stroke-linecap="round"/><path d="${e}" fill="none" stroke="${M.ochreL}" stroke-width="3.6" stroke-linecap="round"/><path d="${h}" fill="${M.ochre}" stroke="${E.ink}" stroke-width="4" stroke-linejoin="round"/>`; }

// ---------------------------------------------------------------- MOUTH: 3a, 3b
// s = { t, w, z, at, d, cry 0..1 (her voice), open 0..1 (how far the mouth has come), dx, dy, under }
export function mouth(s) {
  const H = V.MOUTH.heads.haru, k = H.k, q = { x: H.x + (s.dx ?? 0), y: H.y + (s.dy ?? 0) }, u = s.under ?? 0.8, w = WA.water("MOUTH", s.w, { wind: 0.4, fog: 0.6 });
  const h = haruHead({ ...H, ...q, yaw: H.yaw + (s.yaw ?? 0), roll: s.roll ?? 0, pitch: s.pitch ?? 0, t: s.t + 0.6, rim: { side: -1, col: E.moonRim, a: 0.7 }, owner: "haru", past: s.past });
  const skin = SK.haruSkin({ at: h.at, k, yaw: H.yaw + (s.yaw ?? 0), t: s.t + 0.6, mouth: s.open, talk: s.cry, under: u, clip: h.faceD, seed: 3 }), C = COLD();
  const body = lit(h.back + h.withSkin(skin), [[run(0, 330 + (s.dy ?? 0), 0, 900 + (s.dy ?? 0), C, [[0, 1], [0.5, 0.45], [1, 0]]), 0.62], [run(-60, 0, 330, 0, M.night2), 0.4], [run(1140, 0, 800, 0, M.night2), 0.34], [ball(560, 1960, 900, HOT, [[0, 1], [0.4, 0.75], [0.75, 0.2], [1, 0]]), 0.62 * u, "soft-light"], [ball(560, 1900, 620, HOT, [[0, 0.9], [0.5, 0.45], [1, 0]]), 0.3 * u, "normal"]]);
  return world(NP.cam(s.z ?? 1, s.at ?? [540, 1240], s.d ?? [0, 0]), w.back + w.mid + body + w.front + w.light) + TH.halo(560, 1990, 760, 330, HOT, 0.42 * u * TH.flick(s.w, 4));
}
// ---------------------------------------------------------------- FIST: 4b
export function fist(s) {
  const q = carried(27, s.w, { swing: 17 * Math.sin(s.t * 11.5) }), H = V.FIST.heads.shiro, A = act("shiro", "FIST", s.t, { hold: { R: q.hold }, ...s.shiro }), w = WA.water("FIST", s.w, { lamp: { x: q.c[0], y: q.c[1], r: 26, a: 0.9 }, wind: 0.6, fog: 0.7 });
  const F = fistStrip({ t: s.t, ...s.fist }), z = s.far ?? 1, far = `translate(${r1(600 * (1 - z))} ${r1(1080 * (1 - z))}) scale(${r2(z)})`;
  void H; return world(NP.cam(s.z ?? 1, [400, 1080]), w.back + `<g transform="${far}">${A.back}${A.front}${q.L.light}</g>` + w.mid + `<g opacity="${r2(s.fog ?? 0)}">${WA.fogBank(s.w, 1190, 330, 5, M.fogL, 0.75, -20, 130)}</g>` + w.front + w.light + lit(F.svg, [[run(0, 1700, 0, 1080, M.night, [[0, 1], [1, 0]]), 0.45], [run(120, 0, 420, 0, M.night), 0.28], [ball(790, 1080, 420, HOT, [[0, 1], [0.5, 0.5], [1, 0]]), 0.5, "soft-light"]]));
}
// ---------------------------------------------------------------- the lane: 5a, 5b
export function laneBack(s) {
  const q = carried(62, s.w, { swing: 15 * Math.sin(s.t * 11.2 + 0.6) }), l = ST.stall("LANEBACK", s.w, { lamp: 1 }), H = act("haru", "LANEBACK", s.t, { mouth: 0.1, ...s.haru }), A = act("shiro", "LANEBACK", s.t, { rim: { side: -1, col: E.moonRim, a: 0.7 }, hold: { R: q.hold }, ...s.shiro });
  const g = V.LANEBACK.heads.haru;
  return world(NP.cam(s.z ?? 1, [430, 900]), l.back + TH.halo(g.x, g.y + 90, 190, 330, M.fogL, 0.5) + H.back + H.front + WA.fogBank(s.w, 1090, 210, 5, M.fogL, 0.5, -14, 110) + l.mid + lit(A.back, [[run(0, 1920, 0, 1250, M.night), 0.6], [run(1000, 0, 700, 0, M.night2), 0.45], ...warmOn(q.c, 0.75)]) + again(q.id, q.c, 62) + A.front + l.front + q.L.light + l.light);
}
export function laneFwd(s) {
  const q = carried(40, s.w, { swing: 16 * Math.sin(s.t * 11.6) }), l = ST.stall("LANEFWD", s.w, { lamp: 1 }), A = act("shiro", "LANEFWD", s.t, { rim: { side: 1, col: E.lampRim, a: 0.9 }, hold: { R: q.hold }, ...s.shiro }), c = TH.chime({ ...l.at.chime, r: 27, t: s.w, ...TH.ringing(s.t, s.hits, 0.6), lit: 1 }), ch = l.at.chime;
  const tw = s.glint ?? 0, star = tw > 0.02 ? `<path d="M0-46L6-6 46 0 6 6 0 46-6 6-46 0-6-6z" fill="${E.white}" opacity="${r2(tw)}" transform="translate(${r1(ch.x + 5)} ${r1(ch.y + 58)}) rotate(${r1(s.t * 40)}) scale(${r2(0.5 + 0.6 * tw)})"/>` : "";
  return world(NP.cam(s.z ?? 1, [590, 960]), l.back + c.svg + star + l.mid + lit(A.back, [[run(280, 0, 470, 0, M.night), 0.62], [run(0, 1900, 0, 1250, M.night), 0.5], [run(560, 0, 380, 0, HOT, [[0, 1], [1, 0]]), 0.22, "soft-light"]]) + A.front + l.front + c.light + q.L.light + l.light);
}
// ---------------------------------------------------------------- HANDFIND, BENCH: 29a, 29b
export function handfind(s) { const w = WA.water("HANDFIND", s.w, { rings: s.rings }), h = handFind({ t: s.t, T: s.T }), C = COLD(); return world(NP.cam(s.z ?? 1, s.at ?? [590, 1010], s.d ?? [0, 0]), w.back + w.mid + lit(h.svg, [[run(1080, 500, 560, 760, C), 0.62], [run(0, 1800, 0, 1300, C), 0.5]]) + w.front + w.light); }
export function bench(s) {
  const w = WA.water("BENCH", s.w, { rings: s.rings }), rim = { col: E.moonRim, a: 0.75 }, L = TH.lantern({ ...V.BENCH.lantern, float: true, lit: 0, turn: s.turn, t: s.w }), C = COLD();
  const A = act("shiro", "BENCH", s.t, { rim: { ...rim, side: 1 }, ...s.shiro }), B = act("haru", "BENCH", s.t, { rim: { ...rim, side: -1 }, ...s.haru });
  const man = [[run(0, 1560, 0, 1080, C), 0.6], [run(520, 0, 760, 0, C, [[0, 1], [1, 0]]), 0.35]], her = [[run(620, 0, 300, 0, C), 0.4], [run(0, 1560, 0, 1000, C), 0.5]];
  return world(NP.cam(s.z ?? 1, [575, 1000]), w.back + lit(A.back, man) + w.mid + lit(B.back, her) + lit(A.front, [[run(0, 1560, 0, 1080, C), 0.35]]) + B.front + w.front + L.svg + w.light);
}
// ---------------------------------------------------------------- CLAPPERS: 30a
// two blocks of hard wood on a red cord. x, y = the knot, a = the angle of the pair, gap = how far they stand apart
function clappersOf(x, y, a, gap, k = 1) { const blk = (g) => { const c = Math.cos((a + g * gap) * Math.PI / 180), s = Math.sin((a + g * gap) * Math.PI / 180), T = (u, v) => [r1(x + (u * c - v * s) * k), r1(y + (u * s + v * c) * k)], P = [[44, -17], [196, -21], [203, -14], [204, 15], [197, 21], [46, 17]].map(([u, v]) => T(u, v + g * 15)), L = (Q) => Q.map((p, i) => (i ? "L" : "M") + p.join(" ")).join(""); return `<path d="M${r1(x)} ${r1(y)}Q${T(26, g * 34).join(" ")} ${T(58, g * 15).join(" ")}" fill="none" stroke="${E.ink}" stroke-width="13" stroke-linecap="round"/><path d="M${r1(x)} ${r1(y)}Q${T(26, g * 34).join(" ")} ${T(58, g * 15).join(" ")}" fill="none" stroke="${M.cord}" stroke-width="7" stroke-linecap="round"/><path d="${L(P)}z" fill="${M.clap}" stroke="${E.ink}" stroke-width="7" stroke-linejoin="round"/><path d="${L([[52, 4], [198, 6], [198, 17], [52, 13]].map(([u, v]) => T(u, v + g * 15)))}z" fill="${M.clapD}"/><path d="${L([[70, -9], [120, -11], [182, -12]].map(([u, v]) => T(u, v + g * 15)))}" fill="none" stroke="${M.paperL}" stroke-width="4" opacity=".7"/>`; }; return blk(-1) + blk(1); }
export function clappers(s) {
  const R = V.CLAPPERS.lantern.r, q = carried(R, s.w, { swing: s.swing ?? 0 }), rim = { side: -1, col: E.lampRim, a: 0.95 }, C = COLD();
  const G = act("guard", "CLAPPERS", s.t, { hold: { R: q.hold }, under: 0.35, rim, ...s.guard }), H = act("haru", "CLAPPERS", s.t, { rim, ...s.haru }), A = act("shiro", "CLAPPERS", s.t, { rim, ...s.shiro });
  const w = WA.water("CLAPPERS", s.w, { lamp: { x: q.c[0], y: q.c[1], r: R, a: 1 } }), hand = G.at.handL, f = s.fall ?? -1, u = clamp(f / 0.45), b = f > 0.45 ? Math.abs(Math.sin((f - 0.45) * 13)) * Math.exp(-(f - 0.45) * 7) : 0;
  const c = f <= 0 ? clappersOf(hand[0] - 2, hand[1] + 18, 96 + 6 * Math.sin(s.t * 5), 5 + 5 * Math.abs(Math.sin(s.t * 4)), 0.95) : clappersOf(lerp(s.from[0], 512, u), lerp(s.from[1], 1700, u * u) - 50 * b, 96 + 64 * u - 12 * b, 6 + 22 * hump(0, 0.45, f) + (f > 0.45 ? 9 + 6 * b : 0), 0.95);
  const back = [[run(0, 1960, 0, 1350, C), 0.65], [run(1100, 0, 420, 0, C), 0.55], ...honeyOn(q.c, 0.6, 0.6)];
  return { hand, svg: world(NP.cam(s.z ?? 1, [600, 830], s.d ?? [0, 0]), w.back + lit(G.back, [[run(1120, 0, 640, 0, C), 0.62], [run(0, 1700, 0, 1100, C), 0.5], ...warmOn(q.c, 1.1, 1, 0.8)]) + again(q.id, q.c, R) + cool(q.c, R) + (f <= 0 ? c : "") + w.mid + G.front + lit(H.back, back) + lit(A.back, back) + H.front + A.front + (f > 0 ? c : "") + w.front + q.L.light + w.light) };
}

// ================================================================== the shots
const shake = (u, a) => (u < 0 || u > 0.4 ? [0, 0] : [a * Math.exp(-u * 9) * Math.sin(u * 71), a * 0.7 * Math.exp(-u * 9) * Math.cos(u * 83)]);
// her cry = the voice of L25 (the same recording, muffled): loudness of its two beats, t0 = the second it starts
const cryOf = (x, t0) => (now) => { const u = now - t0; return u < 0 || u > 1.35 ? 0 : x.talk("L25", x.LINE.L25.at + u); };
const beat = (x, t0, now) => { const u = now - t0; return Math.max(hump(-0.05, 0.55, u), hump(0.72, 1.32, u)); };
const SHOTS = {
  1: (t, x) => water1({ t, w: t + 1, z: 1 + 0.05 * ease(t / 2.4), at: [385, 880], shiro: { T: { back: 1.5 }, blink: 0, expr: { from: "search", to: "frightened", u: seg(1.42, 1.75, t) } } }),
  2: (t, x) => { const g = x.cues.grab - x.t0, P = [0.72, 1.08]; return sleeve({ t, w: t + 4, z: 1.02 + 0.03 * x.u, d: shake(t - g, 13), swing: 7 * Math.sin(t * 6) * Math.exp(-t * 0.6) - 9 * P.reduce((m, p) => m + hump(p, p + 0.36, t), 0), shiro: { T: { stumble: 0, grab: g, pull: P }, talk: x.talk("L02", x.now) }, haru: { T: { out: g - 0.2, close: g }, mouth: 0.62 + 0.16 * Math.sin(t * 5) } }); },
  "3a": (t, x) => { const c = Math.max(cryOf(x, x.cues.cry[0])(x.now), 0), b = beat(x, x.cues.cry[0], x.now); return mouth({ t, w: t + 7, z: 1 + 0.045 * ease(x.u), at: [540, 1240], open: 0.35 + 0.65 * seg(0, 0.18, t) * (0.72 + 0.28 * b), cry: 0.2 + 0.8 * Math.max(c, 0.75 * b), roll: 2.2 * Math.sin(t * 2.3), yaw: 3 * Math.sin(t * 1.7), dy: -26 * b + 6 * Math.sin(t * 9) * b, under: 0.85 }); },
  "3b": (t, x) => { const c = cryOf(x, x.cues.cry[1])(x.now), b = beat(x, x.cues.cry[1], x.now), pre = seg(0, 0.8, t) * (1 - seg(x.cues.cry[1] - x.t0 - 0.12, x.cues.cry[1] - x.t0, t)); return mouth({ t: t + 1.7, w: t + 8.7, z: 1.35 + 0.08 * ease(x.u), at: [540, 1330], open: 0.62 - 0.18 * pre + 0.38 * b, cry: 0.18 + 0.1 * Math.sin(t * 7) * (1 - b) + 0.82 * Math.max(c, 0.75 * b), roll: -1.5 + 2 * Math.sin((t + 1.7) * 2.3), yaw: 3 * Math.sin((t + 1.7) * 1.7), dy: -30 * b + 7 * Math.sin(t * 9) * b, under: 0.95 }); },
  "4a": (t, x) => { const rip = x.cues.rip - x.t0, u = t - rip, pull = seg(0, rip, t); return sleeve({ t, w: t + 10, z: 1.05 + 0.05 * pull, at: [500, 1120], rot: 1.6 * pull * (u < 0 ? 1 : Math.exp(-u * 12)), d: u < 0 ? [2.5 * pull * Math.sin(t * 77), 2 * pull * Math.cos(t * 91)] : shake(u, 20), burst: u + 0.3, swing: -14 * pull + (u > 0 ? 40 * u : 0), shiro: { do: "tear", T: { rip }, dx: 46 * pull, dy: 16 * pull }, haru: { do: "tear", T: { rip }, mouth: 0.6 } }); },
  "4b": (t, x) => fist({ t, w: t + 12, z: 1 + 0.03 * x.u, far: 1.12 - 0.42 * ease(x.u) , fog: 0.55 * ease(x.u), fist: { tight: seg(0.15, 0.8, t), sink: 46 * ease(x.u) } }),
  "5a": (t, x) => laneBack({ t, w: t + 1, z: 1 + 0.04 * x.u, haru: { k: 80 + 16 * t, dy: 10 * t } }),
  "5b": (t, x) => { const h = x.cues.chime5 - x.t0; return laneFwd({ t, w: t + 3, z: 1 + 0.07 * ease(x.u), hits: [[h, 1], [h + 0.62, 0.6]], glint: hump(h, h + 0.3, t) + 0.7 * hump(h + 0.62, h + 0.86, t), shiro: { k: 200 - 60 * x.u, x: lerp(360, 440, x.u), y: lerp(1030, 1000, x.u) } }); },
  25: (t, x) => { const c = (n) => x.cues[n] - x.t0, tear = c("tearsAway"), rf = c("realFace"), cl = c("skinCloses"), real = (0.6 + 0.06 * seg(rf, cl, t)) * seg(rf - 0.24, rf + 0.06, t) * (1 - seg(cl, cl + 0.25, t)), T = { hold: 0.3, grab: 0.42, tear, go: tear + 0.16, loose: tear };
    const cry = cl + 0.15 < t ? 0.35 + 0.65 * Math.abs(Math.sin((t - cl - 0.15) * 5.2)) : 0, after = seg(cl + 0.05, cl + 0.3, t);
    return water1({ t, w: t + 1, z: 1 + 0.05 * seg(rf - 0.5, cl, t), at: [420, 850], dye: 0.72 + 0.28 * seg(0, 0.6, t) - 0.5 * seg(tear + 0.3, tear + 0.75, t), lamp: 1,
      shiro: { do: "held", T, ...(t > rf - 0.4 && t < tear + 0.5 ? { blink: 0 } : {}) }, haru: { do: "hold", T, mouth: lerp(0.72 * (1 - 0.8 * seg(0.5, 1, t)), 1, after), talk: Math.max(x.talk("L25", x.now) * (1 - after), cry), real, look: [0.35, -0.1] } }); },
  "29a": (t, x) => { const c = (n) => x.cues[n] - x.t0, a = c("touch"); return handfind({ t, w: t + 3, z: 1.3 + 0.06 * x.u, at: [640, 1010], T: { come: a - 0.42, there: a + 0.1, slide: c("slide"), held: c("slide") + 0.42 } }); },
  "29b": (t, x) => bench({ t, w: t + 6, z: 1 + 0.045 * ease(x.u), turn: t * 9, rings: [{ x: 860, y: 1700, t: 6.7 }], shiro: { T: { close: 0.25, sink: 0.75 } }, haru: { T: { sink: 0.75 } } }),
  "30a": (t, x) => { const f = x.cues.clapFall - x.t0, st = (tt, extra = {}) => ({ t: tt, w: tt + 12, guard: { T: { fall: f } }, ...extra }); return clappers(st(t, { from: [530, 1336], fall: t - f, z: 1 + 0.03 * x.u, swing: 9 * Math.sin(t * 3.4 + 1) * Math.exp(-t * 0.7) + 12 * Math.sin((t - f) * 9) * (t > f ? Math.exp(-(t - f) * 3) : 0) })).svg; },
};
export function draw(shot, time, x) { return SHOTS[shot](time - x.t0, { ...x, now: time }); }
