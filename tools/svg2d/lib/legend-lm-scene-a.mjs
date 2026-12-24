// Until one o'clock: THE FILM, shots 1-16. SA (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, Lady, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   One function per framing, one plain state inside it; every motion is a pure function of x.f / x.s and the kit's events and words.
//   Helpers (export, for SB as well): ease seg go tk ex pulse, cam(z, [fx, fy], [sx, sy], svg) = the point f of the plan stands at s, z times nearer,
//     herLips(v, t, wait) = her mouth: says v, waits open when he is silent,  fast(t) = the flutter of a boy who talks for his life,  puff() dust,  oldShirt().
// ===================================================================
import * as LL from "./legend-lm-look.mjs";
import * as LP from "./legend-lm-plan.mjs";
import * as LD from "./legend-lm-lady.mjs";
import * as LK from "./legend-lm-people.mjs";
import * as LF from "./legend-lm-field.mjs";
import * as LT from "./legend-lm-tower.mjs";
import * as PR from "./legend-lm-props.mjs";
import * as B from "./folklore/cast/midday-body.mjs";
import { hatOnHead } from "./legend-lm-hat.mjs";
const { M, E, INK, lerp, clamp, mix, hash } = LL, V = LP.VIEWS, TAU = Math.PI * 2, r1 = (v) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const lin = (t, a, b) => clamp((t - a) / (b - a));
export const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
export function ex(t, K, dur = 0.2) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
export const pulse = (t, a, d) => (t < a || t > a + d ? 0 : 1 - (t - a) / d);
const hump = (t, a, b) => Math.sin(Math.PI * clamp((t - a) / (b - a)));
const slide = (t, a) => 1 - (1 - lin(t, a, a + 0.18)) ** 2;                       // the blade: a short slide that stops hard
// ---------------------------------------------------------------- picture
export const cam = (z, [fx, fy], [sx, sy], svg) => `<g transform="translate(${(sx - z * fx).toFixed(2)} ${(sy - z * fy).toFixed(2)}) scale(${z.toFixed(4)})">${svg}</g>`;
const push = (z, p, svg, dx = 0, dy = 0) => `<g transform="${LP.push(z, p, dx, dy)}">${svg}</g>`;
const at = (v, who) => { const [x, y, k] = V[v].people[who]; return { x, y, k }; };
const eye = (v, dx = 0, dy = 0) => { const [x, y, k] = V[v].people.boy; return [x + dx, y - 0.03 * k + dy]; };
const stack = (s, l, p, o = {}) => o.under ? s.back + (l?.back ?? "") + s.mid + p.front + (o.held ?? "") + p.hands + l.front + l.top + s.front + s.light : s.back + (l?.back ?? "") + s.mid + (o.mid ?? "") + (p?.front ?? "") + (l?.front ?? "") + (o.held ?? "") + (p?.hands ?? "") + (l?.top ?? "") + (o.over ?? "") + s.front + s.light;
const pth = (d, c, a = 1) => `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>`;
const ink = (d, c, w = 5) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const ln = (d, w, c, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>`;
export const fast = (t) => clamp(0.5 + 0.42 * Math.sin(t * TAU * 4.6 + 1.1 * Math.sin(t * TAU * 1.3)) + 0.12 * Math.sin(t * 9.7), 0.06, 1);
export const herLips = (v, t, wait = 0.55) => (v > 0.06 ? { ...LD.say(v, t), open: Math.max(0.3, v * 0.95) } : { shape: "wait", open: wait });
const breath = (t, a = 3) => a * Math.sin(t * TAU * 1.5);                         // fast, afraid
const boy = (v, o) => { const q = at(v, "boy"); return LK.person("boy", { ...q, legs: false, ...o, x: q.x + (o.dx ?? 0), y: q.y + (o.dy ?? 0) }); };
// dust: a flat hard-edged puff that opens and goes
export function puff(x, y, r, u, seed = 1) { if (u <= 0 || u >= 1) return ""; let s = ""; for (let i = 0; i < 4; i++) { const a = hash(seed + i * 3.1) * TAU, q = r * (0.35 + 0.65 * u) * (0.55 + 0.5 * hash(seed + i)), X = x + Math.cos(a) * r * 0.7 * u + (i - 1.5) * r * 0.3, Y = y - r * 0.5 * u * (0.4 + hash(seed + i * 7)) + Math.sin(a) * r * 0.1; s += PR.C(Array.from({ length: 7 }, (_, j) => { const m = j / 7 * TAU, z = 0.8 + 0.35 * hash(seed + i * 11 + j); return [X + Math.cos(m) * q * z * 1.25, Y + Math.sin(m) * q * z * 0.7]; }), true, 0.5); } return pth(s, mix(M.dust, E.white, 0.25), 0.75 * (1 - u) ** 1.2 * Math.min(1, u * 8)); }
// his old grey shirt, thrown on the earth
export function oldShirt(x, y, k) {
  const q = (L) => L.map(([a, b]) => { const c = a * 0.98 - b * 0.2, d = a * 0.2 + b * 0.98; return [x + c * k, y + d * k * 0.62]; });
  return PR.dot({ x: x + 4, y: y + 0.2 * k, w: 1.5 * k, h: 0.5 * k }) + ink(PR.C(q([[-0.14, -0.46], [0, -0.38], [0.14, -0.46], [0.36, -0.4], [0.66, -0.16], [0.95, 0.14], [0.78, 0.3], [0.52, 0.1], [0.36, 0], [0.38, 0.3], [0.42, 0.62], [0.22, 0.55], [0.1, 0.66], [-0.08, 0.56], [-0.2, 0.68], [-0.4, 0.6], [-0.35, 0.26], [-0.36, 0], [-0.62, 0.08], [-0.88, -0.04], [-0.9, -0.24], [-0.6, -0.2], [-0.36, -0.4]]), true, 0.32), M.old, 4.5)
    + pth(PR.C(q([[0.12, -0.3], [0.3, -0.1], [0.34, 0.3], [0.4, 0.58], [0.22, 0.52], [0.1, 0.6], [0.16, 0.2]]), true, 0.4) + PR.C(q([[-0.36, -0.06], [-0.6, 0.05], [-0.86, -0.06], [-0.88, -0.14], [-0.6, -0.04]]), true, 0.4), M.oldS) + pth(PR.C(q([[-0.14, -0.45], [0, -0.38], [0.14, -0.45], [0.06, -0.24], [0, -0.16], [-0.06, -0.24]]), true, 0.3), mix(M.oldS, INK, 0.55))
    + ln(PR.O(q([[-0.2, -0.2], [-0.16, 0.1], [-0.24, 0.4]])) + PR.O(q([[0.02, 0], [0.04, 0.24], [-0.02, 0.44]])) + PR.O(q([[0.5, -0.16], [0.66, 0], [0.76, 0.16]])) + PR.O(q([[-0.36, -0.36], [-0.34, -0.16], [-0.36, 0]])) + PR.O(q([[0.36, -0.36], [0.33, -0.16], [0.36, 0]])), 3.2, INK, 0.8);
}

// ================================================================ 1 - 4: she is there
function s1(t, x) {
  const f = x.f, B1 = x.framing === "B", stop = B1 && f > 0.1 && t < x.ev.blade1 + 0.42, v = stop ? 0 : fast(t), e = x.ev.blade1, near = 0.53 + (B1 ? 0.11 * slide(t, e) : 0), gulp = B1 ? hump(t, e + 0.16, e + 0.42) : 0;
  const s = LF.field("EAR", { t }), l = LD.ear({ view: "EAR", t, near, lookAt: eye("EAR"), mouth: herLips(B1 && f > 0.1 && t < e + 0.42 ? 0 : fast(t), t) });
  const look = B1 ? tk(t, [[e + 0.02, [0.8, -0.2]], [e + 0.12, [0.1, 0.95]], [e + 0.45, [0.1, 0.9]], [e + 0.6, [0.8, -0.2]]]) : tk(f, [[0, [0.8, -0.2]], [0.78, [0.8, -0.2]], [0.88, [-0.1, 0.9]], [1.12, [-0.1, 0.9]], [1.24, [0.8, -0.25]]]);
  const p = boy("EAR", { t, yaw: 6, headYaw: 14, dy: breath(t), pitch: -5 * gulp + (stop ? -2 : 1.5 * Math.sin(t * 7)), expr: B1 ? ex(t, [[0, "talk"], [e, { name: "nothing" }], [e + 0.42, "breathless"]], 0.1) : ex(f, [[0, "talk"], [1.1, "breathless"]], 0.3), talk: v, sweat: 1, dust: 0.5, hat: true, look, blink: B1 ? 0 : undefined }), pic = stack(s, l, p);
  return B1 ? cam(2, [512, 1310], [540, 935], pic) : push(1 + 0.05 * lin(f, 0, 2.07), [575, 1075], pic);
}
function s2(t, x) {
  if (x.framing === "B") return collarShot(t, { near: 0.35 + 0.4 * slide(t, x.ev.blade2), gulp: lin(t, x.ev.blade2 + 0.12, x.ev.blade2 + 0.5), talk: 0, sweat: 1, sx: 26 * slide(t, x.ev.blade2) });
  const v = x.talk("L02", t), hush = t > 3.7 && v < 0.06, s = LF.sky("LIPS", { t }), l = LD.lips({ t, mouth: herLips(v, t, 0.34) });
  const m = LK.mouthNear({ t, y: 860 + breath(t, 5), talk: v, expr: ex(t, [[0, "breathless"], [3.72, "stammer"], [4.08, "breathless"]], 0.12), sweat: 1, hat: true, blink: 0, look: tk(t, [[3.72, [0.9, 0.05]], [3.82, [0.2, 0.9]], [4.02, [0.2, 0.9]], [4.12, [0.9, 0.05]]]), pitch: hush ? -1 : 0 });
  return cam(1.5 + 0.05 * lin(x.f, 0, 2.5), [615, 1185], [540, 1050], s.back + l.back + m.svg + l.front + l.top);
}
// the collar, very near: near 0..1 = the edge comes up to the first stitch. Used by 2 B and 12 B
function collarShot(t, o) {
  const c = LK.collar({ t, talk: o.talk ?? 0, gulp: o.gulp ?? 0, sweat: o.sweat ?? 0.6, snap1: o.snap1 ?? 0, breath: 0.8 }), k = LD.ring(560 + (o.sx ?? 0), 880, 560, 0.55, { a1: 14, a0: 176, shine: o.shine ?? 0.5 }), y = lerp(1250, 1035, o.near);
  return cam(1.06, [540, 960], [540, 960], LF.sky("COLLAR", { t }).back + c.svg + `<g transform="translate(0 ${r1(y - k.at.y)})">${k.back ?? ""}${k.front}</g>`);
}
function s3(t, x) {
  const stonesBy = [[668, 1040], [622, 1230], [640, 1330], [860, 1330]].map(([a, b], i) => PR.stones({ x: a, y: b, k: 0.26, n: 1, seed: 4 + i * 5 }).svg).join(""), f = x.f, C = V.ABOVE.centre, sh = () => noonShadow([C[0] + 4, C[1] + 6], V.ABOVE.shadowTo, 168, 1, t, 1, 0.5) + stonesBy;
  if (x.framing === "A") {
    const u = clamp(f / 1.7), z = 9 * (1.6 / 9) ** (0.12 * u + 0.88 * u ** 2.3), a = LF.above({ z, t, gust: 0.35 * hump(f, 0, 1.7) }), l = LD.above({ s: z, t });
    return a.back + (a.mid ?? "") + a.wrap(sh(z)) + l.back + l.front + l.top + (a.front ?? "");
  }
  const z0 = 1.5, a = LF.above({ z: z0, t }), l = LD.above({ s: z0, t }), u = lin(f, 0, 2.13), k = 2.6 / z0, p = [lerp(650, 730, u), lerp(1130, 1290, u)], w = (q) => [C[0] + (q[0] - C[0]) * z0, C[1] + (q[1] - C[1]) * z0];
  return cam(k, w(p), [540, 1010], a.back + (a.mid ?? "") + a.wrap(sh(z0)) + l.back + l.front + l.top + (a.front ?? ""));
}
function s4(t, x) {
  const f = x.f, B4 = x.framing === "B", pan = B4 ? 0.95 : 0.75 * ease(0.08 + 0.84 * lin(f, 0, 2.33)), q = x.f1 - t;
  const swing = B4 ? (i) => 2.2 * Math.sin(t * 2.3 + i) * seg(q, 0.5, 1.1) : (i) => 7 * Math.sin((f - 0.17 * i) * 3.4) * Math.exp(-0.22 * Math.max(0, f - 0.17 * i)) * (1 - 0.06 * i);
  const l = LD.belt({ t, pan, calm: B4 ? 0.5 * seg(q, 0.5, 1.1) : 1, swing, ...(B4 ? { loopTurn: 0.5 + 1.15 * f, loopSwing: 3.4 * Math.sin(f * 2.4) } : {}) }), pic = LF.sky("BELT", { t }).back + l.back + l.front + l.top;
  return B4 ? cam(1.5 + 0.05 * lin(f, 0, 2.17), [620, 1000], [540, 985], pic) : pic;
}

// ================================================================ 5 - 8: the kindest day
function s5(t, x) {
  if (x.framing === "A") { const s = t - x.ev.bell5 + LT.HIT, r = LT.tower({ h: 11.5, near: 0.267 * ease(lin(x.f, 1.0, 3.17)), swing: LT.stroke(s), lag: LT.clap(s), t, birds: 1 }); return r.back + r.front + r.light; }
  const f = x.f, s = LF.field("STRIP", { t, shimmer: 1 }), fr = LD.far({ t }), tug = hump(f, 0.18, 0.42) + hump(f, 0.62, 0.86), pr = seg(f, 0.95, 1.5);
  const bo = { who: "boy", ...at("STRIP", "boy"), t, yaw: 34, headYaw: lerp(30, 42, pr), pitch: lerp(20, -7, seg(f, 0.8, 1.15)), dy: 0, expr: ex(f, [[0, "proud"], [0.95, "beam"]], 0.25), look: tk(f, [[0.75, [0.1, 0.9]], [1.0, [0.65, 0.05]]]), z: 0.3, lean: 1.6 * tug, bow: 3 * (1 - pr) - 2 * pr }; bo.y += 5 - 10 * pr + 3 * tug;
  const a = LK.person("boy", bo).at, g = (dx, dy, o) => ({ at: [a.collarR[0] + dx + 9 * tug, a.collarR[1] + dy + 7 * tug], z: 0.72, pose: "grip", palm: "away", ...o });
  const p = LK.group([{ who: "farmer", ...at("STRIP", "farmer"), t, yaw: -58, headYaw: -56, pitch: 14 + 2 * tug, hatDown: true, pose: "kneel", front: "R", hands: { L: g(26, 66, { aim: [-0.8, -0.4, 0.2] }), R: g(40, 190, { aim: [-0.9, 0, 0.2] }) } }, bo]);
  return cam(1.1 + 0.03 * lin(f, 0, 1.93), [545, 1100], [540, 1090], s.back + PR.heat(fr.back, { x: 480, y: 560, w: 160, h: 260, t }) + s.mid + oldShirt(228, 1630, 165) + p.svg + s.front + s.light);
}
function s6(t, x) {
  const f = x.f, s = LF.field("SHIRT", { t, shimmer: 1 }), fr = LD.far({ t, at: V.SHIRT.people.lady }), b = at("SHIRT", "boy"), q = at("SHIRT", "farmer"), land = 0.92, dy = -190 * (1 - ease(lin(f, 0.25, land)) ** 1.0), on = f >= land, sq = 9 * hump(f, land, land + 0.22);
  const st = (ph) => Math.sin(f * 4.1 + ph), pitch = 17 - 3 * hump(f, land, land + 0.3) - 9 * seg(f, 2.2, 2.6);
  const bo = { ...b, y: b.y + sq, t, yaw: 8, headYaw: 6, pitch, expr: ex(f, [[0, "proud"], [0.75, "beam"]], 0.35), look: tk(f, [[0.72, [0, 0.9]], [0.86, [0, -0.7]], [1.15, [0, -0.6]], [1.35, [0, 0.9]], [2.3, [0, 0.9]], [2.5, [0.1, -0.1]]]), hat: on, legs: false, hands: { L: { at: [b.x - 72 + 5 * st(0), b.y + 452 + 46 * st(0)], z: 0.55, pose: "chest", aim: [0.75, 0.35, 0.1], palm: "away" }, R: { at: [b.x + 66 + 5 * st(1.9), b.y + 492 + 42 * st(1.9)], z: 0.55, pose: "chest", aim: [-0.75, 0.35, 0.1], palm: "away" } } };
  const H = on ? null : hatOnHead({ x: bo.x, y: bo.y + dy, k: bo.k, yaw: 6, pitch: lerp(4, 17, lin(f, 0.25, land)), roll: 5 * (1 - lin(f, 0.25, land)), t }), p = LK.person("boy", bo), hold = [bo.x + 262, bo.y - 78 + (on ? 0 : dy)], away = seg(f, land + 0.04, land + 0.78);
  const fo = { ...q, x: q.x + 100 + 26 * seg(f, 1.2, 2.6), t, yaw: 118, headYaw: lerp(105, 122, seg(f, 0.9, 1.6)), hatDown: true, legs: false }, id = away > 0 && away < 1 ? LK.person("farmer", fo).at.handL : [0, 0];   // the arm goes home to where it hangs by itself
  const fa = LK.person("farmer", { ...fo, ...(away < 1 ? { hands: { L: { at: [lerp(hold[0], id[0], away) + 150 * Math.sin(Math.PI * away), lerp(hold[1], id[1], away)], z: lerp(0.5, 0.12, away), pose: away > 0.15 ? "relax" : "grip", aim: [lerp(-0.6, -0.1, away), lerp(-0.7, 1, away), 0.1], palm: "down", swing: 20, over: away < 0.5 } } } : {}) });
  return s.back + PR.heat(fr.back, { x: 560, y: 560, w: 180, h: 420, t }) + s.mid + (H ? H.back : "") + p.svg + (H ? H.front : "") + fa.svg + s.front + s.light;
}
function s7(t, x) {
  if (x.framing === "B") return cart(t, x, false);
  const f = x.f, s = LF.field("RUN", { t, gust: 0.2 }), z = 1 - 0.1 * f, vp = [705, 800], R = V.RUN.runners.map(([a, b, k], i) => { const q = z * (1 - 0.02 * i); return [vp[0] + (a - vp[0]) * q, vp[1] + (b - vp[1]) * q, k * q]; });
  let d = ""; R.forEach(([a, b, k], i) => { for (let j = 0; j < 3; j++) { const T = 0.62, u = ((f + 0.2 * i + j * T / 3 + 1) / T) % 1; d += puff(a + (j - 1) * 0.5 * k, b + 5.0 * k, k * 0.62, u, i * 5 + j); } });
  const w = f * TAU, sx = 4 * Math.sin(w * 3.1), sy = 4 * Math.sin(w * 4.3 + 1), bl = Math.max(...x.ev.bell7.map((e) => 0)) || LT.stroke(t - x.ev.bell7[0] + LT.HIT) + LT.stroke(t - x.ev.bell7[1] + LT.HIT);
  return push(1.04, [540, 960], s.back + farBell(706, 624, 11, bl) + s.mid + LK.runners(R, f + 0.35) + d + s.front + s.light, sx, sy);
}
const farBell = (x, y, k, sw) => { const a = sw * 0.7, c = Math.cos(a), d = Math.sin(a), q = ([u, v]) => [x + (u * c - v * d) * k, y + (u * d + v * c) * k]; return ink(PR.P([[-0.35, 0], [0.35, 0], [0.55, 0.9], [0.85, 1.25], [-0.85, 1.25], [-0.55, 0.9]].map(q)), M.bronze, 1.6); };
// the cart: 7 B stands, 8 rolls
function cart(t, x, roll) {
  const f = x.f, s = LF.field("CART", { t, shimmer: roll ? 0 : 1, lite: roll ? 2 : 0, gust: roll ? 0.5 * hump(f, 1.15, 2.2) : 0 }), e = roll ? (f / 2.4) ** 1.35 : 0, H0 = [900, 800], z = lerp(1, 0.92, e), dx = 200 * e + (roll ? 0 : 0), dy = -26 * e, W = ([a, b]) => [H0[0] * (1 - z) + dx + a * z, H0[1] * (1 - z) + dy + b * z];
  const c = PR.cart({ x: 0, y: 0, t, roll: roll ? 1.5 * e + 0.15 * f : 0, jolt: roll ? 0.8 : 0.12 }), jo = roll ? 2.4 * Math.sin(t * 17) + 1.6 * Math.sin(t * 9.1) : 0, set = roll ? 0 : 1 - go(f, 0.1, 0.75, 0.12);
  const li = at("CART", "little"), out = roll ? tk(f, [[0, 0.55], [0.5, 1], [1.5, 1], [2.2, 0.6]]) : 0, q = LK.person("little", { ...li, y: li.y + jo - 60 * set, x: li.x + 30 * set, t, pose: "sitCart", yaw: -58, headYaw: roll ? -62 : lerp(-20, -62, seg(f, 0.7, 1.1)), lean: roll ? -7 * out : 6 * set, expr: roll ? ex(f, [[0, "call"], [1.5, "smile"]], 0.3) : "smile", talk: roll ? 0.7 * hump(f, 0.15, 0.5) + 0.7 * hump(f, 0.7, 1.05) : 0, look: [-0.8, 0], out });
  const fm = LK.person("farmer", { ...at("CART", "farmer"), t, y: at("CART", "farmer").y + jo * 0.8, pose: "sitCart", yaw: 172, headYaw: roll ? 176 : tk(f, [[0, 170], [0.12, 170], [0.4, 138], [2.05, 138], [2.4, 168]]), hatDown: true, talk: roll ? 0 : x.talk("L08", t), pitch: roll ? 4 : 2 * Math.sin(t * 6) * (x.talk("L08", t) > 0.06 ? 1 : 0) });
  const b0 = at("CART", "boy"), J = W([q.at.jug[0] - 0.52 * q.at.jugK * 150, q.at.jug[1]]); let b;
  if (roll) {
    const step = tk(f, [[0, 0.05], [0.95, 0.98], [1.45, 1.24]]), bx = tk(f, [[0, 196], [0.95, 292], [1.35, 286]]), rch = tk(f, [[0, 0.35], [0.3, 0.8], [0.9, 1], [1.15, 1], [1.5, 0]]), wave = seg(f, 1.45, 1.8), gap = tk(f, [[0, 120], [0.9, 30], [1.1, 62]]), hx = Math.min(J[0] - gap, bx + 235), hand = [lerp(bx + 120, hx, rch), lerp(1230, J[1] + 6, rch)], wv = [bx + 128 + 26 * Math.sin((f - 1.5) * 13), 850];
    const hR = wave > 0 ? [lerp(hand[0], wv[0], wave) + 70 * Math.sin(Math.PI * wave), lerp(hand[1], wv[1], wave)] : hand;
    b = LK.person("boy", { ...b0, x: bx, y: b0.y + 4 * Math.sin(step * TAU * 2), t, pose: "walk", step, legs: true, yaw: 56, headYaw: 60, lean: tk(f, [[0, 5], [0.9, 13], [1.4, 1]]), expr: ex(f, [[0, "hope"], [1.15, "beam"]], 0.25), talk: 0.5 * hump(f, 1.2, 1.5) + 0.5 * hump(f, 1.6, 2), hat: true, look: [0.8, 0.05], hands: { R: { at: hR, z: 0.6, pose: wave > 0.35 ? "push" : "flat", aim: wave > 0 ? [lerp(1, 0.1, wave), lerp(-0.05, -1, wave), 0.15] : [1, -0.05, 0.1], palm: wave > 0.5 ? "away" : "up", swing: 24 } } });
  } else { const nod = hump(f, 1.15, 1.45) + hump(f, 1.5, 1.8); b = LK.person("boy", { ...b0, y: b0.y + 4 * nod, t, yaw: 52, headYaw: 58, pitch: 12 * nod - 3, expr: ex(f, [[0, "hope"], [0.95, "beam"]], 0.25), hat: true, look: [0.8, 0] }); }
  const g = c.back + fm.svg + q.svg + c.front, k = (v) => (roll ? `<g transform="translate(${r1(H0[0] * (1 - z) + dx)} ${r1(H0[1] * (1 - z) + dy)}) scale(${z.toFixed(4)})">${v}</g>` : v);
  let lady, gu = "";
  if (!roll) { const l = LD.far({ t, at: V.CART.people.lady7 }); lady = PR.heat(l.back, { x: 420, y: 660, w: 200, h: 360, t, a: 0.6 }); }
  else {   // the gust runs through the wheat from left to right; behind it she stands
    const gx = lerp(-160, 1300, lin(f, 1.08, 1.62)), big = gx > -100 ? LD.tree({ t, hats: [0, 1] }).back : "", sm = gx < 700 ? LD.far({ t, at: V.CART.people.lady7 }).back : ""; const half = (d, inner) => (inner ? PR.clip(d, inner) : "");
    lady = gx <= -100 ? sm : half(PR.P([[gx, -200], [1400, -200], [1400, 2100], [gx - 90, 2100]]), sm) + half(PR.P([[-300, -200], [gx, -200], [gx - 90, 2100], [-300, 2100]]), big);
    if (gx > -120 && gx < 1260) for (let i = 0; i < 26; i++) { const y = 640 + 560 * hash(i * 3.1), X = gx - 160 * hash(i * 1.7) + 60 * Math.sin(f * 9 + i), w = 34 + 60 * hash(i * 5); gu += PR.O([[X - w, y + 12 * Math.sin(i + f * 7)], [X, y - 9], [X + w * 0.7, y - 18 * hash(i)]]); }
    gu = gu ? ln(gu, 7, PR.WH.wheatL, 0.95) + puff(gx - 40, 900, 170, 0.35, 3) : "";
  }
  return s.back + lady + s.mid + gu + k(g) + b.svg + s.front + s.light;
}

// ================================================================ 9 - 10: she is there
function s9(t, x) {
  const f = x.f, stopF = x.ev.cricketsStop - x.f0;
  if (x.framing === "A") {
    const step = tk(f, [[0, 0.16], [stopF, 0.16]]) + 1.66 * lin(f, 0, stopF), q = step % 1, n = Math.floor(step), up = seg(f, stopF + 0.08, stopF + 0.38), s = LF.field("ALONE", { t, wind: 1 - up });
    const p = LK.person("boy", { ...at("ALONE", "boy"), t, yaw: 34, headYaw: lerp(34, 6, up), pose: "pull", step, expr: ex(f, [[0, "proud"], [stopF + 0.06, "stammer"]], 0.2), hat: true, pitch: lerp(10 + 4 * Math.sin(f * 8.4), -16, up), look: up > 0 ? [0, -0.5 * up] : undefined }), m = [0, 1].map((i) => (p.at.handL[i] + p.at.handR[i]) / 2);
    const held = q < 0.74 && f < stopF + 9 ? PR.flaxBundle({ x: m[0], y: m[1], len: 235, ang: -76 + 60 * seg(q, 0.42, 0.7), tied: false, roots: q > 0.3, soil: 1, fall: q > 0.35 ? clamp((q - 0.35) * 4) : 0, seed: 3 + n }).svg : "", lay = (i) => PR.flaxBundle({ x: 742 + 26 * i, y: 1392 - 46 * i, len: 235, ang: -8 + 9 * i, tied: false, roots: true, soil: 1, seed: 3 + i }).svg;
    return s.back + s.mid + (step > 1.7 ? lay(1) : "") + (step > 0.74 ? lay(0) : "") + p.front + held + p.hands + s.front + s.light;
  }
  const [a, b] = x.ev.shadow9, ho = x.ev.hoof9, u = ease(lin(t, a, b)) * 0.94 + 0.06 * lin(t, b, x.f1), gu = LL.gust(lin(t, b - 0.05, ho + 0.35)), s = LF.ground("HANDS", { t, gust: gu }), h = LK.earthHands({ mode: "still", t }), come = go(t, b + 0.02, ho - 0.08, 0.04), l = LD.hem({ t, x: 30, lift: 0.8 * go(t, ho - 0.07, ho + 0.16, 0.08), hooves: 0, shade: false }), hoof = B.hoof({ top: [300, 470], foot: [322, 905], k: 860, flip: -1, seed: 1 });
  let dust = ""; for (let i = 0; i < 5; i++) dust += puff(200 + 170 * i, 800 + 40 * hash(i), 110, lin(t, b + 0.12 + 0.05 * i, ho + 0.42), i * 3);
  return s.back + h.back + h.svg + noonShadow([620, -160], [610, 1590], 560, u, t, 1) + dust + (come > 0.9 ? hoof : "") + (t > b + 0.02 ? `<g transform="translate(0 ${r1(-960 * (1 - come))})">${l.back + l.front}</g>` : "");
}
// her shadow, looked down upon: robe, narrow shoulders, thin neck, big pointed hood, one arm with the sickle hanging free beside it. from = feet, to = tip of the hood; u 0..1 = it slides on along its own line
function noonShadow(from, to, w, u, t, side = 1, foot = 1) {
  const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy), a = [dx / L, dy / L], n = [-a[1] * side, a[0] * side], sw = LL.wind(t, from[0]) * 0.035, q = (v, x) => { const c = v * L - (1 - u) * L, b = (x + sw * v * v) * w; return [from[0] + a[0] * c + n[0] * b, from[1] + a[1] * c + n[1] * b]; }, m = (al, b) => q(al / L, b / w), vS = 1 - (1.02 * w) / L, hd = (v) => (v > 0.655 ? 1 - ((1 - v) / 0.345) * (1 - vS) : (v / 0.655) * vS);
  const S = [[0, -0.5], [0.04, -0.47], [0.3, -0.36], [0.5, -0.2], [0.6, -0.3], [0.66, -0.36], [0.69, -0.28], [0.715, -0.11], [0.75, -0.1], [0.765, -0.2], [0.8, -0.27], [0.86, -0.25], [0.91, -0.13], [0.96, 0.02], [1, 0.14], [0.95, 0.17], [0.9, 0.24], [0.84, 0.29], [0.79, 0.26], [0.76, 0.16], [0.745, 0.1], [0.715, 0.12], [0.69, 0.3], [0.655, 0.37], [0.6, 0.3], [0.5, 0.2], [0.3, 0.36], [0.04, 0.47], [0, 0.5]].map(([v, x]) => q(hd(v), x * lerp(foot, 1, clamp(v / 0.5))));
  const rib = (P, W) => { const A = [], C = []; P.forEach((p, i) => { const e = P[Math.min(P.length - 1, i + 1)], b = P[Math.max(0, i - 1)], X = e[0] - b[0], Y = e[1] - b[1], l = Math.hypot(X, Y) || 1, h = W(i / (P.length - 1)) / 2; A.push([p[0] - Y / l * h, p[1] + X / l * h]); C.push([p[0] + Y / l * h, p[1] - X / l * h]); }); return PR.C([...A, ...C.reverse()], true, 0.4); };
  const Rr = 0.33 * w, hand = [vS * L + 0.02 * w, 0.68 * w], c = [hand[0] + 0.12 * w + Rr, hand[1] - 0.02 * w], arc = Array.from({ length: 19 }, (_, i) => { const g = Math.PI + 0.12 - (i / 18) * 3.95; return m(c[0] + Math.cos(g) * Rr, c[1] + Math.sin(g) * Rr); }), arm = [q(hd(0.65), 0.3), m(vS * L - 0.22 * w, 0.47 * w), m(vS * L - 0.36 * w, 0.62 * w), m(vS * L - 0.22 * w, 0.69 * w), m(...hand)];
  return `<g fill="${E.shadow}" opacity=".64">` + pth(PR.C(S, true, 0.28), E.shadow) + pth(rib(arm, (v) => w * (0.15 - 0.05 * v)), E.shadow) + pth(rib([m(hand[0] - 0.14 * w, hand[1] + 0.02 * w), m(...hand), arc[0]], () => w * 0.075), E.shadow) + pth(rib(arc, (v) => w * 0.13 * Math.sin(Math.PI * (0.12 + 0.88 * v)) ** 0.8 + 1), E.shadow) + "</g>";
}
function s10(t, x) {
  const f = x.f;
  if (x.framing === "B") {
    const near = lerp(0.3, 0.5, lin(f, 0, 1.63)), s = LF.field("EAR", { t }), v = x.talk("L09", t), l = LD.ear({ view: "EAR", t, near, lookAt: eye("EAR"), mouth: { ...LD.say(v, t) }, crumbs: v > 0.06 ? 0.7 : 0.2 }), bk = go(f, 0.12, 0.5, 0.1), hit = 0.46;
    const p = boy("EAR", { t, dx: 34 * (1 - bk), dy: 5 * hump(f, 0.12, 0.5) + breath(t, 2), yaw: 8, headYaw: 20, pitch: -3 * seg(f, hit, hit + 0.12), roll: -2 * bk, expr: ex(f, [[0, "stammer"], [hit, "nothing"]], 0.15), sweat: 0.4, hat: true, talk: 0, blink: 0, look: tk(f, [[hit + 0.05, [0.85, -0.3]], [hit + 0.17, [-0.25, 0.95]], [hit + 0.62, [-0.1, 0.95]], [hit + 0.76, [0.85, -0.3]]]) });
    return push(1.1 + 0.03 * lin(f, 0, 1.63), [540, 1180], stack(s, l, p));
  }
  const a = x.at("L09"), b = x.word("L09", 5) + 0.5, u = lin(t, a, b), short = (L) => L.filter(([X, , len]) => X < 500 || len < 700).concat([[985, 2060, 560, 4], [1085, 2070, 640, -5]]).map((q) => (q[0] < 0 || q[0] > 90 ? q : [q[0] - 50, ...q.slice(1)])), s = LF.low("GROUND", { t, near: short, gust: 0.3 * LL.gust(lin(t, a, b)) }), v = x.talk("L09", t);
  const l = LD.ground({ u, t, lookAt: u > 0.3 ? eye("GROUND") : undefined, mouth: LD.say(v, t), crumbs: v > 0.06 && u > 0.3 ? 0.8 : 0 }), y1 = tk(f, [[1.75, 160], [2.4, 26]]), y2 = tk(f, [[1.6, 160], [2.15, 32]]);
  const p = boy("GROUND", { t, yaw: y1, headYaw: y2, pitch: tk(f, [[0, -10], [0.5, -16], [1.6, -16], [2.2, -5]]), expr: ex(f, [[0, { name: "stammer", bi: 0.11, bo: -0.034, kn: 0 }], [2.3, { name: "nothing", bi: 0.12, bo: -0.034, kn: 0, mo: 0.13 }]], 0.4), hat: true, look: [0.95, -0.55], dy: breath(t, 1.5) });
  return push(1.02, [540, 960], stack(s, l, p), 0, lerp(-34, 26, ease(lin(f, 0, 4.3))));
}

// ================================================================ 11 - 16: the game
function s11(t, x) {
  if (x.framing === "A") {
    const e = x.ev.uproot11, gr = x.at("L10"), th = x.word("L10", 3), u = tk(t, [[gr - 0.1, 0], [gr + 0.35, 0.1], [th, 0.12], [th + 0.35, 0.33], [e - 0.06, 0.36]]) + 0.5 * (1 - (1 - lin(t, e - 0.06, e + 0.24)) ** 2), s = LF.ground("HANDS", { t }), h = LK.earthHands({ mode: "pull", u, t });
    return push(1.04 + 0.03 * lin(x.f, 0, 2.5), [540, 1100], s.back + h.back + h.svg, 0, 10 * pulse(t, e - 0.04, 0.2) * Math.sin(t * 90));
  }
  const f = x.f, b = at("ROUND", "boy"), v = x.talk("L10", t), up = go(f, 0, 0.42, 0.08), s = LF.field("ROUND", { t }), l = LD.ear({ view: "ROUND", t, near: 0.3 * lin(f, 0, 1.23), lookAt: eye("ROUND"), mouth: herLips(x.lead("L10", t), t) }), Y = lerp(560, 470, up);
  const p = boy("ROUND", { t, dy: breath(t), yaw: 14, headYaw: 26, expr: ex(f, [[0, "talk"], [0.95, "stammer"]], 0.2), talk: v, sweat: 0.9, dust: 0.4, hat: true, look: [0.8, -0.35], hands: { L: { at: [b.x - 34, b.y + Y + 50], z: 0.8, pose: "grip", aim: [0.9, -0.2, 0.3], palm: "us" }, R: { at: [b.x + 66, b.y + Y - 6], z: 0.8, pose: "grip", aim: [-0.9, -0.2, 0.3], palm: "us" } } });
  const m = [0, 1].map((i) => (p.at.handL[i] + p.at.handR[i]) / 2);
  return push(1.08, [520, 1200], stack(s, l, p, { held: PR.flaxBundle({ x: m[0], y: m[1], len: 600, ang: -60, soil: 1, seed: 5 }).svg, under: true }));
}
function s12(t, x) {
  if (x.framing === "B") { const e = x.ev.blade12, d = t - e; return collarShot(t, { near: 0.62 + 0.38 * slide(t, e), sx: -20 + 60 * slide(t, e), gulp: lin(t, e + 0.22, e + 0.66), sweat: 1, snap1: d < 0 ? 0 : 0.105 * (d < 0.1 ? d / 0.1 : Math.exp(-(d - 0.1) * 5) * (0.75 + 0.25 * Math.cos((d - 0.1) * 40))) }); }
  const e = x.ev.stone12, so = x.word("L11", "soft."), rp = 0.16 + 0.6 * pulse(t, e + 0.1, 1.7) ** 1.3, s = LF.pond({ t, ripple: rp, stone: lin(t, e - 0.35, e + 0.75), sag: 14 * go(t, so, so + 0.35, 0.3) }), v = x.lead("L11", t), l = bright(() => LD.reflection({ t, k: 350, y: 800, near: 0.8 * ease(lin(x.f, 0, 2.87)), ripple: rp * 0.8, a: 0.62, mouth: herLips(v, t) }));
  return push(1.05 + 0.05 * lin(x.f, 0, 2.87), [600, 860], s.bottom + l.back + l.front + l.top + s.surface + s.front);
}
// the reflection takes its light from the noon above the water
const bright = (fn) => { LL.mood("noon"); try { return fn(); } finally { LL.mood("shade"); } };
function s13(t, x) {
  const f = x.f, br = x.word("L13", "break"), na = x.word("L13", "through"), u = 0.5 * go(t, br - 0.1, br + 0.5, 0) + 0.5 * go(t, na - 0.1, na + 0.45, 0), nr = ease(lin(f, 0, 3.2)), v = x.lead("L13", t), s = LF.sky("NAILS", { t }), l = LD.nails({ t, y: V.NAILS.people.lady[1] + 40 * nr, k: 620 + 66 * nr, mouth: herLips(v, t, 0.4), crumbs: 0, look: [0.12 * Math.sin(t * 1.1), 0.75] });
  const h = LK.combHands({ u, t }), b = PR.nailBoard({ x: 540, y: 1330, w: 1300, t }), fb = PR.fibres({ x: 540, y: 1330, w: 1300, u: 0.62 * u, tail: h.at.hand, t });
  return push(1 + 0.08 * lin(f, 0, 3.2), [500, 830], s.back + l.back + l.front + l.top + bench(1330 + 390) + b.back + fb.svg + b.front + h.svg);
}
const bench = (y) => { let g = ""; for (let i = 0; i < 9; i++) { const X = 90 + 120 * i + 40 * hash(i), Y = y + 34 + 190 * hash(i * 3); g += PR.O([[X, Y], [X + 60, Y + 5], [X + 130, Y - 3]]); } return ink(PR.P([[-140, y - 30], [1220, y - 30], [1220, 2080], [-140, 2080]]), M.boardD, 6) + ln(g, 4, INK, 0.5); };
function s14(t, x) {
  const f = x.f;
  if (x.framing === "B") { const e = x.ev.knot14 - x.f0, h8 = tk(f, [[0, 0.2], [e * 0.62, 0.44], [e, 0.735], [e + 0.32, 0.79], [e + 0.85, 1]]), jk = pulse(f, e, 0.3), sw = 9 * Math.sin((f - e) * 7) * Math.exp(-2.2 * Math.max(0, f - e)) * (f > e ? 1 : 0), l = LD.belt({ t, pan: 1, hat8: h8, swing: (i) => 2 * Math.sin(t * 1.9 + i) + (i > 4 ? 0.35 * sw : 0) }); return cam(1.06, [560, 1010], [540, 990 - 8 * jk], LF.sky("BELT", { t }).back + l.back + l.front + l.top); }
  const v = x.talk("L14", t), g0 = x.LINE.L14.abs[1][2], long = t > 50.95 && t < g0 ? 0.72 + 0.1 * Math.sin(t * 5) : t > 52.3 && t < 52.8 ? 0.42 + 0.06 * Math.sin(t * 6) : v, a = g0 - 0.28, lift = lin(t, a + 0.32, a + 1.22), off = 0.62 * ease(lift), s = LF.field("SHOULDER", { t }), sw = LL.wind(t, 100);
  const go2 = ease(lin(t, a + 0.8, a + 1.6)), p = boy("SHOULDER", { t, dy: breath(t, 2), yaw: 20, headYaw: 30, expr: ex(t, [[0, "squint"], [a + 0.34, "stammer"], [a + 1.0, "squint"]], 0.2), talk: long, hat: lift < 1 || go2 < 1, hatOff: off, hatGo: [-960 * go2, -90 * go2], sweat: 1, blink: 0, look: tk(t, [[a + 0.3, [0.9, -0.2]], [a + 0.42, [-0.5, -0.8]], [a + 0.85, [-0.5, -0.8]], [a + 1.0, [0.9, -0.2]]]), pitch: -3 * hump(t, 50.9, g0) });
  const H = p.at.hat ?? [500, 700], come = 1 - ease(lin(t, a - 0.1, a + 0.28)), gp = [H[0] - 30 - 520 * come, H[1] + 18 - 560 * come], show = t > a - 0.1 && go2 < 1, L = show ? LD.limb({ sh: [-330, gp[1] - 520], el: [gp[0] - 330, gp[1] - 250], grip: gp, ang: 52, hk: 190, pose: "grip", flip: -1, k: 430, sw, owner: "lady.R", sleeve: false, edge: true, seed: 2 }) : null;
  const l = dark(() => LD.back({ t, x: -170, k: 400, y: 640, hats: [] }));
  return push(1.02 + 0.03 * lin(f, 0, 2.43), [560, 1150], s.back + s.mid + (L ? L.arm + L.hand.back : "") + p.svg + (L ? L.hand.front : "") + l.back + l.front + l.top + s.front);
}
// her side that is turned away from the light
function dark(fn) { const o = {}, K = ["linen", "linenL", "linenS", "linenD"], C = [mix(M.linenS, M.linenD, 0.3), M.linenS, M.linenD, mix(M.linenD, INK, 0.35)]; K.forEach((k, i) => { o[k] = M[k]; }); K.forEach((k, i) => { M[k] = C[i]; }); try { return fn(); } finally { Object.assign(M, o); } }
function s15(t, x) {
  const f = x.f, c = x.ev.chin15, [g0, g1] = x.ev.gape15, v = x.talk("L15", t), g = lin(t, g0, g1), gape = 0.3 * ease(lin(g, 0, 0.5)) + 0.7 * ease(lin(g, 0.4, 0.94)), still = seg(t, c - 0.35, c - 0.1), lf = 1 - (1 - lin(t, c, c + 0.3)) ** 2, near = tk(t, [[55.9, 0.7], [56.5, 0.78], [57.0, 0.8], [c, 0.8]]) + 0.2 * lf;
  const s = LF.sky("CHIN", { t, wind: 1 - still }), l = LD.chin({ gape, near, grip: [-90, 1290], elbow: [-260, 1000], t, calm: 1 - still, lookAt: eye("CHIN", 0, -40 * lf), mouth: herLips(x.lead("L15", t), t, 0.4) }), up = l.at.lift ?? 0;
  const p = boy("CHIN", { t, dy: -up + breath(t, 2 * (1 - still)), yaw: 20, headYaw: 38, pitch: -14 * lf, talk: v, expr: ex(t, [[0, "stammer"], [55.95, "think"], [56.55, "stammer"], [57.05, "nothing"]], 0.18), sweat: 1, blink: 0, idle: lerp(1, 0.25, still), look: tk(t, [[55.2, [0.85, -0.3]], [55.9, [0.85, -0.3]], [56.0, [-0.95, 0.05]], [56.22, [-0.95, 0.05]], [56.33, [0.5, 0.7]], [56.5, [0.5, 0.7]], [56.6, [0.85, -0.3]], [56.98, [-0.6, -0.5]], [c, [-0.2, 0.95]], [c + 0.16, [0.9, -0.35]]]) });
  return push(1 + 0.07 * ease(lin(f, 0.3, 3.2)), [700, 1010], s.back + l.back + p.svg + l.front + l.top);
}
function s16(t, x) {
  const f = x.f, v = x.talk("L16", t), sh = x.word("L16", "shirt!"), th = x.word("L16", "This"), e = x.voEnd("L16"), u = 0.94 * lin(t, e - 0.1, x.t1 + 0.02), gape = 1 - seg(t, sh - 0.02, sh + 0.23), shake = Math.sin((t - th) * 26) * hump(t, th - 0.03, th + 0.5), near = tk(t, [[sh, 1], [sh + 0.5, 0.72], [x.t1, 0.6]]), s = LF.field("ROUND", { t });
  const p = boy("ROUND", { t, dx: 2.5 * shake, dy: breath(t, 2) + 3 * shake, yaw: 10, headYaw: tk(t, [[x.t0 + 0.2, 26], [x.t0 + 0.4, 12], [th - 0.3, 24]]), pitch: tk(t, [[x.t0 + 0.12, -6], [x.t0 + 0.34, 15], [x.t0 + 0.8, 14], [x.t0 + 1.0, -4], [th - 0.1, -4], [th + 0.05, 5], [th + 0.4, -4]]), expr: ex(t, [[0, "idea"], [e, "stammer"]], 0.25), talk: Math.min(1, v * 1.1), grab: 1, sweat: 0.7, dust: 0.5, look: tk(t, [[x.t0 + 0.1, [0.7, -0.3]], [x.t0 + 0.3, [0.1, 0.9]], [x.t0 + 0.8, [0.1, 0.9]], [x.t0 + 0.95, [0.8, -0.35]], [e + 0.1, [0.8, -0.35]], [e + 0.3, [0.35, 0.95]]]) });
  const l = LD.stroke({ u, p: [454, 1432], along: [2, 66], t, near, gape, roll: 19 + 6 * seg(t, sh + 0.2, sh + 0.8), lookAt: eye("ROUND"), mouth: gape > 0.02 ? undefined : { shape: "rest", open: 0.1 } });
  return cam(1.25, [500, 1175], [540, 960], stack(s, l, p, { under: true }));
}
const S = { 1: s1, 2: s2, 3: s3, 4: s4, 5: s5, 6: s6, 7: s7, 8: (t, x) => cart(t, x, true), 9: s9, 10: s10, 11: s11, 12: s12, 13: s13, 14: s14, 15: s15, 16: s16 };
export const HAS = Object.keys(S).map(Number);
export function draw(shot, t, x) { LK.resetIds(); return S[shot]?.(t, x) ?? ""; }
