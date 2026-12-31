// After you (Betobeto-san): THE SCENES, part C: shots 28-40b, the open snow, the door and the ending (SC, 23 Dec 2026). Sets = legend-bt-storm / room / house, people = base/people/betobeto, Mio of ice = CAST/bt-mice, belt = SB's legend-bt-scene-b.
// ============================== USAGE ==============================
//   import * as C from "./legend-bt-scene-c.mjs";      C.draw(shot, t, x) -> the frame body (the board has done resetIds + BT.mood and adds grade, vignette, grain)
//   Framings, each a plain state -> whole frame body:
//     whirl 28 | behind 29 34b (Taro under the arch of snow) | aside 30 | high 31a | free 31b | next 31c | stamp 32 | chase 33 | shake 35b | roar 36 | bolt 37 | cut 38 | goes 39 | eyes 40a | last 40b;  34a, 35a = B.belt
//   Every state: { t, cam: { z, at, d, rot }, .. } + taro / mio = options handed on to person3 / MI.mice
// Pure functions of their numbers: no state, no random, no clock. Times come from the kit x (cues, words, LINE), never bare.
// ===================================================================
import * as BT from "./legend-bt-look.mjs";
import * as BP from "./legend-bt-plan.mjs";
import * as SM from "./legend-bt-storm.mjs";
import * as RM from "./legend-bt-room.mjs";
import * as HS from "./legend-bt-house.mjs";
import * as PR from "./legend-bt-props.mjs";
import * as FP from "./legend-bt-prints.mjs";
import * as MI from "./folklore/cast/bt-mice.mjs";
import { scatter } from "./folklore/cast/bt-mice-parts.mjs";
import { person3 } from "./folklore/base/people/betobeto.mjs";
import { belt, eio, mv, keys, kick, bump } from "./legend-bt-scene-b.mjs";
const { M, E, lerp, clamp, mix, hash } = BT, V = BP.VIEWS, PI = Math.PI, D = PI / 180;

// ---------------------------------------------------------------- small tools
const all = (q) => q.back + q.front + q.claws;
const at = (v, w, o = {}) => { const h = V[v].heads[w]; return { x: h.x, y: h.y, k: h.k, yaw: h.yaw, ...o }; };
const camera = (c, s) => `<g transform="${BP.cam(c?.z ?? 1.03, c?.at ?? [540, 960], c?.d ?? [0, 0], c?.rot ?? 0)}">${s}</g>`;
const taro = (move, tt, view, o) => person3("taro", move, tt, view, o);
const wind = (t, a = 1) => [a * (3.2 * Math.sin(t * 2.3) + 1.6 * Math.sin(t * 5.1 + 1)), a * (2.4 * Math.sin(t * 1.9 + 2) + 1.2 * Math.sin(t * 4.3))];      // the storm leans on the camera
const hits = (t, L, a, dur = 0.32) => { let x = 0, y = 0; for (const c of L) { x += kick(t, c, a * 0.6, dur, 15); y += kick(t, c, a, dur, 11); } return [x, y]; };
const add = (...L) => L.reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]);
const word = (x, id, w, n = 0) => { const L = x.LINE[id].abs.filter((q) => q[0] === w); return L[n][1]; };
const wordEnd = (x, id, w, n = 0) => { const L = x.LINE[id].abs.filter((q) => q[0] === w); return L[n][2]; };
// single breaths: [[born, size], ...] from a mouth; hold = seconds one lives
const breaths = (t, m, dir, L, hold = 1.1, op = 1) => L.map(([b, size], i) => { const u = (t - b) / hold; return u <= 0 || u >= 1 ? "" : PR.puff({ x: m[0], y: m[1], dir, u, size, seed: 3 + i * 5, op }); }).join("");
const fl = (d, c, a = 1) => (d ? `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
// clods of snow that jump up from a line and fall again: s = seconds since the hit
const hop = (s, x0, x1, y, h, n, sd, r = 7) => { if (s <= 0 || s > 0.7) return ""; let a = "", b = ""; for (let i = 0; i < n; i++) { const e = (q) => hash(sd + i * 3.7 + q * 9.1), v = h * (0.35 + 0.65 * e(1)), T = 0.35 + 0.3 * e(2), u = s / T; if (u >= 1) continue; const X = lerp(x0, x1, (i + e(3)) / n) + (e(4) - 0.5) * 90 * u, Y = y + 24 * (e(5) - 0.5) - v * 4 * u * (1 - u), z = r * (0.5 + e(6)); const d = `M${X - z | 0} ${Y | 0}l${z | 0} ${-z | 0}l${z * 1.1 | 0} ${z * 0.8 | 0}l${-z * 0.7 | 0} ${z | 0}Z`; if (i % 3) a += d; else b += d; } return fl(a, mix(M.snowL, "#ffffff", 0.6)) + fl(b, M.snow); };

// ================================================================= 28 WHIRL
export function whirl(st) {
  const { t, lamp, person: p, cam, over = "" } = st, L = lamp ?? {}, S = SM.storm("WHIRL", t, { lamp: L.lit > 0.02 ? { x: L.x, y: L.y, r: 330, a: L.lit, gy: 1560 } : undefined, power: st.power ?? 1 });
  let ln = null; const held = L.held ? { R: (g) => { ln = PR.lantern({ x: g[0] + L.dx, y: g[1] + L.dy, r: L.r, t, lit: L.lit, out: L.out, swing: L.swing, stick: { hand: g } }); return ln.back; } } : undefined;
  const m = taro(p.move ?? "whirl", p.tt, "WHIRL", { ...p, held });
  const free = !L.held && L.x < 1300 ? PR.lantern({ x: L.x, y: L.y, r: L.r, t, lit: L.lit, out: L.out, lie: L.lie, roll: L.roll, ang: L.ang }) : null;
  return camera(cam, S.back + SM.fall(t, "WHIRL", "back", { shot: 28 }) + S.mid + m.svg + over + (st.air?.(m.at) ?? "") + S.front + (free ? free.back + free.front : ln ? ln.front : "") + SM.fall(t, "WHIRL", "front", { shot: 28 }) + S.light);
}

// ================================================================= 29, 34b BEHIND: shot 1 again
export function behind(st) {
  const { t, tm = t, cam, person: p, mio: q, form = 1 } = st, S = SM.storm("BEHIND", st.tSnow ?? t, { calm: st.calm ?? 0 }), h = V.BEHIND.heads.mio;
  let ice = ""; if (form > 0.5) { const f = MI.mice("hooked", at("BEHIND", "mio", { t: tm, wind: 0.35, ...q })); ice = all(f); if (form < 1) ice = `<g opacity="${Math.round(clamp((form - 0.5) * 9) * 100) / 100}">${scatter(ice, form, { box: [70, 180, 1170, 1560], c: [820, 640], k: h.k, cell: 62, wind: 0.5, tint: (x, y, r) => (x > 520 && x < 760 && y > 520 && y < 1130 ? M.scarf : x > 930 && y > 560 && r < 0.5 ? M.jacket : x < 480 && y < 950 && y > 640 && r < 0.4 ? M.hair : "") })}</g>`; }
  const m = taro(p.move ?? "hug", p.tt ?? t, "BEHIND", p);
  return camera(cam, S.back + (st.under ?? "") + SM.fall(st.tSnow ?? t, "BEHIND", "back", { shot: st.shot ?? 29 }) + S.mid + ice + m.svg + (st.air?.(m.at) ?? "") + S.front + (st.over ?? "") + SM.fall(st.tSnow ?? t, "BEHIND", "front", { shot: st.shot ?? 29 }) + S.light);
}

// ================================================================= 30 ASIDE
export function aside(st) {
  const { t, cam, person: p, mio: q } = st, S = SM.storm("ASIDE", t), m = taro("bowOut", p.tt, "ASIDE", p), f = MI.mice("tall", at("ASIDE", "mio", { t, ...q }));
  return camera(cam, S.back + SM.fall(t, "ASIDE", "back", { shot: 30 }) + S.mid + all(f) + m.svg + (st.air?.(m.at) ?? "") + S.front + (st.over ?? "") + SM.fall(t, "ASIDE", "front", { shot: 30 }) + S.light);
}

// ================================================================= 31a HIGH
export function high(st) {
  const { t, cam, person: p, mio: q } = st, S = SM.storm("HIGH", t), m = taro("bowOut", p.tt, "HIGH", p), f = MI.mice("shoulder", at("HIGH", "mio", { t, wind: -0.12, ...q }));
  return camera(cam, S.back + SM.fall(t, "HIGH", "back", { shot: 31 }) + S.mid + m.svg + all(f) + S.front + SM.fall(t, "HIGH", "front", { shot: 31, skip: [] }) + S.light + (st.over ?? ""));
}

// ================================================================= 31b FREE, 35b SHAKE: her face, with her own shoulders under it
export function free(st) {
  const { t, cam, mio: q } = st, S = SM.storm("FREE", t), f = MI.mice("shoulder", at("FREE", "mio", { t, solid: 1, bodyYaw: -5, expr: "long", holes: [[-0.5, 1.52, 0.13, 0.2, 12, 3]], ...q }));
  return camera(cam, S.back + SM.fall(t, "FREE", "back", { shot: "31b" }) + S.mid + all(f) + S.front + SM.fall(t, "FREE", "front", { shot: "31b" }) + S.light);
}
export function shake(st) {
  const { t, cam, mio: q } = st, fist = st.fist ?? [640, 1610], k = V.SHAKE.heads.mio.k, S = SM.storm("SHAKE", t), f = MI.mice("goes", at("SHAKE", "mio", { t, step: 0, open: 0, bodyYaw: 2, pitch: 3, fist, ...q })), b = PR.bell({ x: fist[0], y: fist[1], r: 0.155 * k, t });
  return camera(cam, S.back + SM.fall(t, "SHAKE", "back", { shot: 35 }) + S.mid + f.back + f.front + b.under + f.claws + S.front + SM.fall(t, "SHAKE", "front", { shot: 35 }) + S.light + (st.over ?? ""));
}

// ================================================================= 31c NEXT, 32 STAMP: her boot
export function next(st) {
  const { t, cam, person: p, boot } = st, S = SM.storm("NEXT", t), m = taro("bowOut", 2.2, "NEXT", p), b = MI.iceBoot(boot);
  return camera(cam, S.back + SM.fall(t, "NEXT", "back", { shot: "31c" }) + S.mid + b.svg + m.svg + (st.air?.(m.at) ?? "") + S.front + SM.fall(t, "NEXT", "front", { shot: "31c" }) + S.light);
}
export function stamp(st) {
  const { t, cam, person: p, boot } = st, S = SM.storm("STAMP", t, { prints: st.prints }), m = taro("bowOut", p.tt, { x: p.x, y: 0, k: p.k, yaw: 60 }, p), b = MI.iceBoot(boot);
  return camera(cam, S.back + SM.fall(t, "STAMP", "back", { shot: 32 }) + S.mid + (st.behind ?? "") + b.svg + m.svg + (st.air?.(m.at) ?? "") + (st.before ?? "") + S.front + SM.fall(t, "STAMP", "front", { shot: 32 }) + S.light);
}

// ================================================================= 33 CHASE
export function chase(st) {
  const { t, cam, person: p, mio: q, home = 0 } = st, S = SM.storm("CHASE", t, { home, prints: st.prints }), m = taro("run", p.tt, "CHASE", p), f = MI.mice("chase", { x: 540, y: -330, k: 560, yaw: 0, t, veil: 0, ...q });
  return camera(cam, S.back + SM.fall(t, "CHASE", "back", { shot: 33 }) + S.mid + f.back + f.front + m.svg + (st.air?.(m.at) ?? "") + S.front + (st.over ?? "") + SM.fall(t, "CHASE", "front", { shot: 33 }) + S.light);
}

// ================================================================= 36 ROAR (key I7)
export function roar(st) {
  const { t, cam, mio: q, open = 1 } = st, f = MI.mice("roar", at("ROAR", "mio", { roll: -10, t, ...q })), S = SM.storm("ROAR", t, { open, torn: true, claw: f.at.claw });
  const z = f.at.zoom, hole = f.at.hole, to = [z.c[0] + (hole[0] - z.c[0]) * z.z, z.c[1] + (hole[1] - z.c[1]) * z.z];
  return camera(cam, S.back + SM.fall(t, "ROAR", "back", { shot: 36 }) + S.mid + all(f) + PR.inhale(t, { x: to[0], y: to[1], r: 520, n: 30, k: st.suck ?? 0.9, side: -20, spread: 150, talk: q.talk ?? 0, size: 7 }) + S.front + SM.fall(t, "ROAR", "front", { shot: 36 }) + S.light);
}

// ================================================================= 37 BOLT, 40a EYES, 40b LAST: the door from inside
export function bolt(st) {
  const { t, cam, person: p, room } = st, S = RM.room("BOLT", t, room), m = taro("bolt", p.tt, "BOLT", p);
  return camera(cam, S.back + S.mid + (st.behind ?? "") + m.svg + (st.air?.(m.at) ?? "") + S.front + (st.over ?? "") + S.light);
}
export function eyes(st) {
  const { t, cam, person: p } = st, S = RM.room("EYES", t, { bolt: 1 }), m = taro("stand", t, "EYES", p);
  return camera(cam, S.back + S.mid + m.svg + S.front + S.light);
}
// out there: a pale plain under a dark wood. She walks ON it, away from the window: the ground is seen from the height of her head, so the head stays on the horizon and the feet climb. LG(k) = the ground line under a girl of k px.
const LG = (k) => 575 + 4.52 * k, LX = (k) => lerp(556, 502, (k - 54) / 78);
export const lastK = (step, n) => 1 / lerp(1 / 132, 1 / 54, step / n);
// loose snow round one sunk boot: a low lip in front of it, a small shadow hollow behind; up 0..1 = the foot is in the air
const sunk = (x, y, k) => { const n = (v) => v * k | 0; return fl(`M${n(-0.46) + (x | 0)} ${y | 0}q${n(0.08)} ${n(-0.2)} ${n(0.2)} ${n(-0.2)}q${n(0.05)} ${n(-0.1)} ${n(0.17)} ${n(-0.05)}q${n(0.09)} ${n(-0.07)} ${n(0.18)} ${n(0.02)}q${n(0.12)} ${n(-0.05)} ${n(0.17)} ${n(0.07)}q${n(0.12)} ${n(0.02)} ${n(0.2)} ${n(0.18)}q${n(-0.4)} ${n(0.14)} ${n(-0.92)} ${n(-0.02)}Z`, mix(M.snowL, "#ffffff", 0.25)) + fl(`M${n(-0.46) + (x | 0)} ${y | 0}q${n(0.3)} ${n(-0.11)} ${n(0.92)} ${n(0.02)}q${n(-0.4)} ${n(0.14)} ${n(-0.92)} ${n(-0.02)}Z`, M.snow); };
export function last(st) {
  const { t, cam, person: p, mio: q, bell, room, steps } = st, k = q.k, f = MI.mice("awaySmall", { yaw: 180, t, ...q }), b = PR.bell({ x: f.at.bell[0], y: f.at.bell[1] + 0.46 * k, r: 0.235 * k, t, from: f.at.bell, ...bell });
  const pines = (y0, n, h, sd) => { let d = `M150 ${y0 + 60}`; for (let i = 0; i <= n; i++) { const x = 150 + 780 * i / n, z = h * (0.45 + 0.55 * hash(sd + i * 3.1)); d += `L${x - 13 | 0} ${y0}l${-8} 2l${15} ${-z * 0.55 | 0}l-6 1L${x | 0} ${y0 - z | 0}l${13} ${z * 0.46 | 0}l-6 -1l14 ${z * 0.5 | 0}`; } return d + `L930 ${y0 + 60}Z`; };
  const plain = fl(pines(592, 23, 74, 3), mix(M.night, M.paperIN, 0.2)) + fl("M150 590Q300 574 470 584T760 578T930 586V1000H150Z", mix(M.snow, M.paperIN, 0.12)) + fl("M150 590Q300 574 470 584T760 578T930 586V594Q760 588 620 594T300 588T150 600Z", M.snowL) + fl("M150 672Q300 652 420 664T600 676Q480 690 360 684T150 690ZM930 726Q800 706 700 716T590 730Q720 744 930 742ZM150 806Q260 786 360 798T450 812Q330 826 150 822Z", mix(M.snowD, M.snow, 0.35)) + fl("M150 672Q300 652 420 664T600 676Q430 668 330 666T150 680ZM930 726Q800 706 700 716T590 730Q720 720 930 734Z", M.snowL, 0.8);
  // her prints: number j was made at step j and stays where it is
  let row = ""; const now = q.step, one = (j) => { const kj = lastK(j, steps); return { x: LX(kj) + (j % 2 ? 1 : -1) * 0.31 * kj, y: LG(kj), k: kj }; };
  for (let j = -2; j <= Math.floor(now) - 1 + 1e-6; j++) { const g = one(j), w = 0.3 * g.k, h = w * 0.42; if (g.y > 1000) continue;
    row += fl(`M${g.x - w * 1.35 | 0} ${g.y | 0}q${w * 0.2 | 0} ${-h * 1.6 | 0} ${w * 1.35 | 0} ${-h * 1.6 | 0}q${w * 1.2 | 0} 0 ${w * 1.35 | 0} ${h * 1.6 | 0}q${-w * 0.2 | 0} ${h * 1.7 | 0} ${-w * 1.35 | 0} ${h * 1.7 | 0}q${-w * 1.2 | 0} 0 ${-w * 1.35 | 0} ${-h * 1.7 | 0}Z`, M.snowL) + fl(`M${g.x - w | 0} ${g.y | 0}q${w * 0.1 | 0} ${-h | 0} ${w | 0} ${-h | 0}q${w * 0.95 | 0} 0 ${w | 0} ${h | 0}q${-w * 0.15 | 0} ${h * 1.1 | 0} ${-w | 0} ${h * 1.1 | 0}q${-w * 0.95 | 0} 0 ${-w | 0} ${-h * 1.1 | 0}Z`, mix(M.snowDD, M.night, 0.45)) + fl(`M${g.x - w * 0.86 | 0} ${g.y + h * 0.42 | 0}q${w * 0.4 | 0} ${-h * 0.5 | 0} ${w * 0.9 | 0} ${-h * 0.45 | 0}q${w * 0.6 | 0} 0 ${w * 0.84 | 0} ${h * 0.4 | 0}q${-w * 0.4 | 0} ${h * 0.7 | 0} ${-w * 0.86 | 0} ${h * 0.7 | 0}q${-w * 0.7 | 0} 0 ${-w * 0.88 | 0} ${-h * 0.65 | 0}Z`, M.snowD); }
  const s = Math.sin(now * PI), G = f.at.feet, rims = [1, -1].map((sd) => { const u = Math.max(0, s * sd); return u > 0.3 ? "" : sunk(q.x + sd * 0.31 * k, G[1] + 0.02 * k + u * 0.1 * k, k * (1 - 0.6 * u)); }).join("");
  const shade = fl(`M${q.x - 0.62 * k | 0} ${G[1] | 0}q${0.5 * k | 0} ${-0.26 * k | 0} ${1.3 * k | 0} ${-0.06 * k | 0}q${0.7 * k | 0} ${0.1 * k | 0} ${1.5 * k | 0} ${0.32 * k | 0}q${-1.4 * k | 0} ${0.16 * k | 0} ${-2.8 * k | 0} ${-0.26 * k | 0}Z`, mix(M.snowDD, M.snowD, 0.4), 0.8);
  const S = RM.room("LAST", t, { pale: 1, ...room, out: plain + row + shade + SM.fall(t, "LAST", "back", { shot: 40, skip: [] }) + f.back + f.front + b.svg + f.claws + rims }), m = taro("handUp", p.tt, "LAST", { ...p, grips: { R: [p.grip[0], p.grip[1]] } });
  return camera(cam, S.back + S.mid + m.svg + S.front + S.light);
}

// ================================================================= 38 CUT (key I8)
export function cut(st) {
  const { t, cam, person: p, mio: q } = st, S = RM.room("CUT", t, st.room ?? {}), m = taro("slideSit", p.tt, "CUT", { wall: 535, ...p }), f = MI.mice("door", at("CUT", "mio", { t, ...q }));
  return camera(cam, S.back + SM.fall(t, "CUT", "back", { shot: 38, box: st.box }) + S.mid + m.svg + f.back + f.front + f.claws + S.front + S.light);
}

// ================================================================= 39 GOES
export function goes(st) {
  const { t, cam, mio: q, bell } = st, S = HS.house("GOES", t, { wind: 0.1 }), f = MI.mice("goes", at("GOES", "mio", { t, ...q })), F = f.at.fist, r = 0.16 * (q.k ?? V.GOES.heads.mio.k), b = PR.bell({ x: F[0], y: F[1] + (bell?.dy ?? 0), r, t, ...bell });
  return camera(cam, S.back + SM.fall(t, "GOES", "back", { shot: 39 }) + S.mid + f.back + f.front + b.under + f.claws + b.over + S.front + SM.fall(t, "GOES", "front", { shot: 39 }) + S.light);
}

// ================================================================= THE SHOTS
const SHOT = {
  // the gust takes the light, the lantern rolls away, he turns and turns and there is nothing
  28: (t, x) => {
    const s = t - x.t0, dk = x.cues.dark, lit = 1 - mv(t, dk - 0.06, 0.14) + 0.35 * bump(t, dk - 0.3, 0.2) * -1, let0 = dk + 0.16, land = let0 + 0.22, away = word(x, "L27", "light.") + 0.75, lost = word(x, "L27", "lost.");
    const go = dk + 0.02, stop = word(x, "L27", "Now") + 0.1, held = t < let0;
    // the way of the lantern: out of his hand, on the snow, over and over to the right, away from us
    const f = clamp((t - let0) / (land - let0)), u = clamp((t - land) / (away - land)), X = lerp(lerp(280, 330, f), 1330, u ** 1.25), hopL = Math.abs(Math.sin(u * 5 * PI)) * 34 * (1 - u), Y = lerp(1500, 1690, f * f) - 150 * u - hopL * (t > land ? 1 : 0);
    const lampS = { held, lit: Math.max(0, lit), out: t > dk ? t - dk : undefined, r: 88, dx: -48, dy: 178, swing: keys(t, [[x.t0, -6], [dk - 0.1, 10], [dk + 0.08, 34], [let0, 20]]), x: X, y: Y, lie: mv(t, let0, 0.2), roll: u * 620, ang: 74 + u * 40 };
    const turnL = keys(t, [[stop, 0], [stop + 0.28, -30], [lost + 0.08, -30], [lost + 0.42, 14]]);
    return whirl({ t, lamp: lampS, power: 1,
      person: { tt: t, T: { go, stop }, turns: 2, wind: 0.8, expr: { from: "look", to: "lost", u: mv(t, dk, 0.25) }, look: [clamp(turnL / 24, -1, 1), -0.1], headYaw: turnL, blink: 0, shiver: 0.8 * mv(t, stop, 0.4), lamp: held ? 0.4 * Math.max(0, lit) : 0, y: 950 },
      air: (a) => breaths(t, a.mouth, 15, [[x.t0 - 0.5, 150], [lost + 0.02, 96]], 0.8),
      cam: { z: 1.04 + 0.05 * x.u, at: [470, 1150], d: add(wind(t, 1.8), [-10 * x.u, 0]), rot: 0.9 * Math.sin(t * 1.7) } });
  },
  // shot 1 again: the crunch, his sister's eyes, the arch of snow with the yellow scarf
  29: (t, x) => {
    const c = x.cues.behindStep, wide = c + 0.2, a0 = c + 0.42, a1 = a0 + 1.35, said = word(x, "L28", "Grandma"), form = t < a0 ? 0 : lerp(0.5, 1, clamp((t - a0) / (a1 - a0)));
    const down = 1 - mv(t, a0, 1.7), k = kick(t, c, 1, 0.3, 11);
    return behind({ t, cam: { z: 1.02 + 0.06 * eio(x.u), at: [500, 1010], d: add(wind(t, 1), hits(t, [c], 5)) }, form,
      under: FP.burst((t - c) / 0.8, { x: 800, y: 1400, w: 430, sq: 0.3, seed: 6 }),
      mio: { look: keys(t, [[a1, [0.7, 0.5]], [said, [0.8, 0.7]], [said + 0.3, [0.2, 0.9]]]), blink: bump(t, a1 + 0.45, 0.2), roll: 8 - 7 * down, y: V.BEHIND.heads.mio.y - 46 * down, tears: 0.7, expr: "worried" },
      person: { tt: t, expr: t < said + 0.35 ? { from: "lost", to: "wide", u: mv(t, wide - 0.06, 0.14) } : { from: "wide", to: "polite", u: mv(t, said + 0.35, 0.4) }, look: keys(t, [[c + 0.05, [0.1, -0.1]], [c + 0.2, [0.75, 0]], [a0 + 0.6, [0.75, 0]], [a0 + 0.95, [-0.8, -0.25]], [said + 0.2, [-0.8, -0.25]], [said + 0.5, [0.35, 0.7]]]), blink: t > c && t < said ? 0 : bump(t, said + 0.3, 0.22), y: V.BEHIND.heads.taro.y - 7 * k + 6 * mv(t, c, 0.1), shiver: 0.4 + 0.8 * mv(t, a0, 0.5), headRoll: 2.5 * mv(t, a0 + 0.6, 0.4), headPitch: 5 * mv(t, said + 0.35, 0.4), wind: 0.5, tears: 0.4 },
      air: (a) => breaths(t, a.mouth, 12, [[x.t0 - 0.45, 190], [said - 0.62, 130], [said + 0.2, 150]], 0.95),
      over: hop(t - c, 120, 980, 1560, 120, 26, 5, 9) });
  },
  // he does what Grandma said; the tall shape lifts its head: no
  30: (t, x) => {
    const A = x.cues.aside, say = x.LINE.L29.at, s = t - x.t0, li = mv(t, say + 0.12, 0.45), no = keys(t, [[say + 0.3, 52], [say + 0.52, 34], [say + 0.76, 64], [say + 0.98, 46]]);
    return aside({ t, cam: { z: 1.03 + 0.04 * eio(x.u), at: [520, 1200], d: add(wind(t, 1.2), hits(t, [A + 0.28], 2)) },
      person: { tt: t, T: { aside: A, down: A + 0.42 }, aside: 0.6, x: V.ASIDE.heads.taro.x - 40, grips: { R: [845, 1262] }, shiver: 1.5, expr: { from: "wide", to: "polite", u: mv(t, A + 0.35, 0.3) }, talk: x.talk("L29", t), look: [0.4, 0.8], wind: 0.6, tears: 0.6, reachU: 1 },
      mio: { lift: li, yaw: no, look: [0.75, lerp(0.8, 0.4, li)], wind: 0.27 + 0.1 * Math.sin(t * 2.6) + 0.05 * Math.sin(t * 6.1 + 1), blink: bump(t, x.t0 + 0.5, 0.2), expr: "worried", tears: 0.6, sway: 0.5 },
      air: (a) => breaths(t, a.mouth, 25, [[say + 0.1, 120], [say + 0.62, 80]], 0.75), over: FP.burst((t - A - 0.28) / 0.7, { x: 560, y: 1585, w: 150, sq: 0.3, seed: 3 }) });
  },
  // she sees the warm window over the whirling snow: from him to it
  "31a": (t, x) => {
    const up = mv(t, word(x, "L30", "he'll") - 0.05, 0.6), h = word(x, "L30", "home.");
    return high({ t, cam: { z: 1.03 + 0.06 * eio(x.u), at: [700, 760], d: add(wind(t, 1.1), [-8 * x.u, 0]) },
      person: { tt: 3, shiver: 1.6, wind: 0.6, x: 775, y: 1230 }, mio: { yaw: lerp(172, 146, up), bodyYaw: 168, pitch: lerp(20, 0, up), roll: lerp(4, -3, up), x: V.HIGH.heads.mio.x - 50, sway: 0.5 * Math.sin(t * 2.1) - 0.3 },
      over: `<g style="mix-blend-mode:screen" opacity="${(0.2 + 0.5 * mv(t, h - 0.3, 0.6)).toFixed(2)}"><path d="M640 566l60 -40l100 -14l104 16l56 40l-50 60l-108 26l-110 -24Z" fill="${M.litD}" opacity=".45"/><path d="M722 562l34 -30l48 -8l50 12l30 28l-34 34l-48 10l-50 -12Z" fill="${M.lit}" opacity=".5"/></g>` });
  },
  // the only warm breath she has left; a drop, and under it skin
  "31b": (t, x) => {
    const f = x.cues.free;
    return free({ t, cam: { z: 1.02 + 0.05 * eio(x.u), at: [520, 960], d: wind(t, 0.25) },
      mio: { yaw: -10, pitch: lerp(5, 1, mv(t, f - 0.3, 0.4)), roll: 2 * mv(t, f, 0.4), look: keys(t, [[x.t0 + 0.12, [0.7, -0.35]], [f + 0.2, [0.75, -0.4]]]), blink: bump(t, x.t0 + 0.2, 0.2), drop: clamp((t - f + 0.28) / 0.62), skin: 0.6 * mv(t, f - 0.02, 0.4), cloud: clamp((t - f - 0.02) / 1.15), tears: 1, wind: 0.05, sway: 0.1 * Math.sin(t * 1.6) } });
  },
  // the boot hangs before him; on "next" his breath goes out
  "31c": (t, x) => {
    const n = x.cues.next, dn = mv(t, x.t0 - 0.35, 0.75), tr = mv(t, n, 0.3), q = Math.sin(t * 52) * tr, end = mv(t, n, 0.16);
    return next({ t, cam: { z: 1.03 + 0.07 * eio(x.u), at: [330, 1060], d: wind(t, 0.5) },
      boot: { x: 850 + 4 * q, y: lerp(1090, 1182, dn) + 3 * Math.sin(t * 47 + 1) * tr, w: 380, ang: lerp(-10, 6, dn) + 0.8 * q, t },
      person: { x: 190, y: 980, k: 320, expr: { from: "polite", to: "sob", u: 0.6 * mv(t, n - 0.35, 0.3) }, frost: mv(t, n + 0.02, 0.55), shiver: 1.4, tears: 0.7, wind: 0.3, rim: { side: 1, col: E.moonRim, a: 0.8 } },
      // one cloud that grows, stands, and is gone; what is left of it falls as ice
      air: (a) => { const u = 0.1 + 0.34 * mv(t, x.t0 - 0.2, 0.95), m = a.mouth; let bits = ""; const s2 = t - n; if (s2 > 0 && s2 < 0.75) for (let i = 0; i < 16; i++) { const e = hash(i * 3.3), X = m[0] + 24 + 130 * hash(i * 5.1), Y = m[1] - 40 + 70 * e + 640 * s2 * s2 * (0.5 + 0.7 * hash(i * 7.7)), z = 5 + 7 * hash(i * 2.2); bits += `M${X | 0} ${(Y - z) | 0}l${z * 0.6 | 0} ${z | 0}l${-z * 0.6 | 0} ${z | 0}l${-z * 0.6 | 0} ${-z | 0}Z`; }
        return (end < 0.98 ? PR.puff({ x: m[0], y: m[1], dir: 8, u, size: 210 * (1 - 0.25 * end), seed: 4, op: 1 - end }) : "") + fl(bits, E.white, 1 - mv(t, n + 0.5, 0.25)); } });
  },
  // softly back, behind him. Then she stamps
  32: (t, x) => {
    const b0 = x.cues.bootBack, soft = b0 + 0.62, st = x.cues.stamp, up0 = word(x, "L31", "And") - 0.02, top = st - 0.16, gy = 1400, after = t - st;
    const bx = keys(t, [[b0 - 0.25, 600], [soft - 0.08, 310]]), lift = keys(t, [[b0 - 0.1, 230], [b0 + 0.3, 250], [soft, 0], [up0, 0], [top - 0.12, 560], [top, 590], [st, 0, "in"]]), ang = keys(t, [[b0 - 0.1, 6], [b0 + 0.25, -4], [soft - 0.06, 8], [soft + 0.05, 0], [up0, 0], [up0 + 0.3, 12], [top, -7], [st, 0]]), sh = clamp(after / 0.5);
    const sx = bx + (t < soft ? 0 : 3 * Math.sin(t * 40) * bump(t, up0 - 0.1, 0.4));
    return stamp({ t, cam: { z: keys(t, [[x.t0, 1.03], [up0, 1.07], [st, 1.09], [st + 0.07, 1.04]]), at: [470, 1330], d: add(wind(t, 1), hits(t, [st], 9, 0.45), hits(t, [soft], 1.2)) },
      boot: { x: sx, y: gy - lift, w: 380, ang, t, shoot: after > 0 ? 1 - (1 - sh) ** 2 : 0, icicles: 1 },
      behind: FP.burst(after / 0.9, { x: 310, y: gy - 24, w: 760, sq: 0.36, seed: 4, k: 1.15 }), prints: after > 0 ? FP.side({ kind: "huge", x: 320, y: gy + 6, w: 640, dir: 1, press: 1, seed: 4 }) : "",
      before: (after > 0 ? FP.burst(after / 0.75, { x: 300, y: gy + 40, w: 560, sq: 0.36, seed: 8, k: 0.75 }) : FP.burst((t - soft) / 0.6, { x: 320, y: gy + 16, w: 330, sq: 0.3, seed: 2, k: 0.35 })) + hop(after, 60, 1040, 1500, 210, 30, 3, 11),
      person: { x: 675, k: 244, ground: 1424 - 26 * bump(after, 0.02, 0.24), tt: t, T: { down: x.t0 - 2, up: st + 0.06 }, shiver: 1.4, expr: after > 0.05 ? { from: "polite", to: "scared", u: clamp(after / 0.12) } : "polite", look: after > 0.05 ? [-0.9, -0.2] : [0.3, 0.8], headYaw: -34 * mv(t, st + 0.1, 0.3), blink: after > 0.05 ? 0 : t < soft ? 1 : undefined, wind: 0.6, tears: 0.7, frost: 0.6 },
      air: (a) => breaths(t, a.mouth, 10, [[soft + 0.3, 70], [st + 0.1, 130]], 0.8) });
  },
  // he runs for his life
  33: (t, x) => {
    const L = x.cues.stamps, step = 0.28, s0 = x.t0 + 0.1, n = L.length, ph = t < L[0] ? -clamp((L[0] - t) / 0.5) * 0.5 : (() => { for (let i = 1; i < n; i++) if (t < L[i]) return (i - 1 + (t - L[i - 1]) / (L[i] - L[i - 1])) / 2; return (n - 1 + (t - L[n - 1]) / 0.5) / 2; })();
    const home = 0.95 * mv(t, L[1], x.t1 - L[1]), k = lerp(520, 640, x.u), p = (t - s0) / step, near = x.u;
    let marks = ""; for (let i = 0; i < 12; i++) { const z = 190 + 900 * ((i * 0.618 + hash(i) * 0.2 + (t - x.t0) * 0.62) % 1), X = (hash(i * 7.3) - 0.5) * 460, g = FP.ground("CHASE", X, z), w = 34 * g.s * (0.6 + 0.6 * hash(i * 2.9)), h = w * 0.16; marks += `M${g.x - w | 0} ${g.y | 0}q${w * 0.8 | 0} ${-h * 1.9 | 0} ${2 * w | 0} ${-h * 0.4 | 0}q${-w * 0.7 | 0} ${h * 2.1 | 0} ${-2 * w | 0} ${h * 0.4 | 0}Z`; }
    // his own small prints stay behind him
    const boots = Array.from({ length: 7 }, (_, i) => { const j = Math.floor(p) - i; if (j < 0) return ""; const z = 205 + (p - j) * 62, g = FP.ground("CHASE", (j % 2 ? 1 : -1) * 13, z); return FP.print({ kind: "boot", x: g.x, y: g.y, w: 24 * g.s, sq: g.sq, rot: 180, foot: j % 2 ? 1 : -1, press: 1, seed: j }); }).reverse().join("");
    return chase({ t, home, prints: fl(marks, M.snowD, 0.55) + boots, cam: { z: 1.03 + 0.04 * near, at: [540, 1150], d: add(wind(t, 1.6), [0, -7 * Math.abs(Math.sin(p * PI))], ...L.map((c, i) => hits(t, [c], 6 + 1.3 * i, 0.36))), rot: 0.7 * Math.sin(p * PI) },
      mio: { phase: ph, hits: [0.8, 1.1, 1.45, 1.85], k, y: 1500 - 3.268 * k, wind: -0.8 },
      person: { tt: t - s0, step, x: 540 + 26 * Math.sin((t - x.t0) * 3.1), k: lerp(276, 312, near), y: lerp(976, 940, near), expr: { from: "scared", to: "run", u: mv(t, L[1], 0.3) }, look: keys(t, [[x.t0 + 0.3, [0, 0.1]], [L[1] + 0.06, [-0.9, -0.2]], [L[1] + 0.34, [-0.9, -0.2]], [L[1] + 0.5, [0, -0.1]]]), lookBack: -0.42 * bump(t, L[1] - 0.06, 0.6), tears: 0.8, wind: -0.6, lamp: 0.75 * home, shiver: 0 },
      air: (a) => breaths(t, [a.mouth[0] + 34, a.mouth[1] + 16], 14, [0, 1, 2, 3].map((i) => [s0 + 0.02 + i * step * 2, 120]), 0.55) });
  },
  // the lump splits: brass. It rings, once, and everything else stops
  "34a": (t, x) => {
    const r = x.cues.ring, s = t - r, cr = keys(t, [[x.t0, 0.12], [x.t0 + 0.14, 0.5], [r - 0.06, 1]]);
    let ray = ""; if (s > 0 && s < 0.6) for (const [i, a] of [-164, -142, -38, -16, 14, 166].entries()) { const u = s / 0.6, c = Math.cos(a * D), q = Math.sin(a * D), r0 = 240 + 200 * u, r1 = r0 + 120 * (1 - u) * (i % 2 ? 0.7 : 1); ray += `M${540 + c * r0 | 0} ${1010 + q * r0 | 0}L${540 + c * r1 | 0} ${1010 + q * r1 | 0}`; }
    return belt({ t, frozen: 1, wind: 0.06, sway: 10 * Math.exp(-(t - x.t0) * 4) * Math.cos((t - x.t0) * 22), bell: { ice: 1, crack: cr, halves: clamp((s + 0.12) / 0.42), ring: s > 0 ? PR.ringOut(s) : 0, swing: s > 0 ? PR.swingOut(s, 17) : 3 * kick(t, x.t0, 1, 0.3) }, snow: "SHAKE", shot: "31b",
      over: ray ? `<path d="${ray}" stroke="${M.brassL}" stroke-width="9" stroke-linecap="round" fill="none" opacity="${(1 - s / 0.6).toFixed(2)}"/>` : "", cam: { z: 1.03 + 0.07 * eio(x.u), at: [540, 1010], d: add(hits(t, [r], 4), hits(t, [x.t0 - 0.05], 5)) } });
  },
  // Mio? He knows that bell. Behind him the snow stands still
  "34b": (t, x) => {
    const m = x.LINE.L32.at, stopM = m + 0.12, turn = mv(t, x.t0 + 0.06, 0.45);
    return behind({ t, tm: Math.min(t, stopM), tSnow: x.t0 + (t - x.t0) * 0.35, calm: 0.8, shot: 34, cam: { z: 1.05 + 0.04 * eio(x.u), at: [520, 1120] },
      mio: { swing: 0.6, look: [0.8, 0.6], blink: 0, tears: 0.8, wind: 0.12, expr: "worried", roll: 5 },
      person: { tt: t, move: "hug", reachU: 1 - 0.0 * turn, headYaw: -30 * turn, headRoll: -5 * turn, expr: { from: "run", to: "hope", u: mv(t, x.t0 + 0.1, 0.4) }, look: keys(t, [[x.t0, [0, 0]], [x.t0 + 0.14, [-0.8, 0]]]), talk: x.talk("L32", t), blink: bump(t, x.t0 + 0.1, 0.18), tears: 0.7, wind: 0.1, shiver: 0.3 },
      air: (a) => breaths(t, [a.mouth[0] - 26, a.mouth[1] + 14], 172, [[m + 0.12, 120]], 0.95) });
  },
  // the hand of ice shuts round it
  "35a": (t, x) => {
    const f = x.cues.fist, s = t - f, q = 1.6 * Math.sin(t * 61) * mv(t, f + 0.1, 0.3);
    return belt({ t, frozen: 1, wind: 0.05, bell: { ring: t < f ? 0.35 * (1 - clamp((t - x.t0) / (f - x.t0))) : 0, swing: t < f ? 5 * Math.cos((t - x.t0) * 9) * (1 - clamp((t - x.t0) / (f - x.t0))) : 0, dx: q, dy: 8 * mv(t, f - 0.02, 0.1) }, hand: { mode: "fist", u: keys(t, [[x.t0 - 0.12, 0], [f, 1, "in"]]), x: 540 + q, y: 1010 + 8 * mv(t, f - 0.02, 0.1) }, snow: "SHAKE", shot: 35,
      over: hop(s, 330, 760, 1160, 110, 12, 9, 8), cam: { z: 1.03 + 0.07 * eio(x.u), at: [520, 1010], d: hits(t, [f], 5) } });
  },
  // no. No. She shuts her eyes; when they open she has decided
  "35b": (t, x) => {
    const come = word(x, "L33", "come"), d = x.cues.decide, yaw = keys(t, [[x.t0 + 0.12, 0], [x.t0 + 0.5, -14], [x.t0 + 1.0, 13], [x.t0 + 1.46, -11], [x.t0 + 1.84, 6], [x.t0 + 2.15, 0]]), shut = mv(t, come + 0.1, 0.24) * (1 - mv(t, d - 0.08, 0.12)), dec = mv(t, d - 0.12, 0.16);
    return shake({ t, cam: { z: 1.02 + 0.05 * eio(x.u) + 0.03 * dec, at: [540, 900], d: wind(t, 0.5) },
      mio: { yaw, bodyYaw: 2 + yaw * 0.12, roll: yaw * 0.16, pitch: lerp(4, -2, dec) + 3 * shut, sway: -keys(t - 0.12, [[x.t0 + 0.12, 0], [x.t0 + 0.5, -0.7], [x.t0 + 1.0, 0.7], [x.t0 + 1.46, -0.6], [x.t0 + 1.84, 0.4], [x.t0 + 2.2, 0]]), expr: { from: "shake", to: "decide", u: dec }, look: [clamp(-yaw / 26, -0.5, 0.5), 0.1 - 0.1 * dec], blink: shut, tears: 1, wind: 0.2 + 0.5 * dec } });
  },
  // terror, and a scrap of yellow scarf
  36: (t, x) => {
    const near = clamp((t - x.cues.roar - 0.05) / 0.46) ** 1.6, r = x.cues.roar, s = t - r, w = x.LINE.L34, S2 = [r + 1.25, r + 1.72], lu = s < 0 ? 0 : 1 - (1 - clamp(s / 0.5)) ** 2.4, burst = s < 0.02 ? 0 : clamp(lu * 0.42 + Math.max(0, s - 0.3) * 0.5), cry = w.voEnd + 0.06, sees = t >= cry && t < cry + 4.5 / 30 ? 1 : 0, tk = x.talk("L34", t), g = mv(t, S2[0] - 0.12, 0.16) + mv(t, S2[1] - 0.12, 0.16);
    return roar({ t, open: clamp((t - x.t0 - 0.03) / 0.52), suck: 0.5 + 0.5 * tk, cam: { z: 1 + 0.03 * lu + 0.045 * g + 0.02 * tk, at: [500, 760], d: add(hits(t, [r + 0.16], 9, 0.5), hits(t, S2, 7, 0.4), [2.6 * Math.sin(t * 71) * (0.3 + tk), 2.2 * Math.sin(t * 63 + 1) * (0.3 + tk)]), rot: 0.5 * Math.sin(t * 9) * lu },
      mio: { x: lerp(570, 500, near), y: lerp(860, 600, near) - 16 * g, k: lerp(290, 400, near) + 26 * g, lunge: lu, burst, talk: Math.max(tk, 0.25 * lu), eyes: sees, look: [0, 0.2], open: keys(t, [[r, 0.1], [r + 0.42, 1], [w.voEnd, 0.86], [S2[0] - 0.1, 1], [S2[0] + 0.25, 0.62], [S2[1], 1]]), sway: -1 + 0.25 * Math.sin(t * 11), roll: -10 + 2.2 * Math.sin(t * 7.3) * lu, spikes: 0.25 + 0.75 * clamp((s - 0.1) / 0.4) } });
  },
  // in, SLAM, CLACK, go away
  37: (t, x) => {
    const sl = x.cues.slam, cl = x.cues.clack, s = t - x.t0, open = t < sl ? keys(t, [[x.t0 - 0.03, 0.45], [x.t0 + 0.13, 1], [sl - 0.17, 1], [sl, 0, "in"]]) : 0, dr = clamp((t - cl + 0.13) / 0.13), bo = t < cl ? dr * dr : 1 - 0.07 * bump(t, cl, 0.14), L = x.LINE.L35, tk = x.talk("L35", t), go2 = L.abs[2][1];
    return bolt({ t, cam: { z: 1.02 + 0.03 * eio(x.u) + 0.025 * mv(t, go2 - 0.1, 0.2), at: [540, 1000], d: add(hits(t, [sl], 9, 0.35), hits(t, [cl], 3.5), hits(t, [x.t0 + 0.24], 4)) },
      room: { open, bolt: bo, shake: 10 * (t > sl ? Math.max(0, 1 - (t - sl) / 0.25) : 0), slide: mv(t, cl + 0.62, 0.6), out: SM.fall(t, "BOLT", "back", { shot: 36, skip: [] }), fire: 0.7 },
      behind: MI.snowBurst({ x: 560, y: 1850, r: 430, u: clamp((s + 0.1) / 0.75), k: 300, seed: 5, n: 11, dir: -90, cone: 200 }),
      person: { tt: s, T: { slam: sl - x.t0, clack: cl - x.t0 }, grips: { R: [616, 861] }, expr: t < cl + 0.1 ? "run" : { from: "run", to: "scream", u: mv(t, cl + 0.1, 0.12) }, talk: tk, tears: 0.8, snow: 0.5, headPitch: -5 * tk, headRoll: 3 * Math.sin(t * 19) * tk, wind: 0.5 * open },
      over: hop(t - sl, 120, 960, 1840, 170, 18, 4, 9), air: () => "" });
  },
  // THE PICTURE: one door, warm and blue, and she lays her cheek on the wood
  38: (t, x) => {
    const c = x.cues.cheek, dp = x.cues.drop, safe = word(x, "L36", "safe."), s = t - x.t0, lay = keys(t, [[x.t0 + 0.12, 0], [c + 0.12, 1.04], [c + 0.4, 1]]), T0 = 0.62, calm = mv(t, word(x, "L36", "behind"), 1.2);
    // small sobs, two jolts each, farther and farther apart, weaker and weaker
    const sob = [[1.12, 1], [1.62, 0.95], [2.2, 0.75], [2.9, 0.55], [3.62, 0.35]].reduce((q, [b, a]) => q + a * (bump(s, b, 0.2) + 0.6 * bump(s, b + 0.17, 0.2)), 0);
    return cut({ t, cam: { z: 1.0 + 0.2 * eio(s / (x.t1 - x.t0)), at: [570, 1190], d: [0, 0] }, room: { fire: 0.75, horseX: 192 },
      person: { tt: s + 0.55, T: { go: 0.1, sit: 1.4, arms: 1.0 }, low: true, yaw: -42, k: 205, expr: "sob", tears: 1, sobAt: sob, headYaw: 12 + 4 * mv(t, safe - 0.1, 0.7), headPitch: -9 * mv(t, safe - 0.1, 0.7), headRoll: 3 + 5 * mv(t, safe - 0.1, 0.7), snow: 0.35 * (1 - calm) },
      mio: { y: V.CUT.heads.mio.y + 46, lay: Math.min(1, lay), dripAt: t < dp - T0 ? undefined : (t - dp + T0) / T0, expr: "smile", warm: 0.85, tears: 0.6, roll: undefined, wind: 0.04 + 0.03 * Math.sin(t * 1.1) } });
  },
  // she goes. The wet hand cracks and opens by itself, and the bell swings, once
  39: (t, x) => {
    const w1 = x.t0 + 0.22, w2 = x.t0 + 0.77, cr = w2 + 0.0, fc = x.cues.fistCrack, b = x.cues.lastBell, step = keys(t, [[x.t0 - 0.24, 0, "lin"], [w1, 1, "lin"], [w2, 2, "lin"]]), g = (Math.floor(step) + eio(step % 1)) / 2, op = keys(t, [[cr, 0], [cr + 0.22, 0.24], [fc - 0.18, 0.24], [b - 0.12, 1]]), sees = mv(t, b + 0.1, 0.28), k = lerp(366, 444, g), X = lerp(590, 446, g), Y = lerp(850, 804, g) + 9 * (bump(t, w1, 0.2) + bump(t, w2, 0.24)), s = t - b;
    const F = [X + 0.19 * k, Y + 1.26 * k];
    return goes({ t, cam: { z: 1.02 + 0.1 * mv(t, w2, 1.6) + 0.04 * mv(t, b, 0.8), at: [500, 1290], d: hits(t, [w1, w2], 3.5) },
      mio: { x: X, y: Y, k, step, bob: 0.085, yaw: keys(t, [[x.t0, 46], [w2, 14]]), bodyYaw: keys(t, [[x.t0 + 0.05, 30], [w2 + 0.1, 8]]), fist: F, open: op, pitch: 7 + 9 * sees, expr: { from: "long", to: "ohno", u: mv(t, b + 0.16, 0.2) }, look: keys(t, [[w1, [0.1, 0.1]], [cr + 0.15, [0, 0.2]], [cr + 0.3, [0.35, 0.95]], [b + 0.1, [0.35, 0.95]]]), blink: bump(t, w1 + 0.1, 0.2) + bump(t, b + 0.5, 0.18), tears: 0.9, warm: 0.35 * (1 - g), from: [725, 1000], wind: 0.08 },
      bell: { swing: s > 0 ? PR.swingOut(s, 24) : 0, ring: s > 0 ? PR.ringOut(s) : 0, wet: mv(t, w2, 0.5), dy: 0.16 * k * mv(t, fc + 0.05, 0.4) } });
  },
  // he knows that bell
  "40a": (t, x) => {
    const e = x.cues.eyesOpen, o = mv(t, e, 0.11), side = mv(t, e + 0.34, 0.14), tn = mv(t, e + 0.5, 0.4);
    return eyes({ t, cam: { z: 1.02 + 0.07 * eio(x.u), at: [540, 980] }, person: { expr: { from: "sob", to: "open", u: o }, look: [0.95 * side, -0.05 * side], headYaw: 13 * tn, headPitch: 5 * (1 - o), headRoll: 3 * tn, blink: t < e ? undefined : bump(t, e + 0.14, 0.1), tears: 1, shiver: 0.15 } });
  },
  // THE LAST PICTURE: she walks away, and his hand goes up to the bolt
  "40b": (t, x) => {
    const b = x.cues.bolt, m = x.LINE.L37, s = t - x.t0, end = x.cues.black, u = clamp((t - x.t0) / (end - x.t0)), push = mv(t, b + 0.12, end - b - 0.1), steps = 6, step = 0.35 + steps * u;
    // each step carries her on in one soft push, then the foot sinks in
    const i = Math.floor(step), v = step - i, go = i + 0.35 * v + 0.65 * eio(v), k = lastK(Math.min(go, steps + 0.35), steps + 0.35);
    return last({ t, steps: steps + 0.35, cam: { z: 1.02 + 0.05 * eio(u), at: [540, 860] }, room: { bolt: 1 - 0.1 * push, pale: 1, veil: 0.06 },
      mio: { x: LX(k), y: LG(k) - 4.7 * k, k, step, wind: 0.22, pitch: 10 }, bell: { swing: 15 * Math.sin(step * PI) },
      person: { tt: t, T: { up: m.at - 0.02, touch: b, push: b + 0.12 }, grip: [616, 991], pushPx: 4, yaw: keys(t, [[x.t0 - 0.1, 150], [x.t0 + 0.4, 172]]), headYaw: -5, expr: "open", talk: x.talk("L37", t), shiver: 0.3 } });
  },
};
export const shotIds = Object.keys(SHOT).sort((a, b) => parseFloat(a) - parseFloat(b) || (a < b ? -1 : 1));
export const draw = (shot, t, x) => SHOT[shot](t, x);
