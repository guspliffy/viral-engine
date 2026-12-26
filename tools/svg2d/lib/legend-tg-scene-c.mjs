// What are you eating, Grandma?: shots 27-38 (SC, 26 Dec 2026): the dark, the empty hand, the run, the twist, the last picture.
// Contract: HAS, draw(shot, t, x) -> svg body (S0-scenes.md). One function per framing. Every time hangs on x.s, x.f0 / x.f1, x.cue, x.word, x.chew: nothing is typed in board seconds.
// Order: room.back, Grandma, people in the bed, room.mid, props, arms and hands, room.front, room.light. A push = one <g> round everything.
import { arm9, boy9 } from "./legend-tg-scene-a.mjs";
import * as TL from "./legend-tg-look.mjs";
import * as TP from "./legend-tg-plan.mjs";
import * as TR from "./legend-tg-room.mjs";
import * as PR from "./legend-tg-props.mjs";
import * as PP from "./legend-tg-people.mjs";
import * as GR from "./folklore/cast/tg-gran.mjs";
import * as TH from "./folklore/cast/tg-hands.mjs";
import * as TC from "./folklore/cast/tg-closeups.mjs";
import { yard } from "./legend-tg-yard.mjs";
export const HAS = [27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38];
const { clamp, lerp, E, M, mix } = TL, V = TP.VIEWS, P = PP.person;
const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const fast = (a, b, v) => 1 - (1 - clamp((v - a) / (b - a))) ** 3;                       // quick start, soft stop
const fall = (a, b, v) => clamp((v - a) / (b - a)) ** 2;                                  // weight
const ring = (s, w = 16, d = 6) => (s <= 0 ? 0 : Math.sin(s * w) * Math.exp(-s * d));     // a blow that rings out
const bell = (a, b, v) => (v <= a || v >= b ? 0 : Math.sin(Math.PI * (v - a) / (b - a)));
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const who = (view, w, o = {}) => { const [x, y, k] = V[view][w]; return { x, y, k, ...o }; };
const wrap = (z, s) => `<g transform="${z}">${s}</g>`, move = (dx, dy, s, rot = 0, c = [0, 0]) => `<g transform="translate(${TL.n(dx)} ${TL.n(dy)})${rot ? ` rotate(${TL.n(rot)} ${TL.n(c[0])} ${TL.n(c[1])})` : ""}">${s}</g>`;
const J = (x, on = 1) => ({ jaw: x.chew.on ? x.chew.open * on : 0, pulse: x.chew.pulse * on });
const four = (list, t, d = 0.2) => { const c = [0, 1, 2, 3].map((i) => ss(list[i] - 0.02, list[i] + d, t)); return [...c, c[1]]; };
const fu = (x, t) => clamp((t - (x.f0 ?? x.t0)) / ((x.f1 ?? x.t1) - (x.f0 ?? x.t0)));      // 0..1 through this framing
// a soft pool of cold light on what matters (never a veil over everything)
const moonpool = (x, y, rx, ry, a) => { const id = TL.uid("mp"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${E.moonL}" stop-opacity="${TL.n(a)}"/><stop offset=".5" stop-color="${E.moon}" stop-opacity="${TL.n(a * 0.5)}"/><stop offset="1" stop-color="${E.moon}" stop-opacity="0"/></radialGradient><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };

// ---------------------------------------------------------------- 27A: five small fingers, the glass goes against the lamp, dark; the fingers take the teeth
// the water: every jet is a chain of drops thrown out of the glass one after the other, so it bends and curls by itself. Dark edge round the whole, light blue body, one highlight, loose drops at the ends.
// jet: from (t) => [x, y] | [x, y], [t0, t1] = while it pours, v [vx, vy], r = thickness, g = weight, end = age at which it has torn into drops
const GW = 3000, drop27 = (o, t, a) => { const p = typeof o.from === "function" ? o.from(t - a) : o.from; return [p[0] + o.v[0] * a + (o.curl ?? 0) * a * a, p[1] + o.v[1] * a + 0.5 * (o.g ?? GW) * a * a]; };
function water27(jets, t) {
  const BL = mix(M.waterL, "#74bef4", 0.72), BD = mix(M.water, "#4a86c0", 0.6); let ink = "", body = "", dark = "", hi = "", beads = "";
  jets.forEach((o, j) => {
    const a1 = Math.min(t - o.at[0], o.life ?? 0.4), a0 = Math.max(0, t - o.at[1]); if (a1 <= 0 || a0 >= a1) return;
    const n = 9, born = ss(0, 0.07, t - o.at[0]), C = Array.from({ length: n + 1 }, (_, i) => { const v = i / n, a = lerp(a0, a1, v), thin = 1 - 0.75 * ss(0, o.life ?? 0.4, a), root = a0 > 0 ? ss(0, 0.55, v) * 0.88 + 0.12 : 1; return [...drop27(o, t, a), o.r * born * thin * root * (1 + 0.16 * Math.sin(v * 9 + j * 2 + t * 30)) * (v > 0.86 ? 1.35 : 1)]; });
    const grow = (d) => C.map(([x, y, r]) => [x, y, Math.max(0.5, r + d)]);
    ink += TH.caps(grow(6)); body += TH.caps(C); dark += TH.caps(C.map(([x, y, r]) => [x + r * 0.34, y + r * 0.4, r * 0.62])); if (o.hi) hi += TH.strokeD(C.slice(1, 8).map(([x, y, r]) => [x - r * 0.3, y - r * 0.45]), o.r * 0.42, 0.3, 0.5);
    for (let i = 0; i < (o.beads ?? 2); i++) { const h = (z) => TL.hash(j * 7.3 + i * 3.1 + z), b = { ...o, v: [o.v[0] * (1.12 + 0.35 * h(1)), o.v[1] * (1.1 + 0.4 * h(2)) - 60 * h(3)] }, a = t - o.at[0] - 0.02 * i; if (a <= 0.075 || a > 0.55) continue; const [x, y] = drop27(b, t, a), [x2, y2] = drop27(b, t, a - 0.022), r = (7 + 9 * h(4)) * (1 - 0.5 * a / 0.55) * ss(0.075, 0.12, a), c = [[x2, y2, r * 0.4], [x, y, r]]; beads += TH.fill(TH.caps(c.map(([X, Y, R]) => [X, Y, R + 4.5])), E.ink) + TH.fill(TH.caps(c), BL) + TH.fill(TH.caps([[x - r * 0.3, y - r * 0.3, r * 0.3], [x - r * 0.28, y - r * 0.28, r * 0.3]]), E.glint); }
  });
  return beads + `<g opacity=".9">${TH.fill(ink, mix(E.ink, BD, 0.3)) + TH.fill(body, BL) + TH.fill(dark, BD, 0.6)}</g>` + TH.fill(hi, E.glint);
}
function table27(x, t) {
  const c = x.cue, d = clamp((t - c.fall27) / (c.out27 - c.fall27)), F = TR.flicker(t), ty = V.TABLE.tableY, gx = 330, lx = 680;
  const grab = ss(c.tip27 - 0.2, c.tip27, t), up = fast(c.reach27 - 0.12, c.reach27 + 0.16, t), lean = 44 * ss(c.tip27, c.fall27 - 0.06, t) + 42 * fall(c.fall27 - 0.06, c.fall27 + 0.16, t), slide = 46 * ss(c.tip27, c.fall27, t);
  const hit = c.fall27 - 0.03, lampTip = 7 * bell(hit, hit + 0.12, t) + 95 * fall(hit + 0.1, c.out27, t), gone = t > c.fall27 + 0.16, drop = fall(c.fall27 + 0.16, c.roll27 + 0.2, t);
  const G = PR.glass({ x: gx + slide, y: ty - 10, h: 330, tableY: null, tip: lean, spill: ss(c.tip27 + 0.16, c.fall27 + 0.16, t), pour: false, teeth: t < c.fall27, shake: grab, t }).svg;
  const L = PR.lamp({ x: lx, y: ty - 10, h: 480, tip: lampTip, on: t < hit ? 1 : lerp(1, 0.5, ss(hit, hit + 0.06, t)) * (1 - ss(hit + 0.1, hit + 0.23, t)), flick: F, crack: clamp((t - c.out27) / 0.08), smoke: ss(c.out27 - 0.05, c.out27 + 0.3, t), t });
  // the teeth come out with the water, slide a little way, lie; then they go down with the fingers
  const s = clamp((t - c.fall27) / 0.3), take = ss(c.roll27 + 0.1, c.roll27 + 0.24, t), away = ss(c.roll27 + 0.24, x.f1 + 0.03, t) ** 1.4 * 620, tp = [lerp(548, 452, ss(0, 1, s)), lerp(ty - 128, ty - 34, clamp(s / 0.55) ** 2) - 26 * bell(0.55, 1, s)];
  const T = t >= c.fall27 ? PR.teeth({ x: tp[0], y: tp[1] + away, w: 210, ang: lerp(60, -7, fast(0, 1, s)) , open: 0.25 + 0.2 * Math.exp(-s * 4) }) : "";
  // the water: out of the lip in a high curl at the flame, breaks on the lamp, closes over it, falls
  const lip = (q) => { const a = 44 * ss(c.tip27, c.fall27 - 0.06, q) + 42 * fall(c.fall27 - 0.06, c.fall27 + 0.16, q), g = PR.glass({ x: gx + 46 * ss(c.tip27, c.fall27, q), y: ty - 10, h: 330, tableY: null, tip: a, empty: true, teeth: false, t: 0 }).at.mouth; return [g[0] + 22, g[1] - 6]; }, w0 = hit - 0.13, FX = lx - 34, FY = ty - 236;
  const jets = t < w0 || t > c.out27 + 0.5 ? [] : [[[700, -560], 40, 1], [[830, -300], 46, 1], [[560, -820], 24, 0], [[620, -60], 30, 0]].map(([v, r, h]) => ({ from: lip, at: [w0, hit + 0.13], v, r, hi: h, life: 0.36 })).concat([[[-420, -640], 26], [[-150, -900], 30], [[190, -960], 34, 1], [[480, -760], 30], [[620, -380], 24], [[250, 160], 40, 1], [[-240, 60], 30]].map(([v, r, h], i) => ({ from: [FX + 10 * (i - 3), FY + (i > 4 ? 40 : 0)], at: [hit + 0.008 * (i % 3), hit + 0.13], v, r, hi: h, life: 0.42, beads: 3 }))), WT = water27(jets, t), fk = t > hit - 0.03 && t < hit + 0.24 ? lerp(1, 0.62, ss(hit, hit + 0.06, t)) * (1 - ss(hit + 0.1, hit + 0.23, t)) : 0, FL = fk > 0.02 ? (([X, Y]) => { const q = 52 * fk, w = 10 * Math.sin(t * 60), T_ = (z) => PR.C([[X, Y + q * 0.75 * z], [X - q * 0.42 * z, Y + q * 0.25], [X - q * 0.22 * z + w * 0.4, Y - q * 0.45 * z], [X + w, Y - q * 1.25 * z], [X + q * 0.26 * z + w * 0.4, Y - q * 0.35 * z], [X + q * 0.42 * z, Y + q * 0.28]]); return PR.fill(T_(1.35), E.flame, 0.8) + PR.fill(T_(1), E.flameL) + PR.fill(T_(0.5), E.flameC); })(L.at.flame) : "";
  // his hand: feels its way along the edge, finds the glass, starts back at the crash, comes again
  const flinch = 120 * (ss(c.fall27, c.fall27 + 0.1, t) - ss(c.out27 + 0.02, c.roll27 + 0.12, t)), hx = lerp(lerp(lerp(120, 178, ss(c.reach27, c.tip27 - 0.1, t)), gx - 74 + slide, grab), 440, ss(c.fall27 + 0.06, c.roll27 + 0.08, t)), tap = [0, 1, 2, 3].map((i) => 13 * Math.max(0, Math.sin((t - c.reach27) * 20 - i * 1.1)) * up * (1 - grab));
  const hy = lerp(ty + 360, ty + 66 - 34 * grab * (1 - ss(c.fall27, c.fall27 + 0.1, t)) - 26 * take, up) + flinch + away;
  const H = TH.kidHand({ who: "boy", x: hx, y: hy, w: 166, dir: -90 + 10 * grab * (1 - ss(c.fall27, c.fall27 + 0.2, t)) + 3 * Math.sin(t * 5), side: "back", hand: "R", open: 0.88 - 0.3 * grab - 0.25 * take, wag: [...tap, 0], from: [hx - 60, 2160 + away], sleeve: 0.35, pose: "onBar" }).svg;
  const R = TR.room("TABLE", { t, flick: F, out: d });
  const puddle = ss(c.fall27, c.fall27 + 0.3, t), W = puddle > 0 ? PR.fill(PR.C([[440 - 190 * puddle, ty - 12], [470, ty - 26 - 8 * puddle], [560 + 130 * puddle, ty - 18], [600 + 60 * puddle, ty - 4], [470, ty + 3], [430 - 120 * puddle, ty - 2]]), M.waterL, 0.55) + drips(t, c.fall27 + 0.12, [[505, ty + 8], [560, ty + 6], [386, ty + 8]]) : "";
  return wrap(TP.push(lerp(1.0, 1.06, fu(x, t)), [470, 1100], 8 * ring(t - c.fall27 - 0.14, 40, 9), 9 * ring(t - c.out27, 44, 9)), R.back + (R.mid ?? "") + R.front + W + L.svg + WT + FL + T + (drop < 1 ? move(-40 * drop, 1000 * drop, G, gone ? 60 * drop : 0, [gx + 200, ty]) : "") + H + R.light + L.glow + (d > 0.5 ? moonpool(440, ty - 20, 330, 210, 0.34 * ss(c.out27, c.roll27, t)) + moonpool(420, 980, 1000, 1150, 0.3 * ss(c.fall27 + 0.14, c.out27 + 0.06, t)) : ""));
}
const drips = (t, t0, at) => at.map(([X, Y], i) => { let s = ""; for (let j = 0; j < 5; j++) { const u = t - t0 - i * 0.05 - j * 0.09; if (u <= 0 || u > 0.7) continue; const y = Y + 1500 * u * u, l = 16 + 60 * u; s += PR.fill(PR.C([[X - 5, y], [X, y - l], [X + 5, y], [X, y + 7]]), M.waterL, 0.9); } return s; }).join("");

// ---------------------------------------------------------------- 27B: "Grandma's teeth."
function edge27(x, t) {
  const c = x.cue, R = TR.room("EDGE", { t }), small = ss(x.f0 - 0.34, c.lay27[1] - 0.06, t) * (1 - ss(c.lay27[1] + 0.06, c.lay27[1] + 0.42, t)), laid = t >= c.lay27[1] ? 1 : 0;
  const H = TC.edge9({ thing: "teeth", small, laid, up: 0.31 * clamp((t - c.up27[0]) / (x.f1 - c.up27[0])), t, kidFrom: [492, 1400], arm: arm9 });
  const { his } = boy9(H.boy, 1 - ss(c.lay27[1] + 0.12, c.lay27[1] + 0.5, t), t);
  return wrap(TP.push(lerp(1.1, 1.17, fu(x, t)), [540, 900]), R.back + (R.mid ?? "") + H.gran + his + R.front + R.light + moonpool(520, 820, 420, 420, 0.2));
}
// ---------------------------------------------------------------- 27C: her mouth, the false teeth between hers; every bite splinters
const shards = (t, t0, [X, Y], n, sd) => { const u = t - t0; if (u < 0 || u > 1.3) return ""; let s = ""; for (let i = 0; i < n; i++) { const h = (k) => TL.hash(sd * 9.1 + i * 3.7 + k), vx = (h(1) - 0.45) * 620, vy = -160 - 420 * h(2), x = X + vx * u, y = Y + vy * u + 1500 * u * u, r = 14 + 24 * h(3), a = h(4) * 6 + u * (h(5) - 0.5) * 22; if (y > 2050) continue; s += `<path d="${PR.P([[x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5], [x + Math.cos(a + 1.9) * r * 0.6, y + Math.sin(a + 1.9) * r * 0.6], [x + Math.cos(a + 3.3) * r, y + Math.sin(a + 3.3) * r], [x + Math.cos(a + 4.6) * r * 0.55, y + Math.sin(a + 4.6) * r * 0.55]])}" fill="${mix(M.dtooth, E.glint, 0.5)}" stroke="${E.ink}" stroke-width="5" stroke-linejoin="round"/>`; } return s; };
function mouth27(x, t) {
  const c = x.cue, R = TR.room("CHEEK", { t, moon: 0.9, shadow: false }), b0 = 70.583 - 70.483 + c.up27[1], inn = 1 - ss(b0 - 0.02, b0 + 0.1, t);
  const g = GR.gran({ view: "CHEEK", pose: "near", ...J(x), jaw: x.chew.open * 0.8, open: 0.42 * inn + 0.05 * x.chew.open, lid: 0.05, cheek: lerp(0.45, 1, 1 - inn), stripes: 0.9, crumbs: 0 }), m = g.at.mouth;
  const bites = biteTimes(x, t, x.f0, 1.3), T = inn > 0.02 ? PR.teeth({ x: m[0] + 8, y: m[1] + lerp(-40, 10, inn), w: lerp(190, 280, inn), ang: -6, open: 0.18 * inn }) : "";
  return wrap(TP.push(lerp(1.22, 1.3, fu(x, t)) + 0.012 * x.chew.pulse, [560, 1130]), R.back + g.back + g.front + T + bites.map((q, i) => shards(t, q, [m[0] + 20, m[1] + 10], i ? 7 : 14, q * 7)).join("") + (R.mid ?? "") + R.front + R.light + moonpool(420, 900, 620, 760, 0.12));
}
// the bites that have fallen in this framing within the last `back` seconds
const biteTimes = (x, t, from, back) => { const L = []; let q = t; for (let i = 0; i < 6; i++) { const w = x.chewAt(q), b = q - w.since; if (w.n < 1 || b < from || t - b > back) break; L.unshift(b); q = b - 0.01; } return L; };

const HAND28 = [900, 1212, 198];                                                          // lower and further out than the plan: the claws come to his cheek, not over his hair
const aimUp = (sd, up, down) => { const a = up * (1 - down); return [sd * lerp(0.1, 0.42, a), lerp(0.85, -0.42, a), lerp(0.35, 0.8, a)]; };   // from hanging fingers to an open, empty palm
// ---------------------------------------------------------------- 28A: the hand comes, opens, waits. He has nothing
function boy28(x, t) {
  if (x.framing === "B") return idea28(x, t);
  const c = x.cue, R = TR.room("BOYF", { t }), pal = ss(c.palms28 - 0.18, c.palms28 + 0.16, t), claws = four(c.claws28, t);
  const down = clamp((t - c.down28[0]) / (c.down28[1] - c.down28[0])), open = ss(c.open28[0], c.open28[1], t), fear = ss(c.claws28[0], c.claws28[3] + 0.2, t), tail = ss(c.tail28 - 0.26, c.tail28 - 0.06, t);
  const look = l2(l2(l2([0, 0], [0.55, -1], ss(x.f0 + 0.03, x.f0 + 0.16, t)), [0.9, -0.35], ss(c.down28[0] + 0.1, c.down28[1], t)), [-0.5, 1], tail);
  const Lh = { at: [lerp(250, 222, pal), lerp(1760, 1462, pal)], pose: "open", aim: aimUp(-1, pal, 0), z: 0.75 }, Rh = { at: [lerp(540, 520, pal), lerp(1760, 1456, pal)], pose: "open", aim: aimUp(1, pal, 0), z: 0.75 };
  const b = P("boy", { ...who("BOYF", "boy"), x: 345 - 22 * fear + 6 * ring(t - c.claws28[0], 18, 5), y: 1060 + 10 * fear, t, pose: "crouchFront", yaw: lerp(2, 12, down) - 26 * tail, pitch: -5 * down + 18 * tail, roll: -5 * fear * (1 - tail),
    expr: { from: "listen", to: "empty", u: ss(c.palms28 - 0.25, c.palms28, t) }, look, tremble: 0.25 + 0.5 * fear, sweat: 0.7 * fear, hands: { L: Lh, R: Rh } });
  const H = TC.feed({ view: "BOYF", at: HAND28, u: down, open, claws, t });
  return wrap(TP.push(lerp(1, 1.06, fu(x, t)), [600, 960]), R.back + b.back + b.front + (R.mid ?? "") + b.hands + H.svg + R.front + R.light + moonpool(520, 980, 560, 560, 0.16) + moonpool(790, 1080, 330, 210, 0.3 * down));
}
// 28B: the empty hand, his foot, the hand again: big eyes, then narrow ones. The arm goes down out of the picture; a jerk; he looks straight up at her
function idea28(x, t) {
  const c = x.cue, g = c.grab28, R = TR.room("BOYF", { t }), foot = ss(x.f0 + 0.1, x.f0 + 0.2, t) * (1 - ss(x.f0 + 0.32, x.f0 + 0.42, t)), hand = ss(x.f0 + 0.32, x.f0 + 0.42, t), big = ss(x.f0 + 0.36, x.f0 + 0.46, t) * (1 - ss(g - 0.2, g - 0.1, t)), slit = ss(g - 0.2, g - 0.08, t), up = ss(g + 0.16, g + 0.36, t);
  const reach = ss(g - 0.32, g - 0.03, t), s = t - g, jerk = s <= 0 ? 0 : fast(0, 0.05, s) * (1 - 0.72 * ss(0.05, 0.24, s)) + 0.12 * ring(s - 0.05, 26, 8), heave = reach - 0.62 * jerk;   // the shoulder sinks with the reach and is thrown up when he has it
  const Rh = { at: [520 + 20 * reach, 1456 + 620 * ss(g - 0.34, g + 0.02, t)], pose: "open", aim: aimUp(1, 1, ss(g - 0.36, g, t)), z: 0.75 }, Lh = { at: [lerp(222, 92, reach) + 26 * jerk, lerp(1462, 2010, ss(0, 1, reach)) - 150 * jerk], pose: "open", aim: aimUp(-1, 1, reach), z: lerp(0.75, 0.3, reach), swing: lerp(28, 52, reach) };
  const b = P("boy", { ...who("BOYF", "boy"), x: 323 + 10 * reach - 30 * heave + 20 * jerk, y: 1070 + 54 * heave - 12 * jerk - 8 * up, t, pose: "crouchFront", yaw: lerp(lerp(12, -16, foot), 14, up) - 8 * reach * (1 - up), pitch: 21 * foot - 3 * hand * (1 - slit) + 3 * slit * (1 - up) - 13 * up, roll: -11 * heave * (1 - 0.6 * up) + 6 * jerk, lean: 13 * heave - 5 * jerk,
    expr: { from: { from: "empty", to: "stare", u: big }, to: { name: "idea", step: 3 }, u: slit }, look: l2(l2(l2([0.95, 0.35], [-0.55, 1], foot), [0.95, 0.3], hand), [0.45, -1], up), tremble: 0.25 * (1 - slit), hands: { L: Lh, R: Rh } });
  const H = TC.feed({ view: "BOYF", at: HAND28, u: 1, open: 1, claws: 1, t });
  return wrap(TP.push(lerp(1.02, 1.1, fu(x, t)), [330, 1060]), R.back + b.back + b.front + (R.mid ?? "") + b.hands + H.svg + R.front + R.light + moonpool(520, 980, 560, 560, 0.16) + moonpool(790, 1080, 330, 210, 0.3));
}
// 28T: the end of the tail lies there like a gift
function tail28(x, t) {
  const u = fu(x, t), R = TR.room("ANKLE", { t }), A = TC.ankle({ offer: ss(0, 0.75, u), tighten: 0.2 * (1 - ss(0, 0.6, u)), t });
  return wrap(TP.push(lerp(1.02, 1.1, u), [600, 1500]), R.back + (R.mid ?? "") + A.svg + R.front + R.light + moonpool(620, 1480, 480, 300, 0.2));
}

// ---------------------------------------------------------------- 30: she skids to a stop in the dark door; holds her breath, listens; CRUNCH: the relief runs down through her, shoulders, then knees, the sack sinks
function door30(x, t) {
  const c = x.cue, crunch = biteTimes(x, c.stop30 + 0.8, c.stop30 + 0.2, 1)[0] ?? c.stop30 + 0.45, R = TR.room("DOORWAY", { t });
  const come = fast(x.t0 - 0.22, c.stop30 + 0.06, t), skid = bell(x.t0 + 0.02, c.stop30 + 0.24, t), stop = ring(t - c.stop30, 15, 5);
  const held = ss(c.stop30 + 0.16, c.stop30 + 0.3, t) * (1 - ss(crunch, crunch + 0.08, t)), br = Math.sin((t - x.t0) * 9.5) * 9 * (1 - ss(c.stop30, c.stop30 + 0.24, t)) + 5 * Math.sin((t - crunch) * 5) * ss(crunch + 0.3, crunch + 0.7, t);
  const s1 = ss(crunch + 0.05, crunch + 0.32, t), k1 = ss(crunch + 0.2, crunch + 0.55, t), s2 = ss(c.sag30 - 0.1, c.sag30 + 0.22, t), k2 = ss(c.sag30, c.sag30 + 0.4, t), jolt = bell(crunch, crunch + 0.16, t);
  const [gx, gy, gk] = V.DOORWAY.girl, k = gk * lerp(0.6, 1.04, come), drop = 34 * s1 + 46 * k1 + 26 * s2 + 34 * k2, rel = 0.55 * s1 + 0.45 * s2;
  const G = { x: gx + 10 + 70 * (1 - come) + 10 * stop, y: gy - 26 * (1 - come) + 22 * Math.abs(Math.sin((t - x.t0) * 16)) * (1 - come) + 30 * skid + br - 12 * held - 10 * jolt + drop, k };
  const sink = 0.16 * k1 + 0.24 * k2, sk = [G.x + 4 + 14 * skid, G.y + k * (1.16 - 0.06 * held + sink)], w = k * 1.02, sw = (d) => ring(t - c.stop30 + 0.06 - d, 13, 4.5);
  const g = P("girl", { ...G, t, idle: held > 0.5 ? 0 : 1, pose: "stand", yaw: 6 - 8 * stop - 14 * held + 4 * k1, roll: 7 * skid + 3 * stop - 9 * held + 6 * rel, pitch: -3 - 6 * held + 9 * s1 - 5 * k1 + 5 * s2, lean: 7 * skid + 3 * stop, fwd: -15 * skid + 5 * s1 + 7 * k1 + 5 * k2, sway: -0.3 * skid + 0.16 * sw(0.05), tilt: 0.1,
    expr: { from: { from: "run", to: "hangListen", u: ss(c.stop30 + 0.1, c.stop30 + 0.26, t) }, to: "relief", u: 0.6 * ss(crunch + 0.06, crunch + 0.3, t) + 0.4 * ss(c.sag30 - 0.1, c.sag30 + 0.15, t) }, look: l2([0, 0], [-0.75, 0.15], held), blink: clamp(1.8 * bell(crunch + 0.1, crunch + 0.44, t)), talk: x.talk("L22", t), mark: true,
    hands: { L: { at: [sk[0] - w * 0.34, sk[1] + 0.12 * w], pose: "hold", aim: [0.8, 0.5, 0.2], z: 0.62 }, R: { at: [sk[0] + w * 0.34, sk[1] + 0.1 * w], pose: "hold", aim: [-0.8, 0.5, 0.2], z: 0.62 } } });
  const S = move(0, 0, PR.sack({ x: sk[0], y: sk[1] + 0.1 * w, w, full: 0.12, torn: 1, t }).svg, 8 * skid + 5 * sw(0.1), sk);
  return wrap(TP.push(lerp(1.06, 1.38, ss(0, 1, x.u)), [545, 960], 0, 0), R.back + g.back + g.front + S + g.hands + (R.mid ?? "") + R.front + R.light + moonpool(550, 880, 330, 420, 0.24));
}

// ---------------------------------------------------------------- 29: she did come back; the sack is torn, the peanuts stay behind her on the path
function yard29(x, t) {
  const c = x.cue, B = x.framing === "B", f = fu(x, t), U = (q) => (B ? lerp(0.52, 0.8, clamp((q - x.f0) / (x.f1 - x.f0))) : lerp(0.3, 0.84, clamp((q - x.f0) / (x.f1 - x.f0)) ** 0.9)), Y = yard({ t, cam: B ? lerp(0.3, 0.75, f) : lerp(0, 0.6, f), near: B ? 1 : 0 });
  const [hx, hy, k] = Y.at.run(U(t)), hole = (q) => { const [a, b, d] = Y.at.run(U(q)); return [a + d * 0.3, b + d * 1.95, d]; };
  const g = P("girl", { x: hx, y: hy, k, t, pose: "run", expr: "run", mark: true, thread: false }), w = 1.12 * k, S = PR.sack({ x: g.at.chest[0] + 0.02 * k, y: g.at.chest[1] + 0.62 * k, w, mode: "arms", full: B ? lerp(1, 0.35, f) : 1, torn: B ? 1 : 0.35, t });
  // every peanut: out of the hole, down, two small hops, lies where she was
  const N = []; if (B) for (let i = 0; i < 60; i++) { const b = c.tear29 - 0.1 + i / 34, a = t - b; if (a < 0) break; const h = (z) => TL.hash(i * 5.3 + z), [sx, sy, sk] = hole(b), [fx, fy] = Y.at.foot(U(b)), side = (h(1) - 0.42) * 2.3 * sk, gy = fy + (h(2) - 0.7) * 0.5 * sk, T0 = 0.36, H = gy - sy, X = sx + side * clamp(a / (T0 * 1.8)), hop = a > T0 ? 0.16 * H * Math.abs(Math.sin((a - T0) * 11)) * Math.exp(-(a - T0) * 7) : 0; N.push({ y: a < T0 ? sy + H * (a / T0) ** 2 - 0.12 * H * Math.sin(Math.PI * a / T0) : gy - hop, x: X, w: sk * 0.3, ang: h(3) * 360 + 700 * Math.min(a, T0 * 1.6) * (i % 2 ? 1 : -1), low: a >= T0, seed: PR.NUTSEED + i % 9 }); }
  // lying since before the cut: the trail she has already left
  if (B) for (let i = 0; i < 16; i++) { const h = (z) => TL.hash(i * 7.9 + z), u = 0.12 + 0.4 * i / 16, [fx, fy] = Y.at.foot(u), sk = Y.at.run(u)[2]; N.push({ x: fx + (h(1) - 0.5) * 2.6 * sk, y: fy + (h(2) - 0.5) * 0.3 * sk, w: sk * 0.3, ang: h(3) * 360, low: true, seed: PR.NUTSEED + i % 9 }); }
  const nut = (q) => PR.peanut({ x: q.x, y: q.y, w: q.w, ang: q.ang, seed: q.seed, shadow: q.low ? 0.9 : 0 }), lie = N.filter((q) => q.low).sort((a, b) => a.y - b.y).map(nut).join(""), air = N.filter((q) => !q.low).map(nut).join("");
  return wrap(TP.push(B ? 1.02 : 1.04, [540, 900], 5 * Math.sin(t * 13), 7 * Math.sin(t * 19)), Y.back + Y.mid + lie + g.svg + S.svg + g.hands + air + Y.front + Y.light + moonpool(hx, hy + k * 1.2, k * 2.2, k * 3, 0.22));
}

// ---------------------------------------------------------------- 31A: she looks under the bed: nobody
function look31(x, t) {
  const c = x.cue, dn = fast(x.t0 - 0.06, c.kneel31 + 0.3, t), R = TR.room("LOOK", { t }), [bx, by, br] = V.LOOK.bowl, [gx, gy, gh] = V.LOOK.glass, land = ring(t - c.kneel31 - 0.2, 20, 7), a = c.kneel31 + 0.34, L = l2(l2([-0.3, 0.6], [-0.9, 0.9], ss(a - 0.2, a, t)), [0.8, 1], ss(a + 0.22, a + 0.38, t)), end = ss(x.f1 - 0.36, x.f1 - 0.12, t);
  const p = { x: 600, y: 900 - 170 * (1 - dn) + 9 * land, k: V.LOOK.girl[2] }, sk = [p.x + 196, p.y + 330];
  const g = P("girl", { ...p, t, pose: "kneelLook", yaw: -12 + 22 * ss(a + 0.22, a + 0.4, t) - 8 * end, roll: -16 + 10 * end, pitch: 6 - 16 * end, expr: { from: "run", to: "empty", u: ss(a - 0.2, a + 0.1, t) }, look: l2(L, [0, -0.9], end), mark: true, hands: { R: { at: [sk[0] - 24, sk[1] - 10], pose: "hold", aim: [-0.8, 0.5, 0.3], z: 0.75 } } });
  const S = PR.sack({ x: sk[0], y: sk[1] + 40, w: 270, full: 0.1, torn: 1, t }), GX = gx - 30, GY = gy + 122, GH = gh * 1.36, Bw = PR.bowl({ x: bx, y: by, r: br, view: "side", n: 0 }), Gl = PR.glass({ x: GX, y: GY, h: GH, lying: true, teeth: false, empty: true, roll: 0, t }), GG = lieGlass(GX, GY, GH, Gl.at.mouth, t);
  return wrap(TP.push(lerp(1.02, 1.12, fu(x, t)), [560, 1150], 0, 6 * land), R.back + g.back + g.front + S.svg + g.hands + (R.mid ?? "") + GG.wet + Gl.svg + GG.lit + Bw.back + Bw.nuts + Bw.front + R.front + R.light + moonpool(480, 1400, 480, 300, 0.26) + moonpool(600, 900, 380, 420, 0.16));
}
// the fallen glass must be read as a glass: a wet patch with the moon in it, a thick bright rim, two long lights on the wall, the heavy bottom. x = its middle, y = the floor, m = the middle of its mouth
function lieGlass(x, y, h, m, t) {
  const x0 = x - h / 2, up = (u, v) => [lerp(x0, m[0], u), lerp(y - h * 0.255, m[1], u) + v * h * lerp(0.25, 0.31, u)], ry = h * 0.3, rx = h * 0.085, rim = PR.oval(m[0], m[1], rx, ry), lw = Math.max(5, h * 0.022);
  const pud = [[m[0] - h * 0.55, y + h * 0.02], [m[0] - h * 0.1, y - h * 0.06], [m[0] + h * 0.3, y - h * 0.05], [m[0] + h * 0.52, y + h * 0.05], [m[0] + h * 0.42, y + h * 0.17], [m[0] + h * 0.12, y + h * 0.2], [m[0] - h * 0.2, y + h * 0.3], [m[0] - h * 0.52, y + h * 0.22], [m[0] - h * 0.8, y + h * 0.14]], sh = pud.map(([a, b]) => [lerp(m[0] - h * 0.1, a, 0.8), lerp(y + h * 0.09, b, 0.62)]);
  const wet = PR.fill(PR.C(pud), E.ink, 0.6) + PR.fill(PR.C(sh), mix(M.water, M.nightL, 0.35), 0.75) + PR.fill(PR.taperLine([[m[0] - h * 0.42, y + h * 0.17], [m[0] - h * 0.1, y + h * 0.15], [m[0] + h * 0.26, y + h * 0.08 + 1.5 * Math.sin(t * 3)]], h * 0.035), E.glint, 0.95) + PR.fill(PR.taperLine([[m[0] - h * 0.24, y + h * 0.23], [m[0] - h * 0.05, y + h * 0.22], [m[0] + h * 0.08, y + h * 0.18]], h * 0.02), E.moonL, 0.9);
  const lit = PR.fill(PR.C([up(0.02, -0.96), up(0.5, -0.98), up(1, -1), up(1, 0.98), up(0.5, 0.96), up(0.02, 0.9)], true, 0.3), M.glassL, 0.13) + PR.fill(rim, E.moon, 0.22) + PR.line(rim, E.ink, lw * 2.3) + PR.line(rim, M.glassL, lw * 1.25) + PR.fill(PR.taperLine([up(0.1, -0.7), up(0.5, -0.72), up(0.88, -0.74)], h * 0.05), E.glint, 0.95) + PR.fill(PR.taperLine([up(0.18, 0.5), up(0.5, 0.52), up(0.72, 0.52)], h * 0.028), M.glassL, 0.8) + PR.fill(PR.taperLine([up(0.05, -0.75), up(-0.015, 0), up(0.05, 0.78)], h * 0.055), M.glassL, 0.85);
  return { wet, lit };
}
// 31B: the sack slides out of her arms, flat; one is left
function sack31(x, t) {
  const c = x.cue, R = TR.room("SACK", { t }), u = 0.95 * clamp((t - c.drop31 + 0.1) / (c.flat31 - c.drop31 + 0.1)) + 0.05 * ss(c.flat31, c.flat31 + 0.2, t), hang = 1 - ss(x.f0 - 0.1, c.drop31 + 0.02, t), S = PR.sack({ x: V.SACK.sack[0], y: V.SACK.sack[1], w: V.SACK.sack[2], mode: "fall", u, t }), v = clamp((t - c.nut31[0]) / (c.nut31[1] - c.nut31[0])), N = v > 0 ? PR.roll31({ u: v }).svg : "", open = ss(x.f0 - 0.05, c.drop31 + 0.06, t), lift = 560 * ss(c.drop31 + 0.02, c.flat31 + 0.1, t);
  const hand = (side) => { const X = 500 + side * (214 + 50 * open), Y0 = 330 - lift; return TH.kidHand({ who: "girl", x: X, y: Y0, w: 172, dir: 90 + side * 14, side: "back", hand: side < 0 ? "L" : "R", open: lerp(0.35, 0.95, open), from: [X + side * 150, -420], sleeve: 0, pose: "open" }).svg; };
  return wrap(TP.push(lerp(1.0, 1.1, ss(0, 1, fu(x, t))), [600, 1300], 0, 7 * ring(t - c.flat31, 40, 10)), R.back + (R.mid ?? "") + move(0, -120 * hang, S.svg) + N + hand(-1) + hand(1) + R.front + R.light + moonpool(580, 1180, 560, 480, 0.24));
}

// ---------------------------------------------------------------- 32: "Grandma? What are you eating?"
function up32(x, t) {
  const c = x.cue, up = ss(x.t0 + 0.02, x.t0 + 0.34, t), dread = ss(c.still32 + 0.02, c.still32 + 0.4, t), end = ss(x.t1 - 0.42, x.t1 - 0.1, t), R = TR.room("GIRLUP", { t });
  const g = P("girl", { ...who("GIRLUP", "girl"), y: V.GIRLUP.girl[1] + 26 - 30 * up + 10 * dread, x: 540 - 14 * dread, t, pose: "face", yaw: lerp(14, -9, up), pitch: lerp(12, -15, up), roll: 2 * up - 3 * dread, expr: { from: "empty", to: "up", u: up }, look: [0, -0.25 * end], talk: x.talk("L23", t), tear: 0.3 * end, tremble: 0.3 * dread });
  return wrap(TP.push(lerp(1.02, 1.12, x.u) + 0.02 * dread, [540, 1040]), R.back + g.svg + (R.mid ?? "") + R.front + R.light + moonpool(500, 1000, 470, 560, 0.18));
}

// ---------------------------------------------------------------- 33: "Something better, darling."
function dark33(x, t) {
  const c = x.cue, wake = ss(x.t0 - 0.05, x.t0 + 0.24, t), eat = ss(c.smile33 + 0.05, c.smile33 + 0.35, t), R = TR.room("DARK", { t, moon: 1 });
  const lam = ss(x.t0 + 0.05, x.t0 + 0.4, t), st = { x: V.DARK.gran[0], k: V.DARK.gran[2], y: V.DARK.gran[1] - 30 + 34 * wake, lid: 0.9 * wake, look: [lerp(-0.7, 0.05, wake), 1], smile: 1 - 0.85 * eat, cheek: eat, ...J(x), talk: x.talk("L24", t), stripes: 0.9, roll: 5 * ss(x.at("L24") - 0.1, x.voEnd("L24"), t) - 5 * eat, pitch: 5 * wake }, g = GR.gran({ view: "DARK", pose: "dark", ...st });
  // a scrap of moonlight lies over mouth and cheek, so that the teeth shine and the cheek is seen working: the same head once more, only there
  const h = GR.head(st), id = TL.uid("ck"), [X, Y] = h.at.cheek, [mx, my] = h.at.mouth, q = st.k * (0.235 + 0.02 * x.chew.pulse), z = st.k, hid = TL.uid("hd");
  const lit = `<defs><g id="${hid}">${h.front}</g><clipPath id="${id}"><path d="${PR.C([[X - q * 0.75, Y - q * 0.45], [X - q * 0.1, Y - q * 1.0], [X + q * 0.8, Y - q * 0.8], [X + q * 1.15, Y], [X + q * 0.7, Y + q * 0.85], [X - q * 0.1, Y + q * 0.95], [X - q * 0.7, Y + q * 0.4]])}"/></clipPath><clipPath id="${id}m"><path d="${PR.C([[mx - z * 0.4, my - z * 0.13], [mx - z * 0.15, my - z * 0.15], [mx + z * 0.15, my - z * 0.15], [mx + z * 0.4, my - z * 0.14], [mx + z * 0.36, my + z * 0.1], [mx + z * 0.12, my + z * 0.22], [mx - z * 0.12, my + z * 0.22], [mx - z * 0.36, my + z * 0.1]])}"/></clipPath></defs><g clip-path="url(#${id}m)" opacity="${TL.n(0.5 * lam * (1 - 0.5 * eat))}"><use href="#${hid}"/></g><g clip-path="url(#${id})" opacity="${TL.n(lerp(0.3 * lam, 0.85, eat))}"><use href="#${hid}"/></g>`;
  return wrap(TP.push(lerp(1.05, 1.2, ss(0, 1, x.u)), [540, 860]), R.back + moonpool(540, 760, 860, 1080, 0.92) + g.back + g.front + lit + (R.mid ?? "") + R.front + R.light + moonpool(590, 900, 400, 460, 0.34 + 0.06 * eat) + moonpool(500, 1700, 850, 420, 0.4));
}

// ---------------------------------------------------------------- 34: a very small hand takes hers
function hand34(x, t) {
  const c = x.cue, come = fast(x.t0 - 0.12, c.hand34 + 0.22, t), turn = ss(c.hand34 + 0.16, c.hand34 + 0.5, t), hu = ss(c.hush34 - 0.3, c.hush34, t), pt = ss(c.point34 - 0.22, c.point34 + 0.08, t), R = TR.room("SOUTH", { t, door: 1 });
  const JJ = [612, 1690], b = { x: lerp(960, 730, come), y: 1162 + 16 * Math.sin(come * 9) * (1 - come), k: V.SOUTH.boy[2] }, up = ss(c.point34 + 0.02, c.point34 + 0.3, t);
  const mouth = [b.x - 14, b.y + 94], sky = [b.x + 232, b.y - 150], low = [b.x + 170, b.y + 520], tip = pt > 0 ? l2(mouth, sky, pt) : l2(low, mouth, hu);
  const girl = P("girl", { ...who("SOUTH", "girl"), x: 384 + 12 * turn, t, yaw: lerp(-8, 24, turn), roll: lerp(-1, 6, turn), pitch: lerp(-10, 12, turn) - 12 * up, expr: { from: "up", to: "tears", u: turn }, look: l2(l2([-0.1, -0.6], [0.8, 0.75], turn), [0.1, -0.9], up), tear: ss(c.hand34 + 0.4, c.point34, t), mark: true, hands: { R: { at: JJ, pose: "hold", aim: [0.15, 1, 0.1], z: 0.05 } } });
  const boy = P("boy", { ...b, t, yaw: lerp(-30, -10, hu) - 10 * pt, pitch: -7 * hu - 5 * pt, expr: "hush", blink: 0, look: [-0.5 * (1 - pt), -0.5 + -0.4 * pt], hands: { L: { at: l2([lerp(860, 612, come), 1640], JJ, come), pose: "fist", aim: [-0.1, 1, 0.1], z: 0.15 }, R: { at: tip, pose: "point", aim: l2([lerp(0.1, -0.12, hu), lerp(1, -1, hu)], [0.18, -1], pt).concat(0.15), z: 0.55, swing: lerp(14, 40, hu), top: true, touch: pt > 0 || hu < 1 ? undefined : { id: "boy" } } } });
  return wrap(TP.push(lerp(1, 1.07, ss(0, 1, x.u)), [560, 1080]), R.back + girl.svg + boy.svg + (R.mid ?? "") + girl.hands + boy.hands + R.front + R.light + moonpool(560, 1050, 520, 620, 0.16));
}

// her upper lip and upper teeth once more over the tail: what she holds is IN her mouth, not before it. [half width, how far below the middle of the mouth]
// whole pixels for hands and tail that hold still: a third of the weight (only paths written in absolute numbers)
const slim = (s) => s.replace(/ d="[^"a-z]+"/g, (m) => m.replace(/\d+\.\d+/g, (q) => String(Math.round(+q))));
// big quiet shapes (her jacket and shawl, the children from behind) on whole pixels: every point is rounded where it lies, nothing adds up along the path; written relative
const NARG = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
const still = (svg) => svg.replace(/ d="([^"]+)"/g, (_, d) => {
  let x = 0, y = 0, X = 0, Y = 0, sx = 0, sy = 0, SX = 0, SY = 0, out = ""; const R = Math.round, put = (L) => L.map((v, i) => (i && v >= 0 ? " " : "") + v).join("");
  for (const [, c0, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const rel = c0 === c0.toLowerCase(), k = c0.toLowerCase(), n = NARG[k]; if (k === "z") { out += "z"; x = sx; y = sy; X = SX; Y = SY; continue; }
    const N = k === "a" ? [...rest.matchAll(/([-\d.]+?)[ ,]*([-\d.]+)[ ,]+([-\d.]+)[ ,]+([01])[ ,]*([01])[ ,]*(-?(?:\d+\.?\d*|\.\d+))[ ,]*(-?(?:\d+\.?\d*|\.\d+))/g)].flatMap((m) => m.slice(1, 8).map(Number)) : (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
    for (let i = 0; i + n <= N.length; i += n) { const q = N.slice(i, i + n); let kk = k;
      if (k === "a") { const nx = rel ? x + q[5] : q[5], ny = rel ? y + q[6] : q[6], A = R(nx), B = R(ny); out += `a${q[0]} ${q[1]} ${q[2]} ${q[3]} ${q[4]} ${A - X} ${B - Y}`; [x, y, X, Y] = [nx, ny, A, B]; continue; }
      const P = k === "h" ? [[rel ? x + q[0] : q[0], y]] : k === "v" ? [[x, rel ? y + q[0] : q[0]]] : Array.from({ length: n / 2 }, (_, j) => (rel ? [x + q[2 * j], y + q[2 * j + 1]] : [q[2 * j], q[2 * j + 1]])), e = P[P.length - 1]; if (k === "m" && i) kk = "l";
      const I = P.map((p) => p.map(R)), E_ = I[I.length - 1]; out += kk === "h" ? `h${E_[0] - X}` : kk === "v" ? `v${E_[1] - Y}` : (kk === "m" && !out ? `M${put(E_)}` : kk + put(I.flatMap(([a, b]) => [a - X, b - Y]))); [x, y] = e; [X, Y] = E_; if (kk === "m") { [sx, sy] = e; [SX, SY] = E_; } } }
  return ` d="${out}"`; });
const headOnce = (g) => { g.id ??= TL.uid("hd"); return `<g id="${g.id}">${g.front}</g>`; };   // drawn once, shown twice: no second 200 KB
const lipOver = (g, [X, Y], w, d) => { const id = TL.uid("lp"); return `<clipPath id="${id}"><path d="${PR.C([[X - w, Y - w * 1.2], [X + w, Y - w * 1.2], [X + w * 0.8, Y - d * 0.4], [X + w * 0.45, Y + d], [X, Y + d * 1.25], [X - w * 0.45, Y + d], [X - w * 0.8, Y - d * 0.4]])}"/></clipPath><g clip-path="url(#${id})"><use href="#${g.id}"/></g>`; };
// the loop that held him: fallen open on the boards like a dropped rope, nothing in it, its end lies away from its beginning
const SLACK35 = [[540, 2975], [528, 3105], [410, 3182], [235, 3204], [100, 3305], [140, 3440], [300, 3478], [430, 3512], [560, 3462], [598, 3360], [530, 3285]];
// ---------------------------------------------------------------- 35: the moon comes out: what she is eating
function tall35(x, t) {
  const c = x.cue, mo = ss(c.moon35, c.moon35 + 0.55, t), p = clamp((t - c.pan35[0]) / (c.pan35[1] - c.pan35[0])), e = p * p * p * (p * (6 * p - 15) + 10), cam = 1980 * e - 26 * bell(0, 0.14, p) + 26 * clamp((t - c.pan35[1]) / 0.8), R = TR.room("TALL", { t, moon: 0.15 + 0.85 * mo, cam });
  const seeG = cam < 1500, g = seeG ? GR.gran({ view: "TALL", pose: "sit", cut: 1420, open: 0.3 + 0.12 * x.chew.open, cheek: 0.85, ...J(x), lid: 0, stripes: 1 }) : null;
  const m = g ? g.at.mouth : [540, 880], T = TC.eat35({ t, chew: x.chew.pulse, cam, mouth: [m[0], m[1] - 44], cuffL: g?.at.cuffL ?? null, cuffR: g?.at.cuffR ?? null, slack: SLACK35 }), st = ss(c.pan35[1] + 0.06, c.pan35[1] + 0.36, t), F = cam > 900 ? TC.foot({ at: V.TALL.foot, curl: 0.9 * Math.max(0, Math.sin((t - c.pan35[1] + 0.12) * 17)) * bell(c.pan35[1] - 0.2, c.pan35[1] + 0.12, t) + 0.8 * bell(c.pan35[1] + 0.34, x.t1 + 0.12, t) }) : null;
  const inner = R.back + (g ? g.back + headOnce(g) : "") + (R.mid ?? "") + slim(T.back) + (g ? lipOver(g, [m[0], m[1] - 80], 330, 6) : "") + (F ? wrap(`translate(${TL.n(2 * V.TALL.foot[0] + 186 + 62 * st)} ${TL.n(-34 * Math.sin(Math.PI * st) - 6 * st)}) scale(-1 1)`, F.svg) : "") + slim(T.front) + R.front + R.light + (cam < 1000 ? moonpool(500, 860, 620, 560, 0.2 * mo) : "") + (cam > 1300 ? moonpool(560, 3290, 560, 330, 0.24) : "");
  return wrap(TP.push(lerp(1.08, 1, ss(0, 0.3, x.u)), [540, 900]), wrap(`translate(0 ${TL.n(-cam)})`, inner));
}

// ---------------------------------------------------------------- 36: the end of the tail moves in her hand
// B: she notices it herself. Her hands open, what she had in her mouth falls out, heavy, and slides away over the quilt; the mouth stays open; then her eyes come up
function end36(x, t) {
  const c = x.cue, A = x.framing === "A", R = TR.room("END", { t }), fl = t < c.flick36 ? 0 : Math.max(0, Math.sin((t - c.flick36) * 17)) * Math.exp(-(t - c.flick36) * (A ? 1.6 : 2.6)), dn = ss(c.down36 - 0.02, c.down36 + 0.34, t), lo = ss(c.down36 - 0.1, c.down36 + 0.4, t);
  const F0 = c.fall36, let_ = A ? 0 : fast(F0 - 0.1, F0 + 0.06, t), drop = A ? 0 : fall(F0 - 0.02, F0 + 0.15, t), slide = A ? 0 : 1.02 * fall(F0 + 0.1, F0 + 0.58, t), thud = ring(t - F0 - 0.15, 24, 8), gape = ss(F0 - 0.08, F0 + 0.04, t), up = ss(F0 + 0.2, F0 + 0.5, t), sh = ss(F0 + 0.16, F0 + 0.64, t);
  const g = GR.gran({ view: "END", pose: "sit", cut: 1230, ...J(x), cheek: 1 - 0.45 * gape - 0.3 * up, open: (0.3 + 0.1 * x.chew.open) * (1 - lo) + 0.36 * gape * (1 - 0.3 * up), pitch: 16 * dn - 23 * up, lid: 0.9 * ss(c.down36 - 0.12, c.down36 + 0.2, t), look: [lerp(-0.7, 0, up), lerp(1, 0.75, up)], shawl: 1 - sh, earL: lerp(-0.9, 0.7, ss(F0 + 0.4, F0 + 0.75, t)), earR: lerp(-1, 0.5, ss(F0 + 0.48, F0 + 0.85, t)), stripes: 1 });
  const T = TC.eat35({ view: "END", flick: fl, lower: lo, let: let_, drop, slide, chew: x.chew.pulse, mouth: [g.at.mouth[0], g.at.mouth[1] - 20 * (1 - lo)], cuffL: g.at.cuffL, cuffR: g.at.cuffR, elbowL: [84, 1262], elbowR: [996, 1262], t }); let kids = "";
  if (!A) { const H = [533, 1985], flinch = ss(F0 + 0.02, F0 + 0.2, t), a = P("girl", { ...who("END", "girl"), t, yaw: 176, noLegs: true, roll: -2 * flinch, expr: "frozen", mark: true, hands: { R: { at: H, pose: "hold", aim: [0.1, 1, 0], z: 0 } } }), b = P("boy", { ...who("END", "boy"), y: 1652 + 8 * flinch, x: 670 - 14 * flinch, t, yaw: 184, noLegs: true, expr: "still", hands: { L: { at: H, pose: "fist", aim: [-0.1, 1, 0], z: 0.1 } } }); kids = still(a.svg + b.svg); }
  const z = A ? TP.push(lerp(1.4, 1.52, fu(x, t)), [0, 900]) : TP.push(lerp(1.05, 1.17, ss(0, 1, fu(x, t))), [540, 1000], 0, 5 * thud);
  const pic = wrap(z, R.back + still(g.back) + headOnce(A ? g : Object.assign(g, { front: slim(g.front) })) + (R.mid ?? "") + (slide < 1 ? slim(T.back) : "") + (lo < 0.5 ? lipOver(g, [g.at.mouth[0], g.at.mouth[1] - 40], 165, 3) : "") + slim(T.front) + kids + R.front + R.light + moonpool(500, 820, 520, 560, 0.14)).replace(/ stroke-line(cap|join)="round"/g, "");
  return `<g stroke-linecap="round" stroke-linejoin="round">${pic}</g>`;
}

// ---------------------------------------------------------------- 37: her arm comes in over them, sleeve and shawl, and lays the door shut. He looks down and opens his fist: one is left
// the corner of her shawl that hangs in over the arm: red, white blossoms, a torn fringe
function shawlTip(x, y, w, t) {
  const q = 6 * Math.sin(t * 1.9), E_ = [[x - w * 0.62, y - 260], [x - w * 0.6, y + 40], [x - w * 0.42, y + 128], [x - w * 0.16 + q * 0.5, y + 170], [x + w * 0.1 + q, y + 262], [x + w * 0.3 + q * 0.6, y + 176], [x + w * 0.56, y + 96], [x + w * 0.72, y - 60], [x + w * 0.7, y - 260]], d = PR.C(E_, true, 0.5), id = TL.uid("sh"); let fr = "", fl = "";
  for (let i = 1; i < 26; i++) { const v = i / 26 * 5.4 + 1.2, k = Math.min(6, Math.floor(v)), p = l2(E_[k], E_[k + 1], v - k), l = 30 + 26 * TL.hash(i * 3.3); fr += PR.O([p, [p[0] + 3 * Math.sin(i + t * 2), p[1] + l * 0.5], [p[0] + (TL.hash(i) - 0.5) * 16 + q * 0.4, p[1] + l]]); }
  for (const [u, v, r] of [[-0.36, 20, 20], [0.02, 96, 23], [0.42, 30, 21], [0.14, -34, 19], [0.13, 196, 13]]) for (let i = 0; i < 5; i++) { const an = i * 1.257 + u * 5, X = x + u * w + q * 0.4, Y = y + v; fl += PR.C([[X, Y], [X + Math.cos(an - 0.42) * r * 0.8, Y + Math.sin(an - 0.42) * r * 0.8], [X + Math.cos(an) * r * 1.15, Y + Math.sin(an) * r * 1.15], [X + Math.cos(an + 0.42) * r * 0.8, Y + Math.sin(an + 0.42) * r * 0.8]]); }
  return PR.line(fr, E.ink, 9) + PR.line(fr, M.shawlD, 4.5) + `<clipPath id="${id}"><path d="${d}"/></clipPath>` + PR.fill(d, M.shawl) + `<g clip-path="url(#${id})">${PR.fill(PR.C([[x + w * 0.24, y - 270], [x + w * 0.3, y + 20], [x + w * 0.12, y + 280], [x + w * 0.8, y + 240], [x + w * 0.9, y - 270]]), M.shawlD, 0.7) + PR.fill(PR.C([[x - w * 0.7, y - 270], [x - w * 0.5, y - 40], [x - w * 0.5, y + 110], [x - w * 0.36, y + 30], [x - w * 0.42, y - 270]]), M.shawlL, 0.6) + PR.fill(fl, M.flower ?? E.moonL, 0.9) + PR.line(PR.O([[x - w * 0.14, y - 260], [x - w * 0.1, y - 40], [x + w * 0.02, y + 130]]) + PR.O([[x + w * 0.34, y - 260], [x + w * 0.3, y - 60], [x + w * 0.16, y + 160]]), E.ink, 5, 0.55)}</g>` + PR.pen(d, 9, 5);
}
function shut37(x, t) {
  const c = x.cue, shut = ss(x.t0 + 0.08, c.shut37, t) ** 1.3, flat = ss(c.shut37 - 0.05, c.latch37, t), eyes = ss(c.shut37 - 0.1, c.shut37 + 0.12, t), R = TR.room("SHUT", { t, door: 1 - shut }), H = [548, 1830], jolt = ring(t - c.shut37, 30, 9), o = c.open37, dn = ss(o - 0.05, o + 0.14, t), op = ss(o + 0.08, o + 0.34, t), back = ss(o + 0.46, o + 0.64, t), rise = ss(c.shut37 + 0.08, o + 0.1, t);
  const a = P("girl", { ...who("SHUT", "girl"), y: V.SHUT.girl[1] - 5 * jolt, t, yaw: 6 + 8 * dn, pitch: -4 * back + 5 * dn * (1 - back), expr: "frozen", look: l2(l2([0, -0.2], [0.95, 0], eyes), [0.9, 0.85], dn), mark: true, hands: { R: { at: H, pose: "hold", aim: [0.1, 1, 0.1], z: 0.05 } } });
  // his free hand: a small fist before his chest; it turns up and opens
  const N = [lerp(842, 806, rise), lerp(1800, 1592, rise)], b = P("boy", { ...who("SHUT", "boy"), y: 1394 - 5 * jolt, t, yaw: -4 + 12 * dn * (1 - back), pitch: 17 * dn * (1 - back) - 6 * back, expr: "still", look: l2(l2(l2([0, -0.2], [-0.95, -0.1], eyes), [0.35, 1], dn), [0, -0.3], back), tremble: 0.3, hands: { L: { at: H, pose: "fist", aim: [-0.1, 1, 0.1], z: 0.15 }, R: { at: N, pose: "fist", to: "open", u: op, aim: l2([-0.5, -0.75], [-0.3, -0.62], op).concat(lerp(0.45, 0.7, op)), palm: [0, lerp(-0.2, -0.75, op), 0.8], z: 0.62, swing: 34, touch: { id: "boy" } } } });
  const hp = l2(b.at.wristR, b.at.tipR, 0.44), seen = ss(0.3, 0.8, op), NUT = seen > 0.01 ? PR.peanut({ x: hp[0], y: hp[1] - 4, w: lerp(34, 96, seen), ang: lerp(-60, -24, seen), seed: PR.NUTSEED, light: "moon" }) : "";
  // the arm: shoulder above the frame at the left, torn blue sleeve, elbow low over the girl, the palm flat on the leaf; it goes with the leaf and stays
  const go = ss(x.t0 - 0.16, x.t0 + 0.2, t), px = lerp(lerp(760, 700, go), 572, ss(0.25, 1, shut)), py = lerp(560, 690, ss(0, 1, shut)) + 3 * jolt, w = V.SHUT.ghand[2] * 0.94;
  const el = [lerp(250, 176, shut), lerp(800, 806, shut)], D = TH.reach({ x: px, y: py, w: w * lerp(0.94, 1, flat), dir: lerp(-30, -64, flat), side: 180, hand: "R", open: lerp(0.8, 1, flat), spread: lerp(0.6, 1.2, flat), claws: 0.35 * flat, stripes: 1, from: [330, -420], joints: [el], near: 1.5, sleeve: 780 });
  const press = PR.fill(PR.C(D.at.pads.concat([D.at.wrist]).map(([X, Y]) => [X + 26 - 12 * flat, Y + 40 - 18 * flat]), true, 0.3), E.ink, 0.34 * shut);
  const z = lerp(1, 1.55, ss(c.latch37 - 0.05, x.t1 + 0.1, t));
  return wrap(TP.push(z, [610, 1300], 0, 4 * jolt), R.back + press + a.svg + b.svg + (R.mid ?? "") + a.hands + b.hands + NUT + D.svg + shawlTip(330, 40, 300, t) + R.front + R.light + moonpool(510, 1180, 470, 480, 0.2) + moonpool(hp[0], hp[1], 210, 190, 0.3 * op));
}

// ---------------------------------------------------------------- 38: the last peanut
function last38(x, t) {
  const c = x.cue, v = V.LAST, come = fast(c.face38[0] - 0.2, c.face38[1] + 0.05, t), cl = clamp((t - c.claw38[0]) / (c.claw38[1] - c.claw38[0])), hold = ss(c.face38[0] + 0.25, c.hold38 + 0.12, t), ask = x.at("L25"), jaw = ss(x.voEnd("L25") + 0.03, x.f1 - 0.02, t), R = TR.room("LAST", { t });
  const g = GR.gran({ view: "LAST", pose: "loom", y: v.gran[1] - 330 * (1 - come), shawl: 0, cheek: 0, ...J(x, 0), pitch: lerp(-8, 8, come) + 3 * ss(c.hold38, ask, t), roll: 3 * ss(c.hold38, ask, t), lid: 1, look: l2([-0.75, 1], [0.15, 1], ss(c.hold38, c.hold38 + 0.35, t)), open: 0.34 * jaw, stripes: 1, earL: -0.7 * ss(ask - 0.3, ask, t), earR: -0.5 * ss(ask - 0.2, ask + 0.1, t), last: 1 });
  const tip = [lerp(500, v.khand[0], hold) + 3.5 * Math.sin(t * 47), lerp(1640, v.khand[1], hold) + 3 * Math.sin(t * 41 + 1)], boy = P("boy", { ...who("LAST", "boy"), t, pose: "holdUp", yaw: 66, pitch: lerp(-6, -18, come), expr: "peanut", talk: x.talk("L25", t), tremble: 0.5, reach: tip });
  const girl = P("girl", { ...who("LAST", "girl"), x: 118, t, pose: "stand", bodyYaw: 70, yaw: 58, pitch: lerp(-2, -12, come), expr: "hide", tremble: 0.3, mark: true }), N = PR.peanut({ x: tip[0] + 6, y: tip[1] - 36, w: 128, ang: -62, seed: PR.NUTSEED, light: "moon" });
  return wrap(TP.push(lerp(1.0, 1.1, ss(0, 1, fu(x, t))), [590, 1000]), R.back + g.back + g.front + (R.mid ?? "") + (cl > 0 ? TC.claw38({ u: cl, t }).svg : "") + girl.svg + boy.back + boy.front + N + boy.hands + R.front + R.light + moonpool(tip[0], tip[1] - 40, 300, 300, 0.34 * hold));
}

const SHOTS = {
  27: (x, t) => (x.framing === "A" ? table27 : x.framing === "B" ? edge27 : mouth27)(x, t),
  28: (x, t) => (x.framing === "T" ? tail28 : boy28)(x, t),
  29: yard29, 31: (x, t) => (x.framing === "A" ? look31 : sack31)(x, t), 38: last38,
  30: door30, 32: up32, 33: dark33, 34: hand34, 35: tall35, 36: end36, 37: shut37,
};
export function draw(shot, t, x) { PP.resetIds(); return SHOTS[shot](x, t); }
