// Count the brothers (Lobizón): THE SCENES A: shots 1-3, 5-8, 11a, 11b, 12a, 22b, 28a, 30a, the farm outside (composer SA, 24 Dec 2026). SHOT-SPEC.md is the truth, times come from the kit x (x.t0, x.cues, x.word, x.LINE).
// ============================== USAGE ==============================
//   import * as A from "./legend-lb-scene-a.mjs";      A.draw("3", t, x) -> svg of the whole frame without grade, vignette, grain, captions (board.mjs does those; LB.mood is already set).
//   One function per framing, plain state object -> frame body: barn (1) key (2) gap (3) dogs (5) hill (6) lock (7a) dead (7b) doorn (8) cross (11a, 11b) out (12a) crossn (22b, 28a) home (30a).
//   Every one takes cam: [zoom, [pivot x, y], [dx, dy], roll]: set and people move together (BP.cam). t = board seconds everywhere.
//   GAP (3) rhymes with UNDER (31a): the hand = fingersUnder w 250, the wave = waveUnder(t, from) (exported: the same curve for both).
import * as LB from "./legend-lb-look.mjs";
import * as BP from "./legend-lb-plan.mjs";
import * as PR from "./legend-lb-props.mjs";
import * as AN from "./legend-lb-animals.mjs";
import * as B from "./folklore/cast/lb-boys.mjs";
import * as MA from "./folklore/cast/lb-mama.mjs";
import { farm } from "./legend-lb-farm.mjs";
import { wolf } from "./folklore/cast/lb-wolf.mjs";
const { clamp, lerp, E } = LB, M = LB.M, V = BP.VIEWS, TAU = Math.PI * 2;
export const shotIds = ["1", "2", "3", "5", "6", "7a", "7b", "8", "11a", "11b", "12a", "22b", "28a", "30a"];
// ---------------------------------------------------------------- motion helpers
const ss = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const out = (a, b, t) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;                                              // fast in, soft end
const over = (a, b, t, o = 0.07) => { const u = (t - a) / (b - a); return u <= 0 ? 0 : u < 1 ? out(0, 1, u) * (1 + o * Math.sin(Math.PI * u)) : 1 + o * 0.6 * Math.exp(-4 * (u - 1)) * Math.sin((u - 1) * 7); };
const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], ss(K[i - 1][0], K[i][0], t)); return K[K.length - 1][1]; };
const keys2 = (t, K) => [0, 1].map((i) => keys(t, K.map(([a, p]) => [a, p[i]])));
const kick = (t, T0, f = 40, d = 9) => { let v = 0; for (const h of [].concat(T0)) { const s = t - h; if (s >= 0 && s < 0.7) v += Math.exp(-d * s) * Math.sin(s * f); } return v; };
const shake = (t, T0, amp = 3) => { let v = 0; for (const h of [].concat(T0)) { const s = t - h; if (s >= 0 && s < 0.6) v += amp * Math.exp(-9 * s) * Math.cos(s * 95); } return v; };
const hop = (t, T0, d = 0.16) => Math.max(0, ...[].concat(T0).map((h) => { const u = (t - h) / d; return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; }));
const blinks = (t, L) => Math.max(0, ...L.map((b) => 1 - Math.min(1, Math.abs(t - b) / 0.085)));                // typed blinks: 5 frames each
const mixE = (t, a, b, from, to) => { const u = ss(a, b, t); return u <= 0 ? from : u >= 1 ? to : { from, to, u }; };
const wrap = (cam, L) => `<g transform="${BP.cam(...(cam ?? []))}">${L.filter(Boolean).join("")}</g>`;
const gust = (t, a = 0.05) => [a * (0.6 + 0.5 * Math.sin(t * 2.6) + 0.25 * Math.sin(t * 6.1 + 1)), 0];
const moonR = { side: 1, col: E.moonRim, a: 0.7 }, moonL = { side: -1, col: E.moonRim, a: 0.7 }, pinkR = { side: 1, col: E.morn, a: 0.7 };
// the little wave of the fingers under the door, twice, the same in 3 and 31a: -1..1
export const waveUnder = (t, from, each = 0.22, n = 2) => { const u = (t - from) / each; return u <= 0 || u >= n ? 0 : Math.sin(u * TAU) * Math.min(1, u * 3, (n - u) * 3); };

// ================================================================== BARN: shot 1
export function barn(o) {
  const t = o.t, S = farm("BARN", t), p = o.push ?? 0, r = o.reach ?? 0;
  const n = B.who("nico", null, t, "BARN", { push: p, x: 545, key: false, expr: "calm", rim: moonR, wind: gust(t), ...o.nico });
  const b = B.who("bruno", null, t, "BARN", { x: 945, reach: r, rim: moonR, wind: gust(t - 0.2, 0.04), grips: { L: [lerp(845, 752, r), lerp(1420, 1300, r)] }, hands: { L: { elbow: [0.2,1.2,1.4], z: 0.6 } }, ...o.bruno }), q = n.at.key;
  return wrap(o.cam, [S.back, S.mid, b.svg, n.svg, PR.key({ x: q.x + 23, y: q.y, ang: q.ang, len: 250 }).svg, S.front, S.light]);
}
// ================================================================== KEYF: shot 2
export function key(o) {
  const t = o.t, S = farm("KEYF", t), n = B.who("nico", null, t, "KEYF", { rim: moonR, take: o.take ?? 0, nod: o.nod ?? 0, wind: gust(t, 0.03), ...o.nico });
  return wrap(o.cam, [S.back, S.mid, n.svg, o.take > 0 ? B.takeHand({ take: o.take, t }).svg : "", S.front, S.light]);
}
// ================================================================== GAP: shot 3. hang 0..1 = Bruno's hand brings the lock on its key; turn 0..1; leave 0..1 = hand and key go
export function gap(o) {
  const t = o.t, S = farm("GAP", t, { shut: o.shut ?? 1, lit: 1, dust: o.dust ?? 0 }), L0 = V.GAP.lock, h = o.hang ?? 1, lv = o.leave ?? 0, L = { x: lerp(1330, L0.x, h), y: lerp(760, L0.y, h) - 60 * Math.sin(Math.PI * h) };
  const l = PR.lock({ x: L.x, y: L.y, r: L0.r, bar: false, jump: o.jump ?? 0, ang: o.swing ?? 0, key: lv > 0 ? null : o.turn ?? 0 }), hole = l.at.hole, hx = (Array.isArray(hole) ? hole[0] : hole.x) + 560 * lv, hy = (Array.isArray(hole) ? hole[1] : hole.y) + 120 * lv;
  const hand = h > 0 && lv < 1 ? B.bigHand("bruno", { x: hx + 34, y: hy + 18 - 14 * (o.jump ?? 0), ang: 196 - 34 * (o.turn ?? 0) * (1 - lv), side: -1, k: 470, pose: "hold", to: "lbHold", u: 1, from: [hx + 560, hy + 360 - 40 * (o.turn ?? 0)], bare: 0.9, held: lv > 0 ? PR.key({ x: hx - 90, y: hy + 6, ang: 180 + 14, len: 250 }).svg : "" }).svg : "";
  const f = (o.out ?? 0) > 0 ? B.fingersUnder({ ...V.GAP.fingers, w: 250, out: o.out, wave: o.wave ?? 0, who: "nico" }).svg : "";
  return wrap(o.cam, [S.back, AN.hoof({ x: 700, shift: o.shift ?? 0, lift: o.lift ?? 0 }), f, S.mid, h > 0 ? l.back + l.front : "", hand, S.front, S.light]);
}
// ================================================================== DOGS: shot 5
export function dogs(o) { const S = farm("DOGS", o.t, { wind: 0.8 }), d = AN.dogs(o.td, { barks: o.barks }); return wrap(o.cam, [S.back, S.mid, d.svg, S.front, S.light]); }
// ================================================================== HILL: shot 6
export function hill(o) {
  const t = o.t, S = farm("HILL", t, { wind: o.wind ?? 1 }), f = AN.flock("HILL", t, { heads: o.heads ?? 0 }), w = wolf("far", { t, lift: o.lift ?? 0, x: 520, y: 1128, k: 98, ground: 1460 });
  return wrap(o.cam, [S.back, S.mid, f.back, w.back, w.front, w.claws, f.mid, f.front, S.front, S.light]);
}
// ================================================================== LOCK: shot 7a
// (the lock hangs on the door BESIDE him: with BP's numbers the iron bar ran across his chest)
const LOCKAT = { x: 772, y: 1300, r: 140 };
export function lock(o) {
  const t = o.t, S = farm("LOCK", t), li = o.lift ?? 1, tug = o.tug ?? 0, L = { x: LOCKAT.x - 16 * tug, y: LOCKAT.y - 24 * li + 40 * tug, r: LOCKAT.r, ang: 6 * tug + (o.swing ?? 0), bar: false }, l = PR.lock(L);
  const b = B.who("bruno", null, t, "LOCK", { lift: 1, tug: 0, up: 0, x: 345, y: 800, k: 400, turn: 24, rim: pinkR, wind: gust(t, 0.03), dx: 10 * tug, grips: { L: [L.x - 66, L.y + 112], R: [150, 1690] }, hands: { L: { aim: [0.86, -0.42, 0.3], palm: [0.1, -0.8, 0.6], elbow: [-0.1, 1, -0.4], z: 0.45 } }, ...o.bruno });
  return wrap(o.cam, [S.back, S.mid, l.back, l.front, b.svg, S.front, S.light]);
}
// ================================================================== DEAD: shot 7b. The only things that move: grass, one flake of wool, Bruno's hand
export function dead(o) {
  const t = o.t, S = farm("DEAD", t, { wind: 0.7 }), f = AN.flock("DEAD", t), b = B.who("bruno", null, t, "DEAD", { sink: o.sink ?? 0, rim: pinkR, wind: gust(t, 0.05), ...o.bruno }), q = b.at.lock, l = PR.lock({ x: q.x, y: q.y, r: q.r, ang: q.ang, bar: false });
  return wrap(o.cam, [S.back, S.mid, f.back, f.mid, b.svg, l.svg, f.front, o.flake != null ? flake(o.flake, t) : "", S.front, S.light]);
}
// a flake of wool on the wind: three soft lobes with a thin line, it turns as it goes; u 0..1 across the picture
function flake(u, t) {
  const x = lerp(500, 960, u), y = 1130 + 90 * Math.sin(u * 5.2) - 110 * u, a = 40 * Math.sin(t * 3.1) + 120 * u, P = (L) => LB.smoothPath(L, true);
  return `<g transform="translate(${LB.n(x)} ${LB.n(y)}) rotate(${LB.n(a)})"><path d="${P([[-26, 2], [-20, -12], [-6, -13], [3, -20], [17, -13], [19, -2], [28, 5], [17, 14], [3, 11], [-9, 17], [-21, 12]])}" fill="${M.woolL}" stroke="${E.ink}" stroke-width="3.5" stroke-linejoin="round"/><path d="${P([[-18, 8], [-4, 6], [12, 7], [18, 11], [3, 10], [-9, 15]])}" fill="${M.woolD}"/></g>`;
}
// ================================================================== DOORN: shot 8
export function doorn(o) {
  const t = o.t, S = farm("DOORN", t, { sun: o.sun ?? 1 }), d = S.at("donkey"), D = AN.donkey({ view: "DOORN", ...(d ? { x: d.x, y: d.y } : {}), t, dark: 0.6, ...o.donkey });
  const n = B.who("nico", null, t, "DOORN", { turn: o.turn ?? 0, part: o.part ?? 0, expr: "guilty", straw: 1, rim: pinkR, wind: gust(t, 0.02), ...o.nico });
  return wrap(o.cam, [S.back, S.mid, D.back, D.front, n.svg, o.fall ?? "", S.front, S.light]);
}
// ================================================================== CROSS: shots 11a, 11b. laid = the flower lies on the earth, her hand goes home
export function cross(o) {
  const t = o.t, S = farm("CROSS", t), f = S.at("flower"), n = o.nico === false ? null : B.who("nico", null, t, "CROSS", { up: 0, expr: "ask", wind: gust(t, 0.05), ...o.nico });
  const m = MA.who("mama", "lay", t, "CROSS", { u: o.u ?? 1, flower: [f.x, f.y], wind: gust(t - 0.15, 0.06), drag: [0.05 * Math.sin(t * 2.2), 0], ...(o.laid ? {} : { held: { R: (g) => PR.flowerY({ x: g[0], y: g[1], k: 130, ang: -30 }) } }), ...o.mama });
  return wrap(o.cam, [S.back, S.mid, n?.svg, o.laid ? PR.flowerY({ x: f.x - 8, y: f.y + 4, k: 130, ang: -30 + 30 * o.laid, laid: true }) : "", m.svg, S.front, S.light]);
}
// ================================================================== PATHOUT: shot 12a. s = how big they still are (they walk to the vanishing point), the youngest beside Papa
const OUT = { x: 556, y: 900 };
const PLACE = { br2: ["br2", 88], br3: ["br5", 95], br4: ["br4", 92], br5: ["br3", 82], papa: ["papa", 92] };           // the youngest (br5) walks at Papa's right hand
export function outPath(o) {
  const t = o.t, S = farm("PATHOUT", t), P = {}, s0 = o.s ?? 1; let sh = "", du = "";
  for (const w of ["br4", "br3", "br2", "br5", "papa"]) {
    const [pl, k0] = PLACE[w], h = V.PATHOUT.heads[pl], s = s0 * (1 + (o.gap?.[w] ?? 0)), x = OUT.x + (h.x - OUT.x) * s, y = OUT.y + (h.y - OUT.y) * s + (w === "br5" ? 14 * s : 0), k = k0 * s;
    let on; if (w === "papa") { const a = P.br5.at, q = [a.shoulderL, a.shoulderR].sort((c, d) => c[0] - d[0])[0]; on = [q[0] + 0.16 * k, q[1] - 0.02 * k]; }
    const p = P[w] = B.who(w, null, t, "PATHOUT", { x, y, k, yaw: h.yaw, lamp: w !== "papa", wind: gust(t + x * 0.003, 0.05), ...(on ? { onShoulder: on } : {}), ...o[w] });
    const g = Math.max(p.at.feetL[1], p.at.feetR[1]), c = p.at.lamp;
    sh += `<path d="${LB.smoothPath([[x - 0.9 * k, g + 0.02 * k], [x, g - 0.12 * k], [x + 0.9 * k, g + 0.02 * k], [x + 1.0 * k, g + 0.9 * k], [x + 0.7 * k, g + 2.6 * k], [x - 0.5 * k, g + 2.7 * k], [x - 0.85 * k, g + 1.0 * k]], true)}" fill="${M.earthDD}" opacity=".32"/>` + (c && w !== "papa" ? `<path d="${LB.smoothPath([[c.x - 1.5 * k, g + 0.1 * k], [c.x, g - 0.3 * k], [c.x + 1.5 * k, g + 0.1 * k], [c.x + 0.9 * k, g + 0.5 * k], [c.x - 0.8 * k, g + 0.55 * k]], true)}" fill="${M.lampG}" opacity=".34"/><path d="${LB.smoothPath([[c.x - 0.8 * k, g + 0.1 * k], [c.x, g - 0.14 * k], [c.x + 0.8 * k, g + 0.08 * k], [c.x, g + 0.32 * k]], true)}" fill="${M.lampGL}" opacity=".36"/>` : "");
    for (let i = -1; i < 7; i++) { const a = o.t0 + i * 0.53 + { br2: 0.1, br3: 0.3, br4: 0.42, br5: 0.2, papa: 0 }[w]; if (t > a && t < a + 0.7) du += PR.dust(t - a, { x: x + (i % 2 ? 0.25 : -0.25) * k, y: g, w: 1.3 * k, h: 0.55 * k, dir: i % 2 ? 0.4 : -0.4, dur: 0.7, count: 4, seed: 7 * i + x0(w), col: M.pathL }); }
  }
  return wrap(o.cam, [S.back, S.mid, sh, du, P.br4.svg, P.br3.svg, P.br2.svg, P.br5.svg, P.papa.svg, S.front, S.light]);
}
const x0 = (w) => +w.replace(/\D/g, "") || 1;
// ================================================================== CROSSN: shots 22b, 28a
export function crossn(o) {
  const t = o.t, S = farm("CROSSN", t, { breath: o.breath ?? 0, wind: o.wind ?? 0.3 }), f = S.at("flower"), fl = PR.flowerY({ x: f.x - 70, y: f.y, k: 150, laid: true });
  return wrap(o.cam, [S.back, S.mid, fl, S.front, S.light]) + (o.nico ? wrap(o.camN ?? o.cam, [B.who("nico", null, t, "CROSSN", { rim: moonL, ...o.nico }).svg]) : "");
}
// ================================================================== PATHIN: shot 30a. s = how near the men are, go = metres the flock has come
export function home(o) {
  const t = o.t, S = farm("PATHIN", t), f = AN.flock("PATHIN", o.tf, { jump: o.jump ?? 0, ...(o.go != null ? { go: o.go } : {}) }), H = V.PATHIN.heads, s = o.s ?? 1; let P = "", sh = "";
  for (const w of ["br4", "br5", "br2", "br3", "papa"]) { const h = H[w], q = B.who(w, null, t, "PATHIN", { x: 540 + (h.x - 540) * s, y: 820 + (h.y - 820) * s, k: h.k * s, wind: gust(t + h.x * 0.004, 0.04), ...o[w] }), k = h.k * s, x = 540 + (h.x - 540) * s, g = Math.max(q.at.feetL[1], q.at.feetR[1]); P += q.svg;
    sh += `<path d="${LB.smoothPath([[x - 0.8 * k, g], [x, g - 0.12 * k], [x + 0.8 * k, g], [x + 0.6 * k, g + 2.4 * k], [x - 0.6 * k, g + 2.4 * k]], true)}" fill="${M.earthDD}" opacity=".26"/>`; }
  return wrap(o.cam, [S.back, S.mid, f.back, sh, o.dust ?? "", P, f.mid, f.front, S.front, S.light]);
}

// ================================================================== THE SHOTS
const MIX_BARKS = [[0, 0.23, 0.47, 0.8, 1.15, 1.33], [0.36, 0.63, 0.98, 1.45]];                                 // from cues.bark on, as lobizon-mix.py plays them: the big dog left, the light one
const D = {
  1(t, x) {
    const c = x.cues.pushKey, u = t - x.t0, p = 0.92 * over(c, c + 0.85, t, 0.06) + 0.08 * ss(c + 1, x.t1, t), r = keys(t, [[c + 0.3, 0], [c + 1.3, 0.94], [c + 1.6, 0.86], [x.t1, 0.8]]);
    return barn({ t, push: p, reach: r, cam: [1 + 0.055 * ss(-0.6, 3, u), [600, 1080], [0, 8 * u]],
      nico: { look: [0.6, -0.35], blink: blinks(t, [1.72]), lag: [-0.14 * hop(t, c + 0.12, 0.7), 0] },
      bruno: { look: keys2(t, [[0.2, [-0.5, 0.5]], [0.95, [-0.5, 0.5]], [1.15, [-0.75, 0.15]], [1.8, [-0.75, 0.15]], [2.0, [-0.4, 0.75]]]), pitch: keys(t, [[1.1, 0], [1.4, 5], [1.95, 5], [2.3, 13]]), blink: blinks(t, [0.98, 1.95]), lean: -2.5 * ss(c + 1.3, c + 1.7, t) } });
  },
  2(t, x) {
    const c = x.cues.takeKey, w = x.word("L02", "twice.") ?? c + 0.38, take = keys(t, [[x.t0 - 0.1, 0.06], [c - 0.06, 0.3], [c + 0.14, 0.46], [c + 0.26, 0.49], [x.t1 - 0.1, 1]]), nd = clamp((t - w - 0.02) / 0.42), ey = ss(c + 0.24, c + 0.34, t) * (1 - ss(w + 0.1, w + 0.2, t));
    return key({ t, take, nod: nd, cam: [1.005 + 0.05 * ss(x.t0 - 0.5, x.t1 + 0.5, t), [500, 1000]],
      nico: { talk: x.talk("L02", t), expr: mixE(t, w + 0.1, w + 0.4, "calm", { name: "smile", ms: 0.42, open: 0.92 }), look: [lerp(0.45, 0.55, ey), lerp(-0.55, 0.35, ey)], yaw: 14 + 4 * ss(x.t0, c, t), pitch: -3, blink: blinks(t, [x.t0 + 0.32, w + 0.27]) } });
  },
  3(t, x) {
    const C = x.cues, c = C.doorFalls + 0.09, k1 = C.klack1, k2 = C.klack2, f = C.fingers, s = clamp((t - x.t0 + 0.05) / (c - x.t0 + 0.05));     // the wood meets the post on the slam (4.45), not on the creak
    const jump = 0.9 * hop(t, k1) + 0.9 * hop(t, k2), hang = over(c + 0.02, c + 0.27, t, 0.03), lift = ss(f - 0.34, f - 0.22, t) * (1 - ss(f - 0.17, f - 0.1, t));
    return gap({ t, shut: t >= c ? 1 : 0.985 * s ** 1.7, dust: clamp((t - c) / 0.95), hang: t < c ? 0 : clamp(hang, 0, 1.03), swing: 5 * kick(t, c + 0.2, 22, 7) + 4 * kick(t, [k1, k2], 30, 9), jump,
      turn: 0.5 * out(k1 - 0.09, k1 + 0.02, t) + 0.5 * out(k2 - 0.09, k2 + 0.02, t), leave: ss(k2 + 0.08, k2 + 0.4, t), lift, shift: 34 * ss(f - 0.32, f - 0.12, t),
      out: over(f - 0.02, f + 0.19, t, 0.05) * (1 - ss(f + 0.42, f + 0.74, t)), wave: waveUnder(t, f + 0.1, 0.19),
      cam: [1.03 + 0.045 * ss(x.t0, x.t1 + 0.4, t), [500, 1420], [shake(t, c, 4), shake(t, c + 0.01, 7) + shake(t, [k1, k2], 2)]] });
  },
  5(t, x) { const c = x.cues.bark - x.t0, bk = MIX_BARKS.map((L) => L.map((b) => b + c)); return dogs({ t, td: t - x.t0, barks: bk, cam: [1.12 + 0.12 * ss(x.t0 - 0.4, x.t1 + 0.4, t), [700, 1230], [10 - 26 * (t - x.t0), 30]] }); },
  6(t, x) {
    const h = x.cues.heads, l = h + 0.25;
    return hill({ t: Math.min(t, h) + 0.25 * Math.max(0, t - h), wind: 1 - 0.75 * ss(h, h + 0.3, t), heads: clamp((t - h) / 0.1), lift: clamp((t - l) / 0.6), cam: [1.3 + 0.04 * ss(x.t0 - 0.3, h, t) + 0.34 * ss(h + 0.1, x.t1 + 0.7, t), [500, 1130], [0, -205]] });
  },
  "7a"(t, x) {
    const c = x.cues.lockTug, w = x.word("L04", 5) ?? 16.6, tug = Math.max(hop(t, c - 0.05, 0.3), 0.75 * hop(t, c + 0.37, 0.28)) + 0.18 * kick(t, [c + 0.24, c + 0.64], 26, 8), up = ss(w - 0.1, w + 0.45, t), e1 = ss(w - 0.24, w - 0.1, t);
    return lock({ t, lift: 0.35 + 0.65 * over(x.t0 - 0.1, c - 0.12, t) - 0.4 * ss(w + 0.2, w + 0.8, t), tug, swing: 4 * kick(t, [c + 0.24, c + 0.64], 20, 6), cam: [1 + 0.045 * ss(x.t0 - 0.4, x.t1 + 0.6, t), [560, 980]],
      bruno: { expr: mixE(t, w + 0.1, w + 0.6, "puzzled", "dread"), look: [lerp(0.6, -0.55, e1), lerp(0.75, -0.05, e1)], yaw: 34 - 46 * ss(w - 0.04, w + 0.5, t), pitch: 18 - 16 * up - 6 * hop(t, c - 0.05, 0.35), roll: 5 * ss(c + 0.55, c + 0.85, t) * (1 - ss(w, w + 0.4, t)), blink: blinks(t, [c + 0.3, w - 0.06, w + 0.62]) } });
  },
  "7b"(t, x) {
    const w = x.word("L05", "sheep") ?? x.t0 + 0.6, u = ss(w - 0.1, w + 0.75, t);
    return dead({ t, sink: u, flake: (t - x.t0 + 0.15) / 2.6, cam: [1.15 + 0.08 * ss(x.t0 - 0.3, x.t1 + 0.5, t), [420, 1250], [10 - 16 * (t - x.t0), -85]], bruno: { yaw: 165 + 22 * ss(x.t0 + 0.05, x.t0 + 0.9, t), pitch: 10 * ss(w + 0.1, w + 0.8, t), lean: 4 * u } });
  },
  8(t, x) {
    const w = x.word("L06", "out?") ?? 21.28, a = x.t0, turn = ss(a + 0.3, a + 1.02, t), e = ss(w - 0.14, w - 0.02, t), up = ss(w - 0.04, w + 0.34, t), sq = 1 - ss(a + 0.35, a + 0.8, t);
    const F = [[430, 620, 0, 24], [625, 640, 0.14, -30], [540, 600, 0.5, 60]].map(([px, py, d, r]) => { const s = t - a - d; return s > 0 && s < 1.3 ? `<g transform="translate(${LB.n(px + 26 * Math.sin(s * 7 + d * 9))} ${LB.n(py + 60 * s + 520 * s * s)}) rotate(${LB.n(r + 90 * Math.sin(s * 5))})">${stalk()}</g>` : ""; }).join("");
    return doorn({ t, sun: 0.55 + 0.45 * ss(a - 0.2, a + 0.7, t), turn, part: ss(a + 1.0, a + 1.3, t) * (1 - 0.4 * ss(w, w + 0.4, t)), fall: F, cam: [1 + 0.06 * ss(a - 0.3, x.t1 + 0.6, t), [540, 1020]],
      donkey: { earL: 10 * hop(t, a + 0.7, 0.4), earR: 12 * hop(t, a + 1.7, 0.4) },
      nico: { grips: hand2(t, a, w), talk: x.talk("L06", t), expr: sq > 0 ? { from: "guilty", to: { name: "guilty", open: 0.36, low: 0.24, kn: 0.012 }, u: sq } : mixE(t, w - 0.05, w + 0.3, "guilty", { name: "ask", ms: -0.4, wet: 0.7 }), look: keys2(t, [[a + 0.3, [0, 0.8]], [a + 0.85, [-0.45, 0.8]], [a + 1.12, [0.45, 0.8]], [w - 0.16, [0.4, 0.78]], [w - 0.03, [0, -0.1]]]), pitch: 16 - 15 * up, yaw: keys(t, [[a + 0.5, 0], [a + 0.95, -7], [a + 1.28, 7], [w + 0.3, 0]]), roll: 5 * ss(w + 0.1, w + 0.5, t), blink: blinks(t, [a + 0.42, w - 0.1, w + 0.55]) } });
  },
  "11a"(t, x) {
    const f = x.cues.flower, w = x.word("L10", "who") ?? 34.85, z = x.word("L10", "that") ?? 35.17, up = Math.max(ss(f - 0.1, f + 0.22, t) * (1 - ss(f + 0.5, f + 0.75, t)), ss(w - 0.12, w + 0.22, t)), eu = Math.max(ss(f - 0.2, f - 0.08, t) * (1 - ss(f + 0.4, f + 0.52, t)), ss(w - 0.24, w - 0.1, t)), laid = t >= f + 0.06, sit = x.LINE.L10.voEnd;
    return cross({ t, u: laid ? 1 - 0.34 * ss(f + 0.16, f + 0.9, t) : 0.35 + 0.65 * ss(x.t0 - 0.2, f, t), laid: laid ? 0.01 + 0.99 * ss(f + 0.06, f + 0.2, t) : 0, cam: [1.01 + 0.05 * ss(x.t0 - 0.4, x.t1 + 0.5, t), [500, 1180]],
      nico: { up, yaw: lerp(58, 50, up), pitch: 17 * (1 - up), look: [lerp(0.45, 0.8, eu), lerp(0.75, -0.55, eu)], expr: mixE(t, f - 0.1, f + 0.2, "calm", "ask"), talk: x.talk("L10", t), blink: blinks(t, [f - 0.14, w - 0.17, z + 0.5]), lean: 3 * ss(z, z + 0.3, t) },
      mama: { expr: mixE(t, z, sit + 0.1, "tender", "worried"), look: [-0.55, 0.75], pitch: 20 - 7 * ss(z + 0.1, sit + 0.2, t), blink: blinks(t, [f + 0.3, z + 0.2]) } });
  },
  "11b"(t, x) {
    const e = x.LINE.L11.voEnd, w = x.word("L11", "all") ?? e - 0.5, le = ss(w - 0.06, w + 0.1, t), h = ss(w + 0.04, w + 0.7, t);
    return cross({ t, u: 0.66, laid: 1, nico: false, cam: [1.68 + 0.07 * ss(x.t0 - 0.2, x.t1 + 0.4, t), [760, 1000], [-105, -70]],
      mama: { talk: x.talk("L11", t), expr: mixE(t, w, w + 0.6, "worried", "awayLook"), look: [lerp(-0.6, 0.8, le), lerp(0.7, 0.1, le)], yaw: lerp(-50, 6, h), pitch: 14 - 6 * h, roll: 3 * h, blink: blinks(t, [x.t0 + 0.24, w + 0.06, e + 0.35]), tears: 0.35 * h, wind: gust(t, 0.13), drag: [0.09 * Math.sin(t * 2.4), 0] } });
  },
  "12a"(t, x) { const u = (t - x.t0) / (x.t1 - x.t0); return outPath({ t, t0: x.t0, s: 1.16 / (1 + 0.42 * u), cam: [1 + 0.04 * u, [556, 960]], br5: { yaw: 182 + 26 * hop(t, x.t0 + 0.9, 1.1) } }); },
  "22b"(t, x) { return crossn({ t, cam: [1.02 + 0.03 * clamp((t - x.t0) / (x.t1 - x.t0)), [480, 1290]] }); },
  "28a"(t, x) {
    const c = x.cues.turnHead, o1 = x.cues.one, h = ss(c, c + 0.62, t), p = ss(c + 0.35, x.t1 + 0.25, t);
    return crossn({ t, breath: ss(o1 - 0.06, o1 + 0.2, t) * (1 - 0.55 * ss(o1 + 0.2, o1 + 0.75, t)), cam: [1.02 + 0.13 * p, [470, 1180]], camN: [1.02 + 0.16 * p, [470, 1180], [-14 * p, 0]],
      nico: { yaw: lerp(150, 214, h) + 3 * kick(t, c + 0.62, 9, 5), turn: lerp(6, 0, ss(c + 0.1, c + 0.9, t)), pitch: lerp(4, 9, h), wind: [0.02, 0], lag: [-0.12 * hop(t, c + 0.12, 0.8), 0] } });
  },
  "30a"(t, x) {
    const a = x.t0, u = t - a, w = x.word("L25", "not") ?? a + 1.8, J = a + 1.3, sk = ss(w - 0.1, w + 0.1, t) * (1 - ss(w + 0.95, w + 1.15, t));
    const dust = [0, 1, 2, 3, 4, 5, 6].map((i) => { const s = u + 0.5 - i * 0.52; return s > 0 && s < 1.1 ? PR.dust(s, { x: [250, 800, 480, 930, 140, 640, 330][i], y: [1500, 1470, 1560, 1600, 1620, 1500, 1580][i], w: 330, h: 130, dir: i % 2 ? 0.4 : -0.4, dur: 1.1, count: 6, seed: 5 + i * 3, col: M.pathL }) : ""; }).join("");
    return home({ t, tf: u, go: 0.4 + 0.5 * u, jump: clamp((t - J) / 0.55), s: 1 + 0.052 * u, dust, cam: [1 + 0.012 * u, [540, 900]],
      papa: { count: 0.002 + 0.998 * ss(a + 0.05, a + 0.85, t) * (1 - ss(w + 0.75, w + 1.25, t)), yaw: 4 + (1 - sk) * 13 * Math.sin(u * 2.7) + sk * 15 * Math.sin((t - w) * 11), look: [0.8 * Math.sin(u * 2.7 + 0.5) * (1 - sk), 0.45 * (1 - sk)], pitch: 6 * (1 - sk) },
      br2: { yaw: 8 + 14 * ss(w, w + 0.4, t) }, br3: { yaw: -8 - 16 * ss(w + 0.1, w + 0.5, t) } });
  },
};
// his two hands before his chest, close together, then apart (he looks between them), then they sink a little
const hand2 = (t, a, w) => { const g = lerp(104, 168, ss(a + 1.0, a + 1.3, t) * (1 - 0.35 * ss(w, w + 0.4, t))), y = 1296 - 26 * Math.sin(Math.PI * ss(a + 0.3, a + 1.02, t)) + 34 * ss(w, w + 0.5, t); return { L: [540 + g, y + 5 * Math.sin(t * 1.7)], R: [540 - g, y - 5 * Math.sin(t * 1.7)] }; };
const stalk = () => `<path d="M-34 3Q-6 -7 36 -2" fill="none" stroke="${E.ink}" stroke-width="10" stroke-linecap="round"/><path d="M-34 3Q-6 -7 36 -2" fill="none" stroke="${M.strawL}" stroke-width="5" stroke-linecap="round"/>`;
export function draw(shot, t, x) { const f = D[shot]; if (!f) throw new Error(`legend-lb-scene-a: no shot "${shot}" (have ${shotIds.join(", ")})`); return f(t, x); }
