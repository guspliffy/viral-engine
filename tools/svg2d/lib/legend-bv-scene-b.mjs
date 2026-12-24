// What time is it?: THE SCENES INSIDE (composer SB, 24 Dec 2026): shots 10, 11, 14-20, 22-26, 28, 28b, 29. Slice: storyboards/series/legend/black-volga/s2.mjs.
//   draw(shot, t, x) -> svg       t = board seconds, x = the board's kit (t0, cues, talk, word, LINE). Pure: every state is keyed on t.
//   hits(x) -> { name: seconds }  everything that makes a sound in these pictures, from the same constants as the drawing.
// One frame = one cam() group: set, him, people, light. HE moves through DR.step (small even steps), people through ease + chain.
import * as BV from "./legend-bv-look.mjs";
import * as BP from "./legend-bv-plan.mjs";
import * as DR from "./folklore/cast/bv-driver.mjs";
import { watch } from "./legend-bv-clock.mjs";
import { kitchen, hall } from "./legend-bv-home.mjs";
import { stairs, inWin } from "./legend-bv-yard.mjs";
import { carSide } from "./legend-bv-car.mjs";
import { place, group, wristArm, twoHands } from "./folklore/cast/bv-people.mjs";
import { snow } from "./folklore/elements/weather.mjs";
const { M, E, clamp, lerp, mix, hash } = BV, V = BP.VIEWS, r1 = (v) => Math.round(v * 10) / 10;
const seg = (a, b, t) => clamp((t - a) / (b - a)), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, es = (a, b, t) => sm(seg(a, b, t));
const pop = (a, d, t) => { const u = clamp((t - a) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 3) * Math.cos(u * 4.2); };   // quick, one small overshoot
const G = (z, p, d, s, rot = 0) => `<g transform="${BP.cam(z, p, d, rot)}">${s}</g>`;
const move = (dx, dy, s) => `<g transform="translate(${r1(dx)} ${r1(dy)})">${s}</g>`;
const path = (d, f, o = 1, x = "") => `<path d="${d}" fill="${f}"${o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : ""}${x}/>`, MUL = ' style="mix-blend-mode:multiply"', SCR = ' style="mix-blend-mode:screen"';
const clipTo = (d, s) => { const id = BV.uid("sb"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
// a hand-cut shadow under somebody or on the wall behind them
const shade = (x, y, rx, ry, a = 0.4, seed = 1, col = M.wallD) => path(BV.smoothPath(Array.from({ length: 12 }, (_, i) => { const b = i / 12 * Math.PI * 2, q = 1 + (hash(seed * 9.1 + i * 2.3) - 0.5) * 0.16; return [x + Math.cos(b) * rx * q, y + Math.sin(b) * ry * q]; })), col, a, MUL);
const jit = (t, a, s = 0) => [a * (Math.sin(t * 61 + s) * 0.6 + Math.sin(t * 43 + s * 2) * 0.4), a * (Math.sin(t * 53 + 1 + s) * 0.6 + Math.sin(t * 71 + s) * 0.4)];   // trembling hands
const clk = ([h, m, s], dt = 0) => { let q = s + dt; const c = Math.floor(q / 60); return [h, m + c, q - 60 * c]; };
const LAG = 0.45;   // the wall clock ticks this much after her watch (the mix does the same: wallOffset); 17 has its own beat, 29 only this one clock
const own = (shot, t0, t, k = "watch") => clk(BP.TIME[shot][k], t - t0 - (k === "wall" && shot < 23 ? LAG : 0));
// her watch on somebody's drawn arm
const onArm = (at, tm, r, o = {}) => watch(tm[0], tm[1], tm[2], { x: at.watch[0], y: at.watch[1], r, rot: at.watchRot, len: at.armW * 0.62, curl: 1, ...o });
// the print his fingertip left in the ice (upper left of the glass), 2 .. 20
function icePrint(x, y, r, rot = 0) {
  const a0 = (rot - 132) * Math.PI / 180, cx = x + Math.cos(a0) * r * 0.5, cy = y + Math.sin(a0) * r * 0.5, w = Math.max(1.6, r * 0.03); let d = "", b = "";
  for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + hash(i) * 0.4, l = r * (0.22 + 0.17 * hash(i * 3 + 1)), p = [cx + Math.cos(a) * r * 0.1, cy + Math.sin(a) * r * 0.12], q = [cx + Math.cos(a) * l, cy + Math.sin(a) * l], m = [lerp(p[0], q[0], 0.6), lerp(p[1], q[1], 0.6)]; d += `M${p.map(r1)}L${q.map(r1)}`; for (const s of [-0.7, 0.7]) b += `M${m.map(r1)}L${r1(m[0] + Math.cos(a + s) * l * 0.28)},${r1(m[1] + Math.sin(a + s) * l * 0.28)}`; }
  const pad = BV.smoothPath(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2, q = 1 + (hash(i * 5) - 0.5) * 0.14, u = Math.cos(a) * r * 0.23 * q, v = Math.sin(a) * r * 0.16 * q, c = Math.cos(0.7), s = Math.sin(0.7); return [cx + u * c - v * s, cy + u * s + v * c]; }));
  return clipTo(`M${r1(x - r * 0.8)},${r1(y)}a${r1(r * 0.8)},${r1(r * 0.8)} 0 1 0 ${r1(r * 1.6)},0a${r1(r * 0.8)},${r1(r * 0.8)} 0 1 0 ${r1(-r * 1.6)},0Z`, path(pad, E.iceL, 0.85) + `<path d="${d}" fill="none" stroke="${E.iceD}" stroke-width="${r1(w * 1.7)}" stroke-linecap="round"/><path d="${d}${b}" fill="none" stroke="${E.iceL}" stroke-width="${r1(w)}" stroke-linecap="round"/>`);
}
const SHC = () => mix(M.wallD, BV.INK, 0.5);
const dark = (a, c = M.hole) => (a > 0.005 ? `<rect x="-200" y="-200" width="1480" height="2320" fill="${c}" opacity="${r1(a * 100) / 100}"/>` : "");

const S = {
  // ------------------------------------------------ 10 KITCHEN: the headlights come in; grandpa sees the print and lifts his eyes
  10(t, x) {
    const C = x.cues, u = t - x.t0, bm = pop(C.beam, 0.34, t), sl = sm((t - C.beam) / 2), L = V.KITCHEN.light, patch = { x0: L.x0 - 34 * (1 - sl), x1: L.x1 - 34 * (1 - sl), y0: L.y0 + 16 * (1 - sl), y1: L.y1 + 16 * (1 - sl) };
    const eat = 1 - es(C.beam + 0.05, C.beam + 0.3, t), sp = (ph) => 16 * eat * Math.max(0, Math.sin(t * 5 + ph)), up = es(24.95, 25.2, t), hd = es(25.03, 25.45, t), fl = es(25.3, 25.65, t), k = kitchen("KITCHEN", t, { beam: clamp(bm), patch });
    const g = group("KITCHEN", u + 1, {
      father: { look: [lerp(0.1, 0.95, es(24.5, 24.62, t)) - 0.0 * fl, lerp(0.7, lerp(-0.5, 0.1, fl), es(24.5, 24.62, t))], headYaw: lerp(0, 14, es(24.6, 24.95, t)), headPitch: lerp(12, 0, es(24.55, 24.9, t)), grips: { L: [345, 1392], R: [185, 1404 - sp(0)] } },
      tomek: { look: [lerp(0, lerp(0.8, 1, fl), es(24.45, 24.55, t)), lerp(0.7, lerp(-0.7, -0.1, fl), es(24.45, 24.55, t))], headPitch: lerp(10, lerp(-6, 0, fl), es(24.5, 24.85, t)), headYaw: 14 * es(24.5, 24.9, t), grips: { L: [535, 1366], R: [415, 1372 - sp(2.4)] } },
      grandpa: { grips: { L: [852, 1392], R: [630, 1384] }, look: [lerp(0.75, 0.95, up), lerp(0.95, -0.75, up)], headPitch: lerp(12, -5, hd), headYaw: lerp(0, 16, hd), headRoll: lerp(4, 0, hd), talk: x.talk("L10", t), expr: { from: "calm", to: "know", u: es(24.55, 24.85, t) } },
      lena: { headYaw: 8 * Math.sin(u * 0.9), flat: { L: (p) => ({ elbow: [p.shoulders.L[0] - 8, 1330], wrist: [744, 1440], bare: 1.36, watch: 0.3, dir: 118, side: 1, pose: "relax" }) } },
    }), a = g.at.lena, w = a.watch;
    const spoon = (h, tip) => `<path d="M${h.map(r1)}L${tip.map(r1)}" stroke="${BV.INK}" stroke-width="15" stroke-linecap="round"/><path d="M${h.map(r1)}L${tip.map(r1)}" stroke="${M.steelL}" stroke-width="7" stroke-linecap="round"/>`, hf = g.at.father.hands.R, ht = g.at.tomek.hands.R;
    return G(1.1 + 0.07 * sm(x.u), [760, 1230], [-34, 0], k.back + shade(470, 1190, 470, 190, 0.3, 2) + g.back + k.front + spoon(hf, [hf[0] + 44, hf[1] - 30]) + spoon(ht, [ht[0] - 40, ht[1] - 34]) + g.hands + shade(712, 1520, 58, 62, 0.3, 21) + g.front + onArm(a, own(10, x.t0, t), 40) + icePrint(w[0], w[1], 40, a.watchRot) + k.light);
  },
  // ------------------------------------------------ 11 TELL: the shadow hand opens over them and closes
  11(t, x) {
    const C = x.cues, on = C.shadowOpens, cl = DR.step(seg(29.95, 31.25, t), 9), fall = lerp(-300, 0, DR.step(seg(on - 0.45, on + 0.2, t), 6));
    const patch = { x0: 150, x1: 940, y0: 390, y1: 1010 }, k = kitchen("TELL", t, { beam: 1, patch });
    const open = [3, 2, 1, 0, 4].map((o) => lerp(0.1, 1, DR.step(DR.each(clamp((t - on) / 1.2), o, 5, 0.4), 5))).map((v) => v * (1 - 0.36 * cl)), H = { x: 0, y: 0, L: 640 + 90 * cl, ang: 90 + 2 * Math.sin(t * 0.7), side: -1, open }, hx = 545 + 6 * Math.sin(t * 0.8), hy = 372 + fall + 70 * cl;
    const sh = t > on - 0.45 ? `<g transform="translate(${r1(hx)} ${r1(hy)}) scale(${r1(100 * lerp(1.5, 1.3, cl)) / 100} 1)" stroke="${SHC()}" stroke-width="${r1(26 + 10 * cl)}" stroke-linejoin="round">${DR.shadowHand({ ...H, col: SHC() })}</g>` : "", g = group("TELL", t - x.t0 + 1, {
      grandpa: { talk: x.talk("L11", t), shake: es(26.5, 26.7, t) * (1 - es(27.9, 28.2, t)) * 0.8 + 0.7 * es(28.7, 28.9, t) * (1 - es(29.5, 29.8, t)), headPitch: 5 * es(28.35, 28.65, t) - 4 * es(30.1, 30.4, t), look: [0.8, 0.05] },
      lena: { look: [-0.8, -0.05 - 0.15 * es(28.3, 28.6, t)], expr: { from: "listen", to: "stare", u: 0.6 * es(28.7, 29.2, t) }, headPitch: 5 * Math.sin(Math.PI * seg(29.45, 29.95, t)) } });
    const grow = es(on - 0.2, on + 1.2, t);
    return G(1.0 + 0.085 * sm(x.u), [540, 800], [0, 12 * x.u], k.back + path(k.at.beam.d, M.wall, 0) + `<g opacity="${r1(100 * (0.3 + 0.22 * cl)) / 100}">${sh}</g>` + clipTo(k.at.beam.d, `<g opacity=".86">${sh}</g>`) + shade(540, 1560, 560, 470, 0.3, 4) + g.svg + dark(0.1 * grow * (0.4 + 0.6 * cl)) + k.front + k.light) ;
  },
  // ------------------------------------------------ 14 HALL: father drives the cupboard before the door; the car's light goes out
  14(t, x) {
    const C = x.cues, t0 = x.t0, u = seg(t0 - 0.55, C.pushDone, t), sl = clamp(0.92 * (1 - u) - 0.028 * Math.sin(u * Math.PI * 6)) * (t < C.pushDone ? 1 : 0), off = es(C.lightsOut, C.lightsOut + 0.1, t), lift = pop(C.lightsOut + 0.12, 0.4, t), bump = Math.exp(-Math.max(0, t - C.pushDone) * 9) * (t >= C.pushDone ? 1 : 0), after = es(C.pushDone + 0.2, C.pushDone + 0.6, t);
    const h = hall("HALL", t, { slide: sl, shine: 1 - off, wall: own(14, t0, t, "wall") }), see = es(39.5, 39.9, t), g = group("HALL", t - t0 + 0.4, { father: { slide: sl, steps: true, headPitch: -10 * after - 10 * lift, expr: { from: "strain", to: "scared", u: lift }, look: [0.6, -0.3 - 0.6 * after] }, lena: { headPitch: -8 * see - 9 * lift, headYaw: 6 * see, x: 885 }, tomek: { headPitch: -6 * see - 14 * lift, headYaw: -8 * see }, grandpa: { headPitch: -6 * see - 9 * lift } });
    return G(1.02 + 0.045 * sm(x.u), [555, 700], [0, 4 * bump], h.back + h.mid + shade(560 - 445 * sl, 1448, 280, 34, 0.55, 3) + h.front + shade(130 - 445 * sl, 1700, 250, 60, 0.4, 5) + g.back + shade(880, 1850, 330, 80, 0.45, 6) + g.front + dark(0.16 * off, M.sky) + h.light);
  },
  // ------------------------------------------------ 15 STAIRS: the light climbs
  15(t, x) {
    const u = seg(x.t0 - 0.12, x.t1 + 0.06, t), lift = 0.04 + 0.96 * (u + 0.012 * Math.sin(u * Math.PI * 14)), s = stairs("STAIRS", t, { lift, wide: true }), y = s.at.lift.y + 236, br = 2.2 * DR.step(0.5 + 0.5 * Math.sin(t * 2.2), 4);
    // what stands in it: a man far too long for the cabin. Shoulders from wall to wall, the head laid on its side against the roof, the jaw one long straight line down to the chest
    const P = (px, py) => `${r1(540 + px)},${r1(y + py)}`, hx = 73 - br * 0.6, hy = -314, ha = 25 * Math.PI / 180, Q = (px, py) => P(hx + px * Math.cos(ha) - py * Math.sin(ha), hy + px * Math.sin(ha) + py * Math.cos(ha));   // Q: down the long head from the crown
    const pts = (L) => L.map(([px, py]) => Q(px, py).split(",").map(Number)), head = BV.smoothPath([[0, -3], [-26, 4], [-42, 24], [-46, 50], [-42, 78], [-36, 112], [-31, 150], [-27, 230], [27, 230], [31, 150], [36, 112], [42, 78], [46, 50], [42, 24], [26, 4]].map(([a, b]) => pts([[a, b]])[0])), ear = [-1, 1].map((g) => BV.smoothPath(pts([[40 * g, 50], [53 * g, 45], [58 * g, 56], [53 * g, 74], [38 * g, 84]]))).join("");
    const coat = `M${P(-140, -60)}V${r1(y - 150 - br)}C${P(-134, -176 - br)} ${P(-116, -190 - br)} ${P(-94, -187 - br)}C${P(-72, -184 - br)} ${P(-62, -170)} ${P(-48, -156)}L${P(6, -148)}C${P(34, -152)} ${P(52, -172 - br)} ${P(80, -178 - br)}C${P(108, -182 - br)} ${P(130, -166 - br)} ${P(140, -142 - br)}V${r1(y - 60)}Z`;
    const man = clipTo(s.at.panes, `<path d="${coat}" fill="${M.hole}"/><path d="${head}" fill="${M.hole}"/><path d="${ear}" fill="${M.hole}"/>`), f = DR.hand({ pose: "over", x: 482, y: y - 78, w: 56, L: 128, ang: 90, side: -1, black: false, curl: [0, 1, 2, 3].map((i) => 0.12 * DR.step(clamp(Math.sin(t * 2.1 + i * 0.9)), 4)) });
    return G(1.6, [540, 960], [6 * Math.sin(t * 9) * 0.25, lerp(-650, 400, sm(u) * 0.4 + u * 0.6)], s.back + man + f.front + s.mid + s.front + s.light);
  },
  // ------------------------------------------------ 16 SHOES
  16(t, x) {
    const C = x.cues, h1 = DR.step(seg(C.shoe1 - 0.24, C.shoe1, t), 4), h2 = DR.step(seg(C.shoe2 - 0.24, C.shoe2, t), 4), sh = es(x.t0 - 0.1, C.shoe1, t), nudge = Math.exp(-Math.max(0, t - 46.02) * 10) * (t > 46.02 ? 1 : 0);
    const s = hall("SHOES", t, { gapLight: 0.55 + 0.45 * es(x.t0, x.t0 + 0.4, t), shadow: 0.12 + 0.88 * sh });
    let cr = ""; for (let i = 0; i < 7; i++) { const s0 = (i % 2 ? C.shoe2 : C.shoe1) + 0.03 * i, q = clamp((t - s0) / 0.28), X = (i % 2 ? V.SHOES.shoes.R : V.SHOES.shoes.L) + (hash(i * 3) - 0.5) * 190; if (q > 0) cr += `<path d="M${r1(X)},${r1(1330 + 130 * hash(i + 9) - 70 * (1 - q * q))}l9,-7l10,4l3,8l-12,6z" fill="${M.snowL}" stroke="${E.iceD}" stroke-width="2"/>`; }
    return G(1.2 + 0.08 * sm(x.u), [540, 1290], [0, -170], s.back + DR.shoes({ view: "front", ...V.SHOES.shoes, top: 1000, step: [h1, h2] }) + cr + move(0, 5 * nudge, s.mid) + s.front + s.light);
  },
  // ------------------------------------------------ 17 CLOCKHUG: ten past nine on the wall
  17(t, x) {
    const J = x.cues.jump, d = J - t, wall = d > 0 ? [21, 9, 60 - d] : [21, 10, -d], hit = t >= J ? Math.exp(-(t - J) * 7) : 0, eye = es(48.62, 48.85, t), h = hall("CLOCKHUG", t, { wall }), sq = pop(J, 0.22, t);
    const g = group("CLOCKHUG", t - x.t0 + 0.4, { all: { shiver: 0.55 + 0.45 * hit + 0.2 * sq }, tomek: { expr: { from: "hug", to: { name: "puzzled", open: 0.9, ly: -0.8, lx: 0 }, u: eye }, headPitch: -9 * eye + 7 * hit }, lena: { headPitch: 6 * sq * (1 - eye) }, father: { headPitch: 5 * sq }, grandpa: { headPitch: 5 * sq * (1 - 0.5 * eye) } });
    return G(1.0 + 0.045 * sm(x.u) + 0.012 * hit, [540, 760], [0, 5 * hit * Math.sin(t * 70)], h.back + shade(560, 1560, 460, 480, 0.34, 7) + move(0, 6 * sq, g.svg) + h.light);
  },
  // ------------------------------------------------ 18 FLOOR: they laugh; the camera goes back; the shoes are still there
  18(t, x) {
    const C = x.cues, u = sm(seg(C.pullBack[0], C.pullBack[1], t)), z = Math.exp(lerp(Math.log(2.75), Math.log(1.06), u)), lead = lerp(1, 0, Math.pow(u, 0.75)), s = stairs("FLOOR", t, { shoes: u > 0.2 ? 1 : 0 }), lf = es(x.t0 + 0.06, x.t0 + 0.6, t);
    const g = group("FLOOR", t - x.t0 + 0.4, { all: { shiver: 1 - lf, laugh: lf, expr: { from: "hug", to: "laugh", u: lf } }, tomek: { jump: es(49.45, 49.8, t) }, lena: { tears: 0.7 * lf }, father: { tears: 0.35 * lf } });
    const F = V.FLOOR.shoes, out = 460 * lead, sh = DR.shoes({ view: "back", L: F.L.x - out, R: F.R.x + out, y: F.y, w: F.w, top: -160 });
    const cq = clamp((t - (C.pullBack[1] + 0.15)) / 0.42), crumb = cq > 0 ? `<path d="M${r1(395 + 10 * cq)},${r1(1330 + 218 * cq * cq)}l13,-10l15,5l4,12l-17,9z" fill="${M.snowL}" stroke="${BV.INK}" stroke-width="3"/>` : "";
    return G(z, [560, 1130], [lerp(-20, 0, u), lerp(-10, 0, u)], s.back + inWin(s.at, shade(590, 1400, 190, 26, 0.5, 8, M.woodD) + g.svg) + s.mid + s.light + sh + crumb);
  },
  // ------------------------------------------------ 19 SLOW: "Lena... your watch is slow."
  19(t, x) {
    const C = x.cues, up = es(C.looksUp - 0.25, C.looksUp - 0.12, t) * (1 - es(55.08, 55.18, t)), hd = es(C.looksUp - 0.2, C.looksUp + 0.12, t) * (1 - es(55.12, 55.4, t)), gone = es(C.smileGoes, C.smileGoes + 0.32, t), k = hall("SLOW", t, { lamp: 1 - 0.55 * es(C.smileGoes, C.smileGoes + 0.4, t) });
    // her sleeve is pushed up; the bare wrist lies between Tomek's two hands, the watch between them, her own hand hangs open and loose beyond
    const br = 2.5 * Math.sin(t * 1.8), WR = [586, 1398 + br], r = 80;
    const l = place("lena", null, t - x.t0 + 1, "SLOW", { x: 762, y: 770, watch: undefined, expr: { from: "smile", to: "notSmile", u: gone }, headPitch: 5 * gone, look: [lerp(-0.6, -0.5, gone), lerp(0.55, 0.85, gone)], flat: { L: () => ({ elbow: [908, 1352], wrist: WR, bare: 1.21, watch: 0.38, dir: 174 - 3 * Math.sin(t * 1.3), side: 1, pose: "relax", elbowW: 32, apart: true }) } }), a = l.at, W = a.watch;
    const k2 = place("tomek", "stand", t - x.t0 + 1, "SLOW", { x: 318, y: 1075, talk: x.talk("L18", t), expr: "puzzled", look: [lerp(0.7, -0.15, up), lerp(0.85, -0.95, up)], headPitch: lerp(11, -15, hd), headYaw: -10 * hd, headRoll: lerp(4, 0, hd), flat: { R: () => ({ elbow: [388, 1612], wrist: [592, 1490 + br], dir: -78, side: -1, pose: "grip", seam: true, rollCol: mix(M.stripeA, M.stripeD, 0.35), apart: true }), L: () => ({ elbow: [618, 1590], wrist: [822, 1482 + br], dir: -94, side: -1, pose: "grip", seam: true, rollCol: mix(M.stripeA, M.stripeD, 0.35), apart: true }) } });
    return G(1.04 + 0.08 * sm(x.u), [560, 1200], [0, 0], k.back + shade(600, 1500, 470, 520, 0.3, 9) + l.svg + k2.svg + l.flat.L + onArm(a, own(19, x.t0, t), r) + icePrint(W[0], W[1], r, a.watchRot) + k2.flat.L + k2.flat.R + k.light);
  },
  // ------------------------------------------------ 20 TWO: one picture, two times
  20(t, x) {
    const u = t - x.t0, fl = 0.5 + 0.5 * Math.sin(t * 31) * Math.sin(t * 17.3), v = V.TWO.watch, [jx, jy] = jit(t, 1.6), h = hall("TWO", t, { lamp: 0.42 + 0.2 * fl, wall: own(20, x.t0, t, "wall") }), a = wristArm({ ...v, sleeve: "red", t: u }), w = own(20, x.t0, t);
    const arm = move(jx, jy, a.back + watch(w[0], w[1], w[2], { ...v, len: a.at.strap, curl: 1 }) + icePrint(v.x, v.y, v.r, v.rot) + a.front);
    return G(1 + 0.09 * sm(x.u), [585, 880], [0, 0], h.back + shade(500, 1400, 640, 330, 0.5, 10) + move(-22 * sm(x.u), 10 * sm(x.u), arm) + h.light + dark(0.05 * fl));
  },
  // ------------------------------------------------ 22 HALL: the cupboard goes by itself, the door opens by itself, his fingers come round it
  22(t, x) {
    const C = x.cues, sl = 0.04 + 0.96 * sm(seg(C.slide[0], C.slide[1], t)) - 0.04 * (1 - es(x.t0, C.slide[0], t)), door = 0.06 + 0.7 * DR.step(seg(C.fingers - 0.22, C.fingers + 0.72, t), 8), dr = t < C.fingers - 0.22 ? 0 : door, fg = [0, 1, 2, 3].map((i) => DR.step(DR.each(seg(C.fingers, C.fingers + 0.62, t), i), 5));
    const h = hall("HALL", t, { slide: clamp(sl), door: dr, shine: 0, lamp: 0.3 - 0.12 * dr, wall: own(22, x.t0, t, "wall") }), ex = h.at.edge ? h.at.edge[0][0] : 370, f = DR.hand({ pose: "edge", x: ex + 4, y: 985, dir: 1, L: 400, out: fg, gap: 50, arm: true }), back = es(C.fingers - 0.1, C.fingers + 0.5, t);
    const arm = dr > 0.2 ? DR.arm({ from: [330, 600], elbow: [395, 800], wrist: f.at.wrist, w: 62, slip: 1, t, dark: 0.55 }) : { back: "", front: "" };
    const g = group("HALL", t - x.t0 + 0.4, { father: { slide: clamp(sl), expr: "strain" }, all: { shiver: 0.8 }, grandpa: { x: 1000 - 20 * back, headPitch: -4 }, lena: { x: 885 + 18 * back, headPitch: -3, headRoll: 3 * back }, tomek: { x: 735 + 45 * back, y: 1330 + 6 * back, headYaw: 16 * back } });
    const hole = h.at.hole, inHole = (s) => clipTo(`M${hole.x0 + 4},${hole.y0 + 4}H${hole.x1}V${hole.y1}H${hole.x0 + 4}Z`, s);
    return G(1.03 + 0.06 * sm(x.u), [560, 940], [0, 0], h.back + inHole(arm.back + arm.front + f.back) + h.mid + f.front + shade(560 - 445 * sl, 1448, 280, 34, 0.55, 3) + h.front + g.back + shade(880, 1850, 330, 80, 0.45, 6) + g.front + h.light);
  },
  // ------------------------------------------------ 23 WATCH: fifty, fifty-five, fifty-eight. Each tick is nearer; in the glass his arm grows
  23(t, x) { const i = [...T23].reverse().find((q) => t >= q.at - 1e-6) ?? T23[0], z = [1, 1.2, 1.42][i.i] + 0.05 * (t - i.at); return palmShot(t, x, { s: Math.min(i.s + 0.5, i.s + (t - i.at)), z, away: 1, refl: 0.3 + 0.34 * i.i + 0.2 * (t - i.at) }); },
  // ------------------------------------------------ 24 she rips the little wheel out; everything stands
  24(t, x) { const W = x.cues.wheel, k = t >= W ? Math.exp(-(t - W) * 11) : 0; return palmShot(t, x, { s: Math.min(59.5, 59 + (t - x.t0)), z: 1 + 0.02 * k, d: [16 * k * Math.sin((t - W) * 75), -9 * k * Math.sin((t - W) * 62)], away: 1 - es(x.t0 - 0.05, x.t0 + 0.62, t), crown: t < W ? 0.1 * es(W - 0.3, W, t) : pop(W, 0.1, t), refl: 1.15 }); },
  // ------------------------------------------------ 25 THROAT: his fingers stand still, feel the silent watch, go back
  25(t, x) {
    const C = x.cues, dn = DR.step(seg(C.feel, C.feel + 0.42, t), 9), bk = DR.step(seg(C.back, C.back + 0.9, t), 18), tap = C.taps2.map((c) => Math.max(0, 1 - Math.abs(t - c + 0.06) / 0.1)).reduce((a, b) => Math.max(a, b), 0), [jx, jy] = jit(t, 1.5 * (1 - es(C.back, C.back + 0.6, t))), out = es(C.back + 0.15, C.back + 0.6, t);
    const h = hall("THROAT", t), W = V.THROAT.watch, p = place("lena", null, t - x.t0 + 1, "THROAT", { shiver: 0.7 * (1 - out), expr: { from: "chinUp", to: "relief", u: 0.8 * es(C.back + 0.3, C.back + 0.62, t) }, look: [-0.75, lerp(0.35, lerp(0.95, 0.1, bk), dn)], headPitch: 3 * dn - 2 * bk, blink: t < C.feel ? 0 : undefined });
    const feel = dn * (1 - bk), wr = [lerp(172, 306, feel) - 470 * bk, lerp(985, 1200, dn) - 260 * bk], a = DR.arm({ from: [-160, 700 + 60 * dn], elbow: null, wrist: wr, w: 78, slip: 1, t: 0, tick: 0, hand: { pose: "still", to: "feel", u: feel, L: 430, ang: lerp(2, 36, dn) - 20 * bk, tap: [tap, 0, 0, 0] } });
    return G(1.0 + 0.05 * sm(x.u), [600, 1080], [0, 0], h.back + shade(790, 1460, 360, 560, 0.35, 12) + move(jx * 0.5, jy * 0.5, p.svg + watch(21, 9, 59, { x: W.x, y: W.y, r: 84, len: 62, crown: 1 })) + a.back + a.front + h.light);
  },
  // ------------------------------------------------ 26 TIN
  26(t, x) {
    const C = x.cues, lay = es(C.layIn - 0.15, C.layIn + 0.5, t), aw = es(C.layIn + 0.55, C.layIn + 0.85, t), cl = es(C.layIn + 0.85, C.lidShut, t), m = t < C.layIn + 0.85 ? "lay" : t < C.lidShut + 0.1 ? "close" : "key", ku = es(C.keyTurn - 0.05, C.keyTurn + 0.4, t), kIn = seg(C.lidShut + 0.1, C.lidShut + 0.5, t);
    const k = kitchen("TIN", t, { lid: m === "lay" ? 1 : m === "close" ? 1 - cl : 0, key: m === "key" && kIn > 0.9 ? ku : null }), T = V.TIN.tin, h = twoHands(m, { ...T, t, u: m === "lay" ? lay : m === "close" ? cl : ku, away: aw, come: kIn }), F = V.TIN.carFar, w = V.TIN.window;
    const c = carSide({ x: F.x - 15, y: F.y + 34, w: F.w * 1.25, t, snow: 0.35 + 0.25 * x.u, curtains: 0.3, beam: false }), flakes = clipTo(`M${w.x0},${w.y0}H${w.x1}V${w.y1}H${w.x0}Z`, c.svg + snow(t, { box: [w.x0, w.y0, w.x1, w.y1], power: 0.75, dens: 1.5 }));
    const wt = m === "lay" ? watch(21, 9, 59, { x: h.at.watch[0], y: h.at.watch[1], r: 62, len: 40, crown: 1, rot: lerp(0, 8, lay) }) : m === "close" && cl < 0.75 ? watch(21, 9, 59, { x: k.at.tin.in[0], y: k.at.tin.in[1], r: 62, len: 40, crown: 1, rot: 8 }) : "";
    return G(1.03 + 0.05 * sm(x.u), [520, 1150], [0, 0], k.back + flakes + k.mid + (m === "lay" && aw < 0.02 ? k.front + h.back + wt : wt + k.front + h.back) + h.front + k.light);
  },
  // ------------------------------------------------ 28 FIXED: "Grandma! I fixed your watch!"
  28(t, x) {
    const up = pop(x.t0 - 0.1, 0.5, t), push = es(79.3, 79.48, t), W = V.FIXED.watch, bob = 5 * Math.sin(t * 3.1), c = [W.x - 40 * (1 - up), W.y + 150 * (1 - up) + bob - 6 * Math.sin(Math.PI * seg(79.24, 79.6, t))], k = kitchen("FIXED", t);
    const p = place("boy", null, t - x.t0 + 1, "FIXED", { thing: [c[0] - 10, c[1] + 20], talk: x.talk("L23", t), headRoll: 4 * Math.sin(t * 2.2), headPitch: -3 + 6 * push * (1 - es(79.6, 79.75, t)), headYaw: 4 * Math.sin(t * 1.4), look: push > 0.02 && t < 79.62 ? [0.7, 0.8] : undefined });
    return G(1.02 + 0.06 * sm(x.u), [540, 1080], [0, 0], k.back + shade(440, 1330, 330, 420, 0.3, 13) + p.svg + k.front + p.armsOver(1390) + watch(21, 9, 59, { x: c[0], y: c[1], r: W.r, len: 82, crown: 1 - push }) + k.light);
  },
  // ------------------------------------------------ 28b it runs again
  "28b"(t, x) { const K = x.cues.tick, d = t - K; return palmShot(t, x, { tm: d < 0 ? [21, 9, 59] : [21, 10, d], shiver: d < 0 ? 1 : 0, away: 1, sleeve: "boyIn", z: 1.06 + 0.06 * x.u + (d >= 0 ? 0.02 * Math.exp(-d * 9) : 0), warm: true }); },
  // ------------------------------------------------ 29 OLD: she smiles so that he won't notice; his fingers come round the frame
  29(t, x) {
    const C = x.cues, u = t - x.t0, tr = es(81.5, 83.6, t), up = es(81.72, 81.86, t), hd = es(81.78, 82.15, t), know = es(83.75, 84.15, t), fg = [0, 1, 2, 3].map((i) => DR.step(DR.each(seg(C.fingersDoor, C.fingersDoor + 1.5, t), i), 6)), dim = 0.45 * es(C.fingersDoor, C.fingersDoor + 1.6, t);
    const k = kitchen("OLD", t, { dim, wall: own(29, x.t0, t, "wall") }), ex = k.at.frame.right ?? 245, f = DR.hand({ pose: "edge", x: k.at.frame.edge, y: 800, dir: 1, L: 390, out: fg, gap: 58 });
    const p = place("old", null, u + 1, "OLD", { x: 665, tears: 0.25 + 0.75 * tr, talk: x.talk("L24", t), expr: { from: "warm", to: { name: "tears", ...(know > 0 ? { open: lerp(0.98, 1.16, know), iris: lerp(0.96, 0.8, know), bi: 0.062 } : {}) }, u: Math.max(0.35, tr) }, look: know > 0.02 ? [lerp(0.35, -0.85, know), lerp(0.3, 0.1, know)] : [0.35, lerp(0.95, 0.35, up)], headPitch: lerp(9, 0, hd), headRoll: 3 * hd });
    void ex; return G(1.0 + 0.06 * sm(x.u), [470, 900], [0, 0], k.back + f.back + k.mid + f.front + shade(690, 1500, 440, 620, 0.26, 14) + p.svg + k.front + k.light);
  },
};
// ---- her watch in her palm (23, 24) and in the boy's hands (28b): the same picture, so that nothing jumps
const T23 = [{ i: 0, at: 62.9667, s: 50 }, { i: 1, at: 63.7, s: 55 }, { i: 2, at: 64.4333, s: 58 }];
function palmShot(t, x, { s = 59, tm = null, z = 1, d = [0, 0], away = 1, crown = 0, refl = 0, sleeve = "red", warm = false, shiver = 0 }) {
  const v = V.WATCH.watch, [jx, jy] = jit(t, warm ? 0.8 : 2.4), T = tm ?? [21, 9, s], h = twoHands("wheel", { ...v, u: crown, away, t: warm ? t : 0, sleeve }), set = warm ? kitchen("FIXED", t, { tin: false }) : hall("THROAT", t), bg = G(1.35, warm ? [700, 1000] : [250, 900], warm ? [-160, 200] : [40, 0], set.back) + dark(warm ? 0.16 : 0.22, warm ? M.woodD : M.hole);
  let rf = ""; if (refl > 0) { const q = clamp(refl, 0, 1.2), L = 150 + 190 * q, X = v.x - 205 + 70 * q, Y = v.y - 215 + 80 * q; rf = clipTo(`M${v.x - 246},${v.y}a246,246 0 1 0 492,0a246,246 0 1 0 -492,0Z`, `<g opacity=".34">${DR.shadowHand({ x: X, y: Y, L, ang: 46, side: 1, open: [1, 0.95, 0.9, 0.85, 1], col: M.sky ?? M.hole })}</g>`); }
  const wob = shiver ? 0.5 * Math.sin(t * 58) : 0, w = watch(T[0], T[1], T[2], { ...v, crown, free: true, lit: warm ? 0.3 : 0.15 }), tr = shiver ? secondTremble(w, wob) : w;
  return bg + G(z, [v.x, v.y - 60], d, move(jx, jy, h.back + tr + rf + h.front)) + set.light;
}
const secondTremble = (w, a) => `<g transform="rotate(${r1(a)} 540 1080)">${w}</g>`;
export function draw(shot, t, x) { const f = S[shot]; if (!f) throw new Error(`scene-b: no shot ${shot}`); return f(t, x); }
export const SHOTS = Object.keys(S).sort((a, b) => parseInt(a, 10) - parseInt(b, 10) || a.localeCompare(b));
export function hits(x) {
  const C = x.cues; return {
    beamOn: C.beam, spoonsStop: C.beam + 0.2, shadowIn: C.shadowOpens - 0.45, shadowClose: 29.95, cupboardStart: 37.7, cupboardStop: C.pushDone, carLightsOut: C.lightsOut, liftStart: C.lift[0], shoe1: C.shoe1, shoe2: C.shoe2, doorNudge: 46.02, minuteJump: C.jump, laughStart: 49.1, shoesInPicture: 50.9, crumb: C.pullBack[1] + 0.57,
    cupboardSlides: C.slide[0], cupboardSlid: C.slide[1], doorOpens: C.fingers - 0.22, ...Object.fromEntries([0, 1, 2, 3].map((i) => [`doorFinger${i + 1}`, C.fingers + 0.12 + 0.13 * i])),
    herTick50: T23[0].at, herTick55: T23[1].at, herTick58: T23[2].at, herTick59: 65.1667, handOnWheel: 65.6, wheelRip: C.wheel, fingersSink: C.feel, glassTap1: C.taps2[0], glassTap2: C.taps2[1], fingersBack: C.back, watchInTin: C.layIn + 0.45, lidShut: C.lidShut, keyIn: C.lidShut + 0.46, keyTurn: C.keyTurn, wheelIn: 79.42, tick: C.tick, ...Object.fromEntries([0, 1, 2, 3].map((i) => [`frameFinger${i + 1}`, C.fingersDoor + 0.25 + 0.32 * i])),
  };
}
