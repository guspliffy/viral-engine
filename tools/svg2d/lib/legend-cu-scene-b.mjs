// The footprints (Curupira): THE FILM, shots 6, 8, 17-24 (home in the evening, the fence, the trail to the house, she is there, rain, the voice, two shadows, the last picture). SB (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   hits(shot, x) -> [{ t (board time), name }] = the moments the sound must hit, from the same numbers the picture uses (KEYS below).
//   One function per framing (yard6, leaves6, fence, yard17, bed, trees19, yardtop, sleep, feet, shadows, morning, trees24), each takes a plain state object; shotNN(t, x) types the movement.
//   KEYS[shot](x) -> the moments of the shot in seconds since its start; everything hangs on word(), voEnd() and the shot's own ends, never on a typed board time.
//   Pure functions of their numbers. No random, no clock.
// ===================================================================
import * as CU from "./legend-cu-look.mjs";
import * as CP from "./legend-cu-plan.mjs";
import * as CO from "./legend-cu-props.mjs";
import * as PP from "./legend-cu-people.mjs";
import { trail, smokeOf } from "./legend-cu-prints.mjs";
import { yard, hen, C, P, O, fill, line, form, clip, lf } from "./legend-cu-yard.mjs";
import { room } from "./legend-cu-room.mjs";
import { forest } from "./legend-cu-forest.mjs";
import { it } from "./folklore/cast/curupira.mjs";
import { inLeaves } from "./folklore/cast/curupira-head.mjs";
const { M, E, INK, clamp, lerp, mix, hash } = CU, V = CP.VIEWS, r1 = (v) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------- time
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => ease((t - a) / (b - a)), lin = (t, a, b) => clamp((t - a) / (b - a));
const go = (t, a, b, over = 0.06) => ease((t - a) / (b - a)) + over * Math.sin(Math.PI * clamp(((t - a) / (b - a) - 0.72) / 0.9)) ** 2;
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
function ex(t, K, dur = 0.2) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const u = (t - K[i][0]) / (K[i][2] ?? dur); return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const push = (z, at, body, dx = 0, dy = 0) => (z === 1 && !dx && !dy ? body : `<g transform="${CP.push(z, at, dx, dy)}">${body}</g>`);
const W = (x, id, n) => x.word(id, n) - x.t0, END = (x, id) => x.voEnd(id) - x.t0;   // seconds since the shot's start
// ---------------------------------------------------------------- small shared things
const contact = (x, y, rx, a = 0.4) => `<path d="${C(Array.from({ length: 12 }, (_, i) => { const q = i / 6 * Math.PI, k = 1 + 0.08 * Math.sin(i * 2.7); return [x + Math.cos(q) * rx * k, y + Math.sin(q) * rx * 0.17 * k]; }))}" fill="${INK}" opacity="${r1(a * 10) / 10}"/>`;
const puff = (x, y, r, a, u) => { if (a < 0.03) return ""; const B = (dx, dy, q) => C(Array.from({ length: 9 }, (_, i) => { const w = i / 9 * 2 * Math.PI, k = 1 + 0.14 * Math.sin(i * 2.1 + dx); return [x + dx * r + Math.cos(w) * r * q * k, y + dy * r + Math.sin(w) * r * q * 0.8 * k]; })); return fill(B(-0.45, -0.3 - u, 0.5) + B(0.35, -0.55 - 1.3 * u, 0.62) + B(0, -1.1 - 1.7 * u, 0.42), E.smoke, a) + fill(B(0.2, -0.75 - 1.3 * u, 0.26), E.glint, a * 0.5); };
const P3 = (v, w) => { const [x, y, k] = V[v].people[w]; return { x, y, k }; };
const both = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ================================================================ the moments (s since the shot's start)
export const KEYS = {
  6: (x) => { const see = W(x, "L07", 3), nina = W(x, "L07", 0); return { out: nina + 0.1, jump: see + 0.02, caught: see + 0.36, B: x.voEnd("L07") }; },
  8: (x) => ({ stop: 0.62, wait: W(x, "L10", 1), me: W(x, "L10", 3), sad: END(x, "L10") + 0.28 }),
  17: (x) => ({ stop: 0.8, house: W(x, "L19", 4) }),
  18: (x) => ({ pull: 0.1, off: 0.5, sit: 0.92, hold: END(x, "L20") + 0.08 }),
  19: (x) => { const b = x.word("L21", 8) - x.t0; return { swing: 0.55, let: Math.min(1.0, W(x, "L21", 4) + 0.05), leaves: 1.75, smooth: b }; },
  20: (x) => ({ come: W(x, "L22", 1) }),
  21: () => ({ down: 0.62, light: 0.72, heel: 1.32, go2: 1.6 }),
  22: (x) => ({ up: 0.5, turn: END(x, "L23") }),
  23: (x) => ({ stand: 0.62, beside: W(x, "L24", 5), long: W(x, "L24", 8), end: END(x, "L24") }),
  24: (x) => ({ leaves: W(x, "L26", 0), foot: END(x, "L26") - 0.1 }),
};

// ================================================================ 6 home, evening
function yard6(st) {   // st: t, girl { d (metres run) , ... } | null, pair svg
  const R = yard("YARD", { t: st.t, hens: false }), c = R.cam; let hens = "";
  for (const [i, [X, Y, col, fl]] of [[-1.1, 3.1, M.birdW, 0], [-1.7, 3.7, M.peltL, 1], [0.5, 3.3, mix(M.pelt, M.clay, 0.4), 1]].entries()) {   // they scatter when she shoots through them
    const a = clamp((st.scatter - i * 0.09) / 0.8), dir = [-1, -1, 1][i] * 1, q = c.project([X + dir * 1.5 * a, Y + 0.3 * a, 0]), up = Math.abs(Math.sin(a * Math.PI * 2)) * 34 * (1 - a * 0.6), fly = a > 0 && a < 1;
    hens += `<g transform="translate(0 ${r1(-up)})${fly ? ` rotate(${r1(10 * Math.sin(st.t * 40 + i))} ${r1(q.x)} ${r1(q.y - 20)})` : ""}">${hen(q.x, q.y, q.s / 165, col, st.t, i + 1, fl)}</g>`;
    if (fly) for (let j = 0; j < 3; j++) hens += fill(lf(q.x - dir * (30 + 26 * j) * a, q.y - 30 - 26 * hash(i * 3 + j) + 50 * a * a, j * 1.3 + st.t * 4, 12, 4), M.birdW, 0.9);
  }
  return push(st.z ?? 1, [430, 960], R.back + R.ground + (st.prints ?? "") + hens + st.people + R.front + R.light);
}
const RUN6 = [[-0.03, 1.0], [0.4, 2.7], [0.9, 4.7], [0.62, 7.0], [0.1, 8.6], [-0.36, 9.62]];
const along = (path, d) => { let i = 1, a = 0; for (; i < path.length; i++) { const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); if (d <= a + l || i === path.length - 1) { const u = clamp((d - a) / l), p = path[Math.max(0, i - 2)], q = path[i - 1], r = path[i], s = path[Math.min(path.length - 1, i + 1)], f = (k) => 0.5 * (2 * q[k] + (r[k] - p[k]) * u + (2 * p[k] - 5 * q[k] + 4 * r[k] - s[k]) * u * u + (3 * q[k] - p[k] - 3 * r[k] + s[k]) * u ** 3); return [f(0), f(1)]; } a += l; } return path[path.length - 1]; };
const LEN6 = RUN6.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - RUN6[i - 1][0], p[1] - RUN6[i - 1][1]) : 0), 0);
function shot6(t, x) {
  const K = KEYS[6](x), s = x.s;
  if (x.framing === "B") { const q = t - x.f0, o = 0.9 * ease(lin(q, 0.12, (x.at("L08") ?? t) - x.f0)); return leaves6({ t, open: o, throat: 0.3 + 0.7 * x.talk("L08", t), z: 1 + 0.05 * lin(q, 0, x.f1 - x.f0) }); }
  const H = [296, 820, 200], N = [588, 1010, 165], k = H[2], d = LEN6 * tk(s, [[K.out, 0], [K.out + 0.25, 0.09], [K.jump, 1]]).valueOf(), c = CP.cam(CP.CAMS.YARD), P0 = 0.62;
  const stepN = 0.12 + d / 0.95, came = s < K.jump, jump = lerp(P0, 1, lin(s, K.jump, K.jump + 0.3)), u = lin(s, K.jump + 0.3, K.jump + 0.85);
  // he: comes in from the front, back half to us, calls to the door with the bird held up; turns to her when she is near
  const near = seg(s, K.jump - 0.42, K.jump), inn = 1 - seg(s, -0.35, 0.5), hx = H[0] + 210 * inn, hy = H[1] + 30 * inn + 7 * Math.sin(s * 11) * inn, sway = 14 * Math.sin(Math.max(0, s - K.caught) * 3.1);
  const show = seg(s, 0.08, 0.5), pt = (a, b) => [hx + a * k, hy + b * k], yaw = lerp(118, 42, near), call = x.talk("L07", t);
  const light = { from: [900, 700], col: "#ffd8c0", a: 0.16 }, rim = M.sky2;
  let people = "", hang;
  const bird = (h, a) => CO.bird({ x: h[0] + 2, y: h[1] + 62, k: 170, ang: 88 + a, side: 1, tone: 0 }).svg;
  if (came) {
    const hands = { R: { at: both(both(pt(0.9, 2.5), pt(0.98, -0.3), show), pt(1.35, 2.38), near), z: lerp(0.4, 0.75, near), aim: [lerp(0.3, 0.8, near), lerp(lerp(0.9, -0.6, show), -0.09, near), 0.35], palm: near > 0.5 ? "up" : "us", pose: "grip", swing: 30, over: false }, L: { at: both(pt(-0.62, 2.55), pt(0.43, 2.5), near), z: lerp(0.45, 0.9, near), aim: [lerp(0.15, 0.78, near), lerp(0.95, 0.18, near), lerp(0.3, 0.15, near)], pose: "relax", swing: 40, over: false } };
    const h = PP.person("hunter", { x: hx, y: hy, k, t, yaw, headYaw: lerp(104, 62, near), pitch: lerp(0, 9, near), bow: 4.4 * near, gun: "back", expr: ex(s, [[0, "laugh"]]), talk: call, light, rim, hands });
    hang = h.at.handR; people = h.svg + bird(hang, 6 * Math.sin(s * 5));
    if (s > K.out) {
      const p = along(RUN6, d), g = c.project([...p, 0]), kk = 0.21 * g.s * lerp(1.05, 1.66, ease(d / LEN6)), yw = tk(d / LEN6, [[0, -8], [0.35, -24], [0.6, 24], [0.8, 20], [1, -58]]), fly = Math.abs(Math.sin(stepN * 2 * Math.PI)) * 0.1 * kk;
      const n = PP.person("nina", { x: g.x, y: g.y - 3.95 * kk - fly, k: kk, t, pose: "run", step: stepN, yaw: yw, headYaw: clamp(yw, -40, 20), expr: "joy", light, rim });
      people = contact(g.x, g.y, 1.05 * kk, 0.3) + n.svg + people;
    }
  } else {
    const g = PP.catchHer({ hunter: [H[0] + sway * u, H[1], k], nina: N, t, jump, u, step: stepN + 0.3 * lin(s, K.jump, K.jump + 0.3), from: 1.5, dip: 0.75 * (1 - seg(jump, 0.78, 1)), yaw: u > 0 ? lerp(42, 14, ease(u)) : undefined, light, rim, more: { gun: "back" } });
    const f = s - K.jump, b0 = [H[0] + 1.35 * k, H[1] + 2.38 * k]; people = contact(N[0] + lerp(100, -40, u), 1822, 160 * (1 - 0.45 * lin(jump, P0, 1)) * (1 - 0.5 * u), 0.26 * (1 - 0.7 * u)) + (f < 0.5 ? bird([b0[0] - 30 * f, b0[1] + 60 * f + 2600 * f * f], 60 * f) : "") + `<g transform="rotate(${r1(26 * Math.sin(Math.max(0, s - K.caught) * 5) * u * Math.exp(-1.2 * Math.max(0, s - K.caught))) / 10} ${H[0]} 1950)">${g.svg}</g>`;
  }
  const pr = trail("nina", RUN6, { cam: c, step: 0.8, len: 0.34, upto: Math.max(0, d - 0.25), off: 0.09 });
  return yard6({ t, scatter: s - K.out - 0.22, prints: s > K.out ? pr.svg : "", people, z: 1 + 0.035 * lin(s, 0, 2.9) });
}
function leaves6(st) {
  CU.mood("eve"); const pink = mix(M.sky, M.cloudL, 0.35); CU.mood("eve", "day", 0.86);   // the last sun still lies on the crown: lighter than the yard
  Object.assign(M, { leafL: mix(M.leafL, pink, 0.92), leaf: mix(mix(M.leaf, M.leafL, 0.12), pink, 0.2), leafD: mix(M.leafD, pink, 0.12), leafF: mix(M.leafF, pink, 0.2) });   // pink evening light on what looks at the sky, green in the shade; mood("eve") below puts them back
  const R = forest("LEAVES", { t: -st.t, wind: 0.35, smoke: 0.5 }), [ix, iy, k] = V.LEAVES.people.it;
  const mouth = inLeaves({ x: ix, y: iy, k, open: st.open, throat: st.throat, t: st.t, look: [-0.1, 0.55] }); CU.mood("eve");
  return push(st.z, [540, 900], R.back + R.ground + mouth + R.front + R.light);
}
// ================================================================ 8 the fence
function shot8(t, x) {
  const K = KEYS[8](x), s = x.s, R = yard("FENCE", { t, smoke: lin(s, K.me, x.d) }), F = V.FENCE, N = [F.people.nina[0] + 60, F.people.nina[1], F.people.nina[2]], H = F.people.hunter, k = H[2], light = { from: [300, 600], col: "#ffd8c0", a: 0.16 }, rim = M.sky2;
  const heap = CO.heap({ x: 455, y: 1600, w: 560, h: 780, seed: 5, n: 34 }), top = heap.at.top;
  const hx = lerp(400, -60, s / x.d), st = 0.1 + s * 0.42, hy = H[1] + 9 * Math.sin(st * 4 * Math.PI), m = PP.person("hunter", { x: hx, y: hy, k, t, pose: "loading", step: st, phase: tk(s, [[0.2, 0], [0.7, 1], [2.3, 1], [2.75, 0]]), belt: true, expr: "easy", pitch: 14, light, rim });
  const ph = lerp(0.2, 1, lin(s, -0.1, K.stop)), base = { x: N[0], y: N[1], k: N[2], t, pose: "runStop", phase: ph, fenceY: F.fenceY + 6, light, rim };
  const up = tk(s, [[K.wait - 0.12, 0], [K.wait + 0.16, 1], [K.sad - 0.1, 1], [K.sad + 0.5, 0]]), e = ex(s, [[0, "call"], [K.sad, "wait", 0.45]]);
  let n = PP.person("nina", { ...base, expr: e, talk: x.talk("L10", t), look: [-0.7, -0.35] });
  if (up > 0.002) { const wv = 16 * Math.sin((s - K.wait) * 13) * up, to = [N[0] + 150 + wv, N[1] - 160], a = n.at.handR; n = PP.person("nina", { ...base, expr: e, talk: x.talk("L10", t), look: [-0.7, -0.35], hands: { R: { at: both(a, to, up), z: 0.6, aim: [0.1 + wv / 60, lerp(0.2, -1, up), 0.2], palm: "away", pose: "relax", swing: 40 } } }); }
  return push(1 + 0.2 * ease(lin(s, 0.6, x.d + 0.4)), [880, 1060], R.back + R.ground + heap.svg + CO.flies({ x: top[0], y: top[1] + 120, w: 460, h: 420, t, n: 9, seed: 3, k: 1.2 }) + contact(N[0] + 10, 1770, 130, 0.35) + n.svg + R.front + m.svg + R.light);
}
// ================================================================ 17 the trail to the house
function shot17(t, x) {
  const K = KEYS[17](x), s = x.s, c = CP.cam(CP.CAMS.YARD), R = yard("YARD", { t, rain: 0.18 + 0.4 * lin(s, 0.6, x.d), wet: 0.5 + 0.3 * lin(s, 0, x.d) }), H = V.YARD.people.hunter17, k = H[2];
  const e = seg(s, 0, K.stop), run = 1 - seg(s, K.stop - 0.18, K.stop + 0.12), ph = s * 3.1 * 2 * Math.PI, sink = seg(s, K.house + 0.1, K.house + 0.7);
  const hx = lerp(1090, H[0] + 30, e), hy = lerp(1130, H[1], e) + 16 * Math.abs(Math.sin(ph / 2)) * run + 10 * Math.exp(-6 * Math.max(0, s - K.stop)) * Math.sin(Math.max(0, s - K.stop) * 14) + 16 * sink, kk = lerp(300, k, e);
  const sw = 26 * Math.exp(-1.5 * Math.max(0, s - K.stop)) * Math.cos((s - K.stop) * 5.2) * (s > K.stop ? 1 : 0) + run * 14 * Math.sin(ph), br = 1 - run;
  const lh = [hx - lerp(1.0, 0.8, br) * kk + 0.1 * kk * Math.sin(ph) * run, hy + (lerp(2.35, 2.75, br) + 0.1 * Math.cos(ph) * run) * kk], ol = [hx + lerp(0.78, 0.68, br) * kk, hy + (lerp(2.2, 2.95, br) + 0.3 * Math.sin(ph) * run) * kk];
  const m = PP.person("hunter", { x: hx, y: hy, k: kk, t, yaw: lerp(196, 190, e), headYaw: lerp(200, 214, seg(s, K.stop, K.stop + 0.4)), bow: lerp(12, 0, br), lean: -7 * run, hat: false, wet: 0.55, gun: "back", belt: true, expr: "afraid", light: { from: [300, 1500], col: "#ffe0a0", a: 0.24 }, rim: E.rainL, lantern: { hand: "L", lit: 1, tilt: sw }, hands: { L: { at: lh, z: -0.1, aim: [-0.1, 1, 0], pose: "grip", swing: 24 }, R: { at: ol, z: lerp(-0.35, -0.05, br), aim: [0, 1, -0.2], pose: "relax", swing: 26 } } });
  // rain on embers: from us toward the window they hiss and go dark, one after the other
  const T = 13.2, wave = (dist) => K.house - 0.1 + (T - Math.min(T, dist)) * 0.105 - 0.42, out = (dist) => seg(s, wave(dist), wave(dist) + 0.4);
  const tr = trail("it", CP.TRAILS.toWindow, { cam: c, t, glow: (d) => (d < 1.7 ? 1 : 1 - 0.88 * out(d)) }); let hiss = "";
  for (const q of tr.list) { const a = s - wave(q.dist), z = q.s / 200; if (q.dist > 1.7 && q.y < 2000) { hiss += puff(q.x, q.y, 34 * z, 0.75 * Math.sin(Math.PI * clamp(a / 0.8)), clamp(a / 0.8)); } }
  const L = m.at.flame ? CO.lanternLight({ x: m.at.flame[0], y: m.at.flame[1], r: 2.6 * kk, t, ground: 1880, lit: 1 }) : { back: "", pool: "" };
  const z = tk(s, [[K.stop, 1], [x.d + 0.5, 1.4]]);
  return push(z, [250, 1010], R.back + R.ground + L.pool + L.back + tr.svg + tr.smoke + hiss + m.svg + R.front + R.light);
}
// ================================================================ 18 she is there
const lampBed = { from: [1035, 1060], col: "#ffe6a4", a: 0.34 };
function shot18(t, x) {
  const K = KEYS[18](x), s = x.s, R = room("BED", { t, candle: 1, rain: 0.45 }), H = V.BED.people.hunter, N = V.BED.people.nina, u = lin(s, K.hold, K.hold + 0.55), rise = lin(s, K.off - 0.12, K.sit), kn = N[2] * 0.86;
  const pull = clamp((s - K.pull) / (K.off - K.pull)), pe = pull * pull * (2 - pull), laugh = seg(s, K.hold + 0.45, K.hold + 0.75);
  let people;
  if (u > 0) people = PP.holdTight({ hunter: [H[0], H[1] + 6 * Math.abs(Math.sin(s * 13)) * laugh, H[2]], nina: N, t, u, light: lampBed, exprN: ex(s, [[0, "wait"], [K.hold + 0.1, "sleepy", 0.2], [K.hold + 0.42, "laughSmall", 0.22]]) }).svg;
  else {
    const k = H[2], hx = H[0] - 0.45 * k, hy = H[1] - 0.2 * k + Math.sin(t * 1.7) * 0.012 * k, back = seg(s, K.off, K.off + 0.4);
    const g0 = [600, 1190], g1 = [150, 1330], grab = both(g0, g1, pe), homeR = [N[0] - 0.2 * k, N[1] + 0.75 * k], homeL = [N[0] - 0.62 * k, N[1] + 1.0 * k], fear = ex(s, [[0, "afraid"], [K.off + 0.15, "amazed", 0.3], [K.sit + 0.5, { name: "relief", open: 0.8 }, 0.5]]);
    const people2 = PP.group([
      { who: "hunter", x: hx, y: hy, k, t, pose: "lean", legs: false, hat: false, wet: 1, drips: false, yaw: 46, headYaw: 58, pitch: 6, roll: 2, bow: -4 * Math.sin(Math.PI * pull), expr: fear, light: lampBed, z: 0, hands: { R: { at: both(grab, homeR, back), z: lerp(0.9, 0.5, back), aim: [0.7, 0.35, 0.3], palm: [-0.4, 0, 0.9], pose: back > 0.4 ? "relax" : "grip", swing: 40, over: false }, L: { at: both([grab[0] - 110, grab[1] + 60], homeL, back), z: 1.0, aim: [0.95, -0.12, 0], palm: "away", pose: back > 0.4 ? "relax" : "grip", swing: 46, over: false } } },
      { who: "nina", x: N[0] + 0.1 * kn, y: N[1], k: kn, t, pose: "wake", phase: rise, yaw: lerp(-20, -46, rise), headYaw: lerp(-26, -50, rise), expr: ex(s, [[0, "sleepy"], [2.4, "wait", 0.3]]), blink: s < K.sit + 0.35 ? 0.5 + 0.5 * Math.cos((s - K.off) * 13) : undefined, talk: x.talk("L20", t), z: 0.55 }]);
    people = people2.svg + (pull < 1 ? coverlet(pe, grab) : "");
  }
  return push(1.1 + 0.07 * lin(s, K.hold - 0.3, x.d), [620, 760], R.back + people + R.bed + R.front + R.light);
}
function coverlet(u, g) {   // her blanket over a small lump on the pillow; torn away to the left by the corner he holds
  const a = [[380, 1330], [420, 1180], [560, 1090], [700, 1000], [860, 990], [960, 1080], [1010, 1200], [1060, 1330]], b = [[-260, 1420], [-150, 1250], [g[0] - 40, g[1] - 60], [g[0] + 20, g[1] - 20], [g[0] + 130, g[1] - 150], [g[0] + 240, g[1] - 60], [g[0] + 210, g[1] + 100], [g[0] + 60, g[1] + 220]];
  const L = a.map((p, i) => both(p, b[i], u)), d = C([...L, [L[7][0], L[7][1] + 260], [L[0][0], L[0][1] + 260]], true, 0.5), mid = (i, j, q) => both(L[i], L[j], q), st = [mid(1, 6, 0.25), mid(2, 6, 0.4), mid(3, 7, 0.45), mid(4, 7, 0.55), mid(5, 7, 0.4), mid(1, 7, 0.5), mid(0, 7, 0.65)];
  const star = ([x, y], r) => P(Array.from({ length: 12 }, (_, i) => { const w = i / 12 * 2 * Math.PI, q = i % 2 ? 0.45 : 1; return [x + Math.cos(w) * r * q, y + Math.sin(w) * r * q * 0.8]; }));
  return form(d, M.blank, 6.5, fill(C([mid(4, 5, 0.5), mid(5, 6, 0.3), [L[7][0] + 40, L[7][1] + 300], [L[6][0] - 90, L[6][1] + 200]]), M.blankS, 0.9) + fill(C([L[2], mid(2, 6, 0.5), mid(1, 7, 0.6), mid(1, 6, 0.2)]), M.blankS, 0.6) + line(O([mid(0, 1, 0.4), mid(2, 7, 0.3), mid(4, 7, 0.5), mid(6, 7, 0.4)]) + O([mid(1, 2, 0.4), mid(3, 7, 0.2), mid(5, 7, 0.2)]), M.blankP, 6, 0.8) + st.map((p, i) => fill(star(p, 26 + 4 * (i % 3)), M.blankP, 0.9)).join(""), 4) + line(O([L[1], L[2], L[3], L[4], L[5]].map(([x, y]) => [x + 6, y + 16])), M.blankL, 9, 0.8);
}
// ================================================================ 19A he throws it back / 19B the mud like paper
function shot19(t, x) {
  const K = KEYS[19](x), s = x.s;
  if (x.framing === "B") return yardtop19(t, x, t - x.f0);
  const R = yard("TREES", { t, rain: 0.9 }), [, hy, k] = V.TREES.people.hunter19, hx = 250, a = lin(s, K.let, K.let + 0.8), ph = s < K.let ? tk(s, [[0.05, 0], [K.swing, 0.45], [K.let, 0.6]]) : 0.6 + 0.4 * lin(s, K.let, K.let + 0.5), sink = seg(s, K.let + 0.62, K.let + 1.25), wait = seg(s, K.let + 1.05, K.let + 1.4);
  const m = PP.person("hunter", { x: hx, y: hy + 44 * sink, k, t, pose: "throwFar", phase: ph, thrown: "none", hat: false, wet: 1, drips: true, expr: "afraid", bow: 11 * sink, roll: -11 * wait, headYaw: lerp(158, 172, wait), rim: E.rainL });   // his shoulders fall; he listens for the thud that does not come
  // the gun after it left his hand: a high arc into the black mouth, turning, smaller and smaller, at last only its ember lines like a spark; it never lands
  let fly = ""; if (a > 0 && a < 1) { const p0 = [hx + 1.24 * k, hy - 0.76 * k], p1 = [640, 330], p2 = [548, 742], q = (i) => (1 - a) ** 2 * p0[i] + 2 * a * (1 - a) * p1[i] + a * a * p2[i], len = 3.3 * k * (1 - a) ** 1.25 + 46; fly = `<g opacity="${r1(clamp((1 - a) * 5) * 10) / 10}">${CO.gun({ x: q(0), y: q(1), ang: 98 + 640 * a, len, glow: 0.55 + 0.45 * a }).svg}</g>` + (a > 0.6 ? line(P([[q(0) - 9, q(1) + 5], [q(0) + 9, q(1) - 5]], false), E.ember, 5 * seg(a, 0.6, 0.85)) : ""); }
  const near = a > 0 && a < 0.45;   // still in front of him, then over the fence and in
  return push(1 + 0.05 * lin(s, 0, 1.4) + 0.3 * ease(lin(s, K.let + 0.3, x.f1 - x.t0 + 0.5)), [590, 780], R.back + R.ground + (near ? "" : fly) + edge19(s - K.let - 0.62, t) + contact(hx + 20, hy + 5.72 * k, 200, 0.4) + m.svg + (near ? fly : "") + R.front + R.light);
}
function edge19(a, t) {   // the plants at the edges of the way: they tremble once when the gun has gone in between them, and stand still again
  let dk = "", lt = ""; const amp = a > 0 ? 0.34 * Math.exp(-a * 3.2) : 0;
  for (let i = 0; i < 14; i++) { const g = i % 2 ? 1 : -1, j = i >> 1, X = 543 + g * (104 + 13 * hash(i)), Y = 838 + 6 * hash(i + 4), an = -Math.PI / 2 + g * (-0.5 + 0.22 * j) + amp * Math.sin(a * 17 + i * 1.7) + 0.02 * Math.sin(t * 2 + i), l = 92 + 52 * hash(i + 9), d = lf(X, Y, an, l, 11 + 3 * hash(i + 2)); if (j % 3) dk += d; else lt += d; }
  return fill(dk, mix(M.leafD, M.dark, 0.2)) + line(dk, INK, 2, 0.8) + fill(lt, mix(M.leafD, M.leaf, 0.4)) + line(lt, INK, 2, 0.7);
}
function yardtop19(t, x, q) {
  const sm = lin(q, 0.05, 2.25), R = yard("YARDTOP", { t, rain: 0.8, smooth: sm, its: false }), c = R.cam;
  const tr = trail("it", CP.TRAILS.toWindow, { cam: c, t, glow: 0.16 * (1 - lin(q, 0, 0.7)), wash: (d) => seg(q, 0.15 + (1 - d / 14) * 1.3, 0.75 + (1 - d / 14) * 1.3) }); let hiss = "";
  for (const p of tr.list) { const a = (q - 0.15 - (1 - p.dist / 14) * 1.3) / 0.8; hiss += puff(p.x, p.y, 0.2 * p.s, 0.5 * Math.sin(Math.PI * clamp(a)), clamp(a)); }
  return push(1.05 - 0.05 * lin(q, 0, 3), [540, 900], R.back + R.ground + tr.svg + hiss + R.front + R.light);
}
// ================================================================ 20 the voice in the night
function shot20(t, x) {
  const K = KEYS[20](x), s = x.s, R = room("SLEEP", { t, candle: 0.3, rain: 0.6, lean: 15 * go(s, K.come, K.come + 0.35, 0.15) });
  const m = PP.sleepFace({ t, breath: Math.sin(s * 1.5), wet: 0.5, light: { from: [900, 480], col: "#ffe6a4", a: 0.2 } });
  // one drop leaves the wet hair and runs down the temple and the cheek
  const d = lin(s, 1.0, 3.9), D = [[718, 868], [732, 930], [730, 1000], [716, 1070], [694, 1130], [662, 1186]], u = (0.72 * d + 0.28 * d * d) * 5, i = Math.min(4, Math.floor(u)), dp = both(D[i], D[i + 1], u - i), br = m.at.chin[1] - 1240;
  const run = `<path d="${C([[dp[0] + 1, dp[1] - 24], [dp[0] + 10, dp[1] + 3], [dp[0], dp[1] + 15], [dp[0] - 10, dp[1] + 3]])}" fill="${E.drop}" stroke="${INK}" stroke-width="2.5"/>`; void br;
  // night: deep blue lies over everything; the low candle keeps one side of his face
  const id = CU.uid("n"), fk = 1 + 0.02 * Math.sin(t * 9) + 0.015 * Math.sin(t * 14.3), blue = mix(M.win, E.glint, 0.3), night = `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="850" cy="640" r="${r1(1120 * fk)}" gradientTransform="translate(850 640) rotate(28) scale(.58 1) translate(-850 -640)"><stop offset="0" stop-color="${mix(E.lampL, E.glint, 0.6)}"/><stop offset=".26" stop-color="${mix(mix(E.lampPool, E.glint, 0.5), M.win, 0.12)}"/><stop offset=".5" stop-color="${mix(blue, E.glint, 0.34)}"/><stop offset=".72" stop-color="${blue}"/><stop offset="1" stop-color="${mix(M.win, E.hole, 0.1)}"/></radialGradient><rect x="-160" y="-160" width="1400" height="2240" fill="url(#${id})" opacity=".88" style="mix-blend-mode:multiply"/>`, [fx, fy] = R.at.candle, gid = CU.uid("n"), glow = `<radialGradient id="${gid}"><stop offset="0" stop-color="${E.lampL}" stop-opacity=".8"/><stop offset=".25" stop-color="${E.lamp}" stop-opacity=".34"/><stop offset="1" stop-color="${E.lamp}" stop-opacity="0"/></radialGradient><circle cx="${fx}" cy="${fy - 14}" r="${r1(150 * fk)}" fill="url(#${gid})" style="mix-blend-mode:screen"/>`;
  return push(1 + 0.07 * lin(s, 0, x.d), [560, 1000], R.back + m.svg + (d > 0 ? run : "") + R.bed + R.front + R.light + night + glow);
}
// ================================================================ 21A two small feet / 21B two shadows
function shot21(t, x) {
  const K = KEYS[21](x), s = x.s;
  if (x.framing === "B") return shadows21(t, x, t - x.f0);
  const door = tk(s, [[K.light, 0], [K.heel + 0.1, 0.72], [x.f1 - x.t0, 1]]), glow = seg(s, K.light, K.light + 0.12), R = room("FEET", { t, candle: 0.3 * (1 - lin(s, 0, 0.6)), rain: 0.4 * (1 - lin(s, 0, 0.5)), door, glow });
  const h = PP.person("hunter", { x: 742, y: 1072, k: 128, t, pose: "sitSleep", hat: false, wet: 0.3, drips: false, expr: "asleep" });
  const A = lin(s, K.heel, K.go2), B = lin(s, K.go2 - 0.06, K.go2 + 0.3), hop = (u) => 46 * Math.sin(Math.PI * u), hl = (u) => clamp(Math.sin(Math.PI * clamp(u * 1.15)) * 1.1), b = ease(A), c = ease(B);
  const step = { L: { dx: -250 * b, dy: 60 * b, up: hop(A), heel: hl(A) }, R: { dx: -420 * c, dy: 60 * c, up: hop(B), heel: Math.max(hl(B), 0.8 * seg(s, K.heel - 0.1, K.go2 - 0.06) * (1 - c)) }, dx: -125 * b - 250 * c, dy: 30 * b + 30 * c - 10 * Math.sin(Math.PI * A) };
  const f = PP.twoFeet({ t, u: lin(s, -0.3, K.down + 0.12), x: 372, floor: 1560, k: 1, light: -1, tall: 900, step });
  return push(1.5 + 0.04 * lin(s, 0, 1.9), [420, 1640], R.back + h.svg + R.bed + f.svg + R.front + R.light);
}
function shadows21(t, x, q) {
  const door = lin(q, -0.05, 1.15), glow = 1, R = room("SHADOWS", { t, candle: 0, rain: 0, door, glow }), v = V.SHADOWS, up = seg(q, 2.0, 2.42), meet = [548, 1000];
  const big = it("shadow", { t, x: v.tall[0] + 40, y: v.tall[1] + 8, k: 0.98, reach: lin(q, 1.65, 2.3), to: [meet[0] + 26, meet[1] - 6] }), small = PP.childShadow({ x: v.small[0] - 26, y: v.small[1] + 8, h: 470, hand: meet, t, u: up, col: mix(E.hole, E.emberD, 0.14), a: 0.88 });
  const at = P3("SHADOWS", "hunter"), h = PP.person("hunter", { ...at, y: at.y + 22, t, pose: "sitSleep", hat: false, wet: 0.3, drips: false, expr: "asleep", light: { from: [700, 900], col: "#ff9440", a: 0.2 * door } });
  return push(1 + 0.05 * lin(q, 0, 3), [560, 960], R.back + (R.at.lightD ? clip(R.at.lightD, small.svg + big.svg) : "") + h.svg + R.bed + R.front + R.light);
}
// ================================================================ 22 the empty bed
function shot22(t, x) {
  const K = KEYS[22](x), s = x.s, R = room("MORNING", { t, empty: true, door: 1 });
  const h = PP.person("hunter", { ...P3("MORNING", "hunter"), t, pose: "startUp", phase: lin(s, K.up, K.up + 0.75), headYaw: tk(s, [[K.up + 0.2, 22], [K.up + 0.8, 46], [K.turn - 0.1, 46], [K.turn + 0.22, 74]]), hat: false, wet: 0, expr: ex(s, [[0, "asleep"], [K.up - 0.05, "startled", 0.14]]), look: tk(s, [[K.up + 0.4, [0, 0]], [K.up + 0.8, [0.6, 0.7]], [K.turn - 0.1, [0.6, 0.7]], [K.turn + 0.12, [0.9, -0.1]]]) });
  let dust = ""; for (let i = 0; i < 26; i++) { const u = (hash(i * 3.1) + t * (0.02 + 0.03 * hash(i))) % 1, X = 560 + 420 * hash(i * 7.7) + 26 * Math.sin(t * 0.7 + i) - 220 * u, Y = 640 + 1000 * u; dust += `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(2 + 3 * hash(i * 1.9))}" fill="${E.glint}" opacity="${r1(8 * Math.sin(Math.PI * u) * (0.4 + 0.6 * hash(i + 5))) / 10}"/>`; }
  return push(1 + 0.05 * lin(s, 0, x.d), [640, 900], R.back + R.bed + contact(330, 1838, 190, 0.3) + h.svg + dust + R.front + R.light);
}
// ================================================================ 23 THE LAST PICTURE
function shot23(t, x) {
  const K = KEYS[23](x), s = x.s, R = yard("YARDTOP", { t }), c = R.cam, D = 14.4;
  const it23 = trail("it", IT23, { cam: c, t, len: LI, ...S23, glow: (d) => { const w = K.long + (1 - d / D) * (K.end - K.long - 0.2); return lerp(0.35, 1, seg(s, w - 0.15, w + 0.2)); } }), dark = trail("nina", NINA23, { cam: c, len: LN, ...S23 });
  // light runs along hers, from the door to the trees; the wet edges stay a little brighter
  let n23 = ""; for (const q of dark.list) { const w = 0.15 + q.dist / D * 1.7, a = Math.max(Math.exp(-(((s - w) / 0.22) ** 2)), 0.72 * seg(s, w, w + 0.3)); n23 = shineOn(trail("nina", NINA23, { cam: c, len: LN, ...S23, from: q.dist - 0.1, upto: q.dist + 0.2 }).svg, a) + n23; }
  const e = lin(s, -0.12, K.stand), k = 55, up = 1 - ease(e), h = PP.person("hunter", { x: 526, y: 1492 + 330 * up - 5 * Math.abs(Math.sin(e * Math.PI * 2)), k, t, pose: "back", hat: false });
  const sh = fill(C([[504, 1796], [556, 1796], [564, 1866], [560, 1966], [488, 1966], [496, 1866]]), INK, 0.24 * (1 - up));
  return push(1 + 0.22 * ease(lin(s, K.beside - 0.1, K.end + 0.2)), [640, 1010], R.back + R.ground + n23 + it23.svg + it23.smoke + (s > K.long ? `<g opacity="${r1(9 * seg(s, K.long + 0.3, K.end)) / 10}">${it23.smoke}</g>` : "") + sh + (up < 0.02 ? contact(527, 1807, 42, 0.45) : "") + h.svg + R.front + R.light);
}
// both trails, the same steps; they start in front of the step
const LN = 0.54, LI = 1.0, S23 = { step: 1.12, wide: 1.16 }, from = (p) => [[p[0][0] + 0.12, 2.05], ...p.slice(1)], IT23 = from(CP.TRAILS.it23).map(([X, Y]) => [X + 0.2, Y]), NINA23 = from(CP.TRAILS.nina23);
const shineOn = (svg, a) => { const rim = mix(M.mudL, M.mudW, 0.35); return a < 0.02 ? svg : svg.replace(`fill="${rim}" opacity=".75"`, `fill="${mix(rim, E.glint, 0.85 * a)}" stroke="${mix(rim, E.glint, 0.85 * a)}" stroke-width="${r1(5 * a)}" opacity="${r1(7.5 + 2 * a) / 10}"`); };
// ================================================================ 24 into the trees
function shot24(t, x) {
  const K = KEYS[24](x), s = x.s, R = yard("TREES", { t, puddle: false }), c = R.cam;
  const i = trail("it", IT23, { cam: c, t, len: LI, ...S23, from: 4 }), n = trail("nina", NINA23, { cam: c, len: LN, ...S23, from: 4 });   // what is nearer would be cut by the frame
  // deep inside two leaves move once, and hang still again
  const w = s - K.leaves - 0.15, sw = (d) => (w < d ? 0 : 0.5 * Math.sin((w - d) * 9) * Math.exp(-2.2 * (w - d))), deep = fill(lf(428, 600, 0.95 + sw(0), 104, 24) + lf(656, 566, 1.95 - sw(0.22), 112, 25), mix(M.leafD, M.dark, 0.6)) + line(P([[428, 600], [428 + 96 * Math.cos(0.95 + sw(0)), 600 + 96 * Math.sin(0.95 + sw(0))]], false) + P([[656, 566], [656 + 104 * Math.cos(1.95 - sw(0.22)), 566 + 104 * Math.sin(1.95 - sw(0.22))]], false), mix(M.leafD, M.dark, 0.3), 3);
  return push(1 + 0.08 * lin(s, 0, x.d), [540, 760], R.back + R.ground + deep + n.svg + i.svg + i.smoke + R.front + R.light, -64, 0) + foot24(s - K.foot, t);
}
function foot24(a, t) {   // his bare foot comes in from the left, the heel sinks in, the foot rolls flat and stands; seen from behind, toes to the trees
  if (a < 0) return ""; const X = 112, Y = 1672, fallIn = ease(a / 0.22), roll = seg(a, 0.2, 0.42), press = seg(a, 0.2, 0.46), ox = -330 * (1 - fallIn), oy = -170 * (1 - fallIn) ** 1.4 + 12 * press, up = 58 * (1 - roll), lw = 9, sd = mix(M.skinS, INK, 0.3);
  // foot points: u along the foot (0 heel .. 1 toes, up and to the right on the screen), v across it (+ = the inner side, his big toe, right)
  const F = (u, v) => [X + ox + 20 + 158 * u + 72 * v, Y + oy - 26 - 122 * u + 50 * v - up * Math.max(0, u) ** 1.4], L = (h, v) => [X + ox + 20 - 0.1 * h + v, Y + oy - h];   // L: the leg above the heel, h px up
  const sole = C([F(-0.2, -0.5), F(-0.3, 0.05), F(-0.14, 0.6), F(0.2, 0.62), F(0.5, 0.6), F(0.82, 0.78), F(0.98, 0.5), F(0.96, -0.3), F(0.8, -0.86), F(0.5, -0.84), F(0.15, -0.66)]);
  const toes = [[1.06, 0.5, 28], [1.1, 0.02, 22], [1.05, -0.36, 20], [0.96, -0.68, 18], [0.85, -0.96, 16]].map(([u, v, r]) => [...F(u, v), r]);
  const leg = C([L(690, -92), L(540, -88), L(420, -86), L(300, -66), L(190, -45), L(110, -42), L(52, -54), L(12, -52), L(-14, -18), L(-14, 30), L(14, 60), L(58, 56), L(112, 48), L(190, 50), L(300, 74), L(420, 92), L(540, 90), L(690, 92)]);
  const circ = (f, st) => toes.map(([x, y, r]) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r * 1.06)}" ry="${r1(r * 0.9)}" fill="${f}"${st ? ` stroke="${INK}" stroke-width="${st}"` : ""}/>`).join("");
  const mudRing = (k, f, al) => fill(C([F(-0.36, -0.66), F(-0.46, 0.06), F(-0.26, 0.86), F(0.3, 0.9), F(0.82, 1.08), F(1.24, 0.72), F(1.3, 0), F(1.12, -0.92), F(0.8, -1.26), F(0.3, -1.06)].map(([x, y]) => [lerp(X + 110, x, k), lerp(Y - 60, y, k) + 8])), f, al);
  const ground = press > 0.02 ? contact(X + 70, Y - 20, 250, 0.3 * press) + mudRing(0.86 + 0.2 * press, mix(M.mudL, M.mudW, 0.25), 0.85 * press) + mudRing(0.8 + 0.19 * press, mix(M.mudD, INK, 0.25), 0.95 * press) : "";
  const shin = clip(leg, fill(C([L(720, 24), L(420, 30), L(240, 12), L(110, 10), L(40, 26), L(-30, 40), L(-30, 140), L(720, 160)]), M.skinS) + line(O([L(560, -52), L(420, -52), L(300, -40), L(190, -26)]), M.skinL, 12, 0.7) + line(O([L(150, -6), L(108, -2), L(66, -8)]), sd, 4.5, 0.8));   // the sinew over the heel
  const inFoot = clip(sole, fill(C([F(-0.3, 0.3), F(0.3, 0.2), F(0.8, 0.36), F(1.1, 0.7), F(0.8, 1.1), F(-0.3, 1.1)]), M.skinS) + line(O([F(0.36, -0.4), F(0.62, -0.42), F(0.84, -0.32)]), M.skinL, 11, 0.7));
  const legInk = `<path d="${leg}" fill="${M.skin}" stroke="${INK}" stroke-width="${lw * 2}" stroke-linejoin="round"/>`;
  // rolled trousers above
  const tr = C([L(1900, -190), L(1500, -170), L(1000, -136), L(640, -116), L(640, 118), L(1000, 150), L(1500, 190), L(1900, 230)]), cuff = C([L(664, -132), L(566, -124), L(548, -60), L(544, 40), L(560, 124), L(656, 134), L(676, 30), L(678, -60)]);
  const cloth = form(tr, M.trous, 9, fill(C([L(1900, 90), L(1400, 80), L(1000, 40), L(600, 30), L(600, 300), L(1900, 300)]), M.trousS) + line(O([L(1180, -70), L(1000, -40), L(860, -56)]), M.trousS, 7, 0.8) + line(O([L(900, 70), L(780, 30), L(700, 44)]), mix(M.trousS, INK, 0.2), 7, 0.7), 6) + form(cuff, M.trousL, 9, fill(C([L(690, 40), L(540, 50), L(530, 160), L(690, 160)]), M.trousS), 6);
  let dr = ""; if (a > 0.21 && a < 0.72) for (let j = 0; j < 11; j++) { const q = (a - 0.21) / 0.46, v = hash(j * 3), an = -0.2 - 2.7 * (j / 10), px = X + 70 + Math.cos(an) * (150 + 210 * v * q), py = Y - 30 + Math.sin(an) * (40 + 230 * v * q) + 330 * q * q; if (q < 1 && py < Y + 90) dr += `<circle cx="${r1(px)}" cy="${r1(py)}" r="${r1(6 + 8 * hash(j))}"/>`; }
  void t; return ground + circ(INK, lw * 2) + `<path d="${sole}" fill="${M.skin}" stroke="${INK}" stroke-width="${lw * 2}" stroke-linejoin="round"/>` + circ(M.skin) + fill(sole, M.skin) + inFoot + legInk + shin + cloth + `<g fill="${M.mudL}" stroke="${INK}" stroke-width="3">${dr}</g>`;
}

// ================================================================ the contract
const SHOT = { 6: shot6, 8: shot8, 17: shot17, 18: shot18, 19: shot19, 20: shot20, 21: shot21, 22: shot22, 23: shot23, 24: shot24 };
export const HAS = [6, 8, 17, 18, 19, 20, 21, 22, 23, 24];
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](t, x); }
export function hits(shot, x) {
  const K = KEYS[shot]?.(x); if (!K) return []; const h = (t, name) => ({ t: x.t0 + t, name }), H = { 6: () => [h(K.out, "door"), ...[0, 1, 2, 3, 4, 5].map((i) => h(K.out + 0.2 + i * 0.19, "bare foot")), h(K.out + 0.25, "hens"), h(K.jump, "jump"), h(K.caught, "caught"), h(K.B - x.t0, "warm music stops")],
    8: () => [h(0.05, "footfall"), h(1.2, "footfall"), h(2.4, "footfall"), h(0.7, "gun open"), h(2.75, "gun shut"), h(K.stop, "hands on fence"), h(K.me, "leaves smoke")],
    17: () => [h(0.12, "footfall"), h(0.44, "footfall"), h(0.76, "footfall stop"), ...[4.4, 5.4, 6.4, 7.4, 8.4, 9.4].map((d) => h(K.house - 0.32 + (13.2 - d) * 0.105 - 0.42, "hiss")).reverse()],
    18: () => [h(K.pull, "blanket"), h(K.sit, "sits up"), h(K.hold + 0.4, "hug"), h(K.hold + 0.5, "laugh")], 19: () => [h(K.let, "throw"), h(K.let + 0.6, "plants tremble, no thud"), ...[0, 1, 2, 3].map((i) => h(K.smooth + 0.4 + i * 0.4, "hiss"))],
    20: () => [h(K.come, "candle bends")], 21: () => [h(0.4, "feet on boards"), h(0.5, "rain stops"), h(K.light, "door"), h(K.go2, "bare foot"), h(K.go2 + 0.3, "bare foot"), h(x.f1 === undefined ? 3.55 : 3.55, "big hand down"), h(4.32, "hand in hand")],
    22: () => [h(K.up, "starts up"), h(K.turn, "looks to the door")], 23: () => [h(K.stand - 0.1, "step"), h(K.long, "embers")], 24: () => [h(K.leaves, "leaves"), h(K.foot + 0.24, "foot in mud")] };
  return H[shot]();
}
