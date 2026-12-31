// White foam, red foam (Egle): THE FARM, shots 13-21 and 27-29c (composer SB, 24 Dec 2026). One function per framing takes a plain state and returns the frame's body; draw(shot, t, x) types the motion of each shot.
// Used by storyboards/series/legend/egle/s2.mjs only. SHOT-SPEC.md part B, briefs/S0-notes.md. All pure in the board's time; every move is counted from the shot's start, from a word or from the shot's end.
import * as EG from "./legend-eg-look.mjs";
import * as EP from "./legend-eg-plan.mjs";
import * as FA from "./legend-eg-farm.mjs";
import { EMV, draw as people, aimCam, headPx, spot, kf, soft, mix2, moods, resetBase } from "./folklore/cast/eg-moves.mjs";
import { held, tremble } from "./folklore/cast/eg-hands.mjs";
import { makeEgle } from "./folklore/base/people/eg-egle.mjs";
import { makeKid } from "./folklore/base/people/eg-kids.mjs";
import { makeBrother } from "./folklore/base/people/eg-brothers.mjs";
import { camera, reach, within, solved } from "./folklore/base/figure.mjs";
import { cup } from "./folklore/base/things.mjs";
import { mv, Ry, add, sub, mul, unit } from "./kit/skeleton.mjs";
import { glow } from "./folklore/cast/eg-scythe.mjs";
import { slim } from "./legend-eg-slim.mjs";
const { M, E, lerp, clamp, mix, hash } = EG, V = EP.VIEWS, N12 = Array.from({ length: 12 }, (_, i) => i), TAU = Math.PI * 2;
const G = (tr, s) => (tr && s ? `<g transform="${tr}">${s}</g>` : s), rim = (side, col = E.rimLamp, a = 0.9) => ({ side, col, a });
const once = {}, make = (id, f) => (once[id] ??= f());
const hump = (a, b, c, d, t) => soft(a, b, t) * (1 - soft(c, d, t));
// the cast, built when a shot first needs them
const EGLE = () => make("egle", () => makeEgle()), EGLEN = () => make("egleN", () => makeEgle({ night: true, plait: "front" })), KID = (i) => make("k" + i, () => makeKid(i)), KIDN = (i) => make("kn" + i, () => makeKid(i, { night: true }));
const ELDEST = () => make("eldest", () => makeBrother(0)), ELDESTB = () => make("eldestB", () => makeBrother(0, { band: true, bandSide: "L" })), YOUNG = () => make("young", () => makeBrother(1, { hat: false })), BRO = (i) => make("bro" + i, () => makeBrother(i)), FAR = (i) => make("far" + i, () => makeBrother(i, { far: true, ...(i === 1 ? { hat: false } : {}) }));
// change the finished pose of a move (face, arms, breath): fn(f, t)
const after = (m, fn) => ({ ...m, at(t) { const f = m.at(t); fn(f, t); return f; } });
// the point in the world that lies on the screen at [X, Y], z = its depth towards us in hh
const unspot = (cam, [X, Y], z) => mv(Ry(-cam.yaw), [(X - cam.x) / cam.k, (cam.y + z * cam.k * cam.tilt - Y) / cam.k, z]);
// the point y0 hh over the floor (table top 2.76) that lies on the screen at [X, Y]
const onTop = (cam, [X, Y], y0 = 2.9) => unspot(cam, [X, Y], (Y - cam.y + y0 * cam.k) / (cam.k * cam.tilt));
const arm = (st, S, r) => { const q = within(st, S, r); reach(st, S, q.p, q); return q.p; };

// a camera that never looks past the edge of a set: the point [px, py] of the set stands at [sx, sy], as far as x0..x1, y0..y1 of the set allow
const fit = (z, [px, py], [sx, sy], [x0, x1, y0, y1] = [-15, 1095, -15, 1935]) => { const l = clamp(px - sx / z, x0, x1 - 1080 / z), t = clamp(py - sy / z, y0, y1 - 1920 / z); return EP.cam(z, [l, t], [-l, -t]); };
// somebody who stands with the light behind him: every colour of the finished drawing times [r, g, b]; the ink and the bright rim stay
const tint = (svg, [r, g, b], keep = []) => { const K = new Set([E.ink, ...keep].map((c) => c.toLowerCase())), m = new Map(), h = (v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0"); return svg.replace(/#[0-9a-fA-F]{6}(?![0-9a-fA-F])/g, (c) => { const q = c.toLowerCase(); if (K.has(q)) return c; let v = m.get(q); if (!v) m.set(q, v = `#${h(parseInt(q.slice(1, 3), 16) * r)}${h(parseInt(q.slice(3, 5), 16) * g)}${h(parseInt(q.slice(5, 7), 16) * b)}`); return v; }); };
const RIMS = [E.rimLamp, E.rimGold, E.rimMoon, E.sunL], mix3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

// ================================================================ TABLE (13, 17, 18): twelve men, one long table
// the two nearest men on each side: both forearms come over the edge, both hands lie flat on the boards (screen points, measured from the table's edge)
const EDGE = (y, left) => (left ? 230 + 200 * (1500 - y) / 570 : 850 - 200 * (1500 - y) / 570);
function onBoards(st, cam, [x, y, k], left, t) {
  for (const near of [0, 1]) { const S = near === (left ? 1 : 0) ? "R" : "L", sd = S === "L" ? 1 : -1, Y = y + (near ? 1.62 : 1.3) * k + 1.5 * Math.sin(t * 1.1 + near), X = EDGE(Y, left) + (left ? 1 : -1) * (near ? 0.2 : 0.42) * k; arm(st, S, { p: onTop(cam, [X, Y], 2.9), aim: unit([-sd * 0.5, 0, 1]), palm: [0, -1, 0], pose: "relax", pole: [0.75, -0.7, -0.3] }); }
}
// who sits where (at.seats: 0 the far end, then left / right, nearer and nearer): the young one and the heavy one sit near, where we see them
const WHO = [0, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2, 11], KIND = ["gentle", "calm", "gentle", "waits", "calm", "gentle", "waits", "calm", "gentle", "waits", "calm", "gentle"];
const SEAT = (i) => make("seat" + i, () => { EG.resetIds(); const s = EG.mood && FA.farm("TABLE", 0, {}).at; return s; });
// s { t, lt, key, up, lean (t) => 0..1, expr (i, t), talk (t), look (i, t), rimA, light: "lamp" | "day", top: dy of what stands on the table, lamp, door, z, c, front: svg of who stands before the table }
function table(s) {
  const f = FA.farm("TABLE", s.t, { lamp: s.lamp ?? {}, door: 0 }), seats = f.at.seats; let un = "", ov = "";
  seats.forEach(([x, y, k, yaw], i) => {
    const b = WHO[i], left = x < 540, m = make(`${s.key}:${i}`, () => EMV.sit({ a: FAR(b), covered: true, handZ: 0.1, seed: 3 + b * 1.7, lean: (t) => s.lean?.(t, i) ?? 0.12, ...(s.up !== undefined ? { up: s.up + 0.05 * hash(b * 3.1), upFor: 0.36 + 0.06 * hash(b) } : {}), rim: rim(i === 0 ? 1 : left ? 1 : -1, s.day ? E.rimGold : E.rimLamp, i === 0 ? 0.5 : 0.85) }));
    const cam = make(`${s.key}c:${i}`, () => aimCam(m, 0, { x, y, k, yaw }, { tilt: 0.24 })), g0 = m.at(s.lt), st = g0.people[0]; st.face = { ...st.face, expr: s.expr?.(i, s.lt) ?? KIND[i], look: s.look?.(i, s.lt) ?? [0, 0.12], talk: i === 0 ? s.talk ?? 0 : 0 };
    if (i > 6 && s.up === undefined) { onBoards(st, cam, [x, y, k], left, s.lt + i); g0.solids = g0.solids.map((q) => cutTop(2.2, 0.62, q, 3.18)); }
    const g = people(g0, cam), lite = s.up === undefined ? (q) => q : (q, p) => slim(q, 1, `m${i}${p}`); un += lite(g.under, "u"); if (i === 0 || i > 6) ov += lite(g.over, "o"); // the ones in the middle keep their hands in their laps
  });
  const body = f.back + f.benchBack + un + f.table + G(s.top ? `translate(0 ${s.top.toFixed(1)})` : "", f.top) + ov + (s.front ?? "");
  const dr = s.door > 0.001 ? FA.farm("TABLE", s.t, { lamp: s.lamp ?? {}, door: s.door }) : f;
  return G(EP.cam(s.z ?? 1, s.c ?? [540, 760], s.d), body) + dr.front + (s.door > 0.001 ? dr.light : f.light);
}
void SEAT;
// a child (or Egle) from behind, before the table. h = head { x, y, k, yaw }
const stand = (key, P, h, o = {}) => { const m = make(key, () => EMV.standKid({ a: P, yaw: 0, ...o })), cam = make(key + "c", () => aimCam(m, 0, h, { tilt: 0.16 })); return { m, cam }; };

// 13: the door is open, they come in; one beat; twelve big men get up at once
function s13(t, x) {
  const lt = t - x.t0, at = { egle: { x: 612, y: 1015, k: 214, yaw: 176 }, oldest: { x: 912, y: 1210, k: 206, yaw: -170 }, second: { x: 778, y: 1330, k: 204, yaw: 176 }, third: { x: 168, y: 1390, k: 202, yaw: 168 }, girl: { x: 372, y: 1500, k: 196, yaw: 160 } }, P = { egle: EGLE(), oldest: KID(0), second: KID(1), third: KID(2), girl: KID(3) };
  let front = ""; const come = 1 - soft(0, 0.75, lt + 0.25);
  ["egle", "oldest", "second", "third", "girl"].forEach((n, i) => {
    const e = n === "egle" ? 1 : [0, 1, 1, -1, -1][i], { m, cam } = stand("13" + n, P[n], at[n], { step: [-0.25 + 0.05 * i, 1.1], rim: rim(at[n].x < 540 ? 1 : -1, E.rimGold, 0.9), head: (u) => ({ yaw: e * (n === "egle" ? 34 : 26) * hump(-1, -0.6, 0.62, 0.86, u) * (i === 2 ? -1 : 1), nod: n === "egle" ? 6 * hump(-1, -0.6, 0.62, 0.86, u) : -4 * soft(0.75, 1.1, u) }), face: () => ({ expr: "smile" }) });
    front += G(come > 0.002 ? EP.cam(1 + 0.07 * come, [540, 700]) : "", people(m.at(lt), cam).svg);
  });
  const top = -13 * Math.abs(Math.sin(Math.PI * clamp((lt - 0.92) / 0.13))) - 5 * Math.abs(Math.sin(Math.PI * clamp((lt - 1.05) / 0.1)));
  return table({ t, lt, key: "13", day: true, up: 0.7, lean: (u) => 0.45 - 0.2 * soft(0.3, 0.6, u), expr: (i, u) => (i === 0 ? moods(u, [[0, "still"], [1.35, "moved"]], 0.6) : ["still", "waits", "watching"][i % 3]), look: (i, u) => [0, 0.1 + 0.15 * soft(0.9, 1.2, u)], top, front, z: 1 + 0.045 * x.u, c: [540, 700] });
}
// 17, 18: night. Who stands there: 0 the oldest, 1, 2.  His feet stay on the same board: a smaller boy has a lower head
const BOY = [{ x: 540, y: 1180, k: 190, yaw: 178 }, { x: 540, y: 1285, k: 186, yaw: 182 }, { x: 540, y: 1388, k: 182, yaw: 177 }];
function s17(t, x) {
  const lt = t - x.t0, drop = x.LINE.L16.voEnd + 0.3 - x.t0, { m, cam } = stand("17b", KIDN(0), BOY[0], { small: (u) => 0.25 + 0.75 * soft(drop, drop + 0.12, u), shake: (u) => hump(drop, drop + 0.1, drop + 0.3, drop + 1.1, u), rim: rim(1, E.rimLamp, 1), head: (u) => ({ nod: -6 + 4 * hump(drop, drop + 0.1, drop + 0.25, drop + 0.9, u), yaw: 3 * Math.sin(u * 0.9) }) });
  const front = tint(people(m.at(lt), cam).svg, [0.72, 0.74, 0.76], RIMS), d0 = drop - 0.42, u = (lt - d0) / 0.42, dy = lerp(150, 1100, u * u), dp = u > 0 && u < 1 ? `<path d="M690 ${dy.toFixed(1)}q9 16 0 26q-9-10 0-26Z" fill="${E.tear}" stroke="${E.ink}" stroke-width="2"/>` : "", ri = lt > drop && lt < drop + 0.6 ? `<ellipse cx="690" cy="1118" rx="${(8 + 46 * Math.sqrt((lt - drop) / 0.6)).toFixed(1)}" ry="${(3 + 15 * Math.sqrt((lt - drop) / 0.6)).toFixed(1)}" fill="none" stroke="${E.tear}" stroke-width="3.5" opacity="${(1 - (lt - drop) / 0.6).toFixed(2)}"/>` : "";
  const z = 1 + 0.24 * soft(0, 1, x.u);
  return table({ t, lt, key: "17", lean: (q, i) => (i === 0 ? 0.35 + 0.25 * soft(0.2, 0.9, q) : 0.16 + 0.1 * hash(i)), expr: (i) => (i === 0 ? "question" : KIND[i]), talk: x.talk("L16", t), front: front + dp + ri, z, c: [540, 760] });
}
function s18(t, x) {
  const n = { a: 0, b: 1, c: 2 }[x.shot[2]], lt = t - x.t0, D = x.t1 - x.t0, d1 = D - Math.min(0.25, 0.18 * D), dd = Math.min(0.35, 0.28 * D), d0 = d1 - dd, op = d0 - 0.16, low = [0.25, 0.6, 1][n], ln = [0.3, 0.6, 0.95][n];
  const { m, cam } = stand("18b" + n, KIDN(n), BOY[n], { small: 0.5, rim: rim(n === 1 ? -1 : 1, E.rimLamp, 1), head: (u) => ({ nod: 5 - 17 * soft(op - 0.42, op, u), yaw: [7, -9, 6][n] * soft(op - 0.4, op + 0.1, u), tilt: 3 * soft(op - 0.1, op + 0.1, u) }), face: (u) => ({ expr: "afraid", talk: 0.55 * soft(op, op + 0.14, u) }) });
  const u = clamp((lt - d0) / dd), door = u ** 1.6;
  return table({ t: t + n * 3.1, lt, key: "18" + n, lamp: { low }, lean: (q, i) => ln * (0.8 + 0.35 * hash(i * 2.3)) + 0.06 * soft(0, 1.2, q), expr: (i) => (i === 0 ? "gentle" : KIND[(i + n) % 12]), front: tint(people(m.at(lt), cam).svg, [0.72, 0.74, 0.76], RIMS), door, z: 1.06 + 0.012 * x.u, c: [540, 820] });
}

// ================================================================ EMBRACE (14, 15a): one hold, one clock; 15a goes on where 14 ended
function embrace(t, x) {
  const T14 = x.T["14"], lt = t - T14, he = x.word("L14", 2) - T14, sh = x.word("L14", 1) - T14, vo = x.LINE.L13.voEnd - T14, s15 = x.T["15a"] - T14;
  const m = make("14", () => after(EMV.hugBrother({ a: ELDEST(), b: EGLE(), yaw: 0, rim: (u) => rim(1, E.rimGold, 0.95),
    face: (u) => ({ expr: u < he - 0.1 ? mix2("moved", "smile", soft(vo + 0.1, vo + 0.6, u)) : mix2("smile", "gone", soft(he + 0.15, he + 1.2, u)), look: [lerp(0.15, -0.85, soft(he - 0.22, he, u)), lerp(0.05, 0.62, soft(he - 0.22, he, u))], tears0: 0.8, ...(u > he - 0.3 ? { blink: hump(he - 0.3, he - 0.22, he - 0.2, he - 0.1, u) } : {}) }),
    head: (u) => ({ nod: 7 * soft(he + 0.02, he + 0.55, u), yaw: -24 - 9 * soft(he + 0.02, he + 0.55, u), tilt: 2 * Math.sin(u * 1.1) * (1 - soft(he, he + 0.6, u)) }),
    headB: (u) => ({ yaw: -66, nod: -9 - 4 * hump(0.2, 0.5, vo, vo + 0.5, u) + 2.2 * Math.sin(u * 31) * hump(sh - 0.05, sh + 0.08, sh + 0.55, sh + 0.9, u) }), faceB: () => ({ expr: "laughs" }) }),
    (f, u) => { const b = f.people[1], w = hump(sh - 0.05, sh + 0.08, sh + 0.55, sh + 0.95, u) + 0.5 * hump(0.3, 0.6, 1.2, 1.7, u); b.pose = { ...b.pose, breathSh: 0.05 * w * (0.5 + 0.5 * Math.sin(u * 31)) }; b._s = null; f.people[0].face.talk = X13(u); }));
  const cam = make("14c", () => aimCam(m, 0, { ...V.EMBRACE.heads.eldest, yaw: -12 }, { tilt: 0.1 }));
  X13 = (u) => x.talk("L13", u + T14);
  const cool = soft(he + 0.15, he + 1.3, lt), f = FA.farm("EMBRACE", t, { cool }), g = people(m.at(lt), cam).svg, rock = 1.3 * Math.sin(TAU * clamp((lt - 0.35) / 1.7)) * (1 - soft(1.6, 2.1, lt));
  const p = soft(0, 1, (lt - s15) / Math.max(0.5, he + 0.9 - s15)), z = lt < s15 ? 1.1 + 0.04 * (lt / s15) : lerp(1.2, 1.8, p) + 0.02 * soft(he + 0.9, he + 2.4, lt);
  return G(fit(z, [lerp(712, 604, p), lerp(960, 764, p)], [540, lerp(1030, 860, p)], [-55, 1135, -15, 1935]), f.back + G(`rotate(${rock.toFixed(2)} 540 1900)`, g) + f.light);
}
let X13 = () => 0;
// 15b: what he sees: four small heads from behind, the yellow half-moon behind every ear
const EARS = [[176, 850, 296, 150], [428, 950, 290, 148], [672, 1062, 284, 156], [900, 1180, 272, -150]];
function s15b(t, x) {
  const lt = t - x.t0, f = FA.farm("EMBRACE", t, { cool: 0.85 }); let s = "";
  EARS.forEach(([hx, y, k, yaw], i) => { const { m, cam } = stand("15b" + i, KID(i), { x: hx, y, k, yaw }, { rim: rim(1, E.rimGold, 0.95), head: (u) => ({ yaw: i === 2 ? -46 * soft(0.28, 0.72, u) : [3, -4, 0, 5][i] * Math.sin(u * 2 + i), tilt: [2, -3, 0, 4][i] }) }); s += people(m.at(lt), cam).svg; });
  return G(EP.cam(1.02 + 0.05 * x.u, [540, 1010]), f.back + s + f.light);
}

// ================================================================ PASSAGE (16): one camera for the four, all on one floor
const P16 = [[606, 170], [434, 178], [288, 168], [150, 164]];
function s16(t, x) {
  const T0 = x.T["16a"], lt = t - T0, one = x.word("L15", 12) - T0, go = one + 0.62, cam = make("16c", () => camera({ x: 540, y: 1792, k: 174, yaw: 0, tilt: 0.13 })), open = 0.3 * soft(one - 0.1, one + 0.4, lt) + 0.42 * soft(go - 0.1, go + 0.5, lt), f = FA.farm("PASSAGE", t, { open });
  const kid = (i) => make("16k" + i, () => { const k = KIDN(i), q = [0, 0.7, 1.9, 1.2][i]; return EMV.standKid({ a: k, x: (P16[i][0] - 540) / 174, yaw: P16[i][1], small: (u) => 0.5 + 0.35 * soft(one, one + 0.2, u), step: i === 0 ? [go, 1.9] : undefined, rim: rim(1, E.rimLamp, i ? 0.55 : 0.95),
    head: (u) => { const b = 3 * Math.sin(u * 0.8 + q), look = [0, 34 * hump(0.9, 1.4, 2.2, 2.7, u), 56 * hump(2.0, 2.5, 3.9, 4.5, u), 14 * hump(2.6, 3.1, 4.0, 4.5, u)][i], ol = i === 0 ? 66 * hump(one + 0.12, one + 0.34, one + 0.48, one + 0.74, u) - 22 * hump(1.2, 1.7, 2.4, 2.9, u) : 0, to = i ? -13 * soft(one + 0.02, one + 0.25, u) : 0; return { yaw: b + look + ol + to, nod: 3 - 5 * soft(one, one + 0.2, u) + (i === 3 ? -9 - 7 * hump(2.6, 3.1, 4.0, 4.5, u) : i === 2 ? 20 * hump(2.0, 2.5, 3.9, 4.5, u) : 0) }; } }); });
  const F = [0, 1, 2, 3].map((i) => kid(i).at(lt)); for (const f0 of F) f0.people[0]._s ??= null;
  // the third boy looks down at the smallest; she comes half a step closer and takes his sleeve
  { const st = F[3].people[0], o = F[2].people[0], cl = soft(2.35, 2.95, lt), tk = soft(2.7, 3.3, lt); st.pos = add(st.pos, [0.09 * cl, 0.03 * Math.sin(Math.PI * cl), 0]); st._s = null; const h0 = st.hands.R, sl = [o.pos[0] - 0.08, KIDN(2).prop.hip * 0.9, 0.24], mx = (a, b) => a.map((v, q) => lerp(v, b[q], tk));
    const w0 = add(h0.target ?? h0.p ?? solved(st).J.wristR, [0.09 * cl, 0, 0]); arm(st, "R", { p: mx(w0, sl), aim: unit(mx(h0.aim ?? [0, -1, 0.1], [0.62, -0.7, -0.05])), palm: unit(mx(h0.palm ?? [0.9, 0, 0.2], [0.1, -0.35, -1])), pose: tk > 0.7 ? "grip" : "relax", pole: [0.5, -1, 0.2] }); }
  const w = soft(go, go + 1.0, lt), walk = make("16w", () => cam), c0 = w > 0 ? camera({ x: lerp(540, 540 + 30, w), y: lerp(1792, 1640, w), k: lerp(174, 132, w), yaw: 0, tilt: 0.13 }) : walk;
  const cold = [0.72, 0.8, 0.94], lit = clamp(open / 0.3), old = tint(people(F[0], c0).svg, mix3(cold, [1, 0.94, 0.84], lit), RIMS), rest = tint(people({ people: [F[1].people[0], F[2].people[0], F[3].people[0]], solids: [] }, cam).svg, mix3(cold, [0.84, 0.82, 0.84], lit), RIMS);
  // two men go to and fro behind the door: the shadows of their feet pass through the strip of light and over the boards
  let fx = "", fl = ""; const step = (u, a, b) => { if (u > 0 && u < 1) for (const j of [0, 1]) { const q = lerp(a, b, u) + 40 * Math.sin(u * 11 + j * Math.PI) + j * 62, x0 = clamp(q - 34, 332, 788), x1 = clamp(q + 34, 332, 788); if (x1 - x0 < 2) continue; const d = (v) => 560 + (v - 560) * 1.32; fx += `M${x0.toFixed(1)} 1536H${x1.toFixed(1)}V1566H${x0.toFixed(1)}Z`; fl += `M${x0.toFixed(1)} 1564H${x1.toFixed(1)}L${d(x1).toFixed(1)} 1770H${d(x0).toFixed(1)}Z`; } };
  if (open < 0.01) { step((lt - 1.2) / 2.3, 880, 250); step((lt - 2.6) / Math.max(1, one - 0.12 - 2.6) * 0.97, 240, 745); }
  const dk = mix(M.woodDD ?? M.woodD, E.ink, 0.6), feet = fx ? `<path d="${fl}" fill="${dk}" opacity=".5"/><path d="${fx}" fill="${dk}" opacity=".92"/>` : "";
  return G(EP.cam(1 + 0.1 * clamp(lt / 4.7) + 0.02 * soft(one, one + 1.4, lt), [560, 1150]), f.back + feet + old + rest + f.light);
}

// ================================================================ THRESHOLD (19)
const S19 = [[3, 446, 752, 104, 14], [4, 566, 748, 104, 4], [0, 668, 768, 150, -12], [9, 344, 806, 160, 30], [11, 800, 812, 166, -36]]; // brother, head
function men19(t, lt, x, f) {
  let un = "", ov = ""; for (const [b, hx, y, k, yaw] of S19) { const el = b === 0, m = make("19m" + b, () => EMV.sit({ a: el ? ELDEST() : FAR(b), covered: true, seed: 5 + b, lean: el ? (u) => 0.45 + 0.3 * soft(-1.2, 1.2, u) : 0.3, rim: rim(hx < 505 ? 1 : -1, E.rimLamp, 0.9), head: el ? (u) => ({ nod: 5, tilt: 5 * soft(-1.4, -0.6, u) }) : undefined })), cam = make("19mc" + b, () => aimCam(m, 0, { x: hx, y, k, yaw }, { tilt: 0.12 })), g0 = m.at(lt); g0.people[0].face = { ...g0.people[0].face, expr: el ? "gentle" : KIND[b], look: el ? [-0.35, 0.35] : [0, 0.3], talk: el ? x.talk("L18", t) : 0 }; const g = people(g0, cam); un += g.under; ov += g.over; }
  return f.back + un + f.table + f.top + ov;
}
function s19(t, x) {
  const T1 = x.T["19b"], lt = t - T1, wd = x.word("L18", 11) - T1, c0 = x.LINE.L18.voEnd + 0.15 - T1, door = kf(lt, [[c0, 0], [c0 + 0.45, 0.5], [c0 + 0.9, 0.62], [c0 + 1.12, 1]]), f = FA.farm("THRESHOLD", t, { door });
  const U = (d) => (u) => soft(wd - 0.24 + d, wd + 0.24 + d, u);   // she listens to the men; on "do you?" she turns to us and stays so
  const m = make("19g", () => EMV.standKid({ a: KIDN(3), yaw: 0, small: 0.4, rim: rim(1, E.rimLamp, 1), twist: (u) => 44 * U(0.16)(u), head: (u) => ({ yaw: 104 * U(0.09)(u) - 12, nod: -9 * (1 - U(0.09)(u)) + 2 * U(0.09)(u), tilt: -4 * U(0.2)(u) }), face: (u) => ({ expr: "wideMute", look: [0.75 * (U(0)(u) - U(0.12)(u)) + 0.12 * U(0.2)(u), -0.12 * (1 - U(0)(u))], blink: 0 }) }));
  const ex = f.at.strip[1], on = clamp(door * 2.2), strip = on > 0.01 && door < 0.99 ? `<path d="M270 345H${ex.toFixed(1)}V1879H270Z" fill="${E.lampL}" opacity="${(0.34 * on).toFixed(3)}" style="mix-blend-mode:soft-light"/>` : "";
  const cam = make("19gc", () => aimCam(m, -1, { x: 404, y: 1010, k: 250, yaw: -164 }, { tilt: 0.1 })), g = tint(people(m.at(lt), cam).svg, [0.88, 0.9, 0.92], RIMS), body = men19(t, lt, x, f) + g + strip + f.door + f.front + f.light;
  if (x.shot === "19a") return G(EP.cam(1.7 + 0.08 * x.u, [668, 768], [-90, 110]), body);
  return G(fit(1 + 0.3 * soft(0.1, c0 + 0.45, lt), [440, 1010], [lerp(440, 520, soft(0.1, c0 + 0.45, lt)), lerp(1010, 960, soft(0.1, c0 + 0.45, lt))]), body);
}

// ================================================================ BED (20)
function bed(t, x) {
  Object.assign(M, { skin: mix(M.skin, "#e6e2f2", 0.34), skinS: mix(M.skinS, "#b9bbe0", 0.25), skinL: mix(M.skinL, "#f4f2ff", 0.3) }); // the moon on the faces: the lightest spots of the picture
  const T0 = x.T["20a"], lt = t - T0, c0 = x.T["20c"] - T0, cold = x.word("L19", "cold?") - T0, f = FA.farm("BED", t, { shake: 1 });
  const m = make("20", () => EMV.lieBed({ egle: EGLEN(), kids: [KIDN(0), KIDN(1), KIDN(2), KIDN(3)], shake: 1, rim: rim(1, E.rimMoon, 0.8),
    face: (u) => ({ expr: "sleepy", look: [-0.5, 0.35], ...(u > c0 ? { blink: 0.25 * (0.5 + 0.5 * Math.sin(u * 1.3)) } : {}), talk: X19(u) }), faceG: (u) => ({ expr: "wideMute", blink: 0, look: u < c0 + 0.1 ? [0, -0.15] : [lerp(0, 0.3, hump(c0 + 0.1, c0 + 0.3, cold + 0.2, cold + 0.45, u)), 0.1] }),
    head: (u) => ({ yaw: -10 * soft(0.2, 1.0, u), nod: 2 * Math.sin(u * 1.1) }), headG: (u) => ({ nod: 13 * (hump(cold + 0.2, cold + 0.38, cold + 0.4, cold + 0.58, u) + 0.7 * hump(cold + 0.62, cold + 0.78, cold + 0.8, cold + 0.98, u)), yaw: 5 * soft(c0, c0 + 0.4, u) }), head0: () => ({}) }));
  X19 = (u) => x.talk("L19", u + T0);
  const cam = make("20c", () => aimCam(m, 1, { x: 520, y: 850, k: 243, yaw: 0 }, { tilt: 1.05, fixed: true })), art = m.at(lt).art(cam), z = x.shot === "20a" ? 1 + 0.035 * x.u : lerp(1.24, 1.32, x.u);
  return G(EP.cam(z, x.shot === "20a" ? [560, 860] : [430, 900], x.shot === "20a" ? [0, 0] : [90, 60]), f.back + art + f.light);
}
let X19 = () => 0;
function s20b(t, x) {
  Object.assign(M, { skin: mix(M.skin, "#ece4ee", 0.5), skinS: mix(M.skinS, "#b4b4dc", 0.35), skinL: mix(M.skinL, "#ffffff", 0.5) });
  const lt = t - x.t0, D = x.t1 - x.t0, cl = lerp(0.36, 1, soft(0.14 * D, 0.7 * D, lt)), f = FA.farm("BED", t, { part: "insert" }), h = held({ x: 500, y: 1120, k: 640, ang: -8, t, tremble: 1.15 - 0.6 * soft(0.5, 1, cl), close: cl, night: true });
  return G(EP.cam(1.02 + 0.05 * x.u, [540, 1100]), f.back + h.svg + f.front + f.light);
}

// ================================================================ HOOKS (21, 28a)
function s21(t, x) {
  const lt = t - x.t0, D = x.t1 - x.t0, end = Math.min(x.word("L20", "empty.") - x.t0 + 0.4, 0.92 * D), u = clamp(lt / end), a = 0.5, e = (u - Math.max(0, u - a) ** 2 / (2 * (1 - a))) / ((1 + a) / 2), tr = lerp(2130, 4100, e) + 14 * soft(end, D + 0.4, lt), f = FA.farm("HOOKS", t, { travel: tr, state: "empty", lampAt: 6.4 });
  // the last light of the lamp runs along the wall and stays on the third hook; one drop falls beside it from the roof and rings on the boards
  const X = (i) => 540 + 330 * i - tr, h3 = X(8), gx = lerp(430, h3, soft(0, 0.32, e)), hit = 1.2, d0 = hit - 0.46, q = (lt - d0) / 0.46, dx = X(10.6), dy = lerp(120, 1800, q * q), rg = (lt - hit) / 0.75; let dr = "";
  if (q > 0 && q < 1) dr = `<path d="M${dx.toFixed(1)} ${(dy - 34).toFixed(1)}q19 32 0 47q-19-15 0-47Z" fill="${E.tear}" stroke="${E.ink}" stroke-width="4"/>`;
  if (rg > 0 && rg < 1) for (const [z, w] of [[1, 6], [0.55, 4]]) dr += `<ellipse cx="${dx.toFixed(1)}" cy="1806" rx="${(12 + 96 * z * Math.sqrt(rg)).toFixed(1)}" ry="${(3 + 24 * z * Math.sqrt(rg)).toFixed(1)}" fill="none" stroke="${E.tear}" stroke-width="${w}" opacity="${(1 - rg).toFixed(2)}"/>`;
  return G(EP.cam(1.02, [540, 900]), f.back + glow(gx, 860, lerp(760, 430, soft(0, 0.4, e)), E.lamp, 0.36 * (1 - soft(0.35, 0.85, e))) + dr + f.front + f.light);
}
function s28a(t, x) {
  const lt = t - x.t0, stop = Math.max(0.7, x.word("L26", "empty.") - x.t0 + 0.02), u = clamp(lt / stop), a = 0.18, e = u < a ? u * u / (2 * a) : u - a / 2, e1 = 1 - a / 2, tr = lerp(2100, 3500, e / e1) - (lt > stop ? 9 * Math.exp(-(lt - stop) * 9) * Math.sin((lt - stop) * 26) : 0), f = FA.farm("HOOKS", t, { travel: tr, state: "wet", gone: [11], end: false }), p = lt > stop ? 0.05 * soft(stop + 0.05, stop + 1.2, lt) : 0;
  return G(EP.cam(1 + p, [540, 800]), f.back + f.front + f.light);
}

// ================================================================ BREAKFAST (27, 28b, 29): who = what each one does
const B27 = { egle: { x: 312, y: 800, k: 262, yaw: 34 }, girl: { x: 98, y: 1016, k: 204, yaw: 30 }, eldest: { x: 838, y: 780, k: 276, yaw: -34 }, young: { x: 566, y: 835, k: 208, yaw: -10 } }, DAY = () => rim(1, E.sunL, 0.9);
const WOOD = { get f() { return M.wood; }, get d() { return M.woodD; }, get l() { return M.woodL; } };
// the edge of a table that the set has drawn: what lies on it (over ty, beyond zt) comes after the set's table, the rest before it
const cutTop = (ty, zt, q, yMax = 99) => ({ id: "table", z: q.z, inside: () => 0, sign: (p) => (p[2] > zt && p[1] > ty - 0.06 && p[1] < yMax ? 1 : p[1] < ty + 0.1 ? -1 : 0), svg: () => "<!--CUT-->" });
function breakfast(t, s) { // s { egle, girl, eldest, young: { m, lt }, drop, bread, noBowl, z, c, d }
  const f = FA.farm("BREAKFAST", t, { drop: s.drop, bread: s.bread, noBowl: s.noBowl }); let un = "", ov = "", top2 = "";
  for (const n of ["young", "eldest", "egle", "girl"]) { const { m, lt, key } = s[n], cam = make("27c" + key, () => aimCam(m, s[n].t0 ?? 0, B27[n], { tilt: 0.2 })), g0 = m.at(lt); s[n].fix?.(g0, cam, f); if (s[n].ty) g0.solids = g0.solids.map((q) => (q.id === "table" ? cutTop(s[n].ty, s[n].zt, q) : q)); let g;
    if (s[n].onTop === "L") { const st = g0.people[0]; st.hide = { L: 1 }; g = people(g0, cam); st.hide = { R: 1 }; un += g.under; ov += g.over; top2 += people(g0, cam).over; st.hide = null; }   // his left arm lies before the bread, the right one behind it
    else { g = people(g0, cam); un += g.under; if (s[n].onTop) top2 += g.over; else ov += g.over; } }
  return G(fit(s.z ?? 1, s.c ?? [540, 960], s.d ?? s.c), f.back + f.benchBack + un + f.table + ov + f.top + (s.extra?.(f) ?? "") + top2 + f.front + f.light);
}
const bare = (m) => after(m, (f) => { f.people[0].bareHead = true; });
const girlB = (rt = 0.25) => ({ key: "girl", onTop: true, ty: 2.82, zt: 0.5, fix: (g0) => { const st = g0.people[0]; arm(st, "L", { p: add(st.pos, [0.12, 2.2, 0.62]), aim: unit([-0.7, -0.2, 0.7]), palm: [0, -1, 0], pose: "relax", pole: [0.7, -0.6, -0.5] }); }, /* the other hand lies in her lap */ m: make("27g" + rt, () => EMV.eatSit({ a: KID(3), yaw: 0, tableY: 2.82, hold: 0, quiet: true, rattle: rt, tremble: 1, rim: DAY(), face: () => ({ expr: "guilty", look: [0, 0.6], ...(rt === 1 ? { blink: 0 } : {}) }) })) });
const youngB = () => ({ key: "young", m: make("27y", () => EMV.eatSit({ a: YOUNG(), yaw: 0, T: 0.95, wetSleeves: 1, lean: 0.5, rim: DAY(), face: () => ({ expr: "eyesDown", look: [0.1, 0.8] }) })) });
const eldestB = (key, o) => ({ key: "eldest", m: make("27e" + key, () => EMV.sit({ a: ELDESTB(), yaw: 0, handZ: 0.62, band: 1, wetSleeves: 1, rim: DAY(), ...o })) });
function s27(t, x) {
  const lt = t - x.t0, w2 = x.word("L25", 3) - x.t0, vo = x.LINE.L25.voEnd - x.t0, tl = x.talk("L25", t);
  const el = eldestB("27", { lean: (u) => 0.12 + 0.28 * soft(w2 - 0.2, w2 + 0.4, u), head: (u) => ({ tilt: 5 * soft(w2, w2 + 0.5, u), nod: -4 + 5 * soft(w2, w2 + 0.4, u) }), face: () => ({ expr: "cheerful" }) });
  const lift = (g0) => { const st = g0.people[0], u = soft(-0.1, 0.45, lt), y = lerp(3.15, 3.8, u) + 0.025 * Math.sin(lt * 5), p = add(st.pos, [0.08, y, 0.98]), bw = cup({ id: "bowl", at: add(p, [0, 0, 0]), axis: [0.05 * Math.sin(lt * 3), 1, 0.04], r: 0.38, h: 0.36, colours: WOOD, fill: M.milk }); st.face.talk = tl; arm(st, "R", { p: add(p, [-0.3, 0.02, 0.2]), aim: unit([0.45, 0.8, 0.25]), palm: unit([0.75, 0.1, -0.65]), pose: "hold", pole: [0.75, -0.95, 0] }); g0.solids = [...g0.solids, bw]; };
  const eg = { key: "egle", m: make("27E", () => bare(EMV.sit({ a: EGLE(), yaw: 0, lean: 0.1, rim: DAY(), face: (u) => ({ expr: mix2("sleepy", "smile", soft(0.3, 1.1, u)), look: [0.45, 0] }), head: (u) => ({ yaw: 6 * soft(0.2, 0.9, u), tilt: -4, nod: 2 }) }))) };
  return breakfast(t, { egle: { ...eg, lt }, girl: { ...girlB(), lt: lt + 0.4 }, young: { ...youngB(), lt: lt + 0.2 }, eldest: { ...el, lt, fix: lift, onTop: true }, noBowl: ["eldest"], z: 1 + 0.045 * x.u, c: [560, 900], d: [560, 900] });
}
// her spoon rattles on the bowl: small rings run over the milk, short strokes jump off the rim
function rattleArt(t, [x, y, k, sq]) {
  const R = 0.44 * k, r = R * (sq ?? 0.34); let s = ""; for (let i = 0; i < 3; i++) { const u = (t * 2.2 + i / 3) % 1; s += `<ellipse cx="${(x + 0.1 * k).toFixed(1)}" cy="${(y + 0.02 * k).toFixed(1)}" rx="${(R * 0.72 * u + 4).toFixed(1)}" ry="${(r * 0.72 * u + 2).toFixed(1)}" fill="none" stroke="${mix(M.woodD, E.ink, 0.25)}" stroke-width="3" opacity="${(0.6 * (1 - u)).toFixed(2)}"/>`; }
  const n = Math.floor(t * 13), on = n % 2 ? 1 : 0.55; let d = ""; for (const [a, l] of [[-64, 1], [-38, 1.25], [-12, 1]]) { const q = (a + 7 * (hash(n + a) - 0.5)) * Math.PI / 180, c = Math.cos(q), z = Math.sin(q), e = k * 0.13 * l * on; const X = x + 0.52 * k * c + 8 * c, Y = y - 0.03 * k + 0.26 * k * z; d += `M${X.toFixed(1)} ${Y.toFixed(1)}l${(c * e).toFixed(1)} ${(z * e).toFixed(1)}`; }
  return s + `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>`;
}
function s28b(t, x) {
  const lt = t - x.t0, hit = 0.5, eg = { key: "egle", m: make("28E", () => bare(EMV.sit({ a: EGLE(), yaw: 0, lean: 0.18, rim: DAY(), face: (u) => ({ expr: moods(u, [[0, "smile"], [hit + 0.2, "puzzled"]], 0.3), ...(u > hit - 0.3 ? { blink: hump(hit + 0.02, hit + 0.08, hit + 0.1, hit + 0.18, u) } : {}), look: [lerp(0.2, 0.05, soft(hit, hit + 0.15, u)), kf(u, [[0, 0.35], [hit, 0.75], [hit + 0.2, 0.75], [hit + 0.42, -0.9]])] }), head: (u) => ({ nod: kf(u, [[0, 4], [hit + 0.02, 6], [hit + 0.16, 12], [hit + 0.4, 9], [hit + 0.85, -17]]), yaw: -8 * soft(hit + 0.4, hit + 0.85, u) }) }))) };
  return breakfast(t, { egle: { ...eg, lt }, girl: { ...girlB(1), lt: lt + 0.4 }, young: { ...youngB(), lt: lt + 0.5 }, eldest: { ...eldestB("28", { lean: 0.18, face: () => ({ expr: "tooCalm", look: [-0.4, 0.1] }) }), lt }, drop: x.t0 + hit, extra: (f) => rattleArt(t, f.at.bowls.girl), z: 1.35 + 0.05 * x.u, c: [240, 1000], d: [450, 1040] });
}
function s29(t, x) {
  const T0 = x.T["29a"], lt = t - T0, sh = x.shot, Tb = x.T["29b"] - T0, Tc = x.T["29c"] - T0, call = x.word("L28", 3) - T0, vo = x.LINE.L27.voEnd - T0, tie0 = 0.05, stopAt = Math.max(1.75, Tb + 0.15);
  const eg = { key: "egleT", t0: 0, lt: sh === "29c" ? stopAt + 0.3 + (t - x.t0) : Math.min(lt, stopAt), m: make("29E", () => EMV.tieCloth({ a: EGLE(), yaw: 0, t0: tie0, stop: stopAt, rim: DAY(), face: (u) => (u > stopAt + 0.25 ? { expr: "heKnows", look: [0.85 * soft(stopAt + 0.42, stopAt + 0.55, u), 0.02], blink: 0 } : { expr: "smile", look: [0.4, 0.05], talk: X27(u) }), head: (u) => ({ yaw: 4, nod: -1, tilt: -3 * (1 - soft(1.2, 1.8, u)) }) })) };
  X27 = (u) => (u > stopAt ? 0 : x.talk("L27", u + T0));
  const push = sh === "29a" ? 0 : soft(Tb + 0.15, Tb + 1.15, lt), el = { ...eldestB("29", { lean: 0.18, face: (u) => ({ expr: mix2("cheerful", "tooCalm", soft(call - 0.1, call + 0.45, u)), look: [-0.35, 0.05], ...(u > call - 0.2 ? { blink: 0 } : {}) }), head: (u) => ({ nod: -2 + 4 * soft(call, call + 0.5, u), yaw: -4 * soft(Tb, Tb + 0.6, u) }) }), lt, fix: (g0, cam, f) => { const st = g0.people[0]; st.face.talk = x.talk("L28", t); const h = st.hands.L, d = mv(Ry(-cam.yaw), [(f.at.bread[0] - 735 + 74 - 14 * hump(Tb - 0.25, Tb, Tb + 0.1, Tb + 0.4, lt)) / cam.k, 0, 0]); arm(st, "L", { ...h, p: add(h.target, d), pole: [0.85, -0.55, -0.35] }); } };
  const cam = sh === "29a" ? { z: 1.2 + 0.03 * x.u, c: [330, 860], d: [470, 920] } : sh === "29b" ? { z: 1.24 + 0.04 * x.u, c: [806, 860], d: [650, 920] } : { z: 1.6 + 0.03 * x.u, c: [330, 830], d: [545, 900] };
  return breakfast(t, { egle: eg, girl: { ...girlB(), lt: lt + 0.4 }, young: { ...youngB(), lt: 0.7 + (sh === "29c" ? Tc + 0.12 * (1 - Math.exp(-(lt - Tc) / 0.12)) : lt) }, eldest: { ...el, onTop: "L" }, bread: push, ...cam });
}
let X27 = () => 0;

// ================================================================
const SHOTS = { 13: s13, 14: embrace, "15a": embrace, "15b": s15b, "16a": s16, "16b": s16, 17: s17, "18a": s18, "18b": s18, "18c": s18, "19a": s19, "19b": s19, "20a": bed, "20b": s20b, "20c": bed, 21: s21, 27: s27, "28a": s28a, "28b": s28b, "29a": s29, "29b": s29, "29c": s29 };
export const IDS = ["13", "14", "15a", "15b", "16a", "16b", "17", "18a", "18b", "18c", "19a", "19b", "20a", "20b", "20c", "21", "27", "28a", "28b", "29a", "29b", "29c"];
export function draw(shot, t, x) { resetBase(); return slim(SHOTS[shot](t, x)); }
void EGLEN; void BRO; void headPx; void spot; void mix; void sub; void tremble; void N12;
